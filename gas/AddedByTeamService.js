/**
 * ============================================================================
 * SAMYAK ONE PORTAL — ORDER-INDEPENDENT "ADDED BY TEAM" SERVICE & ALIGNMENT GUARD
 * File: AddedByTeamService.gs (v26.7.0-ORDER-INDEPENDENT)
 * ----------------------------------------------------------------------------
 * ZERO FILE-ORDER DEPENDENCY (WORKS AT TOP, MIDDLE, OR BOTTOM — FUTURE-PROOF):
 *   - Replaces legacy ZZZ1_SamyakAddedByTeamAndAlignV255 & ZZZZ_ZZZZ_* patch files
 *     (you can safely delete old ZZZ1 / ZZZZ_ZZZZ Added-By patch files).
 *   - Uses composable global property descriptors (Object.defineProperty on
 *     globalThis), lazy entry-point binding on authenticateUser_ / openPortalSheet_,
 *     and a direct HtmlService.createHtmlOutput hook so ANY future file added
 *     above OR below this file (even with its own private doGet RAM cache or
 *     reassigned helpers) automatically preserves the Added By Team dropdown
 *     and server rules without ever needing this file moved to the bottom!
 *   - Client side locks #adAddedBy.innerHTML via Object.defineProperty +
 *     MutationObserver, removes legacy Z2 280-staff quick-filters, hooks
 *     Corrections (#cfFieldSel = 'addedBy'), and bypasses 12h IndexedDB caches
 *     via dedicated getAddedByTeamLiveBundleV266().
 * ============================================================================
 */

(function installSamyakAddedByLockproofV266_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  var CFG266 = {
    VERSION: 'v26.7.0-ORDER-INDEPENDENT',
    HUB_SHEET_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
    WS1_SHEET_ID: '1zEkkj5cXZU9-BEDZoVhIUaonmd3J_iBgrMlz3uK5hbk',
    ADMISSIONS_SHEET_ID: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
    DASHBOARD_SHEET_ID: '1M8xpCaGDN90vSF2NTfbQuTaYkcMlE5mMgOYZSCbADnI',
    CONFIG_TAB: 'Added_By_Team_Config',
    MASTER_DROPDOWNS_TAB: '_Master_Dropdowns',
    RULES_TAB: '_Portal_Hardening_Rules_Config',
    RULE_ID: 'RULE_ADDED_BY_EXCLUSIVE_TEAM_PLUS_BRANCH',
    CACHE_KEY_CFG: 'SMYK_ADDED_BY_TEAM_CFG_V266',
    OUTER_SHELL_KEY: 'SMYK_OUTER_SHELL_AB_V266',
    ADMISSIONS_TABS: ['Samyak', 'Distance', 'English', 'RS-CIT'],
    CONFIG_HEADERS: [
      'Staff_Canonical_Name',
      'Short_Pivot_Alias',
      'Email_ID',
      'Emp_Code',
      'Role_Desk',
      'Active',
      'Scope',
      'Notes',
      'Updated_IST'
    ],
    DEFAULT_SEED_ROWS: [
      ['Sangeeta Gupta', 'SangeetaG', 'sangeetacnc123@gmail.com', 'SMYK00217', 'Central Lead Added-By Team', 'YES', 'ALL_BRANCHES', 'Central Lead Desk (#1 in 2026 Added By); Head Office', '2026-12-04 15:20'],
      ['Ruchita Biyani', 'Ruchita', 'ruchitabiyani6@gmail.com', 'SMYK00263', 'Central Lead Added-By Team', 'YES', 'ALL_BRANCHES', 'Central Lead Desk (#2 in 2026 Added By); Head Office', '2026-12-04 15:20'],
      ['JP - Rakhi Sharma', 'Rakhi', 'rakhisharma8696901279@gmail.com', 'SMYK00206', 'Central Lead Added-By Team', 'YES', 'ALL_BRANCHES', 'Central Lead Desk (#3 in 2026 Added By); Cross-branch + Gopalpura', '2026-12-04 15:20'],
      ['Neha Rathore', 'NehaR', 'neha.rathore987@gmail.com', 'SMYK00287', 'Central Lead Added-By Team', 'YES', 'ALL_BRANCHES', 'Central Lead Desk (#4 in 2026 Added By); Head Office', '2026-12-04 15:20'],
      ['Kanu Jain', 'Kanu', 'kanuceo@gmail.com', 'SMYK00154', 'Central Lead Added-By Team', 'YES', 'ALL_BRANCHES', 'Central Lead Desk (#5 in 2026 Added By); Head Office / ALL', '2026-12-04 15:20'],
      ['Ayushi Sharma', 'Ayushi', 'ayashisharma429@gmail.com', 'SMYK00121', 'Central Lead Added-By Team', 'YES', 'ALL_BRANCHES', 'Central Lead Desk (#6 in 2026 Added By); Head Office', '2026-12-04 15:20'],
      ['Aarti Yadav', 'AartiYadav', 'aartyy8385@gmail.com', 'SMYK00617', 'Central Lead Support', 'YES', 'ALL_BRANCHES', 'Head Office Lead Support', '2026-12-04 15:20'],
      ['Priyanka Joshi', 'Priyanka', 'pkg70431@gmail.com', 'SMYK00198', 'Central Lead Support', 'YES', 'ALL_BRANCHES', 'Head Office Lead Support', '2026-12-04 15:20'],
      ['Aliza Khan', 'Aliza', 'aliza747188@gmail.com', 'SMYK00391', 'Central Lead Support', 'YES', 'ALL_BRANCHES', 'HQ Lead Support', '2026-12-04 15:20']
    ]
  };

  var RAM_CFG_266 = { data: null, exp: 0 };
  var ADM_HDR_CHECKED_266 = {};

  var clean266_ = function(v) {
    if (v === null || v === undefined) return '';
    return String(v).replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
  };

  var stripCityPrefix266_ = function(v) {
    return clean266_(v).replace(/^[A-Za-z]{2,4}\s*-\s*/, '').trim();
  };

  var normCompact266_ = function(v) {
    var s = stripCityPrefix266_(v);
    s = s.replace(/\([^)]*\)/g, ' ');
    s = s.replace(/^(mr|mrs|ms|miss|dr|shri|smt)\.?\s+/i, '');
    return s.toLowerCase().replace(/[^a-z0-9]/g, '');
  };

  var nowIstStr266_ = function() {
    try {
      return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm');
    } catch (_e) {
      return new Date().toISOString().slice(0, 16).replace('T', ' ');
    }
  };

  var isAdminOrSubAdmin266_ = function(user) {
    if (!user) return false;
    var em = clean266_(user.email).toLowerCase();
    if (typeof g.isFounderEmail_ === 'function' && g.isFounderEmail_(em)) return true;
    if (typeof g.isStrictTrueAdminV95_ === 'function' && g.isStrictTrueAdminV95_(user)) return true;
    var rl = clean266_(user.role);
    return /(super\s*admin|superadmin|sub[\s\-]*admin|admin|founder|cmd)/i.test(rl);
  };

  var buildStateFromRows266_ = function(rawRows, exclusiveRuleFlag) {
    var rows = [];
    var activeNames = [];
    var seenCanon = {};
    var aliasToCanon = {};
    var canonToShort = {};

    var src = (Array.isArray(rawRows) && rawRows.length > 0)
      ? rawRows
      : CFG266.DEFAULT_SEED_ROWS;

    for (var i = 0; i < src.length; i++) {
      var r = src[i] || [];
      var canon = clean266_(r[0]);
      if (!canon || canon.toLowerCase() === 'staff_canonical_name') continue;
      var shortAlias = clean266_(r[1]);
      var email = clean266_(r[2]).toLowerCase();
      var empCode = clean266_(r[3]);
      var desk = clean266_(r[4]) || 'Central Lead Added-By Team';
      var actRaw = clean266_(r[5]).toUpperCase();
      var isActive = (actRaw === '' || actRaw === 'YES' || actRaw === 'TRUE' || actRaw === '1' || actRaw === 'Y');
      var scope = clean266_(r[6]) || 'ALL_BRANCHES';
      var notes = clean266_(r[7]);
      var updatedIst = clean266_(r[8]);

      var lowCanon = canon.toLowerCase();
      if (seenCanon[lowCanon]) continue;
      seenCanon[lowCanon] = true;

      rows.push({
        canonicalName: canon,
        shortAlias: shortAlias,
        email: email,
        empCode: empCode,
        roleDesk: desk,
        active: isActive ? 'YES' : 'NO',
        scope: scope,
        notes: notes,
        updatedIst: updatedIst
      });

      if (isActive) {
        activeNames.push(canon);
        aliasToCanon[lowCanon] = canon;
        var cFull = lowCanon.replace(/[^a-z0-9]/g, '');
        if (cFull) aliasToCanon[cFull] = canon;
        var cBare = normCompact266_(canon);
        if (cBare) aliasToCanon[cBare] = canon;
        var bareSpaced = stripCityPrefix266_(canon).toLowerCase();
        if (bareSpaced) aliasToCanon[bareSpaced] = canon;
        if (shortAlias) {
          aliasToCanon[shortAlias.toLowerCase()] = canon;
          var sComp = shortAlias.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (sComp) aliasToCanon[sComp] = canon;
          canonToShort[lowCanon] = shortAlias;
        }
        if (email) aliasToCanon[email] = canon;
      }
    }

    activeNames.sort(function(a, b) {
      return a.toLowerCase().localeCompare(b.toLowerCase());
    });

    return {
      ok: true,
      version: CFG266.VERSION,
      exclusiveRule: exclusiveRuleFlag !== false,
      addedByTeamAll: activeNames,
      rows: rows,
      aliasToCanon: aliasToCanon,
      canonToShort: canonToShort
    };
  };

  var loadAddedByTeamConfig266_ = function(forceRefresh) {
    var now = Date.now();
    if (!forceRefresh && RAM_CFG_266.data && RAM_CFG_266.exp > now) {
      return RAM_CFG_266.data;
    }

    if (!forceRefresh) {
      try {
        if (typeof CacheService !== 'undefined' && CacheService && typeof CacheService.getScriptCache === 'function') {
          var cRaw = CacheService.getScriptCache().get(CFG266.CACHE_KEY_CFG);
          if (cRaw) {
            var parsed = JSON.parse(cRaw);
            if (parsed && Array.isArray(parsed.addedByTeamAll) && parsed.addedByTeamAll.length > 0) {
              RAM_CFG_266 = { data: parsed, exp: now + 600000 };
              return parsed;
            }
          }
        }
      } catch (_eC) {}
    }

    var fetchedRows = [];
    var exclusiveFlag = true;
    var hubIds = [CFG266.HUB_SHEET_ID, CFG266.WS1_SHEET_ID];

    for (var hIdx = 0; hIdx < hubIds.length; hIdx++) {
      var hid = hubIds[hIdx];
      if (!hid) continue;
      try {
        if (typeof Sheets !== 'undefined' && Sheets.Spreadsheets && Sheets.Spreadsheets.Values) {
          var bRes = Sheets.Spreadsheets.Values.batchGet(hid, {
            ranges: [
              "'" + CFG266.CONFIG_TAB + "'!A2:I200",
              "'" + CFG266.RULES_TAB + "'!A2:D80"
            ],
            valueRenderOption: 'FORMATTED_VALUE'
          });
          var vRanges = (bRes && bRes.valueRanges) ? bRes.valueRanges : [];
          if (vRanges[0] && Array.isArray(vRanges[0].values) && vRanges[0].values.length > 0) {
            fetchedRows = vRanges[0].values;
          }
          if (vRanges[1] && Array.isArray(vRanges[1].values)) {
            for (var ri = 0; ri < vRanges[1].values.length; ri++) {
              var rr = vRanges[1].values[ri] || [];
              if (clean266_(rr[0]) === CFG266.RULE_ID) {
                var rv = clean266_(rr[3]).toUpperCase();
                exclusiveFlag = !(rv === 'FALSE' || rv === 'NO' || rv === '0' || rv === 'OFF');
                break;
              }
            }
          }
          if (fetchedRows.length > 0) break;
        }
      } catch (_eApi) {}

      try {
        if (fetchedRows.length === 0 && typeof SpreadsheetApp !== 'undefined') {
          var ss = SpreadsheetApp.openById(hid);
          if (ss) {
            var sh = ss.getSheetByName(CFG266.CONFIG_TAB);
            if (sh && sh.getLastRow() >= 2) {
              fetchedRows = sh.getRange(2, 1, sh.getLastRow() - 1, 9).getDisplayValues();
            }
            var rSh = ss.getSheetByName(CFG266.RULES_TAB);
            if (rSh && rSh.getLastRow() >= 2) {
              var rVals = rSh.getRange(2, 1, rSh.getLastRow() - 1, 4).getDisplayValues();
              for (var rj = 0; rj < rVals.length; rj++) {
                if (clean266_(rVals[rj][0]) === CFG266.RULE_ID) {
                  var rv2 = clean266_(rVals[rj][3]).toUpperCase();
                  exclusiveFlag = !(rv2 === 'FALSE' || rv2 === 'NO' || rv2 === '0' || rv2 === 'OFF');
                  break;
                }
              }
            }
            if (fetchedRows.length > 0) break;
          }
        }
      } catch (_eSs) {}
    }

    var built = buildStateFromRows266_(fetchedRows, exclusiveFlag);
    RAM_CFG_266 = { data: built, exp: now + 600000 };
    try {
      if (typeof CacheService !== 'undefined' && CacheService && typeof CacheService.getScriptCache === 'function') {
        CacheService.getScriptCache().put(CFG266.CACHE_KEY_CFG, JSON.stringify(built), 7200);
      }
    } catch (_ePut) {}
    return built;
  };

  var resolveAddedByTeamMember266_ = function(rawVal, optCfg) {
    var s = clean266_(rawVal);
    if (!s || s === '__KEEP_INVALID__') return '';
    var cfg = optCfg || loadAddedByTeamConfig266_(false);
    var map = (cfg && cfg.aliasToCanon) ? cfg.aliasToCanon : {};
    var low = s.toLowerCase();
    if (map[low]) return map[low];
    var cFull = low.replace(/[^a-z0-9]/g, '');
    if (cFull && map[cFull]) return map[cFull];
    var cBare = normCompact266_(s);
    if (cBare && map[cBare]) return map[cBare];
    return '';
  };

  var getStrictBranchOnlyStaff266_ = function(branchRaw, regOpt) {
    var reg = regOpt || (typeof g.loadActiveOnboardedRegistryV238_ === 'function' ? g.loadActiveOnboardedRegistryV238_(false) : null) || {};
    var byBr = reg.activeCounselorsByBranch || {};
    var bk = (typeof g.smykNormBranchKey238_ === 'function')
      ? g.smykNormBranchKey238_(branchRaw)
      : clean266_(branchRaw).toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!bk) return [];
    if (Array.isArray(byBr[bk]) && byBr[bk].length) return byBr[bk].slice();
    var keys = Object.keys(byBr);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] && (bk.indexOf(keys[i]) !== -1 || keys[i].indexOf(bk) !== -1)) {
        return (byBr[keys[i]] || []).slice();
      }
    }
    return [];
  };

  var purgeAllRelevantCaches266_ = function() {
    RAM_CFG_266 = { data: null, exp: 0 };
    try { delete g.__smykRam238_ACTIVE_REGISTRY_V238; } catch (_e1) {}
    var ramVars = [
      '__SMYK_V240_ISOLATE_RAM_CACHE__',
      '__SMYK_V248_OUTER_SHELL_RAM__',
      '__SMYK_V250_OUTER_SHELL_RAM__',
      '__SMYK_V255_OUTER_SHELL_RAM__',
      '__SMYK_V256_SHELL_RAM__',
      '__SMYK_V258_OUTER_SHELL_RAM__',
      '__SMYK_V262_OUTER_SHELL_RAM__',
      '__SMYK_V265_OUTER_SHELL_RAM__'
    ];
    for (var rv = 0; rv < ramVars.length; rv++) {
      try {
        if (g[ramVars[rv]]) g[ramVars[rv]] = { html: '', execUrl: '', exp: 0 };
      } catch (_eRv) {}
    }
    try { if (typeof g.smyk245_clearFinalShellCache_ === 'function') g.smyk245_clearFinalShellCache_(); } catch (_e4) {}
    try { if (typeof g.smyk250_purgeOuterShellCaches_ === 'function') g.smyk250_purgeOuterShellCaches_(); } catch (_e5) {}
    try { if (typeof g.bumpSharedReadGenV243_ === 'function') g.bumpSharedReadGenV243_(); } catch (_e6) {}
    try {
      if (typeof CacheService !== 'undefined' && CacheService && typeof CacheService.getScriptCache === 'function') {
        CacheService.getScriptCache().removeAll([
          CFG266.CACHE_KEY_CFG,
          'SMYK_ADDED_BY_TEAM_CFG_V255',
          'SMYK_OUTER_SHELL_GZ_V255',
          'SMYK_OUTER_SHELL_GZ_V255_META',
          'SMYK_HOT238_ACTIVE_REGISTRY_V238',
          'portal_master_lists_v134',
          'SMYK_CANON_STAFF_IDX_V223',
          'SMYK_RULES_MAP_V240',
          'SMYK_SRVRD245_GEN',
          'SMYK_GEN_EPOCH_V159'
        ]);
      }
    } catch (_e7) {}
  };

  var provisionConfigOnSpreadsheet266_ = function(ss, optRowsToWrite, actorEmail) {
    if (!ss) return { ok: false };
    var sh = ss.getSheetByName(CFG266.CONFIG_TAB);
    if (!sh) {
      sh = ss.insertSheet(CFG266.CONFIG_TAB);
    }
    sh.getRange(1, 1, 1, CFG266.CONFIG_HEADERS.length)
      .setValues([CFG266.CONFIG_HEADERS])
      .setFontWeight('bold')
      .setBackground('#0b1f44')
      .setFontColor('#ffffff');
    sh.setFrozenRows(1);

    if (Array.isArray(optRowsToWrite) && optRowsToWrite.length > 0) {
      if (sh.getLastRow() >= 2) {
        sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 9).clearContent();
      }
      sh.getRange(2, 1, optRowsToWrite.length, 9).setValues(optRowsToWrite);
    } else if (sh.getLastRow() < 2) {
      sh.getRange(2, 1, CFG266.DEFAULT_SEED_ROWS.length, 9)
        .setValues(CFG266.DEFAULT_SEED_ROWS);
    }

    try {
      var dv = SpreadsheetApp.newDataValidation()
        .requireValueInList(['YES', 'NO'], true)
        .setAllowInvalid(false)
        .build();
      sh.getRange(2, 6, 199, 1).setDataValidation(dv);
    } catch (_eDv) {}

    var mdSh = ss.getSheetByName(CFG266.MASTER_DROPDOWNS_TAB);
    if (mdSh) {
      if (mdSh.getMaxColumns() < 10) {
        mdSh.insertColumnsAfter(mdSh.getMaxColumns(), 10 - mdSh.getMaxColumns());
      }
      mdSh.getRange(1, 10).setValue('Added_By_Team').setFontWeight('bold');
      mdSh.getRange(2, 10).setFormula('=IFERROR(SORT(FILTER(Added_By_Team_Config!A2:A, UPPER(TRIM(Added_By_Team_Config!F2:F))="YES")), "")');
    }

    var rSh = ss.getSheetByName(CFG266.RULES_TAB);
    if (rSh) {
      var rLr = rSh.getLastRow();
      var foundRuleRow = 0;
      if (rLr >= 2) {
        var rIds = rSh.getRange(2, 1, rLr - 1, 1).getDisplayValues();
        for (var i = 0; i < rIds.length; i++) {
          if (clean266_(rIds[i][0]) === CFG266.RULE_ID) {
            foundRuleRow = i + 2;
            break;
          }
        }
      }
      if (!foundRuleRow) {
        rSh.appendRow([
          CFG266.RULE_ID,
          'Brand-Owned vs Partner Forms',
          'Added By Dropdown = Exclusive Added By Team + Selected Branch Staff',
          true,
          true,
          'Staff opens New Lead Added By dropdown (#adAddedBy or Added By Correction) for any branch',
          'Show exclusively active Added_By_Team_Config members (including Rakhi & Ruchita) plus active staff of the selected branch',
          'Show branch-only staff list',
          actorEmail || 'mmittal2000@gmail.com',
          nowIstStr266_()
        ]);
      }
    }

    return { ok: true, rows: Math.max(0, sh.getLastRow() - 1) };
  };

  var verifyAndHealAdmissionsTab266_ = function(sh) {
    if (!sh) return { ok: false, reason: 'Missing sheet' };
    var tabName = sh.getName();
    if (ADM_HDR_CHECKED_266[tabName]) return { ok: true, cached: true };

    var maxC = Math.min(Math.max(sh.getLastColumn(), 60), sh.getMaxColumns());
    if (maxC < 38) return { ok: true, skipped: true };

    var r2 = sh.getRange(2, 1, 1, Math.min(maxC, 60)).getDisplayValues()[0] || [];
    var hName = clean266_(r2[0]).toLowerCase();
    var hDoj = clean266_(r2[4]).toLowerCase();
    var hBr = clean266_(r2[5]).toLowerCase();
    var hTot = clean266_(r2[13]).toLowerCase();
    var hId = clean266_(r2[14]).toLowerCase();
    var hRecd = clean266_(r2[16]).toLowerCase();
    var hMainC = clean266_(r2[24]).toLowerCase();
    var hAdded = clean266_(r2[27]).toLowerCase();

    var coreAligned = (
      hName.indexOf('name') !== -1 &&
      (hDoj.indexOf('date') !== -1 || hDoj.indexOf('join') !== -1) &&
      hBr.indexOf('branch') !== -1 &&
      hTot.indexOf('fee') !== -1 &&
      (hId.indexOf('id') !== -1 || hId.indexOf('enrol') !== -1 || hId.indexOf('cert') !== -1) &&
      hRecd.indexOf('fee') !== -1 &&
      hMainC.indexOf('counsel') !== -1 &&
      hAdded.indexOf('added') !== -1
    );

    if (!coreAligned) {
      throw new Error(
        'Admissions-2026 tab "' + tabName + '" Row 2 column headers are out of alignment ' +
        '(expected A=Name, E=Date Of Joining, F=Branch, N=Total Fees, O=Enrolment ID, Q=Total Recd Fees, Y=Main Counselor, AB=Added By). ' +
        'Write paused safely to prevent Dashboard distortion.'
      );
    }

    try {
      var checkCols = [14, 17, 18, 60];
      for (var ci = 0; ci < checkCols.length; ci++) {
        var colNo = checkCols[ci];
        if (colNo > sh.getMaxColumns()) continue;
        var f1 = clean266_(sh.getRange(1, colNo).getFormula());
        if (f1 && /^=SUM\([A-Z]+(\d+):[A-Z]+\)$/i.test(f1)) {
          var m = f1.match(/^=SUM\(([A-Z]+)(\d+):([A-Z]+)\)$/i);
          if (m && parseInt(m[2], 10) > 3) {
            sh.getRange(1, colNo).setFormula('=SUM(' + m[1].toUpperCase() + '3:' + m[3].toUpperCase() + ')');
          }
        }
      }
    } catch (_eR1) {}

    ADM_HDR_CHECKED_266[tabName] = true;
    return { ok: true, aligned: true };
  };

  /* ------------------------------------------------------------------------
   * PUBLIC RPCs (Bypass Z5B 12-hour IndexedDB SWR & Serve Live Added_By_Team)
   * ------------------------------------------------------------------------ */
  g.getAddedByTeamLiveBundleV266 = function(creds) {
    if (typeof ensureAllAddedByHooksBound267_ === 'function') ensureAllAddedByHooksBound267_();
    var cfg = loadAddedByTeamConfig266_(false);
    var canManage = false;
    try {
      if (typeof g.authenticateUser_ === 'function') {
        var u = g.authenticateUser_(creds);
        canManage = isAdminOrSubAdmin266_(u);
      }
    } catch (_eAu) {}
    var activeCounselorsByBranch = null;
    try {
      if (typeof g.loadActiveOnboardedRegistryV238_ === 'function') {
        var reg = g.loadActiveOnboardedRegistryV238_(false) || {};
        activeCounselorsByBranch = reg.activeCounselorsByBranch || null;
      }
    } catch (_eReg) {}
    return {
      ok: true,
      version: CFG266.VERSION,
      exclusiveRule: cfg.exclusiveRule !== false,
      addedByTeamAll: (cfg.addedByTeamAll || []).slice(),
      canManage: canManage,
      rows: canManage ? (cfg.rows || []) : [],
      activeCounselorsByBranch: activeCounselorsByBranch,
      hubUrl: 'https://docs.google.com/spreadsheets/d/' + CFG266.HUB_SHEET_ID + '/edit'
    };
  };

  g.getAddedByTeamConfigV255 = function(creds) {
    var user = g.authenticateUser_(creds);
    var cfg = loadAddedByTeamConfig266_(true);
    var canManage = isAdminOrSubAdmin266_(user);
    var staffCandidates = [];
    try {
      if (typeof g.loadActiveOnboardedRegistryV238_ === 'function') {
        var reg = g.loadActiveOnboardedRegistryV238_(false) || {};
        staffCandidates = (reg.activeCounselorsAll || []).slice();
      }
    } catch (_eR) {}
    return {
      ok: true,
      version: CFG266.VERSION,
      canManage: canManage,
      exclusiveRule: cfg.exclusiveRule,
      addedByTeamAll: cfg.addedByTeamAll,
      rows: cfg.rows,
      staffCandidates: staffCandidates,
      hubUrl: 'https://docs.google.com/spreadsheets/d/' + CFG266.HUB_SHEET_ID + '/edit'
    };
  };

  g.saveAddedByTeamConfigV255 = function(creds, payload) {
    var user = g.authenticateUser_(creds);
    if (!isAdminOrSubAdmin266_(user)) {
      throw new Error('Only Admin and Sub-Admin accounts can modify the Added By Team configuration.');
    }
    var p = payload || {};
    var action = clean266_(p.action || 'UPSERT').toUpperCase();
    var cur = loadAddedByTeamConfig266_(true);
    var list = (cur.rows || []).map(function(x) {
      return {
        canonicalName: x.canonicalName,
        shortAlias: x.shortAlias,
        email: x.email,
        empCode: x.empCode,
        roleDesk: x.roleDesk,
        active: x.active,
        scope: x.scope || 'ALL_BRANCHES',
        notes: x.notes || '',
        updatedIst: x.updatedIst || nowIstStr266_()
      };
    });

    var nowStr = nowIstStr266_();
    var targetName = clean266_(p.canonicalName);
    if (!targetName) {
      throw new Error('Please enter or select the official Staff Name.');
    }

    var matchIdx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].canonicalName.toLowerCase() === targetName.toLowerCase()) {
        matchIdx = i;
        break;
      }
    }

    if (action === 'TOGGLE') {
      if (matchIdx === -1) throw new Error('Staff member "' + targetName + '" was not found in Added_By_Team_Config.');
      var nextAct = clean266_(p.active).toUpperCase();
      if (nextAct !== 'YES' && nextAct !== 'NO') {
        nextAct = (list[matchIdx].active === 'YES') ? 'NO' : 'YES';
      }
      list[matchIdx].active = nextAct;
      list[matchIdx].updatedIst = nowStr;
    } else {
      var shortAl = clean266_(p.shortAlias) || stripCityPrefix266_(targetName).replace(/\s+/g, '');
      var emailVal = clean266_(p.email).toLowerCase();
      var empVal = clean266_(p.empCode);
      var deskVal = clean266_(p.roleDesk) || 'Central Lead Added-By Team';
      var actVal = (clean266_(p.active).toUpperCase() === 'NO') ? 'NO' : 'YES';
      var noteVal = clean266_(p.notes) || ('Configured by ' + (user.staffName || user.email));

      if (matchIdx >= 0) {
        list[matchIdx].shortAlias = shortAl || list[matchIdx].shortAlias;
        if (emailVal) list[matchIdx].email = emailVal;
        if (empVal) list[matchIdx].empCode = empVal;
        if (deskVal) list[matchIdx].roleDesk = deskVal;
        list[matchIdx].active = actVal;
        if (p.notes !== undefined) list[matchIdx].notes = noteVal;
        list[matchIdx].updatedIst = nowStr;
      } else {
        list.push({
          canonicalName: targetName,
          shortAlias: shortAl,
          email: emailVal,
          empCode: empVal,
          roleDesk: deskVal,
          active: actVal,
          scope: 'ALL_BRANCHES',
          notes: noteVal,
          updatedIst: nowStr
        });
      }
    }

    var sheetMatrix = list.map(function(it) {
      return [
        it.canonicalName,
        it.shortAlias,
        it.email,
        it.empCode,
        it.roleDesk,
        it.active,
        it.scope || 'ALL_BRANCHES',
        it.notes || '',
        it.updatedIst || nowStr
      ];
    });

    var hubSS = SpreadsheetApp.openById(CFG266.HUB_SHEET_ID);
    provisionConfigOnSpreadsheet266_(hubSS, sheetMatrix, user.email);

    try {
      var ws1SS = SpreadsheetApp.openById(CFG266.WS1_SHEET_ID);
      provisionConfigOnSpreadsheet266_(ws1SS, sheetMatrix, user.email);
    } catch (_eWs1) {}

    SpreadsheetApp.flush();
    purgeAllRelevantCaches266_();
    var refreshed = loadAddedByTeamConfig266_(true);

    return {
      ok: true,
      version: CFG266.VERSION,
      addedByTeamAll: refreshed.addedByTeamAll,
      rows: refreshed.rows,
      exclusiveRule: refreshed.exclusiveRule
    };
  };

  /* ------------------------------------------------------------------------
   * ORDER-INDEPENDENT COMPOSABLE HOOK ENGINE (Works at File #1, Middle, or #N)
   * Survives future files added BELOW this module (both g.fn = ... & top-level)!
   * ------------------------------------------------------------------------ */
  var HOOK_REG_267 = {};

  var registerComposableGlobalHook267_ = function(fnName, flagProp, wrapBuilder) {
    HOOK_REG_267[fnName] = { flagProp: flagProp, wrapBuilder: wrapBuilder };
    applyComposableGlobalHookNow267_(fnName);
  };

  var applyComposableGlobalHookNow267_ = function(fnName) {
    var spec = HOOK_REG_267[fnName];
    if (!spec) return;
    var cur = g[fnName];
    var wrappedCur = (typeof cur === 'function')
      ? (cur[spec.flagProp] ? cur : spec.wrapBuilder(cur))
      : cur;
    if (typeof wrappedCur === 'function') {
      wrappedCur[spec.flagProp] = true;
    }

    var desc = null;
    try { desc = Object.getOwnPropertyDescriptor(g, fnName); } catch (_eD) {}

    // Install configurable accessor if property doesn't exist yet or is a normal configurable data property
    if (!desc || (desc.configurable && 'value' in desc)) {
      var slot = wrappedCur;
      try {
        Object.defineProperty(g, fnName, {
          configurable: true,
          enumerable: true,
          get: function() { return slot; },
          set: function(nextVal) {
            if (typeof nextVal === 'function' && !nextVal[spec.flagProp]) {
              var w = spec.wrapBuilder(nextVal);
              w[spec.flagProp] = true;
              slot = w;
            } else {
              slot = nextVal;
            }
          }
        });
        return;
      } catch (_eDef) {}
    }

    if (typeof cur === 'function' && !cur[spec.flagProp] && (!desc || desc.writable !== false)) {
      try { g[fnName] = wrappedCur; } catch (_eSet) {}
    }
  };

  var ensureAllAddedByHooksBound267_ = function() {
    var names = Object.keys(HOOK_REG_267);
    for (var i = 0; i < names.length; i++) {
      applyComposableGlobalHookNow267_(names[i]);
    }
  };

  // 1. Registry & Bootstrap enrichment
  registerComposableGlobalHook267_('loadActiveOnboardedRegistryV238_', '__v267AbWrapped', function(_origLoadReg238) {
    return function(forceRefresh) {
      var reg = _origLoadReg238.call(this, forceRefresh) || {};
      var abCfg = loadAddedByTeamConfig266_(Boolean(forceRefresh));
      reg.addedByTeamAll = (abCfg.addedByTeamAll || []).slice();
      reg.addedByAliasMap = abCfg.aliasToCanon || {};
      reg.addedByExclusiveRule = abCfg.exclusiveRule !== false;
      var allSet = {};
      (reg.activeCounselorsAll || []).forEach(function(nm) { if (nm) allSet[nm] = true; });
      (reg.addedByTeamAll || []).forEach(function(nm) { if (nm) allSet[nm] = true; });
      reg.activeCounselorsAll = Object.keys(allSet).sort(function(a, b) {
        return a.toLowerCase().localeCompare(b.toLowerCase());
      });
      return reg;
    };
  });

  registerComposableGlobalHook267_('getUnifiedOpsBootstrapV238', '__v267AbWrapped', function(_origBoot238) {
    return function(creds) {
      ensureAllAddedByHooksBound267_();
      var res = _origBoot238.apply(this, arguments) || {};
      var abCfg = loadAddedByTeamConfig266_(false);
      res.addedByTeamAll = (abCfg.addedByTeamAll || []).slice();
      res.addedByRuleExclusive = abCfg.exclusiveRule !== false;
      res.addedByVersion = CFG266.VERSION;
      var canManage = false;
      try {
        if (typeof g.authenticateUser_ === 'function') {
          var u = g.authenticateUser_(creds);
          canManage = isAdminOrSubAdmin266_(u);
        }
      } catch (_eAu) {}
      res.canManageAddedByTeam = canManage;
      if (canManage) res.addedByTeamRows = abCfg.rows || [];
      return res;
    };
  });

  // 2. Exclusive Added By Team + Selected Branch Staff server validator
  registerComposableGlobalHook267_('validateAndResolveStaffByBranchModeV238_', '__v267AbWrapped', function(_origValStaff238) {
    return function(branchRaw, rawStaff, fieldLabel, allowBlank, actingUser) {
      var s = clean266_(rawStaff);
      if (s === '__KEEP_INVALID__') s = '';
      var lbl = clean266_(fieldLabel);
      if (/added\s*by/i.test(lbl)) {
        var abCfg = loadAddedByTeamConfig266_(false);
        var isBo = (typeof g.isBrandOwnedBranchV238_ === 'function')
          ? g.isBrandOwnedBranchV238_(branchRaw)
          : true;

        if (!s) {
          if (allowBlank) return '';
          if (actingUser && actingUser.staffName) return actingUser.staffName;
          throw new Error('Please select who added this lead from the Added By Team or Branch Staff list.');
        }

        var teamHit = resolveAddedByTeamMember266_(s, abCfg);
        if (teamHit) return teamHit;

        if (!isBo) {
          return _origValStaff238.call(this, branchRaw, s, fieldLabel, allowBlank, actingUser);
        }

        var reg = (typeof g.loadActiveOnboardedRegistryV238_ === 'function')
          ? g.loadActiveOnboardedRegistryV238_(false)
          : {};
        var brOnly = getStrictBranchOnlyStaff266_(branchRaw, reg);
        if (actingUser && actingUser.staffName && !actingUser.canViewAllBranches) {
          brOnly.push(actingUser.staffName);
        }
        var sLow = s.toLowerCase();
        var sComp = normCompact266_(s);
        for (var i = 0; i < brOnly.length; i++) {
          var cand = clean266_(brOnly[i]);
          if (!cand) continue;
          if (cand.toLowerCase() === sLow || (sComp && normCompact266_(cand) === sComp)) {
            return cand;
          }
        }

        if (!abCfg.exclusiveRule) {
          return _origValStaff238.call(this, branchRaw, s, fieldLabel, allowBlank, actingUser);
        }

        throw new Error(
          '"' + s + '" is neither in the active Added By Team nor assigned to "' + (branchRaw || 'this branch') + '". ' +
          'Please choose a name from the Added By Team or the selected branch staff list.'
        );
      }
      return _origValStaff238.apply(this, arguments);
    };
  });

  registerComposableGlobalHook267_('resolveCanonicalStaffIdentityV223_', '__v267AbWrapped', function(_origRes223) {
    return function(rawVal, optBranchStr) {
      var teamHit = resolveAddedByTeamMember266_(rawVal, null);
      if (teamHit) return teamHit;
      return _origRes223.apply(this, arguments);
    };
  });

  registerComposableGlobalHook267_('assertStrictCanonicalStaffV223_', '__v267AbWrapped', function(_origAssert223) {
    return function(rawVal, fieldLabel, allowBlank, optBranchStr) {
      var s = clean266_(rawVal);
      if (s && /added\s*by/i.test(String(fieldLabel || ''))) {
        var teamHit = resolveAddedByTeamMember266_(s, null);
        if (teamHit) return teamHit;
      }
      return _origAssert223.apply(this, arguments);
    };
  });

  registerComposableGlobalHook267_('loadMasterListsCached_', '__v267AbWrapped', function(_origLoadMaster) {
    return function() {
      var base = _origLoadMaster.apply(this, arguments) || {};
      var abCfg = loadAddedByTeamConfig266_(false);
      base.addedByTeam = (abCfg.addedByTeamAll || []).slice();
      return base;
    };
  });

  registerComposableGlobalHook267_('getCorrectionMasterLists_', '__v267AbWrapped', function(_origCorrLists) {
    return function() {
      var res = _origCorrLists.apply(this, arguments) || {};
      var abCfg = loadAddedByTeamConfig266_(false);
      res.addedByTeam = (abCfg.addedByTeamAll || []).slice();
      var merged = {};
      (res.staff || []).forEach(function(nm) { if (nm) merged[nm] = true; });
      (res.addedByTeam || []).forEach(function(nm) { if (nm) merged[nm] = true; });
      res.staff = Object.keys(merged).sort(function(a, b) {
        return a.toLowerCase().localeCompare(b.toLowerCase());
      });
      return res;
    };
  });

  registerComposableGlobalHook267_('syncExplicitMotivatedByCellV223_', '__v267AbFixed', function() {
    return function(enrolId, canonicalMotivatedBy) {
      var eid = clean266_(enrolId).toUpperCase();
      var mot = clean266_(canonicalMotivatedBy);
      if (!eid || !mot) return;
      var admSS = (typeof g.openPortalSheet_ === 'function')
        ? g.openPortalSheet_('ADMISSIONS')
        : SpreadsheetApp.openById(CFG266.ADMISSIONS_SHEET_ID);
      for (var t = 0; t < CFG266.ADMISSIONS_TABS.length; t++) {
        var sh = admSS.getSheetByName(CFG266.ADMISSIONS_TABS[t]);
        if (!sh || sh.getLastRow() < 3) continue;
        verifyAndHealAdmissionsTab266_(sh);
        var lastR = sh.getLastRow();
        var startR = Math.max(3, lastR - 60);
        var ids = sh.getRange(startR, 15, lastR - startR + 1, 1).getDisplayValues();
        for (var i = ids.length - 1; i >= 0; i--) {
          if (clean266_(ids[i][0]).toUpperCase() === eid) {
            sh.getRange(startR + i, 29).setValue(mot);
            return;
          }
        }
      }
    };
  });

  registerComposableGlobalHook267_('insertDirectIntoAdmissionsAndStudentSheets_', '__v267AbGuarded', function(_origInsAdm) {
    return function(adm) {
      try {
        if (adm && typeof g.openPortalSheet_ === 'function') {
          var admSS = g.openPortalSheet_('ADMISSIONS');
          var tName = (typeof g.resolveAdmissionsTabName_ === 'function')
            ? g.resolveAdmissionsTabName_(adm.course, adm.courseType)
            : 'Samyak';
          var aSh = admSS.getSheetByName(tName) || admSS.getSheetByName('Samyak');
          if (aSh) verifyAndHealAdmissionsTab266_(aSh);
        }
      } catch (eGuard) {
        if (String(eGuard && eGuard.message || '').indexOf('out of alignment') !== -1) {
          throw eGuard;
        }
      }
      return _origInsAdm.apply(this, arguments);
    };
  });

  // Lazy entry-point binders: if AddedByTeamService sits at File #1 above top-level function declarations,
  // the very first auth check or RPC call after all files load binds any newly hoisted declarations immediately!
  registerComposableGlobalHook267_('authenticateUser_', '__v267AbEntryHook', function(_origAuth) {
    return function(creds) {
      ensureAllAddedByHooksBound267_();
      return _origAuth.apply(this, arguments);
    };
  });

  registerComposableGlobalHook267_('submitSmartAdmissionEntry', '__v267AbEntryHook', function(_origSubAdm) {
    return function() {
      ensureAllAddedByHooksBound267_();
      return _origSubAdm.apply(this, arguments);
    };
  });

  /* ------------------------------------------------------------------------
   * LOCKPROOF CLIENT HTML + SCRIPT (Z3A-Proof, Z2-Proof, ZZZZ2 CDN-Safe)
   * ------------------------------------------------------------------------ */
  var buildClientLockproofHtml266_ = function() {
    var liveCfg = null;
    try { liveCfg = loadAddedByTeamConfig266_(false); } catch (_eL) {}
    var seedTeam = (liveCfg && Array.isArray(liveCfg.addedByTeamAll) && liveCfg.addedByTeamAll.length)
      ? liveCfg.addedByTeamAll
      : CFG266.DEFAULT_SEED_ROWS.map(function(r) { return r[0]; }).sort();
    var defaultTeamJson = JSON.stringify(seedTeam);

    return [
      '<style id="smykAddedByTeamV266Css">',
      '  .smyk255-cfg-link {',
      '    display:inline-flex; align-items:center; gap:4px; margin-left:6px;',
      '    padding:1px 7px; border-radius:999px; font-size:10.5px; font-weight:700;',
      '    background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe;',
      '    cursor:pointer; vertical-align:middle; text-decoration:none;',
      '  }',
      '  .smyk255-cfg-link:hover { background:#dbeafe; border-color:#93c5fd; }',
      '  .smyk255-modal-bg {',
      '    position:fixed; inset:0; background:rgba(15,23,42,0.55); z-index:100020;',
      '    display:none; align-items:center; justify-content:center; padding:16px;',
      '  }',
      '  .smyk255-modal-card {',
      '    background:#ffffff; border-radius:16px; width:100%; max-width:740px;',
      '    max-height:88vh; overflow:auto; padding:20px 22px;',
      '    box-shadow:0 24px 60px rgba(15,23,42,0.32); border:1px solid #cbd5e1;',
      '    font-family:inherit; color:#0f172a;',
      '  }',
      '  .smyk255-tbl { width:100%; border-collapse:collapse; font-size:12.5px; margin-top:10px; }',
      '  .smyk255-tbl th { background:#f8fafc; color:#334155; font-weight:800; text-align:left; padding:8px 9px; border-bottom:2px solid #e2e8f0; }',
      '  .smyk255-tbl td { padding:7px 9px; border-bottom:1px solid #e2e8f0; vertical-align:middle; }',
      '  .smyk255-pill-yes { display:inline-block; padding:2px 9px; border-radius:999px; font-size:11px; font-weight:800; background:#dcfce7; color:#166534; }',
      '  .smyk255-pill-no { display:inline-block; padding:2px 9px; border-radius:999px; font-size:11px; font-weight:800; background:#fee2e2; color:#991b1b; }',
      '</style>',
      '<script id="smykAddedByFixV266Js">',
      'window.__SMYK_KEEP_INLINE_V266_AB__ = 1;',
      'window.__SMYK_ADDED_BY_V255_MOUNTED__ = true;',
      '(function(){',
      '  if (window.__SMYK_ADDED_BY_V266_MOUNTED__) return;',
      '  window.__SMYK_ADDED_BY_V266_MOUNTED__ = true;',
      '',
      '  var DEFAULT_ADDED_BY_TEAM_266 = ' + defaultTeamJson + ';',
      '  var AB266 = window.__SMYK_AB266_STATE__ = {',
      '    version: "' + CFG266.VERSION + '",',
      '    team: DEFAULT_ADDED_BY_TEAM_266.slice(),',
      '    rows: [],',
      '    byBranch: null,',
      '    exclusive: true,',
      '    canManage: false,',
      '    liveFetched: false,',
      '    writingDom: false,',
      '    hubUrl: "https://docs.google.com/spreadsheets/d/' + CFG266.HUB_SHEET_ID + '/edit"',
      '  };',
      '',
      '  // 0. One-time purge of stale 12h IndexedDB & localStorage bootstrap caches',
      '  try {',
      '    var purgeKey = "SMYK_AB266_CACHE_PURGED_V1";',
      '    if (typeof localStorage !== "undefined" && localStorage.getItem(purgeKey) !== "1") {',
      '      localStorage.setItem(purgeKey, "1");',
      '      localStorage.removeItem("SMYK_LKG238_UNIFIED_OPS_BOOT");',
      '      if (typeof indexedDB !== "undefined" && indexedDB && typeof indexedDB.open === "function") {',
      '        var idbReq = indexedDB.open("SMYK_TURBO_IDB_V245");',
      '        idbReq.onsuccess = function(ev) {',
      '          try {',
      '            var db = ev.target.result;',
      '            var names = db.objectStoreNames;',
      '            for (var s = 0; s < names.length; s++) {',
      '              var tx = db.transaction(names[s], "readwrite");',
      '              tx.objectStore(names[s]).clear();',
      '            }',
      '          } catch (_eTx) {}',
      '        };',
      '      }',
      '    }',
      '  } catch (_ePurge) {}',
      '',
      '  var esc266_ = function(v) {',
      '    return String(v === null || v === undefined ? "" : v)',
      '      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");',
      '  };',
      '',
      '  var normBrKey266_ = function(raw) {',
      '    var s = String(raw || "").toLowerCase().replace(/\\([^)]*\\)/g, " ").replace(/[^a-z0-9]+/g, " ").replace(/\\s+/g, " ").trim();',
      '    if (!s) return "";',
      '    if (s.indexOf("corporate office") !== -1) return "rj jaipur corporate office";',
      '    return s;',
      '  };',
      '',
      '  var shortBrLabel266_ = function(br) {',
      '    var parts = String(br || "").split(/\\s*-\\s*/);',
      '    return (parts[parts.length - 1] || br || "Selected Branch").trim();',
      '  };',
      '',
      '  var getCreds266_ = function() {',
      '    if (typeof window.getAuthPayload === "function") {',
      '      try { return window.getAuthPayload(); } catch (_e) {}',
      '    }',
      '    return (window.state && window.state.creds) ? window.state.creds : {};',
      '  };',
      '',
      '  var callRpc266_ = function(fnName, args, onOk, onErr) {',
      '    if (window.__smykPreferCookielessBridge205 && typeof window.invokeCookielessPostRpcV205_ === "function") {',
      '      window.invokeCookielessPostRpcV205_(fnName, args || [], onOk || function(){}, onErr || function(){});',
      '      return;',
      '    }',
      '    if (window.google && google.script && google.script.run) {',
      '      var r = google.script.run',
      '        .withSuccessHandler(onOk || function(){})',
      '        .withFailureHandler(onErr || function(){});',
      '      if (typeof r[fnName] === "function") {',
      '        r[fnName].apply(r, args || []);',
      '      }',
      '    }',
      '  };',
      '',
      '  // Lookup native HTMLSelectElement/Element innerHTML descriptor once for zero-flicker lock',
      '  var NATIVE_INNER_HTML_DESC_266 = null;',
      '  try {',
      '    var proto = (typeof HTMLSelectElement !== "undefined" && HTMLSelectElement.prototype)',
      '      ? HTMLSelectElement.prototype',
      '      : ((typeof Element !== "undefined" && Element.prototype) ? Element.prototype : null);',
      '    while (proto && !NATIVE_INNER_HTML_DESC_266) {',
      '      var d = Object.getOwnPropertyDescriptor(proto, "innerHTML");',
      '      if (d && typeof d.set === "function" && typeof d.get === "function") {',
      '        NATIVE_INNER_HTML_DESC_266 = d;',
      '        break;',
      '      }',
      '      proto = Object.getPrototypeOf(proto);',
      '    }',
      '  } catch (_eDesc) {}',
      '',
      '  var installSelectInnerHtmlShield266_ = function(sel) {',
      '    if (!sel || sel._smyk266Shielded) return;',
      '    sel._smyk266Shielded = true;',
      '    if (NATIVE_INNER_HTML_DESC_266) {',
      '      try {',
      '        Object.defineProperty(sel, "innerHTML", {',
      '          configurable: true,',
      '          enumerable: true,',
      '          get: function() {',
      '            return NATIVE_INNER_HTML_DESC_266.get.call(sel);',
      '          },',
      '          set: function(val) {',
      '            var str = String(val === null || val === undefined ? "" : val);',
      '            if (AB266.writingDom || str.indexOf("data-smyk266=\\"team\\"") !== -1) {',
      '              return NATIVE_INNER_HTML_DESC_266.set.call(sel, str);',
      '            }',
      '            return str;',
      '          }',
      '        });',
      '      } catch (_eDef) {}',
      '    }',
      '    if (typeof MutationObserver !== "undefined" && !sel._smyk266Obs) {',
      '      try {',
      '        sel._smyk266Obs = new MutationObserver(function() {',
      '          if (AB266.writingDom) return;',
      '          var okGrp = sel.querySelector && sel.querySelector("optgroup[data-smyk266=\\"team\\"]");',
      '          if (!okGrp) {',
      '            sel.removeAttribute("data-v266-sig");',
      '            syncAddedByControlsEverywhere266_();',
      '          }',
      '        });',
      '        sel._smyk266Obs.observe(sel, { childList: true });',
      '      } catch (_eMo) {}',
      '    }',
      '  };',
      '',
      '  var setProtectedInnerHtml266_ = function(sel, htmlStr) {',
      '    AB266.writingDom = true;',
      '    try {',
      '      if (NATIVE_INNER_HTML_DESC_266 && sel._smyk266Shielded) {',
      '        NATIVE_INNER_HTML_DESC_266.set.call(sel, htmlStr);',
      '      } else {',
      '        sel.innerHTML = htmlStr;',
      '      }',
      '    } finally {',
      '      AB266.writingDom = false;',
      '    }',
      '  };',
      '',
      '  var ensureModalDomMounted266_ = function() {',
      '    if (document.getElementById("smykAddedByModalV255") || !document.body) return;',
      '    var wrap = document.createElement("div");',
      '    wrap.id = "smykAddedByModalV255";',
      '    wrap.className = "smyk255-modal-bg";',
      '    wrap.onclick = function(ev) { if (ev.target === wrap) wrap.style.display = "none"; };',
      '    wrap.innerHTML =',
      '      "<div class=\\"smyk255-modal-card\\">" +',
      '        "<div style=\\"display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px;\\">" +',
      '          "<div>" +',
      '            "<div style=\\"font-size:16.5px;font-weight:800;color:#0b1f44;\\">Added By Team Setup (All Branches)</div>" +',
      '            "<div style=\\"font-size:12px;color:#475569;margin-top:2px;\\">The <strong>New Lead Added By</strong> dropdown shows <strong>only</strong> active members in this list plus the selected branch\'s own active staff.</div>" +',
      '          "</div>" +',
      '          "<button type=\\"button\\" class=\\"btn btn-outline act-mini\\" onclick=\\"document.getElementById(\'smykAddedByModalV255\').style.display=\'none\'\\">&times; Close</button>" +',
      '        "</div>" +',
      '        "<div id=\\"smykAddedByModalBodyV255\\" style=\\"font-size:13px;color:#334155;\\">Loading Added By Team...</div>" +',
      '      "</div>";',
      '    document.body.appendChild(wrap);',
      '  };',
      '',
      '  var ingestLocalState266_ = function() {',
      '    try {',
      '      var rawBoot = (typeof localStorage !== "undefined") ? localStorage.getItem("SMYK_LKG238_UNIFIED_OPS_BOOT") : null;',
      '      if (rawBoot) {',
      '        var parsed = JSON.parse(rawBoot);',
      '        var d = parsed && parsed.data ? parsed.data : null;',
      '        if (d && Array.isArray(d.addedByTeamAll) && d.addedByTeamAll.length && !AB266.liveFetched) {',
      '          AB266.team = d.addedByTeamAll.slice();',
      '        }',
      '      }',
      '    } catch (_eLs) {}',
      '    if (window.state && window.state.user) {',
      '      var rl = String(window.state.user.role || "");',
      '      if (/(super\\s*admin|superadmin|sub[\\s\\-]*admin|admin|founder|cmd)/i.test(rl)) {',
      '        AB266.canManage = true;',
      '      }',
      '    }',
      '  };',
      '',
      '  var fetchLiveAddedByBundleOnce266_ = function() {',
      '    if (AB266.liveFetched) return;',
      '    var c = getCreds266_();',
      '    if (!c || (!c.sessionToken && !c.email && !c.ssoToken)) return;',
      '    AB266.liveFetched = true;',
      '    callRpc266_("getAddedByTeamLiveBundleV266", [c], function(res) {',
      '      if (!res || !res.ok) { AB266.liveFetched = false; return; }',
      '      if (Array.isArray(res.addedByTeamAll) && res.addedByTeamAll.length) {',
      '        AB266.team = res.addedByTeamAll.slice();',
      '      }',
      '      if (res.activeCounselorsByBranch) {',
      '        AB266.byBranch = res.activeCounselorsByBranch;',
      '      }',
      '      if (typeof res.exclusiveRule === "boolean") AB266.exclusive = res.exclusiveRule;',
      '      if (typeof res.canManage === "boolean") AB266.canManage = res.canManage;',
      '      if (Array.isArray(res.rows) && res.rows.length) AB266.rows = res.rows;',
      '      if (res.hubUrl) AB266.hubUrl = res.hubUrl;',
      '      var adSel = document.getElementById("adAddedBy");',
      '      if (adSel) adSel.removeAttribute("data-v266-sig");',
      '      syncAddedByControlsEverywhere266_();',
      '    }, function() {',
      '      AB266.liveFetched = false;',
      '    });',
      '  };',
      '',
      '  var getStrictBranchStaffClient266_ = function(branchRaw) {',
      '    var ops = window.__SMYK_OPS238_STATE__;',
      '    var map = (ops && ops.activeCounselorsByBranch && Object.keys(ops.activeCounselorsByBranch).length)',
      '      ? ops.activeCounselorsByBranch',
      '      : (AB266.byBranch || null);',
      '    if (!map) return [];',
      '    var nk = normBrKey266_(branchRaw);',
      '    if (!nk) return [];',
      '    if (Array.isArray(map[nk]) && map[nk].length) return map[nk].slice();',
      '    var keys = Object.keys(map);',
      '    for (var i = 0; i < keys.length; i++) {',
      '      if (keys[i] && (nk.indexOf(keys[i]) !== -1 || keys[i].indexOf(nk) !== -1)) {',
      '        return (map[keys[i]] || []).slice();',
      '      }',
      '    }',
      '    return [];',
      '  };',
      '',
      '  var computeExclusiveLists266_ = function(branchVal) {',
      '    var teamList = (AB266.team && AB266.team.length) ? AB266.team.slice() : DEFAULT_ADDED_BY_TEAM_266.slice();',
      '    var teamMap = {};',
      '    for (var t = 0; t < teamList.length; t++) {',
      '      var tn = String(teamList[t] || "").trim();',
      '      if (tn) {',
      '        teamMap[tn.toLowerCase()] = true;',
      '        teamMap[tn.replace(/^[A-Za-z]{2,4}\\s*-\\s*/, "").trim().toLowerCase()] = true;',
      '      }',
      '    }',
      '    var brRaw = getStrictBranchStaffClient266_(branchVal);',
      '    var brOnly = [];',
      '    var seenBr = {};',
      '    for (var b = 0; b < brRaw.length; b++) {',
      '      var bNm = String(brRaw[b] || "").trim();',
      '      var bLow = bNm.toLowerCase();',
      '      if (bNm && !teamMap[bLow] && !seenBr[bLow]) {',
      '        seenBr[bLow] = true;',
      '        brOnly.push(bNm);',
      '      }',
      '    }',
      '    brOnly.sort(function(a, c){ return a.toLowerCase().localeCompare(c.toLowerCase()); });',
      '    return { teamList: teamList, brOnly: brOnly, combined: teamList.concat(brOnly) };',
      '  };',
      '',
      '  var isBrandOwnedClient266_ = function(branchRaw) {',
      '    if (!branchRaw) return true;',
      '    if (typeof window.isBrandOwnedBranchClient238 === "function") {',
      '      return window.isBrandOwnedBranchClient238(branchRaw);',
      '    }',
      '    return true;',
      '  };',
      '',
      '  // Neutralize or rewire any legacy Z2 .smyk-idg-filter223 search input above #adAddedBy',
      '  var cleanLegacyZ2QuickFilter266_ = function(selEl) {',
      '    if (!selEl || !selEl.parentNode) return;',
      '    var filters = selEl.parentNode.querySelectorAll(".smyk-idg-filter223");',
      '    for (var i = 0; i < filters.length; i++) {',
      '      if (filters[i] && filters[i].parentNode) {',
      '        filters[i].parentNode.removeChild(filters[i]);',
      '      }',
      '    }',
      '  };',
      '',
      '  var buildGroupedSelectHtml266_ = function(teamList, brOnly, branchVal, matchedVal, emptyLabel) {',
      '    var html = "<option value=\\"\\">" + esc266_(emptyLabel || "\u2014 Select Added By Team or Branch Staff \u2014") + "</option>";',
      '    if (teamList.length) {',
      '      html += "<optgroup data-smyk266=\\"team\\" label=\\"Added By Team (All Branches)\\">";',
      '      for (var i = 0; i < teamList.length; i++) {',
      '        var tv = teamList[i];',
      '        html += "<option value=\\"" + esc266_(tv) + "\\"" + (matchedVal === tv ? " selected" : "") + ">" + esc266_(tv) + "</option>";',
      '      }',
      '      html += "</optgroup>";',
      '    }',
      '    if (brOnly.length) {',
      '      html += "<optgroup data-smyk266=\\"branch\\" label=\\"Branch Team \u2014 " + esc266_(shortBrLabel266_(branchVal)) + "\\">";',
      '      for (var j = 0; j < brOnly.length; j++) {',
      '        var bv = brOnly[j];',
      '        html += "<option value=\\"" + esc266_(bv) + "\\"" + (matchedVal === bv ? " selected" : "") + ">" + esc266_(bv) + "</option>";',
      '      }',
      '      html += "</optgroup>";',
      '    }',
      '    return html;',
      '  };',
      '',
      '  var renderExclusiveAddedByControl266_ = function(elId, branchVal, emptyLabel) {',
      '    var el = document.getElementById(elId);',
      '    if (!el) return;',
      '    ingestLocalState266_();',
      '    fetchLiveAddedByBundleOnce266_();',
      '',
      '    var lists = computeExclusiveLists266_(branchVal);',
      '    var teamList = lists.teamList;',
      '    var brOnly = lists.brOnly;',
      '    var isBo = isBrandOwnedClient266_(branchVal);',
      '',
      '    if (!isBo) {',
      '      var ops = window.__SMYK_OPS238_STATE__ || {};',
      '      var hints = teamList.concat(ops.partnerCounselorHints || []);',
      '      var seenH = {}, uniqH = [];',
      '      for (var h = 0; h < hints.length; h++) {',
      '        var hv = String(hints[h] || "").trim();',
      '        if (hv && !seenH[hv.toLowerCase()]) { seenH[hv.toLowerCase()] = true; uniqH.push(hv); }',
      '      }',
      '      var dlId = "dlPartnerAddedByV266";',
      '      var dl = document.getElementById(dlId);',
      '      if (!dl && document.body) { dl = document.createElement("datalist"); dl.id = dlId; document.body.appendChild(dl); }',
      '      if (dl) {',
      '        var pSig = uniqH.join("|");',
      '        if (dl.getAttribute("data-v266-sig") !== pSig) {',
      '          dl.innerHTML = uniqH.map(function(x){ return "<option value=\\"" + esc266_(x) + "\\"></option>"; }).join("");',
      '          dl.setAttribute("data-v266-sig", pSig);',
      '        }',
      '      }',
      '      if (el.tagName === "SELECT") {',
      '        var inp = document.createElement("input");',
      '        inp.type = "text"; inp.id = el.id; inp.className = el.className || "";',
      '        inp.value = el.value === "__KEEP_INVALID__" ? "" : (el.value || "");',
      '        inp.setAttribute("list", dlId);',
      '        inp.placeholder = "Pick Added By Team or type branch person...";',
      '        if (el.parentNode) el.parentNode.replaceChild(inp, el);',
      '      } else {',
      '        el.setAttribute("list", dlId);',
      '      }',
      '      return;',
      '    }',
      '',
      '    var curVal = el.value === "__KEEP_INVALID__" ? (el.getAttribute("data-orig-invalid") || "") : String(el.value || "").trim();',
      '    var sel = el;',
      '    if (el.tagName !== "SELECT") {',
      '      sel = document.createElement("select");',
      '      sel.id = el.id;',
      '      sel.className = ((el.className || "") + " smyk-fac-strict-sel224").trim();',
      '      sel.style.cssText = el.style.cssText || "width:100%;";',
      '      if (el.parentNode) el.parentNode.replaceChild(sel, el);',
      '    }',
      '',
      '    cleanLegacyZ2QuickFilter266_(sel);',
      '    sel.setAttribute("data-idg223-enhanced", "1");',
      '    installSelectInnerHtmlShield266_(sel);',
      '',
      '    var allValid = lists.combined;',
      '    var matchedVal = "";',
      '    if (curVal) {',
      '      var cLow = curVal.toLowerCase();',
      '      var cBare = curVal.replace(/^[A-Za-z]{2,4}\\s*-\\s*/, "").trim().toLowerCase();',
      '      for (var m = 0; m < allValid.length; m++) {',
      '        var av = allValid[m];',
      '        var avLow = av.toLowerCase();',
      '        var avBare = av.replace(/^[A-Za-z]{2,4}\\s*-\\s*/, "").trim().toLowerCase();',
      '        if (avLow === cLow || (cBare && avBare === cBare)) { matchedVal = av; break; }',
      '      }',
      '    }',
      '',
      '    var sig = String(branchVal || "") + "::" + teamList.join("|") + "::" + brOnly.join("|");',
      '    var hasLiveTeamGroup = false;',
      '    try {',
      '      hasLiveTeamGroup = Boolean(sel.querySelector && sel.querySelector("optgroup[data-smyk266=\\"team\\"]"));',
      '    } catch (_eQs) {}',
      '',
      '    if (hasLiveTeamGroup && sel.getAttribute("data-v266-sig") === sig) {',
      '      if (matchedVal && sel.value !== matchedVal) sel.value = matchedVal;',
      '      ensureAdminConfigureBadgeOnLabel266_(sel);',
      '      return;',
      '    }',
      '',
      '    var html = buildGroupedSelectHtml266_(teamList, brOnly, branchVal, matchedVal, emptyLabel);',
      '    setProtectedInnerHtml266_(sel, html);',
      '    sel.setAttribute("data-v266-sig", sig);',
      '    sel.removeAttribute("data-smyk253-cached");',
      '    if (matchedVal) sel.value = matchedVal;',
      '    ensureAdminConfigureBadgeOnLabel266_(sel);',
      '  };',
      '',
      '  var ensureAdminConfigureBadgeOnLabel266_ = function(selEl) {',
      '    if (!AB266.canManage || !selEl || selEl.id !== "adAddedBy") return;',
      '    var wrap = selEl.parentNode;',
      '    if (!wrap) return;',
      '    var lbl = wrap.querySelector("label");',
      '    if (!lbl || lbl.querySelector(".smyk255-cfg-link")) return;',
      '    var btn = document.createElement("button");',
      '    btn.type = "button";',
      '    btn.className = "smyk255-cfg-link";',
      '    btn.innerHTML = "&#9881; Manage Team";',
      '    btn.title = "Add or toggle members in the Added By Team dropdown";',
      '    btn.onclick = function(ev) { ev.preventDefault(); ev.stopPropagation(); window.openAddedByTeamConfigModalV255(); };',
      '    lbl.appendChild(btn);',
      '  };',
      '',
      '  // Hook Corrections UI (#cfFieldSel = "addedBy" -> corrState.activeMasterOptions)',
      '  var syncCorrectionsAddedByPicker266_ = function() {',
      '    var cfField = document.getElementById("cfFieldSel");',
      '    if (!cfField) return;',
      '    if (!cfField._v266AbBound) {',
      '      cfField.addEventListener("change", function() {',
      '        setTimeout(syncCorrectionsAddedByPicker266_, 15);',
      '      });',
      '      cfField._v266AbBound = true;',
      '    }',
      '    if (cfField.value === "addedBy" && window.corrState) {',
      '      var stuBr = (window.corrState.selectedStudent && window.corrState.selectedStudent.branch)',
      '        ? window.corrState.selectedStudent.branch',
      '        : "";',
      '      var lists = computeExclusiveLists266_(stuBr);',
      '      window.corrState.activeMasterOptions = lists.combined;',
      '      var cfInp = document.getElementById("cfNewVal");',
      '      if (cfInp && cfInp.tagName === "SELECT") {',
      '        renderExclusiveAddedByControl266_("cfNewVal", stuBr, "\u2014 Select Official Lead Added By \u2014");',
      '      }',
      '    }',
      '    if (typeof window.onCorrFieldChange === "function" && !window.onCorrFieldChange._v266AbWrapped) {',
      '      var origOnCorr = window.onCorrFieldChange;',
      '      var wrappedCorr = function() {',
      '        var r = origOnCorr.apply(this, arguments);',
      '        try {',
      '          var fEl = document.getElementById("cfFieldSel");',
      '          if (fEl && fEl.value === "addedBy" && window.corrState) {',
      '            var sBr = (window.corrState.selectedStudent && window.corrState.selectedStudent.branch) || "";',
      '            window.corrState.activeMasterOptions = computeExclusiveLists266_(sBr).combined;',
      '          }',
      '        } catch (_eC) {}',
      '        return r;',
      '      };',
      '      wrappedCorr._v266AbWrapped = true;',
      '      window.onCorrFieldChange = wrappedCorr;',
      '    }',
      '  };',
      '',
      '  var syncAddedByControlsEverywhere266_ = function() {',
      '    ensureModalDomMounted266_();',
      '    var adBrEl = document.getElementById("adBranch");',
      '    var adAddedEl = document.getElementById("adAddedBy");',
      '    if (adAddedEl) {',
      '      var brVal = adBrEl ? (adBrEl.value || "") : ((window.state && window.state.user && window.state.user.defaultBranch) || "");',
      '      renderExclusiveAddedByControl266_("adAddedBy", brVal, "\u2014 Select Added By Team or Branch Staff \u2014");',
      '      if (adBrEl && !adBrEl._v266AbBound) {',
      '        adBrEl.addEventListener("change", function() {',
      '          var s = document.getElementById("adAddedBy");',
      '          if (s) s.removeAttribute("data-v266-sig");',
      '          setTimeout(syncAddedByControlsEverywhere266_, 20);',
      '          setTimeout(syncAddedByControlsEverywhere266_, 90);',
      '        });',
      '        adBrEl._v266AbBound = true;',
      '      }',
      '    }',
      '',
      '    // CRM / Lead conversion modals if mounted',
      '    var crmIds = [',
      '      { id: "admAddedBy", brId: "admBranch" },',
      '      { id: "nfAddedBy", brId: "nfBranch" }',
      '    ];',
      '    for (var ci = 0; ci < crmIds.length; ci++) {',
      '      var cEl = document.getElementById(crmIds[ci].id);',
      '      if (cEl && cEl.tagName === "SELECT") {',
      '        var cBrEl = document.getElementById(crmIds[ci].brId);',
      '        var cBr = cBrEl ? (cBrEl.value || "") : ((window.state && window.state.user && window.state.user.defaultBranch) || "");',
      '        renderExclusiveAddedByControl266_(crmIds[ci].id, cBr, "\u2014 Select Added By Team or Branch Staff \u2014");',
      '      }',
      '    }',
      '',
      '    syncCorrectionsAddedByPicker266_();',
      '    injectAddedByToolIntoMegaMenu266_();',
      '  };',
      '',
      '  var injectAddedByToolIntoMegaMenu266_ = function() {',
      '    if (!AB266.canManage) return;',
      '    var pop = document.getElementById("smykMegaMenuPopV231");',
      '    if (!pop || !pop.classList.contains("open")) return;',
      '    if (document.getElementById("smyk255MegaMenuCard")) return;',
      '    var grid = pop.querySelector(".s237-mm-tools-grid");',
      '    if (!grid) return;',
      '    var btn = document.createElement("button");',
      '    btn.type = "button";',
      '    btn.id = "smyk255MegaMenuCard";',
      '    btn.className = "s237-mm-tcard";',
      '    btn.onclick = function() {',
      '      pop.classList.remove("open");',
      '      var mBtn = document.getElementById("smykMainMenuBtnV231");',
      '      if (mBtn) mBtn.classList.remove("open");',
      '      window.openAddedByTeamConfigModalV255();',
      '    };',
      '    btn.innerHTML =',
      '      "<span class=\\"s237-mm-tico\\">&#128101;</span>" +',
      '      "<span style=\\"min-width:0;flex:1;\\"><div class=\\"s237-mm-ttit\\">Added By Team Setup</div>" +',
      '      "<div class=\\"s237-mm-tsub\\">Configure Rakhi, Ruchita &amp; Central Lead Added-By dropdown names</div></span>";',
      '    grid.appendChild(btn);',
      '  };',
      '',
      '  var renderConfigModalBody266_ = function(data) {',
      '    var body = document.getElementById("smykAddedByModalBodyV255");',
      '    if (!body) return;',
      '    var rows = (data && data.rows) ? data.rows : [];',
      '    var cands = (data && data.staffCandidates) ? data.staffCandidates : [];',
      '    var dlHtml = "<datalist id=\\"dlAddedByStaffCands255\\">" +',
      '      cands.map(function(c){ return "<option value=\\"" + esc266_(c) + "\\"></option>"; }).join("") +',
      '      "</datalist>";',
      '',
      '    var tbl = "<table class=\\"smyk255-tbl\\"><thead><tr>" +',
      '      "<th>Official Staff Name</th><th>Short Alias</th><th>Desk / Scope</th><th>Status</th><th>Action</th>" +',
      '      "</tr></thead><tbody>";',
      '    for (var i = 0; i < rows.length; i++) {',
      '      var r = rows[i];',
      '      var isYes = String(r.active || "YES").toUpperCase() === "YES";',
      '      var safeNm = esc266_(r.canonicalName).replace(/\'/g, "\\\\\'");',
      '      tbl += "<tr>" +',
      '        "<td><strong>" + esc266_(r.canonicalName) + "</strong>" + (r.email ? "<div style=\\"font-size:11px;color:#64748b;\\">" + esc266_(r.email) + "</div>" : "") + "</td>" +',
      '        "<td>" + esc266_(r.shortAlias || "\u2014") + "</td>" +',
      '        "<td>" + esc266_(r.roleDesk || "Central Lead Added-By Team") + "</td>" +',
      '        "<td><span class=\\"" + (isYes ? "smyk255-pill-yes" : "smyk255-pill-no") + "\\">" + (isYes ? "Active" : "Paused") + "</span></td>" +',
      '        "<td><button type=\\"button\\" class=\\"btn btn-outline act-mini\\" onclick=\\"window._smyk255ToggleMember(\'" + safeNm + "\',\'" + (isYes ? "NO" : "YES") + "\')\\">" + (isYes ? "Pause" : "Activate") + "</button></td>" +',
      '        "</tr>";',
      '    }',
      '    tbl += "</tbody></table>";',
      '',
      '    var addBox =',
      '      "<div style=\\"margin-top:14px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;\\">" +',
      '        "<div style=\\"font-weight:800;font-size:12.5px;color:#0b1f44;margin-bottom:8px;\\">&#10133; Add or Update Added By Team Member</div>" +',
      '        "<div style=\\"display:grid;grid-template-columns:1.5fr 1fr 1.3fr auto;gap:8px;align-items:end;\\">" +',
      '          "<div><label style=\\"font-size:11px;\\">Official Staff Name *</label><input type=\\"text\\" id=\\"ab255NewName\\" list=\\"dlAddedByStaffCands255\\" placeholder=\\"e.g. Ruchita Biyani or JP - Rakhi Sharma\\"></div>" +',
      '          "<div><label style=\\"font-size:11px;\\">Short Pivot Alias</label><input type=\\"text\\" id=\\"ab255NewAlias\\" placeholder=\\"e.g. Ruchita\\"></div>" +',
      '          "<div><label style=\\"font-size:11px;\\">Email (Optional)</label><input type=\\"text\\" id=\\"ab255NewEmail\\" placeholder=\\"staff@gmail.com\\"></div>" +',
      '          "<button type=\\"button\\" class=\\"btn btn-primary\\" style=\\"padding:8px 14px;\\" onclick=\\"window._smyk255AddMember()\\">Save</button>" +',
      '        "</div>" +',
      '        "<div style=\\"margin-top:8px;font-size:11.5px;color:#64748b;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;\\">" +',
      '          "<span>Synced live with <strong>Samyak One Portal Hub &rarr; Added_By_Team_Config</strong> &amp; <strong>_Master_Dropdowns!J</strong>.</span>" +',
      '          "<a href=\\"" + esc266_(AB266.hubUrl) + "\\" target=\\"_blank\\" rel=\\"noopener\\" style=\\"color:#1d4ed8;font-weight:700;\\">Open Sheet Config &nearr;</a>" +',
      '        "</div>" +',
      '      "</div>";',
      '',
      '    body.innerHTML = dlHtml + tbl + addBox;',
      '  };',
      '',
      '  window.openAddedByTeamConfigModalV255 = function() {',
      '    ensureModalDomMounted266_();',
      '    var modal = document.getElementById("smykAddedByModalV255");',
      '    if (!modal) return;',
      '    modal.style.display = "flex";',
      '    var body = document.getElementById("smykAddedByModalBodyV255");',
      '    if (body) body.innerHTML = "Loading live Added_By_Team_Config from Samyak One Portal Hub...";',
      '    callRpc266_("getAddedByTeamConfigV255", [getCreds266_()], function(res) {',
      '      if (!res || !res.ok) return;',
      '      AB266.team = res.addedByTeamAll || AB266.team;',
      '      AB266.rows = res.rows || [];',
      '      AB266.canManage = Boolean(res.canManage);',
      '      if (res.hubUrl) AB266.hubUrl = res.hubUrl;',
      '      renderConfigModalBody266_(res);',
      '      var adSel = document.getElementById("adAddedBy");',
      '      if (adSel) adSel.removeAttribute("data-v266-sig");',
      '      syncAddedByControlsEverywhere266_();',
      '    });',
      '  };',
      '',
      '  window._smyk255ToggleMember = function(canonName, nextActive) {',
      '    callRpc266_("saveAddedByTeamConfigV255", [getCreds266_(), { action: "TOGGLE", canonicalName: canonName, active: nextActive }], function(res) {',
      '      if (!res || !res.ok) return;',
      '      AB266.team = res.addedByTeamAll || [];',
      '      AB266.rows = res.rows || [];',
      '      renderConfigModalBody266_({ rows: AB266.rows, staffCandidates: [] });',
      '      var adSel = document.getElementById("adAddedBy");',
      '      if (adSel) adSel.removeAttribute("data-v266-sig");',
      '      syncAddedByControlsEverywhere266_();',
      '      if (typeof window.toast7 === "function") window.toast7("Updated Added By Team (" + AB266.team.length + " active)!", "success");',
      '    });',
      '  };',
      '',
      '  window._smyk255AddMember = function() {',
      '    var nmEl = document.getElementById("ab255NewName");',
      '    var alEl = document.getElementById("ab255NewAlias");',
      '    var emEl = document.getElementById("ab255NewEmail");',
      '    var nm = nmEl ? String(nmEl.value || "").trim() : "";',
      '    if (!nm) {',
      '      if (typeof window.toast7 === "function") window.toast7("Please enter or select the official Staff Name.", "error");',
      '      return;',
      '    }',
      '    callRpc266_("saveAddedByTeamConfigV255", [getCreds266_(), {',
      '      action: "UPSERT",',
      '      canonicalName: nm,',
      '      shortAlias: alEl ? alEl.value : "",',
      '      email: emEl ? emEl.value : "",',
      '      active: "YES"',
      '    }], function(res) {',
      '      if (!res || !res.ok) return;',
      '      AB266.team = res.addedByTeamAll || [];',
      '      AB266.rows = res.rows || [];',
      '      renderConfigModalBody266_({ rows: AB266.rows, staffCandidates: [] });',
      '      var adSel = document.getElementById("adAddedBy");',
      '      if (adSel) adSel.removeAttribute("data-v266-sig");',
      '      syncAddedByControlsEverywhere266_();',
      '      if (typeof window.toast7 === "function") window.toast7("Added " + nm + " to Added By Team!", "success");',
      '    });',
      '  };',
      '',
      '  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {',
      '    document.addEventListener("click", function() {',
      '      setTimeout(syncAddedByControlsEverywhere266_, 25);',
      '    }, { passive: true, capture: true });',
      '    document.addEventListener("focusin", function(ev) {',
      '      var t = ev && ev.target;',
      '      if (t && (t.id === "adAddedBy" || t.id === "cfNewVal" || t.id === "admAddedBy" || t.id === "nfAddedBy")) {',
      '        syncAddedByControlsEverywhere266_();',
      '      }',
      '    }, true);',
      '  }',
      '',
      '  syncAddedByControlsEverywhere266_();',
      '  setTimeout(syncAddedByControlsEverywhere266_, 180);',
      '  setTimeout(syncAddedByControlsEverywhere266_, 650);',
      '  setTimeout(syncAddedByControlsEverywhere266_, 1400);',
      '  setInterval(syncAddedByControlsEverywhere266_, 1200);',
      '})();',
      '<\/script>'
    ].join('\n');
  };

  var injectClientHtmlIntoShell266_ = function(rawHtml) {
    var h = String(rawHtml || '');
    if (!h || h.indexOf('id="smykAddedByFixV266Js"') !== -1) return h;
    var patch = buildClientLockproofHtml266_();
    var lower = h.toLowerCase();
    var idx = lower.lastIndexOf('</body>');
    return idx !== -1 ? (h.slice(0, idx) + '\n' + patch + '\n' + h.slice(idx)) : (h + '\n' + patch);
  };

  /* ------------------------------------------------------------------------
   * ORDER-INDEPENDENT SHELL DELIVERY (Zero Bottom-File Dependency!)
   * 1. Composable Object.defineProperty(g, 'doGet') wraps BOTH existing and
   *    ANY FUTURE g.doGet = ... files added below this file!
   * 2. Direct HtmlService.createHtmlOutput hook guarantees injection even if
   *    a future file below short-circuits from its own private RAM cache!
   * ------------------------------------------------------------------------ */
  var isMainPortalHtml267_ = function(h) {
    if (!h || h.indexOf('id="smykAddedByFixV266Js"') !== -1) return false;
    return (
      h.indexOf('id="otpStepCard"') !== -1 ||
      h.indexOf('id="portalApp"') !== -1 ||
      h.indexOf('smykHyperGzPayload') !== -1
    );
  };

  registerComposableGlobalHook267_('smyk251_tuneFullHtmlBeforeCompress_', '__v267AbWrapped', function(_origTune251) {
    return function(rawHtml) {
      return _origTune251.call(this, injectClientHtmlIntoShell266_(rawHtml));
    };
  });

  registerComposableGlobalHook267_('doGet', '__smyk267AbOuter', function(prevDoGet) {
    return function(e) {
      ensureAllAddedByHooksBound267_();
      var params = (e && e.parameter) ? e.parameter : {};
      var isSpecial = Boolean(
        params.form || params.mode || params.action || params.view || params.webhook ||
        params.worker || params['hub.mode'] || params.verify || params.certId ||
        params.cert_dl || params.receipt || params.pulse || params.join || params.parent ||
        params.pwa_manifest || params.unsubscribe || params.classroom || params.lms ||
        params.student || params.alumni || params.intent || params.note_dl || params.ai_chat ||
        params.sso_bridge_tok || params.code || params.state || params.token || params.ssoSessionToken
      );
      var baseOut = prevDoGet.apply(this, arguments);
      if (!isSpecial && baseOut && typeof baseOut.getContent === 'function') {
        var h = baseOut.getContent();
        if (isMainPortalHtml267_(h) || (h && h.indexOf('id="smykAddedByFixV266Js"') === -1 && /<!doctype\s+html/i.test(h))) {
          var patched = injectClientHtmlIntoShell266_(h);
          return HtmlService.createHtmlOutput(patched)
            .setTitle('Samyak One Portal')
            .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
        }
      }
      return baseOut;
    };
  });

  try {
    if (typeof HtmlService !== 'undefined' && HtmlService && typeof HtmlService.createHtmlOutput === 'function' && !HtmlService.createHtmlOutput.__smyk267AbHook) {
      var _origCreateHtmlOutput267 = HtmlService.createHtmlOutput;
      var _wrappedCreateHtmlOutput267 = function(html) {
        ensureAllAddedByHooksBound267_();
        if (typeof html === 'string' && isMainPortalHtml267_(html)) {
          html = injectClientHtmlIntoShell266_(html);
        }
        return _origCreateHtmlOutput267.apply(HtmlService, arguments);
      };
      _wrappedCreateHtmlOutput267.__smyk267AbHook = true;
      HtmlService.createHtmlOutput = _wrappedCreateHtmlOutput267;
    }
  } catch (_eHsHook) {}

  /* ------------------------------------------------------------------------
   * 1-CLICK ACTIVATION & CACHE REFRESH RUNNER
   * ------------------------------------------------------------------------ */
  g.RUN_ONCE_ACTIVATE_ADDED_BY_TEAM_V266 = function() {
    var report = {
      ok: true,
      version: CFG266.VERSION,
      hubSynced: false,
      ws1Synced: false,
      addedByTeamActive: [],
      admissionsTabsAligned: {},
      dashboard2026PivotClean: false,
      shellInjected: false
    };

    var hubSS = SpreadsheetApp.openById(CFG266.HUB_SHEET_ID);
    provisionConfigOnSpreadsheet266_(hubSS, null, 'mmittal2000@gmail.com');
    report.hubSynced = true;

    try {
      var ws1SS = SpreadsheetApp.openById(CFG266.WS1_SHEET_ID);
      provisionConfigOnSpreadsheet266_(ws1SS, null, 'mmittal2000@gmail.com');
      report.ws1Synced = true;
    } catch (eWs1) {
      report.ws1Note = String(eWs1 && eWs1.message || eWs1);
    }

    ADM_HDR_CHECKED_266 = {};
    try {
      var admSS = SpreadsheetApp.openById(CFG266.ADMISSIONS_SHEET_ID);
      for (var t = 0; t < CFG266.ADMISSIONS_TABS.length; t++) {
        var tNm = CFG266.ADMISSIONS_TABS[t];
        var aSh = admSS.getSheetByName(tNm);
        if (aSh) {
          report.admissionsTabsAligned[tNm] = verifyAndHealAdmissionsTab266_(aSh);
        }
      }
    } catch (eAdm) {
      report.admissionsNote = String(eAdm && eAdm.message || eAdm);
    }

    try {
      var dashSS = SpreadsheetApp.openById(CFG266.DASHBOARD_SHEET_ID);
      var sh2026 = dashSS.getSheetByName('2026');
      if (sh2026) {
        var a1Val = clean266_(sh2026.getRange('A1').getDisplayValue());
        var s1Val = clean266_(sh2026.getRange('S1').getDisplayValue());
        report.dashboard2026PivotClean = (a1Val.indexOf('#REF!') === -1 && s1Val.indexOf('#REF!') === -1);
      }
    } catch (eDash) {
      report.dashboardNote = String(eDash && eDash.message || eDash);
    }

    purgeAllRelevantCaches266_();
    var cfg = loadAddedByTeamConfig266_(true);
    report.addedByTeamActive = cfg.addedByTeamAll;

    try {
      var out = g.doGet({ parameter: {} });
      var h = (out && typeof out.getContent === 'function') ? out.getContent() : '';
      report.shellChars = h.length;
      report.shellInjected = Boolean(h.indexOf('id="smykAddedByFixV266Js"') !== -1);
    } catch (eShell) {
      report.shellError = String(eShell && eShell.message || eShell);
    }

    Logger.log('RUN_ONCE_ACTIVATE_ADDED_BY_TEAM_V266 => ' + JSON.stringify(report));
    return report;
  };

  g.RUN_ONCE_ACTIVATE_ADDED_BY_TEAM_AND_ALIGN_V255 = g.RUN_ONCE_ACTIVATE_ADDED_BY_TEAM_V266;
})();

function RUN_ONCE_ACTIVATE_ADDED_BY_TEAM_V266() {
  return globalThis.RUN_ONCE_ACTIVATE_ADDED_BY_TEAM_V266();
}

function getAddedByTeamLiveBundleV266(creds) {
  return globalThis.getAddedByTeamLiveBundleV266(creds);
}

function getAddedByTeamConfigV255(creds) {
  return globalThis.getAddedByTeamConfigV255(creds);
}

function saveAddedByTeamConfigV255(creds, payload) {
  return globalThis.saveAddedByTeamConfigV255(creds, payload);
}