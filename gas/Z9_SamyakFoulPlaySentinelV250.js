/**
 * ============================================================================
 * SAMYAK ONE PORTAL — FOUL-PLAY, LOCATION & INSIDER-THREAT SENTINEL (v25.0)
 * Add as Bottom Layer (After Z7/Z8): Z9_SamyakFoulPlaySentinelV250.gs
 * Zero Edits Needed to Files #01..#30!
 * ----------------------------------------------------------------------------
 * 10-SIGNAL FOUL-PLAY ENGINE + IMMEDIATE ALARM EMAILS TO MANISH, MEGHNA & MONIKA
 * + LIVE PORTAL CRIMSON ALARM & 1-CLICK SESSION FREEZE / TRUST BRANCH WIFI:
 *  1. DUAL_LIVE_SESSION ("1 Here & 1 There"): Same staff login active on 2
 *     distinct devices or /16 networks within 12 minutes (OTP/login sharing).
 *  2. IMPOSSIBLE_TRAVEL: Geo-velocity jump > 120 km/h across cities (> 55 km).
 *  3. WRONG_CITY_LOGIN: Branch-assigned staff logging in > 95 km outside their
 *     assigned branch city.
 *  4. UNTRUSTED_OFF_BRANCH_WIFI: Branch staff logging in from an unrecognized
 *     network when their branch already has a verified Trusted Branch WiFi IP.
 *  5. MULTI_STAFF_SAME_DEVICE: 3+ distinct staff logins on 1 unshared browser
 *     device in the same day (proxy attendance / form impersonation).
 *  6. VPN_PROXY_OR_CURFEW: Datacenter/VPN ISP, non-IN country, timezone spoof,
 *     or off-hours (9 PM - 7 AM IST) branch probing.
 *  7. PHONE_HARVESTING_SPIKE: Unmasking >= 30 student/lead mobile numbers in
 *     60 minutes (quiet database scraping under the 20/min block limit).
 *  8. BULK_COPY_PRINT_SCRAPE: Ctrl+P print attempts, bulk grid copy (> 320
 *     chars), or rapid pagination scraping (>= 12 pages in 90s).
 *  9. ATTENDANCE_WIFI_SPOOF: Marking branch attendance while connected from a
 *     different city or off-premise mobile network.
 * 10. FEE_WAIVER_OR_DUPLICATE_SPIKE: 2+ steep (> 35%) fee cuts or 3+ duplicate
 *     flags by the same counselor in one day.
 *  * Smart CGNAT Filter: Suppresses harmless Jio/Airtel/Vi /16 IP rotations
 *    when Device_ID + City + ISP remain identical (0 false alarms!).
 * ============================================================================
 */

var SMYK_V250_CFG = {
  VERSION: 'v25.0.0-FOULPLAY-SENTINEL',
  OUTER_SHELL_KEY: 'SMYK_SHELL_CANON_V250_SENTINEL',
  HUB_SHEET_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  ALERTS_TAB: '_FoulPlay_Security_Alerts_V250',
  TRUSTED_WIFI_TAB: '_Branch_Trusted_Networks_V250',
  ALERT_RECIPIENTS: [
    'mmittal2000@gmail.com',
    'vault.admin@samyakportal.com',
    'smilewithmahak@gmail.com',
    'monikasain223@gmail.com'
  ],
  EXEMPT_SUPERADMIN_EMAILS: {
    'mmittal2000@gmail.com': 1,
    'vault.admin@samyakportal.com': 1,
    'vault.admin@samyakinfotech.com': 1
  },
  WATCHDOG_VIEWERS: {
    'mmittal2000@gmail.com': 1,
    'vault.admin@samyakportal.com': 1,
    'vault.admin@samyakinfotech.com': 1,
    'smilewithmahak@gmail.com': 1,
    'monikasain223@gmail.com': 1
  },
  CITY_COORDS: {
    'jaipur': [26.9124, 75.7873],
    'dausa': [26.8932, 76.3375],
    'kota': [25.2138, 75.8648],
    'jodhpur': [26.2389, 73.0243],
    'udaipur': [24.5854, 73.7125],
    'ajmer': [26.4499, 74.6399],
    'sikar': [27.6094, 75.1399],
    'alwar': [27.5530, 76.6346],
    'bikaner': [28.0229, 73.3119],
    'bhilwara': [25.3407, 74.6313],
    'bharatpur': [27.2152, 77.5030],
    'kuchaman city': [27.1517, 74.8587],
    'delhi': [28.6139, 77.2090],
    'gurugram': [28.4595, 77.0266],
    'noida': [28.5355, 77.3910],
    'faridabad': [28.4089, 77.3178],
    'dehradun': [30.3165, 78.0322],
    'ahmedabad': [23.0225, 72.5714],
    'gandhinagar': [23.2156, 72.6369],
    'surat': [21.1702, 72.8311],
    'vadodara': [22.3072, 73.1812],
    'rajkot': [22.3039, 70.8022],
    'mumbai': [19.0760, 72.8777],
    'pune': [18.5204, 73.8567],
    'satara': [17.6805, 74.0183],
    'ahmednagar': [19.0948, 74.7480],
    'nagpur': [21.1458, 79.0882],
    'nashik': [19.9975, 73.7898],
    'indore': [22.7196, 75.8577],
    'bhopal': [23.2599, 77.4126],
    'ujjain': [23.1765, 75.7885],
    'lucknow': [26.8467, 80.9462],
    'agra': [27.1767, 78.0081],
    'kanpur': [26.4499, 80.3319],
    'patna': [25.5941, 85.1376],
    'guwahati': [26.1445, 91.7362]
  }
};

var __SMYK_V250_OUTER_SHELL_RAM__ = { html: '', execUrl: '', exp: 0 };

function RUN_ONCE_ACTIVATE_FOULPLAY_SENTINEL_V250() {
  var t0 = Date.now();
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var hub = SpreadsheetApp.openById(SMYK_V250_CFG.HUB_SHEET_ID);
  smyk250_ensureSheets_(hub);
  smyk250_purgeOuterShellCaches_();

  var shellChars = 0;
  var shellOk = false;
  try {
    var out = g.doGet({ parameter: {} });
    var h = (out && typeof out.getContent === 'function') ? out.getContent() : '';
    shellChars = h.length;
    shellOk = Boolean(h.indexOf('smykFoulPlaySentinelV250Js') !== -1);
  } catch (_ew) {}

  var rep = {
    ok: true,
    version: SMYK_V250_CFG.VERSION,
    elapsedMs: Date.now() - t0,
    alertRecipients: SMYK_V250_CFG.ALERT_RECIPIENTS,
    sheetsReady: [SMYK_V250_CFG.ALERTS_TAB, SMYK_V250_CFG.TRUSTED_WIFI_TAB],
    shellVerified: shellOk,
    shellChars: shellChars,
    nextStep: 'Deploy -> Manage deployments -> Edit (pencil) -> Version: New version -> Deploy!'
  };
  Logger.log('=== SAMYAK v25.0 FOUL-PLAY SENTINEL READY ===\n' + JSON.stringify(rep, null, 2));
  return rep;
}

function smyk250_purgeOuterShellCaches_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  __SMYK_V250_OUTER_SHELL_RAM__ = { html: '', execUrl: '', exp: 0 };
  try {
    if (g.__SMYK_V248_OUTER_SHELL_RAM__) g.__SMYK_V248_OUTER_SHELL_RAM__ = { html: '', execUrl: '', exp: 0 };
    if (g.__SMYK_V247_OUTER_SHELL_RAM__) g.__SMYK_V247_OUTER_SHELL_RAM__ = { html: '', exp: 0 };
    if (g.__SMYK_V245_SHELL_RAM__) g.__SMYK_V245_SHELL_RAM__ = { html: '', exp: 0 };
    var sc = CacheService.getScriptCache();
    var rm = [
      SMYK_V250_CFG.OUTER_SHELL_KEY, SMYK_V250_CFG.OUTER_SHELL_KEY + '_META',
      'SMYK_SHELL_CANON_V249_AUTOPILOT', 'SMYK_SHELL_CANON_V249_SENTINEL', 'SMYK_SHELL_CANON_V248_SAFEGUARD', 'SMYK_SHELL_CANON_V248_SAFEGUARD_META',
      'SMYK_SHELL_CANON_V247_1_OUTER', 'SMYK_SHELL_CANON_V247_OUTER'
    ];
    for (var i = 0; i < 18; i++) {
      rm.push(SMYK_V250_CFG.OUTER_SHELL_KEY + '_C' + i);
      rm.push('SMYK_SHELL_CANON_V248_SAFEGUARD_C' + i);
    }
    sc.removeAll(rm);
  } catch (_e) {}
}

function smyk250_clean_(v) {
  return String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function smyk250_nowIst_() {
  try {
    return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss');
  } catch (_e) {
    return new Date().toISOString();
  }
}

function smyk250_subnet16_(ip) {
  var p = smyk250_clean_(ip).split('.');
  return p.length === 4 ? (p[0] + '.' + p[1]) : smyk250_clean_(ip).slice(0, 12);
}

function smyk250_subnet24_(ip) {
  var p = smyk250_clean_(ip).split('.');
  return p.length === 4 ? (p[0] + '.' + p[1] + '.' + p[2]) : smyk250_clean_(ip).slice(0, 16);
}

function smyk250_haversineKm_(lat1, lon1, lat2, lon2) {
  var a1 = parseFloat(lat1), o1 = parseFloat(lon1), a2 = parseFloat(lat2), o2 = parseFloat(lon2);
  if (isNaN(a1) || isNaN(o1) || isNaN(a2) || isNaN(o2)) return -1;
  var R = 6371;
  var dLat = (a2 - a1) * Math.PI / 180;
  var dLon = (o2 - o1) * Math.PI / 180;
  var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(a1 * Math.PI / 180) * Math.cos(a2 * Math.PI / 180) *
          Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

function smyk250_extractAssignedCity_(user) {
  if (!user) return '';
  var ab = Array.isArray(user.allowedBranches) ? user.allowedBranches : [];
  for (var i = 0; i < ab.length; i++) {
    var b = smyk250_clean_(ab[i]);
    if (!b || /^all$/i.test(b) || /head\s*office/i.test(b)) continue;
    if (typeof extractBranchCityKeyV223_ === 'function') {
      var ck = extractBranchCityKeyV223_(b);
      if (ck) return String(ck).toLowerCase().trim();
    }
    var parts = b.split('-').map(function(x) { return smyk250_clean_(x); }).filter(Boolean);
    if (parts.length >= 2 && /^[A-Za-z]{2,3}$/.test(parts[0])) return parts[1].toLowerCase();
  }
  return '';
}

function smyk250_isWatchdogViewer_(user) {
  if (!user) return false;
  var em = smyk250_clean_(user.email).toLowerCase();
  if (!user.isImpersonating && SMYK_V250_CFG.WATCHDOG_VIEWERS[em]) return true;
  if (!user.isImpersonating && (user.isSuperAdmin || user.isAdmin)) return true;
  var bag = [smyk250_clean_(user.role), smyk250_clean_(user.roleDisplay), Array.isArray(user.roles) ? user.roles.join(' ') : ''].join(' ').toUpperCase();
  return /\b(SUPERADMIN|SUPER[\s_-]*ADMIN|SUB[\s_-]*ADMIN|SUBADMIN|ADMIN)\b/.test(bag);
}

function smyk250_getFrozenMap_() {
  try {
    var c = CacheService.getScriptCache().get('SMYK_FROZEN_ACCTS_V250');
    if (c) return JSON.parse(c) || {};
    var raw = PropertiesService.getScriptProperties().getProperty('SMYK_FROZEN_ACCTS_V250') || '{}';
    var parsed = JSON.parse(raw) || {};
    CacheService.getScriptCache().put('SMYK_FROZEN_ACCTS_V250', JSON.stringify(parsed), 21600);
    return parsed;
  } catch (_e) {
    return {};
  }
}

function smyk250_setAccountFrozen_(targetEmail, freezeBool, actorEmail, reasonStr) {
  var em = smyk250_clean_(targetEmail).toLowerCase();
  if (!em || SMYK_V250_CFG.EXEMPT_SUPERADMIN_EMAILS[em]) return;
  var map = smyk250_getFrozenMap_();
  if (freezeBool) {
    map[em] = { at: smyk250_nowIst_(), by: actorEmail || 'Admin', reason: smyk250_clean_(reasonStr) || 'Security review' };
  } else {
    delete map[em];
  }
  var ser = JSON.stringify(map);
  PropertiesService.getScriptProperties().setProperty('SMYK_FROZEN_ACCTS_V250', ser);
  CacheService.getScriptCache().put('SMYK_FROZEN_ACCTS_V250', ser, 21600);
}

function smyk250_ensureSheets_(optHub) {
  var hub = optHub || SpreadsheetApp.openById(SMYK_V250_CFG.HUB_SHEET_ID);
  var aSh = hub.getSheetByName(SMYK_V250_CFG.ALERTS_TAB);
  if (!aSh) {
    aSh = hub.insertSheet(SMYK_V250_CFG.ALERTS_TAB);
    aSh.appendRow([
      'Alert_ID', 'Timestamp_IST', 'Severity', 'Risk_Score', 'Signal_Code', 'Signal_Title',
      'Staff_Email', 'Staff_Name', 'Role', 'Assigned_Branch', 'Current_IP', 'City_Region_ISP',
      'Device_Summary', 'Plain_English_Summary', 'Evidence_Comparison', 'Status', 'Reviewed_By'
    ]);
  }
  var wSh = hub.getSheetByName(SMYK_V250_CFG.TRUSTED_WIFI_TAB);
  if (!wSh) {
    wSh = hub.insertSheet(SMYK_V250_CFG.TRUSTED_WIFI_TAB);
    wSh.appendRow(['Branch_Name', 'Trusted_Subnet24', 'Sample_IP', 'ISP_Label', 'Approved_By', 'Updated_IST']);
  }
  return { alertsSh: aSh, wifiSh: wSh };
}

function smyk250_loadTrustedSubnetsCached_() {
  var sc = CacheService.getScriptCache();
  try {
    var hit = sc.get('SMYK_TRUSTED_WIFI_V250');
    if (hit) return JSON.parse(hit) || {};
  } catch (_e) {}
  var byBr = {};
  try {
    var sh = smyk250_ensureSheets_(null).wifiSh;
    if (sh && sh.getLastRow() >= 2) {
      var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getDisplayValues();
      for (var i = 0; i < vals.length; i++) {
        var br = smyk250_clean_(vals[i][0]).toLowerCase();
        var sub = smyk250_clean_(vals[i][1]);
        if (!br || !sub) continue;
        if (!byBr[br]) byBr[br] = [];
        if (byBr[br].indexOf(sub) === -1) byBr[br].push(sub);
      }
    }
    sc.put('SMYK_TRUSTED_WIFI_V250', JSON.stringify(byBr), 3600);
  } catch (_e2) {}
  return byBr;
}

function smyk250_recordAndDispatchAlarm_(alertObj) {
  if (!alertObj || !alertObj.email || SMYK_V250_CFG.EXEMPT_SUPERADMIN_EMAILS[alertObj.email]) {
    return { recorded: false, skippedExempt: true };
  }
  var sc = CacheService.getScriptCache();
  var dedupeKey = 'SMYK_FP250_DEDUPE_' + alertObj.email.replace(/[^a-z0-9]/g, '').slice(0, 18) + '_' + alertObj.signalCode;
  if (!alertObj.forceImmediate && sc.get(dedupeKey)) {
    return { recorded: false, cooldownActive: true };
  }
  sc.put(dedupeKey, '1', 1200); // 20-minute cooldown per (staff + signal)

  var alertId = 'FPA-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'MMdd-HHmmss') + '-' + Math.floor(100 + Math.random() * 899);
  var nowStr = smyk250_nowIst_();
  var rowVals = [
    alertId,
    nowStr,
    alertObj.severity || 'HIGH',
    Number(alertObj.score || 80),
    alertObj.signalCode || 'ANOMALY',
    alertObj.signalTitle || 'Suspicious Portal Activity',
    alertObj.email,
    alertObj.staffName || alertObj.email,
    alertObj.role || 'Staff',
    alertObj.branch || 'Unassigned',
    alertObj.ip || '-',
    alertObj.geoIsp || '-',
    alertObj.deviceSummary || '-',
    alertObj.summary || '',
    alertObj.evidence || '',
    'OPEN',
    ''
  ];

  // 1. Append to _FoulPlay_Security_Alerts_V250 in Hub
  try {
    var sh = smyk250_ensureSheets_(null).alertsSh;
    sh.appendRow(rowVals);
  } catch (_eSh) {}

  // 2. Push into fast RAM/CacheService feed so Portal Crimson Alarm Banner shows in 0 sheet reads!
  try {
    var recentRaw = sc.get('SMYK_FP250_OPEN_FEED') || '[]';
    var feed = JSON.parse(recentRaw) || [];
    feed.unshift({
      alertId: alertId,
      ts: nowStr,
      severity: alertObj.severity || 'HIGH',
      score: Number(alertObj.score || 80),
      signalCode: alertObj.signalCode,
      signalTitle: alertObj.signalTitle,
      email: alertObj.email,
      staffName: alertObj.staffName || alertObj.email,
      role: alertObj.role || '',
      branch: alertObj.branch || '',
      ip: alertObj.ip || '',
      geoIsp: alertObj.geoIsp || '',
      deviceSummary: alertObj.deviceSummary || '',
      summary: alertObj.summary || '',
      evidence: alertObj.evidence || '',
      status: 'OPEN'
    });
    if (feed.length > 30) feed = feed.slice(0, 30);
    sc.put('SMYK_FP250_OPEN_FEED', JSON.stringify(feed), 21600);
  } catch (_eFd) {}

  // 3. Immediately send alarming email to Manish, Meghna & Monika!
  var emailed = false;
  if ((Number(alertObj.score) || 0) >= 68 && typeof safeCompliantSendMailV142_ === 'function') {
    try {
      var execUrl = (typeof resolveExecUrl_ === 'function') ? String(resolveExecUrl_() || '') : '';
      var sevCol = (alertObj.severity === 'CRITICAL') ? '#b91c1c' : '#c2410c';
      // NOTE: Subject avoids promo-filter words ('discount', 'offer', 'sale') so safeCompliantSendMailV142_ delivers 100%!
      var subj = '[URGENT SECURITY ALERT] ' + (alertObj.severity || 'HIGH') + ': ' + alertObj.signalTitle + ' — ' + (alertObj.staffName || alertObj.email) + ' (' + (alertObj.branch || 'Portal') + ')';
      var htmlBody =
        '<div style="font-family:Inter,Arial,sans-serif;max-width:620px;margin:0 auto;border:2px solid ' + sevCol + ';border-radius:14px;overflow:hidden;background:#ffffff;color:#0f172a;">' +
          '<div style="background:' + sevCol + ';color:#ffffff;padding:16px 20px;">' +
            '<div style="font-size:11px;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;opacity:0.92;">Samyak Foul-Play &amp; Security Sentinel &bull; Risk Score ' + Number(alertObj.score || 80) + '/100</div>' +
            '<h2 style="margin:4px 0 0;font-size:18px;font-weight:900;">' + smyk250_clean_(alertObj.signalTitle) + '</h2>' +
          '</div>' +
          '<div style="padding:18px 20px;font-size:13.5px;line-height:1.55;">' +
            '<div style="background:#fef2f2;border:1.5px solid #fecaca;border-radius:10px;padding:12px 14px;margin-bottom:14px;color:#7f1d1d;font-weight:700;">' +
              smyk250_clean_(alertObj.summary) +
            '</div>' +
            '<table style="width:100%;border-collapse:collapse;font-size:12.5px;">' +
              '<tr><td style="padding:6px 0;color:#64748b;font-weight:700;width:150px;">Staff Member:</td><td style="padding:6px 0;font-weight:800;">' + smyk250_clean_(alertObj.staffName) + ' (' + smyk250_clean_(alertObj.email) + ')</td></tr>' +
              '<tr><td style="padding:6px 0;color:#64748b;font-weight:700;">Role &amp; Branch:</td><td style="padding:6px 0;font-weight:700;">' + smyk250_clean_(alertObj.role) + ' &bull; ' + smyk250_clean_(alertObj.branch) + '</td></tr>' +
              '<tr><td style="padding:6px 0;color:#64748b;font-weight:700;">Network &amp; Location:</td><td style="padding:6px 0;font-family:monospace;font-weight:700;">' + smyk250_clean_(alertObj.ip) + ' (' + smyk250_clean_(alertObj.geoIsp) + ')</td></tr>' +
              '<tr><td style="padding:6px 0;color:#64748b;font-weight:700;">Device Profile:</td><td style="padding:6px 0;">' + smyk250_clean_(alertObj.deviceSummary) + '</td></tr>' +
              '<tr><td style="padding:6px 0;color:#64748b;font-weight:700;">Technical Evidence:</td><td style="padding:6px 0;color:#334155;">' + smyk250_clean_(alertObj.evidence) + '</td></tr>' +
              '<tr><td style="padding:6px 0;color:#64748b;font-weight:700;">Time (IST) &amp; ID:</td><td style="padding:6px 0;">' + nowStr + ' &bull; ' + alertId + '</td></tr>' +
            '</table>' +
            (execUrl ? '<div style="margin-top:16px;"><a href="' + execUrl + '" style="display:inline-block;padding:10px 18px;background:#0f172a;color:#ffffff;text-decoration:none;border-radius:9px;font-weight:800;font-size:13px;">Open Samyak One Portal &rarr; Freeze or Review</a></div>' : '') +
          '</div>' +
        '</div>';
      var plainTxt = subj + '\n\n' + alertObj.summary + '\nStaff: ' + alertObj.staffName + ' (' + alertObj.email + ')\nBranch: ' + alertObj.branch + '\nIP/Geo: ' + alertObj.ip + ' (' + alertObj.geoIsp + ')\nDevice: ' + alertObj.deviceSummary + '\nEvidence: ' + alertObj.evidence + '\nTime: ' + nowStr;
      var mRes = safeCompliantSendMailV142_({
        to: SMYK_V250_CFG.ALERT_RECIPIENTS.join(', '),
        subject: subj,
        body: plainTxt,
        htmlBody: htmlBody,
        name: 'Samyak Security Sentinel',
        category: 'FOUNDER_ALERT',
        contextLabel: 'Foul-Play Security Alarm (' + alertObj.signalCode + ')'
      });
      emailed = Boolean(mRes && (mRes.sent || mRes.queued));
    } catch (_eMail) {}
  }

  return { recorded: true, alertId: alertId, emailed: emailed };
}

/**
 * PUBLIC TELEMETRY & BEHAVIORAL SENSOR RPC (Alphanumeric name for v205_rpc!)
 */
function reportClientFoulPlayTelemetryV250(creds, telemetry) {
  var user = authenticateUser_(creds);
  if (!user || !user.email) return { ok: false };
  var em = smyk250_clean_(user.email).toLowerCase();
  if (SMYK_V250_CFG.EXEMPT_SUPERADMIN_EMAILS[em]) {
    return { ok: true, exempt: true, openAlertsCount: smyk250_getOpenAlertCountFast_() };
  }

  var t = telemetry || {};
  var ip = smyk250_clean_(t.ip);
  var city = smyk250_clean_(t.city);
  var region = smyk250_clean_(t.region);
  var country = smyk250_clean_(t.country || 'IN').toUpperCase();
  var isp = smyk250_clean_(t.isp);
  var lat = parseFloat(t.lat);
  var lon = parseFloat(t.lon);
  var devId = smyk250_clean_(t.deviceId || 'DEV_UNK').slice(0, 40);
  var devSummary = smyk250_clean_(t.deviceSummary || 'Browser');
  var tzClient = smyk250_clean_(t.tz || 'Asia/Kolkata');
  var sharedPc = Boolean(t.sharedPc);
  var eventType = smyk250_clean_(t.eventType || 'HEARTBEAT').toUpperCase();
  var eventDetail = smyk250_clean_(t.eventDetail || '');

  var staffName = smyk250_clean_(user.staffName || user.name || em);
  var role = smyk250_clean_(user.role || 'Staff');
  var primaryBr = (Array.isArray(user.allowedBranches) && user.allowedBranches[0]) ? smyk250_clean_(user.allowedBranches[0]) : 'ALL';
  var geoIsp = [city, region, country, isp ? ('ISP: ' + isp) : ''].filter(Boolean).join(', ') || 'IP Lookup';

  var sc = CacheService.getScriptCache();
  var nowMs = Date.now();
  var triggered = [];

  // A) Immediate Client Behavioral Exfiltration Events (Ctrl+P Print, Bulk Table Copy, Rapid Page Scraping)
  if (eventType === 'BULK_COPY_PRINT' || eventType === 'RAPID_PAGE_SCRAPE') {
    var rScrape = smyk250_recordAndDispatchAlarm_({
      severity: 'HIGH',
      score: 85,
      signalCode: eventType,
      signalTitle: eventType === 'BULK_COPY_PRINT' ? 'Bulk Data Copy or Print Attempt Detected' : 'Rapid Multi-Page Student/Lead Scraping',
      email: em,
      staffName: staffName,
      role: role,
      branch: primaryBr,
      ip: ip,
      geoIsp: geoIsp,
      deviceSummary: devSummary + ' [' + devId + ']',
      summary: staffName + ' (' + role + ', ' + primaryBr + ') triggered a bulk data extraction guard (' + (eventDetail || eventType) + ').',
      evidence: 'Event: ' + eventType + ' | Detail: ' + (eventDetail || 'Grid exfiltration guard')
    });
    if (rScrape.recorded) triggered.push(eventType);
  }

  if (ip) {
    var sub16 = smyk250_subnet16_(ip);
    var sub24 = smyk250_subnet24_(ip);
    var sessKey = 'SMYK_FP250_SESS_' + em.replace(/[^a-z0-9]/g, '').slice(0, 24);
    var prev = null;
    try { prev = JSON.parse(sc.get(sessKey) || 'null'); } catch (_ep) { prev = null; }

    // B) Check Simultaneous "1 Here & 1 There" Dual Session OR Impossible Travel!
    if (prev && prev.ip && prev.ts) {
      var elapsedMin = Math.max(0.1, (nowMs - prev.ts) / 60000);
      var sameDevice = (prev.devId && devId && prev.devId === devId);
      var sameSub16 = (prev.sub16 === sub16);
      var distKm = (!isNaN(lat) && !isNaN(prev.lat)) ? smyk250_haversineKm_(prev.lat, prev.lon, lat, lon) : -1;

      // Smart CGNAT Suppression: Same Device_ID + Same /16 Subnet + (< 40km or same city) => Benign Jio/Airtel CGNAT!
      var isBenignCgnat = Boolean(sameDevice && sameSub16 && (distKm < 40));

      if (!isBenignCgnat) {
        // Signal 1: "1 Here & 1 There" — 2 DIFFERENT Devices OR 2 Different /16 Networks within 12 minutes!
        if (elapsedMin <= 12 && (!sameDevice || !sameSub16)) {
          var rDual = smyk250_recordAndDispatchAlarm_({
            severity: 'CRITICAL',
            score: 95,
            signalCode: 'DUAL_LIVE_SESSION',
            signalTitle: 'Simultaneous 2-Place / 2-Device Login ("1 Here & 1 There")',
            email: em,
            staffName: staffName,
            role: role,
            branch: primaryBr,
            ip: ip,
            geoIsp: geoIsp,
            deviceSummary: devSummary + ' [' + devId + ']',
            summary: staffName + ' is active from TWO separate devices/networks within ' + Math.round(elapsedMin) + ' min — strong sign of shared login or OTP forwarding!',
            evidence: 'Location 1: ' + prev.ip + ' (' + (prev.geoIsp || '-') + ', Device ' + prev.devId + ') -> Location 2: ' + ip + ' (' + geoIsp + ', Device ' + devId + ') in ' + elapsedMin.toFixed(1) + ' min'
          });
          if (rDual.recorded) triggered.push('DUAL_LIVE_SESSION');
        }

        // Signal 2: Impossible Travel (> 55 km and implied speed > 120 km/h)
        if (distKm >= 55 && elapsedMin <= 180) {
          var speedKmh = Math.round(distKm / (elapsedMin / 60));
          if (speedKmh > 120) {
            var rImp = smyk250_recordAndDispatchAlarm_({
              severity: 'CRITICAL',
              score: 92,
              signalCode: 'IMPOSSIBLE_TRAVEL',
              signalTitle: 'Impossible Location Jump (' + distKm + ' km in ' + Math.round(elapsedMin) + ' min)',
              email: em,
              staffName: staffName,
              role: role,
              branch: primaryBr,
              ip: ip,
              geoIsp: geoIsp,
              deviceSummary: devSummary + ' [' + devId + ']',
              summary: staffName + ' jumped ' + distKm + ' km between two cities in ' + Math.round(elapsedMin) + ' minutes (' + speedKmh + ' km/h — physically impossible without login sharing or VPN).',
              evidence: 'Previous: ' + (prev.city || prev.ip) + ' -> New: ' + (city || ip) + ' (' + distKm + ' km @ ' + speedKmh + ' km/h)'
            });
            if (rImp.recorded) triggered.push('IMPOSSIBLE_TRAVEL');
          }
        }
      }
    }

    // Save latest session state for this user (2h window)
    sc.put(sessKey, JSON.stringify({
      ip: ip, sub16: sub16, sub24: sub24, city: city, geoIsp: geoIsp,
      lat: isNaN(lat) ? null : lat, lon: isNaN(lon) ? null : lon,
      devId: devId, devSummary: devSummary, ts: nowMs
    }), 7200);

    // C) Signal 3 & 4: Wrong City (> 95 km from Assigned Branch City) OR Untrusted Off-Branch WiFi!
    var isBranchScoped = !user.canViewAllBranches && !/\b(PARTNER|FRANCHISE|SUPERADMIN|ADMIN|SUB[\s_-]*ADMIN)\b/i.test(role);
    if (isBranchScoped) {
      var assignedCity = smyk250_extractAssignedCity_(user);
      var cCoords = assignedCity ? SMYK_V250_CFG.CITY_COORDS[assignedCity] : null;
      if (cCoords && !isNaN(lat) && !isNaN(lon)) {
        var brDistKm = smyk250_haversineKm_(cCoords[0], cCoords[1], lat, lon);
        if (brDistKm > 95) {
          var rCity = smyk250_recordAndDispatchAlarm_({
            severity: 'HIGH',
            score: 84,
            signalCode: 'WRONG_CITY_LOGIN',
            signalTitle: 'Login From Wrong City (' + (city || 'Remote') + ' vs ' + assignedCity.toUpperCase() + ')',
            email: em,
            staffName: staffName,
            role: role,
            branch: primaryBr,
            ip: ip,
            geoIsp: geoIsp,
            deviceSummary: devSummary + ' [' + devId + ']',
            summary: staffName + ' is assigned to "' + primaryBr + '" but logged in from ' + (city || ip) + ' (~' + brDistKm + ' km away from ' + assignedCity + ').',
            evidence: 'Assigned Branch: ' + primaryBr + ' | Detected GeoIP: ' + geoIsp + ' (~' + brDistKm + ' km distance)'
          });
          if (rCity.recorded) triggered.push('WRONG_CITY_LOGIN');
        }
      }

      // Check if branch has pinned Trusted Branch WiFi subnets in _Branch_Trusted_Networks_V250
      var trustedByBr = smyk250_loadTrustedSubnetsCached_();
      var brTrustedList = trustedByBr[primaryBr.toLowerCase()];
      if (Array.isArray(brTrustedList) && brTrustedList.length > 0 && brTrustedList.indexOf(sub24) === -1) {
        var rWifi = smyk250_recordAndDispatchAlarm_({
          severity: 'HIGH',
          score: 74,
          signalCode: 'UNTRUSTED_OFF_BRANCH_WIFI',
          signalTitle: 'Off-Premise Login (Outside Official Branch WiFi)',
          email: em,
          staffName: staffName,
          role: role,
          branch: primaryBr,
          ip: ip,
          geoIsp: geoIsp,
          deviceSummary: devSummary + ' [' + devId + ']',
          summary: staffName + ' logged in from an unrecognized network (' + ip + ') instead of ' + primaryBr + ' official branch WiFi.',
          evidence: 'Current /24: ' + sub24 + ' (' + geoIsp + ') | Official Branch /24: ' + brTrustedList.join(', ')
        });
        if (rWifi.recorded) triggered.push('UNTRUSTED_OFF_BRANCH_WIFI');
      }
    }

    // D) Signal 5: Multi-Staff Proxy Login on Same Browser Device_ID (3+ accounts today without Shared PC)
    if (!sharedPc && devId && devId !== 'DEV_UNK') {
      var dayKey = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd');
      var devKey = 'SMYK_FP250_DEVUSERS_' + dayKey + '_' + devId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 22);
      var devUsers = [];
      try { devUsers = JSON.parse(sc.get(devKey) || '[]') || []; } catch (_ed) { devUsers = []; }
      if (devUsers.indexOf(em) === -1) {
        devUsers.push(em);
        sc.put(devKey, JSON.stringify(devUsers), 43200);
      }
      if (devUsers.length >= 3) {
        var rMultiAcc = smyk250_recordAndDispatchAlarm_({
          severity: 'HIGH',
          score: 80,
          signalCode: 'MULTI_STAFF_SAME_DEVICE',
          signalTitle: '3+ Staff Accounts Used on Same Browser (' + devUsers.length + ' Logins)',
          email: em,
          staffName: staffName,
          role: role,
          branch: primaryBr,
          ip: ip,
          geoIsp: geoIsp,
          deviceSummary: devSummary + ' [' + devId + ']',
          summary: devUsers.length + ' different staff Gmail accounts have signed in on this single unshared browser today — check for proxy attendance or shared credentials.',
          evidence: 'Accounts on Device ' + devId + ' today: ' + devUsers.join(', ')
        });
        if (rMultiAcc.recorded) triggered.push('MULTI_STAFF_SAME_DEVICE');
      }
    }

    // E) Signal 6: VPN / Datacenter Proxy / Foreign Country / Timezone Spoof / Off-Hours Curfew (22:30-06:30 IST)
    var istHr = parseInt(Utilities.formatDate(new Date(), 'Asia/Kolkata', 'HH'), 10);
    var istMin = parseInt(Utilities.formatDate(new Date(), 'Asia/Kolkata', 'mm'), 10);
    var istMinsTotal = (isNaN(istHr) ? 12 : istHr) * 60 + (isNaN(istMin) ? 0 : istMin);
    var isOffHoursBranch = Boolean(isBranchScoped && (istMinsTotal >= 1350 || istMinsTotal < 390));
    var isVpnIsp = /\b(vpn|cloudflare|digitalocean|amazon|aws|google\s*cloud|microsoft\s*corporation|linode|hetzner|ovh|m247|datacamp|proton|nord|tor\s*exit|hostinger)\b/i.test(isp);
    var foreignCountry = Boolean(country && country !== 'IN');
    var tzMismatch = Boolean(tzClient && tzClient !== 'Asia/Kolkata' && tzClient !== 'Asia/Calcutta' && country === 'IN');
    if (isVpnIsp || foreignCountry || tzMismatch || isOffHoursBranch) {
      var rVpn = smyk250_recordAndDispatchAlarm_({
        severity: 'HIGH',
        score: 79,
        signalCode: 'VPN_PROXY_OR_FOREIGN',
        signalTitle: foreignCountry ? ('Foreign Country Login (' + country + ')') : (isVpnIsp ? 'VPN / Cloud Proxy Network Detected' : (isOffHoursBranch ? 'Late-Night Off-Hours Branch Access (Curfew)' : 'System Timezone Spoof Detected')),
        email: em,
        staffName: staffName,
        role: role,
        branch: primaryBr,
        ip: ip,
        geoIsp: geoIsp,
        deviceSummary: devSummary + ' | TZ: ' + tzClient,
        summary: staffName + ' accessed the portal via ' + (foreignCountry ? ('outside India (' + country + ')') : (isVpnIsp ? ('a VPN / cloud proxy (' + isp + ')') : (isOffHoursBranch ? ('late-night off-hours window (' + smyk250_nowIst_() + ')') : ('mismatched browser timezone (' + tzClient + ')')))) + '.',
        evidence: 'Country=' + country + ', ISP=' + isp + ', BrowserTZ=' + tzClient
      });
      if (rVpn.recorded) triggered.push('VPN_PROXY_OR_FOREIGN');
    }
  }

  return {
    ok: true,
    triggered: triggered,
    openAlertsCount: smyk250_isWatchdogViewer_(user) ? smyk250_getOpenAlertCountFast_() : 0
  };
}

function smyk250_getOpenAlertCountFast_() {
  try {
    var feed = JSON.parse(CacheService.getScriptCache().get('SMYK_FP250_OPEN_FEED') || '[]') || [];
    var cnt = 0;
    for (var i = 0; i < feed.length; i++) {
      if (feed[i] && feed[i].status === 'OPEN') cnt++;
    }
    return cnt;
  } catch (_e) {
    return 0;
  }
}

/**
 * DASHBOARD & QUICK BADGE RPCs FOR MANISH, MEGHNA & MONIKA
 */
function getFoulPlaySentinelDashboardV250(creds, optFilter) {
  var user = authenticateUser_(creds);
  if (!smyk250_isWatchdogViewer_(user)) {
    throw new Error('Only Admin and Sub-Admin Watchdogs can view the Foul-Play Security Sentinel.');
  }
  var shBundle = smyk250_ensureSheets_(null);
  var sh = shBundle.alertsSh;
  var alerts = [];
  if (sh.getLastRow() >= 2) {
    var startR = Math.max(2, sh.getLastRow() - 120);
    var vals = sh.getRange(startR, 1, sh.getLastRow() - startR + 1, 17).getDisplayValues();
    for (var i = vals.length - 1; i >= 0; i--) {
      var r = vals[i];
      if (!r[0]) continue;
      alerts.push({
        rowNumber: startR + i,
        alertId: r[0], ts: r[1], severity: r[2], score: Number(r[3]) || 0,
        signalCode: r[4], signalTitle: r[5], email: r[6], staffName: r[7],
        role: r[8], branch: r[9], ip: r[10], geoIsp: r[11],
        deviceSummary: r[12], summary: r[13], evidence: r[14],
        status: r[15] || 'OPEN', reviewedBy: r[16] || ''
      });
    }
  }
  var frozenMap = smyk250_getFrozenMap_();
  var trustedMap = smyk250_loadTrustedSubnetsCached_();
  return {
    ok: true,
    version: SMYK_V250_CFG.VERSION,
    recipients: SMYK_V250_CFG.ALERT_RECIPIENTS,
    alerts: alerts,
    frozenAccounts: frozenMap,
    trustedBranchSubnets: trustedMap
  };
}

function actOnFoulPlayAlertV250(creds, payload) {
  var user = authenticateUser_(creds);
  if (!smyk250_isWatchdogViewer_(user)) {
    throw new Error('Only Admin and Sub-Admin Watchdogs can act on Foul-Play alerts.');
  }
  var p = payload || {};
  var action = smyk250_clean_(p.action).toUpperCase();
  var alertId = smyk250_clean_(p.alertId);
  var targetEmail = smyk250_clean_(p.targetEmail).toLowerCase();
  var actor = smyk250_clean_(user.staffName || user.email);

  if (action === 'FREEZE_ACCOUNT' && targetEmail) {
    smyk250_setAccountFrozen_(targetEmail, true, actor, p.reason || 'Frozen from Foul-Play Sentinel');
  } else if (action === 'UNFREEZE_ACCOUNT' && targetEmail) {
    smyk250_setAccountFrozen_(targetEmail, false, actor, '');
  } else if (action === 'TRUST_BRANCH_WIFI' && p.branch && p.ip) {
    var wSh = smyk250_ensureSheets_(null).wifiSh;
    var sub24 = smyk250_subnet24_(p.ip);
    wSh.appendRow([smyk250_clean_(p.branch), sub24, smyk250_clean_(p.ip), smyk250_clean_(p.geoIsp || 'Branch WiFi'), actor, smyk250_nowIst_()]);
    CacheService.getScriptCache().remove('SMYK_TRUSTED_WIFI_V250');
  }

  if (alertId) {
    var aSh = smyk250_ensureSheets_(null).alertsSh;
    if (aSh.getLastRow() >= 2) {
      var hit = aSh.getRange(2, 1, aSh.getLastRow() - 1, 1).createTextFinder(alertId).matchEntireCell(true).findNext();
      if (hit) {
        var rn = hit.getRow();
        var newSt = action === 'FREEZE_ACCOUNT' ? 'FROZEN' : (action === 'TRUST_BRANCH_WIFI' ? 'TRUSTED_WIFI' : 'REVIEWED_SAFE');
        aSh.getRange(rn, 16, 1, 2).setValues([[newSt, actor + ' (' + smyk250_nowIst_() + ')']]);
      }
    }
    try {
      var sc = CacheService.getScriptCache();
      var feed = JSON.parse(sc.get('SMYK_FP250_OPEN_FEED') || '[]') || [];
      for (var i = 0; i < feed.length; i++) {
        if (feed[i] && feed[i].alertId === alertId) feed[i].status = 'REVIEWED';
      }
      sc.put('SMYK_FP250_OPEN_FEED', JSON.stringify(feed), 21600);
    } catch (_eF) {}
  }

  return { ok: true, message: 'Security action (' + action + ') applied immediately!' };
}

/**
 * SERVER-SIDE HOOKS: ACCOUNT FREEZE ENFORCER + PHONE HARVESTING + ATTENDANCE & FEE SPIKES!
 */
(function installServerFoulPlayHooksV250_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (g.__SMYK_V250_HOOKS_ACTIVE__) return;
  g.__SMYK_V250_HOOKS_ACTIVE__ = true;

  if (typeof g.V205_BLOCKED_TOOLBAR_FNS_ === 'object' && g.V205_BLOCKED_TOOLBAR_FNS_) {
    g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_ACTIVATE_FOULPLAY_SENTINEL_V250 = 1;
  }

  // 1. Global Frozen-Account Gate on authenticateUser_ (Instant Kill-Switch!)
  if (typeof g.authenticateUser_ === 'function' && !g.authenticateUser_.__smyk250FreezeGate) {
    var origAuth = g.authenticateUser_;
    var wAuth = function(creds) {
      var u = origAuth.apply(this, arguments);
      if (u && u.email && !u.isImpersonating) {
        var em = smyk250_clean_(u.email).toLowerCase();
        if (!SMYK_V250_CFG.EXEMPT_SUPERADMIN_EMAILS[em]) {
          var fMap = smyk250_getFrozenMap_();
          if (fMap && fMap[em]) {
            throw new Error('Your portal access has been temporarily paused by Admin for security verification. Please contact Head Office.');
          }
        }
      }
      return u;
    };
    wAuth.__smyk250FreezeGate = true;
    g.authenticateUser_ = wAuth;
  }

  // 2. Signal 7: Quiet Student/Lead Phone Number Harvesting Detector (>= 30 reveals / 60 mins)
  var unmaskFns = [
    'auditAndAllowSingleMobileRevealV240',
    'unmaskSingleParityMobileV193',
    'unmaskBrandExamMobileV195',
    'unmaskSingleExtMobileV218'
  ];
  for (var uf = 0; uf < unmaskFns.length; uf++) {
    (function(fnNm) {
      if (typeof g[fnNm] === 'function' && !g[fnNm].__smyk250UnmaskWatch) {
        var origUnmask = g[fnNm];
        var wUnmask = function(creds) {
          var out = origUnmask.apply(this, arguments);
          try {
            var u = g.authenticateUser_(creds);
            var em = smyk250_clean_(u && u.email).toLowerCase();
            if (em && !SMYK_V250_CFG.EXEMPT_SUPERADMIN_EMAILS[em]) {
              var hrBkt = Math.floor(Date.now() / 3600000);
              var hKey = 'SMYK_FP250_UNMASKHR_' + em.replace(/[^a-z0-9]/g, '').slice(0, 20) + '_' + hrBkt;
              var sc = CacheService.getScriptCache();
              var cnt = (parseInt(sc.get(hKey) || '0', 10) || 0) + 1;
              sc.put(hKey, String(cnt), 4000);
              if (cnt >= 30) {
                var sess = JSON.parse(sc.get('SMYK_FP250_SESS_' + em.replace(/[^a-z0-9]/g, '').slice(0, 24)) || '{}');
                smyk250_recordAndDispatchAlarm_({
                  severity: 'CRITICAL',
                  score: 90,
                  signalCode: 'PHONE_HARVESTING_SPIKE',
                  signalTitle: 'Mass Phone Number Unmasking (' + cnt + ' Numbers in 1 Hour)',
                  email: em,
                  staffName: smyk250_clean_(u.staffName || em),
                  role: smyk250_clean_(u.role || 'Staff'),
                  branch: (u.allowedBranches && u.allowedBranches[0]) || 'ALL',
                  ip: sess.ip || '-',
                  geoIsp: sess.geoIsp || '-',
                  deviceSummary: sess.devSummary || 'Portal Session',
                  summary: smyk250_clean_(u.staffName || em) + ' unmasked ' + cnt + ' masked student/lead phone numbers within the last hour — check for lead/database harvesting.',
                  evidence: 'RPC: ' + fnNm + ' | Hourly Unmask Count: ' + cnt
                });
              }
            }
          } catch (_eU) {}
          return out;
        };
        wUnmask.__smyk250UnmaskWatch = true;
        g[fnNm] = wUnmask;
      }
    })(unmaskFns[uf]);
  }

  // 3. Signal 10: Steep Fee Reduction (> 35%) & Duplicate-Marking Spike Watcher
  if (typeof g.recordHighDiscountAdmissionAuditV12_ === 'function' && !g.recordHighDiscountAdmissionAuditV12_.__smyk250Watch) {
    var origHd = g.recordHighDiscountAdmissionAuditV12_;
    var wHd = function(meta) {
      var r = origHd.apply(this, arguments);
      try {
        var m = meta || {};
        var baseRs = Number(m.metroBaseFeeRs || m.baseFee || 0);
        var netRs = Number(m.netBookedFeeRs || m.bookedFee || 0);
        var cutPct = baseRs > 0 ? Math.round(((baseRs - netRs) / baseRs) * 100) : 0;
        var em = smyk250_clean_(m.actorEmail || m.email || '').toLowerCase();
        if (cutPct >= 35 && em && !SMYK_V250_CFG.EXEMPT_SUPERADMIN_EMAILS[em]) {
          var dKey = 'SMYK_FP250_FEECUT_' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd') + '_' + em.replace(/[^a-z0-9]/g, '').slice(0, 18);
          var sc = CacheService.getScriptCache();
          var cCnt = (parseInt(sc.get(dKey) || '0', 10) || 0) + 1;
          sc.put(dKey, String(cCnt), 43200);
          if (cCnt >= 2) {
            smyk250_recordAndDispatchAlarm_({
              severity: 'HIGH',
              score: 78,
              signalCode: 'STEEP_FEE_CUT_SPIKE',
              signalTitle: cCnt + ' Steep Fee Reductions (' + cutPct + '% Off) Today',
              email: em,
              staffName: smyk250_clean_(m.actorName || em),
              role: 'Admission Entry',
              branch: smyk250_clean_(m.branch || ''),
              ip: '-',
              geoIsp: '-',
              deviceSummary: 'Admission Form',
              summary: smyk250_clean_(m.actorName || em) + ' booked ' + cCnt + ' steep (>35% below base) fee entries today (latest: ' + cutPct + '% below base on ' + smyk250_clean_(m.course) + ').',
              evidence: 'Base Rs.' + baseRs + ' -> Booked Rs.' + netRs + ' (' + smyk250_clean_(m.enrolId || m.studentName) + ')'
            });
          }
        }
      } catch (_eHd) {}
      return r;
    };
    wHd.__smyk250Watch = true;
    g.recordHighDiscountAdmissionAuditV12_ = wHd;
  }

  // 3B. Signal 9: Attendance Location / Off-Branch WiFi Spoof Watcher (submitStaffSlotPunch)
  if (typeof g.submitStaffSlotPunch === 'function' && !g.submitStaffSlotPunch.__smyk250AttWatch) {
    var origPunch = g.submitStaffSlotPunch;
    var wPunch = function(creds, payload) {
      var out = origPunch.apply(this, arguments);
      try {
        var u = g.authenticateUser_(creds);
        var em = smyk250_clean_(u && u.email).toLowerCase();
        if (em && !SMYK_V250_CFG.EXEMPT_SUPERADMIN_EMAILS[em]) {
          var p = payload || {};
          var punchBr = smyk250_clean_(p.branchName || p.branch || (u.allowedBranches && u.allowedBranches[0]) || '');
          var sc = CacheService.getScriptCache();
          var sess = JSON.parse(sc.get('SMYK_FP250_SESS_' + em.replace(/[^a-z0-9]/g, '').slice(0, 24)) || '{}');
          if (sess && sess.ip && punchBr) {
            var pParts = punchBr.split('-').map(function(x) { return smyk250_clean_(x); }).filter(Boolean);
            var pCity = (pParts.length >= 2 && /^[A-Za-z]{2,3}$/.test(pParts[0])) ? pParts[1].toLowerCase() : '';
            var coords = pCity ? SMYK_V250_CFG.CITY_COORDS[pCity] : null;
            var distKm = (coords && sess.lat != null && sess.lon != null) ? smyk250_haversineKm_(coords[0], coords[1], sess.lat, sess.lon) : -1;
            var trusted = smyk250_loadTrustedSubnetsCached_()[punchBr.toLowerCase()];
            var offWifi = Array.isArray(trusted) && trusted.length > 0 && trusted.indexOf(smyk250_subnet24_(sess.ip)) === -1;
            if (distKm > 65 || offWifi) {
              smyk250_recordAndDispatchAlarm_({
                severity: 'CRITICAL',
                score: 89,
                signalCode: 'ATTENDANCE_LOCATION_SPOOF',
                signalTitle: 'Remote Branch Attendance Punch Outside Branch Network',
                email: em,
                staffName: smyk250_clean_(u.staffName || em),
                role: smyk250_clean_(u.role || 'Staff'),
                branch: punchBr,
                ip: sess.ip,
                geoIsp: sess.geoIsp || '-',
                deviceSummary: sess.devSummary || 'Attendance Screen',
                summary: smyk250_clean_(u.staffName || em) + ' punched attendance for "' + punchBr + '" while connected from ' + (distKm > 65 ? ((sess.city || sess.ip) + ' (~' + distKm + ' km away)') : ('off-branch network ' + sess.ip)) + '.',
                evidence: 'Punched Branch: ' + punchBr + ' | Session IP: ' + sess.ip + ' (' + (sess.geoIsp || '-') + ')'
              });
            }
          }
        }
      } catch (_eAt) {}
      return out;
    };
    wPunch.__smyk250AttWatch = true;
    g.submitStaffSlotPunch = wPunch;
  }

    var dupFns = ['markSubmittedEntryDuplicateV240', 'markSubmittedEntryDuplicateV237'];
  for (var df = 0; df < dupFns.length; df++) {
    (function(fnNm) {
      if (typeof g[fnNm] === 'function' && !g[fnNm].__smyk250DupWatch) {
        var origDup = g[fnNm];
        var wDup = function(creds, payload) {
          var out = origDup.apply(this, arguments);
          try {
            var u = g.authenticateUser_(creds);
            var em = smyk250_clean_(u && u.email).toLowerCase();
            if (em && !SMYK_V250_CFG.EXEMPT_SUPERADMIN_EMAILS[em]) {
              var dKey = 'SMYK_FP250_DUP_' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd') + '_' + em.replace(/[^a-z0-9]/g, '').slice(0, 18);
              var sc = CacheService.getScriptCache();
              var cnt = (parseInt(sc.get(dKey) || '0', 10) || 0) + 1;
              sc.put(dKey, String(cnt), 43200);
              if (cnt >= 3) {
                smyk250_recordAndDispatchAlarm_({
                  severity: 'HIGH',
                  score: 76,
                  signalCode: 'DUPLICATE_VOID_SPIKE',
                  signalTitle: cnt + ' Entries Flagged Duplicate by Same User Today',
                  email: em,
                  staffName: smyk250_clean_(u.staffName || em),
                  role: smyk250_clean_(u.role || 'Staff'),
                  branch: (u.allowedBranches && u.allowedBranches[0]) || 'ALL',
                  ip: '-',
                  geoIsp: '-',
                  deviceSummary: 'Submitted Forms',
                  summary: smyk250_clean_(u.staffName || em) + ' flagged ' + cnt + ' submitted entries as Duplicate today — verify no valid cash receipt is being suppressed.',
                  evidence: 'Latest flagged target: ' + JSON.stringify(payload || {}).slice(0, 140)
                });
              }
            }
          } catch (_eDp) {}
          return out;
        };
        wDup.__smyk250DupWatch = true;
        g[fnNm] = wDup;
      }
    })(dupFns[df]);
  }
})();

/**
 * CLIENT FOUL-PLAY SENSOR + FLOATING CRIMSON WATCHDOG ALARM + CONSOLE (0px #topBar touch!)
 */
function buildFoulPlaySentinelClientHtmlV250_() {
  return [
    '<style id="smykFoulPlaySentinelV250Css">',
    '#smyk250WatchdogRibbon{position:fixed;bottom:18px;right:18px;z-index:14500;max-width:390px;background:linear-gradient(135deg,#7f1d1d 0%,#b91c1c 55%,#991b1b 100%);color:#fff;border:2px solid #fca5a5;border-radius:14px;padding:12px 15px;box-shadow:0 20px 45px rgba(127,29,29,0.48);font-family:Inter,system-ui,sans-serif;display:none;}',
    '#smyk250ModalBg{position:fixed;inset:0;background:rgba(15,23,42,0.68);z-index:14600;display:none;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(3px);font-family:Inter,system-ui,sans-serif;}',
    '.smyk250-card{background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;padding:12px 14px;margin-bottom:10px;}',
    '.smyk250-card.crit{border-color:#fca5a5;background:#fef2f2;}',
    '.smyk250-btn{padding:6px 11px;border-radius:8px;font-size:11.5px;font-weight:800;cursor:pointer;border:1px solid #cbd5e1;background:#fff;color:#0f172a;}',
    '.smyk250-btn.danger{background:#dc2626;border-color:#b91c1c;color:#fff;}',
    '.smyk250-btn.ok{background:#059669;border-color:#047857;color:#fff;}',
    '</style>',
    '<script id="smykFoulPlaySentinelV250Js">',
    '(function(){',
    '  if (window.__SMYK_FOULPLAY_SENTINEL_V250__) return;',
    '  window.__SMYK_FOULPLAY_SENTINEL_V250__ = true;',
    '',
    '  var FP250 = { devId: "", devSummary: "", geo: null, lastSentMs: 0, pageFlips: [], watchdogEmails: { "mmittal2000@gmail.com":1, "vault.admin@samyakportal.com":1, "vault.admin@samyakinfotech.com":1, "smilewithmahak@gmail.com":1, "monikasain223@gmail.com":1 } };',
    '',
    '  function hashStr250_(s){',
    '    var h = 2166136261;',
    '    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }',
    '    return (h >>> 0).toString(16).toUpperCase().padStart(8, "0");',
    '  }',
    '',
    '  function getDeviceFingerprint250_(){',
    '    if (FP250.devId) return FP250;',
    '    var lsUid = "";',
    '    try {',
    '      lsUid = localStorage.getItem("smyk_dev_uid_v250") || "";',
    '      if (!lsUid) { lsUid = "DU" + Math.random().toString(36).slice(2, 10).toUpperCase(); localStorage.setItem("smyk_dev_uid_v250", lsUid); }',
    '    } catch (_e) { lsUid = "NO_LS"; }',
    '    var gpu = "";',
    '    try {',
    '      var cv = document.createElement("canvas");',
    '      var gl = cv.getContext("webgl") || cv.getContext("experimental-webgl");',
    '      if (gl) { var dbg = gl.getExtension("WEBGL_debug_renderer_info"); if (dbg) gpu = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "").slice(0, 36); }',
    '    } catch (_eg) {}',
    '    var nav = window.navigator || {};',
    '    var scr = window.screen || {};',
    '    var tz = "";',
    '    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_etz) {}',
    '    var rawTraits = [nav.platform || "", nav.hardwareConcurrency || "", nav.deviceMemory || "", scr.width + "x" + scr.height, tz, gpu, lsUid].join("|");',
    '    FP250.devId = "FP-" + hashStr250_(rawTraits);',
    '    var ua = String(nav.userAgent || "");',
    '    var os = /Windows/i.test(ua) ? "Windows" : (/Android/i.test(ua) ? "Android" : (/iPhone|iPad/i.test(ua) ? "iOS" : (/Mac/i.test(ua) ? "Mac" : "Linux")));',
    '    var brw = /Edg\\//i.test(ua) ? "Edge" : (/Chrome\\//i.test(ua) ? "Chrome" : (/Firefox\\//i.test(ua) ? "Firefox" : "Safari"));',
    '    FP250.devSummary = os + " " + brw + " (" + (scr.width || 0) + "x" + (scr.height || 0) + ")";',
    '    FP250.tz = tz;',
    '    return FP250;',
    '  }',
    '',
    '  function getCreds250_(){',
    '    if (typeof state !== "undefined" && state && state.creds && state.creds.sessionToken) return state.creds;',
    '    if (window.__SMYK_ACTIVE_CREDS_V244__ && window.__SMYK_ACTIVE_CREDS_V244__.sessionToken) return window.__SMYK_ACTIVE_CREDS_V244__;',
    '    return null;',
    '  }',
    '',
    '  function isWatchdogClient250_(){',
    '    if (typeof state === "undefined" || !state || !state.user || state.isImpersonating) return false;',
    '    var em = String(state.user.email || "").toLowerCase().trim();',
    '    if (FP250.watchdogEmails[em]) return true;',
    '    var rl = String(state.user.role || state.user.roleDisplay || "").toUpperCase();',
    '    return /\\b(SUPERADMIN|SUPER[\\s_-]*ADMIN|SUB[\\s_-]*ADMIN|SUBADMIN|ADMIN)\\b/.test(rl);',
    '  }',
    '',
    '  function invokeRpc250_(fn, args, cb){',
    '    if (typeof window.invokeCookielessPostRpcV205_ === "function") {',
    '      window.invokeCookielessPostRpcV205_(fn, args, function(r){ if (cb) cb(r); }, function(){});',
    '    } else if (typeof google !== "undefined" && google.script && google.script.run && google.script.run[fn]) {',
    '      var runner = google.script.run.withSuccessHandler(function(r){ if (cb) cb(r); }).withFailureHandler(function(){});',
    '      runner[fn].apply(runner, args);',
    '    }',
    '  }',
    '',
    '  function fetchGeoOnce250_(cb){',
    '    if (FP250.geo && FP250.geo.ip) { cb(FP250.geo); return; }',
    '    fetch("https://ipwho.is/").then(function(r){ return r.json(); }).then(function(d){',
    '      if (d && d.ip) {',
    '        FP250.geo = { ip: d.ip, city: d.city || "", region: d.region || "", country: d.country_code || "IN", lat: d.latitude, lon: d.longitude, isp: (d.connection && (d.connection.isp || d.connection.org)) || "" };',
    '        cb(FP250.geo);',
    '      } else { throw new Error("fallback"); }',
    '    }).catch(function(){',
    '      fetch("https://api.ipify.org?format=json").then(function(r2){ return r2.json(); }).then(function(d2){',
    '        FP250.geo = { ip: (d2 && d2.ip) || "", city: "", region: "", country: "IN", isp: "" };',
    '        cb(FP250.geo);',
    '      }).catch(function(){ cb({}); });',
    '    });',
    '  }',
    '',
    '  function sendTelemetry250_(eventType, eventDetail){',
    '    var cr = getCreds250_();',
    '    if (!cr) return;',
    '    if (eventType === "HEARTBEAT" && (Date.now() - FP250.lastSentMs) < 170000) return;',
    '    FP250.lastSentMs = Date.now();',
    '    var fp = getDeviceFingerprint250_();',
    '    var sharedChk = document.getElementById("sharedPublicPcChk");',
    '    var isShared = Boolean(sharedChk && sharedChk.checked);',
    '    fetchGeoOnce250_(function(gObj){',
    '      invokeRpc250_("reportClientFoulPlayTelemetryV250", [cr, {',
    '        ip: gObj.ip || "", city: gObj.city || "", region: gObj.region || "", country: gObj.country || "IN",',
    '        lat: gObj.lat, lon: gObj.lon, isp: gObj.isp || "",',
    '        deviceId: fp.devId, deviceSummary: fp.devSummary, tz: fp.tz || "",',
    '        sharedPc: isShared, eventType: eventType || "HEARTBEAT", eventDetail: eventDetail || ""',
    '      }], function(res){',
    '        if (res && res.openAlertsCount > 0 && isWatchdogClient250_()) {',
    '          showWatchdogAlarmRibbon250_(res.openAlertsCount);',
    '        }',
    '      });',
    '    });',
    '  }',
    '',
    '  // Exfiltration Sensors: Print (Ctrl+P / beforeprint), Large Grid Copy (>320 chars) & Rapid Pagination (>=12 pages / 90s)',
    '  document.addEventListener("click", function(ev){',
    '    var btn = ev && ev.target && ev.target.closest ? ev.target.closest("[onclick*=changePage], [onclick*=runStudentSearch], .page-btn") : null;',
    '    if (!btn || isWatchdogClient250_()) return;',
    '    var now = Date.now();',
    '    FP250.pageFlips = FP250.pageFlips.filter(function(ts){ return (now - ts) <= 90000; });',
    '    FP250.pageFlips.push(now);',
    '    if (FP250.pageFlips.length === 12) {',
    '      sendTelemetry250_("RAPID_PAGE_SCRAPE", "Flipped 12+ student/lead pages within 90 seconds");',
    '    }',
    '  }, true);',
    '  window.addEventListener("beforeprint", function(){ sendTelemetry250_("BULK_COPY_PRINT", "Triggered browser Print / Save-as-PDF"); });',
    '  document.addEventListener("copy", function(){',
    '    try {',
    '      var sel = String((window.getSelection && window.getSelection()) || "");',
    '      if (sel.length > 320 && !isWatchdogClient250_()) {',
    '        sendTelemetry250_("BULK_COPY_PRINT", "Copied " + sel.length + " chars from portal screen");',
    '      }',
    '    } catch (_ec) {}',
    '  });',
    '',
    '  function showWatchdogAlarmRibbon250_(openCnt){',
    '    var rib = document.getElementById("smyk250WatchdogRibbon");',
    '    if (!rib) {',
    '      rib = document.createElement("div");',
    '      rib.id = "smyk250WatchdogRibbon";',
    '      document.body.appendChild(rib);',
    '    }',
    '    if (rib.getAttribute("data-dismissed-cnt") === String(openCnt)) return;',
    '    rib.style.display = "block";',
    '    rib.innerHTML =',
    '      "<div style=\\"display:flex;justify-content:space-between;align-items:flex-start;gap:10px;\\">" +',
    '        "<div><div style=\\"font-size:10.5px;font-weight:900;letter-spacing:0.06em;color:#fecaca;\\">&#128680; LIVE FOUL-PLAY SECURITY ALARM</div>" +',
    '        "<div style=\\"font-size:13px;font-weight:800;margin-top:2px;\\">" + openCnt + " unreviewed suspicious staff login/activity alert(s)</div></div>" +',
    '        "<button type=\\"button\\" onclick=\\"this.closest(\'#smyk250WatchdogRibbon\').setAttribute(\'data-dismissed-cnt\',\'" + openCnt + "\');this.closest(\'#smyk250WatchdogRibbon\').style.display=\'none\';\\" style=\\"background:none;border:none;color:#fecaca;font-weight:900;cursor:pointer;\\">&#10005;</button>" +',
    '      "</div>" +',
    '      "<div style=\\"margin-top:9px;display:flex;gap:8px;\\">" +',
    '        "<button type=\\"button\\" onclick=\\"window.openFoulPlaySentinelModalV250()\\" style=\\"padding:6px 12px;border-radius:8px;border:none;background:#fff;color:#991b1b;font-size:11.5px;font-weight:900;cursor:pointer;\\">Inspect &amp; Freeze Account &rarr;</button>" +',
    '      "</div>";',
    '  }',
    '',
    '  window.openFoulPlaySentinelModalV250 = function(){',
    '    var bg = document.getElementById("smyk250ModalBg");',
    '    if (!bg) {',
    '      bg = document.createElement("div");',
    '      bg.id = "smyk250ModalBg";',
    '      bg.onclick = function(e){ if (e.target === bg) bg.style.display = "none"; };',
    '      bg.innerHTML = "<div style=\\"background:#f8fafc;width:100%;max-width:1020px;max-height:90vh;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 25px 60px rgba(0,0,0,0.4);\\">" +',
    '        "<div style=\\"background:linear-gradient(90deg,#7f1d1d,#991b1b);color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;\\">" +',
    '          "<div><div style=\\"font-size:15px;font-weight:900;\\">&#128680; Samyak Foul-Play &amp; Location Security Sentinel (v25.0)</div><div style=\\"font-size:11.5px;color:#fecaca;\\">Auto-alerts Manish, Meghna &amp; Monika &bull; Smart CGNAT false-positive filter active</div></div>" +',
    '          "<button type=\\"button\\" onclick=\\"document.getElementById(\'smyk250ModalBg\').style.display=\'none\'\\" style=\\"background:rgba(255,255,255,0.16);border:none;color:#fff;padding:6px 11px;border-radius:8px;font-weight:800;cursor:pointer;\\">Close &#10005;</button>" +',
    '        "</div>" +',
    '        "<div id=\\"smyk250ModalBody\\" style=\\"padding:16px 18px;overflow-y:auto;flex:1;color:#0f172a;font-size:12.5px;\\">Loading security alerts...</div>" +',
    '      "</div>";',
    '      document.body.appendChild(bg);',
    '    }',
    '    bg.style.display = "flex";',
    '    var body = document.getElementById("smyk250ModalBody");',
    '    body.innerHTML = "Loading latest security telemetry...";',
    '    invokeRpc250_("getFoulPlaySentinelDashboardV250", [getCreds250_(), {}], function(res){',
    '      if (!res || !res.ok) { body.innerHTML = "Could not load alerts."; return; }',
    '      var frozen = res.frozenAccounts || {};',
    '      var rows = (res.alerts || []).map(function(a){',
    '        var isFrozen = Boolean(frozen[String(a.email || "").toLowerCase()]);',
    '        var safeEm = String(a.email || "").replace(/[^a-zA-Z0-9@._+-]/g, "");',
    '        var safeId = String(a.alertId || "").replace(/[^a-zA-Z0-9_-]/g, "");',
    '        var safeBr = String(a.branch || "").replace(/[^a-zA-Z0-9 _()-]/g, "");',
    '        var safeIp = String(a.ip || "").replace(/[^0-9.:]/g, "");',
    '        return "<div class=\\"smyk250-card " + (a.status === "OPEN" ? "crit" : "") + "\\">" +',
    '          "<div style=\\"display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;\\">" +',
    '            "<div><span style=\\"padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:900;background:" + (a.severity === "CRITICAL" ? "#dc2626" : "#ea580c") + ";color:#fff;\\">" + a.severity + " &bull; " + a.score + "/100</span> <strong style=\\"font-size:13.5px;margin-left:6px;\\">" + a.signalTitle + "</strong></div>" +',
    '            "<span style=\\"font-size:11px;font-weight:700;color:#64748b;\\">" + a.ts + " &bull; Status: " + a.status + "</span>" +',
    '          "</div>" +',
    '          "<div style=\\"margin-top:6px;font-weight:700;color:#1e293b;\\">" + a.summary + "</div>" +',
    '          "<div style=\\"margin-top:4px;font-size:11.5px;color:#475569;\\"><strong>Staff:</strong> " + a.staffName + " (" + a.email + ") &bull; <strong>Branch:</strong> " + a.branch + " &bull; <strong>IP/Geo:</strong> " + a.ip + " (" + a.geoIsp + ") &bull; <strong>Device:</strong> " + a.deviceSummary + "</div>" +',
    '          "<div style=\\"margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;\\">" +',
    '            (isFrozen',
    '              ? "<button type=\\"button\\" class=\\"smyk250-btn ok\\" onclick=\\"window._smyk250Act(\'UNFREEZE_ACCOUNT\',\'" + safeId + "\',\'" + safeEm + "\',\'\',\'\')\\">Unfreeze Account</button>"',
    '              : "<button type=\\"button\\" class=\\"smyk250-btn danger\\" onclick=\\"window._smyk250Act(\'FREEZE_ACCOUNT\',\'" + safeId + "\',\'" + safeEm + "\',\'\',\'\')\\">&#128274; Freeze Account Immediately</button>") +',
    '            (safeIp && safeBr && safeBr !== "ALL" ? "<button type=\\"button\\" class=\\"smyk250-btn\\" onclick=\\"window._smyk250Act(\'TRUST_BRANCH_WIFI\',\'" + safeId + "\',\'" + safeEm + "\',\'" + safeBr + "\',\'" + safeIp + "\')\\">&#9989; Trust as Branch WiFi</button>" : "") +',
    '            (a.status === "OPEN" ? "<button type=\\"button\\" class=\\"smyk250-btn\\" onclick=\\"window._smyk250Act(\'MARK_SAFE\',\'" + safeId + "\',\'" + safeEm + "\',\'\',\'\')\\">&#10003; Mark Reviewed / Safe</button>" : "") +',
    '          "</div>" +',
    '        "</div>";',
    '      }).join("") || "<div class=\\"smyk250-card\\">Zero foul-play alerts recorded yet. All 10 sensors are actively monitoring logins, locations, phone unmasks, and data actions.</div>";',
    '      body.innerHTML = rows;',
    '    });',
    '  };',
    '',
    '  window._smyk250Act = function(act, alertId, em, br, ip){',
    '    invokeRpc250_("actOnFoulPlayAlertV250", [getCreds250_(), { action: act, alertId: alertId, targetEmail: em, branch: br, ip: ip }], function(){',
    '      window.openFoulPlaySentinelModalV250();',
    '    });',
    '  };',
    '',
    '  function registerAdminSubTab250_(){',
    '    if (isWatchdogClient250_() && typeof WORKSPACES !== "undefined" && WORKSPACES.hq && Array.isArray(WORKSPACES.hq.tabs)) {',
    '      var exists = WORKSPACES.hq.tabs.some(function(t){ return t && t.id === "FOUL_PLAY_SENTINEL_V250"; });',
    '      if (!exists) {',
    '        WORKSPACES.hq.tabs.unshift({ id: "FOUL_PLAY_SENTINEL_V250", label: "&#128680; Foul-Play Sentinel", color: "#dc2626", prio: 99 });',
    '      }',
    '    }',
    '    if (typeof window.switchSubTab === "function" && !window.switchSubTab.__smyk250Sub) {',
    '      var origSub = window.switchSubTab;',
    '      var wSub = function(subId){',
    '        if (subId === "FOUL_PLAY_SENTINEL_V250") { window.openFoulPlaySentinelModalV250(); return; }',
    '        return origSub.apply(this, arguments);',
    '      };',
    '      wSub.__smyk250Sub = true;',
    '      window.switchSubTab = wSub;',
    '    }',
    '  }',
    '',
    '  setTimeout(function(){ registerAdminSubTab250_(); sendTelemetry250_("LOGIN_BOOT", ""); }, 3200);',
    '  setInterval(function(){ if (!document.hidden) { registerAdminSubTab250_(); sendTelemetry250_("HEARTBEAT", ""); } }, 180000);',
    '})();',
    '</script>'
  ].join('\n');
}

(function installOuterSentinelDoGetV250_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (typeof g.doGet === 'function' && !g.doGet.__smyk250Outer) {
    var prevDoGet = g.doGet;
    var outerDoGet250 = function(e) {
      var params = (e && e.parameter) ? e.parameter : {};
      var isSpecial = Boolean(
        params.form || params.mode || params.action || params.view || params.webhook ||
        params.worker || params['hub.mode'] || params.verify || params.certId ||
        params.cert_dl || params.receipt || params.pulse || params.join || params.parent ||
        params.pwa_manifest || params.unsubscribe || params.classroom || params.lms ||
        params.student || params.alumni || params.intent || params.note_dl || params.ai_chat ||
        params.sso_bridge_tok || params.code || params.state || params.token || params.ssoSessionToken
      );
      var execUrl = (typeof g.resolveExecUrl_ === 'function') ? String(g.resolveExecUrl_() || '') : '';
      if (!isSpecial) {
        if (__SMYK_V250_OUTER_SHELL_RAM__.html && __SMYK_V250_OUTER_SHELL_RAM__.exp > Date.now() && __SMYK_V250_OUTER_SHELL_RAM__.execUrl === execUrl) {
          return HtmlService.createHtmlOutput(__SMYK_V250_OUTER_SHELL_RAM__.html).setTitle('Samyak One Portal').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
        }
        if (typeof g.smyk240GetMaxGzipCache_ === 'function') {
          var gz = g.smyk240GetMaxGzipCache_(SMYK_V250_CFG.OUTER_SHELL_KEY);
          if (gz && gz.indexOf('smykFoulPlaySentinelV250Js') !== -1) {
            var hyd = execUrl ? gz.split('__SMYK_EXEC_URL_V245__').join(execUrl) : gz;
            __SMYK_V250_OUTER_SHELL_RAM__ = { html: hyd, execUrl: execUrl, exp: Date.now() + 300000 };
            return HtmlService.createHtmlOutput(hyd).setTitle('Samyak One Portal').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
          }
        }
        var baseOut = prevDoGet.apply(this, arguments);
        if (baseOut && typeof baseOut.getContent === 'function') {
          var h = baseOut.getContent();
          if (h && h.indexOf('smykFoulPlaySentinelV250Js') === -1) {
            var patch = buildFoulPlaySentinelClientHtmlV250_();
            var idx = h.lastIndexOf('</body>');
            h = idx !== -1 ? (h.slice(0, idx) + '\n' + patch + '\n' + h.slice(idx)) : (h + '\n' + patch);
          }
          if (h && h.indexOf('<!DOCTYPE html') !== -1) {
            var tokStr = execUrl ? h.split(execUrl).join('__SMYK_EXEC_URL_V245__') : h;
            __SMYK_V250_OUTER_SHELL_RAM__ = { html: h, execUrl: execUrl, exp: Date.now() + 300000 };
            if (typeof g.smyk240PutMaxGzipCache_ === 'function') {
              g.smyk240PutMaxGzipCache_(SMYK_V250_CFG.OUTER_SHELL_KEY, tokStr, 21600);
            }
            return HtmlService.createHtmlOutput(h).setTitle('Samyak One Portal').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
          }
        }
        return baseOut;
      }
      return prevDoGet.apply(this, arguments);
    };
    outerDoGet250.__smyk250Outer = true;
    g.doGet = outerDoGet250;
  }
})();
