/**
 * ============================================================================
 * SAMYAK ONE PORTAL — SOLUTION-ORIENTED COMPLIANCE WORKBENCH, DEEP-LINK
 * RESOLVER & ZERO-APPROVAL 10:00 AM / 3:00 PM IST AUTO-MAILER (v27.8.0)
 * ============================================================================
 * 1. Strictly 2 Automated Dispatches/Day (10:00 AM & 3:00 PM IST) via native
 *    Google Apps Script MailApp (zero manual confirmation prompts!).
 * 2. 100% Solution-Oriented Emails + Direct Portal Deep-Links:
 *    - Every email row spells out WHERE + WHAT IS RIGHT + HOW TO RESOLVE
 *      and includes a 1-click "Fix / Resolve in Portal ->" deep-link button:
 *      https://portal.samyakinfotech.com/?fix_flag=<KEY>&enrol_id=<ID>&tab=<TAB>
 *    - Core Management (Shankar, Shamshad, Meghna, Monika + CC CMD) receives
 *      the full cross-branch action table (New Today + Carried-Forward).
 *    - Accountable Branch Teams with open flags ALSO receive a clean,
 *      branch-scoped self-service action card linking straight to their items!
 * 3. Zero-Drop Carry-Forward State in `_Compliance_Dispatch_State_V277`.
 * ============================================================================
 */

var SMYK_COMP_CFG_V277 = {
  VERSION: '27.8.0',
  HUB_SHEET_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  WS1_ACCESS_SHEET_ID: '1zEkkj5cXZU9-BEDZoVhIUaonmd3J_iBgrMlz3uK5hbk',
  HUB_URL: 'https://docs.google.com/spreadsheets/d/1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY/edit',
  PORTAL_URL: 'https://portal.samyakinfotech.com',
  SEND_BRANCH_SELF_SERVICE_MAILS: true,
  STATE_TAB: '_Compliance_Dispatch_State_V277',
  CORE_TO: [
    'slsharma365@gmail.com',
    'sham9549813971@gmail.com',
    'smilewithmahak@gmail.com',
    'monikasain223@gmail.com'
  ],
  CMD_CC: 'mmittal2000@gmail.com',
  CORE_EMAIL_SET: {
    'mmittal2000@gmail.com': true,
    'vault.admin@samyakportal.com': true,
    'vault.admin@samyakinfotech.com': true,
    'slsharma365@gmail.com': true,
    'sham9549813971@gmail.com': true,
    'smilewithmahak@gmail.com': true,
    'monikasain223@gmail.com': true
  }
};

function _cStr277_(v) {
  return String(v == null ? '' : v).trim();
}

function _cNormBr277_(b) {
  return _cStr277_(b).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function _cEsc277_(s) {
  return _cStr277_(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _cTodayIstIso277_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
}

function _cTodayIstDisplay277_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'EEEE, dd MMM yyyy (hh:mm a \'IST\')');
}

function _cBuildDeepLink277_(f) {
  var base = SMYK_COMP_CFG_V277.PORTAL_URL + '/?open_workbench=1';
  if (!f) return base;
  return base +
    '&fix_flag=' + encodeURIComponent(_cStr277_(f.flagKey)) +
    (f.enrolId ? ('&enrol_id=' + encodeURIComponent(_cStr277_(f.enrolId))) : '') +
    (f.sourceTab ? ('&tab=' + encodeURIComponent(_cStr277_(f.sourceTab))) : '') +
    (f.rowNumber ? ('&row=' + encodeURIComponent(String(f.rowNumber))) : '');
}

function _cBuildSolutionPlan277_(f) {
  var cat = _cStr277_(f.category).toUpperCase();
  var whereTxt = 'Portal -> My Flags / Workbench (' + _cStr277_(f.sourceTab) + (f.rowNumber ? (' Row #' + f.rowNumber) : '') + ')';
  var whatTxt = _cStr277_(f.fixAction || 'Verify proof and update record.');
  var howBranch = 'Click "Fix in Portal" -> enter verified value/proof inline -> click Submit Fix.';
  var howCore = 'Click "Resolve in Portal" -> inspect proof -> click 1-Tap Verify & Close.';

  if (cat === 'BLANK_UTR' || cat === 'POLLUTED_UTR') {
    whereTxt = 'Portal -> Fees & Receipts Hygiene (' + _cStr277_(f.sourceTab) + ' Row #' + f.rowNumber + ')';
    howBranch = 'Click "Fix in Portal" -> type clean 12-digit PayTM QR / Bank UTR inline -> click Save UTR.';
    howCore = 'Click "Resolve in Portal" -> match 12-digit UTR in bank/PayTM statement -> click Approve & Close.';
  } else if (cat === 'PERSONAL_UPI') {
    whereTxt = 'Portal -> Payment Audit Desk (' + _cStr277_(f.sourceTab) + ' Row #' + f.rowNumber + ')';
    howBranch = 'Transfer amount to official Samyak A/C -> click "Fix in Portal" -> enter settlement UTR.';
    howCore = 'Confirm settlement credit in Samyak bank statement -> click 1-Tap Confirm Recovered.';
  } else if (cat === 'DUPLICATE_RECEIPT' || cat === 'AMOUNT_OR_DUP') {
    whereTxt = 'Portal -> Receipt & Due Audit (' + _cStr277_(f.sourceTab) + ' Row #' + f.rowNumber + ')';
    howBranch = 'Click "Fix in Portal" -> enter exact physical book+serial # OR tap "Request Duplicate Void".';
    howCore = 'Verify physical receipt scan -> click Approve Serial Fix or Confirm Duplicate Void.';
  } else if (cat === 'HIGH_DISCOUNT') {
    whereTxt = 'Portal -> Fee Integrity Desk (_High_Discount_Audit_Log Row #' + f.rowNumber + ')';
    howBranch = 'Click "Fix in Portal" -> attach CMD approval note OR revise Total Fee to Fee Master.';
    howCore = 'Click "Approve Special Discount" (if CMD approved) or "Require Fee Revision".';
  } else if (cat === 'CORRECTION_QUEUE') {
    whereTxt = 'Portal -> Corrections Queue (Portal_Correction_Queue Row #' + f.rowNumber + ')';
    howBranch = 'Click "Open in Portal" -> check status or attach missing receipt/form scan.';
    howCore = 'Click "Resolve in Portal" -> review proof -> click 1-Tap Approve & Apply or Reject.';
  }
  return {
    whereText: whereTxt,
    whatText: whatTxt,
    howBranch: howBranch,
    howCore: howCore,
    portalDeepUrl: _cBuildDeepLink277_(f)
  };
}

function _cOpenHub277_() {
  if (typeof openPortalSheet_ === 'function') {
    try { return openPortalSheet_('PORTAL_HUB'); } catch (_e) {}
  }
  return SpreadsheetApp.openById(SMYK_COMP_CFG_V277.HUB_SHEET_ID);
}

function _cLoadBranchStaffEmailsMap277_(hubSs) {
  var map = {}; // branchCanon -> { emails: {} }
  function ingestAccessSheet(ss) {
    if (!ss) return;
    var sh = ss.getSheetByName('Portal_Access');
    if (!sh || sh.getLastRow() < 2) return;
    var vals = sh.getRange(2, 1, sh.getLastRow() - 1, Math.min(10, sh.getLastColumn())).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      var em = _cStr277_(r[0]).toLowerCase();
      var role = _cStr277_(r[2]).toUpperCase();
      var brRaw = _cStr277_(r[3]);
      var act = _cStr277_(r[4]).toUpperCase();
      if (!em || em.indexOf('@') === -1 || SMYK_COMP_CFG_V277.CORE_EMAIL_SET[em]) continue;
      if (act && act !== 'YES' && act !== 'TRUE' && act !== '1' && act !== 'ACTIVE') continue;
      if (/FACULTY/.test(role) && !/COUNSELOR|MANAGER|BRANCH|ADMIN/.test(role)) continue;
      if (!brRaw || brRaw.toUpperCase() === 'ALL') continue;
      var parts = brRaw.split(',');
      for (var p = 0; p < parts.length; p++) {
        var bc = _cNormBr277_(parts[p]);
        if (!bc) continue;
        if (!map[bc]) map[bc] = {};
        map[bc][em] = true;
      }
    }
  }
  try { ingestAccessSheet(hubSs); } catch (_e1) {}
  try { ingestAccessSheet(SpreadsheetApp.openById(SMYK_COMP_CFG_V277.WS1_ACCESS_SHEET_ID)); } catch (_e2) {}
  return map;
}

function _cGetOrCreateStateSheet277_(ss) {
  var sh = ss.getSheetByName(SMYK_COMP_CFG_V277.STATE_TAB);
  if (!sh) {
    sh = ss.insertSheet(SMYK_COMP_CFG_V277.STATE_TAB);
    sh.getRange(1, 1, 1, 8).setValues([[
      'Flag_Key', 'First_Seen_IST', 'Last_Seen_IST', 'Status',
      'Resolved_By', 'Resolved_At_IST', 'Resolution_Note', 'Owner_Label'
    ]]);
    sh.setFrozenRows(1);
    try { sh.hideSheet(); } catch (_eH) {}
  }
  return sh;
}

function _cLoadStateMap277_(ss) {
  var sh = _cGetOrCreateStateSheet277_(ss);
  var lr = sh.getLastRow();
  var map = {};
  if (lr < 2) return { sh: sh, map: map };
  var vals = sh.getRange(2, 1, lr - 1, 8).getDisplayValues();
  for (var i = 0; i < vals.length; i++) {
    var k = _cStr277_(vals[i][0]);
    if (!k) continue;
    map[k] = {
      row: i + 2,
      key: k,
      firstSeen: _cStr277_(vals[i][1]),
      lastSeen: _cStr277_(vals[i][2]),
      status: _cStr277_(vals[i][3]).toUpperCase() || 'OPEN',
      resolvedBy: _cStr277_(vals[i][4]),
      resolvedAt: _cStr277_(vals[i][5]),
      note: _cStr277_(vals[i][6]),
      ownerLabel: _cStr277_(vals[i][7])
    };
  }
  return { sh: sh, map: map };
}

function _cDaysBetweenIso277_(isoStart, isoEnd) {
  try {
    var d1 = new Date(isoStart + 'T00:00:00Z').getTime();
    var d2 = new Date(isoEnd + 'T00:00:00Z').getTime();
    if (isNaN(d1) || isNaN(d2)) return 0;
    return Math.max(0, Math.round((d2 - d1) / 86400000));
  } catch (_e) {
    return 0;
  }
}

function _cIdxOf277_(headers, patterns) {
  for (var p = 0; p < patterns.length; p++) {
    var rx = patterns[p];
    for (var i = 0; i < headers.length; i++) {
      if (rx.test(String(headers[i] || ''))) return i;
    }
  }
  return -1;
}

function scanLiveComplianceFlagsV277_(persistFirstSeen) {
  var ss = _cOpenHub277_();
  var todayIso = _cTodayIstIso277_();
  var stateWrap = _cLoadStateMap277_(ss);
  var stateMap = stateWrap.map;
  var flags = [];
  var seenKeys = {};

  function pushFlag(f) {
    if (!f || !f.flagKey || seenKeys[f.flagKey]) return;
    var st = stateMap[f.flagKey];
    if (st && st.status === 'RESOLVED') return;
    seenKeys[f.flagKey] = true;
    var firstSeen = (st && st.firstSeen) ? st.firstSeen : todayIso;
    var daysPending = _cDaysBetweenIso277_(firstSeen, todayIso);
    f.firstSeen = firstSeen;
    f.daysPending = daysPending;
    f.isNew = (daysPending === 0);
    f.bucket = f.isNew ? 'NEW' : 'CARRIED_FORWARD';
    f.solution = _cBuildSolutionPlan277_(f);
    f.portalDeepUrl = f.solution.portalDeepUrl;
    flags.push(f);
  }

  // 1. Payment_Audit_Log
  try {
    var shPa = ss.getSheetByName('Payment_Audit_Log');
    if (shPa && shPa.getLastRow() >= 2) {
      var lrPa = shPa.getLastRow();
      var startPa = Math.max(2, lrPa - 350);
      var paHdr = shPa.getRange(1, 1, 1, shPa.getLastColumn()).getDisplayValues()[0];
      var paVals = shPa.getRange(startPa, 1, lrPa - startPa + 1, shPa.getLastColumn()).getDisplayValues();
      var iPaStat = _cIdxOf277_(paHdr, [/audit.*status|status/i]);
      var iPaFlag = _cIdxOf277_(paHdr, [/flag|reason|issue|discrepancy|remarks/i]);
      var iPaBr = _cIdxOf277_(paHdr, [/branch/i]);
      var iPaEnr = _cIdxOf277_(paHdr, [/enrol|student.*id/i]);
      var iPaName = _cIdxOf277_(paHdr, [/student.*name|name|party/i]);
      var iPaAmt = _cIdxOf277_(paHdr, [/amount|fees|recd/i]);
      var iPaProof = _cIdxOf277_(paHdr, [/proof|screenshot|url|link/i]);
      var iPaStaff = _cIdxOf277_(paHdr, [/staff|counselor|added.*by|collected/i]);
      var iPaSrc = _cIdxOf277_(paHdr, [/source|sheet|type/i]);

      for (var r = 0; r < paVals.length; r++) {
        var rowNum = startPa + r;
        var row = paVals[r];
        var stRaw = _cStr277_(iPaStat >= 0 ? row[iPaStat] : '').toUpperCase();
        var flgRaw = _cStr277_(iPaFlag >= 0 ? row[iPaFlag] : '');
        var combined = (stRaw + ' ' + flgRaw).toUpperCase();
        if (/VERIFIED|APPROVED|CLOSED|RESOLVED|OK_PASS|CLEAN/.test(stRaw)) continue;
        if (!/PERSONAL_UPI|MISMATCH|DUPLICATE|MISSING|ALERT|HOLD|FRAUD|FLAG|REVIEW|PENDING/.test(combined)) continue;

        var isPersonalUpi = /PERSONAL_UPI|@YBL|@OK|UNAPPROVED|FOUNDATION/.test(combined);
        var isDupOrMismatch = /DUPLICATE|MISMATCH|AMOUNT/.test(combined);
        var br = _cStr277_(iPaBr >= 0 ? row[iPaBr] : '');
        var enr = _cStr277_(iPaEnr >= 0 ? row[iPaEnr] : '');
        var stu = _cStr277_(iPaName >= 0 ? row[iPaName] : '');
        var amt = _cStr277_(iPaAmt >= 0 ? row[iPaAmt] : '');
        var proof = _cStr277_(iPaProof >= 0 ? row[iPaProof] : '');
        var staff = _cStr277_(iPaStaff >= 0 ? row[iPaStaff] : '');
        var src = _cStr277_(iPaSrc >= 0 ? row[iPaSrc] : 'Payment_Audit_Log');

        pushFlag({
          flagKey: 'PA_R' + rowNum + '_' + (enr || stu || 'ROW'),
          severity: (isPersonalUpi || isDupOrMismatch) ? 'HIGH' : 'MEDIUM',
          category: isPersonalUpi ? 'PERSONAL_UPI' : (isDupOrMismatch ? 'AMOUNT_OR_DUP' : 'MISSING_PROOF'),
          sourceTab: 'Payment_Audit_Log',
          rowNumber: rowNum,
          branch: br || 'Branch Pending',
          enrolId: enr,
          studentName: stu || src,
          accountableStaff: staff || br,
          amount: amt,
          refText: src + ' Row #' + rowNum,
          issueTitle: isPersonalUpi ? 'Personal / Unapproved UPI Alert' : (isDupOrMismatch ? 'Amount / Duplicate Slip Mismatch' : 'Missing Scan / Receipt Verification'),
          issueDetail: flgRaw || stRaw,
          proofUrl: /^https?:\/\//i.test(proof) ? proof : '',
          coreOwner: isPersonalUpi ? 'Shankar Sharma & Shamshad Alam' : 'Shankar Sharma, Shamshad Alam & Monika Sain',
          fixAction: isPersonalUpi
            ? 'Settle funds into official Samyak merchant account & enter bank settlement UTR.'
            : (isDupOrMismatch
              ? 'Match physical receipt/bank credit and update exact amount/serial or void duplicate.'
              : 'Attach signed Admission Form / physical Fee Receipt scan link.')
        });
      }
    }
  } catch (_ePa) {}

  // 2. _Official_Receipts_Ledger (Duplicate / Truncated Receipt #; Blank UTRs routed to self-service hygiene)
  try {
    var shRl = ss.getSheetByName('_Official_Receipts_Ledger');
    if (shRl && shRl.getLastRow() >= 2) {
      var lrRl = shRl.getLastRow();
      var startRl = Math.max(2, lrRl - 260);
      var rlHdr = shRl.getRange(1, 1, 1, shRl.getLastColumn()).getDisplayValues()[0];
      var rlVals = shRl.getRange(startRl, 1, lrRl - startRl + 1, shRl.getLastColumn()).getDisplayValues();
      var iRlBr = _cIdxOf277_(rlHdr, [/branch/i]);
      var iRlEnr = _cIdxOf277_(rlHdr, [/enrol|student.*id/i]);
      var iRlNm = _cIdxOf277_(rlHdr, [/student.*name|name/i]);
      var iRlMode = _cIdxOf277_(rlHdr, [/mode|pay.*type/i]);
      var iRlUtr = _cIdxOf277_(rlHdr, [/utr|txn.*ref|ref/i]);
      var iRlRcpt = _cIdxOf277_(rlHdr, [/receipt|rcpt/i]);
      var iRlAmt = _cIdxOf277_(rlHdr, [/amount|paid.*now|recd/i]);
      var iRlStaff = _cIdxOf277_(rlHdr, [/staff|added|collected|counselor/i]);

      var rcptCounts = {};
      for (var k = 0; k < rlVals.length; k++) {
        var rNo = _cStr277_(iRlRcpt >= 0 ? rlVals[k][iRlRcpt] : '');
        var rBr = _cStr277_(iRlBr >= 0 ? rlVals[k][iRlBr] : '');
        if (rNo) {
          var rk = rBr.toLowerCase() + '::' + rNo;
          rcptCounts[rk] = (rcptCounts[rk] || 0) + 1;
        }
      }

      for (var r2 = 0; r2 < rlVals.length; r2++) {
        var rn2 = startRl + r2;
        var rv = rlVals[r2];
        var br2 = _cStr277_(iRlBr >= 0 ? rv[iRlBr] : '');
        var enr2 = _cStr277_(iRlEnr >= 0 ? rv[iRlEnr] : '');
        var nm2 = _cStr277_(iRlNm >= 0 ? rv[iRlNm] : '');
        var mode2 = _cStr277_(iRlMode >= 0 ? rv[iRlMode] : '');
        var utr2 = _cStr277_(iRlUtr >= 0 ? rv[iRlUtr] : '');
        var rcpt2 = _cStr277_(iRlRcpt >= 0 ? rv[iRlRcpt] : '');
        var amt2 = _cStr277_(iRlAmt >= 0 ? rv[iRlAmt] : '');
        var stf2 = _cStr277_(iRlStaff >= 0 ? rv[iRlStaff] : '');

        var isDupRcpt = rcpt2 && (rcptCounts[br2.toLowerCase() + '::' + rcpt2] || 0) > 1;
        var isDummyRcpt = /^(1234|0000|202609)$/.test(rcpt2);

        if (isDupRcpt || isDummyRcpt) {
          pushFlag({
            flagKey: 'RL_DUP_R' + rn2 + '_' + rcpt2,
            severity: 'HIGH',
            category: 'DUPLICATE_RECEIPT',
            sourceTab: '_Official_Receipts_Ledger',
            rowNumber: rn2,
            branch: br2,
            enrolId: enr2,
            studentName: nm2,
            accountableStaff: stf2 || br2,
            amount: amt2,
            refText: 'Rcpt #' + rcpt2 + ' (' + mode2 + ')',
            issueTitle: isDummyRcpt ? 'Truncated / Dummy Receipt Number' : 'Duplicate Receipt Number in Same Branch',
            issueDetail: 'Receipt #' + rcpt2 + ' (' + mode2 + ') for ' + nm2 + ' (' + enr2 + ').',
            proofUrl: '',
            coreOwner: 'Shankar Sharma & Monika Sain',
            fixAction: 'Enter exact physical book + 4-digit serial number OR void duplicate admission/receipt.'
          });
        }
      }
    }
  } catch (_eRl) {}

  // 3. _Unique_UTR_Ledger
  try {
    var shUtr = ss.getSheetByName('_Unique_UTR_Ledger');
    if (shUtr && shUtr.getLastRow() >= 2) {
      var uVals = shUtr.getRange(2, 1, shUtr.getLastRow() - 1, Math.min(10, shUtr.getLastColumn())).getDisplayValues();
      for (var u = 0; u < uVals.length; u++) {
        var uRow = uVals[u];
        var uVal = _cStr277_(uRow[0]);
        var uBr = _cStr277_(uRow[2] || uRow[3]);
        var uEnr = _cStr277_(uRow[1] || uRow[4]);
        var uBad = /TRANSACTIONREFERENCENO|1234567890/i.test(uVal) || /DUPLICATE|HOLD|ALERT/i.test(uRow.join(' '));
        if (!uBad) continue;
        pushFlag({
          flagKey: 'UTR_R' + (u + 2) + '_' + uVal.slice(0, 18),
          severity: 'HIGH',
          category: 'POLLUTED_UTR',
          sourceTab: '_Unique_UTR_Ledger',
          rowNumber: u + 2,
          branch: uBr || 'Accounts Desk',
          enrolId: uEnr,
          studentName: uEnr || uVal,
          accountableStaff: uBr || 'Accounts Desk',
          amount: _cStr277_(uRow[5] || ''),
          refText: 'UTR: ' + uVal,
          issueTitle: 'Polluted / Dummy / Duplicate UTR in Ledger',
          issueDetail: 'UTR logged as "' + uVal + '" on Row #' + (u + 2) + '.',
          proofUrl: '',
          coreOwner: 'Shankar Sharma & Shamshad Alam',
          fixAction: 'Replace with the clean 12-digit numeric UTR from payment screenshot.'
        });
      }
    }
  } catch (_eUtr) {}

  // 4. _High_Discount_Audit_Log
  try {
    var shHd = ss.getSheetByName('_High_Discount_Audit_Log');
    if (shHd && shHd.getLastRow() >= 2) {
      var hdHdr = shHd.getRange(1, 1, 1, shHd.getLastColumn()).getDisplayValues()[0];
      var hdVals = shHd.getRange(2, 1, shHd.getLastRow() - 1, shHd.getLastColumn()).getDisplayValues();
      var iHdStat = _cIdxOf277_(hdHdr, [/status|approval/i]);
      var iHdBr = _cIdxOf277_(hdHdr, [/branch/i]);
      var iHdEnr = _cIdxOf277_(hdHdr, [/enrol|student.*id/i]);
      var iHdNm = _cIdxOf277_(hdHdr, [/student.*name|name/i]);
      var iHdPct = _cIdxOf277_(hdHdr, [/disc|pct|%/i]);
      var iHdStaff = _cIdxOf277_(hdHdr, [/staff|counselor|added/i]);

      for (var h = 0; h < hdVals.length; h++) {
        var hr = hdVals[h];
        var hSt = _cStr277_(iHdStat >= 0 ? hr[iHdStat] : '').toUpperCase();
        if (/APPROVED|CLOSED|RESOLVED|VERIFIED/.test(hSt)) continue;
        var hEnr = _cStr277_(iHdEnr >= 0 ? hr[iHdEnr] : '');
        var hBr = _cStr277_(iHdBr >= 0 ? hr[iHdBr] : '');
        var hNm = _cStr277_(iHdNm >= 0 ? hr[iHdNm] : '');
        var hPct = _cStr277_(iHdPct >= 0 ? hr[iHdPct] : '');
        var hStf = _cStr277_(iHdStaff >= 0 ? hr[iHdStaff] : '');
        if (!hEnr && !hNm) continue;
        pushFlag({
          flagKey: 'HD_R' + (h + 2) + '_' + (hEnr || hNm),
          severity: 'HIGH',
          category: 'HIGH_DISCOUNT',
          sourceTab: '_High_Discount_Audit_Log',
          rowNumber: h + 2,
          branch: hBr,
          enrolId: hEnr,
          studentName: hNm,
          accountableStaff: hStf || hBr,
          amount: hPct,
          refText: 'Row #' + (h + 2) + ' (' + hPct + ')',
          issueTitle: 'Unapproved High-Discount Admission',
          issueDetail: hNm + ' (' + hEnr + ') booked at discount ' + hPct + ' without CMD approval.',
          proofUrl: '',
          coreOwner: 'Meghna Agarwal & Monika Sain',
          fixAction: 'Attach written CMD discount approval OR revise Total Fee to match Fee Master.'
        });
      }
    }
  } catch (_eHd) {}

  // 5. Portal_Correction_Queue
  try {
    var shCq = ss.getSheetByName('Portal_Correction_Queue');
    if (shCq && shCq.getLastRow() >= 2) {
      var cqHdr = shCq.getRange(1, 1, 1, shCq.getLastColumn()).getDisplayValues()[0];
      var cqVals = shCq.getRange(2, 1, shCq.getLastRow() - 1, shCq.getLastColumn()).getDisplayValues();
      var iCqStat = _cIdxOf277_(cqHdr, [/^status$/i, /decision|status/i]);
      var iCqId = _cIdxOf277_(cqHdr, [/request.*id|req.*id/i]);
      var iCqBr = _cIdxOf277_(cqHdr, [/branch/i]);
      var iCqEnr = _cIdxOf277_(cqHdr, [/enrol|student.*id/i]);
      var iCqNm = _cIdxOf277_(cqHdr, [/student.*name|name/i]);
      var iCqTier = _cIdxOf277_(cqHdr, [/tier|risk|priority|policy/i]);
      var iCqField = _cIdxOf277_(cqHdr, [/field|change|requested/i]);
      var iCqBy = _cIdxOf277_(cqHdr, [/requested.*by|staff|email/i]);
      var iCqProof = _cIdxOf277_(cqHdr, [/proof|url|link/i]);

      for (var c = 0; c < cqVals.length; c++) {
        var cr = cqVals[c];
        var cSt = _cStr277_(iCqStat >= 0 ? cr[iCqStat] : '').toUpperCase();
        if (/APPROVED|REJECTED|CLOSED|DONE|COMPLETED/.test(cSt)) continue;
        var cReqId = _cStr277_(iCqId >= 0 ? cr[iCqId] : ('CR-R' + (c + 2)));
        var cBr = _cStr277_(iCqBr >= 0 ? cr[iCqBr] : '');
        var cEnr = _cStr277_(iCqEnr >= 0 ? cr[iCqEnr] : '');
        var cNm = _cStr277_(iCqNm >= 0 ? cr[iCqNm] : '');
        var cTier = _cStr277_(iCqTier >= 0 ? cr[iCqTier] : 'PENDING');
        var cFld = _cStr277_(iCqField >= 0 ? cr[iCqField] : '');
        var cBy = _cStr277_(iCqBy >= 0 ? cr[iCqBy] : '');
        var cPrf = _cStr277_(iCqProof >= 0 ? cr[iCqProof] : '');
        if (!cEnr && !cNm && !cReqId) continue;

        var isMustRej = /MUST_REJECT|CRITICAL|FEE|COURSE/i.test(cTier + ' ' + cFld);
        pushFlag({
          flagKey: cReqId,
          severity: isMustRej ? 'HIGH' : 'MEDIUM',
          category: 'CORRECTION_QUEUE',
          sourceTab: 'Portal_Correction_Queue',
          rowNumber: c + 2,
          branch: cBr,
          enrolId: cEnr,
          studentName: cNm,
          accountableStaff: cBy || cBr,
          amount: '',
          refText: cReqId + ' (' + cTier + ')',
          issueTitle: /MUST_REJECT/i.test(cTier) ? 'Policy-Blocked Correction (Must Reject)' : 'Pending Correction Decision',
          issueDetail: cFld + ' for ' + cNm + ' (' + cEnr + ')',
          proofUrl: /^https?:\/\//i.test(cPrf) ? cPrf : '',
          coreOwner: 'Meghna Agarwal & Monika Sain',
          fixAction: /MUST_REJECT/i.test(cTier)
            ? 'Reject unverified edit in 1 click and ask branch to attach official proof.'
            : 'Verify proof against receipt/admission record and click Approve & Apply or Reject.'
        });
      }
    }
  } catch (_eCq) {}

  if (persistFirstSeen && flags.length > 0) {
    var newRows = [];
    for (var i = 0; i < flags.length; i++) {
      var fl = flags[i];
      if (!stateMap[fl.flagKey]) {
        newRows.push([fl.flagKey, todayIso, todayIso, 'OPEN', '', '', '', fl.coreOwner]);
      }
    }
    if (newRows.length > 0) {
      var shSt = stateWrap.sh;
      shSt.getRange(shSt.getLastRow() + 1, 1, newRows.length, 8).setValues(newRows);
    }
  }

  flags.sort(function(a, b) {
    if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
    if (a.severity !== b.severity) return a.severity === 'HIGH' ? -1 : 1;
    return (b.rowNumber || 0) - (a.rowNumber || 0);
  });

  return flags;
}

function getComplianceSelfServiceFeedV277(creds, opts) {
  var user = (typeof authenticateUser_ === 'function') ? authenticateUser_(creds) : {
    email: _cStr277_(creds && creds.email).toLowerCase(),
    role: 'Branch',
    canViewAllBranches: false,
    allowedBranches: []
  };
  var em = _cStr277_(user.email).toLowerCase();
  var roleUp = _cStr277_(user.role).toUpperCase();
  var isCoreMgmt = Boolean(
    SMYK_COMP_CFG_V277.CORE_EMAIL_SET[em] ||
    user.canViewAllBranches ||
    /\b(SUPERADMIN|SUB-ADMIN|SUBADMIN|ADMIN|ACCOUNTS|AUDIT|HEAD OFFICE|CMD)\b/.test(roleUp)
  );

  var allFlags = scanLiveComplianceFlagsV277_(false);
  var visible = [];

  if (isCoreMgmt) {
    visible = allFlags;
  } else {
    var allowedCanon = {};
    (user.allowedBranches || []).forEach(function(b) {
      var c = _cNormBr277_(b);
      if (c) allowedCanon[c] = true;
    });
    var staffLow = _cStr277_(user.staffName || em.split('@')[0]).toLowerCase();
    for (var i = 0; i < allFlags.length; i++) {
      var fl = allFlags[i];
      var bCanon = _cNormBr277_(fl.branch);
      var stLow = _cStr277_(fl.accountableStaff).toLowerCase();
      var matchBr = bCanon && allowedCanon[bCanon];
      var matchStaff = staffLow && staffLow.length >= 3 && stLow.indexOf(staffLow) !== -1;
      if (matchBr || matchStaff) visible.push(fl);
    }
  }

  var highCnt = 0, newCnt = 0, cfCnt = 0;
  for (var j = 0; j < visible.length; j++) {
    if (visible[j].severity === 'HIGH') highCnt++;
    if (visible[j].isNew) newCnt++;
    else cfCnt++;
  }

  return {
    ok: true,
    version: SMYK_COMP_CFG_V277.VERSION,
    viewerMode: isCoreMgmt ? 'CORE_MANAGEMENT' : 'ACCOUNTABLE_USER',
    viewerEmail: em,
    viewerName: user.staffName || em,
    counts: { total: visible.length, high: highCnt, newToday: newCnt, carriedForward: cfCnt },
    hubUrl: SMYK_COMP_CFG_V277.HUB_URL,
    flags: visible.slice(0, 120)
  };
}

function resolveComplianceFlagV277(creds, payload) {
  var user = (typeof authenticateUser_ === 'function') ? authenticateUser_(creds) : {
    email: _cStr277_(creds && creds.email).toLowerCase(),
    role: 'ADMIN'
  };
  var em = _cStr277_(user.email).toLowerCase();
  var roleUp = _cStr277_(user.role).toUpperCase();
  var p = payload || {};
  var actionMode = _cStr277_(p.actionMode || 'RESOLVE').toUpperCase();
  var flagKey = _cStr277_(p.flagKey);
  var note = _cStr277_(p.resolutionNote || p.note || 'Verified & resolved via 1-Click Portal Solution');
  if (!flagKey) throw new Error('Missing flagKey.');

  var canResolve = Boolean(
    SMYK_COMP_CFG_V277.CORE_EMAIL_SET[em] ||
    user.canViewAllBranches ||
    /\b(SUPERADMIN|SUB-ADMIN|SUBADMIN|ADMIN|ACCOUNTS|AUDIT|CMD)\b/.test(roleUp)
  );
  if (actionMode !== 'SUBMIT_FIX' && !canResolve) {
    throw new Error('Only Core Accounts / HQ Management can mark items Resolved. Click "Submit My Fix" to submit your correction.');
  }

  var ss = _cOpenHub277_();
  var stateWrap = _cLoadStateMap277_(ss);
  var nowIso = _cTodayIstIso277_();
  var nowDisp = _cTodayIstDisplay277_();
  var newStat = actionMode === 'SUBMIT_FIX' ? 'FIX_SUBMITTED' : (actionMode === 'REJECT' ? 'REJECTED' : 'RESOLVED');
  var existing = stateWrap.map[flagKey];
  if (existing) {
    stateWrap.sh.getRange(existing.row, 3, 1, 5).setValues([[nowIso, newStat, em, nowDisp, note]]);
  } else {
    stateWrap.sh.appendRow([flagKey, nowIso, nowIso, newStat, em, nowDisp, note, em]);
  }
  return { ok: true, flagKey: flagKey, status: newStat, message: 'Saved! Status updated to ' + newStat + '.' };
}

function _cRenderSolutionRowsHtml277_(list, tagLabel, tagBg, tagFg, forBranchUser) {
  return list.slice(0, 35).map(function(f) {
    var sol = f.solution || _cBuildSolutionPlan277_(f);
    var sevColor = f.severity === 'HIGH' ? '#be123c' : '#b45309';
    var prfBtn = f.proofUrl
      ? ' <a href="' + _cEsc277_(f.proofUrl) + '" style="display:inline-block;margin-top:4px;padding:4px 9px;border-radius:6px;background:#eff6ff;color:#1d4ed8;text-decoration:none;font-weight:700;font-size:11.5px;border:1px solid #bfdbfe;">View Proof ↗</a>'
      : '';
    var ageTxt = f.isNew ? 'New Today' : ('Pending ' + f.daysPending + 'd • since ' + f.firstSeen);
    var ctaText = forBranchUser ? '⚡ Open & Submit My Fix →' : '⚡ Open & 1-Click Resolve →';
    var howText = forBranchUser ? sol.howBranch : sol.howCore;
    return '<tr>' +
      '<td style="vertical-align:top;font-weight:700;color:' + sevColor + ';white-space:nowrap;">' +
        _cEsc277_(f.severity) +
        '<br><span style="display:inline-block;margin-top:4px;padding:2px 6px;border-radius:4px;font-size:10.5px;background:' + tagBg + ';color:' + tagFg + ';">' + tagLabel + '</span>' +
        '<div style="margin-top:4px;font-size:11px;color:#64748b;font-weight:600;">' + _cEsc277_(ageTxt) + '</div>' +
      '</td>' +
      '<td style="vertical-align:top;">' +
        '<b>' + _cEsc277_(f.branch) + '</b><br>' +
        '<b>' + _cEsc277_(f.studentName) + '</b>' + (f.enrolId ? (' (' + _cEsc277_(f.enrolId) + ')') : '') +
        (f.amount ? ('<div style="margin-top:2px;font-weight:700;color:#0f172a;">Amount/Val: ' + _cEsc277_(f.amount) + '</div>') : '') +
        '<div style="margin-top:2px;font-size:11.5px;color:#475569;">' + _cEsc277_(f.issueTitle) + ': ' + _cEsc277_(f.issueDetail) + '</div>' +
      '</td>' +
      '<td style="vertical-align:top;background:#f8fafc;">' +
        '<div style="font-size:11.5px;color:#0f172a;margin-bottom:3px;"><b>📍 WHERE:</b> ' + _cEsc277_(sol.whereText) + '</div>' +
        '<div style="font-size:11.5px;color:#065f46;margin-bottom:3px;"><b>🎯 WHAT:</b> ' + _cEsc277_(sol.whatText) + '</div>' +
        '<div style="font-size:11.5px;color:#1e3a8a;"><b>🛠️ HOW:</b> ' + _cEsc277_(howText) + '</div>' +
      '</td>' +
      '<td style="vertical-align:top;min-width:175px;">' +
        '<div style="font-size:11.5px;color:#334155;margin-bottom:6px;"><b>Owner:</b> ' + _cEsc277_(f.coreOwner) + '<br><span style="color:#64748b;">Accountable: ' + _cEsc277_(f.accountableStaff) + '</span></div>' +
        '<a href="' + _cEsc277_(sol.portalDeepUrl) + '" style="display:inline-block;padding:7px 11px;border-radius:7px;background:#059669;color:#ffffff;text-decoration:none;font-weight:800;font-size:12px;">' + ctaText + '</a>' +
        prfBtn +
      '</td>' +
    '</tr>';
  }).join('');
}

function dispatchComplianceDigestEmailV277_(slotType) {
  var isAfternoon = String(slotType || '').toUpperCase() === '3PM';
  var ss = _cOpenHub277_();
  var flags = scanLiveComplianceFlagsV277_(true);
  var newFlags = flags.filter(function(f) { return f.isNew; });
  var cfFlags = flags.filter(function(f) { return !f.isNew; });
  var dateDisp = _cTodayIstDisplay277_();

  if (flags.length === 0) {
    MailApp.sendEmail({
      to: SMYK_COMP_CFG_V277.CMD_CC,
      subject: isAfternoon
        ? '[3 PM Compliance All-Clear] Zero Open Accounts & Ledger Discrepancies'
        : '[10 AM Compliance All-Clear] Zero Open Accounts & Ledger Discrepancies',
      htmlBody: '<p>All-clear as of <b>' + _cEsc277_(dateDisp) + '</b>: Zero open compliance or ledger discrepancies remain in <a href="' + SMYK_COMP_CFG_V277.PORTAL_URL + '/?open_workbench=1">Samyak One Portal</a>.</p>'
    });
    return { ok: true, sentAllClear: true, openCount: 0 };
  }

  var wbUrl = SMYK_COMP_CFG_V277.PORTAL_URL + '/?open_workbench=1';
  var corrUrl = SMYK_COMP_CFG_V277.PORTAL_URL + '/?open_workbench=1&filter=CORR';

  var subject = isAfternoon
    ? '[3 PM STRICT WARNING] ' + flags.length + ' Actionable Discrepancies — Click to Resolve in Portal'
    : '[10 AM Action Digest] ' + newFlags.length + ' New & ' + cfFlags.length + ' Pending Items — 1-Click Portal Links Inside';

  var topBanner =
    '<div style="background:#0f172a;color:#ffffff;padding:14px 18px;border-radius:10px;margin-bottom:14px;font-family:Arial,sans-serif;">' +
      '<div style="font-size:15px;font-weight:800;margin-bottom:4px;">Samyak Solution-Oriented Compliance Workbench (' + _cEsc277_(dateDisp) + ')</div>' +
      '<div style="font-size:12.5px;color:#cbd5e1;margin-bottom:10px;">Every item below tells you <b>WHERE</b> it lives, <b>WHAT</b> is right, <b>HOW</b> to fix it, and gives a <b>1-Click Portal Link</b> that opens straight onto that item for both Core Reviewers and Accountable Branch Staff.</div>' +
      '<a href="' + wbUrl + '" style="display:inline-block;padding:8px 14px;border-radius:8px;background:#10b981;color:#064e3b;text-decoration:none;font-weight:800;font-size:12.5px;margin-right:8px;">⚡ Open Full Solution Workbench in Portal →</a>' +
      '<a href="' + corrUrl + '" style="display:inline-block;padding:8px 14px;border-radius:8px;background:#3b82f6;color:#ffffff;text-decoration:none;font-weight:800;font-size:12.5px;margin-right:8px;">📋 Review Pending Corrections →</a>' +
      '<a href="' + SMYK_COMP_CFG_V277.HUB_URL + '" style="display:inline-block;padding:8px 14px;border-radius:8px;background:#334155;color:#ffffff;text-decoration:none;font-weight:700;font-size:12.5px;">Open Master Hub Sheet ↗</a>' +
    '</div>';

  var tableHtml =
    '<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;font-size:12.5px;border-color:#cbd5e1;">' +
      '<thead><tr style="background:#1e293b;color:#ffffff;text-align:left;">' +
        '<th>Severity</th><th>Branch / Student / Issue</th><th>Solution Guide (WHERE • WHAT • HOW)</th><th>Owner &amp; 1-Click Resolve</th>' +
      '</tr></thead><tbody>' +
      _cRenderSolutionRowsHtml277_(newFlags, 'NEW TODAY', '#fee2e2', '#991b1b', false) +
      _cRenderSolutionRowsHtml277_(cfFlags, 'CARRIED FWD', '#fef3c7', '#92400e', false) +
    '</tbody></table>';

  var htmlBody =
    topBanner +
    tableHtml +
    '<p style="margin-top:12px;font-family:Arial,sans-serif;font-size:12px;color:#475569;">Automated twice-daily dispatch (10:00 AM &amp; 3:00 PM IST). Clicking any green button opens Samyak One Portal directly on that specific record with inline 1-click resolution.</p>' +
    '<p style="font-family:Arial,sans-serif;font-size:12.5px;">Regards,<br><b>Manish Mittal (CMD)</b><br>Samyak IT Solutions Pvt. Ltd.</p>';

  MailApp.sendEmail({
    to: SMYK_COMP_CFG_V277.CORE_TO.join(','),
    cc: SMYK_COMP_CFG_V277.CMD_CC,
    subject: subject,
    htmlBody: htmlBody,
    name: 'Samyak Compliance Workbench'
  });

  // Also send clean branch-scoped self-service action emails ONLY to branches with open items!
  var branchSentCount = 0;
  if (SMYK_COMP_CFG_V277.SEND_BRANCH_SELF_SERVICE_MAILS) {
    try {
      var brEmailsMap = _cLoadBranchStaffEmailsMap277_(ss);
      var byBranch = {};
      for (var b = 0; b < flags.length; b++) {
        var fl = flags[b];
        var bc = _cNormBr277_(fl.branch);
        if (!bc || !brEmailsMap[bc]) continue;
        if (!byBranch[bc]) byBranch[bc] = { branchLabel: fl.branch, items: [], emails: Object.keys(brEmailsMap[bc]) };
        byBranch[bc].items.push(fl);
      }
      var bKeys = Object.keys(byBranch);
      for (var k = 0; k < bKeys.length && branchSentCount < 35; k++) {
        var grp = byBranch[bKeys[k]];
        if (!grp.emails.length || !grp.items.length) continue;
        var brSubj = (isAfternoon ? '[3 PM Branch Action Needed] ' : '[10 AM Branch Action Items] ') +
          grp.items.length + ' Open Portal Item(s) for ' + grp.branchLabel + ' — Click to Fix';
        var brBody =
          '<div style="font-family:Arial,sans-serif;font-size:13px;color:#0f172a;">' +
            '<p>Dear <b>' + _cEsc277_(grp.branchLabel) + '</b> Team,</p>' +
            '<p>You have <b>' + grp.items.length + ' open item(s)</b> needing a quick fix in Samyak One Portal. Each row below shows <b>WHERE</b>, <b>WHAT is right</b>, <b>HOW to fix</b>, and a direct <b>1-Click Portal Button</b> that opens straight onto your item:</p>' +
            '<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:12.5px;border-color:#cbd5e1;">' +
              '<thead><tr style="background:#0f172a;color:#ffffff;text-align:left;"><th>Priority</th><th>Student &amp; Issue</th><th>WHERE • WHAT • HOW</th><th>1-Click Fix Link</th></tr></thead>' +
              '<tbody>' + _cRenderSolutionRowsHtml277_(grp.items, 'ACTION', '#dbeafe', '#1d4ed8', true) + '</tbody>' +
            '</table>' +
            '<p style="margin-top:12px;"><a href="' + wbUrl + '" style="display:inline-block;padding:8px 14px;border-radius:8px;background:#0f172a;color:#ffffff;text-decoration:none;font-weight:800;">Open All My Branch Flags in Portal →</a></p>' +
          '</div>';
        MailApp.sendEmail({
          to: grp.emails.join(','),
          subject: brSubj,
          htmlBody: brBody,
          name: 'Samyak Compliance Workbench'
        });
        branchSentCount++;
      }
    } catch (_eBrMail) {}
  }

  return { ok: true, slot: slotType, totalOpen: flags.length, newCount: newFlags.length, carriedForwardCount: cfFlags.length, branchDigestsSent: branchSentCount };
}

function RUN_10AM_COMPLIANCE_DIGEST_V277() {
  return dispatchComplianceDigestEmailV277_('10AM');
}

function RUN_3PM_COMPLIANCE_WARNING_V277() {
  return dispatchComplianceDigestEmailV277_('3PM');
}

function RUN_COMPLIANCE_DIGEST_NOW_V277() {
  var hr = Number(Utilities.formatDate(new Date(), 'Asia/Kolkata', 'H'));
  return dispatchComplianceDigestEmailV277_(hr >= 14 ? '3PM' : '10AM');
}

function INSTALL_COMPLIANCE_10AM_3PM_TRIGGERS_V277() {
  var existing = ScriptApp.getProjectTriggers();
  for (var i = 0; i < existing.length; i++) {
    var fn = existing[i].getHandlerFunction();
    if (fn === 'RUN_10AM_COMPLIANCE_DIGEST_V277' || fn === 'RUN_3PM_COMPLIANCE_WARNING_V277') {
      ScriptApp.deleteTrigger(existing[i]);
    }
  }
  ScriptApp.newTrigger('RUN_10AM_COMPLIANCE_DIGEST_V277')
    .timeBased().inTimezone('Asia/Kolkata').atHour(10).nearMinute(0).everyDays(1).create();
  ScriptApp.newTrigger('RUN_3PM_COMPLIANCE_WARNING_V277')
    .timeBased().inTimezone('Asia/Kolkata').atHour(15).nearMinute(0).everyDays(1).create();
  return { ok: true, triggers: ['10:00 AM IST', '3:00 PM IST'] };
}
