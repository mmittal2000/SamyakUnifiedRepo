/* Samyak v4.7.3 — Native Onboarding HQ, 5-Tab HR Review & Rakesh/CMD Control Desk */

(function() {
  if (window.__SMYK_PORTAL_ONB_HR_V264__) return;
  window.__SMYK_PORTAL_ONB_HR_V264__ = true;

  var ST264 = {
    loading: false,
    data: null,
    viewMode: "QUEUE",
    gapFilter: "ALL_MISSING",
    poolFilter: "Samyak Main",
    search: ""
  };

  var HR_ALLOWED_EMAILS_264 = {
    "mmittal2000@gmail.com":1, "smilewithmahak@gmail.com":1, "monikasain223@gmail.com":1,
    "avantikajhalani21.aj@gmail.com":1, "thisishemlatasain@gmail.com":1, "hemlatasain201@gmail.com":1,
    "slsharma365@gmail.com":1, "ruchitabiyani6@gmail.com":1, "rklodi95@gmail.com":1,
    "mahiprathore444@gmail.com":1, "aliza747188@gmail.com":1,
    "vault.admin@samyakinfotech.com":1, "vault.admin@samyakportal.com":1
  };

  function esc264_(v) {
    return String(v === null || v === undefined ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fmtInr264_(n) {
    var v = Math.round(Number(n) || 0);
    return v > 0 ? ("\u20B9" + v.toLocaleString("en-IN")) : "\u2014";
  }

  function getCreds264_() {
    if (typeof window.smykResolveClientCredsV240 === "function") {
      var c = window.smykResolveClientCredsV240();
      if (c) return c;
    }
    if (typeof state === "object" && state && state.creds) return state.creds;
    return null;
  }

  function canSeeHrMissingTabClient264_() {
    if (typeof state !== "object" || !state || !state.user) return false;
    var em = String(state.user.email || "").trim().toLowerCase();
    if (HR_ALLOWED_EMAILS_264[em]) return true;
    var rl = String((state.user.role || "") + " " + (state.user.roleDisplay || "")).toUpperCase();
    if (/\b(SUPERADMIN|SUPER_ADMIN|SUB-ADMIN|SUBADMIN|ADMIN|CMD|HR|HIRING|RECRUITMENT|HQ)\b/.test(rl)) return true;
    if (/\bMANAGER\b/.test(rl) && state.user.canViewAllBranches) return true;
    return false;
  }

  function callRpc264_(fnName, args, onOk, onErr) {
    if (window.google && google.script && google.script.run) {
      var r = google.script.run.withSuccessHandler(function(res) { if (onOk) onOk(res); })
        .withFailureHandler(function(err) {
          var msg = (err && err.message) ? err.message : String(err || "Error");
          if (onErr) onErr(msg); else if (typeof showToast === "function") showToast(msg, "error");
        });
      r[fnName].apply(r, args || []);
    }
  }
  var callServer264_ = callRpc264_;

  /* 1. FIX ALL SALARY step="100"/"500" AND HOURS step="0.5" ACROSS PORTAL */
  function sweepPortalInputsAndQuarterHours264_() {
    var salIds = ["ipOnbSalary231", "shReqSalaryV231", "tsOldSal231", "tsNewSal231", "mOnbPay", "fSalaryV231"];
    for (var i = 0; i < salIds.length; i++) {
      var el = document.getElementById(salIds[i]);
      if (el) { el.setAttribute("step", "1"); if (el.getAttribute("min") === "1") el.setAttribute("min", "1"); }
    }
    var dynNums = document.querySelectorAll("input[type=\"number\"][step=\"100\"], input[type=\"number\"][step=\"500\"]");
    for (var j = 0; j < dynNums.length; j++) dynNums[j].setAttribute("step", "1");

    var hrInputs = document.querySelectorAll("#tsOldHrs231, #tsNewHrs231, input[id^=\"saHrs_\"]");
    for (var k = 0; k < hrInputs.length; k++) {
      hrInputs[k].setAttribute("step", "0.01");
      hrInputs[k].setAttribute("min", "0.25");
      hrInputs[k].setAttribute("max", "16");
    }

    /* Upgrade In-Portal Time Selects (#ipOnbSt231, #ipOnbEn231, #tsOldSt231, #tsOldEn231, #tsNewSt231, #tsNewEn231) to 15-min steps! */
    var timeSelIds = ["ipOnbSt231", "ipOnbEn231", "tsOldSt231", "tsOldEn231", "tsNewSt231", "tsNewEn231"];
    for (var t = 0; t < timeSelIds.length; t++) {
      var sel = document.getElementById(timeSelIds[t]);
      if (sel && sel.tagName === "SELECT" && !sel.getAttribute("data-qtr264")) {
        var cur = sel.value || (timeSelIds[t].indexOf("En") !== -1 ? "19:30" : "09:00");
        sel.setAttribute("data-qtr264", "1");
        var opts = [];
        for (var m = 390; m <= 1320; m += 15) {
          var hh = Math.floor(m / 60), mm = m % 60;
          var v = (hh < 10 ? "0" + hh : "" + hh) + ":" + (mm < 10 ? "0" + mm : "" + mm);
          var ap = hh >= 12 ? "PM" : "AM", h12 = hh % 12 || 12;
          var lbl = h12 + ":" + (mm < 10 ? "0" + mm : "" + mm) + " " + ap;
          opts.push("<option value=\"" + v + "\"" + (v === cur ? " selected" : "") + ">" + lbl + "</option>");
        }
        sel.innerHTML = opts.join("");
      }
    }
  }

  /* 2. RENDER ENRICHED SALARY + ATTENDANCE CROSS-CHECK CARD IN APPROVAL QUEUES */
  function buildCrossCheckHtml264_(xc, onbIdOrIdx, payInputId) {
    if (!xc) return "";
    var pills = "";
    if (xc.hasStep100PlusOneBug) {
      var fixJs = payInputId
        ? ("var el=document.getElementById('" + payInputId + "');if(el)el.value=" + xc.cleanRoundSalary + ";")
        : ("window.fixSingleStepBug264('" + esc264_(onbIdOrIdx) + "')");
      pills += "<span class=\"smyk264-xchk-pill smyk264-p-bug\" onclick=\"" + fixJs + "\" title=\"Click to fix +Rs.1 HTML step bug\">&#9888; +\u20B91 Step Bug \u2192 Set " + fmtInr264_(xc.cleanRoundSalary) + "</span>";
    }
    if (!xc.matched) {
      return "<div class=\"smyk264-xchk-box\">" + pills + "<span style=\"color:#64748b;font-weight:700;\">Salary / Attendance Sheets: Not found in " + esc264_(xc.thisMonthTag || "Dec-26") + " or " + esc264_(xc.prevMonthTag || "Nov-26") + " (New Joiner)</span></div>";
    }
    var salTxt = xc.salarySheet
      ? ("<strong>" + esc264_(xc.salarySheet.tab) + " Base: " + fmtInr264_(xc.salarySheet.baseSalary) + "</strong> (Net " + fmtInr264_(xc.salarySheet.netSalary) + (xc.salarySheet.onRolls ? " \u2022 Rolls " + esc264_(xc.salarySheet.onRolls) : "") + ")")
      : "No Salary Row";
    var attThisTxt = xc.attThis
      ? (esc264_(xc.attThis.tab) + ": <strong>" + xc.attThis.present + "P / " + xc.attThis.absent + "A / " + xc.attThis.lates + "L</strong> (" + esc264_(xc.attThis.timing || "-") + ", " + xc.attThis.hrs + "h)")
      : (esc264_(xc.thisMonthTag) + ": Not listed");
    var attPrevTxt = xc.attPrev
      ? (esc264_(xc.attPrev.tab) + ": <strong>" + xc.attPrev.present + "P / " + xc.attPrev.absent + "A / " + xc.attPrev.lates + "L</strong> (" + xc.attPrev.hrs + "h)")
      : "";
    var useSheetBtn = (payInputId && xc.sheetBaseSalary > 0)
      ? (" <button type=\"button\" class=\"smyk264-act-btn\" style=\"padding:2px 7px;font-size:10.5px;\" onclick=\"var p=document.getElementById('" + payInputId + "');if(p)p.value=" + Math.round(xc.sheetBaseSalary) + ";\">Use Sheet " + fmtInr264_(xc.sheetBaseSalary) + "</button>")
      : "";
    return "<div class=\"smyk264-xchk-box" + ((xc.flags && xc.flags.length) ? " has-warn" : "") + "\">" +
      "<div>" + pills +
        (xc.empCode ? "<span class=\"smyk264-xchk-pill smyk264-p-att\">" + esc264_(xc.empCode) + "</span>" : "") +
        "<span class=\"smyk264-xchk-pill smyk264-p-sal\">Salary Sheet: " + salTxt + "</span>" + useSheetBtn +
      "</div>" +
      "<div style=\"margin-top:3px;color:#334155;\">&#9201; Attendance &rarr; " + attThisTxt + (attPrevTxt ? " &bull; " + attPrevTxt : "") +
        (xc.manager ? " &bull; Reporting: <strong>" + esc264_(xc.manager) + "</strong>" : "") +
      "</div>" +
    "</div>";
  }

  window.fixSingleStepBug264 = function(onbId) {
    callRpc264_("fixStep100PlusOnePendingSalariesV264", [getCreds264_(), onbId || ""], function(res) {
      if (typeof showToast === "function") showToast(res.message || "Fixed!", "success");
      if (typeof openPortalOnboardingHqConsoleV84 === "function") openPortalOnboardingHqConsoleV84(true);
      if (ST264.data) window.loadMissingPortalStaffTab264(true);
    });
  };

  function enrichOnboardingHqAndModals264_() {
    var wrap = document.getElementById("genericRichWrap");
    var d = (typeof state === "object" && state) ? state.onbHqDataV84 : null;
    if (wrap && d && state.subTab === "ONBOARDING_HQ") {
      mountMissingStaffSwitcherInOnbHq264_(wrap, d);
      var trs = wrap.querySelectorAll("table.mini-tbl tbody tr");
      var roster = d.roster || [];
      if (trs.length === roster.length) {
        for (var i = 0; i < roster.length; i++) {
          var rec = roster[i];
          var tds = trs[i].querySelectorAll("td");
          if (rec && rec.liveSheetCrossCheckV264 && tds.length >= 4 && !tds[3].querySelector(".smyk264-xchk-box")) {
            var div = document.createElement("div");
            div.innerHTML = buildCrossCheckHtml264_(rec.liveSheetCrossCheckV264, rec.onboardingId, "");
            tds[3].appendChild(div.firstChild);
          }
        }
      }
    }

    /* Enrich Review & Connect Modal (#onbModBodyV84) when open */
    var modBody = document.getElementById("onbModBodyV84");
    var modWrap = document.getElementById("onbHqReviewModalV84");
    if (modBody && modWrap && modWrap.style.display !== "none" && d && state.onbActiveEditIdV84 && !modBody.querySelector("#smyk264ModCrossBox")) {
      var allR = (d.pendingQueue || []).concat(d.approvedRoster || []);
      var hit = null;
      for (var k = 0; k < allR.length; k++) { if (allR[k].onboardingId === state.onbActiveEditIdV84) { hit = allR[k]; break; } }
      if (hit && hit.liveSheetCrossCheckV264) {
        var holder = document.createElement("div");
        holder.id = "smyk264ModCrossBox";
        holder.style.marginBottom = "10px";
        var xc = hit.liveSheetCrossCheckV264;
        var slotCopyBtn = (xc.attThis && xc.attThis.slotsText)
          ? ("<button type=\"button\" class=\"smyk264-act-btn\" style=\"margin-top:6px;\" onclick=\"window.copySheetTimingIntoOnbModal264()\">&#128338; Load Attendance Sheet Timing (" + esc264_(xc.sheetTiming || "") + ")</button>")
          : "";
        holder.innerHTML = buildCrossCheckHtml264_(xc, hit.onboardingId, "mOnbPay") + slotCopyBtn;
        modBody.insertBefore(holder, modBody.firstChild);
        window.copySheetTimingIntoOnbModal264 = function() {
          var ta = document.getElementById("mOnbSlotsTxt");
          var br = (document.getElementById("mOnbHomeBr") || {}).value || hit.homeBranch || "";
          if (ta && xc.sheetTiming) {
            var m = String(xc.sheetTiming).match(/(\d{1,2}(?:[:.]\d{2})?\s*(?:AM|PM)?)\s*(?:to|\-)\s*(\d{1,2}(?:[:.]\d{2})?\s*(?:AM|PM)?)/i);
            if (m) ta.value = br + " | " + m[1].trim() + " - " + m[2].trim();
          }
        };
      }
    }
  }

  /* 3. HR & ADMIN "MISSING ON PORTAL (SALARY & ATTENDANCE)" TAB + SWITCHER */
  function mountMissingStaffSwitcherInOnbHq264_(wrap, d) {
    if (document.getElementById("smyk264OnbTopSwitch")) return;
    var rich = wrap.querySelector(".rich-inner") || wrap;
    var bar = document.createElement("div");
    bar.id = "smyk264OnbTopSwitch";
    bar.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;margin-bottom:12px;background:linear-gradient(135deg,#0f172a,#1e3a8a);border-radius:12px;color:#fff;";
    var missCnt = (d && d.missingPortalSummaryV264) ? d.missingPortalSummaryV264.totalActionableMissing : "\u2022";
    var bugCnt = (d && typeof d.stepBugPendingCountV264 === "number") ? d.stepBugPendingCountV264 : 0;
    bar.innerHTML =
      "<div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center;\">" +
        "<button type=\"button\" id=\"smyk264BtnViewQueue\" class=\"smyk264-act-btn pri\" onclick=\"window.switchOnbHqSubView264('QUEUE')\">&#128203; Onboarding Queue &amp; Enriched Review</button>" +
        "<button type=\"button\" id=\"smyk264BtnViewHrRev\" class=\"smyk264-act-btn\" onclick=\"window.switchOnbHqSubView264('HR_REVIEW')\">&#128736; HR Data Review &amp; Resolve (&#8377;)</button>" +
        "<button type=\"button\" id=\"smyk264BtnViewMainSync\" class=\"smyk264-act-btn\" onclick=\"window.switchOnbHqSubView264('MAIN_SYNC')\">&#128202; Main Data Sync &amp; Hourly &#8377;</button>" +
        "<button type=\"button\" id=\"smyk264BtnViewMissing\" class=\"smyk264-act-btn\" onclick=\"window.switchOnbHqSubView264('MISSING')\">&#128269; Missing on Portal (" + missCnt + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn\" onclick=\"window.openShiftAndGateSettingsModal264()\">&#9881; Standard Shifts &amp; Login Gate</button>" +
      "</div>" +
      (bugCnt > 0
        ? "<button type=\"button\" class=\"smyk264-act-btn\" style=\"background:#fef2f2;color:#991b1b;border-color:#fca5a5;\" onclick=\"window.fixSingleStepBug264('')\">&#9889; Fix All " + bugCnt + " Pending +\u20B91 Salaries (e.g. 25001 \u2192 25000)</button>"
        : "<span style=\"font-size:11.5px;color:#bfdbfe;font-weight:700;\">&#9989; Exact Salary + Quarter-Hour Shifts Active</span>");
    rich.insertBefore(bar, rich.firstChild);

    var mount = document.createElement("div");
    mount.id = "smyk264MissingMountInOnb";
    mount.style.display = "none";
    rich.insertBefore(mount, bar.nextSibling);
  }

  window.loadMainDataSyncAuditTab264 = function(forceSync, targetEl) {
    var box = targetEl || document.getElementById("smyk264MissingMountInOnb");
    if (!box) return;
    box.innerHTML = "<div style=\"padding:18px;background:#fff;border:1px solid #cbd5e1;border-radius:12px;font-size:13px;font-weight:700;color:#1e3a8a;\">Loading Main Data Master Sync, Unbilled Gaps &amp; Per-Hour Salary Audit...</div>";
    var fn = forceSync ? "triggerMainDataMasterSyncNowV264" : "getMainDataSyncAuditV264";
    callServer264_(fn, [getCreds264_()], function(res) {
      if (forceSync) { window.loadMainDataSyncAuditTab264(false, box); return; }
      var rows = (res && Array.isArray(res.rows)) ? res.rows : [];
      ST264.mainSyncRows = rows;
      ST264.mainSyncFilter = ST264.mainSyncFilter || "ALL";
      ST264.mainSyncHubUrl = (res && res.hubUrl) ? res.hubUrl : "";
      window.renderMainDataSyncAuditBox264_(box);
    }, function(err) {
      box.innerHTML = "<div style=\"padding:16px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#991b1b;font-weight:700;\">" + esc264_(err && err.message ? err.message : String(err)) + "</div>";
    });
  };

  window.renderMainDataSyncAuditBox264_ = function(boxOpt) {
    var box = boxOpt || document.getElementById("smyk264MissingMountInOnb");
    if (!box) return;
    var all = ST264.mainSyncRows || [];
    var flt = ST264.mainSyncFilter || "ALL";
    var q = String(ST264.mainSyncQuery || "").trim().toLowerCase();
    var cUpd = 0, cAdd = 0, cGap = 0, cIss = 0;
    all.forEach(function(r) {
      if (r.actionTaken === "UPDATED_EXISTING") cUpd++;
      if (r.actionTaken === "ADDED_NEW_TO_PORTAL_MASTER") cAdd++;
      if (r.unbilledGapHours > 0) cGap++;
      if (r.issues && r.issues !== "CLEAN") cIss++;
    });
    var shown = all.filter(function(r) {
      if (flt === "UPDATED" && r.actionTaken !== "UPDATED_EXISTING") return false;
      if (flt === "ADDED" && r.actionTaken !== "ADDED_NEW_TO_PORTAL_MASTER") return false;
      if (flt === "GAPS" && !(r.unbilledGapHours > 0)) return false;
      if (flt === "ISSUES" && (!r.issues || r.issues === "CLEAN")) return false;
      if (q) {
        var hay = (r.empCode + " " + r.alias + " " + r.fullName + " " + r.mainRole + " " + r.allBranches + " " + r.issues).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var h = "<div style=\"background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;padding:14px;margin-bottom:14px;\">" +
      "<div style=\"display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;\">" +
        "<div><div style=\"font-size:15px;font-weight:900;color:#0f172a;\">Main Data Master Sync, Unbilled Gaps &amp; Per-Hour Salary Audit</div>" +
        "<div style=\"font-size:12px;color:#475569;\">Source of Truth: Samyak Staff Attendance &rarr; Main Data | Off-payroll gaps excluded from billable hours | Hourly Rate = Monthly / (Billable Hrs &times; 30)</div></div>" +
        "<div style=\"display:flex;gap:8px;flex-wrap:wrap;\">" +
          (ST264.mainSyncHubUrl ? "<a href=\"" + esc264_(ST264.mainSyncHubUrl) + "\" target=\"_blank\" class=\"smyk264-act-btn\">Open Main_Data_Sync_2026_12_04 Sheet &nearr;</a>" : "") +
          "<button type=\"button\" class=\"smyk264-act-btn pri\" onclick=\"window.loadMainDataSyncAuditTab264(true)\">&#8635; Re-Sync Main Data Now</button>" +
        "</div>" +
      "</div>" +
      "<div style=\"display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;\">" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (flt==="ALL"?" pri":"") + "\" onclick=\"window.setMainSyncFlt264(\'ALL\')\">All (" + all.length + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (flt==="UPDATED"?" pri":"") + "\" onclick=\"window.setMainSyncFlt264(\'UPDATED\')\">Updated Existing (" + cUpd + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (flt==="ADDED"?" pri":"") + "\" onclick=\"window.setMainSyncFlt264(\'ADDED\')\">Newly Added (" + cAdd + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (flt==="GAPS"?" pri":"") + "\" onclick=\"window.setMainSyncFlt264(\'GAPS\')\">With Unbilled Gaps (" + cGap + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (flt==="ISSUES"?" pri":"") + "\" onclick=\"window.setMainSyncFlt264(\'ISSUES\')\">Flagged Issues (" + cIss + ")</button>" +
        "<input type=\"search\" placeholder=\"Search SMYK code, name, branch, role, issue...\" value=\"" + esc264_(ST264.mainSyncQuery || "") + "\" oninput=\"window.setMainSyncQ264(this.value)\" style=\"flex:1;min-width:210px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;\">" +
      "</div>" +
      "<div style=\"overflow-x:auto;max-height:560px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:8px;\">" +
      "<table style=\"width:100%;border-collapse:collapse;font-size:11.5px;\"><thead style=\"position:sticky;top:0;background:#f8fafc;z-index:2;\"><tr style=\"text-align:left;color:#334155;border-bottom:1.5px solid #cbd5e1;\">" +
        "<th style=\"padding:8px;\">Code / Alias</th><th style=\"padding:8px;\">Name &amp; Role</th><th style=\"padding:8px;\">Branches &amp; Shift Slots</th><th style=\"padding:8px;\">Billable Hrs</th><th style=\"padding:8px;\">Unbilled Gap</th><th style=\"padding:8px;\">Monthly / Per-Hr</th><th style=\"padding:8px;\">Action &amp; Changes</th><th style=\"padding:8px;\">Audit Status</th>" +
      "</tr></thead><tbody>";
    for (var i = 0; i < shown.length; i++) {
      var r = shown[i];
      var hasIss = r.issues && r.issues !== "CLEAN";
      h += "<tr style=\"border-bottom:1px solid #f1f5f9;" + (hasIss ? "background:#fffbeb;" : "") + "\">" +
        "<td style=\"padding:7px 8px;font-weight:800;color:#1e3a8a;\">" + esc264_(r.empCode) + "<div style=\"font-size:10.5px;color:#64748b;font-weight:600;\">" + esc264_(r.alias) + "</div></td>" +
        "<td style=\"padding:7px 8px;font-weight:800;color:#0f172a;\">" + esc264_(r.fullName) + "<div style=\"font-size:10.5px;color:#475569;font-weight:600;\">" + esc264_(r.mainRole) + " &rarr; " + esc264_(r.portalRole) + "</div></td>" +
        "<td style=\"padding:7px 8px;max-width:290px;\"><div style=\"font-weight:700;color:#0f172a;\">" + esc264_(r.slotSummary) + "</div><div style=\"font-size:10.5px;color:#64748b;\">" + r.branchCount + " branch(es): " + esc264_(r.allBranches) + "</div></td>" +
        "<td style=\"padding:7px 8px;font-weight:900;color:#047857;\">" + r.billableHours + "h/day</td>" +
        "<td style=\"padding:7px 8px;\">" + (r.unbilledGapHours > 0 ? "<span style=\"font-weight:800;color:#b45309;\">" + r.unbilledGapHours + "h unpaid</span><div style=\"font-size:10px;color:#78350f;\">" + esc264_(r.gapWindows) + "</div>" : "<span style=\"color:#94a3b8;\">0h</span>") + "</td>" +
        "<td style=\"padding:7px 8px;\"><div style=\"font-weight:800;color:#0f172a;\">&#8377;" + Number(r.monthlySalary || 0).toLocaleString("en-IN") + "</div><div style=\"font-size:10.5px;font-weight:800;color:#1d4ed8;\">&#8377;" + Number(r.hourlyRate30d || 0).toFixed(2) + "/hr</div></td>" +
        "<td style=\"padding:7px 8px;max-width:210px;\"><span style=\"font-weight:800;color:#334155;\">" + esc264_(r.actionTaken) + "</span><div style=\"font-size:10px;color:#64748b;\">" + esc264_(r.changes) + "</div></td>" +
        "<td style=\"padding:7px 8px;max-width:220px;\">" + (hasIss ? "<span style=\"color:#b45309;font-weight:800;\">&#9888; " + esc264_(r.issues) + "</span>" : "<span style=\"color:#15803d;font-weight:800;\">&#10003; Clean</span>") + "</td>" +
      "</tr>";
    }
    h += "</tbody></table></div></div>";
    box.innerHTML = h;
  };
  window.setMainSyncFlt264 = function(f) { ST264.mainSyncFilter = f; window.renderMainDataSyncAuditBox264_(); };
  window.setMainSyncQ264 = function(q) { ST264.mainSyncQuery = q; window.renderMainDataSyncAuditBox264_(); };

  window.loadHrReviewResolveTab264 = function(targetEl) {
    var box = targetEl || document.getElementById("smyk264MissingMountInOnb");
    if (!box) return;
    box.innerHTML = "<div style=\"padding:18px;background:#fff;border:1px solid #cbd5e1;border-radius:12px;font-size:13px;font-weight:700;color:#1e3a8a;\">Loading HR Data Review &amp; Resolve Workspace (&#8377; Rupees)...</div>";
    callServer264_("getHrMasterReviewQueueV264", [getCreds264_()], function(res) {
      ST264.hrRevItems = (res && Array.isArray(res.items)) ? res.items : [];
      ST264.hrRevHubUrl = (res && res.hubUrl) ? res.hubUrl : "";
      ST264.hrRevCat = ST264.hrRevCat || "PENDING";
      ST264.hrRevTarget = box;
      window.renderHrReviewResolveBox264_(box);
    }, function(err) {
      box.innerHTML = "<div style=\"padding:16px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#991b1b;font-weight:700;\">" + esc264_(err && err.message ? err.message : String(err)) + "</div>";
    });
  };

  window.renderHrReviewResolveBox264_ = function(boxOpt) {
    var box = boxOpt || ST264.hrRevTarget || document.getElementById("smyk264MissingMountInOnb");
    if (!box) return;
    var all = ST264.hrRevItems || [];
    var cat = ST264.hrRevCat || "PENDING";
    var q = String(ST264.hrRevQuery || "").trim().toLowerCase();
    var cntPend = 0, cntSal = 0, cntClk = 0, cntOvl = 0, cntId = 0, cntDone = 0;
    all.forEach(function(it) {
      if (it.reviewStatus === "RESOLVED") { cntDone++; return; }
      cntPend++;
      if (it.category === "SALARY_CONFIRMATION" || it.category === "MISSING_IN_MAIN_DATA") cntSal++;
      else if (it.category === "CLOCK_VS_HOURS_DIFF") cntClk++;
      else if (it.category === "CROSS_BRANCH_OVERLAP") cntOvl++;
      else cntId++;
    });
    var shown = all.filter(function(it) {
      if (cat === "PENDING" && it.reviewStatus === "RESOLVED") return false;
      if (cat === "RESOLVED" && it.reviewStatus !== "RESOLVED") return false;
      if (cat === "SAL" && (it.reviewStatus === "RESOLVED" || (it.category !== "SALARY_CONFIRMATION" && it.category !== "MISSING_IN_MAIN_DATA"))) return false;
      if (cat === "CLK" && (it.reviewStatus === "RESOLVED" || it.category !== "CLOCK_VS_HOURS_DIFF")) return false;
      if (cat === "OVL" && (it.reviewStatus === "RESOLVED" || it.category !== "CROSS_BRANCH_OVERLAP")) return false;
      if (cat === "ID" && (it.reviewStatus === "RESOLVED" || it.category !== "ASSIGN_SMYK_EMP_CODE")) return false;
      if (q) {
        var hay = (it.reviewId + " " + it.empCode + " " + it.alias + " " + it.fullName + " " + it.homeBranch + " " + it.confusionDetail).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var h = "<div style=\"background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;padding:14px;margin-bottom:14px;\">" +
      "<div style=\"display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;\">" +
        "<div><div style=\"font-size:15px;font-weight:900;color:#0f172a;\">&#128736; HR Data Review &amp; 1-Click Resolve Workspace (All Amounts in &#8377; Rupees)</div>" +
        "<div style=\"font-size:12px;color:#475569;\">Review &amp; resolve flagged salary variances, clock-vs-hours mismatches, overlaps, and blank SMYK IDs directly from HR View &mdash; syncs live to _HR_Staff_Master &amp; Main_Data_Sync_2026_12_04.</div></div>" +
        "<div style=\"display:flex;gap:8px;flex-wrap:wrap;\">" +
          (ST264.hrRevHubUrl ? "<a href=\"" + esc264_(ST264.hrRevHubUrl) + "\" target=\"_blank\" class=\"smyk264-act-btn\">Open _HR_Master_Review_Queue Sheet &nearr;</a>" : "") +
          "<button type=\"button\" class=\"smyk264-act-btn pri\" onclick=\"window.loadHrReviewResolveTab264()\">&#8635; Refresh Queue</button>" +
        "</div>" +
      "</div>" +
      "<div style=\"display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;\">" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (cat==="PENDING"?" pri":"") + "\" onclick=\"window.setHrRevCat264(\'PENDING\')\">Pending Review (" + cntPend + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (cat==="SAL"?" pri":"") + "\" onclick=\"window.setHrRevCat264(\'SAL\')\">&#8377; Salary &amp; Status (" + cntSal + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (cat==="CLK"?" pri":"") + "\" onclick=\"window.setHrRevCat264(\'CLK\')\">Clock vs Hours (" + cntClk + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (cat==="OVL"?" pri":"") + "\" onclick=\"window.setHrRevCat264(\'OVL\')\">Branch Overlaps (" + cntOvl + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (cat==="ID"?" pri":"") + "\" onclick=\"window.setHrRevCat264(\'ID\')\">Assign SMYK ID (" + cntId + ")</button>" +
        "<button type=\"button\" class=\"smyk264-act-btn" + (cat==="RESOLVED"?" pri":"") + "\" onclick=\"window.setHrRevCat264(\'RESOLVED\')\">&#10003; Resolved (" + cntDone + ")</button>" +
        "<input type=\"search\" placeholder=\"Search name, branch, SMYK code, issue...\" value=\"" + esc264_(ST264.hrRevQuery || "") + "\" oninput=\"window.setHrRevQ264(this.value)\" style=\"flex:1;min-width:200px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;\">" +
      "</div>";
    if (!shown.length) {
      h += "<div style=\"padding:22px;text-align:center;color:#15803d;font-weight:800;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;\">&#10003; Zero pending items in this filter!</div></div>";
      box.innerHTML = h; return;
    }
    for (var i = 0; i < shown.length; i++) {
      var it = shown[i];
      var sfx = esc264_(it.reviewId);
      var hrRate = (it.billableHours > 0 && it.currentSalaryRs > 0) ? (it.currentSalaryRs / (it.billableHours * 30)).toFixed(2) : "0.00";
      h += "<div style=\"border:1.5px solid " + (it.reviewStatus==="RESOLVED"?"#bbf7d0":"#fde68a") + ";background:" + (it.reviewStatus==="RESOLVED"?"#f0fdf4":"#fffbeb") + ";border-radius:10px;padding:12px;margin-bottom:10px;\">" +
        "<div style=\"display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:6px;\">" +
          "<div><span style=\"font-weight:900;font-size:13.5px;color:#0f172a;\">" + esc264_(it.fullName) + "</span> <span style=\"font-size:11.5px;color:#1e3a8a;font-weight:800;\">(" + esc264_(it.alias) + (it.empCode ? " &bull; " + esc264_(it.empCode) : " &bull; No SMYK ID") + ")</span>" +
          "<div style=\"font-size:11.5px;color:#475569;\">" + esc264_(it.role) + " &bull; " + esc264_(it.homeBranch) + " &bull; <strong>&#8377;" + Number(it.currentSalaryRs||0).toLocaleString("en-IN") + "/mo</strong> (&#8377;" + hrRate + "/hr @ " + it.billableHours + "h/day" + (it.unbilledGapHours>0 ? ", " + it.unbilledGapHours + "h unbilled gap" : "") + ")</div></div>" +
          "<span style=\"font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:#fef3c7;color:#92400e;height:fit-content;\">" + esc264_(it.category) + "</span>" +
        "</div>" +
        "<div style=\"font-size:12px;color:#92400e;font-weight:700;margin-bottom:8px;\">&#9888; " + esc264_(it.confusionDetail) + " <span style=\"color:#1e40af;\">&rarr; " + esc264_(it.suggestedAction) + "</span></div>" +
        "<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;align-items:end;background:#fff;padding:10px;border-radius:8px;border:1px solid #e2e8f0;\">" +
          "<div><label style=\"display:block;font-size:10.5px;font-weight:800;color:#475569;\">SMYK Emp Code</label><input id=\"hrrCode_" + sfx + "\" type=\"text\" value=\"" + esc264_(it.empCode) + "\" placeholder=\"e.g. SMYK00735\" style=\"width:100%;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;\"></div>" +
          "<div><label style=\"display:block;font-size:10.5px;font-weight:800;color:#475569;\">Monthly Salary (&#8377;)</label><input id=\"hrrSal_" + sfx + "\" type=\"number\" min=\"0\" step=\"1\" value=\"" + Number(it.currentSalaryRs||0) + "\" style=\"width:100%;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;font-weight:800;\"></div>" +
          "<div><label style=\"display:block;font-size:10.5px;font-weight:800;color:#475569;\">Billable Daily Hrs</label><input id=\"hrrHrs_" + sfx + "\" type=\"number\" min=\"0\" step=\"0.01\" value=\"" + Number(it.billableHours||0) + "\" style=\"width:100%;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;font-weight:800;\"></div>" +
          "<div style=\"grid-column:span 2;\"><label style=\"display:block;font-size:10.5px;font-weight:800;color:#475569;\">Verified Branch Slot Timings</label><input id=\"hrrSlots_" + sfx + "\" type=\"text\" value=\"" + esc264_(it.currentSlots) + "\" style=\"width:100%;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;\"></div>" +
          "<div><label style=\"display:block;font-size:10.5px;font-weight:800;color:#475569;\">Payroll Status</label><select id=\"hrrAct_" + sfx + "\" style=\"width:100%;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;\"><option value=\"YES\"" + (it.activeStatus!=="NO"?" selected":"") + ">YES (Active)</option><option value=\"NO\"" + (it.activeStatus==="NO"?" selected":"") + ">NO (Left / Inactive)</option></select></div>" +
          "<div style=\"grid-column:span 2;\"><label style=\"display:block;font-size:10.5px;font-weight:800;color:#475569;\">HR Resolution Note</label><input id=\"hrrNote_" + sfx + "\" type=\"text\" value=\"" + esc264_(it.resolutionNote) + "\" placeholder=\"e.g. Confirmed with Branch / Salary Sheet\" style=\"width:100%;padding:5px 7px;border:1px solid #cbd5e1;border-radius:6px;font-size:12px;\"></div>" +
          "<div style=\"display:flex;gap:6px;flex-wrap:wrap;\">" +
            (it.suggestedSalaryRs > 0 && it.suggestedSalaryRs !== it.currentSalaryRs ? "<button type=\"button\" class=\"smyk264-act-btn\" onclick=\"document.getElementById(\'hrrSal_" + sfx + "\').value=" + it.suggestedSalaryRs + "\">Use &#8377;" + Number(it.suggestedSalaryRs).toLocaleString("en-IN") + "</button>" : "") +
            "<button type=\"button\" id=\"hrrBtn_" + sfx + "\" class=\"smyk264-act-btn pri\" onclick=\"window.saveHrReviewItem264(\'" + sfx + "\',\'" + esc264_(it.alias) + "\')\">&#10003; Save &amp; Resolve</button>" +
          "</div>" +
        "</div>" +
      "</div>";
    }
    h += "</div>";
    box.innerHTML = h;
  };
  window.setHrRevCat264 = function(c) { ST264.hrRevCat = c; window.renderHrReviewResolveBox264_(); };
  window.setHrRevQ264 = function(q) { ST264.hrRevQuery = q; window.renderHrReviewResolveBox264_(); };
  window.saveHrReviewItem264 = function(rid, alias) {
    var btn = document.getElementById("hrrBtn_" + rid);
    if (btn) { btn.disabled = true; btn.textContent = "Saving..."; }
    var payload = {
      reviewId: rid,
      alias: alias,
      empCode: (document.getElementById("hrrCode_" + rid) || {}).value || "",
      salaryRs: (document.getElementById("hrrSal_" + rid) || {}).value || 0,
      billableHours: (document.getElementById("hrrHrs_" + rid) || {}).value || 0,
      slotsSummary: (document.getElementById("hrrSlots_" + rid) || {}).value || "",
      activeStatus: (document.getElementById("hrrAct_" + rid) || {}).value || "YES",
      resolutionNote: (document.getElementById("hrrNote_" + rid) || {}).value || ""
    };
    callServer264_("resolveHrMasterReviewItemV264", [getCreds264_(), payload], function(res) {
      var items = ST264.hrRevItems || [];
      for (var i = 0; i < items.length; i++) {
        if (items[i].reviewId === rid) {
          items[i].empCode = payload.empCode; items[i].currentSalaryRs = Number(payload.salaryRs)||0;
          items[i].billableHours = Number(payload.billableHours)||0; items[i].currentSlots = payload.slotsSummary;
          items[i].activeStatus = payload.activeStatus; items[i].resolutionNote = payload.resolutionNote;
          items[i].reviewStatus = "RESOLVED";
        }
      }
      window.renderHrReviewResolveBox264_();
    }, function(err) {
      if (btn) { btn.disabled = false; btn.textContent = "Save & Resolve"; }
      alert(err && err.message ? err.message : String(err));
    });
  };

  window.switchOnbHqSubView264 = function(mode) {
    ST264.viewMode = mode;
    var mount = document.getElementById("smyk264MissingMountInOnb");
    var bQ = document.getElementById("smyk264BtnViewQueue");
    var bM = document.getElementById("smyk264BtnViewMissing");
    var bS = document.getElementById("smyk264BtnViewMainSync");
    var bR = document.getElementById("smyk264BtnViewHrRev");
    if (bQ) bQ.className = "smyk264-act-btn" + (mode === "QUEUE" ? " pri" : "");
    if (bM) bM.className = "smyk264-act-btn" + (mode === "MISSING" ? " pri" : "");
    if (bS) bS.className = "smyk264-act-btn" + (mode === "MAIN_SYNC" ? " pri" : "");
    if (bR) bR.className = "smyk264-act-btn" + (mode === "HR_REVIEW" ? " pri" : "");
    var isCustom = (mode === "MISSING" || mode === "MAIN_SYNC" || mode === "HR_REVIEW");
    if (mount) {
      mount.style.display = isCustom ? "block" : "none";
      var sibs = mount.parentNode ? mount.parentNode.children : [];
      for (var i = 0; i < sibs.length; i++) {
        if (sibs[i].id === "smyk264OnbTopSwitch" || sibs[i].id === "smyk264MissingMountInOnb") continue;
        sibs[i].style.display = isCustom ? "none" : "";
      }
      if (mode === "MISSING") window.loadMissingPortalStaffTab264(false, mount);
      if (mode === "MAIN_SYNC") window.loadMainDataSyncAuditTab264(false, mount);
      if (mode === "HR_REVIEW") window.loadHrReviewResolveTab264(mount);
    }
  };

  /* Also mount inside Attendance & Pay (.hrp-tabs) and Time & Salary (#wsTimeSalaryV231) so HR managers can open directly! */
  function ensureHrNavAccessPoints264_() {
    if (!canSeeHrMissingTabClient264_()) return;
    var hrpTabs = document.querySelector("#staffAttPayrollPanel .hrp-tabs");
    if (hrpTabs && !document.getElementById("smyk264HrpReviewTabBtn")) {
      var rBtn = document.createElement("button");
      rBtn.type = "button";
      rBtn.id = "smyk264HrpReviewTabBtn";
      rBtn.className = "hrp-tab";
      rBtn.innerHTML = "&#128736; HR Data Review &amp; Resolve (&#8377;)";
      rBtn.onclick = function() {
        document.querySelectorAll("#staffAttPayrollPanel .hrp-tab").forEach(function(b) { b.classList.remove("active"); });
        rBtn.classList.add("active");
        var wrap = document.querySelector("#staffAttPayrollPanel .hrp-wrap") || document.getElementById("staffAttPayrollPanel");
        var mBox = document.getElementById("smyk264HrpMissingMount");
        if (!mBox && wrap) {
          mBox = document.createElement("div");
          mBox.id = "smyk264HrpMissingMount";
          mBox.style.marginTop = "12px";
          wrap.appendChild(mBox);
        }
        if (mBox) {
          Array.prototype.forEach.call(mBox.parentNode.children, function(ch) {
            if (ch !== mBox && !ch.classList.contains("hrp-tabs") && !ch.classList.contains("hrp-head")) ch.style.display = "none";
          });
          mBox.style.display = "block";
          window.loadHrReviewResolveTab264(mBox);
        }
      };
      hrpTabs.appendChild(rBtn);
    }
    var tsWs = document.getElementById("wsTimeSalaryV231");
    if (tsWs && !document.getElementById("smyk264TsReviewBtn")) {
      var tsBar = tsWs.querySelector(".ts231-tabs") || tsWs.firstElementChild;
      if (tsBar) {
        var trBtn = document.createElement("button");
        trBtn.type = "button";
        trBtn.id = "smyk264TsReviewBtn";
        trBtn.className = "smyk264-act-btn pri";
        trBtn.style.marginLeft = "8px";
        trBtn.innerHTML = "&#128736; HR Review &amp; Resolve Queue (&#8377;)";
        trBtn.onclick = function() {
          var tsMount = document.getElementById("smyk264TsReviewMount");
          if (!tsMount) {
            tsMount = document.createElement("div");
            tsMount.id = "smyk264TsReviewMount";
            tsMount.style.margin = "12px 0";
            tsWs.insertBefore(tsMount, tsBar.nextSibling);
          }
          tsMount.style.display = "block";
          window.loadHrReviewResolveTab264(tsMount);
        };
        tsBar.appendChild(trBtn);
      }
    }
    if (hrpTabs && !document.getElementById("smyk264HrpMissingTabBtn")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "smyk264HrpMissingTabBtn";
      btn.className = "hrp-tab";
      btn.innerHTML = "&#128269; Missing on Portal (Salary &amp; Attendance)";
      btn.onclick = function() {
        document.querySelectorAll("#staffAttPayrollPanel .hrp-tab").forEach(function(b) { b.classList.remove("active"); });
        btn.classList.add("active");
        var wrap = document.querySelector("#staffAttPayrollPanel .hrp-wrap");
        if (!wrap) return;
        var host = document.getElementById("smyk264HrpMissingHost");
        if (!host) {
          host = document.createElement("div");
          host.id = "smyk264HrpMissingHost";
          wrap.appendChild(host);
        }
        Array.from(wrap.children).forEach(function(ch) {
          if (ch.classList.contains("hrp-hero") || ch.classList.contains("hrp-tabs") || ch.id === "smyk264HrpMissingHost") ch.style.display = "";
          else ch.style.display = "none";
        });
        window.loadMissingPortalStaffTab264(false, host);
      };
      hrpTabs.appendChild(btn);
    }
  }

  window.loadMissingPortalStaffTab264 = function(forceRefresh, optHostEl) {
    var host = optHostEl || document.getElementById("smyk264ActiveMissingHost") || document.getElementById("smyk264MissingMountInOnb") || document.getElementById("smyk264HrpMissingHost");
    if (!host) return;
    host.setAttribute("data-smyk264-host", "1");
    if (!forceRefresh && ST264.data) { renderMissingPortalStaffDom264_(host); return; }
    host.innerHTML = "<div class=\"smyk264-miss-wrap\" style=\"text-align:center;padding:28px;font-weight:800;color:#1e40af;\">Cross-checking This Month &amp; Previous Month Salary + Staff Attendance sheets against Samyak Portal...</div>";
    callRpc264_("getMissingPortalStaffHubV264", [getCreds264_(), Boolean(forceRefresh)], function(res) {
      ST264.data = res;
      renderMissingPortalStaffDom264_(host);
    }, function(errMsg) {
      host.innerHTML = "<div class=\"smyk264-miss-wrap\" style=\"color:#b91c1c;font-weight:700;\">" + esc264_(errMsg) + "</div>";
    });
  };

  function renderMissingPortalStaffDom264_(host) {
    var d = ST264.data;
    if (!d || !host) return;
    var sc = d.summaryCounts || {};
    var rows = d.rows || [];
    var q = String(ST264.search || "").trim().toLowerCase();
    var filtered = rows.filter(function(r) {
      if (ST264.poolFilter !== "ALL" && r.payrollPool !== ST264.poolFilter) return false;
      if (ST264.gapFilter === "ALL_MISSING") {
        if (r.gapStatus !== "COMPLETELY_MISSING_FROM_PORTAL" && r.gapStatus !== "LOGIN_ACTIVE_MISSING_ONBOARDING") return false;
      } else if (ST264.gapFilter !== "ALL_ROWS" && r.gapStatus !== ST264.gapFilter) return false;
      if (!q) return true;
      var hay = (r.empCode + " " + r.fullName + " " + r.primaryBranch + " " + r.role + " " + r.email).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var kpis = [
      { id: "ALL_MISSING", lbl: "Total Missing Onboarding", val: sc.totalActionableMissing || 0, sub: "In " + d.thisMonthTag + "/" + d.prevMonthTag + " sheets, missing HR Master" },
      { id: "COMPLETELY_MISSING_FROM_PORTAL", lbl: "No Login & Not Onboarded", val: sc.completelyMissingFromPortal || 0, sub: "Completely absent from Portal" },
      { id: "LOGIN_ACTIVE_MISSING_ONBOARDING", lbl: "Has Login, Missing Onboarding", val: sc.loginActiveMissingOnboarding || 0, sub: "In Portal_Access, missing HR Master" },
      { id: "ONBOARDED_DB_ONLY", lbl: "Onboarded DB-Only (No Login)", val: sc.onboardedDbOnly || 0, sub: "In HR Master, no Portal_Access" },
      { id: "PENDING_IN_QUEUE", lbl: "In Pending Approval Queue", val: sc.pendingApprovalQueue || 0, sub: "Awaiting Sub-Admin approval" }
    ];

    var rowsHtml = !filtered.length
      ? "<tr><td colspan=\"6\" style=\"text-align:center;padding:24px;color:#64748b;font-weight:700;\">Zero staff records match this filter.</td></tr>"
      : filtered.slice(0, 250).map(function(r, idx) {
          var badgeHtml = r.gapStatus === "COMPLETELY_MISSING_FROM_PORTAL"
            ? "<span class=\"smyk264-xchk-pill\" style=\"background:#fee2e2;color:#991b1b;\">Missing Login &amp; Onboarding</span>"
            : (r.gapStatus === "LOGIN_ACTIVE_MISSING_ONBOARDING"
              ? "<span class=\"smyk264-xchk-pill\" style=\"background:#fef3c7;color:#92400e;\">Login Active (" + esc264_(r.portalRole) + ") &bull; Needs Onboarding</span>"
              : (r.gapStatus === "PENDING_IN_QUEUE"
                ? "<span class=\"smyk264-xchk-pill smyk264-p-att\">In Approval Queue</span>"
                : "<span class=\"smyk264-xchk-pill smyk264-p-sal\">DB Onboarded (No Login)</span>"));
          var emId = "smyk264Em_" + idx;
          var skEsc = esc264_(r.staffKey).replace(/'/g, "\\'");
          return "<tr>" +
            "<td><strong>" + esc264_(r.fullName) + "</strong> " + (r.empCode ? "<span class=\"smyk264-xchk-pill smyk264-p-att\">" + esc264_(r.empCode) + "</span>" : "") +
              "<div style=\"font-size:11px;color:#475569;margin-top:2px;\">" + esc264_(r.role + " \u2022 " + r.primaryBranch) + "</div>" +
              "<div style=\"margin-top:4px;\">" + badgeHtml + (r.inviteStatus ? " <span class=\"smyk264-xchk-pill smyk264-p-sal\">Invite: " + esc264_(r.inviteStatus) + "</span>" : "") + "</div>" +
            "</td>" +
            "<td style=\"min-width:190px;\">" +
              "<input type=\"email\" id=\"" + emId + "\" value=\"" + esc264_(r.email) + "\" placeholder=\"Enter staff @gmail.com...\" style=\"width:100%;padding:5px 8px;font-size:11.5px;border:1px solid #cbd5e1;border-radius:6px;\">" +
              "<div style=\"font-size:10.8px;color:#64748b;margin-top:3px;\">Mobile: " + esc264_(r.mobileMasked || "Not on file") + "</div>" +
            "</td>" +
            "<td><div><strong>" + esc264_(d.thisMonthTag) + ":</strong> " + esc264_(r.thisMonthAttSummary) + "</div>" +
              "<div style=\"color:#475569;margin-top:2px;\"><strong>" + esc264_(d.prevMonthTag) + ":</strong> " + esc264_(r.prevMonthAttSummary) + "</div>" +
            "</td>" +
            "<td><div style=\"font-weight:800;color:#0f172a;\">" + fmtInr264_(r.baseSalary) + "</div>" +
              "<div style=\"font-size:11px;color:#475569;\">" + esc264_(r.salarySummary) + "</div>" +
              "<div style=\"font-size:11px;color:#0f766e;font-weight:700;\">" + esc264_(r.timing || "") + (r.hrs ? " (" + r.hrs + "h)" : "") + "</div>" +
            "</td>" +
            "<td style=\"white-space:nowrap;\">" +
              "<div style=\"display:flex;flex-direction:column;gap:5px;\">" +
                "<button type=\"button\" class=\"smyk264-act-btn pri\" onclick=\"window.runMissingStaffAct264('" + skEsc + "','" + emId + "','SEND_INVITE',this)\">&#128231; Pre-Authorize &amp; Invite</button>" +
                (d.canDirectApproveAndConnect
                  ? "<button type=\"button\" class=\"smyk264-act-btn ok\" onclick=\"window.runMissingStaffAct264('" + skEsc + "','" + emId + "','DIRECT_APPROVE_SYNC',this)\">&#9889; 1-Click Sync &amp; Connect</button>"
                  : "<button type=\"button\" class=\"smyk264-act-btn ok\" onclick=\"window.runMissingStaffAct264('" + skEsc + "','" + emId + "','QUEUE_FROM_SHEET',this)\">&#10133; Queue for Approval</button>") +
                "<button type=\"button\" class=\"smyk264-act-btn\" style=\"color:#64748b;font-size:10.5px;\" onclick=\"window.runMissingStaffAct264('" + skEsc + "','" + emId + "','MARK_EXEMPT',this)\">Mark Left / Exempt</button>" +
              "</div>" +
            "</td>" +
          "</tr>";
        }).join("");

    host.innerHTML =
      "<div class=\"smyk264-miss-wrap\">" +
        "<div style=\"display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;\">" +
          "<div><h3 style=\"margin:0;font-size:16px;color:#0f172a;\">&#128269; Staff in Salary &amp; Attendance (" + esc264_(d.thisMonthTag) + " &amp; " + esc264_(d.prevMonthTag) + ") Missing on Portal</h3>" +
          "<div style=\"font-size:12px;color:#475569;margin-top:2px;\">Live cross-check across <strong>Samyak Staff Attendance</strong> (" + esc264_((d.attTabsFound || []).join(", ")) + ") &amp; <strong>Salary - 2026</strong> (" + esc264_((d.salTabsFound || []).join(", ")) + ") vs Portal_Access &amp; _HR_Staff_Master.</div></div>" +
          "<div style=\"display:flex;gap:7px;flex-wrap:wrap;\">" +
            "<button type=\"button\" class=\"smyk264-act-btn\" onclick=\"window.openShiftAndGateSettingsModal264()\">&#9881; Shift Presets &amp; Auth Gate</button>" +
            "<button type=\"button\" class=\"smyk264-act-btn pri\" onclick=\"window.loadMissingPortalStaffTab264(true)\">&#8635; Refresh &amp; Sync Hub Tab</button>" +
          "</div>" +
        "</div>" +
        "<div class=\"smyk264-miss-kpis\">" +
          kpis.map(function(k) {
            return "<div class=\"smyk264-miss-kpi" + (ST264.gapFilter === k.id ? " active" : "") + "\" onclick=\"window.setMissingFilter264('" + k.id + "')\">" +
              "<div class=\"k-lbl\">" + esc264_(k.lbl) + "</div><div class=\"k-val\">" + k.val + "</div><div style=\"font-size:11px;color:#64748b;\">" + esc264_(k.sub) + "</div></div>";
          }).join("") +
        "</div>" +
        "<div style=\"display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;\">" +
          "<input type=\"search\" value=\"" + esc264_(ST264.search) + "\" oninput=\"window.onMissingSearch264(this.value)\" placeholder=\"Search by SMYK Code, Staff Name, Branch, Role, or Email...\" style=\"flex:1;min-width:260px;max-width:440px;padding:8px 11px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:12.5px;\">" +
          "<div style=\"display:flex;gap:6px;align-items:center;\">" +
            "<label style=\"font-size:11.5px;font-weight:700;color:#475569;\">Payroll Pool:</label>" +
            "<select onchange=\"window.setMissingPool264(this.value)\" style=\"padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;font-weight:700;\">" +
              "<option value=\"Samyak Main\"" + (ST264.poolFilter === "Samyak Main" ? " selected" : "") + ">Samyak Main Branches</option>" +
              "<option value=\"NCR Partner\"" + (ST264.poolFilter === "NCR Partner" ? " selected" : "") + ">NCR Partnership (4 Branches)</option>" +
              "<option value=\"ALL\"" + (ST264.poolFilter === "ALL" ? " selected" : "") + ">All Pools</option>" +
            "</select>" +
            "<span style=\"font-size:12px;font-weight:800;color:#0f172a;margin-left:4px;\">Showing " + filtered.length + " staff</span>" +
          "</div>" +
        "</div>" +
        "<div style=\"overflow-x:auto;\"><table class=\"smyk264-tbl\"><thead><tr><th>Staff &amp; Portal Status</th><th>Personal @gmail.com &amp; Mobile</th><th>Attendance (" + esc264_(d.thisMonthTag) + " &amp; " + esc264_(d.prevMonthTag) + ")</th><th>Salary &amp; Shift Timing</th><th>HR / Admin Action</th></tr></thead><tbody>" + rowsHtml + "</tbody></table></div>" +
      "</div>";
  }

  window.setMissingFilter264 = function(fid) {
    ST264.gapFilter = fid;
    var h = document.querySelector("[data-smyk264-host=\"1\"]");
    if (h) renderMissingPortalStaffDom264_(h);
  };
  window.setMissingPool264 = function(pool) {
    ST264.poolFilter = pool;
    var h = document.querySelector("[data-smyk264-host=\"1\"]");
    if (h) renderMissingPortalStaffDom264_(h);
  };
  window.onMissingSearch264 = function(val) {
    ST264.search = val;
    var h = document.querySelector("[data-smyk264-host=\"1\"]");
    if (h) renderMissingPortalStaffDom264_(h);
  };

  window.runMissingStaffAct264 = function(staffKey, emInputId, action, btnEl) {
    var d = ST264.data;
    if (!d) return;
    var rec = null;
    for (var i = 0; i < (d.rows || []).length; i++) { if (d.rows[i].staffKey === staffKey) { rec = d.rows[i]; break; } }
    if (!rec) return;
    var emVal = String((document.getElementById(emInputId) || {}).value || rec.email || "").trim().toLowerCase();
    if ((action === "QUEUE_FROM_SHEET" || action === "DIRECT_APPROVE_SYNC") && (!emVal || !/@gmail\.com$/.test(emVal))) {
      if (typeof showToast === "function") showToast("Enter the staff member's personal @gmail.com in the email box first (or click Pre-Authorize & Invite to generate a link).", "error");
      var inp = document.getElementById(emInputId); if (inp) inp.focus();
      return;
    }
    var orig = btnEl.innerHTML;
    btnEl.disabled = true; btnEl.textContent = "Working...";
    callRpc264_("takeMissingStaffPortalActionV264", [getCreds264_(), {
      action: action,
      staffKey: staffKey,
      empCode: rec.empCode,
      fullName: rec.fullName,
      email: emVal,
      branch: rec.primaryBranch,
      role: rec.role,
      baseSalary: rec.baseSalary,
      timing: rec.timing,
      grantPortalLogin: true,
      sendWelcomeEmail: true
    }], function(res) {
      btnEl.disabled = false; btnEl.innerHTML = orig;
      if (res && res.inviteUrl && navigator.clipboard && navigator.clipboard.writeText) {
        try { navigator.clipboard.writeText(res.inviteUrl); } catch (_eCp) {}
      }
      if (typeof showToast === "function") showToast((res && res.message) || "Completed!", "success");
      window.loadMissingPortalStaffTab264(true);
    }, function(errMsg) {
      btnEl.disabled = false; btnEl.innerHTML = orig;
      if (typeof showToast === "function") showToast(errMsg, "error");
    });
  };

  /* 4. CONFIGURABLE STANDARD SHIFT PRESETS & FORM LOGIN GATE MODAL */
  window.openShiftAndGateSettingsModal264 = function() {
    var old = document.getElementById("smyk264CfgModal");
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var bg = document.createElement("div");
    bg.id = "smyk264CfgModal";
    bg.style.cssText = "position:fixed;inset:0;z-index:120000;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:16px;";
    bg.onclick = function(e) { if (e.target === bg) bg.parentNode.removeChild(bg); };
    bg.innerHTML = "<div style=\"background:#fff;border-radius:15px;max-width:760px;width:100%;max-height:86vh;overflow-y:auto;padding:20px 22px;box-shadow:0 24px 50px rgba(15,23,42,0.28);\"><div style=\"font-weight:800;color:#1e40af;\">Loading Standard Shift Presets &amp; Form Security Settings...</div></div>";
    document.body.appendChild(bg);

    var renderModal = function(d) {
      var presets = (d && d.shiftPresets) || [];
      var gm = (d && d.gateMode) || "ROSTER_MOBILE_OR_INVITE";
      window.__smyk264EditPresets = presets.map(function(p) { return Object.assign({}, p); });
      var paintRows = function() {
        var mnt = document.getElementById("smyk264PresetRows");
        if (!mnt) return;
        mnt.innerHTML = window.__smyk264EditPresets.map(function(p, i) {
          return "<div style=\"display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;gap:8px;margin-bottom:7px;align-items:center;\">" +
            "<input type=\"text\" value=\"" + esc264_(p.label) + "\" placeholder=\"Shift Label\" oninput=\"window.__smyk264EditPresets[" + i + "].label=this.value\" style=\"padding:7px 9px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;\">" +
            "<input type=\"time\" step=\"60\" value=\"" + esc264_(p.start) + "\" oninput=\"window.__smyk264EditPresets[" + i + "].start=this.value\" style=\"padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;\">" +
            "<input type=\"time\" step=\"60\" value=\"" + esc264_(p.end) + "\" oninput=\"window.__smyk264EditPresets[" + i + "].end=this.value\" style=\"padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;\">" +
            "<select onchange=\"window.__smyk264EditPresets[" + i + "].scope=this.value\" style=\"padding:6px 8px;border:1px solid #cbd5e1;border-radius:7px;font-size:12px;\"><option value=\"ALL\"" + (p.scope !== "FACULTY" ? " selected" : "") + ">All Staff</option><option value=\"FACULTY\"" + (p.scope === "FACULTY" ? " selected" : "") + ">Faculty</option></select>" +
            "<button type=\"button\" class=\"smyk264-act-btn\" style=\"color:#b91c1c;\" onclick=\"window.__smyk264EditPresets.splice(" + i + ",1);window.__smyk264RepaintPresets()\">&times;</button>" +
          "</div>";
        }).join("");
      };
      window.__smyk264RepaintPresets = paintRows;
      bg.innerHTML =
        "<div style=\"background:#fff;border-radius:15px;max-width:780px;width:100%;max-height:86vh;overflow-y:auto;padding:20px 22px;box-shadow:0 24px 50px rgba(15,23,42,0.28);\">" +
          "<div style=\"display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;\">" +
            "<div><strong style=\"font-size:16px;color:#0f172a;\">&#9881; Standard Shift Presets &amp; Authorized Form Login Control</strong>" +
            "<div style=\"font-size:12px;color:#475569;\">Configure standard shift buttons on ?form=onboarding and control who can log in &amp; submit forms.</div></div>" +
            "<button type=\"button\" class=\"smyk264-act-btn\" onclick=\"document.getElementById('smyk264CfgModal').remove()\">&#10005; Close</button>" +
          "</div>" +
          "<div style=\"background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:12px 14px;margin-bottom:14px;\">" +
            "<label style=\"display:block;font-size:12px;font-weight:800;color:#0f172a;margin-bottom:5px;\">&#128274; Who Can Log In &amp; Update Standalone Onboarding Forms (?form=onboarding)</label>" +
            "<select id=\"smyk264GateModeSel\" style=\"width:100%;padding:8px 10px;border-radius:8px;border:1.5px solid #93c5fd;font-weight:700;font-size:12.5px;\">" +
              "<option value=\"ROSTER_MOBILE_OR_INVITE\"" + (gm === "ROSTER_MOBILE_OR_INVITE" ? " selected" : "") + ">Recommended: Registered Samyak Email, HR Invite Link, OR HR Mobile / SMYK Emp Code Match (Blocks Random Outsiders)</option>" +
              "<option value=\"STRICT_ALLOWLIST_ONLY\"" + (gm === "STRICT_ALLOWLIST_ONLY" ? " selected" : "") + ">Strict Allowlist Only: Must Have Pre-Registered Email in Portal/HR OR Signed HR Invite Link</option>" +
              "<option value=\"OPEN_VERIFIED_GMAIL\"" + (gm === "OPEN_VERIFIED_GMAIL" ? " selected" : "") + ">Open Verified @gmail.com (Any 6-digit OTP / Google SSO Verified @gmail.com)</option>" +
            "</select>" +
          "</div>" +
          "<div style=\"display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;\">" +
            "<strong style=\"font-size:13px;color:#0f172a;\">Standard Shift Presets (Supports :15 / :30 / :45 / Any Minute)</strong>" +
            "<button type=\"button\" class=\"smyk264-act-btn\" onclick=\"window.__smyk264EditPresets.push({label:'Custom Shift (10:15 AM - 7:15 PM)',start:'10:15',end:'19:15',scope:'ALL'});window.__smyk264RepaintPresets()\">+ Add Shift Option</button>" +
          "</div>" +
          "<div id=\"smyk264PresetRows\"></div>" +
          "<div style=\"display:flex;justify-content:flex-end;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #e2e8f0;\">" +
            "<button type=\"button\" class=\"smyk264-act-btn pri\" style=\"padding:9px 18px;\" onclick=\"window.saveShiftAndGateSettings264(this)\">&#9989; Save Shifts &amp; Security Mode</button>" +
          "</div>" +
        "</div>";
      paintRows();
    };
    if (ST264.data) renderModal(ST264.data);
    else callRpc264_("getMissingPortalStaffHubV264", [getCreds264_(), false], function(r) { ST264.data = r; renderModal(r); });
  };

  window.saveShiftAndGateSettings264 = function(btnEl) {
    var gm = (document.getElementById("smyk264GateModeSel") || {}).value || "ROSTER_MOBILE_OR_INVITE";
    btnEl.disabled = true; btnEl.textContent = "Saving...";
    callRpc264_("saveOnboardingShiftPresetsAndGateV264", [getCreds264_(), {
      gateMode: gm,
      presets: window.__smyk264EditPresets || []
    }], function(res) {
      btnEl.disabled = false; btnEl.textContent = "Saved!";
      if (ST264.data) { ST264.data.gateMode = res.gateMode; ST264.data.shiftPresets = res.shiftPresets; }
      if (typeof showToast === "function") showToast(res.message || "Saved!", "success");
      var m = document.getElementById("smyk264CfgModal"); if (m) m.remove();
    }, function(err) {
      btnEl.disabled = false; btnEl.textContent = "Save Shifts & Security Mode";
      if (typeof showToast === "function") showToast(err, "error");
    });
  };

  function tickPortalV264_() {
    sweepPortalInputsAndQuarterHours264_();
    enrichOnboardingHqAndModals264_();
    ensureHrNavAccessPoints264_();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tickPortalV264_);
  else tickPortalV264_();
  setInterval(function() { if (!document.hidden) tickPortalV264_(); }, 1400);
})();

;

(function() {
  if (window.__SMYK_HR_WRITE_LOCK_V278__) return;
  window.__SMYK_HR_WRITE_LOCK_V278__ = true;
  var ST278 = { loading: false, summary: null, lock: null, ts: 0, collapsed: false };
  var WATCH_EMAILS_278 = {
    "rklodi95@gmail.com": 1,
    "smilewithmahak@gmail.com": 1,
    "slsharma365@gmail.com": 1,
    "mmittal2000@gmail.com": 1,
    "vault.admin@samyakinfotech.com": 1,
    "vault.admin@samyakportal.com": 1
  };
  function esc278_(v) {
    return String(v === null || v === undefined ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function getCreds278_() {
    if (typeof window.smykResolveClientCredsV240 === "function") {
      var c = window.smykResolveClientCredsV240();
      if (c) return c;
    }
    if (typeof state === "object" && state && state.creds) return state.creds;
    return null;
  }
  function getViewerEmail278_() {
    if (typeof state === "object" && state && state.user && state.user.email) {
      return String(state.user.email || "").trim().toLowerCase();
    }
    return "";
  }
  function isCmdSuperuserClient278_() {
    var em = getViewerEmail278_();
    if (em === "mmittal2000@gmail.com" || em === "manish.mittal@samyakinfotech.com" || em === "cmd@samyakinfotech.com" || em === "vault.admin@samyakinfotech.com" || em === "vault.admin@samyakportal.com") return true;
    if (typeof state === "object" && state && !state.isImpersonating) {
      if (state.isFounder) return true;
      var rl = String((state.user && (state.user.roleDisplay || state.user.role)) || "").toUpperCase();
      if (/\b(SUPERADMIN|SUPER-ADMIN|SUPER ADMIN|CMD|FOUNDER|OWNER)\b/.test(rl)) return true;
    }
    return false;
  }
  function ensureRakeshClientAdminNav278_() {
    try {
      if (typeof WORKSPACES === "object" && WORKSPACES && WORKSPACES.hq && Array.isArray(WORKSPACES.hq.tabs)) {
        for (var i = 0; i < WORKSPACES.hq.tabs.length; i++) {
          if (WORKSPACES.hq.tabs[i].id === "ONBOARDING_HQ" && WORKSPACES.hq.tabs[i].label.indexOf("HR & Staff") === -1) {
            WORKSPACES.hq.tabs[i].label = "\uD83E\uDEAA HR & Staff Onboarding";
          }
        }
      }
      var subOnb = document.getElementById("sub_ONBOARDING_HQ");
      if (subOnb && subOnb.textContent.indexOf("HR & Staff") === -1) {
        subOnb.innerHTML = "\uD83E\uDEAA HR &amp; Staff Onboarding";
      }
      var em = getViewerEmail278_();
      if (em === "rklodi95@gmail.com" && typeof state === "object" && state && state.user) {
        var rUp = String(state.user.role || "").toUpperCase();
        if (!rUp || rUp === "MANAGER" || rUp === "HQ") state.user.role = "Sub-Admin";
        state.user.canViewAllBranches = true;
        state.isTrueAdmin = true;
        if (state.zonePerms) state.zonePerms.isHqAdmin = true;
        var hqBtn = document.getElementById("wsHq");
        if (hqBtn && hqBtn.style.display === "none") hqBtn.style.display = "inline-block";
      }
    } catch (_eNav) {}
  }
  function isSharedHrViewer278_() {
    var em = getViewerEmail278_();
    return Boolean(em && WATCH_EMAILS_278[em]);
  }
  function canEditStaffHrClient278_() {
    var em = getViewerEmail278_();
    if (!em) return true;
    if (isCmdSuperuserClient278_()) return true;
    if (em === "rklodi95@gmail.com") return true;
    if (em === "smilewithmahak@gmail.com") {
      return Boolean(ST278.lock && ST278.lock.isRakeshAbsentToday);
    }
    return false;
  }
  function callRpc278_(fnName, args, onOk, onErr) {
    if (window.google && google.script && google.script.run) {
      var runner = google.script.run.withSuccessHandler(function(r) { if (onOk) onOk(r); })
        .withFailureHandler(function(e) {
          var msg = (e && e.message) ? e.message : String(e || "Action restricted");
          if (onErr) onErr(msg); else if (typeof showToast === "function") showToast(msg, "error");
        });
      runner[fnName].apply(runner, args || []);
    }
  }
  window.loadHrTodoAndWriteLock278 = function(forceReload) {
    var em = getViewerEmail278_();
    if (!em || ST278.loading) return;
    if (!forceReload && ST278.lock && (Date.now() - ST278.ts < 40000)) { repaintAllMounts278_(); return; }
    ST278.loading = true;
    if (isSharedHrViewer278_()) {
      callRpc278_("getRakeshStepByStepTodoSummaryV278", [getCreds278_()], function(res) {
        ST278.loading = false;
        if (res && res.ok) { ST278.summary = res; ST278.lock = res.writeLock || ST278.lock; ST278.ts = Date.now(); repaintAllMounts278_(); }
      }, function() { ST278.loading = false; });
    } else {
      callRpc278_("getHrWriteLockStatusV278", [getCreds278_()], function(lk) {
        ST278.loading = false;
        if (lk && lk.ok) { ST278.lock = lk; ST278.ts = Date.now(); repaintAllMounts278_(); }
      }, function() { ST278.loading = false; });
    }
  };
  window.toggleRakeshAbsenceHandover278 = function(makeAbsent, btnEl) {
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "Updating..."; }
    callRpc278_("setRakeshAbsenceHandoverTodayV278", [getCreds278_(), { absentToday: Boolean(makeAbsent) }], function(lk) {
      ST278.lock = lk; ST278.ts = Date.now();
      if (typeof showToast === "function") showToast(lk.isRakeshAbsentToday ? "Meghna Agarwal backup HR edit enabled for today." : "Restored exclusive HR edit to Rakesh Kumar Bairwa.", "success");
      window.loadHrTodoAndWriteLock278(true);
    }, function(msg) { if (btnEl) btnEl.disabled = false; if (typeof showToast === "function") showToast(msg, "error"); });
  };
  function buildLockBannerHtml278_() {
    var lk = ST278.lock;
    var canEdit = canEditStaffHrClient278_();
    var tone = canEdit ? "mint" : (getViewerEmail278_() === "smilewithmahak@gmail.com" ? "amber" : "sky");
    var txt = (lk && lk.bannerText) ? lk.bannerText : (isCmdSuperuserClient278_()
      ? "CMD Unconditional Superuser Access Active: Full unrestricted control over all roles, permissions, staff, HR, attendance, and salary settings."
      : (canEdit ? "Active HR & Staff Editor: Rakesh Kumar Bairwa" : "Read-Only View: Only CMD or Rakesh Kumar Bairwa (or Meghna Agarwal when Rakesh is absent) can modify staff, HR, attendance, or salary data."));
    var btnHtml = "";
    if (lk && lk.canToggleHandover) {
      btnHtml = lk.isRakeshAbsentToday
        ? "<button type=\"button\" class=\"smyk278-btn mint\" onclick=\"window.toggleRakeshAbsenceHandover278(false,this)\">Resume Rakesh-Only Edit Mode</button>"
        : "<button type=\"button\" class=\"smyk278-btn\" onclick=\"window.toggleRakeshAbsenceHandover278(true,this)\">On Leave Today? Enable Meghna Backup</button>";
    }
    return "<div class=\"smyk278-lock-bar " + tone + "\"><span>" + (canEdit ? "&#9989; " : "&#128274; ") + esc278_(txt) + "</span><div>" + btnHtml + "</div></div>";
  }
  function buildSixStepGuideHtml278_() {
    if (!isSharedHrViewer278_()) return "";
    var s = ST278.summary;
    if (!s || !Array.isArray(s.steps)) {
      return "<div class=\"smyk278-card\"><div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\"><strong style=\"font-size:13px;color:#0369a1;\">HR, Onboarding, Shift &amp; Attendance Control Desk</strong><div style=\"display:flex;gap:6px;flex-wrap:wrap;\"><button type=\"button\" class=\"smyk278-btn mint\" onclick=\"window.openHrDirect278('QUEUE')\">1. Onboarded Staff &amp; Approve Queue</button><button type=\"button\" class=\"smyk278-btn pri\" onclick=\"window.openHrDirect278('HR_REVIEW')\">2. Edit Shift, SMYK ID &amp; &#8377; Salary</button><button type=\"button\" class=\"smyk278-btn pri\" onclick=\"window.openHrDirect278('ATT_PAY')\">3. Staff Attendance &amp; Payroll</button><button type=\"button\" class=\"smyk278-btn\" onclick=\"window.loadHrTodoAndWriteLock278(true)\">Refresh</button></div></div></div>";
    }
    var canEdit = canEditStaffHrClient278_();
    var doneCnt = 0;
    for (var i = 0; i < s.steps.length; i++) { if (s.steps[i].remaining === 0 || s.steps[i].taskStatus === "Done") doneCnt++; }
    var gridHtml = ST278.collapsed ? "" : ("<div class=\"smyk278-grid\">" + s.steps.map(function(st) {
      var isDone = (st.remaining === 0 || st.taskStatus === "Done");
      var pillBg = isDone ? "#dcfce7" : (st.priority === "Urgent" ? "#fee2e2" : "#e0f2fe");
      var pillFg = isDone ? "#065f46" : (st.priority === "Urgent" ? "#991b1b" : "#0369a1");
      return "<div class=\"smyk278-step" + (isDone ? " done" : "") + "\">" +
        "<div>" +
          "<div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;\">" +
            "<span style=\"font-size:10.5px;font-weight:900;color:#0369a1;\">STEP " + st.stepNum + " &bull; " + esc278_(st.taskId) + "</span>" +
            "<span style=\"font-size:10px;font-weight:800;padding:2px 7px;border-radius:999px;background:" + pillBg + ";color:" + pillFg + ";\">" + (isDone ? "Completed" : (st.remaining + " pending")) + "</span>" +
          "</div>" +
          "<div style=\"font-size:12.4px;font-weight:800;color:#0f172a;line-height:1.35;\">" + esc278_(st.title) + "</div>" +
          "<div style=\"font-size:11.1px;color:#475569;margin-top:3px;line-height:1.38;\">" + esc278_(st.hint) + "</div>" +
        "</div>" +
        "<div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-top:3px;\">" +
          "<button type=\"button\" class=\"smyk278-btn pri\" onclick=\"window.openHrStepTarget278(" + st.stepNum + ")\">" + (canEdit ? ("Open &amp; Resolve Step " + st.stepNum + " &rarr;") : ("View Step " + st.stepNum + " &rarr;")) + "</button>" +
          (!isDone && canEdit ? "<button type=\"button\" class=\"smyk278-btn\" onclick=\"window.markHrStepWorking278('" + esc278_(st.taskId) + "',this)\">Mark Working</button>" : "") +
        "</div>" +
      "</div>";
    }).join("") + "</div>");
    return "<div class=\"smyk278-card\">" +
      buildLockBannerHtml278_() +
      "<div style=\"display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;\">" +
        "<div>" +
          "<div style=\"font-size:13.8px;font-weight:900;color:#0f172a;\">HR, Onboarding, Shift &amp; Rupee (&#8377;) Control Desk (" + doneCnt + "/6 Steps Complete)</div>" +
          "<div style=\"font-size:11.5px;color:#334155;margin-top:2px;\">Reference Synced: <strong>" + s.mainDataTotal + "/" + s.mainDataTotal + " staff (100%)</strong> &bull; Verified Clean: <strong>" + s.cleanCount + "</strong> &bull; Operational Editor: <strong>Rakesh Kumar Bairwa</strong> (Backup if absent: <strong>Meghna Agarwal</strong>) &bull; Shared View: <strong>Shankar Sharma &amp; Meghna Agarwal</strong></div>" +
        "</div>" +
        "<div style=\"display:flex;gap:6px;flex-wrap:wrap;\">" +
          "<button type=\"button\" class=\"smyk278-btn mint\" onclick=\"window.openHrDirect278('QUEUE')\">1. Onboarded Staff &amp; Approve Queue</button>" +
          "<button type=\"button\" class=\"smyk278-btn pri\" onclick=\"window.openHrDirect278('HR_REVIEW')\">2. Edit Shift, SMYK ID &amp; &#8377; Salary</button>" +
          "<button type=\"button\" class=\"smyk278-btn pri\" onclick=\"window.openHrDirect278('ATT_PAY')\">3. Staff Attendance &amp; Payroll</button>" +
          "<button type=\"button\" class=\"smyk278-btn\" onclick=\"window.openHrDirect278('TIME_SAL')\">4. Shift/Salary Requests</button>" +
          "<button type=\"button\" class=\"smyk278-btn\" onclick=\"window.filterTasksToRakeshHr278()\">HR Tasks</button>" +
          "<button type=\"button\" class=\"smyk278-btn\" onclick=\"window.toggleCollapseSteps278()\">" + (ST278.collapsed ? "Expand 6 Steps" : "Minimize") + "</button>" +
        "</div>" +
      "</div>" + gridHtml + "</div>";
  }
  window.toggleCollapseSteps278 = function() { ST278.collapsed = !ST278.collapsed; repaintAllMounts278_(); };
  window.markHrStepWorking278 = function(taskId, btnEl) {
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "Saving..."; }
    callRpc278_("updateRakeshStepTaskStatusV278", [getCreds278_(), { taskId: taskId, status: "Working" }], function(res) {
      if (typeof showToast === "function") showToast((res && res.message) || "Updated!", "success");
      window.loadHrTodoAndWriteLock278(true);
    }, function(msg) {
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = "Mark Working"; }
      if (typeof showToast === "function") showToast(msg, "error");
    });
  };
  window.filterTasksToRakeshHr278 = function() {
    try {
      var tp = document.getElementById("samyakTasksHubPanelV125");
      if (typeof switchWorkspace === "function" && (!tp || tp.style.display === "none")) switchWorkspace("tasks");
      setTimeout(function() {
        if (typeof window.setThubSubViewV125 === "function") window.setThubSubViewV125("tasks");
        if (typeof window.setThubModeV125 === "function") window.setThubModeV125("all");
        if (typeof window.handleThubSearchV125 === "function") window.handleThubSearchV125("Rakesh Kumar Bairwa");
        var inp = document.querySelector("#samyakTasksHubPanelV125 input[type=\"search\"], #samyakTasksHubPanelV125 input[placeholder*=\"Search\"]");
        if (inp) inp.value = "Rakesh Kumar Bairwa";
      }, 180);
    } catch (_eF) {}
  };
  window.openHrDirect278 = function(target) {
    ensureRakeshClientAdminNav278_();
    if (target === "ATT_PAY") {
      if (typeof window.switchWorkspace === "function") window.switchWorkspace("hq");
      setTimeout(function() { if (typeof window.switchSubTab === "function") window.switchSubTab("HR_PAYROLL"); }, 120);
      return;
    }
    if (target === "TIME_SAL") {
      if (typeof window.openTimeSalaryWorkspaceV231 === "function") window.openTimeSalaryWorkspaceV231(true);
      else if (typeof window.switchWorkspace === "function") window.switchWorkspace("time_salary_v231");
      return;
    }
    window.openHrStepTarget278(target === "HR_REVIEW" ? 2 : (target === "MISSING" ? 6 : 5));
  };
  window.openHrStepTarget278 = function(stepNum) {
    ensureRakeshClientAdminNav278_();
    var jump = function() {
      if (typeof window.switchOnbHqSubView264 !== "function") return;
      if (stepNum >= 1 && stepNum <= 4) {
        window.switchOnbHqSubView264("HR_REVIEW");
        setTimeout(function() {
          if (typeof window.setHrRevCat264 === "function") window.setHrRevCat264((stepNum === 1 || stepNum === 2) ? "SAL" : (stepNum === 3 ? "CLK" : "ID"));
          if (stepNum === 1 && typeof window.setHrRevQ264 === "function") window.setHrRevQ264("Naved");
          else if (typeof window.setHrRevQ264 === "function") window.setHrRevQ264("");
        }, 420);
      } else if (stepNum === 5) {
        window.switchOnbHqSubView264("QUEUE");
      } else if (stepNum === 6) {
        window.switchOnbHqSubView264("MISSING");
      }
    };
    if (document.getElementById("smyk264OnbTopSwitch") && typeof state === "object" && state.subTab === "ONBOARDING_HQ") { jump(); return; }
    try {
      if (typeof switchWorkspace === "function") switchWorkspace("hq");
      setTimeout(function() {
        if (typeof switchSubTab === "function") switchSubTab("ONBOARDING_HQ");
        else if (typeof openPortalOnboardingHqConsoleV84 === "function") openPortalOnboardingHqConsoleV84(false);
        var tries = 0;
        var iv = setInterval(function() {
          tries++;
          if (document.getElementById("smyk264OnbTopSwitch") || tries > 20) {
            clearInterval(iv);
            if (document.getElementById("smyk264OnbTopSwitch")) jump();
          }
        }, 220);
      }, 120);
    } catch (_eJ) {}
  };
  function unfreezeAllButtonsForAuthorizedEditor278_() {
    var locked = document.querySelectorAll("[data-v278-ro=\"1\"]");
    for (var i = 0; i < locked.length; i++) {
      locked[i].removeAttribute("data-v278-ro");
      locked[i].disabled = false;
      locked[i].classList.remove("smyk278-readonly-btn");
      locked[i].title = "";
    }
  }
  function enforceReadOnlyButtonsInDom278_() {
    ensureRakeshClientAdminNav278_();
    var em = getViewerEmail278_();
    if (!em || canEditStaffHrClient278_()) { unfreezeAllButtonsForAuthorizedEditor278_(); return; }
    var selectors = [
      "button[onclick*=\"saveHrReviewItem264\"]",
      "button[onclick*=\"runMissingStaffAct264\"]",
      "button[onclick*=\"reviewPortalOnboarding\"]",
      "button[onclick*=\"submitOnbHqModalDecisionV84\"]",
      "button[onclick*=\"smyk263ApproveOnboarding\"]",
      "button[onclick*=\"reviewTimeSalary\"]",
      "button[onclick*=\"runHqAttendanceSanitizer\"]",
      "button[onclick*=\"runHqInstantPayroll\"]",
      "button[onclick*=\"adminSaveStaffAccess\"]",
      "button[onclick*=\"adminDeleteStaffAccess\"]",
      "button[onclick*=\"adminArchiveStaff\"]",
      "button[onclick*=\"approveMissingOutRegularization\"]"
    ].join(",");
    var btns = document.querySelectorAll(selectors);
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (!b.getAttribute("data-v278-ro")) {
        b.setAttribute("data-v278-ro", "1");
        b.disabled = true;
        b.classList.add("smyk278-readonly-btn");
        b.title = "View-Only: Only CMD or Rakesh Kumar Bairwa (or Meghna Agarwal when Rakesh is absent) can modify staff, HR, attendance, or salary data.";
      }
    }
  }
  function repaintAllMounts278_() {
    ensureRakeshClientAdminNav278_();
    var mHome = document.getElementById("smyk278HomeBannerMount");
    if (mHome) {
      var showOnHome = (getViewerEmail278_() === "rklodi95@gmail.com") && typeof state === "object" && state && state.subTab === "performance_home";
      mHome.style.display = showOnHome ? "block" : "none";
      if (showOnHome) mHome.innerHTML = buildSixStepGuideHtml278_();
    }
    var mTasks = document.getElementById("smyk278TasksBannerMount");
    if (mTasks) mTasks.innerHTML = buildSixStepGuideHtml278_();
    var mOnb = document.getElementById("smyk278OnbBannerMount");
    if (mOnb) mOnb.innerHTML = isSharedHrViewer278_() ? buildSixStepGuideHtml278_() : buildLockBannerHtml278_();
    var mAtt = document.getElementById("smyk278AttBannerMount");
    if (mAtt) mAtt.innerHTML = buildLockBannerHtml278_();
    enforceReadOnlyButtonsInDom278_();
  }
  function tickMounts278_() {
    var em = getViewerEmail278_();
    if (!em) return;
    ensureRakeshClientAdminNav278_();
    var needFetch = false;
    if (em === "rklodi95@gmail.com" && typeof state === "object" && state && state.subTab === "performance_home") {
      var gWrap = document.getElementById("genericRichWrap");
      if (gWrap && gWrap.style.display !== "none" && !document.getElementById("smyk278HomeBannerMount")) {
        var d0 = document.createElement("div"); d0.id = "smyk278HomeBannerMount";
        gWrap.insertBefore(d0, gWrap.firstChild); needFetch = true;
      }
    }
    if (isSharedHrViewer278_()) {
      var tPanel = document.getElementById("samyakTasksHubPanelV125");
      if (tPanel && tPanel.style.display !== "none") {
        var tWrap = tPanel.querySelector(".thub-wrap-v125");
        if (tWrap && !document.getElementById("smyk278TasksBannerMount")) {
          var d1 = document.createElement("div"); d1.id = "smyk278TasksBannerMount";
          var hero = tWrap.querySelector(".thub-hero-v125");
          if (hero && hero.nextSibling) tWrap.insertBefore(d1, hero.nextSibling); else tWrap.insertBefore(d1, tWrap.firstChild);
          needFetch = true;
        }
      }
    }
    var onbSw = document.getElementById("smyk264OnbTopSwitch");
    if (onbSw && onbSw.parentNode && !document.getElementById("smyk278OnbBannerMount")) {
      var d2 = document.createElement("div"); d2.id = "smyk278OnbBannerMount";
      onbSw.parentNode.insertBefore(d2, onbSw); needFetch = true;
    }
    var attHero = document.querySelector("#staffAttPayrollPanel .hrp-hero");
    if (attHero && attHero.parentNode && !document.getElementById("smyk278AttBannerMount")) {
      var d3 = document.createElement("div"); d3.id = "smyk278AttBannerMount";
      attHero.parentNode.insertBefore(d3, attHero.nextSibling); needFetch = true;
    }
    if (needFetch) window.loadHrTodoAndWriteLock278(false);
    else repaintAllMounts278_();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tickMounts278_);
  else tickMounts278_();
  setInterval(function() { if (!document.hidden) tickMounts278_(); }, 1500);
})();

;(function() {
  if (window.__SMYK_HR_ONB_BRIDGE_V473__) return;
  window.__SMYK_HR_ONB_BRIDGE_V473__ = true;

  function viewerEmail473_() {
    try {
      if (window.state && window.state.user && window.state.user.email) {
        return String(window.state.user.email || '').trim().toLowerCase();
      }
    } catch (_e) {}
    return '';
  }

  function canSeeHrOnboardingDesk473_() {
    var em = viewerEmail473_();
    if (!em) return false;
    if (
      em === 'mmittal2000@gmail.com' ||
      em === 'manish.mittal@samyakinfotech.com' ||
      em === 'cmd@samyakinfotech.com' ||
      em === 'vault.admin@samyakinfotech.com' ||
      em === 'vault.admin@samyakportal.com' ||
      em === 'rklodi95@gmail.com' ||
      em === 'smilewithmahak@gmail.com' ||
      em === 'slsharma365@gmail.com' ||
      em === 'monikasain223@gmail.com' ||
      em === 'avantikajhalani21.aj@gmail.com'
    ) {
      return true;
    }
    var rl = String((window.state && window.state.user && (window.state.user.roleDisplay || window.state.user.role)) || '').toUpperCase();
    return /\\b(SUPERADMIN|SUPER-ADMIN|ADMIN|SUB-ADMIN|SUBADMIN|HR|PAYROLL|ACCOUNTS)\\b/.test(rl);
  }

  window.canSeeHrOnboardingDeskV473 = canSeeHrOnboardingDesk473_;

  // Universal 1-click opener that works from ANY screen (including ZERO-SHARE VAULT v13.0 Settings!)
  window.openSamyakHrOnboardingHqV473 = function(optMode) {
    try {
      if (typeof window.closeCompetingFullOverlaysV461 === 'function') {
        window.closeCompetingFullOverlaysV461(null);
      }
      var v130 = document.getElementById('adminWebSettingsPanelV130');
      if (v130) v130.style.display = 'none';
      var attP = document.getElementById('staffAttPayrollPanel');
      var tsP = document.getElementById('timeSalaryPanelV231');

      if (optMode === 'ATT_PAY') {
        if (tsP) tsP.style.display = 'none';
        if (typeof window.switchWorkspace === 'function') window.switchWorkspace('attendance');
        setTimeout(function() {
          if (typeof window.openStaffAttendanceConsole === 'function') {
            window.openStaffAttendanceConsole(false, true);
          }
        }, 60);
        return;
      }

      if (optMode === 'TIME_SAL') {
        if (attP) attP.style.display = 'none';
        if (typeof window.openTimeSalaryWorkspaceV231 === 'function') {
          window.openTimeSalaryWorkspaceV231(true);
        } else if (typeof window.smykNavigateAtomicV461 === 'function') {
          window.smykNavigateAtomicV461('hq', 'TIME_SALARY_HQ_V231');
        }
        return;
      }

      if (attP) attP.style.display = 'none';
      if (tsP) tsP.style.display = 'none';

      var subBar = document.getElementById('subTabBar');
      if (subBar) subBar.style.display = '';
      var deck = document.getElementById('smyk432SubTabDeck');
      if (deck) deck.style.display = '';

      if (typeof window.smykNavigateAtomicV461 === 'function') {
        window.smykNavigateAtomicV461('hq', 'ONBOARDING_HQ');
      } else {
        if (typeof window.switchWorkspace === 'function') window.switchWorkspace('hq');
        if (typeof window.switchSubTab === 'function') window.switchSubTab('ONBOARDING_HQ');
      }

      var gWrap = document.getElementById('genericRichWrap');
      if (gWrap) gWrap.style.display = 'block';
      if (typeof window.openPortalOnboardingHqConsoleV84 === 'function' && (!gWrap || !gWrap.innerHTML || gWrap.innerHTML.indexOf('smyk264OnbTopSwitch') === -1)) {
        window.openPortalOnboardingHqConsoleV84(false);
      }

      if (optMode && optMode !== 'QUEUE') {
        var tries = 0;
        var iv = setInterval(function() {
          tries++;
          if (typeof window.switchOnbHqSubView264 === 'function' && document.getElementById('smyk264OnbTopSwitch')) {
            clearInterval(iv);
            window.switchOnbHqSubView264(optMode);
          } else if (tries > 20) {
            clearInterval(iv);
          }
        }, 180);
      }
    } catch (_eOpen) {}
  };

  // Wire openHrDirect278 to our instant v4.7.3 Cloud Run opener
  window.openHrDirect278 = function(target) {
    window.openSamyakHrOnboardingHqV473(target || 'QUEUE');
  };

  function syncVaultSettingsBridgeAndSubBar473_() {
    if (!canSeeHrOnboardingDesk473_()) return;

    // 1. Never let PORTAL_SETTINGS_HQ trap the user by hiding #subTabBar / #smyk432SubTabDeck!
    if (window.state && window.state.workspace === 'hq') {
      var sb = document.getElementById('subTabBar');
      if (sb && sb.style.display === 'none') sb.style.display = '';
      var dk = document.getElementById('smyk432SubTabDeck');
      if (dk && dk.style.display === 'none') dk.style.display = '';
    }

    // 2. Inject prominent 1-Click Onboarding & HR Bridge right at the top of ZERO-SHARE VAULT v13.0 (#adminWebSettingsPanelV130)
    var vPanel = document.getElementById('adminWebSettingsPanelV130');
    if (vPanel && vPanel.style.display !== 'none' && !document.getElementById('smyk473VaultOnbBridge')) {
      var banner = document.createElement('div');
      banner.id = 'smyk473VaultOnbBridge';
      banner.innerHTML =
        '<div>' +
          '<div style="font-size:14px;font-weight:900;color:#065f46;">&#129706; Looking for Staff Onboarding, Shift Slots, SMYK IDs, &#8377; Salary &amp; Attendance Approval?</div>' +
          '<div style="font-size:12px;color:#334155;margin-top:2px;">This screen is Web Login &amp; Vault Configuration. Click any button on the right to open the live HR &amp; Onboarding Console directly:</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" onclick="window.openSamyakHrOnboardingHqV473(\'QUEUE\')" style="background:#059669;color:#fff;border:0;border-radius:10px;padding:9px 15px;font-size:12.5px;font-weight:800;cursor:pointer;">&#129706; 1. Onboarded Staff &amp; Approve Queue &rarr;</button>' +
          '<button type="button" onclick="window.openSamyakHrOnboardingHqV473(\'HR_REVIEW\')" style="background:#0284c7;color:#fff;border:0;border-radius:10px;padding:9px 15px;font-size:12.5px;font-weight:800;cursor:pointer;">&#128736; 2. Edit Shift, SMYK ID &amp; &#8377; Salary &rarr;</button>' +
          '<button type="button" onclick="window.openSamyakHrOnboardingHqV473(\'ATT_PAY\')" style="background:#0f172a;color:#fff;border:0;border-radius:10px;padding:9px 15px;font-size:12.5px;font-weight:800;cursor:pointer;">&#9201; 3. Staff Attendance &amp; Payroll &rarr;</button>' +
        '</div>';
      vPanel.insertBefore(banner, vPanel.firstChild);
    }

    // 3. Support direct deep-link ?open_onboarding=1
    try {
      var qs = String((window.location && window.location.search) || '');
      if (!window.__smyk473DeepLinkDone && qs.indexOf('open_onboarding=1') !== -1 && window.state && window.state.user) {
        window.__smyk473DeepLinkDone = true;
        window.openSamyakHrOnboardingHqV473('QUEUE');
      }
    } catch (_eQs) {}
  }

  // Also ensure clicking Red Shield #wsHq as Rakesh goes straight to ONBOARDING_HQ instead of trapping on PORTAL_SETTINGS_HQ
  document.addEventListener('click', function(ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('#wsHq') : null;
    if (btn && viewerEmail473_() === 'rklodi95@gmail.com') {
      setTimeout(function() {
        if (window.state && window.state.workspace === 'hq' && (!window.state.subTab || window.state.subTab === 'PORTAL_SETTINGS_HQ')) {
          window.openSamyakHrOnboardingHqV473('QUEUE');
        }
      }, 30);
    }
    setTimeout(syncVaultSettingsBridgeAndSubBar473_, 80);
  }, true);

  setInterval(function() {
    if (!document.hidden) syncVaultSettingsBridgeAndSubBar473_();
  }, 2800);
  setTimeout(syncVaultSettingsBridgeAndSubBar473_, 500);
})();
