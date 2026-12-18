'use strict';
/**
 * ============================================================================
 * v12.1.77 — Cash to HO / Bank Deposit → 2026 Fees Received "Exp" tab + custodian Hisab Kitab tab (Sheets API v4)
 * ============================================================================
 * Why (18-Dec-2026 reconciliation): POST /api/v12116/forms/cash-to-ho saves the entry and queues a PENDING row in
 * `financial_ledger_outbox`, but nothing ever read that queue — Cash to HO / Bank Deposit entries never reached the
 * Exp tab or the custodian's Hisab tab (e.g. two Krishna entries on 18-Dec).
 *
 * What this does (PostgreSQL stays the truth; the Sheets are one-way mirrors; GAS is never called):
 *   1. A worker reads `financial_ledger_outbox` rows of entryKind DEBIT_CASH_TO_HO and writes, through the same
 *      direct Sheets API path as the v12.1.63 Exp writer (samyak_v12163_custodian_ledger.js: same token, same
 *      header-mapped column layout, same idempotency-by-form-id idea):
 *        - one row in the Fees workbook "Exp" tab,
 *        - one DEBIT row in the custodian's own Hisab Kitab tab,
 *        - for SHANKAR_HANDOVER, one CREDIT row in Shankar's Hisab tab.
 *   2. Idempotent: before every append the target tab is read and searched for the entry's id (HO-12116-…), which
 *      every row we write carries in its narration ("[HO-12116-…]") and in the id column when the tab has one.
 *      Found → the existing row number is stamped, nothing is appended. A row is never written twice.
 *   3. Row numbers are stamped back: per target in payload_json.v12177.done, and on the custodian ledger rows
 *      (custodian_ledger_v12163.sheet_tab / sheet_row for DR-<id> and the Shankar auto-credit).
 *   4. Each outbox row is claimed (sync_status CLAIMED_V12177) before any Sheet call; failures retry with back-off
 *      (2, 4, 8 … min, capped at 6 h); after 10 attempts the row goes to DEAD_LETTER (shown in Admin → logs).
 *   5. Runs only on the active Cloud Run revision (ACTIVE_REVISION_SEQ lease) and under a PG advisory lock, so two
 *      instances never append to the same tab at the same time.
 *
 * Backlog rule: only rows that the NEW route code tagged (`payload_json.autoSheetSyncV12177`) flow automatically.
 * Rows queued before this release (no tag) are the backlog. They are sent only when
 * SAMYAK_V12177_CASH_TO_HO_BACKLOG_REPLAY=on, and even then an entry is held (not written) when its custodian tab
 * already has a hand-typed row of the same amount within ±2 days (possible manual twin). CMD sees exactly what a
 * replay would write — and whether each entry is already on the Sheet — at the read-only
 * GET /api/v12177/cash-to-ho/sheet-sync/backlog.
 *
 * Switches (names only):
 *   SAMYAK_V12177_CASH_TO_HO_SHEET_SYNC      = on (default) | dryrun | off   — kill switch for the whole worker.
 *   SAMYAK_V12177_CASH_TO_HO_BACKLOG_REPLAY  = off (default) | on            — pre-release PENDING rows.
 * Default "on" is safe because it touches only entries created after this code is live, is idempotent by id, and
 * writes nothing at all if the Sheets token is missing.
 * ============================================================================
 */

const custodianLedger = require('./samyak_v12163_custodian_ledger');

const VER_V12177_C2HO = 'v12.1.77-cash-to-ho-sheet-sync';
const AUTO_TAG_KEY_V12177 = 'autoSheetSyncV12177';
const ENTRY_KIND_V12177 = 'DEBIT_CASH_TO_HO';
const HO_BRANCH_V12177 = 'CO';
const EXP_TAB_V12177 = 'Exp';
const MAX_ATTEMPTS_V12177 = 10;
const BATCH_V12177 = 20;
const TICK_MS_V12177 = 2 * 60 * 1000;
const CLAIM_STALE_MIN_V12177 = 15;
const TWIN_HOLD_MS_V12177 = 6 * 3600 * 1000;
const ADVISORY_LOCK_KEY_V12177 = 1217701;
const DEST_LABEL_V12177 = Object.freeze({ BANK_DEPOSIT: 'Bank Deposit', CMD_OFFICE: 'CMD Office', SHANKAR_HANDOVER: 'Handover to Shankar' });
const PORTAL_C2HO_ID_RE_V12177 = /\bHO-12116-[A-Z0-9]/i;

const STATE_V12177_C2HO = { inFlight: false, lastTick: null, ticks: 0, started: false, deps: null, nudgeTimer: null };

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function round2(n) { return Math.round(num(n) * 100) / 100; }
function istYmd(d) { const t = d instanceof Date ? d.getTime() : Date.parse(d); return new Date((Number.isFinite(t) ? t : Date.now()) + 19800000).toISOString().slice(0, 10); }
function dayDiff(a, b) { return Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400000); }
function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function titleCase(k) { const s = cleanLow(k); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

// ---------------------------------------------------------------------------
// Switches
// ---------------------------------------------------------------------------
function syncModeV12177(env = process.env) {
  const m = cleanLow(env.SAMYAK_V12177_CASH_TO_HO_SHEET_SYNC);
  if (m === 'off' || m === '0' || m === 'false') return 'off';
  if (m === 'dryrun' || m === 'dry-run' || m === 'dry_run') return 'dryrun';
  return 'on';
}
function backlogReplayV12177(env = process.env) {
  const m = cleanLow(env.SAMYAK_V12177_CASH_TO_HO_BACKLOG_REPLAY);
  return m === 'on' || m === '1' || m === 'true';
}
/** Back-off after `attempts` failures: 2, 4, 8, … minutes, capped at 6 h. */
function backoffMsV12177(attempts) {
  const a = Math.max(1, Number(attempts) || 1);
  return Math.min(6 * 60, 2 * Math.pow(2, a - 1)) * 60000;
}

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------
/** One outbox row (+ LEFT JOINed samyak_v12116_cash_to_ho columns) → the entry the worker writes. */
function entryFromOutboxRowV12177(row) {
  const p = (row && row.payload_json && typeof row.payload_json === 'object') ? row.payload_json : {};
  const txnId = cleanStr(row.ledger_txn_id || p.txnId);
  const custodianKey = cleanStr(row.h_custodian_key || p.custodianKey).toUpperCase();
  const destination = cleanStr(row.h_destination || p.destination).toUpperCase();
  const createdAt = row.h_created_at || p.createdAt || row.created_at;
  return {
    outboxId: cleanStr(row.outbox_id),
    syncStatus: cleanStr(row.sync_status),
    txnId,
    custodianKey,
    custodian: titleCase(custodianKey),
    destination,
    destinationLabel: DEST_LABEL_V12177[destination] || titleCase(destination.replace(/_/g, ' ')),
    amountRs: round2(row.h_amount_rs != null ? row.h_amount_rs : p.amountRs),
    utr: cleanStr(row.h_utr != null ? row.h_utr : p.utrOrSlipRef).slice(0, 80),
    remarks: cleanStr(row.h_remarks != null ? row.h_remarks : p.remarks).slice(0, 200),
    shankarCreditId: cleanStr(row.h_shankar_credit_id) || (destination === 'SHANKAR_HANDOVER' ? `SHANKAR-AUTO-CR-${txnId}` : ''),
    ymd: istYmd(createdAt instanceof Date ? createdAt : new Date(createdAt || Date.now())),
    auto: Boolean(p[AUTO_TAG_KEY_V12177]),
    progress: (p.v12177 && typeof p.v12177 === 'object') ? p.v12177 : {}
  };
}

/** Where one entry goes. */
function targetsForEntryV12177(e) {
  const t = [
    { key: 'exp', kind: 'EXP', sheetId: custodianLedger.FEES_FORM_SHEET_ID_V12163, tab: EXP_TAB_V12177 },
    { key: 'hisab', kind: 'HISAB', sheetId: custodianLedger.HISAB_KITAB_SHEET_ID_V12163, custodian: e.custodian, direction: 'DEBIT' }
  ];
  if (e.destination === 'SHANKAR_HANDOVER') {
    t.push({ key: 'shankar', kind: 'HISAB', sheetId: custodianLedger.HISAB_KITAB_SHEET_ID_V12163, custodian: 'Shankar', direction: 'CREDIT' });
  }
  return t;
}

/** Narration carried by every row we write; always ends with "[<id>]" so the idempotency search finds it. */
function narrationV12177(e) {
  const parts = [`Cash to HO — ${e.destinationLabel}`];
  if (e.utr) parts.push(`Ref/UTR: ${e.utr}`);
  if (e.remarks) parts.push(e.remarks);
  if (e.destination === 'SHANKAR_HANDOVER') parts.push(`from ${e.custodian}`);
  return `${parts.join(' | ').slice(0, 360)} [${e.txnId}]`;
}

/** 1-based Sheet row that already carries `id` as a whole token in any cell, else 0. */
function findRowWithIdV12177(values, id) {
  const want = cleanStr(id);
  if (!want) return 0;
  const re = new RegExp(`(^|[^A-Za-z0-9-])${escRe(want)}($|[^A-Za-z0-9-])`, 'i');
  for (let i = 0; i < (values || []).length; i++) {
    const r = values[i] || [];
    for (const c of r) if (c != null && c !== '' && re.test(String(c))) return i + 1;
  }
  return 0;
}

/** Exp tab row, same header-mapped layout as the v12.1.63 Exp writer (mapExpHeaderV12163). */
function buildExpRowV12177(map, width, e) {
  const row = new Array(Math.max(Number(width) || 0, 1)).fill('');
  const put = (k, v) => { if (map && map[k] >= 0) row[map[k]] = v; };
  put('timestamp', e.ymd);
  put('branch', HO_BRANCH_V12177);
  put('amount', round2(e.amountRs));
  put('head', `Cash to HO – ${e.destinationLabel}`);
  put('narration', narrationV12177(e));
  put('mode', 'Cash');
  put('by', `${e.custodian} (custodian)`);
  put('ref', e.txnId);
  put('to', e.destinationLabel);
  return row;
}

/** Running balance of the tab's last row with an amount (Last-Row Law, v12.1.64), or null. */
function lastSheetBalanceV12177(parsedRows) {
  for (let i = (parsedRows || []).length - 1; i >= 0; i--) {
    const r = parsedRows[i];
    if (r && r.sheetBalance != null && Number.isFinite(Number(r.sheetBalance))) return round2(r.sheetBalance);
  }
  return null;
}

/** Hisab tab row (DEBIT for the custodian, CREDIT for Shankar), header-mapped by mapHisabHeaderV12163. */
function buildHisabRowV12177(h, e, direction, lastBalance) {
  const width = Math.max((h.header || []).length, 1);
  const row = new Array(width).fill('');
  const put = (k, v) => { if (h.map && h.map[k] != null && h.map[k] >= 0) row[h.map[k]] = v; };
  const amt = round2(e.amountRs);
  const isCredit = direction === 'CREDIT';
  put('date', e.ymd);
  put('fromTo', isCredit ? `${e.custodian} (Cash to HO)` : (e.destination === 'SHANKAR_HANDOVER' ? 'Shankar' : e.destinationLabel));
  put('branch', HO_BRANCH_V12177);
  put('category', isCredit || e.destination === 'SHANKAR_HANDOVER' ? 'Cash to HO' : 'Fees to HO');
  put('narration', narrationV12177(e));
  if (isCredit) put('received', amt); else put('spent', amt);
  if (lastBalance != null) put('balance', round2(lastBalance + (isCredit ? amt : -amt)));
  put('ref', e.txnId);
  return row;
}

/**
 * Backlog safety: a hand-typed row in the custodian tab with the same direction and amount (±₹0.50) within ±2 days
 * and no portal id is probably the same cash movement typed by the custodian. Returns that row number or 0.
 */
function possibleManualTwinV12177(parsedRows, e, direction) {
  for (const r of parsedRows || []) {
    const amt = direction === 'CREDIT' ? num(r.recd) : num(r.spent);
    if (!(amt > 0) || Math.abs(amt - num(e.amountRs)) > 0.5) continue;
    if (Math.abs(dayDiff(r.ymd, e.ymd)) > 2) continue;
    if (cleanStr(r.portalRef) || PORTAL_C2HO_ID_RE_V12177.test(cleanStr(r.narration))) continue;
    return Number(r.sheetRow) || 0;
  }
  return 0;
}

function resolveTabV12177(titles, custodian) {
  const k = cleanLow(custodian);
  return (titles || []).find((t) => cleanLow(t) === k) || (titles || []).find((t) => cleanLow(t).startsWith(k)) || '';
}

// ---------------------------------------------------------------------------
// Sheets client (direct Sheets API v4 with the v12.1.63 token; tests inject a fake)
// ---------------------------------------------------------------------------
function defaultSheetsClientV12177(token, fetchImpl) {
  const f = fetchImpl || fetch;
  const base = (sheetId) => `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}`;
  const rng = (tab, cols) => `'${String(tab).replace(/'/g, "''")}'!A1:${cols || 'Z'}`;
  return {
    async listTabs(sheetId) {
      const r = await f(`${base(sheetId)}?fields=sheets.properties.title`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) }).catch(() => null);
      if (!r || !r.ok) return { ok: false, status: (r && r.status) || 0 };
      const j = await r.json().catch(() => ({}));
      return { ok: true, titles: ((j && j.sheets) || []).map((s) => s.properties && s.properties.title).filter(Boolean) };
    },
    async readValues(sheetId, tab, cols) {
      const u = `${base(sheetId)}/values/${encodeURIComponent(rng(tab, cols))}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING&majorDimension=ROWS`;
      const r = await f(u, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(25000) }).catch(() => null);
      if (!r || !r.ok) return { ok: false, status: (r && r.status) || 0 };
      const j = await r.json().catch(() => ({}));
      return { ok: true, values: (j && j.values) || [] };
    },
    async append(sheetId, tab, cols, row) {
      const range = `'${String(tab).replace(/'/g, "''")}'!A:${cols || 'Z'}`;
      const u = `${base(sheetId)}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
      const r = await f(u, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ values: [row] }), signal: AbortSignal.timeout(15000) }).catch(() => null);
      if (!r || !r.ok) return { ok: false, status: (r && r.status) || 0 };
      const j = await r.json().catch(() => ({}));
      const m = cleanStr(j && j.updates && j.updates.updatedRange).match(/![A-Z]+(\d+)/);
      return { ok: true, row: m ? Number(m[1]) : 0 };
    }
  };
}

function codedError(code, detail) { const e = new Error(detail ? `${code}: ${detail}` : code); e.codeV12177 = code; return e; }

/** Per-pass cache of tab titles and values (so 20 entries cost one read per tab). */
function newCacheV12177() { return { titles: new Map(), values: new Map() }; }

async function tabValuesV12177(sheets, cache, sheetId, tab, cols) {
  const k = `${sheetId}|${tab}`;
  if (cache.values.has(k)) return cache.values.get(k);
  const v = await sheets.readValues(sheetId, tab, cols);
  if (!v || !v.ok) throw codedError('SHEET_READ_FAILED', `${tab} HTTP ${(v && v.status) || 0}`);
  // v12.1.77 (hisab push): header cells can hold line breaks ("TXN\nDate" in Ankit's tab) — normalise the header rows.
  cache.values.set(k, (v.values || []).map((r, i) => (i < 15 && Array.isArray(r) ? r.map((c) => (typeof c === 'string' ? c.replace(/\s+/g, ' ').trim() : c)) : r)));
  return cache.values.get(k);
}
async function tabTitlesV12177(sheets, cache, sheetId) {
  if (cache.titles.has(sheetId)) return cache.titles.get(sheetId);
  const t = await sheets.listTabs(sheetId);
  if (!t || !t.ok) throw codedError('SHEET_META_FAILED', `HTTP ${(t && t.status) || 0}`);
  cache.titles.set(sheetId, t.titles || []);
  return cache.titles.get(sheetId);
}

/**
 * Prepare (and, when `live`, perform) one target. Returns
 *   { key, tab, row, how: 'ALREADY_ON_SHEET' | 'APPENDED' | 'PLANNED', wouldWrite?, possibleManualTwinRow? }.
 */
async function processTargetV12177(ctx, e, t) {
  const { sheets, cache } = ctx;
  let tab = t.tab;
  if (t.kind === 'HISAB') {
    tab = resolveTabV12177(await tabTitlesV12177(sheets, cache, t.sheetId), t.custodian);
    if (!tab) throw codedError('HISAB_TAB_NOT_FOUND', t.custodian);
  }
  const cols = t.kind === 'HISAB' ? 'P' : 'Z';
  const values = await tabValuesV12177(sheets, cache, t.sheetId, tab, cols);
  const found = findRowWithIdV12177(values, e.txnId);
  if (found > 1) return { key: t.key, tab, row: found, how: 'ALREADY_ON_SHEET' };
  let row;
  let twin = 0;
  if (t.kind === 'EXP') {
    const header = values[0] || [];
    const map = custodianLedger.mapExpHeaderV12163(header);
    if (!(map.timestamp >= 0 && map.amount >= 0 && map.branch >= 0)) throw codedError('EXP_HEADER_NOT_MAPPED');
    row = buildExpRowV12177(map, header.length, e);
  } else {
    // v12.1.77 (hisab push): the free-text column is the second "Purpose" header, which mapHisabHeaderV12163 leaves
    // unmapped — without it the row carried no "[HO-12116-…]" id and a retry could not find it. Map it (or refuse).
    const h = require('./samyak_v12177_hisab_push').completeHisabMapV12177Hp(custodianLedger.mapHisabHeaderV12163(values));
    if (!h) throw codedError('HISAB_HEADER_NOT_FOUND', tab);
    if ((t.direction === 'CREDIT' ? h.map.received : h.map.spent) == null) throw codedError('HISAB_AMOUNT_COLUMN_NOT_FOUND', tab);
    const parsed = custodianLedger.parseHisabTabV12163(tab, values);
    row = buildHisabRowV12177(h, e, t.direction, lastSheetBalanceV12177(parsed.rows));
    twin = possibleManualTwinV12177(parsed.rows, e, t.direction);
  }
  if (twin && ctx.holdTwins) return { key: t.key, tab, row: 0, how: 'HELD_POSSIBLE_TWIN', possibleManualTwinRow: twin, wouldWrite: row };
  if (!ctx.live) return { key: t.key, tab, row: 0, how: 'PLANNED', wouldWrite: row, possibleManualTwinRow: twin || undefined };
  const a = await sheets.append(t.sheetId, tab, cols, row);
  if (!a || !a.ok) throw codedError('SHEET_APPEND_FAILED', `${tab} HTTP ${(a && a.status) || 0}`);
  if (!(a.row > 1)) {
    // Appended but the row number is unknown: the next pass finds the id and stamps the real row.
    cache.values.delete(`${t.sheetId}|${tab}`);
    throw codedError('APPENDED_ROW_UNCONFIRMED', tab);
  }
  values[a.row - 1] = row; // later entries in this pass see it (idempotency + running balance)
  return { key: t.key, tab, row: a.row, how: 'APPENDED', possibleManualTwinRow: twin || undefined };
}

// ---------------------------------------------------------------------------
// SQL
// ---------------------------------------------------------------------------
const CANDIDATES_SQL_V12177 = `/*q:v12177-c2ho-candidates*/
  SELECT o.outbox_id, o.ledger_txn_id, o.sync_status, o.created_at, o.payload_json,
         h.custodian_key AS h_custodian_key, h.destination AS h_destination, h.amount_rs AS h_amount_rs,
         h.utr_or_slip_ref AS h_utr, h.remarks AS h_remarks, h.shankar_hisab_credit_id AS h_shankar_credit_id, h.created_at AS h_created_at
    FROM financial_ledger_outbox o
    LEFT JOIN samyak_v12116_cash_to_ho h ON h.txn_id = o.ledger_txn_id
   WHERE COALESCE(o.payload_json->>'entryKind', '') = '${ENTRY_KIND_V12177}'
     AND (o.sync_status IN ('PENDING', 'RETRY_V12177')
          OR (o.sync_status = 'CLAIMED_V12177'
              AND COALESCE(NULLIF(o.payload_json #>> '{v12177,claimedAt}', '')::timestamptz, '-infinity'::timestamptz) < NOW() - INTERVAL '${CLAIM_STALE_MIN_V12177} minutes'))
     AND ($1::boolean OR (o.payload_json ? '${AUTO_TAG_KEY_V12177}'))
     AND COALESCE(NULLIF(o.payload_json #>> '{v12177,nextAttemptAt}', '')::timestamptz, '-infinity'::timestamptz) <= NOW()
   ORDER BY o.created_at ASC
   LIMIT ${BATCH_V12177}`;

const BACKLOG_SQL_V12177 = `/*q:v12177-c2ho-backlog*/
  SELECT o.outbox_id, o.ledger_txn_id, o.sync_status, o.created_at, o.payload_json,
         h.custodian_key AS h_custodian_key, h.destination AS h_destination, h.amount_rs AS h_amount_rs,
         h.utr_or_slip_ref AS h_utr, h.remarks AS h_remarks, h.shankar_hisab_credit_id AS h_shankar_credit_id, h.created_at AS h_created_at
    FROM financial_ledger_outbox o
    LEFT JOIN samyak_v12116_cash_to_ho h ON h.txn_id = o.ledger_txn_id
   WHERE COALESCE(o.payload_json->>'entryKind', '') = '${ENTRY_KIND_V12177}'
     AND NOT (o.payload_json ? '${AUTO_TAG_KEY_V12177}')
     AND UPPER(COALESCE(o.sync_status, '')) <> 'SYNCED'
   ORDER BY o.created_at ASC
   LIMIT 200`;

const MERGE_SQL_V12177 = `UPDATE financial_ledger_outbox
    SET payload_json = jsonb_set(COALESCE(payload_json, '{}'::jsonb), '{v12177}', COALESCE(payload_json->'v12177', '{}'::jsonb) || $2::jsonb, true),
        sync_status = COALESCE($3, sync_status)
  WHERE outbox_id = $1`;

async function mergeProgressV12177(pool, outboxId, patch, status) {
  await pool.query(MERGE_SQL_V12177, [outboxId, JSON.stringify(patch || {}), status || null]);
}

// ---------------------------------------------------------------------------
// One pass
// ---------------------------------------------------------------------------
/**
 * opts: { env, sheets (fake client for tests), now (ms), reason }.
 * Never writes to the Sheet in dryrun; never touches a backlog row unless the replay switch is on.
 */
async function runCashToHoSheetSyncTickV12177(pool, opts = {}) {
  const env = opts.env || process.env;
  const mode = syncModeV12177(env);
  const replay = backlogReplayV12177(env);
  const out = { version: VER_V12177_C2HO, mode, backlogReplay: replay, reason: opts.reason || 'MANUAL', candidates: 0, synced: 0, alreadyOnSheet: 0, appended: 0, failed: 0, held: 0, planned: [], errors: {} };
  if (mode === 'off') return Object.assign(out, { skipped: true, why: 'SWITCH_OFF' });
  if (!pool || typeof pool.query !== 'function') return Object.assign(out, { skipped: true, why: 'NO_DB' });
  if (STATE_V12177_C2HO.inFlight) return Object.assign(out, { skipped: true, why: 'IN_FLIGHT' });
  STATE_V12177_C2HO.inFlight = true;
  const live = mode === 'on';
  const now = Number(opts.now) || Date.now();
  let lockClient = null;
  try {
    if (live && typeof pool.connect === 'function') {
      lockClient = await pool.connect().catch(() => null);
      if (lockClient) {
        const lk = await lockClient.query('SELECT pg_try_advisory_lock($1) AS ok', [ADVISORY_LOCK_KEY_V12177]).catch(() => ({ rows: [{ ok: false }] }));
        if (!(lk.rows && lk.rows[0] && lk.rows[0].ok)) { lockClient.release(); lockClient = null; return Object.assign(out, { skipped: true, why: 'LOCKED_BY_OTHER_INSTANCE' }); }
      }
    }
    const rows = (await pool.query(CANDIDATES_SQL_V12177, [replay])).rows || [];
    out.candidates = rows.length;
    if (!rows.length) return out;
    let sheets = opts.sheets;
    if (!sheets) {
      const token = await custodianLedger.sheetsTokenV12163();
      if (!token) { out.errors.NO_SHEETS_TOKEN = rows.length; return out; }
      sheets = defaultSheetsClientV12177(token);
    }
    const cache = newCacheV12177();
    for (const r of rows) {
      const e = entryFromOutboxRowV12177(r);
      if (!e.auto && !replay) { out.errors.BACKLOG_NOT_REPLAYED = (out.errors.BACKLOG_NOT_REPLAYED || 0) + 1; continue; } // belt and braces (the SQL already filters)
      if (!e.txnId || !e.custodianKey || !(e.amountRs > 0)) { out.errors.BAD_ENTRY = (out.errors.BAD_ENTRY || 0) + 1; continue; }
      const ctx = { sheets, cache, live, holdTwins: !e.auto };
      if (live) {
        const claim = await pool.query(`UPDATE financial_ledger_outbox
            SET sync_status = 'CLAIMED_V12177',
                payload_json = jsonb_set(COALESCE(payload_json, '{}'::jsonb), '{v12177}', COALESCE(payload_json->'v12177', '{}'::jsonb) || jsonb_build_object('claimedAt', NOW()::text), true)
          WHERE outbox_id = $1 AND sync_status = $2 RETURNING outbox_id`, [e.outboxId, e.syncStatus]);
        if (!claim.rows || !claim.rows.length) continue;
      }
      const done = Object.assign({}, (e.progress && e.progress.done) || {});
      try {
        let held = null;
        if (ctx.holdTwins) {
          // Backlog: check every target for a hand-typed twin BEFORE writing anything for this entry.
          for (const t of targetsForEntryV12177(e)) {
            if (done[t.key] && Number(done[t.key].row) > 1) continue;
            const pre = await processTargetV12177(Object.assign({}, ctx, { live: false }), e, t);
            if (pre.how === 'HELD_POSSIBLE_TWIN') { held = pre; break; }
          }
        }
        for (const t of (held ? [] : targetsForEntryV12177(e))) {
          if (done[t.key] && Number(done[t.key].row) > 1) continue;
          const res = await processTargetV12177(ctx, e, t);
          if (res.how === 'HELD_POSSIBLE_TWIN') { held = res; break; }
          if (!live) { out.planned.push({ txnId: e.txnId, custodian: e.custodian, amountRs: e.amountRs, target: res.key, tab: res.tab, how: res.how, alreadyOnSheetRow: res.how === 'ALREADY_ON_SHEET' ? res.row : 0 }); continue; }
          done[t.key] = { tab: res.tab, row: res.row, how: res.how, at: new Date(now).toISOString() };
          if (res.possibleManualTwinRow) done[t.key].possibleManualTwinRow = res.possibleManualTwinRow; // written, but flagged for Accounts
          if (res.how === 'APPENDED') out.appended += 1; else out.alreadyOnSheet += 1;
          await mergeProgressV12177(pool, e.outboxId, { done });
        }
        if (held) out.held += 1;
        if (!live) continue;
        if (held) {
          await mergeProgressV12177(pool, e.outboxId, { done, lastError: `POSSIBLE_MANUAL_TWIN ${held.tab} row ${held.possibleManualTwinRow}`, nextAttemptAt: new Date(now + TWIN_HOLD_MS_V12177).toISOString() }, 'PENDING');
          continue;
        }
        await mergeProgressV12177(pool, e.outboxId, { done, lastError: '', syncedAt: new Date(now).toISOString() }, 'SYNCED');
        // Stamp the Sheet rows on the PostgreSQL custodian ledger (DR-<id> and the Shankar auto-credit).
        if (done.hisab && done.hisab.row > 1) {
          await pool.query(`UPDATE custodian_ledger_v12163 SET sheet_tab = $2, sheet_row = $3, sheet_pushed_at = NOW() WHERE hk_ref = $1 AND COALESCE(sheet_row, 0) <= 1`, [`DR-${e.txnId}`, done.hisab.tab, done.hisab.row]).catch(() => {});
        }
        if (done.shankar && done.shankar.row > 1 && e.shankarCreditId) {
          await pool.query(`UPDATE custodian_ledger_v12163 SET sheet_tab = $2, sheet_row = $3, sheet_pushed_at = NOW() WHERE hk_ref = $1 AND COALESCE(sheet_row, 0) <= 1`, [e.shankarCreditId, done.shankar.tab, done.shankar.row]).catch(() => {});
        }
        out.synced += 1;
      } catch (err) {
        const code = cleanStr(err && err.codeV12177) || 'ERROR';
        out.errors[code] = (out.errors[code] || 0) + 1;
        out.failed += 1;
        if (!live) continue;
        const attempts = Number((e.progress && e.progress.attempts) || 0) + 1;
        const status = attempts >= MAX_ATTEMPTS_V12177 ? 'DEAD_LETTER' : 'RETRY_V12177';
        await mergeProgressV12177(pool, e.outboxId, { done, attempts, lastError: cleanStr(err && err.message).slice(0, 200), nextAttemptAt: new Date(now + backoffMsV12177(attempts)).toISOString() }, status).catch(() => {});
      }
    }
    return out;
  } catch (err) {
    out.errors.TICK_ERROR = cleanStr(err && err.message).slice(0, 160);
    return out;
  } finally {
    if (lockClient) {
      await lockClient.query('SELECT pg_advisory_unlock($1)', [ADVISORY_LOCK_KEY_V12177]).catch(() => {});
      lockClient.release();
    }
    STATE_V12177_C2HO.inFlight = false;
    out.finishedAt = new Date().toISOString();
    STATE_V12177_C2HO.lastTick = Object.assign({}, out, { planned: out.planned.length });
    STATE_V12177_C2HO.ticks += 1;
  }
}

// ---------------------------------------------------------------------------
// Backlog report (read-only: SELECT + Sheet GETs only)
// ---------------------------------------------------------------------------
async function backlogReportV12177(pool, opts = {}) {
  const env = opts.env || process.env;
  const rows = (await pool.query(BACKLOG_SQL_V12177)).rows || [];
  const out = { ok: true, version: VER_V12177_C2HO, readOnly: true, backlogReplay: backlogReplayV12177(env) ? 'on' : 'off', syncMode: syncModeV12177(env), entries: rows.length, totalRs: 0, alreadyOnSheet: 0, possibleManualTwins: 0, items: [] };
  if (!rows.length) return out;
  let sheets = opts.sheets;
  if (!sheets) {
    const token = await custodianLedger.sheetsTokenV12163();
    if (!token) return Object.assign(out, { ok: false, error: 'NO_SHEETS_TOKEN', items: rows.map((r) => { const e = entryFromOutboxRowV12177(r); return { txnId: e.txnId, custodian: e.custodian, destination: e.destination, amountRs: e.amountRs, date: e.ymd, outboxStatus: e.syncStatus }; }) });
    sheets = defaultSheetsClientV12177(token);
  }
  const cache = newCacheV12177();
  for (const r of rows) {
    const e = entryFromOutboxRowV12177(r);
    out.totalRs = round2(out.totalRs + e.amountRs);
    const item = { txnId: e.txnId, custodian: e.custodian, destination: e.destination, amountRs: e.amountRs, date: e.ymd, outboxStatus: e.syncStatus, targets: [] };
    for (const t of targetsForEntryV12177(e)) {
      try {
        const res = await processTargetV12177({ sheets, cache, live: false, holdTwins: false }, e, t);
        const one = { target: t.key, tab: res.tab, alreadyOnSheetRow: res.how === 'ALREADY_ON_SHEET' ? res.row : 0, possibleManualTwinRow: res.possibleManualTwinRow || 0, wouldWrite: res.how === 'PLANNED' ? res.wouldWrite : null };
        if (one.alreadyOnSheetRow) out.alreadyOnSheet += 1;
        if (one.possibleManualTwinRow) out.possibleManualTwins += 1;
        item.targets.push(one);
      } catch (err) {
        item.targets.push({ target: t.key, error: cleanStr(err && err.message).slice(0, 160) });
      }
    }
    out.items.push(item);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Status, routes, worker
// ---------------------------------------------------------------------------
function publicStatusV12177(env = process.env) {
  return { version: VER_V12177_C2HO, mode: syncModeV12177(env), backlogReplay: backlogReplayV12177(env) ? 'on' : 'off', ticks: STATE_V12177_C2HO.ticks, lastTick: STATE_V12177_C2HO.lastTick };
}

function isCmdV12177(req) {
  try { return require('./samyak_v12177_cert_sheet_import').isCmdRequestV12177(req); } catch (_e) { return false; }
}

function mountCashToHoSheetSyncRoutesV12177(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  app.get('/api/v12177/cash-to-ho/sheet-sync/status', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCmdV12177(req)) return res.status(403).json({ ok: false, error: 'CMD only.' });
    return res.json(Object.assign({ ok: true }, publicStatusV12177()));
  });
  app.get('/api/v12177/cash-to-ho/sheet-sync/backlog', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCmdV12177(req)) return res.status(403).json({ ok: false, error: 'CMD only.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try { return res.json(await backlogReportV12177(pool)); } catch (e) { return res.status(500).json({ ok: false, error: cleanStr(e && e.message).slice(0, 200) }); }
  });
}

async function guardedTickV12177(reason) {
  const d = STATE_V12177_C2HO.deps;
  if (!d) return null;
  const pool = d.getPool();
  if (!pool) return null;
  try { if (typeof d.isLeader === 'function' && !(await d.isLeader())) return null; } catch (_e) { return null; }
  const out = await runCashToHoSheetSyncTickV12177(pool, { reason }).catch(() => null);
  if (out && !out.skipped && (out.candidates || Object.keys(out.errors || {}).length)) {
    console.log('[v12.1.77 CASH_TO_HO_SHEET_SYNC]', JSON.stringify({ mode: out.mode, backlogReplay: out.backlogReplay, candidates: out.candidates, synced: out.synced, appended: out.appended, alreadyOnSheet: out.alreadyOnSheet, held: out.held, failed: out.failed, errors: out.errors }));
  }
  return out;
}

/** Called by the Cash to HO route after COMMIT: runs a guarded pass in a few seconds (same leader + lock rules). */
function nudgeCashToHoSheetSyncV12177() {
  if (!STATE_V12177_C2HO.started || STATE_V12177_C2HO.nudgeTimer) return;
  STATE_V12177_C2HO.nudgeTimer = setTimeout(() => { STATE_V12177_C2HO.nudgeTimer = null; guardedTickV12177('NUDGE_AFTER_SUBMIT'); }, 5000);
  if (STATE_V12177_C2HO.nudgeTimer.unref) STATE_V12177_C2HO.nudgeTimer.unref();
}

function startCashToHoSheetSyncV12177(deps = {}) {
  if (STATE_V12177_C2HO.started) return;
  if (process.env.DISABLE_BG_WORKERS === '1' || process.env.NODE_ENV === 'test' || syncModeV12177() === 'off') return;
  STATE_V12177_C2HO.deps = { getPool: typeof deps.getPool === 'function' ? deps.getPool : () => null, isLeader: deps.isLeader };
  STATE_V12177_C2HO.started = true;
  const t = setInterval(() => { guardedTickV12177('INTERVAL_2M'); }, TICK_MS_V12177);
  if (t.unref) t.unref();
  const b = setTimeout(() => { guardedTickV12177('BOOT'); }, 60000);
  if (b.unref) b.unref();
}

module.exports = {
  VER_V12177_C2HO,
  AUTO_TAG_KEY_V12177,
  ENTRY_KIND_V12177,
  HO_BRANCH_V12177,
  MAX_ATTEMPTS_V12177,
  STATE_V12177_C2HO,
  CANDIDATES_SQL_V12177,
  BACKLOG_SQL_V12177,
  syncModeV12177,
  backlogReplayV12177,
  backoffMsV12177,
  entryFromOutboxRowV12177,
  targetsForEntryV12177,
  narrationV12177,
  findRowWithIdV12177,
  buildExpRowV12177,
  buildHisabRowV12177,
  lastSheetBalanceV12177,
  possibleManualTwinV12177,
  defaultSheetsClientV12177,
  processTargetV12177,
  runCashToHoSheetSyncTickV12177,
  backlogReportV12177,
  publicStatusV12177,
  mountCashToHoSheetSyncRoutesV12177,
  nudgeCashToHoSheetSyncV12177,
  startCashToHoSheetSyncV12177
};
