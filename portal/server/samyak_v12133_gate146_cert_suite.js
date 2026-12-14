#!/usr/bin/env node
'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v12.1.33 GATE 146 REAL-BROWSER CHROME CDP CERT SUITE
 * ============================================================================
 * Verifies ALL 5 P0s (both local & live):
 *  1. P0-1 API & Cache Isolation:
 *     - Unauthenticated /api/auth/me, /api/bootstrap, /api/v70/bootstrap, /api/v73/auth/whoami -> 401 + ZERO CMD data
 *     - Cache-Control: private, no-store, no-cache, must-revalidate + Vary: Cookie, Authorization + COOP
 *  2. P0-1 Real Chrome CDP Incognito Load (0 cookies):
 *     - 0 occurrences of "Manish Mittal", "mmittal2000@gmail.com", "CMD's Stuff", "5,87,840" in DOM
 *     - Opaque Login Wall visible, click-outside does NOT dismiss it
 *  3. P0-1 Real Chrome CDP Non-CMD Staff Login + Sign Out:
 *     - Login as Monika (monikasain223@gmail.com, Sub-Admin) via HttpOnly cookie -> NO modal loop,
 *       loads ONLY her role (NOT Manish Mittal), Sign Out button clears cookies/storage & restores Login Wall
 *  4. P0-2 Digital Fee Receipt Disabled:
 *     - /api/v12132/receipts/generate, /api/v12132/receipts/render/*, /verify-receipt/* -> HTTP 403
 *     - Zero v12132 receipt triggers visible in DOM
 *  5. P0-4 Adobe Scan PDF Safe-Check & Auto-Sanitization (pdf-lib):
 *     - Real PDF containing /OpenAction + /JS + /AA uploaded as "Adobe Scan 14 Dec 2026 (1).pdf" -> HTTP 200 auto-sanitized
 *  6. P0-3 EXP-557012-497 Sheet Sync & Outbox Reconciler:
 *     - On live: EXP-557012-497 confirmed SYNCED with sheet_tab="Exp" and sheet_row_num > 1
 * ============================================================================
 */

const { spawn } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { PDFDocument, PDFName, PDFString } = require('pdf-lib');

const BASE_URL = (process.env.GATE146_BASE_URL || 'http://127.0.0.1:18136').replace(/\/+$/, '');
const CF_KEY = process.env.CF_ORIGIN_SECRET || '';
const SANITY_SECRET = process.env.SAMYAK_SANITY_HMAC_SECRET || 'smyk_v540_local_sandbox_sanity_hmac_key_77889900aabbccddeeff';
const IS_LIVE = process.env.GATE146_LIVE === '1' || BASE_URL.includes('.run.app') || BASE_URL.includes('samyakinfotech.com');
const CHROME_BIN = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CDP_PORT = Number(process.env.GATE146_CDP_PORT || 19246);

const results = [];
function record(name, pass, detail) {
  results.push({ name, pass: Boolean(pass), detail: String(detail || '') });
  console.log(`${pass ? '  [PASS]' : '  [FAIL]'} ${name} — ${detail || ''}`);
}

function makeSanityHmac(email) {
  const bucket = Math.floor(Date.now() / 60000);
  const canon = String(email || '').trim().toLowerCase();
  const sig = crypto.createHmac('sha256', SANITY_SECRET).update(`${canon}:${bucket}`).digest('hex');
  return `SANITY_HMAC_V540:${bucket}:${sig}`;
}

async function rawFetch(urlPath, opts = {}) {
  const headers = Object.assign({}, opts.headers || {});
  if (CF_KEY && opts.skipOriginKey !== true) headers['X-Samyak-Origin-Key'] = CF_KEY;
  if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const r = await fetch(`${BASE_URL}${urlPath}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : undefined
  });
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch (_e) {}
  return { status: r.status, ok: r.ok, headers: r.headers, json, text };
}

async function buildAdobeScanTestPdfDataUrl() {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  page.drawText('Adobe Scan 14 Dec 2026 (1) - Samyak Computer Classes Fee Receipt', { x: 40, y: 760, size: 12 });
  // Inject real /OpenAction, /JS, and /AA entries to prove structural auto-sanitization!
  const jsAction = doc.context.obj({ S: PDFName.of('JavaScript'), JS: PDFString.of('app.alert("test");') });
  const jsActionRef = doc.context.register(jsAction);
  doc.catalog.dict.set(PDFName.of('OpenAction'), jsActionRef);
  doc.catalog.dict.set(PDFName.of('AA'), doc.context.obj({ O: jsActionRef }));
  const bytes = await doc.save({ useObjectStreams: false });
  return 'data:application/pdf;base64,' + Buffer.from(bytes).toString('base64');
}

async function runApiChecks() {
  // 1. P0-1: Unauthenticated endpoints MUST return 401 + ZERO CMD/Manish data + strict cache headers
  const [rootR, meR, bootR, bootV70R, whoR] = await Promise.all([
    rawFetch('/', { headers: { 'Sec-Fetch-Mode': 'navigate' } }),
    rawFetch('/api/auth/me', { headers: { 'Sec-Fetch-Mode': 'cors' } }),
    rawFetch('/api/bootstrap', { headers: { 'Sec-Fetch-Mode': 'cors' } }),
    rawFetch('/api/v70/bootstrap', { headers: { 'Sec-Fetch-Mode': 'cors' } }),
    rawFetch('/api/v73/auth/whoami', { method: 'POST', headers: { 'Sec-Fetch-Mode': 'cors' }, body: { sessionToken: '', storedEmail: '' } })
  ]);

  const unauthBlob = [meR.text, bootR.text, bootV70R.text, whoR.text].join('\n');
  const leakFound = /Manish Mittal|mmittal2000@gmail\.com|CMD's Stuff|5,87,840/i.test(unauthBlob);
  const all401 = meR.status === 401 && bootR.status === 401 && bootV70R.status === 401 && whoR.status === 401
    && meR.json && meR.json.authenticated === false && meR.json.user === null
    && bootR.json && bootR.json.authenticated === false && bootR.json.user === null;
  record(
    'P0-1 API: Unauthenticated /api/auth/me, /api/bootstrap, /api/v70/bootstrap, /api/v73/auth/whoami -> 401 & ZERO CMD leak',
    all401 && !leakFound,
    `me=${meR.status}, boot=${bootR.status}, v70boot=${bootV70R.status}, whoami=${whoR.status}, leakFound=${leakFound}`
  );

  // 2. P0-1: Cache Isolation & COOP headers on / and /api/auth/me
  const rootCc = String(rootR.headers.get('cache-control') || '').toLowerCase();
  const rootVary = String(rootR.headers.get('vary') || '').toLowerCase();
  const rootCoop = String(rootR.headers.get('cross-origin-opener-policy') || '').toLowerCase();
  const meCc = String(meR.headers.get('cache-control') || '').toLowerCase();
  const meVary = String(meR.headers.get('vary') || '').toLowerCase();
  const cacheOk = rootCc.includes('private') && rootCc.includes('no-store') && rootCc.includes('no-cache') && rootCc.includes('must-revalidate')
    && rootVary.includes('cookie') && rootVary.includes('authorization')
    && rootCoop === 'same-origin-allow-popups'
    && meCc.includes('private') && meCc.includes('no-store')
    && meVary.includes('cookie') && meVary.includes('authorization');
  record(
    'P0-1 Headers: Cache-Control private/no-store + Vary Cookie,Authorization + COOP same-origin-allow-popups',
    cacheOk,
    `rootCC="${rootCc}" vary="${rootVary}" coop="${rootCoop}"`
  );

  // 3. P0-1: Non-CMD Login + /api/auth/me + /api/bootstrap + Logout cookie clearing
  const staffEm = 'monikasain223@gmail.com';
  const gateLoginR = await rawFetch('/api/auth/gate-session', {
    method: 'POST',
    headers: { 'x-samyak-sanity-token': makeSanityHmac(staffEm) },
    body: { email: staffEm }
  });
  const setCookies = gateLoginR.headers.getSetCookie ? gateLoginR.headers.getSetCookie() : [gateLoginR.headers.get('set-cookie') || ''];
  const sidCookie = setCookies.find(c => /^samyak_sid=/.test(c)) || '';
  const cookiePair = sidCookie.split(';')[0];
  const hasHttpOnly = /HttpOnly/i.test(sidCookie);
  const meLoggedR = await rawFetch('/api/auth/me', { headers: { Cookie: cookiePair, 'Sec-Fetch-Mode': 'cors' } });
  const bootLoggedR = await rawFetch('/api/bootstrap', { headers: { Cookie: cookiePair, 'Sec-Fetch-Mode': 'cors' } });
  const logoutR = await rawFetch('/api/auth/logout', { method: 'POST', headers: { Cookie: cookiePair, 'Sec-Fetch-Mode': 'cors' } });
  const meAfterLoR = await rawFetch('/api/auth/me', { headers: { Cookie: cookiePair, 'Sec-Fetch-Mode': 'cors' } });

  const nonCmdAuthOk = gateLoginR.status === 200 && Boolean(cookiePair) && hasHttpOnly
    && meLoggedR.status === 200 && meLoggedR.json && meLoggedR.json.authenticated === true
    && meLoggedR.json.user && meLoggedR.json.user.email === staffEm && meLoggedR.json.user.isCmd === false
    && bootLoggedR.status === 200 && bootLoggedR.json && bootLoggedR.json.viewer && bootLoggedR.json.viewer.email === staffEm
    && logoutR.status === 200 && logoutR.json && logoutR.json.loggedOut === true
    && meAfterLoR.status === 401;
  record(
    'P0-1 API: Non-CMD HttpOnly Cookie Session (Monika) + /api/auth/me + /api/bootstrap + /api/auth/logout revocation',
    nonCmdAuthOk,
    `login=${gateLoginR.status}, httpOnly=${hasHttpOnly}, me=${meLoggedR.json && meLoggedR.json.user && meLoggedR.json.user.email}, bootViewer=${bootLoggedR.json && bootLoggedR.json.viewer && bootLoggedR.json.viewer.email}, afterLogout=${meAfterLoR.status}`
  );

  // 4. P0-2: Digital Fee Receipt endpoints strictly 403 disabled
  const [rcptGenR, rcptRenR, rcptVerR] = await Promise.all([
    rawFetch('/api/v12132/receipts/generate', { method: 'POST', body: { studentName: 'Test', amountRs: 1000, sanityDryRun: true } }),
    rawFetch('/api/v12132/receipts/render/SMYK-RCPT-2026-TEST?preview=1'),
    rawFetch('/verify-receipt/SMYK-RCPT-2026-TEST')
  ]);
  const rcpt403Ok = rcptGenR.status === 403 && rcptRenR.status === 403 && rcptVerR.status === 403
    && /paused by CMD/i.test(rcptGenR.text) && /paused by CMD/i.test(rcptRenR.text) && /paused by CMD/i.test(rcptVerR.text);
  record(
    'P0-2 API: Digital Fee Receipt generate/render/verify strictly paused (HTTP 403)',
    rcpt403Ok,
    `generate=${rcptGenR.status}, render=${rcptRenR.status}, verify=${rcptVerR.status}`
  );

  // 5. P0-4: Adobe Scan PDF Safe-Check & Auto-Sanitization (strips /OpenAction, /JS, /AA -> HTTP 200)
  const adobePdfDataUrl = await buildAdobeScanTestPdfDataUrl();
  const pdfR = await rawFetch('/api/v12133/pdf/safe-check', {
    method: 'POST',
    body: { fileName: 'Adobe Scan 14 Dec 2026 (1).pdf', dataUrl: adobePdfDataUrl }
  });
  const pdfOk = pdfR.status === 200 && pdfR.json && pdfR.json.ok === true && pdfR.json.safeCheckPassed === true
    && pdfR.json.wasSanitized === true && Array.isArray(pdfR.json.strippedKeys) && pdfR.json.strippedKeys.length > 0;
  record(
    'P0-4 API: Adobe Scan PDF Safe-Check Auto-Sanitizes /OpenAction,/JS,/AA -> HTTP 200',
    pdfOk,
    `status=${pdfR.status}, sanitized=${pdfR.json && pdfR.json.wasSanitized}, stripped=${JSON.stringify(pdfR.json && pdfR.json.strippedKeys)}`
  );

  // 6. P0-3: EXP-557012-497 Sheet Sync Audit
  const cmdEm = 'mmittal2000@gmail.com';
  const cmdLoginR = await rawFetch('/api/auth/gate-session', {
    method: 'POST',
    headers: { 'x-samyak-sanity-token': makeSanityHmac(cmdEm) },
    body: { email: cmdEm }
  });
  const cmdCookie = ((cmdLoginR.headers.getSetCookie ? cmdLoginR.headers.getSetCookie() : [cmdLoginR.headers.get('set-cookie') || '']).find(c => /^samyak_sid=/.test(c)) || '').split(';')[0];
  const expAuditR = await rawFetch('/api/v12133/expenses/sync-audit', { headers: { Cookie: cmdCookie } });
  const expRow = expAuditR.json && expAuditR.json.exp557012;
  const expOk = IS_LIVE
    ? Boolean(expAuditR.status === 200 && expRow && String(expRow.sheet_sync_status).toUpperCase() === 'SYNCED' && Number(expRow.sheet_row_num || 0) > 1)
    : Boolean(expAuditR.status === 200 && expAuditR.json && expAuditR.json.ok === true);
  record(
    'P0-3 API: EXP-557012-497 Expense Sheet Sync Audit & Outbox Reconciler',
    expOk,
    `status=${expAuditR.status}, exp557012=${JSON.stringify(expRow || expAuditR.json && expAuditR.json.telemetry && expAuditR.json.telemetry.exp557012Status)}`
  );
}

async function runChromeCdpChecks() {
  if (!fs.existsSync(CHROME_BIN)) {
    record('Chrome CDP Gate 146', false, `Chrome binary not found at ${CHROME_BIN}`);
    return;
  }
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'smyk-gate146-'));
  const chrome = spawn(CHROME_BIN, [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--window-size=1440,900',
    'about:blank'
  ], { stdio: 'ignore' });

  let ws = null;
  try {
    let wsUrl = '';
    for (let i = 0; i < 40; i++) {
      await new Promise(r => setTimeout(r, 200));
      try {
        const tabs = await fetch(`http://127.0.0.1:${CDP_PORT}/json`).then(r => r.json());
        const pageTab = Array.isArray(tabs) && tabs.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (pageTab) { wsUrl = pageTab.webSocketDebuggerUrl; break; }
      } catch (_e) {}
    }
    if (!wsUrl) throw new Error('Chrome CDP debugger URL did not come up');

    const WebSocketImpl = typeof WebSocket !== 'undefined' ? WebSocket : require('ws');
    ws = new WebSocketImpl(wsUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener ? ws.addEventListener('open', resolve) : ws.on('open', resolve);
      ws.addEventListener ? ws.addEventListener('error', reject) : ws.on('error', reject);
    });

    let msgId = 0;
    const pending = new Map();
    const onMsg = (ev) => {
      const data = typeof ev === 'string' ? ev : (ev.data ? String(ev.data) : ev.toString());
      const m = JSON.parse(data);
      if (m.id && pending.has(m.id)) {
        const { resolve, reject } = pending.get(m.id);
        pending.delete(m.id);
        if (m.error) reject(new Error(m.error.message || JSON.stringify(m.error)));
        else resolve(m.result);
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
      if (r && r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'JS eval error');
      return r && r.result ? r.result.value : undefined;
    };

    await cdp('Network.enable');
    await cdp('Page.enable');
    await cdp('Runtime.enable');
    if (CF_KEY) {
      await cdp('Network.setExtraHTTPHeaders', { headers: { 'X-Samyak-Origin-Key': CF_KEY } });
    }

    // --- TEST A: Incognito 0-cookie load -> Hard-Blank Login Wall, 0 CMD leaks, no click-outside dismiss ---
    await cdp('Page.navigate', { url: `${BASE_URL}/` });
    await new Promise(r => setTimeout(r, 4200));

    const incog = await evalJs(`(function(){
      const modal = document.getElementById('smyk710AuthModal');
      const rect = modal ? modal.getBoundingClientRect() : null;
      const bodyTxt = (document.body && document.body.innerText) || '';
      const hdrTxt = (document.getElementById('smyk700AppleHeader') && document.getElementById('smyk700AppleHeader').innerText) || '';
      const stgTxt = (document.getElementById('smyk700AppleOsStage') && document.getElementById('smyk700AppleOsStage').innerText) || '';
      const authState = document.body ? document.body.getAttribute('data-smyk-auth-state') : '';
      // Click outside modal card (top-left corner) to verify ZERO dismiss-to-reveal!
      if (modal) {
        modal.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 5, clientY: 5 }));
      }
      const modalStillThere = Boolean(document.getElementById('smyk710AuthModal') && getComputedStyle(document.getElementById('smyk710AuthModal')).display !== 'none');
      return {
        authState,
        modalVisible: Boolean(modal && rect && rect.width > 300 && rect.height > 300),
        mandatoryAttr: modal ? modal.getAttribute('data-mandatory-login-wall') : '',
        modalStillThereAfterOutsideClick: modalStillThere,
        hasGoogleBtn: Boolean(document.getElementById('smyk12133GoogleSsoBtn')),
        hasOtpInput: Boolean(document.getElementById('smyk710OtpEmailIn')),
        hasLogo: Boolean(modal && modal.querySelector('img[src*="Samyak_Official_Logo_Banner"]')),
        hasManish: /Manish Mittal/i.test(bodyTxt),
        hasCmdEmail: /mmittal2000@gmail\.com/i.test(bodyTxt),
        hasCmdStuff: /CMD's Stuff/i.test(bodyTxt),
        has587840: /5,87,840/.test(bodyTxt),
        hdrEmpty: hdrTxt.trim().length === 0,
        stgEmpty: stgTxt.trim().length === 0
      };
    })()`);

    const incogOk = Boolean(
      incog && incog.authState === 'unauthenticated' && incog.modalVisible && incog.mandatoryAttr === '1'
      && incog.modalStillThereAfterOutsideClick && incog.hasGoogleBtn && incog.hasOtpInput && incog.hasLogo
      && !incog.hasManish && !incog.hasCmdEmail && !incog.hasCmdStuff && !incog.has587840
      && incog.hdrEmpty && incog.stgEmpty
    );
    record(
      'P0-1 Chrome CDP: Incognito 0-Cookie Load -> Opaque Login Wall, 0 CMD/Manish Leaks, No Dismiss-to-Reveal',
      incogOk,
      JSON.stringify(incog)
    );

    // --- TEST B: Non-CMD Login (Monika) -> Zero Modal Loop, Loads ONLY Monika (NOT Manish Mittal), Sign Out resets ---
    const staffEm = 'monikasain223@gmail.com';
    const sanityTok = makeSanityHmac(staffEm);
    await evalJs(`(async function(){
      await fetch('/api/auth/gate-session', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'x-samyak-sanity-token': ${JSON.stringify(sanityTok)} },
        body: JSON.stringify({ email: ${JSON.stringify(staffEm)} })
      });
    })()`);

    await cdp('Page.navigate', { url: `${BASE_URL}/` });
    await new Promise(r => setTimeout(r, 4200));

    const loggedIn = await evalJs(`(function(){
      const authState = document.body ? document.body.getAttribute('data-smyk-auth-state') : '';
      const modalOpen = Boolean(document.getElementById('smyk710AuthModal'));
      const profBtn = document.getElementById('smyk1131ProfileBtn');
      const profTxt = profBtn ? profBtn.innerText : '';
      const profTitle = profBtn ? profBtn.getAttribute('title') : '';
      const hdrTxt = (document.getElementById('smyk700AppleHeader') && document.getElementById('smyk700AppleHeader').innerText) || '';
      const st = window.STATE || {};
      const receiptBtns = document.querySelectorAll('[data-v12132-receipt-btn], a[href*="/api/v12132/receipts/render/"]').length;
      return {
        authState,
        modalOpen,
        profTxt,
        profTitle,
        stateEmail: st.realEmail || st.email || '',
        isCmd: Boolean(st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.isCmd),
        hasManishInHdr: /Manish Mittal|mmittal2000@gmail\.com/i.test(hdrTxt + ' ' + profTitle),
        receiptBtns
      };
    })()`);

    const loggedOk = Boolean(
      loggedIn && loggedIn.authState === 'authenticated' && !loggedIn.modalOpen
      && loggedIn.stateEmail === staffEm && !loggedIn.isCmd && !loggedIn.hasManishInHdr
      && loggedIn.receiptBtns === 0
    );
    record(
      'P0-1 & P0-2 Chrome CDP: Non-CMD Login (Monika) -> No Modal Loop, Own Role Only, 0 Receipt Buttons',
      loggedOk,
      JSON.stringify(loggedIn)
    );

    // Click profile button -> click Sign Out / Switch Account
    const afterSignOut = await evalJs(`(async function(){
      const pBtn = document.getElementById('smyk1131ProfileBtn');
      if (pBtn) pBtn.click();
      await new Promise(r => setTimeout(r, 250));
      const soBtn = document.getElementById('smyk12133SignOutBtn');
      const hadSignOutBtn = Boolean(soBtn);
      if (soBtn) soBtn.click();
      await new Promise(r => setTimeout(r, 800));
      const meCheck = await fetch('/api/auth/me', { credentials: 'include' }).then(r => r.status);
      return {
        hadSignOutBtn,
        authState: document.body ? document.body.getAttribute('data-smyk-auth-state') : '',
        loginWallVisible: Boolean(document.getElementById('smyk710AuthModal') && document.getElementById('smyk710AuthModal').getAttribute('data-mandatory-login-wall') === '1'),
        lsLength: window.localStorage.length,
        meStatusAfterSignOut: meCheck
      };
    })()`);

    const signOutOk = Boolean(
      afterSignOut && afterSignOut.hadSignOutBtn && afterSignOut.authState === 'unauthenticated'
      && afterSignOut.loginWallVisible && afterSignOut.lsLength === 0 && afterSignOut.meStatusAfterSignOut === 401
    );
    record(
      'P0-1 Chrome CDP: Profile Drawer Sign Out Clears Cookies & Storage & Restores Login Wall',
      signOutOk,
      JSON.stringify(afterSignOut)
    );
  } finally {
    try { if (ws) ws.close(); } catch (_e) {}
    try { chrome.kill('SIGKILL'); } catch (_e) {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_e) {}
  }
}

(async () => {
  console.log(`\n=== SAMYAK PORTAL v12.1.33 GATE 146 CERT SUITE (${IS_LIVE ? 'LIVE' : 'LOCAL'}: ${BASE_URL}) ===`);
  await runApiChecks();
  await runChromeCdpChecks();
  const passed = results.filter(r => r.pass).length;
  const failed = results.filter(r => !r.pass);
  console.log(`\nGate 146 Summary: ${passed}/${results.length} PASS`);
  if (failed.length > 0) {
    console.error('FAILED CHECKS:', failed.map(f => f.name));
    process.exit(1);
  }
  process.exit(0);
})().catch((err) => {
  console.error('Gate 146 fatal error:', err);
  process.exit(1);
});
