/**
 * SAMYAK ONE PORTAL — MAKER-CHECKER DATA CORRECTIONS ENGINE (CorrectionsManager.gs)
 * - Zero direct database writes by staff; Admissions-2026 is primary source of truth
 * - Received Fees is NEVER editable here (must use Due Fees Form)
 * - Total Fees editable (Critical -> CMD Only) with live Balance & % Paid recalculation
 * - Mandatory proper clarification for every request + strict official dropdown matching
 * - 3 Color-Coded Risk Buckets: SAFE (Sub-Admin/CMD), CRITICAL (CMD Only), MUST_REJECT (Separate Tab with Accept Override + Reject)
 */

var CORR_CFG = {
  QUEUE_TAB: 'Portal_Correction_Queue',
  PROOF_FOLDER_NAME: 'Samyak_Correction_Proofs',
  MIN_CLARIFICATION_LEN: 15,
  FIELDS: [
    // SAFE (Non-Financial — Approvable by Sub-Admins & Superadmin)
    { key: 'studentName', label: 'Student Name (PROPER Case)', tier: 'SAFE', inputType: 'proper', admCol: 1, stuCol: 3, dueCol: 3 },
    { key: 'fatherName', label: "Father's / Guardian Name", tier: 'SAFE', inputType: 'proper', admCol: 35, stuCol: 0, dueCol: 0 },
    { key: 'mobile', label: 'Primary Mobile Number (10 Digits)', tier: 'SAFE', inputType: 'mobile', admCol: 9, stuCol: 12, dueCol: 6 },
    { key: 'altMobile', label: 'Secondary / Alternate Mobile', tier: 'SAFE', inputType: 'mobile', admCol: 8, stuCol: 0, dueCol: 0 },
    { key: 'email', label: 'Student Email ID', tier: 'SAFE', inputType: 'email', admCol: 32, stuCol: 0, dueCol: 0 },
    { key: 'dob', label: 'Date of Birth (DD-MMM-YYYY)', tier: 'SAFE', inputType: 'date', admCol: 33, stuCol: 0, dueCol: 0 },
    { key: 'batchTime', label: 'Batch Timing', tier: 'SAFE', inputType: 'select_batch', admCol: 10, stuCol: 16, dueCol: 0 },
    { key: 'faculty', label: 'Main Faculty (Official List Only)', tier: 'SAFE', inputType: 'master_faculty', admCol: 13, stuCol: 13, dueCol: 0 },
    { key: 'faculty2', label: '2nd Faculty (Official List Only)', tier: 'SAFE', inputType: 'master_faculty', admCol: 16, stuCol: 14, dueCol: 0 },
    { key: 'inst1Date', label: '1st Installment Due Date (DD-MMM-YYYY)', tier: 'SAFE', inputType: 'date', admCol: 19, stuCol: 9, dueCol: 9 },
    { key: 'inst2Date', label: '2nd Installment Due Date (DD-MMM-YYYY)', tier: 'SAFE', inputType: 'date', admCol: 21, stuCol: 11, dueCol: 11 },
    { key: 'qualification', label: 'Qualification', tier: 'SAFE', inputType: 'text', admCol: 36, stuCol: 0, dueCol: 0 },
    { key: 'gender', label: 'Gender', tier: 'SAFE', inputType: 'select_gender', admCol: 37, stuCol: 0, dueCol: 0 },
    { key: 'category', label: 'Category', tier: 'SAFE', inputType: 'select_category', admCol: 34, stuCol: 0, dueCol: 0 },

    // CRITICAL (Financial / Incentives / Structural — CMD Approval Required)
    { key: 'feeReceiptDownward', label: 'Wrong / Excess Fee Receipt Entry (Reduce Specific NEW or DUE Receipt)', tier: 'CRITICAL', inputType: 'fee_receipt_revision', admCol: 17, stuCol: 0, dueCol: 0, incentive: true },
    { key: 'totalFees', label: 'Total Course Fees (Rs.) — Financial', tier: 'CRITICAL', inputType: 'currency', admCol: 14, stuCol: 17, dueCol: 0 },
    { key: 'course', label: 'Course Name (Official List Only)', tier: 'CRITICAL', inputType: 'master_course', admCol: 11, stuCol: 5, dueCol: 7 },
    { key: 'branch', label: 'Branch Transfer / Change (Official List Only)', tier: 'CRITICAL', inputType: 'master_branch', admCol: 6, stuCol: 2, dueCol: 2 },
    { key: 'source', label: 'Lead Source (Official List Only)', tier: 'CRITICAL', inputType: 'master_source', admCol: 4, stuCol: 0, dueCol: 0 },
    { key: 'mainCounselor', label: 'Main Counselor (Official Staff Dropdown)', tier: 'CRITICAL', inputType: 'master_staff', admCol: 25, stuCol: 0, dueCol: 0, incentive: true },
    { key: 'helpingCounselor', label: 'Helping Counselor (Official Staff Dropdown)', tier: 'CRITICAL', inputType: 'master_staff', admCol: 26, stuCol: 0, dueCol: 0, incentive: true },
    { key: 'teleCaller', label: 'Tele-Caller (Official Staff Dropdown)', tier: 'CRITICAL', inputType: 'master_staff', admCol: 27, stuCol: 0, dueCol: 0, incentive: true },
    { key: 'addedBy', label: 'Lead Added By (Official Staff Dropdown)', tier: 'CRITICAL', inputType: 'master_staff', admCol: 28, stuCol: 0, dueCol: 0, incentive: true },
    { key: 'currentStatus', label: 'Admission Status (Active / OVER / Cancelled)', tier: 'CRITICAL', inputType: 'select_status', admCol: 12, stuCol: 0, dueCol: 0 },
    { key: 'brandCertDiscountUnlock', label: 'Brand Certificate >15% Fee Discount Special Approval (MOS / Autodesk / Adobe / SAP / Tally / NIELIT)', tier: 'CRITICAL', inputType: 'brand_discount_unlock', admCol: 0, stuCol: 0, dueCol: 0 }
  ]
};

/* ===================== 1. SCHEMA, MASTER LISTS & STAGING SHEET ===================== */

function getCorrectionFieldDef_(fieldKey) {
  for (var i = 0; i < CORR_CFG.FIELDS.length; i++) {
    if (CORR_CFG.FIELDS[i].key === fieldKey) return CORR_CFG.FIELDS[i];
  }
  return null;
}

function getOrCreateCorrectionQueueSheet_() {
  var ss = openPortalSheet_('PORTAL_HUB');
  var sh = ss.getSheetByName(CORR_CFG.QUEUE_TAB);
  if (!sh) {
    sh = ss.insertSheet(CORR_CFG.QUEUE_TAB);
    sh.getRange(1, 1, 1, 22).setValues([[
      'Request_ID', 'Submitted_Date', 'Submitted_By', 'Submitter_Email', 'Branch',
      'Student_ID', 'Student_Name', 'Admissions_Tab', 'Category_Tier', 'Risk_Flag_Reason',
      'Field_Key', 'Field_Label', 'Current_Value', 'Requested_Value', 'Clarification',
      'Colleague_Informed', 'Proof_URL', 'Urgency', 'Status', 'Reviewed_By',
      'Reviewed_Date', 'Admin_Remarks'
    ]]).setFontWeight('bold').setBackground('#0b1f44').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  if (sh.getLastRow() < 2) {
    try {
      var legQ = openPortalSheet_('FEES_FORM').getSheetByName(CORR_CFG.QUEUE_TAB);
      if (legQ && legQ.getLastRow() >= 2) {
        var cW = Math.min(22, legQ.getLastColumn());
        var legRows = legQ.getRange(2, 1, legQ.getLastRow() - 1, cW).getValues();
        sh.getRange(2, 1, legRows.length, cW).setValues(legRows);
      }
    } catch (eSeedQ) {}
  }
  return sh;
}

function isSuperAdminOnly_(user) {
  if (!user) return false;
  return isFounderEmail_(user.email) || sanitizeText_(user.role).toUpperCase() === 'SUPERADMIN';
}

function getCorrectionMasterLists_() {
  var m = loadMasterListsCached_();
  var defaultSources = ['Walk-in', 'Reference', 'Repeat', 'Motivated', '777', 'FB Ads', 'Google / GMB', 'JustDial', 'Sulekha', 'Seminar / Workshop'];
  var sources = uniqueSortedFromArrays_([defaultSources, m.sources]);
  return {
    faculties: m.faculties || [],
    sources: sources,
    branches: m.branches || [],
    staff: m.counselors || [],
    courses: m.courses || [],
    batches: ['Morning', 'Afternoon', 'Evening', 'Morning, Evening', 'Afternoon, Evening', 'Weekend', 'Online Live'],
    genders: ['Male', 'Female', 'Other'],
    categories: ['General', 'OBC', 'SC', 'ST', 'EWS'],
    statuses: ['Active', 'OVER', 'Hold', 'Dropped', 'Cancelled']
  };
}

function matchExactMasterOption_(inputVal, allowedList, fieldLabel) {
  var clean = sanitizeText_(inputVal);
  if (!clean) throw new Error('Please select a value for ' + fieldLabel + '.');
  var compactIn = clean.replace(/\s+/g, '').toLowerCase();
  for (var i = 0; i < allowedList.length; i++) {
    var opt = sanitizeText_(allowedList[i]);
    if (opt.toLowerCase() === clean.toLowerCase() || opt.replace(/\s+/g, '').toLowerCase() === compactIn) {
      return opt; // Returns exact canonical dropdown value with zero extra spaces!
    }
  }
  throw new Error('"' + clean + '" is not in the official ' + fieldLabel + ' dropdown list. Please pick an exact existing option.');
}

function getCorrectionFormSchema(creds) {
  var user = authenticateUser_(creds);
  var lists = getCorrectionMasterLists_();
  return {
    ok: true,
    isCmd: isSuperAdminOnly_(user),
    isSubAdmin: isCertApproverUser_(user),
    fields: CORR_CFG.FIELDS.map(function(f) {
      return { key: f.key, label: f.label, tier: f.tier, inputType: f.inputType, incentive: Boolean(f.incentive) };
    }),
    lists: lists
  };
}

/**
 * Fetches full live record from Admissions-2026 ONLY for the Correction Form preview.
 */
function lookupStudentForCorrection(creds, rawQuery) {
  var user = authenticateUser_(creds);
  var q = sanitizeText_(rawQuery);
  if (!q || q.length < 3) throw new Error('Enter at least 3 characters of Student Enrolment ID, Mobile, or Name.');

  var admSS = openPortalSheet_('ADMISSIONS');
  var allowedSet = toLowerMap_(user.allowedBranches);
  var matches = [], seen = {};

  for (var t = 0; t < PORTAL_CONFIG.ADMISSIONS_TABS.length; t++) {
    var tabName = PORTAL_CONFIG.ADMISSIONS_TABS[t];
    var sh = admSS.getSheetByName(tabName);
    if (!sh || sh.getLastRow() < 3) continue;

    var hits = sh.createTextFinder(q).matchCase(false).findAll();
    for (var h = hits.length - 1; h >= 0 && matches.length < 15; h--) {
      var rNum = hits[h].getRow();
      if (rNum < 3) continue;
      var k = tabName + '_' + rNum;
      if (seen[k]) continue;
      seen[k] = true;

      var r = sh.getRange(rNum, 1, 1, Math.min(38, sh.getLastColumn())).getDisplayValues()[0];
      var branch = sanitizeText_(r[5]);
      if (!user.canViewAllBranches && branch && !allowedSet[branch.toLowerCase()]) continue;

      var enrolId = sanitizeText_(r[14]).toUpperCase();
      var stuName = toProperCase_(r[0]);
      if (!enrolId && !stuName) continue;

      matches.push({
        sourceTab: tabName,
        rowNumber: rNum,
        studentId: enrolId,
        studentName: stuName,
        balanceAmount: sanitizeText_(r[1]),
        pctPaid: sanitizeText_(r[2]),
        source: sanitizeText_(r[3]),
        doj: formatDdMmmYyyy_(r[4]),
        branch: branch,
        altMobile: String(r[7] || '').replace(/\D/g, '').slice(-10),
        mobile: String(r[8] || '').replace(/\D/g, '').slice(-10),
        batchTime: sanitizeText_(r[9]),
        course: sanitizeText_(r[10]),
        currentStatus: sanitizeText_(r[11]) || 'Active',
        faculty: sanitizeText_(r[12]),
        totalFees: sanitizeText_(r[13]),
        faculty2: sanitizeText_(r[15]),
        totalRecdFees: sanitizeText_(r[16]) || '0',
        inst1Amt: sanitizeText_(r[17]),
        inst1Date: formatDdMmmYyyy_(r[18]),
        inst2Amt: sanitizeText_(r[19]),
        inst2Date: formatDdMmmYyyy_(r[20]),
        mainCounselor: sanitizeText_(r[24]),
        helpingCounselor: sanitizeText_(r[25]),
        teleCaller: sanitizeText_(r[26]),
        addedBy: sanitizeText_(r[27]),
        email: sanitizeEmail_(r[31]),
        dob: formatDdMmmYyyy_(r[32]),
        category: sanitizeText_(r[33]),
        brandCertDiscountSummary: (typeof computeCorrBrandDiscountSummaryV195_ === 'function')
          ? computeCorrBrandDiscountSummaryV195_(sanitizeText_(r[14]), sanitizeText_(r[10]), sanitizeText_(r[5]), parseNumber_(r[13]))
          : '',
        fatherName: toProperCase_(r[34]),
        qualification: sanitizeText_(r[35]),
        gender: sanitizeText_(r[36])
      });
    }
  }
  return { ok: true, matches: matches };
}

/* ===================== 2. SUBMIT CORRECTION REQUEST (STAGING ONLY + RISK CLASSIFIER) ===================== */

function submitCorrectionRequest(creds, payload) {
  var user = authenticateUser_(creds);
  recordUserPresence_(user.email, 'HEARTBEAT');

  var stuId = sanitizeText_(payload.studentId).toUpperCase();
  if (!stuId) throw new Error('Please search and select a valid Student Enrolment ID from Admissions-2026.');

  var fieldKey = sanitizeText_(payload.fieldKey);
  if (fieldKey === 'totalRecdFees' || fieldKey === 'receivedFees') {
    throw new Error('Direct Received Fees editing without selecting an exact NEW/DUE receipt is blocked. To add a new payment use Due Fees Form; to reduce an over-entered receipt select "Wrong / Excess Fee Receipt Entry".');
  }

  var def = getCorrectionFieldDef_(fieldKey);
  if (!def) throw new Error('Please select a valid field to correct.');

  var clarification = sanitizeText_(payload.clarification);
  if (clarification.length < CORR_CFG.MIN_CLARIFICATION_LEN) {
    throw new Error('A proper detailed clarification (at least ' + CORR_CFG.MIN_CLARIFICATION_LEN + ' characters) is mandatory for every correction request.');
  }

  // Re-verify live student record directly from Admissions-2026 so Current Value is 100% authentic
  var liveLookup = lookupStudentForCorrection(creds, stuId);
  var liveRec = null;
  for (var i = 0; i < (liveLookup.matches || []).length; i++) {
    if (liveLookup.matches[i].studentId === stuId) { liveRec = liveLookup.matches[i]; break; }
  }
  if (!liveRec) throw new Error('Student Enrolment ID "' + stuId + '" was not found in your authorized Admissions-2026 records.');

  // Strict canonical normalization & master dropdown validation
  var lists = getCorrectionMasterLists_();
  var rawNew = sanitizeText_(payload.requestedValue);
  var cleanNew = rawNew;

  if (def.inputType === 'proper') {
    cleanNew = toProperCase_(rawNew);
    if (!cleanNew) throw new Error('Please enter the corrected ' + def.label + '.');
  } else if (def.inputType === 'mobile') {
    cleanNew = rawNew.replace(/\D/g, '').slice(-10);
    if (cleanNew.length !== 10) throw new Error('Please enter a valid 10-digit mobile number.');
  } else if (def.inputType === 'email') {
    cleanNew = sanitizeEmail_(rawNew);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanNew)) throw new Error('Please enter a valid email address.');
  } else if (def.inputType === 'date') {
    cleanNew = formatDdMmmYyyy_(rawNew);
    if (!cleanNew) throw new Error('Please select a valid date.');
  } else if (def.inputType === 'currency') {
    var numFee = parseNumber_(rawNew);
    if (numFee <= 0) throw new Error('Requested Total Fees must be greater than Rs. 0.');
    cleanNew = String(numFee);
  } else if (def.inputType === 'master_faculty') {
    cleanNew = matchExactMasterOption_(rawNew, lists.faculties, 'Faculty');
  } else if (def.inputType === 'master_source') {
    cleanNew = matchExactMasterOption_(rawNew, lists.sources, 'Source');
  } else if (def.inputType === 'master_branch') {
    cleanNew = matchExactMasterOption_(rawNew, lists.branches, 'Branch');
  } else if (def.inputType === 'master_staff') {
    cleanNew = matchExactMasterOption_(rawNew, lists.staff, def.label);
  } else if (def.inputType === 'master_course') {
    cleanNew = matchExactMasterOption_(rawNew, lists.courses, 'Course');
  } else if (def.inputType === 'select_batch') {
    cleanNew = matchExactMasterOption_(rawNew, lists.batches, 'Batch Timing');
  } else if (def.inputType === 'select_gender') {
    cleanNew = matchExactMasterOption_(rawNew, lists.genders, 'Gender');
  } else if (def.inputType === 'select_category') {
    cleanNew = matchExactMasterOption_(rawNew, lists.categories, 'Category');
  } else if (def.inputType === 'select_status') {
    cleanNew = matchExactMasterOption_(rawNew, lists.statuses, 'Admission Status');
  }

  var receiptRevMetaV12 = null;
  var currentVal = sanitizeText_(liveRec[fieldKey]);
  if (fieldKey === 'feeReceiptDownward') {
    receiptRevMetaV12 = verifyFeeReceiptRevisionTargetV12_(stuId, liveRec, payload.receiptKey, rawNew);
    currentVal = receiptRevMetaV12.currentDisplay;
    cleanNew = receiptRevMetaV12.requestedDisplay;
  } else if (fieldKey === 'brandCertDiscountUnlock') {
    currentVal = computeCorrBrandDiscountSummaryV195_(stuId, liveRec.course, liveRec.branch, parseNumber_(liveRec.totalFees));
    cleanNew = sanitizeText_(rawNew) || 'Unlock ALL Eligible Brand Certificates';
    if (sanitizeText_(payload.clarification).length < 15) {
      throw new Error('Please write a clear, valid reason (at least 15 characters) explaining why the >15% fee discount should be approved for Brand Certification.');
    }
  } else {
    if (currentVal.toLowerCase() === cleanNew.toLowerCase()) {
      throw new Error('Requested value "' + cleanNew + '" is identical to the current value in Admissions-2026.');
    }
  }

  // Upload optional proof image/PDF
  var proofUrl = '';
  try {
    if (payload.proofBase64 && payload.proofName) {
      var fld = DriveApp.getFolderById(getOrCreateDriveFld_('CORR_PROOF_FOLDER_ID', CORR_CFG.PROOF_FOLDER_NAME));
      var f = fld.createFile(Utilities.newBlob(
        Utilities.base64Decode(payload.proofBase64),
        payload.proofMime || 'image/jpeg',
        stuId + '_CORR_' + fieldKey + '_' + sanitizeText_(payload.proofName).replace(/[^\w.\-]/g, '_')
      ));
      try { f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (ePrvCr) {}
      proofUrl = f.getUrl();
    }
  } catch (eUp) {
    throw new Error('Could not upload supporting proof right now. Please try once more.');
  }

  // Intelligent Risk Classification: SAFE vs CRITICAL vs MUST_REJECT
  var categoryTier = def.tier;
  var riskReasons = [];
  var colleagueInformed = sanitizeText_(payload.colleagueInformed) === 'YES' ? 'YES' : 'NO';
  var lowClar = clarification.toLowerCase();

  if (fieldKey !== 'feeReceiptDownward' && /\b(received fee|recd fee|paid amount|already paid|cash in hand|change receipt|edit payment)\b/i.test(lowClar)) {
    categoryTier = 'MUST_REJECT';
    riskReasons.push('Mentions Received/Paid Fees on a non-receipt field (use Due Fees Form to add payments or Wrong/Excess Fee Receipt Entry to reduce a wrong entry)');
  }

  if (fieldKey === 'feeReceiptDownward' && receiptRevMetaV12) {
    if (!proofUrl) {
      categoryTier = 'MUST_REJECT';
      riskReasons.push('Downward Fee Receipt revision submitted WITHOUT physical receipt / bank proof screenshot');
    }
    if (receiptRevMetaV12.isSettledInHisab) {
      categoryTier = 'MUST_REJECT';
      riskReasons.push('[SETTLED HISAB IMPACT] ' + receiptRevMetaV12.receiptKey + ' was already settled (' + receiptRevMetaV12.settledStamp + ') — CMD Override & physical/HISAB cash check required');
    } else if (receiptRevMetaV12.cashShortfallRs > 0) {
      categoryTier = 'MUST_REJECT';
      riskReasons.push('[CASH SHORTFALL BLOCK] Branch holds only Rs.' + receiptRevMetaV12.branchUnsettledCash + ' unsettled cash vs Rs.' + receiptRevMetaV12.delta + ' reduction (Shortfall Rs.' + receiptRevMetaV12.cashShortfallRs + ' already spent/deposited)');
    }
    if (receiptRevMetaV12.hasCertOrCompleted && receiptRevMetaV12.newBalance > 0) {
      riskReasons.push('[COMPLETION / CERT LOCK] Student has Completed/Cert record; approval creates Rs.' + receiptRevMetaV12.newBalance + ' due and reverts status to In Process');
    }
  }

  if (fieldKey === 'totalFees') {
    var oldFee = parseNumber_(liveRec.totalFees);
    var recdFee = parseNumber_(liveRec.totalRecdFees);
    var newFee = parseNumber_(cleanNew);
    if (newFee < recdFee) {
      categoryTier = 'MUST_REJECT';
      riskReasons.push('Requested Total Fees (Rs.' + newFee + ') is lower than Received Fees (Rs.' + recdFee + ')');
    } else if (oldFee > 0 && ((oldFee - newFee) / oldFee) > 0.40 && !proofUrl) {
      categoryTier = 'MUST_REJECT';
      riskReasons.push('Total Fees reduction > 40% without proof screenshot');
    } else if (!proofUrl) {
      riskReasons.push('Total Fees change submitted without proof screenshot');
    }
  }

  if (def.incentive) {
    if (colleagueInformed !== 'YES') {
      categoryTier = 'MUST_REJECT';
      riskReasons.push('Did not confirm informing the colleague whose name is being changed');
    }
    if (!proofUrl) {
      categoryTier = 'MUST_REJECT';
      riskReasons.push('Incentive/Staff attribution change submitted without supporting screenshot');
    }
  }

  if (fieldKey === 'currentStatus' && cleanNew.toLowerCase() === 'cancelled' && parseNumber_(liveRec.totalRecdFees) > 0 && !proofUrl) {
    categoryTier = 'MUST_REJECT';
    riskReasons.push('Cancellation requested on paid student without approval screenshot');
  }

  var reqId = 'CR-' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'yyMMdd') + '-' + String(Math.floor(1000 + Math.random() * 9000));
  var todayFmt = formatDdMmmYyyy_(new Date());

  var lock = acquireScopedFastLock_('CORR_SUBMIT_APPEND', 30000, 35, true);
  try {
    var qSh = getOrCreateCorrectionQueueSheet_();
    var targetRow = qSh.getLastRow() + 1;
    writeRowNoRestriction_(qSh, targetRow, 1, [
      reqId, todayFmt, user.staffName, user.email, liveRec.branch,
      stuId, liveRec.studentName, liveRec.sourceTab, categoryTier, riskReasons.join(' | '),
      fieldKey, def.label, currentVal, cleanNew, clarification,
      colleagueInformed, proofUrl, sanitizeText_(payload.urgency) || 'Medium', 'PENDING', '', '', ''
    ]);
  } finally {
    lock.releaseLock();
  }

  var tierMsg = categoryTier === 'SAFE'
    ? 'Routed to Safe Queue (Sub-Admin / CMD approval).'
    : (categoryTier === 'CRITICAL' ? 'Routed to Critical Queue (CMD verification required).' : 'Flagged in Policy Review Queue for CMD inspection.');

  return {
    ok: true,
    requestId: reqId,
    tier: categoryTier,
    message: 'Correction Request ' + reqId + ' submitted for ' + liveRec.studentName + ' (' + stuId + '). ' + tierMsg + ' No live sheet data has been changed yet.'
  };
}

/* ===================== 3. ADMIN CORRECTIONS QUEUE LOADER ===================== */

function getCorrectionRequestsQueue(creds, filters) {
  var user = authenticateUser_(creds);
  recordUserPresence_(user.email, 'HEARTBEAT');
  if (!user.canViewAllBranches && !isCertApproverUser_(user)) {
    throw new Error('Corrections Review Queue is restricted to Admin, Sub-Admins, and CMD.');
  }
  filters = filters || {};
  var tabMode = sanitizeText_(filters.tabMode) || 'SAFE'; // SAFE | CRITICAL | MUST_REJECT | HISTORY
  var q = sanitizeText_(filters.query).toLowerCase();

  var qSh = getOrCreateCorrectionQueueSheet_();
  var lr = qSh.getLastRow();
  var counts = { SAFE: 0, CRITICAL: 0, MUST_REJECT: 0, HISTORY: 0 };
  var rows = [];

  if (lr >= 2) {
    var data = qSh.getRange(2, 1, lr - 1, 22).getDisplayValues();
    for (var i = data.length - 1; i >= 0; i--) {
      var r = data[i];
      var reqId = sanitizeText_(r[0]);
      if (!reqId) continue;
      var tier = sanitizeText_(r[8]).toUpperCase() || 'SAFE';
      var status = sanitizeText_(r[18]).toUpperCase() || 'PENDING';

      if (status === 'PENDING') {
        if (counts.hasOwnProperty(tier)) counts[tier]++;
      } else {
        counts.HISTORY++;
      }

      if (tabMode === 'HISTORY') {
        if (status === 'PENDING') continue;
      } else {
        if (status !== 'PENDING' || tier !== tabMode) continue;
      }

      if (q && r.join(' ').toLowerCase().indexOf(q) === -1) continue;

      rows.push({
        rowNumber: i + 2,
        requestId: reqId,
        submittedDate: r[1],
        submittedBy: r[2],
        submitterEmail: r[3],
        branch: r[4],
        studentId: r[5],
        studentName: r[6],
        admissionsTab: r[7],
        tier: tier,
        riskReason: r[9],
        fieldKey: r[10],
        fieldLabel: r[11],
        currentValue: r[12],
        requestedValue: r[13],
        clarification: r[14],
        colleagueInformed: r[15],
        proofUrl: r[16],
        urgency: r[17],
        status: status,
        reviewedBy: r[19],
        reviewedDate: r[20],
        adminRemarks: r[21]
      });
    }
  }

  return {
    ok: true,
    isCmd: isSuperAdminOnly_(user),
    isSubAdmin: isCertApproverUser_(user),
    counts: counts,
    rows: rows.slice(0, 200)
  };
}

/* ===================== 4. APPROVE (APPLY TO LIVE DB) OR REJECT REQUEST ===================== */

function processCorrectionDecision(creds, payload) {
  var user = authenticateUser_(creds);
  recordUserPresence_(user.email, 'HEARTBEAT');

  var isCmd = isSuperAdminOnly_(user);
  var isSub = isCertApproverUser_(user);
  if (!isCmd && !isSub) throw new Error('Only Superadmin (CMD) or Sub-Admins can process correction requests.');

  var rowNum = parseInt(payload.rowNumber, 10);
  var decision = sanitizeText_(payload.decision).toUpperCase(); // APPROVE | REJECT | MOVE_MUST_REJECT
  var remarks = sanitizeText_(payload.adminRemarks);

  var lock = acquireScopedFastLock_('CORR_DECISION_' + rowNum, 25000, 25, true);
  try {
    var qSh = getOrCreateCorrectionQueueSheet_();
    var r = qSh.getRange(rowNum, 1, 1, 22).getDisplayValues()[0];
    var reqId = sanitizeText_(r[0]);
    if (!reqId) throw new Error('Correction request row not found.');
    if (sanitizeText_(r[18]).toUpperCase() !== 'PENDING') throw new Error('Request ' + reqId + ' was already processed.');

    var tier = sanitizeText_(r[8]).toUpperCase();
    var stuId = sanitizeText_(r[5]).toUpperCase();
    var stuName = toProperCase_(r[6]);
    var admTab = sanitizeText_(r[7]);
    var fieldKey = sanitizeText_(r[10]);
    var fieldLabel = sanitizeText_(r[11]);
    var oldVal = sanitizeText_(r[12]);
    var newVal = sanitizeText_(r[13]);
    var subEmail = sanitizeEmail_(r[3]);
    var todayFmt = formatDdMmmYyyy_(new Date());

    // Sub-Admin can flag any row into MUST_REJECT tab for CMD attention
    if (decision === 'MOVE_MUST_REJECT') {
      setCellNoRestriction_(qSh, rowNum, 9, 'MUST_REJECT');
      setCellNoRestriction_(qSh, rowNum, 10, (r[9] ? (r[9] + ' | ') : '') + 'Flagged by ' + user.staffName + (remarks ? (': ' + remarks) : ''));
      return { ok: true, message: 'Moved ' + reqId + ' to Must Reject tab.' };
    }

    if (decision === 'REJECT') {
      var rejNote = remarks || 'Rejected as per Samyak data policy.';
      writeRowNoRestriction_(qSh, rowNum, 19, ['REJECTED', user.staffName, todayFmt, rejNote]);
      notifyCorrectionOutcome_(subEmail, reqId, stuId, stuName, fieldLabel, oldVal, newVal, 'REJECTED', rejNote, user.staffName);
      return { ok: true, message: 'Rejected ' + reqId + ' (' + stuName + ').' };
    }

    if (decision === 'APPROVE') {
      // Strict Role Gate: Sub-Admins can ONLY approve SAFE (non-financial) requests; CMD can approve SAFE, CRITICAL, and MUST_REJECT overrides
      if (tier !== 'SAFE' && !isCmd) {
        throw new Error('Only CMD (Superadmin) can approve Critical or Must Reject (Override) corrections.');
      }
      if (fieldKey === 'totalRecdFees' || fieldKey === 'receivedFees') {
        throw new Error('Received Fees can never be updated directly. Reject and ask staff to fill the Due Fees Form.');
      }

      var def = getCorrectionFieldDef_(fieldKey);
      if (!def) throw new Error('Unknown target field: ' + fieldKey);

      if (fieldKey === 'feeReceiptDownward') {
        if (!isCmd) throw new Error('Only CMD (Superadmin) can approve downward Fee Receipt revisions.');
        applyApprovedFeeReceiptRevisionAtomicV12_(stuId, admTab, oldVal, newVal, reqId, user, remarks);
      } else if (fieldKey === 'brandCertDiscountUnlock') {
        if (!isCmd) throw new Error('Only CMD (Superadmin) can approve >15% Fee Discount waivers for Brand Certificates.');
        recordApprovedBrandDiscountWaiverV195_(stuId, stuName, r[4], oldVal, newVal, reqId, user, (r[14] ? (r[14] + ' | ') : '') + (remarks || 'Approved by CMD'));
      } else {
        applyApprovedCorrectionToLiveSheets_(admTab, stuId, def, newVal);
      }

      var finalStatus = (tier === 'MUST_REJECT') ? 'APPROVED (OVERRIDE)' : 'APPROVED';
      writeRowNoRestriction_(qSh, rowNum, 19, [finalStatus, user.staffName, todayFmt, remarks || 'Approved & applied to live sheets']);

      SpreadsheetApp.flush();

      // Atomic audit trail in _Log
      try {
        var logSh = (typeof getOrCreatePortalLogSheet_ === 'function') ? getOrCreatePortalLogSheet_() : null;
        if (logSh && typeof appendPortalAuditLogsAtomic_ === 'function') {
          appendPortalAuditLogsAtomic_(logSh, [[
            todayFmt, todayFmt, 'Correction Approved (' + tier + ')',
            user.staffName + ' (' + user.email + ')', stuId, stuName, r[4],
            fieldLabel + ' [' + reqId + ']', oldVal + ' -> ' + newVal
          ]]);
        }
      } catch (eLog) {}

      notifyCorrectionOutcome_(subEmail, reqId, stuId, stuName, fieldLabel, oldVal, newVal, finalStatus, remarks || 'Applied directly to Admissions-2026 Master.', user.staffName);
      return {
        ok: true,
        rowNumber: rowNum,
        studentId: stuId,
        fieldKey: fieldKey,
        newVal: newVal,
        finalStatus: finalStatus,
        message: 'Approved & updated ' + fieldLabel + ' for ' + stuName + ' (' + stuId + ') in live sheets!'
      };
    }

    throw new Error('Invalid decision action.');
  } finally {
    lock.releaseLock();
  }
}

function applyApprovedCorrectionToLiveSheets_(preferredTab, stuId, def, newVal) {
  var valueToWrite = (def.inputType === 'currency') ? parseNumber_(newVal) : newVal;
  var admUpdated = false;
  var newBalance = null, newPctStr = null;

  // 1. Update Admissions-2026
  var admSS = openPortalSheet_('ADMISSIONS');
  var tabOrder = PORTAL_CONFIG.ADMISSIONS_TABS.slice();
  if (preferredTab && tabOrder.indexOf(preferredTab) !== -1) {
    tabOrder.splice(tabOrder.indexOf(preferredTab), 1);
    tabOrder.unshift(preferredTab);
  }

  for (var t = 0; t < tabOrder.length; t++) {
    var aSh = admSS.getSheetByName(tabOrder[t]);
    if (!aSh || aSh.getLastRow() < 3) continue;
    var hit = aSh.getRange(3, 15, aSh.getLastRow() - 2, 1).createTextFinder(stuId).matchEntireCell(true).matchCase(false).findNext();
    if (hit) {
      var rNum = hit.getRow();
      setCellNoRestriction_(aSh, rNum, def.admCol, valueToWrite);
      if (def.inputType === 'date') aSh.getRange(rNum, def.admCol).setNumberFormat('dd-MMM-yyyy');

      // If Total Fees changed, recalculate Balance & % Paid (NEVER modifying Col Q Received Fees!)
      if (def.key === 'totalFees') {
        var recd = parseNumber_(aSh.getRange(rNum, 17).getDisplayValue());
        newBalance = Math.max(0, valueToWrite - recd);
        newPctStr = valueToWrite > 0 ? (Math.round((recd / valueToWrite) * 100) + '%') : '0%';
        if (!aSh.getRange(rNum, 2).getFormula()) setCellNoRestriction_(aSh, rNum, 2, newBalance);
        if (!aSh.getRange(rNum, 3).getFormula()) setCellNoRestriction_(aSh, rNum, 3, newPctStr);
        if (newBalance <= 0) writeRowNoRestriction_(aSh, rNum, 18, [0, '', '', '']);
      }
      admUpdated = true;
      break;
    }
  }
  if (!admUpdated) throw new Error('Student Enrolment ID "' + stuId + '" could not be located in Admissions-2026.');

  // Single-Sheet Architecture: Admissions-2026 is the sole student master (SAMYAK STUDENT SHEET retired).
}

function notifyCorrectionOutcome_(toEmail, reqId, stuId, stuName, fieldLabel, oldVal, newVal, outcome, remarks, reviewer) {
  try {
    if (!toEmail || toEmail.indexOf('@') === -1) return;
    var color = outcome.indexOf('APPROVED') !== -1 ? '#15803d' : '#b91c1c';
    safeCompliantSendMailV142_({
      to: toEmail,
      subject: '[' + outcome + '] Correction ' + reqId + ' — ' + stuName + ' (' + stuId + ')',
      htmlBody: '<div style="font-family:Arial,sans-serif;max-width:580px;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;">' +
        '<div style="background:' + color + ';color:#fff;padding:14px 18px;font-weight:800;">Correction Request ' + escCert_(outcome) + ' (' + escCert_(reqId) + ')</div>' +
        '<div style="padding:16px 18px;font-size:13.5px;line-height:1.6;">' +
        '<p><strong>Student:</strong> ' + escCert_(stuName) + ' (' + escCert_(stuId) + ')<br>' +
        '<strong>Field:</strong> ' + escCert_(fieldLabel) + '<br>' +
        '<strong>Change:</strong> ' + escCert_(oldVal || '(empty)') + ' &rarr; <strong>' + escCert_(newVal) + '</strong><br>' +
        '<strong>Reviewed By:</strong> ' + escCert_(reviewer) + '<br>' +
        '<strong>Remarks:</strong> ' + escCert_(remarks) + '</p></div></div>',
      category: 'STAFF_INTERNAL',
      contextLabel: 'Correction Outcome (' + reqId + ')'
    });
  } catch (e) {}
}
// === END OF CorrectionsManager.gs ===

/* ===================== 5. v12.0 ZERO-FINANCIAL-LOSS FEE RECEIPT REVISION & INCENTIVE CLAWBACK ENGINE ===================== */

function listStudentPaymentReceiptsCoreV12_(stuId) {
  var idUp = sanitizeText_(stuId).toUpperCase();
  if (!idUp) return [];
  var feeSS = openPortalSheet_('FEES_FORM');
  var receipts = [];

  // 1. Scan NEW tab (Col 17 = Enrolment ID, Col 18 = Accounted On / Settled, Col 19 = Fees Received, Col 20 = Payment Mode)
  var nSh = feeSS.getSheetByName(PORTAL_CONFIG.NEW_FORM_TAB);
  if (nSh && nSh.getLastRow() >= 2) {
    var stN = (typeof inspectNewTabStructure_ === 'function') ? inspectNewTabStructure_() : { coreCols: { feesReceived: 19, paymentMode: 20, receiptNo: 29, collectedBy: 4 } };
    var idColN = 17;
    var hitsN = nSh.getRange(2, idColN, nSh.getLastRow() - 1, 1).createTextFinder(idUp).matchEntireCell(true).matchCase(false).findAll();
    for (var i = 0; i < hitsN.length; i++) {
      var rn = hitsN[i].getRow();
      var r = nSh.getRange(rn, 1, 1, Math.min(40, nSh.getLastColumn())).getDisplayValues()[0];
      var recCol = (stN.coreCols && stN.coreCols.feesReceived) ? stN.coreCols.feesReceived : 19;
      var modeCol = (stN.coreCols && stN.coreCols.paymentMode) ? stN.coreCols.paymentMode : 20;
      var rcptCol = (stN.coreCols && stN.coreCols.receiptNo) ? stN.coreCols.receiptNo : 29;
      var collCol = (stN.coreCols && stN.coreCols.collectedBy) ? stN.coreCols.collectedBy : 4;
      var amt = parseNumber_(r[recCol - 1]);
      var settled = sanitizeText_(r[17]); // Col R (18)
      receipts.push({
        receiptKey: 'NEW:' + rn,
        sheetTab: 'NEW',
        rowNumber: rn,
        amountCol: recCol,
        date: formatDdMmmYyyy_(r[0]),
        receiptNo: rcptCol > 0 ? sanitizeText_(r[rcptCol - 1]) : '',
        paymentMode: modeCol > 0 ? (sanitizeText_(r[modeCol - 1]) || 'Cash') : 'Cash',
        currentAmount: amt,
        collectedBy: collCol > 0 ? sanitizeText_(r[collCol - 1]) : sanitizeText_(r[1]),
        branch: sanitizeText_(r[7] || r[4]),
        settledStamp: settled,
        isSettled: Boolean(settled && settled.toLowerCase() !== 'partner')
      });
    }
  }

  // 2. Scan DUE tab (Col 7 = Enrolment ID, Col 12 = Given To / Settled, Col 13 = Mode, Col 14 = Amount, Col 24 = Receipt No)
  var dSh = feeSS.getSheetByName(PORTAL_CONFIG.DUE_FORM_TAB);
  if (dSh && dSh.getLastRow() >= 2) {
    var hitsD = dSh.getRange(2, 7, dSh.getLastRow() - 1, 1).createTextFinder(idUp).matchEntireCell(true).matchCase(false).findAll();
    for (var j = 0; j < hitsD.length; j++) {
      var drn = hitsD[j].getRow();
      var dr = dSh.getRange(drn, 1, 1, Math.min(30, dSh.getLastColumn())).getDisplayValues()[0];
      var damt = parseNumber_(dr[13]); // Col N (14)
      var dSettled = sanitizeText_(dr[11]); // Col L (12)
      receipts.push({
        receiptKey: 'DUE:' + drn,
        sheetTab: 'DUE',
        rowNumber: drn,
        amountCol: 14,
        date: formatDdMmmYyyy_(dr[1] || dr[0]),
        receiptNo: sanitizeText_(dr[23]),
        paymentMode: sanitizeText_(dr[12]) || 'Cash',
        currentAmount: damt,
        collectedBy: sanitizeText_(dr[2]),
        branch: sanitizeText_(dr[4]),
        settledStamp: dSettled,
        isSettled: Boolean(dSettled && dSettled.toLowerCase() !== 'partner')
      });
    }
  }

  return receipts;
}

function lookupStudentFeeReceiptsForRevisionV12(creds, rawStuId) {
  var user = authenticateUser_(creds);
  var stuId = sanitizeText_(rawStuId).toUpperCase();
  if (!stuId) throw new Error('Student Enrolment ID is required.');
  var liveLookup = lookupStudentForCorrection(creds, stuId);
  var liveRec = null;
  for (var i = 0; i < (liveLookup.matches || []).length; i++) {
    if (liveLookup.matches[i].studentId === stuId) { liveRec = liveLookup.matches[i]; break; }
  }
  if (!liveRec) throw new Error('Student not found in your authorized Admissions-2026 records.');

  var receipts = listStudentPaymentReceiptsCoreV12_(stuId);
  var branchCashBal = null;
  try {
    if (typeof scanUnsettledCashLedgerCoreV8_ === 'function') {
      var scan = scanUnsettledCashLedgerCoreV8_(null, {}, true);
      var bKey = normalizeCanonicalBranchKeyV82_(liveRec.branch);
      if (scan && scan.byBranch && scan.byBranch[bKey]) {
        branchCashBal = Math.round(scan.byBranch[bKey].balance || 0);
      }
    }
  } catch (eC) {}

  return {
    ok: true,
    studentId: stuId,
    branch: liveRec.branch,
    totalFees: parseNumber_(liveRec.totalFees),
    totalRecdFees: parseNumber_(liveRec.totalRecdFees),
    branchUnsettledCash: branchCashBal,
    receipts: receipts
  };
}

function verifyFeeReceiptRevisionTargetV12_(stuId, liveRec, rawReceiptKey, rawNewAmt) {
  var rKey = sanitizeText_(rawReceiptKey).toUpperCase();
  // Support either payload.receiptKey ("DUE:45") or encoded "DUE:45|3000"
  if (rKey.indexOf('|') !== -1) rKey = sanitizeText_(rKey.split('|')[0]).toUpperCase();
  if (!/^(NEW|DUE):\d+$/.test(rKey)) {
    throw new Error('Please select the exact NEW or DUE payment receipt row that was entered wrong.');
  }
  var newAmt = parseNumber_(rawNewAmt);
  if (isNaN(newAmt) || newAmt < 0) {
    throw new Error('Corrected receipt amount must be Rs. 0 or a valid positive number.');
  }

  var receipts = listStudentPaymentReceiptsCoreV12_(stuId);
  var target = null;
  for (var i = 0; i < receipts.length; i++) {
    if (receipts[i].receiptKey === rKey) { target = receipts[i]; break; }
  }
  if (!target) {
    throw new Error('Receipt ' + rKey + ' was not found for Student ID ' + stuId + '.');
  }
  if (newAmt >= target.currentAmount) {
    throw new Error('To ADD or increase fee received, always submit the Due Fees Form. This request is strictly for reducing an over-entered receipt (Current: Rs.' + target.currentAmount + ').');
  }

  var delta = Math.round((target.currentAmount - newAmt) * 100) / 100;
  var totalFees = parseNumber_(liveRec.totalFees);
  var curTotalRecd = parseNumber_(liveRec.totalRecdFees);
  var newTotalRecd = Math.max(0, curTotalRecd - delta);
  var newBalance = Math.max(0, totalFees - newTotalRecd);

  // Check 1: Unsettled Cash Shortfall
  var branchCash = 0, cashShortfall = 0;
  if (!target.isSettled && target.paymentMode.toLowerCase() === 'cash' && typeof scanUnsettledCashLedgerCoreV8_ === 'function') {
    try {
      var scan = scanUnsettledCashLedgerCoreV8_(null, {}, true);
      var bKey = normalizeCanonicalBranchKeyV82_(target.branch || liveRec.branch);
      branchCash = (scan && scan.byBranch && scan.byBranch[bKey]) ? Math.round(scan.byBranch[bKey].balance || 0) : 0;
      if (branchCash < delta) cashShortfall = Math.round(delta - branchCash);
    } catch (eSc) {}
  }

  // Check 2: Certificate / Completion status
  var hasCertOrComp = /over|complete|cert/i.test(String(liveRec.currentStatus || ''));
  if (!hasCertOrComp) {
    try {
      var cSS = openPortalSheet_('CERT');
      var cSh = cSS.getSheetByName(PORTAL_CONFIG.CERT_TAB);
      if (cSh && cSh.getLastRow() >= 2) {
        var cHit = cSh.getRange(2, 4, cSh.getLastRow() - 1, 1).createTextFinder(stuId).matchEntireCell(true).matchCase(false).findNext();
        if (cHit) hasCertOrComp = true;
      }
    } catch (eCert) {}
  }

  return {
    receiptKey: rKey,
    sheetTab: target.sheetTab,
    rowNumber: target.rowNumber,
    oldAmt: target.currentAmount,
    newAmt: newAmt,
    delta: delta,
    paymentMode: target.paymentMode,
    receiptNo: target.receiptNo,
    collectedBy: target.collectedBy,
    isSettledInHisab: target.isSettled,
    settledStamp: target.settledStamp,
    branchUnsettledCash: branchCash,
    cashShortfallRs: cashShortfall,
    hasCertOrCompleted: hasCertOrComp,
    newTotalRecd: newTotalRecd,
    newBalance: newBalance,
    currentDisplay: rKey + ' | ' + target.paymentMode + (target.receiptNo ? (' | Rcpt #' + target.receiptNo) : '') + ' | Rs.' + target.currentAmount + (target.isSettled ? (' [Settled: ' + target.settledStamp + ']') : ' [Unsettled]'),
    requestedDisplay: rKey + ' -> Rs.' + newAmt + ' (Reduce by Rs.' + delta + ' | New Total Recd: Rs.' + newTotalRecd + ', New Bal: Rs.' + newBalance + ')'
  };
}

function getOrCreateIncentiveClawbackSheetV12_(feeSS) {
  var hubSS = openPortalSheet_('PORTAL_HUB');
  var tabName = '_Incentive_Clawback_Ledger';
  var sh = hubSS.getSheetByName(tabName);
  if (!sh) {
    sh = hubSS.insertSheet(tabName);
    sh.getRange(1, 1, 1, 22).setValues([[
      'Revision_ID', 'Approved_Date', 'Approved_By_CMD', 'Branch', 'Student_ID',
      'Student_Name', 'Receipt_Sheet', 'Receipt_Row', 'Payment_Mode', 'Old_Receipt_Amt',
      'New_Receipt_Amt', 'Clawback_Delta_Rs', 'Old_Total_Recd', 'New_Total_Recd', 'New_Pct_Paid',
      'Collected_By', 'Main_Counselor', 'Helping_Counselor', 'Tele_Caller', 'Added_By',
      'Hisab_Settled_State', 'Payroll_Incentive_Action'
    ]]).setFontWeight('bold').setBackground('#7c2d12').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

function applyApprovedFeeReceiptRevisionAtomicV12_(stuId, preferredTab, oldValDisp, newValDisp, reqId, approverUser, adminRemarks) {
  var mOld = String(oldValDisp || '').match(/^(NEW|DUE):(\d+)\b.*?\bRs\.([0-9.]+)/i);
  var mNew = String(newValDisp || '').match(/^(NEW|DUE):(\d+)\s*->\s*Rs\.([0-9.]+)/i);
  if (!mOld || !mNew || mOld[1].toUpperCase() !== mNew[1].toUpperCase() || mOld[2] !== mNew[2]) {
    throw new Error('Invalid encoded Fee Receipt reference on request ' + reqId + '.');
  }
  var sheetTab = mNew[1].toUpperCase();
  var targetRow = parseInt(mNew[2], 10);
  var expectedOldAmt = parseNumber_(mOld[3]);
  var targetNewAmt = parseNumber_(mNew[3]);
  if (targetNewAmt < 0 || targetNewAmt >= expectedOldAmt) {
    throw new Error('Invalid downward target amount Rs.' + targetNewAmt + ' vs Rs.' + expectedOldAmt + '.');
  }

  var feeSS = openPortalSheet_('FEES_FORM');
  var todayFmt = formatDdMmmYyyy_(new Date());
  var auditNote = '[FEE_REVISED ' + reqId + ': Rs.' + expectedOldAmt + '->Rs.' + targetNewAmt + ' by ' + approverUser.staffName + ' on ' + todayFmt + ']';

  // 1. Verify & update the exact NEW or DUE row in 2026 Fees Received Form (Responses) -> directly updates HISAB & Cash in Hand!
  var payMode = 'Cash', settledStamp = '', collectedBy = '';
  if (sheetTab === 'NEW') {
    var nSh = feeSS.getSheetByName(PORTAL_CONFIG.NEW_FORM_TAB);
    var stN = (typeof inspectNewTabStructure_ === 'function') ? inspectNewTabStructure_() : { coreCols: { feesReceived: 19, paymentMode: 20, collectedBy: 4 } };
    var recCol = (stN.coreCols && stN.coreCols.feesReceived) ? stN.coreCols.feesReceived : 19;
    var modeCol = (stN.coreCols && stN.coreCols.paymentMode) ? stN.coreCols.paymentMode : 20;
    var collCol = (stN.coreCols && stN.coreCols.collectedBy) ? stN.coreCols.collectedBy : 4;
    var rowIdN = sanitizeText_(nSh.getRange(targetRow, 17).getDisplayValue()).toUpperCase();
    var liveAmtN = parseNumber_(nSh.getRange(targetRow, recCol).getDisplayValue());
    if (rowIdN !== stuId) throw new Error('Safety Abort: NEW Row ' + targetRow + ' belongs to "' + rowIdN + '", not "' + stuId + '".');
    if (Math.abs(liveAmtN - expectedOldAmt) > 1) {
      throw new Error('Safety Abort: NEW Row ' + targetRow + ' amount changed since request submission (Expected Rs.' + expectedOldAmt + ', Found Rs.' + liveAmtN + ').');
    }
    payMode = modeCol > 0 ? (sanitizeText_(nSh.getRange(targetRow, modeCol).getDisplayValue()) || 'Cash') : 'Cash';
    settledStamp = sanitizeText_(nSh.getRange(targetRow, 18).getDisplayValue());
    collectedBy = collCol > 0 ? sanitizeText_(nSh.getRange(targetRow, collCol).getDisplayValue()) : '';
    setCellNoRestriction_(nSh, targetRow, recCol, targetNewAmt);
    var prevAuditN = sanitizeText_(nSh.getRange(targetRow, 63).getDisplayValue());
    setCellNoRestriction_(nSh, targetRow, 63, (prevAuditN ? (prevAuditN + ' | ') : '') + auditNote);
  } else {
    var dSh = feeSS.getSheetByName(PORTAL_CONFIG.DUE_FORM_TAB);
    var rowIdD = sanitizeText_(dSh.getRange(targetRow, 7).getDisplayValue()).toUpperCase();
    var liveAmtD = parseNumber_(dSh.getRange(targetRow, 14).getDisplayValue());
    if (rowIdD !== stuId) throw new Error('Safety Abort: DUE Row ' + targetRow + ' belongs to "' + rowIdD + '", not "' + stuId + '".');
    if (Math.abs(liveAmtD - expectedOldAmt) > 1) {
      throw new Error('Safety Abort: DUE Row ' + targetRow + ' amount changed since request submission (Expected Rs.' + expectedOldAmt + ', Found Rs.' + liveAmtD + ').');
    }
    payMode = sanitizeText_(dSh.getRange(targetRow, 13).getDisplayValue()) || 'Cash';
    settledStamp = sanitizeText_(dSh.getRange(targetRow, 12).getDisplayValue());
    collectedBy = sanitizeText_(dSh.getRange(targetRow, 3).getDisplayValue());
    setCellNoRestriction_(dSh, targetRow, 14, targetNewAmt);
    var prevRemD = sanitizeText_(dSh.getRange(targetRow, 17).getDisplayValue());
    setCellNoRestriction_(dSh, targetRow, 17, (prevRemD ? (prevRemD + ' | ') : '') + auditNote);
  }

  var delta = Math.round((expectedOldAmt - targetNewAmt) * 100) / 100;

  // 2. Atomically update Admissions-2026 (Col Q Received Fees, Col B Balance, Col C % Paid, Col R Inst1, Status/Journey if unpaid!)
  var admSS = openPortalSheet_('ADMISSIONS');
  var tabOrder = PORTAL_CONFIG.ADMISSIONS_TABS.slice();
  if (preferredTab && tabOrder.indexOf(preferredTab) !== -1) {
    tabOrder.splice(tabOrder.indexOf(preferredTab), 1);
    tabOrder.unshift(preferredTab);
  }
  var admFound = false;
  var stuName = '', branch = '', oldTotalRecd = 0, newTotalRecd = 0, newPctStr = '0%', mainC = '', helpC = '', teleC = '', addedBy = '';

  for (var t = 0; t < tabOrder.length; t++) {
    var aSh = admSS.getSheetByName(tabOrder[t]);
    if (!aSh || aSh.getLastRow() < 3) continue;
    var hit = aSh.getRange(3, 15, aSh.getLastRow() - 2, 1).createTextFinder(stuId).matchEntireCell(true).matchCase(false).findNext();
    if (hit) {
      var rNum = hit.getRow();
      var rowVals = aSh.getRange(rNum, 1, 1, Math.max(38, aSh.getLastColumn())).getDisplayValues()[0];
      stuName = toProperCase_(rowVals[0]);
      branch = sanitizeText_(rowVals[5]);
      var totalFees = parseNumber_(rowVals[13]);
      oldTotalRecd = parseNumber_(rowVals[16]);
      newTotalRecd = Math.max(0, Math.round((oldTotalRecd - delta) * 100) / 100);
      var newBal = Math.max(0, Math.round((totalFees - newTotalRecd) * 100) / 100);
      newPctStr = totalFees > 0 ? (Math.round((newTotalRecd / totalFees) * 100) + '%') : '0%';
      mainC = sanitizeText_(rowVals[24]);
      helpC = sanitizeText_(rowVals[25]);
      teleC = sanitizeText_(rowVals[26]);
      addedBy = sanitizeText_(rowVals[27]);

      setCellNoRestriction_(aSh, rNum, 17, newTotalRecd);
      if (!aSh.getRange(rNum, 2).getFormula()) setCellNoRestriction_(aSh, rNum, 2, newBal);
      if (!aSh.getRange(rNum, 3).getFormula()) setCellNoRestriction_(aSh, rNum, 3, newPctStr);

      if (newBal > 0) {
        var curI2 = parseNumber_(rowVals[19]);
        setCellNoRestriction_(aSh, rNum, 18, Math.max(0, newBal - curI2));
        setCellNoRestriction_(aSh, rNum, 31, 'Installments');
        // Re-engage completion & certificate lock if student had been marked OVER / Completed!
        var curSt = sanitizeText_(rowVals[11]);
        if (/over|complete/i.test(curSt)) {
          setCellNoRestriction_(aSh, rNum, 12, 'In Process');
        }
        if (aSh.getMaxColumns() >= PORTAL_CONFIG.JOURNEY_COL) {
          var curJ = sanitizeText_(aSh.getRange(rNum, PORTAL_CONFIG.JOURNEY_COL).getDisplayValue());
          if (/over|cert/i.test(curJ)) {
            setCellNoRestriction_(aSh, rNum, PORTAL_CONFIG.JOURNEY_COL, 'Course In Process');
          }
        }
      }
      var prevCom = sanitizeText_(rowVals[37]);
      setCellNoRestriction_(aSh, rNum, 38, (prevCom ? (prevCom + ' | ') : '') + auditNote);
      admFound = true;
      break;
    }
  }
  if (!admFound) throw new Error('Student Enrolment ID "' + stuId + '" could not be located in Admissions-2026.');

  // 3. Record Incentive Clawback & Attribution Adjustment in _Incentive_Clawback_Ledger
  var clawSh = getOrCreateIncentiveClawbackSheetV12_(feeSS);
  var clawRow = [
    reqId, todayFmt, approverUser.staffName, branch, stuId,
    stuName, sheetTab, targetRow, payMode, expectedOldAmt,
    targetNewAmt, -delta, oldTotalRecd, newTotalRecd, newPctStr,
    collectedBy, mainC, helpC, teleC, addedBy,
    settledStamp ? ('SETTLED (' + settledStamp + ')') : 'UNSETTLED_AUTO_ADJUSTED',
    'CLAWBACK_OR_RECOMPUTE (-Rs.' + delta + ')'
  ];
  if (typeof appendPortalAuditLogsAtomic_ === 'function') {
    appendPortalAuditLogsAtomic_(clawSh, [clawRow]);
  } else {
    clawSh.appendRow(clawRow);
  }

  // 4. Flush & invalidate Cash Passbook / Student Delta caches immediately so HISAB, Cash in Hand & Student Sheet show exact new figures in 0s!
  try { SpreadsheetApp.flush(); } catch (eFl) {}
  if (typeof invalidateRecentFeesDigestCacheV81_ === 'function') invalidateRecentFeesDigestCacheV81_();
  if (typeof recordStudentDeltaPatchV90_ === 'function') {
    recordStudentDeltaPatchV90_(stuId, { refreshFromMaster: true, touchedToday: true });
  }
}


function computeCorrBrandDiscountSummaryV195_(stuId, courseRaw, branchRaw, agreedFeeRs) {
  try {
    if (typeof matchCourseInSmartCatalogV195_ !== 'function') {
      return sanitizeText_(courseRaw) + ' • Agreed Fee Rs.' + Math.round(agreedFeeRs || 0);
    }
    var m = matchCourseInSmartCatalogV195_(courseRaw, branchRaw);
    var std = Number(m.stdFeeRs) || 0;
    var agr = Number(agreedFeeRs) || 0;
    var pct = (std > 0 && agr > 0 && agr < std) ? (Math.round(((std - agr) / std) * 1000) / 10) : 0;
    return sanitizeText_(courseRaw) + ' | Agreed Rs.' + agr.toLocaleString('en-IN') + ' vs Std Rs.' + std.toLocaleString('en-IN') + ' (' + pct + '% Discount)';
  } catch (e) {
    return sanitizeText_(courseRaw) + ' • Agreed Rs.' + Math.round(agreedFeeRs || 0);
  }
}
