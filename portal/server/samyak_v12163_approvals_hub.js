'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.63 (Gate 182) — Unified Approvals Hub (Tasks → Approvals only)
 * ============================================================================
 * One list over every approval source, six categories, three scopes:
 *   categories : AUDIT_FLAG · ONBOARDING · CORRECTION · FEE_PAYMENT · CERTIFICATE · HR_LEAVE_HIRING
 *   scopes     : mine (Dependent on Me) · team (Team / All Pending) · history (History & Auto-Approved)
 * Every row: WHY (plain words) · WHERE (deep link) · HOW (1-click, ⏳ → ✓) · 🟢 🟡 🔴 risk badge.
 *
 * Decisions never bypass the owning engine's locks:
 *   • Department queue items (mumbai_dept_issues_v770) → 307 to /api/v12157/approvals/:id/decide (tiers, maker-checker,
 *     salary CMD-only, Partner No-Reduction, Tier-3 acknowledgement all stay there).
 *   • Pending corrections (samyak_corrections_queue_v760) → 307 to /api/v76/corrections/act.
 *   • Re-opened empty-value corrections and audit flags are owned here (DONE / REJECT / RESOLVE).
 *   • Certificates / staff onboarding / hiring holds open their own desk (WHERE) — their 1-click lives there.
 * Auto-approval: the v12.1.44 worker (6 working hours, Tier 1 only) is the single auto-approver. Partner fee reductions
 * are always 🔴 and never auto-approved. The owner-scoped Auto-Approved feed reads samyak_v12144_auto_approval_actions
 * + samyak_v12163_approval_events: Shankar = accounts / fees / cash / expenses, Monika = operations / other,
 * Rakesh = HR / payroll, CMD = everything. Reverse sends the item back to pending (via /api/v12157/…/reconsider);
 * Flag records a note for CMD.
 * ============================================================================
 */

const VER_V12163_AH = 'v12.1.63-approvals-hub';
const CATEGORIES_V12163 = Object.freeze(['AUDIT_FLAG', 'ONBOARDING', 'CORRECTION', 'FEE_PAYMENT', 'CERTIFICATE', 'HR_LEAVE_HIRING']);
const CATEGORY_LABELS_V12163 = Object.freeze({
  AUDIT_FLAG: '🔎 Audit flags', ONBOARDING: '🧾 Onboarding', CORRECTION: '✏️ Corrections',
  FEE_PAYMENT: '💰 Fees & payments', CERTIFICATE: '🏅 Certificates', HR_LEAVE_HIRING: '👥 Leave & hiring'
});
const OWNER_LABELS_V12163 = Object.freeze({ CMD: 'CMD', SHANKAR: 'Shankar (Accounts)', MONIKA: 'Monika (Operations)', MEGHNA: 'Meghna (Admin)', RAKESH: 'Rakesh (HR)', PRIYANKA: 'Priyanka (Partner Support)' });

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function istLabel(ms) {
  const d = new Date(num(ms) + 19800000);
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()];
  return `${String(d.getUTCDate()).padStart(2, '0')}-${mon} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
function rs(n) { return `₹${Math.round(num(n)).toLocaleString('en-IN')}`; }
function where(hub, sub, label, q) { return { hub, sub, label, q: cleanStr(q), hash: `#/${hub.toLowerCase()}/${sub.toLowerCase()}` }; }

// ---------------------------------------------------------------------------
// Pure mapping (Gate 182 tests these)
// ---------------------------------------------------------------------------
/** Department-queue constraint code → category. */
function categoryForConstraintV12163(code, formType) {
  const c = cleanStr(code).toUpperCase();
  if (/^CERT/.test(c)) return 'CERTIFICATE';
  if (/TRAINER|HIRING|LEAVE|PAYROLL|SALARY|ATTENDANCE/.test(c)) return 'HR_LEAVE_HIRING';
  if (/ONBOARD/.test(c)) return 'ONBOARDING';
  if (/EXPENSE_MISSING|SENSITIVE_EXPENSE|AUDIT|TAMPER|VARIANCE/.test(c)) return 'AUDIT_FLAG';
  if (/TRANSFER|CORRECTION|NAME|BATCH/.test(c)) return 'CORRECTION';
  if (/SCHOLARSHIP|FEE|VOUCHER|BYLOAN|SPLIT|MONEY|DISCOUNT|PAYMENT|REFUND|WAIVER/.test(c)) return 'FEE_PAYMENT';
  return /EXP/i.test(cleanStr(formType)) ? 'AUDIT_FLAG' : 'FEE_PAYMENT';
}

/** Owner key from a v12157 queue name. Monika / Meghna share Operations. */
function ownerForQueueV12163(queue) {
  const q = cleanStr(queue).toUpperCase();
  if (['SHANKAR', 'RAKESH', 'MONIKA', 'MEGHNA', 'PRIYANKA', 'CMD'].includes(q)) return q;
  return 'CMD';
}

/** Owner for the Auto-Approved feed (the four CMD-named owners). */
function feedOwnerForV12163(category, queue) {
  const q = cleanStr(queue).toUpperCase();
  if (q === 'RAKESH' || category === 'HR_LEAVE_HIRING' || category === 'ONBOARDING') return 'RAKESH';
  if (q === 'SHANKAR' || category === 'FEE_PAYMENT' || category === 'AUDIT_FLAG') return 'SHANKAR';
  return 'MONIKA';
}

/** 🟢 / 🟡 / 🔴 */
function riskBadgeV12163(item) {
  const r = cleanStr(item && item.risk).toUpperCase();
  return r === 'RED' ? '🔴' : (r === 'AMBER' ? '🟡' : '🟢');
}

/** Partner fee reductions are always red and never auto-approved. */
function isPartnerFeeReductionV12163(item) {
  return Boolean(item && item.ownership === 'PARTNER' && item.category === 'FEE_PAYMENT' &&
    /SCHOLARSHIP|DISCOUNT|FEE|WAIVER|REDUCTION/i.test(`${cleanStr(item.constraintCode)} ${cleanStr(item.title)}`));
}

function fromV770V12163(i) {
  const category = categoryForConstraintV12163(i.constraintCode, i.formType);
  const item = {
    key: `V770:${i.id}`, source: 'DEPARTMENT_QUEUE', category, owner: ownerForQueueV12163(i.queue), queue: i.queue,
    ownership: i.ownership, constraintCode: i.constraintCode, title: i.title || 'Approval needed',
    branch: i.branch, student: i.studentName, enrolmentId: i.enrolmentId, amountRs: i.amountRs,
    createdAtIst: i.createdAtIst, createdMs: i.createdMs, tier: i.tier, salary: Boolean(i.salary),
    submitter: i.submitter, autoLabel: i.countdownLabel || '', hold: Boolean(i.hold)
  };
  item.partnerFeeReduction = isPartnerFeeReductionV12163(item) || Boolean(i.cmdOnly && !i.salary);
  item.risk = item.partnerFeeReduction || i.tier === 3 || i.salary ? 'RED' : (i.tier === 2 ? 'AMBER' : 'GREEN');
  if (item.partnerFeeReduction) item.autoLabel = 'Partner fee reduction — always decided by a person, never auto-approved';
  item.why = cleanStr(i.detail) || `${item.title}${i.amountRs ? ` · ${rs(i.amountRs)}` : ''}`;
  item.where = i.enrolmentId ? where('STUDENTS', 'DIRECTORY', 'Open student', i.enrolmentId) : where('ACCOUNTS', 'DEPT_ISSUES_INBOX', 'Open department inbox', i.id);
  item.how = {
    kind: 'DECIDE', actions: [
      { decision: 'APPROVE', label: '✓ Approve', needsReason: i.tier === 3, needsAck: i.tier === 3 },
      { decision: 'REJECT', label: '✕ Reject', needsReason: true },
      { decision: 'HOLD', label: '✋ Hold' }
    ]
  };
  return item;
}

function fromCorrectionV12163(r) {
  const reopened = cleanStr(r.status).toUpperCase() === 'REOPENED_V12163';
  const money = /fee|scholar|discount|amount|refund/i.test(`${cleanStr(r.field_label)} ${cleanStr(r.category)}`) || String(r.is_money_mutation) === 'true';
  const owner = money ? 'SHANKAR' : 'MONIKA';
  const item = {
    key: `CORR:${r.request_id}`, source: 'CORRECTIONS', category: 'CORRECTION', owner,
    title: cleanStr(r.field_label) || 'Student correction', branch: cleanStr(r.branch), student: cleanStr(r.student_name),
    enrolmentId: cleanStr(r.enrolment_id), amountRs: 0, createdAtIst: cleanStr(r.timestamp_ist).slice(0, 16),
    createdMs: new Date(r.updated_at || Date.now()).getTime(), submitter: cleanLow(r.requester_email), reopened,
    risk: money ? 'RED' : (/lead added by/i.test(cleanStr(r.field_label)) ? 'GREEN' : 'AMBER')
  };
  const oldV = cleanStr(r.old_value); const newV = cleanStr(r.new_value);
  item.why = reopened
    ? `Approved earlier with no new value, so nothing changed. Asked for: “${cleanStr(r.reason).slice(0, 220)}”. Apply it on the student, then tick Done.`
    : `${oldV || '—'} → ${newV || '—'}${r.reason ? ` · ${cleanStr(r.reason).slice(0, 180)}` : ''}`;
  item.where = where('STUDENTS', 'CORRECTIONS', 'Open corrections', r.enrolment_id || r.request_id);
  item.how = reopened
    ? { kind: 'DONE', actions: [{ decision: 'DONE', label: '✓ Done — applied' }, { decision: 'REJECT', label: '✕ Not needed', needsReason: true }] }
    : { kind: 'DECIDE', actions: [{ decision: 'APPROVE', label: money ? '✓ Verify' : '✓ Approve & apply' }, { decision: 'REJECT', label: '✕ Reject', needsReason: true }] };
  // The pending path is forwarded (HTTP 307, same body) to the corrections desk, which takes requestId + action.
  if (!reopened) item.nativeAction = { APPROVE: money ? 'ACCOUNTS_VERIFY' : 'APPROVE_APPLY', REJECT: 'REJECT' };
  return item;
}

function fromFlagV12163(f) {
  return {
    key: `FLAG:${f.flag_id}`, source: 'AUDIT_FLAGS', category: cleanStr(f.category) || 'AUDIT_FLAG', owner: cleanStr(f.owner_key) || 'SHANKAR',
    title: cleanStr(f.flag_key).split(':')[0].replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase()),
    branch: cleanStr(f.branch), amountRs: num(f.amount_rs), createdAtIst: istLabel(new Date(f.created_at).getTime()),
    createdMs: new Date(f.created_at).getTime(), risk: 'AMBER', why: cleanStr(f.why),
    where: where('STUDENTS', 'SUBMITTED_FORMS', 'Open the form', f.source_id),
    how: { kind: 'DONE', hint: cleanStr(f.how), actions: [{ decision: 'RESOLVE', label: '✓ Resolved' }] }
  };
}

function fromCertificateV12163(c) {
  const stage = cleanStr(c.queue_stage).toUpperCase();
  return {
    key: `CERT:${c.cert_uid}`, source: 'CERTIFICATES', category: 'CERTIFICATE', owner: 'MONIKA',
    title: stage === 'ADMIN_QUEUE' ? 'Certificate waiting for HQ approval' : (stage === 'HOLD' ? 'Certificate on hold' : 'Certificate waiting for branch check'),
    branch: cleanStr(c.branch_canon || c.branch), student: cleanStr(c.full_name), enrolmentId: cleanStr(c.enrollment_id),
    createdAtIst: c.submit_ms ? istLabel(num(c.submit_ms)) : '', createdMs: num(c.submit_ms) || Date.now(),
    risk: stage === 'HOLD' ? 'AMBER' : 'GREEN', why: `${cleanStr(c.cert_course) || 'Course'} · ${stage === 'HOLD' ? 'held' : 'in queue'} ${cleanStr(c.age_bucket)}`.trim(),
    where: where('STUDENTS', 'CERTIFICATES', 'Open certificate desk', c.enrollment_id),
    how: { kind: 'OPEN', actions: [] }
  };
}

function fromOnboardingV12163(o) {
  return {
    key: `ONB:${o.onboarding_id}`, source: 'STAFF_ONBOARDING', category: 'ONBOARDING', owner: 'RAKESH',
    title: `New joiner: ${cleanStr(o.full_name) || 'staff'} (${cleanStr(o.role_name) || 'role'})`, branch: cleanStr(o.home_branch),
    createdAtIst: istLabel(new Date(o.created_at).getTime()), createdMs: new Date(o.created_at).getTime(), salary: true,
    risk: 'AMBER', why: `Waiting for HR approval since ${istLabel(new Date(o.created_at).getTime())}.`,
    where: where('HR', 'ONBOARDING', 'Open onboarding'), how: { kind: 'OPEN', actions: [] }
  };
}

function fromHiringV12163(h) {
  const byAccounts = /accounts/i.test(cleanStr(h.status));
  return {
    key: `HIRE:${h.ticket_id}`, source: 'HIRING', category: 'HR_LEAVE_HIRING', owner: byAccounts ? 'SHANKAR' : 'MONIKA',
    title: `${cleanStr(h.role_title) || 'Hiring'} — ${cleanStr(h.status)}`, branch: cleanStr(h.branch_name),
    createdAtIst: istLabel(new Date(h.updated_at || h.raised_at || Date.now()).getTime()), createdMs: new Date(h.updated_at || h.raised_at || Date.now()).getTime(),
    risk: 'AMBER', why: cleanStr(h.notes).slice(0, 220) || 'Hiring request is on hold.',
    where: where('HIRING', 'OPEN_REQS', 'Open hiring'), how: { kind: 'OPEN', actions: [] }
  };
}

/** Scope filter. viewer from resolveViewerV12144. */
function ownerKeysForViewerV12163(v) {
  if (!v) return [];
  if (v.isCmd) return ['CMD', 'SHANKAR', 'MONIKA', 'MEGHNA', 'RAKESH', 'PRIYANKA'];
  const named = cleanStr(v.named).toUpperCase();
  const keys = new Set();
  if (named) keys.add(named);
  if (named === 'MEGHNA' || named === 'MONIKA') { keys.add('MONIKA'); keys.add('MEGHNA'); }
  if (v.isAccounts) keys.add('SHANKAR');
  if (v.isHr && !['MONIKA', 'PRIYANKA'].includes(named)) keys.add('RAKESH');
  return Array.from(keys);
}
function canSeeTeamV12163(v) { return Boolean(v && (v.isCmd || v.isSubAdmin || ['MONIKA', 'MEGHNA'].includes(cleanStr(v.named).toUpperCase()))); }
function salaryVisibleV12163(v) { return Boolean(v && (v.isCmd || cleanStr(v.named).toUpperCase() === 'RAKESH')); }

function filterForViewerV12163(items, v, scope) {
  const mine = new Set(ownerKeysForViewerV12163(v));
  return (items || []).filter((i) => {
    if (i.salary && !salaryVisibleV12163(v)) return false;
    if (cleanStr(v && v.named).toUpperCase() === 'PRIYANKA' && !v.isCmd && i.ownership && i.ownership !== 'PARTNER') return false;
    if (scope === 'team') return canSeeTeamV12163(v) || mine.has(i.owner);
    return mine.has(i.owner);
  });
}

// ---------------------------------------------------------------------------
// Loaders
// ---------------------------------------------------------------------------
async function safeRows(pool, sql, params) {
  try { return (await pool.query(sql, params || [])).rows || []; } catch (_e) { return []; }
}

async function loadPendingV12163(pool, deps) {
  const v57 = require('./samyak_v12157_approvals_parity_engine');
  const nowMs = Date.now();
  const out = [];
  const errors = [];
  try { for (const i of await v57.loadQueueV12157(pool, nowMs, deps)) out.push(fromV770V12163(i)); } catch (e) { errors.push('DEPARTMENT_QUEUE'); }
  for (const r of await safeRows(pool, `SELECT /* samyak:heavy-read */ request_id, timestamp_ist, requester_email, branch, enrolment_id, student_name, category, field_label,
        old_value, new_value, reason, status, is_money_mutation, updated_at
      FROM samyak_corrections_queue_v760 WHERE UPPER(status) IN ('PENDING', 'REOPENED_V12163') ORDER BY updated_at DESC LIMIT 500`)) out.push(fromCorrectionV12163(r));
  for (const f of await safeRows(pool, `/*q:v12163-ah-flags*/ SELECT * FROM samyak_v12163_audit_flags WHERE status = 'OPEN' ORDER BY created_at DESC LIMIT 500`)) out.push(fromFlagV12163(f));
  for (const c of await safeRows(pool, `SELECT /* samyak:heavy-read */ cert_uid, queue_stage, age_bucket, enrollment_id, full_name, cert_course, branch, branch_canon, submit_ms
      FROM mumbai_certificates_v34 WHERE queue_stage IN ('ADMIN_QUEUE', 'BRANCH_QUEUE', 'HOLD') ORDER BY submit_ms ASC NULLS LAST LIMIT 800`)) out.push(fromCertificateV12163(c));
  for (const o of await safeRows(pool, `/*q:v12163-ah-onb*/ SELECT onboarding_id, full_name, role_name, home_branch, created_at
      FROM samyak_staff_onboarding_v710 WHERE approval_status = 'PENDING_HR_APPROVAL' ORDER BY created_at ASC LIMIT 200`)) out.push(fromOnboardingV12163(o));
  for (const h of await safeRows(pool, `SELECT /* samyak:heavy-read */ ticket_id, branch_name, role_title, status, notes, raised_at, updated_at
      FROM hiring_tickets WHERE status ~* '^hold by' ORDER BY updated_at ASC NULLS LAST LIMIT 300`)) out.push(fromHiringV12163(h));
  for (const i of out) {
    i.badge = riskBadgeV12163(i);
    i.categoryLabel = CATEGORY_LABELS_V12163[i.category] || i.category;
    i.ownerLabel = OWNER_LABELS_V12163[i.owner] || i.owner;
  }
  return { items: out, errors };
}

async function loadHistoryV12163(pool, deps, sinceMs) {
  const out = [];
  const since = new Date(sinceMs).toISOString();
  for (const a of await safeRows(pool, `SELECT /* samyak:heavy-read */ a.action_id, a.source_id, a.tier, a.owner_queue, a.amount_rs, a.reason, a.created_at,
          d.status AS current_status, d.branch, d.enrolment_id, d.form_type, d.payload_json
        FROM samyak_v12144_auto_approval_actions a LEFT JOIN mumbai_dept_issues_v770 d ON d.issue_id = a.source_id
       WHERE a.decision = 'AUTO_APPROVED' AND a.created_at >= $1 ORDER BY a.created_at DESC LIMIT 400`, [since])) {
    const p = a.payload_json || {};
    const category = categoryForConstraintV12163(p.constraintCode, a.form_type);
    out.push({
      key: `V770:${a.source_id}`, kind: 'AUTO_APPROVED', category, categoryLabel: CATEGORY_LABELS_V12163[category],
      owner: feedOwnerForV12163(category, a.owner_queue), queue: cleanStr(a.owner_queue), title: cleanStr(p.title) || 'Auto-approved item',
      branch: cleanStr(a.branch), enrolmentId: cleanStr(a.enrolment_id), amountRs: num(a.amount_rs),
      at: istLabel(new Date(a.created_at).getTime()), atMs: new Date(a.created_at).getTime(), why: cleanStr(a.reason),
      stillApproved: /^AUTO_APPROVED/.test(cleanStr(a.current_status)),
      salary: /salary|ctc|payroll|stipend/i.test(`${cleanStr(p.title)} ${cleanStr(p.constraintCode)}`),
      canReverse: /^AUTO_APPROVED/.test(cleanStr(a.current_status))
    });
  }
  for (const e of await safeRows(pool, `/*q:v12163-ah-events*/ SELECT * FROM samyak_v12163_approval_events WHERE created_at >= $1 ORDER BY created_at DESC LIMIT 400`, [since])) {
    const snap = e.snapshot_json || {};
    out.push({
      key: cleanStr(e.item_key), kind: cleanStr(e.action), category: cleanStr(e.category), categoryLabel: CATEGORY_LABELS_V12163[cleanStr(e.category)] || cleanStr(e.category),
      owner: cleanStr(e.owner_key), title: cleanStr(snap.field || snap.title) || cleanStr(e.item_key), amountRs: num(snap.amountRs),
      at: istLabel(new Date(e.created_at).getTime()), atMs: new Date(e.created_at).getTime(), why: cleanStr(e.note), by: cleanStr(e.actor).split('@')[0],
      canReverse: false
    });
  }
  out.sort((a, b) => b.atMs - a.atMs);
  return out;
}

function feedForViewerV12163(feed, v) {
  if (!v) return [];
  if (v.isCmd) return feed;
  const keys = new Set(ownerKeysForViewerV12163(v));
  if (keys.has('MEGHNA')) keys.add('MONIKA');
  return feed.filter((f) => keys.has(f.owner) && (!f.salary || salaryVisibleV12163(v)));
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountV12163ApprovalsHubRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const v44 = require('./samyak_v12144_mega_release_engine');
  const viewerOf = (req) => { try { return v44.resolveViewerV12144(req, deps); } catch (_e) { return null; } };
  const CACHE = { at: 0, data: null };

  app.get('/api/v12163/approvals/unified', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    if (v.isPartner || v.isArpita || v.isMamta) return res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN_V12163', error: 'Approvals are handled by the Samyak team.' });
    const ownerKeys = ownerKeysForViewerV12163(v);
    if (!ownerKeys.length && !canSeeTeamV12163(v)) return res.status(403).json({ ok: false, code: 'NO_APPROVALS_V12163', error: 'You do not own any approvals.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const scope = ['mine', 'team', 'history'].includes(cleanStr(req.query.scope)) ? cleanStr(req.query.scope) : 'mine';
    if (scope === 'history') {
      const feed = feedForViewerV12163(await loadHistoryV12163(pool, deps, Date.now() - 7 * 86400000), v);
      return res.json({ ok: true, version: VER_V12163_AH, scope, owners: ownerKeys, items: feed, counts: { history: feed.length } });
    }
    if (!CACHE.data || Date.now() - CACHE.at > 15000 || req.query.fresh === '1') {
      CACHE.data = await loadPendingV12163(pool, deps);
      CACHE.at = Date.now();
    }
    const all = CACHE.data.items;
    const mine = filterForViewerV12163(all, v, 'mine');
    const team = filterForViewerV12163(all, v, 'team');
    // ?source=other — the Tasks → Approvals strip: department (fee / money) items stay in the tier queue right below it.
    const other = cleanStr(req.query.source) === 'other';
    const full = scope === 'team' ? team : mine;
    const list = other ? full.filter((i) => i.source !== 'DEPARTMENT_QUEUE') : full;
    const departmentCount = full.length - list.length;
    const cat = cleanStr(req.query.category).toUpperCase();
    const items = (CATEGORIES_V12163.includes(cat) ? list.filter((i) => i.category === cat) : list)
      .slice().sort((a, b) => ({ RED: 0, AMBER: 1, GREEN: 2 }[a.risk] - { RED: 0, AMBER: 1, GREEN: 2 }[b.risk]) || a.createdMs - b.createdMs)
      .map((i) => { const o = Object.assign({}, i); delete o.submitter; if (o.salary && !salaryVisibleV12163(v)) o.amountRs = null; return o; });
    const byCat = {};
    for (const c of CATEGORIES_V12163) byCat[c] = list.filter((i) => i.category === c).length;
    return res.json({
      ok: true, version: VER_V12163_AH, scope, owners: ownerKeys, canSeeTeam: canSeeTeamV12163(v),
      counts: {
        mine: other ? mine.filter((i) => i.source !== 'DEPARTMENT_QUEUE').length : mine.length,
        team: other ? team.filter((i) => i.source !== 'DEPARTMENT_QUEUE').length : team.length,
        red: list.filter((i) => i.risk === 'RED').length, byCategory: byCat, department: departmentCount
      },
      categories: CATEGORIES_V12163.map((c) => ({ id: c, label: CATEGORY_LABELS_V12163[c] })),
      sourcesUnavailable: CACHE.data.errors, items: items.slice(0, 400), truncated: items.length > 400
    });
  });

  app.post('/api/v12163/approvals/decide', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    if (v.isPartner || v.isArpita || v.isMamta) return res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN_V12163', error: 'Approvals are handled by the Samyak team.' });
    const b = req.body || {};
    const key = cleanStr(b.key);
    const decision = cleanStr(b.decision).toUpperCase();
    const [kind, ...rest] = key.split(':');
    const id = rest.join(':');
    if (!kind || !id || !decision) return res.status(400).json({ ok: false, error: 'key and decision are required.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    CACHE.at = 0;

    if (kind === 'V770') {
      if (decision === 'REVERSE') return res.redirect(307, `/api/v12157/approvals/${encodeURIComponent(id)}/reconsider`);
      return res.redirect(307, `/api/v12157/approvals/${encodeURIComponent(id)}/decide`);
    }
    const ownerKeys = new Set(ownerKeysForViewerV12163(v));
    const actor = cleanLow(v.email);
    if (kind === 'CORR') {
      const row = (await safeRows(pool, `SELECT * FROM samyak_corrections_queue_v760 WHERE request_id = $1`, [id]))[0];
      if (!row) return res.status(404).json({ ok: false, error: 'Correction not found.' });
      const item = fromCorrectionV12163(row);
      if (!(v.isCmd || v.isSubAdmin || ownerKeys.has(item.owner))) return res.status(403).json({ ok: false, code: 'NOT_YOUR_APPROVAL_V12163', error: `This one is for ${OWNER_LABELS_V12163[item.owner]}.` });
      if (!item.reopened) {
        if (!['APPROVE', 'REJECT'].includes(decision)) return res.status(400).json({ ok: false, error: 'Approve or Reject.' });
        return res.redirect(307, '/api/v76/corrections/act');
      }
      if (!['DONE', 'REJECT'].includes(decision)) return res.status(400).json({ ok: false, error: 'Done or Not needed.' });
      if (!v.isCmd && item.submitter && item.submitter === actor) return res.status(403).json({ ok: false, code: 'MAKER_CHECKER_V12163', error: 'You raised this request — someone else must close it.' });
      const note = cleanStr(b.reason).slice(0, 400);
      if (decision === 'REJECT' && note.length < 5) return res.status(400).json({ ok: false, error: 'Write a short reason (5+ characters).' });
      const upd = await pool.query(`UPDATE samyak_corrections_queue_v760
            SET status = $2, reviewed_by = $3, review_remarks = left(COALESCE(review_remarks, '') || $4, 2000), updated_at = NOW()
          WHERE request_id = $1 AND status = 'REOPENED_V12163' RETURNING request_id`,
      [id, decision === 'DONE' ? 'APPLIED_BY_OWNER_V12163' : 'REJECTED', actor, ` [v12.1.63] ${decision === 'DONE' ? 'Applied' : 'Not needed'} by ${actor.split('@')[0]}${note ? `: ${note}` : ''}.`]);
      if (!upd.rowCount) return res.status(409).json({ ok: false, error: 'Already closed by someone else.' });
      await pool.query(`INSERT INTO samyak_v12163_approval_events (item_key, category, owner_key, action, actor, note, snapshot_json) VALUES ($1, 'CORRECTION', $2, $3, $4, $5, $6::jsonb)`,
        [key, item.owner, decision === 'DONE' ? 'DONE' : 'REJECTED', actor, note, JSON.stringify({ field: item.title, enrolmentId: item.enrolmentId })]).catch(() => {});
      return res.json({ ok: true, key, status: decision === 'DONE' ? 'Done' : 'Closed' });
    }
    if (kind === 'FLAG') {
      if (decision !== 'RESOLVE') return res.status(400).json({ ok: false, error: 'Resolve only.' });
      const f = (await safeRows(pool, `SELECT * FROM samyak_v12163_audit_flags WHERE flag_id = $1`, [num(id)]))[0];
      if (!f) return res.status(404).json({ ok: false, error: 'Flag not found.' });
      const owner = cleanStr(f.owner_key) || 'SHANKAR';
      if (!(v.isCmd || v.isSubAdmin || ownerKeys.has(owner))) return res.status(403).json({ ok: false, code: 'NOT_YOUR_APPROVAL_V12163', error: `This one is for ${OWNER_LABELS_V12163[owner] || owner}.` });
      const upd = await pool.query(`UPDATE samyak_v12163_audit_flags SET status = 'RESOLVED', resolved_by = $2, resolved_at = NOW() WHERE flag_id = $1 AND status = 'OPEN' RETURNING flag_id`, [num(id), actor]);
      if (!upd.rowCount) return res.status(409).json({ ok: false, error: 'Already resolved.' });
      await pool.query(`INSERT INTO samyak_v12163_approval_events (item_key, category, owner_key, action, actor, note) VALUES ($1, 'AUDIT_FLAG', $2, 'APPROVED', $3, 'Resolved')`, [key, owner, actor]).catch(() => {});
      return res.json({ ok: true, key, status: 'Resolved' });
    }
    if (decision === 'FLAG') {
      await pool.query(`INSERT INTO samyak_v12163_approval_events (item_key, category, owner_key, action, actor, note) VALUES ($1, $2, 'CMD', 'FLAGGED', $3, $4)`,
        [key, cleanStr(b.category).toUpperCase() || 'AUDIT_FLAG', actor, cleanStr(b.reason).slice(0, 400) || 'Flagged for CMD']).catch(() => {});
      return res.json({ ok: true, key, status: 'Flagged for CMD' });
    }
    return res.status(400).json({ ok: false, error: 'This item is decided on its own desk — use the Open link.' });
  });
}

module.exports = {
  VER_V12163_AH,
  CATEGORIES_V12163,
  CATEGORY_LABELS_V12163,
  categoryForConstraintV12163,
  ownerForQueueV12163,
  feedOwnerForV12163,
  riskBadgeV12163,
  isPartnerFeeReductionV12163,
  fromV770V12163,
  fromCorrectionV12163,
  fromFlagV12163,
  ownerKeysForViewerV12163,
  filterForViewerV12163,
  feedForViewerV12163,
  loadPendingV12163,
  loadHistoryV12163,
  mountV12163ApprovalsHubRoutes
};
