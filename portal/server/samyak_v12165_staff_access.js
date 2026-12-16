'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.65 (Gate 184) — Staff access: Gate-1 login at 0 s, boot-sweep guard, Staff Exit
 * ============================================================================
 * Root cause of TKT-2026-1093 (Meena Suman cannot log in) and 6 other Gate-1-approved staff:
 *   1. The sign-in fallback (unified_master_v44 mintAndCacheFastSession + OTP send) read staff_users with columns that
 *      do not exist (staff_name / branch / active / allowed_branches), so the query always failed silently and an
 *      approved person was known only on the one instance that approved them, until it restarted.
 *   2. The boot sweep (mumbai_v34 ~L806) marks every onboarding row whose e-mail is not in the static seed list as
 *      DEACTIVATED_IN_DATA, sets staff_users.is_active = FALSE and deletes their sessions — undoing Gate-1 on every
 *      cold start.
 * Fix (no hard-coded names — Meghna, Monika or CMD approving Gate-1 all behave the same):
 *   • approvedStaffForLoginV12165(): one read of the approval record — Gate-1 (or Gate-2 / L1 / Override) APPROVE,
 *     onboarding row not rejected, no active revocation (security_user_revocations.is_active = FALSE) and no Staff Exit.
 *   • activateGate1StaffV12165(): on Gate-1 approval, upsert the person ACTIVE in portal_user_role_module_branch_v970
 *     (the access table every instance loads at boot) + staff_users.is_active = TRUE, register in memory, bump the
 *     cross-instance last_mutation_epoch. Gate-2 (Rakesh / CMD) stays the attendance & payroll gate only.
 *   • A request-time loader: a verified e-mail this instance has not seen is looked up once (cached 60 s), so a person
 *     approved on another instance works on this one at once.
 *   • bootSweepKeepEmailsV12165(): the boot sweep keeps every approved, non-exited person.
 *   • Staff Exit: instant login revoke (v10.6.2 kill-switch), access row inactive; leads stay under the exited
 *     person's name for Sub-Admins to reassign (nothing is moved or deleted).
 * ============================================================================
 */

const VER_V12165_SA = 'v12.1.65-staff-access';
const APPROVE_GATES_V12165 = Object.freeze(['GATE1', 'GATE2', 'L1', 'OVERRIDE']);
const ROLE_MODULES_V12165 = Object.freeze({
  COUNSELOR: ['MY_ACTIONS', 'LEADS', 'STUDENTS', 'ACCOUNTS', 'DM', 'VOICE_AI'],
  FACULTY: ['MY_ACTIONS', 'STUDENTS', 'VOICE_AI'],
  DEFAULT: ['MY_ACTIONS', 'STUDENTS']
});

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function isEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanStr(v)); }

/** Pure: default modules for a role name. */
function modulesForRoleV12165(role) {
  const r = cleanLow(role);
  if (/counsel|telecall|front\s*desk|centre\s*head|center\s*head|branch\s*manager/.test(r)) return ROLE_MODULES_V12165.COUNSELOR.slice();
  if (/faculty|trainer|teacher/.test(r)) return ROLE_MODULES_V12165.FACULTY.slice();
  return ROLE_MODULES_V12165.DEFAULT.slice();
}

/** Pure: may this approval record sign in? row = { approval_status, gates: [{gate, decision}], revoked, exited } */
function loginAllowedFromApprovalV12165(row) {
  if (!row) return { allowed: false, reason: 'NO_APPROVAL' };
  if (row.revoked) return { allowed: false, reason: 'REVOKED' };
  if (row.exited) return { allowed: false, reason: 'EXITED' };
  const st = cleanStr(row.approval_status).toUpperCase();
  if (/^REJECTED/.test(st)) return { allowed: false, reason: 'REJECTED' };
  const gates = Array.isArray(row.gates) ? row.gates : [];
  if (gates.some((g) => cleanStr(g.decision).toUpperCase() === 'REJECT')) return { allowed: false, reason: 'REJECTED' };
  const ok = gates.some((g) => APPROVE_GATES_V12165.includes(cleanStr(g.gate).toUpperCase()) && cleanStr(g.decision).toUpperCase() === 'APPROVE');
  return ok ? { allowed: true, reason: 'GATE_APPROVED' } : { allowed: false, reason: 'NOT_APPROVED_YET' };
}

/** Pure: the onboarding status a stuck approved row should go back to (never "approved" without Gate-2). */
function restoredStatusV12165(gates) {
  const g = Array.isArray(gates) ? gates : [];
  const has = (k) => g.some((x) => cleanStr(x.gate).toUpperCase() === k && cleanStr(x.decision).toUpperCase() === 'APPROVE');
  // GATE2 / OVERRIDE / L1 approvals finish onboarding (v12.1.43 gate engine); GATE1 alone leaves HR (Gate-2) pending.
  return has('GATE2') || has('OVERRIDE') || has('L1') ? 'APPROVED_ACTIVE' : 'PENDING_HR_APPROVAL';
}

const EXITED_EXPR_V12165 = 'EXISTS (SELECT 1 FROM samyak_v12165_staff_exits x WHERE x.email = LOWER(TRIM(o.email)) AND x.reinstated_at IS NULL)';
const APPROVAL_SQL_V12165 = `SELECT o.onboarding_id, LOWER(TRIM(o.email)) AS email, o.full_name, o.role_name, o.home_branch, o.approval_status, o.emp_code,
       COALESCE((SELECT json_agg(json_build_object('gate', g.gate, 'decision', g.decision, 'at', g.created_at) ORDER BY g.created_at)
                   FROM samyak_onboarding_gates_v12143 g WHERE g.onboarding_id = o.onboarding_id), '[]'::json) AS gates,
       EXISTS (SELECT 1 FROM security_user_revocations r WHERE LOWER(TRIM(r.email)) = LOWER(TRIM(o.email)) AND r.is_active = FALSE) AS revoked,
       ${EXITED_EXPR_V12165} AS exited
  FROM samyak_staff_onboarding_v710 o`;

async function safeQuery(pool, sql, params) {
  try { return (await pool.query(sql, params || [])).rows || []; } catch (e) {
    // The staff-exits table arrives with this release's schema step; before it exists, read without it.
    if (/samyak_v12165_staff_exits/.test(String(e && e.message))) {
      try { return (await pool.query(sql.split(EXITED_EXPR_V12165).join('FALSE'), params || [])).rows || []; } catch (_e2) { return []; }
    }
    return [];
  }
}

/** Latest approval record for one e-mail (null when none). */
async function approvedStaffForLoginV12165(pool, email) {
  const em = cleanLow(email);
  if (!pool || typeof pool.query !== 'function' || !isEmail(em)) return null;
  const rows = await safeQuery(pool, `${APPROVAL_SQL_V12165} WHERE LOWER(TRIM(o.email)) = $1 ORDER BY o.created_at DESC LIMIT 1`, [em]);
  const row = rows[0];
  if (!row) return null;
  const verdict = loginAllowedFromApprovalV12165(row);
  return Object.assign({}, row, verdict);
}

/** Every approved, non-exited, non-revoked person (the boot sweep keeps them; the hydrator registers them). */
async function allApprovedStaffV12165(pool) {
  if (!pool || typeof pool.query !== 'function') return [];
  const rows = await safeQuery(pool, `${APPROVAL_SQL_V12165}
     WHERE EXISTS (SELECT 1 FROM samyak_onboarding_gates_v12143 g WHERE g.onboarding_id = o.onboarding_id AND g.decision = 'APPROVE')`);
  const best = new Map();
  for (const r of rows) {
    const v = loginAllowedFromApprovalV12165(r);
    if (!v.allowed) continue;
    if (!best.has(r.email)) best.set(r.email, r);
  }
  return Array.from(best.values());
}

/** E-mails the boot sweep must never deactivate. */
async function bootSweepKeepEmailsV12165(pool) {
  return (await allApprovedStaffV12165(pool)).map((r) => r.email);
}

/** Portal user record for the login caches. */
function userRecordFromApprovalV12165(row) {
  const branch = cleanStr(row.home_branch) || 'RJ - Jaipur - Corporate Office (Sodala)';
  return {
    email: cleanLow(row.email), staffName: cleanStr(row.full_name) || cleanLow(row.email).split('@')[0],
    role: cleanStr(row.role_name) || 'Counselor', branch, allowedBranches: [branch], customBranches: [branch],
    allowedModules: modulesForRoleV12165(row.role_name), canViewAllBranches: false, active: true
  };
}

function registerInMemoryV12165(rec, deps) {
  try { const v700 = (deps && deps.samyakV700) || require('./samyak_v700_apple_os_engine'); if (v700 && typeof v700.registerDynamicUserV710 === 'function') v700.registerDynamicUserV710(rec); } catch (_e) {}
  try {
    const v970 = require('./samyak_v970_unified_master_engine');
    if (v970 && v970.STATE_V970 && v970.STATE_V970.userAccessByEmail && !v970.STATE_V970.userAccessByEmail.has(rec.email)) {
      v970.STATE_V970.userAccessByEmail.set(rec.email, { email: rec.email, staffName: rec.staffName, role: rec.role, allowedModules: rec.allowedModules,
        branchGroups: [], customBranches: rec.customBranches, allowedBranches: rec.allowedBranches, canViewAllBranches: false, active: true });
    }
  } catch (_e) {}
  try { const um = require('./unified_master_v44'); if (um && typeof um.rememberApprovedPortalUserV12165 === 'function') um.rememberApprovedPortalUserV12165(rec); } catch (_e) {}
}

/**
 * Gate-1 approved → ACTIVE everywhere at once. Safe to call again (idempotent). Existing access rows keep their
 * modules / branches (an admin may have edited them) and are only switched back on.
 */
async function activateGate1StaffV12165(pool, row, actorEmail, deps, opts) {
  const em = cleanLow(row && row.email);
  if (!pool || !isEmail(em)) return { ok: false, error: 'no e-mail' };
  const rec = userRecordFromApprovalV12165(Object.assign({}, row, { email: em }));
  const actor = cleanLow(actorEmail) || 'gate1';
  await pool.query(`INSERT INTO portal_user_role_module_branch_v970
        (email, staff_name, role, allowed_modules_json, branch_groups_json, custom_branches_json, allowed_branches_json, can_view_all_branches, active, updated_by, updated_at)
      VALUES ($1, $2, $3, $4::jsonb, '[]'::jsonb, $5::jsonb, $5::jsonb, FALSE, TRUE, $6, NOW())
      ON CONFLICT (email) DO UPDATE SET active = TRUE, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
  [em, rec.staffName, rec.role, JSON.stringify(rec.allowedModules), JSON.stringify(rec.allowedBranches), `${actor} (Gate-1 ${VER_V12165_SA})`]);
  // staff_users: branch_code must be a real branches.branch_code and role one of its allowed values. Under a savepoint so a
  // mismatch can never abort a surrounding transaction (the release run passes an open client).
  const inTx = Boolean(opts && opts.inTx);
  const suRole = ['Counselor', 'Faculty', 'Manager', 'Branch', 'Accounts', 'Audit'].find((r) => r.toLowerCase() === cleanLow(rec.role)) || 'Counselor';
  try {
    if (inTx) await pool.query('SAVEPOINT v12165_staff_users');
    await pool.query(`INSERT INTO staff_users (email, full_name, role, branch_code, is_active)
        VALUES ($1, $2, $3, (SELECT b.branch_code FROM branches b WHERE b.branch_code = $4 OR LOWER(b.branch_name) = LOWER($4) LIMIT 1), TRUE)
        ON CONFLICT (email) DO UPDATE SET is_active = TRUE`, [em, rec.staffName, suRole, cleanStr(rec.branch)]);
    if (inTx) await pool.query('RELEASE SAVEPOINT v12165_staff_users');
  } catch (_eSu) {
    if (inTx) await pool.query('ROLLBACK TO SAVEPOINT v12165_staff_users').catch(() => {});
  }
  registerInMemoryV12165(rec, deps);
  // Inside a transaction the caller bumps the cross-instance epoch after COMMIT.
  if (!inTx) { try { await require('./samyak_v12112_speed_hot_cache_engine').bumpPgMutationEpochV12127(pool, '/api/v12165/staff-access/gate1', actor); } catch (_e) {} }
  return { ok: true, email: em, active: true };
}

/** Staff Exit: 0 s login revoke. Leads, students and receipts stay exactly as they are (under the exited name). */
async function staffExitV12165(pool, opts) {
  const em = cleanLow(opts && opts.email);
  const actor = cleanLow(opts && opts.actor);
  const reason = cleanStr(opts && opts.reason).slice(0, 300);
  if (!isEmail(em)) return { ok: false, status: 400, error: 'Enter the staff member’s e-mail.' };
  if (reason.length < 5) return { ok: false, status: 400, error: 'Write a short reason (5+ characters).' };
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SET LOCAL lock_timeout = '5s'`);
    await client.query(`INSERT INTO samyak_v12165_staff_exits (email, employee_code, exited_by, reason) VALUES ($1, $2, $3, $4)
        ON CONFLICT (email) DO UPDATE SET exited_by = EXCLUDED.exited_by, reason = EXCLUDED.reason, exited_at = NOW(), reinstated_at = NULL, reinstated_by = NULL`,
    [em, cleanStr(opts.employeeCode).toUpperCase() || null, actor, reason]);
    await client.query(`INSERT INTO security_user_revocations (email, is_active, token_version, reason, revoked_by, revoked_at)
        VALUES ($1, FALSE, 2, $2, $3, NOW())
        ON CONFLICT (email) DO UPDATE SET is_active = FALSE, token_version = security_user_revocations.token_version + 1, reason = EXCLUDED.reason, revoked_by = EXCLUDED.revoked_by, revoked_at = NOW()`,
    [em, `Staff Exit: ${reason}`, actor]);
    await client.query(`UPDATE portal_user_role_module_branch_v970 SET active = FALSE, updated_by = $2, updated_at = NOW() WHERE LOWER(TRIM(email)) = $1`, [em, `${actor} (Staff Exit)`]);
    await client.query(`UPDATE staff_users SET is_active = FALSE WHERE LOWER(TRIM(email)) = $1`, [em]);
    await client.query(`DELETE FROM mumbai_portal_sessions_v445 WHERE LOWER(TRIM(email)) = $1`, [em]).catch(() => {});
    const leads = await client.query(`SELECT COUNT(*)::int AS n FROM mumbai_leados_leads_v530 WHERE LOWER(TRIM(COALESCE(owner_email, ''))) = $1`, [em]).catch(() => ({ rows: [{ n: 0 }] }));
    await client.query('COMMIT');
    try {
      const v1062 = require('./samyak_v1062_security_antipoaching_lock_engine');
      if (v1062 && v1062.STATE_V1062 && v1062.STATE_V1062.userRevocations) v1062.STATE_V1062.userRevocations.set(em, { isActive: false, tokenVersion: 99, reason: `Staff Exit: ${reason}`, revokedBy: actor });
    } catch (_e) {}
    try { const v700 = require('./samyak_v700_apple_os_engine'); v700.registerDynamicUserV710({ email: em, active: false }); } catch (_e) {}
    try { const um = require('./unified_master_v44'); if (um && typeof um.forgetPortalUserV12165 === 'function') um.forgetPortalUserV12165(em); } catch (_e) {}
    try { await require('./samyak_v12112_speed_hot_cache_engine').bumpPgMutationEpochV12127(pool, '/api/v12165/hr/staff-exit', actor); } catch (_e) {}
    return { ok: true, email: em, loginRevoked: true, leadsKeptUnderName: Number(leads.rows[0] && leads.rows[0].n) || 0 };
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    return { ok: false, status: 500, error: cleanStr(e && e.message).slice(0, 200) };
  } finally { client.release(); }
}

// ---------------------------------------------------------------------------
// Request-time loader: a verified e-mail this instance has not seen is looked up once (60 s cache).
// ---------------------------------------------------------------------------
const SEEN_V12165 = new Map(); // email → checkedAtMs
const SEEN_TTL_MS_V12165 = 60 * 1000;
function createApprovedStaffLoaderMiddlewareV12165(deps) {
  const getPool = typeof (deps && deps.getPool) === 'function' ? deps.getPool : () => null;
  return function approvedStaffLoaderV12165(req, res, next) {
    const em = cleanLow(req && req.samyakVerifiedEmail);
    if (!em || !String(req.path || '').startsWith('/api/')) return next();
    const seen = SEEN_V12165.get(em);
    if (seen && Date.now() - seen < SEEN_TTL_MS_V12165) return next();
    SEEN_V12165.set(em, Date.now());
    if (SEEN_V12165.size > 5000) { for (const [k, t] of SEEN_V12165) if (Date.now() - t > SEEN_TTL_MS_V12165) SEEN_V12165.delete(k); }
    const pool = getPool();
    if (!pool) return next();
    const done = () => next();
    approvedStaffForLoginV12165(pool, em).then((row) => {
      if (row && row.allowed) registerInMemoryV12165(userRecordFromApprovalV12165(row), deps);
    }).catch(() => {}).then(done, done);
  };
}

module.exports = {
  VER_V12165_SA,
  APPROVE_GATES_V12165,
  modulesForRoleV12165,
  loginAllowedFromApprovalV12165,
  restoredStatusV12165,
  approvedStaffForLoginV12165,
  allApprovedStaffV12165,
  bootSweepKeepEmailsV12165,
  userRecordFromApprovalV12165,
  activateGate1StaffV12165,
  staffExitV12165,
  createApprovedStaffLoaderMiddlewareV12165
};
