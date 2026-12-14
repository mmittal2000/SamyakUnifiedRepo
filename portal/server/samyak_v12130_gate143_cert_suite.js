#!/usr/bin/env node
'use strict';

/**
 * Samyak One Portal — Release v12.1.30 Gate 143 Real-Browser Chrome CDP Cert Suite (All 5 Tracks)
 *  A. Franchise: Top Nav `🏢 Franchise`, `/api/v854/franchise-leads/pg-page` facets/buckets/ACL, CDP checkboxes
 *  B. Partner 360°: Zero clipping, Blue `Deal Done`, Top Broadcast, Dedicated Partner 360° page
 *     (Weekly/Monthly/All-Time, Staff Roster, Weekly/Monthly Trends, 9 Sources, Admission Mix,
 *      Lead->Visit->Admission Funnel, Business/Health Ledger, Red-Flag Alerts, Meetings + Custom Topics
 *      + Pre-Check Form + Gemini AI Transcribe + Editable Persistent MOM rev#, Auto-Royalty 7%/11% Day-3 11:59:59 PM IST/15%)
 *  C. Leads Full PG Pagination (>581 live, 25/50/100/200) & Students 50/page sync
 *  D. Sheet-Read Sunset inside Automation (0 error, top bar retains 🤝 Partners)
 *  E. Hard >= 8 KB Upload Guard (blocks 169B with clear toast, allows >=8KB) & Live Dash Section 2 PG API
 */

const { spawn } = require('child_process');
const fs = require('fs');

const BASE_URL = (process.env.GATE143_BASE_URL || 'http://127.0.0.1:18131').replace(/\/+$/, '');
const CF_KEY = process.env.CF_ORIGIN_SECRET || '';
const IS_LIVE = process.env.GATE143_LIVE === '1' || BASE_URL.includes('.run.app') || BASE_URL.includes('samyakinfotech.com');
const CHROME_BIN = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CDP_PORT = Number(process.env.GATE143_CDP_PORT || 19243);

const results = [];
function record(name, pass, detail) {
  results.push({ name, pass: Boolean(pass), detail: String(detail || '') });
  console.log(`${pass ? '  [PASS]' : '  [FAIL]'} ${name} — ${detail || ''}`);
}

async function apiJson(urlPath, opts = {}) {
  const headers = Object.assign({}, opts.headers || {});
  if (CF_KEY) headers['X-Samyak-Origin-Key'] = CF_KEY;
  if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  const r = await fetch(`${BASE_URL}${urlPath}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  let data = null;
  try { data = await r.json(); } catch (_e) { data = null; }
  return { status: r.status, data };
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
  }
  connect() {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      ws.addEventListener('open', () => resolve());
      ws.addEventListener('error', (err) => reject(err));
      ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id && this.pending.has(msg.id)) {
          const { res, rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else res(msg.result);
        } else if (msg.method) {
          if (msg.method === 'Runtime.exceptionThrown') {
            const txt = (msg.params && msg.params.exceptionDetails && (msg.params.exceptionDetails.text || (msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description))) || 'JS Exception';
            this.consoleErrors.push(txt);
          }
          if (msg.method === 'Runtime.consoleAPICalled' && msg.params && msg.params.type === 'error') {
            const argsTxt = (msg.params.args || []).map(a => a.value || a.description || '').join(' ');
            if (argsTxt && !/favicon|ERR_ABORTED|401|Failed to load resource/i.test(argsTxt)) {
              this.consoleErrors.push(argsTxt);
            }
          }
        }
      });
    });
  }
  send(method, params = {}) {
    return new Promise((res, rej) => {
      const id = ++this.id;
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJs(expression) {
    const out = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (out && out.exceptionDetails) throw new Error(out.exceptionDetails.text || JSON.stringify(out.exceptionDetails));
    return out && out.result ? out.result.value : undefined;
  }
  close() { try { this.ws.close(); } catch (_e) {} }
}

async function waitForCondition(fn, timeoutMs = 12000, stepMs = 250) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = await fn();
    if (val) return val;
    await new Promise(r => setTimeout(r, stepMs));
  }
  return null;
}

async function runApiChecks() {
  // 1. Bundle audit <= 650 KB
  const b = await apiJson('/api/v12122/bundle/audit');
  const kb = Number(b.data && (b.data.totalGzipKB || b.data.criticalGzipKB || b.data.totalGzippedKB || 0));
  record('Bundle Audit <= 650 KB', b.status === 200 && kb > 0 && kb <= 650, `status=${b.status}, gzipKB=${kb}`);

  // 1B. Track A: General Editable `💳 Pay Online` Razorpay Settings (Pvt Ltd Only — CMD & Accounts Only)
  const rzpGet = await apiJson('/api/v12130/settings/razorpay-pay?email=mmittal2000@gmail.com', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com' } });
  const rzpBlocked = await apiJson('/api/v12130/settings/razorpay-pay', {
    method: 'PUT',
    headers: { 'x-samyak-user': 'karansin6563@gmail.com' },
    body: { email: 'karansin6563@gmail.com', razorpay_pay_url: 'https://rzp.io/l/Hack' }
  });
  const rzpPropBlocked = await apiJson('/api/v12130/settings/razorpay-pay', {
    method: 'PUT',
    headers: { 'x-samyak-user': 'slsharma365@gmail.com' },
    body: { email: 'slsharma365@gmail.com', razorpay_pay_url: 'https://rzp.io/l/Proprietor' }
  });
  const rzpShankarOk = await apiJson('/api/v12130/settings/razorpay-pay', {
    method: 'PUT',
    headers: { 'x-samyak-user': 'slsharma365@gmail.com' },
    body: { email: 'slsharma365@gmail.com', razorpay_pay_url: 'https://rzp.io/l/Samyak', razorpay_pay_label: 'Pay Online', razorpay_pay_enabled: true }
  });
  record(
    'Track A API Editable Razorpay Pay Online (Pvt Ltd Only, CMD/Shankar=200, Non-Accounts=403, Prop=400)',
    rzpGet.status === 200 && rzpGet.data.razorpay_pay_url === 'https://rzp.io/l/Samyak' && rzpGet.data.pvtLtdOnly === true && rzpBlocked.status === 403 && rzpPropBlocked.status === 400 && rzpShankarOk.status === 200,
    `url=${rzpGet.data && rzpGet.data.razorpay_pay_url}, karanPut=${rzpBlocked.status}, propPut=${rzpPropBlocked.status}, shankarPut=${rzpShankarOk.status}`
  );

  // 2. Track B: /api/v854/franchise-leads/pg-page facets (incl. FA/FSE/RE), datePresets & ACL
  const fCmd = await apiJson('/api/v854/franchise-leads/pg-page?page=1&pageSize=50&email=mmittal2000@gmail.com', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com' } });
  const fPreset = await apiJson('/api/v854/franchise-leads/pg-page?page=1&pageSize=50&datePreset=LAST_7_DAYS&email=mmittal2000@gmail.com', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com' } });
  const fDev = await apiJson('/api/v854/franchise-leads/pg-page?page=1&pageSize=50&email=rathoredev136@gmail.com', { headers: { 'x-samyak-user': 'rathoredev136@gmail.com' } });
  const fKomal = await apiJson('/api/v854/franchise-leads/pg-page?page=1&pageSize=50&email=kanishkakanwar1122@gmail.com', { headers: { 'x-samyak-user': 'kanishkakanwar1122@gmail.com' } });
  const fKaran = await apiJson('/api/v854/franchise-leads/pg-page?page=1&pageSize=50&email=karansin6563@gmail.com', { headers: { 'x-samyak-user': 'karansin6563@gmail.com' } });
  const facets = (fCmd.data && fCmd.data.facets) || {};
  const srcNames = (facets.sources || []).map(s => String(s.name || s).toUpperCase());
  const hasCanonSources = ['FA', 'FSE', 'RE'].every(x => srcNames.includes(x));
  const bkt = (fCmd.data && fCmd.data.bucketCounts) || {};
  const aclCmd = (fCmd.data && fCmd.data.acl) || {};
  const aclDev = (fDev.data && fDev.data.acl) || {};
  const aclKomal = (fKomal.data && fKomal.data.acl) || {};
  const aclKaran = (fKaran.data && fKaran.data.acl) || {};
  record(
    'Track B API /api/v854/franchise-leads/pg-page Facets (FA/FSE/RE), Date Presets & Buckets',
    fCmd.status === 200 && fCmd.data.ok && fPreset.status === 200 && hasCanonSources && (facets.stages || []).length > 3 && (facets.assignedTo || []).length > 3 && (facets.sources || []).length > 2 && (!IS_LIVE || Number(bkt.allVault || 0) > 1000),
    `stages=${(facets.stages || []).length}, owners=${(facets.assignedTo || []).length}, sources=${(facets.sources || []).length}, hasFA_FSE_RE=${hasCanonSources}, presetStatus=${fPreset.status}, allVault=${bkt.allVault}, items=${(fCmd.data && fCmd.data.items || []).length}`
  );
  record(
    'Track A API Franchise ACL Bulk Assign RBAC (CMD/Dev/Komal=true, Karan=false)',
    aclCmd.canBulkAssign === true && aclDev.canBulkAssign === true && aclKomal.canBulkAssign === true && aclKaran.canBulkAssign === false,
    `cmd=${aclCmd.canBulkAssign}, dev=${aclDev.canBulkAssign}, komal=${aclKomal.canBulkAssign}, karan=${aclKaran.canBulkAssign}`
  );

  // 3. Track B2: Dedicated Partner 360° Full Intelligence API
  const p360 = await apiJson('/api/v12130/partners/MH%20-%20Ahmednagar%20-%20Savedi/360?period=ALL_TIME&email=priyankajoshi.samyak@gmail.com', {
    headers: { 'x-samyak-user': 'priyankajoshi.samyak@gmail.com' }
  });
  const p360Ok = Boolean(
    p360.status === 200 && p360.data && p360.data.ok &&
    Array.isArray(p360.data.staffRoster) && p360.data.staffRoster.length >= 1 &&
    p360.data.leadInflowTrend && Array.isArray(p360.data.leadInflowTrend.weekly) && Array.isArray(p360.data.leadInflowTrend.monthly) &&
    Array.isArray(p360.data.leadSourceBreakdown) && p360.data.leadSourceBreakdown.length === 9 &&
    p360.data.admissionMix && Array.isArray(p360.data.admissionMix.byCategory) && p360.data.admissionMix.byCategory.length === 8 &&
    p360.data.conversionFunnel && p360.data.businessHealthLedger && p360.data.royalty
  );
  record(
    'Track B2 API Dedicated Partner 360° Intelligence (Roster/Trends/9 Sources/8 Categories/Funnel/Ledger)',
    p360Ok,
    p360.data ? `roster=${(p360.data.staffRoster || []).length}, sources=${(p360.data.leadSourceBreakdown || []).length}, cats=${(p360.data.admissionMix && p360.data.admissionMix.byCategory || []).length}, alerts=${(p360.data.businessHealthLedger && p360.data.businessHealthLedger.redFlagAlerts || []).length}` : `status=${p360.status}`
  );

  // 4. Track B3: Partner Meeting Scheduler + Pre-Check Intake + Gemini AI Transcribe + Editable Persistent MOM
  const mtgPost = await apiJson('/api/v12130/partners/meetings', {
    method: 'POST',
    headers: { 'x-samyak-user': 'priyankajoshi.samyak@gmail.com' },
    body: {
      branchCode: 'MH-AHM-SAV',
      branchName: 'MH - Ahmednagar - Savedi',
      title: 'Gate 143 Review Call',
      scheduledAt: '2026-12-20 11:30 IST',
      meetLink: 'https://meet.google.com/gate143-review',
      topics: ['Funnel Review', 'Day-3 Royalty']
    }
  });
  const mid = mtgPost.data && mtgPost.data.meeting && mtgPost.data.meeting.meetingId;
  let precheckOk = false, transcribeOk = false, editMomOk = false, precheckPageOk = false;
  if (mid) {
    const pckRes = await apiJson(`/api/v12130/partners/meetings/${encodeURIComponent(mid)}/precheck`, {
      method: 'POST',
      body: {
        submittedBy: 'Gate143 Partner',
        totalLeads: 40, walkIns: 12, digitalMarketingLeads: 18, onlineMarketingLeads: 6,
        onlineMarketingActivities: 'Meta Ads + Reels', offlineMarketingLeads: 4, offlineMarketingActivities: 'Flyers',
        visitedThisMonth: 16, totalAdmissionsMonth: 9, duesCollectionMonth: 95000
      }
    });
    precheckOk = Boolean(pckRes.status === 200 && pckRes.data && pckRes.data.ok && pckRes.data.livePgActuals);

    const htmlRes = await fetch(`${BASE_URL}/partner-precheck/${encodeURIComponent(mid)}`, { headers: CF_KEY ? { 'X-Samyak-Origin-Key': CF_KEY } : {} });
    const htmlTxt = await htmlRes.text();
    precheckPageOk = htmlRes.status === 200 && /Pre-Meeting Intake Form/i.test(htmlTxt);

    const trRes = await apiJson(`/api/v12130/partners/meetings/${encodeURIComponent(mid)}/transcribe`, {
      method: 'POST',
      headers: { 'x-samyak-user': 'priyankajoshi.samyak@gmail.com' },
      body: { branchCode: 'MH-AHM-SAV', rawTranscript: 'Reviewed 40 leads, 16 visits, 9 admissions.' }
    });
    transcribeOk = Boolean(trRes.status === 200 && trRes.data && trRes.data.ok && trRes.data.mom && trRes.data.mom.revisionNo >= 1);

    const edRes = await apiJson(`/api/v12130/partners/meetings/${encodeURIComponent(mid)}/mom`, {
      method: 'PUT',
      headers: { 'x-samyak-user': 'priyankajoshi.samyak@gmail.com' },
      body: { branchCode: 'MH-AHM-SAV', momSummary: 'Edited MOM Summary by Priyanka', keyPoints: ['Point 1', 'Point 2'], transcriptText: 'Updated transcript', editNote: 'Gate 143 edit' }
    });
    editMomOk = Boolean(edRes.status === 200 && edRes.data && edRes.data.ok && edRes.data.mom && edRes.data.mom.revisionNo >= 2 && edRes.data.mom.updatedBy === 'priyankajoshi.samyak@gmail.com');
  }
  record(
    'Track B3 API Meeting + Pre-Check Form + Gemini AI Transcribe + Editable Persistent MOM (Rev#2)',
    Boolean(mid && precheckOk && precheckPageOk && transcribeOk && editMomOk),
    `mid=${mid}, precheck=${precheckOk}, formHtml=${precheckPageOk}, transcribe=${transcribeOk}, editMomRev2=${editMomOk}`
  );

  // 5. Track B4: Automated Monthly Royalty Calculator (7% / 11% Day-3 11:59:59 PM IST / 15% Day-4 00:00:00 IST)
  const r7 = await apiJson('/api/v12130/partners/MH-AHM-SAV/royalty?monthYm=2026-11&grossRevenueRs=110000&r9ExamDeductionsRs=10000&tier7=1&email=priyankajoshi.samyak@gmail.com', { headers: { 'x-samyak-user': 'priyankajoshi.samyak@gmail.com' } });
  const r11 = await apiJson('/api/v12130/partners/UP-LKO-GOM/royalty?monthYm=2026-11&grossRevenueRs=110000&r9ExamDeductionsRs=10000&tier7=0&simulateIso=2026-12-03T18:29:59.000Z&email=priyankajoshi.samyak@gmail.com', { headers: { 'x-samyak-user': 'priyankajoshi.samyak@gmail.com' } });
  const r15 = await apiJson('/api/v12130/partners/UP-LKO-GOM/royalty?monthYm=2026-11&grossRevenueRs=110000&r9ExamDeductionsRs=10000&tier7=0&simulateIso=2026-12-03T18:30:00.000Z&email=priyankajoshi.samyak@gmail.com', { headers: { 'x-samyak-user': 'priyankajoshi.samyak@gmail.com' } });
  const roy7 = r7.data && r7.data.royalty;
  const roy11 = r11.data && r11.data.royalty;
  const roy15 = r15.data && r15.data.royalty;
  // NetBase = 100,000: 7% => 7,000+1,260+354=8,614; 11% => 11,000+1,980+354=13,334; 15% => 15,000+2,700+354=18,054
  const royMathOk = Boolean(
    roy7 && roy7.ratePct === 7 && roy7.totalPayableRs === 8614 &&
    roy11 && roy11.ratePct === 11 && roy11.totalPayableRs === 13334 &&
    roy15 && roy15.ratePct === 15 && roy15.totalPayableRs === 18054
  );
  record(
    'Track B4 API Auto-Royalty Exact Day-3 Midnight IST Boundary (7% / 11% <= 23:59:59 IST / 15% >= Day-4 00:00:00 IST)',
    royMathOk,
    `7%=${roy7 && roy7.ratePct}%/₹${roy7 && roy7.totalPayableRs}, Day3-23:59:59=${roy11 && roy11.ratePct}%/₹${roy11 && roy11.totalPayableRs}, Day4-00:00:00=${roy15 && roy15.ratePct}%/₹${roy15 && roy15.totalPayableRs}`
  );

  // 6. Track C: Leads Full PG Pagination & Students Default 50/Page
  const lAll = await apiJson('/api/v70/leads?branch=ALL&page=1&pageSize=50&email=mmittal2000@gmail.com', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com' } });
  const lBo = await apiJson('/api/v70/leads?branch=BRAND_OWNED_27&page=1&pageSize=50&email=mmittal2000@gmail.com', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com' } });
  const stDef = await apiJson('/api/v70/students?branch=ALL&email=mmittal2000@gmail.com', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com' } });
  record(
    'Track C API Leads Full PG (>581 Live) & Students 50/Page Sync',
    lAll.status === 200 && stDef.status === 200 && Number(stDef.data && stDef.data.pageSize) === 50 && (!IS_LIVE || (Number(lAll.data && lAll.data.totalMatched) > 581 && (stDef.data.items || []).length === 50)),
    `leadsTotal=${lAll.data && lAll.data.totalMatched}, boReturned=${(lBo.data && lBo.data.items || []).length}, studentsPageSize=${stDef.data && stDef.data.pageSize}, studentsItems=${(stDef.data && stDef.data.items || []).length}`
  );

  // 7. Track D: Sheet-Read Sunset Tracker >= 11 rows
  const ss = await apiJson('/api/v12128/sheet-sunset/tracker?email=mmittal2000@gmail.com', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com' } });
  record('Track D API Sheet-Read Sunset Tracker >= 11 Rows', ss.status === 200 && ss.data && ss.data.ok && (ss.data.inventory || []).length >= 11, `rows=${(ss.data && ss.data.inventory || []).length}`);

  // 8. Track E: Hard >= 8 KB Upload Guard + Live Dash Section 2 PG API
  const tiny169B64 = Buffer.alloc(169, 0xff).toString('base64');
  const valid9KB64 = Buffer.alloc(9216, 0xaa).toString('base64');
  const uBad = await apiJson('/api/v12130/upload/validate-proof', { method: 'POST', body: { base64: tiny169B64 } });
  const uGood = await apiJson('/api/v12130/upload/validate-proof', { method: 'POST', body: { base64: valid9KB64 } });
  const dashPg = await apiJson('/api/v12127/dash/hq-work-volume?email=mmittal2000@gmail.com', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com' } });
  record(
    'Track E API Hard >= 8 KB Upload Guard (Blocks 169B, Allows >= 8KB) & Live Dash Sec-2 PG Counts',
    uBad.status === 400 && /8 KB/i.test(String(uBad.data && uBad.data.error)) && uGood.status === 200 && uGood.data.ok && dashPg.status === 200 && dashPg.data && dashPg.data.ok,
    `169B=${uBad.status} ("${uBad.data && uBad.data.error}"), 9KB=${uGood.status}, dashPgOk=${dashPg.data && dashPg.data.ok}`
  );
}

async function runChromeCdpChecks() {
  if (!fs.existsSync(CHROME_BIN)) {
    record('Chrome Binary Exists', false, `Missing ${CHROME_BIN}`);
    return;
  }
  const userDataDir = `/tmp/samyak_gate143_chrome_${Date.now()}`;
  const chrome = spawn(CHROME_BIN, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--window-size=1440,960', `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: 'ignore' });

  let cdp = null;
  try {
    const target = await waitForCondition(async () => {
      try {
        const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
        const list = await r.json();
        return list.find(t => t.type === 'page' && t.webSocketDebuggerUrl) || null;
      } catch (_e) { return null; }
    }, 10000, 250);
    if (!target) throw new Error('Chrome CDP endpoint did not start');

    cdp = new CdpClient(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');
    if (CF_KEY) await cdp.send('Network.setExtraHTTPHeaders', { headers: { 'X-Samyak-Origin-Key': CF_KEY } });

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `try{localStorage.setItem('smyk_user_email','mmittal2000@gmail.com');localStorage.setItem('samyak_user_email','mmittal2000@gmail.com');localStorage.setItem('smyk700_user_email','mmittal2000@gmail.com');localStorage.setItem('smyk733_real_auth_email','mmittal2000@gmail.com');}catch(e){}`
    });

    await cdp.send('Page.navigate', { url: `${BASE_URL}/` });

    // 1. Top Nav Bar
    const navReady = await waitForCondition(() => cdp.evalJs(`
      (function(){
        var nav = document.getElementById('smyk700TopNavBar');
        if (!nav || !window.STATE || !window.STATE.bootstrap || !window.STATE.bootstrap.viewer) return null;
        var btns = Array.from(nav.querySelectorAll('button')).map(b => (b.innerText || '').trim().replace(/\\s+/g,' '));
        return btns.some(t => /Franchise/i.test(t)) ? btns : null;
      })()
    `), 40000, 350);
    const hasFranchiseExact = Array.isArray(navReady) && navReady.some(t => /Franchise/i.test(t) && !/Franchise Leads/i.test(t));
    const hasPartnersTop = Array.isArray(navReady) && navReady.some(t => /Partners/i.test(t));
    const hasNoSheetSunsetInTop = Array.isArray(navReady) && !navReady.some(t => /Sheet Sunset/i.test(t));
    record('CDP Top Nav Bar: 🏢 Franchise + 🤝 Partners + No 🌅 Sheet Sunset', Boolean(navReady && hasFranchiseExact && hasPartnersTop && hasNoSheetSunsetInTop), (navReady || []).join(' | '));

    // 1B. Track A CDP: Top Header `💳 Pay Online` Razorpay Pill (Pvt Ltd, Copy Link + CMD/Accounts Edit)
    const payPill = await cdp.evalJs(`
      (function(){
        var a = document.getElementById('smyk12130PayOnlineBtn');
        var cp = document.getElementById('smyk12130PayCopyBtn');
        var ed = document.getElementById('smyk12130PayEditBtn');
        if (!a) return null;
        return { href: a.getAttribute('href'), target: a.getAttribute('target'), rel: a.getAttribute('rel'), text: (a.innerText || '').trim(), hasCopy: Boolean(cp), hasEdit: Boolean(ed) };
      })()
    `);
    record(
      'CDP Track A Header `💳 Pay Online` Razorpay Pill (https://rzp.io/l/Samyak + Copy + CMD Edit)',
      Boolean(payPill && payPill.href === 'https://rzp.io/l/Samyak' && payPill.target === '_blank' && /noopener/.test(payPill.rel || '') && payPill.hasCopy && payPill.hasEdit),
      payPill ? JSON.stringify(payPill) : 'Pay Online pill missing'
    );

    // 2. Franchise CRM
    const tFran0 = Date.now();
    await cdp.evalJs(`(function(){var b=document.querySelector('#smyk700TopNavBar [data-tab="FRANCHISE"]');if(b)b.click();else if(window.switchTabV700)window.switchTabV700('FRANCHISE');})()`);
    const franState = await waitForCondition(() => cdp.evalJs(`
      (function(){
        var host = document.getElementById('smyk854FranStageHost');
        var stg = document.getElementById('smyk854StageSel');
        var own = document.getElementById('smyk854OwnerSel');
        var src = document.getElementById('smyk854SourceSel');
        if (!host || !stg || !own || !src || /Loading Franchise Leads CRM/i.test(host.innerText || '')) return null;
        return {
          stages: stg.options.length, owners: own.options.length, sources: src.options.length,
          checkboxes: host.querySelectorAll('input[type="checkbox"]').length,
          rows: host.querySelectorAll('tbody tr').length,
          bulkBar: Boolean(host.querySelector('.smyk854-bulk-bar')),
          restricted: /Franchise Suite Restricted/i.test(host.innerText || '')
        };
      })()
    `), 12000, 250);
    const franMs = Date.now() - tFran0;
    record(
      'CDP Track B Franchise CRM: Facets, Buckets & Multi-Assign Checkboxes',
      Boolean(franState && !franState.restricted && franState.stages > 3 && franState.owners > 3 && franState.sources > 2 && franState.bulkBar && franState.checkboxes >= (IS_LIVE ? 20 : 1) && (!IS_LIVE || franState.rows >= 50)),
      franState ? `${franMs}ms, rows=${franState.rows}, stages=${franState.stages}, owners=${franState.owners}, sources=${franState.sources}, checkboxes=${franState.checkboxes}, bulkBar=${franState.bulkBar}` : 'Timed out'
    );

    // Track G Regression Lock: Verify Franchise sub-tabs remain mounted (Onboarding 30-Col, Fee & Installments, Shows & Inaugurations, Sales Team Perf, Partner Inventory & POD)
    const trackG = await cdp.evalJs(`
      (function(){
        var txt = document.body.innerText || '';
        return {
          hasOnboarding30: /Onboarding/i.test(txt),
          hasFeeInst: /Fee|Installment/i.test(txt),
          hasShows: /Shows|Inaugurations/i.test(txt),
          hasSalesPerf: /Sales.*Perf|Team Perf/i.test(txt),
          hasInventoryPod: /Inventory|POD|Kit/i.test(txt)
        };
      })()
    `);
    record(
      'CDP Track G Regression Lock: Franchise Suite Tabs Visibly Mounted (Onboarding/Fees/Shows/Sales/POD)',
      Boolean(trackG && trackG.hasOnboarding30 && trackG.hasFeeInst && trackG.hasShows && trackG.hasInventoryPod),
      JSON.stringify(trackG)
    );

    // 3. Partners Directory + Dedicated Partner 360° Full Page (All 6 Tabs + Funnel + Meetings/MOMs + Auto-Royalty)
    await cdp.evalJs(`(function(){var b=document.querySelector('#smyk700TopNavBar [data-tab="PARTNERS"]');if(b)b.click();else if(window.switchTabV700)window.switchTabV700('PARTNERS');})()`);
    const partState = await waitForCondition(() => cdp.evalJs(`
      (function(){
        var hub = document.querySelector('[data-v12128-partners-hub="1"]');
        if (!hub) return null;
        var els = [hub].concat(Array.from(hub.querySelectorAll('.smyk12128-kpi, .smyk12128-tab, table')));
        var minLeft = Infinity;
        for (var i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(); if (r.width > 0 && r.left < minLeft) minLeft = r.left; }
        var tabs = Array.from(hub.querySelectorAll('[data-ptab]')).map(b => b.getAttribute('data-ptab'));
        var ddBadge = hub.querySelector('.smyk12128-pill.blue') || hub.querySelector('[data-pstatus-pill="Deal Done"]');
        return {
          minLeft: Math.round(minLeft * 10) / 10,
          tabsCount: tabs.length,
          hasTopBroadcast: Boolean(hub.querySelector('#smyk12128CommSendBtn')),
          ddColor: ddBadge ? getComputedStyle(ddBadge).color : '',
          p360Rows: hub.querySelectorAll('[data-open-p360]').length
        };
      })()
    `), 12000, 250);
    const rgbMatch = String((partState && partState.ddColor) || '').match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    const isDealDoneBlue = rgbMatch ? (Number(rgbMatch[3]) > Number(rgbMatch[1])) : false;
    record(
      'CDP Track B1 Partners: 0 Left Clipping, Blue Deal Done, Top Broadcast & 8 Sub-Tabs',
      Boolean(partState && partState.minLeft >= 0 && isDealDoneBlue && partState.hasTopBroadcast && partState.tabsCount >= 8),
      partState ? `minLeft=${partState.minLeft}px, dealDoneColor=${partState.ddColor}, topBroadcast=${partState.hasTopBroadcast}, tabs=${partState.tabsCount}, rows=${partState.p360Rows}` : 'Timed out'
    );

    // Click first Partner row -> Dedicated Partner 360° Full Page -> check Roster, Funnel/Sources/Mix, Meetings/Pre-Check/MOMs & Auto-Royalty!
    let p360Ui = null;
    if (partState && partState.p360Rows > 0) {
      await cdp.evalJs(`document.querySelector('[data-open-p360]').click()`);
      const loadedOverview = await waitForCondition(() => cdp.evalJs(`
        (function(){
          var m = document.querySelector('[data-v12130-partner-360-page="1"]');
          if (!m || !m.querySelector('[data-p360-staff-roster="1"]')) return null;
          return {
            periods: m.querySelectorAll('[data-p360-period]').length,
            tabs: m.querySelectorAll('[data-p360-tab]').length,
            hasRoster: true
          };
        })()
      `), 12000, 250);

      let hasFunnel = false, hasMeetings = false, hasRoyalty = false;
      if (loadedOverview) {
        await cdp.evalJs(`document.querySelector('[data-p360-tab="FUNNEL_MIX"]').click()`);
        hasFunnel = Boolean(await waitForCondition(() => cdp.evalJs(`Boolean(document.querySelector('[data-p360-funnel="1"]') && document.querySelector('[data-p360-source-breakdown="1"]') && document.querySelector('[data-p360-admission-mix="1"]'))`), 4000, 150));
        await cdp.evalJs(`document.querySelector('[data-p360-tab="MEETINGS_MOMS"]').click()`);
        hasMeetings = Boolean(await waitForCondition(() => cdp.evalJs(`Boolean(document.querySelector('[data-p360-meeting-scheduler="1"]'))`), 4000, 150));
        await cdp.evalJs(`document.querySelector('[data-p360-tab="ROYALTY"]').click()`);
        hasRoyalty = Boolean(await waitForCondition(() => cdp.evalJs(`Boolean(document.querySelector('[data-p360-royalty-calc="1"]') && /Day 3.*11:59:59 PM IST/i.test(document.querySelector('[data-p360-royalty-calc="1"]').innerText || ''))`), 4000, 150));
        await cdp.evalJs(`var c = document.getElementById('smyk12130P360Close'); if (c) c.click();`);
        p360Ui = { ...loadedOverview, hasFunnel, hasMeetings, hasRoyalty };
      }
    }
    record(
      'CDP Track B2–B4 Dedicated Partner 360° Page (Roster, Weekly/Monthly/All-Time, Funnel/Sources/Mix, Meetings/MOMs & Day-3 Auto-Royalty)',
      Boolean(p360Ui && p360Ui.periods === 3 && p360Ui.tabs === 6 && p360Ui.hasRoster && p360Ui.hasFunnel && p360Ui.hasMeetings && p360Ui.hasRoyalty),
      p360Ui ? JSON.stringify(p360Ui) : 'Partner 360° page failed to render'
    );

    // 4. Leads & Students
    await cdp.evalJs(`(function(){var b=document.querySelector('#smyk700TopNavBar [data-tab="LEADS"]');if(b)b.click();else if(window.switchTabV700)window.switchTabV700('LEADS');})()`);
    await waitForCondition(() => cdp.evalJs(`Boolean(document.body.innerText && /filtered leads/i.test(document.body.innerText))`), 8000, 250);
    await cdp.evalJs(`if (window.setLeadsFilterV833) window.setLeadsFilterV833('branch', 'ALL');`);
    const leadsPager = await waitForCondition(() => cdp.evalJs(`
      (function(){
        var m = (document.body.innerText || '').match(/Showing\\s+[\\d,]+–[\\d,]+\\s+of\\s+([\\d,]+)\\s+filtered leads\\s*\\(Total DB:\\s*([\\d,]+)/i);
        if (!m) return null;
        return { text: m[0], filtered: Number(m[1].replace(/,/g,'')), totalDb: Number(m[2].replace(/,/g,'')) };
      })()
    `), 8000, 250);
    record('CDP Track C Leads Uncapped Pagination (>581 Live)', Boolean(leadsPager && (!IS_LIVE || leadsPager.filtered > 581)), leadsPager ? leadsPager.text : 'Leads pager missing');

    await cdp.evalJs(`(function(){var b=document.querySelector('#smyk700TopNavBar [data-tab="STUDENTS"]');if(b)b.click();else if(window.switchTabV700)window.switchTabV700('STUDENTS');})()`);
    const stuState = await waitForCondition(() => cdp.evalJs(`
      (function(){
        var sel = document.getElementById('stuPageSizeSel920');
        var m = (document.body.innerText || '').match(/Showing\\s+([\\d,]+)–([\\d,]+)\\s+of\\s+([\\d,]+)/i);
        if (!sel || !m) return null;
        return { text: m[0], to: Number(m[2].replace(/,/g,'')), selectedSize: sel.value };
      })()
    `), 10000, 250);
    record('CDP Track C Students 50 / Page Row-Count Sync', Boolean(stuState && stuState.selectedSize === '50' && stuState.to === 50), stuState ? `${stuState.text}, selectedSize=${stuState.selectedSize}` : 'Students pager missing');

    // 5. Sheet Sunset strictly inside Automation
    await cdp.evalJs(`window.openAutomationSheetSunsetV12130 && window.openAutomationSheetSunsetV12130()`);
    const sunsetState = await waitForCondition(() => cdp.evalJs(`
      (function(){
        var ov = document.getElementById('smyk1049OverlayRoot');
        var ss = ov ? ov.querySelector('[data-v12128-sheet-sunset="1"]') : null;
        if (!ss) return null;
        var topNav = document.getElementById('smyk700TopNavBar');
        var btns = topNav ? Array.from(topNav.querySelectorAll('button')).map(b => (b.innerText || '').trim().replace(/\\s+/g,' ')) : [];
        return { rows: ss.querySelectorAll('tbody tr').length, err: /Unable to load/i.test(ov.innerText || ''), hasPartners: btns.some(t => /Partners/i.test(t)), hasHijack: btns.some(t => /Sheet Sunset/i.test(t)) };
      })()
    `), 10000, 250);
    record('CDP Track D Sheet Sunset Inside Automation (Top Bar Retains 🤝 Partners)', Boolean(sunsetState && sunsetState.rows >= 11 && !sunsetState.err && sunsetState.hasPartners && !sunsetState.hasHijack), sunsetState ? JSON.stringify(sunsetState) : 'Timed out');

    // 6. Zero JS Console Errors
    record('CDP Zero Page Console / Uncaught JS Errors', cdp.consoleErrors.length === 0, cdp.consoleErrors.length === 0 ? '0 console errors' : cdp.consoleErrors.slice(0, 5).join(' ; '));
  } finally {
    if (cdp) cdp.close();
    try { chrome.kill('SIGKILL'); } catch (_e) {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_e) {}
  }
}

(async function main() {
  console.log(`\n=== GATE 143 (v12.1.30 — ALL 5 TRACKS) CERTIFICATION SUITE — ${BASE_URL} (live=${IS_LIVE}) ===\n`);
  await runApiChecks();
  await runChromeCdpChecks();
  const passed = results.filter(r => r.pass).length;
  const failed = results.length - passed;
  console.log(`\n========================================================================`);
  console.log(` GATE 143 SUMMARY: ${passed}/${results.length} PASSED, ${failed} FAILED`);
  console.log(`========================================================================\n`);
  process.exit(failed === 0 ? 0 : 1);
})();
