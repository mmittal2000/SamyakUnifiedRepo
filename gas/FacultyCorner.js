/**
 * ============================================================================
 * SAMYAK ONE PORTAL — MODULAR FACULTY CORNER, MAKER-CHECKER STUDIO,
 * HQ FACULTY INTELLIGENCE, ABSENTEE WATCH & DIGITAL CLASSROOM (FacultyCorner.gs v6.2)
 * ============================================================================
 * - Strict P / A Attendance Only (Present / Absent — zero "L" option)
 * - Dedicated CacheService Fast Lock + Single-Pass Bulk Reads/Writes (zero ScriptLock collisions)
 * - Open Content Creation by ANY Staff -> Maker-Checker Approval Queue (Admin + Designated Approvers)
 * - "Who Created What" Attribution + Auto-Sharing Across Same & Similar/Correlated Courses
 * - 3-Step Guided Test Creation Wizard Backend (saveWizardTestBundle)
 * - Faculty Motivation Scorecards, Missing-Course Nudges & 1-Click HQ WhatsApp Reminders
 * - Standalone Student & Alumni Digital Classroom (?classroom=1) with zero HtmlService scriptlet traps
 * - Strictly ZERO backtick literals for 100% clean Apps Script editor copy-paste
 * ============================================================================
 */

var FC_CFG = {
  BATCHES_TAB: '_Faculty_Batches',
  BATCH_STU_TAB: '_Batch_Students',
  ATT_TAB: '_Batch_Attendance',
  DIARY_TAB: '_Daily_Class_Diary',
  PROGRESS_TAB: '_Classroom_Progress',
  NOTES_TAB: '_Course_Notes',
  LABS_TAB: '_Course_Labs',
  QUIZ_TAB: '_Course_QuizBank',
  NOTES_DRIVE_FOLDER: 'Samyak Classroom Notes',
  APPROVERS_PROP_KEY: 'FACULTY_CONTENT_APPROVERS_JSON'
};

/* ===================== 1. ROLES, DESIGNATED APPROVERS & COURSE SIMILARITY ===================== */

function isPureFacultyRole_(roleStr) {
  var r = sanitizeText_(roleStr).toUpperCase();
  return r === 'FACULTY' || r === 'TRAINER' || r === 'INSTRUCTOR';
}

function isDualFacultyCounselorRole_(roleStr) {
  var r = sanitizeText_(roleStr).toUpperCase().replace(/\s+/g, '');
  return r === 'FACULTY-COUNSELOR' || r === 'FACULTYCOUNSELOR' || r === 'COUNSELOR-FACULTY' ||
         r === 'FACULTY/COUNSELOR' || r === 'COUNSELOR/FACULTY' || r === 'FACULTY-COUNSELLOR';
}

function isAdminRoleForContent_(user) {
  if (!user) return false;
  var r = sanitizeText_(user.role).toUpperCase();
  return Boolean(
    isFounderEmail_(user.email) ||
    user.canViewAllBranches && (r === 'SUPERADMIN' || r === 'HQ' || r === 'SUB-ADMIN' || r === 'SUBADMIN' || r === 'ADMIN' || r === 'HEAD OFFICE') ||
    r === 'SUPERADMIN' || r === 'HQ' || r === 'SUB-ADMIN' || r === 'SUBADMIN' || r === 'ADMIN' || r === 'HEAD OFFICE'
  );
}

function getDesignatedApproverEmails_() {
  var list = [];
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(FC_CFG.APPROVERS_PROP_KEY) || '[]';
    var parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      parsed.forEach(function(em) {
        var c = sanitizeEmail_(em);
        if (c && list.indexOf(c) === -1) list.push(c);
      });
    }
  } catch (e) {}
  return list;
}

function isContentApprover_(user) {
  if (!user) return false;
  if (isAdminRoleForContent_(user)) return true;
  var myEm = sanitizeEmail_(user.email);
  var desig = getDesignatedApproverEmails_();
  return desig.indexOf(myEm) !== -1;
}

/**
 * Per user requirement ("Data for students in faculty tab should be created by anyone,
 * but should be sent for approval once to designated people, moreover admin roles"):
 * Any active authenticated portal user can open Faculty Corner / Content Studio to create
 * student Notes, Labs, and Guided Tests (while student rosters stay strictly role-scoped!).
 */
function canAccessFacultyCorner_(user) {
  return Boolean(user && user.email);
}

function normalizeFacToken_(s) {
  return sanitizeText_(s).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function extractFacTokens_(rawStr) {
  var map = {};
  String(rawStr || '').split(/[,;\/&\n|]+/).forEach(function(part) {
    var clean = sanitizeText_(part);
    var tok = normalizeFacToken_(clean);
    if (tok && tok.length >= 2) map[tok] = clean;
  });
  return map;
}

function buildUserFacultyMatchTokens_(user, overrideFacultyCode) {
  var tokens = {};
  if (overrideFacultyCode && sanitizeText_(overrideFacultyCode).toUpperCase() !== 'ALL') {
    var ov = extractFacTokens_(overrideFacultyCode);
    Object.keys(ov).forEach(function(k) { tokens[k] = true; });
    return tokens;
  }
  if (user && user.facultyCode) {
    var fc = extractFacTokens_(user.facultyCode);
    Object.keys(fc).forEach(function(k) { tokens[k] = true; });
  }
  if (user && user.staffName) {
    var cleanStaff = String(user.staffName).replace(/\(.*?\)/g, '').trim();
    var sn = extractFacTokens_(cleanStaff);
    Object.keys(sn).forEach(function(k) { tokens[k] = true; });
  }
  return tokens;
}

function rowMatchesFacultyTokens_(colM, colP, facTokens) {
  if (!facTokens) return false;
  var keys = Object.keys(facTokens);
  if (!keys.length) return false;
  var rowToks = extractFacTokens_(String(colM || '') + ',' + String(colP || ''));
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (rowToks[k]) return true;
    var rKeys = Object.keys(rowToks);
    for (var j = 0; j < rKeys.length; j++) {
      if (rKeys[j].length >= 4 && k.length >= 4 && (rKeys[j].indexOf(k) !== -1 || k.indexOf(rKeys[j]) !== -1)) {
        return true;
      }
    }
  }
  return false;
}

/* ---- SMART SAME-COURSE & SIMILAR-COURSE CORRELATION ENGINE ---- */

var COURSE_SIMILARITY_FAMILIES_ = [
  ['excel', 'advanced excel', 'adv excel', 'mis', 'ms office', 'adfa', 'adca', 'dca', 'office automation'],
  ['tally', 'tally prime', 'tally erp', 'gst', 'accounting', 'adfa', 'busy', 'income tax'],
  ['python', 'data analytics', 'data science', 'machine learning', 'ai', 'artificial intelligence', 'power bi', 'sql', 'django'],
  ['c', 'c++', 'dsa', 'data structures', 'java', 'core java', 'advanced java', 'oop', 'programming'],
  ['web designing', 'full stack', 'html', 'css', 'javascript', 'react', 'mern', 'php', 'ui ux', 'wordpress'],
  ['autocad', 'civil cad', 'mechanical cad', 'electrical cad', 'revit', '3ds max', '3d studio max', 'solidworks', 'staad pro', 'sketchup', 'interior'],
  ['graphic design', 'photoshop', 'illustrator', 'coreldraw', 'indesign', 'video editing', 'premiere'],
  ['digital marketing', 'seo', 'social media', 'google ads', 'performance marketing'],
  ['cyber security', 'ethical hacking', 'ccna', 'networking', 'linux', 'cloud', 'aws'],
  ['spoken english', 'english', 'personality development', 'communication', 'ielts', 'interview'],
  ['rscit', 'rs-cit', 'ccc', 'basic computer', 'dca', 'adca']
];

function normCourseKey_(s) {
  return sanitizeText_(s).toLowerCase().replace(/[^a-z0-9+ ]/g, ' ').replace(/\s+/g, ' ').trim();
}

function getSimilarCourseSuggestions_(courseName) {
  var cNorm = normCourseKey_(courseName);
  if (!cNorm) return [];
  var out = {};
  try {
    var corr = lookupCorrelatedCourses_(courseName);
    if (corr && corr.official) out[corr.official] = true;
    if (corr && corr.upsell) {
      String(corr.upsell).split(',').forEach(function(u) {
        var cl = sanitizeText_(u);
        if (cl) out[cl] = true;
      });
    }
  } catch (e) {}
  COURSE_SIMILARITY_FAMILIES_.forEach(function(fam) {
    var hit = fam.some(function(tok) {
      return cNorm === tok || (tok.length >= 3 && cNorm.indexOf(tok) !== -1) || (cNorm.length >= 3 && tok.indexOf(cNorm) !== -1);
    });
    if (hit) {
      fam.forEach(function(tok) {
        if (tok !== cNorm && tok.length >= 3) {
          out[toProperCase_(tok).replace(/\bAi\b/g, 'AI').replace(/\bMis\b/g, 'MIS').replace(/\bGst\b/g, 'GST').replace(/\bCad\b/g, 'CAD').replace(/\bAdca\b/g, 'ADCA').replace(/\bAdfa\b/g, 'ADFA').replace(/\bDca\b/g, 'DCA')] = true;
        }
      });
    }
  });
  return Object.keys(out).slice(0, 8);
}

/**
 * Returns 'EXACT' if content matches the target course/batch directly,
 * 'SIMILAR' if it matches via Similar_Courses tags, Course_Master_Ref, or skill-family cluster,
 * or '' if unrelated.
 */
function matchContentToCourseScope_(contentCourse, similarTagsRaw, targetCourse, extraBatchSubjectsMap) {
  var cNorm = normCourseKey_(contentCourse);
  var tNorm = normCourseKey_(targetCourse);
  if (!cNorm) return '';

  // 1. Direct / Batch Subject match
  if (tNorm && (cNorm === tNorm || (cNorm.length >= 3 && tNorm.indexOf(cNorm) !== -1) || (tNorm.length >= 3 && cNorm.indexOf(tNorm) !== -1))) {
    return 'EXACT';
  }
  if (extraBatchSubjectsMap) {
    var bKeys = Object.keys(extraBatchSubjectsMap);
    for (var b = 0; b < bKeys.length; b++) {
      var bk = normCourseKey_(bKeys[b]);
      if (bk && (cNorm === bk || (cNorm.length >= 3 && bk.indexOf(cNorm) !== -1) || (bk.length >= 3 && cNorm.indexOf(bk) !== -1))) {
        return 'EXACT';
      }
    }
  }
  if (!tNorm) return '';

  // 2. Explicit Similar_Courses tags on the content item
  if (similarTagsRaw) {
    var simList = String(similarTagsRaw).split(/[,;|]+/);
    for (var s = 0; s < simList.length; s++) {
      var sk = normCourseKey_(simList[s]);
      if (sk && (sk === tNorm || (sk.length >= 3 && tNorm.indexOf(sk) !== -1) || (tNorm.length >= 3 && sk.indexOf(tNorm) !== -1))) {
        return 'SIMILAR';
      }
    }
  }

  // 3. Domain Skill-Family Cluster match
  for (var f = 0; f < COURSE_SIMILARITY_FAMILIES_.length; f++) {
    var fam = COURSE_SIMILARITY_FAMILIES_[f];
    var cIn = fam.some(function(tok) { return cNorm === tok || (tok.length >= 4 && cNorm.indexOf(tok) !== -1); });
    if (!cIn) continue;
    var tIn = fam.some(function(tok) { return tNorm === tok || (tok.length >= 4 && tNorm.indexOf(tok) !== -1); });
    if (tIn) return 'SIMILAR';
  }
  return '';
}

/* ===================== 2. AUTO-PROVISIONING & SCHEMA MIGRATION ===================== */

function getOrCreateSheetWithHeaders_(ss, tabName, headers, hideSheetFlag) {
  var sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
    sh.getRange(1, 1, 1, headers.length)
      .setValues([headers])
      .setFontWeight('bold')
      .setBackground('#0b1f44')
      .setFontColor('#ffffff');
    sh.setFrozenRows(1);
    if (hideSheetFlag) {
      try { sh.hideSheet(); } catch (eH) {}
    }
  } else {
    if (sh.getMaxColumns() < headers.length) {
      sh.insertColumnsAfter(sh.getMaxColumns(), headers.length - sh.getMaxColumns());
    }
    var curH = sh.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
    var needHdrWrite = false;
    for (var i = 0; i < headers.length; i++) {
      if (!sanitizeText_(curH[i])) {
        curH[i] = headers[i];
        needHdrWrite = true;
      }
    }
    if (needHdrWrite) {
      sh.getRange(1, 1, 1, headers.length)
        .setValues([curH])
        .setFontWeight('bold')
        .setBackground('#0b1f44')
        .setFontColor('#ffffff');
    }
  }
  return sh;
}

function ensureFacultyOperationalSheets_() {
  var admSS = openPortalSheet_('PORTAL_HUB');
  var batchesSh = getOrCreateSheetWithHeaders_(admSS, FC_CFG.BATCHES_TAB, [
    'Batch_ID', 'Batch_Name', 'Branch', 'Course_Subject', 'Faculty_Code', 'Faculty_Name',
    'Batch_Time', 'Live_Meet_URL', 'Completed_Topics_JSON', 'Total_Topics_Target', 'Status', 'Created_On'
  ], true);
  var batchStuSh = getOrCreateSheetWithHeaders_(admSS, FC_CFG.BATCH_STU_TAB, [
    'Batch_ID', 'Enrolment_ID', 'Student_Name', 'Branch', 'Course', 'Faculty_Code', 'Added_On', 'Member_Status'
  ], true);
  var attSh = getOrCreateSheetWithHeaders_(admSS, FC_CFG.ATT_TAB, [
    'Date_IST', 'Batch_ID', 'Enrolment_ID', 'Student_Name', 'Branch', 'Course_Subject', 'Faculty_Code', 'Status', 'Topic_Covered'
  ], true);
  var diarySh = getOrCreateSheetWithHeaders_(admSS, FC_CFG.DIARY_TAB, [
    'Diary_ID', 'Date_IST', 'Date_Display', 'Batch_ID', 'Batch_Name', 'Branch',
    'Course_Subject', 'Faculty_Code', 'Topic_Note', 'Resource_URL', 'Present_Count', 'Absent_Count', 'Unused_Col', 'Saved_At'
  ], true);
  var logSh = getOrCreateSheetWithHeaders_(admSS, FC_CFG.PROGRESS_TAB, [
    'Timestamp', 'Enrolment_ID', 'Student_Name', 'Branch', 'Course', 'Activity_Type',
    'Item_ID_Or_Title', 'Score', 'Total', 'Percentage', 'Details_JSON'
  ], true);

  return {
    admSS: admSS,
    batchesSh: batchesSh,
    batchStuSh: batchStuSh,
    attSh: attSh,
    diarySh: diarySh,
    logSh: logSh
  };
}

function ensureClassroomContentSheets_() {
  var salesSS = openPortalSheet_('PORTAL_HUB');
  var todayFmt = formatDdMmmYyyy_(new Date());

  var notesSh = getOrCreateSheetWithHeaders_(salesSS, FC_CFG.NOTES_TAB, [
    'Note_ID', 'Course', 'Module_No', 'Module_Title', 'Summary',
    'Drive_PDF_URL', 'Video_URL', 'Live_Class_URL', 'Added_By', 'Active',
    'Approval_Status', 'Similar_Courses', 'Created_By_Email', 'Created_On', 'Approved_By', 'Review_Note'
  ], false);

  var labsSh = getOrCreateSheetWithHeaders_(salesSS, FC_CFG.LABS_TAB, [
    'Lab_ID', 'Course', 'Module_Title', 'Exercise_Title', 'Problem_Statement',
    'Hint', 'Solution_Code_Or_Steps', 'Difficulty', 'Added_By', 'Active',
    'Approval_Status', 'Similar_Courses', 'Created_By_Email', 'Created_On', 'Approved_By', 'Review_Note'
  ], false);

  var qbSh = getOrCreateSheetWithHeaders_(salesSS, FC_CFG.QUIZ_TAB, [
    'Q_ID', 'Course', 'Module_Title', 'Question', 'Opt_A', 'Opt_B', 'Opt_C', 'Opt_D',
    'Correct_Opt', 'Explanation', 'Added_By', 'Active',
    'Approval_Status', 'Similar_Courses', 'Test_Type', 'Test_Title', 'Created_By_Email', 'Created_On', 'Approved_By'
  ], false);

  if (notesSh.getLastRow() < 2) {
    var seedNotes = [
      ['NT_EXL_1', 'Advanced Excel', 1, 'Lookup Mastery (VLOOKUP, XLOOKUP & INDEX-MATCH)', 'Dynamic multi-sheet lookups, exact vs approximate match, and error handling.', '', '', '', 'Samyak Academic Cell', 'YES', 'APPROVED', 'MIS, ADFA, ADCA, MS Office', 'system@samyak', todayFmt, 'HQ Approved', ''],
      ['NT_EXL_2', 'Advanced Excel', 2, 'Pivot Tables, Slicers & MIS Dashboards', 'Summarizing 50,000+ sales rows into interactive executive KPI dashboards.', '', '', '', 'Samyak Academic Cell', 'YES', 'APPROVED', 'MIS, Data Analytics, ADFA', 'system@samyak', todayFmt, 'HQ Approved', ''],
      ['NT_PY_1', 'Python', 1, 'Variables, Data Types & Conditional Logic', 'Hands-on Python syntax, input/output, type casting, and clean if-elif-else flows.', '', '', '', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Data Science, Data Analytics, AI', 'system@samyak', todayFmt, 'HQ Approved', ''],
      ['NT_PY_2', 'Python', 2, 'Lists, Dictionaries & Functions', 'Reusable modular Python functions, list comprehensions, and key-value records.', '', '', '', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Data Science, Data Analytics, Machine Learning', 'system@samyak', todayFmt, 'HQ Approved', ''],
      ['NT_TLY_1', 'Tally Prime', 1, 'Company Creation, Ledgers & GST Vouchers', 'Configuring GSTIN, CGST/SGST/IGST ledgers, and sales/purchase voucher entry.', '', '', '', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Accounting, GST, ADFA', 'system@samyak', todayFmt, 'HQ Approved', ''],
      ['NT_CAD_1', 'AutoCAD', 1, '2D Drafting Commands, Layers & Precision Snaps', 'Coordinate systems, OSNAP, Ortho, Trim/Extend, Offset, and standard architectural layers.', '', '', '', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Civil CAD, Mechanical CAD, Revit', 'system@samyak', todayFmt, 'HQ Approved', '']
    ];
    notesSh.getRange(2, 1, seedNotes.length, 16).setValues(seedNotes);
  }

  if (labsSh.getLastRow() < 2) {
    var seedLabs = [
      ['LB_EXL_1', 'Advanced Excel', 'Lookup Mastery', 'Multi-Branch Fee Status Lookup', 'Build an Excel formula in cell E2 that looks up Enrolment ID (A2) in MasterSheet!A:F and returns Balance Fee (Col 6), displaying "Not Found" if missing.', 'Use IFERROR around VLOOKUP or XLOOKUP\'s 4th argument.', '=IFERROR(VLOOKUP(A2, MasterSheet!A:F, 6, FALSE), "Not Found")\n// Or in Excel 365:\n=XLOOKUP(A2, MasterSheet!A:A, MasterSheet!F:F, "Not Found")', 'Practical Lab', 'Samyak Academic Cell', 'YES', 'APPROVED', 'MIS, ADFA, ADCA', 'system@samyak', todayFmt, 'HQ Approved', ''],
      ['LB_PY_1', 'Python', 'Conditional Logic', 'Student Grade & Scholarship Calculator', 'Write a Python script that accepts marks out of 100 and prints: "Distinction + 20% Scholarship" (>=85), "First Division" (60-84), "Pass" (40-59), or "Retest Required" (<40).', 'Convert input() using float() and check highest threshold (>=85) first.', 'marks = float(input("Enter marks out of 100: "))\nif marks >= 85:\n    print("Distinction + 20% Scholarship")\nelif marks >= 60:\n    print("First Division")\nelif marks >= 40:\n    print("Pass")\nelse:\n    print("Retest Required")', 'Beginner', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Data Analytics, Data Science, AI', 'system@samyak', todayFmt, 'HQ Approved', ''],
      ['LB_PY_2', 'Python', 'Lists, Dictionaries & Functions', 'Mini-Project: Branch Attendance Analyzer', 'Given a dictionary of students and attended days out of 25: {"Aarav": 23, "Priya": 16, "Rohan": 20}, write a function returning students below 75% attendance.', 'Calculate (days / 25) * 100 inside a loop over dict.items().', 'def low_attendance(records, total_days=25):\n    flagged = []\n    for name, pres in records.items():\n        pct = (pres / total_days) * 100\n        if pct < 75:\n            flagged.append((name, round(pct, 1)))\n    return flagged\n\nprint(low_attendance({"Aarav": 23, "Priya": 16, "Rohan": 20}))', 'Mini-Project', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Data Analytics, Data Science', 'system@samyak', todayFmt, 'HQ Approved', ''],
      ['LB_TLY_1', 'Tally Prime', 'GST Vouchers', 'Intrastate B2B GST Sales Invoice', 'Record a credit sale of 5 Dell Laptops @ Rs 38,000 each (18% GST) to M/s Apex Traders (Rajasthan to Rajasthan) in Tally Prime.', 'Same-state supply uses CGST @ 9% + SGST @ 9% under F8 Sales Voucher.', '1. Gateway of Tally -> Vouchers -> Press F8 (Sales).\n2. Party A/c Name: M/s Apex Traders (State: Rajasthan).\n3. Sales Ledger: GST Sales @ 18%.\n4. Item: Dell Laptop | Qty: 5 Nos | Rate: 38,000 -> Amount: 1,90,000.\n5. Select CGST @ 9% (Rs 17,100) and SGST @ 9% (Rs 17,100).\n6. Total Invoice = Rs 2,24,200 -> Ctrl+A to Save.', 'Practical Lab', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Accounting, GST, ADFA', 'system@samyak', todayFmt, 'HQ Approved', '']
    ];
    labsSh.getRange(2, 1, seedLabs.length, 16).setValues(seedLabs);
  }

  if (qbSh.getLastRow() < 2) {
    var seedQ = [
      ['Q_EXL_1', 'Advanced Excel', 'Lookup Mastery', 'Why does VLOOKUP(..., FALSE) return #N/A even when the ID visually appears in the lookup column?', 'Column width is too narrow', 'One cell stores the ID as Text and the other as Number (or has trailing spaces)', 'Sheet tab is protected', 'Calculation mode is Automatic', 'B', 'Data-type mismatch (Text "105" vs Number 105) or hidden spaces causes exact match (FALSE) to fail; TRIM() or VALUE() resolves it.', 'Samyak Academic Cell', 'YES', 'APPROVED', 'MIS, ADFA, ADCA', 'Module Practice Quiz', 'Excel Lookup Essentials', 'system@samyak', todayFmt, 'HQ Approved'],
      ['Q_EXL_2', 'Advanced Excel', 'Lookup Mastery', 'Which lookup function in modern Excel can search right-to-left without rearranging columns?', 'VLOOKUP', 'HLOOKUP', 'XLOOKUP', 'SUMIFS', 'C', 'XLOOKUP separates lookup_array and return_array, so it works left-to-right and right-to-left seamlessly.', 'Samyak Academic Cell', 'YES', 'APPROVED', 'MIS, ADFA, ADCA', 'Module Practice Quiz', 'Excel Lookup Essentials', 'system@samyak', todayFmt, 'HQ Approved'],
      ['Q_EXL_3', 'Advanced Excel', 'Pivot Tables', 'After adding new rows to raw source data, what must you click so an existing Pivot Table updates its totals?', 'Sort A to Z', 'PivotTable Analyze -> Refresh', 'Conditional Formatting', 'Freeze Panes', 'B', 'Pivot Tables cache a snapshot of data; clicking Refresh reloads the Pivot Cache with newly added rows.', 'Samyak Academic Cell', 'YES', 'APPROVED', 'MIS, Data Analytics', 'Module Practice Quiz', 'Excel Lookup Essentials', 'system@samyak', todayFmt, 'HQ Approved'],
      ['Q_PY_1', 'Python', 'Variables & Logic', 'What is the output of print(type(input("Enter age: "))) in Python 3 if the user types 21?', '<class \'int\'>', '<class \'str\'>', '<class \'float\'>', '21', 'B', 'input() in Python 3 ALWAYS returns a string (<class \'str\'>) until explicitly cast with int() or float().', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Data Science, Data Analytics, AI', 'Module Practice Quiz', 'Python Core Foundations', 'system@samyak', todayFmt, 'HQ Approved'],
      ['Q_PY_2', 'Python', 'Lists & Dictionaries', 'Which method safely fetches a key from a Python dictionary d without raising a KeyError if missing?', 'd[key]', 'd.get(key, "Default")', 'd.pop()', 'd.append(key)', 'B', 'd.get(key, default) returns None (or your default value) when the key does not exist instead of crashing with KeyError.', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Data Science, Data Analytics', 'Module Practice Quiz', 'Python Core Foundations', 'system@samyak', todayFmt, 'HQ Approved'],
      ['Q_PY_3', 'Python', 'Loops & Ranges', 'How many numbers does range(2, 10, 2) generate in Python?', '5 numbers (2, 4, 6, 8, 10)', '4 numbers (2, 4, 6, 8)', '8 numbers', '3 numbers', 'B', 'range(start, stop, step) stops BEFORE the stop value (10 is excluded), yielding 2, 4, 6, 8 (4 numbers).', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Data Science, Data Analytics', 'Module Practice Quiz', 'Python Core Foundations', 'system@samyak', todayFmt, 'HQ Approved'],
      ['Q_TLY_1', 'Tally Prime', 'GST Vouchers', 'Which function key opens the Receipt Voucher in Tally Prime when a customer pays due fees?', 'F4', 'F5', 'F6', 'F8', 'C', 'F6 is Receipt Voucher (money received), F5 is Payment, F4 is Contra, and F8 is Sales.', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Accounting, GST, ADFA', 'Module Practice Quiz', 'Tally GST Practical Check', 'system@samyak', todayFmt, 'HQ Approved'],
      ['Q_AC_1', 'AutoCAD', '2D Drafting', 'Which function key toggles Orthogonal (Ortho) mode in AutoCAD to restrict cursor movement to 90 degrees?', 'F3', 'F7', 'F8', 'F9', 'C', 'F8 toggles Ortho mode (horizontal/vertical lock), while F3 toggles Object Snap.', 'Samyak Academic Cell', 'YES', 'APPROVED', 'Civil CAD, Mechanical CAD, Revit', 'Module Practice Quiz', 'AutoCAD Drafting Quiz', 'system@samyak', todayFmt, 'HQ Approved']
    ];
    qbSh.getRange(2, 1, seedQ.length, 19).setValues(seedQ);
  }

  return { salesSS: salesSS, notesSh: notesSh, labsSh: labsSh, qbSh: qbSh };
}

function normalizeApprovalStatus_(raw) {
  var s = sanitizeText_(raw).toUpperCase();
  if (!s) return 'APPROVED'; // Legacy / seed rows default to APPROVED
  if (s === 'PENDING' || s === 'PENDING APPROVAL') return 'PENDING';
  if (s === 'REJECTED' || s === 'NEEDS REVISION') return 'REJECTED';
  return 'APPROVED';
}

/* ===================== 3. VISUAL SIGNALS: FEE ROW TINT & CALENDAR DURATION ===================== */

function loadCourseDurationMapCached_() {
  return getCachedJson_('fc_crs_dur_map_v2', 1800, function() {
    var map = {};
    try {
      var sh = openPortalSheet_('PORTAL_HUB').getSheetByName('Course_Master_Ref') || openPortalSheet_('FEES_STRUCT').getSheetByName('Course_Master_Ref');
      if (sh && sh.getLastRow() >= 2) {
        var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 6).getDisplayValues();
        for (var i = 0; i < vals.length; i++) {
          if (sanitizeText_(vals[i][5]).toUpperCase() === 'NO') continue;
          var crs = sanitizeText_(vals[i][0]).toLowerCase();
          var minD = parseInt(vals[i][2], 10) || 0;
          var maxD = parseInt(vals[i][3], 10) || 0;
          if (crs && (maxD > 0 || minD > 0)) {
            map[crs] = { minDays: minD || 30, stdDays: maxD > 0 ? maxD : minD };
          }
        }
      }
    } catch (e) {}
    return map;
  });
}

function resolveStandardCourseDays_(courseName, tabName, durMap) {
  var cLow = sanitizeText_(courseName).toLowerCase();
  if (cLow && durMap && durMap[cLow]) return durMap[cLow].stdDays;
  var keys = durMap ? Object.keys(durMap) : [];
  for (var i = 0; i < keys.length; i++) {
    if (cLow && keys[i].length >= 4 && (cLow.indexOf(keys[i]) !== -1 || keys[i].indexOf(cLow) !== -1)) {
      return durMap[keys[i]].stdDays;
    }
  }
  if (tabName === 'RS-CIT') return 90;
  if (tabName === 'Distance') return 365;
  if (/diploma|adca|adfa|full\s*stack|data\s*science|mca|bca|pgdca/i.test(cLow)) return 180;
  if (/python|java|tally|autocad|revit|graphic|digital\s*marketing|web|ccna|cyber/i.test(cLow)) return 90;
  return 60;
}

function getTodayEpochDaysIst_() {
  var todayIso = getIstDayKey_();
  var p = todayIso.split('-');
  var epochDays = Math.floor(Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)) / 86400000);
  return { todayIso: todayIso, epochDays: epochDays };
}

function computeStudentVisualSignals_(rCore, tabName, todayIso, todayEpochDays, durMap) {
  var tot = parseNumber_(rCore[13]);
  var rec = parseNumber_(rCore[16]);
  var bal = (rCore[1] !== '' && rCore[1] !== null && rCore[1] !== undefined)
    ? Math.max(0, parseNumber_(rCore[1]))
    : Math.max(0, tot - rec);

  var feeTone = 'CLEAR';
  var feeLabel = 'Fee Clear';
  if (bal > 0) {
    var d1Amt = parseNumber_(rCore[17]), d1Iso = toIsoDate_(rCore[18], '');
    var d2Amt = parseNumber_(rCore[19]), d2Iso = toIsoDate_(rCore[20], '');
    var activeDueIso = '';
    if (d1Amt > 0 && d1Iso) activeDueIso = d1Iso;
    else if (d2Amt > 0 && d2Iso) activeDueIso = d2Iso;
    else activeDueIso = d1Iso || d2Iso || '';

    if (activeDueIso && activeDueIso < todayIso) {
      feeTone = 'RED';
      feeLabel = 'Fee Due Date Surpassed (' + formatDdMmmYyyy_(activeDueIso) + ')';
    } else if (activeDueIso) {
      feeTone = 'YELLOW';
      feeLabel = 'Fee Due (By ' + formatDdMmmYyyy_(activeDueIso) + ')';
    } else {
      var dojFallback = toIsoDate_(rCore[4], '');
      if (dojFallback) {
        var dp = dojFallback.split('-');
        var dDays = Math.floor(Date.UTC(parseInt(dp[0], 10), parseInt(dp[1], 10) - 1, parseInt(dp[2], 10)) / 86400000);
        if ((todayEpochDays - dDays) > 30) {
          feeTone = 'RED';
          feeLabel = 'Fee Due Over 30d';
        } else {
          feeTone = 'YELLOW';
          feeLabel = 'Fee Pending';
        }
      } else {
        feeTone = 'YELLOW';
        feeLabel = 'Fee Pending';
      }
    }
  }

  var isoDoj = toIsoDate_(rCore[4], '');
  var stdDays = Math.max(15, resolveStandardCourseDays_(rCore[10], tabName, durMap));
  var elapsedDays = 0;
  if (isoDoj) {
    var yp = isoDoj.split('-');
    var dojEpoch = Math.floor(Date.UTC(parseInt(yp[0], 10), parseInt(yp[1], 10) - 1, parseInt(yp[2], 10)) / 86400000);
    elapsedDays = Math.max(0, todayEpochDays - dojEpoch);
  }
  var durPct = Math.round((elapsedDays / stdDays) * 100);
  var durationBand = 'NORMAL';
  var durationLabel = 'Day ' + elapsedDays + '/' + stdDays + ' (' + durPct + '%)';
  if (durPct > 100) {
    durationBand = 'OVER_100';
    durationLabel = '100%+ Time (+' + (elapsedDays - stdDays) + 'd Over)';
  } else if (durPct >= 75) {
    durationBand = 'WARN_75';
    durationLabel = durPct + '% Time — Wrap Up';
  }

  return {
    feeTone: feeTone,
    feeLabel: feeLabel,
    isoDoj: isoDoj,
    dojDisp: formatDdMmmYyyy_(rCore[4]),
    stdDays: stdDays,
    elapsedDays: elapsedDays,
    durationPct: durPct,
    durationBand: durationBand,
    durationLabel: durationLabel
  };
}

/* ===================== 3B. DEDICATED FACULTY FAST LOCK & BULK ADMISSIONS LOOKUP ===================== */

function acquireFacultyFastLock_(maxWaitMs) {
  // v15.7 Kernel-Atomic Lock: guarantees zero concurrent row overwrites when 40+ faculty save attendance simultaneously!
  if (typeof acquireAtomicQueueLockV90_ === 'function') {
    var sysLk = acquireAtomicQueueLockV90_('FACULTY_CLASSROOM_OP_V157', maxWaitMs || 22000);
    return { atomicLock: sysLk, acquired: true };
  }
  var rawLk = LockService.getScriptLock();
  rawLk.waitLock(maxWaitMs || 22000);
  return { atomicLock: rawLk, acquired: true };
}

function releaseFacultyFastLock_(fLock) {
  if (!fLock) return;
  try { SpreadsheetApp.flush(); } catch (eFl) {}
  try {
    if (fLock.atomicLock && typeof fLock.atomicLock.releaseLock === 'function') {
      fLock.atomicLock.releaseLock();
    }
  } catch (e) {}
}

function normBatchEnrolId_(raw) {
  return sanitizeText_(raw).replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, '').toUpperCase();
}

function bulkFindAdmissionsStudentsByIds_(admSS, rawIds) {
  var wanted = {}, remaining = 0;
  (rawIds || []).forEach(function(x) {
    var k = normBatchEnrolId_(x);
    if (k && !wanted[k]) { wanted[k] = true; remaining++; }
  });
  var found = {};
  if (remaining === 0) return found;

  for (var t = 0; t < PORTAL_CONFIG.ADMISSIONS_TABS.length && remaining > 0; t++) {
    var tabName = PORTAL_CONFIG.ADMISSIONS_TABS[t];
    var sh = admSS.getSheetByName(tabName);
    if (!sh || sh.getLastRow() < 3) continue;
    var nr = sh.getLastRow() - 2;
    var coreVals = sh.getRange(3, 1, nr, 16).getValues();
    for (var i = 0; i < nr; i++) {
      var eid = normBatchEnrolId_(coreVals[i][14]);
      if (eid && wanted[eid] && !found[eid]) {
        found[eid] = {
          enrolId: eid,
          tabName: tabName,
          sh: sh,
          rowNumber: i + 3,
          rCore: coreVals[i]
        };
        remaining--;
        if (remaining <= 0) break;
      }
    }
  }
  return found;
}

/* ===================== 4. FACULTY CORNER BOOTSTRAP, BATCHES & STRICT P/A ATTENDANCE ===================== */

function fcGetCacheEpochV159_() {
  try { return CacheService.getScriptCache().get('SMYK_FC_EPOCH_V159') || '0'; } catch (e) { return '0'; }
}

function fcBumpCacheEpochV159_() {
  try { CacheService.getScriptCache().put('SMYK_FC_EPOCH_V159', String(Date.now()), 21600); } catch (e) {}
}

function getFacultyCornerBootstrap(creds, filterFacultyCode) {
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  var fcKey = 'SMYK_FC_BOOT159_' + sanitizeEmail_(user.email).replace(/[^a-z0-9]/g, '').slice(0, 22) + '_' + sanitizeText_(filterFacultyCode || 'DEF').replace(/[^A-Za-z0-9]/g, '') + '_' + fcGetCacheEpochV159_();
  if (typeof getGzipChunkedCacheV130_ === 'function') {
    var fcHit = getGzipChunkedCacheV130_(fcKey);
    if (fcHit && fcHit.text) {
      try { return JSON.parse(fcHit.text); } catch (eFcP) {}
    }
  }

  var ops = ensureFacultyOperationalSheets_();
  var cnt = ensureClassroomContentSheets_();
  var durMap = loadCourseDurationMapCached_();
  var td = getTodayEpochDaysIst_();

  var isHqAdmin = isAdminRoleForContent_(user);
  var isApprover = isContentApprover_(user);
  var isFacRole = isPureFacultyRole_(user.role) || isDualFacultyCounselorRole_(user.role);
  var viewAllFaculties = isHqAdmin && (!filterFacultyCode || sanitizeText_(filterFacultyCode).toUpperCase() === 'ALL');
  var facTokens = buildUserFacultyMatchTokens_(user, filterFacultyCode);
  var allowedBranchSet = toLowerMap_(user.allowedBranches || []);
  var myPrimaryFacCode = sanitizeText_(filterFacultyCode && filterFacultyCode !== 'ALL' ? filterFacultyCode : (user.facultyCode || user.staffName));

  // 1. Read Batches & Members
  var batches = [], batchById = {};
  if (ops.batchesSh.getLastRow() >= 2) {
    var bVals = ops.batchesSh.getRange(2, 1, ops.batchesSh.getLastRow() - 1, 12).getValues();
    for (var b = 0; b < bVals.length; b++) {
      var br = bVals[b];
      var bId = sanitizeText_(br[0]);
      if (!bId) continue;
      var bFac = sanitizeText_(br[4]);
      var bBr = sanitizeText_(br[2]);
      var bStatus = sanitizeText_(br[10]) || 'ACTIVE';
      var matchesOwner = viewAllFaculties ||
        Boolean(facTokens[normalizeFacToken_(bFac)]) ||
        (!isFacRole && !isHqAdmin && allowedBranchSet[bBr.toLowerCase()]);
      if (!matchesOwner) continue;
      var doneTopics = [];
      try { doneTopics = JSON.parse(String(br[8] || '[]')) || []; } catch (eJ) { doneTopics = []; }
      var targetCnt = Math.max(1, parseInt(br[9], 10) || 30);
      var bObj = {
        rowNumber: b + 2,
        batchId: bId,
        batchName: sanitizeText_(br[1]),
        branch: bBr,
        courseSubject: sanitizeText_(br[3]),
        facultyCode: bFac,
        facultyName: sanitizeText_(br[5]) || bFac,
        batchTime: fmtFastVal_(br[6]),
        timing: fmtFastVal_(br[6]),
        liveMeetUrl: sanitizeText_(br[7]),
        completedTopics: doneTopics,
        totalTopicsTarget: targetCnt,
        totalSessions: targetCnt,
        syllabusPct: Math.min(100, Math.round((doneTopics.length / targetCnt) * 100)),
        status: bStatus,
        createdOn: formatDdMmmYyyy_(br[11]),
        studentIds: []
      };
      batches.push(bObj);
      batchById[bId] = bObj;
    }
  }

  var stuIdsInMyBatches = {};
  var batchMemberStatusMap = {};
  if (ops.batchStuSh.getLastRow() >= 2) {
    var bsVals = ops.batchStuSh.getRange(2, 1, ops.batchStuSh.getLastRow() - 1, 8).getValues();
    for (var s = 0; s < bsVals.length; s++) {
      var bId2 = sanitizeText_(bsVals[s][0]);
      var eid2 = normBatchEnrolId_(bsVals[s][1]);
      var mStat = sanitizeText_(bsVals[s][7]).toUpperCase() || 'ACTIVE';
      if (!bId2 || !eid2 || !batchById[bId2]) continue;
      var uiStat = (mStat === 'MODULE_DONE' || mStat === 'COMPLETED') ? 'Completed' : (mStat === 'REMOVED' ? 'REMOVED' : 'Active');
      batchMemberStatusMap[bId2 + '_' + eid2] = mStat;
      batchMemberStatusMap[bId2 + '|' + eid2] = uiStat;
      if (mStat !== 'REMOVED') {
        batchById[bId2].studentIds.push(eid2);
        stuIdsInMyBatches[eid2] = true;
      }
    }
  }

  // 2. Read Strict P/A Attendance summary + today's saved diary
  var attStats = {};
  var todayDiaryByBatch = {};
  if (ops.diarySh.getLastRow() >= 2) {
    var dVals = ops.diarySh.getRange(2, 1, ops.diarySh.getLastRow() - 1, 14).getValues();
    for (var d = dVals.length - 1; d >= 0; d--) {
      var dIso = toIsoDate_(dVals[d][1], '');
      var dBatch = sanitizeText_(dVals[d][3]);
      if (dIso === td.todayIso && batchById[dBatch] && !todayDiaryByBatch[dBatch]) {
        todayDiaryByBatch[dBatch] = {
          topicNote: sanitizeText_(dVals[d][8]),
          resourceUrl: sanitizeText_(dVals[d][9]),
          savedAt: fmtFastVal_(dVals[d][13]),
          records: {}
        };
      }
    }
  }

  if (ops.attSh.getLastRow() >= 2) {
    var aVals = ops.attSh.getRange(2, 1, ops.attSh.getLastRow() - 1, 8).getValues();
    for (var a = 0; a < aVals.length; a++) {
      var aBid = sanitizeText_(aVals[a][1]);
      if (!batchById[aBid]) continue;
      var aEid = normBatchEnrolId_(aVals[a][2]);
      var aIso = toIsoDate_(aVals[a][0], '');
      var rawASt = sanitizeText_(aVals[a][7]).toUpperCase();
      var aSt = rawASt === 'A' ? 'A' : 'P'; // Strict P / A only!
      var key = aBid + '|' + aEid;
      if (!attStats[key]) attStats[key] = { pres: 0, present: 0, total: 0, consecAbs: 0, todayStatus: '' };
      attStats[key].total++;
      if (aSt === 'P') { attStats[key].pres++; attStats[key].present++; attStats[key].consecAbs = 0; }
      else { attStats[key].consecAbs++; }
      if (aIso === td.todayIso) {
        attStats[key].todayStatus = aSt;
        if (!todayDiaryByBatch[aBid]) todayDiaryByBatch[aBid] = { topicNote: '', resourceUrl: '', savedAt: '', records: {} };
        todayDiaryByBatch[aBid].records[aEid] = aSt;
      }
    }
  }

  // 3. Read Latest Test Scores per student
  var latestTestByStu = {};
  if (ops.logSh.getLastRow() >= 2) {
    var lVals = ops.logSh.getRange(2, 1, ops.logSh.getLastRow() - 1, 10).getValues();
    for (var li = 0; li < lVals.length; li++) {
      if (sanitizeText_(lVals[li][5]) === 'TEST') {
        var leId = normBatchEnrolId_(lVals[li][1]);
        latestTestByStu[leId] = sanitizeText_(lVals[li][7]) + '/' + sanitizeText_(lVals[li][8]) + ' (' + sanitizeText_(lVals[li][9]) + '%)';
      }
    }
  }

  // 4. Scan Admissions-2026 for students scoped to this user
  var studentsById = {}, allFacultyDirectory = {}, myTaughtCoursesMap = {};
  for (var t = 0; t < PORTAL_CONFIG.ADMISSIONS_TABS.length; t++) {
    var tabName = PORTAL_CONFIG.ADMISSIONS_TABS[t];
    var sh = ops.admSS.getSheetByName(tabName);
    if (!sh || sh.getLastRow() < 3) continue;
    var nr = sh.getLastRow() - 2, mc = sh.getMaxColumns();
    var coreVals = sh.getRange(3, 1, nr, 21).getValues();
    var jCols = mc >= PORTAL_CONFIG.DEPT_START_COL + 4 ? 10 : (mc >= PORTAL_CONFIG.JOURNEY_COL ? (mc - PORTAL_CONFIG.JOURNEY_COL + 1) : 0);
    var jVals = jCols > 0 ? sh.getRange(3, PORTAL_CONFIG.JOURNEY_COL, nr, jCols).getValues() : null;

    for (var i = 0; i < nr; i++) {
      var r = coreVals[i];
      var eid = normBatchEnrolId_(r[14]);
      var nm = toProperCase_(r[0]);
      if (!eid && !nm) continue;

      var dueCheck = (r[1] !== '' && r[1] !== null && r[1] !== undefined) ? Math.max(0, parseNumber_(r[1])) : Math.max(0, parseNumber_(r[13]) - parseNumber_(r[16]));
      var jr = jVals ? jVals[i] : null;
      var stg = inferOrNormalizeStage_(jr ? jr[0] : '', r[11], dueCheck, (jr && jr.length > 9) ? jr[9] : '');
      if (stg !== 'Enrolled' && stg !== 'Course In Process') continue;

      var facM = sanitizeText_(r[12]), facP = sanitizeText_(r[15]);
      var sBr = sanitizeText_(r[5]);
      if (isHqAdmin) {
        var fToksAll = extractFacTokens_(facM + ',' + facP);
        Object.keys(fToksAll).forEach(function(fk) { allFacultyDirectory[fk] = fToksAll[fk]; });
      }

      var matched = false;
      if (viewAllFaculties) matched = true;
      else if (stuIdsInMyBatches[eid] || rowMatchesFacultyTokens_(facM, facP, facTokens)) matched = true;
      else if (!isFacRole && !isHqAdmin && allowedBranchSet[sBr.toLowerCase()]) matched = true;
      if (!matched) continue;

      var crsClean = sanitizeText_(r[10]);
      if (crsClean) myTaughtCoursesMap[crsClean] = (myTaughtCoursesMap[crsClean] || 0) + 1;

      var sig = computeStudentVisualSignals_(r, tabName, td.todayIso, td.epochDays, durMap);
      studentsById[eid] = {
        enrolId: eid,
        sourceTab: tabName,
        rowNumber: i + 3,
        name: nm,
        branch: sBr,
        course: crsClean,
        batchTimeSlot: fmtFastVal_(r[9]),
        mainFaculty: facM,
        secondFaculty: facP,
        journeyStage: stg,
        overallPctCourse: (jr && jr.length > 9) ? fmtFastVal_(jr[9]) : '',
        coursePct: (jr && jr.length > 9 && fmtFastVal_(jr[9])) ? fmtFastVal_(jr[9]) : '0%',
        feeTone: sig.feeTone,
        feeLabel: sig.feeLabel,
        isoDoj: sig.isoDoj,
        dojDisp: sig.dojDisp,
        elapsedDays: sig.elapsedDays,
        stdDays: sig.stdDays,
        durationPct: sig.durationPct,
        durationBand: sig.durationBand,
        durationLabel: sig.durationLabel,
        latestTest: latestTestByStu[eid] || ''
      };
    }
  }

  var studentList = Object.keys(studentsById).map(function(k) { return studentsById[k]; });
  studentList.sort(function(a, b) {
    var da = String(a.isoDoj || ''), db = String(b.isoDoj || '');
    return da !== db ? db.localeCompare(da) : String(b.enrolId || '').localeCompare(String(a.enrolId || ''));
  });

  // 5. Compute Syllabus Topics + Personal Contribution Motivation Scorecard & Missing-Course Nudges!
  var topicsByCourse = {};
  var myEmail = sanitizeEmail_(user.email);
  var myNameLow = sanitizeText_(user.staffName).toLowerCase();
  var myContribution = { approvedNotes: 0, approvedLabs: 0, approvedQuestions: 0, pendingItems: 0 };
  var approvedByCourse = {};
  var pendingQueueCount = 0;

  function bumpApprovedCourse(c, field) {
    var ck = normCourseKey_(c);
    if (!ck) return;
    if (!approvedByCourse[ck]) approvedByCourse[ck] = { notes: 0, labs: 0, questions: 0 };
    approvedByCourse[ck][field]++;
  }
  function isMine(addedByStr, createdEmailStr) {
    var ce = sanitizeEmail_(createdEmailStr);
    if (ce && ce === myEmail) return true;
    var ab = sanitizeText_(addedByStr).toLowerCase();
    return Boolean(myNameLow && ab.indexOf(myNameLow) !== -1);
  }

  if (cnt.notesSh.getLastRow() >= 2) {
    var nVals = cnt.notesSh.getRange(2, 1, cnt.notesSh.getLastRow() - 1, 16).getDisplayValues();
    for (var ni = 0; ni < nVals.length; ni++) {
      if (sanitizeText_(nVals[ni][9]).toUpperCase() === 'NO') continue;
      var nAppr = normalizeApprovalStatus_(nVals[ni][10]);
      if (nAppr === 'PENDING') pendingQueueCount++;
      if (isMine(nVals[ni][8], nVals[ni][12])) {
        if (nAppr === 'APPROVED') myContribution.approvedNotes++;
        else if (nAppr === 'PENDING') myContribution.pendingItems++;
      }
      if (nAppr !== 'APPROVED') continue;
      var cKey = sanitizeText_(nVals[ni][1]), modTitle = sanitizeText_(nVals[ni][3]);
      bumpApprovedCourse(cKey, 'notes');
      if (cKey && modTitle) {
        if (!topicsByCourse[cKey]) topicsByCourse[cKey] = [];
        topicsByCourse[cKey].push('Mod ' + (sanitizeText_(nVals[ni][2]) || (ni + 1)) + ': ' + modTitle);
      }
    }
  }
  if (cnt.labsSh.getLastRow() >= 2) {
    var lbVals = cnt.labsSh.getRange(2, 1, cnt.labsSh.getLastRow() - 1, 16).getDisplayValues();
    for (var li2 = 0; li2 < lbVals.length; li2++) {
      if (sanitizeText_(lbVals[li2][9]).toUpperCase() === 'NO') continue;
      var lAppr = normalizeApprovalStatus_(lbVals[li2][10]);
      if (lAppr === 'PENDING') pendingQueueCount++;
      if (isMine(lbVals[li2][8], lbVals[li2][12])) {
        if (lAppr === 'APPROVED') myContribution.approvedLabs++;
        else if (lAppr === 'PENDING') myContribution.pendingItems++;
      }
      if (lAppr === 'APPROVED') bumpApprovedCourse(lbVals[li2][1], 'labs');
    }
  }
  if (cnt.qbSh.getLastRow() >= 2) {
    var qVals = cnt.qbSh.getRange(2, 1, cnt.qbSh.getLastRow() - 1, 19).getDisplayValues();
    for (var qi = 0; qi < qVals.length; qi++) {
      if (sanitizeText_(qVals[qi][11]).toUpperCase() === 'NO') continue;
      var qAppr = normalizeApprovalStatus_(qVals[qi][12]);
      if (qAppr === 'PENDING') pendingQueueCount++;
      if (isMine(qVals[qi][10], qVals[qi][16])) {
        if (qAppr === 'APPROVED') myContribution.approvedQuestions++;
        else if (qAppr === 'PENDING') myContribution.pendingItems++;
      }
      if (qAppr === 'APPROVED') bumpApprovedCourse(qVals[qi][1], 'questions');
    }
  }

  // Identify courses taught by this user that still need Notes, Labs, or >=5 Test Questions!
  var nudgeCourses = [];
  Object.keys(myTaughtCoursesMap).sort(function(a, b) { return myTaughtCoursesMap[b] - myTaughtCoursesMap[a]; }).forEach(function(crs) {
    var ck = normCourseKey_(crs);
    var cov = approvedByCourse[ck] || { notes: 0, labs: 0, questions: 0 };
    var missing = [];
    if (cov.notes < 1) missing.push('Notes');
    if (cov.labs < 1) missing.push('Lab Exercise');
    if (cov.questions < 5) missing.push('5+ Quiz Qs');
    if (missing.length > 0 && nudgeCourses.length < 4) {
      nudgeCourses.push({ course: crs, studentCount: myTaughtCoursesMap[crs], missing: missing.join(', ') });
    }
  });

  var totalApprovedMine = myContribution.approvedNotes + myContribution.approvedLabs + Math.floor(myContribution.approvedQuestions / 3);
  myContribution.badge = totalApprovedMine >= 8 ? 'Star Academic Creator' : (totalApprovedMine >= 3 ? 'Active Contributor' : 'Contribution Needed This Week');
  myContribution.nudgeCourses = nudgeCourses;

  var mLists = loadMasterListsCached_();
  mLists.faculties.forEach(function(fn) { allFacultyDirectory[normalizeFacToken_(fn)] = fn; });

  var fcOutObjV159 = {
    ok: true,
    todayIso: td.todayIso,
    todayDisp: formatDdMmmYyyy_(td.todayIso),
    isHqAdmin: isHqAdmin,
    isApprover: isApprover,
    pendingQueueCount: pendingQueueCount,
    myFacultyCode: myPrimaryFacCode,
    myContribution: myContribution,
    classroomUrl: resolveExecUrl_() + '?classroom=1',
    facultiesList: Object.keys(allFacultyDirectory).map(function(k) { return allFacultyDirectory[k]; }).sort(),
    coursesList: mLists.courses,
    branchesList: mLists.branches,
    batches: batches,
    batchMemberStatusMap: batchMemberStatusMap,
    attStats: attStats,
    todayDiaryByBatch: todayDiaryByBatch,
    topicsByCourse: topicsByCourse,
    students: studentList
  };
  if (typeof putGzipChunkedCacheV130_ === 'function') {
    try { putGzipChunkedCacheV130_(fcKey, JSON.stringify(fcOutObjV159), 180); } catch (eFcW) {}
  }
  return fcOutObjV159;
}

function saveFacultyBatch(creds, payload) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  var ops = ensureFacultyOperationalSheets_();
  var sh = ops.batchesSh;

  var batchName = sanitizeText_(payload.batchName);
  var branch = sanitizeText_(payload.branch) || 'Multi-Branch / Online';
  var courseSubject = sanitizeText_(payload.courseSubject);
  var batchTime = sanitizeText_(payload.batchTime || payload.timing) || 'Flexible';
  var liveMeetUrl = sanitizeText_(payload.liveMeetUrl);
  var targetTopics = Math.max(1, parseInt(payload.totalTopicsTarget || payload.totalSessions, 10) || 30);
  var facCode = sanitizeText_(payload.facultyCode) || sanitizeText_(user.facultyCode) || sanitizeText_(user.staffName).replace(/\s+/g, '');

  if (!batchName || !courseSubject) throw new Error('Please enter Batch Name and Subject / Course.');
  if (!liveMeetUrl && payload.autoJitsi) {
    liveMeetUrl = 'https://meet.jit.si/Samyak_' + facCode.replace(/[^A-Za-z0-9]/g, '') + '_' + Date.now().toString(36).slice(-5);
  }

  var preFoundMap = (Array.isArray(payload.enrolIds) && payload.enrolIds.length > 0)
    ? bulkFindAdmissionsStudentsByIds_(ops.admSS, payload.enrolIds)
    : null;

  var fLock = acquireFacultyFastLock_(20000);
  try {
    var batchId = sanitizeText_(payload.batchId);
    var todayFmt = formatDdMmmYyyy_(new Date());
    if (batchId && sh.getLastRow() >= 2) {
      var bIds = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues();
      for (var bi = 0; bi < bIds.length; bi++) {
        if (sanitizeText_(bIds[bi][0]) === batchId) {
          var r = bi + 2;
          var prevTopics = sh.getRange(r, 9).getDisplayValue() || '[]';
          var status = sanitizeText_(payload.status) || sh.getRange(r, 11).getDisplayValue() || 'ACTIVE';
          writeRowNoRestriction_(sh, r, 1, [batchId, batchName, branch, courseSubject, facCode, user.staffName, batchTime, liveMeetUrl, prevTopics, targetTopics, status, sh.getRange(r, 12).getDisplayValue() || todayFmt]);
          return { ok: true, batchId: batchId, liveMeetUrl: liveMeetUrl, message: 'Updated batch "' + batchName + '"!' };
        }
      }
    }
    batchId = 'BAT-' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'yyMMdd') + '-' + Math.floor(100 + Math.random() * 900);
    var newR = sh.getLastRow() + 1;
    writeRowNoRestriction_(sh, newR, 1, [batchId, batchName, branch, courseSubject, facCode, user.staffName, batchTime, liveMeetUrl, '[]', targetTopics, 'ACTIVE', todayFmt]);

    if (preFoundMap && Array.isArray(payload.enrolIds) && payload.enrolIds.length > 0) {
      addStudentsToFacultyBatchInternal_(ops, batchId, facCode, payload.enrolIds, preFoundMap);
    }
    return { ok: true, batchId: batchId, liveMeetUrl: liveMeetUrl, message: 'Created batch "' + batchName + '"!' };
  } finally {
    releaseFacultyFastLock_(fLock);
  }
}

function addStudentsToFacultyBatchInternal_(ops, batchId, facCode, rawIds, preFoundMap) {
  var foundMap = preFoundMap || bulkFindAdmissionsStudentsByIds_(ops.admSS, rawIds);
  var existing = {};
  if (ops.batchStuSh.getLastRow() >= 2) {
    var vals = ops.batchStuSh.getRange(2, 1, ops.batchStuSh.getLastRow() - 1, 8).getValues();
    for (var i = 0; i < vals.length; i++) {
      if (sanitizeText_(vals[i][0]) === batchId) {
        existing[normBatchEnrolId_(vals[i][1])] = i + 2;
      }
    }
  }

  var todayFmt = formatDdMmmYyyy_(new Date());
  var rowsToAppend = [];
  var seenInCall = {};
  var facTok = normalizeFacToken_(facCode);
  var singleFacMap = {};
  if (facTok) singleFacMap[facTok] = true;
  var added = 0;

  for (var k = 0; k < rawIds.length; k++) {
    var id = normBatchEnrolId_(rawIds[k]);
    if (!id || seenInCall[id]) continue;
    seenInCall[id] = true;

    var loc = foundMap[id];
    if (!loc) continue;
    var rCore = loc.rCore;
    var sName = toProperCase_(rCore[0]), sBr = sanitizeText_(rCore[5]), sCrs = sanitizeText_(rCore[10]);
    var curM = sanitizeText_(rCore[12]), curP = sanitizeText_(rCore[15]);

    if (existing[id]) {
      ops.batchStuSh.getRange(existing[id], 8).setValue('ACTIVE');
    } else {
      rowsToAppend.push([batchId, id, sName, sBr, sCrs, facCode, todayFmt, 'ACTIVE']);
    }

    if (facTok && !rowMatchesFacultyTokens_(curM, curP, singleFacMap)) {
      try {
        if (!curM || curM.toLowerCase() === 'samyak') {
          loc.sh.getRange(loc.rowNumber, 13).setValue(facCode);
        } else {
          var nextP = curP ? (curP + ', ' + facCode) : facCode;
          loc.sh.getRange(loc.rowNumber, 16).setValue(nextP);
        }
      } catch (eSyncFac) {}
    }
    added++;
  }

  if (rowsToAppend.length > 0) {
    var startRow = ops.batchStuSh.getLastRow() + 1;
    var needRows = startRow + rowsToAppend.length - 1;
    if (needRows > ops.batchStuSh.getMaxRows()) {
      ops.batchStuSh.insertRowsAfter(ops.batchStuSh.getMaxRows(), needRows - ops.batchStuSh.getMaxRows());
    }
    ops.batchStuSh.getRange(startRow, 1, rowsToAppend.length, 8).setValues(rowsToAppend);
  }
  return added;
}

function addStudentsToFacultyBatch(creds, payload) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  var batchId = sanitizeText_(payload.batchId);
  var ids = Array.isArray(payload.enrolIds) ? payload.enrolIds : String(payload.enrolIds || '').split(/[\s,;]+/);
  ids = ids.map(function(x) { return normBatchEnrolId_(x); }).filter(Boolean);
  if (!batchId || !ids.length) throw new Error('Select a batch and at least one Student Enrolment ID.');

  var ops = ensureFacultyOperationalSheets_();
  var preFoundMap = bulkFindAdmissionsStudentsByIds_(ops.admSS, ids);
  if (Object.keys(preFoundMap).length === 0) {
    throw new Error('No matching Student Enrolment ID found in Admissions-2026.');
  }

  var facCode = sanitizeText_(payload.facultyCode) || sanitizeText_(user.facultyCode) || sanitizeText_(user.staffName).replace(/\s+/g, '');
  var fLock = acquireFacultyFastLock_(20000);
  try {
    var cnt = addStudentsToFacultyBatchInternal_(ops, batchId, facCode, ids, preFoundMap);
    return { ok: true, addedCount: cnt, message: 'Added ' + cnt + ' student(s) to batch!' };
  } finally {
    releaseFacultyFastLock_(fLock);
  }
}

function updateBatchStudentStatus(creds, payload) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  var batchId = sanitizeText_(payload.batchId), enrolId = normBatchEnrolId_(payload.enrolId);
  var rawSt = sanitizeText_(payload.memberStatus || payload.status).toUpperCase();
  var newStatus = (rawSt === 'COMPLETED' || rawSt === 'MODULE_DONE') ? 'MODULE_DONE' : (rawSt === 'REMOVED' ? 'REMOVED' : 'ACTIVE');

  var ops = ensureFacultyOperationalSheets_();
  var fLock = acquireFacultyFastLock_(20000);
  try {
    if (ops.batchStuSh.getLastRow() >= 2) {
      var vals = ops.batchStuSh.getRange(2, 1, ops.batchStuSh.getLastRow() - 1, 2).getValues();
      for (var i = 0; i < vals.length; i++) {
        if (sanitizeText_(vals[i][0]) === batchId && normBatchEnrolId_(vals[i][1]) === enrolId) {
          ops.batchStuSh.getRange(i + 2, 8).setValue(newStatus);
          break;
        }
      }
    }
  } finally {
    releaseFacultyFastLock_(fLock);
  }
  rollUpStudentCoursePctToAdmissions_(ops, [enrolId]);
  var friendlyLbl = newStatus === 'MODULE_DONE' ? 'Module Completed' : (newStatus === 'REMOVED' ? 'Removed' : 'Active');
  return { ok: true, message: 'Updated student module status to ' + friendlyLbl + '!' };
}

function rollUpStudentCoursePctToAdmissions_(ops, targetEnrolIds) {
  try {
    var idSet = {};
    (targetEnrolIds || []).forEach(function(id) { var c = normBatchEnrolId_(id); if (c) idSet[c] = true; });
    var targetList = Object.keys(idSet);
    if (!targetList.length) return;

    var batchPctMap = {};
    if (ops.batchesSh.getLastRow() >= 2) {
      var bV = ops.batchesSh.getRange(2, 1, ops.batchesSh.getLastRow() - 1, 11).getValues();
      for (var b = 0; b < bV.length; b++) {
        var bid = sanitizeText_(bV[b][0]);
        var topics = [];
        try { topics = JSON.parse(String(bV[b][8] || '[]')) || []; } catch (e) {}
        var tgt = Math.max(1, parseInt(bV[b][9], 10) || 30);
        batchPctMap[bid] = sanitizeText_(bV[b][10]) === 'COMPLETED' ? 100 : Math.min(100, Math.round((topics.length / tgt) * 100));
      }
    }

    var stuSums = {};
    if (ops.batchStuSh.getLastRow() >= 2) {
      var sV = ops.batchStuSh.getRange(2, 1, ops.batchStuSh.getLastRow() - 1, 8).getValues();
      for (var s = 0; s < sV.length; s++) {
        var eid = normBatchEnrolId_(sV[s][1]);
        var mst = sanitizeText_(sV[s][7]).toUpperCase() || 'ACTIVE';
        if (!idSet[eid] || mst === 'REMOVED') continue;
        var bId2 = sanitizeText_(sV[s][0]);
        var pct = (mst === 'MODULE_DONE' || mst === 'COMPLETED') ? 100 : (batchPctMap[bId2] || 0);
        if (!stuSums[eid]) stuSums[eid] = { sum: 0, cnt: 0 };
        stuSums[eid].sum += pct;
        stuSums[eid].cnt++;
      }
    }

    var idsToUpdate = Object.keys(stuSums).filter(function(eid) { return stuSums[eid].cnt > 0; });
    if (!idsToUpdate.length) return;

    var foundMap = bulkFindAdmissionsStudentsByIds_(ops.admSS, idsToUpdate);
    var ensuredTabs = {};
    var todayFmt = formatDdMmmYyyy_(new Date());

    idsToUpdate.forEach(function(eid) {
      var loc = foundMap[eid];
      if (!loc) return;
      if (!ensuredTabs[loc.tabName]) {
        ensureJourneyColumnsOnTab_(loc.sh);
        ensuredTabs[loc.tabName] = true;
      }
      var avgPct = Math.min(95, Math.round(stuSums[eid].sum / stuSums[eid].cnt));
      var curStage = sanitizeText_(loc.sh.getRange(loc.rowNumber, PORTAL_CONFIG.JOURNEY_COL).getDisplayValue());
      if (curStage === 'Enrolled') {
        loc.sh.getRange(loc.rowNumber, PORTAL_CONFIG.JOURNEY_COL, 1, 2).setValues([['Course In Process', todayFmt]]);
      }
      if (!isPostOverOrClosedStage_(curStage)) {
        loc.sh.getRange(loc.rowNumber, PORTAL_CONFIG.DEPT_START_COL + 3).setValue(avgPct + '%');
      }
    });
  } catch (eR) { Logger.log('rollUpStudentCoursePct note: ' + eR.message); }
}

/**
 * Saves Daily Batch Attendance (STRICTLY P or A — NO "L"!) + Pinned Top Class Note!
 */
function saveDailyBatchAttendanceAndNote(creds, payload) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');

  var batchId = sanitizeText_(payload.batchId);
  var dateIso = sanitizeText_(payload.dateIso) || getIstDayKey_();
  var topicNote = sanitizeText_(payload.topicNote);
  var resourceUrl = sanitizeText_(payload.resourceUrl);
  var markTopicCompleted = Boolean(payload.markTopicCompleted);
  var records = Array.isArray(payload.records) ? payload.records : [];

  if (!batchId) throw new Error('Please select a batch first.');
  if (!topicNote) throw new Error('Please enter or select Today\'s Class Note / Topic Taught on top before saving attendance.');
  if (!records.length) throw new Error('No students in this batch to mark attendance for.');

  var ops = ensureFacultyOperationalSheets_();
  var touchedIds = [];
  var doneTopicsCount = 0;
  var pCnt = 0, aCnt = 0;
  var dispDate = formatDdMmmYyyy_(dateIso);

  var fLock = acquireFacultyFastLock_(20000);
  try {
    var bRowNum = -1, bMeta = null;
    if (ops.batchesSh.getLastRow() >= 2) {
      var bV = ops.batchesSh.getRange(2, 1, ops.batchesSh.getLastRow() - 1, 12).getValues();
      for (var i = 0; i < bV.length; i++) {
        if (sanitizeText_(bV[i][0]) === batchId) {
          bRowNum = i + 2;
          bMeta = bV[i];
          break;
        }
      }
    }
    if (!bMeta) throw new Error('Batch "' + batchId + '" not found.');

    var doneTopics = [];
    try { doneTopics = JSON.parse(String(bMeta[8] || '[]')) || []; } catch (e) { doneTopics = []; }
    if (markTopicCompleted && doneTopics.indexOf(topicNote) === -1) {
      doneTopics.push(topicNote);
      ops.batchesSh.getRange(bRowNum, 9).setValue(JSON.stringify(doneTopics));
    }
    doneTopicsCount = doneTopics.length;

    var batchName = sanitizeText_(bMeta[1]), branch = sanitizeText_(bMeta[2]), crsSub = sanitizeText_(bMeta[3]), facCode = sanitizeText_(bMeta[4]);
    records.forEach(function(rec) {
      var st = sanitizeText_(rec.status).toUpperCase() === 'A' ? 'A' : 'P';
      if (st === 'P') pCnt++; else aCnt++;
    });

    var nowStamp = formatDdMmmYyyy_(new Date()) + ' ' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'hh:mm a');
    var diaryRow = -1;
    if (ops.diarySh.getLastRow() >= 2) {
      var dV = ops.diarySh.getRange(2, 2, ops.diarySh.getLastRow() - 1, 3).getValues();
      for (var d = dV.length - 1; d >= 0; d--) {
        if (toIsoDate_(dV[d][0], '') === dateIso && sanitizeText_(dV[d][2]) === batchId) {
          diaryRow = d + 2;
          break;
        }
      }
    }
    var diaryArr = ['DRY_' + dateIso + '_' + batchId, dateIso, dispDate, batchId, batchName, branch, crsSub, facCode, topicNote, resourceUrl, pCnt, aCnt, 0, nowStamp];
    if (diaryRow !== -1) ops.diarySh.getRange(diaryRow, 1, 1, 14).setValues([diaryArr]);
    else writeRowNoRestriction_(ops.diarySh, ops.diarySh.getLastRow() + 1, 1, diaryArr);

    var existingAttRowMap = {};
    if (ops.attSh.getLastRow() >= 2) {
      var aV = ops.attSh.getRange(2, 1, ops.attSh.getLastRow() - 1, 3).getValues();
      for (var a = 0; a < aV.length; a++) {
        if (toIsoDate_(aV[a][0], '') === dateIso && sanitizeText_(aV[a][1]) === batchId) {
          existingAttRowMap[normBatchEnrolId_(aV[a][2])] = a + 2;
        }
      }
    }

    var toAppend = [];
    for (var rIdx = 0; rIdx < records.length; rIdx++) {
      var rc = records[rIdx];
      var eid = normBatchEnrolId_(rc.enrolId);
      if (!eid) continue;
      touchedIds.push(eid);
      var stVal = sanitizeText_(rc.status).toUpperCase() === 'A' ? 'A' : 'P';
      var rowPayload = [dateIso, batchId, eid, toProperCase_(rc.name), sanitizeText_(rc.branch) || branch, crsSub, facCode, stVal, topicNote];
      if (existingAttRowMap[eid]) {
        ops.attSh.getRange(existingAttRowMap[eid], 1, 1, 9).setValues([rowPayload]);
      } else {
        toAppend.push(rowPayload);
      }
    }
    if (toAppend.length > 0) {
      var startAttRow = ops.attSh.getLastRow() + 1;
      var needAttRows = startAttRow + toAppend.length - 1;
      if (needAttRows > ops.attSh.getMaxRows()) {
        ops.attSh.insertRowsAfter(ops.attSh.getMaxRows(), needAttRows - ops.attSh.getMaxRows());
      }
      ops.attSh.getRange(startAttRow, 1, toAppend.length, 9).setValues(toAppend);
    }
  } finally {
    releaseFacultyFastLock_(fLock);
  }

  rollUpStudentCoursePctToAdmissions_(ops, touchedIds);

  return {
    ok: true,
    presentCount: pCnt,
    absentCount: aCnt,
    completedTopicsCount: doneTopicsCount,
    message: 'Saved ' + dispDate + ' Class Note & Attendance! Present: ' + pCnt + ' | Absent: ' + aCnt + (aCnt > 0 ? ' (Sent to Counselor Absentee Watch)' : '')
  };
}

/* ===================== 5. COUNSELOR "ABSENTEE WATCH" + ESCALATING WHATSAPP ENGINE ===================== */

function ensureAbsenteeWaTemplatesSeeded_() {
  var sh = getOrCreateWaTemplatesSheet_();
  var existingIds = {};
  if (sh.getLastRow() >= 2) {
    sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().forEach(function(r) {
      var k = sanitizeText_(r[0]);
      if (k) existingIds[k] = true;
    });
  }
  var seeds = [
    [
      'TPL_ABS_1',
      'Absentee Care Check-In (1 Day)',
      'Attendance & Batch',
      'Hello {name}, warm greetings from Samyak ({branch})! We noticed you missed your *{course}* class on {lastAbsentDate} where *{lastTopic}* was covered. Is everything alright? Regular daily lab & class practice helps you master practical skills smoothly. See you in your next session!',
      'YES',
      'System Seed'
    ],
    [
      'TPL_ABS_2',
      'Absentee Firm Continuity Reminder (2-3 Days)',
      'Attendance & Batch',
      'Dear {name} ({enrolId}), you have missed *{absentDays} consecutive classes* in *{course}* at Samyak ({branch}) (Recent topic missed: *{lastTopic}*). Missing consecutive practical sessions directly impacts your project completion, batch pace, and Placement Drive eligibility. Please share the reason for absence and attend regularly from tomorrow.',
      'YES',
      'System Seed'
    ],
    [
      'TPL_ABS_3',
      'Absentee Cancellation Warning (>3 Consecutive Days)',
      'Attendance & Batch',
      'URGENT NOTICE — Dear {name} ({enrolId}), you have been continuously absent for *{absentDays} consecutive classes* in *{course}* at Samyak ({branch}) without prior intimation. Regular attendance is mandatory at Samyak. Please report to your branch counselor immediately, otherwise *your admission and batch seat are likely to be cancelled*.',
      'YES',
      'System Seed'
    ]
  ];
  seeds.forEach(function(row) {
    if (!existingIds[row[0]]) {
      writeRowNoRestriction_(sh, sh.getLastRow() + 1, 1, row);
    }
  });
  var map = {};
  getWhatsAppTemplatesInternal_(false).forEach(function(t) { map[t.id] = t.body; });
  seeds.forEach(function(s) { if (!map[s[0]]) map[s[0]] = s[3]; });
  return map;
}

function getCounselorAbsenteeWatch(creds, filters) {
  var user = authenticateUser_(creds);
  if (isPureFacultyRole_(user.role)) throw new Error('Absentee WhatsApp Watch is for Counselors & HQ.');
  filters = filters || {};

  var ops = ensureFacultyOperationalSheets_();
  var tplById = ensureAbsenteeWaTemplatesSeeded_();
  var cleanBrFilter = sanitizeText_(filters.branch).toUpperCase() === 'ALL' ? '' : filters.branch;
  var selMap = buildSelectedBranchMap_(filters.branches, cleanBrFilter);
  var hasBr = Object.keys(selMap).length > 0;
  var aSet = toLowerMap_(user.allowedBranches);
  var q = sanitizeText_(filters.query).toLowerCase();
  var minDays = Math.max(1, parseInt(filters.minConsecutiveDays, 10) || 1);

  if (ops.attSh.getLastRow() < 2) {
    return { ok: true, rows: [], counts: { total: 0, gentle1: 0, firm2to3: 0, critical4Plus: 0 } };
  }

  var aVals = ops.attSh.getRange(2, 1, ops.attSh.getLastRow() - 1, 9).getValues();
  var historyMap = {};
  for (var i = 0; i < aVals.length; i++) {
    var dIso = toIsoDate_(aVals[i][0], '');
    var bid = sanitizeText_(aVals[i][1]);
    var eid = normBatchEnrolId_(aVals[i][2]);
    if (!dIso || !eid) continue;
    var key = bid + '|' + eid;
    if (!historyMap[key]) historyMap[key] = [];
    historyMap[key].push({
      dateIso: dIso,
      batchId: bid,
      enrolId: eid,
      courseSubject: sanitizeText_(aVals[i][5]),
      facultyCode: sanitizeText_(aVals[i][6]),
      status: sanitizeText_(aVals[i][7]).toUpperCase() === 'A' ? 'A' : 'P',
      topicNote: sanitizeText_(aVals[i][8])
    });
  }

  var worstByStudent = {};
  Object.keys(historyMap).forEach(function(k) {
    var arr = historyMap[k];
    arr.sort(function(x, y) { return x.dateIso.localeCompare(y.dateIso); });
    var latest = arr[arr.length - 1];
    if (latest.status !== 'A') return;
    var consec = 0;
    for (var j = arr.length - 1; j >= 0; j--) {
      if (arr[j].status === 'A') consec++;
      else break;
    }
    if (consec < minDays) return;
    var prev = worstByStudent[latest.enrolId];
    if (!prev || consec > prev.consecDays || (consec === prev.consecDays && latest.dateIso > prev.lastAbsentIso)) {
      worstByStudent[latest.enrolId] = {
        enrolId: latest.enrolId,
        batchId: latest.batchId,
        courseSubject: latest.courseSubject,
        facultyCode: latest.facultyCode,
        consecDays: consec,
        lastAbsentIso: latest.dateIso,
        lastAbsentDisp: formatDdMmmYyyy_(latest.dateIso),
        lastMissedTopic: latest.topicNote || 'Practical Class Session'
      };
    }
  });

  var targetIds = Object.keys(worstByStudent);
  if (!targetIds.length) {
    return { ok: true, rows: [], counts: { total: 0, gentle1: 0, firm2to3: 0, critical4Plus: 0 } };
  }

  var out = [];
  var counts = { total: 0, gentle1: 0, firm2to3: 0, critical4Plus: 0 };

  for (var t = 0; t < PORTAL_CONFIG.ADMISSIONS_TABS.length; t++) {
    var tabName = PORTAL_CONFIG.ADMISSIONS_TABS[t];
    var sh = ops.admSS.getSheetByName(tabName);
    if (!sh || sh.getLastRow() < 3) continue;
    var nr = sh.getLastRow() - 2, mc = sh.getMaxColumns();
    var coreVals = sh.getRange(3, 1, nr, 17).getValues();
    var jCols = mc >= PORTAL_CONFIG.LAST_WA_COL ? 6 : (mc >= PORTAL_CONFIG.JOURNEY_COL ? 1 : 0);
    var jVals = jCols > 0 ? sh.getRange(3, PORTAL_CONFIG.JOURNEY_COL, nr, jCols).getValues() : null;

    for (var rIdx = 0; rIdx < nr; rIdx++) {
      var eid2 = normBatchEnrolId_(coreVals[rIdx][14]);
      var ab = worstByStudent[eid2];
      if (!ab) continue;

      var br = sanitizeText_(coreVals[rIdx][5]);
      if (!user.canViewAllBranches && !aSet[br.toLowerCase()]) continue;
      if (hasBr && !selMap[br.toLowerCase()]) continue;

      var due = Math.max(0, parseNumber_(coreVals[rIdx][1]));
      var jr = jVals ? jVals[rIdx] : null;
      var stg = inferOrNormalizeStage_(jr ? jr[0] : '', coreVals[rIdx][11], due, '');
      if (stg !== 'Course In Process' && stg !== 'Enrolled') continue;

      var nm = toProperCase_(coreVals[rIdx][0]);
      var mob = String(coreVals[rIdx][8] || '').replace(/\D/g, '').slice(-10) || String(coreVals[rIdx][7] || '').replace(/\D/g, '').slice(-10);
      var crs = sanitizeText_(coreVals[rIdx][10]);
      if (q && (eid2 + ' ' + nm + ' ' + mob + ' ' + crs + ' ' + br + ' ' + ab.facultyCode).toLowerCase().indexOf(q) === -1) continue;

      var tier = ab.consecDays > 3 ? 'CRITICAL_CANCEL_WARN' : (ab.consecDays >= 2 ? 'FIRM_REMINDER' : 'SOFT_CHECKIN');
      var tplRaw = ab.consecDays > 3 ? tplById.TPL_ABS_3 : (ab.consecDays >= 2 ? tplById.TPL_ABS_2 : tplById.TPL_ABS_1);
      var builtMsg = String(tplRaw || '')
        .split('{name}').join(nm)
        .split('{enrolId}').join(eid2)
        .split('{course}').join(ab.courseSubject || crs)
        .split('{branch}').join(br)
        .split('{absentDays}').join(String(ab.consecDays))
        .split('{lastAbsentDate}').join(ab.lastAbsentDisp)
        .split('{lastTopic}').join(ab.lastMissedTopic || crs)
        .split('{faculty}').join(ab.facultyCode || 'Faculty');

      counts.total++;
      if (ab.consecDays > 3) counts.critical4Plus++;
      else if (ab.consecDays >= 2) counts.firm2to3++;
      else counts.gentle1++;

      out.push({
        sourceTab: tabName,
        rowNumber: rIdx + 3,
        enrolId: eid2,
        name: nm,
        mobile: mob,
        branch: br,
        course: crs,
        courseSubject: ab.courseSubject,
        facultyCode: ab.facultyCode,
        consecDays: ab.consecDays,
        lastAbsentDisp: ab.lastAbsentDisp,
        lastMissedTopic: ab.lastMissedTopic,
        severityTier: tier,
        waMessage: builtMsg,
        lastWaSent: (jr && jr.length >= 6) ? sanitizeText_(jr[5]) : ''
      });
    }
  }

  out.sort(function(a, b) {
    if (b.consecDays !== a.consecDays) return b.consecDays - a.consecDays;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

  return { ok: true, counts: counts, rows: out };
}

/* ===================== 6. MAKER-CHECKER CONTENT STUDIO, SHARED LIBRARY & GUIDED TEST WIZARD ===================== */

/**
 * Loads Content Studio + Shared Approved Course Library + "Who Created What" + Pending Approval Queue:
 * - Non-approvers see ALL APPROVED items across same & similar courses PLUS their own PENDING/REJECTED items!
 * - Admin & Designated Approvers see ALL items (APPROVED + PENDING + REJECTED) across all creators!
 */
function getFacultyContentStudioData(creds, filterCourse) {
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  var cnt = ensureClassroomContentSheets_();
  var isApprover = isContentApprover_(user);
  var myEmail = sanitizeEmail_(user.email);
  var myNameLow = sanitizeText_(user.staffName).toLowerCase();
  var rawFilter = sanitizeText_(filterCourse);
  var hasFilter = Boolean(rawFilter && rawFilter.toUpperCase() !== 'ALL');

  var notes = [], labs = [], questions = [], pendingItems = [];
  var readiness = {}, creatorLeaderboard = {};

  function bumpReadiness(c, field) {
    if (!c) return;
    if (!readiness[c]) readiness[c] = { course: c, notes: 0, labs: 0, questions: 0 };
    readiness[c][field]++;
  }
  function bumpCreator(addedBy, email, status, kind) {
    var nm = sanitizeText_(addedBy).replace(/\s*\(.*?\)\s*$/, '').trim() || 'Staff';
    var key = nm.toLowerCase();
    if (!creatorLeaderboard[key]) {
      creatorLeaderboard[key] = { creatorName: nm, email: sanitizeEmail_(email), approvedNotes: 0, approvedLabs: 0, approvedQuestions: 0, pending: 0, totalApproved: 0 };
    }
    if (status === 'APPROVED') {
      if (kind === 'NOTE') creatorLeaderboard[key].approvedNotes++;
      else if (kind === 'LAB') creatorLeaderboard[key].approvedLabs++;
      else if (kind === 'QUIZ') creatorLeaderboard[key].approvedQuestions++;
      creatorLeaderboard[key].totalApproved++;
    } else if (status === 'PENDING') {
      creatorLeaderboard[key].pending++;
    }
  }
  function canSeeItem(status, addedBy, createdEmail) {
    if (status === 'APPROVED' || isApprover) return true;
    if (createdEmail && sanitizeEmail_(createdEmail) === myEmail) return true;
    return Boolean(myNameLow && sanitizeText_(addedBy).toLowerCase().indexOf(myNameLow) !== -1);
  }

  if (cnt.notesSh.getLastRow() >= 2) {
    cnt.notesSh.getRange(2, 1, cnt.notesSh.getLastRow() - 1, 16).getDisplayValues().forEach(function(r, idx) {
      if (sanitizeText_(r[9]).toUpperCase() === 'NO') return;
      var c = sanitizeText_(r[1]);
      var st = normalizeApprovalStatus_(r[10]);
      var sim = sanitizeText_(r[11]);
      bumpCreator(r[8], r[12], st, 'NOTE');
      if (st === 'APPROVED') bumpReadiness(c, 'notes');

      var itemObj = {
        kind: 'NOTE', rowNumber: idx + 2, id: r[0], course: c, moduleNo: parseInt(r[2], 10) || 1,
        moduleTitle: r[3], summary: r[4], pdfUrl: r[5], videoUrl: r[6], liveLink: r[7],
        addedBy: r[8], approvalStatus: st, similarCourses: sim, createdByEmail: r[12],
        createdOn: r[13], approvedBy: r[14], reviewNote: r[15], matchScope: 'EXACT'
      };
      if (st === 'PENDING' && isApprover) pendingItems.push(itemObj);
      if (!canSeeItem(st, r[8], r[12])) return;

      if (hasFilter) {
        var mScope = matchContentToCourseScope_(c, sim, rawFilter, null);
        if (!mScope) return;
        itemObj.matchScope = mScope;
      }
      notes.push(itemObj);
    });
  }

  if (cnt.labsSh.getLastRow() >= 2) {
    cnt.labsSh.getRange(2, 1, cnt.labsSh.getLastRow() - 1, 16).getDisplayValues().forEach(function(r, idx) {
      if (sanitizeText_(r[9]).toUpperCase() === 'NO') return;
      var c = sanitizeText_(r[1]);
      var st = normalizeApprovalStatus_(r[10]);
      var sim = sanitizeText_(r[11]);
      bumpCreator(r[8], r[12], st, 'LAB');
      if (st === 'APPROVED') bumpReadiness(c, 'labs');

      var itemObj = {
        kind: 'LAB', rowNumber: idx + 2, id: r[0], course: c, moduleTitle: r[2], title: r[3],
        problem: r[4], hint: r[5], solution: r[6], difficulty: r[7] || 'Practical Lab',
        addedBy: r[8], approvalStatus: st, similarCourses: sim, createdByEmail: r[12],
        createdOn: r[13], approvedBy: r[14], reviewNote: r[15], matchScope: 'EXACT'
      };
      if (st === 'PENDING' && isApprover) pendingItems.push(itemObj);
      if (!canSeeItem(st, r[8], r[12])) return;

      if (hasFilter) {
        var mScope = matchContentToCourseScope_(c, sim, rawFilter, null);
        if (!mScope) return;
        itemObj.matchScope = mScope;
      }
      labs.push(itemObj);
    });
  }

  if (cnt.qbSh.getLastRow() >= 2) {
    cnt.qbSh.getRange(2, 1, cnt.qbSh.getLastRow() - 1, 19).getDisplayValues().forEach(function(r, idx) {
      if (sanitizeText_(r[11]).toUpperCase() === 'NO') return;
      var c = sanitizeText_(r[1]);
      var st = normalizeApprovalStatus_(r[12]);
      var sim = sanitizeText_(r[13]);
      bumpCreator(r[10], r[16], st, 'QUIZ');
      if (st === 'APPROVED') bumpReadiness(c, 'questions');

      var itemObj = {
        kind: 'QUIZ', rowNumber: idx + 2, id: r[0], course: c, moduleTitle: r[2], question: r[3],
        optA: r[4], optB: r[5], optC: r[6], optD: r[7], correctOpt: r[8], explanation: r[9],
        addedBy: r[10], approvalStatus: st, similarCourses: sim,
        testType: r[14] || 'Module Practice Quiz', testTitle: r[15] || r[2] || (c + ' Quiz'),
        createdByEmail: r[16], createdOn: r[17], approvedBy: r[18], matchScope: 'EXACT'
      };
      if (st === 'PENDING' && isApprover) pendingItems.push(itemObj);
      if (!canSeeItem(st, r[10], r[16])) return;

      if (hasFilter) {
        var mScope = matchContentToCourseScope_(c, sim, rawFilter, null);
        if (!mScope) return;
        itemObj.matchScope = mScope;
      }
      questions.push(itemObj);
    });
  }

  notes.sort(function(a, b) {
    if (a.matchScope !== b.matchScope) return a.matchScope === 'EXACT' ? -1 : 1;
    return a.course !== b.course ? a.course.localeCompare(b.course) : (a.moduleNo - b.moduleNo);
  });

  var creatorsSorted = Object.keys(creatorLeaderboard).map(function(k) { return creatorLeaderboard[k]; }).sort(function(a, b) {
    return b.totalApproved !== a.totalApproved ? (b.totalApproved - a.totalApproved) : (b.pending - a.pending);
  });

  return {
    ok: true,
    isApprover: isApprover,
    designatedApprovers: getDesignatedApproverEmails_(),
    suggestedSimilar: hasFilter ? getSimilarCourseSuggestions_(rawFilter) : [],
    notes: notes,
    labs: labs,
    questions: questions,
    pendingItems: pendingItems,
    creators: creatorsSorted,
    readiness: Object.keys(readiness).sort().map(function(k) { return readiness[k]; })
  };
}

function getCourseSimilarityHints(creds, courseName) {
  authenticateUser_(creds);
  return { ok: true, suggestions: getSimilarCourseSuggestions_(courseName) };
}

function saveFacultyCourseNote(creds, item) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  var cnt = ensureClassroomContentSheets_();
  var course = sanitizeText_(item.course), modTitle = sanitizeText_(item.moduleTitle);
  if (!course || !modTitle) throw new Error('Course and Module Title are required.');

  var pdfUrl = sanitizeText_(item.pdfUrl);
  if (item.fileBase64 && item.fileName) {
    var fld = DriveApp.getFolderById(getOrCreateDriveFld_('CLASSROOM_NOTES_FOLDER_ID', FC_CFG.NOTES_DRIVE_FOLDER));
    var f = fld.createFile(Utilities.newBlob(Utilities.base64Decode(item.fileBase64), item.fileMime || 'application/pdf', course.replace(/[^A-Za-z0-9]/g, '_') + '_' + sanitizeText_(item.fileName)));
    try { f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (eS) {}
    pdfUrl = (typeof buildSignedClassroomNoteUrlV170_ === 'function') ? buildSignedClassroomNoteUrlV170_(f.getId()) : f.getUrl();
  }

  var autoApprove = isContentApprover_(user);
  var apprStatus = autoApprove ? 'APPROVED' : 'PENDING';
  var todayFmt = formatDdMmmYyyy_(new Date());
  var similar = sanitizeText_(item.similarCourses) || getSimilarCourseSuggestions_(course).slice(0, 4).join(', ');
  var id = sanitizeText_(item.id) || ('NT_' + Date.now().toString(36).toUpperCase());
  var rn = parseInt(item.rowNumber, 10) || (cnt.notesSh.getLastRow() + 1);

  writeRowNoRestriction_(cnt.notesSh, rn, 1, [
    id, course, Math.max(1, parseInt(item.moduleNo, 10) || 1), modTitle,
    sanitizeText_(item.summary), pdfUrl, sanitizeText_(item.videoUrl), sanitizeText_(item.liveLink),
    user.staffName, 'YES', apprStatus, similar, sanitizeEmail_(user.email), todayFmt,
    autoApprove ? user.staffName : '', ''
  ]);

  return {
    ok: true,
    approvalStatus: apprStatus,
    message: autoApprove
      ? ('Published & Approved Note "' + modTitle + '" for ' + course + ' (+ similar courses)!')
      : ('Submitted Note "' + modTitle + '" for Admin/Approver review! Once approved, all faculties & students of ' + course + ' will see it.')
  };
}

function saveFacultyLabExercise(creds, item) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  var cnt = ensureClassroomContentSheets_();
  var course = sanitizeText_(item.course), title = sanitizeText_(item.title);
  var problem = String(item.problem || '').trim(), solution = String(item.solution || '').trim();
  if (!course || !title || !problem || !solution) throw new Error('Course, Exercise Title, Problem Statement, and Solution are required.');

  var autoApprove = isContentApprover_(user);
  var apprStatus = autoApprove ? 'APPROVED' : 'PENDING';
  var todayFmt = formatDdMmmYyyy_(new Date());
  var similar = sanitizeText_(item.similarCourses) || getSimilarCourseSuggestions_(course).slice(0, 4).join(', ');
  var id = sanitizeText_(item.id) || ('LB_' + Date.now().toString(36).toUpperCase());
  var rn = parseInt(item.rowNumber, 10) || (cnt.labsSh.getLastRow() + 1);

  writeRowNoRestriction_(cnt.labsSh, rn, 1, [
    id, course, sanitizeText_(item.moduleTitle) || 'Practical Lab', title,
    problem, sanitizeText_(item.hint), solution, sanitizeText_(item.difficulty) || 'Practical Lab',
    user.staffName, 'YES', apprStatus, similar, sanitizeEmail_(user.email), todayFmt,
    autoApprove ? user.staffName : '', ''
  ]);

  return {
    ok: true,
    approvalStatus: apprStatus,
    message: autoApprove
      ? ('Published & Approved Lab "' + title + '" for ' + course + '!')
      : ('Submitted Lab "' + title + '" for Admin/Approver review!')
  };
}

function saveFacultyQuizQuestion(creds, item) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  return saveWizardTestBundle(creds, {
    course: item.course,
    similarCourses: item.similarCourses,
    moduleTitle: item.moduleTitle,
    testType: item.testType || 'Module Practice Quiz',
    testTitle: item.testTitle || item.moduleTitle || (sanitizeText_(item.course) + ' Quiz'),
    questions: [item]
  });
}

/**
 * 3-Step Guided Test Creation Wizard Bulk Saver:
 * Saves an entire multi-question structured Test Paper (Module Quiz, Mid-Course Test, Placement Mock, Viva)
 * in ONE fast batch write, routing to Admin/Designated Approver Queue (or auto-approving if Admin/Approver)!
 */
function saveWizardTestBundle(creds, payload) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!canAccessFacultyCorner_(user)) throw new Error('Access denied.');
  var cnt = ensureClassroomContentSheets_();

  var course = sanitizeText_(payload.course);
  var modTitle = sanitizeText_(payload.moduleTitle) || 'General Assessment';
  var testType = sanitizeText_(payload.testType) || 'Module Practice Quiz';
  var testTitle = sanitizeText_(payload.testTitle) || (course + ' — ' + modTitle);
  var similar = sanitizeText_(payload.similarCourses) || getSimilarCourseSuggestions_(course).slice(0, 4).join(', ');
  var qArr = Array.isArray(payload.questions) ? payload.questions : [];

  if (!course) throw new Error('Step 1: Please select the Course / Subject.');
  if (!qArr.length) throw new Error('Step 2: Please add at least 1 question before submitting.');

  var autoApprove = isContentApprover_(user);
  var apprStatus = autoApprove ? 'APPROVED' : 'PENDING';
  var todayFmt = formatDdMmmYyyy_(new Date());
  var baseTs = Date.now().toString(36).toUpperCase();
  var rowsToWrite = [];

  for (var i = 0; i < qArr.length; i++) {
    var q = qArr[i];
    var qTxt = sanitizeText_(q.question);
    var oA = sanitizeText_(q.optA), oB = sanitizeText_(q.optB);
    var oC = sanitizeText_(q.optC), oD = sanitizeText_(q.optD);
    var corr = sanitizeText_(q.correctOpt).toUpperCase() || 'A';
    if (!qTxt || !oA || !oB || ['A', 'B', 'C', 'D'].indexOf(corr) === -1) {
      throw new Error('Question #' + (i + 1) + ' is incomplete: enter Question, Options A & B, and valid Correct Option (A-D).');
    }
    var exp = sanitizeText_(q.explanation) || ('Correct answer is Option ' + corr + '.');
    rowsToWrite.push([
      'Q_' + baseTs + '_' + (i + 1),
      course,
      modTitle,
      qTxt,
      oA, oB, oC, oD,
      corr,
      exp,
      user.staffName,
      'YES',
      apprStatus,
      similar,
      testType,
      testTitle,
      sanitizeEmail_(user.email),
      todayFmt,
      autoApprove ? user.staffName : ''
    ]);
  }

  var fLock = acquireFacultyFastLock_(20000);
  try {
    var startRow = cnt.qbSh.getLastRow() + 1;
    var needRows = startRow + rowsToWrite.length - 1;
    if (needRows > cnt.qbSh.getMaxRows()) {
      cnt.qbSh.insertRowsAfter(cnt.qbSh.getMaxRows(), needRows - cnt.qbSh.getMaxRows());
    }
    cnt.qbSh.getRange(startRow, 1, rowsToWrite.length, 19).setValues(rowsToWrite);
  } finally {
    releaseFacultyFastLock_(fLock);
  }

  return {
    ok: true,
    addedCount: rowsToWrite.length,
    approvalStatus: apprStatus,
    message: autoApprove
      ? ('Published & Approved "' + testTitle + '" (' + rowsToWrite.length + ' Questions) for ' + course + ' & similar courses!')
      : ('Submitted "' + testTitle + '" (' + rowsToWrite.length + ' Questions) to Admin/Designated Approver Queue!')
  };
}

/**
 * Maker-Checker Approval / Rejection Action (Single Item OR Bulk Approve All Pending!)
 * Restricted strictly to Admin Roles + Designated Content Approvers!
 */
function reviewClassroomContentItem(creds, payload) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!isContentApprover_(user)) {
    throw new Error('Only Admin roles and Designated Content Approvers can approve or reject student classroom data.');
  }
  var cnt = ensureClassroomContentSheets_();
  var decision = sanitizeText_(payload.decision).toUpperCase() === 'REJECT' ? 'REJECTED' : 'APPROVED';
  var note = sanitizeText_(payload.reviewNote);
  var stamp = user.staffName + ' (' + formatDdMmmYyyy_(new Date()) + ')';
  var items = Array.isArray(payload.items) ? payload.items : [{ kind: payload.kind, id: payload.id, rowNumber: payload.rowNumber }];
  var updated = 0;

  var fLock = acquireFacultyFastLock_(20000);
  try {
    items.forEach(function(it) {
      var kind = sanitizeText_(it.kind).toUpperCase();
      var targetId = sanitizeText_(it.id);
      var sh = kind === 'NOTE' ? cnt.notesSh : (kind === 'LAB' ? cnt.labsSh : (kind === 'QUIZ' ? cnt.qbSh : null));
      if (!sh || sh.getLastRow() < 2) return;
      var statusCol = kind === 'QUIZ' ? 13 : 11;
      var apprByCol = kind === 'QUIZ' ? 19 : 15;
      var noteCol = kind === 'QUIZ' ? 0 : 16;

      var rn = parseInt(it.rowNumber, 10) || 0;
      if (!rn || sanitizeText_(sh.getRange(rn, 1).getDisplayValue()) !== targetId) {
        var ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues();
        rn = 0;
        for (var i = 0; i < ids.length; i++) {
          if (sanitizeText_(ids[i][0]) === targetId) { rn = i + 2; break; }
        }
      }
      if (rn >= 2) {
        sh.getRange(rn, statusCol).setValue(decision);
        sh.getRange(rn, apprByCol).setValue(stamp);
        if (noteCol > 0 && note) sh.getRange(rn, noteCol).setValue(note);
        updated++;
      }
    });
  } finally {
    releaseFacultyFastLock_(fLock);
  }

  return {
    ok: true,
    updatedCount: updated,
    message: (decision === 'APPROVED' ? 'Approved ' : 'Marked for revision: ') + updated + ' classroom item(s)!'
  };
}

/**
 * Saves Designated Content Approver Emails (configurable by Admin roles in HQ Command!)
 */
function saveDesignatedContentApprovers(creds, emailsInput) {
  fcBumpCacheEpochV159_();
  var user = authenticateUser_(creds);
  if (!isAdminRoleForContent_(user)) throw new Error('Only Admin / HQ roles can manage Designated Approvers.');
  var rawArr = Array.isArray(emailsInput) ? emailsInput : String(emailsInput || '').split(/[\s,;]+/);
  var clean = [];
  rawArr.forEach(function(em) {
    var c = sanitizeEmail_(em);
    if (c && c.indexOf('@') !== -1 && clean.indexOf(c) === -1) clean.push(c);
  });
  PropertiesService.getScriptProperties().setProperty(FC_CFG.APPROVERS_PROP_KEY, JSON.stringify(clean));
  return { ok: true, designatedApprovers: clean, message: 'Updated Designated Content Approvers (' + clean.length + ' configured)!' };
}

/* ===================== 7. HQ COMMAND: FACULTY & CLASSROOM INTELLIGENCE DASHBOARD ===================== */

function getHqFacultyIntelligenceData(creds) {
  var user = authenticateUser_(creds);
  if (!isContentApprover_(user)) throw new Error('Restricted to HQ / Admin & Designated Approvers.');
  var hqFcKey = 'SMYK_FC_HQ159_' + (isAdminRoleForContent_(user) ? 'ADM' : sanitizeEmail_(user.email).replace(/[^a-z0-9]/g, '').slice(0, 18)) + '_' + fcGetCacheEpochV159_();
  if (typeof getGzipChunkedCacheV130_ === 'function') {
    var hqHit = getGzipChunkedCacheV130_(hqFcKey);
    if (hqHit && hqHit.text) {
      try { return JSON.parse(hqHit.text); } catch (eHqP) {}
    }
  }

  var ops = ensureFacultyOperationalSheets_();
  var cnt = ensureClassroomContentSheets_();
  var durMap = loadCourseDurationMapCached_();
  var td = getTodayEpochDaysIst_();

  // 1. Lookup Faculty Mobile Numbers from Sales Sheet ("Access Form" & "777") for 1-Click WhatsApp Reminders!
  var salesSS = cnt.salesSS;
  var staffPhoneMap = {};
  var staffRoster = [];
  try {
    var accFormSh = salesSS.getSheetByName('Access Form');
    if (accFormSh && accFormSh.getLastRow() >= 2) {
      var afV = accFormSh.getRange(2, 5, accFormSh.getLastRow() - 1, 3).getDisplayValues();
      afV.forEach(function(r) {
        var nm = normalizeFacToken_(r[0]), em = sanitizeEmail_(r[1]), mob = String(r[2] || '').replace(/\D/g, '').slice(-10);
        if (mob.length === 10) {
          if (em) staffPhoneMap[em] = mob;
          if (nm) staffPhoneMap[nm] = mob;
        }
      });
    }
    var s777 = salesSS.getSheetByName('777');
    if (s777 && s777.getLastRow() >= 2) {
      var v7 = s777.getRange(2, 8, s777.getLastRow() - 1, 3).getDisplayValues();
      v7.forEach(function(r) {
        var mob = String(r[0] || '').replace(/\D/g, '').slice(-10), nm = normalizeFacToken_(r[2]);
        if (mob.length === 10 && nm) staffPhoneMap[nm] = mob;
      });
    }
    var paSh = salesSS.getSheetByName(PORTAL_CONFIG.ACCESS_TAB);
    if (paSh && paSh.getLastRow() >= 2) {
      var mcPa = Math.min(8, Math.max(6, paSh.getLastColumn()));
      paSh.getRange(2, 1, paSh.getLastRow() - 1, mcPa).getDisplayValues().forEach(function(r) {
        var em = sanitizeEmail_(r[0]), act = sanitizeText_(r[5]).toUpperCase();
        if (em && (act === 'YES' || act === 'TRUE' || act === '1')) {
          staffRoster.push({
            email: em,
            staffName: sanitizeText_(r[1]) || em.split('@')[0],
            role: sanitizeText_(r[2]) || 'Branch',
            facultyCode: mcPa >= 8 ? sanitizeText_(r[7]) : ''
          });
        }
      });
    }
  } catch (ePh) {}

  // 2. Aggregate Batches & Today's Diary Discipline per Faculty
  var facStats = {};
  function ensureFacRow(label, emailHint) {
    var clean = sanitizeText_(label).replace(/\s*\(.*?\)\s*$/, '').trim();
    if (!clean || clean.toLowerCase() === 'samyak' || clean.toLowerCase() === 'system seed' || clean.toLowerCase() === 'samyak academic cell') return null;
    var tok = normalizeFacToken_(clean);
    if (!tok) return null;
    if (!facStats[tok]) {
      var em = sanitizeEmail_(emailHint);
      facStats[tok] = {
        facultyKey: tok,
        facultyName: clean,
        email: em,
        mobile: (em && staffPhoneMap[em]) ? staffPhoneMap[em] : (staffPhoneMap[tok] || ''),
        activeStudents: 0,
        over100Count: 0,
        feeRedCount: 0,
        totalBatches: 0,
        batchesLoggedToday: 0,
        diaryDaysLogged: 0,
        approvedNotes: 0,
        approvedLabs: 0,
        approvedQuestions: 0,
        pendingItems: 0,
        coursesMap: {}
      };
    } else {
      if (emailHint && !facStats[tok].email) facStats[tok].email = sanitizeEmail_(emailHint);
      if (!facStats[tok].mobile) {
        var e2 = facStats[tok].email;
        facStats[tok].mobile = (e2 && staffPhoneMap[e2]) ? staffPhoneMap[e2] : (staffPhoneMap[tok] || '');
      }
    }
    return facStats[tok];
  }

  staffRoster.forEach(function(sr) {
    if (isPureFacultyRole_(sr.role) || isDualFacultyCounselorRole_(sr.role) || sr.facultyCode) {
      ensureFacRow(sr.facultyCode || sr.staffName, sr.email);
    }
  });

  var totalActiveBatches = 0, batchesMarkedToday = 0;
  var batchMarkedSetToday = {};
  if (ops.diarySh.getLastRow() >= 2) {
    var dVals = ops.diarySh.getRange(2, 1, ops.diarySh.getLastRow() - 1, 14).getValues();
    var facDaySet = {};
    for (var d = 0; d < dVals.length; d++) {
      var dIso = toIsoDate_(dVals[d][1], '');
      var dBid = sanitizeText_(dVals[d][3]);
      var dFac = sanitizeText_(dVals[d][7]);
      var fObj = ensureFacRow(dFac, '');
      if (fObj && dIso) {
        var fdKey = fObj.facultyKey + '|' + dIso;
        if (!facDaySet[fdKey]) { facDaySet[fdKey] = true; fObj.diaryDaysLogged++; }
      }
      if (dIso === td.todayIso && dBid) batchMarkedSetToday[dBid] = true;
    }
  }

  if (ops.batchesSh.getLastRow() >= 2) {
    var bVals = ops.batchesSh.getRange(2, 1, ops.batchesSh.getLastRow() - 1, 11).getValues();
    for (var b = 0; b < bVals.length; b++) {
      var bId = sanitizeText_(bVals[b][0]);
      var bSt = sanitizeText_(bVals[b][10]).toUpperCase() || 'ACTIVE';
      if (!bId || bSt !== 'ACTIVE') continue;
      totalActiveBatches++;
      var fB = ensureFacRow(bVals[b][4] || bVals[b][5], '');
      if (fB) {
        fB.totalBatches++;
        if (bVals[b][3]) fB.coursesMap[sanitizeText_(bVals[b][3])] = true;
      }
      if (batchMarkedSetToday[bId]) {
        batchesMarkedToday++;
        if (fB) fB.batchesLoggedToday++;
      }
    }
  }

  // 3. Scan Admissions-2026 for Active Student Distribution, Overstayed (>100% Dates) & Fee-Surpassed (Soft Red) Counts
  var courseStudentCounts = {};
  var totalOver100Students = 0, totalFeeRedStudents = 0;
  for (var t = 0; t < PORTAL_CONFIG.ADMISSIONS_TABS.length; t++) {
    var tabName = PORTAL_CONFIG.ADMISSIONS_TABS[t];
    var sh = ops.admSS.getSheetByName(tabName);
    if (!sh || sh.getLastRow() < 3) continue;
    var nr = sh.getLastRow() - 2, mc = sh.getMaxColumns();
    var coreVals = sh.getRange(3, 1, nr, 21).getValues();
    var jVals = mc >= PORTAL_CONFIG.JOURNEY_COL ? sh.getRange(3, PORTAL_CONFIG.JOURNEY_COL, nr, 1).getValues() : null;

    for (var i = 0; i < nr; i++) {
      var r = coreVals[i];
      if (!r[0] && !r[14]) continue;
      var due = (r[1] !== '' && r[1] !== null && r[1] !== undefined) ? Math.max(0, parseNumber_(r[1])) : Math.max(0, parseNumber_(r[13]) - parseNumber_(r[16]));
      var stg = inferOrNormalizeStage_(jVals ? jVals[i][0] : '', r[11], due, '');
      if (stg !== 'Enrolled' && stg !== 'Course In Process') continue;

      var crs = sanitizeText_(r[10]);
      if (crs) courseStudentCounts[crs] = (courseStudentCounts[crs] || 0) + 1;

      var sig = computeStudentVisualSignals_(r, tabName, td.todayIso, td.epochDays, durMap);
      if (sig.durationBand === 'OVER_100') totalOver100Students++;
      if (sig.feeTone === 'RED') totalFeeRedStudents++;

      var fToks = extractFacTokens_(sanitizeText_(r[12]) + ',' + sanitizeText_(r[15]));
      Object.keys(fToks).forEach(function(fk) {
        var fRow = ensureFacRow(fToks[fk], '');
        if (fRow) {
          fRow.activeStudents++;
          if (crs) fRow.coursesMap[crs] = true;
          if (sig.durationBand === 'OVER_100') fRow.over100Count++;
          if (sig.feeTone === 'RED') fRow.feeRedCount++;
        }
      });
    }
  }

  // 4. Scan Content Studio Sheets for Approvals, Creator Attribution & Course Coverage Gaps
  var studio = getFacultyContentStudioData(creds, 'ALL');
  var approvedTotals = { notes: 0, labs: 0, questions: 0 };
  var courseCov = {};
  function ensureCov(c) {
    var cl = sanitizeText_(c);
    if (!cl) return null;
    if (!courseCov[cl]) courseCov[cl] = { course: cl, activeStudents: courseStudentCounts[cl] || 0, notes: 0, labs: 0, questions: 0 };
    return courseCov[cl];
  }
  Object.keys(courseStudentCounts).forEach(function(c) { ensureCov(c); });

  cnt.notesSh.getRange(2, 1, Math.max(1, cnt.notesSh.getLastRow() - 1), 16).getDisplayValues().forEach(function(r) {
    if (!r[0] || sanitizeText_(r[9]).toUpperCase() === 'NO') return;
    var st = normalizeApprovalStatus_(r[10]);
    var fC = ensureFacRow(r[8], r[12]);
    if (st === 'APPROVED') {
      approvedTotals.notes++;
      if (fC) fC.approvedNotes++;
      var cv = ensureCov(r[1]); if (cv) cv.notes++;
    } else if (st === 'PENDING' && fC) fC.pendingItems++;
  });

  cnt.labsSh.getRange(2, 1, Math.max(1, cnt.labsSh.getLastRow() - 1), 16).getDisplayValues().forEach(function(r) {
    if (!r[0] || sanitizeText_(r[9]).toUpperCase() === 'NO') return;
    var st = normalizeApprovalStatus_(r[10]);
    var fC = ensureFacRow(r[8], r[12]);
    if (st === 'APPROVED') {
      approvedTotals.labs++;
      if (fC) fC.approvedLabs++;
      var cv = ensureCov(r[1]); if (cv) cv.labs++;
    } else if (st === 'PENDING' && fC) fC.pendingItems++;
  });

  cnt.qbSh.getRange(2, 1, Math.max(1, cnt.qbSh.getLastRow() - 1), 19).getDisplayValues().forEach(function(r) {
    if (!r[0] || sanitizeText_(r[11]).toUpperCase() === 'NO') return;
    var st = normalizeApprovalStatus_(r[12]);
    var fC = ensureFacRow(r[10], r[16]);
    if (st === 'APPROVED') {
      approvedTotals.questions++;
      if (fC) fC.approvedQuestions++;
      var cv = ensureCov(r[1]); if (cv) cv.questions++;
    } else if (st === 'PENDING' && fC) fC.pendingItems++;
  });

  // 5. Student Digital Classroom Engagement Metrics
  var lmsStats = { testsTaken: 0, avgTestPct: 0, labsSelfSolved: 0, labsRevealed: 0 };
  if (ops.logSh.getLastRow() >= 2) {
    var lgV = ops.logSh.getRange(2, 1, ops.logSh.getLastRow() - 1, 10).getValues();
    var pctSum = 0;
    for (var l = 0; l < lgV.length; l++) {
      var act = sanitizeText_(lgV[l][5]);
      if (act === 'TEST') { lmsStats.testsTaken++; pctSum += (parseFloat(lgV[l][9]) || 0); }
      else if (act === 'LAB_SOLVED') lmsStats.labsSelfSolved++;
      else if (act === 'LAB_REVEALED') lmsStats.labsRevealed++;
    }
    if (lmsStats.testsTaken > 0) lmsStats.avgTestPct = Math.round(pctSum / lmsStats.testsTaken);
  }

  // Build Faculty Leaderboard with pre-composed Motivation / Reminder WhatsApp messages!
  var facultyRows = Object.keys(facStats).map(function(k) {
    var f = facStats[k];
    var crsList = Object.keys(f.coursesMap).slice(0, 4).join(', ') || 'your assigned courses';
    var totalContrib = f.approvedNotes + f.approvedLabs + f.approvedQuestions;
    var nudgeMsg = totalContrib === 0
      ? ('Hello ' + f.facultyName + ', greetings from Samyak HQ! We noticed your students in *' + crsList + '* do not yet have Classroom Study Notes, Practical Lab Exercises, or Guided Practice Tests from you in Samyak One Portal -> Faculty Corner. Please log in today and add at least 1 Module Note, 1 Lab Exercise & 1 Guided Test so our students get top-quality digital support!')
      : ('Hello ' + f.facultyName + ', thank you from Samyak HQ for contributing *' + f.approvedNotes + ' Notes, ' + f.approvedLabs + ' Labs & ' + f.approvedQuestions + ' Test Qs* in Faculty Corner! Please continue adding weekly practical labs & guided tests for *' + crsList + '* and logging daily P/A attendance.');
    return {
      facultyName: f.facultyName,
      email: f.email,
      mobile: f.mobile,
      courses: Object.keys(f.coursesMap).slice(0, 4).join(', '),
      activeStudents: f.activeStudents,
      over100Count: f.over100Count,
      feeRedCount: f.feeRedCount,
      totalBatches: f.totalBatches,
      batchesLoggedToday: f.batchesLoggedToday,
      diaryDaysLogged: f.diaryDaysLogged,
      approvedNotes: f.approvedNotes,
      approvedLabs: f.approvedLabs,
      approvedQuestions: f.approvedQuestions,
      pendingItems: f.pendingItems,
      totalContributions: totalContrib,
      waNudgeMessage: nudgeMsg
    };
  }).sort(function(a, b) {
    if (b.totalContributions !== a.totalContributions) return b.totalContributions - a.totalContributions;
    return b.activeStudents - a.activeStudents;
  });

  var courseGaps = Object.keys(courseCov).map(function(k) {
    var c = courseCov[k];
    c.isReady = (c.notes >= 1 && c.labs >= 1 && c.questions >= 5);
    return c;
  }).sort(function(a, b) {
    if (a.isReady !== b.isReady) return a.isReady ? 1 : -1; // Show GAPS on top for HQ action!
    return b.activeStudents - a.activeStudents;
  });

  var hqOutObjV159 = {
    ok: true,
    isAdmin: isAdminRoleForContent_(user),
    designatedApprovers: getDesignatedApproverEmails_(),
    staffRoster: staffRoster,
    kpis: {
      pendingApprovals: (studio.pendingItems || []).length,
      totalActiveBatches: totalActiveBatches,
      batchesMarkedToday: batchesMarkedToday,
      approvedNotes: approvedTotals.notes,
      approvedLabs: approvedTotals.labs,
      approvedQuestions: approvedTotals.questions,
      over100Students: totalOver100Students,
      feeRedStudents: totalFeeRedStudents,
      testsTaken: lmsStats.testsTaken,
      avgTestPct: lmsStats.avgTestPct,
      labsSelfSolved: lmsStats.labsSelfSolved
    },
    pendingItems: studio.pendingItems || [],
    facultyRows: facultyRows,
    courseGaps: courseGaps.slice(0, 60)
  };
  if (typeof putGzipChunkedCacheV130_ === 'function') {
    try { putGzipChunkedCacheV130_(hqFcKey, JSON.stringify(hqOutObjV159), 180); } catch (eHqW) {}
  }
  return hqOutObjV159;
}

/* ===================== 8. STANDALONE STUDENT & ALUMNI DIGITAL CLASSROOM (?classroom=1) ===================== */

/**
 * Renders StudentClassroomUI.html with ZERO HtmlService template scriptlet parsing
 * (completely immune to '<?=' SyntaxError exceptions inside JS strings!).
 */
function renderStudentClassroomPage(e) {
  var prefillId = (e && e.parameter && e.parameter.id) ? sanitizeText_(e.parameter.id).toUpperCase() : '';
  var execUrl = resolveExecUrl_();
  var html = HtmlService.createHtmlOutputFromFile('StudentClassroomUI').getContent()
    .split('__SMYK_LOGO_URL__').join(escCert_(PORTAL_CONFIG.LOGO_URL))
    .split('__SMYK_EXEC_URL__').join(escCert_(execUrl))
    .split('__SMYK_PREFILL_ID__').join(escCert_(prefillId));

  return HtmlService.createHtmlOutput(html)
    .setTitle('Samyak Digital Classroom — Notes, Labs & Dynamic Tests')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function createClassroomToken_(enrolId, mobile) {
  return computeTokenSig_('smyk_lms_' + enrolId + '_' + mobile).slice(0, 28);
}

function verifyClassroomToken_(enrolId, mobile, token) {
  var id = normBatchEnrolId_(enrolId), mob = String(mobile || '').replace(/\D/g, '').slice(-10);
  if (!id || mob.length !== 10 || !token) throw new Error('Please sign in with your Enrolment ID and registered Mobile.');
  if (sanitizeText_(token) !== createClassroomToken_(id, mob)) throw new Error('Classroom session expired. Please sign in again.');
  return { enrolId: id, mobile: mob };
}

/**
 * Authenticates Student/Alumnus and loads ONLY APPROVED Notes, Click-to-Reveal Labs & Wizard/Dynamic Tests
 * across BOTH their Enrolled Course AND Correlated Similar Courses!
 */
function studentClassroomLogin(payload) {
  var id = normBatchEnrolId_(payload && payload.enrolId);
  var mob = String((payload && payload.mobile) || '').replace(/\D/g, '').slice(-10);
  if (!id || mob.length !== 10) return { ok: false, error: 'Enter your exact Student Enrolment ID and 10-digit registered Mobile Number.' };

  var ops = ensureFacultyOperationalSheets_();
  var cnt = ensureClassroomContentSheets_();
  var loc = locateAdmissionsStudentRow_(ops.admSS, '', 0, id);
  if (!loc) return { ok: false, error: 'Enrolment ID "' + id + '" was not found in Samyak records.' };

  var rCore = loc.sh.getRange(loc.rowNumber, 1, 1, 21).getValues()[0];
  var m1 = String(rCore[8] || '').replace(/\D/g, '').slice(-10);
  var m2 = String(rCore[7] || '').replace(/\D/g, '').slice(-10);
  if (m1 !== mob && m2 !== mob) return { ok: false, error: 'Mobile number does not match Enrolment ID ' + id + '.' };

  var stgRaw = loc.sh.getMaxColumns() >= PORTAL_CONFIG.JOURNEY_COL ? loc.sh.getRange(loc.rowNumber, PORTAL_CONFIG.JOURNEY_COL).getDisplayValue() : '';
  if (/cancel/i.test(String(rCore[11] || '')) || /cancel/i.test(String(stgRaw || ''))) {
    return { ok: false, error: 'This admission is marked Cancelled. Please contact your Samyak branch counselor.' };
  }

  var stuName = toProperCase_(rCore[0]);
  var branch = sanitizeText_(rCore[5]);
  var course = sanitizeText_(rCore[10]);
  var token = createClassroomToken_(id, mob);

  // Student's enrolled subject batches & live class links
  var myBatchIds = {}, subjectMap = {};
  if (ops.batchStuSh.getLastRow() >= 2) {
    ops.batchStuSh.getRange(2, 1, ops.batchStuSh.getLastRow() - 1, 8).getValues().forEach(function(r) {
      if (normBatchEnrolId_(r[1]) === id && sanitizeText_(r[7]) !== 'REMOVED') {
        myBatchIds[sanitizeText_(r[0])] = sanitizeText_(r[7]) || 'ACTIVE';
      }
    });
  }

  var myBatches = [];
  if (ops.batchesSh.getLastRow() >= 2 && Object.keys(myBatchIds).length) {
    ops.batchesSh.getRange(2, 1, ops.batchesSh.getLastRow() - 1, 11).getValues().forEach(function(r) {
      var bId = sanitizeText_(r[0]);
      if (!myBatchIds[bId]) return;
      var cSub = sanitizeText_(r[3]);
      if (cSub) subjectMap[cSub] = true;
      myBatches.push({
        batchId: bId, batchName: sanitizeText_(r[1]), courseSubject: cSub,
        facultyName: sanitizeText_(r[5]) || sanitizeText_(r[4]),
        timing: fmtFastVal_(r[6]), batchTime: fmtFastVal_(r[6]),
        liveMeetUrl: sanitizeText_(r[7]), memberStatus: myBatchIds[bId]
      });
    });
  }

  // Strict P/A attendance count + recent diary topics
  var presCnt = 0, totAtt = 0, recentTopics = [];
  if (ops.attSh.getLastRow() >= 2) {
    var aV = ops.attSh.getRange(2, 1, ops.attSh.getLastRow() - 1, 9).getValues();
    for (var a = aV.length - 1; a >= 0; a--) {
      if (normBatchEnrolId_(aV[a][2]) !== id) continue;
      var st = sanitizeText_(aV[a][7]).toUpperCase() === 'A' ? 'A' : 'P';
      totAtt++;
      if (st === 'P') presCnt++;
      if (recentTopics.length < 10 && sanitizeText_(aV[a][8])) {
        recentTopics.push({
          dateDisp: formatDdMmmYyyy_(aV[a][0]),
          subject: sanitizeText_(aV[a][5]),
          status: st,
          topicNote: sanitizeText_(aV[a][8]),
          resourceUrl: ''
        });
      }
    }
  }

  var solvedLabs = {}, revealedLabs = {}, pastTests = [];
  if (ops.logSh.getLastRow() >= 2) {
    var lgV = ops.logSh.getRange(2, 1, ops.logSh.getLastRow() - 1, 11).getValues();
    for (var li = lgV.length - 1; li >= 0; li--) {
      if (normBatchEnrolId_(lgV[li][1]) !== id) continue;
      var aType = sanitizeText_(lgV[li][5]);
      var itemRef = sanitizeText_(lgV[li][6]);
      if (aType === 'LAB_SOLVED') solvedLabs[itemRef] = true;
      else if (aType === 'LAB_REVEALED') revealedLabs[itemRef] = true;
      else if (aType === 'TEST' && pastTests.length < 10) {
        pastTests.push({
          date: fmtFastVal_(lgV[li][0]),
          title: itemRef,
          score: lgV[li][7],
          total: lgV[li][8],
          pct: lgV[li][9]
        });
      }
    }
  }

  // Filter ONLY APPROVED Notes, Labs & Wizard/Dynamic Tests matching Enrolled OR Similar Courses!
  var notes = [], labs = [];
  if (cnt.notesSh.getLastRow() >= 2) {
    cnt.notesSh.getRange(2, 1, cnt.notesSh.getLastRow() - 1, 16).getDisplayValues().forEach(function(r) {
      if (sanitizeText_(r[9]).toUpperCase() === 'NO') return;
      if (normalizeApprovalStatus_(r[10]) !== 'APPROVED') return;
      var mScope = matchContentToCourseScope_(r[1], r[11], course, subjectMap);
      if (mScope) {
        notes.push({
          id: r[0], course: r[1], moduleNo: parseInt(r[2], 10) || 1, moduleTitle: r[3],
          summary: r[4], pdfUrl: r[5], videoUrl: r[6], liveLink: r[7],
          addedBy: r[8], matchScope: mScope
        });
      }
    });
  }
  notes.sort(function(a, b) {
    if (a.matchScope !== b.matchScope) return a.matchScope === 'EXACT' ? -1 : 1;
    return a.moduleNo - b.moduleNo;
  });

  if (cnt.labsSh.getLastRow() >= 2) {
    cnt.labsSh.getRange(2, 1, cnt.labsSh.getLastRow() - 1, 16).getDisplayValues().forEach(function(r) {
      if (sanitizeText_(r[9]).toUpperCase() === 'NO') return;
      if (normalizeApprovalStatus_(r[10]) !== 'APPROVED') return;
      var mScope = matchContentToCourseScope_(r[1], r[11], course, subjectMap);
      if (mScope) {
        labs.push({
          id: r[0], course: r[1], moduleTitle: r[2], title: r[3], problem: r[4], hint: r[5],
          difficulty: r[7] || 'Practical Lab', addedBy: r[8], matchScope: mScope,
          selfSolved: Boolean(solvedLabs[r[0]]), solutionRevealed: Boolean(revealedLabs[r[0]])
        });
      }
    });
  }
  labs.sort(function(a, b) { return a.matchScope === b.matchScope ? 0 : (a.matchScope === 'EXACT' ? -1 : 1); });

  var quizModules = {}, guidedTests = {}, totalQuizPool = 0;
  if (cnt.qbSh.getLastRow() >= 2) {
    cnt.qbSh.getRange(2, 1, cnt.qbSh.getLastRow() - 1, 19).getDisplayValues().forEach(function(r) {
      if (sanitizeText_(r[11]).toUpperCase() === 'NO') return;
      if (normalizeApprovalStatus_(r[12]) !== 'APPROVED') return;
      var mScope = matchContentToCourseScope_(r[1], r[13], course, subjectMap);
      if (mScope) {
        totalQuizPool++;
        var mKey = sanitizeText_(r[1]) + ' — ' + (sanitizeText_(r[2]) || 'General');
        quizModules[mKey] = (quizModules[mKey] || 0) + 1;
        var tTitle = sanitizeText_(r[15]);
        if (tTitle) {
          if (!guidedTests[tTitle]) {
            guidedTests[tTitle] = { testTitle: tTitle, testType: r[14] || 'Practice Quiz', course: r[1], addedBy: r[10], matchScope: mScope, count: 0 };
          }
          guidedTests[tTitle].count++;
        }
      }
    });
  }

  var corr = lookupCorrelatedCourses_(course);
  var upsellList = String(corr.upsell || 'Data Analytics, Digital Marketing, Python').split(',').map(function(s) { return sanitizeText_(s); }).filter(Boolean);
  var upsellPreviews = [];
  if (cnt.notesSh.getLastRow() >= 2 && upsellList.length) {
    cnt.notesSh.getRange(2, 1, cnt.notesSh.getLastRow() - 1, 16).getDisplayValues().forEach(function(r) {
      if (normalizeApprovalStatus_(r[10]) !== 'APPROVED') return;
      var rc = sanitizeText_(r[1]);
      if (parseInt(r[2], 10) === 1 && upsellList.some(function(u) { return rc.toLowerCase().indexOf(u.toLowerCase()) !== -1 || u.toLowerCase().indexOf(rc.toLowerCase()) !== -1; })) {
        upsellPreviews.push({ course: rc, moduleTitle: r[3], summary: r[4], pdfUrl: r[5], videoUrl: r[6] });
      }
    });
  }

  return {
    ok: true,
    token: token,
    student: {
      enrolId: id, name: stuName, mobile: mob, branch: branch, course: course,
      doj: formatDdMmmYyyy_(rCore[4]), attendancePct: totAtt > 0 ? Math.round((presCnt / totAtt) * 100) : null,
      presentDays: presCnt, totalClassDays: totAtt
    },
    batches: myBatches,
    recentTopics: recentTopics,
    notes: notes,
    labs: labs,
    totalQuizPool: totalQuizPool,
    guidedTests: Object.keys(guidedTests).map(function(k) { return guidedTests[k]; }),
    quizModules: Object.keys(quizModules).sort().map(function(k) { return { label: k, count: quizModules[k] }; }),
    pastTests: pastTests,
    upsellCourses: upsellList,
    upsellPreviews: upsellPreviews
  };
}

function studentLabAction(payload) {
  var auth = verifyClassroomToken_(payload.enrolId, payload.mobile, payload.token);
  var labId = sanitizeText_(payload.labId);
  var action = sanitizeText_(payload.action).toUpperCase();
  var ops = ensureFacultyOperationalSheets_();
  var cnt = ensureClassroomContentSheets_();

  var foundLab = null;
  if (cnt.labsSh.getLastRow() >= 2) {
    var vals = cnt.labsSh.getRange(2, 1, cnt.labsSh.getLastRow() - 1, 16).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      if (sanitizeText_(vals[i][0]) === labId && normalizeApprovalStatus_(vals[i][10]) === 'APPROVED') {
        foundLab = vals[i];
        break;
      }
    }
  }
  if (!foundLab) throw new Error('Approved Lab Exercise not found.');

  var nowStr = formatDdMmmYyyy_(new Date()) + ' ' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'hh:mm a');
  var loc = locateAdmissionsStudentRow_(ops.admSS, '', 0, auth.enrolId);
  var sNm = loc ? toProperCase_(loc.sh.getRange(loc.rowNumber, 1).getDisplayValue()) : auth.enrolId;
  var sBr = loc ? sanitizeText_(loc.sh.getRange(loc.rowNumber, 6).getDisplayValue()) : '';

  if (action === 'SOLVED_SELF' || action === 'SELF_SOLVED') {
    writeRowNoRestriction_(ops.logSh, ops.logSh.getLastRow() + 1, 1, [
      nowStr, auth.enrolId, sNm, sBr, foundLab[1], 'LAB_SOLVED', labId, 1, 1, 100, sanitizeText_(payload.studentNote).slice(0, 300)
    ]);
    return { ok: true, selfSolved: true, message: 'Awesome! Self-Solved Star recorded on your profile!' };
  }

  writeRowNoRestriction_(ops.logSh, ops.logSh.getLastRow() + 1, 1, [
    nowStr, auth.enrolId, sNm, sBr, foundLab[1], 'LAB_REVEALED', labId, 0, 1, 0, 'Clicked Show Solution'
  ]);
  return { ok: true, labId: labId, solution: foundLab[6] };
}

function startStudentDynamicTest(payload) {
  var auth = verifyClassroomToken_(payload.enrolId, payload.mobile, payload.token);
  var ops = ensureFacultyOperationalSheets_();
  var cnt = ensureClassroomContentSheets_();
  var loc = locateAdmissionsStudentRow_(ops.admSS, '', 0, auth.enrolId);
  if (!loc) throw new Error('Student record not found.');
  var studentCourse = sanitizeText_(loc.sh.getRange(loc.rowNumber, 11).getDisplayValue());

  var subjectMap = {};
  if (ops.batchStuSh.getLastRow() >= 2 && ops.batchesSh.getLastRow() >= 2) {
    var bSet = {};
    ops.batchStuSh.getRange(2, 1, ops.batchStuSh.getLastRow() - 1, 8).getValues().forEach(function(r) {
      if (normBatchEnrolId_(r[1]) === auth.enrolId && sanitizeText_(r[7]) !== 'REMOVED') bSet[sanitizeText_(r[0])] = true;
    });
    ops.batchesSh.getRange(2, 1, ops.batchesSh.getLastRow() - 1, 4).getValues().forEach(function(r) {
      if (bSet[sanitizeText_(r[0])] && sanitizeText_(r[3])) subjectMap[sanitizeText_(r[3])] = true;
    });
  }

  var moduleFilter = sanitizeText_(payload.moduleFilter);
  var testTitleFilter = sanitizeText_(payload.testTitleFilter);
  var maxQ = Math.min(25, Math.max(3, parseInt(payload.count || payload.maxQuestions, 10) || 10));

  var pool = [];
  if (cnt.qbSh.getLastRow() >= 2) {
    cnt.qbSh.getRange(2, 1, cnt.qbSh.getLastRow() - 1, 19).getDisplayValues().forEach(function(r) {
      if (sanitizeText_(r[11]).toUpperCase() === 'NO') return;
      if (normalizeApprovalStatus_(r[12]) !== 'APPROVED') return;
      if (!matchContentToCourseScope_(r[1], r[13], studentCourse, subjectMap)) return;
      var mKey = sanitizeText_(r[1]) + ' — ' + (sanitizeText_(r[2]) || 'General');
      if (testTitleFilter && sanitizeText_(r[15]).toLowerCase() !== testTitleFilter.toLowerCase()) return;
      if (!testTitleFilter && moduleFilter && moduleFilter !== 'ALL' && mKey.toLowerCase() !== moduleFilter.toLowerCase()) return;
      pool.push({
        qId: r[0], course: r[1], moduleTitle: r[2], question: r[3],
        optA: r[4], optB: r[5], optC: r[6], optD: r[7], addedBy: r[10], testTitle: r[15]
      });
    });
  }

  if (!pool.length) throw new Error('No approved test questions available for this topic yet.');

  for (var i = pool.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
  }

  var chosen = pool.slice(0, maxQ).map(function(q) {
    var opts = [
      { key: 'A', text: q.optA },
      { key: 'B', text: q.optB },
      { key: 'C', text: q.optC },
      { key: 'D', text: q.optD }
    ].filter(function(o) { return Boolean(sanitizeText_(o.text)); });
    for (var s = opts.length - 1; s > 0; s--) {
      var rIdx = Math.floor(Math.random() * (s + 1));
      var tOpt = opts[s]; opts[s] = opts[rIdx]; opts[rIdx] = tOpt;
    }
    return { qId: q.qId, course: q.course, moduleTitle: q.moduleTitle, addedBy: q.addedBy, question: q.question, options: opts };
  });

  var resolvedTitle = testTitleFilter || ((moduleFilter && moduleFilter !== 'ALL') ? moduleFilter : (studentCourse + ' — Dynamic Assessment'));
  return { ok: true, testTitle: resolvedTitle, questions: chosen };
}

function submitStudentDynamicTest(payload) {
  var auth = verifyClassroomToken_(payload.enrolId, payload.mobile, payload.token);
  var answers = payload.answers || {};
  var qIds = Array.isArray(payload.questionIds) ? payload.questionIds : Object.keys(answers);
  if (!qIds.length) throw new Error('No test questions submitted.');

  var ops = ensureFacultyOperationalSheets_();
  var cnt = ensureClassroomContentSheets_();
  var qbMap = {};
  if (cnt.qbSh.getLastRow() >= 2) {
    cnt.qbSh.getRange(2, 1, cnt.qbSh.getLastRow() - 1, 19).getDisplayValues().forEach(function(r) {
      qbMap[sanitizeText_(r[0])] = {
        qId: sanitizeText_(r[0]), course: sanitizeText_(r[1]), moduleTitle: sanitizeText_(r[2]),
        question: sanitizeText_(r[3]),
        optMap: { A: sanitizeText_(r[4]), B: sanitizeText_(r[5]), C: sanitizeText_(r[6]), D: sanitizeText_(r[7]) },
        correctOpt: sanitizeText_(r[8]).toUpperCase(),
        explanation: sanitizeText_(r[9]),
        addedBy: sanitizeText_(r[10])
      };
    });
  }

  var score = 0, wrongItems = [], rightItems = [];
  for (var i = 0; i < qIds.length; i++) {
    var q = qbMap[sanitizeText_(qIds[i])];
    if (!q) continue;
    var picked = sanitizeText_(answers[q.qId]).toUpperCase();
    var isCorrect = (picked && picked === q.correctOpt);
    var detail = {
      num: i + 1,
      qId: q.qId,
      question: q.question,
      pickedKey: picked || 'SKIPPED',
      pickedText: picked ? (q.optMap[picked] || picked) : 'Not Answered',
      correctKey: q.correctOpt,
      correctText: q.optMap[q.correctOpt] || q.correctOpt,
      explanation: q.explanation || ('Correct option is ' + q.correctOpt + '.'),
      addedBy: q.addedBy,
      isCorrect: isCorrect
    };
    if (isCorrect) { score++; rightItems.push(detail); }
    else { wrongItems.push(detail); }
  }

  var total = score + wrongItems.length;
  var pct = total > 0 ? Math.round((score / total) * 100) : 0;
  var loc = locateAdmissionsStudentRow_(ops.admSS, '', 0, auth.enrolId);
  var sNm = loc ? toProperCase_(loc.sh.getRange(loc.rowNumber, 1).getDisplayValue()) : auth.enrolId;
  var sBr = loc ? sanitizeText_(loc.sh.getRange(loc.rowNumber, 6).getDisplayValue()) : '';
  var sCrs = loc ? sanitizeText_(loc.sh.getRange(loc.rowNumber, 11).getDisplayValue()) : '';
  var nowStr = formatDdMmmYyyy_(new Date()) + ' ' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'hh:mm a');

  writeRowNoRestriction_(ops.logSh, ops.logSh.getLastRow() + 1, 1, [
    nowStr, auth.enrolId, sNm, sBr, sCrs, 'TEST', sanitizeText_(payload.testTitle) || sCrs, score, total, pct,
    'Wrong: ' + wrongItems.length
  ]);

  return {
    ok: true,
    score: score,
    total: total,
    pct: pct,
    passed: pct >= 50,
    wrongItems: wrongItems,
    rightItems: rightItems,
    message: 'Scored ' + score + ' / ' + total + ' (' + pct + '%)!'
  };
}

function claimClassroomUpsellOffer(payload) {
  var auth = verifyClassroomToken_(payload.enrolId, payload.mobile, payload.token);
  var nextCourse = sanitizeText_(payload.targetCourse || payload.nextCourse || payload.course);
  if (!nextCourse) throw new Error('Select a course first.');
  var ops = ensureFacultyOperationalSheets_();
  var loc = locateAdmissionsStudentRow_(ops.admSS, '', 0, auth.enrolId);
  var sNm = loc ? toProperCase_(loc.sh.getRange(loc.rowNumber, 1).getDisplayValue()) : auth.enrolId;
  var sBr = loc ? sanitizeText_(loc.sh.getRange(loc.rowNumber, 6).getDisplayValue()) : '';
  var sEm = loc && loc.sh.getMaxColumns() >= 32 ? sanitizeEmail_(loc.sh.getRange(loc.rowNumber, 32).getDisplayValue()) : '';

  var mktgSh = openPortalSheet_('SALES').getSheetByName('Mktg Leads');
  if (mktgSh) {
    writeRowNoRestriction_(mktgSh, mktgSh.getLastRow() + 1, 1, [
      new Date(), sNm + ' [Classroom Upgrade ' + auth.enrolId + ']', auth.mobile, sBr, nextCourse, sEm
    ]);
  }
  return { ok: true, message: 'Scholarship request logged for "' + nextCourse + '" at ' + (sBr || 'your Samyak branch') + '! Your counselor will share batch timings shortly.' };
}

function setupFacultyCornerReady(optCreds) {
  if (typeof assertEditorTriggerOrTrueAdminV11_ === 'function') {
    assertEditorTriggerOrTrueAdminV11_(optCreds);
  }
  var salesSS = openPortalSheet_('SALES');
  var accSh = salesSS.getSheetByName(PORTAL_CONFIG.ACCESS_TAB);
  if (accSh) {
    if (accSh.getMaxColumns() < 8) accSh.insertColumnsAfter(accSh.getMaxColumns(), 8 - accSh.getMaxColumns());
    var h8 = sanitizeText_(accSh.getRange(1, 8).getDisplayValue());
    if (!h8) {
      accSh.getRange(1, 8).setValue('Faculty Code').setFontWeight('bold').setBackground('#0b1f44').setFontColor('#ffffff');
    }
  }
  ensureFacultyOperationalSheets_();
  ensureClassroomContentSheets_();
  ensureAbsenteeWaTemplatesSeeded_();
  var msg = 'Faculty Corner v6.2 (P/A Attendance, Maker-Checker Approvals, Guided Test Wizard & HQ Intelligence) initialized!';
  Logger.log(msg);
  return { ok: true, message: msg };
}
// === END OF FacultyCorner.gs ===