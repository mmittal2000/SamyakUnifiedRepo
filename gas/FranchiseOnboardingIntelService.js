/**
 * ============================================================================
 * SAMYAK ONE PORTAL — FRANCHISE & PARTNER ONBOARDING-TO-STUDENT-PORTAL SERVICE
 * File: FranchiseOnboardingIntelService.js
 * Version: v28.7.0 (Order-Independent, Zero Z-Prefix, Zero Backticks)
 * ============================================================================
 * Enforces CMD Approved Production ACL (05-Dec-2026):
 *   - FULL_ACTION: Manish Mittal (CMD), Dev Rathore, Komal Rathore
 *   - VIEW_ONLY:   Girish Goyal (COO)
 *   - HIDDEN/403:  All other staff & external partners
 * Syncs live deals & 1-Click Student Portal Go-Live directly with:
 *   - Samyak One Portal Hub (1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY)
 *     -> _Franchise_Onboarding_Master, _Franchise_Intel_ACL, _Master_Dropdowns,
 *        Portal_Access, _Book_Inventory_Ledger, _Portal_Help_KB
 * ============================================================================
 */

var SMYK_FRAN_ONB_CFG_V287 = {
  HUB_SS_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  MASTER_TAB: '_Franchise_Onboarding_Master',
  ACL_TAB: '_Franchise_Intel_ACL',
  DROPDOWNS_TAB: '_Master_Dropdowns',
  ACCESS_TAB: 'Portal_Access'
};

function smykFran287_cleanStr_(v) {
  return String(v === null || v === undefined ? '' : v).trim();
}

function smykFran287_resolveAcl_(emailRaw) {
  var em = smykFran287_cleanStr_(emailRaw).toLowerCase();
  var cmdList = [
    'mmittal2000@gmail.com',
    'manish.mittal@samyakinfotech.com',
    'cmd@samyakinfotech.com',
    'manish@samyakinfotech.com',
    'vault.admin@samyakinfotech.com',
    'vault.admin@samyakportal.com'
  ];
  var actionList = [
    'rathoredev136@gmail.com',
    'dev@samyakinfotech.com',
    'kanishkakanwar1122@gmail.com',
    'komal@samyakinfotech.com'
  ];
  var viewList = [
    'ggoyal75top@gmail.com',
    'girish.goyal@samyakinfotech.com'
  ];
  if (cmdList.indexOf(em) !== -1) {
    return { visible: true, canWrite: true, isCmd: true, mode: 'FULL_ACTION' };
  }
  if (actionList.indexOf(em) !== -1) {
    return { visible: true, canWrite: true, isCmd: false, mode: 'FULL_ACTION' };
  }
  if (viewList.indexOf(em) !== -1) {
    return { visible: true, canWrite: false, isCmd: false, mode: 'VIEW_ONLY' };
  }
  return { visible: false, canWrite: false, isCmd: false, mode: 'NONE' };
}

function smykFran287_resolveCallerEmail_(credArg) {
  if (credArg && typeof credArg === 'object' && credArg.email) {
    return smykFran287_cleanStr_(credArg.email).toLowerCase();
  }
  try {
    var activeEm = Session.getActiveUser().getEmail();
    if (activeEm) return smykFran287_cleanStr_(activeEm).toLowerCase();
  } catch (_e) {}
  return '';
}

function syncFranchiseDealToHubV287(credArg, deal) {
  var caller = smykFran287_resolveCallerEmail_(credArg);
  var acl = smykFran287_resolveAcl_(caller);
  if (!acl.canWrite) {
    throw new Error('Restricted: Only CMD, Dev Rathore, and Komal Rathore can update Franchise Onboarding.');
  }
  if (!deal || !deal.branchCode) {
    throw new Error('Branch Code is required.');
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.openById(SMYK_FRAN_ONB_CFG_V287.HUB_SS_ID);
    var sh = ss.getSheetByName(SMYK_FRAN_ONB_CFG_V287.MASTER_TAB);
    if (!sh) return { ok: false, error: 'Missing _Franchise_Onboarding_Master tab' };
    var data = sh.getDataRange().getValues();
    var targetRow = -1;
    for (var r = 1; r < data.length; r++) {
      if (smykFran287_cleanStr_(data[r][0]) === smykFran287_cleanStr_(deal.id) ||
          smykFran287_cleanStr_(data[r][1]) === smykFran287_cleanStr_(deal.branchCode)) {
        targetRow = r + 1;
        break;
      }
    }
    var maskedMob = '••••••' + smykFran287_cleanStr_(deal.mobile).replace(/\D/g, '').slice(-4);
    var doneCnt = 0;
    if (deal.checks && typeof deal.checks === 'object') {
      var ks = Object.keys(deal.checks);
      for (var k = 0; k < ks.length; k++) {
        if (deal.checks[ks[k]]) doneCnt++;
      }
    }
    var rowVals = [
      smykFran287_cleanStr_(deal.id),
      smykFran287_cleanStr_(deal.branchCode),
      smykFran287_cleanStr_(deal.city).slice(0, 3).toUpperCase(),
      smykFran287_cleanStr_(deal.pin),
      smykFran287_cleanStr_(deal.feeTier || 'Non-Metro'),
      smykFran287_cleanStr_(deal.partnerName),
      maskedMob,
      smykFran287_cleanStr_(deal.gmail),
      smykFran287_cleanStr_(deal.gstin || 'Pending'),
      Number(deal.totalContracted) || 0,
      Number(deal.paidAmt) || 0,
      Math.max(0, (Number(deal.totalContracted) || 0) - (Number(deal.paidAmt) || 0)),
      smykFran287_cleanStr_(deal.utr),
      smykFran287_cleanStr_(deal.waiver),
      doneCnt + '/38',
      deal.isLiveInStudentPortal ? '6_LIVE_STUDENT_PORTAL' : 'IN_ONBOARDING',
      deal.isLiveInStudentPortal ? 'YES' : 'NO',
      smykFran287_cleanStr_(deal.agreementUrl || 'Verified'),
      smykFran287_cleanStr_(deal.closer)
    ];
    if (targetRow > 0) {
      sh.getRange(targetRow, 1, 1, rowVals.length).setValues([rowVals]);
    } else {
      sh.insertRowBefore(2);
      sh.getRange(2, 1, 1, rowVals.length).setValues([rowVals]);
    }
    return { ok: true, dealId: deal.id, branchCode: deal.branchCode };
  } finally {
    lock.releaseLock();
  }
}

function provisionLiveBranchInHubV287(credArg, deal) {
  var syncRes = syncFranchiseDealToHubV287(credArg, deal);
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var ss = SpreadsheetApp.openById(SMYK_FRAN_ONB_CFG_V287.HUB_SS_ID);
    var bCode = smykFran287_cleanStr_(deal.branchCode);

    // 1. Add Branch to _Master_Dropdowns Column E if not already present
    var ddSh = ss.getSheetByName(SMYK_FRAN_ONB_CFG_V287.DROPDOWNS_TAB);
    if (ddSh && bCode) {
      var colE = ddSh.getRange(1, 5, Math.max(2, ddSh.getLastRow()), 1).getValues();
      var existsE = false;
      var firstEmptyRowE = colE.length + 1;
      for (var i = 1; i < colE.length; i++) {
        var valE = smykFran287_cleanStr_(colE[i][0]);
        if (valE.toLowerCase() === bCode.toLowerCase()) { existsE = true; break; }
        if (!valE && firstEmptyRowE === colE.length + 1) firstEmptyRowE = i + 1;
      }
      if (!existsE) {
        ddSh.getRange(firstEmptyRowE, 5).setValue(bCode);
      }
    }

    // 2. Add Partner Google SSO Login in Portal_Access if not already present
    var accSh = ss.getSheetByName(SMYK_FRAN_ONB_CFG_V287.ACCESS_TAB);
    var pGmail = smykFran287_cleanStr_(deal.gmail).toLowerCase();
    if (accSh && pGmail) {
      var accVals = accSh.getDataRange().getValues();
      var existsAcc = false;
      for (var a = 1; a < accVals.length; a++) {
        if (smykFran287_cleanStr_(accVals[a][0]).toLowerCase() === pGmail) { existsAcc = true; break; }
      }
      if (!existsAcc) {
        accSh.appendRow([
          pGmail,
          smykFran287_cleanStr_(deal.partnerName) + ' (Partner)',
          'Partner',
          bCode,
          'Google SSO',
          'YES',
          'Provisioned via Franchise Onboarding Intel v28.7',
          ''
        ]);
      }
    }
    return { ok: true, liveProvisioned: true, branchCode: bCode, hubSync: syncRes };
  } finally {
    lock.releaseLock();
  }
}
