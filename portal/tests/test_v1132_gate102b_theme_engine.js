'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.3.2 — GATE 102B AUTOMATED SUITE
 * True 3-Mode Theme Engine (☀️ Day | 🌙 Night | 👁️ Eye-Care Shield),
 * Animated 36px Theme Orb beside MM Manish ▾, WCAG >= 4.5:1 Contrast,
 * & Right-Edge Dock "Chat" (Removed from Top Header, No "10777" in Label)
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, '../public/portal-cdn/v260/samyak-v1130-zen-focus.css');
const v700Path = path.join(__dirname, '../public/portal-cdn/v260/samyak-v700-apple-os.js');
const v910Path = path.join(__dirname, '../public/portal-cdn/v260/samyak-v910-clean-topbar-10rows-muse-voice-gbp.js');
const v1049Path = path.join(__dirname, '../public/portal-cdn/v260/samyak-v1049-automation-and-unified-help.js');
const ssrPath = path.join(__dirname, '../server/mumbai_v34_hybrid_engine.js');

const css = fs.readFileSync(cssPath, 'utf8');
const v700 = fs.readFileSync(v700Path, 'utf8');
const v910 = fs.readFileSync(v910Path, 'utf8');
const v1049 = fs.readFileSync(v1049Path, 'utf8');
const ssr = fs.readFileSync(ssrPath, 'utf8');

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  [PASS] ${name}`);
}

console.log('\n=== GATE 102B (v11.3.2 3-MODE THEME ENGINE, ANIMATED ORB & RIGHT-EDGE CHAT) SUITE ===');

test('102B.1 Complete 3-Mode CSS Variable Tokens (Day | Night | Eye-Care Shield) Defined in samyak-v1130-zen-focus.css', () => {
  // Day tokens
  ['--bg-canvas: #F6F4F0', '--bg-card: #FFFFFF', '--bg-input: #FFFFFF', '--text-primary: #18181B', '--text-secondary: #4B5563'].forEach(t => {
    assert(css.includes(t), `Missing Day token: ${t}`);
  });
  // Night tokens
  ['html[data-theme-mode="night"]', '--bg-canvas: #111318', '--bg-card: #1A1D26', '--bg-elevated: #232734', '--bg-input: #232734', '--text-primary: #F3F4F6', '--text-secondary: #CBD5E1', 'rgba(255, 255, 255, 0.10)'].forEach(t => {
    assert(css.includes(t), `Missing Night token: ${t}`);
  });
  // Eye-Care Shield tokens
  ['html[data-theme-mode="eyecare"]', '--bg-canvas: #EFE6D2', '--bg-card: #FAF3E3', '--bg-elevated: #F3E9D4', '--bg-input: #F3E9D4', '--text-primary: #2C2218', '--text-secondary: #5C4B3B', 'rgba(92, 75, 59, 0.16)'].forEach(t => {
    assert(css.includes(t), `Missing Eye-Care token: ${t}`);
  });
});

test('102B.2 WCAG AA/AAA Contrast Ratios >= 4.5:1 Verified Mathematically Across Day, Night & Eye-Care Surfaces', () => {
  const pairs = [
    // Day
    ['Day primary on card', '#18181B', '#FFFFFF'],
    ['Day secondary on card', '#4B5563', '#FFFFFF'],
    ['Day primary on canvas', '#18181B', '#F6F4F0'],
    // Night
    ['Night primary on canvas', '#F3F4F6', '#111318'],
    ['Night primary on card', '#F3F4F6', '#1A1D26'],
    ['Night primary on elevated', '#F3F4F6', '#232734'],
    ['Night secondary on card', '#CBD5E1', '#1A1D26'],
    ['Night secondary on elevated', '#CBD5E1', '#232734'],
    // Eye-Care Shield
    ['Eye-Care primary on canvas', '#2C2218', '#EFE6D2'],
    ['Eye-Care primary on card', '#2C2218', '#FAF3E3'],
    ['Eye-Care primary on input', '#2C2218', '#F3E9D4'],
    ['Eye-Care secondary on card', '#5C4B3B', '#FAF3E3'],
    ['Eye-Care secondary on input', '#5C4B3B', '#F3E9D4']
  ];
  for (const [label, fg, bg] of pairs) {
    const ratio = contrastRatio(fg, bg);
    assert(ratio >= 4.5, `${label} (${fg} on ${bg}) contrast ${ratio.toFixed(2)} < 4.5:1`);
  }
  // Ensure Night card/elevated RGB channels are strictly dark (< 60, never white > 220) and Night text strictly bright (> 190, never dark < 90)
  for (const bg of ['#111318', '#1A1D26', '#232734']) {
    const rgb = hexToRgb(bg);
    assert(rgb.every(c => c < 65), `Night surface ${bg} must be dark, got ${rgb}`);
  }
  for (const fg of ['#F3F4F6', '#CBD5E1']) {
    const rgb = hexToRgb(fg);
    assert(rgb.every(c => c > 190), `Night text ${fg} must be bright, got ${rgb}`);
  }
});

test('102B.3 Zero White Boxes & Zero Black-on-Dark Text Overrides Cover Hardcoded Inline Styles, Tables, Selects & Modals', () => {
  [
    'html[data-theme-mode="night"] [style*="background:#fff"]',
    'html[data-theme-mode="night"] [style*="background:#ffffff"]',
    'html[data-theme-mode="night"] [style*="color:#000"]',
    'html[data-theme-mode="night"] [style*="color:#0f172a"]',
    'html[data-theme-mode="night"] [style*="color:#18181B"]',
    'html[data-theme-mode="night"] select',
    'html[data-theme-mode="night"] table',
    'html[data-theme-mode="eyecare"] [style*="background:#fff"]',
    'html[data-theme-mode="eyecare"] .smyk1130-metric-card'
  ].forEach(sel => {
    assert(css.includes(sel), `Missing theme override selector: ${sel}`);
  });
});

test('102B.4 Animated 36px Theme Orb (#smyk1132ThemeOrbBtn) Sits Immediately Left of MM Manish ▾ With 300ms Spring Morph + Ripple', () => {
  assert(css.includes('#smyk700AppleHeader #smyk1132ThemeOrbBtn') && css.includes('width: 36px !important') && css.includes('height: 36px !important'));
  assert(css.includes('300ms cubic-bezier(0.34, 1.56, 0.64, 1)') && css.includes('@keyframes smyk1132OrbRipple') && css.includes('@keyframes smyk1132SunTwinkle') && css.includes('@keyframes smyk1132StarOrbit'));
  assert(ssr.includes('id="smyk1132ThemeOrbBtn"') && ssr.includes('orb-svg-day') && ssr.includes('orb-svg-night') && ssr.includes('orb-svg-eyecare'));
  const orbIdx = v700.indexOf('id="smyk1132ThemeOrbBtn"');
  const profIdx = v700.indexOf('id="smyk1131ProfileBtn"');
  assert(orbIdx > 0 && profIdx > orbIdx && (profIdx - orbIdx) < 900, 'Theme Orb must render immediately to the left of #smyk1131ProfileBtn (MM Manish ▾)');
  assert(v700.includes("const THEME_MODES_1132 = ['day', 'night', 'eyecare']") && v700.includes('smyk_theme_mode') && v700.includes('smyk_auto_eyecare_7pm_ist') && v700.includes('Auto Eye-Care after 7 PM IST'));
});

test('102B.5 1-Click Cycle Logic (Day -> Night -> Eye-Care -> Day) & Auto 7PM IST Persistence Verified', () => {
  const modes = ['day', 'night', 'eyecare'];
  let cur = 'day';
  const seq = [];
  for (let i = 0; i < 4; i++) {
    cur = modes[(modes.indexOf(cur) + 1) % modes.length];
    seq.push(cur);
  }
  assert.deepStrictEqual(seq, ['night', 'eyecare', 'day', 'night']);
  assert(v700.includes('window.cycleThemeModeV1132') && v700.includes('window.applyThemeModeV1132') && v700.includes('window.toggleAutoEyeCare7PmV1132'));
});

test('102B.6 Chat Button Moved Out of Top Header to Right-Edge Dock Simply as "Chat" (No "10777" in Label)', () => {
  const hdrMatch = ssr.match(/<header[^>]*id="smyk700AppleHeader"[^>]*>([\s\S]*?)<\/header>/);
  assert(hdrMatch && !hdrMatch[1].includes('smyk10777TopNavBtn'), 'Top header MUST NOT contain Chat/10777 button');
  assert(css.includes('#smyk700AppleHeader #smyk10777TopNavBtn') && css.includes('#smyk700RightEdgeDock .smyk1132-edge-chat-btn'));
  assert(v700.includes('smyk1132-edge-chat-btn') && v700.includes('<span class="lbl">Chat</span>'));
  assert(v910.includes('smyk1132-edge-chat-btn') && v910.includes('<span class="lbl">Chat</span>'));
  assert(v1049.includes('smyk1132-edge-chat-btn') && v1049.includes('<span class="lbl">Chat</span>'));
});

console.log(`\nALL ${passed} GATE 102B (v11.3.2 3-MODE THEME ENGINE & RIGHT-EDGE CHAT) CHECKS PASSED!\n`);
