/**
 * ============================================================================
 * SAMYAK ONE PORTAL — AUTO-CANCELLATION, PARTNER ZERO WRITE-OFF & PAID REVOCATION ENGINE
 * File #45 (Bottom-Most): ZZZZ_ZZ_SamyakCancelWriteOffAndRevokeV264.gs
 * Version: v26.4.0-EXPERT-CANCEL-PARTNER-WRITEOFF-PAID-REVOKE
 * Rules:   ZERO BACKTICKS | ZERO document.write | ZERO #topBar Touch | Plain-English UI
 * ----------------------------------------------------------------------------
 * BUSINESS RULES ENFORCED END-TO-END (SERVER + CLIENT + MASTER DATA SHEETS):
 *  1. Brand-Owned Branches — Exclusive HQ Expert Due Cancel -> Auto Master Cancellation:
 *     - Counselors mark a student "Cancelled" (via Counselor Confirmation dropdown
 *       or Cancel modal) -> locks Original Total Fees (Col BH) and moves student
 *       to "Cancel Requested" queue.
 *     - ONLY HQ Expert Due (Head Office Due role; never Feedback-only, Audit-only,
 *       Branch Counselor, or Partner) can Expert-Cancel, and ONLY when the student
 *       is ALREADY marked "Cancelled" by the Branch Counselor.
 *     - Confirming Expert Cancel immediately initiates Auto-Cancellation in Master
 *       Data (Admissions-2026: locks Original Total Fees in Col BH, sets Total Fees
 *       equal to Received Fees, sets Collectible Due = Rs.0, clears R:U installments,
 *       marks Status & Journey = Cancelled), zeros SAMYAK STUDENT SHEET -> Students,
 *       and logs to _Cancellation_WriteOff_Ledger.
 *  2. Partner Branches — Counselor Marks Cancelled -> Immediate Write-Off to Zero:
 *     - Whenever a Partner Branch Counselor marks a student "Cancelled" (in
 *       Counselor Confirmation dropdown OR Cancel modal), remaining due for that
 *       student is immediately written off to Rs.0 in Master Data (Admissions-2026),
 *       SAMYAK STUDENT SHEET -> Students, and _Cancellation_WriteOff_Ledger.
 *  3. Revocation of Cancelled Admissions (+10% or +Rs.1,000 Extra Fee + Mandatory Payment):
 *     - Any Cancelled admission can be revoked by adding MAX(10% of Original Total
 *       Fees, Rs.1,000) to Original Total Fees and paying a Due Fee installment
 *       (payment > Rs.0 with valid Receipt No. is mandatory for Due Revoke).
 *     - Non-Admins cannot flip Cancelled students back to active without payment.
 *     - Exceptions (No upfront payment mandatory):
 *         (a) Approved as a Correction by Admins (CMD / Superadmin & Sub-Admins)
 *             in Portal_Correction_Queue, OR
 *         (b) Direct Admin Revoke executed by Admins (CMD / Superadmin & Sub-Admins).
 * ============================================================================
 */

(function() {
  var __g264cwr = (typeof globalThis !== 'undefined') ? globalThis : this;

var SMYK_V264_CWR_CFG_ = {
  VERSION: 'v26.4.2-ZERO-COLLISION-FAST-RECONCILE-AND-ARENA-RANK-FIX',
  HUB_SS_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  ADMISSIONS_SS_ID: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
  STUDENT_SS_ID: '1uq7opKw-JjoK9us7ucRD4d5N4OSJv4iHDvTjv6FY-Q0',
  FEES_FORM_SS_ID: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
  POLICY_TAB: '_Cancellation_Policy_Config_V264',
  REVOKE_LEDGER_TAB: '_Cancellation_Revoke_Ledger',
  WRITEOFF_LEDGER_TAB: '_Cancellation_WriteOff_Ledger',
  CORR_QUEUE_TAB: 'Portal_Correction_Queue',
  ADMISSIONS_TABS: ['Samyak', 'Distance', 'English', 'RS-CIT'],
  OUTER_SHELL_KEY_V264: 'SMYK_OUTER_SHELL_V2642_CWR_GZ',
  SHELL_CACHE_KEY_V264: 'SMYK_SAFE_NATIVE_SHELL_GZ_V2642_CWR',
  POLICY_CACHE_KEY: 'SMYK_CANCEL_POLICY_CFG_V264',
  COL_NAME: 1,
  COL_DUE: 2,
  COL_PCT: 3,
  COL_DOJ: 5,
  COL_BRANCH: 6,
  COL_ALT_MOB: 8,
  COL_PRI_MOB: 9,
  COL_COURSE: 11,
  COL_STATUS: 12,
  COL_FACULTY: 13,
  COL_TOTAL_FEES: 14,
  COL_ENROL_ID: 15,
  COL_RECD_FEES: 17,
  COL_INST1_AMT: 18,
  COL_COUNSELOR: 25,
  COL_JOURNEY: 58,      // Col BF
  COL_STAGE_DATE: 59,   // Col BG
  COL_ORIG_FEES: 60,    // Col BH
  COL_CANCEL_INFO: 61,  // Col BI
  COL_CANCEL_VER: 62,   // Col BJ
  COL_DEPT_START: 64,   // Col BL (vCol 18)
  COL_COUNS_CONF: 74,   // Col BP (vCol 28: 64 + (28 - 18) = 74)
  COL_DUE_EXPERT: 75,   // Col BQ (vCol 29: 64 + (29 - 18) = 75)
  COL_EXPERT_CONF: 76   // Col BR (vCol 30: 64 + (30 - 18) = 76)
};

function smyk264cwr_clean_(v) {
  return v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim();
}

function smyk264cwr_num_(v) {
  if (typeof v === 'number') return isNaN(v) ? 0 : v;
  var s = String(v === null || v === undefined ? '' : v).replace(/[^0-9.\-]/g, '');
  var n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function smyk264cwr_normEnrol_(v) {
  return smyk264cwr_clean_(v)
    .replace(/[\u00A0\s]+/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .toUpperCase();
}

function smyk264cwr_nowIstFmt_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy hh:mm a');
}

function smyk264cwr_todayDdMmm_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy');
}

function smyk264cwr_maskPhone_(v) {
  var d = String(v || '').replace(/\.0$/, '').replace(/\D/g, '').slice(-10);
  if (d.length < 4) return '';
  return '••••••' + d.slice(-4);
}

// ----------------------------------------------------------------------------
// 1. STRICT ROLE & BRANCH OWNERSHIP HELPERS
// ----------------------------------------------------------------------------

function smyk264cwr_isAdminUser_(user) {
  if (!user) return false;
  var em = smyk264cwr_clean_(user.email).toLowerCase();
  if (em === 'mmittal2000@gmail.com' || em === 'vault.admin@samyakinfotech.com' || em === 'vault.admin@samyakportal.com') {
    return true;
  }
  if (typeof isStrictTrueAdminV95_ === 'function' && isStrictTrueAdminV95_(user)) return true;
  if (typeof isAdminRoleV129_ === 'function' && isAdminRoleV129_(user)) return true;
  var roleRaw = smyk264cwr_clean_(user.roleDisplay || user.role || '').toUpperCase();
  return /\b(SUPERADMIN|SUB-ADMIN|SUBADMIN|CMD|OWNER)\b/.test(roleRaw);
}

/**
 * STRICT HQ EXPERT DUE GATE:
 * Only HQ Expert Due team members (Role explicitly includes DUE / DUE TEAM / EXPERT DUE
 * with Head Office / ALL / HQ branch scope) can Expert-Cancel counselor-cancelled rows.
 * Pure Feedback (FB), Audit, Branch Counselors, Managers, and Partners are strictly excluded.
 */
function smyk264cwr_isHqExpertDueUser_(user) {
  if (!user) return false;
  var roleRaw = smyk264cwr_clean_(user.roleDisplay || user.role || '');
  var toks = (typeof parseUserRolesV153_ === 'function')
    ? parseUserRolesV153_(roleRaw)
    : roleRaw.toUpperCase().split(/[,;+|\/]+/).map(function(x){ return smyk264cwr_clean_(x); });

  var hasExplicitDueRole = false;
  for (var i = 0; i < toks.length; i++) {
    var t = smyk264cwr_clean_(toks[i]).toUpperCase();
    if (t === 'DUE' || t === 'DUE TEAM' || t === 'EXPERT DUE' || t === 'DUE EXPERT' || t === 'HQ DUE' || /\bDUE\b/.test(t)) {
      hasExplicitDueRole = true;
      break;
    }
  }
  if (!hasExplicitDueRole) return false;

  // Must be HQ-scoped (Head Office / ALL / canViewAllBranches), never a single Partner/Branch login
  if (user.canViewAllBranches) return true;
  var allowed = Array.isArray(user.allowedBranches) ? user.allowedBranches : [];
  for (var j = 0; j < allowed.length; j++) {
    var b = smyk264cwr_clean_(allowed[j]).toLowerCase();
    if (b === 'all' || b === 'head office' || b === 'hq' || b.indexOf('head office') !== -1) {
      return true;
    }
  }
  return false;
}

var SMYK_V264_CWR_BO_CANON_ = {
  'jaipur - gopalpura': 1, 'jaipur - pratap nagar': 1, 'jaipur - vidhyadhar nagar': 1,
  'jaipur - vaishali nagar': 1, 'jaipur - raja park': 1, 'kota - talwandi': 1,
  'jaipur - jagatpura': 1, 'jaipur - brahmpuri': 1, 'delhi - kalkaji': 1,
  'kota - gumanpura': 1, 'jaipur - niwaru road': 1, 'jaipur - malviya nagar': 1,
  'ahmedabad - south bopal': 1, 'kota - borkheda': 1, 'jaipur - sodala': 1,
  'jaipur - murlipura': 1, 'jaipur - banipark': 1, 'jaipur - muhana': 1,
  'kota - station road': 1, 'jaipur - sanganer': 1, 'pune - lohegaon': 1,
  'jaipur - sirsi road': 1, 'jaipur - hathoj': 1, 'dausa - agra road': 1,
  'jaipur - mansarovar': 1, 'jaipur - jhotwara': 1, 'jaipur - bhankrota': 1,
  'jaipur - c scheme': 1, 'jaipur - dcm ajmer rd': 1, 'jaipur - patrakar colony': 1,
  'jaipur - vatika': 1, 'jaipur - tonk phatak': 1, 'jaipur - ambabari': 1,
  'jodhpur - ratanada': 1, 'mumbai - mira road': 1
};

function smyk264cwr_isBrandOwnedBranch_(branchRaw) {
  var br = smyk264cwr_clean_(branchRaw);
  if (!br) return false;
  var low = br.toLowerCase();
  if (low.indexOf('partner') !== -1 || low.indexOf('franchise') !== -1) return false;
  var stripState = low.replace(/^[a-z]{2}\s*-\s*/, '').replace(/\s+/g, ' ').trim();
  if (SMYK_V264_CWR_BO_CANON_[stripState]) return true;
  try {
    if (typeof getBrandOwnedBranchMapCached_ === 'function') {
      var boMap = getBrandOwnedBranchMapCached_();
      if (boMap && boMap[low]) return true;
      if (typeof isBrandOwnedBranchV123_ === 'function' && isBrandOwnedBranchV123_(br, boMap, null)) return true;
    }
  } catch (_e) {}
  return false;
}

// ----------------------------------------------------------------------------
// 2. POLICY & LEDGER TABS IN SAMYAK ONE PORTAL HUB
// ----------------------------------------------------------------------------

var SMYK_V264_CWR_FALLBACK_IDS_ = {
  HUB: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  ADMISSIONS: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
  STUDENT: '1uq7opKw-JjoK9us7ucRD4d5N4OSJv4iHDvTjv6FY-Q0',
  FEES_FORM: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc'
};

function smyk264cwr_openSsSafe_(candidateId, fallbackKey, label) {
  var rawId = smyk264cwr_clean_(candidateId) || SMYK_V264_CWR_FALLBACK_IDS_[fallbackKey] || '';
  var mUrl = rawId.match(/\/d\/([a-zA-Z0-9_-]{25,})/);
  if (mUrl && mUrl[1]) rawId = mUrl[1];
  if (!rawId || rawId === 'undefined' || rawId === 'null') {
    rawId = SMYK_V264_CWR_FALLBACK_IDS_[fallbackKey] || '';
  }
  if (!rawId) throw new Error('[V264.2] Missing Spreadsheet ID for ' + (label || fallbackKey));
  return SpreadsheetApp.openById(rawId);
}

function smyk264cwr_cleanupStrayAbortedHubSheets_(hubSS) {
  var removed = [];
  try {
    var sheets = hubSS.getSheets();
    for (var i = 0; i < sheets.length; i++) {
      var sh = sheets[i];
      var nm = smyk264cwr_clean_(sh.getName());
      if (!/^Sheet\d+$/i.test(nm)) continue;
      var lr = sh.getLastRow();
      if (lr > 12) continue;
      var a1 = lr >= 1 ? smyk264cwr_clean_(sh.getRange(1, 1).getDisplayValue()) : '';
      if (a1 === 'Rule_Code' || a1 === 'Revoke_ID' || a1 === 'WriteOff_ID' || lr === 0) {
        if (sheets.length - removed.length > 1) {
          hubSS.deleteSheet(sh);
          removed.push(nm);
        }
      }
    }
  } catch (_eCln) {}
  return removed;
}

function smyk264cwr_ensureHubLedgers_(optHubSS, optCleanStray) {
  var hubSS = optHubSS || smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.HUB_SS_ID, 'HUB', 'Samyak One Portal Hub');
  var removedStray = optCleanStray ? smyk264cwr_cleanupStrayAbortedHubSheets_(hubSS) : [];
  var polSh = hubSS.getSheetByName(SMYK_V264_CWR_CFG_.POLICY_TAB);
  if (!polSh) {
    polSh = hubSS.insertSheet(SMYK_V264_CWR_CFG_.POLICY_TAB);
    var stamp = smyk264cwr_nowIstFmt_();
    polSh.getRange(1, 1, 7, 5).setValues([
      ['Rule_Code', 'Rule_Value', 'Scope', 'Description', 'Updated_IST'],
      ['BRAND_EXPERT_CANCEL_ROLE', 'HQ_EXPERT_DUE_ONLY', 'Brand-Owned Branches', 'Only HQ Expert Due can Expert-Cancel admissions', stamp],
      ['BRAND_COUNSELOR_PREREQ', 'COUNSELOR_CANCELLED_REQUIRED', 'Brand-Owned Branches', 'HQ Expert Due can only Expert-Cancel records marked Cancelled by Counselor; triggers Master Data auto-cancellation', stamp],
      ['PARTNER_COUNSELOR_CANCEL', 'AUTO_WRITEOFF_TO_ZERO', 'Partner Branches', 'Once Partner Counselor marks student Cancelled, remaining due is written off to Rs.0 immediately', stamp],
      ['REVIVAL_EXTRA_FEE_RULE', 'HIGHER_OF_10PCT_OR_1000', 'All Branches', 'Revoking a cancelled admission adds MAX(10% of Original Total Fees, Rs.1000) to Original Total Fees', stamp],
      ['REVIVAL_MANDATORY_PAYMENT', 'MIN_RS_1_WITH_RECEIPT', 'Standard Due Revoke', 'Payment > Rs.0 via Due Fee Form is mandatory unless Admin-approved', stamp],
      ['ADMIN_REVOKE_EXCEPTIONS', 'CORRECTION_APPROVAL_OR_DIRECT_ADMIN', 'Admins (CMD & Sub-Admins)', 'Admins can approve revocation via Correction Queue or Direct Admin Revoke without upfront payment', stamp]
    ]);
  }

  var revSh = hubSS.getSheetByName(SMYK_V264_CWR_CFG_.REVOKE_LEDGER_TAB);
  if (!revSh) {
    revSh = hubSS.insertSheet(SMYK_V264_CWR_CFG_.REVOKE_LEDGER_TAB);
    revSh.getRange(1, 1, 1, 16).setValues([[
      'Revoke_ID', 'Timestamp_IST', 'Enrolment_ID', 'Student_Name', 'Branch',
      'Ownership_Type', 'Revoke_Channel', 'Original_Total_Fees_Rs', 'Extra_Revoke_Fee_Rs',
      'Revived_Total_Fees_Rs', 'Earlier_Paid_Rs', 'Paid_On_Revoke_Rs', 'Receipt_No',
      'Balance_Due_After_Rs', 'Executed_Or_Approved_By', 'Remarks'
    ]]);
  }

  var woSh = hubSS.getSheetByName(SMYK_V264_CWR_CFG_.WRITEOFF_LEDGER_TAB);
  if (!woSh) {
    woSh = hubSS.insertSheet(SMYK_V264_CWR_CFG_.WRITEOFF_LEDGER_TAB);
    woSh.getRange(1, 1, 1, 19).setValues([[
      'WriteOff_ID', 'Recorded_At_IST', 'Enrolment_ID', 'Student_Name', 'Mobile_Masked',
      'DOJ', 'Branch', 'Course_Name', 'Admissions_Ref', 'New_Form_Ref',
      'Counselor_Name', 'Faculty_Name', 'Exit_Status', 'Dropout_Reason',
      'Gross_Booked_Fee_Rs', 'Retained_Forfeited_Rs', 'Refunded_Rs',
      'Cancel_WriteOff_Rs', 'Balance_After_Rs'
    ]]);
  }
  return { hubSS: hubSS, polSh: polSh, revSh: revSh, woSh: woSh, removedStrayTabs: removedStray };
}

function smyk264cwr_getRevivalSurchargeRuleCached_() {
  try {
    var c = CacheService.getScriptCache().get(SMYK_V264_CWR_CFG_.POLICY_CACHE_KEY);
    if (c) return c;
  } catch (_e0) {}
  var rule = 'HIGHER_OF_10PCT_OR_1000';
  try {
    var hubSS = smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.HUB_SS_ID, 'HUB', 'Samyak One Portal Hub');
    var sh = hubSS.getSheetByName(SMYK_V264_CWR_CFG_.POLICY_TAB);
    if (sh && sh.getLastRow() >= 2) {
      var vals = sh.getRange(2, 1, Math.min(20, sh.getLastRow() - 1), 2).getDisplayValues();
      for (var i = 0; i < vals.length; i++) {
        if (smyk264cwr_clean_(vals[i][0]).toUpperCase() === 'REVIVAL_EXTRA_FEE_RULE') {
          var v = smyk264cwr_clean_(vals[i][1]).toUpperCase();
          if (v) rule = v;
          break;
        }
      }
    }
    CacheService.getScriptCache().put(SMYK_V264_CWR_CFG_.POLICY_CACHE_KEY, rule, 600);
  } catch (_e1) {}
  return rule;
}

function smyk264cwr_computeRevocationExtraFee_(origTotalFees) {
  var base = Math.max(0, Math.round(smyk264cwr_num_(origTotalFees)));
  var tenPct = Math.round(base * 0.10);
  var rule = smyk264cwr_getRevivalSurchargeRuleCached_();
  var extra = Math.max(tenPct, 1000);
  if (rule === 'LOWER_OF_10PCT_OR_1000') extra = base > 0 ? Math.min(tenPct, 1000) : 1000;
  else if (rule === 'FLAT_1000') extra = 1000;
  else if (rule === 'FLAT_10PCT') extra = tenPct;
  return {
    origTotalFees: base,
    tenPctFee: tenPct,
    flat1000Fee: 1000,
    extraFeeRs: extra,
    minRevivedTotalFees: base + extra,
    ruleCode: rule,
    ruleDisplay: '10% (Rs.' + tenPct.toLocaleString('en-IN') + ') or Rs.1,000 -> +Rs.' + extra.toLocaleString('en-IN')
  };
}

function smyk264cwr_recoverOriginalTotalFees_(sh, rowNum, enrolId, curTotalFees, curRecdFees, optBatchCtx) {
  if (optBatchCtx) {
    var eidFast = smyk264cwr_normEnrol_(enrolId);
    var cTotFast = Math.max(0, Math.round(smyk264cwr_num_(curTotalFees)));
    var cRecFast = Math.max(0, Math.round(smyk264cwr_num_(curRecdFees)));
    var savedFast = Math.max(0, Math.round(smyk264cwr_num_(optBatchCtx.rowOrigFee)));
    if (savedFast > cRecFast && savedFast >= cTotFast) return savedFast;
    if (cTotFast > cRecFast) return cTotFast;
    if (eidFast && optBatchCtx.woOrigMap && optBatchCtx.woOrigMap[eidFast] > cRecFast) return optBatchCtx.woOrigMap[eidFast];
    if (eidFast && optBatchCtx.newFormOrigMap && optBatchCtx.newFormOrigMap[eidFast] > cRecFast) return optBatchCtx.newFormOrigMap[eidFast];
    return Math.max(savedFast, cTotFast, cRecFast);
  }
  var eid = smyk264cwr_normEnrol_(enrolId);
  var curTot = Math.max(0, Math.round(smyk264cwr_num_(curTotalFees)));
  var curRecd = Math.max(0, Math.round(smyk264cwr_num_(curRecdFees)));
  var savedOrig = 0;
  try {
    if (sh && sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_ORIG_FEES) {
      savedOrig = Math.round(smyk264cwr_num_(sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_ORIG_FEES).getValue()));
    }
  } catch (_e0) {}
  if (savedOrig > curRecd && savedOrig >= curTot) return savedOrig;
  if (curTot > curRecd) return curTot;

  // Fallback 1: Check _Cancellation_WriteOff_Ledger in Hub
  if (eid) {
    try {
      var hubSS = smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.HUB_SS_ID, 'HUB', 'Samyak One Portal Hub');
      var woSh = hubSS.getSheetByName(SMYK_V264_CWR_CFG_.WRITEOFF_LEDGER_TAB);
      if (woSh && woSh.getLastRow() >= 2) {
        var lr = woSh.getLastRow();
        var sR = Math.max(2, lr - 400);
        var wVals = woSh.getRange(sR, 3, lr - sR + 1, 13).getDisplayValues();
        for (var i = wVals.length - 1; i >= 0; i--) {
          if (smyk264cwr_normEnrol_(wVals[i][0]) === eid) {
            var gross = Math.round(smyk264cwr_num_(wVals[i][12]));
            if (gross > curRecd) return gross;
          }
        }
      }
    } catch (_e1) {}

    // Fallback 2: Check 2026 Fees Received Form -> NEW (Col P = idx 15 Total Fees, Col Q = idx 16 Enrol ID)
    try {
      var feeSS = smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.FEES_FORM_SS_ID, 'FEES_FORM', '2026 Fees Received Form');
      var nSh = feeSS.getSheetByName('NEW');
      if (nSh && nSh.getLastRow() >= 2) {
        var nLr = nSh.getLastRow();
        var nVals = nSh.getRange(2, 16, nLr - 1, 2).getDisplayValues();
        for (var j = nVals.length - 1; j >= 0; j--) {
          if (smyk264cwr_normEnrol_(nVals[j][1]) === eid) {
            var nf = Math.round(smyk264cwr_num_(nVals[j][0]));
            if (nf > curRecd) return nf;
          }
        }
      }
    } catch (_e2) {}
  }
  return Math.max(savedOrig, curTot, curRecd);
}

// ----------------------------------------------------------------------------
// 3. MASTER DATA + STUDENT SHEET + LEDGER ATOMIC EXECUTION HELPERS
// ----------------------------------------------------------------------------

function smyk264cwr_syncStudentSheetRowState_(enrolId, opts) {
  var eid = smyk264cwr_normEnrol_(enrolId);
  if (!eid) return false;
  var o = opts || {};
  try {
    if (o.preloadedStSh && o.preloadedRowsByEid) {
      var stShFast = o.preloadedStSh;
      var rowNums = o.preloadedRowsByEid[eid] || [];
      for (var k = 0; k < rowNums.length; k++) {
        var rn = rowNums[k];
        if (o.zeroOutDue) {
          stShFast.getRange(rn, 7, 1, 5).setValues([[0, '', '', '', '']]);
          if (o.netTotalFees !== undefined) stShFast.getRange(rn, 17).setValue(o.netTotalFees);
          if (o.pctPaid !== undefined) stShFast.getRange(rn, 6).setValue(o.pctPaid);
          stShFast.getRange(rn, 28).setValue('Cancelled');
          if (o.expertName) stShFast.getRange(rn, 31).setValue(o.expertName);
          if (o.expertConf !== undefined) stShFast.getRange(rn, 32).setValue(o.expertConf);
        } else if (o.counselorCancelRequestOnly) {
          stShFast.getRange(rn, 28).setValue('Cancelled');
        }
      }
      return rowNums.length > 0;
    }
    var stSS = smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.STUDENT_SS_ID, 'STUDENT', 'SAMYAK STUDENT SHEET');
    var stSh = stSS.getSheetByName('Students');
    if (!stSh || stSh.getLastRow() < 2) return false;
    var lr = stSh.getLastRow();
    var ids = stSh.getRange(2, 15, lr - 1, 1).getDisplayValues();
    var updated = false;
    for (var i = 0; i < ids.length; i++) {
      if (smyk264cwr_normEnrol_(ids[i][0]) === eid) {
        var rNum = i + 2;
        if (o.zeroOutDue) {
          stSh.getRange(rNum, 7).setValue(0); // Col G: Total Due = 0
          stSh.getRange(rNum, 8, 1, 4).clearContent(); // Col H:K installments cleared
          if (o.netTotalFees !== undefined) stSh.getRange(rNum, 17).setValue(o.netTotalFees);
          if (o.pctPaid !== undefined) stSh.getRange(rNum, 6).setValue(o.pctPaid);
          stSh.getRange(rNum, 28).setValue('Cancelled'); // Col AB: Counselor Confirmation
          if (o.expertName) stSh.getRange(rNum, 31).setValue(o.expertName); // Col AE
          if (o.expertConf !== undefined) stSh.getRange(rNum, 32).setValue(o.expertConf); // Col AF
        } else if (o.counselorCancelRequestOnly) {
          stSh.getRange(rNum, 28).setValue('Cancelled');
        } else if (o.reviveRow) {
          if (o.revivedTotalFees !== undefined) stSh.getRange(rNum, 17).setValue(o.revivedTotalFees);
          if (o.newDueRs !== undefined) {
            stSh.getRange(rNum, 7).setValue(o.newDueRs);
            stSh.getRange(rNum, 8).setValue(o.newDueRs > 0 ? o.newDueRs : 0);
            if (o.nextInstDate) stSh.getRange(rNum, 9).setValue(o.nextInstDate);
          }
          stSh.getRange(rNum, 28).setValue(o.counselorConfAfter || 'Soon Pay');
          var curExp = smyk264cwr_clean_(stSh.getRange(rNum, 32).getDisplayValue());
          if (/cancel/i.test(curExp)) stSh.getRange(rNum, 32).setValue(o.expertConfAfter || 'Soon Pay');
        }
        updated = true;
      }
    }
    return updated;
  } catch (_eSt) {
    return false;
  }
}

function smyk264cwr_appendWriteOffLedgerSafe_(entry) {
  try {
    var ledgers = (entry && entry.preloadedLedgers) ? entry.preloadedLedgers : smyk264cwr_ensureHubLedgers_();
    var woSh = ledgers.woSh;
    var eid = smyk264cwr_normEnrol_(entry.enrolId);
    // Avoid duplicate active write-off row on same day for same enrolment ID
    var lr = woSh.getLastRow();
    if (lr >= 2 && eid) {
      var checkStart = Math.max(2, lr - 80);
      var recent = woSh.getRange(checkStart, 2, lr - checkStart + 1, 12).getDisplayValues();
      var todayTag = smyk264cwr_todayDdMmm_();
      for (var i = recent.length - 1; i >= 0; i--) {
        if (smyk264cwr_normEnrol_(recent[i][1]) === eid && String(recent[i][0] || '').indexOf(todayTag) !== -1) {
          return recent[i][0];
        }
      }
    }
    var woId = 'CWO-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd-HHmmss') + '-' + Math.floor(100 + Math.random() * 899);
    var row = [
      woId,
      smyk264cwr_nowIstFmt_(),
      eid,
      entry.studentName || '',
      entry.mobileMasked || '',
      entry.doj || '',
      entry.branch || '',
      entry.course || '',
      entry.admissionsRef || '',
      entry.newFormRef || 'Portal-Auto-V264',
      entry.counselor || '-',
      entry.faculty || '-',
      entry.exitStatus || 'Dropped (Fee Forfeited)',
      entry.reason || 'Auto Cancellation & Write-Off',
      Math.round(smyk264cwr_num_(entry.grossBookedRs)),
      Math.round(smyk264cwr_num_(entry.retainedRs)),
      0,
      Math.max(0, Math.round(smyk264cwr_num_(entry.writeOffRs))),
      0
    ];
    if (lr >= 2 && smyk264cwr_clean_(woSh.getRange(lr, 1).getDisplayValue()).toUpperCase().indexOf('TOTAL') === 0) {
      woSh.insertRowBefore(lr);
      woSh.getRange(lr, 1, 1, row.length).setValues([row]);
    } else {
      woSh.appendRow(row);
    }
    return woId;
  } catch (_eWo) {
    return '';
  }
}

function smyk264cwr_appendRevokeLedgerSafe_(entry) {
  try {
    var ledgers = smyk264cwr_ensureHubLedgers_();
    var revSh = ledgers.revSh;
    var revId = 'REV-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd-HHmmss') + '-' + Math.floor(100 + Math.random() * 899);
    revSh.appendRow([
      revId,
      smyk264cwr_nowIstFmt_(),
      smyk264cwr_normEnrol_(entry.enrolId),
      entry.studentName || '',
      entry.branch || '',
      entry.isBrandOwned ? 'Brand-Owned' : 'Partner',
      entry.channel || 'PAID_DUE_REVOKE',
      Math.round(smyk264cwr_num_(entry.origTotalFees)),
      Math.round(smyk264cwr_num_(entry.extraFeeRs)),
      Math.round(smyk264cwr_num_(entry.revivedTotalFees)),
      Math.round(smyk264cwr_num_(entry.earlierRecd)),
      Math.round(smyk264cwr_num_(entry.paidNow)),
      entry.receiptNo || '-',
      Math.max(0, Math.round(smyk264cwr_num_(entry.balanceAfter))),
      entry.actorLabel || '',
      entry.remarks || ''
    ]);
    return revId;
  } catch (_eRv) {
    return '';
  }
}

function smyk264cwr_bustStudentAndWaterfallCaches_(enrolId) {
  var eid = smyk264cwr_normEnrol_(enrolId);
  try {
    var c = CacheService.getScriptCache();
    if (eid) c.remove('SMYK_SID81_' + eid);
    c.remove('SMYK_REV_WATERFALL_DASH_V227');
    c.remove('SMYK_PRIO_ACT_V261_HUB_COUNTS');
  } catch (_e0) {}
  try { if (typeof invalidateAdmissionsSnapshotCacheV7_ === 'function') invalidateAdmissionsSnapshotCacheV7_(); } catch (_e1) {}
  try { if (typeof smyk257_invalidateUnifiedNewDueCaches_ === 'function') smyk257_invalidateUnifiedNewDueCaches_(); } catch (_e2) {}
}

/**
 * Executes complete atomic Master Data cancellation + Rs.0 due write-off across:
 *   1. Admissions-2026 (locks Col BH Original Total Fees, sets Col N = Col Q, Col B = 0, clears R:U, Status/Journey = Cancelled)
 *   2. SAMYAK STUDENT SHEET -> Students (Total Due = 0, clears H:K, marks Cancelled)
 *   3. Samyak One Portal Hub -> _Cancellation_WriteOff_Ledger & _Log
 */
function smyk264cwr_executeMasterAutoCancelAndWriteOff_(params) {
  var p = params || {};
  var sh = p.sh;
  var rowNum = p.rowNumber;
  var tabName = p.tabName || (sh ? sh.getName() : 'Samyak');
  if (typeof ensureJourneyColumnsOnTab_ === 'function') ensureJourneyColumnsOnTab_(sh);

  var maxCol = Math.max(78, sh.getMaxColumns());
  var coreRow = sh.getRange(rowNum, 1, 1, 26).getValues()[0];
  var stuName = smyk264cwr_clean_(coreRow[0]);
  var dojDisp = smyk264cwr_clean_(sh.getRange(rowNum, 5).getDisplayValue());
  var branch = smyk264cwr_clean_(coreRow[5]);
  var mobMasked = smyk264cwr_maskPhone_(coreRow[8] || coreRow[7]);
  var course = smyk264cwr_clean_(coreRow[10]);
  var faculty = smyk264cwr_clean_(coreRow[12]) || '-';
  var curTot = Math.max(0, Math.round(smyk264cwr_num_(coreRow[13])));
  var enrolId = smyk264cwr_normEnrol_(coreRow[14] || p.enrolId);
  var curRecd = Math.max(0, Math.round(smyk264cwr_num_(coreRow[16])));
  var counselor = smyk264cwr_clean_(coreRow[24]) || '-';

  var origToLock = smyk264cwr_recoverOriginalTotalFees_(sh, rowNum, enrolId, curTot, curRecd, p.batchCtx || null);
  var writeOffAmt = Math.max(0, origToLock - curRecd);
  var todayFmt = smyk264cwr_todayDdMmm_();
  var reasonNote = smyk264cwr_clean_(p.reasonNote) || (p.isPartner ? 'Partner Counselor Marked Cancelled — Auto Write-Off to Rs.0' : 'Counselor Marked Cancelled');
  var verifiedByNote = smyk264cwr_clean_(p.verifiedByNote) || ('Confirmed by ' + (p.actorLabel || 'Portal'));

  var setCellFn = (typeof setCellNoRestriction_ === 'function')
    ? setCellNoRestriction_
    : function(s, r, c, v) { s.getRange(r, c).setValue(v); };
  var writeRowFn = (typeof writeRowNoRestriction_ === 'function')
    ? writeRowNoRestriction_
    : function(s, r, c, arr) { s.getRange(r, c, 1, arr.length).setValues([arr]); };

  // 1. Lock Original Total Fees in Col BH (60), set Total Fees (14) = Recd (17), Due (2) = 0, clear R:U
  setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_ORIG_FEES, origToLock);
  setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_TOTAL_FEES, curRecd);
  if (!sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_DUE).getFormula()) {
    setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_DUE, 0);
  }
  var cFormula = sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_PCT).getFormula();
  if (!cFormula) {
    setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_PCT, curRecd > 0 ? '100%' : '0%');
  } else if (curRecd === 0 && cFormula.toUpperCase().indexOf('IFERROR') === -1) {
    sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_PCT).setFormula('=IFERROR(Q' + rowNum + '/N' + rowNum + ',0)');
  }
  sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_INST1_AMT, 1, 4).clearContent();
  setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_STATUS, 'Cancelled');
  writeRowFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_JOURNEY, ['Cancelled', todayFmt, origToLock, reasonNote, verifiedByNote]);

  if (maxCol >= SMYK_V264_CWR_CFG_.COL_EXPERT_CONF) {
    setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_COUNS_CONF, 'Cancelled');
    if (!p.isPartner) {
      if (p.expertName) setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_DUE_EXPERT, p.expertName);
      setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_EXPERT_CONF, 'Cancelled');
    }
  }

  // 2. Sync SAMYAK STUDENT SHEET -> Students to Rs.0 Due
  smyk264cwr_syncStudentSheetRowState_(enrolId, {
    zeroOutDue: true,
    netTotalFees: curRecd,
    pctPaid: curRecd > 0 ? 1 : 0,
    expertName: p.isPartner ? '' : (p.expertName || ''),
    expertConf: p.isPartner ? undefined : 'Cancelled',
    preloadedStSh: p.batchCtx ? p.batchCtx.stSh : null,
    preloadedRowsByEid: p.batchCtx ? p.batchCtx.stRowsByEid : null
  });

  // 3. Record Write-Off to Rs.0 in _Cancellation_WriteOff_Ledger
  var woId = smyk264cwr_appendWriteOffLedgerSafe_({
    preloadedLedgers: p.batchCtx ? p.batchCtx.ledgers : null,
    enrolId: enrolId,
    studentName: stuName,
    mobileMasked: mobMasked,
    doj: dojDisp,
    branch: branch,
    course: course,
    admissionsRef: tabName + '!R' + rowNum,
    counselor: counselor,
    faculty: faculty,
    exitStatus: p.isPartner ? 'Partner Cancelled (Zero Write-Off)' : 'Expert Cancelled (HQ Due Confirmed)',
    reason: reasonNote + ' | ' + verifiedByNote,
    grossBookedRs: origToLock,
    retainedRs: curRecd,
    writeOffRs: writeOffAmt
  });

  // 4. Update fast student delta cache & audit log
  try {
    if (typeof recordStudentDeltaPatchV90_ === 'function' && enrolId) {
      recordStudentDeltaPatchV90_(enrolId, {
        sourceTab: tabName,
        rowNumber: rowNum,
        totalFeesNum: curRecd,
        totalRecdNum: curRecd,
        totalDueNum: 0,
        journeyStage: 'Cancelled',
        stageUpdatedOn: todayFmt,
        appliedUpdates: { '28': 'Cancelled', '30': p.isPartner ? '' : 'Cancelled' },
        touchedToday: true
      });
    }
  } catch (_eD) {}

  try {
    if (typeof appendPortalAuditLogsAtomic_ === 'function') {
      appendPortalAuditLogsAtomic_(null, [[
        smyk264cwr_nowIstFmt_(),
        todayFmt,
        p.isPartner ? 'Partner Auto Write-Off (Rs.0)' : 'HQ Expert Due Auto-Cancel',
        p.actorLabel || 'System',
        enrolId,
        stuName,
        branch,
        'Master Data Cancelled',
        'Orig: Rs.' + origToLock + ' | Retained: Rs.' + curRecd + ' | Write-Off: Rs.' + writeOffAmt + ' -> Due Rs.0'
      ]]);
    }
  } catch (_eL) {}

  if (!p.skipCacheBust) smyk264cwr_bustStudentAndWaterfallCaches_(enrolId);
  return {
    ok: true,
    finalCancelled: true,
    writeOffId: woId,
    enrolId: enrolId,
    studentName: stuName,
    branch: branch,
    origTotalFeesRs: origToLock,
    retainedFeesRs: curRecd,
    writeOffRs: writeOffAmt,
    dueAfterRs: 0,
    journeyStage: 'Cancelled',
    stageUpdatedOn: todayFmt
  };
}

/**
 * Executes Admin-Authorized Revocation (via Correction Approval OR Direct Admin Revoke)
 * without requiring upfront Due Fee payment, restoring Original Total Fees (+ optional extra fee).
 */
function smyk264cwr_executeAdminOrCorrectionRevoke_(params) {
  var p = params || {};
  var admSS = typeof openPortalSheet_ === 'function' ? openPortalSheet_('ADMISSIONS') : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
  var loc = locateAdmissionsStudentRow_(admSS, p.sourceTab || '', p.rowNumber || 0, smyk264cwr_normEnrol_(p.enrolId));
  if (!loc || !loc.sh) {
    throw new Error('Student Enrolment ID "' + smyk264cwr_clean_(p.enrolId) + '" was not found in Admissions-2026.');
  }
  var sh = loc.sh;
  var rowNum = loc.rowNumber;
  var tabName = loc.tabName || sh.getName();
  if (typeof ensureJourneyColumnsOnTab_ === 'function') ensureJourneyColumnsOnTab_(sh);

  var coreVals = sh.getRange(rowNum, 1, 1, 21).getValues()[0];
  var coreForms = sh.getRange(rowNum, 2, 1, 2).getFormulas()[0];
  var stuName = smyk264cwr_clean_(coreVals[0]);
  var branch = smyk264cwr_clean_(coreVals[5]);
  var curTot = Math.round(smyk264cwr_num_(coreVals[13]));
  var enrolId = smyk264cwr_normEnrol_(coreVals[14] || p.enrolId);
  var earlierRecd = Math.round(smyk264cwr_num_(coreVals[16]));
  var isBrandOwned = smyk264cwr_isBrandOwnedBranch_(branch);

  var origTotal = smyk264cwr_recoverOriginalTotalFees_(sh, rowNum, enrolId, curTot, earlierRecd);
  var quote = smyk264cwr_computeRevocationExtraFee_(origTotal);

  var applyExtra = p.waiveExtraFee === true ? false : true;
  var customTot = Math.round(smyk264cwr_num_(p.customRevivedTotalFees));
  var revivedTotal = customTot > earlierRecd
    ? customTot
    : (applyExtra ? quote.minRevivedTotalFees : Math.max(origTotal, earlierRecd));
  var extraAdded = Math.max(0, revivedTotal - origTotal);
  var newDue = Math.max(0, revivedTotal - earlierRecd);
  var newPct = revivedTotal > 0 ? Math.round((earlierRecd / revivedTotal) * 100) + '%' : '100%';
  var todayFmt = smyk264cwr_todayDdMmm_();

  var setCellFn = (typeof setCellNoRestriction_ === 'function')
    ? setCellNoRestriction_
    : function(s, r, c, v) { s.getRange(r, c).setValue(v); };
  var writeRowFn = (typeof writeRowNoRestriction_ === 'function')
    ? writeRowNoRestriction_
    : function(s, r, c, arr) { s.getRange(r, c, 1, arr.length).setValues([arr]); };

  setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_ORIG_FEES, origTotal);
  setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_TOTAL_FEES, revivedTotal);
  if (!coreForms[0]) setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_DUE, newDue);
  if (tabName !== 'Distance' && !coreForms[1]) setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_PCT, newPct);
  setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_STATUS, newDue > 0 ? 'In Process' : 'In Process');
  if (newDue > 0) {
    writeRowFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_INST1_AMT, [newDue, p.nextInstDate || '', '', '']);
  } else {
    writeRowFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_INST1_AMT, [0, '', '', '']);
  }
  writeRowFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_JOURNEY, [
    'Course In Process',
    todayFmt,
    origTotal,
    'Revoked by Admin: ' + (p.reason || 'Approved'),
    p.actorLabel || 'Admin'
  ]);
  if (sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_EXPERT_CONF) {
    var cConf = smyk264cwr_clean_(sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).getDisplayValue());
    var eConf = smyk264cwr_clean_(sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_EXPERT_CONF).getDisplayValue());
    if (/cancel/i.test(cConf)) setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_COUNS_CONF, 'Soon Pay');
    if (/cancel/i.test(eConf)) setCellFn(sh, rowNum, SMYK_V264_CWR_CFG_.COL_EXPERT_CONF, 'Soon Pay');
  }

  smyk264cwr_syncStudentSheetRowState_(enrolId, {
    reviveRow: true,
    revivedTotalFees: revivedTotal,
    newDueRs: newDue,
    nextInstDate: p.nextInstDate || '',
    counselorConfAfter: 'Soon Pay',
    expertConfAfter: 'Soon Pay'
  });

  var revId = smyk264cwr_appendRevokeLedgerSafe_({
    enrolId: enrolId,
    studentName: stuName,
    branch: branch,
    isBrandOwned: isBrandOwned,
    channel: p.channel || 'DIRECT_ADMIN_REVOKE',
    origTotalFees: origTotal,
    extraFeeRs: extraAdded,
    revivedTotalFees: revivedTotal,
    earlierRecd: earlierRecd,
    paidNow: 0,
    receiptNo: 'ADMIN-AUTH',
    balanceAfter: newDue,
    actorLabel: p.actorLabel || 'Admin',
    remarks: p.reason || ''
  });

  try {
    if (typeof recordStudentDeltaPatchV90_ === 'function') {
      recordStudentDeltaPatchV90_(enrolId, {
        sourceTab: tabName,
        rowNumber: rowNum,
        totalFeesNum: revivedTotal,
        totalRecdNum: earlierRecd,
        totalDueNum: newDue,
        pctDisp: newPct,
        journeyStage: 'Course In Process',
        stageUpdatedOn: todayFmt,
        appliedUpdates: { '28': 'Soon Pay', '30': 'Soon Pay' },
        touchedToday: true
      });
    }
  } catch (_eD) {}

  smyk264cwr_bustStudentAndWaterfallCaches_(enrolId);
  return {
    ok: true,
    revokeId: revId,
    enrolId: enrolId,
    studentName: stuName,
    branch: branch,
    origTotalFeesRs: origTotal,
    extraFeeAddedRs: extraAdded,
    revivedTotalFeesRs: revivedTotal,
    earlierRecdRs: earlierRecd,
    newBalanceDueRs: newDue,
    journeyStage: 'Course In Process',
    message: 'Revoked cancellation for ' + stuName + ' (' + enrolId + ')! Total Fees: Rs.' + revivedTotal.toLocaleString('en-IN') + ' | Balance Due: Rs.' + newDue.toLocaleString('en-IN') + '.'
  };
}

// ----------------------------------------------------------------------------
// 4. PUBLIC PORTAL RPCs FOR DIRECT ADMIN REVOKE & HQ EXPERT DUE QUEUE
// ----------------------------------------------------------------------------

function adminRevokeCancelledAdmissionV264(creds, payload) {
  var user = authenticateUser_(creds);
  if (!smyk264cwr_isAdminUser_(user)) {
    throw new Error('Only Administrators (CMD / Superadmin or Sub-Admins) can revoke a cancelled admission without immediate Due Fee payment.');
  }
  var p = payload || {};
  var eid = smyk264cwr_normEnrol_(p.enrolId);
  var reason = smyk264cwr_clean_(p.reason);
  if (!eid) throw new Error('Student Enrolment ID is required.');
  if (!reason || reason.length < 5) throw new Error('Please enter a brief Admin revocation note (at least 5 characters).');

  return smyk264cwr_executeAdminOrCorrectionRevoke_({
    enrolId: eid,
    sourceTab: smyk264cwr_clean_(p.sourceTab),
    rowNumber: parseInt(p.rowNumber, 10) || 0,
    waiveExtraFee: Boolean(p.waiveExtraFee),
    customRevivedTotalFees: p.customRevivedTotalFees,
    nextInstDate: smyk264cwr_clean_(p.nextInstDate),
    channel: 'DIRECT_ADMIN_REVOKE',
    actorLabel: (user.staffName || user.email) + ' (' + user.email + ')',
    reason: reason
  });
}

function getCancellationAndRevokeQueueV264(creds) {
  var user = authenticateUser_(creds);
  var isExpertDue = smyk264cwr_isHqExpertDueUser_(user);
  var isAdmin = smyk264cwr_isAdminUser_(user);
  var allowedMap = typeof toLowerMap_ === 'function' ? toLowerMap_(user.allowedBranches || []) : {};

  var pendingExpertQueue = [];
  var recentCancelled = [];
  try {
    var snapHit = typeof getGzipChunkedCacheV130_ === 'function' ? getGzipChunkedCacheV130_('SMYK_ACT_GZ_V172') : null;
    if (snapHit && snapHit.text) {
      var parsed = JSON.parse(snapHit.text);
      var rows = (parsed && Array.isArray(parsed.rows)) ? parsed.rows : (Array.isArray(parsed) ? parsed : []);
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (!r || !r.enrolId) continue;
        var br = smyk264cwr_clean_(r.branch);
        if (!user.canViewAllBranches && !allowedMap[br.toLowerCase()]) continue;
        var cells = r.cells || [];
        var cConf = smyk264cwr_clean_(cells[26] || '');
        var eConf = smyk264cwr_clean_(cells[28] || '');
        var stg = smyk264cwr_clean_(r.journeyStage);
        var isBo = smyk264cwr_isBrandOwnedBranch_(br);
        if (isBo && stg !== 'Cancelled' && !r.isCancelled && (stg === 'Cancel Requested' || cConf.toLowerCase() === 'cancelled')) {
          pendingExpertQueue.push({
            enrolId: r.enrolId,
            name: r.name,
            branch: br,
            course: r.course,
            doj: r.dojDisp || r.isoDoj || '',
            totalFees: r.totalFeesNum || 0,
            recdFees: r.totalRecdNum || 0,
            dueFees: r.totalDueNum || 0,
            counselorConf: cConf || 'Cancelled',
            expertConf: eConf || 'Pending',
            sourceTab: r.sourceTab || 'Samyak',
            rowNumber: r.rowNumber || 0
          });
        } else if ((stg === 'Cancelled' || r.isCancelled) && recentCancelled.length < 40) {
          var origF = smyk264cwr_num_(r.originalTotalFees) || smyk264cwr_num_(r.totalFeesNum);
          var q = smyk264cwr_computeRevocationExtraFee_(origF);
          recentCancelled.push({
            enrolId: r.enrolId,
            name: r.name,
            branch: br,
            isBrandOwned: isBo,
            course: r.course,
            origTotalFees: origF,
            recdFees: r.totalRecdNum || 0,
            extraFeeRs: q.extraFeeRs,
            minRevivedTotalFees: q.minRevivedTotalFees,
            sourceTab: r.sourceTab || 'Samyak',
            rowNumber: r.rowNumber || 0
          });
        }
      }
    }
  } catch (_eSnap) {}

  return {
    ok: true,
    version: SMYK_V264_CWR_CFG_.VERSION,
    isHqExpertDue: isExpertDue,
    isAdmin: isAdmin,
    surchargeRule: smyk264cwr_getRevivalSurchargeRuleCached_(),
    pendingExpertQueue: pendingExpertQueue,
    recentCancelled: recentCancelled
  };
}

// ----------------------------------------------------------------------------
// 5. INSTALL NON-HOISTED IIFE WRAPPERS ON ALL PORTAL CANCELLATION & REVOKE HOOKS
// ----------------------------------------------------------------------------

(function installCancelWriteOffAndRevokeEngineV264_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (g.V205_BLOCKED_TOOLBAR_FNS_) {
    g.V205_BLOCKED_TOOLBAR_FNS_.adminRevokeCancelledAdmissionV264 = 1;
    g.V205_BLOCKED_TOOLBAR_FNS_.getCancellationAndRevokeQueueV264 = 1;
  }

  // A0. Universal Lock Release Shim (heals Z5A non-blocking shard lock missing .releaseLock())
  function smyk264cwr_ensureLockMethods_(lk) {
    if (!lk || (typeof lk !== 'object' && typeof lk !== 'function')) {
      return {
        acquired: false,
        release: function() {},
        releaseLock: function() {},
        hasLock: function() { return false; }
      };
    }
    if (typeof lk.releaseLock !== 'function') {
      lk.releaseLock = function() {
        try { if (typeof lk.release === 'function') return lk.release(); } catch (_eRl) {}
      };
    }
    if (typeof lk.release !== 'function') {
      lk.release = function() {
        try { if (typeof lk.releaseLock === 'function') return lk.releaseLock(); } catch (_eRl2) {}
      };
    }
    return lk;
  }

  ['acquireNonBlockingShardLockV240_', 'acquireScopedFastLock_', 'acquireAtomicQueueLockV90_', 'acquireSmoothLock_'].forEach(function(lkFn) {
    if (typeof g[lkFn] === 'function' && !g[lkFn].__smyk264cwrLk) {
      g[lkFn] = (function(_origLk) {
        return function() {
          return smyk264cwr_ensureLockMethods_(_origLk.apply(this, arguments));
        };
      })(g[lkFn]);
      g[lkFn].__smyk264cwrLk = true;
    }
  });

  // A. Add 'revokeCancelledAdmission' into CORR_CFG.FIELDS (SAFE tier so both CMD & Sub-Admins can approve!)
  try {
    if (typeof CORR_CFG === 'object' && CORR_CFG && Array.isArray(CORR_CFG.FIELDS)) {
      var hasRevField = false;
      for (var cf = 0; cf < CORR_CFG.FIELDS.length; cf++) {
        if (CORR_CFG.FIELDS[cf] && CORR_CFG.FIELDS[cf].key === 'revokeCancelledAdmission') {
          hasRevField = true;
          break;
        }
      }
      if (!hasRevField) {
        CORR_CFG.FIELDS.push({
          key: 'revokeCancelledAdmission',
          label: 'Revoke Cancelled Admission (Admin Approval — Without Immediate Payment)',
          tier: 'SAFE',
          inputType: 'text',
          admCol: 12,
          stuCol: 0,
          dueCol: 0
        });
      }
    }
  } catch (_eCf) {}

  // B. Strictly gate canApproveBrandCancellation_ to HQ Expert Due ONLY
  if (typeof g.canApproveBrandCancellation_ === 'function' && !g.canApproveBrandCancellation_.__smyk264cwr) {
    g.canApproveBrandCancellation_ = function(user) {
      return smyk264cwr_isHqExpertDueUser_(user);
    };
    g.canApproveBrandCancellation_.__smyk264cwr = true;
  }

  // C. Wrap applySingleStudentRecordUpdate_ (intercepts vCol 28 Counselor Confirmation & vCol 30 Expert Confirmation!)
  if (typeof g.applySingleStudentRecordUpdate_ === 'function' && !g.applySingleStudentRecordUpdate_.__smyk264cwr) {
    g.applySingleStudentRecordUpdate_ = (function(_origApplySingle) {
      return function(user, perms, isCounselorOnly, allowedMap, boMapUpd, admSS, payload, outLogs) {
        var upd = (payload && payload.updates) ? payload.updates : {};
        var raw28 = upd.hasOwnProperty('28') ? smyk264cwr_clean_(upd['28']) : (upd.hasOwnProperty(28) ? smyk264cwr_clean_(upd[28]) : null);
        var raw30 = upd.hasOwnProperty('30') ? smyk264cwr_clean_(upd['30']) : (upd.hasOwnProperty(30) ? smyk264cwr_clean_(upd[30]) : null);
        var wantsCounsCancel = raw28 !== null && raw28.toLowerCase() === 'cancelled';
        var wantsExpertCancel = raw30 !== null && raw30.toLowerCase() === 'cancelled';

        var loc = null;
        if (wantsCounsCancel || wantsExpertCancel) {
          var expId = smyk264cwr_normEnrol_(payload && payload.enrolId);
          var prefTab = smyk264cwr_clean_(payload && payload.sourceTab) || 'Samyak';
          var rn = parseInt(payload && payload.rowNumber, 10) || 0;
          loc = locateAdmissionsStudentRow_(admSS, prefTab, rn, expId);
          if (!loc || !loc.sh) {
            throw new Error('Student Enrolment ID "' + expId + '" was not found in Admissions-2026.');
          }
        }

        if (wantsExpertCancel) {
          // RULE 1A: ONLY HQ Expert Due can mark Expert Cancel
          if (!smyk264cwr_isHqExpertDueUser_(user)) {
            throw new Error('Only HQ Expert Due team members can confirm Expert Cancellation.');
          }
          // RULE 1B: Must ALREADY be marked Cancelled by Branch Counselor!
          var shCheck = loc.sh;
          var rCheck = loc.rowNumber;
          if (typeof ensureJourneyColumnsOnTab_ === 'function') ensureJourneyColumnsOnTab_(shCheck);
          var jStageCur = smyk264cwr_clean_(shCheck.getRange(rCheck, SMYK_V264_CWR_CFG_.COL_JOURNEY).getDisplayValue());
          var cConfCur = shCheck.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_COUNS_CONF
            ? smyk264cwr_clean_(shCheck.getRange(rCheck, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).getDisplayValue())
            : '';
          var counselorMarkedCancel = (
            wantsCounsCancel ||
            cConfCur.toLowerCase() === 'cancelled' ||
            jStageCur === 'Cancel Requested'
          );
          if (!counselorMarkedCancel) {
            throw new Error('HQ Expert Due can only Expert-Cancel admissions that are first marked Cancelled by the Branch Counselor.');
          }
        }

        // Run standard field update first (flushing batch collector immediately if auto-cancel/stage transition follows)
        var savedBatchCollector = null;
        if ((wantsCounsCancel || wantsExpertCancel) && payload && Array.isArray(payload._v4BatchCollector)) {
          savedBatchCollector = payload._v4BatchCollector;
          delete payload._v4BatchCollector;
        }

        var baseRes = _origApplySingle.call(this, user, perms, isCounselorOnly, allowedMap, boMapUpd, admSS, payload, outLogs);

        if (savedBatchCollector) {
          payload._v4BatchCollector = savedBatchCollector;
        }

        if ((wantsCounsCancel || wantsExpertCancel) && loc && loc.sh) {
          var sh = loc.sh;
          var rowNum = loc.rowNumber;
          var tabName = loc.tabName || sh.getName();
          var branch = smyk264cwr_clean_(sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_BRANCH).getDisplayValue());
          var enrolId = smyk264cwr_normEnrol_(sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_ENROL_ID).getDisplayValue() || (payload && payload.enrolId));
          var isBo = smyk264cwr_isBrandOwnedBranch_(branch);
          var actorLbl = smyk264cwr_clean_(user.staffName || user.email) + ' (' + user.email + ')';
          var todayFmt = smyk264cwr_todayDdMmm_();

          if (wantsExpertCancel) {
            // Brand-Owned (or any) Expert Cancel -> Immediate Master Data Auto-Cancellation!
            var expOut = smyk264cwr_executeMasterAutoCancelAndWriteOff_({
              sh: sh,
              rowNumber: rowNum,
              tabName: tabName,
              enrolId: enrolId,
              isPartner: !isBo,
              expertName: smyk264cwr_clean_(user.staffName || user.email),
              actorLabel: actorLbl,
              reasonNote: smyk264cwr_clean_(sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_CANCEL_INFO).getDisplayValue()) || 'Counselor Marked Cancelled',
              verifiedByNote: 'Auto-Cancelled in Master Data by HQ Expert Due ' + smyk264cwr_clean_(user.staffName || user.email) + ' on ' + todayFmt
            });
            baseRes.journeyStage = 'Cancelled';
            baseRes.finalCancelled = true;
            baseRes.message = 'HQ Expert Due Confirmed! ' + expOut.studentName + ' auto-cancelled in Master Data (Due written off to Rs.0).';
          } else if (wantsCounsCancel && !isBo) {
            // RULE 2: Partner Branch Counselor Marks Cancelled -> Immediate Write-Off to Rs.0!
            var ptrOut = smyk264cwr_executeMasterAutoCancelAndWriteOff_({
              sh: sh,
              rowNumber: rowNum,
              tabName: tabName,
              enrolId: enrolId,
              isPartner: true,
              actorLabel: actorLbl,
              reasonNote: 'Partner Counselor Marked Cancelled (' + smyk264cwr_clean_(user.staffName || user.email) + ' on ' + todayFmt + ')',
              verifiedByNote: 'Auto Write-Off to Rs.0 (Partner Branch Policy)'
            });
            baseRes.journeyStage = 'Cancelled';
            baseRes.finalCancelled = true;
            baseRes.message = ptrOut.studentName + ' marked Cancelled — remaining due written off to Rs.0 in Master Data!';
          } else if (wantsCounsCancel && isBo) {
            // Brand-Owned Counselor Marks Cancelled -> Lock Orig Fees & Queue for HQ Expert Due!
            var curTotBo = smyk264cwr_num_(sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_TOTAL_FEES).getValue());
            var curRecdBo = smyk264cwr_num_(sh.getRange(rowNum, SMYK_V264_CWR_CFG_.COL_RECD_FEES).getValue());
            var origBo = smyk264cwr_recoverOriginalTotalFees_(sh, rowNum, enrolId, curTotBo, curRecdBo);
            var writeRowFnBo = (typeof writeRowNoRestriction_ === 'function')
              ? writeRowNoRestriction_
              : function(s, r, c, arr) { s.getRange(r, c, 1, arr.length).setValues([arr]); };
            writeRowFnBo(sh, rowNum, SMYK_V264_CWR_CFG_.COL_JOURNEY, [
              'Cancel Requested',
              todayFmt,
              origBo,
              'Marked Cancelled by Counselor ' + smyk264cwr_clean_(user.staffName || user.email) + ' on ' + todayFmt,
              'Pending HQ Expert Due Cancel'
            ]);
            smyk264cwr_syncStudentSheetRowState_(enrolId, { counselorCancelRequestOnly: true });
            baseRes.journeyStage = 'Cancel Requested';
            baseRes.message = 'Marked Cancel Requested — queued for HQ Expert Due confirmation.';
          }
        }
        return baseRes;
      };
    })(g.applySingleStudentRecordUpdate_);
    g.applySingleStudentRecordUpdate_.__smyk264cwr = true;
  }

  // D. Wrap requestOrExecuteCancellation (Modal Cancel Button)
  if (typeof g.requestOrExecuteCancellation === 'function' && !g.requestOrExecuteCancellation.__smyk264cwr) {
    g.requestOrExecuteCancellation = (function(_origReqCancel) {
      return function(creds, payload) {
        var user = authenticateUser_(creds);
        var p = payload || {};
        // Never allow 1-step directApprove on Brand-Owned unless counselor already marked it AND user is HQ Expert Due
        if (p.directApprove) p.directApprove = false;

        var admSS = typeof openPortalSheet_ === 'function' ? openPortalSheet_('ADMISSIONS') : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
        var expId = smyk264cwr_normEnrol_(p.enrolId);
        var loc = locateAdmissionsStudentRow_(admSS, smyk264cwr_clean_(p.sourceTab) || 'Samyak', parseInt(p.rowNumber, 10) || 0, expId);
        if (loc && loc.sh) {
          var branch = smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_BRANCH).getDisplayValue());
          var isBo = smyk264cwr_isBrandOwnedBranch_(branch);
          var reason = smyk264cwr_clean_(p.reason);
          if (!reason || reason.length < 4) {
            throw new Error('Please enter a clear cancellation reason (at least 4 characters).');
          }
          if (!user.canViewAllBranches && !(typeof toLowerMap_ === 'function' && toLowerMap_(user.allowedBranches)[branch.toLowerCase()])) {
            throw new Error('Access denied for this branch.');
          }
          var todayFmt = smyk264cwr_todayDdMmm_();
          var actorLbl = smyk264cwr_clean_(user.staffName || user.email) + ' (' + user.email + ')';

          if (!isBo) {
            // Partner Branch -> Immediate Master Data Write-Off to Rs.0 + WriteOff Ledger + Student Sheet sync!
            var ptrRes = smyk264cwr_executeMasterAutoCancelAndWriteOff_({
              sh: loc.sh,
              rowNumber: loc.rowNumber,
              tabName: loc.tabName || loc.sh.getName(),
              enrolId: expId,
              isPartner: true,
              actorLabel: actorLbl,
              reasonNote: reason + ' [Partner Counselor ' + smyk264cwr_clean_(user.staffName || user.email) + ' on ' + todayFmt + ']',
              verifiedByNote: 'Auto Write-Off to Rs.0 (Partner Branch Policy)'
            });
            return {
              ok: true,
              journeyStage: 'Cancelled',
              stageUpdatedOn: todayFmt,
              cancelInfo: reason,
              cancelVerifiedBy: 'Auto Write-Off to Rs.0',
              finalCancelled: true,
              writeOffId: ptrRes.writeOffId,
              message: ptrRes.studentName + ' marked Cancelled — remaining due (Rs.' + ptrRes.writeOffRs.toLocaleString('en-IN') + ') written off to Rs.0!'
            };
          } else {
            // Brand-Owned -> Always set Counselor Confirmation = 'Cancelled' + Journey = 'Cancel Requested' for HQ Expert Due
            var resBo = _origReqCancel.call(this, creds, p);
            try {
              if (typeof ensureJourneyColumnsOnTab_ === 'function') ensureJourneyColumnsOnTab_(loc.sh);
              if (loc.sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_COUNS_CONF) {
                loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).setValue('Cancelled');
              }
              smyk264cwr_syncStudentSheetRowState_(expId, { counselorCancelRequestOnly: true });
            } catch (_eBoSync) {}
            return resBo;
          }
        }
        return _origReqCancel.apply(this, arguments);
      };
    })(g.requestOrExecuteCancellation);
    g.requestOrExecuteCancellation.__smyk264cwr = true;
  }

  // E. Wrap reviewBrandOwnedCancellation (Modal Consent by HQ Expert Due ONLY)
  if (typeof g.reviewBrandOwnedCancellation === 'function' && !g.reviewBrandOwnedCancellation.__smyk264cwr) {
    g.reviewBrandOwnedCancellation = (function(_origReviewCancel) {
      return function(creds, payload) {
        var user = authenticateUser_(creds);
        var p = payload || {};
        var decision = smyk264cwr_clean_(p.decision).toUpperCase();

        if (decision === 'APPROVE') {
          if (!smyk264cwr_isHqExpertDueUser_(user)) {
            throw new Error('Only HQ Expert Due team members can confirm Expert Cancellation.');
          }
          var admSS = typeof openPortalSheet_ === 'function' ? openPortalSheet_('ADMISSIONS') : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
          var expId = smyk264cwr_normEnrol_(p.enrolId);
          var loc = locateAdmissionsStudentRow_(admSS, smyk264cwr_clean_(p.sourceTab) || 'Samyak', parseInt(p.rowNumber, 10) || 0, expId);
          if (!loc || !loc.sh) {
            throw new Error('Student Enrolment ID "' + expId + '" was not found in Admissions-2026.');
          }
          if (typeof ensureJourneyColumnsOnTab_ === 'function') ensureJourneyColumnsOnTab_(loc.sh);
          var jStg = smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_JOURNEY).getDisplayValue());
          var cConf = loc.sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_COUNS_CONF
            ? smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).getDisplayValue())
            : '';
          if (jStg !== 'Cancel Requested' && cConf.toLowerCase() !== 'cancelled') {
            throw new Error('HQ Expert Due can only Expert-Cancel admissions that are first marked Cancelled by the Branch Counselor.');
          }
          var todayFmt = smyk264cwr_todayDdMmm_();
          var existingReq = smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_CANCEL_INFO).getDisplayValue());
          var note = smyk264cwr_clean_(p.note);
          var verStamp = 'Expert Cancelled by ' + smyk264cwr_clean_(user.staffName || user.email) + ' on ' + todayFmt + (note ? ' (' + note + ')' : '');
          var out = smyk264cwr_executeMasterAutoCancelAndWriteOff_({
            sh: loc.sh,
            rowNumber: loc.rowNumber,
            tabName: loc.tabName || loc.sh.getName(),
            enrolId: expId,
            isPartner: false,
            expertName: smyk264cwr_clean_(user.staffName || user.email),
            actorLabel: smyk264cwr_clean_(user.staffName || user.email) + ' (' + user.email + ')',
            reasonNote: existingReq || 'Counselor Marked Cancelled',
            verifiedByNote: verStamp
          });
          return {
            ok: true,
            journeyStage: 'Cancelled',
            stageUpdatedOn: todayFmt,
            cancelVerifiedBy: verStamp,
            finalCancelled: true,
            writeOffId: out.writeOffId,
            message: 'Expert Cancellation Confirmed! ' + out.studentName + ' is now Cancelled in Master Data (Due written off to Rs.0).'
          };
        }

        if (decision === 'REJECT') {
          if (!smyk264cwr_isHqExpertDueUser_(user) && !smyk264cwr_isAdminUser_(user)) {
            throw new Error('Only HQ Expert Due or Admins can decline a cancellation request.');
          }
          var admSSRej = typeof openPortalSheet_ === 'function' ? openPortalSheet_('ADMISSIONS') : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
          var expIdRej = smyk264cwr_normEnrol_(p.enrolId);
          var locRej = locateAdmissionsStudentRow_(admSSRej, smyk264cwr_clean_(p.sourceTab) || 'Samyak', parseInt(p.rowNumber, 10) || 0, expIdRej);
          var resRej = _origReviewCancel.apply(this, arguments);
          if (locRej && locRej.sh && locRej.sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_EXPERT_CONF) {
            locRej.sh.getRange(locRej.rowNumber, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).setValue('Soon Pay');
            locRej.sh.getRange(locRej.rowNumber, SMYK_V264_CWR_CFG_.COL_EXPERT_CONF).setValue('Soon Pay');
            smyk264cwr_syncStudentSheetRowState_(expIdRej, { reviveRow: true, counselorConfAfter: 'Soon Pay', expertConfAfter: 'Soon Pay' });
          }
          return resRej;
        }

        return _origReviewCancel.apply(this, arguments);
      };
    })(g.reviewBrandOwnedCancellation);
    g.reviewBrandOwnedCancellation.__smyk264cwr = true;
  }

  // F. Block Unpaid Reactivation of Cancelled Admissions by Non-Admins
  if (typeof g.changeStudentJourneyStage === 'function' && !g.changeStudentJourneyStage.__smyk264cwr) {
    g.changeStudentJourneyStage = (function(_origChangeStage) {
      return function(creds, payload) {
        var user = authenticateUser_(creds);
        var p = payload || {};
        var targetStage = smyk264cwr_clean_(p.targetStage);
        if (targetStage && targetStage !== 'Cancelled') {
          var admSS = typeof openPortalSheet_ === 'function' ? openPortalSheet_('ADMISSIONS') : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
          var loc = locateAdmissionsStudentRow_(admSS, smyk264cwr_clean_(p.sourceTab) || 'Samyak', parseInt(p.rowNumber, 10) || 0, smyk264cwr_normEnrol_(p.enrolId));
          if (loc && loc.sh) {
            var stRaw = smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_STATUS).getDisplayValue());
            var jRaw = loc.sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_JOURNEY
              ? smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_JOURNEY).getDisplayValue())
              : '';
            var isFinalCancelled = (/cancel|drop/i.test(stRaw) || jRaw.toLowerCase() === 'cancelled');
            if (isFinalCancelled) {
              if (!smyk264cwr_isAdminUser_(user)) {
                throw new Error('Cancelled admissions can only be revoked by adding 10% or Rs.1,000 extra fee to Original Total Fees and paying Due Fees (unless approved as a Correction by Admins or revoked by Admins).');
              }
              if (targetStage === 'Course In Process') {
                return smyk264cwr_executeAdminOrCorrectionRevoke_({
                  enrolId: p.enrolId,
                  sourceTab: p.sourceTab,
                  rowNumber: p.rowNumber,
                  waiveExtraFee: Boolean(p.waiveExtraFee),
                  channel: 'DIRECT_ADMIN_STAGE_REVOKE',
                  actorLabel: (user.staffName || user.email) + ' (' + user.email + ')',
                  reason: 'Admin Stage Revocation to Course In Process'
                });
              }
            }
          }
        }
        return _origChangeStage.apply(this, arguments);
      };
    })(g.changeStudentJourneyStage);
    g.changeStudentJourneyStage.__smyk264cwr = true;
  }

  // F2. Guard updateStudentBranchAndStatusV223 (Z1 Transfer / Status Modal) against bypass
  if (typeof g.updateStudentBranchAndStatusV223 === 'function' && !g.updateStudentBranchAndStatusV223.__smyk264cwr) {
    g.updateStudentBranchAndStatusV223 = (function(_origUpdBrSt) {
      return function(creds, payload) {
        var user = authenticateUser_(creds);
        var p = payload || {};
        var reqStage = smyk264cwr_clean_(p.targetStage);
        var reqBranch = smyk264cwr_clean_(p.targetBranch);
        var eid = smyk264cwr_normEnrol_(p.enrolId);

        if (eid && reqStage && reqStage !== 'KEEP_CURRENT') {
          var admSS = typeof openPortalSheet_ === 'function' ? openPortalSheet_('ADMISSIONS') : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
          var loc = locateAdmissionsStudentRow_(admSS, smyk264cwr_clean_(p.sourceTab) || '', parseInt(p.rowNumber, 10) || 0, eid);
          if (loc && loc.sh) {
            var curBranch = smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_BRANCH).getDisplayValue());
            var stRaw = smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_STATUS).getDisplayValue());
            var jRaw = loc.sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_JOURNEY
              ? smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_JOURNEY).getDisplayValue())
              : '';
            var isFinalCancelled = (/cancel|drop/i.test(stRaw) || jRaw.toLowerCase() === 'cancelled');
            var hasBranchChange = Boolean(reqBranch && reqBranch.toLowerCase() !== curBranch.toLowerCase());

            if (reqStage === 'Cancelled' && !isFinalCancelled && !hasBranchChange) {
              var isBo = smyk264cwr_isBrandOwnedBranch_(curBranch);
              if (!isBo) {
                var ptrOut = smyk264cwr_executeMasterAutoCancelAndWriteOff_({
                  sh: loc.sh,
                  rowNumber: loc.rowNumber,
                  tabName: loc.tabName || loc.sh.getName(),
                  enrolId: eid,
                  isPartner: true,
                  actorLabel: smyk264cwr_clean_(user.staffName || user.email) + ' (' + user.email + ')',
                  reasonNote: smyk264cwr_clean_(p.reason) || 'Partner Branch Status Cancelled',
                  verifiedByNote: 'Auto Write-Off to Rs.0 (Partner Branch Policy)'
                });
                return {
                  ok: true,
                  enrolId: eid,
                  studentName: ptrOut.studentName,
                  sourceTab: loc.tabName || loc.sh.getName(),
                  rowNumber: loc.rowNumber,
                  fromBranch: curBranch,
                  branch: curBranch,
                  journeyStage: 'Cancelled',
                  finalCancelled: true,
                  message: ptrOut.studentName + ' marked Cancelled — remaining due written off to Rs.0!'
                };
              } else if (smyk264cwr_isHqExpertDueUser_(user)) {
                var cConfZ1 = loc.sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_COUNS_CONF
                  ? smyk264cwr_clean_(loc.sh.getRange(loc.rowNumber, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).getDisplayValue())
                  : '';
                if (jRaw !== 'Cancel Requested' && cConfZ1.toLowerCase() !== 'cancelled') {
                  throw new Error('HQ Expert Due can only Expert-Cancel admissions that are first marked Cancelled by the Branch Counselor.');
                }
                var expZ1 = smyk264cwr_executeMasterAutoCancelAndWriteOff_({
                  sh: loc.sh,
                  rowNumber: loc.rowNumber,
                  tabName: loc.tabName || loc.sh.getName(),
                  enrolId: eid,
                  isPartner: false,
                  expertName: smyk264cwr_clean_(user.staffName || user.email),
                  actorLabel: smyk264cwr_clean_(user.staffName || user.email) + ' (' + user.email + ')',
                  reasonNote: smyk264cwr_clean_(p.reason) || 'Counselor Marked Cancelled',
                  verifiedByNote: 'Expert Cancelled by ' + smyk264cwr_clean_(user.staffName || user.email)
                });
                return {
                  ok: true,
                  enrolId: eid,
                  studentName: expZ1.studentName,
                  sourceTab: loc.tabName || loc.sh.getName(),
                  rowNumber: loc.rowNumber,
                  fromBranch: curBranch,
                  branch: curBranch,
                  journeyStage: 'Cancelled',
                  finalCancelled: true,
                  message: 'Expert Cancellation Confirmed! ' + expZ1.studentName + ' auto-cancelled in Master Data (Due written off to Rs.0).'
                };
              } else {
                // Brand-Owned Counselor / Sub-Admin status cancel routes to Cancel Requested for HQ Expert Due
                return g.requestOrExecuteCancellation(creds, {
                  enrolId: eid,
                  sourceTab: loc.tabName || loc.sh.getName(),
                  rowNumber: loc.rowNumber,
                  reason: smyk264cwr_clean_(p.reason) || 'Marked Cancelled via Status Update'
                });
              }
            }

            if (isFinalCancelled && reqStage !== 'Cancelled') {
              if (!smyk264cwr_isAdminUser_(user)) {
                throw new Error('Cancelled admissions can only be revoked by adding 10% or Rs.1,000 extra fee to Original Total Fees and paying Due Fees (unless approved as a Correction by Admins or revoked by Admins).');
              }
              if (!hasBranchChange && reqStage === 'Course In Process') {
                return smyk264cwr_executeAdminOrCorrectionRevoke_({
                  enrolId: eid,
                  sourceTab: loc.tabName || loc.sh.getName(),
                  rowNumber: loc.rowNumber,
                  waiveExtraFee: Boolean(p.waiveExtraFee || p.restoreOriginalFee),
                  channel: 'DIRECT_ADMIN_REVOKE',
                  actorLabel: smyk264cwr_clean_(user.staffName || user.email) + ' (' + user.email + ')',
                  reason: smyk264cwr_clean_(p.reason) || 'Admin Status Revocation'
                });
              }
            }
          }
        }
        return _origUpdBrSt.apply(this, arguments);
      };
    })(g.updateStudentBranchAndStatusV223);
    g.updateStudentBranchAndStatusV223.__smyk264cwr = true;
  }

  // G. Enrich Due Lookup with Exact Revocation Surcharge (+10% or +Rs.1,000)
  ['lookupStudentFromAdmissionsMaster', 'lookupStudentForDueFormAnyStatus'].forEach(function(fnNm) {
    if (typeof g[fnNm] === 'function' && !g[fnNm].__smyk264cwr) {
      g[fnNm] = (function(_origLookup) {
        return function(creds, qVal) {
          var res = _origLookup.apply(this, arguments);
          if (res && Array.isArray(res.matches)) {
            var admSS = null;
            for (var i = 0; i < res.matches.length; i++) {
              var m = res.matches[i];
              if (m && m.isCancelled) {
                var sh = null;
                if (m.sourceTab && m.rowNumber) {
                  try {
                    if (!admSS) admSS = typeof openPortalSheet_ === 'function' ? openPortalSheet_('ADMISSIONS') : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
                    sh = admSS.getSheetByName(m.sourceTab);
                  } catch (_eSh) {}
                }
                var origF = smyk264cwr_recoverOriginalTotalFees_(sh, m.rowNumber || 0, m.enrolId, m.totalFeesNum || m.originalTotalFees, m.totalRecdNum);
                var q = smyk264cwr_computeRevocationExtraFee_(origF);
                m.originalTotalFees = origF;
                m.revokeExtraFeeRs = q.extraFeeRs;
                m.minRevivedTotalFees = q.minRevivedTotalFees;
                m.revokeRuleDisplay = q.ruleDisplay;
              }
            }
          }
          return res;
        };
      })(g[fnNm]);
      g[fnNm].__smyk264cwr = true;
    }
  });

  // H. Enforce Mandatory Payment + (Original + 10% or Rs.1,000) on Due Fee Revocation
  if (typeof g.submitUnrestrictedDueFeeEntry === 'function' && !g.submitUnrestrictedDueFeeEntry.__smyk264cwr) {
    g.submitUnrestrictedDueFeeEntry = (function(_origSubmitDue) {
      return function(creds, payload) {
        var user = authenticateUser_(creds);
        var p = payload || {};
        var eid = smyk264cwr_normEnrol_(p.enrolId);
        var amt = smyk264cwr_num_(p.amount);
        var revokeAuditMeta = null;

        if (eid) {
          var admSS = typeof openPortalSheet_ === 'function' ? openPortalSheet_('ADMISSIONS') : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
          var loc = locateAdmissionsStudentRow_(admSS, '', 0, eid);
          if (loc && loc.sh) {
            var rNum = loc.rowNumber;
            var core = loc.sh.getRange(rNum, 1, 1, 18).getValues()[0];
            var stRaw = smyk264cwr_clean_(core[11]);
            var jRaw = loc.sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_JOURNEY
              ? smyk264cwr_clean_(loc.sh.getRange(rNum, SMYK_V264_CWR_CFG_.COL_JOURNEY).getDisplayValue())
              : '';
            var isFinalCancelled = (/cancel|drop/i.test(stRaw) || jRaw.toLowerCase() === 'cancelled');

            if (isFinalCancelled) {
              // RULE 3A: Mandatory Payment > 0 for Due Revoke
              if (amt <= 0) {
                throw new Error('Payment is mandatory to revoke a Cancelled admission via the Due Fee Form (unless approved as a Correction by Admins or revoked directly by Admins).');
              }
              var curTot = Math.round(smyk264cwr_num_(core[13]));
              var earlierRecd = Math.round(smyk264cwr_num_(core[16]));
              var origTotal = smyk264cwr_recoverOriginalTotalFees_(loc.sh, rNum, eid, curTot, earlierRecd);
              var q = smyk264cwr_computeRevocationExtraFee_(origTotal);
              var submittedRevTot = Math.round(smyk264cwr_num_(p.revivedTotalFees));
              var isAdminWaiver = smyk264cwr_isAdminUser_(user) && Boolean(p.adminWaiveRevokeExtra);

              if (!isAdminWaiver && submittedRevTot > 0 && submittedRevTot < q.minRevivedTotalFees) {
                throw new Error(
                  'To revoke this Cancelled admission, Total Course Fees must include 10% or Rs.1,000 extra fee on Original Total Fees (Rs.' +
                  origTotal.toLocaleString('en-IN') + ' + Rs.' + q.extraFeeRs.toLocaleString('en-IN') + ' = minimum Rs.' +
                  q.minRevivedTotalFees.toLocaleString('en-IN') + '). For any lower fee, request an Admin Correction.'
                );
              }
              var enforcedRevTotal = isAdminWaiver
                ? Math.max(submittedRevTot || origTotal, earlierRecd + amt)
                : Math.max(submittedRevTot, q.minRevivedTotalFees, earlierRecd + amt);
              p.revivedTotalFees = String(enforcedRevTotal);

              revokeAuditMeta = {
                sh: loc.sh,
                rowNumber: rNum,
                enrolId: eid,
                studentName: smyk264cwr_clean_(core[0]),
                branch: smyk264cwr_clean_(core[5]),
                isBrandOwned: smyk264cwr_isBrandOwnedBranch_(core[5]),
                origTotalFees: origTotal,
                extraFeeRs: Math.max(0, enforcedRevTotal - origTotal),
                revivedTotalFees: enforcedRevTotal,
                earlierRecd: earlierRecd,
                paidNow: amt,
                actorLabel: (user.staffName || user.email) + ' (' + user.email + ')'
              };
            }
          }
        }

        var dueRes = _origSubmitDue.call(this, creds, p);

        if (revokeAuditMeta && dueRes && dueRes.ok) {
          try {
            var shAfter = revokeAuditMeta.sh;
            var rAfter = revokeAuditMeta.rowNumber;
            // Preserve Original Total Fees in Col BH and clear Cancelled flags in Counselor/Expert Confirmation
            shAfter.getRange(rAfter, SMYK_V264_CWR_CFG_.COL_ORIG_FEES).setValue(revokeAuditMeta.origTotalFees);
            if (shAfter.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_EXPERT_CONF) {
              var cConfA = smyk264cwr_clean_(shAfter.getRange(rAfter, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).getDisplayValue());
              var eConfA = smyk264cwr_clean_(shAfter.getRange(rAfter, SMYK_V264_CWR_CFG_.COL_EXPERT_CONF).getDisplayValue());
              if (/cancel/i.test(cConfA)) shAfter.getRange(rAfter, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).setValue('Paid');
              if (/cancel/i.test(eConfA)) shAfter.getRange(rAfter, SMYK_V264_CWR_CFG_.COL_EXPERT_CONF).setValue('Paid');
            }
            var balAfter = Math.max(0, revokeAuditMeta.revivedTotalFees - (revokeAuditMeta.earlierRecd + revokeAuditMeta.paidNow));
            smyk264cwr_syncStudentSheetRowState_(revokeAuditMeta.enrolId, {
              reviveRow: true,
              revivedTotalFees: revokeAuditMeta.revivedTotalFees,
              newDueRs: balAfter,
              nextInstDate: smyk264cwr_clean_(p.nextInstDate),
              counselorConfAfter: 'Paid',
              expertConfAfter: 'Paid'
            });
            smyk264cwr_appendRevokeLedgerSafe_({
              enrolId: revokeAuditMeta.enrolId,
              studentName: revokeAuditMeta.studentName,
              branch: revokeAuditMeta.branch,
              isBrandOwned: revokeAuditMeta.isBrandOwned,
              channel: 'PAID_DUE_REVOKE',
              origTotalFees: revokeAuditMeta.origTotalFees,
              extraFeeRs: revokeAuditMeta.extraFeeRs,
              revivedTotalFees: revokeAuditMeta.revivedTotalFees,
              earlierRecd: revokeAuditMeta.earlierRecd,
              paidNow: revokeAuditMeta.paidNow,
              receiptNo: dueRes.receiptNo || smyk264cwr_clean_(p.receiptNo),
              balanceAfter: balAfter,
              actorLabel: revokeAuditMeta.actorLabel,
              remarks: smyk264cwr_clean_(p.remarks) || 'Revoked with +10%/Rs.1,000 extra fee & Due Receipt'
            });
          } catch (_ePostRev) {}
        }
        return dueRes;
      };
    })(g.submitUnrestrictedDueFeeEntry);
    g.submitUnrestrictedDueFeeEntry.__smyk264cwr = true;
  }

  // I. Hook Admin Correction Approval (processCorrectionDecisionV129 & processCorrectionDecision)
  ['processCorrectionDecisionV129', 'processCorrectionDecision'].forEach(function(corrFn) {
    if (typeof g[corrFn] === 'function' && !g[corrFn].__smyk264cwr) {
      g[corrFn] = (function(_origCorrDec) {
        return function(creds, payload) {
          var user = authenticateUser_(creds);
          var p = payload || {};
          var decision = smyk264cwr_clean_(p.decision).toUpperCase();
          var rowNum = parseInt(p.rowNumber, 10) || 0;

          if (decision === 'APPROVE' && rowNum >= 2 && smyk264cwr_isAdminUser_(user)) {
            try {
              var qSh = typeof getOrCreateCorrectionQueueSheetV129_ === 'function'
                ? getOrCreateCorrectionQueueSheetV129_()
                : smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.HUB_SS_ID, 'HUB', 'Samyak One Portal Hub').getSheetByName(SMYK_V264_CWR_CFG_.CORR_QUEUE_TAB);
              if (qSh && rowNum <= qSh.getLastRow()) {
                var qRow = qSh.getRange(rowNum, 1, 1, 22).getDisplayValues()[0];
                var reqId = smyk264cwr_clean_(qRow[0]);
                var fieldKey = smyk264cwr_clean_(qRow[10]);
                var newVal = smyk264cwr_clean_(qRow[13]);
                var qStatus = smyk264cwr_clean_(qRow[18] || qRow[16]).toUpperCase();
                var stuId = smyk264cwr_normEnrol_(qRow[5]);
                var admTab = smyk264cwr_clean_(qRow[7]);

                if (reqId && qStatus === 'PENDING' && (
                  fieldKey === 'revokeCancelledAdmission' ||
                  (fieldKey === 'currentStatus' && /in\s*process|active|revoke/i.test(newVal))
                )) {
                  var customFeeMatch = newVal.match(/(\d{3,7})/);
                  var customFee = customFeeMatch ? parseInt(customFeeMatch[1], 10) : 0;
                  var waiveExtra = /waive|orig|no\s*extra/i.test(newVal + ' ' + smyk264cwr_clean_(p.adminRemarks));
                  var matchedCorrRevoke = {
                    qSh: qSh,
                    reqId: reqId,
                    stuId: stuId,
                    admTab: admTab,
                    fieldKey: fieldKey,
                    newVal: newVal,
                    waiveExtra: waiveExtra,
                    customFee: customFee > 0 ? customFee : 0,
                    reqReason: smyk264cwr_clean_(qRow[14])
                  };
                }
              }
            } catch (_eCorrRev) {}
            if (matchedCorrRevoke) {
              var revOut = smyk264cwr_executeAdminOrCorrectionRevoke_({
                enrolId: matchedCorrRevoke.stuId,
                sourceTab: matchedCorrRevoke.admTab,
                waiveExtraFee: matchedCorrRevoke.waiveExtra,
                customRevivedTotalFees: matchedCorrRevoke.customFee,
                channel: 'ADMIN_CORRECTION_APPROVED',
                actorLabel: (user.staffName || user.email) + ' (' + user.email + ')',
                reason: 'Correction ' + matchedCorrRevoke.reqId + ': ' + (smyk264cwr_clean_(p.adminRemarks) || matchedCorrRevoke.reqReason || 'Approved by Admin')
              });
              var todayFmt = smyk264cwr_todayDdMmm_();
              matchedCorrRevoke.qSh.getRange(rowNum, 19, 1, 4).setValues([[
                'APPROVED',
                user.staffName || user.email,
                todayFmt,
                smyk264cwr_clean_(p.adminRemarks) || ('Revoked Cancellation -> Total Fees Rs.' + revOut.revivedTotalFeesRs)
              ]]);
              return {
                ok: true,
                rowNumber: rowNum,
                studentId: matchedCorrRevoke.stuId,
                fieldKey: matchedCorrRevoke.fieldKey,
                newVal: matchedCorrRevoke.newVal,
                finalStatus: 'APPROVED',
                message: revOut.message
              };
            }
          }
          return _origCorrDec.apply(this, arguments);
        };
      })(g[corrFn]);
      g[corrFn].__smyk264cwr = true;
    }
  });

  // --------------------------------------------------------------------------
  // 6. CLIENT UI ADD-ON (Due Revival Auto-Surcharge Lock + Admin Revoke Modal + Expert Cancel Guard)
  // --------------------------------------------------------------------------
  function smyk264cwr_buildClientAddonHtml_() {
    var css = [
      '<style id="smykCancelRevokeV264Css">',
      '.smyk264-rev-breakdown{background:#fffbeb;border:1.5px solid #f59e0b;border-radius:12px;padding:11px 13px;margin:8px 0 10px;font-size:12.5px;color:#78350f;line-height:1.45;}',
      '.smyk264-rev-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-top:8px;}',
      '.smyk264-rev-stat{background:#ffffff;border:1px solid #fde68a;border-radius:9px;padding:7px 9px;}',
      '.smyk264-rev-stat span{display:block;font-size:10px;font-weight:700;text-transform:uppercase;color:#92400e;}',
      '.smyk264-rev-stat strong{font-size:13.5px;font-weight:800;color:#0f172a;font-variant-numeric:tabular-nums;}',
      '#smykAdminRevokeModalV264{position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,0.48);backdrop-filter:blur(2.5px);display:none;align-items:center;justify-content:center;padding:18px;}',
      '.smyk264-modal-card{width:min(520px,94vw);background:#fff;border-radius:18px;border:1px solid #cbd5e1;box-shadow:0 24px 55px rgba(15,23,42,0.3);overflow:hidden;font-family:Inter,-apple-system,sans-serif;color:#0f172a;}',
      '</style>'
    ].join('');

    var js = [
      '<script id="smykCancelRevokeV264Js">',
      'window.__SMYK_CWR_INLINE_SAFE_V2642__=true;(function(){',
      '  if (window.__SMYK_CANCEL_REVOKE_V264__) return;',
      '  window.__SMYK_CANCEL_REVOKE_V264__ = true;',
      '',
      '  function num264(v){ var n = parseFloat(String(v === null || v === undefined ? "" : v).replace(/[^0-9.\\-]/g, "")); return isNaN(n) ? 0 : n; }',
      '  function inr264(v){ return "Rs. " + Math.round(num264(v)).toLocaleString("en-IN"); }',
      '  function isAdminClient264(){',
      '    var u = (window.state && window.state.user) || {};',
      '    var em = String(u.email || "").toLowerCase();',
      '    if (em === "mmittal2000@gmail.com" || em === "vault.admin@samyakinfotech.com" || em === "vault.admin@samyakportal.com") return true;',
      '    var rl = String(u.roleDisplay || u.role || "").toUpperCase();',
      '    return /\\b(SUPERADMIN|SUB-ADMIN|SUBADMIN|CMD|OWNER)\\b/.test(rl);',
      '  }',
      '  function isHqExpertDueClient264(){',
      '    var u = (window.state && window.state.user) || {};',
      '    var rl = String(u.roleDisplay || u.role || "").toUpperCase();',
      '    if (!/\\bDUE\\b/.test(rl)) return false;',
      '    if (u.canViewAllBranches) return true;',
      '    var ab = Array.isArray(u.allowedBranches) ? u.allowedBranches.join("|").toLowerCase() : "";',
      '    return ab.indexOf("head office") !== -1 || ab.indexOf("all") !== -1;',
      '  }',
      '',
      '  function calcRevokeQuoteClient264(origRaw, totRaw, recdRaw) {',
      '    var recd = Math.max(0, Math.round(num264(recdRaw)));',
      '    var orig = Math.max(Math.round(num264(origRaw)), Math.round(num264(totRaw)), recd);',
      '    var extra = Math.max(Math.round(orig * 0.10), 1000);',
      '    return { orig: orig, recd: recd, extra: extra, revivedTotal: orig + extra, dueBeforeToday: Math.max(0, orig + extra - recd) };',
      '  }',
      '',
      '  function upgradeDueRevivalBox264_() {',
      '    if (typeof window.fillDueStudentByIdx === "function" && !window.fillDueStudentByIdx.__smyk264cwr) {',
      '      var origFill = window.fillDueStudentByIdx;',
      '      var wrappedFill = function(idx) {',
      '        var r = origFill.apply(this, arguments);',
      '        try {',
      '          var m = window.state && window.state.dueMatchesCache ? window.state.dueMatchesCache[idx] : null;',
      '          var revIn = document.getElementById("dfRevivedTotalFees");',
      '          var revHint = document.getElementById("dfRevivalHint");',
      '          if (m && m.isCancelled && revIn && revHint) {',
      '            var q = calcRevokeQuoteClient264(m.originalTotalFees, m.totalFeesNum, m.totalRecdNum);',
      '            var minReq = m.minRevivedTotalFees ? Math.round(num264(m.minRevivedTotalFees)) : q.revivedTotal;',
      '            var extFee = m.revokeExtraFeeRs ? Math.round(num264(m.revokeExtraFeeRs)) : q.extra;',
      '            revIn.value = String(minReq);',
      '            revIn.min = String(minReq);',
      '            if (!isAdminClient264()) revIn.setAttribute("readonly", "readonly");',
      '            else revIn.removeAttribute("readonly");',
      '            revHint.innerHTML =',
      '              "<div class=\\"smyk264-rev-breakdown\\">" +',
      '                "<strong>Revocation Fee Policy Active (+10% or Rs. 1,000 Extra + Mandatory Due Payment):</strong>" +',
      '                "<div class=\\"smyk264-rev-grid\\">" +',
      '                  "<div class=\\"smyk264-rev-stat\\"><span>Original Course Fee</span><strong>" + inr264(q.orig) + "</strong></div>" +',
      '                  "<div class=\\"smyk264-rev-stat\\"><span>Extra Revoke Fee</span><strong style=\\"color:#b45309\\">+" + inr264(extFee) + "</strong></div>" +',
      '                  "<div class=\\"smyk264-rev-stat\\"><span>New Total Fee</span><strong style=\\"color:#1d4ed8\\">" + inr264(minReq) + "</strong></div>" +',
      '                  "<div class=\\"smyk264-rev-stat\\"><span>Balance To Collect</span><strong style=\\"color:#be123c\\">" + inr264(Math.max(0, minReq - q.recd)) + "</strong></div>" +',
      '                "</div>" +',
      '                "<div style=\\"margin-top:7px;font-size:11.5px;color:#92400e\\">Collecting a Due Fee payment today is mandatory to reactivate this admission (unless approved via Corrections or Admin Revoke).</div>" +',
      '              "</div>";',
      '          }',
      '        } catch (_eFill) {}',
      '        return r;',
      '      };',
      '      wrappedFill.__smyk264cwr = true;',
      '      window.fillDueStudentByIdx = wrappedFill;',
      '    }',
      '',
      '    if (typeof window.goDueStep === "function" && !window.goDueStep.__smyk264cwr) {',
      '      var origStep = window.goDueStep;',
      '      var wrappedStep = function(stepNum) {',
      '        if (stepNum === 2 && window.state && window.state.selectedDueMatch && window.state.selectedDueMatch.isCancelled) {',
      '          var m = window.state.selectedDueMatch;',
      '          var q = calcRevokeQuoteClient264(m.originalTotalFees, m.totalFeesNum, m.totalRecdNum);',
      '          var minReq = m.minRevivedTotalFees ? Math.round(num264(m.minRevivedTotalFees)) : q.revivedTotal;',
      '          var revIn = document.getElementById("dfRevivedTotalFees");',
      '          if (revIn && !isAdminClient264() && num264(revIn.value) < minReq) {',
      '            revIn.value = String(minReq);',
      '          }',
      '        }',
      '        return origStep.apply(this, arguments);',
      '      };',
      '      wrappedStep.__smyk264cwr = true;',
      '      window.goDueStep = wrappedStep;',
      '    }',
      '',
      '    if (typeof window.openCancelStudentModal === "function" && !window.openCancelStudentModal.__smyk264cwr) {',
      '      var origCanModal = window.openCancelStudentModal;',
      '      var wrappedCanModal = function(rowIdx) {',
      '        var out = origCanModal.apply(this, arguments);',
      '        try {',
      '          var r = window.state && window.state.sRows ? window.state.sRows[rowIdx] : null;',
      '          var noteEl = document.getElementById("canPolicyNote");',
      '          if (r && noteEl) {',
      '            if (r.isBrandOwned) {',
      '              noteEl.innerHTML = "<strong>Brand-Owned 2-Step Cancellation (" + r.branch + "):</strong><br>Marking Cancelled sends this student to <strong>HQ Expert Due</strong>. Only HQ Expert Due can Expert-Cancel counselor-marked records, which then auto-cancels Master Data.";',
      '            } else {',
      '              noteEl.innerHTML = "<strong>Partner Branch Auto Write-Off to Zero (" + r.branch + "):</strong><br>Confirming immediately marks this student <strong>Cancelled</strong> and writes off the remaining due (" + inr264(r.totalDueNum) + ") to <strong>Rs. 0</strong> in Master Data.";',
      '            }',
      '          }',
      '        } catch (_eCm) {}',
      '        return out;',
      '      };',
      '      wrappedCanModal.__smyk264cwr = true;',
      '      window.openCancelStudentModal = wrappedCanModal;',
      '    }',
      '  }',
      '',
      '  // Direct Admin Revoke Modal (for Admins on any Cancelled student)',
      '  window.openAdminDirectRevokeModalV264 = function(stuObj) {',
      '    if (!stuObj || !isAdminClient264()) return;',
      '    var ex = document.getElementById("smykAdminRevokeModalV264");',
      '    if (!ex) {',
      '      ex = document.createElement("div");',
      '      ex.id = "smykAdminRevokeModalV264";',
      '      ex.onclick = function(ev){ if (ev.target === ex) ex.style.display = "none"; };',
      '      document.body.appendChild(ex);',
      '    }',
      '    var q = calcRevokeQuoteClient264(stuObj.originalTotalFees, stuObj.totalFeesNum, stuObj.totalRecdNum);',
      '    window.__smyk264cwrActiveAdminRevoke = stuObj;',
      '    ex.innerHTML =',
      '      "<div class=\\"smyk264-modal-card\\">" +',
      '        "<div style=\\"background:#0f172a;color:#fff;padding:13px 16px;display:flex;align-items:center;justify-content:space-between\\">" +',
      '          "<strong style=\\"font-size:14.5px\\">Admin Revoke Cancelled Admission</strong>" +',
      '          "<button type=\\"button\\" style=\\"background:#e11d48;color:#fff;border:none;border-radius:8px;padding:4px 10px;font-weight:700;cursor:pointer\\" onclick=\\"document.getElementById(\x27smykAdminRevokeModalV264\x27).style.display=\x27none\x27\\">&#10005; Close</button>" +',
      '        "</div>" +',
      '        "<div style=\\"padding:15px 16px;font-size:12.5px;display:flex;flex-direction:column;gap:10px\\">" +',
      '          "<div style=\\"background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px\\">" +',
      '            "<div><strong>" + stuObj.name + "</strong> (" + stuObj.enrolId + ") &bull; " + stuObj.branch + "</div>" +',
      '            "<div style=\\"color:#475569;margin-top:3px\\">Original Fee: <strong>" + inr264(q.orig) + "</strong> &bull; Paid Earlier: <strong>" + inr264(q.recd) + "</strong></div>" +',
      '          "</div>" +',
      '          "<div><label style=\\"display:block;font-weight:700;margin-bottom:4px\\">Fee Option on Revocation</label>" +',
      '            "<select id=\\"smyk264AdmFeeOpt\\" style=\\"width:100%;padding:8px 10px;border-radius:9px;border:1px solid #cbd5e1;font-size:12.5px\\">" +',
      '              "<option value=\\"WITH_EXTRA\\">Add 10% or Rs.1,000 Extra -> New Total " + inr264(q.revivedTotal) + " (Due: " + inr264(q.dueBeforeToday) + ")</option>" +',
      '              "<option value=\\"WAIVE_EXTRA\\">Admin Waiver: Restore Original Total " + inr264(q.orig) + " (Due: " + inr264(Math.max(0, q.orig - q.recd)) + ")</option>" +',
      '            "</select></div>" +',
      '          "<div><label style=\\"display:block;font-weight:700;margin-bottom:4px\\">Admin Approval Reason *</label>" +',
      '            "<input type=\\"text\\" id=\\"smyk264AdmReason\\" placeholder=\\"e.g. Approved re-joining request by Admin\\" style=\\"width:100%;padding:8px 10px;border-radius:9px;border:1px solid #cbd5e1;font-size:12.5px\\"></div>" +',
      '          "<div style=\\"display:flex;justify-content:flex-end;gap:8px;margin-top:4px\\">" +',
      '            "<button type=\\"button\\" id=\\"smyk264AdmSubBtn\\" style=\\"background:#059669;color:#fff;border:none;border-radius:10px;padding:8px 15px;font-weight:800;cursor:pointer\\" onclick=\\"window.submitAdminDirectRevokeV264()\\">Revoke Cancellation Now</button>" +',
      '          "</div>" +',
      '        "</div>" +',
      '      "</div>";',
      '    ex.style.display = "flex";',
      '  };',
      '',
      '  window.submitAdminDirectRevokeV264 = function() {',
      '    var s = window.__smyk264cwrActiveAdminRevoke;',
      '    if (!s) return;',
      '    var waive = document.getElementById("smyk264AdmFeeOpt").value === "WAIVE_EXTRA";',
      '    var reason = String(document.getElementById("smyk264AdmReason").value || "").trim();',
      '    if (reason.length < 5) { if (window.showToast) window.showToast("Please enter an Admin reason (5+ chars).", "error"); return; }',
      '    var btn = document.getElementById("smyk264AdmSubBtn");',
      '    btn.disabled = true; btn.textContent = "Revoking...";',
      '    google.script.run.withSuccessHandler(function(res) {',
      '      document.getElementById("smykAdminRevokeModalV264").style.display = "none";',
      '      if (window.showToast) window.showToast(res.message || "Revoked!", "success");',
      '      if (typeof window.refreshAllStudentsCache === "function") window.refreshAllStudentsCache(true);',
      '    }).withFailureHandler(function(err) {',
      '      btn.disabled = false; btn.textContent = "Revoke Cancellation Now";',
      '      if (window.showToast) window.showToast((err && err.message) ? err.message : String(err), "error");',
      '    }).adminRevokeCancelledAdmissionV264(window.state ? window.state.creds : {}, {',
      '      enrolId: s.enrolId, sourceTab: s.sourceTab, rowNumber: s.rowNumber, waiveExtraFee: waive, reason: reason',
      '    });',
      '  };',
      '',
      '  // Guard [DUE] Expert Confirmation dropdown in UI so "Cancelled" is disabled unless Counselor marked Cancelled AND user is HQ Expert Due',
      '  document.addEventListener("focusin", function(ev) {',
      '    try {',
      '      var el = ev.target;',
      '      if (!el || el.tagName !== "SELECT") return;',
      '      var idOrCol = String(el.id || "") + "|" + String(el.getAttribute("data-col") || "");',
      '      if (idOrCol.indexOf("30") === -1) return;',
      '      var isExpDue = isHqExpertDueClient264();',
      '      for (var i = 0; i < el.options.length; i++) {',
      '        if (String(el.options[i].value || "").toLowerCase() === "cancelled") {',
      '          if (!isExpDue) {',
      '            el.options[i].disabled = true;',
      '            el.options[i].text = "Cancelled (HQ Expert Due Only)";',
      '          }',
      '        }',
      '      }',
      '    } catch (_eFoc) {}',
      '  }, true);',
      '',
      '  setInterval(upgradeDueRevivalBox264_, 1200);',
      '  setTimeout(upgradeDueRevivalBox264_, 200);',
      '    // Client-side instant healer for #smykHomeRaceTickerV229 & SMYK_TURBO_IDB_V245 stale Arena cache (zero #undefined / #NaN ever!)',
      '    function normalizeClientArenaPayload2642_(d) {',
      '      if (!d || !Array.isArray(d.hubs27)) return d;',
      '      if (!d.syncedAtIst) d.syncedAtIst = \'Live Updated\';',
      '      if (String(d.viewerBranch || \'\').toUpperCase() === \'ALL\') d.viewerBranch = \'\';',
      '      d.hubs27.forEach(function(h) {',
      '        h.branch = String(h.branch || \'Branch\').replace(/^[A-Z]{2}\\s*-\\s*/, \'\').trim();',
      '        h.totalCash = Math.round(Number(h.totalCash) || 0);',
      '        h.target = Math.max(1, Math.round(Number(h.target || h.benchmark || 150000)));',
      '        h.adm = Math.round(Number(h.adm !== undefined ? h.adm : (h.newAdm || 0)));',
      '        h.dueCnt = Math.round(Number(h.dueCnt) || 0);',
      '        h.newCash = Math.round(Number(h.newCash) || 0);',
      '        h.dueCash = Math.round(Number(h.dueCash) || 0);',
      '        h.booked = Math.max(h.newCash, Math.round(Number(h.booked || h.newCash)));',
      '        h.pct = (h.pct !== undefined && isFinite(Number(h.pct))) ? (Math.round(Number(h.pct) * 10) / 10) : (Math.round((h.totalCash / h.target) * 1000) / 10);',
      '        h.bonusPool = Math.round(Number(h.bonusPool) || 0);',
      '        h.hisabBal = Math.round(Number(h.hisabBal) || 0);',
      '      });',
      '      d.hubs27.sort(function(a, b) { return (b.totalCash - a.totalCash) || (b.pct - a.pct); });',
      '      for (var k = 0; k < d.hubs27.length; k++) {',
      '        d.hubs27[k].rank = k + 1;',
      '        d.hubs27[k].gapNext = k > 0 ? Math.max(500, d.hubs27[k - 1].totalCash - d.hubs27[k].totalCash + 500) : 0;',
      '        d.hubs27[k].nextBranch = k > 0 ? (d.hubs27[k - 1].branch || \'Previous Hub\') : \'Holding #1\';',
      '      }',
      '      if (Array.isArray(d.allIndia)) {',
      '        d.allIndia.sort(function(a, b) { return (Number(b.totalCash) || 0) - (Number(a.totalCash) || 0); });',
      '        d.allIndia.forEach(function(ai, idx) {',
      '          ai.rank = idx + 1;',
      '          ai.tag = ai.tag || \'Center\';',
      '          ai.adm = Math.round(Number(ai.adm) || 0);',
      '          ai.newCash = Math.round(Number(ai.newCash) || 0);',
      '          ai.dueCash = Math.round(Number(ai.dueCash) || 0);',
      '          ai.totalCash = Math.round(Number(ai.totalCash) || 0);',
      '        });',
      '      }',
      '      if (Array.isArray(d.counselors)) {',
      '        d.counselors.sort(function(a, b) { return (Number(b.totalCash) || 0) - (Number(a.totalCash) || 0); });',
      '        d.counselors.forEach(function(u, idx) {',
      '          u.rank = idx + 1;',
      '          u.branch = u.branch || u.branches || \'-\';',
      '          u.adm = Math.round(Number(u.adm) || 0);',
      '          u.dueCnt = Math.round(Number(u.dueCnt) || 0);',
      '          u.totalCash = Math.round(Number(u.totalCash) || 0);',
      '          u.dueCash = Math.round(Number(u.dueCash) || 0);',
      '          u.newCash = Math.round(Number(u.newCash !== undefined ? u.newCash : Math.max(0, u.totalCash - u.dueCash)));',
      '          u.booked = Math.max(u.newCash, Math.round(Number(u.booked || u.newCash)));',
      '        });',
      '      }',
      '      if (Array.isArray(d.catalysts)) {',
      '        d.catalysts.forEach(function(st, idx) {',
      '          st.rank = idx + 1;',
      '          st.name = st.name || \'Team Member\';',
      '          st.role = st.role || \'Catalyst / Lead Desk\';',
      '          st.branch = st.branch || st.branches || \'HQ\';',
      '          st.cnt = Math.round(Number(st.cnt !== undefined ? st.cnt : (st.count || 0)));',
      '          st.cash = Math.round(Number(st.cash !== undefined ? st.cash : (st._amt || 0)));',
      '          st.booked = Math.max(st.cash, Math.round(Number(st.booked !== undefined ? st.booked : (st._pkgAmt || st.cash))));',
      '        });',
      '      }',
      '      return d;',
      '    }',
      '',
      '    function purgeStaleArenaIdb2642_() {',
      '      try {',
      '        if (typeof indexedDB === \'undefined\') return;',
      '        var req = indexedDB.open(\'SMYK_TURBO_IDB_V245\', 1);',
      '        req.onsuccess = function(ev) {',
      '          try {',
      '            var db = ev.target.result;',
      '            if (!db.objectStoreNames.contains(\'swr\')) return;',
      '            var tx = db.transaction(\'swr\', \'readwrite\');',
      '            var st = tx.objectStore(\'swr\');',
      '            if (typeof st.getAllKeys === \'function\') {',
      '              var kr = st.getAllKeys();',
      '              kr.onsuccess = function() {',
      '                var keys = kr.result || [];',
      '                for (var i = 0; i < keys.length; i++) {',
      '                  if (String(keys[i]).indexOf(\'getSamyakLiveArenaV229\') !== -1) st.delete(keys[i]);',
      '                }',
      '              };',
      '            }',
      '          } catch (_eTx) {}',
      '        };',
      '      } catch (_eIdb) {}',
      '    }',
      '',
      '    function healHomeRaceTickerDom2642_() {',
      '      var tk = document.getElementById(\'smykHomeRaceTickerV229\');',
      '      if (!tk) return;',
      '      var txt = String(tk.textContent || \'\');',
      '      if (txt.indexOf(\'undefined\') !== -1 || txt.indexOf(\'#NaN\') !== -1) {',
      '        if (!tk.__smyk2642Refreshing && typeof window.refreshArenaV229 === \'function\') {',
      '          tk.__smyk2642Refreshing = true;',
      '          purgeStaleArenaIdb2642_();',
      '          tk.innerHTML = \'<div>&#127942; <b>DEC-26 LIVE RACE:</b> Syncing live branch rank &amp; NEW+DUE leaderboard...</div>\' +',
      '            \'<button type="button" class="sa229-btn active" onclick="window.openSamyakArenaV229()">Open Full Live Leaderboard &rarr;</button>\';',
      '          setTimeout(function() { window.refreshArenaV229(true); }, 80);',
      '        }',
      '      }',
      '    }',
      '',
      '    function hookClientArenaRpc2642_() {',
      '      if (typeof window.invokeCookielessPostRpcV205_ === \'function\' && !window.invokeCookielessPostRpcV205_.__smyk2642Cwr) {',
      '        var _prevPostRpc = window.invokeCookielessPostRpcV205_;',
      '        var wrappedPostRpc = function(fnName, args, okCb, errCb) {',
      '          if (fnName === \'getSamyakLiveArenaV229\' && typeof okCb === \'function\') {',
      '            var origOk = okCb;',
      '            okCb = function(res) { return origOk(normalizeClientArenaPayload2642_(res)); };',
      '          }',
      '          return _prevPostRpc.call(this, fnName, args, okCb, errCb);',
      '        };',
      '        wrappedPostRpc.__v245 = _prevPostRpc.__v245;',
      '        wrappedPostRpc.__smyk2642Cwr = true;',
      '        window.invokeCookielessPostRpcV205_ = wrappedPostRpc;',
      '      }',
      '    }',
      '    hookClientArenaRpc2642_();',
      '    setTimeout(hookClientArenaRpc2642_, 250);',
      '    setTimeout(hookClientArenaRpc2642_, 1200);',
      '    purgeStaleArenaIdb2642_();',
      '    setInterval(healHomeRaceTickerDom2642_, 500);',
      '    setTimeout(function() {',
      '      if (typeof window.refreshArenaV229 === \'function\') window.refreshArenaV229(true);',
      '    }, 1400);',      '})();',
      '<' + '/script>'
    ].join('\n');

    return '<!--SMYK_V264_CWR_READY-->\n' + css + '\n' + js;
  }

  function smyk264cwr_injectClientAddon_(rawHtml) {
    var h = String(rawHtml || '');
    if (!h || h.indexOf('<!--SMYK_V264_CWR_READY-->') !== -1) return h;
    var addon = smyk264cwr_buildClientAddonHtml_();
    var idx = h.lastIndexOf('</body>');
    if (idx !== -1) return h.slice(0, idx) + addon + '\n' + h.slice(idx);
    return h + '\n' + addon;
  }

  // J. Hook into ALL Shell Caches (#37 V256 + #39 ZZZZ2 UltraSlim + #44 Z9C Outer Shell + Outer doGet)

  // G. Fix DEC-26 LIVE RACE '#undefined' & 'Just Rs.0 to overtake #NaN undefined!' permanently!
  function smyk264cwr_normalizeArenaPayload_(res, userObj) {
    if (!res || !res.ok) return res;
    var cleanBr = function(b) {
      return smyk264cwr_clean_(b).replace(/^[A-Z]{2}\s*-\s*/, '') || 'Branch';
    };
    if (!res.syncedAtIst) {
      res.syncedAtIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM hh:mm a') + ' IST';
    }
    if (userObj) {
      var rawVb = userObj.branch || (userObj.allowedBranches && userObj.allowedBranches[0]) || res.viewerBranch || '';
      if (rawVb && rawVb.toUpperCase() !== 'ALL') {
        res.viewerBranch = cleanBr(rawVb);
      } else if (!res.viewerBranch || res.viewerBranch.toUpperCase() === 'ALL') {
        res.viewerBranch = '';
      }
    }

    if (Array.isArray(res.hubs27)) {
      res.hubs27 = res.hubs27.map(function(h) {
        var tot = Math.max(0, Math.round(smyk264cwr_num_(h.totalCash)));
        var tgt = Math.max(1, Math.round(smyk264cwr_num_(h.target || h.benchmark || 150000)));
        var newC = Math.max(0, Math.round(smyk264cwr_num_(h.newCash)));
        var dueC = Math.max(0, Math.round(smyk264cwr_num_(h.dueCash)));
        var pctVal = (h.pct !== undefined && isFinite(Number(h.pct)))
          ? (Math.round(Number(h.pct) * 10) / 10)
          : (Math.round((tot / tgt) * 1000) / 10);
        return {
          branch: cleanBr(h.branch),
          adm: Math.max(0, Math.round(smyk264cwr_num_(h.adm !== undefined ? h.adm : h.newAdm))),
          newAdm: Math.max(0, Math.round(smyk264cwr_num_(h.newAdm !== undefined ? h.newAdm : h.adm))),
          newCash: newC,
          booked: Math.max(newC, Math.round(smyk264cwr_num_(h.booked || newC))),
          dueCnt: Math.max(0, Math.round(smyk264cwr_num_(h.dueCnt))),
          dueCash: dueC,
          totalCash: tot,
          target: tgt,
          proRataTarget: Math.max(0, Math.round(smyk264cwr_num_(h.proRataTarget))),
          pct: pctVal,
          proRataPct: Math.max(0, Math.round(smyk264cwr_num_(h.proRataPct || pctVal))),
          surplus: Math.max(0, Math.round(smyk264cwr_num_(h.surplus))),
          bonusPool: Math.max(0, Math.round(smyk264cwr_num_(h.bonusPool))),
          hisabBal: Math.max(0, Math.round(smyk264cwr_num_(h.hisabBal))),
          hisabUnlocked: Boolean(h.hisabUnlocked !== undefined ? h.hisabUnlocked : (smyk264cwr_num_(h.hisabBal) <= 0))
        };
      });
      res.hubs27.sort(function(a, b) {
        return (b.totalCash - a.totalCash) || (b.pct - a.pct) || a.branch.localeCompare(b.branch);
      });
      for (var k = 0; k < res.hubs27.length; k++) {
        res.hubs27[k].rank = k + 1;
        res.hubs27[k].gapNext = k > 0 ? Math.max(500, res.hubs27[k - 1].totalCash - res.hubs27[k].totalCash + 500) : 0;
        res.hubs27[k].nextBranch = k > 0 ? (res.hubs27[k - 1].branch || 'Previous Hub') : 'Holding #1';
        res.hubs27[k].leadMargin = (k === 0 && res.hubs27.length > 1) ? Math.max(0, res.hubs27[0].totalCash - res.hubs27[1].totalCash) : 0;
        res.hubs27[k].runnerUpBranch = (k === 0 && res.hubs27.length > 1) ? res.hubs27[1].branch : '';
      }
    }

    if (Array.isArray(res.allIndia)) {
      res.allIndia = res.allIndia.map(function(ai) {
        var brClean = cleanBr(ai.branch);
        var isBo = smyk264cwr_isBrandOwnedBranch_(ai.branch);
        var tot = Math.max(0, Math.round(smyk264cwr_num_(ai.totalCash)));
        var dCash = Math.max(0, Math.round(smyk264cwr_num_(ai.dueCash)));
        var nCash = Math.max(0, Math.round(smyk264cwr_num_(ai.newCash !== undefined ? ai.newCash : Math.max(0, tot - dCash))));
        return {
          branch: brClean,
          tag: ai.tag || (isBo ? 'Samyak Hub' : 'Partner Hub'),
          adm: Math.max(0, Math.round(smyk264cwr_num_(ai.adm))),
          dueCnt: Math.max(0, Math.round(smyk264cwr_num_(ai.dueCnt))),
          newCash: nCash,
          dueCash: dCash,
          totalCash: tot
        };
      }).sort(function(a, b) { return (b.totalCash - a.totalCash) || (b.adm - a.adm); });
      for (var m = 0; m < res.allIndia.length; m++) res.allIndia[m].rank = m + 1;
    }

    if (Array.isArray(res.counselors)) {
      res.counselors = res.counselors.map(function(c) {
        var tot = Math.max(0, Math.round(smyk264cwr_num_(c.totalCash)));
        var dCash = Math.max(0, Math.round(smyk264cwr_num_(c.dueCash)));
        var nCash = Math.max(0, Math.round(smyk264cwr_num_(c.newCash !== undefined ? c.newCash : Math.max(0, tot - dCash))));
        return {
          name: smyk264cwr_clean_(c.name) || 'Counselor',
          branch: cleanBr(c.branch || c.branches || '-'),
          adm: Math.max(0, Math.round(smyk264cwr_num_(c.adm))),
          newCash: nCash,
          booked: Math.max(nCash, Math.round(smyk264cwr_num_(c.booked || nCash))),
          dueCnt: Math.max(0, Math.round(smyk264cwr_num_(c.dueCnt))),
          dueCash: dCash,
          totalCash: tot
        };
      }).sort(function(a, b) { return (b.totalCash - a.totalCash) || (b.adm - a.adm); });
      for (var ci = 0; ci < res.counselors.length; ci++) res.counselors[ci].rank = ci + 1;
    }

    if (Array.isArray(res.catalysts)) {
      res.catalysts = res.catalysts.map(function(ct, idx) {
        var csh = Math.max(0, Math.round(smyk264cwr_num_(ct.cash !== undefined ? ct.cash : ct._amt)));
        var bkd = Math.max(csh, Math.round(smyk264cwr_num_(ct.booked !== undefined ? ct.booked : (ct._pkgAmt || csh))));
        return {
          rank: idx + 1,
          name: smyk264cwr_clean_(ct.name) || 'Team Member',
          role: smyk264cwr_clean_(ct.role) || 'Catalyst / Lead Desk',
          branch: cleanBr(ct.branch || ct.branches || 'HQ'),
          cnt: Math.max(0, Math.round(smyk264cwr_num_(ct.cnt !== undefined ? ct.cnt : ct.count))),
          booked: bkd,
          cash: csh
        };
      }).sort(function(a, b) { return (b.booked - a.booked) || (b.cnt - a.cnt); });
      for (var sIdx = 0; sIdx < res.catalysts.length; sIdx++) res.catalysts[sIdx].rank = sIdx + 1;
    }
    return res;
  }

  if (typeof g.getSamyakLiveArenaV229 === 'function' && !g.getSamyakLiveArenaV229.__smyk2642ArenaFix) {
    g.getSamyakLiveArenaV229 = (function(_prevArenaFn) {
      return function(creds, optForce) {
        var userObj = null;
        try { if (typeof authenticateUser_ === 'function') userObj = authenticateUser_(creds); } catch (_eAu) {}
        var rawRes = _prevArenaFn.apply(this, arguments);
        return smyk264cwr_normalizeArenaPayload_(rawRes, userObj);
      };
    })(g.getSamyakLiveArenaV229);
    g.getSamyakLiveArenaV229.__smyk2642ArenaFix = true;
  }

  if (typeof g.SMYK_V262_CFG === 'object' && g.SMYK_V262_CFG) {
    g.SMYK_V262_CFG.OUTER_SHELL_KEY = SMYK_V264_CWR_CFG_.OUTER_SHELL_KEY_V264;
  }
  if (typeof g.__SMYK_V262_OUTER_SHELL_RAM__ === 'object' && g.__SMYK_V262_OUTER_SHELL_RAM__) {
    g.__SMYK_V262_OUTER_SHELL_RAM__.html = '';
    g.__SMYK_V262_OUTER_SHELL_RAM__.exp = 0;
  }
  if (typeof g.SMYK_V256_BOOT_CFG === 'object' && g.SMYK_V256_BOOT_CFG) {
    g.SMYK_V256_BOOT_CFG.SHELL_CACHE_KEY = SMYK_V264_CWR_CFG_.SHELL_CACHE_KEY_V264;
  }

  if (typeof g._smykPrevDoGetBeforeV258_ === 'function' && !g._smykPrevDoGetBeforeV258_.__smyk264cwr) {
    g._smykPrevDoGetBeforeV258_ = (function(_origInner258) {
      return function(e) {
        var out = _origInner258.apply(this, arguments);
        if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
          var c = out.getContent();
          if (c && c.indexOf('<!DOCTYPE html') !== -1 && c.indexOf('<!--SMYK_V264_CWR_READY-->') === -1) {
            out.setContent(smyk264cwr_injectClientAddon_(c));
          }
        }
        return out;
      };
    })(g._smykPrevDoGetBeforeV258_);
    g._smykPrevDoGetBeforeV258_.__smyk264cwr = true;
  }

  if (typeof g.doGet === 'function' && !g.doGet.__smyk264cwrOuter) {
    g.doGet = (function(_origOuter) {
      return function(e) {
        var out = _origOuter.apply(this, arguments);
        if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
          var c = out.getContent();
          if (c && c.indexOf('<!DOCTYPE html') !== -1 && c.indexOf('id="otpStepCard"') === -1 && c.indexOf('<!--SMYK_V264_CWR_READY-->') === -1) {
            out.setContent(smyk264cwr_injectClientAddon_(c));
          }
        }
        return out;
      };
    })(g.doGet);
    g.doGet.__smyk264cwrOuter = true;
  }
})();

function smyk264cwr_purgeAllPortalShellCaches_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  try {
    var c0 = CacheService.getScriptCache();
    c0.remove(SMYK_V264_CWR_CFG_.POLICY_CACHE_KEY);
    c0.remove('SMYK_LIVE_ARENA_DEC26_V229');
    c0.put('SMYK_SRVRD245_GEN', String(Date.now()), 21600);
    var shellPfx = ['SMYK_OUTER_SHELL_V2642_CWR_GZ', 'SMYK_OUTER_SHELL_V264_GZ', 'SMYK_OUTER_SHELL_V2640_GZ', 'SMYK_SAFE_NATIVE_SHELL_GZ_V2642_CWR'];
    var rmKeys = [];
    for (var sp = 0; sp < shellPfx.length; sp++) {
      rmKeys.push(shellPfx[sp], shellPfx[sp] + '_META');
      for (var si = 0; si < 16; si++) rmKeys.push(shellPfx[sp] + ':' + si, shellPfx[sp] + '_C' + si);
    }
    if (typeof c0.removeAll === 'function') c0.removeAll(rmKeys);
  } catch (_e0) {}
  try { if (typeof g.smyk262_purgeShellCaches_ === 'function') g.smyk262_purgeShellCaches_(); } catch (_e1) {}
  try { if (typeof g.smyk261_purgeAllShellAndSlimCaches_ === 'function') g.smyk261_purgeAllShellAndSlimCaches_(); } catch (_e2) {}
  try { if (typeof g.smyk258_clearSlimCaches_ === 'function') g.smyk258_clearSlimCaches_(); } catch (_e3) {}
  try {
    if (typeof g.bumpGenericSheetCacheEpochV159_ === 'function') g.bumpGenericSheetCacheEpochV159_();
    else CacheService.getScriptCache().put('SMYK_GEN_EPOCH_V159', String(Date.now()), 21600);
  } catch (_e4) {}
}

// ----------------------------------------------------------------------------
// 7. 1-CLICK LIVE HISTORICAL RECONCILIATION & ACTIVATION RUNNER
// ----------------------------------------------------------------------------

function RUN_ONCE_EXECUTE_CANCEL_WRITEOFF_AND_REVOKE_V264() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var tStart = Date.now();
  var ledgers = smyk264cwr_ensureHubLedgers_(null, true);
  var admSS = smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.ADMISSIONS_SS_ID, 'ADMISSIONS', 'Admissions-2026');
  var stSS = smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.STUDENT_SS_ID, 'STUDENT', 'SAMYAK STUDENT SHEET');
  var stSh = stSS.getSheetByName('Students');

  // Preload Write-Off Ledger & 2026 Fees Form -> NEW once in memory (0 per-row openById calls!)
  var woOrigMap = {};
  try {
    var woLr = ledgers.woSh.getLastRow();
    if (woLr >= 2) {
      var wVals = ledgers.woSh.getRange(2, 3, woLr - 1, 13).getDisplayValues();
      for (var w = 0; w < wVals.length; w++) {
        var wEid = smyk264cwr_normEnrol_(wVals[w][0]);
        var wGross = Math.round(smyk264cwr_num_(wVals[w][12]));
        if (wEid && wGross > (woOrigMap[wEid] || 0)) woOrigMap[wEid] = wGross;
      }
    }
  } catch (_eWoPre) {}

  var newFormOrigMap = {};
  try {
    var feeSS = smyk264cwr_openSsSafe_(SMYK_V264_CWR_CFG_.FEES_FORM_SS_ID, 'FEES_FORM', '2026 Fees Received Form');
    var nSh = feeSS.getSheetByName('NEW');
    if (nSh && nSh.getLastRow() >= 2) {
      var nVals = nSh.getRange(2, 16, nSh.getLastRow() - 1, 2).getDisplayValues();
      for (var ni = 0; ni < nVals.length; ni++) {
        var nEid = smyk264cwr_normEnrol_(nVals[ni][1]);
        var nFee = Math.round(smyk264cwr_num_(nVals[ni][0]));
        if (nEid && nFee > (newFormOrigMap[nEid] || 0)) newFormOrigMap[nEid] = nFee;
      }
    }
  } catch (_eFeePre) {}

  // Build fast index of Enrolment_ID -> { sh, tabName, rowNumber, curDue, curStatus, curTot, curRecd, curJourney, curOrig } across Admissions-2026
  var admIdx = {};
  for (var t = 0; t < SMYK_V264_CWR_CFG_.ADMISSIONS_TABS.length; t++) {
    var tNm = SMYK_V264_CWR_CFG_.ADMISSIONS_TABS[t];
    var aSh = admSS.getSheetByName(tNm);
    if (!aSh || aSh.getLastRow() < 3) continue;
    var aLr = aSh.getLastRow();
    var aMaxC = aSh.getMaxColumns();
    var coreGrid = aSh.getRange(3, 1, aLr - 2, Math.min(18, aMaxC)).getValues();
    var jGrid = aMaxC >= SMYK_V264_CWR_CFG_.COL_ORIG_FEES
      ? aSh.getRange(3, SMYK_V264_CWR_CFG_.COL_JOURNEY, aLr - 2, 3).getValues()
      : null;
    for (var r = 0; r < coreGrid.length; r++) {
      var k = smyk264cwr_normEnrol_(coreGrid[r][14]);
      if (k && !admIdx[k]) {
        admIdx[k] = {
          sh: aSh,
          tabName: tNm,
          rowNumber: r + 3,
          curDue: smyk264cwr_num_(coreGrid[r][1]),
          curStatus: smyk264cwr_clean_(coreGrid[r][11]),
          curTot: smyk264cwr_num_(coreGrid[r][13]),
          curRecd: smyk264cwr_num_(coreGrid[r][16]),
          curJourney: jGrid ? smyk264cwr_clean_(jGrid[r][0]) : '',
          curOrig: jGrid ? smyk264cwr_num_(jGrid[r][2]) : 0
        };
      }
    }
  }

  var stats = {
    strayHubTabsCleaned: ledgers.removedStrayTabs || [],
    brandOwnedExpertConfirmedAutoCancelled: 0,
    partnerCounselorZeroWriteOffs: 0,
    partnerCorrectionQueueAutoClosed: 0,
    prematureExpertWithoutCounselorHeld: 0,
    brandOwnedQueuedForHqExpertDue: 0
  };

  var stRowsByEid = {};
  var sVals = [];
  if (stSh && stSh.getLastRow() >= 2) {
    sVals = stSh.getRange(2, 1, stSh.getLastRow() - 1, Math.min(34, stSh.getLastColumn())).getDisplayValues();
    for (var si = 0; si < sVals.length; si++) {
      var sEid = smyk264cwr_normEnrol_(sVals[si][14]);
      if (sEid) {
        if (!stRowsByEid[sEid]) stRowsByEid[sEid] = [];
        stRowsByEid[sEid].push(si + 2);
      }
    }
  }

  var sharedBatchCtx = {
    ledgers: ledgers,
    stSh: stSh,
    stRowsByEid: stRowsByEid,
    woOrigMap: woOrigMap,
    newFormOrigMap: newFormOrigMap,
    rowOrigFee: 0
  };

  // Scan SAMYAK STUDENT SHEET -> Students for unfinalized Counselor / HQ Expert Due rows
  for (var i = 0; i < sVals.length; i++) {
    var row = sVals[i];
    var br = smyk264cwr_clean_(row[1]);
    var eid = smyk264cwr_normEnrol_(row[14]);
    if (!br || !eid) continue;
    var cConf = smyk264cwr_clean_(row[27]);
    var cShifted = smyk264cwr_clean_(row[25]);
    var eName = smyk264cwr_clean_(row[30]);
    var eConf = smyk264cwr_clean_(row[31]);

    var isCounsCancel = (cConf.toLowerCase() === 'cancelled') || (cShifted.toLowerCase().indexOf('admission cancelled') !== -1);
    var isExpCancel = (eConf.toLowerCase() === 'cancelled');
    if (!isCounsCancel && !isExpCancel) continue;

    var isBo = smyk264cwr_isBrandOwnedBranch_(br);
    var hit = admIdx[eid];

    if (!isBo && isCounsCancel) {
      if (hit) {
        if (!/cancel/i.test(hit.curStatus) || hit.curDue > 0) {
          sharedBatchCtx.rowOrigFee = hit.curOrig;
          smyk264cwr_executeMasterAutoCancelAndWriteOff_({
            sh: hit.sh,
            rowNumber: hit.rowNumber,
            tabName: hit.tabName,
            enrolId: eid,
            isPartner: true,
            actorLabel: 'v26.4.2 Runner (Partner Counselor Cancelled)',
            reasonNote: 'Counselor Marked Cancelled in Student Sheet',
            verifiedByNote: 'Auto Write-Off to Rs.0 (Partner Policy)',
            batchCtx: sharedBatchCtx,
            skipCacheBust: true
          });
          hit.curStatus = 'Cancelled';
          hit.curDue = 0;
          stats.partnerCounselorZeroWriteOffs++;
        } else if (smyk264cwr_num_(row[6]) > 0 || cConf !== 'Cancelled') {
          stSh.getRange(i + 2, 7).setValue(0);
          stSh.getRange(i + 2, 28).setValue('Cancelled');
        }
      }
    } else if (isBo && isCounsCancel && isExpCancel) {
      if (hit) {
        if (!/cancel/i.test(hit.curStatus) || hit.curDue > 0) {
          sharedBatchCtx.rowOrigFee = hit.curOrig;
          smyk264cwr_executeMasterAutoCancelAndWriteOff_({
            sh: hit.sh,
            rowNumber: hit.rowNumber,
            tabName: hit.tabName,
            enrolId: eid,
            isPartner: false,
            expertName: eName || 'HQ Expert Due',
            actorLabel: 'v26.4.2 Runner (Counselor + HQ Expert Due Confirmed)',
            reasonNote: 'Marked Cancelled by Branch Counselor',
            verifiedByNote: 'Confirmed by HQ Expert Due ' + (eName ? '(' + eName + ')' : ''),
            batchCtx: sharedBatchCtx,
            skipCacheBust: true
          });
          hit.curStatus = 'Cancelled';
          hit.curDue = 0;
          stats.brandOwnedExpertConfirmedAutoCancelled++;
        }
      }
    } else if (isBo && !isCounsCancel && isExpCancel) {
      stSh.getRange(i + 2, 32).setValue('DoubtFul');
      var prevDueCmt = smyk264cwr_clean_(row[32]);
      if (prevDueCmt.indexOf('Awaiting Counselor Cancellation') === -1) {
        stSh.getRange(i + 2, 33).setValue((prevDueCmt ? prevDueCmt + ' | ' : '') + '[Awaiting Counselor Cancellation First]');
      }
      stats.prematureExpertWithoutCounselorHeld++;
    } else if (isBo && isCounsCancel && !isExpCancel) {
      if (hit && !/cancel/i.test(hit.curStatus) && hit.curJourney !== 'Cancel Requested') {
        if (typeof ensureJourneyColumnsOnTab_ === 'function') ensureJourneyColumnsOnTab_(hit.sh);
        sharedBatchCtx.rowOrigFee = hit.curOrig;
        var origQ = smyk264cwr_recoverOriginalTotalFees_(hit.sh, hit.rowNumber, eid, hit.curTot, hit.curRecd, sharedBatchCtx);
        hit.sh.getRange(hit.rowNumber, SMYK_V264_CWR_CFG_.COL_JOURNEY, 1, 5).setValues([[
          'Cancel Requested', smyk264cwr_todayDdMmm_(), origQ, 'Counselor Marked Cancelled', 'Pending HQ Expert Due Cancel'
        ]]);
        if (hit.sh.getMaxColumns() >= SMYK_V264_CWR_CFG_.COL_COUNS_CONF) {
          hit.sh.getRange(hit.rowNumber, SMYK_V264_CWR_CFG_.COL_COUNS_CONF).setValue('Cancelled');
        }
        hit.curJourney = 'Cancel Requested';
        stats.brandOwnedQueuedForHqExpertDue++;
      }
    }
  }

  // Auto-execute pending Partner Branch cancellation requests sitting in Portal_Correction_Queue
  var corrSh = ledgers.hubSS.getSheetByName(SMYK_V264_CWR_CFG_.CORR_QUEUE_TAB);
  if (corrSh && corrSh.getLastRow() >= 2) {
    var cVals = corrSh.getRange(2, 1, corrSh.getLastRow() - 1, Math.min(22, corrSh.getLastColumn())).getDisplayValues();
    for (var c = 0; c < cVals.length; c++) {
      var cr = cVals[c];
      var cBr = smyk264cwr_clean_(cr[4]);
      var cEid = smyk264cwr_normEnrol_(cr[5]);
      var fKey = smyk264cwr_clean_(cr[10]);
      var nVal = smyk264cwr_clean_(cr[13]);
      var stVal = smyk264cwr_clean_(cr[18] || cr[16]).toUpperCase();
      if (stVal === 'PENDING' && cBr && !smyk264cwr_isBrandOwnedBranch_(cBr) && fKey === 'currentStatus' && /cancel|drop/i.test(nVal) && admIdx[cEid]) {
        var pHit = admIdx[cEid];
        sharedBatchCtx.rowOrigFee = pHit.curOrig;
        smyk264cwr_executeMasterAutoCancelAndWriteOff_({
          sh: pHit.sh,
          rowNumber: pHit.rowNumber,
          tabName: pHit.tabName,
          enrolId: cEid,
          isPartner: true,
          actorLabel: smyk264cwr_clean_(cr[2]) + ' (Partner Counselor Auto Write-Off)',
          reasonNote: smyk264cwr_clean_(cr[14]) || 'Partner Counselor Cancellation',
          verifiedByNote: 'Auto Write-Off to Rs.0 (v26.4.2 Partner Rule)',
          batchCtx: sharedBatchCtx,
          skipCacheBust: true
        });
        corrSh.getRange(c + 2, 19, 1, 4).setValues([[
          'APPROVED', 'Auto Partner Write-Off (v26.4.2)', smyk264cwr_todayDdMmm_(), 'Partner Counselor Cancel written off to Rs.0'
        ]]);
        stats.partnerCorrectionQueueAutoClosed++;
      }
    }
  }

  // Bust student, Arena, and shell caches once cleanly at the end
  smyk264cwr_bustStudentAndWaterfallCaches_('');
  try { CacheService.getScriptCache().remove('SMYK_LIVE_ARENA_DEC26_V229'); } catch (_eAr) {}
  smyk264cwr_purgeAllPortalShellCaches_();

  var arenaSample = null;
  try {
    if (typeof g.getSamyakLiveArenaV229 === 'function') {
      var ar = g.getSamyakLiveArenaV229({ email: 'mmittal2000@gmail.com', role: 'Admin' }, true);
      if (ar && ar.hubs27 && ar.hubs27.length) {
        var top1 = ar.hubs27[0];
        var top2 = ar.hubs27[1];
        arenaSample = {
          rank1Ticker: '#' + top1.rank + ' ' + top1.branch + ' (Rs.' + top1.totalCash + ' • ' + top1.pct + '% of Target) — HOLDING #1 CROWN!',
          rank2Ticker: top2 ? ('#' + top2.rank + ' ' + top2.branch + ' — Just Rs.' + top2.gapNext + ' to overtake #' + (top2.rank - 1) + ' ' + top2.nextBranch + '!') : ''
        };
      }
    }
  } catch (_eArTest) {}

  var shellOut = g.doGet({ parameter: {} });
  var html = (shellOut && typeof shellOut.getContent === 'function') ? shellOut.getContent() : '';
  var utf8Bytes = Utilities.newBlob(html, 'text/html', 'portal_v2642.html').getBytes().length;

  var report = {
    ok: Boolean(html.indexOf('<!--SMYK_V264_CWR_READY-->') !== -1 && utf8Bytes < 5000000),
    version: SMYK_V264_CWR_CFG_.VERSION,
    elapsedMs: Date.now() - tStart,
    reconciliationSummary: stats,
    liveArenaTickerVerified: arenaSample,
    nativeHtmlMiB: Math.round((utf8Bytes / (1024 * 1024)) * 1000) / 1000
  };
  Logger.log('=== SAMYAK v26.4.2 ZERO-COLLISION CANCEL/REVOKE & ARENA FIX ACTIVE ===\n' + JSON.stringify(report, null, 2));
  return report;
}


  __g264cwr.__cwr264_adminRevoke_ = adminRevokeCancelledAdmissionV264;
  __g264cwr.__cwr264_getQueue_ = getCancellationAndRevokeQueueV264;
  __g264cwr.__cwr264_runOnce_ = RUN_ONCE_EXECUTE_CANCEL_WRITEOFF_AND_REVOKE_V264;
})();

function adminRevokeCancelledAdmissionV264(creds, payload) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  return g.__cwr264_adminRevoke_(creds, payload);
}

function getCancellationAndRevokeQueueV264(creds) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  return g.__cwr264_getQueue_(creds);
}

function RUN_ONCE_EXECUTE_CANCEL_WRITEOFF_AND_REVOKE_V264() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  return g.__cwr264_runOnce_();
}
