'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.65 (Gate 184) — release run + routes
 * ============================================================================
 *  Release run (CMD only; DRY_RUN → ROLLBACK, APPLY → schema step committed first (short), then the data step
 *  with row locks only, lock_timeout 5 s):
 *    1. migrations/v12165/001 (friction log, staff advances, extra-day flags, staff exits, watchdog runs,
 *       ticket triage lanes + Daytime Blocker, hiring recruiter column)
 *    2. Custodian: Shankar PSET-914892-956 ₹1,000 is already Hisab Kitab row 2259 (verified in the Sheet; the
 *       write timed out after it landed) → push log PUSHED / row 2259; nothing is written to the Sheet again.
 *    3. Gate-1 approved staff swept to DEACTIVATED_IN_DATA by the boot sweep → back to their gate status and ACTIVE in
 *       the shared access table (TKT-2026-1093 Meena Suman + every other stuck approved person; revoked / exited never).
 *    4. Hiring R11: every branch hiring form in the recruitment Sheet's "Forms" tab that is not on the portal yet is
 *       added (insert-only; portal rows are never overwritten; student phone numbers are not copied).
 *    5. HR R16: Date of Birth from "Employee Data-2026" (Master data) → Samyak Pulse, matched by employee code; blank
 *       DOB keeps the existing one; only the DOB changes (stored hashed, as Pulse always does).
 *    6. Pulse constitution payroll switched on for slips generated from now on (published slips never change).
 *    7. Tickets: TKT-2026-1029 (Sanganer forms in Anand / Shankar Hisab) resolved once all three are in the Sheet.
 *  Then (outside the transaction): same-instant ₹0 parity (v12.1.64 gate), report saved, CMD e-mail.
 *  Every /api/v12165/* route: 401 signed out (unknown paths too). Partners: 403 on the copilot, approvals, HR, hiring.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const branchMaster = require('./samyak_v12163_branch_master');
const staffAccess = require('./samyak_v12165_staff_access');
const rules = require('./samyak_v12165_rules_engine');

const VER_V12165 = 'v12.1.65';
const MIG_DIR_V12165 = path.join(__dirname, '..', 'migrations', 'v12165');
const RELEASE_LOCK_KEY_V12165 = 912165001;
const SHANKAR_R2259_V12165 = Object.freeze({ formId: 'PSET-914892-956', hkRef: 'HK-261212-5512', custodian: 'Shankar', sheetRow: 2259, amountRs: 1000, sheetBalanceAfterRs: 34806 });
const SANGANER_TICKET_V12165 = Object.freeze({ ticket: 'TKT-2026-1029', formIds: ['PSET-711377-706', 'PSET-914892-956', 'PSET-454693-775'] });
const BLOCKER_NAMED_V12165 = Object.freeze(['MEGHNA', 'MONIKA', 'RAKESH', 'SHANKAR']);
const WATCHDOG_MS_V12165 = 15 * 60 * 1000;
const HIRING_STATUSES_V12165 = Object.freeze(['Open', 'Hired', 'Closed', 'Hold by Operations', 'Hold by Accounts', 'Wrong form', 'Duplicate']);

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function istNow() { return `${new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19)} IST`; }
function rs(n) { return n == null ? '—' : `${Number(n) < 0 ? '−' : ''}₹${Math.abs(Number(n)).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`; }
function readSqlV12165(name) { return fs.readFileSync(path.join(MIG_DIR_V12165, name), 'utf8'); }
function newId(prefix) { return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`; }

// ---------------------------------------------------------------------------
// Pure helpers (Gate 184 tests these)
// ---------------------------------------------------------------------------
/** Sheet "Forms" row → hiring ticket (no student names / phones). */
function hiringTicketFromSheetRowV12165(r) {
  const row = Number(r && r.sheetRow);
  const branch = cleanStr(r && r.branch);
  const role = cleanStr(r && r.course).replace(/\s+/g, ' ').slice(0, 160);
  if (!(row > 1) || branch.length < 3 || role.length < 2) return null;
  if (!(Number(r.raisedMs) > 0)) return null; // never stamp an old form "now" (it would count in the 12-month retention window)
  const rawStatus = cleanStr(r.status);
  const status = HIRING_STATUSES_V12165.find((s) => s.toLowerCase() === rawStatus.toLowerCase()) || (/no more need/i.test(rawStatus) ? 'Closed' : (rawStatus ? 'Closed' : 'Open'));
  const raisedMs = Number(r.raisedMs);
  const closedMs = Number(r.closedMs);
  const hiredName = cleanStr(r.hiredName).replace(/[^A-Za-z .'-]/g, '').slice(0, 80);
  return {
    ticket_id: `F-${row}`, source: 'SHEET_FORMS_V12165', branch_name: branch.slice(0, 160), role_title: role,
    status, urgency: cleanStr(r.urgency).slice(0, 40), hiring_mode: cleanStr(r.facultyType).slice(0, 60),
    raised_by: cleanStr(r.raisedBy).slice(0, 80), raised_at: Number.isFinite(raisedMs) && raisedMs > 0 ? new Date(raisedMs).toISOString() : null,
    closed_at: ['Hired', 'Closed', 'Wrong form', 'Duplicate'].includes(status) && Number.isFinite(closedMs) && closedMs > 0 ? new Date(closedMs).toISOString() : null,
    hired_candidate_name: status === 'Hired' && hiredName ? hiredName : null,
    recruiter_name: cleanStr(r.recruiter).slice(0, 60) || null,
    notes: `From the recruitment Sheet (Forms row ${row})`
  };
}

/** Per-recruiter daily performance (Hiring R12). tickets: [{ recruiter_name, status, raised_at, closed_at }] */
function hiringPerformanceV12165(tickets, fromYmd, toYmd) {
  const day = (v) => (v ? new Date(new Date(v).getTime() + 19800000).toISOString().slice(0, 10) : '');
  const out = new Map();
  const dates = [];
  for (let t = Date.parse(`${fromYmd}T00:00:00Z`); t <= Date.parse(`${toYmd}T00:00:00Z`); t += 86400000) dates.push(new Date(t).toISOString().slice(0, 10));
  for (const tk of tickets || []) {
    const who = cleanStr(tk.recruiter_name);
    if (!who || /^(wrong form|duplicate)$/i.test(cleanStr(tk.status))) continue;
    if (/^[A-Z]{2}(-[A-Z]{2})+$/.test(who)) continue; // v12.1.67: region codes (MP-UP, MP-MH) are not people
    const raised = day(tk.raised_at); const closed = day(tk.closed_at);
    for (const d of dates) {
      const openThatDay = raised && raised <= d && (!closed || closed >= d);
      if (!openThatDay) continue;
      const k = `${d}|${who}`;
      if (!out.has(k)) out.set(k, { date: d, teamMember: who, assignedOpen: 0, hired: 0, closed: 0 });
      const o = out.get(k);
      o.assignedOpen += 1;
      if (closed === d && /^hired$/i.test(cleanStr(tk.status))) o.hired += 1;
      else if (closed === d && /^closed$/i.test(cleanStr(tk.status))) o.closed += 1;
    }
  }
  return Array.from(out.values()).map((o) => Object.assign(o, { performancePct: o.assignedOpen ? Math.round(((o.hired + o.closed) / o.assignedOpen) * 1000) / 10 : 0 }))
    .sort((a, b) => (a.date === b.date ? a.teamMember.localeCompare(b.teamMember) : b.date.localeCompare(a.date)));
}

/** HR R16 plan: rows [{ employeeCode, dob }] vs Pulse employees [{ employee_code, dob_hash }]. */
function dobSyncPlanV12165(sheetRows, employees, pulse) {
  const byCode = new Map();
  for (const r of sheetRows || []) {
    const code = cleanStr(r.employeeCode).toUpperCase();
    if (!/^SMYK\d{3,}$/.test(code)) continue;
    byCode.set(code, r.dob);
  }
  const plan = { update: [], unchanged: 0, blankKept: 0, notInSheet: 0, invalid: 0 };
  for (const e of employees || []) {
    const code = cleanStr(e.employee_code).toUpperCase();
    if (!byCode.has(code)) { plan.notInSheet += 1; continue; }
    const raw = byCode.get(code);
    if (raw == null || cleanStr(raw) === '') { plan.blankKept += 1; continue; }
    const ymd = pulse.normalizeDobV12145(typeof raw === 'number' ? raw : (/^\d{4,6}(\.\d+)?$/.test(cleanStr(raw)) ? Number(raw) : raw));
    if (!ymd) { plan.invalid += 1; continue; }
    if (e.dob_hash && pulse.verifySecretV12145(ymd, e.dob_hash)) { plan.unchanged += 1; continue; }
    plan.update.push({ employeeCode: code, ymd, hadDob: Boolean(e.dob_hash), registered: Boolean(e.registered_at) });
  }
  return plan;
}

/** Who may press 🚨 Daytime Blocker. */
function canEscalateBlockerV12165(v) { return Boolean(v && (v.isCmd || BLOCKER_NAMED_V12165.includes(cleanStr(v.named).toUpperCase()))); }

/** Mic button → role-scoped Bolna practice desks. */
function voiceDesksForV12165(v, practiceDesks) {
  if (!v || v.isPartner) return { visible: false, desks: [] };
  const desks = Array.isArray(practiceDesks) ? practiceDesks : [];
  return { visible: desks.length > 0, desks };
}

// ---------------------------------------------------------------------------
// Release run
// ---------------------------------------------------------------------------
async function runReleaseV12165(pool, opts = {}) {
  const mode = opts.mode === 'APPLY' ? 'APPLY' : 'DRY_RUN';
  const actor = cleanLow(opts.actor) || 'release';
  const rep = { ok: false, version: VER_V12165, mode, startedAtIst: istNow(), actor, committed: false };
  const client = await pool.connect();
  let began = false;
  if (mode === 'APPLY') {
    const s0 = Date.now();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL lock_timeout = '5s'`);
      await client.query(readSqlV12165('001_staff_access_triage_friction_hrms.sql'));
      await client.query('COMMIT');
      rep.schemaMs = Date.now() - s0;
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      client.release();
      rep.error = `Schema step not applied (${cleanStr(e && e.message).slice(0, 200)}). Nothing changed.`;
      rep.markdown = releaseMarkdownV12165(rep);
      return rep;
    }
  }
  // Heavy work outside the transaction (locks stay short): Sheet rows → tickets, DOB hashes (scrypt).
  const pulse = require('./samyak_v12145_pulse_hrms_engine');
  const hiringPrepared = Array.isArray(opts.hiringRows) ? opts.hiringRows.map(hiringTicketFromSheetRowV12165) : null;
  let dobPrepared = null;
  if (Array.isArray(opts.dobRows)) {
    try {
      const emps = (await client.query(`SELECT employee_code, dob_hash, registered_at FROM pulse_employees`)).rows;
      const plan = dobSyncPlanV12165(opts.dobRows, emps, pulse);
      dobPrepared = { emps: emps.length, plan, updates: plan.update.map((u) => ({ code: u.employeeCode, old: emps.find((e) => e.employee_code === u.employeeCode).dob_hash || null, hash: pulse.hashSecretV12145(u.ymd) })) };
    } catch (e) { dobPrepared = { error: cleanStr(e.message) }; }
  }
  const txStart = Date.now();
  try {
    await client.query('BEGIN');
    began = true;
    await client.query(`SET LOCAL lock_timeout = '5s'`);
    await client.query(`SET LOCAL statement_timeout = '120s'`);
    const lk = await client.query(`SELECT pg_try_advisory_xact_lock($1) AS ok`, [RELEASE_LOCK_KEY_V12165]);
    if (!lk.rows[0].ok) throw new Error('Another release run is in progress.');
    if (mode === 'DRY_RUN') await client.query(readSqlV12165('001_staff_access_triage_friction_hrms.sql'));
    rep.migration = mode === 'APPLY' ? `schema committed first (${rep.schemaMs} ms)` : 'applied in transaction (rolled back)';

    // 2. Shankar R2259
    const s = SHANKAR_R2259_V12165;
    const pushRow = (await client.query(`SELECT push_id, status, sheet_row, amount_rs, custodian_key FROM samyak_v12164_hisab_push_log WHERE source_form_id = $1 FOR UPDATE`, [s.formId])).rows[0];
    if (!pushRow) rep.shankar = { ok: false, note: 'push row not found — skipped' };
    else if (pushRow.status === 'PUSHED') rep.shankar = { ok: true, note: `already PUSHED (row ${pushRow.sheet_row})`, changed: false };
    else if (num(pushRow.amount_rs) !== s.amountRs || pushRow.custodian_key !== s.custodian) rep.shankar = { ok: false, note: 'amount / custodian differ — skipped' };
    else {
      await client.query(`UPDATE samyak_v12164_hisab_push_log SET status = 'PUSHED', sheet_row = $2, sheet_balance_after_rs = $3, pushed_at = COALESCE(pushed_at, NOW()),
            last_error = $4 WHERE push_id = $1`, [pushRow.push_id, s.sheetRow, s.sheetBalanceAfterRs, `${VER_V12165}: already in the Sheet at row ${s.sheetRow} (write timed out after it landed); verified, not re-sent`]);
      const led = await client.query(`UPDATE custodian_ledger_v12163 SET sheet_tab = $2, sheet_row = $3, sheet_pushed_at = COALESCE(sheet_pushed_at, NOW())
            WHERE hk_ref = $1 AND COALESCE(sheet_row, 0) = 0 RETURNING hk_ref`, [s.hkRef, s.custodian, s.sheetRow]);
      rep.shankar = { ok: true, changed: true, ledgerLinked: led.rowCount, note: `push #${pushRow.push_id} → PUSHED, Sheet row ${s.sheetRow}` };
    }
    rep.pushWaiting = (await client.query(`SELECT COUNT(*)::int AS n FROM samyak_v12164_hisab_push_log WHERE status <> 'PUSHED'`)).rows[0].n;

    // 3. Stuck Gate-1 approved staff
    const stuck = (await client.query(`SELECT o.onboarding_id, LOWER(TRIM(o.email)) AS email, o.full_name, o.role_name, o.home_branch, o.approval_status,
          COALESCE((SELECT json_agg(json_build_object('gate', g.gate, 'decision', g.decision)) FROM samyak_onboarding_gates_v12143 g WHERE g.onboarding_id = o.onboarding_id), '[]'::json) AS gates,
          EXISTS (SELECT 1 FROM security_user_revocations r WHERE LOWER(TRIM(r.email)) = LOWER(TRIM(o.email)) AND r.is_active = FALSE) AS revoked,
          EXISTS (SELECT 1 FROM samyak_v12165_staff_exits x WHERE x.email = LOWER(TRIM(o.email)) AND x.reinstated_at IS NULL) AS exited
        FROM samyak_staff_onboarding_v710 o
       WHERE o.approval_status = 'DEACTIVATED_IN_DATA'
         AND EXISTS (SELECT 1 FROM samyak_onboarding_gates_v12143 g WHERE g.onboarding_id = o.onboarding_id AND g.decision = 'APPROVE')
       ORDER BY o.created_at FOR UPDATE OF o`)).rows;
    rep.staffRestored = [];
    rep.staffSkipped = [];
    for (const r of stuck) {
      const verdict = staffAccess.loginAllowedFromApprovalV12165(r);
      if (!verdict.allowed) { rep.staffSkipped.push({ name: r.full_name, onboardingId: r.onboarding_id, why: verdict.reason }); continue; }
      const to = staffAccess.restoredStatusV12165(r.gates);
      await client.query(`UPDATE samyak_staff_onboarding_v710 SET approval_status = $2, updated_at = NOW() WHERE onboarding_id = $1`, [r.onboarding_id, to]);
      await staffAccess.activateGate1StaffV12165(client, r, `${actor} (${VER_V12165} release)`, opts.deps || {}, { inTx: true });
      rep.staffRestored.push({ name: r.full_name, onboardingId: r.onboarding_id, branch: r.home_branch, statusNow: to });
    }

    // 4. Hiring R11 (one set-based insert; portal rows never overwritten)
    rep.hiring = { offered: 0, inserted: 0, alreadyOnPortal: 0, skipped: 0, recruiterFilled: 0 };
    if (!hiringPrepared) rep.hiring.note = 'Recruitment Sheet snapshot not supplied — step skipped.';
    else {
      const ok = hiringPrepared.filter(Boolean);
      rep.hiring.offered = hiringPrepared.length;
      rep.hiring.skipped = hiringPrepared.length - ok.length;
      const ins = await client.query(`INSERT INTO hiring_tickets (ticket_id, source, branch_name, role_title, status, urgency, hiring_mode, raised_by, raised_at, closed_at, hired_candidate_name, recruiter_name, notes)
          SELECT x.ticket_id, x.source, x.branch_name, x.role_title, x.status, x.urgency, x.hiring_mode, x.raised_by, x.raised_at::timestamptz, x.closed_at::timestamptz, x.hired_candidate_name, x.recruiter_name, x.notes
            FROM jsonb_to_recordset($1::jsonb) AS x(ticket_id text, source text, branch_name text, role_title text, status text, urgency text, hiring_mode text, raised_by text, raised_at text, closed_at text, hired_candidate_name text, recruiter_name text, notes text)
          ON CONFLICT (ticket_id) DO NOTHING`, [JSON.stringify(ok)]);
      rep.hiring.inserted = ins.rowCount;
      rep.hiring.alreadyOnPortal = ok.length - ins.rowCount;
      const fill = await client.query(`UPDATE hiring_tickets h SET recruiter_name = x.recruiter_name
            FROM jsonb_to_recordset($1::jsonb) AS x(ticket_id text, recruiter_name text)
           WHERE h.ticket_id = x.ticket_id AND h.recruiter_name IS NULL AND COALESCE(x.recruiter_name, '') <> '' AND h.source IS DISTINCT FROM 'SHEET_FORMS_V12165'`,
      [JSON.stringify(ok.map((t) => ({ ticket_id: t.ticket_id, recruiter_name: t.recruiter_name })))]);
      rep.hiring.recruiterFilled = fill.rowCount;
      rep.hiring.portalTotal = (await client.query(`SELECT COUNT(*)::int AS n FROM hiring_tickets`)).rows[0].n;
    }

    // 5. HR R16 DOB (hashes prepared before BEGIN; a row changed meanwhile is left alone)
    if (!dobPrepared) rep.dob = { note: 'Employee Data-2026 snapshot not supplied — step skipped.' };
    else if (dobPrepared.error) rep.dob = { note: `DOB step skipped (${dobPrepared.error}).` };
    else {
      const u = await client.query(`UPDATE pulse_employees p SET dob_hash = x.hash, updated_at = NOW()
            FROM jsonb_to_recordset($1::jsonb) AS x(code text, old text, hash text)
           WHERE p.employee_code = x.code AND p.dob_hash IS NOT DISTINCT FROM x.old`, [JSON.stringify(dobPrepared.updates)]);
      const plan = dobPrepared.plan;
      rep.dob = { pulseEmployees: dobPrepared.emps, updated: u.rowCount, newlyAdded: plan.update.filter((x) => !x.hadDob).length,
        changed: plan.update.filter((x) => x.hadDob).length, unchanged: plan.unchanged, blankKept: plan.blankKept, notInSheet: plan.notInSheet, invalid: plan.invalid };
    }

    // 6. Settings
    await client.query(`INSERT INTO samyak_v12163_settings (key, value, updated_by, updated_at) VALUES ('pulse_constitution_payroll_v12165', 'ON', $1, NOW())
        ON CONFLICT (key) DO UPDATE SET value = 'ON', updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [`${VER_V12165} ${actor}`]);
    rep.payrollRules = 'Constitution payroll ON for slips generated from now (published slips unchanged).';

    // 7. TKT-2026-1029
    const sg = (await client.query(`SELECT COUNT(*)::int AS n FROM samyak_v12164_hisab_push_log WHERE source_form_id = ANY($1) AND status = 'PUSHED'`, [SANGANER_TICKET_V12165.formIds])).rows[0].n;
    const sgLinked = (await client.query(`SELECT COUNT(*)::int AS n FROM custodian_ledger_v12163 WHERE source_form_id = ANY($1) AND COALESCE(sheet_row, 0) > 0`, [SANGANER_TICKET_V12165.formIds])).rows[0].n;
    rep.ticket1029 = { inSheet: Math.max(sg, sgLinked), of: SANGANER_TICKET_V12165.formIds.length };
    if (rep.ticket1029.inSheet === SANGANER_TICKET_V12165.formIds.length) {
      const t = await client.query(`UPDATE samyak_v1219_tickets SET status = 'RESOLVED', triage_status = 'AUTO_FIXED', resolved_at = NOW(), updated_at = NOW(),
            resolution_note = $2 WHERE ticket_id = $1 AND status NOT IN ('RESOLVED', 'CLOSED') RETURNING ticket_id`,
      [SANGANER_TICKET_V12165.ticket, 'All three Sanganer entries are in Hisab Kitab: PSET-711377-706 (Anand row 2038), PSET-914892-956 (Shankar row 2259), PSET-454693-775 (Shankar row 2261).']);
      rep.ticket1029.resolved = t.rowCount > 0;
    }
    if (rep.staffRestored.some((x) => /meena/i.test(cleanStr(x.name)))) {
      const t = await client.query(`UPDATE samyak_v1219_tickets SET status = 'RESOLVED', triage_status = 'AUTO_FIXED', resolved_at = NOW(), updated_at = NOW(),
            resolution_note = $1 WHERE ticket_id = 'TKT-2026-1093' AND status NOT IN ('RESOLVED', 'CLOSED') RETURNING ticket_id`,
      ['Meena Suman can log in again: Gate-1 approval was being undone by a start-up clean-up; fixed for every approved staff member.']);
      rep.ticket1093Resolved = t.rowCount > 0;
    }

    if (mode === 'APPLY') { await client.query('COMMIT'); rep.committed = true; } else await client.query('ROLLBACK');
    began = false;
    rep.ok = true;
  } catch (e) {
    rep.error = cleanStr(e && e.message).slice(0, 400);
    if (began) await client.query('ROLLBACK').catch(() => {});
  } finally {
    client.release();
    rep.transactionMs = Date.now() - txStart;
  }
  if (rep.committed) { try { await require('./samyak_v12112_speed_hot_cache_engine').bumpPgMutationEpochV12127(pool, '/api/v12165/admin/release/run', actor); } catch (_e) {} }
  try { rep.parity = await require('./samyak_v12164_parity_gate').runSameInstantParityV12164(pool, opts.deps || {}); } catch (e) { rep.parity = { ok: false, error: cleanStr(e.message) }; }
  rep.markdown = releaseMarkdownV12165(rep);
  return rep;
}

function releaseMarkdownV12165(rep) {
  const L = [`# ${VER_V12165} ${rep.mode === 'APPLY' ? 'release' : 'dry-run'} — ${rep.startedAtIst}`, ''];
  L.push(`Database transaction: ${rep.transactionMs != null ? `${(rep.transactionMs / 1000).toFixed(1)} s` : '—'}${rep.schemaMs != null ? ` (schema step ${rep.schemaMs} ms, committed first)` : ''}; waits at most 5 s for a lock.`, '');
  L.push(rep.committed ? '**Applied (COMMIT).**' : rep.mode === 'DRY_RUN' && rep.ok ? '**Dry-run: everything was rolled back — nothing changed.**' : `**Not applied:** ${rep.error || 'unknown'}`, '');
  if (rep.shankar) L.push('## Custodian cash', '', `Shankar PSET-914892-956 ₹1,000 (Sheet row 2259): ${rep.shankar.note}. Entries still waiting for the Sheet: ${rep.pushWaiting}.`, '');
  if (rep.staffRestored) {
    L.push('## Gate-1 approved staff who could not log in', '', `${rep.staffRestored.length} restored${rep.staffSkipped.length ? `, ${rep.staffSkipped.length} left as they are (revoked / exited / rejected)` : ''}.`, '');
    if (rep.staffRestored.length) { L.push('| Staff | Branch | Status now |', '| --- | --- | --- |'); for (const x of rep.staffRestored) L.push(`| ${x.name} | ${x.branch} | ${x.statusNow === 'APPROVED_ACTIVE' ? 'Approved (HR done)' : 'Can log in; HR (Gate-2) still pending'} |`); L.push(''); }
  }
  if (rep.hiring) L.push('## Hiring forms (Hiring R11)', '', rep.hiring.note || `${rep.hiring.offered} Sheet rows read · ${rep.hiring.inserted} added to the portal · ${rep.hiring.alreadyOnPortal} were already there (${rep.hiring.recruiterFilled} got their recruiter) · ${rep.hiring.skipped} blank rows skipped · portal total ${rep.hiring.portalTotal || '—'}.`, '');
  if (rep.dob) L.push('## Date of birth sync (HR R16)', '', rep.dob.note || `${rep.dob.pulseEmployees} Pulse employees · ${rep.dob.updated} updated (${rep.dob.newlyAdded} newly added, ${rep.dob.changed} corrected) · ${rep.dob.unchanged} already right · ${rep.dob.blankKept} blank in the Sheet (kept) · ${rep.dob.notInSheet} not in the Sheet · ${rep.dob.invalid} unreadable dates.`, '');
  if (rep.ticket1029) L.push('## Tickets', '', `TKT-2026-1029 (Sanganer): ${rep.ticket1029.inSheet}/${rep.ticket1029.of} entries in the Sheet${rep.ticket1029.resolved ? ' — resolved' : ''}.${rep.ticket1093Resolved ? ' TKT-2026-1093 (Meena Suman login) — resolved.' : ''}`, '');
  try { L.push('## Same-instant cross-screen check', '', require('./samyak_v12164_parity_gate').parityMarkdownV12164(rep.parity)); } catch (_e) { L.push('## Same-instant cross-screen check', '', rep.parity && rep.parity.ok ? 'PASS' : 'not available'); }
  return L.join('\n');
}

async function saveReportV12165(pool, rep, actor) {
  try {
    const r = await pool.query(`INSERT INTO portal_release_audit_reports (release_tag, kind, status, title, summary_json, markdown, created_by)
        VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7) RETURNING report_id`,
    [VER_V12165, rep.mode === 'APPLY' ? 'RELEASE_LIVE' : 'DRY_RUN', rep.ok && rep.parity && rep.parity.verdict && rep.parity.verdict.pass ? 'ALL_CLEAR' : 'ATTENTION',
      `${VER_V12165} ${rep.mode === 'APPLY' ? (rep.committed ? 'release applied' : 'release NOT applied') : 'dry-run'}`,
      JSON.stringify({ shankar: rep.shankar, staffRestored: (rep.staffRestored || []).length, hiring: rep.hiring, dob: rep.dob, parity: rep.parity && rep.parity.verdict }), rep.markdown, cleanLow(actor) || 'system']);
    return r.rows[0] ? r.rows[0].report_id : null;
  } catch (_e) { return null; }
}

// ---------------------------------------------------------------------------
// Auto-heal watchdog (every 15 min on the active revision; also CMD "Run now")
// ---------------------------------------------------------------------------
function isDaytimeIstV12165(ms) { const d = new Date(Number(ms) + 19800000); const h = d.getUTCHours(); return h >= 10 && h < 20; }
async function runWatchdogV12165(pool, opts = {}) {
  const out = { atIst: istNow(), actor: cleanLow(opts.actor) || 'watchdog', checks: {}, healed: {}, alerts: [] };
  const q = async (sql, p) => { try { return (await pool.query(sql, p || [])).rows; } catch (_e) { return null; } };
  const ob = await q(`SELECT sync_status, COUNT(*)::int AS n, MIN(created_at) AS oldest FROM samyak_sheets_sync_outbox_v800 WHERE sync_status NOT IN ('SYNCED','SKIPPED_SHEET_ECHO','VOID_DUPLICATE') AND sync_status NOT LIKE 'SKIPPED%' GROUP BY 1`);
  out.checks.sheetOutbox = ob || 'unreadable';
  // Nudge: rows waiting in backoff long past their retry time go back to the existing retry worker (never re-sent here).
  if (opts.heal !== false) {
    const n = await q(`UPDATE samyak_sheets_sync_outbox_v800 SET next_retry_at = NOW() WHERE sync_status = 'RETRY_BACKOFF' AND attempts < 8
        AND next_retry_at < NOW() - INTERVAL '1 hour' RETURNING sync_id`);
    out.healed.sheetOutboxNudged = n ? n.length : 0;
    try { await require('./samyak_v12131_hotfix_rollup_kuchaman_targets_engine').drainSheetOutboxV12131(pool); out.healed.accessOutboxDrained = true; } catch (_e) { out.healed.accessOutboxDrained = false; }
    try { out.healed.epoch = await require('./samyak_v12112_speed_hot_cache_engine').checkCrossInstanceEpochV12127(pool); } catch (_e) { out.healed.epoch = 'unavailable'; }
  }
  const hisab = await q(`SELECT status, COUNT(*)::int AS n FROM samyak_v12164_hisab_push_log WHERE status <> 'PUSHED' GROUP BY 1`);
  out.checks.hisabWaiting = hisab || [];
  const leads = await q(`SELECT COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '4 hours')::int AS last4h,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '4 hours' AND COALESCE(primary_source, '') ~* '(whatsapp|website|web|guide)')::int AS waweb4h,
        MAX(created_at) AS latest FROM mumbai_leados_leads_v530`);
  out.checks.leadInflow = leads ? leads[0] : 'unreadable';
  const nowMs = Number(opts.nowMs) || Date.now();
  if (leads && leads[0] && isDaytimeIstV12165(nowMs) && isDaytimeIstV12165(nowMs - 4 * 3600000) && Number(leads[0].waweb4h || 0) === 0) {
    out.alerts.push({ kind: 'LEADS_ZERO_4H', message: 'No WhatsApp or website lead has arrived for 4 daytime hours.' });
    if (opts.heal !== false) {
      const day = new Date(nowMs + 19800000).toISOString().slice(0, 10);
      await q(`INSERT INTO samyak_v1219_tickets (ticket_id, source_surface, category, urgency, branch, title, description, reporter_name, reporter_email, assigned_to_roles, status, sla_due_at, triage_lane, triage_status)
          VALUES ($1, 'watchdog', 'portal', 'urgent_4h', 'Head Office', 'No new WhatsApp / website leads for 4 hours', 'The 15-minute watchdog saw zero WhatsApp and website leads for 4 daytime hours. Check the website form and the WhatsApp inbox.',
                  'Auto-Heal Watchdog', '', ARRAY['CMD']::text[], 'OPEN', NOW() + INTERVAL '4 hours', 'LANE_C_CMD', 'ESCALATED_CMD')
          ON CONFLICT (ticket_id) DO NOTHING`, [`TKT-WD-LEADS-${day}`]);
    }
  }
  // v12.1.66: Franchise R91/R92 — Facebook / WhatsApp Franchise leads must keep arriving directly too.
  const fr = await q(`SELECT COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '4 hours' AND COALESCE(source, '') ~* '(facebook|meta|fb|instagram|whatsapp)')::int AS meta4h,
        MAX(created_at) FILTER (WHERE COALESCE(source, '') ~* '(facebook|meta|fb|instagram|whatsapp)') AS latest FROM franchise_b2b_leads_v854`);
  out.checks.franchiseMetaInflow = fr ? fr[0] : 'unreadable';
  if (fr && fr[0] && isDaytimeIstV12165(nowMs) && isDaytimeIstV12165(nowMs - 4 * 3600000) && Number(fr[0].meta4h || 0) === 0) {
    out.alerts.push({ kind: 'FRANCHISE_META_ZERO_4H', message: 'No Facebook / WhatsApp Franchise lead has arrived for 4 daytime hours.' });
    if (opts.heal !== false) {
      const day = new Date(nowMs + 19800000).toISOString().slice(0, 10);
      await q(`INSERT INTO samyak_v1219_tickets (ticket_id, source_surface, category, urgency, branch, title, description, reporter_name, reporter_email, assigned_to_roles, status, sla_due_at, triage_lane, triage_status)
          VALUES ($1, 'watchdog', 'portal', 'urgent_4h', 'Head Office', 'No new Facebook / WhatsApp Franchise leads for 4 hours', 'The 15-minute watchdog saw zero Facebook / WhatsApp Franchise leads for 4 daytime hours. Check the Meta lead form connection and the Franchise WhatsApp number.',
                  'Auto-Heal Watchdog', '', ARRAY['CMD']::text[], 'OPEN', NOW() + INTERVAL '4 hours', 'LANE_C_CMD', 'ESCALATED_CMD')
          ON CONFLICT (ticket_id) DO NOTHING`, [`TKT-WD-FRMETA-${day}`]);
    }
  }
  // v12.1.66: royalty 10th / 15th governance + guided e-mail outbox (same leader, same 15 minutes).
  try { out.v12166 = await require('./samyak_v12166_release_engine').runGovernanceTickV12166(pool, { nowMs, heal: opts.heal }); } catch (e) { out.v12166 = { error: cleanStr(e && e.message).slice(0, 160) }; }
  out.status = out.alerts.length ? 'ALERT' : 'OK';
  await q(`INSERT INTO samyak_v12165_watchdog_runs (actor, status, summary_json) VALUES ($1, $2, $3::jsonb)`, [out.actor, out.status, JSON.stringify(out)]);
  return out;
}


// ---------------------------------------------------------------------------
// Early guards (mounted before the Kanha and forms routes)
// ---------------------------------------------------------------------------
const KANHA_PATH_RE_V12165 = /^\/api\/(kanha\/chat|v12115\/kanha\/ask)\/?$/i;
/** Ask Kanha is Samyak-team only: partner / Arpita / Mamta accounts get 403 (zero paid features). */
function createKanhaPartnerLockV12165(deps = {}) {
  return function kanhaPartnerLockV12165(req, res, next) {
    if (!KANHA_PATH_RE_V12165.test(String(req.path || ''))) return next();
    const id = branchMaster.identityV12163(req, deps.samyakV700);
    if (id && id.isPartner && !id.isCmd) {
      res.setHeader('Cache-Control', 'no-store');
      return res.status(403).json({ ok: false, code: 'KANHA_PARTNER_FORBIDDEN_V12165', error: 'Ask Kanha is for the Samyak team. Please use Franchise support.' }); // v12.1.75: no HO-internal words for Partners (CMD 18-Dec-2026)
    }
    return next();
  };
}

const KIT_VOUCHER_FORM_RE_V12165 = /(BOOK|KIT|VOUCHER)/i;
/** Book / Study Kit: 100% paid. External exam voucher: ₹0 due. CMD override (with a reason) only. */
function createKitVoucherGuardV12165(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  return async function kitVoucherGuardV12165(req, res, next) {
    if (req.method !== 'POST' || !/^\/api\/v735\/forms\/submit\/?$/i.test(String(req.path || ''))) return next();
    const b = req.body || {};
    const pl = (b.payload && typeof b.payload === 'object') ? b.payload : b;
    const ft = cleanStr(b.formType || b.form_type || pl.formType);
    if (!KIT_VOUCHER_FORM_RE_V12165.test(ft) || pl.sanityDryRun || b.dryRun === true) return next();
    const eid = cleanStr(pl.enrolmentId || pl.enrolId || b.enrolmentId).toUpperCase();
    const pool = getPool();
    if (!eid || !pool) return next();
    const id = branchMaster.identityV12163(req, deps.samyakV700);
    const override = id && id.isCmd && cleanStr(pl.cmdOverrideReason || b.cmdOverrideReason).length >= 5 ? { by: id.email, reason: cleanStr(pl.cmdOverrideReason || b.cmdOverrideReason) } : null;
    let due = null;
    try {
      const r = await pool.query(`SELECT canonical_balance_due FROM v_canonical_student_fee_ledger WHERE norm_enrollment_id = $1 LIMIT 1`, [eid]);
      if (r.rows[0]) due = num(r.rows[0].canonical_balance_due);
    } catch (_e) { return next(); }
    if (due == null) return next();
    const isVoucher = /VOUCHER/i.test(ft);
    const check = isVoucher ? rules.certOrVoucherAllowedV12165({ dueRs: due, kind: 'VOUCHER', cmdOverride: override }) : (due <= 0 || override ? { ok: true } : rules.kitIssueAllowedV12165({ netFeeRs: due, paidRs: 0 }));
    if (check.ok) return next();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ ok: false, code: isVoucher ? 'VOUCHER_DUES_PENDING_V12165' : 'KIT_NEEDS_FULL_PAYMENT_V12165', dueRs: due,
      whatFailed: isVoucher ? `Exam voucher sirf ₹0 baaki hone par — abhi ₹${Math.round(due).toLocaleString('en-IN')} baaki hai.` : `Book / Study Kit poori fee ke baad — abhi ₹${Math.round(due).toLocaleString('en-IN')} baaki hai.`,
      howToFix: 'Pehle baaki fee jama karwaiye (Due Fee form), phir dobara bhejiye. Sirf CMD reason likh kar override kar sakte hain.' });
  };
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountV12165Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const v44 = require('./samyak_v12144_mega_release_engine');
  const viewerOf = (req) => {
    const id = branchMaster.identityV12163(req, deps.samyakV700);
    if (!id) return null;
    let named = '';
    try { const v = v44.resolveViewerV12144(req, deps); named = cleanStr(v && v.named).toUpperCase(); } catch (_e) { named = ''; }
    return Object.assign(id, { named });
  };
  const gate = (req, res, allow, opts = {}) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', error: 'Sign in required.' }); return null; }
    if (v.isPartner && !opts.partnersOk) { res.status(403).json({ ok: false, code: 'NOT_FOR_PARTNERS', error: 'Not available for partner accounts.' }); return null; }
    if (allow && !allow(v)) { res.status(403).json({ ok: false, code: 'NOT_ALLOWED', error: 'You do not have access to this.' }); return null; }
    return v;
  };
  const db = (res) => { const p = getPool(); if (!p || typeof p.query !== 'function') { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; } return p; };
  const cmdOnly = (v) => v.isCmd;
  const admins = (v) => v.isCmd || v.isSubAdmin;
  const hrLead = (v) => v.isCmd || v.named === 'RAKESH';
  const hrOrAdmin = (v) => v.isCmd || v.isSubAdmin || v.named === 'RAKESH';
  const hiringTeam = (v) => v.isCmd || v.isSubAdmin || v.isHr || /hiring|recruit|hr/i.test(v.role);

  // Signed-out callers get 401 on every v12.1.65 route, including unknown paths.
  app.use('/api/v12165', (req, res, next) => {
    if (branchMaster.identityV12163(req, deps.samyakV700)) return next();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', error: 'Sign in required.' });
  });

  // ---- Track 2: live form guidance + 2-strike friction --------------------------------------------------------
  app.post('/api/v12165/validate/:form', (req, res) => {
    const v = gate(req, res, null, { partnersOk: true }); if (!v) return;
    return res.json(rules.validateFormV12165(req.params.form, req.body || {}));
  });
  app.post('/api/v12165/friction', async (req, res) => {
    const v = gate(req, res, null, { partnersOk: true }); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const screen = cleanStr(b.screen).slice(0, 120); const field = cleanStr(b.field).slice(0, 80);
    if (!screen) return res.status(400).json({ ok: false, error: 'screen is required.' });
    await pool.query(`INSERT INTO samyak_v12165_friction_log (screen, form_key, field, message, user_email, branch) VALUES ($1, $2, $3, $4, $5, $6)`,
      [screen, cleanStr(b.formKey).slice(0, 60), field, cleanStr(b.message).slice(0, 300), v.email, cleanStr(b.branch).slice(0, 120)]).catch(() => {});
    const c = (await pool.query(`SELECT COUNT(*)::int AS mine, (SELECT COUNT(*)::int FROM samyak_v12165_friction_log WHERE screen = $1 AND field = $2 AND created_at > NOW() - INTERVAL '7 days') AS everyone
        FROM samyak_v12165_friction_log WHERE screen = $1 AND field = $2 AND LOWER(user_email) = $3 AND created_at > NOW() - INTERVAL '1 day'`, [screen, field, v.email]).catch(() => ({ rows: [{ mine: 1, everyone: 1 }] }))).rows[0];
    const strike = Number(c.mine) >= 2;
    return res.json({ ok: true, strikes: Number(c.mine), showHelp: strike, help: strike ? { title: 'Yahan baar-baar ruk rahe hain?', body: cleanStr(b.message) || 'Is field ko dobara dekhiye.', tip: 'Neeche diye hint ke hisaab se bhariye; phir bhi na ho to “Ticket banayein” dabaiye — team turant dekhegi.' } : null });
  });
  app.get('/api/v12165/friction/top', async (req, res) => {
    const v = gate(req, res, admins); if (!v) return;
    const pool = db(res); if (!pool) return;
    const r = await pool.query(`SELECT screen, field, MAX(message) AS message, COUNT(*)::int AS hits, COUNT(DISTINCT LOWER(user_email))::int AS people, MAX(created_at) AS last_at
        FROM samyak_v12165_friction_log WHERE created_at > NOW() - INTERVAL '14 days' GROUP BY 1, 2 HAVING COUNT(*) >= 2 ORDER BY hits DESC LIMIT 50`).catch(() => ({ rows: [] }));
    return res.json({ ok: true, asOfIst: istNow(), items: r.rows });
  });

  // ---- Track 2: Ask Kanha copilot (read & guide only) ------------------------------------------------------
  app.get('/api/v12165/kanha/scope', (req, res) => {
    const v = gate(req, res, null); if (!v) return;
    return res.json({ ok: true, readOnly: true, canWrite: false, role: v.isCmd ? 'CMD' : (v.isSubAdmin ? 'SUB_ADMIN' : (v.named || 'STAFF')), allBranches: Boolean(v.isCmd || v.isSubAdmin),
      actions: ['navigate', 'openRecord', 'spotlight', 'filter', 'logTicket'], canEscalateBlocker: canEscalateBlockerV12165(v), canTriage: Boolean(v.isCmd || v.isSubAdmin) });
  });
  app.post('/api/v12165/kanha/log-ticket', async (req, res) => {
    const v = gate(req, res, null); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const chat = (Array.isArray(b.chat) ? b.chat : []).slice(-12).map((m) => `${cleanStr(m.who || m.role) === 'user' ? 'Me' : 'Kanha'}: ${cleanStr(m.text).slice(0, 400)}`).join('\n');
    const title = cleanStr(b.title || (Array.isArray(b.chat) && b.chat.find((m) => cleanStr(m.who || m.role) === 'user') || {}).text).slice(0, 120);
    const check = rules.validateFormV12165('TICKET', { title });
    if (!check.ok) return res.status(400).json({ ok: false, error: check.issues[0].message });
    const id = `TKT-K${Date.now().toString(36).toUpperCase()}`;
    await pool.query(`INSERT INTO samyak_v1219_tickets (ticket_id, source_surface, page_url, category, urgency, branch, title, description, reporter_name, reporter_email, assigned_to_roles, status, sla_due_at)
        VALUES ($1, 'ask_kanha', $2, 'portal', 'normal_48h', $3, $4, $5, $6, $7, ARRAY['CMD']::text[], 'OPEN', NOW() + INTERVAL '48 hours')`,
    [id, cleanStr(b.pageUrl).slice(0, 300), cleanStr(b.branch).slice(0, 120) || 'Head Office', title, `Logged from an Ask Kanha chat.\n\n${chat}`.slice(0, 6000), v.name, v.email]);
    return res.json({ ok: true, ticketId: id, message: `Ticket ${id} ban gaya — team 48 ghante mein jawab degi.` });
  });

  // ---- Track 2: Voice AI mic → Bolna practice desks (role-scoped) ------------------------------------------
  app.get('/api/v12165/voice/desks', (req, res) => {
    const v = gate(req, res, null); if (!v) return;
    let desks = [];
    try {
      const v62 = require('./samyak_v12162_release_engine');
      const id = v62.identityV12162(req, deps.samyakV700);
      const roster = (() => { try { return require('./samyak_v854_franchise_meritto_b2b_crm_engine').resolveStrictFiveRosterMemberV12126(v.email); } catch (_e) { return null; } })();
      desks = v62.practiceDesksForV12162(id, roster).map((k) => ({ key: k, persona: v62.PRACTICE_DESKS_V12162[k].persona, label: v62.PRACTICE_DESKS_V12162[k].label }));
    } catch (_e) { desks = []; }
    return res.json(Object.assign({ ok: true, studio: '#/voice_ai/practice' }, voiceDesksForV12165(v, desks)));
  });

  // ---- Track 6: tickets triage + Daytime Blocker ------------------------------------------------------------
  app.post('/api/v12165/tickets/:id/escalate', async (req, res) => {
    const v = gate(req, res, canEscalateBlockerV12165); if (!v) return;
    const pool = db(res); if (!pool) return;
    const note = cleanStr((req.body || {}).note).slice(0, 300);
    const r = await pool.query(`UPDATE samyak_v1219_tickets SET daytime_blocker = TRUE, triage_lane = 'LANE_C_CMD', triage_status = 'ESCALATED_CMD', urgency = 'urgent_4h',
          escalated_by = $2, escalated_at = NOW(), sla_due_at = LEAST(sla_due_at, NOW() + INTERVAL '4 hours'), updated_at = NOW(),
          assigned_to_roles = (SELECT ARRAY(SELECT DISTINCT unnest(assigned_to_roles || ARRAY['CMD']::text[])))
        WHERE ticket_id = $1 AND status NOT IN ('RESOLVED', 'CLOSED') RETURNING ticket_id`, [cleanStr(req.params.id), `${v.email}${note ? ` — ${note}` : ''}`]).catch((e) => ({ rowCount: 0, err: e }));
    if (!r.rowCount) return res.status(r.err ? 409 : 404).json({ ok: false, error: r.err ? 'Ticket triage turns on after this release is applied.' : 'Open ticket not found.' });
    // v12.1.66: CMD Away Mode → the blocker also becomes a 1-tap P0 e-mail to CMD.
    let away = null; try { away = await require('./samyak_v12166_release_engine').onDaytimeBlockerV12166(pool, { ticketId: cleanStr(req.params.id), by: v.email }); } catch (_e) { away = null; }
    return res.json({ ok: true, ticketId: cleanStr(req.params.id), status: away && away.awayMode ? '🚨 Sent to CMD (Away Mode: e-mail queued)' : '🚨 Sent to CMD as a daytime blocker' });
  });
  app.post('/api/v12165/tickets/:id/triage', async (req, res) => {
    const v = gate(req, res, admins); if (!v) return;
    const pool = db(res); if (!pool) return;
    const lane = cleanStr((req.body || {}).lane).toUpperCase(); const st = cleanStr((req.body || {}).status).toUpperCase();
    if (lane && !['LANE_A_GUIDE', 'LANE_B_AUTOFIX', 'LANE_C_CMD'].includes(lane)) return res.status(400).json({ ok: false, error: 'Unknown lane.' });
    if (st && !['OPEN', 'AUTO_GUIDED', 'AUTO_FIXED', 'ESCALATED_CMD'].includes(st)) return res.status(400).json({ ok: false, error: 'Unknown status.' });
    const r = await pool.query(`UPDATE samyak_v1219_tickets SET triage_lane = COALESCE(NULLIF($2, ''), triage_lane), triage_status = COALESCE(NULLIF($3, ''), triage_status), updated_at = NOW()
        WHERE ticket_id = $1 RETURNING ticket_id, triage_lane, triage_status`, [cleanStr(req.params.id), lane, st]).catch(() => ({ rows: [] }));
    if (!r.rows.length) return res.status(404).json({ ok: false, error: 'Ticket not found.' });
    return res.json({ ok: true, ticket: r.rows[0] });
  });

  // ---- Track 5: hiring ---------------------------------------------------------------------------------------
  app.get('/api/v12165/hiring/performance', async (req, res) => {
    const v = gate(req, res, hiringTeam); if (!v) return;
    const pool = db(res); if (!pool) return;
    const to = /^\d{4}-\d{2}-\d{2}$/.test(cleanStr(req.query.to)) ? cleanStr(req.query.to) : new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    const from = /^\d{4}-\d{2}-\d{2}$/.test(cleanStr(req.query.from)) ? cleanStr(req.query.from) : new Date(Date.parse(`${to}T00:00:00Z`) - 13 * 86400000).toISOString().slice(0, 10);
    const r = await pool.query(`SELECT recruiter_name, status, raised_at, closed_at FROM hiring_tickets WHERE recruiter_name IS NOT NULL
        AND raised_at <= ($2::date + 1) AND (closed_at IS NULL OR closed_at >= $1::date)`, [from, to]).catch(() => ({ rows: [] }));
    const rows = hiringPerformanceV12165(r.rows, from, to);
    return res.json({ ok: true, asOfIst: istNow(), from, to, rows });
  });
  app.post('/api/v12165/hiring/:ticketId/joined', async (req, res) => {
    const v = gate(req, res, hiringTeam); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const name = cleanStr(b.candidateName).slice(0, 120); const email = cleanLow(b.email); const mob = cleanStr(b.mobile).replace(/\D/g, '').slice(-10);
    if (name.length < 3) return res.status(400).json({ ok: false, error: 'Candidate ka poora naam likhiye.' });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ ok: false, error: 'Candidate ka Gmail / e-mail likhiye (login isi se hoga).' });
    if (!/^[6-9]\d{9}$/.test(mob)) return res.status(400).json({ ok: false, error: 'Mobile 10 digit ka hona chahiye.' });
    const t = (await pool.query(`SELECT ticket_id, branch_name, role_title, status FROM hiring_tickets WHERE ticket_id = $1`, [cleanStr(req.params.ticketId)]).catch(() => ({ rows: [] }))).rows[0];
    if (!t) return res.status(404).json({ ok: false, error: 'Hiring request not found.' });
    const dup = (await pool.query(`SELECT onboarding_id FROM samyak_staff_onboarding_v710 WHERE LOWER(TRIM(email)) = $1 AND approval_status !~* '^(REJECTED|DEACTIVATED)'`, [email]).catch(() => ({ rows: [] }))).rows[0];
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`UPDATE hiring_tickets SET status = 'Hired', offer_status = 'JOINED', hired_candidate_name = $2, joined_at = COALESCE(joined_at, CURRENT_DATE), closed_at = COALESCE(closed_at, NOW()) WHERE ticket_id = $1`, [t.ticket_id, name]);
      let onboardingId = dup ? dup.onboarding_id : null;
      if (!onboardingId) {
        onboardingId = `ONB-${new Date(Date.now() + 19800000).toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(100000 + Math.random() * 899999)}`;
        const [first, ...rest] = name.split(/\s+/);
        await client.query(`INSERT INTO samyak_staff_onboarding_v710 (onboarding_id, email, canonical_alias, first_name, last_name, full_name, mobile_e164, role_name, employment_type, home_branch, notes, approval_status, submitted_channel)
            VALUES ($1, $2, $3, $4, $5, $3, $6, $7, $8, $9, $10, 'PENDING_HR_APPROVAL', 'HIRING_JOINED_V12165')`,
        [onboardingId, email, name, first, rest.join(' '), `+91${mob}`, /counsel/i.test(t.role_title) ? 'Counselor' : 'Faculty', cleanStr(b.employmentType) || 'Full-Time Salaried', t.branch_name, `Draft from hiring request ${t.ticket_id} (${t.role_title}).`]);
      }
      await client.query('COMMIT');
      return res.json({ ok: true, ticketId: t.ticket_id, onboardingId, draftCreated: !dup, next: 'Gate-1 (Sub-Admins / CMD) gives portal login; Gate-2 (Rakesh / CMD) sets attendance & payroll.' });
    } catch (e) { await client.query('ROLLBACK').catch(() => {}); return res.status(500).json({ ok: false, error: cleanStr(e.message).slice(0, 200) }); } finally { client.release(); }
  });
  app.patch('/api/v12165/hiring/:ticketId/recruiter', async (req, res) => {
    const v = gate(req, res, hiringTeam); if (!v) return;
    const pool = db(res); if (!pool) return;
    const name = cleanStr((req.body || {}).recruiter).slice(0, 60);
    const r = await pool.query(`UPDATE hiring_tickets SET recruiter_name = NULLIF($2, '') WHERE ticket_id = $1 RETURNING ticket_id`, [cleanStr(req.params.ticketId), name]).catch(() => ({ rowCount: 0 }));
    return r.rowCount ? res.json({ ok: true }) : res.status(404).json({ ok: false, error: 'Hiring request not found.' });
  });

  // ---- Track 5: Pulse HRMS -----------------------------------------------------------------------------------
  app.get('/api/v12165/hr/advances', async (req, res) => {
    const v = gate(req, res, null); if (!v) return;
    const pool = db(res); if (!pool) return;
    const all = v.isCmd || ['RAKESH', 'SHANKAR'].includes(v.named);
    const r = await pool.query(`SELECT advance_id, employee_code, staff_name, amount_rs, reason, status, deduct_month, created_at, updated_at FROM samyak_v12165_staff_advances
        WHERE $1 OR LOWER(staff_email) = $2 OR LOWER(created_by) = $2 ORDER BY created_at DESC LIMIT 300`, [all, v.email]).catch(() => ({ rows: [] }));
    return res.json({ ok: true, canDecide: all, items: r.rows });
  });
  app.post('/api/v12165/hr/advances', async (req, res) => {
    const v = gate(req, res, null); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const chk = rules.validateFormV12165('STAFF_ADVANCE', b);
    if (!chk.ok) return res.status(400).json({ ok: false, issues: chk.issues, error: chk.issues[0].message });
    const forOther = (v.isCmd || v.named === 'RAKESH') && cleanLow(b.staffEmail);
    const id = newId('ADV');
    await pool.query(`INSERT INTO samyak_v12165_staff_advances (advance_id, employee_code, staff_email, staff_name, amount_rs, reason, created_by, audit_log)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)`,
    [id, cleanStr(b.employeeCode).toUpperCase(), forOther ? cleanLow(b.staffEmail) : v.email, cleanStr(b.staffName) || v.name, Math.round(Number(b.amountRs) * 100) / 100, cleanStr(b.reason).slice(0, 500), v.email,
      JSON.stringify([{ at: new Date().toISOString(), by: v.email, to: 'PENDING_RAKESH' }])]);
    return res.status(201).json({ ok: true, advanceId: id, status: 'PENDING_RAKESH', next: 'Rakesh (HR) → Shankar (Accounts) → CMD → deducted from the next salary.' });
  });
  app.post('/api/v12165/hr/advances/:id/action', async (req, res) => {
    const v = gate(req, res, null); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const row = (await client.query(`SELECT * FROM samyak_v12165_staff_advances WHERE advance_id = $1 FOR UPDATE`, [cleanStr(req.params.id)])).rows[0];
      if (!row) { await client.query('ROLLBACK'); return res.status(404).json({ ok: false, error: 'Advance not found.' }); }
      if (cleanLow(row.staff_email) === v.email && !v.isCmd) { await client.query('ROLLBACK'); return res.status(403).json({ ok: false, error: 'You cannot approve your own advance.' }); }
      const t = rules.advanceTransitionV12165(row.status, b.action, v);
      if (!t.ok) { await client.query('ROLLBACK'); return res.status(t.http).json({ ok: false, error: t.error }); }
      const note = cleanStr(b.note).slice(0, 300);
      if (t.next === 'REJECTED' && note.length < 5) { await client.query('ROLLBACK'); return res.status(400).json({ ok: false, error: 'Write a short reason (5+ characters).' }); }
      await client.query(`UPDATE samyak_v12165_staff_advances SET status = $2, audit_log = audit_log || $3::jsonb, updated_at = NOW() WHERE advance_id = $1`,
        [row.advance_id, t.next, JSON.stringify([{ at: new Date().toISOString(), by: v.email, from: row.status, to: t.next, note }])]);
      await client.query('COMMIT');
      return res.json({ ok: true, advanceId: row.advance_id, status: t.next });
    } catch (e) { await client.query('ROLLBACK').catch(() => {}); return res.status(500).json({ ok: false, error: cleanStr(e.message).slice(0, 200) }); } finally { client.release(); }
  });
  app.post('/api/v12165/hr/extra-day', async (req, res) => {
    const v = gate(req, res, hrLead); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const code = cleanStr(b.employeeCode).toUpperCase(); const d = cleanStr(b.workDate);
    if (!/^SMYK\d{3,}$/.test(code) || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return res.status(400).json({ ok: false, error: 'Employee code (SMYK…) and date (YYYY-MM-DD) are required.' });
    const on = b.on !== false;
    if (on) await pool.query(`INSERT INTO samyak_v12165_extra_day_flags (employee_code, work_date, flagged_by, note) VALUES ($1, $2, $3, $4) ON CONFLICT (employee_code, work_date) DO UPDATE SET flagged_by = EXCLUDED.flagged_by, note = EXCLUDED.note`, [code, d, v.email, cleanStr(b.note).slice(0, 200)]);
    else await pool.query(`DELETE FROM samyak_v12165_extra_day_flags WHERE employee_code = $1 AND work_date = $2`, [code, d]);
    return res.json({ ok: true, employeeCode: code, workDate: d, paid: on });
  });
  app.get('/api/v12165/settings/festival-holidays', async (req, res) => {
    const v = gate(req, res, null); if (!v) return;
    const pool = db(res); if (!pool) return;
    const r = await pool.query(`SELECT holiday_id, holiday_date, branch, name FROM pulse_holidays WHERE holiday_date >= CURRENT_DATE - 365 ORDER BY holiday_date`).catch(() => ({ rows: [] }));
    return res.json({ ok: true, canEdit: hrOrAdmin(v), paidLeave: 'None — only Sundays are off; festival holidays below are paid.', items: r.rows });
  });
  app.post('/api/v12165/settings/festival-holidays', async (req, res) => {
    const v = gate(req, res, hrOrAdmin); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const d = cleanStr(b.date); const name = cleanStr(b.name).slice(0, 80);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || name.length < 2) return res.status(400).json({ ok: false, error: 'Date (YYYY-MM-DD) and festival name are required.' });
    if (b.remove) { await pool.query(`DELETE FROM pulse_holidays WHERE holiday_date = $1 AND branch = $2`, [d, cleanStr(b.branch)]); return res.json({ ok: true, removed: true }); }
    await pool.query(`INSERT INTO pulse_holidays (holiday_date, branch, name, created_by) VALUES ($1, $2, $3, $4) ON CONFLICT (holiday_date, branch) DO UPDATE SET name = EXCLUDED.name`, [d, cleanStr(b.branch), name, v.email]);
    return res.json({ ok: true, date: d, name });
  });
  app.post('/api/v12165/hr/staff-exit', async (req, res) => {
    const v = gate(req, res, hrOrAdmin); if (!v) return;
    const pool = db(res); if (!pool || typeof pool.connect !== 'function') return;
    const b = req.body || {};
    if (cleanLow(b.email) === v.email) return res.status(400).json({ ok: false, error: 'You cannot exit yourself.' });
    if (cleanLow(b.email) === branchMaster.cmdEmailV12163()) return res.status(403).json({ ok: false, error: 'Not allowed.' });
    const out = await staffAccess.staffExitV12165(pool, { email: b.email, employeeCode: b.employeeCode, reason: b.reason, actor: v.email });
    return res.status(out.ok ? 200 : out.status || 500).json(out);
  });
  app.post('/api/v12165/hr/dob-sync', async (req, res) => {
    const v = gate(req, res, hrLead); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const rows = Array.isArray(b.rows) ? b.rows.slice(0, 5000) : [];
    if (!rows.length) return res.status(400).json({ ok: false, error: 'rows [{ employeeCode, dob }] are required (from the Employee Data-2026 Sheet).' });
    const pulse = require('./samyak_v12145_pulse_hrms_engine');
    const emps = (await pool.query(`SELECT employee_code, dob_hash, registered_at FROM pulse_employees`)).rows;
    const plan = dobSyncPlanV12165(rows, emps, pulse);
    if (b.apply === true) for (const u of plan.update) await pool.query(`UPDATE pulse_employees SET dob_hash = $2, updated_at = NOW() WHERE employee_code = $1`, [u.employeeCode, pulse.hashSecretV12145(u.ymd)]);
    return res.json({ ok: true, applied: b.apply === true, update: plan.update.length, unchanged: plan.unchanged, blankKept: plan.blankKept, notInSheet: plan.notInSheet, invalid: plan.invalid });
  });

  // ---- Track 4: rule checks for one student (read-only) -----------------------------------------------------
  app.get('/api/v12165/rules/student/:enrollmentId', async (req, res) => {
    const v = gate(req, res, null); if (!v) return;
    const pool = db(res); if (!pool) return;
    const eid = cleanStr(req.params.enrollmentId).toUpperCase().slice(0, 40);
    const s = (await pool.query(`SELECT norm_enrollment_id, course_name, canonical_balance_due, canonical_fees_paid FROM v_canonical_student_fee_ledger WHERE norm_enrollment_id = $1 LIMIT 1`, [eid]).catch(() => ({ rows: [] }))).rows[0];
    if (!s) return res.status(404).json({ ok: false, error: 'Student not found.' });
    const a = (await pool.query(`SELECT net_payable_fee, status, end_date FROM admissions WHERE enrollment_id = $1`, [eid]).catch(() => ({ rows: [] }))).rows[0] || {};
    const due = num(s.canonical_balance_due); const paid = num(s.canonical_fees_paid);
    return res.json({ ok: true, enrollmentId: eid, asOfIst: istNow(),
      kit: rules.kitIssueAllowedV12165({ netFeeRs: num(a.net_payable_fee) || paid + due, paidRs: paid }),
      certificate: rules.certOrVoucherAllowedV12165({ dueRs: due, kind: 'CERTIFICATE' }),
      voucher: rules.isExternalVoucherCourseV12165(s.course_name) ? rules.certOrVoucherAllowedV12165({ dueRs: due, kind: 'VOUCHER' }) : null,
      placement: rules.placementEligibleV12165({ dueRs: due, paidRs: paid, standardFeeRs: num(a.net_payable_fee) || paid + due, status: a.status }),
      extraDays: a.end_date ? rules.courseExtraDaysV12165({ endDate: String(a.end_date).slice(0, 10), todayYmd: new Date(Date.now() + 19800000).toISOString().slice(0, 10) }) : null });
  });

  // ---- Track 6: watchdog ---------------------------------------------------------------------------------------
  app.get('/api/v12165/watchdog', async (req, res) => {
    const v = gate(req, res, admins); if (!v) return;
    const pool = db(res); if (!pool) return;
    const r = await pool.query(`SELECT ran_at, actor, status, summary_json FROM samyak_v12165_watchdog_runs ORDER BY ran_at DESC LIMIT 10`).catch(() => ({ rows: [] }));
    return res.json({ ok: true, everyMinutes: 15, runs: r.rows });
  });
  app.post('/api/v12165/admin/watchdog/run', async (req, res) => {
    const v = gate(req, res, cmdOnly); if (!v) return;
    const pool = db(res); if (!pool) return;
    return res.json(Object.assign({ ok: true }, await runWatchdogV12165(pool, { actor: v.email, heal: (req.body || {}).heal !== false })));
  });

  // ---- Release run --------------------------------------------------------------------------------------------
  app.post('/api/v12165/admin/release/run', async (req, res) => {
    const v = gate(req, res, cmdOnly); if (!v) return;
    const pool = db(res); if (!pool || typeof pool.connect !== 'function') return;
    const b = req.body || {};
    const mode = cleanStr(b.mode).toUpperCase() === 'APPLY' ? 'APPLY' : 'DRY_RUN';
    if (mode === 'APPLY' && cleanStr(b.confirm) !== 'COMMIT') return res.status(400).json({ ok: false, error: 'Type COMMIT to apply.' });
    const rep = await runReleaseV12165(pool, { mode, actor: v.email, deps, hiringRows: b.hiringRows, dobRows: b.dobRows });
    rep.reportId = await saveReportV12165(pool, rep, v.email);
    return res.json(rep);
  });

  // In-process 15-minute watchdog, single-flight, active revision only.
  let inflight = false;
  const timer = setInterval(async () => {
    const p = getPool();
    if (!p || inflight || process.env.SAMYAK_V12165_WATCHDOG === 'OFF') return;
    inflight = true;
    try {
      const lock = require('./samyak_v12136_global_truth_lock_engine');
      if (lock && typeof lock.isActiveRevisionWorkerLeaderV12136 === 'function' && !(await lock.isActiveRevisionWorkerLeaderV12136(p))) return;
      const got = await p.query(`SELECT pg_try_advisory_lock($1) AS ok`, [RELEASE_LOCK_KEY_V12165 + 1]).catch(() => ({ rows: [{ ok: false }] }));
      if (!got.rows[0].ok) return;
      try { await runWatchdogV12165(p, { actor: 'watchdog' }); } finally { await p.query(`SELECT pg_advisory_unlock($1)`, [RELEASE_LOCK_KEY_V12165 + 1]).catch(() => {}); }
    } catch (_e) { /* next tick */ } finally { inflight = false; }
  }, WATCHDOG_MS_V12165);
  if (timer && typeof timer.unref === 'function') timer.unref();
}

module.exports = {
  VER_V12165,
  SHANKAR_R2259_V12165,
  BLOCKER_NAMED_V12165,
  hiringTicketFromSheetRowV12165,
  hiringPerformanceV12165,
  dobSyncPlanV12165,
  canEscalateBlockerV12165,
  voiceDesksForV12165,
  isDaytimeIstV12165,
  runReleaseV12165,
  releaseMarkdownV12165,
  saveReportV12165,
  runWatchdogV12165,
  createKanhaPartnerLockV12165,
  createKitVoucherGuardV12165,
  mountV12165Routes
};
