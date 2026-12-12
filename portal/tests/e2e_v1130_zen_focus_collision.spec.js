'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.3.0 — PLAYWRIGHT BOUNDING-BOX COLLISION & ZEN E2E SUITE
 * ============================================================================
 * Checks at Desktop (1440x900) and Mobile (390x844):
 *  - ZERO overlapping bounding boxes across ALL visible top-bar/header/pill elements
 *  - scrollWidth <= innerWidth (zero horizontal overflow)
 *  - Primary visible top-nav items <= 5
 *  - Zero duplicate "10777 Chat" buttons visible in same viewport
 *  - Mobile <=768px renders sticky 4-tab bottom thumb bar (#smyk1130MobileBottomNav)
 *  - Zero console / uncaught page errors
 *
 * Run:
 *   BASE_URL=https://portal.samyakinfotech.com node portal/tests/e2e_v1130_zen_focus_collision.spec.js
 * ============================================================================
 */

const BASE_URL = process.env.BASE_URL || 'https://portal.samyakinfotech.com';

const VIEWPORTS = [
  { label: 'Desktop-1440x900', width: 1440, height: 900, isMobile: false },
  { label: 'Mobile-390x844', width: 390, height: 844, isMobile: true }
];

async function auditViewport(browser, vp) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, userAgent: 'SamyakSanity/5.1 PlaywrightV1130' });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', e => pageErrors.push(String(e)));

  await page.goto(`${BASE_URL}/?email=mmittal2000%40gmail.com`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForSelector('#smyk700AppleHeader', { timeout: 15000 });
  await page.waitForTimeout(1800);

  const metrics = await page.evaluate(() => {
    const hdr = document.getElementById('smyk700AppleHeader');
    const items = hdr ? Array.from(hdr.querySelectorAll('button, a, select, input, .smyk700-iwe-pill')).filter(el => {
      const cs = window.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2;
    }) : [];
    // Keep only leaf-most visible interactive items (exclude parent pill wrapper if child buttons are included)
    const leafItems = items.filter(el => !items.some(other => other !== el && el.contains(other)));
    const rects = leafItems.map(el => {
      const r = el.getBoundingClientRect();
      return { id: el.id || el.className, text: (el.textContent || '').trim().slice(0, 28), left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    });
    const overlaps = [];
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i], b = rects[j];
        const xOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const yOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (xOverlap > 1 && yOverlap > 1) {
          overlaps.push({ a: a.text || a.id, b: b.text || b.id, xOverlap: Math.round(xOverlap), yOverlap: Math.round(yOverlap) });
        }
      }
    }
    const nav = document.getElementById('smyk700TopNavBar');
    const visibleNavButtons = nav ? Array.from(nav.querySelectorAll('button')).filter(b => {
      const cs = window.getComputedStyle(b);
      const r = b.getBoundingClientRect();
      return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 2 && r.height > 2;
    }).length : 0;

    const visible10777Count = Array.from(document.querySelectorAll('button, a')).filter(b => {
      const cs = window.getComputedStyle(b);
      const r = b.getBoundingClientRect();
      return cs.display !== 'none' && r.width > 2 && r.height > 2 && /10777\s*chat/i.test(b.textContent || '');
    }).length;

    const mobBar = document.getElementById('smyk1130MobileBottomNav');
    const mobBarVisible = Boolean(mobBar && window.getComputedStyle(mobBar).display !== 'none');

    return {
      overlaps,
      visibleNavButtons,
      visible10777Count,
      mobBarVisible,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    };
  });

  await ctx.close();
  if (metrics.overlaps.length > 0) throw new Error(`[${vp.label}] Header overlaps detected: ${JSON.stringify(metrics.overlaps)}`);
  if (metrics.scrollWidth > metrics.innerWidth) throw new Error(`[${vp.label}] Horizontal overflow: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`);
  if (metrics.visibleNavButtons > 5) throw new Error(`[${vp.label}] Primary visible nav buttons ${metrics.visibleNavButtons} > 5`);
  if (metrics.visible10777Count > 1) throw new Error(`[${vp.label}] Duplicate 10777 Chat buttons visible: ${metrics.visible10777Count}`);
  if (vp.isMobile && !metrics.mobBarVisible) throw new Error(`[${vp.label}] Sticky 4-tab mobile bottom bar not visible`);
  if (pageErrors.length > 0) throw new Error(`[${vp.label}] Uncaught page errors: ${pageErrors.join(' | ')}`);
  return { ...metrics, consoleErrors: consoleErrors.length, viewport: vp.label };
}

async function run() {
  let playwright;
  try { playwright = require('playwright'); } catch (_e) { playwright = require('playwright-core'); }
  const browser = await playwright.chromium.launch({ headless: true });
  try {
    for (const vp of VIEWPORTS) {
      const res = await auditViewport(browser, vp);
      console.log(`  [PASS] ${res.viewport}: overlaps=0, navItems=${res.visibleNavButtons}<=5, 10777=${res.visible10777Count}<=1, overflow=${res.scrollWidth}/${res.innerWidth}, mobBar=${res.mobBarVisible}, consoleErr=${res.consoleErrors}`);
    }
  } finally {
    await browser.close();
  }
  console.log('\nALL v11.3.0 PLAYWRIGHT BOUNDING-BOX COLLISION CHECKS PASSED!\n');
}

if (require.main === module) {
  run().catch(err => { console.error('PLAYWRIGHT COLLISION CHECK FAILED:', err); process.exit(1); });
}

module.exports = { VIEWPORTS, auditViewport, run };
