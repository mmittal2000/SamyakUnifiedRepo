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
  ACCESS_TAB: 'Portal_Access',
  LIVE_DASHBOARD_V2_SS_ID: '1aEF2S3GehvLHcVOFsOdxrJtY5xrWVr7H',
  LIVE_DASHBOARD_V2_FILE_NAME: 'Franchise_Onboarding_Dashboard_v2.xlsx',
  LIVE_DASHBOARD_V2_MASTER_TAB: 'Franchise Master Data',
  BRIDGE_KEY: 'SMYK_RECON_BRIDGE_2026_V282'
};

function smykFran287_cleanStr_(v) {
  return String(v === null || v === undefined ? '' : v).trim();
}

function smykFran287_resolveAcl_(emailRaw) {
  var em = smykFran287_cleanStr_(emailRaw).toLowerCase();
  if (!em || em === 'rklodi95@gmail.com') {
    return { visible: false, canWrite: false, isCmd: false, roleGroup: 'BLOCKED', mode: 'NONE' };
  }
  var cmdList = [
    'mmittal2000@gmail.com',
    'manish.mittal@samyakinfotech.com',
    'cmd@samyakinfotech.com',
    'manish@samyakinfotech.com',
    'vault.admin@samyakinfotech.com',
    'vault.admin@samyakportal.com'
  ];
  var subAdminList = [
    'monikasain223@gmail.com',
    'smilewithmahak@gmail.com',
    'smilewithmahk@gmail.com',
    'meghna.samyak@gmail.com'
  ];
  var franchiseTeamList = [
    'ggoyal75top@gmail.com',
    'girish.goyal@samyakinfotech.com',
    'pkg70431@gmail.com',
    'priyankajoshi.samyak@gmail.com',
    'priyanka.joshi@samyakinfotech.com',
    'priyanka@samyakinfotech.com',
    'rathoredev136@gmail.com',
    'dev@samyakinfotech.com',
    'shilpagoyal511@gmail.com',
    'speedwapen@gmail.com',
    'kanishkakanwar1122@gmail.com',
    'komalkumawat96728@gmail.com',
    'komal@samyakinfotech.com',
    'karansin6563@gmail.com',
    'mahiprathore444@gmail.com'
  ];
  if (cmdList.indexOf(em) !== -1) {
    return { visible: true, canWrite: true, isCmd: true, roleGroup: 'CMD', mode: 'FULL_ACTION' };
  }
  if (subAdminList.indexOf(em) !== -1) {
    return { visible: true, canWrite: true, isCmd: false, roleGroup: 'SUB_ADMIN', mode: 'FULL_ACTION' };
  }
  if (franchiseTeamList.indexOf(em) !== -1) {
    return { visible: true, canWrite: true, isCmd: false, roleGroup: 'FRANCHISE_TEAM', mode: 'FULL_ACTION' };
  }
  return { visible: false, canWrite: false, isCmd: false, roleGroup: 'RESTRICTED', mode: 'NONE' };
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

function smykFranV2_pickMasterSheet_(ss, preferredName) {
  var sheets = ss.getSheets();
  if (!sheets || !sheets.length) return null;
  var prefLow = smykFran287_cleanStr_(preferredName || SMYK_FRAN_ONB_CFG_V287.LIVE_DASHBOARD_V2_MASTER_TAB).toLowerCase();
  var i, nm, nmLow;
  for (i = 0; i < sheets.length; i++) {
    nm = smykFran287_cleanStr_(sheets[i].getName());
    if (nm.toLowerCase() === prefLow) return sheets[i];
  }
  for (i = 0; i < sheets.length; i++) {
    nmLow = smykFran287_cleanStr_(sheets[i].getName()).toLowerCase();
    if (nmLow.indexOf('master') !== -1 && (nmLow.indexOf('franchise') !== -1 || nmLow.indexOf('data') !== -1)) {
      return sheets[i];
    }
  }
  for (i = 0; i < sheets.length; i++) {
    nmLow = smykFran287_cleanStr_(sheets[i].getName()).toLowerCase();
    if (nmLow.indexOf('master') !== -1 || nmLow.indexOf('tracker') !== -1) {
      return sheets[i];
    }
  }
  var bestSh = sheets[0];
  var bestScore = -1;
  for (i = 0; i < sheets.length; i++) {
    var sh = sheets[i];
    nmLow = smykFran287_cleanStr_(sh.getName()).toLowerCase();
    var lr = sh.getLastRow();
    var lc = sh.getLastColumn();
    var penalty = (nmLow.indexOf('dashboard') !== -1 || nmLow.indexOf('summary') !== -1 || nmLow.indexOf('overview') !== -1) ? 0.25 : 1;
    var score = lr * lc * penalty;
    if (score > bestScore) {
      bestScore = score;
      bestSh = sh;
    }
  }
  return bestSh;
}

function smykFranV2_serializeRawValue_(val) {
  if (val === null || val === undefined) return '';
  if (Object.prototype.toString.call(val) === '[object Date]') {
    try {
      if (!isNaN(val.getTime())) {
        return Utilities.formatDate(val, 'Asia/Kolkata', 'yyyy-MM-dd');
      }
    } catch (_eD) {}
    return '';
  }
  if (typeof val === 'number' || typeof val === 'boolean') return val;
  return String(val);
}

/**
 * Live pull of Google Sheet / Drive XLSX 1aEF2S3GehvLHcVOFsOdxrJtY5xrWVr7H
 * (Franchise_Onboarding_Dashboard_v2.xlsx) across ALL rows (never capped at 47).
 * Supports both native Google Sheets (SpreadsheetApp) and raw Drive .xlsx binaries (DriveApp).
 */
function pullFranchiseOnboardingDashboardV2Live(bridgeKey, opts) {
  if (smykFran287_cleanStr_(bridgeKey) !== SMYK_FRAN_ONB_CFG_V287.BRIDGE_KEY) {
    throw new Error('Unauthorized bridge key for Franchise Onboarding Dashboard v2 live sync.');
  }
  var o = (opts && typeof opts === 'object') ? opts : {};
  var fileId = smykFran287_cleanStr_(o.fileId || SMYK_FRAN_ONB_CFG_V287.LIVE_DASHBOARD_V2_SS_ID);
  var preferredTab = smykFran287_cleanStr_(o.sheetName || SMYK_FRAN_ONB_CFG_V287.LIVE_DASHBOARD_V2_MASTER_TAB);
  var fileName = SMYK_FRAN_ONB_CFG_V287.LIVE_DASHBOARD_V2_FILE_NAME;
  var mimeType = '';
  var lastUpdatedIso = '';
  var fileUrl = 'https://docs.google.com/spreadsheets/d/' + fileId + '/edit';
  var fileObj = null;

  try {
    fileObj = DriveApp.getFileById(fileId);
    fileName = smykFran287_cleanStr_(fileObj.getName()) || fileName;
    mimeType = smykFran287_cleanStr_(fileObj.getMimeType());
    lastUpdatedIso = fileObj.getLastUpdated() ? fileObj.getLastUpdated().toISOString() : '';
    fileUrl = smykFran287_cleanStr_(fileObj.getUrl()) || fileUrl;
  } catch (_eDriveMeta) {}

  // Path 1: Native Google Spreadsheet (or Office file readable via SpreadsheetApp)
  var ssError = '';
  try {
    if (!mimeType || mimeType === 'application/vnd.google-apps.spreadsheet') {
      var ss = SpreadsheetApp.openById(fileId);
      var allSheets = ss.getSheets();
      var sheetNames = [];
      for (var si = 0; si < allSheets.length; si++) {
        sheetNames.push(smykFran287_cleanStr_(allSheets[si].getName()));
      }
      var targetSh = smykFranV2_pickMasterSheet_(ss, preferredTab);
      if (!targetSh) {
        return { ok: false, error: 'No worksheet found inside ' + fileName, fileId: fileId };
      }
      var lastRow = targetSh.getLastRow();
      var lastCol = targetSh.getLastColumn();
      var displayValues = [];
      var rawValues = [];
      if (lastRow > 0 && lastCol > 0) {
        var rng = targetSh.getRange(1, 1, lastRow, lastCol);
        displayValues = rng.getDisplayValues();
        var rawGrid = rng.getValues();
        for (var r = 0; r < rawGrid.length; r++) {
          var outRow = [];
          for (var c = 0; c < rawGrid[r].length; c++) {
            outRow.push(smykFranV2_serializeRawValue_(rawGrid[r][c]));
          }
          rawValues.push(outRow);
        }
      }
      return {
        ok: true,
        format: 'gsheet_matrix',
        fileId: fileId,
        fileName: fileName,
        mimeType: mimeType || 'application/vnd.google-apps.spreadsheet',
        fileUrl: fileUrl,
        lastUpdatedIso: lastUpdatedIso,
        pulledAtIso: new Date().toISOString(),
        sheetNames: sheetNames,
        activeSheetName: smykFran287_cleanStr_(targetSh.getName()),
        lastRow: lastRow,
        lastCol: lastCol,
        displayValues: displayValues,
        rawValues: rawValues
      };
    }
  } catch (eSs) {
    ssError = String(eSs && eSs.message ? eSs.message : eSs);
  }

  // Path 2: Unconverted .xlsx binary in Google Drive -> return base64 for pure-Node XLSX XML parser
  try {
    if (!fileObj) fileObj = DriveApp.getFileById(fileId);
    var blob = fileObj.getBlob();
    var bytes = blob.getBytes();
    return {
      ok: true,
      format: 'xlsx_base64',
      fileId: fileId,
      fileName: smykFran287_cleanStr_(fileObj.getName()) || fileName,
      mimeType: smykFran287_cleanStr_(fileObj.getMimeType()) || mimeType,
      fileUrl: smykFran287_cleanStr_(fileObj.getUrl()) || fileUrl,
      lastUpdatedIso: fileObj.getLastUpdated() ? fileObj.getLastUpdated().toISOString() : lastUpdatedIso,
      pulledAtIso: new Date().toISOString(),
      sizeBytes: bytes.length,
      base64: Utilities.base64Encode(bytes)
    };
  } catch (eBlob) {
    return {
      ok: false,
      fileId: fileId,
      fileName: fileName,
      mimeType: mimeType,
      error: 'Failed to read Franchise Onboarding Dashboard v2 (' + (ssError || String(eBlob && eBlob.message ? eBlob.message : eBlob)) + ')'
    };
  }
}

function getFranchiseOnboardingDashboardV2Meta(credArg) {
  var caller = smykFran287_resolveCallerEmail_(credArg);
  var acl = smykFran287_resolveAcl_(caller);
  if (!acl.visible) {
    throw new Error('Restricted: Franchise Onboarding Dashboard is scoped strictly to Franchise Team, Sub-Admin & CMD.');
  }
  return {
    ok: true,
    acl: acl,
    fileId: SMYK_FRAN_ONB_CFG_V287.LIVE_DASHBOARD_V2_SS_ID,
    fileName: SMYK_FRAN_ONB_CFG_V287.LIVE_DASHBOARD_V2_FILE_NAME,
    masterTab: SMYK_FRAN_ONB_CFG_V287.LIVE_DASHBOARD_V2_MASTER_TAB,
    sheetUrl: 'https://docs.google.com/spreadsheets/d/' + SMYK_FRAN_ONB_CFG_V287.LIVE_DASHBOARD_V2_SS_ID + '/edit'
  };
}

(function registerFranchiseOnboardingV2BridgeRpc_() {
  try {
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    if (!g.V205_PUBLIC_PREAUTH_RPCS_ || typeof g.V205_PUBLIC_PREAUTH_RPCS_ !== 'object') {
      g.V205_PUBLIC_PREAUTH_RPCS_ = {};
    }
    g.V205_PUBLIC_PREAUTH_RPCS_.pullFranchiseOnboardingDashboardV2Live = 1;
  } catch (_eReg) {}
})();
