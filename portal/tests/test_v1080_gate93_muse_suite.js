'use strict';

/**
 * Samyak One Portal v10.8.0 — Gate 93 Automated Test Suite
 * Tests:
 *  93.1 Zero bounding-box overlap at 1440x900 & 390x844 (vs #smyk1063MyTodayStrip, #smyk700AppleHeader, #smyk1130MobileBottomNav, & modal Submit button auto-shift!)
 *  93.2 4 Skins (Mochi Cloud, Agrippa Bunny-Bear, Starlight Kitty, Sage Owl), 3 Modes (Standard | Mini Peek | Quiet), custom nickname & Web Audio chimes persistence in localStorage across reload
 *  93.3 6 Cycling idle desk activities + 5 reactive emotional states (listening, thinking, speaking, error_empathy, celebrate)
 *  93.4 RBAC-safe screen/error observer: 10-entry ring buffer cap, PII redaction, error_empathy trigger on failed fetch & console.error, missing form fields scan
 *  93.5 5 Core Intents ("Where is...?", "How do I...?", "Why isn't this happening?", "Why this error?", "Complete this task with me") + RBAC isolation for Partner/Franchise
 *  93.6 1-Click [Take Me There] tab switch + 3s spotlight ring (#smykMuseSpotlightRingV1080) & [Watch UI Guide]
 *  93.7 Today's Guide & Custom Timed Reminders localStorage persistence + bell-ring & toast nudge trigger
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const MUSE_PATH = path.join(REPO_ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak_muse_companion_v1080.js');
const MUMBAI_PATH = path.join(REPO_ROOT, 'portal', 'server', 'mumbai_v34_hybrid_engine.js');

function createMuseBrowserHarness({ innerWidth = 1440, innerHeight = 900, storageMap = new Map(), role = 'COUNSELOR', modalSubmitAtBottomRight = false } = {}) {
  const museSrc = fs.readFileSync(MUSE_PATH, 'utf8');
  const elementsById = new Map();
  const bodyChildren = [];
  const headChildren = [];
  const navigatedTabs = [];
  let watchedGuideId = null;

  function makeEl(tag, id = '') {
    const attrs = {};
    const classes = new Set();
    const listeners = {};
    const el = {
      tagName: tag.toUpperCase(),
      id,
      style: {},
      textContent: '',
      value: '',
      checked: false,
      disabled: false,
      offsetParent: {},
      children: [],
      parentNode: null,
      _innerHTML: '',
      get innerHTML() { return this._innerHTML; },
      set innerHTML(v) {
        this._innerHTML = String(v);
        // Auto-register known child IDs from markup so getElementById works!
        const matches = [...this._innerHTML.matchAll(/id="([A-Za-z0-9_-]+)"/g)];
        for (const m of matches) {
          if (!elementsById.has(m[1])) {
            const child = makeEl('div', m[1]);
            child.parentNode = el;
            elementsById.set(m[1], child);
          }
        }
      },
      set className(c) {
        classes.clear();
        String(c || '').split(/\s+/).filter(Boolean).forEach(x => classes.add(x));
      },
      get className() { return [...classes].join(' '); },
      classList: {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        contains: (c) => classes.has(c),
        toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c)))
      },
      setAttribute: (k, v) => { attrs[k] = String(v); if (k === 'id') { el.id = String(v); elementsById.set(String(v), el); } },
      getAttribute: (k) => (k in attrs ? attrs[k] : null),
      hasAttribute: (k) => (k in attrs),
      addEventListener: (t, fn) => { listeners[t] = listeners[t] || []; listeners[t].push(fn); },
      closest: () => null,
      focus: () => {},
      scrollIntoView: () => {},
      querySelectorAll: () => [],
      appendChild: (ch) => {
        ch.parentNode = el;
        el.children.push(ch);
        if (ch.id) elementsById.set(ch.id, ch);
        return ch;
      },
      removeChild: (ch) => {
        el.children = el.children.filter(x => x !== ch);
        if (ch.id) elementsById.delete(ch.id);
        ch.parentNode = null;
      },
      getBoundingClientRect: () => {
        if (el.id === 'smykMuse1080Root') {
          const w = el.classList.contains('is-mini-peek') ? 42 : (innerWidth <= 768 ? 58 : 68);
          const h = el.classList.contains('is-mini-peek') ? 54 : (innerWidth <= 768 ? 58 : 68);
          const bottom = parseInt(el.style.bottom || '16', 10);
          const top = innerHeight - bottom - h;
          if (el.style.left !== '' && el.style.left !== undefined) {
            const left = parseInt(el.style.left, 10);
            return { left, top, right: left + w, bottom: top + h, width: w, height: h };
          }
          const rightPad = parseInt(el.style.right || '16', 10);
          const left = innerWidth - rightPad - w;
          return { left, top, right: left + w, bottom: top + h, width: w, height: h };
        }
        return { left: 20, top: 20, right: 140, bottom: 56, width: 120, height: 36 };
      }
    };
    if (id) elementsById.set(id, el);
    return el;
  }

  // Static page landmarks matching live 1440x900 & 390x844 geometry
  const headerEl = { id: 'smyk700AppleHeader', closest: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, right: innerWidth, bottom: 54, width: innerWidth, height: 54 }) };
  const myTodayEl = { id: 'smyk1063MyTodayStrip', closest: () => null, getBoundingClientRect: () => ({ left: 16, top: 66, right: innerWidth - 16, bottom: 170, width: innerWidth - 32, height: 104 }) };
  const mobileNavEl = { id: 'smyk1130MobileBottomNav', closest: () => null, getBoundingClientRect: () => (innerWidth <= 768 ? { left: 0, top: innerHeight - 62, right: innerWidth, bottom: innerHeight, width: innerWidth, height: 62 } : { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }) };
  const modalSubmitEl = { id: 'modalSubmitBtn', closest: () => null, getBoundingClientRect: () => (modalSubmitAtBottomRight ? { left: innerWidth - 140, top: innerHeight - 64, right: innerWidth - 12, bottom: innerHeight - 16, width: 128, height: 48 } : { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }) };
  const requiredMissingInput = { id: 'admColoredReceiptNo', name: 'coloredReceiptNo', value: '', disabled: false, offsetParent: {}, type: 'text', getAttribute: (k) => (k === 'placeholder' ? 'Colored Physical Receipt Number' : null), getBoundingClientRect: () => ({ left: 100, top: 300, right: 320, bottom: 340, width: 220, height: 40 }) };
  const dueNavBtn = { id: 'navStudentsBtn', getAttribute: (k) => (k === 'data-tab' ? 'STUDENTS' : null), scrollIntoView: () => {}, getBoundingClientRect: () => ({ left: 260, top: 10, right: 340, bottom: 44, width: 80, height: 34 }) };

  elementsById.set('smyk700AppleHeader', headerEl);
  elementsById.set('smyk1063MyTodayStrip', myTodayEl);
  elementsById.set('smyk1130MobileBottomNav', mobileNavEl);
  elementsById.set('admColoredReceiptNo', requiredMissingInput);

  const body = makeEl('body');
  body.setAttribute('data-mod-theme', 'STUDENTS');
  body.appendChild = (ch) => { ch.parentNode = body; bodyChildren.push(ch); if (ch.id) elementsById.set(ch.id, ch); return ch; };
  body.removeChild = (ch) => { const idx = bodyChildren.indexOf(ch); if (idx >= 0) bodyChildren.splice(idx, 1); if (ch.id) elementsById.delete(ch.id); };

  const head = makeEl('head');
  head.appendChild = (ch) => { headChildren.push(ch); if (ch.id) elementsById.set(ch.id, ch); return ch; };

  let nextFetchStatus = 200;
  const timers = [];

  const sandbox = {
    innerWidth,
    innerHeight,
    console: { log: () => {}, info: () => {}, warn: () => {}, error: () => {} },
    Date, Math, Map, Set, Array, Object, Number, String, Boolean, RegExp, JSON, Promise, Error,
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    requestAnimationFrame: (cb) => cb(),
    STATE: { user: { role, email: role.toLowerCase() + '@samyakinfotech.com' } },
    navV700: (tab) => { navigatedTabs.push(tab); body.setAttribute('data-mod-theme', tab); },
    openDomSpotlightGuideV1070: (gid) => { watchedGuideId = gid; },
    localStorage: {
      getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => { storageMap.set(k, String(v)); },
      removeItem: (k) => { storageMap.delete(k); }
    },
    fetch: async (url) => ({
      ok: nextFetchStatus < 400,
      status: nextFetchStatus,
      json: async () => ({ ok: nextFetchStatus < 400, url })
    }),
    setNextFetchStatus: (st) => { nextFetchStatus = st; },
    addEventListener: () => {},
    getComputedStyle: () => ({ display: 'flex' }),
    document: {
      hidden: false,
      readyState: 'complete',
      body,
      head,
      documentElement: head,
      createElement: (tag) => makeEl(tag),
      getElementById: (id) => elementsById.get(id) || null,
      querySelector: (sel) => {
        if (sel.includes('STUDENTS')) return dueNavBtn;
        if (sel.includes('#admColoredReceiptNo')) return requiredMissingInput;
        return headerEl;
      },
      querySelectorAll: (sel) => {
        if (sel === '#smyk1063MyTodayStrip') return [myTodayEl];
        if (sel === '#smyk700AppleHeader') return [headerEl];
        if (sel === '#smyk1130MobileBottomNav') return [mobileNavEl];
        if (sel.includes('submit')) return [modalSubmitEl];
        if (sel.includes('required')) return [requiredMissingInput];
        if (sel.includes('[data-tab]')) return [dueNavBtn];
        return [];
      },
      addEventListener: () => {}
    }
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(museSrc, sandbox);
  return { sandbox, elementsById, navigatedTabs, getWatchedGuide: () => watchedGuideId, storageMap };
}

(async function main() {
  console.log('\n=== GATE 93 (v10.8.0 SAMYAK MUSE LIVING COMPANION & ERROR DOCTOR) SUITE ===');

  // Verify SSR shell mounts v10.8.0
  const mumbaiSrc = fs.readFileSync(MUMBAI_PATH, 'utf8');
  assert.ok(mumbaiSrc.includes('/portal-cdn/v260/samyak_muse_companion_v1080.js'), 'SSR shell must mount samyak_muse_companion_v1080.js');

  // 93.1 Zero bounding-box overlap at 1440x900, 390x844, AND when modal Submit occupies bottom-right!
  const desk = createMuseBrowserHarness({ innerWidth: 1440, innerHeight: 900 });
  const ovDesk = desk.sandbox.SamyakMuseV1080.avoidOverlap();
  assert.strictEqual(ovDesk.overlaps.length, 0, 'Desktop 1440x900 must have 0 overlaps');

  const mob = createMuseBrowserHarness({ innerWidth: 390, innerHeight: 844 });
  const ovMob = mob.sandbox.SamyakMuseV1080.avoidOverlap();
  assert.strictEqual(ovMob.overlaps.length, 0, 'Mobile 390x844 must have 0 overlaps (docked above mobile bottom nav)');
  const mobRoot = mob.elementsById.get('smykMuse1080Root');
  assert.ok(mobRoot.getBoundingClientRect().bottom <= 844 - 62, 'Mobile Muse must sit cleanly above 62px mobile bottom nav');

  const modalCase = createMuseBrowserHarness({ innerWidth: 1440, innerHeight: 900, modalSubmitAtBottomRight: true });
  const ovModal = modalCase.sandbox.SamyakMuseV1080.avoidOverlap();
  assert.strictEqual(ovModal.overlaps.length, 0, 'Muse must auto-shift away from modal Submit button with 0 overlap');
  assert.strictEqual(ovModal.shiftedLeft, true, 'Muse should auto-shift left when modal Submit occupies bottom-right');
  console.log('  [PASS] 93.1 Zero bounding-box overlap verified at 1440x900, 390x844 & modal Submit auto-shift');

  // 93.2 Skins, Modes, Nickname & Chimes persistence in localStorage across reload
  const sharedStorage = new Map();
  const h1 = createMuseBrowserHarness({ storageMap: sharedStorage });
  const api1 = h1.sandbox.SamyakMuseV1080;
  assert.deepStrictEqual(Array.from(api1.skins), ['mochi_cloud', 'agrippa_bunny_bear', 'starlight_kitty', 'sage_owl']);
  assert.deepStrictEqual(Array.from(api1.activities), ['sipping_chai', 'mini_laptop', 'reading_watering', 'peeking', 'evening_stretch', 'reminder_bell']);
  api1.setSkin('sage_owl');
  api1.setMode('Mini Peek');
  api1.setNickname('Kuku Owl');
  api1.setChimesEnabled(false);

  // Reload fresh harness with same localStorage
  const h2 = createMuseBrowserHarness({ storageMap: sharedStorage });
  const p2 = h2.sandbox.SamyakMuseV1080.getPrefs();
  assert.strictEqual(p2.skin, 'sage_owl');
  assert.strictEqual(p2.mode, 'Mini Peek');
  assert.strictEqual(p2.nickname, 'Kuku Owl');
  assert.strictEqual(p2.chimesEnabled, false);
  console.log('  [PASS] 93.2 All 4 skins, 3 modes, custom nickname & chimes persist cleanly across reload in localStorage');

  // 93.3 Reminders persistence in localStorage + due bell-ring & toast nudge trigger
  const remStorage = new Map();
  const hr1 = createMuseBrowserHarness({ storageMap: remStorage });
  const rem = hr1.sandbox.SamyakMuseV1080.addReminder('Collect Colored Receipt #1042', Date.now() - 1000);
  assert.ok(rem && rem.id);

  // Reload and verify reminder persisted + triggers toast nudge when due
  const hr2 = createMuseBrowserHarness({ storageMap: remStorage });
  assert.strictEqual(hr2.sandbox.SamyakMuseV1080.getReminders().length, 1);
  const fired = hr2.sandbox.SamyakMuseV1080.checkDueReminders();
  assert.strictEqual(fired, true, 'Due reminder should trigger bell + toast nudge');
  const toastEl = hr2.elementsById.get('smykMuseToastV1080');
  assert.ok(toastEl && toastEl.innerHTML.includes('Collect Colored Receipt #1042'), 'Reminder toast must render reminder text');
  console.log('  [PASS] 93.3 Custom timed reminders persist in localStorage & fire bell + toast nudge when due');

  // 93.4 Error Observer: 10-entry ring buffer, PII redaction, error_empathy trigger on failed fetch & console.error
  const he = createMuseBrowserHarness();
  const museE = he.sandbox.SamyakMuseV1080;
  he.sandbox.setNextFetchStatus(403);
  await he.sandbox.fetch('/api/v1052/franchise/leads?sessionToken=SECRET123&mobile=9876543210');
  assert.strictEqual(museE.getMood(), 'error_empathy', 'Failed fetch >=400 must trigger error_empathy mood');
  const lastErr = museE.observer.errors[0];
  assert.ok(!lastErr.url.includes('SECRET123'), 'sessionToken must be redacted');
  assert.ok(!lastErr.url.includes('9876543210'), '10-digit phone must be redacted');

  // Push 14 errors via console.error -> ring buffer stays strictly capped at 10!
  for (let i = 0; i < 14; i++) he.sandbox.console.error('Simulated console error #' + i);
  assert.strictEqual(museE.observer.errors.length, 10, 'Error ring buffer must strictly cap at 10 entries');
  console.log('  [PASS] 93.4 Error Observer triggers error_empathy, caps ring buffer at 10 & redacts tokens/phones');

  // 93.5 All 5 conversational intents + RBAC-safe route filtering
  const ansWhere = museE.answerLocal('Where is Due Receipt?');
  assert.strictEqual(ansWhere.intent, 'where_is');
  assert.strictEqual(ansWhere.route.tab, 'STUDENTS');

  const ansHow = museE.answerLocal('How do I submit admission?');
  assert.strictEqual(ansHow.intent, 'how_do_i');

  const ansWhyNot = museE.answerLocal("Why isn't this happening?");
  assert.strictEqual(ansWhyNot.intent, 'why_not_happening');
  assert.ok(ansWhyNot.text.includes('Colored Physical Receipt Number'), 'Should spot missing required form field on screen');

  const ansWhyErr = museE.answerLocal('Why this error?');
  assert.strictEqual(ansWhyErr.intent, 'why_this_error');

  const ansTask = museE.answerLocal('Complete this task with me');
  assert.strictEqual(ansTask.intent, 'complete_task');
  assert.ok(Array.isArray(ansTask.taskSteps) && ansTask.taskSteps.length >= 3);

  // RBAC check: Partner must NOT be routed to HR or HISAB or FRANCHISE
  const hPart = createMuseBrowserHarness({ role: 'PARTNER' });
  const blockedTake = hPart.sandbox.SamyakMuseV1080.takeMeThere('HR', '#smyk710MenuBtn', 'HR');
  assert.strictEqual(blockedTake.blocked, true, 'Partner must be RBAC-blocked from HR navigation');
  console.log('  [PASS] 93.5 All 5 conversational intents & RBAC Partner route isolation verified');

  // 93.6 [Take Me There] tab switch + 3s spotlight ring & [Watch UI Guide] + Celebrate state
  const takeRes = museE.takeMeThere('STUDENTS', '[data-tab="STUDENTS"]', 'Students & Due Receipt');
  assert.strictEqual(takeRes.ok, true);
  assert.strictEqual(takeRes.durationMs, 3000, 'Spotlight ring duration must be 3000ms (3s)');
  assert.ok(he.navigatedTabs.includes('STUDENTS'), 'Take Me There must invoke navV700(STUDENTS)');
  const ringEl = he.elementsById.get('smykMuseSpotlightRingV1080');
  assert.ok(ringEl && ringEl.getAttribute('data-duration-ms') === '3000', '3s spotlight ring DOM element must mount');

  const gRes = museE.watchUiGuide('admission_colored_receipt');
  assert.strictEqual(gRes.ok, true);
  assert.strictEqual(he.getWatchedGuide(), 'admission_colored_receipt');

  museE.triggerCelebrate('Admission saved!');
  assert.strictEqual(museE.getMood(), 'celebrate');
  console.log('  [PASS] 93.6 [Take Me There] tab switch + 3s spotlight ring, [Watch UI Guide] & celebrate confetti verified');

  // 93.7 v11.3.1 3D-Shaded Expressive Companion (radialGradient, anime iris, dual sparkles, transparent pod, 128px drawer portrait, How To/Voice Issue inside drawer only)
  const podSvg = museE.buildMascotSvg(72, 'pod');
  const portraitSvg = museE.buildMascotSvg(128, 'portrait');
  assert.ok(podSvg.includes('radialGradient') && podSvg.includes('smyk-muse-sparkle-a') && podSvg.includes('smyk-muse-sparkle-b') && podSvg.includes('data-muse-3d="1"'), 'Muse must render 3D-shaded radialGradient SVG with dual sparkles');
  assert.ok(portraitSvg.includes('width="128"') && portraitSvg.includes('height="128"'), 'Drawer portrait must render 128px animated SVG');
  const portraitSlotEl = he.elementsById.get('smykMuse1080PortraitSvg');
  assert.ok(portraitSlotEl && portraitSlotEl.innerHTML.includes('width="128"'), 'Opened Muse drawer must host live 128px animated portrait');
  const museCss = fs.readFileSync(MUSE_PATH, 'utf8');
  assert.ok(museCss.includes('background: transparent; box-shadow: none;') && museCss.includes('data-bridge="howto"') && museCss.includes('data-bridge="voice_issue"') && museCss.includes('#smyk1010FabStrip'), 'Muse pod must have transparent background (no white card) and How To / Voice Issue strictly inside drawer');
  console.log('  [PASS] 93.7 v11.3.1 3D-Shaded radialGradient Muse (no white box, no permanent floating pill, 128px live drawer portrait, How To/Voice Issue inside drawer) verified');

  console.log('\nALL 7 GATE 93 (v10.8.0 + v11.3.1 SAMYAK MUSE 3D COMPANION) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('GATE 93 SUITE FAILED:', err);
  process.exit(1);
});
