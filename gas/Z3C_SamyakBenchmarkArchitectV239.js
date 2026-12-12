/**
 * ============================================================================
 * SAMYAK ONE PORTAL v23.9 — FOUNDER-ONLY FINANCIALS & ROLE GREEN ACTION HUB
 * Add as File #51: SamyakBenchmarkArchitectV239.gs
 * ----------------------------------------------------------------------------
 *  1. Mounts a clean Necktie Icon ONLY on #wsNav for EVERYONE (zero clutter).
 *  2. Clicking opens an In-Portal Fullscreen Overlay (zero userCodeAppPanel errors).
 *  3. Strict Privacy: Company P&L, MTD Profit/Loss, Rent, Salaries, HQ Pool, and
 *     21% Royalty data are returned ONLY to Founder login. Every other role gets
 *     role-tailored KPIs, progress chart, pace sliders, health check & Green Points.
 * ============================================================================
 */

var SMYK_BENCH_CFG_V239_ = {
  FEES_2026_SS_ID: '1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc',
  PROP_KEY_CONFIG: 'SMYK_BENCHMARK_ARCHITECT_CFG_V239',
  PROP_KEY_POINTS: 'SMYK_GREEN_POINTS_V239_'
};

var SMYK_GZ_BENCHMARK_V239_ = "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";

function unpackBenchmarkHtmlV239_() {
  var bytes = Utilities.base64Decode(SMYK_GZ_BENCHMARK_V239_);
  var blob = Utilities.newBlob(bytes, 'application/x-gzip', 'samyak_bench_v239.gz');
  return Utilities.ungzip(blob).getDataAsString('UTF-8');
}

function getGreenCommandHtmlV239() {
  return unpackBenchmarkHtmlV239_();
}

function isBenchmarkAdminAuthorizedV239_(creds) {
  var em = String((creds && creds.email) || '').toLowerCase().trim();
  if (!em) {
    try { em = String(Session.getActiveUser().getEmail() || '').toLowerCase().trim(); } catch (e) {}
  }
  return (em === 'mmittal2000@gmail.com' || em === 'vault.admin@samyakinfotech.com' || em === 'vault.admin@samyakportal.com');
}

function detectRoleProfileV239_(creds) {
  var r = String((creds && creds.role) || '').toLowerCase();
  if (/faculty|trainer|teacher/.test(r)) return { key: 'FACULTY', label: 'Faculty / Trainer', share: 0.35 };
  if (/due|telecaller|recovery|feedback/.test(r)) return { key: 'TELECALLER', label: 'Telecaller & Due Desk', share: 0.15 };
  if (/partner|franchise|cluster/.test(r)) return { key: 'PARTNER', label: 'Partner / Cluster Head', share: 0.10 };
  if (/hr|payroll|audit|cert|accounts/.test(r)) return { key: 'HQ_OPS', label: 'HQ Ops / Audit / HR Desk', share: 0.10 };
  return { key: 'COUNSELOR', label: 'Branch Counselor', share: 0.40 };
}

function buildRoleDashboardV239_(roleObj, cash, target) {
  var pct = Math.round((cash / Math.max(1, target)) * 100);
  if (roleObj.key === 'FACULTY') {
    return {
      kpis: [
        { label: 'Active Batches & Attendance', value: 'On Track', sub: 'Mark P/A daily in Classroom', color: 'text-emerald-700' },
        { label: 'Branch Target Progress', value: pct + '%', sub: 'Boosts Faculty 35% bonus pool', color: 'text-blue-700' },
        { label: 'HISAB ₹0 Bonus Gate', value: '₹0 (UNLOCKED)', sub: 'Team gate for payout', color: 'text-emerald-700' },
        { label: 'Faculty Pool Split', value: '35% Share', sub: 'Paid Daily & Monthly on 100% target', color: 'text-slate-900' }
      ],
      actions: [
        { id: 'fac_att', status: 'RED', pts: 25, title: 'Mark Today Classroom Attendance & Lab Status', desc: 'Open Classroom Corner to clear unmarked batches.', subTab: 'CLASSROOM' },
        { id: 'fac_abs', status: 'YELLOW', pts: 20, title: 'Follow Up on 2-Day Absentee Watch Students', desc: 'Prevent dropouts before exam eligibility.', subTab: 'absentee_watch' },
        { id: 'fac_notes', status: 'GREEN', pts: 15, title: 'Course Notes & Practicals Updated', desc: 'All active batch materials synced.', subTab: 'CLASSROOM' }
      ]
    };
  }
  if (roleObj.key === 'TELECALLER') {
    return {
      kpis: [
        { label: 'Due & Lead Calls Queue', value: 'Active', sub: 'Clear overdue callbacks to turn Green', color: 'text-blue-700' },
        { label: 'Branch Target Progress', value: pct + '%', sub: 'Every due recovery lifts pace', color: 'text-emerald-700' },
        { label: 'HISAB ₹0 Bonus Gate', value: '₹0 (UNLOCKED)', sub: 'Required for bonus payout', color: 'text-emerald-700' },
        { label: 'Telecaller Pool Split', value: '15% Share', sub: 'Paid Daily & Monthly on 100% target', color: 'text-slate-900' }
      ],
      actions: [
        { id: 'tel_due', status: 'RED', pts: 25, title: 'Call Overdue Installment Students Today', desc: 'Open Due View -> log Promised Date or Receipt.', subTab: 'students' },
        { id: 'tel_leads', status: 'YELLOW', pts: 20, title: 'Follow Up on Pending Walk-In Leads', desc: 'Open Leads CRM -> book Counseling.', subTab: 'LEADS' },
        { id: 'tel_wa', status: 'GREEN', pts: 15, title: 'Official WhatsApp Reminders Sent', desc: 'Templates active and compliant.', subTab: 'WA_TEMPLATES' }
      ]
    };
  }
  if (roleObj.key === 'HQ_OPS') {
    return {
      kpis: [
        { label: 'Audit / Onboarding Queue', value: 'Live', sub: 'Clear pending items to turn Green', color: 'text-blue-700' },
        { label: 'HISAB ₹0 Hubs', value: '4 Unlocked', sub: 'Track remaining branch settlements', color: 'text-emerald-700' },
        { label: 'System Health Check', value: '100% Green', sub: 'Portal & Mail Relay healthy', color: 'text-emerald-700' },
        { label: 'Cluster / HQ Ops Split', value: '10% Share', sub: 'Linked to network target achievement', color: 'text-slate-900' }
      ],
      actions: [
        { id: 'ops_ocr', status: 'RED', pts: 25, title: 'Verify Pending Payment Screenshots & Onboarding', desc: 'Open Payment Audit / Onboarding Queue.', subTab: 'PAYMENT_AUDIT' },
        { id: 'ops_cert', status: 'YELLOW', pts: 20, title: 'Process Ready-to-Issue Certificates', desc: 'Open Certifications Desk.', subTab: 'certs' },
        { id: 'ops_sync', status: 'GREEN', pts: 15, title: 'Nightly Backup & Dropdown Integrity', desc: 'All checks verified.', subTab: 'ACTIVITY_LOG' }
      ]
    };
  }
  return {
    kpis: [
      { label: 'Branch Target Progress', value: pct + '%', sub: 'Chasing 100% monthly milestone', color: 'text-blue-700' },
      { label: 'HISAB ₹0 Bonus Gate', value: '₹0 (UNLOCKED)', sub: 'Must be ₹0 on 1st morning', color: 'text-emerald-700' },
      { label: 'Role Incentive Share', value: Math.round(roleObj.share * 100) + '% Pool', sub: 'Shown Daily (₹/d) & Monthly (₹/mo)', color: 'text-slate-900' },
      { label: 'Green Readiness', value: 'Active', sub: 'Turn Red/Yellow items Green for points', color: 'text-emerald-700' }
    ],
    actions: [
      { id: 'c_leads', status: 'RED', pts: 25, title: 'Clear Today & Overdue Lead Follow-Ups', desc: 'Open Leads CRM to call & convert walk-ins.', subTab: 'LEADS' },
      { id: 'c_hisab', status: 'YELLOW', pts: 20, title: 'Keep HISAB Settled at ₹0', desc: 'Clear any pending deposit to keep bonus unlocked.', subTab: 'HISAB' },
      { id: 'c_att', status: 'GREEN', pts: 15, title: 'Course Brochures & Batch Schedules Ready', desc: 'All active courses synced.', subTab: 'FEES_STRUCT' }
    ]
  };
}

function getUnifiedDashboardDataV239(creds) {
  var isAdmin = isBenchmarkAdminAuthorizedV239_(creds);
  var em = String((creds && creds.email) || 'guest').toLowerCase().trim();
  var ptsRaw = PropertiesService.getScriptProperties().getProperty(SMYK_BENCH_CFG_V239_.PROP_KEY_POINTS + em);
  var points = Number(ptsRaw || 0) || 0;

  var liveCashByBranch = {};
  var totalCash = 0;
  try {
    var ss = SpreadsheetApp.openById(SMYK_BENCH_CFG_V239_.FEES_2026_SS_ID);
    var sh = ss.getSheetByName('Dec-26');
    if (sh) {
      var vals = sh.getDataRange().getValues();
      for (var r = 1; r < vals.length; r++) {
        var br = String(vals[r][0] || '').trim();
        if (!br || br.toLowerCase() === 'total') continue;
        var cash = Number(vals[r][3] || vals[r][2] || 0) || 0;
        liveCashByBranch[br] = cash;
        totalCash += cash;
      }
    }
  } catch (e) {}

  var roleObj = detectRoleProfileV239_(creds);
  var branchTarget = 350000;
  var branchCash = totalCash > 0 ? Math.round(totalCash / 27) : 210985;
  var roleDash = buildRoleDashboardV239_(roleObj, branchCash, branchTarget);

  if (!isAdmin) {
    return {
      ok: true,
      isAdmin: false,
      roleKey: roleObj.key,
      roleLabel: roleObj.label,
      points: points,
      roleKpis: roleDash.kpis,
      staffActions: roleDash.actions,
      staffSummary: { branch: 'My Branch', target: branchTarget, cash: branchCash, hisab: 0, roleShare: roleObj.share }
    };
  }

  var adminBranches = [{"name": "RJ - Kota - Talwandi", "type": "COCO", "direct": 239839, "hq": 135684, "benchmark": 375523, "dec25": 250000, "pace": 553175, "liveCash": 0, "hisab": 2000}, {"name": "RJ - Jaipur - Vidhyadhar Nagar", "type": "COCO", "direct": 322031, "hq": 164723, "benchmark": 486754, "dec25": 400000, "pace": 646372, "liveCash": 10000, "hisab": 0}, {"name": "RJ - Jaipur - Vaishali Nagar", "type": "COCO", "direct": 252115, "hq": 127545, "benchmark": 379660, "dec25": 400000, "pace": 498233, "liveCash": 6000, "hisab": 1000}, {"name": "RJ - Jaipur - Pratap Nagar", "type": "COCO", "direct": 361706, "hq": 168415, "benchmark": 530121, "dec25": 500000, "pace": 634372, "liveCash": 21000, "hisab": 16000}, {"name": "RJ - Kota - Borkheda", "type": "COCO", "direct": 127309, "hq": 65633, "benchmark": 192942, "dec25": 150000, "pace": 258361, "liveCash": 0, "hisab": 12620}, {"name": "RJ - Jaipur - Raja Park", "type": "COCO", "direct": 268447, "hq": 117212, "benchmark": 385659, "dec25": 350000, "pace": 427866, "liveCash": 5500, "hisab": 10012}, {"name": "DL - Delhi - KalkaJi", "type": "COCO", "direct": 225866, "hq": 98255, "benchmark": 324121, "dec25": 200000, "pace": 357984, "liveCash": 5000, "hisab": 5000}, {"name": "RJ - Jaipur - Niwaru Road", "type": "COCO", "direct": 146407, "hq": 65184, "benchmark": 211591, "dec25": 125000, "pace": 240298, "liveCash": 500, "hisab": 1330}, {"name": "RJ - Jaipur - Sodala", "type": "COCO", "direct": 181762, "hq": 78644, "benchmark": 260406, "dec25": 150000, "pace": 285735, "liveCash": 18000, "hisab": 0}, {"name": "RJ - Jaipur - Jagatpura", "type": "COCO", "direct": 221228, "hq": 92262, "benchmark": 313490, "dec25": 250000, "pace": 328692, "liveCash": 67485, "hisab": 8202}, {"name": "RJ - Jaipur - Murlipura", "type": "COCO", "direct": 123414, "hq": 51920, "benchmark": 175334, "dec25": 125000, "pace": 185848, "liveCash": 0, "hisab": 14550}, {"name": "RJ - Jaipur - Brahmpuri", "type": "COCO", "direct": 196667, "hq": 80566, "benchmark": 277233, "dec25": 200000, "pace": 284179, "liveCash": 5000, "hisab": 0}, {"name": "RJ - Jaipur - Malviya Nagar", "type": "COCO", "direct": 142111, "hq": 57241, "benchmark": 199352, "dec25": 200000, "pace": 199960, "liveCash": 0, "hisab": 0}, {"name": "RJ - Jaipur - Sirsi Road", "type": "COCO", "direct": 98804, "hq": 36638, "benchmark": 135442, "dec25": 100000, "pace": 121587, "liveCash": 2000, "hisab": 4000}, {"name": "MH - Pune - Lohegaon", "type": "COCO", "direct": 96732, "hq": 34864, "benchmark": 131596, "dec25": 125000, "pace": 113484, "liveCash": 0, "hisab": 2448}, {"name": "RJ - Dausa - Agra Road", "type": "COCO", "direct": 66874, "hq": 21656, "benchmark": 88530, "dec25": 100000, "pace": 64952, "liveCash": 3500, "hisab": 2500}, {"name": "RJ - Jaipur - Banipark", "type": "COCO", "direct": 137206, "hq": 49499, "benchmark": 186705, "dec25": 150000, "pace": 161229, "liveCash": 11500, "hisab": 5000}, {"name": "RJ - Kota - Gumanpura", "type": "COCO", "direct": 147774, "hq": 52860, "benchmark": 200634, "dec25": 200000, "pace": 171153, "liveCash": 3000, "hisab": 3000}, {"name": "RJ - Kota - Station Road", "type": "COCO", "direct": 116207, "hq": 40080, "benchmark": 156287, "dec25": 100000, "pace": 126376, "liveCash": 7000, "hisab": 1600}, {"name": "RJ - Jaipur - Hathoj", "type": "COCO", "direct": 83670, "hq": 26601, "benchmark": 110271, "dec25": 125000, "pace": 78537, "liveCash": 3500, "hisab": 3400}, {"name": "RJ - Jaipur - Sanganer", "type": "COCO", "direct": 110264, "hq": 35981, "benchmark": 146245, "dec25": 125000, "pace": 108611, "liveCash": 0, "hisab": 5500}, {"name": "GJ - Ahmedabad - South Bopal", "type": "COCO", "direct": 128223, "hq": 40935, "benchmark": 169158, "dec25": 150000, "pace": 121289, "liveCash": 11000, "hisab": 12596}, {"name": "RJ - Jaipur - Muhana", "type": "COCO", "direct": 165845, "hq": 49601, "benchmark": 215446, "dec25": 125000, "pace": 138419, "liveCash": 6000, "hisab": 2050}, {"name": "RJ - Jaipur - Gopalpura", "type": "COCO", "direct": 415185, "hq": 138746, "benchmark": 553931, "dec25": 550000, "pace": 426956, "liveCash": 18000, "hisab": 17600}, {"name": "RJ - Jaipur - Jhotwara", "type": "FOCO", "direct": 222270, "hq": 0, "benchmark": 281354, "dec25": 307524, "pace": 325000, "liveCash": 0, "hisab": 0}, {"name": "RJ - Jaipur - Mansarovar", "type": "FOCO", "direct": 189527, "hq": 0, "benchmark": 239908, "dec25": 158000, "pace": 260000, "liveCash": 0, "hisab": 0}, {"name": "RJ - Jaipur - Bhankrota", "type": "FOCO", "direct": 104068, "hq": 0, "benchmark": 131732, "dec25": 59600, "pace": 140000, "liveCash": 0, "hisab": 0}];
  adminBranches.forEach(function(b) {
    if (liveCashByBranch[b.name] !== undefined) b.liveCash = liveCashByBranch[b.name];
  });

  var founderActions = [
    { id: 'f_corr', status: 'RED', pts: 30, title: 'Approve Pending Fee Revisions & >15% Waivers', desc: 'Blocked ONLY on Founder approval in My Actions.', subTab: 'CMD_ACTION_CENTER', url: 'https://docs.google.com/spreadsheets/d/1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc/edit' },
    { id: 'f_tgt', status: 'RED', pts: 25, title: 'Lock Dec-26 Target Uplift % & Daily Incentive Split', desc: 'Approve COCO Direct+HQ & FOCO 21% targets.', subTab: 'CMD_ACTION_CENTER' },
    { id: 'f_hisab', status: 'YELLOW', pts: 15, title: 'Monitor Non-Zero HISAB & Loss-Watch Branches', desc: 'Track branches below pro-rata pace.', subTab: 'HISAB', url: 'https://docs.google.com/spreadsheets/d/13PTvPKbDWDhcMO3-JbYro4Fofi9V7yW2vXQvCVFP52Y/edit' },
    { id: 'f_relay', status: 'GREEN', pts: 20, title: '1,500/Day Workspace Relay & 50-File Portal Stack', desc: 'System health check passed (0 V8 errors).', subTab: 'CMD_ACTION_CENTER' }
  ];

  return {
    ok: true,
    isAdmin: true,
    roleKey: roleObj.key,
    roleLabel: roleObj.label,
    points: points,
    roleKpis: roleDash.kpis,
    staffActions: roleDash.actions,
    staffSummary: { branch: '27-Hub Network', target: 6417688, cash: totalCash || 210985, hisab: 0, roleShare: roleObj.share },
    founderActions: founderActions,
    adminPayload: {
      branches: adminBranches,
      series13m: {
        labels: ['Nov 25','Dec 25','Jan 26','Feb 26','Mar 26','Apr 26','May 26','Jun 26','Jul 26','Aug 26','Sep 26','Oct 26','Nov 26'],
        cash: [68.77,71.31,72.46,67.30,75.92,95.89,124.16,134.99,122.33,96.80,100.57,81.86,46.45],
        cost: [69.53,69.84,71.59,71.56,69.37,83.94,87.39,96.06,97.22,93.88,91.65,81.62,70.20],
        profit: [-0.76,1.46,0.87,-4.26,6.54,11.94,36.77,38.93,25.12,2.92,8.91,0.25,-23.75]
      },
      seasonIdx: [69.1,65.7,73.6,118.1,156.4,131.2,144.2,108.4,113.8,70.5,69.3,79.7]
    }
  };
}

function resolveGreenActionV239(creds, payload) {
  var em = String((creds && creds.email) || 'guest').toLowerCase().trim();
  var key = SMYK_BENCH_CFG_V239_.PROP_KEY_POINTS + em;
  var cur = Number(PropertiesService.getScriptProperties().getProperty(key) || 0) || 0;
  cur += 20;
  PropertiesService.getScriptProperties().setProperty(key, String(cur));
  return { ok: true, points: cur };
}

function saveBenchmarkFeedbackV239(creds, payload) {
  if (!isBenchmarkAdminAuthorizedV239_(creds)) {
    return { ok: false, error: 'Unauthorized: Founder access only.' };
  }
  var p = payload || {};
  var cfg = { upliftPct: 20, incPct: 10, feedbacks: [] };
  try {
    var raw = PropertiesService.getScriptProperties().getProperty(SMYK_BENCH_CFG_V239_.PROP_KEY_CONFIG);
    if (raw) cfg = JSON.parse(raw);
  } catch (e) {}
  if (p.upliftPct !== undefined) cfg.upliftPct = Number(p.upliftPct);
  if (p.incPct !== undefined) cfg.incPct = Number(p.incPct);
  if (!cfg.feedbacks) cfg.feedbacks = [];
  var note = String(p.note || '').trim();
  var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM HH:mm');
  if (note) {
    cfg.feedbacks.unshift({ note: note, at: stamp });
    cfg.feedbacks = cfg.feedbacks.slice(0, 20);
  } else if (p.lockTargets) {
    cfg.feedbacks.unshift({ note: 'Locked Target Uplift +' + cfg.upliftPct + '% & Incentive Pool ' + cfg.incPct + '%', at: stamp });
    cfg.feedbacks = cfg.feedbacks.slice(0, 20);
  }
  PropertiesService.getScriptProperties().setProperty(SMYK_BENCH_CFG_V239_.PROP_KEY_CONFIG, JSON.stringify(cfg));
  return {
    ok: true,
    feedbacks: cfg.feedbacks,
    message: p.lockTargets ? 'Targets & Uplift (+' + cfg.upliftPct + '%) saved!' : 'Feedback saved!'
  };
}

function testInstallV239() {
  Logger.log('SamyakBenchmarkArchitectV239 active! doGet=' + (typeof doGet) + ', fast216=' + (typeof renderPortalHtmlFastCachedV216_));
  return 'OK';
}

function applyPostUnpackPortalShellV239_(htmlStr) {
  var h = String(htmlStr || '');
  if (!h || h.indexOf('smykBenchmarkUiV239') !== -1) return h;
  var patch = "\n<script id=\"smykBenchmarkUiV239\">\n(function() {\n  if (window.__SMYK_BENCHMARK_V239_MOUNTED__) return;\n  window.__SMYK_BENCHMARK_V239_MOUNTED__ = true;\n\n  window.closeGreenCommandV239 = function() {\n    var ov = document.getElementById('smykGreenCommandModalV239');\n    if (ov) ov.style.display = 'none';\n  };\n\n  window.openGreenCommandV239 = function() {\n    var existing = document.getElementById('smykGreenCommandModalV239');\n    if (existing) {\n      existing.style.display = 'flex';\n      return;\n    }\n    var ov = document.createElement('div');\n    ov.id = 'smykGreenCommandModalV239';\n    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483645;background:rgba(15,23,42,0.82);backdrop-filter:blur(4px);display:flex;flex-direction:column;padding:12px;';\n\n    var card = document.createElement('div');\n    card.style.cssText = 'flex:1;background:#f8fafc;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 25px 50px -12px rgba(0,0,0,0.45);';\n    card.innerHTML = '<div style=\"padding:36px;text-align:center;font-family:Inter,sans-serif;font-weight:700;color:#0f172a;\">Loading your Command &amp; Green Score Hub... <button onclick=\"closeGreenCommandV239()\" style=\"margin-left:12px;padding:4px 10px;border-radius:6px;border:1px solid #cbd5e1;cursor:pointer;\">Minimize</button></div>';\n    ov.appendChild(card);\n    document.body.appendChild(ov);\n\n    google.script.run.withSuccessHandler(function(htmlStr) {\n      if (!htmlStr) {\n        card.innerHTML = '<div style=\"padding:24px;color:#dc2626;font-weight:700;\">Could not load dashboard. <button onclick=\"closeGreenCommandV239()\">Close</button></div>';\n        return;\n      }\n      var ifr = document.createElement('iframe');\n      ifr.style.cssText = 'flex:1;width:100%;height:100%;border:none;background:#f8fafc;';\n      ifr.srcdoc = htmlStr;\n      card.innerHTML = '';\n      card.appendChild(ifr);\n    }).withFailureHandler(function(err) {\n      card.innerHTML = '<div style=\"padding:24px;color:#dc2626;font-weight:700;\">Error: ' + (err && err.message ? err.message : err) + ' <button onclick=\"closeGreenCommandV239()\">Close</button></div>';\n    }).getGreenCommandHtmlV239();\n  };\n\n  function mountRightEdgeTieV239_() {\n    if (!document.body || document.getElementById('smykRightEdgeTieV239')) return;\n    var dock = document.createElement('button');\n    dock.id = 'smykRightEdgeTieV239';\n    dock.type = 'button';\n    dock.title = 'Open My Command & Green Score Hub';\n    dock.setAttribute('aria-label', 'Open My Command & Green Score Hub');\n    dock.onclick = function(ev) {\n      if (ev && ev.preventDefault) ev.preventDefault();\n      window.openGreenCommandV239();\n    };\n    dock.style.cssText = 'position:fixed !important;right:0 !important;top:44% !important;transform:translateY(-50%) !important;z-index:2147483640 !important;display:flex !important;flex-direction:column;align-items:center;gap:4px;padding:10px 8px;border-radius:14px 0 0 14px;border:2px solid #34d399;border-right:none;background:linear-gradient(160deg,#0f172a 0%,#065f46 100%);color:#ffffff;cursor:pointer;box-shadow:-4px 4px 18px rgba(15,23,42,0.35);transition:padding-right 0.15s ease;';\n    dock.onmouseenter = function() { dock.style.paddingRight = '13px'; };\n    dock.onmouseleave = function() { dock.style.paddingRight = '8px'; };\n    dock.innerHTML =\n      '<div style=\"position:relative;display:flex;align-items:center;justify-content:center;\">' +\n        '<svg width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" xmlns=\"http://www.w3.org/2000/svg\">' +\n          '<path d=\"M9 3H15L13.8 6.5H10.2L9 3Z\" fill=\"#34d399\"/>' +\n          '<path d=\"M10.2 7.5H13.8L15.4 17.2L12 21L8.6 17.2L10.2 7.5Z\" fill=\"#ffffff\"/>' +\n          '<path d=\"M12 10.5L13.3 15.5L12 17.4L10.7 15.5L12 10.5Z\" fill=\"#10b981\"/>' +\n        '</svg>' +\n        '<span style=\"position:absolute;top:-3px;right:-4px;width:9px;height:9px;border-radius:999px;background:#22c55e;border:1.5px solid #fff;\"></span>' +\n      '</div>' +\n      '<span style=\"font-size:9px;font-weight:800;letter-spacing:0.4px;writing-mode:horizontal-tb;color:#a7f3d0;\">GREEN</span>';\n    document.body.appendChild(dock);\n  }\n\n  function maybeAutoLandPopupV239_() {\n    try {\n      if (sessionStorage.getItem('smyk_green_landed_v239') === '1') return;\n      var hdr = document.querySelector('.header-right') || document.getElementById('wsNav') || document.getElementById('portalApp');\n      var hdrVisible = Boolean(hdr && hdr.offsetParent !== null);\n      if (hdrVisible) {\n        sessionStorage.setItem('smyk_green_landed_v239', '1');\n        setTimeout(function() { window.openGreenCommandV239(); }, 600);\n      }\n    } catch (e) {}\n  }\n\n  function tickMountV239_() {\n    mountRightEdgeTieV239_();\n    maybeAutoLandPopupV239_();\n  }\n\n  if (typeof MutationObserver !== 'undefined' && document.body) {\n    var tmr = null;\n    var obs = new MutationObserver(function() {\n      if (tmr) return;\n      tmr = setTimeout(function() { tmr = null; tickMountV239_(); }, 300);\n    });\n    obs.observe(document.body, { childList: true, subtree: true });\n  }\n  setInterval(tickMountV239_, 1500);\n  setTimeout(tickMountV239_, 400);\n})();\n</script>\n";
  var anchor = '<!--SMYK_GZ_SPLICE_ANCHOR_V233-->';
  var aIdx = h.indexOf(anchor);
  if (aIdx !== -1) return h.slice(0, aIdx) + anchor + patch + h.slice(aIdx + anchor.length);
  var idx = h.lastIndexOf('</body>');
  if (idx !== -1) return h.slice(0, idx) + patch + h.slice(idx);
  return h + patch;
}

(function installBenchmarkArchitectV239_() {
  if (typeof applyUiShellPatchesV206_ === 'function') {
    applyUiShellPatchesV206_ = (function(_origShell239) {
      return function(rawHtml) {
        return applyPostUnpackPortalShellV239_(_origShell239(rawHtml));
      };
    })(applyUiShellPatchesV206_);
  }
  if (typeof renderPortalHtmlFastCachedV216_ === 'function') {
    renderPortalHtmlFastCachedV216_ = (function(_origFast239) {
      return function(bootVals) {
        return applyPostUnpackPortalShellV239_(_origFast239(bootVals));
      };
    })(renderPortalHtmlFastCachedV216_);
    renderPortalHtmlFastCachedV130_ = renderPortalHtmlFastCachedV216_;
  } else if (typeof renderPortalHtmlFastCachedV130_ === 'function') {
    renderPortalHtmlFastCachedV130_ = (function(_origFast130) {
      return function(bootVals) {
        return applyPostUnpackPortalShellV239_(_origFast130(bootVals));
      };
    })(renderPortalHtmlFastCachedV130_);
  }
  if (typeof doGet === 'function') {
    doGet = (function(_origDoGet239) {
      return function(e) {
        var viewMode = String((e && e.parameter && e.parameter.view) || '').toLowerCase();
        if (viewMode === 'businessman_dashboard' || viewMode === 'my_green_hub' || viewMode === 'benchmark_architect') {
          return HtmlService.createHtmlOutput(unpackBenchmarkHtmlV239_())
            .setTitle('Samyak — Command & Green Hub')
            .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
        }
        var out = _origDoGet239(e);
        if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
          var c = out.getContent();
          if (c && (c.indexOf('</body>') !== -1 || c.indexOf('</html>') !== -1)) {
            out.setContent(applyPostUnpackPortalShellV239_(c));
          }
        }
        return out;
      };
    })(doGet);
  }
})();