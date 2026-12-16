'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.64 (Gate 183) — Zero-Drift Custodian Cutover
 * ============================================================================
 *  Ground truth = hisab_sheet_snapshot_v12164.json: the Hisab Kitab workbook as CMD read it on 16-Dec-2026 through the
 *  Google Drive connector (read-only). Last-Row Law: each custodian's Sheet balance is the running balance of the tab's
 *  LAST row that carries an amount — never H1 (Ankit: H1 ₹30,830.5 vs R1283 ₹34,830.5).
 *
 *  Cutover (inside the release transaction):
 *   1. Sheet rows since 10-Nov are imported as read-only history (SHEET_IMPORT, counts_in_balance = false); a portal
 *      ledger row already in the Sheet is linked to its Sheet row (portal id in the narration, else same direction +
 *      amount within ±2 days, same branch preferred) so nothing is counted twice.
 *   2. Portal rows dated on/before the cutover that are NOT in the Sheet are the "missing" entries.
 *   3. Every custodian is re-based at 16-Dec-2026: opening = Sheet last-row balance + missing portal entries (signed).
 *      Active (dropdown) = Anand, Ankit, Zahid, Shankar, Rakesh, Krishna. Inactive (history kept, read-only) = Dev, Ajit,
 *      Ranjeet, Sarwar, F134.
 *   4. Verify: PostgreSQL balance − (Sheet last row + missing) = ₹0.00 for all 6 → custodian_ledger_live = true.
 *   5. After COMMIT only: the missing entries are appended to the Sheet (Portal → Sheet, one way) through the existing
 *      GAS bridge function appendValidatedHisabKitabEntryV329 — credits first, each claimed once in
 *      samyak_v12164_hisab_push_log, never retried automatically (a timeout may still have written the row).
 *  From 17-Dec-2026 PostgreSQL is the master. A later Sheet compare can use a read-only OAuth refresh token
 *  (SAMYAK_SHEETS_OAUTH_REFRESH_TOKEN / _CLIENT_ID / _CLIENT_SECRET via --update-secrets); the Compute Engine
 *  metadata token is never used for Hisab Kitab.
 * ============================================================================
 */

const path = require('path');

const VER_V12164_CC = 'v12.1.64-custodian-cutover';
const CUTOVER_YMD_V12164 = '2026-12-16';
const ACTIVE_CUSTODIANS_V12164 = Object.freeze(['Anand', 'Ankit', 'Zahid', 'Shankar', 'Rakesh', 'Krishna']);
const INACTIVE_CUSTODIANS_V12164 = Object.freeze(['Dev', 'Ajit', 'Ranjeet', 'Sarwar', 'F134']);
const BRIDGE_KEY_V12164 = 'SMYK_RECON_BRIDGE_2026_V282';

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function r2(n) { return Math.round(num(n) * 100) / 100; }
function ymdOf(v) {
  if (!v) return '';
  if (v instanceof Date) return new Date(v.getTime() + 19800000).toISOString().slice(0, 10);
  return cleanStr(v).slice(0, 10);
}
function dayDiff(a, b) { return Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400000); }
function branchKey(b) { const parts = cleanLow(b).split(' - '); return parts[parts.length - 1].replace(/[^a-z]/g, '').slice(0, 6); }

let SNAPSHOT_CACHE = null;
function loadSnapshotV12164() {
  if (!SNAPSHOT_CACHE) SNAPSHOT_CACHE = require(path.join(__dirname, 'hisab_sheet_snapshot_v12164.json'));
  return SNAPSHOT_CACHE;
}

/** Pure — Last-Row Law over raw tab rows [{ recd, spent, balance }] in Sheet order: balance of the last row with an amount. */
function lastRowBalanceV12164(rows) {
  for (let i = (rows || []).length - 1; i >= 0; i--) {
    const r = rows[i] || {};
    if (num(r.recd) > 0 || num(r.spent) > 0) return r2(r.balance);
  }
  return 0;
}

/**
 * Pure — link portal ledger rows to Sheet rows for one custodian.
 * portalRows: [{ hk_ref, source_form_id, direction, amount_rs, entry_date, for_branch, sheet_row }]
 * sheetRows:  snapshot history rows [{ sheetRow, ymd, recd, spent, branch, narration, portalRef }]
 * Returns { links: [{ hkRef, sheetRow, how }], missing: [portalRow], sheetOnly: [sheetRow] }.
 */
function linkPortalToSheetV12164(portalRows, sheetRows) {
  const used = new Set();
  const links = [];
  const missing = [];
  const legs = [];
  for (const s of sheetRows || []) {
    if (num(s.recd) > 0) legs.push({ s, dir: 'CREDIT', amt: r2(s.recd), key: `${s.sheetRow}:C` });
    if (num(s.spent) > 0) legs.push({ s, dir: 'DEBIT', amt: r2(s.spent), key: `${s.sheetRow}:D` });
  }
  const pending = [];
  // Pass 1: portal id written in the Sheet narration.
  for (const p of portalRows || []) {
    const ids = [cleanStr(p.hk_ref), cleanStr(p.source_form_id)].filter(Boolean);
    const hit = legs.find((l) => !used.has(l.key) && l.dir === p.direction && ids.some((id) => cleanStr(l.s.portalRef) === id || cleanStr(l.s.narration).includes(`[${id}]`)));
    if (hit) { used.add(hit.key); links.push({ hkRef: p.hk_ref, sheetRow: hit.s.sheetRow, how: 'PORTAL_ID' }); } else pending.push(p);
  }
  // Pass 2: same direction + amount within ±2 days; same branch first, then nearest date.
  for (const p of pending) {
    const pd = ymdOf(p.entry_date);
    const cands = legs.filter((l) => !used.has(l.key) && l.dir === p.direction && Math.abs(l.amt - r2(p.amount_rs)) < 0.5 && Math.abs(dayDiff(l.s.ymd, pd)) <= 2);
    cands.sort((a, b) => ((branchKey(a.s.branch) === branchKey(p.for_branch) ? 0 : 1) - (branchKey(b.s.branch) === branchKey(p.for_branch) ? 0 : 1))
      || (Math.abs(dayDiff(a.s.ymd, pd)) - Math.abs(dayDiff(b.s.ymd, pd))) || (a.s.sheetRow - b.s.sheetRow));
    if (cands[0]) { used.add(cands[0].key); links.push({ hkRef: p.hk_ref, sheetRow: cands[0].s.sheetRow, how: 'AMOUNT_DATE' }); } else missing.push(p);
  }
  const linkedRows = new Set(Array.from(used).map((k) => Number(k.split(':')[0])));
  const sheetOnly = (sheetRows || []).filter((s) => !linkedRows.has(s.sheetRow));
  return { links, missing, sheetOnly };
}

/** Pure — the reconciliation row for one custodian. */
function reconRowV12164(key, snapTab, missing, pgBalanceRs) {
  const missingNet = r2((missing || []).reduce((s, m) => s + (m.direction === 'CREDIT' ? num(m.amount_rs) : -num(m.amount_rs)), 0));
  const sheetLast = r2(snapTab ? snapTab.lastRowBalanceRs : 0);
  const target = r2(sheetLast + missingNet);
  return {
    key, sheetLastRow: snapTab ? snapTab.lastRow : null, sheetLastBalanceRs: sheetLast, h1Rs: snapTab ? r2(snapTab.h1BalanceRs) : null,
    missingCount: (missing || []).length, missingNetRs: missingNet, targetRs: target,
    pgBalanceRs: pgBalanceRs == null ? null : r2(pgBalanceRs), diffRs: pgBalanceRs == null ? null : r2(num(pgBalanceRs) - target)
  };
}

const PORTAL_ROWS_SQL_V12164 = `SELECT hk_ref, source_form_id, direction, amount_rs, entry_date, for_branch, narration, from_to, category, source, COALESCE(sheet_row, 0) AS sheet_row
    FROM custodian_ledger_v12163
   WHERE LOWER(custodian_key) = LOWER($1) AND source IN ('PORTAL_SETTLEMENT', 'PORTAL_HISAB', 'REVERSAL')
     AND entry_date BETWEEN $2::date AND $3::date
   ORDER BY entry_ts, ledger_id`;

/**
 * The cutover inside `client`'s open transaction. Returns the report; never commits.
 * opts.actor — who ran it.
 */
async function runCutoverV12164(client, opts = {}) {
  const snap = loadSnapshotV12164();
  const cut = snap.cutoverDate || CUTOVER_YMD_V12164;
  const from = snap.historyFrom;
  const out = { ok: true, version: VER_V12164_CC, cutover: cut, snapshotReadAt: snap.readAtIso, snapshotSha256: snap.exportSha256, rows: [], missing: [], links: 0, historyInserted: 0, liveReady: false };
  const all = ACTIVE_CUSTODIANS_V12164.concat(INACTIVE_CUSTODIANS_V12164);
  const exist = (await client.query(`SELECT custodian_key FROM mumbai_hisab_custodians_v37`)).rows.map((r) => cleanLow(r.custodian_key));
  for (const key of all) {
    if (!exist.includes(cleanLow(key))) { out.ok = false; out.error = `Custodian ${key} is missing from the master table`; return out; }
  }
  for (const key of all) {
    const tab = (snap.tabs || {})[key];
    const isActive = ACTIVE_CUSTODIANS_V12164.includes(key);
    const portal = (await client.query(PORTAL_ROWS_SQL_V12164, [key, from, cut])).rows;
    const linked = linkPortalToSheetV12164(portal, isActive && tab ? tab.history : []);
    out.links += linked.links.length;
    for (const l of linked.links) {
      await client.query(`UPDATE custodian_ledger_v12163 SET sheet_tab = $2, sheet_row = $3 WHERE hk_ref = $1`, [l.hkRef, key, l.sheetRow]);
    }
    if (isActive) {
      for (const s of linked.sheetOnly) {
        const legsIns = [];
        if (num(s.recd) > 0) legsIns.push(['CREDIT', r2(s.recd)]);
        if (num(s.spent) > 0) legsIns.push(['DEBIT', r2(s.spent)]);
        for (const [dir, amt] of legsIns) {
          const ref = `SHEET:${key}:${s.sheetRow}${legsIns.length > 1 ? `:${dir}` : ''}`;
          const ins = await client.query(`INSERT INTO custodian_ledger_v12163
              (custodian_key, entry_ts, entry_date, direction, amount_rs, from_to, for_branch, category, narration, hk_ref, source,
               sheet_tab, sheet_row, sheet_checked, counts_in_balance, created_by)
            VALUES ($1, ($2::date + TIME '12:00' + ($3 || ' seconds')::interval) AT TIME ZONE 'Asia/Kolkata', $2::date, $4, $5, $6, $7, $8, $9, $10,
                    'SHEET_IMPORT', $1, $11, $12, FALSE, $13)
            ON CONFLICT (hk_ref) DO NOTHING RETURNING ledger_id`,
          [key, s.ymd, String(s.sheetRow % 40000), dir, amt, s.fromTo, s.branch, s.category, s.narration, ref, s.sheetRow, s.checked, 'v12164-cutover']);
          if (ins.rowCount) out.historyInserted += 1;
        }
      }
    }
    const missing = isActive ? linked.missing : [];
    for (const m of missing) {
      out.missing.push({ custodian: key, hkRef: m.hk_ref, formId: cleanStr(m.source_form_id) || cleanStr(m.hk_ref), direction: m.direction, amountRs: r2(m.amount_rs), date: ymdOf(m.entry_date), branch: cleanStr(m.for_branch), narration: cleanStr(m.narration).slice(0, 200) });
      await client.query(`INSERT INTO samyak_v12164_hisab_push_log (hk_ref, source_form_id, custodian_key, direction, amount_rs, entry_date, for_branch, narration, planned_by)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT (hk_ref) DO NOTHING`,
      [m.hk_ref, m.source_form_id || null, key, m.direction, r2(m.amount_rs), ymdOf(m.entry_date), cleanStr(m.for_branch), cleanStr(m.narration).slice(0, 400), cleanStr(opts.actor) || 'release']);
    }
    const row = reconRowV12164(key, tab, missing, null);
    await client.query(`UPDATE mumbai_hisab_custodians_v37 SET opening_balance_rs = $2, cutoff_date = $3, is_active = $4, cutover_at = NOW(),
        deactivated_at = CASE WHEN $4 THEN NULL ELSE COALESCE(deactivated_at, NOW()) END WHERE LOWER(custodian_key) = LOWER($1)`,
    [key, row.targetRs, cut, isActive]);
    out.rows.push(Object.assign(row, { isActive }));
  }
  // Verify ₹0 against the live balance SQL (the same SQL the cash cards and the drawer use).
  const cl = require('./samyak_v12163_custodian_ledger');
  const bal = (await client.query(cl.BALANCES_SQL_V12163)).rows;
  for (const row of out.rows) {
    const b = bal.find((x) => cleanLow(x.custodian_key) === cleanLow(row.key));
    row.pgBalanceRs = b ? r2(b.balance_rs) : null;
    row.diffRs = b ? r2(num(b.balance_rs) - row.targetRs) : null;
    // Card = drawer: the newest drawer row's BAL AFTER (same SQL the drawer uses) must equal the card balance.
    const top = (await client.query(cl.LEDGER_ROWS_SQL_V12163, [row.key])).rows[0];
    row.drawerTopRs = top ? r2(top.bal_after) : row.pgBalanceRs;
    row.drawerDiffRs = row.pgBalanceRs == null ? null : r2(row.drawerTopRs - row.pgBalanceRs);
    row.historyRows = (await client.query(`SELECT COUNT(*)::int AS n FROM custodian_ledger_v12163 WHERE LOWER(custodian_key) = LOWER($1) AND entry_date BETWEEN $2::date AND $3::date`, [row.key, from, cut])).rows[0].n;
  }
  out.liveReady = out.rows.filter((r) => r.isActive).every((r) => r.diffRs === 0 && r.drawerDiffRs === 0);
  if (out.liveReady) {
    await client.query(`INSERT INTO samyak_v12163_settings (key, value, updated_by) VALUES ('custodian_ledger_live', 'true', $1)
        ON CONFLICT (key) DO UPDATE SET value = 'true', updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [`v12164-cutover ${cleanStr(opts.actor)}`.trim()]);
    await client.query(`INSERT INTO samyak_v12163_settings (key, value, updated_by) VALUES ('custodian_cutover_v12164', $1, $2)
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
    [JSON.stringify({ cutover: cut, snapshotSha256: snap.exportSha256, snapshotReadAt: snap.readAtIso }), cleanStr(opts.actor) || 'release']);
  }
  return out;
}

/** Pure — push order: per custodian, credits (oldest first) before debits, so the GAS no-negative guard never trips. */
function pushOrderV12164(rows) {
  return (rows || []).slice().sort((a, b) => cleanStr(a.custodian_key).localeCompare(cleanStr(b.custodian_key))
    || ((a.direction === 'CREDIT' ? 0 : 1) - (b.direction === 'CREDIT' ? 0 : 1))
    || ymdOf(a.entry_date).localeCompare(ymdOf(b.entry_date)) || (Number(a.push_id) - Number(b.push_id)));
}

/** Pure — the GAS append payload for one push-log row. */
function gasPayloadV12164(r) {
  const isCredit = r.direction === 'CREDIT';
  const id = cleanStr(r.source_form_id) || cleanStr(r.hk_ref);
  return {
    entryId: id,
    custodian: cleanStr(r.custodian_key),
    entryType: isCredit ? 'CASH_IN_RECEIVED' : (/bank|idfc|deposit/i.test(cleanStr(r.narration)) ? 'BANK_CDM_DEPOSIT' : 'HO_EXPENSE_PAID'),
    dateYmd: ymdOf(r.entry_date),
    fromToPerson: isCredit ? `Branch cash · ${cleanStr(r.for_branch)}` : (/bank|idfc|deposit/i.test(cleanStr(r.narration)) ? 'Bank Deposit' : 'Exp.'),
    forBranch: isCredit ? cleanStr(r.for_branch) : 'CO',
    purposeCategory: isCredit ? 'RecdfromBranch' : (/bank|idfc|deposit/i.test(cleanStr(r.narration)) ? 'Fees to HO' : 'Others'),
    narration: `${cleanStr(r.narration).slice(0, 180) || (isCredit ? 'Cash received from branch' : 'Cash paid')} [Portal entry pushed at cutover]`,
    amountRs: r2(r.amount_rs),
    checkedStatus: 'PENDING'
  };
}

/**
 * After COMMIT only: append the planned entries to the Hisab Kitab Sheet through the existing GAS bridge.
 * live=false → returns the plan only. Never retries a row that may have reached the Sheet.
 */
async function pushMissingToSheetV12164(pool, opts = {}) {
  const rows = pushOrderV12164((await pool.query(`SELECT * FROM samyak_v12164_hisab_push_log WHERE status = 'PLANNED'`)).rows);
  const out = { live: Boolean(opts.live), planned: rows.length, pushed: 0, failed: 0, results: [] };
  if (!opts.live) { out.results = rows.map((r) => ({ hkRef: r.hk_ref, custodian: r.custodian_key, direction: r.direction, amountRs: r2(r.amount_rs), status: 'PLANNED' })); return out; }
  const callSubRpc = opts.callSubRpc || global.__SAMYAK_CALL_GAS_SUBRPC_V1044;
  if (typeof callSubRpc !== 'function') return Object.assign(out, { error: 'The Sheet bridge is not available on this server.' });
  for (const r of rows) {
    const claim = await pool.query(`UPDATE samyak_v12164_hisab_push_log SET status = 'CLAIMED', attempts = attempts + 1 WHERE push_id = $1 AND status = 'PLANNED' RETURNING push_id`, [r.push_id]);
    if (!claim.rowCount) continue;
    let res = null;
    try { res = await callSubRpc('appendValidatedHisabKitabEntryV329', [BRIDGE_KEY_V12164, gasPayloadV12164(r)], 30000); } catch (e) { res = { ok: false, error: cleanStr(e && e.message) || 'bridge error' }; }
    if (res && res.ok && Number(res.sheetRow) > 2) {
      await pool.query(`UPDATE samyak_v12164_hisab_push_log SET status = 'PUSHED', sheet_row = $2, sheet_balance_after_rs = $3, pushed_at = NOW(), last_error = NULL WHERE push_id = $1`,
        [r.push_id, Number(res.sheetRow), res.updatedCustodianBalanceRs == null ? null : r2(res.updatedCustodianBalanceRs)]);
      await pool.query(`UPDATE custodian_ledger_v12163 SET sheet_tab = $2, sheet_row = $3, sheet_pushed_at = NOW() WHERE hk_ref = $1`, [r.hk_ref, r.custodian_key, Number(res.sheetRow)]);
      out.pushed += 1;
      out.results.push({ hkRef: r.hk_ref, custodian: r.custodian_key, amountRs: r2(r.amount_rs), sheetRow: Number(res.sheetRow), sheetBalanceAfterRs: res.updatedCustodianBalanceRs });
    } else {
      // Not retried automatically: a timeout may still have written the row. Accounts checks the Sheet, then CMD re-plans.
      await pool.query(`UPDATE samyak_v12164_hisab_push_log SET status = 'FAILED_CHECK_SHEET', last_error = $2 WHERE push_id = $1`, [r.push_id, cleanStr(res && (res.error || res.code)) || 'no row returned']);
      out.failed += 1;
      out.results.push({ hkRef: r.hk_ref, custodian: r.custodian_key, amountRs: r2(r.amount_rs), error: cleanStr(res && (res.error || res.code)) || 'no row returned' });
    }
  }
  return out;
}

/** Pure — Sheet balance after the last push vs PostgreSQL, per custodian (₹0 expected). */
function pushVerificationV12164(results, pgBalances) {
  const lastBy = new Map();
  for (const r of results || []) if (r.sheetBalanceAfterRs != null) lastBy.set(cleanLow(r.custodian), r2(r.sheetBalanceAfterRs));
  return Array.from(lastBy.entries()).map(([k, sheetRs]) => {
    const pg = (pgBalances || []).find((b) => cleanLow(b.key) === k);
    return { custodian: k, sheetAfterPushRs: sheetRs, pgRs: pg ? r2(pg.balanceRs) : null, diffRs: pg ? r2(sheetRs - pg.balanceRs) : null };
  });
}

/**
 * Sheets access token for a later compare: a read-only OAuth refresh token only (added with --update-secrets).
 * Never the Compute Engine metadata token. Returns '' when not configured.
 */
async function sheetsReadTokenV12164() {
  const rt = cleanStr(process.env.SAMYAK_SHEETS_OAUTH_REFRESH_TOKEN);
  const id = cleanStr(process.env.SAMYAK_SHEETS_OAUTH_CLIENT_ID);
  const sec = cleanStr(process.env.SAMYAK_SHEETS_OAUTH_CLIENT_SECRET);
  if (!rt || !id || !sec) return '';
  try {
    const body = new URLSearchParams({ grant_type: 'refresh_token', refresh_token: rt, client_id: id, client_secret: sec }).toString();
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body, signal: AbortSignal.timeout(10000) });
    if (!r.ok) return '';
    const j = await r.json();
    return cleanStr(j && j.access_token);
  } catch (_e) { return ''; }
}

module.exports = {
  VER_V12164_CC,
  CUTOVER_YMD_V12164,
  ACTIVE_CUSTODIANS_V12164,
  INACTIVE_CUSTODIANS_V12164,
  loadSnapshotV12164,
  lastRowBalanceV12164,
  linkPortalToSheetV12164,
  reconRowV12164,
  runCutoverV12164,
  pushOrderV12164,
  gasPayloadV12164,
  pushMissingToSheetV12164,
  pushVerificationV12164,
  sheetsReadTokenV12164
};
