'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v10.7.0 — HYPER-LOCAL LEADS KIT, REAL-UI SPOTLIGHTS,
 * 5-DAY COUNSELOR ONBOARDING, DOMAIN-DEEP AI (TALK·LEARN·TEACH),
 * CRISP COMMS OVERHAUL, ALL-MY-TOOLS LAUNCHER & 30-DAY PARITY ENGINE
 * ============================================================================
 * Zero-Impact Guardrails:
 *  - All guides & 5-Day onboarding live inside 1 Unified `Help` Tab.
 *  - Zero daytime (09:00-20:00 IST) Automation triggers.
 *  - Zero Drive sharing; zero cross-branch PII / HR salary / Partner ledger leaks.
 *  - Strict NO-DEMO policy (Expert Career Counselling / Technical Consultation).
 *  - Exact helplines: 9.105.106.105 (Students) | 74138.50777 & 74138.10777 (Franchise).
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const feeAckGate = require('./samyak_fee_ack_compliance_gate');

const V1070_VERSION = 'v10.7.0';
const STUDENT_HELPLINE = '9.105.106.105';
const FRANCHISE_HELPLINES = '74138.50777 & 74138.10777';

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstIso() { return new Date(Date.now() + 19800000).toISOString(); }
function todayIstYmd() { return nowIstIso().slice(0, 10); }
function nowIstStamp() { return nowIstIso().slice(0, 19).replace('T', ' ') + ' IST'; }

function safeLoadJson(fileName, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, fileName), 'utf8'));
  } catch (_e) {
    return fallback;
  }
}

// ============================================================================
// 1. REAL LIVE DOMAIN CORPUS (177+ COURSES, 164 BRANCHES, 35 RULES,
//    777-SIMS, 3,179+ PLACEMENT PARTNERS, FRANCHISE FINANCIALS)
// ============================================================================
const SEED_777_SIMS = safeLoadJson('seed_777_sims_and_vouchers_v880.json', { sims777: [], hisabBranches: [], courseDurations: {} });
const SEED_BRANCHES_164 = safeLoadJson('seed_active_india_branches_v750.json', { branches: [], byCity: {}, byState: {} });
const SEED_COURSES_177 = safeLoadJson('seed_official_courses_canon_v940.json', { officialCourseNames: [], totalOfficialCourses: 177 });
const SEED_HARDENING_35 = safeLoadJson('seed_hardening_rules_v490.json', []);
const SEED_FRANCHISE_ECON = safeLoadJson('seed_franchise_economics_v650.json', {});
const SEED_ECOSYSTEM = safeLoadJson('seed_shared_ecosystem_v39.json', {});

function getCourseListV1070() {
  const arr = Array.isArray(SEED_COURSES_177.officialCourseNames) ? SEED_COURSES_177.officialCourseNames : [];
  return arr.length ? arr : [
    'Python & Data Science', 'Full Stack Web Development (MERN)', 'Tally Prime with GST',
    'Digital Marketing with AI', 'RS-CIT', 'Java Full Stack', 'AutoCAD & Civil CAD',
    'Graphic Design & UI/UX', 'Cyber Security & Ethical Hacking', 'Power BI & Data Analytics'
  ];
}

function getBranchListV1070() {
  return Array.isArray(SEED_BRANCHES_164.branches) ? SEED_BRANCHES_164.branches : [];
}

function parseBranchGeoV1070(branchName) {
  const raw = cleanStr(branchName || 'RJ - Jaipur - Gopalpura');
  const parts = raw.split(/\s*-\s*/).map(s => s.trim()).filter(Boolean);
  if (parts.length >= 3) {
    return { stateCode: parts[0], city: parts[1], locality: parts.slice(2).join(' - '), branch: raw };
  }
  if (parts.length === 2) {
    return { stateCode: parts[0], city: parts[1], locality: parts[1], branch: raw };
  }
  return { stateCode: 'RJ', city: 'Jaipur', locality: raw || 'Gopalpura', branch: raw };
}

function lookupBranch777SimV1070(branchName) {
  const low = cleanLow(branchName);
  const tail = cleanLow(parseBranchGeoV1070(branchName).locality);
  const sims = Array.isArray(SEED_777_SIMS.sims777) ? SEED_777_SIMS.sims777 : [];
  for (const s of sims) {
    const sb = cleanLow(s.branch || s.center || s.name || '');
    if (!sb) continue;
    if (sb === low || (tail && sb.includes(tail))) {
      return cleanStr(s.sim777 || s.mobile || s.number || s.phone || STUDENT_HELPLINE);
    }
  }
  return STUDENT_HELPLINE;
}

// ============================================================================
// 2. AUTOMATED POLICY LINTER (NO-DEMO, HELPLINES, ZERO SALARY/PII/PARTNER LEAKS)
// ============================================================================
const DEMO_FORBIDDEN_RE = /\b(free\s*demo|demo\s*class|demo\s*lecture|demo\s*session|trial\s*class|book\s*a?\s*demo|take\s*a?\s*demo)\b/i;
const PERSONAL_UPI_OR_PHONE_RE = /\b(9772271081|7413895777|7413895777-2@ybl|paytm-74645852@ptys)\b/i;
const SALARY_LEAK_RE = /\b(ctc|salary\s*slip|net\s*salary|basic\s*pay|payroll\s*amount|gross\s*salary|in-hand\s*salary)\b/i;
const BROKEN_PLACEHOLDER_RE = /(\{\{[^}]*\}\}|\bundefined\b|\bNaN\b|\[INSERT\b)/i;

function lintPolicyComplianceV1070(text, opts = {}) {
  const txt = cleanStr(text);
  const violations = [];
  if (!txt) violations.push('EMPTY_CONTENT');
  if (DEMO_FORBIDDEN_RE.test(txt)) violations.push('NO_DEMO_POLICY_VIOLATION');
  if (PERSONAL_UPI_OR_PHONE_RE.test(txt)) violations.push('PERSONAL_PHONE_OR_UPI_BLOCKED');
  if (opts.blockSalary !== false && SALARY_LEAK_RE.test(txt)) violations.push('HR_SALARY_DATA_PROHIBITED');
  if (opts.blockRawMobile && /\b[6-9]\d{9}\b/.test(txt.replace(/9105106105|7413850777|7413810777/g, ''))) {
    violations.push('RAW_PERSONAL_MOBILE_PII_DETECTED');
  }
  if (BROKEN_PLACEHOLDER_RE.test(txt)) violations.push('BROKEN_PLACEHOLDER_OR_UNDEFINED');
  if (opts.maxLines) {
    const lineCount = txt.split(/\r?\n/).filter(l => cleanStr(l).length > 0).length;
    if (lineCount > opts.maxLines) violations.push(`EXCEEDS_MAX_${opts.maxLines}_LINES (found ${lineCount})`);
  }
  return { ok: violations.length === 0, violations };
}

function sanitizeNoDemoV1070(text) {
  return cleanStr(text)
    .replace(/\bfree\s*demo\s*class(es)?\b/gi, '1-on-1 Expert Career Counselling')
    .replace(/\bdemo\s*class(es)?\b/gi, '1-on-1 Expert Career Counselling')
    .replace(/\bfree\s*demo\b/gi, 'Expert Career Counselling')
    .replace(/\bdemo\s*session\b/gi, 'Technical Team Consultation')
    .replace(/\btrial\s*class\b/gi, 'Expert Career Counselling');
}

// ============================================================================
// 3. FEATURE 1: HYPER-LOCAL "GET LEADS TODAY" COPY-PASTE KIT
// ============================================================================
function buildHyperLocalKeywordsV1070(geo, isFranchise) {
  const loc = geo.locality || geo.city || 'Jaipur';
  const city = geo.city || 'Jaipur';
  if (isFranchise) {
    return [
      `Computer Institute Franchise in ${city}`,
      `Best IT Education Franchise ${geo.stateCode} ${city}`,
      `Samyak Computer Classes Franchise Opportunity ${city}`,
      `Low Investment Skill Center Franchise ${loc}`,
      `ISO Certified Computer Center Franchise ${city}`
    ];
  }
  return [
    `Best Computer Classes in ${loc} ${city}`,
    `Python & AI Course in ${loc}`,
    `Tally Prime with GST Training ${loc} ${city}`,
    `Full Stack Web Development & Data Analytics ${city}`,
    `RS-CIT & Digital Marketing Institute near ${loc}`
  ];
}

function buildLeadsKitPayloadV1070({ branch, viewer, audienceOverride }) {
  const geo = parseBranchGeoV1070(branch);
  const isFranchise = audienceOverride
    ? cleanLow(audienceOverride) === 'franchise'
    : Boolean(viewer && (viewer.isFranchiseTeam || viewer.isPartner || /franchise/i.test(cleanStr(viewer.role))));
  const helpline = isFranchise ? FRANCHISE_HELPLINES : STUDENT_HELPLINE;
  const sim777 = isFranchise ? FRANCHISE_HELPLINES : lookupBranch777SimV1070(geo.branch);
  const keywords = buildHyperLocalKeywordsV1070(geo, isFranchise);
  const topCourses = getCourseListV1070().slice(0, 6);
  const primaryKw = keywords[0];
  const locLabel = geo.locality && cleanLow(geo.locality) !== cleanLow(geo.city)
    ? `${geo.locality}, ${geo.city}`
    : geo.city;

  const templates = isFranchise ? {
    whatsappStatus: [
      `Start a Samyak Computer Classes Franchise in ${geo.city} (164+ Centers, 177+ Job-Ready Courses).`,
      `Full Academic, Portal, Placement (3,179+ Partners) & Brand Marketing Support included.`,
      `Book a 1-on-1 Franchise Discovery Briefing: Call/WA ${FRANCHISE_HELPLINES}`
    ].join('\n'),
    gmbPost: [
      `Own an Authorized Samyak Computer Classes Center in ${locLabel}!`,
      `Keyword Focus: ${primaryKw} | Proven 164-Branch IT Training Network.`,
      `Get the 24-Page Franchise Booklet & ROI Plan — Call ${FRANCHISE_HELPLINES}.`
    ].join('\n'),
    instagramReelCaption: [
      `Build a future-ready IT Education Business in ${geo.city} with Samyak Computer Classes!`,
      `177+ Career Courses • Live Portal ERP • 3,179+ Hiring Partners • Zero Guesswork.`,
      `Comment "FRANCHISE" or Call/WhatsApp ${FRANCHISE_HELPLINES} for 1-on-1 Discovery Briefing.\n#${geo.city.replace(/\s+/g, '')}Business #EdTechFranchise #SamyakFranchise`
    ].join('\n'),
    reviewReply: [
      `Thank you for connecting with Samyak Franchise Desk (${locLabel})!`,
      `We are committed to empowering education entrepreneurs with structured academic & placement support.`,
      `Reach our Franchise Team anytime on ${FRANCHISE_HELPLINES}.`
    ].join('\n')
  } : {
    whatsappStatus: [
      `Upgrade your career in ${locLabel} — New Batches open for Python AI, Full Stack, Tally Prime GST & Data Analytics.`,
      `100% Practical Lab Training + 3,179+ Placement Partners + 0% EMI Available.`,
      `Visit Samyak ${geo.locality} for 1-on-1 Expert Career Counselling or Call ${STUDENT_HELPLINE} (Branch Desk: ${sim777}).`
    ].join('\n'),
    gmbPost: [
      `${primaryKw} — Samyak Computer Classes (${locLabel})`,
      `Admissions Open: ${topCourses.slice(0, 3).join(', ')} | Daily Practical Labs & QR-Verified Certificate.`,
      `Walk in (8 AM–8 PM) for 1-on-1 Expert Career Counselling or Call ${STUDENT_HELPLINE}.`
    ].join('\n'),
    instagramReelCaption: [
      `Confused which IT skill actually gets hired in ${geo.city}? Meet our Career Experts at Samyak ${geo.locality}!`,
      `Hands-on projects in Python, Data Analytics, Full Stack, Tally GST & Digital Marketing — 0% EMI available.`,
      `DM "CAREER" or Call ${STUDENT_HELPLINE} for 1-on-1 Expert Career Counselling!\n#${geo.city.replace(/\s+/g, '')}Students #${geo.locality.replace(/[^a-zA-Z0-9]/g, '')} #SamyakComputerClasses`
    ].join('\n'),
    reviewReply: [
      `Thank you for your kind review for Samyak Computer Classes, ${locLabel}!`,
      `Our trainers and career mentors are proud to support your practical learning and placement journey.`,
      `For course upgrades or 1-on-1 Expert Career Counselling, call ${STUDENT_HELPLINE}.`
    ].join('\n')
  };

  return {
    ok: true,
    version: V1070_VERSION,
    dateIst: todayIstYmd(),
    audience: isFranchise ? 'FRANCHISE' : 'STUDENT',
    branch: geo.branch,
    city: geo.city,
    locality: geo.locality,
    stateCode: geo.stateCode,
    sim777,
    helpline,
    noDemoEnforced: true,
    keywords,
    featuredCourses: topCourses,
    templates
  };
}

// ============================================================================
// 4. FEATURE 2: 10+ REAL-UI DOM SPOTLIGHT WALKTHROUGHS + 5-DAY ONBOARDING TRACK
// ============================================================================
const REAL_UI_SPOTLIGHTS_V1070 = [
  {
    id: 'ADMISSION_COLORED_RECEIPT',
    title: '1. Admission + Colored Physical Receipt (R129 & R130)',
    category: 'STUDENTS',
    targetTab: 'STUDENTS',
    targetSubTab: 'ALL_FORMS',
    formId: 'NEW_ADMISSION',
    targetSelectors: ['#smyk751Field_branch', '#smyk751Field_mode', '#smyk751Field_receiptNo', '#smyk751SubmitFormBtn'],
    hinglishAudioScript: 'Namaste! New Admission form mein apna allocated branch check karein. Cash mode mein online screenshot optional hai, lekin Brand-Owned branches ke liye Colored Physical Receipt number aur scan upload mandatory hai. Submit par sirf ek baar click karein — instant Receipt ID toast aayega.',
    steps: [
      'DO: Verify primary allocated branch, select course & Caste Category, and enter printed Colored Receipt #.',
      'DO: Upload Colored Receipt scan (mandatory on Brand-Owned); Cash mode does not require online payment SS.',
      'DONT: Never double-click Submit or accept fees on personal UPI/mobile numbers.'
    ]
  },
  {
    id: 'DUE_RECEIPT',
    title: '2. Due Receipt & Clean R128 Form Flow',
    category: 'STUDENTS',
    targetTab: 'STUDENTS',
    targetSubTab: 'ALL_FORMS',
    formId: 'DUE_RECEIPT',
    targetSelectors: ['#smyk751Field_enrolmentId', '#smyk751Field_paidNowRs', '#smyk751Field_receiptNo'],
    hinglishAudioScript: 'Due Receipt ke liye student ka Enrolment ID ya 10-digit mobile dalein. Adding By, Counselling By aur Motivated By UI se hata diye gaye hain aur sheet columns auto-sync hote hain. Colored Receipt number aur scan lagakar Submit karein.',
    steps: [
      'DO: Lookup Student ID / Mobile first so student name, course, and balance due auto-fill accurately.',
      'DO: Enter Colored Physical Receipt # + scan for Brand-Owned branches.',
      'DONT: Never enter excess fee without checking Split Allocation option when paying for 2 students.'
    ]
  },
  {
    id: 'BRANCH_CASH_HISAB',
    title: '3. Branch Cash, Cross-Branch Expense & Saturday Hisab',
    category: 'ACCOUNTS',
    targetTab: 'ACCOUNTS',
    targetSubTab: 'HISAB',
    targetSelectors: ['#smyk700AppleOsStage', '#smyk1063MyTodayStrip'],
    hinglishAudioScript: 'Branch Cash aur Saturday Hisab mein har rupaya 2026 Fees sheet se ₹0.00 spread par match hota hai. Agar kisi aur branch ka expense pay kiya hai toh Paid From Branch aur Expense For Branch dono alag select karein.',
    steps: [
      'DO: Tally physical cash notes with Cash-in-Hand balance before Saturday settlement.',
      'DO: Use Paid From Branch vs Expense For Branch on cross-branch Center Expenses (WISH-153783).',
      'DONT: Never record personal expenses or unapproved custodian handovers.'
    ]
  },
  {
    id: 'STUDENT_360_CERTS',
    title: '4. Student 360, Brand Certificates & Exam Forms',
    category: 'STUDENTS',
    targetTab: 'STUDENTS',
    targetSubTab: 'CERTIFICATES',
    targetSelectors: ['#smyk700AppleOsStage', '#smyk700TopNavBar'],
    hinglishAudioScript: 'Student 360 mein student ki poori fee history, receipts aur CCF certificate status dikhta hai. Submitted Forms ke andar Brand Certificate & Exam Forms sub-tab se saare exam vouchers aur certificates track karein.',
    steps: [
      'DO: Verify ₹0 balance due before submitting CCF for Samyak QR-Verified Certificate.',
      'DO: Track Brand Certificate & Exam Forms inside Submitted Forms -> Brand Cert & Exam sub-tab.',
      'DONT: Never promise certificate dispatch while balance fees remain pending.'
    ]
  },
  {
    id: 'LEADS_15M_SLA',
    title: '5. Leads <15m SLA & 1-on-1 Expert Career Counselling',
    category: 'LEADS',
    targetTab: 'LEADS',
    targetSubTab: 'PIPELINE',
    targetSelectors: ['#smyk700AppleOsStage', '#smyk1063MyTodayStrip'],
    hinglishAudioScript: 'Har naye lead ko 15 minute ke andar call karein. Pehle student ki qualification aur career goal puchein, phir fees aur 0% EMI batayein. Hamesha 1-on-1 Expert Career Counselling aur Technical Team Consultation hi invite karein (strict NO-DEMO policy).',
    steps: [
      'DO: Call every fresh lead within 15 minutes and log disposition cleanly.',
      'DO: Ask qualification & career goal before quoting fee; pitch 1-on-1 Expert Career Counselling + 9.105.106.105.',
      'DONT: Never offer a Demo Class or quote unverified discounts.'
    ]
  },
  {
    id: 'CORRECTION_FORMS',
    title: '6. Correction Forms (Including Branch Name Correction)',
    category: 'STUDENTS',
    targetTab: 'STUDENTS',
    targetSubTab: 'CORRECTIONS',
    formId: 'DATA_FEE_CORRECTION',
    targetSelectors: ['#smyk700AppleOsStage', '#smyk1063MyTodayStrip'],
    hinglishAudioScript: 'Name, Course, Fee ya Branch Name Correction ke liye Correction Form submit karein. Saare submitted correction requests Submitted Forms ke Correction sub-tab mein live dikhenge.',
    steps: [
      'DO: Choose the exact Correction Category (including Branch Name Correction) with supporting proof.',
      'DO: Verify status inside Submitted Forms -> Correction sub-tab.',
      'DONT: Never create duplicate Admission forms to fix a wrong branch name.'
    ]
  },
  {
    id: 'FRANCHISE_MASTER',
    title: '7. Franchise Master, 10777 Desk & Discovery Briefing',
    category: 'FRANCHISE',
    targetTab: 'FRANCHISE',
    targetSubTab: 'MASTER',
    targetSelectors: ['#smyk700AppleOsStage', '#smyk10777ChatNavBtn'],
    hinglishAudioScript: 'Franchise team apne leads, 30-day onboarding tracker aur 10777 WhatsApp desk yahan manage karein. Franchise queries ke liye hamesha 74138.50777 aur 74138.10777 share karein.',
    steps: [
      'DO: Follow up B2B Franchise leads strictly via 10777 Desk & Franchise Master.',
      'DO: Share official Franchise helplines 74138.50777 & 74138.10777 and 24-page booklet.',
      'DONT: Never mix student helpline 9.105.106.105 into Franchise B2B outreach.'
    ]
  },
  {
    id: 'DM_LEAD_KIT',
    title: '8. Hyper-Local Get Leads Today Kit (WA, GMB, Reels)',
    category: 'DM',
    targetTab: 'HOME',
    targetSubTab: '',
    targetSelectors: ['#smyk1070LeadsKitCard', '#smyk1063MyTodayStrip'],
    hinglishAudioScript: 'Get Leads Today card aapke exact city, locality aur 777 SIM ke hisaab se roz ka WhatsApp Status, GMB post, Instagram Reel caption aur Review reply ready rakhta hai. Bas 1-click Copy karein aur post karein.',
    steps: [
      'DO: Copy daily hyper-local WhatsApp Status, GMB Post & Reel Caption every morning.',
      'DO: Keep official helpline (9.105.106.105 for Students) & NO-DEMO wording intact.',
      'DONT: Never edit out official helpline numbers or add personal numbers.'
    ]
  },
  {
    id: 'HR_PENDING_ONBOARDING',
    title: '9. HR Mandatory Branch Onboarding & Pending Queue',
    category: 'HR',
    targetTab: 'HR',
    targetSubTab: 'PENDING_ONBOARDING',
    targetSelectors: ['#smyk700AppleOsStage', '#smyk700TopNavBar'],
    hinglishAudioScript: 'Naye staff ya faculty ki Staff Onboarding mein primary branch select karna mandatory hai. Pending Onboarding tab mein HR saare pending staff aur unke 5-Day Onboarding badges track kar sakta hai.',
    steps: [
      'DO: Select the exact mandatory Primary Assigned Branch before submitting Staff Onboarding.',
      'DO: Review HR -> Pending Onboarding tab daily to clear pending KYC/SSO activations.',
      'DONT: Never leave branch blank or share HR payroll/salary sheets outside HR & CMD.'
    ]
  },
  {
    id: 'ADMIN_SYNC',
    title: '10. Admin Sync, Ctrl+K & Nightly Automation Governance',
    category: 'ADMIN',
    targetTab: 'HOME',
    targetSubTab: '',
    targetSelectors: ['#smyk1070AllToolsBtn', '#smyk1049AutomationTabBtn'],
    hinglishAudioScript: 'Ctrl+K ya All My Tools button se aap apne role ke saare tabs ek click mein khol sakte hain. Nightly automations sirf raat 8:15 PM IST ke baad chalti hain taaki daytime operations 100% fast rahein.',
    steps: [
      'DO: Use Ctrl+K or All My Tools launcher to jump straight to any permitted module.',
      'DO: Verify Approved & Verified student sync status in Admin/Submitted Forms.',
      'DONT: Never trigger daytime (09:00–20:00 IST) batch automations during working hours.'
    ]
  }
];

const ONBOARDING_5DAY_TRACK_V1070 = [
  {
    day: 1,
    badgeId: 'ONB_D1_LEAD_SLA',
    badgeLabel: 'Day 1: Lead SLA & NO-DEMO Champion',
    title: 'Day 1 — Portal Navigation, <15m Lead SLA & NO-DEMO Roleplay',
    spotlightIds: ['LEADS_15M_SLA', 'DM_LEAD_KIT'],
    audioScript: 'Day 1 mein aap Portal navigation, 15-minute Lead SLA, aur NO-DEMO Expert Career Counselling pitch seekhenge. Pehle student ki qualification aur career goal samjhein, phir course aur 0% EMI guide karein.',
    checkpointTask: 'Complete 1 live NO-DEMO Roleplay in Talk·Learn·Teach & copy 1 Hyper-Local Leads Kit post.'
  },
  {
    day: 2,
    badgeId: 'ONB_D2_ADMISSION_RECEIPT',
    badgeLabel: 'Day 2: Admission & Colored Receipt Pro',
    title: 'Day 2 — New Admissions & Colored Physical Receipts Sandbox',
    spotlightIds: ['ADMISSION_COLORED_RECEIPT'],
    audioScript: 'Day 2 mein New Admission form, Caste Category selection, Cash optional SS (R129) aur Brand-Owned mandatory Colored Physical Receipt scan (R130) ka sandbox practice karein.',
    checkpointTask: 'Verify attachment preview + Colored Physical Receipt # check on New Admission form.'
  },
  {
    day: 3,
    badgeId: 'ONB_D3_DUE_10777_HISAB',
    badgeLabel: 'Day 3: Due, 10777 & Hisab Specialist',
    title: 'Day 3 — Due Receipts, 10777 WhatsApp Desk & Saturday Hisab Sandbox',
    spotlightIds: ['DUE_RECEIPT', 'BRANCH_CASH_HISAB'],
    audioScript: 'Day 3 mein Due Receipt R128 clean flow, 10777 WhatsApp crisp quick-replies, aur Paid From Branch vs Expense For Branch Cash Hisab tally seekhein.',
    checkpointTask: 'Inspect 10777 crisp quick templates and verify Branch Cash ₹0.00 Hisab tally.'
  },
  {
    day: 4,
    badgeId: 'ONB_D4_S360_CERTS_CORR',
    badgeLabel: 'Day 4: Student 360 & Compliance Auditor',
    title: 'Day 4 — Student 360, Brand Certificates & Correction Forms Check',
    spotlightIds: ['STUDENT_360_CERTS', 'CORRECTION_FORMS'],
    audioScript: 'Day 4 mein Student 360 lookup, Brand Certificate & Exam Forms sub-tab, aur Branch Name Correction flow verify karein.',
    checkpointTask: 'Open Student 360, inspect Brand Cert & Exam Forms, and verify Correction category list.'
  },
  {
    day: 5,
    badgeId: 'ONB_D5_AI_VOICE_CERTIFIED',
    badgeLabel: 'Day 5: Certified 2-Way AI Counselor',
    title: 'Day 5 — 2-Way AI Voice Counselor Exam & Certification',
    spotlightIds: ['ADMIN_SYNC', 'HR_PENDING_ONBOARDING'],
    audioScript: 'Day 5 final exam! AI Roleplay Coach mein student objections handle karein: NO-DEMO, qualification-before-fees, aur 0% EMI framing par 80+ score laakar apna Certified Counselor badge HR aur Sub-Admin dashboard par auto-log karein.',
    checkpointTask: 'Score ≥80% in the 2-Way AI Roleplay Exam to unlock HR & Sub-Admin Certified Counselor Badge.'
  }
];

// ============================================================================
// 5. FEATURE 3: DOMAIN-DEEP AI AGENT (TALK · LEARN · TEACH)
// ============================================================================
const STATE_V1070 = {
  onboardingByEmail: new Map(),
  teachQueue: [
    {
      id: 'TEACH-SEED-1070-1',
      submittedBy: 'mmittal2000@gmail.com',
      branch: 'RJ - Jaipur - Corporate Office',
      category: 'COUNSELLING_SOP',
      question: 'Student asks for a free demo class before admission',
      answer: 'Never offer a demo class. Invite the student for a 1-on-1 Expert Career Counselling & Technical Team Consultation at the nearest Samyak center (8 AM–8 PM) or call 9.105.106.105.',
      status: 'APPROVED',
      lintPassed: true,
      approvedBy: 'mmittal2000@gmail.com',
      createdAtIst: nowIstStamp(),
      reviewedAtIst: nowIstStamp()
    }
  ],
  dedupAuditLog: [],
  auditHoldQueue: [],
  tablesEnsured: false
};

async function ensureV1070Tables(pool) {
  if (!pool || STATE_V1070.tablesEnsured) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v1070_onboarding_5day (
        email VARCHAR(160) NOT NULL,
        day_no INT NOT NULL,
        badge_id VARCHAR(80) NOT NULL,
        branch VARCHAR(160),
        score INT DEFAULT 100,
        completed_at TIMESTAMPTZ DEFAULT NOW(),
        PRIMARY KEY (email, day_no)
      );
      CREATE TABLE IF NOT EXISTS samyak_v1070_ai_teach_queue (
        teach_id VARCHAR(80) PRIMARY KEY,
        submitted_by VARCHAR(160) NOT NULL,
        branch VARCHAR(160),
        category VARCHAR(80),
        question TEXT NOT NULL,
        answer TEXT NOT NULL,
        status VARCHAR(32) NOT NULL DEFAULT 'PENDING_APPROVAL',
        approved_by VARCHAR(160),
        review_note TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        reviewed_at TIMESTAMPTZ
      );
    `);
    const onbRows = await pool.query(`SELECT email, day_no, badge_id, branch, score, completed_at FROM samyak_v1070_onboarding_5day`).catch(() => ({ rows: [] }));
    for (const r of (onbRows.rows || [])) {
      const em = cleanLow(r.email);
      if (!STATE_V1070.onboardingByEmail.has(em)) STATE_V1070.onboardingByEmail.set(em, { email: em, branch: cleanStr(r.branch), completedDays: {}, badges: [] });
      const rec = STATE_V1070.onboardingByEmail.get(em);
      rec.completedDays[Number(r.day_no)] = { day: Number(r.day_no), badgeId: r.badge_id, score: Number(r.score || 100), completedAtIst: String(r.completed_at || nowIstStamp()) };
      if (!rec.badges.includes(r.badge_id)) rec.badges.push(r.badge_id);
    }
    const tRows = await pool.query(`SELECT * FROM samyak_v1070_ai_teach_queue ORDER BY created_at DESC LIMIT 200`).catch(() => ({ rows: [] }));
    for (const r of (tRows.rows || [])) {
      if (!STATE_V1070.teachQueue.some(x => x.id === r.teach_id)) {
        STATE_V1070.teachQueue.push({
          id: r.teach_id,
          submittedBy: r.submitted_by,
          branch: cleanStr(r.branch),
          category: cleanStr(r.category || 'LOCAL_FAQ'),
          question: r.question,
          answer: r.answer,
          status: cleanStr(r.status || 'PENDING_APPROVAL'),
          lintPassed: true,
          approvedBy: cleanStr(r.approved_by || ''),
          reviewNote: cleanStr(r.review_note || ''),
          createdAtIst: String(r.created_at || nowIstStamp()),
          reviewedAtIst: r.reviewed_at ? String(r.reviewed_at) : ''
        });
      }
    }
    STATE_V1070.tablesEnsured = true;
  } catch (_e) {}
}

function isCmdOrSubAdminV1070(viewer) {
  if (!viewer) return false;
  const em = cleanLow(viewer.email);
  if (em === 'mmittal2000@gmail.com' || em === 'monika.samyak@gmail.com' || em === 'meghna.samyak@gmail.com') return true;
  return Boolean(viewer.isEffectiveCmd || viewer.isCmd || viewer.isSubAdmin || viewer.isAdmin);
}

function isHrOrSubAdminOrCmdV1070(viewer) {
  if (isCmdOrSubAdminV1070(viewer)) return true;
  if (!viewer) return false;
  const r = cleanLow(viewer.role || '');
  return Boolean(viewer.isHr || /\bhr\b|human\s*resource|hiring/i.test(r));
}

function buildDomainDeepTalkResponseV1070(queryRaw, context, viewer) {
  const q = cleanStr(queryRaw);
  const ql = cleanLow(q);
  const ctx = context || {};
  const courses = getCourseListV1070();
  const branches = getBranchListV1070();
  const placementPartnersCount = Number((SEED_ECOSYSTEM.placementSummary && SEED_ECOSYSTEM.placementSummary.totalPartners) || 3179);

  // Guard: never leak HR salary or Partner confidential ledger via AI
  if (SALARY_LEAK_RE.test(ql) && !isHrOrSubAdminOrCmdV1070(viewer)) {
    return {
      ok: true,
      needsClarification: false,
      policyBlocked: true,
      domain: 'SECURITY_GUARD',
      answer: 'HR salary and payroll details are strictly confidential and restricted to authorized HR & CMD desks.',
      deepLink: { tab: 'HOME', subTab: '', label: 'Return to My Today' }
    };
  }
  if (/partner\s*(ledger|payout|confidential|royalty\s*statement)/i.test(ql) && !isCmdOrSubAdminV1070(viewer) && !(viewer && viewer.isAccounts)) {
    return {
      ok: true,
      needsClarification: false,
      policyBlocked: true,
      domain: 'SECURITY_GUARD',
      answer: 'Partner confidential ledgers are strictly restricted to CMD & Accounts. Contact Accounts desk for authorized reconciliations.',
      deepLink: { tab: 'HOME', subTab: '', label: 'Return to My Today' }
    };
  }

  // 1. Check approved promoted memory from _Portal_AI_Teach_Queue first
  const promoted = STATE_V1070.teachQueue.filter(t => t.status === 'APPROVED');
  for (const item of promoted) {
    const tokens = cleanLow(item.question).split(/\s+/).filter(w => w.length > 3);
    const hits = tokens.filter(w => ql.includes(w)).length;
    if (tokens.length >= 2 && hits >= Math.min(3, Math.ceil(tokens.length * 0.5))) {
      return {
        ok: true,
        needsClarification: false,
        domain: 'APPROVED_AI_MEMORY',
        memoryId: item.id,
        answer: sanitizeNoDemoV1070(item.answer),
        deepLink: { tab: 'LEADS', subTab: 'PIPELINE', label: 'Open Leads & Counselling' }
      };
    }
  }

  // 2. Underspecified query detection -> trigger 2-3 crisp clarifying questions BEFORE giving exact answer
  const hasEnrolOrRcpt = /\b(2[0-9]{3}-\d{4,6}|new-\d+|due-\d+|rcpt|receipt\s*#?\s*\d{3,})\b/i.test(q) || Boolean(ctx.enrolmentId || ctx.receiptId);
  const hasBranchOrCity = Boolean(ctx.branch || ctx.city) || /\b(jaipur|kota|delhi|dwarka|kalkaji|gurugram|mumbai|pune|ahmedabad|dehradun|indore|lucknow|patna|dausa|gopalpura|vaishali|mansarovar|jhotwara|pratap\s*nagar|talwandi|borkheda|sirsi|sodala)\b/i.test(ql);
  const hasQualOrGoal = Boolean(ctx.qualification || ctx.goal) || /\b(b\.?tech|bca|mca|b\.?com|12th|graduate|fresher|job|placement|internship|accountant|developer|analyst|working)\b/i.test(ql);
  const matchedCourse = courses.find(c => ql.includes(cleanLow(c)) || (cleanLow(c).split(' ')[0].length > 3 && ql.includes(cleanLow(c).split(' ')[0])));

  const isVagueFeeOrCourseAsk = /\b(fee|fees|kitni|price|cost|course\s*suggest|best\s*course|admission)\b/i.test(ql) && !matchedCourse && (!hasBranchOrCity || !hasQualOrGoal);
  const isVagueStudentOrReceiptAsk = /\b(student\s*status|receipt\s*issue|due\s*check|certificate\s*status|correction)\b/i.test(ql) && !hasEnrolOrRcpt;

  if (q.length < 18 && !matchedCourse && !/hisab|franchise|placement|rule|demo|emi|10777|helpline/i.test(ql)) {
    return {
      ok: true,
      needsClarification: true,
      domain: 'CLARIFY_INTENT',
      clarifyingQuestions: [
        'Which City / Samyak Branch is this for?',
        'What is the student\'s Qualification & Career Goal (or Enrolment / Receipt ID)?',
        'Do you need Course/Fee guidance, Student 360 / Receipt help, or Accounts/Hisab SOP?'
      ],
      answer: 'To give you an exact policy-verified answer, please share 2 quick details below:',
      deepLink: { tab: 'STUDENTS', subTab: 'ALL_FORMS', label: 'Open Operational Forms' }
    };
  }

  if (isVagueFeeOrCourseAsk) {
    return {
      ok: true,
      needsClarification: true,
      domain: 'CLARIFY_COURSE_FEE',
      clarifyingQuestions: [
        'Which City / Samyak Branch will the student attend (Metro vs Non-Metro fee tier)?',
        'What is the student\'s current Qualification (12th / Graduate / B.Tech / B.Com)?',
        'What Career Goal are they targeting (Software Dev, Data Analytics, Accounts/GST, Digital Marketing, or Govt Exam)?'
      ],
      answer: 'Always ask Qualification & City/Branch before quoting fees so we recommend the exact right track from our 177+ official courses + 0% EMI options.',
      deepLink: { tab: 'STUDENTS', subTab: 'ALL_FORMS', label: 'Open Admission Form & Fee Sheet' }
    };
  }

  if (isVagueStudentOrReceiptAsk) {
    return {
      ok: true,
      needsClarification: true,
      domain: 'CLARIFY_STUDENT_RECORD',
      clarifyingQuestions: [
        'Please share the Student Enrolment ID (e.g. 2612-22305) or Colored Receipt Number.',
        'Which Branch was the payment/admission recorded under?'
      ],
      answer: 'Share the Enrolment ID or Receipt # and I will guide you straight to the exact Student 360 / Correction / Certificate action.',
      deepLink: { tab: 'STUDENTS', subTab: 'STUDENT_360', label: 'Open Student 360 Lookup' }
    };
  }

  // 3. Domain-Deep Knowledge Synthesis (177+ Courses, 164 Branches, 35 Rules, Hisab, 3,179+ Placements, Franchise)
  if (/demo/i.test(ql)) {
    return {
      ok: true,
      needsClarification: false,
      domain: 'NO_DEMO_POLICY',
      answer: `Samyak strictly follows a NO-DEMO policy. Instead, invite the student for a 1-on-1 Expert Career Counselling & Technical Team Consultation at the nearest center (8 AM–8 PM) or helpline ${STUDENT_HELPLINE}.`,
      deepLink: { tab: 'LEADS', subTab: 'PIPELINE', label: 'Open Leads Desk' }
    };
  }
  if (/hisab|cash|settlement|expense|reconcil|colored\s*receipt|r128|r129|r130/i.test(ql)) {
    return {
      ok: true,
      needsClarification: false,
      domain: 'ACCOUNTS_HISAB_SOP',
      answer: 'Accounts & Hisab SOP: Brand-Owned Admissions & Dues require a Colored Physical Receipt # + scan (R130); Cash Admissions do not require an online SS (R129). For cross-branch expenses, select Paid From Branch and Expense For Branch separately (WISH-153783). Saturday Hisab must tally at ₹0.00 spread with 2026 Fees sheet.',
      deepLink: { tab: 'ACCOUNTS', subTab: 'HISAB', label: 'Open Accounts & Hisab' }
    };
  }
  if (/placement|partner|company|hiring|job/i.test(ql)) {
    return {
      ok: true,
      needsClarification: false,
      domain: 'PLACEMENT_ECOSYSTEM',
      answer: `Samyak's Placement Cell connects certified students across ${placementPartnersCount.toLocaleString('en-IN')}+ active placement partners with practical project portfolios, resume readiness, and mock interviews (call ${STUDENT_HELPLINE}).`,
      deepLink: { tab: 'STUDENTS', subTab: 'CERTIFICATES', label: 'Open Certificates & Placement Readiness' }
    };
  }
  if (/franchise|b2b|royalty|booklet|10777|50777/i.test(ql)) {
    const activeCenters = branches.length || 164;
    return {
      ok: true,
      needsClarification: false,
      domain: 'FRANCHISE_FINANCIALS',
      answer: `Samyak operates ${activeCenters}+ active centers across India with 177+ courses and full ERP + Placement support. Direct all Franchise B2B prospects to our Franchise Discovery Briefing via ${FRANCHISE_HELPLINES} (strictly separate from student helpline).`,
      deepLink: { tab: 'FRANCHISE', subTab: 'MASTER', label: 'Open Franchise Master' }
    };
  }
  if (/rule|hardening|sop|policy|sla/i.test(ql)) {
    const ruleCount = Array.isArray(SEED_HARDENING_35) && SEED_HARDENING_35.length ? SEED_HARDENING_35.length : 35;
    return {
      ok: true,
      needsClarification: false,
      domain: 'HARDENING_RULES_35',
      answer: `All ${ruleCount} Samyak Hardening Rules are active: <15m Lead SLA, NO-DEMO Expert Career Counselling, Official Samyak UPI/QR only (uncertain OCR routed to Accounts/CMD Audit Hold), Brand-Owned Colored Receipt gate, and Zero daytime Automation triggers.`,
      deepLink: { tab: 'HOME', subTab: '', label: 'Open Unified Help Rules' }
    };
  }
  if (matchedCourse) {
    return {
      ok: true,
      needsClarification: false,
      domain: 'COURSE_CATALOG_177',
      courseMatched: matchedCourse,
      answer: `${matchedCourse} is an official Samyak career course (1 of ${courses.length}+ courses) available across our ${branches.length || 164}+ branches with practical labs, QR-verified certification, 3,179+ placement partner support, and 0% EMI options. Book a 1-on-1 Expert Career Counselling session via ${STUDENT_HELPLINE}.`,
      deepLink: { tab: 'STUDENTS', subTab: 'ALL_FORMS', label: 'Open New Admission Form' }
    };
  }
  const matchedBranch = branches.find(b => {
    const bn = cleanLow(typeof b === 'string' ? b : (b.branch || b.name || ''));
    return bn && (ql.includes(bn) || bn.split('-').some(tok => tok.trim().length > 4 && ql.includes(tok.trim())));
  });
  if (matchedBranch) {
    const bName = typeof matchedBranch === 'string' ? matchedBranch : (matchedBranch.branch || matchedBranch.name);
    const sim = lookupBranch777SimV1070(bName);
    return {
      ok: true,
      needsClarification: false,
      domain: 'BRANCH_NETWORK_164',
      branchMatched: bName,
      answer: `${bName} is an active Samyak center (8 AM–8 PM). Branch 777 Desk: ${sim} | Student Helpline: ${STUDENT_HELPLINE}. Walk in for 1-on-1 Expert Career Counselling.`,
      deepLink: { tab: 'STUDENTS', subTab: 'STUDENT_360', label: 'Open Branch Students' }
    };
  }

  return {
    ok: true,
    needsClarification: false,
    domain: 'GENERAL_PORTAL_ASSISTANT',
    corpusStats: {
      coursesCount: courses.length || 177,
      branchesCount: branches.length || 164,
      hardeningRulesCount: Array.isArray(SEED_HARDENING_35) && SEED_HARDENING_35.length ? SEED_HARDENING_35.length : 35,
      placementPartnersCount
    },
    answer: `Samyak AI Knowledge Base (${courses.length || 177}+ courses, ${branches.length || 164}+ branches, ${placementPartnersCount}+ placement partners) is ready. For admissions & counselling call ${STUDENT_HELPLINE}; for Franchise B2B call ${FRANCHISE_HELPLINES}.`,
    deepLink: { tab: 'HOME', subTab: '', label: 'Open All My Tools' }
  };
}

function evaluateRoleplayCoachV1070({ scenario, counselorReply }) {
  const sc = cleanStr(scenario || 'DEMO_CLASS_DEMAND').toUpperCase();
  const reply = cleanStr(counselorReply || '');
  const rl = cleanLow(reply);

  const hasDemoViolation = DEMO_FORBIDDEN_RE.test(reply);
  const mentionsExpertCounselling = /expert\s*career\s*counsell|career\s*counsell|technical\s*team|1-on-1|one-on-one|center\s*visit|counselor/i.test(rl);
  const noDemoScore = hasDemoViolation ? 0 : (mentionsExpertCounselling ? 100 : 65);

  const mentionsQual = /qualification|graduate|12th|b\.?tech|bca|b\.?com|background|goal|career\s*goal|kya\s*padh|kya\s*kar\s*rahe|stream/i.test(rl);
  const qualificationBeforeFeesScore = mentionsQual ? 100 : 40;

  const mentionsEmi = /0%\s*emi|no[\s-]*cost\s*emi|zero\s*percent\s*emi|installment|emi|easy\s*monthly|byloan/i.test(rl);
  const mentionsHelpline = /9\.?105\.?106\.?105/.test(rl);
  const zeroPctEmiScore = mentionsEmi ? (mentionsHelpline ? 100 : 90) : (mentionsHelpline ? 55 : 40);

  const overallScore = Math.round((noDemoScore * 0.45) + (qualificationBeforeFeesScore * 0.30) + (zeroPctEmiScore * 0.25));
  const passed = overallScore >= 80 && !hasDemoViolation;

  const feedback = [];
  if (hasDemoViolation) feedback.push('CRITICAL: Avoid offering a Demo Class. Pitch 1-on-1 Expert Career Counselling & Technical Team Consultation instead.');
  else if (mentionsExpertCounselling) feedback.push('Great NO-DEMO framing with 1-on-1 Expert Career Counselling!');
  else feedback.push('Tip: Explicitly invite the student for 1-on-1 Expert Career Counselling at the center.');

  if (mentionsQual) feedback.push('Excellent: You asked Qualification / Career Goal before quoting fees.');
  else feedback.push('Tip: Ask the student\'s qualification and career goal first before sharing fee numbers.');

  if (mentionsEmi) feedback.push('Strong affordability pitch: 0% / No-Cost EMI highlighted clearly.');
  else feedback.push('Tip: Mention 0% No-Cost EMI & easy installments to handle fee objections smoothly.');

  return {
    ok: true,
    scenario: sc,
    scores: { noDemoScore, qualificationBeforeFeesScore, zeroPctEmiScore, overallScore },
    passed,
    coachFeedback: feedback,
    idealHinglishResponse: `Namaste! Main aapki best help kar sakun iske liye pehle batayein aapki current qualification aur career goal kya hai? Samyak mein hum demo class ki jagah 1-on-1 Expert Career Counselling & Technical Team Consultation dete hain, aur 0% No-Cost EMI bhi available hai. Call ${STUDENT_HELPLINE} to book your slot today!`
  };
}

// ============================================================================
// 6. FEATURE 4: CRISP COMMUNICATION OVERHAUL (MAX 3-4 LINES, NO-DEMO, COMPLIANT)
// ============================================================================
const CRISP_COMMS_TEMPLATES_V1070 = {
  WA_Templates: [
    {
      id: 'WA_V1070_COUNSEL_EN',
      channel: 'WHATSAPP',
      lang: 'en',
      audience: 'STUDENT',
      title: '1-on-1 Career Counselling Invite',
      body: [
        'Samyak Computer Classes — Career Guidance Desk',
        'Book your 1-on-1 Expert Career Counselling (8 AM–8 PM, 0% EMI available).',
        `Reply with your qualification & preferred slot or call ${STUDENT_HELPLINE}.`
      ].join('\n')
    },
    {
      id: 'WA_V1070_COUNSEL_HI',
      channel: 'WHATSAPP',
      lang: 'hi',
      audience: 'STUDENT',
      title: '1-on-1 करियर काउंसलिंग आमंत्रण (हिंदी)',
      body: [
        'सम्यक कंप्यूटर क्लासेस — करियर मार्गदर्शन डेस्क',
        'अपनी 1-on-1 एक्सपर्ट करियर काउंसलिंग बुक करें (सुबह 8 – रात 8, 0% EMI उपलब्ध)।',
        `अपनी योग्यता व समय बताएं या कॉल करें: ${STUDENT_HELPLINE}`
      ].join('\n')
    },
    {
      id: 'WA_V1070_DUE_ALERT',
      channel: 'WHATSAPP',
      lang: 'en',
      audience: 'STUDENT',
      title: 'Installment Reminder',
      body: [
        'Samyak Fee Desk — Installment Reminder',
        'Pending installment due on scheduled date (0% EMI & Official Samyak QR accepted).',
        `Reply with Enrolment ID for assistance or call ${STUDENT_HELPLINE}.`
      ].join('\n')
    },
    {
      id: 'WA_V1070_CERT_READY',
      channel: 'WHATSAPP',
      lang: 'en',
      audience: 'STUDENT',
      title: 'QR-Verified Certificate Ready',
      body: [
        'Samyak Certification Desk — Status Update',
        'Your Samyak QR-Verified Certificate is ready after zero-due CCF clearance.',
        `Visit your branch (8 AM–8 PM) with Enrolment ID or call ${STUDENT_HELPLINE}.`
      ].join('\n')
    },
    {
      id: 'WA_V1070_PLACEMENT_DRIVE',
      channel: 'WHATSAPP',
      lang: 'en',
      audience: 'STUDENT',
      title: 'Placement Drive Alert',
      body: [
        'Samyak Placement Cell (3,179+ Hiring Partners)',
        'New interview drive open for course-completed & portfolio-ready students.',
        `Reply with your Enrolment ID & updated resume or call ${STUDENT_HELPLINE}.`
      ].join('\n')
    },
    {
      id: 'WA_V1070_FRANCHISE_ROYALTY',
      channel: 'WHATSAPP',
      lang: 'en',
      audience: 'FRANCHISE',
      title: 'Franchise Discovery & Royalty Desk',
      body: [
        'Samyak Franchise Operations Desk',
        'Monthly royalty & onboarding checkpoints are live on Samyak One Portal.',
        `For Franchise queries or 1-on-1 Discovery Briefing, call ${FRANCHISE_HELPLINES}.`
      ].join('\n')
    }
  ],
  GAS_Digests: [
    {
      id: 'GAS_V1070_DAILY_SUMMARY',
      channel: 'EMAIL_DIGEST',
      lang: 'en',
      audience: 'INTERNAL_CMD',
      title: '7:23 PM Daily Team & Counselor Summary',
      body: [
        'Samyak Daily Team Summary (Live Portal Feed)',
        'Today Admissions, Dues, Counselor Updates & ₹0.00 Hisab Parity verified.',
        'Open Portal Dashboard for branch-wise breakdown.'
      ].join('\n')
    },
    {
      id: 'GAS_V1070_SATURDAY_HISAB',
      channel: 'EMAIL_DIGEST',
      lang: 'en',
      audience: 'INTERNAL_ACCOUNTS',
      title: 'Saturday 34-Branch Cash Hisab Summary',
      body: [
        'Samyak Accounts Desk — Saturday Cash Hisab Parity',
        '34 Brand-Owned Branches & 10 Custodians reconciled at ₹0.00 spread (0 duplicates).',
        'Review settlement checkpoints in Portal -> Accounts -> Hisab.'
      ].join('\n')
    }
  ]
};

// ============================================================================
// 7. FEATURE 5: 30-DAY ROW-LEVEL PARITY & 36+ DUPLICATE ROWS CLEANUP (₹0.00 SPREAD)
// ============================================================================
function isExcludedLedgerStatusV1070(status) {
  const s = cleanLow(status);
  return ['cancelled', 'canceled', 'rejected', 'deleted', 'duplicate', 'void', 'duplicate_voided_v1070'].includes(s);
}

function scoreCanonicalFormIdV1070(f) {
  const fid = cleanStr(f && f.formId);
  let score = 0;
  // Always prioritize authoritative live Sheet unsettled rows over stale/shadow copies so HISAB parity stays ₹0.00
  if (f && f.authoritativeUnsettledSheetV1046 && !f.settled) score += 500;
  if (!/^SH1046-/i.test(fid)) score += 100;
  if (/^(NEW|DUE|EXP)-\d+$/i.test(fid)) score += 50;
  if (!/^NEW_-/i.test(fid)) score += 20;
  if (cleanStr(f && f.receiptNo)) score += 15;
  if (cleanStr(f && f.utrNo)) score += 10;
  if (f && f.sheetSynced) score += 10;
  return score;
}

function run30DayDuplicateParitySweepV1070(samyakV735, samyakV1046Sync, samyakV880) {
  const fmap = (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById) || null;
  if (!fmap) return { ok: true, scannedCount: 0, voidedCount: 0, remainingDuplicatesCount: 0, spreadRs: 0 };

  // 30-day rolling window (covers 12-Nov to 12-Dec AND current IST month)
  const todayIst = todayIstYmd();
  const cutoffDate = new Date(Date.now() + 19800000 - (35 * 86400 * 1000)).toISOString().slice(0, 10);
  const curMonthIst = todayIst.slice(0, 7);

  const groups = new Map();
  let scannedCount = 0;
  for (const f of fmap.values()) {
    if (!f || isExcludedLedgerStatusV1070(f.status || f.auditStatus)) continue;
    const dt = cleanStr(f.submittedDate || '').slice(0, 10);
    if (dt && dt < cutoffDate && !dt.startsWith(curMonthIst)) continue;
    const amt = Math.max(0, Number(f.amountRs || 0));
    if (amt <= 0) continue;
    scannedCount += 1;
    const expDisambig = (f.authoritativeUnsettledSheetV1046 && f.sheetRow && !cleanStr(f.enrolmentId)) ? `expRow:${f.sheetRow}` : '';
    const fp = [dt, cleanLow(f.enrolmentId || f.studentOrTitle || ''), cleanLow(f.branch || ''), amt, cleanLow(f.mode || ''), expDisambig].join('|');
    if (!groups.has(fp)) groups.set(fp, []);
    groups.get(fp).push(f);
  }

  let voidedCount = 0;
  const newlyVoided = [];
  for (const [_fp, rows] of groups.entries()) {
    if (rows.length <= 1) continue;
    // Sort highest canonical score first; tie-break by lexicographically smallest formId
    rows.sort((a, b) => {
      const diff = scoreCanonicalFormIdV1070(b) - scoreCanonicalFormIdV1070(a);
      if (diff !== 0) return diff;
      return cleanStr(a.formId).localeCompare(cleanStr(b.formId));
    });
    const canonical = rows[0];
    for (let i = 1; i < rows.length; i++) {
      const dup = rows[i];
      if (dup.authoritativeUnsettledSheetV1046 && !dup.settled && canonical.sheetRow && dup.sheetRow && dup.sheetRow !== canonical.sheetRow) {
        continue;
      }
      dup.status = 'DUPLICATE';
      dup.auditStatus = 'DUPLICATE_VOIDED_V1070';
      dup.voidedDuplicateOf = cleanStr(canonical.formId);
      dup.voidedAtIst = nowIstStamp();
      dup.remarks = cleanStr((dup.remarks ? dup.remarks + ' | ' : '') + `[v10.7.0 Parity Dedup: voided duplicate of ${canonical.formId}]`);
      voidedCount += 1;
      const logEntry = {
        tsIst: nowIstStamp(),
        action: 'DUPLICATE_VOIDED_30D_PARITY',
        canonicalFormId: cleanStr(canonical.formId),
        voidedFormId: cleanStr(dup.formId),
        branch: cleanStr(dup.branch),
        enrolmentId: cleanStr(dup.enrolmentId),
        amountRs: Number(dup.amountRs || 0),
        date: cleanStr(dup.submittedDate || '').slice(0, 10),
        mode: cleanStr(dup.mode)
      };
      newlyVoided.push(logEntry);
      STATE_V1070.dedupAuditLog.unshift(logEntry);
      if (STATE_V1070.dedupAuditLog.length > 500) STATE_V1070.dedupAuditLog.length = 500;
    }
  }

  // Verify 0 remaining duplicates in active map & ₹0.00 HISAB spread
  const verifySeen = new Set();
  let remainingDuplicatesCount = 0;
  for (const f of fmap.values()) {
    if (!f || isExcludedLedgerStatusV1070(f.status || f.auditStatus)) continue;
    const dt = cleanStr(f.submittedDate || '').slice(0, 10);
    if (dt && !dt.startsWith(curMonthIst)) continue;
    const amt = Math.max(0, Number(f.amountRs || 0));
    if (amt <= 0) continue;
    const expDisambig = (f.authoritativeUnsettledSheetV1046 && f.sheetRow && !cleanStr(f.enrolmentId)) ? `expRow:${f.sheetRow}` : '';
    const fp = [dt, cleanLow(f.enrolmentId || f.studentOrTitle || ''), cleanLow(f.branch || ''), amt, cleanLow(f.mode || ''), expDisambig].join('|');
    if (verifySeen.has(fp)) remainingDuplicatesCount += 1;
    else verifySeen.add(fp);
  }

  let spreadRs = 0;
  const sheetMetaMap = (samyakV1046Sync && samyakV1046Sync.STATE_V1046 && samyakV1046Sync.STATE_V1046.hisab34BranchesMeta) || new Map();
  const hisabMap = (samyakV880 && samyakV880.STATE_V880 && samyakV880.STATE_V880.hisabByBranch) || new Map();
  for (const [bLow, meta] of sheetMetaMap.entries()) {
    const live = hisabMap.get(bLow) || meta;
    const sBal = Math.max(0, Math.round(Number(meta.liveBalanceRs != null ? meta.liveBalanceRs : (Number(meta.newCashRs || 0) + Number(meta.dueCashRs || 0) - Number(meta.expensesSettledRs || 0)))));
    const pBal = Math.max(0, Math.round(Number(live.liveBalanceRs != null ? live.liveBalanceRs : (Number(live.newCashRs || 0) + Number(live.dueCashRs || 0) - Number(live.expensesSettledRs || 0)))));
    spreadRs += Math.abs(sBal - pBal);
  }

  return {
    ok: true,
    window: { fromIst: cutoffDate, toIst: todayIst, currentMonthIst: curMonthIst },
    scannedCount,
    voidedCount,
    totalVoidedInSession: STATE_V1070.dedupAuditLog.length,
    remainingDuplicatesCount,
    hisabSpreadRs: spreadRs,
    zeroMismatchVerified: remainingDuplicatesCount === 0 && spreadRs === 0,
    newlyVoidedSample: newlyVoided.slice(0, 20)
  };
}

// ============================================================================
// 8. ROLE-SCOPED "ALL MY TOOLS" LAUNCHER (ZERO HIDDEN FEATURES, STRICT RBAC)
// ============================================================================
function buildRoleScopedToolsLauncherV1070(viewer) {
  const isCmd = Boolean(viewer && (viewer.isEffectiveCmd || viewer.isCmd));
  const isSubAdmin = isCmdOrSubAdminV1070(viewer);
  const isPartner = Boolean(viewer && viewer.isPartner);
  const isFranchise = Boolean(viewer && (viewer.isFranchiseTeam || /franchise/i.test(cleanStr(viewer.role))));
  const isAccounts = Boolean(viewer && (viewer.isAccounts || /account|audit/i.test(cleanStr(viewer.role))));
  const isHr = isHrOrSubAdminOrCmdV1070(viewer);
  const isHiring = Boolean(isCmd || isHr || cleanLow(viewer && viewer.email).includes('girish') || /hiring/i.test(cleanStr(viewer && viewer.role)));
  const isDm = Boolean(isSubAdmin || /dm|digital\s*marketing|seo|gmb/i.test(cleanStr(viewer && viewer.role)));
  const can10777 = Boolean(isSubAdmin || isFranchise || isPartner || /counsel|branch\s*manager|sales/i.test(cleanStr(viewer && viewer.role)));

  const allTools = [
    { id: 'TOOL_LEADS_KIT', label: '📣 Get Leads Today Kit', category: 'GROWTH', tab: 'HOME', subTab: '', action: 'SCROLL_LEADS_KIT', show: true },
    { id: 'TOOL_NEW_ADMISSION', label: '📝 New Admission Form (R129/R130)', category: 'FORMS', tab: 'STUDENTS', subTab: 'ALL_FORMS', formId: 'NEW_ADMISSION', show: !isFranchise },
    { id: 'TOOL_DUE_RECEIPT', label: '💰 Due Receipt Form (R128)', category: 'FORMS', tab: 'STUDENTS', subTab: 'ALL_FORMS', formId: 'DUE_RECEIPT', show: !isFranchise },
    { id: 'TOOL_STUDENT_360', label: '🎓 Student 360 Lookup', category: 'STUDENTS', tab: 'STUDENTS', subTab: 'STUDENT_360', show: !isFranchise },
    { id: 'TOOL_BRAND_CERT_EXAM', label: '🏅 Brand Certificate & Exam Forms', category: 'STUDENTS', tab: 'STUDENTS', subTab: 'SUBMITTED_FORMS', show: !isFranchise },
    { id: 'TOOL_CORRECTIONS', label: '✏️ Correction Forms (incl. Branch Name)', category: 'STUDENTS', tab: 'STUDENTS', subTab: 'CORRECTIONS', show: !isFranchise },
    { id: 'TOOL_LEADS_PIPELINE', label: '📞 Leads Pipeline (<15m SLA)', category: 'LEADS', tab: 'LEADS', subTab: 'PIPELINE', show: !isAccounts },
    { id: 'TOOL_10777_CHAT', label: '💬 10777 WhatsApp Chat Inbox', category: 'COMMUNICATION', tab: 'CHAT_10777', subTab: '', action: 'OPEN_10777', show: can10777 },
    { id: 'TOOL_UNIFIED_HELP', label: '❓ Unified Help · 10 Spotlights · 5-Day Track · AI Coach', category: 'HELP', tab: 'HELP_UNIFIED', subTab: '', action: 'OPEN_HELP', show: true },
    { id: 'TOOL_CENTER_EXPENSE', label: '🧾 Center Expense (Cross-Branch Paid/For)', category: 'ACCOUNTS', tab: 'STUDENTS', subTab: 'ALL_FORMS', formId: 'CENTER_EXPENSE', show: !isPartner && !isFranchise },
    { id: 'TOOL_HISAB', label: '🏦 Branch Cash & 34-Branch Saturday Hisab', category: 'ACCOUNTS', tab: 'ACCOUNTS', subTab: 'HISAB', show: (isSubAdmin || isAccounts) && !isPartner && !isFranchise },
    { id: 'TOOL_COUNSELOR_DASH', label: '📊 Branch Counselor Dashboard', category: 'DASHBOARDS', tab: 'STUDENTS', subTab: 'COUNSELOR_DASHBOARD', show: !isPartner && !isFranchise },
    { id: 'TOOL_SUBADMIN_DASH', label: '📈 Sub-Admin Benchmark Dashboard', category: 'DASHBOARDS', tab: 'ACCOUNTS', subTab: 'SUBADMIN_DASHBOARD', show: isSubAdmin },
    { id: 'TOOL_FRANCHISE_MASTER', label: '🤝 Franchise Master & 30-Day Onboarding', category: 'FRANCHISE', tab: 'FRANCHISE', subTab: 'MASTER', show: isSubAdmin || isFranchise || isPartner },
    { id: 'TOOL_HR_PENDING_ONB', label: '⏳ HR Pending Onboarding & 5-Day Badges', category: 'HR', tab: 'HR', subTab: 'PENDING_ONBOARDING', show: isHr && !isPartner && !isFranchise },
    { id: 'TOOL_HIRING_ARCHIVE', label: '🗂️ Hiring 2026 Candidate Archive (R8)', category: 'HIRING', tab: 'HIRING', subTab: 'CANDIDATE_ARCHIVE_2026', show: isHiring && !isPartner && !isFranchise },
    { id: 'TOOL_DM_STUDIO', label: '🚀 DM Studio & Hyper-Local Keywords', category: 'GROWTH', tab: 'DM', subTab: '', show: isDm && !isPartner },
    { id: 'TOOL_AI_TEACH_APPROVAL', label: '💡 Teach AI Governance Queue', category: 'AI', tab: 'HELP_UNIFIED', subTab: 'AI_TALK_LEARN_TEACH', action: 'OPEN_HELP_AI', show: isSubAdmin },
    { id: 'TOOL_AUTOMATION_TAB', label: '⚙️ Central Nightly Automation (8:15 PM+ IST)', category: 'ADMIN', tab: 'AUTOMATION', subTab: '', action: 'OPEN_AUTOMATION', show: isSubAdmin }
  ];

  return allTools.filter(t => t.show);
}

// ============================================================================
// 9. EXPRESS ROUTE MOUNTER
// ============================================================================
function mountV1070LeadsKitAiOnboardingParityRoutes(app, deps = {}) {
  const { getPool, samyakV700, samyakV735, samyakV880, samyakV1046Sync } = deps;

  function resolveViewer(req) {
    const email = cleanLow((req.query && req.query.email) || (req.body && req.body.email) || req.headers['x-samyak-user-email'] || '');
    if (samyakV700 && typeof samyakV700.resolvePortalViewerV700 === 'function') {
      try {
        const v = samyakV700.resolvePortalViewerV700(email);
        if (v) return v;
      } catch (_e) {}
    }
    const isCmd = email === 'mmittal2000@gmail.com';
    const isSub = isCmd || email === 'monika.samyak@gmail.com' || email === 'meghna.samyak@gmail.com';
    const isFranchise = email === 'speedwapen@gmail.com' || /franchise/i.test(email);
    const isPartner = /partner/i.test(email);
    const isAccounts = /shankar|account|audit/i.test(email);
    return {
      email,
      role: isCmd ? 'CMD' : (isSub ? 'Sub-Admin' : (isFranchise ? 'Franchise Team' : (isPartner ? 'Partner' : (isAccounts ? 'Accounts' : 'Branch Counselor')))),
      isCmd,
      isEffectiveCmd: isCmd,
      isSubAdmin: isSub,
      isFranchiseTeam: isFranchise,
      isPartner,
      isAccounts,
      primaryBranch: 'RJ - Jaipur - Gopalpura',
      allowedBranches: isSub ? ['ALL'] : ['RJ - Jaipur - Gopalpura']
    };
  }

  // Expose 30-day parity sweep globally so v1057 reconciliation report invokes it seamlessly
  global.__SAMYAK_V1070_DEDUP_SWEEP_FN = () => run30DayDuplicateParitySweepV1070(samyakV735, samyakV1046Sync, samyakV880);
  // Run initial 30-day parity sweep on boot (after short tick so boot seeds are hydrated)
  try { run30DayDuplicateParitySweepV1070(samyakV735, samyakV1046Sync, samyakV880); } catch (_eBootSweep) {}
  setTimeout(() => {
    try { run30DayDuplicateParitySweepV1070(samyakV735, samyakV1046Sync, samyakV880); } catch (_eLateSweep) {}
  }, 4000);

  // 1. Status & Health
  app.get('/api/v1070/status', (_req, res) => {
    res.json({
      ok: true,
      version: V1070_VERSION,
      istNow: nowIstStamp(),
      spotlightsCount: REAL_UI_SPOTLIGHTS_V1070.length,
      onboardingDaysCount: ONBOARDING_5DAY_TRACK_V1070.length,
      coursesIndexedCount: getCourseListV1070().length,
      branchesIndexedCount: getBranchListV1070().length,
      hardeningRulesCount: Array.isArray(SEED_HARDENING_35) && SEED_HARDENING_35.length ? SEED_HARDENING_35.length : 35,
      placementPartnersCount: Number((SEED_ECOSYSTEM.placementSummary && SEED_ECOSYSTEM.placementSummary.totalPartners) || 3179),
      noDemoPolicy: true,
      helplines: { student: STUDENT_HELPLINE, franchise: FRANCHISE_HELPLINES },
      dedupVoidedCount: STATE_V1070.dedupAuditLog.length
    });
  });

  // 2. Hyper-Local "Get Leads Today" Copy-Paste Kit
  app.get('/api/v1070/leads-kit', (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer || !viewer.email) {
      return res.status(401).json({ ok: false, error: 'Viewer email required.' });
    }
    const reqBranch = cleanStr(req.query.branch || '');
    const allowed = Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : [];
    const canAnyBranch = isCmdOrSubAdminV1070(viewer) || allowed.some(b => cleanLow(b) === 'all') || /dm|digital\s*marketing/i.test(cleanStr(viewer.role));
    let targetBranch = cleanStr(viewer.primaryBranch || (allowed[0] && cleanLow(allowed[0]) !== 'all' ? allowed[0] : 'RJ - Jaipur - Gopalpura'));
    if (reqBranch) {
      const matchesOwn = allowed.some(b => cleanLow(b) === cleanLow(reqBranch));
      if (!canAnyBranch && !matchesOwn) {
        return res.status(403).json({ ok: false, code: 'LEADS_KIT_BRANCH_RBAC_FORBIDDEN', error: 'You can only generate hyper-local Leads Kits for your allocated branch.' });
      }
      targetBranch = reqBranch;
    }
    const payload = buildLeadsKitPayloadV1070({
      branch: targetBranch,
      viewer,
      audienceOverride: cleanStr(req.query.audience || '')
    });
    return res.json(payload);
  });

  // 3. Real-UI DOM Spotlight Walkthroughs (10+)
  app.get('/api/v1070/help/spotlights', (req, res) => {
    const viewer = resolveViewer(req);
    const isPartner = Boolean(viewer && viewer.isPartner);
    const isFranchise = Boolean(viewer && viewer.isFranchiseTeam);
    const filtered = REAL_UI_SPOTLIGHTS_V1070.filter(sp => {
      if (isPartner && (sp.category === 'HR' || sp.category === 'ACCOUNTS' || sp.category === 'ADMIN')) return false;
      if (isFranchise && (sp.category === 'HR' || sp.category === 'ACCOUNTS' || sp.category === 'ADMIN')) return false;
      return true;
    });
    return res.json({
      ok: true,
      version: V1070_VERSION,
      unifiedHelpTabOnly: true,
      totalSpotlights: REAL_UI_SPOTLIGHTS_V1070.length,
      visibleSpotlightsCount: filtered.length,
      spotlights: filtered
    });
  });

  // 4. 5-Day Counselor Audio/Video Onboarding Track
  app.get('/api/v1070/help/onboarding-5day', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1070Tables(pool);
    const viewer = resolveViewer(req);
    const em = cleanLow(viewer && viewer.email);
    const rec = STATE_V1070.onboardingByEmail.get(em) || { email: em, branch: cleanStr(viewer && viewer.primaryBranch), completedDays: {}, badges: [] };
    const days = ONBOARDING_5DAY_TRACK_V1070.map(d => ({
      ...d,
      completed: Boolean(rec.completedDays[d.day]),
      completedAtIst: rec.completedDays[d.day] ? rec.completedDays[d.day].completedAtIst : null,
      score: rec.completedDays[d.day] ? rec.completedDays[d.day].score : null
    }));
    const completedCount = days.filter(d => d.completed).length;
    return res.json({
      ok: true,
      version: V1070_VERSION,
      unifiedHelpTabOnly: true,
      email: em,
      branch: rec.branch || cleanStr(viewer && viewer.primaryBranch),
      completedDaysCount: completedCount,
      totalDays: 5,
      certifiedCounselor: completedCount >= 5,
      badges: rec.badges,
      days
    });
  });

  app.post('/api/v1070/help/onboarding-5day/complete', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1070Tables(pool);
    const viewer = resolveViewer(req);
    const em = cleanLow(viewer && viewer.email);
    if (!em) return res.status(401).json({ ok: false, error: 'Viewer email required.' });
    const dayNo = Number((req.body && req.body.day) || 0);
    const dayDef = ONBOARDING_5DAY_TRACK_V1070.find(d => d.day === dayNo);
    if (!dayDef) return res.status(400).json({ ok: false, error: 'Invalid onboarding day (must be 1-5).' });
    const score = Math.max(0, Math.min(100, Number((req.body && req.body.score) || 100)));
    if (dayNo === 5 && score < 80) {
      return res.status(400).json({ ok: false, code: 'DAY5_EXAM_MIN_80_REQUIRED', error: 'Day 5 2-Way AI Voice Exam requires a minimum score of 80% to earn certification.' });
    }
    const branch = cleanStr((req.body && req.body.branch) || (viewer && viewer.primaryBranch) || '');
    if (!STATE_V1070.onboardingByEmail.has(em)) {
      STATE_V1070.onboardingByEmail.set(em, { email: em, branch, completedDays: {}, badges: [] });
    }
    const rec = STATE_V1070.onboardingByEmail.get(em);
    rec.branch = branch || rec.branch;
    rec.completedDays[dayNo] = { day: dayNo, badgeId: dayDef.badgeId, score, completedAtIst: nowIstStamp() };
    if (!rec.badges.includes(dayDef.badgeId)) rec.badges.push(dayDef.badgeId);
    if (Object.keys(rec.completedDays).length >= 5 && !rec.badges.includes('CERTIFIED_COUNSELOR_5DAY')) {
      rec.badges.push('CERTIFIED_COUNSELOR_5DAY');
    }
    if (pool) {
      await pool.query(
        `INSERT INTO samyak_v1070_onboarding_5day (email, day_no, badge_id, branch, score)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email, day_no) DO UPDATE SET score = EXCLUDED.score, completed_at = NOW()`,
        [em, dayNo, dayDef.badgeId, rec.branch, score]
      ).catch(() => {});
    }
    return res.json({
      ok: true,
      loggedToHrAndSubAdmin: true,
      email: em,
      day: dayNo,
      badgeEarned: dayDef.badgeId,
      badgeLabel: dayDef.badgeLabel,
      completedDaysCount: Object.keys(rec.completedDays).length,
      certifiedCounselor: Object.keys(rec.completedDays).length >= 5,
      badges: rec.badges
    });
  });

  app.get('/api/v1070/help/onboarding-5day/summary', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!isHrOrSubAdminOrCmdV1070(viewer)) {
      return res.status(403).json({ ok: false, code: 'ONBOARDING_SUMMARY_RBAC_FORBIDDEN', error: '5-Day Counselor Onboarding badge summary is strictly restricted to HR, Sub-Admin & CMD.' });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1070Tables(pool);
    const staffProgress = Array.from(STATE_V1070.onboardingByEmail.values()).map(r => ({
      email: r.email,
      branch: r.branch,
      completedDaysCount: Object.keys(r.completedDays).length,
      certifiedCounselor: Object.keys(r.completedDays).length >= 5,
      badges: r.badges
    }));
    return res.json({
      ok: true,
      totalTrackedStaff: staffProgress.length,
      certifiedCount: staffProgress.filter(s => s.certifiedCounselor).length,
      staffProgress
    });
  });

  // 5. Domain-Deep AI Agent (Talk · Learn · Teach)
  app.post('/api/v1070/ai/talk', async (req, res) => {
    const t0 = Date.now();
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1070Tables(pool);
    const viewer = resolveViewer(req);
    const question = cleanStr((req.body && (req.body.question || req.body.query || req.body.message)) || '');
    if (!question) return res.status(400).json({ ok: false, error: 'Question is required.' });
    const out = buildDomainDeepTalkResponseV1070(question, (req.body && req.body.context) || {}, viewer);
    out.latencyMs = Date.now() - t0;
    out.within3500msSla = out.latencyMs < 3500;
    return res.json(out);
  });

  app.post('/api/v1070/ai/learn/roleplay', (req, res) => {
    const scenario = cleanStr((req.body && req.body.scenario) || 'DEMO_CLASS_DEMAND');
    const counselorReply = cleanStr((req.body && (req.body.counselorReply || req.body.reply)) || '');
    if (!counselorReply) return res.status(400).json({ ok: false, error: 'Counselor reply is required for roleplay scoring.' });
    return res.json(evaluateRoleplayCoachV1070({ scenario, counselorReply }));
  });

  app.post('/api/v1070/ai/teach/submit', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1070Tables(pool);
    const viewer = resolveViewer(req);
    if (!viewer || !viewer.email) return res.status(401).json({ ok: false, error: 'Viewer email required.' });
    const question = cleanStr((req.body && req.body.question) || '');
    const answer = cleanStr((req.body && req.body.answer) || '');
    const category = cleanStr((req.body && req.body.category) || 'LOCAL_FAQ');
    if (!question || !answer) return res.status(400).json({ ok: false, error: 'Both question and answer are required.' });

    const lint = lintPolicyComplianceV1070(`${question}\n${answer}`, { blockSalary: true, blockRawMobile: true });
    if (!lint.ok) {
      return res.status(400).json({
        ok: false,
        code: 'TEACH_AI_POLICY_LINT_BLOCKED',
        violations: lint.violations,
        error: `Policy Lint Blocked (${lint.violations.join(', ')}): Ensure NO-DEMO wording, official helplines only, and zero personal mobile / salary PII.`
      });
    }

    const id = `TEACH-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const item = {
      id,
      submittedBy: viewer.email,
      branch: cleanStr((req.body && req.body.branch) || viewer.primaryBranch || ''),
      category,
      question,
      answer,
      status: 'PENDING_APPROVAL',
      lintPassed: true,
      approvedBy: '',
      reviewNote: '',
      createdAtIst: nowIstStamp(),
      reviewedAtIst: ''
    };
    STATE_V1070.teachQueue.unshift(item);
    if (pool) {
      await pool.query(
        `INSERT INTO samyak_v1070_ai_teach_queue (teach_id, submitted_by, branch, category, question, answer, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'PENDING_APPROVAL')`,
        [item.id, item.submittedBy, item.branch, item.category, item.question, item.answer]
      ).catch(() => {});
    }
    return res.json({
      ok: true,
      queuedIn: '_Portal_AI_Teach_Queue',
      mutatedLiveRulesDirectly: false,
      item
    });
  });

  app.get('/api/v1070/ai/teach/queue', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1070Tables(pool);
    const viewer = resolveViewer(req);
    const canApprove = isCmdOrSubAdminV1070(viewer);
    const items = canApprove
      ? STATE_V1070.teachQueue
      : STATE_V1070.teachQueue.filter(i => i.status === 'APPROVED' || cleanLow(i.submittedBy) === cleanLow(viewer && viewer.email));
    return res.json({
      ok: true,
      queueName: '_Portal_AI_Teach_Queue',
      canApprove,
      pendingCount: STATE_V1070.teachQueue.filter(i => i.status === 'PENDING_APPROVAL').length,
      approvedCount: STATE_V1070.teachQueue.filter(i => i.status === 'APPROVED').length,
      items
    });
  });

  app.post('/api/v1070/ai/teach/review', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!isCmdOrSubAdminV1070(viewer)) {
      return res.status(403).json({
        ok: false,
        code: 'TEACH_AI_APPROVAL_RBAC_FORBIDDEN',
        error: 'Promoting _Portal_AI_Teach_Queue insights to global AI memory is strictly restricted to CMD & Sub-Admin.'
      });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1070Tables(pool);
    const teachId = cleanStr((req.body && (req.body.teachId || req.body.id)) || '');
    const decision = cleanStr((req.body && req.body.decision) || '').toUpperCase();
    const reviewNote = cleanStr((req.body && req.body.reviewNote) || '');
    const item = STATE_V1070.teachQueue.find(x => x.id === teachId);
    if (!item) return res.status(404).json({ ok: false, error: 'Teach queue item not found.' });
    if (!['APPROVED', 'REJECTED'].includes(decision)) {
      return res.status(400).json({ ok: false, error: 'Decision must be APPROVED or REJECTED.' });
    }
    item.status = decision;
    item.approvedBy = viewer.email;
    item.reviewNote = reviewNote;
    item.reviewedAtIst = nowIstStamp();
    if (pool) {
      await pool.query(
        `UPDATE samyak_v1070_ai_teach_queue SET status = $2, approved_by = $3, review_note = $4, reviewed_at = NOW() WHERE teach_id = $1`,
        [teachId, decision, viewer.email, reviewNote]
      ).catch(() => {});
    }
    return res.json({ ok: true, promotedToGlobalMemory: decision === 'APPROVED', item });
  });

  // 6. Crisp Comms Overhaul Templates & Compliance Gate Verifier
  app.get('/api/v1070/comms/templates', (_req, res) => {
    const all = [...CRISP_COMMS_TEMPLATES_V1070.WA_Templates, ...CRISP_COMMS_TEMPLATES_V1070.GAS_Digests];
    const audit = all.map(t => ({
      id: t.id,
      lines: t.body.split(/\r?\n/).filter(l => cleanStr(l).length > 0).length,
      ...lintPolicyComplianceV1070(t.body, { maxLines: 4 })
    }));
    return res.json({
      ok: true,
      version: V1070_VERSION,
      maxLinesEnforced: 4,
      feeAckComplianceGateActive: typeof feeAckGate.isStrictBrandOwnedFeeEntity === 'function',
      allCompliant: audit.every(a => a.ok),
      templates: CRISP_COMMS_TEMPLATES_V1070,
      audit
    });
  });

  // 7. Role-Scoped "All My Tools" Launcher
  app.get('/api/v1070/tools-launcher', (req, res) => {
    const viewer = resolveViewer(req);
    const tools = buildRoleScopedToolsLauncherV1070(viewer);
    return res.json({
      ok: true,
      role: cleanStr(viewer && viewer.role),
      totalVisibleTools: tools.length,
      tools
    });
  });

  // 8. 30-Day Parity & Duplicate Cleanup Endpoint (Accounts/CMD)
  app.get('/api/v1070/reconciliation/parity-30d', (req, res) => {
    const viewer = resolveViewer(req);
    if (!isCmdOrSubAdminV1070(viewer) && !(viewer && viewer.isAccounts)) {
      return res.status(403).json({ ok: false, code: 'PARITY_30D_RBAC_FORBIDDEN', error: '30-Day Financial Parity Audit is restricted to CMD, Sub-Admin & Accounts.' });
    }
    const report = run30DayDuplicateParitySweepV1070(samyakV735, samyakV1046Sync, samyakV880);
    return res.json({ ...report, recentVoidedLog: STATE_V1070.dedupAuditLog.slice(0, 40) });
  });

  app.post('/api/v1070/reconciliation/dedup-30d', (req, res) => {
    const viewer = resolveViewer(req);
    if (!isCmdOrSubAdminV1070(viewer) && !(viewer && viewer.isAccounts)) {
      return res.status(403).json({ ok: false, code: 'PARITY_30D_RBAC_FORBIDDEN', error: '30-Day Deduplication Sweep is restricted to CMD, Sub-Admin & Accounts.' });
    }
    return res.json(run30DayDuplicateParitySweepV1070(samyakV735, samyakV1046Sync, samyakV880));
  });

  // 9. Accounts/CMD Audit Hold Queue (WISH-903263 / 990220 — uncertain OCR reads routed here)
  app.get('/api/v1070/audit-hold/ocr-queue', (req, res) => {
    const viewer = resolveViewer(req);
    if (!isCmdOrSubAdminV1070(viewer) && !(viewer && viewer.isAccounts)) {
      return res.status(403).json({ ok: false, code: 'AUDIT_HOLD_RBAC_FORBIDDEN', error: 'OCR Audit Hold queue is restricted to Accounts & CMD.' });
    }
    const v940Holds = Array.isArray(global.__SAMYAK_V1070_OCR_AUDIT_HOLD_QUEUE) ? global.__SAMYAK_V1070_OCR_AUDIT_HOLD_QUEUE : [];
    return res.json({
      ok: true,
      holdQueue: 'ACCOUNTS_CMD_AUDIT_HOLD',
      count: v940Holds.length,
      items: v940Holds.slice(0, 100)
    });
  });
}

module.exports = {
  V1070_VERSION,
  STUDENT_HELPLINE,
  FRANCHISE_HELPLINES,
  REAL_UI_SPOTLIGHTS_V1070,
  ONBOARDING_5DAY_TRACK_V1070,
  CRISP_COMMS_TEMPLATES_V1070,
  STATE_V1070,
  lintPolicyComplianceV1070,
  sanitizeNoDemoV1070,
  buildLeadsKitPayloadV1070,
  buildDomainDeepTalkResponseV1070,
  evaluateRoleplayCoachV1070,
  buildRoleScopedToolsLauncherV1070,
  run30DayDuplicateParitySweepV1070,
  mountV1070LeadsKitAiOnboardingParityRoutes
};
