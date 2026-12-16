'use strict';
/* Minimal Chrome DevTools Protocol driver for headless UI gates (no npm dependency; Node >= 22 global WebSocket).
 * openPage({ width, height }) → { ev(expr), send(method, params), on(method, fn), errors[], navigate(url), close() } */
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const CHROME_CANDIDATES = [
  process.env.CHROME_BIN,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'
].filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() { return CHROME_CANDIDATES.find((p) => { try { return fs.statSync(p).isFile(); } catch (_e) { return false; } }) || ''; }

async function openPage({ width = 1440, height = 900 } = {}) {
  const bin = findChrome();
  if (!bin) throw new Error('CHROME_NOT_FOUND');
  const port = 9600 + Math.floor(Math.random() * 300);
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'smyk-ui-gate-'));
  const chrome = spawn(bin, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--disable-extensions', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let target = null;
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(250);
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'); } catch (_e) { /* not up yet */ }
  }
  if (!target) { chrome.kill('SIGKILL'); throw new Error('CHROME_DEVTOOLS_UNREACHABLE'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener('open', r, { once: true }); ws.addEventListener('error', j, { once: true }); });
  let id = 0;
  const pending = new Map();
  const errors = [];
  const listeners = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method && listeners.has(m.method)) for (const fn of listeners.get(m.method)) { try { fn(m.params || {}); } catch (_eL) { /* listener error */ } }
    if (m.method === 'Runtime.exceptionThrown') {
      const d = m.params.exceptionDetails || {};
      errors.push(String((d.exception || {}).description || d.text || 'exception').replace(/https?:\/\/[^ )]*portal-cdn\/v260\//g, '').replace(/\?[^:)]*:/g, ':').split('\n').slice(0, 3).join(' | ').slice(0, 300));
    }
  });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.result && r.result.exceptionDetails) return { __evalError: String((r.result.exceptionDetails.exception || {}).description || r.result.exceptionDetails.text).slice(0, 300) };
    return r.result && r.result.result ? r.result.result.value : undefined;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  return {
    ev, send, errors,
    on(method, fn) { if (!listeners.has(method)) listeners.set(method, []); listeners.get(method).push(fn); },
    navigate: (url) => send('Page.navigate', { url }),
    async close() {
      try { ws.close(); } catch (_e) { /* closed */ }
      chrome.kill('SIGKILL');
      await sleep(300);
      try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 }); } catch (_e) { /* best effort */ }
    }
  };
}

module.exports = { openPage, findChrome, sleep };
