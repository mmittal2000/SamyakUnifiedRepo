'use strict';
/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.44 — MEGA RELEASE ENGINE
 *   Track 3  Tasks hub (Only Me / Team), Certificates lifecycle pills, Settings & Config
 *            hub, Admin branch benchmarks (one canonical source: fee_receipts MTD).
 *   Track 4  staff_payment_requests 4-stage pipeline (Stage 3 = CMD ONLY, HTTP 403 for
 *            everyone else) + MM / Properties server-side RBAC field stripping.
 *   Track 5  3-tier AI auto-approval engine (Tier 1 auto after ≥6 WORKING hours —
 *            Mon–Sat 10:00–19:00 IST, clock paused overnight & Sundays; Tier 2 batch
 *            Approve All; Tier 3 blocked) + 2-step Reject/Reconsider + role-scoped digests.
 *            Runner defaults to DRY_RUN; only CMD can switch it to LIVE.
 *   Track 7  Student 360° linked data: phone-linked courses (last-10 mobile across
 *            admissions, mumbai_leados_leads_v530, mumbai_certificates_v34), journey
 *            stepper, timeline and upsell suggestions with live (PG median) fees.
 *
 * RBAC is enforced server-side only (fail-closed 403 + payload stripping). Identity:
 * verified cookie (req.samyakVerifiedEmail) + optional x-samyak-user view-as, classified
 * by samyakV700.classifyViewerAccessV700 → isEffectiveCmd. No email literal of CMD here.
 * This engine NEVER creates tables at runtime: it uses tables from
 * portal/migrations/v12144/*.sql when present (to_regclass) and falls back to memory.
 * Env var NAMES only: SAMYAK_V12144_AUTO_APPROVER_MODE, DISABLE_BG_WORKERS,
 * SAMYAK_V12144_MM_PROPS_RBAC.
 * ============================================================================ */

const VER_V12144 = 'v12.1.44';

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function mobile10(v) { return cleanStr(v).replace(/\D/g, '').slice(-10); }
function compactKey(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function nowIstLabel(ms) {
  const d = new Date((ms == null ? Date.now() : ms) + 19800000);
  return d.toISOString().slice(0, 16).replace('T', ' ') + ' IST';
}

// ---------------------------------------------------------------------------
// Named people (emails already present elsewhere in the repo; CMD is never listed)
// ---------------------------------------------------------------------------
// v12.1.57: Meghna's live login (seed_portal_access_and_staff_v445.json, v700 SUBADMIN_EMAILS_V700) was missing, so her
// approval queue resolved to [] → 403 (TKT-2026-1069 / 1070).
const MEGHNA_EMAILS_V12144 = ['smilewithmahak@gmail.com', 'meghna@samyakinfotech.com', 'meghna.samyak@gmail.com', 'meghnaagarwal0909@gmail.com'];

function loadNamedEmailsV12144(deps) {
  if (deps && deps.namedEmails) return deps.namedEmails;
  const out = { SHANKAR: [], RAKESH: [], ZAHID: [], MEGHNA: MEGHNA_EMAILS_V12144.slice(), MONIKA: [], PRIYANKA: [], GIRISH: [] };
  try {
    const cap = require('./samyak_v12116_capstone_os_engine');
    const c = cap && cap.DESIGNATED_CUSTODIANS_V12116;
    if (c) {
      out.SHANKAR = (c.shankar && c.shankar.emails) || [];
      out.RAKESH = (c.rakesh && c.rakesh.emails) || [];
      out.ZAHID = (c.zahid && c.zahid.emails) || [];
    }
  } catch (_e) { /* fail-closed: empty lists */ }
  try {
    const v43 = require('./samyak_v12143_admin_pending_onboarding_certs_engine');
    if (v43.MONIKA_EMAIL_V12143) out.MONIKA = [v43.MONIKA_EMAIL_V12143];
    if (v43.PRIYANKA_EMAIL_V12143) out.PRIYANKA = [v43.PRIYANKA_EMAIL_V12143];
    if (v43.RAKESH_EMAIL_V12143 && !out.RAKESH.includes(v43.RAKESH_EMAIL_V12143)) out.RAKESH.push(v43.RAKESH_EMAIL_V12143);
  } catch (_e) { /* ignore */ }
  try { out.GIRISH = Array.from(require('./samyak_v12135_night_build_master_engine').GIRISH_EMAILS_V12135 || []); } catch (_e) { /* v12.1.66 Partner Support head */ }
  for (const k of Object.keys(out)) out[k] = out[k].map(cleanLow);
  return out;
}

function namedKeyForEmailV12144(email, named) {
  const em = cleanLow(email);
  for (const [k, list] of Object.entries(named || {})) if ((list || []).includes(em)) return k;
  return '';
}

/** Fail-closed viewer: verified cookie identity only; view-as via x-samyak-user is classified by v700. */
function resolveViewerV12144(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  let v = null;
  try { v = deps.samyakV700.classifyViewerAccessV700(asEmail, '', real); } catch (_e) { v = null; }
  if (!v) return null;
  const email = cleanLow(v.email || real);
  const named = deps.__named || (deps.__named = loadNamedEmailsV12144(deps));
  const isCmd = Boolean(v.isEffectiveCmd);
  return {
    email,
    realEmail: real,
    isCmd,
    isSubAdmin: Boolean(v.isSubAdmin && !isCmd),
    isAccounts: Boolean(v.isAccounts),
    isAudit: Boolean(v.isAudit),
    isHr: Boolean(v.isHr),
    isPartner: Boolean(v.isPartner),
    isFranchiseTeam: Boolean(v.isFranchiseTeam),
    canSeeFranchiseB2bLeads: Boolean(v.canSeeFranchiseB2bLeads), // v12.1.75: Franchise Leads guide audience (v700 flag, read-only)
    allowedBranches: Array.isArray(v.allowedBranches) ? v.allowedBranches : [],
    named: namedKeyForEmailV12144(email, named)
  };
}

function requireViewer(req, res, deps) {
  const viewer = resolveViewerV12144(req, deps);
  if (!viewer) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12144', error: 'Sign in required.' }); return null; }
  return viewer;
}

async function tableExistsV12144(pool, name) {
  if (!pool || typeof pool.query !== 'function') return false;
  try {
    const r = await pool.query('SELECT to_regclass($1) AS t', [name]);
    return Boolean(r.rows && r.rows[0] && r.rows[0].t);
  } catch (_e) { return false; }
}

// ============================================================================
// TRACK 5 — WORKING-HOURS SLA (Mon–Sat 10:00–19:00 IST)
// ============================================================================
const IST_OFFSET_MS = 19800000;
const DAY_MS = 86400000;
const WORK_START_H = 10;
const WORK_END_H = 19;
const AUTO_APPROVE_WORKING_HOURS_V12144 = 6;
// v12.1.57: configured IST holidays pause the SLA clock like Sundays (comma list of YYYY-MM-DD; names only in docs).
function holidaySetV12144() {
  const raw = cleanStr(process.env.SAMYAK_APPROVAL_HOLIDAYS_IST);
  if (holidaySetV12144.raw !== raw) {
    holidaySetV12144.raw = raw;
    holidaySetV12144.set = new Set(raw.split(/[,\s]+/).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
  }
  return holidaySetV12144.set;
}
function holidayListV12144() { return Array.from(holidaySetV12144()).sort(); }
function isPausedDayV12144(dayStartIst) {
  if (new Date(dayStartIst).getUTCDay() === 0) return true;
  const hs = holidaySetV12144();
  return hs.size > 0 && hs.has(new Date(dayStartIst).toISOString().slice(0, 10));
}

/** Working milliseconds between two instants; the clock runs only Mon–Sat 10:00–19:00 IST. */
function workingMsBetweenV12144(startMs, endMs) {
  if (!(endMs > startMs)) return 0;
  let total = 0;
  let dayStartIst = Math.floor((startMs + IST_OFFSET_MS) / DAY_MS) * DAY_MS; // IST midnight (shifted clock)
  const endIst = endMs + IST_OFFSET_MS;
  const startIst = startMs + IST_OFFSET_MS;
  for (let guard = 0; dayStartIst < endIst && guard < 4000; guard++, dayStartIst += DAY_MS) {
    if (isPausedDayV12144(dayStartIst)) continue; // Sunday / configured holiday paused (shifted clock → IST day)
    const ws = dayStartIst + WORK_START_H * 3600000;
    const we = dayStartIst + WORK_END_H * 3600000;
    const a = Math.max(ws, startIst);
    const b = Math.min(we, endIst);
    if (b > a) total += b - a;
  }
  return total;
}

/** Instant at which `hours` working hours will have elapsed since startMs. */
function addWorkingHoursV12144(startMs, hours) {
  let need = Math.round(hours * 3600000);
  let dayStartIst = Math.floor((startMs + IST_OFFSET_MS) / DAY_MS) * DAY_MS;
  const startIst = startMs + IST_OFFSET_MS;
  for (let guard = 0; guard < 4000; guard++, dayStartIst += DAY_MS) {
    if (isPausedDayV12144(dayStartIst)) continue;
    const ws = Math.max(dayStartIst + WORK_START_H * 3600000, startIst);
    const we = dayStartIst + WORK_END_H * 3600000;
    if (we <= ws) continue;
    const avail = we - ws;
    if (avail >= need) return ws + need - IST_OFFSET_MS;
    need -= avail;
  }
  return NaN;
}

function slaCountdownV12144(createdMs, nowMs, hours = AUTO_APPROVE_WORKING_HOURS_V12144) {
  const waited = workingMsBetweenV12144(createdMs, nowMs);
  const needMs = hours * 3600000;
  const remaining = Math.max(0, needMs - waited);
  const dueAt = addWorkingHoursV12144(createdMs, hours);
  return {
    workingHoursWaited: Math.round((waited / 3600000) * 100) / 100,
    workingMsRemaining: remaining,
    eligible: remaining === 0,
    autoApproveAtMs: dueAt,
    autoApproveAtIst: Number.isFinite(dueAt) ? nowIstLabel(dueAt) : '',
    clockRunning: workingMsBetweenV12144(nowMs - 60000, nowMs) > 0
  };
}

// ============================================================================
// TRACK 5 — 3-TIER POLICY (defaults; thresholds are a CMD policy decision)
// ============================================================================
const TIER_POLICY_V12144 = {
  tier1MaxRs: 5000,
  tier2BatchMaxRs: 2000, // v12.1.50 (Gate 168): Tier 2 "Approve All" covers items ≤ ₹2,000 only; larger Tier 2 items are approved one by one
  tier3MinRs: 25000,
  tier1Constraints: new Set(['OLD_SCREENSHOT', 'SCREENSHOT_WINDOW', 'MISSING_PHYSICAL_RECEIPT', 'PROFILE_CORRECTION', 'DUE_DATE_EXTENSION', 'BATCH_TIMING']),
  tier3Constraints: new Set(['REFUND', 'SALARY_CHANGE', 'CASH_MISMATCH', 'DUPLICATE_RECEIPT', 'FEE_REDUCTION_AFTER_RECEIPT', 'SCHOLARSHIP_OVER_40_PCT', 'CERTIFICATE_WITH_DUE'])
};

const DEPT_TO_QUEUE_V12144 = {
  ACCOUNTS: 'SHANKAR', AUDIT: 'SHANKAR', EXAMS_DESK: 'PRIYANKA', HIRING: 'RAKESH', HR: 'RAKESH',
  SUB_ADMIN: 'MEGHNA', OPERATIONS: 'MONIKA', ONBOARDING: 'MONIKA', CMD: 'CMD'
};

function classifyApprovalTierBaseV12144(item) {
  const amount = num(item && item.amountRs);
  const code = cleanStr(item && item.constraintCode).toUpperCase();
  const discountPct = num(item && item.discountPct);
  const reasons = [];
  let tier = 2;
  if (amount >= TIER_POLICY_V12144.tier3MinRs) reasons.push(`₹ impact ${amount} ≥ ${TIER_POLICY_V12144.tier3MinRs}`);
  if (TIER_POLICY_V12144.tier3Constraints.has(code)) reasons.push(`policy ${code}`);
  if (discountPct > 40) reasons.push(`discount ${discountPct}% > 40%`);
  // v12.1.47 Partner No-Reduction Lock: any Partner-branch fee reduction / discount / cancel-wipe is Tier 3 → Girish / CMD.
  let partnerFeeLock = null;
  try {
    const lk = require('./samyak_v12147_partner_fee_lock').assessPartnerFeeLockV12147({
      constraintCode: code, amountRs: amount, branch: item && item.branch, ownership: item && item.ownership,
      field: item && item.fieldLabel, oldValue: item && item.oldValue, newValue: item && item.newValue
    });
    if (lk.locked) { partnerFeeLock = { tier: 3, code: lk.code, kind: lk.kind, routeTo: 'GIRISH_CMD' }; reasons.push(`${lk.label} (Partner ${lk.kind})`); }
  } catch (_eV12147) { /* lock module missing */ }
  if (reasons.length) tier = 3;
  else if (amount <= TIER_POLICY_V12144.tier1MaxRs && (TIER_POLICY_V12144.tier1Constraints.has(code) || (/SCHOLARSHIP_OVER_15_PCT/.test(code) && discountPct > 0 && discountPct <= 25))) tier = 1;
  const recommendation = tier === 3
    ? 'BLOCKED — needs a human decision; AI recommends verifying proof and the policy exception before approving.'
    : (tier === 1 ? 'Low risk & reversible — auto-approve after 6 working hours untouched.' : 'Medium risk — review the list and use Approve All for the clean ones.');
  const out = { tier, policyViolated: reasons.join('; ') || code || 'NONE', recommendation };
  if (partnerFeeLock) { out.partnerFeeLock = partnerFeeLock; out.queue = 'CMD'; out.recommendation = 'BLOCKED — Partner fee reduction (royalty impact). Girish reviews; CMD decides. Never auto-approved.'; }
  return out;
}

/** v12.1.57: the base rules above + the Gate 176 overlay (safe codes → Tier 1, proof / UTR / cash / ACL flags → Tier 3). */
function classifyApprovalTierV12144(item) {
  const base = classifyApprovalTierBaseV12144(item);
  try { return require('./samyak_v12157_approvals_parity_engine').overlayTierV12157(item, base); } catch (_e) { return base; }
}

function queueKeyForDeptV12144(dept) {
  return DEPT_TO_QUEUE_V12144[cleanStr(dept).toUpperCase()] || 'CMD';
}

/** Queue keys a viewer may see. CMD: all. Named owners: only their own. Others: none. */
function visibleQueuesV12144(viewer) {
  if (!viewer) return [];
  if (viewer.isCmd) return ['CMD', 'SHANKAR', 'RAKESH', 'MEGHNA', 'MONIKA', 'PRIYANKA'];
  // v12.1.57 Sub-Admin parity: Monika and Meghna see every queue (salary items are filtered by the v12157 engine).
  if (viewer.isSubAdmin && process.env.SAMYAK_V12157_SUBADMIN_FINAL !== '0') return ['CMD', 'SHANKAR', 'RAKESH', 'MEGHNA', 'MONIKA', 'PRIYANKA'];
  if (['SHANKAR', 'RAKESH', 'MEGHNA', 'MONIKA', 'PRIYANKA'].includes(viewer.named)) return [viewer.named];
  return [];
}

function projectApprovalRowV12144(r, nowMs) {
  const payload = (r && r.payload_json && typeof r.payload_json === 'object') ? r.payload_json : {};
  const createdMs = new Date(r.created_at || Date.now()).getTime();
  const item = {
    id: cleanStr(r.issue_id),
    source: 'mumbai_dept_issues_v770',
    department: cleanStr(r.department),
    queue: queueKeyForDeptV12144(r.department),
    status: cleanStr(r.status),
    branch: cleanStr(r.branch),
    enrolmentId: cleanStr(r.enrolment_id),
    formId: cleanStr(r.form_id),
    formType: cleanStr(r.form_type),
    amountRs: num(r.amount_rs),
    submitter: cleanStr(r.raised_by_email),
    constraintCode: cleanStr(payload.constraintCode || payload.code),
    discountPct: num(payload.discountPct || payload.scholarshipPct),
    nonBlocking: payload.nonBlocking === true || payload.nonBlocking === 'true',
    createdAtIst: nowIstLabel(createdMs)
  };
  Object.assign(item, classifyApprovalTierV12144(item));
  item.sla = slaCountdownV12144(createdMs, nowMs);
  item.autoEligibleNow = item.tier === 1 && item.sla.eligible;
  return item;
}

function buildRoleDigestV12144(items, queueKey) {
  const mine = (items || []).filter(i => queueKey === 'ALL' || i.queue === queueKey);
  const t = n => mine.filter(i => i.tier === n);
  return {
    queue: queueKey,
    generatedAtIst: nowIstLabel(),
    total: mine.length,
    tier1AutoPending: t(1).length,
    tier1EligibleNow: t(1).filter(i => i.autoEligibleNow).length,
    tier2BatchReady: t(2).length,
    tier3Blocked: t(3).length,
    tier3ImpactRs: t(3).reduce((a, i) => a + i.amountRs, 0),
    top: mine.slice(0, 10).map(i => ({ id: i.id, tier: i.tier, amountRs: i.amountRs, branch: i.branch, policyViolated: i.policyViolated }))
  };
}

const RUNTIME_V12144 = {
  runnerMode: /^LIVE$/i.test(cleanStr(process.env.SAMYAK_V12144_AUTO_APPROVER_MODE)) ? 'LIVE' : 'DRY_RUN',
  lastRun: null,
  lastDigests: {},
  memActions: [],
  memSpr: new Map()
};

async function loadPendingApprovalsV12144(pool, nowMs) {
  if (!pool) return [];
  const r = await pool.query(
    `SELECT issue_id, created_at, department, status, branch, enrolment_id, form_id, form_type, amount_rs, raised_by_email, payload_json
       FROM mumbai_dept_issues_v770
      WHERE status = 'PENDING_DEPT_APPROVAL'
      ORDER BY created_at ASC
      LIMIT 2000`);
  return (r.rows || []).map(x => projectApprovalRowV12144(x, nowMs));
}

async function recordActionV12144(client, rec) {
  const row = Object.assign({ actionId: `AAA-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` }, rec);
  if (client && await tableExistsV12144(client, 'samyak_v12144_auto_approval_actions')) {
    await client.query(
      `INSERT INTO samyak_v12144_auto_approval_actions
         (action_id, source_table, source_id, tier, decision, owner_queue, amount_rs, working_hours_waited, before_json, after_json, reversible, actor_email, reason)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11,$12,$13)`,
      [row.actionId, row.sourceTable, row.sourceId, row.tier, row.decision, row.queue || '', row.amountRs || 0,
        row.workingHoursWaited || 0, JSON.stringify(row.before || {}), JSON.stringify(row.after || {}),
        row.reversible !== false, row.actor || 'system_v12144_ai_approver', row.reason || '']);
  } else {
    RUNTIME_V12144.memActions.unshift(row);
    RUNTIME_V12144.memActions.length = Math.min(RUNTIME_V12144.memActions.length, 2000);
  }
  return row;
}

/** One approver tick. DRY_RUN (default) only reports what it would approve. */
async function runAutoApproverTickV12144(pool, opts = {}) {
  const nowMs = opts.nowMs || Date.now();
  // v12.1.60 (Gate 179): the CMD pill's PostgreSQL-persisted mode wins on every instance; re-read before each tick.
  let resolvedMode = RUNTIME_V12144.runnerMode;
  if (!opts.mode && typeof RUNTIME_V12144.modeResolverV12160 === 'function') {
    try { resolvedMode = (await RUNTIME_V12144.modeResolverV12160()) || resolvedMode; } catch (_e) { /* keep in-memory mode */ }
  }
  const mode = opts.mode || resolvedMode;
  const report = { version: VER_V12144, mode, atIst: nowIstLabel(nowMs), considered: 0, eligible: 0, approved: 0, wouldApprove: [] };
  if (!pool) { report.skipped = 'NO_POOL'; return report; }
  // v12.1.57: enriched queue (canonical due for certificates, probe rows dropped, human holds honoured).
  let items;
  try { items = await require('./samyak_v12157_approvals_parity_engine').loadQueueV12157(pool, nowMs, opts.deps || {}); } catch (_e) { items = await loadPendingApprovalsV12144(pool, nowMs); }
  report.considered = items.length;
  const eligible = items.filter(i => i.autoEligibleNow);
  report.eligible = eligible.length;
  for (const it of eligible.slice(0, 100)) {
    if (mode !== 'LIVE') { report.wouldApprove.push({ id: it.id, amountRs: it.amountRs, queue: it.queue, waitedH: it.sla.workingHoursWaited }); continue; }
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    if (!client) break;
    try {
      await client.query('BEGIN');
      const cur = await client.query(`SELECT issue_id, status, payload_json FROM mumbai_dept_issues_v770 WHERE issue_id = $1 FOR UPDATE`, [it.id]);
      const row = cur.rows && cur.rows[0];
      if (!row || row.status !== 'PENDING_DEPT_APPROVAL' || (row.payload_json && row.payload_json.v12157Hold === true)) { await client.query('ROLLBACK'); continue; }
      await client.query(
        `UPDATE mumbai_dept_issues_v770
            SET status = 'AUTO_APPROVED_V12144',
                payload_json = COALESCE(payload_json,'{}'::jsonb) || jsonb_build_object('v12144AutoApprovedAt', $2::text, 'v12144Tier', 1)
          WHERE issue_id = $1`, [it.id, nowIstLabel(nowMs)]);
      await recordActionV12144(client, {
        sourceTable: 'mumbai_dept_issues_v770', sourceId: it.id, tier: 1, decision: 'AUTO_APPROVED', queue: it.queue,
        amountRs: it.amountRs, workingHoursWaited: it.sla.workingHoursWaited,
        before: { status: 'PENDING_DEPT_APPROVAL' }, after: { status: 'AUTO_APPROVED_V12144' }, reversible: true,
        reason: `Tier 1 auto-approval after ${it.sla.workingHoursWaited} working hours untouched`
      });
      await client.query('COMMIT');
      report.approved++;
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      report.error = cleanStr(e && e.message).slice(0, 200);
    } finally { client.release(); }
  }
  RUNTIME_V12144.lastRun = report;
  return report;
}

// ============================================================================
// TRACK 4 — STAFF PAYMENT REQUESTS (4-stage state machine)
// ============================================================================
const SPR_STATUSES_V12144 = ['PENDING_SHANKAR_SCRUTINY', 'RETURNED_TO_STAFF', 'PENDING_CMD_APPROVAL', 'CMD_REJECTED',
  'APPROVED_PENDING_PAYMENT', 'PAID', 'SHANKAR_REJECTED'];

/**
 * Pure transition function. Returns { ok, httpStatus, code, error, next }.
 * Stage 3 (PENDING_CMD_APPROVAL → APPROVE / REJECT) is CMD-only: anyone else gets 403.
 */
function transitionSprV12144(row, action, viewer, body = {}) {
  const act = cleanStr(action).toUpperCase();
  const st = cleanStr(row && row.status);
  const isCmd = Boolean(viewer && viewer.isCmd);
  const isShankar = Boolean(viewer && viewer.named === 'SHANKAR');
  const isRequester = Boolean(viewer && row && cleanLow(row.requester_email) === cleanLow(viewer.email));
  const deny = (code, error) => ({ ok: false, httpStatus: 403, code, error });
  const bad = (code, error) => ({ ok: false, httpStatus: 400, code, error });
  const reason = cleanStr(body.reason || body.note);

  if (st === 'PENDING_CMD_APPROVAL') {
    if (!isCmd) return deny('SPR_STAGE3_CMD_ONLY', 'Stage 3 approval is restricted to CMD.');
    if (act === 'APPROVE') return { ok: true, next: { status: 'APPROVED_PENDING_PAYMENT', cmd_note: reason } };
    if (act === 'REJECT') return reason ? { ok: true, next: { status: 'CMD_REJECTED', reject_reason: reason, cmd_note: reason } } : bad('SPR_REASON_REQUIRED', 'Reason is required to reject.');
    return bad('SPR_BAD_ACTION', `Action ${act} is not valid at ${st}.`);
  }
  if (st === 'PENDING_SHANKAR_SCRUTINY') {
    if (!isShankar && !isCmd) return deny('SPR_STAGE2_SHANKAR_ONLY', 'Stage 2 scrutiny is restricted to Shankar (Accounts).');
    if (act === 'FORWARD') return { ok: true, next: { status: 'PENDING_CMD_APPROVAL', shankar_note: reason } };
    if (act === 'RETURN') return reason ? { ok: true, next: { status: 'RETURNED_TO_STAFF', shankar_note: reason } } : bad('SPR_NOTE_REQUIRED', 'Tell the staff member what to fix.');
    if (act === 'REJECT') return reason ? { ok: true, next: { status: 'SHANKAR_REJECTED', reject_reason: reason, shankar_note: reason } } : bad('SPR_REASON_REQUIRED', 'Reason is required to reject.');
    return bad('SPR_BAD_ACTION', `Action ${act} is not valid at ${st}.`);
  }
  if (st === 'APPROVED_PENDING_PAYMENT') {
    if (!isShankar && !isCmd) return deny('SPR_STAGE4_SHANKAR_ONLY', 'Stage 4 payment is restricted to Shankar (Accounts).');
    if (act === 'PAY') {
      const mode = cleanStr(body.paymentMode).toUpperCase();
      const utr = cleanStr(body.paymentUtr);
      const proof = cleanStr(body.paymentProofUrl);
      if (!mode || !utr || !proof) return bad('SPR_PAYMENT_PROOF_REQUIRED', 'Payment mode, UTR / reference and proof are all required.');
      return { ok: true, next: { status: 'PAID', payment_mode: mode, payment_utr: utr.slice(0, 80), payment_proof_url: proof.slice(0, 600), paid_at: new Date().toISOString() } };
    }
    if (act === 'REJECT') return reason ? { ok: true, next: { status: 'SHANKAR_REJECTED', reject_reason: reason } } : bad('SPR_REASON_REQUIRED', 'Reason is required to reject.');
    return bad('SPR_BAD_ACTION', `Action ${act} is not valid at ${st}.`);
  }
  if (st === 'RETURNED_TO_STAFF') {
    if (!isRequester) return deny('SPR_REQUESTER_ONLY', 'Only the requester can resubmit.');
    if (act !== 'RESUBMIT') return bad('SPR_BAD_ACTION', `Action ${act} is not valid at ${st}.`);
    const next = { status: 'PENDING_SHANKAR_SCRUTINY' };
    if (body.amountRs != null) { const a = num(body.amountRs); if (!(a > 0 && a <= 5000000)) return bad('SPR_BAD_AMOUNT', 'Amount must be between ₹1 and ₹50,00,000.'); next.amount_rs = a; }
    if (body.purpose) next.purpose = cleanStr(body.purpose).slice(0, 1000);
    if (body.billUrl) next.bill_url = cleanStr(body.billUrl).slice(0, 600);
    return { ok: true, next };
  }
  return bad('SPR_TERMINAL', `Request is already ${st}.`);
}

function validateNewSprV12144(body) {
  const amount = num(body && body.amountRs);
  const purpose = cleanStr(body && body.purpose);
  if (!(amount > 0 && amount <= 5000000)) return 'Amount must be between ₹1 and ₹50,00,000.';
  if (purpose.length < 8) return 'Describe the purpose (at least 8 characters).';
  if (!cleanStr(body && body.branch)) return 'Branch is required.';
  return '';
}

function sprVisibleToV12144(row, viewer) {
  if (!row || !viewer) return false;
  if (viewer.isCmd) return true;
  if (cleanLow(row.requester_email) === cleanLow(viewer.email)) return true;
  if (viewer.named === 'SHANKAR') return true;
  return false;
}

function projectSprV12144(row, viewer) {
  const out = {
    requestId: row.request_id, requesterEmail: row.requester_email, requesterName: row.requester_name, branch: row.branch,
    category: row.category, purpose: row.purpose, amountRs: num(row.amount_rs), payeeName: row.payee_name,
    payeeUpiOrBank: row.payee_upi_or_bank, billUrl: row.bill_url, status: row.status, shankarNote: row.shankar_note,
    cmdNote: row.cmd_note, paymentMode: row.payment_mode, paymentUtr: row.payment_utr, paymentProofUrl: row.payment_proof_url,
    rejectReason: row.reject_reason, paidAt: row.paid_at, createdAt: row.created_at, updatedAt: row.updated_at,
    auditLog: Array.isArray(row.audit_log) ? row.audit_log : []
  };
  out.stage = ({ PENDING_SHANKAR_SCRUTINY: 2, RETURNED_TO_STAFF: 1, PENDING_CMD_APPROVAL: 3, APPROVED_PENDING_PAYMENT: 4 })[row.status] || 5;
  out.canAct = Boolean(viewer && (
    (row.status === 'PENDING_CMD_APPROVAL' && viewer.isCmd) ||
    (['PENDING_SHANKAR_SCRUTINY', 'APPROVED_PENDING_PAYMENT'].includes(row.status) && (viewer.named === 'SHANKAR' || viewer.isCmd)) ||
    (row.status === 'RETURNED_TO_STAFF' && cleanLow(row.requester_email) === cleanLow(viewer.email))));
  return out;
}

// ============================================================================
// TRACK 4 — MM / PROPERTIES RBAC (server-side stripping, never CSS hiding)
// ============================================================================
const MM_PROP_PATH_RE_V12144 = /^\/api\/v\d+\/mm\/propert/i;
const MM_FINANCE_KEY_RE_V12144 = /(rent|emi|yield|valuation|deposit|loan|price|market_?value|purchase|income|interest|outstanding|profit|roi|cost_?basis|appreciation)/i;
const MM_FINANCE_ALLOWED_FOR_OPS_V12144 = /^(maintenance_?bills?|maintenance_?bills_?json|maintenancebills)$/i;

function mmPropTierV12144(viewer) {
  if (!viewer) return 'DENIED';
  if (viewer.isCmd) return 'CMD_FULL';
  if (viewer.named === 'SHANKAR') return 'SHANKAR_MANAGER';
  if (viewer.named === 'RAKESH' || viewer.named === 'ZAHID') return 'OPS_NO_FINANCE';
  return 'DENIED';
}

function stripMmFinanceDeepV12144(input) {
  let budget = 200000;
  const seen = new WeakSet();
  const walk = (node, depth) => {
    if (budget-- <= 0 || depth > 12 || node == null || typeof node !== 'object') return node;
    if (seen.has(node)) return node;
    seen.add(node);
    if (Array.isArray(node)) { for (let i = 0; i < node.length; i++) node[i] = walk(node[i], depth + 1); return node; }
    for (const k of Object.keys(node)) {
      if (MM_FINANCE_KEY_RE_V12144.test(k) && !MM_FINANCE_ALLOWED_FOR_OPS_V12144.test(k)) { delete node[k]; continue; }
      if (k === 'canViewRent' || k === 'canLogRent') { node[k] = false; continue; }
      node[k] = walk(node[k], depth + 1);
    }
    return node;
  };
  try { return walk(input, 0); } catch (_e) { return input; }
}

function bodyHasFinanceKeysV12144(body) {
  if (!body || typeof body !== 'object') return false;
  const stack = [[body, 0]];
  while (stack.length) {
    const [n, d] = stack.pop();
    if (!n || typeof n !== 'object' || d > 6) continue;
    for (const k of Object.keys(n)) {
      if (MM_FINANCE_KEY_RE_V12144.test(k) && !MM_FINANCE_ALLOWED_FOR_OPS_V12144.test(k)) return true;
      if (n[k] && typeof n[k] === 'object') stack.push([n[k], d + 1]);
    }
  }
  return false;
}

function createMmPropertiesRbacMiddlewareV12144(deps) {
  return function mmPropsRbacV12144(req, res, next) {
    if (process.env.SAMYAK_V12144_MM_PROPS_RBAC === '0') return next();
    if (!MM_PROP_PATH_RE_V12144.test(cleanStr(req.path))) return next();
    const viewer = resolveViewerV12144(req, deps);
    const tier = mmPropTierV12144(viewer);
    if (tier === 'DENIED') {
      return res.status(viewer ? 403 : 401).json({ ok: false, code: 'MM_PROPERTIES_FORBIDDEN_V12144', error: 'MM / Properties is restricted to CMD, Shankar, Rakesh and Zahid.' });
    }
    const method = cleanStr(req.method).toUpperCase();
    const isDelete = method === 'DELETE' || /\/(delete|remove|archive)(\/|$)/i.test(req.path) || /^(delete|remove)$/i.test(cleanStr(req.body && req.body.action));
    const touchesValuation = method !== 'GET' && req.body && typeof req.body === 'object' && Object.keys(req.body).some(k => /valuation|market_?value|purchase_?price/i.test(k));
    if ((isDelete || touchesValuation) && tier !== 'CMD_FULL') {
      return res.status(403).json({ ok: false, code: 'MM_PROPERTIES_CMD_ONLY_V12144', error: 'Delete and valuation changes are reserved for CMD.' });
    }
    if (tier === 'OPS_NO_FINANCE') {
      if (method !== 'GET' && bodyHasFinanceKeysV12144(req.body)) {
        return res.status(403).json({ ok: false, code: 'MM_PROPERTIES_FINANCE_FORBIDDEN_V12144', error: 'Rent / EMI / yield / valuation fields are not editable for your role.' });
      }
      const origJson = res.json.bind(res);
      res.json = payload => origJson(stripMmFinanceDeepV12144(payload));
    }
    return next();
  };
}

// ============================================================================
// TRACK 3 — CERTIFICATE LIFECYCLE STAGE PILLS
// ============================================================================
const CERT_STAGE_PILLS_V12144 = [
  { id: 'ALL', label: 'All' },
  { id: 'APPLIED', label: 'Applied' },
  { id: 'BRANCH_VERIFICATION', label: 'Branch Verification', note: 'includes Closed-Branch → Monika / Priyanka' },
  { id: 'ON_HOLD', label: 'On Hold' },
  { id: 'REJECTED', label: 'Rejected' },
  { id: 'APPROVED_READY', label: 'Approved / Ready' },
  { id: 'ISSUED_DISPATCHED', label: 'Issued / Dispatched' }
];

function certPillForRowV12144(queueStage, rowJson) {
  const qs = cleanStr(queueStage).toUpperCase();
  const st = cleanStr(rowJson && (rowJson.status || rowJson.certStatus || rowJson.stage)).toUpperCase();
  if (/REJECT/.test(qs) || /REJECT/.test(st)) return 'REJECTED';
  if (/ISSUED|DISPATCH|DELIVER|PRINTED/.test(qs) || /ISSUED|DISPATCH|DELIVER/.test(st)) return 'ISSUED_DISPATCHED';
  if (/HOLD/.test(qs) || /HOLD/.test(st)) return 'ON_HOLD';
  if (/BRANCH/.test(qs) || /BRANCH_VERIF|PENDING_VERIF/.test(st)) return 'BRANCH_VERIFICATION';
  if (/APPROVED|READY/.test(st) || /ADMIN_QUEUE/.test(qs) && /APPROVED|READY/.test(st)) return 'APPROVED_READY';
  return 'APPLIED';
}

// ============================================================================
// TRACK 7 — UPSELL LADDER (course families → next courses; fees are looked up live)
// ============================================================================
const UPSELL_LADDER_V12144 = [
  { match: /rs-?cit|basic|ccc|computer fundamental/i, next: ['Tally Prime with GST', 'Advanced Excel', 'DCA / ADCA'] },
  { match: /tally|gst|account/i, next: ['Advanced Excel', 'SAP FICO', 'Income Tax & TDS'] },
  { match: /excel|mis|data analy/i, next: ['Power BI', 'Python for Data Analysis', 'SQL'] },
  { match: /python|java|c\+\+|programming/i, next: ['Full Stack Development', 'Data Science', 'Django / Flask'] },
  { match: /graphic|photoshop|coreldraw|design/i, next: ['UI/UX Design', 'Video Editing', 'Digital Marketing'] },
  { match: /digital marketing|seo/i, next: ['Advanced Social Media Ads', 'Graphic Design', 'Video Editing'] },
  { match: /web|html|full stack/i, next: ['React JS', 'Node JS', 'Data Science'] },
  { match: /.*/, next: ['Advanced Excel', 'Tally Prime with GST', 'Digital Marketing'] }
];

function upsellCandidatesV12144(courseNames) {
  const taken = new Set((courseNames || []).map(compactKey));
  const out = [];
  for (const c of courseNames || []) {
    const rule = UPSELL_LADDER_V12144.find(r => r.match.test(c));
    for (const n of (rule ? rule.next : [])) if (!taken.has(compactKey(n)) && !out.includes(n)) out.push(n);
  }
  if (!out.length) for (const n of UPSELL_LADDER_V12144[UPSELL_LADDER_V12144.length - 1].next) if (!taken.has(compactKey(n))) out.push(n);
  return out.slice(0, 4);
}

function journeyStepsV12144(ctx) {
  const steps = [
    { id: 'ENQUIRY', label: 'Enquiry', done: Boolean(ctx.hasLead || ctx.hasAdmission) },
    { id: 'ADMISSION', label: 'Admission', done: Boolean(ctx.hasAdmission) },
    { id: 'FEE_STARTED', label: 'Fee Paid', done: ctx.totalPaid > 0 },
    { id: 'FULLY_PAID', label: 'Fully Paid', done: ctx.hasAdmission && ctx.balanceDue <= 0 && ctx.totalPaid > 0 },
    { id: 'CERT_APPLIED', label: 'Certificate Applied', done: ctx.certCount > 0 },
    { id: 'CERT_ISSUED', label: 'Certificate Issued', done: ctx.certIssued > 0 }
  ];
  const current = steps.findIndex(s => !s.done);
  return { steps, currentIndex: current === -1 ? steps.length : current };
}

function canViewStudentBranchV12144(viewer, branch) {
  if (!viewer) return false;
  if (viewer.isCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit) return true;
  const list = viewer.allowedBranches || [];
  if (!list.length) return !viewer.isPartner; // staff without a branch list keeps existing behaviour; partners fail closed
  const k = compactKey(branch);
  return list.some(b => compactKey(b) === k || compactKey(b) === 'all');
}

function maskMobileV12144(m10, viewer) {
  if (!m10) return '';
  if (viewer && (viewer.isCmd || viewer.isSubAdmin)) return m10;
  return `XXXXXX${m10.slice(-4)}`;
}

// ============================================================================
// ROUTES
// ============================================================================
function mountV12144MegaReleaseRoutes(app, deps) {
  const getPool = () => (typeof deps.getPool === 'function' ? deps.getPool() : null);

  // ---------------- Track 3: Tasks hub ----------------
  app.get('/api/v12144/tasks/hub', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    const view = cleanStr(req.query.view || 'ONLY_ME').toUpperCase();
    if (view === 'TEAM' && !(viewer.isCmd || viewer.isSubAdmin)) {
      return res.status(403).json({ ok: false, code: 'TASKS_TEAM_VIEW_ADMIN_ONLY_V12144', error: 'Team / All Pending is for CMD and Admins.' });
    }
    const pool = getPool();
    const counts = { CERTIFICATES: 0, CORRECTIONS: 0, APPROVALS: 0, ONBOARDING: 0, TICKETS: 0, ASSIGNED: 0, STAFF_PAYMENTS: 0 };
    const unavailable = [];
    const q = async (key, sql, params) => {
      if (!pool) { unavailable.push(key); return; }
      try { const r = await pool.query(sql, params); counts[key] = num(r.rows && r.rows[0] && r.rows[0].n); } catch (_e) { unavailable.push(key); }
    };
    const team = view === 'TEAM';
    const me = viewer.email;
    const queues = visibleQueuesV12144(viewer);
    await Promise.all([
      q('CERTIFICATES', `SELECT COUNT(*)::int AS n FROM mumbai_certificates_v34 WHERE queue_stage IN ('BRANCH_QUEUE','ADMIN_QUEUE','HOLD','HOLD_QUEUE')${team || viewer.isCmd || viewer.isSubAdmin ? '' : ' AND FALSE'}`, []),
      q('CORRECTIONS', `SELECT COUNT(*)::int AS n FROM samyak_submitted_forms_v751 WHERE form_type = 'DATA_FEE_CORRECTION' AND settled = FALSE
          AND UPPER(COALESCE(settlement_status,'')) NOT IN ('VOID','REJECTED','CANCELLED')${team ? '' : ' AND LOWER(submitted_by) = $1'}`, team ? [] : [me]),
      q('APPROVALS', `SELECT COUNT(*)::int AS n FROM mumbai_dept_issues_v770 WHERE status = 'PENDING_DEPT_APPROVAL'${team || viewer.isCmd ? '' : ' AND FALSE'}`, []),
      q('ONBOARDING', `SELECT COUNT(*)::int AS n FROM samyak_staff_onboarding_v710 WHERE approval_status ~* '^PENDING'${team || viewer.isCmd || viewer.isSubAdmin || viewer.isHr || ['MONIKA', 'PRIYANKA', 'RAKESH'].includes(viewer.named) ? '' : ' AND FALSE'}`, []),
      q('TICKETS', `SELECT COUNT(*)::int AS n FROM samyak_v1219_tickets WHERE status IN ('OPEN','IN_PROGRESS','NEW')${team ? '' : ' AND (LOWER(reporter_email) = $1 OR $1 = ANY(assigned_to_emails))'}`, team ? [] : [me])
    ]);
    // Approvals for named queue owners are computed from the policy queue mapping (not raw department).
    if (!team && !viewer.isCmd && queues.length && pool) {
      try { counts.APPROVALS = (await loadPendingApprovalsV12144(pool, Date.now())).filter(i => queues.includes(i.queue)).length; } catch (_e) { unavailable.push('APPROVALS'); }
    }
    if (pool && await tableExistsV12144(pool, 'staff_payment_requests')) {
      try {
        const r = await pool.query(
          team || viewer.isCmd
            ? `SELECT COUNT(*)::int AS n FROM staff_payment_requests WHERE status IN ('PENDING_SHANKAR_SCRUTINY','PENDING_CMD_APPROVAL','APPROVED_PENDING_PAYMENT','RETURNED_TO_STAFF')`
            : (viewer.named === 'SHANKAR'
              ? `SELECT COUNT(*)::int AS n FROM staff_payment_requests WHERE status IN ('PENDING_SHANKAR_SCRUTINY','APPROVED_PENDING_PAYMENT')`
              : `SELECT COUNT(*)::int AS n FROM staff_payment_requests WHERE LOWER(requester_email) = $1 AND status NOT IN ('PAID','CMD_REJECTED','SHANKAR_REJECTED')`),
          team || viewer.isCmd || viewer.named === 'SHANKAR' ? [] : [me]);
        counts.STAFF_PAYMENTS = num(r.rows[0].n);
      } catch (_e) { unavailable.push('STAFF_PAYMENTS'); }
    } else {
      counts.STAFF_PAYMENTS = Array.from(RUNTIME_V12144.memSpr.values()).filter(r => sprVisibleToV12144(r, viewer) && !['PAID', 'CMD_REJECTED', 'SHANKAR_REJECTED'].includes(r.status)).length;
    }
    return res.json({
      ok: true,
      version: VER_V12144,
      view: team ? 'TEAM' : 'ONLY_ME',
      canSeeTeam: Boolean(viewer.isCmd || viewer.isSubAdmin),
      zeroSalaryOnboarding: ['MONIKA', 'PRIYANKA'].includes(viewer.named),
      isAuditTeam: Boolean(viewer.isAudit || viewer.isCmd || viewer.named === 'SHANKAR'),
      subTabs: [
        { id: 'CERTIFICATES', label: '🎓 Certificates', count: counts.CERTIFICATES },
        { id: 'CORRECTIONS', label: '✏ Corrections', count: counts.CORRECTIONS },
        { id: 'APPROVALS', label: '✅ Approvals', count: counts.APPROVALS },
        { id: 'ONBOARDING', label: '🧑‍💼 Onboarding', count: counts.ONBOARDING },
        { id: 'TICKETS', label: '🎫 Tickets & Issues', count: counts.TICKETS },
        { id: 'STAFF_PAYMENTS', label: '💸 Staff Payments', count: counts.STAFF_PAYMENTS }
      ],
      assignedTasks: { id: 'ASSIGNED', label: '📌 Assigned Tasks', source: '/api/v890/my-actions' },
      unavailable
    });
  });

  // ---------------- Track 3: Certificates lifecycle ----------------
  app.get('/api/v12144/certificates/lifecycle', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    if (viewer.isPartner && !viewer.allowedBranches.length) return res.status(403).json({ ok: false, code: 'CERT_LIFECYCLE_FORBIDDEN_V12144', error: 'No branch access.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const stage = cleanStr(req.query.stage || 'ALL').toUpperCase();
    const qtext = cleanLow(req.query.q).slice(0, 60);
    const r = await pool.query(
      `SELECT cert_uid, queue_stage, enrollment_id, full_name, cert_course, branch, is_brand_owned, submit_ms, row_json
         FROM mumbai_certificates_v34
        WHERE ($1 = '' OR search_hay ILIKE '%' || $1 || '%')
        ORDER BY submit_ms DESC LIMIT 3000`, [qtext]).catch(() => ({ rows: [] }));
    const counts = Object.fromEntries(CERT_STAGE_PILLS_V12144.map(p => [p.id, 0]));
    const items = [];
    for (const row of r.rows || []) {
      if (!canViewStudentBranchV12144(viewer, row.branch)) continue;
      const rj = row.row_json && typeof row.row_json === 'object' ? row.row_json : {};
      const pill = certPillForRowV12144(row.queue_stage, rj);
      const closedBranch = /closed/i.test(cleanStr(rj.branchStatus || rj.closedBadge || ''));
      counts.ALL++; counts[pill]++;
      if (stage !== 'ALL' && stage !== pill) continue;
      if (items.length < 300) {
        items.push({
          certUid: row.cert_uid, pill, queueStage: row.queue_stage, enrollmentId: row.enrollment_id, name: row.full_name,
          course: row.cert_course, branch: row.branch, brandOwned: Boolean(row.is_brand_owned),
          closedBranchRoute: closedBranch && pill === 'BRANCH_VERIFICATION' ? 'MONIKA / PRIYANKA' : ''
        });
      }
    }
    return res.json({ ok: true, version: VER_V12144, stage, pills: CERT_STAGE_PILLS_V12144.map(p => Object.assign({}, p, { count: counts[p.id] })), items });
  });

  // ---------------- Track 3: Settings & Config hub ----------------
  app.get('/api/v12144/settings/hub', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    if (!(viewer.isCmd || viewer.isSubAdmin)) return res.status(403).json({ ok: false, code: 'SETTINGS_ADMIN_ONLY_V12144', error: 'Settings & Config is for CMD and Admins.' });
    const pool = getPool();
    let branchCounts = null;
    if (pool) {
      try {
        const r = await pool.query(`SELECT COALESCE(ownership_group,'UNKNOWN') AS g, COUNT(DISTINCT branch_code)::int AS n FROM admissions GROUP BY 1 ORDER BY 2 DESC`);
        branchCounts = r.rows;
      } catch (_e) { branchCounts = null; }
    }
    return res.json({
      ok: true,
      version: VER_V12144,
      canEdit: viewer.isCmd,
      subTabs: [
        { id: 'BRANCHES', label: '🏢 Branches', ownershipGroups: branchCounts, deepLink: { tab: 'ADMIN', subTab: 'BRANCHES' } },
        { id: 'PEOPLE_ACCESS', label: '👥 People & Access', deepLink: { tab: 'ADMIN', subTab: 'USERS' } },
        { id: 'RULES', label: '📏 Portal Rules & Parameters', autoApprover: { mode: RUNTIME_V12144.runnerMode, tier1MaxRs: TIER_POLICY_V12144.tier1MaxRs, tier3MinRs: TIER_POLICY_V12144.tier3MinRs, workingHours: 'Mon–Sat 10:00–19:00 IST', autoAfterWorkingHours: AUTO_APPROVE_WORKING_HOURS_V12144 } },
        { id: 'INTEGRATIONS', label: '🔌 Integrations & Automations', items: ['PG→Sheets 1-way outbox', 'Bolna AI 74138.10777', 'Public profile enrichment (kill switch)', '11:00 IST approval digests'] }
      ]
    });
  });

  // ---------------- Track 3: Admin branch benchmarks ----------------
  app.get('/api/v12144/admin/branch-benchmarks', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    if (!(viewer.isCmd || viewer.isSubAdmin)) return res.status(403).json({ ok: false, code: 'BENCHMARKS_ADMIN_ONLY_V12144', error: 'Branch benchmarks are for CMD and Admins.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const targets = new Map();
    for (const t of ((deps.samyakV700 && deps.samyakV700.ARPITA_BRANCH_BENCHMARKS_V700) || [])) {
      const tgt = num(t.monthlyTargetRs || t.targetRs || t.target);
      if (tgt > 0) targets.set(compactKey(t.branch), tgt);
    }
    const r = await pool.query(
      `SELECT branch, COALESCE(SUM(amount),0)::numeric AS collected
         FROM fee_receipts
        WHERE receipt_date >= date_trunc('month', (NOW() AT TIME ZONE 'Asia/Kolkata'))::date
        GROUP BY branch ORDER BY 2 DESC`).catch(() => ({ rows: [] }));
    const items = (r.rows || []).map(x => {
      const target = targets.get(compactKey(x.branch)) || 0;
      const collected = Math.round(num(x.collected));
      return { branch: x.branch, collectedRs: collected, targetRs: target || null, pctOfTarget: target ? Math.round((collected / target) * 1000) / 10 : null, gapRs: target ? Math.max(0, target - collected) : null };
    });
    return res.json({ ok: true, version: VER_V12144, source: 'fee_receipts (MTD, IST) — single canonical source', targetSource: targets.size ? 'samyakV700.ARPITA_BRANCH_BENCHMARKS_V700' : 'NONE_CONFIGURED', items });
  });

  // ---------------- Track 4: Staff payment requests ----------------
  const sprStore = {
    async usePg(pool) { return pool && await tableExistsV12144(pool, 'staff_payment_requests'); },
    async get(pool, id) {
      if (await this.usePg(pool)) return (await pool.query('SELECT * FROM staff_payment_requests WHERE request_id = $1', [id])).rows[0] || null;
      return RUNTIME_V12144.memSpr.get(id) || null;
    }
  };

  app.post('/api/v12144/staff-payments', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    if (viewer.isPartner) return res.status(403).json({ ok: false, code: 'SPR_STAFF_ONLY_V12144', error: 'Staff payment requests are for Samyak staff.' });
    const b = req.body || {};
    const err = validateNewSprV12144(b);
    if (err) return res.status(400).json({ ok: false, code: 'SPR_INVALID_V12144', error: err });
    const id = `SPR-${new Date(Date.now() + IST_OFFSET_MS).toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
    const audit = [{ at: new Date().toISOString(), by: viewer.email, from: '', to: 'PENDING_SHANKAR_SCRUTINY', note: 'Submitted' }];
    const row = {
      request_id: id, requester_email: viewer.email, requester_name: cleanStr(b.requesterName).slice(0, 120), branch: cleanStr(b.branch).slice(0, 160),
      category: cleanStr(b.category || 'OTHER').toUpperCase().slice(0, 40), purpose: cleanStr(b.purpose).slice(0, 1000), amount_rs: num(b.amountRs),
      payee_name: cleanStr(b.payeeName).slice(0, 160), payee_upi_or_bank: cleanStr(b.payeeUpiOrBank).slice(0, 160), bill_url: cleanStr(b.billUrl).slice(0, 600),
      status: 'PENDING_SHANKAR_SCRUTINY', shankar_note: '', cmd_note: '', payment_mode: '', payment_utr: '', payment_proof_url: '', reject_reason: '',
      paid_at: null, audit_log: audit, created_at: new Date().toISOString(), updated_at: new Date().toISOString()
    };
    const pool = getPool();
    if (await sprStore.usePg(pool)) {
      await pool.query(
        `INSERT INTO staff_payment_requests (request_id, requester_email, requester_name, branch, category, purpose, amount_rs, payee_name, payee_upi_or_bank, bill_url, audit_log)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)`,
        [row.request_id, row.requester_email, row.requester_name, row.branch, row.category, row.purpose, row.amount_rs, row.payee_name, row.payee_upi_or_bank, row.bill_url, JSON.stringify(audit)]);
    } else {
      RUNTIME_V12144.memSpr.set(id, row);
    }
    return res.status(201).json({ ok: true, requestId: id, status: row.status, storage: (await sprStore.usePg(pool)) ? 'PG' : 'MEMORY_UNTIL_MIGRATION_003' });
  });

  app.get('/api/v12144/staff-payments', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    const scope = cleanStr(req.query.scope || 'mine').toLowerCase();
    if (scope === 'queue' && !(viewer.isCmd || viewer.named === 'SHANKAR')) {
      return res.status(403).json({ ok: false, code: 'SPR_QUEUE_FORBIDDEN_V12144', error: 'The payment queue is for Shankar and CMD.' });
    }
    const pool = getPool();
    let rows;
    if (await sprStore.usePg(pool)) {
      rows = scope === 'queue'
        ? (await pool.query(`SELECT * FROM staff_payment_requests ORDER BY created_at DESC LIMIT 500`)).rows
        : (await pool.query(`SELECT * FROM staff_payment_requests WHERE LOWER(requester_email) = $1 ORDER BY created_at DESC LIMIT 200`, [viewer.email])).rows;
    } else {
      rows = Array.from(RUNTIME_V12144.memSpr.values()).filter(r => scope === 'queue' ? true : cleanLow(r.requester_email) === viewer.email);
    }
    const items = rows.filter(r => sprVisibleToV12144(r, viewer)).map(r => projectSprV12144(r, viewer));
    return res.json({ ok: true, version: VER_V12144, scope, statuses: SPR_STATUSES_V12144, items });
  });

  app.post('/api/v12144/staff-payments/:id/action', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    const pool = getPool();
    const id = cleanStr(req.params.id);
    const b = req.body || {};
    const usePg = await sprStore.usePg(pool);
    const apply = async (row, client) => {
      if (!row) return { httpStatus: 404, body: { ok: false, error: 'Request not found.' } };
      if (!sprVisibleToV12144(row, viewer) && !viewer.isCmd) return { httpStatus: 403, body: { ok: false, code: 'SPR_FORBIDDEN_V12144', error: 'Forbidden.' } };
      const t = transitionSprV12144(row, b.action, viewer, b);
      if (!t.ok) return { httpStatus: t.httpStatus, body: { ok: false, code: t.code, error: t.error } };
      const entry = { at: new Date().toISOString(), by: viewer.email, from: row.status, to: t.next.status, note: cleanStr(b.reason || b.note).slice(0, 500) };
      const next = Object.assign({}, row, t.next, { audit_log: (Array.isArray(row.audit_log) ? row.audit_log : []).concat([entry]), updated_at: new Date().toISOString() });
      if (client) {
        const cols = Object.keys(t.next);
        const sets = cols.map((c, i) => `${c} = $${i + 2}`).join(', ');
        await client.query(
          `UPDATE staff_payment_requests SET ${sets}, audit_log = audit_log || $${cols.length + 2}::jsonb, updated_at = NOW() WHERE request_id = $1`,
          [id, ...cols.map(c => t.next[c]), JSON.stringify([entry])]);
      } else {
        RUNTIME_V12144.memSpr.set(id, next);
      }
      return { httpStatus: 200, body: { ok: true, requestId: id, status: next.status, item: projectSprV12144(next, viewer) } };
    };
    if (usePg && typeof pool.connect === 'function') {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const row = (await client.query('SELECT * FROM staff_payment_requests WHERE request_id = $1 FOR UPDATE', [id])).rows[0] || null;
        const out = await apply(row, client);
        await client.query(out.httpStatus === 200 ? 'COMMIT' : 'ROLLBACK');
        return res.status(out.httpStatus).json(out.body);
      } catch (e) {
        await client.query('ROLLBACK').catch(() => {});
        return res.status(500).json({ ok: false, error: 'Could not update the request.' });
      } finally { client.release(); }
    }
    const out = await apply(await sprStore.get(pool, id), null);
    return res.status(out.httpStatus).json(out.body);
  });

  // ---------------- Track 5: approvals ----------------
  app.get('/api/v12144/approvals/queue', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    const queues = visibleQueuesV12144(viewer);
    if (!queues.length) return res.status(403).json({ ok: false, code: 'APPROVALS_FORBIDDEN_V12144', error: 'You do not own an approval queue.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const nowMs = Date.now();
    const items = require('./samyak_v12176_partner_scope').hoQueueItemsV12176((await loadPendingApprovalsV12144(pool, nowMs)).filter(i => queues.includes(i.queue))); // v12.1.76: Partner / JV off HO queues
    return res.json({
      ok: true, version: VER_V12144, runnerMode: RUNTIME_V12144.runnerMode, queues, nowIst: nowIstLabel(nowMs),
      tiers: {
        tier1: items.filter(i => i.tier === 1),
        tier2: items.filter(i => i.tier === 2),
        tier3: items.filter(i => i.tier === 3)
      }
    });
  });

  app.post('/api/v12144/approvals/batch-approve', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    const queues = visibleQueuesV12144(viewer);
    if (!queues.length) return res.status(403).json({ ok: false, code: 'APPROVALS_FORBIDDEN_V12144', error: 'You do not own an approval queue.' });
    const pool = getPool();
    if (!pool || typeof pool.connect !== 'function') return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids.map(cleanStr).filter(Boolean).slice(0, 200) : [];
    if (!ids.length) return res.status(400).json({ ok: false, error: 'Select at least one item.' });
    const nowMs = Date.now();
    const client = await pool.connect();
    const out = { approved: [], refused: [] };
    try {
      await client.query('BEGIN');
      const rows = (await client.query(`SELECT * FROM mumbai_dept_issues_v770 WHERE issue_id = ANY($1) FOR UPDATE`, [ids])).rows || [];
      for (const r of rows) {
        const it = projectApprovalRowV12144(r, nowMs);
        if (!queues.includes(it.queue)) { out.refused.push({ id: it.id, reason: 'NOT_YOUR_QUEUE' }); continue; }
        if (it.status !== 'PENDING_DEPT_APPROVAL') { out.refused.push({ id: it.id, reason: 'NOT_PENDING' }); continue; }
        if (it.tier !== 2) { out.refused.push({ id: it.id, reason: it.tier === 3 ? 'TIER3_BLOCKED' : 'TIER1_AUTO_ONLY' }); continue; }
        if (num(it.amountRs) > TIER_POLICY_V12144.tier2BatchMaxRs) { out.refused.push({ id: it.id, reason: 'TIER2_OVER_BATCH_CAP_2000' }); continue; }
        await client.query(
          `UPDATE mumbai_dept_issues_v770 SET status = 'APPROVED_V12144_BATCH',
              payload_json = COALESCE(payload_json,'{}'::jsonb) || jsonb_build_object('v12144ApprovedBy', $2::text, 'v12144ApprovedAt', $3::text)
            WHERE issue_id = $1`, [it.id, viewer.email, nowIstLabel(nowMs)]);
        await recordActionV12144(client, { sourceTable: 'mumbai_dept_issues_v770', sourceId: it.id, tier: 2, decision: 'BATCH_APPROVED', queue: it.queue, amountRs: it.amountRs, before: { status: it.status }, after: { status: 'APPROVED_V12144_BATCH' }, actor: viewer.email, reason: 'Tier 2 Approve All' });
        out.approved.push(it.id);
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      return res.status(500).json({ ok: false, error: 'Batch approval failed; nothing was changed.' });
    } finally { client.release(); }
    return res.json({ ok: true, ...out });
  });

  /** 2-step Reject / Reconsider. step=preview returns Before→After; step=confirm applies atomically. */
  app.post('/api/v12144/approvals/:id/reconsider', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    const queues = visibleQueuesV12144(viewer);
    if (!queues.length) return res.status(403).json({ ok: false, code: 'APPROVALS_FORBIDDEN_V12144', error: 'You do not own an approval queue.' });
    const pool = getPool();
    if (!pool || typeof pool.connect !== 'function') return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const id = cleanStr(req.params.id);
    const step = cleanStr(req.body && req.body.step).toLowerCase() || 'preview';
    const reason = cleanStr(req.body && req.body.reason);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const r = (await client.query(`SELECT * FROM mumbai_dept_issues_v770 WHERE issue_id = $1 FOR UPDATE`, [id])).rows[0];
      if (!r) { await client.query('ROLLBACK'); return res.status(404).json({ ok: false, error: 'Item not found.' }); }
      const it = projectApprovalRowV12144(r, Date.now());
      if (!queues.includes(it.queue)) { await client.query('ROLLBACK'); return res.status(403).json({ ok: false, code: 'NOT_YOUR_QUEUE_V12144', error: 'Not your queue.' }); }
      const wasApproved = /^(AUTO_APPROVED_V12144|APPROVED_V12144_BATCH)$/.test(it.status);
      const reversible = wasApproved; // only status-only approvals made by this engine are atomically reversible
      const after = reversible ? { status: 'PENDING_DEPT_APPROVAL' } : { status: 'REJECTED_V12144', cure: 'COMPENSATING_CORRECTION_TASK' };
      const preview = { id, before: { status: it.status, amountRs: it.amountRs, branch: it.branch, enrolmentId: it.enrolmentId }, after, mode: reversible ? 'ATOMIC_ROLLBACK' : 'COMPENSATING_CURE' };
      if (step !== 'confirm') { await client.query('ROLLBACK'); return res.json({ ok: true, step: 'preview', preview }); }
      if (reason.length < 5) { await client.query('ROLLBACK'); return res.status(400).json({ ok: false, error: 'A reason is required to confirm.' }); }
      await client.query(
        `UPDATE mumbai_dept_issues_v770 SET status = $2,
            payload_json = COALESCE(payload_json,'{}'::jsonb) || jsonb_build_object('v12144ReconsiderReason', $3::text, 'v12144ReconsiderBy', $4::text)
          WHERE issue_id = $1`, [id, after.status, reason, viewer.email]);
      await recordActionV12144(client, { sourceTable: 'mumbai_dept_issues_v770', sourceId: id, tier: it.tier, decision: reversible ? 'RECONSIDER_ROLLED_BACK' : 'RECONSIDER_CURED', queue: it.queue, amountRs: it.amountRs, before: preview.before, after, reversible, actor: viewer.email, reason });
      await client.query('COMMIT');
      return res.json({ ok: true, step: 'confirm', preview });
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      return res.status(500).json({ ok: false, error: 'Reconsider failed; nothing was changed.' });
    } finally { client.release(); }
  });

  app.get('/api/v12144/approvals/digest', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    const queues = visibleQueuesV12144(viewer);
    if (!queues.length) return res.status(403).json({ ok: false, code: 'APPROVALS_FORBIDDEN_V12144', error: 'You do not own an approval queue.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const items = await loadPendingApprovalsV12144(pool, Date.now());
    const key = viewer.isCmd ? 'ALL' : (viewer.named || queues[0]);
    return res.json({ ok: true, digest: buildRoleDigestV12144(items.filter(i => viewer.isCmd || queues.includes(i.queue)), key) });
  });

  app.get('/api/v12144/approvals/settings', (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    if (!(viewer.isCmd || viewer.isSubAdmin)) return res.status(403).json({ ok: false, code: 'SETTINGS_ADMIN_ONLY_V12144', error: 'Forbidden.' });
    return res.json({ ok: true, runnerMode: RUNTIME_V12144.runnerMode, lastRun: RUNTIME_V12144.lastRun, canToggle: viewer.isCmd, policy: { tier1MaxRs: TIER_POLICY_V12144.tier1MaxRs, tier3MinRs: TIER_POLICY_V12144.tier3MinRs, autoAfterWorkingHours: AUTO_APPROVE_WORKING_HOURS_V12144 } });
  });

  app.post('/api/v12144/approvals/settings', (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    if (!viewer.isCmd) return res.status(403).json({ ok: false, code: 'AUTO_APPROVER_TOGGLE_CMD_ONLY_V12144', error: 'Only CMD can change the auto-approver mode.' });
    const mode = cleanStr(req.body && req.body.runnerMode).toUpperCase();
    if (!['DRY_RUN', 'LIVE'].includes(mode)) return res.status(400).json({ ok: false, error: 'runnerMode must be DRY_RUN or LIVE.' });
    RUNTIME_V12144.runnerMode = mode;
    // v12.1.60: persist (PostgreSQL + audit row) so every instance and every later deploy keeps CMD's choice.
    if (typeof RUNTIME_V12144.persistModeV12160 === 'function') {
      return Promise.resolve(RUNTIME_V12144.persistModeV12160(mode, viewer))
        .then(() => res.json({ ok: true, runnerMode: mode, persisted: true }))
        .catch(() => res.json({ ok: true, runnerMode: mode, persisted: false, note: 'Saved in memory only — PostgreSQL write failed; use Tasks → Approvals pill.' }));
    }
    return res.json({ ok: true, runnerMode: mode, note: 'In-memory per revision; set SAMYAK_V12144_AUTO_APPROVER_MODE to persist across deploys.' });
  });

  // ---------------- Track 7: Student 360 linked data ----------------
  app.get('/api/v12144/student360/:id/linked', async (req, res) => {
    const viewer = requireViewer(req, res, deps);
    if (!viewer) return;
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const rawId = cleanStr(req.params.id).toUpperCase().replace(/\s+/g, '');
    const normId = rawId.replace(/-/g, '');
    const base = (await pool.query(
      `SELECT enrollment_id, student_name, branch_code, course_name, status, mobile_raw, net_payable_fee, total_paid, balance_due, admission_date
         FROM admissions WHERE UPPER(REPLACE(BTRIM(enrollment_id), '-', '')) = $1 LIMIT 1`, [normId]).catch(() => ({ rows: [] }))).rows[0];
    if (!base) return res.status(404).json({ ok: false, error: 'Student not found.' });
    if (!canViewStudentBranchV12144(viewer, base.branch_code)) return res.status(403).json({ ok: false, code: 'STUDENT_BRANCH_FORBIDDEN_V12144', error: 'Student is outside your branch scope.' });
    const m10 = mobile10(base.mobile_raw);
    const [adm, leads, certs, receipts] = await Promise.all([
      m10 ? pool.query(
        `SELECT enrollment_id, student_name, branch_code, course_name, status, net_payable_fee, total_paid, balance_due, admission_date
           FROM admissions WHERE RIGHT(REGEXP_REPLACE(COALESCE(mobile_raw,''), '\\D', '', 'g'), 10) = $1 ORDER BY admission_date DESC NULLS LAST LIMIT 20`, [m10]).catch(() => ({ rows: [] })) : { rows: [base] },
      m10 ? pool.query(
        `SELECT lead_id, primary_course, second_course, stage, bucket, branch_canon, quoted_fee, fees_paid, updated_at
           FROM mumbai_leados_leads_v530 WHERE mobile_10 = $1 OR alt_mobile_10 = $1 ORDER BY updated_at DESC LIMIT 20`, [m10]).catch(() => ({ rows: [] })) : { rows: [] },
      pool.query(
        `SELECT cert_uid, queue_stage, enrollment_id, cert_course, branch, submit_ms FROM mumbai_certificates_v34
          WHERE UPPER(REPLACE(BTRIM(COALESCE(enrollment_id,'')), '-', '')) = $1 ${m10 ? `OR search_hay LIKE '%' || $2 || '%'` : ''}
          ORDER BY submit_ms DESC LIMIT 20`, m10 ? [normId, m10] : [normId]).catch(() => ({ rows: [] })),
      pool.query(
        `SELECT receipt_no, amount, payment_mode, receipt_date, receipt_type FROM fee_receipts
          WHERE UPPER(REPLACE(BTRIM(enrollment_id), '-', '')) = $1 ORDER BY receipt_date DESC NULLS LAST LIMIT 30`, [normId]).catch(() => ({ rows: [] }))
    ]);
    const visibleAdm = (adm.rows || []).filter(a => canViewStudentBranchV12144(viewer, a.branch_code));
    const courseNames = visibleAdm.map(a => cleanStr(a.course_name)).filter(Boolean);
    const suggestions = upsellCandidatesV12144(courseNames);
    let fees = [];
    if (suggestions.length) {
      fees = (await pool.query(
        `SELECT s.name, ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY a.net_payable_fee))::int AS median_fee, COUNT(a.*)::int AS n
           FROM UNNEST($1::text[]) AS s(name)
           LEFT JOIN admissions a ON a.course_name ILIKE '%' || s.name || '%' AND COALESCE(a.net_payable_fee,0) > 0
                                  AND a.admission_date >= (CURRENT_DATE - INTERVAL '365 days')
          GROUP BY s.name`, [suggestions]).catch(() => ({ rows: [] }))).rows || [];
    }
    const feeBy = new Map(fees.map(f => [f.name, f]));
    const firstName = cleanStr(base.student_name).split(/\s+/)[0] || 'there';
    const upsell = suggestions.map(n => {
      const f = feeBy.get(n);
      const liveFee = f && num(f.n) > 0 ? num(f.median_fee) : null;
      const text = `Hi ${firstName}, congratulations on your progress at Samyak! Your next step could be *${n}*${liveFee ? ` (current fee ₹${liveFee.toLocaleString('en-IN')})` : ''}. Reply YES for a free 1-on-1 Expert Career Consultation. — Samyak Computer Classes, 9.105.106.105`;
      return { course: n, liveFeeRs: liveFee, feeSource: liveFee ? 'PG median net fee, last 365 days' : 'NO_RECENT_ADMISSIONS', waPitchText: text };
    });
    const certRows = certs.rows || [];
    const totalPaid = num(base.total_paid);
    const journey = journeyStepsV12144({
      hasLead: (leads.rows || []).length > 0, hasAdmission: true, totalPaid, balanceDue: num(base.balance_due),
      certCount: certRows.length, certIssued: certRows.filter(c => /ISSUED/i.test(cleanStr(c.queue_stage))).length
    });
    const timeline = [];
    if (base.admission_date) timeline.push({ at: base.admission_date, kind: 'ADMISSION', label: `Admission · ${cleanStr(base.course_name)}` });
    for (const r of receipts.rows || []) timeline.push({ at: r.receipt_date, kind: 'FEE', label: `₹${num(r.amount).toLocaleString('en-IN')} · ${cleanStr(r.payment_mode)} · ${cleanStr(r.receipt_no)}` });
    for (const c of certRows) timeline.push({ at: c.submit_ms ? new Date(num(c.submit_ms)).toISOString().slice(0, 10) : '', kind: 'CERTIFICATE', label: `${cleanStr(c.cert_course)} · ${cleanStr(c.queue_stage)}` });
    timeline.sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
    const canSeeMobile = Boolean(viewer.isCmd || viewer.isSubAdmin);
    return res.json({
      ok: true,
      version: VER_V12144,
      student: {
        enrollmentId: base.enrollment_id, name: base.student_name, branch: base.branch_code, course: base.course_name, status: base.status,
        netFeeRs: num(base.net_payable_fee), totalPaidRs: totalPaid, balanceDueRs: num(base.balance_due), admissionDate: base.admission_date,
        mobile: maskMobileV12144(m10, viewer)
      },
      waDirectAllowed: canSeeMobile,
      waNumber: canSeeMobile && m10 ? `91${m10}` : '',
      journey,
      timeline: timeline.slice(0, 40),
      phoneLinked: {
        matchKey: m10 ? 'last-10-digit mobile' : 'NO_MOBILE',
        admissions: visibleAdm.map(a => ({ enrollmentId: a.enrollment_id, course: a.course_name, branch: a.branch_code, status: a.status, paidRs: num(a.total_paid), dueRs: num(a.balance_due), admissionDate: a.admission_date })),
        leads: (leads.rows || []).map(l => ({ leadId: l.lead_id, course: l.primary_course, secondCourse: l.second_course, stage: l.stage, bucket: l.bucket, branch: l.branch_canon })),
        certificates: certRows.map(c => ({ certUid: c.cert_uid, course: c.cert_course, stage: c.queue_stage, branch: c.branch }))
      },
      upsell
    });
  });

  return { version: VER_V12144 };
}

/** 11:00 IST digest + 10-minute approver tick. Off when DISABLE_BG_WORKERS=1; respects an optional leader check. */
function startV12144BackgroundWorkers(deps) {
  if (process.env.DISABLE_BG_WORKERS === '1') return null;
  const getPool = () => (typeof deps.getPool === 'function' ? deps.getPool() : null);
  const isLeader = async () => (typeof deps.isLeader === 'function' ? Boolean(await deps.isLeader()) : true);
  let lastDigestYmd = '';
  const timer = setInterval(async () => {
    try {
      if (!(await isLeader())) return;
      const pool = getPool();
      if (!pool) return;
      await runAutoApproverTickV12144(pool, {});
      const ist = new Date(Date.now() + IST_OFFSET_MS);
      const ymd = ist.toISOString().slice(0, 10);
      if (ist.getUTCHours() === 11 && ist.getUTCDay() !== 0 && lastDigestYmd !== ymd) {
        lastDigestYmd = ymd;
        const items = await loadPendingApprovalsV12144(pool, Date.now());
        for (const q of ['ALL', 'MEGHNA', 'MONIKA', 'SHANKAR', 'RAKESH', 'PRIYANKA']) {
          RUNTIME_V12144.lastDigests[q] = buildRoleDigestV12144(items, q);
        }
        console.log('[V12144_DIGEST_READY]', JSON.stringify(Object.fromEntries(Object.entries(RUNTIME_V12144.lastDigests).map(([k, v]) => [k, v.total]))));
      }
    } catch (e) {
      console.error('[V12144_BG_WORKER_ERR]', e && e.message);
    }
  }, 10 * 60 * 1000);
  if (timer.unref) timer.unref();
  return timer;
}

module.exports = {
  VER_V12144,
  resolveViewerV12144,
  loadNamedEmailsV12144,
  workingMsBetweenV12144,
  addWorkingHoursV12144,
  slaCountdownV12144,
  classifyApprovalTierV12144,
  classifyApprovalTierBaseV12144,
  TIER_POLICY_V12144,
  holidayListV12144,
  loadPendingApprovalsV12144,
  recordActionV12144,
  visibleQueuesV12144,
  queueKeyForDeptV12144,
  buildRoleDigestV12144,
  runAutoApproverTickV12144,
  transitionSprV12144,
  validateNewSprV12144,
  mmPropTierV12144,
  stripMmFinanceDeepV12144,
  createMmPropertiesRbacMiddlewareV12144,
  certPillForRowV12144,
  CERT_STAGE_PILLS_V12144,
  upsellCandidatesV12144,
  journeyStepsV12144,
  canViewStudentBranchV12144,
  mountV12144MegaReleaseRoutes,
  startV12144BackgroundWorkers,
  RUNTIME_V12144
};
