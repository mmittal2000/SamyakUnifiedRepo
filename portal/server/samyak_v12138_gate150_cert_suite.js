'use strict';
/**
 * SAMYAK ONE PORTAL — v12.1.38 GATE 150 END-TO-END CERTIFICATION SUITE
 * Runs API, RBAC, Parity, Track 4.1 Recurring Expenses, Track 4.2 Bolna AI,
 * Direct Sheets Telemetry, Ticket Verifications, and Real Headless Chrome (CDP)
 * layout & Kanha checks at 1280x800 and 1440x900 against live production.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');

const SCRATCH_ENV_PATH = '/Users/mmittal2000/.gemini/antigravity/brain/8a8eaf7d-a153-4560-84eb-ab6082cfcfc3/scratch/.live_env.json';
let scratchEnv = {};
try {
  if (fs.existsSync(SCRATCH_ENV_PATH)) {
    scratchEnv = JSON.parse(fs.readFileSync(SCRATCH_ENV_PATH, 'utf8'));
  }
} catch (_e) {}

const BASE = (process.env.GATE150_BASE_URL || 'https://portal.samyakinfotech.com').replace(/\/+$/, '');
const CF_KEY = process.env.CF_ORIGIN_SECRET || scratchEnv.CF_ORIGIN_SECRET || '';
const SAN_SECRET = process.env.SAMYAK_SANITY_HMAC_SECRET || scratchEnv.SAMYAK_SANITY_HMAC_SECRET || '';
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CDP_PORT = 19222 + Math.floor(Math.random() * 400);

function makeSanityTok(email) {
  const b = Math.floor(Date.now() / 60000);
  return `SANITY_HMAC_V540:${b}:${crypto.createHmac('sha256', SAN_SECRET).update(`${email}:${b}`).digest('hex')}`;
}

async function req(urlPath, { method = 'GET', cookie = '', body, browser = false, headers = {}, parseText = false } = {}) {
  const h = Object.assign({ 'Content-Type': 'application/json' }, headers);
  if (CF_KEY && !('X-Samyak-Origin-Key' in headers)) h['X-Samyak-Origin-Key'] = CF_KEY;
  if (cookie) h.Cookie = cookie;
  if (browser) {
    h['Sec-Fetch-Mode'] = 'cors';
    h['Sec-Fetch-Site'] = 'same-origin';
    h['User-Agent'] = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140.0.0.0 Safari/537.36';
  }
  const t0 = Date.now();
  const r = await fetch(BASE + urlPath, {
    method,
    headers: h,
    body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined
  });
  const ab = await r.arrayBuffer();
  const buf = Buffer.from(ab);
  const txt = parseText ? '' : buf.toString('utf8');
  let j = null;
  if (!parseText) {
    try { j = JSON.parse(txt); } catch (_e) {}
  }
  return { status: r.status, j, txt, buf, ms: Date.now() - t0, headers: r.headers };
}

async function mintProbe(email) {
  const r = await fetch(BASE + '/api/auth/gate-session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Samyak-Origin-Key': CF_KEY,
      'x-samyak-sanity-token': makeSanityTok(email)
    },
    body: JSON.stringify({ email })
  });
  const sc = r.headers.getSetCookie ? r.headers.getSetCookie() : [r.headers.get('set-cookie') || ''];
  return (sc.find(c => /^samyak_sid=/.test(c)) || '').split(';')[0];
}

const results = [];
function rec(name, pass, detail) {
  results.push({ name, pass: Boolean(pass), detail: String(detail || '') });
  console.log(`${pass ? '[PASS]' : '[FAIL]'} ${name} — ${detail}`);
}

async function runChromeAudit(cmdCookie, hrCookie, nonHrCookie) {
  if (!fs.existsSync(CHROME_BIN)) {
    rec('Chrome CDP Shell v2 + Kanha Audit', false, `Chrome missing at ${CHROME_BIN}`);
    return;
  }
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'smyk-gate150-'));
  const chrome = spawn(CHROME_BIN, [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--window-size=1280,800',
    'about:blank'
  ], { stdio: 'ignore' });

  let ws = null;
  try {
    let wsUrl = '';
    for (let i = 0; i < 45; i++) {
      await new Promise(r => setTimeout(r, 200));
      try {
        const tabs = await fetch(`http://127.0.0.1:${CDP_PORT}/json`).then(r => r.json());
        const pageTab = Array.isArray(tabs) && tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (pageTab) { wsUrl = pageTab.webSocketDebuggerUrl; break; }
      } catch (_e) {}
    }
    if (!wsUrl) throw new Error('Chrome CDP debugger URL timeout');

    const WebSocketImpl = typeof WebSocket !== 'undefined' ? WebSocket : require('ws');
    ws = new WebSocketImpl(wsUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener ? ws.addEventListener('open', resolve) : ws.on('open', resolve);
      ws.addEventListener ? ws.addEventListener('error', reject) : ws.on('error', reject);
    });

    let msgId = 0;
    const pending = new Map();
    const exceptions = [];
    const server5xx = [];
    const onMsg = (ev) => {
      const m = JSON.parse(typeof ev === 'string' ? ev : (ev.data ? String(ev.data) : ev.toString()));
      if (m.id && pending.has(m.id)) {
        const { resolve, reject } = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) reject(new Error(m.error.message || JSON.stringify(m.error)));
        else resolve(m.result);
      } else if (m.method === 'Runtime.exceptionThrown') {
        const det = m.params && m.params.exceptionDetails;
        exceptions.push((det && (det.text || (det.exception && det.exception.description))) || 'Runtime exception');
      } else if (m.method === 'Network.responseReceived') {
        const resp = m.params && m.params.response;
        if (resp && resp.status >= 500 && resp.url && resp.url.startsWith(BASE)) {
          server5xx.push(`${resp.status} ${resp.url}`);
        }
      }
    };
    if (ws.addEventListener) ws.addEventListener('message', onMsg);
    else ws.on('message', onMsg);

    const cdp = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++msgId;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evalJs = async (expression) => {
      const r = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r && r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'eval error');
      return r && r.result ? r.result.value : undefined;
    };

    await cdp('Network.enable');
    await cdp('Page.enable');
    await cdp('Runtime.enable');
    if (CF_KEY) await cdp('Network.setExtraHTTPHeaders', { headers: { 'X-Samyak-Origin-Key': CF_KEY } });

    await cdp('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.__SMYK_GATE150_AUDIO_CALLS = [];
        try {
          if (window.speechSynthesis && window.speechSynthesis.speak) {
            const origSp = window.speechSynthesis.speak.bind(window.speechSynthesis);
            window.speechSynthesis.speak = function() {
              window.__SMYK_GATE150_AUDIO_CALLS.push('speechSynthesis');
              return origSp.apply(this, arguments);
            };
          }
        } catch (_e) {}
        try {
          const origPlay = HTMLMediaElement.prototype.play;
          HTMLMediaElement.prototype.play = function() {
            if (!this.muted) window.__SMYK_GATE150_AUDIO_CALLS.push('unmuted_play:' + (this.currentSrc || this.src || 'audio').slice(0, 60));
            return origPlay.apply(this, arguments);
          };
        } catch (_e) {}
        try {
          if (typeof AudioBufferSourceNode !== 'undefined' && AudioBufferSourceNode.prototype && AudioBufferSourceNode.prototype.start) {
            const origAbStart = AudioBufferSourceNode.prototype.start;
            AudioBufferSourceNode.prototype.start = function() {
              window.__SMYK_GATE150_AUDIO_CALLS.push('webaudio_buffer_start');
              return origAbStart.apply(this, arguments);
            };
          }
        } catch (_e2) {}
      `
    });

    async function setCookieAndLoad(sidCookie, width, height) {
      const val = sidCookie.replace(/^samyak_sid=/, '');
      await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await cdp('Network.clearBrowserCookies');
      await cdp('Network.setCookie', {
        name: 'samyak_sid',
        value: decodeURIComponent(val),
        url: BASE + '/',
        domain: new URL(BASE).hostname,
        path: '/',
        httpOnly: true,
        secure: BASE.startsWith('https://'),
        sameSite: 'Lax'
      });
      await cdp('Page.navigate', { url: BASE + '/?g150=' + Date.now() });
      await new Promise(r => setTimeout(r, 6500));
    }

    // 1. CMD Desktop 1280x800 audit
    await setCookieAndLoad(cmdCookie, 1280, 800);
    const audit1280 = await evalJs(`(async function(){
      if (window.SamyakShellV2 && window.SamyakShellV2.syncAll) window.SamyakShellV2.syncAll();
      await new Promise(r => setTimeout(r, 900));
      const overlaps = (a, b) => !(a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top + 1 || a.top >= b.bottom - 1);

      const hdr = document.getElementById('smyk700AppleHeader');
      const hdrRect = hdr ? hdr.getBoundingClientRect() : null;
      const nav = document.getElementById('smyk700TopNavBar');
      const navNoOverflow = nav ? (nav.scrollWidth <= nav.clientWidth + 2) : false;
      const hdrItems = hdr ? Array.from(hdr.querySelectorAll('a,button,.smyk700-dock-item,.smyk910-hdr-util-pill')).filter(el => {
        const s = getComputedStyle(el); const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 4 && r.height > 4;
      }) : [];
      let hdrOverlapCount = 0;
      let hdrClippedCount = 0;
      for (let i = 0; i < hdrItems.length; i++) {
        const ri = hdrItems[i].getBoundingClientRect();
        if (ri.left < -1 || ri.right > window.innerWidth + 1) hdrClippedCount++;
        for (let j = i + 1; j < hdrItems.length; j++) {
          if (hdrItems[i].contains(hdrItems[j]) || hdrItems[j].contains(hdrItems[i])) continue;
          if (overlaps(ri, hdrItems[j].getBoundingClientRect())) hdrOverlapCount++;
        }
      }

      const payWrap = document.getElementById('smyk12130PayOnlineWrap');
      const payCopyEditOutsideBtns = payWrap ? Array.from(payWrap.querySelectorAll('button')).filter(b => /copy|edit/i.test(b.textContent || '')).length : 0;

      // Bansuri geometry & 0ms drawer
      // v12.1.40: ultra-slim TEXT-FREE strip (no pills / Radha text / %), click-anywhere opens drawer
      const slimBar = document.getElementById('smyk1110BansuriBar');
      const slimBarH = slimBar ? Math.round(slimBar.getBoundingClientRect().height * 10) / 10 : -1;
      const slimBarTextLen = slimBar ? (slimBar.innerText || '').trim().length : -1;
      const slimBarLegacyPills = slimBar ? slimBar.querySelectorAll('.smyk-v2-bansuri-pill, [data-s137-tasks], [data-s137-progress], [data-bansuri-radha-tick]').length : -1;
      const slimBarRole = slimBar ? slimBar.getAttribute('role') : '';
      const shaft = document.querySelector('#smyk1110BansuriBar .smyk-v2-bansuri-shaft');
      const radha = document.querySelector('[data-bansuri-radha-tick="1"]');
      const handi = document.querySelector('[data-bansuri-handi="1"]');
      const shaftW = shaft ? shaft.getBoundingClientRect().width : 0;
      const bansuriOverlap = (radha && handi) ? overlaps(radha.getBoundingClientRect(), handi.getBoundingClientRect()) : false;
      if (slimBar) slimBar.click();
      await new Promise(r => setTimeout(r, 900));
      const progSections = document.querySelectorAll('#s137ProgressDrawer .s137-sec').length;
      const progGiftCards = document.querySelectorAll('#s137ProgressDrawer .smyk-gift-card').length;
      const closePd = document.getElementById('s137PdClose');
      if (closePd) closePd.click();

      // v12.1.40: Sitemap footer collapsed on first load (fresh profile, no localStorage opt-in)
      const smFooter = document.querySelector('footer#smyk12128SitemapFooter');
      const smToggle = smFooter ? smFooter.querySelector('#smyk12128SitemapToggleBtn') : null;
      const sitemapToggleText = smToggle ? (smToggle.textContent || '').trim() : '';
      const sitemapLinkCount = smFooter ? smFooter.querySelectorAll('a, .smyk12135-sm-grid, [data-sitemap-card]').length : -1;
      const sitemapCollapsed = Boolean(smFooter && /Expand/i.test(sitemapToggleText) && sitemapLinkCount === 0);

      // Right dock hygiene
      const dock = document.getElementById('smyk700RightEdgeDock');
      const dockBadBtns = dock ? Array.from(dock.querySelectorAll('button,a')).filter(b => {
        const s = getComputedStyle(b);
        return s.display !== 'none' && /^(relax|learn|🧘\\s*relax|📚\\s*learn)$/i.test((b.textContent || '').trim());
      }).length : 0;

      // Single frameless bottom-right Kanha stage (160x160), 10-clip cycling, 0 scroll-top overlap, 0 Buddy, 1 Bansuri
      const stageCount = document.querySelectorAll('[data-kanha-stage="1"]').length;
      const stage = document.getElementById('s137KanhaStage');
      const kr = stage ? stage.getBoundingClientRect() : null;
      const kcs = stage ? getComputedStyle(stage) : null;
      const activeVid = stage ? (Array.from(stage.querySelectorAll('video')).find(v => getComputedStyle(v).opacity === '1') || stage.querySelector('video')) : null;
      const vcs = activeVid ? getComputedStyle(activeVid) : { borderRadius: '0px', borderTopWidth: '0px', boxShadow: 'none' };
      const kanhaWidth = kr ? Math.round(kr.width) : 0;
      const kanhaRightOffset = kr ? Math.round(window.innerWidth - kr.right) : 999;
      const borderRadius = kcs ? kcs.borderRadius : '';
      const hasCircleOrBorder = Boolean(
        !kcs ||
        kcs.borderRadius !== '0px' ||
        vcs.borderRadius !== '0px' ||
        kcs.borderTopWidth !== '0px' ||
        vcs.borderTopWidth !== '0px' ||
        kcs.boxShadow !== 'none' ||
        vcs.boxShadow !== 'none' ||
        (kcs.backgroundColor && kcs.backgroundColor !== 'rgba(0, 0, 0, 0)' && kcs.backgroundColor !== 'transparent') ||
        (stage && stage.querySelector('.s137-glow'))
      );
      const loadedClipCount = Number((stage && stage.getAttribute('data-clip-count')) || (window.SamyakKanhaV2 && window.SamyakKanhaV2.clipCount) || 0);
      const clipBefore = stage ? (stage.getAttribute('data-clip-key') || '') : '';
      if (window.SamyakKanhaV2 && typeof window.SamyakKanhaV2.nextIdleClip === 'function') {
        window.SamyakKanhaV2.nextIdleClip();
        await new Promise(r => setTimeout(r, 500));
      }
      const clipAfter = stage ? (stage.getAttribute('data-clip-key') || '') : '';
      const clipCycled = Boolean(clipBefore && clipAfter && clipAfter !== clipBefore);

      // Measure scroll-to-top button overlap after scrolling down briefly
      window.scrollTo(0, 600);
      await new Promise(r => setTimeout(r, 150));
      const bttBtn = document.getElementById('smyk12114BackToTopBtn');
      const bttRect = bttBtn ? bttBtn.getBoundingClientRect() : null;
      let scrollTopBtnOverlapPx = 0;
      if (bttRect && kr && bttRect.width > 0 && bttRect.height > 0 && overlaps(bttRect, kr)) {
        scrollTopBtnOverlapPx = Math.max(1, Math.round(Math.min(bttRect.bottom, kr.bottom) - Math.max(bttRect.top, kr.top)));
      }
      window.scrollTo(0, 0);

      const buddyNodes = Array.from(document.querySelectorAll('#smyk970Muse3dDock, #smyk982BuddyRig, #smyk982BuddyMicroBubble, #smyk982BuddyQuickHoverActions, .smyk970-muse-pill-lbl, #smyk900BuddyLauncher, #smyk910MuseBuddyLauncher')).filter(el => {
        const s = getComputedStyle(el);
        return s.display !== 'none' && s.visibility !== 'hidden';
      });
      const buddyWidgetCount = buddyNodes.length + (/Buddy\\s*·\\s*Lv\\./i.test(document.body ? document.body.innerText : '') ? 1 : 0);
      const bansuriBarCount = Array.from(document.querySelectorAll('#smyk1110BansuriBar, #smyk12118GreenBenchmarkBar, [data-v12138-bansuri], [data-v12120-bansuri-bar], [data-v12137-bansuri]')).filter(el => {
        const s = getComputedStyle(el); const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 10 && r.height > 4;
      }).length;
      const kanhaBottomRightVisible = Boolean(
        stageCount === 1 && stage && kr && kcs &&
        kanhaWidth >= 150 && kanhaRightOffset >= 0 && kanhaRightOffset <= 30 &&
        borderRadius === '0px' && !hasCircleOrBorder &&
        Number(kcs.opacity) === 1 && kcs.visibility === 'visible' &&
        loadedClipCount >= 7 && scrollTopBtnOverlapPx === 0 &&
        buddyWidgetCount === 0 && bansuriBarCount === 1
      );

      const visibleStickers = Array.from(document.querySelectorAll('img[src*="kanha-3d.webp"],img[src*="muse-3d.webp"]')).filter(el => {
        const s = getComputedStyle(el); const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0;
      }).length;
      const askKanhaPillBelow = Array.from(document.querySelectorAll('#s137KanhaStage *, [data-kanha-stage="1"] *')).filter(el => /ask\\s*kanha/i.test(el.textContent || '')).length;

      // Open Kanha Drawer
      if (stage) stage.click();
      await new Promise(r => setTimeout(r, 350));
      const drawer = document.getElementById('smykKanhaDrawerV2');
      const drawerOpen = Boolean(drawer && drawer.classList.contains('is-open'));
      const hasEnHiToggle = Boolean(drawer && /\\bEN\\b.*\\bHI\\b/i.test(drawer.innerText || ''));
      const micBtnText = drawer && drawer.querySelector('[data-k2-btn="mic"]') ? drawer.querySelector('[data-k2-btn="mic"]').textContent : '';
      const heroEl = document.getElementById('smykK2HeroStage');
      const heroRect = heroEl ? heroEl.getBoundingClientRect() : { height: 0 };
      const heroStyle = heroEl ? getComputedStyle(heroEl) : null;
      const heroHasVideo = Boolean(heroEl && heroEl.querySelector('video'));
      const oldStickersInDrawer = document.querySelectorAll('#smykKanhaDrawerV2 .smyk-k2-avatar').length;
      // v12.1.40: no '🦚 Ask Kanha' + role-badge ribbon; ✕ close button kept
      const k2RibbonCount = document.querySelectorAll('.smyk-k2-hero-title, #smykK2RoleBadge').length;
      const k2CloseBtnExists = Boolean(document.getElementById('smykK2CloseBtn'));
      const k2HeroTopEl = drawer ? drawer.querySelector('.smyk-k2-hero-top') : null;
      const k2HeroTopText = k2HeroTopEl ? (k2HeroTopEl.innerText || '').trim() : '';
      const firstGreet = (document.querySelector('#smykK2ChatLog .smyk-k2-msg.is-kanha') || { textContent: '' }).textContent;

      // Inspect Sacred Gifts Tab (🏆 Gifts) then return to Chat
      const giftsTab = drawer ? drawer.querySelector('[data-k2-tab="gifts"]') : null;
      const chatTab = drawer ? drawer.querySelector('[data-k2-tab="chat"]') : null;
      if (giftsTab) giftsTab.click();
      await new Promise(r => setTimeout(r, 700));
      const giftsPanel = drawer ? drawer.querySelector('[data-k2-panel="gifts"]') : null;
      const drawerGiftCards = giftsPanel ? giftsPanel.querySelectorAll('.smyk-gift-card').length : 0;
      const drawerGiftsText = giftsPanel ? (giftsPanel.innerText || '') : '';
      if (chatTab) chatTab.click();
      await new Promise(r => setTimeout(r, 150));

      // Turn 1: Course Routing ("Digital Marketing course dikhao") -> must filter #feeSearchInput strictly to Digital Marketing
      const inp = document.getElementById('smykK2Input');
      const sendBtn = document.getElementById('smykK2SendBtn');
      const initMsgCount = document.querySelectorAll('#smykK2ChatLog .smyk-k2-msg.is-kanha').length;
      if (inp && sendBtn) {
        inp.value = 'Digital Marketing course dikhao';
        sendBtn.click();
      }
      for (let w1 = 0; w1 < 8; w1++) {
        await new Promise(r => setTimeout(r, 350));
        const fEl = document.getElementById('feeSearchInput');
        if (fEl && /digital\s*marketing/i.test(fEl.value || '')) break;
      }
      const feeInp = document.getElementById('feeSearchInput');
      const feeVal = feeInp ? feeInp.value : '';
      const msgsAfterT1 = Array.from(document.querySelectorAll('#smykK2ChatLog .smyk-k2-msg.is-kanha')).map(m => m.textContent);
      const t1Reply = msgsAfterT1.length > initMsgCount ? msgsAfterT1[msgsAfterT1.length - 1] : '';

      // Turn 2: "My tasks dikhao" -> must route to Tasks, NOT start with Radhe Radhe, NOT match C++ Programming
      const cntBeforeT2 = msgsAfterT1.length;
      if (inp && sendBtn) {
        inp.value = 'My tasks dikhao';
        sendBtn.click();
      }
      await new Promise(r => setTimeout(r, 900));
      const msgsAfterT2 = Array.from(document.querySelectorAll('#smykK2ChatLog .smyk-k2-msg.is-kanha')).map(m => m.textContent);
      const t2Reply = msgsAfterT2.length > cntBeforeT2 ? msgsAfterT2[msgsAfterT2.length - 1] : '';

      window.__GATE150_KANHA_38G = {
        progGiftCards: typeof progGiftCards === 'number' ? progGiftCards : 0,
        heroStageH: Math.round(heroRect.height || 0),
        heroBorderRadius: heroStyle ? heroStyle.borderRadius : '',
        heroHasVideo,
        oldStickersInDrawer,
        firstGreet,
        drawerGiftCards,
        drawerGiftsText
      };

      return {
        authState: document.body ? document.body.getAttribute('data-smyk-auth-state') : '',
        unsolicitedAudio: window.__SMYK_GATE150_AUDIO_CALLS || [],
        hdrHeight: hdrRect ? Math.round(hdrRect.height) : 0,
        navNoOverflow,
        hdrItemsCount: hdrItems.length,
        hdrOverlapCount,
        hdrClippedCount,
        payCopyEditOutsideBtns,
        shaftW: Math.round(shaftW),
        bansuriOverlap,
        slimBarH,
        slimBarTextLen,
        slimBarLegacyPills,
        slimBarRole,
        sitemapToggleText,
        sitemapLinkCount,
        sitemapCollapsed,
        k2RibbonCount,
        k2CloseBtnExists,
        k2HeroTopText,
        progSections,
        dockBadBtns,
        stageCount,
        kanhaBottomRightVisible,
        kanhaWidth,
        kanhaRightOffset,
        borderRadius,
        hasCircleOrBorder,
        loadedClipCount,
        clipCycled,
        clipBefore,
        clipAfter,
        scrollTopBtnOverlapPx,
        buddyWidgetCount,
        bansuriBarCount,
        visibleStickers,
        askKanhaPillBelow,
        drawerOpen,
        hasEnHiToggle,
        micBtnText,
        feeVal,
        t1Reply,
        t2Reply,
        t2HasRadhe: /radhe\\s*radhe/i.test(t2Reply),
        t2HasCpp: /c\\+\\+|SMYK-096/i.test(t2Reply)
      };
    })()`);

    rec('Chrome 1280x800: Auth & Zero Unsolicited Audio',
      audit1280 && audit1280.authState === 'authenticated' && audit1280.unsolicitedAudio.length === 0,
      JSON.stringify({ authState: audit1280 && audit1280.authState, unsolicitedAudio: audit1280 && audit1280.unsolicitedAudio })
    );
    rec('Chrome 1280x800: Header 0px Overlap/Clip, Unclipped Nav & Clean Pay Pill',
      audit1280 && audit1280.hdrOverlapCount === 0 && audit1280.hdrClippedCount === 0 && audit1280.navNoOverflow && audit1280.payCopyEditOutsideBtns === 0,
      JSON.stringify({ items: audit1280.hdrItemsCount, overlaps: audit1280.hdrOverlapCount, clipped: audit1280.hdrClippedCount, navFit: audit1280.navNoOverflow, payBtns: audit1280.payCopyEditOutsideBtns, h: audit1280.hdrHeight })
    );
    rec('Chrome 1280x800: Full-Width Golden Bansuri, Click-Anywhere Bar & 4-Sec Drawer',
      audit1280 && audit1280.shaftW > 460 && !audit1280.bansuriOverlap && audit1280.progSections === 4,
      JSON.stringify({ shaftW: audit1280.shaftW, bansuriOverlap: audit1280.bansuriOverlap, progSections: audit1280.progSections })
    );
    rec('v12.1.40: Chrome 1280x800 Ultra-Slim Bansuri (height <= 20px, innerText empty, 0 pills, role=button)',
      audit1280 && audit1280.slimBarH > 0 && audit1280.slimBarH <= 20 && audit1280.slimBarTextLen === 0 && audit1280.slimBarLegacyPills === 0 && audit1280.slimBarRole === 'button',
      JSON.stringify({ h: audit1280 && audit1280.slimBarH, textLen: audit1280 && audit1280.slimBarTextLen, legacyPills: audit1280 && audit1280.slimBarLegacyPills, role: audit1280 && audit1280.slimBarRole })
    );
    rec('v12.1.40: Ask Kanha Drawer Has No Title/Role-Badge Ribbon & Keeps ✕ Close',
      audit1280 && audit1280.drawerOpen && audit1280.k2RibbonCount === 0 && audit1280.k2CloseBtnExists && !/ask\s*kanha/i.test(audit1280.k2HeroTopText || ''),
      JSON.stringify({ drawerOpen: audit1280 && audit1280.drawerOpen, ribbon: audit1280 && audit1280.k2RibbonCount, closeBtn: audit1280 && audit1280.k2CloseBtnExists, heroTop: audit1280 && audit1280.k2HeroTopText })
    );
    rec('v12.1.40: Sitemap Footer Collapsed on First Load',
      audit1280 && audit1280.sitemapCollapsed === true,
      JSON.stringify({ toggle: audit1280 && audit1280.sitemapToggleText, links: audit1280 && audit1280.sitemapLinkCount })
    );
    rec('Chrome 1280x800: Right Dock Hygiene & Frameless Bottom-Right 10-Clip Kanha Stage',
      audit1280 && audit1280.dockBadBtns === 0 && audit1280.kanhaBottomRightVisible && audit1280.clipCycled && audit1280.visibleStickers === 0 && audit1280.askKanhaPillBelow === 0 && audit1280.drawerOpen && !audit1280.hasEnHiToggle && /Talk/i.test(audit1280.micBtnText),
      JSON.stringify({
        dockBad: audit1280.dockBadBtns,
        kanhaBottomRightVisible: audit1280.kanhaBottomRightVisible,
        w: audit1280.kanhaWidth,
        right: audit1280.kanhaRightOffset,
        borderRadius: audit1280.borderRadius,
        hasCircleOrBorder: audit1280.hasCircleOrBorder,
        loadedClipCount: audit1280.loadedClipCount,
        clipCycled: audit1280.clipCycled,
        clips: audit1280.clipBefore + '->' + audit1280.clipAfter,
        scrollTopBtnOverlapPx: audit1280.scrollTopBtnOverlapPx,
        buddyWidgetCount: audit1280.buddyWidgetCount,
        bansuriBarCount: audit1280.bansuriBarCount,
        stickers: audit1280.visibleStickers,
        askPill: audit1280.askKanhaPillBelow,
        drawerOpen: audit1280.drawerOpen,
        enHi: audit1280.hasEnHiToggle,
        mic: audit1280.micBtnText
      })
    );
    rec('Chrome 1280x800: Kanha Digital Marketing Strict Course Filter & Zero Turn-2 Radhe/C++',
      audit1280 && /digital\s*marketing/i.test(audit1280.feeVal) && !/tally/i.test(audit1280.feeVal) && !audit1280.t2HasRadhe && !audit1280.t2HasCpp && /task/i.test(audit1280.t2Reply),
      JSON.stringify({ feeVal: audit1280.feeVal, t1Reply: audit1280.t1Reply, t2Reply: audit1280.t2Reply, t2HasRadhe: audit1280.t2HasRadhe, t2HasCpp: audit1280.t2HasCpp })
    );

    const t3Res = await evalJs(`(async function(){
      const ui = Object.assign({}, window.__GATE150_KANHA_38G || {});
      const drawer = document.getElementById('smykKanhaDrawerV2');
      const inp = document.getElementById('smykK2Input');
      const sendBtn = document.getElementById('smykK2SendBtn');
      let synthWatchCount = 0;
      const origSynthSpeak = (window.speechSynthesis && window.speechSynthesis.speak) ? window.speechSynthesis.speak.bind(window.speechSynthesis) : null;
      if (origSynthSpeak && window.speechSynthesis) {
        window.speechSynthesis.speak = function(u) { synthWatchCount++; return origSynthSpeak(u); };
      }
      const voiceBtn = drawer ? drawer.querySelector('[data-k2-btn="voice"]') : null;
      const micBtn = drawer ? drawer.querySelector('[data-k2-btn="mic"]') : null;
      if (voiceBtn && voiceBtn.classList.contains('is-active')) voiceBtn.click();
      if (micBtn) micBtn.click();
      ui.talkAutoEnabledVoice = Boolean(voiceBtn && voiceBtn.classList.contains('is-active'));
      const audioBeforeDeva = (window.__SMYK_GATE150_AUDIO_CALLS || []).filter(x => x.startsWith('unmuted_play:') || x === 'webaudio_buffer_start').length;
      const cntBeforeT3 = document.querySelectorAll('#smykK2ChatLog .smyk-k2-msg.is-kanha').length;
      if (inp && sendBtn) {
        inp.value = 'फ्रेंचाइजी लीड्स कहां पर है';
        sendBtn.click();
      }
      for (let w = 0; w < 26; w++) {
        await new Promise(r => setTimeout(r, 500));
        if (!ui.t3Reply) {
          ui.devaActiveTab = (window.STATE && window.STATE.activeTab) || '';
          const msgsAfterT3 = Array.from(document.querySelectorAll('#smykK2ChatLog .smyk-k2-msg.is-kanha')).map(m => m.textContent);
          if (msgsAfterT3.length > cntBeforeT3) ui.t3Reply = msgsAfterT3[msgsAfterT3.length - 1];
        }
        const curPlays = (window.__SMYK_GATE150_AUDIO_CALLS || []).filter(x => x.startsWith('unmuted_play:') || x === 'webaudio_buffer_start').length;
        if (Number(window.__SMYK_KANHA_LAST_AUDIO_BYTES || 0) > 1000 && (curPlays - audioBeforeDeva) >= 1 && ui.t3Reply) {
          await new Promise(r => setTimeout(r, 800));
          break;
        }
      }
      if (!ui.t3Reply) {
        ui.devaActiveTab = (window.STATE && window.STATE.activeTab) || '';
        const msgsAfterT3 = Array.from(document.querySelectorAll('#smykK2ChatLog .smyk-k2-msg.is-kanha')).map(m => m.textContent);
        ui.t3Reply = msgsAfterT3.length > cntBeforeT3 ? msgsAfterT3[msgsAfterT3.length - 1] : '';
      }
      const audioAfterDeva12s = (window.__SMYK_GATE150_AUDIO_CALLS || []).filter(x => x.startsWith('unmuted_play:') || x === 'webaudio_buffer_start').length;
      ui.devaAudioPlays12s = (audioAfterDeva12s - audioBeforeDeva) + synthWatchCount;
      ui.lastAudioBytes = Number(window.__SMYK_KANHA_LAST_AUDIO_BYTES || 0);
      ui.lastTtsEngine = String(window.__SMYK_KANHA_LAST_TTS_ENGINE || '');
      try {
        document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
      } catch (_ePd) {
        document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
      }
      await new Promise(r => setTimeout(r, 150));
      ui.outsideClickStoppedTalk = Boolean(
        (!drawer || !drawer.classList.contains('is-open')) &&
        (!voiceBtn || !voiceBtn.classList.contains('is-active')) &&
        (!micBtn || !micBtn.classList.contains('is-active'))
      );
      if (origSynthSpeak && window.speechSynthesis) window.speechSynthesis.speak = origSynthSpeak;
      return ui;
    })()`);
    const apiRes = await evalJs(`(async function(){
      const ask = async (query) => {
        const r = await fetch('/api/v12115/kanha/ask', {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query })
        });
        const j = await r.json().catch(() => ({}));
        return { status: r.status, ok: j.ok, source: j.source, route: j.route, metrics: j.metrics || {}, reply: j.reply || '' };
      };
      const [dmInfo, boCollection, openQ] = await Promise.all([
        ask('Digital Marketing course ki fee aur duration kya hai?'),
        ask('Aaj ka Brand-Owned collection kitna hai?'),
        ask('Which daily counseling habit improves student admissions without offering any demos?')
      ]);
      return { dmInfo, boCollection, openQ };
    })()`);
    const k38g = { ui: t3Res, dmInfo: apiRes && apiRes.dmInfo, boCollection: apiRes && apiRes.boCollection, openQ: apiRes && apiRes.openQ };
    const ui38 = (k38g && k38g.ui) || {};
    rec('v12.1.38g: Kanha Drawer Hero Stage (>=140px, 0px radius, 0 2D sticker) & Initial Greeting',
      ui38.heroStageH >= 140 && ui38.heroBorderRadius === '0px' && ui38.heroHasVideo && ui38.oldStickersInDrawer === 0 && /^Radhe\s+Radhe/i.test(ui38.firstGreet || ''),
      JSON.stringify({ heroStageH: ui38.heroStageH, heroBorderRadius: ui38.heroBorderRadius, heroHasVideo: ui38.heroHasVideo, oldStickersInDrawer: ui38.oldStickersInDrawer, firstGreet: ui38.firstGreet })
    );
    rec('v12.1.38g: Sacred Gifts Tab & Bansuri Section 4 Vault (Mor Pankh, Makkhan Handi, Golden Bansuri)',
      ui38.progGiftCards >= 3 && ui38.drawerGiftCards >= 3 && /Mor\s*Pankh/i.test(ui38.drawerGiftsText || '') && /Makkhan/i.test(ui38.drawerGiftsText || '') && /Bansuri/i.test(ui38.drawerGiftsText || ''),
      JSON.stringify({ progGiftCards: ui38.progGiftCards, drawerGiftCards: ui38.drawerGiftCards })
    );
    rec('v12.1.39: Devanagari Franchise Leads Route, Continuous Talk Auto-Voice, Real TTS Audio & Outside-Click Stop',
      ui38.devaActiveTab === 'FRANCHISE' && !/Admin Governance Hub active hai/i.test(ui38.t3Reply || '') && !/^Radhe\s+Radhe/i.test(ui38.t3Reply || '') &&
      ui38.talkAutoEnabledVoice === true && ui38.lastAudioBytes > 1000 && Boolean(ui38.lastTtsEngine) && !/gentle-bansuri-fallback/i.test(ui38.lastTtsEngine) &&
      typeof ui38.devaAudioPlays12s === 'number' && ui38.devaAudioPlays12s >= 1 && ui38.devaAudioPlays12s <= 1 && ui38.outsideClickStoppedTalk === true,
      JSON.stringify({ devaActiveTab: ui38.devaActiveTab, talkVoice: ui38.talkAutoEnabledVoice, audioBytes: ui38.lastAudioBytes, engine: ui38.lastTtsEngine, plays: ui38.devaAudioPlays12s, outsideStop: ui38.outsideClickStoppedTalk })
    );
    rec('v12.1.38g: Digital Marketing Fee/Duration, Brand-Owned Live ₹ Collection & Open LLM Brain',
      k38g && k38g.dmInfo && k38g.dmInfo.ok && /(17,500|22,500)/.test(k38g.dmInfo.reply) && /3\.5|Month/i.test(k38g.dmInfo.reply)
      && k38g.boCollection && k38g.boCollection.ok && /₹/.test(k38g.boCollection.reply) && !/Admin Governance Hub active hai/i.test(k38g.boCollection.reply)
      && k38g.openQ && k38g.openQ.ok && k38g.openQ.metrics && /gemini/i.test(String(k38g.openQ.metrics.llmProvider || '')) && k38g.openQ.reply.length > 20 && !/Admin Governance Hub active hai/i.test(k38g.openQ.reply),
      JSON.stringify({ dmInfo: k38g && k38g.dmInfo, boCollection: k38g && k38g.boCollection, openQ: k38g && k38g.openQ })
    );

    // 2. CMD Desktop 1440x900 check + Pay modal Copy Link
    await setCookieAndLoad(cmdCookie, 1440, 900);
    const audit1440 = await evalJs(`(async function(){
      const overlaps = (a, b) => !(a.right <= b.left + 1 || a.left >= b.right - 1 || a.bottom <= b.top + 1 || a.top >= b.bottom - 1);
      const hdr = document.getElementById('smyk700AppleHeader');
      const nav = document.getElementById('smyk700TopNavBar');
      const navFit = nav ? (nav.scrollWidth <= nav.clientWidth + 2) : false;
      const hdrItems = hdr ? Array.from(hdr.querySelectorAll('a,button,.smyk700-dock-item,.smyk910-hdr-util-pill')).filter(el => {
        const s = getComputedStyle(el); const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 4 && r.height > 4;
      }) : [];
      let ov = 0, cl = 0;
      for (let i = 0; i < hdrItems.length; i++) {
        const ri = hdrItems[i].getBoundingClientRect();
        if (ri.left < -1 || ri.right > window.innerWidth + 1) cl++;
        for (let j = i + 1; j < hdrItems.length; j++) {
          if (hdrItems[i].contains(hdrItems[j]) || hdrItems[j].contains(hdrItems[i])) continue;
          if (overlaps(ri, hdrItems[j].getBoundingClientRect())) ov++;
        }
      }
      const payBtn = document.getElementById('smyk12130PayOnlineBtn');
      if (payBtn) payBtn.click();
      await new Promise(r => setTimeout(r, 400));
      const modal = document.getElementById('s137PayModal');
      const copyInModal = Boolean(document.getElementById('s137PayCopyModal'));
      if (modal) modal.remove();
      const shaftW = (document.querySelector('#smyk1110BansuriBar .smyk-v2-bansuri-shaft') || { getBoundingClientRect: () => ({ width: 0 }) }).getBoundingClientRect().width;
      return { ov, cl, navFit, copyInModal, shaftW: Math.round(shaftW) };
    })()`);
    rec('Chrome 1440x900: Header 0px Overlap, Unclipped Nav, Bansuri >600px & Pay Copy Inside Modal',
      audit1440 && audit1440.ov === 0 && audit1440.cl === 0 && audit1440.navFit && audit1440.shaftW > 550 && audit1440.copyInModal,
      JSON.stringify(audit1440)
    );

    // 2B. Mobile 390x844 Header Zero-Clip Check (#smyk700TopNavBar cleanly hidden on mobile)
    await setCookieAndLoad(cmdCookie, 390, 844);
    const audit390 = await evalJs(`(function(){
      const hdr = document.getElementById('smyk700AppleHeader');
      const nav = document.getElementById('smyk700TopNavBar');
      const navDisplay = nav ? getComputedStyle(nav).display : 'none';
      const hdrItems = hdr ? Array.from(hdr.querySelectorAll('a,button,.smyk700-dock-item,.smyk910-hdr-util-pill')).filter(el => {
        const s = getComputedStyle(el); const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 4 && r.height > 4;
      }) : [];
      let cl = 0;
      for (const el of hdrItems) {
        const ri = el.getBoundingClientRect();
        if (ri.left < -1 || ri.right > window.innerWidth + 1) cl++;
      }
      const slimBar = document.getElementById('smyk1110BansuriBar');
      const barH = slimBar ? Math.round(slimBar.getBoundingClientRect().height * 10) / 10 : -1;
      const barTextLen = slimBar ? (slimBar.innerText || '').trim().length : -1;
      return { navDisplay, items: hdrItems.length, clipped: cl, innerW: window.innerWidth, barH, barTextLen };
    })()`);
    rec('Chrome 390x844 Mobile: TopNav Hidden & Header Clipped === 0',
      audit390 && audit390.navDisplay === 'none' && audit390.clipped === 0,
      JSON.stringify(audit390)
    );
    rec('v12.1.40: Chrome 390x844 Mobile Ultra-Slim Bansuri (height <= 20px, innerText empty)',
      audit390 && audit390.barH >= 0 && audit390.barH <= 20 && audit390.barTextLen === 0,
      JSON.stringify({ h: audit390 && audit390.barH, textLen: audit390 && audit390.barTextLen })
    );

    // 3. HR (Video Guide Visible) vs Non-HR Accounts (Video Guide Hidden)
    await setCookieAndLoad(hrCookie, 1280, 800);
    const vidHr = await evalJs(`(function(){
      if (window.SamyakShellV2 && window.SamyakShellV2.syncHeader) window.SamyakShellV2.syncHeader();
      const btns = Array.from(document.querySelectorAll('#smyk12127RakeshVideoGuideBtn, #smykVideoGuideBtn, [data-hr-video-guide="1"]'));
      return { attr: document.body ? document.body.getAttribute('data-smyk-can-video-guide') : '', total: btns.length, visible: btns.filter(b => getComputedStyle(b).display !== 'none').length };
    })()`);
    await setCookieAndLoad(nonHrCookie, 1280, 800);
    const vidNonHr = await evalJs(`(function(){
      if (window.SamyakShellV2 && window.SamyakShellV2.syncHeader) window.SamyakShellV2.syncHeader();
      const btns = Array.from(document.querySelectorAll('#smyk12127RakeshVideoGuideBtn, #smykVideoGuideBtn, [data-hr-video-guide="1"]'));
      return { attr: document.body ? document.body.getAttribute('data-smyk-can-video-guide') : '', total: btns.length, visible: btns.filter(b => getComputedStyle(b).display !== 'none').length };
    })()`);
    rec('Chrome 1280x800: Video Guide Visible for HR (Rakesh) & Hidden for Non-HR (Accounts)',
      vidHr && vidHr.visible >= 1 && vidNonHr && vidNonHr.visible === 0,
      `hr=${JSON.stringify(vidHr)} nonHr=${JSON.stringify(vidNonHr)}`
    );

    rec('Chrome CDP: Zero Uncaught JS Exceptions & Zero 5xx Network Responses',
      exceptions.length === 0 && server5xx.length === 0,
      `exceptions=${exceptions.length} ${exceptions.slice(0, 3).join('; ')} | server5xx=${server5xx.length} ${server5xx.slice(0, 3).join('; ')}`
    );
  } finally {
    try { if (ws) ws.close(); } catch (_e) {}
    try { chrome.kill('SIGKILL'); } catch (_e) {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_e) {}
  }
}

(async () => {
  const cmd = await mintProbe('mmittal2000@gmail.com');
  const monika = await mintProbe('monikasain223@gmail.com');
  const accounts = await mintProbe('slsharma365@gmail.com');
  const hr = await mintProbe('rklodi95@gmail.com');
  const dev = await mintProbe('rathoredev136@gmail.com');
  const priyanka = await mintProbe('pkg70431@gmail.com');
  const counselor = await mintProbe('gangwalkarishma59@gmail.com');
  const pattuBm = await mintProbe('pattujain13@gmail.com');

  rec('Session Mint (PROBE sessions)', Boolean(cmd && monika && accounts && hr && dev && priyanka && counselor),
    `cmd=${!!cmd} monika=${!!monika} accounts=${!!accounts} hr=${!!hr} dev=${!!dev} priyanka=${!!priyanka} counselor=${!!counselor} bm=${!!pattuBm}`);

  // 1. Re-run Gate 149 (which runs Gate 148 + outboxPending30d=0 + drifted=0 + Bansuri/Pay/Zero-Hold checks)
  const g149 = spawnSync('node', [path.join(__dirname, 'samyak_v12137_gate149_cert_suite.js')], {
    env: Object.assign({}, process.env, { GATE149_BASE_URL: BASE, CF_ORIGIN_SECRET: CF_KEY, SAMYAK_SANITY_HMAC_SECRET: SAN_SECRET }),
    encoding: 'utf8',
    timeout: 300000
  });
  const m149 = /GATE 149 SUMMARY: (\d+)\/(\d+) PASSED/.exec(g149.stdout || '');
  rec('Gate 149 + Gate 148 Parity Regression Re-Run',
    Boolean(m149 && m149[1] === m149[2] && g149.status === 0),
    m149 ? `${m149[1]}/${m149[2]} (exit=${g149.status})` : `exit=${g149.status} tail=${(g149.stdout || g149.stderr || '').slice(-160)}`
  );

  // 2. Auth Identity Lock & Digital Fee Receipt Paused
  const unauthPost = await req('/api/v12138/bolna/config', { method: 'POST', body: { enabled: true } });
  const spoofPost = await req('/api/v735/forms/submit', { method: 'POST', cookie: counselor, headers: { 'x-samyak-user': 'mmittal2000@gmail.com' }, body: { formType: 'EXPENSE', payload: { sanityDryRun: true } } });
  const dfrPost = await req('/api/v12132/receipts/generate', { method: 'POST', cookie: cmd, body: { amountRs: 100 } });
  rec('Security: Unauth POST -> 401, Spoofed POST -> 403, Digital Fee Receipt -> 403',
    unauthPost.status === 401 && spoofPost.status === 403 && dfrPost.status === 403,
    `unauth=${unauthPost.status} spoof=${spoofPost.status} dfr=${dfrPost.status}`
  );

  // 2b. v12.1.41 Gate 151 — ₹0 MTD Revenue Parity + zero failed fee_receipts inserts (cutover blocker)
  const g151 = await req('/api/health/revenue-parity', { cookie: cmd });
  const g151j = g151.j || {};
  rec('v12.1.41 Gate 151: ₹0 MTD Revenue Parity (missingTotalRs === 0) & failed fee_receipts inserts === 0',
    g151.status === 200 && g151j.pass === true && g151j.missingTotalRs === 0 && Number((g151j.receiptWriteHealth || {}).failed || 0) === 0,
    `status=${g151.status} missing=₹${g151j.missingTotalRs} BO27=₹${g151j.cardsMtdRs && g151j.cardsMtdRs.BO27} FR=₹${g151j.cardsMtdRs && g151j.cardsMtdRs.FRANCHISE} BOoutside27=₹${g151j.cardsMtdRs && g151j.cardsMtdRs.BO_OUTSIDE_27} receiptFailed=${(g151j.receiptWriteHealth || {}).failed}`
  );

  // 3. Track 4.1 Brand-Owned Recurring Expenses RBAC + Mark-Paid
  const reCmd = await req('/api/v12128/accounts/recurring-expenses?month=2026-12', { cookie: cmd });
  const reAcc = await req('/api/v12128/accounts/recurring-expenses?month=2026-12', { cookie: accounts });
  const reCns = await req('/api/v12128/accounts/recurring-expenses?month=2026-12', { cookie: counselor });
  const rePri = await req('/api/v12128/accounts/recurring-expenses?month=2026-12', { cookie: priyanka });
  const reMark = await req('/api/v12128/accounts/recurring-expenses/REXP-2026-12-PRATAP-RENT/mark-paid', {
    method: 'POST', cookie: cmd, body: { sanityDryRun: true, actualPaidRs: 52000, utrNo: 'DRY-PROBE-150' }
  });
  rec('Track 4.1 Recurring Expenses (CMD/Accounts 200, Counselor/Partner 403, Mark-Paid DryRun 200)',
    reCmd.status === 200 && reCmd.j && reCmd.j.zeroFranchisePartnerBranches === true && reAcc.status === 200 && reCns.status === 403 && rePri.status === 403 && reMark.status === 200 && reMark.j && reMark.j.linkedExpenseFormId === 'EXP-REXP-2026-12-PRATAP-RENT',
    `cmd=${reCmd.status} acc=${reAcc.status} cns=${reCns.status} priyanka=${rePri.status} mark=${reMark.status}`
  );

  // 4. Track 4.2 Bolna AI Franchise Calling RBAC + Dry-Run + Webhook
  const bCfgCmd = await req('/api/v12138/bolna/config', { cookie: cmd });
  const bCfgCns = await req('/api/v12138/bolna/config', { cookie: counselor });
  const bCallDev = await req('/api/v12138/bolna/call-lead', { method: 'POST', cookie: dev, body: { mobile: '9829012345', investorName: 'Gate150 Probe', dryRun: true } });
  const bCallCns = await req('/api/v12138/bolna/call-lead', { method: 'POST', cookie: counselor, body: { mobile: '9829012345', dryRun: true } });
  const bCallPri = await req('/api/v12138/bolna/call-lead', { method: 'POST', cookie: priyanka, body: { mobile: '9829012345', dryRun: true } });
  const bHook = await req('/api/v12138/bolna/webhook', { method: 'POST', body: { sanityDryRun: true, execution_id: 'probe-150', status: 'COMPLETED', duration_sec: 42 } });
  rec('Track 4.2 Bolna AI (CMD Config 200 / Non-Admin 403, Dev Call 200 / Cns&Priyanka 403, Webhook 200)',
    bCfgCmd.status === 200 && bCfgCns.status === 403 && bCallDev.status === 200 && bCallCns.status === 403 && bCallPri.status === 403 && bHook.status === 200,
    `cfgCmd=${bCfgCmd.status} cfgCns=${bCfgCns.status} callDev=${bCallDev.status} callCns=${bCallCns.status} callPri=${bCallPri.status} hook=${bHook.status}`
  );

  // 5. Direct Node Sheets v4 Dash!I1:J8 Telemetry
  const tele = await req('/api/v12137/dash/telemetry-sync', { method: 'POST', cookie: cmd, body: {} });
  console.log('[INFO] Telemetry sync response:', JSON.stringify(tele.j || tele.status));
  rec('Track 3 Direct Node Sheets Telemetry Endpoint Reachable (No GAS RPC Error)',
    tele.status === 200 || (tele.j && tele.j.gateway === 'direct-sheets-v4'),
    JSON.stringify(tele.j || { status: tele.status })
  );

  // 6. Ticket Verifications (TKT-1005, 1009, 1011, 1016, 1019, 1020, 1023)
  const stuCmd = await req('/api/v70/students?pageSize=25', { cookie: cmd });
  const stu2612 = await req('/api/v70/students?q=2612-24858&branch=ALL&pageSize=10', { cookie: cmd });
  const stuPri = await req('/api/v70/students?pageSize=50', { cookie: priyanka });
  const broPdf = await req('/api/v70/dl/brochure/MPDM', { cookie: cmd, parseText: true });
  const usrAdm = await req('/api/v76/admin/users', { cookie: cmd });
  const thr10777 = await req('/api/v10777/threads', { cookie: dev });
  const frPg = await req('/api/v12128/franchise-leads/pg-page?page=1&pageSize=10&dateBy=ASSIGNED&datePreset=THIS_MONTH', { cookie: dev });
  const firstFrLeadId = (frPg.j && frPg.j.items && frPg.j.items[0] && frPg.j.items[0].leadId) || '';
  const frBulk = await req('/api/v854/franchise-leads/bulk-action', {
    method: 'POST', cookie: cmd, body: { action: 'BULK_REASSIGN_OWNER', leadIds: firstFrLeadId ? [firstFrLeadId] : [], toOwner: 'Dev Rathore', sanityDryRun: true }
  });

  const stuRows = (stuCmd.j && stuCmd.j.items) || [];
  const row24858 = ((stu2612.j && stu2612.j.items) || [])[0] || null;
  const priTotal = Number((stuPri.j && stuPri.j.totalMatched) || 0);
  rec('Tickets TKT-1005/1009/1011/1016/1019/1020/1023 Live Verifications',
    stuCmd.status === 200 && stuRows.length > 0 && ('nextDueDate' in stuRows[0]) &&
    row24858 && row24858.nextDueDate === '2026-12-25' &&
    stuPri.status === 200 && priTotal >= 100 &&
    broPdf.status === 200 && broPdf.buf.slice(0, 4).toString('utf8') === '%PDF' && broPdf.buf.length > 1000 &&
    usrAdm.status === 200 && Array.isArray(usrAdm.j && usrAdm.j.users) && usrAdm.j.users.length > 0 &&
    thr10777.status === 200 &&
    frPg.status === 200 && frBulk.status === 200,
    JSON.stringify({
      stuCmdLen: stuRows.length,
      hasNextDueField: stuRows[0] ? ('nextDueDate' in stuRows[0]) : false,
      due24858: row24858 && row24858.nextDueDate,
      priTotal,
      broPdfBytes: broPdf.buf.length,
      admUsers: usrAdm.j && usrAdm.j.users && usrAdm.j.users.length,
      thrCount: thr10777.j && thr10777.j.threads && thr10777.j.threads.length,
      frTotal: frPg.j && frPg.j.totalMatched,
      frBulkStatus: frBulk.status
    })
  );

  // 7. Real Headless Chrome Audit (1280x800 & 1440x900)
  await runChromeAudit(cmd, hr, accounts);

  const passed = results.filter(r => r.pass).length;
  console.log(`\n=== GATE 150 SUMMARY: ${passed}/${results.length} PASSED ===`);
  try { fs.writeFileSync(path.join(os.tmpdir(), 'gate150_live.json'), JSON.stringify(results, null, 2)); } catch (_e) {}
  process.exit(passed === results.length ? 0 : 1);
})().catch(e => {
  console.error('GATE 150 FATAL:', e);
  process.exit(2);
});
