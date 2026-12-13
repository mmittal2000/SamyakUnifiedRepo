// ============================================================================
// GAS v33.5 — 24x7 REAL-TIME CANONICAL SYNC (PORTAL <-> POSTGRES <-> SHEETS)
// Supports immediate write-through, 4-min incremental delta & onEdit/onFormSubmit webhooks
// Zero backticks; pushed automatically by clasp alongside SamyakUnifiedMasterService
// ============================================================================
var SAMYAK_GAS_VERSION_V335 = 'v33.5';
var SAMYAK_V335_PORTAL_WEBHOOK_URL = 'https://portal.samyakinfotech.com/api/v1218/sync/sheet-webhook';
var SAMYAK_V335_CERTS_SS_ID = '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm97J58v0';

function upsertCanonicalFromPortalV335(bridgeKey, req) {
  if (String(bridgeKey || '') !== 'SMYK_RECON_BRIDGE_2026_V282') {
    return { ok: false, error: 'Unauthorized bridgeKey' };
  }
  var data = req || {};
  var domain = String(data.domain || '').toUpperCase();
  var p = data.payload || {};
  if (domain === 'CERTIFICATE') {
    var ss = SpreadsheetApp.openById(SAMYAK_V335_CERTS_SS_ID);
    var sh = ss.getSheetByName('Smyk Certificate');
    if (!sh) return { ok: false, error: 'Smyk Certificate tab missing' };
    var eid = String(p.enrollmentId || p.enrolmentId || p.studentId || '').trim().toUpperCase();
    var lr = sh.getLastRow();
    var foundRow = -1;
    if (eid && lr >= 2) {
      var idVals = sh.getRange(2, 4, lr - 1, 1).getDisplayValues();
      for (var i = idVals.length - 1; i >= 0; i--) {
        if (String(idVals[i][0] || '').trim().toUpperCase() === eid) {
          foundRow = i + 2;
          break;
        }
      }
    }
    if (foundRow > 0) {
      if (p.whatToDo) sh.getRange(foundRow, 26).setValue(String(p.whatToDo));
      if (p.checkVal) sh.getRange(foundRow, 28).setValue(String(p.checkVal));
      if (p.discrepancy !== undefined) sh.getRange(foundRow, 29).setValue(String(p.discrepancy || ''));
      if (p.fileName) sh.getRange(foundRow, 3).setValue(String(p.fileName));
      SpreadsheetApp.flush();
      return { ok: true, gasVersion: SAMYAK_GAS_VERSION_V335, action: 'UPDATED', rowNumber: foundRow, enrollmentId: eid };
    }
    var newRow = new Array(31);
    for (var k = 0; k < 31; k++) newRow[k] = '';
    newRow[1] = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy');
    newRow[2] = String(p.fileName || '');
    newRow[3] = eid;
    newRow[4] = String(p.certCourse || p.course || '');
    newRow[5] = String(p.fullName || p.studentName || '');
    newRow[6] = String(p.startDate || '');
    newRow[7] = String(p.endDate || '');
    newRow[9] = String(p.rawCourse || p.certCourse || p.course || '');
    newRow[10] = String(p.email || p.studentEmail || '');
    newRow[11] = String(p.mobile || '');
    newRow[14] = String(p.faculty || '');
    newRow[17] = String(p.branch || '');
    newRow[24] = String(p.approvedBy || 'Portal Sync');
    newRow[25] = String(p.whatToDo || 'PendingBranchApproval');
    newRow[27] = String(p.checkVal || '');
    newRow[30] = String(p.status || 'Submitted (PORTAL_V1218)');
    sh.appendRow(newRow);
    SpreadsheetApp.flush();
    return { ok: true, gasVersion: SAMYAK_GAS_VERSION_V335, action: 'APPENDED', rowNumber: sh.getLastRow(), enrollmentId: eid };
  }
  return { ok: true, gasVersion: SAMYAK_GAS_VERSION_V335, domain: domain, status: 'ACKNOWLEDGED' };
}

function getLiveCanonicalSyncDeltaV335(bridgeKey, opts) {
  if (String(bridgeKey || '') !== 'SMYK_RECON_BRIDGE_2026_V282') {
    return { ok: false, error: 'Unauthorized bridgeKey' };
  }
  var ss = SpreadsheetApp.openById(SAMYAK_V335_CERTS_SS_ID);
  var sh = ss.getSheetByName('Smyk Certificate');
  var certs = [];
  if (sh && sh.getLastRow() >= 2) {
    var lr = sh.getLastRow();
    var startRow = Math.max(2, lr - 149);
    var vals = sh.getRange(startRow, 1, lr - startRow + 1, 31).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      var rn = startRow + i;
      var eid = String(r[3] || '').trim();
      var nm = String(r[5] || '').trim();
      if (!eid && !nm) continue;
      certs.push({
        certUid: 'SMYK_' + rn + '_' + (eid || String(r[2] || '').trim()),
        sheetKey: 'SMYK',
        rowNumber: rn,
        timestamp: String(r[1] || '').trim(),
        fileName: String(r[2] || '').trim(),
        enrollmentId: eid,
        certCourse: String(r[4] || '').trim(),
        fullName: nm,
        startDate: String(r[6] || '').trim(),
        endDate: String(r[7] || '').trim(),
        rawCourse: String(r[9] || '').trim(),
        email: String(r[10] || '').trim(),
        mobile: String(r[11] || '').trim(),
        faculty: String(r[14] || '').trim(),
        branch: String(r[17] || '').trim(),
        verifiedBy: String(r[24] || '').trim(),
        whatToDo: String(r[25] || '').trim(),
        checkVal: String(r[27] || '').trim(),
        discrepancy: String(r[28] || '').trim(),
        status: String(r[30] || '').trim()
      });
    }
  }
  return { ok: true, gasVersion: SAMYAK_GAS_VERSION_V335, certificates: certs, fees: [], leads: [] };
}

function pushSheetRowWebhookToPortalV335_(domain, rowObj) {
  try {
    UrlFetchApp.fetch(SAMYAK_V335_PORTAL_WEBHOOK_URL, {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      headers: { 'X-Samyak-Sync-Key': 'SMYK_RECON_BRIDGE_2026_V282' },
      payload: JSON.stringify({ domain: domain, rows: [rowObj] })
    });
  } catch (_eWh335) {}
}

function onEditCanonicalWebhookV335(e) {
  if (!e || !e.range) return;
  var sh = e.range.getSheet();
  var name = sh ? sh.getName() : '';
  var rn = e.range.getRow();
  if (name === 'Smyk Certificate' && rn >= 2) {
    var r = sh.getRange(rn, 1, 1, 31).getDisplayValues()[0];
    var eid = String(r[3] || '').trim();
    var nm = String(r[5] || '').trim();
    if (!eid && !nm) return;
    pushSheetRowWebhookToPortalV335_('CERTIFICATE', {
      certUid: 'SMYK_' + rn + '_' + (eid || String(r[2] || '').trim()),
      sheetKey: 'SMYK',
      rowNumber: rn,
      timestamp: String(r[1] || '').trim(),
      fileName: String(r[2] || '').trim(),
      enrollmentId: eid,
      certCourse: String(r[4] || '').trim(),
      fullName: nm,
      startDate: String(r[6] || '').trim(),
      endDate: String(r[7] || '').trim(),
      rawCourse: String(r[9] || '').trim(),
      email: String(r[10] || '').trim(),
      mobile: String(r[11] || '').trim(),
      faculty: String(r[14] || '').trim(),
      branch: String(r[17] || '').trim(),
      verifiedBy: String(r[24] || '').trim(),
      whatToDo: String(r[25] || '').trim(),
      checkVal: String(r[27] || '').trim(),
      discrepancy: String(r[28] || '').trim(),
      status: String(r[30] || '').trim()
    });
  }
}

function onFormSubmitCanonicalWebhookV335(e) {
  onEditCanonicalWebhookV335(e);
}
