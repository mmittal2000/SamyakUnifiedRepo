'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.3.0 — "ZEN & FOCUS" UI/UX OVERHAUL (GATE 102 SUITE)
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, '../public/portal-cdn/v260/samyak-v1130-zen-focus.css');
const v700Path = path.join(__dirname, '../public/portal-cdn/v260/samyak-v700-apple-os.js');
const v910Path = path.join(__dirname, '../public/portal-cdn/v260/samyak-v910-clean-topbar-10rows-muse-voice-gbp.js');
const ssrPath = path.join(__dirname, '../server/mumbai_v34_hybrid_engine.js');

const css = fs.readFileSync(cssPath, 'utf8');
const v700 = fs.readFileSync(v700Path, 'utf8');
const v910 = fs.readFileSync(v910Path, 'utf8');
const ssr = fs.readFileSync(ssrPath, 'utf8');

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  [PASS] ${name}`);
}

console.log('\n=== GATE 102 (v11.3.0 ZEN & FOCUS UI/UX OVERHAUL) LOCAL SUITE ===');

test('102.1 SSR shell loads samyak-v1130-zen-focus.css, restores Admin in <=5 top nav, places animated Theme Orb in right cluster & removes Chat from top header', () => {
  assert(/samyak-v1130-zen-focus\.css\?v=(?:11|12)\d+/.test(ssr), 'Missing v1130+ CSS link in SSR HTML');
  assert(css.includes('#smyk700TopNavBar #smyk970QuickLeadPlusBtn'), 'Missing +Lead top-nav suppression');
  assert(/samyak-v700-apple-os\.js\?v=9700&b=9998&z=1001&r=(?:11|12)\d+/.test(ssr), 'Missing r=11320+ cache-bust on v700 JS');
  const navMatch = ssr.match(/<nav[^>]*id="smyk700TopNavBar"[^>]*>([\s\S]*?)<\/nav>/);
  assert(navMatch, 'Missing #smyk700TopNavBar in SSR');
  const btnCount = (navMatch[1].match(/<button\b/g) || []).length;
  assert(btnCount <= 5, `SSR nav has ${btnCount} buttons, must be <= 5`);
  assert(navMatch[1].includes('data-tab="ADMIN"') && navMatch[1].includes('>Admin<'), 'Admin tab must be restored in primary top nav');
  assert(!navMatch[1].includes('smyk10777TopNavBtn'), 'Chat must live on Right-Edge Dock, not top nav');
  const rightMatch = ssr.match(/<div class="smyk700-hdr-right">([\s\S]*?)<\/div>/);
  assert(rightMatch && !rightMatch[1].includes('smyk10777TopNavBtn') && rightMatch[1].includes('smyk1132ThemeOrbBtn'), 'Right utility cluster must host animated Theme Orb & zero top-bar Chat button');
});

test('102.2 Header collision fixes & v11.3.1 5-item CMD/Admin nav (Leads|Students|Franchise|Admin|Menu)', () => {
  assert(css.includes('#smyk700AppleHeader .smyk700-brand-btn') && css.includes('white-space: nowrap !important') && css.includes('overflow: hidden !important'));
  assert(css.includes('#smyk700TopNavBar #smyk1049UnifiedHelpTabBtn') && css.includes('display: none !important'));
  assert(css.includes('.smyk710-xp-pill') && css.includes('.smyk700-admin-top-btn'));
  assert(v700.includes('data-v1130-zen-max5="1"') && v700.includes('const maxCoreSlots = 4;') && v700.includes("id: 'ADMIN', label: 'Admin'"));
  assert(v910.includes('const maxCoreSlots910 = 4;') && v910.includes("id: 'ADMIN', label: 'Admin'"));
  assert(v700.includes('Search ⌘K') && v910.includes('Search ⌘K'));
});

test('102.3 Secondary items moved cleanly into Menu ▾ drawer, Profile Dropdown hosts Comfort|Compact & Dark Mode, zero duplicate 10777 Chat', () => {
  ['HELP_UNIFIED', 'ALL_MY_TOOLS', 'EDGE_90S', 'STREAK_XP', 'FRANCHISE_ONB', 'AUTOMATION', 'CHAT_10777'].forEach(id => {
    assert(v700.includes(`id: '${id}'`), `Menu drawer missing moved tile ${id}`);
  });
  assert(v700.includes('const hasTop10777 = Boolean(document.getElementById(\'smyk10777TopNavBtn\'));'), 'Missing duplicate 10777 Chat suppression in Focus Header');
  assert(v700.includes('toggleProfileDropdownV1131') && v700.includes('smyk1131ProfileDropdown'), 'Missing MM Manish profile dropdown');
});

test('102.4 v11.3.1 Clutter Killed: No floating How To/Voice Issue pills, no v9.9.7 banner on Leads/Franchise, 1 unified branch filter, zero duplicate Focus Today stat pills', () => {
  assert(v700.includes('const isExecOrBackoffice = Boolean(') && v700.includes('(activeTab === \'HOME\' && !isExecOrBackoffice && !v1130.isPartner)'));
  assert(v700.includes('id="smyk1130FocusBranchSelect"') && v700.includes('smyk1130-zen-focus-hdr'));
  assert(!v700.includes('${inlineChipsHtml}'), 'Duplicate inline stat pills next to Focus Today must be removed');
  assert(css.includes('#smyk1010FabStrip') && css.includes('.smyk1063-inline-chips') && css.includes('#smyk733AdminBranchBar') && css.includes('#smyk997GrowthStudioCard'));
  const v997 = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v997-unified-growth-engine.js'), 'utf8');
  assert(v997.includes('!UI997.releaseInfoOpen || ctx.activeTab !== \'ADMIN\''), 'v9.9.7 Phased Rollout banner must not auto-mount on Leads/Franchise');
});

test('102.5 Eye-Comfort Zen palette (#F4F2EE/#FCFBF9, #6D5DFB, #E0569C, #10B981, 16px cards) + Mobile-Native <=768px layout', () => {
  assert(css.includes('#F4F2EE') && css.includes('#FCFBF9') && css.includes('16px') && css.includes('#E2DFD9'));
  assert(css.includes('#6D5DFB') && css.includes('#E0569C') && css.includes('#10B981') && css.includes('Plus Jakarta Sans'));
  assert(css.includes('#smyk1130MobileBottomNav') && css.includes('grid-template-columns: repeat(4, minmax(0, 1fr))'));
  assert(css.includes('min-height: 44px !important') && css.includes('attr(data-zen-label)'));
  assert(v700.includes('mountMobileThumbBarAndTableCardsV1130'));
});

console.log(`\nALL ${passed} GATE 102 (v11.3.0 ZEN & FOCUS) CHECKS PASSED!\n`);
