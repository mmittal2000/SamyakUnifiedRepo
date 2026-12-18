'use strict';
/**
 * ============================================================================
 * v12.1.77 — Custodian ledger → custodian's tab in the "Hisab Kitab" workbook (Sheets API v4), new entries only
 * ============================================================================
 * Why (read-only checks 18-Dec-2026): `samyak_v12164_hisab_push_log` holds only the 14 rows of the 16-Dec cutover.
 * Nothing pushes later `custodian_ledger_v12163` rows: the cutover push (`pushMissingToSheetV12164`) is a one-shot
 * that runs only from the CMD route POST /api/v12164/admin/hisab/push-missing over rows the cutover planned. After it,
 * Hisab rows came only from GAS side effects (settlement outbox `submitSmartExpenseEntryV8`, Hisab form
 * `appendValidatedHisabKitabEntryV329`), and PostgreSQL learnt the Sheet row only when the answering GAS call reported
 * it (`hkSynced`) — a retry after a timeout, or the Hisab form, never does. So since 17-Dec 10:10 IST every portal
 * ledger row has `sheet_row` NULL whether or not it is in the tab, and a row GAS never wrote is never written.
 *
 * What this does (PostgreSQL is the master; GAS is never called):
 *   1. Every 2 min on the active revision only (ACTIVE_REVISION_SEQ lease) and under the same PG advisory lock as the
 *      Cash to HO Sheet writer (both append to the custodian tabs, never at the same time), it reads portal rows of
 *      `custodian_ledger_v12163` (settlement credits, Hisab-form / custodian-spend mirrors) that have no Sheet row,
 *      are at least 15 min old (a GAS write started at submit has finished by then) and were created after go-live.
 *   2. Idempotent by the entry's own id: the custodian's tab is read and searched for the id (hk_ref without the
 *      :CREDIT/:DEBIT suffix, and the form id) as a whole token, and the found row must carry the same amount on the
 *      same side. Found → that row number is stamped (ledger + push log), nothing is appended. Id present with another
 *      amount → held for Accounts, never written.
 *   3. One claim per entry in `samyak_v12164_hisab_push_log` (hk_ref UNIQUE), the same rule as the R38 outbox gate
 *      `hisabCreditGateV12177`: only the pass that inserts the claim may append. A row the outbox gate (or the cutover)
 *      already claimed / pushed is never appended here — it is only found and stamped. A gate claim released after a
 *      clean GAS refusal (`V12177_GAS_REFUSED_NOT_WRITTEN`) may be claimed here, exactly like the gate would; once this
 *      worker holds the claim the gate sends GAS the neutral givenTo (Exp row only). So a settlement is credited once.
 *   4. A failed append is retried with back-off (2, 4, 8 … min, max 6 h; the tab is searched again first); after 10
 *      attempts the claim stays FAILED_CHECK_SHEET for Accounts (`V12177_HISAB_PUSH_GAVE_UP`).
 *   5. Cash to HO rows (DR-HO-12116-…, SHANKAR-AUTO-CR-…) belong to samyak_v12177_cash_to_ho_sheet_sync.js — skipped.
 *
 * Backlog rule: rows created before go-live (the first live pass stores `hisab_push_since_v12177` in
 * samyak_v12163_settings) are never written or stamped unless SAMYAK_V12177_HISAB_BACKLOG_REPLAY=on; even then a
 * hand-typed twin (same side + amount within ±2 days, no portal id) holds the entry. CMD-only read-only
 * GET /api/v12177/hisab-push/backlog shows per custodian: count, ₹, and whether each row is already in the tab.
 *
 * Switches (names only):
 *   SAMYAK_V12177_HISAB_PUSH            = on (default) | dryrun | off
 *   SAMYAK_V12177_HISAB_BACKLOG_REPLAY  = off (default) | on
 * Needs the Sheets token of samyak_v12163_custodian_ledger.js (OAuth key, else the runtime service account); with no
 * token, or a 403 because the workbook is not shared, nothing is written and the rows wait.
 * ============================================================================
 */

const custodianLedger = require('./samyak_v12163_custodian_ledger');

const VER_V12177_HP = 'v12.1.77-hisab-push';
const PUSHED_BY_V12177_HP = 'v12177-hisab-push';
const GATE_REFUSED_V12177_HP = 'V12177_GAS_REFUSED_NOT_WRITTEN'; // set by the R38 outbox gate (samyak_v800_…) — re-claimable
const RETRY_MARK_V12177_HP = 'V12177_HISAB_PUSH_RETRY';
const GAVE_UP_MARK_V12177_HP = 'V12177_HISAB_PUSH_GAVE_UP';
const HELD_MARK_V12177_HP = 'V12177_HISAB_PUSH_HELD';
const SINCE_KEY_V12177_HP = 'hisab_push_since_v12177';
const MIN_AGE_MIN_V12177_HP = 15;
const CLAIM_STALE_MIN_V12177_HP = 15;
const MAX_ATTEMPTS_V12177_HP = 10;
const BATCH_V12177_HP = 40;
const TICK_MS_V12177_HP = 2 * 60 * 1000;
const HOLD_RECHECK_MS_V12177_HP = 60 * 60 * 1000;
// Same key as the Cash to HO Sheet writer: both append to the custodian tabs, so they never run at the same time.
const ADVISORY_LOCK_KEY_V12177_HP = 1217701;
const CASH_TO_HO_OWNED_RE_V12177_HP = /^(DR-HO-12116-|SHANKAR-AUTO-CR-)/i;

const STATE_V12177_HP = { inFlight: false, lastTick: null, ticks: 0, started: false, deps: null, heldUntil: new Map() };

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function round2(n) { return Math.round(num(n) * 100) / 100; }
function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function titleCase(k) { const s = cleanLow(k); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
function dayDiff(a, b) { return Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400000); }
function ymdOf(v) {
  if (v instanceof Date) return new Date(v.getTime() + 19800000).toISOString().slice(0, 10);
  const s = cleanStr(v);
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
}

// ---------------------------------------------------------------------------
// Switches
// ---------------------------------------------------------------------------
function hisabPushModeV12177(env = process.env) {
  const m = cleanLow(env.SAMYAK_V12177_HISAB_PUSH);
  if (m === 'off' || m === '0' || m === 'false') return 'off';
  if (m === 'dryrun' || m === 'dry-run' || m === 'dry_run') return 'dryrun';
  return 'on';
}
function hisabBacklogReplayV12177(env = process.env) {
  const m = cleanLow(env.SAMYAK_V12177_HISAB_BACKLOG_REPLAY);
  return m === 'on' || m === '1' || m === 'true';
}
/** Back-off after `attempts` failures: 2, 4, 8, … minutes, capped at 6 h. */
function backoffMsV12177Hp(attempts) {
  const a = Math.max(1, Number(attempts) || 1);
  return Math.min(6 * 60, 2 * Math.pow(2, a - 1)) * 60000;
}

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------
/** hk_ref without the two-leg suffix the Hisab mirror adds (":CREDIT" / ":DEBIT"). */
function baseIdV12177Hp(hkRef) { return cleanStr(hkRef).replace(/:(CREDIT|DEBIT)$/i, ''); }

/** One custodian_ledger_v12163 row (+ LATERAL push-log columns) → the entry this worker handles. */
function entryFromLedgerRowV12177(row) {
  const r = row || {};
  const hkRef = cleanStr(r.hk_ref);
  const base = baseIdV12177Hp(hkRef);
  const formId = cleanStr(r.source_form_id);
  const createdAt = r.created_at instanceof Date ? r.created_at : new Date(r.created_at || 0);
  // A Cash to HO debit (DR-HO-12116-…) is written by its own writer with the txn id "[HO-12116-…]".
  const c2hoTxn = /^DR-(HO-12116-[A-Z0-9]+)$/i.test(base) ? base.slice(3) : '';
  return {
    ledgerId: Number(r.ledger_id) || 0,
    custodianKey: cleanStr(r.custodian_key),
    custodian: titleCase(r.custodian_key),
    ymd: ymdOf(r.ymd || r.entry_date) || ymdOf(createdAt),
    direction: cleanStr(r.direction).toUpperCase() === 'CREDIT' ? 'CREDIT' : 'DEBIT',
    amountRs: round2(r.amount_rs),
    fromTo: cleanStr(r.from_to).slice(0, 160),
    branch: cleanStr(r.for_branch).slice(0, 160),
    category: cleanStr(r.category).slice(0, 80),
    narration: cleanStr(r.narration).slice(0, 400),
    hkRef,
    formId,
    source: cleanStr(r.source),
    ids: Array.from(new Set([base, formId, c2hoTxn].filter(Boolean))),
    createdAtMs: createdAt.getTime() || 0,
    owner: CASH_TO_HO_OWNED_RE_V12177_HP.test(hkRef) ? 'CASH_TO_HO_SHEET_SYNC' : 'HISAB_PUSH',
    push: r.push_id ? {
      pushId: Number(r.push_id), status: cleanStr(r.push_status), by: cleanStr(r.push_by), error: cleanStr(r.push_error),
      attempts: Number(r.push_attempts) || 0, atMs: r.push_at ? new Date(r.push_at).getTime() : 0, hkRef: cleanStr(r.push_hk_ref)
    } : null
  };
}

/**
 * What this worker may do with an entry, from its push-log claim (pure):
 *   CLAIM_NEW       no claim yet → insert the claim, then search / append;
 *   CLAIM_EXISTING  claim released after a clean GAS refusal, or this worker's own retry / stale claim → re-claim;
 *   STAMP_ONLY      someone else (outbox gate, cutover) claimed or pushed it → find it in the tab and stamp, never append;
 *   BACKING_OFF / IN_FLIGHT / GAVE_UP → nothing this pass.
 */
function decideV12177Hp(e, nowMs) {
  const p = e && e.push;
  if (!p) return 'CLAIM_NEW';
  const mine = p.by === PUSHED_BY_V12177_HP;
  if (p.status === 'PUSHED') return 'STAMP_ONLY';
  if (p.status === 'FAILED_CHECK_SHEET' && p.error === GATE_REFUSED_V12177_HP) return 'CLAIM_EXISTING';
  if (mine && p.status === 'FAILED_CHECK_SHEET' && p.error.startsWith(RETRY_MARK_V12177_HP)) {
    if (p.attempts >= MAX_ATTEMPTS_V12177_HP) return 'GAVE_UP';
    return (Number(nowMs) || Date.now()) >= p.atMs + backoffMsV12177Hp(p.attempts) ? 'CLAIM_EXISTING' : 'BACKING_OFF';
  }
  if (mine && p.status === 'CLAIMED') {
    return (Number(nowMs) || Date.now()) - p.atMs > CLAIM_STALE_MIN_V12177_HP * 60000 ? 'CLAIM_EXISTING' : 'IN_FLIGHT';
  }
  if (mine && p.status === 'FAILED_CHECK_SHEET') return 'GAVE_UP'; // gave up / held: Accounts decides
  return 'STAMP_ONLY';
}

/**
 * Search a tab (raw values + parsed rows) for the entry. Whole-token match of any id in any cell; the row must carry the
 * same amount on the same side (Recd for a CREDIT, Spent for a DEBIT, ±₹0.50).
 * → { how: 'MATCH', row } | { how: 'ID_AMOUNT_DIFFERS', row } | { how: 'NONE', row: 0 }
 */
function findEntryInTabV12177(values, parsedRows, e) {
  const res = (e.ids || []).filter(Boolean).map((id) => new RegExp(`(^|[^A-Za-z0-9-])${escRe(id)}($|[^A-Za-z0-9-])`, 'i'));
  if (!res.length) return { how: 'NONE', row: 0 };
  const byRow = new Map((parsedRows || []).map((r) => [Number(r.sheetRow), r]));
  let differs = 0;
  for (let i = 0; i < (values || []).length; i++) {
    const cells = (values[i] || []).filter((c) => c != null && c !== '').map(String);
    if (!cells.some((c) => res.some((re) => re.test(c)))) continue;
    const p = byRow.get(i + 1);
    const amt = p ? (e.direction === 'CREDIT' ? num(p.recd) : num(p.spent)) : 0;
    if (p && Math.abs(amt - num(e.amountRs)) <= 0.5) return { how: 'MATCH', row: i + 1 };
    if (!differs) differs = i + 1;
  }
  return differs ? { how: 'ID_AMOUNT_DIFFERS', row: differs } : { how: 'NONE', row: 0 };
}

const ANY_PORTAL_ID_RE_V12177_HP = /\b(PSET|CSET|HKF?|EXP|CDR|HO-12116|DR-HO-12116|SHANKAR-AUTO-CR)-[A-Z0-9]/i;
/**
 * Backlog only: a hand-typed row (no portal id in any cell) with the same side + amount within ±2 days → its row number,
 * else 0. `values` (raw tab cells) lets a row whose id sits in the free-text column count as a portal row.
 */
function possibleManualTwinV12177Hp(parsedRows, e, values) {
  for (const r of parsedRows || []) {
    const amt = e.direction === 'CREDIT' ? num(r.recd) : num(r.spent);
    if (!(amt > 0) || Math.abs(amt - num(e.amountRs)) > 0.5) continue;
    if (!r.ymd || !e.ymd || Math.abs(dayDiff(r.ymd, e.ymd)) > 2) continue;
    if (cleanStr(r.portalRef)) continue;
    const raw = (values && values[Number(r.sheetRow) - 1]) || [];
    if (raw.some((c) => c != null && ANY_PORTAL_ID_RE_V12177_HP.test(String(c)))) continue;
    return Number(r.sheetRow) || 0;
  }
  return 0;
}

function lastSheetBalanceV12177Hp(parsedRows) {
  for (let i = (parsedRows || []).length - 1; i >= 0; i--) {
    const r = parsedRows[i];
    if (r && r.sheetBalance != null && Number.isFinite(Number(r.sheetBalance))) return round2(r.sheetBalance);
  }
  return null;
}

/** Narration we write: the ledger narration + every id as "[id]" (so the idempotency search always finds it). */
function narrationV12177Hp(e) {
  let text = cleanStr(e.narration) || (e.direction === 'CREDIT' ? `Cash received from ${e.branch || 'branch'}` : 'Cash paid');
  for (const id of e.ids) if (!text.includes(`[${id}]`)) text = `${text} [${id}]`;
  return `${text} [Portal v12.1.77]`.slice(0, 480);
}

/** Hisab tab row, header-mapped by mapHisabHeaderV12163 (same layout as the Cash to HO writer). */
function buildHisabRowV12177Hp(h, e, lastBalance) {
  const row = new Array(Math.max((h.header || []).length, 1)).fill('');
  const put = (k, v) => { if (h.map && h.map[k] != null && h.map[k] >= 0) row[h.map[k]] = v; };
  const isCredit = e.direction === 'CREDIT';
  const amt = round2(e.amountRs);
  put('date', e.ymd);
  put('fromTo', e.fromTo || (isCredit ? `Branch cash · ${e.branch}` : 'Exp.'));
  put('branch', e.branch || 'CO');
  put('category', e.source === 'PORTAL_SETTLEMENT' ? 'RecdfromBranch' : (e.category || (isCredit ? 'RecdfromBranch' : 'Others')));
  put('narration', narrationV12177Hp(e));
  if (isCredit) put('received', amt); else put('spent', amt);
  if (lastBalance != null) put('balance', round2(lastBalance + (isCredit ? amt : -amt)));
  put('ref', e.ids[0] || '');
  return row;
}

/**
 * Header cells can hold line breaks ("TXN\nDate", "Amount Recd\nTo Ankit"); mapHisabHeaderV12163 expects single spaces
 * (Ankit's tab was unreadable without this). Only the first 15 rows (where the header is searched) are normalised.
 */
function normalizeHeaderRowsV12177Hp(values) {
  return (values || []).map((r, i) => (i < 15 && Array.isArray(r) ? r.map((c) => (typeof c === 'string' ? c.replace(/\s+/g, ' ').trim() : c)) : r));
}

/**
 * The custodian tabs head both column D and column E "Purpose" (category, then the free text), and Anand's balance column
 * is "Remaining Amount": mapHisabHeaderV12163 leaves the narration (and there the balance) unmapped, so a row written
 * through it alone would carry no id and could never be found again. Map the free-text column (second "Purpose" /
 * narration-like header) and a "Remaining" balance column. Returns null when no column can hold the id.
 */
function completeHisabMapV12177Hp(h) {
  if (!h || !h.map) return null;
  const map = Object.assign({}, h.map);
  const header = (h.header || []).map((c) => cleanStr(c));
  const used = () => new Set(Object.values(map));
  if (map.narration == null) {
    const u = used();
    const j = header.findIndex((c, i) => !u.has(i) && /(narration|remark|description|details|particular|purpose)/i.test(c));
    if (j >= 0) map.narration = j;
  }
  if (map.balance == null) {
    const u = used();
    const j = header.findIndex((c, i) => !u.has(i) && /(balance|remaining|\bbal\b)/i.test(c));
    if (j >= 0) map.balance = j;
  }
  if (map.narration == null && map.ref == null) return null;
  return Object.assign({}, h, { map });
}

function resolveTabV12177Hp(titles, custodian) {
  const k = cleanLow(custodian);
  return (titles || []).find((t) => cleanLow(t) === k) || (titles || []).find((t) => cleanLow(t).startsWith(k)) || '';
}

function codedError(code, detail) { const e = new Error(detail ? `${code}: ${detail}` : code); e.codeV12177 = code; return e; }

// ---------------------------------------------------------------------------
// SQL
// ---------------------------------------------------------------------------
// Portal ledger rows with no Sheet row, active custodian, created after that custodian's 16-Dec cutover, with the
// push-log claim for the same entry (by hk_ref, or by the form id the R38 gate may have used).
const ROWS_SQL_V12177_HP = (where, limit) => `/*q:v12177-hisab-push*/
  SELECT l.ledger_id, l.custodian_key, to_char(l.entry_date, 'YYYY-MM-DD') AS ymd, l.direction, l.amount_rs, l.from_to, l.for_branch,
         l.category, l.narration, l.hk_ref, l.source_form_id, l.source, l.created_at,
         p.push_id, p.hk_ref AS push_hk_ref, p.status AS push_status, p.planned_by AS push_by, p.last_error AS push_error,
         p.attempts AS push_attempts, p.planned_at AS push_at
    FROM custodian_ledger_v12163 l
    JOIN mumbai_hisab_custodians_v37 c ON LOWER(c.custodian_key) = LOWER(l.custodian_key) AND COALESCE(c.is_active, TRUE)
    LEFT JOIN LATERAL (
      SELECT x.* FROM samyak_v12164_hisab_push_log x
       WHERE x.hk_ref = l.hk_ref OR (l.source_form_id IS NOT NULL AND (x.hk_ref = l.source_form_id OR x.source_form_id = l.source_form_id))
       ORDER BY (x.hk_ref = l.hk_ref) DESC, x.push_id
       LIMIT 1) p ON TRUE
   WHERE l.source IN ('PORTAL_SETTLEMENT', 'PORTAL_HISAB') AND l.counts_in_balance AND l.reverses_ledger_id IS NULL
     AND COALESCE(l.sheet_row, 0) <= 1 AND l.amount_rs > 0
     AND l.created_at > COALESCE(NULLIF(to_jsonb(c) ->> 'cutover_at', '')::timestamptz, '-infinity'::timestamptz)
     AND ${where}
   ORDER BY l.created_at, l.ledger_id
   LIMIT ${limit}`;
// $1 = go-live moment, $2 = backlog replay on. Cash to HO rows are left to their own writer.
const CANDIDATES_SQL_V12177_HP = ROWS_SQL_V12177_HP(`l.hk_ref !~* '^(DR-HO-12116-|SHANKAR-AUTO-CR-)'
     AND l.created_at <= NOW() - INTERVAL '${MIN_AGE_MIN_V12177_HP} minutes'
     AND (l.created_at >= $1::timestamptz OR $2::boolean)`, BATCH_V12177_HP);
// $1 = go-live moment (NULL before the first live pass → every unstamped row is backlog). Read-only.
const BACKLOG_SQL_V12177_HP = ROWS_SQL_V12177_HP(`($1::timestamptz IS NULL OR l.created_at < $1::timestamptz)`, 500);

const SINCE_READ_SQL_V12177_HP = `SELECT value FROM samyak_v12163_settings WHERE key = '${SINCE_KEY_V12177_HP}'`;
const SINCE_WRITE_SQL_V12177_HP = `INSERT INTO samyak_v12163_settings (key, value, updated_by) VALUES ('${SINCE_KEY_V12177_HP}', NOW()::text, '${PUSHED_BY_V12177_HP}')
  ON CONFLICT (key) DO NOTHING`;

const CLAIM_INSERT_SQL_V12177_HP = `INSERT INTO samyak_v12164_hisab_push_log
    (hk_ref, source_form_id, custodian_key, direction, amount_rs, entry_date, for_branch, narration, status, attempts, planned_by)
  VALUES ($1, $2, $3, $4, $5, $6::date, $7, $8, 'CLAIMED', 1, '${PUSHED_BY_V12177_HP}')
  ON CONFLICT (hk_ref) DO NOTHING
  RETURNING push_id, attempts`;
// Re-claim exactly the rows the R38 gate would re-claim (clean GAS refusal) plus this worker's own retry / stale claim.
const CLAIM_EXISTING_SQL_V12177_HP = `UPDATE samyak_v12164_hisab_push_log
     SET status = 'CLAIMED', attempts = attempts + 1, last_error = NULL, planned_by = '${PUSHED_BY_V12177_HP}', planned_at = NOW()
   WHERE push_id = $1
     AND ((status = 'FAILED_CHECK_SHEET' AND last_error = '${GATE_REFUSED_V12177_HP}')
          OR (planned_by = '${PUSHED_BY_V12177_HP}' AND status = 'FAILED_CHECK_SHEET' AND last_error LIKE '${RETRY_MARK_V12177_HP}%' AND attempts < ${MAX_ATTEMPTS_V12177_HP})
          OR (planned_by = '${PUSHED_BY_V12177_HP}' AND status = 'CLAIMED' AND planned_at < NOW() - INTERVAL '${CLAIM_STALE_MIN_V12177_HP} minutes'))
  RETURNING push_id, attempts`;

// ---------------------------------------------------------------------------
// Sheets access (shared client from the Cash to HO writer; tests inject a fake)
// ---------------------------------------------------------------------------
async function sheetsClientV12177Hp(opts) {
  if (opts.sheets) return opts.sheets;
  const token = await custodianLedger.sheetsTokenV12163();
  if (!token) return null;
  return require('./samyak_v12177_cash_to_ho_sheet_sync').defaultSheetsClientV12177(token);
}
function newCacheV12177Hp() { return { titles: null, values: new Map() }; }
async function custodianTabV12177Hp(sheets, cache, custodian, fresh) {
  const sid = custodianLedger.HISAB_KITAB_SHEET_ID_V12163;
  if (!cache.titles) {
    const t = await sheets.listTabs(sid);
    if (!t || !t.ok) throw codedError('SHEET_META_FAILED', `HTTP ${(t && t.status) || 0}`);
    cache.titles = t.titles || [];
  }
  const tab = resolveTabV12177Hp(cache.titles, custodian);
  if (!tab) throw codedError('HISAB_TAB_NOT_FOUND', custodian);
  if (fresh || !cache.values.has(tab)) {
    const v = await sheets.readValues(sid, tab, 'P');
    if (!v || !v.ok) throw codedError('SHEET_READ_FAILED', `${tab} HTTP ${(v && v.status) || 0}`);
    const values = normalizeHeaderRowsV12177Hp(v.values || []);
    cache.values.set(tab, { values, parsed: custodianLedger.parseHisabTabV12163(tab, values).rows, h: custodianLedger.mapHisabHeaderV12163(values) });
  }
  return Object.assign({ tab }, cache.values.get(tab));
}

// ---------------------------------------------------------------------------
// Writes (live only)
// ---------------------------------------------------------------------------
async function stampV12177Hp(pool, e, pushId, tab, row, balanceAfter) {
  await pool.query(`UPDATE custodian_ledger_v12163 SET sheet_tab = $2, sheet_row = $3, sheet_pushed_at = NOW()
      WHERE ledger_id = $1 AND COALESCE(sheet_row, 0) <= 1`, [e.ledgerId, tab, row]);
  if (pushId) {
    await pool.query(`UPDATE samyak_v12164_hisab_push_log SET status = 'PUSHED', sheet_row = $2, sheet_balance_after_rs = COALESCE($3, sheet_balance_after_rs),
        pushed_at = COALESCE(pushed_at, NOW()), last_error = NULL WHERE push_id = $1`, [pushId, row, balanceAfter == null ? null : balanceAfter]);
  }
}
async function releaseClaimV12177Hp(pool, pushId, mark, detail) {
  await pool.query(`UPDATE samyak_v12164_hisab_push_log SET status = 'FAILED_CHECK_SHEET', last_error = $2 WHERE push_id = $1 AND status = 'CLAIMED'`,
    [pushId, `${mark}${detail ? `: ${cleanStr(detail).slice(0, 160)}` : ''}`]);
}
async function ensureSinceV12177Hp(pool, live) {
  let r = await pool.query(SINCE_READ_SQL_V12177_HP);
  let v = r.rows && r.rows[0] ? cleanStr(r.rows[0].value) : '';
  if (!v && live) {
    await pool.query(SINCE_WRITE_SQL_V12177_HP);
    r = await pool.query(SINCE_READ_SQL_V12177_HP);
    v = r.rows && r.rows[0] ? cleanStr(r.rows[0].value) : '';
  }
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : '';
}

// ---------------------------------------------------------------------------
// One pass
// ---------------------------------------------------------------------------
/** opts: { env, sheets (fake client for tests), now (ms), reason }. */
async function runHisabPushTickV12177(pool, opts = {}) {
  const env = opts.env || process.env;
  const mode = hisabPushModeV12177(env);
  const replay = hisabBacklogReplayV12177(env);
  const out = { version: VER_V12177_HP, mode, backlogReplay: replay, reason: opts.reason || 'MANUAL', since: '', candidates: 0, appended: 0, stamped: 0, held: 0, skipped: 0, failed: 0, planned: [], errors: {} };
  const bump = (k) => { out.errors[k] = (out.errors[k] || 0) + 1; };
  if (mode === 'off') return Object.assign(out, { skippedPass: true, why: 'SWITCH_OFF' });
  if (!pool || typeof pool.query !== 'function') return Object.assign(out, { skippedPass: true, why: 'NO_DB' });
  if (STATE_V12177_HP.inFlight) return Object.assign(out, { skippedPass: true, why: 'IN_FLIGHT' });
  STATE_V12177_HP.inFlight = true;
  const live = mode === 'on';
  const now = Number(opts.now) || Date.now();
  let lockClient = null;
  try {
    if (live) {
      if (typeof pool.connect !== 'function') return Object.assign(out, { skippedPass: true, why: 'NO_LOCK' });
      lockClient = await pool.connect().catch(() => null);
      if (!lockClient) return Object.assign(out, { skippedPass: true, why: 'NO_LOCK' });
      const lk = await lockClient.query('SELECT pg_try_advisory_lock($1) AS ok', [ADVISORY_LOCK_KEY_V12177_HP]).catch(() => ({ rows: [{ ok: false }] }));
      if (!(lk.rows && lk.rows[0] && lk.rows[0].ok)) { lockClient.release(); lockClient = null; return Object.assign(out, { skippedPass: true, why: 'LOCKED_BY_OTHER_WRITER' }); }
    }
    out.since = await ensureSinceV12177Hp(pool, live);
    // Before the first live pass there is no go-live moment: everything is backlog (a dry run then lists nothing new).
    const sinceIso = out.since || new Date(now).toISOString();
    const rows = (await pool.query(CANDIDATES_SQL_V12177_HP, [sinceIso, replay])).rows || [];
    out.candidates = rows.length;
    if (!rows.length) return out;
    const sheets = await sheetsClientV12177Hp(opts);
    if (!sheets) { out.errors.NO_SHEETS_TOKEN = rows.length; return out; }
    const cache = newCacheV12177Hp();
    for (const r of rows) {
      const e = entryFromLedgerRowV12177(r);
      const backlog = e.createdAtMs < Date.parse(sinceIso);
      if (e.owner !== 'HISAB_PUSH') { out.skipped += 1; bump('CASH_TO_HO_OWNED'); continue; }  // belt and braces (SQL filters)
      if (backlog && !replay) { out.skipped += 1; bump('BACKLOG_NOT_REPLAYED'); continue; } // belt and braces (SQL filters)
      if (!e.ledgerId || !e.custodian || !(e.amountRs > 0) || !e.ids.length) { out.skipped += 1; bump('BAD_ENTRY'); continue; }
      const decision = decideV12177Hp(e, now);
      if (decision === 'BACKING_OFF' || decision === 'IN_FLIGHT' || decision === 'GAVE_UP') { out.skipped += 1; bump(decision); continue; }
      const held = STATE_V12177_HP.heldUntil.get(e.ledgerId);
      if (held && held > now) { out.skipped += 1; bump('HELD_RECHECK_LATER'); continue; }
      let pushId = e.push ? e.push.pushId : 0;
      let claimed = false;
      try {
        let t = await custodianTabV12177Hp(sheets, cache, e.custodian, false);
        let hit = findEntryInTabV12177(t.values, t.parsed, e);
        if (hit.how === 'ID_AMOUNT_DIFFERS') {
          out.held += 1; bump('ID_ON_SHEET_AMOUNT_DIFFERS');
          if (!live) out.planned.push({ ledgerId: e.ledgerId, custodian: e.custodian, amountRs: e.amountRs, how: 'HELD_ID_AMOUNT_DIFFERS', row: hit.row });
          STATE_V12177_HP.heldUntil.set(e.ledgerId, now + HOLD_RECHECK_MS_V12177_HP);
          continue;
        }
        if (decision === 'STAMP_ONLY') {
          if (hit.how !== 'MATCH') {
            out.held += 1; bump('CLAIMED_ELSEWHERE_NOT_ON_SHEET');
            STATE_V12177_HP.heldUntil.set(e.ledgerId, now + HOLD_RECHECK_MS_V12177_HP);
            continue;
          }
          if (!live) { out.planned.push({ ledgerId: e.ledgerId, custodian: e.custodian, amountRs: e.amountRs, how: 'STAMP_ONLY', tab: t.tab, row: hit.row }); continue; }
          await stampV12177Hp(pool, e, pushId, t.tab, hit.row, null);
          out.stamped += 1;
          continue;
        }
        // CLAIM_NEW / CLAIM_EXISTING — only the pass that holds the claim may append.
        if (!live) {
          out.planned.push({ ledgerId: e.ledgerId, custodian: e.custodian, amountRs: e.amountRs, direction: e.direction, how: hit.how === 'MATCH' ? 'ALREADY_ON_SHEET' : 'WOULD_APPEND', tab: t.tab, row: hit.row });
          continue;
        }
        const c = decision === 'CLAIM_NEW'
          ? await pool.query(CLAIM_INSERT_SQL_V12177_HP, [e.hkRef, e.formId || null, e.custodian, e.direction, e.amountRs, e.ymd, e.branch, `v12.1.77 Hisab push: [${e.ids.join('] [')}]`])
          : await pool.query(CLAIM_EXISTING_SQL_V12177_HP, [pushId]);
        if (!c.rows || !c.rows[0]) { out.skipped += 1; bump('CLAIM_LOST'); continue; }
        claimed = true;
        pushId = Number(c.rows[0].push_id);
        if (hit.how === 'MATCH') { await stampV12177Hp(pool, e, pushId, t.tab, hit.row, null); out.stamped += 1; continue; }
        // Fresh read right before the append: search again (idempotency) and take the current last-row balance.
        t = await custodianTabV12177Hp(sheets, cache, e.custodian, true);
        hit = findEntryInTabV12177(t.values, t.parsed, e);
        if (hit.how === 'MATCH') { await stampV12177Hp(pool, e, pushId, t.tab, hit.row, null); out.stamped += 1; continue; }
        if (hit.how === 'ID_AMOUNT_DIFFERS') { await releaseClaimV12177Hp(pool, pushId, HELD_MARK_V12177_HP, `id on ${t.tab} row ${hit.row} with another amount`); out.held += 1; bump('ID_ON_SHEET_AMOUNT_DIFFERS'); continue; }
        if (backlog) {
          const twin = possibleManualTwinV12177Hp(t.parsed, e, t.values);
          if (twin) { await releaseClaimV12177Hp(pool, pushId, HELD_MARK_V12177_HP, `possible hand-typed twin ${t.tab} row ${twin}`); out.held += 1; bump('POSSIBLE_MANUAL_TWIN'); continue; }
        }
        if (!t.h) throw codedError('HISAB_HEADER_NOT_FOUND', t.tab);
        if ((e.direction === 'CREDIT' ? t.h.map.received : t.h.map.spent) == null) throw codedError('HISAB_AMOUNT_COLUMN_NOT_FOUND', t.tab);
        const hx = completeHisabMapV12177Hp(t.h);
        if (!hx) throw codedError('HISAB_ID_COLUMN_NOT_FOUND', t.tab); // never write a row its id cannot be found in
        const last = lastSheetBalanceV12177Hp(t.parsed);
        const row = buildHisabRowV12177Hp(hx, e, last);
        const a = await sheets.append(custodianLedger.HISAB_KITAB_SHEET_ID_V12163, t.tab, 'P', row);
        if (!a || !a.ok) throw codedError('SHEET_APPEND_FAILED', `${t.tab} HTTP ${(a && a.status) || 0}`);
        cache.values.delete(t.tab);
        // Row number unknown → the next pass finds the id and stamps the real row (the claim is retried, not re-appended).
        if (!(a.row > 1)) throw codedError('APPENDED_ROW_UNCONFIRMED', t.tab);
        await stampV12177Hp(pool, e, pushId, t.tab, a.row, last == null ? null : round2(last + (e.direction === 'CREDIT' ? e.amountRs : -e.amountRs)));
        out.appended += 1;
      } catch (err) {
        const code = cleanStr(err && err.codeV12177) || 'ERROR';
        bump(code);
        out.failed += 1;
        if (live && claimed && pushId) {
          const attempts = Number((e.push && e.push.attempts) || 0) + 1;
          const mark = attempts >= MAX_ATTEMPTS_V12177_HP ? GAVE_UP_MARK_V12177_HP : RETRY_MARK_V12177_HP;
          await releaseClaimV12177Hp(pool, pushId, mark, err && err.message).catch(() => {});
        }
      }
    }
    return out;
  } catch (err) {
    out.errors.TICK_ERROR = cleanStr(err && err.message).slice(0, 160);
    return out;
  } finally {
    if (lockClient) {
      await lockClient.query('SELECT pg_advisory_unlock($1)', [ADVISORY_LOCK_KEY_V12177_HP]).catch(() => {});
      lockClient.release();
    }
    STATE_V12177_HP.inFlight = false;
    out.finishedAt = new Date().toISOString();
    STATE_V12177_HP.lastTick = Object.assign({}, out, { planned: out.planned.length });
    STATE_V12177_HP.ticks += 1;
  }
}

// ---------------------------------------------------------------------------
// Backlog report (read-only: SELECTs + Sheet GETs only)
// ---------------------------------------------------------------------------
async function hisabBacklogReportV12177(pool, opts = {}) {
  const env = opts.env || process.env;
  const sinceRow = (await pool.query(SINCE_READ_SQL_V12177_HP)).rows || [];
  const sinceVal = sinceRow[0] ? cleanStr(sinceRow[0].value) : '';
  const since = Number.isFinite(Date.parse(sinceVal)) ? new Date(Date.parse(sinceVal)).toISOString() : null;
  const rows = (await pool.query(BACKLOG_SQL_V12177_HP, [since])).rows || [];
  const out = {
    ok: true, version: VER_V12177_HP, readOnly: true, pushMode: hisabPushModeV12177(env), backlogReplay: hisabBacklogReplayV12177(env) ? 'on' : 'off',
    goLiveSince: since, note: since ? 'Rows created before go-live.' : 'Not live yet: every portal ledger row without a Sheet row is listed.',
    entries: rows.length, totalRs: 0, sheetChecked: false, custodians: [], items: []
  };
  if (!rows.length) return out;
  let sheets = null;
  try { sheets = await sheetsClientV12177Hp(opts); } catch (_e) { sheets = null; }
  out.sheetChecked = Boolean(sheets);
  if (!sheets) out.sheetError = 'NO_SHEETS_TOKEN';
  const cache = newCacheV12177Hp();
  const per = new Map();
  for (const r of rows) {
    const e = entryFromLedgerRowV12177(r);
    out.totalRs = round2(out.totalRs + e.amountRs);
    const item = { ledgerId: e.ledgerId, custodian: e.custodian, date: e.ymd, direction: e.direction, amountRs: e.amountRs, branch: e.branch, ids: e.ids, source: e.source,
      owner: e.owner, pushLog: e.push ? { status: e.push.status, by: e.push.by } : null, alreadyInTabRow: 0, idAmountDiffersRow: 0, possibleManualTwinRow: 0, sheetCheck: 'NOT_CHECKED' };
    if (sheets) {
      try {
        const t = await custodianTabV12177Hp(sheets, cache, e.custodian, false);
        const hit = findEntryInTabV12177(t.values, t.parsed, e);
        item.tab = t.tab;
        if (hit.how === 'MATCH') item.alreadyInTabRow = hit.row;
        if (hit.how === 'ID_AMOUNT_DIFFERS') item.idAmountDiffersRow = hit.row;
        if (hit.how === 'NONE') item.possibleManualTwinRow = possibleManualTwinV12177Hp(t.parsed, e, t.values);
        item.sheetCheck = 'CHECKED';
      } catch (err) { item.sheetCheck = cleanStr(err && err.message).slice(0, 120); }
    }
    out.items.push(item);
    const k = e.custodian;
    if (!per.has(k)) per.set(k, { custodian: k, count: 0, totalRs: 0, creditRs: 0, debitRs: 0, alreadyInTab: { count: 0, rs: 0 }, notInTab: { count: 0, rs: 0 }, notChecked: { count: 0, rs: 0 }, idAmountDiffers: 0, possibleManualTwins: 0, cashToHoOwned: { count: 0, rs: 0 } });
    const s = per.get(k);
    s.count += 1; s.totalRs = round2(s.totalRs + e.amountRs);
    if (e.direction === 'CREDIT') s.creditRs = round2(s.creditRs + e.amountRs); else s.debitRs = round2(s.debitRs + e.amountRs);
    if (e.owner !== 'HISAB_PUSH') { s.cashToHoOwned.count += 1; s.cashToHoOwned.rs = round2(s.cashToHoOwned.rs + e.amountRs); }
    const bucket = item.sheetCheck !== 'CHECKED' ? s.notChecked : (item.alreadyInTabRow ? s.alreadyInTab : s.notInTab);
    bucket.count += 1; bucket.rs = round2(bucket.rs + e.amountRs);
    if (item.idAmountDiffersRow) s.idAmountDiffers += 1;
    if (item.possibleManualTwinRow) s.possibleManualTwins += 1;
  }
  out.custodians = Array.from(per.values()).sort((a, b) => a.custodian.localeCompare(b.custodian));
  return out;
}

// ---------------------------------------------------------------------------
// Status, routes, worker
// ---------------------------------------------------------------------------
function publicStatusV12177Hp(env = process.env) {
  return { version: VER_V12177_HP, mode: hisabPushModeV12177(env), backlogReplay: hisabBacklogReplayV12177(env) ? 'on' : 'off', ticks: STATE_V12177_HP.ticks, lastTick: STATE_V12177_HP.lastTick };
}

function isCmdV12177Hp(req) {
  try { return require('./samyak_v12177_cert_sheet_import').isCmdRequestV12177(req); } catch (_e) { return false; }
}

function mountHisabPushRoutesV12177(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  app.get('/api/v12177/hisab-push/status', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCmdV12177Hp(req)) return res.status(403).json({ ok: false, error: 'CMD only.' });
    return res.json(Object.assign({ ok: true }, publicStatusV12177Hp()));
  });
  app.get('/api/v12177/hisab-push/backlog', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCmdV12177Hp(req)) return res.status(403).json({ ok: false, error: 'CMD only.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try { return res.json(await hisabBacklogReportV12177(pool)); } catch (e) { return res.status(500).json({ ok: false, error: cleanStr(e && e.message).slice(0, 200) }); }
  });
}

async function guardedTickV12177Hp(reason) {
  const d = STATE_V12177_HP.deps;
  if (!d) return null;
  const pool = d.getPool();
  if (!pool) return null;
  try { if (typeof d.isLeader === 'function' && !(await d.isLeader())) return null; } catch (_e) { return null; }
  const out = await runHisabPushTickV12177(pool, { reason }).catch(() => null);
  if (out && !out.skippedPass && (out.candidates || Object.keys(out.errors || {}).length)) {
    console.log('[v12.1.77 HISAB_PUSH]', JSON.stringify({ mode: out.mode, backlogReplay: out.backlogReplay, candidates: out.candidates, appended: out.appended, stamped: out.stamped, held: out.held, skipped: out.skipped, failed: out.failed, errors: out.errors }));
  }
  return out;
}

function startHisabPushV12177(deps = {}) {
  if (STATE_V12177_HP.started) return;
  if (process.env.DISABLE_BG_WORKERS === '1' || process.env.NODE_ENV === 'test' || hisabPushModeV12177() === 'off') return;
  STATE_V12177_HP.deps = { getPool: typeof deps.getPool === 'function' ? deps.getPool : () => null, isLeader: deps.isLeader };
  STATE_V12177_HP.started = true;
  const t = setInterval(() => { guardedTickV12177Hp('INTERVAL_2M'); }, TICK_MS_V12177_HP);
  if (t.unref) t.unref();
  const b = setTimeout(() => { guardedTickV12177Hp('BOOT'); }, 90000);
  if (b.unref) b.unref();
}

module.exports = {
  VER_V12177_HP,
  PUSHED_BY_V12177_HP,
  GATE_REFUSED_V12177_HP,
  RETRY_MARK_V12177_HP,
  GAVE_UP_MARK_V12177_HP,
  SINCE_KEY_V12177_HP,
  MIN_AGE_MIN_V12177_HP,
  MAX_ATTEMPTS_V12177_HP,
  ADVISORY_LOCK_KEY_V12177_HP,
  STATE_V12177_HP,
  CANDIDATES_SQL_V12177_HP,
  BACKLOG_SQL_V12177_HP,
  CLAIM_INSERT_SQL_V12177_HP,
  CLAIM_EXISTING_SQL_V12177_HP,
  hisabPushModeV12177,
  hisabBacklogReplayV12177,
  backoffMsV12177Hp,
  baseIdV12177Hp,
  entryFromLedgerRowV12177,
  decideV12177Hp,
  findEntryInTabV12177,
  possibleManualTwinV12177Hp,
  lastSheetBalanceV12177Hp,
  narrationV12177Hp,
  normalizeHeaderRowsV12177Hp,
  completeHisabMapV12177Hp,
  buildHisabRowV12177Hp,
  runHisabPushTickV12177,
  hisabBacklogReportV12177,
  publicStatusV12177Hp,
  mountHisabPushRoutesV12177,
  startHisabPushV12177
};
