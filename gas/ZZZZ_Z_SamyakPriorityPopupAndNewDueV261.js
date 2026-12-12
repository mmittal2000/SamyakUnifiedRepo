/**
 * ============================================================================
 * SAMYAK ONE PORTAL — COMPACT PRIORITY-ACTION POPUP + UNIFIED NEW+DUE & PRO-RATA ENGINE
 * File #43 (Bottom-Most): ZZZZ_Z_SamyakPriorityPopupAndNewDueV261.gs
 * Version: v26.1.0-COMPACT-PRIORITY-POPUP-AND-UNIFIED-NEW-DUE
 * Rules:   ZERO BACKTICKS | ZERO document.write | ZERO #topBar Touch | <5.0 MiB Safe
 * ----------------------------------------------------------------------------
 * WHAT THIS SINGLE BOTTOM-MOST DROP-IN FILE DELIVERS ACROSS ALL 42 LIVE FILES:
 *  1. Compact Centered Popup (NEVER Full-Screen):
 *     - Converts the 5-minute Idle Reminder & Right-Edge GREEN Tie overlay
 *       (#smykGreenCommandModalV239) from a 100%-viewport fullscreen takeover
 *       into a clean, centered 650px popup card with visible portal backdrop,
 *       click-outside / Esc close, and a single crisp header (no duplicate Close bars).
 *  2. Top Items = Actions To Be Taken Right Now Ranked Strictly by Importance:
 *     - Moves live actionable items to Position #1 at the VERY TOP of the popup
 *       (above all KPIs, sliders, and tables) sorted descending by real-time
 *       urgency & operational impact (#1 Urgent -> #2 High -> #3 Today -> #4 Watch).
 *     - Pulls live counts from Samyak One Portal Hub (Pending Fee Waivers &
 *       Corrections, Flagged Multi-IP / Foul-Play Alerts, Flagged Payment
 *       Screenshots, Unsettled Branch HISAB holding back 10% Team Bonus, Urgent
 *       HQ Tasks, Partner Q&A, and Pro-Rata Pace) with 1-click "Take Action" deep
 *       navigation and instant "Mark Done" re-ranking.
 *     - Tucks full P&L KPIs, Uplift Sliders, and 27-Hub Table into an optional
 *       1-click "Show Full Metrics & Simulator" expandable drawer at the bottom.
 *  3. Single Unified Collection Metric (NEW + DUE Only) + Live Pro-Rata 10% Bonus:
 *     - Keeps ONLY actual fee collection (NEW + DUE from 2026 Fees Received Form)
 *       across Today, This Week, This Month, and Last Month on Home -> Performance,
 *       Live Championship Arena, and this Popup (replacing stale Rs.2,03,985).
 *     - Computes live Pro-Rata Capped Benchmarks (Rs.64,17,688 across 27 active
 *       Brand-Owned hubs), Pro-Rata Surplus, 10% Profit Sharing (40/35/15/10),
 *       and HISAB = Rs.0 payout gating with strict 2-layer financial privacy.
 * ============================================================================
 */

var SMYK_V257_CFG = {
  VERSION: 'v26.1.0-COMPACT-PRIORITY-POPUP-AND-UNIFIED-NEW-DUE',
  SHELL_CACHE_KEY_V257: 'SMYK_SAFE_NATIVE_SHELL_GZ_V261',
  DATA_CACHE_KEY: 'SMYK_UNIV_NEWDUE_BUNDLE_V257',
  DATA_TTL_SEC: 300,
  FEES_2026_SS_ID: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
  INFO_SS_ID: '14NxQQPTlYfRxttmVYewViRkVOtc8ULGIt2PNbVW9aPc',
  COST_ANALYSIS_SS_ID: '13PTvPKbDWDhcMO3-JbYro4Fofi9V7yW2vXQvCVFP52Y',
  PROP_BENCH_OVERRIDE: 'SMYK_BENCHMARK_CAPS_OVERRIDE_V257',
  CLOSED_RINGFENCED: {
    'rj - jodhpur - ratanada': 1,
    'mh - mumbai - mira road': 1,
    'rj - jaipur - vatika': 1,
    'rj - jaipur - dcm ajmer rd': 1,
    'rj - jaipur - patrakar': 1,
    'rj - jaipur - c scheme': 1
  },
  FOCO_HUBS: {
    'rj - jaipur - mansarovar': 1,
    'rj - jaipur - jhotwara': 1,
    'rj - jaipur - bhankrota': 1
  },
  CAPPED_BENCHMARKS_27: {
    'RJ - Jaipur - Gopalpura': 550000,
    'RJ - Jaipur - Pratap Nagar': 450000,
    'RJ - Jaipur - Vidhyadhar Nagar': 375000,
    'RJ - Jaipur - Vaishali Nagar': 350000,
    'RJ - Jaipur - Raja Park': 350000,
    'RJ - Jaipur - Mansarovar': 350000,
    'RJ - Kota - Talwandi': 336217,
    'RJ - Jaipur - Jhotwara': 325000,
    'RJ - Jaipur - Jagatpura': 300000,
    'RJ - Jaipur - Brahmpuri': 275000,
    'DL - Delhi - KalkaJi': 250000,
    'RJ - Kota - Gumanpura': 207156,
    'RJ - Jaipur - Niwaru Road': 205240,
    'RJ - Jaipur - Malviya Nagar': 199217,
    'GJ - Ahmedabad - South Bopal': 179749,
    'RJ - Kota - Borkheda': 178467,
    'RJ - Jaipur - Sodala': 175000,
    'RJ - Jaipur - Murlipura': 150000,
    'RJ - Jaipur - Banipark': 150000,
    'RJ - Jaipur - Muhana': 150000,
    'RJ - Kota - Station Road': 150000,
    'RJ - Jaipur - Sanganer': 150000,
    'RJ - Jaipur - Bhankrota': 140000,
    'MH - Pune - Lohegaon': 135603,
    'RJ - Jaipur - Sirsi Road': 125000,
    'RJ - Jaipur - Hathoj': 117292,
    'RJ - Dausa - Agra Road': 93747
  },
  FOUNDER_COST_META_24: {
    'RJ - Kota - Talwandi': { direct: 228475, hq: 135684, uncapped: 336217 },
    'RJ - Jaipur - Vidhyadhar Nagar': { direct: 313656, hq: 164723, uncapped: 451437 },
    'RJ - Jaipur - Vaishali Nagar': { direct: 208423, hq: 127545, uncapped: 353426 },
    'RJ - Jaipur - Pratap Nagar': { direct: 362948, hq: 168415, uncapped: 507055 },
    'RJ - Kota - Borkheda': { direct: 119262, hq: 65633, uncapped: 178467 },
    'RJ - Jaipur - Raja Park': { direct: 229733, hq: 117212, uncapped: 376321 },
    'DL - Delhi - KalkaJi': { direct: 194936, hq: 98255, uncapped: 316629 },
    'RJ - Jaipur - Niwaru Road': { direct: 130195, hq: 65184, uncapped: 205240 },
    'RJ - Jaipur - Sodala': { direct: 150853, hq: 78644, uncapped: 254802 },
    'RJ - Jaipur - Jagatpura': { direct: 192067, hq: 92262, uncapped: 310127 },
    'RJ - Jaipur - Murlipura': { direct: 112880, hq: 51920, uncapped: 173007 },
    'RJ - Jaipur - Brahmpuri': { direct: 165115, hq: 80566, uncapped: 275696 },
    'RJ - Jaipur - Malviya Nagar': { direct: 127503, hq: 57241, uncapped: 199217 },
    'RJ - Jaipur - Sirsi Road': { direct: 78595, hq: 36638, uncapped: 138508 },
    'MH - Pune - Lohegaon': { direct: 91254, hq: 34864, uncapped: 135603 },
    'RJ - Dausa - Agra Road': { direct: 57746, hq: 21656, uncapped: 93747 },
    'RJ - Jaipur - Banipark': { direct: 97822, hq: 49499, uncapped: 192341 },
    'RJ - Kota - Gumanpura': { direct: 120327, hq: 52860, uncapped: 207156 },
    'RJ - Kota - Station Road': { direct: 89115, hq: 40080, uncapped: 162904 },
    'RJ - Jaipur - Hathoj': { direct: 64513, hq: 26601, uncapped: 117292 },
    'RJ - Jaipur - Sanganer': { direct: 72658, hq: 35981, uncapped: 154573 },
    'GJ - Ahmedabad - South Bopal': { direct: 110392, hq: 40935, uncapped: 179749 },
    'RJ - Jaipur - Muhana': { direct: 94331, hq: 49601, uncapped: 232489 },
    'RJ - Jaipur - Gopalpura': { direct: 354554, hq: 138746, uncapped: 582024 }
  }
};

var __SMYK_V257_DATA_RAM__ = { bundle: null, exp: 0 };

function smyk257_clean_(v) {
  if (typeof sanitizeText_ === 'function') return sanitizeText_(v);
  if (v === null || v === undefined) return '';
  return String(v).replace(/[\u00A0\u200B-\u200D\uFEFF]/g, ' ').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function smyk257_num_(v) {
  if (typeof parseNumber_ === 'function') return parseNumber_(v);
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  var s = String(v === null || v === undefined ? '' : v).replace(/[^0-9.\-]/g, '');
  var n = parseFloat(s);
  return isFinite(n) ? n : 0;
}

function smyk257_normBrKey_(brRaw) {
  var b = smyk257_clean_(brRaw);
  if (!b) return '';
  if (typeof normalizeCanonicalBranchKeyV82_ === 'function') {
    var k = normalizeCanonicalBranchKeyV82_(b);
    if (k) return k;
  }
  return b.toLowerCase().replace(/\s*-\s*/g, ' - ').replace(/\s+/g, ' ').trim();
}

function smyk257_shortBr_(brRaw) {
  return smyk257_clean_(brRaw).replace(/^[A-Z]{2}\s*-\s*/i, '');
}

function smyk257_parseIso_(v) {
  if (typeof parseSheetDateToIso_ === 'function') {
    var d0 = parseSheetDateToIso_(v);
    if (d0) return d0;
  }
  if (typeof parseToIstYmd_ === 'function') {
    var ymd = parseToIstYmd_(v);
    if (ymd && ymd.y) {
      var mm = (ymd.m + 1) < 10 ? ('0' + (ymd.m + 1)) : String(ymd.m + 1);
      var dd = ymd.d < 10 ? ('0' + ymd.d) : String(ymd.d);
      return ymd.y + '-' + mm + '-' + dd;
    }
  }
  return '';
}

function smyk257_daysInYm_(ymStr) {
  var parts = String(ymStr || '').split('-');
  var y = parseInt(parts[0], 10) || 2026;
  var m = parseInt(parts[1], 10) || 12;
  return new Date(Date.UTC(y, m, 0)).getUTCDate() || 31;
}

function smyk257_getActiveBenchmarksMap_() {
  var out = {};
  var base = SMYK_V257_CFG.CAPPED_BENCHMARKS_27;
  var keys = Object.keys(base);
  for (var i = 0; i < keys.length; i++) {
    out[keys[i]] = base[keys[i]];
  }
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(SMYK_V257_CFG.PROP_BENCH_OVERRIDE);
    if (raw) {
      var ov = JSON.parse(raw);
      if (ov && typeof ov === 'object') {
        var ok = Object.keys(ov);
        for (var j = 0; j < ok.length; j++) {
          var v = Math.round(smyk257_num_(ov[ok[j]]));
          if (v > 0) out[ok[j]] = v;
        }
      }
    }
  } catch (_eOv) {}
  return out;
}

function smyk257_invalidateUnifiedNewDueCaches_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  __SMYK_V257_DATA_RAM__ = { bundle: null, exp: 0 };
  try {
    var c = CacheService.getScriptCache();
    var rm = [
      SMYK_V257_CFG.DATA_CACHE_KEY,
      SMYK_V257_CFG.DATA_CACHE_KEY + '_META',
      SMYK_V257_CFG.DATA_CACHE_KEY + ':M',
      'SMYK_UNIV_RANK_V166',
      'SMYK_UNIV_RANK_V166_META',
      'SMYK_PERF_INC_V132',
      'SMYK_PERF_PERIOD_RANK_V83',
      'SMYK_PERF_PERIOD_RANK_V123',
      'SMYK_LIVE_ARENA_DEC26_V229'
    ];
    for (var i = 0; i < 16; i++) {
      rm.push(SMYK_V257_CFG.DATA_CACHE_KEY + '_C' + i);
      rm.push(SMYK_V257_CFG.DATA_CACHE_KEY + ':' + i);
      rm.push('SMYK_UNIV_RANK_V166_C' + i);
    }
    c.removeAll(rm);
  } catch (_eRm) {}
  try {
    if (typeof g.smyk245_bumpSharedReadGeneration_ === 'function') {
      g.smyk245_bumpSharedReadGeneration_();
    }
  } catch (_eGen) {}
}

function smyk257_readFeesNewDueHisabRaw_() {
  var feeId = SMYK_V257_CFG.FEES_2026_SS_ID;
  try {
    if (typeof getSheetId_ === 'function') feeId = getSheetId_('FEES_FORM') || feeId;
  } catch (_eId) {}

  var newTab = (typeof PORTAL_CONFIG === 'object' && PORTAL_CONFIG.NEW_FORM_TAB) ? PORTAL_CONFIG.NEW_FORM_TAB : 'NEW';
  var dueTab = (typeof PORTAL_CONFIG === 'object' && PORTAL_CONFIG.DUE_FORM_TAB) ? PORTAL_CONFIG.DUE_FORM_TAB : 'DUE';
  var hisabTab = (typeof PORTAL_CONFIG === 'object' && PORTAL_CONFIG.HISAB_BRAND_TAB) ? PORTAL_CONFIG.HISAB_BRAND_TAB : 'HISAB';

  // Fast Path 1: Single Sheets API v4 batchGet (~250-350ms for NEW + DUE + HISAB)
  if (typeof Sheets !== 'undefined' && Sheets && Sheets.Spreadsheets && Sheets.Spreadsheets.Values) {
    try {
      var r1 = "'" + String(newTab).replace(/'/g, "''") + "'!A1:BJ";
      var r2 = "'" + String(dueTab).replace(/'/g, "''") + "'!A1:AF";
      var r3 = "'" + String(hisabTab).replace(/'/g, "''") + "'!A1:H90";
      var bRes = Sheets.Spreadsheets.Values.batchGet(feeId, {
        ranges: [r1, r2, r3],
        valueRenderOption: 'FORMATTED_VALUE'
      });
      if (bRes && bRes.valueRanges && bRes.valueRanges.length >= 2) {
        return {
          source: '2026 Fees Received Form (NEW + DUE)',
          newRows: (bRes.valueRanges[0] && bRes.valueRanges[0].values) ? bRes.valueRanges[0].values : [],
          dueRows: (bRes.valueRanges[1] && bRes.valueRanges[1].values) ? bRes.valueRanges[1].values : [],
          hisabRows: (bRes.valueRanges[2] && bRes.valueRanges[2].values) ? bRes.valueRanges[2].values : []
        };
      }
    } catch (_eApi) {}
  }

  // Fallback Path 2: SpreadsheetApp tail window on FEES_FORM
  try {
    var fss = SpreadsheetApp.openById(feeId);
    var shN = fss.getSheetByName(newTab);
    var shD = fss.getSheetByName(dueTab);
    var shH = fss.getSheetByName(hisabTab);
    var nVals = [];
    var dVals = [];
    var hVals = [];
    if (shN && shN.getLastRow() >= 1) {
      var ln = shN.getLastRow();
      var hdrN = shN.getRange(1, 1, 1, Math.min(62, shN.getLastColumn())).getDisplayValues();
      var stN = Math.max(2, ln - 4500);
      var bodyN = ln >= 2 ? shN.getRange(stN, 1, ln - stN + 1, Math.min(62, shN.getLastColumn())).getDisplayValues() : [];
      nVals = hdrN.concat(bodyN);
    }
    if (shD && shD.getLastRow() >= 1) {
      var ld = shD.getLastRow();
      var hdrD = shD.getRange(1, 1, 1, Math.min(32, shD.getLastColumn())).getDisplayValues();
      var stD = Math.max(2, ld - 4500);
      var bodyD = ld >= 2 ? shD.getRange(stD, 1, ld - stD + 1, Math.min(32, shD.getLastColumn())).getDisplayValues() : [];
      dVals = hdrD.concat(bodyD);
    }
    if (shH && shH.getLastRow() >= 2) {
      hVals = shH.getRange(1, 1, Math.min(90, shH.getLastRow()), Math.min(8, shH.getLastColumn())).getDisplayValues();
    }
    if (nVals.length || dVals.length) {
      return {
        source: '2026 Fees Received Form (NEW + DUE)',
        newRows: nVals,
        dueRows: dVals,
        hisabRows: hVals
      };
    }
  } catch (_eSs) {}

  // Fallback Path 3: Samyak Information mirror (Admission + DUES)
  try {
    var iss = SpreadsheetApp.openById(SMYK_V257_CFG.INFO_SS_ID);
    var shAdm = iss.getSheetByName('Admission');
    var shDues = iss.getSheetByName('DUES');
    return {
      source: 'Samyak Information Mirror (Admission + DUES)',
      newRows: (shAdm && shAdm.getLastRow() >= 1) ? shAdm.getRange(1, 1, shAdm.getLastRow(), Math.min(40, shAdm.getLastColumn())).getDisplayValues() : [],
      dueRows: (shDues && shDues.getLastRow() >= 1) ? shDues.getRange(1, 1, shDues.getLastRow(), Math.min(20, shDues.getLastColumn())).getDisplayValues() : [],
      hisabRows: []
    };
  } catch (_eInfo) {}

  return { source: 'Unavailable', newRows: [], dueRows: [], hisabRows: [] };
}

function smyk257_buildUnifiedNewDueBundleUncached_() {
  var win = (typeof computeRolling4PeriodWindowV131_ === 'function')
    ? computeRolling4PeriodWindowV131_()
    : (function() {
        var nowIst = new Date(Date.now() + 19800000);
        var y = nowIst.getUTCFullYear();
        var m = nowIst.getUTCMonth() + 1;
        var d = nowIst.getUTCDate();
        var pad = function(n) { return n < 10 ? ('0' + n) : String(n); };
        var tIso = y + '-' + pad(m) + '-' + pad(d);
        var wDt = new Date(Date.UTC(y, m - 1, d - 6));
        var wIso = wDt.getUTCFullYear() + '-' + pad(wDt.getUTCMonth() + 1) + '-' + pad(wDt.getUTCDate());
        var lDt = new Date(Date.UTC(y, m - 2, 1));
        var cYm = y + '-' + pad(m);
        var lYm = lDt.getUTCFullYear() + '-' + pad(lDt.getUTCMonth() + 1);
        return {
          todayIso: tIso,
          weekStartIso: wIso,
          curYm: cYm,
          lastYm: lYm,
          labels: { today: 'Today', thisWeek: 'This Week (7d)', currentMonth: cYm, lastMonth: lYm }
        };
      })();

  var todayIso = win.todayIso;
  var weekStartIso = win.weekStartIso;
  var curYm = win.curYm;
  var lastYm = win.lastYm;

  var boMapR = (typeof getBrandOwnedBranchMapCached_ === 'function') ? getBrandOwnedBranchMapCached_() : {};
  var boCanonR = (typeof buildCanonicalBoMapV82_ === 'function') ? buildCanonicalBoMapV82_(boMapR) : {};

  var benchMap = smyk257_getActiveBenchmarksMap_();
  var benchByCanon = {};
  Object.keys(benchMap).forEach(function(bFull) {
    benchByCanon[smyk257_normBrKey_(bFull)] = { canonicalName: bFull, capRs: benchMap[bFull] };
  });

  var rawData = smyk257_readFeesNewDueHisabRaw_();
  var PKEYS = ['today', 'thisWeek', 'currentMonth', 'lastMonth'];
  var brBuckets = { today: {}, thisWeek: {}, currentMonth: {}, lastMonth: {} };
  var counselorBuckets = { today: {}, thisWeek: {}, currentMonth: {}, lastMonth: {} };
  var callerBuckets = { today: {}, thisWeek: {}, currentMonth: {}, lastMonth: {} };
  var addedBuckets = { today: {}, thisWeek: {}, currentMonth: {}, lastMonth: {} };
  var crsBuckets = { today: {}, thisWeek: {}, currentMonth: {}, lastMonth: {} };
  var srcBuckets = { today: {}, thisWeek: {}, currentMonth: {}, lastMonth: {} };
  var catalystMapCurMonth = {};

  function matchPeriods_(iso) {
    if (!iso) return [];
    var out = [];
    var ym = iso.slice(0, 7);
    if (iso === todayIso) out.push('today');
    if (iso >= weekStartIso && iso <= todayIso) out.push('thisWeek');
    if (ym === curYm) out.push('currentMonth');
    else if (ym === lastYm) out.push('lastMonth');
    return out;
  }

  function normStaff_(raw) {
    var c1 = (typeof cleanFacultyPersonNameV155_ === 'function') ? cleanFacultyPersonNameV155_(raw) : smyk257_clean_(raw);
    var st = (typeof normalizeAddedByPivotStaffV132_ === 'function') ? normalizeAddedByPivotStaffV132_(c1) : smyk257_clean_(c1);
    if (!st) return '';
    var low = st.toLowerCase();
    if (low === 'na' || low === 'n/a' || low === 'none' || low === 'self' || low === 'online' || low === 'walk-in' || low === 'walkin' || low === '-') return '';
    return st;
  }

  function addBranchEntry_(pk, branchRaw, isNewAdm, recdAmt, pkgFees) {
    var br = smyk257_clean_(branchRaw);
    if (!br) return;
    var k = smyk257_normBrKey_(br);
    if (!k) return;
    var b = brBuckets[pk][k];
    if (!b) {
      var isBo = Boolean(benchByCanon[k]) || (typeof isBrandOwnedBranchV123_ === 'function' ? isBrandOwnedBranchV123_(br, boMapR, boCanonR) : false);
      var isArp = !isBo && (typeof isArpitaOwnedBranchV133_ === 'function' ? isArpitaOwnedBranchV133_(br, boMapR, boCanonR) : false);
      var isMam = !isBo && (typeof isMamtaOwnedBranchV133_ === 'function' ? isMamtaOwnedBranchV133_(br, boMapR, boCanonR) : false);
      b = {
        branch: benchByCanon[k] ? benchByCanon[k].canonicalName : br,
        admCount: 0,
        dueCount: 0,
        _newAmt: 0,
        _dueAmt: 0,
        _amt: 0,
        _pkgAmt: 0,
        isBrandOwned: isBo,
        isArpitaOwned: isArp,
        isMamtaOwned: isMam
      };
      brBuckets[pk][k] = b;
    }
    var cleanAmt = Math.max(0, recdAmt || 0);
    if (isNewAdm) {
      b.admCount++;
      b._newAmt += cleanAmt;
      b._pkgAmt += Math.max(0, pkgFees || cleanAmt);
    } else {
      b.dueCount++;
      b._dueAmt += cleanAmt;
    }
    b._amt += cleanAmt;
  }

  function addRoleStat_(bucketGroup, pk, staffRaw, branchRaw, recdAmt, pkgFees, isAssist, isDueEntry) {
    var stf = normStaff_(staffRaw);
    if (!stf) return;
    var k = stf.toLowerCase();
    var b = bucketGroup[pk][k];
    if (!b) {
      b = { name: stf, count: 0, admCount: 0, dueCount: 0, assistCount: 0, _amt: 0, _newAmt: 0, _dueAmt: 0, _pkgAmt: 0, branchMap: {} };
      bucketGroup[pk][k] = b;
    }
    if (isAssist) {
      b.assistCount = (b.assistCount || 0) + 1;
    } else {
      b.count++;
      if (isDueEntry) {
        b.dueCount++;
        b._dueAmt += Math.max(0, recdAmt || 0);
      } else {
        b.admCount++;
        b._newAmt += Math.max(0, recdAmt || 0);
        b._pkgAmt += Math.max(0, pkgFees || recdAmt || 0);
      }
      b._amt += Math.max(0, recdAmt || 0);
    }
    var brShort = smyk257_shortBr_(branchRaw);
    if (brShort) b.branchMap[brShort] = (b.branchMap[brShort] || 0) + 1;
  }

  function addAddedStat_(pk, staffRaw, branchRaw, recdAmt, pkgFees) {
    var stf = (typeof normalizeAddedByPivotStaffV132_ === 'function') ? normalizeAddedByPivotStaffV132_(staffRaw) : normStaff_(staffRaw);
    if (!stf) return;
    var k = stf.toLowerCase();
    var a = addedBuckets[pk][k];
    if (!a) {
      a = { name: stf, count: 0, _amt: 0, _pkgAmt: 0, branchMap: {} };
      addedBuckets[pk][k] = a;
    }
    a.count++;
    a._amt += Math.max(0, recdAmt || 0);
    a._pkgAmt += Math.max(0, pkgFees || recdAmt || 0);
    var brShort = smyk257_shortBr_(branchRaw);
    if (brShort) a.branchMap[brShort] = (a.branchMap[brShort] || 0) + 1;
  }

  function addCourseStat_(pk, courseRaw, isDueEntry, recdAmt, pkgFees) {
    var crs = (typeof normalizeCourseRankingLabelV131_ === 'function')
      ? normalizeCourseRankingLabelV131_(courseRaw)
      : smyk257_clean_(courseRaw);
    if (!crs) return;
    var k = crs.toLowerCase();
    var c = crsBuckets[pk][k];
    if (!c) {
      c = { course: crs, admCount: 0, dueCount: 0, _amt: 0, _pkgAmt: 0 };
      crsBuckets[pk][k] = c;
    }
    if (isDueEntry) {
      c.dueCount++;
    } else {
      c.admCount++;
      c._pkgAmt += Math.max(0, pkgFees || recdAmt || 0);
    }
    c._amt += Math.max(0, recdAmt || 0);
  }

  function addSourceStat_(pk, sourceRaw, recdAmt) {
    var src = (typeof normalizeRankingSourceLabelV131_ === 'function')
      ? normalizeRankingSourceLabelV131_(sourceRaw)
      : smyk257_clean_(sourceRaw);
    if (!src) return;
    var k = src.toLowerCase();
    var s = srcBuckets[pk][k];
    if (!s) {
      s = { source: src, count: 0, _amt: 0 };
      srcBuckets[pk][k] = s;
    }
    s.count++;
    s._amt += Math.max(0, recdAmt || 0);
  }

  // 1. Ingest NEW tab (actual fee received on admission)
  var nRows = rawData.newRows || [];
  if (nRows.length >= 2) {
    var nH = nRows[0] || [];
    var nBrCol = -1, nAmtCol = -1, nDtCol = -1, nPkgCol = -1, nSrcCol = -1, nCrsCol = -1;
    var nMainCCol = -1, nHelpCCol = -1, nTeleCol = -1, nAddCol = -1, nPayByCol = -1, nMotCol = -1;
    for (var c = 0; c < nH.length; c++) {
      var h = smyk257_clean_(nH[c]).toLowerCase();
      if (!h) continue;
      if (nPayByCol === -1 && h.indexOf('payment recd by') !== -1) nPayByCol = c;
      if (nBrCol === -1 && (h.indexOf('branch') !== -1 || h.indexOf('center name') !== -1)) nBrCol = c;
      if (nDtCol === -1 && (h.indexOf('admission') !== -1 && h.indexOf('date') !== -1 || h.indexOf('doj') !== -1 || h.indexOf('joining') !== -1)) nDtCol = c;
      if (nPkgCol === -1 && h.indexOf('total fees') !== -1) nPkgCol = c;
      if (nAmtCol === -1 && (h.indexOf('fees received') !== -1 || h.indexOf('received today') !== -1 || h.indexOf('amount paid') !== -1)) nAmtCol = c;
      if (nSrcCol === -1 && (h.indexOf('came through') !== -1 || h === 'source')) nSrcCol = c;
      if (nCrsCol === -1 && h.indexOf('name of course') !== -1) nCrsCol = c;
      if (nMainCCol === -1 && h.indexOf('main counselor') !== -1) nMainCCol = c;
      if (nHelpCCol === -1 && h.indexOf('helping counselor') !== -1) nHelpCCol = c;
      if (nTeleCol === -1 && h.indexOf('tele-calling') !== -1) nTeleCol = c;
      if (nAddCol === -1 && h.indexOf('added by') !== -1) nAddCol = c;
      if (nMotCol === -1 && h.indexOf('motivated') !== -1) nMotCol = c;
    }
    if (nPayByCol === -1) nPayByCol = 1;
    if (nSrcCol === -1) nSrcCol = 5;
    if (nDtCol === -1) nDtCol = 6;
    if (nBrCol === -1) nBrCol = 7;
    if (nCrsCol === -1) nCrsCol = 12;
    if (nPkgCol === -1) nPkgCol = 15;
    if (nAmtCol === -1) nAmtCol = 18;
    if (nMainCCol === -1) nMainCCol = 26;
    if (nHelpCCol === -1) nHelpCCol = 27;
    if (nTeleCol === -1) nTeleCol = 28;
    if (nAddCol === -1) nAddCol = 29;
    if (nMotCol === -1) nMotCol = 30;

    for (var i = 1; i < nRows.length; i++) {
      var r = nRows[i] || [];
      var brRaw = smyk257_clean_(r[nBrCol]);
      if (!brRaw && !smyk257_clean_(r[2])) continue;
      var syncChk = ((r.length > 61 ? smyk257_clean_(r[61]) : '') + ' ' + (r.length > 60 ? smyk257_clean_(r[60]) : '') + ' ' + smyk257_clean_(r[4])).toLowerCase();
      if (syncChk.indexOf('duplicate') !== -1 || syncChk.indexOf('cancel') !== -1) continue;

      var tsIso = smyk257_parseIso_(r[0]);
      var dojIso = nDtCol >= 0 ? smyk257_parseIso_(r[nDtCol]) : '';
      var effIso = (tsIso === todayIso || dojIso === todayIso) ? todayIso : (dojIso || tsIso);
      if (!effIso) continue;
      var ymN = effIso.slice(0, 7);
      if (ymN !== curYm && ymN !== lastYm && effIso < weekStartIso) continue;

      var pListN = matchPeriods_(effIso);
      if (!pListN.length) continue;

      var recdN = Math.max(0, smyk257_num_(r[nAmtCol]));
      var pkgN = Math.max(0, smyk257_num_(r[nPkgCol]) || recdN);
      var crsN = smyk257_clean_(r[nCrsCol]);
      var srcN = smyk257_clean_(r[nSrcCol]);
      var mainCN = smyk257_clean_(r[nMainCCol]) || smyk257_clean_(r[nPayByCol]);
      var helpCN = smyk257_clean_(r[nHelpCCol]);
      var teleCN = smyk257_clean_(r[nTeleCol]);
      var addByN = smyk257_clean_(r[nAddCol]);
      var motByN = nMotCol < r.length ? smyk257_clean_(r[nMotCol]) : '';
      var isReExamN = /re[\s\-]*exam/i.test(crsN);
      var skipAdded = isReExamN || (typeof isExcludedAddedByPivotSourceV132_ === 'function' ? isExcludedAddedByPivotSourceV132_(srcN) : false);

      for (var pi = 0; pi < pListN.length; pi++) {
        var pk = pListN[pi];
        addBranchEntry_(pk, brRaw, !isReExamN, recdN, pkgN);
        if (mainCN) addRoleStat_(counselorBuckets, pk, mainCN, brRaw, recdN, pkgN, false, isReExamN);
        if (helpCN && helpCN.toLowerCase() !== mainCN.toLowerCase()) {
          addRoleStat_(counselorBuckets, pk, helpCN, brRaw, 0, 0, true, false);
        }
        if (teleCN && !skipAdded) {
          addRoleStat_(callerBuckets, pk, teleCN, brRaw, recdN, pkgN, false, false);
        }
        if (!skipAdded && addByN) {
          addAddedStat_(pk, addByN, brRaw, recdN, pkgN);
        }
        if (crsN) addCourseStat_(pk, crsN, isReExamN, recdN, pkgN);
        if (!isReExamN && srcN) addSourceStat_(pk, srcN, recdN);
      }

      if (ymN === curYm) {
        var starRaw = normStaff_(motByN || teleCN || addByN);
        if (starRaw) {
          var sk = starRaw.toLowerCase();
          if (!catalystMapCurMonth[sk]) {
            catalystMapCurMonth[sk] = { name: starRaw, cnt: 0, booked: 0, cash: 0, role: motByN ? 'BD Catalyst' : 'Lead Desk', branch: smyk257_shortBr_(brRaw) };
          }
          catalystMapCurMonth[sk].cnt++;
          catalystMapCurMonth[sk].booked += pkgN;
          catalystMapCurMonth[sk].cash += recdN;
        }
      }
    }
  }

  // 2. Ingest DUE tab (actual installment fee collections)
  var dRows = rawData.dueRows || [];
  if (dRows.length >= 2) {
    var dH = dRows[0] || [];
    var dBrCol = -1, dAmtCol = -1, dDtCol = -1, dPayByCol = -1, dCrsCol = -1;
    for (var dc = 0; dc < dH.length; dc++) {
      var dh = smyk257_clean_(dH[dc]).toLowerCase();
      if (!dh) continue;
      if (dDtCol === -1 && (dh.indexOf('for date') !== -1 || dh.indexOf('payment date') !== -1 || dh === 'date')) dDtCol = dc;
      if (dPayByCol === -1 && dh.indexOf('payment recd by') !== -1) dPayByCol = dc;
      if (dBrCol === -1 && (dh.indexOf('branch') !== -1 || dh.indexOf('center name') !== -1)) dBrCol = dc;
      if (dCrsCol === -1 && dh.indexOf('course') !== -1) dCrsCol = dc;
      if (dAmtCol === -1 && (dh.indexOf('fees received') !== -1 || dh.indexOf('received today') !== -1 || dh.indexOf('amount paid') !== -1)) dAmtCol = dc;
    }
    if (dDtCol === -1) dDtCol = 1;
    if (dPayByCol === -1) dPayByCol = 2;
    if (dBrCol === -1) dBrCol = 4;
    if (dCrsCol === -1) dCrsCol = 7;
    if (dAmtCol === -1) dAmtCol = 13;

    for (var j = 1; j < dRows.length; j++) {
      var dr = dRows[j] || [];
      var brD = smyk257_clean_(dr[dBrCol]);
      if (!brD && !smyk257_clean_(dr[3])) continue;
      var dupChk = ((dr.length > 30 ? smyk257_clean_(dr[30]) : '') + ' ' + (dr.length > 29 ? smyk257_clean_(dr[29]) : '')).toLowerCase();
      if (dupChk.indexOf('duplicate') !== -1 || dupChk.indexOf('cancel') !== -1) continue;

      var amtD = Math.max(0, smyk257_num_(dr[dAmtCol]));
      if (amtD <= 0) continue;

      var tsDIso = smyk257_parseIso_(dr[0]);
      var forDIso = dDtCol >= 0 ? smyk257_parseIso_(dr[dDtCol]) : '';
      var effDIso = (tsDIso === todayIso || forDIso === todayIso) ? todayIso : (forDIso || tsDIso);
      if (!effDIso) continue;
      var ymD = effDIso.slice(0, 7);
      if (ymD !== curYm && ymD !== lastYm && effDIso < weekStartIso) continue;

      var pListD = matchPeriods_(effDIso);
      if (!pListD.length) continue;

      var payByD = smyk257_clean_(dr[dPayByCol]);
      var crsD = smyk257_clean_(dr[dCrsCol]);

      for (var pdi = 0; pdi < pListD.length; pdi++) {
        var pkD = pListD[pdi];
        addBranchEntry_(pkD, brD, false, amtD, 0);
        if (payByD) addRoleStat_(counselorBuckets, pkD, payByD, brD, amtD, 0, false, true);
        if (crsD) addCourseStat_(pkD, crsD, true, amtD, 0);
      }
    }
  }

  // 3. Ingest HISAB unsettled balances per branch
  var hisabByCanon = {};
  var hRows = rawData.hisabRows || [];
  for (var hi = 1; hi < hRows.length; hi++) {
    var hr = hRows[hi] || [];
    var hb = smyk257_clean_(hr[0]);
    if (!hb) continue;
    var hBal = Math.max(0, Math.round(smyk257_num_(hr[5])));
    hisabByCanon[smyk257_normBrKey_(hb)] = hBal;
  }

  // 4. Rank functions (strictly by NEW + DUE money, with count tie-break)
  function rankBranches_(bObj) {
    var arr = Object.keys(bObj).map(function(k) { return bObj[k]; });
    arr.sort(function(a, b) {
      if (b._amt !== a._amt) return b._amt - a._amt;
      var opsB = (b.admCount || 0) + (b.dueCount || 0);
      var opsA = (a.admCount || 0) + (a.dueCount || 0);
      if (opsB !== opsA) return opsB - opsA;
      return b._pkgAmt - a._pkgAmt;
    });
    var maxAmt = arr.length ? Math.max(1, arr[0]._amt || 0) : 1;
    var maxOps = 1;
    for (var m = 0; m < arr.length; m++) {
      var op = (arr[m].admCount || 0) + (arr[m].dueCount || 0);
      if (op > maxOps) maxOps = op;
    }
    return arr.map(function(it, idx) {
      var ops = (it.admCount || 0) + (it.dueCount || 0);
      var scorePct = it._amt > 0
        ? Math.max(5, Math.min(100, Math.round((it._amt / maxAmt) * 100)))
        : Math.max(5, Math.min(100, Math.round((ops / maxOps) * 100)));
      var newSharePct = it._amt > 0 ? Math.round((it._newAmt / it._amt) * 100) : 0;
      return {
        rank: idx + 1,
        branch: it.branch,
        isBrandOwned: Boolean(it.isBrandOwned),
        isArpitaOwned: Boolean(it.isArpitaOwned),
        isMamtaOwned: Boolean(it.isMamtaOwned),
        admCount: it.admCount || 0,
        dueCount: it.dueCount || 0,
        recdPct: newSharePct,
        totalOps: ops,
        scorePct: scorePct,
        _amt: Math.round(it._amt || 0),
        _newAmt: Math.round(it._newAmt || 0),
        _dueAmt: Math.round(it._dueAmt || 0),
        _pkgAmt: Math.round(it._pkgAmt || 0)
      };
    });
  }

  function rankRoleDual_(rObj) {
    var arr = Object.keys(rObj).map(function(k) {
      var it = rObj[k];
      if ((it.count || 0) <= 0 && (it.assistCount || 0) <= 0) return null;
      var brKeys = Object.keys(it.branchMap || {});
      var topBranches = brKeys.sort(function(x, y) { return it.branchMap[y] - it.branchMap[x]; }).slice(0, 2).join(', ');
      return {
        name: it.name,
        branchCount: brKeys.length,
        branches: topBranches || '',
        count: it.count || 0,
        admCount: it.admCount || 0,
        dueCount: it.dueCount || 0,
        assistCount: it.assistCount || 0,
        effScore: (it.count || 0) + (it.assistCount || 0) * 0.5,
        _amt: Math.round(it._amt || 0),
        _newAmt: Math.round(it._newAmt || 0),
        _dueAmt: Math.round(it._dueAmt || 0)
      };
    }).filter(Boolean);

    var byMoneySrc = arr.slice().sort(function(a, b) {
      return (b._amt - a._amt) || (b.effScore - a.effScore);
    });
    var maxM = byMoneySrc.length ? Math.max(1, byMoneySrc[0]._amt || 1) : 1;
    var byMoney = byMoneySrc.slice(0, 20).map(function(it, idx) {
      return {
        rank: idx + 1,
        name: it.name,
        branches: it.branches,
        count: it.count,
        admCount: it.admCount,
        dueCount: it.dueCount,
        assistCount: it.assistCount,
        pct: Math.max(8, Math.round((it._amt / maxM) * 100)),
        _amt: it._amt
      };
    });

    var byCountSrc = arr.slice().sort(function(a, b) {
      return (b.effScore - a.effScore) || (b._amt - a._amt);
    });
    var maxC = byCountSrc.length ? Math.max(1, byCountSrc[0].effScore || 1) : 1;
    var byCount = byCountSrc.slice(0, 20).map(function(it, idx) {
      return {
        rank: idx + 1,
        name: it.name,
        branches: it.branches,
        count: it.count,
        admCount: it.admCount,
        dueCount: it.dueCount,
        assistCount: it.assistCount,
        pct: Math.max(8, Math.round((it.effScore / maxC) * 100)),
        _amt: it._amt
      };
    });
    return { byCount: byCount, byMoney: byMoney };
  }

  function rankAddedDual_(aObj) {
    var arr = Object.keys(aObj).map(function(k) {
      var it = aObj[k];
      var brKeys = Object.keys(it.branchMap || {});
      var brCount = brKeys.length;
      var topB = brKeys.sort(function(x, y) { return it.branchMap[y] - it.branchMap[x]; }).slice(0, 2).join(', ');
      var brDisp = brCount > 0 ? (brCount + (brCount === 1 ? ' Br' : ' Brs') + (topB ? (' • ' + topB) : '')) : '';
      return { name: it.name, branchCount: brCount, branches: brDisp, count: it.count, _amt: Math.round(it._amt || 0) };
    });
    var byMoneySrc = arr.slice().sort(function(a, b) { return (b._amt - a._amt) || (b.count - a.count); });
    var maxM = byMoneySrc.length ? Math.max(1, byMoneySrc[0]._amt || 1) : 1;
    var byMoney = byMoneySrc.slice(0, 35).map(function(it, idx) {
      return { rank: idx + 1, name: it.name, branchCount: it.branchCount, branches: it.branches, count: it.count, pct: Math.max(6, Math.round((it._amt / maxM) * 100)), _amt: it._amt };
    });
    var byCountSrc = arr.slice().sort(function(a, b) { return (b.count - a.count) || (b._amt - a._amt); });
    var maxC = byCountSrc.length ? Math.max(1, byCountSrc[0].count || 1) : 1;
    var byCount = byCountSrc.slice(0, 35).map(function(it, idx) {
      return { rank: idx + 1, name: it.name, branchCount: it.branchCount, branches: it.branches, count: it.count, pct: Math.max(6, Math.round((it.count / maxC) * 100)), _amt: it._amt };
    });
    return { byCount: byCount, byMoney: byMoney };
  }

  function rankCoursesDual_(cObj) {
    var arr = Object.keys(cObj).map(function(k) { return cObj[k]; });
    var totalOps = 0;
    for (var i = 0; i < arr.length; i++) totalOps += (arr[i].admCount || 0) + (arr[i].dueCount || 0);
    totalOps = Math.max(1, totalOps);

    var byCountSrc = arr.slice().sort(function(a, b) {
      return ((b.admCount + b.dueCount) - (a.admCount + a.dueCount)) || (b._amt - a._amt);
    });
    var maxC = byCountSrc.length ? Math.max(1, (byCountSrc[0].admCount + byCountSrc[0].dueCount) || 1) : 1;
    var byCount = byCountSrc.slice(0, 25).map(function(it, idx) {
      var cnt = (it.admCount || 0) + (it.dueCount || 0);
      return { rank: idx + 1, course: it.course, admCount: it.admCount || 0, dueCount: it.dueCount || 0, totalOps: cnt, sharePct: Math.round((cnt / totalOps) * 100), pct: Math.max(6, Math.round((cnt / maxC) * 100)), _amt: Math.round(it._amt || 0) };
    });

    var byMoneySrc = arr.slice().sort(function(a, b) {
      return (b._amt - a._amt) || ((b.admCount + b.dueCount) - (a.admCount + a.dueCount));
    });
    var maxM = byMoneySrc.length ? Math.max(1, byMoneySrc[0]._amt || 1) : 1;
    var byMoney = byMoneySrc.slice(0, 25).map(function(it, idx) {
      return { rank: idx + 1, course: it.course, admCount: it.admCount || 0, dueCount: it.dueCount || 0, totalOps: (it.admCount || 0) + (it.dueCount || 0), pct: Math.max(6, Math.round((it._amt / maxM) * 100)), _amt: Math.round(it._amt || 0) };
    });
    return { byCount: byCount, byMoney: byMoney };
  }

  function rankSourcesDual_(sObj) {
    var arr = Object.keys(sObj).map(function(k) { return sObj[k]; });
    var tot = 0;
    for (var i = 0; i < arr.length; i++) tot += arr[i].count || 0;
    tot = Math.max(1, tot);
    var byCountSrc = arr.slice().sort(function(a, b) { return (b.count - a.count) || (b._amt - a._amt); });
    var maxC = byCountSrc.length ? Math.max(1, byCountSrc[0].count || 1) : 1;
    var byCount = byCountSrc.slice(0, 20).map(function(it, idx) {
      return { rank: idx + 1, source: it.source, count: it.count, sharePct: Math.max(1, Math.round((it.count / tot) * 100)), pct: Math.max(6, Math.round((it.count / maxC) * 100)), _amt: Math.round(it._amt || 0) };
    });
    var byMoneySrc = arr.slice().sort(function(a, b) { return (b._amt - a._amt) || (b.count - a.count); });
    var maxM = byMoneySrc.length ? Math.max(1, byMoneySrc[0]._amt || 1) : 1;
    var byMoney = byMoneySrc.slice(0, 20).map(function(it, idx) {
      return { rank: idx + 1, source: it.source, count: it.count, sharePct: Math.max(1, Math.round((it.count / tot) * 100)), pct: Math.max(6, Math.round((it._amt / maxM) * 100)), _amt: Math.round(it._amt || 0) };
    });
    return { byCount: byCount, byMoney: byMoney };
  }

  var periodsOut = { labels: win.labels };
  var counselorsOut = {};
  var callersOut = {};
  var addedOut = {};
  var coursesOut = {};
  var sourcesOut = {};
  for (var p = 0; p < PKEYS.length; p++) {
    var pkName = PKEYS[p];
    periodsOut[pkName] = rankBranches_(brBuckets[pkName]);
    counselorsOut[pkName] = rankRoleDual_(counselorBuckets[pkName]);
    callersOut[pkName] = rankRoleDual_(callerBuckets[pkName]);
    addedOut[pkName] = rankAddedDual_(addedBuckets[pkName]);
    coursesOut[pkName] = rankCoursesDual_(crsBuckets[pkName]);
    sourcesOut[pkName] = rankSourcesDual_(srcBuckets[pkName]);
  }

  // 5. Build Pro-Rata Benchmark & 10% Profit Incentive Master Table across all 27 Brand-Owned Hubs
  var dayParts = String(todayIso || '').split('-');
  var calDay = Math.max(1, parseInt(dayParts[2], 10) || 1);
  var daysInCurMonth = smyk257_daysInYm_(curYm);
  var istHour = (typeof getIstHour_ === 'function') ? getIstHour_() : 12;
  var hasTodayReceipts = (periodsOut.today && periodsOut.today.length > 0);
  var completedOrActiveDays = (calDay > 1 && !hasTodayReceipts && istHour < 14) ? (calDay - 1) : calDay;

  var curBrMap = brBuckets.currentMonth || {};
  var lastBrMap = brBuckets.lastMonth || {};

  function buildHubBenchmarkRows_(periodMap, daysNum, daysDen, modeTag) {
    var items = [];
    var totalPool = 0;
    var earnedCount = 0;
    var hisabClearCount = 0;
    var totalMtdCash27 = 0;
    var totalProRataBench27 = 0;
    var totalFullBench27 = 0;

    var bNames = Object.keys(benchMap);
    for (var bi = 0; bi < bNames.length; bi++) {
      var fullBr = bNames[bi];
      var ck = smyk257_normBrKey_(fullBr);
      if (SMYK_V257_CFG.CLOSED_RINGFENCED[ck]) continue;

      var fullBench = Math.round(benchMap[fullBr] || 0);
      var prBench = (modeTag === 'FULL_PACE' || modeTag === 'LAST_FINAL')
        ? fullBench
        : Math.round((fullBench * daysNum) / Math.max(1, daysDen));

      var st = periodMap[ck] || { admCount: 0, dueCount: 0, _newAmt: 0, _dueAmt: 0, _amt: 0 };
      var rawCash = Math.round(st._amt || 0);
      var evalCash = (modeTag === 'FULL_PACE')
        ? Math.round((rawCash / Math.max(1, daysNum)) * Math.max(1, daysDen))
        : rawCash;

      var surp = evalCash - prBench;
      var needed = Math.max(0, prBench - evalCash);
      var inc10 = surp > 0 ? Math.round(surp * 0.10) : 0;
      var c40 = inc10 > 0 ? Math.round(surp * 0.04) : 0;
      var f35 = inc10 > 0 ? Math.round(surp * 0.035) : 0;
      var t15 = inc10 > 0 ? Math.round(surp * 0.015) : 0;
      var o10 = Math.max(0, inc10 - c40 - f35 - t15);

      var hisabRs = hisabByCanon.hasOwnProperty(ck) ? hisabByCanon[ck] : 0;
      var hisabOk = (hisabRs <= 0);
      if (hisabOk) hisabClearCount++;

      var pctOfTarget = Math.min(999, Math.round((evalCash / Math.max(1, prBench)) * 100));
      var pctOfMonthly = Math.min(999, Math.round((rawCash / Math.max(1, fullBench)) * 100));

      totalPool += inc10;
      if (inc10 > 0) earnedCount++;
      totalMtdCash27 += rawCash;
      totalProRataBench27 += prBench;
      totalFullBench27 += fullBench;

      items.push({
        branch: fullBr,
        isFoco: Boolean(SMYK_V257_CFG.FOCO_HUBS[ck]),
        benchmark: fullBench,
        proRataBenchmark: prBench,
        incentive: inc10,
        counselorShare40: c40,
        facultyShare35: f35,
        teleDueShare15: t15,
        opsShare10: o10,
        progressPct: pctOfTarget,
        monthlyProgressPct: pctOfMonthly,
        neededToBeatTargetRs: needed,
        admCount: st.admCount || 0,
        dueCount: st.dueCount || 0,
        hisabCleared: hisabOk,
        _mtdCashRs: rawCash,
        _evalCashRs: evalCash,
        _newCashRs: Math.round(st._newAmt || 0),
        _dueCashRs: Math.round(st._dueAmt || 0),
        _surplusRs: surp,
        _hisabRs: hisabRs
      });
    }

    items.sort(function(a, b) {
      if (b.incentive !== a.incentive) return b.incentive - a.incentive;
      if (b.progressPct !== a.progressPct) return b.progressPct - a.progressPct;
      return b._mtdCashRs - a._mtdCashRs;
    });

    return {
      totalIncentive: Math.round(totalPool),
      earnedBranches: earnedCount,
      hisabClearBranches: hisabClearCount,
      totalHubs: items.length,
      proRataDays: daysNum,
      daysInMonth: daysDen,
      _totalMtdCash27: totalMtdCash27,
      _totalProRataBench27: totalProRataBench27,
      _totalFullBench27: totalFullBench27,
      items: items
    };
  }

  var proRataCompleted = buildHubBenchmarkRows_(curBrMap, completedOrActiveDays, daysInCurMonth, 'PRORATA_ACTIVE');
  proRataCompleted.title = 'Live Pro-Rata Benchmark & 10% Profit Pool (Day ' + completedOrActiveDays + '/' + daysInCurMonth + ' — ' + Math.round((completedOrActiveDays / daysInCurMonth) * 1000) / 10 + '% of Month)';

  var proRataToday = buildHubBenchmarkRows_(curBrMap, calDay, daysInCurMonth, 'PRORATA_TODAY');
  proRataToday.title = 'Pro-Rata Including Today (Day ' + calDay + '/' + daysInCurMonth + ' — ' + Math.round((calDay / daysInCurMonth) * 1000) / 10 + '% of Month)';

  var fullPace = buildHubBenchmarkRows_(curBrMap, completedOrActiveDays, daysInCurMonth, 'FULL_PACE');
  fullPace.title = 'Full-Month Run-Rate Projection (' + daysInCurMonth + '-Day Pace at Current Daily Average)';

  var daysInLastMonth = smyk257_daysInYm_(lastYm);
  var lastFinal = buildHubBenchmarkRows_(lastBrMap, daysInLastMonth, daysInLastMonth, 'LAST_FINAL');
  lastFinal.title = 'Last Month Final 10% Profit Incentive (' + (win.labels && win.labels.lastMonth ? win.labels.lastMonth : lastYm) + ')';

  return {
    masterSource: rawData.source || '2026 Fees Received Form (NEW + DUE)',
    metricMode: 'NEW_PLUS_DUE_UNIFIED_V257',
    generatedAtMs: Date.now(),
    todayIso: todayIso,
    curYm: curYm,
    lastYm: lastYm,
    calDay: calDay,
    effectiveProRataDays: completedOrActiveDays,
    daysInCurMonth: daysInCurMonth,
    labels: win.labels,
    today: periodsOut.today,
    thisWeek: periodsOut.thisWeek,
    currentMonth: periodsOut.currentMonth,
    lastMonth: periodsOut.lastMonth,
    counselorRankings: counselorsOut,
    callerRankings: callersOut,
    addedByRankings: addedOut,
    courseRankings: coursesOut,
    sourceRankings: sourcesOut,
    catalystsCurMonth: Object.keys(catalystMapCurMonth).map(function(k) { return catalystMapCurMonth[k]; }),
    hisabByCanon: hisabByCanon,
    proRataIncentivesMaster: {
      currentMonth: proRataCompleted,
      proRataToday: proRataToday,
      fullMonthPace: fullPace,
      lastMonth: lastFinal
    }
  };
}

function smyk257_getUnifiedNewDueBundleCached_(optForce) {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var now = Date.now();
  if (!optForce && __SMYK_V257_DATA_RAM__.bundle && __SMYK_V257_DATA_RAM__.exp > now) {
    return __SMYK_V257_DATA_RAM__.bundle;
  }

  if (!optForce) {
    try {
      if (typeof g.smyk240GetMaxGzipCache_ === 'function') {
        var gz = g.smyk240GetMaxGzipCache_(SMYK_V257_CFG.DATA_CACHE_KEY);
        if (gz) {
          var parsed = JSON.parse(gz);
          if (parsed && parsed.metricMode === 'NEW_PLUS_DUE_UNIFIED_V257') {
            __SMYK_V257_DATA_RAM__ = { bundle: parsed, exp: now + 120000 };
            return parsed;
          }
        }
      } else if (typeof getGzipChunkedCacheV130_ === 'function') {
        var hit130 = getGzipChunkedCacheV130_(SMYK_V257_CFG.DATA_CACHE_KEY);
        if (hit130 && hit130.text) {
          var p130 = JSON.parse(hit130.text);
          if (p130 && p130.metricMode === 'NEW_PLUS_DUE_UNIFIED_V257') {
            __SMYK_V257_DATA_RAM__ = { bundle: p130, exp: now + 120000 };
            return p130;
          }
        }
      }
    } catch (_eHit) {}
  }

  var built = smyk257_buildUnifiedNewDueBundleUncached_();
  __SMYK_V257_DATA_RAM__ = { bundle: built, exp: Date.now() + 120000 };

  try {
    var jsStr = JSON.stringify(built);
    if (typeof g.smyk240PutMaxGzipCache_ === 'function') {
      g.smyk240PutMaxGzipCache_(SMYK_V257_CFG.DATA_CACHE_KEY, jsStr, SMYK_V257_CFG.DATA_TTL_SEC);
    } else if (typeof putGzipChunkedCacheV130_ === 'function') {
      putGzipChunkedCacheV130_(SMYK_V257_CFG.DATA_CACHE_KEY, jsStr, SMYK_V257_CFG.DATA_TTL_SEC);
    }
  } catch (_eSave) {}

  return built;
}

function smyk257_scopeIncentiveBlockForViewer_(rawBlock, user, canMoney, matcher) {
  if (!rawBlock || !Array.isArray(rawBlock.items)) return null;
  var canAllBr = Boolean(user && user.canViewAllBranches);
  var filtered = rawBlock.items.filter(function(it) {
    if (canAllBr) return true;
    if (matcher && typeof cellMatchesAllowedBranch_ === 'function') {
      return cellMatchesAllowedBranch_(it.branch, matcher);
    }
    return true;
  });
  if (!filtered.length && !canAllBr) return null;

  var scopedItems = filtered.map(function(it) {
    var isMine = Boolean(user && !canAllBr && matcher && typeof cellMatchesAllowedBranch_ === 'function' && cellMatchesAllowedBranch_(it.branch, matcher));
    var out = {
      branch: it.branch,
      isMyBranch: isMine,
      isFoco: Boolean(it.isFoco),
      benchmark: it.benchmark,
      proRataBenchmark: it.proRataBenchmark,
      incentive: it.incentive,
      counselorShare40: it.counselorShare40,
      facultyShare35: it.facultyShare35,
      teleDueShare15: it.teleDueShare15,
      opsShare10: it.opsShare10,
      progressPct: it.progressPct,
      monthlyProgressPct: it.monthlyProgressPct,
      neededToBeatTargetRs: it.neededToBeatTargetRs,
      admCount: it.admCount,
      dueCount: it.dueCount,
      hisabCleared: Boolean(it.hisabCleared)
    };
    // Strict 2-Layer Privacy: Only Founder / Admin receives exact cash, surplus & unsettled rupee amounts
    if (canMoney) {
      out.mtdCashRs = it._mtdCashRs;
      out.evalCashRs = it._evalCashRs;
      out.newCashRs = it._newCashRs;
      out.dueCashRs = it._dueCashRs;
      out.surplusRs = it._surplusRs;
      out.hisabUnsettledRs = it._hisabRs;
    }
    return out;
  });

  var outBlock = {
    title: rawBlock.title,
    totalIncentive: canAllBr
      ? rawBlock.totalIncentive
      : scopedItems.reduce(function(acc, x) { return acc + (x.incentive || 0); }, 0),
    earnedBranches: rawBlock.earnedBranches,
    totalNetworkHubs: rawBlock.totalHubs,
    hisabClearBranches: rawBlock.hisabClearBranches,
    proRataDays: rawBlock.proRataDays,
    daysInMonth: rawBlock.daysInMonth,
    items: scopedItems
  };
  if (canMoney && canAllBr) {
    outBlock.totalMtdCash27 = rawBlock._totalMtdCash27;
    outBlock.totalProRataBench27 = rawBlock._totalProRataBench27;
    outBlock.totalFullBench27 = rawBlock._totalFullBench27;
  }
  return outBlock;
}

function smyk257_getScopedProRataIncentives_(user, bMap, optForce) {
  if (typeof userHasBrandOwnedIncentiveAccess_ === 'function' && !userHasBrandOwnedIncentiveAccess_(user, bMap)) {
    return null;
  }
  var bundle = smyk257_getUnifiedNewDueBundleCached_(Boolean(optForce));
  if (!bundle || !bundle.proRataIncentivesMaster) return null;

  var canMoney = Boolean(
    user && (
      (typeof isFounderEmail_ === 'function' && isFounderEmail_(user.email)) ||
      (typeof isAdminRoleV129_ === 'function' && isAdminRoleV129_(user))
    )
  );
  var matcher = (user && !user.canViewAllBranches && typeof buildBranchMatchTokens_ === 'function')
    ? buildBranchMatchTokens_(user.allowedBranches)
    : null;

  var m = bundle.proRataIncentivesMaster;
  return {
    mode: 'PRORATA_10PCT_PROFIT_V257',
    canSeeExactMoney: canMoney,
    effectiveProRataDays: bundle.effectiveProRataDays,
    calDay: bundle.calDay,
    daysInCurMonth: bundle.daysInCurMonth,
    roleSplit: { counselorPct: 4.0, facultyPct: 3.5, teleDuePct: 1.5, opsPct: 1.0, totalProfitSharePct: 10.0 },
    currentMonth: smyk257_scopeIncentiveBlockForViewer_(m.currentMonth, user, canMoney, matcher),
    proRataToday: smyk257_scopeIncentiveBlockForViewer_(m.proRataToday, user, canMoney, matcher),
    fullMonthPace: smyk257_scopeIncentiveBlockForViewer_(m.fullMonthPace, user, canMoney, matcher),
    lastMonth: smyk257_scopeIncentiveBlockForViewer_(m.lastMonth, user, canMoney, matcher)
  };
}

function smyk257_buildClientPatchHtml_() {
  return [
    '<script id="smykUnifiedNewDueProRataV257Js">',
    '(function(){',
    '  if (window.__SMYK_V257_UNIFIED_PERF_READY__) return;',
    '  window.__SMYK_V257_UNIFIED_PERF_READY__ = true;',
    '',
    '  function fmtInr257_(n) {',
    '    var v = Math.round(Number(n) || 0);',
    '    var sign = v < 0 ? "-" : "";',
    '    return sign + "\\u20B9" + Math.abs(v).toLocaleString("en-IN");',
    '  }',
    '',
    '  window.setPerfIncSubModeV257 = function(modeKey) {',
    '    if (typeof state === "object" && state) {',
    '      state.perfIncTab = modeKey;',
    '      if (typeof rerenderActivePerfViewV71 === "function") rerenderActivePerfViewV71();',
    '      else if (typeof window.renderPerformanceDash === "function") window.renderPerformanceDash(state.lastPerfData);',
    '    }',
    '  };',
    '',
    '  function buildProRataIncentiveCardHtml257_(perf) {',
    '    var inc = perf && perf.incentives;',
    '    if (!inc || inc.mode !== "PRORATA_10PCT_PROFIT_V257") return "";',
    '    var selKey = (typeof state === "object" && state && state.perfIncTab) ? state.perfIncTab : "currentMonth";',
    '    if (!inc[selKey] || !Array.isArray(inc[selKey].items)) selKey = "currentMonth";',
    '    var block = inc[selKey];',
    '    if (!block || !Array.isArray(block.items) || !block.items.length) return "";',
    '    var showMoney = Boolean(perf.canSeeExactMoney || inc.canSeeExactMoney);',
    '    var items = block.items;',
    '    var maxPool = 1;',
    '    for (var i = 0; i < items.length; i++) {',
    '      if ((items[i].incentive || 0) > maxPool) maxPool = items[i].incentive;',
    '    }',
    '',
    '    function tabBtn_(k, lbl) {',
    '      if (!inc[k] || !inc[k].items || !inc[k].items.length) return "";',
    '      var act = (selKey === k);',
    '      return "<button type=\\"button\\" class=\\"gen-stab" + (act ? " active" : "") + "\\" onclick=\\"setPerfIncSubModeV257(\'" + k + "\')\\">" + lbl + "</button>";',
    '    }',
    '',
    '    var dDone = inc.effectiveProRataDays || block.proRataDays || 1;',
    '    var dCal = inc.calDay || dDone;',
    '    var dTot = inc.daysInCurMonth || block.daysInMonth || 31;',
    '    var tabsBar = "<div style=\\"display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;\\">" +',
    '      tabBtn_("currentMonth", "\\u26A1 Pro-Rata MTD (Day " + dDone + "/" + dTot + " • " + inc.currentMonth.earnedBranches + " in Bonus)") +',
    '      (dCal !== dDone ? tabBtn_("proRataToday", "\\uD83D\\uDCC5 Incl. Today (Day " + dCal + "/" + dTot + ")") : "") +',
    '      tabBtn_("fullMonthPace", "\\uD83D\\uDE80 Full-Month Pace (" + dTot + "d Run-Rate)") +',
    '      tabBtn_("lastMonth", "\\u23EE Last Month Final (" + inc.lastMonth.earnedBranches + " Earned)") +',
    '      "</div>";',
    '',
    '    var splitStrip = "<div style=\\"display:flex;flex-wrap:wrap;gap:6px;align-items:center;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:9px;padding:7px 10px;margin-bottom:10px;font-size:11px;color:#14532d;font-weight:700;\\">" +',
    '      "<span>\\uD83C\\uDFAF 10% Profit Pool Above Pro-Rata Benchmark:</span>" +',
    '      "<span style=\\"background:#dcfce7;padding:2px 7px;border-radius:999px;\\">Counselor 4.0% (40%)</span>" +',
    '      "<span style=\\"background:#dbeafe;color:#1e3a8a;padding:2px 7px;border-radius:999px;\\">Faculty 3.5% (35%)</span>" +',
    '      "<span style=\\"background:#fef3c7;color:#92400e;padding:2px 7px;border-radius:999px;\\">Tele &amp; Due 1.5% (15%)</span>" +',
    '      "<span style=\\"background:#f1f5f9;color:#334155;padding:2px 7px;border-radius:999px;\\">Cluster Ops 1.0% (10%)</span>" +',
    '      "<span style=\\"margin-left:auto;color:#047857;\\">\\uD83D\\uDD13 Payout Gate: HISAB = \\u20B90 (" + (block.hisabClearBranches || 0) + "/" + (block.totalNetworkHubs || items.length) + " Cleared)</span>" +',
    '      "</div>";',
    '',
    '    var netKpiLine = showMoney && block.totalMtdCash27 !== undefined',
    '      ? (" &bull; 27-Hub NEW+DUE: " + fmtInr257_(block.totalMtdCash27) + " vs Target " + fmtInr257_(block.totalProRataBench27))',
    '      : "";',
    '',
    '    var cards = items.map(function(x) {',
    '      var shortB = String(x.branch || "").replace(/^[A-Z]{2}\\s*-\\s*/, "");',
    '      var earned = (x.incentive || 0) > 0;',
    '      var barPct = Math.max(4, Math.min(100, Number(x.progressPct) || 0));',
    '      var hisabBadge = x.hisabCleared',
    '        ? "<span style=\\"font-size:10px;font-weight:800;background:#dcfce7;color:#166534;padding:1px 6px;border-radius:999px;\\">HISAB \\u20B90 Ready</span>"',
    '        : "<span style=\\"font-size:10px;font-weight:800;background:#fef3c7;color:#92400e;padding:1px 6px;border-radius:999px;\\">Pending HISAB \\u20B90" + (showMoney && x.hisabUnsettledRs ? (" (" + fmtInr257_(x.hisabUnsettledRs) + ")") : "") + "</span>";',
    '',
    '      var midLine = showMoney && x.mtdCashRs !== undefined',
    '        ? ("<div style=\\"font-size:11px;color:#0f172a;font-weight:700;margin:4px 0 2px;\\">NEW+DUE: <strong>" + fmtInr257_(x.mtdCashRs) + "</strong> <span style=\\"color:#64748b;font-weight:600;\\">(" + x.admCount + " Adm + " + x.dueCount + " Due)</span></div>")',
    '        : ("<div style=\\"font-size:11px;color:#0f172a;font-weight:700;margin:4px 0 2px;\\">Target Progress: <strong>" + (x.progressPct || 0) + "%</strong> <span style=\\"color:#64748b;font-weight:600;\\">(" + x.admCount + " Adm + " + x.dueCount + " Due)</span></div>");',
    '',
    '      var benchLine = (selKey === "fullMonthPace" || selKey === "lastMonth")',
    '        ? ("Full-Month Capped Target: " + fmtInr257_(x.benchmark))',
    '        : ("Pro-Rata Target: <strong>" + fmtInr257_(x.proRataBenchmark) + "</strong> <span style=\\"color:#94a3b8;\\">(Month: " + fmtInr257_(x.benchmark) + ")</span>");',
    '',
    '      var roleOrNeedLine = earned',
    '        ? ("<div style=\\"font-size:10px;color:#15803d;font-weight:700;margin-top:5px;\\">Cnsl " + fmtInr257_(x.counselorShare40) + " • Fac " + fmtInr257_(x.facultyShare35) + " • Tele/Due " + fmtInr257_(x.teleDueShare15) + " • Ops " + fmtInr257_(x.opsShare10) + "</div>")',
    '        : ("<div style=\\"font-size:10.5px;color:#b45309;font-weight:700;margin-top:5px;\\">Need " + fmtInr257_(x.neededToBeatTargetRs) + " more to unlock 10% bonus zone</div>");',
    '',
    '      return "<div style=\\"background:" + (earned ? "#f0fdf4" : "#f8fafc") + ";border:1.5px solid " + (earned ? "#86efac" : "#e2e8f0") + ";border-radius:10px;padding:10px 12px;\\">" +',
    '        "<div style=\\"display:flex;justify-content:space-between;align-items:center;gap:6px;\\">" +',
    '          "<div style=\\"font-weight:800;font-size:12.5px;color:var(--brand-navy,#0b1f44);\\">" + esc(shortB) + (x.isFoco ? " <span style=\\"font-size:9.5px;color:#6366f1;\\">(FOCO)</span>" : "") + "</div>" +',
    '          "<span style=\\"font-weight:900;font-size:13px;color:" + (earned ? "#15803d" : "#64748b") + ";\\">" + fmtInr257_(x.incentive) + "</span>" +',
    '        "</div>" +',
    '        midLine +',
    '        "<div style=\\"font-size:10.5px;color:#475569;margin-bottom:5px;\\">" + benchLine + "</div>" +',
    '        "<div class=\\"bar-track\\" style=\\"height:8px;\\"><div class=\\"bar-fill " + (earned ? "green" : "orange") + "\\" style=\\"width:" + barPct + "%;\\"></div></div>" +',
    '        "<div style=\\"display:flex;justify-content:space-between;align-items:center;margin-top:5px;gap:4px;\\">" +',
    '          "<span style=\\"font-size:10px;font-weight:800;color:#334155;\\">" + (x.progressPct || 0) + "% of Target</span>" +',
    '          hisabBadge +',
    '        "</div>" +',
    '        roleOrNeedLine +',
    '      "</div>";',
    '    }).join("");',
    '',
    '    return "<div id=\\"smykProRataIncCard257\\" class=\\"perf-card\\" style=\\"margin-bottom:14px;border-top:4px solid #15803d;\\">" +',
    '      "<div style=\\"display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;margin-bottom:8px;\\">" +',
    '        "<div><h3 style=\\"margin:0;border:none;padding:0;\\">\\uD83D\\uDCB0 Brand-Owned Pro-Rata Benchmark &amp; 10% Profit Incentive</h3>" +',
    '        "<div style=\\"font-size:11.5px;color:#15803d;font-weight:700;margin-top:2px;\\">" + esc(block.title || "") + " &bull; 10% Bonus Pool: " + fmtInr257_(block.totalIncentive) + " (" + (block.earnedBranches || 0) + "/" + (block.totalNetworkHubs || items.length) + " Hubs Above Target)" + netKpiLine + "</div></div>" +',
    '        "<span class=\\"badge badge-ok\\">Live NEW + DUE Pro-Rata</span>" +',
    '      "</div>" +',
    '      tabsBar + splitStrip +',
    '      "<div style=\\"display:grid;grid-template-columns:repeat(auto-fill,minmax(248px,1fr));gap:10px;max-height:430px;overflow-y:auto;\\">" + cards + "</div>" +',
    '    "</div>";',
    '  }',
    '',
    '  function installRenderPerfHook257_() {',
    '    if (typeof window.renderPerformanceDash !== "function" || window.renderPerformanceDash.__smyk257Hooked) return;',
    '    var origRender = window.renderPerformanceDash;',
    '    var wrapped = function(perf) {',
    '      if (perf && perf.periods && typeof state === "object" && state && state.perfBranchSortV131 === "COUNT") {',
    '        var pk = state.perfPeriod || "thisWeek";',
    '        if (Array.isArray(perf.periods[pk])) {',
    '          perf.periods[pk] = perf.periods[pk].slice().sort(function(a, b) {',
    '            var ob = (b.admCount || 0) + (b.dueCount || 0);',
    '            var oa = (a.admCount || 0) + (a.dueCount || 0);',
    '            return (ob - oa) || ((b.amtRs || 0) - (a.amtRs || 0)) || (a.rank - b.rank);',
    '          });',
    '        }',
    '      }',
    '      origRender.apply(this, arguments);',
    '      var wrap = document.getElementById("genericRichWrap");',
    '      if (!wrap || !perf) return;',
    '      var h = wrap.innerHTML;',
    '      h = h.replace("Live from Active Student Records (Excl. Cancelled)", "Single Unified Metric: Live NEW + DUE Fee Collection (2026 Fees Received Form)");',
    '      h = h.replace("No Admissions-2026 entries recorded in this window yet.", "No NEW + DUE fee collections recorded in this window yet.");',
    '      h = h.replace("Admission Count Rank", "Total Receipts (NEW + DUE)");',
    '      wrap.innerHTML = h;',
    '',
    '      // Upgrade branch rows right-most cell from cohort "% Recd" to live "+ Y Due" count',
    '      try {',
    '        var pkNow = (typeof state === "object" && state && state.perfPeriod) ? state.perfPeriod : "thisWeek";',
    '        var brType = (typeof state === "object" && state && state.perfAllBrFilterV131) ? state.perfAllBrFilterV131 : "ALL";',
    '        var rowsList = (perf.periods && perf.periods[pkNow]) ? perf.periods[pkNow].slice() : [];',
    '        if (brType === "BO") rowsList = rowsList.filter(function(x){ return Boolean(x.isBrandOwned); });',
    '        else if (brType === "ARPITA") rowsList = rowsList.filter(function(x){ return Boolean(x.isArpitaOwned); });',
    '        else if (brType === "MAMTA") rowsList = rowsList.filter(function(x){ return Boolean(x.isMamtaOwned); });',
    '        else if (brType === "PARTNER") rowsList = rowsList.filter(function(x){ return !x.isBrandOwned && !x.isArpitaOwned && !x.isMamtaOwned; });',
    '        if (state && state.perfBranchSortV131 === "COUNT") {',
    '          rowsList.sort(function(a, b){ return (((b.admCount||0)+(b.dueCount||0)) - ((a.admCount||0)+(a.dueCount||0))) || (a.rank - b.rank); });',
    '        }',
    '        var cardsAll = wrap.querySelectorAll(".perf-card");',
    '        if (cardsAll && cardsAll.length > 0) {',
    '          var brCard = cardsAll[0];',
    '          var recdDivs = brCard.querySelectorAll("div");',
    '          var rowIdx = 0;',
    '          for (var di = 0; di < recdDivs.length; di++) {',
    '            var tx = recdDivs[di].textContent || "";',
    '            if (recdDivs[di].children.length === 0 && /^\\d+%\\s*Recd$/.test(tx.trim()) && rowIdx < rowsList.length) {',
    '              var rObj = rowsList[rowIdx++];',
    '              recdDivs[di].textContent = (rObj.dueCount || 0) + " Due";',
    '              recdDivs[di].title = (rObj.admCount || 0) + " New Admissions + " + (rObj.dueCount || 0) + " Due Installments";',
    '            }',
    '          }',
    '        }',
    '        // Replace legacy Brand-Owned Incentive card with Live Pro-Rata 10% Profit Card',
    '        var prHtml = buildProRataIncentiveCardHtml257_(perf);',
    '        if (prHtml) {',
    '          var allPerfCards = wrap.querySelectorAll(".perf-card");',
    '          for (var ci = 0; ci < allPerfCards.length; ci++) {',
    '            var h3 = allPerfCards[ci].querySelector("h3");',
    '            if (h3 && h3.textContent.indexOf("Brand-Owned Branch Incentive") !== -1) {',
    '              allPerfCards[ci].outerHTML = prHtml;',
    '              break;',
    '            }',
    '          }',
    '        }',
    '      } catch (_eDom257) {}',
    '    };',
    '    wrapped.__smyk257Hooked = true;',
    '    window.renderPerformanceDash = wrapped;',
    '  }',
    '',
    '  installRenderPerfHook257_();',
    '  if (document.readyState === "loading") {',
    '    document.addEventListener("DOMContentLoaded", installRenderPerfHook257_);',
    '  } else {',
    '    setTimeout(installRenderPerfHook257_, 50);',
    '  }',
    '})();',
    '</script>'
  ].join('\n');
}

function smyk257_injectIntoPortalHtml_(rawHtml) {
  var h = String(rawHtml || '');
  if (!h || h.indexOf('smykUnifiedNewDueProRataV257Js') !== -1) return h;
  var patch = smyk257_buildClientPatchHtml_();
  var bIdx = h.lastIndexOf('</body>');
  if (bIdx !== -1) {
    return h.slice(0, bIdx) + '\n' + patch + '\n' + h.slice(bIdx);
  }
  return h + '\n' + patch;
}

(function installUnifiedNewDueAndProRataV257_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  g.PORTAL_BUILD_VERSION_V94 = SMYK_V257_CFG.VERSION;

  if (typeof g.V205_BLOCKED_TOOLBAR_FNS_ === 'object' && g.V205_BLOCKED_TOOLBAR_FNS_) {
    g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_ACTIVATE_UNIFIED_NEW_DUE_PRORATA_V257 = 1;
  }

  // 1. Replace Universal Rankings with Unified NEW + DUE Engine (Eliminates NEW-only cohort ranking)
  g.buildUniversalRankingsUncachedV131_ = function() {
    return smyk257_buildUnifiedNewDueBundleUncached_();
  };

  g.getUniversalRankingsCachedV131_ = function(optForceRebuild) {
    return smyk257_getUnifiedNewDueBundleCached_(Boolean(optForceRebuild));
  };

  g.buildBranchPeriodRankings_ = function() {
    return smyk257_getUnifiedNewDueBundleCached_(false);
  };

  // Preserve newAmtRs & dueAmtRs for Founder/Admin in viewer scoping
  if (typeof g.scopeUniversalRankingsForViewerV131_ === 'function' && !g.scopeUniversalRankingsForViewerV131_.__smyk257) {
    var origScope131 = g.scopeUniversalRankingsForViewerV131_;
    var wrappedScope131 = function(bundle, user, matcher) {
      var res = origScope131.apply(this, arguments);
      if (res && res.canSeeExactMoney && bundle && res.periods) {
        var pks = ['today', 'thisWeek', 'currentMonth', 'lastMonth'];
        for (var i = 0; i < pks.length; i++) {
          var pk = pks[i];
          var rawArr = bundle[pk] || [];
          var outArr = res.periods[pk] || [];
          var byBr = {};
          for (var j = 0; j < rawArr.length; j++) {
            byBr[rawArr[j].branch] = rawArr[j];
          }
          for (var k = 0; k < outArr.length; k++) {
            var m = byBr[outArr[k].branch];
            if (m) {
              outArr[k].newAmtRs = m._newAmt || 0;
              outArr[k].dueAmtRs = m._dueAmt || 0;
            }
          }
        }
      }
      return res;
    };
    wrappedScope131.__smyk257 = true;
    g.scopeUniversalRankingsForViewerV131_ = wrappedScope131;
  }

  // 2. Replace Brand-Owned Incentive Projections with Live Pro-Rata Capped Benchmark + 10% Profit Pool
  g.getBranchIncentiveProjectionsCachedV132_ = function(user, bMap) {
    return smyk257_getScopedProRataIncentives_(user, bMap, false);
  };
  g.buildBranchIncentiveProjections_ = function(_sh, user, bMap) {
    return smyk257_getScopedProRataIncentives_(user, bMap, false);
  };

  // Upgrade fetchPerformanceHomeFastV7 to use V257 scope cache key & clear V257 cache on forceRefresh
  if (typeof g.fetchPerformanceHomeFastV7 === 'function' && !g.fetchPerformanceHomeFastV7.__smyk257) {
    var prevFetchPerf = g.fetchPerformanceHomeFastV7;
    var wrappedFetchPerf = function(creds, forceRefresh) {
      if (forceRefresh) {
        smyk257_invalidateUnifiedNewDueCaches_();
      }
      if (!forceRefresh && creds && creds.sessionToken && typeof g.authenticateUser_ === 'function' && typeof g.smyk240GetMaxGzipCache_ === 'function') {
        try {
          var u = g.authenticateUser_(creds);
          var roleMoney = ((typeof isFounderEmail_ === 'function' && isFounderEmail_(u.email)) || (typeof isAdminRoleV129_ === 'function' && isAdminRoleV129_(u))) ? 'M1' : 'M0';
          var scopeTag = u.canViewAllBranches ? 'ALL_BR' : (u.allowedBranches || []).slice().sort().join('|').toLowerCase();
          var pKey257 = 'SMYK_PERFHOME257_' + roleMoney + '_' + Utilities.base64EncodeWebSafe(scopeTag || 'SELF').replace(/=+$/, '').slice(0, 44);
          var hit257 = g.smyk240GetMaxGzipCache_(pKey257);
          if (hit257) return JSON.parse(hit257);
          var fresh = prevFetchPerf.call(this, creds, true);
          if (fresh && fresh.ok && fresh.perf && typeof g.smyk240PutMaxGzipCache_ === 'function') {
            g.smyk240PutMaxGzipCache_(pKey257, JSON.stringify(fresh), 300);
          }
          return fresh;
        } catch (ePf257) {
          if (/Single-Login|Session invalid|expired|disabled|not authorized|Pure Faculty/i.test(String(ePf257 && ePf257.message || ePf257 || ''))) {
            throw ePf257;
          }
        }
      }
      return prevFetchPerf.apply(this, arguments);
    };
    wrappedFetchPerf.__smyk257 = true;
    g.fetchPerformanceHomeFastV7 = wrappedFetchPerf;
  }

  // 3. Synchronize Live Championship Arena (V229) & Green Command Hub (V239) to exact same NEW+DUE + Pro-Rata numbers
  if (typeof g.getSamyakLiveArenaV229 === 'function' && !g.getSamyakLiveArenaV229.__smyk257) {
    var prevArena229 = g.getSamyakLiveArenaV229;
    var wrappedArena229 = function(creds, optForce) {
      var user = (typeof authenticateUser_ === 'function') ? authenticateUser_(creds) : { email: 'staff@samyak', branch: '' };
      if (!user) throw new Error('Please sign in to view the Live Championship Arena.');
      try {
        var bnd = smyk257_getUnifiedNewDueBundleCached_(Boolean(optForce));
        var pr = bnd.proRataIncentivesMaster.currentMonth;
        var hubs27 = pr.items.map(function(it) {
          return {
            branch: smyk257_shortBr_(it.branch),
            adm: it.admCount,
            newCash: it._newCashRs,
            booked: it._newCashRs,
            dueCnt: it.dueCount,
            dueCash: it._dueCashRs,
            totalCash: it._mtdCashRs,
            target: it.benchmark,
            proRataTarget: it.proRataBenchmark,
            pct: it.monthlyProgressPct,
            proRataPct: it.progressPct,
            surplus: Math.max(0, it._surplusRs),
            bonusPool: it.incentive,
            hisabBal: it._hisabRs,
            hisabUnlocked: it.hisabCleared
          };
        });
        var allIndia = (bnd.currentMonth || []).map(function(b) {
          return {
            branch: smyk257_shortBr_(b.branch),
            adm: b.admCount,
            dueCnt: b.dueCount,
            totalCash: b._amt
          };
        });
        var counselors = ((bnd.counselorRankings && bnd.counselorRankings.currentMonth && bnd.counselorRankings.currentMonth.byMoney) || []).map(function(c) {
          return { name: c.name, branch: c.branches, adm: c.admCount || c.count, dueCnt: c.dueCount || 0, totalCash: c._amt };
        });
        return {
          ok: true,
          monthLabel: (bnd.labels && bnd.labels.currentMonth) || bnd.curYm,
          proRataDays: bnd.effectiveProRataDays,
          daysInMonth: bnd.daysInCurMonth,
          viewerBranch: smyk257_shortBr_(user.branch || (user.allowedBranches && user.allowedBranches[0]) || ''),
          hubs27: hubs27,
          allIndia: allIndia,
          counselors: counselors,
          catalysts: bnd.catalystsCurMonth || []
        };
      } catch (_eAr257) {
        return prevArena229.apply(this, arguments);
      }
    };
    wrappedArena229.__smyk257 = true;
    g.getSamyakLiveArenaV229 = wrappedArena229;
  }

  // ==========================================================================
  // PART B (v26.1): LIVE IMPORTANCE-RANKED ACTION ENGINE + COMPACT POPUP UI
  // ==========================================================================
  var SMYK_V261_HUB_ID_ = '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY';
  var SMYK_V261_ACT_CACHE_PREFIX_ = 'SMYK_PRIO_ACT_V261_';
  var SMYK_V261_DONE_PROP_PREFIX_ = 'SMYK_DONE_ACT_V261_';

  function smyk261_todayKeyIst_() {
    return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd');
  }

  function smyk261_getDoneMapForUser_(emailLower) {
    var em = smyk257_clean_(emailLower || 'guest').toLowerCase();
    var propKey = SMYK_V261_DONE_PROP_PREFIX_ + smyk261_todayKeyIst_() + '_' + em;
    try {
      var raw = PropertiesService.getScriptProperties().getProperty(propKey);
      if (raw) {
        var obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') return obj;
      }
    } catch (_e) {}
    return {};
  }

  function smyk261_markDoneForUser_(emailLower, actionId) {
    var em = smyk257_clean_(emailLower || 'guest').toLowerCase();
    var aid = smyk257_clean_(actionId);
    if (!aid) return {};
    var propKey = SMYK_V261_DONE_PROP_PREFIX_ + smyk261_todayKeyIst_() + '_' + em;
    var map = smyk261_getDoneMapForUser_(em);
    map[aid] = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'HH:mm');
    try {
      PropertiesService.getScriptProperties().setProperty(propKey, JSON.stringify(map));
    } catch (_eS) {}
    try {
      CacheService.getScriptCache().remove(SMYK_V261_ACT_CACHE_PREFIX_ + 'HUB_COUNTS');
    } catch (_eC) {}
    return map;
  }

  function smyk261_findColIdx_(hdrRow, candidates) {
    if (!hdrRow || !hdrRow.length) return -1;
    var norm = [];
    for (var i = 0; i < hdrRow.length; i++) {
      norm.push(smyk257_clean_(hdrRow[i]).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''));
    }
    for (var c = 0; c < candidates.length; c++) {
      var target = candidates[c];
      for (var j = 0; j < norm.length; j++) {
        if (norm[j] === target || norm[j].indexOf(target) !== -1) return j;
      }
    }
    return -1;
  }

  function smyk261_readHubLiveQueueCountsCached_(optForce) {
    var cacheKey = SMYK_V261_ACT_CACHE_PREFIX_ + 'HUB_COUNTS';
    if (!optForce) {
      try {
        var hit = CacheService.getScriptCache().get(cacheKey);
        if (hit) {
          var parsed = JSON.parse(hit);
          if (parsed && parsed.ok) return parsed;
        }
      } catch (_e0) {}
    }

    var counts = {
      ok: true,
      pendingWaiversAndCorr: 0,
      flaggedMultiIp: 0,
      recentFoulPlayHigh: 0,
      flaggedPaymentProofs: 0,
      urgentOpenTasks: 0,
      totalOpenTasks: 0,
      openPartnerReviews: 0,
      openTeamChecks: 0,
      openPartnerTickets: 0,
      pendingOnboarding: 0
    };

    var tabNames = [
      'Portal_Correction_Queue',
      '_Fee_Special_Approvals',
      '_Accounts_Review_Queue_V248',
      '_Security_Multi_IP_Alerts',
      '_FoulPlay_Security_Alerts_V250',
      'Payment_Hisab_Watchlist',
      'Action_Tasks',
      '_Partner_Data_Review_V257',
      '_Team_Action_Checks_V258',
      '_Partner_Support_Tickets',
      '_Portal_Onboarding_Queue'
    ];

    var grids = {};
    var fetchedViaApi = false;
    try {
      if (typeof Sheets !== 'undefined' && Sheets.Spreadsheets && Sheets.Spreadsheets.Values) {
        var existingTabs = [];
        var meta = Sheets.Spreadsheets.get(SMYK_V261_HUB_ID_, { fields: 'sheets.properties.title' });
        var titleMap = {};
        if (meta && meta.sheets) {
          for (var s = 0; s < meta.sheets.length; s++) {
            var t = meta.sheets[s] && meta.sheets[s].properties && meta.sheets[s].properties.title;
            if (t) titleMap[t] = true;
          }
        }
        var ranges = [];
        for (var k = 0; k < tabNames.length; k++) {
          if (titleMap[tabNames[k]]) {
            existingTabs.push(tabNames[k]);
            ranges.push("'" + tabNames[k].replace(/'/g, "''") + "'!A1:V300");
          }
        }
        if (ranges.length) {
          var bg = Sheets.Spreadsheets.Values.batchGet(SMYK_V261_HUB_ID_, {
            ranges: ranges,
            valueRenderOption: 'FORMATTED_VALUE'
          });
          var vrs = (bg && bg.valueRanges) || [];
          for (var vIdx = 0; vIdx < existingTabs.length; vIdx++) {
            grids[existingTabs[vIdx]] = (vrs[vIdx] && vrs[vIdx].values) ? vrs[vIdx].values : [];
          }
          fetchedViaApi = true;
        }
      }
    } catch (_eApi) {}

    if (!fetchedViaApi) {
      try {
        var hubSs = SpreadsheetApp.openById(SMYK_V261_HUB_ID_);
        for (var tIdx = 0; tIdx < tabNames.length; tIdx++) {
          var sh = hubSs.getSheetByName(tabNames[tIdx]);
          if (sh) {
            var lr = Math.min(sh.getLastRow(), 300);
            var lc = Math.min(sh.getLastColumn(), 22);
            if (lr >= 1 && lc >= 1) {
              grids[tabNames[tIdx]] = sh.getRange(1, 1, lr, lc).getDisplayValues();
            }
          }
        }
      } catch (_eApp) {}
    }

    function countOpenRows(tab, closedWords, optReqColWords, optFilterFn) {
      var rows = grids[tab];
      if (!rows || rows.length < 2) return 0;
      var hdr = rows[0];
      var stCol = smyk261_findColIdx_(hdr, optReqColWords || ['status', 'accounts_verdict', 'verdict', 'state']);
      var n = 0;
      for (var r = 1; r < rows.length; r++) {
        var row = rows[r];
        if (!row || !smyk257_clean_(row[0]) && !smyk257_clean_(row[1])) continue;
        var st = stCol >= 0 ? smyk257_clean_(row[stCol]).toLowerCase() : '';
        var isClosed = false;
        for (var w = 0; w < closedWords.length; w++) {
          if (st && st.indexOf(closedWords[w]) !== -1) { isClosed = true; break; }
        }
        if (isClosed) continue;
        if (optFilterFn && !optFilterFn(row, hdr, st)) continue;
        n++;
      }
      return n;
    }

    counts.pendingWaiversAndCorr =
      countOpenRows('Portal_Correction_Queue', ['approved', 'rejected', 'applied', 'done', 'closed', 'resolved', 'auto-verified', 'verified', 'checked', 'hold'], ['status'], function(row, hdr, st) {
        return st === 'pending' || st === 'cmd_pending' || st === 'pending_cmd' || st === 'open' || st === 'in process';
      }) +
      countOpenRows('_Fee_Special_Approvals', ['approved', 'rejected', 'closed', 'done'], ['status']) +
      countOpenRows('_Accounts_Review_Queue_V248', ['approved', 'rejected', 'closed', 'resolved', 'cleared'], ['cmd_status', 'status'], function(row, hdr, st) {
        return !st || st.indexOf('cmd') !== -1 || st.indexOf('pending') !== -1;
      });

    counts.flaggedMultiIp = countOpenRows('_Security_Multi_IP_Alerts', ['safe', 'reviewed', 'cleared', 'dismissed', 'resolved'], ['status'], function(row, hdr, st) {
      return !st || st.indexOf('flag') !== -1 || st.indexOf('open') !== -1;
    });

    var fpRows = grids['_FoulPlay_Security_Alerts_V250'] || [];
    if (fpRows.length > 1) {
      var sevCol = smyk261_findColIdx_(fpRows[0], ['severity']);
      var stFpCol = smyk261_findColIdx_(fpRows[0], ['status', 'resolution']);
      var fpCnt = 0;
      for (var fi = Math.max(1, fpRows.length - 25); fi < fpRows.length; fi++) {
        var fr = fpRows[fi];
        if (!fr || !smyk257_clean_(fr[0])) continue;
        var sev = sevCol >= 0 ? smyk257_clean_(fr[sevCol]).toUpperCase() : 'HIGH';
        var fst = stFpCol >= 0 ? smyk257_clean_(fr[stFpCol]).toLowerCase() : '';
        if (fst && (fst.indexOf('safe') !== -1 || fst.indexOf('resolved') !== -1 || fst.indexOf('reviewed') !== -1)) continue;
        if (sev === 'CRITICAL' || sev === 'HIGH') fpCnt++;
      }
      counts.recentFoulPlayHigh = fpCnt;
    }

    counts.flaggedPaymentProofs = countOpenRows('Payment_Hisab_Watchlist', ['approved', 'cleared', 'safe', 'resolved', 'verified', 'closed'], ['accounts_verdict', 'verdict', 'status']);

    var tskRows = grids['Action_Tasks'] || [];
    if (tskRows.length > 1) {
      var prioCol = smyk261_findColIdx_(tskRows[0], ['priority']);
      var stTCol = smyk261_findColIdx_(tskRows[0], ['status']);
      for (var ti = 1; ti < tskRows.length; ti++) {
        var tr = tskRows[ti];
        if (!tr || !smyk257_clean_(tr[0])) continue;
        var tst = stTCol >= 0 ? smyk257_clean_(tr[stTCol]).toLowerCase() : '';
        if (tst === 'done' || tst === 'completed' || tst === 'closed' || tst === 'resolved') continue;
        counts.totalOpenTasks++;
        var tprio = prioCol >= 0 ? smyk257_clean_(tr[prioCol]).toLowerCase() : '';
        if (tprio.indexOf('urgent') !== -1 || tprio.indexOf('high') !== -1 || tprio.indexOf('critical') !== -1) {
          counts.urgentOpenTasks++;
        }
      }
    }

    counts.openPartnerReviews = countOpenRows('_Partner_Data_Review_V257', ['resolved', 'confirmed', 'closed', 'done', 'answered'], ['status']);
    counts.openTeamChecks = countOpenRows('_Team_Action_Checks_V258', ['resolved', 'closed', 'done', 'verified'], ['status']);
    counts.openPartnerTickets = countOpenRows('_Partner_Support_Tickets', ['resolved', 'closed', 'done'], ['status']);
    counts.pendingOnboarding = countOpenRows('_Portal_Onboarding_Queue', ['approved', 'rejected', 'active', 'closed', 'done'], ['status']);

    try {
      CacheService.getScriptCache().put(cacheKey, JSON.stringify(counts), 90);
    } catch (_ePut) {}
    return counts;
  }

  function smyk261_sortActionsByImportance_(actions, doneMap) {
    var dMap = doneMap || {};
    var enriched = (actions || []).map(function(item, idx) {
      var copy = {};
      for (var k in item) {
        if (Object.prototype.hasOwnProperty.call(item, k)) copy[k] = item[k];
      }
      if (dMap[copy.id]) {
        copy.status = 'GREEN';
        copy.doneAt = dMap[copy.id];
      }
      var isDone = (copy.status === 'GREEN');
      var baseImp = Number(copy.importance || (copy.status === 'RED' ? 90 : (copy.status === 'YELLOW' ? 70 : 20)));
      copy._sortScore = isDone ? (baseImp - 500) : baseImp;
      copy._origIdx = idx;
      return copy;
    });
    enriched.sort(function(a, b) {
      if (b._sortScore !== a._sortScore) return b._sortScore - a._sortScore;
      return a._origIdx - b._origIdx;
    });
    var activeRank = 0;
    for (var i = 0; i < enriched.length; i++) {
      if (enriched[i].status !== 'GREEN') {
        activeRank++;
        enriched[i].priorityRank = activeRank;
      } else {
        enriched[i].priorityRank = 0;
      }
    }
    return enriched;
  }

  function smyk261_buildPrioritizedActions_(isAdmin, roleKey, counts, prBlock, matchedHub, doneMap) {
    var c = counts || {};
    var items = prBlock && Array.isArray(prBlock.items) ? prBlock.items : [];
    var hisabHubCnt = 0;
    var hisabTotalRs = 0;
    var heldEarnedHubCnt = 0;
    var heldEarnedBonusRs = 0;
    var behindProRataCnt = 0;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it._hisabRs > 0) {
        hisabHubCnt++;
        hisabTotalRs += it._hisabRs;
        if (it.incentive > 0) {
          heldEarnedHubCnt++;
          heldEarnedBonusRs += it.incentive;
        }
      }
      if (it._surplusRs < 0) behindProRataCnt++;
    }

    if (isAdmin) {
      var secTotal = (c.flaggedMultiIp || 0) + (c.recentFoulPlayHigh || 0);
      var waiversCnt = c.pendingWaiversAndCorr || 0;
      var proofCnt = c.flaggedPaymentProofs || 0;
      var opsBundleCnt = (c.urgentOpenTasks || 0) + (c.openPartnerTickets || 0) + (c.openPartnerReviews || 0);

      var adminList = [
        {
          id: 'f_security_alerts',
          importance: secTotal > 0 ? 98 : 30,
          status: secTotal > 0 ? 'RED' : 'GREEN',
          urgencyLabel: 'URGENT NOW',
          metricBadge: secTotal > 0 ? ((c.flaggedMultiIp || 0) + ' Multi-IP + ' + (c.recentFoulPlayHigh || 0) + ' Login Alerts') : 'All Clear',
          pts: 30,
          title: 'Review Flagged Multi-Location & Unusual Staff Logins',
          desc: secTotal > 0
            ? 'Simultaneous two-device or wrong-city staff logins flagged for immediate check.'
            : 'No unreviewed multi-location login alerts right now.',
          actionLabel: 'Inspect Alerts',
          launcher: 'FOUL_PLAY_MODAL',
          subTab: 'CMD_ACTION_CENTER'
        },
        {
          id: 'f_payment_proofs',
          importance: proofCnt > 0 ? 95 : 28,
          status: proofCnt > 0 ? 'RED' : 'GREEN',
          urgencyLabel: 'URGENT NOW',
          metricBadge: proofCnt > 0 ? (proofCnt + ' Flagged Proofs') : '0 Flagged',
          pts: 30,
          title: 'Clear Flagged Payment Screenshots & Duplicate Receipts',
          desc: proofCnt > 0
            ? (proofCnt + ' fee/expense screenshots flagged in Payment Watchlist need verification or clawback.')
            : 'All flagged payment screenshots are verified.',
          actionLabel: 'Audit Proofs',
          launcher: 'ACCOUNTS_REVIEW_248',
          subTab: 'PAYMENT_AUDIT'
        },
        {
          id: 'f_corr',
          importance: waiversCnt > 0 ? 93 : 68,
          status: waiversCnt > 0 ? 'RED' : 'YELLOW',
          urgencyLabel: waiversCnt > 0 ? 'URGENT BLOCKER' : 'QUICK CHECK',
          metricBadge: waiversCnt > 0 ? (waiversCnt + ' Waiting on CMD') : 'Check Queue',
          pts: 30,
          title: 'Approve Pending Fee Waivers & Student Record Edits',
          desc: waiversCnt > 0
            ? (waiversCnt + ' special fee/record requests are blocked strictly on your sign-off.')
            : 'Open CMD Action Center to verify any new special waiver or fee edit requests.',
          actionLabel: 'Open Approvals',
          subTab: 'CMD_ACTION_CENTER'
        },
        {
          id: 'f_hisab',
          importance: heldEarnedHubCnt > 0 ? 88 : (hisabHubCnt > 0 ? 82 : 25),
          status: heldEarnedHubCnt > 0 ? 'RED' : (hisabHubCnt > 0 ? 'YELLOW' : 'GREEN'),
          urgencyLabel: heldEarnedHubCnt > 0 ? 'HIGH IMPACT' : 'TODAY',
          metricBadge: hisabHubCnt > 0 ? ('Rs.' + hisabTotalRs.toLocaleString('en-IN') + ' across ' + hisabHubCnt + ' Hubs') : 'Rs.0 Pending',
          pts: 25,
          title: 'Settle Branch Cash (HISAB) Holding Back Earned Team Bonus',
          desc: heldEarnedHubCnt > 0
            ? (heldEarnedHubCnt + ' bonus-winning hubs have Rs.' + heldEarnedBonusRs.toLocaleString('en-IN') + ' in 10% bonus held until HISAB = Rs.0.')
            : (hisabHubCnt > 0 ? (hisabHubCnt + ' branches have unsettled cash deposits to clear.') : 'All 27 hubs are settled at Rs.0 HISAB.'),
          actionLabel: 'Open HISAB',
          subTab: 'HISAB'
        },
        {
          id: 'f_urgent_tasks',
          importance: opsBundleCnt > 0 ? 79 : 22,
          status: (c.urgentOpenTasks > 0 || c.openPartnerTickets > 0) ? 'YELLOW' : (opsBundleCnt > 0 ? 'YELLOW' : 'GREEN'),
          urgencyLabel: 'TODAY',
          metricBadge: (c.urgentOpenTasks || 0) + ' Urgent Tasks' + (c.openPartnerTickets ? (' • ' + c.openPartnerTickets + ' SLA Tickets') : ''),
          pts: 20,
          title: 'Follow Up on Urgent HQ Tasks & Partner Clarifications',
          desc: (c.urgentOpenTasks || 0) + ' urgent/high tasks open' + (c.openPartnerReviews ? (' + ' + c.openPartnerReviews + ' partner data Q&As awaiting confirmation.') : '.'),
          actionLabel: 'Open Tasks',
          subTab: 'HQ_TASKS'
        },
        {
          id: 'f_prorata_pace',
          importance: behindProRataCnt > 0 ? 73 : 20,
          status: behindProRataCnt > 0 ? 'YELLOW' : 'GREEN',
          urgencyLabel: 'PACE WATCH',
          metricBadge: (items.length - behindProRataCnt) + '/27 Beating Cap • ' + behindProRataCnt + ' Behind',
          pts: 15,
          title: 'Review Branches Behind Today Pro-Rata Collection (NEW + DUE)',
          desc: (items.length - behindProRataCnt) + ' Brand-Owned hubs are already in the 10% Profit Zone; ' + behindProRataCnt + ' hubs need due/walk-in push today.',
          actionLabel: 'View Rankings',
          workspace: 'home',
          subTab: 'performance'
        }
      ];
      return smyk261_sortActionsByImportance_(adminList, doneMap);
    }

    // Non-Admin Staff Queues (100% Plain English — Zero Company Overhead/P&L Leak)
    var myHubName = matchedHub ? smyk257_shortBr_(matchedHub.branch) : 'Your Branch';
    var myHisabOpen = matchedHub ? !matchedHub.hisabCleared : false;
    var myBonusEarned = matchedHub ? (matchedHub.incentive || 0) : 0;
    var myPct = matchedHub ? (matchedHub.progressPct || 0) : 0;

    if (roleKey === 'FACULTY') {
      return smyk261_sortActionsByImportance_([
        {
          id: 'fac_att',
          importance: 96,
          status: 'RED',
          urgencyLabel: 'DO FIRST',
          metricBadge: 'Daily Classroom',
          pts: 25,
          title: 'Mark Today Classroom Attendance & Batch Progress',
          desc: 'Complete attendance for all active batches in Classroom Corner right away.',
          actionLabel: 'Mark Attendance',
          subTab: 'CLASSROOM'
        },
        {
          id: 'fac_abs',
          importance: 86,
          status: 'YELLOW',
          urgencyLabel: 'HIGH PRIORITY',
          metricBadge: '2+ Day Absentees',
          pts: 20,
          title: 'Check & Call 2-Day Absentee Watch Students',
          desc: 'Prevent student dropouts early and keep batch completion on track for 35% Faculty Bonus.',
          actionLabel: 'Open Absentee Watch',
          subTab: 'absentee_watch'
        },
        {
          id: 'fac_certs',
          importance: 74,
          status: 'YELLOW',
          urgencyLabel: 'TODAY',
          metricBadge: myHubName + ' • ' + myPct + '% Pace',
          pts: 15,
          title: 'Verify Course Completion Dates for Ready Certificate Students',
          desc: 'Ensure completed batch students have accurate start/finish dates for smooth certificate issue.',
          actionLabel: 'Open Certificates',
          subTab: 'certs'
        }
      ], doneMap);
    }

    if (roleKey === 'TELECALLER') {
      return smyk261_sortActionsByImportance_([
        {
          id: 'tel_due',
          importance: 97,
          status: 'RED',
          urgencyLabel: 'DO FIRST',
          metricBadge: 'Priority Dues',
          pts: 25,
          title: 'Call Students With Installments Due Today & Overdue',
          desc: 'Log today fee receipts or promised payment dates to lift NEW + DUE collection.',
          actionLabel: 'Open Due Queue',
          workspace: 'home',
          subTab: 'students'
        },
        {
          id: 'tel_leads',
          importance: 89,
          status: 'RED',
          urgencyLabel: 'URGENT',
          metricBadge: 'Walk-In & Fresh Leads',
          pts: 25,
          title: 'Follow Up on Pending Enquiries & Schedule Counselling',
          desc: 'Contact uncalled leads first while interest is hot.',
          actionLabel: 'Open Leads',
          workspace: 'leads',
          subTab: 'LEADS'
        },
        {
          id: 'tel_pace',
          importance: 75,
          status: myPct >= 100 ? 'GREEN' : 'YELLOW',
          urgencyLabel: 'PACE GOAL',
          metricBadge: myHubName + ' • ' + myPct + '% of Pro-Rata',
          pts: 15,
          title: 'Check Branch NEW + DUE Pro-Rata Target & 15% Bonus Pool',
          desc: 'Every due installment collected counts directly toward today pro-rata benchmark.',
          actionLabel: 'View Progress',
          workspace: 'home',
          subTab: 'performance'
        }
      ], doneMap);
    }

    if (roleKey === 'HQ_OPS') {
      var proofCntOps = c.flaggedPaymentProofs || 0;
      var onbCntOps = c.pendingOnboarding || 0;
      return smyk261_sortActionsByImportance_([
        {
          id: 'ops_ocr',
          importance: proofCntOps > 0 ? 97 : 75,
          status: proofCntOps > 0 ? 'RED' : 'YELLOW',
          urgencyLabel: 'DO FIRST',
          metricBadge: proofCntOps > 0 ? (proofCntOps + ' Pending Proofs') : 'Audit Queue',
          pts: 25,
          title: 'Verify Pending Payment Screenshots & Receipt Matches',
          desc: proofCntOps > 0
            ? (proofCntOps + ' flagged receipts in Payment Watchlist need verification.')
            : 'Review latest fee & expense receipts in Accounts Audit.',
          actionLabel: 'Verify Receipts',
          launcher: 'ACCOUNTS_REVIEW_248',
          subTab: 'PAYMENT_AUDIT'
        },
        {
          id: 'ops_hisab',
          importance: hisabHubCnt > 0 ? 89 : 30,
          status: hisabHubCnt > 0 ? 'RED' : 'GREEN',
          urgencyLabel: 'HIGH PRIORITY',
          metricBadge: hisabHubCnt + ' Hubs Pending',
          pts: 20,
          title: 'Follow Up on Unsettled Branch Cash Deposits (HISAB)',
          desc: hisabHubCnt > 0
            ? (hisabHubCnt + ' branches have pending cash settlement to clear.')
            : 'All branches are settled.',
          actionLabel: 'Open HISAB',
          subTab: 'HISAB'
        },
        {
          id: 'ops_cert',
          importance: onbCntOps > 0 ? 84 : 76,
          status: 'YELLOW',
          urgencyLabel: 'TODAY',
          metricBadge: onbCntOps > 0 ? (onbCntOps + ' Onboarding') : 'Certificates & HR',
          pts: 20,
          title: onbCntOps > 0 ? 'Review Pending Staff Onboarding Submissions' : 'Process Ready-to-Issue Student Certificates',
          desc: onbCntOps > 0 ? 'Complete verification for new staff joining entries.' : 'Clear verified certificate requests waiting in queue.',
          actionLabel: onbCntOps > 0 ? 'Open Onboarding' : 'Open Certificates',
          subTab: 'certs'
        }
      ], doneMap);
    }

    if (roleKey === 'PARTNER') {
      return smyk261_sortActionsByImportance_([
        {
          id: 'ptr_dues',
          importance: 95,
          status: 'RED',
          urgencyLabel: 'DO FIRST',
          metricBadge: 'Center Collection',
          pts: 25,
          title: 'Clear Today Student Installment Dues & Pending Enquiries',
          desc: 'Follow up on due installments and active counselling walk-ins first.',
          actionLabel: 'Open Students',
          workspace: 'home',
          subTab: 'students'
        },
        {
          id: 'ptr_360',
          importance: 84,
          status: 'YELLOW',
          urgencyLabel: 'TODAY',
          metricBadge: 'Partner 360 Hub',
          pts: 20,
          title: 'Check Center Certificates, Books & HO Requisitions',
          desc: 'Review issued student certificates and center support updates in Partner 360.',
          actionLabel: 'Open Partner 360',
          launcher: 'PARTNER_OS_257',
          subTab: 'performance'
        }
      ], doneMap);
    }

    // Default: Branch Counselor
    var counselorList = [
      {
        id: 'c_leads',
        importance: 97,
        status: 'RED',
        urgencyLabel: 'DO FIRST',
        metricBadge: 'Hot Walk-Ins & Callbacks',
        pts: 25,
        title: 'Call Today & Overdue Student Enquiries First',
        desc: 'Convert pending walk-in and phone enquiries into admissions while interest is fresh.',
        actionLabel: 'Open Leads',
        workspace: 'leads',
        subTab: 'LEADS'
      },
      {
        id: 'c_dues',
        importance: 91,
        status: 'RED',
        urgencyLabel: 'HIGH IMPACT',
        metricBadge: 'Counts in NEW + DUE',
        pts: 25,
        title: 'Collect Today Scheduled Student Fee Installments',
        desc: 'Follow up on due installments today — both NEW and DUE collections drive your 40% Counselor Bonus.',
        actionLabel: 'Open Due Students',
        workspace: 'home',
        subTab: 'students'
      },
      {
        id: 'c_hisab',
        importance: myHisabOpen ? 88 : 65,
        status: myHisabOpen ? (myBonusEarned > 0 ? 'RED' : 'YELLOW') : 'GREEN',
        urgencyLabel: myHisabOpen ? 'BONUS GATE' : 'UNLOCKED',
        metricBadge: myHisabOpen ? 'HISAB Pending' : 'HISAB Rs.0 Ready',
        pts: 20,
        title: myHisabOpen
          ? ('Settle Branch Cash (HISAB) to Rs.0' + (myBonusEarned > 0 ? (' to Unlock Rs.' + myBonusEarned.toLocaleString('en-IN') + ' Team Bonus') : ''))
          : 'Branch Cash (HISAB) Settled at Rs.0 — Bonus Gate Unlocked',
        desc: myHisabOpen
          ? 'Deposit pending cash and log receipt so your branch team bonus stays 100% unlocked.'
          : 'Great job keeping branch cash settled at Rs.0.',
        actionLabel: 'Check HISAB',
        subTab: 'HISAB'
      },
      {
        id: 'c_pace',
        importance: myPct < 100 ? 76 : 25,
        status: myPct < 100 ? 'YELLOW' : 'GREEN',
        urgencyLabel: 'TODAY PACE',
        metricBadge: myHubName + ' • ' + myPct + '% of Pro-Rata',
        pts: 15,
        title: 'Track ' + myHubName + ' Pro-Rata Target & 10% Profit Pool',
        desc: myPct >= 100
          ? (myHubName + ' is beating today pro-rata benchmark! Keep building surplus.')
          : ('View exact gap to beat today pro-rata target on Home -> Performance.'),
        actionLabel: 'View Target',
        workspace: 'home',
        subTab: 'performance'
      }
    ];
    return smyk261_sortActionsByImportance_(counselorList, doneMap);
  }

  // Upgrade resolveGreenActionV239 to persist today's Done state + add Green Points
  if (typeof g.resolveGreenActionV239 === 'function' && !g.resolveGreenActionV239.__smyk261) {
    g.resolveGreenActionV239 = (function(_origResolve239) {
      return function(creds, payload) {
        var em = smyk257_clean_((creds && creds.email) || 'guest').toLowerCase();
        if (payload && payload.actionId) {
          smyk261_markDoneForUser_(em, payload.actionId);
        }
        var res = _origResolve239.apply(this, arguments);
        if (res && typeof res === 'object') {
          res.doneMap = smyk261_getDoneMapForUser_(em);
        }
        return res;
      };
    })(g.resolveGreenActionV239);
    g.resolveGreenActionV239.__smyk261 = true;
  }

  // Upgrade getUnifiedDashboardDataV239 with Importance-Sorted Priority Actions + Live NEW+DUE Pro-Rata Data
  if (typeof g.getUnifiedDashboardDataV239 === 'function' && !g.getUnifiedDashboardDataV239.__smyk261) {
    g.getUnifiedDashboardDataV239 = (function(_prevGreen239) {
      return function(creds) {
        var base = _prevGreen239.apply(this, arguments);
        if (!base || !base.ok) return base;
        try {
          var em = smyk257_clean_((creds && creds.email) || 'guest').toLowerCase();
          var doneMap = smyk261_getDoneMapForUser_(em);
          var bnd = smyk257_getUnifiedNewDueBundleCached_(false);
          var pr = bnd.proRataIncentivesMaster.currentMonth;
          var dDone = bnd.effectiveProRataDays || 1;
          var dTot = bnd.daysInCurMonth || 31;
          var hubCounts = smyk261_readHubLiveQueueCountsCached_(false);

          if (!base.isAdmin) {
            var u = null;
            try { if (typeof authenticateUser_ === 'function') u = authenticateUser_(creds); } catch (_eU) {}
            var myBrRaw = (u && u.allowedBranches && u.allowedBranches[0]) ? u.allowedBranches[0] : '';
            var myKey = smyk257_normBrKey_(myBrRaw);
            var matchedHub = null;
            for (var i = 0; i < pr.items.length; i++) {
              if (myKey && smyk257_normBrKey_(pr.items[i].branch) === myKey) {
                matchedHub = pr.items[i];
                break;
              }
            }
            if (matchedHub) {
              base.staffSummary = {
                branch: smyk257_shortBr_(matchedHub.branch),
                target: matchedHub.benchmark,
                proRataTarget: matchedHub.proRataBenchmark,
                proRataDays: dDone,
                daysInMonth: dTot,
                cash: matchedHub._mtdCashRs,
                bonusPool10Pct: matchedHub.incentive,
                hisab: matchedHub.hisabCleared ? 0 : 1,
                roleShare: base.staffSummary ? base.staffSummary.roleShare : 0.40
              };
            } else if (base.staffSummary) {
              base.staffSummary.target = 6417688;
              base.staffSummary.proRataTarget = pr._totalProRataBench27;
              base.staffSummary.proRataDays = dDone;
              base.staffSummary.daysInMonth = dTot;
              base.staffSummary.cash = pr._totalMtdCash27;
            }
            var staffRanked = smyk261_buildPrioritizedActions_(false, base.roleKey || 'COUNSELOR', hubCounts, pr, matchedHub, doneMap);
            base.staffActions = staffRanked;
            base.priorityActions = staffRanked;
            base.compactPulse = {
              mode: 'STAFF',
              headline: (matchedHub ? smyk257_shortBr_(matchedHub.branch) : (base.roleLabel || 'My Workspace')) +
                ' • Pro-Rata Day ' + dDone + '/' + dTot + ': ' +
                (matchedHub ? (matchedHub.progressPct + '% of Target') : 'Active'),
              subline: matchedHub
                ? ('10% Bonus Pool: Rs.' + (matchedHub.incentive || 0).toLocaleString('en-IN') + ' • HISAB Gate: ' + (matchedHub.hisabCleared ? 'Unlocked (Rs.0)' : 'Pending Settlement'))
                : 'Complete top priority items first to earn Green Points & unlock daily incentives.'
            };
            return base;
          }

          // Founder / Admin View: Live NEW+DUE + Pro-Rata Capped Benchmarks + Importance-Sorted Actions
          if (base.adminPayload && Array.isArray(base.adminPayload.branches)) {
            var byCanon = {};
            for (var j = 0; j < pr.items.length; j++) {
              byCanon[smyk257_normBrKey_(pr.items[j].branch)] = pr.items[j];
            }
            base.adminPayload.proRataMeta = {
              proRataDays: dDone,
              daysInMonth: dTot,
              totalCappedBenchmark27: pr._totalFullBench27,
              totalProRataBenchmark27: pr._totalProRataBench27,
              totalLiveNewDueCash27: pr._totalMtdCash27,
              totalAllIndiaNewDueCash: bnd.mtdAllIndiaCash || pr._totalMtdCash27,
              totalProRataIncentivePool: pr.totalIncentive,
              earnedHubsCount: pr.earnedBranches
            };
            base.adminPayload.branches.forEach(function(bRow) {
              var k = smyk257_normBrKey_(bRow.name);
              var hit = byCanon[k];
              var costMeta = SMYK_V257_CFG.FOUNDER_COST_META_24[bRow.name];
              if (costMeta) {
                bRow.direct = costMeta.direct;
                bRow.hq = costMeta.hq;
              }
              if (hit) {
                bRow.benchmark = hit.benchmark;
                bRow.proRataBenchmark = hit.proRataBenchmark;
                bRow.liveCash = hit._mtdCashRs;
                bRow.newCash = hit._newCashRs;
                bRow.dueCash = hit._dueCashRs;
                bRow.proRataSurplus = hit._surplusRs;
                bRow.proRataIncentive10Pct = hit.incentive;
                bRow.pace = Math.round((hit._mtdCashRs / Math.max(1, dDone)) * dTot);
                bRow.hisab = hit._hisabRs;
              }
            });
          }
          if (base.staffSummary) {
            base.staffSummary.target = pr._totalFullBench27;
            base.staffSummary.proRataTarget = pr._totalProRataBench27;
            base.staffSummary.proRataDays = dDone;
            base.staffSummary.daysInMonth = dTot;
            base.staffSummary.cash = pr._totalMtdCash27;
          }

          var founderRanked = smyk261_buildPrioritizedActions_(true, 'FOUNDER', hubCounts, pr, null, doneMap);
          var staffPreviewRanked = smyk261_buildPrioritizedActions_(false, base.roleKey || 'COUNSELOR', hubCounts, pr, null, doneMap);
          base.founderActions = founderRanked;
          base.staffActions = staffPreviewRanked;
          base.priorityActions = founderRanked;
          base.compactPulse = {
            mode: 'FOUNDER',
            headline: 'Live NEW+DUE (27 Hubs): Rs.' + pr._totalMtdCash27.toLocaleString('en-IN') +
              ' vs Day ' + dDone + '/' + dTot + ' Cap: Rs.' + pr._totalProRataBench27.toLocaleString('en-IN'),
            subline: pr.earnedBranches + '/27 Hubs in 10% Profit Zone • Accrued Bonus: Rs.' + pr.totalIncentive.toLocaleString('en-IN')
          };
        } catch (_eGr261) {}
        return base;
      };
    })(g.getUnifiedDashboardDataV239);
    g.getUnifiedDashboardDataV239.__smyk261 = true;
    g.getUnifiedDashboardDataV239.__smyk257 = true;
  }

  // Also upgrade standalone getGreenCommandHtmlV239() so ?view=my_green_hub or fallback iframe puts Actions #1 at top
  function smyk261_buildStandalonePriorityHtml_() {
    return [
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
      '<title>Priority Actions Right Now — Samyak</title>',
      '<style>',
      '*{box-sizing:border-box}body{margin:0;font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;background:#f8fafc;color:#0f172a;padding:16px}',
      '.wrap{max-width:720px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:16px;box-shadow:0 16px 40px rgba(15,23,42,.12);overflow:hidden}',
      '.hdr{background:#0f172a;color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.hdr h1{margin:0;font-size:15px;font-weight:800}.sub{font-size:11.5px;color:#94a3b8;margin-top:2px}',
      '.btn{border:none;border-radius:9px;padding:6px 11px;font-size:11.5px;font-weight:700;cursor:pointer}',
      '.list{padding:12px 14px;display:flex;flex-direction:column;gap:8px}',
      '.row{border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:12px}',
      '.row.RED{border-left:4px solid #e11d48;background:#fff1f2}.row.YELLOW{border-left:4px solid #f59e0b;background:#fffbeb}.row.GREEN{border-left:4px solid #10b981;background:#ecfdf5;opacity:.78}',
      '.rk{display:inline-block;padding:2px 7px;border-radius:6px;font-size:10px;font-weight:800;margin-right:6px}',
      '.RED .rk{background:#e11d48;color:#fff}.YELLOW .rk{background:#d97706;color:#fff}.GREEN .rk{background:#059669;color:#fff}',
      '</style></head><body><div class="wrap">',
      '<div class="hdr"><div><h1>&#9889; Actions Needed Right Now (By Importance)</h1><div class="sub" id="sub">Loading live priority queue...</div></div>',
      '<div style="display:flex;gap:6px"><button class="btn" style="background:#059669;color:#fff" onclick="loadNow()">&#8635; Sync</button>',
      '<button class="btn" style="background:#e11d48;color:#fff" onclick="if(window.parent&&window.parent.closeGreenCommandV239)window.parent.closeGreenCommandV239()">&#10005; Close</button></div></div>',
      '<div class="list" id="list"></div></div>',
      '<script>',
      'function getCreds(){try{if(window.parent&&window.parent.state&&window.parent.state.creds)return window.parent.state.creds;}catch(e){}try{return JSON.parse(localStorage.getItem("samyak_one_session_v59")||"{}");}catch(e2){return {};}}',
      'function goAct(ws,sub){try{if(window.parent&&window.parent!==window){if(ws&&window.parent.switchWorkspace)window.parent.switchWorkspace(ws);if(sub&&window.parent.switchSubTab)window.parent.switchSubTab(sub);if(window.parent.closeGreenCommandV239)window.parent.closeGreenCommandV239();}}catch(e){}}',
      'function loadNow(){var r=(window.google&&google.script&&google.script.run)||(window.parent&&window.parent.google&&window.parent.google.script&&window.parent.google.script.run);if(!r)return;',
      'r.withSuccessHandler(function(d){if(!d||!d.ok)return;var items=d.priorityActions||(d.isAdmin?d.founderActions:d.staffActions)||[];',
      'document.getElementById("sub").textContent=(d.compactPulse&&d.compactPulse.headline)||"Sorted #1 to #"+items.length+" by urgency";',
      'document.getElementById("list").innerHTML=items.map(function(it){return "<div class=\\"row "+it.status+"\\"><div><div><span class=\\"rk\\">"+(it.priorityRank?"#"+it.priorityRank+" "+(it.urgencyLabel||it.status):"DONE")+"</span><strong style=\\"font-size:13px\\">"+it.title+"</strong></div><div style=\\"font-size:11.5px;color:#475569;margin-top:3px\\">"+it.desc+"</div></div><button class=\\"btn\\" style=\\"background:#0f172a;color:#fff;white-space:nowrap\\" onclick=\\"goAct(\x27"+(it.workspace||"")+"\x27,\x27"+(it.subTab||"")+"\x27)\\">"+(it.actionLabel||"Open")+" &#8599;</button></div>";}).join("");',
      '}).getUnifiedDashboardDataV239(getCreds());}loadNow();',
      '<' + '/script></body></html>'
    ].join('\n');
  }

  if (typeof g.getGreenCommandHtmlV239 === 'function' && !g.getGreenCommandHtmlV239.__smyk261) {
    g.getGreenCommandHtmlV239 = function() {
      return smyk261_buildStandalonePriorityHtml_();
    };
    g.getGreenCommandHtmlV239.__smyk261 = true;
  }

  // Client-side Compact Centered Priority-Action Popup (0 iframe lag, never fullscreen, #1 urgent actions at top!)
  function smyk261_buildCompactPopupClientHtml_() {
    var css = [
      '<style id="smykPriorityPopupV261Css">',
      '#smykGreenCommandModalV239{position:fixed!important;inset:0!important;z-index:2147483645!important;background:rgba(15,23,42,0.44)!important;backdrop-filter:blur(2.5px)!important;-webkit-backdrop-filter:blur(2.5px)!important;display:flex;align-items:center!important;justify-content:center!important;flex-direction:row!important;padding:18px!important;}',
      '#smykGreenCommandModalV239>.smyk242-green-topclose{display:none!important;}',
      '.smyk261-dialog{width:min(660px,93vw)!important;max-width:660px;max-height:min(570px,84vh)!important;flex:0 1 auto!important;background:#ffffff;border-radius:18px!important;border:1px solid #cbd5e1;box-shadow:0 24px 60px -12px rgba(15,23,42,0.34),0 0 0 1px rgba(15,23,42,0.05);display:flex;flex-direction:column;overflow:hidden;font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;color:#0f172a;transition:width .18s ease,max-width .18s ease,max-height .18s ease;}',
      '.smyk261-dialog.expanded{width:min(1000px,95vw)!important;max-width:1000px;max-height:min(760px,89vh)!important;}',
      '.smyk261-hdr{background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#fff;padding:11px 15px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-shrink:0;}',
      '.smyk261-hdr-left{display:flex;align-items:center;gap:9px;min-width:0;flex-wrap:wrap;}',
      '.smyk261-hdr-title{font-size:14.5px;font-weight:800;letter-spacing:-0.01em;color:#fff;margin:0;white-space:nowrap;}',
      '.smyk261-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:700;line-height:1.35;white-space:nowrap;}',
      '.smyk261-chip-idle{background:rgba(251,191,36,0.2);color:#fde68a;border:1px solid rgba(251,191,36,0.4);}',
      '.smyk261-chip-urg{background:rgba(244,63,94,0.24);color:#fecdd3;border:1px solid rgba(251,113,133,0.4);}',
      '.smyk261-chip-ok{background:rgba(16,185,129,0.22);color:#a7f3d0;border:1px solid rgba(52,211,153,0.4);}',
      '.smyk261-hdr-btns{display:flex;align-items:center;gap:6px;flex-shrink:0;}',
      '.smyk261-hbtn{border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.09);color:#f8fafc;border-radius:9px;height:29px;padding:0 10px;font-size:11.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:4px;}',
      '.smyk261-hbtn:hover{background:rgba(255,255,255,0.18);}',
      '.smyk261-hbtn-close{background:#e11d48;border-color:#f43f5e;color:#fff;}',
      '.smyk261-hbtn-close:hover{background:#be123c;}',
      '.smyk261-subbar{background:#f8fafc;border-bottom:1px solid #e2e8f0;padding:7px 15px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-shrink:0;flex-wrap:wrap;}',
      '.smyk261-tabs{display:flex;align-items:center;gap:5px;flex-wrap:wrap;}',
      '.smyk261-fbtn{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;}',
      '.smyk261-fbtn.active{background:#0f172a;border-color:#0f172a;color:#fff;}',
      '.smyk261-body{flex:1 1 auto;overflow-y:auto;padding:11px 14px;display:flex;flex-direction:column;gap:8px;background:#ffffff;}',
      '.smyk261-act{border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:12px;transition:transform .1s ease,box-shadow .12s ease;}',
      '.smyk261-act:hover{box-shadow:0 4px 12px rgba(15,23,42,0.07);}',
      '.smyk261-act.RED{border-left:4px solid #e11d48;background:#fff1f2;border-color:#fecdd3;border-left-color:#e11d48;}',
      '.smyk261-act.YELLOW{border-left:4px solid #d97706;background:#fffbeb;border-color:#fde68a;border-left-color:#d97706;}',
      '.smyk261-act.GREEN{border-left:4px solid #059669;background:#f0fdf4;border-color:#bbf7d0;border-left-color:#059669;opacity:0.82;}',
      '.smyk261-act-main{min-width:0;flex:1 1 auto;}',
      '.smyk261-act-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;}',
      '.smyk261-rk{display:inline-flex;align-items:center;padding:1.5px 7px;border-radius:6px;font-size:10px;font-weight:800;letter-spacing:0.02em;}',
      '.smyk261-act.RED .smyk261-rk{background:#e11d48;color:#fff;}',
      '.smyk261-act.YELLOW .smyk261-rk{background:#d97706;color:#fff;}',
      '.smyk261-act.GREEN .smyk261-rk{background:#059669;color:#fff;}',
      '.smyk261-mbadge{display:inline-flex;align-items:center;padding:1.5px 7px;border-radius:6px;font-size:10.5px;font-weight:700;background:rgba(15,23,42,0.07);color:#1e293b;}',
      '.smyk261-act-title{font-size:13px;font-weight:800;color:#0f172a;line-height:1.3;}',
      '.smyk261-act-desc{font-size:11.5px;color:#475569;line-height:1.35;margin-top:2px;}',
      '.smyk261-act-cta{display:flex;align-items:center;gap:6px;flex-shrink:0;}',
      '.smyk261-go{border:none;border-radius:9px;padding:6.5px 11px;font-size:11.5px;font-weight:800;background:#0f172a;color:#fff;cursor:pointer;white-space:nowrap;}',
      '.smyk261-go:hover{background:#1e293b;}',
      '.smyk261-done{border:1px solid #86efac;border-radius:9px;padding:5.5px 9px;font-size:11px;font-weight:700;background:#dcfce7;color:#166534;cursor:pointer;white-space:nowrap;}',
      '.smyk261-done:hover{background:#bbf7d0;}',
      '.smyk261-ftr{background:#f8fafc;border-top:1px solid #e2e8f0;padding:9px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-shrink:0;flex-wrap:wrap;}',
      '.smyk261-pulse{font-size:11.5px;color:#334155;line-height:1.35;min-width:0;}',
      '.smyk261-pulse strong{color:#0f172a;font-weight:800;}',
      '.smyk261-expbtn{border:1px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:9px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;}',
      '.smyk261-expbtn:hover{background:#f1f5f9;}',
      '.smyk261-drawer{border-top:1px solid #e2e8f0;padding-top:10px;margin-top:4px;display:none;flex-direction:column;gap:10px;}',
      '.smyk261-drawer.open{display:flex;}',
      '.smyk261-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;}',
      '.smyk261-kpi{background:#f8fafc;border:1px solid #e2e8f0;border-radius:11px;padding:9px 11px;}',
      '.smyk261-kpi-l{font-size:10px;font-weight:700;text-transform:uppercase;color:#64748b;}',
      '.smyk261-kpi-v{font-size:16px;font-weight:800;margin-top:2px;font-variant-numeric:tabular-nums;}',
      '.smyk261-kpi-s{font-size:10.5px;color:#64748b;margin-top:2px;}',
      '.smyk261-tbl-wrap{max-height:220px;overflow:auto;border:1px solid #e2e8f0;border-radius:10px;}',
      '.smyk261-tbl{width:100%;border-collapse:collapse;font-size:11px;font-variant-numeric:tabular-nums;}',
      '.smyk261-tbl th{position:sticky;top:0;background:#f1f5f9;color:#334155;font-weight:800;padding:6px 8px;text-align:left;border-bottom:1px solid #cbd5e1;}',
      '.smyk261-tbl td{padding:5.5px 8px;border-bottom:1px solid #f1f5f9;}',
      '@media (max-width:640px){.smyk261-act{flex-direction:column;align-items:stretch;}.smyk261-act-cta{justify-content:flex-end;}}',
      '</style>'
    ].join('');

    var js = [
      '<script id="smykPriorityPopupV261Js">',
      '(function(){',
      '  if (window.__SMYK_PRIORITY_POPUP_V261__) return;',
      '  window.__SMYK_PRIORITY_POPUP_V261__ = true;',
      '',
      '  var POP_STATE = {',
      '    data: null,',
      '    loading: false,',
      '    filter: "ACTIVE",',
      '    viewRole: "AUTO",',
      '    expanded: false,',
      '    fromIdle: false,',
      '    upliftPct: 20,',
      '    incPct: 10,',
      '    lastFetchedAt: 0',
      '  };',
      '',
      '  function esc261(s) {',
      '    return String(s === null || s === undefined ? "" : s)',
      '      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");',
      '  }',
      '  function inr261(n) {',
      '    var v = Math.round(Number(n) || 0);',
      '    return (v < 0 ? "-Rs." : "Rs.") + Math.abs(v).toLocaleString("en-IN");',
      '  }',
      '  function getCreds261() {',
      '    try { if (window.state && window.state.creds && window.state.creds.email) return window.state.creds; } catch (_e) {}',
      '    try { var raw = localStorage.getItem("samyak_one_session_v59"); if (raw) return JSON.parse(raw); } catch (_e2) {}',
      '    return {};',
      '  }',
      '',
      '  window.closePriorityPopupV261 = function() {',
      '    var el = document.getElementById("smykGreenCommandModalV239");',
      '    if (el && el.parentNode) el.parentNode.removeChild(el);',
      '    var el2 = document.getElementById("smykGreenOverlayV239");',
      '    if (el2 && el2.parentNode) el2.parentNode.removeChild(el2);',
      '  };',
      '',
      '  function wrapForceClose261_() {',
      '    if (typeof window.forceCloseAllGreenCommandModals242 === "function" && !window.forceCloseAllGreenCommandModals242.__v261) {',
      '      var origFc = window.forceCloseAllGreenCommandModals242;',
      '      var wFc = function() {',
      '        try { origFc.apply(this, arguments); } catch (_e) {}',
      '        window.closePriorityPopupV261();',
      '      };',
      '      wFc.__v261 = true;',
      '      window.forceCloseAllGreenCommandModals242 = wFc;',
      '    }',
      '    window.closeGreenCommandV239 = window.forceCloseAllGreenCommandModals242 || window.closePriorityPopupV261;',
      '  }',
      '',
      '  window.smyk261RunAction = function(idx) {',
      '    var list = getActiveRoleList261_();',
      '    var it = list[idx];',
      '    if (!it) return;',
      '    if (window.closeGreenCommandV239) window.closeGreenCommandV239();',
      '    else window.closePriorityPopupV261();',
      '    setTimeout(function() {',
      '      try {',
      '        if (it.launcher === "FOUL_PLAY_MODAL" && typeof window.openFoulPlaySentinelModalV250 === "function") {',
      '          window.openFoulPlaySentinelModalV250(); return;',
      '        }',
      '        if (it.launcher === "ACCOUNTS_REVIEW_248") {',
      '          if (typeof window.switchWorkspace === "function") window.switchWorkspace("accounts");',
      '          if (typeof window.switchAccountsReviewMode248 === "function") { window.switchAccountsReviewMode248(); return; }',
      '        }',
      '        if (it.launcher === "PARTNER_OS_257" && typeof window.openSamyakPartnerOsModalV257 === "function") {',
      '          window.openSamyakPartnerOsModalV257("360"); return;',
      '        }',
      '        if (it.workspace && typeof window.switchWorkspace === "function") {',
      '          window.switchWorkspace(it.workspace);',
      '        }',
      '        if (it.subTab && typeof window.switchSubTab === "function") {',
      '          window.switchSubTab(it.subTab); return;',
      '        }',
      '        if (it.url) window.open(it.url, "_blank", "noopener");',
      '      } catch (_eNav) {}',
      '    }, 30);',
      '  };',
      '',
      '  window.smyk261MarkDone = function(actionId) {',
      '    if (!POP_STATE.data) return;',
      '    var lists = [POP_STATE.data.priorityActions, POP_STATE.data.founderActions, POP_STATE.data.staffActions];',
      '    var addedPts = 0;',
      '    for (var l = 0; l < lists.length; l++) {',
      '      var arr = lists[l];',
      '      if (!Array.isArray(arr)) continue;',
      '      for (var i = 0; i < arr.length; i++) {',
      '        if (arr[i].id === actionId && arr[i].status !== "GREEN") {',
      '          arr[i].status = "GREEN";',
      '          if (!addedPts) addedPts = Number(arr[i].pts || 15);',
      '        }',
      '      }',
      '      arr.sort(function(a, b) {',
      '        var sa = (a.status === "GREEN" ? -500 : 0) + Number(a.importance || 50);',
      '        var sb = (b.status === "GREEN" ? -500 : 0) + Number(b.importance || 50);',
      '        return sb - sa;',
      '      });',
      '      var rk = 0;',
      '      for (var j = 0; j < arr.length; j++) {',
      '        arr[j].priorityRank = (arr[j].status !== "GREEN") ? (++rk) : 0;',
      '      }',
      '    }',
      '    if (addedPts) POP_STATE.data.points = Number(POP_STATE.data.points || 0) + addedPts;',
      '    renderPopupContents261_();',
      '    try {',
      '      if (window.google && google.script && google.script.run) {',
      '        google.script.run.resolveGreenActionV239(getCreds261(), { actionId: actionId });',
      '      }',
      '    } catch (_eR) {}',
      '  };',
      '',
      '  window.smyk261SetFilter = function(f) { POP_STATE.filter = f; renderPopupContents261_(); };',
      '  window.smyk261ToggleRoleMode = function(m) { POP_STATE.viewRole = m; renderPopupContents261_(); };',
      '  window.smyk261ToggleExpand = function() {',
      '    POP_STATE.expanded = !POP_STATE.expanded;',
      '    renderPopupContents261_();',
      '  };',
      '  window.smyk261OnSlider = function(uVal, iVal) {',
      '    if (uVal !== null && uVal !== undefined) POP_STATE.upliftPct = Number(uVal);',
      '    if (iVal !== null && iVal !== undefined) POP_STATE.incPct = Number(iVal);',
      '    renderPopupContents261_();',
      '  };',
      '  window.smyk261SyncLive = function() { fetchPopupData261_(true); };',
      '',
      '  function getActiveRoleList261_() {',
      '    var d = POP_STATE.data;',
      '    if (!d) return [];',
      '    var showFounder = d.isAdmin && POP_STATE.viewRole !== "STAFF";',
      '    return showFounder ? (d.founderActions || d.priorityActions || []) : (d.staffActions || d.priorityActions || []);',
      '  }',
      '',
      '  function renderPopupContents261_() {',
      '    var card = document.getElementById("smykPriorityPopupCardV261");',
      '    if (!card) return;',
      '    card.className = "smyk261-dialog" + (POP_STATE.expanded ? " expanded" : "");',
      '',
      '    var d = POP_STATE.data;',
      '    if (!d) {',
      '      card.innerHTML =',
      '        "<div class=\\"smyk261-hdr\\"><div class=\\"smyk261-hdr-left\\"><h2 class=\\"smyk261-hdr-title\\">&#9889; Actions Needed Right Now</h2>" +',
      '        (POP_STATE.fromIdle ? "<span class=\\"smyk261-chip smyk261-chip-idle\\">Idle 5m Check-In</span>" : "") +',
      '        "</div><div class=\\"smyk261-hdr-btns\\"><button type=\\"button\\" class=\\"smyk261-hbtn smyk261-hbtn-close\\" onclick=\\"window.closeGreenCommandV239()\\">&#10005; Close</button></div></div>" +',
      '        "<div class=\\"smyk261-body\\" style=\\"padding:28px 20px;text-align:center;color:#475569;font-size:13px;font-weight:600;\\">Checking your highest-priority actions right now...</div>";',
      '      return;',
      '    }',
      '',
      '    var showFounder = d.isAdmin && POP_STATE.viewRole !== "STAFF";',
      '    var allItems = getActiveRoleList261_();',
      '    var redCnt = 0, yelCnt = 0, grnCnt = 0;',
      '    for (var i = 0; i < allItems.length; i++) {',
      '      if (allItems[i].status === "RED") redCnt++;',
      '      else if (allItems[i].status === "YELLOW") yelCnt++;',
      '      else grnCnt++;',
      '    }',
      '    var activeCnt = redCnt + yelCnt;',
      '    var urgBadge = redCnt > 0',
      '      ? "<span class=\\"smyk261-chip smyk261-chip-urg\\">" + redCnt + " Urgent &bull; " + activeCnt + " Open</span>"',
      '      : (activeCnt > 0',
      '          ? "<span class=\\"smyk261-chip smyk261-chip-idle\\">" + activeCnt + " Pending Today</span>"',
      '          : "<span class=\\"smyk261-chip smyk261-chip-ok\\">All Clear &bull; 100% Green</span>");',
      '',
      '    var roleSwitchHtml = d.isAdmin',
      '      ? "<button type=\\"button\\" class=\\"smyk261-hbtn\\" onclick=\\"window.smyk261ToggleRoleMode(\x27" + (showFounder ? "STAFF" : "FOUNDER") + "\x27)\\">" + (showFounder ? "Staff View" : "CMD View") + "</button>"',
      '      : "";',
      '',
      '    var visibleRows = [];',
      '    for (var r = 0; r < allItems.length; r++) {',
      '      var it = allItems[r];',
      '      if (POP_STATE.filter === "ACTIVE" && it.status === "GREEN" && activeCnt > 0) continue;',
      '      if (POP_STATE.filter === "RED" && it.status !== "RED") continue;',
      '      if (POP_STATE.filter === "DONE" && it.status !== "GREEN") continue;',
      '      visibleRows.push({ item: it, idx: r });',
      '    }',
      '',
      '    var rowsHtml = visibleRows.length ? visibleRows.map(function(entry) {',
      '      var it = entry.item;',
      '      var rkText = it.status === "GREEN" ? "DONE" : ("#" + (it.priorityRank || (entry.idx + 1)) + " " + (it.urgencyLabel || (it.status === "RED" ? "URGENT" : "TODAY")));',
      '      var mBadge = it.metricBadge ? "<span class=\\"smyk261-mbadge\\">" + esc261(it.metricBadge) + "</span>" : "";',
      '      var doneBtn = it.status !== "GREEN"',
      '        ? "<button type=\\"button\\" class=\\"smyk261-done\\" title=\\"Mark resolved (+Points)\\" onclick=\\"window.smyk261MarkDone(\x27" + esc261(it.id) + "\x27)\\">&#10003; Done</button>"',
      '        : "";',
      '      return "<div class=\\"smyk261-act " + esc261(it.status) + "\\">" +',
      '        "<div class=\\"smyk261-act-main\\">" +',
      '          "<div class=\\"smyk261-act-top\\"><span class=\\"smyk261-rk\\">" + esc261(rkText) + "</span>" + mBadge + "</div>" +',
      '          "<div class=\\"smyk261-act-title\\">" + esc261(it.title) + "</div>" +',
      '          "<div class=\\"smyk261-act-desc\\">" + esc261(it.desc) + "</div>" +',
      '        "</div>" +',
      '        "<div class=\\"smyk261-act-cta\\">" +',
      '          "<button type=\\"button\\" class=\\"smyk261-go\\" onclick=\\"window.smyk261RunAction(" + entry.idx + ")\\">" + esc261(it.actionLabel || "Take Action") + " &#8599;</button>" +',
      '          doneBtn +',
      '        "</div>" +',
      '      "</div>";',
      '    }).join("") : "<div style=\\"padding:22px;text-align:center;color:#059669;font-size:13px;font-weight:700;background:#f0fdf4;border-radius:12px;border:1px solid #bbf7d0;\\">&#10003; Zero pending items in this filter — you are all caught up!</div>";',
      '',
      '    var drawerHtml = "";',
      '    if (POP_STATE.expanded) {',
      '      if (showFounder && d.adminPayload && Array.isArray(d.adminPayload.branches)) {',
      '        var pm = d.adminPayload.proRataMeta || {};',
      '        var dDone = pm.proRataDays || Math.max(1, new Date().getDate());',
      '        var dTot = pm.daysInMonth || 31;',
      '        var liveCash27 = pm.totalLiveNewDueCash27 || d.adminPayload.branches.reduce(function(s, b){ return s + (Number(b.liveCash) || 0); }, 0);',
      '        var prCap27 = pm.totalProRataBenchmark27 || Math.round(6417688 * (dDone / dTot));',
      '        var netVsPr = liveCash27 - prCap27;',
      '        var pool10 = pm.totalProRataIncentivePool || 0;',
      '        var earnedCnt = pm.earnedHubsCount || 0;',
      '        var tblRows = d.adminPayload.branches.slice().sort(function(a, b){ return (Number(b.liveCash) || 0) - (Number(a.liveCash) || 0); }).map(function(b) {',
      '          var prB = b.proRataBenchmark || Math.round(b.benchmark * (dDone / dTot));',
      '          var surp = (Number(b.liveCash) || 0) - prB;',
      '          var inc10 = b.proRataIncentive10Pct !== undefined ? b.proRataIncentive10Pct : (surp > 0 ? Math.round(surp * (POP_STATE.incPct / 100)) : 0);',
      '          var stTxt = b.hisab > 0 ? "<span style=\\"color:#be123c;font-weight:700\\">HISAB " + inr261(b.hisab) + "</span>" : "<span style=\\"color:#059669;font-weight:700\\">HISAB Rs.0</span>";',
      '          return "<tr>" +',
      '            "<td style=\\"font-weight:700\\">" + esc261(b.name.replace("RJ - Jaipur - ", "")) + "</td>" +',
      '            "<td style=\\"text-align:right\\">" + inr261(b.benchmark) + "</td>" +',
      '            "<td style=\\"text-align:right\\">" + inr261(prB) + "</td>" +',
      '            "<td style=\\"text-align:right;font-weight:800;color:#1d4ed8\\">" + inr261(b.liveCash) + "</td>" +',
      '            "<td style=\\"text-align:right;color:" + (surp >= 0 ? "#059669" : "#dc2626") + ";font-weight:700\\">" + (surp >= 0 ? "+" : "") + inr261(surp) + "</td>" +',
      '            "<td style=\\"text-align:right;font-weight:800;color:#059669\\">" + inr261(inc10) + "</td>" +',
      '            "<td style=\\"text-align:center\\">" + stTxt + "</td>" +',
      '          "</tr>";',
      '        }).join("");',
      '        drawerHtml =',
      '          "<div class=\\"smyk261-drawer open\\">" +',
      '            "<div class=\\"smyk261-kpis\\">" +',
      '              "<div class=\\"smyk261-kpi\\"><div class=\\"smyk261-kpi-l\\">Live NEW+DUE (27 Hubs)</div><div class=\\"smyk261-kpi-v\\" style=\\"color:#1d4ed8\\">" + inr261(liveCash27) + "</div><div class=\\"smyk261-kpi-s\\">Full-Month Cap: Rs.64,17,688</div></div>" +',
      '              "<div class=\\"smyk261-kpi\\"><div class=\\"smyk261-kpi-l\\">Day " + dDone + "/" + dTot + " Pro-Rata Net</div><div class=\\"smyk261-kpi-v\\" style=\\"color:" + (netVsPr >= 0 ? "#059669" : "#e11d48") + "\\">" + (netVsPr >= 0 ? "+" : "") + inr261(netVsPr) + "</div><div class=\\"smyk261-kpi-s\\">Pro-Rata Cap: " + inr261(prCap27) + "</div></div>" +',
      '              "<div class=\\"smyk261-kpi\\"><div class=\\"smyk261-kpi-l\\">10% Profit Bonus Pool</div><div class=\\"smyk261-kpi-v\\" style=\\"color:#059669\\">" + inr261(pool10) + "</div><div class=\\"smyk261-kpi-s\\">" + earnedCnt + " of 27 Hubs Beating Pro-Rata</div></div>" +',
      '              "<div class=\\"smyk261-kpi\\"><div class=\\"smyk261-kpi-l\\">All-India NEW+DUE MTD</div><div class=\\"smyk261-kpi-v\\">" + inr261(pm.totalAllIndiaNewDueCash || liveCash27) + "</div><div class=\\"smyk261-kpi-s\\">Live 2026 Fees Form (NEW+DUE)</div></div>" +',
      '            "</div>" +',
      '            "<div class=\\"smyk261-tbl-wrap\\"><table class=\\"smyk261-tbl\\"><thead><tr><th>Hub (27 Active)</th><th style=\\"text-align:right\\">Month Cap</th><th style=\\"text-align:right\\">Pro-Rata Cap</th><th style=\\"text-align:right\\">NEW+DUE Cash</th><th style=\\"text-align:right\\">Pro-Rata Surplus</th><th style=\\"text-align:right\\">10% Pool</th><th style=\\"text-align:center\\">HISAB Gate</th></tr></thead><tbody>" + tblRows + "</tbody></table></div>" +',
      '          "</div>";',
      '      } else {',
      '        var ss = d.staffSummary || { branch: "My Branch", target: 350000, proRataTarget: 45000, cash: 0, roleShare: 0.40 };',
      '        var prPct = Math.round(((ss.cash || 0) / Math.max(1, ss.proRataTarget || ss.target)) * 100);',
      '        drawerHtml =',
      '          "<div class=\\"smyk261-drawer open\\">" +',
      '            "<div class=\\"smyk261-kpis\\">" +',
      '              "<div class=\\"smyk261-kpi\\"><div class=\\"smyk261-kpi-l\\">" + esc261(ss.branch || "Branch") + " Pro-Rata Pace</div><div class=\\"smyk261-kpi-v\\" style=\\"color:#1d4ed8\\">" + prPct + "%</div><div class=\\"smyk261-kpi-s\\">NEW + DUE Combined Progress</div></div>" +',
      '              "<div class=\\"smyk261-kpi\\"><div class=\\"smyk261-kpi-l\\">Role Bonus Split</div><div class=\\"smyk261-kpi-v\\" style=\\"color:#059669\\">" + Math.round((ss.roleShare || 0.40) * 100) + "% Share</div><div class=\\"smyk261-kpi-s\\">Of 10% Branch Pro-Rata Surplus</div></div>" +',
      '              "<div class=\\"smyk261-kpi\\"><div class=\\"smyk261-kpi-l\\">HISAB Bonus Gate</div><div class=\\"smyk261-kpi-v\\" style=\\"color:" + (ss.hisab === 0 ? "#059669" : "#d97706") + "\\">" + (ss.hisab === 0 ? "Unlocked (Rs.0)" : "Settle Pending") + "</div><div class=\\"smyk261-kpi-s\\">Keep Rs.0 for instant payout</div></div>" +',
      '            "</div>" +',
      '          "</div>";',
      '      }',
      '    }',
      '',
      '    var pulseHeadline = (d.compactPulse && d.compactPulse.headline) || "Top actions ranked strictly by immediate importance";',
      '    var pulseSub = (d.compactPulse && d.compactPulse.subline) || ("Green Points: " + (d.points || 0) + " pts");',
      '',
      '    card.innerHTML =',
      '      "<div class=\\"smyk261-hdr\\">" +',
      '        "<div class=\\"smyk261-hdr-left\\">" +',
      '          "<h2 class=\\"smyk261-hdr-title\\">&#9889; Actions Needed Right Now</h2>" +',
      '          (POP_STATE.fromIdle ? "<span class=\\"smyk261-chip smyk261-chip-idle\\">5m Idle Check-In</span>" : "") +',
      '          urgBadge +',
      '        "</div>" +',
      '        "<div class=\\"smyk261-hdr-btns\\">" +',
      '          roleSwitchHtml +',
      '          "<button type=\\"button\\" class=\\"smyk261-hbtn\\" onclick=\\"window.smyk261SyncLive()\\">" + (POP_STATE.loading ? "Syncing..." : "&#8635; Sync") + "</button>" +',
      '          "<button type=\\"button\\" class=\\"smyk261-hbtn smyk261-hbtn-close\\" onclick=\\"window.closeGreenCommandV239()\\">&#10005; Close</button>" +',
      '        "</div>" +',
      '      "</div>" +',
      '      "<div class=\\"smyk261-subbar\\">" +',
      '        "<div class=\\"smyk261-tabs\\">" +',
      '          "<button type=\\"button\\" class=\\"smyk261-fbtn" + (POP_STATE.filter === "ACTIVE" ? " active" : "") + "\\" onclick=\\"window.smyk261SetFilter(\x27ACTIVE\x27)\\">Priority Queue (" + activeCnt + ")</button>" +',
      '          "<button type=\\"button\\" class=\\"smyk261-fbtn" + (POP_STATE.filter === "RED" ? " active" : "") + "\\" onclick=\\"window.smyk261SetFilter(\x27RED\x27)\\">Urgent Only (" + redCnt + ")</button>" +',
      '          "<button type=\\"button\\" class=\\"smyk261-fbtn" + (POP_STATE.filter === "DONE" ? " active" : "") + "\\" onclick=\\"window.smyk261SetFilter(\x27DONE\x27)\\">Completed (" + grnCnt + ")</button>" +',
      '        "</div>" +',
      '        "<span style=\\"font-size:11px;font-weight:700;color:#64748b\\">Sorted #1 &rarr; #" + Math.max(1, activeCnt) + " by Importance &bull; " + (d.points || 0) + " pts</span>" +',
      '      "</div>" +',
      '      "<div class=\\"smyk261-body\\">" + rowsHtml + drawerHtml + "</div>" +',
      '      "<div class=\\"smyk261-ftr\\">" +',
      '        "<div class=\\"smyk261-pulse\\"><strong>" + esc261(pulseHeadline) + "</strong><div style=\\"font-size:10.5px;color:#64748b\\">" + esc261(pulseSub) + "</div></div>" +',
      '        "<button type=\\"button\\" class=\\"smyk261-expbtn\\" onclick=\\"window.smyk261ToggleExpand()\\">" + (POP_STATE.expanded ? "&#9652; Compact Popup" : "&#9662; Full Metrics &amp; Benchmarks") + "</button>" +',
      '      "</div>";',
      '  }',
      '',
      '  function fetchPopupData261_(forceNet) {',
      '    if (POP_STATE.loading) return;',
      '    if (!forceNet && POP_STATE.data && (Date.now() - POP_STATE.lastFetchedAt) < 90000) {',
      '      renderPopupContents261_();',
      '      return;',
      '    }',
      '    POP_STATE.loading = true;',
      '    renderPopupContents261_();',
      '    try {',
      '      if (window.google && google.script && google.script.run) {',
      '        google.script.run.withSuccessHandler(function(res) {',
      '          POP_STATE.loading = false;',
      '          if (res && res.ok) {',
      '            POP_STATE.data = res;',
      '            POP_STATE.lastFetchedAt = Date.now();',
      '          }',
      '          renderPopupContents261_();',
      '        }).withFailureHandler(function() {',
      '          POP_STATE.loading = false;',
      '          renderPopupContents261_();',
      '        }).getUnifiedDashboardDataV239(getCreds261());',
      '      } else {',
      '        POP_STATE.loading = false;',
      '      }',
      '    } catch (_eF) {',
      '      POP_STATE.loading = false;',
      '    }',
      '  }',
      '',
      '  function openCompactPriorityPopupV261_(opts) {',
      '    wrapForceClose261_();',
      '    var isIdle = Boolean(opts && opts.fromIdle5Min);',
      '    var isManual = Boolean(window.__smykManualTieClick2389 || (opts && opts.manual));',
      '    window.__smykManualTieClick2389 = false;',
      '    POP_STATE.fromIdle = isIdle;',
      '    if (isIdle) POP_STATE.expanded = false;',
      '',
      '    window.closePriorityPopupV261();',
      '    if (!document.body) return;',
      '',
      '    var ov = document.createElement("div");',
      '    ov.id = "smykGreenCommandModalV239";',
      '    ov.onclick = function(ev) {',
      '      if (ev && ev.target === ov) {',
      '        if (window.closeGreenCommandV239) window.closeGreenCommandV239();',
      '        else window.closePriorityPopupV261();',
      '      }',
      '    };',
      '    var card = document.createElement("div");',
      '    card.id = "smykPriorityPopupCardV261";',
      '    card.className = "smyk261-dialog" + (POP_STATE.expanded ? " expanded" : "");',
      '    ov.appendChild(card);',
      '    document.body.appendChild(ov);',
      '',
      '    renderPopupContents261_();',
      '    fetchPopupData261_(false);',
      '  }',
      '  openCompactPriorityPopupV261_._v2389Patched = true;',
      '  openCompactPriorityPopupV261_.__smyk261Compact = true;',
      '',
      '  function lockCompactPopupOverride261_() {',
      '    wrapForceClose261_();',
      '    if (window.openGreenCommandV239 !== openCompactPriorityPopupV261_) {',
      '      window.openGreenCommandV239 = openCompactPriorityPopupV261_;',
      '    }',
      '    var tie = document.getElementById("smykRightEdgeTieV239");',
      '    if (tie && !tie.__v261Labeled) {',
      '      tie.__v261Labeled = true;',
      '      tie.title = "Open Priority Actions Popup (Ranked by Importance)";',
      '      tie.onclick = function(ev) {',
      '        if (ev && ev.preventDefault) ev.preventDefault();',
      '        openCompactPriorityPopupV261_({ manual: true });',
      '      };',
      '    }',
      '  }',
      '',
      '  lockCompactPopupOverride261_();',
      '  setTimeout(lockCompactPopupOverride261_, 150);',
      '  setTimeout(lockCompactPopupOverride261_, 750);',
      '  setTimeout(lockCompactPopupOverride261_, 2200);',
      '  setInterval(lockCompactPopupOverride261_, 2000);',
      '',
      '  // Silent background warm 3.5s after login so popup opens in 0ms with live priority counts!',
      '  setTimeout(function() {',
      '    var cr = getCreds261();',
      '    if (cr && (cr.email || cr.sessionToken) && window.google && google.script && google.script.run) {',
      '      try {',
      '        google.script.run.withSuccessHandler(function(res) {',
      '          if (res && res.ok) { POP_STATE.data = res; POP_STATE.lastFetchedAt = Date.now(); }',
      '        }).getUnifiedDashboardDataV239(cr);',
      '      } catch (_eW) {}',
      '    }',
      '  }, 3500);',
      '})();',
      '<' + '/script>'
    ].join('\n');

    return '<!--SMYK_V261_READY-->\n' + css + '\n' + js;
  }

  function smyk261_injectCombinedClientAddons_(rawHtml) {
    var h = smyk257_injectIntoPortalHtml_(rawHtml);
    if (!h || h.indexOf('<!--SMYK_V261_READY-->') !== -1) return h;
    var addon261 = smyk261_buildCompactPopupClientHtml_();
    var idx = h.lastIndexOf('</body>');
    if (idx !== -1) return h.slice(0, idx) + addon261 + '\n' + h.slice(idx);
    return h + '\n' + addon261;
  }

  // 4. Auto-invalidate NEW+DUE & Priority Queue caches when forms submit
  ['submitSmartAdmissionEntry', 'submitUnrestrictedDueFeeEntry', 'submitSmartExpenseEntryV8'].forEach(function(fnNm) {
    if (typeof g[fnNm] === 'function' && !g[fnNm].__smyk261Invalidator) {
      g[fnNm] = (function(_origSubmit) {
        return function() {
          var res = _origSubmit.apply(this, arguments);
          smyk257_invalidateUnifiedNewDueCaches_();
          try { CacheService.getScriptCache().remove(SMYK_V261_ACT_CACHE_PREFIX_ + 'HUB_COUNTS'); } catch (_e) {}
          return res;
        };
      })(g[fnNm]);
      g[fnNm].__smyk261Invalidator = true;
    }
  });

  // 5. Hook cleanly into ALL shell pipelines (#37 V256 Compactor + #39 ZZZZ2 UltraSlim + Outer doGet Safety Net)
  if (typeof g.SMYK_V256_BOOT_CFG === 'object' && g.SMYK_V256_BOOT_CFG) {
    g.SMYK_V256_BOOT_CFG.SHELL_CACHE_KEY = SMYK_V257_CFG.SHELL_CACHE_KEY_V257;
    g.SMYK_V256_BOOT_CFG.VERSION = SMYK_V257_CFG.VERSION;
  }
  if (typeof g.__SMYK_V256_SHELL_RAM__ === 'object' && g.__SMYK_V256_SHELL_RAM__) {
    g.__SMYK_V256_SHELL_RAM__.tpl = '';
    g.__SMYK_V256_SHELL_RAM__.exp = 0;
  }

  if (typeof g.smyk256_compactNativeHtmlSafely_ === 'function' && !g.smyk256_compactNativeHtmlSafely_.__smyk261) {
    g.smyk256_compactNativeHtmlSafely_ = (function(_origCompact256) {
      return function(rawHtml) {
        return _origCompact256.call(this, smyk261_injectCombinedClientAddons_(rawHtml));
      };
    })(g.smyk256_compactNativeHtmlSafely_);
    g.smyk256_compactNativeHtmlSafely_.__smyk261 = true;
  }

  if (typeof g._smykPrevDoGetBeforeV258_ === 'function' && !g._smykPrevDoGetBeforeV258_.__smyk261) {
    g._smykPrevDoGetBeforeV258_ = (function(_origInner258) {
      return function(e) {
        var out = _origInner258.apply(this, arguments);
        if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
          var c = out.getContent();
          if (c && c.indexOf('<!DOCTYPE html') !== -1 && c.indexOf('<!--SMYK_V261_READY-->') === -1) {
            out.setContent(smyk261_injectCombinedClientAddons_(c));
          }
        }
        return out;
      };
    })(g._smykPrevDoGetBeforeV258_);
    g._smykPrevDoGetBeforeV258_.__smyk261 = true;
  }

  if (typeof g.doGet === 'function' && !g.doGet.__smyk261Outer) {
    g.doGet = (function(_origOuterDoGet) {
      return function(e) {
        var out = _origOuterDoGet.apply(this, arguments);
        if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
          var c = out.getContent();
          if (c && c.indexOf('<!DOCTYPE html') !== -1 && c.indexOf('id="otpStepCard"') === -1 && c.indexOf('<!--SMYK_V261_READY-->') === -1) {
            out.setContent(smyk261_injectCombinedClientAddons_(c));
          }
        }
        return out;
      };
    })(g.doGet);
    g.doGet.__smyk261Outer = true;
  }
})();

function smyk261_purgeAllShellAndSlimCaches_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  smyk257_invalidateUnifiedNewDueCaches_();
  try { CacheService.getScriptCache().remove('SMYK_PRIO_ACT_V261_HUB_COUNTS'); } catch (_e0) {}
  try { if (typeof g.smyk256_purgeLegacyBrokenAndStaleShellCaches_ === 'function') g.smyk256_purgeLegacyBrokenAndStaleShellCaches_(); } catch (_e1) {}
  try { if (typeof g.smyk258_clearSlimCaches_ === 'function') g.smyk258_clearSlimCaches_(); } catch (_e2) {}
  try {
    if (typeof g.bumpGenericSheetCacheEpochV159_ === 'function') g.bumpGenericSheetCacheEpochV159_();
    else CacheService.getScriptCache().put('SMYK_GEN_EPOCH_V159', String(Date.now()), 21600);
  } catch (_e3) {}
}

/**
 * 1-CLICK ACTIVATION RUNNER:
 * Paste at the bottom as File #43: ZZZZ_Z_SamyakPriorityPopupAndNewDueV261.gs,
 * run RUN_ONCE_ACTIVATE_PRIORITY_POPUP_V261() once, then deploy New Version.
 */
function RUN_ONCE_ACTIVATE_PRIORITY_POPUP_V261() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  smyk261_purgeAllShellAndSlimCaches_();

  var t0 = Date.now();
  var bundle = smyk257_getUnifiedNewDueBundleCached_(true);
  var dashFounder = g.getUnifiedDashboardDataV239({ email: 'mmittal2000@gmail.com', role: 'Admin' });
  var dataMs = Date.now() - t0;

  var t1 = Date.now();
  var shellOut = g.doGet({ parameter: {} });
  var html = (shellOut && typeof shellOut.getContent === 'function') ? shellOut.getContent() : '';
  var shellMs = Date.now() - t1;
  var utf8Bytes = Utilities.newBlob(html, 'text/html', 'portal_v261.html').getBytes().length;

  var pr = bundle.proRataIncentivesMaster.currentMonth;
  var topActions = (dashFounder && dashFounder.priorityActions) ? dashFounder.priorityActions.slice(0, 4).map(function(a) {
    return '#' + (a.priorityRank || '-') + ' [' + a.status + ' / imp=' + a.importance + '] ' + a.title + ' (' + a.metricBadge + ')';
  }) : [];

  var report = {
    ok: Boolean(
      bundle &&
      bundle.metricMode === 'NEW_PLUS_DUE_UNIFIED_V257' &&
      html.indexOf('<!--SMYK_V261_READY-->') !== -1 &&
      html.indexOf('smykPriorityPopupV261Css') !== -1 &&
      utf8Bytes < 5000000
    ),
    version: SMYK_V257_CFG.VERSION,
    popupMode: 'COMPACT_CENTERED_660PX_ACTIONS_FIRST',
    topPriorityActionsNow: topActions,
    brandOwned27LiveNewDueCashRs: pr._totalMtdCash27,
    brandOwned27ProRataBenchmarkRs: pr._totalProRataBench27,
    proRata10PctIncentivePoolRs: pr.totalIncentive,
    nativeHtmlUtf8Bytes: utf8Bytes,
    nativeHtmlMiB: Math.round((utf8Bytes / (1024 * 1024)) * 1000) / 1000,
    dataBuildMs: dataMs,
    shellBuildMs: shellMs
  };
  Logger.log('=== SAMYAK v26.1 COMPACT PRIORITY POPUP + UNIFIED NEW+DUE ACTIVE ===\n' + JSON.stringify(report, null, 2));
  return report;
}

function RUN_ONCE_ACTIVATE_UNIFIED_NEW_DUE_PRORATA_V257() {
  return RUN_ONCE_ACTIVATE_PRIORITY_POPUP_V261();
}
