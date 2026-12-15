'use strict';
/**
 * ============================================================================
 * GATE 129 REGRESSION SUITE — v12.1.11
 * Clean 1-2 Screen Sub-Tab Architecture, Strict Single-Workspace Isolation
 * (Fix 5-Stacked-Tabs Bug), Mobile Zero-Double-Bottom-Bar, Hover-Only Desktop
 * Right-Edge Dock, Leads QUICK STAGE 0px Clipping, Forms Active Highlight &
 * Ask Muse Clearance
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

function readText(rel) {
  return fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
}

console.log('=== [Gate 129] v12.1.11 Sub-Tab Architecture, Single-Workspace Isolation, Mobile Dock & Hover Dock ===');

const zenCss = readText('public/portal-cdn/v260/samyak-v1130-zen-focus.css');
const subTabJs = readText('public/portal-cdn/v260/samyak-v12111-subtab-isolation-polish.js');
const v982Js = readText('public/portal-cdn/v260/samyak-v982-buddy-dropdowns-declutter.js');
const v1137Js = readText('public/portal-cdn/v260/samyak-v1137-instant-nav-perf.js');
const appleJs = readText('public/portal-cdn/v260/samyak-v700-apple-os.js');
const v910Js = readText('public/portal-cdn/v260/samyak-v910-clean-topbar-10rows-muse-voice-gbp.js');
const v1214Js = readText('public/portal-cdn/v260/samyak-v1214-mobile-app-camera-attendance.js');
const museJs = readText('public/portal-cdn/v260/samyak_muse_companion_v1080.js');
const ssrJs = readText('server/mumbai_v34_hybrid_engine.js');

// 1. Strict Single-Workspace Isolation (5-Stacked-Tabs Bug Fix)
assert(v1137Js.includes("data-v12111-active', '1'") && v1137Js.includes("data-v12111-active', '0'"), 'v1137 must tag active vs inactive view panels');
assert(zenCss.includes('#smyk700AppleOsStage > .smyk1137-view-panel[data-v12111-active="0"]'), 'CSS must hard-hide inactive view panels');
assert(v982Js.includes("ch.getAttribute('data-v12111-active') === '1'"), 'v982 Admin switch bar must NEVER un-hide inactive panels');
console.log('  [PASS] 1. Strict Single-Workspace Isolation (5-Stacked-Tabs Bug fixed)');

// 2. 1-2 Screen Sub-Tab Pill Bar across HOME, LEADS, STUDENTS, ADMIN + Forms Active Highlight
for (const lbl of ['⚡ Executive Pulse', '🏢 Brand-Owned (33)', '🤝 Franchise & All-India', '🛡️ Actions & Risk Shield', '📥 Live Pipeline', '📊 Funnel & KPIs', '📞 Follow-Up & SLA', '🎓 Student 360°', '💰 Fees & Receipts', '📅 Attendance & Batches', '🏅 Certificates & Placements', '🛡️ Master Registry', '📊 Dual P&L & Command', '🎫 Tickets & Helpdesk', '⚙️ System & Parity']) {
  assert(subTabJs.includes(lbl), `Missing required sub-tab label: ${lbl}`);
}
// v12.1.24 merged the old '🧩 Module Access' + '👥 Staff & Roles' Admin pills into '🛡️ Master Registry';
// stale saved sub-tab ids must remap to USERS_DIRECTORY instead of rendering a blank pane.
assert(subTabJs.includes("SUBTAB_STATE.ADMIN === 'MODULE_ACCESS' || SUBTAB_STATE.ADMIN === 'STAFF_ROLES'") && subTabJs.includes("SUBTAB_STATE.ADMIN = 'USERS_DIRECTORY'"), 'Legacy MODULE_ACCESS / STAFF_ROLES sub-tab ids must remap to Master Registry');
assert(appleJs.includes('isFormsActive960') && v910Js.includes('isFormsActive910'), 'Forms top pill must highlight cleanly when Forms is active');
assert(zenCss.includes('[data-v1137-tab="LEADS"] table.tbl700') && zenCss.includes('table-layout: fixed'), 'Leads table must enforce fixed compact fit for 0px QUICK STAGE clipping');
console.log('  [PASS] 2. All 15 sleek Sub-Tab pills, Forms active highlight & Leads QUICK STAGE fit verified');

// 3. Mobile Zero-Double-Bottom-Bar (<= 768px) & Mobile More Utility Sheet
assert(zenCss.includes('@media (max-width: 768px)') && zenCss.includes('html body #smyk700RightEdgeDock,\n  #smyk12111RightEdgeTrigger {\n    display: none !important;'), 'Mobile <=768px must completely hide #smyk700RightEdgeDock');
assert(v1214Js.includes('smyk1214MoreTicketsBtn') && v1214Js.includes('smyk1214MoreChatBtn') && v1214Js.includes('smyk1214MoreRelaxBtn'), 'Mobile More sheet must host Tickets/Issue, Chat, Help, Courses & Relax');
console.log('  [PASS] 3. Mobile <=768px single bottom bar & More sheet verified');

// 4. Desktop Hover-Only Right-Edge Dock (>= 769px), Ask Muse Clearance & SSR Mount
assert(zenCss.includes('transform: translate(calc(100% - 8px), -50%) !important;') && zenCss.includes('html body #smyk700RightEdgeDock.is-hover-open'), 'Desktop right-edge dock must tuck by default and slide out on hover');
assert(zenCss.includes('padding-right: 16px !important;'), 'Desktop stage must remove permanent 68px dead-space');
assert(zenCss.includes('bottom: 12px !important;') && zenCss.includes('bottom: 74px !important;') && (museJs.includes('var safeBottom = isMobile ? 74 : 12;') || museJs.includes('var safeBottom = isMobile ? 86 : 24;') || museJs.includes("posExpr: 'isMobile ? 86 : 24'")), 'Companion must sit cleanly with zero-overlap desktop & mobile bottom clearance');
assert(ssrJs.includes('samyak-v12111-subtab-isolation-polish.js?v=12111'), 'SSR shell must load samyak-v12111-subtab-isolation-polish.js');
console.log('  [PASS] 4. Desktop hover-only right-edge dock, Ask Muse clearance & SSR mount verified');

console.log('=== [Gate 129] ALL 4 CHECKS PASSED (0 FAILURES) ===');
