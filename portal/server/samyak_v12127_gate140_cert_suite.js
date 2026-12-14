'use strict';
/**
 * GATE 140 (v12.1.27) — FULL CERTIFICATION SUITE (API + HEADLESS CHROME CDP)
 * Verifies every requirement across Samyak Pulse HRMS, Rakesh Video Guide & Role PDF,
 * Attendance & Batches vs Academic QA, Onboarding Split (200/403), Monika Admin & Role-Scoped Tasks,
 * Role-Wise Kanha + Human AI KB + Digital Marketing Routing, Right-Edge Dock, Zero Watermarks,
 * Franchise!R85 Royalty Calculator, <8KB Upload Block, Custodians, Future-Date Badge, Dash PG & Cache Sync.
 */

const { spawn } = require('child_process');
const assert = require('assert');

const BASE_URL = process.env.GATE140_BASE_URL || 'http://127.0.0.1:8080';
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ORIGIN_KEY = process.env.CF_ORIGIN_SECRET || '';

async function httpReq(pathUrl, opts = {}) {
  const headers = Object.assign({ 'Accept': 'application/json' }, opts.headers || {});
  if (ORIGIN_KEY) headers['X-Samyak-Origin-Key'] = ORIGIN_KEY;
  if (opts.body && typeof opts.body === 'object') {
    headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(opts.body);
  }
  const r = await fetch(BASE_URL + pathUrl, Object.assign({}, opts, { headers }));
  const ct = String(r.headers.get('content-type') || '');
  let data = null;
  if (ct.includes('application/json')) {
    data = await r.json().catch(() => null);
  } else {
    const ab = await r.arrayBuffer();
    data = Buffer.from(ab);
  }
  return { status: r.status, headers: r.headers, data, contentType: ct };
}

const results = [];
function rec(id, ok, detail) {
  results.push({ id, ok: Boolean(ok), detail });
  console.log(`${ok ? '✅ PASS' : '❌ FAIL'} [${id}] ${detail}`);
}

async function runCdpChecks() {
  const cdpPort = 9358;
  const chrome = spawn(CHROME_BIN, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${cdpPort}`,
    `${BASE_URL}/`
  ], { stdio: 'ignore' });
  try {
    await new Promise(r => setTimeout(r, 2500));
    const listRes = await fetch(`http://127.0.0.1:${cdpPort}/json`);
    const pages = await listRes.json();
    const page = pages.find(p => p.type === 'page') || pages[0];
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise(r => ws.addEventListener('open', r));

    let msgId = 1;
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        const onMsg = (ev) => {
          const d = JSON.parse(String(ev.data));
          if (d.id === id) {
            ws.removeEventListener('message', onMsg);
            if (d.error) reject(new Error(JSON.stringify(d.error)));
            else resolve(d.result);
          }
        };
        ws.addEventListener('message', onMsg);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }
    async function evalJs(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      return r && r.result ? r.result.value : undefined;
    }

    // Wait for portal scripts to initialize
    await new Promise(r => setTimeout(r, 2500));

    // 1. Zero watermarks in DOM + Right-Edge Dock ("Fees", Talking AI Agent, zero standalone Relax/Learn) + Zero floating voice pills
    const domAudit = await evalJs(`(() => {
      const wmCount = document.querySelectorAll('#smyk1062ForensicWatermark, [data-smyk-watermark="1"]').length;
      const edge = document.getElementById('smyk700RightEdgeDock');
      const edgeText = edge ? edge.innerText : '';
      const hasFeesBtn = Boolean(document.querySelector('[data-edge-btn="COURSE_FEE"]') && /Fees/i.test(document.querySelector('[data-edge-btn="COURSE_FEE"]').innerText || ''));
      const hasAiAgent = Boolean(document.querySelector('[data-edge-btn="TALKING_AI_AGENT"], #smyk12127EdgeTalkingAgentBtn'));
      const hasRelaxEdge = Boolean(document.querySelector('#smyk700RightEdgeDock [data-edge-btn="RELAX_2M"], #smyk700RightEdgeDock #smyk713EdgeCareBtn'));
      const hasLearnEdge = Boolean(document.querySelector('#smyk700RightEdgeDock [data-edge-btn="SHADOW_MIC"]'));
      const pill = document.getElementById('smykMuse1080Pill');
      const pillHidden = !pill || getComputedStyle(pill).display === 'none';
      const voicePills = document.querySelectorAll('#smyk910VoicePill, .smyk-floating-voice-pill').length;
      return { wmCount, hasFeesBtn, hasAiAgent, hasRelaxEdge, hasLearnEdge, pillHidden, voicePills, edgeText: edgeText.slice(0, 120) };
    })()`);
    rec('G140-CDP-WATERMARK-ZERO', domAudit && domAudit.wmCount === 0, `watermarks=${domAudit && domAudit.wmCount}`);
    rec('G140-CDP-RIGHT-EDGE-DOCK', domAudit && domAudit.hasFeesBtn && domAudit.hasAiAgent && !domAudit.hasRelaxEdge && !domAudit.hasLearnEdge && domAudit.pillHidden && domAudit.voicePills === 0, JSON.stringify(domAudit));

    // 2. Rakesh Top-Right Video Guide Button + Kanha Header Labeled Buttons + Camera/Gallery Skip on Academic QA Transcript Input
    const rakeshUi = await evalJs(`(async () => {
      if (window.STATE) {
        window.STATE.email = 'rklodi95@gmail.com';
        window.STATE.bootstrap = Object.assign({}, window.STATE.bootstrap || {}, {
          viewer: { email: 'rklodi95@gmail.com', realEmail: 'rklodi95@gmail.com', displayName: 'JP - Rakesh Kumar Bairwa', role: 'HR Head', isHr: true, allowedBranches: ['RJ - Jaipur - Corporate Office'] }
        });
        if (typeof window.renderAppleHeaderV700 === 'function') window.renderAppleHeaderV700();
      }
      const vidBtn = document.getElementById('smyk12127RakeshVideoGuideBtn');
      const hasVidBtn = Boolean(vidBtn && /HR.*Pulse Video Guide/i.test(vidBtn.textContent || ''));
      const kanhaScope = typeof window.resolveKanhaRoleScopeUiV12127 === 'function' ? window.resolveKanhaRoleScopeUiV12127() : '';
      // Verify camera enhancement skips transcript .txt/.vtt input
      const testWrap = document.createElement('div');
      testWrap.id = 'smyk1090FullPageWorkspace';
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.id = 'smyk1090QaFileTest';
      inp.accept = '.txt,.vtt,.srt';
      testWrap.appendChild(inp);
      document.body.appendChild(testWrap);
      if (window.SamyakV1214Camera && window.SamyakV1214Camera.enhanceAllFileInputs) {
        window.SamyakV1214Camera.enhanceAllFileInputs();
      }
      const camBtnsAdded = testWrap.querySelectorAll('.smyk1214-cam-bar').length;
      testWrap.remove();
      return { hasVidBtn, kanhaScope, camBtnsAdded };
    })()`);
    rec('G140-CDP-RAKESH-VIDEO-GUIDE-AND-KANHA-ROLE', rakeshUi && rakeshUi.hasVidBtn && rakeshUi.kanhaScope === 'HR' && rakeshUi.camBtnsAdded === 0, JSON.stringify(rakeshUi));

    // 3. Standalone /?form=punch loads clean Samyak Pulse HRMS page with Wi-Fi NOT mandatory
    await send('Page.navigate', { url: `${BASE_URL}/?form=punch` });
    await new Promise(r => setTimeout(r, 1500));
    const punchPage = await evalJs(`(() => {
      const txt = document.body ? document.body.innerText : '';
      return { hasNoWifiMsg: /Branch Wi-Fi is NOT mandatory/i.test(txt), hasPulseMode: document.body.getAttribute('data-samyak-pulse-mode') };
    })()`);
    rec('G140-CDP-STANDALONE-PUNCH-FORM', punchPage && punchPage.hasNoWifiMsg && punchPage.hasPulseMode === 'punch', JSON.stringify(punchPage));

    ws.close();
  } finally {
    chrome.kill('SIGTERM');
  }
}

async function main() {
  console.log(`\n=== GATE 140 (v12.1.27) CERTIFICATION SUITE against ${BASE_URL} ===`);

  // 1. Standalone Pulse Routes & Video Asset
  const [p1, p2, p3, vidAsset, pdfRakesh] = await Promise.all([
    httpReq('/?form=punch'),
    httpReq('/?form=kiosk'),
    httpReq('/?form=punch_admin'),
    httpReq('/portal-cdn/v260/samyak-pulse-hr-guide-v12127.webm'),
    httpReq('/api/v12116/role-guide-pdf?email=rklodi95@gmail.com')
  ]);
  const p1Txt = Buffer.isBuffer(p1.data) ? p1.data.toString('utf8') : '';
  const pdfTxt = Buffer.isBuffer(pdfRakesh.data) ? pdfRakesh.data.toString('latin1') : '';
  rec('G140-1-PULSE-STANDALONE-AND-ASSETS',
    p1.status === 200 && /Wi-Fi is NOT mandatory/i.test(p1Txt) &&
    p2.status === 200 && p3.status === 200 &&
    vidAsset.status === 200 && Buffer.isBuffer(vidAsset.data) && vidAsset.data.length > 10000 &&
    pdfRakesh.status === 200 && pdfTxt.startsWith('%PDF-') && /SAMYAK PULSE/i.test(pdfTxt),
    `punch=${p1.status}, kiosk=${p2.status}, admin=${p3.status}, webmBytes=${vidAsset.data && vidAsset.data.length}, pdfBytes=${pdfRakesh.data && pdfRakesh.data.length}`
  );

  // 2. Samyak Pulse HRMS Dashboard, Punch, Duplicate/Invalid Guard, Exception Queue, Rakesh 100% Control & Salary Slip RBAC
  const dashRakesh = await httpReq('/api/v12127/pulse/dashboard?email=rklodi95@gmail.com');
  const dashHrAlias = await httpReq('/api/v12127/pulse/dashboard?email=hr@samyakinfotech.com');
  const csvRakesh = await httpReq('/api/v12127/pulse/dashboard?email=rklodi95@gmail.com&format=csv');
  const dashBm = await httpReq('/api/v12127/pulse/dashboard?email=bm.test@samyakinfotech.com&viewAsRole=Branch%20Manager');
  const bmNoSalary = dashBm.status === 200 && dashBm.data && dashBm.data.canSeeSalary === false;
  rec('G140-2-PULSE-DASHBOARD-RBAC',
    dashRakesh.status === 200 && dashRakesh.data && dashRakesh.data.isRakeshControl === true && dashRakesh.data.kpis &&
    dashHrAlias.status === 200 && csvRakesh.status === 403 && bmNoSalary,
    `rakesh=${dashRakesh.status}, hrAlias=${dashHrAlias.status}, csvBlocked=${csvRakesh.status}, bmSalaryMasked=${bmNoSalary}`
  );

  const validSelfie = 'data:image/jpeg;base64,' + 'A'.repeat(120);
  const punchOk = await httpReq('/api/v12127/pulse/punch', {
    method: 'POST',
    body: { email: 'rklodi95@gmail.com', punchType: 'PUNCH_IN', branch: 'RJ - Jaipur - Vaishali Nagar', lat: 26.9124, lng: 75.7438, selfieDataUrl: validSelfie, sanityDryRun: true }
  });
  const punchBadGps = await httpReq('/api/v12127/pulse/punch', {
    method: 'POST',
    body: { email: 'rklodi95@gmail.com', punchType: 'PUNCH_IN', branch: 'RJ - Jaipur - Vaishali Nagar', lat: 28.5, lng: 77.2, selfieDataUrl: validSelfie, sanityDryRun: true }
  });
  const empSelfEdit = await httpReq('/api/v12127/pulse/admin/edit', {
    method: 'POST',
    body: { email: 'counselor.test@samyakinfotech.com', targetEmail: 'counselor.test@samyakinfotech.com', status: 'P', sanityDryRun: true }
  });
  const rakeshEdit = await httpReq('/api/v12127/pulse/admin/edit', {
    method: 'POST',
    body: { email: 'rklodi95@gmail.com', targetEmail: 'shabbir.samyak@gmail.com', status: 'P', punchIn: '09:30', punchOut: '18:30', reason: 'Gate 140 test', sanityDryRun: true }
  });
  const rakeshSalRev = await httpReq('/api/v12127/pulse/payroll/finalize', {
    method: 'POST',
    body: { email: 'rklodi95@gmail.com', monthLabel: 'Dec-26', salaryRevisionRs: 5000, sanityDryRun: true }
  });
  const rakeshFinalize = await httpReq('/api/v12127/pulse/payroll/finalize', {
    method: 'POST',
    body: { email: 'rklodi95@gmail.com', monthLabel: 'Dec-26', sanityDryRun: true }
  });
  const slipSelf = await httpReq('/api/v12127/pulse/salary-slip?email=counselor.test@samyakinfotech.com&month=2026-12');
  const slipOtherBlocked = await httpReq('/api/v12127/pulse/salary-slip?email=counselor.test@samyakinfotech.com&targetEmail=rklodi95@gmail.com&month=2026-12');
  rec('G140-3-PULSE-PUNCH-EDIT-PAYROLL-SLIP',
    punchOk.status === 200 && punchOk.data.confirmationPopup && /Location Verified • Selfie Captured/.test(punchOk.data.confirmationPopup.headline) &&
    punchBadGps.status === 403 && punchBadGps.data.routeToExceptionQueue === true &&
    empSelfEdit.status === 403 &&
    rakeshEdit.status === 200 && Boolean(rakeshEdit.data.auditTrail) &&
    rakeshSalRev.status === 403 &&
    rakeshFinalize.status === 200 &&
    slipSelf.status === 200 && Buffer.isBuffer(slipSelf.data) && slipSelf.data.toString('latin1').startsWith('%PDF-') &&
    slipOtherBlocked.status === 403,
    `punch=${punchOk.status}, badGps=${punchBadGps.status}, selfEdit=${empSelfEdit.status}, hrEdit=${rakeshEdit.status}, salRev403=${rakeshSalRev.status}, fin=${rakeshFinalize.status}, slipSelf=${slipSelf.status}, slipOther403=${slipOtherBlocked.status}`
  );

  // 3. Onboarding Split Strict Approval Matrix (200 / 403) + Pending Onboarding
  const onbBoRakesh = await httpReq('/api/v12127/onboarding/decide', {
    method: 'POST', body: { email: 'rklodi95@gmail.com', onboardingId: 'ONB-BO-261214-01', decision: 'APPROVE', sanityDryRun: true }
  });
  const onbBoMonikaBlocked = await httpReq('/api/v12127/onboarding/decide', {
    method: 'POST', body: { email: 'monikasain223@gmail.com', onboardingId: 'ONB-BO-261214-01', decision: 'APPROVE', sanityDryRun: true }
  });
  const onbPtRakeshBlocked = await httpReq('/api/v12127/onboarding/decide', {
    method: 'POST', body: { email: 'rklodi95@gmail.com', onboardingId: 'ONB-PT-261214-02', decision: 'APPROVE', sanityDryRun: true }
  });
  const onbPtPriyankaL1 = await httpReq('/api/v12127/onboarding/decide', {
    method: 'POST', body: { email: 'priyankajoshi.samyak@gmail.com', onboardingId: 'ONB-PT-261214-02', decision: 'STAGE1_APPROVE', sanityDryRun: true }
  });
  const onbPtPriyankaFinalBlocked = await httpReq('/api/v12127/onboarding/decide', {
    method: 'POST', body: { email: 'priyankajoshi.samyak@gmail.com', onboardingId: 'ONB-PT-261214-02', decision: 'APPROVE', sanityDryRun: true }
  });
  const onbPtMonikaOverride = await httpReq('/api/v12127/onboarding/decide', {
    method: 'POST', body: { email: 'monikasain223@gmail.com', onboardingId: 'ONB-PT-261214-02', decision: 'APPROVE', overridePriyanka: true, sanityDryRun: true }
  });
  const pendingOnb = await httpReq('/api/v12127/onboarding/pending-main-data?email=rklodi95@gmail.com');
  rec('G140-4-ONBOARDING-SPLIT-200-403-MATRIX',
    onbBoRakesh.status === 200 && onbBoMonikaBlocked.status === 403 &&
    onbPtRakeshBlocked.status === 403 && onbPtPriyankaL1.status === 200 &&
    onbPtPriyankaFinalBlocked.status === 403 && onbPtMonikaOverride.status === 200 && onbPtMonikaOverride.data.overridePriyanka === true &&
    pendingOnb.status === 200 && Number(pendingOnb.data.totalPending || 0) > 0,
    `boRakesh=${onbBoRakesh.status}, boMonika=${onbBoMonikaBlocked.status}, ptRakesh=${onbPtRakeshBlocked.status}, ptPriyankaL1=${onbPtPriyankaL1.status}, ptPriyankaFinal=${onbPtPriyankaFinalBlocked.status}, ptMonikaOverride=${onbPtMonikaOverride.status}, pendingMain=${pendingOnb.data && pendingOnb.data.totalPending}`
  );

  // 4. Monika Full Admin Hub + Strict Role-Scoped Tasks across Counselor vs New Lead Team vs Franchise vs HR vs HQ
  const monikaHub = await httpReq('/api/v12127/admin/monika-hub?email=monikasain223@gmail.com');
  const tasksMonika = await httpReq('/api/v1213/tasks?email=monikasain223@gmail.com');
  const tasksNewLead = await httpReq('/api/v83/daily-checklists?email=newleads@samyakinfotech.com&role=New%20Lead%20Team');
  const tasksDev = await httpReq('/api/v83/daily-checklists?email=rathoredev136@gmail.com');
  const tasksRakesh = await httpReq('/api/v83/daily-checklists?email=rklodi95@gmail.com');
  const tasksZahid = await httpReq('/api/v83/daily-checklists?email=khanmdzahid@gmail.com');
  const newLeadText = JSON.stringify((tasksNewLead.data && tasksNewLead.data.items) || []);
  const devText = JSON.stringify((tasksDev.data && tasksDev.data.items) || []);
  const rakeshText = JSON.stringify((tasksRakesh.data && tasksRakesh.data.items) || []);
  rec('G140-5-MONIKA-ADMIN-AND-ROLE-SCOPED-TASKS',
    monikaHub.status === 200 && monikaHub.data.canActionCorrectionQueue === true && monikaHub.data.canApproveNonBrandOwnedOnboarding === true && monikaHub.data.canApproveBrandOwnedOnboarding === false &&
    tasksMonika.status === 200 && tasksMonika.data.monikaAdminFullAccess === true &&
    !/follow[\s-]*up|student\s*admission|batch\s*attendance/i.test(newLeadText) &&
    !/student\s*admission|counselor\s*checklist|batch\s*attendance/i.test(devText) &&
    !/student\s*admission|counselor\s*checklist|franchise\s*b2b/i.test(rakeshText) &&
    tasksZahid.status === 200 && tasksZahid.data.strictRoleScopeV12127 === 'HQ_OPS_TECH',
    `monikaHub=${monikaHub.status}, nlScope=${tasksNewLead.data && tasksNewLead.data.strictRoleScopeV12127}, devScope=${tasksDev.data && tasksDev.data.strictRoleScopeV12127}, hrScope=${tasksRakesh.data && tasksRakesh.data.strictRoleScopeV12127}, hqScope=${tasksZahid.data && tasksZahid.data.strictRoleScopeV12127}`
  );

  // 5. Role-Wise Kanha + Human AI Domain KB + "Digital Marketing course" Routing + Zero Repeat "Radhe Radhe"
  const kanhaDmCourse = await httpReq('/api/v12115/kanha/ask', {
    method: 'POST', body: { email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', question: 'Digital Marketing course' }
  });
  const kanhaRakesh = await httpReq('/api/v12115/kanha/ask', {
    method: 'POST', body: { email: 'rklodi95@gmail.com', realEmail: 'rklodi95@gmail.com', question: 'Aaj mujhe kya karna chahiye?' }
  });
  const kanhaNoDemo = await httpReq('/api/v12115/kanha/ask', {
    method: 'POST', body: { email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', question: 'No-Demo Policy kya hai?' }
  });
  const dmQuery = kanhaDmCourse.data && kanhaDmCourse.data.directAction && kanhaDmCourse.data.directAction.args && kanhaDmCourse.data.directAction.args.query;
  rec('G140-6-KANHA-ROLE-WISE-KB-AND-DIGITAL-MARKETING',
    kanhaDmCourse.status === 200 && dmQuery === 'Digital Marketing' && !/^Radhe\s+Radhe/i.test(kanhaDmCourse.data.reply || '') &&
    kanhaRakesh.status === 200 && /Samyak Pulse/i.test(kanhaRakesh.data.reply || '') && !/installment dues/i.test(kanhaRakesh.data.reply || '') &&
    kanhaNoDemo.status === 200 && /9\.105\.106\.105/.test(kanhaNoDemo.data.reply || '') && /Expert Career Counselling/i.test(kanhaNoDemo.data.reply || ''),
    `dmQuery=${dmQuery}, rakeshReplyOk=${/Samyak Pulse/i.test((kanhaRakesh.data && kanhaRakesh.data.reply) || '')}, noDemoKbOk=${/9\.105\.106\.105/.test((kanhaNoDemo.data && kanhaNoDemo.data.reply) || '')}`
  );

  // 6. Franchise!R85 Monthly Automated Royalty Calculator (11% + 18% GST + ₹354 SIM)
  const roy = await httpReq('/api/v12127/franchise/royalty-calculator?email=mmittal2000@gmail.com&month=Dec-2026');
  const firstRow = roy.data && Array.isArray(roy.data.rows) ? roy.data.rows[0] : null;
  const expectedRoy = firstRow ? Math.round(firstRow.revenueRs * 0.11) : -1;
  const expectedGst = firstRow ? Math.round(expectedRoy * 0.18) : -1;
  const expectedTot = firstRow ? expectedRoy + expectedGst + firstRow.simChargeRs : -1;
  rec('G140-7-FRANCHISE-R85-ROYALTY-CALC',
    roy.status === 200 && firstRow && firstRow.royalty11Rs === expectedRoy && firstRow.gst18Rs === expectedGst && firstRow.totalPayableRs === expectedTot && firstRow.simChargeRs === 354,
    firstRow ? `${firstRow.branch}: rev=₹${firstRow.revenueRs}, 11%=₹${firstRow.royalty11Rs}, 18%GST=₹${firstRow.gst18Rs}, SIM=₹${firstRow.simChargeRs}, total=₹${firstRow.totalPayableRs}` : 'no rows'
  );

  // 7. Sheet/Drive Corner Cases: <8KB Block, sanityDryRun Cache Skip, Custodians Rakesh/Krishna/Sarwar, Future-Date Badge, Dash PG, PG Cache Sync
  const tinyJpgB64 = 'data:image/jpeg;base64,' + Buffer.alloc(169, 0x41).toString('base64');
  const tinyBlocked = await httpReq('/api/v735/forms/submit', {
    method: 'POST',
    body: { email: 'mmittal2000@gmail.com', formType: 'NEW_ADMISSION', payload: { receiptScanDataUrl: tinyJpgB64 } }
  });
  const dryRunCache = await httpReq('/api/v12127/cache-sync/bump', {
    method: 'POST',
    body: { email: 'mmittal2000@gmail.com', sanityDryRun: true }
  });
  const [custRakesh, custKrishna, custSarwar, futAudit, dashPg, speedSt] = await Promise.all([
    httpReq('/api/v12116/forms/custodian-balances?email=rklodi95@gmail.com'),
    httpReq('/api/v12116/forms/custodian-balances?email=singhkannu94@gmail.com'),
    httpReq('/api/v12116/forms/custodian-balances?email=sarwarkhan.samyak@gmail.com'),
    httpReq('/api/v12127/accounts/payment-audit-flags?email=mmittal2000@gmail.com'),
    httpReq('/api/v12127/dash/hq-work-volume'),
    httpReq('/api/v12112/speed/status')
  ]);
  rec('G140-8-HARDENING-8KB-CUSTODIANS-FUTURE-DASH-CACHE',
    tinyBlocked.status === 400 && tinyBlocked.data.code === 'RECEIPT_IMAGE_TOO_SMALL_MIN_8KB' &&
    dryRunCache.status === 200 && dryRunCache.headers.get('x-samyak-hot-cache-invalidation') === 'SKIPPED_DRY_RUN' &&
    custRakesh.status === 200 && custKrishna.status === 200 && custSarwar.status === 200 &&
    futAudit.status === 200 && (futAudit.data.items || []).some(x => x.enrolmentId === '2612-21152' && x.futureDateWarning === true) &&
    dashPg.status === 200 && dashPg.data.source === 'CLOUD_RUN_POSTGRESQL' &&
    speedSt.status === 200 && speedSt.data.hotCache && speedSt.data.hotCache.pgCrossInstanceSyncActive === true,
    `tiny400=${tinyBlocked.status}, drySkip=${dryRunCache.headers.get('x-samyak-hot-cache-invalidation')}, cust=${custRakesh.status}/${custKrishna.status}/${custSarwar.status}, fut2612=${futAudit.status}, dashPg=${dashPg.status}, pgCacheSync=${speedSt.data && speedSt.data.hotCache && speedSt.data.hotCache.pgCrossInstanceSyncActive}`
  );

  // 8. Headless Chrome CDP UI Checks
  await runCdpChecks();

  const failed = results.filter(r => !r.ok);
  console.log(`\n=== GATE 140 SUMMARY: ${results.length - failed.length}/${results.length} PASSED ===`);
  if (failed.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('GATE 140 FATAL:', err);
  process.exit(1);
});
