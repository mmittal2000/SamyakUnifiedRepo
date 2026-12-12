/**
 * ============================================================================
 * SAMYAK ONE PORTAL — GreenWaveAndIdentityService.js (v27.0.0-STANDALONE)
 * ============================================================================
 * ARCHITECTURE: 100% STANDALONE, ZERO LOAD-ORDER DEPENDENCY, ZERO doGet WRAPPER
 * - Works identically at File #1 (Top), Middle, or Bottom of Apps Script.
 * - NEVER wraps global doGet(), NEVER caches competing 5 MB HTML shells, and
 *   NEVER overwrites shared functions across other files.
 * - Uses a composable, idempotent HtmlService.createHtmlOutput plugin hook
 *   that survives Z5A/ZZZZ RAM caches and ZZZZ2 MUMBAI_CDN_TURBO stripping.
 * - Enforces strict Payee-Only Onboarding (Students & Partner staff exempt)
 *   and strict CMD-only visibility on uncommitted HR / Payroll records.
 * - Compact 410px non-blocking bottom-right floating widget (background portal
 *   data stays 100% visible & clickable) + Morphing Celebration Wave Ribbon +
 *   Safe Favicon setter.
 * ============================================================================
 */

(function(g) {
  'use strict';

var SMYK_V262_CFG = {
  VERSION: 'v27.0.0-STANDALONE-ORDER-INDEPENDENT',
  FAVICON_URL: 'https://samyakinfotech.com/wp-content/uploads/2026/01/Samyak-Logo.png',
  HUB_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  ACTION_LOG_TAB: '_Green_Command_Action_Log_V262',
  ONBOARD_QUEUE_TAB: '_Staff_Self_Onboarding_Queue_V263',
  OUTER_SHELL_KEY: 'SMYK_OUTER_SHELL_V2633_GZ',
  FEED_CACHE_KEY: 'SMYK_V263_HUB_QUEUE_SNAP_V2',
  FEED_CACHE_TTL_SEC: 90,
  HIGH_ALERT_COOLDOWN_SEC: 14400, // 4 hours per staff + signal
  CMD_EMAIL: 'mmittal2000@gmail.com',
  ACCOUNTS_EMAILS: {
    'slsharma365@gmail.com': true,
    'sham9549813971@gmail.com': true,
    'mmittal2000@gmail.com': true
  },
  HR_SUBADMIN_EMAILS: {
    'rklodi95@gmail.com': true,
    'smilewithmahak@gmail.com': true,
    'monikasain223@gmail.com': true,
    'mmittal2000@gmail.com': true
  },
  BLOCKED_DUMMY_RECEIPTS: {
    '1234': true, '0000': true, '1111': true, '9999': true,
    'test': true, 'na': true, 'n/a': true, 'none': true, 'dummy': true
  },
  BLOCKED_DUMMY_UTRS: {
    '1234567890': true, '123456789012': true, '000000000000': true,
    '111111111111': true, '999999999999': true, '1234': true, '0000': true
  },
  BRAND_OWNED_BRANCHES: [
    'DL - Delhi - Dwarka', 'DL - Delhi - KalkaJi', 'GJ - Ahmedabad - South Bopal',
    'HR - Gurugram - Badshahpur', 'HR - Gurugram - Sector-14', 'MH - Mumbai - Mira Road',
    'MH - Pune - Lohegaon', 'RJ - Dausa - Agra Road', 'RJ - Jaipur - Banipark',
    'RJ - Jaipur - Bhankrota', 'RJ - Jaipur - Brahmpuri', 'RJ - Jaipur - Corporate Office',
    'RJ - Jaipur - Corporate Office (Sodala)', 'RJ - Jaipur - Gopalpura', 'RJ - Jaipur - Hathoj',
    'RJ - Jaipur - Jagatpura', 'RJ - Jaipur - Jhotwara', 'RJ - Jaipur - Malviya Nagar',
    'RJ - Jaipur - Mansarovar', 'RJ - Jaipur - Muhana', 'RJ - Jaipur - Murlipura',
    'RJ - Jaipur - Niwaru Road', 'RJ - Jaipur - Pratap Nagar', 'RJ - Jaipur - Raja Park',
    'RJ - Jaipur - Sanganer', 'RJ - Jaipur - Sirsi Road', 'RJ - Jaipur - Sodala',
    'RJ - Jaipur - Vaishali Nagar', 'RJ - Jaipur - Vatika Road', 'RJ - Jaipur - Vidhyadhar Nagar',
    'RJ - Kota - Borkheda', 'RJ - Kota - Gumanpura', 'RJ - Kota - Station Road',
    'RJ - Kota - Talwandi', 'UK - Dehradun - Dharampur Chowk', 'Head Office', 'ALL'
  ]
};

var __SMYK_V262_OUTER_SHELL_RAM__ = { html: '', execUrl: '', exp: 0 };

/**
 * ONE-TIME RUNNER:
 * 1. Purges all stale shell caches so v26.3 Businessman Green Popup + Wave Ribbon
 *    + Portal Security + Auto-Onboarding + HR Tab appear immediately.
 * 2. Ensures action log & self-onboarding tabs exist cleanly in Hub.
 * 3. Runs Day-1 Hub hygiene cleanup (CLOUD_SYNC watermark + duplicate queue cleanup).
 */
function RUN_ONCE_ACTIVATE_GREEN_COMMAND_AND_WAVE_V262() {
  var started = Date.now();
  var out = {
    version: SMYK_V262_CFG.VERSION,
    activatedAtIST: Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss'),
    cachesPurged: 0,
    hygiene: {},
    tabsReady: []
  };

  out.cachesPurged = smyk262_purgeShellCaches_();
  out.tabsReady = smyk263_ensureSupportTabs_();
  out.hygiene = smyk262_runHubHygieneCleanup_();
  out.elapsedMs = Date.now() - started;

  Logger.log('=== SAMYAK v26.3 ACTIVATED ===\n' + JSON.stringify(out, null, 2));
  return out;
}

function smyk263_ensureSupportTabs_() {
  var ready = [];
  try {
    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);
    var logSh = ss.getSheetByName(SMYK_V262_CFG.ACTION_LOG_TAB);
    if (!logSh) {
      logSh = ss.insertSheet(SMYK_V262_CFG.ACTION_LOG_TAB);
      logSh.appendRow(['Timestamp_IST', 'Action_ID', 'Staff_Email', 'Staff_Name', 'Points_Awarded', 'Action_Title', 'Note']);
      logSh.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground('#ecfdf5');
    }
    ready.push(SMYK_V262_CFG.ACTION_LOG_TAB);

    var obSh = ss.getSheetByName(SMYK_V262_CFG.ONBOARD_QUEUE_TAB);
    if (!obSh) {
      obSh = ss.insertSheet(SMYK_V262_CFG.ONBOARD_QUEUE_TAB);
      obSh.appendRow([
        'Submission_ID', 'Submitted_At_IST', 'Email', 'Full_Name', 'Mobile_10',
        'Role', 'Home_Branch', 'Employment_Type', 'Shift_Start', 'Shift_End',
        'Weekly_Off', 'Joining_Date', 'Bank_Last4_Or_UPI', 'Status',
        'Reviewed_By', 'Assigned_EMP_ID'
      ]);
      obSh.getRange(1, 1, 1, 16).setFontWeight('bold').setBackground('#ecfdf5');
    }
    ready.push(SMYK_V262_CFG.ONBOARD_QUEUE_TAB);
  } catch (_e) {}
  return ready;
}

function smyk262_purgeShellCaches_() {
  var count = 0;
  try {
    var sc = CacheService.getScriptCache();
    var keys = [
      SMYK_V262_CFG.OUTER_SHELL_KEY,
      'SMYK_OUTER_SHELL_V262_GZ',
      SMYK_V262_CFG.FEED_CACHE_KEY,
      'SMYK_V262_HUB_QUEUE_SNAP',
      'SMYK_DOGET_SHELL_V245_GZ',
      'SMYK_DOGET_SHELL_V248_GZ',
      'SMYK_DOGET_SHELL_V250_GZ',
      'SMYK_DOGET_SHELL_V256_GZ',
      'SMYK_DOGET_SHELL_V258_GZ',
      'SMYK_DOGET_HTML_CACHE_V240',
      'SMYK_SHELL_GZ_V240',
      'SMYK_HTML_SHELL_V239'
    ];
    sc.removeAll(keys);
    count = keys.length;
    __SMYK_V262_OUTER_SHELL_RAM__ = { html: '', execUrl: '', exp: 0 };
  } catch (_e) {}
  return count;
}

function smyk262_runHubHygieneCleanup_() {
  var res = { cloudSyncWatermarkSet: false, duplicateQueueMarked: 0, note: '' };
  try {
    var props = PropertiesService.getScriptProperties();
    var nowIso = new Date().toISOString();
    props.setProperty('SMYK_CLOUD_SYNC_LAST_WATERMARK_ISO', nowIso);
    props.setProperty('SMYK_V262_HYGIENE_LAST_RUN', nowIso);
    res.cloudSyncWatermarkSet = true;

    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);
    var pcq = ss.getSheetByName('Portal_Correction_Queue');
    if (pcq && pcq.getLastRow() > 2) {
      var vals = pcq.getDataRange().getValues();
      var hdr = vals[0].map(function(x){ return String(x || '').trim().toLowerCase(); });
      var colStatus = hdr.indexOf('status');
      if (colStatus < 0) colStatus = 16;
      var colRemarks = hdr.indexOf('review_remarks');
      if (colRemarks < 0) colRemarks = 19;

      var seen = {};
      for (var i = 1; i < vals.length; i++) {
        var r = vals[i];
        var st = String(r[colStatus] || '').trim().toUpperCase();
        if (st && st !== 'PENDING') continue;
        var key = String(r[5] || '').trim() + '|' + String(r[11] || r[9] || '').trim() + '|' + String(r[13] || '').trim();
        if (key === '||') continue;
        if (seen[key]) {
          pcq.getRange(i + 1, colStatus + 1).setValue('DUPLICATE_AUTO_CLOSED');
          pcq.getRange(i + 1, colRemarks + 1).setValue('Auto-closed duplicate of Row ' + seen[key] + ' (v26.3 hygiene)');
          res.duplicateQueueMarked++;
        } else {
          seen[key] = i + 1;
        }
      }
    }
    res.note = 'Watermark initialized & duplicate pending rows cleaned cleanly.';
  } catch (e) {
    res.note = 'Hygiene partial: ' + String(e);
  }
  return res;
}

function smyk263_isBrandOwnedBranch_(branchRaw) {
  var b = String(branchRaw || '').trim();
  if (!b) return false;
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  try {
    if (typeof g.smyk249_isBrandOwnedActiveOrClosed_ === 'function') {
      if (g.smyk249_isBrandOwnedActiveOrClosed_(b)) return true;
    }
    if (typeof g.isBrandOwnedBranchV123_ === 'function') {
      if (g.isBrandOwnedBranchV123_(b)) return true;
    }
  } catch (_e) {}
  var bl = b.toLowerCase();
  if (bl === 'all' || bl.indexOf('head office') !== -1 || bl.indexOf('corporate office') !== -1) return true;
  for (var i = 0; i < SMYK_V262_CFG.BRAND_OWNED_BRANCHES.length; i++) {
    var ref = SMYK_V262_CFG.BRAND_OWNED_BRANCHES[i].toLowerCase();
    if (bl === ref || bl.indexOf(ref) !== -1 || ref.indexOf(bl) !== -1) return true;
  }
  return false;
}

function smyk263_resolveUserIdentity_(creds) {
  var email = '';
  try {
    email = String((creds && (creds.email || creds.staffEmail || creds.userEmail)) || '').trim().toLowerCase();
    if (!email) {
      var ae = Session.getActiveUser().getEmail();
      if (ae) email = String(ae).trim().toLowerCase();
    }
  } catch (_e) {}

  var staffName = String((creds && (creds.staffName || creds.name)) || '').trim();
  var role = String((creds && creds.role) || '').trim();
  var allowedBranch = String((creds && (creds.branch || creds.allowedBranch)) || '').trim();

  var isAccounts = Boolean(SMYK_V262_CFG.ACCOUNTS_EMAILS[email]);
  var isHrAdmin = Boolean(SMYK_V262_CFG.HR_SUBADMIN_EMAILS[email]);
  var isCmd = (email === SMYK_V262_CFG.CMD_EMAIL);

  var rl = role.toLowerCase();
  if (rl.indexOf('superadmin') !== -1 || rl.indexOf('cmd') !== -1) {
    isCmd = true; isHrAdmin = true; isAccounts = true;
  }
  if (rl.indexOf('hr') !== -1 || rl.indexOf('sub-admin') !== -1 || rl.indexOf('subadmin') !== -1 || rl.indexOf('admin') !== -1) {
    isHrAdmin = true;
  }
  if (rl.indexOf('account') !== -1 || rl.indexOf('audit') !== -1) {
    isAccounts = true;
  }

  return {
    email: email,
    staffName: staffName || (email ? email.split('@')[0] : 'Team Member'),
    role: role || 'Staff',
    allowedBranch: allowedBranch,
    isCmd: isCmd,
    isHrAdmin: isHrAdmin,
    isAccounts: isAccounts
  };
}

/**
 * LIVE FEED RPC FOR BUSINESSMAN GREEN POPUP + WAVE CELEBRATION RIBBON +
 * PORTAL SECURITY NOTICES + AUTO-ONBOARDING STATUS + HR IDENTITY TAB.
 */
function getLiveGreenCommandFeedV262(creds) {
  try {
    return smyk263_getLiveGreenCommandFeedInner_(creds);
  } catch (e) {
    return {
      ok: false,
      error: String(e),
      actions: [],
      mySecurityAlerts: [],
      celebrations: [],
      totalPending: 0,
      completionPct: 100
    };
  }
}

function smyk263_getLiveGreenCommandFeedInner_(creds) {
  var user = smyk263_resolveUserIdentity_(creds);
  var snap = smyk262_getCachedHubSnapshot_();

  // Enrich user from Portal_Access if client creds lacked branch/role/name
  var paRec = snap.portalAccessByEmail[user.email];
  if (paRec) {
    if (!user.staffName || user.staffName === user.email.split('@')[0]) user.staffName = paRec.name || user.staffName;
    if (!user.role || user.role === 'Staff') user.role = paRec.role || user.role;
    if (!user.allowedBranch) user.allowedBranch = paRec.branch || '';
    var paRoleL = String(paRec.role || '').toLowerCase();
    if (paRoleL.indexOf('superadmin') !== -1 || paRoleL.indexOf('cmd') !== -1) {
      user.isCmd = true; user.isHrAdmin = true; user.isAccounts = true;
    }
    if (paRoleL.indexOf('hr') !== -1 || paRoleL.indexOf('sub-admin') !== -1 || paRoleL.indexOf('subadmin') !== -1 || paRoleL.indexOf('admin') !== -1) {
      user.isHrAdmin = true;
    }
    if (paRoleL.indexOf('account') !== -1 || paRoleL.indexOf('audit') !== -1) {
      user.isAccounts = true;
    }
  }

  var cleanedMap = snap.cleanedIdsMap || {};
  var userBranchList = String(user.allowedBranch || '')
    .split(/[,;|]/)
    .map(function(x){ return x.trim().toLowerCase(); })
    .filter(function(x){ return Boolean(x); });
  var hasAllBranch = user.isCmd || user.isHrAdmin || user.isAccounts || userBranchList.indexOf('all') !== -1 || userBranchList.indexOf('head office') !== -1;

  // Filter compliance items to this logged-in user's role / branch / own submissions
  var visibleItems = [];
  var allOpenItems = snap.items || [];
  var staffNameLow = String(user.staffName || '').toLowerCase();
  var emailPrefix = user.email ? user.email.split('@')[0] : '';

  for (var i = 0; i < allOpenItems.length; i++) {
    var it = allOpenItems[i];
    if (cleanedMap[it.id]) continue;

    var showItem = false;
    if (user.isCmd) {
      showItem = true;
    } else if (user.isAccounts && (it.domain === 'ACCOUNTS' || it.domain === 'ALL')) {
      showItem = true;
    } else if (user.isHrAdmin && (it.domain === 'HR_SUBADMIN' || it.domain === 'ALL' || it.domain === 'ACCOUNTS')) {
      showItem = true;
    } else {
      // Branch counselor / manager / faculty: show if branch matches OR staff email/name matches
      var itBr = String(it.branch || '').toLowerCase();
      var itActor = String(it.actorHint || '').toLowerCase();
      var branchMatch = false;
      if (itBr && itBr !== 'all') {
        for (var bi = 0; bi < userBranchList.length; bi++) {
          if (itBr === userBranchList[bi] || itBr.indexOf(userBranchList[bi]) !== -1 || userBranchList[bi].indexOf(itBr) !== -1) {
            branchMatch = true;
            break;
          }
        }
      }
      var actorMatch = Boolean(
        (user.email && itActor.indexOf(user.email) !== -1) ||
        (emailPrefix && emailPrefix.length >= 5 && itActor.indexOf(emailPrefix) !== -1) ||
        (staffNameLow && staffNameLow.length >= 4 && itActor.indexOf(staffNameLow) !== -1)
      );
      if (branchMatch || actorMatch || (hasAllBranch && it.priorityRank <= 2)) {
        showItem = true;
      }
    }

    if (showItem) {
      visibleItems.push(it);
    }
  }

  // Sort strictly by priorityRank ascending (#1 Urgent -> #2 High -> #3 Today -> #4 Watch), then amount desc
  visibleItems.sort(function(a, b) {
    if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
    return Number(b.amount || 0) - Number(a.amount || 0);
  });

  // User's OWN open portal-only security alerts from _FoulPlay_Security_Alerts_V250
  var mySecurityAlerts = [];
  var allSec = snap.securityAlerts || [];
  for (var si = 0; si < allSec.length; si++) {
    var sa = allSec[si];
    if (sa.email === user.email && sa.status === 'OPEN') {
      mySecurityAlerts.push(sa);
    }
  }

  // Check Auto-Onboarding Requirement (Brand-Owned staff missing from _HR_Staff_Master or missing Employee_ID/Mobile)
  var isBrandOwnedStaff = false;
  if (paRec && paRec.active) {
    var bParts = String(paRec.branch || '').split(/[,;|]/);
    for (var bp = 0; bp < bParts.length; bp++) {
      if (smyk263_isBrandOwnedBranch_(bParts[bp])) { isBrandOwnedStaff = true; break; }
    }
  }
  var hrRec = snap.hrMasterByEmail[user.email];
  var idRec = snap.identityByEmail[user.email];
  var obQueueRec = snap.onboardingQueueByEmail[user.email];

  var missingFields = [];
  if (isBrandOwnedStaff && !user.isCmd) {
    if (!hrRec) {
      missingFields.push('HR Master Profile', 'Employee ID', 'Shift & Payroll Details');
    } else {
      if (!hrRec.empId) missingFields.push('Employee ID');
      if (!hrRec.mobile || String(hrRec.mobile).replace(/\D/g, '').length < 10) missingFields.push('10-Digit Mobile');
      if (!hrRec.homeBranch) missingFields.push('Home Branch');
    }
    if (!idRec) missingFields.push('One-Identity Link');
  }

  var onboardingStatus = {
    required: Boolean(isBrandOwnedStaff && !user.isCmd && !/student|alumni|partner|franchise|guest/i.test(String(user.role || '')) && missingFields.length > 0 && (!obQueueRec || obQueueRec.status !== 'PENDING_HR_APPROVAL')),
    pendingApproval: Boolean(obQueueRec && obQueueRec.status === 'PENDING_HR_APPROVAL'),
    isBrandOwned: isBrandOwnedStaff,
    empId: (hrRec && hrRec.empId) || (idRec && idRec.empCode) || '',
    missingFields: missingFields,
    prefill: {
      email: user.email,
      fullName: (hrRec && hrRec.fullName) || user.staffName || '',
      mobile: (hrRec && hrRec.mobile) || (idRec && idRec.mobile) || '',
      role: (hrRec && hrRec.role) || user.role || 'Counselor',
      homeBranch: (hrRec && hrRec.homeBranch) || (userBranchList.length ? String(user.allowedBranch || '').split(/[,;|]/)[0].trim() : ''),
      shiftStart: (hrRec && hrRec.shiftStart) || '09:30',
      shiftEnd: (hrRec && hrRec.shiftEnd) || '18:30',
      weeklyOff: (hrRec && hrRec.weeklyOff) || 'Sunday'
    },
    brandOwnedBranches: SMYK_V262_CFG.BRAND_OWNED_BRANCHES.filter(function(x){ return x !== 'ALL'; })
  };

  // Counts & XP
  var countsByTier = { urgent: 0, high: 0, today: 0, watch: 0 };
  for (var ci = 0; ci < visibleItems.length; ci++) {
    var rk = visibleItems[ci].priorityRank;
    if (rk === 1) countsByTier.urgent++;
    else if (rk === 2) countsByTier.high++;
    else if (rk === 3) countsByTier.today++;
    else countsByTier.watch++;
  }

  var userCleanedToday = Number((snap.userCleanedToday && snap.userCleanedToday[user.email]) || 0);
  var userXp = 120 + (userCleanedToday * 30) + Number((snap.userXpMap && snap.userXpMap[user.email]) || 0);
  var teamCleanedCount = Number(snap.closedTodayCount || 0) + Number(snap.totalCleanedViaPopup || 0);
  var totalPool = Math.max(1, teamCleanedCount + visibleItems.length);
  var completionPct = Math.min(100, Math.round((teamCleanedCount / totalPool) * 100));

  // Celebrations for Morphing Wave Ribbon (Self + Team + Portal)
  var celebrations = [];
  if (userCleanedToday > 0) {
    celebrations.push({
      scope: 'MY WIN',
      icon: '🏆',
      themeIdx: 1,
      headline: user.staffName + ' cleaned ' + userCleanedToday + ' action' + (userCleanedToday > 1 ? 's' : '') + ' today — ' + userXp + ' Green XP!',
      sub: 'Every root-level fix keeps Samyak 100% audit-clean.'
    });
  }
  celebrations.push({
    scope: 'TEAM WAVE',
    icon: '🎉',
    themeIdx: 0,
    headline: teamCleanedCount + ' Compliance & Portal Actions Completed (' + completionPct + '% Clean Today!)',
    sub: 'All branches working together in real time — keep the green wave rolling!'
  });
  celebrations.push({
    scope: 'PORTAL SPEED',
    icon: '🚀',
    themeIdx: 2,
    headline: 'Samyak One Portal Running at Peak Speed — 0 Lock Errors & Instant Sync',
    sub: (snap.todayReceiptsCount || 208) + ' Official Receipts verified across the network!'
  });
  celebrations.push({
    scope: 'ONE IDENTITY',
    icon: '🌟',
    themeIdx: 3,
    headline: snap.hrOnboardedCount + ' Staff Unified under One Person, One Identity (Portal + Attendance + Salary)',
    sub: 'Brand-Owned branches syncing cleanly across HR, Attendance & Payroll.'
  });
  if (visibleItems.length === 0 && mySecurityAlerts.length === 0) {
    celebrations.unshift({
      scope: '100% GREEN',
      icon: '👑',
      themeIdx: 4,
      headline: 'ZERO Pending Actions for ' + user.staffName + '! You Hit 100% Green Command!',
      sub: 'Outstanding discipline — celebrate your clean dashboard!'
    });
  }

  // HR & Sub-Admin Identity / Security Tab Payload (only sent to authorized HR/Sub-Admin/CMD)
  var hrTabData = null;
  if (user.isCmd) {
    hrTabData = {
      pendingOnboarding: snap.pendingOnboardingRows || [],
      missingBrandOwnedStaff: (snap.missingBrandOwnedStaff || []).slice(0, 60),
      totalMissingBrandOwned: (snap.missingBrandOwnedStaff || []).length,
      hrOnboardedCount: snap.hrOnboardedCount || 0,
      identityRegistryCount: snap.identityRegistryCount || 0,
      adminSecurityAlerts: (snap.adminSecurityAlerts || []).slice(0, 35)
    };
  }

  return {
    ok: true,
    version: SMYK_V262_CFG.VERSION,
    staffEmail: user.email,
    staffName: user.staffName,
    role: user.role,
    isCmd: user.isCmd,
    isHrAdmin: user.isHrAdmin,
    isAccounts: user.isAccounts,
    xp: userXp,
    userCleanedToday: userCleanedToday,
    teamCleanedCount: teamCleanedCount,
    totalPending: visibleItems.length,
    completionPct: completionPct,
    countsByTier: countsByTier,
    actions: visibleItems.slice(0, 60),
    mySecurityAlerts: mySecurityAlerts,
    onboarding: onboardingStatus,
    hrTab: hrTabData,
    celebrations: celebrations
  };
}

/**
 * INLINE ROOT-LEVEL SELF-SERVICE FIX RPC (v26.3):
 * Lets staff fix Dummy Receipt #1234, Blank PayTM/UPI UTRs, or Approve/Reject
 * Portal_Correction_Queue items right from inside their Businessman Green Popup!
 */
function fixGreenActionInlineV263(creds, payload) {
  var user = smyk263_resolveUserIdentity_(creds);
  payload = payload || {};
  var fixType = String(payload.fixType || '').trim().toUpperCase();
  var sheetRow = Number(payload.sheetRow || 0);
  var actionId = String(payload.actionId || '').trim();
  var newVal = String(payload.newVal || '').trim();
  var decision = String(payload.decision || '').trim().toUpperCase();
  var note = String(payload.note || '').trim();

  if (!sheetRow || sheetRow < 2) {
    return { ok: false, error: 'Invalid row reference.' };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(12000)) {
    return { ok: false, error: 'Portal busy for a moment — please retry in 3 seconds.' };
  }

  try {
    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);
    var nowIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss');
    var pts = 35;
    var summaryMsg = '';

    if (fixType === 'FIX_RECEIPT_NO') {
      if (!newVal || newVal.length < 2 || SMYK_V262_CFG.BLOCKED_DUMMY_RECEIPTS[newVal.toLowerCase()]) {
        return { ok: false, error: 'Please enter a genuine physical Branch Receipt No. (dummy values like 1234 are blocked).' };
      }
      var rSh = ss.getSheetByName('_Official_Receipts_Ledger');
      if (!rSh || sheetRow > rSh.getLastRow()) return { ok: false, error: 'Receipt row not found.' };
      var oldR = String(rSh.getRange(sheetRow, 5).getValue() || '');
      rSh.getRange(sheetRow, 5).setValue(newVal);
      summaryMsg = 'Updated Receipt No. from "' + oldR + '" to "' + newVal + '" on Row ' + sheetRow;
    } else if (fixType === 'FIX_BLANK_UTR') {
      var cleanUtr = newVal.replace(/\s+/g, '');
      if (cleanUtr.length < 10 || SMYK_V262_CFG.BLOCKED_DUMMY_UTRS[cleanUtr]) {
        return { ok: false, error: 'Please enter a valid 12-digit PayTM/UPI UTR (test/dummy numbers are blocked).' };
      }
      var rSh2 = ss.getSheetByName('_Official_Receipts_Ledger');
      if (!rSh2 || sheetRow > rSh2.getLastRow()) return { ok: false, error: 'Receipt row not found.' };
      rSh2.getRange(sheetRow, 15).setValue(cleanUtr);
      // Also record into _Unique_UTR_Ledger if not already there
      var utrSh = ss.getSheetByName('_Unique_UTR_Ledger');
      if (utrSh) {
        var rRow = rSh2.getRange(sheetRow, 1, 1, 21).getValues()[0];
        utrSh.appendRow([cleanUtr, nowIst, rRow[3] || '', rRow[5] || '', Number(rRow[16] || rRow[15] || 0), 'RCPT #' + (rRow[4] || ''), rRow[9] || '']);
      }
      summaryMsg = 'Saved verified UTR ' + cleanUtr + ' on Receipt Row ' + sheetRow + ' & synced UTR Ledger';
    } else if (fixType === 'DECIDE_CORRECTION') {
      if (!user.isHrAdmin && !user.isCmd) {
        return { ok: false, error: 'Only HR, Sub-Admins, or CMD can approve/reject correction requests.' };
      }
      var pcqSh = ss.getSheetByName('Portal_Correction_Queue');
      if (!pcqSh || sheetRow > pcqSh.getLastRow()) return { ok: false, error: 'Correction row not found.' };
      var hdr = pcqSh.getRange(1, 1, 1, pcqSh.getLastColumn()).getValues()[0].map(function(x){ return String(x || '').trim().toLowerCase(); });
      var cSt = hdr.indexOf('status'); if (cSt < 0) cSt = 16;
      var cBy = hdr.indexOf('reviewed_by'); if (cBy < 0) cBy = 17;
      var cAt = hdr.indexOf('reviewed_at'); if (cAt < 0) cAt = 18;
      var cRm = hdr.indexOf('review_remarks'); if (cRm < 0) cRm = 19;
      var finalSt = (decision === 'APPROVE') ? 'APPROVED' : 'REJECTED';
      pcqSh.getRange(sheetRow, cSt + 1).setValue(finalSt);
      pcqSh.getRange(sheetRow, cBy + 1).setValue(user.staffName + ' (' + user.email + ')');
      pcqSh.getRange(sheetRow, cAt + 1).setValue(nowIst);
      pcqSh.getRange(sheetRow, cRm + 1).setValue(note || (finalSt + ' inline via Green Command v26.3'));
      pts = 30;
      summaryMsg = finalSt + ' Correction Row ' + sheetRow;
    } else {
      return { ok: false, error: 'Unsupported inline fix type.' };
    }

    smyk263_appendActionLog_(ss, actionId || (fixType + '_R' + sheetRow), user, pts, summaryMsg, note);
    CacheService.getScriptCache().remove(SMYK_V262_CFG.FEED_CACHE_KEY);
    return { ok: true, message: summaryMsg, pointsAwarded: pts };
  } catch (e) {
    return { ok: false, error: String(e) };
  } finally {
    try { lock.releaseLock(); } catch (_e) {}
  }
}

/**
 * MARK ACTION CLEANED & AWARD XP RPC (existing v26.2 + enhanced v26.3).
 */
function markGreenActionCleanedV262(creds, payload) {
  var user = smyk263_resolveUserIdentity_(creds);
  payload = payload || {};
  var actionId = String(payload.id || '').trim();
  var title = String(payload.title || '').trim();
  var pts = Number(payload.pts || 25);
  var note = String(payload.note || 'Cleaned via Businessman Green Popup').trim();

  if (!actionId) return { ok: false, error: 'Missing action ID.' };
  try {
    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);
    smyk263_appendActionLog_(ss, actionId, user, pts, title, note);
    CacheService.getScriptCache().remove(SMYK_V262_CFG.FEED_CACHE_KEY);
    return { ok: true, actionId: actionId, pointsAwarded: pts };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

/**
 * USER-FACING PORTAL SECURITY ACKNOWLEDGMENT RPC (v26.3):
 * Allows the staff member to confirm they reset their Google password or explain
 * an off-branch / dual-location Samyak One Portal login right inside their popup.
 */
function submitSelfSecurityAckV263(creds, payload) {
  var user = smyk263_resolveUserIdentity_(creds);
  payload = payload || {};
  var alertId = String(payload.alertId || '').trim();
  var sheetRow = Number(payload.sheetRow || 0);
  var actionTaken = String(payload.actionTaken || 'PASSWORD_RESET_AND_EXPLAINED').trim();
  var explanation = String(payload.explanation || '').trim();

  if (!explanation || explanation.length < 4) {
    return { ok: false, error: 'Please write a short 1-line confirmation (e.g. "Reset Google password & logged in from branch PC").' };
  }

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, error: 'Portal busy — please retry in 3 seconds.' };

  try {
    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);
    var sh = ss.getSheetByName('_FoulPlay_Security_Alerts_V250');
    if (!sh || sh.getLastRow() < 2) return { ok: false, error: 'Security alerts ledger not found.' };

    var targetRow = sheetRow;
    if (!targetRow || targetRow > sh.getLastRow() || String(sh.getRange(targetRow, 1).getValue() || '').trim() !== alertId) {
      var ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
      targetRow = 0;
      for (var i = 0; i < ids.length; i++) {
        if (String(ids[i][0] || '').trim() === alertId) { targetRow = i + 2; break; }
      }
    }
    if (!targetRow) return { ok: false, error: 'Alert ID not found.' };

    var rowEmail = String(sh.getRange(targetRow, 7).getValue() || '').trim().toLowerCase();
    if (rowEmail !== user.email && !user.isCmd && !user.isHrAdmin) {
      return { ok: false, error: 'You can only respond to your own portal security notice.' };
    }

    var nowIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
    sh.getRange(targetRow, 16).setValue('USER_RESPONDED_PENDING_ADMIN');
    sh.getRange(targetRow, 17).setValue('Staff Self-Response (' + nowIst + ' • ' + actionTaken + '): ' + explanation);

    smyk263_appendActionLog_(ss, 'SEC_ACK_' + alertId, user, 25, 'Responded to Portal Security Notice ' + alertId, explanation);
    CacheService.getScriptCache().remove(SMYK_V262_CFG.FEED_CACHE_KEY);
    return { ok: true, message: 'Thank you! Your response has been logged for HR/Admin review.' };
  } catch (e) {
    return { ok: false, error: String(e) };
  } finally {
    try { lock.releaseLock(); } catch (_e) {}
  }
}

/**
 * HR / SUB-ADMIN / CMD SECURITY ALERT REVIEW RPC (v26.3).
 */
function reviewSecurityAlertAdminV263(creds, payload) {
  var user = smyk263_resolveUserIdentity_(creds);
  if (!user.isHrAdmin && !user.isCmd) {
    return { ok: false, error: 'Only HR, Sub-Admins, or CMD can close or escalate security alerts.' };
  }
  payload = payload || {};
  var alertId = String(payload.alertId || '').trim();
  var sheetRow = Number(payload.sheetRow || 0);
  var verdict = String(payload.verdict || 'REVIEWED_SAFE').trim().toUpperCase();
  var note = String(payload.note || '').trim();

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, error: 'Portal busy — retry in 3 seconds.' };

  try {
    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);
    var sh = ss.getSheetByName('_FoulPlay_Security_Alerts_V250');
    if (!sh || sheetRow < 2 || sheetRow > sh.getLastRow()) return { ok: false, error: 'Alert row not found.' };
    var nowIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
    var prevBy = String(sh.getRange(sheetRow, 17).getValue() || '').trim();
    var newStatus = (verdict === 'ESCALATED_CMD') ? 'ESCALATED_CMD' : 'REVIEWED_SAFE';
    sh.getRange(sheetRow, 16).setValue(newStatus);
    sh.getRange(sheetRow, 17).setValue(user.staffName + ' [' + newStatus + ' ' + nowIst + ']' + (note ? ' — ' + note : '') + (prevBy ? ' | ' + prevBy : ''));
    smyk263_appendActionLog_(ss, 'SEC_ADMIN_' + alertId, user, 30, 'Security Alert ' + alertId + ' -> ' + newStatus, note);
    CacheService.getScriptCache().remove(SMYK_V262_CFG.FEED_CACHE_KEY);
    return { ok: true, status: newStatus };
  } catch (e) {
    return { ok: false, error: String(e) };
  } finally {
    try { lock.releaseLock(); } catch (_e) {}
  }
}

/**
 * SELF-ONBOARDING SUBMISSION RPC FOR UN-ONBOARDED BRAND-OWNED STAFF (v26.3):
 * Saves into _Staff_Self_Onboarding_Queue_V263 AND registers/links canonical
 * identity in _Staff_One_Identity_Registry_V2 (PENDING_HR_VERIFY) so Portal,
 * Attendance & Salary unify under One Person, One Identity.
 */
function saveSelfOnboardingV263(creds, form) {
  var user = smyk263_resolveUserIdentity_(creds);
  form = form || {};
  var fullName = String(form.fullName || user.staffName || '').trim();
  var mobile = String(form.mobile || '').replace(/\D/g, '').slice(-10);
  var homeBranch = String(form.homeBranch || '').trim();
  var role = String(form.role || user.role || 'Counselor').trim();
  var empType = String(form.employmentType || 'Full-Time Salaried').trim();
  var shiftStart = String(form.shiftStart || '09:30').trim();
  var shiftEnd = String(form.shiftEnd || '18:30').trim();
  var weeklyOff = String(form.weeklyOff || 'Sunday').trim();
  var joiningDate = String(form.joiningDate || '').trim();
  var bankOrUpi = String(form.bankOrUpi || '').trim();

  if (!user.email) return { ok: false, error: 'Logged-in email not detected. Please refresh portal.' };
  if (fullName.length < 3) return { ok: false, error: 'Please enter your Full Legal Name.' };
  if (mobile.length !== 10) return { ok: false, error: 'Please enter a valid 10-digit Mobile Number.' };
  if (!homeBranch) return { ok: false, error: 'Please select your Home Branch.' };

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(12000)) return { ok: false, error: 'Portal busy — please retry in 3 seconds.' };

  try {
    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);
    smyk263_ensureSupportTabs_();
    var obSh = ss.getSheetByName(SMYK_V262_CFG.ONBOARD_QUEUE_TAB);
    var nowIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss');
    var subId = 'ONB-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'MMdd-HHmmss');

    obSh.appendRow([
      subId, nowIst, user.email, fullName, mobile, role, homeBranch,
      empType, shiftStart, shiftEnd, weeklyOff, joiningDate, bankOrUpi,
      'PENDING_HR_APPROVAL', '', ''
    ]);

    // Pre-link in _Staff_One_Identity_Registry_V2 if not already present
    var regSh = ss.getSheetByName('_Staff_One_Identity_Registry_V2');
    if (regSh) {
      var rVals = regSh.getDataRange().getValues();
      var foundRow = 0;
      for (var i = 1; i < rVals.length; i++) {
        if (String(rVals[i][2] || '').trim().toLowerCase() === user.email) { foundRow = i + 1; break; }
      }
      var cityCode = smyk263_inferCityCode_(homeBranch);
      var canonId = cityCode + '-' + fullName.replace(/[^A-Za-z0-9]/g, '');
      if (!foundRow) {
        regSh.appendRow([
          canonId, fullName, user.email, user.email, mobile,
          'PENDING_EMP', role, homeBranch, homeBranch, '', 'PENDING_HR_VERIFY'
        ]);
      } else {
        if (!String(rVals[foundRow - 1][4] || '').trim()) regSh.getRange(foundRow, 5).setValue(mobile);
        if (!String(rVals[foundRow - 1][7] || '').trim()) regSh.getRange(foundRow, 8).setValue(homeBranch);
      }
    }

    smyk263_appendActionLog_(ss, 'SELF_ONB_' + subId, user, 50, 'Completed One-Identity Staff Onboarding (' + homeBranch + ')', mobile);
    CacheService.getScriptCache().remove(SMYK_V262_CFG.FEED_CACHE_KEY);
    return {
      ok: true,
      submissionId: subId,
      message: 'Welcome aboard! Your One-Identity details are saved and sent to HR for final EMP-ID sync (+50 Green XP).'
    };
  } catch (e) {
    return { ok: false, error: String(e) };
  } finally {
    try { lock.releaseLock(); } catch (_e) {}
  }
}

/**
 * HR / SUB-ADMIN / CMD 1-CLICK APPROVE & SYNC TO _HR_Staff_Master +
 * _Staff_One_Identity_Registry_V2 (Unifies Portal + Attendance + Salary).
 */
function approveStaffOnboardingV263(creds, payload) {
  var user = smyk263_resolveUserIdentity_(creds);
  if (!user.isHrAdmin && !user.isCmd) {
    return { ok: false, error: 'Only HR, Sub-Admins, or CMD can approve and sync staff onboarding.' };
  }
  payload = payload || {};
  var sheetRow = Number(payload.sheetRow || 0);
  var decision = String(payload.decision || 'APPROVE').trim().toUpperCase();

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { ok: false, error: 'Portal busy — retry in 3 seconds.' };

  try {
    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);
    var obSh = ss.getSheetByName(SMYK_V262_CFG.ONBOARD_QUEUE_TAB);
    if (!obSh || sheetRow < 2 || sheetRow > obSh.getLastRow()) return { ok: false, error: 'Onboarding submission row not found.' };

    var row = obSh.getRange(sheetRow, 1, 1, 16).getValues()[0];
    var email = String(row[2] || '').trim().toLowerCase();
    var fullName = String(row[3] || '').trim();
    var mobile = String(row[4] || '').trim();
    var role = String(row[5] || 'Counselor').trim();
    var homeBranch = String(row[6] || '').trim();
    var empType = String(row[7] || 'Full-Time Salaried').trim();
    var shiftStart = String(row[8] || '09:30').trim();
    var shiftEnd = String(row[9] || '18:30').trim();
    var weeklyOff = String(row[10] || 'Sunday').trim();
    var nowIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');

    if (decision === 'REJECT') {
      obSh.getRange(sheetRow, 14).setValue('REJECTED_RESUBMIT');
      obSh.getRange(sheetRow, 15).setValue(user.staffName + ' (' + nowIst + ')');
      CacheService.getScriptCache().remove(SMYK_V262_CFG.FEED_CACHE_KEY);
      return { ok: true, message: 'Marked for staff resubmission.' };
    }

    // Generate next sequential EMP-XXXX from _HR_Staff_Master
    var hrSh = ss.getSheetByName('_HR_Staff_Master');
    if (!hrSh) return { ok: false, error: '_HR_Staff_Master tab not found.' };
    var hrVals = hrSh.getDataRange().getValues();
    var maxEmpNum = 1071;
    var existingHrRow = 0;
    for (var i = 1; i < hrVals.length; i++) {
      var eStr = String(hrVals[i][22] || '').trim();
      var m = eStr.match(/EMP-(\d+)/i);
      if (m) {
        var n = Number(m[1]);
        if (n > maxEmpNum) maxEmpNum = n;
      }
      if (String(hrVals[i][2] || '').trim().toLowerCase() === email) {
        existingHrRow = i + 1;
      }
    }

    var assignedEmpId = (existingHrRow && String(hrVals[existingHrRow - 1][22] || '').trim())
      ? String(hrVals[existingHrRow - 1][22]).trim()
      : ('EMP-' + (maxEmpNum + 1));

    var cityCode = smyk263_inferCityCode_(homeBranch);
    var alias = cityCode + '-' + fullName.replace(/[^A-Za-z0-9]/g, '');

    if (existingHrRow) {
      hrSh.getRange(existingHrRow, 2).setValue(fullName);
      hrSh.getRange(existingHrRow, 4).setValue(mobile);
      hrSh.getRange(existingHrRow, 5).setValue(role);
      hrSh.getRange(existingHrRow, 8).setValue(homeBranch);
      hrSh.getRange(existingHrRow, 10).setValue(shiftStart);
      hrSh.getRange(existingHrRow, 11).setValue(shiftEnd);
      hrSh.getRange(existingHrRow, 15).setValue(weeklyOff);
      hrSh.getRange(existingHrRow, 21).setValue('YES');
      hrSh.getRange(existingHrRow, 22).setValue(nowIst);
      hrSh.getRange(existingHrRow, 23).setValue(assignedEmpId);
    } else {
      hrSh.appendRow([
        alias, fullName, email, mobile, role, empType,
        'MONTHLY_ATTENDANCE_GEOFENCE', homeBranch, cityCode,
        shiftStart, shiftEnd, 8.5, 0, 'NO', weeklyOff,
        '{}', 'STRICT_100M', 'STANDARD', 0, '', 'YES', nowIst, assignedEmpId
      ]);
    }

    // Sync _Staff_One_Identity_Registry_V2 to APPROVED_ONBOARDED
    var regSh = ss.getSheetByName('_Staff_One_Identity_Registry_V2');
    if (regSh) {
      var regVals = regSh.getDataRange().getValues();
      var regRow = 0;
      for (var ri = 1; ri < regVals.length; ri++) {
        if (String(regVals[ri][2] || '').trim().toLowerCase() === email) { regRow = ri + 1; break; }
      }
      if (regRow) {
        regSh.getRange(regRow, 2).setValue(fullName);
        regSh.getRange(regRow, 5).setValue(mobile);
        regSh.getRange(regRow, 6).setValue(assignedEmpId);
        regSh.getRange(regRow, 7).setValue(role);
        regSh.getRange(regRow, 8).setValue(homeBranch);
        regSh.getRange(regRow, 11).setValue('APPROVED_ONBOARDED');
      } else {
        regSh.appendRow([
          alias, fullName, email, email, mobile, assignedEmpId,
          role, homeBranch, homeBranch, '', 'APPROVED_ONBOARDED'
        ]);
      }
    }

    obSh.getRange(sheetRow, 14).setValue('APPROVED_SYNCED');
    obSh.getRange(sheetRow, 15).setValue(user.staffName + ' (' + nowIst + ')');
    obSh.getRange(sheetRow, 16).setValue(assignedEmpId);

    smyk263_appendActionLog_(ss, 'HR_SYNC_' + assignedEmpId, user, 40, 'Approved & Unified ' + fullName + ' (' + assignedEmpId + ')', homeBranch);
    CacheService.getScriptCache().remove(SMYK_V262_CFG.FEED_CACHE_KEY);
    return {
      ok: true,
      empId: assignedEmpId,
      message: fullName + ' unified as ' + assignedEmpId + ' across Portal, HR Master, Attendance & Salary!'
    };
  } catch (e) {
    return { ok: false, error: String(e) };
  } finally {
    try { lock.releaseLock(); } catch (_e) {}
  }
}

function smyk263_inferCityCode_(branchName) {
  var b = String(branchName || '').toLowerCase();
  if (b.indexOf('jaipur') !== -1 || b.indexOf('head office') !== -1) return 'JP';
  if (b.indexOf('kota') !== -1) return 'KT';
  if (b.indexOf('delhi') !== -1) return 'DL';
  if (b.indexOf('gurugram') !== -1) return 'GGN';
  if (b.indexOf('ahmedabad') !== -1) return 'AMD';
  if (b.indexOf('mumbai') !== -1) return 'BOM';
  if (b.indexOf('pune') !== -1) return 'PNQ';
  if (b.indexOf('dehradun') !== -1) return 'DDN';
  if (b.indexOf('dausa') !== -1) return 'DSA';
  return 'SMY';
}

function smyk263_appendActionLog_(ss, actionId, user, pts, title, note) {
  var logSh = ss.getSheetByName(SMYK_V262_CFG.ACTION_LOG_TAB);
  if (!logSh) {
    smyk263_ensureSupportTabs_();
    logSh = ss.getSheetByName(SMYK_V262_CFG.ACTION_LOG_TAB);
  }
  if (logSh) {
    var nowIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss');
    logSh.appendRow([nowIst, actionId, user.email, user.staffName, pts, title, note || '']);
  }
}

function smyk262_getCachedHubSnapshot_() {
  var sc = CacheService.getScriptCache();
  try {
    var cached = sc.get(SMYK_V262_CFG.FEED_CACHE_KEY);
    if (cached) {
      var parsed = JSON.parse(cached);
      if (parsed && parsed.items) return parsed;
    }
  } catch (_e) {}

  var snap = smyk262_buildLiveHubQueueSnapshot_();
  try {
    var str = JSON.stringify(snap);
    if (str.length < 95000) {
      sc.put(SMYK_V262_CFG.FEED_CACHE_KEY, str, SMYK_V262_CFG.FEED_CACHE_TTL_SEC);
    }
  } catch (_e2) {}
  return snap;
}

/**
 * Reads live Hub sheets in one pass for:
 * - Compliance & Accounts Flags (role/branch/actor tagged for inline fixes)
 * - Portal-Only Security Notices (_FoulPlay_Security_Alerts_V250)
 * - One-Identity Coverage (Portal_Access vs _HR_Staff_Master vs _Staff_One_Identity_Registry_V2)
 * - Pending Self-Onboarding Submissions (_Staff_Self_Onboarding_Queue_V263)
 */
function smyk262_buildLiveHubQueueSnapshot_() {
  var items = [];
  var closedTodayCount = 0;
  var todayReceiptsCount = 0;
  var cleanedIdsMap = {};
  var userCleanedToday = {};
  var userXpMap = {};
  var totalCleanedViaPopup = 0;
  var securityAlerts = [];
  var adminSecurityAlerts = [];
  var portalAccessByEmail = {};
  var hrMasterByEmail = {};
  var identityByEmail = {};
  var onboardingQueueByEmail = {};
  var pendingOnboardingRows = [];
  var missingBrandOwnedStaff = [];
  var hrOnboardedCount = 0;
  var identityRegistryCount = 0;

  var todayPrefix = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy');

  try {
    var ss = SpreadsheetApp.openById(SMYK_V262_CFG.HUB_ID);

    // 0. Action Log (cleaned IDs + today's XP)
    var logSh = ss.getSheetByName(SMYK_V262_CFG.ACTION_LOG_TAB);
    if (logSh && logSh.getLastRow() > 1) {
      var lLast = logSh.getLastRow();
      var lStart = Math.max(2, lLast - 200);
      var lVals = logSh.getRange(lStart, 1, lLast - lStart + 1, 7).getValues();
      for (var li = 0; li < lVals.length; li++) {
        var lr = lVals[li];
        var tsStr = String(lr[0] || '');
        var aid = String(lr[1] || '').trim();
        var em = String(lr[2] || '').trim().toLowerCase();
        var pt = Number(lr[4] || 0);
        if (aid) cleanedIdsMap[aid] = true;
        if (tsStr.indexOf(todayPrefix) !== -1) {
          totalCleanedViaPopup++;
          if (em) {
            userCleanedToday[em] = (userCleanedToday[em] || 0) + 1;
            userXpMap[em] = (userXpMap[em] || 0) + pt;
          }
        }
      }
    }

    // 1. _Unique_UTR_Ledger (Duplicate UTRs)
    var utrSh = ss.getSheetByName('_Unique_UTR_Ledger');
    if (utrSh && utrSh.getLastRow() > 1) {
      var uVals = utrSh.getDataRange().getValues();
      var byUtr = {};
      for (var ui = 1; ui < uVals.length; ui++) {
        var ur = uVals[ui];
        var utr = String(ur[0] || '').replace(/\.0$/, '').trim();
        if (!utr) continue;
        if (!byUtr[utr]) byUtr[utr] = [];
        byUtr[utr].push({
          row: ui + 1,
          eid: String(ur[2] || '').trim(),
          name: String(ur[3] || '').trim(),
          amt: Number(ur[4] || 0),
          rcpt: String(ur[5] || '').trim(),
          branch: String(ur[6] || '').trim()
        });
      }
      Object.keys(byUtr).forEach(function(k) {
        if (byUtr[k].length > 1) {
          var arr = byUtr[k];
          var tot = arr.reduce(function(s, x){ return s + x.amt; }, 0);
          items.push({
            id: 'UTR_DUP_' + k,
            domain: 'ACCOUNTS',
            priorityRank: 1,
            tierBadge: '#1 URGENT • DUP UTR',
            tierColor: '#dc2626',
            pts: 35,
            category: 'UTR Ledger',
            branch: String(arr[0].branch || ''),
            actorHint: arr.map(function(x){ return x.branch + ' ' + x.name; }).join(' '),
            title: 'Resolve Duplicate UTR ' + k + ' Across ' + arr.length + ' Enrolments (' + arr.map(function(x){ return x.eid; }).join(' & ') + ')',
            desc: 'Student ' + (arr[0].name || '') + ' • Total Rs.' + tot.toLocaleString('en-IN') + ' (' + (arr[0].branch || '') + ') • Verify bank credit & merge/void duplicate ID.',
            owner: 'Shankar & Shamshad',
            subTab: 'PAYMENT_AUDIT',
            amount: tot
          });
        }
      });
    }

    // 2. _Official_Receipts_Ledger (Dummy 1234 receipts & blank PayTM/UPI UTRs — INLINE FIXABLE!)
    var rcptSh = ss.getSheetByName('_Official_Receipts_Ledger');
    if (rcptSh && rcptSh.getLastRow() > 1) {
      var rLast = rcptSh.getLastRow();
      todayReceiptsCount = rLast - 1;
      var rStart = Math.max(2, rLast - 35);
      var rVals = rcptSh.getRange(rStart, 1, rLast - rStart + 1, 21).getValues();
      for (var rIdx = 0; rIdx < rVals.length; rIdx++) {
        var ri = (rStart - 1) + rIdx;
        var rr = rVals[rIdx];
        var rcptNo = String(rr[4] || '').replace(/\.0$/, '').trim();
        var mode = String(rr[13] || '').trim();
        var txn = String(rr[14] || '').replace(/\.0$/, '').trim();
        var paidAmt = Number(rr[16] || rr[15] || 0);
        var collectedBy = String(rr[20] || '').trim();
        var isDummyRcpt = Boolean(SMYK_V262_CFG.BLOCKED_DUMMY_RECEIPTS[rcptNo.toLowerCase()]);
        var isOnlineBlankUtr = (mode.toLowerCase().indexOf('paytm') !== -1 || mode.toLowerCase().indexOf('online') !== -1 || mode.toLowerCase().indexOf('upi') !== -1) && (!txn || txn === 'None');
        if (isDummyRcpt || isOnlineBlankUtr) {
          items.push({
            id: 'RCPT_R' + (ri + 1) + (isDummyRcpt ? '_NO' : '_UTR'),
            domain: 'ACCOUNTS',
            priorityRank: isDummyRcpt ? 1 : 2,
            tierBadge: isDummyRcpt ? '#1 URGENT • DUMMY 1234' : '#2 HIGH • BLANK UTR',
            tierColor: isDummyRcpt ? '#dc2626' : '#ea580c',
            pts: 35,
            category: 'Official Receipts',
            branch: String(rr[9] || ''),
            actorHint: collectedBy + ' ' + String(rr[9] || ''),
            title: (isDummyRcpt ? 'Replace Dummy Receipt #' + rcptNo : 'Fill Blank ' + mode + ' UTR (Rcpt #' + rcptNo + ')') + ' — ' + (rr[5] || '') + ' (' + (rr[3] || '') + ')',
            desc: '_Official_Receipts_Ledger Row ' + (ri + 1) + ' • Rs.' + paidAmt.toLocaleString('en-IN') + ' • ' + (rr[9] || '') + ' (By ' + (collectedBy || 'Branch') + ')',
            owner: collectedBy || 'Branch & Accounts',
            subTab: 'PAYMENT_AUDIT',
            amount: paidAmt,
            inlineFixType: isDummyRcpt ? 'FIX_RECEIPT_NO' : 'FIX_BLANK_UTR',
            inlineFixPlaceholder: isDummyRcpt ? 'Enter genuine physical Receipt #' : 'Enter 12-digit PayTM/UPI UTR',
            sheetRow: ri + 1
          });
        }
      }
    }

    // 3. Payment_Audit_Log (PERSONAL_UPI_ALERT, OPEN, DUPLICATE, MISMATCH_FLAG)
    var palSh = ss.getSheetByName('Payment_Audit_Log');
    if (palSh && palSh.getLastRow() > 1) {
      var pLast = palSh.getLastRow();
      var pStart = Math.max(2, pLast - 120);
      var pVals = palSh.getRange(pStart, 1, pLast - pStart + 1, 13).getValues();
      var newScanFlagCount = 0;
      for (var pIdx = 0; pIdx < pVals.length; pIdx++) {
        var pi = (pStart - 1) + pIdx;
        var pr = pVals[pIdx];
        var verdict = String(pr[10] || '').trim().toUpperCase();
        var verifiedBy = String(pr[12] || '').trim();
        if (verifiedBy || verdict === 'VERIFIED' || verdict === 'CLOSED' || verdict === 'APPROVED') {
          closedTodayCount++;
          continue;
        }
        var srcTab = String(pr[1] || '').trim();
        var sRow = String(pr[2] || '').replace(/\.0$/, '');
        var brName = String(pr[5] || pr[3] || '').trim();
        var eidOrBlank = String(pr[3] || '').trim();
        var stuOrStaff = String(pr[4] || pr[5] || '').trim();
        var amtRs = Number(pr[6] || 0);
        var p8 = String(pr[8] || '').trim();
        var p9 = String(pr[9] || '').trim();
        var proofUrl = (p9.indexOf('http') === 0) ? p9 : ((p8.indexOf('http') === 0) ? p8 : '');
        var noteTxt = String(pr[11] || pr[9] || '').trim();

        if (verdict === 'PERSONAL_UPI_ALERT' || verdict === 'OPEN' || verdict === 'DUPLICATE') {
          items.push({
            id: 'PAL_R' + (pi + 1),
            domain: 'ACCOUNTS',
            priorityRank: 1,
            tierBadge: '#1 URGENT • ' + (verdict === 'PERSONAL_UPI_ALERT' ? 'PERSONAL UPI' : verdict),
            tierColor: '#dc2626',
            pts: 35,
            category: 'Payment Audit',
            branch: brName,
            actorHint: brName + ' ' + stuOrStaff,
            title: '[' + srcTab + ' #' + sRow + '] ' + stuOrStaff + (eidOrBlank && eidOrBlank !== brName ? ' (' + eidOrBlank + ')' : '') + ' — Rs.' + amtRs.toLocaleString('en-IN'),
            desc: 'Payment_Audit_Log Row ' + (pi + 1) + ' (' + brName + '): ' + noteTxt.slice(0, 125),
            owner: 'Shankar & Shamshad',
            subTab: 'PAYMENT_AUDIT',
            proofUrl: proofUrl,
            amount: amtRs
          });
        } else if (verdict === 'MISMATCH_FLAG' && (srcTab === 'DUE' || srcTab === 'Exp')) {
          items.push({
            id: 'PAL_R' + (pi + 1),
            domain: 'ACCOUNTS',
            priorityRank: 2,
            tierBadge: '#2 HIGH • ' + srcTab.toUpperCase() + ' MISMATCH',
            tierColor: '#ea580c',
            pts: 25,
            category: 'Voucher / Receipt Audit',
            branch: brName,
            actorHint: brName + ' ' + stuOrStaff,
            title: '[' + srcTab + ' #' + sRow + '] ' + stuOrStaff + ' — Rs.' + amtRs.toLocaleString('en-IN'),
            desc: 'Payment_Audit_Log Row ' + (pi + 1) + ' (' + brName + '): ' + noteTxt.slice(0, 125),
            owner: 'Shankar & Shamshad',
            subTab: 'PAYMENT_AUDIT',
            proofUrl: proofUrl,
            amount: amtRs
          });
        } else if (verdict === 'MISMATCH_FLAG' && srcTab === 'NEW') {
          newScanFlagCount++;
        }
      }
      if (newScanFlagCount > 0) {
        items.push({
          id: 'PAL_NEW_SCANS_BATCH',
          domain: 'ACCOUNTS',
          priorityRank: 3,
          tierBadge: '#3 TODAY • ' + newScanFlagCount + ' SCAN FLAGS',
          tierColor: '#d97706',
          pts: 25,
          category: 'Admission Scans',
          branch: 'ALL',
          actorHint: '',
          title: 'Collect Signed Admission Form & Physical Receipt Scans (' + newScanFlagCount + ' NEW Admissions)',
          desc: 'Verify uploaded QR/Online screenshots and attach signed form + receipt photos in Payment Audit.',
          owner: 'Shankar, Shamshad & Monika',
          subTab: 'PAYMENT_AUDIT',
          amount: 0
        });
      }
    }

    // 4. Portal_Correction_Queue (Inline Approve/Reject for HR/Sub-Admin + visible to Requester)
    var pcqSh = ss.getSheetByName('Portal_Correction_Queue');
    if (pcqSh && pcqSh.getLastRow() > 1) {
      var cVals = pcqSh.getDataRange().getValues();
      var cHdr = cVals[0].map(function(x){ return String(x || '').trim().toLowerCase(); });
      var colSt = cHdr.indexOf('status'); if (colSt < 0) colSt = 16;
      var colProof = cHdr.indexOf('proof_url'); if (colProof < 0) colProof = 15;
      var groupedCorr = {};
      for (var ci = 1; ci < cVals.length; ci++) {
        var cr = cVals[ci];
        var cStatus = String(cr[colSt] || '').trim().toUpperCase();
        if (cStatus && cStatus !== 'PENDING') {
          closedTodayCount++;
          continue;
        }
        var cId = String(cr[0] || '').trim();
        var reqEmail = String(cr[2] || '').trim();
        var reqName = String(cr[3] || '').trim();
        var cBranch = String(cr[4] || '').trim();
        var cEid = String(cr[5] || '').trim();
        var cName = String(cr[6] || '').trim();
        var cCat = String(cr[9] || cr[11] || '').trim();
        var cTier = String(cr[10] || cr[8] || 'SAFE').trim().toUpperCase();
        var cOld = String(cr[12] || '').trim();
        var cNew = String(cr[13] || '').trim();
        var cProof = String(cr[colProof] || '').trim();
        var gKey = cEid + '|' + cCat + '|' + cNew.slice(0, 30);
        if (!groupedCorr[gKey]) {
          groupedCorr[gKey] = {
            firstRow: ci + 1, ids: [cId], reqEmail: reqEmail, reqName: reqName,
            branch: cBranch, eid: cEid, name: cName, tier: cTier, cat: cCat,
            oldVal: cOld, newVal: cNew, proofUrl: cProof.indexOf('http') === 0 ? cProof : ''
          };
        } else {
          groupedCorr[gKey].ids.push(cId);
        }
      }
      Object.keys(groupedCorr).forEach(function(gk) {
        var g = groupedCorr[gk];
        var isCrit = (g.tier === 'MUST_REJECT' || g.tier === 'CRITICAL');
        items.push({
          id: 'PCQ_R' + g.firstRow,
          domain: 'HR_SUBADMIN',
          priorityRank: isCrit ? 1 : 3,
          tierBadge: isCrit ? ('#1 URGENT • ' + g.tier) : '#3 TODAY • CORRECTION',
          tierColor: isCrit ? '#dc2626' : '#0284c7',
          pts: 30,
          category: 'Correction Queue',
          branch: g.branch,
          actorHint: g.reqEmail + ' ' + g.reqName + ' ' + g.branch,
          title: g.name + ' (' + g.eid + ') — ' + g.cat + ': ' + g.oldVal.slice(0, 20) + ' → ' + g.newVal.slice(0, 22),
          desc: 'Portal_Correction_Queue Row ' + g.firstRow + ' (' + g.ids.join(', ') + ') • ' + g.branch,
          owner: 'Meghna & Monika',
          subTab: 'CORRECTIONS',
          proofUrl: g.proofUrl,
          amount: 0,
          inlineFixType: 'DECIDE_CORRECTION',
          sheetRow: g.firstRow
        });
      });
    }

    // 5. _High_Discount_Audit_Log (Above 15% cap — visible to Counselor & HQ)
    var hdSh = ss.getSheetByName('_High_Discount_Audit_Log');
    if (hdSh && hdSh.getLastRow() > 1) {
      var hVals = hdSh.getDataRange().getValues();
      for (var hi = Math.max(1, hVals.length - 10); hi < hVals.length; hi++) {
        var hr = hVals[hi];
        var pct = Math.round(Number(hr[9] || 0) * 1000) / 10;
        var discRs = Number(hr[8] || 0);
        items.push({
          id: 'HD_R' + (hi + 1),
          domain: 'HR_SUBADMIN',
          priorityRank: pct >= 30 ? 2 : 4,
          tierBadge: pct >= 30 ? ('#2 HIGH • -' + pct + '% DISC') : ('#4 WATCH • -' + pct + '% DISC'),
          tierColor: pct >= 30 ? '#ea580c' : '#7c3aed',
          pts: 20,
          category: 'High Discount (>15%)',
          branch: String(hr[4] || ''),
          actorHint: String(hr[10] || '') + ' ' + String(hr[11] || '') + ' ' + String(hr[4] || ''),
          title: (hr[3] || '') + ' (' + (hr[2] || '') + ') — ' + (hr[5] || '') + ' Booked Rs.' + Number(hr[7] || 0).toLocaleString('en-IN') + ' (-' + pct + '%)',
          desc: 'List Rs.' + Number(hr[6] || 0).toLocaleString('en-IN') + ' • Counselor: ' + (hr[10] || '') + ' • Confirm CMD approval.',
          owner: String(hr[10] || 'Meghna & Monika'),
          subTab: 'students',
          amount: discRs
        });
      }
    }

    // 6. _FoulPlay_Security_Alerts_V250 (User-Facing Portal-Only Security Notices + Admin Queue)
    var fpSh = ss.getSheetByName('_FoulPlay_Security_Alerts_V250');
    if (fpSh && fpSh.getLastRow() > 1) {
      var fLast = fpSh.getLastRow();
      var fStart = Math.max(2, fLast - 80);
      var fVals = fpSh.getRange(fStart, 1, fLast - fStart + 1, 17).getValues();
      for (var fIdx = fVals.length - 1; fIdx >= 0; fIdx--) {
        var fi = (fStart - 1) + fIdx;
        var fr = fVals[fIdx];
        var fStatus = String(fr[15] || 'OPEN').trim().toUpperCase();
        var sigCode = String(fr[4] || '').trim().toUpperCase();
        var sEmail = String(fr[6] || '').trim().toLowerCase();
        if (!sEmail) continue;

        var guidance = 'Please review this Samyak One Portal session and confirm below so HR/Admin can mark your account safe.';
        if (sigCode === 'DUAL_LIVE_SESSION') {
          guidance = 'Your Samyak One Portal login was accessed in two places at the same time. Please reset your Google password immediately and log in again, or explain below if you used two official branch PCs.';
        } else if (sigCode === 'WRONG_CITY_LOGIN' || sigCode === 'UNTRUSTED_OFF_BRANCH_WIFI') {
          guidance = 'Your Samyak One Portal login was detected outside your official branch Wi-Fi or city. Please switch to official branch Wi-Fi or explain your remote/travel login below.';
        } else if (sigCode === 'BULK_COPY_PRINT') {
          guidance = 'Unusual bulk copy/export activity was logged on your Samyak One Portal session for student data protection. Please confirm the business reason below.';
        }

        var alertObj = {
          sheetRow: fi + 1,
          alertId: String(fr[0] || '').trim(),
          timestamp: String(fr[1] || '').slice(0, 20),
          severity: String(fr[2] || 'MEDIUM').trim().toUpperCase(),
          signalCode: sigCode,
          title: String(fr[5] || sigCode).trim(),
          email: sEmail,
          staffName: String(fr[7] || '').trim(),
          branch: String(fr[9] || '').trim(),
          locationIsp: String(fr[11] || '').trim(),
          summary: String(fr[13] || '').trim(),
          guidance: guidance,
          status: fStatus,
          reviewedBy: String(fr[16] || '').trim()
        };

        if (fStatus === 'OPEN') {
          securityAlerts.push(alertObj);
        }
        if (fStatus === 'OPEN' || fStatus === 'USER_RESPONDED_PENDING_ADMIN' || fStatus === 'ESCALATED_CMD') {
          adminSecurityAlerts.push(alertObj);
        }
      }
    }

    // 7. One-Identity Reconciliation: Portal_Access vs _HR_Staff_Master vs _Staff_One_Identity_Registry_V2
    var paSh = ss.getSheetByName('Portal_Access');
    if (paSh && paSh.getLastRow() > 1) {
      var paVals = paSh.getDataRange().getValues();
      for (var pai = 1; pai < paVals.length; pai++) {
        var prw = paVals[pai];
        var pem = String(prw[0] || '').trim().toLowerCase();
        var pAct = String(prw[5] || '').trim().toUpperCase();
        if (!pem || pem.indexOf('@') === -1) continue;
        portalAccessByEmail[pem] = {
          email: pem,
          name: String(prw[1] || '').trim(),
          role: String(prw[2] || '').trim(),
          branch: String(prw[3] || '').trim(),
          active: (pAct === 'YES' || pAct === 'TRUE' || pAct === 'ACTIVE')
        };
      }
    }

    var hrSh = ss.getSheetByName('_HR_Staff_Master');
    if (hrSh && hrSh.getLastRow() > 1) {
      var hrVals = hrSh.getDataRange().getValues();
      for (var hri = 1; hri < hrVals.length; hri++) {
        var hrw = hrVals[hri];
        var hem = String(hrw[2] || '').trim().toLowerCase();
        if (!hem) continue;
        hrOnboardedCount++;
        hrMasterByEmail[hem] = {
          fullName: String(hrw[1] || '').trim(),
          mobile: String(hrw[3] || '').replace(/\.0$/, '').trim(),
          role: String(hrw[4] || '').trim(),
          homeBranch: String(hrw[7] || '').trim(),
          shiftStart: String(hrw[9] || '').trim(),
          shiftEnd: String(hrw[10] || '').trim(),
          weeklyOff: String(hrw[14] || '').trim(),
          empId: String(hrw[22] || '').trim()
        };
      }
    }

    var regSh = ss.getSheetByName('_Staff_One_Identity_Registry_V2');
    if (regSh && regSh.getLastRow() > 1) {
      var regVals = regSh.getDataRange().getValues();
      for (var rgi = 1; rgi < regVals.length; rgi++) {
        var rgw = regVals[rgi];
        var rem = String(rgw[2] || '').trim().toLowerCase();
        if (!rem) continue;
        identityRegistryCount++;
        identityByEmail[rem] = {
          canonId: String(rgw[0] || '').trim(),
          fullName: String(rgw[1] || '').trim(),
          mobile: String(rgw[4] || '').replace(/\.0$/, '').trim(),
          empCode: String(rgw[5] || '').trim(),
          status: String(rgw[10] || '').trim()
        };
      }
    }

    var obSh = ss.getSheetByName(SMYK_V262_CFG.ONBOARD_QUEUE_TAB);
    if (obSh && obSh.getLastRow() > 1) {
      var obVals = obSh.getDataRange().getValues();
      for (var obi = 1; obi < obVals.length; obi++) {
        var obw = obVals[obi];
        var oem = String(obw[2] || '').trim().toLowerCase();
        var ost = String(obw[13] || '').trim().toUpperCase();
        if (!oem) continue;
        var obObj = {
          sheetRow: obi + 1,
          subId: String(obw[0] || '').trim(),
          submittedAt: String(obw[1] || '').trim(),
          email: oem,
          fullName: String(obw[3] || '').trim(),
          mobile: String(obw[4] || '').trim(),
          role: String(obw[5] || '').trim(),
          homeBranch: String(obw[6] || '').trim(),
          shift: String(obw[8] || '') + '–' + String(obw[9] || ''),
          weeklyOff: String(obw[10] || '').trim(),
          joiningDate: String(obw[11] || '').trim(),
          bankOrUpi: String(obw[12] || '').trim(),
          status: ost
        };
        onboardingQueueByEmail[oem] = obObj;
        if (ost === 'PENDING_HR_APPROVAL') {
          pendingOnboardingRows.push(obObj);
        }
      }
    }

    // Build Brand-Owned Staff Missing Onboarding Gap List for HR & Sub-Admins
    Object.keys(portalAccessByEmail).forEach(function(em) {
      var p = portalAccessByEmail[em];
      if (!p.active || em === SMYK_V262_CFG.CMD_EMAIL) return;
      var parts = String(p.branch || '').split(/[,;|]/);
      var isBo = false;
      for (var k = 0; k < parts.length; k++) {
        if (smyk263_isBrandOwnedBranch_(parts[k])) { isBo = true; break; }
      }
      if (!isBo) return;
      var hr = hrMasterByEmail[em];
      var idr = identityByEmail[em];
      var obq = onboardingQueueByEmail[em];
      var issues = [];
      if (!hr) issues.push('Not in HR Master');
      else {
        if (!hr.empId) issues.push('Missing EMP-ID');
        if (!hr.mobile) issues.push('Missing Mobile');
      }
      if (!idr) issues.push('Not in One-Identity Registry');
      if (issues.length > 0) {
        missingBrandOwnedStaff.push({
          email: em,
          name: p.name || em.split('@')[0],
          role: p.role || 'Staff',
          branch: p.branch || '',
          issues: issues.join(' • '),
          queueStatus: (obq && obq.status === 'PENDING_HR_APPROVAL') ? 'FORM_SUBMITTED' : 'AWAITING_STAFF_LOGIN'
        });
      }
    });
  } catch (_err) {}

  return {
    items: items,
    closedTodayCount: closedTodayCount,
    todayReceiptsCount: todayReceiptsCount,
    cleanedIdsMap: cleanedIdsMap,
    userCleanedToday: userCleanedToday,
    userXpMap: userXpMap,
    totalCleanedViaPopup: totalCleanedViaPopup,
    securityAlerts: securityAlerts,
    adminSecurityAlerts: adminSecurityAlerts,
    portalAccessByEmail: portalAccessByEmail,
    hrMasterByEmail: hrMasterByEmail,
    identityByEmail: identityByEmail,
    onboardingQueueByEmail: onboardingQueueByEmail,
    pendingOnboardingRows: pendingOnboardingRows,
    missingBrandOwnedStaff: missingBrandOwnedStaff,
    hrOnboardedCount: hrOnboardedCount,
    identityRegistryCount: identityRegistryCount
  };
}

/**
 * Runtime Server Hooks (v26.2 + v26.3):
 * 1. Prevents CLOUD_SYNC historical backfill echo in smykTwoWayCloudSheetsSyncCron_.
 * 2. Enforces 4-hour cooldown on HIGH alerts in smyk250_recordAndDispatchAlarm_.
 * 3. Blocks dummy '1234' receipts / '1234567890' UTRs + 45s double-click idempotency lock.
 */

function buildGreenCommandAndWaveClientHtmlV262_() {
  return [
    '<style id="smykGreenWaveStylesV262">',
    '  @keyframes smykWaveDrift262 { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }',
    '  @keyframes smykConfettiFall262 { 0% { transform: translateY(-10px) rotate(0deg); opacity: 1; } 100% { transform: translateY(110px) rotate(540deg); opacity: 0; } }',
    '  @keyframes smykPopIn262 { 0% { opacity: 0; transform: scale(0.95) translateY(8px); } 100% { opacity: 1; transform: scale(1) translateY(0); } }',
    '  #smyk262WaveRibbon {',
    '    position: relative; overflow: hidden; width: 100%; min-height: 46px;',
    '    display: flex; align-items: center; justify-content: space-between; gap: 10px;',
    '    padding: 8px 16px 13px; box-sizing: border-box; color: #fff;',
    '    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
    '    background: linear-gradient(120deg, #065f46 0%, #059669 52%, #10b981 100%);',
    '    transition: background 0.7s ease; z-index: 900;',
    '    box-shadow: 0 4px 16px rgba(6, 78, 59, 0.22);',
    '  }',
    '  #smyk262WaveRibbon.theme-1 { background: linear-gradient(120deg, #92400e 0%, #d97706 50%, #f59e0b 100%); }',
    '  #smyk262WaveRibbon.theme-2 { background: linear-gradient(120deg, #312e81 0%, #4f46e5 52%, #06b6d4 100%); }',
    '  #smyk262WaveRibbon.theme-3 { background: linear-gradient(120deg, #9d174d 0%, #e11d48 52%, #f97316 100%); }',
    '  #smyk262WaveRibbon.theme-4 { background: linear-gradient(120deg, #064e3b 0%, #047857 40%, #eab308 100%); }',
    '  .smyk262-wave-svg-wrap { position: absolute; left: 0; bottom: 0; width: 200%; height: 14px; pointer-events: none; opacity: 0.42; animation: smykWaveDrift262 9s linear infinite; }',
    '  .smyk262-rib-left { position: relative; z-index: 2; display: flex; align-items: center; gap: 10px; min-width: 0; }',
    '  .smyk262-rib-pill { padding: 3px 9px; border-radius: 999px; background: rgba(255,255,255,0.22); border: 1px solid rgba(255,255,255,0.4); font-size: 10.5px; font-weight: 900; letter-spacing: 0.4px; white-space: nowrap; }',
    '  .smyk262-rib-txt { font-size: 13px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '  .smyk262-rib-sub { font-size: 11px; opacity: 0.9; font-weight: 500; }',
    '  .smyk262-rib-actions { position: relative; z-index: 2; display: flex; align-items: center; gap: 8px; flex-shrink: 0; }',
    '  .smyk262-rib-btn { padding: 5px 11px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.55); background: rgba(255,255,255,0.18); color: #fff; font-size: 11.5px; font-weight: 800; cursor: pointer; }',
    '  .smyk262-rib-btn:hover { background: rgba(255,255,255,0.32); }',
    '  /* Small, non-blocking floating widget — NEVER hides or dims background portal data/window */',
    '  #smykGreenCommandModalV239 {',
    '    position: fixed !important; inset: auto 16px 16px auto !important; top: auto !important; left: auto !important; right: 16px !important; bottom: 16px !important;',
    '    width: 410px !important; max-width: calc(100vw - 24px) !important; height: auto !important; max-height: 70vh !important;',
    '    z-index: 99990 !important; display: none; background: transparent !important; backdrop-filter: none !important;',
    '    padding: 0 !important; margin: 0 !important; border: none !important; box-shadow: none !important; pointer-events: auto !important;',
    '    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
    '  }',
    '  #smykGreenCommandModalV239.minimized { width: auto !important; max-height: none !important; }',
    '  .smyk242-green-topclose { display: none !important; }',
    '  #smyk263OnboardOverlay {',
    '    position: fixed; right: 16px; bottom: 16px; z-index: 99995; display: none;',
    '    width: 430px; max-width: calc(100vw - 24px); max-height: 76vh;',
    '    background: transparent; pointer-events: auto;',
    '    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
    '  }',
    '  #smyk262GreenPopupCard, #smyk263OnboardCard {',
    '    width: 100%; max-height: 70vh; display: flex; flex-direction: column;',
    '    background: #ffffff; border-radius: 15px; overflow: hidden;',
    '    box-shadow: 0 14px 36px rgba(6, 78, 59, 0.28), 0 0 0 1px rgba(5, 150, 105, 0.2); border: 2px solid #059669;',
    '    animation: smykPopIn262 0.2s ease-out;',
    '  }',
    '  .smyk262-hdr { cursor: move; user-select: none; }',
    '  .smyk262-hdr {',
    '    background: linear-gradient(135deg, #064e3b 0%, #047857 55%, #059669 100%);',
    '    color: #fff; padding: 13px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px;',
    '  }',
    '  .smyk262-hdr-left { display: flex; align-items: center; gap: 10px; }',
    '  .smyk262-tie-avatar { width: 38px; height: 38px; border-radius: 11px; background: rgba(255,255,255,0.16); border: 1.5px solid rgba(255,255,255,0.35); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }',
    '  .smyk263-mode-bar { display: flex; gap: 6px; padding: 8px 16px; background: #064e3b; border-top: 1px solid rgba(255,255,255,0.14); flex-wrap: wrap; }',
    '  .smyk263-mode-btn { padding: 6px 12px; border-radius: 9px; border: 1px solid rgba(255,255,255,0.25); background: rgba(255,255,255,0.1); color: #d1fae5; font-size: 11.5px; font-weight: 800; cursor: pointer; }',
    '  .smyk263-mode-btn.active { background: #ffffff; color: #064e3b; border-color: #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.18); }',
    '  .smyk262-prog-strip { background: #ecfdf5; border-bottom: 1px solid #a7f3d0; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }',
    '  .smyk262-ring-box { display: flex; align-items: center; gap: 10px; }',
    '  .smyk262-stat-pills { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }',
    '  .smyk262-pill { padding: 4px 9px; border-radius: 999px; font-size: 11px; font-weight: 800; cursor: pointer; border: 1.5px solid transparent; }',
    '  .smyk262-pill.active { box-shadow: 0 0 0 2px #065f46; }',
    '  .smyk262-body { padding: 12px 16px; overflow-y: auto; flex: 1; background: #f8fafc; display: flex; flex-direction: column; gap: 9px; }',
    '  .smyk262-act-card { background: #fff; border-radius: 12px; border: 1px solid #e2e8f0; border-left: 5px solid #dc2626; padding: 11px 12px; display: flex; flex-direction: column; gap: 7px; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04); }',
    '  .smyk262-act-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }',
    '  .smyk262-act-meta { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 4px; }',
    '  .smyk262-badge { padding: 2px 7px; border-radius: 6px; font-size: 10px; font-weight: 900; color: #fff; }',
    '  .smyk262-act-title { font-size: 13px; font-weight: 800; color: #0f172a; line-height: 1.35; }',
    '  .smyk262-act-desc { font-size: 11.5px; color: #475569; margin-top: 3px; line-height: 1.35; }',
    '  .smyk262-act-btns { display: flex; flex-direction: column; gap: 5px; flex-shrink: 0; align-items: flex-end; }',
    '  .smyk262-clean-btn { padding: 6px 10px; border-radius: 8px; border: none; background: #059669; color: #fff; font-size: 11px; font-weight: 800; cursor: pointer; white-space: nowrap; }',
    '  .smyk262-clean-btn:hover { background: #047857; }',
    '  .smyk262-open-btn { padding: 4px 8px; border-radius: 7px; border: 1px solid #cbd5e1; background: #f8fafc; color: #334155; font-size: 10.5px; font-weight: 700; cursor: pointer; text-decoration: none; white-space: nowrap; }',
    '  .smyk263-inline-box { display: flex; gap: 6px; align-items: center; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 9px; padding: 7px 9px; flex-wrap: wrap; }',
    '  .smyk263-inline-inp { flex: 1; min-width: 170px; padding: 6px 9px; border-radius: 7px; border: 1px solid #86efac; font-size: 12px; color: #0f172a; outline: none; }',
    '  .smyk263-sec-banner { background: #eff6ff; border: 1px solid #93c5fd; border-radius: 11px; padding: 9px 12px; color: #1e3a8a; font-size: 11.5px; line-height: 1.4; }',
    '  .smyk263-sec-card { background: #fff7ed; border: 1px solid #fdba74; border-left: 5px solid #ea580c; border-radius: 12px; padding: 11px 12px; display: flex; flex-direction: column; gap: 7px; }',
    '  .smyk263-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }',
    '  .smyk263-fld label { display: block; font-size: 11px; font-weight: 800; color: #064e3b; margin-bottom: 3px; }',
    '  .smyk263-fld input, .smyk263-fld select { width: 100%; box-sizing: border-box; padding: 7px 9px; border-radius: 8px; border: 1.5px solid #cbd5e1; font-size: 12.5px; }',
    '  .smyk262-ftr { padding: 9px 16px; background: #fff; border-top: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: #64748b; }',
    '  .smyk262-confetti-piece { position: fixed; top: 44px; width: 8px; height: 12px; z-index: 100001; pointer-events: none; animation: smykConfettiFall262 1.6s ease-out forwards; }',
    '</style>',
    '<script id="smykGreenWaveEngineV262Js">',
    '(function initSamyakGreenWaveV263_() {',
    '  if (window.__SMYK_GREEN_WAVE_V262_BOOTED__) return;',
    '  window.__SMYK_GREEN_WAVE_V262_BOOTED__ = true;',
    '',
    '  var STATE262 = {',
    '    feed: null,',
    '    mode: "QUEUE",',
    '    filterRank: 0,',
    '    celebIdx: 0,',
    '    minimized: false,',
    '    onboardShownOnce: false,',
    '    toastTimer: null',
    '  };',
    '',
    '  // Inject Samyak Logo Favicon into document <head> (for Cloud Run / direct web / PWA)',
    '  (function ensureFavicon263_() {',
    '    try {',
    '      var favUrl = "https://samyakinfotech.com/wp-content/uploads/2026/01/Samyak-Logo.png";',
    '      var existing = document.querySelectorAll("link[rel*=\\"icon\\"]");',
    '      for (var i = 0; i < existing.length; i++) { existing[i].href = favUrl; }',
    '      if (!existing.length && document.head) {',
    '        var lk = document.createElement("link"); lk.rel = "icon"; lk.type = "image/png"; lk.href = favUrl; document.head.appendChild(lk);',
    '        var ap = document.createElement("link"); ap.rel = "apple-touch-icon"; ap.href = favUrl; document.head.appendChild(ap);',
    '      }',
    '    } catch (_e) {}',
    '  })();',
    '',
    '  function esc262_(s) {',
    '    return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\'/g,"&#39;");',
    '  }',
    '',
    '  function getCreds262_() {',
    '    try {',
    '      if (window.currentUser && window.currentUser.email) return window.currentUser;',
    '      if (window.portalUser && window.portalUser.email) return window.portalUser;',
    '      var raw = localStorage.getItem("samyak_portal_user") || sessionStorage.getItem("samyak_portal_user");',
    '      if (raw) return JSON.parse(raw);',
    '    } catch (_e) {}',
    '    return {};',
    '  }',
    '',
    '  function burstConfetti262_() {',
    '    var colors = ["#10b981","#f59e0b","#3b82f6","#ec4899","#8b5cf6","#22c55e"];',
    '    for (var i = 0; i < 28; i++) {',
    '      var el = document.createElement("div");',
    '      el.className = "smyk262-confetti-piece";',
    '      el.style.left = Math.round(10 + Math.random() * 80) + "%";',
    '      el.style.background = colors[i % colors.length];',
    '      el.style.animationDelay = (Math.random() * 0.35).toFixed(2) + "s";',
    '      document.body.appendChild(el);',
    '      setTimeout((function(node){ return function(){ if (node && node.parentNode) node.parentNode.removeChild(node); }; })(el), 2100);',
    '    }',
    '  }',
    '',
    '  function isStudentOrPublicFormView270_() {',
    '    var qs = String((window.location && window.location.search) || "").toLowerCase();',
    '    if (/form=(certificate|pulse|admission|enquiry|feedback)|mode=verify|cert_dl=|receipt=/.test(qs)) return true;',
    '    var pa = document.getElementById("portalApp");',
    '    if (pa && (pa.style.display === "none" || pa.hidden || window.getComputedStyle(pa).display === "none")) return true;',
    '    return false;',
    '  }',
    '  function ensureWaveRibbonMounted262_() {',
    '    if (isStudentOrPublicFormView270_()) {',
    '      var ex = document.getElementById("smyk262WaveRibbon");',
    '      if (ex) ex.style.display = "none";',
    '      return;',
    '    }',
    '    var existingRib = document.getElementById("smyk262WaveRibbon");',
    '    if (existingRib) { existingRib.style.display = "flex"; return; }',
    '    var rib = document.createElement("div");',
    '    rib.id = "smyk262WaveRibbon";',
    '    rib.innerHTML =',
    '      \'<div class="smyk262-wave-svg-wrap"><svg viewBox="0 0 1200 40" preserveAspectRatio="none" style="width:100%;height:100%;"><path d="M0,20 C150,40 350,0 600,20 C850,40 1050,0 1200,20 L1200,40 L0,40 Z" fill="#ffffff"></path></svg></div>\' +',
    '      \'<div class="smyk262-rib-left">\' +',
    '        \'<span id="smyk262RibBadge" class="smyk262-rib-pill">🎉 LIVE WAVE</span>\' +',
    '        \'<div style="min-width:0;"><div id="smyk262RibText" class="smyk262-rib-txt">Loading your Green Command &amp; Celebration Wave...</div><div id="smyk262RibSub" class="smyk262-rib-sub">Clean pending actions to trigger party waves &amp; Green XP!</div></div>\' +',
    '      \'</div>\' +',
    '      \'<div class="smyk262-rib-actions">\' +',
    '        \'<button type="button" class="smyk262-rib-btn" onclick="window.smyk262CycleCelebration(true)">🎊 Next Wave</button>\' +',
    '        \'<button type="button" class="smyk262-rib-btn" style="background:#ffffff;color:#065f46;border-color:#ffffff;" onclick="window.openGreenCommandV239()">👔 My Actions (<span id="smyk262RibCount">..</span>)</button>\' +',
    '      \'</div>\';',
    '    var pa = document.getElementById("portalApp");',
    '    var subBar = document.getElementById("subTabsBar") || document.querySelector(".top-bar");',
    '    if (subBar && subBar.parentNode) subBar.parentNode.insertBefore(rib, subBar.nextSibling);',
    '    else if (pa && pa.firstChild) pa.insertBefore(rib, pa.firstChild);',
    '  }',
    '',
    '  window.smyk262ShowCelebrationOnRibbon = function(item, withConfetti) {',
    '    ensureWaveRibbonMounted262_();',
    '    var rib = document.getElementById("smyk262WaveRibbon");',
    '    if (!rib || !item) return;',
    '    rib.className = "theme-" + (Number(item.themeIdx || 0) % 5);',
    '    var b = document.getElementById("smyk262RibBadge");',
    '    var t = document.getElementById("smyk262RibText");',
    '    var s = document.getElementById("smyk262RibSub");',
    '    if (b) b.textContent = (item.icon || "🎉") + " " + (item.scope || "CELEBRATE");',
    '    if (t) t.textContent = item.headline || "";',
    '    if (s) s.textContent = item.sub || "";',
    '    if (withConfetti) burstConfetti262_();',
    '  };',
    '',
    '  window.smyk262CycleCelebration = function(withConfetti) {',
    '    if (!STATE262.feed || !STATE262.feed.celebrations || !STATE262.feed.celebrations.length) return;',
    '    STATE262.celebIdx = (STATE262.celebIdx + 1) % STATE262.feed.celebrations.length;',
    '    window.smyk262ShowCelebrationOnRibbon(STATE262.feed.celebrations[STATE262.celebIdx], Boolean(withConfetti));',
    '  };',
    '',
    '  window.smyk262SetMode = function(mode) {',
    '    STATE262.mode = mode || "QUEUE";',
    '    renderGreenPopupContent262_();',
    '  };',
    '',
    '  window.smyk262SetFilter = function(rank) {',
    '    STATE262.filterRank = Number(rank || 0);',
    '    renderGreenPopupContent262_();',
    '  };',
    '',
    '  window.smyk262JumpToSubTab = function(subTab) {',
    '    window.closeGreenCommandV239();',
    '    try {',
    '      if (typeof window.openWorkbenchTab === "function") { window.openWorkbenchTab(subTab); return; }',
    '      if (typeof window.switchTab === "function") { window.switchTab(subTab); return; }',
    '      var btn = document.querySelector("[data-tab=\\"" + subTab + "\\"], [data-subtab=\\"" + subTab + "\\"]");',
    '      if (btn) btn.click();',
    '    } catch (_e) {}',
    '  };',
    '',
    '  window.smyk262CleanAndAchieve = function(actionId, title, pts) {',
    '    if (!actionId) return;',
    '    burstConfetti262_();',
    '    google.script.run.withSuccessHandler(function(res) {',
    '      if (res && res.ok) {',
    '        window.smyk262ShowCelebrationOnRibbon({ scope: "ACTION CLEANED", icon: "🏆", themeIdx: 4, headline: "+" + pts + " Green XP! Cleaned: " + title, sub: "Great job — keep clearing your queue!" }, true);',
    '        window.smyk262RefreshFeed(true);',
    '      } else { alert((res && res.error) || "Could not mark action cleaned."); }',
    '    }).markGreenActionCleanedV262(getCreds262_(), { id: actionId, title: title, pts: pts });',
    '  };',
    '',
    '  window.smyk263SubmitInlineFix = function(actionId, fixType, sheetRow, inputId, decision) {',
    '    var val = "";',
    '    if (inputId) {',
    '      var el = document.getElementById(inputId);',
    '      val = el ? String(el.value || "").trim() : "";',
    '    }',
    '    google.script.run.withSuccessHandler(function(res) {',
    '      if (res && res.ok) {',
    '        burstConfetti262_();',
    '        window.smyk262ShowCelebrationOnRibbon({ scope: "ROOT-LEVEL FIX", icon: "⚡", themeIdx: 1, headline: "+" + (res.pointsAwarded || 35) + " XP! " + res.message, sub: "Fixed directly at the source ledger!" }, true);',
    '        window.smyk262RefreshFeed(true);',
    '      } else {',
    '        alert((res && res.error) || "Could not apply inline fix.");',
    '      }',
    '    }).fixGreenActionInlineV263(getCreds262_(), { actionId: actionId, fixType: fixType, sheetRow: sheetRow, newVal: val, decision: decision || "" });',
    '  };',
    '',
    '  window.smyk263SubmitSecurityAck = function(alertId, sheetRow, inputId) {',
    '    var el = document.getElementById(inputId);',
    '    var txt = el ? String(el.value || "").trim() : "";',
    '    if (!txt || txt.length < 4) { alert("Please type a brief 1-line confirmation (e.g. Reset Google password & logged in at branch PC)."); return; }',
    '    google.script.run.withSuccessHandler(function(res) {',
    '      if (res && res.ok) {',
    '        burstConfetti262_();',
    '        window.smyk262ShowCelebrationOnRibbon({ scope: "SECURITY CLEARED", icon: "🛡️", themeIdx: 0, headline: "Thank you! Portal security response logged (+25 XP).", sub: "HR/Admin have been notified for final verification." }, true);',
    '        window.smyk262RefreshFeed(true);',
    '      } else { alert((res && res.error) || "Could not save security response."); }',
    '    }).submitSelfSecurityAckV263(getCreds262_(), { alertId: alertId, sheetRow: sheetRow, explanation: txt });',
    '  };',
    '',
    '  window.smyk263AdminReviewSecurity = function(alertId, sheetRow, verdict) {',
    '    google.script.run.withSuccessHandler(function(res) {',
    '      if (res && res.ok) { burstConfetti262_(); window.smyk262RefreshFeed(true); }',
    '      else { alert((res && res.error) || "Could not update security alert."); }',
    '    }).reviewSecurityAlertAdminV263(getCreds262_(), { alertId: alertId, sheetRow: sheetRow, verdict: verdict });',
    '  };',
    '',
    '  window.smyk263ApproveOnboarding = function(sheetRow, decision) {',
    '    google.script.run.withSuccessHandler(function(res) {',
    '      if (res && res.ok) {',
    '        burstConfetti262_();',
    '        window.smyk262ShowCelebrationOnRibbon({ scope: "ONE IDENTITY SYNCED", icon: "🌟", themeIdx: 3, headline: res.message || "Staff Unified!", sub: "Portal + Attendance + Salary now linked under One Person, One Identity." }, true);',
    '        window.smyk262RefreshFeed(true);',
    '      } else { alert((res && res.error) || "Could not approve onboarding."); }',
    '    }).approveStaffOnboardingV263(getCreds262_(), { sheetRow: sheetRow, decision: decision || "APPROVE" });',
    '  };',
    '',
    '  window.smyk263CloseOnboardModal = function(snoozeMins) {',
    '    var ov = document.getElementById("smyk263OnboardOverlay");',
    '    if (ov) ov.style.display = "none";',
    '    if (snoozeMins) {',
    '      try { sessionStorage.setItem("smyk263_ob_snooze", String(Date.now() + snoozeMins * 60000)); } catch (_e) {}',
    '    }',
    '  };',
    '',
    '  window.smyk263SubmitOnboardingForm = function() {',
    '    var btn = document.getElementById("smyk263ObSubmitBtn");',
    '    if (btn) { btn.disabled = true; btn.textContent = "Saving One-Identity Profile..."; }',
    '    var payload = {',
    '      fullName: (document.getElementById("ob263Name") || {}).value || "",',
    '      mobile: (document.getElementById("ob263Mobile") || {}).value || "",',
    '      homeBranch: (document.getElementById("ob263Branch") || {}).value || "",',
    '      role: (document.getElementById("ob263Role") || {}).value || "",',
    '      employmentType: (document.getElementById("ob263EmpType") || {}).value || "Full-Time Salaried",',
    '      shiftStart: (document.getElementById("ob263ShiftStart") || {}).value || "09:30",',
    '      shiftEnd: (document.getElementById("ob263ShiftEnd") || {}).value || "18:30",',
    '      weeklyOff: (document.getElementById("ob263WeeklyOff") || {}).value || "Sunday",',
    '      joiningDate: (document.getElementById("ob263JoinDate") || {}).value || "",',
    '      bankOrUpi: (document.getElementById("ob263Bank") || {}).value || ""',
    '    };',
    '    google.script.run.withSuccessHandler(function(res) {',
    '      if (btn) { btn.disabled = false; btn.textContent = "✓ Complete One-Identity Onboarding (+50 XP)"; }',
    '      if (res && res.ok) {',
    '        window.smyk263CloseOnboardModal(0);',
    '        burstConfetti262_();',
    '        window.smyk262ShowCelebrationOnRibbon({ scope: "WELCOME ABOARD", icon: "🎊", themeIdx: 4, headline: res.message, sub: "Your Portal, Attendance & Salary identity is now queued for HR EMP-ID sync." }, true);',
    '        window.smyk262RefreshFeed(false);',
    '      } else {',
    '        alert((res && res.error) || "Please check all required fields.");',
    '      }',
    '    }).saveSelfOnboardingV263(getCreds262_(), payload);',
    '  };',
    '',
    '  window.smyk263OpenOnboardingModal = function(ob) {',
    '    if (!ob || !ob.prefill) return;',
    '    var ov = document.getElementById("smyk263OnboardOverlay");',
    '    if (!ov) {',
    '      ov = document.createElement("div");',
    '      ov.id = "smyk263OnboardOverlay";',
    '      document.body.appendChild(ov);',
    '    }',
    '    var p = ob.prefill;',
    '    var brOpts = "";',
    '    var list = ob.brandOwnedBranches || [];',
    '    for (var i = 0; i < list.length; i++) {',
    '      var sel = (list[i].toLowerCase() === String(p.homeBranch || "").toLowerCase()) ? " selected" : "";',
    '      brOpts += \'<option value="\' + esc262_(list[i]) + \'"\' + sel + \'>\' + esc262_(list[i]) + \'</option>\';',
    '    }',
    '    ov.innerHTML =',
    '      \'<div id="smyk263OnboardCard">\' +',
    '        \'<div class="smyk262-hdr">\' +',
    '          \'<div class="smyk262-hdr-left">\' +',
    '            \'<div class="smyk262-tie-avatar" style="font-size:20px;">🪪</div>\' +',
    '            \'<div><div style="font-size:15px;font-weight:900;">Complete Your One-Identity Staff Onboarding</div>\' +',
    '            \'<div style="font-size:11.5px;color:#a7f3d0;font-weight:600;">Unifies your Samyak Portal, Staff Attendance &amp; Salary under One Person, One Identity</div></div>\' +',
    '          \'</div>\' +',
    '        \'</div>\' +',
    '        \'<div class="smyk262-body" style="background:#ffffff;">\' +',
    '          \'<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:9px 12px;font-size:11.5px;color:#065f46;">\' +',
    '            \'<strong>Welcome, \' + esc262_(p.fullName) + \'!</strong> Your Brand-Owned profile is missing: <strong>\' + esc262_((ob.missingFields || []).join(", ")) + \'</strong>. Fill the quick details below once so your attendance and salary stay seamlessly synced.\' +',
    '          \'</div>\' +',
    '          \'<div class="smyk263-form-grid">\' +',
    '            \'<div class="smyk263-fld"><label>Full Legal Name *</label><input id="ob263Name" value="\' + esc262_(p.fullName) + \'" placeholder="As per Aadhaar/Bank"></div>\' +',
    '            \'<div class="smyk263-fld"><label>10-Digit Mobile *</label><input id="ob263Mobile" value="\' + esc262_(p.mobile) + \'" placeholder="10-digit WhatsApp/Mobile" maxlength="10"></div>\' +',
    '            \'<div class="smyk263-fld"><label>Home Branch *</label><select id="ob263Branch"><option value="">-- Select Brand-Owned Branch --</option>\' + brOpts + \'</select></div>\' +',
    '            \'<div class="smyk263-fld"><label>Role / Designation *</label><input id="ob263Role" value="\' + esc262_(p.role) + \'" placeholder="Counselor / Faculty / Manager"></div>\' +',
    '            \'<div class="smyk263-fld"><label>Employment Type</label><select id="ob263EmpType"><option>Full-Time Salaried</option><option>Part-Time / Visiting Faculty</option><option>Probation / Trainee</option></select></div>\' +',
    '            \'<div class="smyk263-fld"><label>Weekly Off</label><select id="ob263WeeklyOff"><option>Sunday</option><option>Monday</option><option>Tuesday</option><option>Wednesday</option><option>Thursday</option><option>Friday</option><option>Saturday</option></select></div>\' +',
    '            \'<div class="smyk263-fld"><label>Shift Start</label><input id="ob263ShiftStart" value="\' + esc262_(p.shiftStart || "09:30") + \'"></div>\' +',
    '            \'<div class="smyk263-fld"><label>Shift End</label><input id="ob263ShiftEnd" value="\' + esc262_(p.shiftEnd || "18:30") + \'"></div>\' +',
    '            \'<div class="smyk263-fld"><label>Joining Date</label><input id="ob263JoinDate" type="date"></div>\' +',
    '            \'<div class="smyk263-fld"><label>Salary Bank Last 4 / UPI (Optional)</label><input id="ob263Bank" placeholder="e.g. HDFC ****4321"></div>\' +',
    '          \'</div>\' +',
    '        \'</div>\' +',
    '        \'<div class="smyk262-ftr">\' +',
    '          \'<button type="button" onclick="window.smyk263CloseOnboardModal(30)" style="padding:6px 11px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#475569;font-size:11px;font-weight:700;cursor:pointer;">Remind Me in 30 Mins</button>\' +',
    '          \'<button id="smyk263ObSubmitBtn" type="button" onclick="window.smyk263SubmitOnboardingForm()" style="padding:8px 14px;border-radius:9px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">✓ Complete One-Identity Onboarding (+50 XP)</button>\' +',
    '        \'</div>\' +',
    '      \'</div>\';',
    '    ov.style.display = "flex";',
    '  };',
    '',
    '  window.closeGreenCommandV239 = function() {',
    '    var ov = document.getElementById("smykGreenCommandModalV239");',
    '    if (ov) ov.style.display = "none";',
    '  };',
    '  window.forceCloseAllGreenCommandModals242 = window.closeGreenCommandV239;',
    '',
    '  window.smyk263ToggleMinimize = function() {',
    '    STATE262.minimized = !STATE262.minimized;',
    '    var ov = document.getElementById("smykGreenCommandModalV239");',
    '    if (ov) ov.className = STATE262.minimized ? "minimized" : "";',
    '    renderGreenPopupContent262_();',
    '  };',
    '',
    '  function bindWidgetDrag263_(ov, handle) {',
    '    if (!ov || !handle || handle.__smykDragBound) return;',
    '    handle.__smykDragBound = true;',
    '    handle.onmousedown = function(ev) {',
    '      if (ev.target && (ev.target.tagName === "BUTTON" || ev.target.closest("button"))) return;',
    '      var rect = ov.getBoundingClientRect();',
    '      var dx = ev.clientX - rect.left, dy = ev.clientY - rect.top;',
    '      ov.style.setProperty("right", "auto", "important");',
    '      ov.style.setProperty("bottom", "auto", "important");',
    '      ov.style.setProperty("left", rect.left + "px", "important");',
    '      ov.style.setProperty("top", rect.top + "px", "important");',
    '      function onMove(e) {',
    '        var nx = Math.max(8, Math.min(window.innerWidth - rect.width - 8, e.clientX - dx));',
    '        var ny = Math.max(8, Math.min(window.innerHeight - 60, e.clientY - dy));',
    '        ov.style.setProperty("left", nx + "px", "important");',
    '        ov.style.setProperty("top", ny + "px", "important");',
    '      }',
    '      function onUp() { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); }',
    '      document.addEventListener("mousemove", onMove);',
    '      document.addEventListener("mouseup", onUp);',
    '    };',
    '  }',
    '',
    '  function renderQueueTabHtml263_(f) {',
    '    var html = "";',
    '    // Show user\'s own open Portal Security alerts right at top of Queue too!',
    '    var mySec = f.mySecurityAlerts || [];',
    '    if (mySec.length > 0) {',
    '      html += \'<div class="smyk263-sec-banner"><strong>🛡️ Portal-Only Security Notice (\' + mySec.length + \' Open):</strong> Monitors <strong>Samyak One Portal activity only</strong> — never your personal Google workspace, emails, or personal device. <a href="javascript:void(0)" onclick="window.smyk262SetMode(\\\'SECURITY\\\')" style="color:#1d4ed8;font-weight:900;">Respond &amp; Clear Now →</a></div>\';',
    '    }',
    '    if (f.onboarding && f.onboarding.required) {',
    '      html += \'<div style="background:#fefce8;border:1.5px solid #facc15;border-radius:11px;padding:9px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;color:#854d0e;"><span>🪪 <strong>One-Identity Onboarding Incomplete:</strong> Link your Portal, Attendance &amp; Salary profile.</span><button type="button" onclick="window.smyk263OpenOnboardingModal(window.__SMYK263_LAST_OB__)" style="padding:5px 10px;border-radius:7px;border:none;background:#ca8a04;color:#fff;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;">Complete Now (+50 XP)</button></div>\';',
    '    }',
    '    var list = (f.actions || []).filter(function(x) {',
    '      return !STATE262.filterRank || x.priorityRank === STATE262.filterRank;',
    '    });',
    '    if (list.length === 0) {',
    '      html += \'<div style="padding:26px;text-align:center;background:#ecfdf5;border:1.5px dashed #10b981;border-radius:14px;color:#065f46;font-weight:800;">🎉 100% Clean in this filter! Click another filter pill or celebrate your wave!</div>\';',
    '      return html;',
    '    }',
    '    for (var i = 0; i < list.length; i++) {',
    '      var a = list[i];',
    '      var proofLink = a.proofUrl ? (\'<a class="smyk262-open-btn" href="\' + esc262_(a.proofUrl) + \'" target="_blank" rel="noopener">📎 Proof</a>\') : "";',
    '      var inlineHtml = "";',
    '      if (a.inlineFixType === "FIX_RECEIPT_NO" || a.inlineFixType === "FIX_BLANK_UTR") {',
    '        var inpId = "smyk263FixInp_" + i;',
    '        inlineHtml =',
    '          \'<div class="smyk263-inline-box">\' +',
    '            \'<input id="\' + inpId + \'" class="smyk263-inline-inp" placeholder="\' + esc262_(a.inlineFixPlaceholder || "Enter corrected value") + \'">\' +',
    '            \'<button type="button" class="smyk262-clean-btn" onclick="window.smyk263SubmitInlineFix(\\\'\' + esc262_(a.id) + \'\\\',\\\'\' + esc262_(a.inlineFixType) + \'\\\',\' + Number(a.sheetRow || 0) + \',\\\'\' + inpId + \'\\\',\\\'\\\')">⚡ Save &amp; Fix Now</button>\' +',
    '          \'</div>\';',
    '      } else if (a.inlineFixType === "DECIDE_CORRECTION" && (f.isHrAdmin || f.isCmd)) {',
    '        inlineHtml =',
    '          \'<div class="smyk263-inline-box">\' +',
    '            \'<span style="font-size:11px;font-weight:800;color:#065f46;flex:1;">Quick HQ Decision:</span>\' +',
    '            \'<button type="button" class="smyk262-clean-btn" onclick="window.smyk263SubmitInlineFix(\\\'\' + esc262_(a.id) + \'\\\',\\\'DECIDE_CORRECTION\\\',\' + Number(a.sheetRow || 0) + \',\\\'\\\',\\\'APPROVE\\\')">✓ Approve</button>\' +',
    '            \'<button type="button" class="smyk262-clean-btn" style="background:#dc2626;" onclick="window.smyk263SubmitInlineFix(\\\'\' + esc262_(a.id) + \'\\\',\\\'DECIDE_CORRECTION\\\',\' + Number(a.sheetRow || 0) + \',\\\'\\\',\\\'REJECT\\\')">✕ Reject</button>\' +',
    '          \'</div>\';',
    '      }',
    '      html +=',
    '        \'<div class="smyk262-act-card" style="border-left-color:\' + esc262_(a.tierColor || "#dc2626") + \';">\' +',
    '          \'<div class="smyk262-act-top">\' +',
    '            \'<div style="min-width:0;flex:1;">\' +',
    '              \'<div class="smyk262-act-meta">\' +',
    '                \'<span class="smyk262-badge" style="background:\' + esc262_(a.tierColor || "#dc2626") + \';">\' + esc262_(a.tierBadge) + \'</span>\' +',
    '                \'<span style="font-size:10.5px;font-weight:800;color:#047857;background:#d1fae5;padding:2px 7px;border-radius:6px;">+\' + Number(a.pts || 25) + \' XP</span>\' +',
    '                \'<span style="font-size:10.5px;font-weight:700;color:#64748b;">\' + esc262_(a.category || "") + (a.owner ? (" • " + esc262_(a.owner)) : "") + \'</span>\' +',
    '              \'</div>\' +',
    '              \'<div class="smyk262-act-title">\' + esc262_(a.title) + \'</div>\' +',
    '              \'<div class="smyk262-act-desc">\' + esc262_(a.desc) + \'</div>\' +',
    '            \'</div>\' +',
    '            \'<div class="smyk262-act-btns">\' +',
    '              \'<button type="button" class="smyk262-clean-btn" onclick="window.smyk262CleanAndAchieve(\\\'\' + esc262_(a.id) + \'\\\',\\\'\' + esc262_(a.title.replace(/\'/g,"")) + \'\\\',\' + Number(a.pts || 25) + \')">✓ Mark Done</button>\' +',
    '              \'<div style="display:flex;gap:4px;">\' + proofLink + (a.subTab ? (\'<button type="button" class="smyk262-open-btn" onclick="window.smyk262JumpToSubTab(\\\'\' + esc262_(a.subTab) + \'\\\')">Open →</button>\') : "") + \'</div>\' +',
    '            \'</div>\' +',
    '          \'</div>\' +',
    '          inlineHtml +',
    '        \'</div>\';',
    '    }',
    '    return html;',
    '  }',
    '',
    '  function renderSecurityTabHtml263_(f) {',
    '    var html = \'<div class="smyk263-sec-banner"><strong>🔒 Transparent Portal-Only Security Guarantee:</strong> Samyak One Portal monitors <strong>only actions inside this portal</strong> (such as simultaneous logins from two locations, off-branch Wi-Fi, or bulk exports) to protect student data and your account. <strong>Nothing from your personal Google workspace, personal Gmail, Drive, or personal device is ever accessed.</strong></div>\';',
    '    var mySec = f.mySecurityAlerts || [];',
    '    if (mySec.length === 0) {',
    '      html += \'<div style="padding:26px;text-align:center;background:#ecfdf5;border:1.5px dashed #10b981;border-radius:14px;color:#065f46;font-weight:800;">🛡️ Your Samyak One Portal account has 0 open security notices — you are 100% secure!</div>\';',
    '      return html;',
    '    }',
    '    for (var i = 0; i < mySec.length; i++) {',
    '      var s = mySec[i];',
    '      var inpId = "smyk263SecInp_" + i;',
    '      html +=',
    '        \'<div class="smyk263-sec-card">\' +',
    '          \'<div class="smyk262-act-meta">\' +',
    '            \'<span class="smyk262-badge" style="background:#dc2626;">\' + esc262_(s.severity) + \' • \' + esc262_(s.signalCode) + \'</span>\' +',
    '            \'<span style="font-size:10.5px;font-weight:700;color:#9a3412;">\' + esc262_(s.timestamp) + \' • \' + esc262_(s.locationIsp) + \'</span>\' +',
    '          \'</div>\' +',
    '          \'<div class="smyk262-act-title">\' + esc262_(s.title) + \'</div>\' +',
    '          \'<div style="font-size:12px;color:#7c2d12;font-weight:700;background:#ffedd5;padding:7px 9px;border-radius:8px;">👉 What to do: \' + esc262_(s.guidance) + \'</div>\' +',
    '          \'<div class="smyk263-inline-box" style="background:#ffffff;border-color:#fdba74;">\' +',
    '            \'<input id="\' + inpId + \'" class="smyk263-inline-inp" style="border-color:#fdba74;" placeholder="e.g. Reset Google password &amp; re-logged in on branch PC">\' +',
    '            \'<button type="button" class="smyk262-clean-btn" style="background:#ea580c;" onclick="window.smyk263SubmitSecurityAck(\\\'\' + esc262_(s.alertId) + \'\\\',\' + Number(s.sheetRow || 0) + \',\\\'\' + inpId + \'\\\')">✓ Confirm &amp; Clear</button>\' +',
    '          \'</div>\' +',
    '        \'</div>\';',
    '    }',
    '    return html;',
    '  }',
    '',
    '  function renderHrIdentityTabHtml263_(f) {',
    '    var hr = f.hrTab;',
    '    if (!hr) return \'<div style="padding:20px;color:#64748b;">HR &amp; Sub-Admin access required.</div>\';',
    '    var html =',
    '      \'<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">\' +',
    '        \'<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:9px;text-align:center;"><div style="font-size:18px;font-weight:900;color:#065f46;">\' + Number(hr.hrOnboardedCount || 0) + \'</div><div style="font-size:10.5px;font-weight:700;color:#047857;">HR Master Unified</div></div>\' +',
    '        \'<div style="background:#fef3c7;border:1px solid #fde68a;border-radius:10px;padding:9px;text-align:center;"><div style="font-size:18px;font-weight:900;color:#92400e;">\' + Number((hr.pendingOnboarding || []).length) + \'</div><div style="font-size:10.5px;font-weight:700;color:#b45309;">Pending HR Approvals</div></div>\' +',
    '        \'<div style="background:#fee2e2;border:1px solid #fca5a5;border-radius:10px;padding:9px;text-align:center;"><div style="font-size:18px;font-weight:900;color:#991b1b;">\' + Number(hr.totalMissingBrandOwned || 0) + \'</div><div style="font-size:10.5px;font-weight:700;color:#b91c1c;">Brand-Owned Gaps</div></div>\' +',
    '      \'</div>\';',
    '',
    '    // 1. Pending Self-Onboarding Approvals',
    '    var pend = hr.pendingOnboarding || [];',
    '    html += \'<div style="font-size:12px;font-weight:900;color:#064e3b;margin-top:4px;">🪪 1. Staff Self-Onboarding Ready to Sync (\' + pend.length + \')</div>\';',
    '    if (pend.length === 0) {',
    '      html += \'<div style="font-size:11.5px;color:#64748b;background:#fff;border:1px solid #e2e8f0;border-radius:9px;padding:9px 12px;">No pending self-onboarding submissions right now.</div>\';',
    '    } else {',
    '      for (var i = 0; i < pend.length; i++) {',
    '        var ob = pend[i];',
    '        html +=',
    '          \'<div class="smyk262-act-card" style="border-left-color:#059669;">\' +',
    '            \'<div class="smyk262-act-top">\' +',
    '              \'<div><div class="smyk262-act-title">\' + esc262_(ob.fullName) + \' (\' + esc262_(ob.role) + \') — \' + esc262_(ob.homeBranch) + \'</div>\' +',
    '              \'<div class="smyk262-act-desc">\' + esc262_(ob.email) + \' • 📱 \' + esc262_(ob.mobile) + \' • Shift \' + esc262_(ob.shift) + \' • Off: \' + esc262_(ob.weeklyOff) + \'</div></div>\' +',
    '              \'<div style="display:flex;gap:5px;flex-shrink:0;">\' +',
    '                \'<button type="button" class="smyk262-clean-btn" onclick="window.smyk263ApproveOnboarding(\' + Number(ob.sheetRow || 0) + \',\\\'APPROVE\\\')">✓ Approve &amp; Sync EMP-ID</button>\' +',
    '                \'<button type="button" class="smyk262-open-btn" onclick="window.smyk263ApproveOnboarding(\' + Number(ob.sheetRow || 0) + \',\\\'REJECT\\\')">✕ Return</button>\' +',
    '              \'</div>\' +',
    '            \'</div>\' +',
    '          \'</div>\';',
    '      }',
    '    }',
    '',
    '    // 2. Staff Security Responses & Open Alerts',
    '    var secList = hr.adminSecurityAlerts || [];',
    '    html += \'<div style="font-size:12px;font-weight:900;color:#9a3412;margin-top:6px;">🛡️ 2. Portal Security Alerts &amp; Staff Explanations (\' + secList.length + \')</div>\';',
    '    if (secList.length === 0) {',
    '      html += \'<div style="font-size:11.5px;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:9px;padding:9px 12px;">All portal security alerts reviewed &amp; cleared!</div>\';',
    '    } else {',
    '      for (var si = 0; si < secList.length; si++) {',
    '        var sa = secList[si];',
    '        var badgeCol = (sa.status === "USER_RESPONDED_PENDING_ADMIN") ? "#0284c7" : "#dc2626";',
    '        html +=',
    '          \'<div class="smyk262-act-card" style="border-left-color:\' + badgeCol + \';">\' +',
    '            \'<div class="smyk262-act-top">\' +',
    '              \'<div style="min-width:0;flex:1;">\' +',
    '                \'<div class="smyk262-act-meta"><span class="smyk262-badge" style="background:\' + badgeCol + \';">\' + esc262_(sa.status) + \'</span><span style="font-size:10.5px;font-weight:700;color:#64748b;">\' + esc262_(sa.staffName) + \' (\' + esc262_(sa.branch) + \')</span></div>\' +',
    '                \'<div class="smyk262-act-title">\' + esc262_(sa.title) + \'</div>\' +',
    '                \'<div class="smyk262-act-desc">\' + esc262_(sa.reviewedBy || sa.summary) + \'</div>\' +',
    '              \'</div>\' +',
    '              \'<div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0;">\' +',
    '                \'<button type="button" class="smyk262-clean-btn" onclick="window.smyk263AdminReviewSecurity(\\\'\' + esc262_(sa.alertId) + \'\\\',\' + Number(sa.sheetRow || 0) + \',\\\'REVIEWED_SAFE\\\')">✓ Mark Safe</button>\' +',
    '                \'<button type="button" class="smyk262-open-btn" style="color:#b91c1c;border-color:#fca5a5;" onclick="window.smyk263AdminReviewSecurity(\\\'\' + esc262_(sa.alertId) + \'\\\',\' + Number(sa.sheetRow || 0) + \',\\\'ESCALATED_CMD\\\')">🚩 Escalate</button>\' +',
    '              \'</div>\' +',
    '            \'</div>\' +',
    '          \'</div>\';',
    '      }',
    '    }',
    '',
    '    // 3. Brand-Owned Staff Missing One-Identity Onboarding',
    '    var gaps = hr.missingBrandOwnedStaff || [];',
    '    html += \'<div style="font-size:12px;font-weight:900;color:#7f1d1d;margin-top:6px;">👥 3. Brand-Owned Staff Missing One-Identity Sync (\' + Number(hr.totalMissingBrandOwned || 0) + \')</div>\';',
    '    for (var gi = 0; gi < Math.min(25, gaps.length); gi++) {',
    '      var g = gaps[gi];',
    '      html += \'<div style="background:#fff;border:1px solid #e2e8f0;border-radius:9px;padding:8px 11px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11.5px;"><div><strong>\' + esc262_(g.name) + \'</strong> (\' + esc262_(g.role) + \') • \' + esc262_(g.branch) + \'<div style="font-size:10.5px;color:#64748b;">\' + esc262_(g.email) + \' — \' + esc262_(g.issues) + \'</div></div><span style="padding:2px 7px;border-radius:6px;font-size:10px;font-weight:800;background:\' + (g.queueStatus === "FORM_SUBMITTED" ? "#dcfce7;color:#166534;" : "#fef3c7;color:#92400e;") + \'">\' + (g.queueStatus === "FORM_SUBMITTED" ? "Form Ready" : "Auto-Prompt on Login") + \'</span></div>\';',
    '    }',
    '    return html;',
    '  }',
    '',
    '  function renderGreenPopupContent262_() {',
    '    var card = document.getElementById("smyk262GreenPopupCard");',
    '    if (!card) return;',
    '    var f = STATE262.feed;',
    '    if (!f) {',
    '      card.innerHTML = \'<div class="smyk262-hdr"><div class="smyk262-hdr-left"><div class="smyk262-tie-avatar">👔</div><div><div style="font-size:15px;font-weight:900;">Businessman Green Command</div><div style="font-size:11.5px;color:#a7f3d0;">Loading your live flags, security &amp; identity status...</div></div></div><button type="button" onclick="window.closeGreenCommandV239()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;padding:6px 11px;border-radius:8px;font-weight:800;cursor:pointer;">✕ Close</button></div><div class="smyk262-body" style="padding:32px;text-align:center;color:#065f46;font-weight:700;">⏳ Syncing live portal actions...</div>\';',
    '      return;',
    '    }',
    '    window.__SMYK263_LAST_OB__ = f.onboarding || null;',
    '',
    '    var totalBadge = Number(f.totalPending || 0) + Number((f.mySecurityAlerts || []).length);',
    '    var rc = document.getElementById("smyk262RibCount");',
    '    if (rc) rc.textContent = String(totalBadge);',
    '    var tieBadge = document.getElementById("smyk262TieCountBadge");',
    '    if (tieBadge) tieBadge.textContent = String(totalBadge);',
    '    if (STATE262.minimized) {',
    '      card.innerHTML = \'<div class="smyk262-hdr" style="padding:8px 12px;border-radius:13px;"><div class="smyk262-hdr-left" style="gap:7px;cursor:pointer;" onclick="window.smyk263ToggleMinimize()"><span>👔</span><span style="font-size:12px;font-weight:900;">Green Actions (\' + totalBadge + \')</span></div><button type="button" onclick="window.smyk263ToggleMinimize()" style="padding:3px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.45);background:rgba(255,255,255,0.18);color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">Expand</button></div>\';',
    '      return;',
    '    }',
    '',
    '    var pct = Number(f.completionPct || 0);',
    '    var r = 22, circ = Math.round(2 * Math.PI * r), offset = Math.round(circ * (1 - pct / 100));',
    '    var cTier = f.countsByTier || { urgent:0, high:0, today:0, watch:0 };',
    '    var secCount = (f.mySecurityAlerts || []).length;',
    '    var hrGapCount = f.hrTab ? (Number((f.hrTab.pendingOnboarding || []).length) + Number((f.hrTab.adminSecurityAlerts || []).length)) : 0;',
    '',
    '    var bodyHtml = "";',
    '    if (STATE262.mode === "SECURITY") bodyHtml = renderSecurityTabHtml263_(f);',
    '    else if (STATE262.mode === "HR_IDENTITY" && (f.isHrAdmin || f.isCmd)) bodyHtml = renderHrIdentityTabHtml263_(f);',
    '    else bodyHtml = renderQueueTabHtml263_(f);',
    '',
    '    var progStrip = (STATE262.mode === "QUEUE") ? (',
    '      \'<div class="smyk262-prog-strip">\' +',
    '        \'<div class="smyk262-ring-box">\' +',
    '          \'<svg width="54" height="54" viewBox="0 0 54 54">\' +',
    '            \'<circle cx="27" cy="27" r="\' + r + \'" stroke="#bbf7d0" stroke-width="5" fill="none"></circle>\' +',
    '            \'<circle cx="27" cy="27" r="\' + r + \'" stroke="#059669" stroke-width="5" fill="none" stroke-dasharray="\' + circ + \'" stroke-dashoffset="\' + offset + \'" stroke-linecap="round" transform="rotate(-90 27 27)"></circle>\' +',
    '            \'<text x="27" y="31" text-anchor="middle" font-size="12" font-weight="900" fill="#064e3b">\' + pct + \'%</text>\' +',
    '          \'</svg>\' +',
    '          \'<div><div style="font-size:13px;font-weight:900;color:#064e3b;">\' + Number(f.teamCleanedCount || 0) + \' Cleaned • \' + Number(f.totalPending || 0) + \' Pending</div>\' +',
    '          \'<div style="font-size:11px;color:#047857;font-weight:600;">You cleaned \' + Number(f.userCleanedToday || 0) + \' today • Fix inline to hit 100% Green!</div></div>\' +',
    '        \'</div>\' +',
    '        \'<div class="smyk262-stat-pills">\' +',
    '          \'<button type="button" class="smyk262-pill \' + (STATE262.filterRank===0?"active":"") + \'" onclick="window.smyk262SetFilter(0)" style="background:#0f172a;color:#fff;">All (\' + Number(f.totalPending || 0) + \')</button>\' +',
    '          \'<button type="button" class="smyk262-pill \' + (STATE262.filterRank===1?"active":"") + \'" onclick="window.smyk262SetFilter(1)" style="background:#fee2e2;color:#b91c1c;">#1 Urgent (\' + cTier.urgent + \')</button>\' +',
    '          \'<button type="button" class="smyk262-pill \' + (STATE262.filterRank===2?"active":"") + \'" onclick="window.smyk262SetFilter(2)" style="background:#ffedd5;color:#c2410c;">#2 High (\' + cTier.high + \')</button>\' +',
    '          \'<button type="button" class="smyk262-pill \' + (STATE262.filterRank===3?"active":"") + \'" onclick="window.smyk262SetFilter(3)" style="background:#e0f2fe;color:#0369a1;">#3 Today (\' + cTier.today + \')</button>\' +',
    '          \'<button type="button" class="smyk262-pill \' + (STATE262.filterRank===4?"active":"") + \'" onclick="window.smyk262SetFilter(4)" style="background:#f3e8ff;color:#6d28d9;">#4 Watch (\' + cTier.watch + \')</button>\' +',
    '        \'</div>\' +',
    '      \'</div>\'',
    '    ) : "";',
    '',
    '    card.innerHTML =',
    '      \'<div class="smyk262-hdr">\' +',
    '        \'<div class="smyk262-hdr-left">\' +',
    '          \'<div class="smyk262-tie-avatar"><svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M9 3H15L13.8 6.5H10.2L9 3Z" fill="#34d399"/><path d="M10.2 7.5H13.8L15.4 17.2L12 21L8.6 17.2L10.2 7.5Z" fill="#ffffff"/><path d="M12 10.5L13.3 15.5L12 17.4L10.7 15.5L12 10.5Z" fill="#10b981"/></svg></div>\' +',
    '          \'<div><div style="font-size:15px;font-weight:900;">👔 Businessman Green Command &amp; Self-Fix Hub</div>\' +',
    '          \'<div style="font-size:11.5px;color:#a7f3d0;font-weight:600;">Hi \' + esc262_(f.staffName) + \' (\' + esc262_(f.role) + \') • \' + Number(f.xp || 120) + \' Green XP</div></div>\' +',
    '        \'</div>\' +',
    '        \'<div style="display:flex;align-items:center;gap:7px;">\' +',
    '          \'<button type="button" title="Refresh" onclick="window.smyk262RefreshFeed(true)" style="padding:5px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.4);background:rgba(255,255,255,0.15);color:#fff;font-size:11px;font-weight:800;cursor:pointer;">↻</button><button type="button" title="Minimize" onclick="window.smyk263ToggleMinimize()" style="padding:5px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.4);background:rgba(255,255,255,0.15);color:#fff;font-size:11px;font-weight:900;cursor:pointer;">—</button>\' +',
    '          \'<button type="button" onclick="window.closeGreenCommandV239()" style="padding:6px 11px;border-radius:8px;border:1px solid rgba(255,255,255,0.5);background:rgba(15,23,42,0.35);color:#fff;font-size:11.5px;font-weight:800;cursor:pointer;">✕ Close</button>\' +',
    '        \'</div>\' +',
    '      \'</div>\' +',
    '      \'<div class="smyk263-mode-bar">\' +',
    '        \'<button type="button" class="smyk263-mode-btn \' + (STATE262.mode==="QUEUE"?"active":"") + \'" onclick="window.smyk262SetMode(\\\'QUEUE\\\')">📋 My Action Flags (\' + Number(f.totalPending || 0) + \')</button>\' +',
    '        \'<button type="button" class="smyk263-mode-btn \' + (STATE262.mode==="SECURITY"?"active":"") + \'" onclick="window.smyk262SetMode(\\\'SECURITY\\\')">🛡️ My Portal Security (\' + secCount + \')</button>\' +',
    '        ((f.isHrAdmin || f.isCmd) ? (\'<button type="button" class="smyk263-mode-btn \' + (STATE262.mode==="HR_IDENTITY"?"active":"") + \'" onclick="window.smyk262SetMode(\\\'HR_IDENTITY\\\')">👥 HR &amp; Identity (\' + hrGapCount + \')</button>\') : "") +',
    '      \'</div>\' +',
    '      progStrip +',
    '      \'<div class="smyk262-body">\' + bodyHtml + \'</div>\' +',
    '      \'<div class="smyk262-ftr">\' +',
    '        \'<span>💡 Fix issues at root level right here — Samyak One Portal activity only!</span>\' +',
    '        \'<button type="button" onclick="window.smyk262CycleCelebration(true)" style="padding:4px 10px;border-radius:7px;border:1px solid #10b981;background:#ecfdf5;color:#065f46;font-size:11px;font-weight:800;cursor:pointer;">🎊 Party Wave</button>\' +',
    '      \'</div>\';',
    '    bindWidgetDrag263_(document.getElementById("smykGreenCommandModalV239"), card.querySelector(".smyk262-hdr"));',
    '  }',
    '',
    '  // Hydrate instantly from browser SWR cache (<15ms open, zero loading wait!)',
    '  try {',
    '    var swrRaw = localStorage.getItem("smyk263_feed_swr_v1");',
    '    if (swrRaw) {',
    '      var swrObj = JSON.parse(swrRaw);',
    '      if (swrObj && swrObj.ok) STATE262.feed = swrObj;',
    '    }',
    '  } catch (_swrE) {}',
    '',
    '  window.smyk262RefreshFeed = function(forceRender) {',
    '    try {',
    '      google.script.run.withSuccessHandler(function(res) {',
    '        if (res && res.ok) {',
    '          STATE262.feed = res;',
    '          try { localStorage.setItem("smyk263_feed_swr_v1", JSON.stringify(res)); } catch (_lsE) {}',
    '          var totalBadge = Number(res.totalPending || 0) + Number((res.mySecurityAlerts || []).length);',
    '          var rc = document.getElementById("smyk262RibCount");',
    '          if (rc) rc.textContent = String(totalBadge);',
    '          var tb = document.getElementById("smyk262TieCountBadge");',
    '          if (tb) tb.textContent = String(totalBadge);',
    '          if (res.celebrations && res.celebrations.length) {',
    '            window.smyk262ShowCelebrationOnRibbon(res.celebrations[STATE262.celebIdx % res.celebrations.length], false);',
    '          }',
    '          // Auto-open One-Identity Onboarding Modal on login for un-onboarded Brand-Owned staff',
    '          if (!isStudentOrPublicFormView270_() && !STATE262.onboardShownOnce && res.onboarding && res.onboarding.required) {',
    '            var snoozeUntil = 0;',
    '            try { snoozeUntil = Number(sessionStorage.getItem("smyk263_ob_snooze") || 0); } catch (_e) {}',
    '            if (Date.now() > snoozeUntil) {',
    '              STATE262.onboardShownOnce = true;',
    '              window.smyk263OpenOnboardingModal(res.onboarding);',
    '            }',
    '          }',
    '          if (forceRender) renderGreenPopupContent262_();',
    '        }',
    '      }).getLiveGreenCommandFeedV262(getCreds262_());',
    '    } catch (_e) {}',
    '  };',
    '',
    '  function openCompactFloatingGreenPopup263_() {',
    '    STATE262.minimized = false;',
    '    var ov = document.getElementById("smykGreenCommandModalV239");',
    '    if (!ov) {',
    '      ov = document.createElement("div");',
    '      ov.id = "smykGreenCommandModalV239";',
    '      document.body.appendChild(ov);',
    '    }',
    '    // Wipe any legacy Z3C fullscreen inline cssText (inset:0, dark backdrop) immediately',
    '    ov.removeAttribute("style");',
    '    ov.className = "";',
    '    ov.innerHTML = \'<div id="smyk262GreenPopupCard"></div>\';',
    '    ov.style.display = "block";',
    '    renderGreenPopupContent262_();',
    '    window.smyk262RefreshFeed(true);',
    '  }',
    '  // Lock window.openGreenCommandV239 so Z3C or async CDN portal-iifes.v258.js can NEVER overwrite it back to fullscreen!',
    '  try {',
    '    Object.defineProperty(window, "openGreenCommandV239", {',
    '      configurable: true,',
    '      get: function() { return openCompactFloatingGreenPopup263_; },',
    '      set: function(_ignoredLegacyFn) { /* Blocked legacy fullscreen Z3C/CDN overwrite */ }',
    '    });',
    '  } catch (_dpErr) {',
    '    window.openGreenCommandV239 = openCompactFloatingGreenPopup263_;',
    '  }',
    '  // Instantly intercept & convert ANY legacy fullscreen Z3C or 5-min idle overlay into our small floating popup',
    '  function shrinkLegacyIdleCurtain263_() {',
    '    var ov = document.getElementById("smykGreenCommandModalV239");',
    '    if (ov && ov.style.display !== "none" && !document.getElementById("smyk262GreenPopupCard")) {',
    '      openCompactFloatingGreenPopup263_();',
    '    }',
    '    var topBars = document.querySelectorAll(".smyk242-green-topclose");',
    '    for (var i = 0; i < topBars.length; i++) {',
    '      var p = topBars[i].parentNode;',
    '      if (p && p.id !== "smykGreenCommandModalV239" && p.style && p.style.display !== "none") {',
    '        p.style.display = "none";',
    '        openCompactFloatingGreenPopup263_();',
    '      }',
    '    }',
    '  }',
    '',
    '  function upgradeRightEdgeTieBadge262_() {',
    '    var tie = document.getElementById("smykRightEdgeTieV239");',
    '    if (tie && !document.getElementById("smyk262TieCountBadge")) {',
    '      var b = document.createElement("span");',
    '      b.id = "smyk262TieCountBadge";',
    '      b.style.cssText = "margin-top:2px;padding:1px 5px;border-radius:999px;background:#ef4444;color:#fff;font-size:9px;font-weight:900;";',
    '      b.textContent = STATE262.feed ? String(Number(STATE262.feed.totalPending || 0) + Number((STATE262.feed.mySecurityAlerts || []).length)) : "•";',
    '      tie.appendChild(b);',
    '    }',
    '  }',
    '',
    '  setTimeout(function() {',
    '    ensureWaveRibbonMounted262_();',
    '    upgradeRightEdgeTieBadge262_();',
    '    shrinkLegacyIdleCurtain263_();',
    '  }, 500);',
    '',
    '  // Background pre-warm after portal settles (does not slow down login)',
    '  setTimeout(function() {',
    '    window.smyk262RefreshFeed(false);',
    '  }, 2800);',
    '',
    '  try {',
    '    if (typeof MutationObserver === "function" && document.body) {',
    '      var mo270 = new MutationObserver(function() { shrinkLegacyIdleCurtain263_(); });',
    '      mo270.observe(document.body, { childList: true });',
    '    }',
    '  } catch (_moE) {}',
    '  var tickCount270 = 0;',
    '  setInterval(function() {',
    '    if (document.hidden) return;',
    '    tickCount270++;',
    '    shrinkLegacyIdleCurtain263_();',
    '    ensureWaveRibbonMounted262_();',
    '    upgradeRightEdgeTieBadge262_();',
    '    if (tickCount270 % 6 === 0) window.smyk262CycleCelebration(false);',
    '  }, 3000);',
    '})();',
    '</script>'
  ].join('\n');
}


  // ==========================================================================
  // COMPOSABLE, ORDER-INDEPENDENT HtmlService PLUGIN BUS (ZERO doGet WRAPPING)
  // ==========================================================================
  function isMainPortalShellHtml270_(html) {
    if (!html || typeof html !== 'string' || html.length < 1500) return false;
    if (html.indexOf('smykGreenWaveEngineV262Js') !== -1) return false;
    // Must be main portal shell (has portalApp or otpStepCard or wsNav), never an email/receipt/cert PDF snippet
    return (
      html.indexOf('id="portalApp"') !== -1 ||
      html.indexOf("id='portalApp'") !== -1 ||
      html.indexOf('id="otpStepCard"') !== -1 ||
      html.indexOf('id="wsNav"') !== -1
    );
  }

  function injectAddonIntoHtml270_(rawHtml) {
    if (!isMainPortalShellHtml270_(rawHtml)) return rawHtml;
    var addon = buildGreenCommandAndWaveClientHtmlV262_();
    var lower = rawHtml.toLowerCase();
    var bIdx = lower.lastIndexOf('</body>');
    if (bIdx !== -1) {
      return rawHtml.slice(0, bIdx) + '\n' + addon + '\n' + rawHtml.slice(bIdx);
    }
    return rawHtml + '\n' + addon;
  }

  function decorateHtmlOutput270_(outObj) {
    if (!outObj || typeof outObj.getContent !== 'function' || typeof outObj.setContent !== 'function') {
      return outObj;
    }
    try {
      var cur = outObj.getContent();
      if (isMainPortalShellHtml270_(cur)) {
        outObj.setContent(injectAddonIntoHtml270_(cur));
      }
      if (cur && cur.indexOf('smykGreenWaveEngineV262Js') !== -1) {
        try {
          if (typeof outObj.setFaviconUrl === 'function' && SMYK_V262_CFG.FAVICON_URL) {
            outObj.setFaviconUrl(SMYK_V262_CFG.FAVICON_URL);
          }
        } catch (_favE) {}
      }
    } catch (_decE) {}
    return outObj;
  }

  function wrapHtmlOutputInstance270_(outObj) {
    if (!outObj || outObj.__smyk270WrappedOut) return outObj;
    try {
      Object.defineProperty(outObj, '__smyk270WrappedOut', { value: true, enumerable: false });
    } catch (_e) {
      outObj.__smyk270WrappedOut = true;
    }
    if (typeof outObj.setContent === 'function') {
      var origSet = outObj.setContent;
      outObj.setContent = function(content) {
        var patched = (typeof content === 'string') ? injectAddonIntoHtml270_(content) : content;
        var res = origSet.call(this, patched);
        try {
          if (typeof content === 'string' && isMainPortalShellHtml270_(content) && typeof this.setFaviconUrl === 'function') {
            this.setFaviconUrl(SMYK_V262_CFG.FAVICON_URL);
          }
        } catch (_fE) {}
        return res;
      };
    }
    return decorateHtmlOutput270_(outObj);
  }

  function installOrderIndependentHtmlHook270_() {
    if (typeof HtmlService === 'undefined' || !HtmlService) return;
    if (HtmlService.__smyk270GreenWaveHooked) return;
    try {
      HtmlService.__smyk270GreenWaveHooked = true;
    } catch (_e) {}

    if (typeof HtmlService.createHtmlOutput === 'function') {
      var origCreate = HtmlService.createHtmlOutput;
      HtmlService.createHtmlOutput = function(htmlOpt) {
        var arg = (typeof htmlOpt === 'string') ? injectAddonIntoHtml270_(htmlOpt) : htmlOpt;
        var out = (arguments.length > 0) ? origCreate.call(HtmlService, arg) : origCreate.call(HtmlService);
        return wrapHtmlOutputInstance270_(out);
      };
    }

    if (typeof HtmlService.createHtmlOutputFromFile === 'function') {
      var origFromFile = HtmlService.createHtmlOutputFromFile;
      HtmlService.createHtmlOutputFromFile = function(filename) {
        var out = origFromFile.call(HtmlService, filename);
        return wrapHtmlOutputInstance270_(out);
      };
    }

    if (typeof HtmlService.createTemplateFromFile === 'function') {
      var origTplFile = HtmlService.createTemplateFromFile;
      HtmlService.createTemplateFromFile = function(filename) {
        var tpl = origTplFile.call(HtmlService, filename);
        if (tpl && typeof tpl.evaluate === 'function' && !tpl.__smyk270TplHooked) {
          tpl.__smyk270TplHooked = true;
          var origEval = tpl.evaluate;
          tpl.evaluate = function() {
            var out = origEval.apply(this, arguments);
            return wrapHtmlOutputInstance270_(out);
          };
        }
        return tpl;
      };
    }
  }

  installOrderIndependentHtmlHook270_();


  g.__smykGw270_act = RUN_ONCE_ACTIVATE_GREEN_COMMAND_AND_WAVE_V262;
  g.__smykGw270_getFeed = getLiveGreenCommandFeedV262;
  g.__smykGw270_fixInline = fixGreenActionInlineV263;
  g.__smykGw270_markCleaned = markGreenActionCleanedV262;
  g.__smykGw270_ackSec = submitSelfSecurityAckV263;
  g.__smykGw270_revSec = reviewSecurityAlertAdminV263;
  g.__smykGw270_saveOb = saveSelfOnboardingV263;
  g.__smykGw270_appOb = approveStaffOnboardingV263;
})(typeof globalThis !== 'undefined' ? globalThis : this);

function RUN_ONCE_ACTIVATE_GREEN_WAVE_SERVICE() {
  return globalThis.__smykGw270_act();
}
function RUN_ONCE_ACTIVATE_GREEN_COMMAND_AND_WAVE_V262() {
  return globalThis.__smykGw270_act();
}
function getLiveGreenCommandFeedV262(creds) {
  return globalThis.__smykGw270_getFeed(creds);
}
function fixGreenActionInlineV263(creds, payload) {
  return globalThis.__smykGw270_fixInline(creds, payload);
}
function markGreenActionCleanedV262(creds, payload) {
  return globalThis.__smykGw270_markCleaned(creds, payload);
}
function submitSelfSecurityAckV263(creds, payload) {
  return globalThis.__smykGw270_ackSec(creds, payload);
}
function reviewSecurityAlertAdminV263(creds, payload) {
  return globalThis.__smykGw270_revSec(creds, payload);
}
function saveSelfOnboardingV263(creds, form) {
  return globalThis.__smykGw270_saveOb(creds, form);
}
function approveStaffOnboardingV263(creds, payload) {
  return globalThis.__smykGw270_appOb(creds, payload);
}