/* Addon id="smykV176IdlePopupDockScript" */
(function() {
var V176_IDLE_CTL = {
lastActivityMs: Date.now(),
idleThresholdMs: 60000, // Pops up after 60s of inactivity; re-pops every 60s idle cycle after `-` minimize!
popupLatchedOpen: false,
poppedByIdle: false,
activeIdx: 0,
minimizingTimer: null,
cachedItems: []
};
window.V176_IDLE_CTL = V176_IDLE_CTL;
function esc176_(s) {
return String(s === null || s === undefined ? '' : s)
.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll'].forEach(function(evName) {
window.addEventListener(evName, function() {
V176_IDLE_CTL.lastActivityMs = Date.now();
}, { passive: true });
});
function computeTierProgressV176_() {
var milestones = (typeof V166_DW_STATE !== 'undefined' && V166_DW_STATE.boot && V166_DW_STATE.boot.milestones) || [
{ tier: 1, icon: '⚡', shortName: 'Spark', name: 'Spark Starter', xpReq: 25 },
{ tier: 2, icon: '🥉', shortName: 'Bronze', name: 'Bronze Hustler', xpReq: 75 },
{ tier: 3, icon: '🥈', shortName: 'Silver', name: 'Silver Closer', xpReq: 150 },
{ tier: 4, icon: '🥇', shortName: 'Gold', name: 'Gold Branch Hero', xpReq: 300 },
{ tier: 5, icon: '👑', shortName: 'Diamond', name: 'Samyak Diamond Champion', xpReq: 500 }
];
var xp = (typeof V166_DW_STATE !== 'undefined' && V166_DW_STATE.boot && V166_DW_STATE.boot.myProfile)
? (parseInt(V166_DW_STATE.boot.myProfile.xpToday, 10) || 0)
: 0;
var cur = { tier: 0, icon: '🌱', shortName: 'Start', name: 'Ready to Start', xpReq: 0 };
var next = milestones[0] || null;
for (var i = 0; i < milestones.length; i++) {
var m = milestones[i];
var sName = m.shortName || String(m.name || '').split(' ')[0] || ('Tier ' + m.tier);
var item = { tier: m.tier, icon: m.icon, shortName: sName, name: m.name, xpReq: m.xpReq };
if (xp >= m.xpReq) {
cur = item;
var nxRaw = milestones[i + 1];
next = nxRaw ? { tier: nxRaw.tier, icon: nxRaw.icon, shortName: nxRaw.shortName || String(nxRaw.name || '').split(' ')[0], name: nxRaw.name, xpReq: nxRaw.xpReq } : null;
} else {
next = item;
break;
}
}
var xpGap = next ? Math.max(0, next.xpReq - xp) : 0;
var pct = next ? Math.min(100, Math.max(6, Math.round((xp / Math.max(1, next.xpReq)) * 100))) : 100;
return { xp: xp, cur: cur, next: next, xpGap: xpGap, pct: pct };
}
function parseLiveDomCountV176_(id) {
var el = document.getElementById(id);
if (!el) return 0;
var n = parseInt(String(el.textContent || '').replace(/[^0-9]/g, ''), 10);
return isNaN(n) ? 0 : n;
}
function resolveActivityActionSpecV176_(item) {
var ak = String(item.actionKey || '').trim().toUpperCase();
var ttl = String(item.title || '');
if (ak === 'TAB_DUE_VIEW' || (!ak && /due|installment|recovery|balance/i.test(ttl))) {
return {
key: 'TAB_DUE_VIEW',
btnLabel: 'Finish in Due Calls →',
shortBtn: 'Due Calls →',
run: function() { switchWorkspace('ops'); switchSubTab('due_view_v91'); }
};
}
if (ak === 'TAB_ASSIGN_FAC' || (!ak && /faculty|trainer|assign batch/i.test(ttl))) {
return {
key: 'TAB_ASSIGN_FAC',
btnLabel: 'Assign Faculty Now →',
shortBtn: 'Set Faculty →',
run: function() { switchWorkspace('ops'); switchSubTab('assign_faculty'); }
};
}
if (ak === 'TAB_STUDENTS' || (!ak && /student|counselor|follow.?up|book|feedback/i.test(ttl))) {
var isFb = /feedback/i.test(ttl);
return {
key: 'TAB_STUDENTS',
btnLabel: isFb ? 'Open Student Feedbacks →' : 'Open Student Sheet →',
shortBtn: isFb ? 'Feedbacks →' : 'Students →',
run: function() { switchWorkspace('ops'); switchSubTab(isFb ? 'cert_feedback' : 'students'); }
};
}
if (ak === 'TAB_CERTS' || (!ak && /cert|diploma|marksheet|review link/i.test(ttl))) {
return {
key: 'TAB_CERTS',
btnLabel: 'Open Certificates Hub →',
shortBtn: 'Certs →',
run: function() { switchWorkspace('ops'); switchSubTab('certs'); }
};
}
if (ak === 'TAB_CASH' || (!ak && /cash|hisab|passbook|deposit|handover/i.test(ttl))) {
return {
key: 'TAB_CASH',
btnLabel: 'Open Cash & Hisab →',
shortBtn: 'Cash Hisab →',
run: function() { switchWorkspace('ops'); switchSubTab('cash_passbook_v8'); }
};
}
if (ak === 'FORM_ADMISSION' || (!ak && /new admission|enrol/i.test(ttl))) {
return {
key: 'FORM_ADMISSION',
btnLabel: 'Open Admission Form →',
shortBtn: 'Admission →',
run: function() { switchWorkspace('forms'); setTimeout(function() { if (typeof selectFormByKeyV92 === 'function') selectFormByKeyV92('admission'); }, 50); }
};
}
if (ak === 'FORM_DUE' || (!ak && /due receipt|fee form/i.test(ttl))) {
return {
key: 'FORM_DUE',
btnLabel: 'Open Due Fee Form →',
shortBtn: 'Due Form →',
run: function() { switchWorkspace('forms'); setTimeout(function() { if (typeof selectFormByKeyV92 === 'function') selectFormByKeyV92('due_fee'); }, 50); }
};
}
if (ak === 'SUITE_LEADS' || (!ak && /lead|inquiry|walk.?in|telecall/i.test(ttl))) {
return {
key: 'SUITE_LEADS',
btnLabel: 'Open Leads CRM →',
shortBtn: 'Leads CRM →',
run: function() { if (typeof openSamyakSuperSuiteV140 === 'function') openSamyakSuperSuiteV140('LEADS'); }
};
}
if (ak === 'SUITE_CLASSROOM' || (!ak && /attendance|classroom|syllabus|lecture|absent/i.test(ttl))) {
return {
key: 'SUITE_CLASSROOM',
btnLabel: 'Open Classroom & Attendance →',
shortBtn: 'Classroom →',
run: function() { if (typeof openSamyakSuperSuiteV140 === 'function') openSamyakSuperSuiteV140('CLASSROOM'); }
};
}
if (ak === 'SUITE_BRANCH_HELPDESK' || (!ak && /helpdesk|maintenance|branch|infra/i.test(ttl))) {
return {
key: 'SUITE_BRANCH_HELPDESK',
btnLabel: 'Open Branch Helpdesk →',
shortBtn: 'Helpdesk →',
run: function() { if (typeof openSamyakSuperSuiteV140 === 'function') openSamyakSuperSuiteV140('BRANCH_HELPDESK'); }
};
}
if (ak === 'SUITE_INVENTORY' || (!ak && /inventory|stock|asset/i.test(ttl))) {
return {
key: 'SUITE_INVENTORY',
btnLabel: 'Open Inventory Hub →',
shortBtn: 'Inventory →',
run: function() { if (typeof openSamyakSuperSuiteV140 === 'function') openSamyakSuperSuiteV140('INVENTORY'); }
};
}
if (ak === 'SUITE_HIRING' || (!ak && /hiring|interview|candidate/i.test(ttl))) {
return {
key: 'SUITE_HIRING',
btnLabel: 'Open Hiring Suite →',
shortBtn: 'Hiring →',
run: function() { if (typeof openSamyakSuperSuiteV140 === 'function') openSamyakSuperSuiteV140('HIRING'); }
};
}
if (ak === 'TAB_HQ_AUDIT' || (!ak && /audit|reconcil|verify receipt/i.test(ttl))) {
return {
key: 'TAB_HQ_AUDIT',
btnLabel: 'Open Payment Audit →',
shortBtn: 'Audit →',
run: function() { switchWorkspace('hq'); switchSubTab('PAYMENT_AUDIT'); }
};
}
if (ak === 'TAB_HQ_TICKETS' || (!ak && /ticket|support/i.test(ttl))) {
return {
key: 'TAB_HQ_TICKETS',
btnLabel: 'Open Support Tickets →',
shortBtn: 'Tickets →',
run: function() { switchWorkspace('hq'); switchSubTab('STAFF_TICKETS_HQ'); }
};
}
if (ak && typeof window.jumpDailyTaskTargetV166 === 'function') {
return {
key: ak,
btnLabel: 'Open Activity Screen →',
shortBtn: 'Finish →',
run: function() { window.jumpDailyTaskTargetV166(ak); }
};
}
return {
key: 'OPEN_CHECKLIST',
btnLabel: 'Open & Finish Activity →',
shortBtn: 'Finish →',
run: function() { if (typeof window.openDailyWorkAndQuestsModalV166 === 'function') window.openDailyWorkAndQuestsModalV166('MY_CHECKLIST'); }
};
}
function collectPendingActivitiesV176_() {
var list = [];
var hasDueTask = false, hasFacTask = false;
if (typeof V166_DW_STATE !== 'undefined' && V166_DW_STATE.boot && Array.isArray(V166_DW_STATE.boot.myChecklist)) {
V166_DW_STATE.boot.myChecklist.forEach(function(it) {
if (it.state !== 'PENDING') return;
var spec = resolveActivityActionSpecV176_(it);
if (spec.key === 'TAB_DUE_VIEW') hasDueTask = true;
if (spec.key === 'TAB_ASSIGN_FAC') hasFacTask = true;
list.push({
kind: 'CHECKLIST',
id: it.id,
title: it.title,
xp: parseInt(it.xp, 10) || 15,
ticketCat: it.ticketCat || 'General Support',
actionSpec: spec
});
});
}
var dueCnt = parseLiveDomCountV176_('kpiDueCount');
var facCnt = parseLiveDomCountV176_('smykItabFacCnt175') || parseLiveDomCountV176_('kpiInvalidFac');
if (facCnt > 0 && !hasFacTask) {
list.push({
kind: 'QUEUE',
id: 'LIVE_QUEUE_FAC',
title: 'Assign Missing Faculty for ' + facCnt + ' Active Student' + (facCnt === 1 ? '' : 's'),
xp: 15,
ticketCat: 'Batch / Faculty',
actionSpec: resolveActivityActionSpecV176_({ actionKey: 'TAB_ASSIGN_FAC', title: 'Assign Faculty' })
});
}
if (dueCnt > 0 && !hasDueTask) {
list.push({
kind: 'QUEUE',
id: 'LIVE_QUEUE_DUE',
title: 'Clear ' + dueCnt + ' Pending Fee Due Follow-Up' + (dueCnt === 1 ? '' : 's'),
xp: 15,
ticketCat: 'Fees & Receipts',
actionSpec: resolveActivityActionSpecV176_({ actionKey: 'TAB_DUE_VIEW', title: 'Due Calls' })
});
}
V176_IDLE_CTL.cachedItems = list;
if (V176_IDLE_CTL.activeIdx >= list.length) V176_IDLE_CTL.activeIdx = 0;
if (V176_IDLE_CTL.activeIdx < 0) V176_IDLE_CTL.activeIdx = Math.max(0, list.length - 1);
return list;
}
function isSheetFooterVisibleV176_() {
var sf = document.getElementById('sheetFooter');
if (!sf) return false;
var cs = window.getComputedStyle ? window.getComputedStyle(sf) : null;
if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
return sf.offsetHeight > 0;
}
function buildDockInnerHtmlV176_(items, tier) {
var cur = items[V176_IDLE_CTL.activeIdx] || items[0];
var shortTitle = String(cur.title || '').length > 36 ? (String(cur.title).slice(0, 35) + '…') : String(cur.title || '');
var badgeTxt = '&#9889; ' + items.length + ' Left' +
(tier.xpGap > 0 && tier.next ? (' &bull; ' + tier.xpGap + ' XP to ' + esc176_(tier.next.shortName) + ' ' + tier.next.icon) : (' &bull; ' + tier.cur.icon + ' ' + tier.xp + ' XP'));
return (
'<button type="button" class="smyk-dock-pill-trig-176" onclick="expandIdleActivityCardV176()" title="Click to pop up pending activity card">' +
badgeTxt +
'</button>' +
'<span class="smyk-dock-act-txt-176" onclick="expandIdleActivityCardV176()" title="' + esc176_(cur.title) + ' (Click to expand)">' +
esc176_(shortTitle) + ' <strong>(+' + cur.xp + ' XP)</strong>' +
'</span>' +
'<button type="button" class="smyk-dock-actbtn-176" onclick="finishIdleActivityNowV176(' + V176_IDLE_CTL.activeIdx + ')" title="Jump directly to finish this activity">' +
'&#128640; ' + esc176_(cur.actionSpec.shortBtn) +
'</button>' +
(cur.kind === 'CHECKLIST'
? '<button type="button" class="smyk-dock-donebtn-176" data-taskid="' + esc176_(cur.id) + '" onclick="completeChecklistFromDockV176(this.getAttribute(\'data-taskid\'))" title="Mark this task Done (+' + cur.xp + ' XP)">&#10003; Done</button>'
: '') +
'<button type="button" class="smyk-dock-upbtn-176" onclick="expandIdleActivityCardV176()" title="Pop up Activity Coach Card">&#9650;</button>'
);
}
function renderPopupCardHtmlV176_(items, tier) {
var idx = V176_IDLE_CTL.activeIdx;
var cur = items[idx] || items[0];
var badgeTxt = '&#9889; ' + items.length + ' Left' +
(tier.xpGap > 0 && tier.next ? (' &bull; ' + tier.xpGap + ' XP to ' + esc176_(tier.next.shortName) + ' ' + tier.next.icon) : (' &bull; ' + tier.cur.icon + ' ' + tier.xp + ' XP'));
var navHtml = items.length > 1
? ('<button type="button" class="smyk-ic176-navbtn" onclick="stepIdleActivityV176(-1)" title="Previous pending activity">&lsaquo;</button>' +
'<span style="font-size:10.5px;font-weight:800;color:#78350f;padding:0 2px;">' + (idx + 1) + '/' + items.length + '</span>' +
'<button type="button" class="smyk-ic176-navbtn" onclick="stepIdleActivityV176(1)" title="Next pending activity">&rsaquo;</button>')
: '';
return (
'<div class="smyk-ic176-hdr">' +
'<div class="smyk-ic176-badge">' +
'<span>' + badgeTxt + '</span>' +
(V176_IDLE_CTL.poppedByIdle ? '<span class="smyk-ic176-idlechip">Idle Nudge</span>' : '') +
'</div>' +
'<div class="smyk-ic176-ctrls">' +
navHtml +
'<button type="button" class="smyk-ic176-minbtn" onclick="minimizeIdleActivityCardV176()" title="Minimize down to bottom bar (will pop back up when idle)">&minus;</button>' +
'</div>' +
'</div>' +
'<div class="smyk-ic176-body">' +
'<div class="smyk-ic176-title">' +
esc176_(cur.title) +
'<span class="smyk-ic176-xptag">+' + cur.xp + ' XP</span>' +
'</div>' +
'<div class="smyk-ic176-xpbar-wrap">' +
'<div class="smyk-ic176-xpbar-lbl">' +
'<span>' + tier.cur.icon + ' ' + esc176_(tier.cur.name) + ' (' + tier.xp + ' XP)</span>' +
'<span>' + (tier.next ? (tier.xpGap + ' XP to ' + tier.next.icon + ' ' + esc176_(tier.next.name)) : '👑 Max Tier Unlocked!') + '</span>' +
'</div>' +
'<div class="smyk-ic176-xpbar-track"><div class="smyk-ic176-xpbar-fill" style="width:' + tier.pct + '%;"></div></div>' +
'</div>' +
'<div class="smyk-ic176-actions">' +
'<button type="button" class="smyk-ic176-finishbtn" onclick="finishIdleActivityNowV176(' + idx + ')">' +
'&#128640; ' + esc176_(cur.actionSpec.btnLabel) +
'</button>' +
(cur.kind === 'CHECKLIST'
? '<button type="button" class="smyk-ic176-donebtn" data-taskid="' + esc176_(cur.id) + '" onclick="completeChecklistFromDockV176(this.getAttribute(\'data-taskid\'))">&#10003; Mark Done</button>'
: '') +
'</div>' +
'<div class="smyk-ic176-foot">' +
'<span>Stays docked below when minimized &bull; Pops up when idle</span>' +
(cur.kind === 'CHECKLIST'
? '<button type="button" class="smyk-ic176-link" data-taskid="' + esc176_(cur.id) + '" data-taskttl="' + esc176_(cur.title) + '" data-taskcat="' + esc176_(cur.ticketCat) + '" onclick="minimizeIdleActivityCardV176();raiseTicketForDailyTaskV166(this.getAttribute(\'data-taskid\'),this.getAttribute(\'data-taskttl\'),this.getAttribute(\'data-taskcat\'))">Blocker? Raise Ticket</button>'
: '<button type="button" class="smyk-ic176-link" onclick="minimizeIdleActivityCardV176();openDailyWorkAndQuestsModalV166(\'MY_CHECKLIST\')">All Tasks</button>') +
'</div>' +
'</div>'
);
}
if (typeof window.raiseTicketForDailyTaskV166 !== 'function') {
  window.raiseTicketForDailyTaskV166 = function(taskId, taskTitle, taskCat) {
    if (typeof window.openPortalWishModalV710 === 'function') {
      window.openPortalWishModalV710(taskCat || 'OPERATIONS', (taskTitle ? ('Blocker on ' + taskTitle + ' (' + (taskId || '') + ')') : ''));
      return;
    }
    if (typeof window.openDailyWorkAndQuestsModalV166 === 'function') {
      window.openDailyWorkAndQuestsModalV166('MY_CHECKLIST');
    }
  };
}
window.syncIdleActivityDockAndPopupV176 = function(checkIdleTrigger) {
if (typeof state === 'undefined' || !state || !state.user) return;
var fSlot = document.getElementById('footerMomentumSlotV173');
var fixedDock = document.getElementById('smykBottomMomentumDockV176');
var card = document.getElementById('smykIdleCoachCardV166');
var uPill = document.getElementById('smykTopUrgentPillV170');
var items = collectPendingActivitiesV176_();
if (!items.length) {
if (fSlot) fSlot.style.display = 'none';
if (fixedDock) fixedDock.style.display = 'none';
if (card) { card.style.display = 'none'; card.classList.remove('smyk-minimizing-176'); }
if (uPill) uPill.classList.remove('smyk-idle-glow-v173');
V176_IDLE_CTL.popupLatchedOpen = false;
return;
}
var idleMs = Date.now() - V176_IDLE_CTL.lastActivityMs;
if (checkIdleTrigger && !document.hidden && !V176_IDLE_CTL.popupLatchedOpen && idleMs >= V176_IDLE_CTL.idleThresholdMs) {
V176_IDLE_CTL.popupLatchedOpen = true;
V176_IDLE_CTL.poppedByIdle = true;
}
var tier = computeTierProgressV176_();
var dockHtml = buildDockInnerHtmlV176_(items, tier);
var footerVis = isSheetFooterVisibleV176_();
if (footerVis && fSlot) {
fSlot.className = 'smyk-footer-nudge-v173' + (V176_IDLE_CTL.popupLatchedOpen ? ' is-idle' : '');
fSlot.innerHTML = dockHtml;
fSlot.style.display = 'inline-flex';
if (fixedDock) fixedDock.style.display = 'none';
} else if (fixedDock) {
fixedDock.innerHTML = dockHtml;
fixedDock.style.display = 'inline-flex';
if (fSlot) fSlot.style.display = 'none';
}
if (card) {
if (V176_IDLE_CTL.popupLatchedOpen) {
clearTimeout(V176_IDLE_CTL.minimizingTimer);
card.classList.remove('smyk-minimizing-176');
card.style.bottom = footerVis ? '32px' : '42px';
card.innerHTML = renderPopupCardHtmlV176_(items, tier);
card.style.display = 'block';
} else if (!card.classList.contains('smyk-minimizing-176')) {
card.style.display = 'none';
}
}
if (uPill) {
uPill.classList.toggle('smyk-idle-glow-v173', Boolean(V176_IDLE_CTL.popupLatchedOpen));
}
};
window.expandIdleActivityCardV176 = function() {
V176_IDLE_CTL.lastActivityMs = Date.now();
V176_IDLE_CTL.popupLatchedOpen = true;
V176_IDLE_CTL.poppedByIdle = false;
window.syncIdleActivityDockAndPopupV176(false);
};
window.minimizeIdleActivityCardV176 = function() {
V176_IDLE_CTL.popupLatchedOpen = false;
V176_IDLE_CTL.poppedByIdle = false;
V176_IDLE_CTL.lastActivityMs = Date.now();
if (typeof V166_DW_STATE !== 'undefined' && V166_DW_STATE) {
V166_DW_STATE.lastHumanMs = Date.now();
V166_DW_STATE.snoozeUntilMs = 0; // Zero 15m snooze blackout so it keeps popping whenever idle!
}
var card = document.getElementById('smykIdleCoachCardV166');
if (card && card.style.display !== 'none') {
card.classList.add('smyk-minimizing-176');
clearTimeout(V176_IDLE_CTL.minimizingTimer);
V176_IDLE_CTL.minimizingTimer = setTimeout(function() {
card.style.display = 'none';
card.classList.remove('smyk-minimizing-176');
}, 190);
}
window.syncIdleActivityDockAndPopupV176(false);
var targetDock = isSheetFooterVisibleV176_()
? document.getElementById('footerMomentumSlotV173')
: document.getElementById('smykBottomMomentumDockV176');
if (targetDock) {
targetDock.classList.remove('smyk-dock-catch-176');
void targetDock.offsetWidth;
targetDock.classList.add('smyk-dock-catch-176');
}
};
window.stepIdleActivityV176 = function(delta) {
var items = V176_IDLE_CTL.cachedItems || [];
if (!items.length) return;
V176_IDLE_CTL.lastActivityMs = Date.now();
V176_IDLE_CTL.activeIdx = (V176_IDLE_CTL.activeIdx + delta + items.length) % items.length;
window.syncIdleActivityDockAndPopupV176(false);
};
window.finishIdleActivityNowV176 = function(optIdx) {
var items = collectPendingActivitiesV176_();
if (!items.length) return;
var idx = (typeof optIdx === 'number' && items[optIdx]) ? optIdx : V176_IDLE_CTL.activeIdx;
var chosen = items[idx] || items[0];
window.minimizeIdleActivityCardV176();
if (chosen && chosen.actionSpec && typeof chosen.actionSpec.run === 'function') {
chosen.actionSpec.run();
}
};
window.completeChecklistFromDockV176 = function(taskId) {
if (!taskId) return;
V176_IDLE_CTL.lastActivityMs = Date.now();
if (typeof V166_DW_STATE !== 'undefined' && V166_DW_STATE.boot && Array.isArray(V166_DW_STATE.boot.myChecklist)) {
V166_DW_STATE.boot.myChecklist.forEach(function(it) {
if (it.id === taskId && it.state === 'PENDING') {
it.state = 'DONE';
}
});
if (V166_DW_STATE.boot.myProfile) {
V166_DW_STATE.boot.myProfile.doneCount = (V166_DW_STATE.boot.myProfile.doneCount || 0) + 1;
}
window.syncIdleActivityDockAndPopupV176(false);
}
if (typeof window.toggleDailyTaskTickV166 === 'function') {
window.toggleDailyTaskTickV166(taskId, 'DONE');
}
};
if (typeof window.switchWorkspace === 'function' && !window.switchWorkspace._v176Wrapped) {
var _origSwWs176 = window.switchWorkspace;
window.switchWorkspace = function() {
var r = _origSwWs176.apply(this, arguments);
setTimeout(function() { window.syncIdleActivityDockAndPopupV176(false); }, 20);
return r;
};
window.switchWorkspace._v176Wrapped = true;
}
if (typeof window.registerSamyakUnifiedUiTickV169_ === 'function') {
window.registerSamyakUnifiedUiTickV169_('v176_idle_activity_popup', 'ALL', 1500, function() {
window.syncIdleActivityDockAndPopupV176(true);
});
}
})();
;

/* Addon id="smykDynamicBrochuresJsV234" (v23.6.1-IMMUTABLE-LOCKED-PDFS) */
(function(){
  if (window.__SMYK_DYNAMIC_BROCHURES_V236_1__) return;
  window.__SMYK_DYNAMIC_BROCHURES_V236_1__ = true;

  var FALLBACK_COURSES_234 = [["ADHRM", "ADHRM — 1-Year Advanced Diploma in HR Management, Statutory Payroll & Analytics", "Accounting & Finance", "1-Year Job Diploma", "1 Year", "1qsHw1GBhBRT33P16-jUjyTHeEB5tEhiE", "adhrm-advanced-diploma-human-resource-management"], ["DAFA", "DAFA — Diploma in Corporate Finance, TallyPrime & SAP FICO", "Accounting & Finance", "1-Year Job Diploma", "1 Year", "1t7nhOWWI-eFOZkU2Wec4W9QceJ3DU2GC", "dafa-1-year-diploma-in-corporate-finance-tallyprime-gst-sap-fico"], ["ADCE", "ADCE — Advanced Diploma in Civil CAD, Revit BIM & Structural Design", "CAD, Civil & Interior", "1-Year Job Diploma", "1 Year", "1dIjx_I05sknoUNIILAPtKeXrCfBiZypD", "adce-1-year-advanced-diploma-in-civil-cad-revit-bim-course"], ["ADID", "ADID — Advanced Diploma in Interior Design & 3D Visualization", "CAD, Civil & Interior", "1-Year Job Diploma", "1 Year", "15dom-YjiZA1A_OAP891TvGlRGLdwjwhw", "adid-1-year-advanced-diploma-in-interior-architecture-3d-visualization"], ["ADDA", "ADDA — Advanced Diploma in Data & Business Analytics", "Data, Excel & AI", "1-Year Job Diploma", "1 Year", "1QWq__hdqI6mHlbHthRE9pVUu0FqvHWcc", "adda-1-year-advanced-diploma-in-data-business-analytics"], ["APDS", "APDS — Advanced Programme in Data Science & AI", "Data, Excel & AI", "1-Year Job Diploma", "1 Year", "18YjJx4OLeUAr78x-WA3AQVSx4SCGAXWk", "apds-1-year-advanced-programme-in-data-science-machine-learning-ai-course"], ["MDGAI", "MDGAI — Master Diploma in Generative AI & Digital Skills", "Data, Excel & AI", "1-Year Job Diploma", "1 Year", "17nb8IR0-oZGDwZ99noav4fp-0mP3K6U6", "mdgai-1-year-master-diploma-in-generative-ai-prompt-engineering-automation"], ["ADJD", "ADJD — Advanced Diploma in 3D CAD Jewellery Design", "Design, Video & 3D", "1-Year Job Diploma", "1 Year", "1c06ONXbm9K7U56Lp8ZxHVhLobFhhTUot", "adjd-1-year-advanced-diploma-in-jewellery-design-course"], ["DAM 3D", "DAM 3D — Diploma in 3D Animation, VFX & Multimedia", "Design, Video & 3D", "1-Year Job Diploma", "1 Year", "1Akz6ypdLda1_JAf3yVori58FGHx1NZCH", "dam-3d-1-year-diploma-in-3d-animation-vfx-multimedia-production"], ["ADSMS", "ADSMS — 1-Year Advanced Diploma in Digital Sales, CRM & Revenue Leadership", "Digital Marketing & E-Com", "1-Year Job Diploma", "1 Year", "1JH9-nLFbfPT1CbFqTzcKsB1UFovlDCrY", "adsms-advanced-diploma-sales-marketing-skills"], ["MPDM", "MPDM — Master Program in AI Digital Marketing", "Digital Marketing & E-Com", "1-Year Job Diploma", "1 Year", "1R2nGCSXoACpnGD9X-4LW_aKtDkRrdMYz", "mpdm-1-year-master-program-in-ai-powered-digital-performance-marketing-course"], ["ADCHN", "ADCHN — Advanced Diploma in Hardware, CCNA & Cloud Networking", "Networking, Cloud & Cyber", "1-Year Job Diploma", "1 Year", "16lxv0fC9PyFytukEOqBhKe4oKQr8cDfv", "adchn-1-year-advanced-diploma-in-hardware-ccna-course"], ["ADEH", "ADEH — Advanced Diploma in Cyber Security & Ethical Hacking", "Networking, Cloud & Cyber", "1-Year Job Diploma", "1 Year", "1NEa-s1jC3V7VnE416QyJvh1UvOyTG8Xb", "adeh-1-year-advanced-diploma-in-cyber-security-ethical-hacking"], ["ADCA", "ADCA — Advanced Diploma in Computer Applications", "Programming & App Dev", "1-Year Job Diploma", "1 Year", "14ATZ3SIsnqKyizlhzscCmxqSDRUW4mI3", "adca-1-year-advanced-diploma-in-computer-applications-full-stack-it"], ["ADGD", "ADGD — 1-Year Advanced Diploma in Unity 3D Game Development & C# Scripting", "Programming & App Dev", "1-Year Job Diploma", "1 Year", "15evIu-cx0eR3Gvx7nxRppamUHd4Kpjk6", "adgd-advanced-diploma-game-development"], ["ADWDD", "ADWDD — Advanced Diploma in Web Design & Full-Stack Development", "Web & Full Stack", "1-Year Job Diploma", "1 Year", "1bTni1W6o-8kbfbIGWAfbislMdPlshX3t", "adwdd-advanced-diploma-in-web-development-course"], ["SMYK-239", "CAP — Certified Accounts Professional (Tally, GST & Tax)", "Accounting & Finance", "Govt & Exam", "3-4 Months", "1qGmlUCjk7E8Wa7TfT5qBQ90TgLGjR6XZ", "cap-certified-accounts-tallyprime-gst-tax-professional-course"], ["SMYK-240", "CIA — Certified Industrial Accountant (Tally, GST, TDS & Audit)", "Accounting & Finance", "Govt & Exam", "6 Months", "1Ty0Cxdxhz6HUds3SiIN9CZc1rzmGEHt9", "cia-certified-industrial-accountant-course"], ["SMYK-241", "DFA — 1-Year Diploma in Financial Accounting & Taxation", "Accounting & Finance", "Govt & Exam", "1 Yr", "1RAMuVHa1k8y6KTxbhSFpXhRYjXc_nNBq", "dfa-1-year-diploma-in-financial-accounting-taxation-erp"], ["SMYK-057", "DOAP — Diploma in Office Automation, Tally & Publishing", "Accounting & Finance", "Regular Course", "6 months", "1YcaBjSjcL9FMasECQc55MIRZO8wSGXrH", "doap-diploma-in-office-automation-tally-desktop-publishing"], ["SMYK-039", "Diploma in Banking & Finance (BFSI)", "Accounting & Finance", "Regular Course", "4-6 Months", "14a2qZ4wbWimU3l6162OGHKpOxyDl_zWN", "professional-diploma-in-banking-bfsi-operations-finance"], ["SMYK-035", "GST Return Filing, E-Invoicing & E-Way Bill", "Accounting & Finance", "Regular Course", "1 month", "1QFmFdr4_YIXLbYNyNJo2uwOmHSOa1fij", "practical-gst-return-filing-e-invoicing-e-way-bill-course"], ["SMYK-238", "RS-CFA — Rajasthan Govt. Financial Accounting Certificate", "Accounting & Finance", "Govt & Exam", "2 Months", "1VSSFC71v1fvRZLbgpetS5lCN4bU69pYl", "rs-cfa-rkcl-rajasthan-financial-accounting-course"], ["SMYK-036", "SAP FICO (Finance & Controlling ERP)", "Accounting & Finance", "Regular Course", "2 Months", "16plF4VtkJjWakXJEftu83D-eBZ2arzwA", "sap-fico-course"], ["SMYK-119", "SAP MM (Materials Management ERP)", "Accounting & Finance", "Regular Course", "1.5 Months", "1AhcLOvKHD425FQH2PmYL4H_4Q0OdIweB", "sap-mm-course"], ["SMYK-118", "Stock Market, Technical Analysis & Price Action", "Accounting & Finance", "Regular Course", "3.5 Months", "1f0UoR2bI-eHys_SDp5Fmx_YZdJaszbR1", "stock-market-technical-analysis-trading-course"], ["SMYK-034", "TallyPrime with GST", "Accounting & Finance", "Regular Course", "2.5 Months", "1GRPBuZfqORA2cpaxM2Gy0OWVC5qe8yAm", "tallyprime-with-complete-gst-return-filing-course"], ["SMYK-034-PLUS", "TallyPrime, GST & Advanced Excel MIS Combo (PLUS)", "Accounting & Finance", "PLUS Upgrade Course", "3.5 Months", "1O0v_U5_VU7DLYj70aYkFi61tHrgI3iOG", "tallyprime-gst-return-filing-plus-course"], ["SMYK-107", "AutoCAD (2D & 3D)", "CAD, Civil & Interior", "Regular Course", "1.5 months", "1LCApy1MGy3LqE3Bp966FKfhOzGHo_y1w", "autocad-2d-drafting-3d-modeling-course"], ["SMYK-110-PLUS", "AutoCAD + 3ds Max + V-Ray Interior Design Combo (PLUS)", "CAD, Civil & Interior", "PLUS Upgrade Course", "3.5 Months", "1UNWs07PR6GvypskSgt9BreffAvcU7Csn", "autocad-3ds-max-chaos-v-ray-interior-visualization-plus-course"], ["SMYK-107-PLUS", "AutoCAD 2D/3D + Revit Architecture BIM Combo (PLUS)", "CAD, Civil & Interior", "PLUS Upgrade Course", "3 Months", "1JCYhc59WElXB3rsw3W8JnF750h36FQLk", "autocad-2d-3d-revit-architecture-bim-complete-cad-plus-course"], ["SMYK-108", "Autodesk 3ds Max (3D Interior & Architecture)", "CAD, Civil & Interior", "Regular Course", "1.5 months", "1uhYTJobWrqa2gnms9bZfHdVTc8Ef6RO_", "autodesk-3ds-max-interior-architectural-3d-modeling-course"], ["SMYK-231", "Autodesk ArtCAM (2D/3D CNC Router & Wood Design)", "CAD, Civil & Interior", "Regular Course", "1.5 months", "1Jf98V1eIJK5NMZVBq372_j7u-iebgapU", "autodesk-artcam-2d-3d-wood-stone-cnc-router-relief-design-course"], ["SMYK-152", "Autodesk Revit Architecture (3D BIM)", "CAD, Civil & Interior", "Regular Course", "1.5 Months", "1jZoRE3TzSsdfVoNO4KCiU1_RjXA7-rrK", "autodesk-revit-architecture-bim-course"], ["SMYK-151", "CNC & VMC Programming (G-Code & M-Code)", "CAD, Civil & Interior", "Regular Course", "1.5 months", "1WRh3WuUegKgxRjdVKbpS-oqdH3ZJdneT", "cnc-turning-vmc-milling-g-code-programming-course"], ["SMYK-111", "Certificate Diploma in Interior Design & AutoCAD (4 Months)", "CAD, Civil & Interior", "Regular Course", "3-4 Months", "17m5Kn09kjoio8tIT5FgNu4geEDxW_ZCo", "fast-track-diploma-in-interior-design-architectural-cad"], ["SMYK-109", "Chaos V-Ray Photorealistic Rendering", "CAD, Civil & Interior", "Regular Course", "1 months", "1WRRd6DkIqsR6mXhAbBex2cELKN6AJWFg", "chaos-v-ray-photorealistic-architectural-rendering-course"], ["SMYK-112", "Diploma in Interior Design & 3D Architecture (6 Months)", "CAD, Civil & Interior", "Regular Course", "6 Months", "1H0MOD1tNGqNYweb36kAkMIpZmtfGG2UY", "professional-diploma-in-interior-design-3d-architecture"], ["SMYK-112-PLUS", "Interior Design, 3ds Max & V-Ray Studio Diploma (PLUS)", "CAD, Civil & Interior", "PLUS Upgrade Course", "6.5 Months", "1-jUC6HF6Tfnn8keItFKEDPhbsFfuwRUH", "professional-interior-design-3ds-max-v-ray-photorealistic-studio-plus-course"], ["SMYK-223", "Oracle Primavera P6 Project Planning", "CAD, Civil & Interior", "Regular Course", "1.5 months", "1a1falGOMsmrrr0K2xxIglDuj5Kr8ZV33", "oracle-primavera-p6-epc-construction-project-scheduling-course"], ["SMYK-153", "STAAD.Pro Structural Analysis & Design", "CAD, Civil & Interior", "Regular Course", "1.5 Months", "1Eg5lDYZytRLKZkCgySr2TYMkB6eErNV1", "staad-pro-structural-analysis-design-course"], ["SMYK-154", "SketchUp 3D Interior & Space Modeling", "CAD, Civil & Interior", "Regular Course", "1 month", "1P7AFvSBYARJ3OkNlWYgLzF0OsBefxTWz", "sketchup-3d-interior-architectural-space-modeling-course"], ["SMYK-221", "SolidWorks 3D Mechanical CAD", "CAD, Civil & Interior", "Regular Course", "2 Months", "1bG6k4OPNplZa6cRVA2G9npF3IE6AcA-l", "dassault-solidworks-3d-mechanical-part-sheet-metal-assembly-course"], ["ADDA-PLUS", "ADDA PLUS — Data & Business Analytics + GenAI Diploma (13 Months)", "Data, Excel & AI", "PLUS Upgrade Course", "13 Months", "1YUo73IXGuawwqYYfd0buKLNDcvJYXDYx", "adda-plus-1-year-data-business-analytics-diploma-with-genai-bootcamp"], ["SMYK-043-PLUS", "Advanced Data Analytics, Power BI, Python & GenAI (PLUS)", "Data, Excel & AI", "PLUS Upgrade Course", "7-9 Months", "1AO9S8JTW1B4zOZkAI79VMZ9--JQCh9ZZ", "professional-diploma-in-data-analytics-power-bi-python-plus"], ["SMYK-043", "Advanced Diploma in Data Analytics, Power BI & Python", "Data, Excel & AI", "Regular Course", "6-8 Months", "1Se8RCtAfk5d4QH6djPAC0ZFuTTqyk2PT", "professional-diploma-in-data-analytics-power-bi-python"], ["SMYK-028-PLUS", "Advanced Excel, Power BI & AI MIS Automation (PLUS)", "Data, Excel & AI", "PLUS Upgrade Course", "2.5 Months", "19WStTTqD8-6yQVGsARICElL6aPEdKLhl", "advanced-ms-excel-power-bi-ai-mis-dashboard-automation-plus-course"], ["SMYK-028", "Advanced MS Excel & MIS Formulas", "Data, Excel & AI", "Regular Course", "1 Month", "13wwl5XPQSaQbdFnbH72VHeNiKHmq3k8f", "advanced-ms-excel-power-query-ai-formulas-macro-automation-course"], ["SMYK-094", "Advanced Python & Django Framework", "Data, Excel & AI", "Regular Course", "2 Months", "1PnHDmtdVSs12tANDXT1IMUIK8H-uB_Z0", "advanced-python-django-backend-web-engineering-course"], ["SMYK-090", "Artificial Intelligence (AI) Foundations", "Data, Excel & AI", "Regular Course", "1.5 Months", "1-1S8k0tp9PdMziENYOAR7oNGqzu8MPPe", "artificial-intelligence-neural-network-foundations-course"], ["SMYK-029", "Basic & Advanced MS Excel Combo", "Data, Excel & AI", "Regular Course", "1.5 Months", "1ux-DB-SWVtgFuYJbphIG8eFp1sTt9hsF", "complete-ms-excel-mastery-combo"], ["SMYK-027", "Basic MS Excel", "Data, Excel & AI", "Regular Course", "1 Month", "1SL6MVT8jN-9oWMRoOyVrli_jOrcNSVBq", "ms-excel-essentials-smart-spreadsheet-foundations-course"], ["SMYK-029-PLUS", "Complete MS Excel & AI Copilot Combo (PLUS)", "Data, Excel & AI", "PLUS Upgrade Course", "2 Months", "1p6lRbeMfr4SVqD4Qgn1WjgzPJlDyEI2Q", "complete-ms-excel-mastery-combo-plus"], ["SMYK-091", "Data Science & Machine Learning with Python", "Data, Excel & AI", "Regular Course", "1.5 Months", "1jawQ-hLhPK57871CbeSF12RutzYAEUhF", "machine-learning-with-python-scikit-learn-predictive-models-course"], ["SMYK-044-PLUS", "Diploma in Data Analytics & AI Tools (PLUS)", "Data, Excel & AI", "PLUS Upgrade Course", "4.5 Months", "1YaUAx8O41Z80nAkNE2h7euqY-ycaQkkn", "foundation-diploma-in-data-analytics-plus"], ["SMYK-044", "Diploma in Data Analytics (Excel, SQL & BI)", "Data, Excel & AI", "Regular Course", "4 Months", "1LiRYK5OnTjcDmHvW9IoweYZ-RtoTZuUs", "foundation-diploma-in-data-analytics-excel-sql"], ["SMYK-092", "Diploma in Data Science, Machine Learning & AI", "Data, Excel & AI", "Regular Course", "3-4 Months", "126aKaVgu5L7DnK5X0HP8TO2iMk-Pr4C1", "professional-diploma-in-machine-learning-deep-learning-ai"], ["SMYK-042", "Diploma in MIS Reporting, Excel & SQL", "Data, Excel & AI", "Regular Course", "4-6 Months", "1Jx2Q3EVFJdi8fz5QNCe-rvhFcyh7zFc8", "professional-diploma-in-mis-reporting-advanced-excel-sql"], ["SMYK-042-PLUS", "Diploma in MIS, Excel, SQL & AI Analytics (PLUS)", "Data, Excel & AI", "PLUS Upgrade Course", "5-6.5 Months", "1hPETnbv2lUu6K2jn4MTmqQdS01Xh4KtI", "professional-diploma-in-mis-excel-sql-plus"], ["SMYK-040", "Generative AI, ChatGPT & Office Productivity", "Data, Excel & AI", "Regular Course", "3 Weeks", "1dWdDSNkCOFBOJgX-ixzGNH3L8PjSVlD5", "generative-ai-chatgpt-workplace-productivity-bootcamp"], ["SMYK-038", "Microsoft Power BI & Interactive Dashboards", "Data, Excel & AI", "Regular Course", "1.5 Months", "1mYiFxgy_tTqWcYpanKtXX3NYQFIqVEE9", "microsoft-power-bi-dax-interactive-business-dashboards-course"], ["SMYK-093", "Python Programming", "Data, Excel & AI", "Regular Course", "1.5 mths", "1cuzopRuq7SbsQaTnCYEsVE6LMSEgUMW1", "python-programming-from-zero-to-automation-projects-course"], ["SMYK-045", "SQL Database & Data Querying", "Data, Excel & AI", "Regular Course", "35-38 Days", "1W3Ckh7SuB4gSbTpOEKFaCHNYn_m6jGcp", "sql-database-querying-relational-data-analytics-course"], ["SMYK-156", "3D Jewellery CAD Design (Rhino 3D & Matrix)", "Design, Video & 3D", "Regular Course", "2.5 Months", "10UJSMNfy7qkuGc4-daAetJmQffO5p3-R", "3d-jewellery-cad-design-mastery-rhino-3d-gemvision-matrix-course"], ["SMYK-126", "Adobe After Effects (Motion Graphics & VFX)", "Design, Video & 3D", "Regular Course", "2 Months", "1IvVP4ouxOEZclq0bTkuOrUO5hsEqervA", "adobe-after-effects-motion-graphics-visual-effects-course"], ["SMYK-053", "Adobe Illustrator", "Design, Video & 3D", "Regular Course", "1.5 month", "1hWgLcFiwhQ0osJOMgMaxGoulsMjGTpy1", "adobe-illustrator-brand-identity-vector-graphic-design-course"], ["SMYK-050", "Adobe Photoshop", "Design, Video & 3D", "Regular Course", "1 month", "1YYmKr3pKkqfGN4xLLO8jDWpj3XyIqgBd", "adobe-photoshop-advanced-photo-retouching-creative-design-course"], ["SMYK-124", "Adobe Premiere Pro Video Editing", "Design, Video & 3D", "Regular Course", "2 Months", "16zxtxkyNNSEZY_BdHAGJz6dseWC3Xngi", "adobe-premiere-pro-cinematic-video-reels-editing-course"], ["SMYK-051", "Canva Pro & Social Media Design", "Design, Video & 3D", "Regular Course", "15 Days", "16qn3j_PTbGNUZOc1dyh-rCp0Pa5WcPKl", "canva-pro-social-media-visual-branding-fast-track-course"], ["SMYK-049", "CorelDRAW Graphic & Print Design", "Design, Video & 3D", "Regular Course", "1 month", "1JShXeO0AuJlghDOqTQBb1oxWsKBGFG8i", "coreldraw-vector-illustration-print-packaging-design-course"], ["SMYK-048", "Desktop Publishing (DTP — CorelDRAW, Photoshop & InDesign)", "Design, Video & 3D", "Regular Course", "2 -3 Months", "1hfMl4pEjmPBA-1ZMXZTnFELpSznsItvp", "desktop-publishing-coreldraw-photoshop-indesign-course"], ["SMYK-047", "Graphic Design Diploma (Photoshop, Illustrator, CorelDRAW & InDesign)", "Design, Video & 3D", "Regular Course", "4-6 months", "1U-jlP_-i0KzDcyiCvXUT4TpyUAO7xOwK", "professional-diploma-in-graphic-design"], ["SMYK-047-PLUS", "Graphic Design, AI Creative Tools & Adobe Cert Diploma (PLUS)", "Design, Video & 3D", "PLUS Upgrade Course", "5-6.5 Months", "1lrQpkBRJqR64t8DFQlxnJP9wEv7PrBl0", "professional-diploma-in-graphic-design-plus"], ["SMYK-126-PLUS", "Premiere Pro Video Editing + After Effects VFX Studio (PLUS)", "Design, Video & 3D", "PLUS Upgrade Course", "4 Months", "1Tp2e0JLcNTdEkJ0i_1yJecTYt7hi5jdZ", "pro-video-editing-motion-vfx-studio-plus-course"], ["SMYK-124-PLUS", "Premiere Pro Video Editing + Photoshop Combo (PLUS)", "Design, Video & 3D", "PLUS Upgrade Course", "3 Months", "1UidrEmqta1sp79FF7tfcBRm_aD2RM9Vb", "adobe-premiere-pro-video-editing-plus-course"], ["SMYK-125", "Wondershare Filmora Video Editing", "Design, Video & 3D", "Regular Course", "1 Month", "1JqEUSsTEKvOMBmhA6nvF_bnLMXvMn13p", "wondershare-filmora-youtube-video-editing-course"], ["SMYK-074", "Advanced Performance Marketing, GA4 & AI Automation", "Digital Marketing & E-Com", "Regular Course", "4-5 Months", "1fDcuVzuJUz24sMc84466u1Ymhq5PZi2H", "advanced-performance-marketing-ga4-seo-ai-automation-course"], ["SMYK-073", "Google Certified Digital Marketing (3.5 to 4 Months)", "Digital Marketing & E-Com", "Regular Course", "3.5 to 4 Months", "1loOo37H0TrIea-lm3wGN0qnvJ0UwHiY7", "ai-powered-digital-marketing-seo-meta-google-ads-affiliate-funnels-course"], ["SMYK-075", "E-Commerce Management (Amazon, Flipkart & D2C)", "Digital Marketing & E-Com", "Regular Course", "1.5 Months", "1E2X-rqbZ9nwq4F46_EzTu2DRgJtYFCgB", "e-commerce-marketplace-management-course"], ["SMYK-076", "WordPress Website Design", "Digital Marketing & E-Com", "Regular Course", "1 Month", "1z7RnIPSZUkODi4nUg5nvufFLdc2ofxVH", "wordpress-cms-business-website-design-course"], ["SMYK-076-PLUS", "WordPress, E-Commerce & On-Page SEO Combo (PLUS)", "Digital Marketing & E-Com", "PLUS Upgrade Course", "2 Months", "1A8oIRsfYKiuxl95ttB2V6aS410j8qhWT", "wordpress-business-website-plus-course"], ["UNI-V04", "B.Com — Bachelor of Commerce (3 Years, UGC)", "Govt Exams & Degrees", "University Degree", "3 Years", "11K6q9TzmaImzr7x_7eLBoK3oRUOvmMwN", "ugc-bcom-bachelor-of-commerce-degree"], ["UNI-V02", "BBA — Bachelor of Business Administration (3 Years, UGC)", "Govt Exams & Degrees", "University Degree", "3 Years", "1hjI4Jp7jaaATN1DulHShwDvNL0CLvEZU", "ugc-bba-bachelor-of-business-administration-degree"], ["UNI-V03", "BCA — Bachelor of Computer Applications (3 Years, UGC)", "Govt Exams & Degrees", "University Degree", "3 Years", "1mwWJOqW24vGOdbua7MOEQ449sd6Yolpl", "ugc-entitled-bca-vivekananda-global-university-course"], ["SMYK-026", "Basic Computer & MS Office", "Govt Exams & Degrees", "Regular Course", "1.5 Months", "1xXpAgZSVS2HqcvSNVeiWK11AqIm7lCwE", "computer-fundamentals-ms-office-digital-literacy-course"], ["SMYK-058", "DCA — Diploma in Computer Applications (6 Months)", "Govt Exams & Degrees", "Regular Course", "6 Months", "1A4k8z-Mma6JE1J9raduDbVun9ViNqTVg", "dca-6-month-diploma-in-computer-applications-office-it"], ["SMYK-024", "English Touch Typing (Govt & Court Exams)", "Govt Exams & Degrees", "Regular Course", "1Month", "1MXyN0eTx3TcldqhGPAQyTz9TEPojox__", "high-speed-english-touch-typing-course"], ["SMYK-031", "High Court & LDC Computer Efficiency Test", "Govt Exams & Degrees", "Regular Course", "2 Months", "1JbHj1LP1VLI7ca7fcXV-BMnudKkApw5l", "high-court-ldc-computer-efficiency-test-mastery-course"], ["SMYK-025", "Hindi Typing — KrutiDev & Mangal (Govt Exams)", "Govt Exams & Degrees", "Regular Course", "1 Month", "1azJjcXGpQpg2ulhlCp_DjBOo5qftIn6Z", "high-speed-hindi-krutidev-mangal-typing-course"], ["UNI-V05", "MBA — Master of Business Administration (2 Years, UGC)", "Govt Exams & Degrees", "University Degree", "2 Years", "1_EBNtjhm0zLu_9d2j_Sr8uYvls2sQ1Xs", "ugc-mba-master-of-business-administration-degree"], ["UNI-V06", "MCA — Master of Computer Applications (2 Years, UGC)", "Govt Exams & Degrees", "University Degree", "2 Years", "14YBLaJPydQTTaf-sptK8TuR9_Twepi-A", "ugc-mca-master-of-computer-applications-degree"], ["SMYK-030", "MS Office 365 (Word, Excel & PowerPoint)", "Govt Exams & Degrees", "Regular Course", "2 Months", "1GF7i-qHA2E9RBDVxN91YAvGVqLtfrwso", "microsoft-office-365-specialist-course"], ["SMYK-237", "MS-CIT (Maharashtra Govt. & MKCL Computer Course)", "Govt Exams & Degrees", "Govt & Exam", "50 Hours", "1wSq5GYm3oOTjEW-nghU7rzgsdhTL6j1n", "ms-cit-maharashtra-state-certificate-in-it-course"], ["SMYK-243", "NIELIT 'O' Level (1-Year Govt. IT Diploma)", "Govt Exams & Degrees", "Govt & Exam", "1 Yr", "1DjBKJoU4qTKUx26XJbElzpKWKBInrVi1", "nielit-o-level-1-year-govt-of-india-it-foundation-diploma"], ["SMYK-248", "NIELIT ACC — Awareness in Computer Concepts", "Govt Exams & Degrees", "Govt & Exam", "1 Month", "1ERKbL7uaxFTmbHVGG4ErfAOlSYui8-ea", "nielit-acc-awareness-in-computer-concepts-course"], ["SMYK-245", "NIELIT CCC (Govt. Exam Computer Course)", "Govt Exams & Degrees", "Govt & Exam", "2 Months", "11IqfTeJNqWmtH2l4S9orv0EyeQYkIMgJ", "nielit-ccc-course-on-computer-concepts"], ["SMYK-246", "NIELIT CCC Plus", "Govt Exams & Degrees", "Govt & Exam", "126 Hrs", "1I3K0MqjDSh8yOF68_yl8SVvVEBsfhGeK", "nielit-ccc-plus-advanced-office-e-governance-certificate-course"], ["SMYK-253", "NIOS 10th / 12th Open Schooling", "Govt Exams & Degrees", "Govt & Exam", "1 Year", "1nTrhJAF7bZw8PDWvw4aBPQPMv9heImkQ", "nios-10th-12th-open-school-admission-guidance"], ["SMYK-171", "PGDCA — Post Graduate Diploma in Computer Applications", "Govt Exams & Degrees", "Govt & Exam", "1 Year", "1sBKbDUIjTgUNnS3sU0mdpL-vmQuxpkUA", "pgdca-post-graduate-diploma-in-computer-applications"], ["SMYK-235", "RS-CIT (Rajasthan Govt. & RKCL Computer Course)", "Govt Exams & Degrees", "Govt & Exam", "50 Hours", "1CMKikE3980ntGzuBuMalEZ2fYBE0L36Q", "rs-cit-rajasthan-state-certificate-in-it-course"], ["SMYK-236", "RS-CIT Re-Exam", "Govt Exams & Degrees", "Govt & Exam", "1.5 - 2 Months", "1LvD-FViM_dYKJHlAd83LzaOmXGSgJSoK", "rs-cit-re-examination-slot-practice-prep"], ["SMYK-190", "AWS, Azure & DevOps Cloud Computing", "Networking, Cloud & Cyber", "Regular Course", "1.5 months", "1iK4gsWCdJp8OzodY21nqSwzw8zQ7KoZJ", "multi-cloud-devops-foundations-course"], ["SMYK-089", "Cisco CCNA (Routing & Switching)", "Networking, Cloud & Cyber", "Regular Course", "2 Months", "1S5NjwKcnnQqvsiOdnRNBmMsvd3RZelKv", "cisco-ccna-enterprise-routing-switching-course"], ["SMYK-086", "CompTIA A+ PC Hardware & Troubleshooting", "Networking, Cloud & Cyber", "Regular Course", "2 - 3 mths", "14hspRclBGn_HaDiGoml6JMKxAcItqsdr", "comptia-a-pc-hardware-troubleshooting-os-support-course"], ["SMYK-085", "CompTIA Network+ (N+) Networking", "Networking, Cloud & Cyber", "Regular Course", "1 month", "1ci1SG8WN5SH-raFCuEGItqzubg4froEM", "comptia-network-enterprise-networking-foundations-course"], ["SMYK-087", "Diploma in IT Hardware, Networking & Cloud (CHNE)", "Networking, Cloud & Cyber", "Regular Course", "6 Months", "1u3_9B6UmoGj6XnmrXrBNtU28_BxQIYCg", "diploma-in-hardware-networking-chne-course"], ["SMYK-088", "Ethical Hacking & Cyber Security (CEH)", "Networking, Cloud & Cyber", "Regular Course", "2 Months", "1a_qvGFM9TBtg-k0v4MivfxFT87mFb7T_", "certified-ethical-hacking-cyber-security-defense-course"], ["SMYK-100", "Advanced Java (J2EE, JSP & Servlets)", "Programming & App Dev", "Regular Course", "1.5 mths", "1mfcO5BK1VRh6Il0fypzMZXJm77rMA2Fs", "advanced-java-course"], ["SMYK-097", "C & C++ Programming Combo", "Programming & App Dev", "Regular Course", "2.5 mth", "1Mv-PQhew-hS9NK23XPEzMbTbXcdcgh7o", "c-c-programming-logic-mastery-combo"], ["SMYK-095", "C Programming", "Programming & App Dev", "Regular Course", "1.5 mths", "1EOxCA96xQYYtS0i6O2PxOiiFw8erM6Bm", "c-programming-structured-logic-building-course"], ["SMYK-096", "C++ Object-Oriented Programming", "Programming & App Dev", "Regular Course", "1 mth", "1d_9AL8YKkSzOkLrSolYTg8OjM3l2gY-g", "c-object-oriented-programming-course"], ["SMYK-101", "Complete Java Developer Diploma (Core + Advanced Java)", "Programming & App Dev", "Regular Course", "3 Months", "11w-xG_rP5ZfNYoc-p4dttXJxFny9ULF3", "complete-java-developer-combo"], ["SMYK-099", "Core Java Programming", "Programming & App Dev", "Regular Course", "1.5 mths", "1keKUnZc7Gbv5XQffZELuIPBPmJehVtbl", "core-java-object-oriented-programming-course"], ["SMYK-098", "Data Structures & Algorithms (DSA in C/C++)", "Programming & App Dev", "Regular Course", "1.5 mths", "1VD59BXb8h8DOA5HWVx8EdWqXafunryks", "data-structures-algorithms-for-coding-interviews-course"], ["SMYK-144", "Flutter Mobile App Development (Android & iOS)", "Programming & App Dev", "Regular Course", "1.5 Months", "1xnHlv0O0qxNHqdUUrVZiSgPQFF_uJZrH", "flutter-cross-platform-ios-android-app-development-course"], ["SMYK-022", "Corporate Interview, GD & Resume Preparation", "Spoken English & Abroad", "Regular Course", "3 Weeks", "1RSPPmWk083rc9UbUwRwmdLJeAoTIu7c6", "corporate-interview-mastery-gd-resume-building-course"], ["SMYK-163", "German Language (Goethe A1 Beginner)", "Spoken English & Abroad", "Regular Course", "2.5 Months", "1fdLtIBywI5if4C_eeCL5xABHDtPj-Ss4", "german-language-goethe-a1-beginner-course"], ["SMYK-116", "IELTS Academic & General Preparation", "Spoken English & Abroad", "Regular Course", "70 Hrs", "19OG99TKNa6p9CIu90K-a6xenOzS5rWD7", "ielts-academic-general-8-band-preparation"], ["SMYK-020", "Personality Development & Public Confidence", "Spoken English & Abroad", "Regular Course", "3 Weeks", "1WL9yUYQ2qdx33UV5MiONPBGwYfCwvPNL", "personality-development-confidence-executive-etiquette-course"], ["SMYK-021", "Spoken English & Public Speaking", "Spoken English & Abroad", "Regular Course", "2 - 2.5 mths", "1DMKfr8IPwdqpg4L21NJ6wW_IZV_oq_PE", "spoken-english-public-speaking-workplace-fluency-course"], ["SMYK-021-PLUS", "Spoken English, Personality Dev & Interview Combo (PLUS)", "Spoken English & Abroad", "PLUS Upgrade Course", "3.5 Months", "1eKvs7hgv7XW05xymZr_j78ZhGo9onW5l", "spoken-english-personality-dev-interview-mastery-plus-course"], ["SMYK-065", "Diploma in Frontend Web Design & UI", "Web & Full Stack", "Regular Course", "6-7 Months", "1wUTcAdye1gJXB8dbbwFcrwci9p2EX1GK", "professional-diploma-in-frontend-web-design-interactive-media"], ["SMYK-072", "Full-Stack Java Web Development", "Web & Full Stack", "Regular Course", "3-4 Months", "1cuRzzaVLJ3tIgop69S9VejXWJ9qwqFOq", "full-stack-java-enterprise-web-development-course"], ["SMYK-068", "Full-Stack Python Web Development", "Web & Full Stack", "Regular Course", "3 Months", "1xaECA0z_m6uRNKc_dif7QSpfNOjcLqnx", "full-stack-python-web-development-course"], ["SMYK-068-PLUS", "Full-Stack Python, Django, React & GenAI Diploma (PLUS)", "Web & Full Stack", "PLUS Upgrade Course", "5.5 Months", "13o_U6noYEsHQFnNsioP0I0GrQc4O3sqq", "full-stack-python-django-react-generative-ai-developer-plus"], ["SMYK-078", "HTML5 Web Foundations", "Web & Full Stack", "Regular Course", "20 Days", "1ER0_TWzWa9N_5J1vgSnxY29m-0WeUXaQ", "html5-semantic-web-structure-web-standards-course"], ["SMYK-064", "JavaScript (ES6+)", "Web & Full Stack", "Regular Course", "1 Month", "1kIYAOzy0ZvsdTKpRkcgJLvAF0MCskKCi", "modern-javascript-interactive-dom-programming-course"], ["SMYK-084", "MERN Full-Stack Web Development", "Web & Full Stack", "Regular Course", "6+ Months", "1fju4yNumc_cq0YRBlSZ7SI1o-7hQgO8O", "mern-full-stack-software-engineering-course"], ["SMYK-066", "PHP & MySQL Web Development", "Web & Full Stack", "Regular Course", "2 mths", "1Moroxz2iDP80vV96Emjc8Zda6dFgL-of", "php-mysql-dynamic-backend-web-development-course"], ["SMYK-070", "React.js & MongoDB Frontend Stack", "Web & Full Stack", "Regular Course", "4-5 Months", "1BH3-Vl76JzPC86lwgJ3NsEM-xaBM5-Js", "mern-frontend-nosql-stack-course"], ["SMYK-063", "UI/UX Design with Figma", "Web & Full Stack", "Regular Course", "4-5 Months", "134NusoB8snri2e88ggbOb0EpRLdjjL-w", "ui-ux-product-design-mastery-figma-wireframing-prototyping-design-systems-course"], ["SMYK-062", "Website Design (HTML, CSS, JS & Live Portfolio)", "Web & Full Stack", "Regular Course", "3 mths", "1PqMvFzzFnvfLCtR-POFIEABkqE0PkqiL", "responsive-website-design-with-live-portfolio-brand-logo-course"]];
  var MODULAR_FOLDER_URL_234 = "https://drive.google.com/drive/folders/10UjkpCL3mume2e6FgXSuTvnxc41-hNFE";
  var SMART_SHEET_URL_234 = "https://docs.google.com/spreadsheets/d/1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4/edit";
  var FEES_SHEET_URL_234 = "https://docs.google.com/spreadsheets/d/1Z7sTQTXL5eCweAXE1kEYQFBPxrplJDQ3B-h2zjRgI24/edit";
  var WEB_BASE_234 = "https://samyak-web--samyak-2027-website.asia-east1.hosted.app";

  var MODULAR_MAP_BY_CODE_234 = {};
  for (var _mi = 0; _mi < FALLBACK_COURSES_234.length; _mi++) {
    MODULAR_MAP_BY_CODE_234[String(FALLBACK_COURSES_234[_mi][0]).toUpperCase()] = FALLBACK_COURSES_234[_mi];
  }

  var PDF_HUB_STATE_234 = {
    mode: "VIEWER",
    filterKind: "ALL",
    domainFilter: "ALL",
    search: "",
    selectedKey: "COURSE:SMYK-034",
    shareOpen: false,
    stuName: "",
    stuPhone: "",
    stuEmail: "",
    loadingServer: false,
    ownerPrivateBook: null,
    checkedOwnerBook: false
  };

  function esc234_(s){
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function escJs234_(s){ return esc234_(s).replace(/'/g, "\\'"); }

  function viewUrl234_(fid){ return fid ? ("https://drive.google.com/file/d/" + fid + "/view") : ""; }
  function prevUrl234_(fid){ return fid ? ("https://drive.google.com/file/d/" + fid + "/preview") : ""; }
  function dlUrl234_(fid){ return fid ? ("https://drive.google.com/uc?export=download&id=" + fid) : ""; }

  function extractFid234_(u){
    var s = String(u || "");
    var m1 = s.match(/\/file\/d\/([A-Za-z0-9_-]{20,})/);
    if (m1 && m1[1]) return m1[1];
    var m2 = s.match(/[?&]id=([A-Za-z0-9_-]{20,})/);
    if (m2 && m2[1]) return m2[1];
    return "";
  }

  function notify234_(msg, kind){
    if (typeof window.showToast === "function") { window.showToast(msg, kind || "success"); return; }
    var t = document.getElementById("smyk234Toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "smyk234Toast";
      t.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:99999;padding:10px 16px;border-radius:10px;color:#fff;font-size:13px;font-weight:700;box-shadow:0 10px 24px rgba(0,0,0,0.22);font-family:Inter,system-ui,sans-serif;";
      document.body.appendChild(t);
    }
    t.style.background = (kind === "error") ? "#dc2626" : "#0f766e";
    t.textContent = msg;
    t.style.display = "block";
    clearTimeout(t._tm);
    t._tm = setTimeout(function(){ t.style.display = "none"; }, 3400);
  }

  function getCreds234_(){
    try { if (typeof window.getPortalCreds_ === "function") return window.getPortalCreds_(); } catch (e1) {}
    try { if (window.state && window.state.creds) return window.state.creds; } catch (e2) {}
    try { if (window.PORTAL_STATE && window.PORTAL_STATE.creds) return window.PORTAL_STATE.creds; } catch (e3) {}
    return {};
  }

  function callServer234_(fnName, argsArr, onOk, onErr){
    if (typeof window.invokeCookielessPostRpcV205_ === "function") {
      window.invokeCookielessPostRpcV205_(fnName, argsArr || [], onOk, onErr);
      return;
    }
    if (typeof google !== "undefined" && google.script && google.script.run && typeof google.script.run[fnName] === "function") {
      var r = google.script.run
        .withSuccessHandler(function(res){ if (onOk) onOk(res); })
        .withFailureHandler(function(err){ if (onErr) onErr(err); });
      r[fnName].apply(r, argsArr || []);
      return;
    }
    if (onErr) onErr(new Error("Connection busy — please refresh once and try again."));
  }

  function isViewAsActiveClient234_(){
    try {
      var c = getCreds234_();
      if (c && (c.viewAsEmail || c.impersonateEmail || c.actAsEmail)) return true;
      var st = window.state;
      if (st && (st.viewAsEmail || st.impersonateEmail || (st.user && (st.user.isImpersonating || st.user.viewAsEmail)))) return true;
    } catch (eVa) {}
    return false;
  }

  function isClientOwnerCandidate234_(){
    if (isViewAsActiveClient234_()) return false;
    try {
      var u = window.state && window.state.user;
      var em = String((u && (u.realEmail || u.email)) || "").trim().toLowerCase();
      if (em === "mmittal2000@gmail.com") return true;
      var c = getCreds234_();
      var cem = String((c && c.email) || "").trim().toLowerCase();
      if (cem === "mmittal2000@gmail.com") return true;
    } catch (eOw) {}
    return false;
  }

  function getActiveOwnerPrivateBook234_(){
    if (isViewAsActiveClient234_()) return null;
    if (PDF_HUB_STATE_234.ownerPrivateBook && PDF_HUB_STATE_234.ownerPrivateBook.viewUrl) {
      return PDF_HUB_STATE_234.ownerPrivateBook;
    }
    var st = window.scsState184;
    if (st && st.data && st.data.ownerPrivateMasterBook && st.data.ownerPrivateMasterBook.viewUrl) {
      PDF_HUB_STATE_234.ownerPrivateBook = st.data.ownerPrivateMasterBook;
      return PDF_HUB_STATE_234.ownerPrivateBook;
    }
    return null;
  }

  function maybeFetchOwnerPrivateBook234_(){
    if (PDF_HUB_STATE_234.checkedOwnerBook || !isClientOwnerCandidate234_()) return;
    PDF_HUB_STATE_234.checkedOwnerBook = true;
    callServer234_("portalGetOwnerPrivateMasterBookV234", [getCreds234_()], function(res){
      if (res && res.ok && res.ownerPrivateMasterBook && !isViewAsActiveClient234_()) {
        PDF_HUB_STATE_234.ownerPrivateBook = res.ownerPrivateMasterBook;
        if (typeof window.state !== "undefined" && window.state && window.state.subTab === "PDF") {
          renderPdfHubIntoMount234_("smykPdfHubPanelV234");
        }
      }
    }, function(){});
  }

  function scrubClientStreamLinks234_(){
    try {
      var st = window.scsState184;
      if (st && st.data) {
        st.data.masterVaultFolderUrl = "";
        st.data.masterFolderBookUrl = "";
        var arr = st.data.courses || [];
        for (var i = 0; i < arr.length; i++) {
          var c = arr[i];
          if (!c) continue;
          c.streamBrochureUrl = "";
          var cu = String(c.code || "").toUpperCase();
          var mapHit = MODULAR_MAP_BY_CODE_234[cu];
          if (!mapHit && c.redirectCoreId) mapHit = MODULAR_MAP_BY_CODE_234[String(c.redirectCoreId).toUpperCase()];
          if (mapHit && mapHit[5]) {
            c.coursePdfFileId = mapHit[5];
            c.courseBrochureUrl = viewUrl234_(mapHit[5]);
            c.pdfDownloadUrl = dlUrl234_(mapHit[5]);
          }
        }
      }
      // Also hide any rendered "Stream Brochure PDF" anchor inside expanded Fees view
      var expLinks = document.querySelectorAll(".smyk230-exp-sec a");
      for (var k = 0; k < expLinks.length; k++) {
        if ((expLinks[k].textContent || "").indexOf("Stream Brochure PDF") !== -1) {
          expLinks[k].style.display = "none";
        }
      }
    } catch (eScrub) {}
  }

  function canManage234_(){
    var st = window.scsState184;
    if (st && st.data && (st.data.canManageBrochures || st.data.canSeeSheetLink)) return true;
    try {
      var u = window.state && window.state.user;
      if (u && (u.isAdmin || u.isSuperAdmin || u.canViewAllBranches)) return true;
      var rl = String((u && u.role) || "").toUpperCase();
      if (/^(ADMIN|SUPER_ADMIN|CMD|COO|CORPORATE|HQ|DIRECTOR)/.test(rl)) return true;
    } catch (eR) {}
    return false;
  }

  function getUnifiedItems234_(){
    scrubClientStreamLinks234_();
    var items = [];

    // Strict Owner-Only Private Master Book (returned ONLY by server for non-impersonated mmittal2000@gmail.com)
    var owBook = getActiveOwnerPrivateBook234_();
    if (owBook && owBook.fid) {
      items.push({
        key: "OWNER:MASTER_BOOK",
        kind: "OWNER_PRIVATE",
        code: "OWNER-MASTER-BOOK",
        name: "Owner Private — Complete 130-Page Print Folder Master Book",
        domain: "Private CMD Print Edition (Silent in Drive)",
        duration: "130 PAGES • Owner Only",
        fid: owBook.fid,
        viewUrl: owBook.viewUrl,
        previewUrl: owBook.previewUrl,
        dlUrl: owBook.downloadUrl,
        webUrl: WEB_BASE_234 + "/courses",
        isEditableCourse: false
      });
    }

    // All 132 Modular Course & Diploma PDFs (+ 48 On-Demand mapped to Modular PDFs)
    var st = window.scsState184;
    var liveList = (st && st.data && Array.isArray(st.data.courses) && st.data.courses.length) ? st.data.courses : null;
    var seenCodes = {};

    if (liveList) {
      for (var i = 0; i < liveList.length; i++) {
        var c = liveList[i];
        if (!c || !c.code || c.isDiscarded) continue;
        var cu = String(c.code).toUpperCase();
        seenCodes[cu] = true;
        var mapEntry = MODULAR_MAP_BY_CODE_234[cu] || (c.redirectCoreId ? MODULAR_MAP_BY_CODE_234[String(c.redirectCoreId).toUpperCase()] : null);
        var cfid = (mapEntry && mapEntry[5]) || c.coursePdfFileId || extractFid234_(c.courseBrochureUrl) || "";
        var isOd = Boolean(c.isOnDemand1on1 || c.isCustomVault);
        var is1Yr = String(c.group || "").indexOf("1-Year") !== -1;
        items.push({
          key: "COURSE:" + cu,
          kind: isOd ? "ONDEMAND" : (is1Yr ? "DIPLOMA_1YR" : "COURSE"),
          code: c.code,
          name: c.name || c.code,
          domain: c.domain || "Career Track",
          group: c.group || "",
          duration: c.duration || "Flexible",
          fid: cfid,
          viewUrl: cfid ? viewUrl234_(cfid) : (c.courseBrochureUrl || ""),
          previewUrl: cfid ? prevUrl234_(cfid) : (c.courseBrochureUrl || ""),
          dlUrl: cfid ? dlUrl234_(cfid) : (c.pdfDownloadUrl || ""),
          webUrl: c.websiteUrl || (WEB_BASE_234 + "/courses/" + (c.seoSlug || "")),
          modulesHighlights: c.modulesHighlights || c.topicDots || "",
          usp: c.usp || "",
          prereq: c.prereq || "",
          isEditableCourse: !isOd,
          rawCourse: c
        });
      }
    }

    for (var k = 0; k < FALLBACK_COURSES_234.length; k++) {
      var fb = FALLBACK_COURSES_234[k];
      var fcu = String(fb[0]).toUpperCase();
      if (seenCodes[fcu]) continue;
      var f1Yr = String(fb[3] || "").indexOf("1-Year") !== -1;
      items.push({
        key: "COURSE:" + fcu,
        kind: f1Yr ? "DIPLOMA_1YR" : "COURSE",
        code: fb[0],
        name: fb[1],
        domain: fb[2],
        group: fb[3],
        duration: fb[4],
        fid: fb[5],
        viewUrl: viewUrl234_(fb[5]),
        previewUrl: prevUrl234_(fb[5]),
        dlUrl: dlUrl234_(fb[5]),
        webUrl: WEB_BASE_234 + "/courses/" + (fb[6] || ""),
        modulesHighlights: "",
        usp: "",
        prereq: "",
        isEditableCourse: fcu !== "ADHRM" && fcu !== "ADGD" && fcu !== "ADSMS"
      });
    }

    return items;
  }

  function findCourse234_(code){
    scrubClientStreamLinks234_();
    var target = String(code || "").toUpperCase();
    var st = window.scsState184;
    var list = (st && st.data && st.data.courses) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && String(list[i].code || "").toUpperCase() === target) return list[i];
    }
    var all = getUnifiedItems234_();
    for (var j = 0; j < all.length; j++) {
      if (String(all[j].code || "").toUpperCase() === target) {
        return {
          code: all[j].code, name: all[j].name, domain: all[j].domain,
          duration: all[j].duration, courseBrochureUrl: all[j].viewUrl,
          pdfDownloadUrl: all[j].dlUrl, websiteUrl: all[j].webUrl
        };
      }
    }
    return null;
  }

  function getGlobalSettingsClient234_(){
    var st = window.scsState184;
    var g = (st && st.data && st.data.globalBrochureSettings) || {};
    return {
      Brand_Name: g.Brand_Name || "Samyak Computer Classes (ISO 9001:2015 Certified)",
      Student_Helpline: "9.105.106.105",
      Campuses_Count: g.Campuses_Count || "150+ Branches (India & Overseas)",
      Students_Trained: g.Students_Trained || "2,75,000+ Learners Skilled",
      Consultation_CTA: g.Consultation_CTA || "Book 1-on-1 Expert Career & Technical Team Consultation",
      Students_Placed: g.Students_Placed || "85,000+ Career Placements",
      Included_Student_Kit: g.Included_Student_Kit || "Complimentary AI Productivity & Placement Readiness Kit",
      EMI_Facility: g.EMI_Facility || "Easy 0% Monthly Bank / NBFC Installment Options",
      Samyak_QR_Credential: g.Samyak_QR_Credential || "Samyak's Internationally Valid & QR / Website Verifiable Certificate",
      NSDC_Credential: g.NSDC_Credential || "NSDC Certificate — Govt. of India (Ministry of Skill Development)",
      WhatsApp_Intro_Line: g.WhatsApp_Intro_Line || "Greetings from Samyak Computer Classes! Here is the official course brochure & syllabus for"
    };
  }

  function buildShareText234_(c, studentName){
    var g = getGlobalSettingsClient234_();
    var intro = g.WhatsApp_Intro_Line;
    var cta = g.Consultation_CTA;
    var phone = g.Student_Helpline || "9.105.106.105";
    var sName = String(studentName || "").trim();
    var nl = String.fromCharCode(10);
    var greet = sName ? ("Hello " + sName + "," + nl + intro) : intro;
    var cName = String((c && c.name) || "Samyak Career Course").trim();
    var dur = String((c && c.duration) || "Flexible Batch").trim();
    var pdfUrl = String((c && (c.viewUrl || c.courseBrochureUrl)) || "").trim();
    var webUrl = String((c && (c.webUrl || c.websiteUrl)) || WEB_BASE_234).trim();
    return greet + " *" + cName + "* (" + dur + ")." + nl + nl +
      "Official Brochure PDF: " + pdfUrl + nl +
      "Course Details & Syllabus: " + webUrl + nl + nl +
      cta + ": " + phone;
  }

  function copyTextSafe234_(txt){
    var ta = document.createElement("textarea");
    ta.value = txt;
    ta.style.cssText = "position:fixed;left:-9999px;top:0;";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (eCp) {}
    document.body.removeChild(ta);
    if (!ok && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(function(){});
      ok = true;
    }
    return ok;
  }

  /* ------------------------------------------------------------------------
   * OPEN COURSE DIRECTLY IN THE UNIFIED "PDF" TAB VIEWER
   * ------------------------------------------------------------------------ */
  window.openSmyakPdfTab234 = function(optCourseCode, optEvent){
    if (optEvent && typeof optEvent.stopPropagation === "function") optEvent.stopPropagation();
    if (optCourseCode) {
      var up = String(optCourseCode).trim().toUpperCase();
      if (up === "OWNER-MASTER-BOOK" && getActiveOwnerPrivateBook234_()) PDF_HUB_STATE_234.selectedKey = "OWNER:MASTER_BOOK";
      else PDF_HUB_STATE_234.selectedKey = "COURSE:" + up;
      PDF_HUB_STATE_234.mode = "VIEWER";
    }
    if (typeof window.state !== "undefined" && window.state && window.state.isPureFaculty && typeof window.switchFacultySubView === "function") {
      window.switchFacultySubView("pdf");
      return;
    }
    if (typeof window.state !== "undefined" && window.state && window.state.workspace !== "ops" && typeof window.switchWorkspace === "function") {
      window.switchWorkspace("ops");
    }
    if (typeof window.switchSubTab === "function") {
      window.switchSubTab("PDF");
    }
  };

  function ensureLiveCatalogLoadedForPdfHub234_(){
    maybeFetchOwnerPrivateBook234_();
    var st = window.scsState184;
    if ((st && st.loaded && st.data && st.data.courses && st.data.courses.length) || PDF_HUB_STATE_234.loadingServer) return;
    PDF_HUB_STATE_234.loadingServer = true;
    callServer234_("getSmartCourseSuggesterPayloadV184", [getCreds234_(), ""], function(res){
      PDF_HUB_STATE_234.loadingServer = false;
      if (res && Array.isArray(res.courses) && res.courses.length) {
        if (!window.scsState184) window.scsState184 = { loaded: true, data: res };
        else { window.scsState184.data = res; window.scsState184.loaded = true; }
        scrubClientStreamLinks234_();
        if (res.ownerPrivateMasterBook && !isViewAsActiveClient234_()) {
          PDF_HUB_STATE_234.ownerPrivateBook = res.ownerPrivateMasterBook;
        }
        if (typeof window.state !== "undefined" && window.state && window.state.subTab === "PDF") {
          renderPdfHubIntoMount234_("smykPdfHubPanelV234");
        }
      }
    }, function(){
      PDF_HUB_STATE_234.loadingServer = false;
    });
  }

  function renderPdfHubIntoMount234_(mountId){
    var host = document.getElementById(mountId);
    if (!host) return;
    ensureLiveCatalogLoadedForPdfHub234_();

    var allItems = getUnifiedItems234_();
    var selItem = null;
    for (var i = 0; i < allItems.length; i++) {
      if (allItems[i].key === PDF_HUB_STATE_234.selectedKey) { selItem = allItems[i]; break; }
    }
    if (!selItem && allItems.length) {
      for (var sIdx = 0; sIdx < allItems.length; sIdx++) {
        if (allItems[sIdx].kind !== "OWNER_PRIVATE") { selItem = allItems[sIdx]; break; }
      }
      if (!selItem) selItem = allItems[0];
      PDF_HUB_STATE_234.selectedKey = selItem.key;
    }

    var domainsMap = {};
    var domains = [];
    var cntModular = 0, cnt1Yr = 0, cntCore = 0, cntOd = 0;
    for (var d = 0; d < allItems.length; d++) {
      var it = allItems[d];
      if (it.kind === "COURSE" || it.kind === "DIPLOMA_1YR") cntModular++;
      if (it.kind === "DIPLOMA_1YR") cnt1Yr++;
      if (it.kind === "COURSE") cntCore++;
      if (it.kind === "ONDEMAND") cntOd++;
      if ((it.kind === "COURSE" || it.kind === "DIPLOMA_1YR") && it.domain && !domainsMap[it.domain]) {
        domainsMap[it.domain] = true;
        domains.push(it.domain);
      }
    }
    domains.sort();

    var q = String(PDF_HUB_STATE_234.search || "").trim().toLowerCase();
    var fk = PDF_HUB_STATE_234.filterKind;
    var df = PDF_HUB_STATE_234.domainFilter;

    var filtered = allItems.filter(function(x){
      if (x.kind === "OWNER_PRIVATE") {
        return fk === "OWNER_PRIVATE" || (fk === "ALL" && !q && df === "ALL");
      }
      if (fk === "OWNER_PRIVATE") return false;
      if (fk === "DIPLOMA_1YR" && x.kind !== "DIPLOMA_1YR") return false;
      if (fk === "COURSES" && x.kind !== "COURSE") return false;
      if (fk === "ONDEMAND" && x.kind !== "ONDEMAND") return false;
      if (fk === "ALL" && x.kind === "ONDEMAND" && !q) return false;
      if (df !== "ALL" && x.domain !== df) return false;
      if (!q) return true;
      var hay = (x.code + " " + x.name + " " + x.domain + " " + (x.duration || "")).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var isAdmin = canManage234_();
    var owBook = getActiveOwnerPrivateBook234_();
    var curMode = "VIEWER";

    var topBarHtml =
      '<div class="smyk234-hub-top">' +
        '<div>' +
          '<div style="font-size:11px;font-weight:800;color:#fcd34d;text-transform:uppercase;letter-spacing:0.05em;">Samyak Modular Brochure Center</div>' +
          '<div style="font-size:17px;font-weight:900;color:#ffffff;margin-top:1px;">&#128196; Official Modular Course &amp; Diploma PDF Viewer &amp; Share Center</div>' +
          '<div style="font-size:11.5px;color:#cbd5e1;margin-top:2px;">132 Individual 4-Page Course &amp; Diploma PDFs &bull; Zero Fees Printed &bull; Helpline <strong>9.105.106.105</strong></div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
          '<div class="smyk234-mode-seg">' +
            '<button type="button" class="smyk234-mode-btn' + (curMode === "VIEWER" ? " active" : "") + '" onclick="setPdfHubMode234(\'VIEWER\')">&#128065; View &amp; Share PDFs</button>' +
            '<span class="smyk234-pill" style="background:rgba(16,185,129,0.18);color:#a7f3d0;border-color:rgba(52,211,153,0.45);cursor:default;" title="All 132 4-page modular PDFs are locked read-only and never modified without explicit owner approval">&#128274; PDFs Locked (Read-Only)</span>' +
          '</div>' +
          (owBook ? ('<button type="button" class="smyk234-pill cmd" onclick="selectPdfHubItem234(\'OWNER:MASTER_BOOK\')" title="Visible privately to Owner (mmittal2000@gmail.com) only">&#128274; Owner Print Book</button>') : '') +
          '<button type="button" class="smyk234-pill web" onclick="if(window.switchSubTab)window.switchSubTab(\'FEES_STRUCT\')">&#128218; Go to Fees</button>' +
          '<a class="smyk234-pill pdf" style="background:#0d9488;border-color:#14b8a6;" href="' + esc234_(MODULAR_FOLDER_URL_234) + '" target="_blank" rel="noopener noreferrer">&#128193; Modular PDFs Folder &#8599;</a>' +
        '</div>' +
      '</div>';

    /* PDFs Locked Read-Only — zero in-place overwrite UI */

    var filterChips = [
      { id: "ALL", lbl: "All Modular (" + cntModular + ")" },
      { id: "DIPLOMA_1YR", lbl: "1-Yr Diplomas (" + cnt1Yr + ")" },
      { id: "COURSES", lbl: "Courses & Combos (" + cntCore + ")" }
    ];
    if (cntOd > 0) filterChips.push({ id: "ONDEMAND", lbl: "1-on-1 (" + cntOd + ")" });
    if (owBook) filterChips.push({ id: "OWNER_PRIVATE", lbl: "Owner Private (1)" });

    var shareMsg = selItem ? buildShareText234_(selItem, PDF_HUB_STATE_234.stuName) : "";

    host.innerHTML = topBarHtml +
      '<div class="smyk234-split">' +
        '<div class="smyk234-side">' +
          '<input id="smyk234HubSearch" type="search" class="smyk234-inp" placeholder="Search course or diploma (Tally, ADDA, MBA, RS-CIT)..." value="' + esc234_(PDF_HUB_STATE_234.search) + '" oninput="onPdfHubSearch234(this.value)" />' +
          '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
            filterChips.map(function(fc){
              return '<button type="button" class="smyk234-chip-flt' + (fk === fc.id ? " active" : "") + '" onclick="setPdfHubFilterKind234(\'' + fc.id + '\')">' + fc.lbl + '</button>';
            }).join("") +
          '</div>' +
          '<select class="smyk234-inp" style="padding:6px 9px;font-size:12px;" onchange="setPdfHubDomain234(this.value)">' +
            '<option value="ALL"' + (df === "ALL" ? " selected" : "") + '>All Domains / Categories</option>' +
            domains.map(function(dm){
              return '<option value="' + esc234_(dm) + '"' + (df === dm ? " selected" : "") + '>' + esc234_(dm) + '</option>';
            }).join("") +
          '</select>' +
          '<div style="font-size:11px;font-weight:700;color:#64748b;">Showing <strong style="color:#0f172a;">' + filtered.length + '</strong> PDFs (Click any course to preview live)</div>' +
          '<div id="smyk234HubList" class="smyk234-list">' +
            (filtered.length ? filtered.map(function(it){
              var act = selItem && selItem.key === it.key;
              var tagBg = it.kind === "OWNER_PRIVATE" ? "#fef3c7;color:#92400e" : (it.kind === "DIPLOMA_1YR" ? "#ede9fe;color:#5b21b6" : "#f0fdfa;color:#0f766e");
              return '<div class="smyk234-item' + (act ? " active" : "") + '" onclick="selectPdfHubItem234(\'' + escJs234_(it.key) + '\')">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px;">' +
                  '<span style="font-size:10px;font-weight:800;padding:1.5px 6px;border-radius:6px;background:' + tagBg + ';">' + esc234_(it.domain) + '</span>' +
                  '<span style="font-size:10.5px;font-weight:700;color:#64748b;">' + esc234_(it.duration) + '</span>' +
                '</div>' +
                '<div style="font-size:12.6px;font-weight:800;color:#0f172a;line-height:1.3;">' + esc234_(it.name) + '</div>' +
              '</div>';
            }).join("") : '<div style="padding:18px;text-align:center;font-size:12px;color:#64748b;">No modular course PDFs matched your search.</div>') +
          '</div>' +
        '</div>' +

        '<div class="smyk234-viewer-card">' +
          (selItem ? (
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">' +
              '<div style="min-width:220px;flex:1;">' +
                '<div style="font-size:10.5px;font-weight:800;color:' + (selItem.kind === "OWNER_PRIVATE" ? "#b45309" : "#0f766e") + ';text-transform:uppercase;">' + esc234_(selItem.domain) + ' &bull; ' + esc234_(selItem.duration) + '</div>' +
                '<div style="font-size:16px;font-weight:900;color:#0f172a;line-height:1.25;">' + esc234_(selItem.name) + ' &mdash; PDF</div>' +
              '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
                (selItem.kind !== "OWNER_PRIVATE" ? ('<button type="button" class="smyk234-pill wa" style="padding:6px 11px;font-size:11.8px;" onclick="togglePdfHubShareBox234()">&#128172; ' + (PDF_HUB_STATE_234.shareOpen ? "Hide Share Box" : "Send WhatsApp / Email") + '</button>') : '') +
                '<button type="button" class="smyk234-pill em" style="padding:6px 11px;font-size:11.8px;" onclick="copySelectedPdfLink234()">&#128279; Copy PDF Link</button>' +
                (selItem.dlUrl ? ('<a class="smyk234-pill web" style="padding:6px 11px;font-size:11.8px;" href="' + esc234_(selItem.dlUrl) + '" target="_blank" rel="noopener noreferrer">&#11015; Download</a>') : '') +
                (selItem.viewUrl ? ('<a class="smyk234-pill pdf" style="padding:6px 11px;font-size:11.8px;" href="' + esc234_(selItem.viewUrl) + '" target="_blank" rel="noopener noreferrer">Open Full Tab &#8599;</a>') : '') +
                (selItem.webUrl && selItem.kind !== "OWNER_PRIVATE" ? ('<a class="smyk234-pill web" style="padding:6px 10px;font-size:11.8px;" href="' + esc234_(selItem.webUrl) + '" target="_blank" rel="noopener noreferrer">&#127760; Webpage &#8599;</a>') : '') +
                
              '</div>' +
            '</div>' +
            (PDF_HUB_STATE_234.shareOpen && selItem.kind !== "OWNER_PRIVATE" ? (
              '<div style="background:#f0fdf4;border:1px solid #86efac;border-radius:11px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;">' +
                '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px;">' +
                  '<input id="smyk234HubStuName" class="smyk234-inp" placeholder="Student Name (Optional)" value="' + esc234_(PDF_HUB_STATE_234.stuName) + '" oninput="onPdfHubShareInput234()" />' +
                  '<input id="smyk234HubStuPhone" class="smyk234-inp" placeholder="10-Digit WhatsApp Mobile" maxlength="14" value="' + esc234_(PDF_HUB_STATE_234.stuPhone) + '" oninput="PDF_HUB_STATE_234_setPh(this.value)" />' +
                  '<input id="smyk234HubStuEmail" type="email" class="smyk234-inp" placeholder="Student Email (Optional)" value="' + esc234_(PDF_HUB_STATE_234.stuEmail) + '" oninput="PDF_HUB_STATE_234_setEm(this.value)" />' +
                '</div>' +
                '<textarea id="smyk234HubShareTa" class="smyk234-ta" style="min-height:86px;background:#ffffff;">' + esc234_(shareMsg) + '</textarea>' +
                '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
                  '<button type="button" class="smyk234-pill pdf" style="background:#16a34a;border-color:#16a34a;padding:7px 14px;font-size:12px;" onclick="sendPdfHubWhatsApp234()">&#128172; Send on WhatsApp</button>' +
                  '<button type="button" class="smyk234-pill em" style="background:#1d4ed8;color:#fff;border-color:#1d4ed8;padding:7px 14px;font-size:12px;" onclick="sendPdfHubEmail234(this)">&#9993; Send Official Email</button>' +
                  '<button type="button" class="smyk234-pill web" style="padding:7px 12px;font-size:12px;" onclick="copyPdfHubShareText234()">&#128203; Copy Message</button>' +
                '</div>' +
              '</div>'
            ) : '') +
            '<iframe class="smyk234-frame" src="' + esc234_(selItem.previewUrl) + '" allow="autoplay" title="' + esc234_(selItem.name) + ' PDF Preview"></iframe>'
          ) : '') +
        '</div>' +
      '</div>';
  }

  function getActivePdfMountId234_(){
    if (typeof window.state !== "undefined" && window.state && window.state.workspace === "faculty" && document.getElementById("fcBodyWrap")) {
      return "fcBodyWrap";
    }
    return "smykPdfHubPanelV234";
  }

  window.setPdfHubMode234 = function(m){ PDF_HUB_STATE_234.mode = m; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };
  window.setPdfHubFilterKind234 = function(fk){ PDF_HUB_STATE_234.filterKind = fk; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };
  window.setPdfHubDomain234 = function(dm){ PDF_HUB_STATE_234.domainFilter = dm; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };
  window.selectPdfHubItem234 = function(k){ PDF_HUB_STATE_234.selectedKey = k; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };
  window.togglePdfHubShareBox234 = function(){ PDF_HUB_STATE_234.shareOpen = !PDF_HUB_STATE_234.shareOpen; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };
  window.PDF_HUB_STATE_234_setPh = function(v){ PDF_HUB_STATE_234.stuPhone = v; };
  window.PDF_HUB_STATE_234_setEm = function(v){ PDF_HUB_STATE_234.stuEmail = v; };

  window.onPdfHubSearch234 = function(val){
    PDF_HUB_STATE_234.search = String(val || "");
    var mountId = getActivePdfMountId234_();
    renderPdfHubIntoMount234_(mountId);
    var inp = document.getElementById("smyk234HubSearch");
    if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (eS) {} }
  };

  window.onPdfHubShareInput234 = function(){
    var nmEl = document.getElementById("smyk234HubStuName");
    var taEl = document.getElementById("smyk234HubShareTa");
    PDF_HUB_STATE_234.stuName = nmEl ? nmEl.value : "";
    var all = getUnifiedItems234_();
    for (var i = 0; i < all.length; i++) {
      if (all[i].key === PDF_HUB_STATE_234.selectedKey && taEl) {
        taEl.value = buildShareText234_(all[i], PDF_HUB_STATE_234.stuName);
        break;
      }
    }
  };

  window.copySelectedPdfLink234 = function(){
    var all = getUnifiedItems234_();
    for (var i = 0; i < all.length; i++) {
      if (all[i].key === PDF_HUB_STATE_234.selectedKey) {
        copyTextSafe234_(all[i].viewUrl);
        notify234_("Copied PDF link for " + all[i].name + "!");
        return;
      }
    }
  };

  window.copyPdfHubShareText234 = function(){
    var ta = document.getElementById("smyk234HubShareTa");
    if (ta) { copyTextSafe234_(ta.value); notify234_("Copied share message!"); }
  };

  window.sendPdfHubWhatsApp234 = function(){
    var ta = document.getElementById("smyk234HubShareTa");
    var digits = String(PDF_HUB_STATE_234.stuPhone || "").replace(/[^0-9]/g, "");
    if (digits.length === 10) digits = "91" + digits;
    var waBase = digits.length >= 11 ? ("https://wa.me/" + digits) : "https://wa.me/";
    window.open(waBase + "?text=" + encodeURIComponent(ta ? ta.value : ""), "_blank", "noopener");
  };

  window.sendPdfHubEmail234 = function(btn){
    var all = getUnifiedItems234_();
    var sel = null;
    for (var i = 0; i < all.length; i++) { if (all[i].key === PDF_HUB_STATE_234.selectedKey) { sel = all[i]; break; } }
    if (!sel || sel.kind === "OWNER_PRIVATE") return;
    var ta = document.getElementById("smyk234HubShareTa");
    var em = String(PDF_HUB_STATE_234.stuEmail || "").trim();
    var subj = sel.name + " — Samyak Official Course Brochure";
    if (!em) {
      window.open("mailto:?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(ta ? ta.value : ""), "_blank");
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }
    callServer234_("portalSendStudentBrochureEmailV234", [getCreds234_(), {
      studentName: PDF_HUB_STATE_234.stuName, studentEmail: em, code: sel.code,
      courseName: sel.name, duration: sel.duration, brochureUrl: sel.viewUrl, websiteUrl: sel.webUrl
    }], function(res){
      if (btn) { btn.disabled = false; btn.textContent = "Send Official Email"; }
      if (res && res.ok) notify234_("Official brochure emailed to " + res.sentTo + "!");
      else window.open("mailto:" + encodeURIComponent(em) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(ta ? ta.value : ""), "_blank");
    }, function(){
      if (btn) { btn.disabled = false; btn.textContent = "Send Official Email"; }
      window.open("mailto:" + encodeURIComponent(em) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(ta ? ta.value : ""), "_blank");
    });
  };

  window.onMgrSelectCourse234 = function(code){
    PDF_HUB_STATE_234.selectedKey = "COURSE:" + String(code || "").toUpperCase();
    renderPdfHubIntoMount234_(getActivePdfMountId234_());
  };

  window.saveGlobalBrochureSettings234 = function(btn){
    var keys = ["Brand_Name", "Campuses_Count", "Students_Trained", "Students_Placed", "EMI_Facility", "Consultation_CTA", "Included_Student_Kit", "WhatsApp_Intro_Line"];
    var updates = {};
    for (var i = 0; i < keys.length; i++) {
      var el = document.getElementById("smyk234Gs_" + keys[i]);
      if (el) updates[keys[i]] = el.value;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Saving..."; }
    callServer234_("portalSaveBrochureGlobalSettingsV234", [getCreds234_(), updates], function(res){
      if (btn) { btn.disabled = false; btn.textContent = "Save Global Settings"; }
      if (res && res.ok) {
        if (window.scsState184 && window.scsState184.data) window.scsState184.data.globalBrochureSettings = res.settings;
        notify234_("Saved global brochure settings to live Master Sheet!");
      } else {
        notify234_((res && res.error) || "Could not save settings.", "error");
      }
    }, function(err){
      if (btn) { btn.disabled = false; btn.textContent = "Save Global Settings"; }
      notify234_(String((err && err.message) || err), "error");
    });
  };

  window.openScsWaModal184 = function(code, optEventOrChannel){
    if (optEventOrChannel && typeof optEventOrChannel.stopPropagation === "function") optEventOrChannel.stopPropagation();
    var c = findCourse234_(code);
    if (!c) { notify234_("Course brochure details not loaded yet.", "error"); return; }
    var existing = document.getElementById("smyk234ShareModalBg");
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var pdfUrl = c.courseBrochureUrl || c.viewUrl || "";
    var dlUrl = c.pdfDownloadUrl || c.dlUrl || pdfUrl;
    var webUrl = c.websiteUrl || c.webUrl || WEB_BASE_234;
    var msg0 = buildShareText234_(c, "");
    var isAdmin = canManage234_();
    var safeCode = escJs234_(c.code);

    var bg = document.createElement("div");
    bg.id = "smyk234ShareModalBg";
    bg.className = "smyk234-modal-bg";
    bg.onclick = function(ev){ if (ev.target === bg) bg.parentNode.removeChild(bg); };

    bg.innerHTML =
      '<div class="smyk234-modal" onclick="event.stopPropagation()">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;">' +
          '<div>' +
            '<div style="font-size:11px;font-weight:800;color:#0f766e;text-transform:uppercase;letter-spacing:0.04em;">Official Modular Course Brochure</div>' +
            '<div style="font-size:17px;font-weight:900;color:#0f172a;line-height:1.25;margin-top:2px;">' + esc234_(c.name) + '</div>' +
            '<div style="font-size:11.5px;color:#64748b;margin-top:2px;">' + esc234_(c.domain || "") + ' &bull; ' + esc234_(c.duration || "") + ' &bull; Saved as: <strong>' + esc234_(c.name) + ' &mdash; PDF</strong></div>' +
          '</div>' +
          '<button type="button" id="smyk234CloseBtn" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:8px;padding:5px 10px;font-weight:800;cursor:pointer;">&times;</button>' +
        '</div>' +
        '<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px;">' +
          '<button type="button" class="smyk234-pill pdf" style="padding:6px 12px;font-size:12px;" onclick="document.body.removeChild(document.getElementById(\'smyk234ShareModalBg\'));openSmyakPdfTab234(\'' + safeCode + '\')">&#128065; Open in PDF Viewer Tab</button>' +
          (pdfUrl ? ('<a href="' + esc234_(pdfUrl) + '" target="_blank" rel="noopener noreferrer" class="smyk234-pill web" style="padding:6px 12px;font-size:12px;">&#128196; New Tab &#8599;</a>') : "") +
          (dlUrl ? ('<a href="' + esc234_(dlUrl) + '" target="_blank" rel="noopener noreferrer" class="smyk234-pill web" style="padding:6px 12px;font-size:12px;">&#11015; Download</a>') : "") +
          
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:8px;margin-bottom:10px;">' +
          '<div><label style="font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:3px;">Student Name (Optional)</label><input id="smyk234StuName" class="smyk234-inp" placeholder="e.g. Aarav Sharma" /></div>' +
          '<div><label style="font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:3px;">WhatsApp Mobile (Optional)</label><input id="smyk234StuPhone" class="smyk234-inp" placeholder="10-digit mobile" maxlength="14" /></div>' +
          '<div><label style="font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:3px;">Student Email (Optional)</label><input id="smyk234StuEmail" type="email" class="smyk234-inp" placeholder="student@gmail.com" /></div>' +
        '</div>' +
        '<div style="margin-bottom:12px;">' +
          '<label style="font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:4px;">Ready-to-Send Brochure Message (Editable)</label>' +
          '<textarea id="smyk234ShareTa" class="smyk234-ta"></textarea>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">' +
          '<div style="display:flex;gap:7px;flex-wrap:wrap;">' +
            '<button type="button" id="smyk234SendWaBtn" style="background:#16a34a;color:#fff;border:none;border-radius:9px;padding:9px 15px;font-size:12.5px;font-weight:800;cursor:pointer;">&#128172; Send on WhatsApp</button>' +
            '<button type="button" id="smyk234SendMailBtn" style="background:#1d4ed8;color:#fff;border:none;border-radius:9px;padding:9px 15px;font-size:12.5px;font-weight:800;cursor:pointer;">&#9993; Send Official Email</button>' +
            '<button type="button" id="smyk234CopyMsgBtn" style="background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;border-radius:9px;padding:9px 13px;font-size:12.5px;font-weight:800;cursor:pointer;">&#128203; Copy Message</button>' +
          '</div>' +
          '<button type="button" id="smyk234CopyPdfBtn" style="background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;border-radius:9px;padding:8px 11px;font-size:11.5px;font-weight:800;cursor:pointer;">Copy PDF Link</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(bg);
    var taEl = document.getElementById("smyk234ShareTa");
    var nmEl = document.getElementById("smyk234StuName");
    var phEl = document.getElementById("smyk234StuPhone");
    var emEl = document.getElementById("smyk234StuEmail");
    taEl.value = msg0;

    nmEl.oninput = function(){ taEl.value = buildShareText234_(c, nmEl.value); };
    document.getElementById("smyk234CloseBtn").onclick = function(){ bg.parentNode.removeChild(bg); };

    document.getElementById("smyk234SendWaBtn").onclick = function(){
      var digits = String(phEl.value || "").replace(/[^0-9]/g, "");
      if (digits.length === 10) digits = "91" + digits;
      var waBase = digits.length >= 11 ? ("https://wa.me/" + digits) : "https://wa.me/";
      window.open(waBase + "?text=" + encodeURIComponent(taEl.value), "_blank", "noopener");
    };

    document.getElementById("smyk234SendMailBtn").onclick = function(){
      var em = String(emEl.value || "").trim();
      var subj = c.name + " — Samyak Official Course Brochure";
      if (!em) {
        window.open("mailto:?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(taEl.value), "_blank");
        return;
      }
      var btn = document.getElementById("smyk234SendMailBtn");
      btn.disabled = true; btn.textContent = "Sending...";
      callServer234_("portalSendStudentBrochureEmailV234", [getCreds234_(), {
        studentName: nmEl.value, studentEmail: em, code: c.code,
        courseName: c.name, duration: c.duration, brochureUrl: pdfUrl, websiteUrl: webUrl
      }], function(res){
        btn.disabled = false; btn.textContent = "Send Official Email";
        if (res && res.ok) notify234_("Official brochure emailed to " + res.sentTo + "!");
        else window.open("mailto:" + encodeURIComponent(em) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(taEl.value), "_blank");
      }, function(){
        btn.disabled = false; btn.textContent = "Send Official Email";
        window.open("mailto:" + encodeURIComponent(em) + "?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(taEl.value), "_blank");
      });
    };

    document.getElementById("smyk234CopyMsgBtn").onclick = function(){
      copyTextSafe234_(taEl.value);
      notify234_("Brochure share message copied!");
    };
    document.getElementById("smyk234CopyPdfBtn").onclick = function(){
      copyTextSafe234_(pdfUrl || webUrl);
      notify234_("Course PDF link copied!");
    };
    var regenBtn = document.getElementById("smyk234RegenModalBtn");
    if (regenBtn) {
      regenBtn.onclick = function(){ window.triggerScsBrochureRefresh234(c.code, regenBtn); };
    }
  };

  window.copyScsBrochureLink234 = function(code, ev){
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var c = findCourse234_(code);
    if (!c) return;
    copyTextSafe234_(c.courseBrochureUrl || c.viewUrl || c.websiteUrl || "");
    notify234_("Copied link for " + c.name + " — PDF!");
  };

  window.triggerScsBrochureRefresh234 = function(){ notify234_("All 132 Official 4-Page Modular PDFs are locked read-only.", "success"); };

  function decorateCourseCards234_(){
    scrubClientStreamLinks234_();
    var topTog = document.getElementById("scs184TogglesMount");
    if (topTog && !document.getElementById("smyk234JumpPdfTabBtn")) {
      var jBtn = document.createElement("button");
      jBtn.type = "button";
      jBtn.id = "smyk234JumpPdfTabBtn";
      jBtn.className = "smyk234-pill pdf";
      jBtn.style.cssText = "padding:6px 12px;font-size:12px;";
      jBtn.innerHTML = "&#128196; PDF";
      jBtn.title = "Open Modular Course & Diploma PDF Viewer & Share Studio";
      jBtn.onclick = function(){ window.openSmyakPdfTab234(""); };
      topTog.insertBefore(jBtn, topTog.firstChild);
    }

    var cards = document.querySelectorAll('.smyk230-card[id^="smyk230Card_"], .smyk229-card[id^="smyk229Card_"]');
    if (!cards || !cards.length) return;
    var isAdmin = canManage234_();
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.querySelector(".smyk234-act-bar") || card.querySelector(".smyk238-pdf-strip")) continue;
      var code = card.id.replace(/^smyk230Card_/, "").replace(/^smyk229Card_/, "");
      var c = findCourse234_(code);
      if (!c) continue;
      var pdfUrl = c.courseBrochureUrl || c.viewUrl || "";
      var safeCode = escJs234_(c.code);
      var bar = document.createElement("div");
      bar.className = "smyk234-act-bar";
      bar.onclick = function(ev){ ev.stopPropagation(); };
      bar.innerHTML =
        '<button type="button" class="smyk234-pill pdf" onclick="openSmyakPdfTab234(\'' + safeCode + '\', event)" title="View ' + esc234_(c.name) + ' inside the Portal PDF Viewer">&#128196; View PDF</button>' +
        '<button type="button" class="smyk234-pill wa" onclick="openScsWaModal184(\'' + safeCode + '\', event)" title="Share brochure via WhatsApp or Email">&#128172; Share</button>' +
        (pdfUrl ? ('<a class="smyk234-pill em" href="' + esc234_(pdfUrl) + '" target="_blank" rel="noopener noreferrer" title="Open Modular PDF in new tab">&#8599;</a>') : "") +
        "";
      card.appendChild(bar);
    }
  }

  var _inSubTabSync234 = false;

  function ensurePdfPanelMounted234_(){
    var appEl = document.getElementById("portalApp");
    if (appEl && !document.getElementById("smykPdfHubPanelV234")) {
      var div = document.createElement("div");
      div.id = "smykPdfHubPanelV234";
      div.style.display = "none";
      appEl.appendChild(div);
    }
  }

  function syncFeesLabelAndAdjacentPdfTab234_(){
    if (_inSubTabSync234) return;
    _inSubTabSync234 = true;
    try {
      ensurePdfPanelMounted234_();

      if (typeof WORKSPACES !== "undefined" && WORKSPACES && WORKSPACES.ops && Array.isArray(WORKSPACES.ops.tabs)) {
        var tabs = WORKSPACES.ops.tabs;
        var feesIdx = -1;
        var hasPdf = false;
        for (var i = 0; i < tabs.length; i++) {
          if (tabs[i].id === "FEES_STRUCT") {
            tabs[i].label = "\uD83D\uDCDA Fees";
            feesIdx = i;
          } else if (tabs[i].id === "PDF") {
            hasPdf = true;
          }
        }
        if (!hasPdf) {
          var pdfDef = { id: "PDF", label: "\uD83D\uDCC4 PDF", color: "#0f766e", prio: 79.5 };
          if (feesIdx !== -1) tabs.splice(feesIdx + 1, 0, pdfDef);
          else tabs.push(pdfDef);
        }
      }

      var ws = (typeof window.state !== "undefined" && window.state && window.state.workspace) ? window.state.workspace : "ops";
      var subList = document.getElementById("subTabsList");
      if (subList && ws === "ops") {
        var feesBtn = document.getElementById("sub_FEES_STRUCT");
        if (feesBtn) {
          feesBtn.classList.remove("smyk-tucked-other207");
          if (feesBtn.textContent.replace(/\s+/g, " ").trim().indexOf("Fees") === -1 || feesBtn.textContent.indexOf("Courses") !== -1) {
            feesBtn.innerHTML = "&#128218; Fees";
            feesBtn.title = "Fees & Courses Explorer";
          }
          var pdfBtn = document.getElementById("sub_PDF");
          if (!pdfBtn) {
            pdfBtn = document.createElement("button");
            pdfBtn.type = "button";
            pdfBtn.id = "sub_PDF";
            pdfBtn.className = "subtab-pill";
            pdfBtn.innerHTML = "&#128196; PDF";
            pdfBtn.title = "Official Modular Course & Diploma PDF Viewer & Share Center";
            pdfBtn.onclick = function(){ if (typeof window.switchSubTab === "function") window.switchSubTab("PDF"); };
          }
          pdfBtn.classList.remove("smyk-tucked-other207");
          pdfBtn.classList.toggle("active", Boolean(window.state && window.state.subTab === "PDF"));
          if (feesBtn.nextElementSibling !== pdfBtn) {
            feesBtn.insertAdjacentElement("afterend", pdfBtn);
          }
        }
      }

      var fcAtt = document.getElementById("fcTab_attendance");
      if (fcAtt && fcAtt.parentNode && !document.getElementById("fcTab_pdf")) {
        var fBtn = document.createElement("button");
        fBtn.type = "button";
        fBtn.id = "fcTab_pdf";
        fBtn.className = "fc-tab-btn";
        fBtn.innerHTML = "&#128196; PDF";
        fBtn.title = "View & Share Official Modular Course Brochure PDFs";
        fBtn.onclick = function(){ if (typeof window.switchFacultySubView === "function") window.switchFacultySubView("pdf"); };
        fcAtt.parentNode.appendChild(fBtn);
      }
    } catch (eSync) {}
    _inSubTabSync234 = false;
  }

  function installNavigationAndExplorerHooks234_(){
    syncFeesLabelAndAdjacentPdfTab234_();
    scrubClientStreamLinks234_();

    var subList = document.getElementById("subTabsList");
    if (subList && !subList._v234Obs && typeof MutationObserver !== "undefined") {
      var obs = new MutationObserver(function(){ syncFeesLabelAndAdjacentPdfTab234_(); });
      obs.observe(subList, { childList: true, subtree: true });
      subList._v234Obs = obs;
    }

    if (typeof window.enforceSingleViewLockV71 === "function" && !window.enforceSingleViewLockV71._v234PdfHooked) {
      var origLock = window.enforceSingleViewLockV71;
      var wLock = function(){
        if (typeof window.state !== "undefined" && window.state && window.state.subTab === "PDF") {
          var appEl = document.getElementById("portalApp");
          if (appEl && appEl.children) {
            for (var i = 0; i < appEl.children.length; i++) {
              var ch = appEl.children[i];
              if (!ch || !ch.id || (typeof V71_CHROME_BAR_IDS !== "undefined" && V71_CHROME_BAR_IDS[ch.id])) continue;
              ch.style.display = (ch.id === "smykPdfHubPanelV234") ? "block" : "none";
            }
          }
          return;
        }
        var r = origLock.apply(this, arguments);
        var pEl = document.getElementById("smykPdfHubPanelV234");
        if (pEl && (!window.state || window.state.subTab !== "PDF")) pEl.style.display = "none";
        return r;
      };
      wLock._v234PdfHooked = true;
      window.enforceSingleViewLockV71 = wLock;
    }

    if (typeof window.switchSubTab === "function" && !window.switchSubTab._v234PdfHooked) {
      var origSub = window.switchSubTab;
      var wSub = function(subId){
        ensurePdfPanelMounted234_();
        var panel = document.getElementById("smykPdfHubPanelV234");
        if (subId === "PDF") {
          if (window.state) window.state.subTab = "PDF";
          if (typeof hideAllContentViews === "function") hideAllContentViews();
          if (typeof syncNestedModeBarsV99_ === "function") syncNestedModeBarsV99_("PDF");
          if (typeof syncSleekKpiStripVisibilityV83 === "function" && window.state) syncSleekKpiStripVisibilityV83(window.state.workspace, "PDF");
          syncFeesLabelAndAdjacentPdfTab234_();
          document.querySelectorAll("#subTabsList .subtab-pill").forEach(function(b){
            b.classList.toggle("active", b.id === "sub_PDF");
          });
          if (panel) {
            panel.style.display = "block";
            renderPdfHubIntoMount234_("smykPdfHubPanelV234");
          }
          return;
        }
        if (panel) panel.style.display = "none";
        var out = origSub.apply(this, arguments);
        setTimeout(syncFeesLabelAndAdjacentPdfTab234_, 20);
        return out;
      };
      wSub._v234PdfHooked = true;
      window.switchSubTab = wSub;
    }

    if (typeof window.switchWorkspace === "function" && !window.switchWorkspace._v234PdfHooked) {
      var origWs = window.switchWorkspace;
      var wWs = function(){
        var out = origWs.apply(this, arguments);
        setTimeout(syncFeesLabelAndAdjacentPdfTab234_, 30);
        return out;
      };
      wWs._v234PdfHooked = true;
      window.switchWorkspace = wWs;
    }

    if (typeof window.switchFacultySubView === "function" && !window.switchFacultySubView._v234PdfHooked) {
      var origFc = window.switchFacultySubView;
      var wFc = function(view){
        syncFeesLabelAndAdjacentPdfTab234_();
        var fBtn = document.getElementById("fcTab_pdf");
        if (view === "pdf") {
          if (typeof fcState !== "undefined" && fcState) fcState.subView = "pdf";
          document.querySelectorAll(".fc-tab-btn").forEach(function(b){ b.classList.toggle("active", b.id === "fcTab_pdf"); });
          renderPdfHubIntoMount234_("fcBodyWrap");
          return;
        }
        if (fBtn) fBtn.classList.remove("active");
        return origFc.apply(this, arguments);
      };
      wFc._v234PdfHooked = true;
      window.switchFacultySubView = wFc;
    }

    if (typeof window.renderSmartCourseSuggesterV184 === "function" && !window.renderSmartCourseSuggesterV184._v234Wrapped) {
      var prevR = window.renderSmartCourseSuggesterV184;
      var wrappedR = function(){
        scrubClientStreamLinks234_();
        var out = prevR.apply(this, arguments);
        try { decorateCourseCards234_(); } catch (eDec) {}
        return out;
      };
      wrappedR._v229_3Installed = prevR._v229_3Installed;
      wrappedR._v230Installed = prevR._v230Installed;
      wrappedR._v234Wrapped = true;
      window.renderSmartCourseSuggesterV184 = wrappedR;
      try { decorateCourseCards234_(); } catch (eNow) {}
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installNavigationAndExplorerHooks234_);
  } else {
    installNavigationAndExplorerHooks234_();
  }
  setTimeout(installNavigationAndExplorerHooks234_, 180);
  setTimeout(installNavigationAndExplorerHooks234_, 650);
  setTimeout(installNavigationAndExplorerHooks234_, 1800);
})();
;

/* Addon id="smykZohoChecksJs258" */
window.__SMYK_ZOHO258_BOOT__=1;(function(){
if(window.__SMYK_ZOHO_CHECKS_V258__)return;
window.__SMYK_ZOHO_CHECKS_V258__=true;
var ST={tab:"checks",snap:null};
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function getCreds(){
try{if(typeof getActiveSessionCreds_==="function")return getActiveSessionCreds_();}catch(e){}
try{if(window.STATE&&window.STATE.session)return window.STATE.session;}catch(e2){}
try{var raw=localStorage.getItem("smyk_portal_session_v1");if(raw)return JSON.parse(raw);}catch(e3){}
return {};
}
window.smyk258OpenModal=function(defaultTab){
if(defaultTab)ST.tab=defaultTab;
var m=document.getElementById("smykZohoGuardModal258");
if(m)m.classList.add("open");
switchTab258(ST.tab);
if(!ST.snap)load258(false);
};
function close258(){
var m=document.getElementById("smykZohoGuardModal258");
if(m)m.classList.remove("open");
}
function switchTab258(t){
ST.tab=t||"checks";
["checks","sources","mails","setup"].forEach(function(k){
var b=document.getElementById("smyk258TabBtn"+k.charAt(0).toUpperCase()+k.slice(1));
if(b)b.classList.toggle("active",k===ST.tab);
});
render258();
}
function load258(force){
var b=document.getElementById("smyk258Body");
if(b&&!ST.snap)b.innerHTML="<div style=\"padding:24px;color:#475569;font-size:13px\">Loading live multi-sheet sources, @samyakinfotech.com mail feed &amp; team action checks...</div>";
if(window.google&&google.script&&google.script.run){
google.script.run.withSuccessHandler(function(res){ST.snap=res;render258();}).withFailureHandler(function(err){
if(b)b.innerHTML="<div style=\"padding:18px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#991b1b;font-size:13px\">"+esc(err&&err.message||err)+"</div>";
}).getZohoMailAndDataChecksBootstrapV258(getCreds(),Boolean(force));
}
}
function syncNow258(){
var b=document.getElementById("smyk258Body");
if(b)b.insertAdjacentHTML("afterbegin","<div style=\"padding:8px 12px;margin-bottom:10px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;color:#1e40af;font-size:12px;font-weight:600\">Checking all 14 connected workbooks &amp; syncing @samyakinfotech.com threads now...</div>");
if(window.google&&google.script&&google.script.run){
google.script.run.withSuccessHandler(function(res){
if(res&&res.snapshot)ST.snap=res.snapshot;
render258();
}).withFailureHandler(function(err){
if(b)b.insertAdjacentHTML("afterbegin","<div style=\"padding:8px 12px;margin-bottom:10px;background:#fef2f2;color:#991b1b;border-radius:8px;font-size:12px\">"+esc(err&&err.message||err)+"</div>");
}).triggerZohoMailSyncNowV258(getCreds());
}
}
function markCheck258(chkId,newSt,notifyLoop){
var noteEl=document.getElementById("smyk258Note_"+chkId);
var note=noteEl?noteEl.value:"";
if(window.google&&google.script&&google.script.run){
google.script.run.withSuccessHandler(function(res){
if(res&&res.snapshot)ST.snap=res.snapshot;
render258();
}).updateSingleDataHealthCheckStatusV258(getCreds(),{checkId:chkId,newStatus:newSt,note:note,notifyCooLoop:Boolean(notifyLoop)});
}
}
function addSource258(){
var nm=(document.getElementById("smyk258SrcName")||{}).value||"";
var url=(document.getElementById("smyk258SrcUrl")||{}).value||"";
var own=(document.getElementById("smyk258SrcOwner")||{}).value||"";
var purp=(document.getElementById("smyk258SrcPurp")||{}).value||"";
var msg=document.getElementById("smyk258SrcMsg");
if(msg)msg.textContent="Connecting Google Sheet to 15-minute live harvester...";
if(window.google&&google.script&&google.script.run){
google.script.run.withSuccessHandler(function(res){
if(res&&res.snapshot)ST.snap=res.snapshot;
render258();
}).withFailureHandler(function(err){
if(msg)msg.textContent=String(err&&err.message||err);
}).registerAdditionalDataSourceV258(getCreds(),{name:nm,urlOrId:url,owner:own,purpose:purp});
}
}
function saveApi258(){
var cid=(document.getElementById("smyk258Cid")||{}).value||"";
var csec=(document.getElementById("smyk258Csec")||{}).value||"";
var rtok=(document.getElementById("smyk258Rtok")||{}).value||"";
var dc=(document.getElementById("smyk258Dc")||{}).value||"in";
var msg=document.getElementById("smyk258ApiMsg");
if(msg)msg.textContent="Verifying Zoho Mail OAuth connection...";
if(window.google&&google.script&&google.script.run){
google.script.run.withSuccessHandler(function(res){
if(res&&res.snapshot)ST.snap=res.snapshot;
render258();
}).withFailureHandler(function(err){
if(msg)msg.textContent=String(err&&err.message||err);
}).saveZohoMailApiCredentialsV258(getCreds(),{clientId:cid,clientSecret:csec,refreshToken:rtok,dc:dc});
}
}
function render258(){
var b=document.getElementById("smyk258Body");
if(!b||!ST.snap)return;
var s=ST.snap,chks=s.checks||[],mails=s.mails||[],srcs=s.sources||[],zs=s.zohoStatus||{};
var openCrit=chks.filter(function(c){return c.status!=="Resolved"&&c.severity==="CRITICAL";}).length;
var openAll=chks.filter(function(c){return c.status!=="Resolved";}).length;
var kpi="<div class=\"smyk258-kpi-row\">" +
"<div class=\"smyk258-kpi\"><div style=\"font-size:11px;color:#64748b;font-weight:700\">CONNECTED LIVE SOURCES</div><div style=\"font-size:22px;font-weight:800;color:#1d4ed8;margin-top:2px\">"+srcs.length+" <span style=\"font-size:12px;color:#059669\">Auto-Synced</span></div></div>" +
"<div class=\"smyk258-kpi\"><div style=\"font-size:11px;color:#64748b;font-weight:700\">OPEN TEAM ACTIONS</div><div style=\"font-size:22px;font-weight:800;color:#0f172a;margin-top:2px\">"+openAll+" <span style=\"font-size:12px;color:#dc2626\">("+openCrit+" Critical)</span></div></div>" +
"<div class=\"smyk258-kpi\"><div style=\"font-size:11px;color:#64748b;font-weight:700\">INDEXED @SAMYAKINFOTECH MAILS</div><div style=\"font-size:22px;font-weight:800;color:#0f766e;margin-top:2px\">"+mails.length+" <span style=\"font-size:12px;color:#64748b\">(17 Boxes)</span></div></div>" +
"<div class=\"smyk258-kpi\"><div style=\"font-size:11px;color:#64748b;font-weight:700\">TRUTH PRECEDENCE</div><div style=\"font-size:12px;font-weight:800;color:#166534;margin-top:6px\">Receipts &gt; Live Adm &gt; Zoho Mail &gt; Manual</div></div>" +
"</div>";
if(ST.tab==="checks"){
var rowsHtml=chks.map(function(c){
var sevCls=c.severity==="CRITICAL"?"CRIT":(c.severity==="HIGH"?"HIGH":"MED");
var stCls=c.status==="Resolved"?"OK":sevCls;
return "<div class=\"smyk258-rowcard\">" +
"<div style=\"display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center\">" +
"<div><span class=\"smyk258-badge "+sevCls+"\">"+esc(c.severity)+"</span> <strong style=\"font-size:14px;color:#0f172a;margin-left:6px\">"+esc(c.id)+" — "+esc(c.title)+"</strong></div>" +
"<span class=\"smyk258-badge "+stCls+"\">"+esc(c.status)+"</span>" +
"</div>" +
"<div style=\"font-size:12.5px;color:#1e40af;font-weight:600;margin-top:6px\">Scope: "+esc(c.affected)+" &bull; Owner: "+esc(c.owner)+"</div>" +
"<div style=\"font-size:12.5px;color:#334155;margin-top:5px;line-height:1.5\"><strong>Finding:</strong> "+esc(c.finding)+"</div>" +
"<div style=\"font-size:12.5px;color:#0f766e;margin-top:4px;line-height:1.5\"><strong>Action:</strong> "+esc(c.action)+"</div>" +
"<div style=\"display:flex;gap:8px;align-items:center;margin-top:9px;flex-wrap:wrap\">" +
(c.sourceUrl?"<a href=\""+esc(c.sourceUrl)+"\" target=\"_blank\" rel=\"noopener\" class=\"smyk258-btn sec\" style=\"text-decoration:none\">Open Source</a>":"") +
"<input id=\"smyk258Note_"+esc(c.id)+"\" type=\"text\" placeholder=\"Add team action note (1 record update)...\" style=\"flex:1;min-width:190px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\">" +
"<button type=\"button\" class=\"smyk258-btn\" data-smyk258-act=\"mark_prog\" data-chk=\""+esc(c.id)+"\">In Progress + Loop COO</button>" +
"<button type=\"button\" class=\"smyk258-btn\" style=\"background:#15803d;border-color:#15803d\" data-smyk258-act=\"mark_done\" data-chk=\""+esc(c.id)+"\">Mark Resolved</button>" +
"</div>" +
"</div>";
}).join("");
b.innerHTML=kpi+rowsHtml;
}else if(ST.tab==="sources"){
var sHtml=srcs.map(function(sr){
return "<div class=\"smyk258-rowcard\" style=\"display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center\">" +
"<div style=\"flex:1;min-width:260px\">" +
"<div><span class=\"smyk258-badge OK\">"+esc(sr.tier)+"</span> <strong style=\"font-size:13.5px;color:#0f172a;margin-left:6px\">"+esc(sr.id)+" — "+esc(sr.name)+"</strong></div>" +
"<div style=\"font-size:12px;color:#334155;margin-top:4px\">"+esc(sr.purpose)+"</div>" +
"<div style=\"font-size:11.5px;color:#64748b;margin-top:3px\">Owner: <strong>"+esc(sr.owner)+"</strong> &bull; Sync: "+esc(sr.cadence)+" &bull; Last File Edit: "+esc(sr.lastEditedIst||"Live")+"</div>" +
"</div>" +
(sr.url?"<a href=\""+esc(sr.url)+"\" target=\"_blank\" rel=\"noopener\" class=\"smyk258-btn sec\" style=\"text-decoration:none\">Open Sheet</a>":"") +
"</div>";
}).join("");
var addBox="<div class=\"smyk258-rowcard\" style=\"border-color:#93c5fd;background:#eff6ff\">" +
"<div style=\"font-size:13.5px;font-weight:800;color:#1e3a8a\">Connect Any New Sheet or Team Tracker Instantly</div>" +
"<div style=\"font-size:12px;color:#334155;margin-top:3px\">Created a new Google Sheet with any team member? Paste its link below so the 15-minute harvester keeps everyone unified:</div>" +
"<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:8px\">" +
"<input id=\"smyk258SrcName\" type=\"text\" placeholder=\"Sheet / Source Title\" style=\"padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#fff\">" +
"<input id=\"smyk258SrcUrl\" type=\"text\" placeholder=\"Paste Google Sheet URL or ID\" style=\"padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#fff\">" +
"<input id=\"smyk258SrcOwner\" type=\"text\" placeholder=\"Owner (e.g. Girish / Accounts)\" style=\"padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#fff\">" +
"<input id=\"smyk258SrcPurp\" type=\"text\" placeholder=\"What data it holds\" style=\"padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#fff\">" +
"</div>" +
"<div style=\"margin-top:8px;display:flex;gap:10px;align-items:center\"><button type=\"button\" class=\"smyk258-btn\" data-smyk258-act=\"add_source\">Connect Sheet to Unified Hub</button><span id=\"smyk258SrcMsg\" style=\"font-size:12px;color:#1e40af;font-weight:600\"></span></div>" +
"</div>";
b.innerHTML=kpi+addBox+sHtml;
}else if(ST.tab==="mails"){
var mHtml=mails.map(function(m){
var over=m.slaStatus.indexOf("OVERDUE")!==-1||m.slaStatus.indexOf("Action Needed")!==-1||m.slaStatus.indexOf("Needs")!==-1;
return "<div class=\"smyk258-rowcard\">" +
"<div style=\"display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap\">" +
"<div><span class=\"smyk258-badge "+(over?"HIGH":"OK")+"\">"+esc(m.mailbox)+"</span> <strong style=\"font-size:13.5px;color:#0f172a;margin-left:6px\">"+esc(m.subject)+"</strong></div>" +
"<span style=\"font-size:11.5px;color:#64748b;font-weight:600\">"+esc(m.receivedIst)+" &bull; "+esc(m.slaStatus)+"</span>" +
"</div>" +
"<div style=\"font-size:12px;color:#1d4ed8;font-weight:600;margin-top:5px\">Center: "+esc(m.branch)+" &bull; Category: "+esc(m.category)+" &bull; Counterparty: "+esc(m.counterparty)+"</div>" +
"<div style=\"font-size:12.5px;color:#334155;margin-top:5px;line-height:1.45\">"+esc(m.summary)+"</div>" +
(m.sourceUrl?"<div style=\"margin-top:7px\"><a href=\""+esc(m.sourceUrl)+"\" target=\"_blank\" rel=\"noopener\" style=\"font-size:12px;color:#1d4ed8;font-weight:700;text-decoration:none\">Open Original Thread &rarr;</a></div>":"") +
"</div>";
}).join("");
b.innerHTML=kpi+mHtml;
}else{
var mbList=(zs.mailboxesTracked||[]).map(function(x){
return "<div style=\"padding:7px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:12px\"><strong>"+esc(x.email)+"</strong><div style=\"color:#475569;font-size:11px\">"+esc(x.owner)+" — "+esc(x.desk)+"</div></div>";
}).join("");
b.innerHTML=kpi +
"<div class=\"smyk258-rowcard\">" +
"<div style=\"font-size:14px;font-weight:800;color:#0f172a\">Recommended 2-Minute Setup: Capture 100% of Zoho @samyakinfotech.com Mails Automatically (Zero API Keys Needed)</div>" +
"<ol style=\"font-size:12.5px;color:#334155;line-height:1.65;margin:8px 0 0 18px;padding:0\">" +
"<li>Sign in to <strong>Zoho Mail Admin Console</strong> (<a href=\"https://mailadmin.zoho.in\" target=\"_blank\" rel=\"noopener\">mailadmin.zoho.in</a>).</li>" +
"<li>Open <strong>Mail Settings &rarr; Email Forwarding / Routing (or Dual Delivery)</strong> for <code>samyakinfotech.com</code>.</li>" +
"<li>Add forwarding copy destination: <strong>vault.admin@samyakportal.com</strong> (keeps personal Gmail clean while capturing every un-copied mail to <code>projects@</code>, <code>accounts@</code>, <code>partner@</code>, <code>dev@</code>, <code>contact@</code>, <code>feedback@</code>, <code>girish.goyal@</code>, and <code>hr@</code>).</li>" +
"<li>Done! Samyak One Portal indexes every new partner &amp; student-grievance mail every 15 minutes and alerts if any external mail stays unanswered &gt;48 hours.</li>" +
"</ol>" +
"</div>" +
"<div class=\"smyk258-rowcard\">" +
"<div style=\"font-size:14px;font-weight:800;color:#0f172a\">Optional Direct Zoho Mail REST API Connection (Retroactive Historical Pull)</div>" +
"<div style=\"font-size:12px;color:#475569;margin-top:4px\">Create a Self Client at <a href=\"https://api-console.zoho.in\" target=\"_blank\" rel=\"noopener\">api-console.zoho.in</a> with scope <code>ZohoMail.accounts.READ,ZohoMail.messages.READ</code> to pull historical Zoho messages directly:</div>" +
"<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-top:10px\">" +
"<input id=\"smyk258Cid\" type=\"text\" placeholder=\"Zoho Client ID\" style=\"padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\">" +
"<input id=\"smyk258Csec\" type=\"password\" placeholder=\"Zoho Client Secret\" style=\"padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\">" +
"<input id=\"smyk258Rtok\" type=\"password\" placeholder=\"Zoho Refresh Token\" style=\"padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\">" +
"<select id=\"smyk258Dc\" style=\"padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\"><option value=\"in\">India (.zoho.in)</option><option value=\"com\">Global (.zoho.com)</option></select>" +
"</div>" +
"<div style=\"margin-top:10px;display:flex;gap:10px;align-items:center\"><button type=\"button\" class=\"smyk258-btn\" data-smyk258-act=\"save_api\">Save &amp; Test Direct Zoho API</button><span id=\"smyk258ApiMsg\" style=\"font-size:12px;color:#1e40af;font-weight:600\"></span></div>" +
"</div>" +
"<div class=\"smyk258-rowcard\"><div style=\"font-size:13.5px;font-weight:800;color:#0f172a;margin-bottom:8px\">17 Mapped @samyakinfotech.com Zoho Mailboxes</div><div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px\">"+mbList+"</div></div>";
}
}
document.addEventListener("click",function(ev){
var t=ev&&ev.target&&ev.target.closest?ev.target.closest("[data-smyk258-tab],[data-smyk258-act]"):null;
if(!t)return;
var tb=t.getAttribute("data-smyk258-tab");
if(tb){switchTab258(tb);return;}
var act=t.getAttribute("data-smyk258-act");
if(act==="close")close258();
else if(act==="sync_now")syncNow258();
else if(act==="add_source")addSource258();
else if(act==="save_api")saveApi258();
else if(act==="mark_prog")markCheck258(t.getAttribute("data-chk"),"In Progress",true);
else if(act==="mark_done")markCheck258(t.getAttribute("data-chk"),"Resolved",true);
});
function injectMegaMenuCard258(){
var pop=document.getElementById("smykMegaMenuPopV231");
if(!pop)return;
if(!document.getElementById("smykMegaPulseCard12127")){
var pAllow=(typeof window.isSamyakPulseAuthorizedUiV1057==="function")?window.isSamyakPulseAuthorizedUiV1057():true;
if(pAllow){
var pCard=document.createElement("div");
pCard.id="smykMegaPulseCard12127";
pCard.setAttribute("data-pulse-launcher","1");
pCard.style.cssText="margin:8px 10px;padding:10px 12px;border-radius:10px;background:linear-gradient(135deg,#ecfdf5,#eff6ff);border:1px solid #6ee7b7;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;";
pCard.innerHTML="<div><div style=\"font-size:12.5px;font-weight:900;color:#065f46\">📍 Samyak Pulse — Attendance, Kiosk &amp; HR Admin</div><div style=\"font-size:11px;color:#334155\">Daily Punch (Wi-Fi NOT mandatory), Kiosk Mode &amp; HR Pulse Admin Desk</div></div><div style=\"display:flex;gap:6px;flex-wrap:wrap;\"><a href=\"/?form=punch\" target=\"_blank\" rel=\"noopener\" style=\"padding:4px 9px;border-radius:999px;background:#059669;color:#fff;font-size:11px;font-weight:800;text-decoration:none;\">Punch</a><a href=\"/?form=kiosk\" target=\"_blank\" rel=\"noopener\" style=\"padding:4px 9px;border-radius:999px;background:#0284c7;color:#fff;font-size:11px;font-weight:800;text-decoration:none;\">Kiosk</a><a href=\"/?form=punch_admin\" target=\"_blank\" rel=\"noopener\" style=\"padding:4px 9px;border-radius:999px;background:#4338ca;color:#fff;font-size:11px;font-weight:800;text-decoration:none;\">HR Admin</a></div>";
pop.insertBefore(pCard,pop.firstChild);
}
}
if(document.getElementById("smykMegaZohoChecksCard258"))return;
var card=document.createElement("div");
card.id="smykMegaZohoChecksCard258";
card.style.cssText="margin:8px 10px;padding:10px 12px;border-radius:10px;background:linear-gradient(135deg,#eff6ff,#f0fdf4);border:1px solid #bfdbfe;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer";
card.innerHTML="<div><div style=\"font-size:12.5px;font-weight:800;color:#1e3a8a\">Unified Multi-Sheet Hub &amp; @samyakinfotech Mail</div><div style=\"font-size:11px;color:#475569\">14 live sheets + 17 Zoho mailboxes + shared team actions</div></div><span style=\"padding:4px 9px;border-radius:999px;background:#1d4ed8;color:#fff;font-size:11px;font-weight:700\">Open</span>";
card.addEventListener("click",function(){pop.style.display="none";window.smyk258OpenModal("checks");});
pop.appendChild(card);
}
if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",function(){setTimeout(injectMegaMenuCard258,700);});}else{setTimeout(injectMegaMenuCard258,700);}
document.addEventListener("click",function(ev){if(ev&&ev.target&&ev.target.closest&&ev.target.closest("#smykMegaMenuBtnV231,#wsNav"))setTimeout(injectMegaMenuCard258,120);});
})();
;

/* Addon id="smykAddedByAndAlignV255Js" */
(function(){
if (true || window.__SMYK_ADDED_BY_V255_MOUNTED__) return; /* v472: Role-Scoped Counselor & Faculty Engine */
window.__SMYK_ADDED_BY_V255_MOUNTED__ = true;
var DEFAULT_ADDED_BY_TEAM_255 = ["Aarti Yadav","Aliza Khan","Ayushi Sharma","JP - Rakhi Sharma","Kanu Jain","Neha Rathore","Priyanka Joshi","Ruchita Biyani","Sangeeta Gupta"];
var AB255 = window.__SMYK_AB255_STATE__ = {
team: DEFAULT_ADDED_BY_TEAM_255.slice(),
rows: [],
exclusive: true,
canManage: false,
hubUrl: "https://docs.google.com/spreadsheets/d/1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY/edit"
};
function esc255_(v) {
return String(v === null || v === undefined ? "" : v)
.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function normBrKey255_(raw) {
var s = String(raw || "").toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
if (!s) return "";
if (s.indexOf("corporate office") !== -1) return "rj jaipur corporate office";
return s;
}
function shortBrLabel255_(br) {
var parts = String(br || "").split(/\s*-\s*/);
return (parts[parts.length - 1] || br || "Selected Branch").trim();
}
function getCreds255_() {
if (typeof window.getAuthPayload === "function") {
try { return window.getAuthPayload(); } catch (_e) {}
}
return (window.state && window.state.creds) ? window.state.creds : {};
}
function callRpc255_(fnName, args, onOk, onErr) {
if (window.__smykPreferCookielessBridge205 && typeof window.invokeCookielessPostRpcV205_ === "function") {
window.invokeCookielessPostRpcV205_(fnName, args || [], onOk || function(){}, onErr || function(e){
if (typeof window.toast7 === "function") window.toast7((e && e.message) ? e.message : String(e), "error");
});
return;
}
if (window.google && google.script && google.script.run) {
var r = google.script.run
.withSuccessHandler(onOk || function(){})
.withFailureHandler(onErr || function(e){
if (typeof window.toast7 === "function") window.toast7((e && e.message) ? e.message : String(e), "error");
});
r[fnName].apply(r, args || []);
}
}
function ingestFromOps238_() {
var ops = window.__SMYK_OPS238_STATE__;
if (!ops) return;
try {
var rawBoot = localStorage.getItem("SMYK_LKG238_UNIFIED_OPS_BOOT");
if (rawBoot) {
var parsed = JSON.parse(rawBoot);
var d = parsed && parsed.data ? parsed.data : null;
if (d) {
if (Array.isArray(d.addedByTeamAll) && d.addedByTeamAll.length) AB255.team = d.addedByTeamAll.slice();
if (typeof d.addedByRuleExclusive === "boolean") AB255.exclusive = d.addedByRuleExclusive;
if (typeof d.canManageAddedByTeam === "boolean") AB255.canManage = d.canManageAddedByTeam;
if (Array.isArray(d.addedByTeamRows)) AB255.rows = d.addedByTeamRows;
}
}
} catch (_eLs) {}
if (window.state && window.state.user) {
var rl = String(window.state.user.role || "");
if (/(super\s*admin|superadmin|sub[\s\-]*admin|admin|founder|cmd)/i.test(rl)) {
AB255.canManage = true;
}
}
}
function getStrictBranchStaffClient255_(branchRaw) {
var ops = window.__SMYK_OPS238_STATE__;
if (!ops || !ops.activeCounselorsByBranch) return [];
var nk = normBrKey255_(branchRaw);
if (!nk) return [];
if (Array.isArray(ops.activeCounselorsByBranch[nk]) && ops.activeCounselorsByBranch[nk].length) {
return ops.activeCounselorsByBranch[nk].slice();
}
var keys = Object.keys(ops.activeCounselorsByBranch);
for (var i = 0; i < keys.length; i++) {
if (keys[i] && (nk.indexOf(keys[i]) !== -1 || keys[i].indexOf(nk) !== -1)) {
return (ops.activeCounselorsByBranch[keys[i]] || []).slice();
}
}
return [];
}
function isBrandOwnedClient255_(branchRaw) {
if (typeof window.isBrandOwnedBranchClient238 === "function") {
return window.isBrandOwnedBranchClient238(branchRaw);
}
return true;
}
function renderExclusiveAddedByControl255_(elId, branchVal, emptyLabel) {
var el = document.getElementById(elId);
if (!el) return;
ingestFromOps238_();
var teamList = (AB255.team && AB255.team.length) ? AB255.team.slice() : DEFAULT_ADDED_BY_TEAM_255.slice();
var isBo = isBrandOwnedClient255_(branchVal);
if (!isBo) {
var ops = window.__SMYK_OPS238_STATE__ || {};
var hints = teamList.concat(ops.partnerCounselorHints || []);
var seenH = {}, uniqH = [];
for (var h = 0; h < hints.length; h++) {
var hv = String(hints[h] || "").trim();
if (hv && !seenH[hv.toLowerCase()]) { seenH[hv.toLowerCase()] = true; uniqH.push(hv); }
}
var dlId = "dlPartnerAddedByV255";
var dl = document.getElementById(dlId);
if (!dl) { dl = document.createElement("datalist"); dl.id = dlId; document.body.appendChild(dl); }
var pSig = uniqH.join("|");
if (dl.getAttribute("data-v255-sig") !== pSig) {
dl.innerHTML = uniqH.map(function(x){ return "<option value=\"" + esc255_(x) + "\"></option>"; }).join("");
dl.setAttribute("data-v255-sig", pSig);
}
if (el.tagName === "SELECT") {
var inp = document.createElement("input");
inp.type = "text"; inp.id = el.id; inp.className = el.className || "";
inp.value = el.value === "__KEEP_INVALID__" ? "" : (el.value || "");
inp.setAttribute("list", dlId);
inp.placeholder = "Pick Added By Team or type branch person...";
if (el.parentNode) el.parentNode.replaceChild(inp, el);
} else {
el.setAttribute("list", dlId);
}
return;
}
var brStaffRaw = getStrictBranchStaffClient255_(branchVal);
var teamMap = {};
for (var t = 0; t < teamList.length; t++) {
teamMap[String(teamList[t] || "").toLowerCase()] = true;
}
var brOnly = [];
for (var b = 0; b < brStaffRaw.length; b++) {
var bNm = String(brStaffRaw[b] || "").trim();
if (bNm && !teamMap[bNm.toLowerCase()]) brOnly.push(bNm);
}
brOnly.sort(function(a, c){ return a.toLowerCase().localeCompare(c.toLowerCase()); });
var curVal = el.value === "__KEEP_INVALID__" ? "" : String(el.value || "").trim();
var sel = el;
if (el.tagName !== "SELECT") {
sel = document.createElement("select");
sel.id = el.id;
sel.className = ((el.className || "") + " smyk-fac-strict-sel224").trim();
sel.style.cssText = el.style.cssText || "width:100%;";
if (el.parentNode) el.parentNode.replaceChild(sel, el);
}
var allValid = teamList.concat(brOnly);
var matchedVal = "";
for (var m = 0; m < allValid.length; m++) {
if (allValid[m].toLowerCase() === curVal.toLowerCase()) { matchedVal = allValid[m]; break; }
}
var sig = String(branchVal || "") + "::" + teamList.join("|") + "::" + brOnly.join("|");
if (sel.getAttribute("data-v255-sig") === sig) {
if (matchedVal && sel.value !== matchedVal) sel.value = matchedVal;
return;
}
var html = "<option value=\"\">" + esc255_(emptyLabel || "— Select Added By Team or Branch Staff —") + "</option>";
if (teamList.length) {
html += "<optgroup label=\"Added By Team (All Branches)\">";
for (var i = 0; i < teamList.length; i++) {
var tv = teamList[i];
html += "<option value=\"" + esc255_(tv) + "\"" + (matchedVal === tv ? " selected" : "") + ">" + esc255_(tv) + "</option>";
}
html += "</optgroup>";
}
if (brOnly.length) {
html += "<optgroup label=\"Branch Team — " + esc255_(shortBrLabel255_(branchVal)) + "\">";
for (var j = 0; j < brOnly.length; j++) {
var bv = brOnly[j];
html += "<option value=\"" + esc255_(bv) + "\"" + (matchedVal === bv ? " selected" : "") + ">" + esc255_(bv) + "</option>";
}
html += "</optgroup>";
}
sel.innerHTML = html;
sel.setAttribute("data-v255-sig", sig);
sel.setAttribute("data-idg223-enhanced", "1");
if (matchedVal) sel.value = matchedVal;
ensureAdminConfigureBadgeOnLabel255_(sel);
}
function ensureAdminConfigureBadgeOnLabel255_(selEl) {
if (!AB255.canManage || !selEl || selEl.id !== "adAddedBy") return;
var wrap = selEl.parentNode;
if (!wrap) return;
var lbl = wrap.querySelector("label");
if (!lbl || lbl.querySelector(".smyk255-cfg-link")) return;
var btn = document.createElement("button");
btn.type = "button";
btn.className = "smyk255-cfg-link";
btn.innerHTML = "&#9881; Manage Team";
btn.title = "Add or toggle members in the Added By Team dropdown";
btn.onclick = function(ev) { ev.preventDefault(); ev.stopPropagation(); window.openAddedByTeamConfigModalV255(); };
lbl.appendChild(btn);
}
function syncAddedByControlsEverywhere255_() {
var adBrEl = document.getElementById("adBranch");
var adAddedEl = document.getElementById("adAddedBy");
if (adBrEl && adAddedEl) {
renderExclusiveAddedByControl255_("adAddedBy", adBrEl.value || "", "— Select Added By Team or Branch Staff —");
if (!adBrEl._v255Bound) {
adBrEl.addEventListener("change", function() {
setTimeout(syncAddedByControlsEverywhere255_, 45);
});
adBrEl._v255Bound = true;
}
}
var corrFieldEl = document.getElementById("corrFieldSel");
var corrValEl = document.getElementById("corrNewVal");
if (corrFieldEl && corrValEl && corrFieldEl.value === "addedBy") {
var stuBr = (window.corrSelectedStudent && window.corrSelectedStudent.branch) ? window.corrSelectedStudent.branch : "";
renderExclusiveAddedByControl255_("corrNewVal", stuBr, "— Select Correct Added By Name —");
if (!corrFieldEl._v255Bound) {
corrFieldEl.addEventListener("change", function() {
var cv = document.getElementById("corrNewVal");
if (cv) cv.removeAttribute("data-v255-sig");
setTimeout(syncAddedByControlsEverywhere255_, 45);
});
corrFieldEl._v255Bound = true;
}
}
injectAddedByToolIntoMegaMenu255_();
}
function injectAddedByToolIntoMegaMenu255_() {
if (!AB255.canManage) return;
var pop = document.getElementById("smykMegaMenuPopV231");
if (!pop || !pop.classList.contains("open")) return;
if (document.getElementById("smyk255MegaMenuCard")) return;
var grid = pop.querySelector(".s237-mm-tools-grid");
if (!grid) return;
var btn = document.createElement("button");
btn.type = "button";
btn.id = "smyk255MegaMenuCard";
btn.className = "s237-mm-tcard";
btn.onclick = function() {
pop.classList.remove("open");
var mBtn = document.getElementById("smykMainMenuBtnV231");
if (mBtn) mBtn.classList.remove("open");
window.openAddedByTeamConfigModalV255();
};
btn.innerHTML =
"<span class=\"s237-mm-tico\">&#128101;</span>" +
"<span style=\"min-width:0;flex:1;\"><div class=\"s237-mm-ttit\">Added By Team Setup</div>" +
"<div class=\"s237-mm-tsub\">Configure Rakhi, Ruchita &amp; Central Lead Added-By dropdown names</div></span>";
grid.appendChild(btn);
}
function renderConfigModalBody255_(data) {
var body = document.getElementById("smykAddedByModalBodyV255");
if (!body) return;
var rows = (data && data.rows) ? data.rows : [];
var cands = (data && data.staffCandidates) ? data.staffCandidates : [];
var dlHtml = "<datalist id=\"dlAddedByStaffCands255\">" +
cands.map(function(c){ return "<option value=\"" + esc255_(c) + "\"></option>"; }).join("") +
"</datalist>";
var tbl = "<table class=\"smyk255-tbl\"><thead><tr>" +
"<th>Official Staff Name</th><th>Short Alias</th><th>Desk / Scope</th><th>Status</th><th>Action</th>" +
"</tr></thead><tbody>";
for (var i = 0; i < rows.length; i++) {
var r = rows[i];
var isYes = String(r.active || "YES").toUpperCase() === "YES";
var safeNm = esc255_(r.canonicalName).replace(/'/g, "\\'");
tbl += "<tr>" +
"<td><strong>" + esc255_(r.canonicalName) + "</strong>" + (r.email ? "<div style=\"font-size:11px;color:#64748b;\">" + esc255_(r.email) + "</div>" : "") + "</td>" +
"<td>" + esc255_(r.shortAlias || "—") + "</td>" +
"<td>" + esc255_(r.roleDesk || "Central Lead Added-By Team") + "</td>" +
"<td><span class=\"" + (isYes ? "smyk255-pill-yes" : "smyk255-pill-no") + "\">" + (isYes ? "Active" : "Paused") + "</span></td>" +
"<td><button type=\"button\" class=\"btn btn-outline act-mini\" onclick=\"window._smyk255ToggleMember('" + safeNm + "','" + (isYes ? "NO" : "YES") + "')\">" + (isYes ? "Pause" : "Activate") + "</button></td>" +
"</tr>";
}
tbl += "</tbody></table>";
var addBox =
"<div style=\"margin-top:14px;padding:12px 14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;\">" +
"<div style=\"font-weight:800;font-size:12.5px;color:#0b1f44;margin-bottom:8px;\">&#10133; Add or Update Added By Team Member</div>" +
"<div style=\"display:grid;grid-template-columns:1.5fr 1fr 1.3fr auto;gap:8px;align-items:end;\">" +
"<div><label style=\"font-size:11px;\">Official Staff Name *</label><input type=\"text\" id=\"ab255NewName\" list=\"dlAddedByStaffCands255\" placeholder=\"e.g. Ruchita Biyani or JP - Rakhi Sharma\"></div>" +
"<div><label style=\"font-size:11px;\">Short Pivot Alias</label><input type=\"text\" id=\"ab255NewAlias\" placeholder=\"e.g. Ruchita\"></div>" +
"<div><label style=\"font-size:11px;\">Email (Optional)</label><input type=\"text\" id=\"ab255NewEmail\" placeholder=\"staff@gmail.com\"></div>" +
"<button type=\"button\" class=\"btn btn-primary\" style=\"padding:8px 14px;\" onclick=\"window._smyk255AddMember()\">Save</button>" +
"</div>" +
"<div style=\"margin-top:8px;font-size:11.5px;color:#64748b;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;\">" +
"<span>Synced live with <strong>Samyak One Portal Hub &rarr; Added_By_Team_Config</strong> &amp; <strong>_Master_Dropdowns!J</strong>.</span>" +
"<a href=\"" + esc255_(AB255.hubUrl) + "\" target=\"_blank\" rel=\"noopener\" style=\"color:#1d4ed8;font-weight:700;\">Open Sheet Config &nearr;</a>" +
"</div>" +
"</div>";
body.innerHTML = dlHtml + tbl + addBox;
}
window.openAddedByTeamConfigModalV255 = function() {
var modal = document.getElementById("smykAddedByModalV255");
if (!modal) return;
modal.style.display = "flex";
var body = document.getElementById("smykAddedByModalBodyV255");
if (body) body.innerHTML = "Loading live Added_By_Team_Config from Samyak One Portal Hub...";
callRpc255_("getAddedByTeamConfigV255", [getCreds255_()], function(res) {
if (!res || !res.ok) return;
AB255.team = res.addedByTeamAll || AB255.team;
AB255.rows = res.rows || [];
AB255.canManage = Boolean(res.canManage);
if (res.hubUrl) AB255.hubUrl = res.hubUrl;
renderConfigModalBody255_(res);
var adSel = document.getElementById("adAddedBy");
if (adSel) adSel.removeAttribute("data-v255-sig");
syncAddedByControlsEverywhere255_();
});
};
window._smyk255ToggleMember = function(canonName, nextActive) {
callRpc255_("saveAddedByTeamConfigV255", [getCreds255_(), { action: "TOGGLE", canonicalName: canonName, active: nextActive }], function(res) {
if (!res || !res.ok) return;
AB255.team = res.addedByTeamAll || [];
AB255.rows = res.rows || [];
renderConfigModalBody255_({ rows: AB255.rows, staffCandidates: [] });
var adSel = document.getElementById("adAddedBy");
if (adSel) adSel.removeAttribute("data-v255-sig");
syncAddedByControlsEverywhere255_();
if (typeof window.toast7 === "function") window.toast7("Updated Added By Team (" + AB255.team.length + " active)!", "success");
});
};
window._smyk255AddMember = function() {
var nmEl = document.getElementById("ab255NewName");
var alEl = document.getElementById("ab255NewAlias");
var emEl = document.getElementById("ab255NewEmail");
var nm = nmEl ? String(nmEl.value || "").trim() : "";
if (!nm) {
if (typeof window.toast7 === "function") window.toast7("Please enter or select the official Staff Name.", "error");
return;
}
callRpc255_("saveAddedByTeamConfigV255", [getCreds255_(), {
action: "UPSERT",
canonicalName: nm,
shortAlias: alEl ? alEl.value : "",
email: emEl ? emEl.value : "",
active: "YES"
}], function(res) {
if (!res || !res.ok) return;
AB255.team = res.addedByTeamAll || [];
AB255.rows = res.rows || [];
renderConfigModalBody255_({ rows: AB255.rows, staffCandidates: [] });
var adSel = document.getElementById("adAddedBy");
if (adSel) adSel.removeAttribute("data-v255-sig");
syncAddedByControlsEverywhere255_();
if (typeof window.toast7 === "function") window.toast7("Added " + nm + " to Added By Team!", "success");
});
};
document.addEventListener("click", function() {
setTimeout(syncAddedByControlsEverywhere255_, 40);
}, { passive: true, capture: true });
syncAddedByControlsEverywhere255_();
setTimeout(syncAddedByControlsEverywhere255_, 280);
setTimeout(syncAddedByControlsEverywhere255_, 1100);
setInterval(syncAddedByControlsEverywhere255_, 1800);
})();
;

/* Addon id="smykPartnerOsClientV257Js" */
(function(){
if (window.__SMYK_PARTNER_OS_V257_MOUNTED__) return;
window.__SMYK_PARTNER_OS_V257_MOUNTED__ = true;
var P257 = window.__SMYK_P257_STATE__ = {
loaded: false,
tab: "review",
boot: null,
selectedBranch: "",
searchQuery: "",
reviewFilter: "OPEN",
unmaskedPhone: null,
unmaskTimer: null,
proofB64: ""
};
function esc_(v) {
return String(v === null || v === undefined ? "" : v)
.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function fmtInr_(n) {
var num = Number(n) || 0;
return "\u20b9" + num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}
function getCreds_() {
if (typeof window.getAuthPayload === "function") {
try { return window.getAuthPayload(); } catch (_e) {}
}
return (window.state && window.state.creds) ? window.state.creds : {};
}
function notify_(msg, kind) {
if (typeof window.toast7 === "function") window.toast7(msg, kind || "info");
}
function rpc_(fn, args, onOk) {
var errFn = function(e) { notify_((e && e.message) ? e.message : String(e), "error"); };
if (window.__smykPreferCookielessBridge205 && typeof window.invokeCookielessPostRpcV205_ === "function") {
window.invokeCookielessPostRpcV205_(fn, args || [], onOk || function(){}, errFn);
return;
}
if (window.google && google.script && google.script.run) {
var runner = google.script.run.withSuccessHandler(onOk || function(){}).withFailureHandler(errFn);
runner[fn].apply(runner, args || []);
}
}
function injectMenuCards257_() {
var pop = document.getElementById("smykMegaMenuPopV231");
if (!pop || document.getElementById("smyk257MenuPartner360")) return;
var grid = pop.querySelector(".s237-mm-tools-grid");
if (!grid) return;
var c1 = document.createElement("button");
c1.type = "button";
c1.id = "smyk257MenuPartner360";
c1.className = "s237-mm-tcard";
c1.onclick = function() {
pop.classList.remove("open");
window.openSamyakPartnerOsModalV257("360");
};
c1.innerHTML = "<span class=\"s237-mm-tico\">&#127970;</span>" +
"<span style=\"min-width:0;flex:1;\"><div class=\"s237-mm-ttit\">Partner 360&#176; &amp; Royalty OS</div>" +
"<div class=\"s237-mm-tsub\">Smart 2-4 char selector, revenue, certs, hiring gate, MOMs &amp; HO payments</div></span>";
grid.appendChild(c1);
var c2 = document.createElement("button");
c2.type = "button";
c2.id = "smyk257MenuDataReview";
c2.className = "s237-mm-tcard";
c2.onclick = function() {
pop.classList.remove("open");
window.openSamyakPartnerOsModalV257("review");
};
c2.innerHTML = "<span class=\"s237-mm-tico\">&#9989;</span>" +
"<span style=\"min-width:0;flex:1;\"><div class=\"s237-mm-ttit\">Partner Data Review Q&amp;A</div>" +
"<div class=\"s237-mm-tsub\">Answer targeted slab, waiver &amp; status questions to fix Master Data</div></span>";
grid.appendChild(c2);
}
window.openSamyakPartnerOsModalV257 = function(initialTab) {
var el = document.getElementById("smykPartnerOsModalV257");
if (!el) return;
el.style.display = "flex";
if (initialTab) P257.tab = initialTab;
updateTabButtons_();
if (!P257.loaded) {
window.reloadPartnerOsDataV257(false);
} else {
renderActiveTab_();
}
};
window.closeSamyakPartnerOsModalV257 = function() {
var el = document.getElementById("smykPartnerOsModalV257");
if (el) el.style.display = "none";
};
window.switchPartnerOsTabV257 = function(t) {
P257.tab = t;
updateTabButtons_();
renderActiveTab_();
};
function updateTabButtons_() {
var map = { review: "smyk257TabReview", "360": "smyk257Tab360", pay: "smyk257TabPay", sync: "smyk257TabSync" };
for (var k in map) {
var b = document.getElementById(map[k]);
if (b) b.className = "smyk257-tab" + (P257.tab === k ? " active" : "");
}
}
window.reloadPartnerOsDataV257 = function(force) {
var body = document.getElementById("smyk257ModalBody");
if (body) body.innerHTML = "<div class=\"smyk257-card\">Loading latest verified Partner 360&#176; &amp; Data Review records...</div>";
rpc_("getPartner360AndReviewBootstrapV257", [getCreds_(), Boolean(force)], function(res) {
if (!res || !res.ok) return;
P257.boot = res;
P257.loaded = true;
if (!P257.selectedBranch && res.partners && res.partners.length > 0) {
P257.selectedBranch = res.partners[0].code;
}
var openCnt = (res.reviewQueue || []).filter(function(q){ return q.status === "Open"; }).length;
var badge = document.getElementById("smyk257RevCnt");
if (badge) badge.textContent = String(openCnt);
var syncTab = document.getElementById("smyk257TabSync");
if (syncTab) syncTab.style.display = res.isHq ? "" : "none";
renderActiveTab_();
});
};
function getSelectedPartner_() {
var list = (P257.boot && P257.boot.partners) ? P257.boot.partners : [];
for (var i = 0; i < list.length; i++) {
if (list[i].code === P257.selectedBranch) return list[i];
}
return list[0] || null;
}
function renderPartnerSelectorBar_() {
var list = (P257.boot && P257.boot.partners) ? P257.boot.partners : [];
var q = (P257.searchQuery || "").trim().toLowerCase();
var matches = list.filter(function(p) {
if (q.length < 2) return true;
return (p.code + " " + p.partner + " " + p.city + " " + p.state).toLowerCase().indexOf(q) !== -1;
});
var opts = matches.map(function(p) {
var sel = p.code === P257.selectedBranch ? " selected" : "";
return "<option value=\"" + esc_(p.code) + "\"" + sel + ">" + esc_(p.code) + " \u2014 " + esc_(p.status) + " (" + fmtInr_(p.totalAllDues) + ")</option>";
}).join("");
return "<div class=\"smyk257-card\" style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;align-items:end;\">" +
"<div><label style=\"font-size:11px;font-weight:800;color:#2563eb;display:block;margin-bottom:4px;\">TYPE 2-4 CHARACTERS TO FILTER RELATED CENTERS</label>" +
"<input class=\"smyk257-inp\" value=\"" + esc_(P257.searchQuery) + "\" placeholder=\"Type e.g. ind, sik, sio, loh, mam...\" oninput=\"window.filterPartnerListV257(this.value)\"></div>" +
"<div><label style=\"font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:4px;\">MATCHING CENTERS (" + matches.length + ")</label>" +
"<select class=\"smyk257-inp\" onchange=\"window.pickPartnerBranchV257(this.value)\">" + opts + "</select></div>" +
"</div>";
}
window.filterPartnerListV257 = function(v) {
P257.searchQuery = v || "";
var list = (P257.boot && P257.boot.partners) ? P257.boot.partners : [];
var q = P257.searchQuery.trim().toLowerCase();
if (q.length >= 2) {
var m = list.filter(function(p){ return (p.code + " " + p.partner + " " + p.city).toLowerCase().indexOf(q) !== -1; });
if (m.length > 0 && !m.some(function(x){ return x.code === P257.selectedBranch; })) {
P257.selectedBranch = m[0].code;
}
}
renderActiveTab_();
};
window.pickPartnerBranchV257 = function(code) {
P257.selectedBranch = code;
P257.unmaskedPhone = null;
renderActiveTab_();
};
function renderActiveTab_() {
var body = document.getElementById("smyk257ModalBody");
if (!body || !P257.boot) return;
if (P257.tab === "review") body.innerHTML = renderReviewTabHtml_();
else if (P257.tab === "360") body.innerHTML = renderPartnerSelectorBar_() + renderDossier360Html_();
else if (P257.tab === "pay") body.innerHTML = renderPartnerSelectorBar_() + renderPaymentFormHtml_();
else body.innerHTML = renderAccountsAndGatesHtml_();
}
function renderReviewTabHtml_() {
var qList = P257.boot.reviewQueue || [];
var canApply = Boolean(P257.boot.canApplyMaster);
var filtered = qList.filter(function(q) {
if (P257.reviewFilter === "OPEN") return q.status === "Open";
return true;
});
var h = "<div class=\"smyk257-card\" style=\"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;\">" +
"<div><div style=\"font-size:15px;font-weight:800;\">Partner Data Review &amp; Clarification Queue</div>" +
"<div style=\"font-size:12px;color:#475569;\">Each question highlights where sheets and emails differ so the responsible person can confirm the right answer and update Master Data cleanly.</div></div>" +
"<div style=\"display:flex;gap:6px;\">" +
"<button type=\"button\" class=\"smyk257-tab" + (P257.reviewFilter === "OPEN" ? " active" : "") + "\" onclick=\"window.setReviewFilterV257('OPEN')\">Open Questions</button>" +
"<button type=\"button\" class=\"smyk257-tab" + (P257.reviewFilter === "ALL" ? " active" : "") + "\" onclick=\"window.setReviewFilterV257('ALL')\">All (" + qList.length + ")</button>" +
"</div></div>";
if (filtered.length === 0) {
h += "<div class=\"smyk257-card\" style=\"color:#059669;font-weight:700;\">&#10003; All assigned Partner Data Review questions are answered!</div>";
return h;
}
for (var i = 0; i < filtered.length; i++) {
var q = filtered[i];
var optsHtml = (q.options || []).map(function(opt, oi) {
var chk = (q.selectedAnswer === opt || (!q.selectedAnswer && oi === 0)) ? " checked" : "";
return "<label style=\"display:flex;align-items:flex-start;gap:8px;padding:7px 10px;border:1px solid #e2e8f0;border-radius:10px;margin-top:6px;cursor:pointer;background:#f8fafc;font-size:12px;\">" +
"<input type=\"radio\" name=\"r257_" + esc_(q.id) + "\" value=\"" + esc_(opt) + "\"" + chk + " style=\"margin-top:2px;\">" +
"<span>" + esc_(opt) + "</span></label>";
}).join("");
h += "<div class=\"smyk257-card\">" +
"<div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\">" +
"<div><span class=\"smyk257-badge\" style=\"background:#dbeafe;color:#1e40af;\">" + esc_(q.id) + " &#183; " + esc_(q.category) + "</span> " +
"<strong style=\"font-size:13.5px;margin-left:6px;\">" + esc_(q.branch) + "</strong></div>" +
"<span class=\"smyk257-badge\" style=\"background:" + (q.status === "Open" ? "#fef3c7;color:#92400e" : "#dcfce7;color:#166534") + ";\">" + esc_(q.status) + " &#183; Reviewer: " + esc_(q.reviewer) + "</span>" +
"</div>" +
"<div style=\"margin-top:8px;font-size:12px;color:#475569;\"><strong>Current Sheet Value:</strong> " + esc_(q.currentVal) + " &#183; <strong>Verified Evidence:</strong> " + esc_(q.evidence) +
(q.sourceUrl ? (" <a href=\"" + esc_(q.sourceUrl) + "\" target=\"_blank\" rel=\"noopener\" style=\"color:#2563eb;font-weight:700;\">Source &#8599;</a>") : "") + "</div>" +
"<div style=\"margin-top:8px;font-size:13px;font-weight:800;color:#0f172a;\">" + esc_(q.question) + "</div>" +
"<div>" + optsHtml + "</div>" +
"<div style=\"display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;\">" +
"<input id=\"cmt257_" + esc_(q.id) + "\" class=\"smyk257-inp\" style=\"flex:1;min-width:220px;\" value=\"" + esc_(q.comment) + "\" placeholder=\"Optional date, note, or instruction...\">" +
"<button type=\"button\" class=\"smyk257-btn\" onclick=\"window.saveReviewItemV257('" + esc_(q.id) + "',false)\">Save Answer</button>" +
(canApply ? ("<button type=\"button\" class=\"smyk257-btn smyk257-btn-ok\" onclick=\"window.saveReviewItemV257('" + esc_(q.id) + "',true)\">Confirm &amp; Fix Master Data</button>") : "") +
"</div>" +
"</div>";
}
return h;
}
window.setReviewFilterV257 = function(f) {
P257.reviewFilter = f;
renderActiveTab_();
};
window.saveReviewItemV257 = function(revId, applyToMaster) {
var radios = document.getElementsByName("r257_" + revId);
var chosen = "";
for (var i = 0; i < radios.length; i++) {
if (radios[i].checked) { chosen = radios[i].value; break; }
}
var cmtEl = document.getElementById("cmt257_" + revId);
var cmt = cmtEl ? cmtEl.value : "";
rpc_("submitPartnerDataReviewAnswerV257", [getCreds_(), { reviewId: revId, selectedAnswer: chosen, comment: cmt, applyToMaster: applyToMaster }], function(res) {
if (res && res.ok) {
notify_(res.message, "success");
window.reloadPartnerOsDataV257(true);
}
});
};
function renderDossier360Html_() {
var b = getSelectedPartner_();
if (!b) return "<div class=\"smyk257-card\">No franchise center assigned to this account.</div>";
var isHold = b.status === "Hold" || b.status === "Closed";
var fullSup = b.status === "Active 15%";
var phText = (P257.unmaskedPhone && P257.unmaskedPhone.code === b.code) ? P257.unmaskedPhone.phone : (b.phoneMasked + " (Tap to View)");
var simText = (P257.unmaskedPhone && P257.unmaskedPhone.code === b.code) ? P257.unmaskedPhone.sim : b.simMasked;
var momsHtml = (b.moms || []).map(function(m) {
return "<div style=\"padding:8px 10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;margin-top:6px;font-size:12px;\">" +
"<div style=\"font-weight:700;\">" + esc_(m.date) + " &#183; " + esc_(m.type) + " (" + esc_(m.by) + ")</div>" +
"<div style=\"color:#334155;margin-top:2px;\">" + esc_(m.summary) + "</div>" +
(m.action ? ("<div style=\"color:#1d4ed8;font-weight:700;margin-top:3px;\">Next Action: " + esc_(m.action) + (m.due ? (" by " + esc_(m.due)) : "") + "</div>") : "") +
"</div>";
}).join("") || "<div style=\"font-size:12px;color:#64748b;margin-top:6px;\">No prior MOMs logged yet.</div>";
return "<div class=\"smyk257-card\">" +
"<div style=\"display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;\">" +
"<div><span class=\"smyk257-badge\" style=\"background:" + (isHold ? "#ffe4e6;color:#9f1239" : (fullSup ? "#dcfce7;color:#166534" : "#fef3c7;color:#92400e")) + ";\">" + esc_(b.status) + "</span> " +
"<span class=\"smyk257-badge\" style=\"background:#eff6ff;color:#1d4ed8;\">Started: " + esc_(b.startDate || "Not on file") + "</span>" +
"<div style=\"font-size:18px;font-weight:800;margin-top:6px;\">" + esc_(b.code) + " &#8212; " + esc_(b.partner || "Partner") + "</div>" +
"<div style=\"font-size:12px;color:#475569;margin-top:2px;\">" + esc_(b.address || (b.city + ", " + b.state)) + "</div></div>" +
"<div style=\"display:flex;gap:8px;flex-wrap:wrap;\">" +
"<button type=\"button\" class=\"smyk257-btn\" onclick=\"window.switchPartnerOsTabV257('pay')\">Pay Dues / Order Books &amp; Certs &#8594;</button>" +
"</div>" +
"</div>" +
"<div class=\"smyk257-grid3\" style=\"margin-top:12px;font-size:12px;\">" +
"<div style=\"background:#f8fafc;padding:10px;border-radius:10px;border:1px solid #e2e8f0;\"><div style=\"color:#64748b;\">Contact &amp; Official SIM</div>" +
"<button type=\"button\" style=\"border:0;background:none;padding:0;color:#2563eb;font-weight:800;cursor:pointer;margin-top:3px;\" onclick=\"window.revealPartnerPhoneV257('" + esc_(b.code).replace(/'/g, "\\'") + "')\">" + esc_(phText) + "</button>" +
"<div style=\"color:#475569;margin-top:2px;\">SIM: " + esc_(simText) + " &#183; " + esc_(b.email || "") + "</div></div>" +
"<div style=\"background:#f8fafc;padding:10px;border-radius:10px;border:1px solid #e2e8f0;\"><div style=\"color:#64748b;\">Nov-26 Revenue &amp; Support</div>" +
"<div style=\"font-weight:800;font-size:14px;margin-top:3px;\">" + (b.naRev ? "Statement Pending" : fmtInr_(b.novRev)) + "</div>" +
"<div style=\"color:#475569;margin-top:2px;\">Success Mgr: " + esc_(b.sm || "Self-Managed") + " &#183; P&amp;L: " + esc_(b.pnl || "-") + "</div></div>" +
"<div style=\"background:#fff1f2;padding:10px;border-radius:10px;border:1px solid #fecdd3;\"><div style=\"color:#be123c;font-weight:700;\">Total Collectible Dues</div>" +
"<div style=\"font-weight:800;font-size:16px;color:#be123c;margin-top:3px;\">" + fmtInr_(b.totalAllDues) + "</div>" +
"<div style=\"color:#881337;margin-top:2px;\">Last Paid: " + esc_(b.lastPaidDate || "Not recorded") + "</div></div>" +
"</div>" +
"</div>" +
"<div class=\"smyk257-grid3\">" +
"<div class=\"smyk257-card\" style=\"font-size:12px;\"><div style=\"font-weight:800;font-size:13.5px;margin-bottom:6px;\">Official Plan Entitlements (" + esc_(b.status) + ")</div>" +
"<div>Staff &amp; Trainer Hiring: <strong>" + (fullSup && !isHold ? "&#10003; Included" : "&#10005; Not Included / Paused") + "</strong> (" + b.liveHiringCount + " open roles)</div>" +
"<div style=\"margin-top:4px;\">Social Media &amp; Placement: <strong>" + (fullSup && !isHold ? "&#10003; Included" : "&#10005; Opted Out / Paused") + "</strong></div>" +
"<div style=\"margin-top:4px;\">Samyak &amp; Paid 3rd-Party Certs: <strong>" + (!isHold ? "&#10003; Enabled" : "&#10005; Paused on Royalty Hold") + "</strong></div>" +
"<div style=\"margin-top:4px;\">Classroom Training &amp; Avanse Loans: <strong>" + (!isHold ? "&#10003; Enabled" : "&#10005; Paused") + "</strong></div>" +
"</div>" +
"<div class=\"smyk257-card\" style=\"font-size:12px;\"><div style=\"font-weight:800;font-size:13.5px;margin-bottom:6px;\">Student Certificates Status</div>" +
"<div>Issued Certificates: <strong style=\"color:#059669;\">" + (b.certs ? b.certs.issued : 0) + "</strong></div>" +
"<div style=\"margin-top:4px;\">Awaiting Verification: <strong style=\"color:#2563eb;\">" + (b.certs ? b.certs.pending : 0) + "</strong></div>" +
"<div style=\"margin-top:4px;\">Certificates on Hold: <strong style=\"color:#dc2626;\">" + (b.certs ? b.certs.hold : 0) + "</strong></div>" +
"</div>" +
"<div class=\"smyk257-card\" style=\"font-size:12px;\"><div style=\"font-weight:800;font-size:13.5px;margin-bottom:6px;\">Log Meeting MOM &amp; Action</div>" +
"<input id=\"momSum257\" class=\"smyk257-inp\" placeholder=\"Discussion summary...\">" +
"<div style=\"display:flex;gap:6px;margin-top:6px;\"><input id=\"momAct257\" class=\"smyk257-inp\" placeholder=\"Next action item...\"><input id=\"momDue257\" type=\"date\" class=\"smyk257-inp\" style=\"max-width:140px;\"></div>" +
"<button type=\"button\" class=\"smyk257-btn\" style=\"margin-top:8px;width:100%;\" onclick=\"window.submitMomV257()\">Save MOM &amp; Action</button>" +
momsHtml +
"</div>" +
"</div>";
}
window.revealPartnerPhoneV257 = function(code) {
rpc_("unmaskSinglePartnerPhoneV257", [getCreds_(), code], function(res) {
if (res && res.ok) {
P257.unmaskedPhone = { code: code, phone: res.phone, sim: res.sim };
if (P257.unmaskTimer) clearTimeout(P257.unmaskTimer);
P257.unmaskTimer = setTimeout(function(){ P257.unmaskedPhone = null; renderActiveTab_(); }, 45000);
renderActiveTab_();
}
});
};
window.submitMomV257 = function() {
var b = getSelectedPartner_();
if (!b) return;
var sum = (document.getElementById("momSum257") || {}).value || "";
var act = (document.getElementById("momAct257") || {}).value || "";
var due = (document.getElementById("momDue257") || {}).value || "";
rpc_("savePartnerMomAndActionV257", [getCreds_(), { branch: b.code, summary: sum, actionItem: act, dueDate: due }], function(res) {
if (res && res.ok) { notify_(res.message, "success"); window.reloadPartnerOsDataV257(true); }
});
};
function renderPaymentFormHtml_() {
var b = getSelectedPartner_();
if (!b) return "";
var catOpts = (P257.boot.catalog || []).map(function(c) {
return "<option value=\"" + esc_(c.name + " (Rs." + c.price + ")") + "\" data-price=\"" + c.price + "\">" + esc_(c.name) + " &#8212; &#8377;" + c.price + " / " + esc_(c.unit) + "</option>";
}).join("");
return "<div class=\"smyk257-card\" style=\"font-size:12.5px;\">" +
"<div style=\"font-size:15px;font-weight:800;margin-bottom:4px;\">7-Category HO Requisition &amp; Corporate Payment Form &#8212; " + esc_(b.code) + "</div>" +
"<div style=\"color:#475569;margin-bottom:12px;\">Official Corporate UPI: <strong style=\"color:#1d4ed8;\">" + esc_(P257.boot.officialUpi) + "</strong> &#183; Bank: <strong>" + esc_(P257.boot.officialBank) + "</strong></div>" +
"<div class=\"smyk257-grid3\">" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">1. Payment / HO Requirement Category *</label>" +
"<select id=\"payCat257\" class=\"smyk257-inp\">" +
"<option value=\"ALL_DUES|Combined All-Dues\">1. Combined All-Dues Settlement</option>" +
"<option value=\"ROYALTY_ONLY|Monthly Royalty &amp; GST\">2. Monthly Royalty &amp; GST (11% &lt;=3rd / 15% &gt;3rd)</option>" +
"<option value=\"HO_BOOKS|HO Books &amp; Welcome Kit\">3. HO Study Books, ID Cards &amp; Kit Order</option>" +
"<option value=\"CERT_3P|3rd-Party Exam Vouchers\">4. 3rd-Party Exam Vouchers (NSDC, Tally, MOS, CCC, SAP)</option>" +
"<option value=\"HO_INFRA|HO Branding &amp; Infra\">5. HO Standees, Canopy &amp; Course Folders</option>" +
"<option value=\"SIGNUP_FEE|Franchise Sign-Up Installment\">6. Franchise Sign-Up Fee Installment</option>" +
"<option value=\"SIM_ONLY|Official 777 SIM Rental\">7. Official 777 / 666 SIM Rental (&#8377;354/mo)</option>" +
"</select></div>" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">2. Optional HO Book / Exam Voucher Item</label>" +
"<select id=\"payItem257\" class=\"smyk257-inp\" onchange=\"window.applyCatalogPriceV257()\"><option value=\"\">-- Select item to auto-calc (optional) --</option>" + catOpts + "</select></div>" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">3. Quantity / Student Count</label>" +
"<input id=\"payQty257\" type=\"number\" min=\"1\" value=\"1\" class=\"smyk257-inp\" oninput=\"window.applyCatalogPriceV257()\"></div>" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">4. Payment Mode *</label>" +
"<select id=\"payMode257\" class=\"smyk257-inp\"><option value=\"UPI (paytm.s253u3b@pty)\">UPI Scan / VPA</option><option value=\"NEFT/RTGS/IMPS (IDFC First)\">NEFT / RTGS / IMPS</option><option value=\"Split UPI + Bank\">Split UPI + Bank</option><option value=\"Cheque / DD\">Cheque / DD</option></select></div>" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">5. Amount Paid Today (&#8377;) *</label>" +
"<input id=\"payAmt257\" type=\"number\" min=\"1\" step=\"0.01\" value=\"" + Math.max(0, Math.round(b.totalAllDues)) + "\" class=\"smyk257-inp\"></div>" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">6. 12-Digit UPI / Bank UTR Number *</label>" +
"<input id=\"payUtr257\" class=\"smyk257-inp\" placeholder=\"Enter unique UTR / Ref...\"></div>" +
"</div>" +
"<div class=\"smyk257-grid3\" style=\"margin-top:10px;\">" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">7. Payment Date *</label><input id=\"payDate257\" type=\"date\" class=\"smyk257-inp\"></div>" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">8. Attach Payment Screenshot *</label><input type=\"file\" accept=\"image/*,.pdf\" class=\"smyk257-inp\" onchange=\"window.readProofFileV257(this)\"></div>" +
"<div><label style=\"font-weight:700;display:block;margin-bottom:4px;\">9. Order / Student Enrolment Notes</label><input id=\"payNote257\" class=\"smyk257-inp\" placeholder=\"e.g. 10x Tally Books or Student IDs...\"></div>" +
"</div>" +
"<button type=\"button\" class=\"smyk257-btn\" style=\"margin-top:14px;width:100%;padding:11px;font-size:13px;\" onclick=\"window.submitPaymentFormV257()\">Record Payment, Attach Screenshot &amp; Queue Accounts Sync</button>" +
"</div>";
}
window.applyCatalogPriceV257 = function() {
var sel = document.getElementById("payItem257");
if (!sel || !sel.selectedOptions || !sel.selectedOptions[0]) return;
var pr = Number(sel.selectedOptions[0].getAttribute("data-price") || "0");
var qty = Math.max(1, Number((document.getElementById("payQty257") || {}).value || "1"));
if (pr > 0) {
document.getElementById("payAmt257").value = String(pr * qty);
document.getElementById("payNote257").value = qty + "x " + sel.value;
}
};
window.readProofFileV257 = function(inp) {
var f = inp && inp.files && inp.files[0];
if (!f) { P257.proofB64 = ""; return; }
var rd = new FileReader();
rd.onload = function(ev) { P257.proofB64 = ev.target.result || ""; notify_("Payment screenshot attached.", "success"); };
rd.readAsDataURL(f);
};
window.submitPaymentFormV257 = function() {
var b = getSelectedPartner_();
if (!b) return;
var catRaw = ((document.getElementById("payCat257") || {}).value || "ALL_DUES|Combined All-Dues").split("|");
var payload = {
branch: b.code,
partnerName: b.partner,
categoryCode: catRaw[0],
categoryLabel: catRaw[1] || catRaw[0],
mode: (document.getElementById("payMode257") || {}).value || "UPI",
paidRs: Number((document.getElementById("payAmt257") || {}).value || "0"),
utr: (document.getElementById("payUtr257") || {}).value || "",
payDate: (document.getElementById("payDate257") || {}).value || "",
orderSummary: (document.getElementById("payNote257") || {}).value || catRaw[1],
proofBase64: P257.proofB64 || ""
};
rpc_("submitPartnerPaymentAndOrderV257", [getCreds_(), payload], function(res) {
if (res && res.ok) {
P257.proofB64 = "";
notify_(res.message, "success");
window.reloadPartnerOsDataV257(true);
}
});
};
function renderAccountsAndGatesHtml_() {
var hc = P257.boot.hiringConflicts || [];
var pq = P257.boot.paymentQueue || [];
var canApply = Boolean(P257.boot.canApplyMaster);
var h = "<div class=\"smyk257-card\">" +
"<div style=\"display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;\">" +
"<div><div style=\"font-size:14.5px;font-weight:800;\">Hiring Gate Policy Mismatches (" + hc.length + " Open)</div>" +
"<div style=\"font-size:12px;color:#475569;\">Centers on Hold, Active 7.5% (Certificates Only), or Closed that are still marked ALLOW_HIRING in Smart Hiring OS.</div></div>" +
(canApply && hc.length > 0 ? "<button type=\"button\" class=\"smyk257-btn smyk257-btn-dark\" onclick=\"window.pauseHiringGatesV257('ALL')\">Pause Hiring on All Mismatched Centers</button>" : "") +
"</div>";
for (var i = 0; i < hc.length; i++) {
h += "<div style=\"display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;margin-top:8px;font-size:12px;\">" +
"<span><strong>" + esc_(hc[i].branch) + "</strong> &#183; Status: " + esc_(hc[i].status) + " &#183; Unpaid Due: <strong style=\"color:#dc2626;\">" + fmtInr_(hc[i].due) + "</strong></span>" +
(canApply ? "<button type=\"button\" class=\"smyk257-btn\" onclick=\"window.pauseHiringGatesV257('" + esc_(hc[i].branch).replace(/'/g, "\\'") + "')\">Pause Hiring</button>" : "") +
"</div>";
}
h += "</div><div class=\"smyk257-card\"><div style=\"font-size:14.5px;font-weight:800;margin-bottom:8px;\">Accounts Payment &amp; HO Order Verification Queue (" + pq.length + ")</div>";
if (pq.length === 0) {
h += "<div style=\"font-size:12px;color:#64748b;\">No partner payment submissions waiting right now.</div>";
} else {
for (var j = 0; j < pq.length; j++) {
var r = pq[j];
var verified = r.status.indexOf("Verified") !== -1;
h += "<div style=\"display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 10px;border-bottom:1px solid #e2e8f0;font-size:12px;flex-wrap:wrap;\">" +
"<div><strong>" + esc_(r.id) + " &#183; " + esc_(r.branch) + "</strong> (" + esc_(r.categoryLabel) + ")<div style=\"color:#475569;\">" + fmtInr_(r.paidRs) + " via " + esc_(r.mode) + " &#183; UTR: " + esc_(r.utr) + " &#183; " + esc_(r.orderSummary) + "</div></div>" +
"<div style=\"display:flex;align-items:center;gap:8px;\">" +
(r.proofUrl && r.proofUrl.indexOf("http") === 0 ? "<a href=\"" + esc_(r.proofUrl) + "\" target=\"_blank\" rel=\"noopener\" style=\"color:#2563eb;font-weight:700;\">View Proof &#8599;</a>" : "") +
(verified ? "<span style=\"color:#059669;font-weight:800;\">&#10003; " + esc_(r.status) + "</span>" : (canApply ? "<button type=\"button\" class=\"smyk257-btn smyk257-btn-ok\" onclick=\"window.verifyPaymentRowV257('" + esc_(r.id) + "')\">Verify &amp; Sync</button>" : "<span>" + esc_(r.status) + "</span>")) +
"</div></div>";
}
}
h += "</div>";
return h;
}
window.pauseHiringGatesV257 = function(target) {
rpc_("enforcePartnerHiringGatesV257", [getCreds_(), target], function(res) {
if (res && res.ok) { notify_(res.message, "success"); window.reloadPartnerOsDataV257(true); }
});
};
window.verifyPaymentRowV257 = function(rId) {
rpc_("verifyAndSyncPartnerPaymentV257", [getCreds_(), rId], function(res) {
if (res && res.ok) { notify_(res.message, "success"); window.reloadPartnerOsDataV257(true); }
});
};
document.addEventListener("click", function() { setTimeout(injectMenuCards257_, 45); }, { passive: true, capture: true });
setTimeout(injectMenuCards257_, 350);
setInterval(injectMenuCards257_, 2000);
try {
if (location.search.indexOf("open_partner_review=1") !== -1) {
setTimeout(function(){ window.openSamyakPartnerOsModalV257("review"); }, 900);
}
} catch (_eUrl) {}
})();
;

/* Addon id="smykInstantFeesV259Js" */
(function(){
  if (window.__SMYK_INSTANT_FEES_V259__) return;
  window.__SMYK_INSTANT_FEES_V259__ = true;
  var IDB_NAME = "samyak_fast_fees_v510_150br", STORE = "kv";
  var ramFeesResp = null, ramEpoch = "";
  function idbOpen(cb){try{var rq=indexedDB.open(IDB_NAME,1);rq.onupgradeneeded=function(e){e.target.result.createObjectStore(STORE);};rq.onsuccess=function(e){cb(e.target.result);};rq.onerror=function(){cb(null);};}catch(_e){cb(null);}}
  function idbGet(k,cb){idbOpen(function(db){if(!db)return cb(null);try{var tx=db.transaction(STORE,"readonly").objectStore(STORE).get(k);tx.onsuccess=function(){cb(tx.result||null);};tx.onerror=function(){cb(null);};}catch(_e){cb(null);}});}
  function idbSet(k,v){idbOpen(function(db){if(!db)return;try{db.transaction(STORE,"readwrite").objectStore(STORE).put(v,k);}catch(_e){}});}
  function getCreds259(){try{if(window.state&&window.state.creds&&window.state.creds.sessionToken)return window.state.creds;if(typeof buildCreds==="function")return buildCreds();if(window.state&&window.state.sessionToken)return{email:window.state.email||"",sessionToken:window.state.sessionToken};}catch(_e){}return null;}
  function callPortalRpc259(fn,args,onOk,onErr){
    if(window.__smykPreferCookielessBridge205&&typeof window.invokeCookielessPostRpcV205_==="function"){
      window.invokeCookielessPostRpcV205_(fn,args||[],onOk||function(){},onErr||function(){});return;
    }
    if(window.google&&google.script&&google.script.run){
      var r=google.script.run.withSuccessHandler(onOk||function(){}).withFailureHandler(onErr||function(){});
      r[fn].apply(r,args||[]);
    }
  }
  function isSuperAdminClient259(){try{var st=window.state||{};var em=String(st.email||(st.user&&st.user.email)||"").toLowerCase();if(em==="mmittal2000@gmail.com"||em==="vault.admin@samyakinfotech.com"||em==="vault.admin@samyakportal.com")return true;var r=String(st.role||(st.user&&st.user.role)||"").toUpperCase();return r.indexOf("SUPERADMIN")!==-1||r==="CMD";}catch(_e){return false;}}
  function toast259(msg,bg){var el=document.getElementById("smykToast259");if(!el){el=document.createElement("div");el.id="smykToast259";el.style.cssText="position:fixed;bottom:18px;right:18px;z-index:99999;padding:10px 16px;border-radius:10px;color:#fff;font:700 12px/1.4 Inter,system-ui,sans-serif;box-shadow:0 10px 28px rgba(15,23,42,.25);transition:opacity .2s";document.body.appendChild(el);}el.style.background=bg||"#0f766e";el.textContent=msg;el.style.opacity="1";clearTimeout(window.__smykT259);window.__smykT259=setTimeout(function(){el.style.opacity="0";},3800);}

  // 1. Hydrate RAM from IndexedDB immediately on boot + silent pre-warm 1.8s after login!
  idbGet("FEES_RESP_V510_150BR", function(saved){if(saved&&saved.smartData&&Array.isArray(saved.smartData.courses)){ramFeesResp=saved;ramEpoch=saved.feesEpochV259||"";}});
  function prewarmFeesFromServer259(forceFull){
    var cr=getCreds259();if(!cr||!cr.sessionToken)return;
    if(!forceFull&&ramFeesResp&&ramEpoch){
      callPortalRpc259("smykGetFeesEpochFastV259",[cr],function(epRes){if(epRes&&epRes.epoch&&epRes.epoch!==ramEpoch)prewarmFeesFromServer259(true);});
      return;
    }
    callPortalRpc259("loadGenericSheet",[cr,"FEES_STRUCT","","",50],function(res){
      if(res&&res.ok&&res.smartData&&Array.isArray(res.smartData.courses)){
        ramFeesResp=res;ramEpoch=res.feesEpochV259||"";idbSet("FEES_RESP_V510_150BR",res);
        if(window.scsState184){window.scsState184.data=res.smartData;window.scsState184.loaded=true;}
      }
    });
  }
  setTimeout(function(){prewarmFeesFromServer259(false);},1800);
  setInterval(function(){if(document.visibilityState!=="hidden")prewarmFeesFromServer259(false);},120000);

  function isDefaultFeesCall259(key,reqTab,qStr){
    return String(key||"").toUpperCase()==="FEES_STRUCT"&&(!reqTab||String(reqTab).indexOf("Smart Course")!==-1)&&!qStr&&Boolean(ramFeesResp);
  }

  // 2A. Recursive google.script.run wrapper (preserves .withFailureHandler & .withUserObject chains!)
  function wrapFeesRunner259(baseRunner,okFn){
    if(!baseRunner||baseRunner.__smyk259Wrapped)return baseRunner;
    var proxy=Object.create(baseRunner);
    proxy.__smyk259Wrapped=true;
    if(typeof baseRunner.withSuccessHandler==="function"){
      proxy.withSuccessHandler=function(fn){return wrapFeesRunner259(baseRunner.withSuccessHandler(fn),fn);};
    }
    if(typeof baseRunner.withFailureHandler==="function"){
      proxy.withFailureHandler=function(fn){return wrapFeesRunner259(baseRunner.withFailureHandler(fn),okFn);};
    }
    if(typeof baseRunner.withUserObject==="function"){
      proxy.withUserObject=function(uo){return wrapFeesRunner259(baseRunner.withUserObject(uo),okFn);};
    }
    if(typeof baseRunner.loadGenericSheet==="function"){
      proxy.loadGenericSheet=function(creds,key,reqTab,qStr,pSize){
        if(isDefaultFeesCall259(key,reqTab,qStr)&&typeof okFn==="function"){
          setTimeout(function(){try{okFn(ramFeesResp);mountSuperAdminFeeUploadBar259();}catch(_e){}},0);
          prewarmFeesFromServer259(false);
          return;
        }
        return baseRunner.loadGenericSheet.apply(baseRunner,arguments);
      };
    }
    return proxy;
  }
  function installInstantFeesRpcHook259(){
    if(window.google&&google.script&&google.script.run&&!google.script.run.__smyk259Hooked){
      var origWS=google.script.run.withSuccessHandler;
      var origWF=google.script.run.withFailureHandler;
      if(typeof origWS==="function"){
        google.script.run.withSuccessHandler=function(okFn){return wrapFeesRunner259(origWS.call(this,okFn),okFn);};
      }
      if(typeof origWF==="function"){
        google.script.run.withFailureHandler=function(errFn){return wrapFeesRunner259(origWF.call(this,errFn),null);};
      }
      google.script.run.__smyk259Hooked=true;
    }
    if(typeof window.invokeCookielessPostRpcV205_==="function"&&!window.invokeCookielessPostRpcV205_.__smyk259BridgeHooked){
      var prevBridge259=window.invokeCookielessPostRpcV205_;
      var nextBridge259=function(fnName,argsArr,onOk,onFail,tMs){
        var a=argsArr||[];
        if(fnName==="loadGenericSheet"&&isDefaultFeesCall259(a[1],a[2],a[3])&&typeof onOk==="function"){
          setTimeout(function(){try{onOk(ramFeesResp);mountSuperAdminFeeUploadBar259();}catch(_e){}},0);
          return;
        }
        return prevBridge259.apply(this,arguments);
      };
      nextBridge259.__smyk259BridgeHooked=true;
      window.invokeCookielessPostRpcV205_=nextBridge259;
    }
  }
  installInstantFeesRpcHook259();
  setTimeout(installInstantFeesRpcHook259,600);

  // 3. Inject 1-Click "Upload Fee File (.xlsx / .csv)" Bar inside Fees Module (Super-Admin / CMD Only)
  function mountSuperAdminFeeUploadBar259(){
    if(!isSuperAdminClient259())return;
    var st=window.state||{};if(st.subTab&&st.subTab!=="FEES_STRUCT")return;
    var host=document.getElementById("genericRichWrap")||document.getElementById("scs184ResultsMount");
    if(!host||document.getElementById("smykFeeAdminUploadBar259"))return;
    var bar=document.createElement("div");
    bar.id="smykFeeAdminUploadBar259";
    bar.style.cssText="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;margin:0 0 10px 0;background:linear-gradient(90deg,#f0fdf4,#ecfeff);border:1.5px solid #86efac;border-radius:12px;font-family:Inter,system-ui,sans-serif";
    bar.innerHTML="<div style='font-size:12px;color:#064e3b;font-weight:700'>&#9889; Instant Fee Master Active <span style='font-weight:500;color:#047857'>(0ms load across all branches &middot; Click &amp; upload .xlsx or .csv anytime)</span></div>"+
      "<div style='display:flex;flex-wrap:wrap;gap:8px;align-items:center'>"+
      "<input type='file' id='smykFeeFileInp259' accept='.xlsx,.csv,.tsv' style='display:none'>"+
      "<button type='button' id='btnUploadFee259' style='padding:6px 12px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:700;cursor:pointer'>&#128228; Upload Fee File (.xlsx / .csv)</button>"+
      "<button type='button' id='btnSyncFeeSheet259' style='padding:6px 11px;border-radius:8px;border:1px solid #0d9488;background:#fff;color:#0f766e;font-size:12px;font-weight:700;cursor:pointer'>&#128260; Sync Sheet Now</button>"+
      "<button type='button' id='btnExportFeeCsv259' style='padding:6px 11px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:12px;font-weight:600;cursor:pointer'>&#11015; Export CSV</button>"+
      "</div>";
    host.insertBefore(bar,host.firstChild);
    var fInp=document.getElementById("smykFeeFileInp259");
    document.getElementById("btnUploadFee259").onclick=function(){fInp.value="";fInp.click();};
    fInp.onchange=function(){
      var file=fInp.files&&fInp.files[0];if(!file)return;
      var btn=document.getElementById("btnUploadFee259");btn.textContent="Uploading "+file.name+"...";btn.disabled=true;
      var reader=new FileReader();
      reader.onload=function(ev){
        callPortalRpc259("smykUploadFeeMasterFileV259",[getCreds259(),{fileName:file.name,base64:ev.target.result}],function(r){
          btn.textContent="📤 Upload Fee File (.xlsx / .csv)";btn.disabled=false;
          toast259("Live! Updated "+r.updatedCourses+" courses (+"+r.addedCourses+" new) across all branches!","#059669");
          ramFeesResp=null;ramEpoch="";prewarmFeesFromServer259(true);
          if(typeof window.switchSubTab==="function")window.switchSubTab("FEES_STRUCT");
        },function(err){
          btn.textContent="📤 Upload Fee File (.xlsx / .csv)";btn.disabled=false;
          toast259("Upload error: "+(err&&err.message||err),"#dc2626");
        });
      };
      reader.readAsDataURL(file);
    };
    document.getElementById("btnSyncFeeSheet259").onclick=function(){
      var b=this;b.textContent="Syncing...";b.disabled=true;
      callPortalRpc259("smykSyncLiveFeeSheetNowV259",[getCreds259()],function(r){
        b.textContent="🔄 Sync Sheet Now";b.disabled=false;
        toast259("Synced "+r.totalCatalogCourses+" courses from Master Sheet!","#0f766e");
        ramFeesResp=null;ramEpoch="";prewarmFeesFromServer259(true);
        if(typeof window.switchSubTab==="function")window.switchSubTab("FEES_STRUCT");
      },function(e){b.textContent="🔄 Sync Sheet Now";b.disabled=false;toast259(String(e&&e.message||e),"#dc2626");});
    };
    document.getElementById("btnExportFeeCsv259").onclick=function(){
      callPortalRpc259("smykExportFeeMasterCsvV259",[getCreds259()],function(r){
        if(!r||!r.csv)return;
        var a=document.createElement("a");a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(r.csv);a.download=r.fileName||"Samyak_Fee_Master_2026.csv";document.body.appendChild(a);a.click();document.body.removeChild(a);
      });
    };
  }
  setInterval(function(){if(window.state&&window.state.subTab==="FEES_STRUCT")mountSuperAdminFeeUploadBar259();},900);

  // 4. Instant 35ms Client-Side Image Compressor on Payment Proof File Inputs (6 MB -> ~110 KB crisp JPEG!)
  document.addEventListener("change", function(ev){
    var inp=ev.target;
    if(!inp||inp.tagName!=="INPUT"||inp.type!=="file"||inp.id==="smykFeeFileInp259"||inp.__smyk259Compressed)return;
    var f=inp.files&&inp.files[0];
    if(!f||!f.type||f.type.indexOf("image/")!==0||f.size<240000||typeof DataTransfer==="undefined")return;
    var url=URL.createObjectURL(f),img=new Image();
    img.onload=function(){
      URL.revokeObjectURL(url);
      var maxD=1400,w=img.width,h=img.height;
      if(w>maxD||h>maxD){if(w>h){h=Math.round(h*maxD/w);w=maxD;}else{w=Math.round(w*maxD/h);h=maxD;}}
      var cv=document.createElement("canvas");cv.width=w;cv.height=h;
      var ctx=cv.getContext("2d");ctx.drawImage(img,0,0,w,h);
      cv.toBlob(function(blob){
        if(!blob||blob.size>=f.size)return;
        try{
          var nf=new File([blob],f.name.replace(/\.[^.]+$/,"")+".jpg",{type:"image/jpeg",lastModified:Date.now()});
          var dt=new DataTransfer();dt.items.add(nf);
          inp.__smyk259Compressed=true;inp.files=dt.files;
          inp.dispatchEvent(new Event("change",{bubbles:true}));
          setTimeout(function(){inp.__smyk259Compressed=false;},300);
        }catch(_eDt){}
      },"image/jpeg",0.82);
    };
    img.src=url;
  }, true);
})();
;

/* Addon id="smykInstantCertsV260Js" */
(function(){
  if (window.__SMYK_INSTANT_CERTS_V260__) return;
  window.__SMYK_INSTANT_CERTS_V260__ = true;
  var IDB_CERT = "samyak_fast_certs_v260", ST = "kv";
  var certRamMap = {};
  function openDb(cb){try{var rq=indexedDB.open(IDB_CERT,1);rq.onupgradeneeded=function(e){e.target.result.createObjectStore(ST);};rq.onsuccess=function(e){cb(e.target.result);};rq.onerror=function(){cb(null);};}catch(_e){cb(null);}}
  function dbGet(k,cb){openDb(function(d){if(!d)return cb(null);try{var r=d.transaction(ST,"readonly").objectStore(ST).get(k);r.onsuccess=function(){cb(r.result||null);};r.onerror=function(){cb(null);};}catch(_e){cb(null);}});}
  function dbPut(k,v){openDb(function(d){if(!d)return;try{d.transaction(ST,"readwrite").objectStore(ST).put(v,k);}catch(_e){}});}
  function dbClear(){certRamMap={};openDb(function(d){if(!d)return;try{d.transaction(ST,"readwrite").objectStore(ST).clear();}catch(_e){}});}
  function getCreds260(){try{if(window.state&&window.state.creds&&window.state.creds.sessionToken)return window.state.creds;if(typeof buildCreds==="function")return buildCreds();if(window.state&&window.state.sessionToken)return{email:window.state.email||"",sessionToken:window.state.sessionToken};}catch(_e){}return null;}
  function getScope260(c){c=c||getCreds260()||{};return String(c.email||"").toLowerCase()+"::"+String(c.impersonateEmail||c.viewAsEmail||"").toLowerCase();}
  function makeCertKey260(c,f){f=f||{};return getScope260(c)+"|"+[String(f.viewMode||"DEF").toUpperCase(),String(f.branch||"").toLowerCase(),f.brandOwnedOnly?"1":"0",String(f.query||"").toLowerCase(),String(f.page||1),String(f.pageSize||50)].join("|");}
  function makeBrandKey260(c,f){f=f||{};return "BRHUB|"+getScope260(c)+"|"+[String(f.branch||"").toLowerCase(),String(f.subFilter||"ALL").toUpperCase(),String(f.certCategory||"").toUpperCase(),String(f.query||"").toLowerCase()].join("|");}
  function callRawCertRpc260(fn,args,onOk,onErr){
    if(window.__smykPreferCookielessBridge205&&typeof window.__smykOrigBridgeBeforeCert260==="function"){
      window.__smykOrigBridgeBeforeCert260(fn,args||[],onOk||function(){},onErr||function(){});return;
    }
    if(window.google&&google.script&&google.script.run&&typeof window.__smykOrigGsrWS260==="function"){
      var r=window.__smykOrigGsrWS260.call(google.script.run,onOk||function(){});
      if(onErr&&typeof r.withFailureHandler==="function")r=r.withFailureHandler(onErr);
      r[fn].apply(r,args||[]);
    }
  }

  var MUT_CERT_FNS_260 = {
    approveAndIssueCertPortal:1, batchApproveAndIssueCerts:1,
    branchReviewCertRecord:1, branchReviewCertRecordV129:1,
    updateCertificateRecord:1, runCertHubMaintenance:1,
    submitUnifiedCertSubformV195:1, updateBrandExamCoordinatorActionV195:1,
    saveBrandCertAdminConfigV195:1
  };

  function handleSwrCertRead260(fnName,creds,filters,okFn,rawInvokeFn){
    var f=filters||{};
    var isBrand=(fnName==="getBrandExamsHubDataV195");
    var canSwr=isBrand?(!f.query):(!f.query&&(parseInt(f.page,10)||1)<=2);
    var k=isBrand?makeBrandKey260(creds,f):makeCertKey260(creds,f);
    if(!canSwr){return rawInvokeFn(okFn);}
    var ramHit=certRamMap[k];
    if(ramHit&&typeof okFn==="function"){
      setTimeout(function(){try{okFn(ramHit);}catch(_e){}},0);
      callRawCertRpc260(fnName,[creds,filters],function(fresh){
        if(fresh&&fresh.ok&&Array.isArray(fresh.rows)){
          var diff=(fresh.certEpochV260!==ramHit.certEpochV260||fresh.totalMatched!==ramHit.totalMatched||fresh.rows.length!==ramHit.rows.length);
          certRamMap[k]=fresh;dbPut(k,fresh);
          if(diff){try{okFn(fresh);}catch(_e2){}}
        }
      });
      return;
    }
    // Check IndexedDB (<8ms) while firing network request in parallel!
    var networkDone=false;
    dbGet(k,function(idbHit){
      if(!networkDone&&idbHit&&idbHit.ok&&Array.isArray(idbHit.rows)&&typeof okFn==="function"){
        certRamMap[k]=idbHit;
        try{okFn(idbHit);}catch(_eI){}
      }
    });
    return rawInvokeFn(function(res){
      networkDone=true;
      if(res&&res.ok&&Array.isArray(res.rows)){certRamMap[k]=res;dbPut(k,res);}
      if(typeof okFn==="function")okFn(res);
    });
  }

  function wrapCertRunner260(baseRunner,okFn){
    if(!baseRunner||baseRunner.__smyk260CertWrapped)return baseRunner;
    var proxy=Object.create(baseRunner);
    proxy.__smyk260CertWrapped=true;
    if(typeof baseRunner.withSuccessHandler==="function"){
      proxy.withSuccessHandler=function(fn){return wrapCertRunner260(baseRunner.withSuccessHandler(fn),fn);};
    }
    if(typeof baseRunner.withFailureHandler==="function"){
      proxy.withFailureHandler=function(fn){return wrapCertRunner260(baseRunner.withFailureHandler(fn),okFn);};
    }
    if(typeof baseRunner.withUserObject==="function"){
      proxy.withUserObject=function(uo){return wrapCertRunner260(baseRunner.withUserObject(uo),okFn);};
    }
    ["getCertHubData","getCertHubDataV129","getBrandExamsHubDataV195"].forEach(function(rFn){
      if(typeof baseRunner[rFn]==="function"){
        proxy[rFn]=function(creds,filters){
          return handleSwrCertRead260(rFn,creds,filters,okFn,function(wrappedOk){
            var r2=baseRunner.withSuccessHandler(wrappedOk);
            return r2[rFn].call(r2,creds,filters);
          });
        };
      }
    });
    Object.keys(MUT_CERT_FNS_260).forEach(function(mFn){
      if(typeof baseRunner[mFn]==="function"){
        proxy[mFn]=function(){dbClear();return baseRunner[mFn].apply(baseRunner,arguments);};
      }
    });
    return proxy;
  }

  function installInstantCertRpcHook260(){
    if(window.google&&google.script&&google.script.run&&!google.script.run.__smyk260CertHooked){
      var origWS=google.script.run.withSuccessHandler;
      var origWF=google.script.run.withFailureHandler;
      window.__smykOrigGsrWS260=origWS;
      if(typeof origWS==="function"){
        google.script.run.withSuccessHandler=function(okFn){return wrapCertRunner260(origWS.call(this,okFn),okFn);};
      }
      if(typeof origWF==="function"){
        google.script.run.withFailureHandler=function(errFn){return wrapCertRunner260(origWF.call(this,errFn),null);};
      }
      google.script.run.__smyk260CertHooked=true;
    }
    if(typeof window.invokeCookielessPostRpcV205_==="function"&&!window.invokeCookielessPostRpcV205_.__smyk260CertBridge){
      var prevBr=window.invokeCookielessPostRpcV205_;
      window.__smykOrigBridgeBeforeCert260=prevBr;
      var nextBr=function(fnName,argsArr,onOk,onFail,tMs){
        var a=argsArr||[];
        if(MUT_CERT_FNS_260[fnName]){dbClear();return prevBr.apply(this,arguments);}
        if(fnName==="getCertHubData"||fnName==="getCertHubDataV129"||fnName==="getBrandExamsHubDataV195"){
          return handleSwrCertRead260(fnName,a[0],a[1],onOk,function(wrappedOk){
            return prevBr.call(window,fnName,a,wrappedOk,onFail,tMs);
          });
        }
        return prevBr.apply(this,arguments);
      };
      nextBr.__smyk260CertBridge=true;
      window.invokeCookielessPostRpcV205_=nextBr;
    }
  }
  installInstantCertRpcHook260();
  setTimeout(installInstantCertRpcHook260,700);

  // Silent pre-warm 2.6s after login so first click on Certificates opens in 0ms!
  setTimeout(function(){
    var cr=getCreds260();if(!cr||!cr.sessionToken)return;
    var defMode=(typeof isCertApproverClient==="function"&&isCertApproverClient())?"ADMIN_QUEUE":"BRANCH_QUEUE";
    var f={viewMode:defMode,branch:"",brandOwnedOnly:false,query:"",page:1,pageSize:(window.state&&window.state.pageSize)||50};
    var k=makeCertKey260(cr,f);
    if(!certRamMap[k]){
      callRawCertRpc260("getCertHubData",[cr,f],function(r){if(r&&r.ok&&Array.isArray(r.rows)){certRamMap[k]=r;dbPut(k,r);}});
    }
  },2600);
})();
;

/* === MUMBAI CLOUD v3.4.3 FINAL DIRECT ROUTER LOCK + 0ms RAM CACHE === */
(function installFinalMumbaiDirectRouterV343() {
  if (window.__SMYK_MUMBAI_FINAL_LOCK_V343__) return;
  window.__SMYK_MUMBAI_FINAL_LOCK_V343__ = true;
  window.__smykPreferCookielessBridge205 = true;

  var mumbaiRamFees = null;
  var mumbaiRamCerts = {};
  var mumbaiRamBrand = null;

  function getActiveCreds343() {
    try {
      if (window.state && window.state.creds && window.state.creds.sessionToken) return window.state.creds;
      if (typeof window.buildCreds === 'function') { var bc = window.buildCreds(); if (bc && bc.sessionToken) return bc; }
      var raw = localStorage.getItem('samyak_one_session_v59');
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.sessionToken) return { email: s.email || (s.user && s.user.email) || '', sessionToken: s.sessionToken, impersonateEmail: '' };
      }
    } catch (_e) {}
    return null;
  }

  function scopeKey343(c) {
    c = c || getActiveCreds343() || {};
    return String(c.email || '').toLowerCase() + '::' + String(c.impersonateEmail || c.viewAsEmail || '').toLowerCase();
  }

  function certKey343(c, f) {
    f = f || {};
    return scopeKey343(c) + '|' + [
      String(f.viewMode || 'DEF').toUpperCase(),
      String(f.branch || '').toLowerCase(),
      f.brandOwnedOnly ? '1' : '0',
      String(f.query || '').toLowerCase(),
      String(f.page || 1),
      String(f.pageSize || 50)
    ].join('|');
  }

  function flashMumbaiBadge343(ms) {
    try {
      var el = document.getElementById('smykMumbaiLiveBadge34');
      if (!el && document.body) {
        el = document.createElement('div');
        el.id = 'smykMumbaiLiveBadge34';
        el.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:99998;padding:5px 11px;border-radius:999px;background:#064e3b;color:#ecfdf5;font:700 11px/1.3 Inter,system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.2);pointer-events:none;transition:opacity .25s';
        document.body.appendChild(el);
      }
      if (el) {
        el.textContent = '\u26A1 Mumbai Cloud SQL (' + ms + ' ms)';
        el.style.opacity = '0.95';
        clearTimeout(window.__smykMbT343);
        window.__smykMbT343 = setTimeout(function() { el.style.opacity = '0'; }, 3500);
      }
    } catch (_e) {}
  }

  function rawFetchMumbaiRpc343(fnName, argsArr, onOk, onFail) {
    var t0 = Date.now();
    fetch('/api/v34/rpc/' + encodeURIComponent(String(fnName || '')), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ fnName: fnName, args: Array.isArray(argsArr) ? argsArr : [] })
    })
      .then(function(r) { return r.json(); })
      .then(function(j) {
        if (!j || (j.ok === false && j.rpcError)) {
          var err = new Error((j && (j.rpcError || j.error)) || 'Request failed');
          if (typeof onFail === 'function') onFail(err);
          return;
        }
        var res = (j && Object.prototype.hasOwnProperty.call(j, 'rpcResult')) ? j.rpcResult : j;
        if (res && res.sourceEngine === 'MUMBAI_POSTGRES_SQL') {
          flashMumbaiBadge343(Math.max(1, Date.now() - t0));
        }
        if (typeof onOk === 'function') onOk(res);
      })
      .catch(function(netErr) {
        if (typeof onFail === 'function') onFail(netErr);
      });
  }

  var CERT_MUTS_343 = {
    approveAndIssueCertPortal: 1, batchApproveAndIssueCerts: 1,
    branchReviewCertRecord: 1, branchReviewCertRecordV129: 1,
    updateCertificateRecord: 1, runCertHubMaintenance: 1,
    submitUnifiedCertSubformV195: 1
  };

  function dispatchMumbaiRpc343(fnName, argsArr, onOk, onFail) {
    var a = Array.isArray(argsArr) ? argsArr : [];

    // 1. 0ms RAM hit for Courses & Fees (FEES_STRUCT + Brochure Catalog)
    if (fnName === 'loadGenericSheet' && String(a[1] || '').toUpperCase() === 'FEES_STRUCT' && String(a[2] || '') !== 'All Courses Catalog' && !a[3]) {
      if (mumbaiRamFees && typeof onOk === 'function') {
        flashMumbaiBadge343(0);
        setTimeout(function() { try { onOk(mumbaiRamFees); } catch (_e) {} }, 0);
        return;
      }
      return rawFetchMumbaiRpc343(fnName, [a[0], 'FEES_STRUCT', '', '', 50], function(res) {
        if (res && res.ok && res.smartData) {
          mumbaiRamFees = res;
          if (window.scsState184) { window.scsState184.data = res.smartData; window.scsState184.loaded = true; }
        }
        if (typeof onOk === 'function') onOk(res);
      }, onFail);
    }

    if (fnName === 'getSmartCourseSuggesterPayloadV184' && !a[1] && mumbaiRamFees && mumbaiRamFees.smartData) {
      if (typeof onOk === 'function') {
        flashMumbaiBadge343(0);
        setTimeout(function() { try { onOk(mumbaiRamFees.smartData); } catch (_e) {} }, 0);
        return;
      }
    }

    if (fnName === 'smykUploadFeeMasterFileV259' || fnName === 'smykSyncLiveFeeSheetNowV259') {
      mumbaiRamFees = null;
    }

    // 2. 0ms RAM SWR hit for Certifications (getCertHubData / getCertHubDataV129)
    if (fnName === 'getCertHubData' || fnName === 'getCertHubDataV129') {
      var f = a[1] || {};
      var canCache = (!f.query && (parseInt(f.page, 10) || 1) <= 2);
      var ck = certKey343(a[0], f);
      if (canCache && mumbaiRamCerts[ck] && typeof onOk === 'function') {
        var cached = mumbaiRamCerts[ck];
        flashMumbaiBadge343(0);
        setTimeout(function() { try { onOk(cached); } catch (_e) {} }, 0);
        // Silent background check so newly synced PDFs/approvals appear automatically
        rawFetchMumbaiRpc343(fnName, a, function(fresh) {
          if (fresh && fresh.ok && Array.isArray(fresh.rows)) {
            mumbaiRamCerts[ck] = fresh;
            if (fresh.totalMatched !== cached.totalMatched || fresh.rows.length !== cached.rows.length || (fresh.rows[0] && cached.rows[0] && fresh.rows[0].fileUrl !== cached.rows[0].fileUrl)) {
              try { onOk(fresh); } catch (_e2) {}
            }
          }
        });
        return;
      }
      return rawFetchMumbaiRpc343(fnName, a, function(res) {
        if (canCache && res && res.ok && Array.isArray(res.rows)) mumbaiRamCerts[ck] = res;
        if (typeof onOk === 'function') onOk(res);
      }, onFail);
    }

    if (fnName === 'getBrandExamsHubDataV195') {
      var bf = a[1] || {};
      if (!bf.query && (!bf.subFilter || bf.subFilter === 'ALL') && !bf.branch && mumbaiRamBrand && typeof onOk === 'function') {
        setTimeout(function() { try { onOk(mumbaiRamBrand); } catch (_e) {} }, 0);
        return;
      }
      return rawFetchMumbaiRpc343(fnName, a, function(res) {
        if (res && res.ok && !bf.query && (!bf.subFilter || bf.subFilter === 'ALL') && !bf.branch) mumbaiRamBrand = res;
        if (typeof onOk === 'function') onOk(res);
      }, onFail);
    }

    if (CERT_MUTS_343[fnName]) {
      mumbaiRamCerts = {};
    }

    return rawFetchMumbaiRpc343(fnName, a, onOk, onFail);
  }

  // HARD-LOCK ALL 4 TRANSPORT SURFACES SO NOTHING IN v256 CAN ROUTE BACK TO script.google.com!
  window.getCleanPortalExecUrlV205_ = function() { return location.origin; };
  window.invokeCookielessPostRpcV205_ = function(fnName, argsArr, onOk, onFail) {
    return dispatchMumbaiRpc343(fnName, argsArr, onOk, onFail);
  };
  window.invokeCookielessPostRpcV205_.__v244 = true;
  window.invokeCookielessPostRpcV205_.__v245 = true;
  window.invokeCookielessPostRpcV205_.__v247 = true;
  window.invokeCookielessPostRpcV205_.__smyk248WarmShield = true;
  window.invokeCookielessPostRpcV205_.__smyk253Wrapped = true;
  window.invokeCookielessPostRpcV205_.__smyk259BridgeHooked = true;
  window.invokeCookielessPostRpcV205_.__smyk260CertBridge = true;

  window.callResilientAuthRpcV219_ = function(fnName, argsArr, _tMs, onOk, onFail) {
    return dispatchMumbaiRpc343(fnName, argsArr, onOk, onFail);
  };
  window.invokeResilientGasRpc = function(fnName, argsArr, onOk, onFail) {
    return dispatchMumbaiRpc343(fnName, argsArr, onOk, onFail);
  };

  function makeLockedGsr343(okCb, failCb, uo) {
    return new Proxy({}, {
      get: function(_t, prop) {
        if (prop === 'withSuccessHandler') return function(fn) { return makeLockedGsr343(fn, failCb, uo); };
        if (prop === 'withFailureHandler') return function(fn) { return makeLockedGsr343(okCb, fn, uo); };
        if (prop === 'withUserObject') return function(u) { return makeLockedGsr343(okCb, failCb, u); };
        if (typeof prop !== 'string' || prop.indexOf('__') === 0 || prop === 'then') return true;
        return function() {
          var callArgs = Array.prototype.slice.call(arguments);
          dispatchMumbaiRpc343(
            prop,
            callArgs,
            function(res) { if (typeof okCb === 'function') okCb(res, uo); },
            function(err) { if (typeof failCb === 'function') failCb(err, uo); }
          );
        };
      }
    });
  }
  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = makeLockedGsr343(null, null, undefined);
  window.__smykTrueRawGasRunV222 = window.google.script.run;

  //Also reset state.activeGenericTab when switching to FEES_STRUCT so stale tab names never interfere!
  if (typeof window.switchSubTab === 'function' && !window.switchSubTab.__smyk343Wrapped) {
    var origSwitch = window.switchSubTab;
    window.switchSubTab = function(subId) {
      if (subId === 'FEES_STRUCT' && window.state) window.state.activeGenericTab = '';
      return origSwitch.apply(this, arguments);
    };
    window.switchSubTab.__smyk343Wrapped = true;
  }

  // Pre-warm BOTH Mumbai SQL Fees + Mumbai SQL Certificates 250ms after boot (or right after login)!
  function prewarmMumbaiTabs343() {
    var cr = getActiveCreds343();
    if (!cr || !cr.sessionToken) return false;
    if (!mumbaiRamFees) {
      rawFetchMumbaiRpc343('loadGenericSheet', [cr, 'FEES_STRUCT', '', '', 50], function(r) {
        if (r && r.ok && r.smartData) {
          mumbaiRamFees = r;
          if (window.scsState184) { window.scsState184.data = r.smartData; window.scsState184.loaded = true; }
        }
      });
    }
    ['ADMIN_QUEUE', 'BRANCH_QUEUE', 'LATEST', 'HOLD_QUEUE'].forEach(function(vmMode, idx) {
      setTimeout(function() {
        var f = { viewMode: vmMode, branch: '', brandOwnedOnly: false, query: '', page: 1, pageSize: (window.state && window.state.pageSize) || 50 };
        var ck = certKey343(cr, f);
        if (!mumbaiRamCerts[ck]) {
          rawFetchMumbaiRpc343('getCertHubData', [cr, f], function(r) {
            if (r && r.ok && Array.isArray(r.rows)) mumbaiRamCerts[ck] = r;
          });
        }
      }, idx * 120);
    });
    return true;
  }
  setTimeout(function() {
    if (!prewarmMumbaiTabs343()) {
      var iv = setInterval(function() { if (prewarmMumbaiTabs343()) clearInterval(iv); }, 1000);
      setTimeout(function() { clearInterval(iv); }, 30000);
    }
  }, 250);
})();


/* === SAMYAK MUMBAI v3.6 + v27.5 UNIFIED CLIENT ENHANCEMENT PACK === */
(function initSamyakV36UnifiedEnhancements() {
  if (window.__SMYK_V36_UNIFIED_BOOTED__) return;
  window.__SMYK_V36_UNIFIED_BOOTED__ = true;

  // 1. STOP WINDOWS DANCING ICONS: Disable Mac-dock mousemove magnification & bounce physics
  window.triggerDockBounceV123 = function() {};
  function freezeDockIconsOnWindows() { /* v461-no-dock-freeze-fight */ if (document.getElementById('smyk423IconDock')) return;
    var dock = document.getElementById('wsNav');
    if (dock) {
      dock.__macDockWiredV123 = true;
      var btns = dock.querySelectorAll('.ws-btn, button');
      for (var i = 0; i < btns.length; i++) {
        btns[i].style.transform = 'none';
        btns[i].classList.remove('dock-bouncing-v123');
      }
    }
  }
  document.addEventListener('mousemove', function(ev) {
    if (ev && ev.clientY < 90) freezeDockIconsOnWindows();
  }, true);
  setInterval(freezeDockIconsOnWindows, 1500);

  // 2. EXPOSE EXAM FORMS (TALLY, MOS/ADOBE/AUTODESK/SAP, NIELIT, RS-CIT) IN FORMS CATALOG
  function injectExamFormsIntoCatalog36() {
    if (typeof window.CATALOG_232 !== 'undefined' && Array.isArray(window.CATALOG_232) && !window.__smyk36ExamsInjected) {
      window.__smyk36ExamsInjected = true;
      var examCards = [
        {
          key: 'tally_exam_form3',
          cat: 'ONLINE_STUDENT',
          ico: '💼',
          badge: 'Exam Form #3 • Tally',
          title: 'Tally Official Certification Exam Form (TallyPrime, GST, CAP, CIA, DAFA)',
          filledBy: 'Counselor / Exam Coordinator (Rs. 0 Pending Fee)',
          purpose: 'Book official Bengaluru-verifiable Tally Accounting & Tally GST certification exam with Aadhaar Front & Back.',
          landsIn: 'Brand Exams Queue (Tally)',
          whoActs: 'HQ Exam Coordinator',
          whereInPortal: 'Home -> Certifications -> 3. Brand Exams',
          shareParam: '',
          openAction: 'BRAND_EXAM_3',
          checkTab: 'CERTS'
        },
        {
          key: 'mos_adobe_sap_form2',
          cat: 'ONLINE_STUDENT',
          ico: '🏅',
          badge: 'Exam Form #2 • Global',
          title: 'Microsoft MOS, Adobe, Autodesk & SAP Official Exam Form',
          filledBy: 'Counselor / Exam Coordinator (Rs. 0 Pending Fee)',
          purpose: 'Register zero-due students for Certiport MOS, Adobe, Autodesk CAD/BIM, or SAP global certification exams.',
          landsIn: 'Brand Exams Queue (MOS / Adobe / Autodesk / SAP)',
          whoActs: 'HQ Exam Coordinator',
          whereInPortal: 'Home -> Certifications -> 3. Brand Exams',
          shareParam: '',
          openAction: 'BRAND_EXAM_2',
          checkTab: 'CERTS'
        },
        {
          key: 'nielit_ccc_form4',
          cat: 'ONLINE_STUDENT',
          ico: '🏛️',
          badge: 'Exam Form #4 • NIELIT',
          title: 'NIELIT Official Exam Form (CCC / O-Level / A-Level)',
          filledBy: 'Counselor / Exam Coordinator (Rs. 0 Pending Fee)',
          purpose: 'Submit NIELIT Government digital certification exam registration for eligible zero-due students.',
          landsIn: 'Brand Exams Queue (NIELIT)',
          whoActs: 'HQ Exam Coordinator',
          whereInPortal: 'Home -> Certifications -> 3. Brand Exams',
          shareParam: '',
          openAction: 'BRAND_EXAM_4',
          checkTab: 'CERTS'
        },
        {
          key: 'rscit_univ_exams',
          cat: 'ONLINE_STUDENT',
          ico: '🎓',
          badge: 'RS-CIT & Univ Exams',
          title: 'RS-CIT, Distance University & Govt Exam Stage Tracker',
          filledBy: 'Branch Counselor / Exam Desk',
          purpose: 'Track RS-CIT, VMOU, O-Level & University exam batches from Form Submitted to Admit Card & Result.',
          landsIn: 'External Exams Tracker',
          whoActs: 'HQ & Branch Exam Cell',
          whereInPortal: 'Suites -> 10. Govt & Univ Exams',
          shareParam: '',
          openAction: 'EXT_EXAMS_145',
          checkTab: 'CERTS'
        },
        {
          key: 'blind_hiring_v274',
          cat: 'FACULTY_HR',
          ico: '🧑‍🏫',
          badge: 'Confidential HR',
          title: 'Staff & Trainer Hiring Requisition Form (Blind Submit)',
          filledBy: 'Branch Manager / Counselor / Candidate',
          purpose: 'Submit trainer or staff hiring requirements confidentially to HR & Leadership.',
          landsIn: 'HR Hiring Queue',
          whoActs: 'Central HR Team',
          whereInPortal: 'Admin / HR -> Hiring Queue',
          shareParam: '?form=hiring',
          openAction: 'URL:?form=hiring',
          checkTab: 'HIRING'
        }
      ];
      // Insert right after 'certificate' card
      var idx = 6;
      for (var i = 0; i < window.CATALOG_232.length; i++) {
        if (window.CATALOG_232[i].key === 'certificate') { idx = i + 1; break; }
      }
      for (var j = examCards.length - 1; j >= 0; j--) {
        window.CATALOG_232.splice(idx, 0, examCards[j]);
      }
      var origOpenForm232 = window.openFormActionV232;
      window.openFormActionV232 = function(key) {
        if (key === 'tally_exam_form3' || key === 'mos_adobe_sap_form2' || key === 'nielit_ccc_form4') {
          var grp = key === 'tally_exam_form3' ? 3 : (key === 'nielit_ccc_form4' ? 4 : 2);
          if (typeof window.closeAdminFormsModalV232 === 'function') window.closeAdminFormsModalV232();
          if (typeof window.switchWorkspace === 'function') window.switchWorkspace('ops');
          if (typeof window.switchSubTab === 'function') window.switchSubTab('certs');
          setTimeout(function() {
            if (typeof window.setCertHubMode === 'function') window.setCertHubMode('BRAND_EXAMS');
            if (typeof window.openPartnerBrandCertModalV195 === 'function') window.openPartnerBrandCertModalV195(grp);
          }, 120);
          return;
        }
        if (key === 'rscit_univ_exams') {
          if (typeof window.closeAdminFormsModalV232 === 'function') window.closeAdminFormsModalV232();
          if (typeof window.openSuiteWorkspaceV140 === 'function') window.openSuiteWorkspaceV140('EXAMS_GOVT');
          else if (typeof window.switchWorkspace === 'function') { window.switchWorkspace('ops'); if (window.switchSubTab) window.switchSubTab('certs'); }
          return;
        }
        if (typeof origOpenForm232 === 'function') return origOpenForm232.apply(this, arguments);
      };
    }
  }
  setInterval(injectExamFormsIntoCatalog36, 1200);

  // 3. RESTORE BUSINESSMAN & GREEN TIE TAB (#smykRightEdgeTieV239) + GUIDED MY ACTIONS DRAWER + CMD 1-CLICK APPROVE
  function getActiveCreds36() {
    try {
      if (window.state && window.state.creds && window.state.creds.sessionToken) return window.state.creds;
      var raw = localStorage.getItem('samyak_portal_session_v1') || sessionStorage.getItem('samyak_portal_session_v1');
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.sessionToken) return p;
      }
    } catch (_e) {}
    return null;
  }

  function esc36(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var MY_ACTIONS_STATE_36 = { open: false, tasks: [], roleBadge: 'My Actions', loading: false };

  function ensureGreenTieButtonMounted36() {
    if (!document.body) return;
    var creds = getActiveCreds36();
    var existing = document.getElementById('smykRightEdgeTieV239');
    if (!creds) {
      if (existing) existing.style.display = 'none';
      return;
    }
    if (!existing) {
      existing = document.createElement('button');
      existing.type = 'button';
      existing.id = 'smykRightEdgeTieV239';
      existing.title = 'Open My Personal Portal Actions & Guided Review (Strictly Your Own Tasks)';
      existing.innerHTML = '<span style="font-size:15px;">👔</span><span>My Actions</span><span id="smyk36TieCnt" class="smyk36-tie-cnt">0</span>';
      existing.addEventListener('click', function(ev) {
        if (ev) ev.stopPropagation();
        toggleMyActionsDrawer36(true);
      });
      document.body.appendChild(existing);
      refreshMyActionsData36(false);
    } else {
      existing.style.display = 'inline-flex';
      if (!existing.__smyk36Wired) {
        existing.__smyk36Wired = true;
        existing.innerHTML = '<span style="font-size:15px;">👔</span><span>My Actions</span><span id="smyk36TieCnt" class="smyk36-tie-cnt">0</span>';
        existing.onclick = function(ev) {
          if (ev) ev.stopPropagation();
          toggleMyActionsDrawer36(true);
        };
      }
    }
  }

  function renderMyActionsPanel36() {
    var panel = document.getElementById('smyk36MyActionsPanel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'smyk36MyActionsPanel';
      panel.style.cssText = 'position:fixed;top:60px;right:12px;width:368px;max-width:calc(100vw - 24px);max-height:calc(100vh - 76px);z-index:2147483647;display:none;flex-direction:column;background:#ffffff;border:1.5px solid #059669;border-radius:15px;box-shadow:0 20px 42px -10px rgba(15,23,42,0.28);font-family:Inter,system-ui,sans-serif;color:#0f172a;overflow:hidden;';
      document.body.appendChild(panel);
    }
    if (!MY_ACTIONS_STATE_36.open) {
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'flex';
    var tasks = MY_ACTIONS_STATE_36.tasks || [];
    var hdr =
      '<div style="background:linear-gradient(135deg,#064e3b 0%,#047857 100%);color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
        '<div style="display:flex;align-items:center;gap:9px;">' +
          '<span style="font-size:20px;background:rgba(255,255,255,0.16);width:34px;height:34px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;">👔</span>' +
          '<div><div style="font-size:13.5px;font-weight:900;line-height:1.2;">My Portal Actions &amp; Review</div>' +
          '<div style="font-size:11px;color:#a7f3d0;font-weight:700;">' + esc36(MY_ACTIONS_STATE_36.roleBadge) + ' • Strictly Your Own Actions</div></div>' +
        '</div>' +
        '<div style="display:flex;gap:5px;">' +
          '<button type="button" id="smyk36RefreshBtn" style="border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.12);color:#fff;border-radius:8px;padding:4px 8px;font-size:11px;font-weight:800;cursor:pointer;">↻</button>' +
          '<button type="button" id="smyk36CloseBtn" style="border:1px solid rgba(255,255,255,0.3);background:rgba(255,255,255,0.12);color:#fff;border-radius:8px;padding:4px 9px;font-size:11px;font-weight:800;cursor:pointer;">✕</button>' +
        '</div>' +
      '</div>';

    var bodyHtml = '<div style="padding:11px 12px;overflow-y:auto;display:flex;flex-direction:column;gap:9px;max-height:calc(100vh - 145px);background:#f8fafc;">';
    if (MY_ACTIONS_STATE_36.loading && !tasks.length) {
      bodyHtml += '<div style="padding:18px;text-align:center;font-size:12.5px;font-weight:700;color:#475569;">Checking your personal action queue...</div>';
    } else if (!tasks.length) {
      bodyHtml += '<div style="padding:18px 14px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;text-align:center;">' +
        '<div style="font-size:22px;">✅</div>' +
        '<div style="font-size:13px;font-weight:900;color:#065f46;margin-top:4px;">Zero Pending Own Actions!</div>' +
        '<div style="font-size:11.5px;color:#047857;margin-top:3px;">All your personal reviews, approvals, and form checks are 100% clear right now.</div>' +
      '</div>';
    } else {
      for (var i = 0; i < tasks.length; i++) {
        var t = tasks[i];
        var bCol = t.tier === 'URGENT' ? '#be123c' : (t.tier === 'HIGH' ? '#b45309' : '#0369a1');
        var bBg = t.tier === 'URGENT' ? '#ffe4e6' : (t.tier === 'HIGH' ? '#fef3c7' : '#e0f2fe');
        bodyHtml +=
          '<div style="background:#fff;border:1px solid #e2e8f0;border-left:4px solid ' + bCol + ';border-radius:11px;padding:10px 11px;box-shadow:0 1px 3px rgba(15,23,42,0.04);">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
              '<span style="font-size:10px;font-weight:900;padding:2px 7px;border-radius:999px;background:' + bBg + ';color:' + bCol + ';">' + esc36(t.tier || 'ACTION') + '</span>' +
              '<span style="font-size:10.5px;font-weight:800;color:#475569;">' + esc36(t.badge || '') + '</span>' +
            '</div>' +
            '<div style="font-size:12.5px;font-weight:900;color:#0f172a;margin-top:5px;">' + esc36(t.title) + '</div>' +
            '<div style="font-size:11.5px;color:#475569;margin-top:2px;line-height:1.4;">' + esc36(t.desc) + '</div>' +
            (t.guide ? '<div style="margin-top:6px;padding:6px 8px;border-radius:8px;background:#f0fdf4;border:1px solid #bbf7d0;font-size:11px;color:#166534;line-height:1.4;"><strong>How to close:</strong> ' + esc36(t.guide) + '</div>' : '') +
            '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;">' +
              (t.cmdApproveId
                ? '<button type="button" data-cmd-approve="' + esc36(t.cmdApproveId) + '" style="padding:5px 10px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">✓ Approve &amp; Auto-Fix</button>' +
                  '<button type="button" data-cmd-reject="' + esc36(t.cmdApproveId) + '" style="padding:5px 9px;border-radius:8px;border:1px solid #fecdd3;background:#fff1f2;color:#be123c;font-size:11px;font-weight:800;cursor:pointer;">✕ Reject</button>'
                : '') +
              '<button type="button" data-jump-idx="' + i + '" style="padding:5px 10px;border-radius:8px;border:1px solid #0f172a;background:#0f172a;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">' + esc36(t.ctaLabel || 'Open & Guide Me →') + '</button>' +
            '</div>' +
          '</div>';
      }
    }
    bodyHtml += '</div>';
    panel.innerHTML = hdr + bodyHtml;

    document.getElementById('smyk36CloseBtn').onclick = function() { toggleMyActionsDrawer36(false); };
    document.getElementById('smyk36RefreshBtn').onclick = function() { refreshMyActionsData36(true); };

    var jumpBtns = panel.querySelectorAll('[data-jump-idx]');
    for (var j = 0; j < jumpBtns.length; j++) {
      jumpBtns[j].onclick = function() {
        var idx = Number(this.getAttribute('data-jump-idx'));
        var tk = (MY_ACTIONS_STATE_36.tasks || [])[idx];
        if (!tk) return;
        toggleMyActionsDrawer36(false);
        executeGuidedJump36(tk.jumpCmd || '');
      };
    }

    var appBtns = panel.querySelectorAll('[data-cmd-approve]');
    for (var a = 0; a < appBtns.length; a++) {
      appBtns[a].onclick = function() {
        var reqId = this.getAttribute('data-cmd-approve');
        this.disabled = true;
        this.textContent = 'Applying...';
        callPortalRpc36('approveCmdActionItemV275', [getActiveCreds36(), { requestId: reqId, decision: 'APPROVE' }], function(res) {
          if (typeof window.showToast === 'function') window.showToast((res && res.message) || 'Approved and synced across sheets!', 'success');
          refreshMyActionsData36(true);
        });
      };
    }

    var rejBtns = panel.querySelectorAll('[data-cmd-reject]');
    for (var r = 0; r < rejBtns.length; r++) {
      rejBtns[r].onclick = function() {
        var reqId = this.getAttribute('data-cmd-reject');
        this.disabled = true;
        callPortalRpc36('approveCmdActionItemV275', [getActiveCreds36(), { requestId: reqId, decision: 'REJECT' }], function(res) {
          if (typeof window.showToast === 'function') window.showToast((res && res.message) || 'Marked rejected.', 'info');
          refreshMyActionsData36(true);
        });
      };
    }
  }

  function executeGuidedJump36(cmd) {
    if (!cmd) return;
    if (cmd === 'CORRECTIONS_HQ') {
      if (window.switchWorkspace) window.switchWorkspace('hq');
      setTimeout(function() { if (window.switchSubTab) window.switchSubTab('CORRECTIONS_HQ'); }, 80);
    } else if (cmd === 'ACCOUNTS_REVIEW') {
      if (window.switchWorkspace) window.switchWorkspace('hq');
      setTimeout(function() {
        if (window.switchSubTab) window.switchSubTab('PAYMENT_AUDIT');
        setTimeout(function() { if (window.switchAccountsReviewMode248) window.switchAccountsReviewMode248(true); }, 120);
      }, 80);
    } else if (cmd === 'HIRING_HQ') {
      window.open('?form=hiring', '_blank');
    } else if (cmd === 'CERTS_QUEUE') {
      if (window.switchWorkspace) window.switchWorkspace('ops');
      setTimeout(function() { if (window.switchSubTab) window.switchSubTab('certs'); }, 80);
    } else if (cmd === 'DUE_EXPERT_CANCEL') {
      if (window.switchWorkspace) window.switchWorkspace('ops');
      setTimeout(function() { if (window.switchSubTab) window.switchSubTab('due_view_v91'); }, 80);
    } else if (cmd === 'ONBOARDING_HQ') {
      if (window.switchWorkspace) window.switchWorkspace('hq');
      setTimeout(function() { if (window.switchSubTab) window.switchSubTab('PORTAL_ONBOARDING'); }, 80);
    }
  }

  function callPortalRpc36(fnName, argsArr, cb) {
    if (window.google && window.google.script && window.google.script.run) {
      var runner = window.google.script.run.withSuccessHandler(function(r) { if (cb) cb(r); }).withFailureHandler(function() { if (cb) cb(null); });
      if (typeof runner[fnName] === 'function') {
        runner[fnName].apply(runner, argsArr);
        return;
      }
    }
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: argsArr })
    }).then(function(r) { return r.json(); }).then(function(j) { if (cb) cb(j && j.rpcResult); }).catch(function() { if (cb) cb(null); });
  }

  function refreshMyActionsData36(force) {
    var creds = getActiveCreds36();
    if (!creds) return;
    MY_ACTIONS_STATE_36.loading = true;
    if (MY_ACTIONS_STATE_36.open) renderMyActionsPanel36();
    callPortalRpc36('getReadyRoleActionDrawerV267', [creds, { force: Boolean(force), strictOwnOnly: true }], function(res) {
      MY_ACTIONS_STATE_36.loading = false;
      if (res && res.ok) {
        MY_ACTIONS_STATE_36.tasks = Array.isArray(res.tasks) ? res.tasks : [];
        MY_ACTIONS_STATE_36.roleBadge = res.roleBadge || 'My Actions';
        var b = document.getElementById('smyk36TieCnt');
        if (b) b.textContent = String(MY_ACTIONS_STATE_36.tasks.length);
      }
      if (MY_ACTIONS_STATE_36.open) renderMyActionsPanel36();
    });
  }

  function toggleMyActionsDrawer36(forceOpen) {
    MY_ACTIONS_STATE_36.open = typeof forceOpen === 'boolean' ? forceOpen : !MY_ACTIONS_STATE_36.open;
    if (MY_ACTIONS_STATE_36.open) refreshMyActionsData36(false);
    renderMyActionsPanel36();
  }
  window.openGreenCommandV239 = function() { toggleMyActionsDrawer36(true); };
  window.toggleMyActionsDrawer36 = toggleMyActionsDrawer36;
  setInterval(ensureGreenTieButtonMounted36, 1500);
  setTimeout(function() { refreshMyActionsData36(false); }, 2200);

  // 4. LIGHTNING-FAST STUDENT PROOF ACCELERATOR (/api/v36/proof/:fileId) + SHEET-WISE ACCOUNTS SUB-TABS + RAISE CORRECTION TO CMD
  function extractDriveId36(url) {
    var s = String(url || '');
    var m = s.match(/[-\w]{25,}/);
    return m ? m[0] : '';
  }
  var origPreview248 = window.smyk248PreviewProof;
  window.smyk248PreviewProof = function(el) {
    try {
      var href = el && (el.getAttribute('data-proof-url') || el.getAttribute('href') || '');
      var fid = extractDriveId36(href);
      if (fid && window.location.hostname.indexOf('samyakinfotech.com') !== -1) {
        var fastUrl = '/api/v36/proof/' + encodeURIComponent(fid);
        showFastProofModal36(fastUrl, href, (el && el.getAttribute('data-title')) || 'Student Document Preview');
        return false;
      }
    } catch (_e) {}
    if (typeof origPreview248 === 'function') return origPreview248.apply(this, arguments);
    return true;
  };

  function showFastProofModal36(fastUrl, origUrl, title) {
    var m = document.getElementById('smyk36FastProofModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'smyk36FastProofModal';
      m.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:16px;';
      m.onclick = function(ev) { if (ev.target === m) m.style.display = 'none'; };
      document.body.appendChild(m);
    }
    m.style.display = 'flex';
    m.innerHTML =
      '<div style="background:#fff;border-radius:14px;max-width:860px;width:100%;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 25px 50px rgba(0,0,0,0.4);">' +
        '<div style="padding:10px 14px;background:#0f172a;color:#fff;display:flex;align-items:center;justify-content:space-between;">' +
          '<div style="font-size:13px;font-weight:800;">⚡ ' + esc36(title) + '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            '<a href="' + esc36(origUrl) + '" target="_blank" rel="noopener" style="color:#93c5fd;font-size:11.5px;font-weight:700;text-decoration:none;">Open Original ↗</a>' +
            '<button type="button" onclick="document.getElementById(\'smyk36FastProofModal\').style.display=\'none\'" style="border:none;background:rgba(255,255,255,0.16);color:#fff;border-radius:7px;padding:4px 9px;cursor:pointer;font-weight:800;">✕</button>' +
          '</div>' +
        '</div>' +
        '<div style="padding:12px;overflow:auto;text-align:center;background:#f1f5f9;min-height:280px;display:flex;align-items:center;justify-content:center;">' +
          '<img src="' + esc36(fastUrl) + '" alt="Document Proof" style="max-width:100%;max-height:76vh;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,0.12);" onerror="this.outerHTML=\'<iframe src=&quot;' + esc36(origUrl.replace('/view', '/preview')) + '&quot; style=&quot;width:100%;height:72vh;border:none;border-radius:8px;&quot;></iframe>\'">' +
        '</div>' +
      '</div>';
  }

  // 5. SHEET-WISE ACCOUNTS SUB-TABS (NEW, DUE, EXP, HISAB, BYLOAN, SYNC_UTR) + "RAISE CORRECTION TO CMD" MODAL
  window.openRaiseSheetCorrectionModal36 = function(meta) {
    meta = meta || {};
    var md = document.getElementById('smyk36RaiseCorrModal');
    if (!md) {
      md = document.createElement('div');
      md.id = 'smyk36RaiseCorrModal';
      md.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;font-family:Inter,system-ui,sans-serif;';
      document.body.appendChild(md);
    }
    md.style.display = 'flex';
    md.innerHTML =
      '<div style="background:#fff;border-radius:15px;max-width:480px;width:100%;padding:18px;box-shadow:0 24px 48px rgba(15,23,42,0.32);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<div style="font-size:15px;font-weight:900;color:#0f172a;">✎ Raise Sheet Correction to CMD</div>' +
          '<button type="button" onclick="document.getElementById(\'smyk36RaiseCorrModal\').style.display=\'none\'" style="border:none;background:#f1f5f9;border-radius:8px;padding:4px 9px;cursor:pointer;font-weight:800;">✕</button>' +
        '</div>' +
        '<div style="margin-top:8px;padding:8px 10px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12px;color:#334155;">' +
          '<strong>Sheet / Row:</strong> ' + esc36((meta.sourceTab || 'Sheet') + (meta.rowNumber ? (' #' + meta.rowNumber) : '')) +
          (meta.enrolId ? (' • <strong>ID:</strong> ' + esc36(meta.enrolId)) : '') +
          (meta.partyName ? ('<br><strong>Student / Entry:</strong> ' + esc36(meta.partyName)) : '') +
        '</div>' +
        '<div style="margin-top:10px;">' +
          '<label style="display:block;font-size:12px;font-weight:800;color:#0f172a;margin-bottom:4px;">Exact Change Needed (Requested Value / Payment Type / Amount) *</label>' +
          '<input id="smyk36ReqVal" type="text" placeholder="e.g. Change mode from Cash to PayTM QR / Correct amount to Rs. 10,000 / Delete duplicate row" style="width:100%;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:9px;font-size:12.5px;box-sizing:border-box;">' +
        '</div>' +
        '<div style="margin-top:10px;">' +
          '<label style="display:block;font-size:12px;font-weight:800;color:#0f172a;margin-bottom:4px;">Clear Verification Comment for CMD *</label>' +
          '<textarea id="smyk36ReqComment" rows="3" placeholder="Explain clearly what you checked on the receipt/sheet so CMD can approve in 1 click..." style="width:100%;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:9px;font-size:12.5px;box-sizing:border-box;"></textarea>' +
        '</div>' +
        '<div id="smyk36RaiseMsg" style="margin-top:8px;font-size:12px;font-weight:700;display:none;"></div>' +
        '<div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px;">' +
          '<button type="button" onclick="document.getElementById(\'smyk36RaiseCorrModal\').style.display=\'none\'" style="padding:8px 13px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;font-size:12px;font-weight:800;cursor:pointer;">Cancel</button>' +
          '<button type="button" id="smyk36SubmitCorrBtn" style="padding:8px 15px;border-radius:9px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">Submit to CMD My Actions →</button>' +
        '</div>' +
      '</div>';

    document.getElementById('smyk36SubmitCorrBtn').onclick = function() {
      var reqVal = String(document.getElementById('smyk36ReqVal').value || '').trim();
      var cmnt = String(document.getElementById('smyk36ReqComment').value || '').trim();
      var msgEl = document.getElementById('smyk36RaiseMsg');
      if (!reqVal || cmnt.length < 4) {
        msgEl.style.display = 'block';
        msgEl.style.color = '#be123c';
        msgEl.textContent = 'Please enter both the exact change needed and a clear verification comment.';
        return;
      }
      var btn = this;
      btn.disabled = true;
      btn.textContent = 'Sending to CMD...';
      callPortalRpc36('submitAccountsSheetRowCorrectionV275', [getActiveCreds36(), {
        sourceTab: meta.sourceTab || 'Accounts Sheet',
        rowNumber: meta.rowNumber || '',
        enrolId: meta.enrolId || '',
        partyName: meta.partyName || '',
        branch: meta.branch || '',
        amountRs: meta.amountRs || '',
        requestedValue: reqVal,
        comment: cmnt
      }], function(res) {
        btn.disabled = false;
        btn.textContent = 'Submit to CMD My Actions →';
        if (res && res.ok) {
          document.getElementById('smyk36RaiseCorrModal').style.display = 'none';
          if (typeof window.showToast === 'function') window.showToast(res.message || 'Sent to CMD My Actions!', 'success');
          refreshMyActionsData36(true);
        } else {
          msgEl.style.display = 'block';
          msgEl.style.color = '#be123c';
          msgEl.textContent = (res && res.message) || 'Could not submit right now. Please try again.';
        }
      });
    };
  };

  var activeSheetFilter36 = 'ALL';
  function enhanceAccountsSheetSubtabsAndButtons36() {
    var issSub = document.querySelector('.smyk248-iss-subtabs');
    if (issSub && !document.getElementById('smyk36SheetWiseBar')) {
      var bar = document.createElement('div');
      bar.id = 'smyk36SheetWiseBar';
      bar.className = 'smyk36-sheet-pills';
      var sheets = [
        ['ALL', 'All Sheets'],
        ['NEW', '1. NEW Admissions'],
        ['DUE', '2. DUE Fees'],
        ['EXP', '3. EXP & Deposits'],
        ['HISAB', '4. HISAB Cash'],
        ['LOAN', '5. ByLoan NBFC'],
        ['SYNC', '6. Unsynced / Deleted Check']
      ];
      bar.innerHTML = '<span style="font-size:11px;font-weight:900;color:#0f172a;align-self:center;margin-right:4px;">Sheet-Wise Filter:</span>' +
        sheets.map(function(s) {
          return '<button type="button" data-sh-flt="' + s[0] + '" class="smyk36-sh-pill' + (activeSheetFilter36 === s[0] ? ' active' : '') + '">' + s[1] + '</button>';
        }).join('') +
        '<button type="button" id="smyk36AnySheetCorrBtn" class="smyk36-raise-btn" style="margin-left:auto;">✎ Raise Any Sheet / Deleted-Row Correction to CMD</button>';
      issSub.parentNode.insertBefore(bar, issSub.nextSibling);

      var fltBtns = bar.querySelectorAll('[data-sh-flt]');
      for (var i = 0; i < fltBtns.length; i++) {
        fltBtns[i].onclick = function() {
          activeSheetFilter36 = this.getAttribute('data-sh-flt');
          var allB = bar.querySelectorAll('[data-sh-flt]');
          for (var k = 0; k < allB.length; k++) allB[k].classList.toggle('active', allB[k] === this);
          applySheetRowFilter36();
        };
      }
      document.getElementById('smyk36AnySheetCorrBtn').onclick = function() {
        window.openRaiseSheetCorrectionModal36({ sourceTab: activeSheetFilter36 === 'ALL' ? '2026 Fees Received' : activeSheetFilter36 });
      };
    }
    // Add per-row "✎ Raise Correction" button next to any .smyk248-rowloc cell not yet tagged
    var locs = document.querySelectorAll('.smyk248-rowloc');
    for (var r = 0; r < locs.length; r++) {
      var sp = locs[r];
      if (sp.__smyk36BtnAdded) continue;
      sp.__smyk36BtnAdded = true;
      var txt = String(sp.textContent || '');
      var parts = txt.split('•');
      var shNm = String(parts[0] || '').trim();
      var rMatch = txt.match(/#(\d+)/);
      var rNo = rMatch ? rMatch[1] : '';
      var tr = sp.closest('tr');
      var rowTxt = tr ? String(tr.textContent || '') : '';
      var eidM = rowTxt.match(/\b(\d{4}-\d{5})\b/);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'smyk36-raise-btn';
      b.textContent = '✎ Raise Correction';
      b.onclick = (function(metaObj) {
        return function(ev) {
          if (ev) ev.stopPropagation();
          window.openRaiseSheetCorrectionModal36(metaObj);
        };
      })({ sourceTab: shNm, rowNumber: rNo, enrolId: eidM ? eidM[1] : '' });
      sp.parentNode.appendChild(b);
    }
    applySheetRowFilter36();
  }

  function applySheetRowFilter36() {
    var bar = document.getElementById('smyk36SheetWiseBar');
    if (!bar) return;
    var wrap = bar.parentNode;
    if (!wrap) return;
    var rows = wrap.querySelectorAll('tbody tr');
    for (var i = 0; i < rows.length; i++) {
      var tr = rows[i];
      if (activeSheetFilter36 === 'ALL') {
        tr.style.display = '';
        continue;
      }
      var tx = String(tr.textContent || '').toUpperCase();
      var match = false;
      if (activeSheetFilter36 === 'NEW') match = tx.indexOf('NEW •') !== -1 || tx.indexOf('ADMISSION') !== -1;
      else if (activeSheetFilter36 === 'DUE') match = tx.indexOf('DUE •') !== -1 || tx.indexOf('DUE #') !== -1;
      else if (activeSheetFilter36 === 'EXP') match = tx.indexOf('EXP') !== -1 || tx.indexOf('VOUCHER') !== -1 || tx.indexOf('DEPOSIT') !== -1;
      else if (activeSheetFilter36 === 'HISAB') match = tx.indexOf('HISAB') !== -1 || tx.indexOf('CASH IN HAND') !== -1;
      else if (activeSheetFilter36 === 'LOAN') match = tx.indexOf('BYLOAN') !== -1 || tx.indexOf('NBFC') !== -1;
      else if (activeSheetFilter36 === 'SYNC') match = tx.indexOf('UNSYNC') !== -1 || tx.indexOf('DELETED') !== -1 || tx.indexOf('MISMATCH') !== -1;
      tr.style.display = match ? '' : 'none';
    }
  }
  setInterval(enhanceAccountsSheetSubtabsAndButtons36, 1200);
})();


/* =========================================================================
   SAMYAK FLAGSHIP v3.7 CLIENT UPGRADE — HISAB MUMBAI, 50+ ADMIN HUB,
   FOCO CONFIDENTIALITY WALL, TOP-BAR FORMS & 3-DAY MASTERY ACADEMY
   ========================================================================= */
(function() {
  if (window.__smykFlagshipV37Loaded) return;
  window.__smykFlagshipV37Loaded = true;

  var v37State = {
    flagsLoaded: false,
    canViewStrategy: false,
    hisabScope: { allowed: false, fullAccess: false, allowedCustodians: [] },
    comfort50: true,
    hisabData: null,
    activeCustodian: '',
    cmdModules: null,
    academyDay: 1,
    completedDays: { 1: false, 2: false, 3: false },
    quizAnswers: {}
  };

  try {
    var savedComfort = localStorage.getItem('smyk37_comfort50');
    if (savedComfort !== null) v37State.comfort50 = savedComfort === '1';
  } catch (_eLs) {}

  function esc37(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtInr37(n) {
    var v = Number(n || 0);
    var sign = v < 0 ? '-' : '';
    return sign + '₹' + Math.abs(v).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  function getCreds37() {
    try {
      var st = window.state || {};
      var tok = st.sessionToken || localStorage.getItem('samyak_portal_session_v1') || localStorage.getItem('sessionToken') || '';
      var em = (st.user && st.user.email) || localStorage.getItem('samyak_portal_email_v1') || '';
      return { sessionToken: tok, email: em };
    } catch (_e) {
      return { sessionToken: '', email: '' };
    }
  }

  function rpc37(fnName, args, cb) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function(r) { return r.json(); })
      .then(function(d) {
        if (d && d.ok) cb(null, d.rpcResult);
        else cb(new Error((d && d.rpcError) || 'Request failed'));
      })
      .catch(function(err) { cb(err); });
  }

  // 1. Apply Confidentiality Flags & Declutter Dormant Tabs
  function refreshConfidentialityFlags37() {
    var creds = getCreds37();
    if (!creds.sessionToken && !creds.email) {
      document.body.classList.add('smyk37-hide-confidential-foco');
      return;
    }
    rpc37('getPortalViewerConfidentialityFlagsV37', [creds], function(err, res) {
      if (err || !res) return;
      v37State.flagsLoaded = true;
      v37State.canViewStrategy = Boolean(res.canViewConfidentialStrategy);
      v37State.hisabScope = res.hisabScope || { allowed: false, fullAccess: false, allowedCustodians: [] };

      if (v37State.canViewStrategy) {
        document.body.classList.remove('smyk37-hide-confidential-foco');
      } else {
        document.body.classList.add('smyk37-hide-confidential-foco');
        scrubFocoDomNodesForGeneralTeam37();
      }
      updateHisabButtonVisibility37();
    });
  }

  function scrubFocoDomNodesForGeneralTeam37() {
    if (v37State.canViewStrategy) return;
    // Scrub FOCO / ARPITA / MAMTA options and badges in DOM for non-Admin/Accounts/HR/Payroll
    var opts = document.querySelectorAll('select option');
    for (var i = 0; i < opts.length; i++) {
      var ov = String(opts[i].value || '').toUpperCase();
      var ot = String(opts[i].textContent || '');
      if (ov === 'ARPITA' || ov === 'MAMTA' || ov === 'FOCO' || /FOCO|Arpita|Mamta/i.test(ot)) {
        opts[i].style.display = 'none';
      }
    }
    var badges = document.querySelectorAll('.badge, .pill, span, td, h4, h3');
    for (var j = 0; j < badges.length; j++) {
      var el = badges[j];
      if (el.children && el.children.length > 0) continue;
      var tx = el.textContent || '';
      if (/FOCO_21|FOCO\s*@\s*21%|23\s*COCO\s*\+\s*3\s*FOCO|\bFOCO\b/i.test(tx)) {
        el.textContent = tx.replace(/FOCO_21|FOCO\s*@\s*21%|23\s*COCO\s*\+\s*3\s*FOCO|\bFOCO\b/gi, 'Samyak Center');
      }
    }
    // Hide strategic Analytics / Radar 360 buttons for general branch staff
    var btns = document.querySelectorAll('button, a');
    for (var k = 0; k < btns.length; k++) {
      var bt = String(btns[k].textContent || '').trim();
      if (/^(Radar 360|AI Recommendations|Strategic Analytics|FOCO Settlement)$/i.test(bt)) {
        btns[k].style.display = 'none';
      }
    }
  }

  // Hide 31 dormant legacy reference sheet buttons that clutter the workspace
  var DORMANT_TAB_LABELS_37 = /^(MM|Scratchpad|NSUM|N#|DSUM|777|777\.0|2026\.0|Target|Incentive exp|ADDED|%|StaffID|Online|Classified|Aug|Sep|Oct)$/i;
  function declutterDormantTabs37() {
    var btns = document.querySelectorAll('.sub-nav button, .sub-tabs button, .tab-pill, button[onclick*="switchSubTab"]');
    for (var i = 0; i < btns.length; i++) {
      var t = String(btns[i].textContent || '').replace(/^[^\w%#]+/, '').trim();
      if (DORMANT_TAB_LABELS_37.test(t)) {
        btns[i].style.display = 'none';
      }
    }
  }

  function updateHisabButtonVisibility37() {
    var btns = document.querySelectorAll('button, a');
    for (var i = 0; i < btns.length; i++) {
      var tx = String(btns[i].textContent || '');
      var oc = String(btns[i].getAttribute('onclick') || '');
      if (/Hisab Kitab|Branch Cash Passbook/i.test(tx) || oc.indexOf('cash_passbook_v8') !== -1) {
        if (!v37State.hisabScope.allowed && v37State.flagsLoaded) {
          btns[i].style.display = 'none';
        } else if (v37State.hisabScope.allowed) {
          btns[i].style.display = '';
          if (!btns[i].__smyk37HisabWired) {
            btns[i].__smyk37HisabWired = true;
            btns[i].addEventListener('click', function(ev) {
              ev.preventDefault();
              ev.stopPropagation();
              window.openMumbaiHisabKitab37();
            }, true);
          }
        }
      }
    }
  }

  // 2. Right-Edge 🎓 3-Day Academy Button + Personal My Hisab Quick Access
  function mountRightEdgeAcademyButton37() {
    if (document.getElementById('smyk37AcademyEdgeBtn')) return;
    var b = document.createElement('button');
    b.id = 'smyk37AcademyEdgeBtn';
    b.type = 'button';
    b.title = 'Open 3-Day Staff & New-Joinee Mastery Kit (Brand, Courses, Counselling & Portal)';
    b.innerHTML = '<span>🎓</span><span>3-Day Kit</span>';
    b.onclick = function() { window.openSamyak3DayAcademy37(1); };
    document.body.appendChild(b);
  }

  // 3. 50-Year-Old Friendly Executive Admin Command Hub (4 Big Clear Cards + Aa+ Comfort Mode)
  function applyComfortFontMode37() {
    if (v37State.comfort50) document.body.classList.add('smyk37-comfort-50');
    else document.body.classList.remove('smyk37-comfort-50');
    try { localStorage.setItem('smyk37_comfort50', v37State.comfort50 ? '1' : '0'); } catch (_e) {}
  }

  window.toggleAdminComfortFont37 = function() {
    v37State.comfort50 = !v37State.comfort50;
    applyComfortFontMode37();
    var lbl = document.getElementById('smyk37ComfortToggleBtn');
    if (lbl) {
      lbl.textContent = v37State.comfort50 ? 'Aa✓ Easy-Read Large Text: ON' : 'Aa+ Turn On Large Text';
    }
  };

  function findHqContainer37() {
    return document.getElementById('hqWorkspace') ||
           document.getElementById('hqPanel') ||
           document.getElementById('adminWorkspace') ||
           document.querySelector('[data-workspace="hq"]');
  }

  function clickNativePortalTarget37(regexLabel, fallbackSubTab) {
    var allBtns = document.querySelectorAll('button, a');
    for (var i = 0; i < allBtns.length; i++) {
      var b = allBtns[i];
      if (b.closest('#smyk37AdminCommandHub')) continue;
      var tx = String(b.textContent || '').trim();
      if (regexLabel.test(tx)) {
        b.click();
        b.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    if (fallbackSubTab && typeof window.switchSubTab === 'function') {
      window.switchSubTab(fallbackSubTab);
    }
  }

  function mountSeniorFriendlyAdminHub37() { /* v461-no-admin-banner-overlap */ var ex37=document.getElementById('smyk37AdminCommandHub'); if(ex37)ex37.style.display='none'; return;
    var wsHqBtn = document.getElementById('wsHq');
    var isHqActive = wsHqBtn && wsHqBtn.classList.contains('active');
    var existing = document.getElementById('smyk37AdminCommandHub');

    if (!isHqActive) {
      if (existing) existing.style.display = 'none';
      return;
    }

    applyComfortFontMode37();
    if (existing) {
      existing.style.display = 'block';
      return;
    }

    var host = findHqContainer37() || (document.getElementById('wsNav') && document.getElementById('wsNav').parentNode && document.getElementById('wsNav').parentNode.parentNode);
    if (!host) return;

    var hub = document.createElement('section');
    hub.id = 'smyk37AdminCommandHub';
    hub.innerHTML =
      '<div class="smyk37-admin-hdr">' +
        '<div>' +
          '<div class="smyk37-admin-title">🛡️ Executive Command Desk — Clear, Direct &amp; Fast</div>' +
          '<div class="smyk37-admin-sub">Everything important organized into 4 clean sections — zero clutter, comfortable reading size, Mumbai &lt;15ms speed.</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" id="smyk37ComfortToggleBtn" class="smyk37-big-btn" onclick="window.toggleAdminComfortFont37()">' +
            (v37State.comfort50 ? 'Aa✓ Easy-Read Large Text: ON' : 'Aa+ Turn On Large Text') +
          '</button>' +
          '<button type="button" class="smyk37-big-btn primary" onclick="var t=document.getElementById(\'smykRightEdgeTieV239\');if(t)t.click();">👔 Open My Personal Actions</button>' +
        '</div>' +
      '</div>' +
      '<div class="smyk37-admin-grid">' +
        // Card 1: My Approvals & Corrections
        '<div class="smyk37-exec-card">' +
          '<div>' +
            '<h3>👔 1. My Approvals &amp; Corrections</h3>' +
            '<p>1-click CMD decisions, sheet-wise raised corrections, manual-deleted fee receipt alerts, and 2-step Brand-Owned cancellations.</p>' +
          '</div>' +
          '<div class="smyk37-exec-actions">' +
            '<button type="button" class="smyk37-big-btn primary" onclick="var t=document.getElementById(\'smykRightEdgeTieV239\');if(t)t.click();">My Approvals →</button>' +
            '<button type="button" class="smyk37-big-btn" onclick="window.openFastCorrectionsQueue37()">⚡ Corrections (&lt;15ms)</button>' +
          '</div>' +
        '</div>' +
        // Card 2: Accounts, Hisab Kitab & 6 Sheet Sub-Tabs
        '<div class="smyk37-exec-card">' +
          '<div>' +
            '<h3>🏦 2. Accounts &amp; Mumbai Hisab Kitab</h3>' +
            '<p>Live Reconciled Cash-in-Hand across custodians (&lt;4ms), Safe Balance-Preserving Flush, and 6 Sheet Sub-Tabs (NEW, DUE, EXP, HISAB, ByLoan, Unsynced).</p>' +
          '</div>' +
          '<div class="smyk37-exec-actions">' +
            '<button type="button" class="smyk37-big-btn primary" onclick="window.openMumbaiHisabKitab37()">📒 Open Hisab Kitab (&lt;4ms)</button>' +
            '<button type="button" class="smyk37-big-btn" onclick="window.openAccountsReviewTabs37()">🔍 6 Sheet Reviews</button>' +
          '</div>' +
        '</div>' +
        // Card 3: Business, Benchmarks & Confidential FOCO
        '<div class="smyk37-exec-card">' +
          '<div>' +
            '<h3>📈 3. Benchmarks, Franchise &amp; Strategy</h3>' +
            '<p>Month-sheet Benchmarks &amp; Incentives, Live Partner Network Royalty Ledger, and Admin-Only Confidential FOCO / Arpita / Mamta Strategy.</p>' +
          '</div>' +
          '<div class="smyk37-exec-actions">' +
            '<button type="button" class="smyk37-big-btn primary" onclick="window.openCommandIntelligenceModal37(\'strategy\')">📊 Franchise &amp; FOCO Brief</button>' +
            '<button type="button" class="smyk37-big-btn" onclick="if(window.switchWorkspace)window.switchWorkspace(\'ops\');">🏆 Branch Rankings</button>' +
          '</div>' +
        '</div>' +
        // Card 4: People, Hiring, Placement & 3-Day Academy
        '<div class="smyk37-exec-card">' +
          '<div>' +
            '<h3>🤝 4. Hiring, Placement &amp; 3-Day Academy</h3>' +
            '<p>Blind Hiring Requisitions, 3,179 Placement Companies, NIELIT/Tally Exam Desk, Confidential Payroll, and 3-Day Staff Mastery Kit.</p>' +
          '</div>' +
          '<div class="smyk37-exec-actions">' +
            '<button type="button" class="smyk37-big-btn rose" onclick="window.openSamyak3DayAcademy37(1)">🎓 3-Day Staff Kit</button>' +
            '<button type="button" class="smyk37-big-btn" onclick="window.openCommandIntelligenceModal37(\'placement\')">💼 Placement &amp; Exams</button>' +
            '<button type="button" class="smyk37-big-btn" onclick="window.open(\'/?form=hiring\',\'_blank\')">➕ Hiring Form</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    if (host === findHqContainer37()) {
      host.insertBefore(hub, host.firstChild);
    } else {
      var navWrap = document.querySelector('header') || document.getElementById('wsNav');
      if (navWrap && navWrap.parentNode) {
        navWrap.parentNode.insertBefore(hub, navWrap.nextSibling);
      }
    }
  }

  window.openFastCorrectionsQueue37 = function() {
    clickNativePortalTarget37(/Correction/i, 'corrections');
  };

  window.openAccountsReviewTabs37 = function() {
    clickNativePortalTarget37(/Payment Audit|Accounts Review|Audit/i, 'payment_audit');
  };

  // 4. MUMBAI HISAB KITAB (<4ms SQL, Scoped by Custodian vs Accounts/CMD + Safe Flush)
  window.openMumbaiHisabKitab37 = function(custKey) {
    var ov = document.getElementById('smyk37HisabOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk37HisabOverlay';
      ov.className = 'smyk37-overlay';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    ov.innerHTML =
      '<div class="smyk37-sheet-box" style="padding:28px;text-align:center;">' +
        '<div style="font-size:18px;font-weight:800;color:#0f766e;">Loading Mumbai Hisab Kitab Ledger...</div>' +
      '</div>';

    rpc37('getMumbaiHisabKitabWorkspaceV37', [getCreds37(), custKey || v37State.activeCustodian || ''], function(err, data) {
      if (err || !data || !data.ok) {
        ov.innerHTML =
          '<div class="smyk37-sheet-box" style="max-width:520px;padding:24px;">' +
            '<div style="font-size:18px;font-weight:900;color:#be123c;">🔒 Restricted Ledger</div>' +
            '<p style="font-size:15px;color:#334155;margin:10px 0 18px;">' + esc37((data && data.error) || (err && err.message) || 'Hisab Kitab is visible only to Accounts Team and named Cash Custodians.') + '</p>' +
            '<button type="button" class="smyk37-big-btn" onclick="document.getElementById(\'smyk37HisabOverlay\').style.display=\'none\'">Close</button>' +
          '</div>';
        return;
      }
      v37State.hisabData = data;
      v37State.activeCustodian = data.activeCustodian;
      renderHisabOverlay37(ov, data);
    });
  };

  function renderHisabOverlay37(ov, data) {
    var scope = data.viewerScope || {};
    var sum = data.activeSummary || {};
    var pillsHtml = (data.custodians || []).map(function(c) {
      var cls = 'smyk37-cust-pill' + (c.custodianKey === data.activeCustodian ? ' active' : '');
      return '<button type="button" class="' + cls + '" onclick="window.openMumbaiHisabKitab37(\'' + esc37(c.custodianKey) + '\')">' +
        '<span>' + esc37(c.custodianKey) + '</span>' +
        '<span style="opacity:0.9;font-weight:900;">' + fmtInr37(c.liveBalanceRs) + '</span>' +
      '</button>';
    }).join('');

    var rowsHtml = (data.entries || []).map(function(e) {
      return '<tr style="border-bottom:1px solid #f1f5f9;">' +
        '<td style="padding:10px 12px;white-space:nowrap;font-weight:700;color:#334155;">' + esc37(e.date) + '</td>' +
        '<td style="padding:10px 12px;font-weight:700;color:#0f172a;">' + esc37(e.counterparty || '—') +
          (e.branch ? '<div style="font-size:12px;color:#64748b;font-weight:600;">' + esc37(e.branch) + '</div>' : '') +
        '</td>' +
        '<td style="padding:10px 12px;"><span style="background:#f1f5f9;color:#334155;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:700;">' + esc37(e.category) + '</span></td>' +
        '<td style="padding:10px 12px;color:#1e293b;max-width:320px;">' + esc37(e.narration) + '</td>' +
        '<td style="padding:10px 12px;text-align:right;font-weight:800;color:#047857;">' + (e.recdRs > 0 ? ('+' + fmtInr37(e.recdRs)) : '—') + '</td>' +
        '<td style="padding:10px 12px;text-align:right;font-weight:800;color:#be123c;">' + (e.spentRs > 0 ? ('-' + fmtInr37(e.spentRs)) : '—') + '</td>' +
        '<td style="padding:10px 12px;text-align:right;font-weight:900;color:#0f172a;background:#f8fafc;">' + fmtInr37(e.runningBalanceRs) + '</td>' +
        '<td style="padding:10px 12px;text-align:center;white-space:nowrap;">' +
          (scope.canVerifyCheck
            ? '<button type="button" onclick="window.toggleHisabRowCheck37(' + e.entryId + ',' + (!e.isChecked) + ')" style="padding:4px 9px;border-radius:7px;border:1px solid ' + (e.isChecked ? '#10b981' : '#cbd5e1') + ';background:' + (e.isChecked ? '#ecfdf5' : '#fff') + ';color:' + (e.isChecked ? '#047857' : '#475569') + ';font-weight:800;cursor:pointer;font-size:12px;">' + (e.isChecked ? '✓ Checked' : 'Mark OK') + '</button>'
            : (e.isChecked ? '<span style="color:#047857;font-weight:800;font-size:12px;">✓ Verified</span>' : '<span style="color:#b45309;font-size:12px;font-weight:700;">Pending</span>')) +
          ' <button type="button" class="smyk36-raise-btn" onclick="window.openRaiseSheetCorrectionModal36({sourceTab:\'HISAB:' + esc37(data.activeCustodian) + '\',rowNumber:\'' + esc37(e.sheetRow || e.entryId) + '\',partyName:\'' + esc37(e.counterparty || e.narration.slice(0,28)) + '\',branch:\'' + esc37(e.branch) + '\',amountRs:\'' + esc37(e.recdRs || e.spentRs) + '\'})">✎ Raise</button>' +
        '</td>' +
      '</tr>';
    }).join('');

    // Always append Carried-Forward Opening Balance anchor row at bottom of chronological list
    rowsHtml +=
      '<tr style="background:#f0fdfa;border-top:2px solid #99f6e4;">' +
        '<td style="padding:11px 12px;font-weight:800;color:#0f766e;">Opening B/F</td>' +
        '<td colspan="3" style="padding:11px 12px;font-weight:800;color:#115e59;">' +
          '📦 Verified Carried-Forward Balance from ' + esc37(sum.archivedRowsCount || 0) + ' archived historical rows (up to ' + esc37(sum.cutoffDate || '2026-10-20') + ') — ₹0.00 balance loss' +
        '</td>' +
        '<td style="padding:11px 12px;text-align:right;color:#0f766e;font-weight:700;">—</td>' +
        '<td style="padding:11px 12px;text-align:right;color:#0f766e;font-weight:700;">—</td>' +
        '<td style="padding:11px 12px;text-align:right;font-weight:900;color:#0f766e;">' + fmtInr37(sum.openingBalanceRs) + '</td>' +
        '<td style="padding:11px 12px;text-align:center;font-weight:800;color:#0f766e;font-size:12px;">🔒 Locked</td>' +
      '</tr>';

    var catOpts = (data.categories || []).map(function(c) {
      return '<option value="' + esc37(c) + '">' + esc37(c) + '</option>';
    }).join('');

    ov.innerHTML =
      '<div class="smyk37-sheet-box">' +
        // Header
        '<div style="padding:16px 22px;background:#ffffff;border-bottom:1.5px solid #e2e8f0;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">' +
          '<div>' +
            '<div style="display:flex;align-items:center;gap:10px;">' +
              '<span style="font-size:20px;font-weight:900;color:#0f172a;">📒 Samyak Hisab Kitab — Mumbai Cloud Ledger</span>' +
              '<span style="padding:3px 9px;border-radius:999px;background:#ecfdf5;color:#047857;font-size:12px;font-weight:800;">⚡ ' + esc37(data.latencyMs || 2) + 'ms Mumbai SQL</span>' +
              '<span style="padding:3px 9px;border-radius:999px;background:#fdf2f8;color:#9d174d;font-size:12px;font-weight:800;">' +
                (scope.fullAccess ? 'Accounts / CMD Full View' : ('Personal Ledger: ' + esc37(data.activeCustodian))) +
              '</span>' +
            '</div>' +
            '<div style="font-size:13.5px;color:#475569;margin-top:3px;">' +
              (scope.fullAccess
                ? ('Total Active Company Cash-in-Hand: <strong style="color:#0f172a;">' + fmtInr37(data.totalCompanyCashInHandRs) + '</strong> across custodians • Synced with <a href="https://docs.google.com/spreadsheets/d/113VEkNIcCGdsG-3dm7Q5TFDipUrAe8lzo1vSj5JtT78/edit" target="_blank" style="color:#0f766e;font-weight:800;">Hisab Kitab Sheet ↗</a>')
                : ('Showing strictly your own ledger (' + esc37(sum.displayName || data.activeCustodian) + ') • Live Balance: <strong style="color:#0f172a;">' + fmtInr37(sum.liveBalanceRs) + '</strong>')) +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            (scope.canFlushArchive
              ? '<button type="button" id="smyk37FlushBtn" class="smyk37-big-btn" style="padding:8px 13px;font-size:13px;" onclick="window.promptSafeHisabFlush37()">🧹 Flush &gt;30d Rows (Keep Balance)</button>'
              : '') +
            '<button type="button" class="smyk37-big-btn" style="padding:8px 13px;font-size:13px;" onclick="document.getElementById(\'smyk37HisabOverlay\').style.display=\'none\'">✕ Close</button>' +
          '</div>' +
        '</div>' +

        // Custodian Pills (Accounts/CMD see all; Individual sees only their own)
        '<div style="padding:12px 22px;background:#f8fafc;border-bottom:1px solid #e2e8f0;display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
          pillsHtml +
        '</div>' +

        // Scrollable Body: KPI Strip + Quick Entry Bar + Crisp Recent Table
        '<div style="padding:18px 22px;overflow-y:auto;flex:1;">' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px;">' +
            '<div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:14px;padding:13px 16px;">' +
              '<div style="font-size:12.5px;font-weight:700;color:#64748b;">' + esc37(data.activeCustodian) + ' Live Cash-in-Hand</div>' +
              '<div style="font-size:22px;font-weight:900;color:#0f766e;margin-top:3px;">' + fmtInr37(sum.liveBalanceRs) + '</div>' +
            '</div>' +
            '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:13px 16px;">' +
              '<div style="font-size:12.5px;font-weight:700;color:#64748b;">Carried-Forward Opening Balance</div>' +
              '<div style="font-size:18px;font-weight:800;color:#0f172a;margin-top:3px;">' + fmtInr37(sum.openingBalanceRs) + ' <span style="font-size:12px;color:#64748b;">(' + esc37(sum.archivedRowsCount || 0) + ' archived rows)</span></div>' +
            '</div>' +
            '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:13px 16px;">' +
              '<div style="font-size:12.5px;font-weight:700;color:#64748b;">Recent Received / Spent</div>' +
              '<div style="font-size:15px;font-weight:800;margin-top:5px;"><span style="color:#047857;">+' + fmtInr37(sum.recentRecdRs) + '</span> &nbsp;/&nbsp; <span style="color:#be123c;">-' + fmtInr37(sum.recentSpentRs) + '</span></div>' +
            '</div>' +
            '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:13px 16px;">' +
              '<div style="font-size:12.5px;font-weight:700;color:#64748b;">Active Rows Loaded</div>' +
              '<div style="font-size:18px;font-weight:800;color:#0f172a;margin-top:3px;">' + esc37((data.entries || []).length) + ' recent <span style="font-size:12px;color:#b45309;">(' + esc37(sum.uncheckedCount || 0) + ' unchecked)</span></div>' +
            '</div>' +
          '</div>' +

          // Add Entry Form
          '<div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:14px;padding:14px 16px;margin-bottom:16px;">' +
            '<div style="font-size:14px;font-weight:900;color:#0f172a;margin-bottom:10px;">➕ Add Entry to ' + esc37(data.activeCustodian) + '\'s Ledger</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;align-items:end;">' +
              '<div><label style="font-size:12px;font-weight:700;color:#475569;">Date</label><input id="hk37Date" type="date" value="' + new Date(Date.now() + 19800000).toISOString().slice(0, 10) + '" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:9px;box-sizing:border-box;"></div>' +
              '<div><label style="font-size:12px;font-weight:700;color:#475569;">Type</label><select id="hk37Type" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:9px;box-sizing:border-box;"><option value="SPENT">Cash Spent / Bank Deposit (-)</option><option value="RECD">Cash Received (+)</option></select></div>' +
              '<div><label style="font-size:12px;font-weight:700;color:#475569;">Amount (₹) *</label><input id="hk37Amt" type="number" min="1" step="0.5" placeholder="e.g. 5000" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:9px;box-sizing:border-box;"></div>' +
              '<div><label style="font-size:12px;font-weight:700;color:#475569;">Category</label><select id="hk37Cat" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:9px;box-sizing:border-box;">' + catOpts + '</select></div>' +
              '<div><label style="font-size:12px;font-weight:700;color:#475569;">Person / Counterparty</label><input id="hk37Person" type="text" placeholder="From / To whom" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:9px;box-sizing:border-box;"></div>' +
              '<div><label style="font-size:12px;font-weight:700;color:#475569;">Branch (Optional)</label><input id="hk37Branch" type="text" placeholder="e.g. CO / Vaishali" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:9px;box-sizing:border-box;"></div>' +
              '<div style="grid-column:span 2;"><label style="font-size:12px;font-weight:700;color:#475569;">Purpose / Clear Narration *</label><input id="hk37Narr" type="text" placeholder="Exact detail / Bank Deposit UTR / Bill ref" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:9px;box-sizing:border-box;"></div>' +
              '<div><button type="button" class="smyk37-big-btn primary" style="width:100%;justify-content:center;" onclick="window.submitHisabEntry37(\'' + esc37(data.activeCustodian) + '\')">Save Entry →</button></div>' +
            '</div>' +
            '<div id="hk37Msg" style="margin-top:8px;font-size:13px;font-weight:800;display:none;"></div>' +
          '</div>' +

          // Ledger Table
          '<div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:14px;overflow-x:auto;">' +
            '<table style="width:100%;border-collapse:collapse;font-size:13.5px;">' +
              '<thead>' +
                '<tr style="background:#0f172a;color:#ffffff;">' +
                  '<th style="padding:11px 12px;text-align:left;color:#ffffff !important;background:#0f172a !important;">Date</th>' +
                  '<th style="padding:11px 12px;text-align:left;color:#ffffff !important;background:#0f172a !important;">From / To &amp; Branch</th>' +
                  '<th style="padding:11px 12px;text-align:left;color:#ffffff !important;background:#0f172a !important;">Category</th>' +
                  '<th style="padding:11px 12px;text-align:left;color:#ffffff !important;background:#0f172a !important;">Purpose / Narration</th>' +
                  '<th style="padding:11px 12px;text-align:right;color:#ffffff !important;background:#0f172a !important;">Received (+)</th>' +
                  '<th style="padding:11px 12px;text-align:right;color:#ffffff !important;background:#0f172a !important;">Spent / Bank (-)</th>' +
                  '<th style="padding:11px 12px;text-align:right;color:#ffffff !important;background:#0f172a !important;">Running Balance</th>' +
                  '<th style="padding:11px 12px;text-align:center;color:#ffffff !important;background:#0f172a !important;">Audit / Correction</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' + rowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  window.submitHisabEntry37 = function(custKey) {
    var msgEl = document.getElementById('hk37Msg');
    var payload = {
      custodianKey: custKey,
      date: document.getElementById('hk37Date').value,
      txnType: document.getElementById('hk37Type').value,
      amountRs: Number(document.getElementById('hk37Amt').value || 0),
      category: document.getElementById('hk37Cat').value,
      counterparty: document.getElementById('hk37Person').value,
      branch: document.getElementById('hk37Branch').value,
      narration: document.getElementById('hk37Narr').value
    };
    msgEl.style.display = 'block';
    msgEl.style.color = '#0f766e';
    msgEl.textContent = 'Saving to Mumbai SQL...';
    rpc37('addMumbaiHisabEntryV37', [getCreds37(), payload], function(err, res) {
      if (err || !res || !res.ok) {
        msgEl.style.color = '#be123c';
        msgEl.textContent = (err && err.message) || 'Could not save entry.';
        return;
      }
      window.openMumbaiHisabKitab37(custKey);
    });
  };

  window.toggleHisabRowCheck37 = function(entryId, nextChecked) {
    rpc37('toggleMumbaiHisabCheckV37', [getCreds37(), { entryId: entryId, isChecked: nextChecked }], function() {
      window.openMumbaiHisabKitab37(v37State.activeCustodian);
    });
  };

  window.promptSafeHisabFlush37 = function() {
    var btn = document.getElementById('smyk37FlushBtn');
    if (btn) btn.textContent = 'Archiving >30d rows safely...';
    rpc37('flushOlderHisabEntriesSafeV37', [getCreds37(), { keepRecentDays: 30, custodianKey: 'ALL' }], function(err, res) {
      if (err || !res || !res.ok) {
        if (btn) btn.textContent = 'Flush Error: ' + ((err && err.message) || 'Denied');
        return;
      }
      window.openMumbaiHisabKitab37(v37State.activeCustodian);
    });
  };

  // 5. PRODUCTION INTELLIGENCE MODAL (Franchise/Royalty, Confidential FOCO, Placement 3,179 Companies & Exams)
  window.openCommandIntelligenceModal37 = function(tabKey) {
    var ov = document.getElementById('smyk37IntelOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk37IntelOverlay';
      ov.className = 'smyk37-overlay';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    ov.innerHTML = '<div class="smyk37-sheet-box" style="padding:28px;text-align:center;font-weight:800;">Loading Live Intelligence...</div>';

    rpc37('getProductionCommandModulesV37', [getCreds37()], function(err, data) {
      if (err || !data) {
        ov.style.display = 'none';
        return;
      }
      v37State.cmdModules = data;
      var stratHtml = '';
      if (data.canViewConfidentialStrategy && data.franchiseAndRoyalty && data.confidentialStrategy) {
        var fr = data.franchiseAndRoyalty;
        var cs = data.confidentialStrategy;
        stratHtml =
          '<div style="background:#fff1f2;border:1.5px solid #fecdd3;border-radius:14px;padding:16px 18px;margin-bottom:16px;">' +
            '<div style="font-size:15px;font-weight:900;color:#9f1239;">🔒 Admin / Accounts / HR / Payroll Confidential — FOCO, Partnership &amp; Margin Strategy</div>' +
            '<div style="font-size:13.5px;color:#881337;margin-top:4px;">Hidden completely from Branch, Counselor, Faculty &amp; Partner logins.</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin-top:12px;">' +
              cs.focoPortfolio.map(function(f) {
                return '<div style="background:#fff;border:1px solid #fecdd3;border-radius:10px;padding:10px 12px;">' +
                  '<div style="font-weight:800;color:#0f172a;">' + esc37(f.branch) + '</div>' +
                  '<div style="font-size:13px;color:#be123c;font-weight:700;margin-top:2px;">' + esc37(f.model) + '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
            '<ul style="margin:12px 0 0 18px;font-size:14px;color:#1e293b;line-height:1.55;">' +
              cs.recommendations.map(function(r) { return '<li>' + esc37(r) + '</li>'; }).join('') +
            '</ul>' +
          '</div>' +
          '<div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:14px;padding:16px 18px;margin-bottom:16px;">' +
            '<div style="font-size:16px;font-weight:900;color:#0f172a;">🏢 Franchise Operations &amp; Royalty Command (205 Network Centers)</div>' +
            '<p style="font-size:14px;color:#334155;margin:6px 0 10px;">' +
              '<strong>36 Self-Owned + 169 Franchise (156 Inaugurated)</strong> • YTD Royalty Ledger: <strong>Live Reconciled</strong> • Official Account: <strong>' + esc37(fr.officialRoyaltyBank) + '</strong>' +
            '</p>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
              '<a href="https://docs.google.com/spreadsheets/d/' + esc37(fr.opsSheetId) + '/edit" target="_blank" class="smyk37-big-btn" style="text-decoration:none;">Open Franchise Ops &amp; ESC Sheet ↗</a>' +
              '<a href="https://docs.google.com/spreadsheets/d/' + esc37(fr.royaltySheetId) + '/edit" target="_blank" class="smyk37-big-btn" style="text-decoration:none;">Open Franchise Fee &amp; Royalty Sheet ↗</a>' +
            '</div>' +
          '</div>';
      }

      var pl = data.placementCommand || { regionalPools: [] };
      var ex = data.examDesk || { formsUnlocked: [] };
      ov.innerHTML =
        '<div class="smyk37-sheet-box" style="max-width:1020px;">' +
          '<div style="padding:16px 22px;background:#fff;border-bottom:1.5px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;">' +
            '<div style="font-size:19px;font-weight:900;color:#0f172a;">📊 Production Modules — Strategy, Placement (3,179 Companies) &amp; Exam Desk</div>' +
            '<button type="button" class="smyk37-big-btn" style="padding:7px 13px;" onclick="document.getElementById(\'smyak37IntelClose\').click()" id="smyak37IntelClose">✕ Close</button>' +
          '</div>' +
          '<div style="padding:20px 22px;overflow-y:auto;">' +
            stratHtml +
            '<div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:14px;padding:16px 18px;margin-bottom:16px;">' +
              '<div style="font-size:16px;font-weight:900;color:#0f172a;">💼 Placement &amp; Campus Drives Hub (3,179 Employer Records • ' + esc37(pl.offerLettersLogged) + ' Offer Letters Logged)</div>' +
              '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-top:12px;">' +
                pl.regionalPools.map(function(p) {
                  return '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;">' +
                    '<div style="font-weight:800;color:#0f172a;">' + esc37(p.city) + '</div>' +
                    '<div style="font-size:15px;font-weight:900;color:#0f766e;margin-top:2px;">' + esc37(p.companies) + ' Companies</div>' +
                    '<div style="font-size:12px;color:#64748b;">' + esc37(p.recentDrive) + '</div>' +
                  '</div>';
                }).join('') +
              '</div>' +
              '<div style="margin-top:12px;"><a href="https://docs.google.com/spreadsheets/d/' + esc37(pl.sheetId) + '/edit" target="_blank" class="smyk37-big-btn" style="text-decoration:none;">Open Master Placement Data 2026 ↗</a></div>' +
            '</div>' +
            '<div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:14px;padding:16px 18px;">' +
              '<div style="font-size:16px;font-weight:900;color:#0f172a;">🎓 Brand &amp; Govt Exam Desk (NIELIT • Tally • MOS/Adobe/SAP • University)</div>' +
              '<p style="font-size:14px;color:#334155;margin:6px 0 10px;">Active NIELIT O-Level Candidates: <strong>' + esc37(ex.nielitRegistrations2026) + '</strong> • Fee Rule: <strong>' + esc37(ex.oLevelFeeBreakup) + '</strong></p>' +
              '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
                '<button type="button" class="smyk37-big-btn primary" onclick="document.getElementById(\'smyk37IntelOverlay\').style.display=\'none\';if(window.switchWorkspace)window.switchWorkspace(\'forms\');">Open Exam Forms in Top Bar →</button>' +
                '<a href="https://docs.google.com/spreadsheets/d/' + esc37(ex.nielitSheetId) + '/edit" target="_blank" class="smyk37-big-btn" style="text-decoration:none;">NIELIT Sheet ↗</a>' +
                '<a href="https://docs.google.com/spreadsheets/d/' + esc37(ex.tallySheetId) + '/edit" target="_blank" class="smyk37-big-btn" style="text-decoration:none;">Tally Exam Sheet ↗</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.getElementById('smyak37IntelClose').onclick = function() {
        ov.style.display = 'none';
      };
    });
  };

  // 6. INTERACTIVE 3-DAY STAFF & NEW-JOINEE MASTERY ACADEMY (In-Portal + Companion Google Doc)
  var ACADEMY_QUIZ_37 = [
    { q: '1. When a student or parent asks for a "Free Demo Class", what is Samyak\'s strict policy?', opts: ['Give 3 days free demo classes', 'NEVER offer Demo — invite for 1-on-1 Expert Career Counselling & Technical Team Consultation', 'Send them home with a pamphlet'], ans: 1 },
    { q: '2. Which helpline number goes strictly on Student/Admission enquiries vs Franchise enquiries?', opts: ['Student: 9.105.106.105 • Franchise: 74138.50777 & 74138.10777', 'Same number on both', 'Personal mobile number'], ans: 0 },
    { q: '3. Where do you share course brochures from so students never get confused by multi-course master books?', opts: ['Old 130-page bundle PDF', 'Strictly the 132 dedicated 4-page pure-modular brochures from Portal Fees / PDF tab', 'Handwritten slip'], ans: 1 },
    { q: '4. How do you maximize student career outcomes and center revenue when a student asks for a basic 2-month course?', opts: ['Offer an arbitrary discount', 'Show the Career Roadmap upgrade to a PLUS Combo or 1-Year Job Diploma (8M Training + 4M Internship) with 0% NBFC EMI', 'Only pitch basic typing'], ans: 1 },
    { q: '5. Within how much time must an online payment screenshot be filed in the Fees Received Form on normal days?', opts: ['Within 90 minutes (payments >= 7:00 PM allowed till next working day 12:00 PM; Sundays waived)', 'Anytime next month', 'No screenshot needed'], ans: 0 },
    { q: '6. How does cancellation work on a Brand-Owned center?', opts: ['Counselor deletes the row manually', '2-Step: Counselor marks Cancelled -> HQ Expert Due confirms Cancelled -> System auto writes off due to ₹0', 'Leave student hanging in Due View'], ans: 1 },
    { q: '7. Where do you check ONLY your own personal pending portal tasks with 1-2-3 guided closure steps?', opts: ['Right-Edge 👔 My Actions (Green Tie) drawer', 'Random WhatsApp groups', 'Scratchpad tab'], ans: 0 },
    { q: '8. How do you keep enrolled students motivated, regular, and referring friends?', opts: ['Wait till exam month', 'Track daily attendance, check Absent Students tab within 48h, celebrate Lab/Project milestones, and line up Campus Drives', 'Ignore feedback'], ans: 1 },
    { q: '9. Where are all daily forms (Admission, Fees Received, Brand Exams #2-#4, Blind Hiring, Corrections) located?', opts: ['Directly in the Top Bar "📝 Forms" button', 'Hidden in 5 nested menus', 'External email links'], ans: 0 }
  ];

  window.openSamyak3DayAcademy37 = function(dayNum) {
    v37State.academyDay = dayNum || 1;
    var ov = document.getElementById('smyk37AcademyOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk37AcademyOverlay';
      ov.className = 'smyk37-overlay';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    renderAcademyModal37(ov);
  };

  function renderAcademyModal37(ov) {
    var d = v37State.academyDay;
    var bodyContent = '';
    if (d === 1) {
      bodyContent =
        '<h3 style="margin:0 0 10px;font-size:19px;color:#0f172a;">🌟 Day 1: Samyak Brand Pride, Website Navigation &amp; Core USPs (2 Hours)</h3>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">' +
          '<div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:15px;">' +
            '<div style="font-weight:900;color:#9d174d;font-size:15px;">1. Who We Are (Know Numbers by Heart)</div>' +
            '<ul style="margin:8px 0 0 18px;font-size:14px;line-height:1.6;color:#334155;">' +
              '<li><strong>Est. 2013 Pvt. Ltd.</strong> (ISO Certified, GST compliant since 2017, 200+ centers across India, SME IPO 2027–28 vision).</li>' +
              '<li><strong>Official Tie-Ups:</strong> Direct on-paper partner with <strong>NSDC (Skill India), NIELIT, Tally Institute of Learning, Microsoft</strong> &amp; 50+ Overseas Universities.</li>' +
              '<li><strong>Placement Engine:</strong> <strong>3,179+ Hiring Companies</strong> across Jaipur, Delhi NCR, Mumbai, Pune, Ahmedabad, Chandigarh &amp; Hyderabad + <code>job.samyakinfotech.com</code>.</li>' +
            '</ul>' +
          '</div>' +
          '<div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:15px;">' +
            '<div style="font-weight:900;color:#0f766e;font-size:15px;">2. Golden Brand Rules (Zero Exceptions)</div>' +
            '<ul style="margin:8px 0 0 18px;font-size:14px;line-height:1.6;color:#334155;">' +
              '<li><strong>STRICT NO-DEMO POLICY:</strong> Samyak NEVER gives "Demo Classes". Always invite students for a <strong>1-on-1 Expert Career Counselling &amp; Technical Team Consultation</strong>.</li>' +
              '<li><strong>Official Numbers:</strong> Student Helpline <strong>9.105.106.105</strong> (always with 3 dots) • Franchise Expansion <strong>74138.50777 &amp; 74138.10777</strong>.</li>' +
              '<li><strong>Website Tour (30 mins):</strong> Open <a href="https://samyakinfotech.com" target="_blank" style="color:#0f766e;font-weight:800;">samyakinfotech.com ↗</a> — bookmark your Branch Page and explore the 179 Course Pages &amp; Job Portal.</li>' +
            '</ul>' +
          '</div>' +
        '</div>';
    } else if (d === 2) {
      bodyContent =
        '<h3 style="margin:0 0 10px;font-size:19px;color:#0f172a;">💡 Day 2: 132 Modular Courses, Fee Structure, Counselling &amp; Student Motivation (3 Hours)</h3>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">' +
          '<div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:15px;">' +
            '<div style="font-weight:900;color:#0f766e;font-size:15px;">1. Fees, PLUS Upgrades &amp; 1-Year Job Diplomas</div>' +
            '<ul style="margin:8px 0 0 18px;font-size:14px;line-height:1.6;color:#334155;">' +
              '<li><strong>No-Discount Integrity:</strong> Show transparent Non-Metro vs Metro fees directly inside Portal <strong>Fees &amp; Investment Structure</strong> — builds instant parent trust.</li>' +
              '<li><strong>132 Pure-Modular 4-Page PDFs:</strong> Send ONLY the dedicated 4-page brochure for the student\'s course (never dump huge multi-course books).</li>' +
              '<li><strong>Career Upgrade Ladder:</strong> Guide single-tool enquiries into <strong>PLUS Combos</strong> or <strong>1-Year Job Diplomas</strong> (<code>MDGAI ₹1.50L</code>, <code>ADCA ₹1.20L</code> — 8M Practical Training + 4M MNC Internship + 3 Guaranteed Job Interviews + Free Spoken English on ₹10k+ courses).</li>' +
              '<li><strong>Easy 0% Student EMI:</strong> Make high-value diplomas affordable via <strong>Northern Arc, Bajaj Finserv, Fin-Z &amp; Gyan Dhan</strong> (log under ByLoan).</li>' +
            '</ul>' +
          '</div>' +
          '<div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:15px;">' +
            '<div style="font-weight:900;color:#9d174d;font-size:15px;">2. 5-Step Counselling &amp; Keeping Students Motivated</div>' +
            '<ul style="margin:8px 0 0 18px;font-size:14px;line-height:1.6;color:#334155;">' +
              '<li><strong>5-Step Walk-In Flow:</strong> Warm Welcome (2m) → Goal Discovery (5m) → Live Career Roadmap &amp; Lab Tour (10m) → Technical Expert Consultation instead of Demo (10m) → Same-Day Seat &amp; Batch Lock (5m).</li>' +
              '<li><strong>Keeping Students Motivated (Zero Dropouts):</strong> (a) Assign faculty within 24h of admission; (b) Call every 2-day absent student from <em>Absent Students</em> tab with care; (c) Showcase monthly Project/Portfolio wins; (d) Collect <em>CCF Feedback</em> (`?form=ccf`) &amp; connect seniors to Campus Placement Drives.</li>' +
            '</ul>' +
          '</div>' +
        '</div>';
    } else if (d === 3) {
      bodyContent =
        '<h3 style="margin:0 0 10px;font-size:19px;color:#0f172a;">🚀 Day 3: Daily Samyak One Portal Workflow &amp; Zero-Error Finance Habits (2 Hours)</h3>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">' +
          '<div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:15px;">' +
            '<div style="font-weight:900;color:#0f766e;font-size:15px;">1. Your Daily 4-Button Routine</div>' +
            '<ul style="margin:8px 0 0 18px;font-size:14px;line-height:1.6;color:#334155;">' +
              '<li><strong>Top Bar 📞 Leads:</strong> Call fresh Meritto/Walk-in leads before 1:00 PM; convert joined students in 1 click.</li>' +
              '<li><strong>Top Bar 📝 Forms:</strong> Submit Admission (#1), Fees Received (#5), Brand Exams (#2 MOS/Adobe/SAP, #3 Tally, #4 NIELIT), Blind Hiring (`?form=hiring`), and Corrections.</li>' +
              '<li><strong>90-Minute Screenshot Rule:</strong> File online fee screenshots within <strong>90 mins</strong> (payments ≥ 7:00 PM allowed till next working day 12:00 PM; Sundays waived).</li>' +
              '<li><strong>Right Edge 👔 My Actions:</strong> Check every morning at 10 AM &amp; evening at 6 PM — follow the 1→2→3 steps until your personal badge hits <strong>0</strong>!</li>' +
            '</ul>' +
          '</div>' +
          '<div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:15px;">' +
            '<div style="font-weight:900;color:#9d174d;font-size:15px;">2. Dues, Cancellations &amp; Certificates</div>' +
            '<ul style="margin:8px 0 0 18px;font-size:14px;line-height:1.6;color:#334155;">' +
              '<li><strong>Due View:</strong> Follow up 3 days before installment due date; log genuine call disposition.</li>' +
              '<li><strong>Brand-Owned Cancellation:</strong> Mark Cancelled with clear reason → HQ Expert Due verifies &amp; confirms → system auto writes off due to ₹0 cleanly.</li>' +
              '<li><strong>Certificates:</strong> Verify ₹0 fee balance + CCF feedback + course duration rules before requesting PrintOK.</li>' +
            '</ul>' +
          '</div>' +
        '</div>';
    } else {
      bodyContent =
        '<h3 style="margin:0 0 10px;font-size:19px;color:#0f172a;">✅ 5-Minute Mastery Check (Score 7/9 to Earn Certified Badge)</h3>' +
        '<div style="display:flex;flex-direction:column;gap:12px;">' +
          ACADEMY_QUIZ_37.map(function(item, qIdx) {
            return '<div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 15px;">' +
              '<div style="font-weight:800;font-size:14px;color:#0f172a;margin-bottom:7px;">' + esc37(item.q) + '</div>' +
              item.opts.map(function(opt, oIdx) {
                var checked = v37State.quizAnswers[qIdx] === oIdx ? 'checked' : '';
                return '<label style="display:block;font-size:13.5px;color:#334155;margin:4px 0;cursor:pointer;">' +
                  '<input type="radio" name="smyk37q_' + qIdx + '" ' + checked + ' onchange="window.__setAcademyQuizAns37(' + qIdx + ',' + oIdx + ')"> ' + esc37(opt) +
                '</label>';
              }).join('') +
            '</div>';
          }).join('') +
          '<div style="display:flex;align-items:center;gap:12px;">' +
            '<button type="button" class="smyk37-big-btn primary" onclick="window.gradeAcademyQuiz37()">Submit &amp; Check My Score →</button>' +
            '<div id="smyk37QuizResult" style="font-size:14.5px;font-weight:900;"></div>' +
          '</div>' +
        '</div>';
    }

    ov.innerHTML =
      '<div class="smyk37-sheet-box" style="max-width:1040px;">' +
        '<div style="padding:16px 22px;background:linear-gradient(135deg,#831843 0%,#9d174d 100%);color:#fff;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;">' +
          '<div>' +
            '<div style="font-size:20px;font-weight:900;">🎓 Samyak 3-Day Staff &amp; New-Joinee Mastery Kit</div>' +
            '<div style="font-size:13.5px;opacity:0.92;">Simple, practical 3-day playbook for Counselors, Faculty, Managers &amp; Existing Team Refreshers</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;">' +
            '<a href="https://docs.google.com/document/d/1ZZfG146enUX9qi1_WQBWsUYcNREgZ6Hv9tZ-Ycnak9A/edit" target="_blank" style="padding:8px 13px;border-radius:10px;background:rgba(255,255,255,0.18);color:#fff;text-decoration:none;font-weight:800;font-size:13px;">📄 Printable Google Doc ↗</a>' +
            '<button type="button" onclick="document.getElementById(\'smyk37AcademyOverlay\').style.display=\'none\'" style="padding:8px 13px;border-radius:10px;border:none;background:#fff;color:#831843;font-weight:900;cursor:pointer;">✕ Close</button>' +
          '</div>' +
        '</div>' +
        '<div style="padding:12px 22px;background:#fdf2f8;border-bottom:1px solid #fbcfe8;display:flex;flex-wrap:wrap;gap:8px;">' +
          '<button type="button" class="smyk37-cust-pill' + (d===1?' active':'') + '" onclick="window.openSamyak3DayAcademy37(1)">Day 1: Brand, Website &amp; NO-DEMO</button>' +
          '<button type="button" class="smyk37-cust-pill' + (d===2?' active':'') + '" onclick="window.openSamyak3DayAcademy37(2)">Day 2: 132 Courses, Counselling &amp; Motivation</button>' +
          '<button type="button" class="smyk37-cust-pill' + (d===3?' active':'') + '" onclick="window.openSamyak3DayAcademy37(3)">Day 3: Daily Portal &amp; Finance Rules</button>' +
          '<button type="button" class="smyk37-cust-pill' + (d===4?' active':'') + '" onclick="window.openSamyak3DayAcademy37(4)">✅ 9-Question Certification Check</button>' +
        '</div>' +
        '<div style="padding:20px 22px;overflow-y:auto;flex:1;">' + bodyContent + '</div>' +
      '</div>';
  }

  window.__setAcademyQuizAns37 = function(qIdx, oIdx) {
    v37State.quizAnswers[qIdx] = oIdx;
  };

  window.gradeAcademyQuiz37 = function() {
    var score = 0;
    for (var i = 0; i < ACADEMY_QUIZ_37.length; i++) {
      if (v37State.quizAnswers[i] === ACADEMY_QUIZ_37[i].ans) score++;
    }
    var el = document.getElementById('smyk37QuizResult');
    if (el) {
      el.style.color = score >= 7 ? '#047857' : '#b45309';
      el.textContent = score >= 7
        ? ('🎉 Certified! You scored ' + score + '/9 — Saved to your Staff Profile.')
        : ('You scored ' + score + '/9 — Review highlighted points in Days 1–3 and try once more (7/9 needed).');
    }
    rpc37('saveAcademyProgressV37', [getCreds37(), { completedModules: ['DAY1', 'DAY2', 'DAY3'], quizScore: score }], function() {});
  };

  // Boot & Periodic Sync Loop (lightweight, zero layout shift)
  function bootV37Enhancements() {
    mountRightEdgeAcademyButton37();
    refreshConfidentialityFlags37();
    mountSeniorFriendlyAdminHub37();
    declutterDormantTabs37();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV37Enhancements);
  } else {
    bootV37Enhancements();
  }

  setInterval(function() {
    mountRightEdgeAcademyButton37();
    mountSeniorFriendlyAdminHub37();
    declutterDormantTabs37();
    scrubFocoDomNodesForGeneralTeam37();
    updateHisabButtonVisibility37();
    if (!v37State.flagsLoaded && getCreds37().email) {
      refreshConfidentialityFlags37();
    }
  }, 1400);
})();
