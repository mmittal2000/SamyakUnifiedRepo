/* ============================================================================
 * SAMYAK ONE PORTAL — ZZZZ_SamyakOneScreenCashDocsAndCertV294.gs (v29.4.3)
 * ----------------------------------------------------------------------------
 * 100% Location-Independent, Sequence-Independent, Zero-Edit Drop-In Module.
 * Paste this FULL file anywhere in Apps Script (top, middle, or bottom)
 * and run RUN_SETUP_V294() once — NO edits to any existing UI or .gs file.
 *
 * Capabilities (v29.4.5-ALL-UNSETTLED-CASH-AND-SETTLE):
 *   1. 1-Screen "Admit + Instant Desk QR" (Zero Tab Hopping):
 *      - Optional "Desk QR Now" shortcut on Admission & Fee forms
 *      - Honors ALL existing payment modes (Cash, Cheque, Paytm QR, Bank, etc.)
 *   2. Student Self-Upload Link for "Docs Pending":
 *      - 1-tap WhatsApp link (?smyk_self_docs=1) for students to upload
 *        pending Aadhaar / Photo / Marksheet directly to Drive + Hub
 *   3. All-Unsettled Branch Cash Ledger + Instant "Settle Now (Make Zero)":
 *      - Shows ALL unsettled Cash Cr (+) & Cash Dr (-) entries (not just today)
 *      - Shows separate Non-Cash table (Cross-Check Only) to catch wrong modes
 *      - Built-in "Settle Now" form with authorized settlement modes + Proof
 *        Capture; settling the full balance brings Unsettled Cash to Rs. 0
 *      - Gentle reminder to take SS + humble note on timing gaps
 *   4. Other Certificates (Tally / NIELIT / RKCL / NIOS) — 1-Click from Name:
 *      - Samyak internal certificates remain 100% automated end-to-end
 *      - Adds 1-click "1-Click Cert" pill beside student names
 *
 * Entry Point: RUN_SETUP_V294()
 * ============================================================================ */

function smyk294_cfg_() {
  return {
    VERSION: "v29.4.5-ALL-UNSETTLED-CASH-AND-SETTLE",
    HUB_SS_ID: "1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY",
    UNIFIED_UPI_VPA: "paytm.s253u3b@pty",
    UNIFIED_UPI_NAME: "Samyak IT Solutions Pvt Ltd",
    DOCS_TAB: "_Student_Pending_Docs_Intake",
    EOD_TAB: "_Branch_Cash_EOD_Log",
    SETTLE_TAB: "_Branch_Cash_Settlements",
    CERT_DISPATCH_TAB: "_External_Cert_Quick_Queue"
  };
}

function smyk294_clean_(v) {
  return v === null || v === undefined ? "" : String(v).replace(/[\u00A0\u200B-\u200D\uFEFF]/g, " ").replace(/\s+/g, " ").trim();
}

function smyk294_istDate_() {
  return Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd");
}

function smyk294_istNow_() {
  return Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MMM-yyyy HH:mm") + " IST";
}

function smyk294_ensureTab_(ss, tabName, headers) {
  var sh = ss.getSheetByName(tabName);
  if (!sh) {
    sh = ss.insertSheet(tabName);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0f172a").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  } else if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0f172a").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  }
  return sh;
}

function smyk294_ensureAllTabs_() {
  var cfg = smyk294_cfg_();
  var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
  smyk294_ensureTab_(ss, cfg.DOCS_TAB, [
    "Timestamp_IST", "Student_Name", "Mobile", "Student_ID", "Doc_Type", "Drive_File_URL", "Source", "Status"
  ]);
  smyk294_ensureTab_(ss, cfg.EOD_TAB, [
    "EOD_Date", "Timestamp_IST", "Branch", "Staff_Email", "Cash_Cr_Rs", "Cash_Dr_Rs", "Net_Portal_Cash_Rs", "Counted_Cash_Rs", "Variance_Rs", "Remarks", "Status"
  ]);
  smyk294_ensureTab_(ss, cfg.SETTLE_TAB, [
    "Timestamp_IST", "Settle_Date", "Branch", "Staff_Email", "Amount_Settled_Rs", "Authorised_Mode", "Reference_Or_Custodian", "Proof_URL", "Remaining_Unsettled_Rs", "Remarks", "Status"
  ]);
  smyk294_ensureTab_(ss, cfg.CERT_DISPATCH_TAB, [
    "Timestamp_IST", "Student_Name", "Mobile", "Student_ID", "Branch", "Course", "Cert_Track", "Triggered_By", "Status"
  ]);
  return ss;
}

function getWebAppUrlV294() {
  try {
    var u = ScriptApp.getService().getUrl();
    if (u) return u;
  } catch (e) {}
  return "";
}

function getDeskQrPayloadV294(studentName, mobile, amountRs, course) {
  var cfg = smyk294_cfg_();
  var amt = Number(String(amountRs || "0").replace(/[^0-9.]/g, "")) || 0;
  var nm = smyk294_clean_(studentName) || "Student";
  var mob = smyk294_clean_(mobile).replace(/\D/g, "").slice(-10);
  var tn = "Samyak " + (smyk294_clean_(course) || "Fee") + (mob ? " " + mob : "");
  var upiUri = "upi://pay?pa=" + encodeURIComponent(cfg.UNIFIED_UPI_VPA) +
    "&pn=" + encodeURIComponent(cfg.UNIFIED_UPI_NAME) +
    (amt > 0 ? "&am=" + encodeURIComponent(amt.toFixed(2)) : "") +
    "&cu=INR&tn=" + encodeURIComponent(tn.slice(0, 48));
  var qrImgUrl = "https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=" + encodeURIComponent(upiUri);
  var waMsg = "Hello " + nm + ", please pay Rs. " + (amt > 0 ? amt : "your fee") + " to Samyak via UPI: " + upiUri;
  return {
    ok: true,
    vpa: cfg.UNIFIED_UPI_VPA,
    merchant: cfg.UNIFIED_UPI_NAME,
    amount: amt,
    upiUri: upiUri,
    qrImgUrl: qrImgUrl,
    waUrl: mob.length === 10 ? ("https://wa.me/91" + mob + "?text=" + encodeURIComponent(waMsg)) : ""
  };
}

function saveStudentSelfDocV294(payload) {
  var cfg = smyk294_cfg_();
  var ss = smyk294_ensureAllTabs_();
  var sh = ss.getSheetByName(cfg.DOCS_TAB);
  var nm = smyk294_clean_(payload && payload.name);
  var mob = smyk294_clean_(payload && payload.mobile).replace(/\D/g, "").slice(-10);
  var sid = smyk294_clean_(payload && payload.studentId);
  var docType = smyk294_clean_(payload && payload.docType) || "Pending_Doc";
  var dataUrl = payload && payload.dataUrl ? String(payload.dataUrl) : "";
  var fileUrl = "";
  if (dataUrl && dataUrl.indexOf("base64,") !== -1) {
    try {
      var parts = dataUrl.split("base64,");
      var mimeMatch = parts[0].match(/data:([^;]+)/);
      var mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
      var ext = mime.indexOf("pdf") !== -1 ? "pdf" : "jpg";
      var bytes = Utilities.base64Decode(parts[1]);
      var blob = Utilities.newBlob(bytes, mime, "SelfDoc_" + (mob || sid || "student") + "_" + docType.replace(/\W+/g, "_") + "." + ext);
      var folderIter = DriveApp.getFoldersByName("Samyak_Student_Self_Docs");
      var folder = folderIter.hasNext() ? folderIter.next() : DriveApp.createFolder("Samyak_Student_Self_Docs");
      var file = folder.createFile(blob);
      fileUrl = file.getUrl();
    } catch (eDrive) {
      fileUrl = "Drive_Save_Error: " + eDrive.message;
    }
  }
  sh.appendRow([smyk294_istNow_(), nm, mob, sid, docType, fileUrl, "Student_Self_Upload", "RECEIVED"]);
  return { ok: true, fileUrl: fileUrl, savedAt: smyk294_istNow_() };
}

function smyk294_getLastZeroSettleDate_(ss, branch) {
  var cfg = smyk294_cfg_();
  var sh = ss.getSheetByName(cfg.SETTLE_TAB);
  if (!sh || sh.getLastRow() < 2) return { lastZeroIso: "", settledSinceRs: 0 };
  var vals = sh.getDataRange().getValues();
  var lastZeroIso = "";
  var settledSinceRs = 0;
  var bLower = smyk294_clean_(branch).toLowerCase();
  for (var r = 1; r < vals.length; r++) {
    var rowBr = smyk294_clean_(vals[r][2]).toLowerCase();
    if (bLower && rowBr && rowBr.indexOf(bLower) === -1) continue;
    var amt = Number(vals[r][4]) || 0;
    var rem = Number(vals[r][8]) || 0;
    var dt = smyk294_clean_(vals[r][1]);
    if (rem <= 0) {
      lastZeroIso = dt;
      settledSinceRs = 0;
    } else {
      settledSinceRs += amt;
    }
  }
  return { lastZeroIso: lastZeroIso, settledSinceRs: Math.round(settledSinceRs) };
}

function smyk294_scanUnsettledTabs_(ss, tabNames, typeLabel, branch, sinceDateIso, outCashTxns, outNonCashTxns) {
  var cashTotal = 0;
  var today = smyk294_istDate_();
  for (var t = 0; t < tabNames.length; t++) {
    var sh = ss.getSheetByName(tabNames[t]);
    if (!sh || sh.getLastRow() < 2) continue;
    var lastR = sh.getLastRow();
    var startR = Math.max(2, lastR - 600);
    var colCount = Math.min(sh.getLastColumn(), 40);
    var hdr = sh.getRange(1, 1, 1, colCount).getValues()[0] || [];
    var dCol = -1, bCol = -1, mCol = -1, aCol = -1, lCol = -1, stCol = -1;
    for (var c = 0; c < hdr.length; c++) {
      var h = smyk294_clean_(hdr[c]).toLowerCase();
      if (dCol === -1 && (h.indexOf("date") !== -1 || h.indexOf("timestamp") !== -1)) dCol = c;
      if (bCol === -1 && (h.indexOf("branch") !== -1 || h.indexOf("center") !== -1 || h.indexOf("centre") !== -1)) bCol = c;
      if (mCol === -1 && (h.indexOf("mode") !== -1 || h.indexOf("payment") !== -1)) mCol = c;
      if (aCol === -1 && (h.indexOf("paid") !== -1 || h.indexOf("cash") !== -1 || h.indexOf("amount") !== -1 || h.indexOf("first") !== -1)) aCol = c;
      if (lCol === -1 && (h.indexOf("student") !== -1 || h.indexOf("name") !== -1 || h.indexOf("particular") !== -1 || h.indexOf("expense") !== -1 || h.indexOf("desc") !== -1 || h.indexOf("custodian") !== -1)) lCol = c;
      if (stCol === -1 && (h.indexOf("settle") !== -1 || h.indexOf("recon") !== -1)) stCol = c;
    }
    if (dCol === -1 || aCol === -1) continue;
    var rows = sh.getRange(startR, 1, lastR - startR + 1, colCount).getValues();
    for (var r = 0; r < rows.length; r++) {
      if (stCol !== -1) {
        var stVal = smyk294_clean_(rows[r][stCol]).toLowerCase();
        if (stVal === "settled" || stVal === "yes" || stVal === "closed") continue;
      }
      var rawD = rows[r][dCol];
      var dIso = rawD instanceof Date ? Utilities.formatDate(rawD, "Asia/Kolkata", "yyyy-MM-dd") : smyk294_clean_(rawD).slice(0, 10);
      if (sinceDateIso && dIso && dIso <= sinceDateIso) continue;
      if (branch && bCol !== -1) {
        var rb = smyk294_clean_(rows[r][bCol]).toLowerCase();
        if (rb && rb.indexOf(branch.toLowerCase()) === -1) continue;
      }
      var amt = Number(String(rows[r][aCol] || "0").replace(/[^0-9.]/g, "")) || 0;
      if (amt <= 0) continue;
      var rawMode = mCol !== -1 ? smyk294_clean_(rows[r][mCol]) : "";
      var modeLower = rawMode.toLowerCase();
      var isCash = !modeLower || modeLower.indexOf("cash") !== -1;
      var lbl = lCol !== -1 ? smyk294_clean_(rows[r][lCol]) : "";
      var item = {
        type: typeLabel,
        date: dIso || today,
        mode: rawMode || "Cash",
        source: tabNames[t],
        label: lbl || (typeLabel === "CR" ? "Receipt" : "Expense / Custodian"),
        amountRs: Math.round(amt)
      };
      if (isCash) {
        cashTotal += amt;
        outCashTxns.push(item);
      } else if (outNonCashTxns && (!dIso || dIso === today)) {
        outNonCashTxns.push(item);
      }
    }
  }
  return Math.round(cashTotal);
}

function getBranchCashEodSummaryV294(branchHint) {
  var cfg = smyk294_cfg_();
  var ss = smyk294_ensureAllTabs_();
  var today = smyk294_istDate_();
  var email = "";
  try { email = smyk294_clean_(Session.getActiveUser().getEmail()); } catch (e1) {}
  var branch = smyk294_clean_(branchHint);
  if (!branch && typeof getLoggedUserDefaultsV293 === "function") {
    try { branch = getLoggedUserDefaultsV293().branch || ""; } catch (e2) {}
  }
  var settleInfo = smyk294_getLastZeroSettleDate_(ss, branch);
  var cashTxns = [];
  var nonCashTxns = [];
  var crTotal = smyk294_scanUnsettledTabs_(ss, ["Samyak", "Admissions-2026", "Admissions_2026", "Fees_Collection", "Due_Collection"], "CR", branch, settleInfo.lastZeroIso, cashTxns, nonCashTxns);
  var drTotal = smyk294_scanUnsettledTabs_(ss, ["Branch_Expenses", "Expenses", "Hisab", "Cash_Handover", "Petty_Cash", "Cash_Book"], "DR", branch, settleInfo.lastZeroIso, cashTxns, nonCashTxns);
  var netUnsettled = crTotal - drTotal - settleInfo.settledSinceRs;
  var nonCashTotal = 0;
  for (var i = 0; i < nonCashTxns.length; i++) nonCashTotal += nonCashTxns[i].amountRs || 0;
  return {
    ok: true,
    eodDate: today,
    asOfIst: smyk294_istNow_(),
    lastZeroSettleDate: settleInfo.lastZeroIso || "Beginning",
    alreadySettledRs: settleInfo.settledSinceRs,
    branch: branch || "All / Unspecified",
    staffEmail: email,
    cashCrRs: crTotal,
    cashDrRs: drTotal,
    portalCashRs: netUnsettled,
    cashReceiptCount: cashTxns.length,
    transactions: cashTxns.slice(-80),
    nonCashCount: nonCashTxns.length,
    nonCashTotalRs: nonCashTotal,
    nonCashTransactions: nonCashTxns.slice(-50)
  };
}

function submitBranchCashSettlementV294(payload) {
  var cfg = smyk294_cfg_();
  var ss = smyk294_ensureAllTabs_();
  var sh = ss.getSheetByName(cfg.SETTLE_TAB);
  var email = "";
  try { email = smyk294_clean_(Session.getActiveUser().getEmail()); } catch (e1) {}
  var branch = smyk294_clean_(payload && payload.branch) || "Unspecified";
  var unsettledBefore = Number(payload && payload.unsettledBeforeRs) || 0;
  var paidAmt = Number(payload && payload.amountSettledRs) || 0;
  var mode = smyk294_clean_(payload && payload.authorisedMode) || "Handed Over to Custodian";
  var ref = smyk294_clean_(payload && payload.reference);
  var rem = smyk294_clean_(payload && payload.remarks);
  var proofUrl = "";
  var dataUrl = payload && payload.proofDataUrl ? String(payload.proofDataUrl) : "";
  if (dataUrl && dataUrl.indexOf("base64,") !== -1) {
    try {
      var parts = dataUrl.split("base64,");
      var mimeMatch = parts[0].match(/data:([^;]+)/);
      var mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
      var ext = mime.indexOf("pdf") !== -1 ? "pdf" : "jpg";
      var blob = Utilities.newBlob(Utilities.base64Decode(parts[1]), mime, "CashSettle_" + branch.replace(/\W+/g, "_") + "_" + smyk294_istDate_() + "." + ext);
      var fIter = DriveApp.getFoldersByName("Samyak_Cash_Settlements");
      var folder = fIter.hasNext() ? fIter.next() : DriveApp.createFolder("Samyak_Cash_Settlements");
      proofUrl = folder.createFile(blob).getUrl();
    } catch (eDrv) {}
  }
  var remaining = Math.max(0, unsettledBefore - paidAmt);
  var status = remaining === 0 ? "SETTLED_ZERO" : "PARTIAL_SETTLED";
  sh.appendRow([smyk294_istNow_(), smyk294_istDate_(), branch, email, paidAmt, mode, ref, proofUrl, remaining, rem, status]);
  return { ok: true, status: status, amountSettledRs: paidAmt, remainingUnsettledRs: remaining, savedAt: smyk294_istNow_() };
}

function submitBranchCashEodV294(payload) {
  var cfg = smyk294_cfg_();
  var ss = smyk294_ensureAllTabs_();
  var sh = ss.getSheetByName(cfg.EOD_TAB);
  var email = "";
  try { email = smyk294_clean_(Session.getActiveUser().getEmail()); } catch (e1) {}
  var branch = smyk294_clean_(payload && payload.branch) || "Unspecified";
  var cr = Number(payload && payload.cashCrRs) || 0;
  var dr = Number(payload && payload.cashDrRs) || 0;
  var expected = Number(payload && payload.portalCashRs) || 0;
  var counted = Number(payload && payload.countedCashRs) || 0;
  var diff = counted - expected;
  var status = diff === 0 ? "MATCHED" : (diff > 0 ? "SURPLUS" : "SHORTAGE");
  var remarks = smyk294_clean_(payload && payload.remarks);
  sh.appendRow([smyk294_istDate_(), smyk294_istNow_(), branch, email, cr, dr, expected, counted, diff, remarks, status]);
  return { ok: true, status: status, varianceRs: diff, savedAt: smyk294_istNow_() };
}

function queueExternalCertOneClickV294(payload) {
  var cfg = smyk294_cfg_();
  var ss = smyk294_ensureAllTabs_();
  var sh = ss.getSheetByName(cfg.CERT_DISPATCH_TAB);
  var email = "";
  try { email = smyk294_clean_(Session.getActiveUser().getEmail()); } catch (e1) {}
  var nm = smyk294_clean_(payload && payload.name);
  var mob = smyk294_clean_(payload && payload.mobile);
  var sid = smyk294_clean_(payload && payload.studentId);
  var br = smyk294_clean_(payload && payload.branch);
  var crs = smyk294_clean_(payload && payload.course);
  var trk = smyk294_clean_(payload && payload.track) || "EXTERNAL_CERT";
  sh.appendRow([smyk294_istNow_(), nm, mob, sid, br, crs, trk, email, "QUEUED_1CLICK"]);
  return { ok: true, track: trk, student: nm, savedAt: smyk294_istNow_() };
}

function buildStudentSelfUploadPageHtmlV294(params) {
  var nm = smyk294_clean_(params && params.name);
  var mob = smyk294_clean_(params && params.mob);
  var sid = smyk294_clean_(params && params.id);
  var html = [
    '<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">',
    '<title>Samyak Student Document Upload</title>',
    '<style>body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;margin:0;padding:16px;color:#0f172a;}',
    '.card{max-width:460px;margin:0 auto;background:#fff;border-radius:14px;padding:18px;box-shadow:0 8px 28px rgba(15,23,42,0.08);}',
    'h2{margin:0 0 6px;font-size:18px;}p{margin:0 0 14px;font-size:13px;color:#475569;}',
    'label{display:block;font-size:12px;font-weight:700;margin:10px 0 4px;}',
    'input,select{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;}',
    '.btn{margin-top:14px;width:100%;padding:11px;border:none;border-radius:10px;background:#2563eb;color:#fff;font-size:14px;font-weight:700;cursor:pointer;}',
    '.ok{margin-top:12px;padding:10px;border-radius:8px;background:#dcfce7;color:#166534;font-size:13px;font-weight:600;display:none;}',
    '</style></head><body><div class="card">',
    '<h2>&#128247; Samyak Pending Docs Upload</h2>',
    '<p>Snap or attach your pending document. It auto-compresses and saves directly to your admission record.</p>',
    '<label>Student Name</label><input id="suName" value="' + nm.replace(/"/g, "&quot;") + '" placeholder="Full Name">',
    '<label>Mobile Number</label><input id="suMob" value="' + mob.replace(/"/g, "&quot;") + '" placeholder="10-digit Mobile">',
    '<label>Student / Enrolment ID (Optional)</label><input id="suId" value="' + sid.replace(/"/g, "&quot;") + '" placeholder="Optional">',
    '<label>Document Type</label><select id="suType"><option>Aadhaar Front</option><option>Aadhaar Back</option><option>Passport Photo</option><option>Marksheet</option><option>Signature</option></select>',
    '<label>Snap / Choose Photo or PDF</label><input id="suFile" type="file" accept="image/*,.pdf" capture="environment">',
    '<button class="btn" type="button" onclick="smyk294_submitSelfDoc()">Upload Document</button>',
    '<div id="suOk" class="ok"></div>',
    '</div><script>',
    'function smyk294_submitSelfDoc(){',
    '  var f = document.getElementById("suFile").files[0];',
    '  if (!f) { alert("Please capture or choose a document first."); return; }',
    '  var r = new FileReader();',
    '  r.onload = function(ev){',
    '    var btn = document.querySelector(".btn"); btn.disabled = true; btn.textContent = "Uploading...";',
    '    google.script.run.withSuccessHandler(function(res){',
    '      btn.disabled = false; btn.textContent = "Upload Another Document";',
    '      var ok = document.getElementById("suOk"); ok.style.display = "block";',
    '      ok.textContent = "Uploaded! Saved at " + (res.savedAt || "now");',
    '    }).saveStudentSelfDocV294({',
    '      name: document.getElementById("suName").value,',
    '      mobile: document.getElementById("suMob").value,',
    '      studentId: document.getElementById("suId").value,',
    '      docType: document.getElementById("suType").value,',
    '      dataUrl: ev.target.result',
    '    });',
    '  };',
    '  r.readAsDataURL(f);',
    '}',
    '</script></body></html>'
  ].join("\n");
  return HtmlService.createHtmlOutput(html).setTitle("Samyak Student Document Upload");
}

function getOneScreenSuiteWidgetHtmlV294() {
  var appUrl = getWebAppUrlV294();
  var parts = [
    '<style>',
    '.smyk294-fab-bar{position:fixed;right:14px;bottom:14px;z-index:99990;display:flex;gap:8px;flex-wrap:wrap;}',
    '.smyk294-fab{padding:8px 13px;border-radius:999px;border:none;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 6px 18px rgba(15,23,42,0.2);}',
    '.smyk294-fab-eod{background:#0f172a;color:#fff;}',
    '.smyk294-qr-btn{padding:4px 10px;border-radius:7px;border:1px solid #2563eb;background:#2563eb;color:#fff;font-size:11px;font-weight:700;cursor:pointer;}',
    '.smyk294-docs-btn{padding:4px 10px;border-radius:7px;border:1px solid #7c3aed;background:#7c3aed;color:#fff;font-size:11px;font-weight:700;cursor:pointer;}',
    '.smyk294-cert-pill{margin-left:6px;padding:2px 8px;border-radius:999px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;font-size:10px;font-weight:700;cursor:pointer;}',
    '.smyk294-cert-pill:hover{background:#bae6fd;}',
    '.smyk294-modal{position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99998;display:none;align-items:center;justify-content:center;padding:14px;}',
    '.smyk294-card{background:#fff;border-radius:14px;max-width:600px;width:100%;max-height:92vh;overflow-y:auto;padding:16px;box-shadow:0 20px 45px rgba(0,0,0,0.35);}',
    '.smyk294-chips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;}',
    '.smyk294-chip{padding:8px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;text-align:center;font-size:11px;}',
    '.smyk294-chip strong{display:block;font-size:14px;margin-top:2px;}',
    '.smyk294-tbl-wrap{max-height:145px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:10px;}',
    '.smyk294-tbl{width:100%;border-collapse:collapse;font-size:11px;}',
    '.smyk294-tbl th{position:sticky;top:0;background:#f1f5f9;text-align:left;padding:5px 8px;border-bottom:1px solid #cbd5e1;}',
    '.smyk294-tbl td{padding:5px 8px;border-bottom:1px solid #f1f5f9;}',
    '.smyk294-sec-title{font-size:11.5px;font-weight:700;margin:6px 0 4px;display:flex;justify-content:space-between;align-items:center;}',
    '.smyk294-humble{background:#fffbeb;border:1px solid #fde68a;color:#78350f;border-radius:10px;padding:9px 11px;font-size:11.5px;line-height:1.45;margin-bottom:10px;}',
    '.smyk294-settle-box{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:11px 12px;margin-bottom:10px;}',
    '</style>',
    '<div class="smyk294-fab-bar">',
    '  <button type="button" class="smyk294-fab smyk294-fab-eod" onclick="smyk294_openCashEod()">&#128181; Unsettled Cash &amp; Settle</button>',
    '</div>',
    '<div id="smyk294QrModal" class="smyk294-modal">',
    '  <div class="smyk294-card" style="max-width:420px;text-align:center;">',
    '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">',
    '      <strong style="font-size:15px;">&#128179; Desk Payment QR (Optional Shortcut)</strong>',
    '      <button type="button" onclick="smyk294_closeModals()" style="border:none;background:#f1f5f9;border-radius:8px;padding:4px 10px;cursor:pointer;font-weight:700;">&times;</button>',
    '    </div>',
    '    <div id="smyk294QrMeta" style="font-size:12px;color:#475569;margin-bottom:8px;"></div>',
    '    <img id="smyk294QrImg" style="width:220px;height:220px;border:1px solid #e2e8f0;border-radius:10px;" alt="Payment QR"/>',
    '    <div id="smyk294QrVpa" style="font-size:11px;color:#0f172a;font-weight:700;margin-top:6px;"></div>',
    '    <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;">',
    '      <a id="smyk294QrWa" target="_blank" rel="noopener" style="display:none;padding:8px 14px;border-radius:8px;background:#16a34a;color:#fff;font-size:12px;font-weight:700;text-decoration:none;">Send QR on WhatsApp</a>',
    '      <button type="button" onclick="smyk294_closeModals()" style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-size:12px;font-weight:700;cursor:pointer;">Done</button>',
    '    </div>',
    '  </div>',
    '</div>',
    '<div id="smyk294EodModal" class="smyk294-modal">',
    '  <div class="smyk294-card">',
    '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">',
    '      <strong style="font-size:15px;">&#128181; All Unsettled Cash &amp; Instant Settlement</strong>',
    '      <button type="button" onclick="smyk294_closeModals()" style="border:none;background:#f1f5f9;border-radius:8px;padding:4px 10px;cursor:pointer;font-weight:700;">&times;</button>',
    '    </div>',
    '    <div id="smyk294EodAsOf" style="font-size:11.5px;color:#334155;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:7px 10px;margin-bottom:10px;">Loading unsettled cash...</div>',
    '    <div class="smyk294-chips">',
    '      <div class="smyk294-chip">Unsettled Cash In (Cr)<strong id="smyk294CrVal" style="color:#15803d;">Rs. 0</strong></div>',
    '      <div class="smyk294-chip">Cash Out / Custodian (Dr)<strong id="smyk294DrVal" style="color:#b91c1c;">Rs. 0</strong></div>',
    '      <div class="smyk294-chip">Net Unsettled to Collect<strong id="smyk294NetVal" style="color:#0f172a;">Rs. 0</strong></div>',
    '    </div>',
    '    <div class="smyk294-sec-title" style="color:#0f172a;"><span>1. All Unsettled Cash Transactions (Cr &amp; Dr)</span></div>',
    '    <div class="smyk294-tbl-wrap">',
    '      <table class="smyk294-tbl"><thead><tr><th>Date</th><th>Cr/Dr</th><th>Particulars (Cash Only)</th><th>Source</th><th style="text-align:right;">Amount</th></tr></thead>',
    '      <tbody id="smyk294EodRows"><tr><td colspan="5" style="text-align:center;color:#64748b;">Loading...</td></tr></tbody></table>',
    '    </div>',
    '    <div class="smyk294-sec-title" style="color:#475569;"><span>2. Non-Cash Entries Today (Cross-Check Only &mdash; Check for Wrong Mode)</span><span id="smyk294NonCashTot" style="font-size:11px;color:#64748b;"></span></div>',
    '    <div class="smyk294-tbl-wrap" style="max-height:110px;background:#fafafa;">',
    '      <table class="smyk294-tbl"><thead><tr><th>Mode</th><th>Particulars</th><th>Source</th><th style="text-align:right;">Amount</th></tr></thead>',
    '      <tbody id="smyk294NonCashRows"><tr><td colspan="4" style="text-align:center;color:#64748b;">Loading...</td></tr></tbody></table>',
    '    </div>',
    '    <div class="smyk294-humble">',
    '      <strong>Gentle Note:</strong> Table 1 shows <strong>all unsettled Cash forms filled up to this moment</strong> (please take a quick screenshot / SS if needed). Table 2 is shown separately so if a Cash entry was mistakenly marked UPI/QR/Cheque/Bank, you can spot it right away.<br>',
    '      &bull; If morning admission cash isn&#39;t filled yet, its <strong>Cr (+)</strong> won&#39;t appear above. If an expense/custodian <strong>Dr (-)</strong> was filled first, Net Cash can look lower or negative until that Cr form is submitted.',
    '    </div>',
    '    <div class="smyk294-settle-box">',
    '      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">',
    '        <strong style="font-size:13px;color:#166534;">&#9989; Settle Unsettled Cash Now (Make It Zero)</strong>',
    '        <button type="button" onclick="smyk294_toggleSettle()" style="padding:3px 9px;border-radius:6px;border:1px solid #16a34a;background:#fff;color:#15803d;font-size:11px;font-weight:700;cursor:pointer;">Settle Form</button>',
    '      </div>',
    '      <div id="smyk294SettleForm">',
    '        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px;">',
    '          <div><label style="font-size:11px;font-weight:700;display:block;">Branch</label><input id="smyk294SettleBranch" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;"></div>',
    '          <div><label style="font-size:11px;font-weight:700;display:block;">Amount Paid to Settle (Rs.)</label><input id="smyk294SettleAmt" type="number" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;"></div>',
    '        </div>',
    '        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px;">',
    '          <div><label style="font-size:11px;font-weight:700;display:block;">Authorised Settlement Mode</label><select id="smyk294SettleMode" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;"><option>Handed Over to Custodian</option><option>Bank Cash Deposit</option><option>Razorpay / UPI Transfer</option><option>Paytm QR Settlement</option><option>Cheque Deposit</option><option>HQ Cash Submission</option></select></div>',
    '          <div><label style="font-size:11px;font-weight:700;display:block;">Custodian Name / UTR / Slip Ref</label><input id="smyk294SettleRef" placeholder="e.g. Custodian name or UTR" style="width:100%;box-sizing:border-box;padding:6px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;"></div>',
    '        </div>',
    '        <div style="margin-bottom:8px;"><label style="font-size:11px;font-weight:700;display:block;">Slip / Handover Proof (Optional)</label><input id="smyk294SettleProof" type="file" accept="image/*,.pdf"></div>',
    '        <button type="button" onclick="smyk294_submitSettlement()" style="width:100%;padding:8px;border:none;border-radius:8px;background:#16a34a;color:#fff;font-weight:700;cursor:pointer;">Pay &amp; Settle to Zero</button>',
    '        <div id="smyk294SettleMsg" style="font-size:12px;margin-top:6px;font-weight:700;"></div>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>',
    '<script>',
    '(function(){',
    '  if (window.__smyk294Ready) return;',
    '  window.__smyk294Ready = true;',
    '  var PORTAL_URL = ' + JSON.stringify(appUrl) + ';',
    '  var eodState = { cr: 0, dr: 0, net: 0 };',
    '  window.smyk294_closeModals = function() {',
    '    document.getElementById("smyk294QrModal").style.display = "none";',
    '    document.getElementById("smyk294EodModal").style.display = "none";',
    '  };',
    '  window.smyk294_toggleSettle = function() {',
    '    var el = document.getElementById("smyk294SettleForm");',
    '    if (el) el.style.display = el.style.display === "none" ? "block" : "none";',
    '  };',
    '  function escHtml(s) {',
    '    return String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");',
    '  }',
    '  function readFormValues(form) {',
    '    var out = { name: "", mobile: "", amount: "", course: "", branch: "", studentId: "" };',
    '    var els = form.querySelectorAll("input,select");',
    '    for (var i = 0; i < els.length; i++) {',
    '      var el = els[i];',
    '      var d = ((el.id || "") + " " + (el.name || "") + " " + (el.placeholder || "")).toLowerCase();',
    '      var v = (el.value || "").trim();',
    '      if (!v) continue;',
    '      if (!out.mobile && (d.indexOf("mobile") !== -1 || d.indexOf("phone") !== -1)) out.mobile = v.replace(/\\D/g, "").slice(-10);',
    '      else if (!out.amount && (d.indexOf("amount") !== -1 || d.indexOf("fee") !== -1 || d.indexOf("paid") !== -1)) out.amount = v;',
    '      else if (!out.name && d.indexOf("name") !== -1 && d.indexOf("counsel") === -1 && d.indexOf("faculty") === -1) out.name = v;',
    '      else if (!out.course && d.indexOf("course") !== -1) out.course = v;',
    '      else if (!out.branch && d.indexOf("branch") !== -1) out.branch = v;',
    '      else if (!out.studentId && (d.indexOf("enrol") !== -1 || d.indexOf("student_id") !== -1)) out.studentId = v;',
    '    }',
    '    return out;',
    '  }',
    '  function openDeskQrForForm(form) {',
    '    var vals = readFormValues(form);',
    '    if (typeof google === "undefined" || !google.script || !google.script.run) return;',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if (!res || !res.ok) return;',
    '      document.getElementById("smyk294QrMeta").textContent = (vals.name || "Student") + (res.amount > 0 ? (" — Rs. " + res.amount) : "");',
    '      document.getElementById("smyk294QrImg").src = res.qrImgUrl;',
    '      document.getElementById("smyk294QrVpa").textContent = "UPI: " + res.vpa;',
    '      var wa = document.getElementById("smyk294QrWa");',
    '      if (res.waUrl) { wa.href = res.waUrl; wa.style.display = "inline-block"; } else { wa.style.display = "none"; }',
    '      document.getElementById("smyk294QrModal").style.display = "flex";',
    '    }).getDeskQrPayloadV294(vals.name, vals.mobile, vals.amount, vals.course);',
    '  }',
    '  function sendStudentUploadLink(form) {',
    '    var vals = readFormValues(form);',
    '    var base = PORTAL_URL || window.location.href.split("?")[0];',
    '    var link = base + "?smyk_self_docs=1&mob=" + encodeURIComponent(vals.mobile) + "&name=" + encodeURIComponent(vals.name) + "&id=" + encodeURIComponent(vals.studentId);',
    '    var msg = "Hello " + (vals.name || "Student") + ", please upload your pending admission documents (Aadhaar/Photo/Marksheet) in 1 tap here: " + link;',
    '    if (vals.mobile.length === 10) {',
    '      window.open("https://wa.me/91" + vals.mobile + "?text=" + encodeURIComponent(msg), "_blank", "noopener");',
    '    } else if (navigator.clipboard) {',
    '      navigator.clipboard.writeText(link);',
    '      alert("Student Self-Upload Link copied! Paste on WhatsApp:\\n" + link);',
    '    } else {',
    '      prompt("Copy Student Self-Upload Link:", link);',
    '    }',
    '  }',
    '  window.smyk294_openCashEod = function() {',
    '    document.getElementById("smyk294EodModal").style.display = "flex";',
    '    document.getElementById("smyk294SettleMsg").textContent = "";',
    '    if (typeof google === "undefined" || !google.script || !google.script.run) return;',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if (!res || !res.ok) return;',
    '      eodState = { cr: res.cashCrRs || 0, dr: res.cashDrRs || 0, net: res.portalCashRs || 0 };',
    '      document.getElementById("smyk294EodAsOf").innerHTML = "<strong>As of " + escHtml(res.asOfIst) + "</strong> (Since last zero-settle: " + escHtml(res.lastZeroSettleDate) + ") &mdash; " + (res.cashReceiptCount || 0) + " unsettled Cash, " + (res.nonCashCount || 0) + " Non-Cash today.";',
    '      document.getElementById("smyk294CrVal").textContent = "Rs. " + eodState.cr;',
    '      document.getElementById("smyk294DrVal").textContent = "Rs. " + eodState.dr;',
    '      var netEl = document.getElementById("smyk294NetVal");',
    '      netEl.textContent = "Rs. " + eodState.net;',
    '      netEl.style.color = eodState.net < 0 ? "#b91c1c" : (eodState.net === 0 ? "#15803d" : "#0f172a");',
    '      document.getElementById("smyk294SettleBranch").value = res.branch || "";',
    '      document.getElementById("smyk294SettleAmt").value = Math.max(0, eodState.net);',
    '      var tbody = document.getElementById("smyk294EodRows");',
    '      var list = res.transactions || [];',
    '      if (!list.length) {',
    '        tbody.innerHTML = "<tr><td colspan=\\"5\\" style=\\"text-align:center;color:#15803d;font-weight:700;padding:10px;\\">All Cash Settled (Rs. 0 pending)!</td></tr>";',
    '      } else {',
    '        var rowsHtml = [];',
    '        for (var i = 0; i < list.length; i++) {',
    '          var tx = list[i];',
    '          var isCr = tx.type === "CR";',
    '          rowsHtml.push("<tr><td>" + escHtml(tx.date) + "</td><td style=\\"font-weight:700;color:" + (isCr ? "#15803d" : "#b91c1c") + ";\\">" + (isCr ? "Cr (+)" : "Dr (-)") + "</td><td>" + escHtml(tx.label) + "</td><td>" + escHtml(tx.source) + "</td><td style=\\"text-align:right;font-weight:700;\\">Rs. " + tx.amountRs + "</td></tr>");',
    '        }',
    '        tbody.innerHTML = rowsHtml.join("");',
    '      }',
    '      var ncTot = document.getElementById("smyk294NonCashTot");',
    '      if (ncTot) ncTot.textContent = (res.nonCashCount || 0) + " entries (Rs. " + (res.nonCashTotalRs || 0) + ")";',
    '      var ncBody = document.getElementById("smyk294NonCashRows");',
    '      var ncList = res.nonCashTransactions || [];',
    '      if (!ncList.length) {',
    '        ncBody.innerHTML = "<tr><td colspan=\\"4\\" style=\\"text-align:center;color:#64748b;padding:8px;\\">No Non-Cash entries today.</td></tr>";',
    '      } else {',
    '        var ncHtml = [];',
    '        for (var j = 0; j < ncList.length; j++) {',
    '          var ntx = ncList[j];',
    '          ncHtml.push("<tr><td style=\\"font-weight:700;color:#2563eb;\\">" + escHtml(ntx.mode) + "</td><td>" + escHtml(ntx.label) + "</td><td>" + escHtml(ntx.source) + "</td><td style=\\"text-align:right;\\">Rs. " + ntx.amountRs + "</td></tr>");',
    '        }',
    '        ncBody.innerHTML = ncHtml.join("");',
    '      }',
    '    }).getBranchCashEodSummaryV294("");',
    '  };',
    '  window.smyk294_submitSettlement = function() {',
    '    var br = document.getElementById("smyk294SettleBranch").value;',
    '    var amt = document.getElementById("smyk294SettleAmt").value;',
    '    var mode = document.getElementById("smyk294SettleMode").value;',
    '    var ref = document.getElementById("smyk294SettleRef").value;',
    '    var proofInp = document.getElementById("smyk294SettleProof");',
    '    var msg = document.getElementById("smyk294SettleMsg");',
    '    function sendNow(dataUrl) {',
    '      msg.style.color = "#334155"; msg.textContent = "Settling...";',
    '      google.script.run.withSuccessHandler(function(res){',
    '        msg.style.color = res.remainingUnsettledRs === 0 ? "#15803d" : "#b45309";',
    '        msg.textContent = (res.remainingUnsettledRs === 0 ? "Settled to Rs. 0! " : "Partial Settled (Remaining: Rs. " + res.remainingUnsettledRs + ") ") + "at " + res.savedAt;',
    '        setTimeout(window.smyk294_openCashEod, 900);',
    '      }).submitBranchCashSettlementV294({',
    '        branch: br, unsettledBeforeRs: eodState.net, amountSettledRs: amt,',
    '        authorisedMode: mode, reference: ref, proofDataUrl: dataUrl || ""',
    '      });',
    '    }',
    '    if (proofInp && proofInp.files && proofInp.files[0]) {',
    '      var r = new FileReader();',
    '      r.onload = function(ev){ sendNow(ev.target.result); };',
    '      r.readAsDataURL(proofInp.files[0]);',
    '    } else { sendNow(""); }',
    '  };',
    '  function wireFastBarsV294() {',
    '    var bars = document.querySelectorAll(".smyk-fast-actions");',
    '    for (var i = 0; i < bars.length; i++) {',
    '      var act = bars[i];',
    '      if (act.dataset.smyk294Wired) continue;',
    '      act.dataset.smyk294Wired = "1";',
    '      var form = act.closest("form");',
    '      if (!form) continue;',
    '      var qrBtn = document.createElement("button");',
    '      qrBtn.type = "button";',
    '      qrBtn.className = "smyk294-qr-btn";',
    '      qrBtn.textContent = "Desk QR Now";',
    '      (function(f){ qrBtn.onclick = function(){ openDeskQrForForm(f); }; })(form);',
    '      var docsBtn = document.createElement("button");',
    '      docsBtn.type = "button";',
    '      docsBtn.className = "smyk294-docs-btn";',
    '      docsBtn.textContent = "Student Upload Link";',
    '      (function(f){ docsBtn.onclick = function(){ sendStudentUploadLink(f); }; })(form);',
    '      act.appendChild(qrBtn);',
    '      act.appendChild(docsBtn);',
    '    }',
    '  }',
    '  function wireExternalCertOneClick() {',
    '    var tables = document.querySelectorAll("table");',
    '    for (var t = 0; t < tables.length; t++) {',
    '      var tbl = tables[t];',
    '      var hdrTxt = (tbl.querySelector("thead") ? tbl.querySelector("thead").textContent : "").toLowerCase();',
    '      if (!/tally|nielit|rkcl|nios|rscit|ccc|cert/.test(hdrTxt)) continue;',
    '      if (/samyak internal/.test(hdrTxt)) continue;',
    '      var rows = tbl.querySelectorAll("tbody tr");',
    '      for (var r = 0; r < rows.length; r++) {',
    '        var tr = rows[r];',
    '        if (tr.dataset.smyk294CertWired) continue;',
    '        var cells = tr.querySelectorAll("td");',
    '        if (cells.length < 2) continue;',
    '        tr.dataset.smyk294CertWired = "1";',
    '        var nameCell = cells[1].textContent.trim().length > 2 ? cells[1] : cells[0];',
    '        var sName = nameCell.textContent.trim();',
    '        if (!sName) continue;',
    '        var pill = document.createElement("button");',
    '        pill.type = "button";',
    '        pill.className = "smyk294-cert-pill";',
    '        pill.textContent = "1-Click Cert";',
    '        (function(rowEl, nm, btn){',
    '          btn.onclick = function(ev) {',
    '            ev.stopPropagation();',
    '            var txt = rowEl.textContent || "";',
    '            var mobMatch = txt.match(/\\b[6-9]\\d{9}\\b/);',
    '            var mob = mobMatch ? mobMatch[0] : "";',
    '            if (typeof google !== "undefined" && google.script && google.script.run) {',
    '              btn.textContent = "Queued...";',
    '              google.script.run.withSuccessHandler(function(){ btn.textContent = "Queued OK"; }).queueExternalCertOneClickV294({ name: nm, mobile: mob, track: "OTHER_CERT_1CLICK" });',
    '            }',
    '          };',
    '        })(tr, sName, pill);',
    '        nameCell.appendChild(pill);',
    '      }',
    '    }',
    '  }',
    '  function tickV294() { wireFastBarsV294(); wireExternalCertOneClick(); }',
    '  tickV294();',
    '  if (window.MutationObserver) { new MutationObserver(tickV294).observe(document.body, { childList: true, subtree: true }); }',
    '})();',
    '</script>'
  ];
  return parts.join("\n");
}

/* Order-Independent HtmlService + doGet Auto-Injector */
function smyk294_isFullDocument_(body) {
  if (!body) return false;
  var low = String(body).toLowerCase();
  return low.indexOf("<html") !== -1 || low.indexOf("<!doctype") !== -1 || low.indexOf("<body") !== -1;
}

function smyk294_appendWidget_(htmlOut) {
  try {
    if (htmlOut && typeof htmlOut.getContent === "function" && typeof htmlOut.append === "function") {
      var body = htmlOut.getContent() || "";
      if (body.indexOf("smyk294QrModal") === -1 && smyk294_isFullDocument_(body)) {
        htmlOut.append(getOneScreenSuiteWidgetHtmlV294());
      }
    }
  } catch (ignoreErr) {}
  return htmlOut;
}

function smyk294_installHooks_() {
  try {
    if (typeof HtmlService !== "undefined" && !HtmlService.__smyk294Hooked) {
      HtmlService.__smyk294Hooked = true;
      var o1 = HtmlService.createHtmlOutput;
      HtmlService.createHtmlOutput = function() { return smyk294_appendWidget_(o1.apply(HtmlService, arguments)); };
      var o2 = HtmlService.createHtmlOutputFromFile;
      HtmlService.createHtmlOutputFromFile = function() { return smyk294_appendWidget_(o2.apply(HtmlService, arguments)); };
      var o3 = HtmlService.createTemplateFromFile;
      HtmlService.createTemplateFromFile = function() {
        var tpl = o3.apply(HtmlService, arguments);
        if (tpl && typeof tpl.evaluate === "function" && !tpl.__smyk294Wrapped) {
          var oe = tpl.evaluate;
          tpl.evaluate = function() { return smyk294_appendWidget_(oe.apply(tpl, arguments)); };
          tpl.__smyk294Wrapped = true;
        }
        return tpl;
      };
    }
    var g = this;
    if (typeof g.doGet === "function" && !g.doGet.__smyk294Wrapped) {
      var origDoGet = g.doGet;
      var wrappedDoGet = function(e) {
        if (e && e.parameter && String(e.parameter.smyk_self_docs || "") === "1") {
          return buildStudentSelfUploadPageHtmlV294(e.parameter);
        }
        return origDoGet.apply(this, arguments);
      };
      wrappedDoGet.__smyk294Wrapped = true;
      g.doGet = wrappedDoGet;
    }
  } catch (ignoreErr) {}
}

smyk294_installHooks_();

function RUN_SETUP_V294() {
  smyk294_installHooks_();
  var cfg = smyk294_cfg_();
  var out = {
    version: cfg.VERSION,
    setupAtIst: smyk294_istNow_(),
    tabsMode: "Lazy-Create on First Use (Zero-Timeout)",
    unifiedUpiVpa: cfg.UNIFIED_UPI_VPA,
    hooksInstalled: Boolean(typeof HtmlService !== "undefined" && HtmlService.__smyk294Hooked)
  };
  Logger.log("=== SAMYAK V294.5 ZERO-TIMEOUT READY ===\n" + JSON.stringify(out, null, 2));
  return out;
}

