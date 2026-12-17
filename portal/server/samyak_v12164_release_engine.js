'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.64 (Gate 183) — release run + routes
 * ============================================================================
 *  Release run (CMD only; DRY_RUN → ROLLBACK, APPLY after CMD types COMMIT → COMMIT), one short transaction
 *  (lock_timeout 5 s, so it never queues in front of live traffic):
 *    1. migrations/v12164/001 (push log, cutover moment, branch cash limit, royalty overrides, lead sources, SLA log)
 *    2. Custodian cutover at 16-Dec-2026 from the verified Hisab Kitab snapshot (₹0.00 per custodian, card = drawer)
 *    3. Partner Master: "Active 7.5%" centres → slab 7.5, hiring off (CMD rule: hiring only for Active 15%)
 *    4. TKT-2026-1094 (Dhule Sakri): the two duplicate admissions the branch named are cancelled and their receipts
 *       rejected — never deleted; the kept IDs are untouched
 *  COMMIT only when step 2 is ₹0.00 for all six active custodians. Then (outside the transaction): same-instant
 *  cross-screen parity, Flag-Never-Hold sweep (APPLY writes flags), report saved to Audit & Release Reports, e-mail CMD.
 *  The Sheet push of the missing entries is a separate CMD step (POST /api/v12164/admin/hisab/push-missing).
 *  Every /api/v12164/* route: 401 signed out; partner accounts 403 everywhere except nothing (no partner routes here).
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const branchMaster = require('./samyak_v12163_branch_master');
const custodianLedger = require('./samyak_v12163_custodian_ledger');
const cutover = require('./samyak_v12164_custodian_cutover');
const parityGate = require('./samyak_v12164_parity_gate');
const royalty = require('./samyak_v12164_royalty_engine');
const rules = require('./samyak_v12164_rules_engine');

const VER_V12164 = 'v12.1.64';
const MIG_DIR_V12164 = path.join(__dirname, '..', 'migrations', 'v12164');
const RELEASE_LOCK_KEY_V12164 = 912164001;
const DUPLICATE_FIXES_V12164 = Object.freeze([
  Object.freeze({ ticket: 'TKT-2026-1094', duplicate: '2612-22169', keep: '2612-26420' }),
  Object.freeze({ ticket: 'TKT-2026-1094', duplicate: '2612-24916', keep: '2612-27783' })
]);

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function istNow() { return `${new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19)} IST`; }
function rs(n) { return n == null ? '—' : `${Number(n) < 0 ? '−' : ''}₹${Math.abs(Number(n)).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`; }
function readSqlV12164(name) { return fs.readFileSync(path.join(MIG_DIR_V12164, name), 'utf8'); }

/** Cancel a duplicate admission the branch reported (never delete). Both IDs must be the same student + course + branch. */
async function fixDuplicateAdmissionV12164(client, fix, actor) {
  const rows = (await client.query(`SELECT enrollment_id, branch_code, LOWER(TRIM(student_name)) AS s, LOWER(TRIM(course_name)) AS c,
        RIGHT(regexp_replace(COALESCE(mobile_raw, ''), '\\D', '', 'g'), 10) AS m, status FROM admissions WHERE enrollment_id IN ($1, $2)`, [fix.duplicate, fix.keep])).rows;
  const dup = rows.find((r) => r.enrollment_id === fix.duplicate);
  const keep = rows.find((r) => r.enrollment_id === fix.keep);
  if (!dup || !keep) return { ok: false, fix, note: 'one of the two IDs is missing — skipped' };
  if (/CANCEL/i.test(cleanStr(dup.status))) return { ok: true, fix, note: 'already cancelled', changed: false };
  if (dup.branch_code !== keep.branch_code || dup.s !== keep.s || dup.c !== keep.c || dup.m !== keep.m) return { ok: false, fix, note: 'student / course / branch / phone differ — skipped, needs a human check' };
  if (/CANCEL/i.test(cleanStr(keep.status))) return { ok: false, fix, note: 'the ID to keep is cancelled — skipped' };
  await client.query(`UPDATE admissions SET status = 'CANCELLED', updated_at = NOW() WHERE enrollment_id = $1`, [fix.duplicate]);
  const rec = await client.query(`UPDATE fee_receipts SET audit_status = 'REJECTED',
        audit_notes = LEFT(CONCAT_WS(' | ', NULLIF(audit_notes, ''), $2::text), 2000)
      WHERE enrollment_id = $1 AND audit_status <> 'REJECTED' RETURNING receipt_no, amount`,
  [fix.duplicate, `Duplicate admission (${fix.ticket}) — kept ${fix.keep}; ${VER_V12164} release by ${actor}`]);
  await client.query(`INSERT INTO samyak_v12163_audit_flags (flag_key, category, source_table, source_id, branch, amount_rs, why, where_link, how, owner_key, status, resolved_by, resolved_at)
      VALUES ($1, 'DUPLICATE_STUDENT', 'admissions', $2, $3, $4, $5, $6, $7, 'MONIKA+CMD', 'RESOLVED', $8, NOW())
      ON CONFLICT (flag_key) DO UPDATE SET status = 'RESOLVED', resolved_by = EXCLUDED.resolved_by, resolved_at = NOW()`,
  [`DUPLICATE_STUDENT:${[fix.duplicate, fix.keep].sort().join('+')}`, `${fix.duplicate} (kept ${fix.keep})`, dup.branch_code,
    rec.rows.reduce((s, r) => s + num(r.amount), 0), `Branch reported a double admission (${fix.ticket}). Duplicate cancelled, its receipt rejected; nothing deleted.`,
    `#students?q=${encodeURIComponent(fix.keep)}`, 'Done in the release run.', actor]);
  return { ok: true, fix, changed: true, receiptsRejected: rec.rows.map((r) => ({ receiptNo: r.receipt_no, amountRs: num(r.amount) })) };
}

async function runReleaseV12164(pool, opts = {}) {
  const mode = opts.mode === 'APPLY' ? 'APPLY' : 'DRY_RUN';
  const actor = cleanLow(opts.actor) || 'release';
  const rep = { ok: false, version: VER_V12164, mode, startedAtIst: istNow(), actor, committed: false };
  const client = await pool.connect();
  let began = false;
  // APPLY: the schema step (new empty tables, two columns with defaults; idempotent) commits on its own first, so the
  // exclusive table locks last milliseconds — the data step below then takes row locks only.
  if (mode === 'APPLY') {
    const s0 = Date.now();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL lock_timeout = '5s'`);
      await client.query(readSqlV12164('001_custodian_cutover_masters_rules.sql'));
      await client.query('COMMIT');
      rep.schemaMs = Date.now() - s0;
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      client.release();
      rep.error = `Schema step not applied (${cleanStr(e && e.message).slice(0, 200)}). Nothing changed.`;
      rep.markdown = releaseMarkdownV12164(rep);
      return rep;
    }
  }
  const txStart = Date.now();
  try {
    await client.query('BEGIN');
    began = true;
    await client.query(`SET LOCAL lock_timeout = '5s'`);
    await client.query(`SET LOCAL statement_timeout = '120s'`);
    const lk = await client.query(`SELECT pg_try_advisory_xact_lock($1) AS ok`, [RELEASE_LOCK_KEY_V12164]);
    if (!lk.rows[0].ok) throw new Error('Another release run is in progress.');
    if (mode === 'DRY_RUN') await client.query(readSqlV12164('001_custodian_cutover_masters_rules.sql'));
    rep.migration = mode === 'APPLY' ? `schema committed first (${rep.schemaMs} ms)` : 'applied in transaction (rolled back)';
    rep.cutover = await cutover.runCutoverV12164(client, { actor });
    if (!rep.cutover.ok) throw new Error(rep.cutover.error || 'cutover failed');
    rep.partnerMaster = (await client.query(`UPDATE samyak_partner_master_ssot_v12135
        SET royalty_slab_pct = 7.5, hiring_enabled = FALSE, updated_by = $1, updated_at = NOW()
      WHERE current_status ~* '^\\s*active\\s*7\\.5' AND (royalty_slab_pct IS DISTINCT FROM 7.5 OR hiring_enabled IS DISTINCT FROM FALSE)
      RETURNING branch_code, current_status`, [`${VER_V12164} ${actor}`])).rows;
    // CMD 16-Dec-2026: hiring off for the Arpita 50:50 JV centres too (the one Brand-Owned row keeps hiring).
    rep.partnerMasterJvHiringOff = (await client.query(`UPDATE samyak_partner_master_ssot_v12135
        SET hiring_enabled = FALSE, updated_by = $1, updated_at = NOW()
      WHERE current_status ~* '50:50\\s*JV' AND hiring_enabled IS DISTINCT FROM FALSE
      RETURNING branch_code, current_status`, [`${VER_V12164} ${actor}`])).rows;
    rep.partnerMasterToConfirm = (await client.query(`SELECT current_status, COUNT(*)::int AS n FROM samyak_partner_master_ssot_v12135
       WHERE hiring_enabled AND current_status !~* '^\\s*active\\s*15' GROUP BY 1 ORDER BY 1`)).rows;
    rep.duplicates = [];
    for (const fix of DUPLICATE_FIXES_V12164) rep.duplicates.push(await fixDuplicateAdmissionV12164(client, fix, actor));
    if (rep.duplicates.every((d) => d.ok)) {
      await client.query(`UPDATE samyak_v1219_tickets SET status = 'RESOLVED', resolution_note = $2, resolved_at = NOW(), updated_at = NOW()
          WHERE ticket_id = $1 AND status <> 'RESOLVED'`, ['TKT-2026-1094', 'Duplicate IDs 2612-22169 and 2612-24916 cancelled; their receipts rejected. Correct IDs 2612-26420 and 2612-27783 kept as they are.']);
    }
    rep.liveReady = Boolean(rep.cutover.liveReady);
    if (mode === 'APPLY' && rep.liveReady) {
      await client.query('COMMIT');
      rep.committed = true;
    } else {
      await client.query('ROLLBACK');
      if (mode === 'APPLY') rep.error = 'Not applied: at least one custodian is not ₹0.00 against the Sheet. Nothing changed.';
    }
    began = false;
    rep.ok = mode === 'DRY_RUN' || rep.committed;
  } catch (e) {
    rep.error = cleanStr(e && e.message).slice(0, 400);
    if (began) await client.query('ROLLBACK').catch(() => {});
  } finally {
    client.release();
    rep.transactionMs = Date.now() - txStart;
  }
  custodianLedger.resetCachesV12163();
  if (rep.committed) await branchMaster.loadBranchMasterV12163(pool).catch(() => {});
  // Outside the transaction: same-instant parity (fresh snapshot) and the Flag-Never-Hold sweep.
  rep.parity = await parityGate.runSameInstantParityV12164(pool, opts.deps || {}).catch((e) => ({ ok: false, error: e.message }));
  try {
    // A dry-run never writes: reads go through the same write-skipping wrapper the parity snapshot uses.
    const readQ = rep.committed ? pool : parityGate.snapshotPoolV12164(pool);
    const branchCash = await rules.branchCashWithLimitsV12164(readQ).catch(() => []);
    const flags = await rules.collectFlagsV12164(readQ, { branchCash });
    rep.flags = { found: flags.length, byCategory: flags.reduce((m, f) => { m[f.category] = (m[f.category] || 0) + 1; return m; }, {}) };
    if (rep.committed) rep.flags.written = await rules.writeFlagsV12164(pool, flags);
  } catch (e) { rep.flags = { error: cleanStr(e.message).slice(0, 200) }; }
  rep.markdown = releaseMarkdownV12164(rep);
  return rep;
}

function releaseMarkdownV12164(rep) {
  const L = [`# ${VER_V12164} ${rep.mode === 'APPLY' ? 'release' : 'dry-run'} — ${rep.startedAtIst}`, ''];
  L.push(`Database transaction: ${rep.transactionMs != null ? `${(rep.transactionMs / 1000).toFixed(1)} s` : '—'} (waits at most 5 s for a lock, so it never queues in front of live traffic).`, '');
  L.push(rep.committed ? '**Applied (COMMIT).**' : rep.mode === 'DRY_RUN' && rep.ok ? '**Dry-run: everything was rolled back — nothing changed.**' : `**Not applied:** ${rep.error || 'unknown'}`, '');
  const c = rep.cutover || {};
  if (c.rows) {
    L.push(`## Custodian cutover at ${c.cutover} (Sheet read ${c.snapshotReadAt})`, '', '| Custodian | Active | Sheet last row | Sheet balance | Missing entries | Missing (net) | Opening at cutover | Portal balance | Diff | Drawer top | Card = drawer |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const r of c.rows) L.push(`| ${r.key} | ${r.isActive ? 'Yes' : 'No'} | R${r.sheetLastRow || '—'} | ${rs(r.sheetLastBalanceRs)} | ${r.missingCount} | ${rs(r.missingNetRs)} | ${rs(r.targetRs)} | ${rs(r.pgBalanceRs)} | ${rs(r.diffRs)} | ${rs(r.drawerTopRs)} | ${r.drawerDiffRs === 0 ? '✅' : '❌'} |`);
    L.push('', `Sheet history rows imported (read-only): ${c.historyInserted} · portal rows linked to Sheet rows: ${c.links} · cash cards switch to the live ledger: ${c.liveReady ? 'yes' : 'NO'}`, '');
    if ((c.missing || []).length) {
      L.push('### Portal entries not yet in the Sheet (pushed after COMMIT — credits first)', '', '| Custodian | Date | Type | Amount | Branch | Portal ID |', '| --- | --- | --- | --- | --- | --- |');
      for (const m of c.missing) L.push(`| ${m.custodian} | ${m.date} | ${m.direction === 'CREDIT' ? 'Received' : 'Paid out'} | ${rs(m.amountRs)} | ${m.branch || '—'} | ${m.formId} |`);
      L.push('');
    }
  }
  if (rep.partnerMaster) L.push(`## Partner Master`, '', `7.5% category centres corrected (slab 7.5, hiring off): ${rep.partnerMaster.map((p) => p.branch_code).join(', ') || 'none needed'}`,
    `Arpita 50:50 JV centres — hiring switched off (CMD 16-Dec): ${(rep.partnerMasterJvHiringOff || []).map((p) => p.branch_code).join(', ') || 'none needed'}`,
    `Hiring still on outside "Active 15%": ${(rep.partnerMasterToConfirm || []).map((x) => `${x.current_status} ×${x.n}`).join(' · ') || 'none'}`, '');
  if (rep.duplicates) {
    L.push('## Duplicate admissions (TKT-2026-1094, Dhule Sakri)', '');
    for (const d of rep.duplicates) L.push(`- ${d.fix.duplicate} (keep ${d.fix.keep}): ${d.ok ? (d.changed ? `cancelled; receipts rejected ${(d.receiptsRejected || []).map((x) => `${x.receiptNo} ${rs(x.amountRs)}`).join(', ') || 'none'}` : d.note) : d.note}`);
    L.push('');
  }
  L.push('## Same-instant cross-screen check', '', parityGate.parityMarkdownV12164(rep.parity), '');
  const f = rep.flags || {};
  L.push('## Flag-Never-Hold sweep (last 30 days)', '', f.error ? `Could not run: ${f.error}` : `${f.found} flags (${Object.entries(f.byCategory || {}).map(([k, v]) => `${k} ${v}`).join(' · ') || 'none'})${f.written != null ? ` — ${f.written} new written` : ' — dry-run: nothing written'}`);
  return L.join('\n');
}

/** After the cutover the Reconcile button is a read-only compare (never imports, never switches the cards). */
async function compareWithSheetReadOnlyV12164(pool, opts = {}) {
  const rep = { ok: true, version: VER_V12164, kind: 'SHEET_COMPARE', startedAtIst: istNow(), actor: cleanLow(opts.actor), ledgerLive: true };
  const token = await cutover.sheetsReadTokenV12164();
  if (!token) {
    rep.status = 'NOT_CONFIGURED';
    rep.message = 'The portal is the cash master since 16-Dec. A read-only Sheet comparison turns on once a read-only Google sign-in for the Hisab Kitab Sheet is added. Nothing changed.';
    rep.markdown = `# Hisab Kitab compare — ${rep.startedAtIst}\n\n${rep.message}`;
    return rep;
  }
  const keys = cutover.ACTIVE_CUSTODIANS_V12164.slice();
  const f = await custodianLedger.fetchHisabSheetV12163(keys, { token }).catch((e) => ({ ok: false, error: e.message }));
  if (!f.ok) { rep.status = 'SHEET_UNREADABLE'; rep.message = 'The Sheet could not be read just now. Nothing changed.'; rep.markdown = rep.message; return rep; }
  const bal = await custodianLedger.balancesV12163(pool);
  const pending = (await pool.query(`SELECT custodian_key, SUM(CASE WHEN direction = 'CREDIT' THEN amount_rs ELSE -amount_rs END) AS net
      FROM samyak_v12164_hisab_push_log WHERE status <> 'PUSHED' GROUP BY 1`).catch(() => ({ rows: [] }))).rows;
  rep.rows = [];
  for (const key of keys) {
    const tab = Object.keys(f.tabs).find((t) => cleanLow(t) === cleanLow(key) || cleanLow(t).startsWith(cleanLow(key)));
    const values = tab ? f.tabs[tab] : null;
    let sheetRs = null;
    if (Array.isArray(values)) {
      const h = custodianLedger.mapHisabHeaderV12163(values);
      if (h) {
        const g = (r, k) => (h.map[k] == null ? '' : r[h.map[k]]);
        const raw = values.slice(h.headerRow + 1).map((r) => ({ recd: g(r || [], 'received'), spent: g(r || [], 'spent'), balance: g(r || [], 'balance') }));
        sheetRs = cutover.lastRowBalanceV12164(raw);
      }
    }
    const b = bal.find((x) => cleanLow(x.key) === cleanLow(key));
    const p = pending.find((x) => cleanLow(x.custodian_key) === cleanLow(key));
    const expectedSheet = b ? Math.round((b.balanceRs - num(p && p.net)) * 100) / 100 : null;
    rep.rows.push({ key, sheetRs, portalRs: b ? b.balanceRs : null, notYetInSheetRs: num(p && p.net), diffRs: sheetRs == null || expectedSheet == null ? null : Math.round((sheetRs - expectedSheet) * 100) / 100 });
  }
  rep.status = rep.rows.every((r) => r.diffRs === 0) ? 'MATCH' : 'DIFFERENT';
  rep.markdown = [`# Hisab Kitab compare — ${rep.startedAtIst}`, '', rep.status === 'MATCH' ? 'Sheet and portal match for every custodian.' : 'At least one custodian differs — the portal stays the master; Accounts should check the Sheet.', '',
    '| Custodian | Sheet (last row) | Portal | Not yet in Sheet | Diff |', '| --- | --- | --- | --- | --- |',
    ...rep.rows.map((r) => `| ${r.key} | ${rs(r.sheetRs)} | ${rs(r.portalRs)} | ${rs(r.notYetInSheetRs)} | ${rs(r.diffRs)} |`)].join('\n');
  return rep;
}

/** The 35 branch rows with no type: plain suggestions for CMD (never applied automatically). */
async function unclassifiedBranchesV12164(pool) {
  const r = await pool.query(`SELECT b.branch_code, b.branch_name, COALESCE(b.status, '') AS status,
        COUNT(a.enrollment_id)::int AS students,
        COUNT(a.enrollment_id) FILTER (WHERE COALESCE(a.source_tab, '') ~* 'pdf|cert')::int AS cert_imports,
        COALESCE(SUM(GREATEST(a.balance_due, 0)) FILTER (WHERE UPPER(COALESCE(a.status, 'ACTIVE')) !~ '(CANCEL|VOID|DROP|REFUND)'), 0)::bigint AS dues_rs
      FROM branches b LEFT JOIN admissions a ON a.branch_code = b.branch_code
     WHERE (b.ownership_type IS NULL OR TRIM(b.ownership_type) = '') AND COALESCE(b.status, 'ACTIVE') NOT IN ('CLOSED', 'ALIAS_MERGED') -- v12.1.66: cleaned rows are classified
     GROUP BY 1, 2, 3 ORDER BY students DESC, b.branch_code`);
  return r.rows.map((x) => {
    let suggestion = 'HO';
    let why = 'no students — a staff-scope or placeholder row';
    if (x.students > 0 && x.cert_imports === x.students) { suggestion = 'Closed (certificate archive)'; why = 'only old certificate imports'; }
    else if (x.students > 0) { suggestion = 'Brand-Owned, Closed (legacy city code)'; why = `${x.students} old enrolments${num(x.dues_rs) ? `, ${rs(num(x.dues_rs))} dues` : ''} — keeps them out of the live Brand-Owned list`; }
    if (/^(all|i am not sure|i_am_not_sure)$/i.test(x.branch_code) || /not sure/i.test(x.branch_name)) { suggestion = 'Closed (placeholder)'; why = 'placeholder option, not a branch'; }
    return { code: x.branch_code, name: x.branch_name, students: x.students, certImports: x.cert_imports, duesRs: num(x.dues_rs), suggestion, why };
  });
}

function mountV12164Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const identity = (req) => branchMaster.identityV12163(req, deps.samyakV700);
  const gate = (req, res, allow) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identity(req);
    if (!id) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', error: 'Sign in required.' }); return null; }
    if (id.isPartner) { res.status(403).json({ ok: false, code: 'NOT_FOR_PARTNERS', error: 'Not available for partner accounts.' }); return null; }
    if (!allow(id)) { res.status(403).json({ ok: false, code: 'NOT_ALLOWED', error: 'You do not have access to this.' }); return null; }
    return id;
  };
  const cmdOnly = (id) => id.isCmd;
  const admins = (id) => id.isCmd || id.isSubAdmin;
  const money = (id) => id.isCmd || id.isSubAdmin || id.isAccounts;
  const staff = (id) => id.isCmd || id.isSubAdmin || id.isAccounts || id.isAdmin || id.isHr || id.isFranchiseTeam || Boolean(id.role);
  const db = (res) => { const p = getPool(); if (!p || typeof p.query !== 'function') { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; } return p; };

  // Signed-out callers get 401 on every v12.1.64 route, including unknown paths.
  app.use('/api/v12164', (req, res, next) => {
    if (identity(req)) return next();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', error: 'Sign in required.' });
  });

  app.get('/api/v12164/parity', async (req, res) => {
    const id = gate(req, res, money); if (!id) return;
    const pool = db(res); if (!pool) return;
    const r = await parityGate.runSameInstantParityV12164(pool, deps, { month: req.query.month });
    return res.status(r.ok ? 200 : 503).json(Object.assign({ markdown: parityGate.parityMarkdownV12164(r) }, r));
  });

  app.get('/api/v12164/custodians/status', async (req, res) => {
    const id = gate(req, res, money); if (!id) return;
    const pool = db(res); if (!pool) return;
    const s = await pool.query(`SELECT value, updated_at FROM samyak_v12163_settings WHERE key = 'custodian_cutover_v12164'`).catch(() => ({ rows: [] }));
    const push = await pool.query(`SELECT custodian_key, direction, amount_rs, entry_date, for_branch, status, sheet_row, pushed_at, last_error FROM samyak_v12164_hisab_push_log ORDER BY push_id`).catch(() => ({ rows: [] }));
    const bal = await custodianLedger.balancesV12163(pool).catch(() => []);
    return res.json({ ok: true, asOfIst: istNow(), canPush: Boolean(id.isCmd), cutover: s.rows[0] ? JSON.parse(s.rows[0].value) : null, balances: bal.filter((b) => b.isActive), pushLog: push.rows });
  });

  app.post('/api/v12164/admin/release/run', async (req, res) => {
    const id = gate(req, res, cmdOnly); if (!id) return;
    const pool = db(res); if (!pool || typeof pool.connect !== 'function') return;
    const b = req.body || {};
    const mode = cleanStr(b.mode).toUpperCase() === 'APPLY' ? 'APPLY' : 'DRY_RUN';
    if (mode === 'APPLY' && cleanStr(b.confirm) !== 'COMMIT') return res.status(400).json({ ok: false, error: 'Type COMMIT to apply.' });
    const rep = await runReleaseV12164(pool, { mode, actor: id.email, deps });
    const v63 = require('./samyak_v12163_release_engine');
    const allClear = rep.ok && rep.cutover && rep.cutover.liveReady && rep.parity && rep.parity.ok && rep.parity.verdict && rep.parity.verdict.pass;
    const reportId = await v63.saveReportV12163(pool, { kind: mode === 'APPLY' ? 'RELEASE_LIVE' : 'DRY_RUN', status: allClear ? 'ALL_CLEAR' : 'ATTENTION',
      title: `${VER_V12164} ${mode === 'APPLY' ? (rep.committed ? 'release applied' : 'release NOT applied') : 'dry-run'}`, markdown: rep.markdown },
    { actor: id.email, summary: { cutover: rep.cutover && rep.cutover.rows, parity: rep.parity && rep.parity.verdict, flags: rep.flags } });
    rep.reportId = reportId;
    rep.email = b.email === false ? { sent: false, note: 'skipped' } : await v63.emailCmdV12163(pool, reportId, `Samyak Portal ${VER_V12164} ${mode === 'APPLY' ? 'release' : 'dry-run'} summary`, rep.markdown);
    return res.json(rep);
  });

  app.post('/api/v12164/admin/hisab/push-missing', async (req, res) => {
    const id = gate(req, res, cmdOnly); if (!id) return;
    const pool = db(res); if (!pool) return;
    const live = cleanStr((req.body || {}).confirm) === 'PUSH';
    const out = await cutover.pushMissingToSheetV12164(pool, { live });
    if (live) {
      const bal = await custodianLedger.balancesV12163(pool).catch(() => []);
      out.verification = cutover.pushVerificationV12164(out.results, bal);
    }
    return res.json(Object.assign({ ok: !out.error }, out));
  });

  app.get('/api/v12164/masters/review', async (req, res) => {
    const id = gate(req, res, admins); if (!id) return;
    const pool = db(res); if (!pool) return;
    const branches = await unclassifiedBranchesV12164(pool).catch((e) => ({ error: e.message }));
    const aliases = await pool.query(`SELECT pipeline, canonical_source, COUNT(*)::int AS aliases FROM samyak_v12164_lead_source_aliases GROUP BY 1, 2 ORDER BY 1, 2`).catch(() => ({ rows: [] }));
    let courses = null;
    try { const d = require(path.join(__dirname, '..', '..', 'docs', 'reports', 'v12.1.64_course_master_diff.json')); courses = { standardNames: d.gasUnique, matchedExact: d.exact, matchedByAlias: Array.isArray(d.viaAlias) ? d.viaAlias.length : d.viaAlias, unmatched: Array.isArray(d.unmatched) ? d.unmatched.length : d.unmatched, inMasterOnly: d.only399Count }; } catch (_e) { courses = null; }
    return res.json({ ok: true, unclassifiedBranches: branches, leadSources: aliases.rows, courses });
  });

  app.get('/api/v12164/flags', async (req, res) => {
    const id = gate(req, res, money); if (!id) return;
    const pool = db(res); if (!pool) return;
    const cat = cleanStr(req.query.category).toUpperCase();
    const r = await pool.query(`SELECT flag_id, category, source_id, branch, amount_rs, why, where_link, how, owner_key, status, created_at
        FROM samyak_v12163_audit_flags WHERE ($1 = '' OR category = $1) AND status = 'OPEN' ORDER BY created_at DESC LIMIT 300`, [cat]).catch(() => ({ rows: [] }));
    return res.json({ ok: true, asOfIst: istNow(), flags: r.rows });
  });

  app.get('/api/v12164/student-pulse/:enrollmentId', async (req, res) => {
    const id = gate(req, res, staff); if (!id) return;
    const pool = db(res); if (!pool) return;
    const eid = cleanStr(req.params.enrollmentId).toUpperCase().slice(0, 40);
    const s = (await pool.query(`SELECT norm_enrollment_id, branch_name, course_name, canonical_balance_due, latest_receipt_date, admission_date
        FROM v_canonical_student_fee_ledger WHERE norm_enrollment_id = $1 LIMIT 1`, [eid]).catch(() => ({ rows: [] }))).rows[0];
    if (!s) return res.status(404).json({ ok: false, error: 'Student not found.' });
    const a = (await pool.query(`SELECT next_due_date FROM admissions WHERE enrollment_id = $1`, [eid]).catch(() => ({ rows: [] }))).rows[0] || {};
    const due = num(s.canonical_balance_due);
    const nd = a.next_due_date ? new Date(a.next_due_date) : null;
    const overdueDays = due <= 0 ? 0 : nd ? Math.max(0, Math.floor((Date.now() - nd.getTime()) / 86400000)) : null;
    const inBatch = (await pool.query(`SELECT 1 FROM student_batches_v12163 WHERE status <> 'CLOSED' AND students_json::text ILIKE $1 LIMIT 1`, [`%${eid}%`]).catch(() => ({ rows: [] }))).rows.length > 0;
    const pulse = rules.studentPulseV12164({ feedbackAvg5: null, overdueDays, hasBatch: inBatch, attendancePct: null, openTickets: null });
    return res.json({ ok: true, enrollmentId: eid, pulse, note: 'Feedback, attendance and support inputs are not recorded per student yet; the score uses the parts that exist.' });
  });

  app.get('/api/v12164/leads/sla-preview', async (req, res) => {
    const id = gate(req, res, admins); if (!id) return;
    const pool = db(res); if (!pool) return;
    const r = await pool.query(`SELECT lead_id, branch_canon, owner_email, counselor_name, created_at FROM mumbai_leados_leads_v530
       WHERE COALESCE(is_brand_owned, FALSE) AND first_response_at IS NULL AND last_talked_at IS NULL
         AND created_at > NOW() - INTERVAL '3 days' ORDER BY created_at LIMIT 500`).catch(() => ({ rows: [] }));
    const now = Date.now();
    const rows = r.rows.map((x) => ({ leadId: x.lead_id, branch: x.branch_canon, owner: x.owner_email || x.counselor_name, dueBy: new Date(rules.leadSlaDeadlineMsV12164(new Date(x.created_at).getTime())).toISOString() }))
      .filter((x) => Date.parse(x.dueBy) < now);
    return res.json({ ok: true, asOfIst: istNow(), live: process.env.SAMYAK_V12164_LEAD_SLA === 'LIVE', overdue: rows.length, leads: rows.slice(0, 200) });
  });

  royalty.mountV12164RoyaltyRoutes(app, deps);
}

module.exports = {
  VER_V12164,
  DUPLICATE_FIXES_V12164,
  fixDuplicateAdmissionV12164,
  runReleaseV12164,
  releaseMarkdownV12164,
  compareWithSheetReadOnlyV12164,
  unclassifiedBranchesV12164,
  mountV12164Routes
};
