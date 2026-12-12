/* ============================================================================
 * SAMYAK ONE PORTAL — ZZZZ_SamyakQueueCleanupAndRoutingV291.gs (v29.1.1)
 * ----------------------------------------------------------------------------
 * Trimmed, General & 100% Sequence-Free Governance, Cleanup & Visual Stage
 * Drawer for Samyak One Portal Hub (1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY)
 *
 * - File-Order Independent & Execution-Order Independent (0 Backticks)
 * - Sequence-Free Stages: "In Review" | "Proof Needed" | "Final Decision" | "Cleared"
 * - Explicit "Pending On: [First Name]" across 8 Owners + CMD + Auto-Heal
 * - Strict Data-Validation Safe (e.g. ByLoan Col V = "Verified - Settled")
 *
 * Single Entry Point: RUN_SAMYAK_GOVERNANCE_V291()
 * (Or run either helper independently in any order.)
 * ============================================================================ */

var SMYK_GOV291_CFG = {
  VERSION: "v29.1.1-GENERAL-SEQUENCE-FREE",
  HUB_SS_ID: "1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY",
  VAULT_TAB: "_Instant_AllPages_Vault_V266",
  VAULT_KEY: "ROLE_ACTIONS_INDEX_V267",
  WHITELIST_PHONES: ["7413895777", "9549475000", "9772271081", "9105106105"],
  BYLOAN_VALID_STATUSES: {
    "pending verification": "Pending Verification",
    "bank charges posted": "Bank Charges Posted",
    "student installment confirmed": "Student Installment Confirmed",
    "proof requested from branch": "Proof Requested from Branch",
    "duplicate - closed": "Duplicate - Closed",
    "verified - settled": "Verified - Settled"
  },
  BRAND_KEYWORDS: [
    "gopalpura", "pratap nagar", "vidhyadhar", "vaishali", "raja park",
    "talwandi", "jagatpura", "brahmpuri", "kalkaji", "gumanpura", "niwaru",
    "malviya", "south bopal", "borkheda", "sodala", "murlipura", "banipark",
    "muhana", "station road", "sanganer", "lohegaon", "sirsi", "hathoj",
    "agra road", "mansarovar", "jhotwara", "bhankrota", "tonk phatak",
    "chitrakoot", "kalwar", "madhyam marg", "dcm", "ajmer rd", "ridhi sidhi"
  ]
};

function smykGov291_clean_(v) {
  return v === null || v === undefined ? "" : String(v).replace(/[\u00A0\u200B-\u200D\uFEFF]/g, " ").replace(/\s+/g, " ").trim();
}

function smykGov291_num_(v) {
  if (typeof v === "number") return isNaN(v) ? 0 : v;
  var n = parseFloat(String(v === null || v === undefined ? "" : v).replace(/[^0-9.\-]/g, ""));
  return isNaN(n) ? 0 : n;
}

function smykGov291_istNow_() {
  return Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MMM-yyyy HH:mm") + " IST";
}

function smykGov291_isBrandOwned_(branchName) {
  var b = smykGov291_clean_(branchName).toLowerCase();
  if (!b) return false;
  var kws = SMYK_GOV291_CFG.BRAND_KEYWORDS;
  for (var i = 0; i < kws.length; i++) {
    if (b.indexOf(kws[i]) !== -1) return true;
  }
  return false;
}

function smykGov291_isWhitelistedSamyak_(textBlob) {
  var s = smykGov291_clean_(textBlob).toLowerCase();
  if (!s) return false;
  var phones = SMYK_GOV291_CFG.WHITELIST_PHONES;
  for (var i = 0; i < phones.length; i++) {
    if (s.indexOf(phones[i]) !== -1) return true;
  }
  if (s.indexOf("samyak") !== -1 && s.indexOf("non-samyak") === -1 && s.indexOf("not match") === -1) {
    return true;
  }
  return s.indexOf("samyak educational") !== -1;
}

function smykGov291_ensureHeaderCol_(sheet, headerRow, colTitle) {
  var lastCol = Math.max(1, sheet.getLastColumn());
  var headers = sheet.getRange(headerRow, 1, 1, lastCol).getDisplayValues()[0];
  for (var c = 0; c < headers.length; c++) {
    if (smykGov291_clean_(headers[c]).toLowerCase() === colTitle.toLowerCase()) {
      return c + 1;
    }
  }
  var newCol = lastCol + 1;
  sheet.getRange(headerRow, newCol).setValue(colTitle).setFontWeight("bold");
  return newCol;
}

function smykGov291_stageText_(stageType, pendingOnName) {
  if (stageType === "CLEARED") return "Cleared";
  return stageType + " | Pending On: " + pendingOnName;
}

function smykGov291_runSection_(label, fn, warnings) {
  try {
    fn();
  } catch (err) {
    warnings.push(label + ": " + (err && err.message ? err.message : String(err)));
  }
}

/* ============================================================================
 * 1. GENERAL, SEQUENCE-FREE CLEANUP & 8-OWNER ROUTING
 * ============================================================================ */
function RUN_ONCE_BULK_CLEANUP_LOW_RISK_QUEUES_V291() {
  var ss = SpreadsheetApp.openById(SMYK_GOV291_CFG.HUB_SS_ID);
  var nowIst = smykGov291_istNow_();
  var warnings = [];
  var stats = {
    executedAtIst: nowIst,
    portalCorrectionsClosed: 0,
    portalCorrectionsKept: 0,
    highDiscountAutoCleared: 0,
    byLoanSettledClosed: 0,
    byLoanOpenKept: 0,
    ssAuditCleared: 0,
    ssAuditKeptForShankar: 0,
    securityAlertsAutoHealed: 0,
    securityAlertsKept: 0,
    portalTicketsClosed: 0,
    partnerItemsRouted: 0,
    actionTasksRouted: 0,
    warnings: warnings
  };

  /* A. Portal_Correction_Queue */
  smykGov291_runSection_("Portal_Correction_Queue", function() {
    var pc = ss.getSheetByName("Portal_Correction_Queue");
    if (!pc || pc.getLastRow() < 2) return;
    var pendCol = smykGov291_ensureHeaderCol_(pc, 1, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(pc, 1, "Lifecycle_Stage");
    var cols = Math.max(pc.getLastColumn(), stageCol);
    var vals = pc.getRange(2, 1, pc.getLastRow() - 1, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (!smykGov291_clean_(r[0]) || smykGov291_clean_(r[16])) continue;
      var branch = smykGov291_clean_(r[4]);
      var field = smykGov291_clean_(r[10]);
      var oldAmt = smykGov291_num_(r[12]);
      var newAmt = smykGov291_num_(r[13]);
      var isBrand = smykGov291_isBrandOwned_(branch);

      if (field === "totalFees" && oldAmt > 0 && newAmt < oldAmt && isBrand && ((oldAmt - newAmt) / oldAmt) > 0.40) {
        r[pendCol - 1] = "Meghna / Monika";
        r[stageCol - 1] = smykGov291_stageText_("Proof Needed", "Meghna / Monika");
        stats.portalCorrectionsKept++;
      } else if (!isBrand && (field === "currentStatus" || field === "totalFees")) {
        r[pendCol - 1] = "Priyanka";
        r[stageCol - 1] = smykGov291_stageText_("In Review", "Priyanka");
        stats.partnerItemsRouted++;
      } else {
        r[16] = "AUTO_APPROVED_LOW_RISK_V291";
        r[17] = "V291 Governance Rule";
        r[18] = nowIst;
        r[19] = "Safe non-financial/positive-fee edit auto-cleared";
        r[pendCol - 1] = "Closed";
        r[stageCol - 1] = smykGov291_stageText_("CLEARED", "None");
        stats.portalCorrectionsClosed++;
      }
    }
    pc.getRange(2, 1, vals.length, cols).setValues(vals);
  }, warnings);

  /* B. _High_Discount_Audit_Log (auto-clear <= 40%) */
  smykGov291_runSection_("_High_Discount_Audit_Log", function() {
    var hd = ss.getSheetByName("_High_Discount_Audit_Log");
    if (!hd || hd.getLastRow() < 2) return;
    var pendCol = smykGov291_ensureHeaderCol_(hd, 1, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(hd, 1, "Lifecycle_Stage");
    var cols = Math.max(hd.getLastColumn(), stageCol);
    var vals = hd.getRange(2, 1, hd.getLastRow() - 1, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (!smykGov291_clean_(r[2]) || smykGov291_clean_(r[12])) continue;
      if (smykGov291_num_(r[9]) <= 0.40) {
        r[12] = "AUTO_CLEARED_UNDER_40PCT_V291";
        r[pendCol - 1] = "Closed";
        r[stageCol - 1] = smykGov291_stageText_("CLEARED", "None");
        stats.highDiscountAutoCleared++;
      } else {
        r[pendCol - 1] = "Meghna / Monika";
        r[stageCol - 1] = smykGov291_stageText_("Proof Needed", "Meghna / Monika");
      }
    }
    hd.getRange(2, 1, vals.length, cols).setValues(vals);
  }, warnings);

  /* C. ByLoan_Verification_Queue (strictly uses valid dropdown values in Col V!) */
  smykGov291_runSection_("ByLoan_Verification_Queue", function() {
    var bl = ss.getSheetByName("ByLoan_Verification_Queue");
    if (!bl || bl.getLastRow() < 11) return;
    var pendCol = smykGov291_ensureHeaderCol_(bl, 10, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(bl, 10, "Lifecycle_Stage");
    var cols = Math.max(bl.getLastColumn(), stageCol);
    var vals = bl.getRange(11, 1, bl.getLastRow() - 10, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (!smykGov291_clean_(r[3])) continue;
      var openBal = smykGov291_num_(r[17]);
      var curColV = smykGov291_clean_(r[21]);
      var curLower = curColV.toLowerCase();
      if (openBal <= 0) {
        if (!curColV || curLower === "pending verification") {
          r[21] = "Verified - Settled";
        } else if (!SMYK_GOV291_CFG.BYLOAN_VALID_STATUSES[curLower]) {
          r[21] = "Verified - Settled";
        }
        r[pendCol - 1] = "Closed";
        r[stageCol - 1] = smykGov291_stageText_("CLEARED", "None");
        stats.byLoanSettledClosed++;
      } else {
        if (!curColV || !SMYK_GOV291_CFG.BYLOAN_VALID_STATUSES[curLower]) {
          r[21] = "Pending Verification";
        }
        r[pendCol - 1] = "Shamshad Alam";
        r[stageCol - 1] = smykGov291_stageText_("In Review", "Shamshad Alam");
        stats.byLoanOpenKept++;
      }
    }
    bl.getRange(11, 1, vals.length, cols).setValues(vals);
  }, warnings);

  /* D. SS_Receipt_Form_Audit_2026 (Whitelist 7413895777/9549475000/9772271081/9105106105 + "Samyak" + assign Shankar) */
  smykGov291_runSection_("SS_Receipt_Form_Audit_2026", function() {
    var sa = ss.getSheetByName("SS_Receipt_Form_Audit_2026");
    if (!sa || sa.getLastRow() < 30) return;
    var pendCol = smykGov291_ensureHeaderCol_(sa, 29, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(sa, 29, "Lifecycle_Stage");
    var cols = Math.max(sa.getLastColumn(), stageCol);
    var vals = sa.getRange(30, 1, sa.getLastRow() - 29, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      var incId = smykGov291_clean_(r[1]);
      if (!incId || incId.indexOf("AUD") !== 0) continue;
      var cat = smykGov291_clean_(r[3]).toUpperCase();
      var blob = smykGov291_clean_(r[9]) + " " + smykGov291_clean_(r[13]);
      var tsStr = String(r[2] || "");
      var isNovNoise = (cat === "SS_AMOUNT_OR_TAMPER_MISMATCH" || cat === "DIGITAL_ENTRY_MISSING_SAMYAK_SS" || cat === "MISSING_RECEIPT_OR_SIGNED_FORM_ATTACHMENT")
        && (tsStr.indexOf("2026-11") !== -1 || tsStr.indexOf("Nov") !== -1);

      if (smykGov291_isWhitelistedSamyak_(blob) || isNovNoise) {
        r[15] = smykGov291_isWhitelistedSamyak_(blob) ? "AUTO_CLEARED_SAMYAK_WHITELIST_V291" : "ARCHIVED_NOV_NOISE_V291";
        r[pendCol - 1] = "Closed";
        r[stageCol - 1] = smykGov291_stageText_("CLEARED", "None");
        stats.ssAuditCleared++;
      } else {
        r[15] = "Shankar";
        r[pendCol - 1] = "Shankar";
        r[stageCol - 1] = smykGov291_stageText_("In Review", "Shankar");
        stats.ssAuditKeptForShankar++;
      }
    }
    sa.getRange(30, 1, vals.length, cols).setValues(vals);
  }, warnings);

  /* E. _FoulPlay_Security_Alerts_V250 */
  smykGov291_runSection_("_FoulPlay_Security_Alerts_V250", function() {
    var fp = ss.getSheetByName("_FoulPlay_Security_Alerts_V250");
    if (!fp || fp.getLastRow() < 2) return;
    var pendCol = smykGov291_ensureHeaderCol_(fp, 1, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(fp, 1, "Lifecycle_Stage");
    var cols = Math.max(fp.getLastColumn(), stageCol);
    var vals = fp.getRange(2, 1, fp.getLastRow() - 1, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (!smykGov291_clean_(r[0])) continue;
      var st = smykGov291_clean_(r[15]).toUpperCase();
      if (st && st !== "OPEN") continue;
      var sig = smykGov291_clean_(r[4]).toUpperCase();
      if (sig === "WRONG_CITY_LOGIN" || sig === "UNTRUSTED_OFF_BRANCH_WIFI") {
        r[15] = "AUTO_HEALED_MOBILE_CGNAT_V291";
        r[16] = "Auto-Heal Engine";
        r[pendCol - 1] = "Closed";
        r[stageCol - 1] = smykGov291_stageText_("CLEARED", "None");
        stats.securityAlertsAutoHealed++;
      } else {
        r[pendCol - 1] = "Auto-Heal + Admins";
        r[stageCol - 1] = smykGov291_stageText_("In Review", "Auto-Heal + Admins");
        stats.securityAlertsKept++;
      }
    }
    fp.getRange(2, 1, vals.length, cols).setValues(vals);
  }, warnings);

  /* F. _Portal_Tickets */
  smykGov291_runSection_("_Portal_Tickets", function() {
    var pt = ss.getSheetByName("_Portal_Tickets");
    if (!pt || pt.getLastRow() < 2) return;
    var pendCol = smykGov291_ensureHeaderCol_(pt, 1, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(pt, 1, "Lifecycle_Stage");
    var cols = Math.max(pt.getLastColumn(), stageCol);
    var vals = pt.getRange(2, 1, pt.getLastRow() - 1, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (!smykGov291_clean_(r[0]) || smykGov291_clean_(r[12]).toUpperCase() !== "OPEN") continue;
      if (smykGov291_clean_(r[10]).indexOf("Buddy:") !== -1) {
        r[12] = "AUTO_CLOSED_BUDDY_ANSWERED_V291";
        r[13] = "Resolved automatically by Portal Buddy guidance.";
        r[pendCol - 1] = "Closed";
        r[stageCol - 1] = smykGov291_stageText_("CLEARED", "None");
        stats.portalTicketsClosed++;
      } else {
        r[pendCol - 1] = "Auto-Heal + Admins";
        r[stageCol - 1] = smykGov291_stageText_("In Review", "Auto-Heal + Admins");
      }
    }
    pt.getRange(2, 1, vals.length, cols).setValues(vals);
  }, warnings);

  /* G. Partner Queues (_Partner_Data_Review_Queue & _Partner_Support_Tickets) */
  smykGov291_runSection_("_Partner_Data_Review_Queue", function() {
    var prq = ss.getSheetByName("_Partner_Data_Review_Queue");
    if (!prq || prq.getLastRow() < 2) return;
    var pendCol = smykGov291_ensureHeaderCol_(prq, 1, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(prq, 1, "Lifecycle_Stage");
    var visCol = smykGov291_ensureHeaderCol_(prq, 1, "Visibility_Scope");
    var cols = Math.max(prq.getLastColumn(), visCol);
    var vals = prq.getRange(2, 1, prq.getLastRow() - 1, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (smykGov291_clean_(r[0]) && smykGov291_clean_(r[11]).toUpperCase() === "OPEN") {
        r[7] = "Girish (L2) / Priyanka (L1)";
        r[8] = "ggoyal75top@gmail.com";
        r[pendCol - 1] = "Girish";
        r[stageCol - 1] = smykGov291_stageText_("Escalated", "Girish");
        r[visCol - 1] = "Dev, Komal, Priyanka, Girish, CMD";
        stats.partnerItemsRouted++;
      }
    }
    prq.getRange(2, 1, vals.length, cols).setValues(vals);
  }, warnings);

  smykGov291_runSection_("_Partner_Support_Tickets", function() {
    var pst = ss.getSheetByName("_Partner_Support_Tickets");
    if (!pst || pst.getLastRow() < 2) return;
    var pendCol = smykGov291_ensureHeaderCol_(pst, 1, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(pst, 1, "Lifecycle_Stage");
    var visCol = smykGov291_ensureHeaderCol_(pst, 1, "Visibility_Scope");
    var cols = Math.max(pst.getLastColumn(), visCol);
    var vals = pst.getRange(2, 1, pst.getLastRow() - 1, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (smykGov291_clean_(r[0]) && smykGov291_clean_(r[11]).toUpperCase() === "OPEN") {
        r[10] = "Priyanka (L1) / Girish (L2)";
        r[pendCol - 1] = "Priyanka";
        r[stageCol - 1] = smykGov291_stageText_("In Review", "Priyanka");
        r[visCol - 1] = "Dev, Komal, Priyanka, Girish";
        stats.partnerItemsRouted++;
      }
    }
    pst.getRange(2, 1, vals.length, cols).setValues(vals);
  }, warnings);

  /* H. Action_Tasks (General 8-Owner Assignment) */
  smykGov291_runSection_("Action_Tasks", function() {
    var at = ss.getSheetByName("Action_Tasks");
    if (!at || at.getLastRow() < 2) return;
    var pendCol = smykGov291_ensureHeaderCol_(at, 1, "Pending_On");
    var stageCol = smykGov291_ensureHeaderCol_(at, 1, "Lifecycle_Stage");
    var cols = Math.max(at.getLastColumn(), stageCol);
    var vals = at.getRange(2, 1, at.getLastRow() - 1, cols).getValues();
    for (var i = 0; i < vals.length; i++) {
      var r = vals[i];
      if (!smykGov291_clean_(r[0])) continue;
      var st = smykGov291_clean_(r[8]).toLowerCase();
      if (st === "done" || st === "closed" || st === "resolved") continue;
      var blob = (smykGov291_clean_(r[2]) + " " + smykGov291_clean_(r[3]) + " " + smykGov291_clean_(r[14])).toLowerCase();
      var owner = "Meghna / Monika", email = "monikasain223@gmail.com";
      if (blob.indexOf("loan") !== -1 || blob.indexOf("byloan") !== -1) {
        owner = "Shamshad Alam"; email = "sham9549813971@gmail.com";
      } else if (blob.indexOf("hisab") !== -1 || blob.indexOf("expense") !== -1 || blob.indexOf("payment") !== -1 || blob.indexOf("upi") !== -1 || blob.indexOf("receipt") !== -1) {
        owner = "Shankar"; email = "slsharma365@gmail.com";
      } else if (blob.indexOf("partner") !== -1 || blob.indexOf("franchise") !== -1) {
        owner = "Priyanka"; email = "";
      } else if (blob.indexOf("hr") !== -1 || blob.indexOf("payroll") !== -1 || blob.indexOf("salary") !== -1 || blob.indexOf("faculty") !== -1 || blob.indexOf("hiring") !== -1 || blob.indexOf("onboard") !== -1) {
        owner = "Rakesh"; email = "rklodi95@gmail.com";
      } else if (blob.indexOf("infra") !== -1 || blob.indexOf("lab") !== -1 || blob.indexOf("ac ") !== -1 || blob.indexOf("facility") !== -1) {
        owner = "Zahid"; email = "";
      } else if (blob.indexOf("cctv") !== -1 || blob.indexOf("network") !== -1 || blob.indexOf("pc ") !== -1 || blob.indexOf("hardware") !== -1) {
        owner = "Ankit"; email = "";
      } else if (blob.indexOf("portal") !== -1 || blob.indexOf("bug") !== -1 || blob.indexOf("security") !== -1) {
        owner = "Auto-Heal + Admins"; email = "";
      }
      r[4] = owner;
      if (email) r[5] = email;
      r[pendCol - 1] = owner;
      r[stageCol - 1] = smykGov291_stageText_("In Review", owner);
      stats.actionTasksRouted++;
    }
    at.getRange(2, 1, vals.length, cols).setValues(vals);
  }, warnings);

  Logger.log("=== SAMYAK V291 CLEANUP & ROUTING SUMMARY ===\n" + JSON.stringify(stats, null, 2));
  return stats;
}

/* ============================================================================
 * 2. GENERAL, SEQUENCE-FREE VISUAL STAGE DRAWER ACTIVATION (ALL ROLES)
 * ============================================================================ */
function smykGov291_buildUniversalDrawerHtml_() {
  var css = [
    '<style id="smykStageDrawerV291Css">',
    '.smyk-stage-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700;background:#eef2ff;color:#1e3a8a;border:1px solid #c7d2fe}',
    '.smyk-pending-tag{display:inline-block;padding:2px 7px;border-radius:6px;font-size:10px;font-weight:700;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;margin-left:4px}',
    '.smyk-meta-grid{display:grid;grid-template-columns:1fr;gap:4px;margin:8px 0;padding:8px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;font-size:11px;color:#334155}',
    '.smyk-rec-pill{display:inline-block;padding:2px 8px;border-radius:6px;font-size:10px;font-weight:700}',
    '.smyk-rec-safe{background:#dcfce7;color:#166534}',
    '.smyk-rec-check{background:#fef9c3;color:#854d0e}',
    '.smyk-rec-hold{background:#fee2e2;color:#991b1b}',
    '</style>'
  ].join("");

  var js = [
    '<script id="smykStageDrawerV291Js">',
    '(function(){',
    '  if(window.__SMYK_GOV291_ACTIVE__)return;',
    '  window.__SMYK_GOV291_ACTIVE__=1;',
    '  window.smykGov291RenderStageCard=function(t){',
    '    var recCls=t.recType==="SAFE"?"smyk-rec-safe":(t.recType==="HOLD"?"smyk-rec-hold":"smyk-rec-check");',
    '    return "<div><span class=\\"smyk-stage-pill\\">"+(t.stageLabel||"In Review")+"</span>"',
    '      +"<span class=\\"smyk-pending-tag\\">Pending On: "+(t.pendingOn||"Owner")+"</span></div>"',
    '      +"<div class=\\"smyk-meta-grid\\">"',
    '      +"<div><b>Who &amp; When:</b> "+(t.whoWhen||"-")+"</div>"',
    '      +"<div><b>What Changed:</b> "+(t.whatChanged||"-")+"</div>"',
    '      +"<div><b>Impact:</b> "+(t.impact||"-")+"</div>"',
    '      +"<div><b>Recommendation:</b> <span class=\\"smyk-rec-pill "+recCls+"\\">"+(t.recommendation||"Check Proof")+"</span></div>"',
    '      +"</div>";',
    '  };',
    '})();',
    '</script>'
  ].join("");

  return css + "\n" + js;
}

function RUN_ONCE_ACTIVATE_STAGE_LIFECYCLE_DRAWER_V291() {
  var g = "undefined" !== typeof globalThis ? globalThis : this;
  var ss = SpreadsheetApp.openById(SMYK_GOV291_CFG.HUB_SS_ID);
  var compiled = false;
  if (typeof g.smykRad267_compileRoleActionIndexNow_ === "function") {
    compiled = Boolean(g.smykRad267_compileRoleActionIndexNow_(ss));
  }
  var summary = {
    version: SMYK_GOV291_CFG.VERSION,
    activatedAtIst: smykGov291_istNow_(),
    vaultPresent: Boolean(ss.getSheetByName(SMYK_GOV291_CFG.VAULT_TAB)),
    roleIndexBuilt: compiled
  };
  Logger.log("=== SAMYAK V291 STAGE DRAWER ACTIVATED ===\n" + JSON.stringify(summary, null, 2));
  return summary;
}

/* ============================================================================
 * 3. SINGLE SEQUENCE-FREE ENTRY POINT (RUN ANYTIME, IN ANY ORDER)
 * ============================================================================ */
function RUN_SAMYAK_GOVERNANCE_V291() {
  var cleanup = RUN_ONCE_BULK_CLEANUP_LOW_RISK_QUEUES_V291();
  var drawer = RUN_ONCE_ACTIVATE_STAGE_LIFECYCLE_DRAWER_V291();
  return { cleanup: cleanup, drawer: drawer };
}