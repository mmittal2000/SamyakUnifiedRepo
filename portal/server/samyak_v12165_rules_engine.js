'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.65 (Gate 184) — CMD Constitution rules (pure, unit-tested by Gate 184)
 * ============================================================================
 * Hard stops (everything else is Flag-Never-Hold):
 *   • Admission fee floor ₹500 (below = stop).
 *   • Book / Study Kit only after 100% paid.
 *   • Certificate and external exam vouchers (Tally / SAP / MOS / AWS …) only at ₹0 due (CMD override, recorded).
 * Money rules: NBFC / Razorpay MDR — credit the exact net bank receipt, waive min(MDR, remaining due) so the student
 * shows ₹0, book the MDR as a Samyak expense. Placement / alumni: ₹0 due and ≥ 80% of the standard course fee paid.
 * Branch / course transfer: past revenue stays with branch A, pending dues move to branch B.
 * Pulse HRMS: no paid leave (Sundays off only), festival holidays from the master, no pay for extra / Sunday work
 * unless CMD / Rakesh flagged that day, full-time WFH day = 50% pay (only when portal output > 60%), 5 late marks = 1 day.
 * Approvals risk: Safe / Look Closer / Dangerous (Partner fee reductions always Dangerous); Safe items untouched for
 * 6 working hours are auto-approved.
 * Live form guidance: plain Hinglish messages, shown before submit; a valid form posts at once (never held).
 * ============================================================================
 */

const VER_V12165_RULES = 'v12.1.65-rules';
const ADMISSION_FEE_FLOOR_RS_V12165 = 500;
const PLACEMENT_MIN_PAID_PCT_V12165 = 80;
const EXTRA_DAYS_GRACE_V12165 = 30;
const AUTO_APPROVE_WORKING_HOURS_V12165 = 6;
const VOUCHER_RE_V12165 = /\b(tally|sap|mos|microsoft\s*office\s*specialist|aws|nielit|ccc|o\s*level|adobe|autodesk|cisco|comptia|exam\s*voucher)\b/i;

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : NaN; }
function r2(n) { return Math.round(Number(n) * 100) / 100; }
function rs(n) { return `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`; }

// ---------------------------------------------------------------------------
// Hard stops
// ---------------------------------------------------------------------------
function admissionFeeFloorV12165(netFeeRs) {
  const n = num(netFeeRs);
  if (!Number.isFinite(n) || n <= 0) return { ok: false, code: 'FEE_REQUIRED_V12165', hint: 'Course fee likhiye (₹500 ya usse zyada).' };
  if (n < ADMISSION_FEE_FLOOR_RS_V12165) return { ok: false, code: 'FEE_BELOW_FLOOR_V12165', hint: `Admission fee kam se kam ${rs(ADMISSION_FEE_FLOOR_RS_V12165)} honi chahiye — abhi ${rs(n)} likha hai.` };
  return { ok: true };
}

/** Book / Study Kit: only after the full fee is paid. */
function kitIssueAllowedV12165({ netFeeRs, paidRs }) {
  const net = num(netFeeRs); const paid = num(paidRs);
  if (!Number.isFinite(net) || !Number.isFinite(paid)) return { ok: false, code: 'KIT_DATA_MISSING_V12165', hint: 'Fee aur paid amount dono chahiye.' };
  const due = r2(Math.max(0, net - paid));
  return due <= 0 ? { ok: true, dueRs: 0 } : { ok: false, code: 'KIT_NEEDS_FULL_PAYMENT_V12165', dueRs: due, hint: `Book / Study Kit poori fee jama hone ke baad hi milegi — abhi ${rs(due)} baaki hai.` };
}

/** Certificate or external exam voucher: ₹0 due, or a recorded CMD override. */
function certOrVoucherAllowedV12165({ dueRs, kind, cmdOverride }) {
  const due = num(dueRs);
  const what = cleanStr(kind).toUpperCase() === 'VOUCHER' ? 'Exam voucher' : 'Certificate';
  if (Number.isFinite(due) && due <= 0) return { ok: true, dueRs: 0 };
  if (cmdOverride && cleanStr(cmdOverride.by) && cleanStr(cmdOverride.reason).length >= 5) return { ok: true, dueRs: due, override: true };
  return { ok: false, code: 'DUES_PENDING_V12165', dueRs: Number.isFinite(due) ? due : null, hint: `${what} sirf ₹0 baaki hone par milega — abhi ${Number.isFinite(due) ? rs(due) : 'baaki amount'} pending hai (sirf CMD override kar sakte hain).` };
}
function isExternalVoucherCourseV12165(courseName) { return VOUCHER_RE_V12165.test(cleanStr(courseName)); }

/** NBFC / Razorpay MDR. */
function mdrSettlementV12165({ grossRs, netBankRs, dueBeforeRs }) {
  const gross = num(grossRs); const net = num(netBankRs); const dueBefore = num(dueBeforeRs);
  if (![gross, net, dueBefore].every(Number.isFinite) || net < 0 || gross <= 0 || net > gross) return { ok: false, code: 'MDR_INPUT_INVALID_V12165' };
  const mdr = r2(gross - net);
  const remainingAfterNet = r2(Math.max(0, dueBefore - net));
  const waiver = r2(Math.min(mdr, remainingAfterNet));
  return { ok: true, creditRs: r2(net), mdrRs: mdr, waiverRs: waiver, studentDueAfterRs: r2(Math.max(0, remainingAfterNet - waiver)), expenseRs: mdr, expenseHead: 'Samyak Expense — NBFC / gateway MDR' };
}

/** Placement / alumni eligibility. */
function placementEligibleV12165({ dueRs, paidRs, standardFeeRs, status }) {
  const due = num(dueRs); const paid = num(paidRs); const std = num(standardFeeRs);
  const reasons = [];
  if (!(Number.isFinite(due) && due <= 0)) reasons.push(`₹0 baaki hona chahiye (abhi ${Number.isFinite(due) ? rs(due) : '—'})`);
  const pct = Number.isFinite(std) && std > 0 && Number.isFinite(paid) ? r2((paid / std) * 100) : null;
  if (pct == null || pct < PLACEMENT_MIN_PAID_PCT_V12165) reasons.push(`standard course fee ka kam se kam ${PLACEMENT_MIN_PAID_PCT_V12165}% jama hona chahiye (abhi ${pct == null ? '—' : `${pct}%`})`);
  const st = cleanStr(status).toUpperCase();
  if (st && !/(ACTIVE|OVER|CERT|PLACEMENT)/.test(st)) reasons.push('student Active / Course Over / Certified / Placement Ready hona chahiye');
  return { eligible: reasons.length === 0, paidPct: pct, reasons };
}

/** 30-day extra-days grace after the planned course end. */
function courseExtraDaysV12165({ endDate, todayYmd }) {
  const e = Date.parse(`${cleanStr(endDate)}T00:00:00Z`); const t = Date.parse(`${cleanStr(todayYmd)}T00:00:00Z`);
  if (!Number.isFinite(e) || !Number.isFinite(t)) return { flag: 'UNKNOWN', daysOver: null };
  const over = Math.floor((t - e) / 86400000);
  if (over <= 0) return { flag: 'ON_TRACK', daysOver: 0 };
  if (over <= EXTRA_DAYS_GRACE_V12165) return { flag: 'EXTRA_DAYS_GRACE', daysOver: over, daysLeft: EXTRA_DAYS_GRACE_V12165 - over };
  return { flag: 'EXTENSION_OR_COURSE_OVER', daysOver: over };
}

/** Metro / Non-Metro price tier (CMD / Admin override wins). */
const METRO_CITIES_V12165 = Object.freeze(['delhi', 'mumbai', 'bengaluru', 'bangalore', 'chennai', 'kolkata', 'hyderabad', 'pune', 'ahmedabad', 'gurugram', 'gurgaon', 'noida']);
function priceTierV12165({ city, override }) {
  const o = cleanStr(override).toUpperCase();
  if (o === 'METRO' || o === 'NON_METRO') return o;
  return METRO_CITIES_V12165.includes(cleanStr(city).toLowerCase()) ? 'METRO' : 'NON_METRO';
}

/** Proportional common-expense allocation over the last 3 months' revenue share (transparent: totals + growth). */
function commonExpenseAllocationV12165({ totalCommonRs, last3MonthsCommonRs, branchRevenueRs }) {
  const total = num(totalCommonRs);
  const months = (last3MonthsCommonRs || []).map(num).filter(Number.isFinite);
  const avg3 = months.length ? r2(months.reduce((a, b) => a + b, 0) / months.length) : null;
  const growthPct = avg3 && Number.isFinite(total) ? r2(((total - avg3) / avg3) * 100) : null;
  const entries = Object.entries(branchRevenueRs || {}).map(([b, v]) => [b, Math.max(0, num(v) || 0)]);
  const rev = entries.reduce((a, [, v]) => a + v, 0);
  const shares = {};
  let allocated = 0;
  entries.forEach(([b, v], i) => {
    const share = i === entries.length - 1 ? r2((Number.isFinite(total) ? total : 0) - allocated) : (rev > 0 ? r2(((Number.isFinite(total) ? total : 0) * v) / rev) : 0);
    shares[b] = share; allocated = r2(allocated + share);
  });
  return { totalCommonRs: Number.isFinite(total) ? total : 0, avg3MonthsRs: avg3, growthPct, shares };
}

/** Branch / course transfer: revenue already collected stays with A; only the pending due moves to B. */
function branchTransferSplitV12165({ fromBranch, toBranch, paidRs, dueRs }) {
  const paid = Math.max(0, num(paidRs) || 0); const due = Math.max(0, num(dueRs) || 0);
  return { revenueStaysWith: cleanStr(fromBranch), revenueRs: r2(paid), dueMovesTo: cleanStr(toBranch), dueRs: r2(due) };
}

/** Receipts are immutable: an amount change is a correction request (old → new), CMD approves. */
function receiptChangeRouteV12165({ field, oldValue, newValue }) {
  const f = cleanStr(field).toLowerCase();
  const isAmount = /amount|fee|paid/.test(f);
  return { mode: 'CORRECTION_REQUEST', directEdit: false, approver: isAmount ? 'CMD' : 'SUB_ADMIN', audit: { field: cleanStr(field), old: cleanStr(oldValue), new: cleanStr(newValue) } };
}

/** 4-role attribution: every admission names who added, called, counselled and motivated (faculty allowed). */
const ATTRIBUTION_ROLES_V12165 = Object.freeze(['addedBy', 'calledBy', 'counselledBy', 'motivatedBy']);
function attributionCheckV12165(a) {
  const x = a || {};
  const missing = ATTRIBUTION_ROLES_V12165.filter((k) => cleanStr(x[k]).length < 2);
  return { complete: missing.length === 0, missing, hint: missing.length ? `Ye bhi bhariye: ${missing.map((k) => ({ addedBy: 'Added By', calledBy: 'Called By', counselledBy: 'Counselled By', motivatedBy: 'Motivated By' }[k])).join(', ')}` : '' };
}

// ---------------------------------------------------------------------------
// Pulse HRMS (constitution formula; used for slips generated after this release, never for published ones)
// ---------------------------------------------------------------------------
/**
 * days: [{ ymd, code: P|HD|A|L|WO|H|WFH, isSunday, late, extraDayFlag }]  wfhOutputPct: portal output % for WFH days.
 * Paid: present days (Mon–Sat) + Sundays off + festival holidays + flagged extra / Sunday work + WFH at 50% when output > 60%.
 * Not paid: leave of any kind (no paid leave), unflagged Sunday / extra work. 5 late marks = 1 day deducted.
 */
function payableDaysV12165(days, opts = {}) {
  const list = Array.isArray(days) ? days : [];
  const out = { present: 0, sundaysOff: 0, holidays: 0, extraPaid: 0, extraUnpaid: 0, wfhPaid: 0, wfhUnpaid: 0, leaveUnpaid: 0, lates: 0 };
  for (const d of list) {
    const code = cleanStr(d.code).toUpperCase();
    if (d.late) out.lates += 1;
    if (d.isSunday) {
      if (code === 'P' || code === 'HD') { if (d.extraDayFlag) out.extraPaid += code === 'HD' ? 0.5 : 1; else out.extraUnpaid += code === 'HD' ? 0.5 : 1; }
      out.sundaysOff += 1;
      continue;
    }
    if (code === 'P') out.present += 1;
    else if (code === 'HD') out.present += 0.5;
    else if (code === 'H') out.holidays += 1;
    else if (code === 'L') out.leaveUnpaid += 1;
    else if (code === 'WFH') { if (Number(opts.wfhOutputPct) > 60) out.wfhPaid += 0.5; else out.wfhUnpaid += 1; }
  }
  const latePenalty = Math.floor(out.lates / 5);
  out.latePenaltyDays = latePenalty;
  out.payableDays = Math.max(0, r2(out.present + out.sundaysOff + out.holidays + out.extraPaid + out.wfhPaid - latePenalty));
  return out;
}

/** Staff advance: Rakesh → Shankar → CMD → deducted from the next payroll. */
const ADVANCE_FLOW_V12165 = Object.freeze({ PENDING_RAKESH: 'PENDING_SHANKAR', PENDING_SHANKAR: 'PENDING_CMD', PENDING_CMD: 'APPROVED_TO_DEDUCT' });
function advanceTransitionV12165(status, action, actor) {
  const st = cleanStr(status).toUpperCase(); const act = cleanStr(action).toUpperCase();
  const who = { PENDING_RAKESH: 'RAKESH', PENDING_SHANKAR: 'SHANKAR', PENDING_CMD: 'CMD' }[st];
  if (!who) return { ok: false, http: 409, error: 'This advance is already decided.' };
  const isCmd = Boolean(actor && actor.isCmd);
  if (!isCmd && cleanStr(actor && actor.named).toUpperCase() !== who) return { ok: false, http: 403, error: `This step is for ${who === 'RAKESH' ? 'Rakesh (HR)' : who === 'SHANKAR' ? 'Shankar (Accounts)' : 'CMD'}.` };
  if (st === 'PENDING_CMD' && !isCmd) return { ok: false, http: 403, error: 'Final approval is CMD only.' };
  if (act === 'REJECT') return { ok: true, next: 'REJECTED' };
  if (act !== 'APPROVE') return { ok: false, http: 400, error: 'Approve or Reject.' };
  return { ok: true, next: ADVANCE_FLOW_V12165[st] };
}

// ---------------------------------------------------------------------------
// Approvals risk (Safe / Look Closer / Dangerous)
// ---------------------------------------------------------------------------
const RISK_LABELS_V12165 = Object.freeze({ GREEN: 'Safe', AMBER: 'Look Closer', RED: 'Dangerous' });
function riskTagV12165(item) {
  const i = item || {};
  if (i.partnerFeeReduction || (i.ownership === 'PARTNER' && /FEE|DISCOUNT|WAIVER|SCHOLAR|REDUCTION/i.test(`${cleanStr(i.constraintCode)} ${cleanStr(i.title)}`))) return { risk: 'RED', label: 'Dangerous', autoApprove: false };
  const r = cleanStr(i.risk).toUpperCase();
  const risk = r === 'RED' || r === 'AMBER' ? r : 'GREEN';
  return { risk, label: RISK_LABELS_V12165[risk], autoApprove: risk === 'GREEN' && !i.salary };
}

/** Working hours elapsed between two instants (Mon–Sat, 10:00–19:00 IST). */
function workingHoursBetweenV12165(fromMs, toMs) {
  let t = Number(fromMs); const end = Number(toMs);
  if (!(end > t)) return 0;
  let mins = 0;
  const STEP = 15 * 60000;
  for (let guard = 0; t < end && guard < 4000; guard += 1, t += STEP) {
    const ist = new Date(t + 19800000);
    const dow = ist.getUTCDay(); const m = ist.getUTCHours() * 60 + ist.getUTCMinutes();
    if (dow !== 0 && m >= 600 && m < 1140) mins += Math.min(15, (end - t) / 60000);
  }
  return Math.round((mins / 60) * 100) / 100;
}
function autoApproveDueV12165(item, nowMs) {
  const t = riskTagV12165(item);
  if (!t.autoApprove) return false;
  return workingHoursBetweenV12165(Number(item.createdMs), Number(nowMs == null ? Date.now() : nowMs)) >= AUTO_APPROVE_WORKING_HOURS_V12165;
}

// ---------------------------------------------------------------------------
// Live form guidance (plain Hinglish; checks only — the form posts live once valid)
// ---------------------------------------------------------------------------
const MOBILE_RE_V12165 = /^[6-9]\d{9}$/;
function mob10(v) { let d = cleanStr(v).replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; }
function validateFormV12165(formKey, body) {
  const k = cleanStr(formKey).toUpperCase();
  const b = body || {};
  const issues = [];
  const add = (field, msg) => issues.push({ field, message: msg });
  const has = (f) => cleanStr(b[f]).length > 0;
  if (['ADMISSION', 'DUE_FEE', 'LEAD', 'ENQUIRY'].includes(k) && has('mobile') && !MOBILE_RE_V12165.test(mob10(b.mobile))) add('mobile', 'Mobile number 10 digit ka hona chahiye aur 6, 7, 8 ya 9 se shuru ho.');
  if (k === 'ADMISSION') {
    if (cleanStr(b.studentName).length < 2) add('studentName', 'Student ka poora naam likhiye.');
    if (!has('mobile')) add('mobile', 'Student ka mobile number zaroori hai.');
    if (cleanStr(b.courseName).length < 2) add('courseName', 'Course list se chuniye.');
    const fl = admissionFeeFloorV12165(b.netFeeRs);
    if (!fl.ok) add('netFeeRs', fl.hint);
    const paid = num(b.paidRs);
    if (has('paidRs') && Number.isFinite(paid) && Number.isFinite(num(b.netFeeRs)) && paid > num(b.netFeeRs)) add('paidRs', 'Jama amount course fee se zyada nahi ho sakta.');
    const at = attributionCheckV12165(b);
    if (!at.complete && (has('addedBy') || has('calledBy') || has('counselledBy') || has('motivatedBy'))) add('attribution', at.hint);
  } else if (k === 'DUE_FEE') {
    if (!/^[A-Za-z0-9][A-Za-z0-9\-/]{3,40}$/.test(cleanStr(b.enrolmentId))) add('enrolmentId', 'Sahi Student ID likhiye (jaise 2612-12345).');
    const a = num(b.amountRs);
    if (!(Number.isFinite(a) && a > 0)) add('amountRs', 'Jama ki gayi raashi likhiye.');
    if (Number.isFinite(a) && Number.isFinite(num(b.dueRs)) && a > num(b.dueRs) && num(b.dueRs) >= 0) add('amountRs', `Baaki sirf ${rs(num(b.dueRs))} hai — isse zyada amount nahi.`);
    if (/upi|online|bank|neft|imps|card/i.test(cleanStr(b.mode)) && cleanStr(b.utr).length < 6) add('utr', 'Online payment ka UTR / reference number likhiye.');
  } else if (k === 'EXPENSE') {
    const a = num(b.amountRs);
    if (!(Number.isFinite(a) && a > 0)) add('amountRs', 'Kharch ki raashi likhiye.');
    if (Number.isFinite(a) && a >= 5000 && !has('billUrl')) add('billUrl', '₹5,000 ya usse zyada ke kharch ke liye bill ki photo lagaiye.');
    if (cleanStr(b.purpose).length < 5) add('purpose', 'Kharch kis cheez ka hai, 5+ akshar mein likhiye.');
  } else if (k === 'STAFF_ADVANCE') {
    const a = num(b.amountRs);
    if (!(Number.isFinite(a) && a > 0 && a <= 200000)) add('amountRs', 'Advance ₹1 se ₹2,00,000 ke beech hona chahiye.');
    if (cleanStr(b.reason).length < 5) add('reason', 'Advance kyun chahiye, 5+ akshar mein likhiye.');
  } else if (k === 'TICKET') {
    if (cleanStr(b.title).length < 4) add('title', 'Problem ka chhota sa title likhiye.');
  } else if (k === 'BATCH') {
    if (cleanStr(b.courseName).length < 2) add('courseName', 'Batch ka course chuniye.');
    if (cleanStr(b.branch).length < 2) add('branch', 'Branch chuniye.');
  } else if (k === 'GST_RECEIPT' || k === 'EXTERNAL_FACULTY' || k === 'CATALYSTS_INCENTIVE') {
    try {
      const v48 = require('./samyak_v12148_desk_intel_engine');
      const fn = { GST_RECEIPT: v48.validateGstReceiptV12148, EXTERNAL_FACULTY: v48.validateExternalFacultyV12148, CATALYSTS_INCENTIVE: v48.validateCatalystsV12148 }[k];
      if (typeof fn === 'function') { const r = fn(b); if (!r.ok) add(cleanStr(r.field) || 'form', r.error); }
    } catch (_e) { /* the form's own endpoint still validates */ }
  }
  return { ok: issues.length === 0, form: k, issues };
}

module.exports = {
  VER_V12165_RULES,
  ADMISSION_FEE_FLOOR_RS_V12165,
  PLACEMENT_MIN_PAID_PCT_V12165,
  EXTRA_DAYS_GRACE_V12165,
  AUTO_APPROVE_WORKING_HOURS_V12165,
  ATTRIBUTION_ROLES_V12165,
  RISK_LABELS_V12165,
  admissionFeeFloorV12165,
  kitIssueAllowedV12165,
  certOrVoucherAllowedV12165,
  isExternalVoucherCourseV12165,
  mdrSettlementV12165,
  placementEligibleV12165,
  courseExtraDaysV12165,
  priceTierV12165,
  commonExpenseAllocationV12165,
  branchTransferSplitV12165,
  receiptChangeRouteV12165,
  attributionCheckV12165,
  payableDaysV12165,
  advanceTransitionV12165,
  riskTagV12165,
  workingHoursBetweenV12165,
  autoApproveDueV12165,
  validateFormV12165
};
