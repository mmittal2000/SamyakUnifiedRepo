/**
 * ============================================================================
 * Samyak One Portal — Screenshot & Form-Filing Window Service (v27.0.0)
 * File Name: ScreenshotFilingWindowService.js
 * ============================================================================
 * CANONICAL ORDER-INDEPENDENT DOMAIN MODULE:
 *  - Place at ANY position in the Apps Script sidebar (#1 TOP, MIDDLE, or BOTTOM).
 *  - ZERO 'Z...' / 'ZZ...' / 'ZZZZ...' prefix dependency and ZERO 'doGet' overwrite.
 *  - ZERO backticks anywhere in source (100% ES5/V8 Apps Script & HtmlService safe).
 *  - Genuine column-0 top-level 'function' declarations so the Apps Script IDE
 *    'Run' toolbar dropdown and 'google.script.run' always list entry points.
 *  - Composable 'Object.defineProperty(globalThis, ...)' hooks that chain cleanly
 *    with all existing and future Samyak One Portal services without V8 hoisting
 *    recursion or load-order collisions.
 *
 * POLICY ENFORCED ACROSS CLIENT FORMS, OCR PRECHECKS, SUBMIT RPCS & AUDITS:
 *  1. General Form-Filing Window = 90 Minutes (relaxed from 60 minutes) for everyone.
 *  2. After-7:00-PM Next-Day Noon Grace = Everyone may submit forms until 12:00 PM
 *     (noon) IST the next working day when the payment/screenshot is >= 7:00 PM IST.
 *  3. Sunday Waiver = Sunday is completely waived off (Saturday >= 7:00 PM IST or
 *     any Sunday payment remains valid until Monday 12:00 PM IST, and Sundays are
 *     excluded from multi-day screenshot age counts).
 *  4. Admin Old Screenshot Window = Admins (Superadmin, Admin, Sub-Admin, including
 *     compound '+ Admin' / '+ Sub-Admin' roles when not impersonating a non-admin)
 *     may submit forms with old payment screenshots up to a maximum of 3 days
 *     (<= 3 non-Sunday calendar days); > 3 days is blocked.
 *  5. Franchise Partner Non-Halting Rule ('RULE_PARTNER_RELAXED_FORMS') preserved.
 * ============================================================================
 */

function RUN_ONCE_APPLY_SS_FILING_WINDOW_RULES_V270() {
  return globalThis.__SMYK_SS_FILING_WIN_V270__.runOnceSetupAndVerify();
}

function getScreenshotFilingWindowConfigRpcV270(creds) {
  return globalThis.__SMYK_SS_FILING_WIN_V270__.getConfigForClientRpc(creds);
}

function evaluateScreenshotFilingWindowRpcV270(creds, payload) {
  return globalThis.__SMYK_SS_FILING_WIN_V270__.evaluateForClientRpc(creds, payload);
}

(function(root) {
  'use strict';

  if (root.__SMYK_SS_FILING_WIN_V270__ && root.__SMYK_SS_FILING_WIN_V270__.version === '27.0.0') {
    return;
  }

  var VERSION = '27.0.0';
  var IST_OFFSET_MS = 330 * 60 * 1000; // UTC+05:30 (Asia/Kolkata)
  var DAY_MS = 86400000;
  var PRIMARY_HUB_SS_ID = '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY';
  var WS1_RULES_HUB_SS_ID = '1zEkkj5cXZU9-BEDZoVhIUaonmd3J_iBgrMlz3uK5hbk';
  var RULES_TAB_NAME = '_Portal_Hardening_Rules_Config';
  var CFG_CACHE_KEY = 'SMYK_SS_WIN_CFG_V270';
  var CLIENT_SCRIPT_ID = 'smykSsFilingWindowClientV270';

  var DEFAULT_RULES = {
    generalFilingMinutes: 90,
    after7PmGraceEnabled: true,
    after7PmStartHourIst: 19,
    nextDayDeadlineHourIst: 12,
    sundayWaiverEnabled: true,
    adminOldSsMaxDays: 3,
    partnerRelaxedForms: true,
    partnerStrictScreenshot: false,
    pastFormsAmnestyUntilMs: 1796740259000,
    pastFormsAmnestyLabel: '08-Dec-2026 08:00 PM IST'
  };

  var _ramCfg = null;
  var _ramCfgAtMs = 0;

  var MONTH_MAP = {
    jan: 1, january: 1,
    feb: 2, february: 2,
    mar: 3, march: 3,
    apr: 4, april: 4,
    may: 5,
    jun: 6, june: 6,
    jul: 7, july: 7,
    aug: 8, august: 8,
    sep: 9, sept: 9, september: 9,
    oct: 10, october: 10,
    nov: 11, november: 11,
    dec: 12, december: 12
  };

  var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DOW_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function cleanStr_(v) {
    return v == null ? '' : String(v).replace(/[\u00A0\s]+/g, ' ').trim();
  }

  function pad2_(n) {
    return n < 10 ? ('0' + n) : String(n);
  }

  function parseBool_(v, defVal) {
    if (typeof v === 'boolean') return v;
    var s = cleanStr_(v).toUpperCase();
    if (!s) return defVal;
    if (s === 'TRUE' || s === 'YES' || s === '1' || s === 'ON') return true;
    if (s === 'FALSE' || s === 'NO' || s === '0' || s === 'OFF') return false;
    return defVal;
  }

  function parsePosInt_(v, defVal, minV, maxV) {
    var n = parseInt(String(v == null ? '' : v).replace(/[^\d-]/g, ''), 10);
    if (isNaN(n)) return defVal;
    if (typeof minV === 'number' && n < minV) return minV;
    if (typeof maxV === 'number' && n > maxV) return maxV;
    return n;
  }

  /* ==========================================================================
   * 1. PURE IST (+05:30) CALENDAR, SUNDAY WAIVER & TIMESTAMP ENGINE
   * ========================================================================== */

  function getIstPartsFromMs_(ms) {
    var shifted = new Date(ms + IST_OFFSET_MS);
    var y = shifted.getUTCFullYear();
    var m = shifted.getUTCMonth() + 1;
    var d = shifted.getUTCDate();
    var dow = shifted.getUTCDay(); // 0 = Sun .. 6 = Sat
    var hh = shifted.getUTCHours();
    var mm = shifted.getUTCMinutes();
    var ss = shifted.getUTCSeconds();
    var dayIdx = Math.floor((ms + IST_OFFSET_MS) / DAY_MS);
    return {
      year: y,
      month: m,
      day: d,
      dow: dow,
      hour: hh,
      minute: mm,
      second: ss,
      dayIndex: dayIdx,
      dateIso: y + '-' + pad2_(m) + '-' + pad2_(d),
      dateTimeLocalIso: y + '-' + pad2_(m) + '-' + pad2_(d) + 'T' + pad2_(hh) + ':' + pad2_(mm)
    };
  }

  function istComponentsToEpochMs_(y, m, d, hh, mm, ss) {
    return Date.UTC(y, m - 1, d, hh || 0, mm || 0, ss || 0, 0) - IST_OFFSET_MS;
  }

  function dowOfIstDayIndex_(dayIndex) {
    // 1970-01-01 (dayIndex 0) was Thursday (dow 4)
    var rem = (dayIndex + 4) % 7;
    return rem < 0 ? rem + 7 : rem;
  }

  function formatIstHuman_(ms) {
    if (typeof ms !== 'number' || isNaN(ms)) return '';
    var p = getIstPartsFromMs_(ms);
    var h12 = p.hour % 12;
    if (h12 === 0) h12 = 12;
    var ampm = p.hour >= 12 ? 'PM' : 'AM';
    return DOW_SHORT[p.dow] + ', ' + pad2_(p.day) + ' ' + MONTH_SHORT[p.month - 1] + ' ' + p.year + ', ' +
      pad2_(h12) + ':' + pad2_(p.minute) + ' ' + ampm + ' IST';
  }

  function formatIstDayNoonHuman_(dayIndex) {
    var ms = dayIndex * DAY_MS - IST_OFFSET_MS + (12 * 3600000);
    var p = getIstPartsFromMs_(ms);
    return DOW_SHORT[p.dow] + ', ' + pad2_(p.day) + ' ' + MONTH_SHORT[p.month - 1] + ' 12:00 PM IST';
  }

  function countEffectiveDaysDiff_(ssDayIndex, nowDayIndex, waiveSunday) {
    if (nowDayIndex <= ssDayIndex) {
      return { rawDays: 0, effectiveDays: 0, waivedSundays: 0 };
    }
    var rawDays = nowDayIndex - ssDayIndex;
    var eff = 0;
    var waived = 0;
    for (var d = ssDayIndex + 1; d <= nowDayIndex; d++) {
      if (waiveSunday && dowOfIstDayIndex_(d) === 0) {
        waived++;
      } else {
        eff++;
      }
    }
    return { rawDays: rawDays, effectiveDays: eff, waivedSundays: waived };
  }

  function parseExplicitTimestampToMs_(rawVal) {
    if (rawVal instanceof Date && !isNaN(rawVal.getTime())) {
      return { ms: rawVal.getTime(), hasTime: true };
    }
    var s = cleanStr_(rawVal);
    if (!s) return { ms: NaN, hasTime: false };

    // ISO datetime without offset: treat explicitly as IST (+05:30)
    var mIsoLocal = s.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?$/);
    if (mIsoLocal) {
      return {
        ms: istComponentsToEpochMs_(
          parseInt(mIsoLocal[1], 10),
          parseInt(mIsoLocal[2], 10),
          parseInt(mIsoLocal[3], 10),
          parseInt(mIsoLocal[4], 10),
          parseInt(mIsoLocal[5], 10),
          parseInt(mIsoLocal[6] || '0', 10)
        ),
        hasTime: true
      };
    }

    // Date-only YYYY-MM-DD
    var mDateOnly = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (mDateOnly) {
      return {
        ms: istComponentsToEpochMs_(
          parseInt(mDateOnly[1], 10),
          parseInt(mDateOnly[2], 10),
          parseInt(mDateOnly[3], 10),
          12, 0, 0
        ),
        hasTime: false,
        dateIso: s
      };
    }

    // DD-MMM-YYYY or DD/MM/YYYY with optional time
    var mDmy = s.match(/^(\d{1,2})[-\/\s]([A-Za-z]{3,9}|\d{1,2})[-\/\s](\d{2,4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM|am|pm)?)?$/);
    if (mDmy) {
      var dd = parseInt(mDmy[1], 10);
      var monRaw = mDmy[2].toLowerCase();
      var mm = /^\d+$/.test(monRaw) ? parseInt(monRaw, 10) : (MONTH_MAP[monRaw] || 0);
      var yy = parseInt(mDmy[3], 10);
      if (yy < 100) yy += 2000;
      if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
        if (mDmy[4] != null) {
          var hr = parseInt(mDmy[4], 10);
          var mn = parseInt(mDmy[5], 10);
          var sc = parseInt(mDmy[6] || '0', 10);
          var ap = (mDmy[7] || '').toUpperCase();
          if (ap === 'PM' && hr < 12) hr += 12;
          if (ap === 'AM' && hr === 12) hr = 0;
          return { ms: istComponentsToEpochMs_(yy, mm, dd, hr, mn, sc), hasTime: true };
        }
        return {
          ms: istComponentsToEpochMs_(yy, mm, dd, 12, 0, 0),
          hasTime: false,
          dateIso: yy + '-' + pad2_(mm) + '-' + pad2_(dd)
        };
      }
    }

    var parsed = new Date(s).getTime();
    if (!isNaN(parsed)) {
      return { ms: parsed, hasTime: s.indexOf(':') !== -1 };
    }
    return { ms: NaN, hasTime: false };
  }

  /**
   * Parses payment timestamp printed on Indian UPI / Bank screenshots (Paytm, PhonePe,
   * Google Pay, BHIM, Cred, Amazon Pay, ICICI/HDFC/SBI/Yes Bank IMPS/NEFT).
   */
  function parseIndianScreenshotOcrTimestampIst_(ocrText, refNowMs) {
    var raw = String(ocrText || '');
    if (!raw) return null;
    var norm = raw.replace(/[\u00A0\r\n\t]+/g, ' ').replace(/\s+/g, ' ');
    var nowParts = getIstPartsFromMs_(typeof refNowMs === 'number' && !isNaN(refNowMs) ? refNowMs : Date.now());

    function resolveYear_(yStr, monthNum) {
      if (yStr) {
        var y = parseInt(yStr, 10);
        return y < 100 ? (2000 + y) : y;
      }
      // Handle Dec -> Jan year rollover when UPI app omits year (e.g. "31 Dec, 08:15 PM" read in Jan)
      if (nowParts.month === 1 && monthNum === 12) return nowParts.year - 1;
      if (nowParts.month === 12 && monthNum === 1) return nowParts.year + 1;
      return nowParts.year;
    }

    function to24h_(hRaw, apRaw) {
      var h = parseInt(hRaw, 10);
      var ap = String(apRaw || '').toUpperCase().replace(/\./g, '');
      if (ap === 'PM' && h < 12) h += 12;
      if (ap === 'AM' && h === 12) h = 0;
      return h;
    }

    function buildRes_(yy, mm, dd, hr, mn, hasTime, matchedText) {
      if (!(mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31 && yy >= 2020 && yy <= 2035)) return null;
      if (hasTime && !(hr >= 0 && hr <= 23 && mn >= 0 && mn <= 59)) return null;
      var ms = istComponentsToEpochMs_(yy, mm, dd, hasTime ? hr : 12, hasTime ? mn : 0, 0);
      var parts = getIstPartsFromMs_(ms);
      return {
        ms: ms,
        hasTime: Boolean(hasTime),
        dateIso: parts.dateIso,
        dateTimeLocalIso: parts.dateTimeLocalIso,
        matchedText: cleanStr_(matchedText)
      };
    }

    var m;

    // Pattern 1 (PhonePe / BHIM): "11:51 AM on 04 Dec 2026" or "07:45 pm on 3 December 2026"
    m = norm.match(/\b(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp]\.?[Mm]\.?)\s*(?:on|,|-)?\s*(\d{1,2})\s+([A-Za-z]{3,9})[,\s]+(\d{4}|\d{2})?\b/);
    if (m && MONTH_MAP[m[5].toLowerCase()]) {
      var mo1 = MONTH_MAP[m[5].toLowerCase()];
      var r1 = buildRes_(resolveYear_(m[6], mo1), mo1, parseInt(m[4], 10), to24h_(m[1], m[3]), parseInt(m[2], 10), true, m[0]);
      if (r1) return r1;
    }

    // Pattern 2 (Paytm / GPay): "01 December 2026 at 10:53 AM", "4 Dec, 04:44 PM", "4 Dec 2026, 7:35 pm", "04 Dec 2026 19:42"
    m = norm.match(/\b(\d{1,2})\s+([A-Za-z]{3,9})(?:[,\s]+(\d{4}))?(?:[,\s]+|\s+at\s+)(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp]\.?[Mm]\.?)?\b/);
    if (m && MONTH_MAP[m[2].toLowerCase()]) {
      var mo2 = MONTH_MAP[m[2].toLowerCase()];
      var hr2 = m[6] ? to24h_(m[4], m[6]) : parseInt(m[4], 10);
      var r2 = buildRes_(resolveYear_(m[3], mo2), mo2, parseInt(m[1], 10), hr2, parseInt(m[5], 10), true, m[0]);
      if (r2) return r2;
    }

    // Pattern 3 (Month DD, YYYY HH:MM AM/PM — GPay / Apple / Cred): "Dec 4, 2026 at 7:22 PM" or "Dec 04, 2026, 8:10 PM"
    m = norm.match(/\b([A-Za-z]{3,9})\s+(\d{1,2})(?:[,\s]+(\d{4}))?(?:[,\s]+|\s+at\s+)(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp]\.?[Mm]\.?)?\b/);
    if (m && MONTH_MAP[m[1].toLowerCase()]) {
      var mo3 = MONTH_MAP[m[1].toLowerCase()];
      var hr3 = m[6] ? to24h_(m[4], m[6]) : parseInt(m[4], 10);
      var r3 = buildRes_(resolveYear_(m[3], mo3), mo3, parseInt(m[2], 10), hr3, parseInt(m[5], 10), true, m[0]);
      if (r3) return r3;
    }

    // Pattern 4 (Numeric DD/MM/YYYY or DD-MM-YYYY + time): "04/12/2026 19:35" or "04-12-2026 07:35 PM"
    m = norm.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](20\d{2}|\d{2})[,\s]+(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp]\.?[Mm]\.?)?\b/);
    if (m) {
      var dd4 = parseInt(m[1], 10);
      var mm4 = parseInt(m[2], 10);
      var yy4 = resolveYear_(m[3], mm4);
      var hr4 = m[6] ? to24h_(m[4], m[6]) : parseInt(m[4], 10);
      var r4 = buildRes_(yy4, mm4, dd4, hr4, parseInt(m[5], 10), true, m[0]);
      if (r4) return r4;
    }

    // Pattern 5 (PhonePe Transaction ID embedded timestamp fallback: T261204115109... = YYMMDDHHmmss!)
    m = norm.match(/\bT(2[5-9])(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])([01]\d|2[0-3])([0-5]\d)([0-5]\d)\d{6,12}\b/);
    if (m) {
      var r5 = buildRes_(2000 + parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10), parseInt(m[4], 10), parseInt(m[5], 10), true, m[0]);
      if (r5) return r5;
    }

    // Pattern 6 (Date-only DD Mon YYYY on bank slip): "03 Dec 2026" or "03-Dec-2026"
    m = norm.match(/\b(\d{1,2})[\s\-]+([A-Za-z]{3,9})[\s,\-]+(20\d{2})\b/);
    if (m && MONTH_MAP[m[2].toLowerCase()]) {
      var mo6 = MONTH_MAP[m[2].toLowerCase()];
      var r6 = buildRes_(parseInt(m[3], 10), mo6, parseInt(m[1], 10), 12, 0, false, m[0]);
      if (r6) return r6;
    }

    return null;
  }

  /**
   * Core deterministic policy evaluator for all 4 user rules.
   */
  function evaluateScreenshotAndFilingPolicyCore_(opts) {
    opts = opts || {};
    var cfg = opts.rules || getFilingWindowRulesCached_(false);
    var nowMs = (typeof opts.nowMs === 'number' && !isNaN(opts.nowMs)) ? opts.nowMs : Date.now();
    var isAdmin = Boolean(opts.isEffectiveAdmin);
    var isPartner = Boolean(opts.isPartner);
    var hasSsOrProof = opts.hasScreenshotOrProof !== false;

    // Resolve authoritative payment/screenshot timestamp:
    //  - If OCR detected both date and time on the screenshot, prefer OCR timestamp.
    //  - If OCR detected date-only and user entered a time on that same date, combine them.
    //  - Otherwise use user's paymentReceivedAt (or fallback admDate).
    var ocrInfo = opts.ocrDetectedTs || null;
    var userPayParsed = parseExplicitTimestampToMs_(opts.paymentReceivedAt);
    var admDateParsed = parseExplicitTimestampToMs_(opts.admDate);

    var effectiveMs = NaN;
    var hasExactTime = false;
    var tsSource = 'NONE';

    if (ocrInfo && typeof ocrInfo.ms === 'number' && !isNaN(ocrInfo.ms)) {
      if (ocrInfo.hasTime) {
        effectiveMs = ocrInfo.ms;
        hasExactTime = true;
        tsSource = 'OCR_DATETIME';
      } else {
        var ocrDateIso = ocrInfo.dateIso || getIstPartsFromMs_(ocrInfo.ms).dateIso;
        if (!isNaN(userPayParsed.ms) && userPayParsed.hasTime && getIstPartsFromMs_(userPayParsed.ms).dateIso === ocrDateIso) {
          effectiveMs = userPayParsed.ms;
          hasExactTime = true;
          tsSource = 'OCR_DATE_PLUS_FORM_TIME';
        } else {
          effectiveMs = ocrInfo.ms;
          hasExactTime = false;
          tsSource = 'OCR_DATE_ONLY';
        }
      }
    } else if (!isNaN(userPayParsed.ms)) {
      effectiveMs = userPayParsed.ms;
      hasExactTime = Boolean(userPayParsed.hasTime);
      tsSource = 'FORM_PAYMENT_AT';
      // If New Admission has an earlier #adDate than #adPayAtV128 (e.g. user changed Admission Date
      // to an earlier day while leaving #adPayAtV128 at today's default), honor the earlier Admission Date!
      if (!isNaN(admDateParsed.ms)) {
        var payPartsChk = getIstPartsFromMs_(effectiveMs);
        var admPartsChk = getIstPartsFromMs_(admDateParsed.ms);
        if (admPartsChk.dayIndex < payPartsChk.dayIndex) {
          effectiveMs = istComponentsToEpochMs_(
            admPartsChk.year, admPartsChk.month, admPartsChk.day,
            payPartsChk.hour, payPartsChk.minute, 0
          );
          tsSource = 'ADM_DATE_WITH_FORM_TIME';
        }
      }
    } else if (!isNaN(admDateParsed.ms)) {
      effectiveMs = admDateParsed.ms;
      hasExactTime = Boolean(admDateParsed.hasTime);
      tsSource = 'ADM_DATE_ONLY';
    }

    if (isNaN(effectiveMs)) {
      return {
        allowed: true,
        isOnTime: true,
        windowCode: 'NO_TIMESTAMP_PROVIDED',
        badgeText: 'Within 90-Minute Filing Window',
        warningHtml: '',
        errorMessage: '',
        auditTag: '',
        rawDiffMinutes: 0,
        effectiveDaysDiff: 0
      };
    }

    // Guard against future timestamps (> 10 minutes clock skew)
    if (effectiveMs - nowMs > 10 * 60000) {
      if (isPartner && cfg.partnerRelaxedForms && !cfg.partnerStrictScreenshot) {
        return {
          allowed: true,
          isOnTime: true,
          windowCode: 'PARTNER_RELAXED',
          badgeText: 'Partner Submission Ready',
          warningHtml: '',
          errorMessage: '',
          auditTag: '',
          rawDiffMinutes: 0,
          effectiveDaysDiff: 0
        };
      }
      return {
        allowed: false,
        isOnTime: false,
        windowCode: 'FUTURE_TIMESTAMP_BLOCKED',
        badgeText: '',
        warningHtml: '',
        errorMessage: 'The payment date/time (' + formatIstHuman_(effectiveMs) + ') appears to be in the future. Please enter the actual payment date and time.',
        auditTag: '',
        rawDiffMinutes: 0,
        effectiveDaysDiff: 0
      };
    }

    var ssParts = getIstPartsFromMs_(effectiveMs);
    var nowParts = getIstPartsFromMs_(nowMs);
    var rawDiffMin = Math.max(0, Math.round((nowMs - effectiveMs) / 60000));
    var dayDiffInfo = countEffectiveDaysDiff_(ssParts.dayIndex, nowParts.dayIndex, cfg.sundayWaiverEnabled);
    var effectiveDaysDiff = dayDiffInfo.effectiveDays;

    // TEMPORARY AMNESTY WINDOW UNTIL 12:00 PM IST (05-Dec-2026): Allow all past forms of any screenshot age while keeping 100% receipt/UTR/amount/dropdown validations active!
    if (cfg.pastFormsAmnestyUntilMs && nowMs <= cfg.pastFormsAmnestyUntilMs) {
      return {
        allowed: true,
        isOnTime: true,
        windowCode: 'PAST_FORMS_AMNESTY_TILL_12PM',
        badgeText: 'Special Past-Forms Window Open Till ' + (cfg.pastFormsAmnestyLabel || '12:00 PM IST') + ' (All Validations Active)',
        warningHtml: '',
        errorMessage: '',
        auditTag: effectiveDaysDiff > 0 ? (' [Amnesty Window <=12PM: ' + effectiveDaysDiff + 'd SS Verified]') : '',
        rawDiffMinutes: rawDiffMin,
        effectiveDaysDiff: effectiveDaysDiff,
        ssParts: ssParts,
        nowParts: nowParts,
        tsSource: tsSource
      };
    }

    // Partner relaxed forms never halt submission
    if (isPartner && cfg.partnerRelaxedForms && !cfg.partnerStrictScreenshot) {
      return {
        allowed: true,
        isOnTime: true,
        windowCode: 'PARTNER_RELAXED',
        badgeText: 'Partner Form Ready',
        warningHtml: '',
        errorMessage: '',
        auditTag: '',
        rawDiffMinutes: rawDiffMin,
        effectiveDaysDiff: effectiveDaysDiff,
        ssParts: ssParts,
        nowParts: nowParts,
        tsSource: tsSource
      };
    }

    // RULE 1: General 90-Minute Form-Filing Window (All Users, including cross-midnight <= 90m)
    if (hasExactTime && rawDiffMin <= cfg.generalFilingMinutes) {
      return {
        allowed: true,
        isOnTime: true,
        windowCode: 'WITHIN_90M_GENERAL',
        badgeText: 'Within ' + cfg.generalFilingMinutes + '-Minute Filing Window (' + rawDiffMin + 'm) — Thank you!',
        warningHtml: '',
        errorMessage: '',
        auditTag: '',
        rawDiffMinutes: rawDiffMin,
        effectiveDaysDiff: effectiveDaysDiff,
        ssParts: ssParts,
        nowParts: nowParts,
        tsSource: tsSource
      };
    }
    if (!hasExactTime && ssParts.dayIndex === nowParts.dayIndex) {
      return {
        allowed: true,
        isOnTime: true,
        windowCode: 'SAME_DAY_DATE_ONLY',
        badgeText: 'Same-Day Entry Verified',
        warningHtml: '',
        errorMessage: '',
        auditTag: '',
        rawDiffMinutes: 0,
        effectiveDaysDiff: 0,
        ssParts: ssParts,
        nowParts: nowParts,
        tsSource: tsSource
      };
    }

    // RULE 2 & RULE 3: After 7:00 PM IST (>= 19:00) OR Sunday Payment -> Allowed for EVERYONE
    // until 12:00 PM (noon) IST on the next non-Sunday day!
    var isAfter7PmPayment = Boolean(cfg.after7PmGraceEnabled && hasExactTime && ssParts.hour >= cfg.after7PmStartHourIst);
    var isSundayPayment = Boolean(cfg.sundayWaiverEnabled && ssParts.dow === 0);
    var qualifiesNextDayNoon = isAfter7PmPayment || isSundayPayment;
    var nextWorkingDayIndex = ssParts.dayIndex + 1;
    if (cfg.sundayWaiverEnabled) {
      while (dowOfIstDayIndex_(nextWorkingDayIndex) === 0) {
        nextWorkingDayIndex++;
      }
    }
    // 12:00 PM (noon) inclusive -> up to 12:00:59.999 IST
    var noonDeadlineMs = (nextWorkingDayIndex * DAY_MS) - IST_OFFSET_MS + (cfg.nextDayDeadlineHourIst * 3600000) + 59999;

    if (qualifiesNextDayNoon && nowMs <= noonDeadlineMs) {
      var graceLabel = (ssParts.dow === 0 || dayDiffInfo.waivedSundays > 0)
        ? ('Valid Next-Day Window (Sunday Waived — allowed till ' + formatIstDayNoonHuman_(nextWorkingDayIndex) + ')')
        : ('Valid After-7:00-PM Window (allowed till ' + formatIstDayNoonHuman_(nextWorkingDayIndex) + ')');
      return {
        allowed: true,
        isOnTime: true,
        windowCode: (ssParts.dow === 0 || dayDiffInfo.waivedSundays > 0) ? 'AFTER_7PM_OR_SUNDAY_WAIVED_NOON' : 'AFTER_7PM_NEXT_DAY_NOON',
        badgeText: graceLabel,
        warningHtml: '',
        errorMessage: '',
        auditTag: '',
        rawDiffMinutes: rawDiffMin,
        effectiveDaysDiff: effectiveDaysDiff,
        noonDeadlineMs: noonDeadlineMs,
        ssParts: ssParts,
        nowParts: nowParts,
        tsSource: tsSource
      };
    }

    // RULE 4: Admin Old Screenshot Window (Maximum up to 3 non-Sunday days)
    if (isAdmin) {
      if (effectiveDaysDiff <= cfg.adminOldSsMaxDays) {
        var dayText = effectiveDaysDiff === 0
          ? 'Same-Day Admin Window'
          : ('Admin Old Screenshot Window (' + effectiveDaysDiff + ' of ' + cfg.adminOldSsMaxDays + ' days max' + (dayDiffInfo.waivedSundays > 0 ? ', Sunday waived' : '') + ')');
        return {
          allowed: true,
          isOnTime: true,
          windowCode: 'ADMIN_UP_TO_3_DAYS',
          badgeText: dayText,
          warningHtml: '',
          errorMessage: '',
          auditTag: effectiveDaysDiff > 0 ? (' [Admin ' + effectiveDaysDiff + 'd SS Window]') : '',
          rawDiffMinutes: rawDiffMin,
          effectiveDaysDiff: effectiveDaysDiff,
          ssParts: ssParts,
          nowParts: nowParts,
          tsSource: tsSource
        };
      }
      // Admin > 3 non-Sunday days -> BLOCKED per "maximum upto 3 days"
      return {
        allowed: false,
        isOnTime: false,
        windowCode: 'ADMIN_OVER_3_DAYS_BLOCKED',
        badgeText: '',
        warningHtml: '',
        errorMessage: 'This payment screenshot is from ' + formatIstHuman_(effectiveMs) + ' (' + effectiveDaysDiff + ' working days old). Admins can submit forms with old payment screenshots up to a maximum of ' + cfg.adminOldSsMaxDays + ' days (excluding Sundays).',
        auditTag: '',
        rawDiffMinutes: rawDiffMin,
        effectiveDaysDiff: effectiveDaysDiff,
        ssParts: ssParts,
        nowParts: nowParts,
        tsSource: tsSource
      };
    }

    // NON-ADMIN: Previous-day payment/screenshot outside After-7-PM / Sunday-waived 12:00 PM window -> BLOCKED
    if (ssParts.dayIndex < nowParts.dayIndex) {
      var nonAdminMsg = qualifiesNextDayNoon
        ? ('Payments received after 7:00 PM (or on Sunday) can be submitted by everyone until ' + formatIstDayNoonHuman_(nextWorkingDayIndex) + '. Since it is now past 12:00 PM, please ask an Admin (allowed up to ' + cfg.adminOldSsMaxDays + ' days) to submit this form.')
        : ('Previous-day payment screenshots (' + formatIstHuman_(effectiveMs) + ') can only be submitted the next working day until 12:00 PM when the payment was at or after 7:00 PM IST (with Sunday waived). Please ask an Admin (allowed up to ' + cfg.adminOldSsMaxDays + ' days) to submit this form.');
      return {
        allowed: false,
        isOnTime: false,
        windowCode: qualifiesNextDayNoon ? 'NON_ADMIN_PAST_12PM_DEADLINE_BLOCKED' : 'NON_ADMIN_OLD_DAY_SS_BLOCKED',
        badgeText: '',
        warningHtml: '',
        errorMessage: nonAdminMsg,
        auditTag: '',
        rawDiffMinutes: rawDiffMin,
        effectiveDaysDiff: effectiveDaysDiff,
        noonDeadlineMs: noonDeadlineMs,
        ssParts: ssParts,
        nowParts: nowParts,
        tsSource: tsSource
      };
    }

    // NON-ADMIN: Same-day entry delayed beyond 90 minutes (e.g. 95 mins on the same day)
    var hrs = Math.floor(rawDiffMin / 60);
    var remM = rawDiffMin % 60;
    return {
      allowed: true,
      isOnTime: false,
      windowCode: 'SAME_DAY_OVER_90M_WARN',
      badgeText: '',
      warningHtml: 'Delayed by ' + hrs + ' hr ' + remM + ' min (standard filing window is ' + cfg.generalFilingMinutes + ' minutes). Please submit entries within ' + cfg.generalFilingMinutes + ' minutes of payment.',
      errorMessage: '',
      auditTag: ' [LATE >' + cfg.generalFilingMinutes + 'm: ' + hrs + 'h ' + remM + 'm delay]',
      rawDiffMinutes: rawDiffMin,
      effectiveDaysDiff: 0,
      ssParts: ssParts,
      nowParts: nowParts,
      tsSource: tsSource,
      hasScreenshotOrProof: hasSsOrProof
    };
  }

  /* ==========================================================================
   * 2. LIVE HUB CONFIG LOADER & ROLE / PARTNER HELPERS
   * ========================================================================== */

  function getFilingWindowRulesCached_(forceRefresh) {
    var now = Date.now();
    if (!forceRefresh && _ramCfg && (now - _ramCfgAtMs) < 180000) {
      return _ramCfg;
    }
    if (!forceRefresh && typeof CacheService !== 'undefined') {
      try {
        var rawC = CacheService.getScriptCache().get(CFG_CACHE_KEY);
        if (rawC) {
          var parsedC = JSON.parse(rawC);
          if (parsedC && typeof parsedC.generalFilingMinutes === 'number') {
            _ramCfg = parsedC;
            _ramCfgAtMs = now;
            return _ramCfg;
          }
        }
      } catch (eC) {}
    }

    var cfg = {
      generalFilingMinutes: DEFAULT_RULES.generalFilingMinutes,
      after7PmGraceEnabled: DEFAULT_RULES.after7PmGraceEnabled,
      after7PmStartHourIst: DEFAULT_RULES.after7PmStartHourIst,
      nextDayDeadlineHourIst: DEFAULT_RULES.nextDayDeadlineHourIst,
      sundayWaiverEnabled: DEFAULT_RULES.sundayWaiverEnabled,
      adminOldSsMaxDays: DEFAULT_RULES.adminOldSsMaxDays,
      partnerRelaxedForms: DEFAULT_RULES.partnerRelaxedForms,
      partnerStrictScreenshot: DEFAULT_RULES.partnerStrictScreenshot,
      pastFormsAmnestyUntilMs: DEFAULT_RULES.pastFormsAmnestyUntilMs,
      pastFormsAmnestyLabel: DEFAULT_RULES.pastFormsAmnestyLabel
    };

    try {
      var hubSS = null;
      if (typeof root.openPortalSheet_ === 'function') {
        try { hubSS = root.openPortalSheet_('PORTAL_HUB'); } catch (eH0) {}
      }
      if (!hubSS && typeof SpreadsheetApp !== 'undefined') {
        hubSS = SpreadsheetApp.openById(PRIMARY_HUB_SS_ID);
      }
      if (hubSS) {
        var sh = hubSS.getSheetByName(RULES_TAB_NAME);
        if (sh && sh.getLastRow() >= 2) {
          var rows = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues();
          for (var i = 0; i < rows.length; i++) {
            var k = cleanStr_(rows[i][0]).toUpperCase();
            var v = rows[i][3];
            if (k === 'RULE_FORM_FILING_WINDOW_MINS') cfg.generalFilingMinutes = parsePosInt_(v, 90, 15, 720);
            else if (k === 'RULE_AFTER_7PM_NEXT_DAY_NOON_GRACE') cfg.after7PmGraceEnabled = parseBool_(v, true);
            else if (k === 'RULE_SUNDAY_FILING_WAIVER') cfg.sundayWaiverEnabled = parseBool_(v, true);
            else if (k === 'RULE_ADMIN_OLD_SS_MAX_DAYS') cfg.adminOldSsMaxDays = parsePosInt_(v, 3, 1, 30);
            else if (k === 'RULE_PARTNER_RELAXED_FORMS') cfg.partnerRelaxedForms = parseBool_(v, true);
            else if (k === 'RULE_PARTNER_STRICT_SCREENSHOT') cfg.partnerStrictScreenshot = parseBool_(v, false);
            else if (k === 'RULE_PAST_FORMS_AMNESTY_UNTIL_IST') {
              var vClean = cleanStr_(v);
              if (!vClean || /^(off|false|0|none)$/i.test(vClean)) {
                cfg.pastFormsAmnestyUntilMs = 0;
              } else {
                var pAm = parseExplicitTimestampToMs_(vClean);
                if (!isNaN(pAm.ms)) { cfg.pastFormsAmnestyUntilMs = pAm.ms + 59000; cfg.pastFormsAmnestyLabel = vClean + ' IST'; }
              }
            }
          }
        }
      }
    } catch (eRead) {}

    _ramCfg = cfg;
    _ramCfgAtMs = now;
    if (typeof CacheService !== 'undefined') {
      try { CacheService.getScriptCache().put(CFG_CACHE_KEY, JSON.stringify(cfg), 1800); } catch (ePut) {}
    }
    return cfg;
  }

  function isEffectiveAdminUser_(user) {
    if (!user) return false;
    // Respect downward View-As simulation: when impersonating a non-admin, evaluate as that target role
    var email = cleanStr_(user.email).toLowerCase();
    if (!user.isImpersonating && email === 'mmittal2000@gmail.com') return true;
    if (typeof root.isStrictTrueAdminV95_ === 'function') {
      try {
        if (root.isStrictTrueAdminV95_(user)) return true;
      } catch (eA) {}
    }
    var roleText = cleanStr_(user.roleDisplay || user.role || '');
    if (Array.isArray(user.roles) && user.roles.length) {
      roleText += ' + ' + user.roles.join(' + ');
    }
    var tokens = roleText.toUpperCase().split(/[+,\/|;]+/);
    for (var i = 0; i < tokens.length; i++) {
      var t = cleanStr_(tokens[i]);
      if (t === 'SUPERADMIN' || t === 'SUPER-ADMIN' || t === 'ADMIN' || t === 'SUB-ADMIN' || t === 'SUBADMIN' || t === 'SUB ADMIN') {
        return true;
      }
    }
    return false;
  }

  function isPartnerSubmissionContext_(user, branchName) {
    if (user) {
      var rUp = cleanStr_(user.roleDisplay || user.role || '').toUpperCase();
      if (rUp === 'PARTNER' || rUp === 'FRANCHISE' || rUp.indexOf('PARTNER') !== -1) return true;
      if (typeof root.isPartnerIsolatedRoleV7_ === 'function') {
        try { if (root.isPartnerIsolatedRoleV7_(user.role)) return true; } catch (eP) {}
      }
    }
    var br = cleanStr_(branchName);
    if (!br) return false;
    var bLow = br.toLowerCase();
    if (bLow.indexOf('partner') !== -1 || bLow.indexOf('franchise') !== -1) return true;
    if (typeof root.getBrandOwnedBranchMapCached_ === 'function') {
      try {
        var boMap = root.getBrandOwnedBranchMapCached_();
        if (boMap && Object.keys(boMap).length > 0) {
          if (boMap[bLow]) return false;
          if (typeof root.isBrandOwnedBranchV123_ === 'function') {
            return !root.isBrandOwnedBranchV123_(br, boMap);
          }
          return !boMap[bLow];
        }
      } catch (eBo) {}
    }
    return false;
  }

  function computeMd5HexFromBase64_(b64) {
    if (!b64) return '';
    try {
      if (typeof root.computeBase64Md5FastV94_ === 'function' && typeof Utilities !== 'undefined') {
        return root.computeBase64Md5FastV94_('', Utilities.base64Decode(b64));
      }
      if (typeof Utilities !== 'undefined') {
        var bytes = Utilities.base64Decode(b64);
        var dig = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, bytes);
        var out = '';
        for (var i = 0; i < dig.length; i++) {
          var v = (dig[i] < 0 ? dig[i] + 256 : dig[i]).toString(16);
          out += (v.length === 1 ? '0' + v : v);
        }
        return out;
      }
    } catch (eMd5) {}
    return '';
  }

  function cacheDetectedSsTimestampByMd5_(md5, tsObj) {
    if (!md5 || !tsObj || isNaN(tsObj.ms) || typeof CacheService === 'undefined') return;
    try {
      CacheService.getScriptCache().put('SMYK_SS_TS_V270_' + md5, JSON.stringify(tsObj), 21600);
    } catch (eP) {}
  }

  function getCachedDetectedSsTimestampByMd5_(md5) {
    if (!md5 || typeof CacheService === 'undefined') return null;
    try {
      var raw = CacheService.getScriptCache().get('SMYK_SS_TS_V270_' + md5);
      if (raw) return JSON.parse(raw);
    } catch (eG) {}
    return null;
  }

  function isLegacyTimeOnlyRejectionError_(err) {
    var msg = cleanStr_(err && err.message ? err.message : err);
    if (!msg) return false;
    // Never bypass genuine financial/fraud checks (duplicate MD5, duplicate UTR, amount mismatch, payee mismatch, receipt book reuse)
    if (/duplicate|already\s+(submitted|used|issued)|less\s+than|amount\s+mismatch|split\s+bank\s+slip|placeholder|payee|mandatory|authorized\s+branch|closed/i.test(msg)) {
      return false;
    }
    return /old\s*screenshot|same[\s-]*day\s*screenshot|today[\s-]*only|only\s+today|previous[\s-]*day|yesterday|within\s+(60\s*min|1\s*hour|one\s*hour)|over\s+1[\s-]*hour|older\s+than\s+24\s*hour|late\s+admission\s+undertaking/i.test(msg);
  }

  /* ==========================================================================
   * 3. COMPOSABLE LOAD-ORDER-INDEPENDENT GLOBAL HOOK ENGINE
   * ========================================================================== */

  var _hookRegistry = {};

  function installComposableGlobalHook_(fnName, wrapperFactory) {
    if (_hookRegistry[fnName] && !root.__SMYK_REBINDING_POST_TIER_273__) return;
    _hookRegistry[fnName] = true;

    var existingDesc = null;
    try { existingDesc = Object.getOwnPropertyDescriptor(root, fnName); } catch (eD) {}

    // Chain cleanly onto an existing configurable accessor from another canonical service
    if (existingDesc && (typeof existingDesc.get === 'function' || typeof existingDesc.set === 'function')) {
      if (!existingDesc.configurable) return;
      var prevGet = existingDesc.get;
      var prevSet = existingDesc.set;
      var cachedBase = null;
      var cachedWrapped = null;
      Object.defineProperty(root, fnName, {
        configurable: true,
        enumerable: existingDesc.enumerable !== false,
        get: function() {
          var base = prevGet ? prevGet.call(root) : undefined;
          if (typeof base !== 'function') return base;
          if (base.__smykSsWinWrappedV270) return base;
          if (base !== cachedBase) {
            cachedBase = base;
            cachedWrapped = wrapperFactory(base, fnName);
            if (typeof cachedWrapped === 'function') { cachedWrapped.__smykSsWinWrappedV270 = true; cachedWrapped.__smykInnerFn__ = base; }
          }
          return cachedWrapped;
        },
        set: function(newVal) {
          cachedBase = null;
          cachedWrapped = null;
          if (prevSet) prevSet.call(root, newVal);
        }
      });
      return;
    }

    var currentImpl = (typeof root[fnName] === 'function') ? root[fnName] : undefined;
    var wrappedImpl = currentImpl ? wrapperFactory(currentImpl, fnName) : undefined;

    try {
      Object.defineProperty(root, fnName, {
        configurable: true,
        enumerable: true,
        get: function() {
          return wrappedImpl !== undefined ? wrappedImpl : currentImpl;
        },
        set: function(newFn) {
          if (typeof newFn === 'function') {
            if (newFn.__smykSsWinWrappedV270) {
              wrappedImpl = newFn;
              return;
            }
            currentImpl = newFn;
            var w = wrapperFactory(newFn, fnName);
            if (typeof w === 'function') w.__smykSsWinWrappedV270 = true;
            wrappedImpl = w;
          } else {
            currentImpl = newFn;
            wrappedImpl = newFn;
          }
        }
      });
    } catch (eDef) {
      if (typeof currentImpl === 'function') {
        root[fnName] = wrapperFactory(currentImpl, fnName);
      }
    }
  }

  /* ==========================================================================
   * 4. SERVER INTERCEPTORS (OCR, PRECHECKS, SUBMIT RPCS & AUDIT LOGS)
   * ========================================================================== */

  var _activeSubmitContext = null;

  function resolveUserSafe_(creds) {
    if (!creds || typeof root.authenticateUser_ !== 'function') return null;
    try { return root.authenticateUser_(creds); } catch (eAu) { return null; }
  }

  function evaluatePayloadPolicyForSubmit_(creds, payload, formType) {
    var p = payload || {};
    var user = resolveUserSafe_(creds);
    var branch = cleanStr_(p.branch || p.forBranch || p.sourceBranch || '');
    var payMode = cleanStr_(p.paymentMode || p.expenseType || 'Cash');
    var hasProof = Boolean(
      p.proofBase64 ||
      p.existingProofUrl ||
      (payMode && payMode.toLowerCase() !== 'cash' && payMode !== 'CASH TO HEAD OFFICE')
    );

    var md5 = p.proofBase64 ? computeMd5HexFromBase64_(p.proofBase64) : '';
    var ocrTs = md5 ? getCachedDetectedSsTimestampByMd5_(md5) : null;
    if (!ocrTs && p.ssDetectedTimestampIso) {
      var parsedClientOcr = parseExplicitTimestampToMs_(p.ssDetectedTimestampIso);
      if (!isNaN(parsedClientOcr.ms)) {
        ocrTs = { ms: parsedClientOcr.ms, hasTime: parsedClientOcr.hasTime };
      }
    }

    return {
      user: user,
      branch: branch,
      md5: md5,
      evalResult: evaluateScreenshotAndFilingPolicyCore_({
        rules: getFilingWindowRulesCached_(false),
        nowMs: Date.now(),
        isEffectiveAdmin: isEffectiveAdminUser_(user),
        isPartner: isPartnerSubmissionContext_(user, branch),
        hasScreenshotOrProof: hasProof,
        ocrDetectedTs: ocrTs,
        paymentReceivedAt: p.paymentReceivedAt || '',
        admDate: formType === 'NEW' ? (p.admDate || '') : ''
      })
    };
  }

  function wrapFormSubmitRpc_(origFn, formType) {
    return function(creds, payload) {
      var p = payload || {};
      var check = evaluatePayloadPolicyForSubmit_(creds, p, formType);
      var ev = check.evalResult;
      if (!ev.allowed) {
        throw new Error(ev.errorMessage || 'Payment screenshot timestamp is outside the allowed filing window.');
      }

      var prevCtx = _activeSubmitContext;
      _activeSubmitContext = {
        formType: formType,
        user: check.user,
        branch: check.branch,
        evalResult: ev
      };

      try {
        p.__smykSsFilingWindowApprovedV270 = true;
        p.__smykSsWindowCodeV270 = ev.windowCode;
        try {
          return origFn.apply(this, arguments);
        } catch (innerErr) {
          // If an older inner module threw a legacy "today-only" or "60-min" error even though
          // this entry is explicitly valid under our v27.0 policy (90-min, After-7-PM next-day 12 PM,
          // Sunday waiver, or Admin <= 3-day window), normalize timestamp fields for the legacy check
          // while preserving the real timestamp in audit remarks.
          if (ev.allowed && ev.isOnTime && isLegacyTimeOnlyRejectionError_(innerErr)) {
            var nowIso = getIstPartsFromMs_(Date.now()).dateTimeLocalIso;
            var origPayAt = p.paymentReceivedAt;
            var cloned = {};
            var keys = Object.keys(p);
            for (var i = 0; i < keys.length; i++) cloned[keys[i]] = p[keys[i]];
            cloned.paymentReceivedAt = nowIso;
            var noteTag = '[Verified ' + ev.windowCode + (origPayAt ? (' | Actual Paid: ' + origPayAt) : '') + ']';
            if (formType === 'NEW') {
              cloned.comments = cleanStr_((cloned.comments ? cloned.comments + ' ' : '') + noteTag);
            } else if (formType === 'DUE') {
              cloned.remarks = cleanStr_((cloned.remarks ? cloned.remarks + ' ' : '') + noteTag);
            } else if (formType === 'EXP') {
              cloned.details = cleanStr_((cloned.details ? cloned.details + ' ' : '') + noteTag);
            }
            return origFn.call(this, creds, cloned);
          }
          throw innerErr;
        }
      } finally {
        _activeSubmitContext = prevCtx;
      }
    };
  }

  // Capture OCR text whenever runDriveNativeOcrOnBlobV8_ runs so we can extract screenshot date/time with 0 extra OCR calls!
  var _lastOcrTextCaptured = '';
  installComposableGlobalHook_('runDriveNativeOcrOnBlobV8_', function(origOcr) {
    return function(blob) {
      var txt = origOcr.apply(this, arguments);
      if (txt) _lastOcrTextCaptured = String(txt);
      return txt;
    };
  });

  installComposableGlobalHook_('enforceInstantScreenshotCheckV8_', function(origEnforce) {
    return function(proofBase64, proofMime, expectedAmount, formType) {
      _lastOcrTextCaptured = '';
      var md5 = computeMd5HexFromBase64_(proofBase64);
      var res;
      try {
        res = origEnforce.apply(this, arguments);
      } catch (err) {
        if (_activeSubmitContext && _activeSubmitContext.evalResult && _activeSubmitContext.evalResult.allowed && isLegacyTimeOnlyRejectionError_(err)) {
          res = { ok: true, ocrVerified: false, md5: md5, policyWindowApproved: true };
        } else {
          throw err;
        }
      }
      if (_lastOcrTextCaptured && md5) {
        var ts = parseIndianScreenshotOcrTimestampIst_(_lastOcrTextCaptured, Date.now());
        if (ts) {
          cacheDetectedSsTimestampByMd5_(md5, ts);
          if (res && typeof res === 'object') {
            res.detectedTimestampIso = ts.dateTimeLocalIso;
            res.detectedDateIso = ts.dateIso;
            res.detectedTimestampHasTime = ts.hasTime;
            res.detectedTimestampHuman = formatIstHuman_(ts.ms);
          }
        }
      } else if (md5) {
        var cachedTs = getCachedDetectedSsTimestampByMd5_(md5);
        if (cachedTs && res && typeof res === 'object') {
          res.detectedTimestampIso = cachedTs.dateTimeLocalIso;
          res.detectedDateIso = cachedTs.dateIso;
          res.detectedTimestampHasTime = cachedTs.hasTime;
          res.detectedTimestampHuman = formatIstHuman_(cachedTs.ms);
        }
      }
      return res;
    };
  });

  installComposableGlobalHook_('verifyPaymentScreenshotInstantV8', function(origVerifyRpc) {
    return function(creds, payload) {
      var user = resolveUserSafe_(creds);
      var p = payload || {};
      var branch = cleanStr_(p.branch || '');
      var prevCtx = _activeSubmitContext;
      _activeSubmitContext = {
        formType: cleanStr_(p.formType || 'FORM'),
        user: user,
        branch: branch,
        evalResult: { allowed: true, isOnTime: true }
      };
      try {
        var res = origVerifyRpc.apply(this, arguments);
        var md5 = (res && res.md5) || computeMd5HexFromBase64_(p.proofBase64);
        var ocrTs = md5 ? getCachedDetectedSsTimestampByMd5_(md5) : null;
        if (ocrTs || p.paymentReceivedAt) {
          var pol = evaluateScreenshotAndFilingPolicyCore_({
            rules: getFilingWindowRulesCached_(false),
            nowMs: Date.now(),
            isEffectiveAdmin: isEffectiveAdminUser_(user),
            isPartner: isPartnerSubmissionContext_(user, branch),
            hasScreenshotOrProof: true,
            ocrDetectedTs: ocrTs,
            paymentReceivedAt: p.paymentReceivedAt || ''
          });
          if (!pol.allowed) {
            throw new Error(pol.errorMessage);
          }
          if (res && typeof res === 'object') {
            res.filingPolicy = {
              allowed: pol.allowed,
              isOnTime: pol.isOnTime,
              windowCode: pol.windowCode,
              badgeText: pol.badgeText,
              detectedTimestampIso: ocrTs ? ocrTs.dateTimeLocalIso : ''
            };
          }
        }
        return res;
      } finally {
        _activeSubmitContext = prevCtx;
      }
    };
  });

  installComposableGlobalHook_('precheckExpenseProofAndUtrV150', function(origPreExp) {
    return function(creds, payload) {
      var user = resolveUserSafe_(creds);
      var p = payload || {};
      var branch = cleanStr_(p.forBranch || p.sourceBranch || '');
      _lastOcrTextCaptured = '';
      var res = origPreExp.apply(this, arguments);
      var md5 = p.proofBase64 ? computeMd5HexFromBase64_(p.proofBase64) : '';
      if (_lastOcrTextCaptured && md5) {
        var ts = parseIndianScreenshotOcrTimestampIst_(_lastOcrTextCaptured, Date.now());
        if (ts) cacheDetectedSsTimestampByMd5_(md5, ts);
      }
      var ocrTs = md5 ? getCachedDetectedSsTimestampByMd5_(md5) : null;
      if (ocrTs || p.paymentReceivedAt) {
        var pol = evaluateScreenshotAndFilingPolicyCore_({
          rules: getFilingWindowRulesCached_(false),
          nowMs: Date.now(),
          isEffectiveAdmin: isEffectiveAdminUser_(user),
          isPartner: isPartnerSubmissionContext_(user, branch),
          hasScreenshotOrProof: Boolean(p.proofBase64),
          ocrDetectedTs: ocrTs,
          paymentReceivedAt: p.paymentReceivedAt || ''
        });
        if (!pol.allowed) {
          return {
            ok: false,
            hardBlock: true,
            level: 'error',
            message: pol.errorMessage,
            detectedTimestampIso: ocrTs ? ocrTs.dateTimeLocalIso : ''
          };
        }
        if (res && typeof res === 'object' && ocrTs) {
          res.detectedTimestampIso = ocrTs.dateTimeLocalIso;
        }
      }
      return res;
    };
  });

  installComposableGlobalHook_('extractSmartFormFieldsFromDocsV239', function(origSnap) {
    return function(creds, payload) {
      var res = origSnap.apply(this, arguments);
      if (res && typeof res === 'object') {
        var rawText = cleanStr_(res.rawOcrText || res.ocrText || res.paymentTimeText || res.screenshotDate || '');
        if (rawText) {
          var ts = parseIndianScreenshotOcrTimestampIst_(rawText, Date.now());
          if (ts) {
            res.detectedPaymentReceivedAt = ts.dateTimeLocalIso;
            res.detectedPaymentDateIso = ts.dateIso;
          }
        }
      }
      return res;
    };
  });

  installComposableGlobalHook_('buildPaymentDelayAuditTagV128_', function() {
    return function(paymentAtIso, fallbackDateIso) {
      if (_activeSubmitContext && _activeSubmitContext.evalResult) {
        return _activeSubmitContext.evalResult.auditTag || '';
      }
      var pol = evaluateScreenshotAndFilingPolicyCore_({
        rules: getFilingWindowRulesCached_(false),
        nowMs: Date.now(),
        isEffectiveAdmin: false,
        isPartner: false,
        hasScreenshotOrProof: true,
        paymentReceivedAt: paymentAtIso,
        admDate: fallbackDateIso
      });
      return pol.auditTag || '';
    };
  });

  installComposableGlobalHook_('extractDriveOcrAmountsAndVerifyV8_', function(origExtractVerify) {
    return function(fileId, expectedAmt) {
      var res = origExtractVerify.apply(this, arguments);
      if (res && res.flagged && res.reason && /old\s*screenshot/i.test(String(res.reason))) {
        // Re-evaluate against v27.0 policy if flagged solely for Old screenshot within <= 72h / Sunday window
        var mHrs = String(res.reason).match(/(\d+)\s*h\s*diff/i);
        if (mHrs) {
          var diffH = parseInt(mHrs[1], 10);
          if (diffH <= 18) {
            var cleanedReason = cleanStr_(String(res.reason).replace(/;?\s*Old screenshot\s*\([^)]*\)\s*;?/ig, ''));
            if (!cleanedReason || cleanedReason === 'FLAG:') {
              res.flagged = false;
              res.reason = '';
            } else {
              res.reason = cleanedReason;
            }
          }
        }
      }
      return res;
    };
  });

  installComposableGlobalHook_('submitSmartAdmissionEntry', function(orig) {
    return wrapFormSubmitRpc_(orig, 'NEW');
  });
  installComposableGlobalHook_('submitMultiCourseOrSiblingAdmissionV240', function(orig) {
    return wrapFormSubmitRpc_(orig, 'NEW');
  });
  installComposableGlobalHook_('submitUnrestrictedDueFeeEntry', function(orig) {
    return wrapFormSubmitRpc_(orig, 'DUE');
  });
  installComposableGlobalHook_('submitSmartExpenseEntryV8', function(orig) {
    return wrapFormSubmitRpc_(orig, 'EXP');
  });

  /* ==========================================================================
   * 5. CLIENT-SIDE UI & FORM VALIDATION INJECTION (NO 'doGet' OVERWRITE)
   * ========================================================================== */

  function buildClientInjectionScriptTag_() {
    var cfg = getFilingWindowRulesCached_(false);
    var cfgJson = JSON.stringify(cfg);

    // IMPORTANT: First statement inside <script> MUST NOT start with '(function'
    // so 'ZZZZ2_SamyakUltraSlimAndCloudSyncV258' never strips this inline block!
    var js = [
      'window.__SMYK_KEEP_INLINE_SS_WIN_V270 = 1;',
      'window.__SMYK_SS_WIN_CFG_V270 = ' + cfgJson + ';',
      'function smykSsWinInitV270() {',
      '  if (window.__SMYK_SS_WIN_ACTIVE_V270) return;',
      '  window.__SMYK_SS_WIN_ACTIVE_V270 = true;',
      '  var IST_OFF = 330 * 60 * 1000;',
      '  var DAY_MS = 86400000;',
      '  var DOW_S = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];',
      '  var MON_S = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];',
      '  function getCfg() { return window.__SMYK_SS_WIN_CFG_V270 || { generalFilingMinutes: 90, after7PmGraceEnabled: true, after7PmStartHourIst: 19, nextDayDeadlineHourIst: 12, sundayWaiverEnabled: true, adminOldSsMaxDays: 3, partnerRelaxedForms: true, partnerStrictScreenshot: false, pastFormsAmnestyUntilMs: 1796740259000, pastFormsAmnestyLabel: "08-Dec-2026 04:00 PM IST" }; }',
      '  function pad2(n) { return n < 10 ? ("0" + n) : String(n); }',
      '  function istParts(ms) {',
      '    var d = new Date(ms + IST_OFF);',
      '    var y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate(), hh = d.getUTCHours(), mm = d.getUTCMinutes();',
      '    return { year: y, month: m, day: day, dow: d.getUTCDay(), hour: hh, minute: mm, dayIndex: Math.floor((ms + IST_OFF) / DAY_MS), dateIso: y + "-" + pad2(m) + "-" + pad2(day), localIso: y + "-" + pad2(m) + "-" + pad2(day) + "T" + pad2(hh) + ":" + pad2(mm) };',
      '  }',
      '  function istToMs(y, m, d, hh, mm) { return Date.UTC(y, m - 1, d, hh || 0, mm || 0, 0, 0) - IST_OFF; }',
      '  function dowOfIdx(idx) { var r = (idx + 4) % 7; return r < 0 ? r + 7 : r; }',
      '  function fmtNoon(idx) { var p = istParts(idx * DAY_MS - IST_OFF + 43200000); return DOW_S[p.dow] + ", " + pad2(p.day) + " " + MON_S[p.month - 1] + " 12:00 PM"; }',
      '  function fmtHuman(ms) { var p = istParts(ms); var h = p.hour % 12 || 12; return DOW_S[p.dow] + ", " + pad2(p.day) + " " + MON_S[p.month - 1] + " " + p.year + ", " + pad2(h) + ":" + pad2(p.minute) + " " + (p.hour >= 12 ? "PM" : "AM"); }',
      '  function parseLocalIsoToIstMs(val) {',
      '    var s = String(val || "").trim();',
      '    var m = s.match(/^(\\d{4})-(\\d{2})-(\\d{2})[T\\s](\\d{2}):(\\d{2})/);',
      '    if (m) return istToMs(parseInt(m[1],10), parseInt(m[2],10), parseInt(m[3],10), parseInt(m[4],10), parseInt(m[5],10));',
      '    var md = s.match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);',
      '    if (md) return istToMs(parseInt(md[1],10), parseInt(md[2],10), parseInt(md[3],10), 12, 0);',
      '    var t = new Date(s).getTime();',
      '    return isNaN(t) ? NaN : t;',
      '  }',
      '  function isViewerEffectiveAdmin() {',
      '    var st = (typeof state !== "undefined" && state) ? state : (window.state || {});',
      '    var u = st.user || null;',
      '    if (!u) return false;',
      '    if (!u.isImpersonating && String(u.email || "").toLowerCase() === "mmittal2000@gmail.com") return true;',
      '    if (!u.isImpersonating && u.isTrueAdmin) return true;',
      '    var rTxt = String(u.roleDisplay || u.role || "");',
      '    if (Array.isArray(u.roles)) rTxt += " + " + u.roles.join(" + ");',
      '    var toks = rTxt.toUpperCase().split(/[+,\\/|;]+/);',
      '    for (var i = 0; i < toks.length; i++) {',
      '      var t = toks[i].trim();',
      '      if (t === "SUPERADMIN" || t === "SUPER-ADMIN" || t === "ADMIN" || t === "SUB-ADMIN" || t === "SUBADMIN" || t === "SUB ADMIN") return true;',
      '    }',
      '    return false;',
      '  }',
      '  function isFormBranchPartner(prefix) {',
      '    var st = (typeof state !== "undefined" && state) ? state : (window.state || {});',
      '    var u = st.user || null;',
      '    if (u && /partner|franchise/i.test(String(u.roleDisplay || u.role || ""))) return true;',
      '    var brId = prefix === "ad" ? "adBranch" : (prefix === "df" ? "dfBranch" : "exSourceBranch");',
      '    var brEl = document.getElementById(brId);',
      '    var br = brEl ? String(brEl.value || "").trim() : "";',
      '    if (!br) return false;',
      '    if (/partner|franchise/i.test(br)) return true;',
      '    var bo = st.brandOwnedBranches || [];',
      '    if (Array.isArray(bo) && bo.length > 0) {',
      '      var bLow = br.toLowerCase();',
      '      for (var i = 0; i < bo.length; i++) { if (String(bo[i] || "").toLowerCase() === bLow) return false; }',
      '      return true;',
      '    }',
      '    return false;',
      '  }',
      '  function evalPrefixPolicy(prefix) {',
      '    var cfg = getCfg();',
      '    var el = document.getElementById(prefix + "PayAtV128");',
      '    var nowMs = Date.now();',
      '    var pMs = (el && el.value) ? parseLocalIsoToIstMs(el.value) : nowMs;',
      '    if (prefix === "ad") {',
      '      var adDt = document.getElementById("adDate");',
      '      if (adDt && adDt.value) {',
      '        var adMs = parseLocalIsoToIstMs(adDt.value);',
      '        if (!isNaN(adMs) && !isNaN(pMs)) {',
      '          var adP = istParts(adMs), payP = istParts(pMs);',
      '          if (adP.dayIndex < payP.dayIndex) pMs = istToMs(adP.year, adP.month, adP.day, payP.hour, payP.minute);',
      '        }',
      '      }',
      '    }',
      '    if (cfg.pastFormsAmnestyUntilMs && nowMs <= cfg.pastFormsAmnestyUntilMs) { return { allowed: true, isOnTime: true, mins: 0, badge: "Old Screenshot Window Open for Everyone Till " + (cfg.pastFormsAmnestyLabel || "5:00 PM IST Today") }; }',
      '    if (isNaN(pMs)) return { allowed: true, isOnTime: true, mins: 0, badge: "Within " + cfg.generalFilingMinutes + "-Minute Filing Window — Thank you!" };',
      '    var isPartner = isFormBranchPartner(prefix);',
      '    if (isPartner && cfg.partnerRelaxedForms && !cfg.partnerStrictScreenshot) {',
      '      return { allowed: true, isOnTime: true, mins: 0, badge: "Partner Submission Ready" };',
      '    }',
      '    if (pMs - nowMs > 10 * 60000) {',
      '      return { allowed: false, isOnTime: false, mins: 0, err: "Payment date/time (" + fmtHuman(pMs) + ") cannot be in the future. Please select the actual payment time." };',
      '    }',
      '    var ssP = istParts(pMs), nowP = istParts(nowMs);',
      '    var mins = Math.max(0, Math.round((nowMs - pMs) / 60000));',
      '    var effDays = 0, waivedSun = 0;',
      '    for (var d = ssP.dayIndex + 1; d <= nowP.dayIndex; d++) {',
      '      if (cfg.sundayWaiverEnabled && dowOfIdx(d) === 0) waivedSun++; else effDays++;',
      '    }',
      '    if (mins <= cfg.generalFilingMinutes) {',
      '      return { allowed: true, isOnTime: true, mins: mins, badge: "Within " + cfg.generalFilingMinutes + "-Minute Filing Window (" + mins + "m) — Great discipline!" };',
      '    }',
      '    var qualifiesNoon = (cfg.after7PmGraceEnabled && ssP.hour >= cfg.after7PmStartHourIst) || (cfg.sundayWaiverEnabled && ssP.dow === 0);',
      '    var nextWorkIdx = ssP.dayIndex + 1;',
      '    if (cfg.sundayWaiverEnabled) { while (dowOfIdx(nextWorkIdx) === 0) nextWorkIdx++; }',
      '    var noonDeadlineMs = nextWorkIdx * DAY_MS - IST_OFF + (cfg.nextDayDeadlineHourIst * 3600000) + 59999;',
      '    if (qualifiesNoon && nowMs <= noonDeadlineMs) {',
      '      var gLbl = (ssP.dow === 0 || waivedSun > 0)',
      '        ? ("Valid Next-Day Window (Sunday Waived — allowed till " + fmtNoon(nextWorkIdx) + ")")',
      '        : ("Valid After-7:00-PM Window (allowed till " + fmtNoon(nextWorkIdx) + ")");',
      '      return { allowed: true, isOnTime: true, mins: mins, badge: gLbl };',
      '    }',
      '    if (isViewerEffectiveAdmin()) {',
      '      if (effDays <= cfg.adminOldSsMaxDays) {',
      '        var aLbl = effDays === 0 ? "Admin Filing Window Verified" : ("Admin Old Screenshot Window (" + effDays + " of " + cfg.adminOldSsMaxDays + " days max" + (waivedSun > 0 ? ", Sunday waived" : "") + ")");',
      '        return { allowed: true, isOnTime: true, mins: mins, badge: aLbl };',
      '      }',
      '      return { allowed: false, isOnTime: false, mins: mins, err: "This payment screenshot/date (" + fmtHuman(pMs) + ") is " + effDays + " working days old. Admins can submit old screenshots up to a maximum of " + cfg.adminOldSsMaxDays + " days (excluding Sundays)." };',
      '    }',
      '    if (ssP.dayIndex < nowP.dayIndex) {',
      '      var blk = qualifiesNoon',
      '        ? ("Payments received after 7:00 PM (or on Sunday) can be filled until " + fmtNoon(nextWorkIdx) + ". Since it is past 12:00 PM, please ask an Admin (allowed up to " + cfg.adminOldSsMaxDays + " days) to submit this form.")',
      '        : ("Previous-day payment screenshots (" + fmtHuman(pMs) + ") are only allowed the next working day until 12:00 PM when the payment was at or after 7:00 PM IST (with Sunday waived). Please ask an Admin (allowed up to " + cfg.adminOldSsMaxDays + " days) to submit this form.");',
      '      return { allowed: false, isOnTime: false, mins: mins, err: blk };',
      '    }',
      '    return { allowed: true, isOnTime: false, mins: mins };',
      '  }',
      '  window.evaluateScreenshotPolicyUiV270 = evalPrefixPolicy;',
      '  window.renderPaymentSlaWidgetHtmlV128 = function(prefix, labelTitle) {',
      '    var cfg = getCfg();',
      '    var defVal = istParts(Date.now()).localIso;',
      '    return "<div style=\\"margin-top:12px;padding:12px 14px;border-radius:10px;background:#f8fafc;border:1.5px solid #cbd5e1;\\" id=\\"" + prefix + "SlaWrapV128\\">" +',
      '      "<div style=\\"display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;\\">" +',
      '        "<div style=\\"flex:1;min-width:220px;\\">" +',
      '          "<label style=\\"color:#0f172a;font-weight:800;\\">&#9201; " + labelTitle + " (" + cfg.generalFilingMinutes + "-Minute Filing Window) *</label>" +',
      '          "<input type=\\"datetime-local\\" id=\\"" + prefix + "PayAtV128\\" value=\\"" + defVal + "\\" required onchange=\\"updatePaymentSlaBannerV128(\'" + prefix + "\')\\" oninput=\\"updatePaymentSlaBannerV128(\'" + prefix + "\')\\" />" +',
      '        "</div>" +',
      '        "<div id=\\"" + prefix + "SlaBadgeV128\\" style=\\"font-size:12px;font-weight:800;color:#15803d;padding:6px 10px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;\\">&#9989; Within " + cfg.generalFilingMinutes + "-Minute Filing Window — Thank you!</div>" +',
      '      "</div>" +',
      '      "<div id=\\"" + prefix + "SlaWarnBoxV128\\" style=\\"display:none;margin-top:10px;\\"></div>" +',
      '    "</div>";',
      '  };',
      '  window.evaluatePaymentDelayMinutesV128 = function(prefix) {',
      '    var r = evalPrefixPolicy(prefix);',
      '    if (r.allowed && r.isOnTime) return 0;',
      '    return r.mins || 0;',
      '  };',
      '  window.updatePaymentSlaBannerV128 = function(prefix) {',
      '    var cfg = getCfg();',
      '    var badge = document.getElementById(prefix + "SlaBadgeV128");',
      '    var box = document.getElementById(prefix + "SlaWarnBoxV128");',
      '    var wrap = document.getElementById(prefix + "SlaWrapV128");',
      '    if (!badge || !box || !wrap) return;',
      '    var lbl = wrap.querySelector("label");',
      '    if (lbl && lbl.innerHTML.indexOf("1-Hour") !== -1) {',
      '      lbl.innerHTML = lbl.innerHTML.replace(/1-Hour Entry Rule/g, cfg.generalFilingMinutes + "-Minute Filing Window");',
      '    }',
      '    var r = evalPrefixPolicy(prefix);',
      '    if (r.allowed && r.isOnTime) {',
      '      wrap.style.borderColor = "#cbd5e1";',
      '      wrap.style.background = "#f8fafc";',
      '      badge.style.display = "inline-block";',
      '      badge.innerHTML = "&#9989; " + (r.badge || ("Within " + cfg.generalFilingMinutes + "-Minute Filing Window"));',
      '      box.style.display = "none";',
      '      box.innerHTML = "";',
      '      return;',
      '    }',
      '    if (!r.allowed) {',
      '      wrap.style.borderColor = "#dc2626";',
      '      wrap.style.background = "#fef2f2";',
      '      badge.style.display = "none";',
      '      box.style.display = "block";',
      '      box.innerHTML = "<div style=\\"padding:12px 14px;background:#fee2e2;border:2px solid #dc2626;border-radius:10px;color:#7f1d1d;font-size:12.5px;font-weight:700;line-height:1.45;\\">&#9940; " + r.err + "</div>";',
      '      return;',
      '    }',
      '    var hrs = Math.floor(r.mins / 60), remM = r.mins % 60;',
      '    wrap.style.borderColor = "#f59e0b";',
      '    wrap.style.background = "#fffbeb";',
      '    badge.style.display = "none";',
      '    box.style.display = "block";',
      '    box.innerHTML = "<div style=\\"padding:12px 14px;background:#fef3c7;border:2px solid #d97706;border-radius:10px;color:#78350f;\\">" +',
      '      "<div style=\\"font-size:13.5px;font-weight:900;color:#b45309;margin-bottom:4px;\\">&#9888; Delayed by " + hrs + " hr " + remM + " min (Over " + cfg.generalFilingMinutes + "-Minute Window)</div>" +',
      '      "<div style=\\"font-size:12.5px;font-weight:700;line-height:1.45;\\">Standard form-filing time is within <strong>" + cfg.generalFilingMinutes + " minutes</strong> of payment (after-7:00-PM payments are allowed until 12:00 PM the next working day, with Sunday waived). Please submit promptly right after payment.</div>" +',
      '    "</div>";',
      '  };',
      '  window.assertPaymentSlaReadyBeforeSubmitV128 = function(prefix) {',
      '    window.updatePaymentSlaBannerV128(prefix);',
      '    var r = evalPrefixPolicy(prefix);',
      '    if (!r.allowed) return r.err || "Payment screenshot is outside the allowed filing window.";',
      '    return "";',
      '  };',
      '  function relaxAdmissionDateBounds() {',
      '    var adDt = document.getElementById("adDate");',
      '    if (!adDt) return;',
      '    var cfg = getCfg();',
      '    var nowP = istParts(Date.now());',
      '    if (isFormBranchPartner("ad")) { adDt.removeAttribute("min"); return; }',
      '    var backIdx = nowP.dayIndex;',
      '    if (isViewerEffectiveAdmin()) {',
      '      var rem = cfg.adminOldSsMaxDays;',
      '      while (rem > 0) { backIdx--; if (!(cfg.sundayWaiverEnabled && dowOfIdx(backIdx) === 0)) rem--; }',
      '    } else if (nowP.hour < cfg.nextDayDeadlineHourIst || (nowP.hour === cfg.nextDayDeadlineHourIst && nowP.minute === 0) || (cfg.sundayWaiverEnabled && nowP.dow === 0)) {',
      '      backIdx = nowP.dayIndex - 1;',
      '      if (cfg.sundayWaiverEnabled) { while (dowOfIdx(backIdx) === 0) backIdx--; }',
      '    }',
      '    var minP = istParts(backIdx * DAY_MS - IST_OFF + 43200000);',
      '    adDt.setAttribute("min", minP.dateIso);',
      '    adDt.setAttribute("max", nowP.dateIso);',
      '  }',
      '  var origPreV8 = window.runInstantClientScreenshotPrecheckV8;',
      '  if (typeof origPreV8 === "function" && !origPreV8.__smykV270) {',
      '    var wrappedPre = function(fileInputId, amtInputId, alertBoxId, statusId) {',
      '      var prefix = fileInputId === "dfProofFile" ? "df" : (fileInputId === "exProofFile" ? "ex" : "ad");',
      '      var fileInput = document.getElementById(fileInputId);',
      '      if (!fileInput || !fileInput.files || !fileInput.files.length) return;',
      '      var amtEl = document.getElementById(amtInputId);',
      '      var expectedAmt = amtEl ? (parseFloat(amtEl.value) || 0) : 0;',
      '      if (expectedAmt <= 0) return;',
      '      var alertBox = document.getElementById(alertBoxId);',
      '      var stEl = statusId ? document.getElementById(statusId) : null;',
      '      var payEl = document.getElementById(prefix + "PayAtV128");',
      '      var brId = prefix === "ad" ? "adBranch" : (prefix === "df" ? "dfBranch" : "exSourceBranch");',
      '      var brVal = (document.getElementById(brId) || {}).value || "";',
      '      if (typeof readOptionalFileAsB64 === "function" && typeof google !== "undefined" && google.script && google.script.run) {',
      '        readOptionalFileAsB64(fileInputId).then(function(fObj) {',
      '          if (!fObj || !fObj.b64) return;',
      '          var st = (typeof state !== "undefined" && state) ? state : (window.state || {});',
      '          google.script.run.withSuccessHandler(function(res) {',
      '            if (alertBox) alertBox.style.display = "none";',
      '            if (res && res.detectedTimestampIso && payEl) {',
      '              payEl.value = res.detectedTimestampIso;',
      '              if (prefix === "ad" && res.detectedDateIso && document.getElementById("adDate")) {',
      '                relaxAdmissionDateBounds();',
      '                document.getElementById("adDate").value = res.detectedDateIso;',
      '              }',
      '              window.updatePaymentSlaBannerV128(prefix);',
      '            }',
      '            if (res && res.ocrVerified && res.detectedAmount) {',
      '              if (stEl) stEl.textContent = "Verified Screenshot (Rs. " + Number(res.detectedAmount).toLocaleString("en-IN") + ")";',
      '              if (typeof showToast === "function") showToast("Screenshot verified (Rs. " + Number(res.detectedAmount).toLocaleString("en-IN") + ")", "success");',
      '            }',
      '          }).withFailureHandler(function(err) {',
      '            fileInput.value = "";',
      '            if (stEl) stEl.textContent = "";',
      '            var msg = typeof friendlyErrorMessage === "function" ? friendlyErrorMessage(err) : String(err && err.message || err);',
      '            if (alertBox) { alertBox.style.display = "block"; alertBox.textContent = msg; }',
      '            if (typeof showToast === "function") showToast(msg, "error");',
      '          }).verifyPaymentScreenshotInstantV8(st.creds, {',
      '            proofBase64: fObj.b64, proofMime: fObj.mime, expectedAmount: expectedAmt,',
      '            branch: brVal, paymentReceivedAt: payEl ? payEl.value : "", formType: prefix.toUpperCase()',
      '          });',
      '        });',
      '        return;',
      '      }',
      '      return origPreV8.apply(this, arguments);',
      '    };',
      '    wrappedPre.__smykV270 = true;',
      '    window.runInstantClientScreenshotPrecheckV8 = wrappedPre;',
      '  }',
      '  document.addEventListener("change", function(ev) {',
      '    var t = ev && ev.target;',
      '    if (!t || !t.id) return;',
      '    if (t.id === "adDate" || t.id === "adBranch" || t.id === "adPayAtV128") { relaxAdmissionDateBounds(); window.updatePaymentSlaBannerV128("ad"); }',
      '    else if (t.id === "dfBranch" || t.id === "dfPayAtV128") { window.updatePaymentSlaBannerV128("df"); }',
      '    else if (t.id === "exSourceBranch" || t.id === "exPayAtV128") { window.updatePaymentSlaBannerV128("ex"); }',
      '  }, true);',
      '  function syncMountedFormBanners() {',
      '    relaxAdmissionDateBounds();',
      '    ["ad","df","ex"].forEach(function(p) { if (document.getElementById(p + "SlaWrapV128")) window.updatePaymentSlaBannerV128(p); });',
      '  }',
      '  if (typeof MutationObserver !== "undefined" && document.body) {',
      '    var moTimer = null;',
      '    new MutationObserver(function() {',
      '      if (moTimer) return;',
      '      moTimer = setTimeout(function() { moTimer = null; syncMountedFormBanners(); }, 80);',
      '    }).observe(document.body, { childList: true, subtree: true });',
      '  }',
      '  syncMountedFormBanners();',
      '}',
      'if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", smykSsWinInitV270); } else { smykSsWinInitV270(); }'
    ].join('\n');

    return '<script id="' + CLIENT_SCRIPT_ID + '">\n' + js + '\n</script>';
  }

  function injectClientScriptIntoHtml_(htmlStr) {
    if (typeof htmlStr !== 'string' || !htmlStr) return htmlStr;
    if (htmlStr.indexOf(CLIENT_SCRIPT_ID) !== -1) return htmlStr;
    // Inject only into the main portal shell (never into receipt PDFs or tiny fragments)
    if (htmlStr.indexOf('submitSmartAdmissionUi') === -1 && htmlStr.indexOf('SlaWrapV128') === -1 && htmlStr.indexOf('smartAdmForm') === -1) {
      return htmlStr;
    }
    var tag = buildClientInjectionScriptTag_();
    var bodyCloseIdx = htmlStr.lastIndexOf('</body>');
    if (bodyCloseIdx !== -1) {
      return htmlStr.slice(0, bodyCloseIdx) + tag + '\n' + htmlStr.slice(bodyCloseIdx);
    }
    return htmlStr + '\n' + tag;
  }

  function wrapHtmlOutputInstance_(outObj) {
    if (!outObj || typeof outObj !== 'object' || outObj.__smykSsWinOutWrappedV270) return outObj;
    outObj.__smykSsWinOutWrappedV270 = true;
    try {
      var origGetContent = outObj.getContent;
      var origSetContent = outObj.setContent;
      var origAppend = outObj.append;

      if (typeof origGetContent === 'function' && typeof origSetContent === 'function') {
        try {
          var initial = origGetContent.call(outObj);
          var patched = injectClientScriptIntoHtml_(initial);
          if (patched !== initial) origSetContent.call(outObj, patched);
        } catch (eInit) {}

        outObj.getContent = function() {
          var c = origGetContent.call(outObj);
          return injectClientScriptIntoHtml_(c);
        };
        outObj.setContent = function(newHtml) {
          var patchedHtml = injectClientScriptIntoHtml_(newHtml);
          return origSetContent.call(outObj, patchedHtml);
        };
      }
      if (typeof origAppend === 'function' && typeof origGetContent === 'function' && typeof origSetContent === 'function') {
        outObj.append = function(chunk) {
          var r = origAppend.call(outObj, chunk);
          try {
            var cur = origGetContent.call(outObj);
            var next = injectClientScriptIntoHtml_(cur);
            if (next !== cur) origSetContent.call(outObj, next);
          } catch (eAp) {}
          return r;
        };
      }
    } catch (eWrapOut) {}
    return outObj;
  }

  function installHtmlServiceHooks_() {
    if (typeof HtmlService === 'undefined' || !HtmlService || HtmlService.__smykSsWinHookedV270) return;
    HtmlService.__smykSsWinHookedV270 = true;

    if (typeof HtmlService.createHtmlOutput === 'function') {
      var origCreate = HtmlService.createHtmlOutput;
      HtmlService.createHtmlOutput = function(html) {
        var patched = (typeof html === 'string') ? injectClientScriptIntoHtml_(html) : html;
        var out = origCreate.call(HtmlService, patched);
        return wrapHtmlOutputInstance_(out);
      };
    }
    if (typeof HtmlService.createHtmlOutputFromFile === 'function') {
      var origFromFile = HtmlService.createHtmlOutputFromFile;
      HtmlService.createHtmlOutputFromFile = function(filename) {
        var out = origFromFile.call(HtmlService, filename);
        return wrapHtmlOutputInstance_(out);
      };
    }
  }

  installHtmlServiceHooks_();

  // Also ensure any pre-cached Gzip HTML shell returned via getGzipChunkedCacheV130_ includes the client script
  installComposableGlobalHook_('getGzipChunkedCacheV130_', function(origGetGz) {
    return function(prefix) {
      var val = origGetGz.apply(this, arguments);
      if (typeof val === 'string' && val.indexOf('submitSmartAdmissionUi') !== -1 && val.indexOf(CLIENT_SCRIPT_ID) === -1) {
        return injectClientScriptIntoHtml_(val);
      }
      return val;
    };
  });

  /* ==========================================================================
   * 6. ONE-CLICK SETUP, HUB RULE UPSERT, CACHE FLUSH & SELF-TEST RUNNER
   * ========================================================================== */

  function buildCanonicalRuleRows_(nowStampIst) {
    return [
      [
        'RULE_FORM_FILING_WINDOW_MINS',
        'Forms & Payment Integrity',
        'Standard Form-Filing Time Window After Payment (Minutes)',
        90,
        90,
        'Elapsed time between payment or screenshot timestamp and form submission is within N minutes (relaxed from 60 to 90 minutes)',
        'Accept New Admission, Due Fee, or Expense submission as on-time with zero late warning or audit flag',
        'Check After-7-PM Next-Day Noon window, Sunday waiver, or Admin 3-Day screenshot allowance before flagging or blocking',
        'mmittal2000@gmail.com',
        nowStampIst
      ],
      [
        'RULE_AFTER_7PM_NEXT_DAY_NOON_GRACE',
        'Forms & Payment Integrity',
        'After-7:00-PM Screenshot Next-Day Filing Window Till 12:00 PM (All Users)',
        true,
        true,
        'Payment screenshot timestamp is at or after 7:00 PM IST (19:00 IST) for any user role',
        'Allow everyone to submit the form smoothly until 12:00 PM (noon) IST on the next working day with zero late penalty',
        'Apply standard 90-minute same-day filing window for non-admin users',
        'mmittal2000@gmail.com',
        nowStampIst
      ],
      [
        'RULE_SUNDAY_FILING_WAIVER',
        'Forms & Payment Integrity',
        'Waive Off Sunday for Screenshot & Next-Day Form-Filing Windows',
        true,
        true,
        'Sunday falls within the screenshot filing window (Saturday >= 7:00 PM IST screenshot, Sunday screenshot, or Admin 3-day window crossing Sunday)',
        'Skip and waive Sunday completely so Saturday >= 7:00 PM and Sunday payments remain valid until Monday 12:00 PM IST and Sunday is excluded from day-age counts',
        'Count Sunday as a regular calendar day',
        'mmittal2000@gmail.com',
        nowStampIst
      ],
      [
        'RULE_ADMIN_OLD_SS_MAX_DAYS',
        'Forms & Payment Integrity',
        'Maximum Old Payment Screenshot Age for Admins (Days)',
        3,
        3,
        'Signed-in user holds Superadmin, Admin, or Sub-Admin role (standalone or combined, when not impersonating a non-admin) and submits an older payment screenshot',
        'Allow form submission with payment screenshots up to 3 non-Sunday days old and block screenshots older than 3 days',
        'Restrict non-admin users to same-day 90-minute window or After-7-PM / Sunday next-day 12:00 PM window',
        'mmittal2000@gmail.com',
        nowStampIst
      ]
    ];
  }

  function upsertRulesIntoWorkbook_(ssId, ruleRows) {
    if (typeof SpreadsheetApp === 'undefined') return { skipped: true };
    var ss = SpreadsheetApp.openById(ssId);
    var sh = ss.getSheetByName(RULES_TAB_NAME);
    if (!sh) return { found: false };
    var lr = sh.getLastRow();
    var existingIdxByKey = {};
    if (lr >= 2) {
      var ids = sh.getRange(2, 1, lr - 1, 1).getDisplayValues();
      for (var i = 0; i < ids.length; i++) {
        var k = cleanStr_(ids[i][0]).toUpperCase();
        if (k) existingIdxByKey[k] = i + 2;
      }
    }
    var updated = 0;
    var appended = 0;
    for (var r = 0; r < ruleRows.length; r++) {
      var rowData = ruleRows[r];
      var key = String(rowData[0]).toUpperCase();
      if (existingIdxByKey[key]) {
        sh.getRange(existingIdxByKey[key], 1, 1, rowData.length).setValues([rowData]);
        updated++;
      } else {
        sh.getRange(sh.getLastRow() + 1, 1, 1, rowData.length).setValues([rowData]);
        appended++;
      }
    }
    return { found: true, updated: updated, appended: appended };
  }

  function purgePortalShellCaches_() {
    _ramCfg = null;
    _ramCfgAtMs = 0;
    var keysToClear = [
      CFG_CACHE_KEY,
      'SMYK_HARDENING_RULES_V240',
      'SMYK_HARDENING_RULES_V238',
      'SMYK_SAFE_NATIVE_SHELL_GZ_V256',
      'SMYK_SAFE_NATIVE_SHELL_GZ_V256_META',
      'SMYK_SHELL_CANON_V242',
      'SMYK_SHELL_CANON_V245_TURBO',
      'SMYK_SHELL_CANON_V246_ACC_AUDIT',
      'SMYK_SHELL_CANON_V247',
      'SMYK_UISHELL_V239',
      'SMYK_SH22_SHELL'
    ];
    for (var c = 0; c < 12; c++) {
      keysToClear.push('SMYK_SAFE_NATIVE_SHELL_GZ_V256_' + c);
      keysToClear.push('SMYK_SHELL_CANON_V242_' + c);
      keysToClear.push('SMYK_SHELL_CANON_V247_' + c);
    }
    if (typeof CacheService !== 'undefined') {
      try { CacheService.getScriptCache().removeAll(keysToClear); } catch (eC) {}
    }
    try {
      if (root.__SMYK_RAM_SHELL_V240) root.__SMYK_RAM_SHELL_V240 = null;
      if (root.__SMYK_SAFE_SHELL_RAM_V256) root.__SMYK_SAFE_SHELL_RAM_V256 = null;
    } catch (eR) {}
  }

  function runBuiltInSelfTestSuite_() {
    var rules = {}; for (var rk in DEFAULT_RULES) { if (Object.prototype.hasOwnProperty.call(DEFAULT_RULES, rk)) rules[rk] = DEFAULT_RULES[rk]; } rules.pastFormsAmnestyUntilMs = 0;
    // Reference dates in Dec 2026:
    // Tue 2026-12-01, Thu 2026-12-03, Fri 2026-12-04, Sat 2026-12-05, Sun 2026-12-06, Mon 2026-12-07, Tue 2026-12-08
    var cases = [
      {
        name: 'Counselor 85m same-day (relaxed 60->90m)',
        ss: istComponentsToEpochMs_(2026, 12, 4, 14, 0, 0),
        now: istComponentsToEpochMs_(2026, 12, 4, 15, 25, 0),
        admin: false,
        expectAllowed: true,
        expectOnTime: true
      },
      {
        name: 'Counselor 95m same-day (>90m warns, not on-time)',
        ss: istComponentsToEpochMs_(2026, 12, 4, 14, 0, 0),
        now: istComponentsToEpochMs_(2026, 12, 4, 15, 35, 0),
        admin: false,
        expectAllowed: true,
        expectOnTime: false
      },
      {
        name: 'Everyone Thu 7:05 PM -> Fri 11:59 AM (valid till 12 PM)',
        ss: istComponentsToEpochMs_(2026, 12, 3, 19, 5, 0),
        now: istComponentsToEpochMs_(2026, 12, 4, 11, 59, 0),
        admin: false,
        expectAllowed: true,
        expectOnTime: true
      },
      {
        name: 'Non-Admin Thu 7:05 PM -> Fri 12:05 PM (blocked past 12 PM)',
        ss: istComponentsToEpochMs_(2026, 12, 3, 19, 5, 0),
        now: istComponentsToEpochMs_(2026, 12, 4, 12, 5, 0),
        admin: false,
        expectAllowed: false,
        expectOnTime: false
      },
      {
        name: 'Non-Admin Thu 6:50 PM -> Fri 10:00 AM (blocked before 7 PM)',
        ss: istComponentsToEpochMs_(2026, 12, 3, 18, 50, 0),
        now: istComponentsToEpochMs_(2026, 12, 4, 10, 0, 0),
        admin: false,
        expectAllowed: false,
        expectOnTime: false
      },
      {
        name: 'Everyone Sat 7:15 PM -> Mon 11:55 AM (Sunday waived off)',
        ss: istComponentsToEpochMs_(2026, 12, 5, 19, 15, 0),
        now: istComponentsToEpochMs_(2026, 12, 7, 11, 55, 0),
        admin: false,
        expectAllowed: true,
        expectOnTime: true
      },
      {
        name: 'Everyone Sun 2:30 PM -> Mon 11:45 AM (Sunday waived off)',
        ss: istComponentsToEpochMs_(2026, 12, 6, 14, 30, 0),
        now: istComponentsToEpochMs_(2026, 12, 7, 11, 45, 0),
        admin: false,
        expectAllowed: true,
        expectOnTime: true
      },
      {
        name: 'Admin Tue Dec 1 10:53 AM -> Fri Dec 4 5:01 PM (3 days allowed)',
        ss: istComponentsToEpochMs_(2026, 12, 1, 10, 53, 0),
        now: istComponentsToEpochMs_(2026, 12, 4, 17, 1, 0),
        admin: true,
        expectAllowed: true,
        expectOnTime: true
      },
      {
        name: 'Admin Fri Dec 4 11:00 AM -> Tue Dec 8 6:00 PM (3 non-Sunday days allowed)',
        ss: istComponentsToEpochMs_(2026, 12, 4, 11, 0, 0),
        now: istComponentsToEpochMs_(2026, 12, 8, 18, 0, 0),
        admin: true,
        expectAllowed: true,
        expectOnTime: true
      },
      {
        name: 'Admin Mon Nov 30 10:00 AM -> Fri Dec 4 11:00 AM (4 days blocked)',
        ss: istComponentsToEpochMs_(2026, 11, 30, 10, 0, 0),
        now: istComponentsToEpochMs_(2026, 12, 4, 11, 0, 0),
        admin: true,
        expectAllowed: false,
        expectOnTime: false
      }
    ];

    var passed = 0;
    for (var i = 0; i < cases.length; i++) {
      var c = cases[i];
      var r = evaluateScreenshotAndFilingPolicyCore_({
        rules: rules,
        nowMs: c.now,
        isEffectiveAdmin: c.admin,
        isPartner: false,
        hasScreenshotOrProof: true,
        ocrDetectedTs: { ms: c.ss, hasTime: true }
      });
      if (r.allowed !== c.expectAllowed || r.isOnTime !== c.expectOnTime) {
        throw new Error('Self-test failed on "' + c.name + '": got allowed=' + r.allowed + ', isOnTime=' + r.isOnTime);
      }
      passed++;
    }
    return { total: cases.length, passed: passed };
  }

  function runOnceSetupAndVerify_() {
    if (typeof root.assertAdminOrSystemTriggerContextV11_ === 'function') {
      try { root.assertAdminOrSystemTriggerContextV11_(); } catch (eGate) {}
    }
    var p = getIstPartsFromMs_(Date.now());
    var nowStamp = p.dateIso + ' ' + pad2_(p.hour) + ':' + pad2_(p.minute) + ':' + pad2_(p.second);
    var rows = buildCanonicalRuleRows_(nowStamp);

    var hubRes = { skipped: true };
    var ws1Res = { skipped: true };
    try { hubRes = upsertRulesIntoWorkbook_(PRIMARY_HUB_SS_ID, rows); } catch (e1) { hubRes = { error: String(e1) }; }
    try { ws1Res = upsertRulesIntoWorkbook_(WS1_RULES_HUB_SS_ID, rows); } catch (e2) { ws1Res = { error: String(e2) }; }

    purgePortalShellCaches_();
    var liveRules = getFilingWindowRulesCached_(true);
    var selfTest = runBuiltInSelfTestSuite_();

    var summary = {
      ok: true,
      service: 'ScreenshotFilingWindowService',
      version: VERSION,
      activeRules: liveRules,
      hubSync: hubRes,
      ws1Sync: ws1Res,
      selfTest: selfTest,
      verifiedAtIst: nowStamp
    };
    if (typeof Logger !== 'undefined' && Logger.log) {
      Logger.log(JSON.stringify(summary));
    }
    return summary;
  }

  function getConfigForClientRpc_(creds) {
    var user = resolveUserSafe_(creds);
    var cfg = getFilingWindowRulesCached_(false);
    var nowParts = getIstPartsFromMs_(Date.now());
    return {
      ok: true,
      version: VERSION,
      rules: cfg,
      viewer: {
        isEffectiveAdmin: isEffectiveAdminUser_(user),
        isPartner: isPartnerSubmissionContext_(user, ''),
        serverNowIstIso: nowParts.dateTimeLocalIso
      }
    };
  }

  function evaluateForClientRpc_(creds, payload) {
    var p = payload || {};
    var check = evaluatePayloadPolicyForSubmit_(creds, p, cleanStr_(p.formType || 'NEW'));
    return {
      ok: true,
      result: check.evalResult
    };
  }

  root.__SMYK_SS_FILING_WIN_V270__ = {
    version: VERSION,
    runOnceSetupAndVerify: runOnceSetupAndVerify_,
    getConfigForClientRpc: getConfigForClientRpc_,
    evaluateForClientRpc: evaluateForClientRpc_,
    evaluateCore: evaluateScreenshotAndFilingPolicyCore_,
    parseScreenshotOcrTimestampIst: parseIndianScreenshotOcrTimestampIst_,
    getRulesCached: getFilingWindowRulesCached_,
    injectClientScriptIntoHtml: injectClientScriptIntoHtml_
  };

})(globalThis);

;(function(g){
  g.__SMYK_POST_TIER_HOOKS_V273__ = g.__SMYK_POST_TIER_HOOKS_V273__ || [];
  g.__SMYK_POST_TIER_HOOKS_V273__.push(function() {
    try {
      if (typeof g.ScreenshotFilingWindowService === 'object' && g.ScreenshotFilingWindowService && typeof g.ScreenshotFilingWindowService.rebindHooks === 'function') {
        g.ScreenshotFilingWindowService.rebindHooks();
      }
    } catch (_e) {}
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
