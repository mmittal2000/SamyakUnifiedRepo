/**
 * ============================================================================
 * Samyak One Portal — FeeMasterSyncService.js (v27.1.0-ZERO-DROP-AND-LOAN-BANK-CHARGES)
 * ============================================================================
 * PURPOSE:
 *   100% Autonomous Zero-Drop + Bidirectional Manual-Edit/Delete Reconciliation
 *   between "2026 Fees Received Form (Responses)", "Admissions-2026",
 *   "SAMYAK STUDENT SHEET", and "Samyak One Portal" Hub — paired with a
 *   Right-Edge "Action & Suspense" Alert Drawer and Universal Clear Feedback
 *   Coach across buttons, actions, and inline editing.
 *
 * FOUR PERMANENT GUARANTEES:
 *   1. Bidirectional Manual Sheet Edit & Row-Deletion Sync:
 *      Tracks every synced post-cutover (>= 25-Nov-2026) DUE & NEW row in Hub
 *      tab "_Fee_Row_Sync_Snapshot_V269" via row-shift-proof Sync UIDs
 *      (invisible Cell Notes on Col AE/BJ while keeping visible cell text 100% pure "Synced"). Automatically detects manual changes in
 *      "2026 Fees Received Form (Responses)" — row deletions, amount edits,
 *      payment mode / UTR / receipt changes, counselor changes, or Student ID
 *      corrections — and updates Admissions-2026, SAMYAK STUDENT SHEET,
 *      _Official_Receipts_Ledger, _Unique_UTR_Ledger, and caches automatically
 *      (with full audit trail in "_Fee_Manual_Sync_Audit_V269").
 *
 *   2. Autonomous Self-Recheck & Suspicious-Entry Guard (Zero CMD Babysitting):
 *      Re-evaluates every flagged/suspicious item automatically on every
 *      heartbeat, 15-min trigger, and sheet edit. Routes unresolved items
 *      directly to the responsible counselor / branch / Accounts user to fix,
 *      and auto-clears them the moment the student ID, admission, or correction
 *      is completed.
 *
 *   3. Right-Edge "Issues & Suspense" Alert Tab + 1-Click Resolution Drawer:
 *      Docks a clean alert tab on the right edge of the screen (100% outside
 *      .top-bar; zero doGet wrappers) showing exact plain-English reasons,
 *      suggested matches, 1-click "Link ID & Sync", "Confirm Separate Payment",
 *      "Mark Duplicate Void", and 1-click "File Pre-Filled Correction".
 *
 *   4. Clear Feedback + Suggested Right Way on Every Action / Inline Edit:
 *      Shows plain-English confirmation on every save/action and, whenever an
 *      inline cell or action is locked or blocked, explains exactly why and
 *      provides a 1-click button to the right workflow right there.
 *
 * TOP-LEVEL APPS SCRIPT RUNNERS (Pre-populated in Toolbar "Run" Dropdown):
 *   - RUN_ONCE_APPLY_LOAN_BANK_CHARGES_V271()
 *   - RUN_ONCE_HEAL_ALL_UNSYNCED_FEES_NOW_V268()
 *   - INSTALL_INSTANT_FEES_SHEET_WATCHER_V269()
 * ============================================================================
 */

var __SMYK_FMS_API_V268__ = (function (root) {
  'use strict';

  if (root.__SMYK_FMS_API_V268__ && root.__SMYK_FMS_API_V268__.version === 'v27.1.0-ZERO-DROP-AND-LOAN-BANK-CHARGES') {
    return root.__SMYK_FMS_API_V268__;
  }

  var FMS_CFG = {
    VERSION: 'v27.1.0-ZERO-DROP-AND-LOAN-BANK-CHARGES',
    CUTOVER_ISO: '2026-11-25',
    DUE_SCAN_TAIL: 500,
    NEW_SCAN_TAIL: 320,
    THROTTLE_KEY: 'SMYK_FMS2691_TAIL_TICK',
    BOOT_KEY: 'SMYK_FMS2692_BOOT_DONE_V1',
    SHELL_BUMP_KEY: 'SMYK_FMS2691_SHELL_PURGED_V1',
    WATCHER_KEY: 'SMYK_FMS269_WATCHER_INSTALLED',
    EXC_CACHE_KEY: 'SMYK_FMS268_OPEN_EXC_JSON',
    AUDIT_CACHE_KEY: 'SMYK_FMS269_RECENT_AUTO_JSON',
    EXC_TAB: '_Unsynced_Fee_Exceptions_V268',
    SNAP_TAB: '_Fee_Row_Sync_Snapshot_V269',
    MANUAL_AUDIT_TAB: '_Fee_Manual_Sync_Audit_V269',
    FEES_FORM_ID_FALLBACK: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
    ADMISSIONS_ID_FALLBACK: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
    PORTAL_HUB_ID_FALLBACK: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
    STUDENT_SHEET_ID_FALLBACK: '1uq7opKw-JjoK9us7ucRD4d5N4OSJv4iHDvTjv6FY-Q0',
    COST_ANALYSIS_ID_FALLBACK: '13PTvPKbDWDhcMO3-JbYro4Fofi9V7yW2vXQvCVFP52Y',
    WORKBENCH_ID_FALLBACK: '17Iw78tsn4tkTjy5T1FQF-zG7uK7IyoHXa0TVVleig1Q',
    CA_LOG_SHAMSHAD_TAB: 'Bank_Charges_Log_&_Shamshad',
    ADM_LOAN_LOG_TAB: 'Loan_Bank_Charges_Log',
    SHAMSHAD_NAME: 'Shamshad Alam',
    SHAMSHAD_EMAIL: 'sham9549813971@gmail.com',
    BANK_CHG_GUARD_KEY: 'SMYK_FMS271_BC_TICK',
    TZ: 'Asia/Kolkata'
  };

  /* -------------------- Safe Utilities -------------------- */

  function cleanStr_(v) {
    if (v === null || v === undefined) return '';
    return String(v).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function parseNum_(v) {
    if (typeof v === 'number') return isNaN(v) ? 0 : v;
    var s = String(v === null || v === undefined ? '' : v).replace(/[,₹Rs\s]/gi, '').trim();
    if (!s) return 0;
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }

  function normMobile10_(v) {
    var d = String(v === null || v === undefined ? '' : v).replace(/\.[0]+$/, '').replace(/\D/g, '');
    return d.length >= 10 ? d.slice(-10) : d;
  }

  function maskMobile_(v) {
    var m = normMobile10_(v);
    if (!m) return '';
    return '••••••' + m.slice(-4);
  }

  function normEnrolId_(v) {
    if (typeof root.normalizeEnrolmentIdFormatV127_ === 'function') {
      try { return cleanStr_(root.normalizeEnrolmentIdFormatV127_(v)).toUpperCase(); } catch (e) {}
    }
    var s = cleanStr_(v).toUpperCase().replace(/\s+/g, '');
    var m1 = s.match(/^(\d{4})-(\d{5})/);
    if (m1) return m1[1] + '-' + m1[2];
    var m2 = s.match(/^(\d{4})(\d{5})$/);
    if (m2) return m2[1] + '-' + m2[2];
    return s;
  }

  function isValidEnrolId_(id) {
    return /^\d{4}-\d{5}$/.test(cleanStr_(id));
  }

  function fmtIstNow_(pattern) {
    try {
      return Utilities.formatDate(new Date(), FMS_CFG.TZ, pattern || 'yyyy-MM-dd HH:mm:ss');
    } catch (e) {
      return new Date().toISOString();
    }
  }

  function toIsoDateSafe_(raw) {
    if (typeof root.parseSheetDateToIso_ === 'function') {
      try {
        var r0 = root.parseSheetDateToIso_(raw);
        if (r0 && /^\d{4}-\d{2}-\d{2}$/.test(r0)) return r0;
      } catch (e0) {}
    }
    if (raw instanceof Date && !isNaN(raw.getTime())) {
      try { return Utilities.formatDate(raw, FMS_CFG.TZ, 'yyyy-MM-dd'); } catch (e1) {}
    }
    var s = cleanStr_(raw);
    if (!s) return '';
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    var mMon = s.match(/^(\d{1,2})[-\/\s]([A-Za-z]{3})[A-Za-z]*[-\/\s]?(\d{2,4})?$/);
    if (mMon) {
      var mons = { jan:'01', feb:'02', mar:'03', apr:'04', may:'05', jun:'06', jul:'07', aug:'08', sep:'09', oct:'10', nov:'11', dec:'12' };
      var mm = mons[mMon[2].toLowerCase()];
      if (mm) {
        var yr = mMon[3] ? (mMon[3].length === 2 ? ('20' + mMon[3]) : mMon[3]) : fmtIstNow_('yyyy');
        var dd = ('0' + parseInt(mMon[1], 10)).slice(-2);
        return yr + '-' + mm + '-' + dd;
      }
    }
    var dParsed = new Date(s);
    if (!isNaN(dParsed.getTime())) {
      try { return Utilities.formatDate(dParsed, FMS_CFG.TZ, 'yyyy-MM-dd'); } catch (e2) {}
    }
    return '';
  }

  function openSsSafe_(slotKey, fallbackId) {
    if (typeof root.openPortalSheet_ === 'function') {
      try {
        var s = root.openPortalSheet_(slotKey);
        if (s) return s;
      } catch (e) {}
    }
    return SpreadsheetApp.openById(fallbackId);
  }

  function setCellSafe_(sh, r, c, val) {
    if (typeof root.setCellNoRestriction_ === 'function') {
      try { root.setCellNoRestriction_(sh, r, c, val); return; } catch (e) {}
    }
    sh.getRange(r, c).setValue(val);
  }

  function extractSyncUid_(syncColTxt, optCellNote) {
    var combined = cleanStr_(optCellNote) + ' ' + cleanStr_(syncColTxt);
    var m = combined.match(/\[FMS#([A-Za-z0-9_\-]+)\]/);
    return m ? m[1] : '';
  }

  function makeSyncUid_(tabPrefix, isoDt, enrolId, rcptNo, rowNumber) {
    var dtCompact = cleanStr_(isoDt).replace(/-/g, '') || '2026';
    var idShort = cleanStr_(enrolId).replace(/[^A-Z0-9]/gi, '').slice(-7) || 'NOID';
    var rcShort = cleanStr_(rcptNo).replace(/[^A-Z0-9]/gi, '').slice(-6) || ('R' + rowNumber);
    return tabPrefix + '-' + dtCompact + '-' + idShort + '-' + rcShort + '-' + rowNumber;
  }

  function stampPureSyncedWithInvisibleUid_(sh, rowNum, colNum, uid) {
    setCellSafe_(sh, rowNum, colNum, 'Synced');
    if (uid) {
      try {
        var rng = sh.getRange(rowNum, colNum);
        if (typeof rng.setNote === 'function') rng.setNote('[FMS#' + uid + ']');
      } catch (eN) {}
    }
  }

  function isCashMode_(modeTxt) {
    var low = cleanStr_(modeTxt).toLowerCase();
    return !low || low === 'cash' || low.indexOf('cash') === 0;
  }

  function classifyDueSyncState_(syncColTxt, isModeStruck) {
    var st = cleanStr_(syncColTxt);
    var up = st.toUpperCase();
    if (up === 'SYNCED' || up.indexOf('SYNCED ') === 0 || up.indexOf('SYNCED[') === 0 || up.indexOf('SYNCED(') === 0) {
      return { kind: 'SYNCED', raw: st, uid: extractSyncUid_(st) };
    }
    if (isModeStruck && up === '') {
      return { kind: 'SYNCED', raw: st, uid: '' };
    }
    if (up.indexOf('VOID') === 0 || up.indexOf('DUPLICATE - SKIPPED') === 0 || up.indexOf('MERGED') === 0) {
      return { kind: 'VOIDED', raw: st, uid: '' };
    }
    if (up.indexOf('HOLD') === 0) {
      return { kind: 'HOLD_DUP', raw: st, uid: '' };
    }
    if (up.indexOf('ACTION REQUIRED:') === 0) {
      return { kind: 'FLAGGED_EXCEPTION', raw: st, uid: '' };
    }
    return { kind: 'NEEDS_SYNC', raw: st, uid: '' };
  }

  function purgeStaleShellCachesOnceV269_() {
    try {
      var props = PropertiesService.getScriptProperties();
      if (props.getProperty(FMS_CFG.SHELL_BUMP_KEY) === '1') return;
      props.setProperty(FMS_CFG.SHELL_BUMP_KEY, '1');
      var cache = CacheService.getScriptCache();
      var shellKeys = [
        'SMYK_SHELL_CANON_V245_TURBO',
        'SMYK_FAST_HTML_SHELL_V130',
        'SMYK_HTML_SHELL_V130',
        'SMYK_PORTAL_HTML_CACHE_V256'
      ];
      if (typeof cache.removeAll === 'function') cache.removeAll(shellKeys);
    } catch (eP) {}
  }

  function invalidateAllFeeAndStudentCaches_() {
    if (typeof root.invalidateAdmissionsSnapshotCacheV7_ === 'function') {
      try { root.invalidateAdmissionsSnapshotCacheV7_(); } catch (e1) {}
    }
    if (typeof root.invalidateRecentFeesDigestCacheV81_ === 'function') {
      try { root.invalidateRecentFeesDigestCacheV81_(); } catch (e2) {}
    }
    try {
      var c = CacheService.getScriptCache();
      if (typeof c.remove === 'function') {
        c.remove('SMYK_HISAB_CACHE_V8');
        c.remove('SMYK_BRANCH_FORMS_V8');
      }
      if (typeof c.put === 'function') {
        c.put('SMYK_SRVRD245_GEN', String(new Date().getTime()), 21600);
      }
    } catch (e3) {}
  }

  /* -------------------- Student Mirror & Admissions Delta Engine -------------------- */

  function syncStudentMirrorSheetRowSafe_(enrolId, newTotalFees, newTotalRecd, newBalance, nextInstAmt, nextInstDateFmt, optCourse) {
    var upId = normEnrolId_(enrolId);
    if (!isValidEnrolId_(upId)) return false;
    try {
      var stuSS = openSsSafe_('STUDENT', FMS_CFG.STUDENT_SHEET_ID_FALLBACK);
      if (!stuSS) return false;
      var sSh = stuSS.getSheetByName('Students');
      if (!sSh || sSh.getLastRow() < 2) return false;
      var hit = sSh.getRange(2, 15, sSh.getLastRow() - 1, 1).createTextFinder(upId).matchEntireCell(true).matchCase(false).findNext();
      if (!hit) return false;
      var sr = hit.getRow();
      var pctDec = newTotalFees > 0 ? Math.min(1, Math.max(0, newTotalRecd / newTotalFees)) : (newBalance <= 0 ? 1 : 0);
      var frms = sSh.getRange(sr, 5, 1, 5).getFormulas()[0];
      if (optCourse && !frms[0]) setCellSafe_(sSh, sr, 5, optCourse);
      if (!frms[1]) setCellSafe_(sSh, sr, 6, pctDec);
      if (!frms[2]) setCellSafe_(sSh, sr, 7, Math.max(0, newBalance));
      var frms7 = sSh.getRange(sr, 5, 1, 7).getFormulas()[0];
      if (newBalance <= 0) {
        for (var mc = 3; mc <= 6; mc++) {
          if (!frms7[mc]) sSh.getRange(sr, 5 + mc).clearContent();
        }
      } else {
        if (!frms[3]) setCellSafe_(sSh, sr, 8, nextInstAmt > 0 ? nextInstAmt : Math.max(0, newBalance));
        if (!frms[4] && nextInstDateFmt !== undefined) setCellSafe_(sSh, sr, 9, nextInstDateFmt || '');
      }
      return true;
    } catch (eMir) {
      return false;
    }
  }

  function findStudentInAdmissionsDirect_(admSS, enrolId) {
    var upId = normEnrolId_(enrolId);
    if (!isValidEnrolId_(upId)) return null;
    if (typeof root.locateAdmissionsStudentRow_ === 'function') {
      try {
        var loc = root.locateAdmissionsStudentRow_(admSS, '', 0, upId);
        if (loc && loc.sh && loc.rowNumber >= 3) return loc;
      } catch (eL) {}
    }
    var tabs = (root.PORTAL_CONFIG && root.PORTAL_CONFIG.ADMISSIONS_TABS) ? root.PORTAL_CONFIG.ADMISSIONS_TABS : ['Samyak', 'Distance', 'English', 'RS-CIT'];
    for (var t = 0; t < tabs.length; t++) {
      var sh = admSS.getSheetByName(tabs[t]);
      if (!sh || sh.getLastRow() < 3) continue;
      var hit = sh.getRange(3, 15, sh.getLastRow() - 2, 1).createTextFinder(upId).matchEntireCell(true).matchCase(false).findNext();
      if (hit) return { sh: sh, tabName: tabs[t], rowNumber: hit.getRow() };
    }
    return null;
  }

  /**
   * Applies a positive OR negative fee delta (or total-fee/course/counselor adjustment)
   * directly and safely to Admissions-2026 + SAMYAK STUDENT SHEET.
   */
  function applyAdmissionsAndStudentDeltaSafe_(admSS, enrolId, deltaRecd, optFields) {
    var loc = findStudentInAdmissionsDirect_(admSS, enrolId);
    if (!loc || !loc.sh) return { ok: false, reason: 'Student ID ' + enrolId + ' not found in Admissions Master.' };
    var sh = loc.sh, r = loc.rowNumber;
    var coreVals = sh.getRange(r, 1, 1, 31).getDisplayValues()[0];
    var coreForms = sh.getRange(r, 2, 1, 2).getFormulas()[0];
    var curCourse = cleanStr_(coreVals[10]);
    var curStatus = cleanStr_(coreVals[11]);
    var curTot = parseNum_(coreVals[13]);
    var curRec = parseNum_(coreVals[16]);

    var opts = optFields || {};
    var nextTot = (opts.newTotalFees !== undefined && opts.newTotalFees >= 0) ? parseNum_(opts.newTotalFees) : curTot;
    var nextRec = curRec + parseNum_(deltaRecd);

    if (nextRec < -1) {
      return {
        ok: false,
        code: 'NEGATIVE_RECD',
        reason: 'Adjusting by Rs.' + deltaRecd + ' would reduce received fee below Rs.0 (current received: Rs.' + curRec + ').'
      };
    }
    if (nextRec < 0) nextRec = 0;

    if (!opts.allowCancelledZero && nextTot > 0 && nextRec > nextTot + 5) {
      return {
        ok: false,
        code: 'EXCEEDS_TOTAL',
        liveTotal: nextTot,
        liveRecd: curRec,
        reason: 'Updated received total Rs.' + nextRec + ' would exceed Total Course Fee Rs.' + nextTot + '.'
      };
    }

    if (opts.newCourse && opts.newCourse !== curCourse) {
      setCellSafe_(sh, r, 11, opts.newCourse);
      curCourse = opts.newCourse;
    }
    if (opts.newStatus) {
      setCellSafe_(sh, r, 12, opts.newStatus);
    } else if (/cancel/i.test(curStatus) && nextRec > 0 && nextTot > 0) {
      setCellSafe_(sh, r, 12, 'In Process');
    }
    if (nextTot !== curTot) {
      setCellSafe_(sh, r, 14, nextTot);
    }
    if (opts.newCounselor) setCellSafe_(sh, r, 27, opts.newCounselor);
    if (opts.newAddedBy) setCellSafe_(sh, r, 30, opts.newAddedBy);

    var nextBal = Math.max(0, nextTot - nextRec);
    var nextPctStr = nextTot > 0 ? (Math.round((nextRec / nextTot) * 100) + '%') : (nextBal <= 0 ? '100%' : '0%');
    setCellSafe_(sh, r, 17, nextRec);
    if (!coreForms[0]) setCellSafe_(sh, r, 2, nextBal);
    if (!coreForms[1]) setCellSafe_(sh, r, 3, nextPctStr);

    if (nextBal <= 0) {
      sh.getRange(r, 18, 1, 4).clearContent();
    } else {
      var curInst1 = parseNum_(coreVals[17]);
      if (curInst1 <= 0 || curInst1 > nextBal || deltaRecd < 0) {
        setCellSafe_(sh, r, 18, opts.nextInstAmt > 0 ? opts.nextInstAmt : nextBal);
      }
      if (opts.nextInstDateFmt) setCellSafe_(sh, r, 19, opts.nextInstDateFmt);
    }

    syncStudentMirrorSheetRowSafe_(
      enrolId,
      nextTot,
      nextRec,
      nextBal,
      nextBal <= 0 ? 0 : (opts.nextInstAmt > 0 ? opts.nextInstAmt : nextBal),
      opts.nextInstDateFmt,
      opts.newCourse || ''
    );

    return {
      ok: true,
      prevTotal: curTot,
      newTotal: nextTot,
      prevRecd: curRec,
      newRecd: nextRec,
      newBalance: nextBal
    };
  }

  /* -------------------- Receipt & UTR Ledger Sync / Update / Void -------------------- */

  function syncOrUpdateReceiptAndUtrLedgers_(meta) {
    try {
      var hubSS = openSsSafe_('PORTAL_HUB', FMS_CFG.PORTAL_HUB_ID_FALLBACK);
      if (!hubSS) return;

      var rSh = hubSS.getSheetByName('_Official_Receipts_Ledger');
      var rcClean = cleanStr_(meta.receiptNo).replace(/\.0$/, '').replace(/^0+/, '');
      var oldRcClean = cleanStr_(meta.oldReceiptNo || meta.receiptNo).replace(/\.0$/, '').replace(/^0+/, '');
      var checkIds = [normEnrolId_(meta.enrolId)];
      if (meta.oldEnrolId) checkIds.push(normEnrolId_(meta.oldEnrolId));
      if (meta.rawEnrolId) checkIds.push(normEnrolId_(meta.rawEnrolId));

      var matchedReceiptRow = 0;
      if (rSh && rSh.getLastRow() >= 2) {
        var lrR = rSh.getLastRow();
        var stR = Math.max(2, lrR - 220);
        var rVals = rSh.getRange(stR, 1, lrR - stR + 1, 23).getDisplayValues();
        for (var k = rVals.length - 1; k >= 0; k--) {
          var eRow = normEnrolId_(rVals[k][3]);
          if (checkIds.indexOf(eRow) === -1) continue;
          var bRc = cleanStr_(rVals[k][4]).replace(/\.0$/, '').replace(/^0+/, '');
          var uidTxt = cleanStr_(rVals[k][0]);
          if ((rcClean && bRc === rcClean) || (oldRcClean && bRc === oldRcClean) || (meta.dateCompact && uidTxt.indexOf(meta.dateCompact) !== -1)) {
            matchedReceiptRow = stR + k;
            break;
          }
        }
      }

      if (meta.action === 'VOID_DELETED') {
        if (matchedReceiptRow >= 2) {
          setCellSafe_(rSh, matchedReceiptRow, 17, 0);
          setCellSafe_(rSh, matchedReceiptRow, 23, 'VOID_ROW_DELETED');
        }
      } else if (matchedReceiptRow >= 2) {
        rSh.getRange(matchedReceiptRow, 4).setNumberFormat('@');
        setCellSafe_(rSh, matchedReceiptRow, 4, meta.enrolId);
        if (meta.receiptNo) setCellSafe_(rSh, matchedReceiptRow, 5, meta.receiptNo);
        if (meta.branch) setCellSafe_(rSh, matchedReceiptRow, 10, meta.branch);
        if (meta.course) setCellSafe_(rSh, matchedReceiptRow, 11, meta.course);
        if (meta.payMode) setCellSafe_(rSh, matchedReceiptRow, 14, meta.payMode);
        setCellSafe_(rSh, matchedReceiptRow, 15, isCashMode_(meta.payMode) ? '' : (meta.txn || ''));
        if (meta.totalFees > 0) setCellSafe_(rSh, matchedReceiptRow, 16, meta.totalFees);
        if (meta.amount !== undefined) setCellSafe_(rSh, matchedReceiptRow, 17, meta.amount);
        if (meta.newTotalRecd !== undefined) setCellSafe_(rSh, matchedReceiptRow, 18, meta.newTotalRecd);
        if (meta.newBalance !== undefined) setCellSafe_(rSh, matchedReceiptRow, 19, meta.newBalance);
        if (meta.collectedBy) setCellSafe_(rSh, matchedReceiptRow, 21, meta.collectedBy);
      } else if (meta.action === 'SYNC_NEW' &&
                 typeof root.isStrictBrandOwnedFeeEntityV1053_ === 'function' &&
                 root.isStrictBrandOwnedFeeEntityV1053_(meta.branch) &&
                 typeof root.shouldGenerateAutoReceiptForBranchV175_ === 'function' &&
                 root.shouldGenerateAutoReceiptForBranchV175_(meta.branch) &&
                 typeof root.dispatchBrandOwnedPaymentAndWelcomeV175_ === 'function') {
        try {
          root.dispatchBrandOwnedPaymentAndWelcomeV175_({
            kind: meta.tab === 'NEW' ? 'ADMISSION' : 'DUE_FEE',
            feeSubType: meta.feeType || 'Due Fees',
            enrolId: meta.enrolId,
            studentName: meta.studentName,
            mobile: meta.mobile,
            branch: meta.branch,
            course: meta.course,
            dateFmt: meta.payDateFmt,
            totalFees: meta.totalFees,
            paidNow: meta.amount,
            cumulativePaid: meta.newTotalRecd,
            balanceDue: meta.newBalance,
            receiptNo: meta.receiptNo || 'AUTO',
            paymentMode: meta.payMode || 'Cash',
            txnRef: meta.txn || '',
            inst1Amt: meta.nextInstAmt || 0,
            inst1Date: meta.nextInstDateFmt || '',
            collectedBy: meta.collectedBy || '',
            dueSheetRow: meta.dueRowNum
          });
        } catch (eDisp) {}
      }

      // Sync / Update / Release _Unique_UTR_Ledger
      var uSh = hubSS.getSheetByName('_Unique_UTR_Ledger');
      var oldTxnClean = cleanStr_(meta.oldTxn || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      var newTxnClean = isCashMode_(meta.payMode) ? '' : cleanStr_(meta.txn || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

      if (uSh && uSh.getLastRow() >= 2 && (oldTxnClean || newTxnClean || meta.action === 'VOID_DELETED')) {
        var lrU = uSh.getLastRow();
        var stU = Math.max(2, lrU - 200);
        var uVals = uSh.getRange(stU, 1, lrU - stU + 1, 7).getDisplayValues();
        var hitOldRow = 0;
        for (var u = uVals.length - 1; u >= 0; u--) {
          var rowUtr = cleanStr_(uVals[u][0]).toUpperCase().replace(/[^A-Z0-9]/g, '');
          var rowEid = normEnrolId_(uVals[u][2]);
          if ((oldTxnClean && rowUtr.indexOf(oldTxnClean) !== -1) ||
              (newTxnClean && rowUtr.indexOf(newTxnClean) !== -1) ||
              (meta.action === 'VOID_DELETED' && checkIds.indexOf(rowEid) !== -1 && meta.receiptNo && cleanStr_(uVals[u][5]).indexOf(meta.receiptNo) !== -1)) {
            hitOldRow = stU + u;
            break;
          }
        }
        if (meta.action === 'VOID_DELETED' || (hitOldRow >= 2 && isCashMode_(meta.payMode))) {
          if (hitOldRow >= 2) {
            setCellSafe_(uSh, hitOldRow, 1, 'VOID_' + cleanStr_(uSh.getRange(hitOldRow, 1).getDisplayValue()));
            setCellSafe_(uSh, hitOldRow, 5, 0);
            setCellSafe_(uSh, hitOldRow, 6, meta.action === 'VOID_DELETED' ? 'VOID_ROW_DELETED' : 'VOID_SWITCHED_TO_CASH');
          }
          if (oldTxnClean) {
            try { CacheService.getScriptCache().remove('SMYK_UTR181_' + oldTxnClean); } catch (eRm) {}
          }
        } else if (hitOldRow >= 2 && newTxnClean) {
          if (meta.txn) setCellSafe_(uSh, hitOldRow, 1, meta.txn);
          setCellSafe_(uSh, hitOldRow, 3, meta.enrolId);
          if (meta.studentName) setCellSafe_(uSh, hitOldRow, 4, meta.studentName);
          if (meta.amount !== undefined) setCellSafe_(uSh, hitOldRow, 5, meta.amount);
          if (meta.receiptNo) setCellSafe_(uSh, hitOldRow, 6, (meta.tab || 'DUE') + ' #' + meta.receiptNo);
          if (meta.branch) setCellSafe_(uSh, hitOldRow, 7, meta.branch);
        } else if (newTxnClean && typeof root.registerCommittedUtrV181_ === 'function') {
          try {
            root.registerCommittedUtrV181_(meta.txn, meta.enrolId, meta.studentName, meta.amount, (meta.tab || 'DUE') + ' #' + (meta.receiptNo || 'AUTO'), meta.branch);
          } catch (eRegU) {}
        }
      } else if (newTxnClean && meta.action !== 'VOID_DELETED' && typeof root.registerCommittedUtrV181_ === 'function') {
        try {
          root.registerCommittedUtrV181_(meta.txn, meta.enrolId, meta.studentName, meta.amount, (meta.tab || 'DUE') + ' #' + (meta.receiptNo || 'AUTO'), meta.branch);
        } catch (eRegU2) {}
      }
    } catch (eLed) {}
  }

  /* -------------------- Committed Row Snapshot & Manual-Change Audit Ledger -------------------- */

  var SNAP_HEADERS = [
    'Sync_UID', 'Tab', 'Last_Row', 'Enrol_ID', 'Student_Name', 'Branch',
    'Collected_By', 'Pay_Date_ISO', 'Committed_Amount', 'Total_Course_Fees',
    'Course', 'Pay_Mode', 'Receipt_No', 'Txn_UTR', 'Row_Status', 'Updated_IST'
  ];

  function loadCommittedSnapshotMap_(hubSS) {
    var map = {};
    var sh = hubSS.getSheetByName(FMS_CFG.SNAP_TAB);
    if (!sh) {
      sh = hubSS.insertSheet(FMS_CFG.SNAP_TAB);
      sh.getRange(1, 1, 1, SNAP_HEADERS.length).setValues([SNAP_HEADERS]).setFontWeight('bold').setBackground('#0F172A').setFontColor('#FFFFFF');
      return { sh: sh, byUid: map, dirty: false };
    }
    var lr = sh.getLastRow();
    if (lr < 2) return { sh: sh, byUid: map, dirty: false };
    var vals = sh.getRange(2, 1, lr - 1, SNAP_HEADERS.length).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      var uid = cleanStr_(r[0]);
      if (!uid) continue;
      map[uid] = {
        sheetRow: i + 2,
        uid: uid,
        tab: cleanStr_(r[1]),
        lastRow: parseInt(r[2], 10) || 0,
        enrolId: normEnrolId_(r[3]),
        studentName: cleanStr_(r[4]),
        branch: cleanStr_(r[5]),
        collectedBy: cleanStr_(r[6]),
        isoDate: cleanStr_(r[7]),
        amount: parseNum_(r[8]),
        totalFees: parseNum_(r[9]),
        course: cleanStr_(r[10]),
        payMode: cleanStr_(r[11]) || 'Cash',
        receiptNo: cleanStr_(r[12]),
        txn: cleanStr_(r[13]),
        status: cleanStr_(r[14]) || 'ACTIVE',
        updatedIst: cleanStr_(r[15])
      };
    }
    return { sh: sh, byUid: map, dirty: false };
  }

  function flushCommittedSnapshotMap_(snapCtx) {
    if (!snapCtx || !snapCtx.dirty || !snapCtx.sh) return;
    var keys = Object.keys(snapCtx.byUid);
    var out = [];
    for (var i = 0; i < keys.length; i++) {
      var it = snapCtx.byUid[keys[i]];
      out.push([
        it.uid,
        it.tab || 'DUE',
        it.lastRow || 0,
        it.enrolId || '',
        it.studentName || '',
        it.branch || '',
        it.collectedBy || '',
        it.isoDate || '',
        it.amount || 0,
        it.totalFees || 0,
        it.course || '',
        it.payMode || 'Cash',
        it.receiptNo || '',
        it.txn || '',
        it.status || 'ACTIVE',
        it.updatedIst || fmtIstNow_('yyyy-MM-dd HH:mm:ss')
      ]);
    }
    var prevLr = snapCtx.sh.getLastRow();
    if (prevLr >= 2) {
      snapCtx.sh.getRange(2, 1, prevLr - 1, SNAP_HEADERS.length).clearContent();
    }
    if (out.length > 0) {
      snapCtx.sh.getRange(2, 1, out.length, SNAP_HEADERS.length).setValues(out);
    }
    snapCtx.dirty = false;
  }

  function appendManualSyncAuditEntries_(hubSS, entries) {
    if (!entries || !entries.length) return;
    try {
      var sh = hubSS.getSheetByName(FMS_CFG.MANUAL_AUDIT_TAB);
      var headers = ['Timestamp_IST', 'Action_Type', 'Form_Tab', 'Sheet_Row', 'Enrol_ID', 'Student_Name', 'Branch', 'Plain_Summary', 'Before_Detail', 'After_Detail'];
      if (!sh) {
        sh = hubSS.insertSheet(FMS_CFG.MANUAL_AUDIT_TAB);
      }
      if (sh.getLastRow() < 1 || !cleanStr_(sh.getRange(1, 1).getDisplayValue())) {
        sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#1E3A8A').setFontColor('#FFFFFF');
      }
      var rows = entries.map(function (e) {
        return [
          e.ts || fmtIstNow_('dd-MMM-yyyy hh:mm a'),
          e.actionType || 'AUTO_SYNC',
          e.tab || 'DUE',
          e.rowNumber || 0,
          e.enrolId || '',
          e.studentName || '',
          e.branch || '',
          e.summary || '',
          e.before || '',
          e.after || ''
        ];
      });
      var startR = Math.max(2, sh.getLastRow() + 1);
      sh.getRange(startR, 1, rows.length, headers.length).setValues(rows);

      // Update recent auto-activity cache so Right-Edge Drawer shows live "Handled Automatically" feed!
      var cache = CacheService.getScriptCache();
      var prev = [];
      try {
        var raw = cache.get(FMS_CFG.AUDIT_CACHE_KEY);
        if (raw) prev = JSON.parse(raw) || [];
      } catch (eC) {}
      var merged = entries.concat(prev).slice(0, 30);
      cache.put(FMS_CFG.AUDIT_CACHE_KEY, JSON.stringify(merged), 21600);
    } catch (eAud) {}
  }

  /* -------------------- Candidate Lookup & Exception Ledger -------------------- */

  function searchAdmissionsCandidatesByMobileOrName_(admSS, mobile10, studentName, branch, course) {
    var mob = normMobile10_(mobile10);
    var tabs = (root.PORTAL_CONFIG && root.PORTAL_CONFIG.ADMISSIONS_TABS) ? root.PORTAL_CONFIG.ADMISSIONS_TABS : ['Samyak', 'Distance', 'English', 'RS-CIT'];
    var matches = [];
    var firstTok = cleanStr_(studentName).toLowerCase().split(/\s+/)[0] || '';
    if (mob.length === 10) {
      for (var t = 0; t < tabs.length; t++) {
        var sh = admSS.getSheetByName(tabs[t]);
        if (!sh || sh.getLastRow() < 3) continue;
        var hits = sh.getRange(3, 9, sh.getLastRow() - 2, 1).createTextFinder(mob).matchEntireCell(false).findAll();
        for (var h = 0; h < hits.length; h++) {
          var r = hits[h].getRow();
          var rowVals = sh.getRange(r, 1, 1, 18).getDisplayValues()[0];
          var candId = normEnrolId_(rowVals[14]);
          if (!isValidEnrolId_(candId)) continue;
          matches.push({
            enrolId: candId,
            studentName: cleanStr_(rowVals[0]),
            branch: cleanStr_(rowVals[5]),
            mobile: normMobile10_(rowVals[8]),
            course: cleanStr_(rowVals[10]),
            status: cleanStr_(rowVals[11]),
            totalFees: parseNum_(rowVals[13]),
            totalRecd: parseNum_(rowVals[16]),
            tabName: tabs[t],
            rowNumber: r,
            sh: sh
          });
        }
      }
    }
    if (matches.length <= 1) return matches;
    if (firstTok) {
      var nFilt = matches.filter(function (m) { return m.studentName.toLowerCase().indexOf(firstTok) !== -1; });
      if (nFilt.length === 1) return nFilt;
      if (nFilt.length > 1) matches = nFilt;
    }
    if (course) {
      var cLow = cleanStr_(course).toLowerCase();
      var cFilt = matches.filter(function (m) { return m.course.toLowerCase() === cLow; });
      if (cFilt.length === 1) return cFilt;
      if (cFilt.length > 1) matches = cFilt;
    }
    if (branch) {
      var bLow = cleanStr_(branch).toLowerCase();
      var bFilt = matches.filter(function (m) { return m.branch.toLowerCase() === bLow; });
      if (bFilt.length === 1) return bFilt;
    }
    return matches;
  }

  function syncOpenExceptionsLedgerV268_(hubSS, exceptionsList, feesSsId) {
    var safeList = Array.isArray(exceptionsList) ? exceptionsList : [];
    try {
      CacheService.getScriptCache().put(FMS_CFG.EXC_CACHE_KEY, JSON.stringify({
        updatedAtIst: fmtIstNow_('dd-MMM-yyyy hh:mm a'),
        count: safeList.length,
        items: safeList.slice(0, 60)
      }), 21600);
    } catch (eC) {}

    try {
      if (!hubSS) return;
      var sh = hubSS.getSheetByName(FMS_CFG.EXC_TAB);
      if (!sh) sh = hubSS.insertSheet(FMS_CFG.EXC_TAB);
      var headers = [
        'Exception_ID', 'Last_Checked_IST', 'Form_Tab', 'Sheet_Row', 'Payment_Date',
        'Branch', 'Collected_By', 'Typed_Enrol_ID', 'Suggested_Enrol_ID', 'Student_Name',
        'Mobile_Masked', 'Course_Name', 'Amount_Rs', 'Payment_Mode', 'Receipt_No',
        'UTR_Ref', 'Plain_Reason', 'Suggested_Right_Way', 'Status', 'Open_Sheet_Link'
      ];
      sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#7F1D1D').setFontColor('#FFFFFF');
      var prevLr = sh.getLastRow();
      if (prevLr >= 2) {
        sh.getRange(2, 1, prevLr - 1, Math.max(headers.length, sh.getLastColumn())).clearContent();
      }
      if (safeList.length > 0) {
        var sheetUrlBase = 'https://docs.google.com/spreadsheets/d/' + (feesSsId || FMS_CFG.FEES_FORM_ID_FALLBACK) + '/edit';
        var outRows = safeList.map(function (it) {
          return [
            it.exceptionId || ('FEX-' + it.tab + '-' + it.rowNumber),
            fmtIstNow_('yyyy-MM-dd HH:mm:ss'),
            it.tab,
            it.rowNumber,
            it.dateDisp || '',
            it.branch || '',
            it.collectedBy || '',
            it.typedEnrolId || '',
            it.suggestedEnrolId || '',
            it.studentName || '',
            maskMobile_(it.mobile),
            it.course || '',
            it.amount || 0,
            it.payMode || '',
            it.receiptNo || '',
            it.txn || '',
            it.plainReason || 'Please verify Student ID to sync this payment.',
            it.rightWay || 'Open the right-edge Action Needed tab in Samyak One Portal and click Link ID & Sync.',
            'OPEN_ACTION_REQUIRED',
            sheetUrlBase
          ];
        });
        sh.getRange(2, 1, outRows.length, headers.length).setValues(outRows);
      }
    } catch (eHub) {}
  }

  /* -------------------- Master Zero-Drop + Bidirectional Manual-Diff Engine -------------------- */

  function findMatchingBaselineSnap_(byUid, seenUidsMap, tabName, enrolId, isoDt, rcptNo, rowNumber) {
    var keys = Object.keys(byUid);
    for (var i = 0; i < keys.length; i++) {
      var s = byUid[keys[i]];
      if (s.status !== 'ACTIVE' || s.tab !== tabName) continue;
      if (seenUidsMap && seenUidsMap[s.uid]) continue;
      if (s.enrolId === enrolId && s.isoDate === isoDt && s.lastRow === rowNumber) {
        return s;
      }
    }
    return null;
  }

  function verifyUidTrulyAbsentFromFullTab_(sh, syncColIdx, idColIdx, uid, enrolId, isoDt, rcptNo) {
    if (!sh || sh.getLastRow() < 2) return true;
    var lr = sh.getLastRow();
    if (uid && sh.getMaxColumns() >= syncColIdx) {
      try {
        var syncRange = sh.getRange(2, syncColIdx, lr - 1, 1);
        var hitUid = syncRange.createTextFinder(uid).matchEntireCell(false).findNext();
        if (hitUid) return false;
        if (typeof syncRange.getNotes === 'function') {
          var allNotes = syncRange.getNotes();
          for (var ni = 0; ni < allNotes.length; ni++) {
            if (allNotes[ni][0] && String(allNotes[ni][0]).indexOf(uid) !== -1) return false;
          }
        }
      } catch (eVf) {}
    }
    if (enrolId && sh.getMaxColumns() >= idColIdx) {
      var hitsId = sh.getRange(2, idColIdx, lr - 1, 1).createTextFinder(enrolId).matchEntireCell(false).findAll();
      var rcClean = cleanStr_(rcptNo).replace(/^0+/, '');
      for (var h = 0; h < hitsId.length; h++) {
        var rNum = hitsId[h].getRow();
        var rowDisp = sh.getRange(rNum, 1, 1, Math.min(31, sh.getMaxColumns())).getDisplayValues()[0];
        var rIso = toIsoDateSafe_(rowDisp[1] || rowDisp[0] || rowDisp[6]);
        var rRc = (syncColIdx === 31 && rowDisp.length >= 26) ? cleanStr_(rowDisp[25]).replace(/^0+/, '') : '';
        if (rIso === isoDt && (!rcClean || !rRc || rRc === rcClean)) {
          return false;
        }
      }
    }
    return true;
  }

  function runOneTimeVerifiedAnomalyHealV2692_(admSS, hubSS) {
    try {
      var props = PropertiesService.getScriptProperties();
      if (props.getProperty('SMYK_FMS2692_ANOMALY_HEALED') === '1') return;
      props.setProperty('SMYK_FMS2692_ANOMALY_HEALED', '1');

      // 1) Restore 2610-21706 (Naresh Mittal) if shifted from Rs.6000 to Rs.5000 by shared receipt #202650 on Rows 17787 & 17789
      var loc1 = findStudentInAdmissionsDirect_(admSS, '2610-21706');
      if (loc1 && loc1.sh) {
        var v1 = loc1.sh.getRange(loc1.rowNumber, 14, 1, 4).getDisplayValues()[0];
        if (Math.round(parseNum_(v1[0])) === 9000 && Math.round(parseNum_(v1[3])) === 5000) {
          applyAdmissionsAndStudentDeltaSafe_(admSS, '2610-21706', 1000, { nextInstAmt: 1000 });
        }
      }

      // 2) Restore 2607-22665 (Sharukh) if over-credited to Rs.48500 on Rs.35000 Total Fee at 10:53 AM pre-v26.9.1
      var loc2 = findStudentInAdmissionsDirect_(admSS, '2607-22665');
      if (loc2 && loc2.sh) {
        var v2 = loc2.sh.getRange(loc2.rowNumber, 14, 1, 4).getDisplayValues()[0];
        if (Math.round(parseNum_(v2[0])) === 35000 && Math.round(parseNum_(v2[3])) === 48500) {
          applyAdmissionsAndStudentDeltaSafe_(admSS, '2607-22665', -13500, {});
          syncOrUpdateReceiptAndUtrLedgers_({
            action: 'UPDATE', tab: 'DUE', enrolId: '2607-22665', studentName: 'Sharukh',
            receiptNo: '5747', totalFees: 35000, amount: 13500, newTotalRecd: 35000, newBalance: 0,
            payMode: 'PayTM QR Code', dateCompact: '20261205'
          });
        }
      }

      // 3) Repair header & clear synthetic 11:15 oscillation rows on _Fee_Manual_Sync_Audit_V269
      var audSh = hubSS ? hubSS.getSheetByName(FMS_CFG.MANUAL_AUDIT_TAB) : null;
      if (audSh) {
        var headers = ['Timestamp_IST', 'Action_Type', 'Form_Tab', 'Sheet_Row', 'Enrol_ID', 'Student_Name', 'Branch', 'Plain_Summary', 'Before_Detail', 'After_Detail'];
        audSh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#1E3A8A').setFontColor('#FFFFFF');
        var lrA = audSh.getLastRow();
        for (var ar = lrA; ar >= 2; ar--) {
          var rowEid = normEnrolId_(audSh.getRange(ar, 5).getDisplayValue());
          var rowRn = parseInt(audSh.getRange(ar, 4).getDisplayValue(), 10);
          if (rowEid === '2610-21706' && (rowRn === 17787 || rowRn === 17789)) {
            audSh.deleteRow(ar);
          }
        }
      }
      CacheService.getScriptCache().remove(FMS_CFG.AUDIT_CACHE_KEY);
    } catch (eAh) {}
  }

  function runZeroDropFeeReconciliationSweepV268_(opts) {
    opts = opts || {};
    var maxFixes = parseInt(opts.maxFixes, 10) || 45;
    var dueTailCount = parseInt(opts.dueTailCount, 10) || FMS_CFG.DUE_SCAN_TAIL;
    var newTailCount = parseInt(opts.newTailCount, 10) || FMS_CFG.NEW_SCAN_TAIL;
    var cutoverIso = cleanStr_(opts.cutoverIso) || FMS_CFG.CUTOVER_ISO;

    var report = {
      ok: true,
      version: FMS_CFG.VERSION,
      ranAtIst: fmtIstNow_('dd-MMM-yyyy hh:mm:ss a'),
      dueScanned: 0,
      dueSyncedCount: 0,
      dueManualEditsSynced: 0,
      dueManualDeletesReversed: 0,
      dueDuplicatesMergedVoided: 0,
      newSyncedCount: 0,
      newManualEditsSynced: 0,
      openExceptionsCount: 0,
      syncedDetails: [],
      manualAdjustments: [],
      voidedDuplicates: [],
      openExceptions: []
    };

    var sweepLock = null;
    try {
      if (typeof root.acquireScopedFastLock_ === 'function') {
        sweepLock = root.acquireScopedFastLock_('FMS268_MASTER_SWEEP', opts.waitMs || 15000, 40);
      } else {
        var sl = LockService.getScriptLock();
        if (!sl.tryLock(opts.waitMs || 10000)) {
          report.skippedBusy = true;
          return report;
        }
        sweepLock = { releaseLock: function () { try { sl.releaseLock(); } catch (e) {} } };
      }
    } catch (eLk) {
      report.skippedBusy = true;
      return report;
    }

    var auditEntries = [];
    var anyMasterDataTouched = false;

    try {
      var feeSS = openSsSafe_('FEES_FORM', FMS_CFG.FEES_FORM_ID_FALLBACK);
      var admSS = openSsSafe_('ADMISSIONS', FMS_CFG.ADMISSIONS_ID_FALLBACK);
      var hubSS = openSsSafe_('PORTAL_HUB', FMS_CFG.PORTAL_HUB_ID_FALLBACK);
      runOneTimeVerifiedAnomalyHealV2692_(admSS, hubSS);
      var snapCtx = loadCommittedSnapshotMap_(hubSS);
      var seenUidsThisSweep = {};

      /* ==================== 1. SCAN & RECONCILE DUE TAB ==================== */
      var dueTabName = (root.PORTAL_CONFIG && root.PORTAL_CONFIG.DUE_FORM_TAB) ? root.PORTAL_CONFIG.DUE_FORM_TAB : 'DUE';
      var dSh = feeSS.getSheetByName(dueTabName);
      var dueEarliestScannedIso = '9999-99-99';

      if (dSh && dSh.getLastRow() >= 2) {
        var lrD = (typeof root.getLastFilledRowInColV8_ === 'function')
          ? root.getLastFilledRowInColV8_(dSh, 4, 2, 'SMYK_PTR_DUE_COLD')
          : dSh.getLastRow();
        if (lrD >= 2) {
          var srD = Math.max(2, lrD - dueTailCount + 1);
          var cntD = lrD - srD + 1;
          var maxColD = Math.max(31, Math.min(32, dSh.getMaxColumns()));
          var valsD = dSh.getRange(srD, 1, cntD, maxColD).getDisplayValues();
          var rawDatesD = dSh.getRange(srD, 1, cntD, 2).getValues();
          var fontLinesM = dSh.getRange(srD, 13, cntD, 1).getFontLines();
          var notesAE = [];
          try {
            if (dSh.getMaxColumns() >= 31 && typeof dSh.getRange(srD, 31, cntD, 1).getNotes === 'function') {
              notesAE = dSh.getRange(srD, 31, cntD, 1).getNotes();
            }
          } catch (eNtD) {}
          report.dueScanned = cntD;

          var groupMap = {};

          for (var i = 0; i < valsD.length; i++) {
            var r = valsD[i];
            var rn = srD + i;
            var stuName = cleanStr_(r[3]);
            var branch = cleanStr_(r[4]);
            var amt = parseNum_(r[13]);
            var syncTxt = r.length >= 31 ? cleanStr_(r[30]) : '';
            var cellNoteAE = (notesAE[i] && notesAE[i][0]) ? String(notesAE[i][0]) : '';
            var existingUid = extractSyncUid_(syncTxt, cellNoteAE);

            if (!stuName && !existingUid) continue;

            var isoDt = toIsoDateSafe_(rawDatesD[i][1] || rawDatesD[i][0] || r[1] || r[0]);
            if (isoDt && isoDt < dueEarliestScannedIso) dueEarliestScannedIso = isoDt;
            if (!isoDt || isoDt < cutoverIso) continue;

            var isStruck = Boolean(fontLinesM[i] && fontLinesM[i][0] === 'line-through');
            var stClass = classifyDueSyncState_(syncTxt, isStruck);
            var rawId = cleanStr_(r[6]);
            var normId = normEnrolId_(rawId);
            var mob10 = normMobile10_(r[5]);
            var rcptNo = r.length >= 26 ? cleanStr_(r[25]) : '';
            var txnRef = r.length >= 24 ? cleanStr_(r[23]) : '';
            var payMode = cleanStr_(r[12]) || 'Cash';
            var collectedBy = cleanStr_(r[2]);
            var courseNm = cleanStr_(r[7]);

            /* ---- Manual Edit Check on ALREADY-SYNCED DUE Rows ---- */
            if (stClass.kind === 'SYNCED') {
              var snapEntry = existingUid ? snapCtx.byUid[existingUid] : findMatchingBaselineSnap_(snapCtx.byUid, seenUidsThisSweep, 'DUE', normId, isoDt, rcptNo, rn);
              if (!snapEntry) {
                var baseUid = existingUid || makeSyncUid_('D', isoDt, normId, rcptNo, rn);
                if (dSh.getMaxColumns() >= 31 && (!cellNoteAE || syncTxt !== 'Synced')) {
                  stampPureSyncedWithInvisibleUid_(dSh, rn, 31, baseUid);
                }
                snapCtx.byUid[baseUid] = {
                  uid: baseUid, tab: 'DUE', lastRow: rn, enrolId: normId, studentName: stuName,
                  branch: branch, collectedBy: collectedBy, isoDate: isoDt, amount: amt,
                  totalFees: parseNum_(r[9]), course: courseNm, payMode: payMode,
                  receiptNo: rcptNo, txn: txnRef, status: 'ACTIVE', updatedIst: fmtIstNow_('yyyy-MM-dd HH:mm:ss')
                };
                snapCtx.dirty = true;
                seenUidsThisSweep[baseUid] = true;
              } else {
                seenUidsThisSweep[snapEntry.uid] = true;
                if (snapEntry.lastRow !== rn) {
                  snapEntry.lastRow = rn;
                  snapCtx.dirty = true;
                }
                var amtChanged = Math.abs(amt - snapEntry.amount) >= 0.5;
                var idChanged = isValidEnrolId_(normId) && isValidEnrolId_(snapEntry.enrolId) && normId !== snapEntry.enrolId;
                var metaChanged = (cleanStr_(payMode).toLowerCase() !== cleanStr_(snapEntry.payMode).toLowerCase()) ||
                                  (cleanStr_(txnRef) !== cleanStr_(snapEntry.txn)) ||
                                  (cleanStr_(rcptNo) !== cleanStr_(snapEntry.receiptNo)) ||
                                  (cleanStr_(collectedBy) !== cleanStr_(snapEntry.collectedBy)) ||
                                  (cleanStr_(branch) !== cleanStr_(snapEntry.branch));

                if (idChanged) {
                  // Re-assign payment from old Enrolment ID to new Enrolment ID
                  var revOld = applyAdmissionsAndStudentDeltaSafe_(admSS, snapEntry.enrolId, -snapEntry.amount, {});
                  var addNew = revOld.ok ? applyAdmissionsAndStudentDeltaSafe_(admSS, normId, amt, {
                    nextInstAmt: parseNum_(r[17]),
                    nextInstDateFmt: cleanStr_(r[18])
                  }) : revOld;

                  if (addNew.ok) {
                    syncOrUpdateReceiptAndUtrLedgers_({
                      action: 'UPDATE', tab: 'DUE', oldEnrolId: snapEntry.enrolId, enrolId: normId,
                      studentName: stuName, branch: branch, course: courseNm, payMode: payMode,
                      oldReceiptNo: snapEntry.receiptNo, receiptNo: rcptNo, oldTxn: snapEntry.txn, txn: txnRef,
                      totalFees: addNew.newTotal, amount: amt, newTotalRecd: addNew.newRecd,
                      newBalance: addNew.newBalance, collectedBy: collectedBy, dateCompact: isoDt.replace(/-/g, '')
                    });
                    auditEntries.push({
                      ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'), actionType: 'MANUAL_ID_TRANSFER', tab: 'DUE', rowNumber: rn,
                      enrolId: normId, studentName: stuName, branch: branch,
                      summary: 'Manual Student ID change on DUE Row #' + rn + ' (' + snapEntry.enrolId + ' -> ' + normId + ', Rs.' + amt + ') synced everywhere.',
                      before: snapEntry.enrolId + ' | Rs.' + snapEntry.amount,
                      after: normId + ' | Rs.' + amt
                    });
                    snapEntry.enrolId = normId;
                    snapEntry.amount = amt;
                    snapEntry.payMode = payMode;
                    snapEntry.receiptNo = rcptNo;
                    snapEntry.txn = txnRef;
                    snapEntry.collectedBy = collectedBy;
                    snapEntry.branch = branch;
                    snapEntry.updatedIst = fmtIstNow_('yyyy-MM-dd HH:mm:ss');
                    snapCtx.dirty = true;
                    anyMasterDataTouched = true;
                    report.dueManualEditsSynced++;
                  } else {
                    report.openExceptions.push({
                      exceptionId: 'FEX-DUE-EDIT-' + rn, kind: 'MANUAL_EDIT_HOLD', tab: 'DUE', rowNumber: rn,
                      dateDisp: cleanStr_(r[1] || r[0]), branch: branch, collectedBy: collectedBy,
                      submitterEmail: r.length >= 23 ? cleanStr_(r[22]) : '',
                      typedEnrolId: rawId, suggestedEnrolId: snapEntry.enrolId, studentName: stuName,
                      mobile: mob10, course: courseNm, amount: amt, payMode: payMode, receiptNo: rcptNo, txn: txnRef,
                      plainReason: 'Manual Student ID edit (' + snapEntry.enrolId + ' -> ' + rawId + ') could not apply: ' + addNew.reason,
                      rightWay: 'Verify the new Student ID or file a Data & Receipt Correction so balances stay exact.'
                    });
                  }
                } else if (amtChanged || metaChanged) {
                  var delta = amt - snapEntry.amount;
                  var deltaRes = amtChanged
                    ? applyAdmissionsAndStudentDeltaSafe_(admSS, snapEntry.enrolId || normId, delta, {
                        nextInstAmt: parseNum_(r[17]),
                        nextInstDateFmt: cleanStr_(r[18])
                      })
                    : { ok: true };

                  if (deltaRes.ok) {
                    var locNow = findStudentInAdmissionsDirect_(admSS, snapEntry.enrolId || normId);
                    var liveTotNow = deltaRes.newTotal, liveRecNow = deltaRes.newRecd, liveBalNow = deltaRes.newBalance;
                    if (liveTotNow === undefined && locNow && locNow.sh) {
                      var cvNow = locNow.sh.getRange(locNow.rowNumber, 14, 1, 4).getDisplayValues()[0];
                      liveTotNow = parseNum_(cvNow[0]);
                      liveRecNow = parseNum_(cvNow[3]);
                      liveBalNow = Math.max(0, liveTotNow - liveRecNow);
                    }
                    syncOrUpdateReceiptAndUtrLedgers_({
                      action: amt <= 0 ? 'VOID_DELETED' : 'UPDATE', tab: 'DUE',
                      enrolId: snapEntry.enrolId || normId, studentName: stuName, branch: branch, course: courseNm,
                      payMode: payMode, oldReceiptNo: snapEntry.receiptNo, receiptNo: rcptNo,
                      oldTxn: snapEntry.txn, txn: txnRef, totalFees: liveTotNow, amount: amt,
                      newTotalRecd: liveRecNow, newBalance: liveBalNow, collectedBy: collectedBy,
                      dateCompact: isoDt.replace(/-/g, '')
                    });
                    var changeParts = [];
                    if (amtChanged) changeParts.push('Amount Rs.' + snapEntry.amount + ' -> Rs.' + amt);
                    if (cleanStr_(payMode).toLowerCase() !== cleanStr_(snapEntry.payMode).toLowerCase()) changeParts.push('Mode ' + snapEntry.payMode + ' -> ' + payMode);
                    if (cleanStr_(txnRef) !== cleanStr_(snapEntry.txn)) changeParts.push('UTR updated');
                    if (cleanStr_(rcptNo) !== cleanStr_(snapEntry.receiptNo)) changeParts.push('Receipt #' + snapEntry.receiptNo + ' -> #' + rcptNo);
                    if (cleanStr_(collectedBy) !== cleanStr_(snapEntry.collectedBy)) changeParts.push('Counselor updated');

                    auditEntries.push({
                      ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'), actionType: 'MANUAL_SHEET_EDIT', tab: 'DUE', rowNumber: rn,
                      enrolId: snapEntry.enrolId || normId, studentName: stuName, branch: branch,
                      summary: 'Manual edit on DUE Row #' + rn + ' (' + changeParts.join(', ') + ') updated automatically across Master Sheets & Ledgers.',
                      before: 'Rs.' + snapEntry.amount + ' | ' + snapEntry.payMode + ' | #' + snapEntry.receiptNo,
                      after: 'Rs.' + amt + ' | ' + payMode + ' | #' + rcptNo
                    });
                    report.manualAdjustments.push({ rowNumber: rn, enrolId: snapEntry.enrolId || normId, changes: changeParts.join(', ') });
                    snapEntry.amount = amt;
                    snapEntry.payMode = payMode;
                    snapEntry.receiptNo = rcptNo;
                    snapEntry.txn = txnRef;
                    snapEntry.collectedBy = collectedBy;
                    snapEntry.branch = branch;
                    snapEntry.studentName = stuName;
                    snapEntry.updatedIst = fmtIstNow_('yyyy-MM-dd HH:mm:ss');
                    snapCtx.dirty = true;
                    anyMasterDataTouched = true;
                    report.dueManualEditsSynced++;
                  } else {
                    report.openExceptions.push({
                      exceptionId: 'FEX-DUE-EDIT-' + rn, kind: 'MANUAL_EDIT_HOLD', tab: 'DUE', rowNumber: rn,
                      dateDisp: cleanStr_(r[1] || r[0]), branch: branch, collectedBy: collectedBy,
                      submitterEmail: r.length >= 23 ? cleanStr_(r[22]) : '',
                      typedEnrolId: rawId, suggestedEnrolId: snapEntry.enrolId || normId, studentName: stuName,
                      mobile: mob10, course: courseNm, amount: amt, payMode: payMode, receiptNo: rcptNo, txn: txnRef,
                      plainReason: 'Manual amount edit on DUE Row #' + rn + ' (Rs.' + snapEntry.amount + ' -> Rs.' + amt + ') paused: ' + deltaRes.reason,
                      rightWay: 'Check the student Total Course Fee in Admissions or use File Correction below.'
                    });
                  }
                }
              }
            }

            if (amt <= 0 && stClass.kind !== 'SYNCED') continue;

            var grpIdentity = isValidEnrolId_(normId) ? normId : (mob10 || stuName.toLowerCase());
            var grpKey = isoDt + '|' + grpIdentity + '|' + Math.round(amt);
            var item = {
              idx: i, rowNumber: rn, isoDate: isoDt, dateDisp: cleanStr_(r[1] || r[0]),
              collectedBy: collectedBy, studentName: stuName, branch: branch, mobile: mob10,
              rawEnrolId: rawId, enrolId: normId, course: courseNm, feeType: cleanStr_(r[8]) || 'Due Fees',
              formTotalFees: parseNum_(r[9]), formEarlierRecd: parseNum_(r[10]), payMode: payMode,
              amount: amt, proofUrl: cleanStr_(r[14]), remarks: cleanStr_(r[16]),
              nextInstAmt: parseNum_(r[17]), nextInstDate: cleanStr_(r[18]),
              submitterEmail: r.length >= 23 ? cleanStr_(r[22]) : '', txn: txnRef,
              receiptNo: rcptNo, rcptUrl: r.length >= 27 ? cleanStr_(r[26]) : '',
              isStruck: isStruck, syncTxt: syncTxt, stateKind: stClass.kind, grpKey: grpKey
            };
            if (!groupMap[grpKey]) groupMap[grpKey] = [];
            groupMap[grpKey].push(item);
          }

          /* ---- Reconcile Unsynced / Held / Previously Flagged DUE Groups (Auto-Recheck!) ---- */
          var fixesApplied = 0;
          var groupKeys = Object.keys(groupMap);

          for (var g = 0; g < groupKeys.length; g++) {
            var grp = groupMap[groupKeys[g]];
            var syncedInGrp = grp.filter(function (x) { return x.stateKind === 'SYNCED'; });
            var activeCandidates = grp.filter(function (x) {
              return x.stateKind === 'NEEDS_SYNC' || x.stateKind === 'HOLD_DUP' || x.stateKind === 'FLAGGED_EXCEPTION';
            });
            if (activeCandidates.length === 0) continue;

            // Case A: Group already has a synced primary receipt -> void exact retries, or ask confirmation for distinct 2nd receipt
            if (syncedInGrp.length > 0) {
              var primarySynced = syncedInGrp[0];
              for (var c = 0; c < activeCandidates.length; c++) {
                var cand = activeCandidates[c];
                var sameRcptOrBlank = (!cand.receiptNo || !primarySynced.receiptNo ||
                  cand.receiptNo.replace(/^0+/, '') === primarySynced.receiptNo.replace(/^0+/, '') ||
                  cand.receiptNo.slice(-4) === primarySynced.receiptNo.slice(-4));
                var sameUtrOrBlank = (!cand.txn || !primarySynced.txn || cand.txn === primarySynced.txn);

                if (cand.stateKind === 'HOLD_DUP' && sameRcptOrBlank && sameUtrOrBlank || (sameRcptOrBlank && sameUtrOrBlank && cand.payMode === primarySynced.payMode)) {
                  var mergedNote = cleanStr_((cand.remarks ? cand.remarks + ' | ' : '') + '[VOID Duplicate of Synced DUE#' + primarySynced.rowNumber + ' Rs.' + cand.amount + ']');
                  setCellSafe_(dSh, cand.rowNumber, 17, mergedNote);
                  setCellSafe_(dSh, cand.rowNumber, 14, 0);
                  dSh.getRange(cand.rowNumber, 13).setFontLine('line-through');
                  dSh.getRange(cand.rowNumber, 1, 1, 11).setBackground('#FFF3E0').setFontColor('#7C2D12').setFontWeight('normal');
                  dSh.getRange(cand.rowNumber, 13, 1, 15).setBackground('#FFF3E0').setFontColor('#7C2D12').setFontWeight('normal');
                  setCellSafe_(dSh, cand.rowNumber, 31, 'VOID - Duplicate of Synced DUE#' + primarySynced.rowNumber);
                  report.dueDuplicatesMergedVoided++;
                  anyMasterDataTouched = true;
                  auditEntries.push({
                    ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'), actionType: 'AUTO_VOID_DUPLICATE', tab: 'DUE', rowNumber: cand.rowNumber,
                    enrolId: primarySynced.enrolId, studentName: cand.studentName, branch: cand.branch,
                    summary: 'Duplicate same-day retry DUE Row #' + cand.rowNumber + ' voided cleanly (primary DUE Row #' + primarySynced.rowNumber + ' already synced).',
                    before: 'Duplicate Rs.' + cand.amount, after: 'Rs.0 (Voided)'
                  });
                } else {
                  var sepPlain = 'Same-day second entry of Rs.' + cand.amount + ' (Receipt #' + (cand.receiptNo || 'N/A') + ', ' + cand.payMode + ') found alongside Receipt #' + (primarySynced.receiptNo || 'N/A') + '.';
                  setCellSafe_(dSh, cand.rowNumber, 31, 'ACTION REQUIRED: ' + sepPlain);
                  report.openExceptions.push({
                    exceptionId: 'FEX-DUE-' + cand.rowNumber, kind: 'SAME_DAY_SECOND_PAYMENT', tab: 'DUE', rowNumber: cand.rowNumber,
                    dateDisp: cand.dateDisp, branch: cand.branch, collectedBy: cand.collectedBy, submitterEmail: cand.submitterEmail,
                    typedEnrolId: cand.rawEnrolId, suggestedEnrolId: primarySynced.enrolId, candidates: [{ enrolId: primarySynced.enrolId, label: primarySynced.studentName + ' (' + primarySynced.course + ')' }],
                    studentName: cand.studentName, mobile: cand.mobile, course: cand.course, amount: cand.amount,
                    payMode: cand.payMode, receiptNo: cand.receiptNo, txn: cand.txn,
                    plainReason: sepPlain,
                    rightWay: 'Click "Confirm Separate Payment" if the student paid twice today, or "Mark Duplicate & Void" if submitted twice by mistake.'
                  });
                }
              }
              continue;
            }

            // Case B: ZERO rows in this group synced yet
            if (fixesApplied >= maxFixes) continue;
            var primary = activeCandidates[0];
            for (var mIdx = 1; mIdx < activeCandidates.length; mIdx++) {
              var extra = activeCandidates[mIdx];
              if (!primary.txn && extra.txn) primary.txn = extra.txn;
              if ((!primary.receiptNo || primary.receiptNo.length > 8) && extra.receiptNo && extra.receiptNo.length >= 4) {
                primary.receiptNo = extra.receiptNo;
              }
            }

            var resolvedId = primary.enrolId;
            var admLoc = isValidEnrolId_(resolvedId) ? findStudentInAdmissionsDirect_(admSS, resolvedId) : null;
            var candObjects = [];

            if (!admLoc) {
              var mobCands = searchAdmissionsCandidatesByMobileOrName_(admSS, primary.mobile, primary.studentName, primary.branch, primary.course);
              if (mobCands.length === 1) {
                admLoc = mobCands[0];
                resolvedId = mobCands[0].enrolId;
              } else if (mobCands.length > 1) {
                candObjects = mobCands.map(function (mc) {
                  return {
                    enrolId: mc.enrolId,
                    label: mc.enrolId + ' · ' + mc.studentName + ' (' + mc.course + ', Bal Rs.' + Math.max(0, mc.totalFees - mc.totalRecd) + ')'
                  };
                });
              }
            }

            if (!admLoc || !admLoc.sh) {
              var suggestedStr = candObjects.map(function (co) { return co.enrolId; }).join(', ');
              var missPlain = candObjects.length > 0
                ? ('Student ID "' + (primary.rawEnrolId || 'Blank') + '" matched ' + candObjects.length + ' courses (' + suggestedStr + ').')
                : ('Student ID "' + (primary.rawEnrolId || 'Blank') + '" was not found in Student Registry for ' + primary.studentName + '.');
              var missRightWay = candObjects.length > 0
                ? 'Click the exact Student ID chip below to link and sync Rs.' + primary.amount + ' immediately.'
                : 'Enter the verified Student ID (format 26XX-XXXXX) below and click "Link ID & Sync Now", or submit New Admission first if not yet enrolled.';
              dSh.getRange(primary.rowNumber, 1, 1, 11).setFontColor('#1D4ED8').setFontWeight('bold');
              dSh.getRange(primary.rowNumber, 13, 1, 15).setFontColor('#1D4ED8').setFontWeight('bold');
              setCellSafe_(dSh, primary.rowNumber, 31, 'ACTION REQUIRED: ' + missPlain);
              report.openExceptions.push({
                exceptionId: 'FEX-DUE-' + primary.rowNumber, kind: 'MISSING_OR_AMBIGUOUS_ID', tab: 'DUE', rowNumber: primary.rowNumber,
                dateDisp: primary.dateDisp, branch: primary.branch, collectedBy: primary.collectedBy, submitterEmail: primary.submitterEmail,
                typedEnrolId: primary.rawEnrolId, suggestedEnrolId: candObjects.length ? candObjects[0].enrolId : '',
                candidates: candObjects, studentName: primary.studentName, mobile: primary.mobile,
                course: primary.course, amount: primary.amount, payMode: primary.payMode, receiptNo: primary.receiptNo, txn: primary.txn,
                plainReason: missPlain, rightWay: missRightWay
              });
              continue;
            }

            var aSh = admLoc.sh, aRow = admLoc.rowNumber;
            var aCore = aSh.getRange(aRow, 1, 1, 21).getDisplayValues()[0];
            var liveStatus = cleanStr_(aCore[11]);
            var liveTotalFees = parseNum_(aCore[13]);
            var liveRecdFees = parseNum_(aCore[16]);
            var isCancelledRow = /cancel|drop/i.test(liveStatus);
            var isReExam = (typeof root.isRscitReExamDueEntryV127_ === 'function') &&
              root.isRscitReExamDueEntryV127_(primary.feeType, primary.course, primary.remarks, admLoc.tabName || aSh.getName());

            if (!isReExam && !isCancelledRow && liveTotalFees > 0) {
              var expectedPostRecd = primary.formEarlierRecd + primary.amount;
              if (primary.formEarlierRecd > 0 && Math.abs(liveRecdFees - expectedPostRecd) < 1 && (liveRecdFees + primary.amount) > liveTotalFees + 1) {
                var uidAlready = makeSyncUid_('D', primary.isoDate, resolvedId, primary.receiptNo, primary.rowNumber);
                if (resolvedId !== primary.rawEnrolId) {
                  dSh.getRange(primary.rowNumber, 7).setNumberFormat('@');
                  setCellSafe_(dSh, primary.rowNumber, 7, resolvedId);
                }
                dSh.getRange(primary.rowNumber, 1, 1, 11).setBackground(null).setFontColor('#000000').setFontWeight('normal');
                dSh.getRange(primary.rowNumber, 13, 1, 15).setBackground(null).setFontColor('#000000').setFontWeight('normal');
                dSh.getRange(primary.rowNumber, 13).setFontLine('line-through');
                stampPureSyncedWithInvisibleUid_(dSh, primary.rowNumber, 31, uidAlready);
                snapCtx.byUid[uidAlready] = {
                  uid: uidAlready, tab: 'DUE', lastRow: primary.rowNumber, enrolId: resolvedId,
                  studentName: primary.studentName, branch: primary.branch, collectedBy: primary.collectedBy,
                  isoDate: primary.isoDate, amount: primary.amount, totalFees: liveTotalFees,
                  course: primary.course, payMode: primary.payMode, receiptNo: primary.receiptNo,
                  txn: primary.txn, status: 'ACTIVE', updatedIst: fmtIstNow_('yyyy-MM-dd HH:mm:ss')
                };
                snapCtx.dirty = true;
                seenUidsThisSweep[uidAlready] = true;
                report.dueSyncedCount++;
                continue;
              }
              if ((liveRecdFees + primary.amount) > (liveTotalFees + 5)) {
                var pendBal = Math.max(0, liveTotalFees - liveRecdFees);
                var overPlain = 'Payment of Rs.' + primary.amount + ' exceeds pending balance of Rs.' + pendBal + ' (Total Course Fee: Rs.' + liveTotalFees + ', Already Received: Rs.' + liveRecdFees + ').';
                dSh.getRange(primary.rowNumber, 1, 1, 11).setFontColor('#1D4ED8').setFontWeight('bold');
                dSh.getRange(primary.rowNumber, 13, 1, 15).setFontColor('#1D4ED8').setFontWeight('bold');
                setCellSafe_(dSh, primary.rowNumber, 31, 'ACTION REQUIRED: ' + overPlain);
                report.openExceptions.push({
                  exceptionId: 'FEX-DUE-' + primary.rowNumber, kind: 'EXCEEDS_COURSE_FEE', tab: 'DUE', rowNumber: primary.rowNumber,
                  dateDisp: primary.dateDisp, branch: primary.branch, collectedBy: primary.collectedBy, submitterEmail: primary.submitterEmail,
                  typedEnrolId: primary.rawEnrolId, suggestedEnrolId: resolvedId, candidates: [],
                  studentName: primary.studentName, mobile: primary.mobile, course: primary.course, amount: primary.amount,
                  payMode: primary.payMode, receiptNo: primary.receiptNo, txn: primary.txn,
                  plainReason: overPlain,
                  rightWay: 'If the student upgraded their course or fee, click "File Correction" to update Total Course Fees; if paid for another course ID, link that Student ID below.',
                  corrSuggestedField: 'totalFees',
                  corrSuggestedNote: 'Update Total Course Fees for ' + resolvedId + ' so receipt #' + (primary.receiptNo || primary.rowNumber) + ' (Rs.' + primary.amount + ') can sync.'
                });
                continue;
              }
            }

            var propOk = false;
            var fNextDt = (typeof root.formatDdMmmYyyy_ === 'function') ? root.formatDdMmmYyyy_(primary.nextInstDate) : primary.nextInstDate;
            var fPayDt = (typeof root.formatDdMmmYyyy_ === 'function') ? root.formatDdMmmYyyy_(primary.isoDate) : primary.dateDisp;

            if (typeof root.propagateDueToAdmissionsAndStudents_ === 'function') {
              propOk = root.propagateDueToAdmissionsAndStudents_(
                resolvedId,
                primary.amount,
                primary.nextInstAmt > 0 ? String(primary.nextInstAmt) : '',
                fNextDt,
                0,
                {
                  branch: primary.branch, course: primary.course, feeType: primary.feeType,
                  remarks: primary.remarks, payDateFmt: fPayDt, receiptNo: primary.receiptNo,
                  dueRowNum: primary.rowNumber, studentName: primary.studentName, mobile: primary.mobile
                }
              );
            } else {
              var directRes = applyAdmissionsAndStudentDeltaSafe_(admSS, resolvedId, primary.amount, {
                nextInstAmt: primary.nextInstAmt, nextInstDateFmt: fNextDt
              });
              propOk = directRes.ok;
            }

            if (propOk) {
              fixesApplied++;
              anyMasterDataTouched = true;
              var updatedRecd = liveRecdFees + primary.amount;
              var updatedBal = Math.max(0, liveTotalFees - updatedRecd);
              var effNextAmt = updatedBal <= 0 ? 0 : (primary.nextInstAmt > 0 ? primary.nextInstAmt : updatedBal);
              syncStudentMirrorSheetRowSafe_(resolvedId, liveTotalFees, updatedRecd, updatedBal, effNextAmt, fNextDt);

              var newSyncUid = makeSyncUid_('D', primary.isoDate, resolvedId, primary.receiptNo, primary.rowNumber);
              if (resolvedId !== primary.rawEnrolId) {
                dSh.getRange(primary.rowNumber, 7).setNumberFormat('@');
                setCellSafe_(dSh, primary.rowNumber, 7, resolvedId);
              }
              dSh.getRange(primary.rowNumber, 1, 1, 11).setBackground(null).setFontColor('#000000').setFontLine('none').setFontWeight('normal');
              dSh.getRange(primary.rowNumber, 13, 1, 15).setBackground(null).setFontColor('#000000').setFontLine('none').setFontWeight('normal');
              dSh.getRange(primary.rowNumber, 13).setFontLine('line-through');
              stampPureSyncedWithInvisibleUid_(dSh, primary.rowNumber, 31, newSyncUid);

              snapCtx.byUid[newSyncUid] = {
                uid: newSyncUid, tab: 'DUE', lastRow: primary.rowNumber, enrolId: resolvedId,
                studentName: primary.studentName, branch: primary.branch, collectedBy: primary.collectedBy,
                isoDate: primary.isoDate, amount: primary.amount, totalFees: liveTotalFees,
                course: primary.course, payMode: primary.payMode, receiptNo: primary.receiptNo,
                txn: primary.txn, status: 'ACTIVE', updatedIst: fmtIstNow_('yyyy-MM-dd HH:mm:ss')
              };
              snapCtx.dirty = true;
              seenUidsThisSweep[newSyncUid] = true;

              syncOrUpdateReceiptAndUtrLedgers_({
                action: 'SYNC_NEW', tab: 'DUE', rawEnrolId: primary.rawEnrolId, enrolId: resolvedId,
                studentName: primary.studentName, mobile: primary.mobile, branch: primary.branch,
                course: primary.course, feeType: primary.feeType, payDateFmt: fPayDt,
                dateCompact: primary.isoDate.replace(/-/g, ''), totalFees: liveTotalFees,
                amount: primary.amount, newTotalRecd: updatedRecd, newBalance: updatedBal,
                receiptNo: primary.receiptNo, payMode: primary.payMode, txn: primary.txn,
                nextInstAmt: effNextAmt, nextInstDateFmt: fNextDt, collectedBy: primary.collectedBy,
                dueRowNum: primary.rowNumber
              });

              auditEntries.push({
                ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'), actionType: 'AUTO_RECONCILED_DUE', tab: 'DUE', rowNumber: primary.rowNumber,
                enrolId: resolvedId, studentName: primary.studentName, branch: primary.branch,
                summary: 'Synced Rs.' + primary.amount + ' for ' + primary.studentName + ' (' + resolvedId + ') — New Balance: Rs.' + updatedBal + '.',
                before: 'Received Rs.' + liveRecdFees, after: 'Received Rs.' + updatedRecd + ' (Bal Rs.' + updatedBal + ')'
              });

              report.dueSyncedCount++;
              report.syncedDetails.push({
                dueRow: primary.rowNumber, enrolId: resolvedId, studentName: primary.studentName,
                branch: primary.branch, amountAdded: primary.amount, prevRecd: liveRecdFees,
                newRecd: updatedRecd, newBalance: updatedBal
              });

              for (var rIdx = 1; rIdx < activeCandidates.length; rIdx++) {
                var dupRow = activeCandidates[rIdx];
                var sameRcpt2 = (!dupRow.receiptNo || !primary.receiptNo ||
                  dupRow.receiptNo.replace(/^0+/, '') === primary.receiptNo.replace(/^0+/, '') ||
                  dupRow.receiptNo.slice(-4) === primary.receiptNo.slice(-4));
                if (dupRow.stateKind === 'HOLD_DUP' || sameRcpt2) {
                  var voidRem = cleanStr_((dupRow.remarks ? dupRow.remarks + ' | ' : '') + '[VOID Duplicate of Synced DUE#' + primary.rowNumber + ' Rs.' + dupRow.amount + ']');
                  setCellSafe_(dSh, dupRow.rowNumber, 17, voidRem);
                  setCellSafe_(dSh, dupRow.rowNumber, 14, 0);
                  dSh.getRange(dupRow.rowNumber, 13).setFontLine('line-through');
                  dSh.getRange(dupRow.rowNumber, 1, 1, 11).setBackground('#FFF3E0').setFontColor('#7C2D12').setFontWeight('normal');
                  dSh.getRange(dupRow.rowNumber, 13, 1, 15).setBackground('#FFF3E0').setFontColor('#7C2D12').setFontWeight('normal');
                  setCellSafe_(dSh, dupRow.rowNumber, 31, 'VOID - Duplicate of Synced DUE#' + primary.rowNumber);
                  report.dueDuplicatesMergedVoided++;
                }
              }
            }
          }
        }
      }

      /* ==================== 2. SCAN & RECONCILE NEW TAB ==================== */
      var newTabName = (root.PORTAL_CONFIG && root.PORTAL_CONFIG.NEW_FORM_TAB) ? root.PORTAL_CONFIG.NEW_FORM_TAB : 'NEW';
      var nSh = feeSS.getSheetByName(newTabName);
      var newEarliestScannedIso = '9999-99-99';

      if (nSh && nSh.getLastRow() >= 2) {
        var lrN = (typeof root.getLastFilledRowInColV8_ === 'function')
          ? root.getLastFilledRowInColV8_(nSh, 3, 2, 'SMYK_PTR_NEW_COLC')
          : nSh.getLastRow();
        if (lrN >= 2) {
          var srN = Math.max(2, lrN - newTailCount + 1);
          var cntN = lrN - srN + 1;
          var maxColN = Math.min(63, Math.max(40, nSh.getMaxColumns()));
          var valsN = nSh.getRange(srN, 1, cntN, maxColN).getDisplayValues();
          var rawDatesN = nSh.getRange(srN, 1, cntN, 1).getValues();
          var linesT = nSh.getRange(srN, 20, cntN, 1).getFontLines();
          var notesBJ = [];
          try {
            if (nSh.getMaxColumns() >= 62 && typeof nSh.getRange(srN, 62, cntN, 1).getNotes === 'function') {
              notesBJ = nSh.getRange(srN, 62, cntN, 1).getNotes();
            }
          } catch (eNtN) {}

          for (var ni = 0; ni < valsN.length; ni++) {
            var nr = valsN[ni];
            var nRowNum = srN + ni;
            var nStu = cleanStr_(nr[2]);
            var nBr = cleanStr_(nr[7]);
            var nSync = nr.length >= 62 ? cleanStr_(nr[61]) : '';
            var cellNoteBJ = (notesBJ[ni] && notesBJ[ni][0]) ? String(notesBJ[ni][0]) : '';
            var nExistingUid = extractSyncUid_(nSync, cellNoteBJ);
            if (!nStu && !nExistingUid) continue;

            var nIso = toIsoDateSafe_(rawDatesN[ni][0] || nr[6] || nr[0]);
            if (nIso && nIso < newEarliestScannedIso) newEarliestScannedIso = nIso;
            if (!nIso || nIso < cutoverIso) continue;

            var nStruck = Boolean(linesT[ni] && linesT[ni][0] === 'line-through');
            var nUp = nSync.toUpperCase();
            var nId = normEnrolId_(nr[16]);
            var nCourse = cleanStr_(nr[12]);
            var nTotFees = parseNum_(nr[15]);
            var nRecdFees = parseNum_(nr[18]);
            var nPayMode = cleanStr_(nr[19]) || 'Cash';
            var nCounselor = nr.length > 26 ? cleanStr_(nr[26]) : '';
            var nAddedBy = nr.length > 29 ? cleanStr_(nr[29]) : '';
            var nRcpt = nr.length > 52 ? cleanStr_(nr[52]) : '';
            var nTxn = nr.length > 46 ? cleanStr_(nr[46]) : '';

            var isNewSynced = nStruck || nUp === 'SYNCED' || nUp.indexOf('SYNCED ') === 0 || nUp.indexOf('SYNCED[') === 0;
            if (isNewSynced && isValidEnrolId_(nId)) {
              var nSnap = nExistingUid ? snapCtx.byUid[nExistingUid] : findMatchingBaselineSnap_(snapCtx.byUid, seenUidsThisSweep, 'NEW', nId, nIso, nRcpt, nRowNum);
              if (!nSnap) {
                var nbUid = nExistingUid || makeSyncUid_('N', nIso, nId, nRcpt, nRowNum);
                if (nSh.getMaxColumns() >= 62 && (!cellNoteBJ || nSync !== 'Synced')) {
                  stampPureSyncedWithInvisibleUid_(nSh, nRowNum, 62, nbUid);
                }
                snapCtx.byUid[nbUid] = {
                  uid: nbUid, tab: 'NEW', lastRow: nRowNum, enrolId: nId, studentName: nStu,
                  branch: nBr, collectedBy: nCounselor, isoDate: nIso, amount: nRecdFees,
                  totalFees: nTotFees, course: nCourse, payMode: nPayMode,
                  receiptNo: nRcpt, txn: nTxn, status: 'ACTIVE', updatedIst: fmtIstNow_('yyyy-MM-dd HH:mm:ss')
                };
                snapCtx.dirty = true;
                seenUidsThisSweep[nbUid] = true;
              } else {
                seenUidsThisSweep[nSnap.uid] = true;
                nSnap.lastRow = nRowNum;
                var nAmtChanged = Math.abs(nRecdFees - nSnap.amount) >= 0.5;
                var nTotChanged = nTotFees > 0 && Math.abs(nTotFees - nSnap.totalFees) >= 0.5;
                var nMetaChanged = (cleanStr_(nPayMode).toLowerCase() !== cleanStr_(nSnap.payMode).toLowerCase()) ||
                                   (cleanStr_(nCourse) !== cleanStr_(nSnap.course) && Boolean(nCourse)) ||
                                   (cleanStr_(nCounselor) !== cleanStr_(nSnap.collectedBy) && Boolean(nCounselor));
                if (nAmtChanged || nTotChanged || nMetaChanged) {
                  var nDelta = nRecdFees - nSnap.amount;
                  var nUpdRes = applyAdmissionsAndStudentDeltaSafe_(admSS, nId, nDelta, {
                    newTotalFees: nTotFees > 0 ? nTotFees : undefined,
                    newCourse: nCourse || undefined,
                    newCounselor: nCounselor || undefined,
                    newAddedBy: nAddedBy || undefined
                  });
                  if (nUpdRes.ok) {
                    syncOrUpdateReceiptAndUtrLedgers_({
                      action: 'UPDATE', tab: 'NEW', enrolId: nId, studentName: nStu, branch: nBr,
                      course: nCourse, payMode: nPayMode, oldReceiptNo: nSnap.receiptNo, receiptNo: nRcpt,
                      oldTxn: nSnap.txn, txn: nTxn, totalFees: nUpdRes.newTotal, amount: nRecdFees,
                      newTotalRecd: nUpdRes.newRecd, newBalance: nUpdRes.newBalance, collectedBy: nCounselor,
                      dateCompact: nIso.replace(/-/g, '')
                    });
                    auditEntries.push({
                      ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'), actionType: 'MANUAL_NEW_EDIT', tab: 'NEW', rowNumber: nRowNum,
                      enrolId: nId, studentName: nStu, branch: nBr,
                      summary: 'Manual edit on NEW Row #' + nRowNum + ' (' + nStu + ', ' + nId + ') updated across Admissions & Student Sheet.',
                      before: 'Fee Rs.' + nSnap.totalFees + ' / Recd Rs.' + nSnap.amount + ' / ' + nSnap.payMode,
                      after: 'Fee Rs.' + nTotFees + ' / Recd Rs.' + nRecdFees + ' / ' + nPayMode
                    });
                    nSnap.amount = nRecdFees;
                    nSnap.totalFees = nTotFees;
                    nSnap.course = nCourse;
                    nSnap.payMode = nPayMode;
                    nSnap.collectedBy = nCounselor;
                    nSnap.receiptNo = nRcpt;
                    nSnap.txn = nTxn;
                    nSnap.updatedIst = fmtIstNow_('yyyy-MM-dd HH:mm:ss');
                    snapCtx.dirty = true;
                    anyMasterDataTouched = true;
                    report.newManualEditsSynced++;
                  }
                }
              }
              continue;
            }

            if (nUp.indexOf('HOLD') === 0 || nUp.indexOf('VOID') === 0 || nUp.indexOf('DUPLICATE') !== -1) continue;
            if (!nStu || !nBr) continue;

            if (typeof root.insertDirectIntoAdmissionsAndStudentSheets_ === 'function') {
              if (!isValidEnrolId_(nId) && typeof root.generateNextStudentEnrolmentId_ === 'function') {
                nId = root.generateNextStudentEnrolmentId_(nSh, nIso);
                nSh.getRange(nRowNum, 17).setNumberFormat('@');
                setCellSafe_(nSh, nRowNum, 17, nId);
              }
              if (isValidEnrolId_(nId)) {
                var alreadyInAdm = findStudentInAdmissionsDirect_(admSS, nId);
                var insOk = alreadyInAdm ? true : root.insertDirectIntoAdmissionsAndStudentSheets_({
                  enrolId: nId, studentName: nStu, fatherName: nr.length > 36 ? cleanStr_(nr[36]) : '',
                  branch: nBr, course: nCourse, courseType: cleanStr_(nr[8]),
                  mobile: normMobile10_(nr[10]), altMobile: normMobile10_(nr[9]),
                  batchTime: cleanStr_(nr[11]), faculty: cleanStr_(nr[14]) || 'Samyak',
                  totalFees: nTotFees, feesReceived: nRecdFees, admDateIso: nIso,
                  source: cleanStr_(nr[5]), mainCounselor: nCounselor,
                  helpingCounselor: nr.length > 27 ? cleanStr_(nr[27]) : '',
                  teleCaller: nr.length > 28 ? cleanStr_(nr[28]) : '', addedBy: nAddedBy
                });
                if (insOk) {
                  var nUidNew = makeSyncUid_('N', nIso, nId, nRcpt, nRowNum);
                  nSh.getRange(nRowNum, 20).setFontLine('line-through');
                  if (nSh.getMaxColumns() >= 62) stampPureSyncedWithInvisibleUid_(nSh, nRowNum, 62, nUidNew);
                  snapCtx.byUid[nUidNew] = {
                    uid: nUidNew, tab: 'NEW', lastRow: nRowNum, enrolId: nId, studentName: nStu,
                    branch: nBr, collectedBy: nCounselor, isoDate: nIso, amount: nRecdFees,
                    totalFees: nTotFees, course: nCourse, payMode: nPayMode,
                    receiptNo: nRcpt, txn: nTxn, status: 'ACTIVE', updatedIst: fmtIstNow_('yyyy-MM-dd HH:mm:ss')
                  };
                  snapCtx.dirty = true;
                  seenUidsThisSweep[nUidNew] = true;
                  anyMasterDataTouched = true;
                  report.newSyncedCount++;
                }
              }
            }
          }
        }
      }

      /* ==================== 3. DETECT & REVERSE MANUAL ROW DELETIONS ==================== */
      var snapKeys = Object.keys(snapCtx.byUid);
      for (var sk = 0; sk < snapKeys.length; sk++) {
        var sItem = snapCtx.byUid[snapKeys[sk]];
        if (!sItem || sItem.status !== 'ACTIVE') continue;
        if (seenUidsThisSweep[sItem.uid]) continue;
        if (sItem.isoDate < cutoverIso) continue;

        if (sItem.tab === 'DUE' && sItem.isoDate >= dueEarliestScannedIso) {
          var trulyGoneD = verifyUidTrulyAbsentFromFullTab_(dSh, 31, 7, sItem.uid, sItem.enrolId, sItem.isoDate, sItem.receiptNo);
          if (trulyGoneD && sItem.amount > 0 && isValidEnrolId_(sItem.enrolId)) {
            var delRes = applyAdmissionsAndStudentDeltaSafe_(admSS, sItem.enrolId, -sItem.amount, {});
            if (delRes.ok) {
              syncOrUpdateReceiptAndUtrLedgers_({
                action: 'VOID_DELETED', tab: 'DUE', enrolId: sItem.enrolId, studentName: sItem.studentName,
                branch: sItem.branch, payMode: sItem.payMode, receiptNo: sItem.receiptNo, txn: sItem.txn,
                amount: 0, dateCompact: sItem.isoDate.replace(/-/g, '')
              });
              sItem.status = 'VOID_DELETED';
              sItem.updatedIst = fmtIstNow_('yyyy-MM-dd HH:mm:ss');
              snapCtx.dirty = true;
              anyMasterDataTouched = true;
              report.dueManualDeletesReversed++;
              auditEntries.push({
                ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'), actionType: 'MANUAL_ROW_DELETED', tab: 'DUE', rowNumber: sItem.lastRow,
                enrolId: sItem.enrolId, studentName: sItem.studentName, branch: sItem.branch,
                summary: 'Deleted DUE Row #' + sItem.lastRow + ' (Rs.' + sItem.amount + ', Receipt #' + (sItem.receiptNo || 'N/A') + ') reversed automatically — New Balance: Rs.' + delRes.newBalance + '.',
                before: 'Received Rs.' + delRes.prevRecd, after: 'Received Rs.' + delRes.newRecd + ' (Bal Rs.' + delRes.newBalance + ')'
              });
            }
          }
        } else if (sItem.tab === 'NEW' && sItem.isoDate >= newEarliestScannedIso) {
          var replacedInPlace = false;
          for (var rk = 0; rk < snapKeys.length; rk++) {
            var otherS = snapCtx.byUid[snapKeys[rk]];
            if (otherS && otherS.uid !== sItem.uid && otherS.tab === 'NEW' && otherS.status === 'ACTIVE' && otherS.lastRow === sItem.lastRow && seenUidsThisSweep[otherS.uid]) {
              replacedInPlace = true;
              break;
            }
          }
          if (replacedInPlace) {
            sItem.status = 'SUPERSEDED_BY_ROW_ID_FIX';
            sItem.updatedIst = fmtIstNow_('yyyy-MM-dd HH:mm:ss');
            snapCtx.dirty = true;
            continue;
          }
          var trulyGoneN = verifyUidTrulyAbsentFromFullTab_(nSh, 62, 17, sItem.uid, sItem.enrolId, sItem.isoDate, sItem.receiptNo);
          if (trulyGoneN && isValidEnrolId_(sItem.enrolId)) {
            var locN = findStudentInAdmissionsDirect_(admSS, sItem.enrolId);
            if (locN && locN.sh) {
              var stNowN = cleanStr_(locN.sh.getRange(locN.rowNumber, 12).getDisplayValue());
              if (/cancel/i.test(stNowN)) {
                sItem.status = 'VOID_DELETED';
                snapCtx.dirty = true;
              } else {
                report.openExceptions.push({
                  exceptionId: 'FEX-NEW-DEL-' + sItem.enrolId, kind: 'DELETED_NEW_ROW_CHECK', tab: 'NEW', rowNumber: sItem.lastRow,
                  dateDisp: sItem.isoDate, branch: sItem.branch, collectedBy: sItem.collectedBy, submitterEmail: '',
                  typedEnrolId: sItem.enrolId, suggestedEnrolId: sItem.enrolId, candidates: [],
                  studentName: sItem.studentName, mobile: '', course: sItem.course, amount: sItem.amount,
                  payMode: sItem.payMode, receiptNo: sItem.receiptNo, txn: sItem.txn,
                  plainReason: 'NEW Admission Form row for ' + sItem.studentName + ' (' + sItem.enrolId + ', Rs.' + sItem.amount + ') was deleted manually from Fees Received Form, while student is still active in Admissions.',
                  rightWay: 'Protected from accidental student wipe — if this admission should be cancelled, use Cancel Admission on the Student Sheet; otherwise keep active.'
                });
              }
            } else {
              sItem.status = 'VOID_DELETED';
              snapCtx.dirty = true;
            }
          }
        }
      }

      flushCommittedSnapshotMap_(snapCtx);
      if (auditEntries.length > 0) {
        appendManualSyncAuditEntries_(hubSS, auditEntries);
      }
      if (anyMasterDataTouched) {
        try { SpreadsheetApp.flush(); } catch (eFl) {}
        invalidateAllFeeAndStudentCaches_();
      }

      report.openExceptionsCount = report.openExceptions.length;
      syncOpenExceptionsLedgerV268_(hubSS, report.openExceptions, feeSS ? feeSS.getId() : FMS_CFG.FEES_FORM_ID_FALLBACK);
    } finally {
      if (sweepLock && typeof sweepLock.releaseLock === 'function') {
        sweepLock.releaseLock();
      }
    }

    return report;
  }

  /* -------------------- Throttled Background & Instant Sheet Watcher -------------------- */

  function maybeRunThrottledTailGuardV268_(forceBootCheck) {
    try {
      purgeStaleShellCachesOnceV269_();
      var cache = CacheService.getScriptCache();
      var props = PropertiesService.getScriptProperties();
      var bootDone = props.getProperty(FMS_CFG.BOOT_KEY);
      if (!bootDone) {
        props.setProperty(FMS_CFG.BOOT_KEY, fmtIstNow_('yyyy-MM-dd HH:mm:ss'));
        cache.put(FMS_CFG.THROTTLE_KEY, '1', 120);
        return runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 500, newTailCount: 320, maxFixes: 50, waitMs: 8000 });
      }
      if (!forceBootCheck && cache.get(FMS_CFG.THROTTLE_KEY)) return null;
      cache.put(FMS_CFG.THROTTLE_KEY, '1', 120);
      return runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 160, newTailCount: 100, maxFixes: 20, waitMs: 5000 });
    } catch (eTh) {
      return null;
    }
  }

  function installInstantFeesSheetWatcherImpl_() {
    var out = { ok: false, installed: [], existing: [] };
    try {
      if (typeof ScriptApp === 'undefined' || !ScriptApp.getProjectTriggers) return out;
      var feeSS = openSsSafe_('FEES_FORM', FMS_CFG.FEES_FORM_ID_FALLBACK);
      if (!feeSS) return out;
      var triggers = ScriptApp.getProjectTriggers();
      var hasEdit = false, hasChange = false;
      for (var i = 0; i < triggers.length; i++) {
        var fn = triggers[i].getHandlerFunction && triggers[i].getHandlerFunction();
        if (fn === 'ON_FEES_FORM_MANUAL_CHANGE_V269') {
          var evType = String(triggers[i].getEventType && triggers[i].getEventType());
          if (evType.indexOf('EDIT') !== -1) hasEdit = true;
          if (evType.indexOf('CHANGE') !== -1) hasChange = true;
          out.existing.push(evType);
        }
      }
      if (!hasEdit) {
        ScriptApp.newTrigger('ON_FEES_FORM_MANUAL_CHANGE_V269').forSpreadsheet(feeSS).onEdit().create();
        out.installed.push('ON_EDIT');
      }
      if (!hasChange) {
        ScriptApp.newTrigger('ON_FEES_FORM_MANUAL_CHANGE_V269').forSpreadsheet(feeSS).onChange().create();
        out.installed.push('ON_CHANGE');
      }
      PropertiesService.getScriptProperties().setProperty(FMS_CFG.WATCHER_KEY, fmtIstNow_('yyyy-MM-dd HH:mm:ss'));
      out.ok = true;
    } catch (eTr) {
      out.error = eTr && eTr.message ? eTr.message : String(eTr);
    }
    return out;
  }

  function onFeesFormManualChangeImpl_(e) {
    try {
      CacheService.getScriptCache().remove(FMS_CFG.THROTTLE_KEY);
    } catch (eC) {}
    return runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 250, newTailCount: 150, maxFixes: 30, waitMs: 12000 });
  }

  function repairReceiptLedgerTypoIdsTail_(tailRows) {
    var fixed = 0;
    try {
      var hubSS = openSsSafe_('PORTAL_HUB', FMS_CFG.PORTAL_HUB_ID_FALLBACK);
      var admSS = openSsSafe_('ADMISSIONS', FMS_CFG.ADMISSIONS_ID_FALLBACK);
      var rSh = hubSS ? hubSS.getSheetByName('_Official_Receipts_Ledger') : null;
      if (!rSh || !admSS || rSh.getLastRow() < 2) return 0;
      var lr = rSh.getLastRow();
      var sr = Math.max(2, lr - (tailRows || 80) + 1);
      var vals = rSh.getRange(sr, 1, lr - sr + 1, 12).getDisplayValues();
      for (var i = 0; i < vals.length; i++) {
        var eid = normEnrolId_(vals[i][3]);
        if (!eid) continue;
        if (isValidEnrolId_(eid) && findStudentInAdmissionsDirect_(admSS, eid)) continue;
        var cands = searchAdmissionsCandidatesByMobileOrName_(admSS, vals[i][7], vals[i][5], vals[i][9], vals[i][10]);
        if (cands.length === 1 && cands[0].enrolId !== eid) {
          rSh.getRange(sr + i, 4).setNumberFormat('@');
          setCellSafe_(rSh, sr + i, 4, cands[0].enrolId);
          fixed++;
        }
      }
    } catch (eRp) {}
    return fixed;
  }

  /* -------------------- Role-Scoped Right-Edge Suspense & Resolution RPCs -------------------- */

  function isPrivUserV269_(user) {
    if (!user) return false;
    if (typeof root.isStrictAdminForBetaModulesV8_ === 'function' && root.isStrictAdminForBetaModulesV8_(user)) return true;
    var r = cleanStr_(user.role).toUpperCase();
    return Boolean(user.canViewAllBranches || ['OWNER', 'CMD', 'FOUNDER', 'SUPERADMIN', 'ADMIN', 'SUB-ADMIN', 'SUBADMIN', 'HQ', 'ACCOUNTS', 'ACCOUNTS_TEAM', 'AUDITOR'].indexOf(r) !== -1);
  }

  function userCanSeeBranchOrItem_(user, itemBranch, itemEmail, itemCollectedBy) {
    if (isPrivUserV269_(user)) return true;
    var uEmail = cleanStr_(user && user.email).toLowerCase();
    var uName = cleanStr_(user && user.name).toLowerCase();
    if (uEmail && cleanStr_(itemEmail).toLowerCase() === uEmail) return true;
    if (uName && itemCollectedBy && cleanStr_(itemCollectedBy).toLowerCase().indexOf(uName) !== -1) return true;
    var brLow = cleanStr_(itemBranch).toLowerCase();
    var allowed = (user && Array.isArray(user.allowedBranches)) ? user.allowedBranches : [];
    for (var i = 0; i < allowed.length; i++) {
      if (cleanStr_(allowed[i]).toLowerCase() === brLow) return true;
    }
    return false;
  }

  function getPortalActionIssuesAndSuspenseImpl_(creds, opts) {
    var user = (typeof root.authenticateUser_ === 'function') ? root.authenticateUser_(creds) : { email: 'admin', role: 'ADMIN', canViewAllBranches: true, allowedBranches: [] };
    if (user && typeof root.isPureFacultyRole_ === 'function' && root.isPureFacultyRole_(user.role)) {
      return { ok: true, version: FMS_CFG.VERSION, checkedAtIst: fmtIstNow_('hh:mm a'), isPriv: false, totalAlerts: 0, suspenseItems: [], correctionAlerts: [], recentAutoHandled: [] };
    }
    opts = opts || {};
    if (opts.forceRecheck) {
      runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 250, newTailCount: 140, maxFixes: 30, waitMs: 10000 });
    } else {
      maybeRunThrottledTailGuardV268_(false);
    }

    var cache = CacheService.getScriptCache();
    var allExc = [];
    try {
      var rawExc = cache.get(FMS_CFG.EXC_CACHE_KEY);
      if (rawExc) {
        var p = JSON.parse(rawExc);
        allExc = (p && p.items) || [];
      }
    } catch (e1) {}

    var visibleIssues = [];
    for (var i = 0; i < allExc.length; i++) {
      var it = allExc[i];
      if (!userCanSeeBranchOrItem_(user, it.branch, it.submitterEmail, it.collectedBy)) continue;
      visibleIssues.push({
        exceptionId: it.exceptionId || ('FEX-' + it.tab + '-' + it.rowNumber),
        kind: it.kind || 'MISSING_OR_AMBIGUOUS_ID',
        tab: it.tab || 'DUE',
        rowNumber: it.rowNumber,
        dateDisp: it.dateDisp || '',
        branch: it.branch || '',
        collectedBy: it.collectedBy || '',
        typedEnrolId: it.typedEnrolId || '',
        suggestedEnrolId: it.suggestedEnrolId || '',
        candidates: it.candidates || [],
        studentName: it.studentName || '',
        mobileMasked: maskMobile_(it.mobile),
        course: it.course || '',
        amount: it.amount || 0,
        payMode: it.payMode || '',
        receiptNo: it.receiptNo || '',
        plainReason: it.plainReason || 'Student ID verification needed to sync this fee entry.',
        rightWay: it.rightWay || 'Enter or select the verified Student ID below and click Link ID & Sync Now.',
        corrSuggestedField: it.corrSuggestedField || '',
        corrSuggestedNote: it.corrSuggestedNote || ''
      });
    }

    // Also include Returned / Needs-Clarification or Pending Correction items relevant to this user
    var corrItems = [];
    try {
      var hubSS = openSsSafe_('PORTAL_HUB', FMS_CFG.PORTAL_HUB_ID_FALLBACK);
      var cSh = hubSS ? hubSS.getSheetByName('Portal_Correction_Queue') : null;
      if (cSh && cSh.getLastRow() >= 2) {
        var lrC = cSh.getLastRow();
        var stC = Math.max(2, lrC - 80);
        var cVals = cSh.getRange(stC, 1, lrC - stC + 1, 20).getDisplayValues();
        var isPriv = isPrivUserV269_(user);
        var myEmail = cleanStr_(user.email).toLowerCase();
        for (var c = cVals.length - 1; c >= 0; c--) {
          var cr = cVals[c];
          var stUp = cleanStr_(cr[16] || cr[18]).toUpperCase();
          var reqByA = cleanStr_(cr[2]).toLowerCase();
          var reqByB = cleanStr_(cr[3]).toLowerCase();
          var cBranch = cleanStr_(cr[4]);
          var isMine = myEmail && (reqByA === myEmail || reqByB === myEmail);
          if ((stUp === 'REJECTED' || stUp === 'RETURNED') && isMine) {
            corrItems.push({
              reqId: cleanStr_(cr[0]),
              enrolId: cleanStr_(cr[5]),
              studentName: cleanStr_(cr[6]),
              branch: cBranch,
              fieldLabel: cleanStr_(cr[11]),
              status: stUp,
              plainReason: 'Your correction request for ' + cleanStr_(cr[6]) + ' (' + cleanStr_(cr[11]) + ') was returned: ' + (cleanStr_(cr[19] || cr[9]) || 'Supporting proof or exact details needed.'),
              rightWay: 'Click "Re-Open in Correction Form" to attach clear proof and resubmit.'
            });
          } else if (stUp === 'PENDING' && isPriv && corrItems.length < 12) {
            corrItems.push({
              reqId: cleanStr_(cr[0]),
              enrolId: cleanStr_(cr[5]),
              studentName: cleanStr_(cr[6]),
              branch: cBranch,
              fieldLabel: cleanStr_(cr[11]),
              status: 'PENDING_REVIEW',
              plainReason: 'Pending correction approval: ' + cleanStr_(cr[6]) + ' (' + cleanStr_(cr[5]) + ') — ' + cleanStr_(cr[11]),
              rightWay: 'Review and approve/return inside the Corrections Desk.'
            });
          }
        }
      }
    } catch (eCr) {}

    // Also include open Loan Bank-Charges Action Items assigned to Shamshad Alam (visible to Shamshad, Accounts & Admins)
    try {
      var myEmLow = cleanStr_(user.email).toLowerCase();
      var isShamshadOrPriv = (myEmLow === FMS_CFG.SHAMSHAD_EMAIL) || isPrivUserV269_(user);
      if (isShamshadOrPriv) {
        var hubForTsk = openSsSafe_('PORTAL_HUB', FMS_CFG.PORTAL_HUB_ID_FALLBACK);
        var tskSh = hubForTsk ? hubForTsk.getSheetByName('Action_Tasks') : null;
        if (tskSh && tskSh.getLastRow() >= 2) {
          var lrT = tskSh.getLastRow();
          var stT = Math.max(2, lrT - 120);
          var tVals = tskSh.getRange(stT, 1, lrT - stT + 1, 13).getDisplayValues();
          for (var ti = tVals.length - 1; ti >= 0; ti--) {
            var tr = tVals[ti];
            var tid = cleanStr_(tr[0]);
            var tst = cleanStr_(tr[8]).toUpperCase();
            if (tid.indexOf('TSK-LBC-') !== 0) continue;
            if (tst === 'DONE' || tst === 'COMPLETED' || tst === 'CLOSED') continue;
            corrItems.push({
              reqId: tid,
              enrolId: tid,
              studentName: cleanStr_(tr[3]),
              branch: 'Loan Bank Charges (Shamshad)',
              fieldLabel: 'Loan Action Item',
              status: 'SHAMSHAD_LOAN_ACTION',
              actionTarget: 'TASKS_HUB',
              plainReason: cleanStr_(tr[11]) || cleanStr_(tr[3]),
              rightWay: 'Verify in Cost Analysis -> Bank_Charges_Log_&_Shamshad (or Accounts Loan Recon) and mark Done in Tasks Hub.'
            });
            if (corrItems.length >= 25) break;
          }
        }
      }
    } catch (eLbcT) {}

    // Recent automatic syncs & manual-sheet-edit reconciliations
    var recentAuto = [];
    try {
      var rawAud = cache.get(FMS_CFG.AUDIT_CACHE_KEY);
      if (rawAud) {
        var parsedAud = JSON.parse(rawAud) || [];
        for (var a = 0; a < parsedAud.length; a++) {
          if (userCanSeeBranchOrItem_(user, parsedAud[a].branch, '', '')) {
            recentAuto.push(parsedAud[a]);
            if (recentAuto.length >= 12) break;
          }
        }
      }
    } catch (eAu) {}

    return {
      ok: true,
      version: FMS_CFG.VERSION,
      checkedAtIst: fmtIstNow_('hh:mm a'),
      isPriv: isPrivUserV269_(user),
      totalAlerts: visibleIssues.length + corrItems.filter(function (x) { return x.status !== 'PENDING_REVIEW'; }).length,
      suspenseItems: visibleIssues,
      correctionAlerts: corrItems,
      recentAutoHandled: recentAuto
    };
  }

  function resolvePortalSuspenseItemImpl_(creds, payload) {
    var user = (typeof root.authenticateUser_ === 'function') ? root.authenticateUser_(creds) : { email: 'admin', role: 'ADMIN', canViewAllBranches: true, allowedBranches: [] };
    payload = payload || {};
    var action = cleanStr_(payload.action).toUpperCase();
    var rowNum = parseInt(payload.rowNumber, 10) || 0;
    var tab = cleanStr_(payload.tab || 'DUE').toUpperCase();
    if (tab !== 'DUE' || rowNum < 2) {
      throw new Error('Please select a valid suspense fee entry to resolve.');
    }

    var feeSS = openSsSafe_('FEES_FORM', FMS_CFG.FEES_FORM_ID_FALLBACK);
    var admSS = openSsSafe_('ADMISSIONS', FMS_CFG.ADMISSIONS_ID_FALLBACK);
    var hubSS = openSsSafe_('PORTAL_HUB', FMS_CFG.PORTAL_HUB_ID_FALLBACK);
    var dueTabName = (root.PORTAL_CONFIG && root.PORTAL_CONFIG.DUE_FORM_TAB) ? root.PORTAL_CONFIG.DUE_FORM_TAB : 'DUE';
    var dSh = feeSS.getSheetByName(dueTabName);
    if (!dSh || rowNum > dSh.getLastRow()) {
      throw new Error('That fee row was no longer found on the sheet — refreshing your list now.');
    }

    var r = dSh.getRange(rowNum, 1, 1, Math.min(31, dSh.getMaxColumns())).getDisplayValues()[0];
    var branch = cleanStr_(r[4]);
    var collectedBy = cleanStr_(r[2]);
    var submitterEmail = r.length >= 23 ? cleanStr_(r[22]) : '';
    if (!userCanSeeBranchOrItem_(user, branch, submitterEmail, collectedBy)) {
      throw new Error('You can only resolve suspense items belonging to your assigned branch.');
    }

    var stuName = cleanStr_(r[3]);
    var amt = parseNum_(r[13]);
    var syncTxt = r.length >= 31 ? cleanStr_(r[30]) : '';
    if (syncTxt.toUpperCase().indexOf('SYNCED') === 0) {
      runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 150, newTailCount: 40, maxFixes: 15, waitMs: 8000 });
      return { ok: true, message: stuName + ' (Row #' + rowNum + ') was already synced! List refreshed.' };
    }

    if (action === 'MARK_DUPLICATE_VOID') {
      var note = cleanStr_((cleanStr_(r[16]) ? cleanStr_(r[16]) + ' | ' : '') + '[VOID Confirmed Duplicate by ' + (user.name || user.email) + ' Rs.' + amt + ']');
      setCellSafe_(dSh, rowNum, 17, note);
      setCellSafe_(dSh, rowNum, 14, 0);
      dSh.getRange(rowNum, 13).setFontLine('line-through');
      dSh.getRange(rowNum, 1, 1, 11).setBackground('#FFF3E0').setFontColor('#7C2D12').setFontWeight('normal');
      dSh.getRange(rowNum, 13, 1, 15).setBackground('#FFF3E0').setFontColor('#7C2D12').setFontWeight('normal');
      setCellSafe_(dSh, rowNum, 31, 'VOID - Confirmed Duplicate');
      appendManualSyncAuditEntries_(hubSS, [{
        ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'), actionType: 'USER_VOIDED_DUPLICATE', tab: 'DUE', rowNumber: rowNum,
        enrolId: normEnrolId_(r[6]), studentName: stuName, branch: branch,
        summary: 'Marked duplicate entry Row #' + rowNum + ' (Rs.' + amt + ') as Void by ' + (user.name || user.email) + '.',
        before: 'Rs.' + amt, after: 'Void (Rs.0)'
      }]);
      var afterVoid = runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 180, newTailCount: 40, maxFixes: 15, waitMs: 8000 });
      return {
        ok: true,
        message: 'Marked duplicate entry for ' + stuName + ' (Rs.' + amt + ') as Void so branch totals will not double-count.',
        openCount: afterVoid.openExceptionsCount
      };
    }

    // LINK_ID_AND_SYNC or CONFIRM_SEPARATE_PAYMENT
    var targetId = normEnrolId_(payload.enrolId || r[6]);
    if (!isValidEnrolId_(targetId)) {
      throw new Error('Please enter a valid 9-digit Student ID in format 26XX-XXXXX (for example, 2608-21646).');
    }
    var loc = findStudentInAdmissionsDirect_(admSS, targetId);
    if (!loc || !loc.sh) {
      throw new Error('Student ID "' + targetId + '" was not found in Student Registry. Double-check the digits or search the student in Student Sheet first.');
    }

    var isoDt = toIsoDateSafe_(r[1] || r[0]) || fmtIstNow_('yyyy-MM-dd');
    var fNextDt = cleanStr_(r[18]);
    var deltaRes = applyAdmissionsAndStudentDeltaSafe_(admSS, targetId, amt, {
      nextInstAmt: parseNum_(r[17]),
      nextInstDateFmt: fNextDt
    });
    if (!deltaRes.ok) {
      throw new Error(deltaRes.reason + ' Use "File Pre-Filled Correction" on the card if Total Course Fees needs to be updated first.');
    }

    var rcptNo = r.length >= 26 ? cleanStr_(r[25]) : '';
    var txnRef = r.length >= 24 ? cleanStr_(r[23]) : '';
    var payMode = cleanStr_(r[12]) || 'Cash';
    var uid = makeSyncUid_('D', isoDt, targetId, rcptNo, rowNum);

    dSh.getRange(rowNum, 7).setNumberFormat('@');
    setCellSafe_(dSh, rowNum, 7, targetId);
    dSh.getRange(rowNum, 1, 1, 11).setBackground(null).setFontColor('#000000').setFontLine('none').setFontWeight('normal');
    dSh.getRange(rowNum, 13, 1, 15).setBackground(null).setFontColor('#000000').setFontLine('none').setFontWeight('normal');
    dSh.getRange(rowNum, 13).setFontLine('line-through');
    stampPureSyncedWithInvisibleUid_(dSh, rowNum, 31, uid);

    var snapCtx = loadCommittedSnapshotMap_(hubSS);
    snapCtx.byUid[uid] = {
      uid: uid, tab: 'DUE', lastRow: rowNum, enrolId: targetId, studentName: stuName,
      branch: branch, collectedBy: collectedBy, isoDate: isoDt, amount: amt,
      totalFees: deltaRes.newTotal, course: cleanStr_(r[7]), payMode: payMode,
      receiptNo: rcptNo, txn: txnRef, status: 'ACTIVE', updatedIst: fmtIstNow_('yyyy-MM-dd HH:mm:ss')
    };
    snapCtx.dirty = true;
    flushCommittedSnapshotMap_(snapCtx);

    syncOrUpdateReceiptAndUtrLedgers_({
      action: 'SYNC_NEW', tab: 'DUE', rawEnrolId: cleanStr_(r[6]), enrolId: targetId,
      studentName: stuName, mobile: normMobile10_(r[5]), branch: branch, course: cleanStr_(r[7]),
      feeType: cleanStr_(r[8]) || 'Due Fees', payDateFmt: cleanStr_(r[1] || r[0]),
      dateCompact: isoDt.replace(/-/g, ''), totalFees: deltaRes.newTotal, amount: amt,
      newTotalRecd: deltaRes.newRecd, newBalance: deltaRes.newBalance, receiptNo: rcptNo,
      payMode: payMode, txn: txnRef, collectedBy: collectedBy, dueRowNum: rowNum
    });

    appendManualSyncAuditEntries_(hubSS, [{
      ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'), actionType: 'USER_RESOLVED_SUSPENSE', tab: 'DUE', rowNumber: rowNum,
      enrolId: targetId, studentName: stuName, branch: branch,
      summary: 'Linked ' + targetId + ' & synced Rs.' + amt + ' for ' + stuName + ' (by ' + (user.name || user.email) + ') — New Balance: Rs.' + deltaRes.newBalance + '.',
      before: 'Suspense Rs.' + amt, after: 'Synced (Bal Rs.' + deltaRes.newBalance + ')'
    }]);

    invalidateAllFeeAndStudentCaches_();
    var afterSync = runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 160, newTailCount: 40, maxFixes: 15, waitMs: 8000 });

    return {
      ok: true,
      enrolId: targetId,
      newBalance: deltaRes.newBalance,
      openCount: afterSync.openExceptionsCount,
      message: 'Synced Rs.' + amt + ' to ' + stuName + ' (' + targetId + ')! Updated Admissions & Student Sheet — Remaining Balance: Rs.' + deltaRes.newBalance + '.'
    };
  }

  /* -------------------- Admin & Manual Runners -------------------- */

  /* ==================== COST ANALYSIS -> BANK CHARGES RECONCILER (v27.1.0) ====================
   * STRICT CMD RULES:
   *   1. ZERO writes to "2026 Fees Received Form (Responses)" (DUE & NEW are 100% read-only to check ByLoan).
   *   2. ZERO changes to Received Fees (Col Q = Col 17 in Admissions-2026 is NEVER modified or rewritten).
   *   3. Updates Admissions-2026 ONLY where live Balance > 0 AND fee was received as ByLoan:
   *      - Deducts ONLY min(Balance Fees, Bank Charges) from Total Fees (Col N = Col 14), saving Original Total Fees in Col BH (Col 60).
   *      - If Balance reaches 0, completely removes values (clearContent) in the 4 columns beyond Received Fees (Cols R:U = Cols 18..21).
   *   4. Logs whatever is done in BOTH sheets (Cost Analysis + Admissions-2026) and logs whatever could not be done
   *      as Action Items for Shamshad Alam (sham9549813971@gmail.com) in Cost Analysis, Admissions-2026, and Portal Action_Tasks.
   * ============================================================================================== */

  function isLoanModeText_(txt) {
    var s = cleanStr_(txt).toLowerCase().replace(/[^a-z0-9]/g, '');
    return s.indexOf('loan') !== -1 || s.indexOf('bajaj') !== -1 || s.indexOf('finz') !== -1 || s.indexOf('gyandhan') !== -1 || s.indexOf('varthana') !== -1 || s.indexOf('nbfc') !== -1;
  }

  function shareNameToken_(nameA, nameB) {
    var aParts = cleanStr_(nameA).toLowerCase().split(/[\/\s,().\-]+/).filter(function (t) { return t.length >= 3; });
    var bLow = cleanStr_(nameB).toLowerCase();
    if (!aParts.length || !bLow) return false;
    for (var i = 0; i < aParts.length; i++) {
      if (bLow.indexOf(aParts[i]) !== -1) return true;
    }
    return false;
  }

  function writeCostAnalysisAuditAndShamshadTab_(caSS, summary, shamshadItems, doneAndZeroLogs) {
    if (!caSS) return;
    var sh = caSS.getSheetByName(FMS_CFG.CA_LOG_SHAMSHAD_TAB);
    if (!sh) sh = caSS.insertSheet(FMS_CFG.CA_LOG_SHAMSHAD_TAB);

    var prevLr = sh.getLastRow();
    var prevLc = sh.getLastColumn();
    if (prevLr >= 1 && prevLc >= 1) {
      sh.getRange(1, 1, prevLr, Math.max(15, prevLc)).clearContent().setBackground(null).setFontColor('#0f172a').setFontWeight('normal');
    }

    var cols = 15;
    if (sh.getMaxColumns() < cols) {
      sh.insertColumnsAfter(sh.getMaxColumns(), cols - sh.getMaxColumns());
    }

    var banner = [
      ['COST ANALYSIS — BYLOAN BANK CHARGES RECONCILIATION LOG & SHAMSHAD ACTION ITEMS (' + summary.ranAtIst + ')', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['Rule: Fees Received Form NOT touched | Received Fees (Col Q) UNCHANGED | Deducted min(Balance, Bank Charges) from Total Fee | Cleared Cols R:U on Zero Balance | Done Now: ' + summary.doneNowCount + ' (Rs.' + summary.totalFeeReducedRs + ') | Already 0 Bal: ' + summary.alreadyDoneCount + ' | Shamshad Actions: ' + shamshadItems.length, '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['SECTION 1 — ACTION ITEMS FOR SHAMSHAD ALAM (' + FMS_CFG.SHAMSHAD_EMAIL + ') — ITEMS NOT DONE OR NEEDING LOAN CHECK (' + shamshadItems.length + ')', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['Task_ID', 'Bank_Charges_SNo', 'Form_Date', 'Student_Name', 'Branch', 'Mobile_Masked', 'Enrolment_ID', 'Admission_Sheet_Row', 'ByLoan_Form_Ref', 'Partner', 'Bank_Charges_Rs', 'Current_Balance_Rs', 'Deducted_Now_Rs', 'Why_Not_Done_Or_Flag', 'Action_Required_By_Shamshad']
    ];

    var sec1Rows = shamshadItems.length ? shamshadItems.map(function (x) {
      return [
        x.taskId, x.sno, x.dateStr, x.name, x.branch, x.mobileMasked, x.enrolId,
        x.admRef, x.formRef, x.partner, x.bankChargesRs, x.balanceAfterRs,
        x.deductedRs, x.reason, x.actionNeeded
      ];
    }) : [['NONE', '—', '—', 'Zero pending action items for Shamshad', '—', '—', '—', '—', '—', '—', 0, 0, 0, 'All rows cleanly reconciled', 'No action required']];

    var sec2HdrStart = banner.length + sec1Rows.length + 2;
    var sec2Banner = [
      ['', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['SECTION 2 — LOG OF COMPLETED ADJUSTMENTS & ALREADY-ZERO BYLOAN ACCOUNTS (' + doneAndZeroLogs.length + ')', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],
      ['Logged_At_IST', 'Status', 'Bank_Charges_SNo', 'Student_Name', 'Branch', 'Enrolment_ID', 'Admission_Sheet_Row', 'ByLoan_Form_Ref', 'Old_Total_Fee_Rs', 'Bank_Charges_Rs', 'Balance_Before_Rs', 'Deducted_From_Total_Fee_Rs', 'New_Total_Fee_Rs', 'Received_Fee_Unchanged_Rs', 'Balance_After_&_R_U_Status']
    ];

    var allOut = banner.concat(sec1Rows).concat(sec2Banner).concat(doneAndZeroLogs);
    if (sh.getMaxRows() < allOut.length + 5) {
      sh.insertRowsAfter(sh.getMaxRows(), (allOut.length + 5) - sh.getMaxRows());
    }
    sh.getRange(1, 1, allOut.length, cols).setValues(allOut);

    sh.getRange(1, 1, 1, cols).setBackground('#0f172a').setFontColor('#ffffff').setFontWeight('bold');
    sh.getRange(2, 1, 1, cols).setBackground('#eff6ff').setFontColor('#1e3a8a').setFontWeight('bold');
    sh.getRange(4, 1, 1, cols).setBackground('#7c2d12').setFontColor('#ffffff').setFontWeight('bold');
    sh.getRange(5, 1, 1, cols).setBackground('#ffedd5').setFontColor('#7c2d12').setFontWeight('bold');
    sh.getRange(sec2HdrStart, 1, 1, cols).setBackground('#14532d').setFontColor('#ffffff').setFontWeight('bold');
    sh.getRange(sec2HdrStart + 1, 1, 1, cols).setBackground('#dcfce7').setFontColor('#14532d').setFontWeight('bold');
    try { sh.setFrozenRows(5); } catch (eFr) {}
  }

  function upsertAdmissionsLoanBankChargesLogs_(admSS, admLogEntries, stdAdmAuditRows) {
    if (!admSS) return;

    // 1. Upsert dedicated Loan_Bank_Charges_Log tab in Admissions-2026 (records BOTH Done adjustments & Shamshad Action Items)
    if (admLogEntries && admLogEntries.length) {
      var lSh = admSS.getSheetByName(FMS_CFG.ADM_LOAN_LOG_TAB);
      var headers = [
        'Key_ID', 'Logged_At_IST', 'Log_Category', 'Bank_Charges_SNo', 'Enrolment_ID', 'Student_Name',
        'Branch', 'Admission_Sheet_Row', 'ByLoan_Form_Ref', 'Partner', 'Old_Total_Fee_Rs',
        'Bank_Charges_Rs', 'Balance_Before_Rs', 'Deducted_Lower_Amt_Rs', 'New_Total_Fee_Rs',
        'Received_Fee_Unchanged_Rs', 'Balance_After_Rs', 'Cols_R_To_U_Cleared', 'Assigned_Owner', 'Audit_Detail_Or_Action'
      ];
      if (!lSh) {
        lSh = admSS.insertSheet(FMS_CFG.ADM_LOAN_LOG_TAB);
      }
      if (lSh.getMaxColumns() < headers.length) {
        lSh.insertColumnsAfter(lSh.getMaxColumns(), headers.length - lSh.getMaxColumns());
      }
      if (lSh.getLastRow() < 1 || cleanStr_(lSh.getRange(1, 1).getDisplayValue()) !== 'Key_ID') {
        lSh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold').setBackground('#0b1f44').setFontColor('#ffffff');
        try { lSh.setFrozenRows(1); } catch (eFz) {}
      }

      var existingRowByKey = {};
      if (lSh.getLastRow() >= 2) {
        var exKeys = lSh.getRange(2, 1, lSh.getLastRow() - 1, 1).getDisplayValues();
        for (var i = 0; i < exKeys.length; i++) {
          var k = cleanStr_(exKeys[i][0]);
          if (k) existingRowByKey[k] = 2 + i;
        }
      }

      var toAppend = [];
      for (var j = 0; j < admLogEntries.length; j++) {
        var rowArr = admLogEntries[j];
        var key = cleanStr_(rowArr[0]);
        var exRn = existingRowByKey[key];
        if (exRn) {
          lSh.getRange(exRn, 1, 1, headers.length).setValues([rowArr]);
        } else {
          toAppend.push(rowArr);
        }
      }
      if (toAppend.length > 0) {
        var startR = Math.max(2, lSh.getLastRow() + 1);
        if (lSh.getMaxRows() < startR + toAppend.length + 2) {
          lSh.insertRowsAfter(lSh.getMaxRows(), (startR + toAppend.length + 2) - lSh.getMaxRows());
        }
        lSh.getRange(startR, 1, toAppend.length, headers.length).setValues(toAppend);
      }
    }

    // 2. Append completed fee reductions to standard Admissions-2026 -> _Log tab
    if (stdAdmAuditRows && stdAdmAuditRows.length) {
      try {
        var stdLogSh = admSS.getSheetByName('_Log');
        if (stdLogSh) {
          var stL = Math.max(2, stdLogSh.getLastRow() + 1);
          if (stdLogSh.getMaxRows() < stL + stdAdmAuditRows.length + 2) {
            stdLogSh.insertRowsAfter(stdLogSh.getMaxRows(), (stL + stdAdmAuditRows.length + 2) - stdLogSh.getMaxRows());
          }
          stdLogSh.getRange(stL, 1, stdAdmAuditRows.length, 9).setValues(stdAdmAuditRows);
        }
      } catch (eStdL) {}
    }
  }

  function upsertShamshadActionTasksInPortalHub_(hubSS, shamshadItems) {
    if (!hubSS || !shamshadItems || !shamshadItems.length) return 0;
    var createdOrUpdated = 0;
    try {
      var tSh = hubSS.getSheetByName('Action_Tasks');
      if (!tSh) return 0;
      var colsNeeded = 17;
      if (tSh.getMaxColumns() < colsNeeded) {
        tSh.insertColumnsAfter(tSh.getMaxColumns(), colsNeeded - tSh.getMaxColumns());
      }

      var rowByTaskId = {};
      var statusByTaskId = {};
      if (tSh.getLastRow() >= 2) {
        var tVals = tSh.getRange(2, 1, tSh.getLastRow() - 1, 10).getDisplayValues();
        for (var i = 0; i < tVals.length; i++) {
          var tid = cleanStr_(tVals[i][0]);
          if (tid) {
            rowByTaskId[tid] = 2 + i;
            statusByTaskId[tid] = cleanStr_(tVals[i][8]);
          }
        }
      }

      var todayIso = fmtIstNow_('yyyy-MM-dd');
      var nowIst = fmtIstNow_('yyyy-MM-dd HH:mm:ss');
      var caUrl = 'https://docs.google.com/spreadsheets/d/' + FMS_CFG.COST_ANALYSIS_ID_FALLBACK + '/edit';
      var toAppend = [];

      for (var s = 0; s < shamshadItems.length; s++) {
        var it = shamshadItems[s];
        var tidKey = it.taskId;
        var prevSt = cleanStr_(statusByTaskId[tidKey]).toUpperCase();
        var keepStatus = (prevSt === 'DONE' || prevSt === 'WORKING' || prevSt === 'FOLLOW-UP PENDING') ? statusByTaskId[tidKey] : 'To Do';
        var desc = '[Loan Bank Charges S.No. ' + it.sno + '] ' + it.name + (it.enrolId && it.enrolId !== 'Not Found' ? (' (' + it.enrolId + ')') : '') + ' — ' + it.shortTitle;
        var notes = it.branch + ' | Adm: ' + it.admRef + ' | Form: ' + it.formRef + ' | Bank Charges: Rs.' + Math.round(it.bankChargesRs) + ' | Bal Now: Rs.' + Math.round(it.balanceAfterRs) + ' | ' + it.reason + ' -> Action: ' + it.actionNeeded;
        var rowData = [
          tidKey,
          'PRJ-03',
          'Payment Audit & Hisab Settlement',
          desc,
          FMS_CFG.SHAMSHAD_NAME,
          FMS_CFG.SHAMSHAD_EMAIL,
          'Manish Mittal (CMD)',
          it.deductedRs === 0 ? 'High' : 'Normal',
          keepStatus,
          todayIso,
          nowIst,
          notes,
          caUrl,
          'Cost Analysis -> Bank_Charges_Log_&_Shamshad',
          'Accounts & Hisab',
          'CMD/Sub-Admin / Dept: Accounts & Hisab / Assigned: Shamshad Alam',
          '[' + fmtIstNow_('dd-MMM HH:mm') + '] Auto-logged from Cost Analysis!Bank Charges S.No. ' + it.sno
        ];
        if (rowByTaskId[tidKey]) {
          if (prevSt !== 'DONE') {
            tSh.getRange(rowByTaskId[tidKey], 1, 1, colsNeeded).setValues([rowData]);
            createdOrUpdated++;
          }
        } else {
          toAppend.push(rowData);
          createdOrUpdated++;
        }
      }

      if (toAppend.length > 0) {
        var stR = Math.max(2, tSh.getLastRow() + 1);
        if (tSh.getMaxRows() < stR + toAppend.length + 5) {
          tSh.insertRowsAfter(tSh.getMaxRows(), (stR + toAppend.length + 5) - tSh.getMaxRows());
        }
        tSh.getRange(stR, 1, toAppend.length, colsNeeded).setValues(toAppend);
      }
      try { CacheService.getScriptCache().remove('SMYK_TASKS_RAW_V130'); } catch (eRmT) {}
    } catch (eTsk) {}
    return createdOrUpdated;
  }

  function reconcileCostAnalysisBankChargesV271_(opts) {
    opts = opts || {};
    var onlyIfUnprocessedExist = Boolean(opts.onlyIfUnprocessedExist);
    var summary = {
      ok: true,
      version: FMS_CFG.VERSION,
      ranAtIst: fmtIstNow_('dd-MMM-yyyy hh:mm:ss a'),
      feesReceivedFormTouched: false,
      receivedFeesColChangedCount: 0,
      totalRows: 0,
      doneNowCount: 0,
      alreadyDoneCount: 0,
      zeroedAndCleared4ColsCount: 0,
      shamshadActionCount: 0,
      shamshadPortalTasksSynced: 0,
      totalFeeReducedRs: 0,
      doneNowItems: [],
      shamshadActionItems: []
    };

    var caSS = null;
    try {
      caSS = SpreadsheetApp.openById(FMS_CFG.COST_ANALYSIS_ID_FALLBACK);
    } catch (eOpenCa) {
      summary.ok = false;
      summary.error = 'Cannot open Cost Analysis workbook: ' + (eOpenCa && eOpenCa.message ? eOpenCa.message : String(eOpenCa));
      return summary;
    }
    var bcSh = caSS ? caSS.getSheetByName('Bank Charges') : null;
    if (!bcSh || bcSh.getLastRow() < 3) return summary;

    var lrBc = bcSh.getLastRow();
    if (bcSh.getMaxColumns() < 17) {
      bcSh.insertColumnsAfter(bcSh.getMaxColumns(), 17 - bcSh.getMaxColumns());
    }
    var bcDisp = bcSh.getRange(2, 1, lrBc - 1, 17).getDisplayValues();

    var hasUnprocessed = false;
    for (var q = 1; q < bcDisp.length; q++) {
      var qRow = bcDisp[q];
      var hasCore = Boolean(cleanStr_(qRow[2]) || cleanStr_(qRow[4]) || cleanStr_(qRow[5]));
      if (!hasCore) continue;
      var curActSt = cleanStr_(qRow[13]);
      if (!curActSt) { hasUnprocessed = true; break; }
    }
    if (onlyIfUnprocessedExist && !hasUnprocessed) {
      summary.skippedAllProcessed = true;
      return summary;
    }

    // READ-ONLY open of 2026 Fees Received Form (Responses) — strictly ZERO writes to feeSS!
    var feeSS = openSsSafe_('FEES_FORM', FMS_CFG.FEES_FORM_ID_FALLBACK);
    var admSS = openSsSafe_('ADMISSIONS', FMS_CFG.ADMISSIONS_ID_FALLBACK);
    var stuSS = openSsSafe_('STUDENT', FMS_CFG.STUDENT_SHEET_ID_FALLBACK);
    var hubSS = openSsSafe_('PORTAL_HUB', FMS_CFG.PORTAL_HUB_ID_FALLBACK);

    // 1. Read DUE & NEW rows (100% read-only) to verify ByLoan mode
    var dueByRow = {};
    var loanRowsByEnrolId = {};
    var loanRowsByMobile = {};
    var dueTabName = (root.PORTAL_CONFIG && root.PORTAL_CONFIG.DUE_FORM_TAB) ? root.PORTAL_CONFIG.DUE_FORM_TAB : 'DUE';
    var dSh = feeSS ? feeSS.getSheetByName(dueTabName) : null;
    if (dSh && dSh.getLastRow() >= 2) {
      var lrD = dSh.getLastRow();
      var srD = lrD < 9500 ? 2 : Math.max(2, Math.min(9500, lrD));
      var valsD = dSh.getRange(srD, 1, lrD - srD + 1, Math.min(31, dSh.getMaxColumns())).getDisplayValues();
      for (var di = 0; di < valsD.length; di++) {
        var dr = valsD[di];
        var dRn = srD + di;
        var dEid = normEnrolId_(dr[6]);
        var dMob = normMobile10_(dr[5]);
        var dMode = cleanStr_(dr[12]);
        var dSync = dr.length >= 31 ? cleanStr_(dr[30]) : '';
        var dRem = cleanStr_(dr[16]);
        var isVoidDup = /void|duplicate/i.test(dSync) || /\[void/i.test(dRem);
        var isLoan = isLoanModeText_(dMode) || isLoanModeText_(dr[8]) || isLoanModeText_(dRem);
        var dObj = {
          source: 'DUE', rowNumber: dRn, dateStr: cleanStr_(dr[1] || dr[0]),
          studentName: cleanStr_(dr[3]), branch: cleanStr_(dr[4]), mobile: dMob,
          enrolId: dEid, course: cleanStr_(dr[7]), payMode: dMode,
          amount: parseNum_(dr[13]), syncStatus: dSync, isVoidDup: isVoidDup, isLoan: isLoan
        };
        dueByRow[dRn] = dObj;
        if (isLoan && !isVoidDup) {
          if (isValidEnrolId_(dEid)) {
            if (!loanRowsByEnrolId[dEid]) loanRowsByEnrolId[dEid] = [];
            loanRowsByEnrolId[dEid].push(dObj);
          }
          if (dMob.length === 10) {
            if (!loanRowsByMobile[dMob]) loanRowsByMobile[dMob] = [];
            loanRowsByMobile[dMob].push(dObj);
          }
        }
      }
    }

    var newTabName = (root.PORTAL_CONFIG && root.PORTAL_CONFIG.NEW_FORM_TAB) ? root.PORTAL_CONFIG.NEW_FORM_TAB : 'NEW';
    var nSh = feeSS ? feeSS.getSheetByName(newTabName) : null;
    if (nSh && nSh.getLastRow() >= 2) {
      var lrN = nSh.getLastRow();
      var srN = Math.max(2, lrN - 9000);
      var valsN = nSh.getRange(srN, 1, lrN - srN + 1, Math.min(62, nSh.getMaxColumns())).getDisplayValues();
      for (var ni = 0; ni < valsN.length; ni++) {
        var nr = valsN[ni];
        var nRn = srN + ni;
        var nMode = cleanStr_(nr[19]);
        if (!isLoanModeText_(nMode)) continue;
        var nEid = normEnrolId_(nr[16]);
        var nMob = normMobile10_(nr[10]);
        var nSync = nr.length >= 62 ? cleanStr_(nr[61]) : '';
        if (/void|duplicate/i.test(nSync)) continue;
        var nObj = {
          source: 'NEW', rowNumber: nRn, dateStr: cleanStr_(nr[6] || nr[0]),
          studentName: cleanStr_(nr[2]), branch: cleanStr_(nr[7]), mobile: nMob,
          enrolId: nEid, course: cleanStr_(nr[12]), payMode: nMode,
          amount: parseNum_(nr[18]), syncStatus: nSync, isVoidDup: false, isLoan: true
        };
        if (isValidEnrolId_(nEid)) {
          if (!loanRowsByEnrolId[nEid]) loanRowsByEnrolId[nEid] = [];
          loanRowsByEnrolId[nEid].push(nObj);
        }
        if (nMob.length === 10) {
          if (!loanRowsByMobile[nMob]) loanRowsByMobile[nMob] = [];
          loanRowsByMobile[nMob].push(nObj);
        }
      }
    }

    var bqSh = hubSS ? hubSS.getSheetByName('ByLoan_Verification_Queue') : null;
    var bqRowByEnrolId = {};
    if (bqSh && bqSh.getLastRow() >= 11) {
      var bqVals = bqSh.getRange(11, 1, bqSh.getLastRow() - 10, Math.min(27, bqSh.getMaxColumns())).getDisplayValues();
      for (var bi = 0; bi < bqVals.length; bi++) {
        var beid = normEnrolId_(bqVals[bi][3]);
        if (!isValidEnrolId_(beid)) continue;
        bqRowByEnrolId[beid] = { sheetRow: 11 + bi, vals: bqVals[bi] };
        if (!loanRowsByEnrolId[beid]) {
          loanRowsByEnrolId[beid] = [{
            source: 'BQ', rowNumber: 0, refStr: cleanStr_(bqVals[bi][9]) || 'ByLoan',
            enrolId: beid, amount: parseNum_(bqVals[bi][15]), payMode: 'ByLoan', isVoidDup: false, isLoan: true
          }];
        }
      }
    }

    // 2. Batch-load all 4 tabs of Admissions-2026
    var admTabs = (root.PORTAL_CONFIG && root.PORTAL_CONFIG.ADMISSIONS_TABS) ? root.PORTAL_CONFIG.ADMISSIONS_TABS : ['Samyak', 'Distance', 'English', 'RS-CIT'];
    var admById = {};
    var admByMob = {};
    var tabHasFormulaBC = {};
    for (var ti = 0; ti < admTabs.length; ti++) {
      var tNm = admTabs[ti];
      var aSh = admSS ? admSS.getSheetByName(tNm) : null;
      if (!aSh || aSh.getLastRow() < 3) continue;
      var lrA = aSh.getLastRow();
      var maxCA = Math.min(60, aSh.getMaxColumns());
      var aVals = aSh.getRange(3, 1, lrA - 2, maxCA).getDisplayValues();
      var fSample = aSh.getRange(3, 2, 1, 2).getFormulas()[0];
      tabHasFormulaBC[tNm] = { colB: Boolean(fSample[0]), colC: Boolean(fSample[1]) };
      for (var ai = 0; ai < aVals.length; ai++) {
        var ar = aVals[ai];
        var aRn = 3 + ai;
        var aEid = normEnrolId_(ar[14]);
        var m1 = normMobile10_(ar[8]);
        var m2 = normMobile10_(ar[7]);
        var totF = parseNum_(ar[13]);
        var recF = parseNum_(ar[16]);
        var origBh = ar.length >= 60 ? parseNum_(ar[59]) : 0;
        var recObj = {
          tabName: tNm, sh: aSh, rowNumber: aRn, ref: tNm + '!R' + aRn,
          enrolId: aEid, name: cleanStr_(ar[0]), branch: cleanStr_(ar[5]),
          mob1: m1, mob2: m2, course: cleanStr_(ar[10]), status: cleanStr_(ar[11]),
          totalFees: totF, totalRecd: recF, balance: Math.round((totF - recF) * 100) / 100,
          inst1Amt: ar.length > 17 ? parseNum_(ar[17]) : 0,
          inst1Date: ar.length > 18 ? cleanStr_(ar[18]) : '',
          origBh: origBh
        };
        if (isValidEnrolId_(aEid)) admById[aEid] = recObj;
        if (m1.length === 10) {
          if (!admByMob[m1]) admByMob[m1] = [];
          admByMob[m1].push(recObj);
        }
        if (m2.length === 10 && m2 !== m1) {
          if (!admByMob[m2]) admByMob[m2] = [];
          admByMob[m2].push(recObj);
        }
      }
    }

    // 3. Batch-load SAMYAK STUDENT SHEET (Students & Due mirror tabs)
    var stuSh = stuSS ? stuSS.getSheetByName('Students') : null;
    var stuRowById = {};
    var stuHasFrms = [false, false, false, false, false, false];
    if (stuSh && stuSh.getLastRow() >= 2) {
      var sIds = stuSh.getRange(2, 15, stuSh.getLastRow() - 1, 1).getDisplayValues();
      stuHasFrms = stuSh.getRange(2, 6, 1, 6).getFormulas()[0].map(Boolean);
      for (var si = 0; si < sIds.length; si++) {
        var seid = normEnrolId_(sIds[si][0]);
        if (seid) stuRowById[seid] = 2 + si;
      }
    }
    var dueMirSh = stuSS ? stuSS.getSheetByName('Due') : null;
    var dueMirRowById = {};
    var dueMirHasFrms = [false, false];
    var dueMirInstFrms = [false, false, false, false];
    if (dueMirSh && dueMirSh.getLastRow() >= 2) {
      var dmIds = dueMirSh.getRange(2, 1, dueMirSh.getLastRow() - 1, 1).getDisplayValues();
      dueMirHasFrms = dueMirSh.getRange(2, 4, 1, 2).getFormulas()[0].map(Boolean);
      dueMirInstFrms = dueMirSh.getRange(2, 8, 1, 4).getFormulas()[0].map(Boolean);
      for (var dmi = 0; dmi < dmIds.length; dmi++) {
        var dmeid = normEnrolId_(dmIds[dmi][0]);
        if (dmeid) dueMirRowById[dmeid] = 2 + dmi;
      }
    }

    var parsedBc = [];
    for (var idx = 1; idx < bcDisp.length; idx++) {
      var row = bcDisp[idx];
      var shRowNum = 2 + idx;
      var rawName = cleanStr_(row[2]);
      var rawNum = cleanStr_(row[4]);
      var rawRn = cleanStr_(row[5]);
      if (!rawName && !rawNum && !rawRn) {
        parsedBc.push({ empty: true, shRowNum: shRowNum, prevOut: row.slice(10, 17) });
        continue;
      }
      var mobs = (rawNum.replace(/\.0\b/g, '').match(/\d{10,12}/g) || []).map(function (d) { return d.slice(-10); });
      var eidHints = (rawRn.toUpperCase().match(/\b\d{4}-\d{5}\b/g) || []);
      var dueRowHints = eidHints.length ? [] : (rawRn.replace(/\.0\b/g, '').match(/\b\d{4,5}\b/g) || []).map(function (x) { return parseInt(x, 10); });
      parsedBc.push({
        empty: false,
        shRowNum: shRowNum,
        sno: cleanStr_(row[0]) || String(shRowNum - 2),
        dateStr: cleanStr_(row[1]),
        rawName: rawName,
        branch: cleanStr_(row[3]),
        mobs: mobs,
        rawRn: rawRn,
        eidHints: eidHints,
        dueRowHints: dueRowHints,
        loanTotal: parseNum_(row[6]),
        loanDisb: parseNum_(row[7]),
        bankCharges: parseNum_(row[8]),
        partner: cleanStr_(row[9]) || 'NBFC',
        prevStatus: cleanStr_(row[13]),
        prevReduced: parseNum_(row[14]),
        prevColsKQ: row.slice(10, 17)
      });
    }

    var outGridKQ = [];
    var caDoneAndZeroLogs = [];
    var shamshadItems = [];
    var admLogEntries = [];
    var stdAdmAuditRows = [];
    var nowIstFull = fmtIstNow_('yyyy-MM-dd HH:mm:ss');
    var todayFmt = fmtIstNow_('dd-MMM-yyyy');

    var snapCtx = hubSS ? loadCommittedSnapshotMap_(hubSS) : null;
    var snapByEnrol = {};
    if (snapCtx && snapCtx.byUid) {
      Object.keys(snapCtx.byUid).forEach(function (u) {
        var s = snapCtx.byUid[u];
        if (s && s.enrolId) {
          if (!snapByEnrol[s.enrolId]) snapByEnrol[s.enrolId] = [];
          snapByEnrol[s.enrolId].push(s);
        }
      });
    }

    function recordShamshadAction_(itemObj, enrolStr, admRefStr, formRefStr, balNow, deductedNow, shortTitle, reasonTxt, actionTxt) {
      var snoPad = ('000' + cleanStr_(itemObj.sno).replace(/\D/g, '')).slice(-3) || String(itemObj.shRowNum);
      var taskId = 'TSK-LBC-' + snoPad;
      var shEntry = {
        taskId: taskId,
        sno: itemObj.sno,
        dateStr: itemObj.dateStr,
        name: itemObj.rawName,
        branch: itemObj.branch,
        mobileMasked: maskMobile_(itemObj.mobs[0] || ''),
        enrolId: enrolStr || 'Not Found',
        admRef: admRefStr || 'Not Found',
        formRef: formRefStr || itemObj.rawRn || 'Unverified',
        partner: itemObj.partner,
        bankChargesRs: itemObj.bankCharges,
        balanceAfterRs: balNow,
        deductedRs: deductedNow,
        shortTitle: shortTitle,
        reason: reasonTxt,
        actionNeeded: actionTxt
      };
      shamshadItems.push(shEntry);
      admLogEntries.push([
        'SHAMSHAD-SNO-' + itemObj.sno,
        nowIstFull,
        'SHAMSHAD_ACTION',
        itemObj.sno,
        enrolStr || 'Not Found',
        itemObj.rawName,
        itemObj.branch,
        admRefStr || 'Not Found',
        formRefStr || itemObj.rawRn || '',
        itemObj.partner,
        0,
        itemObj.bankCharges,
        balNow + deductedNow,
        deductedNow,
        0,
        0,
        balNow,
        'NO',
        FMS_CFG.SHAMSHAD_NAME + ' (' + FMS_CFG.SHAMSHAD_EMAIL + ')',
        reasonTxt + ' | Action: ' + actionTxt
      ]);
      return shEntry;
    }

    for (var p = 0; p < parsedBc.length; p++) {
      var item = parsedBc[p];
      if (item.empty) {
        var pad = item.prevOut || [];
        while (pad.length < 7) pad.push('');
        outGridKQ.push(pad.slice(0, 7));
        continue;
      }
      summary.totalRows++;

      // Idempotency guard if already processed by an earlier run
      if (item.prevStatus === 'Done Now' || item.prevStatus.indexOf('Already Done') === 0) {
        var prevIds = (cleanStr_(item.prevColsKQ[0]).toUpperCase().match(/\b\d{4}-\d{5}\b/g) || []);
        var liveBalSum = 0;
        var liveRecSum = 0;
        var liveTotSum = 0;
        for (var pi = 0; pi < prevIds.length; pi++) {
          if (admById[prevIds[pi]]) {
            liveBalSum += Math.max(0, admById[prevIds[pi]].balance);
            liveRecSum += admById[prevIds[pi]].totalRecd;
            liveTotSum += admById[prevIds[pi]].totalFees;
          }
        }
        summary.alreadyDoneCount++;
        outGridKQ.push([
          item.prevColsKQ[0],
          item.prevColsKQ[1],
          item.prevColsKQ[2],
          'Already Done (Bal 0)',
          item.prevReduced || 0,
          Math.round(liveBalSum),
          item.prevColsKQ[6]
        ]);
        caDoneAndZeroLogs.push([
          nowIstFull, 'ALREADY_DONE', item.sno, item.rawName, item.branch,
          item.prevColsKQ[0], item.prevColsKQ[1], item.prevColsKQ[2],
          liveTotSum + (item.prevReduced || 0), item.bankCharges, liveBalSum,
          item.prevReduced || 0, liveTotSum, liveRecSum, 'Bal Rs.' + Math.round(liveBalSum)
        ]);
        continue;
      }

      // Match DUE row(s) with ±30 row-shift immunity
      var matchedDueObjs = [];
      var voidedSupersededDue = null;
      for (var dh = 0; dh < item.dueRowHints.length; dh++) {
        var hintRn = item.dueRowHints[dh];
        var candDue = dueByRow[hintRn];
        var matchesStudent = candDue && (
          (candDue.mobile && item.mobs.indexOf(candDue.mobile) !== -1) ||
          shareNameToken_(item.rawName, candDue.studentName)
        );
        if (!matchesStudent) {
          for (var delta = -30; delta <= 30; delta++) {
            if (delta === 0) continue;
            var near = dueByRow[hintRn + delta];
            if (near && ((near.mobile && item.mobs.indexOf(near.mobile) !== -1) || shareNameToken_(item.rawName, near.studentName)) && near.isLoan) {
              candDue = near;
              matchesStudent = true;
              break;
            }
          }
        }
        if (matchesStudent && candDue) {
          if (candDue.isVoidDup) voidedSupersededDue = candDue;
          else matchedDueObjs.push(candDue);
        }
      }

      // Detect duplicate / superseded Bank Charges row for the exact same student & loan
      var laterReplacementSno = '';
      for (var nxt = p + 1; nxt < parsedBc.length; nxt++) {
        var nxIt = parsedBc[nxt];
        if (nxIt.empty) continue;
        var sameMob = item.mobs.some(function (m) { return nxIt.mobs.indexOf(m) !== -1; });
        if (sameMob && shareNameToken_(item.rawName, nxIt.rawName) && Math.abs(nxIt.loanTotal - item.loanTotal) <= 1000) {
          var allMobAdm = [];
          item.mobs.forEach(function (m) {
            (admByMob[m] || []).forEach(function (ar) { if (allMobAdm.indexOf(ar) === -1) allMobAdm.push(ar); });
          });
          var sumGrossAll = allMobAdm.reduce(function (acc, x) { return acc + (x.origBh || x.totalFees); }, 0);
          if (sumGrossAll < (item.loanTotal + nxIt.loanTotal) * 0.85 || voidedSupersededDue) {
            laterReplacementSno = nxIt.sno || ('Row ' + nxIt.shRowNum);
            break;
          }
        }
      }

      // Collect candidate Admissions-2026 records
      var primaryAdmList = [];
      function addUniqueAdm_(aObj) {
        if (aObj && primaryAdmList.indexOf(aObj) === -1) primaryAdmList.push(aObj);
      }

      for (var eh = 0; eh < item.eidHints.length; eh++) {
        if (admById[item.eidHints[eh]]) addUniqueAdm_(admById[item.eidHints[eh]]);
      }
      for (var md = 0; md < matchedDueObjs.length; md++) {
        var deid = matchedDueObjs[md].enrolId;
        if (deid && admById[deid]) addUniqueAdm_(admById[deid]);
      }

      var allStudentLoanEntries = [];
      item.mobs.forEach(function (m) {
        (loanRowsByMobile[m] || []).forEach(function (lrObj) {
          if (shareNameToken_(item.rawName, lrObj.studentName) && allStudentLoanEntries.indexOf(lrObj) === -1) {
            allStudentLoanEntries.push(lrObj);
          }
        });
      });
      primaryAdmList.forEach(function (pa) {
        (loanRowsByEnrolId[pa.enrolId] || []).forEach(function (lrObj) {
          if (allStudentLoanEntries.indexOf(lrObj) === -1) allStudentLoanEntries.push(lrObj);
        });
      });

      for (var sl = 0; sl < allStudentLoanEntries.length; sl++) {
        var sibId = allStudentLoanEntries[sl].enrolId;
        if (sibId && admById[sibId] && shareNameToken_(item.rawName, admById[sibId].name)) {
          addUniqueAdm_(admById[sibId]);
        }
      }

      if (primaryAdmList.length === 0) {
        var fallbackByMob = [];
        item.mobs.forEach(function (m) {
          (admByMob[m] || []).forEach(function (cand) {
            if (shareNameToken_(item.rawName, cand.name) && fallbackByMob.indexOf(cand) === -1) {
              fallbackByMob.push(cand);
            }
          });
        });
        if (fallbackByMob.length === 1) {
          addUniqueAdm_(fallbackByMob[0]);
        } else if (fallbackByMob.length > 1) {
          var onlyLoanLinked = fallbackByMob.filter(function (c) { return Boolean(loanRowsByEnrolId[c.enrolId] || bqRowByEnrolId[c.enrolId]); });
          if (onlyLoanLinked.length >= 1) {
            onlyLoanLinked.forEach(addUniqueAdm_);
          } else {
            var allZeroFallback = fallbackByMob.every(function (c) { return c.balance <= 0; });
            if (allZeroFallback) {
              addUniqueAdm_(fallbackByMob[0]);
            } else {
              var ambigIds = fallbackByMob.map(function (c) { return c.enrolId; }).join(' / ');
              var ambigRefs = fallbackByMob.map(function (c) { return c.ref; }).join(', ');
              var ambigOpenSum = fallbackByMob.reduce(function (s0, c) { return s0 + Math.max(0, c.balance); }, 0);
              var ambigReason = 'Multiple open enrollments found (' + ambigIds + ') without a verified ByLoan entry in Fees Received Form.';
              var ambigAct = 'Shamshad: Confirm exact ByLoan course Enrolment ID in Bank Charges Col F.';
              recordShamshadAction_(item, ambigIds, ambigRefs, item.rawRn, ambigOpenSum, 0, 'Confirm Target ByLoan Course ID', ambigReason, ambigAct);
              outGridKQ.push([ambigIds, ambigRefs, item.rawRn || 'Unverified', 'Action Item - Shamshad', 0, Math.round(ambigOpenSum), ambigReason + ' -> ' + ambigAct]);
              continue;
            }
          }
        }
      }

      if (primaryAdmList.length === 0) {
        var nfReason = 'Student not found in Admissions-2026 by Enrolment ID or Mobile.';
        var nfAct = 'Shamshad: Verify student Enrolment ID & mobile and enter exact ID in Bank Charges Col F.';
        recordShamshadAction_(item, 'Not Found', 'Not Found', item.rawRn, 0, 0, 'Verify Missing Enrolment ID', nfReason, nfAct);
        outGridKQ.push(['Not Found', 'Not Found', item.rawRn || '', 'Action Item - Shamshad', 0, '', nfReason + ' -> ' + nfAct]);
        continue;
      }

      var joinedIds = primaryAdmList.map(function (a) { return a.enrolId; }).join(' / ');
      var joinedAdmRefs = primaryAdmList.map(function (a) { return a.ref; }).join(', ');
      var loanFormRefs = [];
      matchedDueObjs.forEach(function (d) {
        var rLbl = d.source + '!R' + d.rowNumber + (d.isLoan ? ' (ByLoan)' : (' (' + (d.payMode || 'Check Mode') + ')'));
        if (loanFormRefs.indexOf(rLbl) === -1) loanFormRefs.push(rLbl);
      });
      allStudentLoanEntries.forEach(function (d) {
        var rLbl2 = d.refStr ? (d.refStr + ' (ByLoan)') : (d.source + '!R' + d.rowNumber + ' (ByLoan)');
        if (loanFormRefs.indexOf(rLbl2) === -1) loanFormRefs.push(rLbl2);
      });
      var joinedFormRef = loanFormRefs.length ? loanFormRefs.join(', ') : (item.rawRn ? ('Row ' + item.rawRn) : 'Check Form');

      if (laterReplacementSno) {
        var dupBal = Math.round(Math.max(0, primaryAdmList[0].balance));
        var dupReason = 'Superseded / duplicate loan row — active disbursal is on S.No. ' + laterReplacementSno + ' (held at Rs.0 deduction to prevent double reduction).';
        var dupAct = 'Shamshad: Confirm superseded duplicate entry (S.No. ' + item.sno + ' vs S.No. ' + laterReplacementSno + ') and strike/remove duplicate row in Bank Charges.';
        var dupEntry = recordShamshadAction_(item, joinedIds, joinedAdmRefs, joinedFormRef, dupBal, 0, 'Verify Duplicate Loan Row (vs S.No. ' + laterReplacementSno + ')', dupReason, dupAct);
        dupEntry._refreshIds = primaryAdmList.map(function (a) { return a.enrolId; });
        dupEntry._gridIdx = outGridKQ.length;
        dupEntry._admLogIdx = admLogEntries.length - 1;
        outGridKQ.push([joinedIds, joinedAdmRefs, joinedFormRef, 'Action Item - Shamshad', 0, dupBal, dupReason + ' -> ' + dupAct]);
        continue;
      }

      var totalOpenBalBefore = 0;
      var totalRecdSum = 0;
      var totalFeeSum = 0;
      var anyNegativeBal = 0;
      var anyCancelled = false;
      for (var ca = 0; ca < primaryAdmList.length; ca++) {
        if (primaryAdmList[ca].balance > 0) totalOpenBalBefore += primaryAdmList[ca].balance;
        if (primaryAdmList[ca].balance < -1) anyNegativeBal += primaryAdmList[ca].balance;
        totalRecdSum += primaryAdmList[ca].totalRecd;
        totalFeeSum += primaryAdmList[ca].totalFees;
        if (/cancel|drop/i.test(primaryAdmList[ca].status)) anyCancelled = true;
      }

      // Case 1: Balance is ALREADY 0 in Admissions-2026 -> Do NOT modify Admissions-2026 or Received Fees!
      if (totalOpenBalBefore <= 0.5) {
        summary.alreadyDoneCount++;
        var zeroNote = 'Already at Rs.0 balance in Admissions-2026 (Received Fees Rs.' + Math.round(totalRecdSum) + ' unchanged; ' + item.partner + ' charges Rs.' + Math.round(item.bankCharges) + ' already settled).';
        if (anyNegativeBal < -1) {
          var negAct = 'Shamshad: Check receipts — Received Fees exceeds Total Fee by Rs.' + Math.round(Math.abs(anyNegativeBal)) + '.';
          recordShamshadAction_(item, joinedIds, joinedAdmRefs, joinedFormRef, 0, 0, 'Check Excess Received Fee vs Total Fee', zeroNote, negAct);
          zeroNote += ' [' + negAct + ']';
        }
        outGridKQ.push([joinedIds, joinedAdmRefs, joinedFormRef, 'Already Done (Bal 0)', 0, 0, zeroNote]);
        caDoneAndZeroLogs.push([
          nowIstFull, 'ALREADY_ZERO_BAL', item.sno, item.rawName, item.branch,
          joinedIds, joinedAdmRefs, joinedFormRef,
          totalFeeSum, item.bankCharges, 0, 0, totalFeeSum, totalRecdSum, 'Already Rs.0 Balance (Untouched)'
        ]);
        continue;
      }

      // Case 2: Balance > 0 -> Must be verified ByLoan & active (non-cancelled)
      var hasVerifiedByLoan = (allStudentLoanEntries.length > 0) || matchedDueObjs.some(function (d) { return d.isLoan && !d.isVoidDup; });
      if (!hasVerifiedByLoan) {
        var modeSeen = matchedDueObjs.length ? (matchedDueObjs[0].payMode || 'Blank') : 'No ByLoan Form Found';
        var nlReason = 'Admissions balance is Rs.' + Math.round(totalOpenBalBefore) + ', but fee was NOT recorded as ByLoan in Fees Received Form (found: ' + modeSeen + ').';
        var nlAct = 'Shamshad: Verify NBFC disbursal & payment mode before any Total Fee deduction.';
        recordShamshadAction_(item, joinedIds, joinedAdmRefs, joinedFormRef, totalOpenBalBefore, 0, 'Payment Mode Not ByLoan (' + modeSeen + ')', nlReason, nlAct);
        outGridKQ.push([joinedIds, joinedAdmRefs, joinedFormRef, 'Action Item - Shamshad', 0, Math.round(totalOpenBalBefore), nlReason + ' -> ' + nlAct]);
        continue;
      }

      if (anyCancelled) {
        var cancReason = 'Student status is Cancelled in Admissions-2026 with Rs.' + Math.round(totalOpenBalBefore) + ' balance — skipped automatic reduction.';
        var cancAct = 'Shamshad: Confirm whether loan is active or cancelled/refunded with NBFC.';
        recordShamshadAction_(item, joinedIds, joinedAdmRefs, joinedFormRef, totalOpenBalBefore, 0, 'Cancelled Student With Open Balance', cancReason, cancAct);
        outGridKQ.push([joinedIds, joinedAdmRefs, joinedFormRef, 'Action Item - Shamshad', 0, Math.round(totalOpenBalBefore), cancReason + ' -> ' + cancAct]);
        continue;
      }

      if (item.bankCharges <= 0) {
        var zcReason = 'Bank Charges is Rs.0 in Cost Analysis while student ByLoan balance is Rs.' + Math.round(totalOpenBalBefore) + '.';
        var zcAct = 'Shamshad: Enter confirmed Bank Charges in Col I of Cost Analysis!Bank Charges.';
        recordShamshadAction_(item, joinedIds, joinedAdmRefs, joinedFormRef, totalOpenBalBefore, 0, 'Missing Bank Charges Amount', zcReason, zcAct);
        outGridKQ.push([joinedIds, joinedAdmRefs, joinedFormRef, 'Action Item - Shamshad', 0, Math.round(totalOpenBalBefore), zcReason + ' -> ' + zcAct]);
        continue;
      }

      // Case 3: Verified ByLoan + Open Balance > 0 -> Deduct ONLY min(Balance, Bank Charges) from Total Fees (Col N), NEVER touch Received Fees (Col Q), and clear Cols R:U (18..21) if Balance hits 0!
      var remCharges = item.bankCharges;
      var totalReducedThisRow = 0;
      var totalBalAfterThisRow = 0;
      var perAdmNotes = [];

      for (var tIdx = 0; tIdx < primaryAdmList.length; tIdx++) {
        var adm = primaryAdmList[tIdx];
        if (adm.balance <= 0 || remCharges <= 0) {
          if (adm.balance > 0) totalBalAfterThisRow += adm.balance;
          continue;
        }
        if (tIdx > 0 && !loanRowsByEnrolId[adm.enrolId] && !bqRowByEnrolId[adm.enrolId] && item.eidHints.indexOf(adm.enrolId) === -1) {
          totalBalAfterThisRow += adm.balance;
          continue;
        }

        var balBefore = adm.balance;
        var redAmt = Math.min(balBefore, remCharges);
        redAmt = Math.round(redAmt * 100) / 100;
        if (redAmt <= 0) {
          totalBalAfterThisRow += adm.balance;
          continue;
        }

        var oldTot = adm.totalFees;
        var unchangedRecd = adm.totalRecd; // STRICTLY UNCHANGED!
        var newTot = Math.max(unchangedRecd, Math.round((oldTot - redAmt) * 100) / 100);
        var newBal = Math.max(0, Math.round((newTot - unchangedRecd) * 100) / 100);
        var isZeroNow = (newBal <= 0.01);
        if (isZeroNow) newBal = 0;
        var newPctStr = newTot > 0 ? (Math.round((unchangedRecd / newTot) * 100) + '%') : '100%';
        var pctDec = newTot > 0 ? Math.min(1, Math.max(0, unchangedRecd / newTot)) : 1;

        // 3A. Save Original Gross Total Fees in Col BH (Col 60) if not already stored
        if (adm.sh.getMaxColumns() >= 60 && adm.origBh < oldTot) {
          setCellSafe_(adm.sh, adm.rowNumber, 60, oldTot);
          adm.origBh = oldTot;
        }

        // 3B. Deduct min(Balance, Bank Charges) ONLY from Total Fees (Col N = Col 14). NEVER write to Col Q (Col 17 Received Fees)!
        setCellSafe_(adm.sh, adm.rowNumber, 14, newTot);
        var fInfo = tabHasFormulaBC[adm.tabName] || {};
        if (!fInfo.colB) setCellSafe_(adm.sh, adm.rowNumber, 2, newBal);
        if (!fInfo.colC) setCellSafe_(adm.sh, adm.rowNumber, 3, newPctStr);

        // 3C. If balance reaches 0, completely remove values in the 4 columns beyond Fees Received (Cols R, S, T, U = Cols 18..21)!
        if (isZeroNow) {
          adm.sh.getRange(adm.rowNumber, 18, 1, 4).clearContent();
          summary.zeroedAndCleared4ColsCount++;
        }

        adm.totalFees = newTot;
        adm.balance = newBal;

        // 3D. Sync SAMYAK STUDENT SHEET mirror (Students & Due tabs — clearing non-formula Cols 8..11 when zero balance)
        var sRow = stuRowById[adm.enrolId];
        if (stuSh && sRow) {
          if (!stuHasFrms[0]) setCellSafe_(stuSh, sRow, 6, pctDec);
          if (!stuHasFrms[1]) setCellSafe_(stuSh, sRow, 7, newBal);
          if (isZeroNow) {
            for (var sc = 2; sc <= 5; sc++) {
              if (!stuHasFrms[sc]) stuSh.getRange(sRow, 6 + sc).clearContent();
            }
          }
        }
        var dmRow = dueMirRowById[adm.enrolId];
        if (dueMirSh && dmRow) {
          if (!dueMirHasFrms[0]) setCellSafe_(dueMirSh, dmRow, 4, newBal);
          if (!dueMirHasFrms[1]) setCellSafe_(dueMirSh, dmRow, 5, pctDec);
          if (isZeroNow) {
            for (var dc = 0; dc <= 3; dc++) {
              if (!dueMirInstFrms[dc]) dueMirSh.getRange(dmRow, 8 + dc).clearContent();
            }
          }
        }

        // 3E. Update Portal fast per-student cache & Hub ByLoan_Verification_Queue + Snapshot Total Fees
        try { CacheService.getScriptCache().remove('SMYK_SID81_' + adm.enrolId); } catch (eSid) {}
        if (typeof root.recordStudentDeltaPatchV90_ === 'function') {
          try {
            var deltaPatch = {
              sourceTab: adm.tabName,
              rowNumber: adm.rowNumber,
              totalFeesNum: newTot,
              totalDueNum: newBal,
              pctDisp: newPctStr
            };
            if (isZeroNow) {
              deltaPatch.inst1Amt = '';
              deltaPatch.inst1Date = '';
              deltaPatch.inst2Amt = '';
              deltaPatch.inst2Date = '';
            }
            root.recordStudentDeltaPatchV90_(adm.enrolId, deltaPatch);
          } catch (eDp) {}
        }

        var bqHit = bqRowByEnrolId[adm.enrolId];
        if (bqSh && bqHit) {
          setCellSafe_(bqSh, bqHit.sheetRow, 15, newTot);
          setCellSafe_(bqSh, bqHit.sheetRow, 18, newBal);
          setCellSafe_(bqSh, bqHit.sheetRow, 19, redAmt);
          setCellSafe_(bqSh, bqHit.sheetRow, 20, newBal);
          setCellSafe_(bqSh, bqHit.sheetRow, 22, 'DONE_FROM_COST_ANALYSIS');
        }

        if (snapCtx && snapByEnrol[adm.enrolId]) {
          snapByEnrol[adm.enrolId].forEach(function (sn) { sn.totalFees = newTot; });
          snapCtx.dirty = true;
        }

        var clearLbl = isZeroNow ? 'YES (Cleared R:U)' : 'NO (Bal Rs.' + newBal + ' > 0)';
        var admSummaryTxt = 'Total Fee Rs.' + oldTot + ' -> Rs.' + newTot + ' (-Rs.' + redAmt + ' ByLoan Bank Charges; Recd Rs.' + unchangedRecd + ' unchanged; Bal Rs.' + newBal + (isZeroNow ? '; Cols R:U cleared' : '') + ')';

        admLogEntries.push([
          'DONE-SNO-' + item.sno + '-' + adm.enrolId,
          nowIstFull,
          'DONE_NOW',
          item.sno,
          adm.enrolId,
          adm.name,
          adm.branch,
          adm.ref,
          joinedFormRef,
          item.partner,
          oldTot,
          item.bankCharges,
          balBefore,
          redAmt,
          newTot,
          unchangedRecd,
          newBal,
          clearLbl,
          'Auto-Applied',
          admSummaryTxt
        ]);

        stdAdmAuditRows.push([
          nowIstFull,
          todayFmt,
          'Accounts - ByLoan Bank Charges',
          'System Auto-Sync (Cost Analysis S.No. ' + item.sno + ')',
          adm.enrolId,
          adm.name,
          adm.branch,
          'Total Fees (Col N) [Recd Unchanged]',
          admSummaryTxt
        ]);

        caDoneAndZeroLogs.push([
          nowIstFull,
          'DONE_NOW',
          item.sno,
          adm.name,
          adm.branch,
          adm.enrolId,
          adm.ref,
          joinedFormRef,
          oldTot,
          item.bankCharges,
          balBefore,
          redAmt,
          newTot,
          unchangedRecd,
          'Bal Rs.' + newBal + (isZeroNow ? ' (Cols R:U Cleared)' : ' (Installment Pending)')
        ]);

        remCharges = Math.max(0, Math.round((remCharges - redAmt) * 100) / 100);
        totalReducedThisRow = Math.round((totalReducedThisRow + redAmt) * 100) / 100;
        totalBalAfterThisRow = Math.round((totalBalAfterThisRow + newBal) * 100) / 100;
        perAdmNotes.push(adm.enrolId + ' (' + adm.ref + '): Total Fee Rs.' + oldTot + ' -> Rs.' + newTot + ' (-Rs.' + redAmt + '), Recd Rs.' + unchangedRecd + ' unchanged, Bal Rs.' + newBal + (isZeroNow ? ', R:U cleared' : ''));
      }

      // Check if unabsorbed Bank Charges or Disbursed mismatch requires a follow-up Action Item for Shamshad
      var sumFormDisb = allStudentLoanEntries.reduce(function (acc, x) { return acc + (x.amount || 0); }, 0);
      var shamshadFollowNotes = [];
      if (item.bankCharges > totalReducedThisRow + 5) {
        var unabs = Math.round(item.bankCharges - totalReducedThisRow);
        var capReason = 'Deducted Rs.' + Math.round(totalReducedThisRow) + ' (lower of Balance & Bank Charges Rs.' + Math.round(item.bankCharges) + ') to reach Rs.0 balance; Rs.' + unabs + ' excess Bank Charges was NOT deducted so Received Fees stays unchanged.';
        var capAct = 'Shamshad: Verify why Bank Charges (Rs.' + Math.round(item.bankCharges) + ') exceeded open Balance (Rs.' + Math.round(totalReducedThisRow) + ') by Rs.' + unabs + ' and mark Reviewed.';
        recordShamshadAction_(item, joinedIds, joinedAdmRefs, joinedFormRef, totalBalAfterThisRow, totalReducedThisRow, 'Verify Rs.' + unabs + ' Unabsorbed Bank Charges (Capped at Balance)', capReason, capAct);
        shamshadFollowNotes.push('Shamshad Check: Capped at Bal Rs.' + Math.round(totalReducedThisRow) + ' (Rs.' + unabs + ' excess charges not deducted)');
      } else if (sumFormDisb > 0 && item.loanDisb > 0 && Math.abs(sumFormDisb - item.loanDisb) > 25 && totalBalAfterThisRow > 0 && item.rawName.indexOf('/') === -1) {
        var disbReason = 'Deducted Rs.' + Math.round(totalReducedThisRow) + ' Bank Charges, leaving Rs.' + Math.round(totalBalAfterThisRow) + ' open balance because Bank Charges sheet shows Disbursed Rs.' + Math.round(item.loanDisb) + ' vs Rs.' + Math.round(sumFormDisb) + ' entered on ByLoan form.';
        var disbAct = 'Shamshad: Reconcile Disbursed Rs.' + Math.round(item.loanDisb) + ' vs ByLoan form Rs.' + Math.round(sumFormDisb) + ' (remaining student balance: Rs.' + Math.round(totalBalAfterThisRow) + ').';
        recordShamshadAction_(item, joinedIds, joinedAdmRefs, joinedFormRef, totalBalAfterThisRow, totalReducedThisRow, 'Verify Disbursed Tranche Diff (Bal Rs.' + Math.round(totalBalAfterThisRow) + ')', disbReason, disbAct);
        shamshadFollowNotes.push('Shamshad Check: Disbursed Rs.' + Math.round(item.loanDisb) + ' vs Form Rs.' + Math.round(sumFormDisb));
      }

      var finalRemark = perAdmNotes.join(' | ') + (shamshadFollowNotes.length ? (' [' + shamshadFollowNotes.join('; ') + ']') : '');
      summary.doneNowCount++;
      summary.totalFeeReducedRs = Math.round((summary.totalFeeReducedRs + totalReducedThisRow) * 100) / 100;
      summary.doneNowItems.push({
        sno: item.sno, enrolId: joinedIds, name: item.rawName, admRef: joinedAdmRefs,
        reducedRs: totalReducedThisRow, balAfterRs: totalBalAfterThisRow, rToUCleared: totalBalAfterThisRow === 0
      });

      outGridKQ.push([
        joinedIds,
        joinedAdmRefs,
        joinedFormRef,
        'Done Now',
        totalReducedThisRow,
        totalBalAfterThisRow,
        finalRemark
      ]);
    }

    // Refresh live post-run balance on any earlier superseded duplicate row whose active replacement row ran later in the loop
    for (var rf = 0; rf < shamshadItems.length; rf++) {
      var shIt = shamshadItems[rf];
      if (shIt._refreshIds && shIt._refreshIds.length) {
        var postBal = 0;
        for (var rfi = 0; rfi < shIt._refreshIds.length; rfi++) {
          if (admById[shIt._refreshIds[rfi]]) postBal += Math.max(0, admById[shIt._refreshIds[rfi]].balance);
        }
        postBal = Math.round(postBal);
        shIt.balanceAfterRs = postBal;
        if (outGridKQ[shIt._gridIdx]) outGridKQ[shIt._gridIdx][5] = postBal;
        if (admLogEntries[shIt._admLogIdx]) admLogEntries[shIt._admLogIdx][16] = postBal;
        delete shIt._refreshIds;
        delete shIt._gridIdx;
        delete shIt._admLogIdx;
      }
    }

    summary.shamshadActionCount = shamshadItems.length;
    summary.shamshadActionItems = shamshadItems;

    // 4. Write inline status/reference/log columns K:Q on Cost Analysis!Bank Charges + dedicated Bank_Charges_Log_&_Shamshad tab
    var kqHeaders = [[
      'ENROLMENT ID',
      'ADMISSION SHEET ROW',
      'BYLOAN FORM REF',
      'STATUS',
      'DEDUCTED FROM TOTAL FEE (RS.)',
      'BALANCE AFTER (RS.)',
      'AUDIT LOG / SHAMSHAD ACTION'
    ]];
    bcSh.getRange(2, 11, 1, 7).setValues(kqHeaders).setFontWeight('bold').setBackground('#0F172A').setFontColor('#FFFFFF');
    if (outGridKQ.length > 0) {
      bcSh.getRange(3, 11, outGridKQ.length, 7).setValues(outGridKQ);
    }
    writeCostAnalysisAuditAndShamshadTab_(caSS, summary, shamshadItems, caDoneAndZeroLogs);

    // 5. Log both Done adjustments & Shamshad Action Items inside Admissions-2026 (Loan_Bank_Charges_Log + _Log)
    upsertAdmissionsLoanBankChargesLogs_(admSS, admLogEntries, stdAdmAuditRows);

    // 6. Log Shamshad Action Items into Samyak One Portal -> Action_Tasks + flush Hub snapshot & Workbench mirror
    if (hubSS) {
      summary.shamshadPortalTasksSynced = upsertShamshadActionTasksInPortalHub_(hubSS, shamshadItems);
      if (snapCtx && snapCtx.dirty) {
        flushCommittedSnapshotMap_(snapCtx);
      }
      if (summary.doneNowCount > 0 || shamshadItems.length > 0) {
        appendManualSyncAuditEntries_(hubSS, [{
          ts: fmtIstNow_('dd-MMM-yyyy hh:mm a'),
          actionType: 'LOAN_BANK_CHARGES_V271',
          tab: 'Admissions-2026',
          rowNumber: summary.doneNowCount,
          enrolId: 'BYLOAN-' + summary.doneNowCount,
          studentName: summary.doneNowCount + ' ByLoan Accounts',
          branch: 'All Branches',
          summary: 'ByLoan Bank Charges synced to Admissions-2026 ONLY (Fees Recd Form untouched, Recd Fees unchanged): ' + summary.doneNowCount + ' reduced (-Rs.' + summary.totalFeeReducedRs + ', ' + summary.zeroedAndCleared4ColsCount + ' zeroed with Cols R:U cleared), ' + summary.alreadyDoneCount + ' already 0, ' + shamshadItems.length + ' Action Items logged for Shamshad.',
          before: 'Open ByLoan Balances',
          after: 'Reduced Rs.' + summary.totalFeeReducedRs + ' | Shamshad Tasks: ' + shamshadItems.length
        }]);
      }
    }

    if (summary.doneNowCount > 0) {
      try {
        var wbSS = SpreadsheetApp.openById(FMS_CFG.WORKBENCH_ID_FALLBACK);
        var wbSh = wbSS ? wbSS.getSheetByName('Accounts_Loan_BankCharges') : null;
        if (wbSh && wbSh.getLastRow() >= 2) {
          var wbVals = wbSh.getRange(2, 1, wbSh.getLastRow() - 1, 21).getDisplayValues();
          for (var wi = 0; wi < wbVals.length; wi++) {
            var weid = normEnrolId_(wbVals[wi][1]);
            if (weid && admById[weid] && bqRowByEnrolId[weid]) {
              var wAdm = admById[weid];
              var appliedChg = Math.max(0, (wAdm.origBh || wAdm.totalFees) - wAdm.totalFees);
              if (appliedChg > 0 || wAdm.balance <= 0) {
                setCellSafe_(wbSh, 2 + wi, 15, wAdm.balance);
                if (appliedChg > 0) setCellSafe_(wbSh, 2 + wi, 16, appliedChg);
                setCellSafe_(wbSh, 2 + wi, 17, wAdm.balance);
                setCellSafe_(wbSh, 2 + wi, 19, 'APPROVED_FROM_COST_ANALYSIS');
                setCellSafe_(wbSh, 2 + wi, 21, 'SYNCED_V271');
              }
            }
          }
        }
      } catch (eWb) {}
    }

    try { SpreadsheetApp.flush(); } catch (eFlB) {}
    invalidateAllFeeAndStudentCaches_();
    return summary;
  }

  function cleanSupersededNewSnapshotGhostsOnce_(hubSS) {
    try {
      if (!hubSS) return 0;
      var snapCtx = loadCommittedSnapshotMap_(hubSS);
      var keys = Object.keys(snapCtx.byUid);
      var newestByNewRow = {};
      for (var i = 0; i < keys.length; i++) {
        var s = snapCtx.byUid[keys[i]];
        if (s && s.tab === 'NEW' && s.status === 'ACTIVE' && s.lastRow > 0) {
          var prev = newestByNewRow[s.lastRow];
          if (!prev || cleanStr_(s.updatedIst) > cleanStr_(prev.updatedIst)) {
            newestByNewRow[s.lastRow] = s;
          }
        }
      }
      var cleaned = 0;
      for (var j = 0; j < keys.length; j++) {
        var s2 = snapCtx.byUid[keys[j]];
        if (s2 && s2.tab === 'NEW' && s2.status === 'ACTIVE' && s2.lastRow > 0 && newestByNewRow[s2.lastRow] && newestByNewRow[s2.lastRow].uid !== s2.uid) {
          s2.status = 'SUPERSEDED_BY_ROW_ID_FIX';
          snapCtx.dirty = true;
          cleaned++;
        }
      }
      if (cleaned > 0) {
        flushCommittedSnapshotMap_(snapCtx);
        var exSh = hubSS.getSheetByName(FMS_CFG.EXC_TAB);
        if (exSh && exSh.getLastRow() >= 2) {
          for (var r = exSh.getLastRow(); r >= 2; r--) {
            var exId = cleanStr_(exSh.getRange(r, 1).getDisplayValue());
            if (exId === 'FEX-NEW-DEL-2612-21077' || exId === 'FEX-NEW-DEL-2612-21079') {
              exSh.deleteRow(r);
            }
          }
        }
        CacheService.getScriptCache().remove(FMS_CFG.EXC_CACHE_KEY);
      }
      return cleaned;
    } catch (eGh) {
      return 0;
    }
  }

  function runLoanBankChargesOnlyImpl_() {
    purgeStaleShellCachesOnceV269_();
    var hubSS = null;
    try { hubSS = openSsSafe_('PORTAL_HUB', FMS_CFG.PORTAL_HUB_ID_FALLBACK); } catch (eH) {}
    var ghostsCleaned = cleanSupersededNewSnapshotGhostsOnce_(hubSS);
    var bcRes = reconcileCostAnalysisBankChargesV271_({ onlyIfUnprocessedExist: false });
    bcRes.supersededNewSnapshotGhostsCleared = ghostsCleaned;
    try {
      Logger.log('RUN_ONCE_APPLY_LOAN_BANK_CHARGES_V271 Complete: ' + JSON.stringify(bcRes));
    } catch (eLg) {}
    return bcRes;
  }

  function runOnceHealImpl_() {
    purgeStaleShellCachesOnceV269_();
    var watcherRes = installInstantFeesSheetWatcherImpl_();
    var res = runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 550, newTailCount: 350, maxFixes: 90, waitMs: 25000 });
    res.receiptLedgerTypoIdsFixed = repairReceiptLedgerTypoIdsTail_(100);
    res.bankChargesReconciliation = reconcileCostAnalysisBankChargesV271_({ onlyIfUnprocessedExist: false });
    res.instantWatcher = watcherRes;
    try {
      PropertiesService.getScriptProperties().setProperty(FMS_CFG.BOOT_KEY, fmtIstNow_('yyyy-MM-dd HH:mm:ss'));
      Logger.log('FeeMasterSyncService v27.1.0 Complete: ' + JSON.stringify(res));
    } catch (eL) {}
    return res;
  }

  function getStatusImpl_(creds) {
    if (typeof root.authenticateUser_ === 'function') root.authenticateUser_(creds);
    maybeRunThrottledTailGuardV268_(false);
    try {
      var cached = CacheService.getScriptCache().get(FMS_CFG.EXC_CACHE_KEY);
      if (cached) return JSON.parse(cached);
    } catch (eC) {}
    return { updatedAtIst: fmtIstNow_('dd-MMM-yyyy hh:mm a'), count: 0, items: [] };
  }

  function runAdminNowImpl_(creds) {
    var user = (typeof root.authenticateUser_ === 'function') ? root.authenticateUser_(creds) : { email: 'admin', role: 'ADMIN', canViewAllBranches: true };
    if (!isPrivUserV269_(user)) {
      throw new Error('Restricted to Administrators & Accounts.');
    }
    var res = runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 550, newTailCount: 350, maxFixes: 90, waitMs: 20000 });
    res.receiptLedgerTypoIdsFixed = repairReceiptLedgerTypoIdsTail_(80);
    res.triggeredBy = user.email || '';
    return res;
  }

  /* -------------------- Client UI: Right-Edge Alert Tab + Clear Feedback Coach -------------------- */

  function buildClientRightEdgeAndFeedbackScript_() {
    var css = '' +
      '#smykEdgeTabV269{position:fixed;right:0;top:46%;transform:translateY(-50%);z-index:9400;display:none;align-items:center;gap:7px;padding:11px 11px 11px 13px;border-radius:14px 0 0 14px;border:1.5px solid rgba(255,255,255,0.32);border-right:none;cursor:pointer;font-family:Inter,system-ui,sans-serif;font-size:12.5px;font-weight:800;box-shadow:-4px 8px 22px rgba(15,23,42,0.18);transition:all .2s ease;user-select:none;}' +
      '#smykEdgeTabV269.has-alerts{background:linear-gradient(135deg,#dc2626,#b91c1c);color:#fff;animation:smykEdgePulse269 2.6s infinite;}' +
      '#smykEdgeTabV269.all-clear{background:linear-gradient(135deg,#0f766e,#15803d);color:#fff;opacity:.88;padding:9px 9px 9px 11px;font-size:11.5px;}' +
      '#smykEdgeTabV269:hover{padding-right:16px;opacity:1;}' +
      '@keyframes smykEdgePulse269{0%,100%{box-shadow:-4px 8px 22px rgba(220,38,38,0.32);}50%{box-shadow:-6px 8px 30px rgba(220,38,38,0.68);}}' +
      '#smykEdgeTabV269 .edge-cnt{background:#fff;color:#b91c1c;border-radius:999px;padding:1px 7px;font-size:11.5px;font-weight:900;}' +
      '#smykEdgeTabV269.all-clear .edge-cnt{color:#0f766e;}' +
      '#smykEdgeBackdropV269{position:fixed;inset:0;background:rgba(15,23,42,0.36);z-index:9850;display:none;}' +
      '#smykEdgeDrawerV269{position:fixed;top:0;right:-460px;width:440px;max-width:94vw;height:100vh;background:#f8fafc;z-index:9860;box-shadow:-12px 0 36px rgba(15,23,42,0.22);display:flex;flex-direction:column;transition:right .24s cubic-bezier(.4,0,.2,1);font-family:Inter,system-ui,sans-serif;}' +
      '#smykEdgeDrawerV269.open{right:0;}' +
      '.smyk-ed-hdr{background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#fff;padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:10px;}' +
      '.smyk-ed-body{flex:1;overflow-y:auto;padding:14px 16px 28px;}' +
      '.smyk-ed-card{background:#fff;border:1.5px solid #e2e8f0;border-left:4px solid #dc2626;border-radius:12px;padding:13px 14px;margin-bottom:12px;box-shadow:0 3px 10px rgba(15,23,42,0.05);}' +
      '.smyk-ed-card.corr{border-left-color:#d97706;}' +
      '.smyk-ed-card.auto{border-left-color:#16a34a;padding:10px 12px;}' +
      '.smyk-ed-why{font-size:12.5px;color:#991b1b;background:#fef2f2;border-radius:8px;padding:8px 10px;margin:7px 0;line-height:1.45;font-weight:600;}' +
      '.smyk-ed-way{font-size:12px;color:#1e3a8a;background:#eff6ff;border-radius:8px;padding:8px 10px;margin:6px 0 9px;line-height:1.45;}' +
      '.smyk-ed-chip{display:inline-block;background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;border-radius:999px;padding:4px 10px;font-size:11.5px;font-weight:700;cursor:pointer;margin:2px 4px 4px 0;}' +
      '.smyk-ed-chip:hover{background:#bae6fd;}' +
      '.smyk-ed-btn{border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:5px;}' +
      '.smyk-ed-btn.pri{background:#15803d;color:#fff;}' +
      '.smyk-ed-btn.sec{background:#1d4ed8;color:#fff;}' +
      '.smyk-ed-btn.warn{background:#fff7ed;color:#9a3412;border:1px solid #fdba74;}' +
      '#smykCoachBarV269{position:fixed;bottom:18px;right:18px;max-width:430px;width:calc(100vw - 32px);background:#fff;border:1.5px solid #cbd5e1;border-left:5px solid #15803d;border-radius:13px;padding:12px 14px;box-shadow:0 14px 34px rgba(15,23,42,0.18);z-index:9950;display:none;font-family:Inter,system-ui,sans-serif;}' +
      '#smykCoachBarV269.err{border-left-color:#dc2626;}' +
      '#smykCoachBarV269.info{border-left-color:#2563eb;}';

    var js = '' +
      '(function(){' +
      'if(window.__SMYK_ACTION_EDGE_V269__)return;' +
      'window.__SMYK_ACTION_EDGE_V269__=1;' +
      'var stEl=document.createElement("style");stEl.id="smykActionEdgeCssV269";stEl.textContent=' + JSON.stringify(css) + ';document.head.appendChild(stEl);' +
      'var edgeState={loaded:false,data:null,timer:null,coachTimer:null};' +
      'function escH(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}' +
      'function hasUser(){return Boolean(window.state&&window.state.user&&!window.state.isPureFaculty&&window.state.creds&&(window.state.creds.sessionToken||window.state.creds.email));}' +
      'function callRpc269(fn,args,onOk,onErr){' +
        'if(typeof google!=="undefined"&&google.script&&google.script.run&&typeof google.script.run[fn]==="function"){' +
          'var runner=google.script.run.withSuccessHandler(function(r){if(onOk)onOk(r);}).withFailureHandler(function(e){' +
            'if(typeof window.invokeCookielessPostRpcV205_==="function"){window.invokeCookielessPostRpcV205_(fn,args,onOk,onErr);return;}' +
            'if(onErr)onErr(e);' +
          '});' +
          'runner[fn].apply(runner,args);return;' +
        '}' +
        'if(typeof window.invokeCookielessPostRpcV205_==="function"){window.invokeCookielessPostRpcV205_(fn,args,onOk,onErr);return;}' +
        'if(onErr)onErr(new Error("Connection unavailable."));' +
      '}' +
      'function ensureDom(){' +
        'if(document.getElementById("smykEdgeTabV269"))return;' +
        'var tab=document.createElement("button");tab.type="button";tab.id="smykEdgeTabV269";tab.className="all-clear";' +
        'tab.title="Open Issues, Suspense & Auto-Sync Feed";' +
        'tab.innerHTML=\'<span id="smykEdgeIconV269">&#10003;</span><span id="smykEdgeLblV269">Issues</span><span class="edge-cnt" id="smykEdgeCntV269">0</span>\';' +
        'tab.onclick=function(){toggleEdgeDrawer(true);};' +
        'var bd=document.createElement("div");bd.id="smykEdgeBackdropV269";bd.onclick=function(){toggleEdgeDrawer(false);};' +
        'var dr=document.createElement("div");dr.id="smykEdgeDrawerV269";' +
        'dr.innerHTML=\'<div class="smyk-ed-hdr"><div><div style="font-size:15px;font-weight:900;">Action Needed &amp; Suspense Center</div><div id="smykEdSubV269" style="font-size:11.5px;opacity:.84;margin-top:2px;">Auto-rechecks fees, manual edits &amp; corrections</div></div><div style="display:flex;gap:6px;align-items:center;"><button type="button" id="smykEdRecheckBtn" class="smyk-ed-btn sec" style="background:rgba(255,255,255,0.16);padding:6px 10px;" onclick="window.__smykRefreshEdgeV269(true)">&#8635; Recheck</button><button type="button" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;padding:2px 6px;" onclick="window.__smykCloseEdgeV269()">&times;</button></div></div><div class="smyk-ed-body" id="smykEdBodyV269"><div style="color:#64748b;font-size:13px;padding:18px 4px;">Checking live items...</div></div>\';' +
        'var cb=document.createElement("div");cb.id="smykCoachBarV269";' +
        'document.body.appendChild(tab);document.body.appendChild(bd);document.body.appendChild(dr);document.body.appendChild(cb);' +
      '}' +
      'function showClearFeedbackCoach(opts){' +
        'ensureDom();var box=document.getElementById("smykCoachBarV269");if(!box)return;' +
        'clearTimeout(edgeState.coachTimer);' +
        'var kind=opts.kind||"ok";box.className=kind==="err"?"err":(kind==="info"?"info":"");' +
        'var actHtml="";' +
        'if(opts.actionLabel&&typeof opts.onAction==="function"){' +
          'window.__smykCoachActFn269=opts.onAction;' +
          'actHtml=\'<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="smyk-ed-btn sec" onclick="if(window.__smykCoachActFn269)window.__smykCoachActFn269();document.getElementById(\\\'smykCoachBarV269\\\').style.display=\\\'none\\\';">\'+escH(opts.actionLabel)+\' &rarr;</button></div>\';' +
        '}' +
        'box.innerHTML=\'<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;"><div><div style="font-size:13px;font-weight:800;color:#0f172a;">\'+escH(opts.title||"Action Update")+\'</div><div style="font-size:12px;color:#334155;margin-top:3px;line-height:1.45;">\'+escH(opts.detail||"")+\'</div>\'+(opts.rightWay?\'<div style="font-size:11.5px;color:#1d4ed8;margin-top:4px;font-weight:700;">Right way: \'+escH(opts.rightWay)+\'</div>\':"")+actHtml+\'</div><button type="button" style="background:none;border:none;color:#64748b;font-size:17px;cursor:pointer;" onclick="document.getElementById(\\\'smykCoachBarV269\\\').style.display=\\\'none\\\'">&times;</button></div>\';' +
        'box.style.display="block";' +
        'edgeState.coachTimer=setTimeout(function(){box.style.display="none";},kind==="ok"?4800:11000);' +
      '}' +
      'window.__smykShowClearFeedbackV269=showClearFeedbackCoach;' +
      'function openPrefilledCorrection(enrolId,fieldKey,noteTxt){' +
        'toggleEdgeDrawer(false);' +
        'try{' +
          'if(typeof window.switchWorkspace==="function"&&window.state.workspace!=="ops")window.switchWorkspace("ops");' +
          'if(typeof window.switchSubTab==="function")window.switchSubTab("forms_suite");' +
          'var forms=(window.state&&window.state.forms)||[];' +
          'for(var i=0;i<forms.length;i++){if(forms[i].key==="correction"){window.selectFormTab(i);break;}}' +
          'setTimeout(function(){' +
            'var inp=document.getElementById("cfLookupIn");' +
            'if(inp&&enrolId){inp.value=enrolId;if(typeof window.runCorrStudentLookup==="function")window.runCorrStudentLookup();}' +
            'setTimeout(function(){' +
              'if(fieldKey){var sel=document.getElementById("cfFieldSel");if(sel){sel.value=fieldKey;if(typeof window.onCorrFieldChange==="function")window.onCorrFieldChange();}}' +
              'if(noteTxt){var cl=document.getElementById("cfClarification");if(cl&&!cl.value){cl.value=noteTxt;if(typeof window.updateClarCount==="function")window.updateClarCount();}}' +
            '},1200);' +
          '},450);' +
        '}catch(e){}' +
      '}' +
      'window.__smykOpenCorrPrefillV269=openPrefilledCorrection;' +
      'window.__smykOpenShamshadTasksV271=function(){toggleEdgeDrawer(false);if(typeof window.openSamyakSuperSuiteV140==="function")window.openSamyakSuperSuiteV140("TASKS");};' +
      'function toggleEdgeDrawer(open){' +
        'ensureDom();' +
        'var dr=document.getElementById("smykEdgeDrawerV269"),bd=document.getElementById("smykEdgeBackdropV269");' +
        'if(!dr||!bd)return;' +
        'if(open){bd.style.display="block";dr.classList.add("open");refreshEdgeIssues(false);}else{bd.style.display="none";dr.classList.remove("open");}' +
      '}' +
      'window.__smykCloseEdgeV269=function(){toggleEdgeDrawer(false);};' +
      'window.__smykFillCandIdV269=function(rowNum,eid){var el=document.getElementById("smykSuspId_"+rowNum);if(el)el.value=eid;};' +
      'window.__smykResolveSuspV269=function(rowNum,act,btnEl){' +
        'if(!hasUser()||!google||!google.script)return;' +
        'var idIn=document.getElementById("smykSuspId_"+rowNum);' +
        'var eid=idIn?String(idIn.value||"").trim():"";' +
        'if(act==="LINK_ID_AND_SYNC"&&!eid){showClearFeedbackCoach({kind:"err",title:"Student ID Needed",detail:"Please type or tap the 9-digit Student ID (26XX-XXXXX) on the card first.",rightWay:"Tap a blue Suggested Match pill or search the student in Student Sheet."});if(idIn)idIn.focus();return;}' +
        'var origTxt=btnEl?btnEl.textContent:"";if(btnEl){btnEl.disabled=true;btnEl.textContent="Working...";}' +
        'callRpc269("resolvePortalSuspenseItemV269",[window.state.creds,{rowNumber:rowNum,tab:"DUE",action:act,enrolId:eid}],function(res){' +
          'if(btnEl){btnEl.disabled=false;btnEl.textContent=origTxt;}' +
          'showClearFeedbackCoach({kind:"ok",title:"Resolved & Updated Everywhere",detail:(res&&res.message)||"Entry synced successfully across Admissions & Student Sheet."});' +
          'refreshEdgeIssues(false);' +
        '},function(err){' +
          'if(btnEl){btnEl.disabled=false;btnEl.textContent=origTxt;}' +
          'var msg=(err&&err.message)?err.message:String(err||"Could not complete action.");' +
          'showClearFeedbackCoach({kind:"err",title:"Could Not Sync Yet",detail:msg,rightWay:"Double-check the Student ID or click File Pre-Filled Correction on the card."});' +
        '});' +
      '};' +
      'function renderEdgeDrawer(){' +
        'var d=edgeState.data;if(!d)return;' +
        'ensureDom();' +
        'var tab=document.getElementById("smykEdgeTabV269"),cntEl=document.getElementById("smykEdgeCntV269"),lblEl=document.getElementById("smykEdgeLblV269"),icEl=document.getElementById("smykEdgeIconV269"),subEl=document.getElementById("smykEdSubV269"),bodyEl=document.getElementById("smykEdBodyV269");' +
        'tab.style.display=hasUser()?"inline-flex":"none";' +
        'var susp=d.suspenseItems||[],corrs=d.correctionAlerts||[],autos=d.recentAutoHandled||[];' +
        'var alertTotal=susp.length+corrs.length;' +
        'if(cntEl)cntEl.textContent=String(alertTotal);' +
        'if(alertTotal>0){if(tab)tab.className="has-alerts";if(icEl)icEl.innerHTML="&#9888;";if(lblEl)lblEl.textContent="Action Needed";}else{if(tab)tab.className="all-clear";if(icEl)icEl.innerHTML="&#10003;";if(lblEl)lblEl.textContent="0 Issues";}' +
        'if(subEl)subEl.textContent="Checked "+escH(d.checkedAtIst||"just now")+" · Auto-heals & tracks manual sheet edits";' +
        'var h="";' +
        'if(alertTotal===0){h+=\'<div style="background:#f0fdf4;border:1.5px solid #bbf7d0;border-radius:12px;padding:14px;margin-bottom:14px;color:#14532d;font-size:13px;"><strong>&#10003; All Clear!</strong> Zero unsynced fee entries or pending suspense items for your branch right now. Any new issues or manual sheet edits will sync or appear here automatically.</div>\';}' +
        'for(var i=0;i<susp.length;i++){' +
          'var it=susp[i];' +
          'var chips="";var cands=it.candidates||[];' +
          'for(var c=0;c<cands.length;c++){chips+=\'<span class="smyk-ed-chip" onclick="window.__smykFillCandIdV269(\'+it.rowNumber+\',\\\'\'+escH(cands[c].enrolId)+\'\\\')">Use \'+escH(cands[c].label||cands[c].enrolId)+\'</span>\';}' +
          'if(!chips&&it.suggestedEnrolId){chips=\'<span class="smyk-ed-chip" onclick="window.__smykFillCandIdV269(\'+it.rowNumber+\',\\\'\'+escH(it.suggestedEnrolId)+\'\\\')">Suggested: \'+escH(it.suggestedEnrolId)+\'</span>\';}' +
          'h+=\'<div class="smyk-ed-card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;"><div style="font-size:13.5px;font-weight:800;color:#0f172a;">\'+escH(it.studentName||"Student")+\' · ₹\'+Number(it.amount||0).toLocaleString("en-IN")+\'</div><span style="font-size:11px;font-weight:800;background:#fee2e2;color:#991b1b;padding:2px 8px;border-radius:999px;">\'+escH(it.dateDisp||"Fee Suspense")+\'</span></div>\'+' +
          '\'<div style="font-size:11.5px;color:#475569;margin-top:3px;">\'+escH(it.branch)+\' · \'+escH(it.course||"Course")+\' · \'+escH(it.mobileMasked||"")+(it.receiptNo?" · Rcpt #"+escH(it.receiptNo):"")+\'</div>\'+' +
          '\'<div class="smyk-ed-why"><strong>What went wrong:</strong> \'+escH(it.plainReason)+\'</div>\'+' +
          '\'<div class="smyk-ed-way"><strong>Right way:</strong> \'+escH(it.rightWay)+\'</div>\'+' +
          '(chips?\'<div style="margin-bottom:7px;">\'+chips+\'</div>\':"")+' +
          '(it.kind==="SAME_DAY_SECOND_PAYMENT"' +
            '?\'<div style="display:flex;gap:8px;flex-wrap:wrap;"><input type="hidden" id="smykSuspId_\'+it.rowNumber+\'" value="\'+escH(it.suggestedEnrolId||it.typedEnrolId)+\'"><button type="button" class="smyk-ed-btn pri" onclick="window.__smykResolveSuspV269(\'+it.rowNumber+\',\\\'CONFIRM_SEPARATE_PAYMENT\\\',this)">&#10003; Confirm Separate Payment &amp; Sync</button><button type="button" class="smyk-ed-btn warn" onclick="window.__smykResolveSuspV269(\'+it.rowNumber+\',\\\'MARK_DUPLICATE_VOID\\\',this)">&times; Duplicate Entry — Mark Void</button></div>\'' +
            ':\'<div style="display:flex;gap:6px;margin-bottom:8px;"><input type="text" id="smykSuspId_\'+it.rowNumber+\'" value="\'+escH(it.suggestedEnrolId||it.typedEnrolId||"")+\'" placeholder="Verified Student ID (26XX-XXXXX)" style="flex:1;padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:12.5px;font-weight:700;"><button type="button" class="smyk-ed-btn pri" onclick="window.__smykResolveSuspV269(\'+it.rowNumber+\',\\\'LINK_ID_AND_SYNC\\\',this)">&#10003; Link ID &amp; Sync</button></div><div style="display:flex;gap:7px;flex-wrap:wrap;"><button type="button" class="smyk-ed-btn warn" onclick="window.__smykOpenCorrPrefillV269(\\\'\'+escH(it.suggestedEnrolId||it.typedEnrolId||it.studentName)+\'\\\',\\\'\'+escH(it.corrSuggestedField||"")+\'\\\',\\\'\'+escH(it.corrSuggestedNote||it.plainReason)+\'\\\')">&#9998; File Pre-Filled Correction</button><button type="button" class="smyk-ed-btn" style="background:#f1f5f9;color:#475569;" onclick="window.__smykResolveSuspV269(\'+it.rowNumber+\',\\\'MARK_DUPLICATE_VOID\\\',this)">Mark Duplicate Void</button></div>\')+\'</div>\';' +
        '}' +
        'for(var k=0;k<corrs.length;k++){' +
          'var cr=corrs[k];' +
          'var isTsk=cr.actionTarget===\"TASKS_HUB\";' +
          'var btnH=isTsk?\'<button type=\"button\" class=\"smyk-ed-btn sec\" onclick=\"window.__smykOpenShamshadTasksV271()\">Open Shamshad Tasks &rarr;</button>\':\'<button type=\"button\" class=\"smyk-ed-btn sec\" onclick=\"window.__smykOpenCorrPrefillV269(\\\'\'+escH(cr.enrolId)+\'\\\',\\\'\\\',\\\'\\\')\">Open Correction Form &rarr;</button>\';' +
          'h+=\'<div class=\"smyk-ed-card corr\"><div style=\"font-size:13px;font-weight:800;color:#0f172a;\">\'+escH(cr.studentName)+(isTsk?\'\':(\' (\'+escH(cr.enrolId)+\')\'))+\'</div><div class=\"smyk-ed-why\" style=\"background:#fffbeb;color:#92400e;\">\'+escH(cr.plainReason)+\'</div><div class=\"smyk-ed-way\"><strong>Right way:</strong> \'+escH(cr.rightWay)+\'</div>\'+btnH+\'</div>\';' +
        '}' +
        'if(autos.length){' +
          'h+=\'<div style="font-size:11.5px;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:.04em;margin:16px 0 8px;">Handled Automatically (Recent Sync &amp; Manual Sheet Edits)</div>\';' +
          'for(var a=0;a<autos.length;a++){var au=autos[a];h+=\'<div class="smyk-ed-card auto"><div style="font-size:12px;font-weight:700;color:#14532d;">&#10003; \'+escH(au.summary)+\'</div><div style="font-size:11px;color:#64748b;margin-top:3px;">\'+escH(au.ts||"")+" · "+escH(au.branch||"")+\'</div></div>\';}' +
        '}' +
        'if(bodyEl)bodyEl.innerHTML=h;' +
      '}' +
      'function refreshEdgeIssues(forceRecheck){' +
        'if(!hasUser())return;' +
        'var btn=document.getElementById("smykEdRecheckBtn");if(btn&&forceRecheck){btn.disabled=true;btn.textContent="Checking...";}' +
        'callRpc269("getPortalActionIssuesAndSuspenseV269",[window.state.creds,{forceRecheck:Boolean(forceRecheck)}],function(res){' +
          'if(btn){btn.disabled=false;btn.innerHTML="&#8635; Recheck";}' +
          'if(res&&res.ok){edgeState.data=res;edgeState.loaded=true;renderEdgeDrawer();if(forceRecheck)showClearFeedbackCoach({kind:"ok",title:"Recheck Complete",detail:res.totalAlerts>0?(res.totalAlerts+" item(s) need attention in the right-edge drawer."):"All fees, manual edits, and student balances are 100% in sync!"});}' +
        '},function(){if(btn){btn.disabled=false;btn.innerHTML="&#8635; Recheck";}});' +
      '}' +
      'window.__smykRefreshEdgeV269=refreshEdgeIssues;' +
      'function hookClearFeedbackOnActions(){' +
        'var origToast=window.showToast;' +
        'if(typeof origToast==="function"&&!origToast.__smykV269){' +
          'var wToast=function(msg,type){' +
            'origToast.apply(this,arguments);' +
            'var z3a=document.getElementById("smyk244ActionHelperCard");if(z3a&&z3a.offsetParent!==null)return;' +
            'var s=String(msg||"");var low=s.toLowerCase();' +
            'if(type==="error"||low.indexOf("cannot")!==-1||low.indexOf("locked")!==-1||low.indexOf("denied")!==-1||low.indexOf("not found")!==-1||low.indexOf("exceeds")!==-1){' +
              'var activeRow=window.state&&window.state.activeStudentRowObj;' +
              'var eid=(activeRow&&activeRow.enrolId)||"";' +
              'var rWay="Check highlighted field details.";var actLbl="";var actFn=null;' +
              'if(low.indexOf("received fee")!==-1||low.indexOf("installment")!==-1){rWay="Add new installments via Due Fees Form, or revise an excess receipt via Data & Receipt Correction.";actLbl="Open Due Fees Form";actFn=function(){if(typeof window.jumpToPortalDueForm==="function")window.jumpToPortalDueForm();};}' +
              'else if(low.indexOf("locked")!==-1||low.indexOf("course")!==-1||low.indexOf("name")!==-1||low.indexOf("total")!==-1||low.indexOf("correction")!==-1){rWay="Core admission fields are protected from accidental inline overwrites — submit a quick Correction Request instead.";actLbl="Open Pre-Filled Correction";actFn=function(){openPrefilledCorrection(eid,"","");};}' +
              'else if(low.indexOf("student id")!==-1||low.indexOf("unsynced")!==-1){rWay="Open the Right-Edge Action Needed drawer to link the verified Student ID in 1 click.";actLbl="Open Action Drawer";actFn=function(){toggleEdgeDrawer(true);};}' +
              'showClearFeedbackCoach({kind:"err",title:"What Happened",detail:s,rightWay:rWay,actionLabel:actLbl,onAction:actFn});' +
            '}else if(type==="success"&&s.length>2){' +
              'showClearFeedbackCoach({kind:"ok",title:"Saved Successfully",detail:s});' +
            '}' +
          '};' +
          'wToast.__smykV269=1;window.showToast=wToast;' +
        '}' +
        'document.addEventListener("dblclick",function(ev){' +
          'var td=ev.target&&ev.target.closest?ev.target.closest("#sTbody td"):null;' +
          'if(!td||td.querySelector("input,select,textarea,button"))return;' +
          'var tr=td.parentElement;if(!tr)return;' +
          'var idx=Array.prototype.indexOf.call(tr.parentElement.children,tr);' +
          'var rowObj=window.state&&window.state.sRows&&window.state.sRows[idx];' +
          'if(!rowObj)return;' +
          'showClearFeedbackCoach({kind:"info",title:"Protected Master Field ("+(rowObj.name||rowObj.enrolId)+")",detail:"This column cannot be typed directly in the grid so Master records stay error-free.",rightWay:"Use Edit on the row for follow-up notes, Due Fees Form for payments, or Correction Form to fix profile/course/fee details.",actionLabel:"File Correction for "+(rowObj.enrolId||"Student"),onAction:function(){openPrefilledCorrection(rowObj.enrolId,"","");}});' +
        '},true);' +
      '}' +
      'var bootTimer=null;' +
      'function bootPoll(){' +
        'if(document.hidden)return;' +
        'ensureDom();hookClearFeedbackOnActions();' +
        'if(hasUser()){' +
          'var tEl=document.getElementById("smykEdgeTabV269");if(tEl)tEl.style.display="inline-flex";' +
          'if(!edgeState.loaded){edgeState.loaded=true;setTimeout(function(){refreshEdgeIssues(false);},1800);}' +
          'if(bootTimer){clearInterval(bootTimer);bootTimer=null;}' +
        '}' +
      '}' +
      'setInterval(function(){if(!document.hidden&&hasUser()){hookClearFeedbackOnActions();refreshEdgeIssues(false);}},120000);' +
      'bootTimer=setInterval(bootPoll,2500);' +
      'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootPoll);else setTimeout(bootPoll,600);' +
      '})();';

    return '<script id="smykFeeActionEdgeV269Js">' + js + '</script>';
  }

  function injectPortalEdgeSnippetIntoHtml_(html) {
    if (typeof html !== 'string') return html;
    if (html.indexOf('smykFeeActionEdgeV269Js') !== -1) return html;
    if (html.indexOf('id="portalApp"') === -1 && html.indexOf('class="top-bar"') === -1) return html;
    var snippet = buildClientRightEdgeAndFeedbackScript_();
    var mSafeBody = html.match(/\n[ \t]*<\/body>[ \t]*\r?\n[ \t]*<\/html>/i);
    if (mSafeBody && typeof mSafeBody.index === 'number') {
      return html.slice(0, mSafeBody.index) + '\n' + snippet + html.slice(mSafeBody.index);
    }
    return html + '\n' + snippet;
  }

  function wrapCreateHtmlOutputFn_(origCreate) {
    if (typeof origCreate !== 'function' || origCreate.__smykFms269Hooked) return origCreate;
    var wrappedCreate = function (html) {
      var patched = (arguments.length > 0) ? injectPortalEdgeSnippetIntoHtml_(html) : html;
      var outObj = (arguments.length > 0) ? origCreate.call(this, patched) : origCreate.call(this);
      if (outObj && typeof outObj.setContent === 'function' && !outObj.setContent.__smykFms269Hooked) {
        var origSet = outObj.setContent;
        var wSet = function (nextHtml) {
          return origSet.call(this, injectPortalEdgeSnippetIntoHtml_(nextHtml));
        };
        wSet.__smykFms269Hooked = true;
        try { outObj.setContent = wSet; } catch (eSc) {}
      }
      return outObj;
    };
    wrappedCreate.__smykFms269Hooked = true;
    return wrappedCreate;
  }

  function installHtmlOutputClientHook_() {
    try {
      if (typeof HtmlService === 'undefined' || !HtmlService || typeof HtmlService.createHtmlOutput !== 'function') return;
      var desc = Object.getOwnPropertyDescriptor(HtmlService, 'createHtmlOutput');
      if (desc && desc.configurable === false) {
        HtmlService.createHtmlOutput = wrapCreateHtmlOutputFn_(HtmlService.createHtmlOutput);
        return;
      }
      var curFn = wrapCreateHtmlOutputFn_(HtmlService.createHtmlOutput);
      var prevGet = desc && desc.get;
      var prevSet = desc && desc.set;
      Object.defineProperty(HtmlService, 'createHtmlOutput', {
        configurable: true,
        enumerable: true,
        get: function () {
          if (prevGet) return wrapCreateHtmlOutputFn_(prevGet.call(HtmlService));
          return curFn;
        },
        set: function (nextVal) {
          if (prevSet) prevSet.call(HtmlService, nextVal);
          curFn = wrapCreateHtmlOutputFn_(nextVal);
        }
      });
    } catch (eH) {
      try { HtmlService.createHtmlOutput = wrapCreateHtmlOutputFn_(HtmlService.createHtmlOutput); } catch (eH2) {}
    }
  }

  /* -------------------- Composable Order-Independent Server Hooks -------------------- */

  function installComposableFnHook_(fnName, wrapBuilder) {
    var currentFn = root[fnName];
    var wrappedCurrent = typeof currentFn === 'function' ? wrapBuilder(currentFn) : undefined;

    try {
      var existingDesc = Object.getOwnPropertyDescriptor(root, fnName);
      if (existingDesc && existingDesc.configurable === false) {
        if (typeof currentFn === 'function') root[fnName] = wrappedCurrent;
        return;
      }
      var prevGetter = existingDesc && existingDesc.get;
      var prevSetter = existingDesc && existingDesc.set;

      Object.defineProperty(root, fnName, {
        configurable: true,
        enumerable: true,
        get: function () {
          if (prevGetter) {
            var v = prevGetter.call(root);
            if (typeof v === 'function' && !v.__smykFms268Wrapped) {
              var w = wrapBuilder(v);
              w.__smykFms268Wrapped = true;
              return w;
            }
            return v;
          }
          return wrappedCurrent;
        },
        set: function (newVal) {
          if (prevSetter) prevSetter.call(root, newVal);
          if (typeof newVal === 'function') {
            wrappedCurrent = newVal.__smykFms268Wrapped ? newVal : wrapBuilder(newVal);
            wrappedCurrent.__smykFms268Wrapped = true;
          } else {
            wrappedCurrent = newVal;
          }
        }
      });
      if (wrappedCurrent) wrappedCurrent.__smykFms268Wrapped = true;
    } catch (eDef) {
      if (typeof currentFn === 'function') {
        wrappedCurrent.__smykFms268Wrapped = true;
        root[fnName] = wrappedCurrent;
      }
    }
  }

  installHtmlOutputClientHook_();

  // 1. Live Due Submission Guard (ZERO extra latency on normal success; recovers immediately if interrupted or held!)
  installComposableFnHook_('submitUnrestrictedDueFeeEntry', function (origFn) {
    return function (creds, payload) {
      var res, caughtErr = null;
      try {
        res = origFn.apply(this, arguments);
      } catch (err) {
        caughtErr = err;
      }
      var needsEmergencyHeal = Boolean(caughtErr) || Boolean(res && (res.isSameDayDup || res.pendingSync || res.syncQueued));
      if (needsEmergencyHeal) {
        try {
          runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 35, newTailCount: 0, maxFixes: 6, waitMs: 4000 });
        } catch (ePost) {}
      } else {
        try { CacheService.getScriptCache().remove(FMS_CFG.THROTTLE_KEY); } catch (eRmT) {}
      }
      if (caughtErr) throw caughtErr;
      return res;
    };
  });

  // 2. Live New Admission Guard (ZERO extra latency on normal success; recovers immediately only on mid-flight error!)
  installComposableFnHook_('submitSmartAdmissionEntry', function (origFn) {
    return function (creds, payload) {
      var res, caughtErr = null;
      try {
        res = origFn.apply(this, arguments);
      } catch (err) {
        caughtErr = err;
      }
      if (caughtErr) {
        try {
          runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 0, newTailCount: 30, maxFixes: 6, waitMs: 4000 });
        } catch (ePostN) {}
      } else {
        try { CacheService.getScriptCache().remove(FMS_CFG.THROTTLE_KEY); } catch (eRmN) {}
      }
      if (caughtErr) throw caughtErr;
      return res;
    };
  });

  // 3. Upgrade retryBlueUnsyncedDueRows_
  installComposableFnHook_('retryBlueUnsyncedDueRows_', function (origFn) {
    return function (lim) {
      var r268 = runZeroDropFeeReconciliationSweepV268_({
        dueTailCount: FMS_CFG.DUE_SCAN_TAIL,
        newTailCount: 120,
        maxFixes: Math.max(20, parseInt(lim, 10) || 25),
        waitMs: 10000
      });
      var origOut = { synced: 0 };
      try { origOut = origFn.apply(this, arguments) || { synced: 0 }; } catch (eO) {}
      return { synced: (origOut.synced || 0) + (r268.dueSyncedCount || 0), v268Report: r268 };
    };
  });

  // 4. Upgrade smartAutomationDispatcher (runs every 15 min including daytime — auto-rechecks suspense + manual sheet edits/deletes!)
  installComposableFnHook_('smartAutomationDispatcher', function (origFn) {
    return function () {
      try {
        runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 350, newTailCount: 180, maxFixes: 35, waitMs: 10000 });
        var c = CacheService.getScriptCache();
        if (!c.get(FMS_CFG.BANK_CHG_GUARD_KEY)) {
          c.put(FMS_CFG.BANK_CHG_GUARD_KEY, '1', 1800);
          reconcileCostAnalysisBankChargesV271_({ onlyIfUnprocessedExist: true });
        }
      } catch (ePre) {}
      return origFn.apply(this, arguments);
    };
  });

  // 5. Surface open exceptions natively in Student Sheet Unsynced Queue as well
  installComposableFnHook_('collectUnsyncedExceptionRowsV8_', function (origFn) {
    return function () {
      maybeRunThrottledTailGuardV268_(false);
      var baseList = [];
      try { baseList = origFn.apply(this, arguments) || []; } catch (eB) {}
      try {
        var cachedExc = CacheService.getScriptCache().get(FMS_CFG.EXC_CACHE_KEY);
        if (cachedExc) {
          var parsed = JSON.parse(cachedExc);
          var items = (parsed && parsed.items) || [];
          var seenRows = {};
          for (var b = 0; b < baseList.length; b++) {
            if (baseList[b] && baseList[b].rowNumber) seenRows[baseList[b].rowNumber] = true;
          }
          for (var k = 0; k < items.length; k++) {
            var it = items[k];
            if (it.tab !== 'DUE' || seenRows[it.rowNumber]) continue;
            var maskedMob = maskMobile_(it.mobile);
            var cells = [];
            for (var ci = 0; ci < 40; ci++) cells.push('');
            cells[0] = it.branch || '';
            cells[1] = (it.studentName || 'Student') + ' [Action Needed: ₹' + (it.amount || 0) + ' — ' + (it.plainReason || 'Verify Student ID') + ']';
            cells[2] = it.dateDisp || '';
            cells[3] = it.course || '';
            cells[4] = 'Action Needed';
            cells[5] = String(it.amount || 0);
            cells[10] = maskedMob;
            cells[13] = it.typedEnrolId || it.suggestedEnrolId || 'VERIFY-ID';
            baseList.push({
              sourceTab: 'DUE_UNSYNCED',
              rowNumber: it.rowNumber,
              enrolId: it.typedEnrolId || ('PENDING-' + it.rowNumber),
              branch: it.branch || '',
              isBrandOwned: true,
              name: it.studentName || '',
              studentName: it.studentName || '',
              course: it.course || '',
              totalFeesNum: it.amount || 0,
              totalDueNum: it.amount || 0,
              mobile: maskedMob,
              hasComment: true,
              journeyStage: 'Course In Process',
              touchedToday: true,
              isUnsyncedException: true,
              unsyncedMeta: {
                sheetType: 'DUE', rowNumber: it.rowNumber, studentName: it.studentName || '',
                branch: it.branch || '', mobile: it.mobile || '', course: it.course || '',
                amount: it.amount || 0, enrolId: it.suggestedEnrolId || it.typedEnrolId || ''
              },
              cells: cells
            });
          }
        }
      } catch (eMerge) {}
      return baseList;
    };
  });

  // 6. Upgrade reconcileUnsyncedRowManualV8 so branch/Accounts resolutions also update Student Mirror + Snapshot + Ledgers
  installComposableFnHook_('reconcileUnsyncedRowManualV8', function (origFn) {
    return function (creds, meta, suppliedEnrolId) {
      if (meta && meta.rowNumber && suppliedEnrolId) {
        return resolvePortalSuspenseItemImpl_(creds, {
          rowNumber: meta.rowNumber,
          tab: meta.sheetType || 'DUE',
          action: 'LINK_ID_AND_SYNC',
          enrolId: suppliedEnrolId
        });
      }
      var res = origFn.apply(this, arguments);
      try {
        runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 160, newTailCount: 50, maxFixes: 15, waitMs: 8000 });
      } catch (eR) {}
      return res;
    };
  });

  // 7. Re-run sweep immediately whenever a Correction Request is approved/decided so dependent suspense items clear instantly!
  installComposableFnHook_('processCorrectionDecisionV129', function (origFn) {
    return function (creds, payload) {
      var res = origFn.apply(this, arguments);
      try {
        runZeroDropFeeReconciliationSweepV268_({ dueTailCount: 220, newTailCount: 80, maxFixes: 25, waitMs: 8000 });
      } catch (eCd) {}
      return res;
    };
  });

  // 8. Also piggyback cleanly on the 10-min daytime keep-warm trigger (smykKeepPortalHotEvery10MinV245) if present
  installComposableFnHook_('smykKeepPortalHotEvery10MinV245', function (origFn) {
    return function () {
      try { maybeRunThrottledTailGuardV268_(false); } catch (eKw) {}
      return origFn.apply(this, arguments);
    };
  });

  // 9. Keep getPortalKpis 100% zero-overhead (0ms added latency on Home load!)
  purgeStaleShellCachesOnceV269_();

  var api = {
    version: FMS_CFG.VERSION,
    runLoanBankChargesOnly: runLoanBankChargesOnlyImpl_,
    runOnceHealNow: runOnceHealImpl_,
    reconcileBankChargesNow: function () { return reconcileCostAnalysisBankChargesV271_({ onlyIfUnprocessedExist: false }); },
    installSheetWatcher: installInstantFeesSheetWatcherImpl_,
    onSheetManualChange: onFeesFormManualChangeImpl_,
    getActionIssuesAndSuspense: getPortalActionIssuesAndSuspenseImpl_,
    resolveSuspenseItem: resolvePortalSuspenseItemImpl_,
    getStatus: getStatusImpl_,
    runAdminNow: runAdminNowImpl_,
    runSweep: runZeroDropFeeReconciliationSweepV268_,
    buildClientScript: buildClientRightEdgeAndFeedbackScript_
  };
  root.__SMYK_FMS_API_V268__ = api;
  return api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* ============================================================================
 * TOP-LEVEL APPS SCRIPT ENTRY POINTS (Visible in Apps Script "Run" Toolbar
 * Dropdown and Callable via google.script.run — Zero Hoisting Self-Recursion)
 * ============================================================================ */

function RUN_ONCE_APPLY_LOAN_BANK_CHARGES_V271() {
  return __SMYK_FMS_API_V268__.runLoanBankChargesOnly();
}

function RUN_ONCE_APPLY_BANK_CHARGES_AND_HEAL_ALL_V270() {
  return __SMYK_FMS_API_V268__.runLoanBankChargesOnly();
}

function RUN_ONCE_HEAL_ALL_UNSYNCED_FEES_NOW_V268() {
  return __SMYK_FMS_API_V268__.runOnceHealNow();
}

function INSTALL_INSTANT_FEES_SHEET_WATCHER_V269() {
  return __SMYK_FMS_API_V268__.installSheetWatcher();
}

function ON_FEES_FORM_MANUAL_CHANGE_V269(e) {
  return __SMYK_FMS_API_V268__.onSheetManualChange(e);
}

function getPortalActionIssuesAndSuspenseV269(creds, opts) {
  return __SMYK_FMS_API_V268__.getActionIssuesAndSuspense(creds, opts);
}

function resolvePortalSuspenseItemV269(creds, payload) {
  return __SMYK_FMS_API_V268__.resolveSuspenseItem(creds, payload);
}

function getZeroDropFeeSyncStatusV268(creds) {
  return __SMYK_FMS_API_V268__.getStatus(creds);
}

function runZeroDropFeeSyncAdminNowV268(creds) {
  return __SMYK_FMS_API_V268__.runAdminNow(creds);
}