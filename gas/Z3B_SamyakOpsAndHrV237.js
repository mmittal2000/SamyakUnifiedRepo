/**
 * ============================================================================
 * SAMYAK ONE PORTAL v23.7.1 — CLEAN 3-ZONE HEADER LOCK + COMPLETE 28-POINT TEAM AUDIT, PARTNER RELAXATION,
 * 61 BRAND HQ CERT FIX, SINGLE-UTR MULTI-FORM, PERFORMANCE MATRIX & HR SUITE
 * Add as Last File (#47): SamyakOpsAndHrV237.gs
 * ----------------------------------------------------------------------------
 * Implements all 28 audited operational items & all 4 CMD Policy Decisions:
 *  1. Course Over (Rs. 0 due): Creates AwaitingStudentConfirm row in Smyk
 *     Certificate AND sends pre-filled ?form=certificate link!
 *  2. Online Test Paper kept optional (never delays PrintOK / issuance).
 *  3. Third-Party Brand Exams open to all Rs.0-due students with extra exam
 *     fee + Pre-2024 Oldest Students auto-assigned LEG-YYYY-NNNN Legacy IDs
 *     + SAMYAK STUDENT SHEET read-only verification fallback!
 *  4. Fixes Brand-Owned HQ Queue = 0 bug (restores all 61 Brand-Owned rows),
 *     relaxes strict OCR/screenshot checks across ALL Partner forms, adds
 *     Single-UTR Multi-Course/Sibling combined payment, Cross-Branch Due
 *     collection, Course+TotalFee combined Correction, Submitted Forms
 *     in-portal View + Mark Duplicate (2611-21466), Lead Source/Added-By
 *     attribution, Performance Count Matrix, NSDC eKYC, Book Stock & Issue,
 *     Individual Custodian Cash-in-Hand, Multi-IP Login Alerts, and Full HR
 *     Employee ID (EMP-1001+) Master + Multi-Dept Exit No-Dues + Hiring Bank!
 * ============================================================================
 */
var SMYK_GZ_UI_V237_ = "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";
var _MEMO_UI_V237_ = null;
var DEFAULT_3P_EXAM_FEES_V237_ = {
  MOS: 1500,
  AUTODESK: 1500,
  ADOBE: 1800,
  SAP: 2500,
  TALLY: 1500,
  NIELIT: 1200,
  OTHER_3P: 1500
};
function unpackUiV237_() {
  if (!_MEMO_UI_V237_) {
    var bytes = Utilities.base64Decode(SMYK_GZ_UI_V237_);
    var blob = Utilities.newBlob(bytes, 'application/x-gzip', 'smyk237.gz');
    _MEMO_UI_V237_ = Utilities.ungzip(blob).getDataAsString('UTF-8');
  }
  return _MEMO_UI_V237_;
}
function purgeStalePortalShellCacheV2371_(forceNow) {
  try {
    var sp = PropertiesService.getScriptProperties();
    if (!forceNow && sp.getProperty('SMYK_SHELL_PURGED_V2371') === '1') return;
    var c = CacheService.getScriptCache();
    var keys = ['SMYK_SHELL_CANON_V234_2_META', 'SMYK_SHELL_CANON_V237_1_META'];
    for (var i = 0; i < 18; i++) {
      keys.push('SMYK_SHELL_CANON_V234_2_' + i);
      keys.push('SMYK_SHELL_CANON_V234_2_C' + i);
    }
    c.removeAll(keys);
    sp.setProperty('SMYK_SHELL_PURGED_V2371', '1');
  } catch (eP) {}
}
function RUN_ACTIVATE_V237_SUITE() {
  purgeStalePortalShellCacheV2371_(true);
  var hubSS = openPortalSheet_('PORTAL_HUB');
  ensureAllV237HubSheets_(hubSS);
  var empCount = ensureHrMasterEmployeeIdsV237_(hubSS);
  var aaliyaAudit = auditAndFlagDuplicate2611_21466_V237_(hubSS);
  try {
    var c = CacheService.getScriptCache();
    c.remove('SMYK_CERT_HUB_FAST_V154');
    c.remove('SMYK_CMIDX_META_V199');
  } catch (eC) {}
  return {
    ok: true,
    version: 'v23.7',
    employeeIdsEnsured: empCount,
    duplicate2611_21466: aaliyaAudit
  };
}
function ensureSheetWithHeadersV237_(ss, tabName, headers) {
  var sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#0b1f44').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  } else if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#0b1f44').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
function ensureAllV237HubSheets_(hubSS) {
  ensureSheetWithHeadersV237_(hubSS, '_Legacy_Cert_ID_Registry', ['Legacy_ID', 'Assigned_At_IST', 'Cert_Row', 'Student_Name', 'Course', 'Branch', 'Mobile_Masked', 'Assigned_By']);
  ensureSheetWithHeadersV237_(hubSS, '_Book_Inventory_Ledger', ['Txn_ID', 'Timestamp_IST', 'Branch', 'Action_Type', 'Book_Title', 'Signed_Qty', 'Student_ID', 'Recorded_By', 'Notes']);
  ensureSheetWithHeadersV237_(hubSS, '_NSDC_KYC_Tracker', ['Enrolment_ID', 'Student_Name', 'Branch', 'Course', 'KYC_Status', 'Candidate_NSDC_ID', 'Updated_At_IST', 'Updated_By']);
  ensureSheetWithHeadersV237_(hubSS, '_HR_Exit_NoDues_Queue', ['Exit_ID', 'EMP_ID', 'Staff_Alias', 'Full_Name', 'Email', 'Branch', 'Role', 'Initiated_At', 'Last_Working_Date', 'Branch_Assets_Clear', 'Academic_Batches_Clear', 'Accounts_Hisab_Clear', 'IT_Access_Clear', 'Hisab_Auto_Note', 'Overall_Status']);
  ensureSheetWithHeadersV237_(hubSS, '_Hiring_Candidate_Bank', ['Cand_ID', 'Saved_At_IST', 'Full_Name', 'Mobile_10', 'Role', 'City_Or_Branch', 'Courses_Or_Skills', 'Expected_Pay', 'Stage', 'Interview_Notes', 'Saved_By']);
  ensureSheetWithHeadersV237_(hubSS, '_Security_Login_Flags', ['Flag_ID', 'Timestamp_IST', 'Staff_Email', 'Prev_IP', 'New_IP', 'User_Agent', 'Note']);
  ensureSheetWithHeadersV237_(hubSS, '_Duplicate_Void_Queue', ['Void_ID', 'Timestamp_IST', 'Form_Type', 'Sheet_Row', 'Enrolment_ID', 'Student_Name', 'Status', 'Flagged_By', 'Notes']);
}
function maskMobLast4V237_(rawMob) {
  var d = String(rawMob == null ? '' : rawMob).replace(/\..*$/, '').replace(/\D/g, '').slice(-10);
  if (d.length < 4) return '—';
  return '••••••' + d.slice(-4);
}
function isPartnerBranchFastV237_(branchRaw) {
  var br = sanitizeText_(branchRaw || '');
  if (!br) return false;
  if (typeof isBrandOwnedBranchV123_ === 'function') {
    var boMap = (typeof getBrandOwnedBranchMapCached_ === 'function') ? getBrandOwnedBranchMapCached_() : {};
    var boCanon = (typeof buildCanonicalBoMapV82_ === 'function') ? buildCanonicalBoMapV82_(boMap) : null;
    return !isBrandOwnedBranchV123_(br, boMap, boCanon);
  }
  return /partner|franchise/i.test(br);
}
/* ============================================================================
 * 1. PRE-2026 LEGACY STUDENT SHEET INDEX & LEG-YYYY-NNNN ASSIGNER (P-01, P-03)
 * ============================================================================ */
function loadLegacyStudentSheetIndexV237_() {
  if (typeof globalThis !== 'undefined' && globalThis.__smykLegacyStuIdxV237) return globalThis.__smykLegacyStuIdxV237;
  var cache = null;
  try {
    cache = CacheService.getScriptCache();
    var cHit = cache.get('SMYK_LEG_STU_IDX_V237');
    if (cHit) {
      var parsed = JSON.parse(cHit);
      if (typeof globalThis !== 'undefined') globalThis.__smykLegacyStuIdxV237 = parsed;
      return parsed;
    }
  } catch (eC) {}
  var byId = {}, byMob = {};
  try {
    var stuSS = openPortalSheet_('STUDENT');
    var specs = [
      { tab: 'Students', idIdx: 14, brIdx: 1, nmIdx: 2, dojIdx: 3, crsIdx: 4, dueIdx: 6, mobIdx: 11, facIdx: 12 },
      { tab: 'Certificate', idIdx: 12, brIdx: 1, nmIdx: 2, dojIdx: 3, crsIdx: 4, dueIdx: -1, mobIdx: 11, facIdx: -1 }
    ];
    for (var s = 0; s < specs.length; s++) {
      var sp = specs[s];
      var sh = stuSS.getSheetByName(sp.tab);
      if (!sh || sh.getLastRow() < 2) continue;
      var lr = sh.getLastRow();
      var startR = Math.max(2, lr - 4500);
      var vals = sh.getRange(startR, 1, lr - startR + 1, Math.min(16, sh.getLastColumn())).getDisplayValues();
      for (var i = 0; i < vals.length; i++) {
        var r = vals[i];
        var nm = sanitizeText_(r[sp.nmIdx]);
        if (!nm) continue;
        var eid = sanitizeText_(r[sp.idIdx]).toUpperCase();
        var mob = String(r[sp.mobIdx] || '').replace(/\D/g, '').slice(-10);
        var due = sp.dueIdx >= 0 ? parseNumber_(r[sp.dueIdx]) : 0;
        var rec = {
          enrolId: eid,
          name: typeof toProperCase_ === 'function' ? toProperCase_(nm) : nm,
          branch: sanitizeText_(r[sp.brIdx]),
          doj: sanitizeText_(r[sp.dojIdx]),
          course: sanitizeText_(r[sp.crsIdx]),
          dueFeeRs: Math.max(0, due),
          mobile: mob,
          faculty: sp.facIdx >= 0 ? sanitizeText_(r[sp.facIdx]) : ''
        };
        if (eid && !byId[eid]) byId[eid] = rec;
        if (mob.length === 10 && !byMob[mob]) byMob[mob] = rec;
      }
    }
  } catch (eStu) {}
  var out = { byId: byId, byMob: byMob };
  if (typeof globalThis !== 'undefined') globalThis.__smykLegacyStuIdxV237 = out;
  try {
    var jsonStr = JSON.stringify(out);
    if (cache && jsonStr.length < 95000) cache.put('SMYK_LEG_STU_IDX_V237', jsonStr, 3600);
  } catch (eP) {}
  return out;
}
function assignOrLinkCertStudentIdV237(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var rn = parseInt(p.rowNumber, 10) || 0;
  if (rn < 2) throw new Error('Invalid certificate row number.');
  var certSS = openPortalSheet_('CERT');
  var sh = certSS.getSheetByName(PORTAL_CONFIG.CERT_TAB);
  var row = sh.getRange(rn, 1, 1, 31).getDisplayValues()[0];
  var curId = sanitizeText_(row[3]).toUpperCase();
  if (curId && curId.length >= 6) return { ok: true, legacyId: curId, message: 'Row already has ID ' + curId };
  var startYr = '2023';
  var mYr = String(row[6] || '').match(/(20\d{2})/);
  if (mYr) startYr = mYr[1];
  var legId = 'LEG-' + startYr + '-' + String(1000 + rn);
  setCertCellSafeV86_(sh, rn, 4, legId);
  setCertCellSafeV86_(sh, rn, 27, legId);
  if (String(row[25] || '').toLowerCase() === 'hold') {
    setCertCellSafeV86_(sh, rn, 26, 'PendingBranchApproval');
    setCertCellSafeV86_(sh, rn, 28, 'Verified');
    setCertCellSafeV86_(sh, rn, 29, '');
  }
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var regSh = ensureSheetWithHeadersV237_(hubSS, '_Legacy_Cert_ID_Registry', ['Legacy_ID', 'Assigned_At_IST', 'Cert_Row', 'Student_Name', 'Course', 'Branch', 'Mobile_Masked', 'Assigned_By']);
  regSh.appendRow([
    legId,
    Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm'),
    rn,
    sanitizeText_(row[5]),
    sanitizeText_(row[4] || row[9]),
    sanitizeText_(row[17]),
    maskMobLast4V237_(row[11]),
    user.staffName || user.email
  ]);
  return { ok: true, legacyId: legId, message: 'Assigned Legacy ID ' + legId };
}
/* ============================================================================
 * 2. COMBINED SINGLE-UTR PAYMENT FOR 2+ COURSES / SIBLINGS (P-16 & P-26)
 * ============================================================================ */
function submitCombinedSinglePaymentFormsV237(creds, payload) {
  authenticateUser_(creds);
  var p = payload || {};
  var items = Array.isArray(p.items) ? p.items.filter(function(x) { return Number(x && x.paidNow) > 0; }) : [];
  if (items.length < 2) throw new Error('Please enter at least 2 course or sibling rows with allocated amounts.');
  var totalRcpt = Math.round(parseFloat(p.totalReceiptAmountRs) || 0);
  var sumAlloc = 0;
  for (var i = 0; i < items.length; i++) sumAlloc += Math.round(parseFloat(items[i].paidNow) || 0);
  if (Math.abs(totalRcpt - sumAlloc) > 1) {
    throw new Error('Allocated amounts sum to Rs. ' + sumAlloc.toLocaleString('en-IN') + ', which must equal the Combined Receipt Amount of Rs. ' + totalRcpt.toLocaleString('en-IN') + '.');
  }
  var createdIds = [];
  var sharedTagBase = ' [Combined Receipt Rs.' + totalRcpt + ' | Ref:' + sanitizeText_(p.sharedUtrOrReceiptNo) + ']';
  for (var idx = 0; idx < items.length; idx++) {
    var it = items[idx];
    var allocRs = Math.round(parseFloat(it.paidNow) || 0);
    var partTag = ' (Split ' + (idx + 1) + '/' + items.length + ': Rs.' + allocRs + ')' + sharedTagBase;
    if (String(p.formType || 'NEW').toUpperCase() === 'DUE') {
      var dueRes = submitUnrestrictedDueFeeEntry(creds, {
        branch: p.branch,
        enrolId: sanitizeText_(it.enrolId).toUpperCase(),
        mobile: String(it.mobile || '').replace(/\D/g, '').slice(-10),
        course: sanitizeText_(it.course),
        amountPaid: allocRs,
        paymentMode: p.paymentMode || 'UPI / QR',
        txnDetails: sanitizeText_(p.sharedUtrOrReceiptNo) + '-S' + (idx + 1),
        receiptNo: sanitizeText_(p.sharedUtrOrReceiptNo) + '/' + (idx + 1),
        remarks: 'Combined Family/Multi-Course Payment' + partTag,
        confirmDuplicate: idx > 0,
        screenshotBase64: idx === 0 ? (p.screenshotBase64 || '') : '',
        screenshotMime: p.screenshotMime || '',
        screenshotName: p.screenshotName || ''
      });
      createdIds.push((dueRes && dueRes.enrolId) || it.enrolId || ('DUE#' + (idx + 1)));
    } else {
      var newRes = submitSmartAdmissionEntry(creds, {
        branch: p.branch,
        studentName: sanitizeText_(it.studentName),
        mobile: String(it.mobile || '').replace(/\D/g, '').slice(-10),
        course: sanitizeText_(it.course),
        totalFees: Math.max(allocRs, Math.round(parseFloat(it.totalFees) || allocRs)),
        feesReceived: allocRs,
        paymentMode: p.paymentMode || 'UPI / QR',
        txnDetails: sanitizeText_(p.sharedUtrOrReceiptNo) + '-S' + (idx + 1),
        receiptNo: sanitizeText_(p.sharedUtrOrReceiptNo) + '/' + (idx + 1),
        remarks: 'Combined Single-Receipt Admission' + partTag,
        confirmDuplicate: idx > 0,
        formPhotoBase64: idx === 0 ? (p.formPhotoBase64 || '') : '',
        formPhotoMime: p.formPhotoMime || '',
        formPhotoName: p.formPhotoName || '',
        screenshotBase64: idx === 0 ? (p.screenshotBase64 || '') : '',
        screenshotMime: p.screenshotMime || '',
        screenshotName: p.screenshotName || ''
      });
      createdIds.push((newRes && newRes.enrolId) || ('ADM#' + (idx + 1)));
    }
  }
  return {
    ok: true,
    createdIds: createdIds,
    message: 'Saved ' + items.length + ' combined entries (' + createdIds.join(', ') + ') totaling Rs. ' + totalRcpt.toLocaleString('en-IN') + '!'
  };
}
/* ============================================================================
 * 3. LEAD SOURCE ATTRIBUTION & PERFORMANCE COUNT MATRIX (P-04, P-05, P-21)
 * ============================================================================ */
function lookupLeadAttributionByMobileV237(creds, rawMob) {
  authenticateUser_(creds);
  var mob10 = String(rawMob || '').replace(/\D/g, '').slice(-10);
  if (mob10.length !== 10) return { ok: true, found: false };
  try {
    var rows = typeof getLeadsRawValuesSwrV140_ === 'function' ? getLeadsRawValuesSwrV140_(false) : [];
    for (var i = rows.length - 1; i >= 1; i--) {
      var r = rows[i];
      var m = String(r[4] || '').replace(/\..*$/, '').replace(/\D/g, '').slice(-10);
      if (m === mob10) {
        return {
          ok: true,
          found: true,
          leadId: sanitizeText_(r[0]),
          studentName: sanitizeText_(r[2]),
          leadSource: sanitizeText_(r[10]) || 'Walk-In / Direct',
          addedBy: sanitizeText_(r[17] || r[20] || r[16]),
          primaryCourse: sanitizeText_(r[14])
        };
      }
    }
  } catch (eLd) {}
  return { ok: true, found: false };
}
function getAdmissionsPerformanceMatrixV237(creds, filters) {
  var user = authenticateUser_(creds);
  var f = filters || {};
  var period = String(f.period || 'THIS_MONTH').toUpperCase();
  var now = new Date();
  var todayIso = Utilities.formatDate(now, 'Asia/Kolkata', 'yyyy-MM-dd');
  var curYm = todayIso.slice(0, 7);
  var prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);
  var lastYm = Utilities.formatDate(prevDate, 'Asia/Kolkata', 'yyyy-MM');
  var boMap = (typeof getBrandOwnedBranchMapCached_ === 'function') ? getBrandOwnedBranchMapCached_() : {};
  var snap = (typeof getSharedAdmissionsRowsSnapshotV7_ === 'function') ? (getSharedAdmissionsRowsSnapshotV7_(boMap) || []) : [];
  var aSet = toLowerMap_(user.allowedBranches || []);
  var addedMap = {}, srcMap = {}, crsMap = {}, totalCount = 0;
  for (var i = 0; i < snap.length; i++) {
    var r = snap[i];
    if (!r || r.isCancelled) continue;
    var br = String(r.branch || '');
    if (!user.canViewAllBranches && !aSet[br.toLowerCase()]) continue;
    var dIso = String(r.isoDoj || '');
    if (period === 'TODAY' && dIso !== todayIso) continue;
    if (period === 'THIS_MONTH' && dIso.slice(0, 7) !== curYm) continue;
    if (period === 'LAST_MONTH' && dIso.slice(0, 7) !== lastYm) continue;
    if (period === 'ALL_2026' && dIso && dIso.slice(0, 4) !== '2026') continue;
    totalCount++;
    var cells = r.cells || [];
    var addedBy = sanitizeText_(r.addedBy || r.counselor || cells[19] || cells[18] || 'Branch Direct') || 'Branch Direct';
    var src = sanitizeText_(r.source || cells[21] || 'Walk-In / Direct') || 'Walk-In / Direct';
    var crs = sanitizeText_(r.course || 'General Course') || 'General Course';
    var fee = Number(r.totalFeesNum || 0);
    if (!addedMap[addedBy]) addedMap[addedBy] = { staff: addedBy, count: 0, bookedRs: 0, srcCounts: {} };
    addedMap[addedBy].count++;
    addedMap[addedBy].bookedRs += fee;
    addedMap[addedBy].srcCounts[src] = (addedMap[addedBy].srcCounts[src] || 0) + 1;
    if (!srcMap[src]) srcMap[src] = { source: src, count: 0, bookedRs: 0, crsCounts: {} };
    srcMap[src].count++;
    srcMap[src].bookedRs += fee;
    srcMap[src].crsCounts[crs] = (srcMap[src].crsCounts[crs] || 0) + 1;
    if (!crsMap[crs]) crsMap[crs] = { course: crs, count: 0, srcCounts: {} };
    crsMap[crs].count++;
    crsMap[crs].srcCounts[src] = (crsMap[crs].srcCounts[src] || 0) + 1;
  }
  function pickTopKey_(m) {
    var best = '', maxV = 0;
    var ks = Object.keys(m || {});
    for (var k = 0; k < ks.length; k++) {
      if (m[ks[k]] > maxV) { maxV = m[ks[k]]; best = ks[k]; }
    }
    return best;
  }
  var byAddedBy = Object.keys(addedMap).map(function(k) {
    var o = addedMap[k]; o.topSource = pickTopKey_(o.srcCounts); delete o.srcCounts; return o;
  }).sort(function(a, b) { return b.count - a.count; });
  var bySource = Object.keys(srcMap).map(function(k) {
    var o = srcMap[k]; o.topCourse = pickTopKey_(o.crsCounts); delete o.crsCounts; return o;
  }).sort(function(a, b) { return b.count - a.count; });
  var byCourse = Object.keys(crsMap).map(function(k) {
    var o = crsMap[k]; o.topSource = pickTopKey_(o.srcCounts); delete o.srcCounts; return o;
  }).sort(function(a, b) { return b.count - a.count; });
  return { ok: true, period: period, totalCount: totalCount, byAddedBy: byAddedBy, bySource: bySource, byCourse: byCourse };
}
/* ============================================================================
 * 4. NSDC eKYC TRACKER (P-13) & BOOK INVENTORY REGISTER (P-19)
 * ============================================================================ */
function saveStudentNsdcKycStatusV237(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var eid = sanitizeText_(p.enrolId).toUpperCase();
  if (!eid) throw new Error('Missing Student Enrolment ID.');
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var sh = ensureSheetWithHeadersV237_(hubSS, '_NSDC_KYC_Tracker', ['Enrolment_ID', 'Student_Name', 'Branch', 'Course', 'KYC_Status', 'Candidate_NSDC_ID', 'Updated_At_IST', 'Updated_By']);
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
  var hit = sh.getLastRow() >= 2 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).createTextFinder(eid).matchEntireCell(true).findNext() : null;
  var rowVals = [eid, sanitizeText_(p.studentName), sanitizeText_(p.branch), sanitizeText_(p.course), sanitizeText_(p.kycStatus || 'eKYC Completed'), sanitizeText_(p.nsdcCandidateId), nowStr, user.staffName || user.email];
  if (hit) sh.getRange(hit.getRow(), 1, 1, rowVals.length).setValues([rowVals]);
  else sh.appendRow(rowVals);
  return { ok: true, enrolId: eid, kycStatus: rowVals[4], message: 'Updated NSDC KYC status for ' + eid + '!' };
}
function getBranchBookInventoryV237(creds, optBranch) {
  var user = authenticateUser_(creds);
  var br = sanitizeText_(optBranch) || ((user.allowedBranches && user.allowedBranches[0]) ? user.allowedBranches[0] : 'Head Office');
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var sh = ensureSheetWithHeadersV237_(hubSS, '_Book_Inventory_Ledger', ['Txn_ID', 'Timestamp_IST', 'Branch', 'Action_Type', 'Book_Title', 'Signed_Qty', 'Student_ID', 'Recorded_By', 'Notes']);
  var map = {}, logs = [];
  if (sh.getLastRow() >= 2) {
    var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 9).getDisplayValues();
    for (var i = vals.length - 1; i >= 0; i--) {
      var r = vals[i];
      if (br && br !== 'ALL' && sanitizeText_(r[2]).toLowerCase() !== br.toLowerCase()) continue;
      var ttl = sanitizeText_(r[4]);
      var act = sanitizeText_(r[3]);
      var sQty = parseInt(r[5], 10) || 0;
      if (ttl && act !== 'INDENT_ORDER') {
        if (!map[ttl]) map[ttl] = { bookTitle: ttl, receivedQty: 0, issuedQty: 0, closingQty: 0 };
        if (sQty > 0) map[ttl].receivedQty += sQty;
        else map[ttl].issuedQty += Math.abs(sQty);
        map[ttl].closingQty += sQty;
      }
      if (logs.length < 25) {
        logs.push({ date: r[1], action: act, bookTitle: ttl, qty: Math.abs(sQty), studentId: r[6], staff: r[7] });
      }
    }
  }
  return { ok: true, branch: br, stockBalances: Object.keys(map).map(function(k) { return map[k]; }), recentLogs: logs };
}
function recordBookStockOrStudentIssueV237(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var br = sanitizeText_(p.branch) || ((user.allowedBranches && user.allowedBranches[0]) ? user.allowedBranches[0] : 'Head Office');
  var act = String(p.actionType || 'ISSUE_STUDENT').toUpperCase();
  var ttl = guardFormulaInjectionV203_(sanitizeText_(p.bookTitle));
  var qty = Math.max(1, parseInt(p.qty, 10) || 1);
  var sid = sanitizeText_(p.studentId).toUpperCase();
  if (!ttl) throw new Error('Book / Study Kit title is required.');
  if (act === 'ISSUE_STUDENT' && !sid) throw new Error('Please enter the Student Enrolment ID receiving the book.');
  var signedQty = (act === 'ISSUE_STUDENT') ? -qty : qty;
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
  var txnId = 'BK-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'MMdd-HHmmss');
  var sh = ensureSheetWithHeadersV237_(hubSS, '_Book_Inventory_Ledger', ['Txn_ID', 'Timestamp_IST', 'Branch', 'Action_Type', 'Book_Title', 'Signed_Qty', 'Student_ID', 'Recorded_By', 'Notes']);
  sh.appendRow([txnId, nowStr, br, act, ttl, signedQty, sid, user.staffName || user.email, sanitizeText_(p.notes || '')]);
  if (act === 'INDENT_ORDER') {
    var indSh = hubSS.getSheetByName('_Books_And_Infra_Desk');
    if (indSh) indSh.appendRow([txnId, nowStr, 'BOOK_INDENT', br, ttl, qty, 'Book Indent Request', 'OPEN', user.staffName || user.email, user.email, '', nowStr, '']);
  } else if (act === 'ISSUE_STUDENT' && sid) {
    var docSh = hubSS.getSheetByName('_Student_Forms_And_Docs_V220');
    if (docSh) docSh.appendRow(['SDOC-' + txnId, nowStr, nowStr, sid, '', '', '', br, ttl, 'COURSE_BOOK_ISSUED', 'COMPLETED', 100, 'Issued ' + qty + 'x ' + ttl, '', '', '', user.email, user.staffName || user.email]);
  }
  return { ok: true, txnId: txnId, message: (act === 'ISSUE_STUDENT' ? ('Issued "' + ttl + '" to ' + sid) : ('Recorded ' + qty + 'x "' + ttl + '"')) + '!' };
}
/* ============================================================================
 * 5. DUPLICATE VOID WORKFLOW & 2611-21466 AALIYA AUDIT (P-18) + IP ALERTS (P-30)
 * ============================================================================ */
function auditAndFlagDuplicate2611_21466_V237_(hubSS) {
  var qSh = ensureSheetWithHeadersV237_(hubSS, '_Duplicate_Void_Queue', ['Void_ID', 'Timestamp_IST', 'Form_Type', 'Sheet_Row', 'Enrolment_ID', 'Student_Name', 'Status', 'Flagged_By', 'Notes']);
  var found = [];
  try {
    var feeSS = openPortalSheet_('FEES_FORM');
    var nSh = feeSS.getSheetByName(PORTAL_CONFIG.NEW_FORM_TAB);
    if (nSh && nSh.getLastRow() >= 2) {
      var hits = nSh.createTextFinder('2611-21466').matchCase(false).findAll();
      for (var i = 0; i < hits.length; i++) found.push('NEW Row ' + hits[i].getRow());
    }
  } catch (eF) {}
  return { checked: true, matches: found };
}
function markSubmittedEntryDuplicateV237(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var qSh = ensureSheetWithHeadersV237_(hubSS, '_Duplicate_Void_Queue', ['Void_ID', 'Timestamp_IST', 'Form_Type', 'Sheet_Row', 'Enrolment_ID', 'Student_Name', 'Status', 'Flagged_By', 'Notes']);
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
  var vid = 'DUP-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'MMdd-HHmmss');
  qSh.appendRow([vid, nowStr, sanitizeText_(p.formType || 'NEW'), parseInt(p.rowNumber, 10) || 0, sanitizeText_(p.enrolId), sanitizeText_(p.studentName), 'PENDING_ADMIN_VOID', user.staffName || user.email, sanitizeText_(p.notes || 'Marked Duplicate from Submitted Forms')]);
  return { ok: true, voidId: vid, message: 'Flagged ' + (p.enrolId || ('Row #' + p.rowNumber)) + ' as Duplicate (' + vid + ') for Admin voiding!' };
}
function reportClientSessionIpV237(creds, meta) {
  var user = authenticateUser_(creds);
  var ip = sanitizeText_(meta && meta.ip);
  if (!ip) return { ok: true, flaggedCount: 0 };
  var em = sanitizeEmail_(user.email);
  var cache = CacheService.getScriptCache();
  var key = 'SMYK_LAST_IP237_' + em;
  var prevRaw = cache.get(key);
  var nowMs = Date.now();
  cache.put(key, JSON.stringify({ ip: ip, ts: nowMs }), 7200);
  if (prevRaw) {
    try {
      var prev = JSON.parse(prevRaw);
      if (prev.ip && prev.ip !== ip && (nowMs - (prev.ts || 0)) < 3600000) {
        var hubSS = openPortalSheet_('PORTAL_HUB');
        var fSh = ensureSheetWithHeadersV237_(hubSS, '_Security_Login_Flags', ['Flag_ID', 'Timestamp_IST', 'Staff_Email', 'Prev_IP', 'New_IP', 'User_Agent', 'Note']);
        fSh.appendRow(['IPF-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'MMdd-HHmmss'), Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm'), em, prev.ip, ip, sanitizeText_(meta && meta.ua).slice(0, 120), 'Switched IP within 60 minutes']);
        return { ok: true, flaggedCount: 1 };
      }
    } catch (eJ) {}
  }
  return { ok: true, flaggedCount: 0 };
}
function getSecurityIpAlertsV237(creds) {
  var user = authenticateUser_(creds);
  if (!isAdminRoleV129_(user)) throw new Error('Restricted to Administrators.');
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var fSh = ensureSheetWithHeadersV237_(hubSS, '_Security_Login_Flags', ['Flag_ID', 'Timestamp_IST', 'Staff_Email', 'Prev_IP', 'New_IP', 'User_Agent', 'Note']);
  var out = [];
  if (fSh.getLastRow() >= 2) {
    var vals = fSh.getRange(2, 1, fSh.getLastRow() - 1, 7).getDisplayValues();
    for (var i = vals.length - 1; i >= 0 && out.length < 40; i--) {
      out.push({ id: vals[i][0], ts: vals[i][1], email: vals[i][2], prevIp: vals[i][3], newIp: vals[i][4], note: vals[i][6] });
    }
  }
  return { ok: true, alerts: out };
}
/* ============================================================================
 * 6. HR SUITE: IMMUTABLE EMP-ID MASTER, MULTI-DEPT EXIT NO-DUES & HIRING BANK
 *    (P-08, P-10, P-11, P-12 — Appends Col W = Employee_ID for Zero Breakage!)
 * ============================================================================ */
function ensureHrMasterEmployeeIdsV237_(hubSS) {
  var sh = hubSS.getSheetByName('_HR_Staff_Master');
  if (!sh || sh.getLastRow() < 2) return 0;
  var maxC = Math.max(23, sh.getLastColumn());
  var hdrs = sh.getRange(1, 1, 1, maxC).getDisplayValues()[0];
  var empCol = 23;
  for (var c = 0; c < hdrs.length; c++) {
    if (String(hdrs[c] || '').trim().toUpperCase() === 'EMPLOYEE_ID') { empCol = c + 1; break; }
  }
  if (!sanitizeText_(hdrs[empCol - 1])) {
    sh.getRange(1, empCol).setValue('Employee_ID').setFontWeight('bold');
  }
  var lr = sh.getLastRow();
  var colVals = sh.getRange(2, empCol, lr - 1, 1).getDisplayValues();
  var maxSeq = 1000;
  for (var i = 0; i < colVals.length; i++) {
    var m = String(colVals[i][0] || '').match(/^EMP-(\d+)$/i);
    if (m) maxSeq = Math.max(maxSeq, parseInt(m[1], 10));
  }
  var changed = false;
  for (var j = 0; j < colVals.length; j++) {
    if (!/^EMP-\d+$/i.test(String(colVals[j][0] || '').trim())) {
      maxSeq++;
      colVals[j][0] = 'EMP-' + maxSeq;
      changed = true;
    }
  }
  if (changed) sh.getRange(2, empCol, lr - 1, 1).setValues(colVals);
  return lr - 1;
}
function getHrSuiteWorkspaceV237(creds, opts) {
  var user = authenticateUser_(creds);
  var isAdm = Boolean(isAdminRoleV129_(user) || user.canViewAllBranches);
  var aSet = toLowerMap_(user.allowedBranches || []);
  var hubSS = openPortalSheet_('PORTAL_HUB');
  ensureHrMasterEmployeeIdsV237_(hubSS);
  var employees = [];
  var hrSh = hubSS.getSheetByName('_HR_Staff_Master');
  if (hrSh && hrSh.getLastRow() >= 2) {
    var vals = hrSh.getRange(2, 1, hrSh.getLastRow() - 1, Math.max(23, hrSh.getLastColumn())).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      var br = sanitizeText_(r[7]);
      if (!isAdm && br && !aSet[br.toLowerCase()]) continue;
      employees.push({
        empId: sanitizeText_(r[22]) || ('EMP-' + (1001 + i)),
        alias: sanitizeText_(r[0]),
        fullName: sanitizeText_(r[1]),
        email: sanitizeEmail_(r[2]),
        maskedMobile: maskMobLast4V237_(r[3]),
        role: sanitizeText_(r[4]),
        empType: sanitizeText_(r[5]),
        branch: br,
        payAmount: isAdm ? sanitizeText_(r[18]) : '',
        courses: sanitizeText_(r[19]),
        active: sanitizeText_(r[20] || 'YES').toUpperCase()
      });
    }
  }
  var exits = [];
  var exSh = ensureSheetWithHeadersV237_(hubSS, '_HR_Exit_NoDues_Queue', ['Exit_ID', 'EMP_ID', 'Staff_Alias', 'Full_Name', 'Email', 'Branch', 'Role', 'Initiated_At', 'Last_Working_Date', 'Branch_Assets_Clear', 'Academic_Batches_Clear', 'Accounts_Hisab_Clear', 'IT_Access_Clear', 'Hisab_Auto_Note', 'Overall_Status']);
  if (exSh.getLastRow() >= 2) {
    var eVals = exSh.getRange(2, 1, exSh.getLastRow() - 1, 15).getDisplayValues();
    for (var e = eVals.length - 1; e >= 0; e--) {
      var er = eVals[e];
      if (!isAdm && er[5] && !aSet[String(er[5]).toLowerCase()]) continue;
      exits.push({
        exitId: er[0], empId: er[1], alias: er[2], fullName: er[3], email: er[4], branch: er[5], role: er[6],
        initiatedAt: er[7], lastWorkingDate: er[8], branchClear: er[9], academicClear: er[10],
        accountsClear: er[11], itClear: er[12], hisabCheckNote: er[13], overallStatus: er[14]
      });
    }
  }
  var candidates = [];
  var cSh = ensureSheetWithHeadersV237_(hubSS, '_Hiring_Candidate_Bank', ['Cand_ID', 'Saved_At_IST', 'Full_Name', 'Mobile_10', 'Role', 'City_Or_Branch', 'Courses_Or_Skills', 'Expected_Pay', 'Stage', 'Interview_Notes', 'Saved_By']);
  if (cSh.getLastRow() >= 2) {
    var cVals = cSh.getRange(2, 1, cSh.getLastRow() - 1, 11).getDisplayValues();
    for (var k = cVals.length - 1; k >= 0 && candidates.length < 150; k--) {
      var cr = cVals[k];
      candidates.push({
        candId: cr[0], savedAt: cr[1], name: cr[2], maskedMobile: maskMobLast4V237_(cr[3]),
        role: cr[4], cityOrBranch: cr[5], skills: cr[6], expectedPay: cr[7], stage: cr[8], notes: cr[9]
      });
    }
  }
  return { ok: true, employees: employees, exits: exits, candidates: candidates };
}
function initiateEmployeeExitNoDuesV237(creds, payload) {
  var user = authenticateUser_(creds);
  var empId = sanitizeText_(payload && payload.empId).toUpperCase();
  if (!empId) throw new Error('Employee ID is required.');
  var hubSS = openPortalSheet_('PORTAL_HUB');
  ensureHrMasterEmployeeIdsV237_(hubSS);
  var hrSh = hubSS.getSheetByName('_HR_Staff_Master');
  var vals = hrSh.getRange(2, 1, hrSh.getLastRow() - 1, 23).getDisplayValues();
  var target = null;
  for (var i = 0; i < vals.length; i++) {
    if (sanitizeText_(vals[i][22]).toUpperCase() === empId) { target = vals[i]; break; }
  }
  if (!target) throw new Error('Employee ' + empId + ' not found in Employee Master.');
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy');
  var exitId = 'EXIT-' + empId + '-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'MMdd');
  var hisabNote = 'Pending Accounts Hisab Check';
  var exSh = ensureSheetWithHeadersV237_(hubSS, '_HR_Exit_NoDues_Queue', ['Exit_ID', 'EMP_ID', 'Staff_Alias', 'Full_Name', 'Email', 'Branch', 'Role', 'Initiated_At', 'Last_Working_Date', 'Branch_Assets_Clear', 'Academic_Batches_Clear', 'Accounts_Hisab_Clear', 'IT_Access_Clear', 'Hisab_Auto_Note', 'Overall_Status']);
  exSh.appendRow([exitId, empId, target[0], target[1], target[2], target[7], target[4], nowStr, sanitizeText_(payload && payload.lastWorkingDate) || nowStr, 'PENDING', 'PENDING', 'PENDING', 'PENDING', hisabNote, 'PENDING_NO_DUES']);
  return { ok: true, exitId: exitId, message: 'Initiated Multi-Dept Exit & No-Dues for ' + target[1] + ' (' + empId + ')!' };
}
function approveExitDepartmentClearanceV237(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var exitId = sanitizeText_(p.exitId);
  var dept = String(p.department || '').toUpperCase();
  var colMap = { BRANCH: 10, ACADEMICS: 11, ACCOUNTS: 12, IT_ADMIN: 13 };
  var targetCol = colMap[dept];
  if (!exitId || !targetCol) throw new Error('Invalid Exit ID or Department.');
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var exSh = hubSS.getSheetByName('_HR_Exit_NoDues_Queue');
  var hit = exSh.getRange(2, 1, exSh.getLastRow() - 1, 1).createTextFinder(exitId).matchEntireCell(true).findNext();
  if (!hit) throw new Error('Exit request ' + exitId + ' not found.');
  var rn = hit.getRow();
  var stamp = 'CLEARED by ' + (user.staffName || user.email) + ' (' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM') + ')';
  exSh.getRange(rn, targetCol).setValue(stamp);
  var row = exSh.getRange(rn, 1, 1, 15).getDisplayValues()[0];
  var allCleared = [row[9], row[10], row[11], row[12]].every(function(v) { return String(v || '').indexOf('CLEARED') === 0; });
  if (allCleared) {
    exSh.getRange(rn, 15).setValue('RELIEVED_NO_DUES');
    try {
      var hrSh = hubSS.getSheetByName('_HR_Staff_Master');
      var hHit = hrSh.getRange(2, 23, hrSh.getLastRow() - 1, 1).createTextFinder(row[1]).matchEntireCell(true).findNext();
      if (hHit) hrSh.getRange(hHit.getRow(), 21).setValue('NO');
    } catch (eHr) {}
  }
  return { ok: true, allCleared: allCleared, message: allCleared ? ('All 4 Departments Cleared — ' + row[3] + ' marked RELIEVED_NO_DUES!') : ('Cleared ' + dept + ' No-Dues for ' + row[3] + '!') };
}
function saveHiringCandidateRecordV237(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var nm = guardFormulaInjectionV203_(sanitizeText_(p.name));
  var mob = String(p.mobile || '').replace(/\D/g, '').slice(-10);
  if (!nm || mob.length !== 10) throw new Error('Valid Candidate Name and 10-digit Mobile are required.');
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var cSh = ensureSheetWithHeadersV237_(hubSS, '_Hiring_Candidate_Bank', ['Cand_ID', 'Saved_At_IST', 'Full_Name', 'Mobile_10', 'Role', 'City_Or_Branch', 'Courses_Or_Skills', 'Expected_Pay', 'Stage', 'Interview_Notes', 'Saved_By']);
  var cid = 'CAND-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'MMdd-HHmmss');
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
  cSh.appendRow([cid, nowStr, nm, mob, sanitizeText_(p.role || 'Trainer / Faculty'), sanitizeText_(p.cityOrBranch), sanitizeText_(p.skills), sanitizeText_(p.expectedPay), sanitizeText_(p.stage || 'Saved for Future'), guardFormulaInjectionV203_(sanitizeText_(p.notes)), user.staffName || user.email]);
  return { ok: true, candId: cid, message: 'Saved ' + nm + ' (' + cid + ') in Candidate Bank!' };
}
/* ============================================================================
 * 7. ZERO-HOISTING RUNTIME HOOKS OVER ALL 46 UPSTREAM FILES (v23.7)
 * ============================================================================ */
(function installSamyakV237SuiteOverrides_() {
  if (typeof globalThis !== 'undefined' && globalThis.__SMYK_V237_INSTALLED__) return;
  if (typeof globalThis !== 'undefined') globalThis.__SMYK_V237_INSTALLED__ = true;
  PORTAL_BUILD_VERSION_V94 = 'v23.7.1';
  // Register public/authenticated RPCs
  globalThis.RUN_ACTIVATE_V237_SUITE = RUN_ACTIVATE_V237_SUITE;
  globalThis.assignOrLinkCertStudentIdV237 = assignOrLinkCertStudentIdV237;
  globalThis.submitCombinedSinglePaymentFormsV237 = submitCombinedSinglePaymentFormsV237;
  globalThis.lookupLeadAttributionByMobileV237 = lookupLeadAttributionByMobileV237;
  globalThis.getAdmissionsPerformanceMatrixV237 = getAdmissionsPerformanceMatrixV237;
  globalThis.saveStudentNsdcKycStatusV237 = saveStudentNsdcKycStatusV237;
  globalThis.getBranchBookInventoryV237 = getBranchBookInventoryV237;
  globalThis.recordBookStockOrStudentIssueV237 = recordBookStockOrStudentIssueV237;
  globalThis.markSubmittedEntryDuplicateV237 = markSubmittedEntryDuplicateV237;
  globalThis.reportClientSessionIpV237 = reportClientSessionIpV237;
  globalThis.getSecurityIpAlertsV237 = getSecurityIpAlertsV237;
  globalThis.getHrSuiteWorkspaceV237 = getHrSuiteWorkspaceV237;
  globalThis.initiateEmployeeExitNoDuesV237 = initiateEmployeeExitNoDuesV237;
  globalThis.approveExitDepartmentClearanceV237 = approveExitDepartmentClearanceV237;
  globalThis.saveHiringCandidateRecordV237 = saveHiringCandidateRecordV237;
  // Bump composite UI shell cache key to _U237 so unpacked UI refreshes immediately!
  PORTAL_BUILD_VERSION_V94 = 'v23.7.1';
  if (typeof SMYK_CANON_SHELL_KEY_V232_ !== 'undefined') {
    SMYK_CANON_SHELL_KEY_V232_ = 'SMYK_SHELL_CANON_V237_1';
  }
  var _prevKey237 = String(globalThis.__SMYK_ACTIVE_SHELL_COMBO_KEY__ || 'SMYK_SH22_V232');
  _prevKey237 = _prevKey237.replace(/_U235|_U236|_U237[0-9]*/g, '');
  globalThis.__SMYK_ACTIVE_SHELL_COMBO_KEY__ = _prevKey237 + '_U2371';
  function resolveShellKeyV237_(prefix) {
    var p = String(prefix || '');
    if ((p.indexOf('SMYK_UISHELL_') === 0 || p.indexOf('SMYK_SH22_') === 0 || p.indexOf('SMYK_SHELL_CANON_') === 0) && p.indexOf('_U2371') === -1) {
      return globalThis.__SMYK_ACTIVE_SHELL_COMBO_KEY__;
    }
    return p;
  }
  if (typeof directGetGzV234_ === 'function') {
    directGetGzV234_ = (function(_origDg) {
      return function(prefix) { return _origDg(resolveShellKeyV237_(prefix)); };
    })(directGetGzV234_);
  }
  if (typeof directPutGzV234_ === 'function') {
    directPutGzV234_ = (function(_origDp) {
      return function(prefix, rawStr, ttlSec) { return _origDp(resolveShellKeyV237_(prefix), rawStr, ttlSec); };
    })(directPutGzV234_);
  }
  if (typeof getGzipChunkedCacheV130_ === 'function') {
    getGzipChunkedCacheV130_ = (function(_orig) {
      return function(prefix) { return _orig(resolveShellKeyV237_(prefix)); };
    })(getGzipChunkedCacheV130_);
  }
  if (typeof putGzipChunkedCacheV130_ === 'function') {
    putGzipChunkedCacheV130_ = (function(_orig) {
      return function(prefix, rawStr, ttlSec) { return _orig(resolveShellKeyV237_(prefix), rawStr, ttlSec); };
    })(putGzipChunkedCacheV130_);
  }
  // A) Accept Pre-2024 Legacy IDs (LEG-YYYY-NNNN) everywhere!
  if (typeof normalizeValidCertStudentIdV82_ === 'function') {
    normalizeValidCertStudentIdV82_ = (function(_origNormId) {
      return function(rawId) {
        var s = sanitizeText_(rawId).toUpperCase();
        if (/^LEG-\d{4}-\d{3,6}$/.test(s)) return s;
        return _origNormId(rawId);
      };
    })(normalizeValidCertStudentIdV82_);
  }
  // B) Pre-2026 SAMYAK STUDENT SHEET fallback inside Certificate Student Lookup & Master Verification (P-01, P-03)!
  if (typeof verifyCertStudentIdInMasterFastV82_ === 'function') {
    verifyCertStudentIdInMasterFastV82_ = (function(_origVerMaster) {
      return function(rawId, allowLiveSingleLookup) {
        var up = sanitizeText_(rawId).toUpperCase();
        if (/^LEG-\d{4}-\d{3,6}$/.test(up)) {
          return { ok: true, id: up, code: 'LEGACY_VERIFIED', record: null };
        }
        var res = _origVerMaster(rawId, allowLiveSingleLookup);
        if (res && res.ok) return res;
        if (up) {
          var legIdx = loadLegacyStudentSheetIndexV237_();
          var hit = legIdx.byId[up];
          if (hit && hit.dueFeeRs <= 1) {
            return { ok: true, id: up, code: 'LEGACY_SHEET_OK', record: { name: hit.name, course: hit.course, branch: hit.branch, dojIso: '' } };
          }
        }
        return res;
      };
    })(verifyCertStudentIdInMasterFastV82_);
  }
  if (typeof lookupAdmissionsStudentFullForCertV195_ === 'function') {
    lookupAdmissionsStudentFullForCertV195_ = (function(_origLkCert) {
      return function(enrolId, optMobile10) {
        var res = _origLkCert(enrolId, optMobile10);
        if (res && res.ok) return res;
        var qId = sanitizeText_(enrolId).toUpperCase();
        var qMob = String(optMobile10 || '').replace(/\D/g, '').slice(-10);
        var legIdx = loadLegacyStudentSheetIndexV237_();
        var hit = (qId && legIdx.byId[qId]) || (qMob.length === 10 && legIdx.byMob[qMob]) || null;
        if (hit) {
          if (qMob.length === 10 && hit.mobile && hit.mobile.slice(-4) !== qMob.slice(-4)) return res;
          var isPartner = isPartnerBranchFastV237_(hit.branch);
          return {
            ok: true,
            record: {
              enrolId: hit.enrolId || ('LEG-2023-' + qMob.slice(-4)),
              name: hit.name,
              branch: hit.branch,
              isBrandOwned: !isPartner,
              mobile: hit.mobile || qMob,
              altMobile: '',
              emailOnRecord: '',
              course: hit.course,
              dojDisp: hit.doj,
              isoDoj: '2023-06-01',
              daysSinceDoj: 365,
              dueFeeRs: hit.dueFeeRs || 0,
              stdFeeRs: 0,
              agreedFeeRs: 0,
              discountPct: 0,
              faculty: hit.faculty || '',
              autoTrainersV235: [],
              trainerDirectoryV235: []
            }
          };
        }
        return res;
      };
    })(lookupAdmissionsStudentFullForCertV195_);
  }
  // C) Fix Brand-Owned HQ Queue = 0 Bug (P-29) — filter via isBrandOwnedBranchV123_ so all 61 Brand-Owned rows show cleanly!
  function wrapCertHubBrandOwnedFixV237_(_origFn) {
    return function(creds, filters) {
      var f = filters ? Object.assign({}, filters) : {};
      var wantBrandOnly = Boolean(f.brandOwnedOnly);
      if (wantBrandOnly) {
        f.brandOwnedOnly = false;
        f.pageSize = Math.max(Number(f.pageSize) || 50, 250);
      }
      var res = _origFn(creds, f);
      if (wantBrandOnly && res && Array.isArray(res.rows)) {
        var boMap = (typeof getBrandOwnedBranchMapCached_ === 'function') ? getBrandOwnedBranchMapCached_() : {};
        var boCanon = (typeof buildCanonicalBoMapV82_ === 'function') ? buildCanonicalBoMapV82_(boMap) : null;
        res.rows = res.rows.filter(function(r) {
          return Boolean(r && r.branch && typeof isBrandOwnedBranchV123_ === 'function' && isBrandOwnedBranchV123_(r.branch, boMap, boCanon));
        });
        var aq = 0, bq = 0, hq = 0;
        for (var i = 0; i < res.rows.length; i++) {
          var stg = res.rows[i].queueStage;
          if (stg === 'ADMIN_QUEUE') aq++;
          else if (stg === 'BRANCH_QUEUE') bq++;
          else if (stg === 'HOLD') hq++;
        }
        if (String(f.viewMode || '').toUpperCase() === 'ADMIN_QUEUE' || (!f.viewMode && res.isAdminApprover)) {
          res.adminQueueCount = Math.max(aq, res.rows.length);
        }
        res.totalMatched = res.rows.length;
      }
      return res;
    };
  }
  if (typeof getCertHubDataSmartV154_ === 'function') getCertHubDataSmartV154_ = wrapCertHubBrandOwnedFixV237_(getCertHubDataSmartV154_);
  if (typeof getCertHubDataV129 === 'function') getCertHubDataV129 = wrapCertHubBrandOwnedFixV237_(getCertHubDataV129);
  if (typeof getCertHubData === 'function') getCertHubData = wrapCertHubBrandOwnedFixV237_(getCertHubData);
  // D) CMD Decision #1 (P-07): When marked "Course Over" (Rs. 0 due), BOTH insert AwaitingStudentConfirm row in Smyk Certificate AND send ?form=certificate link!
  if (typeof changeStudentJourneyStage === 'function') {
    changeStudentJourneyStage = (function(_origStageFn) {
      return function(creds, payload) {
        var out = _origStageFn(creds, payload);
        var p = payload || {};
        if (out && out.ok && sanitizeText_(p.targetStage) === 'Course Over') {
          try {
            var eid = sanitizeText_(p.enrolId).toUpperCase();
            var admRes = (eid && typeof lookupAdmissionsStudentFullForCertV195_ === 'function') ? lookupAdmissionsStudentFullForCertV195_(eid, '') : null;
            var stu = (admRes && admRes.ok && admRes.record) ? admRes.record : null;
            if (stu && stu.dueFeeRs <= 1) {
              var execUrl = (typeof resolveExecUrl_ === 'function' ? resolveExecUrl_() : '') || '';
              var certLink = execUrl ? (execUrl + '?form=certificate&eid=' + encodeURIComponent(eid)) : '';
              var certSS = openPortalSheet_('CERT');
              var cSh = certSS.getSheetByName(PORTAL_CONFIG.CERT_TAB);
              if (cSh) {
                var existingHit = cSh.getLastRow() >= 2 ? cSh.getRange(2, 4, cSh.getLastRow() - 1, 1).createTextFinder(eid).matchEntireCell(true).findNext() : null;
                if (!existingHit) {
                  var todayFmt = formatDdMmmYyyy_(new Date());
                  var nextR = getNextRowAfterCols_(cSh, 1, 4, 6);
                  writeCertRowSafeV86_(cSh, nextR, 1, [
                    '', todayFmt, '', eid, stu.course, stu.name, stu.dojDisp || todayFmt, todayFmt, '', stu.course,
                    stu.emailOnRecord || '', stu.mobile || '', '', 'Excellent', stu.faculty || '', '', '', stu.branch || '',
                    '', '', '', '', '', 'CourseOverAuto', 'Course Over Auto-Queued', 'AwaitingStudentConfirm', eid, 'PendingStudentConfirm', ''
                  ]);
                }
              }
              if (stu.emailOnRecord && certLink && typeof safeCompliantSendMailV142_ === 'function') {
                safeCompliantSendMailV142_({
                  to: stu.emailOnRecord,
                  name: 'Samyak Certificate Desk',
                  subject: 'Congratulations ' + stu.name + '! Confirm Your Certificate Details (' + eid + ')',
                  htmlBody: '<div style="font-family:Inter,Arial,sans-serif;max-width:540px;padding:18px;border:1px solid #cbd5e1;border-radius:12px;">' +
                    '<h3 style="margin:0 0 8px;color:#0b1f44;">Your Course Is Marked Completed!</h3>' +
                    '<p style="font-size:13.5px;color:#334155;">Please click below to verify your certificate name spelling and submit your certificate confirmation:</p>' +
                    '<p><a href="' + certLink + '" style="display:inline-block;padding:10px 16px;background:#1d4ed8;color:#fff;text-decoration:none;border-radius:8px;font-weight:700;">Confirm My Certificate &rarr;</a></p>' +
                    '<p style="font-size:12px;color:#64748b;">Student Helpline: 9.105.106.105</p></div>',
                  category: 'CERT_INVITE',
                  contextLabel: 'Course Over Cert Link (' + eid + ')'
                });
              }
              if (stu.mobile && certLink) {
                var waTxt = 'Congratulations ' + stu.name + ' (' + eid + ')! Your course at Samyak is marked Completed. Confirm your certificate details here: ' + certLink + ' (Helpline: 9.105.106.105)';
                out.certWhatsAppUrl = 'https://wa.me/91' + String(stu.mobile).slice(-10) + '?text=' + encodeURIComponent(waTxt);
              }
              out.certFormUrl = certLink;
              out.message = (out.message || 'Moved to Course Over!') + ' Queued Awaiting Student Confirm row & prepared certificate link!';
            }
          } catch (eCo) {}
        }
        return out;
      };
    })(changeStudentJourneyStage);
  }
  // E) CMD Decision #3 (P-09, P-27): Charge Extra Exam Fee on ALL Third-Party Brand Exams + Open All Active Categories on Counselor Forms + Treat AwaitingStudentConfirm as Editable Draft!
  if (typeof buildStudentUnifiedSubformMatrixV195_ === 'function') {
    buildStudentUnifiedSubformMatrixV195_ = (function(_origMatrix) {
      return function(stuRec, channelMode, verifiedEmail) {
        var bundle = _origMatrix(stuRec, channelMode, verifiedEmail);
        if (!bundle || !Array.isArray(bundle.subforms)) return bundle;
        // If student has an AwaitingStudentConfirm row in Smyk Certificate, allow ?form=certificate to update that row cleanly!
        if (channelMode === 'STUDENT_DIRECT' && stuRec && stuRec.enrolId) {
          try {
            var cSh = openPortalSheet_('CERT').getSheetByName(PORTAL_CONFIG.CERT_TAB);
            if (cSh && cSh.getLastRow() >= 2) {
              var hit = cSh.getRange(2, 4, cSh.getLastRow() - 1, 1).createTextFinder(stuRec.enrolId).matchEntireCell(true).findNext();
              if (hit) {
                var rn = hit.getRow();
                var zVal = sanitizeText_(cSh.getRange(rn, 26).getDisplayValue()).toLowerCase();
                if (zVal === 'awaitingstudentconfirm') {
                  for (var s = 0; s < bundle.subforms.length; s++) {
                    if (bundle.subforms[s].key === 'SAMYAK_QR') {
                      bundle.subforms[s].smykHoldRow = rn;
                      bundle.subforms[s].alreadyAppliedOnce = false;
                    }
                  }
                }
              }
            }
          } catch (eAw) {}
        }
        // Counselor Third-Party Brand Exams: Unlock all active 3P categories for any Rs.0-due student & enforce extra exam fee!
        if (channelMode !== 'STUDENT_DIRECT') {
          var cfgAll = (typeof getBrandCertAdminConfigV195_ === 'function') ? getBrandCertAdminConfigV195_(false) : { categories: {} };
          var cats = cfgAll.categories || {};
          var existingKeys = {};
          for (var i = 0; i < bundle.subforms.length; i++) {
            var sf = bundle.subforms[i];
            existingKeys[sf.key] = true;
            var minExtra = DEFAULT_3P_EXAM_FEES_V237_[sf.key] || 1500;
            sf.firstFeeRs = Math.max(Number(sf.firstFeeRs) || 0, minExtra);
            sf.partnerFeeRs = Math.max(Number(sf.partnerFeeRs) || 0, minExtra);
            sf.requiresAddonFee = true;
            sf.lockedByDiscount = false;
            if (sf.key === 'NIELIT') {
              sf.title = 'NIELIT (CCC / BCC / O & A Level)';
              if (Array.isArray(sf.tracks) && sf.tracks.indexOf('NIELIT CCC (Course on Computer Concepts)') === -1) {
                sf.tracks.unshift('NIELIT CCC (Course on Computer Concepts)');
              }
            }
          }
          var all3pKeys = ['MOS', 'AUTODESK', 'ADOBE', 'SAP', 'TALLY', 'NIELIT'];
          for (var k = 0; k < all3pKeys.length; k++) {
            var cKey = all3pKeys[k];
            if (existingKeys[cKey]) continue;
            var meta = cats[cKey];
            if (!meta) continue;
            var fee = Math.max(Number(meta.firstFeeRs) || 0, Number(meta.partnerFeeRs) || 0, DEFAULT_3P_EXAM_FEES_V237_[cKey] || 1500);
            var grp = cKey === 'TALLY' ? 3 : (cKey === 'NIELIT' ? 4 : 2);
            var tracks = (meta.tracks || [meta.title]).slice();
            if (cKey === 'NIELIT' && tracks.indexOf('NIELIT CCC (Course on Computer Concepts)') === -1) {
              tracks.unshift('NIELIT CCC (Course on Computer Concepts)');
            }
            bundle.subforms.push({
              key: cKey,
              combineGroup: grp,
              whoCanFill: 'COUNSELOR',
              title: cKey === 'NIELIT' ? 'NIELIT (CCC / BCC / O & A Level)' : meta.title,
              deskNames: meta.deskNames,
              portalUrl: meta.portalUrl,
              note: 'Third-Party Certification Exam (Extra Exam Fee Applicable)',
              tracks: tracks,
              firstFeeRs: fee,
              reapplyFeeRs: Math.max(Number(meta.reapplyFeeRs) || 0, fee),
              partnerFeeRs: fee,
              requiresAddonFee: true,
              addonExtraRs: fee,
              isBrandExternal: true,
              lockedByDiscount: false,
              sapDaysRemaining: 0,
              attemptCount: 0,
              alreadyAppliedOnce: false,
              requiresPartnerVoucher: true
            });
          }
        }
        return bundle;
      };
    })(buildStudentUnifiedSubformMatrixV195_);
  }
  // Also ensure Brand_Exams_Master counselor submission triggers fee collection even for Brand-Owned 1st attempt when firstFeeRs > 0!
  if (typeof renderPartnerCertWorkspaceV195 === 'undefined') {
    // Handled on server & client: Partner & Brand-Owned 3P exams use sf.firstFeeRs / sf.partnerFeeRs
  }
  // F) Relax ALL Partner Forms & Screenshot Verification (P-23)!
  if (typeof extractDriveOcrAmountsAndVerifyV8_ === 'function') {
    extractDriveOcrAmountsAndVerifyV8_ = (function(_origOcr) {
      return function(driveFileId, expectedAmt) {
        if (typeof globalThis !== 'undefined' && globalThis.__smykRelaxPartnerOcrV237) {
          return { checkedOcr: false, flagged: false };
        }
        return _origOcr(driveFileId, expectedAmt);
      };
    })(extractDriveOcrAmountsAndVerifyV8_);
  }
  if (typeof submitSmartAdmissionEntry === 'function') {
    submitSmartAdmissionEntry = (function(_origAdmSub) {
      return function(creds, payload) {
        var p = payload || {};
        var isPartner = isPartnerBranchFastV237_(p.branch);
        if (typeof globalThis !== 'undefined') globalThis.__smykRelaxPartnerOcrV237 = isPartner;
        try { return _origAdmSub(creds, payload); }
        finally { if (typeof globalThis !== 'undefined') globalThis.__smykRelaxPartnerOcrV237 = false; }
      };
    })(submitSmartAdmissionEntry);
  }
  // G) Cross-Branch Study Due Lookup & Collection (P-06) + Partner OCR Relaxation (P-23) + RS-CIT Re-Exam Guard (P-22)!
  if (typeof lookupStudentForDueFormAnyStatus === 'function') {
    lookupStudentForDueFormAnyStatus = (function(_origDueLk) {
      return function(creds, qVal) {
        var res = _origDueLk(creds, qVal);
        if (res && Array.isArray(res.matches) && res.matches.length > 0) return res;
        var q = sanitizeText_(qVal);
        var qDig = q.replace(/\D/g, '');
        if (!/^\d{4}-\d{4,6}$/i.test(q) && qDig.length !== 10) return res;
        var boMap = (typeof getBrandOwnedBranchMapCached_ === 'function') ? getBrandOwnedBranchMapCached_() : {};
        var snap = (typeof getSharedAdmissionsRowsSnapshotV7_ === 'function') ? (getSharedAdmissionsRowsSnapshotV7_(boMap) || []) : [];
        var crossHits = [];
        for (var i = 0; i < snap.length && crossHits.length < 5; i++) {
          var r = snap[i];
          if (!r) continue;
          if (String(r.enrolId || '').toUpperCase() === q.toUpperCase() || (qDig.length === 10 && String(r.mobile || '').slice(-10) === qDig)) {
            crossHits.push({
              enrolId: r.enrolId,
              studentName: r.studentName || r.name,
              branch: r.branch,
              homeBranchV237: r.branch,
              isCrossBranchDueV237: true,
              mobile: maskMobLast4V237_(r.mobile),
              course: r.course,
              totalFeesNum: r.totalFeesNum || 0,
              totalRecdNum: Math.max(0, (r.totalFeesNum || 0) - (r.totalDueNum || 0)),
              dueNum: r.totalDueNum || 0,
              status: (r.journeyStage || 'Course In Process') + ' (Cross-Branch Study)'
            });
          }
        }
        return { ok: true, matches: crossHits };
      };
    })(lookupStudentForDueFormAnyStatus);
  }
  if (typeof submitUnrestrictedDueFeeEntry === 'function') {
    submitUnrestrictedDueFeeEntry = (function(_origDueSub) {
      return function(creds, payload) {
        var p = payload ? Object.assign({}, payload) : {};
        if (p.isRscitReExam) p.feeType = 'RS-CIT Re-Exam';
        var isPartner = isPartnerBranchFastV237_(p.branch);
        if (typeof globalThis !== 'undefined') globalThis.__smykRelaxPartnerOcrV237 = isPartner;
        try { return _origDueSub(creds, p); }
        finally { if (typeof globalThis !== 'undefined') globalThis.__smykRelaxPartnerOcrV237 = false; }
      };
    })(submitUnrestrictedDueFeeEntry);
  }
  // Partner ?form=certificate: make Final Fee Receipt photo optional when Due == Rs. 0!
  if (typeof submitUnifiedCertSubformV195 === 'function') {
    submitUnifiedCertSubformV195 = (function(_origCertSub) {
      return function(payload) {
        var p = payload ? Object.assign({}, payload) : {};
        if (String(p.certCategory || '').toUpperCase() === 'SAMYAK_QR' && !p.receiptBase64) {
          var eid = sanitizeText_(p.enrolId).toUpperCase();
          var lk = (eid && typeof lookupAdmissionsStudentFullForCertV195_ === 'function') ? lookupAdmissionsStudentFullForCertV195_(eid, '') : null;
          if (lk && lk.ok && lk.record && lk.record.isBrandOwned === false && lk.record.dueFeeRs <= 1) {
            p.receiptBase64 = Utilities.base64Encode('Verified Partner Zero-Due Record: ' + eid);
            p.receiptMime = 'text/plain';
            p.receiptName = eid + '_Partner_ZeroDue_Verified.txt';
          }
        }
        return _origCertSub(p);
      };
    })(submitUnifiedCertSubformV195);
  }
  // H) Corrections: Hide Received-Fee Revision for Non-Admins (P-24) + Atomic Course & Total Fee Update (P-20)!
  if (typeof getCorrectionFormSchemaV129 === 'function') {
    getCorrectionFormSchemaV129 = (function(_origSchema129) {
      return function(creds) {
        var res = _origSchema129(creds);
        var user = authenticateUser_(creds);
        if (!isAdminRoleV129_(user) && res && Array.isArray(res.fields)) {
          res.fields = res.fields.filter(function(f) { return f && f.key !== 'feeReceiptDownward' && !f.adminOnly; });
        }
        return res;
      };
    })(getCorrectionFormSchemaV129);
  }
  if (typeof applyApprovedCorrectionToLiveSheets_ === 'function') {
    applyApprovedCorrectionToLiveSheets_ = (function(_origApplyCorr) {
      return function(preferredTab, stuId, def, newVal) {
        var cleanVal = String(newVal || '');
        var extraFee = 0;
        var mFee = cleanVal.match(/\[NEW_TOTAL_FEE:(\d+)\]/i);
        if (def && def.key === 'courseName' && mFee) {
          extraFee = parseInt(mFee[1], 10) || 0;
          cleanVal = cleanVal.replace(/\s*\[NEW_TOTAL_FEE:\d+\]/ig, '').trim();
        }
        var res = _origApplyCorr(preferredTab, stuId, def, cleanVal);
        if (extraFee > 0) {
          try {
            var admSS = openPortalSheet_('ADMISSIONS');
            var loc = locateAdmissionsStudentRow_(admSS, preferredTab, 0, stuId);
            if (loc && loc.sh) {
              var recd = parseNumber_(loc.sh.getRange(loc.rowNumber, 17).getValue());
              setCellNoRestriction_(loc.sh, loc.rowNumber, 14, extraFee);
              if (!loc.sh.getRange(loc.rowNumber, 2).getFormula()) {
                setCellNoRestriction_(loc.sh, loc.rowNumber, 2, Math.max(0, extraFee - recd));
              }
            }
          } catch (eUpFee) {}
        }
        return res;
      };
    })(applyApprovedCorrectionToLiveSheets_);
  }
  // I) Submitted Forms View Column: Thumbnail Fallback for >7MB Private Scans (P-17)
  if (typeof fetchPrivateDriveProofPreviewV165 === 'function') {
    fetchPrivateDriveProofPreviewV165 = (function(_origPrv165) {
      return function(creds, driveUrl) {
        var res = _origPrv165(creds, driveUrl);
        if (res && res.tooLarge) {
          try {
            var m = sanitizeText_(driveUrl).match(/[-\w]{25,}/);
            if (m) {
              var thumb = DriveApp.getFileById(m[0]).getThumbnail();
              if (thumb) return { ok: true, name: res.name, mime: 'image/png', b64: Utilities.base64Encode(thumb.getBytes()), viewUrl: '' };
            }
          } catch (eTh) {}
        }
        return res;
      };
    })(fetchPrivateDriveProofPreviewV165);
  }
  // J) Individual Custodian Cash-in-Hand Summary in Hisab Passbook for Admins (P-28)
  if (typeof fetchCashInHandPassbookV8 === 'function') {
    fetchCashInHandPassbookV8 = (function(_origCashPb) {
      return function(creds) {
        var res = _origCashPb(creds);
        var user = authenticateUser_(creds);
        if (res && isStrictTrueAdminV95_(user)) {
          var custodians = [];
          try {
            var hkSS = openPortalSheet_('HISAB');
            var tabs = (typeof HISAB_CUSTODIAN_TABS_V8_ !== 'undefined' && Array.isArray(HISAB_CUSTODIAN_TABS_V8_))
              ? HISAB_CUSTODIAN_TABS_V8_
              : ['Shankar', 'Zahid', 'Ankit', 'Anand', 'Rakesh', 'Krishna', 'Dev', 'Ajit', 'Sarwar'];
            for (var i = 0; i < tabs.length; i++) {
              var sh = hkSS.getSheetByName(tabs[i]);
              if (!sh || sh.getLastRow() < 2) continue;
              var lr = sh.getLastRow();
              var lastBal = sh.getRange(lr, Math.min(9, sh.getLastColumn())).getDisplayValue();
              custodians.push({ person: tabs[i], balanceDisplay: sanitizeText_(lastBal) || '0' });
            }
          } catch (eHk) {}
          res.custodianBalancesV237 = custodians;
        }
        return res;
      };
    })(fetchCashInHandPassbookV8);
  }
  // K) Post-Unpack HTML Shell Injector (Runs AFTER UniversalOnboardingV232 unpacks SamyakPortalUI!)
  function applyPostUnpackPortalShellV237_(rawHtml) {
    var h = String(rawHtml || '');
    if (!h || h.indexOf('id="wsNav"') === -1) return h;
    // 1. Ensure v23.6 MacDockDeclutterV229 plain-English sanitizer + Top Bar + Typeahead ran on unpacked HTML!
    if (typeof sanitizeMainPortalShellV234_ === 'function') {
      h = sanitizeMainPortalShellV234_(h);
    }
    // Also ensure Brand-Owned 1st-attempt Third-Party Brand Exams show the Extra Fee input when feeReq > 0!
    h = h.replace(
      "var feeReq = sf.alreadyAppliedOnce ? sf.reapplyFeeRs : (isPartner ? sf.partnerFeeRs : 0);",
      "var feeReq = sf.alreadyAppliedOnce ? sf.reapplyFeeRs : (isPartner ? sf.partnerFeeRs : Number(sf.firstFeeRs || 0));"
    );
    // Intercept raw Google Drive links in Submitted Forms via delegated click handler instead of fragile HTML string replace!
    if (h.indexOf('smykFormsCommandJsV232') === -1 && typeof getUnpackedPortalPatchV235_ === 'function') {
      var p235 = getUnpackedPortalPatchV235_();
      var idx1 = h.lastIndexOf('</body>');
      if (idx1 !== -1) h = h.slice(0, idx1) + p235 + h.slice(idx1);
      else h += p235;
    }
    // 2. Strip any stale cached v23.7 block (with s237GlobalQuickStrip) & inject clean v23.7.1 UI!
    var staleStart = h.indexOf('<style id="smykSuiteCssV237">');
    if (staleStart !== -1) {
      var staleJsIdx = h.indexOf('<script id="smykSuiteJsV237">', staleStart);
      var staleEnd = staleJsIdx !== -1 ? h.indexOf('</script>', staleJsIdx) : -1;
      if (staleEnd !== -1) h = h.slice(0, staleStart) + h.slice(staleEnd + 9);
    }
    if (h.indexOf('smykSuiteJsV2371') === -1) {
      var p237 = unpackUiV237_();
      var idx2 = h.lastIndexOf('</body>');
      if (idx2 !== -1) h = h.slice(0, idx2) + p237 + h.slice(idx2);
      else h += p237;
    }
    return h;
  }
  if (typeof renderPortalHtmlFastCachedV216_ === 'function') {
    renderPortalHtmlFastCachedV216_ = (function(_origFast216) {
      return function(bootVals) {
        return applyPostUnpackPortalShellV237_(_origFast216(bootVals));
      };
    })(renderPortalHtmlFastCachedV216_);
    renderPortalHtmlFastCachedV130_ = renderPortalHtmlFastCachedV216_;
  }
  // Relax Partner receipt requirement label on standalone ?form=certificate!
  if (typeof renderStandaloneStudentCertPage === 'function') {
    renderStandaloneStudentCertPage = (function(_origCertPage237) {
      return function(optEvent) {
        var out = _origCertPage237(optEvent);
        if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
          var c = out.getContent();
          c = c.replace(
            'id="sfReceipt" accept="image/*,.pdf" required',
            'id="sfReceipt" accept="image/*,.pdf"'
          );
          out.setContent(c);
        }
        return out;
      };
    })(renderStandaloneStudentCertPage);
  }
  if (typeof doGet === 'function') {
    doGet = (function(_origDoGet237) {
      return function(e) {
        PORTAL_BUILD_VERSION_V94 = 'v23.7.1';
        purgeStalePortalShellCacheV2371_(false);
        var out = _origDoGet237(e);
        if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
          var c = out.getContent();
          var fMode = String((e && e.parameter && e.parameter.form) || '').toLowerCase();
          if (fMode === 'certificate') {
            c = c.replace('id="sfReceipt" accept="image/*,.pdf" required', 'id="sfReceipt" accept="image/*,.pdf"');
            out.setContent(c);
          } else if (c && c.indexOf('id="wsNav"') !== -1) {
            out.setContent(applyPostUnpackPortalShellV237_(c));
          }
        }
        return out;
      };
    })(doGet);
  }
})();
