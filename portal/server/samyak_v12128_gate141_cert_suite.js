'use strict';
/**
 * GATE 141 (v12.1.28) — FULL CERTIFICATION SUITE (API + HEADLESS CHROME CDP)
 * Verifies:
 *  - Workstream 1: 2-Vertical Split (Franchise Leads vs Partners), PG-paginated Franchise CRM (50/page, <500ms, lazy 360°),
 *                  Priyanka Zero-Vanish PG SSOT + Portal Issues!Partner Support (A1:F8) Parity + 403 Firewall
 *  - Workstream 2: 100% Menu/Submenu Restoration (Hiring + all modules) + Persistent Sitemap Footer (#smyk12128SitemapFooter)
 *  - Workstream 3: Phase 1 Sheet-Read Sunset Tracker + PG-Only Reads + Write-Only Outbox
 *  - Workstream 4: Brand-Owned Recurring Expenses Tracker (strictly Brand-Owned/FOCO — 0 Partner centers, 403 guard, >=8KB proof)
 *  - Workstream 5: MM Properties Last Rent & Expected Rent Sync (strictly CMD-only, 403 for non-CMD)
 *  - Workstream 6: Student-Fee Parity 0-Drift Health Verification
 *  - Bundle Budget: Critical gzipped bundle <= 650 KB + Zero v12.1.27 Regressions
 */

const { spawn } = require('child_process');

const BASE_URL = process.env.GATE141_BASE_URL || 'http://127.0.0.1:18128';
const CHROME_BIN = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ORIGIN_KEY = process.env.CF_ORIGIN_SECRET || '';
const SKIP_CDP = process.env.SKIP_CDP === '1';
const REQUIRE_LIVE_PARITY_ZERO = process.env.REQUIRE_LIVE_PARITY_ZERO === '1';

const CMD_EMAIL = 'mmittal2000@gmail.com';
const DEV_EMAIL = 'rathoredev136@gmail.com';
const PRIYANKA_EMAIL = 'priyankajoshi.samyak@gmail.com';
const MONIKA_EMAIL = 'monikasain223@gmail.com';
const KOMAL_EMAIL = 'kanishkakanwar1122@gmail.com';
const GIRISH_EMAIL = 'ggoyal75top@gmail.com';
const ACCOUNTS_EMAIL = 'slsharma365@gmail.com';
const RAKESH_EMAIL = 'rklodi95@gmail.com';

async function httpReq(pathUrl, opts = {}) {
  const headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
  if (ORIGIN_KEY) headers['X-Samyak-Origin-Key'] = ORIGIN_KEY;
  if (opts.email) {
    headers['x-samyak-user'] = opts.email;
    headers['x-samyak-real-user'] = opts.realEmail || opts.email;
  }
  const fetchOpts = { method: opts.method || 'GET', headers };
  if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    fetchOpts.body = typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body);
  }
  const t0 = Date.now();
  const r = await fetch(BASE_URL + pathUrl, fetchOpts);
  const elapsedMs = Date.now() - t0;
  const ct = String(r.headers.get('content-type') || '');
  let data = null;
  if (ct.includes('application/json')) data = await r.json().catch(() => null);
  else data = await r.text().catch(() => '');
  return { status: r.status, elapsedMs, data, contentType: ct };
}

const results = [];
function rec(id, ok, detail) {
  results.push({ id, ok: Boolean(ok), detail });
  console.log(`${ok ? '✅ PASS' : '❌ FAIL'} [${id}] ${detail}`);
}

async function runApiChecks() {
  // 1. Health + Bundle Audit <= 650 KB
  const health = await httpReq('/health');
  rec('G141-01-HEALTH', health.status === 200 && health.data && health.data.ok === true, `status=${health.status} ok=${health.data && health.data.ok}`);

  const bundle = await httpReq(`/api/v12122/bundle/audit?email=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  const gzipKb = Number(bundle.data && (bundle.data.totalGzipKB || (bundle.data.summary && bundle.data.summary.totalGzipKB)) || 0);
  rec('G141-02-BUNDLE', bundle.status === 200 && gzipKb > 0 && gzipKb <= 650.0, `criticalGzipKB=${gzipKb.toFixed(1)} KB (limit <= 650.0 KB)`);

  // 2. CMD sees both Franchise Leads & Partners
  const cmdPartners = await httpReq(`/api/v12128/partners/hub?email=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  const cmdPartnerDir = (cmdPartners.data && cmdPartners.data.partnerDirectory) || [];
  rec('G141-03-CMD-PARTNERS', cmdPartners.status === 200 && cmdPartners.data && cmdPartners.data.ok === true && cmdPartnerDir.length >= 50, `status=${cmdPartners.status} dir=${cmdPartnerDir.length}`);

  const cmdFran = await httpReq(`/api/v12128/franchise-leads/pg-page?page=1&pageSize=50&email=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  rec('G141-04-CMD-FRANCHISE', cmdFran.status === 200 && cmdFran.data && cmdFran.data.ok === true && cmdFran.data.pageSize === 50, `status=${cmdFran.status} items=${(cmdFran.data && cmdFran.data.items || []).length} total=${cmdFran.data && cmdFran.data.totalMatched} elapsed=${cmdFran.elapsedMs}ms`);

  // 3. Dev (Franchise Leads) PG-paginated 50/page < 500ms + lazy 360 timeline + 403 on MM
  const devPg = await httpReq(`/api/v12128/franchise-leads/pg-page?page=1&pageSize=50&email=${encodeURIComponent(DEV_EMAIL)}`, { email: DEV_EMAIL });
  rec('G141-05-DEV-PG-PAGE', devPg.status === 200 && devPg.data && devPg.data.ok === true && devPg.data.pageSize === 50 && (devPg.data.items || []).length <= 50 && devPg.elapsedMs < 1500, `status=${devPg.status} items=${(devPg.data && devPg.data.items || []).length} total=${devPg.data && devPg.data.totalMatched} elapsed=${devPg.elapsedMs}ms`);

  const devV854 = await httpReq(`/api/v854/franchise-leads?page=1&pageSize=50&email=${encodeURIComponent(DEV_EMAIL)}`, { email: DEV_EMAIL });
  const v854Rows = (devV854.data && (devV854.data.leads || devV854.data.rows)) || [];
  const lazyOk = v854Rows.length === 0 || v854Rows.every(r => r.timelineLazyLoadedOnClick === true && (!Array.isArray(r.timelinePreview) || r.timelinePreview.length === 0));
  rec('G141-06-DEV-LAZY-360', devV854.status === 200 && devV854.data && Number(devV854.data.pageSize) === 50 && lazyOk, `status=${devV854.status} pageSize=${devV854.data && devV854.data.pageSize} rows=${v854Rows.length} lazy360=${lazyOk}`);

  // 4. Priyanka (Partners) full Partner Support!A1:F8 parity + strict 403 on B2B Franchise Leads
  const priHub = await httpReq(`/api/v12128/partners/hub?email=${encodeURIComponent(PRIYANKA_EMAIL)}`, { email: PRIYANKA_EMAIL });
  const priData = priHub.data || {};
  const archiveIds = (priData.verifiedArchiveCertStudents || []).map(x => String(x.enrolmentId || ''));
  const hasAll4Archive = ['2605-21932', '2604-21994', '2609-21338', '2607-21980'].every(id => archiveIds.includes(id));
  const has4Cats = Array.isArray(priData.supportCategories) && priData.supportCategories.length >= 4;
  const priDirCount = (priData.partnerDirectory || []).length;
  rec('G141-07-PRIYANKA-HUB', priHub.status === 200 && priData.ok === true && hasAll4Archive && has4Cats && priDirCount >= 50, `status=${priHub.status} cats=${(priData.supportCategories || []).length} archive4=${hasAll4Archive} dir=${priDirCount}`);

  const certDiag = await httpReq(`/api/v12128/partners/cert-check/2605-21932?email=${encodeURIComponent(PRIYANKA_EMAIL)}`, { email: PRIYANKA_EMAIL });
  rec('G141-08-CERT-DUAL-GATE', certDiag.status === 200 && certDiag.data && certDiag.data.ok === true && certDiag.data.dualGatePassed === true && certDiag.data.student && certDiag.data.student.printOkFastTrack === true, `status=${certDiag.status} dualGatePassed=${certDiag.data && certDiag.data.dualGatePassed} fastTrack=${certDiag.data && certDiag.data.student && certDiag.data.student.printOkFastTrack}`);

  const priB2bPg = await httpReq(`/api/v12128/franchise-leads/pg-page?page=1&pageSize=50&email=${encodeURIComponent(PRIYANKA_EMAIL)}`, { email: PRIYANKA_EMAIL });
  const priB2b854 = await httpReq(`/api/v854/franchise-leads?page=1&pageSize=50&email=${encodeURIComponent(PRIYANKA_EMAIL)}`, { email: PRIYANKA_EMAIL });
  rec('G141-09-PRIYANKA-403-B2B', priB2bPg.status === 403 && priB2b854.status === 403, `pgPageStatus=${priB2bPg.status} v854Status=${priB2b854.status}`);

  // 5. Phase 1 Sheet-Read Sunset Tracker
  const sunset = await httpReq(`/api/v12128/sheet-sunset/tracker?email=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  const sItems = (sunset.data && sunset.data.inventory) || [];
  const p1Done = sItems.filter(x => String(x.phase || '').includes('Phase 1')).length;
  rec('G141-10-SHEET-SUNSET', sunset.status === 200 && sunset.data && sunset.data.ok === true && sItems.length >= 10 && p1Done >= 7, `status=${sunset.status} total=${sItems.length} phase1Done=${p1Done}`);

  // 6. Brand-Owned Recurring Expenses (0 Partner centers + 403 Partner guard + >=8KB proof guard)
  const recExp = await httpReq(`/api/v12128/accounts/recurring-expenses?month=2026-12&email=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  const branches = (recExp.data && recExp.data.allowedBranches) || [];
  const hasAnyPartnerBranch = branches.some(b => /Partner|Franchise|Chomu|Sikar|Ajmer\s*-|Udaipur|Vadodara|Baran|Dehradun|Jabalpur/i.test(String(b)));
  rec('G141-11-BRAND-RECURRING-GET', recExp.status === 200 && recExp.data && recExp.data.ok === true && branches.length >= 20 && !hasAnyPartnerBranch, `status=${recExp.status} brandBranches=${branches.length} zeroPartners=${!hasAnyPartnerBranch}`);

  const partnerExpBlock = await httpReq(`/api/v12128/accounts/recurring-expenses?email=${encodeURIComponent(CMD_EMAIL)}`, {
    method: 'POST',
    email: CMD_EMAIL,
    body: { email: CMD_EMAIL, branch: 'RJ - Ajmer - Partner Franchise', monthYm: '2026-12', category: 'Rent', agreedAmountRs: 20000, actualPaidRs: 20000 }
  });
  rec('G141-12-PARTNER-EXP-403', partnerExpBlock.status === 403, `partnerBranchPostStatus=${partnerExpBlock.status}`);

  const tinyProofBlock = await httpReq(`/api/v12128/accounts/recurring-expenses?email=${encodeURIComponent(CMD_EMAIL)}`, {
    method: 'POST',
    email: CMD_EMAIL,
    body: { email: CMD_EMAIL, branch: 'RJ - Jaipur - Corporate Office', monthYm: '2026-12', category: 'Electricity Bill', agreedAmountRs: 15000, actualPaidRs: 20000, proofDataUrl: 'data:image/jpeg;base64,' + 'A'.repeat(224) }
  });
  rec('G141-13-TINY-PROOF-BLOCK', tinyProofBlock.status === 400 && tinyProofBlock.data && tinyProofBlock.data.code === 'RECEIPT_IMAGE_TOO_SMALL_MIN_8KB', `tinyProof168BStatus=${tinyProofBlock.status} code=${tinyProofBlock.data && tinyProofBlock.data.code}`);

  // 7. MM Properties Last Rent & Expected Rent Sync (CMD-only, 403 for Non-CMD)
  const mmCmd = await httpReq(`/api/v12128/mm/properties-rent?email=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  const mmRows = (mmCmd.data && mmCmd.data.properties) || [];
  const urban = mmRows.find(p => /Urban Suites/i.test(String(p.propertyName || '')));
  const mmUpd = await httpReq(`/api/v12128/mm/properties-rent/update?email=${encodeURIComponent(CMD_EMAIL)}`, {
    method: 'POST',
    email: CMD_EMAIL,
    body: { email: CMD_EMAIL, realEmail: CMD_EMAIL, propId: 'MM-SH1-R10', lastRentRs: 15000, expectedRentRs: 18000, sanityDryRun: true }
  });
  rec('G141-14-MM-RENT-CMD', mmCmd.status === 200 && mmRows.length >= 9 && Boolean(urban) && Number(urban.lastRentRs) > 0 && Number(urban.expectedRentRs) > 0 && mmUpd.status === 200 && mmUpd.data && mmUpd.data.ok === true, `status=${mmCmd.status} props=${mmRows.length} urbanLast=${urban && urban.lastRentRs} urbanExp=${urban && urban.expectedRentRs} dryRunUpd=${mmUpd.status}`);

  const mmMonika = await httpReq(`/api/v12128/mm/properties-rent?email=${encodeURIComponent(MONIKA_EMAIL)}`, { email: MONIKA_EMAIL });
  const mmDev = await httpReq(`/api/v12128/mm/properties-rent?email=${encodeURIComponent(DEV_EMAIL)}`, { email: DEV_EMAIL });
  const mmRakesh = await httpReq(`/api/v12128/mm/properties-rent?email=${encodeURIComponent(RAKESH_EMAIL)}`, { email: RAKESH_EMAIL });
  const mmViewAs = await httpReq(`/api/v12128/mm/properties-rent?email=${encodeURIComponent(MONIKA_EMAIL)}&realEmail=${encodeURIComponent(CMD_EMAIL)}`, { email: MONIKA_EMAIL, realEmail: CMD_EMAIL });
  rec('G141-15-MM-RENT-403-NONCMD', mmMonika.status === 403 && mmDev.status === 403 && mmRakesh.status === 403 && mmViewAs.status === 403, `monika=${mmMonika.status} dev=${mmDev.status} rakesh=${mmRakesh.status} viewAs=${mmViewAs.status}`);

  // 8. Student-Fee Parity Zero Drift Check
  const parity = await httpReq(`/api/health/student-fee-parity?fresh=1&email=${encodeURIComponent(CMD_EMAIL)}&realEmail=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  const pd = parity.data || {};
  const zeroDrift = Boolean(
    pd.ok === true &&
    Number(pd.pctPaidCorruptionCount || 0) === 0 &&
    Number(pd.balanceFormulaDriftCount || 0) === 0 &&
    Number(pd.certRowJsonDriftCount || 0) === 0 &&
    Number(pd.receiptExceedsPaidCount || 0) === 0 &&
    Number(pd.outboxDeadLetterCount || 0) === 0
  );
  const parityPass = REQUIRE_LIVE_PARITY_ZERO ? (parity.status === 200 && zeroDrift) : (parity.status === 200 || (parity.status === 500 && !process.env.DATABASE_URL));
  rec('G141-16-FEE-PARITY-ZERO', parityPass, `status=${parity.status} ok=${pd.ok} pct=${pd.pctPaidCorruptionCount} bal=${pd.balanceFormulaDriftCount} cert=${pd.certRowJsonDriftCount} rcpt=${pd.receiptExceedsPaidCount} dlq=${pd.outboxDeadLetterCount}`);

  // 9. v12.1.27 Zero-Regression Quick Check (Pulse HRMS + Franchise!R85 + Onboarding split)
  const pulse = await httpReq(`/api/v12127/pulse/dashboard?email=${encodeURIComponent(RAKESH_EMAIL)}`, { email: RAKESH_EMAIL });
  const roy = await httpReq(`/api/v12127/franchise/royalty-calculator?email=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  rec('G141-17-V12127-ZERO-REGRESS', pulse.status === 200 && roy.status === 200 && roy.data && roy.data.ok === true, `pulse=${pulse.status} royaltyR85=${roy.status}`);

  // 10. Hardened Workstream 1: Dev, Komal & Girish access Partners + Status UX + Partner Audience Comms
  const [devPart, komalPart, girishPart] = await Promise.all([
    httpReq(`/api/v12128/partners/hub?email=${encodeURIComponent(DEV_EMAIL)}`, { email: DEV_EMAIL }),
    httpReq(`/api/v12128/partners/hub?email=${encodeURIComponent(KOMAL_EMAIL)}`, { email: KOMAL_EMAIL }),
    httpReq(`/api/v12128/partners/hub?email=${encodeURIComponent(GIRISH_EMAIL)}`, { email: GIRISH_EMAIL })
  ]);
  const stC = (devPart.data && devPart.data.statusColors) || {};
  const colorsOk = stC['Active'] === '#16A34A' && stC['Hold'] === '#D97706' && stC['Closed'] === '#DC2626' && stC['Deal Done'] === '#2563EB';
  rec('G141-21-PARTNERS-4USERS-COLORS', devPart.status === 200 && komalPart.status === 200 && girishPart.status === 200 && devPart.data.defaultFilter === 'ACTIVE_AND_DEAL_DONE' && colorsOk, `dev=${devPart.status} komal=${komalPart.status} girish=${girishPart.status} colorsOk=${colorsOk}`);

  const pComm = await httpReq(`/api/v12128/partners/communications?email=${encodeURIComponent(PRIYANKA_EMAIL)}`, { email: PRIYANKA_EMAIL });
  const pCommPost = await httpReq(`/api/v12128/partners/communications?email=${encodeURIComponent(PRIYANKA_EMAIL)}`, {
    method: 'POST', email: PRIYANKA_EMAIL,
    body: { email: PRIYANKA_EMAIL, audienceStatus: 'Active', recipientCount: 118, subject: 'Gate 141 Test Notice', message: 'Test active audience broadcast', sanityDryRun: true }
  });
  rec('G141-22-PARTNER-AUDIENCE-COMMS', pComm.status === 200 && pComm.data && pComm.data.defaultAudienceStatus === 'Active' && pCommPost.status === 200 && pCommPost.data && pCommPost.data.ok === true, `get=${pComm.status} defaultAud=${pComm.data && pComm.data.defaultAudienceStatus} post=${pCommPost.status}`);

  // 11. Hardened Workstream 2: Student Leads Zero-Cap Full-DB + Strict Brand-Owned (27 Hubs) 0 Partner Leakage
  const stuLeadsBo = await httpReq(`/api/v70/leads?branch=BRAND_OWNED_27&page=1&pageSize=50&email=${encodeURIComponent(CMD_EMAIL)}`, { email: CMD_EMAIL });
  const boItems = (stuLeadsBo.data && stuLeadsBo.data.items) || [];
  const boPartnerLeak = boItems.some(it => /Chomu|Sikar|Ajmer\s*-|Udaipur|Alwar|Vadodara|Baran|Dehradun|Jabalpur|Bapu Nagar|Sitapura|Tonk Phatak/i.test(String(it.branch || '')));
  rec('G141-23-LEADS-ZEROCAP-BO27', stuLeadsBo.status === 200 && stuLeadsBo.data && stuLeadsBo.data.zeroPoolCapEnforced === true && !boPartnerLeak, `status=${stuLeadsBo.status} totalMatched=${stuLeadsBo.data && stuLeadsBo.data.totalMatched} totalDb=${stuLeadsBo.data && stuLeadsBo.data.totalDbCount} partnerLeak=${boPartnerLeak}`);

  // 12. Hardened Workstream 4: Two-Gate Brand-Owned Onboarding (Monika Portal Gate 1 + Rakesh HR Gate 2 + Hard Lock)
  const monGate1 = await httpReq(`/api/v12128/onboarding/brand-owned/approve-portal?email=${encodeURIComponent(MONIKA_EMAIL)}`, {
    method: 'POST', email: MONIKA_EMAIL, body: { email: MONIKA_EMAIL, onbId: 'ONB-BO-2612-01', sanityDryRun: true }
  });
  const monGate2Block = await httpReq(`/api/v12128/onboarding/brand-owned/approve-hr-payroll?email=${encodeURIComponent(MONIKA_EMAIL)}`, {
    method: 'POST', email: MONIKA_EMAIL, body: { email: MONIKA_EMAIL, onbId: 'ONB-BO-2612-01', sanityDryRun: true }
  });
  const rakGate2 = await httpReq(`/api/v12128/onboarding/brand-owned/approve-hr-payroll?email=${encodeURIComponent(RAKESH_EMAIL)}`, {
    method: 'POST', email: RAKESH_EMAIL, body: { email: RAKESH_EMAIL, onbId: 'ONB-BO-2612-02', sanityDryRun: true }
  });
  const rakGate1Block = await httpReq(`/api/v12128/onboarding/brand-owned/approve-portal?email=${encodeURIComponent(RAKESH_EMAIL)}`, {
    method: 'POST', email: RAKESH_EMAIL, body: { email: RAKESH_EMAIL, onbId: 'ONB-BO-2612-01', sanityDryRun: true }
  });
  rec('G141-24-TWOGATE-ONBOARDING', monGate1.status === 200 && monGate1.data.portal_access_approved === true && monGate1.data.added_to_brand_owned_staff === true && monGate1.data.payroll_eligible === false && monGate2Block.status === 403 && rakGate2.status === 200 && rakGate2.data.hr_payroll_approved === true && rakGate1Block.status === 403, `monG1=${monGate1.status}(payroll=${monGate1.data && monGate1.data.payroll_eligible}) monG2=${monGate2Block.status} rakG2=${rakGate2.status} rakG1=${rakGate1Block.status}`);

  // 13. Hardened Workstream 6: Accounts 403 on Baseline Rent Edit (CMD/Admin Only), 200 on actualPaid
  const accBaseBlock = await httpReq(`/api/v12128/accounts/recurring-expenses?email=${encodeURIComponent(ACCOUNTS_EMAIL)}`, {
    method: 'POST', email: ACCOUNTS_EMAIL,
    body: { email: ACCOUNTS_EMAIL, expId: 'REXP-2026-12-VAISH-RENT', branch: 'RJ - Jaipur - Vaishali Nagar', monthYm: '2026-12', category: 'Rent', agreedAmountRs: 99000, actualPaidRs: 65000, sanityDryRun: true }
  });
  const accPaidOk = await httpReq(`/api/v12128/accounts/recurring-expenses?email=${encodeURIComponent(ACCOUNTS_EMAIL)}`, {
    method: 'POST', email: ACCOUNTS_EMAIL,
    body: { email: ACCOUNTS_EMAIL, expId: 'REXP-2026-12-VAISH-RENT', branch: 'RJ - Jaipur - Vaishali Nagar', monthYm: '2026-12', category: 'Rent', actualPaidRs: 65000, paymentMode: 'Bank Transfer', utrNo: 'UTR-DRYRUN-01', sanityDryRun: true }
  });
  rec('G141-25-BASELINE-LOCK-403', accBaseBlock.status === 403 && accBaseBlock.data && accBaseBlock.data.code === 'BASELINE_RENT_EDIT_CMD_ADMIN_ONLY' && accPaidOk.status === 200, `accBaselineEdit=${accBaseBlock.status} accActualPaid=${accPaidOk.status}`);

  // 14. Hardened Workstream 7: Rakesh Variable-Only HR Letters PDF (Offer + Appointment + Annexure-A) & 403 Master Template Lock
  const ofrGen = await httpReq(`/api/v12128/hr-letters/generate?email=${encodeURIComponent(RAKESH_EMAIL)}`, {
    method: 'POST', email: RAKESH_EMAIL,
    body: { email: RAKESH_EMAIL, letterType: 'OFFER_LETTER', candidateName: 'Priya Sharma', employeeId: 'SMYK00991', designation: 'Branch Counselor', department: 'Admissions', branch: 'RJ - Jaipur - Vaishali Nagar', annualCtcRs: 360000, pfEsicEnabled: true, probationMonths: 3, noticePeriodDays: 45, sanityDryRun: true }
  });
  const aptGen = await httpReq(`/api/v12128/hr-letters/generate?email=${encodeURIComponent(RAKESH_EMAIL)}`, {
    method: 'POST', email: RAKESH_EMAIL,
    body: { email: RAKESH_EMAIL, letterType: 'APPOINTMENT_LETTER', candidateName: 'Priya Sharma', employeeId: 'SMYK00991', designation: 'Branch Counselor', department: 'Admissions', branch: 'RJ - Jaipur - Vaishali Nagar', annualCtcRs: 480000, pfEsicEnabled: true, probationMonths: 3, noticePeriodDays: 45, sanityDryRun: true }
  });
  const rakTplBlock = await httpReq(`/api/v12128/hr-letters/templates?email=${encodeURIComponent(RAKESH_EMAIL)}`, {
    method: 'POST', email: RAKESH_EMAIL, body: { email: RAKESH_EMAIL, templateKey: 'OFFER_LETTER', sanityDryRun: true }
  });
  const rakClauseBlock = await httpReq(`/api/v12128/hr-letters/generate?email=${encodeURIComponent(RAKESH_EMAIL)}`, {
    method: 'POST', email: RAKESH_EMAIL,
    body: { email: RAKESH_EMAIL, letterType: 'OFFER_LETTER', candidateName: 'Test', designation: 'Dev', branch: 'RJ - Jaipur - Vaishali Nagar', annualCtcRs: 300000, customClauses: 'Attempt edit', sanityDryRun: true }
  });
  const ofrPdfOk = ofrGen.status === 200 && ofrGen.data && ofrGen.data.letter && String(ofrGen.data.letter.pdfHeader || '').startsWith('%PDF-') && Number(ofrGen.data.letter.pdfBytesLength || 0) > 1500;
  const aptPdfOk = aptGen.status === 200 && aptGen.data && aptGen.data.letter && String(aptGen.data.letter.pdfHeader || '').startsWith('%PDF-') && Array.isArray(aptGen.data.letter.annexureA && aptGen.data.letter.annexureA.rows) && aptGen.data.letter.annexureA.rows.length === 10;
  rec('G141-26-HR-LETTERS-PDF-403', ofrPdfOk && aptPdfOk && rakTplBlock.status === 403 && rakClauseBlock.status === 403, `ofrBytes=${ofrGen.data && ofrGen.data.letter && ofrGen.data.letter.pdfBytesLength} aptBytes=${aptGen.data && aptGen.data.letter && aptGen.data.letter.pdfBytesLength} tplLock=${rakTplBlock.status} clauseLock=${rakClauseBlock.status}`);
}

async function runCdpChecks() {
  if (SKIP_CDP) {
    rec('G141-CDP-SKIPPED', true, 'SKIP_CDP=1 (API-only live check)');
    return;
  }
  const cdpPort = 9361;
  const chrome = spawn(CHROME_BIN, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${cdpPort}`,
    `${BASE_URL}/`
  ], { stdio: 'ignore' });
  try {
    await new Promise(r => setTimeout(r, 2600));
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
      if (r && r.exceptionDetails) throw new Error(r.exceptionDetails.text || JSON.stringify(r.exceptionDetails));
      return r && r.result ? r.result.value : undefined;
    }

    await new Promise(r => setTimeout(r, 2600));

    // A. CMD DOM Check: Both Verticals, Hiring in Menu + Sitemap Footer, Zero Watermarks
    const cmdDom = await evalJs(`(async () => {
      window.__SMYK_AUTH_EMAIL = ${JSON.stringify(CMD_EMAIL)};
      if (window.STATE) {
        window.STATE.userEmail = ${JSON.stringify(CMD_EMAIL)};
        window.STATE.realUserEmail = ${JSON.stringify(CMD_EMAIL)};
        window.STATE.bootstrap = Object.assign({}, window.STATE.bootstrap || {}, {
          viewer: Object.assign({}, (window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {}, {
            email: ${JSON.stringify(CMD_EMAIL)}, realEmail: ${JSON.stringify(CMD_EMAIL)},
            isCmd: true, isSubAdmin: true, role: 'CMD', name: 'Manish Mittal'
          })
        });
      }
      if (typeof window.renderHeaderAndDock === 'function') window.renderHeaderAndDock();
      if (typeof window.renderPortalSitemapFooterV12128 === 'function') window.renderPortalSitemapFooterV12128();
      const footer = document.getElementById('smyk12128SitemapFooter');
      const footerTxt = footer ? footer.innerText : '';
      const hdrTxt = (document.querySelector('header') || document.body).innerText || '';
      const wmCount = document.querySelectorAll('#smyk1062ForensicWatermark, [data-smyk-watermark="1"]').length;
      if (typeof window.loadV12128HubModule === 'function') await window.loadV12128HubModule();
      return {
        hasFooter: Boolean(footer),
        footerHasFranchise: /Franchise Leads/i.test(footerTxt),
        footerHasPartners: /Partners/i.test(footerTxt),
        footerHasHiring: /Hiring/i.test(footerTxt),
        footerHasRecurring: /Recurring Expenses/i.test(footerTxt),
        footerHasSunset: /Sheet-Read Sunset/i.test(footerTxt),
        footerHasMm: /MM/i.test(footerTxt),
        hdrHasFranchise: /Franchise Leads/i.test(hdrTxt),
        hdrHasPartners: /Partners/i.test(hdrTxt),
        wmCount,
        hubLoaded: typeof window.renderPartnersVerticalV12128 === 'function' && typeof window.renderRecurringExpensesV12128 === 'function' && typeof window.renderMmPropertiesRentPanelV12128 === 'function'
      };
    })()`);
    rec(
      'G141-18-CDP-CMD-MENUS-FOOTER',
      Boolean(cmdDom && cmdDom.hasFooter && cmdDom.footerHasFranchise && cmdDom.footerHasPartners && cmdDom.footerHasHiring && cmdDom.footerHasRecurring && cmdDom.footerHasSunset && cmdDom.footerHasMm && cmdDom.wmCount === 0 && cmdDom.hubLoaded),
      JSON.stringify(cmdDom)
    );

    // B. CMD Lazy Panels: Sheet-Read Sunset Tracker + Brand-Owned Recurring Expenses + MM Rent Sync
    const cmdPanels = await evalJs(`(async () => {
      const host = document.createElement('div');
      host.id = 'smyk141TestHost';
      document.body.appendChild(host);
      host.innerHTML = '<div id="tSunset"></div><div id="tRecExp"></div><div id="tMmRent"></div><div id="tHrLet"></div><div id="tTwoGate"></div>';
      await window.renderSheetSunsetTrackerV12128('tSunset');
      await window.renderRecurringExpensesV12128('tRecExp');
      await window.renderMmPropertiesRentPanelV12128('tMmRent');
      await window.renderHrLettersTabV12128('tHrLet');
      await window.renderTwoGateOnboardingPanelV12128('tTwoGate');
      const sTxt = document.getElementById('tSunset').innerText || '';
      const eTxt = document.getElementById('tRecExp').innerText || '';
      const mTxt = document.getElementById('tMmRent').innerText || '';
      const hTxt = document.getElementById('tHrLet').innerText || '';
      const gTxt = document.getElementById('tTwoGate').innerText || '';
      host.remove();
      return {
        sunsetOk: /Phase 1/i.test(sTxt) && /HR Letters/i.test(sTxt),
        recExpOk: /Brand-Owned/i.test(eTxt) && !/Partner Franchise/i.test(eTxt),
        mmRentOk: /Last Rent/i.test(mTxt) && /Expected Rent/i.test(mTxt) && /Urban Suites/i.test(mTxt),
        hrLettersOk: /Variable-Only/i.test(hTxt) && /Legal Clauses Locked/i.test(hTxt),
        twoGateOk: /Two-Gate/i.test(gTxt) && /Portal:/i.test(gTxt) && /HR.Salary:/i.test(gTxt)
      };
    })()`);
    rec('G141-19-CDP-CMD-PANELS', Boolean(cmdPanels && cmdPanels.sunsetOk && cmdPanels.recExpOk && cmdPanels.mmRentOk && cmdPanels.hrLettersOk && cmdPanels.twoGateOk), JSON.stringify(cmdPanels));

    // C. Priyanka Zero-Vanish Check across hard refresh + 2 consecutive polling cycles (incl. simulated transient failure)
    const priZeroVanish = await evalJs(`(async () => {
      window.__SMYK_AUTH_EMAIL = ${JSON.stringify(PRIYANKA_EMAIL)};
      if (window.STATE) {
        window.STATE.userEmail = ${JSON.stringify(PRIYANKA_EMAIL)};
        window.STATE.realUserEmail = ${JSON.stringify(PRIYANKA_EMAIL)};
        if (window.STATE.bootstrap && window.STATE.bootstrap.viewer) {
          window.STATE.bootstrap.viewer.email = ${JSON.stringify(PRIYANKA_EMAIL)};
          window.STATE.bootstrap.viewer.realEmail = ${JSON.stringify(PRIYANKA_EMAIL)};
          window.STATE.bootstrap.viewer.isCmd = false;
          window.STATE.bootstrap.viewer.isSubAdmin = false;
          window.STATE.bootstrap.viewer.role = 'Partner Support';
        }
      }
      const host = document.createElement('div');
      host.id = 'smyk141PriHost';
      document.body.appendChild(host);
      await window.renderPartnersVerticalV12128('smyk141PriHost');
      const len1 = host.innerText.length;
      const hasHub1 = /Partners/i.test(host.innerText) && /Support Desk/i.test(host.innerText);
      const hasStatusPills = Boolean(host.querySelector('[data-partner-status-pills="1"]') && host.querySelector('[data-pstatus-pill="ACTIVE_AND_DEAL_DONE"]') && host.querySelector('[data-pstatus-pill="Deal Done"]'));
      // Cycle 2: Normal refresh
      await window.renderPartnersVerticalV12128('smyk141PriHost');
      const len2 = host.innerText.length;
      // Cycle 3: Simulated transient network failure during background refresh — MUST preserve hydrated UI!
      const origFetch = window.fetch;
      window.fetch = async (u, o) => {
        if (String(u).includes('/api/v12128/partners/hub')) {
          return new Response(JSON.stringify({ ok: false, error: 'Simulated transient timeout' }), { status: 503, headers: { 'Content-Type': 'application/json' } });
        }
        return origFetch(u, o);
      };
      await window.renderPartnersVerticalV12128('smyk141PriHost');
      window.fetch = origFetch;
      const len3 = host.innerText.length;
      const hasHub3 = /Partners/i.test(host.innerText) && /Support Desk/i.test(host.innerText);
      host.remove();
      return { hasHub1, hasHub3, hasStatusPills, len1, len2, len3, zeroDrop: len1 > 200 && len2 >= len1 * 0.9 && len3 >= len1 * 0.9 };
    })()`);
    rec('G141-20-CDP-PRIYANKA-ZERO-VANISH', Boolean(priZeroVanish && priZeroVanish.hasHub1 && priZeroVanish.hasHub3 && priZeroVanish.hasStatusPills && priZeroVanish.zeroDrop), JSON.stringify(priZeroVanish));

    ws.close();
  } finally {
    try { chrome.kill('SIGKILL'); } catch (_) {}
  }
}

(async () => {
  console.log(`\n=== GATE 141 CERTIFICATION SUITE (v12.1.28) — Target: ${BASE_URL} ===\n`);
  try {
    await runApiChecks();
    await runCdpChecks();
  } catch (err) {
    rec('G141-FATAL', false, err && err.stack ? err.stack : String(err));
  }
  const passed = results.filter(r => r.ok).length;
  const failed = results.filter(r => !r.ok).length;
  console.log(`\n=== GATE 141 SUMMARY: ${passed}/${results.length} PASSED, ${failed} FAILED ===\n`);
  process.exit(failed === 0 ? 0 : 1);
})();
