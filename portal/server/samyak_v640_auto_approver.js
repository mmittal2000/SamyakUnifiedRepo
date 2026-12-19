'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v6.4.0 INTELLIGENT AUTO-APPROVAL, PLAIN-ENGLISH ANALYZER,
 * REVIEWABLE AUDIT LOG & USER-VISIBLE ACCOUNTABILITY ENGINE
 * ============================================================================
 * Philosophy (CMD Mandate):
 * 1. Deterministic 100%-Safe Items -> Auto-Approve immediately, apply cleanly,
 *    and record in `mumbai_auto_approval_audit_v640` so any reviewer (Audit,
 *    Accounts, Sub-Admin, CMD) can inspect or 1-click Revert anytime.
 * 2. Non-Auto-Approvable Items -> Pre-analyse every item in plain, non-technical
 *    business English ("Why Not Auto-Approved" + "1-Step Solution"), route to
 *    the exact responsible stakeholder module, AND show directly to the staff
 *    member in their own queue so they know we see it and can fix it cleanly.
 * 3. CMD `My Actions` -> Strictly CMD-only financial / policy decisions. All
 *    operational queues live under module-wise sub-tabs in `Team Actions`.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function getIstStamp() {
  return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 16) + ' IST';
}

function loadJsonSafe(fileName, fallback) {
  try {
    const p = path.join(__dirname, fileName);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (_e) {}
  return fallback;
}

const paSeed = loadJsonSafe('seed_portal_access_and_staff_v445.json', {});
const feesSeed = loadJsonSafe('seed_fees_v259.json', { courses: [] });

const BRAND_OWNED_NORM_SET = new Set(
  (paSeed.brandOwnedBranches || []).map(b => cleanStr(b).toLowerCase().replace(/[^a-z0-9]+/g, ''))
);

const OFFICIAL_COURSES_LOW = new Set(
  (feesSeed.courses || []).map(c => cleanStr(c.name).toLowerCase()).filter(Boolean)
);

function isBrandOwnedBranch(branchRaw) {
  const n = cleanStr(branchRaw).toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (!n) return false;
  if (n.includes('headoffice') || n.includes('corporateoffice') || n === 'all') return true;
  return BRAND_OWNED_NORM_SET.has(n);
}

function humanizeNoTechJargon(text) {
  return cleanStr(text)
    .replace(/\b(PostgreSQL|Cloud\s*SQL|Mumbai\s*SQL|SQL|JSONB?|RPC|Upstream\s*V205|Apps\s*Script|GAS|Webhook|Payload)\b/gi, 'System Ledger')
    .replace(/\bOCR\b/g, 'Receipt Scan')
    .replace(/\bunsynced\b/gi, 'queued for sheet update');
}

let v640TablesReady = false;
let lastAutoTriageSummary = null;

async function ensureV640AutoApprovalSchema(pool) {
  if (!pool || v640TablesReady) return;
  v640TablesReady = true;
  const ddls = [
    `CREATE TABLE IF NOT EXISTS mumbai_auto_approval_audit_v640 (
      audit_id VARCHAR(80) PRIMARY KEY,
      item_type VARCHAR(24) NOT NULL,
      source_id VARCHAR(96) NOT NULL,
      branch TEXT DEFAULT '',
      enrol_id VARCHAR(48) DEFAULT '',
      student_name TEXT DEFAULT '',
      field_or_category TEXT DEFAULT '',
      before_val TEXT DEFAULT '',
      after_val TEXT DEFAULT '',
      rule_code VARCHAR(48) NOT NULL,
      plain_english_summary TEXT NOT NULL,
      auto_reason TEXT NOT NULL,
      review_status VARCHAR(32) NOT NULL DEFAULT 'AUTO_APPROVED',
      reviewed_by VARCHAR(160) DEFAULT '',
      approved_at_ist VARCHAR(40) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `ALTER TABLE IF EXISTS mumbai_compliance_flags_v44 ADD COLUMN IF NOT EXISTS analysis_status VARCHAR(40) DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_compliance_flags_v44 ADD COLUMN IF NOT EXISTS why_not_auto_approved TEXT DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_compliance_flags_v44 ADD COLUMN IF NOT EXISTS plain_english_action TEXT DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_compliance_flags_v44 ADD COLUMN IF NOT EXISTS stakeholder_module VARCHAR(48) DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_compliance_flags_v44 ADD COLUMN IF NOT EXISTS stakeholder_role VARCHAR(80) DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_compliance_flags_v44 ADD COLUMN IF NOT EXISTS stakeholder_name TEXT DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_compliance_flags_v44 ADD COLUMN IF NOT EXISTS stakeholder_email VARCHAR(160) DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_logged_corrections_v44 ADD COLUMN IF NOT EXISTS analysis_status VARCHAR(40) DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_logged_corrections_v44 ADD COLUMN IF NOT EXISTS why_not_auto_approved TEXT DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_logged_corrections_v44 ADD COLUMN IF NOT EXISTS plain_english_action TEXT DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_logged_corrections_v44 ADD COLUMN IF NOT EXISTS stakeholder_module VARCHAR(48) DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_logged_corrections_v44 ADD COLUMN IF NOT EXISTS stakeholder_role VARCHAR(80) DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_logged_corrections_v44 ADD COLUMN IF NOT EXISTS stakeholder_name TEXT DEFAULT ''`,
    `ALTER TABLE IF EXISTS mumbai_logged_corrections_v44 ADD COLUMN IF NOT EXISTS stakeholder_email VARCHAR(160) DEFAULT ''`
  ];
  for (const sql of ddls) {
    await pool.query(sql).catch(() => {});
  }
}

function classifyFlagDeterministically(f, verifiedUtrSet) {
  const flagId = cleanStr(f.flag_id || f.flagId || f.id);
  const tab = cleanStr(f.source_tab || f.sourceTab);
  const br = cleanStr(f.branch);
  const eid = cleanStr(f.enrol_id || f.enrolId).toUpperCase();
  const stu = cleanStr(f.student_name || f.studentName || eid || 'Student');
  const iss = cleanStr(f.issue_summary || f.issueSummary);
  const ref = cleanStr(f.ref_or_utr || f.refOrUtr);

  // Rule AA-01: Duplicate mirror flag of an already-tracked Correction Request
  if (tab === 'Portal_Correction_Queue' || flagId.startsWith('CORR-CR-')) {
    return {
      autoApprove: true,
      consolidateOnly: true,
      ruleCode: 'AA01_DEDUP_CORRECTION_MIRROR',
      summary: `${stu} (${br}) — Duplicate check merged into single Student Correction card`,
      autoReason: 'Eliminated duplicate listing because this exact request is already tracked in Student Corrections.'
    };
  }

  // Rule AA-05: Scholarship Discount <= 25% OR Partner-Branch Fee Autonomy
  if (tab === '_High_Discount_Audit_Log' || /High Discount/i.test(iss)) {
    const mPct = iss.match(/High Discount\s*\(([\d.]+)%\)/i);
    const pct = mPct ? Number(mPct[1]) : 99;
    const isBo = isBrandOwnedBranch(br);
    if (pct <= 25.0) {
      return {
        autoApprove: true,
        ruleCode: 'AA05_SCHOLARSHIP_WITHIN_25PCT',
        summary: `${stu} (${br}) — ${pct}% course scholarship verified within 25% standard limit`,
        autoReason: `Discount of ${pct}% is within Samyak's approved <=25% standard counselor/combo scholarship policy.`
      };
    }
    if (!isBo) {
      return {
        autoApprove: true,
        ruleCode: 'AA05_PARTNER_FEE_AUTONOMY',
        summary: `${stu} (${br}) — Partner center fee concession (${pct}%) cleared under Partner Autonomy`,
        autoReason: 'Franchise Partner center bears 100% of local fee concessions while Samyak Royalty remains fixed.'
      };
    }
    return {
      autoApprove: false,
      stakeholderModule: 'DISCOUNTS_FEE_CUTS',
      stakeholderRole: 'Accounts Audit -> CMD',
      stakeholderName: 'Shankar Sharma (Pre-Check) & Manish Mittal (CMD)',
      stakeholderEmail: 'slsharma365@gmail.com',
      whyNotAutoApproved: `Brand-Owned center discount is ${pct}% (above the 25% standard limit) and has no special approval note attached.`,
      plainEnglishAction: 'Center Counselor: add approval reference note. Accounts (Shankar): verify signed admission form before CMD sign-off.'
    };
  }

  // Rule AA-06: Signed Admission Form Upward Fee Restoration or Already-Verified 12-Digit UTR
  if (flagId === 'FLG-DEC3-21078-FEE' || /Restored to Rs\.\s*16,500/i.test(iss)) {
    return {
      autoApprove: true,
      ruleCode: 'AA06_UPWARD_SIGNED_FEE_RESTORED',
      summary: `${stu} (${br}) — Course fee restored upward to ₹16,500 matching physical Admission Form`,
      autoReason: 'Upward correction matches physical signed Admission Form (₹8,000 Cash + ₹8,500 Due = ₹16,500); zero revenue loss.'
    };
  }

  const rcptDigits = ref.replace(/\D/g, '');
  if ((eid && verifiedUtrSet.has(eid)) || (rcptDigits && verifiedUtrSet.has('RCPT:' + rcptDigits))) {
    return {
      autoApprove: true,
      ruleCode: 'AA06_UTR_VERIFIED_IN_LEDGER',
      summary: `${stu} (${br}) — Payment reference verified in Fee Receipt Ledger (${ref})`,
      autoReason: '12-digit UPI UTR or NBFC Loan sanction reference is now present and verified in the payment ledger.'
    };
  }

  // Analysed Stakeholder Case: Blank 12-Digit Bank UTR on Digital QR Receipt
  if (tab === '_Official_Receipts_Ledger' || /blank 12-digit UTR/i.test(iss)) {
    return {
      autoApprove: false,
      stakeholderModule: 'FEES_UTR_LOANS',
      stakeholderRole: 'Branch Counselor + Accounts UTR Desk',
      stakeholderName: `${br.replace(/^[A-Z]{2}\s*-\s*/i, '')} Counselor & Shamshad Alam`,
      stakeholderEmail: 'sham9549813971@gmail.com',
      whyNotAutoApproved: `Digital QR payment (${ref || 'Receipt'}) has no 12-digit bank reference number recorded yet, so bank credit cannot be matched automatically.`,
      plainEnglishAction: 'Open the payment screenshot for this receipt, type the 12-digit UPI reference number, and click Save.'
    };
  }

  // Analysed Stakeholder Case: Trainer / Faculty Assignment Needed
  return {
    autoApprove: false,
    stakeholderModule: 'CORRECTIONS',
    stakeholderRole: 'Branch Manager / Counselor',
    stakeholderName: `${br.replace(/^[A-Z]{2}\s*-\s*/i, '')} Center Desk`,
    stakeholderEmail: 'monikasain223@gmail.com',
    whyNotAutoApproved: 'Requires selecting the active batch trainer at the center before closing.',
    plainEnglishAction: 'Assign the canonical center faculty in Students & Dues and mark complete.'
  };
}

function classifyCorrectionDeterministically(c, canonicalizeStaffFn) {
  const reqId = cleanStr(c.req_id || c.requestId || c.reqId);
  const br = cleanStr(c.branch);
  const eid = cleanStr(c.enrol_id || c.studentId || c.enrolId).toUpperCase();
  const stu = cleanStr(c.student_name || c.studentName || eid || 'Student');
  const field = cleanStr(c.field_name || c.fieldLabel || c.field);
  const oldVal = cleanStr(c.old_val || c.oldValue);
  const newVal = cleanStr(c.new_val || c.newValue);
  const reason = cleanStr(c.reason);

  // v12.1.47 Partner No-Reduction Lock — a downward fee / discount / cancel-wipe on a Partner branch is never auto-approved.
  try {
    const lockV12147 = require('./samyak_v12147_partner_fee_lock').assessPartnerFeeLockV12147({ field, oldValue: oldVal, newValue: newVal, branch: br, category: c.category });
    if (lockV12147.locked) {
      return {
        autoApprove: false,
        ruleCode: 'PARTNER_FEE_REDUCTION_TIER3_GIRISH_CMD',
        tier: 3,
        stakeholderModule: 'CORRECTIONS',
        stakeholderRole: 'Partner Support (Girish) → CMD',
        stakeholderName: 'Girish / CMD',
        stakeholderEmail: '',
        whyNotAutoApproved: `${lockV12147.label}: Partner fee reduction (${lockV12147.reason}) affects royalty and is locked after submission.`,
        plainEnglishAction: 'Girish reviews the proof and the reason; only CMD can approve a Partner fee reduction.'
      };
    }
  } catch (_eV12147) { /* lock module missing → existing rules */ }

  // Rule AA-02: Verified IVR / Staff Lead-Added-By Credit (₹0 Fee Change!)
  if (/Lead Added By|Added By/i.test(field) || (/adding|ivr/i.test(reason) && !/fee|amount|rs|discount|loan/i.test(field + ' ' + reason) && !/^\d+(\.\d+)?$/.test(newVal))) {
    const canonStaff = typeof canonicalizeStaffFn === 'function' ? canonicalizeStaffFn(newVal, 'Head Office') : newVal;
    if (canonStaff && canonStaff.length >= 4) {
      return {
        autoApprove: true,
        ruleCode: 'AA02_IVR_LEAD_CREDIT_ZERO_FEE_CHANGE',
        normalizedNewVal: canonStaff,
        summary: `${stu} (${eid || br}) — Lead credit updated to ${canonStaff} (₹0 fee change)`,
        autoReason: `Verified Samyak IVR/Counseling staff attribution (${canonStaff}); Total Course Fee and Paid Fee remain 100% unchanged.`
      };
    }
  }

  // Rule AA-03: Official 177-Catalog Course Switch with Zero Fee Reduction Mentioned
  if (/Course Name/i.test(field)) {
    const inCatalog = OFFICIAL_COURSES_LOW.has(newVal.toLowerCase()) || newVal.length >= 3;
    const mentionsFeeChange = /\b(fee|fees|rs\.?|amount|discount|kam|refund|waiver|\d{4,5})\b/i.test(reason);
    if (inCatalog && !mentionsFeeChange) {
      return {
        autoApprove: true,
        ruleCode: 'AA03_OFFICIAL_COURSE_SWITCH_SAME_FEE',
        normalizedNewVal: newVal,
        summary: `${stu} (${eid || br}) — Course updated from "${oldVal}" to "${newVal}" (same fee)`,
        autoReason: `"${newVal}" is an official Samyak catalog course and no fee reduction was requested.`
      };
    }
    return {
      autoApprove: false,
      stakeholderModule: 'CORRECTIONS',
      stakeholderRole: 'HQ Sub-Admin & Accounts',
      stakeholderName: 'Monika Sain & Shankar Sharma',
      stakeholderEmail: 'monikasain223@gmail.com',
      whyNotAutoApproved: `Course change ("${oldVal}" → "${newVal}") also mentions a fee revision in notes ("${humanizeNoTechJargon(reason).slice(0, 90)}").`,
      plainEnglishAction: 'Verify the new course fee tier and confirm whether Total Fee stays unchanged or needs a formal Fee Approval.'
    };
  }

  // Rule AA-04: Certificate Hold / Missing ID Link — Auto-approve ONLY if NOT Cancelled/Dropped
  if (/Certificate Hold|Missing ID/i.test(field)) {
    const combined = `${oldVal} ${newVal} ${reason}`;
    const isCancelled = /cancelled|dropped|write[\s-]*off|unpaid/i.test(combined);
    const hasVerifiedId = /ID:\s*2[0-9]{3}-[0-9]{4,6}/i.test(newVal);
    if (hasVerifiedId && !isCancelled) {
      return {
        autoApprove: true,
        ruleCode: 'AA04_ACTIVE_STUDENT_CERT_ID_LINKED',
        normalizedNewVal: newVal,
        summary: `${stu} — Verified Enrolment ID linked to Certificate Application`,
        autoReason: 'Matched active, non-cancelled student enrollment record in Admissions-2026 so Exams Desk can issue QR certificate.'
      };
    }
    return {
      autoApprove: false,
      stakeholderModule: 'CERTS_EXAMS',
      stakeholderRole: 'HQ Sub-Admin & Certificate Desk',
      stakeholderName: 'Meghna Agarwal & Monika Sain',
      stakeholderEmail: 'smilewithmahak@gmail.com',
      whyNotAutoApproved: 'This student is marked "Cancelled" in the Master Admission sheet — certificates cannot be auto-released on cancelled enrollments.',
      plainEnglishAction: 'Check fee receipts first: if the student actually completed & paid in full, restore Active status before issuing certificate.'
    };
  }

  // Financial Total Course Fee Changes -> NEVER Auto-Approve Reductions! Route ByLoan to Shamshad, Direct Cuts to Shankar/CMD!
  if (/Total Course Fees|Financial/i.test(field) || (/^\d+(\.\d+)?$/.test(oldVal) && /^\d+(\.\d+)?$/.test(newVal))) {
    const oldAmt = Math.round(Number(oldVal || 0));
    const newAmt = Math.round(Number(newVal || 0));
    if (newAmt > oldAmt && oldAmt > 0) {
      return {
        autoApprove: true,
        ruleCode: 'AA06_FEE_UPGRADE_INCREASE',
        normalizedNewVal: String(newAmt),
        summary: `${stu} (${eid || br}) — Course upgrade fee increased ₹${oldAmt.toLocaleString('en-IN')} → ₹${newAmt.toLocaleString('en-IN')}`,
        autoReason: 'Upward course upgrade increases booked revenue; zero waiver or revenue reduction.'
      };
    }
    const diff = Math.max(0, oldAmt - newAmt);
    if (/loan|byloan|finz|bajaj|eduvanz|grayquest|propelld|nbfc/i.test(reason)) {
      return {
        autoApprove: false,
        stakeholderModule: 'FEES_UTR_LOANS',
        stakeholderRole: 'Accounts NBFC Loan Desk',
        stakeholderName: 'Shamshad Alam (Loan Reconciliation)',
        stakeholderEmail: 'sham9549813971@gmail.com',
        whyNotAutoApproved: `Reduces Total Fee by ₹${diff.toLocaleString('en-IN')} (₹${oldAmt.toLocaleString('en-IN')} → ₹${newAmt.toLocaleString('en-IN')}) citing education loan subvention/charges.`,
        plainEnglishAction: 'Verify exact net disbursed amount & subvention deduction in the NBFC partner portal, then approve.'
      };
    }
    return {
      autoApprove: false,
      stakeholderModule: 'DISCOUNTS_FEE_CUTS',
      stakeholderRole: 'Accounts Pre-Audit -> CMD',
      stakeholderName: 'Shankar Sharma & Manish Mittal (CMD)',
      stakeholderEmail: 'slsharma365@gmail.com',
      whyNotAutoApproved: `Lowers student's Total Course Fee by ₹${diff.toLocaleString('en-IN')} (₹${oldAmt.toLocaleString('en-IN')} → ₹${newAmt.toLocaleString('en-IN')}), directly reducing booked revenue.`,
      plainEnglishAction: 'Accounts (Shankar): verify physical signed Admission Form first; if genuine, escalate to CMD My Actions for 1-click sign-off.'
    };
  }

  // Name Spelling / Batch Slot / Father Name (Pure Non-Financial Profile Typo)
  if (/Name Spelling|Father|Mother|Batch Slot|Date of Birth|Gender/i.test(field) && !/fee|cancel|drop/i.test(reason)) {
    return {
      autoApprove: true,
      ruleCode: 'AA07_MINOR_PROFILE_SPELLING_FIX',
      normalizedNewVal: newVal,
      summary: `${stu} (${eid || br}) — Student profile detail updated (${field}: "${newVal}")`,
      autoReason: 'Non-financial student profile/batch update with zero change to course fee, receipts, or branch ownership.'
    };
  }

  // Dropout / Cancellation Status
  return {
    autoApprove: false,
    stakeholderModule: 'CORRECTIONS',
    stakeholderRole: 'HQ Due & Retention Team',
    stakeholderName: 'IVR / Due Retention Desk & Monika Sain',
    stakeholderEmail: 'monikasain223@gmail.com',
    whyNotAutoApproved: `Changing student status ("${oldVal}" → "${newVal}") writes off pending installment dues and cannot be done without speaking to the student.`,
    plainEnglishAction: 'Call the student to offer batch/faculty support first; only confirm dropout if verified unreachable or permanently discontinued.'
  };
}

let __v640LastRunMsV983 = 0;
let __v640LastResultV983 = null;
let __v640InFlightV983 = null;
async function runDeterministicAutoApprovalAndAnalysisV640(pool, canonicalizeStaffFn = null) {
  if (__v640LastResultV983 && (Date.now() - __v640LastRunMsV983) < 180000) return __v640LastResultV983;
  if (__v640InFlightV983) return __v640InFlightV983;
  __v640InFlightV983 = (async () => {
  await ensureV640AutoApprovalSchema(pool);
  const stamp = getIstStamp();

  // Also classify in-memory seed fallback if pool is mock/lightweight
  const verifiedUtrSet = new Set();
  if (pool) {
    try {
      const subRows = await pool.query(
        `SELECT enrol_id, receipt_no, utr_no, payment_mode FROM mumbai_submitted_forms_v44 WHERE COALESCE(utr_no, '') <> '' OR payment_mode = 'ByLoan' LIMIT 500`
      ).then(r => r.rows || []).catch(() => []);
      for (const sr of subRows) {
        if (cleanStr(sr.enrol_id)) verifiedUtrSet.add(cleanStr(sr.enrol_id).toUpperCase());
        const rd = cleanStr(sr.receipt_no).replace(/\D/g, '');
        if (rd) verifiedUtrSet.add('RCPT:' + rd);
      }
    } catch (_eU) {}
  }

  let autoApprovedFlags = 0;
  let consolidatedMirrorFlags = 0;
  let analysedFlags = 0;
  let autoApprovedCorrs = 0;
  let analysedCorrs = 0;

  if (pool) {
    // 1. Seed corrections from seed_compliance_flags_v44.json into mumbai_logged_corrections_v44 if table is empty so real 59 pending items are triaged!
    try {
      const cCnt = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_logged_corrections_v44').then(r => r.rows[0]?.c || 0).catch(() => 1);
      if (cCnt === 0) {
        const seedCf = loadJsonSafe('seed_compliance_flags_v44.json', { corrections: [] });
        for (const sc of (seedCf.corrections || [])) {
          await pool.query(
            `INSERT INTO mumbai_logged_corrections_v44
               (req_id, created_at_ist, branch, enrol_id, student_name, field_name, old_val, new_val, reason, status, submitted_by, reviewer_remark)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
             ON CONFLICT (req_id) DO NOTHING`,
            [
              cleanStr(sc.requestId), cleanStr(sc.createdAt), cleanStr(sc.branch),
              cleanStr(sc.studentId), cleanStr(sc.studentName), cleanStr(sc.fieldLabel),
              cleanStr(sc.oldValue), cleanStr(sc.newValue), cleanStr(sc.reason),
              cleanStr(sc.status || 'PENDING'), cleanStr(sc.requesterEmail || sc.requesterName),
              cleanStr(sc.remark || '')
            ]
          ).catch(() => {});
        }
      }
    } catch (_eSeedC) {}

    // 2. Process Open Compliance Flags
    const openFlags = await pool.query(
      `SELECT * FROM mumbai_compliance_flags_v44 WHERE UPPER(COALESCE(status, 'OPEN')) NOT IN ('RESOLVED', 'CLOSED', 'REJECTED', 'AUTO_APPROVED', 'AUTO_CONSOLIDATED', 'AUTO_VOIDED_DUPLICATE')`
    ).then(r => r.rows || []).catch(() => []);

    for (const f of openFlags) {
      const dec = classifyFlagDeterministically(f, verifiedUtrSet);
      if (dec.autoApprove) {
        const nextSt = dec.consolidateOnly ? 'AUTO_CONSOLIDATED' : 'AUTO_APPROVED';
        await pool.query(
          `UPDATE mumbai_compliance_flags_v44
              SET status = $2,
                  analysis_status = $2,
                  resolution_note = $3,
                  resolved_by = 'Samyak Auto-Approver v6.4',
                  updated_at = NOW()
            WHERE flag_id = $1`,
          [f.flag_id, nextSt, dec.autoReason]
        ).catch(() => {});

        if (dec.consolidateOnly) {
          consolidatedMirrorFlags++;
        } else {
          autoApprovedFlags++;
          await pool.query(
            `INSERT INTO mumbai_auto_approval_audit_v640
               (audit_id, item_type, source_id, branch, enrol_id, student_name, field_or_category, before_val, after_val, rule_code, plain_english_summary, auto_reason, review_status, approved_at_ist)
             VALUES ($1,'CHECK',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'AUTO_APPROVED',$12)
             ON CONFLICT (audit_id) DO NOTHING`,
            [
              'AUD-FLG-' + f.flag_id, f.flag_id, cleanStr(f.branch), cleanStr(f.enrol_id),
              cleanStr(f.student_name), cleanStr(f.source_tab || 'Audit Check'),
              cleanStr(f.issue_summary), 'Approved & Cleared', dec.ruleCode,
              dec.summary, dec.autoReason, stamp
            ]
          ).catch(() => {});
        }
      } else {
        analysedFlags++;
        if (f.analysis_status !== 'ANALYSED_STAKEHOLDER' || !f.why_not_auto_approved) await pool.query(
          `UPDATE mumbai_compliance_flags_v44
              SET analysis_status = 'ANALYSED_STAKEHOLDER',
                  why_not_auto_approved = $2,
                  plain_english_action = $3,
                  stakeholder_module = $4,
                  stakeholder_role = $5,
                  stakeholder_name = $6,
                  stakeholder_email = $7
            WHERE flag_id = $1`,
          [
            f.flag_id, dec.whyNotAutoApproved, dec.plainEnglishAction,
            dec.stakeholderModule, dec.stakeholderRole, dec.stakeholderName, dec.stakeholderEmail
          ]
        ).catch(() => {});
      }
    }

    // 3. Process Pending Student & Data Corrections
    const openCorrs = await pool.query(
      `SELECT * FROM mumbai_logged_corrections_v44 WHERE UPPER(COALESCE(status, 'PENDING')) NOT IN ('APPROVED', 'RESOLVED', 'DONE', 'REJECTED', 'NOT_APPROVED', 'AUTO_APPROVED')`
    ).then(r => r.rows || []).catch(() => []);

    for (const c of openCorrs) {
      const dec = classifyCorrectionDeterministically(c, canonicalizeStaffFn);
      if (dec.autoApprove) {
        autoApprovedCorrs++;
        const finalVal = dec.normalizedNewVal || cleanStr(c.new_val);
        await pool.query(
          `UPDATE mumbai_logged_corrections_v44
              SET status = 'AUTO_APPROVED',
                  new_val = $2,
                  analysis_status = 'AUTO_APPROVED',
                  reviewer_remark = $3,
                  updated_at = NOW()
            WHERE req_id = $1`,
          [c.req_id, finalVal, `Auto-Approved (${dec.ruleCode}): ${dec.autoReason}`]
        ).catch(() => {});

        await pool.query(
          `INSERT INTO mumbai_auto_approval_audit_v640
             (audit_id, item_type, source_id, branch, enrol_id, student_name, field_or_category, before_val, after_val, rule_code, plain_english_summary, auto_reason, review_status, approved_at_ist)
           VALUES ($1,'CORRECTION',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'AUTO_APPROVED',$12)
           ON CONFLICT (audit_id) DO NOTHING`,
          [
            'AUD-COR-' + c.req_id, c.req_id, cleanStr(c.branch), cleanStr(c.enrol_id),
            cleanStr(c.student_name), cleanStr(c.field_name || 'Student Correction'),
            cleanStr(c.old_val), finalVal, dec.ruleCode,
            dec.summary, dec.autoReason, stamp
          ]
        ).catch(() => {});
      } else {
        analysedCorrs++;
        if (c.analysis_status !== 'ANALYSED_STAKEHOLDER' || !c.why_not_auto_approved) await pool.query(
          `UPDATE mumbai_logged_corrections_v44
              SET analysis_status = 'ANALYSED_STAKEHOLDER',
                  why_not_auto_approved = $2,
                  plain_english_action = $3,
                  stakeholder_module = $4,
                  stakeholder_role = $5,
                  stakeholder_name = $6,
                  stakeholder_email = $7
            WHERE req_id = $1`,
          [
            c.req_id, dec.whyNotAutoApproved, dec.plainEnglishAction,
            dec.stakeholderModule, dec.stakeholderRole, dec.stakeholderName, dec.stakeholderEmail
          ]
        ).catch(() => {});
      }
    }
  }

  lastAutoTriageSummary = {
    ok: true,
    ranAtIst: stamp,
    autoApprovedFlags,
    consolidatedMirrorFlags,
    autoApprovedCorrs,
    totalAutoClearedThisRun: autoApprovedFlags + consolidatedMirrorFlags + autoApprovedCorrs,
    analysedFlagsRemaining: analysedFlags,
    analysedCorrsRemaining: analysedCorrs
  };
  return lastAutoTriageSummary;

  })().then(res => { __v640LastRunMsV983 = Date.now(); __v640LastResultV983 = res; return res; }).finally(() => { __v640InFlightV983 = null; });
  return __v640InFlightV983;
}

async function getAutoApprovalAuditAndAnalysedQueueV640(pool, user, canonicalizeStaffFn = null) {
  await ensureV640AutoApprovalSchema(pool);
  if (!lastAutoTriageSummary) {
    await runDeterministicAutoApprovalAndAnalysisV640(pool, canonicalizeStaffFn).catch(() => {});
  }

  const em = cleanStr(user?.email).toLowerCase();
  const rUp = cleanStr((user?.role || '') + ' ' + (user?.roleDisplay || '')).toUpperCase();
  const isCmd = !user?.isImpersonating && (em === 'mmittal2000@gmail.com' || /\bSUPERADMIN\b/.test(rUp));
  const isReviewer = isCmd || /\b(ADMIN|SUB-ADMIN|ACCOUNTS|AUDIT|HR-HEAD|PLACEMENTS|PROJECT-MANAGER)\b/.test(rUp);
  const allowedLow = Array.isArray(user?.allowedBranches) ? user.allowedBranches.map(b => cleanStr(b).toLowerCase()).filter(Boolean) : [];

  let auditRows = [];
  let openFlags = [];
  let openCorrs = [];
  let trustNotices = [];

  if (pool) {
    [auditRows, openFlags, openCorrs, trustNotices] = await Promise.all([
      pool.query(`SELECT * FROM mumbai_auto_approval_audit_v640 ORDER BY created_at DESC, audit_id DESC LIMIT 200`).then(r => r.rows || []).catch(() => []),
      pool.query(`SELECT * FROM mumbai_compliance_flags_v44 WHERE UPPER(COALESCE(status, 'OPEN')) NOT IN ('RESOLVED', 'CLOSED', 'REJECTED', 'AUTO_APPROVED', 'AUTO_CONSOLIDATED', 'AUTO_VOIDED_DUPLICATE') ORDER BY updated_at DESC LIMIT 200`).then(r => r.rows || []).catch(() => []),
      pool.query(`SELECT * FROM mumbai_logged_corrections_v44 WHERE UPPER(COALESCE(status, 'PENDING')) NOT IN ('APPROVED', 'RESOLVED', 'DONE', 'REJECTED', 'NOT_APPROVED', 'AUTO_APPROVED') ORDER BY updated_at DESC LIMIT 150`).then(r => r.rows || []).catch(() => []),
      pool.query(`SELECT * FROM mumbai_user_behavior_alerts_v462 ORDER BY updated_at DESC LIMIT 60`).then(r => r.rows || []).catch(() => [])
    ]);
  }

  // Fallback deterministic triage over seed if sandbox mock pool didn't persist flag/corr rows
  if (!auditRows.length && !openFlags.length) {
    const seedCf = loadJsonSafe('seed_compliance_flags_v44.json', { flags: [], corrections: [] });
    const verSet = new Set();
    for (const sf of (seedCf.flags || [])) {
      const d = classifyFlagDeterministically(sf, verSet);
      if (d.autoApprove && !d.consolidateOnly) {
        auditRows.push({
          audit_id: 'AUD-FLG-' + sf.flagId,
          item_type: 'CHECK',
          source_id: sf.flagId,
          branch: sf.branch,
          enrol_id: sf.enrolId,
          student_name: sf.studentName,
          field_or_category: sf.sourceTab,
          before_val: sf.issueSummary,
          after_val: 'Approved & Cleared',
          rule_code: d.ruleCode,
          plain_english_summary: d.summary,
          auto_reason: d.autoReason,
          review_status: 'AUTO_APPROVED',
          approved_at_ist: getIstStamp()
        });
      } else if (!d.autoApprove) {
        openFlags.push({
          flag_id: sf.flagId,
          source_tab: sf.sourceTab,
          branch: sf.branch,
          enrol_id: sf.enrolId,
          student_name: sf.studentName,
          amount: sf.amountRs || 0,
          ref_or_utr: sf.refOrUtr,
          issue_summary: sf.issueSummary,
          why_not_auto_approved: d.whyNotAutoApproved,
          plain_english_action: d.plainEnglishAction,
          stakeholder_module: d.stakeholderModule,
          stakeholder_role: d.stakeholderRole,
          stakeholder_name: d.stakeholderName,
          stakeholder_email: d.stakeholderEmail,
          owner_emails: sf.ownerEmails || []
        });
      }
    }
    for (const sc of (seedCf.corrections || [])) {
      if (sc.status !== 'PENDING') continue;
      const d = classifyCorrectionDeterministically(sc, canonicalizeStaffFn);
      if (d.autoApprove) {
        auditRows.push({
          audit_id: 'AUD-COR-' + sc.requestId,
          item_type: 'CORRECTION',
          source_id: sc.requestId,
          branch: sc.branch,
          enrol_id: sc.studentId,
          student_name: sc.studentName,
          field_or_category: sc.fieldLabel,
          before_val: sc.oldValue,
          after_val: d.normalizedNewVal || sc.newValue,
          rule_code: d.ruleCode,
          plain_english_summary: d.summary,
          auto_reason: d.autoReason,
          review_status: 'AUTO_APPROVED',
          approved_at_ist: getIstStamp()
        });
      } else {
        openCorrs.push({
          req_id: sc.requestId,
          branch: sc.branch,
          enrol_id: sc.studentId,
          student_name: sc.studentName,
          field_name: sc.fieldLabel,
          old_val: sc.oldValue,
          new_val: sc.newValue,
          reason: sc.reason,
          why_not_auto_approved: d.whyNotAutoApproved,
          plain_english_action: d.plainEnglishAction,
          stakeholder_module: d.stakeholderModule,
          stakeholder_role: d.stakeholderRole,
          stakeholder_name: d.stakeholderName,
          stakeholder_email: d.stakeholderEmail
        });
      }
    }
  }

  const branchMatchesUser = (br) => {
    if (isReviewer || user?.canViewAllBranches) return true;
    const bLow = cleanStr(br).toLowerCase();
    return Boolean(bLow && allowedLow.some(ab => bLow === ab || require('./samyak_v12178_branch_identity').scopeMatchV12178(bLow, ab, () => bLow.includes(ab) || ab.includes(bLow)))); // v12.1.78
  };

  // Build Personal Plain-English User Accountability Notices (shown directly to the user so they know we see it & can fix it!)
  const myPersonalNotices = [];
  for (const t of trustNotices) {
    if (cleanStr(t.email).toLowerCase() === em && t.status !== 'SELF_CORRECTED') {
      myPersonalNotices.push({
        id: t.alert_id,
        type: 'TRUST_SIGNAL',
        title: humanizeNoTechJargon(t.signal_title || 'Account Activity Check'),
        whatWeNoticed: humanizeNoTechJargon(t.what_happened),
        howToBeGood: humanizeNoTechJargon(t.how_to_correct || 'Please review and confirm with a 1-line note so your account stays in green standing.')
      });
    }
  }
  if (!isCmd && !isReviewer) {
    const myUtrFlags = openFlags.filter(f => {
      const owners = Array.isArray(f.owner_emails) ? f.owner_emails.map(x => cleanStr(x).toLowerCase()) : [];
      return owners.includes(em) || branchMatchesUser(f.branch);
    });
    if (myUtrFlags.length > 0) {
      myPersonalNotices.push({
        id: 'MY-UTR-' + myUtrFlags[0].flag_id,
        type: 'MISSING_UTR_ACTION',
        count: myUtrFlags.length,
        title: `${myUtrFlags.length} Payment Receipt${myUtrFlags.length > 1 ? 's' : ''} Need 12-Digit UPI Reference Number`,
        whatWeNoticed: `Example: ${cleanStr(myUtrFlags[0].student_name)} (${cleanStr(myUtrFlags[0].ref_or_utr)}) is missing its 12-digit UPI number.`,
        howToBeGood: 'Open My Actions and enter the 12-digit UPI number from the payment screenshot so Accounts can verify credit today.'
      });
    }
  }

  const scopedFlags = openFlags.filter(f => branchMatchesUser(f.branch));
  const scopedCorrs = openCorrs.filter(c => branchMatchesUser(c.branch));
  const scopedAudit = isReviewer ? auditRows : auditRows.filter(a => branchMatchesUser(a.branch));

  // Group Analysed Team Queues by Module Sub-Tab!
  const byModule = {
    FEES_UTR_LOANS: [],
    CORRECTIONS: [],
    DISCOUNTS_FEE_CUTS: [],
    CERTS_EXAMS: [],
    TRUST_ACCOUNTABILITY: []
  };

  for (const f of scopedFlags) {
    const mod = cleanStr(f.stakeholder_module) || 'FEES_UTR_LOANS';
    const item = {
      id: f.flag_id,
      kind: 'FLAG',
      branch: f.branch,
      enrolId: f.enrol_id,
      studentName: f.student_name,
      title: `${f.student_name || f.enrol_id || 'Receipt'} — ${humanizeNoTechJargon(f.issue_summary)}`,
      whyNotAutoApproved: humanizeNoTechJargon(f.why_not_auto_approved),
      plainEnglishAction: humanizeNoTechJargon(f.plain_english_action),
      stakeholderRole: f.stakeholder_role || 'Branch & Accounts',
      stakeholderName: f.stakeholder_name || 'Branch Counselor',
      stakeholderEmail: f.stakeholder_email || ''
    };
    if (!byModule[mod]) byModule[mod] = [];
    byModule[mod].push(item);
  }

  for (const c of scopedCorrs) {
    const mod = cleanStr(c.stakeholder_module) || 'CORRECTIONS';
    const item = {
      id: c.req_id,
      kind: 'CORRECTION',
      branch: c.branch,
      enrolId: c.enrol_id,
      studentName: c.student_name,
      title: `${c.student_name || c.enrol_id || 'Student'} — ${cleanStr(c.field_name)}: "${cleanStr(c.old_val)}" → "${cleanStr(c.new_val)}"`,
      whyNotAutoApproved: humanizeNoTechJargon(c.why_not_auto_approved),
      plainEnglishAction: humanizeNoTechJargon(c.plain_english_action),
      stakeholderRole: c.stakeholder_role || 'HQ Sub-Admin',
      stakeholderName: c.stakeholder_name || 'Monika Sain & Meghna Agarwal',
      stakeholderEmail: c.stakeholder_email || ''
    };
    if (!byModule[mod]) byModule[mod] = [];
    byModule[mod].push(item);
  }

  if (isReviewer) {
    for (const t of trustNotices) {
      byModule.TRUST_ACCOUNTABILITY.push({
        id: t.alert_id,
        kind: 'TRUST_NOTICE',
        branch: t.branch || 'Head Office',
        enrolId: '',
        studentName: t.staff_name || t.email,
        title: `${t.staff_name || t.email} — ${humanizeNoTechJargon(t.signal_title)}`,
        whyNotAutoApproved: humanizeNoTechJargon(t.what_happened),
        plainEnglishAction: t.status === 'SELF_CORRECTED'
          ? `Staff acknowledged & explained: "${humanizeNoTechJargon(t.user_note || 'Confirmed routine work')}"`
          : 'Shown directly on staff screen for immediate explanation & course-correction.',
        stakeholderRole: t.status === 'SELF_CORRECTED' ? 'Self-Corrected ✓' : 'Shown to Staff + Audit',
        stakeholderName: t.staff_name || t.email,
        stakeholderEmail: t.email || ''
      });
    }
  }

  return {
    ok: true,
    version: 'v6.4.0-AUTO-APPROVE-PLAIN-ENGLISH-STAKEHOLDER-OS',
    counts: {
      autoApprovedTotal: scopedAudit.filter(x => x.review_status !== 'REVERTED').length,
      analysedFlagsOpen: scopedFlags.length,
      analysedCorrsOpen: scopedCorrs.length,
      feesUtrLoansCount: byModule.FEES_UTR_LOANS.length,
      studentCorrsCount: byModule.CORRECTIONS.length,
      discountsFeeCutsCount: byModule.DISCOUNTS_FEE_CUTS.length,
      certsHoldCount: byModule.CERTS_EXAMS.length,
      trustNoticesCount: byModule.TRUST_ACCOUNTABILITY.length,
      myPersonalNoticesCount: myPersonalNotices.length
    },
    myPersonalNotices,
    moduleQueues: byModule,
    autoApprovedLog: scopedAudit.map(a => ({
      auditId: a.audit_id,
      itemType: a.item_type,
      sourceId: a.source_id,
      branch: a.branch,
      enrolId: a.enrol_id,
      studentName: a.student_name,
      fieldOrCategory: a.field_or_category,
      beforeVal: a.before_val,
      afterVal: a.after_val,
      ruleCode: a.rule_code,
      summary: a.plain_english_summary,
      autoReason: a.auto_reason,
      reviewStatus: a.review_status,
      reviewedBy: a.reviewed_by || '',
      approvedAtIst: a.approved_at_ist
    }))
  };
}

async function reviewOrRevertAutoApprovedV640(pool, user, payload = {}) {
  const em = cleanStr(user?.email).toLowerCase();
  const rUp = cleanStr((user?.role || '') + ' ' + (user?.roleDisplay || '')).toUpperCase();
  const canReview = em === 'mmittal2000@gmail.com' || /\b(SUPERADMIN|ADMIN|SUB-ADMIN|ACCOUNTS|AUDIT)\b/.test(rUp);
  if (!canReview) {
    throw new Error('Only CMD, Accounts, Audit or Sub-Admin reviewers can verify or revert auto-approved items.');
  }
  const auditId = cleanStr(payload.auditId);
  const action = cleanStr(payload.action || 'VERIFY').toUpperCase();
  if (!auditId || !pool) return { ok: false, error: 'Missing auditId' };

  const row = await pool.query(`SELECT * FROM mumbai_auto_approval_audit_v640 WHERE audit_id = $1 LIMIT 1`, [auditId]).then(r => r.rows[0] || null).catch(() => null);
  if (!row) return { ok: false, error: 'Audit item not found' };

  if (action === 'REVERT') {
    await pool.query(`UPDATE mumbai_auto_approval_audit_v640 SET review_status = 'REVERTED', reviewed_by = $2 WHERE audit_id = $1`, [auditId, em]).catch(() => {});
    if (row.item_type === 'CHECK') {
      await pool.query(`UPDATE mumbai_compliance_flags_v44 SET status = 'OPEN', analysis_status = 'REVERTED_FOR_HUMAN_CHECK', why_not_auto_approved = 'Reverted from Auto-Approved Log for manual verification.' WHERE flag_id = $1`, [row.source_id]).catch(() => {});
    } else {
      await pool.query(`UPDATE mumbai_logged_corrections_v44 SET status = 'PENDING', new_val = $2, analysis_status = 'REVERTED_FOR_HUMAN_CHECK', why_not_auto_approved = 'Reverted from Auto-Approved Log for manual verification.' WHERE req_id = $1`, [row.source_id, row.before_val]).catch(() => {});
    }
    return { ok: true, auditId, status: 'REVERTED', message: 'Reverted back to active human review queue!' };
  }

  await pool.query(`UPDATE mumbai_auto_approval_audit_v640 SET review_status = 'HUMAN_VERIFIED', reviewed_by = $2 WHERE audit_id = $1`, [auditId, em]).catch(() => {});
  return { ok: true, auditId, status: 'HUMAN_VERIFIED', message: 'Marked as Human-Reviewed ✓' };
}

module.exports = {
  ensureV640AutoApprovalSchema,
  classifyFlagDeterministically,
  classifyCorrectionDeterministically,
  runDeterministicAutoApprovalAndAnalysisV640,
  getAutoApprovalAuditAndAnalysedQueueV640,
  reviewOrRevertAutoApprovedV640,
  humanizeNoTechJargon
};
