'use strict';
/* ============================================================================
 * v12.1.47 — Strict Partner No-Reduction Anti-Fraud Lock (Track A, Gate 165)
 *
 * Once a Partner admission / fee form is submitted, any attempt to lower the
 * net fee, agreed fee or paid amount, raise a discount, or wipe fees through a
 * cancellation is:
 *   • never auto-approved (v6.40 corrections, v7.9.3 corrections, v12.1.44
 *     3-tier approver, v7.70 sweep all call assessPartnerFeeLockV12147),
 *   • flagged as a Tier 3 High-Risk Royalty-Impact Alert routed to Girish / CMD,
 *   • refused with HTTP 403 when a Partner login tries a direct mutation
 *     (approve / decide / desk edit / bulk edit / loan net-fee apply).
 * Requests (correction raise, modification raise, cancellation request) are
 * still accepted so the Partner can ask — they are routed, never auto-applied.
 *
 * Pure helpers + one Express middleware; fail-open on logging (a missing event
 * table never blocks a legitimate request, but the 403 / routing still apply).
 * Env names only: SAMYAK_V12147_PARTNER_FEE_LOCK (`0` = middleware off).
 * ============================================================================ */

const VER_FEE_LOCK_V12147 = 'v12.1.47-PARTNER-FEE-LOCK';
const FEE_LOCK_CODE_V12147 = 'PARTNER_FEE_REDUCTION_LOCKED_V12147';
const FEE_LOCK_TIER3_LABEL_V12147 = 'Tier 3 High-Risk Royalty-Impact Alert';

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function compactKey(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function parseRs(v) {
  const s = cleanStr(v).replace(/[₹,\s]/g, '').replace(/^rs\.?/i, '');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

let BRAND_OWNED_SET_V12147 = null;
function brandOwnedSetV12147() {
  if (BRAND_OWNED_SET_V12147) return BRAND_OWNED_SET_V12147;
  const set = new Set();
  try {
    const list = require('./samyak_v12129_leads_partners_onboarding_letters_engine').CANONICAL_BRAND_OWNED_27_LIST || [];
    for (const b of list) set.add(compactKey(b));
  } catch (_e) { /* empty set → every non-HQ branch is treated as Partner (fail-safe direction) */ }
  BRAND_OWNED_SET_V12147 = set;
  return set;
}

/**
 * True when the branch is a Partner / Franchise / JV centre. The direction of doubt is
 * deliberate: an unknown branch is treated as Partner, which only removes auto-approval.
 */
function isPartnerBranchV12147(branch, ownershipHint) {
  const hint = cleanLow(ownershipHint);
  if (/partner|franchise|arpita|mamta|jv/.test(hint)) return true;
  if (/brand/.test(hint)) return false;
  const b = cleanStr(branch);
  if (!b) return false;
  if (/corporate|head\s*office|\bhq\b|x-?fer/i.test(b)) return false;
  return !brandOwnedSetV12147().has(compactKey(b));
}

const FIELD_KIND_RULES_V12147 = [
  { kind: 'DISCOUNT', re: /discount|scholarship|waiver|concession|rebate/i, downward: 'INCREASE' },
  { kind: 'PAID_AMOUNT', re: /\bpaid\b|received|recd|collected|deposit|receipt amount|amount paid/i, downward: 'DECREASE' },
  { kind: 'AGREED_FEE', re: /agreed|final fee|package|deal fee|negotiated/i, downward: 'DECREASE' },
  { kind: 'NET_FEE', re: /net\s*(payable|fee)|total\s*(course\s*)?fees?|course\s*fees?|fee\s*amount|payable|\bfees?\b|gross\s*booked/i, downward: 'DECREASE' }
];
const CANCEL_RE_V12147 = /\b(cancel+(ed|ation)?|drop(ped|out)?|void(ed)?|refund(ed)?|write[\s-]*off|wipe|left the course|admission\s*status\s*[:=-]?\s*(cancel|drop))\b/i;
const MONEYISH_LABEL_RE_V12147 = /fee|amount|price|\brs\b|₹|paid|payable|\bnet\b|total|agreed|package|discount|scholarship|waiver/i;

/**
 * Detects a downward fee mutation.
 * @returns {{isReduction:boolean, kind:string, deltaRs:number, reason:string}}
 */
function detectFeeReductionV12147(input = {}) {
  const field = cleanStr(input.field || input.fieldLabel || input.fieldName || input.fieldChanged);
  const oldV = parseRs(input.oldValue != null ? input.oldValue : input.old_val);
  const newV = parseRs(input.newValue != null ? input.newValue : input.new_val);
  const textAll = `${field} ${cleanStr(input.category)} ${cleanStr(input.type)} ${cleanStr(input.newValue)} ${cleanStr(input.status)} ${cleanStr(input.formType)}`;
  // 1. Cancellation / drop / refund that wipes the fee
  const isStatusField = /status|stage|cancel|drop|refund/i.test(`${field} ${cleanStr(input.category)} ${cleanStr(input.type)} ${cleanStr(input.formType)}`);
  if ((isStatusField && CANCEL_RE_V12147.test(textAll)) || /cancellation|refund|admission_cancel|fee_wipe/i.test(`${cleanStr(input.type)} ${cleanStr(input.formType)} ${cleanStr(input.category)}`)) {
    return { isReduction: true, kind: 'CANCEL_WIPE', deltaRs: oldV != null && newV != null ? Math.max(0, oldV - newV) : 0, reason: 'Cancellation / refund wipes booked fee' };
  }
  // 2. Numeric old → new on a fee-type field
  if (oldV != null && newV != null && oldV !== newV) {
    const rule = FIELD_KIND_RULES_V12147.find(r => r.re.test(field));
    if (rule) {
      const down = rule.downward === 'INCREASE' ? newV > oldV : newV < oldV;
      if (down) return { isReduction: true, kind: rule.kind, deltaRs: Math.round(Math.abs(oldV - newV)), reason: `${field || rule.kind}: ${oldV} → ${newV}` };
      return { isReduction: false, kind: rule.kind, deltaRs: 0, reason: 'Upward change' };
    }
    if (MONEYISH_LABEL_RE_V12147.test(field) && newV < oldV) {
      return { isReduction: true, kind: 'OTHER_DOWNWARD', deltaRs: Math.round(oldV - newV), reason: `${field}: ${oldV} → ${newV}` };
    }
  }
  // 3. Explicit amount delta (approval items carry only an amount + a reduction code)
  const code = cleanStr(input.constraintCode || input.code).toUpperCase();
  if (/FEE_REDUCTION|DISCOUNT|SCHOLARSHIP|WAIVER|REFUND|NET_FEE_DOWN|CANCEL/.test(code)) {
    return { isReduction: true, kind: /REFUND|CANCEL/.test(code) ? 'CANCEL_WIPE' : (/DISCOUNT|SCHOLARSHIP|WAIVER/.test(code) ? 'DISCOUNT' : 'NET_FEE'), deltaRs: Math.round(Math.abs(Number(input.amountRs) || 0)), reason: `policy ${code}` };
  }
  return { isReduction: false, kind: '', deltaRs: 0, reason: '' };
}

/**
 * Lock decision for one item. Locked = Partner branch (or Partner actor) AND a downward fee mutation.
 */
function assessPartnerFeeLockV12147(item = {}) {
  const det = detectFeeReductionV12147(item);
  const partner = Boolean(item.actorIsPartner) || isPartnerBranchV12147(item.branch, item.ownership || item.ownershipGroup);
  const locked = Boolean(det.isReduction && partner);
  return {
    locked,
    partner,
    kind: det.kind,
    deltaRs: det.deltaRs,
    reason: det.reason,
    tier: locked ? 3 : null,
    code: locked ? FEE_LOCK_CODE_V12147 : '',
    label: locked ? FEE_LOCK_TIER3_LABEL_V12147 : '',
    routeTo: locked ? 'GIRISH_CMD' : '',
    routeLabel: locked ? 'Girish (review) → CMD (final decision)' : ''
  };
}

async function recordFeeLockEventV12147(pool, ev = {}) {
  if (!pool || typeof pool.query !== 'function') return false;
  try {
    await pool.query(
      `/*q:fee-lock-event*/ INSERT INTO samyak_v12147_partner_fee_lock_events
         (branch, enrolment_id, source_route, source_ref, field_label, old_value, new_value, reduction_kind, delta_rs, decision, routed_to, actor_email, actor_is_partner)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'GIRISH_CMD',$11,$12)`,
      [cleanStr(ev.branch).slice(0, 160), cleanStr(ev.enrolmentId).slice(0, 60), cleanStr(ev.route).slice(0, 120), cleanStr(ev.sourceRef).slice(0, 80),
        cleanStr(ev.field).slice(0, 120), cleanStr(ev.oldValue).slice(0, 120), cleanStr(ev.newValue).slice(0, 120),
        ['NET_FEE', 'AGREED_FEE', 'PAID_AMOUNT', 'DISCOUNT', 'CANCEL_WIPE', 'OTHER_DOWNWARD'].includes(ev.kind) ? ev.kind : 'OTHER_DOWNWARD',
        Math.max(0, Number(ev.deltaRs) || 0), ['BLOCKED_403', 'ROUTED_TIER3', 'AUTO_APPROVAL_REFUSED'].includes(ev.decision) ? ev.decision : 'ROUTED_TIER3',
        cleanLow(ev.actorEmail).slice(0, 160), Boolean(ev.actorIsPartner)]);
    return true;
  } catch (_e) { return false; } // fail-open: table missing before COMMIT
}

// ---------------------------------------------------------------------------
// Express middleware — direct Partner mutations → 403; requests → Tier-3 routed.
// ---------------------------------------------------------------------------
const PARTNER_APPROVAL_ROUTES_V12147 = [
  /^\/api\/v70\/modifications\/approve$/,
  /^\/api\/v1047\/students\/cancellation-decide$/,
  /^\/api\/v12144\/approvals\/(batch-approve|[^/]+\/reconsider)$/
];
const PARTNER_DIRECT_MUTATION_ROUTES_V12147 = [
  /^\/api\/v80\/student-desks\/(update|batch-update)$/,
  /^\/api\/v83\/students\/batch-quick-edit$/,
  /^\/api\/v9[34]0\/byloan-net-fee\/apply$/,
  /^\/api\/v1033\/admissions\/write-safe-status-ss-update$/
];
const PARTNER_REQUEST_ROUTES_V12147 = [
  /^\/api\/v70\/modifications\/raise$/,
  /^\/api\/v1047\/students\/cancellation-request$/
];
const FEE_KEYS_V12147 = ['totalFeeRs', 'paidFeeRs', 'balanceDueRs', 'netTotalFeeRs', 'grossBookedFee', 'discountAmount', 'netPayableFee', 'agreedFeeRs', 'netFeeRs', 'totalPaid'];

/** Flattens the fee-ish fields of a direct-mutation body into assessable items. */
function directMutationItemsV12147(body) {
  const out = [];
  const pushObj = (o, ctx) => {
    if (!o || typeof o !== 'object') return;
    for (const k of FEE_KEYS_V12147) if (o[k] !== undefined) out.push({ field: k, oldValue: o[`old_${k}`] != null ? o[`old_${k}`] : ctx.oldValue, newValue: o[k], branch: ctx.branch, enrolmentId: o.enrolmentId || ctx.enrolmentId, forceDown: true });
    const st = cleanStr(o.status || o.journeyStage || o.admissionStatus || o.newStatus);
    if (st && CANCEL_RE_V12147.test(st)) out.push({ field: 'status', newValue: st, type: 'cancellation', branch: ctx.branch, enrolmentId: o.enrolmentId || ctx.enrolmentId });
  };
  const b = body || {};
  pushObj(b, { branch: b.branch, enrolmentId: b.enrolmentId });
  pushObj(b.updates, { branch: b.branch, enrolmentId: b.enrolmentId });
  for (const arr of [b.edits, b.items, b.rows, b.students]) {
    if (Array.isArray(arr)) for (const e of arr.slice(0, 500)) { pushObj(e, { branch: e && e.branch, enrolmentId: e && e.enrolmentId }); pushObj(e && e.updates, { branch: e && e.branch, enrolmentId: e && e.enrolmentId }); }
  }
  if (b.netFeeRs !== undefined || b.subsetNetFeeRs !== undefined) out.push({ field: 'netFeeRs', newValue: b.netFeeRs || b.subsetNetFeeRs, branch: b.branch, enrolmentId: b.enrolmentId, forceDown: true });
  return out;
}

function classifyViewerForLockV12147(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  try {
    const v = deps.samyakV700 && deps.samyakV700.classifyViewerAccessV700(asEmail, '', real);
    return v ? Object.assign({}, v, { email: cleanLow(v.email || asEmail), realEmail: real }) : null;
  } catch (_e) { return null; }
}

function createPartnerFeeLockMiddlewareV12147(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  return function partnerFeeLockMiddlewareV12147(req, res, next) {
    try {
      if (cleanStr(process.env.SAMYAK_V12147_PARTNER_FEE_LOCK) === '0') return next();
      const m = req.method;
      if (m !== 'POST' && m !== 'PUT' && m !== 'PATCH') return next();
      const p = (req.path || req.url || '').split('?')[0];
      const isApproval = PARTNER_APPROVAL_ROUTES_V12147.some(r => r.test(p)) || (p === '/api/v76/corrections/act' && /^(APPROVE_APPLY|ACCOUNTS_VERIFY)$/i.test(cleanStr(req.body && req.body.action)));
      const isDirect = PARTNER_DIRECT_MUTATION_ROUTES_V12147.some(r => r.test(p));
      const isRequest = PARTNER_REQUEST_ROUTES_V12147.some(r => r.test(p)) || (p === '/api/v76/corrections/act' && /^RAISE_NEW$/i.test(cleanStr(req.body && req.body.action)));
      if (!isApproval && !isDirect && !isRequest) return next();
      const viewer = classifyViewerForLockV12147(req, deps);
      if (!viewer) return next(); // the post-auth lock answers 401 for anonymous mutations
      const b = req.body || {};
      const branchDefault = cleanStr(b.branch || (viewer.allowedBranches && viewer.allowedBranches[0]));
      const pool = getPool();
      const refuse = (item, why) => {
        recordFeeLockEventV12147(pool, { branch: item.branch || branchDefault, enrolmentId: item.enrolmentId || b.enrolmentId || b.studentId, route: p, sourceRef: b.requestId || b.id || '',
          field: item.field || why, oldValue: item.oldValue, newValue: item.newValue, kind: item.kind || 'OTHER_DOWNWARD', deltaRs: item.deltaRs, decision: 'BLOCKED_403', actorEmail: viewer.email, actorIsPartner: true });
        return res.status(403).json({ ok: false, code: FEE_LOCK_CODE_V12147, tier: 3, alert: FEE_LOCK_TIER3_LABEL_V12147, routedTo: 'Girish / CMD',
          error: 'Fee amounts are locked after submission. Partner logins cannot reduce net / agreed / paid fees or cancel to wipe fees — raise a correction request; Girish / CMD decide.' });
      };
      if (viewer.isPartner && isApproval) return refuse({ field: 'approval' }, 'approval');
      if (viewer.isPartner && isDirect) {
        for (const it of directMutationItemsV12147(b)) {
          const det = it.forceDown && parseRs(it.newValue) != null && it.oldValue == null
            ? { isReduction: true, kind: /paid/i.test(it.field) ? 'PAID_AMOUNT' : (/discount/i.test(it.field) ? 'DISCOUNT' : 'NET_FEE'), deltaRs: 0 }
            : detectFeeReductionV12147(it);
          if (det.isReduction) return refuse(Object.assign({}, it, det), 'direct');
        }
        return next();
      }
      if (isRequest) {
        const item = {
          branch: branchDefault, field: b.fieldLabel || b.fieldChanged || b.field, oldValue: b.oldValue, newValue: b.newValue,
          category: b.category, type: b.type || (/cancellation-request/.test(p) ? 'cancellation' : ''), actorIsPartner: Boolean(viewer.isPartner)
        };
        const lock = assessPartnerFeeLockV12147(item);
        if (lock.locked) {
          req.samyakPartnerFeeLockV12147 = lock;
          recordFeeLockEventV12147(pool, { branch: item.branch, enrolmentId: b.enrolmentId || b.studentId, route: p, sourceRef: b.requestId || '', field: item.field || item.type,
            oldValue: item.oldValue, newValue: item.newValue, kind: lock.kind, deltaRs: lock.deltaRs, decision: 'ROUTED_TIER3', actorEmail: viewer.email, actorIsPartner: Boolean(viewer.isPartner) });
          res.setHeader('X-Samyak-Fee-Lock', 'TIER3_ROUTED_GIRISH_CMD');
        }
      }
      return next();
    } catch (_e) { return next(); }
  };
}

module.exports = {
  VER_FEE_LOCK_V12147,
  FEE_LOCK_CODE_V12147,
  FEE_LOCK_TIER3_LABEL_V12147,
  parseRs,
  isPartnerBranchV12147,
  detectFeeReductionV12147,
  assessPartnerFeeLockV12147,
  recordFeeLockEventV12147,
  directMutationItemsV12147,
  createPartnerFeeLockMiddlewareV12147,
  PARTNER_APPROVAL_ROUTES_V12147,
  PARTNER_DIRECT_MUTATION_ROUTES_V12147,
  PARTNER_REQUEST_ROUTES_V12147
};
