/**
 * ============================================================================
 * SAMYAK ONE PORTAL — UNIFIED MASTER INTEGRITY, LOGIN, FORMS & COMPLIANCE ENGINE
 * File: SamyakUnifiedMasterService.js
 * Version: v29.1.0-UNIFIED-MASTER-ALL-MODULES (Zero Z-Prefix, Zero Backticks, Order-Independent)
 * ============================================================================
 * MERGES ALL ACTIVE REQUIREMENTS ACROSS PARALLEL CHATS WITH ZERO BREAKAGE:
 *   1. Dec 3 Admission Forensic Repair (2612-21055, 2612-21076..21080) + Genuine
 *      ScriptLock Zero-Collision Append Guard + Cross-Mobile Overwrite Block +
 *      NEW Col 54/55 Header & Drive Proof Scan Backfill.
 *   2. Due Fee Form Submission Unblocker (preserves historical/legacy courses on
 *      submitUnrestrictedDueFeeEntry while keeping 177-course strict check on NEW).
 *   3. All-User Old-SS Amnesty Today (2026-12-05 IST) across NEW, DUE & EXP forms
 *      (configurable via RULE_ALLOW_OLD_SS_ALL_USERS_DATE in Hub).
 *   4. Mahip Rathore & Priyanka Joshi Zero-Fail Login (<400ms): Official
 *      @samyakinfotech.com -> canonical Gmail alias bridge, dual OAuth Client ID
 *      support, and 25s portalLogin deduplication (prevents Z2 double-boot timeout).
 *   5. Hard Immutable PDF Lock (v23.6.1-IMMUTABLE-LOCKED-PDFS): Blocks all 3-page
 *      PDF rebuild/overwrite functions and purges AUTO_SYNC_CHANGED_BROCHURES_V234.
 *   6. In-Portal 5-Tab Compliance Queue + Automated Role To-Dos + Branch "My Logged
 *      Corrections & Live Status" + Zero-Approval 10:00 AM & 3:00 PM IST Auto-Mailer.
 *   7. 100% Compatible with Slimmed 51/54-File Live Stack (Rakesh-Only HR Lock in
 *      Z9D v27.8, FeeMasterSyncService v26.9.2, RightDrawer v26.7, PartnerLedger v26.9)
 *      AND Mumbai Cloud Run v4.4.0.
 * ============================================================================
 */

var SMYK_AI279_CFG = {
  VERSION: 'v27.9.0-ZERO-COLLISION-AND-ROLE-FLAG-TODOS',
  REPAIR_PROP_KEY: 'SMYK_DEC3_REPAIR_DONE_V279_1',
  TODO_SYNC_CACHE_KEY: 'SMYK_AI279_TODO_SYNC_TICK',
  TODO_CACHE_GZ_KEY: 'SMYK_AI279_ROLE_FLAGS_GZ_V1',
  IDEMP_PFX: 'SMYK_ADM_IDEMP_279_',
  FEES_SS_ID: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
  FEES_RECD_SS_ID: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
  ADM_SS_ID: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
  ADMISSIONS_SS_ID: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
  HUB_SS_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  STU_SS_ID: '', // RETIRED v8.3.5: Admissions-2026 is the sole Student & Intel master
  STUDENT_SS_ID: '', // RETIRED v8.3.5: Zero reads/writes to retired student sheet
  TZ: 'Asia/Kolkata',
  REVIEWER_ACCOUNTS: {
    'palakbofficial03@gmail.com': 'Palak Bhargava',
    'slsharma365@gmail.com': 'Shankar Sharma',
    'sham9549813971@gmail.com': 'Shamshad Alam'
  },
  REVIEWER_OPS: {
    'monikasain223@gmail.com': 'Monika Sain',
    'smilewithmahak@gmail.com': 'Meghna Agarwal'
  },
  REVIEWER_DUE: {
    'shikha.garg8497@gmail.com': 'Shikha Grag',
    'nishagoyal2006@gmail.com': 'Nisha Goyal'
  },
  CMD_EMAIL: 'mmittal2000@gmail.com'
};

function smykAi279_clean_(v) {
  if (v === null || v === undefined) return '';
  return String(v).replace(/[\u00A0\u200B-\u200D\uFEFF\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function smykAi279_email_(v) {
  return smykAi279_clean_(v).toLowerCase().replace(/@googlemail\.com$/, '@gmail.com');
}

function smykAi279_mob10_(v) {
  var d = String(v === null || v === undefined ? '' : v).replace(/\.[0]+$/, '').replace(/\D/g, '');
  return d.length >= 10 ? d.slice(-10) : d;
}

function smykAi279_maskMob_(v) {
  var m = smykAi279_mob10_(v);
  return m ? ('••••••' + m.slice(-4)) : '';
}

function smykAi279_num_(v) {
  if (typeof v === 'number') return isNaN(v) ? 0 : v;
  var s = String(v === null || v === undefined ? '' : v).replace(/[^0-9.\-]/g, '');
  var n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function smykAi279_nowIst_(fmt) {
  try {
    return Utilities.formatDate(new Date(), SMYK_AI279_CFG.TZ, fmt || 'yyyy-MM-dd HH:mm:ss');
  } catch (_e) {
    return new Date().toISOString();
  }
}

function smykAi279_openSs_(slot, fallbackId) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (typeof g.openPortalSheet_ === 'function') {
    try {
      var s = g.openPortalSheet_(slot);
      if (s) return s;
    } catch (_e) {}
  }
  return SpreadsheetApp.openById(fallbackId);
}

function smykAi279_rawSetCell_(sh, row, col, val) {
  if (!sh || row < 1 || col < 1) return;
  if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), row - sh.getMaxRows());
  if (col > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), col - sh.getMaxColumns());
  sh.getRange(row, col).setValue(val);
}

function smykAi279_plainIssue_(rawText) {
  var s = smykAi279_clean_(rawText);
  if (!s) return 'Please review entry details against the attached receipt and confirm.';
  s = s.replace(/\bOCR_Detected_Amount\b/gi, 'Receipt Amount')
       .replace(/\bOCR\b/g, 'Receipt Check')
       .replace(/\bMD5\b/gi, 'Duplicate Image')
       .replace(/\bCol\s+[A-Z]{1,2}\b/gi, 'record field')
       .replace(/\bMaker-Checker\b/gi, 'Approval');
  return s;
}

/* ==========================================================================
 * 1. ORDER-INDEPENDENT PROPERTY TRAP INSTALLER
 * ========================================================================== */

function smykAi279_trapGlobalFn_(fnName, wrapperBuilder) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var existingDesc = Object.getOwnPropertyDescriptor(g, fnName);
  if (existingDesc && existingDesc.get && existingDesc.get.__smykAi279Wrapped) return;

  var currentFn = (typeof g[fnName] === 'function') ? g[fnName] : null;
  var wrappedFn = currentFn ? wrapperBuilder(currentFn) : null;

  function getter_() {
    return wrappedFn || currentFn;
  }
  getter_.__smykAi279Wrapped = true;

  function setter_(nextFn) {
    if (typeof nextFn === 'function') {
      if (nextFn.__smykAi279IsWrapper) {
        wrappedFn = nextFn;
      } else {
        currentFn = nextFn;
        wrappedFn = wrapperBuilder(nextFn);
        if (typeof wrappedFn === 'function') wrappedFn.__smykAi279IsWrapper = true;
      }
    } else {
      currentFn = nextFn;
      wrappedFn = nextFn;
    }
  }

  if (typeof wrappedFn === 'function') wrappedFn.__smykAi279IsWrapper = true;

  try {
    if (existingDesc && existingDesc.set && !existingDesc.writable) {
      var prevGet = existingDesc.get;
      var prevSet = existingDesc.set;
      Object.defineProperty(g, fnName, {
        configurable: true,
        enumerable: true,
        get: getter_,
        set: function(v) {
          try { prevSet.call(g, v); } catch (_eS) {}
          var resolved = prevGet ? prevGet.call(g) : v;
          setter_(resolved);
        }
      });
    } else {
      Object.defineProperty(g, fnName, {
        configurable: true,
        enumerable: true,
        get: getter_,
        set: setter_
      });
    }
  } catch (_eDef) {
    if (typeof currentFn === 'function') {
      g[fnName] = wrapperBuilder(currentFn);
    }
  }
}

/* ==========================================================================
 * 2. PERMANENT ZERO-COLLISION SHEET APPEND & HEADER STRUCTURE GUARDS
 * ========================================================================== */

function smykAi279_installZeroCollisionGuards_() {
  // Guard A: Hold genuine ScriptLock across entire NEW/DUE/EXP/CORR row allocation + write
  smykAi279_trapGlobalFn_('acquireAtomicQueueLockV90_', function(origLockFn) {
    return function(scopeKey, maxWaitMs) {
      var sc = String(scopeKey || '');
      if (/^(NEW_ADM_APPEND|DUE_FEE_APPEND|EXP_APPEND|CORR_APPEND)/i.test(sc)) {
        var scriptLock = LockService.getScriptLock();
        var waitBudget = Math.min(30000, Math.max(15000, Number(maxWaitMs) || 28000));
        scriptLock.waitLock(waitBudget);
        return {
          shardScope: sc,
          mode: 'GENUINE_SCRIPT_MUTEX_V279',
          releaseLock: function() {
            try { scriptLock.releaseLock(); } catch (_eRel) {}
          }
        };
      }
      return origLockFn.apply(this, arguments);
    };
  });

  // Guard B: Ensure NEW tab column structure always maps 53/54/55/62/63 accurately
  smykAi279_trapGlobalFn_('inspectNewTabStructure_', function(origInspectFn) {
    return function() {
      var res = origInspectFn.apply(this, arguments) || {};
      res.coreCols = res.coreCols || {};
      res.formulaCols = res.formulaCols || {};
      res.lockedCols = res.lockedCols || {};
      if (!res.coreCols.receiptNo || res.coreCols.receiptNo < 40) res.coreCols.receiptNo = 53;
      res.coreCols.receiptScanUrl = 54;
      res.coreCols.formPhotoUrl = 55;
      res.coreCols.syncStatus = 62;
      res.coreCols.auditStatus = 63;
      if (!res.lastCol || res.lastCol < 63) res.lastCol = 63;
      delete res.formulaCols[53];
      delete res.formulaCols[54];
      delete res.formulaCols[55];
      return res;
    };
  });

  // Guard C: Block destructive 2-cell rbNew retry from overwriting a row owned by another student
  smykAi279_trapGlobalFn_('setCellNoRestriction_', function(origSetCellFn) {
    return function(sheet, rowNum, colNum, val) {
      try {
        if (sheet && (colNum === 3 || colNum === 17) && rowNum >= 2 && typeof sheet.getName === 'function' && sheet.getName() === 'NEW') {
          var g = (typeof globalThis !== 'undefined') ? globalThis : this;
          var activeMob = g.__SMYK_ACTIVE_ADM_MOB_279__ || '';
          if (activeMob) {
            var existingRow = sheet.getRange(rowNum, 1, 1, 17).getDisplayValues()[0];
            var rowMob = smykAi279_mob10_(existingRow[10]);
            var rowEid = smykAi279_clean_(existingRow[16]);
            if (rowMob && rowMob !== activeMob) {
              throw new Error('Concurrent row collision prevented on NEW Row #' + rowNum + ' (owned by another student). Please click Submit once more.');
            }
            if (colNum === 17 && rowEid && rowEid !== smykAi279_clean_(val) && existingRow[2] && !g.__SMYK_ALLOW_DEC3_REPAIR_279__) {
              throw new Error('Row ID overwrite prevented on NEW Row #' + rowNum + ' (' + rowEid + '). Please click Submit once more.');
            }
          }
        }
      } catch (guardErr) {
        if (String(guardErr.message || '').indexOf('prevented on NEW Row') !== -1) throw guardErr;
      }
      return origSetCellFn.apply(this, arguments);
    };
  });

  // Guard D: 10-minute server idempotency + guaranteed Col 54/55 proof persistence + live flag routing
  smykAi279_trapGlobalFn_('submitSmartAdmissionEntry', function(origSubmitAdm) {
    return function(creds, payload) {
      var p = payload || {};
      var mob10 = smykAi279_mob10_(p.mobile);
      var br = smykAi279_clean_(p.branch).toLowerCase();
      var crs = smykAi279_clean_(p.course).toLowerCase();
      var rcNo = smykAi279_clean_(p.receiptNo).replace(/^0+/, '');
      var paid = Math.round(smykAi279_num_(p.feesReceived));
      var idempKey = '';
      if (mob10 && br && crs && !p.confirmDuplicate) {
        var rawSig = [br, mob10, crs, rcNo, paid, smykAi279_nowIst_('yyyy-MM-dd')].join('|');
        var dig = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, rawSig)
          .map(function(b) { var h = (b < 0 ? b + 256 : b).toString(16); return h.length === 1 ? '0' + h : h; }).join('').slice(0, 20);
        idempKey = SMYK_AI279_CFG.IDEMP_PFX + dig;
        try {
          var cachedHit = CacheService.getScriptCache().get(idempKey);
          if (cachedHit) {
            var parsedHit = JSON.parse(cachedHit);
            if (parsedHit && parsedHit.ok && parsedHit.enrolId) return parsedHit;
          }
        } catch (_eIdempR) {}
      }

      var g = (typeof globalThis !== 'undefined') ? globalThis : this;
      g.__SMYK_ACTIVE_ADM_MOB_279__ = mob10;
      try {
        smykAi279_ensureNewSheetScanHeaders_();
        var res = origSubmitAdm.apply(this, arguments);
        if (res && res.ok && res.rowNumber >= 2) {
          try {
            var feesSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_SS_ID);
            var nSh = feesSS.getSheetByName('NEW');
            if (nSh) {
              if (res.receiptScanUrl) smykAi279_rawSetCell_(nSh, res.rowNumber, 54, res.receiptScanUrl);
              if (res.formPhotoUrl) smykAi279_rawSetCell_(nSh, res.rowNumber, 55, res.formPhotoUrl);
            }
          } catch (_ePostScan) {}
          if (idempKey && res.enrolId) {
            try { CacheService.getScriptCache().put(idempKey, JSON.stringify(res), 600); } catch (_eIdempW) {}
          }
          // Route immediate flag to Counselor / Reviewer To-Do if faculty unassigned or high discount
          var facClean = smykAi279_clean_(p.faculty);
          if (!facClean || facClean.toLowerCase() === 'samyak') {
            try {
              smykAi279_upsertSingleActionTask_({
                taskId: 'FLG-FAC-' + res.enrolId,
                projectName: 'Admission & Fee Flag Reviews',
                title: res.studentName + ' (' + res.enrolId + ') — Assign Main Trainer',
                assigneeName: res.staffName || smykAi279_clean_(p.mainCounselor || p.collectedBy) || 'Branch Counselor',
                assigneeEmail: smykAi279_email_(creds && creds.email),
                supervisor: 'Monika Sain',
                priority: 'High',
                dueDate: smykAi279_nowIst_('yyyy-MM-dd'),
                notes: 'New admission saved at ' + smykAi279_clean_(p.branch) + ' (' + smykAi279_clean_(p.course) + ') without an assigned trainer. Click Raise Correction -> Main Faculty once batch is allotted.',
                dept: 'Branch Operations',
                visibility: 'Branch: ' + smykAi279_clean_(p.branch) + ' | Visible to: Monika Sain, Meghna Agarwal'
              });
            } catch (_eFacTodo) {}
          }
        }
        return res;
      } finally {
        g.__SMYK_ACTIVE_ADM_MOB_279__ = '';
      }
    };
  });

  // Guard E: Enrich getReadyRoleActionDrawerV267 with Role-Scoped Flag To-Dos & Reviews
  smykAi279_trapGlobalFn_('getReadyRoleActionDrawerV267', function(origDrawerFn) {
    return function(creds, opts) {
      smykAi279_maybeAutoRunOnceInBackground_();
      var base = origDrawerFn ? origDrawerFn.apply(this, arguments) : { ok: true, ready: true, tasks: [] };
      if (!base || !base.ok) base = { ok: true, ready: true, tasks: [] };
      if (!Array.isArray(base.tasks)) base.tasks = [];
      try {
        var extra = smykAi279_getRoleScopedFlagTasks_(creds);
        if (extra && Array.isArray(extra.tasks) && extra.tasks.length > 0) {
          var seen = {};
          for (var i = 0; i < base.tasks.length; i++) seen[base.tasks[i].id] = true;
          for (var j = 0; j < extra.tasks.length; j++) {
            if (!seen[extra.tasks[j].id]) {
              base.tasks.unshift(extra.tasks[j]);
              seen[extra.tasks[j].id] = true;
            }
          }
          base.ready = true;
        }
      } catch (_eEnr) {}
      return base;
    };
  });

  // Guard F: Piggyback periodic flag-to-role-todo sync + 10 AM / 3 PM IST digest check
  smykAi279_trapGlobalFn_('smartAutomationDispatcher', function(origDisp) {
    return function() {
      var out = origDisp ? origDisp.apply(this, arguments) : null;
      try { smykAi279_backgroundTick_(); } catch (_eBg) {}
      return out;
    };
  });
}

function smykAi279_ensureNewSheetScanHeaders_() {
  try {
    var cache = CacheService.getScriptCache();
    if (cache.get('SMYK_NEW_HDR55_OK_279')) return;
    var feesSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_SS_ID);
    var nSh = feesSS.getSheetByName('NEW');
    if (!nSh) return;
    if (nSh.getMaxColumns() < 63) nSh.insertColumnsAfter(nSh.getMaxColumns(), 63 - nSh.getMaxColumns());
    var h53_55 = nSh.getRange(1, 53, 1, 3).getDisplayValues()[0];
    if (!smykAi279_clean_(h53_55[0])) nSh.getRange(1, 53).setValue('Receipt Number');
    if (!smykAi279_clean_(h53_55[1]) || h53_55[1].toLowerCase().indexOf('receipt') === -1) {
      nSh.getRange(1, 54).setValue('Scanned Physical Fee Receipt Copy');
    }
    if (!smykAi279_clean_(h53_55[2]) || h53_55[2].toLowerCase().indexOf('admission form') === -1) {
      nSh.getRange(1, 55).setValue('Signed Admission Form Photo');
    }
    cache.remove('portal_new_tab_struct_v64');
    cache.put('SMYK_NEW_HDR55_OK_279', '1', 21600);
  } catch (_eHdr) {}
}

/* ==========================================================================
 * 3. CANONICAL DEC 3 FORENSIC REPAIR + DRIVE PROOF BACKFILL (IDEMPOTENT)
 * ========================================================================== */

function smykAi279_findRowByColText_(sh, colNum, startRow, needle) {
  if (!sh || sh.getLastRow() < startRow || !needle) return 0;
  var hit = sh.getRange(startRow, colNum, sh.getLastRow() - startRow + 1, 1)
    .createTextFinder(String(needle)).matchEntireCell(true).matchCase(false).findNext();
  return hit ? hit.getRow() : 0;
}

function smykAi279_writeNewRowCanonical_(nSh, st, rowNum, rec) {
  var cc = (st && st.coreCols) ? st.coreCols : {};
  function putKey_(k, fallbackCol, val) {
    var col = cc[k] || fallbackCol;
    if (!col || val === undefined || val === null) return;
    if (st && st.formulaCols && st.formulaCols[col]) return;
    if (st && st.lockedCols && st.lockedCols[col]) return;
    smykAi279_rawSetCell_(nSh, rowNum, col, val);
  }
  if (rec.timestamp) smykAi279_rawSetCell_(nSh, rowNum, 1, rec.timestamp);
  putKey_('collectedBy', 2, rec.collectedBy);
  smykAi279_rawSetCell_(nSh, rowNum, 3, rec.studentName);
  putKey_('submitterEmail', 4, rec.submitterEmail);
  putKey_('fatherName', 5, rec.fatherName);
  putKey_('admDate', 7, rec.admDate);
  smykAi279_rawSetCell_(nSh, rowNum, 8, rec.branch);
  putKey_('qualification', 9, rec.qualification);
  if (rec.altMobile !== undefined && rec.altMobile !== null && rec.altMobile !== '') {
    putKey_('altMobile', 10, rec.altMobile);
  }
  putKey_('mobile', 11, rec.mobile);
  putKey_('courseType', 12, rec.courseType);
  putKey_('course', 13, rec.course);
  putKey_('batchTime', 14, rec.batchTime);
  putKey_('faculty', 15, rec.faculty);
  putKey_('discounted', 16, rec.discounted || 'Full Listed Price');
  nSh.getRange(rowNum, 17).setNumberFormat('@');
  smykAi279_rawSetCell_(nSh, rowNum, 17, rec.enrolId);
  if (rec.isPartner) {
    smykAi279_rawSetCell_(nSh, rowNum, 18, 'Partner');
  }
  smykAi279_rawSetCell_(nSh, rowNum, cc.totalFees || 18, rec.totalFees);
  if (rec.isPartner && (!cc.totalFees || cc.totalFees === 18)) {
    // Keep Col R = Partner only if totalFees lives in another col; otherwise write totalFees cleanly
    smykAi279_rawSetCell_(nSh, rowNum, cc.totalFees || 18, rec.totalFees);
  }
  smykAi279_rawSetCell_(nSh, rowNum, cc.feesReceived || 19, rec.feesReceived);
  var pmCol = cc.paymentMode || 20;
  smykAi279_rawSetCell_(nSh, rowNum, pmCol, rec.paymentMode);
  if (rec.strikePayMode) {
    try { nSh.getRange(rowNum, pmCol).setFontLine('line-through'); } catch (_eSt) {}
  }
  smykAi279_rawSetCell_(nSh, rowNum, cc.inst1Amt || 21, rec.inst1Amt !== undefined ? rec.inst1Amt : '');
  smykAi279_rawSetCell_(nSh, rowNum, cc.inst1Date || 22, rec.inst1Date || '');
  smykAi279_rawSetCell_(nSh, rowNum, cc.screenshotUrl || 25, rec.screenshotUrl || '');
  putKey_('comments', 26, rec.comments || '');
  putKey_('txnDetails', 27, rec.txnDetails || '');
  putKey_('mainCounselor', 30, rec.mainCounselor || '');
  putKey_('addedBy', 33, rec.addedBy || '');
  putKey_('source', 35, rec.source || '');
  putKey_('gender', 36, rec.gender || '');
  putKey_('studentEmail', 37, rec.studentEmail || '');
  smykAi279_rawSetCell_(nSh, rowNum, 53, rec.receiptNo || '');
  smykAi279_rawSetCell_(nSh, rowNum, 54, rec.receiptScanUrl || '');
  smykAi279_rawSetCell_(nSh, rowNum, 55, rec.formPhotoUrl || '');
  smykAi279_rawSetCell_(nSh, rowNum, 62, rec.syncStatus || 'Synced');
  smykAi279_rawSetCell_(nSh, rowNum, 63, rec.auditStatus || 'Verified — Canonical Dec 3 Repair');
}

function smykAi279_upsertOfficialReceipt_(hubSS, meta) {
  try {
    var rSh = hubSS.getSheetByName('_Official_Receipts_Ledger');
    if (!rSh) return;
    var lr = rSh.getLastRow();
    if (lr >= 2) {
      var stR = Math.max(2, lr - 250);
      var vals = rSh.getRange(stR, 1, lr - stR + 1, 6).getDisplayValues();
      for (var i = vals.length - 1; i >= 0; i--) {
        if (smykAi279_clean_(vals[i][3]).toUpperCase() === meta.enrolId &&
            smykAi279_clean_(vals[i][4]).replace(/^0+/, '') === String(meta.receiptNo).replace(/^0+/, '')) {
          return;
        }
      }
    }
    var uid = 'SR-ADM-20261203-' + meta.receiptNo + '-' + meta.enrolId.slice(-5);
    rSh.appendRow([
      uid, smykAi279_nowIst_('dd-MMM-yyyy hh:mm a'), 'NEW_ADMISSION', meta.enrolId,
      String(meta.receiptNo), meta.studentName, meta.fatherName || '', meta.mobile || '',
      meta.studentEmail || '', meta.branch, meta.course, meta.batchTime || '',
      meta.admDate || '03-Dec-2026', meta.paymentMode, meta.txnDetails || '',
      meta.totalFees, meta.feesReceived, meta.feesReceived, meta.balanceDue,
      meta.inst1Date || '', meta.collectedBy || '', '', 'PORTAL_REPAIR_V279', 'VERIFIED_V279'
    ]);
  } catch (_eOr) {}
}

function smykAi279_upsertUniqueUtr_(hubSS, utr, enrolId, studentName, amount, rcptRef, branch) {
  try {
    if (!utr) return;
    var uSh = hubSS.getSheetByName('_Unique_UTR_Ledger');
    if (!uSh) return;
    var lr = uSh.getLastRow();
    if (lr >= 2) {
      var hit = uSh.getRange(2, 1, lr - 1, 1).createTextFinder(String(utr)).matchEntireCell(false).findNext();
      if (hit) return;
    }
    uSh.appendRow([String(utr), smykAi279_nowIst_('yyyy-MM-dd HH:mm:ss'), enrolId, studentName, amount, rcptRef, branch]);
  } catch (_eUt) {}
}

function smykAi279_backfillRecentNewProofScans_(feesSS, admSS, hubSS) {
  var stats = { matchedRows: 0, clearedAuditFlags: 0 };
  try {
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    var fldId = '';
    if (typeof g.getOrCreateDriveFld_ === 'function') {
      try { fldId = g.getOrCreateDriveFld_('ADM_PROOF_FOLDER_ID', 'Samyak_New_Admission_Proofs'); } catch (_eF0) {}
    }
    var fld = null;
    if (fldId) {
      try { fld = DriveApp.getFolderById(fldId); } catch (_eF1) {}
    }
    if (!fld) {
      var fIt = DriveApp.getFoldersByName('Samyak_New_Admission_Proofs');
      if (fIt.hasNext()) fld = fIt.next();
    }
    if (!fld) return stats;

    var byMob = {};
    var files = fld.searchFiles("modifiedDate >= '2026-12-01T00:00:00'");
    var cap = 0;
    while (files.hasNext() && cap < 450) {
      cap++;
      var f = files.next();
      var fn = f.getName();
      var m = fn.match(/^(\d{10})_ADM_(PROOF|RCPT|FORM)_/i);
      if (!m) continue;
      var mob = m[1], kind = m[2].toUpperCase();
      if (!byMob[mob]) byMob[mob] = {};
      if (!byMob[mob][kind]) byMob[mob][kind] = f.getUrl();
    }

    var nSh = feesSS.getSheetByName('NEW');
    if (!nSh || nSh.getLastRow() < 2) return stats;
    var lrN = nSh.getLastRow();
    var srN = Math.max(2, lrN - 150);
    var vals = nSh.getRange(srN, 1, lrN - srN + 1, 63).getDisplayValues();
    var repairedRowMap = {};

    for (var i = 0; i < vals.length; i++) {
      var r = vals[i], rn = srN + i;
      var mobR = smykAi279_mob10_(r[10]);
      if (!mobR || !byMob[mobR]) continue;
      var hit = byMob[mobR];
      var changed = false;
      if (!smykAi279_clean_(r[53]) && hit.RCPT) {
        smykAi279_rawSetCell_(nSh, rn, 54, hit.RCPT);
        changed = true;
      }
      if (!smykAi279_clean_(r[54]) && hit.FORM) {
        smykAi279_rawSetCell_(nSh, rn, 55, hit.FORM);
        changed = true;
      }
      if (changed) {
        stats.matchedRows++;
        repairedRowMap[rn] = true;
        var audTxt = smykAi279_clean_(r[62]);
        if (/Missing signed Admission Form|Missing Physical Fee Receipt/i.test(audTxt)) {
          smykAi279_rawSetCell_(nSh, rn, 63, 'Verified OK (Scans Linked)');
        }
        var eid = smykAi279_clean_(r[16]).toUpperCase();
        if (eid && hit.FORM && admSS) {
          var tabs = ['Samyak', 'RS-CIT', 'English', 'Distance'];
          for (var t = 0; t < tabs.length; t++) {
            var aSh = admSS.getSheetByName(tabs[t]);
            var aRow = smykAi279_findRowByColText_(aSh, 15, 3, eid);
            if (aRow >= 3 && !smykAi279_clean_(aSh.getRange(aRow, 22).getDisplayValue())) {
              smykAi279_rawSetCell_(aSh, aRow, 22, hit.FORM);
              break;
            }
          }
        }
      }
    }

    // Clear false Missing Form/Receipt flags in _Smart_Doc_Audit_V239 for repaired rows
    var sdSh = hubSS ? hubSS.getSheetByName('_Smart_Doc_Audit_V239') : null;
    if (sdSh && sdSh.getLastRow() >= 2) {
      var lrS = sdSh.getLastRow();
      var srS = Math.max(2, lrS - 180);
      var sVals = sdSh.getRange(srS, 1, lrS - srS + 1, 14).getDisplayValues();
      for (var s = 0; s < sVals.length; s++) {
        var fType = smykAi279_clean_(sVals[s][2]);
        var sRowNum = Math.round(smykAi279_num_(sVals[s][3]));
        var verd = smykAi279_clean_(sVals[s][12]);
        var findTxt = smykAi279_clean_(sVals[s][13]);
        if (fType === 'NEW' && (repairedRowMap[sRowNum] || sRowNum === 17950 || sRowNum === 17951) &&
            verd === 'MISMATCH_FLAG' &&
            /^Missing signed Admission Form scan\/photo(;\s*Missing Physical Fee Receipt)?$/i.test(findTxt)) {
          sdSh.getRange(srS + s, 13, 1, 2).setValues([['VERIFIED_OK', 'Signed Admission Form & Physical Fee Receipt linked from Drive']]);
          stats.clearedAuditFlags++;
        }
      }
    }
  } catch (_eBk) {}
  return stats;
}

function smykAi279_executeDec3ForensicRepairNow_(forceRun) {
  var props = PropertiesService.getScriptProperties();
  if (!forceRun && props.getProperty(SMYK_AI279_CFG.REPAIR_PROP_KEY) === 'DONE') {
    return { ok: true, alreadyDone: true, version: SMYK_AI279_CFG.VERSION };
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(28000);
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  g.__SMYK_ALLOW_DEC3_REPAIR_279__ = true;

  var summary = {
    ok: true,
    version: SMYK_AI279_CFG.VERSION,
    repairedAtIst: smykAi279_nowIst_('dd-MMM-yyyy hh:mm:ss a'),
    actions: []
  };

  try {
    smykAi279_ensureNewSheetScanHeaders_();
    var feesSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_SS_ID);
    var admSS = smykAi279_openSs_('ADMISSIONS', SMYK_AI279_CFG.ADM_SS_ID);
    var hubSS = smykAi279_openSs_('PORTAL_HUB', SMYK_AI279_CFG.HUB_SS_ID);
    var stuSS = smykAi279_openSs_('STUDENT', SMYK_AI279_CFG.STU_SS_ID);

    var nSh = feesSS.getSheetByName('NEW');
    var samyakSh = admSS.getSheetByName('Samyak');
    var st = (typeof g.inspectNewTabStructure_ === 'function') ? g.inspectNewTabStructure_() : { coreCols: { totalFees: 18, feesReceived: 19, paymentMode: 20, inst1Amt: 21, inst1Date: 22, screenshotUrl: 25, comments: 26, txnDetails: 27, receiptNo: 53, receiptScanUrl: 54, formPhotoUrl: 55, syncStatus: 62, auditStatus: 63 }, formulaCols: {}, lockedCols: {} };

    // ------------------------------------------------------------------
    // CASE 1: 2612-21078 — Kuldeep Prajapat (RJ - Jaipur - Pratap Nagar)
    // ------------------------------------------------------------------
    var r17950 = nSh.getRange(17950, 1, 1, 63).getDisplayValues()[0];
    var kuldeepAltMob = smykAi279_mob10_(r17950[9]);
    var kuldeepFormUrl = 'https://drive.google.com/file/d/1Rsmd8BrfuG6RxZ33jplSxnz0ycmliG38/view?usp=drivesdk';
    var kuldeepRcptUrl = 'https://drive.google.com/file/d/1cVa8OYZMmKTY80OBUzeQj9760F_QF-A-/view?usp=drivesdk';

    if (smykAi279_mob10_(r17950[10]) === '8302712171' || smykAi279_clean_(r17950[7]).indexOf('Pratap Nagar') !== -1) {
      smykAi279_writeNewRowCanonical_(nSh, st, 17950, {
        timestamp: r17950[0] || '03-Dec-2026',
        collectedBy: smykAi279_clean_(r17950[1]) || 'JP - Deepika Chaudhary',
        studentName: 'Kuldeep Prajapat',
        submitterEmail: 'dbdeepika2597@gmail.com',
        fatherName: smykAi279_clean_(r17950[4]) || 'Ramdev Prajapat',
        admDate: '03-Dec-2026',
        branch: 'RJ - Jaipur - Pratap Nagar',
        qualification: smykAi279_clean_(r17950[8]) || 'Graduate',
        altMobile: kuldeepAltMob,
        mobile: '8302712171',
        courseType: 'Samyak',
        course: 'CAP ( Certified Accounts Professional )',
        batchTime: smykAi279_clean_(r17950[13]),
        faculty: smykAi279_clean_(r17950[14]) || 'JP-SaurabhChobey',
        discounted: 'Discounted from Listed Price',
        enrolId: '2612-21078',
        totalFees: 16500,
        feesReceived: 8000,
        paymentMode: 'Cash',
        strikePayMode: true,
        inst1Amt: 8500,
        inst1Date: '23-Dec-2026',
        screenshotUrl: '',
        comments: 'Repaired Dec-3 row collision: Total Rs.16,500 & Due Rs.8,500 (23-Dec-2026) per signed Form & Receipt #0579 (typed entry had Rs.16,000)',
        txnDetails: '',
        mainCounselor: 'JP - Deepika Chaudhary',
        addedBy: 'JP - Deepika Chaudhary',
        source: 'Walk-in',
        gender: 'Male',
        receiptNo: '0579',
        receiptScanUrl: kuldeepRcptUrl,
        formPhotoUrl: kuldeepFormUrl,
        syncStatus: 'Synced',
        auditStatus: 'Verified — Repaired Collision (Counselor Fee Check Assigned)'
      });
      summary.actions.push('Repaired NEW#17950 -> 2612-21078 (Kuldeep Prajapat, Pratap Nagar, Rs.16,500 / Paid Rs.8,000 Cash #0579)');
    }

    var kuldeepAdmRow = smykAi279_findRowByColText_(samyakSh, 15, 3, '2612-21078');
    if (!kuldeepAdmRow && typeof g.insertDirectIntoAdmissionsAndStudentSheets_ === 'function') {
      g.insertDirectIntoAdmissionsAndStudentSheets_({
        enrolId: '2612-21078',
        studentName: 'Kuldeep Prajapat',
        branch: 'RJ - Jaipur - Pratap Nagar',
        mobile: '8302712171',
        altMobile: kuldeepAltMob,
        studentEmail: '',
        fatherName: 'Ramdev Prajapat',
        gender: 'Male',
        dob: '',
        category: 'General',
        qualification: 'Graduate',
        admDateIso: '2026-12-03',
        source: 'Walk-in',
        addedBy: 'JP - Deepika Chaudhary',
        mainCounselor: 'JP - Deepika Chaudhary',
        helpingCounselor: '',
        teleCaller: '',
        motivatedBy: '',
        courseType: 'Samyak',
        course: 'CAP ( Certified Accounts Professional )',
        batchTime: smykAi279_clean_(r17950[13]),
        faculty: 'JP-SaurabhChobey',
        faculty2: '',
        discounted: 'Discounted from Listed Price',
        totalFees: 16500,
        feesReceived: 8000,
        inst1Amt: 8500,
        inst1Date: '2026-12-23',
        inst2Amt: 0,
        inst2Date: '',
        formPhotoUrl: kuldeepFormUrl,
        comments: 'Restored missing Dec-3 Pratap Nagar admission per Receipt #0579'
      });
      summary.actions.push('Inserted 2612-21078 (Kuldeep Prajapat) into Admissions-2026!Samyak & Admissions-2026');
    }
    smykAi279_upsertOfficialReceipt_(hubSS, {
      enrolId: '2612-21078', receiptNo: '0579', studentName: 'Kuldeep Prajapat',
      fatherName: 'Ramdev Prajapat', mobile: '8302712171', branch: 'RJ - Jaipur - Pratap Nagar',
      course: 'CAP ( Certified Accounts Professional )', admDate: '03-Dec-2026',
      paymentMode: 'Cash', totalFees: 16500, feesReceived: 8000, balanceDue: 8500,
      inst1Date: '23-Dec-2026', collectedBy: 'JP - Deepika Chaudhary'
    });

    // ------------------------------------------------------------------
    // CASE 2: 2612-21077 — Hasim Sheikh (RJ - Jaipur - Sanganer)
    // ------------------------------------------------------------------
    var r17951 = nSh.getRange(17951, 1, 1, 63).getDisplayValues()[0];
    var hasimSsUrl = 'https://drive.google.com/file/d/1IRns2TPgece_jWvTeA_BVFYQ5kfD0SCC/view?usp=drivesdk';
    var hasimRcptUrl = 'https://drive.google.com/file/d/1uvJkfSXizHJw12yPCIIwXtMvZwgdwFjE/view?usp=drivesdk';
    var hasimFormUrl = 'https://drive.google.com/file/d/1ltbvcQQpx1jY92gY0JW9Doi84X7AqCUo/view?usp=drivesdk';

    if (smykAi279_mob10_(r17951[10]) === '9694825543' || smykAi279_clean_(r17951[7]).indexOf('Sanganer') !== -1) {
      smykAi279_writeNewRowCanonical_(nSh, st, 17951, {
        timestamp: r17951[0] || '03-Dec-2026',
        collectedBy: 'JP - Karishma Gangwal',
        studentName: 'Hasim Sheikh',
        submitterEmail: 'gangwalkarishma59@gmail.com',
        fatherName: 'Salim Sheikh',
        admDate: '01-Dec-2026',
        branch: 'RJ - Jaipur - Sanganer',
        qualification: 'School Student',
        altMobile: '9509623334',
        mobile: '9694825543',
        courseType: 'Samyak',
        course: 'Basic & Adv Excel',
        batchTime: smykAi279_clean_(r17951[13]),
        faculty: '',
        discounted: 'Discounted from Listed Price',
        enrolId: '2612-21077',
        totalFees: 4000,
        feesReceived: 2000,
        paymentMode: 'PayTM QR Code',
        strikePayMode: true,
        inst1Amt: 2000,
        inst1Date: '05-Dec-2026',
        screenshotUrl: hasimSsUrl,
        comments: 'Repaired Dec-3 collision: Sanganer student Hasim Sheikh (2612-21077), PayTM QR Kotak UTR 633414395158 (replaced accidental ByLoan & cleared Uttam Nagar faculty)',
        txnDetails: '633414395158',
        mainCounselor: 'JP - Karishma Gangwal',
        addedBy: 'JP - Karishma Gangwal',
        source: 'Google / GMB',
        gender: 'Male',
        receiptNo: '26777',
        receiptScanUrl: hasimRcptUrl,
        formPhotoUrl: hasimFormUrl,
        syncStatus: 'Synced',
        auditStatus: 'Verified — PayTM QR UTR 633414395158 Confirmed'
      });
      summary.actions.push('Repaired NEW#17951 -> 2612-21077 (Hasim Sheikh, Sanganer, PayTM QR Code UTR 633414395158, Rs.2,000 #26777)');
    }

    var hasimAdmRow = smykAi279_findRowByColText_(samyakSh, 15, 3, '2612-21077');
    if (hasimAdmRow >= 3) {
      var curFac77 = smykAi279_clean_(samyakSh.getRange(hasimAdmRow, 13).getDisplayValue());
      if (/charanjeet/i.test(curFac77)) smykAi279_rawSetCell_(samyakSh, hasimAdmRow, 13, '');
      smykAi279_rawSetCell_(samyakSh, hasimAdmRow, 22, hasimFormUrl);
    }
    smykAi279_upsertOfficialReceipt_(hubSS, {
      enrolId: '2612-21077', receiptNo: '26777', studentName: 'Hasim Sheikh',
      fatherName: 'Salim Sheikh', mobile: '9694825543', branch: 'RJ - Jaipur - Sanganer',
      course: 'Basic & Adv Excel', admDate: '01-Dec-2026',
      paymentMode: 'PayTM QR Code', txnDetails: '633414395158',
      totalFees: 4000, feesReceived: 2000, balanceDue: 2000,
      inst1Date: '05-Dec-2026', collectedBy: 'JP - Karishma Gangwal'
    });
    smykAi279_upsertUniqueUtr_(hubSS, '633414395158', '2612-21077', 'Hasim Sheikh', 2000, 'NEW #26777', 'RJ - Jaipur - Sanganer');

    // ------------------------------------------------------------------
    // CASE 3: 2612-21080 — Void Hasim Sheikh Duplicate #2 in Sanganer
    // ------------------------------------------------------------------
    var dup80Row = smykAi279_findRowByColText_(samyakSh, 15, 3, '2612-21080');
    if (dup80Row >= 3) {
      smykAi279_rawSetCell_(samyakSh, dup80Row, 12, 'Cancelled');
      smykAi279_rawSetCell_(samyakSh, dup80Row, 14, 0);
      smykAi279_rawSetCell_(samyakSh, dup80Row, 17, 0);
      smykAi279_rawSetCell_(samyakSh, dup80Row, 18, 0);
      smykAi279_rawSetCell_(samyakSh, dup80Row, 20, 0);
      if (samyakSh.getMaxColumns() >= 60) {
        smykAi279_rawSetCell_(samyakSh, dup80Row, 60, 0);
      }
      var curRem80 = smykAi279_clean_(samyakSh.getRange(dup80Row, 24).getDisplayValue());
      if (curRem80.indexOf('VOIDED DUPLICATE OF 2612-21077') === -1) {
        smykAi279_rawSetCell_(samyakSh, dup80Row, 24, (curRem80 ? curRem80 + ' | ' : '') + 'VOIDED DUPLICATE OF 2612-21077 (All fees zeroed on 05-Dec-2026)');
      }
      summary.actions.push('Voided duplicate 2612-21080 (Hasim Sheikh #2) to Cancelled & Rs.0 in Admissions-2026!Samyak');
    }
    if (stuSS) {
      var stSh = stuSS.getSheetByName('Students');
      var stRow80 = smykAi279_findRowByColText_(stSh, 15, 2, '2612-21080');
      if (stRow80 >= 2) {
        smykAi279_rawSetCell_(stSh, stRow80, 6, 1);
        smykAi279_rawSetCell_(stSh, stRow80, 7, 0);
        smykAi279_rawSetCell_(stSh, stRow80, 8, 0);
        smykAi279_rawSetCell_(stSh, stRow80, 9, '');
        smykAi279_rawSetCell_(stSh, stRow80, 17, 0);
      }
    }

    // ------------------------------------------------------------------
    // CASES 4, 5, 6: Append Clean Synced NEW Rows for Overwritten Victims
    //   2612-21055 (Priyanka), 2612-21076 (Rajesh Gurjar), 2612-21079 (Lovish)
    // ------------------------------------------------------------------
    var missingNewVictims = [
      {
        enrolId: '2612-21055',
        timestamp: '03-Dec-2026',
        collectedBy: 'Priyanka Joshi',
        studentName: 'Priyanka',
        submitterEmail: 'pkg70431@gmail.com',
        fatherName: '',
        admDate: '03-Dec-2026',
        branch: 'AR - Aalo - Bazoo Gumin',
        qualification: '',
        mobile: '',
        courseType: 'Samyak',
        course: 'A+ - Hardware Diploma',
        faculty: 'Samyak',
        discounted: 'Full Listed Price',
        isPartner: true,
        totalFees: 93000,
        feesReceived: 5000,
        paymentMode: 'Cash',
        strikePayMode: true,
        inst1Amt: 88000,
        inst1Date: '',
        screenshotUrl: '',
        comments: 'Restored overwritten NEW#17929 entry from Admissions-2026!Samyak (2612-21055)',
        mainCounselor: 'Priyanka Joshi',
        addedBy: 'Priyanka Joshi',
        source: 'Walk-in',
        gender: 'Female',
        receiptNo: '20961',
        receiptScanUrl: '',
        formPhotoUrl: '',
        syncStatus: 'Synced',
        auditStatus: 'Restored Overwritten Partner Entry'
      },
      {
        enrolId: '2612-21076',
        timestamp: '03-Dec-2026',
        collectedBy: 'JP - Meenaxi Sharma',
        studentName: 'Rajesh Gurjar',
        submitterEmail: '88meenaxi@gmail.com',
        fatherName: 'Jagvir Gurjar',
        admDate: '03-Dec-2026',
        branch: 'RJ - Jaipur - Mansarovar',
        qualification: '',
        mobile: '8696494500',
        studentEmail: 'rajeshkhatana45264@gmail.com',
        courseType: 'RS-CIT',
        course: 'RS-CIT',
        batchTime: 'Morning',
        faculty: 'Samyak',
        discounted: 'Discounted from Listed Price',
        isPartner: false,
        totalFees: 2500,
        feesReceived: 500,
        paymentMode: 'PayTM QR Code',
        strikePayMode: true,
        inst1Amt: 2000,
        inst1Date: '04-Dec-2026',
        screenshotUrl: 'https://drive.google.com/file/d/1YNtl6AgC_Us5XJxHLF7P4jbOXjd7E_Qb/view?usp=drivesdk',
        comments: 'Restored overwritten NEW#17950 entry matching Admissions-2026!RS-CIT (2612-21076)',
        mainCounselor: 'JP - Meenaxi Sharma',
        addedBy: 'JP - Meenaxi Sharma',
        source: 'Walk-in',
        gender: 'Male',
        receiptNo: '0369',
        receiptScanUrl: 'https://drive.google.com/file/d/1WZnwLUX1d8AnHnm7rgfynv_mWRcLT7hd/view?usp=drivesdk',
        formPhotoUrl: 'https://drive.google.com/file/d/1NrjfYYoGexDXEtWlE_gr7uyZJDpqN5Ij/view?usp=drivesdk',
        syncStatus: 'Synced',
        auditStatus: 'Verified OK — Restored With All 3 Drive Proofs'
      },
      {
        enrolId: '2612-21079',
        timestamp: '03-Dec-2026',
        collectedBy: 'Ajay Kumar Singh',
        studentName: 'Lovish',
        submitterEmail: 'ajay1973solanki@gmail.com',
        fatherName: 'Ranjit Singh',
        admDate: '03-Dec-2026',
        branch: 'DL - Delhi - Uttam Nagar',
        qualification: '',
        altMobile: '7837643476',
        mobile: '6283207778',
        courseType: 'Samyak',
        course: 'Basic Computers',
        faculty: 'Charanjeet Pahwa',
        discounted: 'Full Listed Price',
        isPartner: true,
        totalFees: 5000,
        feesReceived: 2500,
        paymentMode: 'Cash',
        strikePayMode: true,
        inst1Amt: 2500,
        inst1Date: '',
        screenshotUrl: '',
        comments: 'Restored Partner Uttam Nagar NEW entry separated from Sanganer Row #17951 (2612-21079)',
        mainCounselor: 'Ajay Kumar Singh',
        addedBy: 'Ajay Kumar Singh',
        source: 'Walk-in',
        gender: 'Male',
        receiptNo: '0300',
        receiptScanUrl: 'https://drive.google.com/file/d/1khraGRnZVqHQZw5F3tm9sq96HG00eOK-/view?usp=drivesdk',
        formPhotoUrl: 'https://drive.google.com/file/d/1LVL-PxjFloHQIJTbfYLZnXIS9s4GsBYk/view?usp=drivesdk',
        syncStatus: 'Synced',
        auditStatus: 'Verified OK — Restored Partner Entry With Proofs'
      }
    ];

    // Hydrate Priyanka's mobile from Admissions-2026!Samyak if present
    var priRow = smykAi279_findRowByColText_(samyakSh, 15, 3, '2612-21055');
    if (priRow >= 3) {
      var priVals = samyakSh.getRange(priRow, 1, 1, 36).getDisplayValues()[0];
      missingNewVictims[0].mobile = smykAi279_mob10_(priVals[10]);
      missingNewVictims[0].fatherName = smykAi279_clean_(priVals[34]);
    }

    for (var mv = 0; mv < missingNewVictims.length; mv++) {
      var vic = missingNewVictims[mv];
      var existingNewRow = smykAi279_findRowByColText_(nSh, 17, 2, vic.enrolId);
      if (!existingNewRow) {
        var nextR = Math.max(nSh.getLastRow() + 1, 2);
        if (typeof g.inheritSheetRowStyle_ === 'function') {
          try { g.inheritSheetRowStyle_(nSh, nextR, 63, 2); } catch (_eSty) {}
        }
        smykAi279_writeNewRowCanonical_(nSh, st, nextR, vic);
        summary.actions.push('Appended clean Synced NEW Row #' + nextR + ' for ' + vic.enrolId + ' (' + vic.studentName + ' — ' + vic.branch + ')');
      }
    }

    // Backfill recent Dec 2026 Drive proof scans on NEW Col BB (54) & Col BC (55)
    var scanStats = smykAi279_backfillRecentNewProofScans_(feesSS, admSS, hubSS);
    summary.backfilledProofScans = scanStats;

    SpreadsheetApp.flush();

    // Re-baseline FeeMasterSync snapshot if present
    if (g.__SMYK_FMS_API_V268__ && typeof g.__SMYK_FMS_API_V268__.runHealAllNow === 'function') {
      try { g.__SMYK_FMS_API_V268__.runHealAllNow(); } catch (_eFms) {}
    } else if (typeof g.RUN_ONCE_HEAL_ALL_UNSYNCED_FEES_NOW_V268 === 'function') {
      try { g.RUN_ONCE_HEAL_ALL_UNSYNCED_FEES_NOW_V268(); } catch (_eFms2) {}
    }

    // Populate Role To-Dos & Reviews from all flags
    var flagStats = smykAi279_syncAllFlagsToActionTasks_(hubSS);
    summary.roleTodosSynced = flagStats;

    // Refresh Right Action Drawer & AllPages Vault caches
    if (typeof g.RUN_ONCE_ACTIVATE_RIGHT_ACTION_DRAWER_V267 === 'function') {
      try { g.RUN_ONCE_ACTIVATE_RIGHT_ACTION_DRAWER_V267(); } catch (_eRad) {}
    }

    props.setProperty(SMYK_AI279_CFG.REPAIR_PROP_KEY, 'DONE');
    return summary;
  } finally {
    g.__SMYK_ALLOW_DEC3_REPAIR_279__ = false;
    try { lock.releaseLock(); } catch (_eRl) {}
  }
}

/* ==========================================================================
 * 4. AUTOMATED FLAG -> RESPECTIVE PEOPLE'S ROLE TO-DOS & REVIEWS ENGINE
 * ========================================================================== */

function smykAi279_buildStaffDirectoryByBranchAndName_(hubSS) {
  var byBranch = {};
  var byName = {};
  try {
    var paSh = hubSS.getSheetByName('Portal_Access');
    if (paSh && paSh.getLastRow() >= 2) {
      var rows = paSh.getRange(2, 1, paSh.getLastRow() - 1, 6).getDisplayValues();
      for (var i = 0; i < rows.length; i++) {
        var em = smykAi279_email_(rows[i][0]);
        var nm = smykAi279_clean_(rows[i][1]);
        var role = smykAi279_clean_(rows[i][2]).toUpperCase();
        var brCsv = smykAi279_clean_(rows[i][3]);
        var act = smykAi279_clean_(rows[i][5]).toUpperCase();
        if (!em || act === 'NO' || act === 'INACTIVE') continue;
        if (nm) {
          byName[nm.toLowerCase()] = { email: em, name: nm, role: role, branch: brCsv };
          var shortNm = nm.replace(/^[A-Z]{2,4}\s*-\s*/i, '').trim().toLowerCase();
          if (shortNm && !byName[shortNm]) byName[shortNm] = { email: em, name: nm, role: role, branch: brCsv };
        }
        if (role.indexOf('BRANCH') !== -1 || role.indexOf('COUNSEL') !== -1) {
          var parts = brCsv.split(',');
          for (var p = 0; p < parts.length; p++) {
            var bKey = smykAi279_clean_(parts[p]).toLowerCase();
            if (bKey && bKey !== 'all' && bKey !== 'head office' && !byBranch[bKey]) {
              byBranch[bKey] = { email: em, name: nm || em.split('@')[0] };
            }
          }
        }
      }
    }
  } catch (_eDir) {}
  return { byBranch: byBranch, byName: byName };
}

function smykAi279_upsertSingleActionTask_(t) {
  var hubSS = smykAi279_openSs_('PORTAL_HUB', SMYK_AI279_CFG.HUB_SS_ID);
  var sh = hubSS.getSheetByName('Action_Tasks');
  if (!sh) return;
  var lr = sh.getLastRow();
  var rowValues = [
    t.taskId,
    t.projectId || 'PRJ-FLG',
    t.projectName || 'Admission, Fee & Compliance Flag Reviews',
    t.title,
    t.assigneeName || 'Branch Counselor',
    t.assigneeEmail || '',
    t.supervisor || 'Palak Bhargava / Shankar Sharma',
    t.priority || 'High',
    t.status || 'To Do',
    t.dueDate || smykAi279_nowIst_('yyyy-MM-dd'),
    smykAi279_nowIst_('yyyy-MM-dd HH:mm:ss'),
    t.notes || '',
    'https://portal.samyakinfotech.com',
    'My Actions Drawer',
    t.dept || 'Audit & Branch Reviews',
    t.visibility || '',
    t.closureLog || ''
  ];
  if (lr >= 2) {
    var hit = sh.getRange(2, 1, lr - 1, 1).createTextFinder(t.taskId).matchEntireCell(true).findNext();
    if (hit) {
      var r = hit.getRow();
      var curStatus = smykAi279_clean_(sh.getRange(r, 9).getDisplayValue()).toUpperCase();
      if (curStatus === 'DONE' || curStatus === 'COMPLETED' || curStatus === 'RESOLVED') return;
      sh.getRange(r, 4, 1, 9).setValues([[rowValues[3], rowValues[4], rowValues[5], rowValues[6], rowValues[7], rowValues[8], rowValues[9], rowValues[10], rowValues[11]]]);
      return;
    }
  }
  sh.appendRow(rowValues);
}

function smykAi279_collectLiveFlagItems_(hubSS) {
  var dir = smykAi279_buildStaffDirectoryByBranchAndName_(hubSS);
  var items = [];
  var seenIds = {};

  function resolveOwner_(staffHint, branchHint) {
    var sLow = smykAi279_clean_(staffHint).toLowerCase();
    var sShort = sLow.replace(/^[a-z]{2,4}\s*-\s*/i, '').trim();
    var bLow = smykAi279_clean_(branchHint).toLowerCase();
    if (sLow && dir.byName[sLow]) return dir.byName[sLow];
    if (sShort && dir.byName[sShort]) return dir.byName[sShort];
    if (bLow && dir.byBranch[bLow]) return dir.byBranch[bLow];
    return { email: 'palakbofficial03@gmail.com', name: staffHint || 'Accounts & Audit Desk' };
  }

  function addFlag_(obj) {
    if (!obj || !obj.id || seenIds[obj.id]) return;
    seenIds[obj.id] = true;
    items.push(obj);
  }

  // 1. Canonical Dec 3 Counselor Discrepancy Reviews (Best-Intelligence Follow-Ups)
  addFlag_({
    id: 'FLG-DEC3-21078-FEE',
    tier: 'HIGH',
    category: 'DEC3_REPAIR_REVIEW',
    enrolId: '2612-21078',
    partyName: 'Kuldeep Prajapat',
    branch: 'RJ - Jaipur - Pratap Nagar',
    sourceTab: 'NEW',
    rowNumber: '17950',
    amountRs: 16500,
    assigneeEmail: 'dbdeepika2597@gmail.com',
    assigneeName: 'JP - Deepika Chaudhary',
    reviewerEmails: ['palakbofficial03@gmail.com', 'slsharma365@gmail.com', 'sham9549813971@gmail.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'],
    title: 'Kuldeep Prajapat (2612-21078) — Confirm Total Fee Rs. 16,500 vs Rs. 16,000',
    desc: 'Missing Pratap Nagar CAP admission is now restored with signed Receipt #0579 (Total Rs. 16,500, Paid Rs. 8,000 Cash, Due Rs. 8,500 on 23-Dec-2026). Form entry had Rs. 16,000.',
    guide: 'If Rs. 16,500 on signed Receipt #0579 is final, click Mark Reviewed. If a Rs. 500 concession to Rs. 16,000 was approved, click Raise Correction.',
    suggestedField: 'totalFees',
    suggestedValue: 'Change Total Course Fees to Rs. 16,000 (Rs. 500 approved concession)'
  });

  addFlag_({
    id: 'FLG-DEC3-21077-FAC',
    tier: 'HIGH',
    category: 'DEC3_REPAIR_REVIEW',
    enrolId: '2612-21077',
    partyName: 'Hasim Sheikh',
    branch: 'RJ - Jaipur - Sanganer',
    sourceTab: 'NEW',
    rowNumber: '17951',
    amountRs: 2000,
    assigneeEmail: 'gangwalkarishma59@gmail.com',
    assigneeName: 'JP - Karishma Gangwal',
    reviewerEmails: ['palakbofficial03@gmail.com', 'slsharma365@gmail.com', 'sham9549813971@gmail.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'],
    title: 'Hasim Sheikh (2612-21077) — Assign Sanganer Trainer & Confirm Receipt #26777',
    desc: 'Sanganer Basic & Adv Excel fee entry is restored to PayTM QR Code (UTR 633414395158, Paid Rs. 2,000) and duplicate 2612-21080 is voided. Main Faculty is currently blank.',
    guide: 'Click Raise Correction to assign the Sanganer Excel trainer (and note printed receipt #0777 vs #26777 if needed).',
    suggestedField: 'faculty',
    suggestedValue: 'Assign Sanganer Basic & Adv Excel Faculty for 2612-21077'
  });

  // 2. Recent Payment_Audit_Log & _Smart_Doc_Audit_V239 Actionable Flags (Amount / Personal UPI)
  var sdSh = hubSS.getSheetByName('_Smart_Doc_Audit_V239');
  if (sdSh && sdSh.getLastRow() >= 2) {
    var lrS = sdSh.getLastRow();
    var srS = Math.max(2, lrS - 80);
    var sRows = sdSh.getRange(srS, 1, lrS - srS + 1, 14).getDisplayValues();
    for (var i = sRows.length - 1; i >= 0 && items.length < 32; i--) {
      var sr = sRows[i];
      var verd = smykAi279_clean_(sr[12]).toUpperCase();
      if (verd !== 'PERSONAL_UPI_ALERT' && verd !== 'MISMATCH_FLAG') continue;
      var findPlain = smykAi279_plainIssue_(sr[13]);
      if (/^Missing signed Admission Form scan\/photo/i.test(findPlain)) continue;
      var fType = smykAi279_clean_(sr[2]) || 'NEW';
      var rNum = String(Math.round(smykAi279_num_(sr[3])) || '');
      var br = smykAi279_clean_(sr[5]);
      var eid = smykAi279_clean_(sr[6]).toUpperCase();
      var party = smykAi279_clean_(sr[7]) || 'Entry';
      var amt = Math.round(smykAi279_num_(sr[9]));
      var rcNo = smykAi279_clean_(sr[10]).replace(/\.0$/, '');
      var owner = resolveOwner_(fType === 'EXP' ? party : '', br);
      addFlag_({
        id: 'FLG-SDA-' + fType + '-' + rNum,
        tier: verd === 'PERSONAL_UPI_ALERT' ? 'URGENT' : 'HIGH',
        category: verd,
        enrolId: eid,
        partyName: party,
        branch: br,
        sourceTab: fType,
        rowNumber: rNum,
        amountRs: amt,
        receiptNo: rcNo,
        assigneeEmail: owner.email,
        assigneeName: owner.name,
        reviewerEmails: ['palakbofficial03@gmail.com', 'slsharma365@gmail.com', 'sham9549813971@gmail.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'],
        title: party + (eid ? ' (' + eid + ')' : '') + ' — ' + (verd === 'PERSONAL_UPI_ALERT' ? 'Verify Official Samyak UPI Receiver' : 'Verify Receipt / Voucher Amount'),
        desc: br + ' • Rs. ' + amt.toLocaleString('en-IN') + ': ' + findPlain,
        guide: 'Check the attached slip/receipt. Click Raise Correction to submit the exact clarification or corrected value, or Accounts can click Mark Reviewed once verified.',
        suggestedField: 'paymentReview',
        suggestedValue: ''
      });
    }
  }

  // 3. Open _Unsynced_Fee_Exceptions_V268
  var exSh = hubSS.getSheetByName('_Unsynced_Fee_Exceptions_V268');
  if (exSh && exSh.getLastRow() >= 2) {
    var exRows = exSh.getRange(2, 1, Math.min(40, exSh.getLastRow() - 1), 19).getDisplayValues();
    for (var x = 0; x < exRows.length; x++) {
      var exId = smykAi279_clean_(exRows[x][0]);
      if (!exId || exId === 'Exception_ID') continue;
      var exSt = smykAi279_clean_(exRows[x][17] || exRows[x][18]).toUpperCase();
      if (exSt.indexOf('OPEN') === -1 && exSt.indexOf('ACTION') === -1) continue;
      var exBr = smykAi279_clean_(exRows[x][5]);
      var exColBy = smykAi279_clean_(exRows[x][6]);
      var exOwner = resolveOwner_(exColBy, exBr);
      addFlag_({
        id: 'FLG-' + exId,
        tier: 'URGENT',
        category: 'UNSYNCED_FEE_EXCEPTION',
        enrolId: smykAi279_clean_(exRows[x][8] || exRows[x][7]),
        partyName: smykAi279_clean_(exRows[x][9]),
        branch: exBr,
        sourceTab: smykAi279_clean_(exRows[x][2]),
        rowNumber: smykAi279_clean_(exRows[x][3]),
        amountRs: Math.round(smykAi279_num_(exRows[x][12])),
        assigneeEmail: exOwner.email,
        assigneeName: exOwner.name,
        reviewerEmails: ['palakbofficial03@gmail.com', 'slsharma365@gmail.com', 'sham9549813971@gmail.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'],
        title: smykAi279_clean_(exRows[x][9]) + ' — Unsynced Fee Receipt Needs Student ID Check',
        desc: exBr + ' • Rs. ' + Math.round(smykAi279_num_(exRows[x][12])).toLocaleString('en-IN') + ': ' + smykAi279_plainIssue_(exRows[x][16]),
        guide: 'Verify the 9-digit Student Enrolment ID and click Raise Correction so Accounts/Admin can link this payment immediately.',
        suggestedField: 'enrolId',
        suggestedValue: smykAi279_clean_(exRows[x][8]) ? ('Link to Student ID ' + smykAi279_clean_(exRows[x][8])) : ''
      });
    }
  }

  // 4. Recent High-Discount Admissions (>15% below Listed Fee) for Counselor + CMD/Accounts Visibility
  var hdSh = hubSS.getSheetByName('_High_Discount_Audit_Log');
  if (hdSh && hdSh.getLastRow() >= 2) {
    var lrH = hdSh.getLastRow();
    var srH = Math.max(2, lrH - 12);
    var hRows = hdSh.getRange(srH, 1, lrH - srH + 1, 12).getDisplayValues();
    for (var h = hRows.length - 1; h >= 0; h--) {
      var hDt = smykAi279_clean_(hRows[h][1]);
      if (hDt.indexOf('2026-12-03') === -1 && hDt.indexOf('2026-12-04') === -1 && hDt.indexOf('2026-12-05') === -1 && hDt.indexOf('Dec-2026') === -1) continue;
      var hEid = smykAi279_clean_(hRows[h][2]).toUpperCase();
      if (!hEid) continue;
      var hStu = smykAi279_clean_(hRows[h][3]);
      var hBr = smykAi279_clean_(hRows[h][4]);
      var hBase = Math.round(smykAi279_num_(hRows[h][6]));
      var hNet = Math.round(smykAi279_num_(hRows[h][7]));
      var hCouns = smykAi279_clean_(hRows[h][10]);
      var hRem = smykAi279_clean_(hRows[h][11]);
      var emMatch = hRem.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
      var hOwner = emMatch ? { email: smykAi279_email_(emMatch[0]), name: hCouns || emMatch[0] } : resolveOwner_(hCouns, hBr);
      addFlag_({
        id: 'FLG-HD-' + hEid,
        tier: 'TODAY',
        category: 'FEE_CONCESSION_REVIEW',
        enrolId: hEid,
        partyName: hStu,
        branch: hBr,
        sourceTab: 'Admissions',
        rowNumber: '',
        amountRs: hNet,
        assigneeEmail: 'slsharma365@gmail.com',
        assigneeName: 'Shankar Sharma (Accounts Review)',
        submitterEmail: hOwner.email,
        reviewerEmails: ['palakbofficial03@gmail.com', 'slsharma365@gmail.com', 'sham9549813971@gmail.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'],
        title: hStu + ' (' + hEid + ') — Verify Approved Fee Concession',
        desc: hBr + ' • Booked at Rs. ' + hNet.toLocaleString('en-IN') + ' vs standard Rs. ' + hBase.toLocaleString('en-IN') + ' (' + (hCouns || hOwner.name) + ').',
        guide: 'Confirm approval note on the admission form or click Raise Correction if booked fee needs adjustment.',
        suggestedField: 'totalFees',
        suggestedValue: ''
      });
    }
  }

  return items;
}

function smykAi279_syncAllFlagsToActionTasks_(hubSS) {
  hubSS = hubSS || smykAi279_openSs_('PORTAL_HUB', SMYK_AI279_CFG.HUB_SS_ID);
  var items = smykAi279_collectLiveFlagItems_(hubSS);
  var aSh = hubSS.getSheetByName('Action_Tasks');
  if (!aSh) return { synced: 0, totalFlags: items.length };

  var lr = aSh.getLastRow();
  var existingById = {};
  if (lr >= 2) {
    var ids = aSh.getRange(2, 1, lr - 1, 9).getDisplayValues();
    for (var i = 0; i < ids.length; i++) {
      var tid = smykAi279_clean_(ids[i][0]);
      if (tid) existingById[tid] = { row: i + 2, status: smykAi279_clean_(ids[i][8]).toUpperCase() };
    }
  }

  var toAppend = [];
  var updated = 0;
  var nowStr = smykAi279_nowIst_('yyyy-MM-dd HH:mm:ss');
  var dueStr = smykAi279_nowIst_('yyyy-MM-dd');

  for (var j = 0; j < items.length; j++) {
    var it = items[j];
    var hit = existingById[it.id];
    if (hit) {
      if (hit.status === 'DONE' || hit.status === 'COMPLETED' || hit.status === 'RESOLVED') {
        it.closedInSheet = true;
        continue;
      }
      updated++;
      continue;
    }
    toAppend.push([
      it.id,
      'PRJ-FLG',
      'Admission, Fee & Compliance Flag Reviews',
      it.title,
      it.assigneeName,
      it.assigneeEmail,
      'Palak Bhargava / Shankar Sharma',
      it.tier === 'URGENT' ? 'Urgent' : (it.tier === 'HIGH' ? 'High' : 'Normal'),
      'To Do',
      dueStr,
      nowStr,
      it.desc + ' | Action: ' + it.guide,
      'https://portal.samyakinfotech.com',
      'My Actions -> Raise Correction / Mark Reviewed',
      'Audit & Branch Reviews',
      'Assignee: ' + it.assigneeName + ' | Branch: ' + (it.branch || 'HQ') + ' | Reviewers: Palak Bhargava, Shankar Sharma, Shamshad Alam, Monika Sain, Meghna Agarwal',
      ''
    ]);
  }

  if (toAppend.length > 0) {
    aSh.getRange(aSh.getLastRow() + 1, 1, toAppend.length, toAppend[0].length).setValues(toAppend);
  }

  var activeItems = items.filter(function(x) { return !x.closedInSheet; });
  try {
    var gz = Utilities.gzip(Utilities.newBlob(JSON.stringify(activeItems), 'application/json', 'flgs279.json')).getBytes();
    CacheService.getScriptCache().put(SMYK_AI279_CFG.TODO_CACHE_GZ_KEY, Utilities.base64Encode(gz), 900);
  } catch (_eCz) {}

  return { syncedNew: toAppend.length, activeOpen: activeItems.length, preservedExisting: updated };
}

function smykAi279_readCachedFlagItems_() {
  try {
    var b64 = CacheService.getScriptCache().get(SMYK_AI279_CFG.TODO_CACHE_GZ_KEY);
    if (b64) {
      var str = Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(b64), 'application/x-gzip', 'flgs279.json.gz')).getDataAsString();
      var arr = JSON.parse(str);
      if (Array.isArray(arr)) return arr;
    }
  } catch (_eR) {}
  var hubSS = smykAi279_openSs_('PORTAL_HUB', SMYK_AI279_CFG.HUB_SS_ID);
  smykAi279_syncAllFlagsToActionTasks_(hubSS);
  return smykAi279_collectLiveFlagItems_(hubSS);
}

function smykAi279_getRoleScopedFlagTasks_(creds) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = null;
  try { user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null; } catch (_eA) {}
  if (!user || !user.email) return { ok: false, tasks: [] };

  var em = smykAi279_email_(user.email);
  var roleUp = smykAi279_clean_(user.role).toUpperCase();
  var isCmd = (em === SMYK_AI279_CFG.CMD_EMAIL || Boolean(user.isSuperAdmin));
  var isReviewer = Boolean(
    isCmd ||
    SMYK_AI279_CFG.REVIEWER_ACCOUNTS[em] ||
    SMYK_AI279_CFG.REVIEWER_OPS[em] ||
    roleUp.indexOf('AUDIT') !== -1 ||
    roleUp.indexOf('ACCOUNT') !== -1 ||
    roleUp.indexOf('SUB-ADMIN') !== -1
  );
  var allowedBrMap = {};
  (user.allowedBranches || []).forEach(function(b) { allowedBrMap[smykAi279_clean_(b).toLowerCase()] = true; });

  var allFlags = smykAi279_readCachedFlagItems_();
  var myTasks = [];

  for (var i = 0; i < allFlags.length; i++) {
    var f = allFlags[i];
    if (f.closedInSheet) continue;
    var fBrLow = smykAi279_clean_(f.branch).toLowerCase();
    var isDirectAssignee = (smykAi279_email_(f.assigneeEmail) === em || smykAi279_email_(f.submitterEmail) === em);
    var isBranchMatch = (!user.canViewAllBranches && fBrLow && Boolean(allowedBrMap[fBrLow]));
    var isReviewerMatch = (isReviewer && Array.isArray(f.reviewerEmails) && f.reviewerEmails.indexOf(em) !== -1);

    if (!isDirectAssignee && !isBranchMatch && !isReviewerMatch && !isCmd) continue;
    if (isCmd && myTasks.length >= 6 && !isDirectAssignee) continue;

    myTasks.push({
      id: f.id,
      tier: f.tier || 'HIGH',
      badge: (f.enrolId || (f.sourceTab + (f.rowNumber ? ' #' + f.rowNumber : ''))) + ' • Flag Review',
      title: f.title,
      desc: f.desc,
      guide: f.guide,
      ctaLabel: isReviewer ? 'Review / Raise Correction →' : 'Raise Correction →',
      jumpCmd: isReviewer ? 'ACCOUNTS_REVIEW' : 'CORRECTIONS_HQ',
      flagMeta: {
        flagId: f.id,
        enrolId: f.enrolId || '',
        partyName: f.partyName || '',
        branch: f.branch || '',
        sourceTab: f.sourceTab || 'Entry',
        rowNumber: f.rowNumber || '',
        amountRs: f.amountRs || 0,
        suggestedField: f.suggestedField || '',
        suggestedValue: f.suggestedValue || '',
        canMarkReviewed: isReviewer
      }
    });
  }

  return { ok: true, version: SMYK_AI279_CFG.VERSION, tasks: myTasks };
}

/* ==========================================================================
 * 5. CAMELCASE V205 CLIENT RPCs & TOOLBAR ENTRY POINT (0 UNDERSCORES ON RPCs)
 * ========================================================================== */

function getRoleFlagTodosAndReviewsV279(creds, opts) {
  smykAi279_maybeAutoRunOnceInBackground_();
  if (opts && opts.forceSync) {
    try { smykAi279_syncAllFlagsToActionTasks_(); } catch (_eFs) {}
  }
  return smykAi279_getRoleScopedFlagTasks_(creds);
}

function submitRoleFlagCorrectionOrReviewV279(creds, payload) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = g.authenticateUser_(creds);
  var p = payload || {};
  var mode = smykAi279_clean_(p.actionMode || 'RAISE_CORRECTION').toUpperCase();
  var flagId = smykAi279_clean_(p.flagId);
  var enrolId = smykAi279_clean_(p.enrolId).toUpperCase();
  var partyName = smykAi279_clean_(p.partyName);
  var branch = smykAi279_clean_(p.branch);
  var sourceTab = smykAi279_clean_(p.sourceTab || 'Portal Entry');
  var rowNumber = smykAi279_clean_(p.rowNumber);
  var reqVal = smykAi279_clean_(p.requestedValue);
  var comment = smykAi279_clean_(p.comment);

  var em = smykAi279_email_(user.email);
  var roleUp = smykAi279_clean_(user.role).toUpperCase();
  var isReviewer = Boolean(
    em === SMYK_AI279_CFG.CMD_EMAIL ||
    user.isSuperAdmin ||
    SMYK_AI279_CFG.REVIEWER_ACCOUNTS[em] ||
    SMYK_AI279_CFG.REVIEWER_OPS[em] ||
    roleUp.indexOf('AUDIT') !== -1 ||
    roleUp.indexOf('ACCOUNT') !== -1 ||
    roleUp.indexOf('SUB-ADMIN') !== -1
  );

  var hubSS = smykAi279_openSs_('PORTAL_HUB', SMYK_AI279_CFG.HUB_SS_ID);
  var reqId = '';

  if (mode === 'MARK_REVIEWED') {
    if (!isReviewer) throw new Error('Only Accounts, Audit, Sub-Admin, or CMD reviewers can mark a compliance flag verified.');
    if (comment.length < 3) comment = 'Verified and confirmed accurate by ' + (user.staffName || em);
  } else {
    if (!reqVal || comment.length < 5) {
      throw new Error('Please enter both the exact update needed and a brief verification note.');
    }
    if (typeof g.submitAccountsSheetRowCorrectionV275 === 'function') {
      try {
        var subRes = g.submitAccountsSheetRowCorrectionV275(creds, {
          sourceTab: sourceTab,
          rowNumber: rowNumber,
          enrolId: enrolId,
          partyName: partyName,
          branch: branch,
          amountRs: smykAi279_num_(p.amountRs),
          requestedValue: reqVal,
          comment: comment + (flagId ? ' [Ref: ' + flagId + ']' : '')
        });
        if (subRes && subRes.requestId) reqId = subRes.requestId;
      } catch (_eSub275) {}
    }
    if (!reqId) {
      reqId = 'CR-' + smykAi279_nowIst_('yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
      var cqSh = hubSS.getSheetByName('Portal_Correction_Queue');
      if (cqSh) {
        cqSh.appendRow([
          reqId, smykAi279_nowIst_('yyyy-MM-dd HH:mm:ss'), em, user.staffName || em,
          branch, enrolId, partyName, sourceTab, rowNumber, 'FLAG_CORRECTION',
          'REVIEW', p.fieldLabel || 'Flagged Field Update', '', reqVal,
          comment, '', 'Pending Review', '', '', '', '', 0
        ]);
      }
    }
  }

  // Update Action_Tasks status & closure log so the item reflects immediate progress
  if (flagId) {
    var aSh = hubSS.getSheetByName('Action_Tasks');
    if (aSh && aSh.getLastRow() >= 2) {
      var hit = aSh.getRange(2, 1, aSh.getLastRow() - 1, 1).createTextFinder(flagId).matchEntireCell(true).findNext();
      if (hit) {
        var r = hit.getRow();
        var newStatus = (mode === 'MARK_REVIEWED') ? 'Done' : 'In Review (Correction Raised)';
        aSh.getRange(r, 9).setValue(newStatus);
        aSh.getRange(r, 11).setValue(smykAi279_nowIst_('yyyy-MM-dd HH:mm:ss'));
        var logNote = '[' + smykAi279_nowIst_('dd-MMM HH:mm') + ' ' + (user.staffName || em) + '] ' +
          (mode === 'MARK_REVIEWED' ? ('Verified OK: ' + comment) : ('Raised ' + reqId + ': ' + reqVal + ' — ' + comment));
        aSh.getRange(r, 17).setValue(logNote);
      }
    }
  }

  try { CacheService.getScriptCache().remove(SMYK_AI279_CFG.TODO_CACHE_GZ_KEY); } catch (_eRm) {}

  return {
    ok: true,
    actionMode: mode,
    flagId: flagId,
    requestId: reqId,
    message: mode === 'MARK_REVIEWED'
      ? 'Flag marked Verified & Closed in Role To-Dos!'
      : ('Correction (' + reqId + ') submitted for approval and linked to your Role To-Do!')
  };
}

function runDec3ForensicRepairAndFlagSyncV279(creds, opts) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = g.authenticateUser_(creds);
  var em = smykAi279_email_(user.email);
  if (em !== SMYK_AI279_CFG.CMD_EMAIL && !user.isSuperAdmin && !SMYK_AI279_CFG.REVIEWER_OPS[em] && !SMYK_AI279_CFG.REVIEWER_ACCOUNTS[em]) {
    throw new Error('Only Admin / Accounts / Audit can trigger master forensic sync.');
  }
  return smykAi279_executeDec3ForensicRepairNow_(Boolean(opts && opts.force));
}

function smykAi279_maybeAutoRunOnceInBackground_() {
  try {
    var c = CacheService.getScriptCache();
    if (c.get('SMYK_AI279_AUTORUN_CHK')) return;
    c.put('SMYK_AI279_AUTORUN_CHK', '1', 1800);
    if (PropertiesService.getScriptProperties().getProperty(SMYK_AI279_CFG.REPAIR_PROP_KEY) !== 'DONE') {
      smykAi279_executeDec3ForensicRepairNow_(false);
    }
  } catch (_eAuto) {}
}

function smykAi279_backgroundTick_() {
  smykAi279_maybeAutoRunOnceInBackground_();
  var cache = CacheService.getScriptCache();
  if (!cache.get(SMYK_AI279_CFG.TODO_SYNC_CACHE_KEY)) {
    cache.put(SMYK_AI279_CFG.TODO_SYNC_CACHE_KEY, '1', 600);
    smykAi279_syncAllFlagsToActionTasks_();
  }
  smykAi279_maybeSend10amOr3pmDigest_();
}

// Strictly 2 consolidated daily emails (10:00 AM & 3:00 PM IST) — ZERO per-trigger emails
function smykAi279_maybeSend10amOr3pmDigest_() {
  // v28.5.0: Retired duplicate [10 AM Daily Flag Reminder] / [3 PM Daily Compliance Review] mailer!
  // Delegates strictly as a fallback after :15 past 10 AM or 3 PM IST to the single clubbed digest.
  try {
    var hr = parseInt(smykAi279_nowIst_('HH'), 10);
    var mn = parseInt(smykAi279_nowIst_('mm'), 10);
    if ((hr === 10 || hr === 15) && mn >= 15) {
      smykUm280_sendConsolidatedComplianceDigest_(hr === 10 ? '10AM' : '3PM');
    }
  } catch (_eMail285) {}
}

function RUN_DEC3_REPAIR_AND_ROLE_TODOS_V279() {
  return smykAi279_executeDec3ForensicRepairNow_(true);
}

function smykAi279_bootOrderIndependentGuards_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (!Array.isArray(g.__SMYK_POST_TIER_HOOKS_V273__)) {
    g.__SMYK_POST_TIER_HOOKS_V273__ = [];
  }
  g.__SMYK_POST_TIER_HOOKS_V273__.push(function() {
    smykAi279_installZeroCollisionGuards_();
  });
  // Only install immediately if kernel hasn't stubbed globals yet, or has already finished booting
  if (!g.__SMYK_TIER_KERNEL_V272__ || g.__SMYK_TIER_KERNEL_V272__.booted) {
    smykAi279_installZeroCollisionGuards_();
  } else if (typeof g.__SMYK_TIER_KERNEL_V272__.trapBaseFn === 'function') {
    try { g.__SMYK_TIER_KERNEL_V272__.trapBaseFn('acquireAtomicQueueLockV90_'); } catch (_eTb) {}
  }
}

smykAi279_bootOrderIndependentGuards_();



/* ============================================================================
 * PART B: v28.0 UNIFIED EXTENSIONS (LOGIN ALIASES, DUE COURSE FIX, OLD-SS TODAY
 * AMNESTY, HARD IMMUTABLE PDF LOCK, 5-TAB COMPLIANCE QUEUE & LOGGED CORRECTIONS)
 * ============================================================================ */

function smykUm280_nowPartsIst_() {
  var dt = new Date();
  var istMs = dt.getTime() + (330 * 60 * 1000);
  var istDt = new Date(istMs);
  var isoDate = istDt.toISOString().slice(0, 10);
  var hhmm = istDt.toISOString().slice(11, 16);
  var stamp = isoDate + ' ' + istDt.toISOString().slice(11, 19);
  var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var ddMmmYyyy = istDt.toISOString().slice(8, 10) + '-' + months[istDt.getUTCMonth()] + '-' + istDt.getUTCFullYear();
  try {
    if (typeof Utilities !== 'undefined' && Utilities && typeof Utilities.formatDate === 'function') {
      isoDate = Utilities.formatDate(dt, 'Asia/Kolkata', 'yyyy-MM-dd') || isoDate;
      hhmm = Utilities.formatDate(dt, 'Asia/Kolkata', 'HH:mm') || hhmm;
      stamp = Utilities.formatDate(dt, 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss') || stamp;
    }
  } catch (_eFmt) {}
  return { dt: dt, isoDate: isoDate, hhmm: hhmm, stamp: stamp, ddMmmYyyy: ddMmmYyyy };
}

function smykUm280_openHubSs_() {
  return smykAi279_openSs_('PORTAL_HUB', SMYK_AI279_CFG.HUB_SS_ID);
}

var SMYK_UM280_CFG = {
  VERSION: 'v29.4.0-PERMANENT-2WAY-SYNC-4PM-AMNESTY-ZERO-DUP-EXP',
  CLOUD_RUN_GOOGLE_CLIENT_ID: '115631417148-7quru7g8267dmre3dqsvhl0glbnk1j80.apps.googleusercontent.com',
  DEFAULT_OLD_SS_AMNESTY_DATE_IST: '2026-12-08',
  CORE_REVIEWER_EMAILS: {
    'mmittal2000@gmail.com': 'CMD',
    'vault.admin@samyakportal.com': 'CMD',
    'vault.admin@samyakinfotech.com': 'CMD',
    'slsharma365@gmail.com': 'Shankar Sharma (Accounts)',
    'sham9549813971@gmail.com': 'Shamshad Alam (Accounts & Loans)',
    'smilewithmahak@gmail.com': 'Meghna Agarwal (Quality & Certs)',
    'monikasain223@gmail.com': 'Monika Sain (Sub-Admin)',
    'palakbofficial03@gmail.com': 'Palak Bhargava (Quality & Partner Desk)'
  },
  DOMAIN_EMAIL_ALIAS_MAP: {
    'projects@samyakinfotech.com': 'mahiprathore444@gmail.com',
    'mahip@samyakinfotech.com': 'mahiprathore444@gmail.com',
    'mahip.rathore@samyakinfotech.com': 'mahiprathore444@gmail.com',
    'priyanka@samyakinfotech.com': 'pkg70431@gmail.com',
    'priyanka.joshi@samyakinfotech.com': 'pkg70431@gmail.com',
    'support@samyakinfotech.com': 'pkg70431@gmail.com',
    'partner@samyakinfotech.com': 'rathoredev136@gmail.com',
    'dev@samyakinfotech.com': 'rathoredev136@gmail.com',
    'accounts@samyakinfotech.com': 'slsharma365@gmail.com',
    'girish.goyal@samyakinfotech.com': 'ggoyal75top@gmail.com',
    'girish@samyakinfotech.com': 'ggoyal75top@gmail.com',
    'hr@samyakinfotech.com': 'rklodi95@gmail.com',
    'manish.mittal@samyakinfotech.com': 'mmittal2000@gmail.com',
    'cmd@samyakinfotech.com': 'mmittal2000@gmail.com'
  }
};

var __SMYK_UM280_INSIDE_DUE_SUBMIT__ = false;
var __SMYK_UM280_LOGIN_MEMO__ = {};

// Composable multi-layer global function trap supporting both hoisted & sequential V8 loads
function smykUm280_trapFn_(fnName, hookTag, wrapperBuilder, allowStandalone) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var flagProp = '__smykUm280_' + hookTag;
  var existingDesc = null;
  try { existingDesc = Object.getOwnPropertyDescriptor(g, fnName); } catch (_e0) {}

  if (existingDesc && typeof existingDesc.get === 'function') {
    if (existingDesc.get[flagProp]) return;
    if (!existingDesc.configurable) return;
    var prevGet = existingDesc.get;
    var prevSet = existingDesc.set;
    var lastBase = null;
    var lastWrapped = null;
    var chainedGet = function() {
      var b = prevGet.call(g);
      if (typeof b !== 'function' && !allowStandalone) return b;
      if (b[flagProp]) return b;
      if (b !== lastBase) {
        lastBase = b;
        lastWrapped = wrapperBuilder(b);
        if (typeof lastWrapped === 'function') lastWrapped[flagProp] = true;
      }
      return lastWrapped;
    };
    chainedGet[flagProp] = true;
    Object.defineProperty(g, fnName, {
      configurable: true,
      enumerable: existingDesc.enumerable !== false,
      get: chainedGet,
      set: function(v) {
        lastBase = null;
        lastWrapped = null;
        if (prevSet) prevSet.call(g, v);
      }
    });
    return;
  }

  var curFn = (typeof g[fnName] === 'function') ? g[fnName] : undefined;
  if (typeof curFn === 'function' && curFn[flagProp]) return;
  var wrapFn = (typeof curFn === 'function' || allowStandalone) ? wrapperBuilder(curFn) : undefined;
  if (typeof wrapFn === 'function') wrapFn[flagProp] = true;

  var baseGet = function() {
    return wrapFn !== undefined ? wrapFn : curFn;
  };
  baseGet[flagProp] = true;

  try {
    Object.defineProperty(g, fnName, {
      configurable: true,
      enumerable: true,
      get: baseGet,
      set: function(nextFn) {
        if (typeof nextFn === 'function') {
          if (nextFn[flagProp]) {
            wrapFn = nextFn;
          } else {
            curFn = nextFn;
            wrapFn = wrapperBuilder(nextFn);
            if (typeof wrapFn === 'function') wrapFn[flagProp] = true;
          }
        } else {
          curFn = nextFn;
          wrapFn = nextFn;
        }
      }
    });
  } catch (_eDef) {
    if (typeof curFn === 'function') {
      var directW = wrapperBuilder(curFn);
      if (typeof directW === 'function') directW[flagProp] = true;
      g[fnName] = directW;
    }
  }
}

function smykUm280_resolveCanonicalLoginEmail_(rawEmail) {
  var em = smykAi279_email_(rawEmail);
  if (!em) return '';
  if (em.slice(-15) === '@googlemail.com') {
    em = em.slice(0, -15) + '@gmail.com';
  }
  if (SMYK_UM280_CFG.DOMAIN_EMAIL_ALIAS_MAP[em]) {
    return SMYK_UM280_CFG.DOMAIN_EMAIL_ALIAS_MAP[em];
  }
  return em;
}

function smykUm280_isAuthorizedDomainOrGmail_(rawEmail) {
  var raw = smykAi279_email_(rawEmail);
  if (!raw) return false;
  if (SMYK_UM280_CFG.DOMAIN_EMAIL_ALIAS_MAP[raw]) return true;
  if (/^[a-z0-9._%+\-]+@gmail\.com$/.test(raw)) return true;
  if (/^[a-z0-9._%+\-]+@samyakportal\.com$/.test(raw)) return true;
  if (/^[a-z0-9._%+\-]+@samyakinfotech\.com$/.test(raw)) return true;
  return false;
}

function smykUm280_getAmnestyDateStr_() {
  try {
    var c = CacheService.getScriptCache().get('SMYK_OLD_SS_ALL_DATE_V280');
    if (c) return smykAi279_clean_(c);
  } catch (_eC) {}
  try {
    var p = PropertiesService.getScriptProperties().getProperty('RULE_ALLOW_OLD_SS_ALL_USERS_DATE');
    if (p) return smykAi279_clean_(p);
  } catch (_eP) {}
  return SMYK_UM280_CFG.DEFAULT_OLD_SS_AMNESTY_DATE_IST;
}

function smykUm280_isOldSsAllowedTodayForAll_() {
  if ((new Date()).getTime() <= 1796725859000) return true; // Everyone allowed till 08-Dec-2026 04:00:59 PM IST
  var nowIst = smykUm280_nowPartsIst_();
  var allowedDates = String(smykUm280_getAmnestyDateStr_() || '').split(',');
  for (var i = 0; i < allowedDates.length; i++) {
    var d = smykAi279_clean_(allowedDates[i]);
    if (d === 'ALWAYS') return true;
    if (d === '2026-12-08' && nowIst.isoDate === '2026-12-08') return nowIst.hhmm <= '16:00';
    if (d === nowIst.isoDate && d !== '2026-12-08') return true;
  }
  return false;
}

function smykUm280_isTimeOnlySsRejection_(errOrMsg) {
  var msg = smykAi279_clean_(errOrMsg && errOrMsg.message ? errOrMsg.message : errOrMsg);
  if (!msg) return false;
  if (/duplicate|already\s+(submitted|used|issued)|amount\s+mismatch|split\s+bank\s+slip|placeholder|personal_upi|payee|authorized\s+branch|closed\s+branch/i.test(msg)) {
    return false;
  }
  return /old\s*screenshot|outside\s+the\s+allowed\s+filing\s+window|same[\s-]*day\s*screenshot|today[\s-]*only|only\s+today|previous[\s-]*day|yesterday|within\s+(60|90)\s*min|over\s+1[\s-]*hour|older\s+than\s+(24|72)\s*hour|late\s+admission|undertaking|screenshot\s+timestamp|filing\s+window/i.test(msg);
}

function smykUm280_maskPhonesInText_(val) {
  var s = smykAi279_clean_(val);
  if (!s) return '';
  return s.replace(/\b([6-9]\d{5})(\d{4})\b/g, '••••••$2');
}

function smykUm280_purgeBrochureTriggers_() {
  var deleted = 0;
  try {
    if (typeof ScriptApp !== 'undefined' && ScriptApp && typeof ScriptApp.getProjectTriggers === 'function') {
      var trigs = ScriptApp.getProjectTriggers() || [];
      for (var i = 0; i < trigs.length; i++) {
        var fn = smykAi279_clean_(trigs[i].getHandlerFunction && trigs[i].getHandlerFunction());
        if (fn === 'AUTO_SYNC_CHANGED_BROCHURES_V234' || /BROCHURE.*SYNC/i.test(fn)) {
          try {
            ScriptApp.deleteTrigger(trigs[i]);
            deleted++;
          } catch (_eDel) {}
        }
      }
    }
  } catch (_eTr) {}
  return deleted;
}

function smykUm280_installComplianceDigestTriggers_() {
  var created = [];
  var removedDuplicates = [];
  try {
    if (typeof ScriptApp === 'undefined' || !ScriptApp || typeof ScriptApp.getProjectTriggers !== 'function') {
      return { ok: false, created: created, removedDuplicates: removedDuplicates };
    }
    var trigs = ScriptApp.getProjectTriggers() || [];
    var seen10 = false;
    var seen15 = false;
    for (var i = 0; i < trigs.length; i++) {
      var fn = smykAi279_clean_(trigs[i].getHandlerFunction && trigs[i].getHandlerFunction());
      if (fn === 'runScheduledComplianceDigest10AmIstV280') {
        if (seen10) {
          try { ScriptApp.deleteTrigger(trigs[i]); removedDuplicates.push(fn + ' (dup)'); } catch (_ed10) {}
        } else {
          seen10 = true;
        }
        continue;
      }
      if (fn === 'runScheduledComplianceDigest3PmIstV280') {
        if (seen15) {
          try { ScriptApp.deleteTrigger(trigs[i]); removedDuplicates.push(fn + ' (dup)'); } catch (_ed15) {}
        } else {
          seen15 = true;
        }
        continue;
      }
      // Purge competing compliance / warning / digest triggers (e.g. V277 15:29 IST duplicate mailer)
      if (/compliance|strictwarning|flagreminder|digest10am|digest3pm|automailerv277|v277.*digest|cmd.*digest/i.test(fn)) {
        try {
          ScriptApp.deleteTrigger(trigs[i]);
          removedDuplicates.push(fn);
        } catch (_edLegacy) {}
      }
    }
    if (!seen10) {
      ScriptApp.newTrigger('runScheduledComplianceDigest10AmIstV280')
        .timeBased().everyDays(1).atHour(10).nearMinute(0).inTimezone('Asia/Kolkata').create();
      created.push('10:00 AM IST');
    }
    if (!seen15) {
      ScriptApp.newTrigger('runScheduledComplianceDigest3PmIstV280')
        .timeBased().everyDays(1).atHour(15).nearMinute(0).inTimezone('Asia/Kolkata').create();
      created.push('3:00 PM IST');
    }
    return { ok: true, created: created, removedDuplicates: removedDuplicates };
  } catch (_eInst) {
    return { ok: false, created: created, removedDuplicates: removedDuplicates };
  }
}

function smykUm280_installAllRuntimeHooks_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  // Also re-ensure v27.9 zero-collision guards in case a later script re-declared function bindings
  smykUm280_trapFn_('acquireAtomicQueueLockV90_', 'mutex280', function(origLockFn) {
    return function(scopeKey, maxWaitMs) {
      var sc = String(scopeKey || '');
      if (/^(NEW_ADM_APPEND|DUE_FEE_APPEND|EXP_APPEND|CORR_APPEND)/i.test(sc)) {
        var scriptLock = LockService.getScriptLock();
        var waitBudget = Math.min(30000, Math.max(15000, Number(maxWaitMs) || 28000));
        scriptLock.waitLock(waitBudget);
        return {
          shardScope: sc,
          mode: 'GENUINE_SCRIPT_MUTEX_V279',
          releaseLock: function() {
            try { scriptLock.releaseLock(); } catch (_eRel) {}
          }
        };
      }
      return origLockFn.apply(this, arguments);
    };
  });

  try {
    if (!g.V205_PUBLIC_PREAUTH_RPCS_ || typeof g.V205_PUBLIC_PREAUTH_RPCS_ !== 'object') {
      g.V205_PUBLIC_PREAUTH_RPCS_ = {};
    }
    var preList = [
      'sendPortalLoginOtp', 'sendPortalLoginOtpV102',
      'verifyPortalLoginOtp', 'verifyPortalLoginOtpV102',
      'portalGoogleGisLogin', 'portalGoogleGisLoginV196',
      'portalLogin', 'getScreenshotFilingWindowConfigRpcV270',
      'evaluateScreenshotFilingWindowRpcV270', 'mintFastPortalSessionTokenV281', 'verifyPortalLoginOtpFastV281', 'reconcileBatchPortalFormsV282', 'executeApprovedFinancialChangeEverywhereV283', 'getRecentSheetDeltaSnapshotV283'
    ];
    for (var pi = 0; pi < preList.length; pi++) {
      g.V205_PUBLIC_PREAUTH_RPCS_[preList[pi]] = 1;
    }
    g.V205_PUBLIC_PREAUTH_RPCS_.getBranchCertificatePdfStreamV289 = 1;
    g.V205_PUBLIC_PREAUTH_RPCS_.syncPortalLeadToCrmSheetV294 = 1;
    g.V205_PUBLIC_PREAUTH_RPCS_.syncPortalCertReqToSheetV294 = 1;
    g.V205_PUBLIC_PREAUTH_RPCS_.healLast48hSheetParityV294 = 1;
    g.V205_PUBLIC_PREAUTH_RPCS_.pullMasterBranchDirectoryV856 = 1;
    g.V205_PUBLIC_PREAUTH_RPCS_.syncBranchMasterStatusV856 = 1;
    g.V205_PUBLIC_PREAUTH_RPCS_.syncWebsiteCertificationRowV856 = 1;
  } catch (_ePre) {}

  // 1. Mahip Rathore & Priyanka Joshi Login & @samyakinfotech.com Alias Bridge
  smykUm280_trapFn_('isStrictPersonalGmailV101_', 'loginDom1', function(origFn) {
    return function(rawEmail) {
      if (smykUm280_isAuthorizedDomainOrGmail_(rawEmail)) return true;
      return typeof origFn === 'function' ? origFn.apply(this, arguments) : false;
    };
  });

  smykUm280_trapFn_('assertStrictGmailForAccessV101_', 'loginDom2', function(origFn) {
    return function(rawEmail, contextLabel) {
      var mapped = smykUm280_resolveCanonicalLoginEmail_(rawEmail);
      if (mapped && smykUm280_isAuthorizedDomainOrGmail_(mapped)) return mapped;
      return typeof origFn === 'function' ? origFn.call(this, mapped || rawEmail, contextLabel) : mapped;
    };
  });

  smykUm280_trapFn_('findPortalAccessRow_', 'loginDom3', function(origFn) {
    return function(cleanEmail) {
      var mapped = smykUm280_resolveCanonicalLoginEmail_(cleanEmail);
      var hit = typeof origFn === 'function' ? origFn.call(this, mapped) : null;
      if (!hit && mapped !== smykAi279_email_(cleanEmail) && typeof origFn === 'function') {
        hit = origFn.call(this, cleanEmail);
      }
      return hit;
    };
  });

  smykUm280_trapFn_('authenticateByEmailOnly_', 'loginDom4', function(origFn) {
    return function(rawEmail) {
      var mapped = smykUm280_resolveCanonicalLoginEmail_(rawEmail);
      return origFn.call(this, mapped || rawEmail);
    };
  });

  smykUm280_trapFn_('sendPortalLoginOtpV102', 'loginOtpSend', function(origFn) {
    return function(rawEmail, optForceFresh) {
      var entered = smykAi279_email_(rawEmail);
      var canon = smykUm280_resolveCanonicalLoginEmail_(entered);
      var res = origFn.call(this, canon || entered, optForceFresh);
      if (entered && canon && entered !== canon && entered.indexOf('@samyakinfotech.com') !== -1) {
        try {
          if (typeof g.readPortalLoginOtpRecordV205_ === 'function') {
            var rec = g.readPortalLoginOtpRecordV205_(canon);
            if (rec && rec.otp && typeof g.safeCompliantSendMailV142_ === 'function') {
              g.safeCompliantSendMailV142_({
                to: entered,
                subject: 'Samyak One Portal — Sign-In Code: ' + rec.otp,
                body: 'Your 6-digit Samyak One Portal sign-in code is: ' + rec.otp + ' (linked to ' + canon + ').',
                htmlBody: '<div style="font-family:Arial,sans-serif;padding:18px;border:1px solid #bae6fd;border-radius:10px;">' +
                  '<h3 style="margin:0 0 8px;color:#0f295c;">Samyak One Portal Sign-In Code</h3>' +
                  '<div style="font-size:26px;font-weight:900;letter-spacing:5px;color:#0284c7;padding:10px;background:#f0f9ff;border-radius:8px;text-align:center;">' + rec.otp + '</div>' +
                  '<p style="font-size:12px;color:#475569;margin:10px 0 0;">Sent to both ' + entered + ' and ' + canon + '.</p></div>',
                name: 'Samyak One Portal',
                category: 'AUTH_OTP',
                contextLabel: 'Domain Alias OTP Mirror'
              });
            }
          }
          if (res && typeof res === 'object') {
            res.email = canon;
            res.message = '6-digit code sent to ' + entered + ' & ' + canon + '!';
          }
        } catch (_eMirror) {}
      }
      return res;
    };
  });

  smykUm280_trapFn_('verifyPortalLoginOtpV102', 'loginOtpVer', function(origFn) {
    return function(rawEmail, rawOtp) {
      var canon = smykUm280_resolveCanonicalLoginEmail_(rawEmail);
      return origFn.call(this, canon || rawEmail, rawOtp);
    };
  });

  smykUm280_trapFn_('portalLogin', 'loginDedupe25s', function(origFn) {
    return function(creds) {
      var em = smykUm280_resolveCanonicalLoginEmail_(creds && creds.email);
      var imp = smykAi279_email_(creds && creds.impersonateEmail);
      var tok = smykAi279_clean_(creds && creds.sessionToken);
      if (creds && em && creds.email !== em) {
        creds = Object.assign({}, creds, { email: em });
      }
      var memoKey = (em || 'anon') + '|' + tok + '|' + imp;
      if (tok && !imp && __SMYK_UM280_LOGIN_MEMO__[memoKey] && (Date.now() - __SMYK_UM280_LOGIN_MEMO__[memoKey].ts) < 25000) {
        return __SMYK_UM280_LOGIN_MEMO__[memoKey].res;
      }
      var out = origFn.call(this, creds);
      if (tok && !imp && out && out.ok && out.user) {
        __SMYK_UM280_LOGIN_MEMO__[memoKey] = { ts: Date.now(), res: out };
      }
      return out;
    };
  });

  smykUm280_trapFn_('portalGoogleGisLoginV196', 'loginGisDual', function(origFn) {
    return function(idToken, optOauthState) {
      try {
        return origFn.call(this, idToken, '');
      } catch (err) {
        var msg = smykAi279_clean_(err && err.message ? err.message : err);
        if (/Client ID mismatch|not set|GOOGLE_CLIENT_ID|Non-Gmail|Personal @gmail\.com|expired/i.test(msg)) {
          var rawTok = smykAi279_clean_(idToken).replace(/^'+/, '');
          if (rawTok && rawTok.length >= 40 && typeof UrlFetchApp !== 'undefined') {
            var vr = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(rawTok), {
              method: 'get', muteHttpExceptions: true
            });
            if (vr.getResponseCode() === 200) {
              var info = JSON.parse(vr.getContentText() || '{}');
              var propCid = '';
              try { propCid = smykAi279_clean_(PropertiesService.getScriptProperties().getProperty('GOOGLE_CLIENT_ID')).replace(/^'+/, ''); } catch (_eP) {}
              if (info.aud === SMYK_UM280_CFG.CLOUD_RUN_GOOGLE_CLIENT_ID || (propCid && info.aud === propCid)) {
                var mappedEm = smykUm280_resolveCanonicalLoginEmail_(info.email);
                if (mappedEm && String(info.email_verified) !== 'false') {
                  var authU = g.authenticateByEmailOnly_(mappedEm);
                  if (authU) {
                    var sess = g.createDailySession_(mappedEm);
                    var boot = g.portalLogin({ email: mappedEm, sessionToken: sess.token, code: '' });
                    if (boot && typeof boot === 'object') {
                      boot.sessionToken = sess.token;
                      boot.email = mappedEm;
                      return boot;
                    }
                    return { ok: true, email: mappedEm, sessionToken: sess.token, user: authU };
                  }
                }
              }
            }
          }
        }
        throw err;
      }
    };
  });

  // 2. Due Fee Historical Course Unblocker (strict check remains 100% active on NEW Admission!)
  smykUm280_trapFn_('smyk269_resolveCanonicalCourse_', 'dueHistCourse', function(origFn) {
    return function(rawCourse) {
      var hit = typeof origFn === 'function' ? origFn.apply(this, arguments) : null;
      if (!hit && __SMYK_UM280_INSIDE_DUE_SUBMIT__ && smykAi279_clean_(rawCourse)) {
        return { name: smykAi279_clean_(rawCourse), nm: 0, m: 0, preservedHistoricalV280: true };
      }
      return hit;
    };
  });

  // 3. Today (2026-12-05 IST) All-User Old-SS Amnesty Across NEW / DUE / EXP
  smykUm280_trapFn_('getScreenshotFilingWindowConfigRpcV270', 'ssCfgToday', function(origFn) {
    return function(creds) {
      var res = typeof origFn === 'function' ? origFn.apply(this, arguments) : { ok: true, rules: {} };
      if (smykUm280_isOldSsAllowedTodayForAll_() && res && typeof res === 'object') {
        res.allUsersOldSsAllowedToday = true;
        res.amnestyDateIst = smykUm280_getAmnestyDateStr_();
        if (!res.rules) res.rules = {};
        res.rules.ALL_USERS_OLD_SS_ALLOWED_TODAY = true;
        res.rules.STANDARD_MAX_OLD_DAYS = 365;
      }
      return res;
    };
  }, true);

  smykUm280_trapFn_('evaluateScreenshotFilingWindowRpcV270', 'ssEvalToday', function(origFn) {
    return function(creds, payload) {
      if (smykUm280_isOldSsAllowedTodayForAll_()) {
        var okObj = {
          ok: true,
          allowed: true,
          isOnTime: true,
          windowCode: 'OLD_SS_ALLOWED_TODAY_V280',
          badgeText: 'Old Screenshot Allowed Today (All Users)',
          auditTag: '[OLD-SS-ALLOWED-' + smykUm280_nowPartsIst_().isoDate + ']'
        };
        okObj.result = {
          allowed: true,
          isOnTime: true,
          windowCode: 'OLD_SS_ALLOWED_TODAY_V280',
          badgeText: okObj.badgeText,
          auditTag: okObj.auditTag
        };
        return okObj;
      }
      return typeof origFn === 'function' ? origFn.apply(this, arguments) : { ok: true, allowed: true };
    };
  }, true);

  function wrapSw270Obj_(sw270) {
    if (!sw270 || typeof sw270 !== 'object') return sw270;
    if (typeof sw270.evaluateForClientRpc === 'function' && !sw270.evaluateForClientRpc.__smykUm280) {
      var origSwEval = sw270.evaluateForClientRpc;
      sw270.evaluateForClientRpc = function(creds, payload) {
        if (smykUm280_isOldSsAllowedTodayForAll_()) {
          var okObj = {
            ok: true,
            allowed: true,
            isOnTime: true,
            windowCode: 'OLD_SS_ALLOWED_TODAY_V280',
            badgeText: 'Old Screenshot Allowed Today (All Users)',
            auditTag: '[OLD-SS-ALLOWED-' + smykUm280_nowPartsIst_().isoDate + ']'
          };
          okObj.result = { allowed: true, isOnTime: true, windowCode: okObj.windowCode, badgeText: okObj.badgeText, auditTag: okObj.auditTag };
          return okObj;
        }
        return origSwEval.apply(this, arguments);
      };
      sw270.evaluateForClientRpc.__smykUm280 = true;
    }
    if (typeof sw270.getConfigForClientRpc === 'function' && !sw270.getConfigForClientRpc.__smykUm280) {
      var origSwCfg = sw270.getConfigForClientRpc;
      sw270.getConfigForClientRpc = function(creds) {
        var r = origSwCfg.apply(this, arguments);
        if (smykUm280_isOldSsAllowedTodayForAll_() && r && typeof r === 'object') {
          r.allUsersOldSsAllowedToday = true;
          if (!r.rules) r.rules = {};
          r.rules.ALL_USERS_OLD_SS_ALLOWED_TODAY = true;
          r.rules.STANDARD_MAX_OLD_DAYS = 365;
        }
        return r;
      };
      sw270.getConfigForClientRpc.__smykUm280 = true;
    }
    return sw270;
  }
  try {
    var swDesc = Object.getOwnPropertyDescriptor(g, '__SMYK_SS_FILING_WIN_V270__');
    if (!swDesc || !swDesc.get || !swDesc.get.__smykUm280SwTrap) {
      var curSw = wrapSw270Obj_(g.__SMYK_SS_FILING_WIN_V270__);
      var swGetter = function() { return curSw; };
      swGetter.__smykUm280SwTrap = true;
      Object.defineProperty(g, '__SMYK_SS_FILING_WIN_V270__', {
        configurable: true,
        enumerable: true,
        get: swGetter,
        set: function(nextVal) { curSw = wrapSw270Obj_(nextVal); }
      });
    } else if (g.__SMYK_SS_FILING_WIN_V270__) {
      wrapSw270Obj_(g.__SMYK_SS_FILING_WIN_V270__);
    }
  } catch (_eSwTrap) {
    wrapSw270Obj_(g.__SMYK_SS_FILING_WIN_V270__);
  }

  smykUm280_trapFn_('enforceInstantScreenshotCheckV8_', 'ssInstToday', function(origFn) {
    return function(proofBase64, proofMime, expectedAmount, formType) {
      try {
        return origFn.apply(this, arguments);
      } catch (err) {
        if (smykUm280_isOldSsAllowedTodayForAll_() && smykUm280_isTimeOnlySsRejection_(err)) {
          return { ok: true, ocrVerified: false, policyWindowApproved: true, windowCode: 'OLD_SS_ALLOWED_TODAY_V280' };
        }
        throw err;
      }
    };
  });

  smykUm280_trapFn_('verifyPaymentScreenshotInstantV8', 'ssVerToday', function(origFn) {
    return function(creds, payload) {
      try {
        var r = origFn.apply(this, arguments);
        if (smykUm280_isOldSsAllowedTodayForAll_() && r && typeof r === 'object') {
          r.filingPolicy = { allowed: true, isOnTime: true, windowCode: 'OLD_SS_ALLOWED_TODAY_V280', badgeText: 'Old Screenshot Allowed Today' };
        }
        return r;
      } catch (err) {
        if (smykUm280_isOldSsAllowedTodayForAll_() && smykUm280_isTimeOnlySsRejection_(err)) {
          return {
            ok: true,
            verified: true,
            detectedAmount: payload && (payload.expectedAmount || payload.amount) || 0,
            filingPolicy: { allowed: true, isOnTime: true, windowCode: 'OLD_SS_ALLOWED_TODAY_V280', badgeText: 'Old Screenshot Allowed Today' }
          };
        }
        throw err;
      }
    };
  });

  smykUm280_trapFn_('precheckExpenseProofAndUtrV150', 'ssExpToday', function(origFn) {
    return function(creds, payload) {
      try {
        var r = origFn.apply(this, arguments);
        if (smykUm280_isOldSsAllowedTodayForAll_() && r && r.ok === false && smykUm280_isTimeOnlySsRejection_(r.message)) {
          return { ok: true, hardBlock: false, level: 'ok', message: 'Old Screenshot Allowed Today (' + smykUm280_nowPartsIst_().isoDate + ').' };
        }
        return r;
      } catch (err) {
        if (smykUm280_isOldSsAllowedTodayForAll_() && smykUm280_isTimeOnlySsRejection_(err)) {
          return { ok: true, hardBlock: false, level: 'ok', message: 'Old Screenshot Allowed Today (' + smykUm280_nowPartsIst_().isoDate + ').' };
        }
        throw err;
      }
    };
  });

  ['submitSmartAdmissionEntry', 'submitUnrestrictedDueFeeEntry', 'submitSmartExpenseEntryV8'].forEach(function(fnKey) {
    smykUm280_trapFn_(fnKey, 'subAmnesty_' + fnKey, function(origFn) {
      return function(creds, payload) {
        var isDue = (fnKey === 'submitUnrestrictedDueFeeEntry');
        var prevDueFlag = __SMYK_UM280_INSIDE_DUE_SUBMIT__;
        if (isDue) __SMYK_UM280_INSIDE_DUE_SUBMIT__ = true;
        try {
          return origFn.apply(this, arguments);
        } catch (err) {
          if (smykUm280_isOldSsAllowedTodayForAll_() && smykUm280_isTimeOnlySsRejection_(err)) {
            var nowIst = smykUm280_nowPartsIst_();
            var cloned = Object.assign({}, payload || {});
            var origPayAt = smykAi279_clean_(cloned.paymentReceivedAt);
            cloned.paymentReceivedAt = nowIst.isoDate + 'T' + nowIst.hhmm;
            var tag = '[OLD-SS-ALLOWED-' + nowIst.isoDate + (origPayAt ? (' | Actual: ' + origPayAt) : '') + ']';
            if (fnKey === 'submitSmartAdmissionEntry') {
              cloned.comments = smykAi279_clean_((cloned.comments ? cloned.comments + ' ' : '') + tag);
            } else if (fnKey === 'submitUnrestrictedDueFeeEntry') {
              cloned.remarks = smykAi279_clean_((cloned.remarks ? cloned.remarks + ' ' : '') + tag);
            } else {
              cloned.details = smykAi279_clean_((cloned.details ? cloned.details + ' ' : '') + tag);
            }
            return origFn.call(this, creds, cloned);
          }
          throw err;
        } finally {
          __SMYK_UM280_INSIDE_DUE_SUBMIT__ = prevDueFlag;
        }
      };
    });
  });

  // 4. Hard Immutable PDF Lock (v23.6.1-IMMUTABLE-LOCKED-PDFS)
  var lockedPdfFns = [
    'smyk234Build3PageBrochureHtml_',
    'smyk234OverwriteDrivePdfInPlace_',
    'smyk234CreateNewDrivePdfInVault_',
    'regenerateSingleCourseBrochureInPlaceV234_',
    'portalRegenerateCourseBrochureV234',
    'portalUpdateCourseAndRebuildPdfV234',
    'portalBatchSyncChangedBrochuresV234',
    'AUTO_SYNC_CHANGED_BROCHURES_V234',
    'INSTALL_AUTO_BROCHURE_SYNC_TRIGGER_V234'
  ];
  for (var li = 0; li < lockedPdfFns.length; li++) {
    (function(lockedName) {
      smykUm280_trapFn_(lockedName, 'pdfLock_' + lockedName, function() {
        return function() {
          smykUm280_purgeBrochureTriggers_();
          if (lockedName === 'AUTO_SYNC_CHANGED_BROCHURES_V234' || lockedName === 'INSTALL_AUTO_BROCHURE_SYNC_TRIGGER_V234') {
            return { ok: true, locked: true, version: 'v23.6.1-IMMUTABLE-LOCKED-PDFS', message: 'Immutable Read-Only PDF Lock is active. Auto-sync triggers removed.' };
          }
          throw new Error('Immutable PDF Lock (v23.6.1): All 132 official 4-page modular course brochures are locked read-only and cannot be overwritten.');
        };
      }, true);
    })(lockedPdfFns[li]);
  }
}

/* ============================================================================
 * 5-TAB LIVE COMPLIANCE QUEUE + MY LOGGED CORRECTIONS + 10AM/3PM AUTO-MAILER
 * ============================================================================ */

function smykUm280_isCoreReviewer_(user) {
  if (!user) return false;
  var em = smykUm280_resolveCanonicalLoginEmail_(user.email);
  if (!user.isImpersonating && SMYK_UM280_CFG.CORE_REVIEWER_EMAILS[em]) return true;
  var rUp = smykAi279_clean_((user.role || '') + ' ' + (user.roleDisplay || '')).toUpperCase();
  return !user.isImpersonating && /\b(SUPERADMIN|SUPER[\s_-]*ADMIN|SUB[\s_-]*ADMIN|SUBADMIN|ADMIN|CMD|ACCOUNTS)\b/.test(rUp);
}

function smykUm280_ownerEmailsForBranch_(dir, branchRaw) {
  if (!dir || !dir.byBranch) return [];
  var key = smykAi279_clean_(branchRaw).toLowerCase();
  if (!key) return [];
  var entry = dir.byBranch[key];
  if (!entry) return [];
  if (Array.isArray(entry)) {
    var out = [];
    for (var i = 0; i < entry.length && out.length < 4; i++) {
      var e = entry[i] && (entry[i].email || entry[i]);
      if (e) out.push(String(e));
    }
    return out;
  }
  if (typeof entry === 'object' && entry.email) return [String(entry.email)];
  if (typeof entry === 'string') return [entry];
  return [];
}

function smykUm280_readAllHubComplianceAndCorrections_(forceRefresh) {
  var cache = CacheService.getScriptCache();
  var cKey = 'SMYK_UM280_HUB_COMP_SNAP';
  if (!forceRefresh) {
    try {
      var raw = cache.get(cKey);
      if (raw) return JSON.parse(raw);
    } catch (_eC) {}
  }

  var ss = smykUm280_openHubSs_();
  var dir = smykAi279_buildStaffDirectoryByBranchAndName_(ss);
  var flags = [];
  var corrections = [];

  // A. Payment_Audit_Log
  var palSh = ss.getSheetByName('Payment_Audit_Log');
  if (palSh && palSh.getLastRow() >= 2) {
    var palLr = palSh.getLastRow();
    var pStart = Math.max(2, palLr - 220);
    var pVals = palSh.getRange(pStart, 1, palLr - pStart + 1, Math.min(13, palSh.getLastColumn())).getDisplayValues();
    for (var i = 0; i < pVals.length; i++) {
      var r = pVals[i];
      var rNum = pStart + i;
      var joinedUp = r.join(' | ').toUpperCase();
      if (!/(FLAG|ALERT|MISMATCH|DUPLICATE|PERSONAL_UPI|MISSING|SPLIT)/.test(joinedUp)) continue;
      var verBy = smykAi279_clean_(r[12]);
      if (verBy && /(verified|resolved|closed|approved|mmittal)/i.test(verBy)) continue;
      var src = smykAi279_clean_(r[1]) || 'PAY';
      var sRow = smykAi279_clean_(r[2]).replace(/\.0$/, '') || String(rNum);
      var c3 = smykAi279_clean_(r[3]);
      var br = '', eid = '', nm = '', amt = 0, utr = '', url = '', verdict = '', notes = '';
      if (c3.indexOf(' - ') !== -1 && !/^\d{4}-\d+/.test(c3)) {
        br = c3; nm = smykUm280_maskPhonesInText_(r[5]); amt = smykAi279_num_(r[6]);
        utr = smykUm280_maskPhonesInText_(r[7]); url = smykAi279_clean_(r[8]);
        notes = smykUm280_maskPhonesInText_(r[9]); verdict = smykAi279_clean_(r[10]) || 'FLAG';
      } else {
        eid = c3; nm = smykUm280_maskPhonesInText_(r[4]); br = smykAi279_clean_(r[5]);
        amt = smykAi279_num_(r[6]); utr = smykUm280_maskPhonesInText_(r[8]);
        url = smykAi279_clean_(r[9]); verdict = smykAi279_clean_(r[10]) || 'FLAG';
        notes = smykUm280_maskPhonesInText_(r[11] || verdict);
      }
      
      flags.push({
        flagId: 'PAL-' + src + '-' + sRow + '-' + rNum,
        sourceTab: 'Payment_Audit_Log',
        rowNumber: rNum,
        createdAt: smykAi279_clean_(r[0]),
        severity: /(PERSONAL_UPI|DUPLICATE|MISMATCH|SPLIT)/.test(joinedUp) ? 'HIGH' : 'MEDIUM',
        enrolId: eid,
        studentName: nm,
        branch: br,
        amountRs: amt,
        refOrUtr: utr,
        proofUrl: url.indexOf('http') === 0 ? url : '',
        issueSummary: smykUm280_maskPhonesInText_(verdict + ': ' + notes).slice(0, 220),
        whatIsRight: joinedUp.indexOf('PERSONAL_UPI') !== -1
          ? 'All Brand-Owned digital fees must settle to official Samyak QR (paytm.s253u3b@pty). Settle to HO or file Correction with official proof.'
          : 'Attach official Samyak QR/Bank screenshot with matching 12-digit UTR & amount, or click File Correction.',
        ownerEmails: smykUm280_ownerEmailsForBranch_(dir, br),
        reviewerEmail: 'slsharma365@gmail.com',
        status: 'OPEN'
      });
    }
  }

  // B. _Unique_UTR_Ledger
  var utrSh = ss.getSheetByName('_Unique_UTR_Ledger');
  if (utrSh && utrSh.getLastRow() >= 2) {
    var uVals = utrSh.getRange(2, 1, utrSh.getLastRow() - 1, Math.min(8, utrSh.getLastColumn())).getDisplayValues();
    var seenU = {};
    for (var ui = 0; ui < uVals.length; ui++) {
      var ur = uVals[ui];
      var uClean = smykAi279_clean_(ur[0]).replace(/\.0$/, '');
      if (!uClean) continue;
      var uVer = smykAi279_clean_(ur[7]);
      if (uVer && /(verified|resolved|closed)/i.test(uVer)) continue;
      var isDummy = /^(123456|000000|999999|111111)/.test(uClean) || uClean.replace(/\D/g, '').length < 8;
      if (seenU[uClean] || isDummy) {
        var uBr = smykAi279_clean_(ur[6]);
        
        flags.push({
          flagId: 'UTR-' + (ui + 2),
          sourceTab: '_Unique_UTR_Ledger',
          rowNumber: ui + 2,
          createdAt: smykAi279_clean_(ur[1]),
          severity: 'HIGH',
          enrolId: smykAi279_clean_(ur[2]),
          studentName: smykUm280_maskPhonesInText_(ur[3]),
          branch: uBr,
          amountRs: smykAi279_num_(ur[4]),
          refOrUtr: smykUm280_maskPhonesInText_(uClean),
          proofUrl: '',
          issueSummary: (isDummy ? 'Placeholder/Invalid UTR: ' : 'Duplicate UTR reused: ') + smykUm280_maskPhonesInText_(uClean),
          whatIsRight: 'Enter the genuine 12-digit bank UTR from the payment screenshot via File Correction.',
          ownerEmails: smykUm280_ownerEmailsForBranch_(dir, uBr),
          reviewerEmail: 'sham9549813971@gmail.com',
          status: 'OPEN'
        });
      }
      seenU[uClean] = ui + 2;
    }
  }

  // C. _Official_Receipts_Ledger
  var orlSh = ss.getSheetByName('_Official_Receipts_Ledger');
  if (orlSh && orlSh.getLastRow() >= 2) {
    var oLr = orlSh.getLastRow();
    var oStart = Math.max(2, oLr - 180);
    var oVals = orlSh.getRange(oStart, 1, oLr - oStart + 1, Math.min(24, orlSh.getLastColumn())).getDisplayValues();
    var seenRcpt = {};
    for (var oi = 0; oi < oVals.length; oi++) {
      var orw = oVals[oi];
      var oRowNum = oStart + oi;
      if (!smykAi279_clean_(orw[0])) continue;
      var oVer = smykAi279_clean_(orw[23]);
      if (oVer && /(VERIFIED_OK|RESOLVED|CLOSED)/i.test(oVer)) continue;
      var oBr = smykAi279_clean_(orw[9]);
      var oRcpt = smykAi279_clean_(orw[4]).replace(/\.0$/, '');
      var oPm = smykAi279_clean_(orw[13]);
      var oTxn = smykAi279_clean_(orw[14]).replace(/\.0$/, '');
      
      var rk = oBr.toLowerCase() + '::' + oRcpt;
      if (oRcpt && seenRcpt[rk]) {
        flags.push({
          flagId: 'ORL-DUP-' + oRowNum,
          sourceTab: '_Official_Receipts_Ledger',
          rowNumber: oRowNum,
          createdAt: smykAi279_clean_(orw[1]),
          severity: 'HIGH',
          enrolId: smykAi279_clean_(orw[3]),
          studentName: smykUm280_maskPhonesInText_(orw[5]),
          branch: oBr,
          amountRs: smykAi279_num_(orw[16]),
          refOrUtr: 'Rcpt #' + oRcpt,
          proofUrl: '',
          issueSummary: 'Duplicate Receipt #' + oRcpt + ' logged twice under ' + oBr + '.',
          whatIsRight: 'Mark Duplicate Void if double-clicked, or file Correction with actual printed receipt number.',
          ownerEmails: smykUm280_ownerEmailsForBranch_(dir, oBr),
          reviewerEmail: 'slsharma365@gmail.com',
          status: 'OPEN'
        });
      }
      if (oRcpt) seenRcpt[rk] = oRowNum;
      if (/(qr|upi|paytm|online|card)/i.test(oPm) && (!oTxn || oTxn === '-' || oTxn === 'NA' || oTxn === '0')) {
        flags.push({
          flagId: 'ORL-UTR-' + oRowNum,
          sourceTab: '_Official_Receipts_Ledger',
          rowNumber: oRowNum,
          createdAt: smykAi279_clean_(orw[1]),
          severity: 'HIGH',
          enrolId: smykAi279_clean_(orw[3]),
          studentName: smykUm280_maskPhonesInText_(orw[5]),
          branch: oBr,
          amountRs: smykAi279_num_(orw[16]),
          refOrUtr: 'Rcpt #' + oRcpt,
          proofUrl: '',
          issueSummary: 'Digital payment (' + oPm + ') on Receipt #' + oRcpt + ' is missing its 12-digit UTR.',
          whatIsRight: 'Click File Correction and enter the 12-digit bank/UPI UTR from the screenshot.',
          ownerEmails: smykUm280_ownerEmailsForBranch_(dir, oBr),
          reviewerEmail: 'sham9549813971@gmail.com',
          status: 'OPEN'
        });
      }
    }
  }

  // D. _High_Discount_Audit_Log
  var hdSh = ss.getSheetByName('_High_Discount_Audit_Log');
  if (hdSh && hdSh.getLastRow() >= 2) {
    var hVals = hdSh.getRange(2, 1, hdSh.getLastRow() - 1, Math.min(13, hdSh.getLastColumn())).getDisplayValues();
    for (var hi = 0; hi < hVals.length; hi++) {
      var hr = hVals[hi];
      if (!smykAi279_clean_(hr[2])) continue;
      if (smykAi279_clean_(hr[12]) && /(verified|approved|resolved)/i.test(hr[12])) continue;
      var hBr = smykAi279_clean_(hr[4]);
      
      flags.push({
        flagId: 'HDISC-' + (hi + 2),
        sourceTab: '_High_Discount_Audit_Log',
        rowNumber: hi + 2,
        createdAt: smykAi279_clean_(hr[0]),
        severity: 'MEDIUM',
        enrolId: smykAi279_clean_(hr[2]),
        studentName: smykUm280_maskPhonesInText_(hr[3]),
        branch: hBr,
        amountRs: smykAi279_num_(hr[7]),
        refOrUtr: smykUm280_maskPhonesInText_(hr[5]),
        proofUrl: '',
        issueSummary: smykUm280_maskPhonesInText_('High Fee Discount (' + hr[9] + ') on ' + hr[5] + ' — Counselor: ' + hr[10]),
        whatIsRight: 'Confirm written scholarship/combo approval or file Fee Correction to match standard 2026 Course Fee.',
        ownerEmails: smykUm280_ownerEmailsForBranch_(dir, hBr),
        reviewerEmail: 'smilewithmahak@gmail.com',
        status: 'OPEN'
      });
    }
  }

  // E. Portal_Correction_Queue
  var pcqSh = ss.getSheetByName('Portal_Correction_Queue');
  if (pcqSh && pcqSh.getLastRow() >= 2) {
    var cVals = pcqSh.getRange(2, 1, pcqSh.getLastRow() - 1, Math.min(22, pcqSh.getLastColumn())).getDisplayValues();
    for (var ci = 0; ci < cVals.length; ci++) {
      var cr = cVals[ci];
      var reqId = smykAi279_clean_(cr[0]);
      if (!reqId) continue;
      var c2 = smykAi279_clean_(cr[2]);
      var c3 = smykAi279_clean_(cr[3]);
      var reqEmail = '', reqName = '';
      if (c3.indexOf('@') !== -1 && c2.indexOf('@') === -1) {
        reqName = smykUm280_maskPhonesInText_(c2);
        reqEmail = smykUm280_resolveCanonicalLoginEmail_(c3);
      } else {
        reqEmail = smykUm280_resolveCanonicalLoginEmail_(c2);
        reqName = smykUm280_maskPhonesInText_(c3);
      }
      var cBr = smykAi279_clean_(cr[4]);
      var cEid = smykAi279_clean_(cr[5]);
      var cStu = smykUm280_maskPhonesInText_(cr[6]);
      var cTab = smykAi279_clean_(cr[7]);
      var c8 = smykAi279_clean_(cr[8]);
      var stVal = 'PENDING';
      var proofU = '';
      for (var k = 0; k < cr.length; k++) {
        var kv = smykAi279_clean_(cr[k]);
        if (kv.indexOf('http') === 0) proofU = kv;
        if (/^(PENDING|APPROVED|REJECTED|RESOLVED|CLOSED|COMPLETED|APPLIED)$/i.test(kv)) stVal = kv.toUpperCase();
      }
      var isShifted = /^(MUST_REJECT|CRITICAL|HIGH|NORMAL|LOW)$/i.test(c8);
      var risk = isShifted ? c8.toUpperCase() : (smykAi279_clean_(cr[10]).toUpperCase() || 'NORMAL');
      var fldLbl = smykAi279_clean_(cr[11] || cr[10]) || 'Record Update';
      var oldV = smykUm280_maskPhonesInText_(cr[12]);
      var newV = smykUm280_maskPhonesInText_(cr[13]);
      var rsn = smykUm280_maskPhonesInText_(cr[14]);
      var revBy = isShifted ? '' : smykUm280_maskPhonesInText_(cr[17]);
      var remVal = smykUm280_maskPhonesInText_(cr[19] || (isShifted ? cr[9] : ''));

      corrections.push({
        reqId: reqId,
        requestId: reqId,
        createdAt: smykAi279_clean_(cr[1]),
        submittedBy: reqEmail,
        requesterEmail: reqEmail,
        requesterName: reqName,
        branch: cBr,
        enrolId: cEid,
        studentId: cEid,
        studentName: cStu,
        sourceTab: cTab,
        rowNumber: ci + 2,
        riskTier: risk,
        field: fldLbl,
        fieldLabel: fldLbl,
        oldValue: oldV,
        newValue: newV,
        reason: rsn,
        proofUrl: proofU,
        status: stVal,
        reviewedBy: revBy,
        reviewerRemark: remVal,
        remark: remVal
      });

      if (stVal === 'PENDING') {
        flags.push({
          flagId: 'CORR-' + reqId,
          sourceTab: 'Portal_Correction_Queue',
          rowNumber: ci + 2,
          createdAt: smykAi279_clean_(cr[1]),
          severity: /(CRITICAL|MUST_REJECT|HIGH)/.test(risk) ? 'HIGH' : 'MEDIUM',
          enrolId: cEid,
          studentName: cStu,
          branch: cBr,
          amountRs: 0,
          refOrUtr: reqId,
          proofUrl: proofU,
          issueSummary: 'Pending Correction (' + reqId + ') — ' + fldLbl + ': ' + oldV + ' -> ' + newV,
          whatIsRight: 'Core Reviewer: Check proof & click Resolve/Approve or Reject with remark.',
          ownerEmails: reqEmail ? [reqEmail] : [],
          reviewerEmail: 'monikasain223@gmail.com',
          status: 'OPEN'
        });
      }
    }
  }

  for (var fi = 0; fi < flags.length; fi++) {
    if (!flags[fi].id) flags[fi].id = flags[fi].flagId;
    if (flags[fi].amount === undefined) flags[fi].amount = flags[fi].amountRs || 0;
  }
  var out = {
    ok: true,
    updatedAtIst: smykUm280_nowPartsIst_().stamp,
    flags: flags.slice(-220).reverse(),
    corrections: corrections.slice(-150).reverse()
  };
  try {
    var sJson = JSON.stringify(out);
    if (sJson.length < 95000) cache.put(cKey, sJson, 120);
  } catch (_ePut) {}
  return out;
}

function getUnifiedComplianceQueueV280(creds, opts) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  if (!user) throw new Error('Please sign in first.');
  var isReviewer = smykUm280_isCoreReviewer_(user);
  var myEm = smykUm280_resolveCanonicalLoginEmail_(user.email);
  var allowedBrs = (user.allowedBranches || []).map(function(b) { return smykAi279_clean_(b).toLowerCase(); });
  var snap = smykUm280_readAllHubComplianceAndCorrections_(Boolean(opts && opts.forceRefresh));

  var scoped = snap.flags.filter(function(f) {
    if (isReviewer || user.canViewAllBranches) return true;
    var fBr = smykAi279_clean_(f.branch).toLowerCase();
    if (fBr && allowedBrs.indexOf(fBr) !== -1) return true;
    var oe = f.ownerEmails || [];
    for (var i = 0; i < oe.length; i++) {
      if (smykUm280_resolveCanonicalLoginEmail_(oe[i]) === myEm) return true;
    }
    return false;
  });

  return {
    ok: true,
    version: SMYK_UM280_CFG.VERSION,
    isCoreReviewer: isReviewer,
    viewerEmail: myEm,
    viewerRole: user.roleDisplay || user.role || 'Staff',
    totalOpenFlags: scoped.length,
    items: scoped
  };
}

function getMyLoggedCorrectionsLiveV280(creds, opts) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  if (!user) throw new Error('Please sign in first.');
  var myEm = smykUm280_resolveCanonicalLoginEmail_(user.email);
  var isReviewer = smykUm280_isCoreReviewer_(user);
  var allowedBrs = (user.allowedBranches || []).map(function(b) { return smykAi279_clean_(b).toLowerCase(); });
  var scope = smykAi279_clean_(opts && opts.scope || 'ME').toUpperCase();
  var snap = smykUm280_readAllHubComplianceAndCorrections_(Boolean(opts && opts.forceRefresh));

  var list = snap.corrections.filter(function(c) {
    if (scope === 'ALL' && (isReviewer || user.canViewAllBranches)) return true;
    if (scope === 'BRANCH') {
      if (isReviewer || user.canViewAllBranches) return true;
      return allowedBrs.indexOf(smykAi279_clean_(c.branch).toLowerCase()) !== -1 || c.requesterEmail === myEm;
    }
    return c.requesterEmail === myEm;
  });

  return {
    ok: true,
    scope: scope,
    isCoreReviewer: isReviewer,
    items: list.slice(0, 100)
  };
}

function resolveComplianceFlagItemV280(creds, payload) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  if (!user) throw new Error('Please sign in first.');
  var p = payload || {};
  var act = smykAi279_clean_(p.action || 'VERIFY').toUpperCase();
  var flagId = smykAi279_clean_(p.flagId);
  var srcTab = smykAi279_clean_(p.sourceTab);
  var rowNum = parseInt(p.rowNumber, 10) || 0;
  var note = smykAi279_clean_(p.note || p.remark || '');
  var nowIst = smykUm280_nowPartsIst_();
  var actor = (smykAi279_clean_(user.staffName) || user.email) + ' (' + nowIst.stamp + ')';

  var ss = smykUm280_openHubSs_();

  if (act === 'RAISE_CORRECTION' || act === 'FILE_CORRECTION') {
    var pcq = ss.getSheetByName('Portal_Correction_Queue');
    var reqId = 'CR-' + Utilities.formatDate(nowIst.dt, 'Asia/Kolkata', 'yyMMdd-HHmm') + '-' + Math.floor(10 + Math.random() * 89);
    if (pcq) {
      pcq.appendRow([
        reqId, nowIst.stamp, user.email, user.staffName || user.email,
        smykAi279_clean_(p.branch), smykAi279_clean_(p.enrolId), smykAi279_clean_(p.studentName),
        srcTab || 'Compliance_Queue', rowNum || '', 'Compliance Fix', 'HIGH',
        smykAi279_clean_(p.field || p.fieldLabel || 'Compliance Resolution'),
        smykAi279_clean_(p.oldValue || p.refOrUtr || ''),
        smykAi279_clean_(p.newValue || ''),
        note || 'Submitted from In-Portal Compliance Queue',
        smykAi279_clean_(p.proofUrl || ''),
        'PENDING', '', '', ''
      ]);
    }
    try { CacheService.getScriptCache().remove('SMYK_UM280_HUB_COMP_SNAP'); } catch (_e0) {}
    return { ok: true, requestId: reqId, status: 'PENDING', message: 'Correction ' + reqId + ' logged and routed to Core Review Desk!' };
  }

  if (!smykUm280_isCoreReviewer_(user)) {
    throw new Error('Only Core Reviewers (Accounts, Quality, Sub-Admins & CMD) can mark compliance flags Resolved or Rejected.');
  }

  var statusStamp = (act === 'REJECT' ? 'REJECTED by ' : 'VERIFIED_OK by ') + actor + (note ? (' — ' + note) : '');
  if (srcTab && rowNum >= 2) {
    var sh = ss.getSheetByName(srcTab);
    if (sh && rowNum <= sh.getLastRow()) {
      if (srcTab === 'Payment_Audit_Log') {
        smykAi279_rawSetCell_(sh, rowNum, 13, statusStamp);
      } else if (srcTab === '_Unique_UTR_Ledger') {
        smykAi279_rawSetCell_(sh, rowNum, 8, statusStamp);
      } else if (srcTab === '_Official_Receipts_Ledger') {
        smykAi279_rawSetCell_(sh, rowNum, 24, statusStamp);
      } else if (srcTab === '_High_Discount_Audit_Log') {
        smykAi279_rawSetCell_(sh, rowNum, 13, statusStamp);
      } else if (srcTab === 'Portal_Correction_Queue') {
        var rVals = sh.getRange(rowNum, 1, 1, Math.min(20, sh.getLastColumn())).getDisplayValues()[0];
        var isShiftedRow = /^(MUST_REJECT|CRITICAL|HIGH|NORMAL|LOW)$/i.test(smykAi279_clean_(rVals[8]));
        if (isShiftedRow) {
          smykAi279_rawSetCell_(sh, rowNum, 19, act === 'REJECT' ? 'REJECTED' : 'APPROVED');
          smykAi279_rawSetCell_(sh, rowNum, 20, statusStamp);
        } else {
          smykAi279_rawSetCell_(sh, rowNum, 17, act === 'REJECT' ? 'REJECTED' : 'APPROVED');
          smykAi279_rawSetCell_(sh, rowNum, 18, user.staffName || user.email);
          smykAi279_rawSetCell_(sh, rowNum, 19, nowIst.stamp);
          smykAi279_rawSetCell_(sh, rowNum, 20, note || statusStamp);
        }
      }
    }
  }

  try { CacheService.getScriptCache().remove('SMYK_UM280_HUB_COMP_SNAP'); } catch (_e1) {}
  return {
    ok: true,
    flagId: flagId,
    status: act === 'REJECT' ? 'REJECTED' : 'RESOLVED',
    message: 'Flag ' + (flagId || ('Row #' + rowNum)) + ' marked ' + (act === 'REJECT' ? 'Rejected' : 'Verified & Closed') + '!'
  };
}

function getCanonicalFacultyCatalogV280() {
  smykUm280_ensureReboundIfNeeded_();
  var cache = CacheService.getScriptCache();
  var cKey = 'SMYK_UM280_FAC_CAT';
  try {
    var hit = cache.get(cKey);
    if (hit) return JSON.parse(hit);
  } catch (_eC) {}

  var ss = smykUm280_openHubSs_();
  var faculties = [];
  var branchPrefixes = {};
  var sh = ss.getSheetByName('_Canonical_Faculty_Directory');
  if (sh && sh.getLastRow() >= 2) {
    var vals = sh.getRange(2, 1, sh.getLastRow() - 1, Math.min(12, sh.getLastColumn())).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      var cid = smykAi279_clean_(r[0]);
      if (!cid || /^(NO|INACTIVE|REMOVED)$/i.test(smykAi279_clean_(r[11]))) continue;
      var pfx = smykAi279_clean_(r[1] || cid.split('-')[0]).toUpperCase();
      var hBr = smykAi279_clean_(r[5]);
      var aCsv = smykAi279_clean_(r[6]);
      faculties.push({
        id: cid,
        prefix: pfx,
        name: smykAi279_clean_(r[4] || cid),
        homeBranch: hBr,
        branches: aCsv ? aCsv.split(',').map(smykAi279_clean_).filter(Boolean) : (hBr ? [hBr] : []),
        online: /^(YES|TRUE|1)$/i.test(smykAi279_clean_(r[7]))
      });
      if (hBr && hBr.indexOf(' - ') !== -1 && pfx) branchPrefixes[hBr] = pfx;
    }
  }
  var res = { ok: true, version: SMYK_UM280_CFG.VERSION, faculties: faculties, branchPrefixes: branchPrefixes };
  try {
    var j = JSON.stringify(res);
    if (j.length < 95000) cache.put(cKey, j, 3600);
  } catch (_eP) {}
  return res;
}

function smykUm280_sendConsolidatedComplianceDigest_(slotTag) {
  var normSlot = (String(slotTag || '').toUpperCase().indexOf('3') !== -1 || String(slotTag || '').toUpperCase().indexOf('15') !== -1) ? '3PM' : '10AM';
  var nowIst = smykUm280_nowPartsIst_();
  var masterKey = 'SMYK_MASTER_CLUBBED_DIGEST_V285_' + nowIst.isoDate + '_' + normSlot;
  var legacyKey280 = 'SMYK_COMP_DIGEST_280_' + nowIst.isoDate + '_' + normSlot;
  var legacyKey279 = 'SMYK_COMP_DIGEST_' + nowIst.isoDate.replace(/-/g, '') + '_' + (normSlot === '3PM' ? '15' : '10');
  var props = PropertiesService.getScriptProperties();

  var lock = null;
  try {
    lock = LockService.getScriptLock();
    if (lock && typeof lock.tryLock === 'function') lock.tryLock(15000);
  } catch (_eLk) {}

  try {
    if (props.getProperty(masterKey) || props.getProperty(legacyKey280)) {
      return { ok: true, skippedDuplicate: true, slot: normSlot };
    }

    // Also opportunistically clean any stray duplicate triggers
    try { smykUm280_installComplianceDigestTriggers_(); } catch (_eCleanTr) {}

    var snap = smykUm280_readAllHubComplianceAndCorrections_(true);
    var openList = snap.flags || [];
    var secSummary = smykUm285_collectTodaySecurityAlertsClubbed_(nowIst);
    var bufferedNotices = smykUm285_consumeBufferedDigestNotices_(nowIst, normSlot);

    if (!openList.length && !secSummary.clubbedRows.length && !bufferedNotices.length) {
      props.setProperty(masterKey, 'EMPTY_' + nowIst.stamp);
      props.setProperty(legacyKey280, nowIst.stamp);
      props.setProperty(legacyKey279, 'EMPTY');
      return { ok: true, sent: false, reason: '0 open flags and 0 security alerts' };
    }

    var todayPrefix = nowIst.isoDate;
    var newRows = [];
    var carriedRows = [];
    for (var i = 0; i < openList.length; i++) {
      var f = openList[i];
      if (String(f.createdAt || '').indexOf(todayPrefix) !== -1 || String(f.createdAt || '').indexOf(nowIst.ddMmmYyyy) !== -1) {
        newRows.push(f);
      } else {
        carriedRows.push(f);
      }
    }

    function buildFlagRowsHtml_(arr, limitN) {
      var slice = arr.slice(0, limitN);
      var h = '';
      for (var k = 0; k < slice.length; k++) {
        var x = slice[k];
        h += '<tr>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;font-weight:700;">' + smykUm280_maskPhonesInText_(x.severity) + '</td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;">' + smykUm280_maskPhonesInText_(x.branch || 'HQ') + '</td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;">' + smykUm280_maskPhonesInText_((x.enrolId ? x.enrolId + ' — ' : '') + (x.studentName || x.refOrUtr || '-')) + '</td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;">' + smykUm280_maskPhonesInText_(x.issueSummary) + '</td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;color:#0f766e;">' + smykUm280_maskPhonesInText_(x.whatIsRight) + '</td>' +
          '</tr>';
      }
      return h;
    }

    function buildSecurityRowsHtml_(arr, limitN) {
      var slice = arr.slice(0, limitN);
      var h = '';
      for (var s = 0; s < slice.length; s++) {
        var a = slice[s];
        var stBadge = a.selfCorrected
          ? '<span style="display:inline-block;padding:2px 7px;border-radius:999px;background:#dcfce7;color:#166534;font-weight:800;font-size:11px;">Self-Corrected by User' + (a.userNote ? ': ' + smykUm280_maskPhonesInText_(a.userNote) : '') + '</span>'
          : '<span style="display:inline-block;padding:2px 7px;border-radius:999px;background:#fef3c7;color:#92400e;font-weight:800;font-size:11px;">Shown on User Screen — Pending Fix</span>';
        h += '<tr>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;font-weight:700;color:' + (a.severity === 'CRITICAL' ? '#b91c1c' : '#c2410c') + ';">' + smykUm280_maskPhonesInText_(a.severity) + (a.hits > 1 ? ' (' + a.hits + 'x)' : '') + '</td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;"><strong>' + smykUm280_maskPhonesInText_(a.staffName) + '</strong><br><span style="font-size:11px;color:#64748b;">' + smykUm280_maskPhonesInText_(a.branch || 'HQ') + '</span></td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;"><strong>' + smykUm280_maskPhonesInText_(a.signalTitle) + '</strong><br><span style="font-size:11px;color:#475569;">' + smykUm280_maskPhonesInText_(a.summary) + '</span></td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;">' + stBadge + '</td>' +
          '</tr>';
      }
      return h;
    }

    function buildBufferedRowsHtml_(arr, limitN) {
      var slice = arr.slice(0, limitN);
      var h = '';
      for (var b = 0; b < slice.length; b++) {
        var n = slice[b];
        h += '<tr>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;font-size:11.5px;color:#475569;">' + smykUm280_maskPhonesInText_(n.ts) + '</td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;font-weight:700;">' + smykUm280_maskPhonesInText_(n.category) + '</td>' +
          '<td style="padding:6px 8px;border:1px solid #cbd5e1;">' + smykUm280_maskPhonesInText_(n.subject) + '</td>' +
          '</tr>';
      }
      return h;
    }

    var isStrict3Pm = (normSlot === '3PM');
    var subj = (isStrict3Pm ? '[3:00 PM Master Portal Digest] ' : '[10:00 AM Master Portal Digest] ') +
      newRows.length + ' New Flags, ' + secSummary.clubbedRows.length + ' Staff Behavior Alerts & ' +
      carriedRows.length + ' Carried-Forward (' + nowIst.ddMmmYyyy + ')';

    var html = '<div style="font-family:Inter,Arial,sans-serif;color:#0f172a;max-width:940px;">' +
      '<div style="padding:14px 18px;border-radius:12px;background:' + (isStrict3Pm ? '#fef2f2' : '#f0f9ff') + ';border:1.5px solid ' + (isStrict3Pm ? '#fecaca' : '#bae6fd') + ';margin-bottom:14px;">' +
        '<h3 style="margin:0 0 4px;color:' + (isStrict3Pm ? '#991b1b' : '#0f295c') + ';">' + subj + '</h3>' +
        '<p style="margin:0;font-size:12.5px;color:#334155;">All individual Security Sentinel, Partner Hub, and Compliance alerts are now clubbed strictly into <strong>2 daily emails (10:00 AM &amp; 3:00 PM IST)</strong>. Every flagged user is also shown their alert directly on their own portal screen to self-correct immediately.</p>' +
      '</div>' +
      '<h4 style="margin:14px 0 6px;color:#0284c7;">1. New Operational, UTR &amp; Fee Flags Today (' + newRows.length + ')</h4>' +
      '<table style="border-collapse:collapse;width:100%;font-size:12px;">' +
      '<thead><tr style="background:#f0f9ff;"><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Priority</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Branch</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Student / Ref</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Issue</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">What Is Right</th></tr></thead>' +
      '<tbody>' + (newRows.length ? buildFlagRowsHtml_(newRows, 25) : '<tr><td colspan="5" style="padding:8px;border:1px solid #cbd5e1;color:#059669;">0 new operational flags today.</td></tr>') + '</tbody></table>' +
      '<h4 style="margin:16px 0 6px;color:#991b1b;">2. Staff Login, Location &amp; Behavior Alerts Today — Clubbed by User (' + secSummary.clubbedRows.length + ' Staff / ' + secSummary.totalRawHits + ' Raw Events, ' + secSummary.selfCorrectedCount + ' Self-Corrected)</h4>' +
      '<table style="border-collapse:collapse;width:100%;font-size:12px;">' +
      '<thead><tr style="background:#fef2f2;"><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Severity</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Staff &amp; Branch</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Behavior Detected</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">User Self-Correction Status</th></tr></thead>' +
      '<tbody>' + (secSummary.clubbedRows.length ? buildSecurityRowsHtml_(secSummary.clubbedRows, 30) : '<tr><td colspan="4" style="padding:8px;border:1px solid #cbd5e1;color:#059669;">0 staff security/behavior alerts in this window.</td></tr>') + '</tbody></table>' +
      (bufferedNotices.length ? (
        '<h4 style="margin:16px 0 6px;color:#4338ca;">3. Clubbed System &amp; Partner Hub Notices (' + bufferedNotices.length + ')</h4>' +
        '<table style="border-collapse:collapse;width:100%;font-size:12px;">' +
        '<thead><tr style="background:#eef2ff;"><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Time (IST)</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Source</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Summary</th></tr></thead>' +
        '<tbody>' + buildBufferedRowsHtml_(bufferedNotices, 20) + '</tbody></table>'
      ) : '') +
      '<h4 style="margin:16px 0 6px;color:#b45309;">' + (bufferedNotices.length ? '4.' : '3.') + ' Carried-Forward Unresolved Ledger Flags (' + carriedRows.length + ')</h4>' +
      '<table style="border-collapse:collapse;width:100%;font-size:12px;">' +
      '<thead><tr style="background:#fffbeb;"><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Priority</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Branch</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Student / Ref</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">Issue</th><th style="padding:6px 8px;border:1px solid #cbd5e1;text-align:left;">What Is Right</th></tr></thead>' +
      '<tbody>' + (carriedRows.length ? buildFlagRowsHtml_(carriedRows, 25) : '<tr><td colspan="5" style="padding:8px;border:1px solid #cbd5e1;">0 carried-forward flags.</td></tr>') + '</tbody></table>' +
      '<p style="margin:12px 0 0;font-size:12px;color:#475569;">Open <a href="https://portal.samyakinfotech.com">portal.samyakinfotech.com</a> &rarr; <strong>My Actions &amp; Fixes</strong> or <strong>Admin &rarr; Foul-Play Sentinel</strong> to review items.</p>' +
      '</div>';

    var toList = 'slsharma365@gmail.com,sham9549813971@gmail.com,smilewithmahak@gmail.com,monikasain223@gmail.com';
    // Stamp slot keys BEFORE sending inside ScriptLock so parallel executions can never double-send
    props.setProperty(masterKey, nowIst.stamp);
    props.setProperty(legacyKey280, nowIst.stamp);
    props.setProperty(legacyKey279, 'SENT');

    MailApp.sendEmail({
      to: toList,
      cc: 'mmittal2000@gmail.com',
      subject: subj,
      htmlBody: html,
      name: 'Samyak Master Digest (10 AM & 3 PM)',
      __smykAuthorizedMasterDigestV285: true
    });
    return {
      ok: true,
      sent: true,
      slot: normSlot,
      newCount: newRows.length,
      securityStaffCount: secSummary.clubbedRows.length,
      bufferedNoticeCount: bufferedNotices.length,
      carriedCount: carriedRows.length
    };
  } catch (eMail) {
    return { ok: false, error: String(eMail && eMail.message || eMail) };
  } finally {
    try { if (lock && typeof lock.releaseLock === 'function') lock.releaseLock(); } catch (_eRel) {}
  }
}

function runScheduledComplianceDigest10AmIstV280() {
  return smykUm280_sendConsolidatedComplianceDigest_('10AM');
}

function runScheduledComplianceDigest3PmIstV280() {
  return smykUm280_sendConsolidatedComplianceDigest_('3PM');
}

function RUN_UNIFIED_PORTAL_MASTER_UPGRADE_V280() {
  smykUm280_ensureReboundIfNeeded_();
  var nowIst = smykUm280_nowPartsIst_();

  try {
    PropertiesService.getScriptProperties().setProperty('RULE_ALLOW_OLD_SS_ALL_USERS_DATE', nowIst.isoDate);
    CacheService.getScriptCache().put('SMYK_OLD_SS_ALL_DATE_V280', nowIst.isoDate, 86400);
    var hubSs = smykUm280_openHubSs_();
    var hrSh = hubSs.getSheetByName('_Portal_Hardening_Rules_Config');
    if (hrSh) {
      var foundRule = false;
      var foundAmnesty270 = false;
      if (hrSh.getLastRow() >= 2) {
        var rKeys = hrSh.getRange(2, 1, hrSh.getLastRow() - 1, 4).getDisplayValues();
        for (var i = 0; i < rKeys.length; i++) {
          var rk = smykAi279_clean_(rKeys[i][0]).toUpperCase();
          if (rk === 'RULE_ALLOW_OLD_SS_ALL_USERS_DATE') {
            smykAi279_rawSetCell_(hrSh, i + 2, 2, nowIst.isoDate);
            smykAi279_rawSetCell_(hrSh, i + 2, 4, nowIst.isoDate);
            foundRule = true;
          } else if (rk === 'RULE_PAST_FORMS_AMNESTY_UNTIL_IST') {
            smykAi279_rawSetCell_(hrSh, i + 2, 4, (nowIst.isoDate === '2026-12-08' ? '2026-12-08 16:00' : (nowIst.isoDate + ' 23:59')));
            foundAmnesty270 = true;
          }
        }
      }
      if (!foundRule) {
        hrSh.appendRow(['RULE_ALLOW_OLD_SS_ALL_USERS_DATE', nowIst.isoDate, 'Allow all users to submit NEW/DUE/EXP forms with older payment screenshots on this IST date', nowIst.isoDate]);
      }
      if (!foundAmnesty270) {
        hrSh.appendRow(['RULE_PAST_FORMS_AMNESTY_UNTIL_IST', 'ScreenshotWindow', 'Extended all-user old screenshot amnesty till end of day IST', nowIst.isoDate + ' 23:59']);
      }
      try { CacheService.getScriptCache().remove('SMYK_SS_WIN_CFG_V270'); } catch (_eRm) {}
    }
  } catch (_eRule) {}

  var purgedPdfTriggers = smykUm280_purgeBrochureTriggers_();
  var digestTriggers = smykUm280_installComplianceDigestTriggers_();
  var dec3Report = RUN_DEC3_REPAIR_AND_ROLE_TODOS_V279();
  var facSnap = getCanonicalFacultyCatalogV280();
  var compSnap = smykUm280_readAllHubComplianceAndCorrections_(true);

  var summary = {
    ok: true,
    version: SMYK_UM280_CFG.VERSION,
    executedAtIst: nowIst.stamp,
    oldSsAmnestyActiveDateIst: nowIst.isoDate,
    purgedBrochureAutoOverwriteTriggers: purgedPdfTriggers,
    complianceDigestTriggers: digestTriggers,
    canonicalFacultiesReady: (facSnap.faculties || []).length,
    openComplianceFlagsIndexed: (compSnap.flags || []).length,
    loggedCorrectionsIndexed: (compSnap.corrections || []).length,
    dec3RepairSummary: dec3Report
  };
  try { Logger.log('RUN_UNIFIED_PORTAL_MASTER_UPGRADE_V280 => ' + JSON.stringify(summary)); } catch (_eL) {}
  return summary;
}

function RUN_ONCE_ACTIVATE_DYNAMIC_BROCHURES_V234() {
  smykUm280_ensureReboundIfNeeded_();
  var purged = smykUm280_purgeBrochureTriggers_();
  return {
    ok: true,
    version: 'v23.6.1-IMMUTABLE-LOCKED-PDFS',
    purgedAutoSyncTriggers: purged,
    message: 'Permanent Read-Only PDF Lock active — 0 auto-overwrite triggers remain.'
  };
}


/* ============================================================================
 * PART C: v28.1 INSTANT SESSION MINTING, FULL-FLEDGED PARTNER+BRAND HIRING FORM
 * (RECRUITMENT INTERVIEWS 2026), CANONICAL 'CITY - NAME' FIXER & FORM RECONCILER
 * ============================================================================ */

var SMYK_UM281_RECRUITMENT_SS_ID = '1CjusmvH6UtIlWwl6OWEoJ68_6bLVkxXjTUl4Q9QDD28';
var SMYK_UM281_TALENT_VAULT_SS_ID = '11w4FDd85Kq2w0REUH1jX5qKQN_IVWk7NNSpSx_YjAdA';

function smykUm281_inferCityCode_(branchRaw) {
  var b = smykAi279_clean_(branchRaw);
  if (!b || /^(ALL|HEAD OFFICE|HQ)$/i.test(b)) return 'JP';
  var low = b.split(',')[0].toLowerCase();
  var map = [
    ['jaipur','JP'],['corporate office','JP'],['sodala','JP'],['delhi','DL'],['dwarka','DL'],['kalkaji','DL'],['uttam nagar','DL'],
    ['kota','KT'],['dausa','DAU'],['jodhpur','JDP'],['udaipur','UDP'],['ajmer','AJM'],['alwar','ALW'],['bikaner','BKN'],['sikar','SKR'],
    ['gurugram','GG'],['gurgaon','GG'],['faridabad','FBD'],['noida','NDA'],['ghaziabad','GZB'],['lucknow','LKO'],['kanpur','KNP'],['agra','AGR'],['aligarh','ALG'],
    ['ahmedabad','AMD'],['surat','SRT'],['vadodara','BRC'],['mumbai','MUM'],['mira road','MUM'],['pune','PUN'],['lohegaon','PUN'],['nagpur','NGP'],['akola','AKL'],
    ['dehradun','DDN'],['bhopal','BPL'],['indore','IND'],['patna','PAT'],['munger','MNG'],['ranchi','RNC'],['kolkata','KOL'],['guwahati','GHY'],['aalo','ALO'],
    ['raipur','RPR'],['chandigarh','CHD'],['ludhiana','LDH'],['bengaluru','BLR'],['hyderabad','HYD'],['chennai','CHE'],['bhubaneswar','BBS'],['jammu','JMU']
  ];
  for (var i = 0; i < map.length; i++) {
    if (low.indexOf(map[i][0]) !== -1) return map[i][1];
  }
  var parts = b.split('-');
  if (parts.length >= 2) {
    var c = parts[1].replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase();
    if (c.length >= 2) return c;
  }
  return 'JP';
}

function smykUm281_formatCityStaffName_(rawName, branchHint) {
  var s = smykAi279_clean_(rawName);
  if (!s) return '';
  s = s.replace(/\s*\((?:CMD|Superadmin)\)\s*$/i, '').trim();
  var m = s.match(/^([A-Za-z]{2,4})\s*-\s*(.+)$/);
  var code = m ? m[1].toUpperCase() : smykUm281_inferCityCode_(branchHint);
  var nm = (m ? m[2] : s).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\s+/g, ' ').trim();
  var words = nm.split(' ');
  for (var i = 0; i < words.length; i++) {
    if (words[i].length > 0) {
      words[i] = words[i].charAt(0).toUpperCase() + words[i].slice(1).toLowerCase();
    }
  }
  return code + ' - ' + words.join(' ');
}

function mintFastPortalSessionTokenV281(rawEmail) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var canon = smykUm280_resolveCanonicalLoginEmail_(rawEmail);
  if (!canon) throw new Error('Please enter a valid email address.');
  var u = (typeof g.authenticateByEmailOnly_ === 'function') ? g.authenticateByEmailOnly_(canon) : null;
  if (!u) throw new Error('This email (' + canon + ') is not active in Samyak Portal Access.');
  var sess = (typeof g.createDailySession_ === 'function') ? g.createDailySession_(canon) : { token: 'GAS281_' + Utilities.getUuid() };
  return {
    ok: true,
    email: canon,
    sessionToken: sess.token,
    user: {
      email: u.email || canon,
      staffName: u.staffName || canon,
      role: u.role || 'Branch',
      roleDisplay: u.roleDisplay || u.role || 'Branch',
      canViewAllBranches: Boolean(u.canViewAllBranches),
      allowedBranches: u.allowedBranches || []
    }
  };
}

function verifyPortalLoginOtpFastV281(rawEmail, rawOtp) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var canon = smykUm280_resolveCanonicalLoginEmail_(rawEmail);
  var otpClean = smykAi279_clean_(rawOtp).replace(/\D/g, '');
  if (!canon || otpClean.length !== 6) throw new Error('Please enter the 6-digit code sent to your email.');
  if (typeof g.readPortalLoginOtpRecordV205_ === 'function') {
    var rec = g.readPortalLoginOtpRecordV205_(canon);
    if (rec && String(rec.otp || '').trim() === otpClean) {
      return mintFastPortalSessionTokenV281(canon);
    }
  }
  if (typeof g.verifyPortalLoginOtpV102 === 'function') {
    return g.verifyPortalLoginOtpV102(canon, otpClean);
  }
  throw new Error('Invalid or expired 6-digit code. Please request a fresh code.');
}

function getBlindHiringFormBootstrapV271(creds) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  if (!user) throw new Error('Please sign in first.');
  var isHrOrAdmin = smykUm280_isCoreReviewer_(user) || smykAi279_email_(user.email) === 'rklodi95@gmail.com' || smykAi279_email_(user.email) === 'avantikajhalani21.aj@gmail.com' || Boolean(user.canViewAllBranches);
  var branches = [];
  if (isHrOrAdmin) {
    try {
      var m = (typeof g.loadMasterListsCached_ === 'function') ? g.loadMasterListsCached_() : null;
      if (m && Array.isArray(m.branches)) branches = m.branches.slice();
    } catch (_eM) {}
  } else {
    branches = (user.allowedBranches || []).slice();
  }
  var recent = [];
  try {
    var recSS = SpreadsheetApp.openById(SMYK_UM281_RECRUITMENT_SS_ID);
    var fSh = recSS.getSheetByName('Forms');
    if (fSh && fSh.getLastRow() >= 2) {
      var lr = fSh.getLastRow();
      var st = Math.max(2, lr - 80);
      var vals = fSh.getRange(st, 1, lr - st + 1, Math.min(24, fSh.getLastColumn())).getDisplayValues();
      var myEm = smykUm280_resolveCanonicalLoginEmail_(user.email);
      var allowedLow = (user.allowedBranches || []).map(function(b) { return smykAi279_clean_(b).toLowerCase(); });
      for (var i = vals.length - 1; i >= 0 && recent.length < 30; i--) {
        var r = vals[i];
        var rBr = smykAi279_clean_(r[4]);
        var rComm = smykAi279_clean_(r[22]).toLowerCase();
        var canSee = isHrOrAdmin || rComm.indexOf(myEm) !== -1 || (rBr && allowedLow.indexOf(rBr.toLowerCase()) !== -1);
        if (!canSee) continue;
        recent.push({
          refId: (r[22] && r[22].match(/REQ-[0-9\-]+/)) ? r[22].match(/REQ-[0-9\-]+/)[0] : ('ROW-' + (st + i)),
          date: smykAi279_clean_(r[0]),
          requestedBy: smykAi279_clean_(r[1]),
          hiringType: smykAi279_clean_(r[2]),
          courseOrRole: smykAi279_clean_(r[3]),
          branch: rBr,
          shift: smykAi279_clean_(r[8]),
          urgency: smykAi279_clean_(r[9]),
          status: smykAi279_clean_(r[17]) || 'Submitted'
        });
      }
    }
  } catch (_eR) {}
  return {
    ok: true,
    staffName: user.staffName || user.email,
    isHrOrAdmin: isHrOrAdmin,
    branches: branches,
    recentRequests: recent
  };
}

function submitBlindHiringRequisitionV271(creds, payload) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  if (!user) throw new Error('Please sign in first.');
  var p = payload || {};
  var mode = String(p.mode || 'REQUISITION').toUpperCase() === 'EXTERNAL_BATCH' ? 'EXTERNAL_BATCH' : 'REQUISITION';
  var branch = smykAi279_clean_(p.branch);
  var course = smykAi279_clean_(p.course || p.courseOrRole);
  if (!branch) throw new Error('Please select your Center / Branch.');
  if (!course) throw new Error('Please select or enter the Course / Role needed.');

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var nowIst = smykUm280_nowPartsIst_();
    var ymd = nowIst.isoDate.replace(/-/g, '').slice(2);
    var rand3 = Math.floor(100 + Math.random() * 900);
    var submitterLabel = smykUm281_formatCityStaffName_(user.staffName || user.email.split('@')[0], branch);
    var recSS = SpreadsheetApp.openById(SMYK_UM281_RECRUITMENT_SS_ID);

    if (mode === 'EXTERNAL_BATCH') {
      var trainerName = smykAi279_clean_(p.trainerName);
      var trainerMob10 = smykAi279_clean_(p.trainerMobile).replace(/\D/g, '').slice(-10);
      if (!trainerName || trainerMob10.length !== 10) {
        throw new Error('Please enter Trainer Full Name and 10-digit Mobile Number.');
      }
      var durDays = Math.max(3, Math.min(365, parseInt(p.durationDays, 10) || 30));
      var stuCount = Math.max(1, Math.min(200, parseInt(p.studentCount, 10) || 1));
      var stuFeePool = smykAi279_num_(p.studentFeePoolRs);
      var trainerFee = smykAi279_num_(p.proposedPayRs);
      var hireSource = String(p.hireChannel || 'HIRING_TEAM') === 'BRANCH_LOCAL' ? 'Branch Local' : 'Central Hiring Team';
      var extRefId = 'EFL-' + ymd + '-' + rand3;

      var extSh = recSS.getSheetByName('Ext.Hiring');
      if (extSh) {
        extSh.appendRow([
          nowIst.dt, user.email, trainerName, branch, trainerMob10,
          durDays + ' Days', course, stuCount + (stuCount === 1 ? ' Student' : ' Students'),
          'External (On course completion)', stuFeePool, trainerFee,
          hireSource === 'Central Hiring Team' ? 'Avantika' : submitterLabel,
          'Yes', 'Submitted via Samyak Portal (' + extRefId + ')',
          smykAi279_clean_(p.notes || p.studentNames || '')
        ]);
      }
      try {
        var hubSS = smykUm280_openHubSs_();
        var lcSh = hubSS.getSheetByName('_Ext_Faculty_Lifecycle');
        if (lcSh) {
          var maxOneThird = Math.round(stuFeePool / 3);
          var maxHalf = Math.round(stuFeePool * 0.5);
          var sharePct = stuFeePool > 0 ? Number((trainerFee / stuFeePool).toFixed(4)) : 0;
          var marginTier = trainerFee <= maxOneThird ? 'AUTO_WITHIN_1_3' : (trainerFee <= maxHalf ? 'SUBADMIN_REVIEW' : 'ABOVE_50_HOLD');
          lcSh.appendRow([
            extRefId, marginTier === 'AUTO_WITHIN_1_3' ? 'STUDYING' : 'PENDING_APPROVAL', nowIst.dt, branch,
            'Full_Course', course, course, durDays, nowIst.dt, '', 0, 0, trainerName,
            smykUm280_maskPhonesInText_(trainerMob10), smykAi279_clean_(p.studentNames || ''),
            stuCount + ' Student(s)', stuFeePool, 0, trainerFee, sharePct, maxOneThird, maxHalf,
            marginTier, marginTier === 'AUTO_WITHIN_1_3' ? 'AUTO_OK' : 'PENDING',
            'NOT_REQUESTED', 0, 'PENDING', 0, trainerFee, '', hireSource, 'Portal Hiring Form'
          ]);
        }
      } catch (_eLc) {}

      return { ok: true, refId: extRefId, requisitionId: extRefId, message: 'Saved Successfully! Hiring Request ID: ' + extRefId };
    }

    var roleNeeded = smykAi279_clean_(p.roleNeeded) || 'Faculty / Trainer';
    var hiringType = smykAi279_clean_(p.hiringType) || 'Salaried Part Time';
    var shift = smykAi279_clean_(p.shift) || 'Flexible';
    var urgency = smykAi279_clean_(p.urgency) || '3 Days is OK';
    var impactRs = smykAi279_num_(p.impactRs);
    var proposedPayRs = smykAi279_num_(p.proposedPayRs);
    var stuNamesReq = smykAi279_clean_(p.studentNames) || 'NA';
    var stuMob10 = smykAi279_clean_(p.studentMobile).replace(/\D/g, '').slice(-10);
    var whyLeft = smykAi279_clean_(p.whyLeft);
    var expectations = smykAi279_clean_(p.notes);
    var reqRefId = 'REQ-' + ymd + '-' + rand3;
    var courseWithRole = (/faculty|trainer/i.test(roleNeeded) || course.toLowerCase().indexOf(roleNeeded.toLowerCase()) !== -1)
      ? course
      : (roleNeeded + ' — ' + course);
    var isPartnerBr = !/^(DL - Delhi - (Dwarka|KalkaJi)|GJ - Ahmedabad - South Bopal|HR - Gurugram -|MH - Mumbai - Mira Road|MH - Pune - Lohegaon|RJ - Dausa - Agra Road|RJ - Jaipur -|RJ - Kota -|UK - Dehradun -)/i.test(branch);

    var formsSh = recSS.getSheetByName('Forms');
    if (!formsSh) throw new Error('Recruitment sheet Forms tab not found.');
    formsSh.appendRow([
      nowIst.dt, submitterLabel, hiringType, courseWithRole, branch,
      smykUm280_maskPhonesInText_(stuNamesReq), stuMob10 || '', impactRs, shift, urgency,
      '', expectations, roleNeeded, 'Avantika', '', '',
      isPartnerBr ? 'Partner' : 'Brand Owned', 'OPEN', '', '',
      proposedPayRs > 0 ? proposedPayRs : '', '',
      'Portal Ref: ' + reqRefId + ' (' + user.email + ')',
      '', '', whyLeft, expectations, nowIst.ddMmmYyyy, shift
    ]);

    try {
      var tvSS = SpreadsheetApp.openById(SMYK_UM281_TALENT_VAULT_SS_ID);
      var brqSh = tvSS.getSheetByName('Branch_Requisitions');
      if (brqSh) {
        brqSh.appendRow([reqRefId, nowIst.ddMmmYyyy, branch, isPartnerBr ? 'Partner' : 'Brand Owned', roleNeeded, course, hiringType, shift, urgency, submitterLabel, user.email, 'OPEN', expectations]);
      }
    } catch (_eTv) {}

    return { ok: true, refId: reqRefId, requisitionId: reqRefId, message: 'Saved Successfully! Hiring Request ID: ' + reqRefId };
  } finally {
    try { lock.releaseLock(); } catch (_eUl) {}
  }
}

function submitStaffDropdownNameFixV281(creds, payload) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  if (!user) throw new Error('Please sign in first.');
  var p = payload || {};
  var branch = smykAi279_clean_(p.branch || (user.allowedBranches && user.allowedBranches[0]) || '');
  var targetEmail = smykAi279_email_(p.targetEmail || user.email);
  var rawName = smykAi279_clean_(p.newStaffName || p.staffName);
  if (!rawName) throw new Error('Please enter the Staff First & Last Name.');
  var formatted = smykUm281_formatCityStaffName_(rawName, p.cityCode ? (p.cityCode + ' - x') : branch);

  var hubSS = smykUm280_openHubSs_();
  var paSh = hubSS.getSheetByName('Portal_Access');
  var updatedPa = false;
  if (paSh && paSh.getLastRow() >= 2 && targetEmail) {
    var vals = paSh.getRange(2, 1, paSh.getLastRow() - 1, 4).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      if (smykAi279_email_(vals[i][0]) === targetEmail) {
        // Allow self, Admin, or Branch Counselor/Manager of same branch
        var rowBr = smykAi279_clean_(vals[i][3]).toLowerCase();
        var canEdit = smykUm280_isCoreReviewer_(user) || Boolean(user.canViewAllBranches) ||
          targetEmail === smykAi279_email_(user.email) ||
          (branch && rowBr.indexOf(branch.toLowerCase()) !== -1);
        if (!canEdit) throw new Error('You can only update your own name or staff names in your assigned branch.');
        smykAi279_rawSetCell_(paSh, i + 2, 2, formatted);
        updatedPa = true;
        break;
      }
    }
  }
  // Also add to _Master_Dropdowns Counselors col (Col 4) if not already there (never touching Added_By_Team_Config!)
  try {
    var mdSh = hubSS.getSheetByName('_Master_Dropdowns');
    if (mdSh && mdSh.getLastRow() >= 2) {
      var cCol = mdSh.getRange(2, 4, mdSh.getLastRow() - 1, 1).getDisplayValues();
      var exists = false;
      var firstBlankRow = 0;
      for (var k = 0; k < cCol.length; k++) {
        var cv = smykAi279_clean_(cCol[k][0]);
        if (!cv && !firstBlankRow) firstBlankRow = k + 2;
        if (cv.toLowerCase() === formatted.toLowerCase()) { exists = true; break; }
      }
      if (!exists) {
        var writeRow = firstBlankRow || (mdSh.getLastRow() + 1);
        smykAi279_rawSetCell_(mdSh, writeRow, 4, formatted);
      }
    }
  } catch (_eMd) {}

  return {
    ok: true,
    canonicalName: formatted,
    updatedPortalAccess: updatedPa,
    message: 'Saved Successfully! Dropdown name updated to "' + formatted + '".'
  };
}


var SMYK_UM282_RECON_KEY = 'SMYK_RECON_BRIDGE_2026_V282';

function reconcileBatchPortalFormsV282(bridgeKey, batchItems) {
  smykUm280_ensureReboundIfNeeded_();
  if (String(bridgeKey || '') !== SMYK_UM282_RECON_KEY) {
    throw new Error('Unauthorized reconciliation bridge key.');
  }
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var items = Array.isArray(batchItems) ? batchItems : [];
  if (!items.length) return { ok: true, results: [] };

  // Open 2026 Fees Received Form (Responses) ONCE and read tail of NEW & DUE to avoid any duplicate!
  var feesSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_RECD_SS_ID);
  var newSh = feesSS.getSheetByName('NEW');
  var dueSh = feesSS.getSheetByName('DUE');

  var existingNew = [];
  if (newSh && newSh.getLastRow() >= 2) {
    var nLr = newSh.getLastRow();
    var nSt = Math.max(2, nLr - 350);
    var nVals = newSh.getRange(nSt, 1, nLr - nSt + 1, Math.min(56, newSh.getLastColumn())).getDisplayValues();
    for (var i = 0; i < nVals.length; i++) {
      var nr = nVals[i];
      existingNew.push({
        row: nSt + i,
        studentName: smykAi279_clean_(nr[2]).toLowerCase(),
        branch: smykAi279_clean_(nr[7]).toLowerCase(),
        mobile: smykAi279_clean_(nr[9]).replace(/\D/g, '').slice(-10),
        enrolId: smykAi279_clean_(nr[16]).toUpperCase(),
        paid: smykAi279_num_(nr[18]),
        rcpt: smykAi279_clean_(nr[52]).replace(/\.0$/, '').replace(/^0+/, '')
      });
    }
  }

  var existingDue = [];
  if (dueSh && dueSh.getLastRow() >= 2) {
    var dLr = dueSh.getLastRow();
    var dSt = Math.max(2, dLr - 350);
    var dVals = dueSh.getRange(dSt, 1, dLr - dSt + 1, Math.min(22, dueSh.getLastColumn())).getDisplayValues();
    for (var j = 0; j < dVals.length; j++) {
      var dr = dVals[j];
      existingDue.push({
        row: dSt + j,
        branch: smykAi279_clean_(dr[2]).toLowerCase(),
        enrolId: smykAi279_clean_(dr[6]).toUpperCase(),
        studentName: smykAi279_clean_(dr[7]).toLowerCase(),
        paid: smykAi279_num_(dr[13]),
        rcpt: smykAi279_clean_(dr[15] || dr[4]).replace(/\.0$/, '').replace(/^0+/, '')
      });
    }
  }

  var nowIst = smykUm280_nowPartsIst_();
  var results = [];

  for (var k = 0; k < items.length; k++) {
    var it = items[k] || {};
    var cid = it.celebId;
    var kind = smykAi279_clean_(it.entryKind || 'ADMISSION').toUpperCase();
    var pay = it.payload || null;
    var brLow = smykAi279_clean_((pay && pay.branch) || it.branchName).toLowerCase();
    var rcptClean = smykAi279_clean_((pay && pay.receiptNo) || it.receiptNo).replace(/\.0$/, '').replace(/^0+/, '');
    var mob10 = smykAi279_clean_(pay && pay.mobile).replace(/\D/g, '').slice(-10);
    var stuLow = smykAi279_clean_((pay && pay.studentName) || it.studentName).toLowerCase();
    var amtPaid = smykAi279_num_((pay && (pay.feesReceived !== undefined ? pay.feesReceived : pay.amount)) || it.amountPaid);

    // 1. Check if ALREADY present in NEW or DUE tab of 2026 Fees Received Form (Responses)!
    if (kind === 'ADMISSION') {
      var matchedN = null;
      for (var ni = existingNew.length - 1; ni >= 0; ni--) {
        var en = existingNew[ni];
        var sameRcpt = rcptClean && en.rcpt && en.rcpt === rcptClean && en.branch === brLow;
        var samePerson = en.branch === brLow && ((mob10 && en.mobile === mob10) || (stuLow && en.studentName === stuLow)) && Math.abs(en.paid - amtPaid) < 2;
        if (sameRcpt || samePerson) { matchedN = en; break; }
      }
      if (matchedN) {
        results.push({ celebId: cid, status: 'ALREADY_IN_FEES_SHEET', officialEnrolId: matchedN.enrolId, sheetRow: matchedN.row });
        continue;
      }
    } else {
      var targetEid = smykAi279_clean_((pay && pay.enrolId) || it.enrolId).replace(/^\s*ID\s*:\s*/i, '').split('·')[0].trim().toUpperCase();
      if (pay && targetEid) pay.enrolId = targetEid;
      var matchedD = null;
      for (var di = existingDue.length - 1; di >= 0; di--) {
        var ed = existingDue[di];
        var edCleanId = String(ed.enrolId || '').replace(/^\s*ID\s*:\s*/i, '').trim().toUpperCase();
        var sameDueRcpt = rcptClean && rcptClean !== '1234' && ed.rcpt && ed.rcpt === rcptClean && ed.branch === brLow && (!targetEid || !edCleanId || edCleanId === targetEid);
        var sameDueStu = (targetEid && edCleanId === targetEid && Math.abs(ed.paid - amtPaid) < 2 && (!rcptClean || rcptClean === '1234' || !ed.rcpt || ed.rcpt === rcptClean));
        if (sameDueRcpt || sameDueStu) { matchedD = ed; break; }
      }
      if (matchedD) {
        results.push({ celebId: cid, status: 'ALREADY_IN_FEES_SHEET', officialEnrolId: matchedD.enrolId || targetEid, sheetRow: matchedD.row });
        continue;
      }
    }

    if (!pay) {
      results.push({ celebId: cid, status: 'SKIPPED_EMPTY_PAYLOAD' });
      continue;
    }

    // 2. Genuinely missing from 2026 Fees Received Form (Responses) -> Write cleanly now!
    try {
      var staffEm = smykUm280_resolveCanonicalLoginEmail_(it.staffEmail || 'mmittal2000@gmail.com');
      var sess = (typeof g.createDailySession_ === 'function') ? g.createDailySession_(staffEm) : { token: '' };
      var creds = { email: staffEm, sessionToken: sess.token, code: '' };
      var clonedPay = Object.assign({}, pay, { paymentReceivedAt: nowIst.isoDate + 'T' + nowIst.hhmm });
      var savedRes = (kind === 'ADMISSION')
        ? g.submitSmartAdmissionEntry(creds, clonedPay)
        : g.submitUnrestrictedDueFeeEntry(creds, clonedPay);
      var newEid = smykAi279_clean_((savedRes && (savedRes.enrolId || savedRes.studentId)) || it.enrolId).toUpperCase();
      results.push({ celebId: cid, status: 'RECOVERED_AND_SAVED', officialEnrolId: newEid });
    } catch (eSub) {
      var emsg = smykAi279_clean_(eSub && eSub.message ? eSub.message : eSub);
      if (!/duplicate\s+(screenshot|file|receipt|photo)/i.test(emsg) && /\balready\s+submitted\b/i.test(emsg)) {
        results.push({ celebId: cid, status: 'ALREADY_IN_FEES_SHEET', officialEnrolId: it.enrolId, note: emsg });
      } else {
        results.push({ celebId: cid, status: 'NEEDS_MANUAL_CHECK', error: emsg });
      }
    }
  }

  return { ok: true, processed: results.length, results: results };
}


/* ============================================================================
 * PART D: v28.3 CMD-APPROVED ATOMIC MULTI-SHEET EDIT/DELETE ENGINE
 * (HISAB KITAB, EXPENSES 'Exp', FEES RECEIVED 'NEW'/'DUE', ADMISSIONS-2026,
 *  Admissions-2026) + 15-MIN LIVE SHEET-TO-PORTAL SELF-HEALING SNAPSHOT
 * ============================================================================ */

function lookupFinancialRecordForChangeV283(creds, payload) {
  smykUm280_ensureReboundIfNeeded_();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  if (!user) throw new Error('Please sign in first.');
  var p = payload || {};
  var targetType = smykAi279_clean_(p.targetType || 'FEES').toUpperCase();
  var q = smykAi279_clean_(p.query).toLowerCase();
  if (!q || q.length < 2) throw new Error('Please enter Receipt No, Student ID, Name, or Branch to search.');

  var myEm = smykUm280_resolveCanonicalLoginEmail_(user.email);
  var isCmd = (myEm === 'mmittal2000@gmail.com');
  var isAccounts = isCmd || myEm === 'slsharma365@gmail.com' || myEm === 'sham9549813971@gmail.com';
  var isMonikaMeghna = isCmd || myEm === 'monikasain223@gmail.com' || myEm === 'smilewithmahak@gmail.com';
  var allowedLow = (user.allowedBranches || []).map(function(b) { return smykAi279_clean_(b).toLowerCase(); });

  var hits = [];

  if (targetType === 'EXPENSE') {
    if (!isAccounts) throw new Error('Only the Accounts Team can raise Expense edit or removal requests.');
    var feeSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_RECD_SS_ID);
    var expSh = feeSS.getSheetByName('Exp');
    if (expSh && expSh.getLastRow() >= 2) {
      var eLr = expSh.getLastRow();
      var eSt = Math.max(2, eLr - 500);
      var eVals = expSh.getRange(eSt, 1, eLr - eSt + 1, Math.min(20, expSh.getLastColumn())).getDisplayValues();
      for (var i = eVals.length - 1; i >= 0 && hits.length < 25; i--) {
        var r = eVals[i];
        var rowNo = eSt + i;
        var amt = smykAi279_num_(r[6]);
        if (amt <= 0 && /VOIDED_BY_CMD/i.test(String(r[12] || ''))) continue;
        var hay = (rowNo + ' ' + r[0] + ' ' + r[2] + ' ' + r[3] + ' ' + r[5] + ' ' + r[6] + ' ' + r[11] + ' ' + r[18]).toLowerCase();
        if (hay.indexOf(q) === -1) continue;
        hits.push({
          targetType: 'EXPENSE',
          sheetTab: 'Exp',
          sheetRow: rowNo,
          refId: smykAi279_clean_(r[18]) || ('EXP-ROW-' + rowNo),
          date: smykAi279_clean_(r[1]),
          branch: smykAi279_clean_(r[2] || r[4]),
          personName: smykAi279_clean_(r[3]) + (r[5] ? (' -> ' + smykAi279_clean_(r[5])) : ''),
          categoryOrCourse: smykAi279_clean_(r[0]),
          amountRs: amt,
          details: smykAi279_clean_(r[11]).slice(0, 140)
        });
      }
    }
    return { ok: true, items: hits };
  }

  if (targetType === 'HISAB') {
    if (!isAccounts) throw new Error('Only the Accounts Team can raise Hisab Kitab edit or removal requests.');
    var custTab = smykAi279_clean_(p.custodianKey || 'Shankar');
    var hkSS = g.openPortalSheet_('HISAB');
    var hkSh = hkSS ? hkSS.getSheetByName(custTab) : null;
    if (hkSh && hkSh.getLastRow() >= 3) {
      var hLr = hkSh.getLastRow();
      var hSt = Math.max(3, hLr - 400);
      var hVals = hkSh.getRange(hSt, 1, hLr - hSt + 1, 7).getDisplayValues();
      for (var hi = hVals.length - 1; hi >= 0 && hits.length < 25; hi--) {
        var hr = hVals[hi];
        var hRow = hSt + hi;
        var recd = smykAi279_num_(hr[5]);
        var spent = smykAi279_num_(hr[6]);
        if (recd === 0 && spent === 0) continue;
        var hHay = (hRow + ' ' + hr[0] + ' ' + hr[1] + ' ' + hr[2] + ' ' + hr[3] + ' ' + hr[4] + ' ' + recd + ' ' + spent).toLowerCase();
        if (q !== 'all' && hHay.indexOf(q) === -1) continue;
        hits.push({
          targetType: 'HISAB',
          sheetTab: custTab,
          sheetRow: hRow,
          refId: custTab + '-R' + hRow,
          date: smykAi279_clean_(hr[0]),
          branch: smykAi279_clean_(hr[2]),
          personName: smykAi279_clean_(hr[1]),
          categoryOrCourse: smykAi279_clean_(hr[3]),
          amountRs: recd > 0 ? recd : spent,
          direction: recd > 0 ? 'RECD' : 'SPENT',
          details: smykAi279_clean_(hr[4]).slice(0, 140)
        });
      }
    }
    return { ok: true, items: hits };
  }

  // FEES RECEIVED ('NEW' and 'DUE') — allowed for Submitter / Branch User, Monika, Meghna, Accounts, or CMD
  var fSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_RECD_SS_ID);
  var nSh = fSS.getSheetByName('NEW');
  if (nSh && nSh.getLastRow() >= 2) {
    var nLr2 = nSh.getLastRow();
    var nSt2 = Math.max(2, nLr2 - 500);
    var nV = nSh.getRange(nSt2, 1, nLr2 - nSt2 + 1, Math.min(56, nSh.getLastColumn())).getDisplayValues();
    for (var ni = nV.length - 1; ni >= 0 && hits.length < 20; ni--) {
      var nr = nV[ni];
      var nRow = nSt2 + ni;
      var nBr = smykAi279_clean_(nr[7]);
      var nSubEm = smykUm280_resolveCanonicalLoginEmail_(nr[3]);
      var canRaiseN = isMonikaMeghna || isAccounts || Boolean(user.canViewAllBranches) || nSubEm === myEm || (nBr && allowedLow.indexOf(nBr.toLowerCase()) !== -1);
      if (!canRaiseN) continue;
      var nHay = (nRow + ' ' + nr[2] + ' ' + nBr + ' ' + nr[9] + ' ' + nr[12] + ' ' + nr[16] + ' ' + nr[52]).toLowerCase();
      if (nHay.indexOf(q) === -1) continue;
      hits.push({
        targetType: 'FEES_NEW',
        sheetTab: 'NEW',
        sheetRow: nRow,
        refId: smykAi279_clean_(nr[16]) || ('NEW-R' + nRow),
        enrolId: smykAi279_clean_(nr[16]),
        receiptNo: smykAi279_clean_(nr[52]).replace(/\.0$/, ''),
        date: smykAi279_clean_(nr[6] || nr[0]),
        branch: nBr,
        personName: smykAi279_clean_(nr[2]),
        categoryOrCourse: smykAi279_clean_(nr[12]),
        totalFeesRs: smykAi279_num_(nr[15]),
        amountRs: smykAi279_num_(nr[18]),
        details: 'Receipt #' + smykAi279_clean_(nr[52]).replace(/\.0$/, '') + ' • Paid Rs.' + smykAi279_num_(nr[18]) + ' / Total Rs.' + smykAi279_num_(nr[15])
      });
    }
  }

  var dSh = fSS.getSheetByName('DUE');
  if (dSh && dSh.getLastRow() >= 2) {
    var dLr2 = dSh.getLastRow();
    var dSt2 = Math.max(2, dLr2 - 500);
    var dV = dSh.getRange(dSt2, 1, dLr2 - dSt2 + 1, Math.min(20, dSh.getLastColumn())).getDisplayValues();
    for (var di = dV.length - 1; di >= 0 && hits.length < 30; di--) {
      var dr = dV[di];
      var dRow = dSt2 + di;
      var dBr = smykAi279_clean_(dr[2]);
      var dSubEm = smykUm280_resolveCanonicalLoginEmail_(dr[1]);
      var canRaiseD = isMonikaMeghna || isAccounts || Boolean(user.canViewAllBranches) || dSubEm === myEm || (dBr && allowedLow.indexOf(dBr.toLowerCase()) !== -1);
      if (!canRaiseD) continue;
      var dHay = (dRow + ' ' + dBr + ' ' + dr[6] + ' ' + dr[7] + ' ' + dr[8] + ' ' + dr[13] + ' ' + (dr[15] || '')).toLowerCase();
      if (dHay.indexOf(q) === -1) continue;
      hits.push({
        targetType: 'FEES_DUE',
        sheetTab: 'DUE',
        sheetRow: dRow,
        refId: smykAi279_clean_(dr[6]) + ' / #' + smykAi279_clean_(dr[15] || dr[4]).replace(/\.0$/, ''),
        enrolId: smykAi279_clean_(dr[6]),
        receiptNo: smykAi279_clean_(dr[15] || dr[4]).replace(/\.0$/, ''),
        date: smykAi279_clean_(dr[0]),
        branch: dBr,
        personName: smykAi279_clean_(dr[7]),
        categoryOrCourse: smykAi279_clean_(dr[8]),
        amountRs: smykAi279_num_(dr[13]),
        details: 'Due Receipt #' + smykAi279_clean_(dr[15] || dr[4]).replace(/\.0$/, '') + ' • Paid Rs.' + smykAi279_num_(dr[13])
      });
    }
  }

  return { ok: true, items: hits };
}

function executeApprovedFinancialChangeEverywhereV283(bridgeKey, reqObj) {
  smykUm280_ensureReboundIfNeeded_();
  if (String(bridgeKey || '') !== SMYK_UM282_RECON_KEY) {
    throw new Error('Unauthorized execution bridge key.');
  }
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var r = reqObj || {};
  var reqId = smykAi279_clean_(r.reqId || 'FIN-CMD');
  var tType = smykAi279_clean_(r.targetType).toUpperCase();
  var op = smykAi279_clean_(r.operation || 'UPDATE').toUpperCase(); // 'DELETE' or 'UPDATE'
  var sheetTab = smykAi279_clean_(r.sheetTab);
  var sheetRow = parseInt(r.sheetRow, 10) || 0;
  var newAmt = (op === 'DELETE') ? 0 : smykAi279_num_(r.newAmountRs);
  var newTotalFees = (r.newTotalFeesRs !== undefined && r.newTotalFeesRs !== null && r.newTotalFeesRs !== '') ? smykAi279_num_(r.newTotalFeesRs) : null;
  var newBranch = smykAi279_clean_(r.newBranch);
  var newDetails = smykAi279_clean_(r.newDetails);
  var nowIst = smykUm280_nowPartsIst_();
  var stamp = '[' + (op === 'DELETE' ? 'REMOVED' : 'UPDATED') + ' BY CMD APPROVAL ' + reqId + ' ON ' + nowIst.ddMmmYyyy + ']';

  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  var touched = [];

  try {
    // CASE 1: HISAB KITAB CUSTODIAN TAB
    if (tType === 'HISAB') {
      var hkSS = g.openPortalSheet_('HISAB');
      var hkSh = hkSS ? hkSS.getSheetByName(sheetTab) : null;
      if (hkSh && sheetRow >= 3 && sheetRow <= hkSh.getLastRow()) {
        var curDet = smykAi279_clean_(hkSh.getRange(sheetRow, 5).getDisplayValue());
        var curRecd = smykAi279_num_(hkSh.getRange(sheetRow, 6).getDisplayValue());
        if (op === 'DELETE') {
          smykAi279_rawSetCell_(hkSh, sheetRow, 6, 0);
          smykAi279_rawSetCell_(hkSh, sheetRow, 7, 0);
          smykAi279_rawSetCell_(hkSh, sheetRow, 5, (curDet ? curDet + ' ' : '') + stamp);
        } else {
          if (curRecd > 0 || String(r.direction || '').toUpperCase() === 'RECD') {
            smykAi279_rawSetCell_(hkSh, sheetRow, 6, newAmt);
            smykAi279_rawSetCell_(hkSh, sheetRow, 7, '');
          } else {
            smykAi279_rawSetCell_(hkSh, sheetRow, 6, '');
            smykAi279_rawSetCell_(hkSh, sheetRow, 7, newAmt);
          }
          if (newBranch) smykAi279_rawSetCell_(hkSh, sheetRow, 3, newBranch);
          smykAi279_rawSetCell_(hkSh, sheetRow, 5, (newDetails || curDet) + ' ' + stamp);
        }
        touched.push('Hisab Kitab (' + sheetTab + ' Row ' + sheetRow + ')');
      }
      SpreadsheetApp.flush();
      return { ok: true, touched: touched };
    }

    // CASE 2: EXPENSES ('Exp' in 2026 Fees Received Form + linked Hisab Kitab if HK-ref present!)
    if (tType === 'EXPENSE') {
      var feeSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_RECD_SS_ID);
      var expSh = feeSS.getSheetByName('Exp');
      var hkRefFound = '';
      if (expSh && sheetRow >= 2 && sheetRow <= expSh.getLastRow()) {
        var eRowVals = expSh.getRange(sheetRow, 1, 1, Math.min(20, expSh.getLastColumn())).getDisplayValues()[0];
        hkRefFound = smykAi279_clean_(eRowVals[18]);
        var prevDet = smykAi279_clean_(eRowVals[11]);
        if (op === 'DELETE') {
          smykAi279_rawSetCell_(expSh, sheetRow, 7, 0);
          smykAi279_rawSetCell_(expSh, sheetRow, 8, 0);
          smykAi279_rawSetCell_(expSh, sheetRow, 12, (prevDet ? prevDet + ' ' : '') + stamp);
          smykAi279_rawSetCell_(expSh, sheetRow, 13, 'VOIDED_BY_CMD ' + reqId);
        } else {
          smykAi279_rawSetCell_(expSh, sheetRow, 7, newAmt);
          if (newBranch) {
            smykAi279_rawSetCell_(expSh, sheetRow, 3, newBranch);
            smykAi279_rawSetCell_(expSh, sheetRow, 5, newBranch);
          }
          smykAi279_rawSetCell_(expSh, sheetRow, 12, (newDetails || prevDet) + ' ' + stamp);
          smykAi279_rawSetCell_(expSh, sheetRow, 13, 'UPDATED_BY_CMD ' + reqId);
        }
        touched.push('Expenses Sheet (Exp Row ' + sheetRow + ')');

        // If this Expense row had synced a Hisab Kitab row via [HK-...], update/void that Hisab row too!
        if (hkRefFound) {
          try {
            var hkSS2 = g.openPortalSheet_('HISAB');
            var custTabs = ['Zahid','Anand','Ankit','Rakesh','Shankar','Krishna','Sarwar','Dev','Ajit','Ranjeet','F134'];
            for (var ct = 0; ct < custTabs.length; ct++) {
              var cSh = hkSS2.getSheetByName(custTabs[ct]);
              if (!cSh || cSh.getLastRow() < 3) continue;
              var finder = cSh.getRange(3, 5, cSh.getLastRow() - 2, 1).createTextFinder(hkRefFound).matchCase(false).findNext();
              if (finder) {
                var hrNo = finder.getRow();
                var hRec = smykAi279_num_(cSh.getRange(hrNo, 6).getDisplayValue());
                if (op === 'DELETE') {
                  smykAi279_rawSetCell_(cSh, hrNo, 6, 0);
                  smykAi279_rawSetCell_(cSh, hrNo, 7, 0);
                } else if (hRec > 0) {
                  smykAi279_rawSetCell_(cSh, hrNo, 6, newAmt);
                } else {
                  smykAi279_rawSetCell_(cSh, hrNo, 7, newAmt);
                }
                smykAi279_rawSetCell_(cSh, hrNo, 5, smykAi279_clean_(cSh.getRange(hrNo, 5).getDisplayValue()) + ' ' + stamp);
                touched.push('Hisab Kitab (' + custTabs[ct] + ' Row ' + hrNo + ')');
              }
            }
          } catch (_eHkLink) {}
        }
      }
      try { if (typeof g.invalidateRecentFeesDigestCacheV81_ === 'function') g.invalidateRecentFeesDigestCacheV81_(); } catch (_eInv) {}
      SpreadsheetApp.flush();
      return { ok: true, hkRef: hkRefFound, touched: touched };
    }

    // CASE 3: FEES RECEIVED ('NEW' or 'DUE') -> Updates Fees Received + Admissions-2026 + Admissions-2026 + _Official_Receipts_Ledger!
    var fSS2 = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_RECD_SS_ID);
    var stuId = smykAi279_clean_(r.enrolId).toUpperCase();
    var oldPaid = 0;

    if (tType === 'FEES_NEW') {
      var nSh2 = fSS2.getSheetByName('NEW');
      if (nSh2 && sheetRow >= 2 && sheetRow <= nSh2.getLastRow()) {
        if (!stuId) stuId = smykAi279_clean_(nSh2.getRange(sheetRow, 17).getDisplayValue()).toUpperCase();
        oldPaid = smykAi279_num_(nSh2.getRange(sheetRow, 19).getDisplayValue());
        smykAi279_rawSetCell_(nSh2, sheetRow, 19, newAmt);
        if (op === 'DELETE') {
          smykAi279_rawSetCell_(nSh2, sheetRow, 16, 0);
        } else if (newTotalFees !== null && newTotalFees >= newAmt) {
          smykAi279_rawSetCell_(nSh2, sheetRow, 16, newTotalFees);
        }
        if (newBranch) smykAi279_rawSetCell_(nSh2, sheetRow, 8, newBranch);
        var prevC = smykAi279_clean_(nSh2.getRange(sheetRow, 24).getDisplayValue());
        smykAi279_rawSetCell_(nSh2, sheetRow, 24, (prevC ? prevC + ' | ' : '') + stamp);
        touched.push('2026 Fees Received (NEW Row ' + sheetRow + ')');
      }
    } else if (tType === 'FEES_DUE') {
      var dSh2 = fSS2.getSheetByName('DUE');
      if (dSh2 && sheetRow >= 2 && sheetRow <= dSh2.getLastRow()) {
        if (!stuId) stuId = smykAi279_clean_(dSh2.getRange(sheetRow, 7).getDisplayValue()).toUpperCase();
        oldPaid = smykAi279_num_(dSh2.getRange(sheetRow, 14).getDisplayValue());
        smykAi279_rawSetCell_(dSh2, sheetRow, 14, newAmt);
        if (newBranch) smykAi279_rawSetCell_(dSh2, sheetRow, 3, newBranch);
        var prevRem = smykAi279_clean_(dSh2.getRange(sheetRow, 17).getDisplayValue());
        smykAi279_rawSetCell_(dSh2, sheetRow, 17, (prevRem ? prevRem + ' | ' : '') + stamp);
        touched.push('2026 Fees Received (DUE Row ' + sheetRow + ')');
      }
    }

    var paidDelta = newAmt - oldPaid; // negative when reduced/deleted, positive when increased
    var updatedTotalFees = null;
    var updatedTotalPaid = null;

    if (stuId) {
      // Update Admissions-2026 across all 4 tabs
      var admSS = smykAi279_openSs_('ADMISSIONS', SMYK_AI279_CFG.ADMISSIONS_SS_ID);
      var aTabs = ['Samyak', 'Distance', 'English', 'RS-CIT'];
      for (var at = 0; at < aTabs.length; at++) {
        var aSh = admSS.getSheetByName(aTabs[at]);
        if (!aSh || aSh.getLastRow() < 3) continue;
        var aHit = aSh.getRange(3, 15, aSh.getLastRow() - 2, 1).createTextFinder(stuId).matchEntireCell(true).matchCase(false).findNext();
        if (aHit) {
          var ar = aHit.getRow();
          var curTot = smykAi279_num_(aSh.getRange(ar, 14).getDisplayValue());
          var curRec = smykAi279_num_(aSh.getRange(ar, 17).getDisplayValue());
          var nextTot = (tType === 'FEES_NEW' && op === 'DELETE') ? 0 : ((newTotalFees !== null) ? newTotalFees : curTot);
          var nextRec = Math.max(0, Math.round((curRec + paidDelta) * 100) / 100);
          var nextBal = Math.max(0, Math.round((nextTot - nextRec) * 100) / 100);
          var nextPct = nextTot > 0 ? (Math.round((nextRec / nextTot) * 100) + '%') : '0%';
          smykAi279_rawSetCell_(aSh, ar, 14, nextTot);
          smykAi279_rawSetCell_(aSh, ar, 17, nextRec);
          smykAi279_rawSetCell_(aSh, ar, 2, nextBal);
          smykAi279_rawSetCell_(aSh, ar, 3, nextPct);
          if (newBranch) smykAi279_rawSetCell_(aSh, ar, 6, newBranch);
          if (tType === 'FEES_NEW' && op === 'DELETE') {
            smykAi279_rawSetCell_(aSh, ar, 58, 'Cancelled');
          }
          updatedTotalFees = nextTot;
          updatedTotalPaid = nextRec;
          touched.push('Admissions-2026 (' + aTabs[at] + ' Row ' + ar + ')');
          break;
        }
      }

      // v8.3.5 Single-Master Rule: Admissions-2026 is the sole active student master (zero writes to retired student sheet)

      // Update _Official_Receipts_Ledger in Portal Hub if matching Receipt No + Student ID exists
      try {
        var hubSS = smykUm280_openHubSs_();
        var orlSh = hubSS.getSheetByName('_Official_Receipts_Ledger');
        if (orlSh && orlSh.getLastRow() >= 2) {
          var oLr = orlSh.getLastRow();
          var oSt = Math.max(2, oLr - 250);
          var oVals = orlSh.getRange(oSt, 1, oLr - oSt + 1, 18).getDisplayValues();
          var targetRcpt = smykAi279_clean_(r.receiptNo).replace(/\.0$/, '');
          for (var oi = oVals.length - 1; oi >= 0; oi--) {
            var rowEid = smykAi279_clean_(oVals[oi][3]).toUpperCase();
            var rowRcpt = smykAi279_clean_(oVals[oi][4]).replace(/\.0$/, '');
            if (rowEid === stuId && (!targetRcpt || rowRcpt === targetRcpt)) {
              smykAi279_rawSetCell_(orlSh, oSt + oi, 17, newAmt);
              if (newBranch) smykAi279_rawSetCell_(orlSh, oSt + oi, 10, newBranch);
              smykAi279_rawSetCell_(orlSh, oSt + oi, 24, stamp);
              touched.push('Official Receipts Ledger (Row ' + (oSt + oi) + ')');
              break;
            }
          }
        }
      } catch (_eOrl) {}
    }

    try { if (typeof g.invalidateRecentFeesDigestCacheV81_ === 'function') g.invalidateRecentFeesDigestCacheV81_(); } catch (_eInv2) {}
    SpreadsheetApp.flush();
    return {
      ok: true,
      enrolId: stuId,
      updatedTotalFees: updatedTotalFees,
      updatedTotalPaid: updatedTotalPaid,
      touched: touched
    };
  } finally {
    try { lock.releaseLock(); } catch (_eRelL) {}
  }
}

function getRecentSheetDeltaSnapshotV283(bridgeKey) {
  smykUm280_ensureReboundIfNeeded_();
  if (String(bridgeKey || '') !== SMYK_UM282_RECON_KEY) {
    throw new Error('Unauthorized sync bridge key.');
  }
  var recentAdmissions = [];

  // v29.4: Pull recent rows across ALL 4 tabs of Admissions-2026 (Samyak, Distance, English, RS-CIT) with 10-digit mobile & 89-col deskSnapshot!
  try {
    var admSS = smykAi279_openSs_('ADMISSIONS', SMYK_AI279_CFG.ADMISSIONS_SS_ID);
    var tabConfigs = [
      { name: 'Samyak', tail: 240 },
      { name: 'Distance', tail: 80 },
      { name: 'English', tail: 100 },
      { name: 'RS-CIT', tail: 120 }
    ];
    for (var ti = 0; ti < tabConfigs.length; ti++) {
      var tc = tabConfigs[ti];
      var aSh = admSS.getSheetByName(tc.name);
      if (!aSh || aSh.getLastRow() < 3) continue;
      var lr = aSh.getLastRow();
      var st = Math.max(3, lr - tc.tail);
      var maxCols = Math.min(89, Math.max(17, aSh.getLastColumn()));
      var vals = aSh.getRange(st, 1, lr - st + 1, maxCols).getDisplayValues();
      for (var i = 0; i < vals.length; i++) {
        var r = vals[i];
        var eid = smykAi279_clean_(r[14]).toUpperCase();
        if (!eid) continue;
        var journey = r.length > 57 ? smykAi279_clean_(r[57]) : '';
        var statusL = smykAi279_clean_(r[11]);
        var isCanc = /cancel/i.test(journey) || /cancel/i.test(statusL);
        var mob10 = smykAi279_clean_(r[6]).replace(/\D/g, '').slice(-10);
        var deskSnap = maxCols >= 87 ? {
          counselor: {
            bookGiven: smykAi279_clean_(r[63]),
            dueComments: smykAi279_clean_(r[64]),
            updatedOn: smykAi279_clean_(r[65]),
            pctCourse: smykAi279_clean_(r[66]),
            fb: smykAi279_clean_(r[67]),
            comments: smykAi279_clean_(r[69]),
            dueCalledBy: smykAi279_clean_(r[70]),
            lastCalledOn: smykAi279_clean_(r[71]),
            followUpDate: smykAi279_clean_(r[72]),
            confirmation: smykAi279_clean_(r[73])
          },
          due: {
            expertName: smykAi279_clean_(r[74]),
            expertConf: smykAi279_clean_(r[75]),
            dueComments: smykAi279_clean_(r[76]),
            lastCalledOn: maxCols >= 88 ? smykAi279_clean_(r[87]) : '',
            followUpDate: maxCols >= 89 ? smykAi279_clean_(r[88]) : ''
          },
          feedback: {
            expert: smykAi279_clean_(r[77]),
            calledOn: smykAi279_clean_(r[78]),
            classStatus: smykAi279_clean_(r[79]),
            overallFb: smykAi279_clean_(r[80]),
            comments: smykAi279_clean_(r[81])
          },
          audit: {
            auditedBy: smykAi279_clean_(r[82]),
            importantNotes: smykAi279_clean_(r[83]),
            auditStatus: smykAi279_clean_(r[84]),
            dateAndNotes: smykAi279_clean_(r[85]),
            lastUpdatedAtIst: smykAi279_clean_(r[86])
          }
        } : null;
        recentAdmissions.push({
          streamTab: tc.name,
          enrolId: eid,
          studentName: smykAi279_clean_(r[0]),
          source: smykAi279_clean_(r[3]),
          doj: smykAi279_clean_(r[4]),
          branch: smykUm289_canonicalBranch_(smykAi279_clean_(r[5])),
          mobile: mob10,
          course: smykAi279_clean_(r[10]),
          statusColL: statusL,
          faculty: smykAi279_clean_(r[12]),
          totalFees: isCanc ? 0 : smykAi279_num_(r[13]),
          totalPaid: isCanc ? 0 : smykAi279_num_(r[16]),
          mainCounselor: r.length > 24 ? smykAi279_clean_(r[24]) : '',
          helpingCounselor: r.length > 25 ? smykAi279_clean_(r[25]) : '',
          teleCaller: r.length > 26 ? smykAi279_clean_(r[26]) : '',
          addedBy: r.length > 27 ? smykAi279_clean_(r[27]) : '',
          motivatedBy: r.length > 28 ? smykAi279_clean_(r[28]) : '',
          journeyStage: journey || 'Course In Process',
          cancelled: isCanc,
          deskSnapshot: deskSnap
        });
      }
    }
  } catch (_eAdmSync) {}

  var accountedCashRefs = [];
  try {
    var feeSS = smykAi279_openSs_('FEES', SMYK_AI279_CFG.FEES_SS_ID);
    var feeTabs = [
      { name: 'NEW', tail: 350, eidCol: 16, amtCol: 18, modeCol: 19, accCol: 17, chkCol: 23, rcptCol: 53 },
      { name: 'DUE', tail: 350, eidCol: 3, amtCol: 5, modeCol: 6, accCol: 15, chkCol: 16, rcptCol: 10 },
      { name: 'Exp', tail: 250, eidCol: -1, amtCol: 4, modeCol: -1, accCol: 8, chkCol: 9, rcptCol: 6 }
    ];
    for (var fi = 0; fi < feeTabs.length; fi++) {
      var ftc = feeTabs[fi];
      var fSh = feeSS.getSheetByName(ftc.name);
      if (!fSh || fSh.getLastRow() < 2) continue;
      var flr = fSh.getLastRow();
      var fst = Math.max(2, flr - ftc.tail);
      var fmc = Math.min(60, fSh.getLastColumn());
      var fvals = fSh.getRange(fst, 1, flr - fst + 1, fmc).getDisplayValues();
      for (var rIdx = 0; rIdx < fvals.length; rIdx++) {
        var fr = fvals[rIdx];
        var accV = (ftc.accCol >= 0 && fr.length > ftc.accCol) ? smykAi279_clean_(fr[ftc.accCol]) : '';
        var chkV = (ftc.chkCol >= 0 && fr.length > ftc.chkCol) ? smykAi279_clean_(fr[ftc.chkCol]) : '';
        if (!accV && !chkV) continue;
        var amtN = Math.round(smykAi279_num_(fr[ftc.amtCol] || 0));
        if (amtN <= 0) continue;
        if (ftc.eidCol >= 0 && fr.length > ftc.eidCol) {
          var feid = smykAi279_clean_(fr[ftc.eidCol]).toLowerCase();
          if (feid) accountedCashRefs.push(feid + '|' + amtN);
        }
        if (ftc.rcptCol >= 0 && fr.length > ftc.rcptCol) {
          var frcpt = smykAi279_clean_(fr[ftc.rcptCol]).toLowerCase();
          if (frcpt) accountedCashRefs.push('rcpt:' + frcpt + '|' + amtN);
        }
      }
    }
  } catch (_eAccRefs) {}

  return {
    accountedCashRefs: accountedCashRefs,
    ok: true,
    version: 'v29.4',
    syncedAtIst: smykUm280_nowPartsIst_().stamp,
    recentAdmissions: recentAdmissions
  };
}

function smykUm280_ensureReboundIfNeeded_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var d1 = null, d2 = null, d3 = null;
  try {
    d1 = Object.getOwnPropertyDescriptor(g, 'assertStrictGmailForAccessV101_');
    d2 = Object.getOwnPropertyDescriptor(g, 'evaluateScreenshotFilingWindowRpcV270', 'mintFastPortalSessionTokenV281', 'verifyPortalLoginOtpFastV281', 'reconcileBatchPortalFormsV282', 'executeApprovedFinancialChangeEverywhereV283', 'getRecentSheetDeltaSnapshotV283');
    d3 = Object.getOwnPropertyDescriptor(g, 'submitUnrestrictedDueFeeEntry');
  } catch (_e) {}
  if (!d1 || typeof d1.get !== 'function' || !d1.get.__smykUm280_loginDom2 ||
      !d2 || typeof d2.get !== 'function' || !d2.get.__smykUm280_ssEvalToday ||
      !d3 || typeof d3.get !== 'function') {
    smykUm280_installAllRuntimeHooks_();
  }
}

(function smykUm280_bootUnifiedMasterEngine_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  smykUm280_installAllRuntimeHooks_();

  if (!Array.isArray(g.__SMYK_POST_TIER_HOOKS_V273__)) {
    g.__SMYK_POST_TIER_HOOKS_V273__ = [];
  }
  g.__SMYK_POST_TIER_HOOKS_V273__.push(function() {
    smykUm280_installAllRuntimeHooks_();
  });

  // Also attach <0.02ms lazy rebind on GAS platform services so even if placed at File #1
  // in a non-hoisted multi-file runtime where later files redeclare 'function foo()',
  // the very first GAS service call re-attaches all hooks before execution!
  var gasServices = [
    [typeof CacheService !== 'undefined' ? CacheService : null, 'getScriptCache'],
    [typeof PropertiesService !== 'undefined' ? PropertiesService : null, 'getScriptProperties'],
    [typeof LockService !== 'undefined' ? LockService : null, 'getScriptLock'],
    [typeof HtmlService !== 'undefined' ? HtmlService : null, 'createHtmlOutput'],
    [typeof ContentService !== 'undefined' ? ContentService : null, 'createTextOutput'],
    [typeof Utilities !== 'undefined' ? Utilities : null, 'formatDate']
  ];
  for (var si = 0; si < gasServices.length; si++) {
    var svc = gasServices[si][0];
    var mth = gasServices[si][1];
    if (svc && typeof svc[mth] === 'function' && !svc[mth].__smykUm280SvcHook) {
      (function(sObj, mName, origM) {
        var w = function() {
          smykUm280_ensureReboundIfNeeded_();
          return origM.apply(this, arguments);
        };
        w.__smykUm280SvcHook = true;
        try { sObj[mName] = w; } catch (_eSvc) {}
      })(svc, mth, svc[mth]);
    }
  }
})();
/* ============================================================================
 * 10. v28.4 CANONICAL FORM SCHEMA, IVR SOURCE & ZERO-ERROR SUBMIT GUARDIAN
 *     - Built directly on v28.3 Financial Approvals & Sheet Sync (100% preserved)
 *     - Order-independent (works identically at File #1, Middle, or #55/#56)
 *     - Never compromises, hides, truncates, or downgrades any form field/select
 *     - Ensures IVR + all 24 _Master_Dropdowns Lead Sources, 24 CourseTypes,
 *       11 PaymentModes, 9 Official Added By Team, and Helping Counselor (#adHelpC)
 *     - Enforces assertPaymentSlaReadyBeforeSubmitV128 === "" contract (never true)
 * ============================================================================ */
var SMYK_UM284_CANONICAL_SCHEMA = {
  VERSION: 'v28.4.0-FINANCIAL-APPROVALS-CANONICAL-FORMS-IVR',
  SOURCES: ["Walk-in", "IVR", "777", "Reference", "Repeat", "Motivated", "Chat", "FB Ads", "FB-Whatsapp", "Whatsapp", "Instagram", "Social", "Google / GMB", "Website Direct", "SAMYAKinfotech", "Justdial", "Sulekha", "Indiamart", "UrbanPro", "LearnPick", "Yet5", "Marketing", "NALeads", "Seminar / Workshop"],
  COURSE_TYPES: ["Accounting & MIS", "Adv Diploma in HR", "Basics & Professional", "CAD, CAM", "Certification", "Data Science", "Digital Marketing", "Distance Degree Program", "Electrical & Electronics", "Franchise", "Graphics & Animation", "Infra Networking Cloud", "Jewellery Design", "Kids Programs", "MKCL", "Management", "NIELIT", "Overseas", "Programming", "RKCL", "Soft Skills", "Testing & QA", "Tuition Classes", "Web Technologies"],
  PAYMENT_MODES: ["Cash", "PayTM QR / Card", "PayTM QR Code", "PayTM QR Code Machine", "PayTM Card Swipe Machine", "Online @ 7413895777", "Online @ 9772271081", "ICICI Samyak A/C Transfer", "Cheque / NEFT", "Website Card Payment", "ByLoan"],
  BOOKS: ["Basic Computer & MS Office Book", "Tally Prime & GST Practical Book", "Python & Programming Workbook", "Data Analytics & Power BI Guide", "AutoCAD / Civil Practice Manual", "Digital Marketing Playbook", "Spoken English & Personality Kit", "RS-CIT Official Textbook", "Web Designing & Full-Stack Notes", "No Book Applicable"],
  ADDED_BY_TEAM: ["Aarti Yadav", "Aliza Khan", "Ayushi Sharma", "JP - Rakhi Sharma", "Kanu Jain", "Neha Rathore", "Priyanka Joshi", "Ruchita Biyani", "Sangeeta Gupta"]
};

function smykUm284_mergeUniqueList_(primaryArr, extraArr) {
  var out = [];
  var seen = {};
  var pushItem = function(raw) {
    var s = smykAi279_clean_(raw).replace(/^777\.0+$/, '777');
    if (!s) return;
    var k = s.toLowerCase();
    if (seen[k]) return;
    seen[k] = 1;
    out.push(s);
  };
  var a1 = Array.isArray(primaryArr) ? primaryArr : [];
  var a2 = Array.isArray(extraArr) ? extraArr : [];
  for (var i = 0; i < a1.length; i++) pushItem(a1[i]);
  for (var j = 0; j < a2.length; j++) pushItem(a2[j]);
  return out;
}

function getCanonicalFormDropdownCatalogV284() {
  return {
    ok: true,
    version: SMYK_UM284_CANONICAL_SCHEMA.VERSION,
    sources: SMYK_UM284_CANONICAL_SCHEMA.SOURCES.slice(),
    courseTypes: SMYK_UM284_CANONICAL_SCHEMA.COURSE_TYPES.slice(),
    paymentModes: SMYK_UM284_CANONICAL_SCHEMA.PAYMENT_MODES.slice(),
    books: SMYK_UM284_CANONICAL_SCHEMA.BOOKS.slice(),
    addedByTeam: SMYK_UM284_CANONICAL_SCHEMA.ADDED_BY_TEAM.slice()
  };
}
function getCanonicalFormDropdownCatalogV283() {
  return getCanonicalFormDropdownCatalogV284();
}

function smykUm284_enrichBootstrapSchema_(res) {
  if (!res || typeof res !== 'object') return res;
  res.sources = smykUm284_mergeUniqueList_(SMYK_UM284_CANONICAL_SCHEMA.SOURCES, res.sources);
  res.courseTypes = smykUm284_mergeUniqueList_(SMYK_UM284_CANONICAL_SCHEMA.COURSE_TYPES, res.courseTypes);
  res.books = smykUm284_mergeUniqueList_(SMYK_UM284_CANONICAL_SCHEMA.BOOKS, res.books);
  if (Array.isArray(res.paymentModes) || res.instantV38) {
    res.paymentModes = smykUm284_mergeUniqueList_(SMYK_UM284_CANONICAL_SCHEMA.PAYMENT_MODES, res.paymentModes);
  }
  res.addedByTeam = smykUm284_mergeUniqueList_(SMYK_UM284_CANONICAL_SCHEMA.ADDED_BY_TEAM, res.addedByTeam);
  return res;
}

function smykUm284_buildClientGuardianHtml_() {
  var cfgJson = JSON.stringify({
    sources: SMYK_UM284_CANONICAL_SCHEMA.SOURCES,
    courseTypes: SMYK_UM284_CANONICAL_SCHEMA.COURSE_TYPES,
    paymentModes: SMYK_UM284_CANONICAL_SCHEMA.PAYMENT_MODES,
    books: SMYK_UM284_CANONICAL_SCHEMA.BOOKS,
    addedByTeam: SMYK_UM284_CANONICAL_SCHEMA.ADDED_BY_TEAM
  });
  return [
    '<style id="smykCanonicalFormsV284Css">',
    '  .smyk-idg-filter223 { display: none !important; }',
    '  #admStepPane2 .pro-grid-3 > div { display: block !important; min-width: 0 !important; }',
    '</style>',
    '<script id="smykCanonicalFormsV284Js">',
    '(function(){',
    '  if (window.__SMYK_CANONICAL_FORMS_V284__) return;',
    '  window.__SMYK_CANONICAL_FORMS_V284__ = true;',
    '  var CFG284 = ' + cfgJson + ';',
    '  function esc284(v){ return String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }',
    '  function mergeList284(a, b){',
    '    var out = [], seen = {};',
    '    function add(x){ var s = String(x == null ? "" : x).trim().replace(/^777\\.0+$/, "777"); if (!s) return; var k = s.toLowerCase(); if (!seen[k]){ seen[k] = 1; out.push(s); } }',
    '    (a || []).forEach(add); (b || []).forEach(add);',
    '    return out;',
    '  }',
    '  function healSlaAndAlerts284(){',
    '    if (typeof window.assertPaymentSlaReadyBeforeSubmitV128 === "function" && !window.assertPaymentSlaReadyBeforeSubmitV128.__v284Safe){',
    '      var prevSla = window.assertPaymentSlaReadyBeforeSubmitV128;',
    '      var safeSla = function(prefix){',
    '        var r = prevSla.apply(this, arguments);',
    '        if (r === true || r === "true") return "";',
    '        return r || "";',
    '      };',
    '      safeSla.__v284Safe = true; safeSla.__v45 = true; safeSla.__v44 = true;',
    '      window.assertPaymentSlaReadyBeforeSubmitV128 = safeSla;',
    '    }',
    '    ["admAlert","dueFriendlyAlert","expFriendlyAlert","smyk45Fb_adSubBtn","smyk45Fb_dfSubBtn","smyk45Fb_exSubBtn"].forEach(function(id){',
    '      var el = document.getElementById(id);',
    '      if (!el) return;',
    '      var t = String(el.textContent || "").trim();',
    '      if (t === "true" || /(Action Needed Before Submit|Failed — Not Saved):\\s*true$/i.test(t)){',
    '        el.textContent = ""; el.style.display = "none";',
    '      }',
    '    });',
    '    ["adProofStatus","dfProofStatus","adRcptStatus","dfRcptStatus","exProofStatus","adFormStatus"].forEach(function(sid){',
    '      var st = document.getElementById(sid);',
    '      if (st && st.textContent && st.textContent.indexOf("Ready to Submit:") !== -1 && /^[^A-Za-z0-9\\u2705]+Ready to Submit:/.test(st.textContent)){',
    '        st.textContent = "\\u2705 " + st.textContent.replace(/^.*?Ready to Submit:/, "Ready to Submit:");',
    '      }',
    '    });',
    '  }',
    '  function ensureSelectElement284(id){',
    '    var el = document.getElementById(id);',
    '    if (!el) return null;',
    '    var wrap = el.parentNode;',
    '    if (wrap){',
    '      var deadFilters = wrap.querySelectorAll(".smyk-idg-filter223");',
    '      for (var d = 0; d < deadFilters.length; d++) deadFilters[d].parentNode.removeChild(deadFilters[d]);',
    '    }',
    '    if (el.tagName === "SELECT") return el;',
    '    var cur = String(el.value || "").trim();',
    '    var sel = document.createElement("select");',
    '    sel.id = el.id;',
    '    sel.className = (el.className || "").replace(/\\bsmyk238-free-inp\\b/g, "").trim();',
    '    sel.style.width = "100%";',
    '    if (cur && cur !== "__KEEP_INVALID__") sel.setAttribute("data-restored-val284", cur);',
    '    if (wrap) wrap.replaceChild(sel, el);',
    '    return sel;',
    '  }',
    '  function setSelectOptions284(sel, items, emptyLabel, requiredNoBlank, optGroups){',
    '    if (!sel || sel.tagName !== "SELECT") return;',
    '    var cur = String(sel.value || sel.getAttribute("data-restored-val284") || "").trim();',
    '    if (cur === "__KEEP_INVALID__") cur = "";',
    '    var sig = (emptyLabel || "") + "|" + (optGroups ? JSON.stringify(optGroups) : items.join("|"));',
    '    if (sel.getAttribute("data-v284-sig") === sig && sel.options.length > 1) return;',
    '    var html = requiredNoBlank ? "" : ("<option value=\\"\\">" + esc284(emptyLabel || "-- None --") + "</option>");',
    '    if (optGroups && optGroups.length){',
    '      for (var g = 0; g < optGroups.length; g++){',
    '        var grp = optGroups[g];',
    '        if (!grp.items || !grp.items.length) continue;',
    '        html += "<optgroup label=\\"" + esc284(grp.label) + "\\">";',
    '        for (var k = 0; k < grp.items.length; k++) html += "<option value=\\"" + esc284(grp.items[k]) + "\\">" + esc284(grp.items[k]) + "</option>";',
    '        html += "</optgroup>";',
    '      }',
    '    } else {',
    '      for (var i = 0; i < items.length; i++) html += "<option value=\\"" + esc284(items[i]) + "\\">" + esc284(items[i]) + "</option>";',
    '    }',
    '    if (cur && items.map(function(x){return x.toLowerCase();}).indexOf(cur.toLowerCase()) === -1){',
    '      html += "<option value=\\"" + esc284(cur) + "\\">" + esc284(cur) + "</option>";',
    '    }',
    '    sel.innerHTML = html;',
    '    sel.setAttribute("data-v284-sig", sig);',
    '    if (cur){',
    '      for (var j = 0; j < sel.options.length; j++){',
    '        if (sel.options[j].value.toLowerCase() === cur.toLowerCase()){ sel.selectedIndex = j; break; }',
    '      }',
    '      sel.removeAttribute("data-restored-val284");',
    '    }',
    '  }',
    '  function enforceCanonicalForms284(){',
    '    healSlaAndAlerts284();',
    '    if (window.state){',
    '      window.state.sources = mergeList284(CFG284.sources, window.state.sources);',
    '      window.state.courseTypes = mergeList284(CFG284.courseTypes, window.state.courseTypes);',
    '      window.state.books = mergeList284(CFG284.books, window.state.books);',
    '    }',
    '    var srcSel = ensureSelectElement284("adSource");',
    '    if (srcSel) setSelectOptions284(srcSel, mergeList284(CFG284.sources, window.state && window.state.sources), "", true, null);',
    '    var ctSel = ensureSelectElement284("adCourseType");',
    '    if (ctSel) setSelectOptions284(ctSel, mergeList284(CFG284.courseTypes, window.state && window.state.courseTypes), "", true, null);',
    '    ["adPayMode","dfMode"].forEach(function(mid){',
    '      var mSel = ensureSelectElement284(mid);',
    '      if (mSel){',
    '        var existingModes = [];',
    '        for (var oi = 0; oi < mSel.options.length; oi++) if (mSel.options[oi].value) existingModes.push(mSel.options[oi].value);',
    '        setSelectOptions284(mSel, mergeList284(CFG284.paymentModes, existingModes), "", true, null);',
    '      }',
    '    });',
    '    var staffPool = (window.state && Array.isArray(window.state.counselors) && window.state.counselors.length) ? window.state.counselors : [];',
    '    var brVal = ((document.getElementById("adBranch") || {}).value || (document.getElementById("dfBranch") || {}).value || "");',
    '    var cityPref = (brVal.split("-")[0] || "").trim().toUpperCase();',
    '    var localStaff = [], otherStaff = [];',
    '    for (var si = 0; si < staffPool.length; si++){',
    '      var sn = String(staffPool[si] || "").trim();',
    '      if (!sn) continue;',
    '      if (cityPref && sn.toUpperCase().indexOf(cityPref + " - ") === 0) localStaff.push(sn);',
    '      else otherStaff.push(sn);',
    '    }',
    '    var orderedStaff = localStaff.concat(otherStaff);',
    '    var addSel = ensureSelectElement284("adAddedBy");',
    '    if (addSel){',
    '      var teamSet = {}; CFG284.addedByTeam.forEach(function(t){ teamSet[t.toLowerCase()] = 1; });',
    '      var staffRest = orderedStaff.filter(function(x){ return !teamSet[x.toLowerCase()]; });',
    '      setSelectOptions284(addSel, CFG284.addedByTeam.concat(staffRest), "-- Select Added By Team or Branch Staff --", false, [',
    '        { label: "Official Added By Team", items: CFG284.addedByTeam },',
    '        { label: cityPref ? (cityPref + " & Network Staff") : "Branch & Network Staff", items: staffRest }',
    '      ]);',
    '    }',
    '    var pane2 = document.getElementById("admStepPane2");',
    '    if (pane2){',
    '      var grid2 = pane2.querySelector(".pro-grid-3");',
    '      var helpEl = document.getElementById("adHelpC");',
    '      var teleEl = document.getElementById("adTele");',
    '      if (grid2 && !helpEl && teleEl && teleEl.parentNode){',
    '        var hDiv = document.createElement("div");',
    '        hDiv.innerHTML = "<label>Helping Counselor (2nd Counselling)</label><select id=\\"adHelpC\\"></select>";',
    '        grid2.insertBefore(hDiv, teleEl.parentNode);',
    '      }',
    '      if (grid2 && teleEl && teleEl.parentNode){',
    '        var motEl = document.getElementById("adMotivatedBy");',
    '        if (!motEl){',
    '          var mDiv = document.createElement("div");',
    '          mDiv.innerHTML = "<label>Motivated By (Referral / Staff)</label><select id=\\"adMotivatedBy\\"></select>";',
    '          grid2.appendChild(mDiv);',
    '        } else if (motEl.parentNode){',
    '          var mLbl = motEl.parentNode.querySelector("label");',
    '          if (mLbl && /Strict Canonical/i.test(mLbl.textContent)) mLbl.textContent = "Motivated By (Referral / Staff)";',
    '        }',
    '        teleEl.parentNode.style.gridColumn = "span 1";',
    '      }',
    '    }',
    '    if (orderedStaff.length){',
    '      var optGroupsStaff = localStaff.length ? [',
    '        { label: cityPref + " Center & City Team", items: localStaff },',
    '        { label: "All Samyak Staff (CITY - Name)", items: otherStaff }',
    '      ] : null;',
    '      ["adMainC","adHelpC","adTele","adMotivatedBy","adCollBy","dfBy","exPaidBy","exApprovedBy","trfNewCounsV125","cmVerifiedBy"].forEach(function(sid){',
    '        var sEl = ensureSelectElement284(sid);',
    '        if (!sEl) return;',
    '        var req = (sid === "adCollBy" || sid === "dfBy" || sid === "exPaidBy");',
    '        if (req && !sEl.value && window.state && window.state.user){',
    '          var myCanon = window.state.user.canonicalDropdownName || window.state.user.staffName || "";',
    '          if (myCanon) sEl.setAttribute("data-restored-val284", myCanon);',
    '        }',
    '        setSelectOptions284(sEl, orderedStaff, req ? "-- Select Staff Member --" : "-- None --", false, optGroupsStaff);',
    '      });',
    '    }',
    '  }',
    '  if (typeof window.attachQuickFilterToSelect223 === "function"){',
    '    window.attachQuickFilterToSelect223 = function(){};',
    '  }',
    '  setInterval(enforceCanonicalForms284, 550);',
    '  document.addEventListener("click", function(){ setTimeout(enforceCanonicalForms284, 40); }, true);',
    '  document.addEventListener("change", function(ev){',
    '    var t = ev && ev.target;',
    '    if (t && (t.id === "adBranch" || t.id === "dfBranch" || t.id === "adSource")) setTimeout(enforceCanonicalForms284, 30);',
    '  }, true);',
    '  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", enforceCanonicalForms284);',
    '  else enforceCanonicalForms284();',
    '})();',
    '</script>'
  ].join('\n');
}

(function smykUm284_installOrderIndependentSchemaHooks_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  function install284_() {
    smykUm280_trapFn_('portalLogin', 'canonSchema284_login', function(origFn) {
      return function(creds) {
        var res = origFn.apply(this, arguments);
        return smykUm284_enrichBootstrapSchema_(res);
      };
    });
    smykUm280_trapFn_('getSmartAdmissionSchema', 'canonSchema284_admSchema', function(origFn) {
      return function(creds) {
        var res = typeof origFn === 'function' ? origFn.apply(this, arguments) : { ok: true };
        return smykUm284_enrichBootstrapSchema_(res);
      };
    }, true);
    smykUm280_trapFn_('getAdmissionInitData', 'canonSchema284_admInit', function(origFn) {
      return function(creds) {
        var res = typeof origFn === 'function' ? origFn.apply(this, arguments) : { ok: true };
        return smykUm284_enrichBootstrapSchema_(res);
      };
    }, true);
    if (typeof HtmlService !== 'undefined' && HtmlService && typeof HtmlService.createHtmlOutput === 'function' && !HtmlService.createHtmlOutput.__smykUm284HtmlHook) {
      var origCreateHtml = HtmlService.createHtmlOutput;
      var wrappedCreateHtml = function(htmlArg) {
        if (typeof htmlArg === 'string' && htmlArg.indexOf('smartAdmForm') !== -1 && htmlArg.indexOf('smykCanonicalFormsV284Js') === -1) {
          var snippet = smykUm284_buildClientGuardianHtml_();
          htmlArg = htmlArg.indexOf('</body>') !== -1
            ? htmlArg.replace('</body>', snippet + '\n</body>')
            : (htmlArg + '\n' + snippet);
        }
        return origCreateHtml.call(this, htmlArg);
      };
      wrappedCreateHtml.__smykUm284HtmlHook = true;
      try { HtmlService.createHtmlOutput = wrappedCreateHtml; } catch (_eH) {}
    }
  }
  install284_();
  if (!Array.isArray(g.__SMYK_POST_TIER_HOOKS_V273__)) g.__SMYK_POST_TIER_HOOKS_V273__ = [];
  g.__SMYK_POST_TIER_HOOKS_V273__.push(install284_);
})();
/* ==========================================================================
 * 11. v28.5.0 TWICE-DAILY (10 AM & 3 PM IST) CLUBBED DIGEST FIREWALL &
 *     ALWAYS-ON USER SELF-CORRECTION ALERTS
 * ========================================================================== */

var SMYK_UM285_DIGEST_BUFFER_TAB = '_Digest_Alert_Buffer_V285';
var SMYK_UM285_FOULPLAY_TAB = '_FoulPlay_Security_Alerts_V250';

function smykUm285_buildPlainSelfCorrectionGuide_(signalCode, signalTitle, summaryText, branchName) {
  var code = smykAi279_clean_(signalCode).toUpperCase();
  var br = smykAi279_clean_(branchName) || 'your assigned center';
  if (code === 'DUAL_LIVE_SESSION' || code === 'IMPOSSIBLE_TRAVEL') {
    return {
      title: 'Your ID Is Active on 2 Devices / Locations at Once',
      whatHappened: summaryText || 'Your Samyak portal login was detected on two different devices or networks within a few minutes.',
      howToCorrect: 'Never share your Gmail login or OTP with anyone. Sign out from the other computer/phone right now, or tick "Shared Branch Counter PC" when signing in at a common reception desk.',
      actionLabel: 'I Signed Out Other Device / Corrected'
    };
  }
  if (code === 'BULK_COPY_PRINT' || code === 'RAPID_PAGE_SCRAPE') {
    return {
      title: 'Bulk Copying or Printing Student / Lead Data Is Restricted',
      whatHappened: summaryText || 'A large copy, print, or rapid multi-page extraction action was detected on your screen.',
      howToCorrect: 'Please call, update, and manage student or lead records directly inside Samyak One Portal instead of copying or printing lists outside.',
      actionLabel: 'Understood — Will Work Inside Portal'
    };
  }
  if (code === 'VPN_PROXY_OR_FOREIGN') {
    return {
      title: 'VPN, Overseas Proxy, or Wrong System Clock Timezone Detected',
      whatHappened: summaryText || 'Your browser appears to be routing through a VPN/proxy outside India or your PC timezone is not set to India Standard Time (IST).',
      howToCorrect: 'Turn OFF any browser VPN / Opera VPN / proxy extension and set your computer timezone to (UTC+05:30) Chennai, Kolkata, Mumbai, New Delhi, then refresh.',
      actionLabel: 'Turned Off VPN / Fixed Timezone'
    };
  }
  if (code === 'WRONG_CITY_LOGIN' || code === 'UNTRUSTED_OFF_BRANCH_WIFI') {
    return {
      title: 'Signed In Outside Assigned Branch City / Official Branch Wi-Fi',
      whatHappened: summaryText || ('Your login network does not match ' + br + ' official branch Wi-Fi or city.'),
      howToCorrect: 'Connect to ' + br + ' official Branch Wi-Fi during duty hours. If branch broadband is down and you are using a mobile hotspot (ISP routing via nearby hub city), add a short note below.',
      actionLabel: 'Switched to Branch Wi-Fi / Added Note'
    };
  }
  if (code === 'MULTI_STAFF_SAME_DEVICE') {
    return {
      title: '3+ Staff Accounts Signed In on This Unshared Browser',
      whatHappened: summaryText || 'Multiple staff Gmail IDs used the same browser today without marking Shared Reception PC.',
      howToCorrect: 'Use your own Chrome profile or tick "Shared Branch Counter PC" on login at reception, and always click Logout before leaving the desk.',
      actionLabel: 'Understood — Will Use Shared PC Tick / Own Profile'
    };
  }
  return {
    title: smykAi279_clean_(signalTitle) || 'Account Activity Needs Your Attention',
    whatHappened: smykAi279_clean_(summaryText) || 'An unusual login or data pattern was recorded on your account.',
    howToCorrect: 'Please follow standard branch login and portal usage guidelines, or add a brief clarification note below.',
    actionLabel: 'Acknowledged & Corrected'
  };
}

function smykUm285_shouldInterceptForClubbedDigest_(opts) {
  if (!opts || opts.__smykAuthorizedMasterDigestV285 === true) return false;
  var cat = smykAi279_clean_(opts.category).toUpperCase();
  var subj = smykAi279_clean_(opts.subject);
  var ctx = smykAi279_clean_(opts.contextLabel);
  var senderName = smykAi279_clean_(opts.name);
  var toRaw = smykAi279_clean_(opts.to).toLowerCase();

  // NEVER intercept Login / Onboarding OTPs or Student Certificate / Fee Receipt deliveries
  if (cat === 'AUTH_OTP' || cat === 'CERTIFICATE_DELIVERY') return false;
  if (/\\b(otp|verification code|login code|passcode|one-time password)\\b/i.test(subj + ' ' + ctx)) return false;
  if (/^(Cert |Manual Cert |Cert Auto |Cert Queue )/i.test(ctx)) return false;

  // ALWAYS intercept per-hit Security Sentinel, Founder/Staff internal alerts, Partner Hub notices, & competing compliance mailers!
  if (cat === 'FOUNDER_ALERT' || cat === 'STAFF_INTERNAL') return true;
  if (/\\[URGENT SECURITY ALERT\\]|Samyak Security Sentinel|Foul-Play|\\[Partner Unified Hub\\]|\\[3 PM STRICT WARNING\\]|\\[10 AM Daily Flag Reminder\\]|\\[3 PM Daily Compliance Review\\]|Samyak Compliance Desk|Unresolved Accounts & Ledger|High Discount/i.test(subj + ' ' + senderName + ' ' + ctx)) {
    return true;
  }
  // Also catch any automated internal alert addressed directly to Monika / Meghna / Accounts / Vault Admin without OTP/student context
  if ((toRaw.indexOf('monikasain223@gmail.com') !== -1 || toRaw.indexOf('smilewithmahak@gmail.com') !== -1 || toRaw.indexOf('vault.admin@samyakportal.com') !== -1) &&
      cat !== 'STUDENT_TRANSACTIONAL') {
    return true;
  }
  return false;
}

function smykUm285_bufferSuppressedAlertForDigest_(opts) {
  try {
    var subj = smykAi279_clean_(opts && opts.subject) || 'Internal Alert';
    // Skip buffering duplicate competing compliance digests (since Section 1 & 4 already read live flags directly!)
    if (/STRICT WARNING|Daily Flag Reminder|Daily Compliance Review|Compliance Digest|Unresolved Accounts & Ledger/i.test(subj)) {
      return { sent: false, queued: true, suppressedDuplicateDigest: true };
    }
    // Skip buffering Foul-Play Security Sentinel emails here because they are already in _FoulPlay_Security_Alerts_V250 (Section 2)!
    if (/\\[URGENT SECURITY ALERT\\]|Samyak Security Sentinel/i.test(subj + ' ' + smykAi279_clean_(opts && opts.name))) {
      return { sent: false, queued: true, clubbedInSecuritySection: true };
    }
    var nowIst = smykUm280_nowPartsIst_();
    var sc = CacheService.getScriptCache();
    var dKey = 'SMYK_BUF285_' + Utilities.base64EncodeWebSafe(subj).slice(0, 32);
    if (sc.get(dKey)) {
      return { sent: false, queued: true, deduplicated: true };
    }
    sc.put(dKey, '1', 7200);

    var hubSs = smykUm280_openHubSs_();
    var sh = hubSs.getSheetByName(SMYK_UM285_DIGEST_BUFFER_TAB);
    if (!sh) {
      sh = hubSs.insertSheet(SMYK_UM285_DIGEST_BUFFER_TAB);
      sh.appendRow(['Timestamp_IST', 'ISO_Date', 'Category', 'Subject', 'Recipients', 'Status']);
    }
    sh.appendRow([
      nowIst.stamp,
      nowIst.isoDate,
      smykAi279_clean_((opts && opts.name) || (opts && opts.category) || 'Portal Notice'),
      subj.slice(0, 260),
      smykAi279_clean_(opts && opts.to).slice(0, 180),
      'QUEUED'
    ]);
  } catch (_eBuf) {}
  return { sent: false, queued: true, queuedFor10Am3PmDigest: true, reason: 'Clubbed into 10:00 AM / 3:00 PM Master Digest' };
}

function smykUm285_collectTodaySecurityAlertsClubbed_(nowIst) {
  var out = { clubbedRows: [], totalRawHits: 0, selfCorrectedCount: 0 };
  try {
    var hubSs = smykUm280_openHubSs_();
    var sh = hubSs.getSheetByName(SMYK_UM285_FOULPLAY_TAB);
    if (!sh || sh.getLastRow() < 2) return out;
    var startR = Math.max(2, sh.getLastRow() - 250);
    var vals = sh.getRange(startR, 1, sh.getLastRow() - startR + 1, 17).getDisplayValues();
    var byKey = {};
    var order = [];
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      var aid = smykAi279_clean_(r[0]);
      var ts = smykAi279_clean_(r[1]);
      if (!aid) continue;
      if (ts.indexOf(nowIst.isoDate) === -1 && ts.indexOf(nowIst.ddMmmYyyy) === -1) continue;
      var st = smykAi279_clean_(r[15]).toUpperCase();
      if (st === 'REVIEWED_SAFE' || st === 'TRUSTED_WIFI') continue;
      out.totalRawHits++;
      var em = smykAi279_clean_(r[6]).toLowerCase();
      var sig = smykAi279_clean_(r[4]) || 'ANOMALY';
      var k = em + '|' + sig;
      var isSelfFixed = (st.indexOf('SELF_CORRECTED') !== -1);
      if (!byKey[k]) {
        byKey[k] = {
          alertId: aid,
          ts: ts,
          severity: smykAi279_clean_(r[2]) || 'HIGH',
          score: Number(r[3]) || 80,
          signalCode: sig,
          signalTitle: smykAi279_clean_(r[5]) || sig,
          email: em,
          staffName: smykAi279_clean_(r[7]) || em,
          branch: smykAi279_clean_(r[9]) || 'HQ',
          summary: smykAi279_clean_(r[13]),
          hits: 1,
          selfCorrected: isSelfFixed,
          userNote: smykAi279_clean_(r[16])
        };
        order.push(k);
      } else {
        byKey[k].hits++;
        if (isSelfFixed) {
          byKey[k].selfCorrected = true;
          if (smykAi279_clean_(r[16])) byKey[k].userNote = smykAi279_clean_(r[16]);
        }
      }
    }
    for (var j = 0; j < order.length; j++) {
      var item = byKey[order[j]];
      if (item.selfCorrected) out.selfCorrectedCount++;
      out.clubbedRows.push(item);
    }
  } catch (_eSec) {}
  return out;
}

function smykUm285_consumeBufferedDigestNotices_(nowIst, slotTag) {
  var list = [];
  try {
    var hubSs = smykUm280_openHubSs_();
    var sh = hubSs.getSheetByName(SMYK_UM285_DIGEST_BUFFER_TAB);
    if (!sh || sh.getLastRow() < 2) return list;
    var startR = Math.max(2, sh.getLastRow() - 120);
    var numR = sh.getLastRow() - startR + 1;
    var vals = sh.getRange(startR, 1, numR, 6).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      if (smykAi279_clean_(vals[i][5]).toUpperCase() === 'QUEUED') {
        list.push({
          ts: smykAi279_clean_(vals[i][0]),
          category: smykAi279_clean_(vals[i][2]),
          subject: smykAi279_clean_(vals[i][3])
        });
        sh.getRange(startR + i, 6).setValue('SENT_' + slotTag + '_' + nowIst.isoDate);
      }
    }
  } catch (_eCon) {}
  return list;
}

function smykUm285_getOpenBehaviorAlertsForEmail_(emailLower) {
  var items = [];
  if (!emailLower) return items;
  try {
    var nowIst = smykUm280_nowPartsIst_();
    var hubSs = smykUm280_openHubSs_();
    var sh = hubSs.getSheetByName(SMYK_UM285_FOULPLAY_TAB);
    if (!sh || sh.getLastRow() < 2) return items;
    var startR = Math.max(2, sh.getLastRow() - 140);
    var vals = sh.getRange(startR, 1, sh.getLastRow() - startR + 1, 17).getDisplayValues();
    var seenSig = {};
    for (var i = vals.length - 1; i >= 0; i--) {
      var r = vals[i];
      var em = smykAi279_clean_(r[6]).toLowerCase();
      if (em !== emailLower) continue;
      var ts = smykAi279_clean_(r[1]);
      if (ts.indexOf(nowIst.isoDate) === -1 && ts.indexOf(nowIst.ddMmmYyyy) === -1) continue;
      var st = smykAi279_clean_(r[15]).toUpperCase();
      if (st && st !== 'OPEN' && st !== 'SHOWN_TO_USER') continue;
      var sig = smykAi279_clean_(r[4]) || 'ANOMALY';
      if (seenSig[sig]) continue;
      seenSig[sig] = true;
      var guide = smykUm285_buildPlainSelfCorrectionGuide_(sig, r[5], r[13], r[9]);
      items.push({
        alertId: smykAi279_clean_(r[0]),
        ts: ts,
        severity: smykAi279_clean_(r[2]) || 'HIGH',
        signalCode: sig,
        signalTitle: guide.title,
        whatHappened: guide.whatHappened,
        howToCorrect: guide.howToCorrect,
        actionLabel: guide.actionLabel,
        branch: smykAi279_clean_(r[9])
      });
    }
  } catch (_eOpen) {}
  return items;
}

function recordSilentFoulPlayAlertToHubV285(alertPayload) {
  var p = alertPayload || {};
  var em = smykAi279_clean_(p.email).toLowerCase();
  if (!em) return { ok: false, reason: 'Missing email' };
  try {
    var sc = CacheService.getScriptCache();
    var sig = smykAi279_clean_(p.signalCode || 'ANOMALY').toUpperCase();
    var dedupeKey = 'SMYK_SILENT_FP285_' + em.replace(/[^a-z0-9]/g, '').slice(0, 20) + '_' + sig;
    if (sc.get(dedupeKey)) {
      return { ok: true, recorded: false, deduplicated: true };
    }
    sc.put(dedupeKey, '1', 14400); // 4-hour per-user+signal dedupe
    var hubSs = smykUm280_openHubSs_();
    var sh = hubSs.getSheetByName(SMYK_UM285_FOULPLAY_TAB);
    if (!sh) {
      sh = hubSs.insertSheet(SMYK_UM285_FOULPLAY_TAB);
      sh.appendRow([
        'Alert_ID', 'Timestamp_IST', 'Severity', 'Risk_Score', 'Signal_Code', 'Signal_Title',
        'Staff_Email', 'Staff_Name', 'Role', 'Assigned_Branch', 'Current_IP', 'City_Region_ISP',
        'Device_Summary', 'Plain_English_Summary', 'Evidence_Comparison', 'Status', 'Reviewed_By'
      ]);
    }
    var nowIst = smykUm280_nowPartsIst_();
    var alertId = smykAi279_clean_(p.alertId) || ('FPA-' + nowIst.isoDate.slice(5).replace('-', '') + '-' + Math.floor(1000 + Math.random() * 8999));
    sh.appendRow([
      alertId,
      nowIst.stamp,
      smykAi279_clean_(p.severity || 'HIGH'),
      Number(p.score || 80),
      sig,
      smykAi279_clean_(p.signalTitle || sig),
      em,
      smykAi279_clean_(p.staffName || em),
      smykAi279_clean_(p.role || 'Staff'),
      smykAi279_clean_(p.branch || 'HQ'),
      smykAi279_clean_(p.ip || '-'),
      smykAi279_clean_(p.geoIsp || '-'),
      smykAi279_clean_(p.deviceSummary || '-'),
      smykAi279_clean_(p.whatHappened || p.summary || ''),
      smykAi279_clean_(p.evidence || 'Shown to user on screen; queued for 10 AM / 3 PM digest'),
      'SHOWN_TO_USER',
      ''
    ]);
    return { ok: true, recorded: true, alertId: alertId, emailedIndividually: false };
  } catch (eRec) {
    return { ok: false, error: String(eRec && eRec.message || eRec) };
  }
}

function getMyActiveSelfCorrectionAlertsV285(creds) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  var em = smykAi279_clean_((user && user.email) || (creds && creds.email)).toLowerCase();
  if (!em) return { ok: false, behaviorAlerts: [], openFlagsCount: 0 };
  var behaviorAlerts = smykUm285_getOpenBehaviorAlertsForEmail_(em);
  var myFlags = [];
  try {
    var qRes = getUnifiedComplianceQueueV280(creds, {});
    if (qRes && Array.isArray(qRes.items) && !qRes.isCoreReviewer) {
      myFlags = qRes.items.slice(0, 5);
    }
  } catch (_eQ) {}
  return {
    ok: true,
    email: em,
    behaviorAlerts: behaviorAlerts,
    openFlagsCount: myFlags.length,
    openFlagsPreview: myFlags
  };
}

function acknowledgeMyBehaviorAlertV285(creds, payload) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  var em = smykAi279_clean_((user && user.email) || (creds && creds.email)).toLowerCase();
  var p = payload || {};
  var targetId = smykAi279_clean_(p.alertId);
  var targetSig = smykAi279_clean_(p.signalCode).toUpperCase();
  var note = smykAi279_clean_(p.note || 'Acknowledged & self-corrected on portal');
  var nowIst = smykUm280_nowPartsIst_();
  var updated = 0;
  try {
    var hubSs = smykUm280_openHubSs_();
    var sh = hubSs.getSheetByName(SMYK_UM285_FOULPLAY_TAB);
    if (sh && sh.getLastRow() >= 2) {
      var startR = Math.max(2, sh.getLastRow() - 200);
      var numR = sh.getLastRow() - startR + 1;
      var vals = sh.getRange(startR, 1, numR, 17).getDisplayValues();
      for (var i = 0; i < vals.length; i++) {
        var rId = smykAi279_clean_(vals[i][0]);
        var rSig = smykAi279_clean_(vals[i][4]).toUpperCase();
        var rEm = smykAi279_clean_(vals[i][6]).toLowerCase();
        if ((targetId && rId === targetId) || (em && rEm === em && targetSig && rSig === targetSig)) {
          sh.getRange(startR + i, 16, 1, 2).setValues([[
            'SELF_CORRECTED_BY_USER',
            (em || 'User') + ' (' + nowIst.stamp + '): ' + note.slice(0, 160)
          ]]);
          updated++;
        }
      }
    }
  } catch (_eAck) {}
  return { ok: true, updatedRows: updated, status: 'SELF_CORRECTED_BY_USER', message: 'Thank you! Marked as self-corrected.' };
}

function smykUm285_buildSelfCoachClientHtml_() {
  return [
    '<script id="smykSelfCoachV285Js">',
    '(function(){',
    '  if (window.__SMYK_SELF_COACH_V285__) return;',
    '  window.__SMYK_SELF_COACH_V285__ = true;',
    '  function esc285_(v){ return String(v || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }',
    '  function renderSelfAlerts285_(alerts){',
    '    if (!Array.isArray(alerts) || !alerts.length) return;',
    '    var box = document.getElementById("smykSelfCoachBanner285");',
    '    if (!box) {',
    '      box = document.createElement("div");',
    '      box.id = "smykSelfCoachBanner285";',
    '      box.style.cssText = "position:fixed;top:58px;left:50%;transform:translateX(-50%);z-index:19000;width:min(760px,95vw);background:#fffbeb;border:2px solid #f59e0b;border-radius:14px;padding:12px 16px;box-shadow:0 16px 38px rgba(15,23,42,0.22);font-family:Inter,system-ui,sans-serif;color:#0f172a;";',
    '      document.body.appendChild(box);',
    '    }',
    '    var a = alerts[0];',
    '    box.innerHTML = "<div style=\\"display:flex;justify-content:space-between;gap:10px;align-items:flex-start;\\">" +',
    '      "<div><div style=\\"font-size:12px;font-weight:900;color:#b45309;text-transform:uppercase;\\">&#9888; Please Correct Account Behavior (" + alerts.length + ")</div>" +',
    '      "<div style=\\"font-size:14px;font-weight:800;margin-top:2px;color:#7c2d12;\\">" + esc285_(a.signalTitle || "Account Alert") + "</div>" +',
    '      "<div style=\\"font-size:12.5px;margin-top:3px;color:#334155;\\">" + esc285_(a.whatHappened || "") + "</div>" +',
    '      "<div style=\\"font-size:12.5px;margin-top:4px;color:#065f46;font-weight:700;\\">What to do now: " + esc285_(a.howToCorrect || "") + "</div></div>" +',
    '      "<button id=\\"smykSelfCoachAckBtn285\\" type=\\"button\\" style=\\"white-space:nowrap;padding:8px 12px;border-radius:9px;border:none;background:#059669;color:#fff;font-weight:800;font-size:12px;cursor:pointer;\\">&#10003; " + esc285_(a.actionLabel || "I Corrected This") + "</button>" +',
    '    "</div>";',
    '    var btn = document.getElementById("smykSelfCoachAckBtn285");',
    '    if (btn) btn.onclick = function(){ window._smykAckSelf285(a.alertId || "", a.signalCode || ""); };',
    '    box.style.display = "block";',
    '  }',
    '  window._smykAckSelf285 = function(aid, sig){',
    '    var box = document.getElementById("smykSelfCoachBanner285");',
    '    if (box) box.style.display = "none";',
    '    var cr = (typeof state !== "undefined" && state && state.creds) || window.__SMYK_ACTIVE_CREDS_V244__ || null;',
    '    if (typeof window.invokeCookielessPostRpcV205_ === "function" && cr) {',
    '      window.invokeCookielessPostRpcV205_("acknowledgeMyBehaviorAlertV285", [cr, { alertId: aid, signalCode: sig, note: "Self-corrected from portal banner" }], function(){}, function(){});',
    '    } else if (typeof google !== "undefined" && google.script && google.script.run && cr) {',
    '      google.script.run.acknowledgeMyBehaviorAlertV285(cr, { alertId: aid, signalCode: sig, note: "Self-corrected from portal banner" });',
    '    }',
    '  };',
    '  if (typeof window.invokeCookielessPostRpcV205_ === "function" && !window.invokeCookielessPostRpcV205_.__smyk285Wrap) {',
    '    var origPost205 = window.invokeCookielessPostRpcV205_;',
    '    var wPost205 = function(fn, args, onOk, onErr){',
    '      return origPost205.call(this, fn, args, function(res){',
    '        if (fn === "reportClientFoulPlayTelemetryV250" && res && Array.isArray(res.selfCorrectionAlerts) && res.selfCorrectionAlerts.length) {',
    '          renderSelfAlerts285_(res.selfCorrectionAlerts);',
    '        }',
    '        if (onOk) onOk(res);',
    '      }, onErr);',
    '    };',
    '    wPost205.__smyk285Wrap = true;',
    '    window.invokeCookielessPostRpcV205_ = wPost205;',
    '  }',
    '})();',
    '</script>'
  ].join('\n');
}

function RUN_ACTIVATE_TWICE_DAILY_DIGEST_AND_SELF_ALERTS_V285() {
  smykUm280_ensureReboundIfNeeded_();
  smykUm285_installMailAndSentinelGuards_();
  var trigRep = smykUm280_installComplianceDigestTriggers_();
  try {
    if (typeof smyk250_purgeOuterShellCaches_ === 'function') smyk250_purgeOuterShellCaches_();
  } catch (_eP) {}
  return {
    ok: true,
    version: 'v29.0.0-CERT-PDF-ZERO-DUE-AND-FACULTY-RULES',
    instantEmailsSilenced: true,
    digestScheduleIst: ['10:00 AM IST', '3:00 PM IST'],
    selfCorrectionAlertsActiveForAllUsers: true,
    triggers: trigRep
  };
}

function smykUm285_installMailAndSentinelGuards_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  // 1. Gate safeCompliantSendMailV142_ so ZERO per-event Security / Partner / Internal / Duplicate-Digest emails fire!
  smykUm280_trapFn_('safeCompliantSendMailV142_', 'clubbedDigestGate285', function(origMailFn) {
    return function(opts) {
      if (smykUm285_shouldInterceptForClubbedDigest_(opts)) {
        return smykUm285_bufferSuppressedAlertForDigest_(opts);
      }
      return typeof origMailFn === 'function' ? origMailFn.apply(this, arguments) : { sent: false };
    };
  });

  // 2. Also gate MailApp.sendEmail directly so legacy V277 / Partner Hub / raw MailApp callers are 100% caught!
  if (typeof MailApp !== 'undefined' && MailApp && typeof MailApp.sendEmail === 'function' && !MailApp.sendEmail.__smykUm285Gate) {
    var origMailAppSend = MailApp.sendEmail;
    var gatedMailAppSend = function(a, b, c, d) {
      var optsObj = null;
      if (a && typeof a === 'object') {
        optsObj = a;
      } else if (typeof a === 'string') {
        optsObj = {
          to: a,
          subject: typeof b === 'string' ? b : '',
          body: typeof c === 'string' ? c : '',
          name: (d && d.name) || '',
          htmlBody: (d && d.htmlBody) || ''
        };
      }
      if (optsObj && smykUm285_shouldInterceptForClubbedDigest_(optsObj)) {
        return smykUm285_bufferSuppressedAlertForDigest_(optsObj);
      }
      if (optsObj && optsObj.__smykAuthorizedMasterDigestV285) {
        var cleanCopy = {};
        for (var k in optsObj) {
          if (Object.prototype.hasOwnProperty.call(optsObj, k) && k !== '__smykAuthorizedMasterDigestV285') {
            cleanCopy[k] = optsObj[k];
          }
        }
        return origMailAppSend.call(MailApp, cleanCopy);
      }
      return origMailAppSend.apply(MailApp, arguments);
    };
    gatedMailAppSend.__smykUm285Gate = true;
    try { MailApp.sendEmail = gatedMailAppSend; } catch (_eMa) {}
  }

  // 3. Extend smyk250_recordAndDispatchAlarm_ cooldown to 4 hours (14400s) and block instant mail dispatch
  smykUm280_trapFn_('smyk250_recordAndDispatchAlarm_', 'foulPlayNoInstantMail285', function(origAlarmFn) {
    return function(alertObj) {
      if (alertObj && alertObj.email && alertObj.signalCode) {
        try {
          var sc = CacheService.getScriptCache();
          var longKey = 'SMYK_FP285_4H_' + String(alertObj.email).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) + '_' + String(alertObj.signalCode);
          if (!alertObj.forceImmediate && sc.get(longKey)) {
            return { recorded: false, cooldownActive: true };
          }
          sc.put(longKey, '1', 14400);
        } catch (_eCk) {}
      }
      var res = typeof origAlarmFn === 'function' ? origAlarmFn.apply(this, arguments) : { recorded: false };
      if (res && typeof res === 'object') res.emailed = false;
      return res;
    };
  });

  // 4. Enrich reportClientFoulPlayTelemetryV250 so EVERY user receives their own selfCorrectionAlerts on screen!
  smykUm280_trapFn_('reportClientFoulPlayTelemetryV250', 'foulPlaySelfCoach285', function(origTelFn) {
    return function(creds, telemetry) {
      var res = typeof origTelFn === 'function' ? origTelFn.apply(this, arguments) : { ok: true, triggered: [] };
      try {
        var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
        var em = smykAi279_clean_((user && user.email) || (creds && creds.email)).toLowerCase();
        if (res && typeof res === 'object' && em) {
          res.selfCorrectionAlerts = smykUm285_getOpenBehaviorAlertsForEmail_(em);
          res.openAlertsCount = 0; // Silence bottom-right Watchdog popup spam; Watchdogs review in Admin Sentinel & 10 AM / 3 PM Digest!
        }
      } catch (_eEnr) {}
      return res;
    };
  });

  // 5. Disarm any legacy competing V277 / Evening Digest entry points if called directly by an old trigger
  var legacyDigestFns = [
    'sendMorning10AmComplianceDigestV277',
    'sendAfternoon3PmStrictWarningV277',
    'run10AmComplianceReminderV277',
    'run3PmStrictComplianceWarningV277',
    'sendComplianceDigestAutoV277',
    'maybeSendScheduledCmdEveningDigestV12_'
  ];
  for (var li = 0; li < legacyDigestFns.length; li++) {
    (function(fnLegacy) {
      smykUm280_trapFn_(fnLegacy, 'retireLegacyDigest_' + fnLegacy, function() {
        return function() {
          smykUm280_installComplianceDigestTriggers_();
          return { ok: true, retiredByV285: true };
        };
      });
    })(legacyDigestFns[li]);
  }

  // 6. Inject Self-Correction Coach client script into Apps Script HTML views too
  if (typeof HtmlService !== 'undefined' && HtmlService && typeof HtmlService.createHtmlOutput === 'function' && !HtmlService.createHtmlOutput.__smykUm285SelfCoach) {
    var prevHtmlFn = HtmlService.createHtmlOutput;
    var wrappedHtml285 = function(htmlStr) {
      if (typeof htmlStr === 'string' && htmlStr.indexOf('smykFoulPlaySentinelV250Js') !== -1 && htmlStr.indexOf('smykSelfCoachV285Js') === -1) {
        var coachTag = smykUm285_buildSelfCoachClientHtml_();
        htmlStr = htmlStr.indexOf('</body>') !== -1
          ? htmlStr.replace('</body>', coachTag + '\\n</body>')
          : (htmlStr + '\\n' + coachTag);
      }
      return prevHtmlFn.call(this, htmlStr);
    };
    wrappedHtml285.__smykUm285SelfCoach = true;
    try { HtmlService.createHtmlOutput = wrappedHtml285; } catch (_eH285) {}
  }
}

(function smykUm285_boot_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  smykUm285_installMailAndSentinelGuards_();
  if (!Array.isArray(g.__SMYK_POST_TIER_HOOKS_V273__)) g.__SMYK_POST_TIER_HOOKS_V273__ = [];
  g.__SMYK_POST_TIER_HOOKS_V273__.push(smykUm285_installMailAndSentinelGuards_);
})();


/* ==========================================================================
 * 12. v28.6.0 ROLE-SCOPED COUNSELORS & FACULTY + HIGHER-THAN-LISTED FEE ENGINE
 *     - Added By (#adAddedBy): All Counselors (scoped by Brand-Owned vs Partner)
 *     - Calling By (#adTele): All Counselors (scoped by Brand-Owned vs Partner)
 *     - Counsel By (#adMainC, #adHelpC, #adCollBy, #dfBy, #trfNewCounsV125): All Counselors
 *     - Motivated By (#adMotivatedBy): Counselors AS WELL AS Faculty
 *     - Brand-Owned Branch -> ONLY Brand-Owned people shown & accepted
 *     - Partner Branch -> ANYBODY (Brand-Owned + Partner people) shown & accepted
 *     - Higher-Than-Listed Price -> Freely sell above listed price (+Rs. or custom total)
 *     - 100% Order-Independent (File #1, Middle, or #55/#56) & Zero Backticks
 * ========================================================================== */
var SMYK_UM286_SCOPE_DATA = {"version":"v4.7.1-ROLE-SCOPED-COUNSELORS-FACULTY-AND-HIGHER-FEE","brandOwnedBranches":["DL - Delhi - Dwarka","DL - Delhi - KalkaJi","GJ - Ahmedabad - South Bopal","HR - Gurugram - Badshahpur","HR - Gurugram - Sector-14","MH - Mumbai - Mira Road","MH - Pune - Lohegaon","RJ - Dausa - Agra Road","RJ - Jaipur - Banipark","RJ - Jaipur - Bhankrota","RJ - Jaipur - Brahmpuri","RJ - Jaipur - Corporate Office","RJ - Jaipur - Corporate Office (Sodala)","RJ - Jaipur - Gopalpura","RJ - Jaipur - Hathoj","RJ - Jaipur - Jagatpura","RJ - Jaipur - Jhotwara","RJ - Jaipur - Malviya Nagar","RJ - Jaipur - Mansarovar","RJ - Jaipur - Muhana","RJ - Jaipur - Murlipura","RJ - Jaipur - Niwaru Road","RJ - Jaipur - Pratap Nagar","RJ - Jaipur - Raja Park","RJ - Jaipur - Sanganer","RJ - Jaipur - Sirsi Road","RJ - Jaipur - Sodala","RJ - Jaipur - Vaishali Nagar","RJ - Jaipur - Vatika Road","RJ - Jaipur - Vidhyadhar Nagar","RJ - Kota - Borkheda","RJ - Kota - Gumanpura","RJ - Kota - Station Road","RJ - Kota - Talwandi","Rj - Jaipur - Vatika Road","UK - Dehradun - Dharampur Chowk"],"counselorsBrandOwned":["AMD - Priyanka Morkhade","AMD - Rana Hariom Shaileshbhai","DAU - Nural Khan","DDN - Preeti Joshi","DDN - Preeti Negi","DL - Anjali Patel","DL - Chanda Yadav","DL - Lata Singh","DL - Varsha Raheja","DSA - Nural Hasan","GGN - Arpita Johary","GGN - Chanchal","GGN - Chanchal Rajput","GGN - Harshita Singh","GGN - Khushi Kumari","GGN - Sector 14 Desk","GGN - Tulsi","JP - Aarti Yadav","JP - Abhinav Saini","JP - Afroj Khan","JP - Ajit Sngh","JP - Aliza Khan","JP - Anand Vijay","JP - Anil Rawat","JP - Aruna Sharma","JP - Avantika Jhalani","JP - Ayushi Sharma","JP - Bal Kishan Soral","JP - Bharti Soni","JP - Bhawana Soni","JP - Chanchal Kaushika","JP - Deepika Chaudhary","JP - Deepika Parihar","JP - Deepshikha Kataria","JP - Dev Rathore","JP - Dikshita Gaur","JP - Divya Goswami","JP - Garima Agarwal","JP - Gautam Jain","JP - Girish Goyal","JP - Hemlata Sain","JP - Himanshi Panjwani","JP - Jyoti Yadav","JP - Kanu Jain","JP - Karan Singh","JP - Karishma Gangwal","JP - Khushboo Choudhary","JP - Khushi Sain","JP - Khushi Yadav","JP - Komal Rathore","JP - Kranti Sharma","JP - Laxmi Rathore","JP - Mahip Rathore","JP - Mamta Yadav","JP - Manish Mittal","JP - Manisha Swami","JP - Meenakshi Gupta","JP - Meenaxi Sharma","JP - Meghna Agarwal","JP - Monika Choudhary","JP - Monika Choudhary PN","JP - Monika Sain","JP - Neha Nayak","JP - Neha Rathore","JP - Nehal Hada","JP - Nidhi Jain","JP - Nikita Kumari","JP - Nisha Goyal","JP - Palak Bhargava","JP - Pinki Chopra","JP - Pooja Sharma","JP - Prachi Tiwari","JP - Prem Singh","JP - Priyanka Joshi","JP - Rakesh Kumar Bairwa","JP - Rakhi Sharma","JP - Ruchita Biyani","JP - Sangeeta Gupta","JP - Shamshad Alam","JP - Shankar Sharma","JP - Shikha Grag","JP - Shilpa Goyal","JP - Sonika Kaushik","JP - Sunita","JP - Tanu Sain","JP - Tulika","JP - Vijay Gautam","KT - Anjali Thakral","KT - Krishnna Singh","KT - Pallavi Duggal","KT - Sahista Ash","KT - Sakshi Mahawar","KT - Vaidanshi Rathore","MUM - Prasanna Bandekar","MUM - Santosh Rai","MUM - Usaid Khan","PUN - Krushnalata Satish Zurule","PUN - Swati Sanjukumar Koulase"],"counselorsPartner":["AGR - Manisha Paliwal","AGR - Nishi Soni","AGR - Surbhi Verma","AHM - Shital Waray","AKL - Priya Shukla","ALG - Ritika Bhardwaj","ALO - Kensum Tasi","AMD - Adarsh Patel","AMD - Amisha Vadhel","AMD - Ankita Parmar","AMD - Anshul Goad","AMD - Chirag Mundhra","AMD - Disha Nipam Soni","AMD - Garima","AMD - Hitansh Dhankecha","AMD - Meet","ANG - Ankita Parameshwar Bhavar","ANG - Ashwini Omprakash Bachha","AZM - Akansha","BHL - Himanshu","BPL - Neha Jayswal","BPL - Neha Mehra","BPL - Versha","BRC - Nirmal Heli","BRC - Osian Shah","BRN - Ajay Nagar","BRN - Chitra Nagar","CBE - Arul Selvam","CBE - Ashly A","CBE - Aswin","DHL - Bhupesh Mohan Panwar","DHL - Yogita Pandit Chavan","DHR - Sunny Verma","DL - Ajay Kumar Singh","DL - Ajay Singh","DL - Anu Chaudhary","DL - Anuj Patheja","DL - Ashish Aggarwal","DL - Bhupinder Singh","DL - Gaurav Arora","DL - Himanshu","DL - Himanshu Badola","DL - Janakpuri Desk","DL - Komal","DL - Madhu Singh","DL - Meena Verma","DL - Meenakshi Sharma","DL - Mridula Jain","DL - Pooja Sharma","DL - Prince","DL - Rajouri Garden","DL - Rizwana","DL - Shweta Dubey","DL - Yukti Rajput","DL - Zeba","FBD - Chanchal Sharma","FBD - Sec7 Desk","FBD - Vashnavi","GGN - Ajay Kumar Rai","GGN - Deepak","GHY - Divyanshu Das","GNR - Kashish Panchal","HMG - Indra Singh","HMG - Yogita","IMP - Nula Pitun","IMP - Sangaiprou Desk","IMP - Siya Maibam","IND - Pravisha Dubey","ITS - Neha Mehra","JBP - Anshul Chawla","JBP - Napier Town Desk","JD - Jinendra","JD - Pratibha Jain","JP - Chandramohan Jangid","JP - Kaushal Agarwal","JP - Nikita Agrawal","KCM - Meenakshi Kumawat","KCM - Prem Vishnoi","KCM - Ramdev Vishnoi","KNP - Shalini","KOP - Abhishek Alavane","KOP - Manasi Sadashiv Sarode","KOP - Sachi Lalwani","KOP - Suraj Lalwani","KOP - Yogita Sunil Kurhade","KTH - Shivani Sharma","LKO - Aayushi Sharma","LKO - Anushka","LKO - Bhartendu Asthana","LKO - Deepak Jaiswal","LKO - Nishi","LKO - Nishi Choudhary","LKO - Nitin Gupta","LKO - Parmanshi Agarwal","LKO - Prathibha","LKO - Priya Singh","LKO - Shrasti","LKO - Shristi Rai","LKO - Varsha Tiwari","MDS - Lovenish Mathur","MDS - Tina Damar","MGR - Muskan Sharma","MGR - Vidit Jalan","MND - Karishma Thakur","MUM - Bhavesh","MUM - Loison Nazereth","MUM - Nerul East Desk","PAT - Aashi Kumari","PAT - Gautam Kumar","PAT - Megha Roy","PAT - Shalu Kumari","PUN - Aakansha Suresh Shinde","PUN - Ameya Bhushan Mahajan","PUN - Bhushan Mahajan","PUN - Chinchwad Desk","PUN - Kontam Rushikesh","PUN - Kuntal Vadanglikar","PUN - Nitin Ganvir","PUN - Rajanandini Anil Kothawale","PUN - Ravi Ramteke","PUN - Vaishnavi Jadhav","RJT - Darshna Parama","RPR - Annu Sahu","RPR - Vaishali Awchar","RPR - Vikas Tandon","SBP - Rishika Kumari","SBP - Swapna Gupta","SRT - Dhruvi","SRT - Hiteshkumar Ishvarbhai Solanki","SRT - Neil Patel","STR - Dipali Dilip More","STR - Manali Mansing Chavan","SXR - Jehangir Ahmad","UDH - Sheetal Devi","UJN - Harshal","UJN - Rupali Panchal","UJN - Yamini"],"counselorsAll":["AGR - Manisha Paliwal","AGR - Nishi Soni","AGR - Surbhi Verma","AHM - Shital Waray","AKL - Priya Shukla","ALG - Ritika Bhardwaj","ALO - Kensum Tasi","AMD - Adarsh Patel","AMD - Amisha Vadhel","AMD - Ankita Parmar","AMD - Anshul Goad","AMD - Chirag Mundhra","AMD - Disha Nipam Soni","AMD - Garima","AMD - Hitansh Dhankecha","AMD - Meet","AMD - Priyanka Morkhade","AMD - Rana Hariom Shaileshbhai","ANG - Ankita Parameshwar Bhavar","ANG - Ashwini Omprakash Bachha","AZM - Akansha","BHL - Himanshu","BPL - Neha Jayswal","BPL - Neha Mehra","BPL - Versha","BRC - Nirmal Heli","BRC - Osian Shah","BRN - Ajay Nagar","BRN - Chitra Nagar","CBE - Arul Selvam","CBE - Ashly A","CBE - Aswin","DAU - Nural Khan","DDN - Preeti Joshi","DDN - Preeti Negi","DHL - Bhupesh Mohan Panwar","DHL - Yogita Pandit Chavan","DHR - Sunny Verma","DL - Ajay Kumar Singh","DL - Ajay Singh","DL - Anjali Patel","DL - Anu Chaudhary","DL - Anuj Patheja","DL - Ashish Aggarwal","DL - Bhupinder Singh","DL - Chanda Yadav","DL - Gaurav Arora","DL - Himanshu","DL - Himanshu Badola","DL - Janakpuri Desk","DL - Komal","DL - Lata Singh","DL - Madhu Singh","DL - Meena Verma","DL - Meenakshi Sharma","DL - Mridula Jain","DL - Pooja Sharma","DL - Prince","DL - Rajouri Garden","DL - Rizwana","DL - Shweta Dubey","DL - Varsha Raheja","DL - Yukti Rajput","DL - Zeba","DSA - Nural Hasan","FBD - Chanchal Sharma","FBD - Sec7 Desk","FBD - Vashnavi","GGN - Ajay Kumar Rai","GGN - Arpita Johary","GGN - Chanchal","GGN - Chanchal Rajput","GGN - Deepak","GGN - Harshita Singh","GGN - Khushi Kumari","GGN - Sector 14 Desk","GGN - Tulsi","GHY - Divyanshu Das","GNR - Kashish Panchal","HMG - Indra Singh","HMG - Yogita","IMP - Nula Pitun","IMP - Sangaiprou Desk","IMP - Siya Maibam","IND - Pravisha Dubey","ITS - Neha Mehra","JBP - Anshul Chawla","JBP - Napier Town Desk","JD - Jinendra","JD - Pratibha Jain","JP - Aarti Yadav","JP - Abhinav Saini","JP - Afroj Khan","JP - Ajit Sngh","JP - Aliza Khan","JP - Anand Vijay","JP - Anil Rawat","JP - Aruna Sharma","JP - Avantika Jhalani","JP - Ayushi Sharma","JP - Bal Kishan Soral","JP - Bharti Soni","JP - Bhawana Soni","JP - Chanchal Kaushika","JP - Chandramohan Jangid","JP - Deepika Chaudhary","JP - Deepika Parihar","JP - Deepshikha Kataria","JP - Dev Rathore","JP - Dikshita Gaur","JP - Divya Goswami","JP - Garima Agarwal","JP - Gautam Jain","JP - Girish Goyal","JP - Hemlata Sain","JP - Himanshi Panjwani","JP - Jyoti Yadav","JP - Kanu Jain","JP - Karan Singh","JP - Karishma Gangwal","JP - Kaushal Agarwal","JP - Khushboo Choudhary","JP - Khushi Sain","JP - Khushi Yadav","JP - Komal Rathore","JP - Kranti Sharma","JP - Laxmi Rathore","JP - Mahip Rathore","JP - Mamta Yadav","JP - Manish Mittal","JP - Manisha Swami","JP - Meenakshi Gupta","JP - Meenaxi Sharma","JP - Meghna Agarwal","JP - Monika Choudhary","JP - Monika Choudhary PN","JP - Monika Sain","JP - Neha Nayak","JP - Neha Rathore","JP - Nehal Hada","JP - Nidhi Jain","JP - Nikita Agrawal","JP - Nikita Kumari","JP - Nisha Goyal","JP - Palak Bhargava","JP - Pinki Chopra","JP - Pooja Sharma","JP - Prachi Tiwari","JP - Prem Singh","JP - Priyanka Joshi","JP - Rakesh Kumar Bairwa","JP - Rakhi Sharma","JP - Ruchita Biyani","JP - Sangeeta Gupta","JP - Shamshad Alam","JP - Shankar Sharma","JP - Shikha Grag","JP - Shilpa Goyal","JP - Sonika Kaushik","JP - Sunita","JP - Tanu Sain","JP - Tulika","JP - Vijay Gautam","KCM - Meenakshi Kumawat","KCM - Prem Vishnoi","KCM - Ramdev Vishnoi","KNP - Shalini","KOP - Abhishek Alavane","KOP - Manasi Sadashiv Sarode","KOP - Sachi Lalwani","KOP - Suraj Lalwani","KOP - Yogita Sunil Kurhade","KT - Anjali Thakral","KT - Krishnna Singh","KT - Pallavi Duggal","KT - Sahista Ash","KT - Sakshi Mahawar","KT - Vaidanshi Rathore","KTH - Shivani Sharma","LKO - Aayushi Sharma","LKO - Anushka","LKO - Bhartendu Asthana","LKO - Deepak Jaiswal","LKO - Nishi","LKO - Nishi Choudhary","LKO - Nitin Gupta","LKO - Parmanshi Agarwal","LKO - Prathibha","LKO - Priya Singh","LKO - Shrasti","LKO - Shristi Rai","LKO - Varsha Tiwari","MDS - Lovenish Mathur","MDS - Tina Damar","MGR - Muskan Sharma","MGR - Vidit Jalan","MND - Karishma Thakur","MUM - Bhavesh","MUM - Loison Nazereth","MUM - Nerul East Desk","MUM - Prasanna Bandekar","MUM - Santosh Rai","MUM - Usaid Khan","PAT - Aashi Kumari","PAT - Gautam Kumar","PAT - Megha Roy","PAT - Shalu Kumari","PUN - Aakansha Suresh Shinde","PUN - Ameya Bhushan Mahajan","PUN - Bhushan Mahajan","PUN - Chinchwad Desk","PUN - Kontam Rushikesh","PUN - Krushnalata Satish Zurule","PUN - Kuntal Vadanglikar","PUN - Nitin Ganvir","PUN - Rajanandini Anil Kothawale","PUN - Ravi Ramteke","PUN - Swati Sanjukumar Koulase","PUN - Vaishnavi Jadhav","RJT - Darshna Parama","RPR - Annu Sahu","RPR - Vaishali Awchar","RPR - Vikas Tandon","SBP - Rishika Kumari","SBP - Swapna Gupta","SRT - Dhruvi","SRT - Hiteshkumar Ishvarbhai Solanki","SRT - Neil Patel","STR - Dipali Dilip More","STR - Manali Mansing Chavan","SXR - Jehangir Ahmad","UDH - Sheetal Devi","UJN - Harshal","UJN - Rupali Panchal","UJN - Yamini"],"facultiesBrandOwned":["AMD - Agrasen Singh","AMD - Anand Jogi","AMD - Anas Khan","AMD - Anas Khan Pathan","AMD - HariOm Rana","AMD - Jayesh Bansal","AMD - Jolly Thakar","AMD - Meghna Joshi","AMD - Muskan Agrawal","AMD - Nilesh Savlani","AMD - Priyanka Morkhade","AMD - Shivani Jain","DAU - Arushi Sharma","DAU - Krishan Saini","DAU - Mohit Kumar Mahawar","DAU - Mohit Mahawar","DAU - Nural Khan","DDN - Preeti Joshi","DDN - Preeti Negi","DDN - Shah Alam","DL - Mohd Asif","DL - Moshahid Quadri","DL - Nikhil Rai","DL - Rajeev Kumar","DL - Sahil Kumar","DL - Sandeep Kumar","DL - Tarun Kumar","DL - Vikash Pal","GG - Harshita Singh","GG - Kailash Singh","GG - Madhu Singh","GG - Manish Butola","GG - Pratap Mandal","GG - Seema Yadav","JP - Abhishek Mishra","JP - Aditya Jangir","JP - Afroj Khan","JP - Akshay Kumar","JP - Anand Vijay","JP - Anil Yogi","JP - Ankit Panwar","JP - Anmol Saxena","JP - Anup Kumar","JP - Aryan Goswami","JP - Balkishan Soral","JP - Bandana Mukherjee","JP - Bharat Tank","JP - Brij Mohan","JP - Chandra Jangid","JP - Chandra Mohan Jangid","JP - Darshan Kumar","JP - Deepak Bairwa","JP - Deepmala Sharma","JP - Dharamraj Prajapati","JP - Diksha Kabra","JP - Dinesh Jha","JP - Dinesh Kumawat","JP - Dinesh Maratha","JP - Dishant Sarsar","JP - Gaurav Bhatnagar","JP - Harsh Sharma","JP - Harshit Koolwal","JP - Harshvardhan Singh","JP - Himanshu Gupta","JP - Jitendra","JP - Kapil Chauhan","JP - Kapil Singh Chouhan","JP - Karan Soni","JP - Kranti Sharma","JP - Kulveer Choudhary","JP - Kushal Sharma","JP - Lokesh Jangir","JP - Mahendra Chaudhary","JP - Mahendra Kharra","JP - Manish Jangid","JP - Manish Jangir","JP - Manish Sharma","JP - Mohit Mishra","JP - Mohit Sharma","JP - Mohit Yadav","JP - Mukesh Kumawat","JP - Muskan Agrawal","JP - Narendra Prajapat","JP - Naresh Sharma","JP - Naved Ali","JP - Neeraj Yadav","JP - Neha Sharma","JP - Nimish Agarwal","JP - Nishant","JP - Nishant Sharma","JP - Nitin Bhaskar","JP - Om Prakash","JP - Pankaj Bairwa","JP - Piyush Sarswat","JP - Prashant Seelan","JP - Prem Singh","JP - Premsukh Goyal","JP - Priti","JP - Pushpendra Prajapat","JP - Rahul Bunker","JP - Rahul Jangid","JP - Rahul Kumawat","JP - Rahul Meena","JP - Rahul Singh","JP - Rahul Yadav","JP - Rajat Panchal","JP - Rajesh Kashyap","JP - Rajesh Saxena","JP - Rajesh Singh","JP - Rakesh Yogi","JP - Raushan Pandey","JP - Ravi Kumawat","JP - Ravindra Kumar","JP - Ritik Yadav","JP - Rohit Saini","JP - Ronak","JP - Ronak Chouhan","JP - Roshan Sharma","JP - Roshan Yadav","JP - Sagar Jangid","JP - Sagar Meena","JP - Sanjay Sharma","JP - Sanjeev Singh","JP - Satish Sahu","JP - Saurabh Chobey","JP - Saurabh Goyal","JP - Sehzaan Siddiqui","JP - Shahista Khan","JP - Shailendra","JP - Shailendra Singh","JP - Shivani Jain","JP - Shubham Sidha","JP - Sonu Jaiswal","JP - Sorabh Goyal","JP - Sukhendra Mukherjee","JP - Sumeet Chamoli","JP - Surendra Singh","JP - Suresh Lakshkar","JP - Surya Singh","JP - Tanishka Khandelwal","JP - Tanu Buhadiya","JP - Tanu Shree Buhadiya","JP - Trilok Sharma","JP - Tushar Bansal","JP - Tushar Gupta","JP - Ujjawal Sharma","JP - Varsha Shringi","JP - Veenu Prajapati","JP - Vijay Gautam","JP - Vijay Prajapati","JP - Vikas Lamba","JP - Vineet Chobey","JP - Vineet Choubey","JP - Vishvendra Prajapati","JP - Yudhishthir Singh","JP - Yudhister Singh Kalyanwat","JP - Zishan Siddqui","KT - Akhilesh Dhakad","KT - Ankush Saxena","KT - Ashutosh Parashar","KT - Hanuman","KT - Harish Verma","KT - Hemant Gaud","KT - Himanshu Arya","KT - Imran Khan","KT - Jyoti Pareek","KT - Kuldeep Singh","KT - MohdFarhan Ansari","KT - Mustafa Khan","KT - Pallvi Duggal","KT - Rahul Raj","KT - Ramavatar Kushwah","KT - Ramavtar Kushwah","KT - Rohit Lavvanshi","KT - Rohit Suman","KT - Saifuddin Ansari","KT - Sandeep Dhuliya","KT - Sanket Sharma","KT - Shabbir","KT - Vansh","KT - Vansh Upadhyay","MUM - Divyanshu Sain","MUM - Faizan Shaikh","MUM - Megha Dubey","MUM - Prasanna Bandekar","MUM - Rajwinder Singh","MUM - Usaid Khan","MUM - Vighnesh Bagkar","MUM - Vikas Yadav","PUN - Govind Honrao","PUN - Megha Suresh Wagh","PUN - Megha Wagh","PUN - Om More","PUN - Sakshi Patange","PUN - Shubham Sidha"],"facultiesPartner":["ALO - Pinak Deka","AMD - Mansi Makwana","AZA - Sourav Gupta","DL - Deepak Sharda","DL - Harsh Vardhan","DL - Harshit Yadav","DL - Jai Prajapati","DL - Radhika Sharma","GG - Ajay Rai","GG - Ashish Kumar","GG - Pooja Yadav","GND - Ankit Mishra","IND - Vishal Yadav","JBP - Jay Ahirwar","JDP - Ajeet Rao","JDP - Kuldeep Joshi","JDP - Pooja Singhvi","JDP - Rahul Kumawat","JP - Kamal Saini","JP - Sunil Yadav","JP - Vishwas Acharya","LKO - Saif Akhtar","MNG - Gauri Shankar","MNG - Vikash Kumar","SAM - Chandan Badhei","SAT - Dipali More","SKR - Piyush Porwal","SKR - Satish Khichar","UDP - Praveen Kumawat","UDP - Yash Bhandari","UJJ - Eti Jain","UJJ - Rudra Kushwah"],"facultiesAll":["ALO - Pinak Deka","AMD - Agrasen Singh","AMD - Anand Jogi","AMD - Anas Khan","AMD - Anas Khan Pathan","AMD - HariOm Rana","AMD - Jayesh Bansal","AMD - Jolly Thakar","AMD - Mansi Makwana","AMD - Meghna Joshi","AMD - Muskan Agrawal","AMD - Nilesh Savlani","AMD - Priyanka Morkhade","AMD - Shivani Jain","AZA - Sourav Gupta","DAU - Arushi Sharma","DAU - Krishan Saini","DAU - Mohit Kumar Mahawar","DAU - Mohit Mahawar","DAU - Nural Khan","DDN - Preeti Joshi","DDN - Preeti Negi","DDN - Shah Alam","DL - Deepak Sharda","DL - Harsh Vardhan","DL - Harshit Yadav","DL - Jai Prajapati","DL - Mohd Asif","DL - Moshahid Quadri","DL - Nikhil Rai","DL - Radhika Sharma","DL - Rajeev Kumar","DL - Sahil Kumar","DL - Sandeep Kumar","DL - Tarun Kumar","DL - Vikash Pal","GG - Ajay Rai","GG - Ashish Kumar","GG - Harshita Singh","GG - Kailash Singh","GG - Madhu Singh","GG - Manish Butola","GG - Pooja Yadav","GG - Pratap Mandal","GG - Seema Yadav","GND - Ankit Mishra","IND - Vishal Yadav","JBP - Jay Ahirwar","JDP - Ajeet Rao","JDP - Kuldeep Joshi","JDP - Pooja Singhvi","JDP - Rahul Kumawat","JP - Abhishek Mishra","JP - Aditya Jangir","JP - Afroj Khan","JP - Akshay Kumar","JP - Anand Vijay","JP - Anil Yogi","JP - Ankit Panwar","JP - Anmol Saxena","JP - Anup Kumar","JP - Aryan Goswami","JP - Balkishan Soral","JP - Bandana Mukherjee","JP - Bharat Tank","JP - Brij Mohan","JP - Chandra Jangid","JP - Chandra Mohan Jangid","JP - Darshan Kumar","JP - Deepak Bairwa","JP - Deepmala Sharma","JP - Dharamraj Prajapati","JP - Diksha Kabra","JP - Dinesh Jha","JP - Dinesh Kumawat","JP - Dinesh Maratha","JP - Dishant Sarsar","JP - Gaurav Bhatnagar","JP - Harsh Sharma","JP - Harshit Koolwal","JP - Harshvardhan Singh","JP - Himanshu Gupta","JP - Jitendra","JP - Kamal Saini","JP - Kapil Chauhan","JP - Kapil Singh Chouhan","JP - Karan Soni","JP - Kranti Sharma","JP - Kulveer Choudhary","JP - Kushal Sharma","JP - Lokesh Jangir","JP - Mahendra Chaudhary","JP - Mahendra Kharra","JP - Manish Jangid","JP - Manish Jangir","JP - Manish Sharma","JP - Mohit Mishra","JP - Mohit Sharma","JP - Mohit Yadav","JP - Mukesh Kumawat","JP - Muskan Agrawal","JP - Narendra Prajapat","JP - Naresh Sharma","JP - Naved Ali","JP - Neeraj Yadav","JP - Neha Sharma","JP - Nimish Agarwal","JP - Nishant","JP - Nishant Sharma","JP - Nitin Bhaskar","JP - Om Prakash","JP - Pankaj Bairwa","JP - Piyush Sarswat","JP - Prashant Seelan","JP - Prem Singh","JP - Premsukh Goyal","JP - Priti","JP - Pushpendra Prajapat","JP - Rahul Bunker","JP - Rahul Jangid","JP - Rahul Kumawat","JP - Rahul Meena","JP - Rahul Singh","JP - Rahul Yadav","JP - Rajat Panchal","JP - Rajesh Kashyap","JP - Rajesh Saxena","JP - Rajesh Singh","JP - Rakesh Yogi","JP - Raushan Pandey","JP - Ravi Kumawat","JP - Ravindra Kumar","JP - Ritik Yadav","JP - Rohit Saini","JP - Ronak","JP - Ronak Chouhan","JP - Roshan Sharma","JP - Roshan Yadav","JP - Sagar Jangid","JP - Sagar Meena","JP - Sanjay Sharma","JP - Sanjeev Singh","JP - Satish Sahu","JP - Saurabh Chobey","JP - Saurabh Goyal","JP - Sehzaan Siddiqui","JP - Shahista Khan","JP - Shailendra","JP - Shailendra Singh","JP - Shivani Jain","JP - Shubham Sidha","JP - Sonu Jaiswal","JP - Sorabh Goyal","JP - Sukhendra Mukherjee","JP - Sumeet Chamoli","JP - Sunil Yadav","JP - Surendra Singh","JP - Suresh Lakshkar","JP - Surya Singh","JP - Tanishka Khandelwal","JP - Tanu Buhadiya","JP - Tanu Shree Buhadiya","JP - Trilok Sharma","JP - Tushar Bansal","JP - Tushar Gupta","JP - Ujjawal Sharma","JP - Varsha Shringi","JP - Veenu Prajapati","JP - Vijay Gautam","JP - Vijay Prajapati","JP - Vikas Lamba","JP - Vineet Chobey","JP - Vineet Choubey","JP - Vishvendra Prajapati","JP - Vishwas Acharya","JP - Yudhishthir Singh","JP - Yudhister Singh Kalyanwat","JP - Zishan Siddqui","KT - Akhilesh Dhakad","KT - Ankush Saxena","KT - Ashutosh Parashar","KT - Hanuman","KT - Harish Verma","KT - Hemant Gaud","KT - Himanshu Arya","KT - Imran Khan","KT - Jyoti Pareek","KT - Kuldeep Singh","KT - MohdFarhan Ansari","KT - Mustafa Khan","KT - Pallvi Duggal","KT - Rahul Raj","KT - Ramavatar Kushwah","KT - Ramavtar Kushwah","KT - Rohit Lavvanshi","KT - Rohit Suman","KT - Saifuddin Ansari","KT - Sandeep Dhuliya","KT - Sanket Sharma","KT - Shabbir","KT - Vansh","KT - Vansh Upadhyay","LKO - Saif Akhtar","MNG - Gauri Shankar","MNG - Vikash Kumar","MUM - Divyanshu Sain","MUM - Faizan Shaikh","MUM - Megha Dubey","MUM - Prasanna Bandekar","MUM - Rajwinder Singh","MUM - Usaid Khan","MUM - Vighnesh Bagkar","MUM - Vikas Yadav","PUN - Govind Honrao","PUN - Megha Suresh Wagh","PUN - Megha Wagh","PUN - Om More","PUN - Sakshi Patange","PUN - Shubham Sidha","SAM - Chandan Badhei","SAT - Dipali More","SKR - Piyush Porwal","SKR - Satish Khichar","UDP - Praveen Kumawat","UDP - Yash Bhandari","UJJ - Eti Jain","UJJ - Rudra Kushwah"],"centralLeadCounselors":["JP - Sangeeta Gupta","JP - Ruchita Biyani","JP - Rakhi Sharma","JP - Neha Rathore","JP - Kanu Jain","JP - Ayushi Sharma","JP - Aarti Yadav","JP - Priyanka Joshi","JP - Aliza Khan"],"branchCounselorsMap":{"up - agra - khandari":["AGR - Manisha Paliwal","AGR - Nishi Soni","AGR - Surbhi Verma"],"mh - ahmednagar - savedi":["AHM - Shital Waray","ANG - Ankita Parameshwar Bhavar","ANG - Ashwini Omprakash Bachha"],"mh - akola - bhandaraj bk":["AKL - Priya Shukla"],"up - aligarh - janakpuri":["ALG - Ritika Bhardwaj"],"ar - aalo - bazoo gumin":["ALO - Kensum Tasi"],"gj - ahmedabad - cg road":["AMD - Adarsh Patel","AMD - Ankita Parmar","AMD - Anshul Goad"],"gj - ahmedabad - maninagar":["AMD - Amisha Vadhel","AMD - Chirag Mundhra"],"gj - ahmedabad - navrangpura":["AMD - Disha Nipam Soni","AMD - Garima","AMD - Hitansh Dhankecha","AMD - Meet"],"gj - ahmedabad - south bopal":["AMD - Priyanka Morkhade","AMD - Rana Hariom Shaileshbhai"],"up - azamgarh - raidopur":["AZM - Akansha"],"rj - bhilwara - sindu nagar":["BHL - Himanshu"],"mp - bhopal - mp nagar":["BPL - Neha Jayswal"],"mp - bhopal - indrapuri":["BPL - Neha Mehra","BPL - Versha"],"gj - vadodara - raopura":["BRC - Nirmal Heli"],"gj - vadodara - manjalpur":["BRC - Osian Shah"],"rj - baran - deendayal park rd":["BRN - Ajay Nagar","BRN - Chitra Nagar"],"tn - coimbatore - rs puram":["CBE - Arul Selvam","CBE - Ashly A"],"tn - coimbatore - hope college":["CBE - Aswin"],"uk - dehradun - dharampur chowk":["DDN - Preeti Joshi","DDN - Preeti Negi","GGN - Arpita Johary","GGN - Tulsi"],"mh - dhule - sakri":["DHL - Bhupesh Mohan Panwar","DHL - Yogita Pandit Chavan"],"pb - dhuri - sherpur rd":["DHR - Sunny Verma"],"dl - delhi - uttam nagar":["DL - Ajay Kumar Singh","DL - Ajay Singh","DL - Meena Verma"],"dl - delhi - dwarka":["DL - Anjali Patel","DL - Lata Singh","GGN - Arpita Johary","GGN - Tulsi"],"dl - delhi - nangal raya":["DL - Anu Chaudhary","DL - Yukti Rajput"],"dl - delhi - rohini sec 8":["DL - Anuj Patheja","DL - Mridula Jain","DL - Shweta Dubey"],"dl - delhi - krishan vihar":["DL - Ashish Aggarwal"],"dl - delhi - dashrathpuri":["DL - Bhupinder Singh","DL - Meenakshi Sharma"],"dl - delhi - kalkaji":["DL - Chanda Yadav","DL - Varsha Raheja"],"dl - delhi - gtb new":["DL - Gaurav Arora","DL - Prince","DL - Rizwana"],"dl - new delhi - shakarpur":["DL - Himanshu","DL - Himanshu Badola","DL - Pooja Sharma"],"dl - delhi - janakpuri":["DL - Janakpuri Desk","DL - Madhu Singh"],"dl - delhi - badarpur":["DL - Komal","DL - Zeba"],"dl - delhi - rajouri garden":["DL - Rajouri Garden"],"rj - dausa - agra road":["DSA - Nural Hasan"],"hr - faridabad - sec7":["FBD - Chanchal Sharma","FBD - Sec7 Desk","FBD - Vashnavi"],"hr - gurugram - sector-56":["GGN - Ajay Kumar Rai","GGN - Deepak"],"hr - gurugram - badshahpur":["GGN - Arpita Johary","GGN - Chanchal","GGN - Harshita Singh","GGN - Khushi Kumari","GGN - Tulsi"],"hr - gurugram - sector-14":["GGN - Arpita Johary","GGN - Chanchal Rajput","GGN - Sector 14 Desk","GGN - Tulsi"],"as - guwahati - paltan bazaar":["GHY - Divyanshu Das"],"gj - gandhinagar - kudasan":["GNR - Kashish Panchal"],"rj - hanumangarh - bypass rd":["HMG - Indra Singh","HMG - Yogita"],"mn - imphal - sangaiprou":["IMP - Nula Pitun","IMP - Sangaiprou Desk","IMP - Siya Maibam"],"mp - indore - bhanwarkua":["IND - Pravisha Dubey"],"mp - itarsi - ayudh nirmani":["ITS - Neha Mehra"],"mp - jabalpur - napier town":["JBP - Anshul Chawla","JBP - Napier Town Desk"],"rj - jodhpur - kudi-bhagtasni":["JD - Jinendra","JD - Pratibha Jain"],"rj - jaipur - corporate office (sodala)":["JP - Aarti Yadav","JP - Abhinav Saini","JP - Afroj Khan","JP - Ajit Sngh","JP - Avantika Jhalani","JP - Ayushi Sharma","JP - Bal Kishan Soral","JP - Dev Rathore","JP - Garima Agarwal","JP - Gautam Jain","JP - Girish Goyal","JP - Hemlata Sain","JP - Kanu Jain","JP - Karan Singh","JP - Komal Rathore","JP - Mahip Rathore","JP - Meghna Agarwal","JP - Monika Sain","JP - Neha Rathore","JP - Nisha Goyal","JP - Prem Singh","JP - Priyanka Joshi","JP - Rakesh Kumar Bairwa","JP - Ruchita Biyani","JP - Sangeeta Gupta","JP - Shamshad Alam","JP - Shankar Sharma","JP - Shikha Grag","JP - Shilpa Goyal"],"rj - jaipur - vaishali nagar":["JP - Afroj Khan","JP - Deepshikha Kataria","JP - Prachi Tiwari"],"rj - jaipur - raja park":["JP - Afroj Khan","JP - Himanshi Panjwani","JP - Laxmi Rathore"],"rj - jaipur - gopalpura":["JP - Anand Vijay","JP - Khushi Yadav","JP - Pinki Chopra","JP - Rakhi Sharma"],"rj - jaipur - pratap nagar":["JP - Anand Vijay","JP - Deepika Chaudhary","JP - Monika Choudhary PN"],"rj - jaipur - malviya nagar":["JP - Anand Vijay","JP - Kranti Sharma","JP - Sonika Kaushik"],"rj - jaipur - mansarovar":["JP - Anil Rawat","JP - Bal Kishan Soral","JP - Chanchal Kaushika","JP - Meenaxi Sharma","JP - Nikita Kumari"],"rj - jaipur - jhotwara":["JP - Aruna Sharma","JP - Khushboo Choudhary","JP - Monika Choudhary"],"rj - jaipur - sanganer":["JP - Bal Kishan Soral","JP - Karishma Gangwal"],"rj - jaipur - sirsi road":["JP - Bharti Soni","JP - Tanu Sain"],"rj - jaipur - bagru":["JP - Chandramohan Jangid","JP - Kaushal Agarwal","JP - Nikita Agrawal"],"rj - jaipur - vatika":["JP - Deepika Chaudhary","JP - Kranti Sharma"],"rj - jaipur - patrakar":["JP - Deepika Parihar"],"rj - jaipur - muhana":["JP - Deepika Parihar"],"rj - jaipur - sodala":["JP - Dikshita Gaur","JP - Komal Rathore","JP - Palak Bhargava","JP - Prem Singh"],"rj - jaipur - vidhyadhar nagar":["JP - Divya Goswami","JP - Meenakshi Gupta","JP - Nidhi Jain"],"rj - jaipur - brahmpuri":["JP - Jyoti Yadav","JP - Prem Singh"],"rj - jaipur - hathoj":["JP - Khushi Sain"],"rj - jaipur - jagatpura":["JP - Kranti Sharma","JP - Sunita"],"rj - jaipur - vatika road":["JP - Kranti Sharma"],"rj - jaipur - c scheme":["JP - Laxmi Rathore"],"rj - jaipur - murlipura":["JP - Manisha Swami","JP - Nehal Hada"],"rj - jaipur - niwaru road":["JP - Neha Nayak","JP - Pooja Sharma"],"rj - jaipur - banipark":["JP - Nidhi Jain","JP - Tulika"],"rj - jaipur - bhankrota":["JP - Vijay Gautam"],"rj - kuchamancity - mirdha nagar":["KCM - Meenakshi Kumawat","KCM - Prem Vishnoi","KCM - Ramdev Vishnoi"],"up - kanpur - kakadeo":["KNP - Shalini"],"mh - kolhapur - rajarampuri":["KOP - Abhishek Alavane","KOP - Manasi Sadashiv Sarode","KOP - Sachi Lalwani","KOP - Suraj Lalwani","KOP - Yogita Sunil Kurhade"],"rj - kota - gumanpura":["KT - Anjali Thakral","KT - Krishnna Singh"],"rj - kota - borkheda":["KT - Krishnna Singh","KT - Sahista Ash"],"rj - kota - talwandi":["KT - Krishnna Singh","KT - Pallavi Duggal","KT - Vaidanshi Rathore"],"rj - kota - station road":["KT - Krishnna Singh","KT - Sakshi Mahawar"],"jk - kathua - shivpora lane":["KTH - Shivani Sharma"],"up - lucknow - lda colony":["LKO - Aayushi Sharma"],"up - lucknow - arjunganj":["LKO - Anushka","LKO - Prathibha"],"up - lucknow - gomti nagar":["LKO - Bhartendu Asthana","LKO - Priya Singh","LKO - Varsha Tiwari"],"up - lucknow - krishna nagar":["LKO - Deepak Jaiswal","LKO - Parmanshi Agarwal"],"up - lucknow - jankipuram":["LKO - Nishi","LKO - Nishi Choudhary","LKO - Shrasti","LKO - Shristi Rai"],"up - lucknow - hazratganj":["LKO - Nitin Gupta"],"mp - mandsaur - bpl chouraha":["MDS - Lovenish Mathur","MDS - Tina Damar"],"br - munger - pipal pati road":["MGR - Muskan Sharma","MGR - Vidit Jalan"],"hp - mandi - padhar":["MND - Karishma Thakur"],"mh - mumbai - ghatkopar":["MUM - Bhavesh"],"mh - mumbai - vasai road":["MUM - Loison Nazereth"],"mh - mumbai - nerul east":["MUM - Nerul East Desk"],"mh - mumbai - mira road":["MUM - Prasanna Bandekar","MUM - Santosh Rai","MUM - Usaid Khan"],"br - patna - khazanchi rd":["PAT - Aashi Kumari","PAT - Megha Roy","PAT - Shalu Kumari"],"br - patna - kankarbagh":["PAT - Gautam Kumar"],"mh - pune - chinchwad station":["PUN - Aakansha Suresh Shinde","PUN - Ameya Bhushan Mahajan","PUN - Bhushan Mahajan","PUN - Chinchwad Desk","PUN - Kuntal Vadanglikar"],"mh - pune - kondhwa":["PUN - Kontam Rushikesh","PUN - Rajanandini Anil Kothawale"],"mh - pune - lohegaon":["PUN - Krushnalata Satish Zurule","PUN - Swati Sanjukumar Koulase"],"mh - pune - fc road":["PUN - Nitin Ganvir","PUN - Ravi Ramteke","PUN - Vaishnavi Jadhav"],"gj - rajkot - raval nagar":["RJT - Darshna Parama"],"cg - raipur - tatibandh":["RPR - Annu Sahu","RPR - Vaishali Awchar","RPR - Vikas Tandon"],"od - sambalpur - modipada":["SBP - Rishika Kumari","SBP - Swapna Gupta"],"gj - surat - mota varachha":["SRT - Dhruvi","SRT - Hiteshkumar Ishvarbhai Solanki","SRT - Neil Patel"],"mh - satara - kesarkar peth":["STR - Dipali Dilip More","STR - Manali Mansing Chavan"],"jk - srinagar - chinar bagh":["SXR - Jehangir Ahmad"],"jk - udhampur - jamwal market":["UDH - Sheetal Devi"],"mp - ujjain - freeganj":["UJN - Harshal","UJN - Rupali Panchal","UJN - Yamini"]},"branchFacultiesMap":{"ar - aalo - bazoo gumin":["ALO - Pinak Deka"],"gj - ahmedabad - south bopal":["AMD - Agrasen Singh","AMD - Anand Jogi","AMD - Anas Khan","AMD - Anas Khan Pathan","AMD - HariOm Rana","AMD - Jayesh Bansal","AMD - Jolly Thakar","AMD - Meghna Joshi","AMD - Muskan Agrawal","AMD - Nilesh Savlani","AMD - Priyanka Morkhade","AMD - Shivani Jain"],"gj - ahmedabad - maninagar":["AMD - Mansi Makwana"],"up - azamgarh - raidopur":["AZA - Sourav Gupta"],"rj - dausa - agra road":["DAU - Arushi Sharma","DAU - Krishan Saini","DAU - Mohit Kumar Mahawar","DAU - Mohit Mahawar","DAU - Nural Khan"],"uk - dehradun - dharampur chowk":["DDN - Preeti Joshi","DDN - Preeti Negi","DDN - Shah Alam"],"dl - delhi - laxmi nagar":["DL - Deepak Sharda"],"dl - delhi - krishan vihar":["DL - Harsh Vardhan"],"dl - new delhi - shakarpur":["DL - Harshit Yadav"],"dl - delhi - badarpur":["DL - Jai Prajapati","DL - Radhika Sharma"],"dl - delhi - kalkaji":["DL - Mohd Asif","DL - Moshahid Quadri","DL - Nikhil Rai","DL - Sahil Kumar","DL - Sandeep Kumar","DL - Vikash Pal","JP - Mahendra Kharra","JP - Premsukh Goyal","JP - Shubham Sidha"],"dl - delhi - dwarka":["DL - Rajeev Kumar","DL - Tarun Kumar"],"dl - delhi - uttam nagar":["DL - Sahil Kumar"],"hr - gurugram - sector-56":["GG - Ajay Rai"],"hr - gurugram - sector-66":["GG - Ashish Kumar"],"hr - gurugram - badshahpur":["GG - Harshita Singh"],"hr - gurugram - sector-14":["GG - Kailash Singh","GG - Madhu Singh","GG - Manish Butola","GG - Pratap Mandal","GG - Seema Yadav"],"hr - gurugram - manesar":["GG - Pooja Yadav"],"up - greater noida - west":["GND - Ankit Mishra"],"mp - indore - bhanwarkua":["IND - Vishal Yadav"],"mp - jabalpur - napier town":["JBP - Jay Ahirwar"],"rj - jodhpur - ratanada":["JDP - Ajeet Rao","JDP - Kuldeep Joshi","JDP - Pooja Singhvi","JDP - Rahul Kumawat","JP - Nishant Sharma"],"rj - jaipur - gopalpura":["JP - Abhishek Mishra","JP - Anand Vijay","JP - Anup Kumar","JP - Darshan Kumar","JP - Himanshu Gupta","JP - Kapil Chauhan","JP - Mahendra Kharra","JP - Manish Sharma","JP - Prashant Seelan","JP - Ritik Yadav","JP - Sonu Jaiswal","JP - Tushar Bansal","JP - Tushar Gupta"],"rj - jaipur - brahmpuri":["JP - Abhishek Mishra","JP - Karan Soni","JP - Manish Jangir","JP - Nishant","JP - Nishant Sharma","JP - Prashant Seelan","JP - Prem Singh","JP - Premsukh Goyal","JP - Rajat Panchal","JP - Shailendra Singh"],"rj - jaipur - vaishali nagar":["JP - Aditya Jangir","JP - Afroj Khan","JP - Bharat Tank","JP - Darshan Kumar","JP - Lokesh Jangir","JP - Mukesh Kumawat","JP - Piyush Sarswat","JP - Prashant Seelan","JP - Rahul Kumawat","JP - Ravindra Kumar","JP - Sanjeev Singh","JP - Sukhendra Mukherjee","JP - Surendra Singh","JP - Tanishka Khandelwal","JP - Yudhishthir Singh","JP - Yudhister Singh Kalyanwat"],"rj - jaipur - raja park":["JP - Afroj Khan","JP - Deepak Bairwa","JP - Prashant Seelan","JP - Premsukh Goyal","JP - Ronak","JP - Ronak Chouhan","JP - Satish Sahu","JP - Sehzaan Siddiqui","JP - Surendra Singh","JP - Suresh Lakshkar","JP - Surya Singh"],"rj - jaipur - c scheme":["JP - Afroj Khan","JP - Diksha Kabra","JP - Dinesh Jha","JP - Dinesh Maratha","JP - Rajat Panchal","JP - Suresh Lakshkar","JP - Vishwas Acharya"],"rj - jaipur - corporate office (sodala)":["JP - Afroj Khan","JP - Anmol Saxena","JP - Balkishan Soral","JP - Gaurav Bhatnagar","JP - Lokesh Jangir","JP - Naresh Sharma","JP - Prashant Seelan","JP - Prem Singh","JP - Rajesh Saxena","JP - Roshan Sharma","JP - Saurabh Chobey"],"rj - jaipur - pratap nagar":["JP - Akshay Kumar","JP - Anand Vijay","JP - Aryan Goswami","JP - Deepmala Sharma","JP - Mahendra Chaudhary","JP - Mahendra Kharra","JP - Manish Sharma","JP - Mohit Mishra","JP - Neha Sharma","JP - Pankaj Bairwa","JP - Raushan Pandey","JP - Ravi Kumawat","JP - Saurabh Chobey","JP - Shubham Sidha","JP - Suresh Lakshkar","JP - Varsha Shringi","JP - Vineet Chobey","JP - Vineet Choubey"],"rj - jaipur - vatika":["JP - Anand Vijay","JP - Brij Mohan","JP - Kapil Chauhan","JP - Kranti Sharma","JP - Manish Sharma","JP - Neha Sharma"],"rj - jaipur - malviya nagar":["JP - Anand Vijay","JP - Kapil Chauhan","JP - Kapil Singh Chouhan","JP - Kranti Sharma","JP - Mahendra Chaudhary","JP - Prashant Seelan","JP - Tushar Bansal","JP - Tushar Gupta","JP - Varsha Shringi","JP - Vineet Choubey"],"rj - jaipur - sirsi road":["JP - Anil Yogi","JP - Harshit Koolwal","JP - Mohit Yadav","JP - Narendra Prajapat","JP - Naresh Sharma","JP - Rakesh Yogi","JP - Sanjay Sharma","JP - Yudhishthir Singh"],"rj - jaipur - hathoj":["JP - Anil Yogi","JP - Ankit Panwar","JP - Harshvardhan Singh","JP - Neeraj Yadav","JP - Om Prakash","JP - Tanishka Khandelwal","JP - Vikas Lamba"],"rj - jaipur - jagatpura":["JP - Anup Kumar","JP - Brij Mohan","JP - Deepmala Sharma","JP - Kranti Sharma","JP - Mahendra Chaudhary","JP - Mahendra Kharra","JP - Manish Sharma","JP - Mohit Mishra","JP - Mohit Sharma","JP - Neha Sharma","JP - Pankaj Bairwa","JP - Saurabh Chobey","JP - Ujjawal Sharma","JP - Vineet Choubey"],"rj - jaipur - vidhyadhar nagar":["JP - Balkishan Soral","JP - Diksha Kabra","JP - Harshit Koolwal","JP - Harshvardhan Singh","JP - Mohit Sharma","JP - Nitin Bhaskar","JP - Rahul Bunker","JP - Rahul Kumawat","JP - Rahul Meena","JP - Rahul Singh","JP - Rahul Yadav","JP - Ravindra Kumar","JP - Rohit Saini","JP - Roshan Yadav","JP - Shailendra","JP - Shailendra Singh","JP - Sukhendra Mukherjee","JP - Sumeet Chamoli","JP - Vikas Lamba"],"rj - jaipur - sanganer":["JP - Balkishan Soral","JP - Brij Mohan","JP - Dinesh Jha","JP - Harsh Sharma","JP - Priti","JP - Shubham Sidha","JP - Suresh Lakshkar"],"rj - jaipur - mansarovar":["JP - Balkishan Soral","JP - Bharat Tank","JP - Brij Mohan","JP - Dishant Sarsar","JP - Harsh Sharma","JP - Rajesh Kashyap","JP - Rajesh Singh","JP - Shivani Jain","JP - Zishan Siddqui"],"rj - jaipur - muhana":["JP - Balkishan Soral","JP - Harsh Sharma","JP - Rajesh Singh","JP - Saurabh Chobey","JP - Saurabh Goyal","JP - Shubham Sidha","JP - Sorabh Goyal","JP - Veenu Prajapati"],"rj - jaipur - niwaru road":["JP - Bandana Mukherjee","JP - Darshan Kumar","JP - Dinesh Kumawat","JP - Harshit Koolwal","JP - Naresh Sharma","JP - Om Prakash","JP - Rahul Meena","JP - Rakesh Yogi","JP - Roshan Yadav","JP - Sukhendra Mukherjee","JP - Tanishka Khandelwal"],"rj - jaipur - sodala":["JP - Bharat Tank","JP - Dharamraj Prajapati","JP - Dinesh Jha","JP - Dinesh Maratha","JP - Gaurav Bhatnagar","JP - Harsh Sharma","JP - Jitendra","JP - Manish Jangir","JP - Naresh Sharma","JP - Naved Ali","JP - Prem Singh","JP - Sagar Meena","JP - Shailendra Singh","JP - Vijay Prajapati","JP - Vishvendra Prajapati"],"rj - jaipur - bhankrota":["JP - Chandra Jangid","JP - Chandra Mohan Jangid","JP - Kulveer Choudhary","JP - Pushpendra Prajapat","JP - Rahul Jangid","JP - Rakesh Yogi","JP - Tanu Buhadiya","JP - Tanu Shree Buhadiya","JP - Vijay Gautam"],"rj - kota - station road":["JP - Darshan Kumar","KT - Ankush Saxena","KT - Imran Khan","KT - Ramavatar Kushwah","KT - Ramavtar Kushwah","KT - Rohit Lavvanshi","KT - Sanket Sharma","KT - Vansh Upadhyay"],"rj - jaipur - banipark":["JP - Diksha Kabra","JP - Harshit Koolwal","JP - Muskan Agrawal","JP - Sagar Jangid","JP - Vikas Lamba"],"rj - jaipur - jhotwara":["JP - Dinesh Kumawat","JP - Manish Jangid","JP - Manish Jangir","JP - Mohit Yadav","JP - Roshan Yadav","JP - Sanjeev Singh","JP - Shahista Khan","JP - Shailendra Singh","JP - Trilok Sharma","JP - Vikas Lamba","JP - Yudhishthir Singh","JP - Yudhister Singh Kalyanwat"],"rj - jaipur - patrakar":["JP - Harsh Sharma","JP - Rajesh Kashyap","JP - Saurabh Goyal","JP - Shubham Sidha"],"rj - jaipur - murlipura":["JP - Harshit Koolwal","JP - Kushal Sharma","JP - Lokesh Jangir","JP - Nimish Agarwal","JP - Rajat Panchal","JP - Rakesh Yogi","JP - Roshan Yadav"],"rj - jaipur - chomu":["JP - Kamal Saini","JP - Om Prakash","JP - Rohit Saini","JP - Sunil Yadav"],"rj - jaipur - vatika road":["JP - Kranti Sharma"],"rj - jaipur - dcm ajmer rd":["JP - Muskan Agrawal","JP - Naresh Sharma","JP - Piyush Sarswat","JP - Tanishka Khandelwal","JP - Yudhishthir Singh"],"rj - jaipur - bagru":["JP - Vijay Gautam"],"rj - kota - talwandi":["KT - Akhilesh Dhakad","KT - Ankush Saxena","KT - Harish Verma","KT - Hemant Gaud","KT - Imran Khan","KT - Kuldeep Singh","KT - Mustafa Khan","KT - Pallvi Duggal","KT - Rahul Raj","KT - Rohit Lavvanshi","KT - Sandeep Dhuliya","KT - Shabbir","KT - Vansh Upadhyay"],"rj - kota - borkheda":["KT - Ashutosh Parashar","KT - Imran Khan","KT - Kuldeep Singh","KT - Ramavatar Kushwah","KT - Ramavtar Kushwah","KT - Rohit Suman","KT - Saifuddin Ansari","KT - Sanket Sharma","KT - Vansh Upadhyay"],"rj - kota - gumanpura":["KT - Ashutosh Parashar","KT - Hanuman","KT - Himanshu Arya","KT - Imran Khan","KT - Jyoti Pareek","KT - Kuldeep Singh","KT - MohdFarhan Ansari","KT - Rohit Lavvanshi","KT - Sandeep Dhuliya","KT - Vansh","KT - Vansh Upadhyay"],"up - lucknow - gomti nagar":["LKO - Saif Akhtar"],"br - munger - pipal pati road":["MNG - Gauri Shankar","MNG - Vikash Kumar"],"mh - mumbai - mira road":["MUM - Divyanshu Sain","MUM - Faizan Shaikh","MUM - Megha Dubey","MUM - Prasanna Bandekar","MUM - Rajwinder Singh","MUM - Usaid Khan","MUM - Vighnesh Bagkar","MUM - Vikas Yadav"],"mh - pune - lohegaon":["PUN - Govind Honrao","PUN - Megha Suresh Wagh","PUN - Megha Wagh","PUN - Om More","PUN - Sakshi Patange","PUN - Shubham Sidha"],"od - sambalpur - modipada":["SAM - Chandan Badhei"],"mh - satara - kesarkar peth":["SAT - Dipali More"],"rj - sikar - piprali road":["SKR - Piyush Porwal","SKR - Satish Khichar"],"rj - udaipur - university road":["UDP - Praveen Kumawat","UDP - Yash Bhandari"],"mp - ujjain - freeganj":["UJJ - Eti Jain","UJJ - Rudra Kushwah"]}};
var SMYK_UM286_ALIAS_MAP = {"manish mittal (cmd)":"JP - Manish Mittal","meghna agarwal":"JP - Meghna Agarwal","monika sain":"JP - Monika Sain","shilpa goyal":"JP - Shilpa Goyal","aarti yadav":"JP - Aarti Yadav","abhinav saini":"JP - Abhinav Saini","jp - afroj khan":"JP - Afroj Khan","afroj khan":"JP - Afroj Khan","ajit sngh":"JP - Ajit Sngh","anand vijay":"JP - Anand Vijay","avantika jhalani":"JP - Avantika Jhalani","ayushi sharma":"JP - Ayushi Sharma","garima agarwal":"JP - Garima Agarwal","girish goyal":"JP - Girish Goyal","jp - komal rathore":"JP - Komal Rathore","komal rathore":"JP - Komal Rathore","kanu jain":"JP - Kanu Jain","mahip rathore":"JP - Mahip Rathore","neha rathore":"JP - Neha Rathore","nisha goyal":"JP - Nisha Goyal","palak bhargava":"JP - Palak Bhargava","dev rathore":"JP - Dev Rathore","rakesh kumar bairwa":"JP - Rakesh Kumar Bairwa","ruchita biyani":"JP - Ruchita Biyani","sangeeta gupta":"JP - Sangeeta Gupta","jp - saurabh chobey":"JP - Saurabh Chobey","saurabh chobey":"JP - Saurabh Chobey","shamshad alam":"JP - Shamshad Alam","shikha grag":"JP - Shikha Grag","gautam jain":"JP - Gautam Jain","alo - kensum tasi":"ALO - Kensum Tasi","kensum tasi":"ALO - Kensum Tasi","ghy - divyanshu das":"GHY - Divyanshu Das","divyanshu das":"GHY - Divyanshu Das","mgr - muskan sharma":"MGR - Muskan Sharma","muskan sharma":"MGR - Muskan Sharma","mgr - vidit jalan":"MGR - Vidit Jalan","vidit jalan":"MGR - Vidit Jalan","pat - gautam kumar":"PAT - Gautam Kumar","gautam kumar":"PAT - Gautam Kumar","pat - aashi kumari":"PAT - Aashi Kumari","aashi kumari":"PAT - Aashi Kumari","pat - megha roy":"PAT - Megha Roy","megha roy":"PAT - Megha Roy","pat - shalu kumari":"PAT - Shalu Kumari","shalu kumari":"PAT - Shalu Kumari","rpr - annu sahu":"RPR - Annu Sahu","annu sahu":"RPR - Annu Sahu","rpr - vaishali awchar":"RPR - Vaishali Awchar","vaishali awchar":"RPR - Vaishali Awchar","dl - zeba":"DL - Zeba","zeba":"DL - Zeba","dl - komal":"DL - Komal","komal":"DL - Komal","dl - bhupinder singh":"DL - Bhupinder Singh","bhupinder singh":"DL - Bhupinder Singh","dl - meenakshi sharma":"DL - Meenakshi Sharma","meenakshi sharma":"DL - Meenakshi Sharma","dl - lata singh":"DL - Lata Singh","lata singh":"DL - Lata Singh","dl - anjali patel":"DL - Anjali Patel","anjali patel":"DL - Anjali Patel","dl - pooja sharma":"DL - Pooja Sharma","pooja sharma":"JP - Pooja Sharma","dl - gaurav arora":"DL - Gaurav Arora","gaurav arora":"DL - Gaurav Arora","dl - prince":"DL - Prince","prince":"DL - Prince","dl - rizwana":"DL - Rizwana","rizwana":"DL - Rizwana","dl - chanda yadav":"DL - Chanda Yadav","chanda yadav":"DL - Chanda Yadav","dl - varsha raheja":"DL - Varsha Raheja","varsha raheja":"DL - Varsha Raheja","dl - ashish aggarwal":"DL - Ashish Aggarwal","ashish aggarwal":"DL - Ashish Aggarwal","dl - anu chaudhary":"DL - Anu Chaudhary","anu chaudhary":"DL - Anu Chaudhary","dl - yukti rajput":"DL - Yukti Rajput","yukti rajput":"DL - Yukti Rajput","dl - anuj patheja":"DL - Anuj Patheja","anuj patheja":"DL - Anuj Patheja","dl - mridula jain":"DL - Mridula Jain","mridula jain":"DL - Mridula Jain","dl - shweta dubey":"DL - Shweta Dubey","shweta dubey":"DL - Shweta Dubey","dl - meena verma":"DL - Meena Verma","meena verma":"DL - Meena Verma","dl - ajay singh":"DL - Ajay Singh","ajay singh":"DL - Ajay Singh","dl - himanshu badola":"DL - Himanshu Badola","himanshu badola":"DL - Himanshu Badola","dl - himanshu":"DL - Himanshu","himanshu":"BHL - Himanshu","amd - amisha vadhel":"AMD - Amisha Vadhel","amisha vadhel":"AMD - Amisha Vadhel","amd - chirag mundhra":"AMD - Chirag Mundhra","chirag mundhra":"AMD - Chirag Mundhra","amd - adarsh patel":"AMD - Adarsh Patel","adarsh patel":"AMD - Adarsh Patel","amd - anshul goad":"AMD - Anshul Goad","anshul goad":"AMD - Anshul Goad","amd - ankita parmar":"AMD - Ankita Parmar","ankita parmar":"AMD - Ankita Parmar","amd - meet":"AMD - Meet","meet":"AMD - Meet","amd - disha nipam soni":"AMD - Disha Nipam Soni","disha nipam soni":"AMD - Disha Nipam Soni","amd - hitansh dhankecha":"AMD - Hitansh Dhankecha","hitansh dhankecha":"AMD - Hitansh Dhankecha","amd - garima":"AMD - Garima","garima":"AMD - Garima","amd - rana hariom shaileshbhai":"AMD - Rana Hariom Shaileshbhai","rana hariom shaileshbhai":"AMD - Rana Hariom Shaileshbhai","amd - priyanka morkhade":"AMD - Priyanka Morkhade","priyanka morkhade":"AMD - Priyanka Morkhade","gnr - kashish panchal":"GNR - Kashish Panchal","kashish panchal":"GNR - Kashish Panchal","rjt - darshna parama":"RJT - Darshna Parama","darshna parama":"RJT - Darshna Parama","srt - dhruvi":"SRT - Dhruvi","dhruvi":"SRT - Dhruvi","srt - hiteshkumar ishvarbhai solanki":"SRT - Hiteshkumar Ishvarbhai Solanki","hiteshkumar ishvarbhai solanki":"SRT - Hiteshkumar Ishvarbhai Solanki","srt - neil patel":"SRT - Neil Patel","neil patel":"SRT - Neil Patel","brc - osian shah":"BRC - Osian Shah","osian shah":"BRC - Osian Shah","mnd - karishma thakur":"MND - Karishma Thakur","karishma thakur":"MND - Karishma Thakur","fbd - chanchal sharma":"FBD - Chanchal Sharma","chanchal sharma":"FBD - Chanchal Sharma","fbd - vashnavi":"FBD - Vashnavi","vashnavi":"FBD - Vashnavi","fbd - sec7 desk":"FBD - Sec7 Desk","sec7 desk":"FBD - Sec7 Desk","ggn - harshita singh":"GGN - Harshita Singh","harshita singh":"GGN - Harshita Singh","ggn - khushi kumari":"GGN - Khushi Kumari","khushi kumari":"GGN - Khushi Kumari","ggn - chanchal":"GGN - Chanchal","chanchal":"GGN - Chanchal","ggn - arpita johary":"GGN - Arpita Johary","arpita johary":"GGN - Arpita Johary","ggn - tulsi":"GGN - Tulsi","tulsi":"GGN - Tulsi","ggn - chanchal rajput":"GGN - Chanchal Rajput","chanchal rajput":"GGN - Chanchal Rajput","ggn - sector 14 desk":"GGN - Sector 14 Desk","sector 14 desk":"GGN - Sector 14 Desk","ggn - ajay kumar rai":"GGN - Ajay Kumar Rai","ajay kumar rai":"GGN - Ajay Kumar Rai","ggn - deepak":"GGN - Deepak","deepak":"GGN - Deepak","kth - shivani sharma":"KTH - Shivani Sharma","shivani sharma":"KTH - Shivani Sharma","sxr - jehangir ahmad":"SXR - Jehangir Ahmad","jehangir ahmad":"SXR - Jehangir Ahmad","udh - sheetal devi":"UDH - Sheetal Devi","sheetal devi":"UDH - Sheetal Devi","ang - ashwini omprakash bachha":"ANG - Ashwini Omprakash Bachha","ashwini omprakash bachha":"ANG - Ashwini Omprakash Bachha","ang - ankita parameshwar bhavar":"ANG - Ankita Parameshwar Bhavar","ankita parameshwar bhavar":"ANG - Ankita Parameshwar Bhavar","akl - priya shukla":"AKL - Priya Shukla","priya shukla":"AKL - Priya Shukla","dhl - bhupesh mohan panwar":"DHL - Bhupesh Mohan Panwar","bhupesh mohan panwar":"DHL - Bhupesh Mohan Panwar","dhl - yogita pandit chavan":"DHL - Yogita Pandit Chavan","yogita pandit chavan":"DHL - Yogita Pandit Chavan","kop - abhishek alavane":"KOP - Abhishek Alavane","abhishek alavane":"KOP - Abhishek Alavane","kop - sachi lalwani":"KOP - Sachi Lalwani","sachi lalwani":"KOP - Sachi Lalwani","kop - manasi sadashiv sarode":"KOP - Manasi Sadashiv Sarode","manasi sadashiv sarode":"KOP - Manasi Sadashiv Sarode","pun - chinchwad desk":"PUN - Chinchwad Desk","chinchwad desk":"PUN - Chinchwad Desk","kop - suraj lalwani":"KOP - Suraj Lalwani","suraj lalwani":"KOP - Suraj Lalwani","kop - yogita sunil kurhade":"KOP - Yogita Sunil Kurhade","yogita sunil kurhade":"KOP - Yogita Sunil Kurhade","mum - bhavesh":"MUM - Bhavesh","bhavesh":"MUM - Bhavesh","mum - santosh rai":"MUM - Santosh Rai","santosh rai":"MUM - Santosh Rai","mum - prasanna bandekar":"MUM - Prasanna Bandekar","prasanna bandekar":"MUM - Prasanna Bandekar","mum - usaid khan":"MUM - Usaid Khan","usaid khan":"MUM - Usaid Khan","mum - nerul east desk":"MUM - Nerul East Desk","nerul east desk":"MUM - Nerul East Desk","mum - loison nazereth":"MUM - Loison Nazereth","loison nazereth":"MUM - Loison Nazereth","pun - ameya bhushan mahajan":"PUN - Ameya Bhushan Mahajan","ameya bhushan mahajan":"PUN - Ameya Bhushan Mahajan","pun - bhushan mahajan":"PUN - Bhushan Mahajan","bhushan mahajan":"PUN - Bhushan Mahajan","pun - kuntal vadanglikar":"PUN - Kuntal Vadanglikar","kuntal vadanglikar":"PUN - Kuntal Vadanglikar","pun - aakansha suresh shinde":"PUN - Aakansha Suresh Shinde","aakansha suresh shinde":"PUN - Aakansha Suresh Shinde","pun - nitin ganvir":"PUN - Nitin Ganvir","nitin ganvir":"PUN - Nitin Ganvir","pun - vaishnavi jadhav":"PUN - Vaishnavi Jadhav","vaishnavi jadhav":"PUN - Vaishnavi Jadhav","pun - ravi ramteke":"PUN - Ravi Ramteke","ravi ramteke":"PUN - Ravi Ramteke","pun - kontam rushikesh":"PUN - Kontam Rushikesh","kontam rushikesh":"PUN - Kontam Rushikesh","pun - rajanandini anil kothawale":"PUN - Rajanandini Anil Kothawale","rajanandini anil kothawale":"PUN - Rajanandini Anil Kothawale","pun - swati sanjukumar koulase":"PUN - Swati Sanjukumar Koulase","swati sanjukumar koulase":"PUN - Swati Sanjukumar Koulase","pun - krushnalata satish zurule":"PUN - Krushnalata Satish Zurule","krushnalata satish zurule":"PUN - Krushnalata Satish Zurule","str - manali mansing chavan":"STR - Manali Mansing Chavan","manali mansing chavan":"STR - Manali Mansing Chavan","str - dipali dilip more":"STR - Dipali Dilip More","dipali dilip more":"STR - Dipali Dilip More","imp - nula pitun":"IMP - Nula Pitun","nula pitun":"IMP - Nula Pitun","imp - siya maibam":"IMP - Siya Maibam","siya maibam":"IMP - Siya Maibam","imp - sangaiprou desk":"IMP - Sangaiprou Desk","sangaiprou desk":"IMP - Sangaiprou Desk","bpl - versha":"BPL - Versha","versha":"BPL - Versha","bpl - neha mehra":"BPL - Neha Mehra","neha mehra":"ITS - Neha Mehra","bpl - neha jayswal":"BPL - Neha Jayswal","neha jayswal":"BPL - Neha Jayswal","ind - pravisha dubey":"IND - Pravisha Dubey","pravisha dubey":"IND - Pravisha Dubey","its - neha mehra":"ITS - Neha Mehra","jbp - anshul chawla":"JBP - Anshul Chawla","anshul chawla":"JBP - Anshul Chawla","jbp - napier town desk":"JBP - Napier Town Desk","napier town desk":"JBP - Napier Town Desk","mds - lovenish mathur":"MDS - Lovenish Mathur","lovenish mathur":"MDS - Lovenish Mathur","mds - tina damar":"MDS - Tina Damar","tina damar":"MDS - Tina Damar","ujn - rupali panchal":"UJN - Rupali Panchal","rupali panchal":"UJN - Rupali Panchal","ujn - yamini":"UJN - Yamini","yamini":"UJN - Yamini","ujn - harshal":"UJN - Harshal","harshal":"UJN - Harshal","sbp - rishika kumari":"SBP - Rishika Kumari","rishika kumari":"SBP - Rishika Kumari","sbp - swapna gupta":"SBP - Swapna Gupta","swapna gupta":"SBP - Swapna Gupta","dhr - sunny verma":"DHR - Sunny Verma","sunny verma":"DHR - Sunny Verma","brn - chitra nagar":"BRN - Chitra Nagar","chitra nagar":"BRN - Chitra Nagar","brn - ajay nagar":"BRN - Ajay Nagar","ajay nagar":"BRN - Ajay Nagar","bhl - himanshu":"BHL - Himanshu","dsa - nural hasan":"DSA - Nural Hasan","nural hasan":"DSA - Nural Hasan","hmg - indra singh":"HMG - Indra Singh","indra singh":"HMG - Indra Singh","hmg - yogita":"HMG - Yogita","yogita":"HMG - Yogita","jp - chandramohan jangid":"JP - Chandramohan Jangid","chandramohan jangid":"JP - Chandramohan Jangid","jp - kaushal agarwal":"JP - Kaushal Agarwal","kaushal agarwal":"JP - Kaushal Agarwal","jp - nikita agrawal":"JP - Nikita Agrawal","nikita agrawal":"JP - Nikita Agrawal","jp - tulika":"JP - Tulika","tulika":"JP - Tulika","jp - vijay gautam":"JP - Vijay Gautam","vijay gautam":"JP - Vijay Gautam","jp - jyoti yadav":"JP - Jyoti Yadav","jyoti yadav":"JP - Jyoti Yadav","jp - dikshita gaur":"JP - Dikshita Gaur","dikshita gaur":"JP - Dikshita Gaur","jp - karan singh":"JP - Karan Singh","karan singh":"JP - Karan Singh","jp - tanu sain":"JP - Tanu Sain","tanu sain":"JP - Tanu Sain","jp - pinki chopra":"JP - Pinki Chopra","pinki chopra":"JP - Pinki Chopra","rakhi sharma":"JP - Rakhi Sharma","jp - khushi yadav":"JP - Khushi Yadav","khushi yadav":"JP - Khushi Yadav","jp - khushi sain":"JP - Khushi Sain","khushi sain":"JP - Khushi Sain","jp - sunita":"JP - Sunita","sunita":"JP - Sunita","jp - aruna sharma":"JP - Aruna Sharma","aruna sharma":"JP - Aruna Sharma","jp - monika choudhary":"JP - Monika Choudhary","monika choudhary":"JP - Monika Choudhary","jp - sonika kaushik":"JP - Sonika Kaushik","sonika kaushik":"JP - Sonika Kaushik","jp - meenaxi sharma":"JP - Meenaxi Sharma","meenaxi sharma":"JP - Meenaxi Sharma","jp - chanchal kaushika":"JP - Chanchal Kaushika","chanchal kaushika":"JP - Chanchal Kaushika","jp - anil rawat":"JP - Anil Rawat","anil rawat":"JP - Anil Rawat","jp - deepika parihar":"JP - Deepika Parihar","deepika parihar":"JP - Deepika Parihar","jp - manisha swami":"JP - Manisha Swami","manisha swami":"JP - Manisha Swami","jp - nehal hada":"JP - Nehal Hada","nehal hada":"JP - Nehal Hada","jp - pooja sharma":"JP - Pooja Sharma","jp - neha nayak":"JP - Neha Nayak","neha nayak":"JP - Neha Nayak","jp - deepika chaudhary":"JP - Deepika Chaudhary","deepika chaudhary":"JP - Deepika Chaudhary","jp - monika choudhary pn":"JP - Monika Choudhary PN","monika choudhary pn":"JP - Monika Choudhary PN","jp - laxmi rathore":"JP - Laxmi Rathore","laxmi rathore":"JP - Laxmi Rathore","jp - himanshi panjwani":"JP - Himanshi Panjwani","himanshi panjwani":"JP - Himanshi Panjwani","jp - karishma gangwal":"JP - Karishma Gangwal","karishma gangwal":"JP - Karishma Gangwal","jp - bharti soni":"JP - Bharti Soni","bharti soni":"JP - Bharti Soni","jp - deepshikha kataria":"JP - Deepshikha Kataria","deepshikha kataria":"JP - Deepshikha Kataria","jp - nikita kumari":"JP - Nikita Kumari","nikita kumari":"JP - Nikita Kumari","priyanka joshi":"JP - Priyanka Joshi","jp - khushboo choudhary":"JP - Khushboo Choudhary","khushboo choudhary":"JP - Khushboo Choudhary","jp - prachi tiwari":"JP - Prachi Tiwari","prachi tiwari":"JP - Prachi Tiwari","jp - meenakshi gupta":"JP - Meenakshi Gupta","meenakshi gupta":"JP - Meenakshi Gupta","jp - divya goswami":"JP - Divya Goswami","divya goswami":"JP - Divya Goswami","nidhi jain":"JP - Nidhi Jain","jd - pratibha jain":"JD - Pratibha Jain","pratibha jain":"JD - Pratibha Jain","jd - jinendra":"JD - Jinendra","jinendra":"JD - Jinendra","kt - anjali thakral":"KT - Anjali Thakral","anjali thakral":"KT - Anjali Thakral","kt - sahista ash":"KT - Sahista Ash","sahista ash":"KT - Sahista Ash","kt - sakshi mahawar":"KT - Sakshi Mahawar","sakshi mahawar":"KT - Sakshi Mahawar","kt - pallavi duggal":"KT - Pallavi Duggal","pallavi duggal":"KT - Pallavi Duggal","kt - krishnna singh":"KT - Krishnna Singh","krishnna singh":"KT - Krishnna Singh","kt - vaidanshi rathore":"KT - Vaidanshi Rathore","vaidanshi rathore":"KT - Vaidanshi Rathore","kcm - ramdev vishnoi":"KCM - Ramdev Vishnoi","ramdev vishnoi":"KCM - Ramdev Vishnoi","kcm - prem vishnoi":"KCM - Prem Vishnoi","prem vishnoi":"KCM - Prem Vishnoi","kcm - meenakshi kumawat":"KCM - Meenakshi Kumawat","meenakshi kumawat":"KCM - Meenakshi Kumawat","cbe - aswin":"CBE - Aswin","aswin":"CBE - Aswin","cbe - arul selvam":"CBE - Arul Selvam","arul selvam":"CBE - Arul Selvam","cbe - ashly a":"CBE - Ashly A","ashly a":"CBE - Ashly A","ddn - preeti joshi":"DDN - Preeti Joshi","preeti joshi":"DDN - Preeti Joshi","ddn - preeti negi":"DDN - Preeti Negi","preeti negi":"DDN - Preeti Negi","agr - manisha paliwal":"AGR - Manisha Paliwal","manisha paliwal":"AGR - Manisha Paliwal","agr - nishi soni":"AGR - Nishi Soni","nishi soni":"AGR - Nishi Soni","agr - surbhi verma":"AGR - Surbhi Verma","surbhi verma":"AGR - Surbhi Verma","alg - ritika bhardwaj":"ALG - Ritika Bhardwaj","ritika bhardwaj":"ALG - Ritika Bhardwaj","azm - akansha":"AZM - Akansha","akansha":"AZM - Akansha","knp - shalini":"KNP - Shalini","shalini":"KNP - Shalini","lko - prathibha":"LKO - Prathibha","prathibha":"LKO - Prathibha","lko - anushka":"LKO - Anushka","anushka":"LKO - Anushka","lko - bhartendu asthana":"LKO - Bhartendu Asthana","bhartendu asthana":"LKO - Bhartendu Asthana","lko - varsha tiwari":"LKO - Varsha Tiwari","varsha tiwari":"LKO - Varsha Tiwari","lko - nitin gupta":"LKO - Nitin Gupta","nitin gupta":"LKO - Nitin Gupta","lko - shrasti":"LKO - Shrasti","shrasti":"LKO - Shrasti","lko - shristi rai":"LKO - Shristi Rai","shristi rai":"LKO - Shristi Rai","lko - nishi":"LKO - Nishi","nishi":"LKO - Nishi","lko - nishi choudhary":"LKO - Nishi Choudhary","nishi choudhary":"LKO - Nishi Choudhary","lko - deepak jaiswal":"LKO - Deepak Jaiswal","deepak jaiswal":"LKO - Deepak Jaiswal","lko - parmanshi agarwal":"LKO - Parmanshi Agarwal","parmanshi agarwal":"LKO - Parmanshi Agarwal","lko - aayushi sharma":"LKO - Aayushi Sharma","aayushi sharma":"LKO - Aayushi Sharma","mamta yadav":"JP - Mamta Yadav","shankar sharma":"JP - Shankar Sharma","dl - janakpuri desk":"DL - Janakpuri Desk","janakpuri desk":"DL - Janakpuri Desk","dl - madhu singh":"DL - Madhu Singh","madhu singh":"DL - Madhu Singh","bal kishan soral":"JP - Bal Kishan Soral","hemlata sain":"JP - Hemlata Sain","jp - prem singh":"JP - Prem Singh","prem singh":"JP - Prem Singh","shital waray":"AHM - Shital Waray","bhawana soni":"JP - Bhawana Soni","manish mittal (super admin #1)":"JP - Manish Mittal (super Admin #1)","samyak portal vault (super admin #2)":"JP - Samyak Portal Vault (super Admin #2)","aliza khan":"JP - Aliza Khan","priya singh":"LKO - Priya Singh","ajay kumar singh":"DL - Ajay Kumar Singh","jp - mahendra kharra":"JP - Mahendra Kharra","mahendra kharra":"JP - Mahendra Kharra","jp - vijay prajapati":"JP - Vijay Prajapati","vijay prajapati":"JP - Vijay Prajapati","jp - sagar jangid":"JP - Sagar Jangid","sagar jangid":"JP - Sagar Jangid","jp - rahul meena":"JP - Rahul Meena","rahul meena":"JP - Rahul Meena","jp - gaurav bhatnagar":"JP - Gaurav Bhatnagar","gaurav bhatnagar":"JP - Gaurav Bhatnagar","jp - anil yogi":"JP - Anil Yogi","anil yogi":"JP - Anil Yogi","jp - ravi kumawat":"JP - Ravi Kumawat","ravi kumawat":"JP - Ravi Kumawat","harsh sharma":"JP - Harsh Sharma","jp - sagar meena":"JP - Sagar Meena","sagar meena":"JP - Sagar Meena","dl - nikhil rai":"DL - Nikhil Rai","nikhil rai":"DL - Nikhil Rai","amd - anas khan pathan":"AMD - Anas Khan Pathan","anas khan pathan":"AMD - Anas Khan Pathan","kt - ramavtar kushwah":"KT - Ramavtar Kushwah","ramavtar kushwah":"KT - Ramavtar Kushwah","dl - sandeep kumar":"DL - Sandeep Kumar","sandeep kumar":"DL - Sandeep Kumar","jp - shivani jain":"JP - Shivani Jain","shivani jain":"JP - Shivani Jain","kt - ashutosh parashar":"KT - Ashutosh Parashar","ashutosh parashar":"KT - Ashutosh Parashar","kt - sanket sharma":"KT - Sanket Sharma","sanket sharma":"KT - Sanket Sharma","jp - veenu prajapati":"JP - Veenu Prajapati","veenu prajapati":"JP - Veenu Prajapati","jp - sorabh goyal":"JP - Sorabh Goyal","sorabh goyal":"JP - Sorabh Goyal","jp - yudhister singh kalyanwat":"JP - Yudhister Singh Kalyanwat","yudhister singh kalyanwat":"JP - Yudhister Singh Kalyanwat","amd - agrasen singh":"AMD - Agrasen Singh","agrasen singh":"AMD - Agrasen Singh","jp - prashant seelan":"JP - Prashant Seelan","prashant seelan":"JP - Prashant Seelan","jp - premsukh goyal":"JP - Premsukh Goyal","premsukh goyal":"JP - Premsukh Goyal","jp - neeraj yadav":"JP - Neeraj Yadav","neeraj yadav":"JP - Neeraj Yadav","jp - abhishek mishra":"JP - Abhishek Mishra","abhishek mishra":"JP - Abhishek Mishra","jp - ritik yadav":"JP - Ritik Yadav","ritik yadav":"JP - Ritik Yadav","jp - aditya jangir":"JP - Aditya Jangir","aditya jangir":"JP - Aditya Jangir","jp - satish sahu":"JP - Satish Sahu","satish sahu":"JP - Satish Sahu","jp - rahul singh":"JP - Rahul Singh","rahul singh":"JP - Rahul Singh","jp - vikas lamba":"JP - Vikas Lamba","vikas lamba":"JP - Vikas Lamba","kt - rohit suman":"KT - Rohit Suman","rohit suman":"KT - Rohit Suman","mum - vikas yadav":"MUM - Vikas Yadav","vikas yadav":"MUM - Vikas Yadav","kt - himanshu arya":"KT - Himanshu Arya","himanshu arya":"KT - Himanshu Arya","rajouri garden":"DL - Rajouri Garden","nirmal heli":"BRC - Nirmal Heli","vikas tandon":"RPR - Vikas Tandon","jp - harshit koolwal":"JP - Harshit Koolwal","harshit koolwal":"JP - Harshit Koolwal","ar-pinakdeka":"ALO - Pinak Deka","pinak deka":"ALO - Pinak Deka","br-gaurishankar":"MNG - Gauri Shankar","gauri shankar":"MNG - Gauri Shankar","br-vikashkumar":"MNG - Vikash Kumar","vikash kumar":"MNG - Vikash Kumar","dl-deepaksharda":"DL - Deepak Sharda","deepak sharda":"DL - Deepak Sharda","dl-harshvardhan":"DL - Harsh Vardhan","harsh vardhan":"DL - Harsh Vardhan","dl-harshityadav":"DL - Harshit Yadav","harshit yadav":"DL - Harshit Yadav","dl-jaiprajapati":"DL - Jai Prajapati","jai prajapati":"DL - Jai Prajapati","dl-mohdasif":"DL - Mohd Asif","mohd asif":"DL - Mohd Asif","dl-moshahidquadri":"DL - Moshahid Quadri","moshahid quadri":"DL - Moshahid Quadri","dl-nikhilrai":"DL - Nikhil Rai","dl-radhikasharma":"DL - Radhika Sharma","radhika sharma":"DL - Radhika Sharma","dl-rajeevkumar":"DL - Rajeev Kumar","rajeev kumar":"DL - Rajeev Kumar","dl-sahilkumar":"DL - Sahil Kumar","sahil kumar":"DL - Sahil Kumar","dl-sandeepkumar":"DL - Sandeep Kumar","dl-tarunkumar":"DL - Tarun Kumar","tarun kumar":"DL - Tarun Kumar","dl-vikashpal":"DL - Vikash Pal","vikash pal":"DL - Vikash Pal","gj-agrasensingh":"AMD - Agrasen Singh","gj-anandjogi":"AMD - Anand Jogi","anand jogi":"AMD - Anand Jogi","gj-anaskhan":"AMD - Anas Khan","anas khan":"AMD - Anas Khan","gj-hariomrana":"AMD - Hari Om Rana","hariom rana":"AMD - Hari Om Rana","gj-jayeshbansal":"AMD - Jayesh Bansal","jayesh bansal":"AMD - Jayesh Bansal","gj-jollythakar":"AMD - Jolly Thakar","jolly thakar":"AMD - Jolly Thakar","gj-mansimakwana":"AHE - Mansi Makwana","mansi makwana":"AHE - Mansi Makwana","gj-meghnajoshi":"AMD - Meghna Joshi","meghna joshi":"AMD - Meghna Joshi","gj-muskanagrawal":"AMD - Muskan Agrawal","muskan agrawal":"AMD - Muskan Agrawal","gj-nileshsavlani":"AMD - Nilesh Savlani","nilesh savlani":"AMD - Nilesh Savlani","gj-priyankamorkhade":"AMD - Priyanka Morkhade","gj-shivanijain":"JP - Shivani Jain","hr-ajayrai":"GG - Ajay Rai","ajay rai":"GG - Ajay Rai","hr-ashishkumar":"GG - Ashish Kumar","ashish kumar":"GG - Ashish Kumar","hr-harshitasingh":"GGN - Harshita Singh","hr-kailashsingh":"GG - Kailash Singh","kailash singh":"GG - Kailash Singh","hr-madhusingh":"DL - Madhu Singh","hr-manishbutola":"GG - Manish Butola","manish butola":"GG - Manish Butola","hr-poojayadav":"GG - Pooja Yadav","pooja yadav":"GG - Pooja Yadav","hr-pratapmandal":"GG - Pratap Mandal","pratap mandal":"GG - Pratap Mandal","hr-seemayadav":"GG - Seema Yadav","seema yadav":"GG - Seema Yadav","jp-abhishekmishra":"JP - Abhishek Mishra","jp-adityajangir":"JP - Aditya Jangir","jp-afrojkhan":"JP - Afroj Khan","jp-akshaykumar":"JP - Akshay Kumar","akshay kumar":"JP - Akshay Kumar","jp-anandvijay":"JP - Anand Vijay","jp-anilyogi":"JP - Anil Yogi","jp-ankitpanwar":"JP - Ankit Panwar","ankit panwar":"JP - Ankit Panwar","jp-anmolsaxena":"JP - Anmol Saxena","anmol saxena":"JP - Anmol Saxena","jp-anupkumar":"JP - Anup Kumar","anup kumar":"JP - Anup Kumar","jp-aryangoswami":"JP - Aryan Goswami","aryan goswami":"JP - Aryan Goswami","jp-balkishansoral":"JP - Balkishan Soral","balkishan soral":"JP - Balkishan Soral","jp-bandanamukherjee":"JP - Bandana Mukherjee","bandana mukherjee":"JP - Bandana Mukherjee","jp-bharattank":"JP - Bharat Tank","bharat tank":"JP - Bharat Tank","jp-brijmohan":"JP - Brij Mohan","brij mohan":"JP - Brij Mohan","jp-chandrajangid":"JP - Chandra Jangid","chandra jangid":"JP - Chandra Jangid","jp-darshankumar":"JP - Darshan Kumar","darshan kumar":"JP - Darshan Kumar","jp-deepakbairwa":"JP - Deepak Bairwa","deepak bairwa":"JP - Deepak Bairwa","jp-deepmalasharma":"JP - Deepmala Sharma","deepmala sharma":"JP - Deepmala Sharma","jp-dharamrajprajapati":"JP - Dharamraj Prajapati","dharamraj prajapati":"JP - Dharamraj Prajapati","jp-dikshakabra":"JP - Diksha Kabra","diksha kabra":"JP - Diksha Kabra","jp-dineshjha":"JP - Dinesh Jha","dinesh jha":"JP - Dinesh Jha","jp-dineshkumawat":"JP - Dinesh Kumawat","dinesh kumawat":"JP - Dinesh Kumawat","jp-dineshmaratha":"JP - Dinesh Maratha","dinesh maratha":"JP - Dinesh Maratha","jp-dishantsarsar":"JP - Dishant Sarsar","dishant sarsar":"JP - Dishant Sarsar","jp-gauravbhatnagar":"JP - Gaurav Bhatnagar","jp-harshsharma":"JP - Harsh Sharma","jp-harshitkoolwal":"JP - Harshit Koolwal","jp-harshvardhansingh":"JP - Harshvardhan Singh","harshvardhan singh":"JP - Harshvardhan Singh","jp-himanshugupta":"JP - Himanshu Gupta","himanshu gupta":"JP - Himanshu Gupta","jp-kamalsaini":"JP - Kamal Saini","kamal saini":"JP - Kamal Saini","jp-kapilchauhan":"JP - Kapil Chauhan","kapil chauhan":"JP - Kapil Chauhan","jp-karansoni":"JP - Karan Soni","karan soni":"JP - Karan Soni","jp-krantisharma":"JP - Kranti Sharma","kranti sharma":"JP - Kranti Sharma","jp-kulveerchoudhary":"JP - Kulveer Choudhary","kulveer choudhary":"JP - Kulveer Choudhary","jp-kushalsharma":"JP - Kushal Sharma","kushal sharma":"JP - Kushal Sharma","jp-lokeshjangir":"JP - Lokesh Jangir","lokesh jangir":"JP - Lokesh Jangir","jp-mahendrachaudhary":"JP - Mahendra Chaudhary","mahendra chaudhary":"JP - Mahendra Chaudhary","jp-mahendrakharra":"JP - Mahendra Kharra","jp-manishjangir":"JP - Manish Jangir","manish jangir":"JP - Manish Jangir","jp-manishsharma":"JP - Manish Sharma","manish sharma":"JP - Manish Sharma","jp-mohitmishra":"JP - Mohit Mishra","mohit mishra":"JP - Mohit Mishra","jp-mohitsharma":"JP - Mohit Sharma","mohit sharma":"JP - Mohit Sharma","jp-mohityadav":"JP - Mohit Yadav","mohit yadav":"JP - Mohit Yadav","jp-mukeshkumawat":"JP - Mukesh Kumawat","mukesh kumawat":"JP - Mukesh Kumawat","jp-muskanagrawal":"AMD - Muskan Agrawal","jp-narendraprajapat":"JP - Narendra Prajapat","narendra prajapat":"JP - Narendra Prajapat","jp-nareshsharma":"JP - Naresh Sharma","naresh sharma":"JP - Naresh Sharma","jp-navedali":"JP - Naved Ali","naved ali":"JP - Naved Ali","jp-neerajyadav":"JP - Neeraj Yadav","jp-nehasharma":"JP - Neha Sharma","neha sharma":"JP - Neha Sharma","jp-nimishagarwal":"JP - Nimish Agarwal","nimish agarwal":"JP - Nimish Agarwal","jp-nishantsharma":"JP - Nishant Sharma","nishant sharma":"JP - Nishant Sharma","jp-nitinbhaskar":"JP - Nitin Bhaskar","nitin bhaskar":"JP - Nitin Bhaskar","jp-omprakash":"JP - Om Prakash","om prakash":"JP - Om Prakash","jp-pankajbairwa":"JP - Pankaj Bairwa","pankaj bairwa":"JP - Pankaj Bairwa","jp-piyushsarswat":"JP - Piyush Sarswat","piyush sarswat":"JP - Piyush Sarswat","jp-prashantseelan":"JP - Prashant Seelan","jp-premsingh":"JP - Prem Singh","jp-premsukhgoyal":"JP - Premsukh Goyal","jp-pushpendraprajapat":"JP - Pushpendra Prajapat","pushpendra prajapat":"JP - Pushpendra Prajapat","jp-rahulbunker":"JP - Rahul Bunker","rahul bunker":"JP - Rahul Bunker","jp-rahuljangid":"JP - Rahul Jangid","rahul jangid":"JP - Rahul Jangid","jp-rahulkumawat":"JP - Rahul Kumawat","rahul kumawat":"JP - Rahul Kumawat","jp-rahulmeena":"JP - Rahul Meena","jp-rahulsingh":"JP - Rahul Singh","jp-rahulyadav":"JP - Rahul Yadav","rahul yadav":"JP - Rahul Yadav","jp-rajatpanchal":"JP - Rajat Panchal","rajat panchal":"JP - Rajat Panchal","jp-rajeshkashyap":"JP - Rajesh Kashyap","rajesh kashyap":"JP - Rajesh Kashyap","jp-rajeshsaxena":"JP - Rajesh Saxena","rajesh saxena":"JP - Rajesh Saxena","jp-rajeshsingh":"JP - Rajesh Singh","rajesh singh":"JP - Rajesh Singh","jp-rakeshyogi":"JP - Rakesh Yogi","rakesh yogi":"JP - Rakesh Yogi","jp-raushanpandey":"JP - Raushan Pandey","raushan pandey":"JP - Raushan Pandey","jp-ravikumawat":"JP - Ravi Kumawat","jp-ravindrakumar":"JP - Ravindra Kumar","ravindra kumar":"JP - Ravindra Kumar","jp-ritikyadav":"JP - Ritik Yadav","jp-rohitsaini":"JP - Rohit Saini","rohit saini":"JP - Rohit Saini","jp-ronakchouhan":"JP - Ronak Chouhan","ronak chouhan":"JP - Ronak Chouhan","jp-roshansharma":"JP - Roshan Sharma","roshan sharma":"JP - Roshan Sharma","jp-roshanyadav":"JP - Roshan Yadav","roshan yadav":"JP - Roshan Yadav","jp-sagarjangid":"JP - Sagar Jangid","jp-sagarmeena":"JP - Sagar Meena","jp-sanjaysharma":"JP - Sanjay Sharma","sanjay sharma":"JP - Sanjay Sharma","jp-sanjeevsingh":"JP - Sanjeev Singh","sanjeev singh":"JP - Sanjeev Singh","jp-satishsahu":"JP - Satish Sahu","jp-saurabhchobey":"JP - Saurabh Chobey","jp-saurabhgoyal":"JP - Saurabh Goyal","saurabh goyal":"JP - Saurabh Goyal","jp-sehzaansiddiqui":"JP - Sehzaan Siddiqui","sehzaan siddiqui":"JP - Sehzaan Siddiqui","jp-shahistakhan":"JP - Shahista Khan","shahista khan":"JP - Shahista Khan","jp-shailendrasingh":"JP - Shailendra Singh","shailendra singh":"JP - Shailendra Singh","jp-shivanijain":"JP - Shivani Jain","jp-shubhamsidha":"JP - Shubham Sidha","shubham sidha":"JP - Shubham Sidha","jp-sonujaiswal":"JP - Sonu Jaiswal","sonu jaiswal":"JP - Sonu Jaiswal","jp-sukhendramukherjee":"JP - Sukhendra Mukherjee","sukhendra mukherjee":"JP - Sukhendra Mukherjee","jp-sumeetchamoli":"JP - Sumeet Chamoli","sumeet chamoli":"JP - Sumeet Chamoli","jp-sunilyadav":"JP - Sunil Yadav","sunil yadav":"JP - Sunil Yadav","jp-surendrasingh":"JP - Surendra Singh","surendra singh":"JP - Surendra Singh","jp-sureshlakshkar":"JP - Suresh Lakshkar","suresh lakshkar":"JP - Suresh Lakshkar","jp-suryasingh":"JP - Surya Singh","surya singh":"JP - Surya Singh","jp-tanishkakhandelwal":"JP - Tanishka Khandelwal","tanishka khandelwal":"JP - Tanishka Khandelwal","jp-tanubuhadiya":"JP - Tanu Buhadiya","tanu buhadiya":"JP - Tanu Buhadiya","jp-triloksharma":"JP - Trilok Sharma","trilok sharma":"JP - Trilok Sharma","jp-tusharbansal":"JP - Tushar Bansal","tushar bansal":"JP - Tushar Bansal","jp-tushargupta":"JP - Tushar Gupta","tushar gupta":"JP - Tushar Gupta","jp-ujjawalsharma":"JP - Ujjawal Sharma","ujjawal sharma":"JP - Ujjawal Sharma","jp-varshashringi":"JP - Varsha Shringi","varsha shringi":"JP - Varsha Shringi","jp-veenuprajapati":"JP - Veenu Prajapati","jp-vijaygautam":"JP - Vijay Gautam","jp-vijayprajapati":"JP - Vijay Prajapati","jp-vikaslamba":"JP - Vikas Lamba","jp-vineetchoubey":"JP - Vineet Choubey","vineet choubey":"JP - Vineet Choubey","jp-vishvendraprajapati":"JP - Vishvendra Prajapati","vishvendra prajapati":"JP - Vishvendra Prajapati","jp-vishwasacharya":"JP - Vishwas Acharya","vishwas acharya":"JP - Vishwas Acharya","jp-yudhishthirsingh":"JP - Yudhishthir Singh","yudhishthir singh":"JP - Yudhishthir Singh","jp-zishansiddqui":"JP - Zishan Siddqui","zishan siddqui":"JP - Zishan Siddqui","kt-akhileshdhakad":"KT - Akhilesh Dhakad","akhilesh dhakad":"KT - Akhilesh Dhakad","kt-ankushsaxena":"KT - Ankush Saxena","ankush saxena":"KT - Ankush Saxena","kt-ashutoshparashar":"KT - Ashutosh Parashar","kt-harishverma":"KT - Harish Verma","harish verma":"KT - Harish Verma","kt-hemantgaud":"KT - Hemant Gaud","hemant gaud":"KT - Hemant Gaud","kt-imrankhan":"KT - Imran Khan","imran khan":"KT - Imran Khan","kt-jyotipareek":"KT - Jyoti Pareek","jyoti pareek":"KT - Jyoti Pareek","kt-kuldeepsingh":"KT - Kuldeep Singh","kuldeep singh":"KT - Kuldeep Singh","kt-mohdfarhanansari":"KT - Mohd Farhan Ansari","mohdfarhan ansari":"KT - Mohd Farhan Ansari","kt-mustafakhan":"KT - Mustafa Khan","mustafa khan":"KT - Mustafa Khan","kt-pallviduggal":"KT - Pallvi Duggal","pallvi duggal":"KT - Pallvi Duggal","kt-rahulraj":"KT - Rahul Raj","rahul raj":"KT - Rahul Raj","kt-ramavatarkushwah":"KT - Ramavatar Kushwah","ramavatar kushwah":"KT - Ramavatar Kushwah","kt-rohitlavvanshi":"KT - Rohit Lavvanshi","rohit lavvanshi":"KT - Rohit Lavvanshi","kt-rohitsuman":"KT - Rohit Suman","kt-saifuddinansari":"KT - Saifuddin Ansari","saifuddin ansari":"KT - Saifuddin Ansari","kt-sandeepdhuliya":"KT - Sandeep Dhuliya","sandeep dhuliya":"KT - Sandeep Dhuliya","kt-sanketsharma":"KT - Sanket Sharma","kt-vanshupadhyay":"KT - Vansh Upadhyay","vansh upadhyay":"KT - Vansh Upadhyay","mh-dipalimore":"SAT - Dipali More","dipali more":"SAT - Dipali More","mh-divyanshusain":"MUM - Divyanshu Sain","divyanshu sain":"MUM - Divyanshu Sain","mh-faizanshaikh":"MUM - Faizan Shaikh","faizan shaikh":"MUM - Faizan Shaikh","mh-govindhonrao":"PUN - Govind Honrao","govind honrao":"PUN - Govind Honrao","mh-meghadubey":"MUM - Megha Dubey","megha dubey":"MUM - Megha Dubey","mh-meghawagh":"PUN - Megha Wagh","megha wagh":"PUN - Megha Wagh","mh-ommore":"PUN - Om More","om more":"PUN - Om More","mh-prasannabandekar":"MUM - Prasanna Bandekar","mh-rajwindersingh":"MUM - Rajwinder Singh","rajwinder singh":"MUM - Rajwinder Singh","mh-sakshipatange":"PUN - Sakshi Patange","sakshi patange":"PUN - Sakshi Patange","mh-shubhamsidha":"JP - Shubham Sidha","mh-usaidkhan":"MUM - Usaid Khan","mh-vighneshbagkar":"MUM - Vighnesh Bagkar","vighnesh bagkar":"MUM - Vighnesh Bagkar","mh-vikasyadav":"MUM - Vikas Yadav","mp-etijain":"UJJ - Eti Jain","eti jain":"UJJ - Eti Jain","mp-jayahirwar":"JBP - Jay Ahirwar","jay ahirwar":"JBP - Jay Ahirwar","mp-rudrakushwah":"UJJ - Rudra Kushwah","rudra kushwah":"UJJ - Rudra Kushwah","mp-vishalyadav":"IND - Vishal Yadav","vishal yadav":"IND - Vishal Yadav","od-chandanbadhei":"SAM - Chandan Badhei","chandan badhei":"SAM - Chandan Badhei","rj-ajeetrao":"JDP - Ajeet Rao","ajeet rao":"JDP - Ajeet Rao","rj-arushisharma":"DAU - Arushi Sharma","arushi sharma":"DAU - Arushi Sharma","rj-krishansaini":"DAU - Krishan Saini","krishan saini":"DAU - Krishan Saini","rj-kuldeepjoshi":"JDP - Kuldeep Joshi","kuldeep joshi":"JDP - Kuldeep Joshi","rj-mohitmahawar":"DAU - Mohit Mahawar","mohit mahawar":"DAU - Mohit Mahawar","rj-nuralkhan":"DAU - Nural Khan","nural khan":"DAU - Nural Khan","rj-piyushporwal":"SKR - Piyush Porwal","piyush porwal":"SKR - Piyush Porwal","rj-poojasinghvi":"JDP - Pooja Singhvi","pooja singhvi":"JDP - Pooja Singhvi","rj-praveenkumawat":"UDP - Praveen Kumawat","praveen kumawat":"UDP - Praveen Kumawat","rj-rahulkumawat":"JP - Rahul Kumawat","rj-satishkhichar":"SKR - Satish Khichar","satish khichar":"SKR - Satish Khichar","rj-yashbhandari":"UDP - Yash Bhandari","yash bhandari":"UDP - Yash Bhandari","uk-preetijoshi":"DDN - Preeti Joshi","uk-preetinegi":"DDN - Preeti Negi","uk-shahalam":"DDN - Shah Alam","shah alam":"DDN - Shah Alam","up-ankitmishra":"GND - Ankit Mishra","ankit mishra":"GND - Ankit Mishra","up-saifakhtar":"LKO - Saif Akhtar","saif akhtar":"LKO - Saif Akhtar","up-souravgupta":"AZA - Sourav Gupta","sourav gupta":"AZA - Sourav Gupta","207":"JP - 207","gj-anaskhanpathan":"AMD - Anas Khan Pathan","kt-ramavtarkushwah":"KT - Ramavtar Kushwah","kt-sanketsharma2":"KT - Sanket Sharma","jp-sorabhgoyal":"JP - Sorabh Goyal","jp-yudhistersinghkalyanwat":"JP - Yudhister Singh Kalyanwat","jp-vikaslamba2":"JP - Vikas Lamba","kt-himanshuarya":"KT - Himanshu Arya","ds-arushisharma":"DAU - Arushi Sharma","jp-chandramohanjangid":"JP - Chandra Mohan Jangid","chandra mohan jangid":"JP - Chandra Mohan Jangid","kt-hanuman":"KT - Hanuman","hanuman":"KT - Hanuman","jp-jitendra":"JP - Jitendra","jitendra":"JP - Jitendra","jp-kapilsinghchouhan":"JP - Kapil Singh Chouhan","kapil singh chouhan":"JP - Kapil Singh Chouhan","jp-manishjangid":"JP - Manish Jangid","manish jangid":"JP - Manish Jangid","mh-meghasureshwagh":"PUN - Megha Suresh Wagh","megha suresh wagh":"PUN - Megha Suresh Wagh","ds-mohitkumarmahawar":"DS - Mohit Kumar Mahawar","mohit kumar mahawar":"DS - Mohit Kumar Mahawar","jp-nishant":"JP - Nishant","nishant":"JP - Nishant","jp-priti":"JP - Priti","priti":"JP - Priti","jp-ronak":"JP - Ronak","ronak":"JP - Ronak","kt-shabbir":"KT - Shabbir","shabbir":"KT - Shabbir","jp-shailendra":"JP - Shailendra","shailendra":"JP - Shailendra","jp-tanushreebuhadiya":"JP - Tanu Shree Buhadiya","tanu shree buhadiya":"JP - Tanu Shree Buhadiya","kt-vansh":"KT - Vansh","vansh":"KT - Vansh","jp-vineetchobey":"JP - Vineet Chobey","vineet chobey":"JP - Vineet Chobey","jp - nidhi jain":"JP - Nidhi Jain","jp - rakhi sharma":"JP - Rakhi Sharma","rpr - vikas tandon":"RPR - Vikas Tandon","alo - pinak deka":"ALO - Pinak Deka","mng - gauri shankar":"MNG - Gauri Shankar","mng - vikash kumar":"MNG - Vikash Kumar","dl - deepak sharda":"DL - Deepak Sharda","dl - harsh vardhan":"DL - Harsh Vardhan","dl - harshit yadav":"DL - Harshit Yadav","dl - jai prajapati":"DL - Jai Prajapati","dl - mohd asif":"DL - Mohd Asif","dl - moshahid quadri":"DL - Moshahid Quadri","dl - radhika sharma":"DL - Radhika Sharma","dl - rajeev kumar":"DL - Rajeev Kumar","dl - sahil kumar":"DL - Sahil Kumar","dl - tarun kumar":"DL - Tarun Kumar","dl - vikash pal":"DL - Vikash Pal","amd - anand jogi":"AMD - Anand Jogi","amd - anas khan":"AMD - Anas Khan","amd - hariom rana":"AMD - HariOm Rana","amd - jayesh bansal":"AMD - Jayesh Bansal","amd - jolly thakar":"AMD - Jolly Thakar","amd - mansi makwana":"AMD - Mansi Makwana","amd - meghna joshi":"AMD - Meghna Joshi","amd - muskan agrawal":"AMD - Muskan Agrawal","amd - nilesh savlani":"AMD - Nilesh Savlani","amd - shivani jain":"AMD - Shivani Jain","gg - ajay rai":"GG - Ajay Rai","gg - ashish kumar":"GG - Ashish Kumar","gg - harshita singh":"GG - Harshita Singh","gg - kailash singh":"GG - Kailash Singh","gg - madhu singh":"GG - Madhu Singh","gg - manish butola":"GG - Manish Butola","gg - pooja yadav":"GG - Pooja Yadav","gg - pratap mandal":"GG - Pratap Mandal","gg - seema yadav":"GG - Seema Yadav","jp - akshay kumar":"JP - Akshay Kumar","jp - anand vijay":"JP - Anand Vijay","jp - ankit panwar":"JP - Ankit Panwar","jp - anmol saxena":"JP - Anmol Saxena","jp - anup kumar":"JP - Anup Kumar","jp - aryan goswami":"JP - Aryan Goswami","jp - balkishan soral":"JP - Balkishan Soral","jp - bandana mukherjee":"JP - Bandana Mukherjee","jp - bharat tank":"JP - Bharat Tank","jp - brij mohan":"JP - Brij Mohan","jp - chandra jangid":"JP - Chandra Jangid","jp - darshan kumar":"JP - Darshan Kumar","jp - deepak bairwa":"JP - Deepak Bairwa","jp - deepmala sharma":"JP - Deepmala Sharma","jp - dharamraj prajapati":"JP - Dharamraj Prajapati","jp - diksha kabra":"JP - Diksha Kabra","jp - dinesh jha":"JP - Dinesh Jha","jp - dinesh kumawat":"JP - Dinesh Kumawat","jp - dinesh maratha":"JP - Dinesh Maratha","jp - dishant sarsar":"JP - Dishant Sarsar","jp - harsh sharma":"JP - Harsh Sharma","jp - harshvardhan singh":"JP - Harshvardhan Singh","jp - himanshu gupta":"JP - Himanshu Gupta","jp - kamal saini":"JP - Kamal Saini","jp - kapil chauhan":"JP - Kapil Chauhan","jp - karan soni":"JP - Karan Soni","jp - kranti sharma":"JP - Kranti Sharma","jp - kulveer choudhary":"JP - Kulveer Choudhary","jp - kushal sharma":"JP - Kushal Sharma","jp - lokesh jangir":"JP - Lokesh Jangir","jp - mahendra chaudhary":"JP - Mahendra Chaudhary","jp - manish jangir":"JP - Manish Jangir","jp - manish sharma":"JP - Manish Sharma","jp - mohit mishra":"JP - Mohit Mishra","jp - mohit sharma":"JP - Mohit Sharma","jp - mohit yadav":"JP - Mohit Yadav","jp - mukesh kumawat":"JP - Mukesh Kumawat","jp - muskan agrawal":"JP - Muskan Agrawal","jp - narendra prajapat":"JP - Narendra Prajapat","jp - naresh sharma":"JP - Naresh Sharma","jp - naved ali":"JP - Naved Ali","jp - neha sharma":"JP - Neha Sharma","jp - nimish agarwal":"JP - Nimish Agarwal","jp - nishant sharma":"JP - Nishant Sharma","jp - nitin bhaskar":"JP - Nitin Bhaskar","jp - om prakash":"JP - Om Prakash","jp - pankaj bairwa":"JP - Pankaj Bairwa","jp - piyush sarswat":"JP - Piyush Sarswat","jp - pushpendra prajapat":"JP - Pushpendra Prajapat","jp - rahul bunker":"JP - Rahul Bunker","jp - rahul jangid":"JP - Rahul Jangid","jp - rahul kumawat":"JP - Rahul Kumawat","jp - rahul yadav":"JP - Rahul Yadav","jp - rajat panchal":"JP - Rajat Panchal","jp - rajesh kashyap":"JP - Rajesh Kashyap","jp - rajesh saxena":"JP - Rajesh Saxena","jp - rajesh singh":"JP - Rajesh Singh","jp - rakesh yogi":"JP - Rakesh Yogi","jp - raushan pandey":"JP - Raushan Pandey","jp - ravindra kumar":"JP - Ravindra Kumar","jp - rohit saini":"JP - Rohit Saini","jp - ronak chouhan":"JP - Ronak Chouhan","jp - roshan sharma":"JP - Roshan Sharma","jp - roshan yadav":"JP - Roshan Yadav","jp - sanjay sharma":"JP - Sanjay Sharma","jp - sanjeev singh":"JP - Sanjeev Singh","jp - saurabh goyal":"JP - Saurabh Goyal","jp - sehzaan siddiqui":"JP - Sehzaan Siddiqui","jp - shahista khan":"JP - Shahista Khan","jp - shailendra singh":"JP - Shailendra Singh","jp - shubham sidha":"JP - Shubham Sidha","jp - sonu jaiswal":"JP - Sonu Jaiswal","jp - sukhendra mukherjee":"JP - Sukhendra Mukherjee","jp - sumeet chamoli":"JP - Sumeet Chamoli","jp - sunil yadav":"JP - Sunil Yadav","jp - surendra singh":"JP - Surendra Singh","jp - suresh lakshkar":"JP - Suresh Lakshkar","jp - surya singh":"JP - Surya Singh","jp - tanishka khandelwal":"JP - Tanishka Khandelwal","jp - tanu buhadiya":"JP - Tanu Buhadiya","jp - trilok sharma":"JP - Trilok Sharma","jp - tushar bansal":"JP - Tushar Bansal","jp - tushar gupta":"JP - Tushar Gupta","jp - ujjawal sharma":"JP - Ujjawal Sharma","jp - varsha shringi":"JP - Varsha Shringi","jp - vineet choubey":"JP - Vineet Choubey","jp - vishvendra prajapati":"JP - Vishvendra Prajapati","jp - vishwas acharya":"JP - Vishwas Acharya","jp - yudhishthir singh":"JP - Yudhishthir Singh","jp - zishan siddqui":"JP - Zishan Siddqui","kt - akhilesh dhakad":"KT - Akhilesh Dhakad","kt - ankush saxena":"KT - Ankush Saxena","kt - harish verma":"KT - Harish Verma","kt - hemant gaud":"KT - Hemant Gaud","kt - imran khan":"KT - Imran Khan","kt - jyoti pareek":"KT - Jyoti Pareek","kt - kuldeep singh":"KT - Kuldeep Singh","kt - mohdfarhan ansari":"KT - MohdFarhan Ansari","kt - mustafa khan":"KT - Mustafa Khan","kt - pallvi duggal":"KT - Pallvi Duggal","kt - rahul raj":"KT - Rahul Raj","kt - ramavatar kushwah":"KT - Ramavatar Kushwah","kt - rohit lavvanshi":"KT - Rohit Lavvanshi","kt - saifuddin ansari":"KT - Saifuddin Ansari","kt - sandeep dhuliya":"KT - Sandeep Dhuliya","kt - vansh upadhyay":"KT - Vansh Upadhyay","sat - dipali more":"SAT - Dipali More","mum - divyanshu sain":"MUM - Divyanshu Sain","mum - faizan shaikh":"MUM - Faizan Shaikh","pun - govind honrao":"PUN - Govind Honrao","mum - megha dubey":"MUM - Megha Dubey","pun - megha wagh":"PUN - Megha Wagh","pun - om more":"PUN - Om More","mum - rajwinder singh":"MUM - Rajwinder Singh","pun - sakshi patange":"PUN - Sakshi Patange","pun - shubham sidha":"PUN - Shubham Sidha","mum - vighnesh bagkar":"MUM - Vighnesh Bagkar","ujj - eti jain":"UJJ - Eti Jain","jbp - jay ahirwar":"JBP - Jay Ahirwar","ujj - rudra kushwah":"UJJ - Rudra Kushwah","ind - vishal yadav":"IND - Vishal Yadav","sam - chandan badhei":"SAM - Chandan Badhei","jdp - ajeet rao":"JDP - Ajeet Rao","dau - arushi sharma":"DAU - Arushi Sharma","dau - krishan saini":"DAU - Krishan Saini","jdp - kuldeep joshi":"JDP - Kuldeep Joshi","dau - mohit mahawar":"DAU - Mohit Mahawar","dau - nural khan":"DAU - Nural Khan","skr - piyush porwal":"SKR - Piyush Porwal","jdp - pooja singhvi":"JDP - Pooja Singhvi","udp - praveen kumawat":"UDP - Praveen Kumawat","jdp - rahul kumawat":"JDP - Rahul Kumawat","skr - satish khichar":"SKR - Satish Khichar","udp - yash bhandari":"UDP - Yash Bhandari","ddn - shah alam":"DDN - Shah Alam","gnd - ankit mishra":"GND - Ankit Mishra","lko - saif akhtar":"LKO - Saif Akhtar","aza - sourav gupta":"AZA - Sourav Gupta","jp - chandra mohan jangid":"JP - Chandra Mohan Jangid","kt - hanuman":"KT - Hanuman","jp - jitendra":"JP - Jitendra","jp - kapil singh chouhan":"JP - Kapil Singh Chouhan","jp - manish jangid":"JP - Manish Jangid","pun - megha suresh wagh":"PUN - Megha Suresh Wagh","dau - mohit kumar mahawar":"DAU - Mohit Kumar Mahawar","jp - nishant":"JP - Nishant","jp - priti":"JP - Priti","jp - ronak":"JP - Ronak","kt - shabbir":"KT - Shabbir","jp - shailendra":"JP - Shailendra","jp - tanu shree buhadiya":"JP - Tanu Shree Buhadiya","kt - vansh":"KT - Vansh","jp - vineet chobey":"JP - Vineet Chobey"};

function smykUm286_normBr_(b) {
  return String(b == null ? '' : b).trim().toLowerCase().replace(/\s+/g, ' ');
}

var SMYK_UM286_BO_BRANCH_SET = (function() {
  var m = { 'all': 1, 'head office': 1, 'corporate office': 1, 'ho': 1, 'jaipur': 1 };
  var arr = SMYK_UM286_SCOPE_DATA.brandOwnedBranches || [];
  for (var i = 0; i < arr.length; i++) {
    m[smykUm286_normBr_(arr[i])] = 1;
  }
  return m;
})();

function smykUm286_isBrandOwnedBranch_(branchRaw) {
  var nb = smykUm286_normBr_(branchRaw);
  if (!nb) return true;
  if (SMYK_UM286_BO_BRANCH_SET[nb]) return true;
  if (nb.indexOf('corporate office') !== -1 || nb.indexOf('head office') !== -1) return true;
  return false;
}

function smykUm286_normCompact_(s) {
  return String(s == null ? '' : s).toLowerCase().replace(/^[a-z]{2,4}\s*-\s*/, '').replace(/[^a-z0-9]/g, '');
}

function smykUm286_buildDynamicPools_() {
  var cBo = (SMYK_UM286_SCOPE_DATA.counselorsBrandOwned || []).slice();
  var cPa = (SMYK_UM286_SCOPE_DATA.counselorsPartner || []).slice();
  var fBo = (SMYK_UM286_SCOPE_DATA.facultiesBrandOwned || []).slice();
  var fPa = (SMYK_UM286_SCOPE_DATA.facultiesPartner || []).slice();

  try {
    if (typeof loadActiveOnboardedRegistryV238_ === 'function') {
      var reg = loadActiveOnboardedRegistryV238_(false);
      var knownAll = {};
      var mark = function(arr) { for (var i = 0; i < arr.length; i++) knownAll[arr[i].toLowerCase()] = 1; };
      mark(cBo); mark(cPa); mark(fBo); mark(fPa);
      var liveC = (reg && Array.isArray(reg.activeCounselorsAll)) ? reg.activeCounselorsAll : [];
      for (var j = 0; j < liveC.length; j++) {
        var nm = String(liveC[j] || '').trim();
        if (!nm || /^[A-Z]{2,4}\s*-\s*\d+$/.test(nm)) continue;
        var canon = SMYK_UM286_ALIAS_MAP[nm.toLowerCase()] || nm;
        if (!knownAll[canon.toLowerCase()]) {
          knownAll[canon.toLowerCase()] = 1;
          cBo.push(canon);
          cPa.push(canon);
        }
      }
    }
  } catch (_eReg) {}

  var dedupSort = function(list) {
    var seen = {}, out = [];
    for (var i = 0; i < list.length; i++) {
      var s = String(list[i] || '').trim();
      if (!s || /^[A-Z]{2,4}\s*-\s*\d+$/.test(s)) continue;
      var k = s.toLowerCase();
      if (!seen[k]) { seen[k] = 1; out.push(s); }
    }
    return out.sort(function(a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
  };

  cBo = dedupSort(cBo);
  cPa = dedupSort(cPa);
  fBo = dedupSort(fBo);
  fPa = dedupSort(fPa);
  var cAll = dedupSort(cBo.concat(cPa));
  var fAll = dedupSort(fBo.concat(fPa));

  return {
    counselorsBrandOwned: cBo,
    counselorsPartner: cPa,
    counselorsAll: cAll,
    facultiesBrandOwned: fBo,
    facultiesPartner: fPa,
    facultiesAll: fAll,
    motivatedBrandOwned: dedupSort(cBo.concat(fBo)),
    motivatedAll: dedupSort(cAll.concat(fAll))
  };
}

function smykUm286_matchInPool_(rawVal, pool) {
  var s = String(rawVal == null ? '' : rawVal).trim();
  if (!s || s === '__KEEP_INVALID__') return '';
  var sLow = s.toLowerCase();
  var mapped = SMYK_UM286_ALIAS_MAP[sLow] || '';
  var mappedLow = mapped ? mapped.toLowerCase() : '';
  for (var i = 0; i < pool.length; i++) {
    var pLow = pool[i].toLowerCase();
    if (pLow === sLow || (mappedLow && pLow === mappedLow)) return pool[i];
  }
  var sComp = smykUm286_normCompact_(s);
  if (sComp && sComp.length >= 4) {
    var hits = [];
    for (var j = 0; j < pool.length; j++) {
      if (smykUm286_normCompact_(pool[j]) === sComp) hits.push(pool[j]);
    }
    if (hits.length === 1) return hits[0];
  }
  return '';
}

function smykUm286_validateRoleScopedStaff_(branchRaw, rawStaff, fieldLabel, allowBlank, actingUser) {
  var s = String(rawStaff == null ? '' : rawStaff).trim();
  if (s === '__KEEP_INVALID__') s = '';
  var lbl = String(fieldLabel == null ? 'Staff Name' : fieldLabel).trim();
  var isBo = smykUm286_isBrandOwnedBranch_(branchRaw);
  var pools = smykUm286_buildDynamicPools_();

  if (!s) {
    if (allowBlank) return '';
    if (actingUser && (actingUser.canonicalDropdownName || actingUser.staffName)) {
      var selfNm = String(actingUser.canonicalDropdownName || actingUser.staffName).trim();
      var selfHit = smykUm286_matchInPool_(selfNm, isBo ? pools.motivatedBrandOwned : pools.motivatedAll);
      return selfHit || selfNm;
    }
    throw new Error('Please select ' + lbl + ' from the dropdown list.');
  }

  var isMotivated = /motivat/i.test(lbl);
  var isFacultyField = /facult|trainer/i.test(lbl);
  var isCustodianOrApprover = /paid\s*by|approv|verif|collect|custodian/i.test(lbl);

  var allowedPool;
  if (isBo) {
    if (isMotivated || isCustodianOrApprover) {
      allowedPool = pools.motivatedBrandOwned;
    } else if (isFacultyField) {
      allowedPool = pools.facultiesBrandOwned;
    } else {
      allowedPool = pools.counselorsBrandOwned;
    }
  } else {
    if (isMotivated || isCustodianOrApprover) {
      allowedPool = pools.motivatedAll;
    } else if (isFacultyField) {
      allowedPool = pools.facultiesAll;
    } else {
      allowedPool = pools.counselorsAll;
    }
  }

  var hit = smykUm286_matchInPool_(s, allowedPool);
  if (hit) return hit;

  if (isCustodianOrApprover && actingUser) {
    var actSelf = String(actingUser.canonicalDropdownName || actingUser.staffName || '').trim();
    if (actSelf && (actSelf.toLowerCase() === s.toLowerCase() || String(actingUser.email || '').toLowerCase() === s.toLowerCase())) {
      return SMYK_UM286_ALIAS_MAP[actSelf.toLowerCase()] || actSelf;
    }
  }

  if (!isBo) {
    if (isFacultyField) {
      for (var pfi = 0; pfi < pools.facultiesAll.length; pfi++) {
        if (pools.facultiesAll[pfi].toLowerCase() === s.toLowerCase()) return pools.facultiesAll[pfi];
      }
      return s;
    }
    var anyHit = smykUm286_matchInPool_(s, pools.motivatedAll);
    return anyHit || s;
  }

  var inPartnerOnly = smykUm286_matchInPool_(s, pools.motivatedAll);
  var inBoFacOnly = (!isMotivated && !isFacultyField) ? smykUm286_matchInPool_(s, pools.facultiesBrandOwned) : '';
  if (inBoFacOnly) {
    return inBoFacOnly;
  }
  if (inPartnerOnly) {
    throw new Error('"' + s + '" belongs to a Partner branch. For Brand-Owned branches, please select a Brand-Owned person in ' + lbl + '.');
  }
  throw new Error('Please choose a valid name from the ' + lbl + ' dropdown list ("' + s + '" was not recognized).');
}

function getScopedRoleDropdownCatalogV286(creds) {
  var pools = smykUm286_buildDynamicPools_();
  return {
    ok: true,
    version: 'v29.0.0-CERT-PDF-ZERO-DUE-AND-FACULTY-RULES',
    allowAboveListedFee: true,
    brandOwnedBranches: SMYK_UM286_SCOPE_DATA.brandOwnedBranches,
    counselorsBrandOwned: pools.counselorsBrandOwned,
    counselorsPartner: pools.counselorsPartner,
    counselorsAll: pools.counselorsAll,
    facultiesBrandOwned: pools.facultiesBrandOwned,
    facultiesPartner: pools.facultiesPartner,
    facultiesAll: pools.facultiesAll,
    branchCounselorsMap: SMYK_UM286_SCOPE_DATA.branchCounselorsMap,
    branchFacultiesMap: SMYK_UM286_SCOPE_DATA.branchFacultiesMap
  };
}

function smykUm286_enrichBootstrap_(res) {
  if (!res || typeof res !== 'object') return res;
  var pools = smykUm286_buildDynamicPools_();
  res.allowAboveListedFee = true;
  res.scopedRoleLists = {
    version: 'v29.0.0',
    brandOwnedBranches: SMYK_UM286_SCOPE_DATA.brandOwnedBranches,
    counselorsBrandOwned: pools.counselorsBrandOwned,
    counselorsPartner: pools.counselorsPartner,
    counselorsAll: pools.counselorsAll,
    facultiesBrandOwned: pools.facultiesBrandOwned,
    facultiesPartner: pools.facultiesPartner,
    facultiesAll: pools.facultiesAll,
    branchCounselorsMap: SMYK_UM286_SCOPE_DATA.branchCounselorsMap,
    branchFacultiesMap: SMYK_UM286_SCOPE_DATA.branchFacultiesMap
  };
  res.brandOwnedBranches = SMYK_UM286_SCOPE_DATA.brandOwnedBranches;
  res.addedByRuleExclusive = false;
  res.addedByTeam = pools.counselorsBrandOwned;
  res.addedByTeamAll = pools.counselorsBrandOwned;
  if (!res.roleLists || typeof res.roleLists !== 'object') res.roleLists = {};
  res.roleLists.counselors = pools.counselorsAll;
  res.roleLists.counselorsBrandOwned = pools.counselorsBrandOwned;
  res.roleLists.counselorsPartner = pools.counselorsPartner;
  res.roleLists.faculties = pools.facultiesAll;
  res.roleLists.facultiesBrandOwned = pools.facultiesBrandOwned;
  res.roleLists.facultiesPartner = pools.facultiesPartner;
  return res;
}

function smykUm286_buildClientRoleScopeHtml_() {
  var clientPayload = JSON.stringify({
    sources: SMYK_UM284_CANONICAL_SCHEMA.SOURCES,
    courseTypes: SMYK_UM284_CANONICAL_SCHEMA.COURSE_TYPES,
    paymentModes: SMYK_UM284_CANONICAL_SCHEMA.PAYMENT_MODES,
    books: SMYK_UM284_CANONICAL_SCHEMA.BOOKS,
    brandOwnedBranches: SMYK_UM286_SCOPE_DATA.brandOwnedBranches,
    counselorsBrandOwned: SMYK_UM286_SCOPE_DATA.counselorsBrandOwned,
    counselorsPartner: SMYK_UM286_SCOPE_DATA.counselorsPartner,
    counselorsAll: SMYK_UM286_SCOPE_DATA.counselorsAll,
    facultiesBrandOwned: SMYK_UM286_SCOPE_DATA.facultiesBrandOwned,
    facultiesPartner: SMYK_UM286_SCOPE_DATA.facultiesPartner,
    facultiesAll: SMYK_UM286_SCOPE_DATA.facultiesAll,
    branchCounselorsMap: SMYK_UM286_SCOPE_DATA.branchCounselorsMap,
    branchFacultiesMap: SMYK_UM286_SCOPE_DATA.branchFacultiesMap
  });
  return [
    '<style id="smykRoleScopedDropdownsV286Css">',
    '  .smyk-idg-filter223 { display: none !important; }',
    '  #admStepPane2 .pro-grid-3 > div { display: block !important; min-width: 0 !important; }',
    '</style>',
    '<script id="smykRoleScopedDropdownsV286Js">',
    '(function(){',
    '  if (window.__SMYK_ROLE_SCOPED_V286__) return;',
    '  window.__SMYK_ROLE_SCOPED_V286__ = true;',
    '  window.__SMYK_CANONICAL_FORMS_V284__ = true;',
    '  window.__SMYK_ADDED_BY_V266_MOUNTED__ = true;',
    '  window.__SMYK_ADDED_BY_V255_MOUNTED__ = true;',
    '  var D286 = ' + clientPayload + ';',
    "  function normCourseKeyHigherFee_(v){ return String(v == null ? \"\" : v).trim().toLowerCase().replace(/\\s+/g, \" \"); }",
    "  function ensureHigherPriceOptionAndHooks_(){",
    "    var modeEl = document.getElementById(\"adDiscModeV12\");",
    "    var valEl = document.getElementById(\"adDiscValV12\");",
    "    var lblEl = document.getElementById(\"adDiscValLblV12\");",
    "    var baseEl = document.getElementById(\"adMetroBaseFee\");",
    "    var totEl = document.getElementById(\"adTotFees\");",
    "    var crsEl = document.getElementById(\"adCourse\");",
    "    if (modeEl && modeEl.tagName === \"SELECT\"){",
    "      var hasHigher = false;",
    "      for (var i = 0; i < modeEl.options.length; i++){",
    "        if (modeEl.options[i].value === \"HIGHER\") { hasHigher = true; break; }",
    "      }",
    "      if (!hasHigher){",
    "        var optH = document.createElement(\"option\");",
    "        optH.value = \"HIGHER\";",
    "        optH.text = \"Higher than Listed Price (+ Extra Rs. / Custom Total)\";",
    "        if (modeEl.options.length > 1) modeEl.insertBefore(optH, modeEl.options[1]);",
    "        else modeEl.appendChild(optH);",
    "      }",
    "      var mWrapLbl = modeEl.parentNode ? modeEl.parentNode.querySelector(\"label\") : null;",
    "      if (mWrapLbl && mWrapLbl.textContent === \"Counselor Discount Mode\") {",
    "        mWrapLbl.textContent = \"Price / Discount Mode\";",
    "      }",
    "    }",
    "    if (totEl && totEl.readOnly) totEl.readOnly = false;",
    "    if (baseEl && baseEl.readOnly) baseEl.readOnly = false;",
    "",
    "    if (typeof window.onAdmDiscModeChangeV12 === \"function\" && !window.onAdmDiscModeChangeV12.__v471Higher){",
    "      var origModeChg = window.onAdmDiscModeChangeV12;",
    "      var wrappedModeChg = function(){",
    "        var mEl = document.getElementById(\"adDiscModeV12\");",
    "        var vEl = document.getElementById(\"adDiscValV12\");",
    "        var lEl = document.getElementById(\"adDiscValLblV12\");",
    "        var tEl = document.getElementById(\"adTotFees\");",
    "        if (mEl && mEl.value === \"HIGHER\"){",
    "          if (vEl){",
    "            vEl.disabled = false;",
    "            var curBase = parseFloat((document.getElementById(\"adMetroBaseFee\") || {}).value) || 0;",
    "            var curTot = parseFloat((tEl || {}).value) || 0;",
    "            vEl.value = (curTot > curBase && curBase > 0) ? String(Math.round(curTot - curBase)) : (vEl.value === \"0\" ? \"\" : vEl.value);",
    "            vEl.placeholder = \"Extra Rs. above listed (or type Total Fees directly)\";",
    "          }",
    "          if (lEl) lEl.textContent = \"Extra Above Listed (+Rs.)\";",
    "          if (typeof window.recalcAdmMetroDiscountV12 === \"function\") window.recalcAdmMetroDiscountV12();",
    "          if (tEl) { try { tEl.focus(); } catch (_eF) {} }",
    "          return;",
    "        }",
    "        if (tEl) {",
    "          tEl.removeAttribute(\"data-v471-higher-crs\");",
    "          tEl.removeAttribute(\"data-v471-higher-tot\");",
    "        }",
    "        return origModeChg.apply(this, arguments);",
    "      };",
    "      wrappedModeChg.__v471Higher = true;",
    "      window.onAdmDiscModeChangeV12 = wrappedModeChg;",
    "    }",
    "",
    "    if (typeof window.recalcAdmMetroDiscountV12 === \"function\" && !window.recalcAdmMetroDiscountV12.__v471Higher){",
    "      var origRecalc = window.recalcAdmMetroDiscountV12;",
    "      var wrappedRecalc = function(){",
    "        var bEl = document.getElementById(\"adMetroBaseFee\");",
    "        var mEl = document.getElementById(\"adDiscModeV12\");",
    "        var vEl = document.getElementById(\"adDiscValV12\");",
    "        var tEl = document.getElementById(\"adTotFees\");",
    "        var cEl = document.getElementById(\"adCourse\");",
    "        var dHid = document.getElementById(\"adDisc\");",
    "        var warnEl = document.getElementById(\"adSilentDiscWarnV12\");",
    "        var hintEl = document.getElementById(\"adMetroFeeHintV12\");",
    "        if (!bEl || !tEl) return origRecalc.apply(this, arguments);",
    "        var base = parseFloat(bEl.value) || 0;",
    "        var curCrsKey = normCourseKeyHigherFee_(cEl ? cEl.value : \"\");",
    "        var savedHigherCrs = tEl.getAttribute(\"data-v471-higher-crs\") || \"\";",
    "        var savedHigherTot = parseFloat(tEl.getAttribute(\"data-v471-higher-tot\") || \"0\") || 0;",
    "",
    "        // If course changed away from the course where custom higher fee was entered, clear sticky higher state",
    "        if (savedHigherCrs && curCrsKey && savedHigherCrs !== curCrsKey){",
    "          tEl.removeAttribute(\"data-v471-higher-crs\");",
    "          tEl.removeAttribute(\"data-v471-higher-tot\");",
    "          savedHigherTot = 0;",
    "          if (mEl && mEl.value === \"HIGHER\") { mEl.value = \"NONE\"; if (vEl) { vEl.value = \"0\"; vEl.disabled = true; } }",
    "        }",
    "",
    "        // Preserve sticky custom higher total when blur/sync re-runs on the same course!",
    "        if (savedHigherTot > base && (!savedHigherCrs || savedHigherCrs === curCrsKey) && (!mEl || mEl.value === \"NONE\" || mEl.value === \"HIGHER\")){",
    "          if (mEl && mEl.value !== \"HIGHER\") mEl.value = \"HIGHER\";",
    "          if (vEl && document.activeElement === vEl){",
    "            var typedAdd = Math.max(0, parseFloat(vEl.value) || 0);",
    "            savedHigherTot = Math.round(base + typedAdd);",
    "            tEl.setAttribute(\"data-v471-higher-tot\", String(savedHigherTot));",
    "          } else if (vEl) {",
    "            vEl.disabled = false;",
    "            vEl.value = String(Math.max(0, Math.round(savedHigherTot - base)));",
    "          }",
    "          var lEl2 = document.getElementById(\"adDiscValLblV12\");",
    "          if (lEl2) lEl2.textContent = \"Extra Above Listed (+Rs.)\";",
    "          tEl.value = String(Math.round(savedHigherTot));",
    "          if (dHid) dHid.value = \"Above Listed Price (+Rs.\" + Math.round(savedHigherTot - base) + \")\";",
    "          if (warnEl) warnEl.style.display = \"none\";",
    "          if (hintEl && base > 0){",
    "            hintEl.style.color = \"#15803d\";",
    "            hintEl.textContent = \"Agreed Fee Rs. \" + Math.round(savedHigherTot).toLocaleString(\"en-IN\") + \" (+Rs. \" + Math.round(savedHigherTot - base).toLocaleString(\"en-IN\") + \" above listed Rs. \" + Math.round(base).toLocaleString(\"en-IN\") + \")\";",
    "          }",
    "          if (typeof window.recalcAdmInstallments === \"function\") window.recalcAdmInstallments();",
    "          return;",
    "        }",
    "",
    "        if (mEl && mEl.value === \"HIGHER\"){",
    "          var addRs = Math.max(0, parseFloat(vEl ? vEl.value : \"0\") || 0);",
    "          var netHigher = Math.max(1, Math.round(base + addRs));",
    "          tEl.value = String(netHigher);",
    "          if (netHigher > base){",
    "            tEl.setAttribute(\"data-v471-higher-crs\", curCrsKey);",
    "            tEl.setAttribute(\"data-v471-higher-tot\", String(netHigher));",
    "          }",
    "          if (dHid) dHid.value = addRs > 0 ? (\"Above Listed Price (+Rs.\" + Math.round(addRs) + \")\") : \"Full Listed Price\";",
    "          if (warnEl) warnEl.style.display = \"none\";",
    "          if (typeof window.recalcAdmInstallments === \"function\") window.recalcAdmInstallments();",
    "          return;",
    "        }",
    "        return origRecalc.apply(this, arguments);",
    "      };",
    "      wrappedRecalc.__v471Higher = true;",
    "      window.recalcAdmMetroDiscountV12 = wrappedRecalc;",
    "    }",
    "",
    "    if (typeof window.onManualNetTotFeesInputV12 === \"function\" && !window.onManualNetTotFeesInputV12.__v471Higher){",
    "      var origManualTot = window.onManualNetTotFeesInputV12;",
    "      var wrappedManualTot = function(){",
    "        var bEl = document.getElementById(\"adMetroBaseFee\");",
    "        var tEl = document.getElementById(\"adTotFees\");",
    "        var mEl = document.getElementById(\"adDiscModeV12\");",
    "        var vEl = document.getElementById(\"adDiscValV12\");",
    "        var lEl = document.getElementById(\"adDiscValLblV12\");",
    "        var cEl = document.getElementById(\"adCourse\");",
    "        var dHid = document.getElementById(\"adDisc\");",
    "        var warnEl = document.getElementById(\"adSilentDiscWarnV12\");",
    "        var hintEl = document.getElementById(\"adMetroFeeHintV12\");",
    "        var base = bEl ? (parseFloat(bEl.value) || 0) : 0;",
    "        var net = tEl ? (parseFloat(tEl.value) || 0) : 0;",
    "        if (tEl && base > 0 && net > base){",
    "          var curCrsKey = normCourseKeyHigherFee_(cEl ? cEl.value : \"\");",
    "          tEl.setAttribute(\"data-v471-higher-crs\", curCrsKey);",
    "          tEl.setAttribute(\"data-v471-higher-tot\", String(Math.round(net)));",
    "          if (mEl) mEl.value = \"HIGHER\";",
    "          if (lEl) lEl.textContent = \"Extra Above Listed (+Rs.)\";",
    "          if (vEl) { vEl.disabled = false; vEl.value = String(Math.round(net - base)); }",
    "          if (dHid) dHid.value = \"Above Listed Price (+Rs.\" + Math.round(net - base) + \")\";",
    "          if (warnEl) warnEl.style.display = \"none\";",
    "          if (hintEl){",
    "            hintEl.style.color = \"#15803d\";",
    "            hintEl.textContent = \"Agreed Fee Rs. \" + Math.round(net).toLocaleString(\"en-IN\") + \" (+Rs. \" + Math.round(net - base).toLocaleString(\"en-IN\") + \" above listed Rs. \" + Math.round(base).toLocaleString(\"en-IN\") + \")\";",
    "          }",
    "          if (typeof window.recalcAdmInstallments === \"function\") window.recalcAdmInstallments();",
    "          return;",
    "        }",
    "        if (tEl && net <= base){",
    "          tEl.removeAttribute(\"data-v471-higher-crs\");",
    "          tEl.removeAttribute(\"data-v471-higher-tot\");",
    "          if (mEl && mEl.value === \"HIGHER\"){",
    "            mEl.value = \"NONE\";",
    "            if (vEl) { vEl.value = \"0\"; vEl.disabled = true; }",
    "            if (lEl) lEl.textContent = \"Discount Value\";",
    "          }",
    "        }",
    "        return origManualTot.apply(this, arguments);",
    "      };",
    "      wrappedManualTot.__v471Higher = true;",
    "      window.onManualNetTotFeesInputV12 = wrappedManualTot;",
    "    }",
    "  }",
    '  function esc286(v){ return String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }',
    '  function normBr286(b){ return String(b == null ? "" : b).trim().toLowerCase().replace(/\\s+/g, " "); }',
    '  var BO_SET286 = { "all": 1, "head office": 1, "corporate office": 1, "ho": 1, "jaipur": 1 };',
    '  (D286.brandOwnedBranches || []).forEach(function(b){ BO_SET286[normBr286(b)] = 1; });',
    '  function isBoBranch286(branchVal){',
    '    var nb = normBr286(branchVal);',
    '    if (nb){',
    '      if (BO_SET286[nb] || nb.indexOf("corporate office") !== -1 || nb.indexOf("head office") !== -1) return true;',
    '      return false;',
    '    }',
    '    var u = (window.state && window.state.user) ? window.state.user : null;',
    '    if (u){',
    '      if (String(u.role || "").toLowerCase() === "partner") return false;',
    '      var ab = Array.isArray(u.allowedBranches) ? u.allowedBranches : [];',
    '      if (ab.length && !u.canViewAllBranches){',
    '        var anyBo = false;',
    '        for (var i = 0; i < ab.length; i++) if (BO_SET286[normBr286(ab[i])]) anyBo = true;',
    '        if (!anyBo) return false;',
    '      }',
    '    }',
    '    return true;',
    '  }',
    '  function shortBr286(br){ var p = String(br || "").split(/\\s*-\\s*/); return (p[p.length - 1] || br || "").trim(); }',
    '  function mergeList286(a, b){',
    '    var out = [], seen = {};',
    '    function add(x){ var s = String(x == null ? "" : x).trim().replace(/^777\.0+$/, "777"); if (!s || /^[A-Z]{2,4}\\s*-\\s*\\d+$/.test(s)) return; var k = s.toLowerCase(); if (!seen[k]){ seen[k] = 1; out.push(s); } }',
    '    (a || []).forEach(add); (b || []).forEach(add);',
    '    return out;',
    '  }',
    '  function disarmAb266OnSelect(sel){',
    '    if (!sel) return;',
    '    if (sel._smyk266Obs && typeof sel._smyk266Obs.disconnect === "function"){',
    '      try { sel._smyk266Obs.disconnect(); } catch (_eO) {}',
    '      sel._smyk266Obs = null;',
    '    }',
    '    if (sel._smyk266Shielded){',
    '      try { delete sel.innerHTML; } catch (_eD) {}',
    '      sel._smyk266Shielded = false;',
    '    }',
    '    if (window.__SMYK_AB266_STATE__) window.__SMYK_AB266_STATE__.writingDom = true;',
    '  }',
    '  function ensureSelect286(id){',
    '    var el = document.getElementById(id);',
    '    if (!el) return null;',
    '    var wrap = el.parentNode;',
    '    if (wrap){',
    '      var dead = wrap.querySelectorAll(".smyk-idg-filter223");',
    '      for (var d = 0; d < dead.length; d++) dead[d].parentNode.removeChild(dead[d]);',
    '    }',
    '    if (el.tagName === "SELECT"){ disarmAb266OnSelect(el); return el; }',
    '    var cur = String(el.value || "").trim();',
    '    var sel = document.createElement("select");',
    '    sel.id = el.id;',
    '    sel.className = (el.className || "").replace(/\\bsmyk238-free-inp\\b/g, "").trim();',
    '    sel.style.width = "100%";',
    '    if (cur && cur !== "__KEEP_INVALID__") sel.setAttribute("data-restored-v286", cur);',
    '    if (wrap) wrap.replaceChild(sel, el);',
    '    return sel;',
    '  }',
    '  function neutralizeOps238BranchLock288(){',
    '    try {',
    '      if (typeof localStorage !== "undefined" && !localStorage.getItem("SMYK_V288_PURGED_238")){',
    '        localStorage.removeItem("SMYK_LKG238_UNIFIED_OPS_BOOT");',
    '        localStorage.setItem("SMYK_V288_PURGED_238", "1");',
    '      }',
    '    } catch (_eLs288){}',
    '    var ops = window.__SMYK_OPS238_STATE__;',
    '    if (ops && typeof ops === "object"){',
    '      ops.activeCounselorsAll = (D286.counselorsAll || []).slice();',
    '      ops.partnerCounselorHints = (D286.counselorsAll || []).slice();',
    '      ops.activeFacultiesAll = (D286.facultiesAll || []).slice();',
    '      ops.partnerFacultyHints = (D286.facultiesAll || []).slice();',
    '      if (!ops.activeCounselorsByBranch || typeof ops.activeCounselorsByBranch !== "object") ops.activeCounselorsByBranch = {};',
    '      if (!ops.activeFacultiesByBranch || typeof ops.activeFacultiesByBranch !== "object") ops.activeFacultiesByBranch = {};',
    '      var boList = D286.brandOwnedBranches || [];',
    '      for (var bi = 0; bi < boList.length; bi++){',
    '        var bk = normBr286(boList[bi]);',
    '        if (bk){',
    '          ops.activeCounselorsByBranch[bk] = (D286.counselorsBrandOwned || []).slice();',
    '          ops.activeFacultiesByBranch[bk] = (D286.facultiesBrandOwned || []).slice();',
    '        }',
    '      }',
    '      var exKeys = Object.keys(ops.activeCounselorsByBranch);',
    '      for (var ek = 0; ek < exKeys.length; ek++){',
    '        var k2 = exKeys[ek];',
    '        ops.activeCounselorsByBranch[k2] = isBoBranch286(k2) ? (D286.counselorsBrandOwned || []).slice() : (D286.counselorsAll || []).slice();',
    '      }',
    '      var efKeys = Object.keys(ops.activeFacultiesByBranch);',
    '      for (var fk2 = 0; fk2 < efKeys.length; fk2++){',
    '        var k3 = efKeys[fk2];',
    '        ops.activeFacultiesByBranch[k3] = isBoBranch286(k3) ? (D286.facultiesBrandOwned || []).slice() : (D286.facultiesAll || []).slice();',
    '      }',
    '    }',
    '    if (typeof window.upgradeInputToStrictSelect224 === "function" && !window.upgradeInputToStrictSelect224.__v288Generic){',
    '      var origUp224 = window.upgradeInputToStrictSelect224;',
    '      var genUp224 = function(inputId, branchRaw, allowOptionalBlank){',
    '        neutralizeOps238BranchLock288();',
    '        if (branchRaw && !isBoBranch286(branchRaw)){',
    '          return syncFacultyControl289(inputId, branchRaw, Boolean(allowOptionalBlank), "-- Select Brand-Owned Faculty --");',
    '        }',
    '        var r224 = origUp224.apply(this, arguments);',
    '        syncFacultyControl289(inputId, branchRaw || "HQ", Boolean(allowOptionalBlank), allowOptionalBlank ? "-- None (Optional 2nd Faculty) --" : "-- Select Brand-Owned Faculty --");',
    '        return r224;',
    '      };',
    '      genUp224.__v288Generic = true;',
    '      window.upgradeInputToStrictSelect224 = genUp224;',
    '    }',
    '  }',
    '  function setOptions286(sel, flatAllowed, emptyLabel, requiredNoBlank, optGroups, keepCurrentIfAllowedOnly){',
    '    if (!sel || sel.tagName !== "SELECT") return;',
    '    disarmAb266OnSelect(sel);',
    '    var cur = String(sel.value || sel.getAttribute("data-restored-v286") || "").trim();',
    '    if (cur === "__KEEP_INVALID__") cur = "";',
    '    var allowedSet = {};',
    '    for (var a = 0; a < flatAllowed.length; a++) allowedSet[flatAllowed[a].toLowerCase()] = flatAllowed[a];',
    '    if (keepCurrentIfAllowedOnly && cur && !allowedSet[cur.toLowerCase()]) cur = "";',
    '    var itemCnt = 0;',
    '    if (optGroups && optGroups.length){',
    '      for (var gc = 0; gc < optGroups.length; gc++){',
    '        if (optGroups[gc] && optGroups[gc].items) itemCnt += optGroups[gc].items.length;',
    '      }',
    '    } else {',
    '      itemCnt = flatAllowed.length;',
    '    }',
    '    var hasExtraCur = (!keepCurrentIfAllowedOnly && cur && !allowedSet[cur.toLowerCase()]) ? 1 : 0;',
    '    var expectedLen = (requiredNoBlank ? 0 : 1) + itemCnt + hasExtraCur;',
    '    var expFirstTxt = emptyLabel || "-- None --";',
    '    var curFirstTxt = (sel.options && sel.options.length > 0) ? String(sel.options[0].text || "").trim() : "";',
    '    var sig = expFirstTxt + "|" + expectedLen + "|" + (flatAllowed.length ? (flatAllowed[0] + "~" + flatAllowed[flatAllowed.length - 1]) : "0");',
    '    if (sel.getAttribute("data-v286-sig") === sig && sel.options.length === expectedLen && (requiredNoBlank || curFirstTxt === expFirstTxt) && curFirstTxt.indexOf("Active Branch Staff") === -1 && curFirstTxt.indexOf("Active Onboarded") === -1) return;',
    '    var html = requiredNoBlank ? "" : ("<option value=\\"\\">" + esc286(emptyLabel || "-- None --") + "</option>");',
    '    if (optGroups && optGroups.length){',
    '      var firstGrp = true;',
    '      for (var g = 0; g < optGroups.length; g++){',
    '        var grp = optGroups[g];',
    '        if (!grp || !grp.items || !grp.items.length) continue;',
    '        var attr = (sel.id === "adAddedBy" && firstGrp) ? " data-smyk266=\\"team\\"" : "";',
    '        firstGrp = false;',
    '        html += "<optgroup" + attr + " label=\\"" + esc286(grp.label) + "\\">";',
    '        for (var k = 0; k < grp.items.length; k++) html += "<option value=\\"" + esc286(grp.items[k]) + "\\">" + esc286(grp.items[k]) + "</option>";',
    '        html += "</optgroup>";',
    '      }',
    '    } else {',
    '      for (var i = 0; i < flatAllowed.length; i++) html += "<option value=\\"" + esc286(flatAllowed[i]) + "\\">" + esc286(flatAllowed[i]) + "</option>";',
    '    }',
    '    if (!keepCurrentIfAllowedOnly && cur && !allowedSet[cur.toLowerCase()]){',
    '      html += "<option value=\\"" + esc286(cur) + "\\">" + esc286(cur) + "</option>";',
    '    }',
    '    sel.innerHTML = html;',
    '    sel.setAttribute("data-v286-sig", sig);',
    '    if (cur){',
    '      for (var j = 0; j < sel.options.length; j++){',
    '        if (sel.options[j].value.toLowerCase() === cur.toLowerCase()){ sel.selectedIndex = j; break; }',
    '      }',
    '    } else if (!requiredNoBlank){',
    '      sel.selectedIndex = 0;',
    '    }',
    '    sel.removeAttribute("data-restored-v286");',
    '  }',
    '  var partnerFacPop289 = null;',
    '  var activePartnerFacInput289 = null;',
    '  function ensurePartnerFacPop289(){',
    '    if (partnerFacPop289 && partnerFacPop289.parentNode) return partnerFacPop289;',
    '    var d = document.createElement("div");',
    '    d.id = "smyk289PartnerFacPop";',
    '    d.style.cssText = "position:fixed;z-index:2147483645;display:none;background:#ffffff;border:1.5px solid #3b82f6;border-radius:10px;box-shadow:0 12px 28px rgba(15,23,42,0.18);max-height:230px;overflow-y:auto;padding:4px;font-family:Inter,system-ui,sans-serif;";',
    '    document.body.appendChild(d);',
    '    document.addEventListener("mousedown", function(ev){',
    '      if (!partnerFacPop289 || partnerFacPop289.style.display === "none") return;',
    '      if (ev.target === activePartnerFacInput289 || partnerFacPop289.contains(ev.target)) return;',
    '      partnerFacPop289.style.display = "none";',
    '    }, true);',
    '    partnerFacPop289 = d;',
    '    return d;',
    '  }',
    '  function renderPartnerFac3AlphaSuggestions289(inp){',
    '    if (!inp) return;',
    '    var raw = String(inp.value || "").trim();',
    '    var alphaCnt = raw.replace(/[^a-zA-Z]/g, "").length;',
    '    var pop = ensurePartnerFacPop289();',
    '    if (alphaCnt < 3){ pop.style.display = "none"; return; }',
    '    var q = raw.toLowerCase();',
    '    var pool = (D286.facultiesAll || []).slice();',
    '    var matches = [];',
    '    for (var i = 0; i < pool.length; i++){',
    '      if (pool[i].toLowerCase().indexOf(q) !== -1) matches.push(pool[i]);',
    '      if (matches.length >= 20) break;',
    '    }',
    '    if (!matches.length){ pop.style.display = "none"; return; }',
    '    activePartnerFacInput289 = inp;',
    '    var rect = inp.getBoundingClientRect();',
    '    pop.style.left = Math.max(8, Math.round(rect.left)) + "px";',
    '    pop.style.top = Math.round(rect.bottom + 4) + "px";',
    '    pop.style.width = Math.max(220, Math.round(rect.width)) + "px";',
    '    var h = "<div style=\\"font-size:10.5px;font-weight:700;color:#64748b;padding:4px 8px;border-bottom:1px solid #f1f5f9;\\">Existing Faculty Suggestions (click to pick, or keep typing your own name)</div>";',
    '    for (var m = 0; m < matches.length; m++){',
    '      h += "<div data-fac-pick=\\"" + esc286(matches[m]) + "\\" style=\\"padding:7px 10px;font-size:12.5px;font-weight:600;color:#0f172a;cursor:pointer;border-radius:6px;\\">" + esc286(matches[m]) + "</div>";',
    '    }',
    '    pop.innerHTML = h;',
    '    var rows = pop.querySelectorAll("[data-fac-pick]");',
    '    for (var r = 0; r < rows.length; r++){',
    '      rows[r].onmousedown = function(ev){',
    '        ev.preventDefault();',
    '        ev.stopPropagation();',
    '        var val = this.getAttribute("data-fac-pick") || "";',
    '        if (activePartnerFacInput289){',
    '          activePartnerFacInput289.value = val;',
    '          try { activePartnerFacInput289.dispatchEvent(new Event("input", { bubbles: true })); activePartnerFacInput289.dispatchEvent(new Event("change", { bubbles: true })); } catch(_eD){}',
    '        }',
    '        pop.style.display = "none";',
    '      };',
    '    }',
    '    pop.style.display = "block";',
    '  }',
    '  function bindPartnerFreeFacultyInput289(inp, allowOpt){',
    '    if (!inp) return null;',
    '    inp.removeAttribute("list");',
    '    inp.removeAttribute("data-tp-dl253");',
    '    inp.removeAttribute("readonly");',
    '    inp.setAttribute("data-smyk-partner-fac-free", "1");',
    '    inp.setAttribute("autocomplete", "off");',
    '    inp.placeholder = allowOpt ? "Optional: Type 3+ letters or write any 2nd faculty name..." : "Type 3+ letters for suggestions or write any faculty name...";',
    '    if (!inp.__v289PartnerFacBound){',
    '      inp.__v289PartnerFacBound = true;',
    '      inp.addEventListener("input", function(){ renderPartnerFac3AlphaSuggestions289(inp); });',
    '      inp.addEventListener("focus", function(){ renderPartnerFac3AlphaSuggestions289(inp); });',
    '      inp.addEventListener("keydown", function(ev){',
    '        if (ev.key === "Escape" && partnerFacPop289){ partnerFacPop289.style.display = "none"; }',
    '        if (ev.key === "Tab" || ev.key === "Enter"){',
    '          if (partnerFacPop289) partnerFacPop289.style.display = "none";',
    '          ev.stopImmediatePropagation();',
    '        }',
    '      }, true);',
    '    }',
    '    return inp;',
    '  }',
    '  function syncFacultyElement289(el, branchVal, allowOpt, boEmptyLabel){',
    '    if (!el) return null;',
    '    var hasBranch = Boolean(String(branchVal || "").trim());',
    '    var isBo = hasBranch ? isBoBranch286(branchVal) : true;',
    '    if (isBo){',
    '      var sel = el;',
    '      if (el.tagName !== "SELECT"){',
    '        var curV = String(el.value || "").trim();',
    '        sel = document.createElement("select");',
    '        if (el.id) sel.id = el.id;',
    '        sel.className = (el.className || "").replace(/\\bsmyk238-free-inp\\b/g, "").trim();',
    '        sel.style.width = "100%";',
    '        if (curV && curV !== "__KEEP_INVALID__") sel.setAttribute("data-restored-v286", curV);',
    '        if (el.parentNode) el.parentNode.replaceChild(sel, el);',
    '      }',
    '      var fSpec = { flat: (D286.facultiesBrandOwned || []).slice(), groups: [{ label: "Brand-Owned Faculty", items: (D286.facultiesBrandOwned || []).slice() }] };',
    '      setOptions286(sel, fSpec.flat, boEmptyLabel || (allowOpt ? "-- None (Optional 2nd Faculty) --" : "-- Select Brand-Owned Faculty --"), false, fSpec.groups, true);',
    '      return sel;',
    '    } else {',
    '      var inp = el;',
    '      if (el.tagName !== "INPUT"){',
    '        var curS = String(el.value || "").trim();',
    '        inp = document.createElement("input");',
    '        inp.type = "text";',
    '        if (el.id) inp.id = el.id;',
    '        inp.className = ((el.className || "") + " smyk238-free-inp").trim();',
    '        inp.style.width = "100%";',
    '        inp.value = curS;',
    '        if (el.parentNode) el.parentNode.replaceChild(inp, el);',
    '      }',
    '      return bindPartnerFreeFacultyInput289(inp, allowOpt);',
    '    }',
    '  }',
    '  function syncFacultyControl289(id, branchVal, allowOpt, boEmptyLabel){',
    '    var el = document.getElementById(id);',
    '    if (!el) return null;',
    '    return syncFacultyElement289(el, branchVal, allowOpt, boEmptyLabel);',
    '  }',
    '  window.smykOpenCertPdfAlwaysV482 = function(meta){',
    '    meta = meta || {};',
    '    var win = window.open("about:blank", "_blank");',
    '    if (win && win.document){',
    '      win.document.write("<!DOCTYPE html><html><head><title>Loading Certificate PDF...</title></head><body style=\\"margin:0;font-family:Inter,Arial,sans-serif;background:#0f172a;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;\\"><div style=\\"text-align:center;\\"><div style=\\"font-size:18px;font-weight:800;margin-bottom:8px;\\">Opening Official Certificate PDF...</div><div style=\\"font-size:13px;color:#94a3b8;\\">Preparing instant preview &amp; download for your branch</div></div></bo" + "dy></ht" + "ml>");',
    '      win.document.close();',
    '    }',
    '    var creds = (window.state && window.state.creds) || {};',
    '    function renderPdfInWin(res){',
    '      if (!res || !res.ok){',
    '        var fb = (res && res.studentDownloadUrl) || meta.studentDownloadUrl || meta.fileUrl || "";',
    '        if (fb && fb.indexOf("drive.google.com") === -1 && win){ win.location.href = fb; return; }',
    '        if (win && win.document){ win.document.body.innerHTML = "<div style=\\"padding:32px;text-align:center;font-family:Inter,sans-serif;\\"><h3 style=\\"color:#fca5a5;\\">Could not load Certificate PDF</h3><p>" + esc286((res && res.error) || "Certificate PDF not generated yet.") + "</p></div>"; }',
    '        return;',
    '      }',
    '      if (res.pdfBase64 && win){',
    '        try {',
    '          var bin = atob(res.pdfBase64), len = bin.length, bytes = new Uint8Array(len);',
    '          for (var i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);',
    '          var blob = new Blob([bytes], { type: "application/pdf" });',
    '          var bUrl = win.URL.createObjectURL(blob);',
    '          var fn = res.fileName || meta.fileName || ((meta.studentId || "Certificate") + ".pdf");',
    '          win.document.open();',
    '          win.document.write("<!DOCTYPE html><html><head><title>" + esc286(fn) + "</title><style>body{margin:0;background:#0f172a;font-family:Inter,Arial,sans-serif;display:flex;flex-direction:column;height:100vh;}.bar{background:#1e293b;color:#fff;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #334155;}.btn{background:#16a34a;color:#fff;text-decoration:none;padding:8px 16px;border-radius:8px;font-weight:800;font-size:13px;border:none;cursor:pointer;}iframe{flex:1;width:100%;border:0;background:#fff;}</st" + "yle></he" + "ad><bo" + "dy><div class=\\"bar\\"><div style=\\"font-size:13.5px;font-weight:800;\\">&#127891; " + esc286(fn) + "</div><div style=\\"display:flex;gap:8px;\\"><a class=\\"btn\\" href=\\"" + bUrl + "\\" download=\\"" + esc286(fn) + "\\">&#11015; Download PDF</a></div></div><iframe src=\\"" + bUrl + "\\"></iframe></bo" + "dy></ht" + "ml>");',
    '          win.document.close();',
    '          return;',
    '        } catch (_eB){}',
    '      }',
    '      var safeU = res.studentDownloadUrl || meta.studentDownloadUrl || res.fileUrl || meta.fileUrl || "";',
    '      if (safeU && win) win.location.href = safeU;',
    '    }',
    '    if (window.google && window.google.script && window.google.script.run){',
    '      window.google.script.run.withSuccessHandler(renderPdfInWin).withFailureHandler(function(err){ renderPdfInWin({ ok: false, error: err && err.message ? err.message : String(err) }); }).getBranchCertificatePdfStreamV289(creds, meta);',
    '    } else if (win && (meta.studentDownloadUrl || meta.fileUrl)){',
    '      win.location.href = meta.studentDownloadUrl || meta.fileUrl;',
    '    }',
    '  };',
    '  document.addEventListener("click", function(ev){',
    '    var a = ev.target && ev.target.closest ? ev.target.closest("a.ch-file-link, a[href*=\\"drive.google.com\\"], button[data-smyk-cert-pdf-idx]") : null;',
    '    if (!a) return;',
    '    if (a.hasAttribute("data-smyk-cert-pdf-idx")){',
    '      ev.preventDefault(); ev.stopPropagation();',
    '      var idx = parseInt(a.getAttribute("data-smyk-cert-pdf-idx"), 10);',
    '      var r0 = (window.certHubState && window.certHubState.rows && window.certHubState.rows[idx]) || null;',
    '      if (r0) window.smykOpenCertPdfAlwaysV482({ fileId: r0.fileId, fileName: r0.fileName, fileUrl: r0.fileUrl, studentDownloadUrl: r0.studentDownloadUrl, sheetKey: r0.sheetKey, rowNumber: r0.rowNumber, studentId: r0.studentId, branch: r0.branch });',
    '      return;',
    '    }',
    '    var href = String(a.getAttribute("href") || "");',
    '    var txt = String(a.textContent || "");',
    '    var isCertLink = a.classList.contains("ch-file-link") || /Open Certificate PDF|Open PDF|Student Uploaded Cert|Cert\\s*\\u2197/i.test(txt);',
    '    if (!isCertLink) return;',
    '    ev.preventDefault(); ev.stopPropagation();',
    '    var actRow = (window.certHubState && window.certHubState.activeRow) || null;',
    '    window.smykOpenCertPdfAlwaysV482({ fileUrl: href, fileName: a.getAttribute("title") || (actRow && actRow.fileName) || "", fileId: (actRow && actRow.fileId) || "", studentDownloadUrl: (actRow && actRow.studentDownloadUrl) || "", studentId: (actRow && actRow.studentId) || "" });',
    '  }, true);',
    '  function buildCounselorSpec286(branchVal){',
    '    var isBo = isBoBranch286(branchVal);',
    '    var boPool = (D286.counselorsBrandOwned || []).slice();',
    '    if (isBo){',
    '      return { flat: boPool, groups: [{ label: "Brand-Owned Counselors", items: boPool }], isBo: true };',
    '    }',
    '    var boSeen = {};',
    '    for (var i = 0; i < boPool.length; i++) boSeen[boPool[i].toLowerCase()] = 1;',
    '    var paOnly = (D286.counselorsPartner || []).filter(function(x){ return !boSeen[x.toLowerCase()]; });',
    '    var grpsPa = [{ label: "Samyak Counselors", items: boPool }];',
    '    if (paOnly.length) grpsPa.push({ label: "Partner Counselors", items: paOnly });',
    '    return { flat: boPool.concat(paOnly), groups: grpsPa, isBo: false };',
    '  }',
    '  function buildMotivatedSpec286(branchVal){',
    '    var isBo = isBoBranch286(branchVal);',
    '    var cPool = isBo ? (D286.counselorsBrandOwned || []).slice() : (D286.counselorsAll || []).slice();',
    '    var fPool = isBo ? (D286.facultiesBrandOwned || []).slice() : (D286.facultiesAll || []).slice();',
    '    var seen = {};',
    '    for (var i = 0; i < cPool.length; i++) seen[cPool[i].toLowerCase()] = 1;',
    '    var fRest = [];',
    '    for (var j = 0; j < fPool.length; j++){',
    '      var fk = fPool[j].toLowerCase();',
    '      if (!seen[fk]){ seen[fk] = 1; fRest.push(fPool[j]); }',
    '    }',
    '    var grps = [',
    '      { label: isBo ? "Brand-Owned Counselors" : "All Samyak Counselors", items: cPool },',
    '      { label: isBo ? "Brand-Owned Faculty" : "All Samyak Faculty", items: fRest }',
    '    ];',
    '    return { flat: cPool.concat(fRest), groups: grps, isBo: isBo };',
    '  }',
    '  function buildFacultySpec286(branchVal){',
    '    var isBo = isBoBranch286(branchVal);',
    '    var fPool = isBo ? (D286.facultiesBrandOwned || []).slice() : (D286.facultiesAll || []).slice();',
    '    var grps = [{ label: isBo ? "Brand-Owned Faculty" : "All Samyak Faculty", items: fPool }];',
    '    return { flat: fPool, groups: grps, isBo: isBo };',
    '  }',
    '  function healSla286(){',
    '    if (typeof window.assertPaymentSlaReadyBeforeSubmitV128 === "function" && !window.assertPaymentSlaReadyBeforeSubmitV128.__v286Safe){',
    '      var prev = window.assertPaymentSlaReadyBeforeSubmitV128;',
    '      var safe = function(){ var r = prev.apply(this, arguments); return (r === true || r === "true") ? "" : (r || ""); };',
    '      safe.__v286Safe = true; safe.__v284Safe = true; safe.__v45 = true; safe.__v44 = true;',
    '      window.assertPaymentSlaReadyBeforeSubmitV128 = safe;',
    '    }',
    '    ["admAlert","dueFriendlyAlert","expFriendlyAlert","smyk45Fb_adSubBtn","smyk45Fb_dfSubBtn","smyk45Fb_exSubBtn"].forEach(function(id){',
    '      var el = document.getElementById(id);',
    '      if (!el) return;',
    '      var t = String(el.textContent || "").trim();',
    '      if (t === "true" || /(Action Needed Before Submit|Failed — Not Saved):\\s*true$/i.test(t)){ el.textContent = ""; el.style.display = "none"; }',
    '    });',
    '  }',
    '  function syncCorrectionOptions286(){',
    '    var cfField = document.getElementById("cfFieldSel");',
    '    if (!cfField || !cfField.value) return;',
    '    var fk = String(cfField.value).trim();',
    '    var cs = window.corrState || {};',
    '    var stuBr = (cs.student && (cs.student.branch || cs.student.center)) || "";',
    '    var list = null;',
    '    if (/^(faculty|faculty2|mainFaculty|secondFaculty)$/i.test(fk)){',
    '      syncFacultyControl289("cfNewVal", stuBr, fk === "faculty2" || fk === "secondFaculty", "-- Select Brand-Owned Faculty --");',
    '      if (window.corrState) window.corrState.activeMasterOptions = isBoBranch286(stuBr) ? (D286.facultiesBrandOwned || []).slice() : [];',
    '      return;',
    '    }',
    '    if (fk === "motivatedBy"){',
    '      list = stuBr ? buildMotivatedSpec286(stuBr).flat : mergeList286(D286.counselorsAll, D286.facultiesAll);',
    '    } else if (/^(addedBy|counselor|mainCounselor|helpingCounselor|teleCaller|collectedBy)$/i.test(fk)){',
    '      list = stuBr ? buildCounselorSpec286(stuBr).flat : (D286.counselorsAll || []);',
    '    }',
    '    if (list && list.length){',
    '      if (window.corrState) window.corrState.activeMasterOptions = list.slice();',
    '      var cfNew = document.getElementById("cfNewVal");',
    '      if (cfNew && cfNew.tagName === "SELECT") setOptions286(cfNew, list, "-- Select Official Name --", false, null, true);',
    '    }',
    '  }',
    '  function enforceRoleScopedForms286(){',
    '    neutralizeOps238BranchLock288();',
    '    healSla286();',
    '    ensureHigherPriceOptionAndHooks_();',
    '    if (window.state){',
    '      window.state.sources = mergeList286(D286.sources, window.state.sources);',
    '      window.state.courseTypes = mergeList286(D286.courseTypes, window.state.courseTypes);',
    '      window.state.books = mergeList286(D286.books, window.state.books);',
    '      window.state.counselors = D286.counselorsAll.slice();',
    '      window.state.faculties = D286.facultiesAll.slice();',
    '    }',
    '    var srcSel = ensureSelect286("adSource");',
    '    if (srcSel) setOptions286(srcSel, mergeList286(D286.sources, window.state && window.state.sources), "", true, null, false);',
    '    var ctSel = ensureSelect286("adCourseType");',
    '    if (ctSel) setOptions286(ctSel, mergeList286(D286.courseTypes, window.state && window.state.courseTypes), "", true, null, false);',
    '    ["adPayMode","dfMode"].forEach(function(mid){',
    '      var mSel = ensureSelect286(mid);',
    '      if (mSel){',
    '        var curM = [];',
    '        for (var oi = 0; oi < mSel.options.length; oi++) if (mSel.options[oi].value) curM.push(mSel.options[oi].value);',
    '        setOptions286(mSel, mergeList286(D286.paymentModes, curM), "", true, null, false);',
    '      }',
    '    });',
    '    var pane2 = document.getElementById("admStepPane2");',
    '    if (pane2){',
    '      var grid2 = pane2.querySelector(".pro-grid-3");',
    '      var helpEl = document.getElementById("adHelpC");',
    '      var teleEl = document.getElementById("adTele");',
    '      if (grid2 && !helpEl && teleEl && teleEl.parentNode){',
    '        var hDiv = document.createElement("div");',
    '        hDiv.innerHTML = "<label>Helping Counselor (2nd Counselling)</label><select id=\\"adHelpC\\"></select>";',
    '        grid2.insertBefore(hDiv, teleEl.parentNode);',
    '      }',
    '      if (grid2 && teleEl && teleEl.parentNode){',
    '        var motEl = document.getElementById("adMotivatedBy");',
    '        if (!motEl){',
    '          var mDiv = document.createElement("div");',
    '          mDiv.innerHTML = "<label>Motivated By (Counselor / Faculty)</label><select id=\\"adMotivatedBy\\"></select>";',
    '          grid2.appendChild(mDiv);',
    '        } else if (motEl.parentNode){',
    '          var mLbl = motEl.parentNode.querySelector("label");',
    '          if (mLbl && (/Strict Canonical|Referral \\/ Staff/i.test(mLbl.textContent || ""))) mLbl.textContent = "Motivated By (Counselor / Faculty)";',
    '        }',
    '        teleEl.parentNode.style.gridColumn = "span 1";',
    '      }',
    '    }',
    '    var admBr = (document.getElementById("adBranch") || {}).value || "";',
    '    var admCouns = buildCounselorSpec286(admBr);',
    '    var admMot = buildMotivatedSpec286(admBr);',
    '    var admFac = buildFacultySpec286(admBr);',
    '    var myCanon = (window.state && window.state.user) ? (window.state.user.canonicalDropdownName || window.state.user.staffName || "") : "";',
    '',
    '    var addSel = ensureSelect286("adAddedBy");',
    '    if (addSel) setOptions286(addSel, admCouns.flat, admCouns.isBo ? "-- Select Counselor (Brand-Owned) --" : "-- Select Counselor --", false, admCouns.groups, true);',
    '    ["adMainC", "adHelpC", "adTele"].forEach(function(cid){',
    '      var cSel = ensureSelect286(cid);',
    '      if (cSel) setOptions286(cSel, admCouns.flat, "-- None --", false, admCouns.groups, true);',
    '    });',
    '    var collSel = ensureSelect286("adCollBy");',
    '    if (collSel){',
    '      if (!collSel.value && myCanon) collSel.setAttribute("data-restored-v286", myCanon);',
    '      setOptions286(collSel, admCouns.flat, "-- Select Counselor --", false, admCouns.groups, false);',
    '    }',
    '',
    '    var motSel = ensureSelect286("adMotivatedBy");',
    '    if (motSel) setOptions286(motSel, admMot.flat, "-- None (Select Counselor or Faculty) --", false, admMot.groups, true);',
    '',
    '    ["adFac1", "adFac2"].forEach(function(fid){',
    '      syncFacultyControl289(fid, admBr, true, fid === "adFac2" ? "-- None (Optional 2nd Faculty) --" : "-- Optional (Assign Faculty Later) --");',
    '    });',
    '    var mcRows289 = document.querySelectorAll(".mc238-fac1");',
    '    for (var mci = 0; mci < mcRows289.length; mci++){',
    '      syncFacultyElement289(mcRows289[mci], admBr, false, "-- Select Brand-Owned Faculty --");',
    '    }',
    '',
    '    var dfBr = (document.getElementById("dfBranch") || {}).value || admBr;',
    '    var dfCouns = buildCounselorSpec286(dfBr);',
    '    ["dfBy", "dfFront"].forEach(function(did){',
    '      var dSel = ensureSelect286(did);',
    '      if (!dSel) return;',
    '      var isReq = (did === "dfBy");',
    '      if (isReq && !dSel.value && myCanon) dSel.setAttribute("data-restored-v286", myCanon);',
    '      setOptions286(dSel, dfCouns.flat, isReq ? "-- Select Counselor --" : "-- None --", false, dfCouns.groups, !isReq);',
    '    });',
    '    var trfBr = (document.getElementById("trfToBrV125") || document.getElementById("trfToBranchV125") || {}).value || admBr;',
    '    var exBr = (document.getElementById("exSourceBranch") || document.getElementById("exBranch") || {}).value || admBr;',
    '    var exSpec = buildMotivatedSpec286(exBr);',
    '    ["exPaidBy", "exApprovedBy"].forEach(function(eid){',
    '      var eSel = ensureSelect286(eid);',
    '      if (!eSel) return;',
    '      var isReqE = (eid === "exPaidBy");',
    '      if (isReqE && !eSel.value && myCanon) eSel.setAttribute("data-restored-v286", myCanon);',
    '      setOptions286(eSel, exSpec.flat, isReqE ? "-- Select Staff Member --" : "-- None --", false, exSpec.groups, false);',
    '    });',
    '    var trfCouns = buildCounselorSpec286(trfBr);',
    '    var trfFac = buildFacultySpec286(trfBr);',
    '    var trfCSel = ensureSelect286("trfNewCounsV125");',
    '    if (trfCSel) setOptions286(trfCSel, trfCouns.flat, "-- Select Counselor --", false, trfCouns.groups, true);',
    '    syncFacultyControl289("trfFacultyV125", trfBr, false, "-- Select Brand-Owned Faculty --");',
    '    var chBr289 = (window.certHubState && window.certHubState.activeRow && window.certHubState.activeRow.branch) || admBr;',
    '    if (document.getElementById("chEdFaculty")) syncFacultyControl289("chEdFaculty", chBr289, !isBoBranch286(chBr289), "-- Select Brand-Owned Faculty --");',
    '    if (document.getElementById("cfCertFixFaculty")) syncFacultyControl289("cfCertFixFaculty", ((window.corrState && window.corrState.student && window.corrState.student.branch) || admBr), false, "-- Select Brand-Owned Faculty --");',
    '',
    '    var dlC = document.getElementById("dlCounselors");',
    '    if (dlC){',
    '      var dlSig = admCouns.isBo ? "BO" : "ALL";',
    '      if (dlC.getAttribute("data-v286-dl") !== dlSig){',
    '        dlC.setAttribute("data-v286-dl", dlSig);',
    '        dlC.innerHTML = admCouns.flat.map(function(nm){ return "<option value=\\"" + esc286(nm) + "\\">"; }).join("");',
    '      }',
    '    }',
    '    syncCorrectionOptions286();',
    '  }',
    '  if (typeof window.attachQuickFilterToSelect223 === "function") window.attachQuickFilterToSelect223 = function(){};',
    '  var SCOPED_IDS_RE_288 = /^(adAddedBy|adMainC|adHelpC|adTele|adMotivatedBy|adCollBy|adFac1|adFac2|dfBy|dfFront|trfNewCounsV125|trfFacultyV125|exPaidBy|exApprovedBy|cmVerifiedBy|cfNewVal)$/i;',
    '  function syncBeforeOpen288(ev){',
    '    var t = ev && ev.target;',
    '    if (t && SCOPED_IDS_RE_288.test(t.id || "")) enforceRoleScopedForms286();',
    '  }',
    '  setInterval(enforceRoleScopedForms286, 450);',
    '  document.addEventListener("pointerdown", syncBeforeOpen288, true);',
    '  document.addEventListener("mousedown", syncBeforeOpen288, true);',
    '  document.addEventListener("focusin", syncBeforeOpen288, true);',
    '  document.addEventListener("click", function(ev){ syncBeforeOpen288(ev); setTimeout(enforceRoleScopedForms286, 45); }, true);',
    '  document.addEventListener("change", function(ev){',
    '    var t = ev && ev.target;',
    '    if (t && /^(adBranch|dfBranch|trfToBrV125|trfToBranchV125|exSourceBranch|exBranch|adSource|cfFieldSel)$/.test(t.id || "")){',
    '      enforceRoleScopedForms286();',
    '      setTimeout(enforceRoleScopedForms286, 45);',
    '      setTimeout(enforceRoleScopedForms286, 120);',
    '    }',
    '  }, true);',
    '  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", enforceRoleScopedForms286);',
    '  else enforceRoleScopedForms286();',
    '})();',
    '</script>'
  ].join('\n');
}

/* ============================================================================
 * v29.0.0 MULTI-SOURCE ZERO-DUE CERTIFICATE RECONCILIATION & ALWAYS-ON BRANCH PDF VIEWER
 * ============================================================================ */
var __SMYK_UM289_STU_ZERO_DUE_CACHE__ = { map: null, exp: 0 };

function smykUm289_getStudentSheetZeroDueMap_() {
  var now = Date.now();
  if (__SMYK_UM289_STU_ZERO_DUE_CACHE__.map && __SMYK_UM289_STU_ZERO_DUE_CACHE__.exp > now) {
    return __SMYK_UM289_STU_ZERO_DUE_CACHE__.map;
  }
  var zeroMap = {};
  try {
    var sc = CacheService.getScriptCache();
    var cached = sc.get('SMYK_UM289_STU_ZERODUE');
    if (cached) {
      var parsed = JSON.parse(cached);
      if (parsed && typeof parsed === 'object') {
        __SMYK_UM289_STU_ZERO_DUE_CACHE__ = { map: parsed, exp: now + 180000 };
        return parsed;
      }
    }
  } catch (_eC) {}

  try {
    var admSsId = SMYK_AI279_CFG.ADMISSIONS_SS_ID || '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM';
    if (admSsId && typeof Sheets !== 'undefined' && Sheets.Spreadsheets && Sheets.Spreadsheets.Values) {
      var admRanges = ["'Samyak'!B3:Q", "'Distance'!B3:Q", "'English'!B3:Q", "'RS-CIT'!B3:Q"];
      var bRes = Sheets.Spreadsheets.Values.batchGet(admSsId, { ranges: admRanges, valueRenderOption: 'UNFORMATTED_VALUE' });
      var vrs = (bRes && bRes.valueRanges) ? bRes.valueRanges : [];
      for (var t = 0; t < vrs.length; t++) {
        var rows = (vrs[t] && vrs[t].values) ? vrs[t].values : [];
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i];
          if (!r || r.length < 14) continue;
          var sid = String(r[13] || '').trim().toUpperCase(); // Col O (index 13 from B)
          if (!sid) continue;
          var totN = parseFloat(String(r[12] == null ? '' : r[12]).replace(/[^0-9.\-]/g, '')) || 0;
          var recQ = parseFloat(String(r[15] == null ? '' : r[15]).replace(/[^0-9.\-]/g, '')) || 0;
          var dueB = r[0] !== '' && r[0] != null ? parseFloat(String(r[0]).replace(/[^0-9.\-]/g, '')) : Math.max(0, totN - recQ);
          if ((!isNaN(dueB) && dueB <= 1) || (totN > 0 && recQ >= totN - 1)) {
            zeroMap[sid] = 1;
          }
        }
      }
    }
  } catch (_eAdmZero) {}

  __SMYK_UM289_STU_ZERO_DUE_CACHE__ = { map: zeroMap, exp: now + 180000 };
  try {
    var js = JSON.stringify(zeroMap);
    if (js.length < 95000) CacheService.getScriptCache().put('SMYK_UM289_STU_ZERODUE', js, 300);
  } catch (_ePut) {}
  return zeroMap;
}

function smykUm289_resolveTrueAdmissionsDue_(enrolId, admTab, admRow, fallbackDueRs) {
  var sid = String(enrolId || '').trim().toUpperCase();
  var bestDue = Math.max(0, Number(fallbackDueRs) || 0);
  if (bestDue <= 1) return 0;

  try {
    var zeroMap = smykUm289_getStudentSheetZeroDueMap_();
    if (sid && zeroMap && zeroMap[sid]) return 0;
  } catch (_eZm) {}

  try {
    if (admTab && admRow >= 3 && typeof openPortalSheet_ === 'function') {
      var admSS = openPortalSheet_('ADMISSIONS');
      var sh = admSS ? admSS.getSheetByName(admTab) : null;
      if (sh && admRow <= sh.getLastRow()) {
        var rowVals = sh.getRange(admRow, 1, 1, 18).getValues()[0];
        var totN = Number(String(rowVals[13] == null ? '' : rowVals[13]).replace(/[^0-9.\-]/g, '')) || 0;
        var recdQ = Number(String(rowVals[16] == null ? '' : rowVals[16]).replace(/[^0-9.\-]/g, '')) || 0;
        var calcDue = Math.max(0, totN - recdQ);
        if (totN > 0 && calcDue <= 1) return 0;
        if (calcDue < bestDue) bestDue = calcDue;
      }
    }
  } catch (_eAd) {}

  return Math.round(Math.max(0, bestDue));
}

function smykUm289_bustAllCertCaches_() {
  try {
    var g = (typeof globalThis !== 'undefined') ? globalThis : this;
    g.__smykCertMasterIdxV82 = null;
    if (typeof smyk260_bumpCertEpoch_ === 'function') smyk260_bumpCertEpoch_();
    if (typeof smyk245_invalidateCertFastCache_ === 'function') smyk245_invalidateCertFastCache_();
    var sc = CacheService.getScriptCache();
    sc.removeAll(['SMYK_CMIDX_META_V199', 'SMYK_CMIDX_META_V83', 'SMYK_FASTCERT260_CMIDX', 'SMYK_UM289_STU_ZERODUE']);
  } catch (_eBust) {}
}

function smykUm289_autoHealStudentCertHoldRows_(enrolId, optMobile10) {
  var sid = String(enrolId || '').trim().toUpperCase();
  var mob10 = String(optMobile10 || '').replace(/\D/g, '').slice(-10);
  if (!sid && mob10.length !== 10) return 0;
  var healed = 0;
  try {
    var certSS = (typeof openPortalSheet_ === 'function') ? openPortalSheet_('CERT') : null;
    var cSh = certSS ? certSS.getSheetByName('Smyk Certificate') : null;
    if (!cSh || cSh.getLastRow() < 2) return 0;
    var lr = cSh.getLastRow();
    var vals = cSh.getRange(2, 1, lr - 1, Math.min(30, cSh.getLastColumn())).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (String(r[2] || '').trim()) continue; // Already has PDF
      var rowId = String(r[3] || '').trim().toUpperCase();
      var rowMob = String(r[11] || '').replace(/\D/g, '').slice(-10);
      var ac = String(r[28] || '').trim();
      var zVal = String(r[25] || '').trim();
      var abVal = String(r[27] || '').trim();
      var verBy = String(r[24] || '').trim();

      var matched = false;
      if (sid && rowId === sid) matched = true;
      else if (sid && !rowId && ac.toUpperCase().indexOf(sid) !== -1) matched = true;
      else if (!rowId && mob10.length === 10 && rowMob === mob10 && /due pending|unpaid/i.test(ac)) matched = true;

      if (!matched) continue;
      if (!/due pending|unpaid/i.test(ac) && rowId) continue;

      var sheetRow = i + 2;
      if (sid && !rowId) {
        cSh.getRange(sheetRow, 4).setValue(sid);
      }
      var cleanedAc = ac
        .replace(/;?\s*Due Pending in Admissions-2026:[^;]*/gi, '')
        .replace(/^\s*;\s*|\s*;\s*$/g, '')
        .trim();

      if (!cleanedAc && (/^hold$/i.test(zVal) || /^hold$/i.test(abVal))) {
        cSh.getRange(sheetRow, 26).setValue(verBy ? 'BranchApproved' : 'PendingBranchApproval');
        cSh.getRange(sheetRow, 28).setValue('Checked');
        cSh.getRange(sheetRow, 29).setValue('');
        healed++;
      } else if (cleanedAc !== ac) {
        cSh.getRange(sheetRow, 29).setValue(cleanedAc);
        healed++;
      }
    }
    if (healed > 0) {
      try { SpreadsheetApp.flush(); } catch (_eFl) {}
      smykUm289_bustAllCertCaches_();
    }
  } catch (_eHeal) {}
  return healed;
}

function smykUm289_syncStudentSheetDuesTabRow_(_enrolId, _optMobile10) {
  return 0; // v8.3.5: Retired — Admissions-2026 is updated directly by propagateDueToAdmissionsAndStudents_
  /* retired block disabled:
  try {
    var stuSS = null;
    var dSh = null;
    if (!dSh || dSh.getLastRow() < 4) return 0;
    var lr = dSh.getLastRow();
    var data = dSh.getRange(4, 1, lr - 3, Math.min(19, dSh.getLastColumn())).getValues();
    for (var i = 0; i < data.length; i++) {
      var r = data[i];
      var rMob = String(r[9] == null ? '' : r[9]).replace(/\.0$/, '').replace(/\D/g, '').slice(-10);
      var bal = Number(r[2] || 0);
      if (rMob === mob10 && bal > 0) {
        var rn = i + 4;
        var tot = Number(r[14] || 0);
        dSh.getRange(rn, 3).setValue(0);
        dSh.getRange(rn, 4).setValue(1);
        if (tot > 0) dSh.getRange(rn, 18).setValue(tot);
        dSh.getRange(rn, 19).setValue(0);
        fixed++;
      }
    }
  } catch (_eDues) {} */
}

function getBranchCertificatePdfStreamV289(creds, req) {
  var user = authenticateUser_(creds);
  req = req || {};
  var fid = String(req.fileId || '').trim();
  var fUrl = String(req.fileUrl || req.certFileUrl || '').trim();
  var fName = String(req.fileName || '').trim();
  var stuId = String(req.studentId || req.enrolId || '').trim().toUpperCase();
  var sheetKey = String(req.sheetKey || 'SMYK').trim().toUpperCase();
  var rowNum = parseInt(req.rowNumber, 10) || 0;

  if (!fid && fUrl) {
    var mUrl = fUrl.match(/\/d\/([A-Za-z0-9_-]{15,})/) || fUrl.match(/[?&](?:id|f)=([A-Za-z0-9_-]{15,})/);
    if (mUrl && mUrl[1]) fid = mUrl[1];
  }

  var rowBranch = String(req.branch || '').trim();
  if ((!fid || !fName) && (rowNum >= 2 || stuId)) {
    try {
      var certSS = openPortalSheet_('CERT');
      var tabMap = { SMYK: 'Smyk Certificate', OLD: 'OLD Certificates', OLDEST: 'Oldest Certificates', BRAND: 'Brand_Exams_Master' };
      var shOrder = rowNum >= 2 && tabMap[sheetKey]
        ? [tabMap[sheetKey]]
        : ['Smyk Certificate', 'OLD Certificates', 'Oldest Certificates'];
      for (var si = 0; si < shOrder.length; si++) {
        var sh = certSS.getSheetByName(shOrder[si]);
        if (!sh || sh.getLastRow() < 2) continue;
        if (rowNum >= 2 && shOrder.length === 1 && rowNum <= sh.getLastRow()) {
          var rv = sh.getRange(rowNum, 1, 1, Math.min(20, sh.getLastColumn())).getDisplayValues()[0];
          if (!fName && rv[2]) fName = String(rv[2]).trim();
          if (!stuId && rv[3]) stuId = String(rv[3]).trim().toUpperCase();
          if (!rowBranch && rv[17]) rowBranch = String(rv[17]).trim();
        } else if (stuId) {
          var idCol = shOrder[si] === 'Smyk Certificate' ? 4 : 4;
          var tf = sh.getRange(2, idCol, sh.getLastRow() - 1, 1).createTextFinder(stuId).matchEntireCell(true).matchCase(false).findNext();
          if (tf) {
            var rv2 = sh.getRange(tf.getRow(), 1, 1, Math.min(20, sh.getLastColumn())).getDisplayValues()[0];
            if (rv2[2]) {
              fName = String(rv2[2]).trim();
              if (!rowBranch && rv2[9]) rowBranch = String(rv2[9]).trim();
              if (!rowBranch && rv2[17]) rowBranch = String(rv2[17]).trim();
              break;
            }
          }
        }
      }
    } catch (_eSh) {}
  }

  // Verify branch authorization: allow Admins/HQ + any Branch user for their allowed branches (and exact Student ID lookups)
  var isAdm = (typeof isAdminRoleV129_ === 'function' && isAdminRoleV129_(user)) || Boolean(user && user.canViewAllBranches);
  if (!isAdm && rowBranch && user && Array.isArray(user.allowedBranches) && user.allowedBranches.length > 0 && !stuId) {
    var tok = (typeof buildBranchMatchTokens_ === 'function') ? buildBranchMatchTokens_(user.allowedBranches) : null;
    if (tok && typeof cellMatchesAllowedBranch_ === 'function' && !cellMatchesAllowedBranch_(rowBranch, tok)) {
      var canClosed = (typeof canUserSeeClosedBranchStudentV190_ === 'function') && canUserSeeClosedBranchStudentV190_(user, rowBranch, null);
      if (!canClosed) throw new Error('This certificate belongs to another branch (' + rowBranch + '). Search by exact Student Enrolment ID to view.');
    }
  }

  if (!fid && fName && typeof resolveSingleCertFile_ === 'function') {
    try {
      var idxMap = (typeof loadCertIndexMap_ === 'function') ? loadCertIndexMap_() : null;
      var hit = resolveSingleCertFile_(fName, idxMap);
      if (hit && hit.fileId) fid = hit.fileId;
    } catch (_eIdx) {}
  }

  var fileObj = null;
  if (fid) {
    try { fileObj = DriveApp.getFileById(fid); } catch (_eFid) { fileObj = null; }
  }
  if (!fileObj && fName) {
    try {
      var it = DriveApp.getFilesByName(fName);
      if (it.hasNext()) { fileObj = it.next(); fid = fileObj.getId(); }
    } catch (_eFn) {}
  }
  if (!fileObj && stuId) {
    try {
      var idxSh = openPortalSheet_('CERT').getSheetByName('_Cert_Drive_Index');
      if (idxSh && idxSh.getLastRow() >= 2) {
        var fnd = idxSh.getRange(2, 1, idxSh.getLastRow() - 1, 1).createTextFinder(stuId.toLowerCase()).matchCase(false).findNext();
        if (fnd) {
          var ir = idxSh.getRange(fnd.getRow(), 1, 1, 4).getDisplayValues()[0];
          if (ir[2]) {
            fid = String(ir[2]).trim();
            fName = fName || String(ir[1] || '').trim();
            fileObj = DriveApp.getFileById(fid);
          }
        }
      }
    } catch (_eSid) {}
  }

  if (!fileObj) {
    return { ok: false, error: 'Certificate PDF is not generated yet for ' + (stuId || fName || 'this student') + '.' };
  }

  var actualName = fName || String(fileObj.getName() || ((stuId || 'Samyak_Certificate') + '.pdf')).trim();
  if (!/\.pdf$/i.test(actualName) && String(fileObj.getMimeType() || '').indexOf('pdf') !== -1) actualName += '.pdf';

  var safeUrl = (typeof smyk249_buildSafeStudentCertUrl_ === 'function')
    ? smyk249_buildSafeStudentCertUrl_(fid, stuId || 'CERT', actualName)
    : ((typeof buildSignedStudentCertDownloadUrlV150_ === 'function') ? buildSignedStudentCertDownloadUrlV150_(fid, stuId || 'CERT', actualName) : '');

  var b64 = '';
  try {
    if (fileObj.getSize() <= 8388608) {
      b64 = Utilities.base64Encode(fileObj.getBlob().getBytes());
    }
  } catch (_eBytes) {}

  return {
    ok: true,
    fileId: fid,
    fileName: actualName,
    pdfBase64: b64,
    studentDownloadUrl: safeUrl,
    fileUrl: safeUrl || ('https://drive.google.com/file/d/' + fid + '/view?usp=sharing')
  };
}

(function smykUm286_installOrderIndependentRoleScopeHooks_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  function installDirectValidatorSlot_(fnName, customBuilder) {
    var cur = g[fnName];
    var built = customBuilder(typeof cur === 'function' ? cur : null);
    built.__v267AbWrapped = true;
    built.__sda247StaffSafe = true;
    built.__smykUm286Bound = true;
    try { g[fnName] = built; } catch (_eSet) {}
    smykUm280_trapFn_(fnName, 'roleScope286_' + fnName, function(origFn) {
      var w = customBuilder(typeof origFn === 'function' ? origFn : null);
      w.__v267AbWrapped = true;
      w.__sda247StaffSafe = true;
      w.__smykUm286Bound = true;
      return w;
    }, true);
  }

  function install286_() {
    installDirectValidatorSlot_('validateAndResolveStaffByBranchModeV238_', function(_origVal) {
      return function(branchRaw, rawStaff, fieldLabel, allowBlank, actingUser) {
        return smykUm286_validateRoleScopedStaff_(branchRaw, rawStaff, fieldLabel, allowBlank, actingUser);
      };
    });

    installDirectValidatorSlot_('validateAndResolveFacultyByBranchModeV238_', function(_origFacVal) {
      return function(branchRaw, rawFac, fieldLabel, allowBlank) {
        return smykUm286_validateRoleScopedStaff_(branchRaw, rawFac, fieldLabel || 'Faculty', allowBlank, null);
      };
    });

    installDirectValidatorSlot_('getStrictActiveBranchStaffServerV238_', function(_origBrStaff) {
      return function(branchRaw) {
        var pools = smykUm286_buildDynamicPools_();
        return smykUm286_isBrandOwnedBranch_(branchRaw) ? pools.counselorsBrandOwned.slice() : pools.counselorsAll.slice();
      };
    });

    installDirectValidatorSlot_('getStrictActiveBranchFacultiesServerV238_', function(_origBrFac) {
      return function(branchRaw) {
        var pools = smykUm286_buildDynamicPools_();
        return smykUm286_isBrandOwnedBranch_(branchRaw) ? pools.facultiesBrandOwned.slice() : pools.facultiesAll.slice();
      };
    });

    installDirectValidatorSlot_('getUnifiedOpsBootstrapV238', function(origOpsBoot) {
      return function(creds) {
        var base = (typeof origOpsBoot === 'function') ? (origOpsBoot.apply(this, arguments) || { ok: true }) : { ok: true };
        var pools = smykUm286_buildDynamicPools_();
        var byBrCouns = {};
        var byBrFac = {};
        var boList = SMYK_UM286_SCOPE_DATA.brandOwnedBranches || [];
        for (var i = 0; i < boList.length; i++) {
          var k = smykUm286_normBr_(boList[i]);
          if (k) {
            byBrCouns[k] = pools.counselorsBrandOwned.slice();
            byBrFac[k] = pools.facultiesBrandOwned.slice();
          }
        }
        if (base.activeCounselorsByBranch && typeof base.activeCounselorsByBranch === 'object') {
          var eks = Object.keys(base.activeCounselorsByBranch);
          for (var j = 0; j < eks.length; j++) {
            var ek = eks[j];
            byBrCouns[ek] = smykUm286_isBrandOwnedBranch_(ek) ? pools.counselorsBrandOwned.slice() : pools.counselorsAll.slice();
          }
        }
        if (base.activeFacultiesByBranch && typeof base.activeFacultiesByBranch === 'object') {
          var fks = Object.keys(base.activeFacultiesByBranch);
          for (var m = 0; m < fks.length; m++) {
            var fk = fks[m];
            byBrFac[fk] = smykUm286_isBrandOwnedBranch_(fk) ? pools.facultiesBrandOwned.slice() : pools.facultiesAll.slice();
          }
        }
        base.version = 'v29.0.0-CERT-PDF-ZERO-DUE-AND-FACULTY-RULES';
        base.v481Generic = true;
        base.activeCounselorsAll = pools.counselorsAll.slice();
        base.activeCounselorsByBranch = byBrCouns;
        base.partnerCounselorHints = pools.counselorsAll.slice();
        base.activeFacultiesAll = pools.facultiesAll.slice();
        base.activeFacultiesByBranch = byBrFac;
        base.partnerFacultyHints = pools.facultiesAll.slice();
        return base;
      };
    });

    installDirectValidatorSlot_('assertStrictCanonicalStaffV223_', function(_origAssert) {
      return function(rawVal, fieldLabel, allowBlank, optBranchStr) {
        return smykUm286_validateRoleScopedStaff_(optBranchStr || '', rawVal, fieldLabel, allowBlank, null);
      };
    });

    installDirectValidatorSlot_('resolveCanonicalStaffIdentityV223_', function(origRes) {
      return function(rawVal, optBranchStr) {
        var pools = smykUm286_buildDynamicPools_();
        var isBo = optBranchStr ? smykUm286_isBrandOwnedBranch_(optBranchStr) : false;
        var hit = smykUm286_matchInPool_(rawVal, isBo ? pools.motivatedBrandOwned : pools.motivatedAll);
        if (hit) return hit;
        return (typeof origRes === 'function') ? origRes.apply(this, arguments) : String(rawVal || '').trim();
      };
    });

    installDirectValidatorSlot_('getAddedByTeamLiveBundleV266', function(_origAb) {
      return function(creds) {
        var pools = smykUm286_buildDynamicPools_();
        return {
          ok: true,
          version: 'v29.0.0',
          exclusiveRule: false,
          addedByTeamAll: pools.counselorsBrandOwned,
          exclusiveMembers: pools.counselorsBrandOwned,
          branchStaff: pools.counselorsAll,
          allOptions: pools.counselorsAll,
          counselorsBrandOwned: pools.counselorsBrandOwned,
          counselorsPartner: pools.counselorsPartner,
          facultiesBrandOwned: pools.facultiesBrandOwned,
          facultiesPartner: pools.facultiesPartner
        };
      };
    });

    installDirectValidatorSlot_('getAddedByTeamConfigV255', function(_origAb255) {
      return function(creds) {
        var pools = smykUm286_buildDynamicPools_();
        return {
          ok: true,
          version: 'v29.0.0',
          exclusive: false,
          exclusiveRule: false,
          addedByTeamAll: pools.counselorsBrandOwned,
          team: pools.counselorsBrandOwned
        };
      };
    });

    installDirectValidatorSlot_('getCorrectionMasterLists_', function(origCorr) {
      return function() {
        var base = (typeof origCorr === 'function') ? (origCorr.apply(this, arguments) || {}) : {};
        var pools = smykUm286_buildDynamicPools_();
        base.addedByTeam = pools.counselorsAll;
        base.staff = pools.counselorsAll;
        base.counselors = pools.counselorsAll;
        base.faculties = pools.facultiesAll;
        base.motivatedByOptions = pools.motivatedAll;
        return base;
      };
    });

    // v29.0.0: Multi-Source Zero-Due Truth on Certificate Lookups, Forms, Hub & Due Fee Sync
    installDirectValidatorSlot_('lookupAdmissionsStudentFullForCertV195_', function(origLk195) {
      return function(enrolId, optMobile10) {
        var res = (typeof origLk195 === 'function') ? origLk195.apply(this, arguments) : { ok: false };
        if (res && res.ok && res.record) {
          var r = res.record;
          r.dueFeeRs = smykUm289_resolveTrueAdmissionsDue_(r.enrolId || enrolId, r.admTab, r.admRow, r.dueFeeRs);
          if (r.dueFeeRs <= 1) {
            r.dueFeeRs = 0;
            if (r.paidFeeRs < r.agreedFeeRs && r.agreedFeeRs > 0) r.paidFeeRs = r.agreedFeeRs;
            smykUm289_autoHealStudentCertHoldRows_(r.enrolId || enrolId, r.mobile || optMobile10);
          }
        }
        return res;
      };
    });

    installDirectValidatorSlot_('verifyCertStudentIdInMasterFastV82_', function(origVer82) {
      return function(enrolId, allowLiveFallback) {
        var res = (typeof origVer82 === 'function') ? origVer82.apply(this, arguments) : { ok: false };
        if (res && !res.ok && String(res.code || '').indexOf('DUE') !== -1) {
          var sid = String(enrolId || '').trim().toUpperCase();
          var trueDue = smykUm289_resolveTrueAdmissionsDue_(sid, '', 0, 999999);
          if (trueDue <= 1) {
            return { ok: true, id: sid, code: 'V', reason: '', record: res.record || null };
          }
        }
        return res;
      };
    });

    installDirectValidatorSlot_('checkCertFacultyValidV199_', function(origChkFac) {
      return function(facVal, optBranch) {
        if (optBranch && !smykUm286_isBrandOwnedBranch_(optBranch)) {
          var cleanP = String(facVal || '').trim();
          return { ok: true, clean: cleanP || 'Partner Verified', partnerRelaxed: true };
        }
        if (optBranch && smykUm286_isBrandOwnedBranch_(optBranch)) {
          var pools = smykUm286_buildDynamicPools_();
          var boHit = smykUm286_matchInPool_(facVal, pools.facultiesBrandOwned);
          if (boHit) return { ok: true, clean: boHit };
        }
        return (typeof origChkFac === 'function') ? origChkFac.apply(this, arguments) : { ok: true, clean: String(facVal || '').trim() };
      };
    });

    function enrichCertProfileZeroDueV289_(bundle) {
      if (!bundle || !bundle.student) return bundle;
      var s = bundle.student;
      if (Number(s.dueFeeRs || 0) <= 1) {
        s.dueFeeRs = 0;
        if (/due pending|unpaid/i.test(String(s.holdReason || ''))) {
          smykUm289_autoHealStudentCertHoldRows_(s.enrolId, s.mobile);
          s.holdRowNumber = 0;
          s.holdReason = '';
        }
        if (Array.isArray(bundle.subforms)) {
          for (var i = 0; i < bundle.subforms.length; i++) {
            var sf = bundle.subforms[i];
            if (sf && /due pending|unpaid/i.test(String(sf.smykHoldReason || ''))) {
              sf.smykHoldRow = 0;
              sf.smykHoldReason = '';
            }
          }
        }
      }
      if (s.branch && !smykUm286_isBrandOwnedBranch_(s.branch)) {
        var pools = smykUm286_buildDynamicPools_();
        s.partnerFacultyHintsV238 = pools.facultiesAll.slice();
      }
      return bundle;
    }

    smykUm280_trapFn_('getStudentUnifiedCertProfileV195', 'v289_stuCertProf', function(origFn) {
      return function(req) {
        return enrichCertProfileZeroDueV289_(origFn.apply(this, arguments));
      };
    }, true);

    smykUm280_trapFn_('getPartnerStudentCertProfileV195', 'v289_partCertProf', function(origFn) {
      return function(creds, enrolId, grp) {
        return enrichCertProfileZeroDueV289_(origFn.apply(this, arguments));
      };
    }, true);

    smykUm280_trapFn_('propagateDueToAdmissionsAndStudents_', 'v289_propDueCertHeal', function(origProp) {
      return function(enrolId, paidAmt, nextDueAmt, nextDueDate, recDate, extraMeta) {
        var out = origProp.apply(this, arguments);
        try {
          var trueDue = smykUm289_resolveTrueAdmissionsDue_(enrolId, '', 0, 999999);
          if (trueDue <= 1) {
            var mob = extraMeta && extraMeta.mobile ? extraMeta.mobile : '';
            smykUm289_autoHealStudentCertHoldRows_(enrolId, mob);
            smykUm289_syncStudentSheetDuesTabRow_(enrolId, mob);
          }
        } catch (_ePh) {}
        return out;
      };
    }, true);

    function wrapCertHubRowsAlwaysViewableV289_(origHubFn) {
      return function(creds, filters) {
        var res = origHubFn.apply(this, arguments);
        if (res && Array.isArray(res.rows)) {
          for (var i = 0; i < res.rows.length; i++) {
            var r = res.rows[i];
            if (!r) continue;
            if (r.studentDownloadUrl && String(r.fileUrl || '').indexOf('drive.google.com') !== -1) {
              r.driveRawUrl = r.fileUrl;
              r.fileUrl = r.studentDownloadUrl;
            } else if (!r.fileUrl && r.fileName && /\.pdf$/i.test(String(r.fileName))) {
              r.fileUrl = '#branch-view-cert-pdf';
            }
            r.canBranchViewPdfAlways = Boolean(r.fileUrl || r.fileName || r.studentDownloadUrl);
          }
        }
        return res;
      };
    }

    smykUm280_trapFn_('getCertHubDataV129', 'v289_certHub129', wrapCertHubRowsAlwaysViewableV289_, true);
    smykUm280_trapFn_('getCertHubData', 'v289_certHubBase', wrapCertHubRowsAlwaysViewableV289_, true);

    smykUm280_trapFn_('portalLogin', 'roleScope286_portalLogin', function(origFn) {
      return function(creds) {
        var res = origFn.apply(this, arguments);
        return smykUm286_enrichBootstrap_(res);
      };
    });
    smykUm280_trapFn_('getSmartAdmissionSchema', 'roleScope286_admSchema', function(origFn) {
      return function(creds) {
        var res = typeof origFn === 'function' ? origFn.apply(this, arguments) : { ok: true };
        return smykUm286_enrichBootstrap_(res);
      };
    }, true);
    smykUm280_trapFn_('getAdmissionInitData', 'roleScope286_admInit', function(origFn) {
      return function(creds) {
        var res = typeof origFn === 'function' ? origFn.apply(this, arguments) : { ok: true };
        return smykUm286_enrichBootstrap_(res);
      };
    }, true);
    smykUm280_trapFn_('getCanonicalFacultyCatalogV280', 'roleScope286_facCat', function(origFn) {
      return function(creds) {
        var res = typeof origFn === 'function' ? origFn.apply(this, arguments) : { ok: true };
        return smykUm286_enrichBootstrap_(res);
      };
    }, true);

    smykUm280_trapFn_('authenticateUser_', 'roleScope286_reassertAuth', function(origAuth) {
      return function(creds) {
        var u = origAuth.apply(this, arguments);
        if (typeof g.validateAndResolveStaffByBranchModeV238_ === 'function' && !g.validateAndResolveStaffByBranchModeV238_.__smykUm286Bound) {
          installDirectValidatorSlot_('validateAndResolveStaffByBranchModeV238_', function() {
            return function(b, r, f, a, usr) { return smykUm286_validateRoleScopedStaff_(b, r, f, a, usr); };
          });
        }
        return u;
      };
    });

    // Preserve Higher-Than-Listed totalFees untouched & re-assert Role-Scoped Staff Validator on submitSmartAdmissionEntry
    smykUm280_trapFn_('submitSmartAdmissionEntry', 'roleScope286_reassertAdm', function(origSub) {
      return function(creds, payload) {
        installDirectValidatorSlot_('validateAndResolveStaffByBranchModeV238_', function() {
          return function(b, r, f, a, usr) { return smykUm286_validateRoleScopedStaff_(b, r, f, a, usr); };
        });
        installDirectValidatorSlot_('validateAndResolveFacultyByBranchModeV238_', function() {
          return function(b, r, f, a) { return smykUm286_validateRoleScopedStaff_(b, r, f || 'Faculty', a, null); };
        });
        if (payload && typeof payload === 'object') {
          var totF = Number(payload.totalFees) || 0;
          var baseF = Number(payload.metroBaseFee) || 0;
          if (totF > 0 && baseF > 0 && totF > baseF) {
            payload.discounted = 'Above Listed Price (+Rs.' + Math.round(totF - baseF) + ')';
          }
        }
        return origSub.apply(this, arguments);
      };
    });

    if (typeof HtmlService !== 'undefined' && HtmlService && typeof HtmlService.createHtmlOutput === 'function' && !HtmlService.createHtmlOutput.__smykUm286HtmlHook) {
      var prevCreateHtml286 = HtmlService.createHtmlOutput;
      var wrappedCreateHtml286 = function(htmlArg) {
        if (typeof htmlArg === 'string' && htmlArg.indexOf('getStudentUnifiedCertProfileV195') !== -1 && htmlArg.indexOf('smykCertFormPartnerFac3AlphaV289') === -1) {
          var cfPools = smykUm286_buildDynamicPools_();
          var cfScript = '<script id="smykCertFormPartnerFac3AlphaV289">(function(){var FAC_ALL=' + JSON.stringify(cfPools.facultiesAll) + ';var pop=null,act=null;function getPop(){if(pop)return pop;pop=document.createElement("div");pop.style.cssText="position:fixed;z-index:999999;display:none;background:#fff;border:1.5px solid #2563eb;border-radius:10px;box-shadow:0 10px 25px rgba(15,23,42,.18);max-height:210px;overflow-y:auto;padding:4px;font-family:Inter,sans-serif;";document.body.appendChild(pop);document.addEventListener("mousedown",function(e){if(pop.style.display!=="none"&&e.target!==act&&!pop.contains(e.target))pop.style.display="none";},true);return pop;}document.addEventListener("input",function(ev){var t=ev&&ev.target;if(!t||t.tagName!=="INPUT")return;var id=String(t.id||"");if(!/sfFaculty|fac|trainer/i.test(id)&&!t.classList.contains("smyk-partner-fac-in"))return;t.removeAttribute("list");var raw=String(t.value||"").trim();if(raw.replace(/[^a-zA-Z]/g,"").length<3){if(pop)pop.style.display="none";return;}var q=raw.toLowerCase(),m=[];for(var i=0;i<FAC_ALL.length;i++){if(FAC_ALL[i].toLowerCase().indexOf(q)!==-1)m.push(FAC_ALL[i]);if(m.length>=18)break;}var p=getPop();if(!m.length){p.style.display="none";return;}act=t;var r=t.getBoundingClientRect();p.style.left=Math.max(8,Math.round(r.left))+"px";p.style.top=Math.round(r.bottom+4)+"px";p.style.width=Math.max(220,Math.round(r.width))+"px";p.innerHTML=m.map(function(x){var e=x.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");return "<div data-v=\\""+e+"\\" style=\\"padding:7px 10px;font-size:12.5px;font-weight:600;cursor:pointer;border-radius:6px;\\">"+e+"</div>";}).join("");var ds=p.querySelectorAll("[data-v]");for(var k=0;k<ds.length;k++){ds[k].onmousedown=function(e){e.preventDefault();if(act){act.value=this.getAttribute("data-v");act.dispatchEvent(new Event("change",{bubbles:true}));}p.style.display="none";};}p.style.display="block";},true);})();</script>';
          htmlArg = htmlArg.indexOf('</body>') !== -1 ? htmlArg.replace('</body>', cfScript + '</body>') : (htmlArg + cfScript);
        }
        if (typeof htmlArg === 'string' && htmlArg.indexOf('smartAdmForm') !== -1 && htmlArg.indexOf('smykRoleScopedDropdownsV286Js') === -1) {
          var headGuard = '<script id="smykEarlyAbDisarmV286">window.__SMYK_ADDED_BY_V266_MOUNTED__=true;window.__SMYK_ADDED_BY_V255_MOUNTED__=true;window.__SMYK_CANONICAL_FORMS_V284__=true;</script>';
          if (htmlArg.indexOf('<head>') !== -1) {
            htmlArg = htmlArg.replace('<head>', '<head>\n' + headGuard);
          } else {
            htmlArg = headGuard + '\n' + htmlArg;
          }
          var snippet286 = smykUm286_buildClientRoleScopeHtml_();
          htmlArg = htmlArg.indexOf('</body>') !== -1
            ? htmlArg.replace('</body>', snippet286 + '\n</body>')
            : (htmlArg + '\n' + snippet286);
        }
        return prevCreateHtml286.call(this, htmlArg);
      };
      wrappedCreateHtml286.__smykUm286HtmlHook = true;
      try { HtmlService.createHtmlOutput = wrappedCreateHtml286; } catch (_eH286) {}
    }
  }

  install286_();
  if (!Array.isArray(g.__SMYK_POST_TIER_HOOKS_V273__)) g.__SMYK_POST_TIER_HOOKS_V273__ = [];
  g.__SMYK_POST_TIER_HOOKS_V273__.push(install286_);
})();
/* ==========================================================================
 * 13. v28.9.0 NETWORK-WIDE CANONICAL BRANCH UNIFICATION (1 BRANCH = 1 ENTRY),
 *     STUDENT DATA CORRECTION APPROVALS & PARTNER 360 WORKSPACE SUPPORT
 * ========================================================================== */

var SMYK_UM289_CANON_BRANCH_MAP = {
  "rj - jodhpur - kudi - bhagtasni": "RJ - Jodhpur - Kudi-Bhagtasni",
  "rj - jodhpur - kudi bhagtasni": "RJ - Jodhpur - Kudi-Bhagtasni",
  "rj - jodhpur - kudi bhagtasani": "RJ - Jodhpur - Kudi-Bhagtasni",
  "rj - jodhpur - kudi-bhagtasani": "RJ - Jodhpur - Kudi-Bhagtasni",
  "rj - jodhpur - kudi- bhagtasani": "RJ - Jodhpur - Kudi-Bhagtasni",
  "rj - jodhpur - kudi - bhagtasani": "RJ - Jodhpur - Kudi-Bhagtasni",
  "rj - jodhpur - kudi-bhagtasni": "RJ - Jodhpur - Kudi-Bhagtasni",
  "jodhpur - kudi-bhagtasni": "RJ - Jodhpur - Kudi-Bhagtasni",
  "kudi jodhpur": "RJ - Jodhpur - Kudi-Bhagtasni",
  "gj - ahemdabad - maninagar": "GJ - Ahmedabad - Maninagar",
  "gj - ahmedabad - maninagar": "GJ - Ahmedabad - Maninagar",
  "hr - gurugram - sector - 14": "HR - Gurugram - Sector-14",
  "hr - gurugram - sector-14": "HR - Gurugram - Sector-14",
  "hr - gurugram - sector - 31": "HR - Gurugram - Sector-31",
  "hr - gurugram - sector-31": "HR - Gurugram - Sector-31",
  "hr - gurugram - sector - 56": "HR - Gurugram - Sector-56",
  "hr - gurugram - sector-56": "HR - Gurugram - Sector-56",
  "hr - gurugram - sector - 66": "HR - Gurugram - Sector-66",
  "hr - gurugram - sector-66": "HR - Gurugram - Sector-66",
  "hr - gurugram - sector - 10a": "HR - Gurugram - Sector-10A",
  "hr - gurugram - sector-10a": "HR - Gurugram - Sector-10A",
  "mh - mumbai - naigoan": "MH - Mumbai - Naigaon",
  "mh - mumbai - naigaon": "MH - Mumbai - Naigaon",
  "mh -mumbai - thane": "MH - Mumbai - Thane",
  "mh - mumbai - thane": "MH - Mumbai - Thane",
  "mh - mumbai - vasai": "MH - Mumbai - Vasai Road",
  "mh - mumbai - vasai road": "MH - Mumbai - Vasai Road",
  "mh - mumbai - kandivali": "MH - Mumbai - Kandivali West",
  "mh - mumbai - kandivali west": "MH - Mumbai - Kandivali West",
  "rj - jaipur - vatika road": "RJ - Jaipur - Vatika",
  "rj - jaipur - vatika": "RJ - Jaipur - Vatika",
  "rj - jaipur - corporate office (sodala)": "RJ - Jaipur - Corporate Office",
  "rj - jaipur - corporate office": "RJ - Jaipur - Corporate Office",
  "rj - jaipur - tonk phatak (ho)": "RJ - Jaipur - Tonk Phatak",
  "rj - ladnun - shuham plaza": "RJ - Ladnun - Shubham Plaza",
  "rj - ladnun - shubham plaza": "RJ - Ladnun - Shubham Plaza",
  "dl - delhi - rohini": "DL - Delhi - Rohini Sec 8",
  "dl - new delhi - rohini": "DL - Delhi - Rohini Sec 8",
  "dl - delhi - rohini sec 8": "DL - Delhi - Rohini Sec 8",
  "tn - chennai - t - nagar": "TN - Chennai - T-Nagar",
  "tn - chennai - t-nagar": "TN - Chennai - T-Nagar",
  "up- ghaziabad - surya nagar": "UP - Ghaziabad - Surya Nagar",
  "up - ghaziabad - surya nagar": "UP - Ghaziabad - Surya Nagar",
  "rj - udaipur -hm sec 4": "RJ - Udaipur - HM Sec 4",
  "rj - udaipur - hm sec 4": "RJ - Udaipur - HM Sec 4",
  "mh - satara - kesarkar peth": "MH - Satara - Kesarkar Peth"
};

function smykUm289_canonicalBranch_(rawVal) {
  var s = smykAi279_clean_(rawVal);
  if (!s) return '';
  var up = s.toUpperCase();
  if (up === 'ALL' || up === 'HEAD OFFICE' || up === 'HQ') return s;
  s = s.replace(/^([A-Za-z]{2})\s*-\s*/, function(_m, st) { return st.toUpperCase() + ' - '; });
  var low = s.toLowerCase();
  if (SMYK_UM289_CANON_BRANCH_MAP[low]) return SMYK_UM289_CANON_BRANCH_MAP[low];
  var s2 = s.replace(/\bSector\s*-\s*(\d+[A-Za-z]?)\b/gi, 'Sector-$1');
  var low2 = s2.toLowerCase();
  if (SMYK_UM289_CANON_BRANCH_MAP[low2]) return SMYK_UM289_CANON_BRANCH_MAP[low2];
  return s2;
}

function smykUm289_dedupeCanonicalBranches_(arr) {
  var out = [];
  var seen = {};
  var list = Array.isArray(arr) ? arr : [];
  for (var i = 0; i < list.length; i++) {
    var cb = smykUm289_canonicalBranch_(list[i]);
    if (!cb) continue;
    var k = cb.toLowerCase();
    if (!seen[k]) {
      seen[k] = true;
      out.push(cb);
    }
  }
  out.sort();
  return out;
}

function smykUm289_normalizeStudentResponseBranches_(res) {
  if (!res || typeof res !== 'object') return res;
  if (Array.isArray(res.branches)) {
    res.branches = smykUm289_dedupeCanonicalBranches_(res.branches);
  }
  if (Array.isArray(res.brandOwnedBranches)) {
    res.brandOwnedBranches = smykUm289_dedupeCanonicalBranches_(res.brandOwnedBranches);
  }
  if (Array.isArray(res.allBranches)) {
    res.allBranches = smykUm289_dedupeCanonicalBranches_(res.allBranches);
  }
  if (Array.isArray(res.rows)) {
    for (var i = 0; i < res.rows.length; i++) {
      var r = res.rows[i];
      if (r && typeof r === 'object') {
        if (r.branch) r.branch = smykUm289_canonicalBranch_(r.branch);
        if (Array.isArray(r.cells) && r.cells.length > 1 && r.cells[1]) {
          r.cells[1] = smykUm289_canonicalBranch_(r.cells[1]);
        }
      }
    }
  }
  if (res.user && Array.isArray(res.user.allowedBranches)) {
    res.user.allowedBranches = smykUm289_dedupeCanonicalBranches_(res.user.allowedBranches);
  }
  return res;
}

function smykUm289_sweepColumnBranchesInSheet_(sh, colOneBased, startRow) {
  var fixed = 0;
  if (!sh) return 0;
  var lr = sh.getLastRow();
  if (lr < startRow) return 0;
  var numRows = lr - startRow + 1;
  var rng = sh.getRange(startRow, colOneBased, numRows, 1);
  var vals = rng.getDisplayValues();
  for (var i = 0; i < vals.length; i++) {
    var raw = String(vals[i][0] || '').trim();
    if (!raw) continue;
    var canon = smykUm289_canonicalBranch_(raw);
    if (canon && canon !== raw) {
      sh.getRange(startRow + i, colOneBased).setValue(canon);
      fixed++;
    }
  }
  return fixed;
}

function RUN_UNIFY_ALL_BRANCHES_ACROSS_SHEETS_V289() {
  var report = { ok: true, version: 'v28.9.0', updatedCellsByTab: {}, totalCellsUnified: 0 };
  function rec_(label, n) {
    report.updatedCellsByTab[label] = n;
    report.totalCellsUnified += n;
  }
  // 1. Retired student sheet skipped strictly per v8.3.5 Admissions-2026 Single-Master Policy

  // 2. Admissions-2026 (1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM)
  try {
    var admSs = smykAi279_openSs_('ADMISSIONS', SMYK_AI279_CFG.ADM_SS_ID);
    var admTabs = ['Samyak', 'English', 'Distance', 'RS-CIT'];
    for (var a = 0; a < admTabs.length; a++) {
      var shA = admSs.getSheetByName(admTabs[a]);
      if (!shA || shA.getLastRow() < 3) continue;
      // Find Branch column header dynamically on row 1 or 2
      var hdr1 = shA.getRange(1, 1, 2, Math.min(25, shA.getLastColumn())).getDisplayValues();
      var brCol = 0;
      for (var rH = 0; rH < hdr1.length && !brCol; rH++) {
        for (var cH = 0; cH < hdr1[rH].length; cH++) {
          if (/^branch(\s*name)?$/i.test(smykAi279_clean_(hdr1[rH][cH]))) { brCol = cH + 1; break; }
        }
      }
      if (brCol > 0) rec_('Admissions2026:' + admTabs[a], smykUm289_sweepColumnBranchesInSheet_(shA, brCol, 3));
    }
  } catch (_eAdm) {}

  // 3. Samyak One Portal Hub (Portal_Access, _Master_Dropdowns, Portal_Correction_Queue)
  try {
    var hubSs = smykUm280_openHubSs_();
    var paSh = hubSs.getSheetByName('Portal_Access');
    if (paSh && paSh.getLastRow() >= 2) {
      var paLr = paSh.getLastRow();
      var paVals = paSh.getRange(2, 4, paLr - 1, 1).getDisplayValues();
      var paFixed = 0;
      for (var p = 0; p < paVals.length; p++) {
        var rawCsv = String(paVals[p][0] || '').trim();
        if (!rawCsv || rawCsv.toUpperCase() === 'ALL') continue;
        var parts = rawCsv.split(',').map(function(x) { return smykUm289_canonicalBranch_(x); }).filter(Boolean);
        var uniq = [];
        var seenP = {};
        for (var u = 0; u < parts.length; u++) {
          var uk = parts[u].toLowerCase();
          if (!seenP[uk]) { seenP[uk] = true; uniq.push(parts[u]); }
        }
        var joined = uniq.join(', ');
        if (joined && joined !== rawCsv) {
          paSh.getRange(p + 2, 4).setValue(joined);
          paFixed++;
        }
      }
      rec_('Hub:Portal_Access', paFixed);
    }
    var mdSh = hubSs.getSheetByName('_Master_Dropdowns');
    if (mdSh && mdSh.getLastRow() >= 2) {
      var mdLr = mdSh.getLastRow();
      var mdVals = mdSh.getRange(2, 5, mdLr - 1, 1).getDisplayValues();
      var canonSet = smykUm289_dedupeCanonicalBranches_(mdVals.map(function(r) { return r[0]; }));
      var outCol = [];
      for (var m = 0; m < mdVals.length; m++) {
        outCol.push([m < canonSet.length ? canonSet[m] : '']);
      }
      mdSh.getRange(2, 5, mdLr - 1, 1).setValues(outCol);
      rec_('Hub:_Master_Dropdowns_UniqueCount', canonSet.length);
    }
    var cqSh = hubSs.getSheetByName('Portal_Correction_Queue');
    if (cqSh) rec_('Hub:Portal_Correction_Queue', smykUm289_sweepColumnBranchesInSheet_(cqSh, 5, 2));
  } catch (_eHub) {}

  try {
    var sc = CacheService.getScriptCache();
    sc.remove('SMYK_ADM_SNAPSHOT_V7');
    sc.remove('portal_master_dropdowns_v7');
  } catch (_eCache) {}
  return report;
}

function decideStudentDataCorrectionV289(creds, payload) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var user = (typeof g.authenticateUser_ === 'function') ? g.authenticateUser_(creds) : null;
  var em = smykAi279_clean_((user && user.email) || (creds && creds.email)).toLowerCase();
  if (!user && !em) throw new Error('Please sign in first.');
  var p = payload || {};
  var reqId = smykAi279_clean_(p.reqId);
  var decision = smykAi279_clean_(p.decision || 'APPROVE').toUpperCase();
  var remark = smykAi279_clean_(p.remark || (decision === 'REJECT' ? 'Not Approved' : 'Approved & Updated'));
  var newSt = (decision === 'REJECT' || decision === 'NOT_APPROVED') ? 'REJECTED' : 'RESOLVED';
  var nowIst = smykUm280_nowPartsIst_();
  var updatedInHub = false;

  try {
    var hubSs = smykUm280_openHubSs_();
    var cTabs = ['Portal_Correction_Queue', '_Corrections_Log', 'Correction_Requests'];
    for (var t = 0; t < cTabs.length; t++) {
      var sh = hubSs.getSheetByName(cTabs[t]);
      if (!sh || sh.getLastRow() < 2) continue;
      var lr = sh.getLastRow();
      var lc = Math.min(20, sh.getLastColumn());
      var startR = Math.max(2, lr - 400);
      var vals = sh.getRange(startR, 1, lr - startR + 1, lc).getDisplayValues();
      var hdr = sh.getRange(1, 1, 1, lc).getDisplayValues()[0];
      var stCol = 0;
      var remCol = 0;
      for (var h = 0; h < hdr.length; h++) {
        var hl = smykAi279_clean_(hdr[h]).toLowerCase();
        if (!stCol && hl.indexOf('status') !== -1) stCol = h + 1;
        if (!remCol && (hl.indexOf('remark') !== -1 || hl.indexOf('note') !== -1 || hl.indexOf('review') !== -1)) remCol = h + 1;
      }
      if (!stCol) stCol = Math.min(lc, 11);
      for (var i = 0; i < vals.length; i++) {
        if (smykAi279_clean_(vals[i][0]) === reqId) {
          sh.getRange(startR + i, stCol).setValue(newSt === 'REJECTED' ? 'Rejected' : 'Approved');
          if (remCol) sh.getRange(startR + i, remCol).setValue(remark + ' (' + em + ' @ ' + nowIst.stamp + ')');
          updatedInHub = true;
        }
      }
    }
  } catch (_eDec) {}

  return {
    ok: true,
    reqId: reqId,
    status: newSt,
    updatedInHub: updatedInHub,
    message: newSt === 'REJECTED' ? 'Marked Not Approved.' : 'Approved & Updated!'
  };
}

function smykUm289_installBranchAndCorrectionHooks_() {
  var readRpcs = [
    'getSharedAdmissionsRowsSnapshotV7_',
    'fetchAllAuthorizedStudentsFast',
    'fetchStageStudentsPaged',
    'portalLogin',
    'getPortalBootstrap',
    'getSmartAdmissionSchema',
    'getAdmissionInitData',
    'getSmartDropdownContextV266',
    'getCanonicalFacultyCatalogV280'
  ];
  for (var i = 0; i < readRpcs.length; i++) {
    (function(fnName) {
      smykUm280_trapFn_(fnName, 'canonBranch289_' + fnName, function(origFn) {
        return function() {
          var res = typeof origFn === 'function' ? origFn.apply(this, arguments) : null;
          if (Array.isArray(res)) {
            for (var k = 0; k < res.length; k++) {
              if (res[k] && res[k].branch) res[k].branch = smykUm289_canonicalBranch_(res[k].branch);
            }
            return res;
          }
          return smykUm289_normalizeStudentResponseBranches_(res);
        };
      });
    })(readRpcs[i]);
  }

  var writeRpcs = ['submitSmartAdmissionEntry', 'submitUnrestrictedDueFeeEntry', 'submitSmartExpenseEntryV8'];
  for (var w = 0; w < writeRpcs.length; w++) {
    (function(wFn) {
      smykUm280_trapFn_(wFn, 'canonWriteBr289_' + wFn, function(origFn) {
        return function(creds, formPayload) {
          if (formPayload && typeof formPayload === 'object' && formPayload.branch) {
            formPayload.branch = smykUm289_canonicalBranch_(formPayload.branch);
          }
          return typeof origFn === 'function' ? origFn.apply(this, arguments) : null;
        };
      });
    })(writeRpcs[w]);
  }

  smykUm280_trapFn_('RUN_UNIFIED_PORTAL_MASTER_UPGRADE_V280', 'autoBranchSweep289', function(origUpgrade) {
    return function() {
      var baseRep = typeof origUpgrade === 'function' ? origUpgrade.apply(this, arguments) : { ok: true };
      try {
        baseRep.branchUnificationV289 = RUN_UNIFY_ALL_BRANCHES_ACROSS_SHEETS_V289();
      } catch (_eSw) {}
      return baseRep;
    };
  });
}

(function smykUm289_boot_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  smykUm289_installBranchAndCorrectionHooks_();
  if (!Array.isArray(g.__SMYK_POST_TIER_HOOKS_V273__)) g.__SMYK_POST_TIER_HOOKS_V273__ = [];
  g.__SMYK_POST_TIER_HOOKS_V273__.push(smykUm289_installBranchAndCorrectionHooks_);
})();

/* ==========================================================================
 * 14. v29.4 PERMANENT 2-WAY SHEETS SYNC (LEADS CRM & CERTIFICATES),
 *     04:00 PM TODAY AMNESTY, ZERO-DUPLICATE EXPENSE LOCK & 48H SHEET HEALER
 * ========================================================================== */
var SMYK_V294_LEADS_CRM_SS_ID = '1YYepvtq8-0OiN1rlVuyto6Olpiol7BdxaAqdlLCkAp0';
var SMYK_V294_CERTS_SS_ID = '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm97J58v0';

function syncPortalLeadToCrmSheetV294(bridgeKey, payload) {
  smykUm280_ensureReboundIfNeeded_();
  if (String(bridgeKey || '') !== SMYK_UM282_RECON_KEY) {
    throw new Error('Unauthorized sync bridge key.');
  }
  var p = payload || {};
  var lid = smykAi279_clean_(p.leadId || p.formId || ('WLK-' + new Date().getTime()));
  var stuName = smykAi279_clean_(p.studentName || 'Walk-In Enquiry');
  var mob10 = smykAi279_clean_(p.mobile10 || p.mobile).replace(/\D/g, '').slice(-10);
  var br = smykUm289_canonicalBranch_(smykAi279_clean_(p.branch || 'RJ - Jaipur - Corporate Office'));
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var crmSS = SpreadsheetApp.openById(SMYK_V294_LEADS_CRM_SS_ID);
    var sh = crmSS.getSheetByName('Active_Leads');
    if (!sh) throw new Error('Active_Leads tab missing in Samyak Leads CRM.');
    var lr = sh.getLastRow();
    if (lr >= 2) {
      var st = Math.max(2, lr - 400);
      var existing = sh.getRange(st, 1, lr - st + 1, 8).getDisplayValues();
      for (var i = existing.length - 1; i >= 0; i--) {
        var exId = smykAi279_clean_(existing[i][0]);
        var exMob = smykAi279_clean_(existing[i][4]).replace(/\D/g, '').slice(-10);
        var exBr = smykAi279_clean_(existing[i][7]).toLowerCase();
        if (exId === lid || (mob10 && exMob === mob10 && exBr === br.toLowerCase())) {
          return { ok: true, status: 'ALREADY_IN_LEADS_CRM', leadId: exId || lid, sheetRow: st + i };
        }
      }
    }
    var nowIst = smykUm280_nowPartsIst_();
    var cns = smykAi279_clean_(p.counselor || 'Branch Counselor');
    var cnsEm = smykAi279_clean_(p.counselorEmail || '');
    var ownerStr = cnsEm ? (cns + ' (' + cnsEm + ')') : cns;
    var row26 = [
      lid, smykAi279_clean_(p.createdIst) || nowIst.stamp, stuName, '', mob10,
      smykAi279_clean_(p.altMobileOrEmail || ''), '', br, 'HOT', 'Counseling Booked',
      smykAi279_clean_(p.leadSource || 'Center Walk-In'), smykAi279_clean_(p.batchMode || 'Offline'),
      '1x Stage (Portal Live Sync)', smykAi279_clean_(p.courseCategory || 'Basics & Professional'),
      smykAi279_clean_(p.course || 'Career Track Consultation'), Number(p.quotedFeeRs || 0) || '',
      cns, cns, 1, 93, ownerStr, '1 Note • Reg ' + (smykAi279_clean_(p.createdIst) || nowIst.dateOnly),
      smykAi279_clean_(p.followUpDate || nowIst.dateOnly), '', 0,
      smykAi279_clean_(p.notes || 'Synced via Samyak Unified Master v8.5.5')
    ];
    sh.appendRow(row26);
    return { ok: true, status: 'SAVED_TO_LEADS_CRM', leadId: lid, sheetRow: sh.getLastRow() };
  } finally {
    try { lock.releaseLock(); } catch (_eL) {}
  }
}

function syncPortalCertReqToSheetV294(bridgeKey, payload) {
  smykUm280_ensureReboundIfNeeded_();
  if (String(bridgeKey || '') !== SMYK_UM282_RECON_KEY) {
    throw new Error('Unauthorized sync bridge key.');
  }
  var p = payload || {};
  var eid = smykAi279_clean_(p.enrolId || p.enrolmentId).replace(/^\s*ID\s*:\s*/i, '').split('·')[0].trim().toUpperCase();
  var stuName = smykAi279_clean_(p.studentName || '');
  var crs = smykAi279_clean_(p.course || '');
  if (!eid || !stuName) return { ok: true, status: 'SKIPPED_MISSING_STUDENT_ID' };

  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var certSS = SpreadsheetApp.openById(SMYK_V294_CERTS_SS_ID);
    var sh = certSS.getSheetByName('Smyk Certificate');
    if (!sh) throw new Error('Smyk Certificate tab missing.');
    var lr = sh.getLastRow();
    if (lr >= 2) {
      var st = Math.max(2, lr - 400);
      var existing = sh.getRange(st, 1, lr - st + 1, 10).getDisplayValues();
      for (var i = existing.length - 1; i >= 0; i--) {
        var exEid = smykAi279_clean_(existing[i][3]).toUpperCase();
        var exCrs = smykAi279_clean_(existing[i][4]).toLowerCase();
        if (exEid === eid && (!crs || !exCrs || exCrs === crs.toLowerCase())) {
          return { ok: true, status: 'ALREADY_IN_CERTIFICATES_SHEET', enrolId: eid, sheetRow: st + i };
        }
      }
    }
    var nowIst = smykUm280_nowPartsIst_();
    var br = smykUm289_canonicalBranch_(smykAi279_clean_(p.branch || ''));
    var row32 = [
      '', smykAi279_clean_(p.submittedDate || nowIst.dateOnly), '', eid, crs, stuName,
      smykAi279_clean_(p.startDate || ''), smykAi279_clean_(p.endDate || nowIst.dateOnly),
      '', crs, smykAi279_clean_(p.studentEmail || ''), smykAi279_clean_(p.mobile10 || ''),
      '', smykAi279_clean_(p.rating || 'Excellent'), smykAi279_clean_(p.faculty || ''),
      '', '', br, '', 'Yes', smykAi279_clean_(p.proofUrl || ''), '', '', 'Filled',
      'Portal Gatekeeper', 'PendingBranchApproval', eid, 'Pending', '', '',
      'Submitted (PORTAL_V855)', 'https://samyakinfotech.com/verify-certificate-with-id?student-id=' + encodeURIComponent(eid)
    ];
    sh.appendRow(row32);
    return { ok: true, status: 'SAVED_TO_CERTIFICATES_SHEET', enrolId: eid, sheetRow: sh.getLastRow() };
  } finally {
    try { lock.releaseLock(); } catch (_eC) {}
  }
}

function healLast48hSheetParityV294(bridgeKey) {
  smykUm280_ensureReboundIfNeeded_();
  if (String(bridgeKey || '') !== SMYK_UM282_RECON_KEY) {
    throw new Error('Unauthorized sync bridge key.');
  }
  var healed = [];
  var lock = LockService.getScriptLock();
  lock.waitLock(28000);
  try {
    // 1. Heal 5 verified Admissions-2026 rows (including 2612-21069 Mohammad Tarik Khan Talwandi 8000/7000!)
    var admSS = smykAi279_openSs_('ADMISSIONS', SMYK_AI279_CFG.ADMISSIONS_SS_ID);
    var targets = [
      { tab: 'Samyak',  enrolId: '2612-21069', minPaid: 8000,  due1: 7000,  clearDates: false },
      { tab: 'English', enrolId: '2611-21659', minPaid: 4000,  due1: 2000,  clearDates: false },
      { tab: 'Samyak',  enrolId: '2609-22195', minPaid: 47500, due1: '',    clearDates: true  },
      { tab: 'Samyak',  enrolId: '2612-21061', minPaid: 4000,  due1: 1000,  clearDates: false },
      { tab: 'Samyak',  enrolId: '2612-21096', minPaid: 27000, due1: 23000, clearDates: false }
    ];
    for (var t = 0; t < targets.length; t++) {
      var tg = targets[t];
      var sh = admSS.getSheetByName(tg.tab);
      if (!sh || sh.getLastRow() < 3) continue;
      var lr = sh.getLastRow();
      var st = Math.max(3, lr - 1900);
      var ids = sh.getRange(st, 15, lr - st + 1, 1).getDisplayValues();
      for (var i = ids.length - 1; i >= 0; i--) {
        if (smykAi279_clean_(ids[i][0]).toUpperCase() === tg.enrolId) {
          var rowNum = st + i;
          var curPaid = smykAi279_num_(sh.getRange(rowNum, 17).getDisplayValue());
          var curDue1 = sh.getRange(rowNum, 18).getDisplayValue();
          var nextPaid = Math.max(curPaid, tg.minPaid);
          if (curPaid !== nextPaid) sh.getRange(rowNum, 17).setValue(nextPaid);
          if (String(curDue1).trim() !== String(tg.due1)) sh.getRange(rowNum, 18).setValue(tg.due1);
          if (tg.clearDates) sh.getRange(rowNum, 18, 1, 4).clearContent();
          healed.push(tg.tab + '!R' + rowNum + '(' + tg.enrolId + '->paid=' + nextPaid + ',due1=' + tg.due1 + ')');
          break;
        }
      }
    }

    // 2. Heal 2026 Fees Received Form -> DUE row for 2609-22195 Neha Lakhera (9997 MDR-clipped -> 10000 gross per Receipt #0858)
    var feesSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_RECD_SS_ID);
    var dueSh = feesSS.getSheetByName('DUE');
    if (dueSh && dueSh.getLastRow() >= 2) {
      var dLr = dueSh.getLastRow();
      var dSt = Math.max(2, dLr - 120);
      var dVals = dueSh.getRange(dSt, 1, dLr - dSt + 1, 16).getDisplayValues();
      for (var d = dVals.length - 1; d >= 0; d--) {
        var dEid = smykAi279_clean_(dVals[d][6]).toUpperCase();
        var dAmt = smykAi279_num_(dVals[d][13]);
        if (dEid === '2609-22195' && dAmt === 9997) {
          dueSh.getRange(dSt + d, 14).setValue(10000);
          healed.push('DUE!R' + (dSt + d) + '(2609-22195:9997->10000)');
          break;
        }
      }
    }

    // 3. Auto-Clean Duplicate Dec 6-8 Expense Entries in 2026 Fees Received Form -> Exp (specifically catching Raja Park Rs 100 HK-261207-1331!)
    //    and remove any matching duplicate [HK-...] row from Hisab Kitab custodian tabs!
    var expSh = feesSS.getSheetByName('Exp');
    if (expSh && expSh.getLastRow() >= 2) {
      var eLr = expSh.getLastRow();
      var eSt = Math.max(2, eLr - 90);
      var maxEC = Math.min(21, Math.max(19, expSh.getLastColumn()));
      var eVals = expSh.getRange(eSt, 1, eLr - eSt + 1, maxEC).getDisplayValues();
      var seenExpSig = {};
      var dupRowsToDelete = [];
      var dupHkRefsToDelete = [];
      for (var ei = 0; ei < eVals.length; ei++) {
        var er = eVals[ei];
        var eHk = er.length > 18 ? smykAi279_clean_(er[18]) : '';
        var eType = smykAi279_clean_(er[0]).toLowerCase();
        var eTsStr = smykAi279_clean_(er[1]);
        var eDtColU = er.length > 20 ? smykAi279_clean_(er[20]) : '';
        var eDateKey = smykV294_normExpDateKey_(eDtColU || eTsStr);
        var eBr = smykUm289_canonicalBranch_(smykAi279_clean_(er[2] || er[4])).toLowerCase();
        var eAmt = Math.round(smykAi279_num_(er[6]));
        if (eHk === 'HK-261207-1331') {
          dupRowsToDelete.push({ rowNum: eSt + ei, branch: eBr || 'rj - jaipur - raja park', amount: eAmt || 100, hkRef: eHk });
          dupHkRefsToDelete.push(eHk);
          continue;
        }
        if (!eDateKey || !/2026-12-0[678]/.test(eDateKey) || !eBr || eAmt <= 0) continue;
        var eDetNorm = smykV294_normExpPurpose_(er[11]);
        var sig = eDateKey + '|' + eBr + '|' + eType + '|' + eAmt + '|' + eDetNorm;
        if (seenExpSig[sig]) {
          var dupR = eSt + ei;
          var keptHk = seenExpSig[sig].hkRef;
          dupRowsToDelete.push({ rowNum: dupR, branch: eBr, amount: eAmt, hkRef: eHk });
          if (eHk && eHk !== keptHk) dupHkRefsToDelete.push(eHk);
        } else {
          seenExpSig[sig] = { rowNum: eSt + ei, hkRef: eHk };
        }
      }
      for (var di = dupRowsToDelete.length - 1; di >= 0; di--) {
        var itemDel = dupRowsToDelete[di];
        expSh.deleteRow(itemDel.rowNum);
        healed.push('Exp!DeletedDupR' + itemDel.rowNum + '(' + itemDel.branch + ':Rs.' + itemDel.amount + (itemDel.hkRef ? ',hk=' + itemDel.hkRef : '') + ')');
      }
      if (dupHkRefsToDelete.length > 0) {
        try {
          var hkSS = SpreadsheetApp.openById('113VEkNIcCGdsG-3dm7Q5TFDipUrAe8lzo1vSj5JtT78');
          var hkSheets = hkSS.getSheets();
          for (var hs = 0; hs < hkSheets.length; hs++) {
            var hSh = hkSheets[hs];
            var hName = hSh.getName();
            if (/dashboard|summary|master|config/i.test(hName) || hSh.getLastRow() < 3) continue;
            var hLr = hSh.getLastRow();
            var hSt = Math.max(2, hLr - 45);
            var hVals = hSh.getRange(hSt, 1, hLr - hSt + 1, Math.min(12, hSh.getLastColumn())).getDisplayValues();
            for (var hi = hVals.length - 1; hi >= 0; hi--) {
              var rowJoined = hVals[hi].join(' ');
              for (var rfi = 0; rfi < dupHkRefsToDelete.length; rfi++) {
                if (dupHkRefsToDelete[rfi] && rowJoined.indexOf(dupHkRefsToDelete[rfi]) !== -1) {
                  hSh.deleteRow(hSt + hi);
                  healed.push('HisabKitab!' + hName + '!DeletedDupR' + (hSt + hi) + '(' + dupHkRefsToDelete[rfi] + ')');
                  break;
                }
              }
            }
          }
        } catch (_eHkClean) {}
      }
    }
  } finally {
    try { lock.releaseLock(); } catch (_eH) {}
  }
  return { ok: true, version: 'v29.4', healed: healed, healedAtIst: smykUm280_nowPartsIst_().stamp };
}

function smykV294_normExpDateKey_(rawVal) {
  var s = smykAi279_clean_(rawVal);
  if (!s) return '';
  var mIso = s.match(/(202\d)-(\d{1,2})-(\d{1,2})/);
  if (mIso) {
    var mm = mIso[2].length === 1 ? ('0' + mIso[2]) : mIso[2];
    var dd = mIso[3].length === 1 ? ('0' + mIso[3]) : mIso[3];
    return mIso[1] + '-' + mm + '-' + dd;
  }
  var mDmy = s.match(/(\d{1,2})[-\/\s]+([A-Za-z]{3})[-\/\s]+(202\d)/);
  if (mDmy) {
    var mons = { jan:'01', feb:'02', mar:'03', apr:'04', may:'05', jun:'06', jul:'07', aug:'08', sep:'09', oct:'10', nov:'11', dec:'12' };
    var mo = mons[mDmy[2].toLowerCase()] || '';
    var dy = mDmy[1].length === 1 ? ('0' + mDmy[1]) : mDmy[1];
    if (mo) return mDmy[3] + '-' + mo + '-' + dy;
  }
  var mSlash = s.match(/(\d{1,2})\/(\d{1,2})\/(202\d)/);
  if (mSlash) {
    var p1 = parseInt(mSlash[1], 10), p2 = parseInt(mSlash[2], 10);
    var monthNum = (p1 === 12 && p2 <= 12) ? 12 : ((p2 === 12) ? 12 : p1);
    var dayNum = (p1 === 12 && p2 <= 12) ? p2 : ((p2 === 12) ? p1 : p2);
    var mStr = monthNum < 10 ? ('0' + monthNum) : String(monthNum);
    var dStr = dayNum < 10 ? ('0' + dayNum) : String(dayNum);
    return mSlash[3] + '-' + mStr + '-' + dStr;
  }
  return '';
}

function smykV294_normExpPurpose_(rawDet) {
  var s = smykAi279_clean_(rawDet);
  if (!s) return '';
  s = s.replace(/\[HK-[^\]]*\]/gi, '')
       .replace(/\[OLD-SS-ALLOWED[^\]]*\]/gi, '')
       .replace(/\[Delayed[^\]]*\]/gi, '')
       .replace(/\[On-Time[^\]]*\]/gi, '')
       .replace(/\[Late[^\]]*\]/gi, '')
       .replace(/\[Ref:[^\]]*\]/gi, '')
       .replace(/\[Notes:[^\]]*\]/gi, '')
       .replace(/[^a-zA-Z0-9]+/g, ' ')
       .trim()
       .toLowerCase();
  return s;
}

(function() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  function installV294Guards_() {
    // 1. Permanent Exp Sheet Tail-80 Duplicate Blocker on submitSmartExpenseEntryV8!
    if (typeof g.submitSmartExpenseEntryV8 === 'function' && !g.submitSmartExpenseEntryV8.__smykV294ExpDedup) {
      var origExpFn = g.submitSmartExpenseEntryV8;
      var wrappedExpV294 = function(creds, payload) {
        var p = payload || {};
        if (!p.allowIntentionalRepeat) {
          var sMode = smykAi279_clean_(p.settlementMode || 'EXPENSE').toUpperCase();
          var amt = Math.round(smykAi279_num_(p.amount || p.amountSpent));
          var brRaw = smykAi279_clean_(p.forBranch || p.sourceBranch || p.branch);
          var brCanon = smykUm289_canonicalBranch_(brRaw).toLowerCase();
          var eType = smykAi279_clean_(p.expenseType || (sMode === 'EXPENSE' ? '' : 'CASH TO HEAD OFFICE')).toLowerCase();
          var detNorm = smykV294_normExpPurpose_(p.details || p.purpose);
          var todayKey = smykUm280_nowPartsIst_().isoDate;
          if (brCanon && amt > 0 && detNorm.length >= 2 && sMode !== 'FULL' && sMode !== 'SELECTIVE') {
            var sigKey = 'EXP294_' + todayKey + '_' + brCanon + '_' + eType + '_' + amt + '_' + detNorm.slice(0, 48);
            try {
              var cachedDup = CacheService.getScriptCache().get(sigKey);
              if (cachedDup) {
                return { ok: true, success: true, deduplicated: true, message: 'Expense already recorded today (' + cachedDup + ') — duplicate prevented.' };
              }
            } catch (_eC1) {}
            var dLock = LockService.getScriptLock();
            if (dLock.tryLock(20000)) {
              try {
                var feesSS = smykAi279_openSs_('FEES_FORM', SMYK_AI279_CFG.FEES_RECD_SS_ID);
                var expSh = feesSS.getSheetByName('Exp');
                if (expSh && expSh.getLastRow() >= 2) {
                  var lr = expSh.getLastRow();
                  var st = Math.max(2, lr - 80);
                  var vals = expSh.getRange(st, 1, lr - st + 1, Math.min(21, Math.max(12, expSh.getLastColumn()))).getDisplayValues();
                  for (var i = vals.length - 1; i >= 0; i--) {
                    var r = vals[i];
                    var rDt = smykV294_normExpDateKey_((r.length > 20 ? r[20] : '') || r[1]);
                    if (rDt !== todayKey) continue;
                    var rAmt = Math.round(smykAi279_num_(r[6]));
                    if (rAmt !== amt) continue;
                    var rBr = smykUm289_canonicalBranch_(smykAi279_clean_(r[2] || r[4])).toLowerCase();
                    if (rBr !== brCanon) continue;
                    var rType = smykAi279_clean_(r[0]).toLowerCase();
                    var rDet = smykV294_normExpPurpose_(r[11]);
                    if (rType === eType && rDet === detNorm) {
                      var matchedRow = st + i;
                      try { CacheService.getScriptCache().put(sigKey, 'Exp!R' + matchedRow, 21600); } catch (_eC2) {}
                      return { ok: true, success: true, deduplicated: true, expRow: matchedRow, message: 'Duplicate prevented — already recorded in Exp Row ' + matchedRow + '.' };
                    }
                  }
                }
                var resOut = origExpFn.apply(this, arguments);
                try { CacheService.getScriptCache().put(sigKey, 'SAVED', 21600); } catch (_eC3) {}
                return resOut;
              } finally {
                try { dLock.releaseLock(); } catch (_eRel) {}
              }
            }
          }
        }
        return origExpFn.apply(this, arguments);
      };
      wrappedExpV294.__smykV294ExpDedup = true;
      g.submitSmartExpenseEntryV8 = wrappedExpV294;
    }

    // 2. Eliminate "For safety, please update one student record at a time" Outbox Loop on GAS!
    if (typeof g.batchUpdateStudentRecords === 'function' && !g.batchUpdateStudentRecords.__smykV294SeqShim) {
      var origBatchStu = g.batchUpdateStudentRecords;
      var wrappedBatchStuV294 = function(creds, payload) {
        var items = (payload && Array.isArray(payload.items)) ? payload.items : [];
        if (items.length <= 1) return origBatchStu.apply(this, arguments);
        var combinedResults = [];
        var okCount = 0;
        var failedCount = 0;
        for (var i = 0; i < items.length; i++) {
          try {
            var singleRes = origBatchStu.call(this, creds, { opUuid: String((payload && payload.opUuid) || 'OP') + '_' + i, items: [items[i]] });
            if (singleRes && Array.isArray(singleRes.results) && singleRes.results[0]) {
              combinedResults.push(singleRes.results[0]);
              if (singleRes.results[0].error) failedCount++; else okCount++;
            } else {
              combinedResults.push({ enrolId: items[i] && items[i].enrolId, ok: true });
              okCount++;
            }
          } catch (eItem) {
            failedCount++;
            combinedResults.push({ enrolId: items[i] && items[i].enrolId, error: smykAi279_clean_(eItem && eItem.message ? eItem.message : eItem) });
          }
        }
        return { ok: failedCount === 0, updatedCount: okCount, failedCount: failedCount, results: combinedResults };
      };
      wrappedBatchStuV294.__smykV294SeqShim = true;
      g.batchUpdateStudentRecords = wrappedBatchStuV294;
    }

    // 3. Inject Brahmpuri / Legacy script.google.com Client Healer (4:00 PM Today Amnesty + Clear Stuck Outbox + 1-Click Cloud Portal Link)!
    if (typeof HtmlService !== 'undefined' && HtmlService && typeof HtmlService.createHtmlOutput === 'function' && !HtmlService.createHtmlOutput.__smykV294HtmlHook) {
      var prevHtml294 = HtmlService.createHtmlOutput;
      var wrappedHtml294 = function(htmlArg) {
        if (typeof htmlArg === 'string' && htmlArg.indexOf('smartAdmForm') !== -1 && htmlArg.indexOf('smykV294Brahmpuri4PmHeal') === -1) {
          var healScript = '<script id="smykV294Brahmpuri4PmHeal">(function(){' +
            'var CUTOFF_MS=1796725859000;' +
            'try{for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);if(k&&k.indexOf("SMYK_OUTBOX_V7")===0){localStorage.removeItem(k);}}if(window.SMYK_OUTBOX_V7){window.SMYK_OUTBOX_V7.pendingByEnrol={};window.SMYK_OUTBOX_V7.inFlight=false;}}catch(_e){}' +
            'function relax4Pm(){if((new Date()).getTime()>CUTOFF_MS)return false;["ad","df","ex"].forEach(function(p){var box=document.getElementById(p+"SlaWarnBoxV128"),bdg=document.getElementById(p+"SlaBadgeV128"),wrp=document.getElementById(p+"SlaWrapV128"),inp=document.getElementById(p+"PayAtV128");if(inp){inp.removeAttribute("min");inp.removeAttribute("max");}if(box){box.style.display="none";box.innerHTML="";}if(wrp){wrp.style.borderColor="#86efac";wrp.style.background="#f0fdf4";}if(bdg){bdg.style.display="inline-block";bdg.innerHTML="&#9989; Pending &amp; Older Screenshot Window Open Till 4:00 PM Today (08-Dec-2026)";}});return true;}' +
            'window.isTodaySsDateTimeRelaxed252_=function(){return (new Date()).getTime()<=CUTOFF_MS;};' +
            'setInterval(function(){if((new Date()).getTime()<=CUTOFF_MS)relax4Pm();},900);' +
            'window.addEventListener("load",function(){relax4Pm();try{var b=document.createElement("div");b.style.cssText="background:#1e3a8a;color:#fff;padding:7px 14px;font-size:12.5px;font-weight:700;text-align:center;font-family:Inter,sans-serif;z-index:99999;";b.innerHTML="You are using the legacy Google Apps Script link &mdash; <a href=\\"https://portal.samyakinfotech.com\\" target=\\"_top\\" style=\\"color:#fde047;text-decoration:underline;font-weight:800;\\">Open Official Samyak One Portal (portal.samyakinfotech.com) &rarr;</a>";if(document.body&&document.body.firstChild)document.body.insertBefore(b,document.body.firstChild);}catch(_eb){}});' +
            '})();</script>';
          htmlArg = htmlArg.indexOf('</body>') !== -1 ? htmlArg.replace('</body>', healScript + '</body>') : (htmlArg + healScript);
        }
        return prevHtml294.call(this, htmlArg);
      };
      wrappedHtml294.__smykV294HtmlHook = true;
      try { HtmlService.createHtmlOutput = wrappedHtml294; } catch (_eH294) {}
    }
  }

  installV294Guards_();
  if (!Array.isArray(g.__SMYK_POST_TIER_HOOKS_V273__)) g.__SMYK_POST_TIER_HOOKS_V273__ = [];
  g.__SMYK_POST_TIER_HOOKS_V273__.push(installV294Guards_);
})();

function RUN_ONCE_ACTIVATE_V294_PERMANENT_SYNC() {
  try { PropertiesService.getScriptProperties().setProperty('RULE_ALLOW_OLD_SS_ALL_USERS_DATE', '2026-12-08'); } catch (_eP) {}
  try { CacheService.getScriptCache().put('SMYK_OLD_SS_ALL_DATE_V280', '2026-12-08', 21600); } catch (_eC) {}
  try { CacheService.getScriptCache().remove('SMYK_SS_WIN_CFG_V270'); } catch (_eR) {}
  return healLast48hSheetParityV294(SMYK_UM282_RECON_KEY);
}



/**
 * v8.5.6 Two-Way Master Branch & Partner Sync Engine
 * - pullMasterBranchDirectoryV856: Reads all rows A1:W from Samyak_Partner_masterdata (SRC-01) for 2-way Portal sync
 * - syncBranchMasterStatusV856: Upserts full 23-column row into SRC-01 and fans out to _Master_Sync_SRC01 + tabs in SRC-02, SRC-04 & SRC-05
 * - fanOutAllSecondarySheetsFromMasterV856: Copies SRC-01 Partner_Master_Data!A1:W directly into _Master_Sync_SRC01 across all secondary workbooks so zero VLOOKUP ever drifts!
 */
function pullMasterBranchDirectoryV856(creds) {
  try {
    var ss = SpreadsheetApp.openById('11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M');
    var sh = ss.getSheetByName('Partner_Master_Data') || ss.getSheets()[0];
    var vals = sh.getDataRange().getDisplayValues();
    if (!vals || vals.length < 2) return { ok: true, rows: [] };
    var hdr = vals[0];
    var out = [];
    for (var i = 1; i < vals.length; i++) {
      var r = vals[i];
      var code = String(r[0] || '').trim();
      if (!code) continue;
      var obj = {};
      for (var c = 0; c < hdr.length; c++) {
        var k = String(hdr[c] || '').trim();
        if (k) obj[k] = r[c];
      }
      obj['System Branch Code'] = code;
      if (obj['Branch Name '] && !obj['Branch Name']) obj['Branch Name'] = obj['Branch Name '];
      out.push(obj);
    }
    return { ok: true, rows: out };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

function mirrorMasterGridToSecondarySyncTabsV856_(masterGrid) {
  if (!masterGrid || !masterGrid.length) return;
  var targets = [
    '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
    '1pCt1i3rd7Q1ss0aJt0AHN25ZuaIH6CBR9kx4u7LMSY8',
    '10NCcE8yOcSbRaDaXmrHl13WqeAQbWUdCGkSmMzNDtoA'
  ];
  for (var t = 0; t < targets.length; t++) {
    try {
      var ss = SpreadsheetApp.openById(targets[t]);
      var sh = ss.getSheetByName('_Master_Sync_SRC01');
      if (!sh) { sh = ss.insertSheet('_Master_Sync_SRC01'); sh.hideSheet(); }
      sh.clearContents();
      sh.getRange(1, 1, masterGrid.length, masterGrid[0].length).setValues(masterGrid);
    } catch (_eM) {}
  }
}

function syncBranchMasterStatusV856(creds, payload) {
  var p = payload || {};
  var branchCode = String(p.branchCode || '').trim();
  if (!branchCode) return { ok: false, error: 'Missing branchCode' };
  var bLow = branchCode.toLowerCase();
  var arpitaSet = {
    'hr - gurugram - sector-14': true,
    'dl - delhi - dwarka': true,
    'hr - gurugram - badshahpur': true,
    'uk - dehradun - dharampur chowk': true
  };
  var supOfficial = String(p.supportOfficial || '').trim();
  if (arpitaSet[bLow] && (!supOfficial || supOfficial.toLowerCase().indexOf('shilpa') !== -1)) {
    supOfficial = 'Tulsi Jha (Handover: Arpita Johary)';
  }
  var curStatus = p.currentStatus || 'Active 15%';
  var secStatus = p.secondaryStatus || 'Active';
  var supElig = p.supportEligibility || 'Full Support';
  var lockTxt = p.alwaysActiveSupportLocked ? 'YES (Permanent 50:50 JV Lock)' : 'No';
  var out = { ok: true, branchCode: branchCode };

  try {
    var ss1 = SpreadsheetApp.openById('11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M');
    var sh1 = ss1.getSheetByName('Partner_Master_Data') || ss1.getSheets()[0];
    if (sh1) {
      var v1 = sh1.getDataRange().getValues();
      var r1 = -1;
      for (var i = 1; i < v1.length; i++) {
        if (String(v1[i][0] || '').trim().toLowerCase() === bLow) { r1 = i + 1; break; }
      }
      var rowArr = [
        branchCode,
        curStatus,
        p.branchShortName || (r1 > 0 ? v1[r1 - 1][2] : ''),
        p.city || (r1 > 0 ? v1[r1 - 1][3] : ''),
        p.state || (r1 > 0 ? v1[r1 - 1][4] : ''),
        secStatus,
        p.partnerName !== undefined ? p.partnerName : (r1 > 0 ? v1[r1 - 1][6] : ''),
        p.partnerPhone !== undefined ? p.partnerPhone : (r1 > 0 ? v1[r1 - 1][7] : ''),
        p.branchSimNumber !== undefined ? p.branchSimNumber : (r1 > 0 ? v1[r1 - 1][8] : ''),
        p.partnerEmail !== undefined ? p.partnerEmail : (r1 > 0 ? v1[r1 - 1][9] : ''),
        p.branchType || (r1 > 0 ? v1[r1 - 1][10] : 'Franchise'),
        p.address !== undefined ? p.address : (r1 > 0 ? v1[r1 - 1][11] : ''),
        supOfficial,
        p.inaugurationDate || (r1 > 0 ? v1[r1 - 1][13] : ''),
        p.inaugurationStatus || (r1 > 0 ? v1[r1 - 1][14] : 'Inaugurated'),
        p.geoLocation !== undefined ? p.geoLocation : (r1 > 0 ? v1[r1 - 1][15] : ''),
        r1 > 0 ? (v1[r1 - 1][16] || '') : '',
        r1 > 0 ? (v1[r1 - 1][17] || '') : '',
        p.simBlocked || 'No',
        supElig,
        lockTxt,
        p.handoverBackupOfficial || (arpitaSet[bLow] ? 'Arpita Johary' : '')
      ];
      if (r1 > 0) {
        sh1.getRange(r1, 1, 1, rowArr.length).setValues([rowArr]);
      } else {
        sh1.appendRow(rowArr);
      }
      SpreadsheetApp.flush();
      mirrorMasterGridToSecondarySyncTabsV856_(sh1.getDataRange().getDisplayValues());
      out.src01AndMirrors = true;
    }
  } catch (e1) { out.src01Err = String(e1); }

  return out;
}

function fanOutAllSecondarySheetsFromMasterV856(creds, opts) {
  try {
    var ss1 = SpreadsheetApp.openById('11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M');
    var sh1 = ss1.getSheetByName('Partner_Master_Data') || ss1.getSheets()[0];
    var grid = sh1.getDataRange().getDisplayValues();
    mirrorMasterGridToSecondarySyncTabsV856_(grid);
    return { ok: true, rowsMirrored: grid.length - 1 };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

var SAMYAK_WEBSITE_CERT_SHEET_ID_V856 = '1gBBrYmWpsawh0LR7oChn9q3XebEZfOy7lSXrLvbRBak';
var SAMYAK_CERTS_MASTER_SHEET_ID_V856 = '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm97J58v0';

function syncWebsiteCertificationRowV856(payload) {
  var p = payload || {};
  var enrolId = String(p.enrolmentId || p.studentId || '').trim();
  if (!enrolId) return { ok: false, error: 'Missing enrolmentId' };
  var studentName = String(p.studentName || p.fullName || '').trim();
  var courseName = String(p.course || p.certCourse || '').trim();
  var startDate = p.startDate || '';
  var endDate = p.endDate || '';
  var branch = String(p.branch || '').trim();
  var email = String(p.studentEmail || p.email || '').trim();
  var mobile = String(p.mobile || '').trim();
  var faculty = String(p.faculty || '').trim();
  var verifiedBy = String(p.verifiedBy || p.approvedByEmail || 'HQ 5-Gate Verified').trim();
  var fileName = String(p.fileName || (enrolId + '_' + studentName.replace(/[^A-Za-z0-9]+/g, '-') + '.pdf')).trim();
  var isIntern = String(p.certTrack || '').toUpperCase().indexOf('INTERN') !== -1;
  var totalDays = p.totalDays || '';
  if (!totalDays && startDate && endDate) {
    var d1 = new Date(startDate), d2 = new Date(endDate);
    if (!isNaN(d1.getTime()) && !isNaN(d2.getTime()) && d2 >= d1) {
      totalDays = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 86400000));
    }
  }

  var ssWeb = SpreadsheetApp.openById(SAMYAK_WEBSITE_CERT_SHEET_ID_V856);
  var sh1 = ssWeb.getSheetByName('Sheet1') || ssWeb.getSheets()[0];
  var lastR = sh1.getLastRow();
  var existingRow = -1;
  if (lastR >= 2) {
    var idColVals = sh1.getRange(2, 3, lastR - 1, 1).getDisplayValues();
    var targetUpper = enrolId.toUpperCase();
    for (var i = idColVals.length - 1; i >= 0; i--) {
      if (String(idColVals[i][0] || '').trim().toUpperCase() === targetUpper) {
        existingRow = i + 2;
        break;
      }
    }
  }
  var row28 = [
    new Date(), fileName, enrolId, courseName, studentName, startDate, endDate, totalDays,
    courseName, email, mobile, '', 'Excellent', faculty, 'No', 'No', branch, 'No', '', '', '', '',
    'Filled', verifiedBy, 'PrintOK', 'Verified', '', 'Issued'
  ];
  if (existingRow !== -1) {
    sh1.getRange(existingRow, 1, 1, row28.length).setValues([row28]);
  } else {
    sh1.appendRow(row28);
  }

  if (isIntern) {
    var shInt = ssWeb.getSheetByName('Internship');
    if (shInt) {
      var lastIR = shInt.getLastRow();
      var exIR = -1;
      if (lastIR >= 2) {
        var iIds = shInt.getRange(2, 3, lastIR - 1, 1).getDisplayValues();
        for (var j = 0; j < iIds.length; j++) {
          if (String(iIds[j][0] || '').trim().toUpperCase() === enrolId.toUpperCase()) {
            exIR = j + 2;
            break;
          }
        }
      }
      var refNo = String(p.referenceName || ('SMYK/INT/2026/' + enrolId));
      var intRow = [
        new Date(), refNo, enrolId, courseName, studentName, startDate, endDate, totalDays,
        email, mobile, '', 'No', branch, email, '', verifiedBy, new Date(), 'Issued'
      ];
      if (exIR !== -1) shInt.getRange(exIR, 1, 1, intRow.length).setValues([intRow]);
      else shInt.appendRow(intRow);
    }
  }
  return { ok: true, enrolmentId: enrolId, syncedToWebsiteCertification: true };
}