'use strict';
/**
 * ============================================================================
 * v12.1.43 — Admin Pending · Staff Onboarding Gates · Website Certificate Intake
 *            & Closed-Branch Routing · Server-Side Salary Strip
 * ============================================================================
 *
 * 1. Salary strip (createSalaryStripMiddlewareV12143): every /api/ JSON response served to Monika
 *    (Sub-Admin) or Priyanka (Partner L1) — real identity OR View-As target — has salary / CTC /
 *    payroll / wage / compensation keys removed recursively and `canSeeSalaryFigures` forced false.
 *
 * 2. Staff onboarding (samyak_staff_onboarding_v710) — scoped queue + gates:
 *      GET  /api/v12143/onboarding/queue
 *      POST /api/v12143/onboarding/act   { onboardingId, gate: GATE1|GATE2|L1|OVERRIDE, decision: APPROVE|REJECT, note }
 *    Brand-Owned: GATE1 (Monika / CMD — portal-only access) → GATE2 (Rakesh / CMD — HR, salary, timing → APPROVED_ACTIVE).
 *    Non-Brand-Owned / Partner: L1 (Priyanka — Partner only, never Arpita JV) or OVERRIDE (Monika / CMD).
 *    Gate decisions are kept in samyak_onboarding_gates_v12143 (one row per onboarding_id + gate).
 *
 * 3. Website certificate intake (the website previously posted to GAS @352, which has no handler, so
 *    every application was dropped):
 *      POST /api/v1219/public/cert-application   (X-Samyak-Origin-Key, rate limited; path already exempt
 *                                                  from the cookie mutation lock as a public bridge)
 *    Validates enrolment, name, mobile, dues, course and branch status, then stores the request in
 *    samyak_cert_intake_v12143. Nothing is auto-issued:
 *      - active branch + all checks pass → PENDING_BRANCH_VERIFICATION (branch owner)
 *      - closed branch                   → HO_VALIDATION_CLOSED_BRANCH ("Closed Branch — HO Validation")
 *                                          Brand-Owned / Arpita JV → Monika · Partner / Franchise → Priyanka
 *      - any check fails                 → HELD_VALIDATION (HO owner as above)
 *      GET  /api/v12143/certs/intake-queue
 *      POST /api/v12143/certs/intake-act { appId, decision: VALIDATE|REJECT|HOLD, note }
 *    Existing non-issued mumbai_certificates_v34 rows at Closed branches are routed at query time
 *    (no database rewrite).
 *
 * 4. Admin Pending aggregator for Tasks → Admin Pending:
 *      GET /api/v12143/admin-pending
 *
 * Kill switch: SAMYAK_V12143_ADMIN_PENDING=0 disables routes 2–4; SAMYAK_V12143_SALARY_STRIP=0 disables 1.
 */

const crypto = require('crypto');
const truthV1212 = require('./samyak_v1212_brand_owned_truth_helper');
const ledgerFallbackV12143 = (() => { try { return require('./samyak_v12119_canonical_student_fee_ledger_engine'); } catch (_e) { return null; } })();

const MONIKA_EMAIL_V12143 = 'monikasain223@gmail.com';
const PRIYANKA_EMAIL_V12143 = 'pkg70431@gmail.com';
const RAKESH_EMAIL_V12143 = 'rklodi95@gmail.com';
const SALARY_STRIP_EMAILS_V12143 = new Set([MONIKA_EMAIL_V12143, PRIYANKA_EMAIL_V12143]);

// Compensation keys only (never student fee keys such as net_payable_fee / balance_due).
const SALARY_KEY_RE_V12143 = /(salary|ctc|payroll|wage|stipend|compensation|base_?pay|gross_?pay|take_?home|pf_?esi|hike_?rs|increment_?rs|petrol_?allowance|advance_?ded)/i;

const CLOSED_BADGE_V12143 = 'Closed Branch — HO Validation';
const INTAKE_RATE_V12143 = new Map();

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function compactKeyV12143(v) { return cleanLow(v).replace(/[^a-z0-9]+/g, ''); }
function nowIstV12143() { return new Date(Date.now() + 19800000).toISOString().slice(0, 16).replace('T', ' ') + ' IST'; }
function timingSafeEqV12143(a, b) {
  const sa = Buffer.from(String(a || ''), 'utf8');
  const sb = Buffer.from(String(b || ''), 'utf8');
  if (!sa.length || sa.length !== sb.length) return false;
  return crypto.timingSafeEqual(sa, sb);
}

// ---------------------------------------------------------------------------
// 1. Salary strip
// ---------------------------------------------------------------------------
function stripSalaryDeepV12143(input) {
  let budget = 250000;
  const seen = new WeakSet();
  const walk = (node, depth) => {
    if (budget-- <= 0 || depth > 14 || node == null || typeof node !== 'object') return node;
    if (seen.has(node)) return node;
    seen.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) node[i] = walk(node[i], depth + 1);
      return node;
    }
    for (const k of Object.keys(node)) {
      if (k === 'canSeeSalaryFigures') { node[k] = false; continue; }
      if (SALARY_KEY_RE_V12143.test(k)) { delete node[k]; continue; }
      node[k] = walk(node[k], depth + 1);
    }
    return node;
  };
  try { return walk(input, 0); } catch (_e) { return input; }
}

function isSalaryStripRequestV12143(req) {
  const real = cleanLow(req && (req.samyakVerifiedEmail || (req.headers && req.headers['x-samyak-real-user'])));
  const actor = cleanLow(req && req.headers && req.headers['x-samyak-user']);
  return SALARY_STRIP_EMAILS_V12143.has(real) || SALARY_STRIP_EMAILS_V12143.has(actor);
}

function createSalaryStripMiddlewareV12143() {
  return function salaryStripV12143(req, res, next) {
    if (process.env.SAMYAK_V12143_SALARY_STRIP === '0') return next();
    if (!cleanStr(req.path).startsWith('/api/')) return next();
    // Identity is evaluated when the response is sent, so cookie / post-auth identity set by
    // later middleware is always seen regardless of mount order.
    const origJson = res.json.bind(res);
    res.json = function (payload) {
      return origJson(isSalaryStripRequestV12143(req) ? stripSalaryDeepV12143(payload) : payload);
    };
    return next();
  };
}

// ---------------------------------------------------------------------------
// Viewer & branch classification
// ---------------------------------------------------------------------------
function resolveViewerV12143(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null; // fail closed: verified cookie identity only
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  let v = null;
  try { v = deps.samyakV700.classifyViewerAccessV700(asEmail, '', real); } catch (_e) { v = null; }
  const email = cleanLow((v && v.email) || real);
  const isCmd = Boolean(v && v.isEffectiveCmd);
  const isSubAdmin = Boolean(v && v.isSubAdmin && !isCmd);
  return {
    email,
    realEmail: real,
    isCmd,
    isSubAdmin,
    isMonika: email === MONIKA_EMAIL_V12143,
    // v12.1.57 Sub-Admin parity: Meghna acts on the same onboarding gates / certificate intake as Monika.
    isSubAdminParity: Boolean(email === MONIKA_EMAIL_V12143 || (isSubAdmin && process.env.SAMYAK_V12157_SUBADMIN_FINAL !== '0')),
    isPriyanka: email === PRIYANKA_EMAIL_V12143,
    isRakesh: email === RAKESH_EMAIL_V12143,
    canSeeSalary: Boolean(isCmd || email === RAKESH_EMAIL_V12143)
  };
}

function buildArpitaKeySetV12143(deps) {
  const list = (deps && deps.samyakV700 && deps.samyakV700.ARPITA_BRANCH_BENCHMARKS_V700) || [];
  return new Set(list.map(x => compactKeyV12143(x.branch)));
}

/** BRAND_OWNED | ARPITA_JV | PARTNER for a branch label or code. */
function classifyBranchV12143(branch, deps, arpitaKeys) {
  const raw = cleanStr(branch);
  if (!raw) return 'PARTNER';
  const keys = arpitaKeys || buildArpitaKeySetV12143(deps);
  let label = raw;
  try {
    if (deps && deps.samyakV700 && typeof deps.samyakV700.resolveBrandOwnedBranchLabelV12142 === 'function') {
      label = deps.samyakV700.resolveBrandOwnedBranchLabelV12142(raw) || raw;
    }
  } catch (_e) {}
  if (keys.has(compactKeyV12143(label)) || keys.has(compactKeyV12143(raw))) return 'ARPITA_JV';
  if (truthV1212.isCanonicalBrandOwnedBranchV1212(label) || truthV1212.isCanonicalBrandOwnedBranchV1212(raw)) return 'BRAND_OWNED';
  if (/corporate\s*office|head\s*office/i.test(raw)) return 'BRAND_OWNED';
  return 'PARTNER';
}

async function loadClosedBranchMapV12143(pool) {
  const map = new Map(); // compact key -> { label, status, source }
  if (!pool) return map;
  try {
    const r = await pool.query(`SELECT branch_code, current_status FROM samyak_partner_master_ssot_v12135 WHERE current_status ~* '^\\s*clos'`);
    for (const row of r.rows || []) map.set(compactKeyV12143(row.branch_code), { label: cleanStr(row.branch_code), status: cleanStr(row.current_status), source: 'PARTNER_MASTER' });
  } catch (_e) {}
  try {
    const r = await pool.query(`SELECT branch_name FROM samyak_brand_owned_hubs_v12140 WHERE is_active = FALSE`);
    for (const row of r.rows || []) map.set(compactKeyV12143(row.branch_name), { label: cleanStr(row.branch_name), status: 'Closed (hub inactive)', source: 'BRAND_OWNED_HUBS' });
  } catch (_e) {}
  return map;
}

function routeOwnerForClassV12143(cls) {
  return cls === 'PARTNER' ? PRIYANKA_EMAIL_V12143 : MONIKA_EMAIL_V12143;
}

/** Can this viewer see an item of the given branch class? Priyanka: Partner only. */
function canViewerSeeClassV12143(viewer, cls) {
  if (!viewer) return false;
  if (viewer.isCmd || viewer.isMonika || viewer.isSubAdmin) return true;
  if (viewer.isPriyanka) return cls === 'PARTNER';
  if (viewer.isRakesh) return cls === 'BRAND_OWNED';
  return false;
}

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------
async function ensureTablesV12143(pool) {
  if (!pool || ensureTablesV12143.done) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS samyak_onboarding_gates_v12143 (
    onboarding_id VARCHAR(80) NOT NULL, gate VARCHAR(20) NOT NULL, decision VARCHAR(20) NOT NULL,
    actor_email VARCHAR(160) NOT NULL, note TEXT, created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (onboarding_id, gate))`);
  await pool.query(`CREATE TABLE IF NOT EXISTS samyak_cert_intake_v12143 (
    app_id VARCHAR(40) PRIMARY KEY, source VARCHAR(30) NOT NULL DEFAULT 'WEBSITE',
    student_id TEXT, resolved_enrollment_id TEXT, full_name TEXT, phone VARCHAR(20), email TEXT,
    course_name TEXT, branch_claimed TEXT, branch_resolved TEXT, branch_class VARCHAR(20),
    branch_closed BOOLEAN DEFAULT FALSE, cert_category TEXT, start_date TEXT, finish_date TEXT,
    checks_json JSONB, status VARCHAR(40) NOT NULL, owner_email VARCHAR(160), badge TEXT,
    decided_by VARCHAR(160), decided_note TEXT, decided_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW())`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_cert_intake_v12143_status ON samyak_cert_intake_v12143 (status, owner_email)`);
  ensureTablesV12143.done = true;
}

// ---------------------------------------------------------------------------
// 2. Onboarding
// ---------------------------------------------------------------------------
function nextGateV12143(cls, gates) {
  const g1 = gates.GATE1, g2 = gates.GATE2, l1 = gates.L1, ov = gates.OVERRIDE;
  if (ov) return ov.decision === 'APPROVE' ? 'DONE' : 'REJECTED';
  if (cls === 'BRAND_OWNED') {
    if (g1 && g1.decision === 'REJECT') return 'REJECTED';
    if (!g1) return 'GATE1';
    if (g2) return g2.decision === 'APPROVE' ? 'DONE' : 'REJECTED';
    return 'GATE2';
  }
  if (l1) return l1.decision === 'APPROVE' ? 'DONE' : 'REJECTED';
  return 'L1';
}

/** Which gates may this viewer act on for a row of class `cls`? */
function allowedGatesV12143(viewer, cls) {
  if (!viewer) return [];
  const out = [];
  if (cls === 'BRAND_OWNED') {
    if (viewer.isCmd || viewer.isMonika || viewer.isSubAdminParity) out.push('GATE1');
    if (viewer.isCmd || viewer.isRakesh) out.push('GATE2');
    if (viewer.isCmd) out.push('OVERRIDE');
  } else {
    if (viewer.isCmd || viewer.isMonika || viewer.isSubAdminParity) out.push('OVERRIDE', 'L1');
    if (viewer.isPriyanka && cls === 'PARTNER') out.push('L1');
  }
  return Array.from(new Set(out));
}

function projectOnboardingRowV12143(row, cls, gates, viewer) {
  const out = {
    onboardingId: cleanStr(row.onboarding_id),
    fullName: cleanStr(row.full_name) || `${cleanStr(row.first_name)} ${cleanStr(row.last_name)}`.trim(),
    email: cleanLow(row.email),
    mobile: cleanStr(row.mobile_e164),
    role: cleanStr(row.role_name),
    employmentType: cleanStr(row.employment_type),
    homeBranch: cleanStr(row.home_branch),
    branchClass: cls,
    weeklyOff: cleanStr(row.weekly_off),
    effectiveDate: cleanStr(row.effective_date),
    approvalStatus: cleanStr(row.approval_status),
    submittedChannel: cleanStr(row.submitted_channel),
    submittedAt: row.created_at,
    gates,
    nextGate: nextGateV12143(cls, gates),
    actionableGates: allowedGatesV12143(viewer, cls)
  };
  if (viewer && viewer.canSeeSalary) {
    out.monthlySalaryRs = row.monthly_salary_rs == null ? null : Number(row.monthly_salary_rs);
    out.slots = row.slots_json || null;
  }
  return out;
}

async function loadOnboardingScopedV12143(pool, viewer, deps, opts = {}) {
  await ensureTablesV12143(pool);
  const arpitaKeys = buildArpitaKeySetV12143(deps);
  const statusFilter = opts.includeDecided ? '' : `WHERE approval_status ~* '^PENDING'`;
  const r = await pool.query(`SELECT onboarding_id, email, first_name, last_name, full_name, mobile_e164, role_name,
      employment_type, home_branch, weekly_off, monthly_salary_rs, effective_date, slots_json, approval_status,
      submitted_channel, created_at
    FROM samyak_staff_onboarding_v710 ${statusFilter} ORDER BY created_at DESC LIMIT 1500`);
  const ids = (r.rows || []).map(x => cleanStr(x.onboarding_id));
  const gatesById = new Map();
  if (ids.length) {
    const g = await pool.query(`SELECT onboarding_id, gate, decision, actor_email, note, created_at FROM samyak_onboarding_gates_v12143 WHERE onboarding_id = ANY($1)`, [ids]);
    for (const x of g.rows || []) {
      const m = gatesById.get(x.onboarding_id) || {};
      m[x.gate] = { decision: x.decision, by: x.actor_email, note: x.note || '', at: x.created_at };
      gatesById.set(x.onboarding_id, m);
    }
  }
  const items = [];
  const split = { BRAND_OWNED: 0, ARPITA_JV: 0, PARTNER: 0 };
  for (const row of r.rows || []) {
    if (/probe|sanity|dryrun/i.test(`${cleanStr(row.full_name)} ${cleanStr(row.email)}`)) continue;
    const cls = classifyBranchV12143(row.home_branch, deps, arpitaKeys);
    split[cls] += 1;
    if (!canViewerSeeClassV12143(viewer, cls)) continue;
    items.push(projectOnboardingRowV12143(row, cls, gatesById.get(cleanStr(row.onboarding_id)) || {}, viewer));
  }
  return { items, networkSplit: split };
}

// Gate 158: explicit zero-salary projection for the Monika / Priyanka onboarding console (on top of the
// global strip middleware). Removes salary / CTC / payroll / sheet-match / discrepancy keys and any ₹ text.
const ZERO_SALARY_KEY_RE_V12143 = /(salary|ctc|payroll|wage|stipend|compensation|discrepan|mismatch|sheet_?status|in_?salary_?sheet|slots)/i;
function redactZeroSalaryOnboardingV12143(items) {
  const walk = (node, depth) => {
    if (depth > 8 || node == null) return node;
    if (typeof node === 'string') return node.includes('₹') ? '' : node;
    if (typeof node !== 'object') return node;
    if (Array.isArray(node)) return node.map(x => walk(x, depth + 1));
    const out = {};
    for (const k of Object.keys(node)) {
      if (ZERO_SALARY_KEY_RE_V12143.test(k)) continue;
      out[k] = walk(node[k], depth + 1);
    }
    return out;
  };
  return (items || []).map(x => walk(x, 0));
}

function isZeroSalaryConsoleViewerV12143(viewer) {
  return Boolean(viewer && !viewer.isCmd && (viewer.isMonika || viewer.isPriyanka));
}

async function finalizeOnboardingApprovalV12143(pool, row, actorEmail, deps, finalStatus) {
  const targetEm = cleanLow(row.email);
  const newRec = {
    email: targetEm,
    staffName: cleanStr(row.full_name) || targetEm.split('@')[0],
    role: cleanStr(row.role_name) || 'Faculty',
    allowedBranches: [cleanStr(row.home_branch) || 'RJ - Jaipur - Corporate Office (Sodala)'],
    canViewAllBranches: false
  };
  try { if (deps.samyakV700 && typeof deps.samyakV700.registerDynamicUserV710 === 'function') deps.samyakV700.registerDynamicUserV710(newRec); } catch (_e) {}
  await pool.query(
    `INSERT INTO staff_users (email, full_name, role, branch_code) VALUES ($1,$2,$3,$4)
     ON CONFLICT (email) DO UPDATE SET role = EXCLUDED.role, branch_code = EXCLUDED.branch_code`,
    [targetEm, newRec.staffName, newRec.role, newRec.allowedBranches.join(', ').slice(0, 240)]
  ).catch(() => {});
  // v12.1.65: Gate-1 approval → ACTIVE in the shared access table on every instance at once (login at 0 s).
  try { await require('./samyak_v12165_staff_access').activateGate1StaffV12165(pool, row, actorEmail, deps); } catch (_eV12165) {}
  if (finalStatus) {
    await pool.query(`UPDATE samyak_staff_onboarding_v710 SET approval_status = $2, approved_by = $3, updated_at = NOW() WHERE onboarding_id = $1`,
      [cleanStr(row.onboarding_id), finalStatus, actorEmail]);
  }
}

async function actOnOnboardingV12143(pool, viewer, body, deps) {
  await ensureTablesV12143(pool);
  const onbId = cleanStr(body.onboardingId);
  const gate = cleanStr(body.gate).toUpperCase();
  const decision = cleanStr(body.decision).toUpperCase();
  const note = cleanStr(body.note).slice(0, 500);
  if (!onbId || !['GATE1', 'GATE2', 'L1', 'OVERRIDE'].includes(gate) || !['APPROVE', 'REJECT'].includes(decision)) {
    return { status: 400, body: { ok: false, error: 'onboardingId, gate (GATE1|GATE2|L1|OVERRIDE) and decision (APPROVE|REJECT) are required.' } };
  }
  const r = await pool.query(`SELECT * FROM samyak_staff_onboarding_v710 WHERE onboarding_id = $1`, [onbId]);
  const row = r.rows && r.rows[0];
  if (!row) return { status: 404, body: { ok: false, error: 'Onboarding row not found.' } };
  const cls = classifyBranchV12143(row.home_branch, deps);
  if (!canViewerSeeClassV12143(viewer, cls) || !allowedGatesV12143(viewer, cls).includes(gate)) {
    return { status: 403, body: { ok: false, code: 'ONBOARDING_GATE_403_V12143', error: 'This onboarding gate is not available for your role.' } };
  }
  if (!/^PENDING/i.test(cleanStr(row.approval_status))) {
    return { status: 409, body: { ok: false, error: `Already decided (${cleanStr(row.approval_status)}).` } };
  }
  const g = await pool.query(`SELECT gate, decision FROM samyak_onboarding_gates_v12143 WHERE onboarding_id = $1`, [onbId]);
  const gates = {};
  for (const x of g.rows || []) gates[x.gate] = { decision: x.decision };
  if (gates[gate]) return { status: 409, body: { ok: false, error: `${gate} already recorded (${gates[gate].decision}).` } };
  if (gate === 'GATE2' && !(gates.GATE1 && gates.GATE1.decision === 'APPROVE')) {
    return { status: 409, body: { ok: false, code: 'GATE1_REQUIRED_V12143', error: 'Gate 1 (Portal-Only Access) must be approved before Gate 2 (HR / Salary / Timing).' } };
  }
  await pool.query(`INSERT INTO samyak_onboarding_gates_v12143 (onboarding_id, gate, decision, actor_email, note) VALUES ($1,$2,$3,$4,$5)`,
    [onbId, gate, decision, viewer.email, note]);
  let finalStatus = '';
  if (decision === 'REJECT') {
    finalStatus = 'REJECTED_V12143';
    await pool.query(`UPDATE samyak_staff_onboarding_v710 SET approval_status = $2, approved_by = $3, updated_at = NOW() WHERE onboarding_id = $1`, [onbId, finalStatus, viewer.email]);
  } else if (gate === 'GATE1') {
    await finalizeOnboardingApprovalV12143(pool, row, viewer.email, deps, ''); // portal access only; HR gate still pending
  } else {
    finalStatus = 'APPROVED_ACTIVE';
    await finalizeOnboardingApprovalV12143(pool, row, viewer.email, deps, finalStatus);
  }
  return { status: 200, body: { ok: true, onboardingId: onbId, gate, decision, branchClass: cls, approvalStatus: finalStatus || cleanStr(row.approval_status), atIst: nowIstV12143() } };
}

// ---------------------------------------------------------------------------
// 3. Certificate intake & closed-branch routing
// ---------------------------------------------------------------------------
const NAME_STOP_V12143 = new Set(['kumar', 'kumari', 'singh', 'ms', 'mr', 'miss', 'smt', 'shri']);
function nameTokensV12143(v) { return cleanLow(v).replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(t => t.length > 1 && !NAME_STOP_V12143.has(t)); }
const COURSE_STOP_V12143 = new Set(['course', 'certificate', 'certification', 'and', 'with', 'the', 'of', 'in', 'for', 'advanced', 'basic', 'samyak', 'months', 'month']);
function courseTokensV12143(v) { return cleanLow(v).replace(/[^a-z0-9+#\s]/g, ' ').split(/\s+/).filter(t => t.length > 1 && !COURSE_STOP_V12143.has(t)); }

/** Pure validation of an application against an admissions row (null = not found). */
function evaluateCertChecksV12143(app, adm, ledgerDueRs) {
  const checks = [];
  const push = (key, pass, detail) => checks.push({ key, pass: Boolean(pass), detail: cleanStr(detail) });
  if (!adm) {
    push('ENROLMENT_MATCH', false, `No admission found for ${cleanStr(app.studentId) || 'blank ID'}`);
    return checks;
  }
  push('ENROLMENT_MATCH', true, cleanStr(adm.enrollment_id));
  const st = cleanStr(adm.status).toUpperCase();
  push('ADMISSION_ACTIVE', !['CANCELLED', 'VOID', 'DROPPED'].includes(st), st || 'ACTIVE');
  const a = nameTokensV12143(app.fullName), b = new Set(nameTokensV12143(adm.student_name));
  push('NAME_MATCH', a.length > 0 && a.some(t => b.has(t)), `${cleanStr(app.fullName)} vs ${cleanStr(adm.student_name)}`);
  const p4 = cleanStr(app.phone).replace(/\D/g, '').slice(-4);
  const admP4 = cleanStr(adm.mobile_last4) || cleanStr(adm.mobile_raw).replace(/\D/g, '').slice(-4);
  push('MOBILE_MATCH', Boolean(p4 && admP4 && p4 === admP4), admP4 ? `last-4 ${p4 || '—'} vs ${admP4}` : 'No mobile on admission');
  const due = Number.isFinite(Number(ledgerDueRs)) ? Number(ledgerDueRs) : Math.max(0, Number(adm.balance_due || 0));
  push('DUES_CLEARED', due <= 0, due > 0 ? `₹${Math.round(due).toLocaleString('en-IN')} due` : '₹0 due');
  const ct = courseTokensV12143(app.courseName), at = new Set(courseTokensV12143(adm.course_name));
  push('COURSE_MATCH', ct.length > 0 && ct.some(t => at.has(t)), `${cleanStr(app.courseName)} vs ${cleanStr(adm.course_name)}`);
  return checks;
}

/** Pure routing decision. */
function decideCertRouteV12143({ checks, branchClass, branchClosed, branchLabel }) {
  const allPass = (checks || []).length > 0 && checks.every(c => c.pass);
  if (branchClosed) {
    return { status: 'HO_VALIDATION_CLOSED_BRANCH', owner: routeOwnerForClassV12143(branchClass), badge: CLOSED_BADGE_V12143 };
  }
  if (!allPass) {
    return { status: 'HELD_VALIDATION', owner: routeOwnerForClassV12143(branchClass), badge: 'Held — HO Validation' };
  }
  return { status: 'PENDING_BRANCH_VERIFICATION', owner: `BRANCH:${cleanStr(branchLabel)}`, badge: 'Branch Verification' };
}

async function validateAndRouteCertV12143(pool, app, deps) {
  let adm = null;
  let enrol = cleanStr(app.studentId);
  try {
    const led = deps.ledgerV12119 || ledgerFallbackV12143;
    if (led && typeof led.resolveCanonicalEnrollmentIdV12142 === 'function') {
      enrol = (await led.resolveCanonicalEnrollmentIdV12142(pool, enrol)) || enrol;
    }
  } catch (_e) {}
  if (enrol) {
    const r = await pool.query(`SELECT enrollment_id, student_name, branch_code, course_name, status, mobile_raw, mobile_last4,
        net_payable_fee, total_paid, balance_due FROM admissions WHERE UPPER(enrollment_id) = UPPER($1) LIMIT 1`, [enrol]).catch(() => ({ rows: [] }));
    adm = r.rows && r.rows[0] ? r.rows[0] : null;
  }
  let ledgerDue = null;
  if (adm) {
    const l = await pool.query(`SELECT GREATEST(0, $2::numeric - canonical_fees_paid) AS due FROM v_canonical_student_fee_ledger WHERE enrollment_id = $1`,
      [adm.enrollment_id, Number(adm.net_payable_fee || 0)]).catch(() => ({ rows: [] }));
    if (l.rows && l.rows[0]) ledgerDue = Number(l.rows[0].due);
  }
  const checks = evaluateCertChecksV12143(app, adm, ledgerDue);
  const branchRaw = adm ? cleanStr(adm.branch_code) : cleanStr(app.branch);
  let branchLabel = branchRaw;
  try { branchLabel = (deps.samyakV700 && deps.samyakV700.humanizeBranchV734 && deps.samyakV700.humanizeBranchV734(branchRaw)) || branchRaw; } catch (_e) {}
  const branchClass = classifyBranchV12143(branchRaw, deps);
  const closedMap = await loadClosedBranchMapV12143(pool);
  const branchClosed = closedMap.has(compactKeyV12143(branchRaw)) || closedMap.has(compactKeyV12143(branchLabel));
  checks.push({ key: 'BRANCH_STATUS', pass: !branchClosed, detail: branchClosed ? `${branchLabel} is Closed` : `${branchLabel} active` });
  const route = decideCertRouteV12143({ checks: checks.filter(c => c.key !== 'BRANCH_STATUS'), branchClass, branchClosed, branchLabel });
  return { adm, enrol: adm ? adm.enrollment_id : '', checks, branchLabel, branchClass, branchClosed, route };
}

function originKeyOkV12143(req, env, expectedOriginKey) {
  const provided = cleanStr(req.headers && req.headers['x-samyak-origin-key']);
  const valid = [cleanStr(env.CF_ORIGIN_SECRET), cleanStr(env.WEBSITE_BRIDGE_ORIGIN_KEY), cleanStr(expectedOriginKey)].filter(Boolean);
  return Boolean(provided && valid.some(s => timingSafeEqV12143(provided, s)));
}

async function loadCertQueueV12143(pool, viewer, deps) {
  await ensureTablesV12143(pool);
  const arpitaKeys = buildArpitaKeySetV12143(deps);
  const items = [];
  const intake = await pool.query(`SELECT app_id, student_id, resolved_enrollment_id, full_name, course_name, branch_resolved, branch_class,
      branch_closed, checks_json, status, owner_email, badge, created_at
    FROM samyak_cert_intake_v12143 WHERE status IN ('HO_VALIDATION_CLOSED_BRANCH','HELD_VALIDATION','PENDING_BRANCH_VERIFICATION')
    ORDER BY created_at DESC LIMIT 500`).catch(() => ({ rows: [] }));
  for (const x of intake.rows || []) {
    const cls = cleanStr(x.branch_class) || 'PARTNER';
    if (!canViewerSeeClassV12143(viewer, cls)) continue;
    if (viewer.isPriyanka && cleanLow(x.owner_email) !== PRIYANKA_EMAIL_V12143) continue;
    items.push({
      source: 'WEBSITE_INTAKE', id: x.app_id, enrollmentId: x.resolved_enrollment_id || x.student_id, studentName: x.full_name,
      course: x.course_name, branch: x.branch_resolved, branchClass: cls, branchClosed: Boolean(x.branch_closed),
      status: x.status, owner: x.owner_email, badge: x.badge, checks: x.checks_json || [], createdAt: x.created_at
    });
  }
  const closedMap = await loadClosedBranchMapV12143(pool);
  if (closedMap.size) {
    const v34 = await pool.query(`SELECT cert_uid, enrollment_id, full_name, cert_course, branch, branch_canon, queue_stage, updated_at
      FROM mumbai_certificates_v34 WHERE queue_stage <> 'ISSUED' ORDER BY updated_at DESC LIMIT 3000`).catch(() => ({ rows: [] }));
    for (const x of v34.rows || []) {
      const k = cleanStr(x.branch_canon) || compactKeyV12143(x.branch);
      const closed = closedMap.get(k);
      if (!closed) continue;
      const cls = classifyBranchV12143(closed.label || x.branch, deps, arpitaKeys);
      if (!canViewerSeeClassV12143(viewer, cls)) continue;
      const owner = routeOwnerForClassV12143(cls);
      if (viewer.isPriyanka && owner !== PRIYANKA_EMAIL_V12143) continue;
      items.push({
        source: 'CERT_QUEUE_V34', id: x.cert_uid, enrollmentId: x.enrollment_id, studentName: x.full_name, course: x.cert_course,
        branch: closed.label || x.branch, branchClass: cls, branchClosed: true, status: `${x.queue_stage} → HO_VALIDATION_CLOSED_BRANCH`,
        currentStage: x.queue_stage, owner, badge: CLOSED_BADGE_V12143, createdAt: x.updated_at
      });
    }
  }
  return items;
}

// ---------------------------------------------------------------------------
// 4. Admin Pending
// ---------------------------------------------------------------------------
async function loadApprovalsPendingV12143(pool) {
  const q = async (sql) => { try { const r = await pool.query(sql); return r.rows || []; } catch (_e) { return []; } };
  const hisab = await q(`SELECT 'HISAB_CHECK' AS kind, entry_id::text AS id, CONCAT_WS(' · ', custodian, for_branch, purpose_category) AS who,
      GREATEST(COALESCE(amount_received_rs,0), COALESCE(amount_spent_rs,0)) AS amount, created_at::text AS created_at
      FROM samyak_hisab_kitab_entries_v1047 WHERE UPPER(COALESCE(checked_status,'')) = 'PENDING' ORDER BY created_at DESC LIMIT 50`);
  const corr = await q(`SELECT 'STUDENT_CORRECTION' AS kind, request_id::text AS id, CONCAT_WS(' · ', enrolment_id, student_name, field_label) AS who,
      NULL AS amount, timestamp_ist::text AS created_at
      FROM samyak_corrections_queue_v760 WHERE UPPER(COALESCE(status,'')) = 'PENDING' ORDER BY updated_at DESC NULLS LAST LIMIT 50`);
  const logged = await q(`SELECT 'LOGGED_CORRECTION' AS kind, req_id::text AS id, CONCAT_WS(' · ', enrol_id, student_name, field_name) AS who,
      NULL AS amount, created_at_ist::text AS created_at
      FROM mumbai_logged_corrections_v44 WHERE UPPER(COALESCE(status,'')) = 'PENDING' ORDER BY updated_at DESC NULLS LAST LIMIT 50`);
  const fin = await q(`SELECT 'FINANCIAL_MODIFICATION' AS kind, req_id::text AS id, CONCAT_WS(' · ', enrol_id, receipt_no, person_name, operation) AS who,
      new_amount_rs AS amount, created_at::text AS created_at
      FROM mumbai_financial_approvals_v460 WHERE UPPER(COALESCE(status,'')) LIKE 'PENDING%' ORDER BY created_at DESC LIMIT 50`);
  const jumpFor = (kind) => kind === 'HISAB_CHECK' ? { tab: 'HISAB', subTab: 'DEFAULT' }
    : kind === 'FINANCIAL_MODIFICATION' ? { tab: 'ACCOUNTS', subTab: 'CMD_MODIFICATION_APPROVALS' }
      : { tab: 'STUDENTS', subTab: 'CORRECTIONS' };
  return [...hisab, ...corr, ...logged, ...fin].map(x => ({
    group: 'APPROVALS', kind: x.kind, id: x.id, title: `${x.kind.replace(/_/g, ' ')} · ${x.who || ''}`.trim(),
    amount: x.amount == null ? null : Number(x.amount), createdAt: x.created_at, jump: jumpFor(x.kind)
  }));
}

async function buildAdminPendingV12143(pool, viewer, deps) {
  const groups = { approvals: [], onboarding: [], certificates: [] };
  if (viewer.isCmd || viewer.isMonika || viewer.isSubAdmin) groups.approvals = await loadApprovalsPendingV12143(pool);
  const onb = await loadOnboardingScopedV12143(pool, viewer, deps);
  groups.onboarding = onb.items
    .filter(x => x.actionableGates.includes(x.nextGate) || (x.nextGate !== 'DONE' && x.nextGate !== 'REJECTED' && (viewer.isCmd || viewer.isMonika || viewer.isSubAdminParity)))
    .map(x => ({ group: 'ONBOARDING', kind: x.nextGate, id: x.onboardingId, title: `${x.fullName} · ${x.role} · ${x.homeBranch}`, branchClass: x.branchClass,
      badge: x.nextGate === 'GATE1' ? 'Gate 1 · Portal Access' : x.nextGate === 'GATE2' ? 'Gate 2 · HR / Salary / Timing' : 'L1 · Partner Review',
      createdAt: x.submittedAt, jump: { tab: 'TASKS', subTab: 'ADMIN_PENDING', focus: x.onboardingId } }));
  const certs = await loadCertQueueV12143(pool, viewer, deps);
  groups.certificates = certs
    .filter(x => viewer.isCmd || viewer.isMonika || viewer.isSubAdmin || cleanLow(x.owner) === viewer.email)
    .map(x => ({ group: 'CERTIFICATES', kind: x.status, id: x.id, title: `${x.studentName || ''} · ${x.course || ''} · ${x.branch || ''}`, branchClass: x.branchClass,
      badge: x.badge, owner: x.owner, createdAt: x.createdAt, jump: { tab: 'STUDENTS', subTab: 'CERTIFICATES', focus: x.id } }));
  const counts = { approvals: groups.approvals.length, onboarding: groups.onboarding.length, certificates: groups.certificates.length };
  counts.total = counts.approvals + counts.onboarding + counts.certificates;
  return { counts, groups };
}

function canSeeAdminPendingV12143(viewer) {
  return Boolean(viewer && (viewer.isCmd || viewer.isMonika || viewer.isSubAdmin || viewer.isPriyanka || viewer.isRakesh));
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountV12143AdminPendingRoutes(app, deps = {}) {
  const getPool = deps.getPool || (() => null);
  const getEnv = deps.getEnv || (() => process.env);
  if (process.env.SAMYAK_V12143_ADMIN_PENDING === '0') return;

  const guard = (handler, allow) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewerV12143(req, deps);
    if (!viewer) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (allow && !allow(viewer)) return res.status(403).json({ ok: false, code: 'V12143_FORBIDDEN', error: 'Not available for your role.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try { return await handler(req, res, viewer, pool); } catch (e) {
      return res.status(500).json({ ok: false, error: `v12.1.43: ${e.message}` });
    }
  };

  app.get('/api/v12143/onboarding/queue', guard(async (req, res, viewer, pool) => {
    // Gate 158: ?scope=all also returns decided rows (All / Pending / Approved pills in the HR console).
    const includeDecided = cleanLow(req.query && req.query.scope) === 'all';
    const r = await loadOnboardingScopedV12143(pool, viewer, deps, { includeDecided });
    if (isZeroSalaryConsoleViewerV12143(viewer)) {
      r.items = redactZeroSalaryOnboardingV12143(r.items);
      // Priyanka: Partner-only — never reveal Brand-Owned / Arpita JV counts.
      if (viewer.isPriyanka) r.networkSplit = { BRAND_OWNED: 0, ARPITA_JV: 0, PARTNER: r.networkSplit.PARTNER };
    }
    // v12.1.69: inline non-salary Gate-1 fields (Branch · Role · Portal Access · Reporting Manager · Joining Date).
    try { r.items = await require('./samyak_v12169_release_engine').decorateGate1V12169(pool, r.items); } catch (_e) { /* fields stay as before */ }
    return res.json({ ok: true, viewerScope: viewer.isCmd ? 'CMD' : viewer.isMonika ? 'SUB_ADMIN_ALL' : viewer.isPriyanka ? 'PARTNER_L1' : viewer.isRakesh ? 'BRAND_OWNED_GATE2' : 'SUB_ADMIN_ALL', redactedView: isZeroSalaryConsoleViewerV12143(viewer), includeDecided, ...r });
  }, v => v.isCmd || v.isMonika || v.isSubAdmin || v.isPriyanka || v.isRakesh));

  app.post('/api/v12143/onboarding/act', guard(async (req, res, viewer, pool) => {
    const r = await actOnOnboardingV12143(pool, viewer, req.body || {}, deps);
    return res.status(r.status).json(r.body);
  }, v => v.isCmd || v.isMonika || v.isSubAdminParity || v.isPriyanka || v.isRakesh));

  app.get('/api/v12143/certs/intake-queue', guard(async (req, res, viewer, pool) => {
    const items = await loadCertQueueV12143(pool, viewer, deps);
    return res.json({ ok: true, count: items.length, items });
  }, v => v.isCmd || v.isMonika || v.isSubAdmin || v.isPriyanka));

  app.post('/api/v12143/certs/intake-act', guard(async (req, res, viewer, pool) => {
    await ensureTablesV12143(pool);
    const b = req.body || {};
    const appId = cleanStr(b.appId);
    const decision = cleanStr(b.decision).toUpperCase();
    if (!appId || !['VALIDATE', 'REJECT', 'HOLD'].includes(decision)) return res.status(400).json({ ok: false, error: 'appId and decision (VALIDATE|REJECT|HOLD) required.' });
    const r = await pool.query(`SELECT app_id, branch_class, owner_email, status FROM samyak_cert_intake_v12143 WHERE app_id = $1`, [appId]);
    const row = r.rows && r.rows[0];
    if (!row) return res.status(404).json({ ok: false, error: 'Application not found.' });
    const cls = cleanStr(row.branch_class) || 'PARTNER';
    const isOwner = cleanLow(row.owner_email) === viewer.email;
    if (!(viewer.isCmd || viewer.isMonika || viewer.isSubAdminParity || (isOwner && canViewerSeeClassV12143(viewer, cls)))) {
      return res.status(403).json({ ok: false, code: 'CERT_INTAKE_403_V12143', error: 'Not your queue.' });
    }
    const next = decision === 'VALIDATE' ? 'HO_VALIDATED_READY_TO_ISSUE' : decision === 'REJECT' ? 'REJECTED' : 'HELD_VALIDATION';
    await pool.query(`UPDATE samyak_cert_intake_v12143 SET status = $2, decided_by = $3, decided_note = $4, decided_at = NOW(), updated_at = NOW() WHERE app_id = $1`,
      [appId, next, viewer.email, cleanStr(b.note).slice(0, 500)]);
    return res.json({ ok: true, appId, status: next });
  }, v => v.isCmd || v.isMonika || v.isSubAdminParity || v.isPriyanka));

  app.get('/api/v12143/admin-pending', guard(async (req, res, viewer, pool) => {
    const r = await buildAdminPendingV12143(pool, viewer, deps);
    return res.json({ ok: true, viewer: { email: viewer.email, isCmd: viewer.isCmd, isMonika: viewer.isMonika, isSubAdmin: Boolean(viewer.isSubAdminParity), isPriyanka: viewer.isPriyanka, isRakesh: viewer.isRakesh }, ...r });
  }, canSeeAdminPendingV12143));

  // Public website bridge (origin key; no cookie). Path sits under the existing v1219/public exemption.
  app.post('/api/v1219/public/cert-application', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!originKeyOkV12143(req, getEnv() || {}, deps.expectedOriginKey)) {
      return res.status(403).json({ ok: false, code: 'CERT_BRIDGE_ORIGIN_KEY_403', error: 'Forbidden.' });
    }
    const ip = cleanStr(req.headers['x-forwarded-for'] || req.ip || 'unknown').split(',')[0].trim();
    const nowMs = Date.now();
    const bucket = INTAKE_RATE_V12143.get(ip) || { count: 0, start: nowMs };
    if (nowMs - bucket.start > 15 * 60 * 1000) { bucket.count = 0; bucket.start = nowMs; }
    bucket.count += 1;
    INTAKE_RATE_V12143.set(ip, bucket);
    if (bucket.count > 12) return res.status(429).json({ ok: false, error: 'Too many applications from this connection. Please try again later.' });

    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const b = req.body || {};
    const app = {
      studentId: cleanStr(b.studentId).toUpperCase().slice(0, 40), fullName: cleanStr(b.fullName).slice(0, 120),
      phone: cleanStr(b.phone).replace(/\D/g, '').slice(-10), email: cleanLow(b.email).slice(0, 160),
      courseName: cleanStr(b.courseName).slice(0, 160), branch: cleanStr(b.branch).slice(0, 100),
      certCategory: cleanStr(b.certCategory).slice(0, 90), startDate: cleanStr(b.startDate).slice(0, 30), finishDate: cleanStr(b.finishDate).slice(0, 30)
    };
    if (app.studentId.length < 3 || !app.fullName || app.phone.length !== 10 || !app.courseName) {
      return res.status(400).json({ ok: false, error: 'Student ID, full name, 10-digit mobile and course are required.' });
    }
    try {
      await ensureTablesV12143(pool);
      const dup = await pool.query(`SELECT app_id, status FROM samyak_cert_intake_v12143
        WHERE UPPER(student_id) = $1 AND phone = $2 AND LOWER(course_name) = LOWER($3) AND created_at > NOW() - INTERVAL '7 days'
        ORDER BY created_at DESC LIMIT 1`, [app.studentId, app.phone, app.courseName]);
      if (dup.rows && dup.rows[0]) {
        return res.json({ ok: true, duplicate: true, appId: dup.rows[0].app_id, status: dup.rows[0].status });
      }
      const v = await validateAndRouteCertV12143(pool, app, deps);
      const appId = cleanStr(b.appId) && /^SCERT-\d{6}-\d{4}$/.test(cleanStr(b.appId))
        ? cleanStr(b.appId)
        : `SCERT-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${crypto.randomInt(1000, 10000)}`;
      if (b.dryRun === true) return res.json({ ok: true, dryRun: true, appId, ...v.route, checks: v.checks, branchClass: v.branchClass, branchClosed: v.branchClosed });
      await pool.query(`INSERT INTO samyak_cert_intake_v12143 (app_id, source, student_id, resolved_enrollment_id, full_name, phone, email, course_name,
          branch_claimed, branch_resolved, branch_class, branch_closed, cert_category, start_date, finish_date, checks_json, status, owner_email, badge)
        VALUES ($1,'WEBSITE',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16,$17,$18)`,
        [appId, app.studentId, v.enrol, app.fullName, app.phone, app.email, app.courseName, app.branch, v.branchLabel, v.branchClass,
          v.branchClosed, app.certCategory, app.startDate, app.finishDate, JSON.stringify(v.checks), v.route.status, v.route.owner, v.route.badge]);
      return res.json({ ok: true, appId, status: v.route.status });
    } catch (e) {
      return res.status(500).json({ ok: false, error: 'Could not store the application.' });
    }
  });
}

module.exports = {
  MONIKA_EMAIL_V12143,
  PRIYANKA_EMAIL_V12143,
  RAKESH_EMAIL_V12143,
  CLOSED_BADGE_V12143,
  SALARY_KEY_RE_V12143,
  stripSalaryDeepV12143,
  isSalaryStripRequestV12143,
  createSalaryStripMiddlewareV12143,
  resolveViewerV12143,
  classifyBranchV12143,
  canViewerSeeClassV12143,
  allowedGatesV12143,
  nextGateV12143,
  projectOnboardingRowV12143,
  evaluateCertChecksV12143,
  decideCertRouteV12143,
  routeOwnerForClassV12143,
  originKeyOkV12143,
  canSeeAdminPendingV12143,
  redactZeroSalaryOnboardingV12143,
  isZeroSalaryConsoleViewerV12143,
  loadOnboardingScopedV12143,
  mountV12143AdminPendingRoutes
};
