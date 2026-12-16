'use strict';
/* v12.1.54 (Gate 173) — first-load boot metrics in headless Chrome (CDP, no npm dependency).
 * measureBoot({ base, cookie, width, height, throttle, warm }) →
 *   { htmlScriptTags, htmlStylesheets, scripts, stylesheets, jsKB, cssKB, totalKB, dclMs, loadMs, interactiveMs, errors, urls }
 * - scripts / stylesheets: JS / CSS files the browser fetched from navigation start until the portal is interactive (+1 s settle)
 * - jsKB / cssKB: bytes on the wire (compressed) for those files
 * - interactiveMs: first moment the portal is usable (nav + bootstrap + rendered page + shell), sampled every 25 ms in-page
 * - throttle: { latencyMs, downKbps } applies Chrome network emulation (cold cache unless warm: true) */
const { openPage, sleep } = require('./headless_chrome_v12153');

const READY_PROBE = `(() => {
  const t0 = performance.now();
  const ok = () => {
    try {
      const st = document.getElementById('smyk700AppleOsStage');
      const shell = window.innerWidth < 1024 || document.querySelector('#smyk12153Sidebar .smyk12153-sb-item') || document.querySelector('#smyk700TopNavBar .smyk700-dock-item');
      return Boolean(window.navV700 && window.STATE && window.STATE.bootstrap && st && st.children.length && st.textContent.trim().length > 40 && shell);
    } catch (_e) { return false; }
  };
  const iv = setInterval(() => { if (ok()) { window.__smykReadyAtV12154 = performance.now(); clearInterval(iv); } else if (performance.now() - t0 > 60000) clearInterval(iv); }, 25);
})();`;

async function measureBoot({ base, cookie, width = 1440, height = 900, throttle = null, warm = false, path = '/' }) {
  const p = await openPage({ width, height });
  const reqs = new Map();
  try {
    await p.send('Network.enable', { maxTotalBufferSize: 100000000 });
    if (cookie) await p.send('Network.setCookie', { name: cookie.name, value: cookie.value, url: base + '/' });
    if (throttle) await p.send('Network.emulateNetworkConditions', { offline: false, latency: throttle.latencyMs, downloadThroughput: Math.round(throttle.downKbps * 1000 / 8), uploadThroughput: Math.round(throttle.downKbps * 1000 / 8 / 3) });
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: READY_PROBE });
    if (warm) {
      await p.navigate(base + path);
      await waitReady(p);
      await sleep(1500);
    } else {
      await p.send('Network.setCacheDisabled', { cacheDisabled: true });
    }
    let navStart = 0;
    p.on('Network.requestWillBeSent', (e) => { if (!navStart && e.type === 'Document') navStart = e.timestamp; reqs.set(e.requestId, { url: e.request.url, type: e.type, t: e.timestamp, bytes: 0, done: false, cached: false }); });
    p.on('Network.requestServedFromCache', (e) => { const r = reqs.get(e.requestId); if (r) r.cached = true; });
    p.on('Network.responseReceived', (e) => { const r = reqs.get(e.requestId); if (r) { r.type = e.type || r.type; r.status = e.response.status; r.mime = e.response.mimeType; r.enc = (e.response.headers['content-encoding'] || e.response.headers['Content-Encoding'] || ''); r.cc = (e.response.headers['cache-control'] || e.response.headers['Cache-Control'] || ''); if (e.response.fromDiskCache || e.response.fromMemoryCache) r.cached = true; } });
    p.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) { r.bytes = e.encodedDataLength; r.done = true; } });
    p.errors.length = 0;
    await p.navigate(base + path + (path.includes('?') ? '&' : '?') + 'perf=' + Date.now());
    const ready = await waitReady(p);
    await sleep(1000);
    const t = await p.ev(`(() => { const n = performance.getEntriesByType('navigation')[0] || {}; return { dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), ready: Math.round(window.__smykReadyAtV12154 || 0), tags: document.querySelectorAll('script[src]').length, htmlTags: (window.__smykHtmlScriptTagsV12154 || 0) }; })()`);
    const html = await p.ev(`fetch(location.href, { credentials: 'include' }).then(r => r.text()).then(h => ({ s: (h.match(/<script[^>]+src=/g) || []).length, c: (h.match(/<link[^>]+rel="stylesheet"/g) || []).length }))`);
    const list = Array.from(reqs.values());
    const isJs = (r) => r.type === 'Script' || /javascript/.test(r.mime || '') || /\.js(\?|$)/.test(r.url);
    const isCss = (r) => r.type === 'Stylesheet' || /text\/css/.test(r.mime || '') || /\.css(\?|$)/.test(r.url);
    const js = list.filter((r) => isJs(r) && r.status !== 0 && !/\/__/.test(r.url));
    const css = list.filter((r) => isCss(r) && r.status !== 0);
    const kb = (arr) => Math.round(arr.reduce((a, r) => a + (r.bytes || 0), 0) / 102.4) / 10;
    return {
      ready: Boolean(ready),
      htmlScriptTags: html && html.s, htmlStylesheets: html && html.c,
      scripts: js.length, stylesheets: css.length,
      jsKB: kb(js), cssKB: kb(css), totalKB: kb(list),
      dclMs: t.dcl, loadMs: t.load, interactiveMs: t.ready,
      errors: p.errors.slice(),
      urls: { js: js.map((r) => ({ u: r.url.replace(base, ''), kb: Math.round((r.bytes || 0) / 102.4) / 10, enc: r.enc, cc: r.cc, cached: r.cached })), css: css.map((r) => ({ u: r.url.replace(base, ''), kb: Math.round((r.bytes || 0) / 102.4) / 10, enc: r.enc, cc: r.cc, cached: r.cached })) }
    };
  } finally {
    await p.close();
  }
}

async function waitReady(p) {
  for (let i = 0; i < 240; i++) {
    await sleep(250);
    if (await p.ev('Boolean(window.__smykReadyAtV12154)') === true) return true;
  }
  return false;
}

module.exports = { measureBoot };
