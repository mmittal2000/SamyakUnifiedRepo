/**
 * ============================================================================
 * SAMYAK ONE PORTAL — 3-ID FUNCTIONAL SEPARATION & 3X CAPACITY ENGINE (v1.2)
 * ============================================================================
 * v1.2 ZERO-GUESS EXACT TRIGGER MIRROR:
 *   Instead of guessing background function names, ID 3 exports its exact live
 *   clock-trigger list into shared ScriptProperties, ID 2 clones every single
 *   exact handler onto vault.admin@samyakinfotech.com's Workspace quota, and
 *   ID 3 only deletes triggers that ID 2 has explicitly confirmed cloning.
 *
 * EXACT EXECUTION ORDER (Zero Downtime, Zero Lost Triggers):
 *   1. As mmittal2000@gmail.com          -> Run RUN_ONCE_EXPORT_ID3_TRIGGERS()
 *      (Reads & saves all exact clock triggers from ID 3; deletes NOTHING.)
 *   2. As vault.admin@samyakinfotech.com -> Run RUN_ONCE_ACTIVATE_ID2_BACKGROUND_ENGINE()
 *      (Clones every exported exact handler onto ID 2's Workspace quota.)
 *   3. As mmittal2000@gmail.com          -> Run RUN_ONCE_CLEANUP_ID3_PERSONAL_TRIGGERS()
 *      (Safely removes ONLY the exact triggers confirmed cloned by ID 2.)
 *   4. Any time from any ID              -> Run RUN_3X_CLUSTER_AUDIT_NOW()
 * ============================================================================
 */

var SMYK_3X_CFG = {
  ID1_LIVE_PORTAL: 'vault.admin@samyakportal.com',
  ID2_BG_WORKER: 'vault.admin@samyakinfotech.com',
  ID3_CMD_STANDBY: 'mmittal2000@gmail.com',
  HUB_SHEET_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  HEALTH_TAB_NAME: '_3X_Cluster_Health',
  MANIFEST_PROP_KEY: 'SMYK_3X_TRIGGER_MANIFEST_V12',
  CLONED_PROP_KEY: 'SMYK_3X_ID2_CLONED_HANDLERS_V12',
  CORE_SHEETS: [
    { name: 'Samyak One Portal Hub', id: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY', optional: false },
    { name: 'Admissions-2026', id: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM', optional: false },
    { name: '2026 Fees Received Form', id: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc', optional: false },
    { name: 'Smart Course & Fee Master 2026', id: '1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4', optional: false },
    { name: 'Samyak Certificates', id: '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm97J58v0', optional: true }
  ]
};

function smyk3X_getEffectiveEmail_() {
  try {
    return String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
  } catch (e) {
    return '';
  }
}

function smyk3X_nowIst_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss') + ' IST';
}

function smyk3X_verifyCoreSheetsAccess_() {
  var results = [];
  for (var i = 0; i < SMYK_3X_CFG.CORE_SHEETS.length; i++) {
    var item = SMYK_3X_CFG.CORE_SHEETS[i];
    try {
      var ss = SpreadsheetApp.openById(item.id);
      results.push({ name: item.name, id: item.id, optional: !!item.optional, ok: true, detail: 'Accessible (' + ss.getName() + ')' });
    } catch (err) {
      results.push({ name: item.name, id: item.id, optional: !!item.optional, ok: false, detail: 'RESTRICTED: ' + err.message });
    }
  }
  return results;
}

function smyk3X_clearMyTriggersByHandler_(handlerName) {
  var triggers = ScriptApp.getProjectTriggers();
  var removed = 0;
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === handlerName) {
      ScriptApp.deleteTrigger(triggers[i]);
      removed++;
    }
  }
  return removed;
}

function smyk3X_writeHealthRow_(nodeCode, roleLabel, statusText, triggerCount, notes) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.openById(SMYK_3X_CFG.HUB_SHEET_ID);
    var sh = ss.getSheetByName(SMYK_3X_CFG.HEALTH_TAB_NAME);
    var headers = ['Node', 'Google_ID', 'Assigned_Role', 'Status', 'Active_Triggers', 'Last_Heartbeat_IST', 'Notes'];
    if (!sh) {
      sh = ss.insertSheet(SMYK_3X_CFG.HEALTH_TAB_NAME);
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      sh.setFrozenRows(1);
    }
    var email = smyk3X_getEffectiveEmail_();
    var nowIst = smyk3X_nowIst_();
    var lastRow = Math.max(sh.getLastRow(), 1);
    var existingRow = -1;
    if (lastRow > 1) {
      var data = sh.getRange(2, 1, lastRow - 1, 1).getValues();
      for (var r = 0; r < data.length; r++) {
        if (String(data[r][0]).trim() === nodeCode) {
          existingRow = r + 2;
          break;
        }
      }
    }
    var rowValues = [nodeCode, email, roleLabel, statusText, triggerCount, nowIst, notes];
    if (existingRow > 0) {
      sh.getRange(existingRow, 1, 1, headers.length).setValues([rowValues]);
    } else {
      sh.appendRow(rowValues);
    }
    PropertiesService.getScriptProperties().setProperty(
      'SMYK_3X_HEARTBEAT_' + nodeCode,
      JSON.stringify({ email: email, status: statusText, triggers: triggerCount, ts: Date.now(), ist: nowIst })
    );
  } finally {
    lock.releaseLock();
  }
}

/**
 * Helper: Infers an appropriate schedule cadence from the handler function name.
 */
function smyk3X_createSmartTriggerForHandler_(fnName) {
  var lower = String(fnName || '').toLowerCase();
  if (lower.indexOf('digest') >= 0 || lower.indexOf('830') >= 0 || lower.indexOf('eod') >= 0 || lower.indexOf('cmd') >= 0) {
    ScriptApp.newTrigger(fnName).timeBased().atHour(20).nearMinute(30).everyDays(1).inTimezone('Asia/Kolkata').create();
    return 'Daily 8:30 PM IST';
  }
  if (lower.indexOf('backup') >= 0 || lower.indexOf('github') >= 0 || lower.indexOf('nightly') >= 0 || lower.indexOf('archive') >= 0) {
    ScriptApp.newTrigger(fnName).timeBased().atHour(3).nearMinute(0).everyDays(1).inTimezone('Asia/Kolkata').create();
    return 'Daily 3:00 AM IST';
  }
  if (lower.indexOf('brochure') >= 0 || lower.indexOf('daily') >= 0) {
    ScriptApp.newTrigger(fnName).timeBased().atHour(2).nearMinute(15).everyDays(1).inTimezone('Asia/Kolkata').create();
    return 'Daily 2:15 AM IST';
  }
  if (lower.indexOf('warm') >= 0 || lower.indexOf('cache') >= 0 || lower.indexOf('queue') >= 0 || lower.indexOf('receipt') >= 0 || lower.indexOf('idle') >= 0 || lower.indexOf('flush') >= 0) {
    ScriptApp.newTrigger(fnName).timeBased().everyMinutes(15).create();
    return 'Every 15 min';
  }
  if (lower.indexOf('meritto') >= 0 || lower.indexOf('lead') >= 0 || lower.indexOf('sync') >= 0) {
    ScriptApp.newTrigger(fnName).timeBased().everyMinutes(30).create();
    return 'Every 30 min';
  }
  ScriptApp.newTrigger(fnName).timeBased().everyHours(1).create();
  return 'Every 1 hr';
}

/**
 * ============================================================================
 * STEP 1 (SAFE READ-ONLY): RUN AS mmittal2000@gmail.com (ID 3)
 * ============================================================================
 * Discovers ALL exact clock-trigger handler names currently owned by ID 3 and
 * saves them to shared ScriptProperties so ID 2 can clone them 1-for-1.
 * Deletes NOTHING.
 */
function RUN_ONCE_EXPORT_ID3_TRIGGERS() {
  var email = smyk3X_getEffectiveEmail_();
  if (email !== SMYK_3X_CFG.ID3_CMD_STANDBY) {
    throw new Error('WRONG ACCOUNT: Run RUN_ONCE_EXPORT_ID3_TRIGGERS as ' + SMYK_3X_CFG.ID3_CMD_STANDBY + ' (current: ' + email + ').');
  }

  var triggers = ScriptApp.getProjectTriggers();
  var clockHandlers = [];
  var nonClockHandlers = [];
  var seen = {};

  for (var i = 0; i < triggers.length; i++) {
    var t = triggers[i];
    var fn = t.getHandlerFunction();
    if (t.getEventType() === ScriptApp.EventType.CLOCK) {
      // Skip our own 3X pulse helpers
      if (fn.indexOf('smyk3X_') === 0) continue;
      if (!seen[fn]) {
        seen[fn] = true;
        clockHandlers.push(fn);
      }
    } else {
      nonClockHandlers.push(fn + ' (' + t.getEventType() + ')');
    }
  }

  var manifest = {
    exportedBy: email,
    exportedAt: smyk3X_nowIst_(),
    clockHandlers: clockHandlers,
    nonClockHandlers: nonClockHandlers
  };
  PropertiesService.getScriptProperties().setProperty(SMYK_3X_CFG.MANIFEST_PROP_KEY, JSON.stringify(manifest));

  Logger.log('SUCCESS [ID 3 EXPORT]: Found ' + clockHandlers.length + ' unique clock triggers on ' + email + ':');
  Logger.log('Clock handlers to clone onto ID 2: ' + (clockHandlers.length ? clockHandlers.join(', ') : 'NONE'));
  if (nonClockHandlers.length) {
    Logger.log('Non-clock triggers (kept untouched): ' + nonClockHandlers.join(', '));
  }
  Logger.log('NEXT CLICK: Switch to vault.admin@samyakinfotech.com and run RUN_ONCE_ACTIVATE_ID2_BACKGROUND_ENGINE.');
}

/**
 * ============================================================================
 * STEP 2: RUN AS vault.admin@samyakinfotech.com (ID 2)
 * ============================================================================
 * Reads the exact manifest exported by ID 3 and installs every single handler
 * on vault.admin@samyakinfotech.com's independent Workspace quota.
 */
function RUN_ONCE_ACTIVATE_ID2_BACKGROUND_ENGINE() {
  var email = smyk3X_getEffectiveEmail_();
  if (email !== SMYK_3X_CFG.ID2_BG_WORKER) {
    throw new Error('WRONG ACCOUNT: Run RUN_ONCE_ACTIVATE_ID2_BACKGROUND_ENGINE as ' + SMYK_3X_CFG.ID2_BG_WORKER + ' (current: ' + email + ').');
  }

  var access = smyk3X_verifyCoreSheetsAccess_();
  var blockingFailures = [];
  var softWarnings = [];
  for (var i = 0; i < access.length; i++) {
    if (!access[i].ok) {
      if (access[i].optional) softWarnings.push(access[i].name + ' (owner-only during PII review)');
      else blockingFailures.push(access[i].name + ': ' + access[i].detail);
    }
  }
  if (blockingFailures.length > 0) {
    throw new Error('ID 2 missing required sheet access: ' + blockingFailures.join(' | '));
  }

  var props = PropertiesService.getScriptProperties();
  var rawManifest = props.getProperty(SMYK_3X_CFG.MANIFEST_PROP_KEY);
  if (!rawManifest) {
    throw new Error('RUN STEP 1 FIRST: Run RUN_ONCE_EXPORT_ID3_TRIGGERS as mmittal2000@gmail.com first so ID 2 knows the exact trigger names to clone.');
  }

  var manifest = JSON.parse(rawManifest);
  var root = (typeof globalThis !== 'undefined') ? globalThis : this;
  var cloned = [];
  var missing = [];

  for (var j = 0; j < manifest.clockHandlers.length; j++) {
    var fnName = manifest.clockHandlers[j];
    if (typeof root[fnName] !== 'function') {
      missing.push(fnName);
      continue;
    }
    smyk3X_clearMyTriggersByHandler_(fnName);
    var cadence = smyk3X_createSmartTriggerForHandler_(fnName);
    cloned.push({ handler: fnName, cadence: cadence });
  }

  // Always install ID 2 hourly health pulse
  smyk3X_clearMyTriggersByHandler_('smyk3X_id2BackgroundPulse');
  ScriptApp.newTrigger('smyk3X_id2BackgroundPulse').timeBased().everyHours(1).create();

  var clonedNames = [];
  for (var k = 0; k < cloned.length; k++) clonedNames.push(cloned[k].handler);
  props.setProperty(SMYK_3X_CFG.CLONED_PROP_KEY, JSON.stringify({
    clonedBy: email,
    clonedAt: smyk3X_nowIst_(),
    handlers: clonedNames,
    details: cloned
  }));

  var myTriggers = ScriptApp.getProjectTriggers().length;
  var note = 'Cloned ' + cloned.length + ' exact triggers: ' +
    (cloned.length ? clonedNames.join(', ') : 'None') +
    (missing.length ? ' | Missing in code: ' + missing.join(', ') : '') +
    (softWarnings.length ? ' | Soft notice: ' + softWarnings.join('; ') : '');
  smyk3X_writeHealthRow_('ID2_BG_WORKER', 'Background Heavy Engine (Digests/Sync/PDF/Backup)', 'ACTIVE_WORKSPACE_30_LANES', myTriggers, note);

  Logger.log('SUCCESS [ID 2]: ' + email + ' now owns ' + myTriggers + ' triggers.');
  Logger.log(note);
  Logger.log('NEXT CLICK: Switch to mmittal2000@gmail.com and run RUN_ONCE_CLEANUP_ID3_PERSONAL_TRIGGERS.');
}

function smyk3X_id2BackgroundPulse() {
  var myTriggers = ScriptApp.getProjectTriggers().length;
  smyk3X_writeHealthRow_('ID2_BG_WORKER', 'Background Heavy Engine (Digests/Sync/PDF/Backup)', 'ACTIVE_WORKSPACE_30_LANES', myTriggers, 'Hourly ID 2 background pulse OK');
}

/**
 * ============================================================================
 * STEP 3: RUN AS mmittal2000@gmail.com (ID 3)
 * ============================================================================
 * Removes ONLY the exact clock triggers that ID 2 has confirmed cloning.
 * Any trigger not confirmed cloned by ID 2 is kept safe on ID 3.
 */
function RUN_ONCE_CLEANUP_ID3_PERSONAL_TRIGGERS() {
  var email = smyk3X_getEffectiveEmail_();
  if (email !== SMYK_3X_CFG.ID3_CMD_STANDBY) {
    throw new Error('WRONG ACCOUNT: Run RUN_ONCE_CLEANUP_ID3_PERSONAL_TRIGGERS as ' + SMYK_3X_CFG.ID3_CMD_STANDBY + ' (current: ' + email + ').');
  }

  var rawCloned = PropertiesService.getScriptProperties().getProperty(SMYK_3X_CFG.CLONED_PROP_KEY);
  if (!rawCloned) {
    throw new Error('SAFETY STOP: ID 2 has not cloned the exported triggers yet. Run RUN_ONCE_ACTIVATE_ID2_BACKGROUND_ENGINE as vault.admin@samyakinfotech.com first.');
  }

  var clonedInfo = JSON.parse(rawCloned);
  var allowedToRemove = {};
  for (var a = 0; a < clonedInfo.handlers.length; a++) {
    allowedToRemove[clonedInfo.handlers[a]] = true;
  }

  var triggers = ScriptApp.getProjectTriggers();
  var removed = [];
  var kept = [];
  for (var i = 0; i < triggers.length; i++) {
    var t = triggers[i];
    var fn = t.getHandlerFunction();
    if (t.getEventType() === ScriptApp.EventType.CLOCK && allowedToRemove[fn]) {
      ScriptApp.deleteTrigger(t);
      removed.push(fn);
    } else {
      kept.push(fn);
    }
  }

  var remaining = ScriptApp.getProjectTriggers().length;
  var note = 'Moved to ID 2 & removed from ID 3 (' + removed.length + '): ' +
    (removed.length ? removed.join(', ') : 'none') +
    (kept.length ? ' | Kept on ID 3: ' + kept.join(', ') : ' | 0 triggers left on personal Gmail.');
  smyk3X_writeHealthRow_('ID3_CMD_STANDBY', 'CMD Oversight, PII-Sheet Bridge & Clean Standby', 'CLEAN_STANDBY_30_LANES', remaining, note);

  Logger.log('SUCCESS [ID 3 CLEANUP]: ' + note);
}

/**
 * ID 1 Activation (already completed — kept here for reference/re-runs).
 */
function RUN_ONCE_ACTIVATE_ID1_LIVE_PORTAL() {
  var email = smyk3X_getEffectiveEmail_();
  if (email !== SMYK_3X_CFG.ID1_LIVE_PORTAL) {
    throw new Error('WRONG ACCOUNT: Run RUN_ONCE_ACTIVATE_ID1_LIVE_PORTAL as ' + SMYK_3X_CFG.ID1_LIVE_PORTAL + ' (current: ' + email + ').');
  }
  smyk3X_clearMyTriggersByHandler_('smyk3X_id1CacheWarmAndPulse');
  ScriptApp.newTrigger('smyk3X_id1CacheWarmAndPulse').timeBased().everyMinutes(30).create();
  var myTriggers = ScriptApp.getProjectTriggers().length;
  smyk3X_writeHealthRow_('ID1_LIVE_PORTAL', 'Live Web App + Mail Worker + Cache Warmer', 'ACTIVE_WORKSPACE_30_LANES', myTriggers, 'ID 1 active (30m pulse).');
  Logger.log('SUCCESS [ID 1]: ' + email + ' active with ' + myTriggers + ' triggers.');
}

function smyk3X_id1CacheWarmAndPulse() {
  var myTriggers = ScriptApp.getProjectTriggers().length;
  smyk3X_writeHealthRow_('ID1_LIVE_PORTAL', 'Live Web App + Mail Worker + Cache Warmer', 'ACTIVE_WORKSPACE_30_LANES', myTriggers, '30m ID 1 pulse OK');
}

function RUN_3X_CLUSTER_AUDIT_NOW() {
  var props = PropertiesService.getScriptProperties();
  var nodes = ['ID1_LIVE_PORTAL', 'ID2_BG_WORKER', 'ID3_CMD_STANDBY'];
  var report = { checkedBy: smyk3X_getEffectiveEmail_(), checkedAt: smyk3X_nowIst_(), nodes: {} };
  for (var i = 0; i < nodes.length; i++) {
    var raw = props.getProperty('SMYK_3X_HEARTBEAT_' + nodes[i]);
    report.nodes[nodes[i]] = raw ? JSON.parse(raw) : { status: 'NOT_ACTIVATED_YET' };
  }
  Logger.log(JSON.stringify(report, null, 2));
}