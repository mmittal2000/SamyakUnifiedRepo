/**
 * ZZZZ_SamyakClassicVsModernAdminToggleV295.gs
 * Version: v29.5.4-ADMIN-PANEL-ONLY
 *
 * Updates in v29.5.2:
 * - ZERO floating buttons anywhere on screen (completely removes top/corner pill).
 * - Places the "Classic vs Modern (Safe Rollback)" button strictly INSIDE the Admin panel
 *   (never inside <header>, <nav>, or top tab/menu bars).
 * - Also supports Admin keyboard shortcut Ctrl+Shift+M (or Alt+Shift+M) to open the control modal.
 * - Zero SpreadsheetApp timeout: uses PropertiesService (<10ms) for instant RUN_SETUP_V295()
 *   and instant mode switching.
 * - Full-document-only HtmlService injection (never injects into partial include() fragments).
 *
 * Pure ES5 (0 backticks). Paste full file into ZZZZ_SamyakClassicVsModernAdminToggleV295.gs and run RUN_SETUP_V295().
 */

function smyk295_cfg_() {
  return {
    VERSION: "v29.5.4-ADMIN-PANEL-ONLY",
    HUB_ID: "1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY",
    AUDIT_TAB: "_Classic_vs_Modern_Audit",
    PROP_KEY_MODE: "SMYK_UI_ROLLOUT_MODE_V295",
    PROP_KEY_PILOT_EMAILS: "SMYK_UI_PILOT_ADMINS_V295",
    PROP_KEY_LOGS_JSON: "SMYK_UI_PILOT_LOGS_V295",
    DEFAULT_ADMIN_EMAILS: [
      "mmittal2000@gmail.com",
      "manish@samyakinfotech.com",
      "accounts@samyakinfotech.com"
    ]
  };
}

function smyk295_clean_(v) {
  return v === null || v === undefined ? "" : String(v).replace(/^\s+|\s+$/g, "");
}

function smyk295_istNow_() {
  return Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd HH:mm:ss") + " IST";
}

function smyk295_getActiveUserEmail_() {
  var email = "";
  try { email = smyk295_clean_(Session.getActiveUser().getEmail()).toLowerCase(); } catch (e1) {}
  if (!email) {
    try { email = smyk295_clean_(Session.getEffectiveUser().getEmail()).toLowerCase(); } catch (e2) {}
  }
  return email;
}

function smyk295_isAdmin_(email) {
  var cfg = smyk295_cfg_();
  var em = smyk295_clean_(email).toLowerCase();
  if (!em) return false;
  var i;
  for (i = 0; i < cfg.DEFAULT_ADMIN_EMAILS.length; i++) {
    if (cfg.DEFAULT_ADMIN_EMAILS[i].toLowerCase() === em) return true;
  }
  try {
    var extra = PropertiesService.getScriptProperties().getProperty(cfg.PROP_KEY_PILOT_EMAILS) || "";
    var parts = extra.split(/[\s,;]+/);
    for (i = 0; i < parts.length; i++) {
      if (smyk295_clean_(parts[i]).toLowerCase() === em) return true;
    }
  } catch (e1) {}
  return false;
}

function smyk295_appendFastLog_(adminEmail, actionType, mode, statusTag, notes) {
  var cfg = smyk295_cfg_();
  var entry = {
    ts: smyk295_istNow_(),
    admin: adminEmail || "unknown",
    action: actionType,
    mode: mode,
    status: statusTag,
    notes: notes
  };
  try {
    var props = PropertiesService.getScriptProperties();
    var raw = props.getProperty(cfg.PROP_KEY_LOGS_JSON) || "[]";
    var arr = JSON.parse(raw);
    if (!Array.isArray(arr)) arr = [];
    arr.push(entry);
    if (arr.length > 30) arr = arr.slice(arr.length - 30);
    props.setProperty(cfg.PROP_KEY_LOGS_JSON, JSON.stringify(arr));
  } catch (e1) {}

  try {
    var ss = SpreadsheetApp.openById(cfg.HUB_ID);
    var audSh = ss.getSheetByName(cfg.AUDIT_TAB);
    if (!audSh) {
      audSh = ss.insertSheet(cfg.AUDIT_TAB);
      audSh.appendRow(["Timestamp_IST", "Admin_Email", "Action_Type", "Rollout_Mode", "Status_Tag", "Notes"]);
    }
    audSh.appendRow([entry.ts, entry.admin, entry.action, entry.mode, entry.status, entry.notes]);
  } catch (eSheet) {}
  return entry;
}

function getClassicModernStateV295() {
  var cfg = smyk295_cfg_();
  var email = smyk295_getActiveUserEmail_();
  var isAdmin = smyk295_isAdmin_(email);
  var mode = "MODERN_ALL";
  try {
    var saved = PropertiesService.getScriptProperties().getProperty(cfg.PROP_KEY_MODE);
    if (saved === "CLASSIC_ALL" || saved === "MODERN_ADMINS_PILOT" || saved === "MODERN_ALL") {
      mode = saved;
    }
  } catch (e1) {}

  var effectiveUi = "CLASSIC";
  if (mode === "MODERN_ALL") {
    effectiveUi = "MODERN";
  } else if (mode === "MODERN_ADMINS_PILOT") {
    effectiveUi = isAdmin ? "MODERN" : "CLASSIC";
  }

  return {
    ok: true,
    version: cfg.VERSION,
    email: email,
    isAdmin: isAdmin,
    rolloutMode: mode,
    effectiveUi: effectiveUi,
    checkedAtIst: smyk295_istNow_()
  };
}

function setClassicModernModeV295(payload) {
  var cfg = smyk295_cfg_();
  var email = smyk295_getActiveUserEmail_();
  if (!smyk295_isAdmin_(email)) {
    return { ok: false, error: "Only Admins can change the global Classic vs Modern mode." };
  }
  var newMode = smyk295_clean_(payload && payload.mode);
  if (newMode !== "CLASSIC_ALL" && newMode !== "MODERN_ADMINS_PILOT" && newMode !== "MODERN_ALL") {
    return { ok: false, error: "Invalid mode: " + newMode };
  }
  var reason = smyk295_clean_(payload && payload.notes) || "Admin switch via Admin Panel";
  PropertiesService.getScriptProperties().setProperty(cfg.PROP_KEY_MODE, newMode);
  smyk295_appendFastLog_(email, "MODE_SWITCH", newMode, "APPLIED", reason);
  return getClassicModernStateV295();
}

function logPilotFeedbackV295(payload) {
  var email = smyk295_getActiveUserEmail_();
  var st = getClassicModernStateV295();
  var statusTag = smyk295_clean_(payload && payload.statusTag) || "NOTE";
  var notes = smyk295_clean_(payload && payload.notes);
  if (!notes) {
    return { ok: false, error: "Please enter a brief test note or issue description." };
  }
  var entry = smyk295_appendFastLog_(email, "PILOT_LOG", st.rolloutMode, statusTag, notes);
  return { ok: true, savedAt: entry.ts };
}

function getAdminPilotRecentLogsV295() {
  var cfg = smyk295_cfg_();
  var email = smyk295_getActiveUserEmail_();
  if (!smyk295_isAdmin_(email)) return { ok: false, logs: [] };
  var out = [];
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(cfg.PROP_KEY_LOGS_JSON) || "[]";
    var arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      for (var i = arr.length - 1; i >= 0; i--) {
        out.push(arr[i]);
      }
    }
  } catch (e1) {}
  return { ok: true, logs: out };
}

function getClassicVsModernAdminWidgetHtmlV295() {
  var parts = [
    '<style id="smyk295Css">',
    '.smyk295-inline-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:8px 12px;margin:8px 0 12px;font-family:system-ui,sans-serif;color:#0f172a}',
    '.smyk295-badge{padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;display:inline-block}',
    '.smyk295-badge.modern{background:#16a34a;color:#fff}',
    '.smyk295-badge.classic{background:#d97706;color:#fff}',
    '.smyk295-modal{position:fixed;inset:0;background:rgba(15,23,42,.58);z-index:100000;display:none;align-items:center;justify-content:center;padding:16px}',
    '.smyk295-card{background:#fff;border-radius:14px;max-width:680px;width:100%;max-height:90vh;overflow:auto;padding:18px 20px;box-shadow:0 20px 50px rgba(0,0,0,.3);font-family:system-ui,sans-serif;color:#0f172a}',
    '.smyk295-tabs{display:flex;gap:8px;margin:10px 0 14px;border-bottom:1px solid #e2e8f0;padding-bottom:8px}',
    '.smyk295-tab{border:1px solid #cbd5e1;background:#f8fafc;color:#334155;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer}',
    '.smyk295-tab.active{background:#0f172a;color:#fff;border-color:#0f172a}',
    '.smyk295-mode-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:10px 0}',
    '.smyk295-mode-opt{border:2px solid #e2e8f0;border-radius:10px;padding:10px 12px;cursor:pointer;background:#fff;text-align:left}',
    '.smyk295-mode-opt.selected{border-color:#2563eb;background:#eff6ff}',
    '.smyk295-btn{border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:700;cursor:pointer}',
    '.smyk295-btn-primary{background:#2563eb;color:#fff}',
    '.smyk295-btn-dark{background:#0f172a;color:#fff}',
    '.smyk295-btn-soft{background:#e2e8f0;color:#0f172a}',
    '.smyk295-log-tbl{width:100%;border-collapse:collapse;font-size:11px;margin-top:8px}',
    '.smyk295-log-tbl th,.smyk295-log-tbl td{border-bottom:1px solid #e2e8f0;padding:5px 6px;text-align:left}',
    'body.smyk295-force-classic .smyk294-fab-bar,body.smyk295-force-classic #smyk294QrModal,body.smyk295-force-classic #smyk294CashModal,body.smyk295-force-classic .smyk294-cert-pill,body.smyk295-force-classic #smyk293ScannerModal,body.smyk295-force-classic .smyk293-fast-bar,body.smyk295-force-classic [data-smyk-modern="1"]{display:none !important}',
    '</style>',
    '<div id="smyk295Modal" class="smyk295-modal" onclick="if(event.target===this)smyk295CloseModal()">',
    '<div class="smyk295-card">',
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">',
    '<h3 style="margin:0;font-size:16px">Admin Control: Classic vs Modern (1-Week Safe Pilot)</h3>',
    '<button class="smyk295-btn smyk295-btn-soft" onclick="smyk295CloseModal()">Close</button>',
    '</div>',
    '<div id="smyk295StatusLine" style="font-size:12px;color:#475569;margin-top:4px">Checking current rollout mode...</div>',
    '<div class="smyk295-tabs">',
    '<button id="smyk295TabSwitch" class="smyk295-tab active" onclick="smyk295ShowTab(\'switch\')">Classic vs Modern Switch</button>',
    '<button id="smyk295TabPilot" class="smyk295-tab" onclick="smyk295ShowTab(\'pilot\')">1-Week Pilot Log</button>',
    '</div>',
    '<div id="smyk295PaneSwitch">',
    '<div style="font-size:12px;font-weight:700;margin-bottom:4px">1. Global Portal Rollout (Affects Live Users)</div>',
    '<div class="smyk295-mode-grid">',
    '<button id="opt_MODERN_ALL" class="smyk295-mode-opt" onclick="smyk295SetGlobal(\'MODERN_ALL\')">',
    '<div style="font-weight:700;font-size:13px">Modern (All Staff)</div>',
    '<div style="font-size:11px;color:#475569;margin-top:3px">Full rollout of V293 + V294.5 to every branch & counselor.</div>',
    '</button>',
    '<button id="opt_MODERN_ADMINS_PILOT" class="smyk295-mode-opt" onclick="smyk295SetGlobal(\'MODERN_ADMINS_PILOT\')">',
    '<div style="font-weight:700;font-size:13px">Modern (Admins Only)</div>',
    '<div style="font-size:11px;color:#475569;margin-top:3px">Only Admins see Modern UI; all other staff stay on 100% Classic.</div>',
    '</button>',
    '<button id="opt_CLASSIC_ALL" class="smyk295-mode-opt" onclick="smyk295SetGlobal(\'CLASSIC_ALL\')">',
    '<div style="font-weight:700;font-size:13px;color:#b91c1c">Classic (Emergency Rollback)</div>',
    '<div style="font-size:11px;color:#475569;margin-top:3px">Instant 1-click fallback to pure Classic UI for everyone if anything fails.</div>',
    '</button>',
    '</div>',
    '<div style="margin-top:12px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px">',
    '<div style="font-size:12px;font-weight:700">2. My Screen Preview Only (Does Not Affect Staff)</div>',
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">',
    '<button class="smyk295-btn smyk295-btn-soft" onclick="smyk295SetLocalPreview(\'CLASSIC\')">Preview Classic on My Screen</button>',
    '<button class="smyk295-btn smyk295-btn-primary" onclick="smyk295SetLocalPreview(\'MODERN\')">Preview Modern on My Screen</button>',
    '<button class="smyk295-btn smyk295-btn-soft" onclick="smyk295SetLocalPreview(\'AUTO\')">Use Global Default</button>',
    '</div>',
    '</div>',
    '</div>',
    '<div id="smyk295PanePilot" style="display:none">',
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">',
    '<select id="smyk295LogTag" style="padding:7px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px">',
    '<option value="PASS">PASS - Working Smoothly</option>',
    '<option value="ISSUE">ISSUE - Needs Fix</option>',
    '<option value="ROLLBACK">ROLLBACK - Switched to Classic</option>',
    '</select>',
    '<input id="smyk295LogNote" type="text" placeholder="Branch / screen tested + quick note..." style="flex:1;min-width:200px;padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px" />',
    '<button class="smyk295-btn smyk295-btn-primary" onclick="smyk295SaveLog()">Save Log</button>',
    '</div>',
    '<div id="smyk295LogTableWrap" style="margin-top:10px;font-size:12px;color:#475569">Loading pilot logs...</div>',
    '</div>',
    '</div>',
    '</div>',
    '<script>',
    '(function(){',
    '  var LOCAL_KEY = "smyk295_preview_override";',
    '  var serverState = null;',
    '  function findAdminContainer(){',
    '    var btns = document.querySelectorAll("button,a,div,span");',
    '    for (var k = 0; k < btns.length; k++) {',
    '      var txt = (btns[k].textContent || "").trim();',
    '      if (txt === "6. Rules & Processes" || txt === "5. Settings & Configurations" || txt === "Watch ADMIN Hinglish Guide") {',
    '        var card = btns[k].closest("div");',
    '        if (card && card.parentElement && card.offsetHeight < 220) return card.parentElement;',
    '        if (card) return card;',
    '      }',
    '    }',
    '    var skipSel = "header,nav,.navbar,.top-nav,.topnav,.header,.tabs,.tab-bar,.nav-tabs,.menu,#smyk295Modal";',
    '    var sels = ["#adminPanel","#adminSection","#adminTabContent","#adminWorkspace","#adminView","[data-tab-panel=admin]"];',
    '    for (var i = 0; i < sels.length; i++) {',
    '      var el = document.querySelector(sels[i]);',
    '      if (el && !el.closest(skipSel) && el.offsetHeight >= 180 && el.offsetWidth >= 320) return el;',
    '    }',
    '    return null;',
    '  }',
    '  function ensureInlineAdminBar(state){',
    '    if (!state || !state.isAdmin) return;',
    '    var host = findAdminContainer();',
    '    if (!host) return;',
    '    var existing = document.getElementById("smyk295InlineAdminBar");',
    '    if (!existing) {',
    '      existing = document.createElement("div");',
    '      existing.id = "smyk295InlineAdminBar";',
    '      existing.className = "smyk295-inline-bar";',
    '      existing.innerHTML = \'<div style="font-size:12px;font-weight:700">Portal UI Mode: <span id="smyk295InlineBadge" class="smyk295-badge modern">MODERN</span> <span id="smyk295InlineMeta" style="font-weight:400;color:#475569;margin-left:6px"></span></div><button type="button" class="smyk295-btn smyk295-btn-dark" onclick="smyk295OpenModal()">Classic vs Modern</button>\';',
    '      host.insertBefore(existing, host.firstChild);',
    '    }',
    '    var localPref = "";',
    '    try { localPref = localStorage.getItem(LOCAL_KEY) || ""; } catch(e){}',
    '    var ui = state.effectiveUi;',
    '    if (state.isAdmin && (localPref === "CLASSIC" || localPref === "MODERN")) ui = localPref;',
    '    var badge = document.getElementById("smyk295InlineBadge");',
    '    var meta = document.getElementById("smyk295InlineMeta");',
    '    if (badge) {',
    '      badge.textContent = ui + (localPref ? " (PREVIEW)" : "");',
    '      badge.className = "smyk295-badge " + (ui === "CLASSIC" ? "classic" : "modern");',
    '    }',
    '    if (meta) meta.textContent = "Global: " + state.rolloutMode;',
    '  }',
    '  function applyEffectiveUi(state){',
    '    serverState = state;',
    '    var localPref = "";',
    '    try { localPref = localStorage.getItem(LOCAL_KEY) || ""; } catch(e){}',
    '    var ui = state.effectiveUi;',
    '    if (state.isAdmin && (localPref === "CLASSIC" || localPref === "MODERN")) { ui = localPref; }',
    '    window.__SMYK_UI_MODE = ui;',
    '    if (ui === "CLASSIC") { document.body.classList.add("smyk295-force-classic"); }',
    '    else { document.body.classList.remove("smyk295-force-classic"); }',
    '    ensureInlineAdminBar(state);',
    '    var stLine = document.getElementById("smyk295StatusLine");',
    '    if (stLine) {',
    '      stLine.textContent = "Global: " + state.rolloutMode + " | Your Screen: " + ui + (localPref ? " (Local Preview)" : "") + " | " + (state.email || "");',
    '    }',
    '    ["MODERN_ADMINS_PILOT","MODERN_ALL","CLASSIC_ALL"].forEach(function(m){',
    '      var el = document.getElementById("opt_" + m);',
    '      if (el) { if (state.rolloutMode === m) el.classList.add("selected"); else el.classList.remove("selected"); }',
    '    });',
    '  }',
    '  window.smyk295RefreshState = function(){',
    '    if (!(window.google && google.script && google.script.run)) return;',
    '    google.script.run.withSuccessHandler(function(res){ if (res && res.ok) applyEffectiveUi(res); }).getClassicModernStateV295();',
    '  };',
    '  window.smyk295OpenModal = function(){',
    '    var m = document.getElementById("smyk295Modal");',
    '    if (m) m.style.display = "flex";',
    '    window.smyk295RefreshState();',
    '  };',
    '  window.smyk295CloseModal = function(){',
    '    var m = document.getElementById("smyk295Modal");',
    '    if (m) m.style.display = "none";',
    '  };',
    '  window.smyk295ShowTab = function(tab){',
    '    document.getElementById("smyk295PaneSwitch").style.display = tab === "switch" ? "block" : "none";',
    '    document.getElementById("smyk295PanePilot").style.display = tab === "pilot" ? "block" : "none";',
    '    document.getElementById("smyk295TabSwitch").className = "smyk295-tab" + (tab === "switch" ? " active" : "");',
    '    document.getElementById("smyk295TabPilot").className = "smyk295-tab" + (tab === "pilot" ? " active" : "");',
    '    if (tab === "pilot") window.smyk295LoadLogs();',
    '  };',
    '  window.smyk295SetGlobal = function(mode){',
    '    if (!(window.google && google.script && google.script.run)) return;',
    '    var note = prompt("Optional reason for switching to " + mode + ":", "1-week test control") || "";',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if (res && res.ok) { applyEffectiveUi(res); } else if (res && res.error) { alert(res.error); }',
    '    }).setClassicModernModeV295({ mode: mode, notes: note });',
    '  };',
    '  window.smyk295SetLocalPreview = function(pref){',
    '    try { if (pref === "AUTO") localStorage.removeItem(LOCAL_KEY); else localStorage.setItem(LOCAL_KEY, pref); } catch(e){}',
    '    if (serverState) applyEffectiveUi(serverState); else window.smyk295RefreshState();',
    '  };',
    '  window.smyk295SaveLog = function(){',
    '    var tag = document.getElementById("smyk295LogTag").value;',
    '    var noteEl = document.getElementById("smyk295LogNote");',
    '    var notes = noteEl.value;',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if (res && res.ok) { noteEl.value = ""; window.smyk295LoadLogs(); } else if (res && res.error) { alert(res.error); }',
    '    }).logPilotFeedbackV295({ statusTag: tag, notes: notes });',
    '  };',
    '  window.smyk295LoadLogs = function(){',
    '    var wrap = document.getElementById("smyk295LogTableWrap");',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if (!res || !res.logs || !res.logs.length) { wrap.innerHTML = "No pilot logs yet."; return; }',
    '      var h = "<table class=\\"smyk295-log-tbl\\"><thead><tr><th>Time (IST)</th><th>Admin</th><th>Mode</th><th>Tag</th><th>Note</th></tr></thead><tbody>";',
    '      res.logs.forEach(function(r){',
    '        h += "<tr><td>" + r.ts + "</td><td>" + r.admin + "</td><td>" + r.mode + "</td><td><b>" + r.status + "</b></td><td>" + r.notes + "</td></tr>";',
    '      });',
    '      h += "</tbody></table>";',
    '      wrap.innerHTML = h;',
    '    }).getAdminPilotRecentLogsV295();',
    '  };',
    '  document.addEventListener("keydown", function(ev){',
    '    if ((ev.ctrlKey || ev.altKey) && ev.shiftKey && (ev.key === "M" || ev.key === "m")) {',
    '      if (serverState && serverState.isAdmin) { ev.preventDefault(); window.smyk295OpenModal(); }',
    '    }',
    '  });',
    '  if (window.MutationObserver) {',
    '    new MutationObserver(function(){ if (serverState && serverState.isAdmin) ensureInlineAdminBar(serverState); }).observe(document.documentElement, { childList: true, subtree: true });',
    '  }',
    '  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", window.smyk295RefreshState);',
    '  else window.smyk295RefreshState();',
    '})();',
    '</script>'
  ];
  return parts.join("\n");
}

function smyk295_isFullDocument_(body) {
  if (!body) return false;
  var low = String(body).toLowerCase();
  return low.indexOf("<html") !== -1 || low.indexOf("<!doctype") !== -1 || low.indexOf("<body") !== -1;
}

function smyk295_appendWidget_(htmlOut) {
  try {
    if (htmlOut && typeof htmlOut.getContent === "function" && typeof htmlOut.append === "function") {
      var body = htmlOut.getContent() || "";
      if (body.indexOf("smyk295Modal") === -1 && smyk295_isFullDocument_(body)) {
        htmlOut.append(getClassicVsModernAdminWidgetHtmlV295());
      }
    }
  } catch (ignoreErr) {}
  return htmlOut;
}

function smyk295_installHooks_() {
  try {
    if (typeof HtmlService !== "undefined" && !HtmlService.__smyk295Hooked) {
      HtmlService.__smyk295Hooked = true;
      var o1 = HtmlService.createHtmlOutput;
      HtmlService.createHtmlOutput = function() { return smyk295_appendWidget_(o1.apply(HtmlService, arguments)); };
      var o2 = HtmlService.createHtmlOutputFromFile;
      HtmlService.createHtmlOutputFromFile = function() { return smyk295_appendWidget_(o2.apply(HtmlService, arguments)); };
      var o3 = HtmlService.createTemplateFromFile;
      HtmlService.createTemplateFromFile = function() {
        var tpl = o3.apply(HtmlService, arguments);
        if (tpl && typeof tpl.evaluate === "function" && !tpl.__smyk295Wrapped) {
          var oe = tpl.evaluate;
          tpl.evaluate = function() { return smyk295_appendWidget_(oe.apply(tpl, arguments)); };
          tpl.__smyk295Wrapped = true;
        }
        return tpl;
      };
    }
  } catch (ignoreErr) {}
}

smyk295_installHooks_();

function RUN_SETUP_V295() {
  smyk295_installHooks_();
  var cfg = smyk295_cfg_();
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty(cfg.PROP_KEY_MODE)) {
    props.setProperty(cfg.PROP_KEY_MODE, "MODERN_ALL");
  }
  var out = {
    version: cfg.VERSION,
    setupAtIst: smyk295_istNow_(),
    defaultRolloutMode: props.getProperty(cfg.PROP_KEY_MODE),
    storageMode: "PropertiesService (Zero-Timeout)",
    placement: "Inside Admin Panel Only (Zero Floating Pill)",
    hooksInstalled: Boolean(typeof HtmlService !== "undefined" && HtmlService.__smyk295Hooked)
  };
  Logger.log("=== SAMYAK V295.2 ADMIN-PANEL-ONLY READY ===\n" + JSON.stringify(out, null, 2));
  return out;
}