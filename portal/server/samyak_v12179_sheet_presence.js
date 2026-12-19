'use strict';
/**
 * v12.1.79 — Sheet presence check (CMD 19-Dec-2026: "Fix the Sheets" → "Yes, read and list" → "Yes, do 79").
 *
 * Why: the v12.1.77 mismatch alarm counts a portal entry as "missing on the Sheet" whenever the Sheet writer did not
 * hand back a row number. A read-only dry run against the NEW tab on 19-Dec found 268 of the 271 admissions it called
 * missing ARE on the Sheet (2 need a look, 1 not found) — mostly a missing row number, not a missing row. This check looks on the Sheets themselves.
 *
 * What it does (READ-ONLY towards every Sheet):
 *   • reads the "2026 Fees Received Form" tabs NEW, DUE and Exp and the Hisab Kitab custodian tabs with the portal's own
 *     Google access (the compute service account the CMD shared both workbooks with — same token as v12.1.63/77);
 *   • checks every portal entry the alarm calls missing (last 30 days, older than 2 h) against them:
 *       FOUND       — same student (Student ID, or name) / same custodian, same amount, date within ±3 days (±2 Hisab),
 *                     or the portal id written on the row; one Sheet row can vouch for one portal entry only;
 *       NEEDS_LOOK  — the student / amount is there but the date or amount differs (a person decides);
 *       NOT_FOUND   — nothing like it on the tab;
 *       LAYOUT      — the tab's header could not be read (nothing is guessed).
 *   • keeps one row per checked entry in samyak_sheet_presence_v12179 (its only write). The v12.1.77 alarm then stops
 *     counting FOUND entries as missing.
 * It never appends, updates or clears a Sheet cell and never changes a fee, receipt, cash or custodian record.
 * Sending the NOT_FOUND entries to the Sheets is a separate step that needs the CMD's yes after he sees the list.
 *
 * Switch: SAMYAK_SHEET_PRESENCE_V12179 = off | on (default on). Route: GET /api/v12179/sheet-presence (CMD only;
 * ?run=1 runs a fresh check). Worker: active revision only, first run ~4 min after boot, then every 30 min.
 */
const CL = require('./samyak_v12163_custodian_ledger');
const ID = require('./samyak_v12178_branch_identity');

const VER_V12179_SP = 'v12.1.79-sheet-presence';
const TABLE_V12179_SP = 'samyak_sheet_presence_v12179';
const STATUSES_V12179 = ['FOUND', 'NEEDS_LOOK', 'NOT_FOUND', 'LAYOUT'];
const RUN_EVERY_MS_V12179 = 30 * 60 * 1000;
const STATE_V12179 = { started: false, inFlight: null, last: null };

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const s = String(v == null ? '' : v).replace(/[₹,\s]/g, '').replace(/^rs\.?/i, ''); const n = Number(s); return s !== '' && Number.isFinite(n) ? n : null; }
function round2(n) { return Math.round(Number(n || 0) * 100) / 100; }
function istYmd(d) { return new Date(new Date(d).getTime() + 19800000).toISOString().slice(0, 10); }
function dayDiff(a, b) { if (!a || !b) return 999; return Math.abs(Math.round((Date.parse(a + 'T00:00:00Z') - Date.parse(b + 'T00:00:00Z')) / 86400000)); }
function modeV12179(env = process.env) { return cleanLow(env.SAMYAK_SHEET_PRESENCE_V12179) === 'off' ? 'off' : 'on'; }
/** First 8 letters of a name, lower-case, letters only ("Pooja  Leuva (2604)" → "poojaleu"). */
function nameKeyV12179(s) { return cleanLow(String(s || '').split('·')[0].split('(')[0]).replace(/[^a-z]/g, '').slice(0, 8); }

// ------------------------------------------------------------------ header maps (pure)
/** Finds the column of each field by its header text. Returns { map, header } or null when the tab can't be read. */
function mapFeeTabHeaderV12179(header, kind) {
  const h = (header || []).map((c) => cleanStr(c));
  const pick = (res, not) => {
    for (const re of res) { const i = h.findIndex((c) => c && re.test(c) && !(not && not.test(c))); if (i >= 0) return i; }
    return -1;
  };
  const map = {
    timestamp: pick([/^time\s*stamp/i, /^date\b/i, /date/i], /birth|admission date|installment|next/i),
    enrolment: pick([/enrol+ment\s*id/i, /enrol/i, /student\s*id/i]),
    name: pick([/full name of student/i, /name of (the )?student/i, /student'?s? name/i, /^name\b/i, /full name/i], /father|mother|faculty|counsel/i),
    amount: kind === 'NEW'
      ? pick([/fees received today/i, /amount received/i, /received/i], /total|installment|next|date|how was/i)
      : pick([/fees received today/i, /amount received/i, /due (fee|amount)/i, /amount/i, /received/i, /paid/i], /total|installment|next|date|how was|balance/i)
  };
  if (map.timestamp < 0 || (map.enrolment < 0 && map.name < 0)) return null;
  const used = {};
  for (const [k, i] of Object.entries(map)) used[k] = i >= 0 ? h[i].replace(/\s+/g, ' ').slice(0, 40) : null;
  return { map, header: used };
}

// ------------------------------------------------------------------ matching (pure)
/** Index a NEW / DUE tab (rows = arrays of display values, row 1 = header) → { ok, rows:[{sheetRow, ymd, eid, nk, amt}] }. */
function indexFeeTabV12179(values, kind) {
  const m = mapFeeTabHeaderV12179((values || [])[0], kind);
  if (!m) return { ok: false, error: 'HEADER_NOT_FOUND', rows: [] };
  const g = (r, k) => (m.map[k] >= 0 ? r[m.map[k]] : '');
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const r = values[i] || [];
    const ymd = CL.parseSheetDateV12163(g(r, 'timestamp'));
    if (!ymd) continue;
    rows.push({ sheetRow: i + 1, ymd, eid: cleanStr(g(r, 'enrolment')).toUpperCase(), nk: nameKeyV12179(g(r, 'name')), amt: m.map.amount >= 0 ? num(g(r, 'amount')) : null });
  }
  return { ok: true, header: m.header, hasAmount: m.map.amount >= 0, rows };
}

/** NEW / DUE: FOUND needs same student (Student ID or name), same amount (when the tab has one) and date within ±3 days. */
function matchFeeFormV12179(form, idx, used) {
  if (!idx || !idx.ok) return { status: 'LAYOUT', how: 'tab header not recognised' };
  const eid = cleanStr(form.enrolment_id).toUpperCase();
  const nk = nameKeyV12179(form.student_or_title);
  const amt = round2(form.amount_rs);
  const cands = idx.rows.filter((r) => (eid && r.eid && r.eid === eid) || (nk.length >= 4 && r.nk === nk));
  for (const r of cands) {
    if (used.has(r.sheetRow)) continue;
    const dateOk = dayDiff(r.ymd, form.day) <= 3;
    const amtOk = !idx.hasAmount || r.amt == null || amt === 0 || Math.abs(r.amt - amt) < 1;
    if (dateOk && amtOk) { used.add(r.sheetRow); return { status: 'FOUND', sheetRow: r.sheetRow, how: (eid && r.eid === eid ? 'student id' : 'name') + ' + date' + (idx.hasAmount ? ' + amount' : '') }; }
  }
  if (cands.length) return { status: 'NEEDS_LOOK', sheetRow: cands[0].sheetRow, how: 'student is on the tab, but the date or amount differs' };
  return { status: 'NOT_FOUND', how: 'no row for this student near this date' };
}

/** Index the Exp tab (row 1 = header) with the v12.1.63 Exp header map. */
function indexExpTabV12179(values) {
  const header = (values || [])[0] || [];
  const m = CL.mapExpHeaderV12163(header);
  if (m.timestamp < 0 || m.amount < 0) return { ok: false, error: 'HEADER_NOT_FOUND', rows: [] };
  const rows = [];
  for (let i = 1; i < values.length; i++) {
    const r = values[i] || [];
    const ymd = CL.parseSheetDateV12163(r[m.timestamp]);
    const amt = num(r[m.amount]);
    if (!ymd || amt == null) continue;
    const text = [m.ref >= 0 ? r[m.ref] : '', m.narration >= 0 ? r[m.narration] : ''].map(cleanStr).join(' ').toUpperCase();
    rows.push({ sheetRow: i + 1, ymd, amt: round2(amt), branch: m.branch >= 0 ? cleanStr(r[m.branch]) : '', text });
  }
  return { ok: true, header: { timestamp: cleanStr(header[m.timestamp]), amount: cleanStr(header[m.amount]), branch: m.branch >= 0 ? cleanStr(header[m.branch]) : null, ref: m.ref >= 0 ? cleanStr(header[m.ref]) : null }, rows };
}

/** Exp: the portal id on the row, or same amount + date (±3) + same branch (area AND city, v12.1.78). Amount + date only = NEEDS_LOOK. */
function matchExpFormV12179(form, idx, used) {
  if (!idx || !idx.ok) return { status: 'LAYOUT', how: 'tab header not recognised' };
  const fid = cleanStr(form.form_id).toUpperCase();
  const amt = round2(form.amount_rs);
  const byId = idx.rows.find((r) => !used.has(r.sheetRow) && fid && r.text.includes(fid));
  if (byId) { used.add(byId.sheetRow); return { status: 'FOUND', sheetRow: byId.sheetRow, how: 'portal id on the row' }; }
  const near = idx.rows.filter((r) => !used.has(r.sheetRow) && Math.abs(r.amt - amt) < 1 && dayDiff(r.ymd, form.day) <= 3);
  const same = near.find((r) => r.branch && form.branch && ID.sameBranchV12178(r.branch, form.branch));
  if (same) { used.add(same.sheetRow); return { status: 'FOUND', sheetRow: same.sheetRow, how: 'branch + date + amount' }; }
  if (near.length) return { status: 'NEEDS_LOOK', sheetRow: near[0].sheetRow, how: 'same amount and date, branch not the same / not filled' };
  return { status: 'NOT_FOUND', how: 'no row with this amount near this date' };
}

/** Hisab: the portal ref (hk_ref / form id) on the row, or same direction + amount + date (±2) on the custodian's tab. */
function matchHisabEntryV12179(entry, parsedTab, used) {
  if (!parsedTab || !parsedTab.ok) return { status: 'LAYOUT', how: parsedTab && parsedTab.error === 'NO_TAB' ? 'no tab for this custodian' : 'tab header not recognised' };
  const refs = [cleanStr(entry.hk_ref).toUpperCase(), cleanStr(entry.source_form_id).toUpperCase()].filter(Boolean);
  const amt = round2(entry.amount_rs);
  const credit = /^CR/i.test(cleanStr(entry.direction));
  const key = (r) => `${parsedTab.tab}#${r.sheetRow}`;
  const byRef = parsedTab.rows.find((r) => !used.has(key(r)) && r.portalRef && refs.includes(cleanStr(r.portalRef).toUpperCase()));
  if (byRef) { used.add(key(byRef)); return { status: 'FOUND', sheetRow: byRef.sheetRow, how: 'portal ref on the row' }; }
  const near = parsedTab.rows.find((r) => !used.has(key(r)) && Math.abs((credit ? r.recd : r.spent) - amt) < 1 && dayDiff(r.ymd, entry.day) <= 2);
  if (near) { used.add(key(near)); return { status: 'FOUND', sheetRow: near.sheetRow, how: 'same amount and date' }; }
  return { status: 'NOT_FOUND', how: 'no row with this amount near this date' };
}

// ------------------------------------------------------------------ portal side (read-only SQL; same window/filters as the v12.1.77 alarm)
const FORMS_ROWS_SQL_V12179 = `/*q:v12179-presence-forms*/
  SELECT s.form_id, UPPER(COALESCE(s.form_type, '')) AS form_type, s.enrolment_id, s.student_or_title, s.branch, s.amount_rs, s.created_at,
         CASE WHEN COALESCE(s.submitted_date, '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN LEFT(s.submitted_date, 10)
              ELSE to_char(s.created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') END AS day
    FROM samyak_submitted_forms_v751 s
   WHERE s.created_at >= NOW() - INTERVAL '30 days' AND s.created_at < NOW() - INTERVAL '2 hours'
     AND UPPER(COALESCE(s.form_type, '')) IN ('NEW_ADMISSION', 'DUE_RECEIPT', 'CENTER_EXPENSE')
     AND COALESCE(s.sheet_row_num, 0) <= 1
     AND COALESCE(UPPER(s.settlement_status), '') !~ '(VOID|QUARANTIN|DUPLICATE|CANCEL|REJECT)'
     AND COALESCE(UPPER(s.sheet_sync_status), '') !~ '(VOID|QUARANTIN|DUPLICATE|ECHO)'
     AND COALESCE(s.student_or_title, '') !~* '(sanity|probe|dry check|dry run)'
     AND UPPER(TRIM(s.form_id)) !~ '^(SH1046-|EXP-[0-9]{2,5}$|EXP-2026-[0-9]+$|NEW-[0-9]{2,5}$|DUE-[0-9]{2,5}$|ADM-)'
     AND NOT EXISTS (SELECT 1 FROM samyak_sheets_sync_outbox_v800 o
                      WHERE o.form_id = s.form_id
                        AND ((UPPER(COALESCE(o.sync_status, '')) = 'SYNCED' AND COALESCE(o.sheet_row, 0) > 1)
                             OR UPPER(COALESCE(o.sync_status, '')) IN ('SKIPPED_SHEET_ECHO', 'VOID_DUPLICATE', 'VOID_DUPLICATE_RETRY', 'QUARANTINED_DUPLICATE')))
   ORDER BY s.created_at`;

const HISAB_ROWS_SQL_V12179 = `/*q:v12179-presence-hisab*/
  SELECT l.ledger_id, l.custodian_key, to_char(l.entry_date, 'YYYY-MM-DD') AS day, l.direction, l.amount_rs, l.hk_ref, l.source_form_id, l.for_branch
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
   ORDER BY l.entry_date, l.ledger_id`;

const SCHEMA_SQL_V12179 = `CREATE TABLE IF NOT EXISTS ${TABLE_V12179_SP} (
  item_key TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('FORM', 'HISAB')),
  item_type TEXT NOT NULL DEFAULT '',
  tab TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('FOUND', 'NEEDS_LOOK', 'NOT_FOUND', 'LAYOUT')),
  sheet_row INTEGER,
  how TEXT NOT NULL DEFAULT '',
  amount_rs NUMERIC NOT NULL DEFAULT 0,
  item_day TEXT NOT NULL DEFAULT '',
  checked_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;

async function ensureSchemaV12179(pool) {
  await pool.query(SCHEMA_SQL_V12179);
  return true;
}
async function tableExistsV12179(pool) {
  try { const r = await pool.query(`SELECT to_regclass('public.${TABLE_V12179_SP}') IS NOT NULL AS ok`); return Boolean(r.rows && r.rows[0] && r.rows[0].ok); } catch (_e) { return false; }
}

// ------------------------------------------------------------------ Sheets reads (GET only)
async function sheetsBatchColumnsV12179(token, sheetId, tab, cols, fetchImpl) {
  const f = fetchImpl || fetch;
  const qs = cols.map((c) => 'ranges=' + encodeURIComponent(`'${tab.replace(/'/g, "''")}'!${c}:${c}`)).join('&');
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values:batchGet?${qs}&majorDimension=COLUMNS&valueRenderOption=FORMATTED_VALUE`;
  const r = await f(url, { method: 'GET', headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(30000) }).catch(() => null);
  if (!r || !r.ok) return { ok: false, status: (r && r.status) || 0 };
  const body = await r.json().catch(() => ({}));
  return { ok: true, columns: ((body && body.valueRanges) || []).map((v) => ((v.values || [])[0]) || []) };
}

/** Row 1 only (the header). */
async function sheetsHeaderRowV12179(token, sheetId, tab, fetchImpl) {
  const f = fetchImpl || fetch;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(`'${tab.replace(/'/g, "''")}'!1:1`)}?majorDimension=ROWS&valueRenderOption=FORMATTED_VALUE`;
  const r = await f(url, { method: 'GET', headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(20000) }).catch(() => null);
  if (!r || !r.ok) return null;
  const body = await r.json().catch(() => ({}));
  return (body && body.values) || null;
}

/** Reads only the header row and the 4 columns the match needs, then rebuilds rows (header + data) for the indexer. */
async function readFeeTabV12179(token, tab, kind, fetchImpl) {
  const head = await sheetsHeaderRowV12179(token, CL.FEES_FORM_SHEET_ID_V12163, tab, fetchImpl);
  if (!head || !head.length) return { ok: false, error: 'TAB_READ_FAILED', rows: [] };
  const m = mapFeeTabHeaderV12179(head[0], kind);
  if (!m) return { ok: false, error: 'HEADER_NOT_FOUND', rows: [] };
  const letters = (i) => { let s = ''; let n = i + 1; while (n > 0) { const k = (n - 1) % 26; s = String.fromCharCode(65 + k) + s; n = Math.floor((n - 1) / 26); } return s; };
  const fields = Object.entries(m.map).filter(([, i]) => i >= 0);
  const got = await sheetsBatchColumnsV12179(token, CL.FEES_FORM_SHEET_ID_V12163, tab, fields.map(([, i]) => letters(i)), fetchImpl);
  if (!got.ok) return { ok: false, error: `SHEET_HTTP_${got.status}`, rows: [] };
  const len = Math.max(0, ...got.columns.map((c) => c.length));
  const width = Math.max(...fields.map(([, i]) => i)) + 1;
  const values = [];
  for (let r = 0; r < len; r++) {
    const row = new Array(width).fill('');
    fields.forEach(([, i], j) => { row[i] = got.columns[j][r] == null ? '' : got.columns[j][r]; });
    values.push(row);
  }
  values[0] = head[0];
  return indexFeeTabV12179(values, kind);
}

// ------------------------------------------------------------------ one run
async function runPresenceCheckV12179(pool, opts = {}) {
  if (STATE_V12179.inFlight) return STATE_V12179.inFlight;
  const p = (async () => {
    const started = Date.now();
    const out = { ok: true, version: VER_V12179_SP, readOnlyTowardsSheets: true, mode: modeV12179(opts.env), startedAt: new Date(started).toISOString(), tabs: {}, errors: {} };
    const token = opts.token || await CL.sheetsComputeSaTokenV12177(opts.fetchImpl);
    if (!token) { out.ok = false; out.errors.token = 'NO_SHEETS_TOKEN'; return out; }
    const [forms, hisab] = await Promise.all([
      pool.query(FORMS_ROWS_SQL_V12179).then((r) => r.rows || []).catch((e) => { out.errors.forms = cleanStr(e && e.message).slice(0, 160); return []; }),
      pool.query(HISAB_ROWS_SQL_V12179).then((r) => r.rows || []).catch((e) => { out.errors.hisab = cleanStr(e && e.message).slice(0, 160); return []; })
    ]);
    const need = new Set(forms.map((f) => f.form_type));
    const idx = {};
    if (need.has('NEW_ADMISSION')) idx.NEW = await readFeeTabV12179(token, 'NEW', 'NEW', opts.fetchImpl).catch((e) => ({ ok: false, error: cleanStr(e && e.message) }));
    if (need.has('DUE_RECEIPT')) idx.DUE = await readFeeTabV12179(token, 'DUE', 'DUE', opts.fetchImpl).catch((e) => ({ ok: false, error: cleanStr(e && e.message) }));
    if (need.has('CENTER_EXPENSE')) {
      const v = await CL.readTabValuesV12163(token, CL.FEES_FORM_SHEET_ID_V12163, 'Exp', 'Z').catch(() => null);
      idx.Exp = v ? indexExpTabV12179(v) : { ok: false, error: 'TAB_READ_FAILED', rows: [] };
    }
    for (const [k, v] of Object.entries(idx)) out.tabs[k] = { ok: Boolean(v && v.ok), rows: (v && v.rows && v.rows.length) || 0, header: (v && v.header) || null, error: (v && v.error) || null };
    const results = [];
    const used = { NEW: new Set(), DUE: new Set(), Exp: new Set() };
    for (const f of forms) {
      const tab = f.form_type === 'NEW_ADMISSION' ? 'NEW' : (f.form_type === 'DUE_RECEIPT' ? 'DUE' : 'Exp');
      const m = tab === 'Exp' ? matchExpFormV12179(f, idx.Exp, used.Exp) : matchFeeFormV12179(f, idx[tab], used[tab]);
      results.push({ item_key: cleanStr(f.form_id), kind: 'FORM', item_type: f.form_type, tab, status: m.status, sheet_row: m.sheetRow || null, how: m.how, amount_rs: round2(f.amount_rs), item_day: f.day });
    }
    if (hisab.length) {
      const keys = Array.from(new Set(hisab.map((h) => cleanStr(h.custodian_key)).filter(Boolean)));
      const pre = await CL.fetchHisabSheetV12163(keys, { token }).catch((e) => ({ ok: false, error: cleanStr(e && e.message) }));
      out.tabs.Hisab = { ok: Boolean(pre && pre.ok), custodianTabs: pre && pre.tabs ? Object.keys(pre.tabs) : [], error: (pre && pre.error) || null };
      const parsed = {};
      const usedH = new Set();
      for (const h of hisab) {
        const key = cleanStr(h.custodian_key);
        if (!parsed[key]) {
          const tab = pre && pre.ok ? (pre.titles || []).find((t) => cleanLow(t) === cleanLow(key)) || (pre.titles || []).find((t) => cleanLow(t).startsWith(cleanLow(key))) : null;
          parsed[key] = tab && pre.tabs[tab] ? CL.parseHisabTabV12163(tab, pre.tabs[tab]) : { ok: false, error: pre && pre.ok ? 'NO_TAB' : 'READ_FAILED', rows: [] };
        }
        const m = matchHisabEntryV12179(h, parsed[key], usedH);
        results.push({ item_key: `LEDGER-${h.ledger_id}`, kind: 'HISAB', item_type: cleanStr(h.direction), tab: (parsed[key] && parsed[key].tab) || key, status: m.status, sheet_row: m.sheetRow || null, how: m.how, amount_rs: round2(h.amount_rs), item_day: h.day });
      }
    }
    if (results.length && !opts.dryRun) {
      if (!(await tableExistsV12179(pool))) await ensureSchemaV12179(pool);
      const cols = ['item_key', 'kind', 'item_type', 'tab', 'status', 'sheet_row', 'how', 'amount_rs', 'item_day'];
      for (let i = 0; i < results.length; i += 200) {
        const part = results.slice(i, i + 200);
        const vals = []; const ph = [];
        part.forEach((r, j) => { ph.push('(' + cols.map((_, c) => `$${j * cols.length + c + 1}`).join(',') + ', NOW())'); cols.forEach((c) => vals.push(r[c])); });
        await pool.query(`INSERT INTO ${TABLE_V12179_SP} (${cols.join(',')}, checked_at) VALUES ${ph.join(',')}
          ON CONFLICT (item_key) DO UPDATE SET status = EXCLUDED.status, sheet_row = EXCLUDED.sheet_row, how = EXCLUDED.how, tab = EXCLUDED.tab,
            amount_rs = EXCLUDED.amount_rs, item_day = EXCLUDED.item_day, item_type = EXCLUDED.item_type, checked_at = NOW()`, vals);
      }
    }
    out.summary = summarizePresenceV12179(results);
    out.items = results.filter((r) => r.status !== 'FOUND').map((r) => ({ id: r.item_key, kind: r.kind, type: r.item_type, tab: r.tab, status: r.status, day: r.item_day, rs: r.amount_rs, sheetRow: r.sheet_row, how: r.how }));
    out.ms = Date.now() - started;
    out.finishedAt = new Date().toISOString();
    out.ok = Object.keys(out.errors).length === 0;
    STATE_V12179.last = out;
    return out;
  })();
  STATE_V12179.inFlight = p;
  try { return await p; } finally { STATE_V12179.inFlight = null; }
}

/** Pure: counts and ₹ per tab and status. */
function summarizePresenceV12179(results) {
  const s = { total: { n: 0, rs: 0 }, byStatus: {}, byTab: {} };
  for (const r of results || []) {
    s.total.n += 1; s.total.rs = round2(s.total.rs + Number(r.amount_rs || 0));
    const b = s.byStatus[r.status] || (s.byStatus[r.status] = { n: 0, rs: 0 }); b.n += 1; b.rs = round2(b.rs + Number(r.amount_rs || 0));
    const t = s.byTab[r.tab] || (s.byTab[r.tab] = {});
    const tb = t[r.status] || (t[r.status] = { n: 0, rs: 0 }); tb.n += 1; tb.rs = round2(tb.rs + Number(r.amount_rs || 0));
  }
  return s;
}

/** SQL fragment for the v12.1.77 alarm: "not proven present on the Sheet by the v12.1.79 check". */
function notFoundOnSheetSqlV12179(keyExpr) {
  return ` AND NOT EXISTS (SELECT 1 FROM ${TABLE_V12179_SP} pz WHERE pz.item_key = ${keyExpr} AND pz.status = 'FOUND')`;
}

// ------------------------------------------------------------------ route + worker
function isCmdV12179(req) {
  try { return require('./samyak_v12177_cert_sheet_import').isCmdRequestV12177(req); } catch (_e) { return false; }
}

function mountSheetPresenceRoutesV12179(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  app.get('/api/v12179/sheet-presence', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCmdV12179(req)) return res.status(403).json({ ok: false, error: 'CMD only.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    if (modeV12179() === 'off') return res.json({ ok: true, version: VER_V12179_SP, mode: 'off', note: 'Sheet presence check is switched off.' });
    try {
      if (req.query && req.query.run === '1') return res.json(await runPresenceCheckV12179(pool, {}));
      if (STATE_V12179.last) return res.json(STATE_V12179.last);
      if (!(await tableExistsV12179(pool))) return res.json({ ok: true, version: VER_V12179_SP, mode: 'on', note: 'No check has run yet. Add ?run=1 to run one now (read-only).' });
      const r = await pool.query(`SELECT item_key, kind, item_type, tab, status, sheet_row, how, amount_rs, item_day, checked_at FROM ${TABLE_V12179_SP}
        WHERE checked_at >= NOW() - INTERVAL '2 days' ORDER BY status, tab, item_day, item_key`);
      const rows = r.rows || [];
      return res.json({ ok: true, version: VER_V12179_SP, mode: 'on', fromTable: true, summary: summarizePresenceV12179(rows),
        items: rows.filter((x) => x.status !== 'FOUND').map((x) => ({ id: x.item_key, kind: x.kind, type: x.item_type, tab: x.tab, status: x.status, day: x.item_day, rs: Number(x.amount_rs), sheetRow: x.sheet_row, how: x.how })) });
    } catch (e) { return res.status(500).json({ ok: false, error: cleanStr(e && e.message).slice(0, 200) }); }
  });
}

function startSheetPresenceWorkerV12179(deps = {}) {
  if (STATE_V12179.started) return;
  if (process.env.DISABLE_BG_WORKERS === '1' || process.env.NODE_ENV === 'test' || modeV12179() === 'off') return;
  STATE_V12179.started = true;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const leader = async () => { try { return typeof deps.isLeader === 'function' ? Boolean(await deps.isLeader()) : false; } catch (_e) { return false; } };
  const tick = async () => {
    const pool = getPool();
    if (!pool || !(await leader())) return;
    const r = await runPresenceCheckV12179(pool, {}).catch((e) => ({ ok: false, errors: { run: cleanStr(e && e.message).slice(0, 160) } }));
    console.log('[v12.1.79 SHEET_PRESENCE]', JSON.stringify({ ok: r.ok, summary: r.summary && r.summary.byStatus, tabs: r.tabs && Object.fromEntries(Object.entries(r.tabs).map(([k, v]) => [k, { ok: v.ok, rows: v.rows }])), errors: r.errors, ms: r.ms }));
  };
  const b = setTimeout(tick, 4 * 60 * 1000); if (b.unref) b.unref();
  const t = setInterval(tick, RUN_EVERY_MS_V12179); if (t.unref) t.unref();
}

module.exports = {
  VER_V12179_SP,
  TABLE_V12179_SP,
  STATUSES_V12179,
  SCHEMA_SQL_V12179,
  FORMS_ROWS_SQL_V12179,
  HISAB_ROWS_SQL_V12179,
  modeV12179,
  nameKeyV12179,
  mapFeeTabHeaderV12179,
  indexFeeTabV12179,
  matchFeeFormV12179,
  indexExpTabV12179,
  matchExpFormV12179,
  matchHisabEntryV12179,
  summarizePresenceV12179,
  notFoundOnSheetSqlV12179,
  tableExistsV12179,
  ensureSchemaV12179,
  runPresenceCheckV12179,
  mountSheetPresenceRoutesV12179,
  startSheetPresenceWorkerV12179,
  _state: STATE_V12179
};
