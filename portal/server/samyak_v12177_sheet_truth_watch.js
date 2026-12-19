'use strict';
/**
 * ============================================================================
 * v12.1.77 — Sheet truth watch: inbound pull refusals + daily portal ↔ Sheet ↔ Hisab mismatch check
 * ============================================================================
 *  1. Inbound pull (runIncrementalCanonicalSheetSyncV1218 → GAS getLiveCanonicalSyncDeltaV335): any reply that is
 *     not a real delta — HTTP error, unreadable body, success:false / ok:false, an error text such as
 *     "Unauthorized: Invalid token", or no delta arrays at all — is an ERROR. The caller keeps its cursor
 *     (sinceIso is not moved forward), one structured severity=ERROR log line is written at most once per hour,
 *     and the state is shown on /api/health/parity (sheetTruthWatchV12177.inboundSheetPull).
 *  2. Daily read-only mismatch check (last 30 days, entries older than 2 h), per IST day per type
 *     (new, due, expense, settlement, cash-to-HO; Hisab-only entries as "other"):
 *       - portal entries with no Sheet row number stamped (Fees workbook tabs NEW / DUE / Exp),
 *       - portal custodian-ledger entries with no Hisab Kitab row number stamped,
 *       - outbox rows (financial_ledger_outbox, samyak_sheets_sync_outbox_v800) stuck for more than 2 h.
 *     SELECTs only. Result cached for /api/health/parity and GET /api/v12177/sheet-mismatch (CMD).
 *     When anything is non-zero the existing CMD channels are used, once per IST day: an OPEN row in
 *     samyak_v12163_audit_flags (Unified Approvals Hub) and the existing CMD e-mail helper
 *     (sendViaResendOrSendGridV12138 — the self-audit mailer). No new sender, no new external service.
 *  Switch: SAMYAK_V12177_SHEET_MISMATCH_CHECK = on (default) | off.
 * ============================================================================
 */

const VER_V12177_STW = 'v12.1.77-sheet-truth-watch';
const ERROR_LOG_EVERY_MS_V12177 = 60 * 60 * 1000;
const MISMATCH_TYPES_V12177 = Object.freeze(['new', 'due', 'expense', 'settlement', 'cash-to-HO', 'other']);
const DAILY_AFTER_IST_MIN_V12177 = 9 * 60 + 20; // 09:20 IST, after the 09:00 self-audit
const SHEET_ECHO_ID_RE_SQL_V12177 = '^(SH1046-|EXP-[0-9]{2,5}$|EXP-2026-[0-9]+$|NEW-[0-9]{2,5}$|DUE-[0-9]{2,5}$|ADM-)';
const V800_TERMINAL_V12177 = Object.freeze(['SYNCED', 'DONE', 'COMPLETED', 'POSTED', 'VOID_DUPLICATE', 'VOID_DUPLICATE_RETRY', 'QUARANTINED_DUPLICATE', 'SKIPPED_SHEET_ECHO', 'VALIDATION_HOLD_STAFF_ACTION']);

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function round2(n) { return Math.round(num(n) * 100) / 100; }
function istYmd(ms) { return new Date((Number(ms) || Date.now()) + 19800000).toISOString().slice(0, 10); }

// ---------------------------------------------------------------------------
// 1. Inbound pull
// ---------------------------------------------------------------------------
const INBOUND_V12177 = {
  status: 'UNKNOWN', consecutiveFailures: 0, firstFailureAt: null, lastFailureAt: null, lastCode: '', lastError: '',
  lastOkAt: null, cursorHeldAt: null, lastErrorLogAt: 0, errorLogsSuppressed: 0
};

/**
 * Pure. { httpOk, httpStatus, parsedOk, body } → { ok: true } or { ok: false, code, error }.
 * Only a reply that carries at least one delta array (certificates / fees / leads) and no refusal is OK.
 */
function classifyGasDeltaReplyV12177(r) {
  const x = r || {};
  if (!x.httpOk) return { ok: false, code: `HTTP_${Number(x.httpStatus) || 0}`, error: `GAS HTTP ${Number(x.httpStatus) || 0}` };
  if (x.parsedOk === false || !x.body || typeof x.body !== 'object' || Array.isArray(x.body)) return { ok: false, code: 'UNPARSEABLE_REPLY', error: 'GAS reply is not a JSON object' };
  const b = x.body;
  const errText = cleanStr(typeof b.error === 'string' ? b.error : (b.error && b.error.message) || b.message || '');
  if (/unauthori[sz]ed|invalid token|forbidden|access denied|not allowed|permission/i.test(errText)) return { ok: false, code: 'UNAUTHORIZED', error: `GAS bridge rejected: ${errText.slice(0, 120)}` };
  if (b.success === false || b.ok === false || (b.error != null && b.error !== '' && b.error !== false)) return { ok: false, code: 'REFUSED', error: `GAS bridge rejected: ${(errText || 'success:false').slice(0, 120)}` };
  const delta = (b.result && typeof b.result === 'object') ? b.result : ((b.data && typeof b.data === 'object') ? b.data : b);
  const hasDelta = ['certificates', 'fees', 'leads'].some((k) => Array.isArray(delta[k]));
  if (!hasDelta) return { ok: false, code: 'NO_DELTA', error: 'GAS reply has no certificates / fees / leads arrays' };
  return { ok: true, delta };
}

/** A failed pull: the caller has NOT moved its cursor. Logs severity=ERROR at most once per hour. */
function recordInboundPullFailureV12177(f, opts = {}) {
  const now = Number(opts.now) || Date.now();
  const logger = opts.logger || ((line) => console.error(line));
  const iso = new Date(now).toISOString();
  if (!INBOUND_V12177.consecutiveFailures) INBOUND_V12177.firstFailureAt = iso;
  INBOUND_V12177.consecutiveFailures += 1;
  INBOUND_V12177.status = 'ERROR';
  INBOUND_V12177.lastFailureAt = iso;
  INBOUND_V12177.lastCode = cleanStr(f && f.code) || 'ERROR';
  INBOUND_V12177.lastError = cleanStr(f && f.error).slice(0, 200);
  INBOUND_V12177.cursorHeldAt = (f && f.cursor) || null;
  let logged = false;
  if (now - INBOUND_V12177.lastErrorLogAt >= ERROR_LOG_EVERY_MS_V12177) {
    logger(JSON.stringify({
      severity: 'ERROR', component: 'v1218-inbound-sheet-pull', version: VER_V12177_STW,
      message: `Sheet → PostgreSQL pull refused/failed (${INBOUND_V12177.lastCode}); cursor NOT advanced`,
      code: INBOUND_V12177.lastCode, error: INBOUND_V12177.lastError, cursorHeldAt: INBOUND_V12177.cursorHeldAt,
      consecutiveFailures: INBOUND_V12177.consecutiveFailures, firstFailureAt: INBOUND_V12177.firstFailureAt,
      suppressedSinceLastLog: INBOUND_V12177.errorLogsSuppressed
    }));
    INBOUND_V12177.lastErrorLogAt = now;
    INBOUND_V12177.errorLogsSuppressed = 0;
    logged = true;
  } else {
    INBOUND_V12177.errorLogsSuppressed += 1;
  }
  return { logged };
}

function recordInboundPullOkV12177(opts = {}) {
  INBOUND_V12177.status = 'OK';
  INBOUND_V12177.consecutiveFailures = 0;
  INBOUND_V12177.firstFailureAt = null;
  INBOUND_V12177.lastOkAt = new Date(Number(opts.now) || Date.now()).toISOString();
}

function inboundPullStatusV12177() {
  return Object.assign({ ok: INBOUND_V12177.status !== 'ERROR' }, INBOUND_V12177, { lastErrorLogAt: INBOUND_V12177.lastErrorLogAt ? new Date(INBOUND_V12177.lastErrorLogAt).toISOString() : null });
}

// ---------------------------------------------------------------------------
// 2. Mismatch check — pure classification + summary
// ---------------------------------------------------------------------------
/** samyak_submitted_forms_v751 / v800 form_type + id prefix → type, or '' (not a money form we track). */
function classifyFormTypeV12177(formType, idPrefix) {
  const t = cleanStr(formType).toUpperCase();
  const p = cleanStr(idPrefix).toUpperCase();
  if (p === 'PSET' || p === 'CSET' || /SETTLEMENT/.test(t)) return 'settlement';
  if (/^(NEW|NEW_ADMISSION|ADMISSION)$/.test(t) || (!t && p === 'NEW')) return 'new';
  if (/^(DUE|DUE_RECEIPT)$/.test(t) || (!t && p === 'DUE')) return 'due';
  if (/EXPENSE/.test(t) || (!t && p === 'EXP')) return 'expense';
  return '';
}
/** custodian_ledger_v12163 source + hk_ref class → type. */
function classifyHisabRefV12177(source, refClass) {
  const s = cleanStr(source).toUpperCase();
  const c = cleanStr(refClass).toUpperCase();
  if (c === 'C2HO') return 'cash-to-HO';
  if (s === 'PORTAL_SETTLEMENT' || c === 'PSET' || c === 'CSET') return 'settlement';
  if (c === 'CDR' || c === 'EXP') return 'expense';
  return 'other';
}
/** financial_ledger_outbox entryKind → type. */
function classifyOutboxKindV12177(kind) {
  const k = cleanStr(kind).toUpperCase();
  if (k === 'DEBIT_CASH_TO_HO') return 'cash-to-HO';
  if (k === 'DEBIT_CUSTODIAN_SPEND') return 'expense';
  return 'other';
}

/**
 * Pure. Inputs are already grouped rows { day, type, n, rs }:
 *   sheetRows (no Sheet row stamped), hisabRows (no Hisab row stamped), stuckRows (outbox > 2 h).
 * Returns { byDay: [{ day, type, sheetMissingCount, sheetMissingRs, hisabMissingCount, hisabMissingRs, stuckCount, stuckRs }],
 *           byType: { type: {...same totals} }, totals: {...}, nonZero }.
 */
function summarizeMismatchV12177(input) {
  const map = new Map();
  const blank = () => ({ sheetMissingCount: 0, sheetMissingRs: 0, hisabMissingCount: 0, hisabMissingRs: 0, stuckCount: 0, stuckRs: 0 });
  const add = (rows, cKey, rKey) => {
    for (const r of rows || []) {
      const type = cleanStr(r.type);
      const day = cleanStr(r.day).slice(0, 10);
      const n = Number(r.n) || 0;
      if (!type || !day || n <= 0) continue;
      const k = `${day}|${type}`;
      if (!map.has(k)) map.set(k, Object.assign({ day, type }, blank()));
      const o = map.get(k);
      o[cKey] += n;
      o[rKey] = round2(o[rKey] + num(r.rs));
    }
  };
  add(input && input.sheetRows, 'sheetMissingCount', 'sheetMissingRs');
  add(input && input.hisabRows, 'hisabMissingCount', 'hisabMissingRs');
  add(input && input.stuckRows, 'stuckCount', 'stuckRs');
  const byDay = Array.from(map.values()).sort((a, b) => (b.day.localeCompare(a.day)) || (MISMATCH_TYPES_V12177.indexOf(a.type) - MISMATCH_TYPES_V12177.indexOf(b.type)));
  const byType = {};
  const totals = blank();
  for (const o of byDay) {
    const t = byType[o.type] || (byType[o.type] = blank());
    for (const k of Object.keys(totals)) {
      t[k] = /Rs$/.test(k) ? round2(t[k] + o[k]) : t[k] + o[k];
      totals[k] = /Rs$/.test(k) ? round2(totals[k] + o[k]) : totals[k] + o[k];
    }
  }
  const nonZero = totals.sheetMissingCount + totals.hisabMissingCount + totals.stuckCount > 0;
  return { byDay, byType, totals, nonZero };
}

// ---------------------------------------------------------------------------
// 2b. Mismatch check — SQL (SELECT only)
// ---------------------------------------------------------------------------
const WINDOW_SQL_V12177 = `created_at >= NOW() - INTERVAL '30 days' AND created_at < NOW() - INTERVAL '2 hours'`;

const FORMS_SQL_V12177 = `/*q:v12177-mismatch-forms*/
  SELECT CASE WHEN COALESCE(s.submitted_date, '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN LEFT(s.submitted_date, 10)
              ELSE to_char(s.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') END AS day,
         UPPER(COALESCE(s.form_type, '')) AS form_type,
         COALESCE(substring(UPPER(TRIM(s.form_id)) from '^[A-Z]+'), '') AS id_prefix,
         COUNT(*)::int AS n, COALESCE(SUM(s.amount_rs), 0) AS rs
    FROM samyak_submitted_forms_v751 s
   WHERE s.${WINDOW_SQL_V12177}
     AND COALESCE(s.sheet_row_num, 0) <= 1
     AND COALESCE(UPPER(s.settlement_status), '') !~ '(VOID|QUARANTIN|DUPLICATE|CANCEL|REJECT)'
     AND COALESCE(UPPER(s.sheet_sync_status), '') !~ '(VOID|QUARANTIN|DUPLICATE|ECHO)'
     AND COALESCE(s.student_or_title, '') !~* '(sanity|probe|dry check|dry run)'
     AND UPPER(TRIM(s.form_id)) !~ '${SHEET_ECHO_ID_RE_SQL_V12177}'
     AND NOT EXISTS (SELECT 1 FROM samyak_sheets_sync_outbox_v800 o
                      WHERE o.form_id = s.form_id
                        AND ((UPPER(COALESCE(o.sync_status, '')) = 'SYNCED' AND COALESCE(o.sheet_row, 0) > 1)
                             OR UPPER(COALESCE(o.sync_status, '')) IN ('SKIPPED_SHEET_ECHO', 'VOID_DUPLICATE', 'VOID_DUPLICATE_RETRY', 'QUARANTINED_DUPLICATE')))
   GROUP BY 1, 2, 3`;

const C2HO_EXP_SQL_V12177 = `/*q:v12177-mismatch-c2ho-exp*/
  SELECT to_char(h.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS day, COUNT(*)::int AS n, COALESCE(SUM(h.amount_rs), 0) AS rs
    FROM samyak_v12116_cash_to_ho h
    LEFT JOIN financial_ledger_outbox o ON o.outbox_id = 'OBX-' || h.txn_id
   WHERE h.${WINDOW_SQL_V12177}
     AND COALESCE(h.remarks, '') !~* '(sanity|probe|dry run)'
     AND COALESCE(NULLIF(o.payload_json #>> '{v12177,done,exp,row}', '')::int, 0) <= 1
   GROUP BY 1`;

const HISAB_SQL_V12177 = `/*q:v12177-mismatch-hisab*/
  SELECT to_char(l.entry_date, 'YYYY-MM-DD') AS day, l.source,
         CASE WHEN l.hk_ref ~ '^(DR-HO-12116-|SHANKAR-AUTO-CR-HO-12116-)' THEN 'C2HO'
              ELSE COALESCE(substring(UPPER(l.hk_ref) from '^[A-Z]+'), '') END AS ref_class,
         COUNT(*)::int AS n, COALESCE(SUM(l.amount_rs), 0) AS rs
    FROM custodian_ledger_v12163 l
   WHERE l.source IN ('PORTAL_SETTLEMENT', 'PORTAL_HISAB') AND l.counts_in_balance AND l.reverses_ledger_id IS NULL
     AND l.entry_date >= (NOW() AT TIME ZONE 'Asia/Kolkata')::date - 30 AND l.created_at < NOW() - INTERVAL '2 hours'
     AND COALESCE(l.sheet_row, 0) <= 1
     AND NOT EXISTS (SELECT 1 FROM financial_ledger_outbox fo
                      WHERE UPPER(COALESCE(fo.sync_status, '')) = 'SYNCED'
                        AND l.hk_ref IN (fo.ledger_txn_id, 'DR-' || fo.ledger_txn_id, 'SHANKAR-AUTO-CR-' || fo.ledger_txn_id))
     AND NOT EXISTS (SELECT 1 FROM samyak_sheets_sync_outbox_v800 o
                      WHERE o.form_id IN (l.hk_ref, l.source_form_id) AND UPPER(COALESCE(o.sync_status, '')) = 'SYNCED'
                        AND COALESCE(o.sheet_row, 0) > 1 AND (o.target_workbook ~* 'hisab' OR o.gas_fn_name ~* 'hisab'))
   GROUP BY 1, 2, 3`;

const STUCK_FLO_SQL_V12177 = `/*q:v12177-mismatch-stuck-flo*/
  SELECT to_char(o.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS day, COALESCE(o.payload_json->>'entryKind', '') AS entry_kind,
         COUNT(*)::int AS n,
         COALESCE(SUM(CASE WHEN (o.payload_json->>'amountRs') ~ '^-?[0-9]+([.][0-9]+)?$' THEN (o.payload_json->>'amountRs')::numeric ELSE 0 END), 0) AS rs
    FROM financial_ledger_outbox o
   WHERE o.${WINDOW_SQL_V12177} AND UPPER(COALESCE(o.sync_status, '')) <> 'SYNCED'
   GROUP BY 1, 2`;

const STUCK_V800_SQL_V12177 = `/*q:v12177-mismatch-stuck-v800*/
  SELECT to_char(o.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS day, UPPER(COALESCE(o.form_type, '')) AS form_type,
         COALESCE(substring(UPPER(TRIM(o.form_id)) from '^[A-Z]+'), '') AS id_prefix,
         COUNT(*)::int AS n, COALESCE(SUM(o.amount_rs), 0) AS rs
    FROM samyak_sheets_sync_outbox_v800 o
   WHERE o.${WINDOW_SQL_V12177}
     AND UPPER(COALESCE(o.sync_status, '')) NOT IN (${V800_TERMINAL_V12177.map((s) => `'${s}'`).join(', ')})
   GROUP BY 1, 2, 3`;

const MISMATCH_V12177 = { last: null, inFlight: null, lastAlertDay: '', started: false };

async function computeSheetMismatchV12177(pool) {
  const started = Date.now();
  const errors = {};
  const q = async (name, sql) => {
    try { return (await pool.query(sql)).rows || []; } catch (e) { errors[name] = cleanStr(e && e.message).slice(0, 160); return []; }
  };
  // v12.1.79: entries the Sheet presence check found ON the Sheet (row number never recorded) no longer count as missing.
  let formsSql = FORMS_SQL_V12177; let hisabSql = HISAB_SQL_V12177; let presenceV12179 = false;
  try {
    const sp = require('./samyak_v12179_sheet_presence');
    if (sp.modeV12179() === 'on' && await sp.tableExistsV12179(pool)) {
      presenceV12179 = true;
      formsSql = withBeforeGroupByV12179(FORMS_SQL_V12177, sp.notFoundOnSheetSqlV12179('s.form_id'));
      hisabSql = withBeforeGroupByV12179(HISAB_SQL_V12177, sp.notFoundOnSheetSqlV12179(`'LEDGER-' || l.ledger_id`));
    }
  } catch (_eSp) { formsSql = FORMS_SQL_V12177; hisabSql = HISAB_SQL_V12177; presenceV12179 = false; }
  const [forms, c2ho, hisab, stuckFlo, stuckV800] = await Promise.all([
    q('forms', formsSql), q('cashToHoExp', C2HO_EXP_SQL_V12177), q('hisab', hisabSql),
    q('stuckFinancialOutbox', STUCK_FLO_SQL_V12177), q('stuckSheetsOutbox', STUCK_V800_SQL_V12177)
  ]);
  const sheetRows = forms.map((r) => ({ day: r.day, type: classifyFormTypeV12177(r.form_type, r.id_prefix), n: r.n, rs: r.rs }))
    .concat(c2ho.map((r) => ({ day: r.day, type: 'cash-to-HO', n: r.n, rs: r.rs })));
  const hisabRows = hisab.map((r) => ({ day: r.day, type: classifyHisabRefV12177(r.source, r.ref_class), n: r.n, rs: r.rs }));
  const stuckRows = stuckFlo.map((r) => ({ day: r.day, type: classifyOutboxKindV12177(r.entry_kind), n: r.n, rs: r.rs }))
    .concat(stuckV800.map((r) => ({ day: r.day, type: classifyFormTypeV12177(r.form_type, r.id_prefix), n: r.n, rs: r.rs })));
  const s = summarizeMismatchV12177({ sheetRows, hisabRows, stuckRows });
  return Object.assign({ ok: Object.keys(errors).length === 0, version: VER_V12177_STW, readOnly: true, windowDays: 30, graceHours: 2, sheetPresenceV12179: presenceV12179, computedAt: new Date().toISOString(), ms: Date.now() - started, errors }, s);
}
/** v12.1.79: put an extra WHERE condition just before the query's final GROUP BY. */
function withBeforeGroupByV12179(sql, cond) {
  const i = sql.lastIndexOf('GROUP BY');
  return i < 0 ? sql + cond : sql.slice(0, i) + cond.trim() + '\n   ' + sql.slice(i);
}

/** Plain-text alert (counts and ₹ per type; no names, phones or e-mails). */
function mismatchAlertTextV12177(r) {
  const lines = [`Samyak Portal — portal ↔ Sheet ↔ Hisab mismatch (last ${r.windowDays || 30} days, entries older than 2 h)`, ''];
  for (const t of MISMATCH_TYPES_V12177) {
    const x = r.byType && r.byType[t];
    if (!x) continue;
    lines.push(`${t}: no Sheet row ${x.sheetMissingCount} (₹${x.sheetMissingRs}) · no Hisab row ${x.hisabMissingCount} (₹${x.hisabMissingRs}) · outbox stuck > 2 h ${x.stuckCount} (₹${x.stuckRs})`);
  }
  lines.push('', 'Per-day detail: GET /api/v12177/sheet-mismatch (CMD only). Nothing was changed by this check.');
  return lines.join('\n');
}

/** Once per IST day: OPEN audit flag (Approvals Hub) + CMD e-mail via the existing mailer. Never throws. */
async function alertIfNeededV12177(pool, r, opts = {}) {
  if (!r || !r.nonZero) return { flagged: false, emailed: false, why: 'ALL_CLEAR' };
  const day = opts.day || istYmd(Date.now());
  const t = r.totals;
  let inserted = false;
  try {
    const ins = await pool.query(`INSERT INTO samyak_v12163_audit_flags (flag_key, category, source_table, source_id, amount_rs, why, where_link, how)
        VALUES ($1, 'AUDIT_FLAG', 'v12177_sheet_mismatch', $2, $3, $4, '/api/v12177/sheet-mismatch', $5)
        ON CONFLICT (flag_key) DO NOTHING RETURNING flag_id`,
    [`SHEET_MISMATCH_V12177:${day}`, day, round2(t.sheetMissingRs + t.hisabMissingRs),
      `${t.sheetMissingCount} portal entries have no Sheet row, ${t.hisabMissingCount} have no Hisab row, ${t.stuckCount} outbox rows stuck > 2 h (last 30 days).`,
      'Open the per-day list, check the Exp / Hisab tabs, then mark resolved.']);
    inserted = Boolean(ins && ins.rows && ins.rows.length);
  } catch (_e) { inserted = false; }
  if (!inserted) return { flagged: false, emailed: false, why: 'ALREADY_FLAGGED_TODAY_OR_NO_TABLE' };
  let emailed = false;
  try {
    const mail = opts.mailer || require('./samyak_v12138_direct_google_mail_helper');
    const to = opts.cmdEmail || require('./samyak_v12163_branch_master').cmdEmailV12163();
    const s = await mail.sendViaResendOrSendGridV12138({ toList: [to], subject: `Samyak Portal: Sheet mismatch ${day} — ${t.sheetMissingCount + t.hisabMissingCount} entries, ${t.stuckCount} stuck`, textBody: mismatchAlertTextV12177(r) });
    emailed = Boolean(s && s.sent);
  } catch (_e) { emailed = false; }
  return { flagged: true, emailed };
}

function mismatchEnabledV12177(env = process.env) {
  const m = cleanStr(env.SAMYAK_V12177_SHEET_MISMATCH_CHECK).toLowerCase();
  return !(m === 'off' || m === '0' || m === 'false');
}

async function runMismatchCheckV12177(pool, opts = {}) {
  if (MISMATCH_V12177.inFlight) return MISMATCH_V12177.inFlight;
  MISMATCH_V12177.inFlight = (async () => {
    const r = await computeSheetMismatchV12177(pool);
    if (opts.alert) {
      const day = istYmd(Date.now());
      r.alert = MISMATCH_V12177.lastAlertDay === day ? { flagged: false, emailed: false, why: 'ALREADY_ALERTED_TODAY' } : await alertIfNeededV12177(pool, r, { day });
      MISMATCH_V12177.lastAlertDay = day;
    }
    MISMATCH_V12177.last = r;
    return r;
  })().finally(() => { MISMATCH_V12177.inFlight = null; });
  return MISMATCH_V12177.inFlight;
}

function mismatchSummaryV12177() {
  const r = MISMATCH_V12177.last;
  if (!r) return { status: 'PENDING_FIRST_RUN', enabled: mismatchEnabledV12177() };
  return {
    status: r.nonZero ? 'MISMATCH' : (r.ok ? 'CLEAR' : 'PARTIAL'), enabled: mismatchEnabledV12177(), computedAt: r.computedAt,
    windowDays: r.windowDays, graceHours: r.graceHours, totals: r.totals, byType: r.byType,
    days: r.byDay.slice(0, 60), errors: r.errors, alert: r.alert || null
  };
}

/** For /api/health/parity (cached values only; never computes inline). */
function paritySummaryV12177() {
  let cashToHo = null;
  try { cashToHo = require('./samyak_v12177_cash_to_ho_sheet_sync').publicStatusV12177(); } catch (_e) { cashToHo = null; }
  let hisabPush = null;
  try { hisabPush = require('./samyak_v12177_hisab_push').publicStatusV12177Hp(); } catch (_e) { hisabPush = null; }
  return { version: VER_V12177_STW, inboundSheetPull: inboundPullStatusV12177(), sheetMismatch: mismatchSummaryV12177(), cashToHoSheetSync: cashToHo, hisabPush };
}

function mountSheetTruthWatchRoutesV12177(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  app.get('/api/v12177/sheet-mismatch', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    let isCmd = false;
    try { isCmd = require('./samyak_v12177_cert_sheet_import').isCmdRequestV12177(req); } catch (_e) { isCmd = false; }
    if (!isCmd) return res.status(403).json({ ok: false, error: 'CMD only.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try {
      const r = (req.query && req.query.refresh === '1') || !MISMATCH_V12177.last ? await runMismatchCheckV12177(pool, { alert: false }) : MISMATCH_V12177.last;
      return res.json(Object.assign({ inboundSheetPull: inboundPullStatusV12177() }, r));
    } catch (e) { return res.status(500).json({ ok: false, error: cleanStr(e && e.message).slice(0, 200) }); }
  });
}

function startSheetTruthWatchV12177(deps = {}) {
  if (MISMATCH_V12177.started) return;
  if (process.env.DISABLE_BG_WORKERS === '1' || process.env.NODE_ENV === 'test' || !mismatchEnabledV12177()) return;
  MISMATCH_V12177.started = true;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  let ranDay = '';
  const leader = async () => { try { return typeof deps.isLeader === 'function' ? Boolean(await deps.isLeader()) : false; } catch (_e) { return false; } };
  const daily = async () => {
    const now = Date.now();
    const ist = new Date(now + 19800000);
    const day = ist.toISOString().slice(0, 10);
    if (ranDay === day || (ist.getUTCHours() * 60 + ist.getUTCMinutes()) < DAILY_AFTER_IST_MIN_V12177) return;
    const pool = getPool();
    if (!pool || !(await leader())) return;
    ranDay = day;
    const r = await runMismatchCheckV12177(pool, { alert: true }).catch(() => null);
    if (r) console.log('[v12.1.77 SHEET_MISMATCH]', JSON.stringify({ day, nonZero: r.nonZero, totals: r.totals, errors: r.errors, alert: r.alert }));
  };
  const t = setInterval(() => { daily(); }, 10 * 60 * 1000);
  if (t.unref) t.unref();
  // First numbers for /api/health/parity soon after boot (no alert from this run).
  const b = setTimeout(async () => { const pool = getPool(); if (pool && await leader()) await runMismatchCheckV12177(pool, { alert: false }).catch(() => null); daily(); }, 3 * 60 * 1000);
  if (b.unref) b.unref();
}

module.exports = {
  VER_V12177_STW,
  withBeforeGroupByV12179,
  ERROR_LOG_EVERY_MS_V12177,
  MISMATCH_TYPES_V12177,
  INBOUND_V12177,
  MISMATCH_V12177,
  FORMS_SQL_V12177,
  C2HO_EXP_SQL_V12177,
  HISAB_SQL_V12177,
  STUCK_FLO_SQL_V12177,
  STUCK_V800_SQL_V12177,
  classifyGasDeltaReplyV12177,
  recordInboundPullFailureV12177,
  recordInboundPullOkV12177,
  inboundPullStatusV12177,
  classifyFormTypeV12177,
  classifyHisabRefV12177,
  classifyOutboxKindV12177,
  summarizeMismatchV12177,
  computeSheetMismatchV12177,
  mismatchAlertTextV12177,
  alertIfNeededV12177,
  mismatchEnabledV12177,
  runMismatchCheckV12177,
  mismatchSummaryV12177,
  paritySummaryV12177,
  mountSheetTruthWatchRoutesV12177,
  startSheetTruthWatchV12177
};
