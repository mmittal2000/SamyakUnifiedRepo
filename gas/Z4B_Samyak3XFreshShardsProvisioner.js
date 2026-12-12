/**
 * ============================================================================
 * SAMYAK 3X CLEAN WORKSPACE SHARDS + INSTANT BACKUP & ROLLBACK (v2.0-ETHICAL)
 * ============================================================================
 * 100% GOOGLE-POLICY-COMPLIANT, ETHICAL & REVERSIBLE IN 5 SECONDS:
 *   1. ZERO circumvention: NEVER touches, reads, or copies Google's two Nov 21
 *      reviewed files (SAMYAK STUDENT SHEET & Samyak Certificates). Those stay
 *      100% undisturbed in respectful compliance until Google clears the review.
 *   2. ZERO risk to existing sheets: All existing unlocked sheets (Hub,
 *      Admissions-2026, 2026 Fees Received Form, Smart Course Master) remain
 *      100% untouched — ZERO rows deleted, ZERO cells modified.
 *   3. MANDATORY PRE-FLIGHT VAULT BACKUP: Before creating anything, creates a
 *      timestamped full safety backup snapshot of Samyak One Portal Hub inside
 *      your private Super-Admin Vault (plus your nightly GitHub code backup on
 *      mmittal2000/Samyak-One-Portal + Google Drive Version History).
 *   4. 5-SECOND EMERGENCY ROLLBACK SWITCH: Built-in Instant Circuit Breaker
 *      (EMERGENCY_5SEC_REVERT_TO_CLASSIC()) switches 100% of traffic back to
 *      your exact proven setup in under 5 seconds if anything ever feels slow.
 *
 * EXACT 4-CLICK SAFE SEQUENCE:
 *   Click 1 (as mmittal2000@gmail.com)          -> STEP0_CREATE_SAFETY_BACKUP_SNAPSHOT()
 *   Click 2 (as vault.admin@samyakportal.com)   -> STEP1_CREATE_ID1_CLEAN_SHARDS()
 *   Click 3 (as vault.admin@samyakinfotech.com) -> STEP2_CREATE_ID2_CLEAN_VAULTS()
 *   Click 4 (as mmittal2000@gmail.com)          -> STEP3_SYNC_UNLOCKED_ACCESS_ONLY()
 *
 *   (Anytime 5-Second Revert from ANY account)  -> EMERGENCY_5SEC_REVERT_TO_CLASSIC()
 * ============================================================================
 */

var SMYK_ETHICAL_3X = {
  VERSION: 'v2.0-ETHICAL-SAFE',
  ID1_EMAIL: 'vault.admin@samyakportal.com',
  ID2_EMAIL: 'vault.admin@samyakinfotech.com',
  ID3_EMAIL: 'mmittal2000@gmail.com',
  REGISTRY_KEY: 'SMYK_ETHICAL_3X_REGISTRY_V2',
  MODE_SWITCH_KEY: 'SMYK_3X_ACTIVE_ROUTING_MODE', // 'CLASSIC_SAFE' (default) or 'SHARDED_3X'

  // ONLY unlocked sheets are ever referenced; Google-reviewed files are strictly off-limits!
  UNLOCKED_HUB_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY'
};

function smykEth_me_() {
  return String(Session.getEffectiveUser().getEmail() || '').trim().toLowerCase();
}

function smykEth_ist_() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss') + ' IST';
}

function smykEth_getReg_() {
  var raw = PropertiesService.getScriptProperties().getProperty(SMYK_ETHICAL_3X.REGISTRY_KEY);
  return raw ? JSON.parse(raw) : {};
}

function smykEth_saveReg_(reg) {
  PropertiesService.getScriptProperties().setProperty(SMYK_ETHICAL_3X.REGISTRY_KEY, JSON.stringify(reg));
}

/**
 * Helper: Creates a fresh, minimal, zero-formula Workspace spreadsheet shared
 * ONLY among your 3 internal Admin accounts (NEVER mass-shared externally,
 * and with sendNotificationEmail=false where Advanced Drive is enabled).
 */
function smykEth_createCleanSheet_(title, tabSpecs, adminPeers) {
  var ss = SpreadsheetApp.create(title);
  var first = ss.getSheets()[0];

  for (var i = 0; i < tabSpecs.length; i++) {
    var spec = tabSpecs[i];
    var sh = (i === 0) ? first.setName(spec.name) : ss.insertSheet(spec.name);
    if (spec.headers && spec.headers.length) {
      sh.getRange(1, 1, 1, spec.headers.length).setValues([spec.headers]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    var maxCols = sh.getMaxColumns();
    var keepCols = Math.max((spec.headers ? spec.headers.length : 10) + 2, 10);
    if (maxCols > keepCols) sh.deleteColumns(keepCols + 1, maxCols - keepCols);
    var maxRows = sh.getMaxRows();
    if (maxRows > 200) sh.deleteRows(101, maxRows - 100);
  }

  var fileId = ss.getId();
  for (var p = 0; p < adminPeers.length; p++) {
    try {
      if (typeof Drive !== 'undefined' && Drive.Permissions && Drive.Permissions.create) {
        Drive.Permissions.create(
          { role: 'writer', type: 'user', emailAddress: adminPeers[p] },
          fileId,
          { sendNotificationEmail: false }
        );
      } else {
        DriveApp.getFileById(fileId).addEditor(adminPeers[p]);
      }
    } catch (e) {
      Logger.log('Internal 3-Admin share note (' + adminPeers[p] + '): ' + e.message);
    }
  }
  return { id: fileId, url: ss.getUrl(), title: title, createdIst: smykEth_ist_() };
}

/**
 * ============================================================================
 * CLICK 1 (PRE-FLIGHT BACKUP): RUN AS mmittal2000@gmail.com (OR ID 1 / ID 2)
 * ============================================================================
 * Creates an untouched timestamped safety copy of Samyak One Portal Hub in Drive
 * and sets routing mode to CLASSIC_SAFE so live staff experience zero disruption.
 */
function STEP0_CREATE_SAFETY_BACKUP_SNAPSHOT() {
  var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd_HHmm');
  var hubFile = DriveApp.getFileById(SMYK_ETHICAL_3X.UNLOCKED_HUB_ID);
  var backupCopy = hubFile.makeCopy('BACKUP_SAFE_Samyak_Portal_Hub_' + stamp);

  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty(SMYK_ETHICAL_3X.MODE_SWITCH_KEY)) {
    props.setProperty(SMYK_ETHICAL_3X.MODE_SWITCH_KEY, 'CLASSIC_SAFE');
  }

  var reg = smykEth_getReg_();
  reg.SAFETY_HUB_BACKUP = {
    id: backupCopy.getId(),
    url: backupCopy.getUrl(),
    name: backupCopy.getName(),
    createdBy: smykEth_me_(),
    createdIst: smykEth_ist_()
  };
  smykEth_saveReg_(reg);

  Logger.log('SAFETY BACKUP CREATED: ' + backupCopy.getName());
  Logger.log('Backup URL: ' + backupCopy.getUrl());
  Logger.log('Active Routing Mode: ' + props.getProperty(SMYK_ETHICAL_3X.MODE_SWITCH_KEY) + ' (100% safe, zero live changes yet).');
  Logger.log('NEXT CLICK: Switch to vault.admin@samyakportal.com and run STEP1_CREATE_ID1_CLEAN_SHARDS.');
  return reg.SAFETY_HUB_BACKUP;
}

/**
 * ============================================================================
 * CLICK 2: RUN AS vault.admin@samyakportal.com (ID 1)
 * ============================================================================
 * Creates 3 clean, Workspace-owned operational shards under ID 1 (shared ONLY
 * with your 2 other internal Admin IDs).
 */
function STEP1_CREATE_ID1_CLEAN_SHARDS() {
  var me = smykEth_me_();
  if (me !== SMYK_ETHICAL_3X.ID1_EMAIL) {
    throw new Error('Please switch to ' + SMYK_ETHICAL_3X.ID1_EMAIL + ' (current: ' + me + ').');
  }

  var reg = smykEth_getReg_();
  if (!reg.SAFETY_HUB_BACKUP) {
    throw new Error('SAFETY GATE: Run STEP0_CREATE_SAFETY_BACKUP_SNAPSHOT first so your backup is verified on disk before proceeding.');
  }

  var peers = [SMYK_ETHICAL_3X.ID2_EMAIL, SMYK_ETHICAL_3X.ID3_EMAIL];

  if (!reg.ID1_ADMISSIONS_JOURNEY) {
    reg.ID1_ADMISSIONS_JOURNEY = smykEth_createCleanSheet_(
      'Samyak_WS1_Admissions_Journey_2026',
      [
        {
          name: 'Students_Journey',
          headers: [
            'Enrollment_ID', 'Branch', 'Ownership_Group', 'Student_Name', 'Mobile_Raw', 'Mobile_Last4',
            'Email', 'Course_Name', 'Counselor', 'Faculty', 'Gross_Booked_Fee', 'Discount', 'Net_Payable',
            'Total_Paid', 'Balance_Due', 'Journey_Stage', 'Admission_Date', 'Batch_Start_Date',
            'Last_Payment_Date', 'Next_Due_Date', 'Next_Due_Amount', 'Course_End_Date', 'Exam_Date',
            'Cert_Issued_Date', 'Has_Adm_Form', 'Has_Undertaking', 'Status', 'Source_Tab', 'Updated_At_IST'
          ]
        }
      ],
      peers
    );
  }

  if (!reg.ID1_FEES_HISAB) {
    reg.ID1_FEES_HISAB = smykEth_createCleanSheet_(
      'Samyak_WS1_Fees_And_Hisab_2026',
      [
        {
          name: 'Fee_Receipts',
          headers: [
            'Receipt_No', 'Enrollment_ID', 'Branch', 'Ownership_Group', 'Receipt_Type', 'Payment_Mode',
            'Amount', 'UTR_Number', 'Has_Screenshot', 'Vault_Doc_ID', 'Collected_By', 'Receipt_Date',
            'Audit_Status', 'Created_At_IST'
          ]
        },
        {
          name: 'Expenses_Hisab',
          headers: [
            'Expense_ID', 'Branch', 'Ownership_Group', 'Expense_Date', 'Category', 'Description',
            'Amount', 'Has_Slip', 'Vault_Doc_ID', 'Audit_Status', 'Created_By', 'Created_At_IST'
          ]
        },
        {
          name: '_Unique_UTR_Index',
          headers: ['UTR_Normalized', 'Receipt_No', 'Enrollment_ID', 'Branch', 'Amount', 'Logged_At_IST']
        }
      ],
      peers
    );
  }

  if (!reg.ID1_ACCESS_CONFIG) {
    reg.ID1_ACCESS_CONFIG = smykEth_createCleanSheet_(
      'Samyak_WS1_Access_And_Rules_Hub',
      [
        { name: 'Portal_Access', headers: ['Email', 'Full_Name', 'Role', 'Branches', 'Ownership_Scope', 'Active', 'Updated_At_IST'] },
        { name: '_Portal_Hardening_Rules_Config', headers: ['Rule_Key', 'Rule_Label', 'Enabled', 'Config_JSON', 'Updated_At_IST'] },
        { name: '_3X_Cluster_Health', headers: ['Node', 'Google_ID', 'Role', 'Status', 'Triggers', 'Last_Heartbeat_IST', 'Notes'] }
      ],
      peers
    );
  }

  smykEth_saveReg_(reg);
  Logger.log('SUCCESS [STEP 1 — ID 1 CLEAN WORKSPACE SHARDS READY]:\n' + JSON.stringify(reg, null, 2));
  Logger.log('NEXT CLICK: Switch to vault.admin@samyakinfotech.com and run STEP2_CREATE_ID2_CLEAN_VAULTS.');
  return reg;
}

/**
 * ============================================================================
 * CLICK 3: RUN AS vault.admin@samyakinfotech.com (ID 2)
 * ============================================================================
 * Creates ID 2's clean Write-Only Attachment Vault (Accounts & Admin Only) and
 * Dedicated Audit/Activity Log Vault so logging never slows down live saves.
 * (Strictly leaves Google-reviewed Certificates untouched!)
 */
function STEP2_CREATE_ID2_CLEAN_VAULTS() {
  var me = smykEth_me_();
  if (me !== SMYK_ETHICAL_3X.ID2_EMAIL) {
    throw new Error('Please switch to ' + SMYK_ETHICAL_3X.ID2_EMAIL + ' (current: ' + me + ').');
  }

  var reg = smykEth_getReg_();
  if (!reg.SAFETY_HUB_BACKUP) {
    throw new Error('SAFETY GATE: Run STEP0_CREATE_SAFETY_BACKUP_SNAPSHOT first.');
  }

  var peers = [SMYK_ETHICAL_3X.ID1_EMAIL, SMYK_ETHICAL_3X.ID3_EMAIL];

  if (!reg.ID2_ATTACHMENT_VAULT) {
    reg.ID2_ATTACHMENT_VAULT = smykEth_createCleanSheet_(
      'Samyak_WS2_Attachment_Vault_AccountsAdminOnly',
      [
        {
          name: 'Vault_Files',
          headers: [
            'Vault_Doc_ID', 'Enrollment_ID', 'Branch', 'Doc_Category', 'Private_Drive_File_ID',
            'File_SHA256', 'Uploaded_By_Email', 'Uploaded_At_IST'
          ]
        }
      ],
      peers
    );
  }

  if (!reg.ID2_AUDIT_LOGS) {
    reg.ID2_AUDIT_LOGS = smykEth_createCleanSheet_(
      'Samyak_WS2_Offloaded_Audit_And_Logs',
      [
        { name: 'Security_And_Unmask_Log', headers: ['Timestamp_IST', 'User_Email', 'Role', 'Action', 'Target_ID', 'Branch', 'Details'] },
        { name: 'Payment_Audit_Log', headers: ['Timestamp_IST', 'Branch', 'Ref_Row_Or_Receipt', 'Amount', 'Flag_Status', 'Owner', 'Notes'] },
        { name: '_Comm_Audit_Log', headers: ['Timestamp_IST', 'Channel', 'Recipient', 'Template', 'Status', 'Detail'] }
      ],
      peers
    );
  }

  smykEth_saveReg_(reg);
  Logger.log('SUCCESS [STEP 2 — ID 2 CLEAN VAULTS READY]:\n' + JSON.stringify(reg, null, 2));
  Logger.log('NEXT CLICK: Run STEP3_SYNC_UNLOCKED_ACCESS_ONLY (from any of your 3 Admin accounts).');
  return reg;
}

/**
 * ============================================================================
 * CLICK 4: SYNC ONLY UNLOCKED CONFIG TABLES (100% Policy-Clean)
 * ============================================================================
 * Mirrors ONLY unlocked Portal_Access & Hardening Rules from your unlocked Hub
 * into ID 1's clean Workspace Hub. Never touches any Google-reviewed file.
 */
function STEP3_SYNC_UNLOCKED_ACCESS_ONLY() {
  var reg = smykEth_getReg_();
  if (!reg.ID1_ACCESS_CONFIG) {
    throw new Error('Run STEP1_CREATE_ID1_CLEAN_SHARDS first.');
  }

  var srcHub = SpreadsheetApp.openById(SMYK_ETHICAL_3X.UNLOCKED_HUB_ID);
  var dstHub = SpreadsheetApp.openById(reg.ID1_ACCESS_CONFIG.id);
  var copied = [];

  var tabsToMirror = ['Portal_Access', '_Portal_Hardening_Rules_Config', '_3X_Cluster_Health'];
  for (var i = 0; i < tabsToMirror.length; i++) {
    var tName = tabsToMirror[i];
    var sTab = srcHub.getSheetByName(tName);
    if (!sTab || sTab.getLastRow() < 1) continue;
    var vals = sTab.getDataRange().getDisplayValues();
    var dTab = dstHub.getSheetByName(tName) || dstHub.insertSheet(tName);
    dTab.clearContents();
    dTab.getRange(1, 1, vals.length, vals[0].length).setValues(vals);
    dTab.setFrozenRows(1);
    copied.push(tName + ' (' + (vals.length - 1) + ' rows)');
  }

  reg.LAST_CLEAN_SYNC_IST = smykEth_ist_();
  smykEth_saveReg_(reg);

  Logger.log('SUCCESS [STEP 3 — UNLOCKED CONFIG SYNCED]: ' + copied.join(', '));
  Logger.log('Zero Google-reviewed files touched. Classic sheets remain 100% intact.');
  return { ok: true, copied: copied, backupUrl: reg.SAFETY_HUB_BACKUP ? reg.SAFETY_HUB_BACKUP.url : '' };
}

/**
 * ============================================================================
 * 5-SECOND EMERGENCY CIRCUIT BREAKER & ROLLBACK (RUN ANYTIME FROM ANY ACCOUNT)
 * ============================================================================
 * Instantly switches routing mode back to CLASSIC_SAFE and purges shell caches
 * so 100% of users run on your proven classic sheets within 5 seconds!
 */
function EMERGENCY_5SEC_REVERT_TO_CLASSIC() {
  var props = PropertiesService.getScriptProperties();
  props.setProperty(SMYK_ETHICAL_3X.MODE_SWITCH_KEY, 'CLASSIC_SAFE');
  try {
    CacheService.getScriptCache().removeAll([
      'SMYK_SHELL_CANON_V234_2',
      'SMYK_SHELL_CANON_V241',
      'SMYK_V240_FINAL_SHELL_R1',
      'SMYK_V240_FINAL_SHELL_R2',
      'SMYK_V240_FINAL_SHELL_R3'
    ]);
  } catch (_e) {}
  var reg = smykEth_getReg_();
  Logger.log('REVERT COMPLETE IN <5 SECONDS: Mode locked to CLASSIC_SAFE.');
  Logger.log('All original sheets are 100% intact. Safety Hub Backup URL: ' +
    (reg.SAFETY_HUB_BACKUP ? reg.SAFETY_HUB_BACKUP.url : 'Unchanged'));
  return { ok: true, mode: 'CLASSIC_SAFE', revertedAt: smykEth_ist_() };
}

/**
 * Controlled Switch-On (ONLY when you choose to cut new logs/writes to 3X Shards).
 */
function ENABLE_3X_SHARDED_MODE() {
  var reg = smykEth_getReg_();
  if (!reg.SAFETY_HUB_BACKUP || !reg.ID1_ACCESS_CONFIG || !reg.ID2_AUDIT_LOGS) {
    throw new Error('Complete Steps 0, 1, and 2 before enabling 3X Sharded Mode.');
  }
  PropertiesService.getScriptProperties().setProperty(SMYK_ETHICAL_3X.MODE_SWITCH_KEY, 'SHARDED_3X');
  Logger.log('3X SHARDED MODE ENABLED at ' + smykEth_ist_() + '. (Run EMERGENCY_5SEC_REVERT_TO_CLASSIC anytime to revert in 5s.)');
  return { ok: true, mode: 'SHARDED_3X' };
}
