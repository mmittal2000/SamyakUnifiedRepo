'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const appleJs = fs.readFileSync(path.join(ROOT, 'public/portal-cdn/v260/samyak-v700-apple-os.js'), 'utf8');
const subTabJs = fs.readFileSync(path.join(ROOT, 'public/portal-cdn/v260/samyak-v12111-subtab-isolation-polish.js'), 'utf8');
const mmUiJs = fs.readFileSync(path.join(ROOT, 'public/portal-cdn/v260/samyak-v1211-cmd-personal-hub.js'), 'utf8');
const zenCss = fs.readFileSync(path.join(ROOT, 'public/portal-cdn/v260/samyak-v1130-zen-focus.css'), 'utf8');
const ssrJs = fs.readFileSync(path.join(ROOT, 'server/mumbai_v34_hybrid_engine.js'), 'utf8');
const v760Engine = require(path.join(ROOT, 'server/samyak_v760_rbac_isolation_certs_and_sync_engine.js'));
const v700EngineSrc = fs.readFileSync(path.join(ROOT, 'server/samyak_v700_apple_os_engine.js'), 'utf8');

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    console.error(`  FAIL: ${name}\n   -> ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('=== Gate 133 (v12.1.14) — Nav Hierarchy, Sub-Tab Loader, Compact Menu, 1-Click Certs, 4-Entity Steppers, Full-Page MM, 3D Trending Catalog, Night Rows & Back-to-Top ===');

check('133A.1 Sub-tab alias normalization + hard fallback prevents infinite "Loading unified workspace..."', () => {
  assert(appleJs.includes("if (sub === 'ACADEMICS' || sub === 'ATTENDANCE' || sub === 'BATCHES') sub = 'ATTENDANCE_QA';"), 'Must normalize ACADEMICS/ATTENDANCE/BATCHES -> ATTENDANCE_QA');
  assert(appleJs.includes("if (sub === 'FEES_RECEIPTS' || sub === 'DUE_FEES') sub = viewer.isPartner ? 'SUBMITTED_FORMS' : 'CASH_HISAB';"), 'Must normalize FEES_RECEIPTS -> CASH_HISAB/SUBMITTED_FORMS');
  assert(appleJs.includes('data-v12114-subtab-loaded="ATTENDANCE_QA"'), 'ATTENDANCE_QA must render live PG workspace');
  assert(appleJs.includes("STATE.subTab.STUDENTS = 'DIRECTORY';\n    return renderStudentsStage(stage);"), 'Must include hard fallback so unknown sub-tabs never hang');
});

check('133A.2 Eager parallel /api/v70/students prefetch on boot + single Layer-2 underline sub-tab bar & Layer-3 segmented track', () => {
  assert(appleJs.includes('const eagerStudentsPromise = apiGet('), 'Boot must prefetch /api/v70/students in parallel');
  assert(subTabJs.includes("panel.querySelectorAll('.smyk700-subtab-tray').forEach"), 'Must hide ALL duplicate .smyk700-subtab-tray bars inside active panel');
  assert(subTabJs.includes('smyk12114-layer2-underline-bar'), 'Layer 2 must use bottom-border underline tab bar');
  assert(subTabJs.includes('smyk12114HdrBranchSelect') && subTabJs.includes('smyk12114HdrSyncDot'), 'Top header must host compact Branch Select + Live Sync Dot');
  assert(zenCss.includes('.smyk12114-l2-tab.active') && zenCss.includes('.smyk12114-segmented-track'), 'CSS must define distinct Layer 2 underline & Layer 3 segmented track');
});

check('133B Compact zero-duplicate Menu ▾ (secondary tools only, single-viewport 3/4-col grid)', () => {
  assert(appleJs.includes('data-v12114-compact-menu') && appleJs.includes('smyk12114-menu-grid'), 'Menu must use compact 3/4-column grid');
  assert(appleJs.includes("id: 'COURSES_FEES'") && appleJs.includes("id: 'ALUMNI_PLACEMENTS'"), 'Menu must expose secondary standalone Courses & Fees + Alumni & Placements');
  // Every outside duplicate must be suppressed (show: false)
  ['CMD_ACCOUNTABILITY_TRENDS', 'MY_TASKS_STREAK', 'CMD_DUAL_PNL', 'ACADEMIC_QA', 'HR_UNIFIED_SUITE', 'RULES_CONTROL', 'DR_SECURITY_STATUS', 'EYE_COMFORT_DARK', 'HELP_UNIFIED', 'ALL_MY_TOOLS', 'STREAK_XP'].forEach((dupId) => {
    const rx = new RegExp(`id:\\s*'${dupId}'[^\\n]*show:\\s*false`);
    assert(rx.test(appleJs), `Duplicate menu tile ${dupId} must have show: false`);
  });
  assert(zenCss.includes('.smyk12114-menu-grid') && zenCss.includes('repeat(4, minmax(0, 1fr))'), 'Compact Menu CSS must render 3/4-column grid');
});

check('133C.1 1-Click Certificate Issue on Pooja Leuva (2604-21674, ₹0 due, BranchApproved/ADMIN_QUEUE)', () => {
  const g5 = v760Engine.evaluateStrict5CertificateGatesV760(
    {
      certUid: 'SMYK_855_2604-21674',
      enrolmentId: '2604-21674',
      studentName: 'Pooja Leuva',
      branch: 'RJ - Jaipur - Corporate Office',
      course: 'TallyPrime with GST',
      stage: 'ADMIN_QUEUE',
      statusLabel: 'BranchApproved',
      readyForHqIssue: true,
      submittedDate: '2026-12-01'
    },
    { balanceDueRs: 0, course: 'TallyPrime with GST', branch: 'RJ - Jaipur - Corporate Office', faculty: 'Assigned' }
  );
  assert.strictEqual(g5.feeZeroAndOver, true, 'feeZeroAndOver must be true for ₹0 due BranchApproved student');
  assert.strictEqual(g5.branchVerified, true, 'branchVerified must be true for ADMIN_QUEUE / BranchApproved');
  assert.strictEqual(g5.all5Passed, true, 'all5Passed must be true for Pooja Leuva ready-to-issue row');
  assert.strictEqual(g5.canDirectIssue, true, 'canDirectIssue must be true for 1-click issue');
  assert(appleJs.includes('Approve &amp; Issue Certificate'), 'Cert table must show plain-English "Approve & Issue Certificate" CTA');
  assert(appleJs.includes('data-cert-plain-stage="1"'), 'Cert table must map raw backend enums to plain English');
  assert(appleJs.includes('aria-label="More certificate actions"'), 'Secondary cert actions must be tucked inside compact ⋯ menu');
});

check('133C.2 Universal 4-Entity Visual Journey Steppers (Student, Franchise Lead, Partner Center, Alumni)', () => {
  assert(subTabJs.includes('window.renderSamyakJourneyStepperV12114 = renderSamyakJourneyStepperV12114;'), 'Must expose window.renderSamyakJourneyStepperV12114');
  assert(subTabJs.includes("STUDENT: ['Enquiry', 'Admission', 'Batch & Attendance', 'Fee Cleared', 'Branch Verified', 'Certificate Issued', 'Alumni/Placement']"), 'Student 7-step flow must match spec');
  assert(subTabJs.includes("FRANCHISE_LEAD: ['Enquiry', 'Discovery', 'Proposal', 'Site & KYC', 'Agreement Signed', 'Center Live']"), 'Franchise Lead 6-step flow must match spec');
  assert(subTabJs.includes("PARTNER_CENTER: ['Onboarded', 'Branding & Kiosk', 'First Batch', 'Monthly Active', 'Top Performer']"), 'Partner Center 5-step flow must match spec');
  assert(subTabJs.includes("ALUMNI: ['Certified', 'Portfolio', 'Interview Prep', 'Placed', 'Ambassador']"), 'Alumni 5-step flow must match spec');
  assert(appleJs.includes("renderSamyakJourneyStepperV12114('STUDENT'") && appleJs.includes("renderSamyakJourneyStepperV12114('ALUMNI'") && appleJs.includes("renderSamyakJourneyStepperV12114('FRANCHISE_LEAD'"), 'Must mount steppers across Students, Alumni & Franchise');
});

check('133D 👑 MM Dedicated Full-Page Workspace + Executive Visuals + Preserved Gate 131 RBAC', () => {
  assert(mmUiJs.includes('smyk12114-mm-fullpage') && mmUiJs.includes('data-mm-fullpage-workspace'), '👑 MM must open as dedicated full-page workspace, not centered popup modal');
  assert(mmUiJs.includes('Rent vs. EMI Coverage') && mmUiJs.includes('7-Day Bills Due Spotlight') && mmUiJs.includes('FY26-27 Tax &amp; CA Readiness'), 'Full-page MM must show Rent vs EMI, 7-Day Bills Due & FY26-27 Tax visuals');
  assert(mmUiJs.includes('isStrictRealCmdNotViewAsUiV1211') && mmUiJs.includes('khanmdzahid@gmail.com') && mmUiJs.includes('slsharma365@gmail.com') && mmUiJs.includes('rklodi95@gmail.com'), 'Must preserve strict Gate 131 CMD + 3-delegate RBAC');
});

check('133E 3D Trending Courses & Fees Catalog (Live PG Trending Sort, Global Certs & USPs, Archived 12m, Latest Links, ZERO Demo/Trial)', () => {
  assert(v700EngineSrc.includes('loadLivePgCourseTrendingStatsV12114') && v700EngineSrc.includes("defaultSort: 'TRENDING_6M_LIVE_PG'"), 'Backend /api/v70/fees must compute live PG 6m/12m trending & archive flags');
  assert(v700EngineSrc.includes('GLOBAL_CERTS_AND_USPS_V12114') && v700EngineSrc.includes('Tally Education') && v700EngineSrc.includes('Microsoft Certification') && v700EngineSrc.includes('Autodesk Authorized') && v700EngineSrc.includes('NSDC'), 'Backend must expose Tally, Microsoft, Autodesk, NSDC/ISO Global Certifications & USPs');
  assert(appleJs.includes('data-v12114-catalog="1"') && appleJs.includes('GLOBAL_CERTS_USPS') && appleJs.includes('ARCHIVED_12M'), 'Frontend catalog must render Trending, Field, Global Certs & USPs, and Archived tabs');
  assert(appleJs.includes('🌐 Website ↗') && appleJs.includes('📄 4-Page PDF'), 'Every course card must link to latest 4-page PDF and live samyakinfotech.com/courses/<slug>');
  const certsBlock = v700EngineSrc.slice(v700EngineSrc.indexOf('GLOBAL_CERTS_AND_USPS_V12114'), v700EngineSrc.indexOf('let _livePgTrendingCacheV12114'));
  assert(!/\b(demo|trial class)\b/i.test(certsBlock), 'Global Certifications & USPs must contain ZERO Demo / Trial Class strings');
});

check('133F Night View Zebra-Row Fix (Dark-Only) + Floating ↑ Back-to-Top Arrow + Eager Boot Script Cap <= 18', () => {
  assert(zenCss.includes('html[data-theme="dark"] .tbl700 tbody tr:nth-child(odd) td') && zenCss.includes('#0f172a') && zenCss.includes('#1e293b') && zenCss.includes('#f1f5f9'), 'Night view odd/even rows must use high-contrast dark slate (#0f172a/#1e293b) with #f1f5f9 ink');
  assert(subTabJs.includes('smyk12114BackToTopBtn') && subTabJs.includes('Math.max(y, innerY) > 360'), 'Back-to-Top button must mount and appear smoothly when scrollY > 360');
  assert(zenCss.includes('.smyk12114-back-to-top') && zenCss.includes('bottom: 134px') && zenCss.includes('bottom: 184px'), 'Back-to-Top arrow must clear Ask Muse & mobile bottom nav cleanly');
  const scriptMatches = ssrJs.match(/<script\s+(?:defer\s+)?src="\/portal-cdn\/[^"]+"/g) || [];
  assert(scriptMatches.length <= 18, `Eager boot CDN scripts must stay <= 18 (found ${scriptMatches.length})`);
});

if (!process.exitCode) {
  console.log(`\nALL ${passed} GATE 133 CHECKS PASSED!`);
}
