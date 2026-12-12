/**
 * ============================================================================
 * SAMYAK ONE PORTAL — HiringRequisitionFormService.js (v27.1.0-STANDALONE)
 * ============================================================================
 * ARCHITECTURE: 100% ORDER-INDEPENDENT, ZERO doGet WRAPPER, BLIND-SUBMIT SAFE
 * - Works identically at Position #1 (Top), Middle, or Bottom of Apps Script.
 * - NEVER wraps global doGet(), NEVER overwrites other files' server functions,
 *   and NEVER exposes candidate salaries or uncommitted HR/Payroll queues.
 * - Fixes the broken Forms -> Hiring Form flow where Z1 hooked non-existent
 *   'selectFormItem' and v14.9 bounced Counselors/Managers/Partners to ADMIN_ONLY
 *   'TALENT_VAULT'.
 * - Uses Object.defineProperty on 'window.selectFormTab' and 'window.selectFormItem'
 *   plus a composable HtmlService hook so clicking Forms -> Hiring Form ALWAYS
 *   opens a clean, plain-English, blind-submit Hiring Form for all authorized
 *   staff and partners while syncing directly into:
 *     1) Recruitment Interviews 2026 -> 'Forms' & 'Ext.Hiring'
 *     2) Samyak TalentOS Master Vault -> 'Branch_Requisitions'
 *     3) Samyak One Portal Hub -> '_Ext_Faculty_Lifecycle' & '_Log'
 * ============================================================================
 */

(function(g) {
  'use strict';

  var HF271_CFG = {
    VERSION: 'v27.1.0-STANDALONE-BLIND-HIRING-FORM',
    HUB_SS_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
    RECRUITMENT_SS_ID: '1CjusmvH6UtIlWwl6OWEoJ68_6bLVkxXjTUl4Q9QDD28',
    TALENT_VAULT_SS_ID: '11w4FDd85Kq2w0REUH1jX5qKQN_IVWk7NNSpSx_YjAdA',
    DEDUPE_TTL_SEC: 90,
    BOOT_CACHE_TTL_SEC: 180,
    CMD_EMAIL: 'mmittal2000@gmail.com',
    HR_ADMIN_EMAILS: {
      'mmittal2000@gmail.com': true,
      'rklodi95@gmail.com': true,
      'avantikajhalani21.aj@gmail.com': true,
      'smilewithmahak@gmail.com': true,
      'monikasain223@gmail.com': true,
      'slsharma365@gmail.com': true,
      'sham9549813971@gmail.com': true
    },
    BRAND_OWNED_PREFIXES: [
      'DL - Delhi - Dwarka', 'DL - Delhi - KalkaJi', 'GJ - Ahmedabad - South Bopal',
      'HR - Gurugram - Badshahpur', 'HR - Gurugram - Sector-14', 'MH - Mumbai - Mira Road',
      'MH - Pune - Lohegaon', 'RJ - Dausa - Agra Road', 'RJ - Jaipur -', 'RJ - Kota -',
      'UK - Dehradun - Dharampur Chowk', 'Head Office'
    ],
    DEFAULT_COURSES: [
      'Basic Computers', 'MS Office 365 (Word, Excel & PowerPoint)', 'Basic & Adv Excel',
      'Tally + GST', 'CAP ( Certified Accounts Professional )', 'C & C++ Programming',
      'Core & Advance Java', 'Python', 'Data Analytics (Excel, SQL, Python, Power BI)',
      'APDS - Advanced Programme in Data Science', 'ADCA - Advanced Diploma in Computer Applications',
      'ADEH - Advanced Diploma In Ethical Hacking', 'ADID - Advanced Diploma in Interior Design',
      'AutoCAD 2D & 3D', '3ds Max & V-Ray', 'Revit Architecture', 'SolidWorks',
      'Graphic Designing (Photoshop, CorelDRAW, Illustrator)', 'Video Editing (Premiere Pro & After Effects)',
      'Full Stack Web Development', 'SEO / Digital Marketing', 'Spoken English & Personality Development',
      'RS-CIT', 'Academic Counselor', 'Telecaller', 'Branch Manager'
    ]
  };

  function hf271_cleanText_(v) {
    if (v === null || v === undefined) return '';
    var s = String(v).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    var ch = s.charAt(0);
    if (ch === '=' || ch === '@' || ((ch === '+' || ch === '-') && /^[+\-]\s*[A-Za-z_]/.test(s))) {
      return "'" + s;
    }
    return s;
  }

  function hf271_cleanDigits10_(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length > 10 && d.indexOf('91') === 0) d = d.slice(2);
    return d.length === 10 ? d : '';
  }

  function hf271_maskPhone_(mob10) {
    var d = hf271_cleanDigits10_(mob10);
    if (!d) return '';
    return '\u2022\u2022\u2022\u2022\u2022\u2022' + d.slice(-4);
  }

  function hf271_scrubInlinePhones_(txt) {
    var s = hf271_cleanText_(txt);
    if (!s) return '';
    return s.replace(/\b(?:\+?91[\s\-]?)?([6-9]\d{5})(\d{4})\b/g, '\u2022\u2022\u2022\u2022\u2022\u2022$2');
  }

  function hf271_parseMoney_(v) {
    if (typeof v === 'number') return isFinite(v) && v > 0 ? Math.round(v) : 0;
    var cleaned = String(v || '').replace(/[^0-9.]/g, '');
    var n = parseFloat(cleaned);
    return isFinite(n) && n > 0 ? Math.round(n) : 0;
  }

  function hf271_isBrandOwnedBranch_(branchName) {
    var b = hf271_cleanText_(branchName).toLowerCase();
    if (!b) return false;
    for (var i = 0; i < HF271_CFG.BRAND_OWNED_PREFIXES.length; i++) {
      var p = HF271_CFG.BRAND_OWNED_PREFIXES[i].toLowerCase();
      if (b === p || b.indexOf(p) === 0) return true;
    }
    return false;
  }

  function hf271_resolveUser_(creds) {
    if (typeof g.authenticateUser_ === 'function') {
      var u = g.authenticateUser_(creds);
      if (u && u.email) return u;
    }
    var em = '';
    try {
      em = String((Session.getActiveUser && Session.getActiveUser().getEmail()) || '').trim().toLowerCase();
    } catch (_eS) {}
    if (!em && creds && creds.email) {
      em = String(creds.email || '').trim().toLowerCase();
    }
    if (!em) {
      throw new Error('Please sign in with your Google account to submit a hiring request.');
    }
    return {
      email: em,
      staffName: em.split('@')[0],
      role: em === HF271_CFG.CMD_EMAIL ? 'SUPERADMIN' : 'STAFF',
      canViewAllBranches: Boolean(HF271_CFG.HR_ADMIN_EMAILS[em]),
      allowedBranches: []
    };
  }

  function hf271_isHrOrAdmin_(user) {
    if (!user) return false;
    var em = String(user.email || '').trim().toLowerCase();
    if (HF271_CFG.HR_ADMIN_EMAILS[em]) return true;
    if (typeof g.isHiringHqAdminOrHrV148_ === 'function') {
      try { if (g.isHiringHqAdminOrHrV148_(user)) return true; } catch (_e) {}
    }
    var rl = String(user.role || '').toUpperCase();
    return /\b(SUPERADMIN|ADMIN|SUB-ADMIN|SUBADMIN|HR|RECRUITER|HIRING)\b/.test(rl);
  }

  function hf271_isStudentOrGuest_(user) {
    var rl = String((user && user.role) || '').toUpperCase();
    return /\b(STUDENT|ALUMNI|GUEST|PUBLIC)\b/.test(rl);
  }

  function hf271_getAllowedBranches_(user) {
    var isAll = Boolean(user && (user.canViewAllBranches || hf271_isHrOrAdmin_(user)));
    var list = [];
    var seen = {};
    function addBr(b) {
      var c = hf271_cleanText_(b);
      if (!c || /^all$/i.test(c)) return;
      if (typeof g.isBranchClosedV134_ === 'function') {
        try { if (g.isBranchClosedV134_(c)) return; } catch (_eCl) {}
      }
      var k = c.toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        list.push(c);
      }
    }

    if (!isAll && user && Array.isArray(user.allowedBranches)) {
      for (var i = 0; i < user.allowedBranches.length; i++) addBr(user.allowedBranches[i]);
    }

    if (isAll || list.length === 0) {
      try {
        var cache = CacheService.getScriptCache();
        var cachedAll = cache.get('HF271_ALL_BRANCHES_V1');
        if (cachedAll) {
          var arr = JSON.parse(cachedAll);
          if (isAll) {
            for (var cIdx = 0; cIdx < arr.length; cIdx++) addBr(arr[cIdx]);
          }
        } else {
          var hubSS = SpreadsheetApp.openById(HF271_CFG.HUB_SS_ID);
          var paSh = hubSS.getSheetByName('Portal_Access');
          var discovered = [];
          if (paSh && paSh.getLastRow() >= 2) {
            var paVals = paSh.getRange(2, 1, paSh.getLastRow() - 1, 6).getDisplayValues();
            var myEm = String(user.email || '').trim().toLowerCase();
            for (var r = 0; r < paVals.length; r++) {
              var rowEm = String(paVals[r][0] || '').trim().toLowerCase();
              var brCell = String(paVals[r][3] || '');
              var parts = brCell.split(/[,;\n]+/);
              for (var p = 0; p < parts.length; p++) {
                var bp = hf271_cleanText_(parts[p]);
                if (bp && !/^all$/i.test(bp)) discovered.push(bp);
                if (!isAll && rowEm === myEm) addBr(bp);
              }
            }
          }
          if (discovered.length > 0) {
            discovered.sort();
            try { cache.put('HF271_ALL_BRANCHES_V1', JSON.stringify(discovered), 3600); } catch (_eP) {}
            if (isAll) {
              for (var dIdx = 0; dIdx < discovered.length; dIdx++) addBr(discovered[dIdx]);
            }
          }
        }
      } catch (_eHub) {}
    }

    list.sort();
    return list;
  }

  function hf271_canSubmitForBranch_(user, branchName, allowedList) {
    var target = hf271_cleanText_(branchName);
    if (!target) return false;
    if (user.canViewAllBranches || hf271_isHrOrAdmin_(user)) return true;
    var tLow = target.toLowerCase();
    for (var i = 0; i < allowedList.length; i++) {
      if (allowedList[i].toLowerCase() === tLow) return true;
    }
    if (typeof g.canUserViewHiringBranchV148_ === 'function' && typeof g.getBrandOwnedBranchMapCached_ === 'function') {
      try {
        var boMap = g.getBrandOwnedBranchMapCached_();
        var boCanon = (typeof g.buildCanonicalBoMapV82_ === 'function') ? g.buildCanonicalBoMapV82_(boMap) : null;
        var matcher = (typeof g.buildBranchMatchTokens_ === 'function') ? g.buildBranchMatchTokens_(user.allowedBranches || []) : null;
        if (g.canUserViewHiringBranchV148_(user, target, boMap, boCanon, matcher)) return true;
      } catch (_eCan) {}
    }
    return false;
  }

  function hf271_recommendRecruiter_(branchName, hiringType) {
    if (typeof g.recommendTerritoryOwnerV148_ === 'function') {
      try {
        var rec = String(g.recommendTerritoryOwnerV148_(branchName, hiringType) || '').trim();
        if (rec) return rec.split(' ')[0];
      } catch (_eR) {}
    }
    var b = hf271_cleanText_(branchName);
    if (b.indexOf('MH -') === 0) return 'NehaM';
    if (b.indexOf('DL -') === 0 || b.indexOf('HR -') === 0 || b.toLowerCase().indexOf('noida') !== -1) return 'Prerna';
    if (b.indexOf('RJ - Jaipur') === 0 || b.indexOf('RJ - Kota') === 0) return 'Rakesh';
    return 'Avantika';
  }

  function hf271_purgeShellCaches_() {
    var keys = [
      'SMYK_OUTER_SHELL_V2633_GZ',
      'SMYK_UISHELL_v22_1',
      'SMYK_V244_SHELL_GZ_0', 'SMYK_V244_SHELL_GZ_1', 'SMYK_V244_SHELL_GZ_META',
      'SMYK_V245_SHELL_GZ_0', 'SMYK_V245_SHELL_GZ_1', 'SMYK_V245_SHELL_GZ_META',
      'SMYK_V256_SHELL_GZ_0', 'SMYK_V256_SHELL_GZ_1', 'SMYK_V256_SHELL_GZ_META'
    ];
    try { CacheService.getScriptCache().removeAll(keys); } catch (_e1) {}
    try { delete g.__SMYK_V240_ISOLATE_RAM_CACHE__; } catch (_e2) {}
    try { delete g.__SMYK_V256_SHELL_RAM__; } catch (_e3) {}
  }

  function runOnceActivateHiringFormService_() {
    hf271_purgeShellCaches_();
    return {
      ok: true,
      version: HF271_CFG.VERSION,
      activatedAt: Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss') + ' IST',
      message: 'HiringRequisitionFormService activated cleanly and stale HTML shell caches cleared.'
    };
  }

  function getBlindHiringFormBootstrapInner_(creds) {
    var user = hf271_resolveUser_(creds);
    if (hf271_isStudentOrGuest_(user)) {
      throw new Error('This form is restricted to authorized branch and head-office team members.');
    }
    var branches = hf271_getAllowedBranches_(user);
    var isHrAdm = hf271_isHrOrAdmin_(user);

    var recentReqs = [];
    try {
      var brSet = {};
      for (var bIdx = 0; bIdx < branches.length; bIdx++) brSet[branches[bIdx].toLowerCase()] = true;
      var recSS = SpreadsheetApp.openById(HF271_CFG.RECRUITMENT_SS_ID);
      var fSh = recSS.getSheetByName('Forms');
      if (fSh && fSh.getLastRow() >= 2) {
        var lastR = fSh.getLastRow();
        var startR = Math.max(2, lastR - 79);
        var vals = fSh.getRange(startR, 1, lastR - startR + 1, 18).getDisplayValues();
        for (var i = vals.length - 1; i >= 0 && recentReqs.length < 15; i--) {
          var row = vals[i];
          var rBranch = hf271_cleanText_(row[4]);
          if (!rBranch) continue;
          if (!isHrAdm && !user.canViewAllBranches && !brSet[rBranch.toLowerCase()]) continue;
          var rawStatus = hf271_cleanText_(row[17]) || 'OPEN';
          var cleanStatus = /close|done|hired|complete/i.test(rawStatus)
            ? 'Completed'
            : (/hold/i.test(rawStatus) ? 'Under Review' : 'In Progress');
          recentReqs.push({
            rowRef: 'REQ-' + (startR + i),
            date: hf271_cleanText_(row[0]).slice(0, 16),
            requestedBy: hf271_cleanText_(row[1]),
            hiringType: hf271_cleanText_(row[2]) || 'Salaried Part Time',
            courseOrRole: hf271_cleanText_(row[3]),
            branch: rBranch,
            shift: hf271_cleanText_(row[8]) || 'Flexible',
            urgency: hf271_cleanText_(row[9]) || '3 Days is OK',
            assignedTo: hf271_cleanText_(row[13]) || 'HR Desk',
            status: cleanStatus
          });
        }
      }
    } catch (_eRec) {}

    return {
      ok: true,
      version: HF271_CFG.VERSION,
      staffName: hf271_cleanText_(user.staffName || user.email),
      isHrOrAdmin: isHrAdm,
      branches: branches,
      courses: HF271_CFG.DEFAULT_COURSES,
      recentRequests: recentReqs
    };
  }

  function submitBlindHiringRequisitionInner_(creds, payload) {
    var user = hf271_resolveUser_(creds);
    if (hf271_isStudentOrGuest_(user)) {
      throw new Error('This form is restricted to authorized branch and head-office team members.');
    }
    var p = payload || {};
    var mode = String(p.mode || 'REQUISITION').toUpperCase() === 'EXTERNAL_BATCH' ? 'EXTERNAL_BATCH' : 'REQUISITION';
    var branches = hf271_getAllowedBranches_(user);
    var branch = hf271_cleanText_(p.branch);
    if (!branch) throw new Error('Please select your Branch.');
    if (!hf271_canSubmitForBranch_(user, branch, branches)) {
      throw new Error('You can only submit hiring requests for your assigned branch.');
    }

    var course = hf271_cleanText_(p.course);
    if (!course) throw new Error('Please enter the Course, Subject, or Role needed.');

    // 90-second duplicate-click fingerprint guard
    var cache = CacheService.getScriptCache();
    var fpRaw = [
      String(user.email || '').toLowerCase(),
      mode,
      branch.toLowerCase(),
      course.toLowerCase(),
      hf271_cleanText_(p.hiringType || p.trainerName || '').toLowerCase(),
      hf271_cleanText_(p.shift || p.durationDays || '').toLowerCase()
    ].join('|');
    var fpBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, fpRaw);
    var fpHex = '';
    for (var b = 0; b < fpBytes.length; b++) {
      var hx = (fpBytes[b] & 0xff).toString(16);
      fpHex += (hx.length === 1 ? '0' : '') + hx;
    }
    var dedupeKey = 'HF271_DUP_' + fpHex.slice(0, 20);
    if (cache.get(dedupeKey)) {
      throw new Error('This exact hiring request was just submitted moments ago. Please check Recent Requests below.');
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (cache.get(dedupeKey)) {
        throw new Error('This exact hiring request was just submitted moments ago.');
      }

      var now = new Date();
      var todayStr = Utilities.formatDate(now, 'Asia/Kolkata', 'dd-MMM-yyyy');
      var ymd = Utilities.formatDate(now, 'Asia/Kolkata', 'yyMMdd');
      var rand3 = Math.floor(100 + Math.random() * 900);
      var submitterLabel = hf271_cleanText_(user.staffName || user.email);

      if (mode === 'EXTERNAL_BATCH') {
        var trainerName = hf271_cleanText_(p.trainerName);
        var trainerMob10 = hf271_cleanDigits10_(p.trainerMobile);
        var durDays = Math.max(3, Math.min(365, parseInt(p.durationDays, 10) || 30));
        var stuCount = Math.max(1, Math.min(200, parseInt(p.studentCount, 10) || 1));
        var stuNames = hf271_scrubInlinePhones_(p.studentNames || (stuCount + ' Student(s)'));
        var stuFeePool = hf271_parseMoney_(p.studentFeePoolRs);
        var trainerFee = hf271_parseMoney_(p.proposedPayRs);
        var hireSource = String(p.hireChannel || 'HIRING_TEAM') === 'BRANCH_LOCAL' ? 'Branch Local' : 'Central Hiring Team';
        var remarks = hf271_cleanText_(p.notes);

        if (!trainerName || !trainerMob10) {
          throw new Error('Please enter the External Trainer Full Name and a valid 10-digit Mobile Number.');
        }
        if (stuFeePool >= 10000000 || trainerFee >= 10000000) {
          throw new Error('Please check the Fee / Payout amount (looks like a 10-digit phone number was typed into a Rupee field).');
        }

        var extRefId = 'EFL-' + ymd + '-' + rand3;

        // 1. Write to Recruitment Interviews 2026 -> Ext.Hiring
        var recSS = SpreadsheetApp.openById(HF271_CFG.RECRUITMENT_SS_ID);
        var extSh = recSS.getSheetByName('Ext.Hiring');
        if (extSh) {
          extSh.appendRow([
            now,
            user.email,
            trainerName,
            branch,
            trainerMob10,
            durDays + ' Days',
            course,
            stuCount + (stuCount === 1 ? ' Student' : ' Students'),
            'External (On course completion)',
            stuFeePool,
            trainerFee,
            hireSource === 'Central Hiring Team' ? 'Avantika' : submitterLabel,
            'Yes',
            'Submitted via Samyak One Portal (' + extRefId + ')',
            remarks || stuNames
          ]);
        }

        // 2. Write masked lifecycle row to Samyak One Portal Hub -> _Ext_Faculty_Lifecycle + phone vault
        try {
          var hubSS = SpreadsheetApp.openById(HF271_CFG.HUB_SS_ID);
          var mvSh = hubSS.getSheetByName('_Ext_Faculty_Mobile_Vault');
          if (mvSh) {
            mvSh.appendRow([extRefId, trainerName, trainerMob10, user.email, now]);
          }
          var lcSh = hubSS.getSheetByName('_Ext_Faculty_Lifecycle');
          if (lcSh) {
            var maxOneThird = Math.round(stuFeePool / 3);
            var maxHalf = Math.round(stuFeePool * 0.5);
            var sharePct = stuFeePool > 0 ? Number((trainerFee / stuFeePool).toFixed(4)) : 0;
            var marginTier = trainerFee <= maxOneThird ? 'AUTO_WITHIN_1_3' : (trainerFee <= maxHalf ? 'SUBADMIN_REVIEW' : 'ABOVE_50_HOLD');
            var stage = marginTier === 'AUTO_WITHIN_1_3' ? 'STUDYING' : 'PENDING_APPROVAL';
            lcSh.appendRow([
              extRefId, stage, now, branch, 'Full_Course', course, course, durDays,
              now, '', 0, 0, trainerName, hf271_maskPhone_(trainerMob10), stuNames,
              stuCount + (stuCount === 1 ? ' Student' : ' Students'),
              stuFeePool, 0, trainerFee, sharePct, maxOneThird, maxHalf,
              marginTier, marginTier === 'AUTO_WITHIN_1_3' ? 'AUTO_OK' : 'PENDING',
              'NOT_REQUESTED', 0, 'PENDING', 0, trainerFee, '',
              hireSource, 'Portal Hiring Form v27.1'
            ]);
          }
          var logSh = hubSS.getSheetByName('_Log');
          if (logSh) {
            logSh.appendRow([now, todayStr, 'Hiring Form (Portal)', submitterLabel + ' (' + user.email + ')', extRefId, trainerName, branch, 'External Trainer Batch', course]);
          }
        } catch (_eHubExt) {}

        try {
          cache.removeAll(['SMYK_EXT_LIFECYCLE_SNAP_V221_META', 'SMYK_EXT_LIFECYCLE_SNAP_V221_0', 'SMYK_EXT_LIFECYCLE_SNAP_V221_1']);
        } catch (_eCe) {}

        cache.put(dedupeKey, '1', HF271_CFG.DEDUPE_TTL_SEC);
        return {
          ok: true,
          refId: extRefId,
          message: 'External Trainer batch request (' + extRefId + ') submitted for ' + branch + '.'
        };
      }

      // MODE 1: STAFF / FACULTY VACANCY REQUISITION
      var roleNeeded = hf271_cleanText_(p.roleNeeded) || 'Faculty / Trainer';
      var hiringType = hf271_cleanText_(p.hiringType) || 'Salaried Part Time';
      var shift = hf271_cleanText_(p.shift) || 'Flexible';
      var urgency = hf271_cleanText_(p.urgency) || '3 Days is OK';
      var impactRs = hf271_parseMoney_(p.impactRs);
      var proposedPayRs = hf271_parseMoney_(p.proposedPayRs);
      var stuNamesReq = hf271_cleanText_(p.studentNames) || 'NA';
      var stuMob10 = hf271_cleanDigits10_(p.studentMobile);
      var whyLeft = hf271_cleanText_(p.whyLeft);
      var expectations = hf271_cleanText_(p.notes);

      if (impactRs >= 10000000 || proposedPayRs >= 10000000) {
        throw new Error('Please check the Rupee amount (looks like a 10-digit phone number was typed into a Rupee field).');
      }

      var reqRefId = 'REQ-' + ymd + '-' + rand3;
      var courseWithRole = (/faculty|trainer/i.test(roleNeeded) || course.toLowerCase().indexOf(roleNeeded.toLowerCase()) !== -1)
        ? course
        : (roleNeeded + ' — ' + course);

      var recSS2 = SpreadsheetApp.openById(HF271_CFG.RECRUITMENT_SS_ID);
      var gateStatus = 'OPEN';
      try {
        var srSh = recSS2.getSheetByName('Support-Reference');
        if (srSh && srSh.getLastRow() >= 2) {
          var srVals = srSh.getRange(2, 1, srSh.getLastRow() - 1, 6).getDisplayValues();
          for (var s = 0; s < srVals.length; s++) {
            var sBr = hf271_cleanText_(srVals[s][1]).toLowerCase();
            if (sBr && branch.toLowerCase().indexOf(sBr) !== -1 && /no support|hold/i.test(srVals[s][0]) && !hf271_cleanText_(srVals[s][5])) {
              gateStatus = 'OnHoldByAccounts';
              break;
            }
          }
        }
      } catch (_eSr) {}

      var assignedRecruiter = hf271_recommendRecruiter_(branch, hiringType);
      var formsSh = recSS2.getSheetByName('Forms');
      if (!formsSh) throw new Error('Recruitment sheet Forms tab was not found.');

      // Exact 29-column schema alignment with New Hiring Form (#07)
      formsSh.appendRow([
        now,                                                // Col 1: Timestamp
        submitterLabel,                                     // Col 2: Your Name
        hiringType,                                         // Col 3: Type Of Faculty / Counselor
        courseWithRole,                                     // Col 4: Which Course
        branch,                                             // Col 5: Branch of Issue ?
        hf271_scrubInlinePhones_(stuNamesReq),              // Col 6: Name of Students
        stuMob10 || '',                                     // Col 7: Student Mobile Numbers
        impactRs,                                           // Col 8: Impact Of Issue in Rupees
        shift,                                              // Col 9: Any Specific Timing ?
        urgency,                                            // Col 10: How Urgent is the issue
        '',                                                 // Col 11: Verified By
        expectations,                                       // Col 12: Expectations from Branch / Student
        roleNeeded,                                         // Col 13: Purpose
        gateStatus === 'OnHoldByAccounts' ? '' : assignedRecruiter, // Col 14: Assigned To
        '',                                                 // Col 15: Completed By
        '',                                                 // Col 16: Closure Date
        hf271_isBrandOwnedBranch_(branch) ? 'Brand Owned' : 'Partner', // Col 17: Type
        gateStatus,                                         // Col 18: Resolution ?
        '',                                                 // Col 19: Verified (By Partner)
        '',                                                 // Col 20: Hired Hrs
        proposedPayRs > 0 ? proposedPayRs : '',             // Col 21: Salary (Confidential HR/Accounts col)
        '',                                                 // Col 22: Name of Interviewers
        'Portal Ref: ' + reqRefId + ' (' + user.email + ')',// Col 23: Comments
        '',                                                 // Col 24: Name Of Hired Candidate
        '',                                                 // Col 25: Mobile Number of Hired Candidate
        whyLeft,                                            // Col 26: Why Last Person Left
        expectations,                                       // Col 27: What We Are Looking For
        todayStr,                                           // Col 28: Last Request Date
        shift                                               // Col 29: Time Slot required
      ]);

      // Mirror to Samyak TalentOS Master Vault -> Branch_Requisitions
      try {
        var tvSS = SpreadsheetApp.openById(HF271_CFG.TALENT_VAULT_SS_ID);
        var brqSh = tvSS.getSheetByName('Branch_Requisitions');
        if (brqSh) {
          var workModeCode = /full/i.test(hiringType)
            ? 'Salaried_Full_Time'
            : (/external/i.test(hiringType) ? 'External_Per_Batch' : (/online/i.test(hiringType) ? 'Online_Live' : 'Salaried_Part_Time'));
          brqSh.appendRow([
            reqRefId,
            todayStr,
            branch,
            hf271_isBrandOwnedBranch_(branch) ? 'Brand_Owned' : 'Partner_Center',
            roleNeeded,
            course,
            workModeCode,
            shift,
            impactRs,
            urgency,
            gateStatus === 'OnHoldByAccounts' ? 'Pending_Review' : 'Open',
            submitterLabel,
            expectations
          ]);
        }
      } catch (_eTv) {}

      // Log non-sensitive audit entry in Hub _Log (zero salary figures written to _Log)
      try {
        var hubSS2 = SpreadsheetApp.openById(HF271_CFG.HUB_SS_ID);
        var logSh2 = hubSS2.getSheetByName('_Log');
        if (logSh2) {
          logSh2.appendRow([now, todayStr, 'Hiring Requisition (Portal)', submitterLabel + ' (' + user.email + ')', reqRefId, courseWithRole, branch, hiringType, shift]);
        }
      } catch (_eLog) {}

      try {
        cache.removeAll(['SMYK_SMART_HIRING_BOOT_V128', 'SMYK_SMART_HIRING_SNAP_V148']);
      } catch (_eCr) {}

      cache.put(dedupeKey, '1', HF271_CFG.DEDUPE_TTL_SEC);
      return {
        ok: true,
        refId: reqRefId,
        assignedTo: assignedRecruiter,
        message: 'Hiring request (' + reqRefId + ') submitted for ' + branch + ' and routed to the HR Recruitment Team.'
      };
    } finally {
      lock.releaseLock();
    }
  }

  function buildHiringFormClientAddonHtml271_() {
    return [
      '<style id="smykHiringFormServiceV271Css">',
      '.hf271-wrap{max-width:980px;margin:0 auto;padding:6px 2px 24px;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#0f172a;}',
      '.hf271-hero{background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#fff;border-radius:14px;padding:16px 20px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;}',
      '.hf271-hero h3{margin:0 0 4px;font-size:17px;font-weight:800;color:#fff;}',
      '.hf271-hero p{margin:0;font-size:12.5px;color:#dbeafe;}',
      '.hf271-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;}',
      '.hf271-tab{border:1.5px solid #cbd5e1;background:#fff;color:#1e293b;padding:8px 15px;border-radius:999px;font-size:12.5px;font-weight:700;cursor:pointer;transition:all .15s;}',
      '.hf271-tab.active{background:#1d4ed8;color:#fff;border-color:#1d4ed8;box-shadow:0 2px 8px rgba(29,78,216,.22);}',
      '.hf271-card{background:#fff;border:1.5px solid #cbd5e1;border-radius:14px;padding:18px;margin-bottom:14px;box-shadow:0 1px 3px rgba(15,23,42,.04);}',
      '.hf271-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;}',
      '.hf271-field label{display:block;font-size:12px;font-weight:700;color:#334155;margin-bottom:5px;}',
      '.hf271-field input,.hf271-field select,.hf271-field textarea{width:100%;box-sizing:border-box;padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:9px;font-size:13px;color:#0f172a;background:#fff;}',
      '.hf271-field input:focus,.hf271-field select:focus,.hf271-field textarea:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.12);}',
      '.hf271-hint{font-size:11px;color:#64748b;margin-top:3px;}',
      '.hf271-btn-primary{background:#1d4ed8;color:#fff;border:none;padding:10px 20px;border-radius:10px;font-size:13px;font-weight:800;cursor:pointer;}',
      '.hf271-btn-primary:hover{background:#1e40af;}',
      '.hf271-btn-primary:disabled{opacity:.6;cursor:not-allowed;}',
      '.hf271-btn-ghost{background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.32);padding:7px 13px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;}',
      '.hf271-msg{padding:11px 14px;border-radius:10px;font-size:12.5px;font-weight:700;margin-bottom:12px;display:none;}',
      '.hf271-msg.ok{display:block;background:#dcfce7;border:1px solid #86efac;color:#166534;}',
      '.hf271-msg.err{display:block;background:#fee2e2;border:1px solid #fca5a5;color:#991b1b;}',
      '.hf271-tbl{width:100%;border-collapse:collapse;font-size:12.5px;}',
      '.hf271-tbl th{background:#f8fafc;color:#475569;text-align:left;padding:8px 10px;border-bottom:1.5px solid #e2e8f0;font-weight:800;}',
      '.hf271-tbl td{padding:8px 10px;border-bottom:1px solid #f1f5f9;}',
      '.hf271-pill{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;background:#dbeafe;color:#1e40af;}',
      '</style>',
      '<script id="smykHiringFormServiceV271Js">',
      'window.__SMYK_HF271_KEEP_INLINE__ = 1; void (function(){',
      '  if (window.__SMYK_HF271_BOOTED__) return;',
      '  window.__SMYK_HF271_BOOTED__ = true;',
      '',
      '  var HF271 = { boot: null, loading: false, activeTab: "REQ", submitting: false, bannerMsg: "", bannerKind: "" };',
      '',
      '  function esc271_(v) {',
      '    return String(v === null || v === undefined ? "" : v)',
      '      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")',
      '      .replace(/"/g, "&quot;").replace(/\'/g, "&#39;");',
      '  }',
      '',
      '  function isPublicOrStudentView271_() {',
      '    var qs = String((window.location && window.location.search) || "").toLowerCase();',
      '    if (/form=(certificate|pulse|admission|paydue|online_due|due_fee|walkin|free_woman|loi)|classroom=1|alumni=/.test(qs)) return true;',
      '    if (typeof state !== "undefined" && state && state.user) {',
      '      var rl = String(state.user.role || "").toUpperCase();',
      '      if (/\\b(STUDENT|ALUMNI|GUEST)\\b/.test(rl)) return true;',
      '    }',
      '    return false;',
      '  }',
      '',
      '  function ensureHiringInFormsList271_() {',
      '    if (typeof state === "undefined" || !state || !Array.isArray(state.forms) || isPublicOrStudentView271_()) return -1;',
      '    for (var i = 0; i < state.forms.length; i++) {',
      '      if (state.forms[i] && state.forms[i].key === "hiring") {',
      '        state.forms[i].label = "Hiring Form";',
      '        state.forms[i].brandOwnedOnly = false;',
      '        state.forms[i].embeddable = true;',
      '        return i;',
      '      }',
      '    }',
      '    state.forms.push({ key: "hiring", label: "Hiring Form", url: "#in-portal-hiring", brandOwnedOnly: false, embeddable: true });',
      '    return state.forms.length - 1;',
      '  }',
      '',
      '  window.openInPortalHiringFormV271 = function(optSubTab, optFormIdx) {',
      '    if (optSubTab === "EXT" || optSubTab === "REQ") HF271.activeTab = optSubTab;',
      '    var idx = (typeof optFormIdx === "number" && optFormIdx >= 0) ? optFormIdx : ensureHiringInFormsList271_();',
      '    if (typeof state !== "undefined" && state) {',
      '      if (state.workspace !== "ops" && typeof window.switchWorkspace === "function") {',
      '        try { window.switchWorkspace("ops"); } catch (_eWs) {}',
      '      }',
      '      if (state.subTab !== "forms_suite" && typeof window.switchSubTab === "function") {',
      '        try { window.switchSubTab("forms_suite"); } catch (_eSt) {}',
      '      }',
      '      if (idx >= 0 && state.forms && state.forms[idx]) {',
      '        state.activeFormObj = state.forms[idx];',
      '      }',
      '    }',
      '    if (typeof window.ensureFormsInnerTabStripV123_ === "function") {',
      '      try { window.ensureFormsInnerTabStripV123_(); } catch (_eStrip) {}',
      '    }',
      '    document.querySelectorAll("#formsInnerPillsV123 .smyk-fpill-v123").forEach(function(b) { b.classList.remove("active"); });',
      '    if (idx >= 0) {',
      '      var pill = document.getElementById("sub_form_" + idx);',
      '      if (pill) pill.classList.add("active");',
      '    }',
      '    var fhb = document.getElementById("formsHeaderBar"); if (fhb) fhb.style.display = "flex";',
      '    var backB = document.getElementById("allFormsBackBtn"); if (backB) backB.style.display = "inline-flex";',
      '    var newTB = document.getElementById("openFormNewTabBtn"); if (newTB) newTB.style.display = "none";',
      '    var relB = document.getElementById("reloadFormBtn"); if (relB) relB.style.display = "none";',
      '    var ttl = document.getElementById("activeFormTitle"); if (ttl) ttl.textContent = "Staff & Trainer Hiring Form";',
      '    var sub = document.getElementById("activeFormSub"); if (sub) sub.textContent = "Submit a new branch staff or trainer requirement, or log an external trainer batch.";',
      '    var wrap = document.getElementById("formsFrameWrap");',
      '    if (wrap) renderHiringFormDom271_(wrap);',
      '  };',
      '',
      '  function loadHiringBootstrap271_(forceReload) {',
      '    if (HF271.loading) return;',
      '    HF271.loading = true;',
      '    var wrap = document.getElementById("formsFrameWrap");',
      '    if (wrap && !HF271.boot) {',
      '      wrap.innerHTML = "<div class=\\"hf271-wrap\\"><div class=\\"hf271-card\\" style=\\"text-align:center;padding:28px;color:#475569;font-weight:600;\\">Loading Hiring Form...</div></div>";',
      '    }',
      '    var creds = (typeof state !== "undefined" && state && state.creds) ? state.creds : {};',
      '    if (!(window.google && google.script && google.script.run)) {',
      '      HF271.loading = false;',
      '      HF271.boot = { branches: (typeof state !== "undefined" && state && state.branches) || [], courses: [], recentRequests: [], isHrOrAdmin: false };',
      '      if (wrap) renderHiringFormDom271_(wrap);',
      '      return;',
      '    }',
      '    google.script.run',
      '      .withSuccessHandler(function(res) {',
      '        HF271.loading = false;',
      '        HF271.boot = res || { branches: [], courses: [], recentRequests: [] };',
      '        var w2 = document.getElementById("formsFrameWrap");',
      '        if (w2 && state && state.activeFormObj && state.activeFormObj.key === "hiring") renderHiringFormDom271_(w2);',
      '      })',
      '      .withFailureHandler(function(err) {',
      '        HF271.loading = false;',
      '        HF271.boot = { branches: (typeof state !== "undefined" && state && state.branches) || [], courses: [], recentRequests: [], isHrOrAdmin: false };',
      '        HF271.bannerKind = "err";',
      '        HF271.bannerMsg = (err && err.message) ? err.message : String(err);',
      '        var w2 = document.getElementById("formsFrameWrap");',
      '        if (w2) renderHiringFormDom271_(w2);',
      '      })',
      '      .getBlindHiringFormBootstrapV271(creds);',
      '  }',
      '',
      '  function renderHiringFormDom271_(wrap) {',
      '    if (!HF271.boot) {',
      '      loadHiringBootstrap271_(false);',
      '      return;',
      '    }',
      '    var b = HF271.boot;',
      '    var brList = (b.branches && b.branches.length) ? b.branches : ((typeof state !== "undefined" && state && state.branches) || []);',
      '    var brOpts = brList.length',
      '      ? brList.map(function(x) { return "<option value=\\"" + esc271_(x) + "\\">" + esc271_(x) + "</option>"; }).join("")',
      '      : "<option value=\\"\\">Select Branch</option>";',
      '    var crsList = (b.courses && b.courses.length) ? b.courses : [];',
      '    var dlHtml = "<datalist id=\\"hf271CourseList\\">" + crsList.map(function(c) { return "<option value=\\"" + esc271_(c) + "\\">"; }).join("") + "</datalist>";',
      '',
      '    var hrBtnHtml = (b.isHrOrAdmin && typeof window.openSamyakSuperSuiteV140 === "function")',
      '      ? "<button type=\\"button\\" class=\\"hf271-btn-ghost\\" onclick=\\"window.openSamyakSuperSuiteV140(\'HIRING\')\\">Open HR Hiring Board &rarr;</button>"',
      '      : "";',
      '',
      '    var msgCls = HF271.bannerMsg ? ("hf271-msg " + (HF271.bannerKind === "err" ? "err" : "ok")) : "hf271-msg";',
      '    var formHtml = "";',
      '    if (HF271.activeTab === "REQ") {',
      '      formHtml =',
      '        "<div class=\\"hf271-card\\">" +',
      '          "<div class=\\"hf271-grid\\">" +',
      '            "<div class=\\"hf271-field\\"><label>Branch *</label><select id=\\"hf271ReqBranch\\">" + brOpts + "</select></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Role Needed *</label><select id=\\"hf271ReqRole\\"><option value=\\"Faculty / Trainer\\">Faculty / Trainer</option><option value=\\"Academic Counselor\\">Academic Counselor</option><option value=\\"Telecaller\\">Telecaller</option><option value=\\"Branch Manager\\">Branch Manager</option><option value=\\"Support / Admin Staff\\">Support / Admin Staff</option></select></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Employment Type *</label><select id=\\"hf271ReqType\\"><option value=\\"Salaried Part Time\\">Part-Time Salaried</option><option value=\\"Salaried Full Time\\">Full-Time Salaried</option><option value=\\"External\\">External Trainer (Per Batch)</option><option value=\\"Online Live\\">Online Live Trainer</option></select></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Course / Subject or Role Details *</label><input id=\\"hf271ReqCourse\\" list=\\"hf271CourseList\\" autocomplete=\\"off\\" placeholder=\\"e.g. Python, Tally + GST, AutoCAD, Counselor\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Required Batch Time / Shift *</label><input id=\\"hf271ReqShift\\" autocomplete=\\"off\\" placeholder=\\"e.g. 4:00 PM - 7:00 PM or 10 AM - 6 PM\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>How Urgent Is This Requirement? *</label><select id=\\"hf271ReqUrg\\"><option value=\\"3 Days is OK\\">Within 3 Days</option><option value=\\"Immediate\\">Immediate (1-2 Days)</option><option value=\\"One Week\\">Within 1 Week</option></select></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Waiting Student Fee Value (&#8377;)</label><input type=\\"number\\" id=\\"hf271ReqImpact\\" min=\\"0\\" step=\\"500\\" placeholder=\\"e.g. 25000 (0 if non-teaching role)\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Proposed Monthly / Batch Budget (&#8377;)</label><input type=\\"number\\" id=\\"hf271ReqPay\\" min=\\"0\\" step=\\"500\\" autocomplete=\\"off\\" placeholder=\\"Optional — visible only to HR & Accounts\\"><div class=\\"hf271-hint\\">Kept strictly confidential with HR &amp; Accounts.</div></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Waiting Student Names / Count</label><input id=\\"hf271ReqStudents\\" autocomplete=\\"off\\" placeholder=\\"e.g. 4 students waiting for evening batch\\"></div>" +',
      '          "</div>" +',
      '          "<div class=\\"hf271-grid\\" style=\\"margin-top:12px;\\">" +',
      '            "<div class=\\"hf271-field\\"><label>If Replacement, Why Previous Person Left (Optional)</label><input id=\\"hf271ReqWhy\\" autocomplete=\\"off\\" placeholder=\\"New batch demand or replacement reason\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Key Skills &amp; Expectations *</label><input id=\\"hf271ReqNotes\\" autocomplete=\\"off\\" placeholder=\\"Practical topics, language comfort, or interview availability\\"></div>" +',
      '          "</div>" +',
      '          "<div style=\\"margin-top:16px;display:flex;justify-content:flex-end;gap:10px;\\">" +',
      '            "<button type=\\"button\\" id=\\"hf271SubmitBtn\\" class=\\"hf271-btn-primary\\" onclick=\\"window.submitHiringFormV271(\'REQ\')\\">Submit Hiring Request</button>" +',
      '          "</div>" +',
      '        "</div>";',
      '    } else {',
      '      formHtml =',
      '        "<div class=\\"hf271-card\\">" +',
      '          "<div class=\\"hf271-grid\\">" +',
      '            "<div class=\\"hf271-field\\"><label>Branch *</label><select id=\\"hf271ExtBranch\\">" + brOpts + "</select></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Course / Module Name *</label><input id=\\"hf271ExtCourse\\" list=\\"hf271CourseList\\" autocomplete=\\"off\\" placeholder=\\"e.g. SolidWorks, ZBrush, ADID 3ds Max\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>External Trainer Full Name *</label><input id=\\"hf271ExtName\\" autocomplete=\\"off\\" placeholder=\\"Trainer Full Name\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Trainer 10-Digit Mobile *</label><input id=\\"hf271ExtMob\\" maxlength=\\"10\\" inputmode=\\"numeric\\" autocomplete=\\"off\\" placeholder=\\"10-digit mobile number\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Expected Course Duration (Days) *</label><input type=\\"number\\" id=\\"hf271ExtDays\\" value=\\"30\\" min=\\"3\\" max=\\"365\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Number of Students in Batch *</label><input type=\\"number\\" id=\\"hf271ExtCnt\\" value=\\"1\\" min=\\"1\\" max=\\"200\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Total Student Course Fees for Batch (&#8377;) *</label><input type=\\"number\\" id=\\"hf271ExtPool\\" min=\\"0\\" step=\\"500\\" placeholder=\\"e.g. 30000\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Agreed Trainer Total Batch Fee (&#8377;) *</label><input type=\\"number\\" id=\\"hf271ExtPay\\" min=\\"0\\" step=\\"500\\" autocomplete=\\"off\\" placeholder=\\"e.g. 9000\\"><div class=\\"hf271-hint\\">Sent privately for HR &amp; Accounts verification.</div></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Arranged Through *</label><select id=\\"hf271ExtChan\\"><option value=\\"HIRING_TEAM\\">Central Hiring Team</option><option value=\\"BRANCH_LOCAL\\">Branch Local Trainer</option></select></div>" +',
      '          "</div>" +',
      '          "<div class=\\"hf271-grid\\" style=\\"margin-top:12px;\\">" +',
      '            "<div class=\\"hf271-field\\"><label>Student Names &amp; Enrolment IDs *</label><input id=\\"hf271ExtStu\\" autocomplete=\\"off\\" placeholder=\\"e.g. Rahul Sharma (2612-21045)\\"></div>" +',
      '            "<div class=\\"hf271-field\\"><label>Schedule &amp; Notes</label><input id=\\"hf271ExtNotes\\" autocomplete=\\"off\\" placeholder=\\"Batch start date, class timing, or advance UTR if any\\"></div>" +',
      '          "</div>" +',
      '          "<div style=\\"margin-top:16px;display:flex;justify-content:flex-end;gap:10px;\\">" +',
      '            "<button type=\\"button\\" id=\\"hf271SubmitBtn\\" class=\\"hf271-btn-primary\\" onclick=\\"window.submitHiringFormV271(\'EXT\')\\">Submit External Trainer Batch</button>" +',
      '          "</div>" +',
      '        "</div>";',
      '    }',
      '',
      '    var recRows = b.recentRequests || [];',
      '    var recHtml = recRows.length ? (',
      '      "<div class=\\"hf271-card\\">" +',
      '        "<div style=\\"display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;\\"><strong style=\\"font-size:13.5px;\\">Recent Hiring Requests for Your Branch</strong><button type=\\"button\\" style=\\"border:1px solid #cbd5e1;background:#f8fafc;border-radius:7px;padding:4px 10px;font-size:11.5px;font-weight:700;cursor:pointer;\\" onclick=\\"window.refreshHiringFormV271()\\">Refresh</button></div>" +',
      '        "<div style=\\"overflow-x:auto;\\"><table class=\\"hf271-tbl\\"><thead><tr><th>Date</th><th>Branch</th><th>Course / Role</th><th>Type</th><th>Shift</th><th>Assigned Desk</th><th>Status</th></tr></thead><tbody>" +',
      '        recRows.map(function(r) {',
      '          return "<tr><td>" + esc271_(r.date) + "</td><td>" + esc271_(r.branch) + "</td><td><strong>" + esc271_(r.courseOrRole) + "</strong></td><td>" + esc271_(r.hiringType) + "</td><td>" + esc271_(r.shift) + "</td><td>" + esc271_(r.assignedTo) + "</td><td><span class=\\"hf271-pill\\">" + esc271_(r.status) + "</span></td></tr>";',
      '        }).join("") +',
      '        "</tbody></table></div></div>"',
      '    ) : "";',
      '',
      '    wrap.innerHTML =',
      '      "<div class=\\"hf271-wrap\\">" +',
      '        dlHtml +',
      '        "<div class=\\"hf271-hero\\">" +',
      '          "<div><h3>Staff &amp; Trainer Hiring Request Form</h3><p>Raise a salaried staff/faculty requirement or register an external trainer batch for your branch.</p></div>" +',
      '          hrBtnHtml +',
      '        "</div>" +',
      '        "<div class=\\"hf271-tabs\\">" +',
      '          "<button type=\\"button\\" class=\\"hf271-tab" + (HF271.activeTab === "REQ" ? " active" : "") + "\\" onclick=\\"window.switchHiringFormModeV271(\'REQ\')\\">1. Request Salaried / Batch Staff or Trainer</button>" +',
      '          "<button type=\\"button\\" class=\\"hf271-tab" + (HF271.activeTab === "EXT" ? " active" : "") + "\\" onclick=\\"window.switchHiringFormModeV271(\'EXT\')\\">2. Log External Trainer Batch Assignment</button>" +',
      '        "</div>" +',
      '        "<div id=\\"hf271Banner\\" class=\\"" + msgCls + "\\">" + esc271_(HF271.bannerMsg) + "</div>" +',
      '        formHtml +',
      '        recHtml +',
      '      "</div>";',
      '  }',
      '',
      '  window.switchHiringFormModeV271 = function(mode) {',
      '    HF271.activeTab = mode === "EXT" ? "EXT" : "REQ";',
      '    HF271.bannerMsg = "";',
      '    var wrap = document.getElementById("formsFrameWrap");',
      '    if (wrap) renderHiringFormDom271_(wrap);',
      '  };',
      '',
      '  window.refreshHiringFormV271 = function() {',
      '    HF271.boot = null;',
      '    loadHiringBootstrap271_(true);',
      '  };',
      '',
      '  window.submitHiringFormV271 = function(mode) {',
      '    if (HF271.submitting) return;',
      '    var payload = {};',
      '    if (mode === "EXT") {',
      '      payload = {',
      '        mode: "EXTERNAL_BATCH",',
      '        branch: (document.getElementById("hf271ExtBranch") || {}).value || "",',
      '        course: (document.getElementById("hf271ExtCourse") || {}).value || "",',
      '        trainerName: (document.getElementById("hf271ExtName") || {}).value || "",',
      '        trainerMobile: (document.getElementById("hf271ExtMob") || {}).value || "",',
      '        durationDays: (document.getElementById("hf271ExtDays") || {}).value || "30",',
      '        studentCount: (document.getElementById("hf271ExtCnt") || {}).value || "1",',
      '        studentFeePoolRs: (document.getElementById("hf271ExtPool") || {}).value || "0",',
      '        proposedPayRs: (document.getElementById("hf271ExtPay") || {}).value || "0",',
      '        hireChannel: (document.getElementById("hf271ExtChan") || {}).value || "HIRING_TEAM",',
      '        studentNames: (document.getElementById("hf271ExtStu") || {}).value || "",',
      '        notes: (document.getElementById("hf271ExtNotes") || {}).value || ""',
      '      };',
      '      if (!payload.branch || !payload.course || !payload.trainerName || String(payload.trainerMobile).replace(/\\D/g, "").length !== 10) {',
      '        HF271.bannerKind = "err";',
      '        HF271.bannerMsg = "Please fill Branch, Course, Trainer Full Name, and a valid 10-digit Mobile Number.";',
      '        var wErr = document.getElementById("formsFrameWrap"); if (wErr) renderHiringFormDom271_(wErr);',
      '        return;',
      '      }',
      '    } else {',
      '      payload = {',
      '        mode: "REQUISITION",',
      '        branch: (document.getElementById("hf271ReqBranch") || {}).value || "",',
      '        roleNeeded: (document.getElementById("hf271ReqRole") || {}).value || "Faculty / Trainer",',
      '        hiringType: (document.getElementById("hf271ReqType") || {}).value || "Salaried Part Time",',
      '        course: (document.getElementById("hf271ReqCourse") || {}).value || "",',
      '        shift: (document.getElementById("hf271ReqShift") || {}).value || "",',
      '        urgency: (document.getElementById("hf271ReqUrg") || {}).value || "3 Days is OK",',
      '        impactRs: (document.getElementById("hf271ReqImpact") || {}).value || "0",',
      '        proposedPayRs: (document.getElementById("hf271ReqPay") || {}).value || "0",',
      '        studentNames: (document.getElementById("hf271ReqStudents") || {}).value || "",',
      '        whyLeft: (document.getElementById("hf271ReqWhy") || {}).value || "",',
      '        notes: (document.getElementById("hf271ReqNotes") || {}).value || ""',
      '      };',
      '      if (!payload.branch || !payload.course || !payload.shift) {',
      '        HF271.bannerKind = "err";',
      '        HF271.bannerMsg = "Please select Branch, enter Course / Role Details, and fill Required Batch Time / Shift.";',
      '        var bEl = document.getElementById("hf271Banner");',
      '        if (bEl) { bEl.className = "hf271-msg err"; bEl.textContent = HF271.bannerMsg; }',
      '        return;',
      '      }',
      '    }',
      '',
      '    HF271.submitting = true;',
      '    var btn = document.getElementById("hf271SubmitBtn");',
      '    if (btn) { btn.disabled = true; btn.textContent = "Submitting..."; }',
      '    var creds = (typeof state !== "undefined" && state && state.creds) ? state.creds : {};',
      '    google.script.run',
      '      .withSuccessHandler(function(res) {',
      '        HF271.submitting = false;',
      '        HF271.bannerKind = "ok";',
      '        HF271.bannerMsg = (res && res.message) ? res.message : "Hiring request submitted.";',
      '        if (typeof window.showToast === "function") window.showToast(HF271.bannerMsg, "success");',
      '        HF271.boot = null;',
      '        loadHiringBootstrap271_(true);',
      '      })',
      '      .withFailureHandler(function(err) {',
      '        HF271.submitting = false;',
      '        if (btn) { btn.disabled = false; btn.textContent = mode === "EXT" ? "Submit External Trainer Batch" : "Submit Hiring Request"; }',
      '        var msg = (err && err.message) ? err.message : String(err);',
      '        HF271.bannerKind = "err";',
      '        HF271.bannerMsg = msg;',
      '        var bEl2 = document.getElementById("hf271Banner");',
      '        if (bEl2) { bEl2.className = "hf271-msg err"; bEl2.textContent = msg; }',
      '        if (typeof window.showToast === "function") window.showToast(msg, "error");',
      '      })',
      '      .submitBlindHiringRequisitionV271(creds, payload);',
      '  };',
      '',
      '  function wrapFormSelectorFn271_(fn) {',
      '    if (typeof fn !== "function") return fn;',
      '    if (fn.__hf271Wrapped) return fn;',
      '    var wrapped = function(formIdx) {',
      '      ensureHiringInFormsList271_();',
      '      var f = (typeof state !== "undefined" && state && state.forms) ? state.forms[formIdx] : null;',
      '      if (f && f.key === "hiring") {',
      '        window.openInPortalHiringFormV271("REQ", formIdx);',
      '        return;',
      '      }',
      '      return fn.apply(this, arguments);',
      '    };',
      '    wrapped.__hf271Wrapped = true;',
      '    return wrapped;',
      '  }',
      '',
      '  function installOrderIndependentFormSelectorLocks271_() {',
      '    ["selectFormTab", "selectFormItem"].forEach(function(prop) {',
      '      try {',
      '        var current = window[prop];',
      '        var desc = Object.getOwnPropertyDescriptor(window, prop);',
      '        if (desc && !desc.configurable) {',
      '          if (typeof current === "function") window[prop] = wrapFormSelectorFn271_(current);',
      '          return;',
      '        }',
      '        var internalVal = wrapFormSelectorFn271_(current);',
      '        Object.defineProperty(window, prop, {',
      '          configurable: true,',
      '          enumerable: true,',
      '          get: function() { return internalVal; },',
      '          set: function(newFn) { internalVal = wrapFormSelectorFn271_(newFn); }',
      '        });',
      '      } catch (_eDef) {',
      '        if (typeof window[prop] === "function") window[prop] = wrapFormSelectorFn271_(window[prop]);',
      '      }',
      '    });',
      '',
      '    try {',
      '      var curMeta = window.getFormMeta;',
      '      var dMeta = Object.getOwnPropertyDescriptor(window, "getFormMeta");',
      '      if (!dMeta || dMeta.configurable) {',
      '        var wrapMeta = function(fn) {',
      '          if (typeof fn !== "function" || fn.__hf271Meta) return fn;',
      '          var wm = function(f) {',
      '            if (f && f.key === "hiring") {',
      '              return {',
      '                ico: "&#129309;",',
      '                tag: "Staff & Trainer Hiring",',
      '                desc: "Raise a salaried faculty/counselor requirement or log an external trainer batch for your branch."',
      '              };',
      '            }',
      '            return fn.apply(this, arguments);',
      '          };',
      '          wm.__hf271Meta = true;',
      '          return wm;',
      '        };',
      '        var metaVal = wrapMeta(curMeta);',
      '        Object.defineProperty(window, "getFormMeta", {',
      '          configurable: true,',
      '          enumerable: true,',
      '          get: function() { return metaVal; },',
      '          set: function(nf) { metaVal = wrapMeta(nf); }',
      '        });',
      '      }',
      '    } catch (_eMeta) {}',
      '  }',
      '',
      '  installOrderIndependentFormSelectorLocks271_();',
      '',
      '  function checkDeepLinkOrSync271_() {',
      '    if (isPublicOrStudentView271_()) return;',
      '    ensureHiringInFormsList271_();',
      '    try {',
      '      var sp = new URLSearchParams(window.location.search || "");',
      '      var pr = String(sp.get("portal") || "").toLowerCase();',
      '      if (!window.__hf271DeepLinked && typeof state !== "undefined" && state && state.user && (pr === "hiring_req" || pr === "hiring_ext")) {',
      '        window.__hf271DeepLinked = true;',
      '        window.openInPortalHiringFormV271(pr === "hiring_ext" ? "EXT" : "REQ");',
      '      }',
      '    } catch (_eDl) {}',
      '  }',
      '',
      '  if (document.readyState === "loading") {',
      '    document.addEventListener("DOMContentLoaded", checkDeepLinkOrSync271_);',
      '  } else {',
      '    checkDeepLinkOrSync271_();',
      '  }',
      '  setTimeout(checkDeepLinkOrSync271_, 900);',
      '})();',
      '</script>'
    ].join('\n');
  }

  function injectHiringAddonIntoHtml271_(rawHtml) {
    var h = String(rawHtml || '');
    if (!h || h.indexOf('smykHiringFormServiceV271Js') !== -1) return h;
    if (h.indexOf('portalApp') === -1 && h.indexOf('formsFrameWrap') === -1) return h;
    var addon = buildHiringFormClientAddonHtml271_();
    var closeIdx = h.lastIndexOf('</body>');
    if (closeIdx !== -1) {
      return h.slice(0, closeIdx) + '\n' + addon + '\n' + h.slice(closeIdx);
    }
    return h + '\n' + addon;
  }

  function wrapHiringHtmlOutput271_(outObj) {
    if (!outObj || outObj.__hf271WrappedOut) return outObj;
    try { outObj.__hf271WrappedOut = true; } catch (_e) {}
    if (typeof outObj.getContent === 'function' && typeof outObj.setContent === 'function') {
      var origSet = outObj.setContent;
      outObj.setContent = function(newHtml) {
        return origSet.call(outObj, injectHiringAddonIntoHtml271_(newHtml));
      };
      try {
        var cur = outObj.getContent();
        if (cur && cur.indexOf('smykHiringFormServiceV271Js') === -1) {
          origSet.call(outObj, injectHiringAddonIntoHtml271_(cur));
        }
      } catch (_eInit) {}
    }
    return outObj;
  }

  function installOrderIndependentHiringHtmlHook271_() {
    if (typeof HtmlService === 'undefined' || !HtmlService || HtmlService.__hf271Hooked) return;
    try { HtmlService.__hf271Hooked = true; } catch (_e) {}

    if (typeof HtmlService.createHtmlOutput === 'function') {
      var origCreate = HtmlService.createHtmlOutput;
      HtmlService.createHtmlOutput = function(htmlOpt) {
        var arg = (typeof htmlOpt === 'string') ? injectHiringAddonIntoHtml271_(htmlOpt) : htmlOpt;
        var out = (arguments.length > 0) ? origCreate.call(HtmlService, arg) : origCreate.call(HtmlService);
        return wrapHiringHtmlOutput271_(out);
      };
    }
    if (typeof HtmlService.createHtmlOutputFromFile === 'function') {
      var origFromFile = HtmlService.createHtmlOutputFromFile;
      HtmlService.createHtmlOutputFromFile = function(filename) {
        return wrapHiringHtmlOutput271_(origFromFile.call(HtmlService, filename));
      };
    }
    if (typeof HtmlService.createTemplateFromFile === 'function') {
      var origTpl = HtmlService.createTemplateFromFile;
      HtmlService.createTemplateFromFile = function(filename) {
        var tpl = origTpl.call(HtmlService, filename);
        if (tpl && typeof tpl.evaluate === 'function' && !tpl.__hf271Tpl) {
          tpl.__hf271Tpl = true;
          var origEval = tpl.evaluate;
          tpl.evaluate = function() {
            return wrapHiringHtmlOutput271_(origEval.apply(this, arguments));
          };
        }
        return tpl;
      };
    }
  }

  installOrderIndependentHiringHtmlHook271_();

  g.__smykHf271_activate = runOnceActivateHiringFormService_;
  g.__smykHf271_boot = getBlindHiringFormBootstrapInner_;
  g.__smykHf271_submit = submitBlindHiringRequisitionInner_;
})(typeof globalThis !== 'undefined' ? globalThis : this);

function RUN_ONCE_ACTIVATE_HIRING_FORM_SERVICE() {
  return globalThis.__smykHf271_activate();
}
function getBlindHiringFormBootstrapV271(creds) {
  return globalThis.__smykHf271_boot(creds);
}
function submitBlindHiringRequisitionV271(creds, payload) {
  return globalThis.__smykHf271_submit(creds, payload);
}