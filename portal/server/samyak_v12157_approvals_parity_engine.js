'use strict';
/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.57 — Gate 176
 *  1. Sub-Admin parity: Monika Sain = Meghna Agarwal (same queues, same approval authority on ✏ Corrections and
 *     ✅ Approvals). Only two exclusions stay: final Salary +/- is CMD-only, and Monika (and Priyanka) get HTTP 403 on
 *     Salary / CTC / Payroll routes (`createSalaryRouteLockMiddlewareV12157`) on top of the v12.1.43 JSON strip.
 *  2. 3-tier approvals on mumbai_dept_issues_v770 with a 6-working-hour human-first SLA (Mon–Sat 10:00–19:00 IST,
 *     Sundays and SAMYAK_APPROVAL_HOLIDAYS_IST excluded). Tier 1 (🟢 Safe) may be auto-approved only after it has
 *     sat untouched for ≥ 6 working hours; Tier 2 (🟡) is a 1-click batch list; Tier 3 (🔴) is never auto-approved.
 *     The auto-approver itself is the v12.1.44 runner (DRY_RUN unless CMD switches it to LIVE).
 *  3. AI Auto-Approved audit list with Reject / Reconsider: downstream writes are inspected first; a clean item is
 *     rolled back atomically, otherwise the exact compensating cure is returned and logged as a task.
 *  4. 11:00 IST role-scoped digests (CMD · Meghna · Monika · Shankar · Rakesh · Priyanka): idempotent per IST day,
 *     dry-run preview endpoint, in-app delivery; e-mail only when SAMYAK_V12157_DIGEST_EMAIL=1.
 *  5. Admin dashboard Branch Benchmarks: live Dec-26 Brand-Owned actuals vs the ₹64.18L capped and ₹89.70L full
 *     targets, from the canonical v12.1.2 receipts CTE (queryDirectPostgresDashboardTruthV1212).
 * Kill switches: SAMYAK_V12157_SUBADMIN_FINAL=0 (Sub-Admins back to step-1 checkers), SAMYAK_V12157_TIERS=0
 * (v12.1.44 tier rules), SAMYAK_V12157_SALARY_ROUTE_LOCK=0, SAMYAK_V12157_DIGEST=0.
 * ============================================================================ */

const v44 = require('./samyak_v12144_mega_release_engine');

const VER_V12157 = 'v12.1.57';
const IST_OFFSET_MS = 19800000;
const CMD_EMAIL_V12157 = ['mmittal', '2000', '@', 'gmail.com'].join('');
const MEGHNA_LOGIN_V12157 = 'smilewithmahak@gmail.com';

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function istYmd(ms) { return new Date((ms || Date.now()) + IST_OFFSET_MS).toISOString().slice(0, 10); }
function istLabel(ms) { return new Date((ms || Date.now()) + IST_OFFSET_MS).toISOString().slice(0, 16).replace('T', ' ') + ' IST'; }
function inrL(rs) { return `₹${(Math.round(num(rs) / 1000) / 100).toFixed(2)}L`; }
function inr(rs) { return '₹' + Math.round(num(rs)).toLocaleString('en-IN'); }

// ---------------------------------------------------------------------------
// 1. Sub-Admin parity
// ---------------------------------------------------------------------------
function subAdminFinalOnV12157() { return process.env.SAMYAK_V12157_SUBADMIN_FINAL !== '0'; }
/** Monika and Meghna (both v700 Sub-Admins) — never CMD. */
function isSubAdminParityV12157(viewer) { return Boolean(viewer && viewer.isSubAdmin && !viewer.isCmd && !viewer.isEffectiveCmd); }

const SALARY_TEXT_RE_V12157 = /\b(salary|ctc|payroll|wage|stipend|increment|hike|appraisal)\b/i;
/** Hiring requisitions carry the offered trainer salary as amount_rs — a budget, not a money movement, and compensation data. */
function isCompensationAmountV12157(item) {
  return /TRAINER|HIRING|REQUISITION/.test(cleanStr(item && item.constraintCode).toUpperCase()) || /REQUEST_TRAINER|HIRING/i.test(cleanStr(item && item.formType));
}
function isSalaryItemV12157(item) {
  const code = cleanStr(item && item.constraintCode).toUpperCase();
  return code === 'SALARY_CHANGE' || /SALARY|PAYROLL|CTC/.test(code) || SALARY_TEXT_RE_V12157.test(`${cleanStr(item && item.title)} ${cleanStr(item && item.formType)}`);
}

// Salary / CTC / Payroll routes. "salary-worth-roi" (student career ROI) is not compensation data and stays open.
const SALARY_ROUTE_RE_V12157 = /^\/api\/[^?]*?(?:payroll|salary[-_]?slip|salary[-_]?sheet|salaries|\/ctc\b|ctc[-_]|staff[-_]?salary|salary\/)/i;
const SALARY_ROUTE_ALLOW_RE_V12157 = /salary-worth-roi/i;
function isSalaryRouteV12157(p) { return SALARY_ROUTE_RE_V12157.test(cleanStr(p)) && !SALARY_ROUTE_ALLOW_RE_V12157.test(cleanStr(p)); }

function createSalaryRouteLockMiddlewareV12157() {
  let isStrip = null;
  try { isStrip = require('./samyak_v12143_admin_pending_onboarding_certs_engine').isSalaryStripRequestV12143; } catch (_e) { isStrip = null; }
  return function salaryRouteLockV12157(req, res, next) {
    if (process.env.SAMYAK_V12157_SALARY_ROUTE_LOCK === '0') return next();
    const p = cleanStr(req.path);
    if (!p.startsWith('/api/') || !isSalaryRouteV12157(p)) return next();
    if (typeof isStrip === 'function' && isStrip(req)) {
      return res.status(403).json({ ok: false, code: 'SALARY_LOCK_V12157', error: 'Salary, CTC and Payroll data are not available for your login.' });
    }
    return next();
  };
}

// ---------------------------------------------------------------------------
// 2. Tier rules (pure). Codes are the live constraintCode values on mumbai_dept_issues_v770.
// ---------------------------------------------------------------------------
const TIER1_RULES_V12157 = {
  PROFILE_BATCH_NON_FEE_FIX: 'Zero-cash typo / name / batch fix',
  BRANCH_OR_BATCH_TRANSFER_APPROVAL: 'Zero-cash batch / branch switch',
  DUPLICATE_SUBMISSION_VOID_CHECK: 'Duplicate cleanup (void of a duplicate entry)',
  OCR_VERIFIED_RECEIPT: 'OCR-verified receipt',
  BYLOAN_DO_SUBVENTION_RECON: 'Verified ByLoan NBFC subvention (DO + proof attached)',
  CERT_SPELLING_FIRST_FREE: '1st-time free certificate spelling fix',
  CERT_5GATE_HQ_PRINTOK: 'Fully-paid standard certificate (canonical due ₹0)',
  PARTNER_COURSE_SWITCH: 'Partner course switch (zero cash)',
  PARTNER_ZERO_REFUND_DROPOUT: 'Partner zero-refund dropout',
  OLD_SCREENSHOT: 'Old screenshot (verified receipt)',
  SCREENSHOT_WINDOW: 'Screenshot window',
  MISSING_PHYSICAL_RECEIPT: 'Missing physical receipt (digital proof present)',
  PROFILE_CORRECTION: 'Profile correction',
  BATCH_TIMING: 'Batch timing'
};
const TIER2_RULES_V12157 = {
  SCHOLARSHIP_OVER_15_PCT: 'Brand-Owned fee concession within policy',
  SENSITIVE_EXPENSE_HEAD: 'Branch expense with bill (within threshold)',
  BRAND_EXAM_VOUCHER_GATE: 'Brand / Govt exam voucher',
  TRAINER_72H_SLA_ASSIGNMENT: 'Routine hiring / trainer assignment step',
  DUE_DATE_EXTENSION: 'Minor installment extension',
  LEAVE_REQUEST: 'Routine HR / leave step',
  PARTNER_ONBOARDING_STEP: 'Routine partner step'
};
const TIER3_RULES_V12157 = {
  SPLIT_SIBLING_SHARED_UTR: ['Duplicate / shared UTR across admissions', 'Match the UTR in the bank statement; keep one receipt and void the duplicate.'],
  DUPLICATE_UTR: ['Duplicate UTR / screenshot', 'Match the UTR in the bank statement; void the duplicate receipt.'],
  DUPLICATE_RECEIPT: ['Duplicate receipt', 'Void the duplicate receipt after checking the bank statement.'],
  MONEY_LEDGER_MUTATION_CMD_GATE: ['Fee / ledger edit after receipt (backdated money mutation)', 'Check the original receipt and the reason; approve only with proof.'],
  BACKDATED_FEE_EDIT: ['Backdated fee edit', 'Ask for the reason and the original receipt before approving.'],
  FEE_REDUCTION_AFTER_RECEIPT: ['Fee reduction after receipt', 'Verify proof and the approver of the original fee.'],
  EXPENSE_MISSING_BILL_SS: ['Expense without bill / screenshot', 'Send back to the branch to attach the bill.'],
  CASH_MISMATCH: ['HISAB / custodian cash variance without bank slip', 'Collect the bank-deposit slip before settling.'],
  REFUND: ['Refund', 'Verify the refund reason and the payee account.'],
  SALARY_CHANGE: ['Salary change (CMD-only final)', 'CMD decides salary changes.'],
  ROLE_ACL_ESCALATION: ['Unauthorized role / ACL escalation', 'Confirm with CMD before granting access.'],
  PERSONAL_UPI_PAYEE: ['Personal UPI / non-Samyak payee', 'Pay only to a Samyak account; ask for a corrected payee.'],
  OVERCLAIM_ABOVE_OCR: ['Claim above the OCR amount', 'Approve only the OCR-verified amount.'],
  CERTIFICATE_WITH_DUE: ['Certificate with unpaid Brand-Owned dues', 'Collect the due before printing the certificate.'],
  SCHOLARSHIP_OVER_40_PCT: ['Brand-Owned waiver above 40%', 'Needs written justification and proof.']
};
const MONEY_CODE_RE_V12157 = /UTR|RECEIPT|FEE|LEDGER|EXPENSE|CASH|REFUND|BYLOAN|SUBVENTION|SCHOLARSHIP|WAIVER|PAYMENT/;

/** "Booked at ₹3,000 vs Listed ₹4,200" → 28.6 (% concession). */
function discountPctFromDetailV12157(detail) {
  const m = /Booked at ₹\s*([\d,]+)\s*vs\s*Listed ₹\s*([\d,]+)/i.exec(cleanStr(detail));
  if (!m) return 0;
  const booked = num(m[1]);
  const listed = num(m[2]);
  return listed > 0 && booked >= 0 && booked < listed ? Math.round((1 - booked / listed) * 1000) / 10 : 0;
}

/**
 * v12.1.57 tier overlay on top of the v12.1.44 base result (amount / discount / Partner fee lock).
 * item: { amountRs, constraintCode, hasProofAttached, discountPct, detail, ownership ('BRAND_OWNED'|'PARTNER'|...),
 *         dueVerified, dueRs, flags: { payeePersonal, proofTampered, ocrAmountRs, utrDuplicate, backdated,
 *         cashVarianceRs, bankSlipAttached, aclEscalation } }
 */
function overlayTierV12157(item, base) {
  const b = base || {};
  if (process.env.SAMYAK_V12157_TIERS === '0') return b;
  const it = item || {};
  const policy = v44.TIER_POLICY_V12144 || { tier1MaxRs: 5000, tier3MinRs: 25000 };
  const code = cleanStr(it.constraintCode).toUpperCase();
  const amount = num(it.amountRs);
  const f = it.flags || {};
  const isBo = cleanStr(it.ownership).toUpperCase() === 'BRAND_OWNED';
  const discountPct = num(it.discountPct) || discountPctFromDetailV12157(it.detail);
  const isComp = isCompensationAmountV12157(it);
  const isMoney = !isComp && (amount > 0 || MONEY_CODE_RE_V12157.test(code));
  const t3 = [];
  const cure = [];
  const add = (label, action, impact) => { t3.push(label); if (action) cure.push(action); if (impact != null) it.__impact = Math.max(num(it.__impact), num(impact)); };

  if (TIER3_RULES_V12157[code]) add(TIER3_RULES_V12157[code][0], TIER3_RULES_V12157[code][1], amount);
  if (amount >= policy.tier3MinRs && code !== 'BYLOAN_DO_SUBVENTION_RECON' && !isComp) add(`₹ impact ${inr(amount)} ≥ ${inr(policy.tier3MinRs)}`, 'High value — verify proof before approving.', amount);
  if (code === 'BYLOAN_DO_SUBVENTION_RECON' && amount >= policy.tier3MinRs * 2) add(`ByLoan subvention ${inr(amount)} above ${inr(policy.tier3MinRs * 2)}`, 'Match the NBFC DO and disbursal before approving.', amount);
  if (isMoney && amount > 0 && it.hasProofAttached === false) add('Missing proof (no screenshot / bill attached)', 'Send back to the branch to attach proof.', amount);
  if (f.proofTampered) add('Tampered / edited proof', 'Reject and ask for the original proof.', amount);
  if (f.payeePersonal) add('Personal UPI / non-Samyak payee', 'Pay only to a Samyak account; ask for a corrected payee.', amount);
  if (num(f.ocrAmountRs) > 0 && amount > num(f.ocrAmountRs) + 1) add(`Overclaim: ${inr(amount)} vs OCR ${inr(f.ocrAmountRs)}`, 'Approve only the OCR-verified amount.', amount - num(f.ocrAmountRs));
  if (f.utrDuplicate) add('Duplicate UTR / screenshot', 'Void the duplicate receipt after checking the bank statement.', amount);
  if (f.backdated) add('Backdated fee edit', 'Ask for the reason and the original receipt.', amount);
  if (num(f.cashVarianceRs) > 0 && !f.bankSlipAttached) add(`HISAB cash variance ${inr(f.cashVarianceRs)} without bank slip`, 'Collect the bank-deposit slip before settling.', f.cashVarianceRs);
  if (f.aclEscalation) add('Unauthorized role / ACL escalation', 'Confirm with CMD before granting access.', 0);
  if (code === 'SCHOLARSHIP_OVER_15_PCT' && discountPct > 40) add(`${isBo ? 'Brand-Owned w' : 'W'}aiver ${discountPct}% > 40%${it.hasProofAttached ? '' : ' without proof'}`, 'Needs written justification and proof; check the minimum-fee rule.', amount);
  if (/^CERT/.test(code) && it.dueVerified && num(it.dueRs) > 0 && isBo) add(`Certificate with unpaid Brand-Owned due ${inr(it.dueRs)}`, 'Collect the due before printing the certificate.', it.dueRs);
  if (b.partnerFeeLock) add(cleanStr(b.policyViolated) || 'Partner fee reduction (royalty impact)', 'Girish reviews; CMD decides. Never auto-approved.', amount);

  const out = Object.assign({}, b);
  delete out.__impact;
  if (t3.length) {
    out.tier = 3;
    out.policyViolated = Array.from(new Set(t3)).join('; ');
    out.recommendation = `BLOCKED — never auto-approved. ${Array.from(new Set(cure)).join(' ')}`.trim();
    out.impactRs = Math.max(num(it.__impact), amount);
    out.ruleLabel = TIER3_RULES_V12157[code] ? TIER3_RULES_V12157[code][0] : t3[0];
  } else {
    let tier1 = false;
    let label = TIER1_RULES_V12157[code] || '';
    if (label) {
      if (code === 'CERT_5GATE_HQ_PRINTOK' || code === 'CERT_SPELLING_FIRST_FREE') tier1 = amount === 0 && it.dueVerified === true && num(it.dueRs) <= 0;
      else if (code === 'BYLOAN_DO_SUBVENTION_RECON') tier1 = it.hasProofAttached === true;
      else if (/^PARTNER_/.test(code) || code === 'BRANCH_OR_BATCH_TRANSFER_APPROVAL' || code === 'PROFILE_BATCH_NON_FEE_FIX' || code === 'DUPLICATE_SUBMISSION_VOID_CHECK') tier1 = amount === 0;
      else tier1 = amount <= policy.tier1MaxRs;
    } else if (code === 'SCHOLARSHIP_OVER_15_PCT' && b.tier === 1) {
      tier1 = true; label = 'Small Brand-Owned concession (≤ 25%)';
    }
    if (tier1) {
      out.tier = 1;
      out.ruleLabel = label;
      out.policyViolated = 'NONE';
      out.recommendation = 'Low risk & reversible — auto-approval after 6 working hours untouched (human first).';
    } else {
      out.tier = 2;
      out.ruleLabel = TIER2_RULES_V12157[code] || label || 'Judgment call';
      out.policyViolated = 'NONE';
      out.recommendation = label && /^CERT/.test(code) ? 'Due not verified ₹0 yet — check the ledger, then approve.' : 'Low risk — review and use Approve All for the clean ones.';
    }
    out.impactRs = amount;
  }
  out.cmdOnly = Boolean(b.partnerFeeLock || isSalaryItemV12157(it));
  out.discountPct = discountPct;
  return out;
}

// ---------------------------------------------------------------------------
// 3. Queue loading (enriched: canonical due for certificates, ownership, probe rows dropped, holds honoured)
// ---------------------------------------------------------------------------
function ownershipOfBranchV12157(branch, deps) {
  const raw = cleanStr(branch);
  if (!raw) return 'UNKNOWN';
  try {
    const arpita = ((deps && deps.samyakV700 && deps.samyakV700.ARPITA_BRANCH_BENCHMARKS_V700) || []).map((x) => cleanLow(x.branch).replace(/[^a-z0-9]/g, ''));
    if (arpita.includes(cleanLow(raw).replace(/[^a-z0-9]/g, ''))) return 'ARPITA_JV';
  } catch (_e) {}
  try {
    const t = require('./samyak_v1212_brand_owned_truth_helper');
    if (t.isCanonicalBrandOwnedBranchV1212(raw) || /corporate\s*office|head\s*office/i.test(raw)) return 'BRAND_OWNED';
  } catch (_e) {}
  return 'PARTNER';
}

function flagsFromPayloadV12157(p) {
  const x = p || {};
  const payee = cleanLow(x.payeeType || x.payeeKind || '');
  return {
    payeePersonal: payee === 'personal' || x.personalUpi === true || x.payeePersonal === true,
    proofTampered: x.proofTampered === true || x.tamperedProof === true,
    ocrAmountRs: num(x.ocrAmountRs || x.ocrAmount),
    utrDuplicate: x.utrDuplicate === true || x.duplicateUtr === true,
    backdated: x.backdated === true || x.isBackdated === true,
    cashVarianceRs: num(x.cashVarianceRs),
    bankSlipAttached: x.bankSlipAttached === true,
    aclEscalation: x.aclEscalation === true || x.roleEscalation === true
  };
}

function projectRowV12157(r, nowMs, deps, dueByEid) {
  const payload = (r && r.payload_json && typeof r.payload_json === 'object') ? r.payload_json : {};
  const createdMs = new Date(r.created_at || Date.now()).getTime();
  const eid = cleanStr(r.enrolment_id || payload.enrolmentId);
  const due = dueByEid && eid ? dueByEid.get(eid.toUpperCase().replace(/[\s-]/g, '')) : undefined;
  const item = {
    id: cleanStr(r.issue_id),
    source: 'mumbai_dept_issues_v770',
    department: cleanStr(r.department),
    queue: v44.queueKeyForDeptV12144(r.department),
    status: cleanStr(r.status),
    branch: cleanStr(r.branch || payload.branch),
    enrolmentId: eid,
    studentName: cleanStr(payload.studentName),
    formId: cleanStr(r.form_id || payload.formId),
    formType: cleanStr(r.form_type || payload.formType),
    amountRs: num(r.amount_rs),
    submitter: cleanLow(r.raised_by_email || payload.raisedByEmail),
    submitterName: cleanStr(payload.raisedBy),
    title: cleanStr(payload.title),
    detail: cleanStr(payload.detail).slice(0, 400),
    constraintCode: cleanStr(payload.constraintCode || payload.code),
    hasProofAttached: payload.hasProofAttached === true || payload.hasProofAttached === 'true' ? true : (payload.hasProofAttached === false || payload.hasProofAttached === 'false' ? false : undefined),
    proofUrl: cleanStr(payload.proofUrl),
    discountPct: num(payload.discountPct || payload.scholarshipPct),
    ownership: ownershipOfBranchV12157(r.branch || payload.branch, deps),
    dueVerified: due !== undefined,
    dueRs: due === undefined ? null : Math.max(0, Math.round(num(due))),
    hold: payload.v12157Hold === true,
    holdBy: cleanStr(payload.v12157HoldBy),
    flags: flagsFromPayloadV12157(payload),
    createdAtIst: istLabel(createdMs),
    createdMs
  };
  const base = v44.classifyApprovalTierBaseV12144 ? v44.classifyApprovalTierBaseV12144(item) : v44.classifyApprovalTierV12144(item);
  Object.assign(item, overlayTierV12157(item, base));
  if (base && base.queue === 'CMD') item.queue = 'CMD';
  item.salary = isSalaryItemV12157(item);
  item.compensationAmount = isCompensationAmountV12157(item);
  item.sla = v44.slaCountdownV12144(createdMs, nowMs);
  item.autoEligibleNow = item.tier === 1 && item.sla.eligible && !item.hold;
  item.countdownLabel = item.tier !== 1 ? '' : (item.hold ? `✋ On hold by ${item.holdBy || 'approver'} — no auto-approval`
    : (item.sla.eligible ? 'Eligible for AI auto-approval now' : `Auto-approves in ${fmtDurV12157(item.sla.workingMsRemaining)} if untouched`));
  return item;
}

function fmtDurV12157(ms) {
  const m = Math.max(0, Math.ceil(num(ms) / 60000));
  const h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60}m` : `${m}m`;
}

function isProbeRowV12157(r) {
  const p = (r && r.payload_json) || {};
  return p.sanityDryRun === true || p.sanityDryRun === 'true' || /probe|sanity|dry\s*run/i.test(`${cleanStr(p.studentName)} ${cleanStr(r && r.raised_by_email)}`);
}

async function loadDueMapV12157(pool, eids) {
  const map = new Map();
  const keys = Array.from(new Set((eids || []).map((e) => cleanStr(e).toUpperCase().replace(/[\s-]/g, '')).filter(Boolean)));
  if (!pool || !keys.length) return map;
  try {
    const r = await pool.query(
      `/* samyak:heavy-read */ SELECT UPPER(REPLACE(REPLACE(norm_enrollment_id,'-',''),' ','')) AS k, canonical_balance_due AS due
         FROM v_canonical_student_fee_ledger WHERE UPPER(REPLACE(REPLACE(norm_enrollment_id,'-',''),' ','')) = ANY($1)`, [keys]);
    for (const x of r.rows || []) map.set(cleanStr(x.k), num(x.due));
  } catch (_e) {
    try {
      const r = await pool.query(`SELECT UPPER(REPLACE(BTRIM(enrollment_id),'-','')) AS k, balance_due AS due FROM admissions WHERE UPPER(REPLACE(BTRIM(enrollment_id),'-','')) = ANY($1)`, [keys]);
      for (const x of r.rows || []) map.set(cleanStr(x.k), num(x.due));
    } catch (_e2) { /* due unknown → certificates stay Tier 2 (never auto) */ }
  }
  return map;
}

async function loadQueueV12157(pool, nowMs, deps) {
  if (!pool) return [];
  const r = await pool.query(
    `SELECT issue_id, created_at, department, status, branch, enrolment_id, form_id, form_type, amount_rs, raised_by_email, payload_json
       FROM mumbai_dept_issues_v770 WHERE status = 'PENDING_DEPT_APPROVAL' ORDER BY created_at ASC LIMIT 2000`);
  const rows = (r.rows || []).filter((x) => !isProbeRowV12157(x));
  const certEids = rows.filter((x) => /^CERT/i.test(cleanStr(x.payload_json && x.payload_json.constraintCode))).map((x) => x.enrolment_id);
  const dueMap = await loadDueMapV12157(pool, certEids);
  return rows.map((x) => projectRowV12157(x, nowMs || Date.now(), deps, dueMap));
}

async function loadAutoApprovedV12157(pool, sinceMs, deps) {
  if (!pool) return [];
  try {
    const r = await pool.query(
      `SELECT a.action_id, a.source_id, a.tier, a.owner_queue, a.amount_rs, a.working_hours_waited, a.before_json, a.after_json, a.reason, a.created_at,
              d.status AS current_status, d.branch, d.enrolment_id, d.form_type, d.payload_json
         FROM samyak_v12144_auto_approval_actions a
         LEFT JOIN mumbai_dept_issues_v770 d ON d.issue_id = a.source_id
        WHERE a.decision = 'AUTO_APPROVED' AND a.created_at >= $1
        ORDER BY a.created_at DESC LIMIT 300`, [new Date(sinceMs).toISOString()]);
    return (r.rows || []).map((x) => {
      const p = x.payload_json || {};
      const o = {
        actionId: x.action_id, id: x.source_id, tier: x.tier, queue: x.owner_queue, amountRs: num(x.amount_rs),
        workingHoursWaited: num(x.working_hours_waited), approvedAtIst: istLabel(new Date(x.created_at).getTime()),
        currentStatus: cleanStr(x.current_status), stillApproved: /^AUTO_APPROVED/.test(cleanStr(x.current_status)),
        branch: cleanStr(x.branch), enrolmentId: cleanStr(x.enrolment_id), formType: cleanStr(x.form_type),
        title: cleanStr(p.title), constraintCode: cleanStr(p.constraintCode), reason: cleanStr(x.reason),
        before: x.before_json || {}, after: x.after_json || {}
      };
      // Same visibility facts as pending items, so Partner-only / salary firewalls apply to the audit list too.
      o.ownership = ownershipOfBranchV12157(o.branch, deps);
      o.salary = isSalaryItemV12157(o);
      return o;
    });
  } catch (_e) { return []; }
}

// ---------------------------------------------------------------------------
// 4. Viewer scope
// ---------------------------------------------------------------------------
const ALL_QUEUES_V12157 = ['CMD', 'SHANKAR', 'RAKESH', 'MEGHNA', 'MONIKA', 'PRIYANKA'];
function scopeForViewerV12157(viewer) {
  if (!viewer) return { queues: [], key: '' };
  if (viewer.isCmd) return { queues: ALL_QUEUES_V12157.slice(), key: 'CMD', label: 'CMD — whole organisation' };
  if (isSubAdminParityV12157(viewer)) return { queues: ALL_QUEUES_V12157.slice(), key: viewer.named || 'SUB_ADMIN', label: 'Sub-Admin — all queues (same as CMD except Salary)', subAdmin: true };
  if (['SHANKAR', 'RAKESH', 'MEGHNA', 'MONIKA', 'PRIYANKA'].includes(viewer.named)) return { queues: [viewer.named], key: viewer.named, label: `${viewer.named} queue` };
  return { queues: [], key: '' };
}

/** What a viewer may see of an item (salary / Partner isolation). */
function itemVisibleV12157(item, viewer) {
  if (!item || !viewer) return false;
  if (item.salary && !(viewer.isCmd || viewer.named === 'RAKESH')) return false;
  if (viewer.named === 'PRIYANKA' && !viewer.isCmd && item.ownership !== 'PARTNER') return false;
  return true;
}

/** Monika / Priyanka never receive compensation figures (trainer salary budgets). */
function isSalaryLockedViewerV12157(viewer) { return Boolean(viewer && !viewer.isCmd && ['MONIKA', 'PRIYANKA'].includes(viewer.named)); }
function redactForViewerV12157(item, viewer) {
  if (!item || !item.compensationAmount || !isSalaryLockedViewerV12157(viewer)) return item;
  return Object.assign({}, item, { amountRs: null, impactRs: null, compensationRedacted: true });
}

/** May this viewer APPROVE / REJECT / HOLD this item? Returns { ok, code, error }. */
function canDecideV12157(viewer, item, decision, body) {
  const d = cleanStr(decision).toUpperCase();
  if (!viewer || !item) return { ok: false, code: 'NOT_FOUND', error: 'Item not found.' };
  const scope = scopeForViewerV12157(viewer);
  if (!scope.queues.includes(item.queue) || !itemVisibleV12157(item, viewer)) return { ok: false, http: 403, code: 'NOT_YOUR_QUEUE_V12157', error: 'This item is not in your approval queues.' };
  if (item.salary && !viewer.isCmd && d === 'APPROVE') return { ok: false, http: 403, code: 'SALARY_CMD_ONLY_V12157', error: 'Final Salary +/- decisions are CMD-only.' };
  if (item.cmdOnly && !viewer.isCmd && d === 'APPROVE') return { ok: false, http: 403, code: 'CMD_ONLY_V12157', error: 'Partner fee reductions stay with Girish → CMD (Partner No-Reduction lock).' };
  if (d === 'APPROVE' && !viewer.isCmd && item.submitter && item.submitter === cleanLow(viewer.email)) return { ok: false, http: 403, code: 'MAKER_CHECKER_V12157', error: 'You raised this request — another approver must decide it.' };
  if (d === 'APPROVE' && item.tier === 3) {
    const elevated = viewer.isCmd || (isSubAdminParityV12157(viewer) && subAdminFinalOnV12157());
    if (!elevated) return { ok: false, http: 403, code: 'TIER3_ELEVATED_ONLY_V12157', error: 'Tier 3 items need CMD or a Sub-Admin (Monika / Meghna). You can reject or hold.' };
    if (cleanStr(body && body.reason).length < 10 || !(body && body.acknowledgeTier3 === true)) return { ok: false, http: 400, code: 'TIER3_JUSTIFY_V12157', error: 'Tier 3: tick the acknowledgement and write a reason (10+ characters).' };
  }
  if (d === 'REJECT' && cleanStr(body && body.reason).length < 5) return { ok: false, http: 400, code: 'REASON_REQUIRED_V12157', error: 'Write a reason (5+ characters) to reject.' };
  if (!['APPROVE', 'REJECT', 'HOLD', 'RELEASE'].includes(d)) return { ok: false, http: 400, code: 'BAD_DECISION', error: 'decision must be APPROVE, REJECT, HOLD or RELEASE.' };
  return { ok: true };
}

// ---------------------------------------------------------------------------
// 5. Reconsider (downstream inspection)
// ---------------------------------------------------------------------------
async function inspectDownstreamV12157(client, row) {
  const p = (row && row.payload_json) || {};
  const code = cleanStr(p.constraintCode).toUpperCase();
  const eid = cleanStr(row && row.enrolment_id);
  const checks = [];
  let blocker = null;
  if (/^CERT/.test(code) && eid) {
    try {
      const r = await client.query(
        `SELECT cert_uid, queue_stage FROM mumbai_certificates_v34 WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1)) ORDER BY submit_ms DESC NULLS LAST LIMIT 5`, [eid]);
      const issued = (r.rows || []).find((x) => /ISSUED|PRINTED|DISPATCH|EMAIL|DELIVER|QR/i.test(cleanStr(x.queue_stage)));
      checks.push({ check: 'Certificate already issued / QR / emailed?', result: issued ? `YES — ${issued.cert_uid} at ${issued.queue_stage}` : 'No' });
      if (issued) blocker = { why: `Certificate ${issued.cert_uid} is already ${issued.queue_stage}; it cannot be un-issued automatically.`, cure: 'Exams Desk: recall / void the issued certificate (QR revoke) and re-run the 5-gate check; a task has been raised.' };
    } catch (_e) { checks.push({ check: 'Certificate status', result: 'Could not read — treated as not reversible' }); blocker = { why: 'Certificate status could not be verified.', cure: 'Exams Desk to confirm certificate status manually.' }; }
  }
  if (MONEY_CODE_RE_V12157.test(code) && (cleanStr(row && row.form_id) || eid)) {
    try {
      const r = await client.query(
        `SELECT receipt_no, settled, audit_status FROM fee_receipts WHERE (receipt_no = $1 AND $1 <> '') OR (UPPER(TRIM(enrollment_id)) = UPPER(TRIM($2)) AND $2 <> '' AND receipt_date >= (NOW() - INTERVAL '45 days')) ORDER BY receipt_date DESC NULLS LAST LIMIT 10`,
        [cleanStr(row.form_id), eid]);
      const settled = (r.rows || []).find((x) => x.settled === true);
      checks.push({ check: 'Linked receipt already in a settled bank / HISAB batch?', result: settled ? `YES — ${settled.receipt_no}` : 'No' });
      if (settled && !blocker) blocker = { why: `Receipt ${settled.receipt_no} is already in a settled bank / HISAB batch.`, cure: 'Accounts: post a compensating reversal through ✏ Corrections (money → Accounts verify) instead of un-settling the batch; a task has been raised.' };
    } catch (_e) { checks.push({ check: 'Settled receipt batch', result: 'Not applicable / not readable' }); }
  }
  if (!checks.length) checks.push({ check: 'Downstream writes', result: 'None — the approval only changed the queue status' });
  return { checks, reversible: !blocker, blocker };
}

// ---------------------------------------------------------------------------
// 6. Digests
// ---------------------------------------------------------------------------
const DIGEST_APPROVERS_V12157 = ['CMD', 'MEGHNA', 'MONIKA', 'SHANKAR', 'RAKESH', 'PRIYANKA'];
const PORTAL_BASE_V12157 = 'https://portal.samyakinfotech.com';
function deepLinkV12157(id, tab) { return `${PORTAL_BASE_V12157}/#/tasks/approvals?tier=${encodeURIComponent(tab || '')}&focus=${encodeURIComponent(id)}`; }

function viewerForApproverV12157(key) {
  if (key === 'CMD') return { isCmd: true, named: '', email: CMD_EMAIL_V12157 };
  return { isCmd: false, named: key, isSubAdmin: false, email: '' };
}

/** Strictly role-scoped: CMD = everything; each named approver = own queue only (Monika / Priyanka: zero salary). */
function buildDigestV12157(key, items, autoApproved, nowMs) {
  const viewer = viewerForApproverV12157(key);
  const mine = (items || []).filter((i) => (key === 'CMD' || i.queue === key) && itemVisibleV12157(i, viewer));
  const auto = (autoApproved || []).filter((a) => (key === 'CMD' || a.queue === key) && itemVisibleV12157(a, viewer));
  const since = (nowMs || Date.now()) - 86400000;
  const t = (n) => mine.filter((i) => i.tier === n);
  const slim = (i0) => { const i = redactForViewerV12157(i0, viewer); return { id: i.id, title: i.title, branch: i.branch, amountRs: i.amountRs, link: deepLinkV12157(i.id, `T${i.tier}`) }; };
  const out = {
    approver: key,
    scope: key === 'CMD' ? 'ORG_WIDE' : `${key}_QUEUE_ONLY`,
    generatedAtIst: istLabel(nowMs),
    ymdIst: istYmd(nowMs),
    autoApproved24h: auto.filter((a) => new Date(a.approvedAtIst.replace(' IST', '').replace(' ', 'T') + ':00+05:30').getTime() >= since)
      .map((a) => ({ id: a.id, title: a.title, amountRs: a.amountRs, queue: a.queue, stillApproved: a.stillApproved, link: deepLinkV12157(a.id, 'AUTO') })),
    tier1Pending: t(1).map((i) => Object.assign(slim(i), { countdown: i.countdownLabel, autoApproveAtIst: i.sla.autoApproveAtIst })),
    tier2Batch: { count: t(2).length, totalRs: t(2).reduce((s, i) => s + (num(redactForViewerV12157(i, viewer).amountRs)), 0), items: t(2).slice(0, 25).map(slim) },
    tier3Flags: t(3).map((i) => Object.assign(slim(i), { impactRs: redactForViewerV12157(i, viewer).impactRs, policy: i.policyViolated, submitter: i.submitterName || i.submitter, recommendation: i.recommendation })),
    totals: { tier1: t(1).length, tier2: t(2).length, tier3: t(3).length, autoApproved24h: 0 }
  };
  out.totals.autoApproved24h = out.autoApproved24h.length;
  if (key === 'CMD') {
    out.slaBacklog = ALL_QUEUES_V12157.map((q) => {
      const qi = (items || []).filter((i) => i.queue === q);
      return { queue: q, pending: qi.length, tier1: qi.filter((i) => i.tier === 1).length, tier2: qi.filter((i) => i.tier === 2).length, tier3: qi.filter((i) => i.tier === 3).length, oldestWorkingHours: qi.reduce((m, i) => Math.max(m, num(i.sla && i.sla.workingHoursWaited)), 0) };
    });
  }
  return out;
}

function digestTextV12157(d) {
  const lines = [`Samyak One Portal — 11:00 AM approvals digest (${d.approver}) · ${d.generatedAtIst}`, ''];
  lines.push(`AI auto-approved (24h): ${d.totals.autoApproved24h}`);
  d.autoApproved24h.slice(0, 15).forEach((a) => lines.push(`  • ${a.id} ${a.title || ''} ${inr(a.amountRs)} — Reject / Reconsider: ${a.link}`));
  lines.push(`Tier 1 pending (6h SLA): ${d.totals.tier1}`);
  d.tier1Pending.slice(0, 15).forEach((a) => lines.push(`  • ${a.id} ${a.title || ''} — ${a.countdown}: ${a.link}`));
  lines.push(`Tier 2 batch: ${d.tier2Batch.count} (${inr(d.tier2Batch.totalRs)})`);
  lines.push(`Tier 3 high-risk: ${d.totals.tier3}`);
  d.tier3Flags.slice(0, 15).forEach((a) => lines.push(`  • ${a.id} ${inr(a.impactRs)} — ${a.policy}: ${a.link}`));
  if (d.slaBacklog) { lines.push('', 'SLA backlog by approver:'); d.slaBacklog.forEach((q) => lines.push(`  • ${q.queue}: ${q.pending} pending (T1 ${q.tier1} / T2 ${q.tier2} / T3 ${q.tier3})`)); }
  return lines.join('\n');
}

async function ensureDigestTableV12157(pool) {
  if (ensureDigestTableV12157.done) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS samyak_v12157_digest_runs (
    ymd_ist DATE NOT NULL, approver_key VARCHAR(20) NOT NULL, payload_json JSONB NOT NULL, delivered_via VARCHAR(40) NOT NULL,
    recipient VARCHAR(160), created_at TIMESTAMPTZ DEFAULT NOW(), PRIMARY KEY (ymd_ist, approver_key))`);
  ensureDigestTableV12157.done = true;
}

function approverEmailV12157(key, deps) {
  if (key === 'CMD') return CMD_EMAIL_V12157;
  if (key === 'MEGHNA') return MEGHNA_LOGIN_V12157;
  const named = (deps && deps.__named) || v44.loadNamedEmailsV12144(deps || {});
  return ((named && named[key]) || [])[0] || '';
}

/** One digest tick. dryRun (default) builds payloads only; live writes one row per approver per IST day (idempotent). */
async function runDigestTickV12157(pool, opts = {}, deps = {}) {
  const nowMs = opts.nowMs || Date.now();
  const dryRun = opts.dryRun !== false;
  const report = { version: VER_V12157, dryRun, ymdIst: istYmd(nowMs), atIst: istLabel(nowMs), approvers: {} };
  if (!pool) { report.skipped = 'NO_POOL'; return report; }
  const items = require('./samyak_v12176_partner_scope').hoQueueItemsV12176(await loadQueueV12157(pool, nowMs, deps)); // v12.1.76: Partner / JV off HO digests
  const auto = await loadAutoApprovedV12157(pool, nowMs - 7 * 86400000, deps);
  const sendEmail = process.env.SAMYAK_V12157_DIGEST_EMAIL === '1' && !dryRun;
  if (!dryRun) await ensureDigestTableV12157(pool);
  for (const key of (opts.only ? [opts.only] : DIGEST_APPROVERS_V12157)) {
    const d = buildDigestV12157(key, items, auto, nowMs);
    const entry = { totals: d.totals, delivered: 'DRY_RUN' };
    if (!dryRun) {
      const ins = await pool.query(
        `INSERT INTO samyak_v12157_digest_runs (ymd_ist, approver_key, payload_json, delivered_via, recipient) VALUES ($1,$2,$3::jsonb,$4,$5)
         ON CONFLICT (ymd_ist, approver_key) DO NOTHING RETURNING approver_key`,
        [d.ymdIst, key, JSON.stringify(d), sendEmail ? 'EMAIL+IN_APP' : 'IN_APP', approverEmailV12157(key, deps)]);
      entry.delivered = ins.rows && ins.rows.length ? (sendEmail ? 'EMAIL+IN_APP' : 'IN_APP') : 'ALREADY_SENT_TODAY';
      if (sendEmail && entry.delivered !== 'ALREADY_SENT_TODAY') {
        try {
          const mail = require('./samyak_v12138_direct_google_mail_helper');
          const to = approverEmailV12157(key, deps);
          if (to && typeof mail.sendViaResendOrSendGridV12138 === 'function') {
            const r = await mail.sendViaResendOrSendGridV12138({ toList: [to], subject: `[Samyak Portal] 11 AM approvals digest — ${key}`, textBody: digestTextV12157(d) });
            entry.emailSent = Boolean(r && r.sent);
          }
        } catch (_e) { entry.emailSent = false; }
      }
    } else {
      entry.preview = d;
    }
    report.approvers[key] = entry;
  }
  return report;
}

// ---------------------------------------------------------------------------
// 7. Branch Benchmarks (Dec-26 Brand-Owned)
// ---------------------------------------------------------------------------
const BENCHMARK_TARGETS_V12157 = {
  // ₹64.18L = the official Dec-26 capped benchmark (₹64,17,688, samyak_v1212_brand_owned_truth_helper.js header);
  // ₹89.70L = CMD's December full target (16-Dec-2026 release brief).
  '2026-12': { cappedRs: 6417688, cappedLabel: '₹64.18L', fullRs: 8970000, fullLabel: '₹89.70L' }
};
const BENCH_CACHE_V12157 = { at: 0, key: '', body: null };

function buildBenchmarksV12157(truth, monthPrefix) {
  const tgt = BENCHMARK_TARGETS_V12157[monthPrefix] || null;
  const bo = (truth && truth.brandOwned) || {};
  const hubs = Array.isArray(bo.hubs) ? bo.hubs : [];
  const actual = Math.round(num(bo.collectedRs));
  const bmTotal = hubs.reduce((s, h) => s + num(h.monthlyBenchmarkRs), 0);
  const pct = (a, t) => (t > 0 ? Math.round((a / t) * 1000) / 10 : null);
  const strip = tgt ? [
    { key: 'CAPPED', label: 'Dec-26 Capped Target', targetRs: tgt.cappedRs, targetLabel: tgt.cappedLabel, actualRs: actual, pctAchieved: pct(actual, tgt.cappedRs), gapRs: Math.max(0, tgt.cappedRs - actual) },
    { key: 'FULL', label: 'Dec Full Target', targetRs: tgt.fullRs, targetLabel: tgt.fullLabel, actualRs: actual, pctAchieved: pct(actual, tgt.fullRs), gapRs: Math.max(0, tgt.fullRs - actual) }
  ] : [];
  const branches = hubs.map((h) => {
    const w = bmTotal > 0 ? num(h.monthlyBenchmarkRs) / bmTotal : 0;
    const a = Math.round(num(h.mtdCollectedRs));
    const capT = tgt && w ? Math.round(tgt.cappedRs * w) : null;
    const fullT = tgt && w ? Math.round(tgt.fullRs * w) : null;
    return {
      branch: h.branch, model: h.model, actualRs: a, admCount: num(h.admCount), dueCount: num(h.dueCount),
      sheetBenchmarkRs: num(h.monthlyBenchmarkRs) || null,
      cappedTargetRs: capT, pctCapped: capT ? pct(a, capT) : null, gapCappedRs: capT ? Math.max(0, capT - a) : null,
      fullTargetRs: fullT, pctFull: fullT ? pct(a, fullT) : null, gapFullRs: fullT ? Math.max(0, fullT - a) : null
    };
  }).sort((x, y) => y.actualRs - x.actualRs || x.branch.localeCompare(y.branch));
  return {
    ok: true, version: VER_V12157, monthPrefix, upToYmd: truth && truth.upToYmd, hubs: hubs.length,
    actualRs: actual, actualLabel: inrL(actual), strip, branches,
    allocation: 'Branch targets = network target × the hub\'s share of the Dec-26 sheet benchmarks (hubs without a benchmark show —).',
    source: 'Live' // v12.1.62: no internal function / query names in UI-facing payloads (same numbers as Home)
  };
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
/**
 * v12.1.73 (Gate 192): human decisions were rolled back with a 500 — samyak_v12144_auto_approval_actions only allows the
 * auto-approver's decision values (CHECK), so HUMAN_APPROVE / HUMAN_REJECT / RECONSIDER_REJECTED failed the whole
 * transaction ("Decision failed; nothing was changed"). The audit row is now written under a SAVEPOINT (a refused value
 * no longer aborts the decision) and every human decision is also recorded in samyak_v12163_approval_events (Done tab).
 */
async function recordDecisionSafeV12173(client, v44, rec) {
  await client.query('SAVEPOINT v12173_audit');
  try { await v44.recordActionV12144(client, rec); await client.query('RELEASE SAVEPOINT v12173_audit'); }
  catch (_e) { await client.query('ROLLBACK TO SAVEPOINT v12173_audit'); }
  const d = String(rec.decision || '').toUpperCase();
  const action = /REJECT/.test(d) ? 'REJECTED' : (/APPROVE/.test(d) ? 'APPROVED' : (/ROLLED_BACK/.test(d) ? 'REVERSED' : ''));
  if (!action) return;
  await client.query('SAVEPOINT v12173_event');
  try {
    await client.query(`INSERT INTO samyak_v12163_approval_events (item_key, category, owner_key, action, actor, note, snapshot_json) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
      [`V770:${rec.sourceId}`, 'FEE_PAYMENT', String(rec.queue || 'CMD').toUpperCase(), action, String(rec.actor || ''), String(rec.reason || '').slice(0, 400), JSON.stringify({ title: rec.title || 'Department approval', amountRs: Number(rec.amountRs) || 0, tier: rec.tier })]);
    await client.query('RELEASE SAVEPOINT v12173_event');
  } catch (_e) { await client.query('ROLLBACK TO SAVEPOINT v12173_event'); }
}

function mountV12157ApprovalsParityRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const viewerOf = (req) => v44.resolveViewerV12144(req, deps);
  const need = (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12157', error: 'Sign in required.' }); return null; }
    return v;
  };

  app.get('/api/v12157/parity/me', (req, res) => {
    const v = need(req, res); if (!v) return;
    const scope = scopeForViewerV12157(v);
    return res.json({
      ok: true, version: VER_V12157, email: v.email, isCmd: v.isCmd, isSubAdminParity: isSubAdminParityV12157(v),
      approvalQueues: scope.queues, canApproveCorrections: Boolean(v.isCmd || isSubAdminParityV12157(v) || v.isAudit),
      canApproveMoneyCorrections: Boolean(v.isCmd || (isSubAdminParityV12157(v) && subAdminFinalOnV12157())),
      subAdminFinal: subAdminFinalOnV12157(), salaryLocked: Boolean(!v.isCmd && ['MONIKA', 'PRIYANKA'].includes(v.named)),
      salaryFinalCmdOnly: true
    });
  });

  app.get('/api/v12157/approvals/queue', async (req, res) => {
    const v = need(req, res); if (!v) return;
    const scope = scopeForViewerV12157(v);
    if (!scope.queues.length) return res.status(403).json({ ok: false, code: 'APPROVALS_FORBIDDEN_V12157', error: 'You do not own an approval queue.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const nowMs = Date.now();
    const pscope = require('./samyak_v12176_partner_scope'); // v12.1.76: Partner / JV money items are off every HO queue
    const items = (await loadQueueV12157(pool, nowMs, deps)).filter((i) => scope.queues.includes(i.queue) && itemVisibleV12157(i, v) && !pscope.isOffHoQueueItemV12176(i));
    const auto = (await loadAutoApprovedV12157(pool, nowMs - 7 * 86400000, deps)).filter((a) => scope.queues.includes(a.queue) && itemVisibleV12157(a, v));
    const strip = (i) => { const o = redactForViewerV12157(Object.assign({}, i), v); delete o.createdMs; return o; };
    return res.json({
      ok: true, version: VER_V12157, scope: scope.label, queues: scope.queues, nowIst: istLabel(nowMs), nowMs,
      runnerMode: v44.RUNTIME_V12144.runnerMode, subAdminFinal: subAdminFinalOnV12157(),
      policy: { workingHours: 'Mon–Sat 10:00–19:00 IST (Sundays & configured holidays paused)', autoAfterWorkingHours: 6, tier2BatchMaxRs: (v44.TIER_POLICY_V12144 || {}).tier2BatchMaxRs, holidays: v44.holidayListV12144 ? v44.holidayListV12144() : [] },
      can: { decideTier3: Boolean(v.isCmd || (isSubAdminParityV12157(v) && subAdminFinalOnV12157())), reconsider: Boolean(v.isCmd || isSubAdminParityV12157(v)) },
      tiers: { tier1: items.filter((i) => i.tier === 1).map(strip), tier2: items.filter((i) => i.tier === 2).map(strip), tier3: items.filter((i) => i.tier === 3).map(strip) },
      autoApproved: auto
    });
  });

  const lockRow = async (client, id) => (await client.query(`SELECT * FROM mumbai_dept_issues_v770 WHERE issue_id = $1 FOR UPDATE`, [id])).rows[0] || null;
  const projectOne = async (client, row) => {
    const p = row && row.payload_json;
    const due = /^CERT/i.test(cleanStr(p && p.constraintCode)) ? await loadDueMapV12157(client, [row.enrolment_id]) : new Map();
    return projectRowV12157(row, Date.now(), deps, due);
  };

  app.post('/api/v12157/approvals/:id/decide', async (req, res) => {
    const v = need(req, res); if (!v) return;
    const pool = getPool();
    if (!pool || typeof pool.connect !== 'function') return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const id = cleanStr(req.params.id);
    const b = req.body || {};
    const decision = cleanStr(b.decision).toUpperCase();
    const reason = cleanStr(b.reason).slice(0, 600);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const row = await lockRow(client, id);
      if (!row || isProbeRowV12157(row)) { await client.query('ROLLBACK'); return res.status(404).json({ ok: false, error: 'Item not found.' }); }
      const it = await projectOne(client, row);
      if (it.status !== 'PENDING_DEPT_APPROVAL') { await client.query('ROLLBACK'); return res.status(409).json({ ok: false, code: 'NOT_PENDING_V12157', error: `Already decided (${it.status}).` }); }
      const can = canDecideV12157(v, it, decision, b);
      if (!can.ok) { await client.query('ROLLBACK'); return res.status(can.http || 403).json({ ok: false, code: can.code, error: can.error }); }
      let status = it.status;
      const patch = { v12157DecidedBy: v.email, v12157DecidedAt: istLabel(), v12157Reason: reason, v12157Tier: it.tier };
      if (decision === 'APPROVE') status = 'APPROVED_V12157';
      else if (decision === 'REJECT') status = 'REJECTED_V12157';
      else if (decision === 'HOLD') { patch.v12157Hold = true; patch.v12157HoldBy = v.email; }
      else if (decision === 'RELEASE') { patch.v12157Hold = false; patch.v12157HoldBy = ''; }
      await client.query(`UPDATE mumbai_dept_issues_v770 SET status = $2, payload_json = COALESCE(payload_json,'{}'::jsonb) || $3::jsonb WHERE issue_id = $1`, [id, status, JSON.stringify(patch)]);
      await recordDecisionSafeV12173(client, v44, { sourceTable: 'mumbai_dept_issues_v770', sourceId: id, tier: it.tier, decision: `HUMAN_${decision}`, queue: it.queue, amountRs: it.amountRs, workingHoursWaited: it.sla.workingHoursWaited, before: { status: it.status, hold: it.hold }, after: { status, hold: patch.v12157Hold }, reversible: decision !== 'APPROVE' || it.tier !== 3, actor: v.email, reason: reason || decision });
      await client.query('COMMIT');
      return res.json({ ok: true, id, decision, status, tier: it.tier, by: v.email });
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      console.error('[V12157_DECIDE_ERR]', id, String((e && e.message) || '').slice(0, 160)); // v12.1.73: was swallowed
      return res.status(500).json({ ok: false, error: 'Decision failed; nothing was changed.' });
    } finally { client.release(); }
  });

  app.post('/api/v12157/approvals/batch-approve', async (req, res) => {
    const v = need(req, res); if (!v) return;
    const pool = getPool();
    if (!pool || typeof pool.connect !== 'function') return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids.map(cleanStr).filter(Boolean).slice(0, 200) : [];
    if (!ids.length) return res.status(400).json({ ok: false, error: 'Select at least one item.' });
    const cap = num((v44.TIER_POLICY_V12144 || {}).tier2BatchMaxRs) || 2000;
    const out = { approved: [], refused: [] };
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const rows = (await client.query(`SELECT * FROM mumbai_dept_issues_v770 WHERE issue_id = ANY($1) FOR UPDATE`, [ids])).rows || [];
      for (const row of rows) {
        const it = await projectOne(client, row);
        if (it.status !== 'PENDING_DEPT_APPROVAL') { out.refused.push({ id: it.id, reason: 'NOT_PENDING' }); continue; }
        if (it.tier !== 2) { out.refused.push({ id: it.id, reason: it.tier === 3 ? 'TIER3_DECIDE_ONE_BY_ONE' : 'TIER1_USE_ROW_APPROVE' }); continue; }
        if (it.amountRs > cap) { out.refused.push({ id: it.id, reason: `OVER_BATCH_CAP_${cap}` }); continue; }
        const can = canDecideV12157(v, it, 'APPROVE', {});
        if (!can.ok) { out.refused.push({ id: it.id, reason: can.code }); continue; }
        await client.query(`UPDATE mumbai_dept_issues_v770 SET status = 'APPROVED_V12157_BATCH', payload_json = COALESCE(payload_json,'{}'::jsonb) || $2::jsonb WHERE issue_id = $1`,
          [it.id, JSON.stringify({ v12157DecidedBy: v.email, v12157DecidedAt: istLabel(), v12157Tier: 2 })]);
        await recordDecisionSafeV12173(client, v44, { sourceTable: 'mumbai_dept_issues_v770', sourceId: it.id, tier: 2, decision: 'BATCH_APPROVED', queue: it.queue, amountRs: it.amountRs, before: { status: it.status }, after: { status: 'APPROVED_V12157_BATCH' }, actor: v.email, reason: 'Tier 2 Approve All (v12.1.57)' });
        out.approved.push(it.id);
      }
      for (const id of ids) if (!rows.find((r) => cleanStr(r.issue_id) === id)) out.refused.push({ id, reason: 'NOT_FOUND' });
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      return res.status(500).json({ ok: false, error: 'Batch approval failed; nothing was changed.' });
    } finally { client.release(); }
    return res.json({ ok: true, ...out });
  });

  /** Reject / Reconsider an AI auto-approval. step=preview (read-only) → step=confirm (atomic). */
  app.post('/api/v12157/approvals/:id/reconsider', async (req, res) => {
    const v = need(req, res); if (!v) return;
    if (!(v.isCmd || isSubAdminParityV12157(v))) return res.status(403).json({ ok: false, code: 'RECONSIDER_ADMIN_ONLY_V12157', error: 'Reject / Reconsider is for CMD and Admins (Monika / Meghna).' });
    const pool = getPool();
    if (!pool || typeof pool.connect !== 'function') return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const id = cleanStr(req.params.id);
    const step = cleanLow(req.body && req.body.step) || 'preview';
    const outcome = cleanStr(req.body && req.body.outcome).toUpperCase() === 'REJECT' ? 'REJECT' : 'BACK_TO_PENDING';
    const reason = cleanStr(req.body && req.body.reason).slice(0, 600);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const row = await lockRow(client, id);
      if (!row) { await client.query('ROLLBACK'); return res.status(404).json({ ok: false, error: 'Item not found.' }); }
      const status = cleanStr(row.status);
      if (!/^AUTO_APPROVED/.test(status)) { await client.query('ROLLBACK'); return res.status(409).json({ ok: false, code: 'NOT_AUTO_APPROVED_V12157', error: `Only AI auto-approved items can be reconsidered (now ${status}).` }); }
      const it = await projectOne(client, row);
      if (it.salary && !v.isCmd) { await client.query('ROLLBACK'); return res.status(403).json({ ok: false, code: 'SALARY_CMD_ONLY_V12157', error: 'Salary items are CMD-only.' }); }
      const ds = await inspectDownstreamV12157(client, row);
      const p = row.payload_json || {};
      const before = { status, autoApprovedAt: cleanStr(p.v12144AutoApprovedAt), tier: it.tier, amountRs: it.amountRs, branch: it.branch, enrolmentId: it.enrolmentId };
      const after = ds.reversible
        ? { status: outcome === 'REJECT' ? 'REJECTED_V12157' : 'PENDING_DEPT_APPROVAL', v12157Hold: outcome !== 'REJECT', note: outcome === 'REJECT' ? 'Rejected after AI auto-approval' : 'Back to the human queue (on hold — no re-auto-approval)' }
        : { status, cureTask: ds.blocker.cure };
      const preview = { id, mode: ds.reversible ? 'ATOMIC_ROLLBACK' : 'COMPENSATING_CURE', downstream: ds.checks, before, after, why: ds.blocker ? ds.blocker.why : '' };
      if (step !== 'confirm') { await client.query('ROLLBACK'); return res.json({ ok: true, step: 'preview', preview }); }
      if (reason.length < 5) { await client.query('ROLLBACK'); return res.status(400).json({ ok: false, error: 'Write a reason (5+ characters) to confirm.' }); }
      if (ds.reversible) {
        await client.query(`UPDATE mumbai_dept_issues_v770 SET status = $2, payload_json = COALESCE(payload_json,'{}'::jsonb) || $3::jsonb WHERE issue_id = $1`,
          [id, after.status, JSON.stringify({ v12157ReconsiderBy: v.email, v12157ReconsiderAt: istLabel(), v12157ReconsiderReason: reason, v12157Hold: after.v12157Hold, v12157HoldBy: after.v12157Hold ? v.email : '' })]);
      } else {
        await client.query(`UPDATE mumbai_dept_issues_v770 SET payload_json = COALESCE(payload_json,'{}'::jsonb) || $2::jsonb WHERE issue_id = $1`,
          [id, JSON.stringify({ v12157CureRequestedBy: v.email, v12157CureRequestedAt: istLabel(), v12157Cure: ds.blocker.cure, v12157ReconsiderReason: reason })]);
        try {
          await client.query('SAVEPOINT v12157_cure');
          await client.query(
            `INSERT INTO portal_tasks (task_id, title, description, status, priority, created_by, assignee_role, source_type, source_ref, created_at, updated_at)
             VALUES ($1,$2,$3,'OPEN','HIGH',$4,$5,'V12157_RECONSIDER',$6,NOW(),NOW()) ON CONFLICT DO NOTHING`,
            [`TSK-V12157-${id}`.slice(0, 60), `Cure after AI auto-approval: ${id}`.slice(0, 240), `${ds.blocker.why} ${ds.blocker.cure} Reason: ${reason}`.slice(0, 2000), v.email, /^CERT/i.test(cleanStr(p.constraintCode)) ? 'EXAMS_DESK' : 'ACCOUNTS', id]);
          preview.cureTaskId = `TSK-V12157-${id}`.slice(0, 60);
        } catch (_e) { await client.query('ROLLBACK TO SAVEPOINT v12157_cure').catch(() => {}); preview.cureTaskId = ''; }
      }
      await recordDecisionSafeV12173(client, v44, { sourceTable: 'mumbai_dept_issues_v770', sourceId: id, tier: it.tier, decision: ds.reversible ? (outcome === 'REJECT' ? 'RECONSIDER_REJECTED' : 'RECONSIDER_ROLLED_BACK') : 'RECONSIDER_CURE_REQUESTED', queue: it.queue, amountRs: it.amountRs, before, after, reversible: ds.reversible, actor: v.email, reason });
      await client.query('COMMIT');
      return res.json({ ok: true, step: 'confirm', preview });
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      return res.status(500).json({ ok: false, error: 'Reconsider failed; nothing was changed.' });
    } finally { client.release(); }
  });

  // Digest preview (always dry-run). CMD may preview any approver; others only their own scope.
  app.get('/api/v12157/approvals/digest-preview', async (req, res) => {
    const v = need(req, res); if (!v) return;
    const scope = scopeForViewerV12157(v);
    let key = cleanStr(req.query && req.query.as).toUpperCase();
    const own = v.isCmd ? 'CMD' : (DIGEST_APPROVERS_V12157.includes(v.named) ? v.named : (isSubAdminParityV12157(v) && cleanLow(v.email) === MEGHNA_LOGIN_V12157 ? 'MEGHNA' : ''));
    if (!key) key = own;
    if (!DIGEST_APPROVERS_V12157.includes(key)) return res.status(scope.queues.length ? 400 : 403).json({ ok: false, code: 'DIGEST_FORBIDDEN_V12157', error: 'No digest for your login.' });
    if (!v.isCmd && key !== own) return res.status(403).json({ ok: false, code: 'DIGEST_OTHER_ROLE_V12157', error: 'You can preview only your own digest.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const r = await runDigestTickV12157(pool, { dryRun: true, only: key }, deps);
    return res.json({ ok: true, dryRun: true, approver: key, digest: r.approvers[key].preview, text: digestTextV12157(r.approvers[key].preview) });
  });

  // Digest tick: CMD session or Cloud Scheduler with x-samyak-cron-key = SAMYAK_V12157_DIGEST_CRON_KEY. Dry-run unless dryRun:false.
  app.post('/api/v12157/approvals/digest-tick', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    const key = cleanStr(process.env.SAMYAK_V12157_DIGEST_CRON_KEY);
    const hdr = cleanStr(req.headers && req.headers['x-samyak-cron-key']);
    let cronOk = false;
    if (key && hdr && key.length === hdr.length) { try { cronOk = require('crypto').timingSafeEqual(Buffer.from(key), Buffer.from(hdr)); } catch (_e) { cronOk = false; } }
    if (!cronOk && !(v && v.isCmd)) return res.status(v ? 403 : 401).json({ ok: false, code: 'DIGEST_TICK_CMD_ONLY_V12157', error: 'Digest tick is for CMD or the 11:00 IST scheduler.' });
    if (process.env.SAMYAK_V12157_DIGEST === '0') return res.json({ ok: true, skipped: 'KILL_SWITCH' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const r = await runDigestTickV12157(pool, { dryRun: !(req.body && req.body.dryRun === false) }, deps);
    return res.json(Object.assign({ ok: true }, r));
  });

  app.get('/api/v12157/admin/branch-benchmarks', async (req, res) => {
    const v = need(req, res); if (!v) return;
    if (!(v.isCmd || v.isSubAdmin)) return res.status(403).json({ ok: false, code: 'BENCHMARKS_ADMIN_ONLY_V12157', error: 'Branch Benchmarks are for CMD and Admins.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const ymd = istYmd();
    const monthPrefix = /^\d{4}-\d{2}$/.test(cleanStr(req.query && req.query.month)) ? cleanStr(req.query.month) : ymd.slice(0, 7);
    const ck = `${monthPrefix}|${ymd}`;
    if (BENCH_CACHE_V12157.body && BENCH_CACHE_V12157.key === ck && Date.now() - BENCH_CACHE_V12157.at < 60000) return res.json(Object.assign({ cached: true }, BENCH_CACHE_V12157.body));
    const truthH = require('./samyak_v1212_brand_owned_truth_helper');
    const upTo = monthPrefix === ymd.slice(0, 7) ? ymd : `${monthPrefix}-31`;
    const readTruth = typeof deps.queryTruthV12157 === 'function' ? deps.queryTruthV12157 : truthH.queryDirectPostgresDashboardTruthV1212; // test seam only
    const truth = await Promise.resolve().then(() => readTruth(pool, { monthPrefix, upToYmd: upTo })).catch((e) => ({ ok: false, error: e.message }));
    if (!truth || !truth.ok) return res.status(503).json({ ok: false, error: 'Revenue truth unavailable — try again in a minute.' });
    const body = buildBenchmarksV12157(truth, monthPrefix);
    Object.assign(BENCH_CACHE_V12157, { at: Date.now(), key: ck, body });
    return res.json(body);
  });
}

/** 11:00 IST idempotent digest worker (leader-locked to the active revision). */
function startV12157BackgroundWorkers(deps = {}) {
  if (process.env.DISABLE_BG_WORKERS === '1' || process.env.SAMYAK_V12157_DIGEST === '0') return null;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const isLeader = async () => (typeof deps.isLeader === 'function' ? Boolean(await deps.isLeader()) : false);
  let lastYmd = '';
  const timer = setInterval(async () => {
    try {
      const ist = new Date(Date.now() + IST_OFFSET_MS);
      const ymd = ist.toISOString().slice(0, 10);
      if (ist.getUTCHours() !== 11 || ist.getUTCDay() === 0 || lastYmd === ymd) return;
      if (!(await isLeader())) return;
      const pool = getPool();
      if (!pool) return;
      lastYmd = ymd;
      const r = await runDigestTickV12157(pool, { dryRun: false }, deps);
      console.log('[V12157_DIGEST]', JSON.stringify(Object.fromEntries(Object.entries(r.approvers).map(([k, x]) => [k, x.delivered]))));
    } catch (e) { console.error('[V12157_DIGEST_ERR]', e && e.message); }
  }, 5 * 60 * 1000);
  if (timer.unref) timer.unref();
  return timer;
}

module.exports = {
  VER_V12157,
  recordDecisionSafeV12173,
  isSubAdminParityV12157,
  subAdminFinalOnV12157,
  isSalaryItemV12157,
  isCompensationAmountV12157,
  redactForViewerV12157,
  isSalaryRouteV12157,
  createSalaryRouteLockMiddlewareV12157,
  overlayTierV12157,
  discountPctFromDetailV12157,
  projectRowV12157,
  loadQueueV12157,
  scopeForViewerV12157,
  itemVisibleV12157,
  canDecideV12157,
  inspectDownstreamV12157,
  buildDigestV12157,
  digestTextV12157,
  runDigestTickV12157,
  buildBenchmarksV12157,
  BENCHMARK_TARGETS_V12157,
  DIGEST_APPROVERS_V12157,
  mountV12157ApprovalsParityRoutes,
  startV12157BackgroundWorkers
};
