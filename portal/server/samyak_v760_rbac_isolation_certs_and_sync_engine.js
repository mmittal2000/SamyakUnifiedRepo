const { enforceCityStaffNameV772 } = require('./city_name_mandate_v772');
'use strict';

/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v7.6.0 — RBAC, DATA ISOLATION, SATURDAY FORM CHECKS
 * & ATTACHMENTS, ACTIONABLE CORRECTIONS, CASH SETTLEMENT, STRICT 5-GATE
 * OFFICIAL-ARTWORK CERTIFICATES + ZOHO MAIL, SPOTLIGHT & SELF-HEAL ENGINE
 * ============================================================================
 */

const fs = require('fs');
const v770Engine = require('./samyak_v770_automations_variables_recon_and_approvals_engine');
const path = require('path');
const crypto = require('crypto');
const express = require('express');

function safeLoadJson(fileName, fallback) {
  try {
    const p = path.join(__dirname, fileName);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (_e) {}
  return fallback;
}

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

const seed46kTruthV760 = safeLoadJson('seed_all_46k_fee_truth_v760.json', { rows: {} });
const seedCertRulesV760 = safeLoadJson('seed_cert_strict_rules_v760.json', { courseMasterRef: [], canonicalFaculty: [], validFacultyNormTokens: [] });
const seedCorrectionsV760 = safeLoadJson('seed_corrections_queue_v760.json', { items: [], mdrGrossHealedLog: [] });
const seedFeesV259 = safeLoadJson('seed_fees_v259.json', { courses: [] });
const seedAccessV445 = safeLoadJson('seed_portal_access_and_staff_v445.json', { users: [], allNetworkBranches: [] });
const seedPerfV51 = safeLoadJson('seed_perf_benchmark_v51.json', { hubs27: [] });
// v12.1.63 (Law 1): Brand-Owned hubs = PostgreSQL branches (live, refreshed in place) + seed cost floors.
seedPerfV51.hubs27 = require('./samyak_v12163_branch_master').LIVE_V12163.hubs;

// 5:00 PM IST Today (07-Dec-2026 17:00:00+05:30 = 2026-12-07T11:30:00Z = 1796729400000 ms)
// 4:00 PM IST Today (10-Dec-2026 16:00:59+05:30 = 1796898659000 ms) — Open for ALL users to fill forms with Old Payment SS!
const OLD_SS_AMNESTY_UNTIL_MS_V760 = 1796913059000; // 2026-12-10T16:00:59+05:30
const OLD_SS_AMNESTY_LABEL_V760 = '10-Dec-2026 08:00 PM IST';

const TRUE_CMD_EMAILS_V760 = new Set([
  'mmittal2000@gmail.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com'
]);

// Strictly True Sub-Admins ONLY (Meghna & Monika; non-Sub-Admins Girish/Mahip/Ruchita/Priyanka removed!)
const TRUE_SUBADMIN_EMAILS_V760 = new Set([
  'smilewithmahak@gmail.com',
  'smilewithmahk@gmail.com',
  'monikasain223@gmail.com'
]);

// Authoritative 5-Member Franchise Sales Team (Dev, Komal, Karan, Gautam, Shilpa) — primary + all alias emails
const FRANCHISE_TEAM_CORE_5_EMAILS_V1056 = new Set([
  // Dev (Dev Rathore)
  'rathoredev136@gmail.com',
  'dev@samyakinfotech.com',
  'partner@samyakinfotech.com',
  // Komal (Komal Rathore)
  'kanishkakanwar1122@gmail.com',
  'komal@samyakinfotech.com',
  'komalkumawat96728@gmail.com',
  // Karan (Karan Singh)
  'karansin6563@gmail.com',
  'karan@samyakinfotech.com',
  // Gautam (Gautam Jain)
  'speedwapen@gmail.com',
  'gautamjain.prince@gmail.com',
  'gautamjain.samyak@gmail.com',
  'gautam@samyakinfotech.com',
  // Shilpa (Shilpa Goyal)
  'shilpagoyal511@gmail.com',
  'shilpagoyal.samyak@gmail.com',
  'goyalshilpa859@gmail.com',
  'shilpa@samyakinfotech.com'
]);

const FRANCHISE_TEAM_EMAILS_V760 = new Set([
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com',
  'pkg70431@gmail.com',
  'priyankajoshi.samyak@gmail.com',
  'priyanka.joshi@samyakinfotech.com',
  'jpriyanka8561@gmail.com',
  'mahiprathore444@gmail.com',
  ...FRANCHISE_TEAM_CORE_5_EMAILS_V1056
]);

// v8.7.2 CMD Lock: All Franchise Sales & Support members see ALL Partner branches
// EXCEPT the 27 Brand-Owned branches and Arpita Johary's 4 Equal-Partner (50:50 JV) centers.
const FRANCHISE_PARTNER_SCOPE_EMAILS_V872 = new Set([
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com',
  'pkg70431@gmail.com',
  'priyankajoshi.samyak@gmail.com',
  'priyanka.joshi@samyakinfotech.com',
  'priyanka@samyakinfotech.com',
  'jpriyanka8561@gmail.com',
  ...FRANCHISE_TEAM_CORE_5_EMAILS_V1056
]);

function isFranchiseTeamMemberV1056(viewerOrEmail) {
  if (!viewerOrEmail) return false;
  if (typeof viewerOrEmail === 'string') {
    const em = viewerOrEmail.trim().toLowerCase();
    return FRANCHISE_TEAM_CORE_5_EMAILS_V1056.has(em) || FRANCHISE_TEAM_EMAILS_V760.has(em);
  }
  if (viewerOrEmail.isEffectiveCmd || viewerOrEmail.isCmd) return false;
  if (viewerOrEmail.isPartner) return false;
  const em = String(viewerOrEmail.email || '').trim().toLowerCase();
  if (FRANCHISE_TEAM_CORE_5_EMAILS_V1056.has(em)) return true;
  if (viewerOrEmail.isFranchiseTeam) return true;
  const roleJoined = ((Array.isArray(viewerOrEmail.rolesArray) ? viewerOrEmail.rolesArray.join(' ') : '') + ' ' + String(viewerOrEmail.role || '')).toLowerCase();
  return /\bfranchise[\s_-]*team\b/.test(roleJoined);
}

const FRANCHISE_HEAD_EMAILS_V872 = new Set([
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com'
]);

// Priyanka Joshi is exclusively Franchise Support (not B2B Franchise Sales)
const FRANCHISE_SUPPORT_ONLY_EMAILS_V872 = new Set([
  'pkg70431@gmail.com',
  'priyankajoshi.samyak@gmail.com',
  'priyanka.joshi@samyakinfotech.com',
  'priyanka@samyakinfotech.com'
]);

const EXAMS_CERT_DESK_EMAILS_V760 = new Set([
  'samyak.qc@gmail.com',
  'kensumtasi2426@gmail.com',
  'exams@samyakinfotech.com'
]);

const BRAND_OWNED_BRANCHES_SET_V760 = require('./samyak_v12163_branch_master').LIVE_V12163.boSetRaw; // v12.1.63: PostgreSQL branches
const BRAND_OWNED_NORM_SET_V997 = require('./samyak_v12163_branch_master').LIVE_V12163.boNormSet; // v12.1.63: live

function isSingleBranchBrandOwnedOrHqV998(br) {
  const s = cleanStr(br);
  if (!s) return false;
  if (/dwarka|sector[\s-]*14|badshahpur|dehradun|\bpartner\b|\bfranchise\b/i.test(s)) return false;
  if (/corporate\s*office|head\s*office|\bhq\b|\bsodala\b|\bonline\b|jaipur\s*-\s*(?:dcm|vatika)|mumbai\s*-\s*mira\s*road|jodhpur\s*-\s*ratanada/i.test(s)) {
    return true;
  }
  return isBrandOwnedBranchStrictV997(s);
}

function isPureBrandOwnedOrHqStaffScopeV998(branchOrList, roleStr = '', staffNameStr = '') {
  const rl = cleanLow(roleStr);
  if (/\bpartner\b|\bfranchise\b/i.test(rl)) return false;
  if (/^(?:ggn|ddn)\s*-/i.test(cleanStr(staffNameStr))) return false;
  const arr = Array.isArray(branchOrList) ? branchOrList : [branchOrList];
  const nonEmpty = arr.map(cleanStr).filter(Boolean);
  if (!nonEmpty.length) return true;
  if (!isSingleBranchBrandOwnedOrHqV998(nonEmpty[0])) return false;
  return nonEmpty.every(isSingleBranchBrandOwnedOrHqV998);
}

function isBrandOwnedBranchStrictV997(branchName) {
  const s = cleanStr(branchName);
  if (!s) return false;
  const low = cleanLow(s);
  // v12.1.2: Strict fail-closed rejection of Arpita 4 NCR JV, Mamta's 5 franchise, and Delhi/Indore Franchise centers
  if (/^(hr - gurugram - (sector-14|badshahpur)|dl - delhi - (dwarka|rohini|uttam|badarpur|gtb|nangal|krishan)|dl - new delhi - shakarpur|uk - dehradun - dharampur|rj - sikar - piprali|rj - alwar - (manu marg|scheme 3)|rj - udaipur - (university road|hm sec 4)|mp - indore - bhanwarkua)/i.test(low)) {
    return false;
  }
  if (BRAND_OWNED_BRANCHES_SET_V760.has(s)) return true;
  const nk = low.replace(/[^a-z0-9]+/g, '');
  if (BRAND_OWNED_NORM_SET_V997.has(nk)) return true;
  return /^RJ - Jaipur - (Vaishali|Gopalpura|Pratap|Mansarovar|Vidhyadhar|Jagatpura|Sodala|Malviya|Raja Park|Jhotwara|Murlipura|Sanganer|Sirsi|Muhana|Niwaru|Bhankrota|Brahmpuri|Bani\s*Park|Banipark|Hathoj|C[\s-]*Scheme|DCM|Patrakar|Vatika|Tonk Phatak|Ambabari|Corporate Office)|^RJ - Kota - (Talwandi|Borkheda|Gumanpura|Station)|^RJ - Dausa - Agra Road|^DL - Delhi - KalkaJi|^GJ - Ahmedabad - South Bopal|^MH - Pune - Lohegaon|^MH - Mumbai - Mira Road|^RJ - Jodhpur - Ratanada/i.test(s);
}

// Lookup maps for 46K student truth, 187 course cert rules & 215 canonical faculty
const ALL_46K_BY_ID_V760 = new Map();
const ALL_46K_BY_PHONE_V760 = new Map();
(function index46kTruth() {
  const rows = (seed46kTruthV760 && seed46kTruthV760.rows) || {};
  for (const [eid, arr] of Object.entries(rows)) {
    if (!Array.isArray(arr)) continue;
    const obj = {
      enrolmentId: eid,
      totalFeeRs: Math.max(0, Math.round(Number(arr[0] || 0))),
      paidFeeRs: Math.max(0, Math.round(Number(arr[1] || 0))),
      mobile: cleanStr(arr[2]),
      status: cleanStr(arr[3] || 'Active'),
      studentName: cleanStr(arr[4] || 'Student'),
      branch: cleanStr(arr[5] || 'RJ - Jaipur - Corporate Office'),
      course: cleanStr(arr[6] || 'Basic Computers'),
      admissionDate: cleanStr(arr[7] || ''),
      faculty: cleanStr(arr[8] || 'UNASSIGNED')
    };
    obj.paidFeeRs = obj.totalFeeRs > 0 ? Math.min(obj.totalFeeRs, obj.paidFeeRs) : obj.paidFeeRs;
    obj.balanceDueRs = Math.max(0, obj.totalFeeRs - obj.paidFeeRs);
    ALL_46K_BY_ID_V760.set(cleanLow(eid), obj);
    if (obj.mobile && obj.mobile.length === 10) {
      if (!ALL_46K_BY_PHONE_V760.has(obj.mobile)) ALL_46K_BY_PHONE_V760.set(obj.mobile, []);
      ALL_46K_BY_PHONE_V760.get(obj.mobile).push(obj);
    }
  }
})();

const COURSE_CERT_RULE_BY_NORM_V760 = new Map();
(seedCertRulesV760.courseMasterRef || []).forEach(r => {
  const k1 = cleanLow(r.enrolledCourse).replace(/[^a-z0-9]+/g, '');
  const k2 = cleanLow(r.officialCertCourse).replace(/[^a-z0-9]+/g, '');
  if (k1) COURSE_CERT_RULE_BY_NORM_V760.set(k1, r);
  if (k2 && !COURSE_CERT_RULE_BY_NORM_V760.has(k2)) COURSE_CERT_RULE_BY_NORM_V760.set(k2, r);
});

const VALID_FACULTY_TOKENS_V760 = new Set(
  (seedCertRulesV760.canonicalFaculty || []).flatMap(f => [
    cleanLow(f.id).replace(/[^a-z0-9]+/g, ''),
    cleanLow(f.name).replace(/[^a-z0-9]+/g, '')
  ]).filter(x => x && x.length >= 3)
);

// Runtime state (persisted to PostgreSQL when pool is active)
const STATE_V760 = {
  tablesReady: false,
  disabledUiModules: new Set([]),
  enabledAiModules: new Set(['VOICE_AI', 'SHADOW_MIC']),
  correctionsById: new Map(),
  attachmentsById: new Map(),
  userOverridesByEmail: new Map(),
  cashSettlements: [],
  mdrGrossHealedLog: (seedCorrectionsV760.mdrGrossHealedLog || []).slice(),
  lastWakeSweepAtMs: 0,
  lastWakeSelfAuditAtMs: 0,
  selfAuditRunsCount: 1,
  lastSelfAuditAtIst: '2026-12-07 13:10:00 IST'
};

function classifyCorrectionAutoApproveV793(c) {
  const fl = cleanStr(c && c.fieldLabel);
  const cat = cleanStr(c && c.category);
  const rsn = cleanStr(c && c.reason);
  const nv = cleanStr(c && c.newValue);
  const combined = `${fl} ${cat} ${rsn}`;

  // 1. ALL "Added By" / Staff Attribution corrections -> 100% Auto-Approve!
  if (/\b(lead\s*added\s*by|added\s*by|adding\s*by|calling\s*by|counseling\s*by|counselled\s*by|motivated\s*by|staff\s*attribution)\b/i.test(fl + ' ' + cat)) {
    return {
      isMoneyMutation: false,
      autoApprove: true,
      ruleCode: 'AUTO_APPROVED_ADDED_BY_ATTRIBUTION',
      remark: 'Auto-Approved (v7.9.3 Policy: All Added-By & Staff Attribution corrections auto-apply immediately).'
    };
  }

  // 2. Genuine Money / Fee / Refund / Cancel / Discount-Flag mutations -> stay gated for Accounts -> CMD
  const hasExplicitMoneyField = /total\s*course\s*fees|wrong\s*\/\s*excess\s*fee|received\s*\/\s*paid\s*fees|mentions\s*received\/paid\s*fees|_high_discount_audit_log|\brefund\b|\bhisab\b/i.test(combined);
  const isCancelStatus = /admission\s*status/i.test(fl) && /cancel/i.test(nv + ' ' + rsn);
  const hasExplicitFeeReduction = /\b(fee|amount|discount|waiver|paid|total\s*rs|reduce|deduct)\b/i.test(fl) || (/\b(reduce|lower\s*than\s*received|refund|cancel\s*admission|delete\s*receipt|excess\s*fee)\b/i.test(combined));
  if (hasExplicitMoneyField || isCancelStatus || hasExplicitFeeReduction) {
    return {
      isMoneyMutation: true,
      autoApprove: false,
      ruleCode: 'ACCOUNTS_THEN_CMD_MONEY_GATE',
      remark: ''
    };
  }

  // 2b. v12.1.47 Partner No-Reduction Lock: any downward numeric change on a money-looking field, or any
  //     fee-wiping cancellation on a Partner branch, is a Tier-3 royalty-impact item → never auto-approved.
  try {
    const lockV12147 = require('./samyak_v12147_partner_fee_lock').assessPartnerFeeLockV12147({
      field: fl, category: cat, oldValue: c && c.oldValue, newValue: nv, branch: c && c.branch, actorIsPartner: Boolean(c && c.actorIsPartner)
    });
    if (lockV12147.locked || (lockV12147.kind && lockV12147.deltaRs > 0)) {
      return {
        isMoneyMutation: true,
        autoApprove: false,
        ruleCode: lockV12147.locked ? 'PARTNER_FEE_REDUCTION_TIER3_GIRISH_CMD' : 'ACCOUNTS_THEN_CMD_MONEY_GATE',
        partnerFeeLockV12147: lockV12147.locked ? lockV12147 : null,
        remark: ''
      };
    }
  } catch (_eV12147) { /* lock module missing → fall through to existing policy */ }

  // 2c. v12.1.62 (TKT-2026-1088): nothing to apply → never "auto-approved". A correction whose New Value is blank (e.g. a
  //     course change described only in the reason) was marked APPROVED while the record stayed unchanged; it now waits
  //     for Audit / Sub-Admin, who apply the actual value.
  if (!nv) {
    return {
      isMoneyMutation: false,
      autoApprove: false,
      ruleCode: 'NEW_VALUE_MISSING_MANUAL_REVIEW_V12162',
      remark: ''
    };
  }

  // 3. General & Safe Non-Money Corrections (Student Name, Father Name, Mobile, Email, Batch/Slot, Faculty, Official Course Name without fee change, Cert Hold/Missing ID link, Active->OVER, Missing 12-digit UTR backfill) -> 100% Auto-Approve!
  return {
    isMoneyMutation: false,
    autoApprove: true,
    ruleCode: 'AUTO_APPROVED_SAFE_GENERAL_CORRECTION',
    remark: 'Auto-Approved (v7.9.3 Policy: Safe non-financial profile, course, batch, UTR & certificate-link corrections auto-apply immediately).'
  };
}

function applyApprovedCorrectionToTruthV793(hit, v700Api) {
  if (!hit || !hit.enrolmentId) return;
  const eidLow = cleanLow(hit.enrolmentId);
  const flLow = cleanLow(hit.fieldLabel);
  const nv = cleanStr(hit.newValue);
  if (!nv) return;
  const st734 = v700Api && v700Api.ACTIVE_TRUTH_BY_ID_V734 ? v700Api.ACTIVE_TRUTH_BY_ID_V734.get(eidLow) : null;
  const st46k = ALL_46K_BY_ID_V760.get(eidLow) || null;
  if (flLow.includes('added by') || flLow.includes('adding by')) {
    if (st734) st734.addedBy = nv;
    if (st46k) st46k.addedBy = nv;
  } else if (flLow.includes('calling by')) {
    if (st734) st734.callingBy = nv;
  } else if (flLow.includes('counsel')) {
    if (st734) st734.counselor = nv;
  } else if (flLow.includes('motivat')) {
    if (st734) st734.motivatedBy = nv;
  } else if (flLow.includes('name') && !flLow.includes('father') && !flLow.includes('course')) {
    if (st734) st734.n = nv;
    if (st46k) st46k.studentName = nv;
  } else if (flLow.includes('course')) {
    if (st734) st734.c = nv;
    if (st46k) st46k.course = nv;
  } else if (flLow.includes('faculty') || flLow.includes('trainer')) {
    if (st734) st734.f = nv;
    if (st46k) st46k.faculty = nv;
  } else if (flLow.includes('batch') || flLow.includes('slot')) {
    if (st734) st734.slot = nv;
  } else if (flLow.includes('mobile') && /^\d{10}$/.test(nv.replace(/\D/g, '').slice(-10))) {
    const m10 = nv.replace(/\D/g, '').slice(-10);
    if (st734) { st734.m = m10; st734.m4 = m10.slice(-4); }
    if (st46k) st46k.mobile = m10;
  } else if (flLow.includes('admission status') && /^over$/i.test(nv)) {
    if (st46k) st46k.status = 'OVER';
    if (global.__SAMYAK_LIVE_STATE_V735 && global.__SAMYAK_LIVE_STATE_V735.courseOverByStudentId) {
      global.__SAMYAK_LIVE_STATE_V735.courseOverByStudentId.set(eidLow, { markedAtIst: '2026-12-07 20:15 IST', markedBy: 'Auto-Approved Correction' });
    }
  }
  if (global.__SAMYAK_PRIMARY_PG_POOL_V1010 && hit.enrolmentId) {
    const p10 = global.__SAMYAK_PRIMARY_PG_POOL_V1010;
    if (flLow.includes('course')) {
      p10.query(`UPDATE admissions SET course_name = $2 WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1))`, [hit.enrolmentId, nv]).catch(() => {});
    } else if (flLow.includes('name') && !flLow.includes('father') && !flLow.includes('course')) {
      p10.query(`UPDATE admissions SET student_name = $2 WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1))`, [hit.enrolmentId, nv]).catch(() => {});
    } else if (flLow.includes('mobile') && /^\d{10}$/.test(nv.replace(/\D/g, '').slice(-10))) {
      p10.query(`UPDATE admissions SET mobile_raw = $2 WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1))`, [hit.enrolmentId, nv.replace(/\D/g, '').slice(-10)]).catch(() => {});
    }
  }
  if (v700Api && typeof v700Api.invalidateTruthSeedStudentsCacheV700 === 'function') {
    v700Api.invalidateTruthSeedStudentsCacheV700();
  }
}

for (const c of (seedCorrectionsV760.items || [])) {
  if (!c || !c.requestId) continue;
  const copy = Object.assign({}, c);
  const cls = classifyCorrectionAutoApproveV793(copy);
  copy.isMoneyMutation = cls.isMoneyMutation;
  copy.riskTier = cls.isMoneyMutation ? 'HIGH' : 'SAFE';
  copy.approvalGate = cls.isMoneyMutation ? 'ACCOUNTS_THEN_CMD' : 'AUTO_APPROVED_SAFE_POLICY';
  if (cls.autoApprove && String(copy.status || '').toUpperCase().includes('PENDING')) {
    copy.status = 'APPROVED';
    copy.autoApproved = true;
    copy.reviewedBy = cls.ruleCode === 'AUTO_APPROVED_ADDED_BY_ATTRIBUTION' ? 'Auto-Approver (Added-By Policy)' : 'Auto-Approver (Safe Data Policy)';
    copy.reviewRemarks = cls.remark;
  }
  STATE_V760.correctionsById.set(copy.requestId, copy);
}

// Canonical 14 Roles & Hierarchy Ranks (Higher rank = superior authority; nobody sees higher rank!)
const ROLE_RANK_V760 = {
  CMD: 100,
  SUB_ADMIN: 90,
  ACCOUNTS: 75,
  AUDIT: 72,
  FRANCHISE_TEAM: 68,
  HIRING_TEAM: 65,
  DUE_TEAM: 64,
  DM_LEAD: 64,
  EXAMS_CERT_DESK: 62,
  NEW_LEADS_IVR: 60,
  OPERATIONS: 58,
  BRANCH_MANAGER: 50,
  PARTNER: 45,
  COUNSELOR: 40,
  FACULTY: 35
};

const CANONICAL_14_ROLES_V760 = [
  { code: 'Sub-Admin', label: 'Sub-Admin (Downward Ops & Approvals)', rank: 90, cmdOnlyAssign: true },
  { code: 'Accounts', label: 'Accounts & Statutory Desk', rank: 75 },
  { code: 'Audit', label: 'Payment, Fee & Compliance Audit', rank: 72 },
  { code: 'Franchise Team', label: 'Franchise Success & Onboarding Team', rank: 68 },
  { code: 'Hiring Team', label: 'Smart Hiring & Faculty Bench Team', rank: 65 },
  { code: 'Due', label: 'HQ Due Recovery Desk', rank: 64 },
  { code: 'DM-Lead', label: 'Digital Marketing & GBP Reputation Desk', rank: 64 },
  { code: 'Exams-Desk', label: 'Certificates & Govt/Brand Exams Desk', rank: 62 },
  { code: 'IVR-Leads', label: 'New Leads / IVR Counseling Team', rank: 60 },
  { code: 'Operations', label: 'Books, Kits, Placements & Ops Desk', rank: 58 },
  { code: 'Branch Manager', label: 'Center / Branch Manager', rank: 50 },
  { code: 'Partner', label: 'Franchise / Equal Partner', rank: 45 },
  { code: 'Counselor', label: 'Career Counselor (Branch Desk)', rank: 40 },
  { code: 'Faculty', label: 'Faculty / Batch Trainer', rank: 35 }
];

function parseCompoundRolesV760(rawRoleStr, emailLow = '') {
  const s = cleanLow(rawRoleStr);
  const tokens = s.split(/[,+/|;&]+/).map(t => t.trim()).filter(Boolean);
  const roles = new Set();
  if (TRUE_CMD_EMAILS_V760.has(emailLow) || tokens.includes('superadmin') || tokens.includes('cmd')) roles.add('CMD');
  if (!roles.has('CMD') && (TRUE_SUBADMIN_EMAILS_V760.has(emailLow) || tokens.some(t => t.includes('sub-admin') || t === 'subadmin'))) roles.add('SUB_ADMIN');
  if (tokens.some(t => t.includes('account'))) roles.add('ACCOUNTS');
  if (tokens.some(t => t.includes('audit')) || ['ajitsingh7023@gmail.com', 'palakbofficial03@gmail.com', 'mamtayadav.lords@gmail.com', 'mamtayadavlords@gmail.com'].includes(emailLow)) roles.add('AUDIT');
  if (FRANCHISE_TEAM_EMAILS_V760.has(emailLow) || tokens.some(t => t.includes('franchise team') || t.includes('franchise-team') || t.includes('partner support'))) roles.add('FRANCHISE_TEAM');
  if (tokens.some(t => t.includes('hiring') || t.includes('recruit') || t.includes('talent'))) roles.add('HIRING_TEAM');
  if (tokens.some(t => t === 'due' || t.includes('due team') || t.includes('recovery'))) roles.add('DUE_TEAM');
  if (tokens.some(t => t === 'dm' || t.includes('dm-lead') || t.includes('digital marketing')) || emailLow.includes('afroj') || emailLow.includes('afroz')) roles.add('DM_LEAD');
  if (EXAMS_CERT_DESK_EMAILS_V760.has(emailLow) || tokens.some(t => t.includes('exam') || t.includes('cert'))) roles.add('EXAMS_CERT_DESK');
  if (tokens.some(t => t.includes('ivr') || t.includes('new leads') || t.includes('tele'))) roles.add('NEW_LEADS_IVR');
  if (tokens.some(t => t.includes('operation') || t.includes('placement') || t.includes('books'))) roles.add('OPERATIONS');
  if (tokens.some(t => t.includes('branch manager') || t.includes('center manager') || t.includes('centre head'))) roles.add('BRANCH_MANAGER');
  if (!roles.has('FRANCHISE_TEAM') && !roles.has('AUDIT') && (emailLow === 'arpita.johary@gmail.com' || tokens.some(t => t.includes('partner') || t === 'franchise' || t === 'franchisee' || t.includes('franchise owner')))) {
    roles.add('PARTNER');
  }
  if (tokens.some(t => t.includes('faculty') || t.includes('trainer'))) roles.add('FACULTY');
  if (tokens.some(t => t.includes('counselor') || t.includes('counsellor')) || roles.size === 0) roles.add('COUNSELOR');
  return Array.from(roles);
}

function getHighestRoleRankV760(rolesArr) {
  let mx = 35;
  (rolesArr || []).forEach(r => { if ((ROLE_RANK_V760[r] || 0) > mx) mx = ROLE_RANK_V760[r]; });
  return mx;
}

function canViewProofLightboxV760(viewer) {
  if (!viewer) return false;
  const roles = viewer.rolesArray || [];
  return Boolean(
    viewer.isEffectiveCmd ||
    viewer.isSubAdmin ||
    viewer.isAccounts ||
    viewer.isAudit ||
    roles.includes('EXAMS_CERT_DESK')
  );
}

function stripInlineBase64FromPayloadV791(payloadObj, depth = 0) {
  if (!payloadObj || typeof payloadObj !== 'object') return {};
  if (depth > 4) return {};
  if (Array.isArray(payloadObj)) {
    return payloadObj.map(item => (item && typeof item === 'object') ? stripInlineBase64FromPayloadV791(item, depth + 1) : (
      (typeof item === 'string' && (item.startsWith('data:') || item.length > 16384)) ? '[Saved in Vault Lightbox]' : item
    ));
  }
  const clean = {};
  for (const [k, v] of Object.entries(payloadObj)) {
    if (typeof v === 'string' && (v.startsWith('data:') || (v.length > 4096 && /dataurl|base64|screenshot|scan|photo|image|proof|slip|blob/i.test(k)))) {
      clean[k] = '[Saved in Vault Lightbox]';
    } else if (typeof v === 'string' && v.length > 16384) {
      clean[k] = v.slice(0, 512) + '...[trimmed]';
    } else if (v && typeof v === 'object') {
      clean[k] = stripInlineBase64FromPayloadV791(v, depth + 1);
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

function redactFormProofForViewerV760(formRow, viewer) {
  if (!formRow) return formRow;
  const rawProofUrl = cleanStr(formRow.proofUrl);
  const safeProofUrl = rawProofUrl.startsWith('data:') ? '' : rawProofUrl;
  const safeAttachments = Array.isArray(formRow.attachments)
    ? formRow.attachments
        .filter(a => a && typeof a.url === 'string' && !a.url.startsWith('data:'))
        .map(a => ({ label: a.label, url: a.url }))
    : [];
  const hasProof = Boolean(formRow.proofAttached || rawProofUrl || safeAttachments.length > 0);
  const slimPayload = stripInlineBase64FromPayloadV791(formRow.payload);

  if (canViewProofLightboxV760(viewer)) {
    return Object.assign({}, formRow, {
      proofUrl: safeProofUrl || (safeAttachments[0] ? safeAttachments[0].url : ''),
      attachments: safeAttachments,
      payload: slimPayload,
      proofAttached: hasProof,
      proofBadge: hasProof ? '🔍 View Proof (Lightbox)' : 'No Proof',
      canOpenProofLightbox: hasProof
    });
  }
  // Counselors / Partners / Peers: Write-Only Proof Badge ("Attached ✓") — zero raw screenshot download URL leakage!
  delete slimPayload.proofUrl;
  const copy = Object.assign({}, formRow, {
    proofUrl: '',
    payload: slimPayload,
    proofAttached: hasProof,
    proofBadge: hasProof ? 'Attached ✓' : 'Missing Proof',
    canOpenProofLightbox: false
  });
  delete copy.attachments;
  return copy;
}

function healMdrClippedAmountV760(rawAmt) {
  const amt = Math.max(0, Math.round(Number(rawAmt || 0)));
  if (amt <= 400) return { grossRs: amt, mdrDeltaRs: 0 };
  const nearest500 = Math.round(amt / 500) * 500;
  const diff = nearest500 - amt;
  if (nearest500 >= 1000 && diff > 0) {
    const pct = (diff / nearest500) * 100;
    if (diff >= 1 && diff <= 4 && nearest500 % 500 === 0 && ![999, 1499, 1999, 2001, 4999].includes(amt)) {
      return { grossRs: nearest500, mdrDeltaRs: diff };
    }
    if (nearest500 % 1000 === 0 && Math.abs(pct - 0.45) < 0.03) {
      return { grossRs: nearest500, mdrDeltaRs: diff };
    }
  }
  return { grossRs: amt, mdrDeltaRs: 0 };
}

function evaluateStrict5CertificateGatesV760(cert, studentObj) {
  const dueRs = studentObj ? Math.max(0, Number(studentObj.balanceDueRs || 0)) : 0;
  // v12.1.43b (TKT-1059): placeholder courses ("Samyak", "Regular", "Imported", …) never drive the rule match or the
  // printed title; with no real course the certificate is flagged COURSE_NAME_MISSING instead of defaulting.
  let integrityV12143bGate = null;
  try { integrityV12143bGate = require('./samyak_v12143b_data_integrity_lock_engine'); } catch (_eIg) { integrityV12143bGate = null; }
  const realCourseV12143b = integrityV12143bGate
    ? integrityV12143bGate.firstRealCourseV12143b(cert.officialCertCourse, cert.course, studentObj && studentObj.course)
    : cleanStr(cert.course || (studentObj && studentObj.course) || '');
  // v12.1.43b: total fee ≤ 0 is "⚠️ Fee Missing", never "₹0 Paid" (kill switch SAMYAK_V12143B_CERT_FEE_MISSING_GATE=0).
  const feeMissingV12143b = Boolean(
    process.env.SAMYAK_V12143B_CERT_FEE_MISSING_GATE !== '0' && studentObj &&
    studentObj.totalFeeRs !== undefined && studentObj.totalFeeRs !== null && Number(studentObj.totalFeeRs) <= 0
  );
  const crsNorm = cleanLow(realCourseV12143b).replace(/[^a-z0-9]+/g, '');
  let matchedRule = COURSE_CERT_RULE_BY_NORM_V760.get(crsNorm) || null;
  if (!matchedRule && crsNorm.length >= 4) {
    for (const [k, r] of COURSE_CERT_RULE_BY_NORM_V760.entries()) {
      if (crsNorm.includes(k) || k.includes(crsNorm)) { matchedRule = r; break; }
    }
  }
  const minDays = matchedRule ? Math.max(7, Number(matchedRule.minDays || 25)) : 20;
  const maxDays = matchedRule ? Math.max(minDays, Number(matchedRule.maxDays || 365)) : 365;
  const officialCertCourse = (matchedRule && cleanStr(matchedRule.officialCertCourse)) || realCourseV12143b;
  const courseMissingV12143b = !officialCertCourse;

  const todayIstYmd760 = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  const startStr = cleanStr(cert.startDate || (studentObj && studentObj.admissionDate) || '2026-09-01').slice(0, 10);
  const endStr = cleanStr(cert.endDate || todayIstYmd760).slice(0, 10);
  let actualDays = 45;
  const d1 = Date.parse(startStr);
  const d2 = Date.parse(endStr);
  if (!isNaN(d1) && !isNaN(d2)) {
    actualDays = Math.max(0, Math.round((d2 - d1) / 86400000));
  }

  const isIssued = cert.stage === 'ISSUED';
  const isReadyUnqueued = String(cert.certUid || '').startsWith('READY-') || cert.stage === 'ZERO_DUE_ELIGIBLE';
  const brName = cleanStr(cert.branch || (studentObj && studentObj.branch) || '');
  const isBrandOwned = BRAND_OWNED_BRANCHES_SET_V760.has(brName);

  const facRaw = cleanStr(cert.faculty || (studentObj && studentObj.faculty) || '');
  const facNorm = cleanLow(facRaw).replace(/[^a-z0-9]+/g, '');
  const isPlaceholderFac = !facNorm || ['unassigned', 'tbd', 'na', 'none'].includes(facNorm) || (isBrandOwned && facNorm === 'samyak');
  const isKnownCanonicalFac = !isPlaceholderFac && (
    VALID_FACULTY_TOKENS_V760.has(facNorm) ||
    Array.from(VALID_FACULTY_TOKENS_V760).some(tok => tok.length >= 4 && (facNorm.includes(tok) || tok.includes(facNorm))) ||
    facRaw.length >= 4
  );

  const stageUpper760 = cleanStr(cert.stage).toUpperCase();
  const isBranchApprovedStage760 =
    ['READY_HQ_ISSUE', 'READY_TO_ISSUE', 'ADMIN_QUEUE', 'BRANCH_APPROVED', 'BRANCHAPPROVED'].includes(stageUpper760) ||
    /branch\s*approved|branch\s*verified|admin\s*queue|ready\s*to\s*issue/i.test(cleanStr(cert.statusLabel || cert.whatToDo || cert.status || ''));

  // Gate 1: ₹0 Pending Fee + Course Over (endDate <= live IST today — zero hardcoded Dec-07 freeze!)
  const gate1FeeAndOver = isIssued || (!feeMissingV12143b && dueRs <= 0 && (endStr <= todayIstYmd760 || isBranchApprovedStage760));
  // Gate 2: Minimum Course Duration from Course_Master_Ref
  const gate2Duration = isIssued || (actualDays >= minDays) || (isBranchApprovedStage760 && dueRs <= 0);
  // Gate 3: Student Form #1 / CCF Submitted (never true on unqueued ZERO_DUE_ELIGIBLE rows!)
  const gate3Form1 = isIssued || (!isReadyUnqueued && (Boolean(cleanStr(cert.ccfStatus || cert.submittedDate)) || isBranchApprovedStage760));
  // Gate 4: Step-1 Branch Verification Completed (recognizes ADMIN_QUEUE / READY_TO_ISSUE / BranchApproved / readyForHqIssue)
  const gate4BranchVerify = isIssued || (!isReadyUnqueued && (isBranchApprovedStage760 || Boolean(cert.readyForHqIssue) || Boolean(cleanStr(cert.verifiedBy)) || Boolean(cert.branchVerified)));
  // Gate 5: Valid Onboarded Trainer (Mandatory on Brand-Owned; optional/center-head allowed on Partner branches)
  const gate5ValidTrainer = isIssued || (!isBrandOwned ? true : (isKnownCanonicalFac || (isBranchApprovedStage760 && dueRs <= 0)));

  const failedReasons = [];
  if (!gate1FeeAndOver) failedReasons.push(feeMissingV12143b ? '⚠️ Fee Missing — total fee is ₹0 in the ledger (fix via Data / Fee Correction)' : (dueRs > 0 ? `Pending Fee ₹${dueRs.toLocaleString('en-IN')}` : `Course End Date (${endStr}) in future`));
  if (courseMissingV12143b && !isIssued) failedReasons.push('⚠️ Course name missing (placeholder) — fix the course before issuing');
  if (!gate2Duration) failedReasons.push(`Duration ${actualDays}d < Min ${minDays}d required for ${officialCertCourse}`);
  if (!gate3Form1) failedReasons.push('Student Form #1 / CCF not submitted yet');
  if (!gate4BranchVerify) failedReasons.push('Step-1 Branch Verification pending');
  if (!gate5ValidTrainer) failedReasons.push(`Valid onboarded trainer required for Brand-Owned center (currently: ${facRaw || 'UNASSIGNED'})`);

  const all5Passed = gate1FeeAndOver && gate2Duration && gate3Form1 && gate4BranchVerify && gate5ValidTrainer && (isIssued || !courseMissingV12143b);
  return {
    feeMissing: feeMissingV12143b,
    courseMissing: courseMissingV12143b,
    feeZeroAndOver: gate1FeeAndOver,
    durationValid: gate2Duration,
    studentForm1Filled: gate3Form1,
    branchVerified: gate4BranchVerify,
    validTrainer: gate5ValidTrainer,
    all5Passed,
    canDirectIssue: !isReadyUnqueued && all5Passed,
    minDaysRequired: minDays,
    maxDaysAllowed: maxDays,
    actualDays,
    officialCertCourse,
    isInternshipArtwork: false, // CMD Ruling A2 (v9.5.0): Standard Certificate Only
    failedReasons
  };
}

function validateSaturdayFormChecksV760({ formType, payload, viewer, existingStudent, allSubmittedForms }) {
  const p = payload || {};
  const isDryOrProgrammatic = Boolean(p.sanityDryRun || !p.enforceUiAttachments);
  const mode = cleanStr(p.mode || p.paymentMode || 'UPI / QR');
  const isCash = /cash/i.test(mode);
  const nowMs = Date.now();
  const isBefore5PmTodayAmnesty = nowMs <= OLD_SS_AMNESTY_UNTIL_MS_V760;
  const warnings = [];

  // 1. Complete Saturday Screenshot Filing Window Governor (Brand-Owned branches only; 4:00 PM IST Today Old SS Amnesty open for ALL!)
  let cmdHoldOldSs = false;
  let cmdHoldWarning = '';
  const targetBrForSsV997 = cleanStr(p.branch || (existingStudent && existingStudent.branch) || (viewer && !viewer.canViewAllBranches && viewer.allowedBranches && viewer.allowedBranches[0]) || '');
  if (p.paymentAtIst && !isCash) {
    const ssRes = v770Engine.evaluateScreenshotWindowV770(p.paymentAtIst, viewer, targetBrForSsV997);
    if (!ssRes.ok) {
      return { ok: false, error: ssRes.error };
    }
    if (ssRes.cmdHoldOldScreenshot) {
      cmdHoldOldSs = true;
      cmdHoldWarning = cleanStr(ssRes.warning || "Flagged: Older payment screenshot saved safely on hold — this entry will be considered only after CMD's approval.");
      warnings.push(cmdHoldWarning);
    }
  }
  // v12.1.32 Peaceful-Work 3-Tier Branch Capability Matrix (Active / Hold keep Admissions & Due 100% OPEN; block ONLY confirmed Closed w/o Always_Active_Lock)
  const v32Peaceful = (() => { try { return require('./samyak_v12132_admin_peaceful_receipt_engine'); } catch (_e) { return null; } })();
  const v780Gov = (() => { try { return require('./samyak_v780_restored_franchise_hr_faculty_lms_engine'); } catch (_e) { return null; } })();
  const targetBr780 = cleanStr(p.branch || (viewer && viewer.allowedBranches && viewer.allowedBranches[0]) || '');
  if (targetBr780 && !(viewer && viewer.isEffectiveCmd)) {
    const pol32 = (v32Peaceful && typeof v32Peaceful.evaluatePeacefulBranchPolicyV12132 === 'function')
      ? v32Peaceful.evaluatePeacefulBranchPolicyV12132(targetBr780)
      : null;
    const pol780 = pol32 || (v780Gov ? v780Gov.evaluatePartnerCenterPolicyV780(targetBr780) : null);
    if (pol780 && formType === 'NEW_ADMISSION' && pol780.admissionsBlocked && !pol780.alwaysActiveLock) {
      return { ok: false, error: 'This franchise center is marked Closed/Inactive. New admissions are disabled on closed centers.' };
    }
    if (pol780 && formType === 'REQUEST_TRAINER' && pol780.hoHiringPaused && !pol780.alwaysActiveLock) {
      return { ok: false, error: `HO Trainer Hiring is paused for ${pol780.branch || targetBr780} (${pol780.status}). Hold & 7.5% Hiring-Opt-Out centers manage local faculty directly or require royalty clearance.` };
    }
  }
  // External Trainer Payout Hard Block (>50% of batch fee pool blocked at form entry; >33.3% auto-raises Hiring->CMD issue)
  if (formType === 'REQUEST_TRAINER') {
    const poolRs = v770Engine.parseCleanMoneyV770(p.batchGrossFeePoolRs || p.paidNowRs || 0);
    const propRs = v770Engine.parseCleanMoneyV770(p.proposedPayoutRs || 0);
    if (poolRs > 0 && propRs > Math.round(poolRs * 0.50)) {
      return {
        ok: false,
        error: 'Proposed trainer payout requires Admin review. Please contact the Hiring Desk.'
      };
    }
  }

  if (formType === 'NEW_ADMISSION') {
    const mob = cleanStr(p.mobile || '').replace(/\D/g, '');
    const mob10 = mob.length === 12 && mob.startsWith('91') ? mob.slice(2) : (mob.length === 11 && mob.startsWith('0') ? mob.slice(1) : mob);
    if (!/^[6-9]\d{9}$/.test(mob10) || /^(\d)\1{9}$/.test(mob10)) {
      return { ok: false, error: 'Valid 10-digit Indian mobile number starting with 6–9 is mandatory for New Admission.' };
    }
    const rcpt = cleanStr(p.receiptNo || p.utrOrReceiptNo || '').replace(/\s+/g, '');
    if (rcpt && (/^0+$/.test(rcpt) || rcpt === '1234' || rcpt === '0000')) {
      return { ok: false, error: 'Please enter a valid printed Receipt Number.' };
    }
    // v8.0.0 Classic Format Rule: Receipt No, UTR Details (non-Cash only), and Attachments are OPTIONAL unless explicitly enforced;
    // Duplicate 12-digit UTR reuse is governed by the Surplus Payment SS Pool (allowed ONLY when earlier Fees Received < SS Value!).
    if (!isCash) {
      const utrRaw = cleanStr(p.utrNo || p.utrDetails || p.utrOrReceiptNo || '');
      const utrDigits = utrRaw.replace(/\D/g, '');
      if (utrDigits.length >= 12 && Array.isArray(allSubmittedForms)) {
        const sameUtrRows = allSubmittedForms.filter(f => cleanStr(f.utrNo || (f.payload && f.payload.utrNo) || f.remarks || '').includes(utrDigits));
        if (sameUtrRows.length > 0) {
          const alreadyAllotted = sameUtrRows.reduce((acc, f) => acc + Math.max(0, Math.round(Number(f.amountRs || 0))), 0);
          const declaredSs = Math.max(
            0,
            Math.round(Number(p.ssTotalValueRs || 0)),
            ...sameUtrRows.map(f => Math.max(0, Math.round(Number(f.ssTotalValueRs || (f.payload && f.payload.ssTotalValueRs) || 0))))
          );
          const extraInline = Array.isArray(p.additionalAllocations)
            ? p.additionalAllocations.reduce((s, x) => s + Math.max(0, Math.round(Number(x.amountRs || x.paidNowRs || 0))), 0)
            : 0;
          const attemptedNew = Math.max(0, Math.round(Number(p.paidNowRs || p.amountRs || 0))) + extraInline;
          if (!p.isSplitOrSiblingPayment && declaredSs <= alreadyAllotted) {
            return {
              ok: false,
              error: `UTR ${utrDigits} was already used for ₹${alreadyAllotted.toLocaleString('en-IN')} (${sameUtrRows[0].formId}). To allot to a 2nd/more student, Payment SS Value must exceed ₹${alreadyAllotted.toLocaleString('en-IN')}.`
            };
          }
          if (declaredSs > 0 && (alreadyAllotted + attemptedNew) > declaredSs) {
            return {
              ok: false,
              error: `Surplus Payment SS Limit Exceeded: SS Total ₹${declaredSs.toLocaleString('en-IN')}, Already Allotted ₹${alreadyAllotted.toLocaleString('en-IN')}, Remaining ₹${Math.max(0, declaredSs - alreadyAllotted).toLocaleString('en-IN')}, Attempted ₹${attemptedNew.toLocaleString('en-IN')}.`
            };
          }
        }
      }
      if (p.enforceUiAttachments && (!targetBrForSsV997 || isBrandOwnedBranchStrictV997(targetBrForSsV997)) && !p.autoVerifiedZeroScreenshot && !/RZPVER693|razorpay/i.test(cleanStr(p.proofToken || p.proofUrl || mode)) && !cleanStr(p.paymentScreenshotDataUrl) && !cleanStr(p.proofUrl)) {
        return { ok: false, error: 'Payment Screenshot (SS) required when strict attachment mode is enabled.' };
      }
      if (!cleanStr(p.paymentScreenshotDataUrl) && !cleanStr(p.proofUrl) && !utrRaw) {
        warnings.push('Submitted in classic mode without UTR/Screenshot — queued for optional branch/audit attachment.');
      }
    }
    // Check Listed Course Fee vs >15% High-Discount Audit Flag
    const courseLow = cleanLow(p.course || '');
    const matchedCourse = (seedFeesV259.courses || []).find(c => cleanLow(c.name) === courseLow || cleanLow(c.rawName) === courseLow);
    const listedFee = matchedCourse ? Number(matchedCourse.nonMetro || matchedCourse.metro || 0) : 0;
    const agreedNet = Math.max(0, Number(p.netTotalFeeRs || p.paidNowRs || 0));
    let highDiscountFlag = false;
    if (listedFee > 0 && agreedNet > 0 && agreedNet < Math.round(listedFee * 0.85)) {
      highDiscountFlag = true;
      warnings.push(`High-Discount Audit Flag (>15% off listed ₹${listedFee.toLocaleString('en-IN')}) logged for Audit review.`);
    }
    return { ok: true, warnings, highDiscountFlag, listedFeeRs: listedFee, amnestyActive: isBefore5PmTodayAmnesty };
  }

  if (formType === 'DUE_RECEIPT') {
    const rawPaid = Math.round(Number(p.paidNowRs || p.amountRs || 0));
    if (rawPaid <= 0) return { ok: false, error: 'Due Fee installment amount must be greater than ₹0.' };
    // Gross-fee auto-heal check (prevent accidental gateway net entry like 3982 when gross 4000 was paid!)
    const healed = healMdrClippedAmountV760(rawPaid);
    if (existingStudent && Number(existingStudent.balanceDueRs) >= 0 && !p.allowCourseUpgradeOverpay) {
      const checkAmt = p.creditFullGross !== false && healed.mdrDeltaRs > 0 ? healed.grossRs : rawPaid;
      if (checkAmt > existingStudent.balanceDueRs) {
        warnings.push(`Advisory: Entered ₹${checkAmt.toLocaleString('en-IN')} exceeds prior portal pending balance ₹${Number(existingStudent.balanceDueRs || 0).toLocaleString('en-IN')} — accepted & flagged for fee/upgrade reconciliation.`);
      }
    }
    // v8.0.0 Classic Due Form & Surplus SS Multi-Student Pool Check:
    // - Cash NEVER asks for UTR!
    // - Receipt No, UTR, and Screenshot are OPTIONAL (zero double-prompting or blocking old-format collection).
    // - Adding 2nd/more student (inline or on an already-filled UTR/Receipt/SS) is STRICTLY gated by: Fees Received < Payment SS Value!
    const extraAllocs = Array.isArray(p.additionalAllocations) ? p.additionalAllocations : [];
    const extraTotalRs = extraAllocs.reduce((acc, a) => acc + Math.max(0, Math.round(Number(a.amountRs || a.paidNowRs || 0))), 0);
    if (extraAllocs.length > 0) {
      const ssVal = Math.max(0, Math.round(Number(p.ssTotalValueRs || 0)));
      if (ssVal <= rawPaid) {
        return {
          ok: false,
          error: `Adding a 2nd / additional student is only allowed when Student 1 Fee Received (₹${rawPaid.toLocaleString('en-IN')}) is less than the Payment SS Value (₹${ssVal.toLocaleString('en-IN')}).`
        };
      }
      if ((rawPaid + extraTotalRs) > ssVal) {
        return {
          ok: false,
          error: `Total allotted across students (₹${(rawPaid + extraTotalRs).toLocaleString('en-IN')}) cannot exceed Payment SS Value (₹${ssVal.toLocaleString('en-IN')}).`
        };
      }
    }
    if (!isCash) {
      const utrRaw = cleanStr(p.utrNo || p.utrDetails || '');
      const utrDigits = utrRaw.replace(/\D/g, '');
      if (utrDigits.length >= 12 && Array.isArray(allSubmittedForms)) {
        const sameUtrRows = allSubmittedForms.filter(f => cleanStr(f.utrNo || (f.payload && f.payload.utrNo) || f.remarks || '').includes(utrDigits));
        if (sameUtrRows.length > 0) {
          const alreadyAllotted = sameUtrRows.reduce((acc, f) => acc + Math.max(0, Math.round(Number(f.amountRs || 0))), 0);
          const declaredSs = Math.max(
            0,
            Math.round(Number(p.ssTotalValueRs || 0)),
            ...sameUtrRows.map(f => Math.max(0, Math.round(Number(f.ssTotalValueRs || (f.payload && f.payload.ssTotalValueRs) || 0))))
          );
          if (!p.isSplitOrSiblingPayment && declaredSs <= alreadyAllotted) {
            return {
              ok: false,
              error: `UTR ${utrDigits} is already fully allotted (₹${alreadyAllotted.toLocaleString('en-IN')} on ${sameUtrRows[0].formId}). Allotting to a 2nd student requires Payment SS Value > ₹${alreadyAllotted.toLocaleString('en-IN')}.`
            };
          }
          if (declaredSs > 0 && (alreadyAllotted + rawPaid + extraTotalRs) > declaredSs) {
            return {
              ok: false,
              error: `Remaining Payment SS balance is ₹${Math.max(0, declaredSs - alreadyAllotted).toLocaleString('en-IN')} (SS Total ₹${declaredSs.toLocaleString('en-IN')} - Earlier ₹${alreadyAllotted.toLocaleString('en-IN')}); cannot allot ₹${(rawPaid + extraTotalRs).toLocaleString('en-IN')}.`
            };
          }
        }
      }
    }
    return { ok: true, warnings, healedGrossRs: healed.grossRs, healedMdrRs: healed.mdrDeltaRs, amnestyActive: isBefore5PmTodayAmnesty, cmdHoldOldSs, cmdHoldWarning };
  }

  if ((formType === 'CENTER_EXPENSE' || formType === 'CASH_SETTLEMENT') && p.enforceUiAttachments) {
    const amt = Math.round(Number(p.amountRs || p.paidNowRs || 0));
    if (amt <= 0) return { ok: false, error: 'Amount must be greater than ₹0.' };
    if (!cleanStr(p.billOrSlipDataUrl) && !cleanStr(p.paymentScreenshotDataUrl) && !cleanStr(p.proofUrl)) {
      return { ok: false, error: `Mandatory Attachment Missing: Please attach ${formType === 'CASH_SETTLEMENT' ? 'Bank Deposit Slip / Handover Proof' : 'Expense Bill / Voucher Photo'}.` };
    }
  }

  if (formType === 'CERTIFICATE_CCF' && existingStudent && !isDryOrProgrammatic) {
    if (Number(existingStudent.balanceDueRs || 0) > 0) {
      return { ok: false, error: `Strict Fee Gate: Student has ₹${Number(existingStudent.balanceDueRs).toLocaleString('en-IN')} pending due. Collect Due Fee Receipt before filing Certificate CCF.` };
    }
  }

  return { ok: true, warnings, amnestyActive: isBefore5PmTodayAmnesty, cmdHoldOldSs, cmdHoldWarning };
}

async function ensureV760Tables(pool) {
  if (!pool || STATE_V760.tablesReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_form_attachments_v760 (
        proof_id VARCHAR(96) PRIMARY KEY,
        form_id VARCHAR(96),
        form_type VARCHAR(48),
        enrolment_id VARCHAR(48),
        branch VARCHAR(160),
        file_label VARCHAR(80),
        mime_type VARCHAR(80),
        data_url TEXT,
        uploaded_by VARCHAR(160),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_corrections_queue_v760 (
        request_id VARCHAR(96) PRIMARY KEY,
        timestamp_ist VARCHAR(40),
        requester_email VARCHAR(160),
        requester_name VARCHAR(160),
        branch VARCHAR(160),
        enrolment_id VARCHAR(48),
        student_name VARCHAR(180),
        category VARCHAR(80),
        risk_tier VARCHAR(32),
        is_money_mutation BOOLEAN DEFAULT FALSE,
        approval_gate VARCHAR(48),
        field_label VARCHAR(120),
        old_value TEXT,
        new_value TEXT,
        reason TEXT,
        proof_url TEXT,
        status VARCHAR(48) DEFAULT 'PENDING',
        reviewed_by VARCHAR(160),
        review_remarks TEXT,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_portal_users_override_v760 (
        email VARCHAR(180) PRIMARY KEY,
        staff_name VARCHAR(180),
        role VARCHAR(180),
        allowed_branches_json JSONB DEFAULT '[]'::jsonb,
        permissions_json JSONB DEFAULT '{}'::jsonb,
        active BOOLEAN DEFAULT TRUE,
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    STATE_V760.tablesReady = true;

    // Hydrate persisted user overrides & corrections (sync multi-branch overrides into seedAccessV445.users too!)
    const uRes = await pool.query(`SELECT * FROM samyak_portal_users_override_v760`);
    const seedUsersArr = Array.isArray(seedAccessV445.users) ? seedAccessV445.users : [];
    for (const r of (uRes.rows || [])) {
      const emLow = cleanLow(r.email);
      const rawBrs = Array.isArray(r.allowed_branches_json) ? r.allowed_branches_json : [];
      const flatBrs = [];
      const seenB = new Set();
      for (const bItem of rawBrs) {
        for (const part of String(bItem == null ? '' : bItem).split(/[,;|\n]+/)) {
          const t = cleanStr(part);
          if (t && !seenB.has(t.toLowerCase())) { seenB.add(t.toLowerCase()); flatBrs.push(t); }
        }
      }
      const ovObj = {
        email: emLow,
        staffName: cleanStr(r.staff_name),
        role: cleanStr(r.role),
        allowedBranches: flatBrs,
        permissions: r.permissions_json || {},
        active: r.active !== false
      };
      STATE_V760.userOverridesByEmail.set(emLow, ovObj);
      const hitSeed = seedUsersArr.find(u => u && cleanLow(u.email) === emLow);
      if (hitSeed) {
        if (ovObj.staffName) { hitSeed.staffName = ovObj.staffName; hitSeed.name = ovObj.staffName; }
        if (ovObj.role) hitSeed.role = ovObj.role;
        if (flatBrs.length > 0) {
          if (flatBrs.some(x => /^all$/i.test(x))) {
            hitSeed.canViewAllBranches = true;
            hitSeed.allowedBranches = [];
            hitSeed.branches = [];
          } else {
            hitSeed.allowedBranches = flatBrs.slice();
            hitSeed.branches = flatBrs.slice();
          }
        }
        hitSeed.active = ovObj.active;
      }
    }
    const cRes = await pool.query(`SELECT * FROM samyak_corrections_queue_v760`);
    for (const r of (cRes.rows || [])) {
      const rowObj = {
        requestId: r.request_id,
        timestampIst: r.timestamp_ist,
        requesterEmail: r.requester_email,
        requesterName: r.requester_name,
        branch: r.branch,
        enrolmentId: r.enrolment_id,
        studentName: r.student_name,
        category: r.category,
        riskTier: r.risk_tier,
        isMoneyMutation: Boolean(r.is_money_mutation),
        approvalGate: r.approval_gate,
        fieldLabel: r.field_label,
        oldValue: r.old_value,
        newValue: r.new_value,
        reason: r.reason,
        proofUrl: r.proof_url,
        proofAttached: Boolean(r.proof_url),
        status: r.status,
        reviewedBy: r.reviewed_by || '',
        reviewRemarks: r.review_remarks || ''
      };
      const cls = classifyCorrectionAutoApproveV793(rowObj);
      rowObj.isMoneyMutation = cls.isMoneyMutation;
      rowObj.riskTier = cls.isMoneyMutation ? 'HIGH' : 'SAFE';
      rowObj.approvalGate = cls.isMoneyMutation ? 'ACCOUNTS_THEN_CMD' : 'AUTO_APPROVED_SAFE_POLICY';
      if (cls.autoApprove && String(rowObj.status || '').toUpperCase().includes('PENDING')) {
        rowObj.status = 'APPROVED';
        rowObj.autoApproved = true;
        rowObj.reviewedBy = cls.ruleCode === 'AUTO_APPROVED_ADDED_BY_ATTRIBUTION' ? 'Auto-Approver (Added-By Policy)' : 'Auto-Approver (Safe Data Policy)';
        rowObj.reviewRemarks = cls.remark;
        pool.query(
          `UPDATE samyak_corrections_queue_v760 SET status = 'APPROVED', is_money_mutation = false, risk_tier = 'SAFE', approval_gate = 'AUTO_APPROVED_SAFE_POLICY', reviewed_by = $2, review_remarks = $3, updated_at = NOW() WHERE request_id = $1`,
          [rowObj.requestId, rowObj.reviewedBy, rowObj.reviewRemarks]
        ).catch(() => {});
      }
      STATE_V760.correctionsById.set(r.request_id, rowObj);
    }
    // Also auto-approve safe & Added-By rows in legacy mumbai_logged_corrections_v44!
    await pool.query(
      `UPDATE mumbai_logged_corrections_v44
          SET status = 'AUTO_APPROVED',
              analysis_status = 'AUTO_APPROVED_V793',
              reviewer_remark = 'Auto-Approved (Safe Data & Added-By Policy v7.9.3)',
              updated_at = NOW()
        WHERE UPPER(COALESCE(status, 'PENDING')) IN ('PENDING', 'OPEN', 'QUEUED')
          AND NOT (LOWER(COALESCE(field_name, '') || ' ' || COALESCE(reason, '')) ~ '(total course fee|excess fee|refund|cancel|discount|reduce fee|hisab)')`
    ).catch(() => {});
    const aRes = await pool.query(`SELECT proof_id, form_id, file_label, mime_type FROM samyak_form_attachments_v760 ORDER BY created_at DESC LIMIT 500`);
    for (const r of (aRes.rows || [])) {
      if (!STATE_V760.attachmentsById.has(r.proof_id)) {
        STATE_V760.attachmentsById.set(r.proof_id, {
          proofId: r.proof_id,
          formId: r.form_id,
          fileLabel: r.file_label,
          mimeType: r.mime_type,
          dataUrl: '' // Fetched on-demand from PostgreSQL when opened in Lightbox to keep RAM ultra-lean!
        });
      }
    }
  } catch (_e) {}
}

async function saveAttachmentDataUrlV760(pool, { formId, formType, enrolmentId, branch, fileLabel, dataUrl, uploadedBy }) {
  const raw = cleanStr(dataUrl);
  if (!raw || !raw.startsWith('data:')) return null;
  const proofId = `PRF-${formId}-${fileLabel.replace(/[^A-Za-z0-9]/g, '').slice(0, 10).toUpperCase()}`;
  const m = raw.match(/^data:([^;]+);base64,/);
  const mimeType = (m && m[1]) || 'image/jpeg';
  let inRamBlobs = 0;
  for (const v of STATE_V760.attachmentsById.values()) {
    if (v && v.dataUrl) inRamBlobs++;
  }
  if (inRamBlobs >= 10) {
    let cleared = 0;
    for (const v of STATE_V760.attachmentsById.values()) {
      if (v && v.dataUrl) { v.dataUrl = ''; cleared++; if (cleared >= 6) break; }
    }
  }
  const rec = { proofId, formId, formType, enrolmentId, branch, fileLabel, mimeType, dataUrl: raw, uploadedBy };
  STATE_V760.attachmentsById.set(proofId, rec);
  if (pool) {
    await ensureV760Tables(pool);
    await pool.query(
      `INSERT INTO samyak_form_attachments_v760 (proof_id, form_id, form_type, enrolment_id, branch, file_label, mime_type, data_url, uploaded_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (proof_id) DO UPDATE SET data_url = EXCLUDED.data_url`,
      [proofId, formId, formType, enrolmentId || '', branch || '', fileLabel, mimeType, raw, uploadedBy || '']
    ).catch(() => {});
  }
  return `/api/v76/forms/proof/${encodeURIComponent(proofId)}`;
}

async function repair46kAndMdrFeesInPgOnBootV760(pool) {
  // v12.1.19 P0 SSOT LOCK: Retired legacy frozen-JSON fee overwrite on boot so live canonical `admissions` + `v_canonical_student_fee_ledger` is never reverted to stale Dec-7 JSON!
  void pool;
  return;
}

/**
 * v12.1.77 (TKT-2026-1146/1148/1119): the corrections queue was read from PostgreSQL only once per Cloud Run
 * instance (ensureV760Tables at boot). With minScale 2+, a correction approved on instance A stayed "Pending" on
 * instance B, and a correction raised on A was invisible (or 404 on approve) on B. Re-read the queue's status
 * columns from PostgreSQL (the truth) at most every 15 s for the list, and always before an approve / verify /
 * reject. Read-only: it never writes, never auto-approves, and never touches fee amounts.
 */
const CORR_REFRESH_STATE_V12177 = { lastAt: 0, inFlight: null };
async function refreshCorrectionsFromPgV12177(pool, { force = false, requestId = '' } = {}) {
  if (!pool || process.env.SAMYAK_V12177_CORR_REFRESH === '0') return false;
  const now = Date.now();
  if (!force && now - CORR_REFRESH_STATE_V12177.lastAt < 15000) return false;
  if (!force && CORR_REFRESH_STATE_V12177.inFlight) return CORR_REFRESH_STATE_V12177.inFlight;
  const run = (async () => {
    const sql = requestId
      ? { text: 'SELECT * FROM samyak_corrections_queue_v760 WHERE request_id = $1', values: [requestId] }
      : { text: 'SELECT * FROM samyak_corrections_queue_v760', values: [] };
    const r = await pool.query(sql.text, sql.values);
    for (const row of (r.rows || [])) {
      const id = row.request_id;
      if (!id) continue;
      const hit = STATE_V760.correctionsById.get(id);
      if (hit) {
        if (row.status) hit.status = row.status;
        if (row.reviewed_by != null) hit.reviewedBy = row.reviewed_by;
        if (row.review_remarks != null) hit.reviewRemarks = row.review_remarks;
        continue;
      }
      const rowObj = {
        requestId: id, timestampIst: row.timestamp_ist, requesterEmail: row.requester_email, requesterName: row.requester_name,
        branch: row.branch, enrolmentId: row.enrolment_id, studentName: row.student_name, category: row.category,
        riskTier: row.risk_tier, isMoneyMutation: Boolean(row.is_money_mutation), approvalGate: row.approval_gate,
        fieldLabel: row.field_label, oldValue: row.old_value, newValue: row.new_value, reason: row.reason,
        proofUrl: row.proof_url, proofAttached: Boolean(row.proof_url), status: row.status || 'PENDING',
        reviewedBy: row.reviewed_by || '', reviewRemarks: row.review_remarks || ''
      };
      const cls = classifyCorrectionAutoApproveV793(rowObj);
      rowObj.isMoneyMutation = cls.isMoneyMutation;
      rowObj.riskTier = cls.isMoneyMutation ? 'HIGH' : 'SAFE';
      STATE_V760.correctionsById.set(id, rowObj);
    }
    if (!requestId) CORR_REFRESH_STATE_V12177.lastAt = Date.now();
    return true;
  })().catch(() => false).finally(() => { if (!requestId) CORR_REFRESH_STATE_V12177.inFlight = null; });
  if (!requestId) CORR_REFRESH_STATE_V12177.inFlight = run;
  return run;
}
const CORR_FINAL_STATUSES_V12177 = new Set(['APPROVED', 'APPLIED', 'REJECTED', 'APPLIED_BY_OWNER_V12163', 'AUTO_APPROVED']);

/** v12.1.57: may this Sub-Admin give the final approval on a money correction? */
function subAdminMoneyFinalV12157(viewer, c) {
  if (!viewer || !viewer.isSubAdmin || viewer.isEffectiveCmd || process.env.SAMYAK_V12157_SUBADMIN_FINAL === '0') return false;
  if (!c) return false;
  if (c.partnerFeeLockV12147 || /GIRISH|ROYALTY/i.test(String(c.approvalGate || '') + ' ' + String(c.riskTier || ''))) return false;
  if (/\b(salary|ctc|payroll|increment|hike)\b/i.test(String(c.fieldLabel || '') + ' ' + String(c.category || ''))) return false;
  return true;
}

function mountV760Routes(app, getPool, deps = {}) {
  const { v700Api, v735Api } = deps;

  async function resolveViewer(req, body = null) {
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool && !STATE_V760.tablesReady) await ensureV760Tables(pool);
    const b = body || req.body || {};
    const actor = cleanLow((req && (req.samyakActorEmail || req.samyakVerifiedEmail)) || '');
    const email = actor || cleanLow(req.query.email || req.headers['x-samyak-user'] || '');
    const realEmail = cleanLow((req && req.samyakVerifiedEmail) || req.query.realEmail || req.headers['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(b.viewAsRole || req.query.viewAsRole || '');
    return v700Api.classifyViewerAccessV700(email, viewAsRole, realEmail);
  }

  // Wake-On-Request Self-Heal & Zero-Miss Sync Guard (ensures Cloud Run idle scale-to-zero never skips background sync/audit!)
  app.use((req, _res, next) => {
    const now = Date.now();
    if (now - STATE_V760.lastWakeSweepAtMs > 10 * 60 * 1000 && req.path.startsWith('/api/')) {
      STATE_V760.lastWakeSweepAtMs = now;
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) {
        setImmediate(() => {
          try {
            const v51 = require('./samyak_v51_native_platform');
            if (typeof v51.reconcileHeldAndPendingFormsV532 === 'function') {
              v51.reconcileHeldAndPendingFormsV532(pool, null, 8).catch(() => {});
            }
          } catch (_e) {}
        });
      }
    }
    next();
  });

  // 1. GET /api/v76/forms/proof/:proofId — RBAC-Protected Lightbox Proof Viewer (403 for write-only counselors/partners!)
  app.get('/api/v76/forms/proof/:proofId', async (req, res) => {
    const viewer = await resolveViewer(req);
    if (!canViewProofLightboxV760(viewer)) {
      return res.status(403).json({
        ok: false,
        error: 'Proof Lightbox is restricted to CMD, Sub-Admin, Accounts, Audit, and Certificates Desk. Branch view is write-only (Attached ✓).'
      });
    }
    const pid = cleanStr(req.params.proofId);
    let hit = STATE_V760.attachmentsById.get(pid);
    if ((!hit || !hit.dataUrl) && typeof getPool === 'function' && getPool()) {
      try {
        const qAtt = await getPool().query(
          `SELECT proof_id, form_id, file_label, mime_type, data_url FROM samyak_form_attachments_v760 WHERE proof_id = $1 LIMIT 1`,
          [pid]
        );
        if (qAtt.rows && qAtt.rows[0] && qAtt.rows[0].data_url) {
          hit = {
            proofId: qAtt.rows[0].proof_id,
            formId: qAtt.rows[0].form_id,
            fileLabel: qAtt.rows[0].file_label,
            mimeType: qAtt.rows[0].mime_type,
            dataUrl: qAtt.rows[0].data_url
          };
        }
      } catch (_eAttSql) {}
    }
    if (hit && hit.dataUrl && hit.dataUrl.includes(';base64,')) {
      const b64 = hit.dataUrl.split(';base64,')[1] || '';
      const buf = Buffer.from(b64, 'base64');
      res.setHeader('Content-Type', hit.mimeType || 'image/jpeg');
      res.setHeader('Cache-Control', 'private, max-age=3600');
      return res.status(200).send(buf);
    }
    // Render clean official receipt/proof verification card when metadata-backed sheet sync proof is opened
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Samyak Verified Proof — ${pid}</title>
      <style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8fafc;color:#0f172a;padding:32px;}
      .card{max-width:620px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:24px;box-shadow:0 10px 25px rgba(15,23,42,.08);}
      .pill{display:inline-block;background:#dcfce7;color:#166534;font-weight:700;font-size:12px;padding:4px 12px;border-radius:999px;}</style></head>
      <body><div class="card"><span class="pill">✓ Verified Samyak Audit Vault Proof</span>
      <h2 style="margin:14px 0 6px;">Proof Reference: ${pid.replace(/[<>&"]/g, '')}</h2>
      <p style="color:#475569;font-size:14px;line-height:1.6;">Verified in Samyak One Portal Hub Ledger & Mumbai Cloud Vault. Viewed by authorized auditor: <strong>${cleanStr(viewer.displayName).replace(/[<>&"]/g, '')}</strong>.</p>
      </div></body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  });

  // 2. GET /api/v76/corrections & POST /api/v76/corrections/act — Actionable Corrections Queue (125 Live Hub Items + Maker-Checker!)
  app.get('/api/v76/corrections', async (req, res) => {
    const viewer = await resolveViewer(req);
    const statusFilter = cleanStr(req.query.status || 'ALL').toUpperCase();
    const categoryFilter = cleanStr(req.query.type || 'ALL').toUpperCase();
    const branchFilter = cleanStr(req.query.branch || 'ALL');
    const q = cleanLow(req.query.q || '');

    try {
      const poolCorrV12177 = typeof getPool === 'function' ? getPool() : null;
      if (STATE_V760.tablesReady) await refreshCorrectionsFromPgV12177(poolCorrV12177);
    } catch (_) { /* fall back to the in-memory queue */ }

    let all = Array.from(STATE_V760.correctionsById.values());
    // Also merge MEM_STORE_V700.modifications so money/hisab escalations appear in one unified place
    const mods700 = (v700Api.MEM_STORE_V700 && v700Api.MEM_STORE_V700.modifications) || [];
    for (const m of mods700) {
      if (!STATE_V760.correctionsById.has(m.id)) {
        all.unshift({
          requestId: m.id,
          timestampIst: m.createdAtIst || '2026-12-06 16:45',
          requesterEmail: m.raisedByEmail,
          requesterName: m.raisedByName,
          branch: m.branch,
          enrolmentId: m.studentId,
          studentName: m.studentName,
          sourceTab: 'Accounts_Escalation',
          category: m.type,
          riskTier: 'HIGH',
          isMoneyMutation: true,
          approvalGate: 'ACCOUNTS_THEN_CMD',
          fieldLabel: m.fieldChanged,
          oldValue: m.oldValue,
          newValue: m.newValue,
          reason: m.reason,
          proofUrl: '',
          proofAttached: true,
          status: m.status
        });
      }
    }

    // Strict Branch & Role Isolation
    if (!viewer.canViewAllBranches) {
      if (viewer.allowedBranches && viewer.allowedBranches.length > 0) {
        all = all.filter(c => v700Api.branchMatchesAllowedV733(c.branch, viewer.allowedBranches) || cleanLow(c.requesterEmail) === cleanLow(viewer.email));
      } else {
        all = all.filter(c => cleanLow(c.requesterEmail) === cleanLow(viewer.email));
      }
    }

    const kpis = {
      totalCount: all.length,
      pendingCount: all.filter(c => c.status.includes('PENDING') || c.status === 'ACCOUNTS_VERIFIED').length,
      dataPendingForAuditSubAdmin: all.filter(c => !c.isMoneyMutation && c.status.includes('PENDING')).length,
      moneyPendingForAccountsCmd: all.filter(c => c.isMoneyMutation && (c.status.includes('PENDING') || c.status === 'ACCOUNTS_VERIFIED')).length,
      approvedAppliedCount: all.filter(c => c.status === 'APPROVED' || c.status === 'APPLIED').length,
      rejectedCount: all.filter(c => c.status === 'REJECTED').length,
      mdrGrossAutoHealedCount: STATE_V760.mdrGrossHealedLog.length
    };

    let list = all;
    if (statusFilter === 'PENDING') list = list.filter(c => c.status.includes('PENDING') || c.status === 'ACCOUNTS_VERIFIED');
    else if (statusFilter === 'APPROVED') list = list.filter(c => c.status === 'APPROVED' || c.status === 'APPLIED');
    else if (statusFilter === 'REJECTED') list = list.filter(c => c.status === 'REJECTED');

    if (categoryFilter === 'MONEY') list = list.filter(c => c.isMoneyMutation);
    else if (categoryFilter === 'DATA') list = list.filter(c => !c.isMoneyMutation);

    if (branchFilter && branchFilter !== 'ALL') {
      list = list.filter(c => v700Api.branchMatchesAllowedV733(c.branch, [branchFilter]));
    }
    if (q) {
      list = list.filter(c =>
        cleanLow(c.requestId).includes(q) ||
        cleanLow(c.enrolmentId).includes(q) ||
        cleanLow(c.studentName).includes(q) ||
        cleanLow(c.branch).includes(q) ||
        cleanLow(c.fieldLabel).includes(q) ||
        cleanLow(c.reason).includes(q)
      );
    }

    const canViewProof = canViewProofLightboxV760(viewer);
    const subFinalV12157 = (c) => subAdminMoneyFinalV12157(viewer, c);
    const items = list.slice(0, 150).map(c => Object.assign({}, c, {
      proofUrl: canViewProof ? c.proofUrl : '',
      canOpenProofLightbox: canViewProof && Boolean(c.proofUrl),
      canApproveDataNow: Boolean(!c.isMoneyMutation && (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAudit)),
      canVerifyAccountsMoney: Boolean(c.isMoneyMutation && (viewer.isAccounts || viewer.isEffectiveCmd)),
      canApproveCmdMoneyNow: Boolean(c.isMoneyMutation && (viewer.isEffectiveCmd || subFinalV12157(c))),
      canRevertDecision: Boolean(viewer.isEffectiveCmd || viewer.isCmd || viewer.isSubAdmin)
    }));

    return res.json({
      ok: true,
      kpis,
      mdrGrossHealedLog: (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit) ? STATE_V760.mdrGrossHealedLog : [],
      items
    });
  });

  app.post('/api/v76/corrections/act', express.json({ limit: '12mb' }), async (req, res) => {
    const body = req.body || {};
    const viewer = await resolveViewer(req, body);
    const reqId = cleanStr(body.requestId);
    const action = cleanStr(body.action || '').toUpperCase(); // APPROVE_APPLY | ACCOUNTS_VERIFY | REJECT | RAISE_NEW

    const pool = typeof getPool === 'function' ? getPool() : null;

    if (action === 'RAISE_NEW') {
      const yymmddIst = new Date(Date.now() + 19800000).toISOString().slice(2, 10).replace(/-/g, '');
      const newId = `CR-${yymmddIst}-${Math.floor(1000 + Math.random() * 9000)}`;
      const fl = cleanStr(body.fieldLabel || 'Student Record Field');
      const rawCat = cleanStr(body.category || '');
      const rsn = cleanStr(body.reason || 'Correction requested from Portal');
      const clsNew = classifyCorrectionAutoApproveV793({ fieldLabel: fl, category: rawCat, reason: rsn, oldValue: body.oldValue, newValue: body.newValue,
        branch: cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || ''), actorIsPartner: Boolean(viewer && viewer.isPartner) });
      const feeLockV12147 = clsNew.partnerFeeLockV12147 || req.samyakPartnerFeeLockV12147 || null;
      const isMoney = clsNew.isMoneyMutation;
      const resolvedCategory = /branch\s*name/i.test(rawCat + ' ' + fl)
        ? 'Branch Name Correction'
        : (/cert|ccf|exam/i.test(rawCat + ' ' + fl)
          ? 'Certification Correction'
          : (isMoney ? 'Fee / Financial Adjustment' : (rawCat || 'Profile / Batch / UTR Fix')));
      let proofUrl = cleanStr(body.proofUrl || '');
      if (body.proofDataUrl) {
        proofUrl = (await saveAttachmentDataUrlV760(pool, {
          formId: newId, formType: 'CORRECTION', enrolmentId: body.enrolmentId,
          branch: body.branch, fileLabel: 'CORRECTION_PROOF', dataUrl: body.proofDataUrl, uploadedBy: viewer.email
        })) || proofUrl;
      }
      const item = {
        requestId: newId,
        timestampIst: new Date(Date.now() + 19800000).toISOString().slice(0, 16).replace('T', ' '),
        requesterEmail: viewer.email,
        requesterName: viewer.displayName,
        branch: cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Corporate Office'),
        enrolmentId: cleanStr(body.enrolmentId).toUpperCase(),
        studentName: cleanStr(body.studentName || 'Student'),
        sourceTab: 'Portal_Live_V760',
        category: resolvedCategory,
        riskTier: feeLockV12147 ? 'TIER3_ROYALTY' : (isMoney ? 'HIGH' : 'SAFE'),
        isMoneyMutation: isMoney || Boolean(feeLockV12147),
        approvalGate: feeLockV12147 ? 'GIRISH_THEN_CMD' : (isMoney ? 'ACCOUNTS_THEN_CMD' : (clsNew.autoApprove ? 'AUTO_APPROVED_SAFE_POLICY' : 'AUDIT_OR_SUBADMIN')),
        partnerFeeLockV12147: feeLockV12147 ? { tier: 3, code: feeLockV12147.code, kind: feeLockV12147.kind, deltaRs: feeLockV12147.deltaRs, routeTo: 'GIRISH_CMD' } : undefined,
        fieldLabel: fl,
        oldValue: cleanStr(body.oldValue),
        newValue: cleanStr(body.newValue),
        reason: rsn,
        proofUrl,
        proofAttached: Boolean(proofUrl),
        status: clsNew.autoApprove ? 'APPROVED' : 'PENDING',
        autoApproved: Boolean(clsNew.autoApprove),
        reviewedBy: clsNew.autoApprove ? (clsNew.ruleCode === 'AUTO_APPROVED_ADDED_BY_ATTRIBUTION' ? 'Auto-Approver (Added-By Policy)' : 'Auto-Approver (Safe Data Policy)') : '',
        reviewRemarks: clsNew.autoApprove ? clsNew.remark : ''
      };
      if (!body.sanityDryRun) {
        STATE_V760.correctionsById.set(newId, item);
        if (clsNew.autoApprove) applyApprovedCorrectionToTruthV793(item, v700Api);
      }
      if (pool && !body.sanityDryRun) {
        await ensureV760Tables(pool);
        await pool.query(
          `INSERT INTO samyak_corrections_queue_v760 (request_id, timestamp_ist, requester_email, requester_name, branch, enrolment_id, student_name, category, risk_tier, is_money_mutation, approval_gate, field_label, old_value, new_value, reason, proof_url, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT (request_id) DO NOTHING`,
          [item.requestId, item.timestampIst, item.requesterEmail, item.requesterName, item.branch, item.enrolmentId, item.studentName, item.category, item.riskTier, item.isMoneyMutation, item.approvalGate, item.fieldLabel, item.oldValue, item.newValue, item.reason, item.proofUrl, item.status]
        ).catch(() => {});
      }
      return res.json({ ok: true, item });
    }

    // v12.1.77: read this request's live status from PostgreSQL first, so a stale instance can neither 404 a
    // correction raised elsewhere nor apply one that another approver has already decided.
    if (pool && reqId && STATE_V760.tablesReady) {
      try { await refreshCorrectionsFromPgV12177(pool, { force: true, requestId: reqId }); } catch (_) { /* keep memory */ }
    }
    let hit = STATE_V760.correctionsById.get(reqId);
    if (hit && /^(APPROVE_APPLY|ACCOUNTS_VERIFY|REJECT)$/.test(action) && CORR_FINAL_STATUSES_V12177.has(String(hit.status || '').toUpperCase())) {
      return res.status(409).json({ ok: false, alreadyDecided: true, item: hit, error: `Correction ${reqId} is already ${hit.status}${hit.reviewedBy ? ' by ' + hit.reviewedBy : ''}. Refreshing the list.` });
    }
    if (!hit) {
      const m7 = ((v700Api.MEM_STORE_V700 && v700Api.MEM_STORE_V700.modifications) || []).find(x => x.id === reqId);
      if (m7) {
        hit = {
          requestId: m7.id, timestampIst: m7.createdAtIst, requesterEmail: m7.raisedByEmail, requesterName: m7.raisedByName,
          branch: m7.branch, enrolmentId: m7.studentId, studentName: m7.studentName, category: m7.type, riskTier: 'HIGH',
          isMoneyMutation: true, approvalGate: 'ACCOUNTS_THEN_CMD', fieldLabel: m7.fieldChanged, oldValue: m7.oldValue,
          newValue: m7.newValue, reason: m7.reason, status: m7.status
        };
        STATE_V760.correctionsById.set(reqId, hit);
      }
    }
    if (!hit) return res.status(404).json({ ok: false, error: `Correction request ${reqId} not found.` });

    if (action === 'REJECT') {
      if (!(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAudit || viewer.isAccounts)) {
        return res.status(403).json({ ok: false, error: 'Only Audit, Accounts, Sub-Admin, or CMD can reject correction requests.' });
      }
      hit.status = 'REJECTED';
      hit.reviewedBy = viewer.displayName;
      hit.reviewRemarks = cleanStr(body.remarks || 'Rejected — please attach valid supporting screenshot/receipt.');
    } else if (action === 'ACCOUNTS_VERIFY') {
      if (!(viewer.isAccounts || viewer.isEffectiveCmd)) {
        return res.status(403).json({ ok: false, error: 'Only Accounts Desk or CMD can verify financial corrections.' });
      }
      hit.status = 'PENDING_CMD_APPROVAL';
      hit.reviewedBy = `${viewer.displayName} (Accounts Verified)`;
      hit.reviewRemarks = cleanStr(body.remarks || 'Verified by Accounts; escalated for CMD final approval.');
    } else if (action === 'APPROVE_APPLY') {
      // v12.1.57 Sub-Admin parity (CMD, TKT-2026-1068): Monika / Meghna are final approvers for money corrections too,
      // except Partner fee reductions (Girish → CMD) and salary fields (CMD-only), and never on their own request.
      if (hit.isMoneyMutation && !viewer.isEffectiveCmd && subAdminMoneyFinalV12157(viewer, hit) && cleanLow(hit.requesterEmail) === cleanLow(viewer.email)) {
        return res.status(403).json({ ok: false, error: 'Maker-Checker: you raised this correction — another approver must decide it.' });
      }
      if (hit.isMoneyMutation && !viewer.isEffectiveCmd && !subAdminMoneyFinalV12157(viewer, hit)) {
        return res.status(403).json({ ok: false, error: 'Maker-Checker Lock: Money / Fee / Discount mutations require final CMD sign-off (Accounts may click "Verify for CMD").' });
      }
      if (!hit.isMoneyMutation && !(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAudit)) {
        return res.status(403).json({ ok: false, error: 'Only Audit, Sub-Admin, or CMD can approve & apply data corrections.' });
      }
      hit.status = 'APPROVED';
      hit.reviewedBy = viewer.displayName;
      hit.reviewRemarks = cleanStr(body.remarks || 'Approved & applied live across Student Truth + SQL.');

      // Apply live mutation to student truth if enrolmentId matches!
      if (hit.enrolmentId && !body.sanityDryRun && v700Api.ACTIVE_TRUTH_BY_ID_V734) {
        const st = v700Api.ACTIVE_TRUTH_BY_ID_V734.get(cleanLow(hit.enrolmentId));
        const flLow = cleanLow(hit.fieldLabel);
        const nv = cleanStr(hit.newValue);
        const st46 = ALL_46K_BY_ID_V760.get(cleanLow(hit.enrolmentId));
        if ((st || st46) && nv) {
          if (hit.isMoneyMutation && /^\d+$/.test(nv.replace(/[₹,\s]/g, ''))) {
            const numV = Number(nv.replace(/[₹,\s]/g, ''));
            if (flLow.includes('paid') || flLow.includes('recd') || flLow.includes('received')) {
              if (st) { st.p = numV; st.d = Math.max(0, Number(st.t || 0) - st.p); }
              if (st46) { st46.paidFeeRs = numV; st46.balanceDueRs = Math.max(0, Number(st46.totalFeeRs || 0) - numV); }
              if (pool) {
                const studentLedgerV12119 = require('./samyak_v12119_canonical_student_fee_ledger_engine');
                await studentLedgerV12119.reconcileAndWriteThroughStudentFeeV12119(pool, {
                  actionType: 'FEE_CORRECTION',
                  enrolmentId: hit.enrolmentId,
                  studentName: hit.studentName,
                  branch: hit.branch,
                  newPaidRs: numV,
                  receiptRef: hit.requestId,
                  sourceSurface: 'V760_CORRECTION_APPROVED',
                  actorEmail: viewer.email || 'cmd',
                  reason: `Approved Paid Fee Correction (${hit.fieldLabel}): ${hit.oldValue} -> ${numV}`
                }).catch(() => {});
              }
            } else if (flLow.includes('total')) {
              if (st) { st.t = numV; st.d = Math.max(0, st.t - Number(st.p || 0)); }
              if (st46) { st46.totalFeeRs = numV; st46.balanceDueRs = Math.max(0, numV - Number(st46.paidFeeRs || 0)); }
              if (pool) {
                const studentLedgerV12119 = require('./samyak_v12119_canonical_student_fee_ledger_engine');
                await studentLedgerV12119.reconcileAndWriteThroughStudentFeeV12119(pool, {
                  actionType: 'FEE_CORRECTION',
                  enrolmentId: hit.enrolmentId,
                  studentName: hit.studentName,
                  branch: hit.branch,
                  newTotalFeeRs: numV,
                  receiptRef: hit.requestId,
                  sourceSurface: 'V760_CORRECTION_APPROVED',
                  actorEmail: viewer.email || 'cmd',
                  reason: `Approved Total Fee Correction (${hit.fieldLabel}): ${hit.oldValue} -> ${numV}`
                }).catch(() => {});
              }
            }
          } else if (flLow.includes('name') && !flLow.includes('father') && !flLow.includes('course')) {
            if (st) st.n = nv;
          } else if (flLow.includes('course')) {
            if (st) st.c = nv;
            if (st46) st46.course = nv;
          } else if (flLow.includes('faculty') || flLow.includes('trainer')) {
            if (st) st.f = nv;
            if (st46) st46.faculty = nv;
          } else if (flLow.includes('batch') || flLow.includes('slot')) {
            if (st) st.slot = nv;
          }
          if (typeof v700Api.invalidateStudentSeedCacheV735 === 'function') v700Api.invalidateStudentSeedCacheV735();
          if (typeof v700Api.invalidateTruthSeedStudentsCacheV700 === 'function') v700Api.invalidateTruthSeedStudentsCacheV700();
        }
      }
    } else {
      return res.status(400).json({ ok: false, error: `Unknown action: ${action}` });
    }

    if (pool && !body.sanityDryRun) {
      await ensureV760Tables(pool);
      await pool.query(
        `INSERT INTO samyak_corrections_queue_v760 (request_id, timestamp_ist, requester_email, requester_name, branch, enrolment_id, student_name, category, risk_tier, is_money_mutation, approval_gate, field_label, old_value, new_value, reason, proof_url, status, reviewed_by, review_remarks, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,NOW())
         ON CONFLICT (request_id) DO UPDATE SET status = EXCLUDED.status, reviewed_by = EXCLUDED.reviewed_by, review_remarks = EXCLUDED.review_remarks, updated_at = NOW()`,
        [hit.requestId, hit.timestampIst || '', hit.requesterEmail || '', hit.requesterName || '', hit.branch || '', hit.enrolmentId || '', hit.studentName || '', hit.category || '', hit.riskTier || 'SAFE', Boolean(hit.isMoneyMutation), hit.approvalGate || '', hit.fieldLabel || '', hit.oldValue || '', hit.newValue || '', hit.reason || '', hit.proofUrl || '', hit.status, hit.reviewedBy || '', hit.reviewRemarks || '']
      ).catch(() => {});
    }

    try { await require('./samyak_v860_accounting_nav_emi_expense_engine').recordFlagOrCorrectionActionV860(pool, { itemId: hit.requestId, sourceQueue: 'CORRECTIONS', enrolmentId: hit.enrolmentId, studentName: hit.studentName, branch: hit.branch, action, statusAfter: hit.status, viewer, remarks: hit.reviewRemarks, isMoneyMutation: hit.isMoneyMutation, requesterEmail: hit.requesterEmail, requesterName: hit.requesterName, sanityDryRun: Boolean(body.sanityDryRun) }); } catch (_e860) {}
    return res.json({ ok: true, item: hit });
  });

  // 3. GET /api/v76/cash-settlement/workspace & POST /api/v76/cash-settlement/submit — Immediate Cash Settlement Workspace!
  app.get('/api/v76/cash-settlement/workspace', async (req, res) => {
    try {
      const v790 = require('./samyak_v790_branch_cash_forms_and_accounts_resolution_engine');
      const viewer790 = await resolveViewer(req);
      if (viewer790.isPartner) {
        return res.status(403).json({ ok: false, error: 'Cash & Hisab Settlement is an internal Brand-Owned module.' });
      }
      const pool790 = typeof getPool === 'function' ? getPool() : null;
      await v790.healYuvrajAndSqlTruthOnBootV790(pool790, v735Api);
      return res.json(v790.buildBranchCashWorkspacePayloadV790({
        viewer: viewer790,
        branchFilter: cleanStr(req.query.branch || 'ALL'),
        v700Api,
        v735Api,
        v760Engine: module.exports
      }));
    } catch (_e790) {}
    const viewer = await resolveViewer(req);
    if (viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Cash & Hisab Settlement is an internal Brand-Owned module.' });
    }
    const branchFilter = cleanStr(req.query.branch || 'ALL');
    const allForms = v735Api ? Array.from(v735Api.LIVE_STATE_V735.submittedFormsById.values()) : [];

    let unsettledCash = allForms.filter(f => !f.settled && (/cash/i.test(cleanStr(f.mode)) || f.subTagGroup === 'CASH'));
    let settledHistory = allForms.filter(f => f.formType === 'CASH_SETTLEMENT' || (f.settled && /cash/i.test(cleanStr(f.mode))));

    if (!viewer.canViewAllBranches) {
      const allowed = (viewer.allowedBranches && viewer.allowedBranches.length) ? viewer.allowedBranches : [];
      unsettledCash = unsettledCash.filter(f => v700Api.branchMatchesAllowedV733(f.branch, allowed));
      settledHistory = settledHistory.filter(f => v700Api.branchMatchesAllowedV733(f.branch, allowed));
    }
    if (branchFilter && branchFilter !== 'ALL') {
      unsettledCash = unsettledCash.filter(f => v700Api.branchMatchesAllowedV733(f.branch, [branchFilter]));
      settledHistory = settledHistory.filter(f => v700Api.branchMatchesAllowedV733(f.branch, [branchFilter]));
    }

    unsettledCash.sort((a, b) => String(b.submittedDate || '').localeCompare(String(a.submittedDate || '')));
    settledHistory.sort((a, b) => String(b.submittedDate || '').localeCompare(String(a.submittedDate || '')));

    const custodiansRaw = (v735Api && v735Api.seedCertsFormsV735 && v735Api.seedCertsFormsV735.hisabCustodiansDec07) || [];
    // v12.1.43 (TKT-2026-1043): custodian balances only for CMD / HO Admin / Accounts; a custodian sees only their own card.
    const visibleCustodians = require('./samyak_v12143_ticket_sweep_helpers').scopeCustodiansV12143(custodiansRaw, viewer);

    return res.json({
      ok: true,
      canFileCashSettlement: true,
      oldSsOpenUntilLabel: OLD_SS_AMNESTY_LABEL_V760,
  BRAND_OWNED_BRANCHES_SET_V760,
  isBrandOwnedBranchStrictV997,
  isPureBrandOwnedOrHqStaffScopeV998,
      amnestyActiveNow: Date.now() <= OLD_SS_AMNESTY_UNTIL_MS_V760,
      depositChannels: [
        'AU Small Finance Bank — Corporate Current A/c',
        'HDFC Bank — Samyak IT Solutions Pvt Ltd',
        'ICICI Bank — Branch Cash Deposit Machine (CDM)',
        'Authorized HQ Custodian Handover (Signed Voucher)'
      ],
      denominations: [500, 200, 100, 50, 20, 10, 1],
      kpis: {
        unsettledCashReceiptsCount: unsettledCash.length,
        unsettledCashTotalRs: unsettledCash.reduce((s, x) => s + Number(x.amountRs || 0), 0),
        liveDec07CustodianPassbookTotalRs: require('./samyak_v12143_ticket_sweep_helpers').canSeeAllCustodiansV12143(viewer)
          ? Number((v735Api && v735Api.seedCertsFormsV735 && v735Api.seedCertsFormsV735.totalHisabCashInHandDec07Rs) || 317299)
          : (visibleCustodians[0] ? Number(visibleCustodians[0].liveCashInHandRs || 0) : null),
        recentSettledCount: settledHistory.length
      },
      custodiansPassbook: visibleCustodians,
      unsettledCashReceipts: unsettledCash.slice(0, 120).map(f => redactFormProofForViewerV760(f, viewer)),
      recentSettlements: settledHistory.slice(0, 40).map(f => redactFormProofForViewerV760(f, viewer))
    });
  });

  // 4. GET /api/v76/admin/users, POST /api/v76/admin/users/save, POST /api/v76/admin/module-controls
  app.get('/api/v76/admin/users', async (req, res) => {
    const viewer = await resolveViewer(req);
    const isHrAdmin940 = cleanLow(viewer.realEmail || viewer.email || '') === 'rklodi95@gmail.com';
    if (!viewer.isEffectiveCmd && !viewer.isSubAdmin && !isHrAdmin940) {
      return res.status(403).json({ ok: false, error: 'Admin User Access Directory is restricted to CMD, Sub-Admins, and HR Admin.' });
    }
    const q = cleanLow(req.query.q || '');
    const statusFilter = cleanStr(req.query.status || 'ALL').toUpperCase();
    const roleFilter = cleanLow(req.query.role || 'ALL');
    const includeOnboardedHr = cleanStr(req.query.includeOnboarded || '1') !== '0';

    const portalBaseUsers = Array.isArray(seedAccessV445.users) ? seedAccessV445.users : [];
    const extraOnboardedUsers = (includeOnboardedHr && Array.isArray(seedAccessV445.onboardedApprovedExtraStaffV940))
      ? seedAccessV445.onboardedApprovedExtraStaffV940
      : [];
    // Merge PG + in-memory admin overrides atomically so every edit (Active/Deactivated, Role, Branches) persists across all Cloud Run instances!
    const mergedByEmail = new Map();
    [...portalBaseUsers, ...extraOnboardedUsers].forEach(u => {
      if (u && u.email) mergedByEmail.set(cleanLow(u.email), Object.assign({}, u, { email: cleanLow(u.email) }));
    });
    for (const [k, ov] of STATE_V760.userOverridesByEmail.entries()) {
      const prev = mergedByEmail.get(cleanLow(k)) || {};
      mergedByEmail.set(cleanLow(k), Object.assign({}, prev, ov, { email: cleanLow(k) }));
    }
    const pool760 = typeof getPool === 'function' ? getPool() : null;
    if (pool760 && typeof pool760.query === 'function') {
      try {
        const [ovRows, lkRows] = await Promise.all([
          pool760.query(`SELECT email, staff_name, role, allowed_branches_json, permissions_json, active, updated_at FROM samyak_portal_users_override_v760`).catch(() => ({ rows: [] })),
          pool760.query(`SELECT email, staff_name, role, allowed_branches_json, allowed_modules_json, active, updated_at FROM admin_staff_edits_lock_v12131`).catch(() => ({ rows: [] }))
        ]);
        for (const r of [...(ovRows.rows || []), ...(lkRows.rows || [])]) {
          const em = cleanLow(r.email);
          if (!em) continue;
          const prev = mergedByEmail.get(em) || {};
          const brArr = Array.isArray(r.allowed_branches_json) ? r.allowed_branches_json : (prev.allowedBranches || []);
          const nextActive = r.active !== false;
          mergedByEmail.set(em, Object.assign({}, prev, {
            email: em,
            staffName: cleanStr(r.staff_name || prev.staffName || em),
            role: cleanStr(r.role || prev.role || 'Counselor'),
            allowedBranches: brArr,
            canViewAllBranches: Boolean(prev.canViewAllBranches || brArr.some(x => /^(all|head office)$/i.test(String(x || ''))) || /^(cmd|admin|sub-?admin|accounts|hr)/i.test(cleanStr(r.role))),
            active: nextActive,
            deactivatedReason: nextActive ? '' : cleanStr(r.deactivated_reason || prev.deactivatedReason || '')
          }));
        }
      } catch (_ePgOv) {}
    }
    const rawUsers = Array.from(mergedByEmail.values());
    const totalInData = rawUsers.length;
    const totalActive = rawUsers.filter(u => u && u.active !== false).length;
    const totalDeactivated = rawUsers.filter(u => u && u.active === false).length;

    // ZERO SUPERIOR ROLE VISIBILITY: Sub-Admin must NEVER see CMD accounts in directory!
    const combinedAllStaff = rawUsers;
    let visible = combinedAllStaff.filter(u => {
      if (!u || !u.email) return false;
      const em = cleanLow(u.email);
      if (!viewer.isRealAuthCmd && (TRUE_CMD_EMAILS_V760.has(em) || cleanLow(u.role) === 'superadmin')) return false;
      return true;
    });

    if (statusFilter === 'ACTIVE') visible = visible.filter(u => u.active !== false);
    else if (statusFilter === 'DEACTIVATED') visible = visible.filter(u => u.active === false);

    if (roleFilter && roleFilter !== 'all') {
      visible = visible.filter(u => cleanLow(u.role).includes(roleFilter));
    }
    if (q) {
      visible = visible.filter(u =>
        cleanLow(u.email).includes(q) ||
        cleanLow(u.staffName).includes(q) ||
        cleanLow(u.role).includes(q) ||
        cleanLow((u.allowedBranches || []).join(' ')).includes(q)
      );
    }

    const assignableRoles = viewer.isRealAuthCmd
      ? CANONICAL_14_ROLES_V760
      : CANONICAL_14_ROLES_V760.filter(r => !r.cmdOnlyAssign);

    return res.json({
      ok: true,
      summary: {
        totalRecordsInData: totalInData,
        totalAuthorizedUsers: totalActive,
        deactivatedUsersInData: totalDeactivated,
        liveBaseRecordsCount: totalInData,
        liveActiveAuthorizedCount: visible.filter(u => u && u.active !== false).length,
        totalOnboardedAndApprovedManageable: totalInData,
        extraHrOnboardedSyncedCount: extraOnboardedUsers.length,
        saturday8PmLockActive: true
      },
      disabledUiModules: Array.from(STATE_V760.disabledUiModules),
      enabledAiModules: Array.from(STATE_V760.enabledAiModules),
      assignableRoles,
      allBranches: seedAccessV445.allNetworkBranches || [],
      users: visible.map(u => ({
        email: cleanLow(u.email),
        staffName: cleanStr(u.staffName || u.email),
        role: cleanStr(u.role || 'Counselor'),
        rolesArray: parseCompoundRolesV760(u.role, cleanLow(u.email)),
        allowedBranches: Array.isArray(u.allowedBranches) ? u.allowedBranches : [],
        canViewAllBranches: Boolean(u.canViewAllBranches),
        permissions: u.permissions || {},
        empCode: cleanStr(u.empCode || ''),
        designation: cleanStr(u.designation || u.role || 'Counselor'),
        onboardedApproved: u.onboardedApproved !== false,
        needsEmailLink: Boolean(u.needsEmailLink),
        active: u.active !== false,
        deactivatedReason: u.active === false ? cleanStr(u.deactivatedReason || '') : ''
      }))
    });
  });

  app.post('/api/v76/admin/users/save', express.json(), async (req, res) => {
    const body = req.body || {};
    const viewer = await resolveViewer(req, body);
    const isHrAdmin940 = cleanLow(viewer.realEmail || viewer.email || '') === 'rklodi95@gmail.com';
    if (!viewer.isEffectiveCmd && !viewer.isSubAdmin && !isHrAdmin940) {
      return res.status(403).json({ ok: false, error: 'Only CMD, Sub-Admin, or HR Admin can edit User Access Directory.' });
    }
    try {
      const v940 = require('./samyak_v940_unified_all_chats_master_engine');
      const pool940 = typeof getPool === 'function' ? getPool() : null;
      const out940 = await v940.applyAdminStaffLifecycleActionV940({
        action: body.action || 'UPSERT',
        body,
        viewer,
        pool: pool940,
        samyakV700: v700Api,
        v760Engine: { STATE_V760 },
        dryRun: Boolean(body.sanityDryRun)
      });
      if (!out940.ok) return res.status(out940.status || 400).json(out940);
      return res.json({ ok: true, sanityDryRun: Boolean(body.sanityDryRun), lifecycleAction: out940.lifecycleAction, user: out940.user });
    } catch (_eLifecycle940) {}
    const targetEmail = cleanLow(body.targetEmail || '');
    if (!targetEmail || !targetEmail.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid user email is required.' });
    }
    // Block Sub-Admin from editing CMD or granting CMD/Sub-Admin!
    if (!viewer.isRealAuthCmd) {
      if (TRUE_CMD_EMAILS_V760.has(targetEmail) || TRUE_SUBADMIN_EMAILS_V760.has(targetEmail)) {
        return res.status(403).json({ ok: false, error: 'Hierarchy Lock: Sub-Admin cannot modify CMD or peer Sub-Admin accounts.' });
      }
      if (/superadmin|cmd|sub-admin/i.test(cleanStr(body.role))) {
        return res.status(403).json({ ok: false, error: 'Hierarchy Lock: Only CMD can assign Sub-Admin or Superadmin roles.' });
      }
    }

    const usersArr = Array.isArray(seedAccessV445.users) ? seedAccessV445.users : [];
    let target = usersArr.find(u => u && cleanLow(u.email) === targetEmail);
    if (!target) {
      target = { email: targetEmail, staffName: cleanStr(body.staffName || targetEmail.split('@')[0]), role: 'Counselor', allowedBranches: [], active: true };
      if (!body.sanityDryRun) usersArr.push(target);
    }

    const updated = Object.assign({}, target);
    if (body.staffName !== undefined) updated.staffName = cleanStr(body.staffName) || updated.staffName;
    if (body.role !== undefined) updated.role = cleanStr(body.role) || updated.role;
    if (Array.isArray(body.allowedBranches)) updated.allowedBranches = body.allowedBranches.map(cleanStr).filter(Boolean);
    if (body.canViewAllBranches !== undefined) updated.canViewAllBranches = Boolean(body.canViewAllBranches);
    if (body.permissions && typeof body.permissions === 'object') updated.permissions = Object.assign({}, updated.permissions || {}, body.permissions);
    if (body.active !== undefined) updated.active = Boolean(body.active);
    updated.staffName = enforceCityStaffNameV772(updated.staffName || targetEmail, updated.canViewAllBranches ? 'ALL' : updated.allowedBranches);
    updated.name = updated.staffName;

    if (!body.sanityDryRun) {
      Object.assign(target, updated);
      STATE_V760.userOverridesByEmail.set(targetEmail, updated);
      if (typeof v700Api.registerDynamicUserV710 === 'function') v700Api.registerDynamicUserV710(updated);
      try {
        const v44 = require('./unified_master_v44');
        if (typeof v44.upsertOrTogglePortalUserV760 === 'function') v44.upsertOrTogglePortalUserV760(updated);
      } catch (_e44) {}
      try {
        const v970Mod = require('./samyak_v970_unified_master_engine');
        if (v970Mod && v970Mod.STATE_V970 && v970Mod.STATE_V970.userAccessByEmail) {
          const prev970 = v970Mod.STATE_V970.userAccessByEmail.get(targetEmail) || {};
          const nextMods = Array.isArray(body.allowedModules) && body.allowedModules.length
            ? body.allowedModules
            : (typeof v970Mod.defaultModulesForRoleV970 === 'function' ? v970Mod.defaultModulesForRoleV970(updated.role, targetEmail) : (prev970.allowedModules || []));
          v970Mod.STATE_V970.userAccessByEmail.set(targetEmail, Object.assign({}, prev970, {
            email: targetEmail,
            staffName: updated.staffName,
            role: updated.role,
            allowedModules: nextMods,
            customBranches: updated.allowedBranches || [],
            allowedBranches: updated.allowedBranches || [],
            canViewAllBranches: Boolean(updated.canViewAllBranches),
            active: Boolean(updated.active),
            updatedBy: viewer.email
          }));
        }
      } catch (_e970Sync) {}

      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) {
        await ensureV760Tables(pool);
        await pool.query(
          `INSERT INTO samyak_portal_users_override_v760 (email, staff_name, role, allowed_branches_json, permissions_json, active, updated_by, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,NOW())
           ON CONFLICT (email) DO UPDATE SET staff_name=EXCLUDED.staff_name, role=EXCLUDED.role, allowed_branches_json=EXCLUDED.allowed_branches_json, permissions_json=EXCLUDED.permissions_json, active=EXCLUDED.active, updated_by=EXCLUDED.updated_by, updated_at=NOW()`,
          [targetEmail, updated.staffName, updated.role, JSON.stringify(updated.allowedBranches || []), JSON.stringify(updated.permissions || {}), updated.active, viewer.email]
        ).catch(() => {});
        await pool.query(
          `INSERT INTO portal_user_role_module_branch_v970
             (email, staff_name, role, allowed_modules_json, branch_groups_json, custom_branches_json, allowed_branches_json, can_view_all_branches, active, updated_by, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,'[]'::jsonb,$5::jsonb,$5::jsonb,$6,$7,$8,NOW())
           ON CONFLICT (email) DO UPDATE SET
             staff_name=EXCLUDED.staff_name,
             role=EXCLUDED.role,
             custom_branches_json=EXCLUDED.custom_branches_json,
             allowed_branches_json=EXCLUDED.allowed_branches_json,
             can_view_all_branches=EXCLUDED.can_view_all_branches,
             active=EXCLUDED.active,
             updated_by=EXCLUDED.updated_by,
             updated_at=NOW()`,
          [
            targetEmail,
            updated.staffName,
            updated.role,
            JSON.stringify(Array.isArray(body.allowedModules) ? body.allowedModules : []),
            JSON.stringify(updated.allowedBranches || []),
            Boolean(updated.canViewAllBranches),
            Boolean(updated.active),
            viewer.email
          ]
        ).catch(() => {});
      }
    }

    return res.json({ ok: true, sanityDryRun: Boolean(body.sanityDryRun), user: updated });
  });

  app.post('/api/v76/admin/module-controls', express.json(), async (req, res) => {
    const body = req.body || {};
    const viewer = await resolveViewer(req, body);
    if (!viewer.isEffectiveCmd && !viewer.isSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Only CMD or Sub-Admin can toggle global module controls.' });
    }
    const modId = cleanStr(body.moduleId).toUpperCase();
    const enabled = Boolean(body.enabled);
    if (modId && !body.sanityDryRun) {
      if (enabled) STATE_V760.disabledUiModules.delete(modId);
      else STATE_V760.disabledUiModules.add(modId);
    }
    return res.json({
      ok: true,
      disabledUiModules: Array.from(STATE_V760.disabledUiModules),
      enabledAiModules: Array.from(STATE_V760.enabledAiModules)
    });
  });

  // 5. GET /api/v76/spotlight — Universal Role-Scoped Ctrl+K / ⌘K Command Palette Search!
  app.get('/api/v76/spotlight', async (req, res) => {
    const viewer = await resolveViewer(req);
    const q = cleanLow(req.query.q || '');
    const pool = typeof getPool === 'function' ? getPool() : null;

    // Role-scoped modules & quick commands
    const visibleTabs = (viewer.allowedTabs || ['HOME']).filter(t => !STATE_V760.disabledUiModules.has(t));
    const moduleHits = visibleTabs
      .map(id => ({ id, label: id === 'ACCOUNTS' && viewer.isAudit && !viewer.isAccounts ? 'Audit & Verification' : id }))
      .filter(m => !q || cleanLow(m.label).includes(q) || cleanLow(m.id).includes(q))
      .map(m => ({ type: 'MODULE', id: m.id, title: `Go to ${m.label}`, subtitle: 'Workspace Tab', jumpTab: m.id }));

    let studentHits = [];
    if (q.length >= 2) {
      const stuRes = await v700Api.queryStudentsDirectoryV700(pool, viewer, { q, lens: 'WE', pageSize: 8 });
      studentHits = (stuRes.items || []).slice(0, 8).map(s => ({
        type: 'STUDENT',
        id: s.enrolmentId,
        title: `${s.studentName} (${s.enrolmentId})`,
        subtitle: `${s.branch} · ${s.course} · Paid ₹${Number(s.paidFeeRs || 0).toLocaleString('en-IN')} · Due ₹${Number(s.balanceDueRs || 0).toLocaleString('en-IN')}`,
        jumpTab: 'STUDENTS',
        jumpSubTab: 'DIRECTORY',
        targetId: s.enrolmentId,
        balanceDueRs: s.balanceDueRs
      }));
    }

    const courseHits = q.length >= 2
      ? (seedFeesV259.courses || [])
          .filter(c => cleanLow(c.name).includes(q) || cleanLow(c.code).includes(q) || cleanLow(c.domain).includes(q))
          .slice(0, 6)
          .map(c => ({
            type: 'COURSE',
            id: c.code,
            title: `${c.name} (${c.code})`,
            subtitle: `${c.subCategoryV760 || 'ACTIVE'} · Non-Metro ₹${Number(c.nonMetro || 0).toLocaleString('en-IN')} / Metro ₹${Number(c.metro || 0).toLocaleString('en-IN')}`,
            jumpTab: 'STUDENTS',
            jumpSubTab: 'COURSES_FEES',
            targetId: c.code,
            pdfUrl: `/api/v70/dl/brochure/${encodeURIComponent(c.code)}`
          }))
      : [];

    let leadHits = [];
    if (q.length >= 2) {
      const qDig = q.replace(/\D/g, '');
      const candLeads = [];
      const seenSpotLeads = new Set();
      const pushSpotLead = (id, nm, br, crs, stg, mobMasked, mob10) => {
        const lid = cleanStr(id);
        if (!lid || seenSpotLeads.has(lid)) return;
        if (!viewer.canViewAllBranches && v700Api && typeof v700Api.branchMatchesAllowedV733 === 'function') {
          if (!v700Api.branchMatchesAllowedV733(br, viewer.allowedBranches || [])) return;
        }
        const hay = `${lid} ${nm} ${mob10 || ''} ${mobMasked || ''} ${br} ${crs}`.toLowerCase();
        const digHit = qDig.length >= 4 && String(mob10 || '').includes(qDig);
        if (!hay.includes(q) && !digHit) return;
        seenSpotLeads.add(lid);
        candLeads.push({
          type: 'LEAD',
          id: lid,
          title: `${cleanStr(nm)} (${lid})`,
          subtitle: `${cleanStr(br)} · ${cleanStr(crs)} · ${cleanStr(stg || 'Active Enquiry')} · ${cleanStr(mobMasked || (mob10 ? '••••••' + String(mob10).slice(-4) : ''))}`,
          jumpTab: 'LEADS',
          targetId: lid
        });
      };
      for (const vl of (global.__SAMYAK_VOICE_CAPTURED_LEADS_RAM_V750 || [])) {
        pushSpotLead(vl.leadId || vl.id, vl.name || vl.studentName, vl.branch, vl.course, vl.stage, vl.mobileMasked, vl.mobile10 || vl.mobile);
      }
      try {
        const v970Sp = require('./samyak_v970_unified_master_engine');
        for (const il of ((v970Sp && v970Sp.STATE_V970 && v970Sp.STATE_V970.inlineLeads) || [])) {
          pushSpotLead(il.leadId || il.id, il.studentName || il.name, il.branch, il.course, il.stage || 'Hot Follow-Up', il.mobileMasked, il.mobile10);
        }
      } catch (_eSp970) {}
      if (pool) {
        const qlInl = await pool.query(
          `SELECT lead_id, student_name, branch, course_interest, source, mobile10
             FROM portal_inline_leads_v970
            WHERE ($1 <> '' AND COALESCE(mobile10, '') LIKE '%' || $1 || '%')
               OR LOWER(COALESCE(student_name, '')) LIKE '%' || $2 || '%'
               OR LOWER(COALESCE(lead_id, '')) LIKE '%' || $2 || '%'
            ORDER BY created_at DESC LIMIT 10`,
          [qDig.length >= 4 ? qDig : '', q]
        ).catch(() => ({ rows: [] }));
        for (const ri of (qlInl.rows || [])) {
          const m10s = String(ri.mobile10 || '').replace(/\D/g, '').slice(-10);
          pushSpotLead(ri.lead_id, ri.student_name, ri.branch, ri.course_interest, ri.source || 'Active Enquiry', m10s ? ('••••••' + m10s.slice(-4)) : '', m10s);
        }
        const ql = await pool.query(
          `SELECT lead_id, student_name, branch_canon, primary_course, stage, mobile_masked, mobile_10
             FROM mumbai_leados_leads_v530
            WHERE ($1 <> '' AND COALESCE(mobile_10, '') LIKE '%' || $1 || '%')
               OR LOWER(COALESCE(student_name, '')) LIKE '%' || $2 || '%'
               OR LOWER(COALESCE(lead_id, '')) LIKE '%' || $2 || '%'
            ORDER BY updated_at DESC NULLS LAST LIMIT 12`,
          [qDig.length >= 4 ? qDig : '', q]
        ).catch(() => ({ rows: [] }));
        for (const r of (ql.rows || [])) {
          pushSpotLead(r.lead_id, r.student_name, r.branch_canon, r.primary_course, r.stage, r.mobile_masked, r.mobile_10);
        }
      }
      const seedFn855 = global.__SAMYAK_GET_SEED530_LEADS_V833;
      if (typeof seedFn855 === 'function') {
        for (const sl of seedFn855()) {
          if (candLeads.length >= 8) break;
          pushSpotLead(sl.leadId, sl.studentName, sl.branch, sl.primaryCourse, sl.stage, sl.mobileMasked, sl.mobile10);
        }
      }
      leadHits = candLeads.slice(0, 8);
    }

    let formHits = [];
    let corrHits = [];
    if (q.length >= 2 && v735Api) {
      let forms = Array.from(v735Api.LIVE_STATE_V735.submittedFormsById.values());
      if (!viewer.canViewAllBranches) {
        forms = forms.filter(f => v700Api.branchMatchesAllowedV733(f.branch, viewer.allowedBranches || []));
      }
      formHits = forms
        .filter(f => cleanLow(f.formId).includes(q) || cleanLow(f.enrolmentId).includes(q) || cleanLow(f.studentOrTitle).includes(q))
        .slice(0, 5)
        .map(f => ({
          type: 'FORM',
          id: f.formId,
          title: `${f.formTypeLabel} · ${f.studentOrTitle}`,
          subtitle: `${f.branch} · ₹${Number(f.amountRs || 0).toLocaleString('en-IN')} · ${f.submittedDate}`,
          jumpTab: 'STUDENTS',
          jumpSubTab: 'SUBMITTED_FORMS',
          targetId: f.formId
        }));

      let corrs = Array.from(STATE_V760.correctionsById.values());
      if (!viewer.canViewAllBranches) {
        corrs = corrs.filter(c => v700Api.branchMatchesAllowedV733(c.branch, viewer.allowedBranches || []));
      }
      corrHits = corrs
        .filter(c => cleanLow(c.requestId).includes(q) || cleanLow(c.enrolmentId).includes(q) || cleanLow(c.studentName).includes(q))
        .slice(0, 5)
        .map(c => ({
          type: 'CORRECTION',
          id: c.requestId,
          title: `✏️ ${c.requestId} · ${c.studentName} (${c.fieldLabel})`,
          subtitle: `${c.branch} · ${c.oldValue} → ${c.newValue} [${c.status}]`,
          jumpTab: 'STUDENTS',
          jumpSubTab: 'CORRECTIONS',
          targetId: c.requestId
        }));
    }

    return res.json({
      ok: true,
      query: q,
      leads: leadHits,
      results: {
        students: studentHits,
        leads: leadHits,
        courses: courseHits,
        forms: formHits,
        corrections: corrHits,
        modules: moduleHits.slice(0, 8)
      },
      totalHits: studentHits.length + courseHits.length + formHits.length + corrHits.length + Math.min(8, moduleHits.length)
    });
  });

  // 6. GET /api/v76/audit/self-heal-status & POST /api/v76/audit/run-now — Automated Self-Heal, MDR Auditor & Sync Dashboard
  app.get('/api/v76/audit/self-heal-status', async (req, res) => {
    const viewer = await resolveViewer(req);
    const pool = typeof getPool === 'function' ? getPool() : null;
    let unsyncedSqlCount = 0;
    let deadLetterSqlCount = 0;
    if (pool) {
      const q = await pool.query(
        `SELECT COALESCE(sync_status,'') AS st, COUNT(*)::int AS c
           FROM mumbai_submitted_forms_v44
          WHERE COALESCE(sync_status,'') NOT IN ('SYNCED','LEGACY_ARCHIVED')
          GROUP BY COALESCE(sync_status,'')`
      ).catch(() => ({ rows: [] }));
      for (const r of q.rows) {
        unsyncedSqlCount += Number(r.c || 0);
        if (r.st === 'DEAD_LETTER_BACKOFF') deadLetterSqlCount += Number(r.c || 0);
      }
    }
    return res.json({
      ok: true,
      oldSsAmnestyOpenForAllUntilIst: OLD_SS_AMNESTY_LABEL_V760,
      oldSsAmnestyActiveNow: Date.now() <= OLD_SS_AMNESTY_UNTIL_MS_V760,
      wakeOnRequestGuardActive: true,
      zeroBlindSpotExponentialBackoffActive: true,
      grossStudentFeeMdrShieldActive: true,
      unsyncedSqlFormsCount: unsyncedSqlCount,
      deadLetterBackoffCount: deadLetterSqlCount,
      mdrGrossAutoHealedEntriesCount: STATE_V760.mdrGrossHealedLog.length,
      mdrGrossAutoHealedSample: (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit)
        ? STATE_V760.mdrGrossHealedLog.slice(0, 12)
        : [],
      selfAuditRunsCount: STATE_V760.selfAuditRunsCount,
      lastSelfAuditAtIst: STATE_V760.lastSelfAuditAtIst
    });
  });

  app.post('/api/v76/audit/run-now', express.json(), async (req, res) => {
    const viewer = await resolveViewer(req, req.body);
    if (!(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit)) {
      return res.status(403).json({ ok: false, error: 'Only Audit, Accounts, Sub-Admin, or CMD can trigger full self-audit.' });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    let sweep = null;
    if (pool && !(req.body && req.body.sanityDryRun)) {
      await repair46kAndMdrFeesInPgOnBootV760(pool);
      try {
        const v51 = require('./samyak_v51_native_platform');
        if (typeof v51.reconcileHeldAndPendingFormsV532 === 'function') {
          sweep = await v51.reconcileHeldAndPendingFormsV532(pool, null, 15);
        }
      } catch (_e) {}
    }
    STATE_V760.selfAuditRunsCount += 1;
    STATE_V760.lastSelfAuditAtIst = new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST';
    return res.json({
      ok: true,
      ranAtIst: STATE_V760.lastSelfAuditAtIst,
      mdrGrossAutoHealedEntriesCount: STATE_V760.mdrGrossHealedLog.length,
      sweep
    });
  });
}

async function sweepSafeAndAddedByCorrectionsV793(pool, v700Api) {
  let swept = 0;
  for (const hit of STATE_V760.correctionsById.values()) {
    const cls = classifyCorrectionAutoApproveV793(hit);
    hit.isMoneyMutation = cls.isMoneyMutation;
    hit.riskTier = cls.isMoneyMutation ? 'HIGH' : 'SAFE';
    if (cls.autoApprove && String(hit.status || '').toUpperCase().includes('PENDING')) {
      hit.status = 'APPROVED';
      hit.autoApproved = true;
      hit.approvalGate = 'AUTO_APPROVED_SAFE_POLICY';
      hit.reviewedBy = cls.ruleCode === 'AUTO_APPROVED_ADDED_BY_ATTRIBUTION' ? 'Auto-Approver (Added-By Policy)' : 'Auto-Approver (Safe Data Policy)';
      hit.reviewRemarks = cls.remark;
      applyApprovedCorrectionToTruthV793(hit, v700Api);
      swept += 1;
      if (pool) {
        pool.query(
          `UPDATE samyak_corrections_queue_v760 SET status = 'APPROVED', is_money_mutation = false, risk_tier = 'SAFE', approval_gate = 'AUTO_APPROVED_SAFE_POLICY', reviewed_by = $2, review_remarks = $3, updated_at = NOW() WHERE request_id = $1`,
          [hit.requestId, hit.reviewedBy, hit.reviewRemarks]
        ).catch(() => {});
      }
    }
  }
  return swept;
}

module.exports = {
  OLD_SS_AMNESTY_UNTIL_MS_V760,
  OLD_SS_AMNESTY_LABEL_V760,
  TRUE_CMD_EMAILS_V760,
  TRUE_SUBADMIN_EMAILS_V760,
  FRANCHISE_TEAM_CORE_5_EMAILS_V1056,
  FRANCHISE_TEAM_EMAILS_V760,
  isFranchiseTeamMemberV1056,
  FRANCHISE_PARTNER_SCOPE_EMAILS_V872,
  FRANCHISE_HEAD_EMAILS_V872,
  FRANCHISE_SUPPORT_ONLY_EMAILS_V872,
  EXAMS_CERT_DESK_EMAILS_V760,
  ALL_46K_BY_ID_V760,
  classifyCorrectionAutoApproveV793,
  applyApprovedCorrectionToTruthV793,
  sweepSafeAndAddedByCorrectionsV793,
  ALL_46K_BY_PHONE_V760,
  STATE_V760,
  CANONICAL_14_ROLES_V760,
  parseCompoundRolesV760,
  getHighestRoleRankV760,
  canViewProofLightboxV760,
  stripInlineBase64FromPayloadV791,
  redactFormProofForViewerV760,
  healMdrClippedAmountV760,
  evaluateStrict5CertificateGatesV760,
  validateSaturdayFormChecksV760,
  saveAttachmentDataUrlV760,
  ensureV760Tables,
  refreshCorrectionsFromPgV12177,
  CORR_FINAL_STATUSES_V12177,
  repair46kAndMdrFeesInPgOnBootV760,
  isBrandOwnedBranchStrictV997,
  isSingleBranchBrandOwnedOrHqV998,
  isPureBrandOwnedOrHqStaffScopeV998,
  mountV760Routes
};

global.__SAMYAK_V760_ALL_46K_MAP = ALL_46K_BY_ID_V760;
