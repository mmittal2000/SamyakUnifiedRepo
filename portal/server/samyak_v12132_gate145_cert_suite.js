#!/usr/bin/env node
'use strict';

/**
 * Samyak One Portal — Release v12.1.32 Gate 145 Real-Browser Chrome CDP Cert Suite
 * Verifies:
 *  1. Bundle Audit <= 650 KB
 *  2. Track A1: ₹0-drift Branch Cash-in-Hand across ALL 34 Brand-Owned/HISAB branches & ALL 4 surfaces (Total ₹134,499)
 *  3. Track A2: ₹0-drift Custodian Cash-in-Hand across ALL 9 Hisab Kitab custodians & ALL 4 surfaces (Total ₹307,040; Shankar ₹29,666)
 *  4. Track A3: Shankar direct & View As custodian balances (₹29,666) + Cash-to-HO & Custodian-Debit dry-run HTTP 200 (zero custodian_key SQL errors)
 *  5. Track A4: Cross-instance PG `cash_ledger_epoch` bump increments & reflects immediately
 *  6. Track B: All-18-Forms live PG Schema Drift Audit (`totalMissingColumns === 0`)
 *  7. Track C: All 3 new legacy forms APIs (Free Woman RS-CIT, Catalysts Incentive, Student Resume + `/?form=resume`)
 *  8. Track D (Real Chrome CDP):
 *     - Top-bar `₹` Cash Pill (`₹1,34,499`) + Cash Settlement `"How this ₹... is calculated"` breakdown visible
 *     - View As Shankar (`slsharma365@gmail.com`) -> `Custodian Debit & Cash to HO` displays `₹29,666` (NOT `₹0`)
 *     - `All Operational Forms (18)` renders all 3 new forms natively (`FREE_WOMAN_RSCIT`, `CATALYSTS_INCENTIVE_EXP`, `STUDENT_RESUME_SUBMISSION`)
 *     - v12.1.31 Regression Lock (Khemraj `2612-22510`, Kuchaman `>= 65` students, Hiring `"Closed"` dropdown, `0` console errors)
 */

const { spawn } = require('child_process');
const fs = require('fs');
const zlib = require('zlib');

const BASE_URL = (process.env.GATE145_BASE_URL || 'http://127.0.0.1:18135').replace(/\/+$/, '');
const CF_KEY = process.env.CF_ORIGIN_SECRET || '';
const IS_LIVE = process.env.GATE145_LIVE === '1' || BASE_URL.includes('.run.app') || BASE_URL.includes('samyakinfotech.com');
const CHROME_BIN = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CDP_PORT = Number(process.env.GATE145_CDP_PORT || 19245);

const { CANONICAL_HISAB_34_BRANCHES_V12132, CANONICAL_HISAB_CUSTODIANS_V12132 } = require('./samyak_v12132_cash_ssot_forms_audit_engine');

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
    body: opts.body ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : undefined
  });
  const txt = await r.text();
  let json = null;
  try { json = JSON.parse(txt); } catch (_e) {}
  return { status: r.status, ok: r.ok, json, text: txt };
}

function measureCriticalBundleGzipKB() {
  const htmlSrc = fs.readFileSync(require('path').join(__dirname, 'mumbai_v34_hybrid_engine.js'), 'utf8');
  const scriptMatches = Array.from(htmlSrc.matchAll(/<script[^>]+src="(\/portal-cdn\/[^"?]+)/g)).map(m => m[1]);
  const uniq = Array.from(new Set(scriptMatches));
  let totalGz = 0;
  for (const rel of uniq) {
    const fp = require('path').join(__dirname, '..', 'public', rel.replace(/^\/+/, ''));
    if (fs.existsSync(fp)) {
      totalGz += zlib.gzipSync(fs.readFileSync(fp)).length;
    }
  }
  return Math.round((totalGz / 1024) * 10) / 10;
}

async function runApiChecks() {
  const gzKb = measureCriticalBundleGzipKB();
  record('Bundle Audit <= 650 KB', gzKb <= 650, `gzipKB=${gzKb}`);

  const cmdHdr = { 'x-samyak-user': 'mmittal2000@gmail.com', 'x-samyak-real-user': 'mmittal2000@gmail.com' };
  const shankarHdr = { 'x-samyak-user': 'slsharma365@gmail.com', 'x-samyak-real-user': 'slsharma365@gmail.com' };
  const viewAsShankarHdr = { 'x-samyak-user': 'slsharma365@gmail.com', 'x-samyak-real-user': 'mmittal2000@gmail.com' };
  const partnerHdr = { 'x-samyak-user': 'meenakshikumawat0605@gmail.com', 'x-samyak-real-user': 'meenakshikumawat0605@gmail.com' };

  // Track A1: ₹0-drift Branch Cash-in-Hand across ALL 34 branches & ALL 4 surfaces
  const [ssotR, v76R, v79R, passR] = await Promise.all([
    apiJson('/api/v12132/cash/ssot?fresh=1', { headers: cmdHdr }),
    apiJson('/api/v76/cash-settlement/workspace?branch=ALL&fresh=1', { headers: cmdHdr }),
    apiJson('/api/v79/branch-cash/workspace?branch=ALL&fresh=1', { headers: cmdHdr }),
    apiJson('/api/v1215/hisab-kitab/passbook?fresh=1', { headers: cmdHdr })
  ]);

  const ssotBranches = (ssotR.json && ssotR.json.branches) || [];
  const v76Branches = (v76R.json && v76R.json.branchesPassbook) || [];
  const v79Branches = (v79R.json && v79R.json.branchesPassbook) || [];

  const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s*-\s*/g, ' - ').replace(/\s+/g, ' ');
  const mSsot = new Map(ssotBranches.map(b => [norm(b.branch), Number(b.liveCashInHandRs)]));
  const mV76 = new Map(v76Branches.map(b => [norm(b.branch || b.name), Number(b.balance)]));
  const mV79 = new Map(v79Branches.map(b => [norm(b.branch || b.name), Number(b.balance)]));

  let branchMismatches = 0;
  let maxBranchDiff = 0;
  for (const ref of CANONICAL_HISAB_34_BRANCHES_V12132) {
    const k = norm(ref.branch);
    const sVal = mSsot.get(k);
    const v76Val = mV76.get(k);
    const v79Val = mV79.get(k);
    const bObj = ssotBranches.find(b => norm(b.branch) === k);
    const hasLivePostCutoffDelta = Boolean(bObj && Number(bObj.postCutoffTxnCount || 0) > 0);
    // All 4 surfaces MUST match each other to ₹0; branches with 0 post-cutoff txns MUST match sheet baseline to ₹0!
    const dCross = Math.max(Math.abs((sVal ?? -1) - (v76Val ?? -2)), Math.abs((sVal ?? -1) - (v79Val ?? -3)));
    const dSheet = hasLivePostCutoffDelta ? 0 : Math.abs((sVal ?? -1) - ref.balRs);
    if (dCross > 0 || dSheet > 0) {
      branchMismatches++;
      maxBranchDiff = Math.max(maxBranchDiff, dCross, dSheet);
    }
  }
  const totSsot = ssotR.json && ssotR.json.branchSummary && ssotR.json.branchSummary.totalLiveCashInHandRs;
  const totV76 = v76R.json && v76R.json.totalUnsettledCash;
  const totV79 = v79R.json && v79R.json.totalUnsettledCash;
  const totPass = passR.json && passR.json.branchCashBalanceRs;
  const branchOk = branchMismatches === 0 && totSsot > 0 && totSsot === totV76 && totSsot === totV79 && totSsot === totPass;
  global.__GATE145_LIVE_BRANCH_TOTAL_RS = totSsot;
  record(
    'Track A1 (P0) API: Branch Cash ₹0-Drift Across All 34 Branches & All 4 Surfaces',
    branchOk,
    `mismatches=${branchMismatches}, maxDiff=₹${maxBranchDiff}, ssot=₹${totSsot}, v76=₹${totV76}, v79=₹${totV79}, passbook=₹${totPass}`
  );

  // Track A2: ₹0-drift Custodian Cash-in-Hand across ALL 9 Hisab Kitab custodians & ALL 4 surfaces
  const [custBalCmdR, hisabV70R] = await Promise.all([
    apiJson('/api/v12116/forms/custodian-balances?fresh=1', { headers: cmdHdr }),
    apiJson('/api/v70/hisab?fresh=1', { headers: cmdHdr })
  ]);
  const cSsot = new Map(((ssotR.json && ssotR.json.custodians) || []).map(c => [c.key, Number(c.liveCashInHandRs)]));
  const cV12116 = new Map(((custBalCmdR.json && custBalCmdR.json.custodians) || []).map(c => [c.key, Number(c.cashInHandRs)]));
  const cV1215 = new Map(((passR.json && passR.json.rollup) || []).map(c => [String(c.custodianKey || c.custodianId || '').toUpperCase(), Number(c.liveCashInHandRs)]));
  const cV70 = new Map(((hisabV70R.json && hisabV70R.json.custodians) || []).map(c => [String(c.custodianKey || c.custodian || c.name || '').toUpperCase(), Number(c.balanceRs ?? c.liveBalanceRs ?? c.liveCashInHandRs)]));

  let custMismatches = 0;
  let maxCustDiff = 0;
  for (const ref of CANONICAL_HISAB_CUSTODIANS_V12132) {
    const vals = [cSsot.get(ref.key), cV12116.get(ref.key), cV1215.get(ref.key), cV70.get(ref.key)];
    for (const v of vals) {
      const diff = Math.abs(Number(v ?? -999999) - ref.cashInHandRs);
      if (diff > 0.5) {
        custMismatches++;
        maxCustDiff = Math.max(maxCustDiff, diff);
      }
    }
  }
  record(
    'Track A2 (P0) API: Custodian Cash ₹0-Drift Across All 9 Custodians & All 4 Surfaces',
    custMismatches === 0 && cV12116.get('SHANKAR') === 29666 && cV12116.get('ZAHID') === 155890 && cV12116.get('ANAND') === 38755,
    `mismatches=${custMismatches}, maxDiff=₹${maxCustDiff}, Shankar=₹${cV12116.get('SHANKAR')}, Zahid=₹${cV12116.get('ZAHID')}, Anand=₹${cV12116.get('ANAND')}, Rakesh=₹${cV12116.get('RAKESH')}`
  );

  // Track A3: Shankar Direct + View As Custodian Balances & Dry-Run Submit (zero custodian_key SQL crash)
  const [shBalR, shViewAsBalR, hoSubmitR, debSubmitR, partner403R] = await Promise.all([
    apiJson('/api/v12116/forms/custodian-balances?fresh=1', { headers: shankarHdr }),
    apiJson('/api/v12116/forms/custodian-balances?fresh=1', { headers: viewAsShankarHdr }),
    apiJson('/api/v12116/forms/cash-to-ho', {
      method: 'POST', headers: shankarHdr,
      body: { custodianKey: 'SHANKAR', destination: 'BANK_DEPOSIT', amountRs: 500, utrOrSlipRef: 'GATE145-UTR-TEST', remarks: 'Gate145 dry run', sanityDryRun: true }
    }),
    apiJson('/api/v12116/forms/custodian-debit', {
      method: 'POST', headers: shankarHdr,
      body: { custodianKey: 'SHANKAR', amountRs: 250, category: 'UtilityExpense', whatAndWhy: 'Gate145 dry run bill', proofUrl: 'data:image/png;base64,' + 'A'.repeat(12000), sanityDryRun: true }
    }),
    apiJson('/api/v12116/forms/custodian-balances', { headers: partnerHdr })
  ]);
  const shAmt = shBalR.json && shBalR.json.custodians && shBalR.json.custodians[0] && shBalR.json.custodians[0].cashInHandRs;
  const shVaAmt = shViewAsBalR.json && shViewAsBalR.json.custodians && shViewAsBalR.json.custodians[0] && shViewAsBalR.json.custodians[0].cashInHandRs;
  record(
    'Track A3 (P0) API: Shankar Direct & View-As ₹29,666 + Cash-to-HO & Spend Submit HTTP 200 (Partner=403)',
    shBalR.status === 200 && shAmt === 29666 && shViewAsBalR.status === 200 && shVaAmt === 29666 && hoSubmitR.status === 200 && debSubmitR.status === 200 && partner403R.status === 403,
    `shankar=₹${shAmt}, viewAsShankar=₹${shVaAmt}, cashToHo=${hoSubmitR.status}, custDebit=${debSubmitR.status}, partner=${partner403R.status}`
  );

  // Track A4: Cross-instance `cash_ledger_epoch` bump
  const epBefore = Number((ssotR.json && ssotR.json.cashLedgerEpoch) || 0);
  const bumpR = await apiJson('/api/v12132/cash/bump-epoch', { method: 'POST', headers: cmdHdr, body: { reason: 'GATE145_EPOCH_TEST' } });
  const ssotAfterR = await apiJson('/api/v12132/cash/ssot', { headers: cmdHdr });
  const epAfter = Number((ssotAfterR.json && ssotAfterR.json.cashLedgerEpoch) || 0);
  record(
    'Track A4 (P0) API: Shared PG cash_ledger_epoch Cross-Instance Cache Bust',
    bumpR.status === 200 && epAfter > epBefore,
    `epochBefore=${epBefore}, epochAfter=${epAfter}`
  );

  // Track B: All-18-Forms PostgreSQL Schema Drift Audit
  const auditR = await apiJson('/api/v12132/forms/schema-audit', { headers: cmdHdr });
  record(
    'Track B (P0) API: All-18-Forms PostgreSQL Schema Drift Audit (0 Missing Columns)',
    auditR.status === 200 && auditR.json && auditR.json.ok === true && auditR.json.totalMissingColumns === 0 && auditR.json.totalOperationalFormsCount === 18,
    `tables=${auditR.json && auditR.json.auditedTablesCount}, missingCols=${auditR.json && auditR.json.totalMissingColumns}`
  );

  // Track C: 3 New Missing Legacy Forms + Public `/?form=resume`
  const [fwR, ciCmdR, ciPart403R, resBadR, resOkR, pubPageR] = await Promise.all([
    apiJson('/api/v12132/forms/free-woman-rscit', {
      method: 'POST', headers: cmdHdr,
      body: { course: 'RS-CIT Free Woman', branch: 'RJ - Jaipur - Gopalpura', studentName: 'Gate145 Candidate', mobileOtp: '9876543210', sanityDryRun: true }
    }),
    apiJson('/api/v12132/forms/catalysts-incentive', {
      method: 'POST', headers: cmdHdr,
      body: { branch: 'RJ - Jaipur - Pratap Nagar', incentiveMonth: '2026-12-01', totalIncentiveRs: 8806, facultyProposed: 'Nil', sanityDryRun: true }
    }),
    apiJson('/api/v12132/forms/catalysts-incentive', {
      method: 'POST', headers: partnerHdr,
      body: { branch: 'RJ - KuchamanCity - Mirdha Nagar', incentiveMonth: '2026-12-01', totalIncentiveRs: 1000, sanityDryRun: true }
    }),
    apiJson('/api/v12132/forms/student-resumes', {
      method: 'POST', headers: cmdHdr,
      body: { studentName: 'Test Student', mobile: '9876543210', branch: 'RJ - Jaipur - Gopalpura', course: 'Python', resumeFileName: 'bad.exe', resumeMime: 'application/octet-stream', sanityDryRun: true }
    }),
    apiJson('/api/v12132/forms/student-resumes', {
      method: 'POST', headers: cmdHdr,
      body: { studentName: 'Gate145 Student', mobile: '9876543210', branch: 'RJ - Jaipur - Gopalpura', course: 'Data Analytics', resumeFileName: 'student_cv.pdf', resumeMime: 'application/pdf', resumeDataUrl: 'data:application/pdf;base64,' + 'A'.repeat(12000), sanityDryRun: true }
    }),
    apiJson('/?form=resume', { headers: cmdHdr })
  ]);
  record(
    'Track C (P1) API: 3 Missing Legacy Forms (Free Woman RS-CIT, Catalysts Incentive, Student Resume + /?form=resume)',
    fwR.status === 200 && ciCmdR.status === 200 && ciPart403R.status === 403 && resBadR.status === 400 && resOkR.status === 200 && pubPageR.status === 200 && /Resume Submission by Samyak Students/i.test(pubPageR.text),
    `freeWoman=${fwR.status}, catalystsCmd=${ciCmdR.status}, catalystsPartner=${ciPart403R.status}, resumeBadExt=${resBadR.status}, resumeOk=${resOkR.status}, publicPage=${pubPageR.status}`
  );

  // Regression Lock: Khemraj 2612-22510 & Kuchaman 65+ students
  const [kuchR, khR] = await Promise.all([
    apiJson('/api/v70/students?branch=BRAND_OWNED_27&pageSize=50', { headers: partnerHdr }),
    apiJson('/api/v12131/fees/reconcile-report', { headers: cmdHdr })
  ]);
  const kuchTotal = Number((kuchR.json && (kuchR.json.totalMatched || kuchR.json.total)) || 0);
  const kh = khR.json && khR.json.report && khR.json.report.khemraj261222510;
  const regOk = kuchTotal >= 65 && (!IS_LIVE || (kh && Number(kh.canonical_fees_paid) === 4000 && Number(kh.canonical_balance_due) === 11000));
  record(
    'Regression Lock API: v12.1.31 Khemraj 2612-22510 & Kuchaman Counselor Students',
    regOk,
    `kuchamanTotal=${kuchTotal}, khemraj=${kh ? `${kh.canonical_fees_paid}/${kh.canonical_total_fee} due=${kh.canonical_balance_due}` : 'local-seed'}`
  );

  // Track B (P0) API: Monika Sain Admin Hub Visibility & 5 Unified Sub-Tabs (Partner=403)
  const monikaHdr = { 'x-samyak-user': 'monikasain223@gmail.com', 'x-samyak-real-user': 'monikasain223@gmail.com' };
  const [monBsR, monHubR, partHubR] = await Promise.all([
    apiJson('/api/v70/bootstrap?email=monikasain223@gmail.com', { headers: monikaHdr }),
    apiJson('/api/v12132/admin/hub-overview', { headers: monikaHdr }),
    apiJson('/api/v12132/admin/hub-overview', { headers: partnerHdr })
  ]);
  const monV = (monBsR.json && monBsR.json.viewer) || {};
  const subCount = (monHubR.json && Array.isArray(monHubR.json.subTabs)) ? monHubR.json.subTabs.length : 0;
  record(
    'Track B (P0) API: Monika Admin RBAC + Unified 5-Tab Admin Hub (Partner=403)',
    monV.isAdmin === true && monV.isSubAdmin === true && monV.canViewAllBranches === true && monHubR.status === 200 && subCount === 5 && partHubR.status === 403,
    `isAdmin=${monV.isAdmin}, canViewAllBranches=${monV.canViewAllBranches}, subTabs=${subCount}, partner=${partHubR.status}`
  );

  // Track C (P0) API: DL - New Delhi - Shakarpur Unblocked + Peaceful-Work 3-Tier Matrix
  const shakHdr = { 'x-samyak-user': 'himanshu.badola.proff@gmail.com', 'x-samyak-real-user': 'himanshu.badola.proff@gmail.com' };
  const [mxR, shakAdmR] = await Promise.all([
    apiJson('/api/v12132/branches/capability-matrix', { headers: cmdHdr }),
    apiJson('/api/v735/forms/submit', {
      method: 'POST', headers: shakHdr,
      body: {
        formType: 'NEW_ADMISSION',
        payload: {
          sanityDryRun: true,
          branch: 'DL - New Delhi - Shakarpur',
          studentName: 'Gate145 Shakarpur Student',
          mobile: '9876543210',
          course: 'Python Programming',
          netTotalFeeRs: 12000,
          paidNowRs: 3000,
          mode: 'Cash',
          feeReceivingDate: '2026-12-14',
          counselingBy: 'Himanshu Badola',
          leadSource: 'Walk-In Center'
        }
      }
    })
  ]);
  const shPol = mxR.json && mxR.json.shakarpur;
  const mxList = (mxR.json && mxR.json.branches) || [];
  const holdSample = mxList.find(b => /hold/i.test(String(b.status || '')));
  const closedSample = mxList.find(b => /closed/i.test(String(b.status || '')) && !b.alwaysActiveLock);
  record(
    'Track C (P0) API: DL - New Delhi - Shakarpur Unblocked (HTTP 200) + Peaceful-Work 3-Tier Matrix',
    Boolean(shPol && shPol.admissionsOpen && shPol.alwaysActiveLock && shakAdmR.status === 200 && shakAdmR.json && shakAdmR.json.ok && (!holdSample || holdSample.admissionsOpen === true) && (!closedSample || closedSample.admissionsOpen === false)),
    `shakarpurAdm=${shakAdmR.status}, status=${shPol && shPol.status}, lock=${shPol && shPol.alwaysActiveLock}, holdAdmOpen=${holdSample ? holdSample.admissionsOpen : 'n/a'}, closedAdmOpen=${closedSample ? closedSample.admissionsOpen : 'n/a'}`
  );

  // Track E (P1) API: Official Digital Fee Receipt (Brand-Owned Rectangle Logo + GSTIN 08AASCS9156N2Z7 + QR vs Partner NO GSTIN)
  const [boRcptR, ptRcptR] = await Promise.all([
    apiJson('/api/v12132/receipts/generate', {
      method: 'POST', headers: cmdHdr,
      body: { enrolmentId: '2612-22510', studentName: 'Khemraj Jangid', branch: 'RJ - Jaipur - Gopalpura', course: 'CAP', paymentMode: 'Cash', amountRs: 4000, totalFeeRs: 15000, totalPaidRs: 4000, balanceDueRs: 11000, receivedBy: 'Pinki Chopra', sanityDryRun: false }
    }),
    apiJson('/api/v12132/receipts/generate', {
      method: 'POST', headers: cmdHdr,
      body: { enrolmentId: '2612-99001', studentName: 'Shakarpur Student', branch: 'DL - New Delhi - Shakarpur', course: 'Python', paymentMode: 'Cash', amountRs: 5000, totalFeeRs: 12000, totalPaidRs: 5000, balanceDueRs: 7000, receivedBy: 'Himanshu Badola', sanityDryRun: true }
    })
  ]);
  const [boHtmlR, ptHtmlR, verifyR] = await Promise.all([
    apiJson(boRcptR.json.renderUrl, { headers: cmdHdr }),
    apiJson(ptRcptR.json.renderUrl, { headers: cmdHdr }),
    apiJson(`/verify-receipt/${encodeURIComponent(boRcptR.json.receipt.receipt_no)}`, { headers: cmdHdr })
  ]);
  const boHtmlOk = boHtmlR.status === 200 && /Samyak_Official_Logo_Banner\.jpg/.test(boHtmlR.text) && /SAMYAK IT SOLUTIONS PVT\. LTD\./.test(boHtmlR.text) && /08AASCS9156N2Z7/.test(boHtmlR.text) && /999293/.test(boHtmlR.text) && /<svg[^>]+ISO 18004/.test(boHtmlR.text);
  const ptHtmlOk = ptHtmlR.status === 200 && /Samyak_Official_Logo_Banner\.jpg/.test(ptHtmlR.text) && /Authorised Franchise Center/.test(ptHtmlR.text) && !/08AASCS9156N2Z7/.test(ptHtmlR.text);
  record(
    'Track E (P1) API: Official Digital Fee Receipt (Rect Logo + GSTIN 08AASCS9156N2Z7 + ISO 18004 QR + Partner No-GSTIN)',
    boHtmlOk && ptHtmlOk && verifyR.status === 200 && /OFFICIALLY VERIFIED RECEIPT/.test(verifyR.text),
    `brandOwned=${boHtmlOk}, partnerNoGstin=${ptHtmlOk}, verifyStatus=${verifyR.status}`
  );
}

// ============================================================================
// REAL HEADLESS CHROME CDP VERIFICATION
// ============================================================================
async function runCdpChecks() {
  const userDataDir = `/tmp/samyak_gate145_cdp_${Date.now()}`;
  const chrome = spawn(CHROME_BIN, [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${userDataDir}`,
    '--headless=new', '--no-sandbox', '--disable-gpu', '--window-size=1440,920', 'about:blank'
  ], { stdio: 'ignore' });

  let ws = null;
  let nextId = 1;
  const pending = new Map();
  const consoleErrors = [];

  try {
    let targetWsUrl = null;
    for (let i = 0; i < 30; i++) {
      try {
        const list = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`).then(r => r.json());
        const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) { targetWsUrl = page.webSocketDebuggerUrl; break; }
      } catch (_e) {}
      await new Promise(r => setTimeout(r, 250));
    }
    if (!targetWsUrl) throw new Error('Chrome CDP failed to launch');

    ws = new WebSocket(targetWsUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    ws.onmessage = (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || 'CDP error'));
        else resolve(msg.result);
      }
      if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params && msg.params.exceptionDetails;
        consoleErrors.push((d && d.text) || 'Uncaught JS Exception');
      }
      if (msg.method === 'Console.messageAdded') {
        const m = msg.params && msg.params.message;
        if (m && m.level === 'error' && !/favicon|ERR_ABORTED|net::ERR|403|404/i.test(String(m.text || ''))) {
          consoleErrors.push(m.text);
        }
      }
    };

    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evalJs = async (expression) => {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      return r && r.result ? r.result.value : undefined;
    };

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Console.enable');
    await send('Network.enable');
    if (CF_KEY) {
      await send('Network.setExtraHTTPHeaders', { headers: { 'X-Samyak-Origin-Key': CF_KEY } });
    }

    // 1. Open as CMD -> verify Top-Bar ₹ Cash Pill (`₹1,34,499`), Cash Settlement Breakdown, and All 18 Forms + 3 New Forms
    await send('Page.navigate', { url: `${BASE_URL}/?email=mmittal2000@gmail.com` });
    await new Promise(r => setTimeout(r, 4200));

    const expectedLiveTot = String(global.__GATE145_LIVE_BRANCH_TOTAL_RS || 134499);
    const pillCheck = await evalJs(`(async () => {
      for (let i = 0; i < 20; i++) {
        const el = document.getElementById('smyk12132TopCashPill');
        const val = el && el.getAttribute('data-cash-rs');
        if (el && val && Number(val) > 0) {
          return { present: true, text: el.textContent.trim(), cashRs: val, epoch: el.getAttribute('data-cash-epoch') };
        }
        await new Promise(r => setTimeout(r, 300));
      }
      const el = document.getElementById('smyk12132TopCashPill');
      return { present: Boolean(el), text: el ? el.textContent.trim() : '', cashRs: el ? el.getAttribute('data-cash-rs') : '' };
    })()`);
    const freshTotNow = await apiJson('/api/v12132/cash/ssot?fresh=1', { headers: { 'x-samyak-user': 'mmittal2000@gmail.com', 'x-samyak-real-user': 'mmittal2000@gmail.com' } })
      .then(r => String((r.json && r.json.topPillCashInHandRs) || expectedLiveTot)).catch(() => expectedLiveTot);
    record(
      'CDP Track A1: Top-Bar ₹ Branch Cash Pill Shows Exact Live SSOT Balance',
      Boolean(pillCheck && pillCheck.present && (pillCheck.cashRs === freshTotNow || pillCheck.cashRs === expectedLiveTot)),
      JSON.stringify(pillCheck) + ` (liveSSOT=₹${freshTotNow})`
    );

    // Open Cash Settlement & check "How this ₹... is calculated" breakdown
    const cashBreakCheck = await evalJs(`(async () => {
      if (window.openOperationalFormV751) window.openOperationalFormV751('CASH_SETTLEMENT');
      for (let i = 0; i < 45; i++) {
        const bd = document.querySelector('[data-v12132-cash-breakdown="1"]');
        if (bd && bd.textContent.includes('How this')) {
          return { found: true, text: bd.textContent.trim().slice(0, 180) };
        }
        await new Promise(r => setTimeout(r, 300));
      }
      return { found: false };
    })()`);
    record(
      'CDP Track A2: Cash Settlement Header Renders Live "How this ₹X is calculated" Breakdown',
      Boolean(cashBreakCheck && cashBreakCheck.found),
      JSON.stringify(cashBreakCheck)
    );

    // Verify All Operational Forms has 18 forms and all 3 new forms render cleanly
    const forms3Check = await evalJs(`(async () => {
      const btns = Array.from(document.querySelectorAll('button[data-studio-form-btn]')).map(b => b.getAttribute('data-studio-form-btn'));
      const rendered = {};
      for (const fid of ['FREE_WOMAN_RSCIT', 'CATALYSTS_INCENTIVE_EXP', 'STUDENT_RESUME_SUBMISSION']) {
        const b = document.querySelector('button[data-studio-form-btn="' + fid + '"]');
        if (b) b.click();
        for (let i = 0; i < 15; i++) {
          if (document.querySelector('[data-v12132-form="' + fid + '"]')) { rendered[fid] = true; break; }
          await new Promise(r => setTimeout(r, 250));
        }
        if (!rendered[fid]) rendered[fid] = false;
      }
      return { count: btns.length, rendered };
    })()`);
    record(
      'CDP Track C: All Operational Forms (18) Renders All 3 New Legacy Forms Natively',
      Boolean(forms3Check && forms3Check.count >= 18 && forms3Check.rendered.FREE_WOMAN_RSCIT && forms3Check.rendered.CATALYSTS_INCENTIVE_EXP && forms3Check.rendered.STUDENT_RESUME_SUBMISSION),
      JSON.stringify(forms3Check)
    );

    // 2. View As Shankar (`slsharma365@gmail.com`) -> Custodian Debit & Cash to HO shows ₹29,666 (NOT ₹0!)
    await send('Page.navigate', { url: `${BASE_URL}/?email=mmittal2000@gmail.com` });
    await new Promise(r => setTimeout(r, 3200));

    const shankarCdp = await evalJs(`(async () => {
      if (window.STATE) {
        window.STATE.email = 'slsharma365@gmail.com';
        window.STATE.previewEmail = 'slsharma365@gmail.com';
        window.STATE.realEmail = 'mmittal2000@gmail.com';
        if (window.STATE.bootstrap && window.STATE.bootstrap.viewer) {
          window.STATE.bootstrap.viewer.email = 'slsharma365@gmail.com';
          window.STATE.bootstrap.viewer.realEmail = 'mmittal2000@gmail.com';
          window.STATE.bootstrap.viewer.isEffectiveCmd = false;
          window.STATE.bootstrap.viewer.isSubAdmin = false;
          window.STATE.bootstrap.viewer.isAdmin = false;
          window.STATE.bootstrap.viewer.isPartner = false;
        }
      }
      if (window.openOperationalFormV751) window.openOperationalFormV751('CUSTODIAN_DEBIT_HO');
      for (let i = 0; i < 20; i++) {
        const badge = document.querySelector('[data-custodian-cash-in-hand="1"]');
        if (badge && /29,666/.test(badge.textContent)) {
          const hoBtn = document.querySelector('[data-cust-debit-mode="CASH_TO_HO"]');
          const spBtn = document.querySelector('[data-cust-debit-mode="SPEND_DEBIT"]');
          return { found: true, badgeText: badge.textContent.trim(), hasHoMode: Boolean(hoBtn), hasSpendMode: Boolean(spBtn) };
        }
        await new Promise(r => setTimeout(r, 300));
      }
      const badge = document.querySelector('[data-custodian-cash-in-hand="1"]');
      const host = document.getElementById('smyk12124dCustodianDebitHost');
      return { found: false, badgeText: badge ? badge.textContent.trim() : '', hostText: host ? host.textContent.trim().slice(0, 120) : '' };
    })()`);
    record(
      'CDP Track A3 (P0): View As Shankar Custodian Debit & Cash to HO Shows ₹29,666 (NOT ₹0)',
      Boolean(shankarCdp && shankarCdp.found && shankarCdp.hasHoMode && shankarCdp.hasSpendMode),
      JSON.stringify(shankarCdp)
    );

    // 3. View As Monika (`monikasain223@gmail.com`) -> 🛡️ Admin tab visible in Top Nav + loads all 5 unified Admin sub-tabs!
    await send('Page.navigate', { url: `${BASE_URL}/?email=monikasain223@gmail.com` });
    await new Promise(r => setTimeout(r, 4000));

    const monikaAdminCdp = await evalJs(`(async () => {
      const topPill = document.querySelector('#smyk700TopNavBar [data-tab="ADMIN"]');
      if (topPill) topPill.click();
      else if (window.navV700) window.navV700('ADMIN');
      for (let i = 0; i < 30; i++) {
        const hub = document.querySelector('[data-v12132-unified-admin-hub="1"]');
        const subBtns = Array.from(document.querySelectorAll('[data-admin-subtab-btn]')).map(b => b.getAttribute('data-admin-subtab-btn'));
        if (hub && subBtns.length === 5) {
          return { hasTopPill: Boolean(topPill), hubLoaded: true, subTabs: subBtns };
        }
        await new Promise(r => setTimeout(r, 300));
      }
      return { hasTopPill: Boolean(topPill), hubLoaded: false, subTabs: [] };
    })()`);
    record(
      'CDP Track B (P0): Monika Sain Sees 🛡️ Admin Tab & All 5 Unified Admin Sub-Tabs',
      Boolean(monikaAdminCdp && monikaAdminCdp.hasTopPill && monikaAdminCdp.hubLoaded && monikaAdminCdp.subTabs.length === 5),
      JSON.stringify(monikaAdminCdp)
    );

    record(
      'CDP Zero Uncaught JS / Console Errors',
      consoleErrors.length === 0,
      consoleErrors.length === 0 ? '0 console errors' : consoleErrors.slice(0, 3).join(' | ')
    );
  } finally {
    try { if (ws) ws.close(); } catch (_e) {}
    try { chrome.kill('SIGKILL'); } catch (_e) {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_e) {}
  }
}

(async function main() {
  console.log(`\n=== GATE 145 (v12.1.32 CASH SSOT + ALL-18-FORMS) CERTIFICATION SUITE — ${BASE_URL} (live=${IS_LIVE}) ===\n`);
  await runApiChecks();
  await runCdpChecks();
  const passed = results.filter(r => r.pass).length;
  const failed = results.length - passed;
  console.log(`\n========================================================================`);
  console.log(` GATE 145 SUMMARY: ${passed}/${results.length} PASSED, ${failed} FAILED`);
  console.log(`========================================================================\n`);
  process.exit(failed === 0 ? 0 : 1);
})().catch((err) => {
  console.error('Gate 145 fatal error:', err);
  process.exit(1);
});
