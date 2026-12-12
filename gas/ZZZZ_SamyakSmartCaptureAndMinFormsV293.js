/* ============================================================================
 * SAMYAK ONE PORTAL — ZZZZ_SamyakSmartCaptureAndMinFormsV293.gs (v29.3.3)
 * ----------------------------------------------------------------------------
 * 100% Location-Independent, Sequence-Independent, Zero-Edit Drop-In Module.
 * Paste this FULL file anywhere in Apps Script (top, middle, or bottom)
 * and run RUN_SETUP_SMART_CAPTURE_V293() once — NO edits to Index,
 * CertificateFormUI, or 00_SamyakPortal required.
 *
 * Capabilities (v29.3.3-DUPLEX-PDF-SCANNER):
 *   1. Smart 2-Page Duplex PDF Scanner for Admission Form (Front + Back -> 1 PDF):
 *      - Automatically detects Admission Form / 2-page inputs
 *      - Step 1: Snap Front -> immediately advances to Step 2: Snap Back
 *      - Merges both compressed pages into ONE 2-page PDF automatically
 *   2. 1-Page, 1-Click Capture for Everything Else:
 *      - Single snap & attach with auto-compression (<= 50 KB NIELIT/RKCL,
 *        <= 200 KB general) for both camera snaps & gallery/PC uploads
 *   3. Fast-Mode Optionalizer Across ALL Forms:
 *      - Strips "required" from non-core fields so staff can leave them blank
 *      - Collapses optional fields behind "Show Optional" + skips payment proof
 *        when Razorpay Dynamic QR / Link is selected
 *   4. Counselor Speed Value-Adds:
 *      - 10-digit Mobile / Enrolment ID Auto-Fill, Today's Date + Branch/Staff
 *        pre-fill, Draft Auto-Save (localStorage), and 1-Tap WhatsApp Share
 *
 * Entry Point: RUN_SETUP_SMART_CAPTURE_V293()
 * ============================================================================ */

function smykCap293_cfg_() {
  return {
    VERSION: "v29.3.3-DUPLEX-PDF-SCANNER",
    HUB_SS_ID: "1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY",
    MIN_FORMS_TAB: "_Minimal_Form_Rules_Config",
    HEADERS: [
      "Form_Key", "Display_Name", "Required_Core_Fields", "Deferred_Or_Optional_Fields",
      "Skip_Proof_When_Razorpay", "Max_Upload_KB", "Camera_Capture_Enabled", "Notes"
    ],
    DEFAULT_ROWS: [
      [
        "NEW_ADMISSION", "New Admission Form",
        "Student_Name, Mobile, Branch, Course, Counselor_Or_Faculty, Total_Fee_And_First_Payment",
        "Aadhaar_Front, Aadhaar_Back, Parent_Name, Address, Marksheets, Photo, Signature, Email, DOB",
        "YES", 200, "YES",
        "Fast Mode: 6 core fields; Admission Form scanner captures Front + Back into 1 PDF; rest optional/blank"
      ],
      [
        "FEE_OR_DUE", "Fee / Due Collection Form",
        "Student_ID_Or_Mobile, Amount_Rs, Payment_Mode",
        "Screenshot_Proof, UTR_Number, Remarks",
        "YES", 200, "YES",
        "1-page 1-click capture; not needed when collected via Razorpay Dynamic QR or Link"
      ],
      [
        "TALLY_CERT", "Tally Official Certification",
        "Enrolment_ID, Aadhaar_Front, Aadhaar_Back",
        "Additional_Marksheets, Remarks",
        "YES", 200, "YES",
        "1-click capture; Partner pay-first proof skipped if Razorpay"
      ],
      [
        "NIELIT_EXAM", "NIELIT (CCC / CCC+ / O Level / A Level)",
        "Enrolment_ID, Personal_Email_Mobile, Aadhaar_Or_APAAR, Photo, Signature, LTI, Center_Choice",
        "Legacy_Certificates, Extra_Docs",
        "YES", 50, "YES",
        "1-click capture; auto-compresses Photo, Signature & LTI to <= 50 KB JPEG"
      ],
      [
        "NIOS_DISTANCE", "NIOS & Distance Programs",
        "Enrolment_ID, Previous_Marksheet, Aadhaar_Front, Aadhaar_Back",
        "Address_Proof, Extra_Affidavit",
        "YES", 200, "YES",
        "1-page 1-click Camera Capture + Auto-Compress"
      ],
      [
        "RKCL_RSCIT", "RKCL RS-CIT Official Certification",
        "Enrolment_ID, SSC_Matched_Name, DOB, Medium, Photo, Countersigned_ID",
        "Secondary_ID, Remarks",
        "YES", 50, "YES",
        "1-click capture; auto-compresses Photo & Countersigned ID to <= 50 KB JPEG"
      ],
      [
        "CORRECTION_FORM", "Portal Correction / Hold-Fix Form",
        "Student_ID, Correction_Type, Supporting_Snap",
        "Long_Explanation",
        "YES", 200, "YES",
        "1-page 1-click snap directly from camera and submit"
      ]
    ]
  };
}

function smykCap293_clean_(v) {
  return v === null || v === undefined ? "" : String(v).replace(/[\u00A0\u200B-\u200D\uFEFF]/g, " ").replace(/\s+/g, " ").trim();
}

function smykCap293_istNow_() {
  return Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MMM-yyyy HH:mm") + " IST";
}

function smykCap293_ensureSheet_(ss) {
  var cfg = smykCap293_cfg_();
  var sh = ss.getSheetByName(cfg.MIN_FORMS_TAB);
  var headers = cfg.HEADERS;
  if (!sh) {
    sh = ss.insertSheet(cfg.MIN_FORMS_TAB);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0f172a").setFontColor("#ffffff");
    sh.getRange(2, 1, cfg.DEFAULT_ROWS.length, headers.length).setValues(cfg.DEFAULT_ROWS);
    sh.setFrozenRows(1);
    return sh;
  }
  var vals = sh.getDataRange().getValues();
  if (!vals.length) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#0f172a").setFontColor("#ffffff");
    sh.getRange(2, 1, cfg.DEFAULT_ROWS.length, headers.length).setValues(cfg.DEFAULT_ROWS);
    sh.setFrozenRows(1);
    return sh;
  }
  var existing = {};
  for (var r = 1; r < vals.length; r++) {
    var k = smykCap293_clean_(vals[r][0]).toUpperCase();
    if (k) existing[k] = true;
  }
  var missing = [];
  for (var d = 0; d < cfg.DEFAULT_ROWS.length; d++) {
    var dk = smykCap293_clean_(cfg.DEFAULT_ROWS[d][0]).toUpperCase();
    if (!existing[dk]) missing.push(cfg.DEFAULT_ROWS[d]);
  }
  if (missing.length > 0) {
    sh.getRange(sh.getLastRow() + 1, 1, missing.length, headers.length).setValues(missing);
  }
  return sh;
}

function getMinimalFormConfigV293() {
  var cfg = smykCap293_cfg_();
  var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
  var sh = smykCap293_ensureSheet_(ss);
  var vals = sh.getDataRange().getValues();
  var headers = vals[0] || [];
  var out = [];
  for (var i = 1; i < vals.length; i++) {
    if (!smykCap293_clean_(vals[i][0])) continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var h = smykCap293_clean_(headers[c]);
      if (h) obj[h] = vals[i][c];
    }
    out.push(obj);
  }
  return { ok: true, version: cfg.VERSION, forms: out };
}

function getLoggedUserDefaultsV293() {
  var email = "";
  try { email = smykCap293_clean_(Session.getActiveUser().getEmail()); } catch (e1) {}
  var todayIso = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd");
  var branch = "";
  var staffName = "";
  try {
    if (email) {
      var ss = SpreadsheetApp.openById(smykCap293_cfg_().HUB_SS_ID);
      var pa = ss.getSheetByName("Portal_Access");
      if (pa) {
        var data = pa.getDataRange().getValues();
        var hdr = data[0] || [];
        var eCol = -1, nCol = -1, bCol = -1;
        for (var c = 0; c < hdr.length; c++) {
          var hc = smykCap293_clean_(hdr[c]).toLowerCase();
          if (eCol === -1 && hc.indexOf("email") !== -1) eCol = c;
          if (nCol === -1 && (hc.indexOf("name") !== -1 || hc.indexOf("staff") !== -1)) nCol = c;
          if (bCol === -1 && hc.indexOf("branch") !== -1) bCol = c;
        }
        if (eCol !== -1) {
          var target = email.toLowerCase();
          for (var r = 1; r < data.length; r++) {
            if (smykCap293_clean_(data[r][eCol]).toLowerCase() === target) {
              if (nCol !== -1) staffName = smykCap293_clean_(data[r][nCol]);
              if (bCol !== -1) branch = smykCap293_clean_(data[r][bCol]);
              break;
            }
          }
        }
      }
    }
  } catch (e2) {}
  return { ok: true, email: email, staffName: staffName, branch: branch, todayIso: todayIso };
}

function lookupStudentByMobileOrIdV293(query) {
  var q = smykCap293_clean_(query);
  if (!q || q.length < 4) return { found: false };
  var qDigits = q.replace(/\D/g, "");
  var qUpper = q.toUpperCase();
  try {
    var ss = SpreadsheetApp.openById(smykCap293_cfg_().HUB_SS_ID);
    var candidateNames = ["Samyak", "Admissions-2026", "Admissions_2026", "Distance", "English", "RS-CIT", "Students"];
    for (var s = 0; s < candidateNames.length; s++) {
      var sh = ss.getSheetByName(candidateNames[s]);
      if (!sh || sh.getLastRow() < 2) continue;
      var maxRows = Math.min(sh.getLastRow(), 2500);
      var maxCols = Math.min(sh.getLastColumn(), 40);
      var vals = sh.getRange(1, 1, maxRows, maxCols).getValues();
      var hdr = vals[0] || [];
      var mCol = -1, idCol = -1, nCol = -1, bCol = -1, cCol = -1, crCol = -1;
      for (var c = 0; c < hdr.length; c++) {
        var h = smykCap293_clean_(hdr[c]).toLowerCase();
        if (mCol === -1 && (h.indexOf("mobile") !== -1 || h.indexOf("phone") !== -1 || h.indexOf("contact") !== -1)) mCol = c;
        if (idCol === -1 && (h.indexOf("enrol") !== -1 || h === "id" || h.indexOf("student id") !== -1 || h.indexOf("reg") !== -1)) idCol = c;
        if (nCol === -1 && (h.indexOf("student name") !== -1 || h === "name" || h.indexOf("candidate") !== -1)) nCol = c;
        if (bCol === -1 && (h.indexOf("branch") !== -1 || h.indexOf("center") !== -1 || h.indexOf("centre") !== -1)) bCol = c;
        if (cCol === -1 && (h.indexOf("course") !== -1 || h.indexOf("program") !== -1)) cCol = c;
        if (crCol === -1 && (h.indexOf("counsel") !== -1 || h.indexOf("added by") !== -1)) crCol = c;
      }
      if (mCol === -1 && idCol === -1) continue;
      for (var r = vals.length - 1; r >= 1; r--) {
        var mob = mCol !== -1 ? smykCap293_clean_(vals[r][mCol]).replace(/\D/g, "") : "";
        var sid = idCol !== -1 ? smykCap293_clean_(vals[r][idCol]).toUpperCase() : "";
        var matchMob = qDigits.length >= 10 && mob.length >= 10 && mob.slice(-10) === qDigits.slice(-10);
        var matchId = qUpper.length >= 4 && sid && sid === qUpper;
        if (matchMob || matchId) {
          return {
            found: true,
            sourceTab: candidateNames[s],
            name: nCol !== -1 ? smykCap293_clean_(vals[r][nCol]) : "",
            mobile: mob ? mob.slice(-10) : "",
            studentId: sid,
            branch: bCol !== -1 ? smykCap293_clean_(vals[r][bCol]) : "",
            course: cCol !== -1 ? smykCap293_clean_(vals[r][cCol]) : "",
            counselor: crCol !== -1 ? smykCap293_clean_(vals[r][crCol]) : ""
          };
        }
      }
    }
  } catch (err) {}
  return { found: false };
}

function getSmartCaptureWidgetHtmlV293() {
  var parts = [
    '<style>',
    '.smyk-cap-wrap{display:inline-flex;align-items:center;gap:6px;margin-top:4px;flex-wrap:wrap;}',
    '.smyk-cap-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:8px;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;font-size:12px;font-weight:700;cursor:pointer;}',
    '.smyk-cap-btn:hover{background:#dbeafe;}',
    '.smyk-cap-btn.duplex{border-color:#7c3aed;background:#f5f3ff;color:#6d28d9;}',
    '.smyk-cap-btn.duplex:hover{background:#ede9fe;}',
    '.smyk-cap-thumb{max-height:36px;border-radius:6px;border:1px solid #cbd5e1;display:none;}',
    '.smyk-cap-badge{font-size:11px;color:#15803d;font-weight:600;}',
    '.smyk-fast-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 12px;margin:0 0 12px 0;border-radius:10px;background:#f0fdf4;border:1px solid #bbf7d0;font-size:12px;color:#166534;}',
    '.smyk-fast-actions{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;}',
    '.smyk-fast-btn{padding:4px 10px;border-radius:7px;border:1px solid #86efac;background:#ffffff;color:#15803d;font-size:11px;font-weight:700;cursor:pointer;}',
    '.smyk-fast-btn:hover{background:#dcfce7;}',
    '.smyk-wa-btn{padding:4px 10px;border-radius:7px;border:1px solid #16a34a;background:#16a34a;color:#ffffff;font-size:11px;font-weight:700;cursor:pointer;text-decoration:none;display:none;}',
    '.smyk-opt-hidden{display:none !important;}',
    '.smyk-autofill-tag{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;background:#dcfce7;color:#15803d;font-size:10px;font-weight:700;}',
    '#smykCamModalV293{position:fixed;inset:0;background:rgba(15,23,42,0.78);z-index:99999;display:none;align-items:center;justify-content:center;padding:16px;}',
    '.smyk-cam-card{background:#ffffff;border-radius:14px;max-width:480px;width:100%;padding:16px;box-shadow:0 20px 45px rgba(0,0,0,0.35);}',
    '.smyk-cam-video{width:100%;border-radius:10px;background:#0f172a;max-height:320px;object-fit:cover;}',
    '.smyk-cam-step{display:inline-block;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;background:#ede9fe;color:#5b21b6;margin-bottom:8px;}',
    '.smyk-cam-preview-row{display:none;gap:8px;align-items:center;margin-top:8px;padding:6px 8px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;font-size:11px;color:#334155;}',
    '.smyk-cam-preview-row img{height:40px;border-radius:4px;border:1px solid #cbd5e1;}',
    '</style>',
    '<div id="smykCamModalV293">',
    '  <div class="smyk-cam-card">',
    '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">',
    '      <strong id="smykCamTitleV293" style="font-size:15px;color:#0f172a;">&#128247; Scan / Capture Document</strong>',
    '      <button type="button" onclick="smykCap293_closeCam()" style="border:none;background:#f1f5f9;border-radius:8px;padding:4px 10px;cursor:pointer;font-weight:700;">&times;</button>',
    '    </div>',
    '    <div id="smykCamStepV293" class="smyk-cam-step">1-Click Mode (1 Page)</div>',
    '    <video id="smykCamVideoV293" class="smyk-cam-video" autoplay playsinline></video>',
    '    <canvas id="smykCamCanvasV293" style="display:none;"></canvas>',
    '    <div id="smykCamPreviewRowV293" class="smyk-cam-preview-row"><img id="smykCamFrontThumbV293" alt="Front"/><span>Front captured! Now align Back side and click Snap Back.</span></div>',
    '    <div style="display:flex;gap:8px;justify-content:space-between;align-items:center;margin-top:12px;">',
    '      <button type="button" id="smykCamModeBtnV293" onclick="smykCap293_toggleDuplex()" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;font-size:11px;font-weight:600;cursor:pointer;">Switch to 2-Page PDF</button>',
    '      <div style="display:flex;gap:8px;">',
    '        <button type="button" onclick="smykCap293_closeCam()" style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;">Cancel</button>',
    '        <button type="button" id="smykCamSnapBtnV293" onclick="smykCap293_snapNow()" style="padding:8px 16px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">&#128248; Snap &amp; Attach</button>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>',
    '<script>',
    '(function(){',
    '  if (window.__smykCap293Ready) return;',
    '  window.__smykCap293Ready = true;',
    '  var activeInput = null, activeMaxKb = 200, activeStream = null;',
    '  var isDuplexMode = false, duplexPages = [];',
    '  var userDefaults = null;',
    '  var CORE_KW = ["name","student","mobile","phone","contact","branch","center","centre","course","program","counsel","faculty","amount","fee","payment","mode","enrol","correction","date","track"];',
    '  var PROOF_KW = ["utr","proof","screenshot","receipt","txnid","txn_id","transaction"];',
    '  function getMaxKb(inp) {',
    '    var hint = ((inp.id || "") + " " + (inp.name || "")).toLowerCase();',
    '    return (hint.indexOf("nielit") >= 0 || hint.indexOf("rkcl") >= 0 || hint.indexOf("lti") >= 0 || hint.indexOf("sig") >= 0) ? 50 : 200;',
    '  }',
    '  function isAdmissionDuplexInput(inp) {',
    '    var d = fieldDescriptor(inp);',
    '    var formTxt = inp.form ? ((inp.form.id || "") + " " + (inp.form.name || "")).toLowerCase() : "";',
    '    if (/admission|adm_form|application|duplex|front.?back|2.?page/.test(d)) return true;',
    '    if (/admission/.test(formTxt) && /form|scan|doc|attach|file/.test(d) && !/photo|sig|aadhaar|marksheet|proof|utr/.test(d)) return true;',
    '    return false;',
    '  }',
    '  function compressCanvas(canvas, maxKb) {',
    '    var q = 0.85, dataUrl = canvas.toDataURL("image/jpeg", q);',
    '    while (dataUrl.length * 0.75 > maxKb * 1024 && q > 0.25) {',
    '      q -= 0.1;',
    '      dataUrl = canvas.toDataURL("image/jpeg", q);',
    '    }',
    '    return dataUrl;',
    '  }',
    '  function dataUrlToBytes(dataUrl) {',
    '    var arr = dataUrl.split(","), bstr = atob(arr[1]), n = bstr.length, u8 = new Uint8Array(n);',
    '    while (n--) u8[n] = bstr.charCodeAt(n);',
    '    return u8;',
    '  }',
    '  function buildPdfFromJpegs(pages) {',
    '    var chunks = [], offset = 0, offsets = [0];',
    '    function pushStr(s) {',
    '      var u = new Uint8Array(s.length);',
    '      for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255;',
    '      chunks.push(u); offset += u.length;',
    '    }',
    '    function pushBytes(u8) { chunks.push(u8); offset += u8.length; }',
    '    function startObj(id) { offsets[id] = offset; pushStr(id + " 0 obj\\n"); }',
    '    var n = pages.length;',
    '    var pageIds = [];',
    '    for (var i = 0; i < n; i++) pageIds.push((3 + i * 3) + " 0 R");',
    '    pushStr("%PDF-1.4\\n%\\xE2\\xE3\\xCF\\xD3\\n");',
    '    startObj(1); pushStr("<< /Type /Catalog /Pages 2 0 R >>\\nendobj\\n");',
    '    startObj(2); pushStr("<< /Type /Pages /Kids [" + pageIds.join(" ") + "] /Count " + n + " >>\\nendobj\\n");',
    '    for (var p = 0; p < n; p++) {',
    '      var pg = pages[p];',
    '      var pageObjId = 3 + p * 3;',
    '      var contentObjId = 4 + p * 3;',
    '      var imgObjId = 5 + p * 3;',
    '      var pw = 595, ph = Math.round(595 * (pg.height / (pg.width || 1)));',
    '      if (ph < 200) ph = 842;',
    '      var contentStr = "q\\n" + pw + " 0 0 " + ph + " 0 0 cm\\n/Im" + p + " Do\\nQ\\n";',
    '      startObj(pageObjId);',
    '      pushStr("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph + "] /Resources << /XObject << /Im" + p + " " + imgObjId + " 0 R >> >> /Contents " + contentObjId + " 0 R >>\\nendobj\\n");',
    '      startObj(contentObjId);',
    '      pushStr("<< /Length " + contentStr.length + " >>\\nstream\\n" + contentStr + "endstream\\nendobj\\n");',
    '      startObj(imgObjId);',
    '      pushStr("<< /Type /XObject /Subtype /Image /Width " + pg.width + " /Height " + pg.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + pg.bytes.length + " >>\\nstream\\n");',
    '      pushBytes(pg.bytes);',
    '      pushStr("\\nendstream\\nendobj\\n");',
    '    }',
    '    var xrefOffset = offset;',
    '    var totalObjs = 3 + n * 3;',
    '    pushStr("xref\\n0 " + totalObjs + "\\n0000000000 65535 f \\n");',
    '    for (var o = 1; o < totalObjs; o++) {',
    '      var sOff = String(offsets[o]);',
    '      while (sOff.length < 10) sOff = "0" + sOff;',
    '      pushStr(sOff + " 00000 n \\n");',
    '    }',
    '    pushStr("trailer\\n<< /Size " + totalObjs + " /Root 1 0 R >>\\nstartxref\\n" + xrefOffset + "\\n%%EOF");',
    '    var totalLen = 0;',
    '    for (var c = 0; c < chunks.length; c++) totalLen += chunks[c].length;',
    '    var merged = new Uint8Array(totalLen), pos = 0;',
    '    for (var k = 0; k < chunks.length; k++) { merged.set(chunks[k], pos); pos += chunks[k].length; }',
    '    return merged;',
    '  }',
    '  function attachFileObj(input, file, thumbUrl, labelText) {',
    '    var dt = new DataTransfer();',
    '    dt.items.add(file);',
    '    input.dataset.smykInternalSet = "1";',
    '    input.files = dt.files;',
    '    input.dispatchEvent(new Event("change", { bubbles: true }));',
    '    setTimeout(function(){ delete input.dataset.smykInternalSet; }, 50);',
    '    var wrap = input.parentElement && input.parentElement.querySelector(".smyk-cap-wrap");',
    '    if (wrap) {',
    '      var img = wrap.querySelector(".smyk-cap-thumb");',
    '      var badge = wrap.querySelector(".smyk-cap-badge");',
    '      if (img && thumbUrl) { img.src = thumbUrl; img.style.display = "inline-block"; }',
    '      if (badge) { badge.textContent = labelText + " (" + Math.max(1, Math.round(file.size / 1024)) + " KB)"; }',
    '    }',
    '  }',
    '  function attachDataUrl(input, dataUrl, fileName, prefixText) {',
    '    var u8 = dataUrlToBytes(dataUrl);',
    '    var file = new File([u8], fileName || ("capture_" + Date.now() + ".jpg"), { type: "image/jpeg" });',
    '    attachFileObj(input, file, dataUrl, prefixText || "Attached");',
    '  }',
    '  function syncCamUi() {',
    '    var stepEl = document.getElementById("smykCamStepV293");',
    '    var snapBtn = document.getElementById("smykCamSnapBtnV293");',
    '    var modeBtn = document.getElementById("smykCamModeBtnV293");',
    '    var prevRow = document.getElementById("smykCamPreviewRowV293");',
    '    var thumb = document.getElementById("smykCamFrontThumbV293");',
    '    if (!stepEl || !snapBtn || !modeBtn) return;',
    '    if (isDuplexMode) {',
    '      modeBtn.textContent = "Switch to 1-Page";',
    '      if (duplexPages.length === 0) {',
    '        stepEl.textContent = "2-Page Admission PDF: Step 1 of 2 (Front)";',
    '        snapBtn.innerHTML = "&#128248; Snap Front (1/2)";',
    '        if (prevRow) prevRow.style.display = "none";',
    '      } else {',
    '        stepEl.textContent = "2-Page Admission PDF: Step 2 of 2 (Back)";',
    '        snapBtn.innerHTML = "&#128196; Snap Back &amp; Make 1 PDF";',
    '        if (prevRow) prevRow.style.display = "flex";',
    '        if (thumb && duplexPages[0]) thumb.src = duplexPages[0].dataUrl;',
    '      }',
    '    } else {',
    '      modeBtn.textContent = "Switch to 2-Page PDF";',
    '      stepEl.textContent = "1-Page, 1-Click Capture";',
    '      snapBtn.innerHTML = "&#128248; 1-Click Snap &amp; Attach";',
    '      if (prevRow) prevRow.style.display = "none";',
    '    }',
    '  }',
    '  window.smykCap293_toggleDuplex = function() {',
    '    isDuplexMode = !isDuplexMode;',
    '    duplexPages = [];',
    '    syncCamUi();',
    '  };',
    '  function autoCompressPickedFile(inp) {',
    '    if (inp.dataset.smykInternalSet) return;',
    '    var f = inp.files && inp.files[0];',
    '    if (!f || !f.type || f.type.indexOf("image/") !== 0) return;',
    '    var maxKb = getMaxKb(inp);',
    '    if (f.size <= maxKb * 1024) {',
    '      var wrap = inp.parentElement && inp.parentElement.querySelector(".smyk-cap-wrap");',
    '      var badge = wrap && wrap.querySelector(".smyk-cap-badge");',
    '      if (badge) badge.textContent = "Ready (" + Math.max(1, Math.round(f.size / 1024)) + " KB)";',
    '      return;',
    '    }',
    '    var reader = new FileReader();',
    '    reader.onload = function(ev) {',
    '      var img = new Image();',
    '      img.onload = function() {',
    '        var maxW = maxKb <= 60 ? 600 : 1200;',
    '        var scale = Math.min(1, maxW / (img.width || maxW));',
    '        var c = document.createElement("canvas");',
    '        c.width = Math.round((img.width || 800) * scale);',
    '        c.height = Math.round((img.height || 600) * scale);',
    '        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);',
    '        var dataUrl = compressCanvas(c, maxKb);',
    '        attachDataUrl(inp, dataUrl, f.name.replace(/\\.[^.]+$/, "") + ".jpg", "Compressed");',
    '      };',
    '      img.src = ev.target.result;',
    '    };',
    '    reader.readAsDataURL(f);',
    '  }',
    '  window.smykCap293_closeCam = function() {',
    '    var m = document.getElementById("smykCamModalV293");',
    '    if (m) m.style.display = "none";',
    '    duplexPages = [];',
    '    if (activeStream) {',
    '      activeStream.getTracks().forEach(function(t){ t.stop(); });',
    '      activeStream = null;',
    '    }',
    '  };',
    '  window.smykCap293_snapNow = function() {',
    '    var v = document.getElementById("smykCamVideoV293");',
    '    var c = document.getElementById("smykCamCanvasV293");',
    '    if (!v || !c || !activeInput) return;',
    '    var perPageKb = isDuplexMode ? 140 : activeMaxKb;',
    '    var maxW = perPageKb <= 60 ? 600 : 1200;',
    '    var scale = Math.min(1, maxW / (v.videoWidth || maxW));',
    '    c.width = Math.round((v.videoWidth || 800) * scale);',
    '    c.height = Math.round((v.videoHeight || 600) * scale);',
    '    c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);',
    '    var dataUrl = compressCanvas(c, perPageKb);',
    '    if (isDuplexMode) {',
    '      duplexPages.push({ width: c.width, height: c.height, dataUrl: dataUrl, bytes: dataUrlToBytes(dataUrl) });',
    '      if (duplexPages.length < 2) {',
    '        syncCamUi();',
    '        return;',
    '      }',
    '      var pdfBytes = buildPdfFromJpegs(duplexPages);',
    '      var pdfFile = new File([pdfBytes], "admission_front_back_" + Date.now() + ".pdf", { type: "application/pdf" });',
    '      attachFileObj(activeInput, pdfFile, duplexPages[0].dataUrl, "2-Page PDF Ready");',
    '      window.smykCap293_closeCam();',
    '      return;',
    '    }',
    '    attachDataUrl(activeInput, dataUrl, "scan_" + Date.now() + ".jpg", "1-Click Attached");',
    '    window.smykCap293_closeCam();',
    '  };',
    '  function openCaptureFor(input) {',
    '    activeInput = input;',
    '    activeMaxKb = getMaxKb(input);',
    '    isDuplexMode = isAdmissionDuplexInput(input);',
    '    duplexPages = [];',
    '    syncCamUi();',
    '    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {',
    '      navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(function(stream){',
    '        activeStream = stream;',
    '        var v = document.getElementById("smykCamVideoV293");',
    '        var m = document.getElementById("smykCamModalV293");',
    '        if (v) v.srcObject = stream;',
    '        if (m) m.style.display = "flex";',
    '      }).catch(function(){',
    '        input.setAttribute("accept", "image/*");',
    '        input.setAttribute("capture", "environment");',
    '        input.click();',
    '      });',
    '      return;',
    '    }',
    '    input.setAttribute("accept", "image/*");',
    '    input.setAttribute("capture", "environment");',
    '    input.click();',
    '  }',
    '  function fieldDescriptor(el) {',
    '    var id = el.id || "", nm = el.name || "", ph = el.placeholder || "";',
    '    var lbl = "";',
    '    if (id) { var l = document.querySelector("label[for=\\"" + id + "\\"]"); if (l) lbl = l.textContent || ""; }',
    '    if (!lbl && el.parentElement) lbl = el.parentElement.textContent || "";',
    '    return (id + " " + nm + " " + ph + " " + lbl).toLowerCase();',
    '  }',
    '  function matchesKw(txt, list) {',
    '    for (var i = 0; i < list.length; i++) { if (txt.indexOf(list[i]) !== -1) return true; }',
    '    return false;',
    '  }',
    '  function findFieldWrapper(el) {',
    '    var cur = el.parentElement;',
    '    for (var d = 0; d < 4 && cur && cur.tagName !== "FORM"; d++) {',
    '      if (cur.className && /group|field|row|col|form-item|mb-|mt-/i.test(cur.className)) return cur;',
    '      if (cur.querySelectorAll("input,select,textarea").length === 1) return cur;',
    '      cur = cur.parentElement;',
    '    }',
    '    return el.parentElement;',
    '  }',
    '  function enhanceFileInputs() {',
    '    var inputs = document.querySelectorAll("input[type=file]");',
    '    for (var i = 0; i < inputs.length; i++) {',
    '      var inp = inputs[i];',
    '      if (inp.dataset.smykCapWired) continue;',
    '      inp.dataset.smykCapWired = "1";',
    '      inp.removeAttribute("required");',
    '      if (!inp.getAttribute("accept")) inp.setAttribute("accept", "image/*,.pdf");',
    '      inp.addEventListener("change", function(){ autoCompressPickedFile(this); });',
    '      var duplex = isAdmissionDuplexInput(inp);',
    '      var wrap = document.createElement("div");',
    '      wrap.className = "smyk-cap-wrap";',
    '      var btn = document.createElement("button");',
    '      btn.type = "button";',
    '      btn.className = "smyk-cap-btn" + (duplex ? " duplex" : "");',
    '      btn.innerHTML = duplex ? "&#128196; Scan Front + Back (1 PDF)" : "&#128247; 1-Click Scan";',
    '      (function(targetInp){ btn.onclick = function(){ openCaptureFor(targetInp); }; })(inp);',
    '      var thumb = document.createElement("img");',
    '      thumb.className = "smyk-cap-thumb";',
    '      var badge = document.createElement("span");',
    '      badge.className = "smyk-cap-badge";',
    '      wrap.appendChild(btn);',
    '      wrap.appendChild(thumb);',
    '      wrap.appendChild(badge);',
    '      inp.insertAdjacentElement("afterend", wrap);',
    '    }',
    '  }',
    '  function applyPreFills(form) {',
    '    var today = new Date().toISOString().slice(0, 10);',
    '    var inputs = form.querySelectorAll("input,select");',
    '    for (var i = 0; i < inputs.length; i++) {',
    '      var el = inputs[i];',
    '      if (el.type === "date" && !el.value) el.value = (userDefaults && userDefaults.todayIso) || today;',
    '      if (!el.value && userDefaults) {',
    '        var desc = fieldDescriptor(el);',
    '        if (userDefaults.branch && desc.indexOf("branch") !== -1 && el.tagName === "SELECT") {',
    '          for (var o = 0; o < el.options.length; o++) {',
    '            if ((el.options[o].text || "").toLowerCase().indexOf(userDefaults.branch.toLowerCase()) !== -1) {',
    '              el.selectedIndex = o; break;',
    '            }',
    '          }',
    '        }',
    '        if (userDefaults.staffName && desc.indexOf("counsel") !== -1 && el.tagName === "INPUT") {',
    '          el.value = userDefaults.staffName;',
    '        }',
    '      }',
    '    }',
    '  }',
    '  function wireMobileAutoFill(form) {',
    '    var inputs = form.querySelectorAll("input[type=tel],input[type=text],input[type=number]");',
    '    for (var i = 0; i < inputs.length; i++) {',
    '      var el = inputs[i];',
    '      if (el.dataset.smykAfWired) continue;',
    '      var desc = fieldDescriptor(el);',
    '      if (desc.indexOf("mobile") === -1 && desc.indexOf("phone") === -1 && desc.indexOf("enrol") === -1) continue;',
    '      el.dataset.smykAfWired = "1";',
    '      el.addEventListener("blur", function(){',
    '        var val = (this.value || "").trim();',
    '        var digits = val.replace(/\\D/g, "");',
    '        if (digits.length < 10 && val.length < 5) return;',
    '        if (typeof google === "undefined" || !google.script || !google.script.run) return;',
    '        var targetForm = this.form || form;',
    '        google.script.run.withSuccessHandler(function(res){',
    '          if (!res || !res.found) return;',
    '          var flds = targetForm.querySelectorAll("input,select");',
    '          for (var j = 0; j < flds.length; j++) {',
    '            var f = flds[j];',
    '            if (f.value && f.tagName === "INPUT") continue;',
    '            var d = fieldDescriptor(f);',
    '            if (res.name && d.indexOf("name") !== -1 && d.indexOf("counsel") === -1 && d.indexOf("faculty") === -1 && f.tagName === "INPUT") {',
    '              f.value = res.name;',
    '            } else if (res.counselor && d.indexOf("counsel") !== -1 && f.tagName === "INPUT") {',
    '              f.value = res.counselor;',
    '            } else if (res.branch && d.indexOf("branch") !== -1 && f.tagName === "SELECT") {',
    '              for (var o = 0; o < f.options.length; o++) {',
    '                if ((f.options[o].text || "").toLowerCase().indexOf(res.branch.toLowerCase()) !== -1) { f.selectedIndex = o; break; }',
    '              }',
    '            } else if (res.course && d.indexOf("course") !== -1 && f.tagName === "SELECT") {',
    '              for (var k = 0; k < f.options.length; k++) {',
    '                if ((f.options[k].text || "").toLowerCase().indexOf(res.course.toLowerCase()) !== -1) { f.selectedIndex = k; break; }',
    '              }',
    '            }',
    '          }',
    '          var st = targetForm.querySelector(".smyk-af-status");',
    '          if (st) st.textContent = "Auto-filled: " + (res.name || res.studentId);',
    '        }).lookupStudentByMobileOrIdV293(val);',
    '      });',
    '    }',
    '  }',
    '  function wireRazorpaySkip(form) {',
    '    var selects = form.querySelectorAll("select");',
    '    function syncProof() {',
    '      var isRzp = false;',
    '      for (var i = 0; i < selects.length; i++) {',
    '        var txt = (selects[i].value || "") + " " + (selects[i].options[selects[i].selectedIndex] ? selects[i].options[selects[i].selectedIndex].text : "");',
    '        if (/razorpay|dynamic qr|payment link/i.test(txt)) isRzp = true;',
    '      }',
    '      var flds = form.querySelectorAll("input,textarea");',
    '      for (var j = 0; j < flds.length; j++) {',
    '        var desc = fieldDescriptor(flds[j]);',
    '        if (matchesKw(desc, PROOF_KW)) {',
    '          flds[j].removeAttribute("required");',
    '          var w = findFieldWrapper(flds[j]);',
    '          if (w) w.style.display = isRzp ? "none" : "";',
    '        }',
    '      }',
    '    }',
    '    for (var s = 0; s < selects.length; s++) {',
    '      if (!selects[s].dataset.smykRzpWired) {',
    '        selects[s].dataset.smykRzpWired = "1";',
    '        selects[s].addEventListener("change", syncProof);',
    '      }',
    '    }',
    '    syncProof();',
    '  }',
    '  function enhanceFormsFastMode() {',
    '    var forms = document.querySelectorAll("form");',
    '    for (var i = 0; i < forms.length; i++) {',
    '      var form = forms[i];',
    '      if (form.dataset.smykFastWired) continue;',
    '      var fields = form.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea");',
    '      if (fields.length < 3) continue;',
    '      form.dataset.smykFastWired = "1";',
    '      var optWrappers = [];',
    '      for (var j = 0; j < fields.length; j++) {',
    '        var el = fields[j];',
    '        var desc = fieldDescriptor(el);',
    '        var isCore = matchesKw(desc, CORE_KW);',
    '        if (!isCore) {',
    '          el.removeAttribute("required");',
    '          el.removeAttribute("aria-required");',
    '          el.removeAttribute("minlength");',
    '          var w = findFieldWrapper(el);',
    '          if (w && optWrappers.indexOf(w) === -1) {',
    '            optWrappers.push(w);',
    '            w.classList.add("smyk-opt-hidden");',
    '          }',
    '        }',
    '      }',
    '      var bar = document.createElement("div");',
    '      bar.className = "smyk-fast-bar";',
    '      bar.innerHTML = "<span>&#9889; <strong>Fast Mode ON</strong> &mdash; Leave optional fields blank (Docs Pending)</span><span class=\\"smyk-af-status\\" style=\\"font-weight:700;\\"></span>";',
    '      var act = document.createElement("div");',
    '      act.className = "smyk-fast-actions";',
    '      if (optWrappers.length > 0) {',
    '        var tBtn = document.createElement("button");',
    '        tBtn.type = "button";',
    '        tBtn.className = "smyk-fast-btn";',
    '        tBtn.textContent = "Show Optional (" + optWrappers.length + ")";',
    '        (function(list, btn){',
    '          var expanded = false;',
    '          btn.onclick = function() {',
    '            expanded = !expanded;',
    '            for (var k = 0; k < list.length; k++) {',
    '              if (expanded) list[k].classList.remove("smyk-opt-hidden");',
    '              else list[k].classList.add("smyk-opt-hidden");',
    '            }',
    '            btn.textContent = expanded ? "Hide Optional (" + list.length + ")" : "Show Optional (" + list.length + ")";',
    '          };',
    '        })(optWrappers, tBtn);',
    '        act.appendChild(tBtn);',
    '      }',
    '      var waLink = document.createElement("a");',
    '      waLink.className = "smyk-wa-btn";',
    '      waLink.target = "_blank";',
    '      waLink.rel = "noopener";',
    '      waLink.textContent = "WhatsApp Student";',
    '      act.appendChild(waLink);',
    '      bar.appendChild(act);',
    '      form.insertBefore(bar, form.firstChild);',
    '      var draftKey = "smyk_draft_" + (form.id || form.name || i);',
    '      try {',
    '        var saved = localStorage.getItem(draftKey);',
    '        if (saved) {',
    '          var parsed = JSON.parse(saved);',
    '          for (var p in parsed) {',
    '            var target = form.querySelector("[id=\\"" + p + "\\"],[name=\\"" + p + "\\"]");',
    '            if (target && target.type !== "file" && target.type !== "password" && !target.value) target.value = parsed[p];',
    '          }',
    '        }',
    '      } catch (eDraft) {}',
    '      (function(f, key, wa){',
    '        function syncDraftAndWa() {',
    '          var obj = {}, mob = "", amt = "";',
    '          var all = f.querySelectorAll("input,select,textarea");',
    '          for (var a = 0; a < all.length; a++) {',
    '            var x = all[a], k = x.id || x.name;',
    '            if (k && x.type !== "file" && x.type !== "password" && x.value) obj[k] = x.value;',
    '            var d = fieldDescriptor(x);',
    '            if (!mob && (d.indexOf("mobile") !== -1 || d.indexOf("phone") !== -1)) mob = (x.value || "").replace(/\\D/g, "");',
    '            if (!amt && (d.indexOf("amount") !== -1 || d.indexOf("fee") !== -1)) amt = (x.value || "").trim();',
    '          }',
    '          try { localStorage.setItem(key, JSON.stringify(obj)); } catch (eS) {}',
    '          if (mob.length >= 10) {',
    '            var m10 = mob.slice(-10);',
    '            var msg = "Hello from Samyak! Your form/payment" + (amt ? (" of Rs. " + amt) : "") + " is being processed.";',
    '            wa.href = "https://wa.me/91" + m10 + "?text=" + encodeURIComponent(msg);',
    '            wa.style.display = "inline-block";',
    '          } else { wa.style.display = "none"; }',
    '        }',
    '        f.addEventListener("input", syncDraftAndWa);',
    '        f.addEventListener("change", syncDraftAndWa);',
    '        f.addEventListener("submit", function(){ try { localStorage.removeItem(key); } catch (eC) {} });',
    '        syncDraftAndWa();',
    '      })(form, draftKey, waLink);',
    '      applyPreFills(form);',
    '      wireMobileAutoFill(form);',
    '      wireRazorpaySkip(form);',
    '    }',
    '  }',
    '  function runAllEnhancements() { enhanceFileInputs(); enhanceFormsFastMode(); }',
    '  if (typeof google !== "undefined" && google.script && google.script.run) {',
    '    try {',
    '      google.script.run.withSuccessHandler(function(d){ userDefaults = d; runAllEnhancements(); }).getLoggedUserDefaultsV293();',
    '    } catch (eDef) {}',
    '  }',
    '  runAllEnhancements();',
    '  if (window.MutationObserver) {',
    '    new MutationObserver(runAllEnhancements).observe(document.body, { childList: true, subtree: true });',
    '  }',
    '})();',
    '</script>'
  ];
  return parts.join("\n");
}

/* Order-Independent HtmlService Auto-Injector (Zero edits to Index or any UI file) */
function smykCap293_appendWidgetToOutput_(htmlOut) {
  try {
    if (htmlOut && typeof htmlOut.getContent === "function" && typeof htmlOut.append === "function") {
      var body = htmlOut.getContent() || "";
      if (body.indexOf("smykCamModalV293") === -1 && body.indexOf("<") !== -1) {
        htmlOut.append(getSmartCaptureWidgetHtmlV293());
      }
    }
  } catch (ignoreErr) {}
  return htmlOut;
}

function smykCap293_installAutoCaptureHook_() {
  try {
    if (typeof HtmlService === "undefined" || HtmlService.__smykCap293Hooked) return;
    HtmlService.__smykCap293Hooked = true;

    var origCreateOut = HtmlService.createHtmlOutput;
    HtmlService.createHtmlOutput = function() {
      var res = origCreateOut.apply(HtmlService, arguments);
      return smykCap293_appendWidgetToOutput_(res);
    };

    var origCreateOutFile = HtmlService.createHtmlOutputFromFile;
    HtmlService.createHtmlOutputFromFile = function() {
      var res = origCreateOutFile.apply(HtmlService, arguments);
      return smykCap293_appendWidgetToOutput_(res);
    };

    var origCreateTplFile = HtmlService.createTemplateFromFile;
    HtmlService.createTemplateFromFile = function() {
      var tpl = origCreateTplFile.apply(HtmlService, arguments);
      if (tpl && typeof tpl.evaluate === "function" && !tpl.__smykCap293Wrapped) {
        var origEval = tpl.evaluate;
        tpl.evaluate = function() {
          var out = origEval.apply(tpl, arguments);
          return smykCap293_appendWidgetToOutput_(out);
        };
        tpl.__smykCap293Wrapped = true;
      }
      return tpl;
    };
  } catch (ignoreErr) {}
}

/* Safe self-install on load regardless of file position in Apps Script */
smykCap293_installAutoCaptureHook_();

function RUN_SETUP_SMART_CAPTURE_V293() {
  smykCap293_installAutoCaptureHook_();
  var cfg = smykCap293_cfg_();
  var ss = SpreadsheetApp.openById(cfg.HUB_SS_ID);
  var sh = smykCap293_ensureSheet_(ss);
  var out = {
    version: cfg.VERSION,
    setupAtIst: smykCap293_istNow_(),
    minFormsTab: sh.getName(),
    formRulesCount: Math.max(0, sh.getLastRow() - 1),
    autoCaptureHookInstalled: Boolean(typeof HtmlService !== "undefined" && HtmlService.__smykCap293Hooked)
  };
  Logger.log("=== SAMYAK V293.3 DUPLEX PDF SCANNER & FAST MODE READY ===\n" + JSON.stringify(out, null, 2));
  return out;
}