'use strict';
/**
 * ============================================================================
 * SAMYAK OUTBOUND FEE ACKNOWLEDGEMENT & RECEIPT COMPLIANCE GATE (v10.5.3)
 * ----------------------------------------------------------------------------
 * 1. STRICT BRAND-OWNED ENTITY GATE (FAIL-CLOSED):
 *    - Hard-blocks 100% of outbound fee acknowledgements / receipts (Email,
 *      SMS, WhatsApp, PDF/HTML links) for ALL Franchise, Partner, and JV
 *      branches (including 4 Arpita NCR JV & 5 Mamta JV centers).
 *    - Allows ONLY verified Brand-Owned branches.
 *    - Never issues Pvt Ltd / Brand-Owned receipts for non-Brand-Owned centers.
 * 2. PAUSE UNAPPROVED TEMPLATES & RECEIPT PDFs:
 *    - Stops all formatted fee acknowledgement/receipt emails, SMS, WhatsApp
 *      templates, and receipt PDFs/links until cleared.
 *    - Replaces Brand-Owned confirmations with ONLY minimal plain-text factual
 *      confirmation: Amount received + Payment Mode + Date/Branch.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function todayIstYmd() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

// Explicit non-Brand-Owned JV centers (4 Arpita NCR JV + 5 Mamta JV) — ALWAYS BLOCKED!
const NON_BRAND_OWNED_JV_BRANCHES = [
  'HR - Gurugram - Sector-14',
  'DL - Delhi - Dwarka',
  'HR - Gurugram - Badshahpur',
  'UK - Dehradun - Dharampur Chowk',
  'RJ - Sikar - Piprali Road',
  'RJ - Alwar - Manu Marg',
  'RJ - Alwar - Scheme 3',
  'RJ - Udaipur - University Road',
  'RJ - Udaipur - HM Sec 4'
];

const NON_BRAND_OWNED_JV_SET = new Set(NON_BRAND_OWNED_JV_BRANCHES.map(cleanLow));

const BRAND_OWNED_XFER_BRANCHES = [
  'RJ - Jaipur - C Scheme',
  'RJ - Jaipur - DCM Ajmer RD',
  'RJ - Jaipur - Patrakar',
  'RJ - Jaipur - Vatika',
  'RJ - Jaipur - Vatika Road',
  'RJ - Jaipur - Tonk Phatak',
  'RJ - Jaipur - Ambabari',
  'RJ - Jodhpur - Ratanada',
  'MH - Mumbai - Mira Road'
];

function loadVerifiedBrandOwnedSet() {
  const set = new Set([
    ...BRAND_OWNED_XFER_BRANCHES,
    'RJ - Jaipur - Corporate Office',
    'RJ - Jaipur - Corporate Office (Sodala)',
    'Head Office'
  ].map(cleanLow));
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seed_perf_benchmark_v51.json'), 'utf8');
    const parsed = JSON.parse(raw);
    for (const h of (parsed.hubs27 || [])) {
      const br = cleanLow(h && h.branch);
      if (br && !NON_BRAND_OWNED_JV_SET.has(br)) set.add(br);
    }
  } catch (_e) {
    // Fallback list of verified Brand-Owned hubs if seed unavailable
    [
      'RJ - Jaipur - Gopalpura', 'RJ - Jaipur - Pratap Nagar', 'RJ - Jaipur - Vidhyadhar Nagar',
      'RJ - Jaipur - Vaishali Nagar', 'RJ - Kota - Talwandi', 'RJ - Jaipur - Raja Park',
      'DL - Delhi - KalkaJi', 'RJ - Jaipur - Jagatpura', 'RJ - Jaipur - Jhotwara',
      'RJ - Jaipur - Mansarovar', 'RJ - Jaipur - Brahmpuri', 'RJ - Kota - Borkheda',
      'RJ - Kota - Gumanpura', 'RJ - Jaipur - Niwaru Road', 'RJ - Jaipur - Sodala',
      'GJ - Ahmedabad - South Bopal', 'RJ - Jaipur - Muhana', 'RJ - Jaipur - Malviya Nagar',
      'RJ - Jaipur - Murlipura', 'RJ - Jaipur - Banipark', 'RJ - Jaipur - Sirsi Road',
      'RJ - Jaipur - Hathoj', 'MH - Pune - Lohegaon', 'RJ - Kota - Station Road',
      'RJ - Jaipur - Sanganer', 'RJ - Jaipur - Bhankrota', 'RJ - Dausa - Agra Road'
    ].forEach((b) => set.add(cleanLow(b)));
  }
  // Never allow any JV branch inside the Brand-Owned set
  for (const jv of NON_BRAND_OWNED_JV_SET) set.delete(jv);
  return set;
}

const VERIFIED_BRAND_OWNED_BRANCHES_SET = loadVerifiedBrandOwnedSet();

/**
 * Fail-closed strict Brand-Owned Entity Gate.
 * Returns true ONLY for verified Brand-Owned branches.
 * Returns false for ALL Franchise, Partner, JV (Arpita NCR JV + Mamta JV), and unknown/blank branches.
 */
function isStrictBrandOwnedFeeEntity(branchName) {
  const raw = cleanStr(branchName);
  if (!raw) return false;
  const low = cleanLow(raw);
  const stripped = low.replace(/\s*\([^)]*\)\s*$/g, '').trim();
  if (/\b(partner|franchise|jv|joint\s*venture)\b/i.test(low)) return false;
  if (NON_BRAND_OWNED_JV_SET.has(low) || NON_BRAND_OWNED_JV_SET.has(stripped)) return false;
  if (/gurugram.*(sector[\s-]*14|badshahpur)|delhi.*dwarka|dehradun.*dharampur|sikar.*piprali|alwar.*(manu\s*marg|scheme\s*3)|udaipur.*(university\s*road|hm\s*sec\s*4)/i.test(low)) {
    return false;
  }
  if (low === 'rj - jaipur - corporate office' || low.startsWith('rj - jaipur - corporate office (')) return true;
  return VERIFIED_BRAND_OWNED_BRANCHES_SET.has(low) || VERIFIED_BRAND_OWNED_BRANCHES_SET.has(stripped);
}

/**
 * Detects whether an outbound message/template/payload is a fee acknowledgement or receipt.
 */
function isFeeAcknowledgementOrReceiptPayload(opts = {}) {
  if (!opts || typeof opts !== 'object') return false;
  if (opts.isFeeReceipt === true || opts.isFeeAck === true) return true;
  const tplId = cleanStr(opts.templateId || opts.templateKey || opts.flowType || '').toUpperCase();
  if (/^(TPL_RCPT|FEE_RECEIPT|PAYMENT_RECEIPT|OFFICIAL_RECEIPT|FEE_ACK|RECEIPT_COMM|PARTNER_WELCOME_1HR)/.test(tplId)) {
    return true;
  }
  const cat = cleanLow(opts.category || opts.contextLabel || '');
  if (/fee\s*receipt|payment\s*receipt|welcome\s*receipt|due\s*receipt|fee\s*ack|receipt\s*confirmation/.test(cat)) {
    return true;
  }
  const combined = `${cleanStr(opts.subject)} ${cleanStr(opts.body || opts.message || opts.text || opts.htmlBody)}`;
  if (/official\s+(course\s+)?fee\s+receipt|tax-inclusive\s+official\s+samyak\s+receipt|thank\s+you\s+for\s+your\s+fee\s+payment|fee\s+payment\s+acknowledg|computer[\s-]*generated\s+receipt|download\s+(your\s+)?receipt\s*pdf|samyak\s+it\s+solutions\s+pvt\.?\s*ltd.*receipt/i.test(combined)) {
    return true;
  }
  return false;
}

/**
 * Sanitizes payment mode to a factual label (no Pvt Ltd / tax claims).
 */
function normalizeFactualPaymentMode(mode) {
  const m = cleanStr(mode)
    .replace(/samyak\s+it\s+solutions\s+pvt\.?\s*ltd\.?/gi, '')
    .replace(/official\s+tax[\s-]*inclusive/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return m || 'Recorded Payment Mode';
}

/**
 * Builds ONLY the approved minimal plain-text factual confirmation for verified Brand-Owned branches.
 * Strictly contains ONLY: Amount received + Payment Mode + Date/Branch.
 * Zero receipt PDFs, zero HTML templates, zero Pvt Ltd / tax / official receipt claims.
 */
function buildMinimalFactualFeeConfirmation({ branch, amountRs, mode, date } = {}) {
  const cleanBranch = cleanStr(branch);
  if (!isStrictBrandOwnedFeeEntity(cleanBranch)) {
    return {
      allowed: false,
      blocked: true,
      status: 403,
      code: 'NON_BRAND_OWNED_FEE_ACK_BLOCKED',
      entityGate: 'BRAND_OWNED_ONLY_FAIL_CLOSED',
      branch: cleanBranch,
      error: 'Compliance Lock: Outbound fee acknowledgements and receipts are hard-blocked for Franchise, Partner, and JV centers.'
    };
  }
  const amtNum = Math.max(0, Math.round(Number(amountRs || 0)));
  const amtStr = amtNum.toLocaleString('en-IN');
  const modeStr = normalizeFactualPaymentMode(mode);
  const dateStr = cleanStr(date || todayIstYmd()).slice(0, 20);
  const text = `Payment received: Rs. ${amtStr} via ${modeStr} on ${dateStr} (${cleanBranch}).`;
  return {
    allowed: true,
    blocked: false,
    status: 200,
    entityGate: 'BRAND_OWNED_VERIFIED',
    formattedTemplatePaused: true,
    plainTextOnly: true,
    pdfBlocked: true,
    branch: cleanBranch,
    amountRs: amtNum,
    mode: modeStr,
    date: dateStr,
    subject: 'Payment Confirmation',
    text,
    htmlBody: '',
    attachments: []
  };
}

/**
 * Unified compliance gate for outbound Email, SMS, WhatsApp, and PDF/link triggers.
 */
function evaluateOutboundFeeAckCompliance(opts = {}) {
  const isFeeAck = isFeeAcknowledgementOrReceiptPayload(opts);
  if (!isFeeAck) {
    return { allowed: true, blocked: false, isFeeAck: false };
  }
  const res = buildMinimalFactualFeeConfirmation({
    branch: opts.branch,
    amountRs: opts.amountRs != null ? opts.amountRs : opts.paidRs,
    mode: opts.mode || opts.paymentMode,
    date: opts.date || opts.submittedDate
  });
  return Object.assign({ isFeeAck: true, channel: cleanStr(opts.channel || 'OUTBOUND').toUpperCase() }, res);
}

const COMPLIANCE_POLICY_META = {
  version: 'v10.5.3-BRAND-OWNED-ONLY-MINIMAL-FACTUAL-FEE-ACK',
  brandOwnedEntityGateEnforced: true,
  franchisePartnerJvHardBlocked: true,
  unapprovedFeeTemplatesPaused: true,
  receiptPdfGenerationBlocked: true,
  plainTextFactualOnly: true,
  allowedFields: ['amountRs', 'mode', 'date', 'branch']
};

/**
 * v11.4.0 Fail-Closed Brand-Owned Entity Communications Gate.
 * Hard-blocks ALL outbound student/academic WhatsApp/SMS/Email communications
 * for Partners, Franchisees, Arpita's 4 NCR JV centers, Mamta's 5 JV centers,
 * and unknown/blank branches. Allows ONLY verified Brand-Owned branches.
 */
function assertBrandOwnedEntityCommsAllowed(opts = {}) {
  const branch = cleanStr(opts.branch || opts.center || '');
  const viewer = opts.viewer || {};
  const entityType = cleanLow(opts.entityType || opts.branchType || '');
  const isNonBoActor = Boolean(
    opts.isPartner || opts.isFranchise ||
    viewer.isPartner ||
    /\b(partner|franchise|jv|joint\s*venture)\b/i.test(entityType)
  );
  if (isNonBoActor || !isStrictBrandOwnedFeeEntity(branch)) {
    return {
      allowed: false,
      blocked: true,
      status: 403,
      code: 'NON_BRAND_OWNED_COMMS_BLOCKED',
      entityGate: 'V1140_BRAND_OWNED_ONLY_FAIL_CLOSED',
      branch,
      error: `Compliance Lock (v11.4.0): Student/Academic WhatsApp & outbound communications are hard-blocked for Partners, Arpita's 4 JV centers, Mamta's 5 JV centers, and Franchisees (${branch || 'unknown branch'}).`
    };
  }
  return {
    allowed: true,
    blocked: false,
    status: 200,
    entityGate: 'V1140_BRAND_OWNED_VERIFIED',
    branch
  };
}

module.exports = {
  COMPLIANCE_POLICY_META,
  NON_BRAND_OWNED_JV_BRANCHES,
  NON_BRAND_OWNED_JV_SET,
  VERIFIED_BRAND_OWNED_BRANCHES_SET,
  isStrictBrandOwnedFeeEntity,
  assertBrandOwnedEntityCommsAllowed,
  isFeeAcknowledgementOrReceiptPayload,
  buildMinimalFactualFeeConfirmation,
  evaluateOutboundFeeAckCompliance
};
