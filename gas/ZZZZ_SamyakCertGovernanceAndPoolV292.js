/* ============================================================================
 * SAMYAK ONE PORTAL — ZZZZ_SamyakCertGovernanceAndPoolV292.gs (v29.2.3)
 * ----------------------------------------------------------------------------
 * Sequence-Free, Number-Free, 0-Backtick, Zero-Top-Level-State Certification
 * Settings, DB-Ready Voucher Pool, Freshness Window, Brand Icons/SVG Logos
 * & CMD Deviation Engine.
 * Safe when moved up/down in Apps Script file order, when functions are
 * reordered, or when Sheet rows/columns are moved up/down/left/right.
 *
 * Key Locked Rules:
 *   - Configurable in Admin -> Settings -> Certifications (_Certification_Settings_Config)
 *   - Unified Counselor Initiation from BOTH Action Items & Certification Forms
 *   - Counselor can directly apply for ELIGIBLE students ONLY
 *   - Freshness Window: Enrolled within Course Duration + max 30 days (1 month)
 *     Old admissions are blocked and require CMD-Only Deviation Approval
 *   - Any deviation (old admission, discount > 20%, fee < Rs.10,000, due > 0,
 *     same-exam repeat, SAP < 30 days) -> CMD-Only Approval (_Cert_Deviation_Approvals)
 *   - Brand Icons & Inline SVG Logos included for standout UI cards
 *
 * Entry Point: RUN_SETUP_CERT_GOVERNANCE_V292()
 * ============================================================================ */

function smykCert292_cfg_() {
  return {
    VERSION: "v29.2.3-ICONS-LOGOS-AND-CMD-DEVIATION",
    HUB_SS_ID: "1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY",
    SETTINGS_TAB: "_Certification_Settings_Config",
    POOL_TAB: "_Voucher_Credential_Pool",
    DEVIATION_TAB: "_Cert_Deviation_Approvals",
    DEFAULT_GRACE_DAYS: 30,
    SETTINGS_HEADERS: [
      "Track_Key", "Display_Title", "Brand_Icon", "Brand_Accent_Hex",
      "Initiator_Mode", "Voucher_Pool_Required",
      "Max_Discount_Pct_First", "Min_Fee_Per_Voucher_Rs", "Partner_Pay_First",
      "Lands_On_Owner", "Visibility_Roles", "Assignment_Mode",
      "External_Portal_URL", "Min_Training_Days", "Fixed_Slot_Required",
      "Max_Grace_Days_After_Course", "Deviation_Approver", "Required_Docs_And_Rules"
    ],
    POOL_HEADERS: [
      "Pool_Item_ID", "Track_Key", "Vendor_Login_Or_Voucher", "Vendor_Password_Or_Pin",
      "Pool_Status", "Allotted_Enrolment_ID", "Allotted_Student_Name", "Branch",
      "Voucher_Tier", "Partner_Payment_Ref", "Allotted_By", "Allotted_At_IST"
    ],
    DEVIATION_HEADERS: [
      "Deviation_ID", "Track_Key", "Enrolment_ID", "Student_Name", "Branch",
      "Requested_By", "Source_Surface", "Deviation_Reason", "Pending_On",
      "Approval_Status", "Approved_By", "Requested_At_IST", "Decided_At_IST"
    ],
    DEFAULT_TRACKS: [
      [
        "TALLY", "Tally Official Certification", "📊", "#0f766e",
        "Counselor (Action Item / Form)", "YES", 0.20, 10000,
        "YES", "Anand", "Admins, Shankar, Counselor", "AUTO_OR_MANUAL",
        "https://tallyeducation.com/login/", 0, "NO", 30, "CMD",
        "Module=Tally, Full Fee Paid, Max 20% Discount, Not Cancelled, Within Course+30d, Aadhaar Front+Back"
      ],
      [
        "SAP", "SAP S/4HANA Certification", "🔷", "#0284c7",
        "Counselor (Action Item / Form)", "YES", 0.20, 10000,
        "YES", "Meghna / Monika", "Admins, Shankar, Counselor", "AUTO_OR_MANUAL",
        "https://training.sap.com/", 30, "NO", 30, "CMD",
        "Module=SAP, 30-Day Active Training, Full Fee Paid, Max 20% Discount, Within Course+30d"
      ],
      [
        "MOS_CERTIPORT", "Microsoft MOS / Adobe / Autodesk (Certiport)", "🪟", "#2563eb",
        "Counselor (Action Item / Form)", "YES", 0.20, 10000,
        "YES", "Meghna / Monika", "Admins, Student", "MANUAL_SLOT",
        "https://www.certiport.com/portal/ssl/login.aspx", 0, "YES", 30, "CMD",
        "Certiport Username + NDA Accepted + Fixed Exam Slot + Past-Bank Mock Test + Within Course+30d"
      ],
      [
        "NIELIT", "NIELIT (CCC / CCC+ / O Level / A Level)", "🏛️", "#7c3aed",
        "Counselor (Action Item / Form)", "NO", 0.20, 0,
        "YES", "Sangeeta", "Admins, Student", "EXTERNAL_PORTAL",
        "https://student.nielit.gov.in/", 0, "NO", 30, "CMD",
        "Personal Email/Mobile, Father/Mother Name, Aadhaar/APAAR, Photo+Sig+LTI <=50KB JPEG, Center Choice, Within Course+30d"
      ],
      [
        "NIOS_DISTANCE", "NIOS (10th / 12th) & Distance Programs", "🎓", "#b45309",
        "Counselor (Action Item / Form)", "NO", 0.20, 0,
        "YES", "Sangeeta", "Admins, Student", "EXTERNAL_PORTAL",
        "https://sdmis.nios.ac.in/", 0, "NO", 30, "CMD",
        "Admissions-2026 Distance Fields + Previous Marksheets + Aadhaar + Address Proof + Within Course+30d"
      ],
      [
        "RKCL_RSCIT", "RKCL RS-CIT Official Certification", "💻", "#dc2626",
        "Counselor (Action Item / Form)", "NO", 0.20, 0,
        "YES", "Sangeeta", "Admins, Student", "EXTERNAL_PORTAL",
        "https://www.rkcl.in/", 0, "NO", 30, "CMD",
        "SSC-Matched Name, Father/Husband Name, DOB, Medium (Hindi/English), Photo + Countersigned ID, Within Course+30d"
      ],
      [
        "SAMYAK_QR", "Samyak Official QR Certificate", "🏅", "#16a34a",
        "Student_Only", "NO", 1.00, 0,
        "NO", "Meghna / Monika (Brand) | Priyanka (Partner)", "All", "QR_AUTOPILOT",
        "", 0, "NO", 30, "CMD",
        "NEVER auto-initiated: Student must submit to confirm exact name + Rs.0 Due + CCF Done"
      ]
    ]
  };
}

function getCertTrackVisualsV292() {
  return {
    TALLY: {
      icon: "📊",
      accent: "#0f766e",
      badgeText: "TALLY",
      svg: '<svg viewBox="0 0 36 36" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><rect width="36" height="36" rx="8" fill="#0f766e"/><path d="M9 12h18v3.5H19.8V26h-3.6V15.5H9V12z" fill="#ffffff"/></svg>'
    },
    SAP: {
      icon: "🔷",
      accent: "#0284c7",
      badgeText: "SAP",
      svg: '<svg viewBox="0 0 36 36" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><polygon points="3,8 33,8 25,28 3,28" fill="#0284c7"/><text x="7" y="22" font-family="Arial,sans-serif" font-size="10" font-weight="bold" fill="#ffffff">SAP</text></svg>'
    },
    MOS_CERTIPORT: {
      icon: "🪟",
      accent: "#2563eb",
      badgeText: "CERTIPORT",
      svg: '<svg viewBox="0 0 36 36" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><rect width="36" height="36" rx="8" fill="#1e3a8a"/><rect x="8" y="8" width="9" height="9" fill="#f97316"/><rect x="19" y="8" width="9" height="9" fill="#22c55e"/><rect x="8" y="19" width="9" height="9" fill="#38bdf8"/><rect x="19" y="19" width="9" height="9" fill="#eab308"/></svg>'
    },
    NIELIT: {
      icon: "🏛️",
      accent: "#7c3aed",
      badgeText: "NIELIT",
      svg: '<svg viewBox="0 0 36 36" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><rect width="36" height="36" rx="8" fill="#7c3aed"/><path d="M18 7l10 5v2H8v-2l10-5zm-8 9h3v9h-3v-9zm6.5 0h3v9h-3v-9zm6.5 0h3v9h-3v-9zM8 27h20v2.5H8V27z" fill="#ffffff"/></svg>'
    },
    NIOS_DISTANCE: {
      icon: "🎓",
      accent: "#b45309",
      badgeText: "NIOS",
      svg: '<svg viewBox="0 0 36 36" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><rect width="36" height="36" rx="8" fill="#b45309"/><path d="M18 9l12 5.5-12 5.5-12-5.5L18 9zm-7.5 8.5V23c0 2.5 3.4 4.5 7.5 4.5s7.5-2 7.5-4.5v-5.5L18 21l-7.5-3.5z" fill="#ffffff"/></svg>'
    },
    RKCL_RSCIT: {
      icon: "💻",
      accent: "#dc2626",
      badgeText: "RKCL",
      svg: '<svg viewBox="0 0 36 36" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><rect width="36" height="36" rx="8" fill="#dc2626"/><rect x="8" y="10" width="20" height="12" rx="2" fill="#ffffff"/><rect x="6" y="24" width="24" height="2.5" rx="1" fill="#ffffff"/></svg>'
    },
    SAMYAK_QR: {
      icon: "🏅",
      accent: "#16a34a",
      badgeText: "SAMYAK QR",
      svg: '<svg viewBox="0 0 36 36" width="28" height="28" xmlns="http://www.w3.org/2000/svg"><rect width="36" height="36" rx="8" fill="#16a34a"/><circle cx="18" cy="15" r="7" fill="#ffffff"/><path d="M14 21l-2 8 6-3 6 3-2-8" fill="#fde047"/></svg>'
    }
  };
}

function smykCert292_clean_(v) {
  return v === null || v === undefined ? "" : String(v).replace(/[\u00A0\u200B-\u200D\uFEFF]/g, " ").replace(/\s+/g, " ").trim();
}

function smykCert292_num_(v) {
  if (typeof v === "number") return isNaN(v) ? 0 : v;
  var n = parseFloat(String(v === null || v === undefined ? "" : v).replace(/[^0-9.\-]/g, ""));
  return isNaN(n) ? 0 : n;
}

function smykCert292_istNow_() {
  return Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MMM-yyyy HH:mm") + " IST";
}

function smykCert292_parseDate_(v) {
  if (!v) return null;
  if (Object.prototype.toString.call(v) === "[object Date]" && !isNaN(v.getTime())) return v;
  var d = new Date(v);
  return isNaN(d.getTime()) ? null : d;
}

function smykCert292_colMap_(headers) {
  var map = {};
  for (var i = 0; i < headers.length; i++) {
    var key = smykCert292_clean_(headers[i]);
    if (key) map[key] = i;
  }
  return map;
}

function smykCert292_ensureSettingsSheet_(ss) {
  var cfg = smykCert292_cfg_();
  var sh = ss.getSheetByName(cfg.SETTINGS_TAB);
  var headers = cfg.SETTINGS_HEADERS;
  if (!sh) {
    sh = ss.insertSheet(cfg.SETTINGS_TAB);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#1e293b").setFontColor("#ffffff");
    sh.getRange(2, 1, cfg.DEFAULT_TRACKS.length, headers.length).setValues(cfg.DEFAULT_TRACKS);
    sh.setFrozenRows(1);
    return sh;
  }
  var vals = sh.getDataRange().getValues();
  if (!vals.length) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#1e293b").setFontColor("#ffffff");
    sh.getRange(2, 1, cfg.DEFAULT_TRACKS.length, headers.length).setValues(cfg.DEFAULT_TRACKS);
    sh.setFrozenRows(1);
    return sh;
  }
  var colMap = smykCert292_colMap_(vals[0]);
  var trackCol = colMap.hasOwnProperty("Track_Key") ? colMap.Track_Key : 0;
  var existingTracks = {};
  for (var r = 1; r < vals.length; r++) {
    var tk = smykCert292_clean_(vals[r][trackCol]).toUpperCase();
    if (tk) existingTracks[tk] = true;
  }
  var missingRows = [];
  for (var d = 0; d < cfg.DEFAULT_TRACKS.length; d++) {
    var defRow = cfg.DEFAULT_TRACKS[d];
    var defKey = smykCert292_clean_(defRow[0]).toUpperCase();
    if (!existingTracks[defKey]) {
      var aligned = [];
      for (var c = 0; c < vals[0].length; c++) {
        var hName = smykCert292_clean_(vals[0][c]);
        var defIdx = headers.indexOf(hName);
        aligned.push(defIdx >= 0 ? defRow[defIdx] : "");
      }
      missingRows.push(aligned);
    }
  }
  if (missingRows.length > 0) {
    sh.getRange(sh.getLastRow() + 1, 1, missingRows.length, vals[0].length).setValues(missingRows);
  }
  return sh;
}

function smykCert292_ensurePoolSheet_(ss) {
  var cfg = smykCert292_cfg_();
  var sh = ss.getSheetByName(cfg.POOL_TAB);
  var headers = cfg.POOL_HEADERS;
  if (!sh) {
    sh = ss.insertSheet(cfg.POOL_TAB);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0f172a").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  }
  return sh;
}

function smykCert292_ensureDeviationSheet_(ss) {
  var cfg = smykCert292_cfg_();
  var sh = ss.getSheetByName(cfg.DEVIATION_TAB);
  var headers = cfg.DEVIATION_HEADERS;
  if (!sh) {
    sh = ss.insertSheet(cfg.DEVIATION_TAB);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#7f1d1d").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  }
  return sh;
}

/* Admin -> Settings -> Certifications API (Includes Brand Icons & Inline SVG Logos) */
function getCertificationSettingsV292() {
  var cfg = smykCert292_cfg_();
  var visuals = getCertTrackVisualsV292();
  var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
  var sh = smykCert292_ensureSettingsSheet_(ss);
  var vals = sh.getDataRange().getValues();
  var headers = vals[0] || [];
  var colMap = smykCert292_colMap_(headers);
  var trackCol = colMap.hasOwnProperty("Track_Key") ? colMap.Track_Key : 0;
  var out = [];
  for (var i = 1; i < vals.length; i++) {
    var tk = smykCert292_clean_(vals[i][trackCol]).toUpperCase();
    if (!tk) continue;
    var rowObj = {};
    for (var c = 0; c < headers.length; c++) {
      var h = smykCert292_clean_(headers[c]);
      if (h) rowObj[h] = vals[i][c];
    }
    var vis = visuals[tk] || { icon: "📜", accent: "#334155", badgeText: tk, svg: "" };
    if (!rowObj.Brand_Icon) rowObj.Brand_Icon = vis.icon;
    if (!rowObj.Brand_Accent_Hex) rowObj.Brand_Accent_Hex = vis.accent;
    rowObj.Logo_SVG = vis.svg;
    rowObj.Badge_Text = vis.badgeText;
    out.push(rowObj);
  }
  return { ok: true, version: cfg.VERSION, tracks: out };
}

function saveCertificationSettingV292(payload) {
  if (!payload || !payload.Track_Key) return { ok: false, error: "Missing Track_Key" };
  var cfg = smykCert292_cfg_();
  var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
  var sh = smykCert292_ensureSettingsSheet_(ss);
  var vals = sh.getDataRange().getValues();
  var headers = vals[0] || [];
  var colMap = smykCert292_colMap_(headers);
  var trackCol = colMap.hasOwnProperty("Track_Key") ? colMap.Track_Key : 0;
  var wantKey = smykCert292_clean_(payload.Track_Key).toUpperCase();
  var targetRow = -1;
  for (var i = 1; i < vals.length; i++) {
    if (smykCert292_clean_(vals[i][trackCol]).toUpperCase() === wantKey) {
      targetRow = i + 1;
      break;
    }
  }
  if (targetRow === -1) return { ok: false, error: "Track not found: " + payload.Track_Key };
  for (var c = 0; c < headers.length; c++) {
    var key = smykCert292_clean_(headers[c]);
    if (key && key !== "Track_Key" && payload.hasOwnProperty(key)) {
      sh.getRange(targetRow, c + 1).setValue(payload[key]);
    }
  }
  return { ok: true, updatedTrack: payload.Track_Key, updatedAtIst: smykCert292_istNow_() };
}

/* Eligibility, Freshness Window (Course Duration + Max 30 Days) & Distinct-Exam Validator */
function checkCertVoucherEligibilityV292(params) {
  var enrolId = smykCert292_clean_(params && params.enrolmentId);
  var trackKey = smykCert292_clean_(params && params.trackKey).toUpperCase();
  var paidRs = smykCert292_num_(params && params.paidRs);
  var baseFeeRs = smykCert292_num_(params && params.baseFeeRs);
  var dueRs = smykCert292_num_(params && params.dueRs);
  var status = smykCert292_clean_(params && params.studentStatus).toLowerCase();
  var isPartner = Boolean(params && params.isPartner);
  var partnerPaidRef = smykCert292_clean_(params && params.partnerPaidRef);
  var doj = smykCert292_parseDate_(params && params.doj);
  var courseDurationDays = smykCert292_num_(params && params.courseDurationDays);
  var cmdOverrideApproved = Boolean(params && params.cmdApproved && smykCert292_clean_(params && params.approvedBy).toUpperCase() === "CMD");

  if (!enrolId || !trackKey) return { ok: false, eligible: false, requiresCmdDeviation: false, reason: "Enrolment ID and Track are required." };

  var settings = getCertificationSettingsV292().tracks;
  var trackCfg = null;
  for (var i = 0; i < settings.length; i++) {
    if (smykCert292_clean_(settings[i].Track_Key).toUpperCase() === trackKey) { trackCfg = settings[i]; break; }
  }
  if (!trackCfg) return { ok: false, eligible: false, requiresCmdDeviation: false, reason: "Unknown certification track: " + trackKey };

  if (trackKey === "SAMYAK_QR" && Boolean(params && params.autoInitiated)) {
    return { ok: false, eligible: false, requiresCmdDeviation: false, reason: "Samyak QR certificate must be initiated by the student for exact name confirmation." };
  }

  var deviations = [];
  if (status === "cancelled") deviations.push("Student status is Cancelled");
  if (dueRs > 0) deviations.push("Pending fee due Rs. " + dueRs + " (must be Rs. 0)");

  /* Freshness Check: Enrolled within Course Duration + max 30 days (1 month) */
  var cfg = smykCert292_cfg_();
  var graceDays = smykCert292_num_(trackCfg.Max_Grace_Days_After_Course || cfg.DEFAULT_GRACE_DAYS);
  if (doj) {
    var msPerDay = 86400000;
    var daysSinceDoj = Math.floor((new Date().getTime() - doj.getTime()) / msPerDay);
    var maxAllowedDays = (courseDurationDays > 0 ? courseDurationDays : 90) + graceDays;
    if (daysSinceDoj > maxAllowedDays) {
      deviations.push("Old admission: enrolled " + daysSinceDoj + " days ago (eligible window: course duration + " + graceDays + " days max)");
    }
  }

  /* Minimum Training Days Check (e.g. SAP 30 days) */
  var minTrainDays = smykCert292_num_(trackCfg.Min_Training_Days);
  if (minTrainDays > 0 && doj) {
    var activeDays = Math.floor((new Date().getTime() - doj.getTime()) / 86400000);
    if (activeDays < minTrainDays) {
      deviations.push("Active training " + activeDays + " days < required " + minTrainDays + " days");
    }
  }

  var minFee = smykCert292_num_(trackCfg.Min_Fee_Per_Voucher_Rs);
  var maxDisc = smykCert292_num_(trackCfg.Max_Discount_Pct_First || 0.20);
  if (minFee > 0 && paidRs < minFee) {
    deviations.push("Insufficient fee paid (Rs. " + paidRs + " < Rs. " + minFee + " per exam voucher)");
  }
  if (baseFeeRs > 0 && paidRs > 0) {
    var actualDisc = (baseFeeRs - paidRs) / baseFeeRs;
    if (actualDisc > maxDisc) {
      deviations.push("Discount " + Math.round(actualDisc * 100) + "% exceeds max allowed " + Math.round(maxDisc * 100) + "%");
    }
  }
  if (isPartner && smykCert292_clean_(trackCfg.Partner_Pay_First).toUpperCase() === "YES" && !partnerPaidRef) {
    deviations.push("Partner center must submit voucher payment proof first");
  }

  /* Check prior vouchers in _Voucher_Credential_Pool by header name (column-order independent) */
  var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
  var poolSh = smykCert292_ensurePoolSheet_(ss);
  var poolVals = poolSh.getDataRange().getValues();
  var pMap = smykCert292_colMap_(poolVals[0] || []);
  var colEnrol = pMap.hasOwnProperty("Allotted_Enrolment_ID") ? pMap.Allotted_Enrolment_ID : 5;
  var colTrack = pMap.hasOwnProperty("Track_Key") ? pMap.Track_Key : 1;

  var priorCount = 0;
  for (var p = 1; p < poolVals.length; p++) {
    if (smykCert292_clean_(poolVals[p][colEnrol]) === enrolId) {
      priorCount++;
      if (smykCert292_clean_(poolVals[p][colTrack]).toUpperCase() === trackKey) {
        deviations.push("Already allotted a " + trackKey + " voucher (additional voucher must be a different exam track)");
        break;
      }
    }
  }

  var maxVouchersAllowed = minFee > 0 ? Math.max(1, Math.floor(paidRs / minFee)) : 1;
  if (priorCount >= maxVouchersAllowed) {
    deviations.push("Voucher quota reached (" + priorCount + "/" + maxVouchersAllowed + " used for Rs. " + paidRs + " fees)");
  }

  if (deviations.length > 0 && !cmdOverrideApproved) {
    return {
      ok: true,
      eligible: false,
      requiresCmdDeviation: true,
      deviationApprover: "CMD",
      brandIcon: trackCfg.Brand_Icon,
      brandAccent: trackCfg.Brand_Accent_Hex,
      reason: deviations.join("; ")
    };
  }

  return {
    ok: true,
    eligible: true,
    requiresCmdDeviation: false,
    cmdOverrideUsed: cmdOverrideApproved,
    voucherTier: priorCount === 0 ? "Initial_Voucher" : "Additional_Different_Exam",
    landsOn: trackCfg.Lands_On_Owner,
    assignmentMode: trackCfg.Assignment_Mode,
    brandIcon: trackCfg.Brand_Icon,
    brandAccent: trackCfg.Brand_Accent_Hex,
    logoSvg: trackCfg.Logo_SVG
  };
}

/* Unified Counselor Initiation (Same logic from Action Items OR Certification Forms) */
function initiateCounselorCertV292(params) {
  var check = checkCertVoucherEligibilityV292(params);
  if (!check.ok) return check;

  if (!check.eligible) {
    if (Boolean(params && params.requestCmdDeviation)) {
      var cfg = smykCert292_cfg_();
      var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
      var devSh = smykCert292_ensureDeviationSheet_(ss);
      var devId = "DEV-" + new Date().getTime();
      var rowObj = {
        Deviation_ID: devId,
        Track_Key: smykCert292_clean_(params.trackKey).toUpperCase(),
        Enrolment_ID: smykCert292_clean_(params.enrolmentId),
        Student_Name: smykCert292_clean_(params.studentName),
        Branch: smykCert292_clean_(params.branch),
        Requested_By: smykCert292_clean_(params.requestedBy || "Counselor"),
        Source_Surface: smykCert292_clean_(params.sourceSurface || "Action_Item_Or_Form"),
        Deviation_Reason: check.reason,
        Pending_On: "CMD",
        Approval_Status: "Awaiting CMD Approval",
        Approved_By: "",
        Requested_At_IST: smykCert292_istNow_(),
        Decided_At_IST: ""
      };
      var headers = devSh.getRange(1, 1, 1, devSh.getLastColumn()).getValues()[0];
      var outRow = [];
      for (var c = 0; c < headers.length; c++) {
        var h = smykCert292_clean_(headers[c]);
        outRow.push(rowObj.hasOwnProperty(h) ? rowObj[h] : "");
      }
      devSh.appendRow(outRow);
      return {
        ok: true,
        submitted: false,
        queuedForCmdDeviation: true,
        deviationId: devId,
        pendingOn: "CMD",
        reason: check.reason
      };
    }
    return {
      ok: true,
      submitted: false,
      requiresCmdDeviation: true,
      pendingOn: "CMD",
      reason: "Counselor can directly apply for eligible students only. Deviation requires CMD approval: " + check.reason
    };
  }

  return allotCertVoucherFromPoolV292(params);
}

/* CMD-Only Deviation Approval */
function approveCertDeviationCmdV292(params) {
  var approver = smykCert292_clean_(params && params.approverRole).toUpperCase();
  if (approver !== "CMD") {
    return { ok: false, error: "Blocked: Only CMD can approve certification eligibility deviations." };
  }
  var devId = smykCert292_clean_(params && params.deviationId);
  if (!devId) return { ok: false, error: "Missing deviationId" };

  var cfg = smykCert292_cfg_();
  var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
  var devSh = smykCert292_ensureDeviationSheet_(ss);
  var vals = devSh.getDataRange().getValues();
  var dMap = smykCert292_colMap_(vals[0] || []);
  var colId = dMap.hasOwnProperty("Deviation_ID") ? dMap.Deviation_ID : 0;

  for (var i = 1; i < vals.length; i++) {
    if (smykCert292_clean_(vals[i][colId]) === devId) {
      var rowNum = i + 1;
      if (dMap.hasOwnProperty("Approval_Status")) devSh.getRange(rowNum, dMap.Approval_Status + 1).setValue("CMD Approved");
      if (dMap.hasOwnProperty("Approved_By")) devSh.getRange(rowNum, dMap.Approved_By + 1).setValue("CMD");
      if (dMap.hasOwnProperty("Pending_On")) devSh.getRange(rowNum, dMap.Pending_On + 1).setValue("Resolved");
      if (dMap.hasOwnProperty("Decided_At_IST")) devSh.getRange(rowNum, dMap.Decided_At_IST + 1).setValue(smykCert292_istNow_());
      return { ok: true, deviationId: devId, status: "CMD Approved", decidedAtIst: smykCert292_istNow_() };
    }
  }
  return { ok: false, error: "Deviation_ID not found: " + devId };
}

/* Auto-Assign Available Credential/Voucher from DB Pool (Lock-safe & Column-order independent) */
function allotCertVoucherFromPoolV292(params) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return { ok: false, allotted: false, reason: "Pool busy; please retry in a moment." };
  }
  try {
    var check = checkCertVoucherEligibilityV292(params);
    if (!check.eligible) return check;

    var cfg = smykCert292_cfg_();
    var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
    var poolSh = smykCert292_ensurePoolSheet_(ss);
    var vals = poolSh.getDataRange().getValues();
    var pMap = smykCert292_colMap_(vals[0] || []);
    var trackKey = smykCert292_clean_(params.trackKey).toUpperCase();

    var colId = pMap.hasOwnProperty("Pool_Item_ID") ? pMap.Pool_Item_ID : 0;
    var colTrack = pMap.hasOwnProperty("Track_Key") ? pMap.Track_Key : 1;
    var colLogin = pMap.hasOwnProperty("Vendor_Login_Or_Voucher") ? pMap.Vendor_Login_Or_Voucher : 2;
    var colStatus = pMap.hasOwnProperty("Pool_Status") ? pMap.Pool_Status : 4;

    for (var i = 1; i < vals.length; i++) {
      if (smykCert292_clean_(vals[i][colTrack]).toUpperCase() === trackKey && smykCert292_clean_(vals[i][colStatus]).toUpperCase() === "AVAILABLE") {
        var rowNum = i + 1;
        var rowUpdates = {
          Pool_Status: "ALLOTTED",
          Allotted_Enrolment_ID: smykCert292_clean_(params.enrolmentId),
          Allotted_Student_Name: smykCert292_clean_(params.studentName),
          Branch: smykCert292_clean_(params.branch),
          Voucher_Tier: check.voucherTier,
          Partner_Payment_Ref: smykCert292_clean_(params.partnerPaidRef || "BRAND_DEFAULT"),
          Allotted_By: smykCert292_clean_(params.allottedBy || check.landsOn),
          Allotted_At_IST: smykCert292_istNow_()
        };
        var rowArr = vals[i].slice();
        for (var field in rowUpdates) {
          if (rowUpdates.hasOwnProperty(field) && pMap.hasOwnProperty(field)) {
            rowArr[pMap[field]] = rowUpdates[field];
          }
        }
        poolSh.getRange(rowNum, 1, 1, rowArr.length).setValues([rowArr]);
        return {
          ok: true,
          allotted: true,
          poolItemId: vals[i][colId],
          loginOrVoucher: vals[i][colLogin],
          landsOn: check.landsOn,
          voucherTier: check.voucherTier,
          brandIcon: check.brandIcon,
          brandAccent: check.brandAccent
        };
      }
    }
    return { ok: true, allotted: false, queuedFor: check.landsOn, reason: "No AVAILABLE pool stock for " + trackKey + " — queued for " + check.landsOn };
  } finally {
    lock.releaseLock();
  }
}

function RUN_SETUP_CERT_GOVERNANCE_V292() {
  var cfg = smykCert292_cfg_();
  var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
  var s1 = smykCert292_ensureSettingsSheet_(ss);
  var s2 = smykCert292_ensurePoolSheet_(ss);
  var s3 = smykCert292_ensureDeviationSheet_(ss);
  var out = {
    version: cfg.VERSION,
    setupAtIst: smykCert292_istNow_(),
    settingsTab: s1.getName(),
    settingsRows: Math.max(0, s1.getLastRow() - 1),
    poolTab: s2.getName(),
    poolRows: Math.max(0, s2.getLastRow() - 1),
    deviationTab: s3.getName(),
    deviationRows: Math.max(0, s3.getLastRow() - 1)
  };
  Logger.log("=== SAMYAK V292 CERT SETTINGS, POOL, ICONS & CMD DEVIATION READY ===\n" + JSON.stringify(out, null, 2));
  return out;
}