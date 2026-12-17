'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.63 (Gate 182) — Truth & Ops release engine
 * ============================================================================
 *  • Mounts: Branch Master, live custodian ledger, Unified Approvals Hub, canonical metrics, batches, self-audit,
 *    Audit & Release Reports, and the CMD-only release run.
 *  • Release run (POST /api/v12163/admin/release/run, real CMD only):
 *      1. reads the Hisab Kitab Sheet (server identity) BEFORE opening a transaction (no locks while fetching)
 *      2. BEGIN → 001 core → 002 portal Hisab mirror → Sheet import → 003 release held / repairs → collect the report
 *      3. DRY_RUN → ROLLBACK (nothing persists).  APPLY (body.confirm === 'COMMIT') → COMMIT, and the live ledger is
 *         switched on only when every active custodian reconciles to its Sheet balance within ₹1.
 *  • Self-audit (GET /api/v12163/admin/self-audit, 1-click) and the 9:00 / 20:00 IST scheduler (active-revision
 *    leader + pg_try_advisory_lock + one report per slot per day). Checks: freshness, ₹1 cross-screen parity
 *    (incl. custodian card = newest BAL AFTER), outbox / branch-master integrity, zombie tasks, stale approvals.
 *  • Reports live in portal_release_audit_reports (CMD + Sub-Admins; Copy / Export Markdown in Settings).
 *    CMD is e-mailed when a check is non-zero, and for every dry-run / live release report.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const branchMaster = require('./samyak_v12163_branch_master');
const custodianLedger = require('./samyak_v12163_custodian_ledger');
const approvalsHub = require('./samyak_v12163_approvals_hub');
const canonicalMetrics = require('./samyak_v12163_canonical_metrics');
const batches = require('./samyak_v12163_batches');

const VER_V12163 = 'v12.1.63';
const GATE_V12163 = 'Gate 182';
const MIG_DIR_V12163 = path.join(__dirname, '..', 'migrations', 'v12163');
const RELEASE_LOCK_KEY_V12163 = 912163001;
const AUDIT_LOCK_KEY_V12163 = 912163002;
const WATCH_FORMS_V12163 = Object.freeze({
  R13: 'PSET-914892-956', R14: 'PSET-711377-706', R15: 'PSET-253384-168', JHOTWARA_DUP_CHECK: 'CSET-792950-634', LOHEGAON_ZERO: 'CSET-315714-949'
});
const R11_ENROLMENTS_V12163 = Object.freeze(['2612-22532', '2612-22533']);

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function rs(n) { const v = Math.round(num(n)); return `${v < 0 ? '−' : ''}₹${Math.abs(v).toLocaleString('en-IN')}`; }
function istNow() { return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 16) + ' IST'; }
function readSqlV12163(name) { return fs.readFileSync(path.join(MIG_DIR_V12163, name), 'utf8'); }
function mdTable(head, rows) {
  const esc = (x) => cleanStr(x).replace(/\|/g, '/').replace(/\n/g, ' ');
  return [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(esc).join(' | ')} |`)].join('\n');
}

// ---------------------------------------------------------------------------
// Release run
// ---------------------------------------------------------------------------
async function collectBeforeV12163(client) {
  const q = async (sql, p) => { try { return (await client.query(sql, p || [])).rows; } catch (e) { return [{ error: e.message }]; } };
  return {
    custodians: await q(`SELECT custodian_key, display_name, opening_balance_rs, cutoff_date FROM mumbai_hisab_custodians_v37 ORDER BY custodian_key`),
    outbox: await q(`SELECT sync_status, COUNT(*)::int AS n, COALESCE(SUM(amount_rs), 0)::numeric AS rs FROM samyak_sheets_sync_outbox_v800
                      WHERE UPPER(COALESCE(sync_status, '')) NOT IN ('SYNCED', 'VOID_DUPLICATE', 'SKIPPED_ZERO_AMOUNT_V12163') GROUP BY 1 ORDER BY 2 DESC`),
    pendingForms: await q(`SELECT settlement_status, COUNT(*)::int AS n, COALESCE(SUM(amount_rs), 0)::numeric AS rs FROM samyak_submitted_forms_v751
                            WHERE UPPER(COALESCE(settlement_status, '')) LIKE 'PENDING%' GROUP BY 1 ORDER BY 2 DESC`),
    heldCertIntake: await q(`SELECT status, COUNT(*)::int AS n FROM samyak_cert_intake_v12143 WHERE status ~* 'HELD|PENDING' GROUP BY 1`),
    cancelledDues: await q(`SELECT COUNT(*)::int AS n, COALESCE(SUM(balance_due), 0)::numeric AS rs FROM admissions WHERE UPPER(COALESCE(status, '')) ~ '(CANCEL|DROP|REFUND)' AND balance_due > 0`)
  };
}

/**
 * Per-custodian reconciliation of the PostgreSQL ledger against the Hisab Kitab Sheet.
 * liveReady only when the Sheet was actually read AND every active custodian with a tab matches within ₹1.
 */
async function reconcileWithSheetV12163(client, sheet) {
  const q = async (sql, p) => { try { return (await client.query(sql, p || [])).rows; } catch (e) { return [{ error: e.message }]; } };
  const balances = await custodianLedger.balancesV12163(client).catch((e) => [{ error: e.message }]);
  const recon = [];
  for (const b of balances) {
    if (b.error) continue;
    const sh = ((sheet && sheet.custodians) || []).find((x) => cleanLow(x.key) === cleanLow(b.key)) || {};
    const sheetOnly = (await q(`SELECT COALESCE(SUM(CASE WHEN direction = 'CREDIT' THEN amount_rs ELSE -amount_rs END), 0)::numeric AS net
                                  FROM custodian_ledger_v12163 WHERE LOWER(custodian_key) = LOWER($1) AND counts_in_balance AND entry_date > $2::date
                                   AND (source = 'SHEET_IMPORT' OR COALESCE(sheet_row, 0) > 0)`, [b.key, b.cutoff]))[0] || {};
    const sheetComputed = Math.round((num(b.openingRs) + num(sheetOnly.net)) * 100) / 100;
    const sheetLast = sh.sheetLastBalanceRs == null ? null : num(sh.sheetLastBalanceRs);
    recon.push({
      key: b.key, active: b.isActive, tab: sh.tab || null, openingRs: b.openingRs, cutoff: b.cutoff,
      sheetRowsAfterCutoff: sh.afterCutoff || 0, sheetLastBalanceRs: sheetLast, sheetLastRowDate: sh.sheetLastRowDate || null,
      computedFromSheetRs: sheetComputed, sheetDiffRs: sheetLast == null ? null : Math.round(sheetComputed - sheetLast),
      releasedRs: Math.round((num(b.balanceRs) - sheetComputed) * 100) / 100, newBalanceRs: b.balanceRs, header: sh.header || null, note: sh.note || ''
    });
  }
  const liveReady = Boolean(sheet && sheet.ok) && recon.filter((r) => r.active).every((r) => (r.tab ? (r.sheetDiffRs != null && Math.abs(r.sheetDiffRs) <= 1) : r.sheetRowsAfterCutoff === 0));
  return { recon, liveReady };
}

async function collectAfterV12163(client, sheet) {
  const q = async (sql, p) => { try { return (await client.query(sql, p || [])).rows; } catch (e) { return [{ error: e.message }]; } };
  const watch = {};
  for (const [label, id] of Object.entries(WATCH_FORMS_V12163)) {
    const f = (await q(`SELECT form_id, submitted_date, branch, amount_rs, settlement_status, sheet_sync_status, left(remarks, 200) AS remarks FROM samyak_submitted_forms_v751 WHERE form_id = $1`, [id]))[0] || null;
    const sweep = (await q(`SELECT result FROM v12163_sweep_result WHERE form_id = $1`, [id]))[0] || null;
    const led = await q(`SELECT custodian_key, direction, amount_rs, source, hk_ref, sheet_tab, sheet_row, entry_date FROM custodian_ledger_v12163 WHERE source_form_id = $1 OR hk_ref = $1`, [id]);
    const out = (await q(`SELECT sync_status, attempts, sheet_row FROM samyak_sheets_sync_outbox_v800 WHERE form_id = $1`, [id]))[0] || null;
    watch[label] = { form: f, sweep: sweep && sweep.result, ledger: led, outbox: out };
  }
  const r11 = {
    admissions: await q(`SELECT enrollment_id, status, gross_booked_fee, total_paid, balance_due FROM admissions WHERE enrollment_id = ANY($1)`, [R11_ENROLMENTS_V12163]),
    view: await q(`SELECT enrollment_id, status, canonical_fees_paid, canonical_balance_due FROM v_canonical_student_fee_ledger WHERE enrollment_id = ANY($1)`, [R11_ENROLMENTS_V12163]),
    receipts: await q(`SELECT receipt_no, enrollment_id, amount, audit_status, submitted_date_ist FROM fee_receipts WHERE enrollment_id = ANY($1)`, [R11_ENROLMENTS_V12163])
  };
  const sweep = await q(`SELECT r.result, COUNT(*)::int AS n, COALESCE(SUM(f.amount_rs), 0)::numeric AS rs FROM v12163_sweep_result r
                           JOIN samyak_submitted_forms_v751 f USING (form_id) GROUP BY 1 ORDER BY 2 DESC`);
  const released = await q(`SELECT l.custodian_key, l.source_form_id, l.amount_rs, l.entry_date, l.for_branch FROM custodian_ledger_v12163 l
                              JOIN mumbai_hisab_custodians_v37 c ON LOWER(c.custodian_key) = LOWER(l.custodian_key)
                             WHERE l.source = 'PORTAL_SETTLEMENT' AND l.entry_date > c.cutoff_date::date ORDER BY l.entry_date, l.custodian_key`);
  const c47 = await q(`SELECT route, COUNT(*)::int AS n FROM v12163_c47 GROUP BY 1 ORDER BY 1`);
  const { recon, liveReady } = await reconcileWithSheetV12163(client, sheet);
  const master = branchMaster.snapshotV12163({ full: true });
  const bm = await q(`SELECT ownership_type, status, COUNT(*)::int AS n FROM branches GROUP BY 1, 2 ORDER BY 1, 2`);
  const boList = await q(`SELECT DISTINCT COALESCE(NULLIF(TRIM(canonical_branch), ''), branch_name) AS b, ownership_type FROM branches
                           WHERE ownership_type IN ('BRAND_OWNED', 'FOCO') AND status = 'ACTIVE' ORDER BY 1`);
  return { watch, r11, sweep, released, c47, recon, liveReady, branchMasterCounts: bm, boFocoList: boList, masterSnapshotCount: master && master.brandOwnedCount };
}

async function runReleaseV12163(pool, opts = {}) {
  const apply = opts.mode === 'APPLY';
  const rep = { ok: false, version: VER_V12163, gate: GATE_V12163, mode: apply ? 'APPLY' : 'DRY_RUN', startedAtIst: istNow(), actor: cleanLow(opts.actor) };
  const keys = (await pool.query(`SELECT custodian_key FROM mumbai_hisab_custodians_v37`).catch(() => ({ rows: [] }))).rows.map((r) => r.custodian_key);
  const prefetched = await custodianLedger.fetchHisabSheetV12163(keys).catch((e) => ({ ok: false, error: e.message }));
  rep.sheetFetch = { ok: Boolean(prefetched && prefetched.ok), error: prefetched && prefetched.error, tabs: prefetched && prefetched.tabs ? Object.keys(prefetched.tabs) : [] };
  rep.proofFallbackPlan = await custodianLedger.runProofFallbackV12163(pool, { live: false }).catch((e) => ({ error: e.message }));
  const client = await pool.connect();
  let began = false;
  try {
    await client.query('BEGIN');
    began = true;
    await client.query(`SET LOCAL application_name = 'v12163-release'`);
    const lk = await client.query(`SELECT pg_try_advisory_xact_lock($1) AS ok`, [RELEASE_LOCK_KEY_V12163]);
    if (!lk.rows[0].ok) throw new Error('Another release run is in progress.');
    rep.before = await collectBeforeV12163(client);
    await client.query(readSqlV12163('001_truth_ops_core.sql'));
    await client.query(readSqlV12163('002_backfill_portal_hisab.sql'));
    rep.sheetImport = prefetched && prefetched.ok ? await custodianLedger.importHisabSheetV12163(client, { prefetched }) : { ok: false, error: rep.sheetFetch.error || 'SHEET_NOT_FETCHED' };
    await client.query(readSqlV12163('003_backfill_release_held.sql'));
    rep.after = await collectAfterV12163(client, rep.sheetImport);
    if (apply) {
      if (rep.after.liveReady && rep.sheetImport.ok) {
        await client.query(`UPDATE samyak_v12163_settings SET value = 'true', updated_by = $1, updated_at = NOW() WHERE key = 'custodian_ledger_live'`, [rep.actor]);
        rep.ledgerLive = true;
      } else {
        rep.ledgerLive = false;
        rep.ledgerLiveNote = 'Kept the previous cash cards: at least one custodian does not reconcile to its Sheet balance within ₹1 (see table).';
      }
      await client.query('COMMIT');
      rep.committed = true;
    } else {
      await client.query('ROLLBACK');
      rep.committed = false;
    }
    began = false;
    rep.ok = true;
  } catch (e) {
    rep.error = cleanStr(e && e.message).slice(0, 400);
    if (began) await client.query('ROLLBACK').catch(() => {});
  } finally {
    client.release();
  }
  if (!apply) {
    // Residue check: after ROLLBACK none of the v12.1.63 objects may exist.
    const r = await pool.query(`SELECT to_regclass('public.custodian_ledger_v12163') IS NULL AS no_ledger,
        NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'branches' AND column_name = 'ownership_type') AS no_cols`).catch(() => ({ rows: [{}] }));
    rep.residueFree = Boolean(r.rows[0] && r.rows[0].no_ledger && r.rows[0].no_cols);
  }
  rep.finishedAtIst = istNow();
  rep.markdown = releaseMarkdownV12163(rep);
  return rep;
}

/**
 * CMD button (Settings → Audit & Release Reports): read the Hisab Kitab Sheet on Cloud Run (service account),
 * import / link its rows, reconcile every custodian, and switch the cash cards to the live ledger only when all
 * active custodians match within ₹1. Re-runnable; never re-runs the release data steps.
 */
async function runSheetReconcileV12163(pool, opts = {}) {
  const rep = { ok: false, version: VER_V12163, kind: 'SHEET_RECONCILE', startedAtIst: istNow(), actor: cleanLow(opts.actor) };
  // v12.1.64: after the 16-Dec cutover PostgreSQL is the master — the button becomes a read-only compare (never imports,
  // never switches the cards).
  const cutoverDone = await pool.query(`SELECT value FROM samyak_v12163_settings WHERE key = 'custodian_cutover_v12164'`).then((r) => Boolean(r.rows[0])).catch(() => false);
  if (cutoverDone) return require('./samyak_v12164_release_engine').compareWithSheetReadOnlyV12164(pool, opts);
  const keys = (await pool.query(`SELECT custodian_key FROM mumbai_hisab_custodians_v37`).catch(() => ({ rows: [] }))).rows.map((r) => r.custodian_key);
  const prefetched = await custodianLedger.fetchHisabSheetV12163(keys).catch((e) => ({ ok: false, error: e.message }));
  rep.sheetFetch = { ok: Boolean(prefetched && prefetched.ok), error: prefetched && prefetched.error, tabs: prefetched && prefetched.tabs ? Object.keys(prefetched.tabs) : [] };
  if (!rep.sheetFetch.ok) { rep.error = `The Hisab Kitab Sheet could not be read (${rep.sheetFetch.error || 'unknown'}). Nothing changed.`; return rep; }
  const client = await pool.connect();
  let began = false;
  try {
    await client.query('BEGIN');
    began = true;
    const lk = await client.query(`SELECT pg_try_advisory_xact_lock($1) AS ok`, [RELEASE_LOCK_KEY_V12163]);
    if (!lk.rows[0].ok) throw new Error('Another release or reconcile run is in progress.');
    rep.sheetImport = await custodianLedger.importHisabSheetV12163(client, { prefetched });
    const r = await reconcileWithSheetV12163(client, rep.sheetImport);
    rep.recon = r.recon;
    rep.liveReady = Boolean(r.liveReady && rep.sheetImport && rep.sheetImport.ok);
    if (rep.liveReady) {
      await client.query(`UPDATE samyak_v12163_settings SET value = 'true', updated_by = $1, updated_at = NOW() WHERE key = 'custodian_ledger_live'`, [rep.actor]);
    }
    rep.ledgerLive = rep.liveReady;
    await client.query('COMMIT');
    began = false;
    rep.ok = true;
  } catch (e) {
    rep.error = cleanStr(e && e.message).slice(0, 400);
    if (began) await client.query('ROLLBACK').catch(() => {});
  } finally {
    client.release();
  }
  const rs = (n) => (n == null ? '—' : `${Number(n) < 0 ? '−' : ''}₹${Math.abs(Math.round(Number(n))).toLocaleString('en-IN')}`);
  const lines = [`# Cash reconcile with the Hisab Kitab Sheet — ${rep.startedAtIst}`, '',
    rep.ok ? (rep.ledgerLive ? '**All custodians match within ₹1 — the cash cards now read the live ledger.**' : '**Not switched: at least one custodian does not match the Sheet within ₹1. The cash cards keep the previous numbers.**') : `**Failed:** ${rep.error}`,
    '', '| Custodian | Active | Sheet tab | Sheet last balance | Computed from Sheet | Diff | Portal balance |', '| --- | --- | --- | --- | --- | --- | --- |'];
  for (const c of rep.recon || []) lines.push(`| ${c.key} | ${c.active ? 'Yes' : 'No'} | ${c.tab || '—'} | ${rs(c.sheetLastBalanceRs)} | ${rs(c.computedFromSheetRs)} | ${c.sheetDiffRs == null ? '—' : rs(c.sheetDiffRs)} | ${rs(c.newBalanceRs)} |`);
  rep.markdown = lines.join('\n');
  return rep;
}

function releaseMarkdownV12163(rep) {
  const a = rep.after || {};
  const lines = [];
  lines.push(`# Samyak One Portal ${VER_V12163} (${GATE_V12163}) — ${rep.mode === 'APPLY' ? 'Release (applied)' : 'Dry-run (rolled back)'}`);
  lines.push('', `Run: ${rep.startedAtIst} → ${rep.finishedAtIst || ''} · by ${cleanStr(rep.actor).split('@')[0] || 'CMD'}`);
  if (rep.error) lines.push('', `**Stopped: ${rep.error}** — nothing was changed.`);
  if (rep.mode !== 'APPLY') lines.push('', `Rolled back: ${rep.committed === false ? 'yes' : 'no'} · leftovers after rollback: ${rep.residueFree ? 'none' : 'CHECK'}`);
  if (rep.mode === 'APPLY') lines.push('', `Committed: ${rep.committed ? 'yes' : 'no'} · live custodian ledger: ${rep.ledgerLive ? 'ON' : 'not yet'}${rep.ledgerLiveNote ? ` — ${rep.ledgerLiveNote}` : ''}`);
  lines.push('', '## 1. Brand-Owned + FOCO centres (Active)');
  lines.push(((a.boFocoList || []).map((x) => `${x.b}${x.ownership_type === 'FOCO' ? ' (FOCO)' : ''}`).join(' · ')) || '—');
  lines.push('', `Count: ${(a.boFocoList || []).length}`);
  lines.push('', mdTable(['Type', 'Status', 'Branch rows'], (a.branchMasterCounts || []).map((r) => [r.ownership_type || 'Not classified', r.status, r.n])));
  lines.push('', '## 2. Custodians — Sheet reconciliation and what this release adds');
  lines.push(mdTable(['Custodian', 'Active', 'Sheet tab', 'Opening (cut-off)', 'Sheet last balance', 'Computed from Sheet', 'Diff', 'Released now', 'New balance'],
    (a.recon || []).map((r) => [r.key, r.active ? 'Yes' : 'No (history kept)', r.tab || '—', `${rs(r.openingRs)} (${r.cutoff})`, r.sheetLastBalanceRs == null ? '—' : `${rs(r.sheetLastBalanceRs)} (${r.sheetLastRowDate || ''})`,
      rs(r.computedFromSheetRs), r.sheetDiffRs == null ? '—' : rs(r.sheetDiffRs), rs(r.releasedRs), rs(r.newBalanceRs)])));
  lines.push('', `Ready to switch the cash cards to the live ledger: **${a.liveReady ? 'yes' : 'no'}**`);
  lines.push('', '## 3. Held / unposted entries released');
  lines.push(mdTable(['Settlement result', 'Count', 'Amount'], (a.sweep || []).map((r) => [r.result, r.n, rs(r.rs)])));
  lines.push('', mdTable(['Custodian', 'Form', 'Date', 'Branch', 'Amount'], (a.released || []).map((r) => [r.custodian_key, r.source_form_id, cleanStr(r.entry_date).slice(0, 10), r.for_branch, rs(r.amount_rs)])));
  const before = rep.before || {};
  lines.push('', mdTable(['Sheet outbox (before)', 'Count', 'Amount'], (before.outbox || []).map((r) => [r.sync_status, r.n, rs(r.rs)])));
  lines.push('', mdTable(['Forms pending (before)', 'Count', 'Amount'], (before.pendingForms || []).map((r) => [r.settlement_status, r.n, rs(r.rs)])));
  const pf = rep.proofFallbackPlan || {};
  lines.push('', `Proof-missing rows the old Sheet script refused: ${pf.candidates || 0} (${rs(pf.totalRs)}) — ${pf.mode === 'LIVE' ? 'appended' : 'planned, appended only after COMMIT'}${pf.error ? ` · ${pf.error}` : ''}`);
  lines.push('', '## 4. Discrepancy rows');
  const w = a.watch || {};
  const wl = (k, label) => {
    const x = w[k] || {};
    const f = x.form || {};
    const led = (x.ledger || []).map((l) => `${l.custodian_key} ${l.direction} ${rs(l.amount_rs)} (${l.source}${l.sheet_row ? `, Sheet row ${l.sheet_row}` : ''})`).join('; ');
    return [label, f.form_id || WATCH_FORMS_V12163[k], f.branch || '', rs(f.amount_rs), cleanStr(f.remarks).replace(/\[HK[^\]]*\]/, '').slice(0, 80), x.sweep || '—', led || '—'];
  };
  lines.push(mdTable(['Row', 'Form', 'Branch', 'Amount', 'Portal note', 'Result', 'Custodian ledger'],
    [wl('R13', 'R13'), wl('R14', 'R14'), wl('R15', 'R15 (Ankit vs Anand)'), wl('JHOTWARA_DUP_CHECK', 'Jhotwara ₹8,680'), wl('LOHEGAON_ZERO', 'Lohegaon ₹0')]));
  const r11 = a.r11 || {};
  lines.push('', '**R11 — Smarti Shriwas (Kota Station Road)**');
  lines.push(mdTable(['Enrolment', 'Status', 'Booked', 'Paid', 'Due (screens)'],
    (r11.view || []).map((v) => { const ad = (r11.admissions || []).find((x) => x.enrollment_id === v.enrollment_id) || {}; return [v.enrollment_id, v.status, rs(ad.gross_booked_fee), rs(v.canonical_fees_paid), rs(v.canonical_balance_due)]; })));
  lines.push('', `Fee receipts in PostgreSQL: ${(r11.receipts || []).map((x) => `${x.receipt_no} ${rs(x.amount)} ${x.audit_status}`).join('; ') || '—'}`);
  lines.push('', '## 5. 8–12 Dec empty-value corrections');
  lines.push(mdTable(['Route', 'Count'], (a.c47 || []).map((r) => [r.route === 'AUTO' ? 'Auto-closed (zero impact)' : (r.route === 'SHANKAR' ? 'Shankar (Accounts)' : 'Monika (Operations)'), r.n])));
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Self-audit
// ---------------------------------------------------------------------------
async function runSelfAuditV12163(pool, opts = {}) {
  const kind = opts.kind || 'SELF_AUDIT_MANUAL';
  const checks = [];
  const add = (key, label, value, ok, detail) => checks.push({ key, label, value, ok: Boolean(ok), detail: detail || '' });
  const q1 = async (sql, p) => { try { return (await pool.query(sql.replace(/^\s*(SELECT|WITH)\b/i, '$1 /* samyak:heavy-read */'), p || [])).rows[0] || {}; } catch (e) { return { __error: e.message }; } };
  const fr = await q1(`SELECT EXTRACT(EPOCH FROM (NOW() - MAX(created_at)))::int AS age_s FROM samyak_submitted_forms_v751`);
  add('FRESH_FORMS', 'Newest submitted form', `${Math.round(num(fr.age_s) / 60)} min ago`, !fr.__error && num(fr.age_s) < 6 * 3600, fr.__error);
  const ob = await q1(`SELECT COUNT(*)::int AS n, COALESCE(SUM(amount_rs), 0)::numeric AS rs, MIN(created_at) AS oldest FROM samyak_sheets_sync_outbox_v800
                        WHERE UPPER(COALESCE(sync_status, '')) IN ('RETRY_BACKOFF', 'PENDING', 'PENDING_SHEET_ROW_CONFIRM', 'QUEUED') AND created_at < NOW() - INTERVAL '2 hours'`);
  add('OUTBOX', 'Sheet copies waiting over 2 hours', `${num(ob.n)} (${rs(ob.rs)})`, num(ob.n) === 0, ob.__error);
  const mm = await q1(`SELECT COUNT(*)::int AS n FROM samyak_submitted_forms_v751 f JOIN samyak_sheets_sync_outbox_v800 o ON o.form_id = f.form_id
                        WHERE UPPER(o.sync_status) = 'SYNCED' AND COALESCE(o.sheet_row, 0) > 0 AND UPPER(COALESCE(f.settlement_status, '')) = 'PENDING_SHEET_SYNC'`);
  add('STATUS_MISMATCH', 'Forms shown pending although already in the Sheet', num(mm.n), num(mm.n) === 0, mm.__error);
  const schema = await q1(`SELECT to_regclass('public.custodian_ledger_v12163') IS NOT NULL AS ledger,
      EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'branches' AND column_name = 'ownership_type') AS bm`);
  if (schema.ledger) {
    const un = await q1(`SELECT COUNT(*)::int AS n, COALESCE(SUM(f.amount_rs), 0)::numeric AS rs FROM samyak_submitted_forms_v751 f
        JOIN mumbai_hisab_custodians_v37 c ON LOWER(c.custodian_key) = LOWER(split_part(btrim(regexp_replace(COALESCE(substring(f.remarks FROM 'To/Channel:\\s*([^|\\[]+)'), ''), '\\s*\\(.*$', '')), ' ', 1))
       WHERE f.form_id ~ '^(PSET|CSET)-' AND COALESCE(f.amount_rs, 0) > 0 AND UPPER(COALESCE(f.settlement_status, '')) !~ '(VOID|QUARANTIN|DUPLICATE|REJECT|CANCEL|DELETED)'
         AND NOT EXISTS (SELECT 1 FROM custodian_ledger_v12163 l WHERE l.source_form_id = f.form_id)`);
    add('UNCREDITED', 'Branch → custodian settlements not credited', `${num(un.n)} (${rs(un.rs)})`, num(un.n) === 0, un.__error);
  } else add('UNCREDITED', 'Branch → custodian settlements not credited', 'release data step not applied yet', true);
  await branchMaster.whenLoadedV12163(4000);
  const snap = branchMaster.snapshotV12163({ full: true }) || {};
  add('BRANCH_MASTER', 'Branch Master', `${branchMaster.brandOwnedCountV12163()} Brand-Owned + FOCO active · ${(branchMaster.LIVE_V12163.unclassified || []).length} rows not classified`,
    branchMaster.brandOwnedCountV12163() > 0 && schema.bm, schema.bm ? '' : 'release data step not applied yet');
  if (schema.bm) {
    const hubDiff = await q1(`SELECT COUNT(*)::int AS n FROM samyak_brand_owned_hubs_v12140 h WHERE h.is_active AND NOT EXISTS (
        SELECT 1 FROM branches b WHERE LOWER(COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name)) = LOWER(h.branch_name)
           AND b.ownership_type IN ('BRAND_OWNED', 'FOCO') AND b.status = 'ACTIVE')`);
    add('HUBS_VS_MASTER', 'Benchmark hub list differs from Branch Master', num(hubDiff.n), num(hubDiff.n) === 0, hubDiff.__error);
  }
  const zt = await q1(`SELECT COUNT(*)::int AS n FROM samyak_v1213_tasks WHERE status = 'OPEN' AND due_date ~ '^\\d{4}-\\d{2}-\\d{2}'
                        AND left(due_date, 10)::date < CURRENT_DATE - 7 AND updated_at < NOW() - INTERVAL '7 days'`);
  add('ZOMBIE_TASKS', 'Open tasks overdue 7+ days and untouched', num(zt.n), num(zt.n) === 0, zt.__error);
  const st = await q1(`SELECT COUNT(*)::int AS n FROM mumbai_dept_issues_v770 WHERE status = 'PENDING_DEPT_APPROVAL' AND created_at < NOW() - INTERVAL '7 days'`);
  add('STALE_APPROVALS', 'Approvals waiting more than 7 days', num(st.n), num(st.n) === 0, st.__error);
  let parity = null;
  try { parity = await canonicalMetrics.computeCrossScreenParityV12163(pool, opts.deps || {}); } catch (e) { parity = { ok: false, error: e.message, rows: [] }; }
  for (const r of (parity && parity.rows) || []) {
    if (r.diffRs == null) continue;
    add(`PARITY:${r.screen}:${r.metric}`, `${r.screen} — ${r.metric}`, `${rs(r.screenRs)} vs ${rs(r.canonicalRs)}`, Math.abs(num(r.diffRs)) <= 1, r.diffRs ? `difference ${rs(r.diffRs)}` : '');
  }
  const bad = checks.filter((c) => !c.ok);
  const status = bad.length ? 'ATTENTION' : 'ALL_CLEAR';
  const title = `${kind === 'SELF_AUDIT_AM' ? 'Morning' : (kind === 'SELF_AUDIT_PM' ? 'Evening' : 'On-demand')} self-audit — ${status === 'ALL_CLEAR' ? 'all clear' : `${bad.length} to look at`}`;
  const md = [`# ${title}`, '', `Run: ${istNow()}`, '', mdTable(['', 'Check', 'Result', 'Note'], checks.map((c) => [c.ok ? '✅' : '⚠️', c.label, c.value, c.detail]))].join('\n');
  return { ok: true, kind, status, title, checks, markdown: md, canonical: parity && parity.canonical ? { brandOwnedGrossRs: parity.canonical.brandOwned.grossRs, networkDuesRs: parity.canonical.network.duesRs } : null };
}

async function saveReportV12163(pool, rep, opts = {}) {
  try {
    const r = await pool.query(`INSERT INTO portal_release_audit_reports (release_tag, kind, status, title, summary_json, markdown, created_by)
        VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7) ON CONFLICT DO NOTHING RETURNING report_id`,
    [VER_V12163, rep.kind, rep.status, rep.title, JSON.stringify(opts.summary || {}), rep.markdown, cleanLow(opts.actor) || 'system']);
    return r.rows[0] ? r.rows[0].report_id : null;
  } catch (_e) { return null; }
}

async function emailCmdV12163(pool, reportId, subject, text) {
  let sent = { sent: false, gateway: '' };
  try { sent = await require('./samyak_v12138_direct_google_mail_helper').sendViaResendOrSendGridV12138({ toList: [branchMaster.cmdEmailV12163()], subject, textBody: text }); } catch (_e) {}
  const note = sent.sent ? `sent via ${sent.gateway}` : 'not sent: no mail service key is configured (RESEND_API_KEY, ZOHO_SMTP_USER + ZOHO_SMTP_PASS, or SENDGRID_API_KEY)';
  if (reportId) await pool.query(`UPDATE portal_release_audit_reports SET emailed_at = CASE WHEN $2 THEN NOW() ELSE NULL END, email_note = $3 WHERE report_id = $1`, [reportId, sent.sent, note]).catch(() => {});
  return { sent: Boolean(sent.sent), note };
}

function startV12163SelfAuditScheduler(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  if (process.env.DISABLE_BG_WORKERS === '1' || process.env.SAMYAK_V12163_SELF_AUDIT === '0') return null;
  const ran = new Set();
  const t = setInterval(async () => {
    try {
      const ist = new Date(Date.now() + 19800000);
      const h = ist.getUTCHours(); const m = ist.getUTCMinutes();
      const kind = h === 9 && m < 15 ? 'SELF_AUDIT_AM' : (h === 20 && m < 15 ? 'SELF_AUDIT_PM' : '');
      if (!kind) return;
      const slot = `${ist.toISOString().slice(0, 10)}:${kind}`;
      if (ran.has(slot)) return;
      if (typeof deps.isLeader === 'function' && !(await deps.isLeader().catch(() => false))) return;
      const pool = getPool();
      if (!pool || typeof pool.connect !== 'function') return;
      const c = await pool.connect();
      try {
        const lk = await c.query(`SELECT pg_try_advisory_lock($1) AS ok`, [AUDIT_LOCK_KEY_V12163]);
        if (!lk.rows[0].ok) return;
        try {
          ran.add(slot);
          const exists = await c.query(`SELECT 1 FROM portal_release_audit_reports WHERE kind = $1 AND (created_at AT TIME ZONE 'Asia/Kolkata')::date = (NOW() AT TIME ZONE 'Asia/Kolkata')::date`, [kind]).catch(() => ({ rows: [] }));
          if (exists.rows.length) return;
          const rep = await runSelfAuditV12163(pool, { kind, deps });
          const id = await saveReportV12163(pool, rep, { summary: { checks: rep.checks } });
          if (rep.status === 'ATTENTION') await emailCmdV12163(pool, id, `Samyak Portal self-audit: ${rep.title}`, rep.markdown);
          console.log('[V12163_SELF_AUDIT]', kind, rep.status, id);
        } finally { await c.query(`SELECT pg_advisory_unlock($1)`, [AUDIT_LOCK_KEY_V12163]).catch(() => {}); }
      } finally { c.release(); }
    } catch (e) { console.error('[V12163_SELF_AUDIT_ERR]', e && e.message); }
  }, 60 * 1000);
  if (t.unref) t.unref();
  return t;
}

// ---------------------------------------------------------------------------
// Routes + boot
// ---------------------------------------------------------------------------
function mountV12163Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const identity = (req) => branchMaster.identityV12163(req, deps.samyakV700);
  branchMaster.mountV12163BranchMasterRoutes(app, deps);
  custodianLedger.mountV12163CustodianRoutes(app, Object.assign({}, deps, {
    identity: (req) => {
      const id = identity(req);
      if (!id) return null;
      return Object.assign(id, { custodianKey: '' });
    }
  }));
  approvalsHub.mountV12163ApprovalsHubRoutes(app, deps);
  canonicalMetrics.mountV12163CanonicalMetricsRoutes(app, deps);
  batches.mountV12163BatchRoutes(app, deps);

  const adminOnly = (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identity(req);
    if (!id) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' }); return null; }
    if (!(id.isCmd || id.isSubAdmin)) { res.status(403).json({ ok: false, code: 'CMD_ADMIN_ONLY_V12163', error: 'For CMD and Admins.' }); return null; }
    return id;
  };
  const runAudit = async (req, res) => {
    const id = adminOnly(req, res); if (!id) return;
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const rep = await runSelfAuditV12163(pool, { kind: 'SELF_AUDIT_MANUAL', deps });
    const reportId = await saveReportV12163(pool, rep, { actor: id.email, summary: { checks: rep.checks } });
    const mail = rep.status === 'ATTENTION' ? await emailCmdV12163(pool, reportId, `Samyak Portal self-audit: ${rep.title}`, rep.markdown) : { sent: false, note: 'all clear — no e-mail needed' };
    return res.json(Object.assign({ reportId, email: mail }, rep));
  };
  app.get('/api/v12163/admin/self-audit', runAudit);
  app.post('/api/v12163/admin/self-audit', runAudit);

  app.get('/api/v12163/reports', async (req, res) => {
    const id = adminOnly(req, res); if (!id) return;
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const r = await pool.query(`SELECT report_id, release_tag, kind, status, title, created_at, emailed_at, email_note FROM portal_release_audit_reports ORDER BY created_at DESC LIMIT 200`)
      .catch(() => ({ rows: [] }));
    return res.json({ ok: true, reports: r.rows, canReconcile: Boolean(id.isCmd) });
  });
  app.get('/api/v12163/reports/:id', async (req, res) => {
    const id = adminOnly(req, res); if (!id) return;
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const r = await pool.query(`SELECT * FROM portal_release_audit_reports WHERE report_id = $1`, [num(req.params.id)]).catch(() => ({ rows: [] }));
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'Report not found.' });
    return res.json({ ok: true, report: r.rows[0] });
  });

  app.post('/api/v12163/admin/custodians/sheet-reconcile', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identity(req);
    if (!id) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    if (!id.isCmd) return res.status(403).json({ ok: false, code: 'CMD_ONLY_V12163', error: 'Only CMD can run the cash reconcile.' });
    const pool = getPool();
    if (!pool || typeof pool.connect !== 'function') return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const rep = await runSheetReconcileV12163(pool, { actor: id.email });
    let reportId = null;
    if (rep.kind === 'SHEET_COMPARE') return res.json(rep); // v12.1.64: read-only compare after the cutover
    if (rep.ok) reportId = await saveReportV12163(pool, { kind: 'SELF_AUDIT_MANUAL', status: rep.ledgerLive ? 'ALL_CLEAR' : 'ATTENTION', title: rep.ledgerLive ? 'Cash cards switched to the live ledger' : 'Cash reconcile: not switched yet', markdown: rep.markdown }, { actor: id.email, summary: { recon: rep.recon } }).catch(() => null);
    return res.status(rep.ok ? 200 : 409).json(Object.assign({ reportId }, rep));
  });

  const LAST = { report: null };
  app.post('/api/v12163/admin/release/run', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identity(req);
    if (!id) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    if (!id.isCmd) return res.status(403).json({ ok: false, code: 'CMD_ONLY_V12163', error: 'Only CMD can run the release data step.' });
    const b = req.body || {};
    const mode = cleanStr(b.mode).toUpperCase() === 'APPLY' ? 'APPLY' : 'DRY_RUN';
    if (mode === 'APPLY' && cleanStr(b.confirm) !== 'COMMIT') return res.status(400).json({ ok: false, error: 'Type COMMIT to apply.' });
    const pool = getPool();
    if (!pool || typeof pool.connect !== 'function') return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const rep = await runReleaseV12163(pool, { mode, actor: id.email });
    if (rep.committed) {
      await branchMaster.loadBranchMasterV12163(pool).catch(() => {});
      if (rep.ledgerLive) {
        rep.sheetFallback = await custodianLedger.runProofFallbackV12163(pool, { live: true }).catch((e) => ({ error: e.message }));
      }
    }
    LAST.report = rep;
    const kind = mode === 'APPLY' ? 'RELEASE_LIVE' : 'DRY_RUN';
    let reportId = null;
    if (mode === 'APPLY' && rep.committed) {
      reportId = await saveReportV12163(pool, { kind, status: rep.after && rep.after.liveReady ? 'ALL_CLEAR' : 'ATTENTION', title: `${VER_V12163} release applied`, markdown: rep.markdown }, { actor: id.email });
    }
    rep.email = b.email === false ? { sent: false, note: 'skipped' } : await emailCmdV12163(pool, reportId, `Samyak Portal ${VER_V12163} ${mode === 'APPLY' ? 'release' : 'dry-run'} summary`, rep.markdown);
    return res.json(rep);
  });
  app.get('/api/v12163/admin/release/last', (req, res) => {
    const id = adminOnly(req, res); if (!id) return;
    return res.json({ ok: true, report: LAST.report });
  });
}

function startV12163BootJobs(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const pool = getPool();
  if (pool) branchMaster.startBranchMasterRefreshV12163(pool);
  custodianLedger.startV12163CustodianWorkers(deps);
  startV12163SelfAuditScheduler(deps);
}

module.exports = {
  reconcileWithSheetV12163,
  runSheetReconcileV12163,
  VER_V12163,
  GATE_V12163,
  WATCH_FORMS_V12163,
  readSqlV12163,
  runReleaseV12163,
  releaseMarkdownV12163,
  runSelfAuditV12163,
  saveReportV12163,
  mountV12163Routes,
  startV12163BootJobs
};
