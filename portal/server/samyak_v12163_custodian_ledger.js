'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.63 (Gate 182) — Live Custodian Ledger · Flag-Never-Hold (Law 3)
 * ============================================================================
 *  1. custodian_ledger_v12163 is the custodian Hisab in PostgreSQL: one row per entry, idempotent on hk_ref
 *     (a portal form id such as PSET-… / CSET-… / HK-…, or SHEET:<tab>:<row> for rows typed straight into the Sheet).
 *     BAL AFTER is never stored — it is recomputed in SQL (opening balance at the custodian's cutoff + every later entry
 *     ordered by Added Date & Time), so the "LIVE CASH IN HAND" card always equals the newest row's BAL AFTER to ₹1.
 *  2. A branch settlement "Cash to Head Office → <Custodian>" credits that custodian in the SAME transaction as the
 *     form insert (trigger trg_v12163_settlement_credit, which never blocks the form: any error becomes a WARNING).
 *     A void later appends a reversing row. The worker re-runs the same SQL function every 2 minutes as a safety net.
 *  3. Active custodians come from mumbai_hisab_custodians_v37.is_active (Sarwar, Dev and Ranjeet are inactive: their
 *     history stays read-only, they leave the cards, dropdowns and totals).
 *  4. The Locked Hisab Kitab drawer (/api/v1047/hisab-kitab/custodian-ledger-30d) is served from this ledger once the
 *     setting custodian_ledger_live = true (set by the COMMIT step after the Sheet import). Before that the old
 *     snapshot route keeps serving, unchanged.
 *  5. Flag, never hold: an outbox row the old Sheet script refused only because the proof photo is missing is
 *     appended straight to the "Exp" tab through the Sheets API (idempotent on the form id in the sheet) and a
 *     post-facto MISSING_PROOF flag is raised. Live append only when SAMYAK_V12163_SHEET_FALLBACK=LIVE; otherwise
 *     the plan is computed and shown (dry-run).
 *  UI rule: a negative balance is shown as ₹0 (Math.max(0, x)); PostgreSQL keeps the true signed number.
 * ============================================================================
 */

const VER_V12163_CL = 'v12.1.63-custodian-ledger';
const HISAB_KITAB_SHEET_ID_V12163 = '113VEkNIcCGdsG-3dm7Q5TFDipUrAe8lzo1vSj5JtT78';
const FEES_FORM_SHEET_ID_V12163 = '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc';
const PROOF_REFUSAL_RE_V12163 = /(photo of (the )?bill|signed voucher|deposit slip|payment screenshot).{0,40}mandatory/i;
const INACTIVE_CUSTODIANS_V12163 = Object.freeze(['Sarwar', 'Dev', 'Ranjeet', 'F134']); // F134 inactive by CMD on 16-Dec-2026

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function round2(n) { return Math.round(num(n) * 100) / 100; }
function istYmd(d = new Date()) { return new Date(d.getTime() + 19800000).toISOString().slice(0, 10); }
function displayRs(n) { return Math.max(0, Math.round(num(n))); }

// ---------------------------------------------------------------------------
// SQL — created by portal/migrations/v12163/001_truth_ops_core.sql (never at boot)
// ---------------------------------------------------------------------------
/** Running balance per custodian, newest first. $1 = custodian key or NULL (all). */
const LEDGER_ROWS_SQL_V12163 = `WITH /* samyak:heavy-read */ c AS (
    SELECT custodian_key, display_name, opening_balance_rs, cutoff_date::date AS cutoff, COALESCE(is_active, TRUE) AS is_active,
           NULLIF(to_jsonb(m) ->> 'cutover_at', '')::timestamptz AS cutover_at
      FROM mumbai_hisab_custodians_v37 m
     WHERE ($1::text IS NULL OR LOWER(custodian_key) = LOWER($1))
  ),
  x AS (
    -- v12.1.64: rows after the cutoff count forward from the opening balance; rows in the 40 days up to the cutoff are
    -- read-only history whose BAL AFTER is worked backwards from the opening (so the newest row always equals the card).
    -- A row keyed in after the cutover moment counts even when its date is on/before the cutoff (it is not in the opening).
    SELECT l.*, c.opening_balance_rs, c.cutoff,
           (l.counts_in_balance AND (l.entry_date > c.cutoff OR (c.cutover_at IS NOT NULL AND l.created_at > c.cutover_at))) AS is_live,
           CASE WHEN l.direction = 'CREDIT' THEN l.amount_rs ELSE -l.amount_rs END AS signed
      FROM custodian_ledger_v12163 l
      JOIN c ON LOWER(c.custodian_key) = LOWER(l.custodian_key)
     WHERE (l.counts_in_balance AND (l.entry_date > c.cutoff OR (c.cutover_at IS NOT NULL AND l.created_at > c.cutover_at)))
        OR (l.entry_date <= c.cutoff AND l.entry_date > c.cutoff - 40)
  ),
  e AS (
    SELECT x.*,
           CASE WHEN x.is_live
                THEN x.opening_balance_rs + SUM(CASE WHEN x.is_live THEN x.signed ELSE 0 END)
                       OVER (PARTITION BY LOWER(x.custodian_key) ORDER BY x.entry_ts, x.ledger_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
                ELSE x.opening_balance_rs - COALESCE(SUM(CASE WHEN x.is_live THEN 0 ELSE x.signed END)
                       OVER (PARTITION BY LOWER(x.custodian_key) ORDER BY x.entry_ts, x.ledger_id ROWS BETWEEN 1 FOLLOWING AND UNBOUNDED FOLLOWING), 0)
           END AS bal_after
      FROM x
  )
  SELECT * FROM e ORDER BY entry_ts DESC, ledger_id DESC`;

const BALANCES_SQL_V12163 = `SELECT /* samyak:heavy-read */ c.custodian_key, c.display_name, COALESCE(c.is_active, TRUE) AS is_active, c.opening_balance_rs, c.cutoff_date,
         c.opening_balance_rs + COALESCE(SUM(CASE WHEN l.direction = 'CREDIT' THEN l.amount_rs ELSE -l.amount_rs END), 0) AS balance_rs,
         COUNT(l.ledger_id)::int AS entries, MAX(l.entry_ts) AS last_entry_ts
    FROM mumbai_hisab_custodians_v37 c
    LEFT JOIN custodian_ledger_v12163 l
           ON LOWER(l.custodian_key) = LOWER(c.custodian_key) AND l.counts_in_balance
          AND (l.entry_date > c.cutoff_date::date
               OR (NULLIF(to_jsonb(c) ->> 'cutover_at', '') IS NOT NULL AND l.created_at > (to_jsonb(c) ->> 'cutover_at')::timestamptz))
   GROUP BY c.custodian_key, c.display_name, c.is_active, c.opening_balance_rs, c.cutoff_date
   ORDER BY c.custodian_key`;

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------
const STATE_V12163_CL = {
  schemaPresent: null, schemaCheckedAt: 0,
  live: false, liveCheckedAt: 0,
  activeKeys: null, activeCheckedAt: 0,
  lastSweep: null, lastFallback: null
};

async function schemaPresentV12163(pool) {
  if (STATE_V12163_CL.schemaPresent === true || (Date.now() - STATE_V12163_CL.schemaCheckedAt) < 60000) return Boolean(STATE_V12163_CL.schemaPresent);
  try {
    const r = await pool.query(`/*q:v12163-cl-schema*/ SELECT to_regclass('public.custodian_ledger_v12163') IS NOT NULL AS ok,
        EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'mumbai_hisab_custodians_v37' AND column_name = 'is_active') AS active_col`);
    STATE_V12163_CL.schemaPresent = Boolean(r.rows[0] && r.rows[0].ok && r.rows[0].active_col);
  } catch (_e) { STATE_V12163_CL.schemaPresent = false; }
  STATE_V12163_CL.schemaCheckedAt = Date.now();
  return STATE_V12163_CL.schemaPresent;
}

async function settingV12163(pool, key) {
  try {
    const r = await pool.query(`SELECT value FROM samyak_v12163_settings WHERE key = $1`, [key]);
    return r.rows[0] ? r.rows[0].value : null;
  } catch (_e) { return null; }
}

async function ledgerLiveV12163(pool) {
  if ((Date.now() - STATE_V12163_CL.liveCheckedAt) < 30000) return STATE_V12163_CL.live;
  STATE_V12163_CL.liveCheckedAt = Date.now();
  if (process.env.SAMYAK_V12163_LEDGER === '0' || !(await schemaPresentV12163(pool))) { STATE_V12163_CL.live = false; return false; }
  STATE_V12163_CL.live = cleanLow(await settingV12163(pool, 'custodian_ledger_live')) === 'true';
  return STATE_V12163_CL.live;
}

/** Active custodian keys (lower-case). Before the migration: everyone except Sarwar / Dev / Ranjeet. */
async function activeCustodianKeysV12163(pool) {
  if (STATE_V12163_CL.activeKeys && (Date.now() - STATE_V12163_CL.activeCheckedAt) < 30000) return STATE_V12163_CL.activeKeys;
  let keys = null;
  if (pool && await schemaPresentV12163(pool)) {
    try {
      const r = await pool.query(`SELECT custodian_key FROM mumbai_hisab_custodians_v37 WHERE COALESCE(is_active, TRUE)`);
      keys = new Set(r.rows.map((x) => cleanLow(x.custodian_key)));
    } catch (_e) { keys = null; }
  }
  if (!keys) {
    try {
      const r = await pool.query(`SELECT custodian_key FROM mumbai_hisab_custodians_v37`);
      keys = new Set(r.rows.map((x) => cleanLow(x.custodian_key)).filter((k) => !INACTIVE_CUSTODIANS_V12163.map(cleanLow).includes(k)));
    } catch (_e) { keys = new Set(); }
  }
  STATE_V12163_CL.activeKeys = keys;
  STATE_V12163_CL.activeCheckedAt = Date.now();
  return keys;
}
function isInactiveCustodianNameV12163(name) {
  const n = cleanLow(name).replace(/\s*\(.*$/, '');
  if (STATE_V12163_CL.activeKeys && STATE_V12163_CL.activeKeys.size) {
    const first = n.split(/\s+/)[0];
    return !STATE_V12163_CL.activeKeys.has(first) && INACTIVE_CUSTODIANS_V12163.map(cleanLow).includes(first);
  }
  return INACTIVE_CUSTODIANS_V12163.map(cleanLow).includes(n.split(/\s+/)[0]);
}

/** v12.1.64: forget the cached live flag / active list (the release run changes both inside its transaction). */
function resetCachesV12163() {
  STATE_V12163_CL.liveCheckedAt = 0; STATE_V12163_CL.activeCheckedAt = 0; STATE_V12163_CL.activeKeys = null;
}

async function balancesV12163(pool) {
  const r = await pool.query(BALANCES_SQL_V12163);
  return r.rows.map((x) => ({
    key: cleanStr(x.custodian_key), name: cleanStr(x.display_name), isActive: Boolean(x.is_active),
    openingRs: round2(x.opening_balance_rs), cutoff: cleanStr(x.cutoff_date), balanceRs: round2(x.balance_rs),
    displayRs: displayRs(x.balance_rs), entries: Number(x.entries || 0), lastEntryTs: x.last_entry_ts
  }));
}

async function ledgerRowsV12163(pool, custodianKey, sinceYmd) {
  const r = await pool.query(LEDGER_ROWS_SQL_V12163, [custodianKey || null]);
  return r.rows.filter((x) => !sinceYmd || istYmd(new Date(x.entry_ts)) >= sinceYmd);
}

// ---------------------------------------------------------------------------
// Settlement → custodian credit (SQL function lives in the migration; this is the safety-net sweep)
// ---------------------------------------------------------------------------
async function sweepSettlementCreditsV12163(pool, opts = {}) {
  const t = opts.client || pool;
  const since = cleanStr(opts.sinceYmd) || '2026-11-01';
  const r = await t.query(`/*q:v12163-cl-sweep*/
    SELECT f.form_id, samyak_v12163_post_settlement_credit(f.form_id) AS result
      FROM samyak_submitted_forms_v751 f
     WHERE f.form_id ~ '^(PSET|CSET)-' AND COALESCE(f.submitted_date, '') >= $1
       AND NOT EXISTS (SELECT 1 FROM custodian_ledger_v12163 l WHERE l.hk_ref = f.form_id)
     ORDER BY f.created_at`, [since]);
  const out = { checked: r.rowCount, credited: 0, skipped: {} };
  for (const x of r.rows) {
    const res = cleanStr(x.result);
    if (res === 'CREDITED') out.credited += 1; else out.skipped[res] = (out.skipped[res] || 0) + 1;
  }
  if (!opts.client) STATE_V12163_CL.lastSweep = Object.assign({ at: new Date().toISOString() }, out);
  return out;
}

// ---------------------------------------------------------------------------
// Google Sheets helpers (server identity — never a user token)
// ---------------------------------------------------------------------------
async function sheetsTokenV12163() {
  // v12.1.64: Hisab Kitab is read only with a read-only OAuth refresh token (added later with --update-secrets).
  // Never the Compute Engine metadata token — the Sheet is not shared with that account (SHEET_META_HTTP_403).
  let tok = '';
  try { tok = await require('./samyak_v12164_custodian_cutover').sheetsReadTokenV12164(); } catch (_e) { tok = ''; }
  if (tok) return tok;
  // v12.1.77 (CMD 18-Dec-2026: "make arrangements, so we don't have any constraints"): no OAuth Sheets key is set on
  // the service, so fall back to the Cloud Run service account itself, asking for the Sheets scope only. This works
  // once CMD shares the 2026 Fees Received + Hisab Kitab workbooks with that account (Editor); until then Google
  // answers 403 and writers keep their rows queued (the daily mismatch check shows them). Kill switch: =0.
  if (String(process.env.SAMYAK_V12177_SHEETS_VIA_COMPUTE_SA || '1') === '0') return '';
  return sheetsComputeSaTokenV12177();
}
let computeSaTokCacheV12177 = { tok: '', exp: 0 };
async function sheetsComputeSaTokenV12177(fetchImpl) {
  const now = Date.now();
  if (computeSaTokCacheV12177.tok && computeSaTokCacheV12177.exp - 60000 > now) return computeSaTokCacheV12177.tok;
  const f = fetchImpl || fetch;
  try {
    const r = await f('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token?scopes=' +
      encodeURIComponent('https://www.googleapis.com/auth/spreadsheets'), { headers: { 'Metadata-Flavor': 'Google' }, signal: AbortSignal.timeout(2500) });
    if (!r || !r.ok) return '';
    const j = await r.json();
    const tok = cleanStr(j && j.access_token);
    if (tok) computeSaTokCacheV12177 = { tok, exp: now + Math.max(60, Number(j.expires_in) || 0) * 1000 };
    return tok;
  } catch (_e) { return ''; }
}
async function sheetsGetV12163(token, sheetId, pathPart) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}${pathPart}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(25000) }).catch((e) => ({ ok: false, status: 0, _e: e }));
  if (!r || !r.ok) return { ok: false, status: (r && r.status) || 0 };
  return { ok: true, body: await r.json() };
}
async function readTabValuesV12163(token, sheetId, tab, cols = 'Z') {
  const range = `'${tab.replace(/'/g, "''")}'!A1:${cols}`;
  const v = await sheetsGetV12163(token, sheetId, `/values/${encodeURIComponent(range)}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING&majorDimension=ROWS`);
  return v.ok ? ((v.body && v.body.values) || []) : null;
}

/** Pure: find the header row and the column of each field by name. */
function mapHisabHeaderV12163(values) {
  const want = {
    date: /^(date|txn date|entry date|dated)\b/i,
    fromTo: /(from\s*\/?\s*to|from|to\s*whom|person|party|paid to|received from)/i,
    branch: /(branch|for branch|centre|center)/i,
    category: /(purpose|category|head|type)/i,
    narration: /(narration|remark|description|details|particular)/i,
    received: /(recd|received|credit|cash in|in\b)/i,
    spent: /(spent|paid|debit|cash out|out\b|expense)/i,
    balance: /(balance|bal)/i,
    checked: /(checked|verified|audit|status)/i,
    ref: /(ref|utr|slip|form id|entry id|id\b)/i
  };
  for (let i = 0; i < Math.min(15, values.length); i++) {
    const row = (values[i] || []).map((c) => cleanStr(c));
    const map = {};
    for (const [k, re] of Object.entries(want)) {
      const idx = row.findIndex((c, j) => c && re.test(c) && !Object.values(map).includes(j));
      if (idx >= 0) map[k] = idx;
    }
    if (map.date != null && (map.received != null || map.spent != null)) return { headerRow: i, map, header: row };
  }
  return null;
}

/** Pure: parse a Sheet date cell (serial, dd-Mon-yyyy, dd/mm/yyyy, yyyy-mm-dd) → yyyy-mm-dd or ''. */
function parseSheetDateV12163(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number' && v > 30000 && v < 80000) return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10);
  const s = cleanStr(v);
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const mon = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  m = s.match(/^(\d{1,2})[-\s/]([A-Za-z]{3})[A-Za-z]*[-\s/,]+(\d{2,4})/);
  if (m && mon[m[2].toLowerCase()]) { const y = m[3].length === 2 ? `20${m[3]}` : m[3]; return `${y}-${String(mon[m[2].toLowerCase()]).padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/);
  if (m) { const y = m[3].length === 2 ? `20${m[3]}` : m[3]; return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  return '';
}

const PORTAL_REF_RE_V12163 = /\b((?:PSET|CSET|HK|HKF|EXP|CDR|NEW_|DUE_)[-A-Z0-9_]{4,40})\b/;

/** Pure: Sheet tab values → ledger rows (credits / debits after the header). */
function parseHisabTabV12163(tab, values) {
  const h = mapHisabHeaderV12163(values || []);
  if (!h) return { ok: false, tab, error: 'HEADER_NOT_FOUND', rows: [] };
  const rows = [];
  const g = (r, k) => (h.map[k] == null ? '' : r[h.map[k]]);
  for (let i = h.headerRow + 1; i < values.length; i++) {
    const r = values[i] || [];
    const ymd = parseSheetDateV12163(g(r, 'date'));
    const recd = num(g(r, 'received'));
    const spent = num(g(r, 'spent'));
    if (!ymd || (recd <= 0 && spent <= 0)) continue;
    const text = [g(r, 'narration'), g(r, 'ref'), g(r, 'fromTo')].map(cleanStr).join(' ');
    const ref = (text.match(PORTAL_REF_RE_V12163) || [])[1] || '';
    rows.push({
      sheetRow: i + 1, ymd, recd: round2(recd), spent: round2(spent), sheetBalance: g(r, 'balance') === '' ? null : num(g(r, 'balance')),
      fromTo: cleanStr(g(r, 'fromTo')).slice(0, 160), branch: cleanStr(g(r, 'branch')).slice(0, 160),
      category: cleanStr(g(r, 'category')).slice(0, 80), narration: cleanStr(g(r, 'narration')).slice(0, 400),
      checked: cleanStr(g(r, 'checked')).slice(0, 24), portalRef: ref
    });
  }
  return { ok: true, tab, header: h.header, map: h.map, rows };
}

/**
 * Import the Hisab Kitab custodian tabs into custodian_ledger_v12163 inside `client`'s transaction.
 * Rows carrying a portal id use it as hk_ref (so a portal settlement credit and its Sheet echo are one entry);
 * other rows use SHEET:<tab>:<row>. A Sheet credit with no id is matched to an unlinked portal settlement of the same
 * custodian, amount and date (±2 days) before it is inserted. Returns a per-custodian reconciliation.
 */
/** Read every custodian tab of the Hisab Kitab workbook (outside any transaction — no locks held while fetching). */
async function fetchHisabSheetV12163(custodianKeys, opts = {}) {
  const token = opts.token || await sheetsTokenV12163();
  if (!token) return { ok: false, error: 'NO_SHEETS_TOKEN' };
  const meta = await sheetsGetV12163(token, HISAB_KITAB_SHEET_ID_V12163, '?fields=sheets.properties.title');
  if (!meta.ok) return { ok: false, error: `SHEET_META_HTTP_${meta.status}` };
  const titles = ((meta.body && meta.body.sheets) || []).map((s) => s.properties && s.properties.title).filter(Boolean);
  const tabs = {};
  for (const key of custodianKeys || []) {
    const tab = titles.find((t) => cleanLow(t) === cleanLow(key)) || titles.find((t) => cleanLow(t).startsWith(cleanLow(key)));
    if (!tab || tabs[tab]) continue;
    tabs[tab] = await readTabValuesV12163(token, HISAB_KITAB_SHEET_ID_V12163, tab, 'P');
  }
  return { ok: true, titles, tabs, fetchedAt: new Date().toISOString() };
}

async function importHisabSheetV12163(client, opts = {}) {
  const pre = opts.prefetched;
  if (!pre || !pre.ok) return { ok: false, error: (pre && pre.error) || 'SHEET_NOT_FETCHED' };
  const titles = pre.titles || [];
  const cust = (await client.query(`SELECT custodian_key, display_name, opening_balance_rs, cutoff_date FROM mumbai_hisab_custodians_v37 ORDER BY custodian_key`)).rows;
  const report = { ok: true, sheetTabs: titles.length, custodians: [] };
  for (const c of cust) {
    const key = cleanStr(c.custodian_key);
    const tab = titles.find((t) => cleanLow(t) === cleanLow(key)) || titles.find((t) => cleanLow(t).startsWith(cleanLow(key)));
    const one = { key, tab: tab || null, openingRs: round2(c.opening_balance_rs), cutoff: cleanStr(c.cutoff_date), sheetRows: 0, afterCutoff: 0, inserted: 0, linkedToPortal: 0, matchedByAmount: 0, header: null };
    if (!tab) { one.note = 'NO_TAB'; report.custodians.push(one); continue; }
    const values = pre.tabs[tab];
    const parsed = parseHisabTabV12163(tab, values || []);
    one.header = parsed.ok ? parsed.header : null; one.map = parsed.map || null;
    if (!parsed.ok) { one.note = parsed.error; report.custodians.push(one); continue; }
    one.sheetRows = parsed.rows.length;
    const after = parsed.rows.filter((r) => r.ymd > one.cutoff);
    one.afterCutoff = after.length;
    const lastWithBal = parsed.rows.slice().reverse().find((r) => r.sheetBalance != null);
    one.sheetLastBalanceRs = lastWithBal ? round2(lastWithBal.sheetBalance) : null;
    one.sheetLastRowDate = lastWithBal ? lastWithBal.ymd : null;
    for (const r of parsed.rows) {
      let hkRef = r.portalRef || '';
      if (hkRef) one.linkedToPortal += 1;
      if (hkRef) {
        const ex = (await client.query(`SELECT source, direction, amount_rs, sheet_row FROM custodian_ledger_v12163 WHERE hk_ref = $1`, [hkRef])).rows[0];
        const amt = r.recd > 0 ? r.recd : r.spent;
        if (ex && (ex.source === 'SHEET_IMPORT' || Math.abs(Number(ex.amount_rs) - amt) > 0.5)) { one.refConflicts = (one.refConflicts || 0) + 1; hkRef = ''; }
      }
      if (!hkRef && (r.recd > 0) !== (r.spent > 0)) {
        const dir = r.recd > 0 ? 'CREDIT' : 'DEBIT';
        const amt = r.recd > 0 ? r.recd : r.spent;
        const m = await client.query(`SELECT l.hk_ref FROM custodian_ledger_v12163 l
            WHERE LOWER(l.custodian_key) = LOWER($1) AND l.source IN ('PORTAL_SETTLEMENT', 'PORTAL_HISAB') AND l.direction = $4
              AND l.amount_rs = $2 AND ABS(l.entry_date - $3::date) <= 2 AND COALESCE(l.sheet_row, 0) = 0
            ORDER BY ABS(l.entry_date - $3::date) LIMIT 1`, [key, amt, r.ymd, dir]);
        if (m.rows[0]) {
          await client.query(`UPDATE custodian_ledger_v12163 SET sheet_tab = $2, sheet_row = $3 WHERE hk_ref = $1`, [m.rows[0].hk_ref, tab, r.sheetRow]);
          one.matchedByAmount += 1;
          continue;
        }
      }
      if (!hkRef) hkRef = `SHEET:${tab}:${r.sheetRow}`;
      const pre = r.ymd <= one.cutoff;
      const legs = [];
      if (r.recd > 0) legs.push(['CREDIT', r.recd]);
      if (r.spent > 0) legs.push(['DEBIT', r.spent]);
      for (const [dir, amt] of legs) {
        const ref = legs.length > 1 ? `${hkRef}:${dir}` : hkRef;
        const ins = await client.query(`INSERT INTO custodian_ledger_v12163
            (custodian_key, entry_ts, entry_date, direction, amount_rs, from_to, for_branch, category, narration, hk_ref, source,
             sheet_tab, sheet_row, sheet_checked, counts_in_balance, created_by)
          VALUES ($1, ($2::date + TIME '12:00' + ($3 || ' seconds')::interval) AT TIME ZONE 'Asia/Kolkata', $2::date, $4, $5, $6, $7, $8, $9, $10,
                  'SHEET_IMPORT', $11, $12, $13, $14, 'v12163-sheet-import')
          ON CONFLICT (hk_ref) DO UPDATE SET sheet_tab = EXCLUDED.sheet_tab, sheet_row = EXCLUDED.sheet_row
          RETURNING (xmax = 0) AS inserted`,
        [key, r.ymd, String(r.sheetRow), dir, amt, r.fromTo, r.branch, r.category, r.narration, ref, tab, r.sheetRow, r.checked, !pre]);
        if (ins.rows[0] && ins.rows[0].inserted) one.inserted += 1;
      }
    }
    report.custodians.push(one);
  }
  return report;
}

// ---------------------------------------------------------------------------
// Flag-never-hold Sheet fallback for "proof missing" refusals of the old Sheet script
// ---------------------------------------------------------------------------
/** Pure: map a header row of the Fees form "Exp" tab to field positions. */
function mapExpHeaderV12163(header) {
  const h = (header || []).map((c) => cleanStr(c));
  const find = (re) => h.findIndex((c) => re.test(c));
  return {
    timestamp: find(/^time\s*stamp|^date/i), branch: find(/branch|centre|center/i), amount: find(/amount|rs\b|₹/i),
    head: find(/expense head|head|category|type/i), narration: find(/narration|remark|description|details|purpose/i),
    mode: find(/mode/i), by: find(/submitted by|filled by|staff|by\b/i), ref: find(/form id|entry id|ref|id\b/i), to: find(/paid to|to\b|custodian|channel/i)
  };
}
function buildExpRowV12163(map, width, f) {
  const row = new Array(Math.max(width, 1)).fill('');
  const put = (k, v) => { if (map[k] >= 0) row[map[k]] = v; };
  put('timestamp', cleanStr(f.submitted_date) || istYmd(new Date(f.created_at)));
  put('branch', cleanStr(f.branch)); put('amount', num(f.amount_rs)); put('head', cleanStr(f.form_type_label));
  put('narration', `${cleanStr(f.student_or_title)} [${cleanStr(f.form_id)}] (proof pending — flagged, not held)`);
  put('mode', cleanStr(f.mode)); put('by', cleanStr(f.submitted_by)); put('ref', cleanStr(f.form_id)); put('to', cleanStr(f.remarks).replace(/^.*To\/Channel:\s*/i, '').split('|')[0].trim());
  return row;
}

async function proofRefusedOutboxV12163(pool) {
  const r = await pool.query(`/*q:v12163-proof-refused*/
    SELECT o.sync_id, o.form_id, o.sync_status, o.attempts, o.last_error, f.form_id AS fid, f.submitted_date, f.form_type_label, f.branch,
           f.amount_rs, f.mode, f.submitted_by, f.student_or_title, f.remarks, f.created_at
      FROM samyak_sheets_sync_outbox_v800 o
      JOIN samyak_submitted_forms_v751 f ON f.form_id = o.form_id
     WHERE UPPER(COALESCE(o.sync_status, '')) = 'RETRY_BACKOFF' AND COALESCE(o.target_tab, '') ~* '^exp'
       AND COALESCE(UPPER(f.settlement_status), '') !~ '(VOID|QUARANTIN|DUPLICATE)'
     ORDER BY o.created_at`);
  return r.rows.filter((x) => PROOF_REFUSAL_RE_V12163.test(cleanStr(x.last_error)));
}

async function runProofFallbackV12163(pool, opts = {}) {
  const live = opts.live === true || (opts.live !== false && cleanStr(process.env.SAMYAK_V12163_SHEET_FALLBACK).toUpperCase() === 'LIVE');
  const items = await proofRefusedOutboxV12163(pool);
  const out = { mode: live ? 'LIVE' : 'DRY_RUN', candidates: items.length, totalRs: round2(items.reduce((s, x) => s + num(x.amount_rs), 0)), appended: 0, already: 0, planned: [], header: null, error: '' };
  if (!items.length) { STATE_V12163_CL.lastFallback = Object.assign({ at: new Date().toISOString() }, out); return out; }
  const token = await sheetsTokenV12163();
  if (!token) { out.error = 'NO_SHEETS_TOKEN'; return out; }
  const values = await readTabValuesV12163(token, FEES_FORM_SHEET_ID_V12163, 'Exp', 'Z');
  if (!values || !values.length) { out.error = 'EXP_TAB_UNREADABLE'; return out; }
  const header = values[0] || [];
  const map = mapExpHeaderV12163(header);
  out.header = header; out.map = map;
  const usable = map.timestamp >= 0 && map.branch >= 0 && map.amount >= 0;
  const present = new Set();
  for (const row of values) for (const c of row) { const m = cleanStr(c).match(/\b(PSET|CSET|EXP)-\d{6}-\d{3}\b/g); if (m) m.forEach((x) => present.add(x)); }
  for (const f of items) {
    const row = buildExpRowV12163(map, header.length, f);
    out.planned.push({ formId: f.form_id, branch: f.branch, amountRs: num(f.amount_rs), alreadyInSheet: present.has(f.form_id), row });
  }
  if (!live || !usable) { if (!usable) out.error = 'EXP_HEADER_NOT_MAPPED'; STATE_V12163_CL.lastFallback = Object.assign({ at: new Date().toISOString() }, out); return out; }
  for (const p of out.planned) {
    const claim = await pool.query(`UPDATE samyak_sheets_sync_outbox_v800 SET sync_status = 'CLAIMED_V12163', updated_at = NOW()
        WHERE form_id = $1 AND sync_status = 'RETRY_BACKOFF' RETURNING sync_id`, [p.formId]);
    if (!claim.rows.length) continue;
    let rowNum = 0;
    if (p.alreadyInSheet) { out.already += 1; } else {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${FEES_FORM_SHEET_ID_V12163}/values/${encodeURIComponent("'Exp'!A:Z")}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
      const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ values: [p.row] }), signal: AbortSignal.timeout(15000) }).catch(() => null);
      if (!r || !r.ok) {
        await pool.query(`UPDATE samyak_sheets_sync_outbox_v800 SET sync_status = 'RETRY_BACKOFF', last_error = $2, updated_at = NOW() WHERE form_id = $1`, [p.formId, `V12163_APPEND_HTTP_${r ? r.status : 0}`]);
        continue;
      }
      const j = await r.json().catch(() => ({}));
      const m = cleanStr(j && j.updates && j.updates.updatedRange).match(/!A(\d+)/);
      rowNum = m ? Number(m[1]) : 0;
      out.appended += 1;
    }
    await pool.query(`UPDATE samyak_sheets_sync_outbox_v800 SET sync_status = 'SYNCED', sheet_row = $2, last_error = 'V12163_FLAG_NEVER_HOLD_DIRECT_APPEND', updated_at = NOW() WHERE form_id = $1`, [p.formId, rowNum]);
    await pool.query(`UPDATE samyak_submitted_forms_v751 SET sheet_sync_status = 'SYNCED', sheet_tab = 'Exp', sheet_row_num = $2, sheet_synced_at = NOW(),
          payload_json = COALESCE(payload_json, '{}'::jsonb) || jsonb_build_object('v12163Flag', 'MISSING_PROOF_POST_FACTO'), updated_at = NOW() WHERE form_id = $1`, [p.formId, rowNum]);
    await pool.query(`INSERT INTO samyak_v12163_audit_flags (flag_key, category, source_table, source_id, branch, amount_rs, why, where_link, how)
        VALUES ($1, 'AUDIT_FLAG', 'samyak_submitted_forms_v751', $2, $3, $4, 'Posted without a bill / slip photo — accounted, not held.', $5, 'Ask the branch to attach the photo; then mark resolved.')
        ON CONFLICT (flag_key) DO NOTHING`, [`MISSING_PROOF:${p.formId}`, p.formId, p.branch, p.amountRs, `#/tasks/approvals?focus=${encodeURIComponent(p.formId)}`]);
  }
  STATE_V12163_CL.lastFallback = Object.assign({ at: new Date().toISOString() }, out);
  return out;
}

// ---------------------------------------------------------------------------
// Drawer (live) — same response shape as the v1047 route
// ---------------------------------------------------------------------------
function rowForDrawerV12163(x) {
  const d = new Date(x.entry_ts);
  const ist = new Date(d.getTime() + 19800000);
  return {
    entryId: cleanStr(x.hk_ref), custodian: cleanStr(x.custodian_key), sheetRow: Number(x.sheet_row || 0),
    dateYmd: ist.toISOString().slice(0, 10),
    dateFormatted: ist.toISOString().slice(0, 10).split('-').reverse().join('-').replace(/-(\d{2})-/, (m, mm) => `-${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(mm) - 1]}-`),
    addedAtIst: ist.toISOString().replace('T', ' ').slice(0, 16),
    fromToPerson: cleanStr(x.from_to), forBranch: cleanStr(x.for_branch), purposeCategory: cleanStr(x.category), narration: cleanStr(x.narration),
    amountReceivedRs: x.direction === 'CREDIT' ? round2(x.amount_rs) : 0,
    amountSpentRs: x.direction === 'DEBIT' ? round2(x.amount_rs) : 0,
    balanceAfterRs: displayRs(x.bal_after),
    checkedStatus: cleanStr(x.sheet_checked) || 'YES',
    source: cleanStr(x.source), viewOnly: true, editable: false
  };
}

function mountV12163CustodianRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const identity = deps.identity;
  // Pre-route: serve the Locked Hisab Kitab drawer from the live ledger once it is switched on.
  app.get('/api/v1047/hisab-kitab/custodian-ledger-30d', async (req, res, next) => {
    const pool = getPool();
    if (!pool || !(await ledgerLiveV12163(pool).catch(() => false))) return next();
    const id = identity(req);
    if (!id) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    const canAll = id.isCmd || id.isSubAdmin || id.isAccounts;
    let own = cleanStr(id.custodianKey);
    if (!own && !canAll) {
      const ck = await pool.query(`SELECT custodian_key FROM mumbai_hisab_custodians_v37
          WHERE COALESCE(is_active, TRUE) AND EXISTS (SELECT 1 FROM jsonb_array_elements_text(COALESCE(authorized_emails, '[]'::jsonb)) e WHERE LOWER(e) = LOWER($1))
          LIMIT 1`, [cleanLow(id.realEmail || id.email)]).catch(() => ({ rows: [] }));
      own = ck.rows[0] ? cleanStr(ck.rows[0].custodian_key) : '';
    }
    if (!canAll && !own) return res.status(403).json({ ok: false, code: 'CUSTODIAN_OR_CMD_ACCOUNTS_ONLY', error: 'This ledger is for the HQ custodians (own rows), Accounts, Admins and CMD.' });
    const want = cleanStr(req.query.custodian);
    if (!canAll && want && cleanLow(want) !== cleanLow(own) && cleanLow(want) !== 'all') return res.status(403).json({ ok: false, code: 'CROSS_CUSTODIAN_VIEW_FORBIDDEN', error: `${own} can only view ${own}'s own rows.` });
    try {
      res.setHeader('Cache-Control', 'no-store');
      const active = await activeCustodianKeysV12163(pool);
      const bal = (await balancesV12163(pool)).filter((b) => active.has(cleanLow(b.key)));
      const keys = canAll ? (want && cleanLow(want) !== 'all' ? [want] : bal.map((b) => b.key)) : [own];
      const sinceYmd = istYmd(new Date(Date.now() - 30 * 86400000));
      const rows = [];
      const balances = {};
      for (const k of keys) {
        const b = bal.find((x) => cleanLow(x.key) === cleanLow(k));
        if (!b) continue;
        const rs = (await ledgerRowsV12163(pool, b.key, sinceYmd)).map(rowForDrawerV12163);
        balances[b.key] = b.displayRs;
        rows.push(...rs);
      }
      rows.sort((a, b) => String(b.addedAtIst).localeCompare(String(a.addedAtIst)) || b.sheetRow - a.sheetRow);
      return res.json({
        ok: true, version: VER_V12163_CL, source: 'Live', formTitle: 'HO Expenses / Custodians Settlement Form',
        viewOnlyRows: true, editableCellsCount: 0, maxDaysAllowed: 30, cutoff30DaysYmd: sinceYmd,
        sortedBy: 'Added Date & Time (newest first)', custodianBalancesRs: balances,
        totalVisibleBalanceRs: Object.values(balances).reduce((s, v) => s + v, 0),
        canAuditApprove: Boolean(id.isCmd || id.isAccounts), rowsCount: rows.length, rows
      });
    } catch (e) {
      return next();
    }
  });

  app.get('/api/v12163/custodians/balances', async (req, res) => {
    const pool = getPool();
    const id = identity(req);
    if (!id) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (!(id.isCmd || id.isSubAdmin || id.isAccounts)) return res.status(403).json({ ok: false, error: 'For Accounts, Admins and CMD.' });
    if (!pool || !(await schemaPresentV12163(pool))) return res.json({ ok: true, live: false, note: 'The live custodian ledger turns on after the release data step.' });
    const active = await activeCustodianKeysV12163(pool);
    const bal = await balancesV12163(pool);
    return res.json({
      ok: true, live: await ledgerLiveV12163(pool),
      active: bal.filter((b) => active.has(cleanLow(b.key))).map((b) => ({ key: b.key, name: b.name, cashInHandRs: b.displayRs, entries: b.entries })),
      inactive: (id.isCmd ? bal.filter((b) => !active.has(cleanLow(b.key))).map((b) => ({ key: b.key, name: b.name, balanceRs: b.balanceRs, readOnly: true })) : undefined)
    });
  });
}

function startV12163CustodianWorkers(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  if (process.env.SAMYAK_V12163_WORKERS === '0') return;
  const tick = async () => {
    const pool = getPool();
    if (!pool || !(await schemaPresentV12163(pool).catch(() => false))) return;
    if (typeof deps.isLeader === 'function' && !(await deps.isLeader().catch(() => false))) return;
    await sweepSettlementCreditsV12163(pool).catch(() => {});
    await activeCustodianKeysV12163(pool).catch(() => {});
    if (cleanStr(process.env.SAMYAK_V12163_SHEET_FALLBACK).toUpperCase() === 'LIVE') await runProofFallbackV12163(pool, { live: true }).catch(() => {});
  };
  const t = setInterval(() => { tick(); }, 120000);
  if (t.unref) t.unref();
  setTimeout(() => { tick(); }, 45000).unref?.();
}

module.exports = {
  VER_V12163_CL,
  HISAB_KITAB_SHEET_ID_V12163,
  FEES_FORM_SHEET_ID_V12163,
  sheetsComputeSaTokenV12177,
  INACTIVE_CUSTODIANS_V12163,
  PROOF_REFUSAL_RE_V12163,
  LEDGER_ROWS_SQL_V12163,
  BALANCES_SQL_V12163,
  displayRs,
  schemaPresentV12163,
  ledgerLiveV12163,
  resetCachesV12163,
  activeCustodianKeysV12163,
  isInactiveCustodianNameV12163,
  balancesV12163,
  ledgerRowsV12163,
  sweepSettlementCreditsV12163,
  mapHisabHeaderV12163,
  parseSheetDateV12163,
  parseHisabTabV12163,
  fetchHisabSheetV12163,
  importHisabSheetV12163,
  mapExpHeaderV12163,
  buildExpRowV12163,
  proofRefusedOutboxV12163,
  runProofFallbackV12163,
  rowForDrawerV12163,
  mountV12163CustodianRoutes,
  startV12163CustodianWorkers,
  sheetsTokenV12163,
  readTabValuesV12163
};
