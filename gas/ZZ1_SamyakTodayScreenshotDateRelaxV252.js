/**
 * ============================================================================
 * SAMYAK ONE PORTAL — TODAY-ONLY SCREENSHOT & PAYMENT DATE/TIME RELAXATION
 * File #35: ZZ1_SamyakTodayScreenshotDateRelaxV252.gs (v25.2.0-TODAY-SS-RELAX)
 * ----------------------------------------------------------------------------
 * Place at the VERY BOTTOM of Samyak One Portal Apps Script (below Z99_ and
 * SamyakCloudMigratorV2 — prefix ZZ1_ guarantees it executes last!).
 *
 * WHAT THIS FILE DOES (FOR TODAY ONLY — 03-DEC-2026 IST, AUTO-EXPIRES 23:59:59):
 *  1. Relaxes Screenshot & Payment Date/Time Checks Today (2026-12-03 IST)
 *     for EVERYONE (Brand-Owned + Partner + HQ/Accounts) on ALL 3 Forms:
 *     - New Admission (NEW, including Multi-Course / Combined Receipt)
 *     - Due Fee Collection (DUE)
 *     - Smart Branch Cash Settlement & Verified Expense (EXP)
 *     Older screenshot dates, older payment timestamps, and earlier admission
 *     dates pass cleanly today without 1-Hour / 24-Hour blocks, apology
 *     checkboxes, or [LATE]/[DELAYED] penalty stamps.
 *  2. Keeps 100% of Duplicate Screenshot & All Other Validations Active:
 *     - Blocks ANY duplicate screenshot / photo across BOTH Brand-Owned and
 *       Partner branches (closes Partner duplicate-photo swallow on NEW/DUE/EXP).
 *     - Keeps cross-slot duplicate image checks (Screenshot != Receipt != Form),
 *       duplicate UTR guard, 4-9 digit Receipt No. uniqueness, mandatory
 *       Brand-Owned attachments, amount verification, official Samyak QR/Bank
 *       payee check, 10-digit mobile, and branch permissions 100% enforced.
 *  3. Nightly & Quiet-Daytime Deep Auditor Alignment (03-Dec-2026 Entries):
 *     - Entries submitted on 03-Dec-2026 are not flagged tonight solely for an
 *       older screenshot/receipt date or time, while Name, Rs. Amount, Receipt
 *       Number, Official Samyak Payee, and readability remain strictly audited.
 *  4. Automatic Midnight IST Expiry + Zero Header (#topBar) Touch:
 *     - Automatically reverts to normal 1-Hour / 24-Hour date & time rules at
 *       00:00:00 IST on 04-Dec-2026 on both browser and server.
 * ============================================================================
 */

var SMYK_V252_SS_RELAX_CFG = {
  VERSION: 'v25.2.0-TODAY-SS-RELAX',
  DEFAULT_RELAX_DATE_IST: '2026-12-03',
  DEFAULT_RELAX_DISP: '03-Dec-2026',
  PROP_OVERRIDE_KEY: 'SMYK_RELAX_SS_DATETIME_DATE_IST'
};

var __SMYK_V252_PROP_CACHE_RAM__ = { ymd: '', exp: 0 };
var __SMYK_V252_ACTIVE_SUBMIT_DEPTH__ = 0;

function smyk252_getNowIstYmd_() {
  try {
    var tz = (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG.TIMEZONE) ? PORTAL_CONFIG.TIMEZONE : 'Asia/Kolkata';
    return Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  } catch (_eTz) {
    var istMs = Date.now() + (330 * 60000);
    return new Date(istMs).toISOString().slice(0, 10);
  }
}

function smyk252_getTargetRelaxDateIst_() {
  var now = Date.now();
  if (__SMYK_V252_PROP_CACHE_RAM__.ymd && __SMYK_V252_PROP_CACHE_RAM__.exp > now) {
    return __SMYK_V252_PROP_CACHE_RAM__.ymd;
  }
  var ymd = SMYK_V252_SS_RELAX_CFG.DEFAULT_RELAX_DATE_IST;
  try {
    if (typeof PropertiesService !== 'undefined' && PropertiesService && typeof PropertiesService.getScriptProperties === 'function') {
      var raw = String(PropertiesService.getScriptProperties().getProperty(SMYK_V252_SS_RELAX_CFG.PROP_OVERRIDE_KEY) || '').trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(raw) || raw === 'OFF') {
        ymd = raw;
      }
    }
  } catch (_ePr) {}
  __SMYK_V252_PROP_CACHE_RAM__ = { ymd: ymd, exp: now + 60000 };
  return ymd;
}

function smyk252_isRelaxActiveTodayIst_() {
  var target = smyk252_getTargetRelaxDateIst_();
  if (!target || target === 'OFF') return false;
  return smyk252_getNowIstYmd_() === target;
}

function smyk252_isEntryFromRelaxedDate_(entryDateRaw) {
  var target = smyk252_getTargetRelaxDateIst_();
  if (!target || target === 'OFF') return false;
  var s = String(entryDateRaw || '').trim();
  if (!s) return smyk252_isRelaxActiveTodayIst_();
  if (s.indexOf(target) !== -1) return true;
  if (target === '2026-12-03' && /\b0?3[\s\-\/]*(?:dec(?:ember)?|12)[\s\-\/]*(?:2026|26)\b/i.test(s)) {
    return true;
  }
  try {
    if (typeof parseSheetDateToIso_ === 'function') {
      var iso = parseSheetDateToIso_(s);
      if (iso === target) return true;
    }
  } catch (_eIso) {}
  return false;
}

function smyk252_assertNoDuplicateScreenshotGlobal_(proofBase64, allowSharedSplit) {
  if (!proofBase64 || allowSharedSplit) return;
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (typeof Utilities === 'undefined' || typeof g.computeBase64Md5FastV94_ !== 'function') return;
  var bytes = Utilities.base64Decode(proofBase64);
  if (!bytes || !bytes.length) return;
  var md5 = g.computeBase64Md5FastV94_('', bytes);
  if (!md5) return;
  try {
    var sc = CacheService.getScriptCache();
    var cHit = sc ? sc.get('SMYK_USED_MD5_94_' + md5) : '';
    if (cHit) {
      throw new Error('This payment screenshot was already submitted earlier (' + cHit + '). Please attach the genuine payment screenshot for this entry.');
    }
  } catch (eCacheDup) {
    if (eCacheDup && String(eCacheDup.message || '').indexOf('already submitted earlier') !== -1) throw eCacheDup;
  }
  if (typeof g.getRecentAuditMd5MapCachedV81_ === 'function') {
    var md5Map = g.getRecentAuditMd5MapCachedV81_();
    if (md5Map && md5Map[md5]) {
      throw new Error('This payment screenshot was already submitted earlier (' + md5Map[md5] + '). Please attach the genuine payment screenshot for this entry.');
    }
  }
}

function smyk252_flushAllPortalHtmlShellCaches_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  try {
    if (typeof g.__SMYK_V247_OUTER_SHELL_RAM__ === 'object' && g.__SMYK_V247_OUTER_SHELL_RAM__) {
      g.__SMYK_V247_OUTER_SHELL_RAM__ = { html: '', execUrl: '', exp: 0 };
    }
  } catch (_e1) {}
  try {
    if (typeof g.smyk251_clearCompressedShellCache_ === 'function') {
      g.smyk251_clearCompressedShellCache_();
    }
  } catch (_e2) {}
  try {
    if (typeof g.smyk245_clearFinalShellCache_ === 'function') {
      g.smyk245_clearFinalShellCache_();
    }
  } catch (_e3) {}
  try {
    if (typeof g.smyk250_purgeOuterShellCaches_ === 'function') {
      g.smyk250_purgeOuterShellCaches_();
    }
  } catch (_e4) {}
}

function RUN_ONCE_ACTIVATE_TODAY_SS_DATE_RELAX_V252() {
  var t0 = Date.now();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  __SMYK_V252_PROP_CACHE_RAM__ = { ymd: '', exp: 0 };

  try {
    PropertiesService.getScriptProperties().setProperty(
      SMYK_V252_SS_RELAX_CFG.PROP_OVERRIDE_KEY,
      SMYK_V252_SS_RELAX_CFG.DEFAULT_RELAX_DATE_IST
    );
  } catch (_eSet) {}
  __SMYK_V252_PROP_CACHE_RAM__ = { ymd: SMYK_V252_SS_RELAX_CFG.DEFAULT_RELAX_DATE_IST, exp: Date.now() + 60000 };

  smyk252_flushAllPortalHtmlShellCaches_();

  var warmHtml = '';
  try {
    var out = g.doGet({ parameter: {} });
    warmHtml = (out && typeof out.getContent === 'function') ? out.getContent() : '';
  } catch (_eWarm) {}

  var rep = {
    ok: true,
    version: SMYK_V252_SS_RELAX_CFG.VERSION,
    todayIst: smyk252_getNowIstYmd_(),
    activeRelaxDateIst: smyk252_getTargetRelaxDateIst_(),
    relaxActiveRightNow: smyk252_isRelaxActiveTodayIst_(),
    autoExpiresAtIst: SMYK_V252_SS_RELAX_CFG.DEFAULT_RELAX_DATE_IST + ' 23:59:59 IST',
    formsCovered: ['NEW (Brand-Owned + Partner + Multi-Course)', 'DUE (Brand-Owned + Partner)', 'EXP (Brand-Owned + Accounts/HQ)'],
    duplicateScreenshotGuardActive: true,
    shellBytes: warmHtml.length,
    elapsedMs: Date.now() - t0
  };
  Logger.log('=== SAMYAK TODAY-ONLY SCREENSHOT DATE/TIME RELAXATION v25.2 ===\n' + JSON.stringify(rep, null, 2));
  return rep;
}

/* --------------------------------------------------------------------------
 * 1. SERVER-SIDE TODAY-ONLY RELAXATION + STRICT ZERO-DUPLICATE-SS GUARD
 * -------------------------------------------------------------------------- */
(function installServerTodayScreenshotDateRelaxV252_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (typeof g.V205_BLOCKED_TOOLBAR_FNS_ === 'object' && g.V205_BLOCKED_TOOLBAR_FNS_) {
    g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_ACTIVATE_TODAY_SS_DATE_RELAX_V252 = 1;
  }

  // 1A. Suppress [DELAYED >24h] / [LATE >1h] audit penalty tags on NEW, DUE, EXP during today's window
  if (typeof g.buildPaymentDelayAuditTagV128_ === 'function' && !g.buildPaymentDelayAuditTagV128_.__v252Wrapped) {
    g.buildPaymentDelayAuditTagV128_ = (function(_origDelayTag) {
      return function(paymentAtIso, fallbackDateIso) {
        if (smyk252_isRelaxActiveTodayIst_()) {
          return '';
        }
        return _origDelayTag.apply(this, arguments);
      };
    })(g.buildPaymentDelayAuditTagV128_);
    g.buildPaymentDelayAuditTagV128_.__v252Wrapped = true;
  }

  // 1B. Prevent older 4-digit years (2020..2026) on older screenshots from being misread as Rs. amounts in fallback OCR
  if (typeof g.parseAmountsFromOcrTextV8_ === 'function' && !g.parseAmountsFromOcrTextV8_.__v252Wrapped) {
    g.parseAmountsFromOcrTextV8_ = (function(_origParseAmts) {
      return function(txt) {
        var arr = _origParseAmts.apply(this, arguments);
        if (!Array.isArray(arr) || !arr.length) return arr;
        var s = String(txt || '');
        if (!/(?:₹|rs\.?|inr|paid|amount|total)/i.test(s)) {
          var filtered = arr.filter(function(v) {
            return !(v >= 2019 && v <= 2027 && Math.floor(v) === v);
          });
          if (filtered.length > 0) return filtered;
        }
        return arr;
      };
    })(g.parseAmountsFromOcrTextV8_);
    g.parseAmountsFromOcrTextV8_.__v252Wrapped = true;
  }

  // 1C. Allow older Admission / DOJ dates submitted TODAY on NEW & DUE without falsely tripping upcoming installment due-date windows
  if (typeof g.computePolicyScheduleForAdmissionV226_ === 'function' && !g.computePolicyScheduleForAdmissionV226_.__v252Wrapped) {
    g.computePolicyScheduleForAdmissionV226_ = (function(_origSched) {
      return function(admDateIso, courseName, totalFeesNum) {
        if (__SMYK_V252_ACTIVE_SUBMIT_DEPTH__ > 0 && smyk252_isRelaxActiveTodayIst_()) {
          var todayIso = smyk252_getNowIstYmd_();
          var parsedIso = '';
          try {
            if (typeof g.parseIsoDateSafeV226_ === 'function') parsedIso = g.parseIsoDateSafeV226_(admDateIso) || '';
          } catch (_eP) {}
          if (parsedIso && parsedIso < todayIso) {
            return _origSched.call(this, todayIso, courseName, totalFeesNum);
          }
        }
        return _origSched.apply(this, arguments);
      };
    })(g.computePolicyScheduleForAdmissionV226_);
    g.computePolicyScheduleForAdmissionV226_.__v252Wrapped = true;
  }

  // 1D. Enforce ZERO duplicate screenshots across BOTH Brand-Owned & Partner on precheck + NEW + DUE + EXP while tracking active submit depth
  if (typeof g.verifyPaymentScreenshotInstantV8 === 'function' && !g.verifyPaymentScreenshotInstantV8.__v252Wrapped) {
    g.verifyPaymentScreenshotInstantV8 = (function(_origPreSs) {
      return function(creds, payload) {
        if (payload && payload.proofBase64) {
          smyk252_assertNoDuplicateScreenshotGlobal_(payload.proofBase64, false);
        }
        return _origPreSs.apply(this, arguments);
      };
    })(g.verifyPaymentScreenshotInstantV8);
    g.verifyPaymentScreenshotInstantV8.__v252Wrapped = true;
  }

  if (typeof g.submitSmartAdmissionEntry === 'function' && !g.submitSmartAdmissionEntry.__v252Wrapped) {
    g.submitSmartAdmissionEntry = (function(_origSubNew) {
      return function(creds, payload) {
        var p = payload || {};
        var isSharedMulti = Boolean(p.confirmDuplicate || p.allowSharedReceiptGroupId || p.multiCourseSplitGroupId);
        if (p.proofBase64 && (parseFloat(p.feesReceived) || 0) > 0 && String(p.paymentMode || 'Cash').toLowerCase() !== 'cash') {
          smyk252_assertNoDuplicateScreenshotGlobal_(p.proofBase64, isSharedMulti);
        }
        __SMYK_V252_ACTIVE_SUBMIT_DEPTH__++;
        try {
          var res = _origSubNew.apply(this, arguments);
          // Also commit Partner screenshot MD5 so the same screenshot cannot be reused on a second Partner form!
          if (p.proofBase64 && !isSharedMulti && typeof g.markScreenshotMd5CommittedV94_ === 'function') {
            var refLbl = 'NEW (' + String(p.studentName || 'Student') + (res && res.enrolId ? (' ' + res.enrolId) : '') + ')';
            g.markScreenshotMd5CommittedV94_(p.proofBase64, refLbl);
          }
          return res;
        } finally {
          __SMYK_V252_ACTIVE_SUBMIT_DEPTH__ = Math.max(0, __SMYK_V252_ACTIVE_SUBMIT_DEPTH__ - 1);
        }
      };
    })(g.submitSmartAdmissionEntry);
    g.submitSmartAdmissionEntry.__v252Wrapped = true;
  }

  if (typeof g.submitMultiCourseAdmissionV238 === 'function' && !g.submitMultiCourseAdmissionV238.__v252Wrapped) {
    g.submitMultiCourseAdmissionV238 = function(creds, payload) {
      return g.submitSmartAdmissionEntry(creds, payload);
    };
    g.submitMultiCourseAdmissionV238.__v252Wrapped = true;
  }

  if (typeof g.submitUnrestrictedDueFeeEntry === 'function' && !g.submitUnrestrictedDueFeeEntry.__v252Wrapped) {
    g.submitUnrestrictedDueFeeEntry = (function(_origSubDue) {
      return function(creds, payload) {
        var p = payload || {};
        var isShared = Boolean(p.confirmDuplicate);
        if (p.proofBase64 && (parseFloat(p.amount) || 0) > 0 && String(p.paymentMode || 'Cash').toLowerCase() !== 'cash') {
          smyk252_assertNoDuplicateScreenshotGlobal_(p.proofBase64, isShared);
        }
        __SMYK_V252_ACTIVE_SUBMIT_DEPTH__++;
        try {
          var res = _origSubDue.apply(this, arguments);
          if (p.proofBase64 && !isShared && typeof g.markScreenshotMd5CommittedV94_ === 'function') {
            var refLbl = 'DUE (' + String(p.enrolId || p.studentName || 'Receipt') + ')';
            g.markScreenshotMd5CommittedV94_(p.proofBase64, refLbl);
          }
          return res;
        } finally {
          __SMYK_V252_ACTIVE_SUBMIT_DEPTH__ = Math.max(0, __SMYK_V252_ACTIVE_SUBMIT_DEPTH__ - 1);
        }
      };
    })(g.submitUnrestrictedDueFeeEntry);
    g.submitUnrestrictedDueFeeEntry.__v252Wrapped = true;
  }

  // 1E. Filter date/time-only warnings in Snap-to-Fill today while keeping Payee & Amount warnings intact
  if (typeof g.extractSmartFormFieldsFromDocsV239 === 'function' && !g.extractSmartFormFieldsFromDocsV239.__v252Wrapped) {
    g.extractSmartFormFieldsFromDocsV239 = (function(_origSnap) {
      return function(creds, payload) {
        var res = _origSnap.apply(this, arguments);
        if (smyk252_isRelaxActiveTodayIst_() && res && res.fields && Array.isArray(res.fields.warnings)) {
          res.fields.warnings = res.fields.warnings.filter(function(w) {
            var s = String(w || '');
            var mentionsPayeeOrAmt = /payee|vpa|personal|samyak|amount|rs\.?|₹|mismatch\s+in\s+amount|less\s+than/i.test(s);
            if (mentionsPayeeOrAmt) return true;
            var onlyDateOrTimeAge = /\b(old|older|earlier|previous|past|stale|delayed|date|time|timestamp|yesterday)\b/i.test(s);
            return !onlyDateOrTimeAge;
          });
        }
        return res;
      };
    })(g.extractSmartFormFieldsFromDocsV239);
    g.extractSmartFormFieldsFromDocsV239.__v252Wrapped = true;
  }

  // 1F. Nightly & Quiet-Daytime Deep Auditor: Honor entries recorded on 03-Dec-2026 so older screenshot/receipt dates are NOT flagged!
  if (typeof g.verifySingleEntryDeepV239_ === 'function' && !g.verifySingleEntryDeepV239_.__v252Wrapped) {
    g.verifySingleEntryDeepV239_ = (function(_origVerifyDeep) {
      return function(cand) {
        var isRelaxedRow = cand && smyk252_isEntryFromRelaxedDate_(cand.entryDate);
        if (!isRelaxedRow || typeof g.callSamyakGeminiUnifiedV182_ !== 'function') {
          return _origVerifyDeep.apply(this, arguments);
        }
        var origGemini = g.callSamyakGeminiUnifiedV182_;
        g.callSamyakGeminiUnifiedV182_ = function(reqObj) {
          try {
            if (reqObj && Array.isArray(reqObj.contents) && reqObj.contents[0] && Array.isArray(reqObj.contents[0].parts)) {
              var pts = reqObj.contents[0].parts;
              for (var i = pts.length - 1; i >= 0; i--) {
                if (pts[i] && typeof pts[i].text === 'string' && pts[i].text.indexOf('Nightly Compliance Auditor') !== -1) {
                  pts[i] = {
                    text: pts[i].text + '\nIMPORTANT RULE FOR ENTRIES DATED ' + SMYK_V252_SS_RELAX_CFG.DEFAULT_RELAX_DISP +
                      ' (' + smyk252_getTargetRelaxDateIst_() + '): Management approved older payment/screenshot/receipt dates and older timestamps for entries submitted on this date. ' +
                      'Do NOT set genuineDocOk or nameAndDateOk to false and do NOT add issues solely because the date or time on PAYMENT_SCREENSHOT, PHYSICAL_RECEIPT, or EXPENSE_BILL_OR_SLIP is older than entryDate! ' +
                      'Still strictly verify Student Name match, Rs. Amount match, Receipt Number match, Official Samyak QR/Bank payee, and readable genuine documents.'
                  };
                  break;
                }
              }
            }
          } catch (_ePrompt) {}
          return origGemini.apply(this, arguments);
        };
        try {
          return _origVerifyDeep.apply(this, arguments);
        } finally {
          g.callSamyakGeminiUnifiedV182_ = origGemini;
        }
      };
    })(g.verifySingleEntryDeepV239_);
    g.verifySingleEntryDeepV239_.__v252Wrapped = true;
  }
})();

/* --------------------------------------------------------------------------
 * 2. CLIENT-SIDE TODAY-ONLY SCREENSHOT & PAYMENT DATE/TIME RELAXATION
 *    - Zero #topBar / #subTabsBar modifications (0px header touch!).
 *    - Evaluates live IST date in browser so it auto-expires at 23:59:59 IST!
 * -------------------------------------------------------------------------- */
function smyk252_buildClientRelaxScriptHtml_() {
  var activeDate = smyk252_getTargetRelaxDateIst_();
  return [
    '<script id="smykTodaySsRelaxClientV252Js">',
    '(function(){',
    '  if (window.__SMYK_TODAY_SS_RELAX_V252__) return;',
    '  window.__SMYK_TODAY_SS_RELAX_V252__ = true;',
    '  var RELAX_DATE_IST_252 = "' + activeDate.replace(/[^0-9A-Za-z\-]/g, '') + '";',
    '',
    '  function getBrowserIstYmd252_() {',
    '    try {',
    '      if (typeof Intl !== "undefined" && Intl.DateTimeFormat) {',
    '        var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());',
    '        var y = "", m = "", d = "";',
    '        for (var i = 0; i < parts.length; i++) {',
    '          if (parts[i].type === "year") y = parts[i].value;',
    '          else if (parts[i].type === "month") m = parts[i].value;',
    '          else if (parts[i].type === "day") d = parts[i].value;',
    '        }',
    '        if (y && m && d) return y + "-" + m + "-" + d;',
    '      }',
    '    } catch (_eIntl) {}',
    '    var istMs = Date.now() + (330 * 60000);',
    '    return new Date(istMs).toISOString().slice(0, 10);',
    '  }',
    '',
    '  function isTodaySsDateTimeRelaxed252_() {',
    '    if (!RELAX_DATE_IST_252 || RELAX_DATE_IST_252 === "OFF") return false;',
    '    return getBrowserIstYmd252_() === RELAX_DATE_IST_252;',
    '  }',
    '  window.isTodaySsDateTimeRelaxed252_ = isTodaySsDateTimeRelaxed252_;',
    '',
    '  function applyCalmTodayBadge252_(prefix) {',
    '    if (!isTodaySsDateTimeRelaxed252_()) return false;',
    '    var payEl = document.getElementById(prefix + "PayAtV128");',
    '    if (payEl) {',
    '      payEl.removeAttribute("min");',
    '      payEl.removeAttribute("max");',
    '      if (!payEl.value && typeof window.getCurrentLocalDateTimeInputValV128 === "function") {',
    '        payEl.value = window.getCurrentLocalDateTimeInputValV128();',
    '      }',
    '    }',
    '    var adDt = document.getElementById("adDate");',
    '    if (adDt) adDt.removeAttribute("min");',
    '    var wrap = document.getElementById(prefix + "SlaWrapV128");',
    '    var badge = document.getElementById(prefix + "SlaBadgeV128");',
    '    var box = document.getElementById(prefix + "SlaWarnBoxV128");',
    '    if (wrap) {',
    '      wrap.style.borderColor = "#86efac";',
    '      wrap.style.background = "#f0fdf4";',
    '      var lbl = wrap.querySelector("label");',
    '      if (lbl && lbl.innerHTML.indexOf("Today Relaxed") === -1) {',
    '        lbl.innerHTML = lbl.innerHTML.replace("(1-Hour Entry Rule) *", "(Today Only: Older Date &amp; Time Allowed)");',
    '      }',
    '    }',
    '    if (badge) {',
    '      badge.style.display = "inline-block";',
    '      badge.style.background = "#dcfce7";',
    '      badge.style.borderColor = "#86efac";',
    '      badge.style.color = "#166534";',
    '      badge.innerHTML = "&#9989; Today Only (" + RELAX_DATE_IST_252 + "): Older screenshot/payment date &amp; time allowed &mdash; no duplicate screenshots.";',
    '    }',
    '    if (box) {',
    '      box.style.display = "none";',
    '      box.innerHTML = "";',
    '    }',
    '    return true;',
    '  }',
    '',
    '  function installClientSlaRelaxHooks252_() {',
    '    if (typeof window.evaluatePaymentDelayMinutesV128 === "function" && !window.evaluatePaymentDelayMinutesV128.__v252Wrapped) {',
    '      window.evaluatePaymentDelayMinutesV128 = (function(_origEval) {',
    '        return function(prefix) {',
    '          if (isTodaySsDateTimeRelaxed252_()) return 0;',
    '          return _origEval.apply(this, arguments);',
    '        };',
    '      })(window.evaluatePaymentDelayMinutesV128);',
    '      window.evaluatePaymentDelayMinutesV128.__v252Wrapped = true;',
    '    }',
    '',
    '    if (typeof window.updatePaymentSlaBannerV128 === "function" && !window.updatePaymentSlaBannerV128.__v252Wrapped) {',
    '      window.updatePaymentSlaBannerV128 = (function(_origBanner) {',
    '        return function(prefix) {',
    '          if (applyCalmTodayBadge252_(prefix)) return;',
    '          return _origBanner.apply(this, arguments);',
    '        };',
    '      })(window.updatePaymentSlaBannerV128);',
    '      window.updatePaymentSlaBannerV128.__v252Wrapped = true;',
    '    }',
    '',
    '    if (typeof window.assertPaymentSlaReadyBeforeSubmitV128 === "function" && !window.assertPaymentSlaReadyBeforeSubmitV128.__v252Wrapped) {',
    '      window.assertPaymentSlaReadyBeforeSubmitV128 = (function(_origAssert) {',
    '        return function(prefix) {',
    '          if (isTodaySsDateTimeRelaxed252_()) {',
    '            applyCalmTodayBadge252_(prefix);',
    '            return "";',
    '          }',
    '          return _origAssert.apply(this, arguments);',
    '        };',
    '      })(window.assertPaymentSlaReadyBeforeSubmitV128);',
    '      window.assertPaymentSlaReadyBeforeSubmitV128.__v252Wrapped = true;',
    '    }',
    '',
    '    if (typeof window.renderPaymentSlaWidgetHtmlV128 === "function" && !window.renderPaymentSlaWidgetHtmlV128.__v252Wrapped) {',
    '      window.renderPaymentSlaWidgetHtmlV128 = (function(_origRenderSla) {',
    '        return function(prefix, labelTitle) {',
    '          var html = _origRenderSla.apply(this, arguments);',
    '          if (isTodaySsDateTimeRelaxed252_()) {',
    '            setTimeout(function(){ applyCalmTodayBadge252_(prefix); }, 0);',
    '          }',
    '          return html;',
    '        };',
    '      })(window.renderPaymentSlaWidgetHtmlV128);',
    '      window.renderPaymentSlaWidgetHtmlV128.__v252Wrapped = true;',
    '    }',
    '',
    '    if (isTodaySsDateTimeRelaxed252_()) {',
    '      applyCalmTodayBadge252_("ad");',
    '      applyCalmTodayBadge252_("df");',
    '      applyCalmTodayBadge252_("ex");',
    '    }',
    '  }',
    '',
    '  installClientSlaRelaxHooks252_();',
    '  setTimeout(installClientSlaRelaxHooks252_, 180);',
    '  document.addEventListener("click", function() {',
    '    if (!isTodaySsDateTimeRelaxed252_()) return;',
    '    setTimeout(function() {',
    '      if (document.getElementById("adSlaWrapV128")) applyCalmTodayBadge252_("ad");',
    '      if (document.getElementById("dfSlaWrapV128")) applyCalmTodayBadge252_("df");',
    '      if (document.getElementById("exSlaWrapV128")) applyCalmTodayBadge252_("ex");',
    '    }, 30);',
    '  }, { passive: true, capture: true });',
    '})();',
    '<\/script>'
  ].join('\n');
}

function smyk252_injectClientPatchIntoRawHtml_(rawHtml) {
  var h = String(rawHtml || '');
  if (!h || h.indexOf('smykTodaySsRelaxClientV252Js') !== -1 || h.indexOf('smykHyperGzPayload251') !== -1) {
    return h;
  }
  var tag = smyk252_buildClientRelaxScriptHtml_();
  var idxB = h.lastIndexOf('</body>');
  if (idxB !== -1) {
    return h.slice(0, idxB) + '\n' + tag + '\n' + h.slice(idxB);
  }
  return h + '\n' + tag;
}

/* --------------------------------------------------------------------------
 * 3. HOOK INTO Z99 HYPER-SPEED SHELL BUILDER + FALLBACK PLAIN doGet
 * -------------------------------------------------------------------------- */
(function installHyperSpeedAndPlainHtmlHooksV252_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  // Hook inside Z99's pre-compression HTML tuner so the compressed 1MB shell includes v25.2 cleanly!
  if (typeof g.smyk251_tuneFullHtmlBeforeCompress_ === 'function' && !g.smyk251_tuneFullHtmlBeforeCompress_.__v252Wrapped) {
    g.smyk251_tuneFullHtmlBeforeCompress_ = (function(_origTune251) {
      return function(rawHtml) {
        var withV252 = smyk252_injectClientPatchIntoRawHtml_(rawHtml);
        return _origTune251.call(this, withV252);
      };
    })(g.smyk251_tuneFullHtmlBeforeCompress_);
    g.smyk251_tuneFullHtmlBeforeCompress_.__v252Wrapped = true;
  }

  // Also hook doGet for ?plain=1 or non-Z99 HTML responses
  if (typeof g.doGet === 'function' && !g.doGet.__v252PlainHook) {
    g.doGet = (function(_origDoGet) {
      return function(e) {
        var out = _origDoGet.apply(this, arguments);
        try {
          if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
            var c = out.getContent();
            if (c && c.length > 150000 && c.indexOf('smykHyperGzPayload251') === -1 && c.indexOf('smykTodaySsRelaxClientV252Js') === -1) {
              var patched = smyk252_injectClientPatchIntoRawHtml_(c);
              var cSc = '<' + '/script>';
              patched = patched.replace(new RegExp('<script\\b[^>]*>[\\s\\S]*?' + cSc, 'gi'), function(blk) {
                var oe = blk.indexOf('>');
                if (oe === -1 || blk.length < 10) return blk;
                var inn = blk.slice(oe + 1, blk.length - 9)
                  .replace(/<\/body>/gi, '\\x3c/body>')
                  .replace(/<\/html>/gi, '\\x3c/html>')
                  .replace(/<\/head>/gi, '\\x3c/head>');
                return blk.slice(0, oe + 1) + inn + blk.slice(blk.length - 9);
              });
              out.setContent(patched);
            }
          }
        } catch (_eDg252) {}
        return out;
      };
    })(g.doGet);
    g.doGet.__v252PlainHook = true;
  }
})();
