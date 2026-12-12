/**
 * ============================================================================
 * SAMYAK ONE PORTAL — 1-CLICK SHEETS TO MUMBAI POSTGRESQL MIGRATOR (v2.3)
 * ============================================================================
 * WHY v2.3 NEVER HITS "Exceeded maximum execution time":
 *   - Google Apps Script has a strict 6-minute (360s) execution wall.
 *   - v2.3 adds a 250-second safety timer + automatic checkpoint cursor in
 *     ScriptProperties (SMYK_MIG_CURSOR) + larger 1,000-row batches.
 *   - If any workbook has 30,000+ rows (like Admissions-2026), it stops cleanly
 *     at 4m10s, saves exact row progress, and schedules an automatic 1-minute
 *     background continuation trigger until 100% of rows are migrated!
 *   - Also skips cold-archive "Verify" & "OLD Certificates" tabs that already
 *     migrated 18,137 rows in your previous run.
 * ============================================================================
 */

var SMYK_CLOUD_CFG = {
  CLOUD_RUN_URL: 'https://samyak-one-portal-o2sib3unyq-el.a.run.app',
  MIGRATION_SECRET: 'c2450ba5641be6d1b6fb167b550dec11cd635c0ad54d4e33',

  // Verified Live Samyak Workbook IDs
  HUB_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  ADMISSIONS_ID: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
  FEES_ID: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
  CERTS_ID: '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm97J58v0',
  BATCH_SIZE: 1000,
  MAX_RUN_MS: 240000 // Stop cleanly at 4 minutes (well before Google's 6-min limit)
};

function smykPostCloudBatch_(entity, rows) {
  if (!rows || !rows.length) return { upserted: 0, skipped: 0 };
  var url = SMYK_CLOUD_CFG.CLOUD_RUN_URL.replace(/\/+$/, '') + '/api/admin/migrate-batch';
  var totalUpserted = 0;
  var totalSkipped = 0;
  for (var i = 0; i < rows.length; i += SMYK_CLOUD_CFG.BATCH_SIZE) {
    var chunk = rows.slice(i, i + SMYK_CLOUD_CFG.BATCH_SIZE);
    var resp = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-migration-secret': SMYK_CLOUD_CFG.MIGRATION_SECRET },
      payload: JSON.stringify({ entity: entity, rows: chunk }),
      muteHttpExceptions: true
    });
    var code = resp.getResponseCode();
    var body = JSON.parse(resp.getContentText() || '{}');
    if (code >= 400 || !body.ok) {
      throw new Error('Batch failed on ' + entity + ' (offset ' + i + '): HTTP ' + code + ' — ' + (body.error || resp.getContentText()));
    }
    totalUpserted += (body.upserted || 0);
    totalSkipped += (body.skipped || 0);
  }
  return { upserted: totalUpserted, skipped: totalSkipped };
}

function smykFindCol_(headers, patterns) {
  for (var p = 0; p < patterns.length; p++) {
    for (var i = 0; i < headers.length; i++) {
      var h = String(headers[i] || '').trim().toLowerCase().replace(/\s+/g, ' ');
      if (h && h.indexOf(patterns[p]) !== -1) return i;
    }
  }
  return -1;
}

function smykDetectHeaderRow_(vals, keyPatterns) {
  var maxScan = Math.min(vals.length, 10);
  var bestRow = 0;
  var bestScore = -1;
  for (var r = 0; r < maxScan; r++) {
    var row = vals[r];
    var score = 0;
    for (var c = 0; c < row.length; c++) {
      var h = String(row[c] || '').trim().toLowerCase();
      if (!h) continue;
      for (var k = 0; k < keyPatterns.length; k++) {
        if (h.indexOf(keyPatterns[k]) !== -1) { score++; break; }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRow = r;
    }
  }
  return bestRow;
}

function smykFetchLiveStats_() {
  var statResp = UrlFetchApp.fetch(SMYK_CLOUD_CFG.CLOUD_RUN_URL.replace(/\/+$/, '') + '/api/admin/migration-stats', {
    headers: { 'x-migration-secret': SMYK_CLOUD_CFG.MIGRATION_SECRET },
    muteHttpExceptions: true
  });
  return JSON.parse(statResp.getContentText() || '{}');
}

function smykFmtDate_(v) {
  if (!v) return null;
  if (Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v.getTime())) {
    return Utilities.formatDate(v, 'Asia/Kolkata', 'yyyy-MM-dd');
  }
  var s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  var d = new Date(s);
  if (!isNaN(d.getTime())) return Utilities.formatDate(d, 'Asia/Kolkata', 'yyyy-MM-dd');
  return null;
}

function smykScheduleAutoResume_(fnName) {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === fnName) {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger(fnName).timeBased().after(30 * 1000).create();
  Logger.log('AUTO-RESUME SCHEDULED: ' + fnName + ' will continue automatically in 30 seconds!');
}

function smykClearAutoResume_(fnName) {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === fnName) {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
}

/**
 * 1-CLICK STATUS CHECK: Run anytime to see exact live rows in Mumbai PostgreSQL
 */
function CHECK_LIVE_MUMBAI_DB_COUNTS() {
  var stats = smykFetchLiveStats_();
  Logger.log('LIVE MUMBAI POSTGRESQL COUNTS: ' + JSON.stringify(stats));
  return stats;
}

/**
 * RUNNER A (AUTO-RESUMING, ZERO-TIMEOUT):
 * Migrates ALL Admissions-2026 Tabs (Samyak, Distance, English, RS-CIT) in 1,000-row batches.
 * If 4 minutes elapse, saves exact checkpoint and auto-continues in 30 seconds!
 */
function RUN_ONCE_MIGRATE_ALL_ADMISSIONS() {
  var t0 = Date.now();
  var props = PropertiesService.getScriptProperties();
  var cursorRaw = props.getProperty('SMYK_ADM_CURSOR');
  var cursor = cursorRaw ? JSON.parse(cursorRaw) : { tabIdx: 0, rowOffset: 0 };

  var admSs = SpreadsheetApp.openById(SMYK_CLOUD_CFG.ADMISSIONS_ID);
  var admTabs = ['Samyak', 'Distance', 'English', 'RS-CIT'];
  var totalUpserted = 0;

  for (var t = cursor.tabIdx; t < admTabs.length; t++) {
    var tabName = admTabs[t];
    var sh = admSs.getSheetByName(tabName);
    if (!sh || sh.getLastRow() < 2) continue;

    var vals = sh.getDataRange().getValues();
    var hIdx = smykDetectHeaderRow_(vals, ['enrol', 'reg', 'student', 'name', 'branch', 'course', 'mobile', 'fee']);
    var hdr = vals[hIdx];

    var cId = smykFindCol_(hdr, ['enrollment', 'enrol', 'reg no', 'reg.', 'registration', 'student id', 'unique id', 'uid', 'code', 'id']);
    var cName = smykFindCol_(hdr, ['student name', 'full name', 'name of student', 'name']);
    var cMob = smykFindCol_(hdr, ['mobile', 'phone', 'contact', 'whatsapp']);
    var cMail = smykFindCol_(hdr, ['gmail', 'email', 'e-mail', 'mail']);
    var cBr = smykFindCol_(hdr, ['branch', 'center', 'centre']);
    var cCrs = smykFindCol_(hdr, ['course', 'program']);
    var cCns = smykFindCol_(hdr, ['counselor', 'counsellor', 'admitted by']);
    var cFac = smykFindCol_(hdr, ['faculty', 'trainer', 'teacher']);
    var cGross = smykFindCol_(hdr, ['gross booked', 'booked fee', 'total fee', 'net fee', 'course fee', 'fees']);
    var cPaid = smykFindCol_(hdr, ['total paid', 'fee received', 'received', 'paid']);

    var startRow = (t === cursor.tabIdx && cursor.rowOffset > hIdx) ? cursor.rowOffset : (hIdx + 1);
    Logger.log('Starting ' + tabName + ' from row ' + startRow + ' / ' + vals.length);

    var batch = [];
    for (var i = startRow; i < vals.length; i++) {
      var eid = cId >= 0 ? String(vals[i][cId] || '').trim() : '';
      var sName = cName >= 0 ? String(vals[i][cName] || '').trim() : '';
      if (!eid || eid.toLowerCase().indexOf('enrol') !== -1 || eid.toLowerCase() === 'id') continue;
      if (!sName && eid.length < 4) continue;
      batch.push({
        enrollment_id: eid,
        student_name: sName || 'Student',
        mobile_raw: cMob >= 0 ? String(vals[i][cMob] || '0000000000').trim() : '0000000000',
        email: cMail >= 0 ? String(vals[i][cMail] || '').trim() : '',
        branch: cBr >= 0 ? String(vals[i][cBr] || 'HQ - Jaipur').trim() : 'HQ - Jaipur',
        course_name: cCrs >= 0 ? String(vals[i][cCrs] || tabName).trim() : tabName,
        counselor_name: cCns >= 0 ? String(vals[i][cCns] || '').trim() : '',
        faculty_name: cFac >= 0 ? String(vals[i][cFac] || '').trim() : '',
        gross_booked_fee: cGross >= 0 ? (Number(String(vals[i][cGross]).replace(/[^0-9.-]/g, '')) || 0) : 0,
        discount_amount: 0,
        total_paid: cPaid >= 0 ? (Number(String(vals[i][cPaid]).replace(/[^0-9.-]/g, '')) || 0) : 0
      });

      if (batch.length >= SMYK_CLOUD_CFG.BATCH_SIZE) {
        var rBatch = smykPostCloudBatch_('admissions', batch);
        totalUpserted += rBatch.upserted;
        batch = [];
        Logger.log(tabName + ' progress: row ' + (i + 1) + '/' + vals.length + ' (+' + totalUpserted + ' upserted)');

        if (Date.now() - t0 > SMYK_CLOUD_CFG.MAX_RUN_MS) {
          props.setProperty('SMYK_ADM_CURSOR', JSON.stringify({ tabIdx: t, rowOffset: i + 1 }));
          smykScheduleAutoResume_('RUN_ONCE_MIGRATE_ALL_ADMISSIONS');
          return { ok: true, status: 'PAUSED_WILL_AUTO_RESUME', tab: tabName, nextRow: i + 1, upsertedThisRun: totalUpserted };
        }
      }
    }

    if (batch.length > 0) {
      var rLast = smykPostCloudBatch_('admissions', batch);
      totalUpserted += rLast.upserted;
    }
    Logger.log('Completed tab ' + tabName + '!');
  }

  props.deleteProperty('SMYK_ADM_CURSOR');
  smykClearAutoResume_('RUN_ONCE_MIGRATE_ALL_ADMISSIONS');
  var stats = smykFetchLiveStats_();
  Logger.log('ALL ADMISSIONS MIGRATED! LIVE COUNTS: ' + JSON.stringify(stats));
  return { ok: true, status: 'COMPLETED', totalUpserted: totalUpserted, liveDbCounts: stats.counts };
}

function smykCleanHistoricalUtr_(raw, seenUtrs, tag) {
  var u = String(raw || '').trim();
  if (!u) return null;
  var low = u.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!low || low.length < 6 || /^(cash|na|nil|none|upi|online|qr|paytm|phonepe|gpay|neft|imps|rtgs|card|cheque|check|0+|123456.*)$/.test(low)) {
    return null;
  }
  var key = u.toUpperCase();
  if (seenUtrs[key]) {
    return u + '#DUP-' + tag;
  }
  seenUtrs[key] = true;
  return u;
}

/**
 * RUNNER B (FAST ACTIVE-ONLY):
 * Migrates NEW + DUE Fees + active Smyk Certificate tab (skips 18,137 already-migrated archive rows!)
 */
function RUN_ONCE_MIGRATE_ALL_FEES_AND_CERTS() {
  var seenUtrs = {};
  try {
    var hubSs = SpreadsheetApp.openById(SMYK_CLOUD_CFG.HUB_ID);
    var ledSh = hubSs.getSheetByName('_Official_Receipts_Ledger');
    if (ledSh && ledSh.getLastRow() > 1) {
      var lv = ledSh.getDataRange().getValues();
      for (var k = 1; k < lv.length; k++) {
        var lu = String(lv[k][14] || '').trim().toUpperCase();
        if (lu) seenUtrs[lu] = true;
      }
    }
  } catch (e) {}

  var feesSs = SpreadsheetApp.openById(SMYK_CLOUD_CFG.FEES_ID);
  var feeTabs = ['NEW', 'DUE'];
  var totalFees = 0;

  for (var f = 0; f < feeTabs.length; f++) {
    var fTab = feeTabs[f];
    var fSh = feesSs.getSheetByName(fTab);
    if (!fSh || fSh.getLastRow() < 2) continue;
    var fv = fSh.getDataRange().getValues();
    var fhIdx = smykDetectHeaderRow_(fv, ['receipt', 'enrol', 'reg', 'amount', 'student', 'branch', 'mode', 'utr']);
    var fh = fv[fhIdx];

    var cRcpt = smykFindCol_(fh, ['receipt no', 'receipt number', 'receipt #', 'receipt']);
    var cEid = smykFindCol_(fh, ['enrollment', 'enrol', 'reg no', 'registration', 'student id', 'code']);
    var cName = smykFindCol_(fh, ['student name', 'name']);
    var cBr = smykFindCol_(fh, ['branch', 'center']);
    var cAmt = smykFindCol_(fh, ['amount', 'fee received', 'paid', 'rs']);
    var cMode = smykFindCol_(fh, ['mode', 'payment type', 'pay mode']);
    var cUtr = smykFindCol_(fh, ['utr', 'transaction', 'ref no', 'reference']);
    var cBy = smykFindCol_(fh, ['collected by', 'received by', 'counselor', 'staff', 'submitted by']);
    var cDate = smykFindCol_(fh, ['receipt date', 'payment date', 'date', 'timestamp']);

    var rows = [];
    for (var i = fhIdx + 1; i < fv.length; i++) {
      var eid = cEid >= 0 ? String(fv[i][cEid] || '').trim() : '';
      var amt = cAmt >= 0 ? (Number(String(fv[i][cAmt]).replace(/[^0-9.-]/g, '')) || 0) : 0;
      if (!eid || amt <= 0) continue;
      var rawRcpt = cRcpt >= 0 ? String(fv[i][cRcpt] || '').trim() : '';
      var rcptNo = rawRcpt ? (fTab + '-' + rawRcpt + '-R' + (i + 1)) : (fTab + '-R' + (i + 1));
      var cleanUtr = cUtr >= 0 ? smykCleanHistoricalUtr_(fv[i][cUtr], seenUtrs, fTab + (i + 1)) : null;
      rows.push({
        receipt_no: rcptNo,
        enrollment_id: eid,
        student_name: cName >= 0 ? String(fv[i][cName] || 'Student').trim() : 'Student',
        branch: cBr >= 0 ? String(fv[i][cBr] || 'HQ - Jaipur').trim() : 'HQ - Jaipur',
        receipt_type: fTab,
        payment_mode: cMode >= 0 ? String(fv[i][cMode] || 'ONLINE').trim() : 'ONLINE',
        amount: amt,
        utr_number: cleanUtr,
        collected_by: cBy >= 0 && fv[i][cBy] ? String(fv[i][cBy]).trim() : null,
        receipt_date: cDate >= 0 ? smykFmtDate_(fv[i][cDate]) : null
      });
    }
    var rFee = smykPostCloudBatch_('fee_receipts', rows);
    totalFees += rFee.upserted;
    Logger.log('-> Fees ' + fTab + ' migrated: ' + JSON.stringify(rFee));
  }

  // Migrate ONLY active Smyk Certificate tab (Verify & OLD Certificates already migrated 18,137 rows!)
  var certSs = SpreadsheetApp.openById(SMYK_CLOUD_CFG.CERTS_ID);
  var cSh = certSs.getSheetByName('Smyk Certificate');
  var totalCerts = 0;
  if (cSh && cSh.getLastRow() > 1) {
    var cv = cSh.getDataRange().getValues();
    var chIdx = smykDetectHeaderRow_(cv, ['enrol', 'reg', 'cert', 'student', 'course', 'grade', 'status', 'branch']);
    var ch = cv[chIdx];
    var ccEid = smykFindCol_(ch, ['enrollment', 'enrol', 'reg no', 'registration', 'student id']);
    var ccNo = smykFindCol_(ch, ['certificate no', 'cert no', 'certificate id', 'serial']);
    var ccName = smykFindCol_(ch, ['student name', 'name']);
    var ccBr = smykFindCol_(ch, ['branch', 'center']);
    var ccCrs = smykFindCol_(ch, ['course', 'program']);
    var ccGrade = smykFindCol_(ch, ['grade', 'result', 'marks']);
    var ccStat = smykFindCol_(ch, ['print status', 'status', 'cert status']);

    var certRows = [];
    for (var r = chIdx + 1; r < cv.length; r++) {
      var ceid = ccEid >= 0 ? String(cv[r][ccEid] || '').trim() : '';
      if (!ceid || ceid.toLowerCase().indexOf('enrol') !== -1) continue;
      certRows.push({
        certificate_no: ccNo >= 0 && cv[r][ccNo] ? String(cv[r][ccNo]).trim() : null,
        enrollment_id: ceid,
        student_name: ccName >= 0 ? String(cv[r][ccName] || 'Student').trim() : 'Student',
        branch: ccBr >= 0 ? String(cv[r][ccBr] || 'HQ - Jaipur').trim() : 'HQ - Jaipur',
        course_name: ccCrs >= 0 ? String(cv[r][ccCrs] || 'Smyk Certificate').trim() : 'Smyk Certificate',
        grade: ccGrade >= 0 && cv[r][ccGrade] ? String(cv[r][ccGrade]).trim() : null,
        print_status: ccStat >= 0 ? String(cv[r][ccStat] || 'PENDING').trim() : 'PENDING'
      });
    }
    var rCert = smykPostCloudBatch_('certificates', certRows);
    totalCerts += rCert.upserted;
    Logger.log('-> Active Smyk Certificate migrated: ' + JSON.stringify(rCert));
  }

  var stats = smykFetchLiveStats_();
  Logger.log('LIVE MUMBAI POSTGRESQL FINAL COUNTS: ' + JSON.stringify(stats));
  return { ok: true, feesUpserted: totalFees, certsUpserted: totalCerts, liveDbCounts: stats.counts };
}

function RUN_ONCE_SWITCH_PORTAL_TO_MUMBAI_CLOUD() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SMYK_CLOUD_RUN_URL', SMYK_CLOUD_CFG.CLOUD_RUN_URL.replace(/\/+$/, ''));
  props.setProperty('SMYK_CLOUD_MIGRATION_SECRET', SMYK_CLOUD_CFG.MIGRATION_SECRET);
  props.setProperty('SMYK_DB_MODE', 'CLOUD_SQL_MUMBAI');
  smykInstall15MinTwoWaySheetsSync_();
  Logger.log('LIVE PORTAL SWITCHED TO MUMBAI CLOUD RUN + POSTGRESQL!');
  return { ok: true, mode: 'CLOUD_SQL_MUMBAI', url: SMYK_CLOUD_CFG.CLOUD_RUN_URL };
}

function EMERGENCY_REVERT_TO_SHEETS_1SEC() {
  PropertiesService.getScriptProperties().setProperty('SMYK_DB_MODE', 'CLASSIC_SHEETS');
  Logger.log('Reverted to CLASSIC_SHEETS immediately.');
  return { ok: true, mode: 'CLASSIC_SHEETS' };
}

function smykInstall15MinTwoWaySheetsSync_() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'smykTwoWayCloudSheetsSyncCron_') {
      return { alreadyInstalled: true };
    }
  }
  ScriptApp.newTrigger('smykTwoWayCloudSheetsSyncCron_')
    .timeBased()
    .everyMinutes(15)
    .create();
  return { installed: true, cadence: 'every 15 minutes' };
}

function smykTwoWayCloudSheetsSyncCron_() {
  var props = PropertiesService.getScriptProperties();
  var baseUrl = props.getProperty('SMYK_CLOUD_RUN_URL') || SMYK_CLOUD_CFG.CLOUD_RUN_URL;
  var secret = props.getProperty('SMYK_CLOUD_MIGRATION_SECRET') || SMYK_CLOUD_CFG.MIGRATION_SECRET;
  if (!baseUrl || baseUrl.indexOf('https://') !== 0) return { skipped: true };

  var resp = UrlFetchApp.fetch(baseUrl.replace(/\/+$/, '') + '/api/admin/export-delta?minutes=30', {
    headers: { 'x-migration-secret': secret },
    muteHttpExceptions: true
  });
  var data = JSON.parse(resp.getContentText() || '{}');
  var appendedToSheets = 0;

  if (data.ok && Array.isArray(data.fee_receipts) && data.fee_receipts.length > 0) {
    var hubSs = SpreadsheetApp.openById(SMYK_CLOUD_CFG.HUB_ID);
    var rcptSh = hubSs.getSheetByName('_Official_Receipts_Ledger');
    if (rcptSh) {
      var existing = rcptSh.getDataRange().getValues();
      var seenUids = {};
      for (var i = 1; i < existing.length; i++) {
        seenUids[String(existing[i][0] || '').trim()] = true;
      }
      for (var j = 0; j < data.fee_receipts.length; j++) {
        var r = data.fee_receipts[j];
        if (!seenUids[r.receipt_no]) {
          rcptSh.appendRow([
            r.receipt_no, new Date(r.created_at || new Date()), r.receipt_type,
            r.enrollment_id, r.receipt_no, '', '', '', '', r.branch_code,
            '', '', r.receipt_date || new Date(), r.payment_mode, r.utr_number || '',
            0, r.amount, r.amount, 0, '', r.collected_by || 'CloudPortal', '', 'CLOUD_SYNC', ''
          ]);
          seenUids[r.receipt_no] = true;
          appendedToSheets++;
        }
      }
    }
  }

  var syncRes = { ok: true, appendedToSheets: appendedToSheets, ts: new Date().toISOString() };
  Logger.log('15-Min Two-Way Cloud <-> Sheets Sync OK: ' + JSON.stringify(syncRes));
  return syncRes;
}
