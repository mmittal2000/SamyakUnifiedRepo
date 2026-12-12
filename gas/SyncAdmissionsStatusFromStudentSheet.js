/**
 * ============================================================================
 * SyncAdmissionsStatusFromStudentSheet.gs
 * ============================================================================
 * One-click batch updater for Admissions-2026 (Samyak, Distance, English, RS-CIT):
 *   - Skips any student already marked Cancelled / Cancel in Col L or Col BF.
 *   - If the Student Enrolment ID (Col O) EXISTS in SAMYAK STUDENT SHEET -> Students (Col O):
 *       -> Marks Admissions-2026 Col L (Current Status) = "In Process"
 *       -> Updates Col BF (Journey Stage) = "Course In Process" (preserves Cert stages)
 *   - If the Student Enrolment ID is NOT in SAMYAK STUDENT SHEET -> Students:
 *       -> Marks Admissions-2026 Col L (Current Status) = "OVER"
 *       -> Updates Col BF (Journey Stage) = "Course Over" (preserves Cert stages)
 *
 * HOW TO RUN:
 *   1. Paste this into Apps Script (inside Admissions-2026 or Samyak One Portal).
 *   2. Select "syncAdmissionsStatusFromStudentSheet" and click Run.
 *   3. Review the exact per-tab counts in Execution Log.
 * ============================================================================
 */

var SYNC_CFG = {
  ADMISSIONS_SS_ID: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
  STUDENT_SS_ID: '1uq7opKw-JjoK9us7ucRD4d5N4OSJv4iHDvTjv6FY-Q0',
  ADMISSIONS_TABS: ['Samyak', 'Distance', 'English', 'RS-CIT'],
  STUDENTS_TAB: 'Students',
  STATUS_COL: 12,  // Col L = Current Status
  ENROL_COL: 15,   // Col O = Student Enrolment ID
  JOURNEY_COL: 58  // Col BF = Portal Journey Stage (updated if present)
};

function normEnrolKey_(raw) {
  return String(raw || '')
    .replace(/[\u00A0\s]+/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .toUpperCase();
}

function syncAdmissionsStatusFromStudentSheet(optEventOrCreds) {
  if (typeof assertEditorTriggerOrTrueAdminV11_ === 'function') assertEditorTriggerOrTrueAdminV11_(optEventOrCreds);
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    // 1. Load all Student Enrolment IDs currently in SAMYAK STUDENT SHEET -> Students (Col O)
    var stSs = SpreadsheetApp.openById(SYNC_CFG.STUDENT_SS_ID);
    var stSh = stSs.getSheetByName(SYNC_CFG.STUDENTS_TAB);
    if (!stSh || stSh.getLastRow() < 2) {
      throw new Error('Students worksheet not found or empty in SAMYAK STUDENT SHEET.');
    }

    var stIdsRaw = stSh.getRange(2, SYNC_CFG.ENROL_COL, stSh.getLastRow() - 1, 1).getDisplayValues();
    var activeStudentIds = {};
    var activeCount = 0;
    for (var s = 0; s < stIdsRaw.length; s++) {
      var idKey = normEnrolKey_(stIdsRaw[s][0]);
      if (idKey) {
        if (!activeStudentIds[idKey]) activeCount++;
        activeStudentIds[idKey] = true;
      }
    }
    Logger.log('Loaded ' + activeCount + ' unique Student Enrolment IDs from SAMYAK STUDENT SHEET -> Students.');

    // 2. Batch-update all 4 tabs in Admissions-2026
    var admSs = SpreadsheetApp.openById(SYNC_CFG.ADMISSIONS_SS_ID);
    var grandInProcess = 0, grandOver = 0, grandSkippedCancel = 0;

    for (var t = 0; t < SYNC_CFG.ADMISSIONS_TABS.length; t++) {
      var tabName = SYNC_CFG.ADMISSIONS_TABS[t];
      var sh = admSs.getSheetByName(tabName);
      if (!sh || sh.getLastRow() < 3) continue;

      var numRows = sh.getLastRow() - 2;
      var hasJourneyCol = (sh.getMaxColumns() >= SYNC_CFG.JOURNEY_COL);

      var nameVals   = sh.getRange(3, 1, numRows, 1).getDisplayValues();
      var statusVals = sh.getRange(3, SYNC_CFG.STATUS_COL, numRows, 1).getDisplayValues();
      var enrolVals  = sh.getRange(3, SYNC_CFG.ENROL_COL, numRows, 1).getDisplayValues();
      var journeyVals = hasJourneyCol ? sh.getRange(3, SYNC_CFG.JOURNEY_COL, numRows, 1).getDisplayValues() : null;

      var tabInProcess = 0, tabOver = 0, tabSkippedCancel = 0;
      var statusChanged = false, journeyChanged = false;

      for (var i = 0; i < numRows; i++) {
        var nm = String(nameVals[i][0] || '').trim();
        var eid = normEnrolKey_(enrolVals[i][0]);
        if (!nm && !eid) continue;

        var curStatusL = String(statusVals[i][0] || '').trim();
        var curStatusLow = curStatusL.toLowerCase();
        var curJourney = hasJourneyCol ? String(journeyVals[i][0] || '').trim() : '';
        var curJourneyLow = curJourney.toLowerCase();

        // Preserve any row already marked Cancelled / Cancel
        if (curStatusLow.indexOf('cancel') !== -1 || curJourneyLow.indexOf('cancel') !== -1) {
          tabSkippedCancel++;
          continue;
        }

        var inStudentSheet = Boolean(eid && activeStudentIds[eid]);
        var newStatus = inStudentSheet ? 'In Process' : 'OVER';
        if (curStatusL !== newStatus) {
          statusVals[i][0] = newStatus;
          statusChanged = true;
        }

        if (inStudentSheet) tabInProcess++;
        else tabOver++;

        // Keep Portal Journey Stage (Col BF) aligned without overwriting Cert Applied / Cert Ready
        if (hasJourneyCol && curJourneyLow !== 'certificate applied' && curJourneyLow !== 'certificate ready') {
          var newJourney = inStudentSheet ? 'Course In Process' : 'Course Over';
          if (curJourney !== newJourney) {
            journeyVals[i][0] = newJourney;
            journeyChanged = true;
          }
        }
      }

      if (statusChanged) {
        sh.getRange(3, SYNC_CFG.STATUS_COL, numRows, 1).setValues(statusVals);
      }
      if (hasJourneyCol && journeyChanged) {
        sh.getRange(3, SYNC_CFG.JOURNEY_COL, numRows, 1).setValues(journeyVals);
      }

      grandInProcess += tabInProcess;
      grandOver += tabOver;
      grandSkippedCancel += tabSkippedCancel;
      Logger.log(tabName + ': In Process=' + tabInProcess + ' | OVER=' + tabOver + ' | Skipped Cancelled=' + tabSkippedCancel);
    }

    SpreadsheetApp.flush();
    Logger.log('COMPLETE: In Process=' + grandInProcess + ' | OVER=' + grandOver + ' | Skipped Cancelled=' + grandSkippedCancel);
  } finally {
    lock.releaseLock();
  }
}