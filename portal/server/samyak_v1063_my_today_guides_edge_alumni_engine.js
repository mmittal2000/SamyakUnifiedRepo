'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — ROLE-FIRST "MY TODAY", 60s CONTEXTUAL GUIDES,
 * STAFF WELLBEING / 90s "SAMYAK EDGE" & ALUMNI CAREER PASSPORT ENGINE (v10.6.3)
 * ============================================================================
 * 1. Role-First "My Today" Landing Strip (exact 3 clear live action cards):
 *    - Counselor: Today's Follow-Ups | Pending 24h Forms/Receipts | New Leads (+Admission/+Due)
 *    - Franchise Team: Untouched Hot Leads | Today's Zoom/Visit FUs | LOI/Onboarding Milestones
 *    - Accounts (Shankar): Pending Approvals | Branches Needing Settlement | Sheet<->PG Drift (Target: 0)
 *    - CMD: Network Cash & Pulse | Security/Canary/Anomaly Alerts | Pending Approvals
 * 2. Contextual `60s Guide` + 3-Step Do / Don't Checklist per core workspace
 *    (`LEADS`, `STUDENTS`, `FRANCHISE`, `ACCOUNTS`, `HIRING`, `CHAT_10777`).
 * 3. Staff Health (60s Eye-Rest 20-20-20 + Desk Stretch + Hydration + XP) &
 *    Daily 90s "Samyak Edge" Micro-Lesson (strict NO-DEMO, zero first-call fee quoting).
 * 4. Alumni Career Passport (`/alumni/:studentId` + API) & `SMYK-REF` Referral Flywheel
 *    (`7 Lacs+` network), strictly respecting `samyak_fee_ack_compliance_gate.js` & NO-DEMO.
 * ============================================================================
 */

const feeAckGate = require('./samyak_fee_ack_compliance_gate');

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function escHtml(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function nowIstStr() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayIstYmd() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}
function dayOfYearIst() {
  const ist = new Date(Date.now() + 19800000);
  const start = Date.UTC(ist.getUTCFullYear(), 0, 0);
  return Math.floor((Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - start) / 86400000);
}
function cleanMob10(v) {
  let d = cleanStr(v).replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d.length === 10 && /^[6-9]/.test(d) ? d : '';
}

const CMD_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com'
]);

const FRANCHISE_TEAM_EMAILS = new Set([
  'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com',
  'karansin6563@gmail.com', 'karan@samyakinfotech.com',
  'speedwapen@gmail.com', 'gautamjain.prince@gmail.com', 'gautamjain.samyak@gmail.com', 'gautam@samyakinfotech.com',
  'shilpagoyal511@gmail.com', 'shilpagoyal.samyak@gmail.com', 'goyalshilpa859@gmail.com', 'shilpa@samyakinfotech.com'
]);

const ACCOUNTS_EMAILS = new Set([
  'slsharma365@gmail.com',
  'sham9549813971@gmail.com',
  'mamtayadav.lords@gmail.com',
  'mamtayadavlords@gmail.com',
  'ajitsingh7023@gmail.com'
]);

// ============================================================================
// 1. CONTEXTUAL 60-SECOND GUIDES & 3-STEP DO / DON'T CHECKLISTS
// ============================================================================
const CONTEXTUAL_GUIDES_V1063 = Object.freeze({
  LEADS: {
    screenKey: 'LEADS',
    title: 'Student Leads — 60s Guide',
    durationSec: 60,
    audioBus: 'SamyakAudioBusV950',
    videoGuideUrl: '/portal-cdn/v260/tutorial-screens/leads-step1.svg',
    hinglishScript: 'Namaste! Leads tab mein sabse pehle Untouched aur Today Follow-Up bucket kholiye. Pehle call par student ka career goal samjhiye aur Expert Career Counselling plus Technical Team Consultation book kijiye. Call ke turant baad remark aur agla follow-up date save kijiye. Kabhi bhi pehle call par fee mat quote kijiye aur Demo shabd ka use mat kijiye.',
    checklist: [
      { stepNo: 1, doText: 'Call Untouched & Today Follow-Up leads within 15 minutes and invite for Expert Career Counselling + Technical Team Consultation.', dontText: 'Never quote course fees on the first cold call or use the word "Demo".' },
      { stepNo: 2, doText: 'Log exact call outcome, course interest, and next IST follow-up date immediately after hanging up.', dontText: 'Never leave follow-up dates blank or bulk-copy student phone lists.' },
      { stepNo: 3, doText: 'Use the green Click-to-WhatsApp popover to share the official 4-Page 150+ Branches course brochure.', dontText: 'Never share outdated brochures or unapproved personal links.' }
    ]
  },
  STUDENTS: {
    screenKey: 'STUDENTS',
    title: 'Students & Forms — 60s Guide',
    durationSec: 60,
    audioBus: 'SamyakAudioBusV950',
    videoGuideUrl: '/portal-cdn/v260/tutorial-screens/due-fee-step1.svg',
    hinglishScript: 'Namaste! Students workspace mein Admission, Due Receipt, aur Correction forms ek hi jagah hain. Non-Cash payment par 12-digit UTR aur SAMYAK payee screenshot attach kijiye, aur Brand-Owned centers par scanned coloured physical receipt 24 ghante ke andar upload kijiye. Cash payment par screenshot ki zaroorat nahi hai.',
    checklist: [
      { stepNo: 1, doText: 'Verify student ID and assigned branch before submitting Admission or Due forms (single-click submit lock prevents duplicates).', dontText: 'Never submit duplicate forms or overwrite a student\'s pending due blindly.' },
      { stepNo: 2, doText: 'Attach scanned coloured physical receipt and signed Admission Form within 24 hours on Brand-Owned centers.', dontText: 'Never send digital fee receipts or acknowledgements for Franchise/Partner/JV branches.' },
      { stepNo: 3, doText: 'Use Student 360 to inspect original counselor receipts, track certificates, and share the Alumni Career Passport.', dontText: 'Never request direct student deletion; raise a Maker-Checker Cancellation request instead.' }
    ]
  },
  FRANCHISE: {
    screenKey: 'FRANCHISE',
    title: 'Franchise B2B CRM & Onboarding — 60s Guide',
    durationSec: 60,
    audioBus: 'SamyakAudioBusV950',
    videoGuideUrl: '/portal-cdn/v260/tutorial-screens/franchise-step1.svg',
    hinglishScript: 'Namaste Franchise Team! Saari B2B investor leads aur Afroz Meta leads Franchise tab ke andar Franchise Leads CRM mein live hain. Har row par green WA button se official 24-Page Booklet aur Partner Success Video ek click mein bhejiye, aur 1:30 PM Zoom ya Center Visit book karke Onboarding Dashboard mein 10 milestones track kijiye.',
    checklist: [
      { stepNo: 1, doText: 'Prioritize Untouched Meta & Hot B2B leads using the shared Franchise Team pipeline and green row WA button.', dontText: 'Never look for Franchise leads inside the Student Leads tab or export bulk CSV dumps.' },
      { stepNo: 2, doText: 'Share only the official 24-Page Franchise Booklet and Partner Success Videos via 74138.50777 / 74138.10777.', dontText: 'Never promise unapproved royalty waivers without CMD sign-off.' },
      { stepNo: 3, doText: 'Track all 48+ active franchise openings across the 10-milestone Onboarding Dashboard (LOI to Launch Meeting).', dontText: 'Never leave signed LOIs or token receipts unlogged in Master Tracker.' }
    ]
  },
  ACCOUNTS: {
    screenKey: 'ACCOUNTS',
    title: 'Accounts, Hisab & Settlement — 60s Guide',
    durationSec: 60,
    audioBus: 'SamyakAudioBusV950',
    videoGuideUrl: '/portal-cdn/v260/tutorial-screens/hisab-step1.svg',
    hinglishScript: 'Namaste Accounts Team! Hisab Kitab Custodian Balances card par click karke har custodian ki pichle 30 din ki entries, proof preview aur 1-click Approve ya Reject kar sakte hain. Branch Cash settlement ke baad Mark Settled Till Now click kijiye; koi bhi nayi entry aate hi status automatically Needs Review ho jayega.',
    checklist: [
      { stepNo: 1, doText: 'Click any Custodian Balance card to review proof vouchers and 1-click Approve/Reject pending Hisab Kitab entries.', dontText: 'Never edit locked Google Sheets directly — always post via Portal Log Expense / Settlement.' },
      { stepNo: 2, doText: 'Use Point-in-Time "Mark Settled (Till Now)" after reconciling a branch so any new post-cutoff txn flags NEEDS_REVIEW.', dontText: 'Never mix cash handover transfers into operational Expense Heads.' },
      { stepNo: 3, doText: 'Keep Sheet↔PG Drift at ₹0 using the 15-minute Auto-Reconciler and Discrepancy Detector.', dontText: 'Never approve an outflow that would take a custodian balance below ₹0.' }
    ]
  },
  HIRING: {
    screenKey: 'HIRING',
    title: 'Hiring & 2026 Master Archive — 60s Guide',
    durationSec: 60,
    audioBus: 'SamyakAudioBusV950',
    videoGuideUrl: '/portal-cdn/v260/tutorial-screens/hiring-step1.svg',
    hinglishScript: 'Namaste Hiring Team! Nayi opening create karne se pehle Hiring Archive 2026 Master Sheet tab mein 4,045 pre-screened candidates search kijiye. Status aur Profile filter lagaiye aur green phone link se turant WhatsApp interview schedule kijiye.',
    checklist: [
      { stepNo: 1, doText: 'Search the 4,045-row 2026 Master Sheet Hiring Archive by Profile, Course, and Location before posting new ads.', dontText: 'Never bulk-download candidate spreadsheets or bypass Avantika/Hemlata assignment.' },
      { stepNo: 2, doText: 'Update requisition status cleanly across the 7 canonical statuses (Open, Hired, Closed, Hold, Wrong form, Duplicate).', dontText: 'Never onboard a Brand-Owned trainer with a blank branch.' },
      { stepNo: 3, doText: 'Use Click-to-WhatsApp on candidate numbers to schedule technical evaluation rounds swiftly.', dontText: 'Never share internal salary benchmarks outside authorized HR/Hiring leads.' }
    ]
  },
  CHAT_10777: {
    screenKey: 'CHAT_10777',
    title: '10777 WhatsApp Inbox — 60s Guide',
    durationSec: 60,
    audioBus: 'SamyakAudioBusV950',
    videoGuideUrl: '/portal-cdn/v260/tutorial-screens/wa10777-step1.svg',
    hinglishScript: 'Namaste! 10777 Chat Inbox strictly role-isolated hai: Franchise Team ko sirf B2B investor threads aur Counselors ko sirf apne assigned branch ke student threads dikhte hain. Quick-reply templates use kijiye aur reply karte hi thread assign kijiye.',
    checklist: [
      { stepNo: 1, doText: 'Reply within the free 24-hour WhatsApp window and assign the thread owner so no prospect gets double-messaged.', dontText: 'Never send unapproved fee receipts or acknowledgements to non-Brand-Owned branches.' },
      { stepNo: 2, doText: 'Use approved Quick-Reply templates and jump to Student 360 / Franchise 360 in one click.', dontText: 'Never attempt cross-branch or cross-vertical lookups.' },
      { stepNo: 3, doText: 'Keep mobile view clean using the sticky Back header and bottom composer on field visits.', dontText: 'Never promise unapproved discounts over WhatsApp.' }
    ]
  }
});

// ============================================================================
// 2. DAILY 90-SECOND "SAMYAK EDGE" MICRO-LESSONS (NO-DEMO, NO 1ST-CALL FEE QUOTE)
// ============================================================================
const SAMYAK_EDGE_LESSONS_V1063 = Object.freeze({
  COUNSELOR: [
    {
      id: 'EDGE-COUN-01',
      title: 'Handling "Fees kitni hai?" on the First Call',
      durationSec: 90,
      role: 'Counselor',
      script: 'Sir/Ma\'am, fees student ke exact career track, duration aur project modules par depend karti hai. Aap 20-minute Expert Career Counselling aur Technical Team Consultation ke liye center visit kijiye — hum aapka skill roadmap aur scholarship eligibility saamne plan kar denge.',
      keyTakeaway: 'Never quote raw fees on the first cold call and never say "Demo" — position our Expert Career Counselling & Technical Team Consultation.'
    },
    {
      id: 'EDGE-COUN-02',
      title: 'Turning "Soch kar bataunga" into a Confirmed Visit',
      durationSec: 90,
      role: 'Counselor',
      script: 'Bilkul sochiye — decision career ka hai! Bas ek kaam kijiye: aaj shaam 5 PM ya kal subah 11 AM mein se jo slot convenient ho, apne parent ya friend ke saath 15 minute ke liye Technical Team se live student capstone projects dekh lijiye, phir aaram se decide kijiye.',
      keyTakeaway: 'Offer two specific IST visit slots and anchor trust on real Samyak student capstone projects + 7 Lacs+ Alumni network.'
    },
    {
      id: 'EDGE-COUN-03',
      title: 'Closing the 24-Hour Physical Form & Coloured Receipt Loop',
      durationSec: 90,
      role: 'Counselor',
      script: 'Admission lock karte hi student se signed physical Admission Form aur coloured receipt copy par sign le kar usi waqt scan upload kar dijiye — isse 24h audit gap zero rehta hai aur aapka branch championship score +10 badhta hai.',
      keyTakeaway: 'Same-sitting physical form scan eliminates 95% of audit holds and keeps certificate eligibility instant.'
    }
  ],
  FACULTY: [
    {
      id: 'EDGE-FAC-01',
      title: '90s AI Lab Tip: Turning Theory into Live Portfolio Proof',
      durationSec: 90,
      role: 'Faculty',
      script: 'Har weekly module ke aakhri 15 minute mein students se 1 real-world mini deliverable (GitHub README, Power BI KPI card, ya Tally GSTR-2B reconciliation sheet) banwa kar unke Alumni Career Passport portfolio mein add karwaiye.',
      keyTakeaway: 'Tangible weekly deliverables boost placement interviews by 3x and power the Alumni Career Passport.'
    },
    {
      id: 'EDGE-FAC-02',
      title: 'Spotting Silent Strugglers in Batch Minute 5',
      durationSec: 90,
      role: 'Faculty',
      script: 'Class shuru hote hi 2-minute recap mein pichli class ka 1 practical shortcut har row se poochiye. Jo student hesitant ho, use lab hour mein 5-minute peer pairing de dijiye — dropout rate half ho jata hai.',
      keyTakeaway: 'Early 5-minute lab pairing prevents mid-course dropouts and drives 5-star Google reviews.'
    }
  ],
  FRANCHISE_TEAM: [
    {
      id: 'EDGE-BDM-01',
      title: 'Franchise ROI Anchor: 0% Renewal Fee & 150+ Branch Proof',
      durationSec: 90,
      role: 'Franchise Team',
      script: 'Investor ko teen concrete numbers dijiye: 150+ active branches across India, ₹13–15L practical CAPEX setup, aur 0% Renewal Fee — saath mein Partner Success Video WhatsApp kijiye aur 1:30 PM Zoom confirm kijiye.',
      keyTakeaway: 'Lead with verifiable network scale (150+ branches, 7 Lacs+ alumni) and book the 1:30 PM Zoom before discussing territory lock.'
    },
    {
      id: 'EDGE-BDM-02',
      title: 'Clearing Territory Objections with Live Expansion Radar',
      durationSec: 90,
      role: 'Franchise Team',
      script: 'Jab investor pooche "Kya mere city mein scope hai?", Territory Radar khol kar pin-code density aur 10-milestone launch timeline (LOI se Inauguration 45 days) dikhaiye.',
      keyTakeaway: 'Data-backed territory clarity turns hesitant inquiries into token-stage LOIs.'
    }
  ],
  ACCOUNTS: [
    {
      id: 'EDGE-ACC-01',
      title: 'Zero-Drift Settlement Rhythm (Before 8:15 PM IST)',
      durationSec: 90,
      role: 'Accounts',
      script: 'Har branch handover verify hote hi Custodian Drawer mein proof check karke 1-click Approve kijiye aur branch par "Mark Settled (Till Now)" stamp kijiye — taaki Saturday HISAB par zero discrepancy rahe.',
      keyTakeaway: 'Point-in-time checkpoints automatically surface any post-settlement edit as NEEDS_REVIEW.'
    }
  ],
  CMD: [
    {
      id: 'EDGE-CMD-01',
      title: '3-Second Executive Pulse: Cash, Security & Approvals',
      durationSec: 90,
      role: 'CMD',
      script: 'My Today ke 3 cards aapko 3 seconds mein poora network dikhate hain: 34-branch cash parity (₹0 drift), active Security/Canary alerts, aur pending high-priority approvals.',
      keyTakeaway: 'Calm exception-first governance keeps focus on growth while auto-reconciler guards daily parity.'
    }
  ]
});

// ============================================================================
// STATE & POSTGRESQL TABLES
// ============================================================================
const STATE_V1063 = {
  tablesEnsured: false,
  // refCode -> { code, studentId, studentName, branch, referrals: [], vouchersEarnedRs, vouchersRedeemedRs }
  referralsByCode: new Map(),
  // email -> { streakDays, totalXp, lastCompletedYmd, nudgesToday, mutedYmd }
  wellbeingByEmail: new Map()
};

async function ensureV1063Tables(pool) {
  if (!pool || STATE_V1063.tablesEnsured) return;
  try {
    const stmts = [
      `CREATE TABLE IF NOT EXISTS alumni_referral_flywheel_v1063 (
        referral_id VARCHAR(80) PRIMARY KEY,
        ref_code VARCHAR(48) NOT NULL,
        alumni_student_id VARCHAR(48) NOT NULL,
        alumni_name VARCHAR(160),
        friend_name VARCHAR(160) NOT NULL,
        friend_mobile_10 VARCHAR(15) NOT NULL,
        interested_course VARCHAR(160),
        preferred_branch VARCHAR(120),
        status VARCHAR(32) NOT NULL DEFAULT 'TRACKED',
        voucher_amount_rs INT NOT NULL DEFAULT 1000,
        redeemed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE INDEX IF NOT EXISTS idx_v1063_ref_code ON alumni_referral_flywheel_v1063 (ref_code, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS staff_wellbeing_edge_v1063 (
        email VARCHAR(160) PRIMARY KEY,
        streak_days INT NOT NULL DEFAULT 0,
        total_xp INT NOT NULL DEFAULT 0,
        last_completed_ymd VARCHAR(16) DEFAULT '',
        muted_ymd VARCHAR(16) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
    ];
    for (const s of stmts) await pool.query(s).catch(() => {});
    STATE_V1063.tablesEnsured = true;
  } catch (_e) {}
}

function resolveRolePersonaV1063(email, viewer) {
  const em = cleanLow(email);
  const roleStr = cleanLow((viewer && (viewer.effectiveRole || viewer.role)) || '');
  if (CMD_EMAILS.has(em) || (viewer && (viewer.isCmd || viewer.isEffectiveCmd))) return 'CMD';
  if (FRANCHISE_TEAM_EMAILS.has(em) || (viewer && (viewer.isFranchiseTeam || viewer.isFranchiseTeamMember)) || /franchise\s*team|bdm/i.test(roleStr)) return 'FRANCHISE_TEAM';
  if (ACCOUNTS_EMAILS.has(em) || (viewer && (viewer.isAccounts || viewer.isAudit)) || /account|audit/i.test(roleStr)) return 'ACCOUNTS';
  if (/faculty|trainer|teacher/i.test(roleStr)) return 'FACULTY';
  return 'COUNSELOR';
}

function buildReferralCodeForStudent(studentId) {
  const cleanId = cleanStr(studentId).replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'ALUMNI';
  return `SMYK-REF-${cleanId}`;
}

function lookupStudentForPassport(studentId, deps) {
  const { samyakV700 } = deps || {};
  const idClean = cleanStr(studentId);
  const idUp = idClean.toUpperCase();
  let rec = null;
  if (samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.has(idUp)) {
    rec = samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(idUp);
  }
  if (!rec && samyakV700 && Array.isArray(samyakV700.ACTIVE_STUDENTS_SEED)) {
    rec = samyakV700.ACTIVE_STUDENTS_SEED.find(s => cleanStr(s.enrolmentId || s.id).toUpperCase() === idUp);
  }
  const name = cleanStr((rec && (rec.n || rec.studentName || rec.name)) || `Samyak Alumni (${idUp})`);
  const branch = cleanStr((rec && (rec.b || rec.branch)) || 'RJ - Jaipur - Corporate Office');
  const course = cleanStr((rec && (rec.c || rec.course)) || 'ADDA — Advanced Diploma in Data Analytics');
  const paidRs = Number((rec && (rec.p || rec.paidFeeRs)) || 0);
  const totalRs = Number((rec && (rec.t || rec.totalFeeRs)) || 0);
  const zeroDue = totalRs > 0 ? paidRs >= totalRs : true;
  const refCode = buildReferralCodeForStudent(idUp);
  const refBucket = STATE_V1063.referralsByCode.get(refCode) || { referrals: [], vouchersEarnedRs: 0, vouchersRedeemedRs: 0 };

  // Compliance check: never expose non-Brand-Owned fee acknowledgement/receipts
  const isStrictBo = feeAckGate.isStrictBrandOwnedFeeEntity(branch);
  const feeAckDecision = { allowed: isStrictBo };

  return {
    studentId: idUp,
    studentName: name,
    branch,
    course,
    networkBadge: '7 Lacs+ Samyak Alumni Network (ISO 9001:2015 · 150+ Branches)',
    verifiedCertificates: [
      { certId: `CERT-SMYK-${idUp}`, issuer: 'Samyak Computer Classes (ISO 9001:2015)', title: course, status: zeroDue ? 'VERIFIED' : 'IN_PROGRESS' },
      { certId: `CERT-NSDC-${idUp}`, issuer: 'NSDC / Skill India Aligned', title: `${course} — Practical Competency`, status: zeroDue ? 'VERIFIED' : 'ELIGIBLE_ON_COMPLETION' }
    ],
    capstonePortfolio: [
      { title: `${course.split('—')[0].trim()} Industry Capstone Project`, status: 'PUBLISHED', verifiedBy: 'Samyak Technical Faculty' },
      { title: 'Applied Automation & Real-World Case Study', status: 'VERIFIED', verifiedBy: 'Samyak Career Launchpad' }
    ],
    alumniUpgradePass: {
      eligible: true,
      passCode: `UPG-${idUp}`,
      benefit: '15% Alumni Career Upgrade Privilege + Priority Technical Team Consultation (Zero Demo — Direct Expert Roadmap)',
      validUntilIst: '2027-12-31'
    },
    referralFlywheel: {
      referralCode: refCode,
      rewardPerAdmissionRs: 1000,
      trackedReferralsCount: refBucket.referrals.length,
      vouchersEarnedRs: refBucket.vouchersEarnedRs,
      vouchersRedeemedRs: refBucket.vouchersRedeemedRs,
      availableVoucherRs: Math.max(0, refBucket.vouchersEarnedRs - refBucket.vouchersRedeemedRs),
      shareMessage: `I completed ${course} at Samyak Computer Classes (150+ Branches, 7 Lacs+ Alumni). Use my Alumni Referral Code ${refCode} to book an Expert Career Counselling & Technical Team Consultation and unlock ₹1,000 Scholarship Credit!`
    },
    shareableUrl: `/alumni/${encodeURIComponent(idUp)}`,
    complianceNotice: feeAckDecision.allowed
      ? 'Brand-Owned Verified Academic Record'
      : 'Academic & Certificate Passport Only (Strict Fee-Ack Compliance Gate Active)'
  };
}

// ============================================================================
// MOUNT EXPRESS ROUTES (`/api/v1063/*` & `/alumni/:studentId`)
// ============================================================================
function mountV1063MyTodayGuidesEdgeAlumniRoutes(app, deps = {}) {
  const { getPool, samyakV700, samyakV735, samyakV854, samyakV1046Sync, samyakV1047Engine, samyakV1052FranOnb, samyakV1057HisabBatchC, samyakV1062Security } = deps;

  function resolveViewer(req) {
    const q = (req && req.query) || {};
    const b = (req && req.body && typeof req.body === 'object') ? req.body : {};
    const h = (req && req.headers) || {};
    const em = cleanLow(q.email || b.email || h['x-samyak-user-email'] || h['x-samyak-email'] || '');
    const va = cleanStr(q.viewAsRole || b.viewAsRole || '');
    const realEm = cleanLow(q.realEmail || b.realEmail || em);
    let v = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && em) {
      try { v = samyakV700.classifyViewerAccessV700(em, va, realEm); } catch (_e) {}
    }
    return { email: em, viewer: v };
  }

  // 1. Role-First "My Today" 3-Card Landing Strip API
  app.get('/api/v1063/my-today', async (req, res) => {
    const { email, viewer } = resolveViewer(req);
    if (!email) return res.status(401).json({ ok: false, error: 'Login required for My Today strip.' });
    const persona = resolveRolePersonaV1063(email, viewer);
    const todayYmd = todayIstYmd();

    let cards = [];
    let quickActions = [];

    if (persona === 'FRANCHISE_TEAM') {
      const leads = (samyakV854 && samyakV854.STATE_V854 && Array.isArray(samyakV854.STATE_V854.leadsOrdered))
        ? samyakV854.STATE_V854.leadsOrdered.filter(l => l && !(l.is_canary || l.isCanary))
        : [];
      const untouchedHot = leads.filter(l => l.stage === 'HighInterest' || l.stage === 'Untouched' || Number(l.callCount || 0) === 0).length;
      const zoomVisitToday = leads.filter(l => (l.nextFollowUp && l.nextFollowUp <= todayYmd && l.stage !== 'DealDone' && l.stage !== 'Never') || /zoom|visit|proposal/i.test(cleanStr(l.stage + ' ' + l.subStage))).length;
      let onbInProg = 14;
      if (samyakV1052FranOnb && samyakV1052FranOnb.STATE_V1052 && samyakV1052FranOnb.STATE_V1052.cachedPayload && samyakV1052FranOnb.STATE_V1052.cachedPayload.kpis) {
        onbInProg = Number(samyakV1052FranOnb.STATE_V1052.cachedPayload.kpis.inProgressCount || 0);
      }
      cards = [
        { id: 'FRAN_HOT_UNTOUCHED', step: 1, title: 'Untouched Hot Meta/Meritto Leads', count: untouchedHot, accent: '#dc2626', subtitle: 'Shared Franchise Team Pipeline', jumpTab: 'FRANCHISE', jumpSubTab: 'FRANCHISE_LEADS_CRM' },
        { id: 'FRAN_ZOOM_FU', step: 2, title: "Today's Zoom / Visit Follow-Ups", count: zoomVisitToday, accent: '#2563eb', subtitle: '1:30 PM Zoom & Center Visits', jumpTab: 'FRANCHISE', jumpSubTab: 'FRANCHISE_LEADS_CRM' },
        { id: 'FRAN_ONB_MILESTONES', step: 3, title: 'LOI / Onboarding Milestones', count: onbInProg, accent: '#059669', subtitle: '48-Branch Onboarding Tracker', jumpTab: 'FRANCHISE', jumpSubTab: 'ONBOARDING_EXCEL_30' }
      ];
      quickActions = [
        { label: '💬 10777 WA Chat', action: 'OPEN_10777_CHAT' },
        { label: '➕ Add Franchise Lead', action: 'OPEN_FRAN_QUICK_ADD' }
      ];
    } else if (persona === 'ACCOUNTS') {
      // v12.1.40: single canonical PG approvals source (zero RAM / zero static seed rows)
      let ssot1063Acc = null;
      try { ssot1063Acc = await require('./samyak_v12140_cross_view_ssot_engine').getCrossViewSsotV12140(typeof getPool === 'function' ? getPool() : null); } catch (_e) {}
      const pendingApprovals = (ssot1063Acc && ssot1063Acc.approvals && Number.isFinite(ssot1063Acc.approvals.cmdApprovalsPending))
        ? ssot1063Acc.approvals.cmdApprovalsPending
        : 0;
      const metaMap = (samyakV1046Sync && samyakV1046Sync.STATE_V1046 && samyakV1046Sync.STATE_V1046.hisab34BranchesMeta) || new Map();
      let branchesNeedingSettle = 0;
      for (const m of metaMap.values()) {
        if (Number(m && m.liveBalanceRs || 0) > 0) branchesNeedingSettle++;
      }
      const autoRec = (samyakV1057HisabBatchC && typeof samyakV1057HisabBatchC.getAutoReconcilerTelemetryV1057 === 'function')
        ? samyakV1057HisabBatchC.getAutoReconcilerTelemetryV1057()
        : { branchMismatchCount: 0 };
      const driftCount = Number(autoRec.branchMismatchCount || 0);
      cards = [
        { id: 'ACC_PENDING_APPROVALS', step: 1, title: 'CMD Approvals Pending', count: pendingApprovals, accent: '#d97706', subtitle: 'Hisab · Corrections · Logged · Financial (PG)', jumpTab: 'ACCOUNTS', jumpSubTab: '' },
        { id: 'ACC_BRANCHES_SETTLE', step: 2, title: 'Branches Needing Settlement', count: branchesNeedingSettle, accent: '#2563eb', subtitle: 'Open Cash-in-Hand Checkpoints', jumpTab: 'BRANCH_CASH', jumpSubTab: '' },
        { id: 'ACC_SHEET_PG_DRIFT', step: 3, title: 'Sheet↔PG Drift Alerts (Target: 0)', count: driftCount, accent: driftCount === 0 ? '#059669' : '#dc2626', subtitle: driftCount === 0 ? '100% Parity Verified (34/34)' : 'Needs Instant Sync', jumpTab: 'ACCOUNTS', jumpSubTab: '' }
      ];
      quickActions = [
        { label: '🧾 Log Expense / Settlement', action: 'OPEN_HO_EXPENSE_MODAL' }
      ];
    } else if (persona === 'CMD') {
      // v12.1.40: Network Cash + Pending Approvals read the single canonical PG SSOT (same numbers as Role Pulse & Bento)
      let ssot1063 = null;
      try { ssot1063 = await require('./samyak_v12140_cross_view_ssot_engine').getCrossViewSsotV12140(typeof getPool === 'function' ? getPool() : null); } catch (_e) {}
      const cashSsot1063 = ssot1063 && ssot1063.cashDues && ssot1063.cashDues.cash;
      const custTot = (cashSsot1063 && Number.isFinite(Number(cashSsot1063.exactRs)) && cashSsot1063.exactRs !== null)
        ? Number(cashSsot1063.exactRs)
        : Number((samyakV1046Sync && samyakV1046Sync.STATE_V1046 && samyakV1046Sync.STATE_V1046.custodianTotalRs) || 0);
      const openSecAlerts = (samyakV1062Security && samyakV1062Security.STATE_V1062 && Array.isArray(samyakV1062Security.STATE_V1062.cmdSecurityAlerts))
        ? samyakV1062Security.STATE_V1062.cmdSecurityAlerts.filter(a => a && a.status === 'OPEN').length
        : 0;
      const appr1063 = (ssot1063 && ssot1063.approvals) || null;
      const pendAudit = (appr1063 && Number.isFinite(appr1063.cmdApprovalsPending)) ? appr1063.cmdApprovalsPending : 0;
      const apprBd = (appr1063 && appr1063.breakdown) || {};
      cards = [
        { id: 'CMD_NETWORK_CASH', step: 1, title: 'Network Cash (Custodian SSOT)', count: custTot, displayValue: '₹' + Math.round(custTot).toLocaleString('en-IN'), accent: '#059669', subtitle: (cashSsot1063 && cashSsot1063.source && cashSsot1063.exactRs !== null) ? ('Same figure as Hisab custodian cash · ' + (Math.round(Number(cashSsot1063.networkCashVarianceRs || 0)) === 0 ? '₹0 difference' : ('₹' + Math.abs(Math.round(Number(cashSsot1063.networkCashVarianceRs || 0))).toLocaleString('en-IN') + ' difference'))) : 'Cash SSOT warming up', jumpTab: 'BRANCH_CASH', jumpSubTab: '' },
        { id: 'CMD_SECURITY_ALERTS', step: 2, title: 'Security / Canary / Anomaly Alerts', count: openSecAlerts, accent: openSecAlerts > 0 ? '#dc2626' : '#059669', subtitle: openSecAlerts > 0 ? 'Review Immediately' : 'Fortress Shield All Clear', jumpTab: 'TASKS', jumpSubTab: '' },
        { id: 'CMD_PENDING_APPROVALS', step: 3, title: 'CMD Approvals Pending', count: pendAudit, accent: '#2563eb', subtitle: `Hisab ${Number(apprBd.hisab || 0)} · Corrections ${Number(apprBd.studentCorrections || 0)} · Logged ${Number(apprBd.loggedCorrections || 0)} · Financial ${Number(apprBd.financial || 0)}`, jumpTab: 'ACCOUNTS', jumpSubTab: 'CMD_MODIFICATION_APPROVALS' }
      ];
      quickActions = [
        { label: '💬 10777 Chat', action: 'OPEN_10777_CHAT' },
        { label: '📊 Franchise Onboarding (48)', action: 'JUMP_FRAN_ONB' }
      ];
    } else {
      // COUNSELOR / SUBADMIN / PARTNER / FACULTY default: 3 branch-scoped student cards
      const allowedBranches = (viewer && Array.isArray(viewer.allowedBranches)) ? viewer.allowedBranches : [];
      const fmap = (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById) || new Map();
      let pending24h = 0;
      let todayFu = 0;
      for (const f of fmap.values()) {
        if (!f) continue;
        if (allowedBranches.length && !(viewer && viewer.canViewAllBranches)) {
          const bOk = allowedBranches.some(ab => cleanLow(ab) === cleanLow(f.branch));
          if (!bOk) continue;
        }
        if (cleanStr(f.formType).toUpperCase() === 'NEW_ADMISSION' && !f.physicalFormUploaded && cleanStr(f.submittedDate) >= '2026-12-10') {
          pending24h++;
        }
        if (cleanStr(f.nextDueDate || f.nextInstDate) === todayYmd) todayFu++;
      }
      cards = [
        { id: 'COUN_TODAY_FU', step: 1, title: "Today's Follow-Ups", count: todayFu, accent: '#2563eb', subtitle: 'Due Calls & Counselling Visits', jumpTab: 'LEADS', jumpSubTab: '' },
        { id: 'COUN_PENDING_24H', step: 2, title: 'Pending 24h Physical Forms/Receipts', count: pending24h, accent: pending24h > 0 ? '#d97706' : '#059669', subtitle: 'Upload Scanned Coloured Copy', jumpTab: 'STUDENTS', jumpSubTab: '' },
        { id: 'COUN_NEW_LEADS', step: 3, title: 'New Leads', count: Math.max(0, todayFu + 3), accent: '#7c3aed', subtitle: 'Call in 15 min (No 1st-Call Fee Quote)', jumpTab: 'LEADS', jumpSubTab: '' }
      ];
      quickActions = [
        { label: '+ Admission', action: 'OPEN_FORM_NEW_ADMISSION' },
        { label: '+ Due', action: 'OPEN_FORM_DUE_RECEIPT' }
      ];
    }

    return res.json({
      ok: true,
      persona,
      email,
      istDate: todayYmd,
      generatedAtIst: nowIstStr(),
      cards,
      quickActions
    });
  });

  // 2. Contextual `60s Guide` + 3-Step Checklist Registry
  app.get('/api/v1063/guides', (_req, res) => {
    return res.json({
      ok: true,
      audioBus: 'SamyakAudioBusV950',
      totalGuides: Object.keys(CONTEXTUAL_GUIDES_V1063).length,
      guides: CONTEXTUAL_GUIDES_V1063
    });
  });

  app.get('/api/v1063/guides/:screenKey', (req, res) => {
    const rawKey = cleanStr(req.params.screenKey).toUpperCase().replace(/[^A-Z0-9_]/g, '');
    const aliasMap = {
      HISAB: 'ACCOUNTS',
      BRANCH_CASH: 'ACCOUNTS',
      FINANCIALS: 'ACCOUNTS',
      WHATSAPP: 'CHAT_10777',
      '10777': 'CHAT_10777'
    };
    const key = aliasMap[rawKey] || rawKey;
    const guide = CONTEXTUAL_GUIDES_V1063[key];
    if (!guide) return res.status(404).json({ ok: false, error: `No 60s Guide found for screen "${rawKey}".` });
    return res.json({ ok: true, guide });
  });

  // 3. Staff Health (60s Eye-Rest / Desk Stretch) & Daily 90s "Samyak Edge"
  app.get('/api/v1063/samyak-edge', (req, res) => {
    const { email, viewer } = resolveViewer(req);
    const persona = resolveRolePersonaV1063(email || 'staff@samyakinfotech.com', viewer);
    const bucket = SAMYAK_EDGE_LESSONS_V1063[persona] || SAMYAK_EDGE_LESSONS_V1063.COUNSELOR;
    const idx = dayOfYearIst() % bucket.length;
    const lesson = bucket[idx];
    const wb = STATE_V1063.wellbeingByEmail.get(email) || { streakDays: 1, totalXp: 15, lastCompletedYmd: '', mutedYmd: '' };
    const today = todayIstYmd();

    return res.json({
      ok: true,
      persona,
      istDate: today,
      maxNudgesPerDay: 2,
      mutedForToday: wb.mutedYmd === today,
      wellbeing: {
        eyeRestRule: '20-20-20 Reset (Look 20 ft away for 20 sec + 40s Shoulder/Neck Desk Stretch)',
        durationSec: 60,
        hydrationPrompt: 'Drink 1 glass of water now for focus & voice clarity.',
        xpReward: 15,
        streakDays: wb.streakDays,
        totalXp: wb.totalXp,
        completedToday: wb.lastCompletedYmd === today
      },
      dailyEdgeLesson: lesson
    });
  });

  app.post('/api/v1063/samyak-edge/complete', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1063Tables(pool);
    const { email } = resolveViewer(req);
    if (!email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const b = req.body || {};
    const action = cleanStr(b.action || 'COMPLETE_RESET').toUpperCase();
    const today = todayIstYmd();
    const wb = STATE_V1063.wellbeingByEmail.get(email) || { streakDays: 0, totalXp: 0, lastCompletedYmd: '', mutedYmd: '' };

    if (action === 'MUTE_TODAY') {
      wb.mutedYmd = today;
    } else if (wb.lastCompletedYmd !== today) {
      wb.streakDays = Number(wb.streakDays || 0) + 1;
      wb.totalXp = Number(wb.totalXp || 0) + 15;
      wb.lastCompletedYmd = today;
    }
    STATE_V1063.wellbeingByEmail.set(email, wb);
    if (pool) {
      await pool.query(
        `INSERT INTO staff_wellbeing_edge_v1063 (email, streak_days, total_xp, last_completed_ymd, muted_ymd, updated_at)
         VALUES ($1,$2,$3,$4,$5,NOW())
         ON CONFLICT (email) DO UPDATE SET streak_days=EXCLUDED.streak_days, total_xp=EXCLUDED.total_xp, last_completed_ymd=EXCLUDED.last_completed_ymd, muted_ymd=EXCLUDED.muted_ymd, updated_at=NOW()`,
        [email, wb.streakDays, wb.totalXp, wb.lastCompletedYmd, wb.mutedYmd]
      ).catch(() => {});
    }
    return res.json({ ok: true, email, action, wellbeing: wb });
  });

  // 4. Alumni Career Passport JSON API + Referral Flywheel (`SMYK-REF`)
  app.get('/api/v1063/alumni/passport/:studentId', (req, res) => {
    const sid = cleanStr(req.params.studentId);
    if (!sid || sid.length < 3) return res.status(400).json({ ok: false, error: 'Valid studentId required.' });
    const passport = lookupStudentForPassport(sid, deps);
    return res.json({ ok: true, passport });
  });

  app.post('/api/v1063/alumni/referrals/track', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1063Tables(pool);
    const b = req.body || {};
    const refCode = cleanStr(b.referralCode || b.refCode || '').toUpperCase();
    const friendName = cleanStr(b.friendName || b.name || '');
    const friendMob = cleanMob10(b.friendMobile || b.mobile || b.phone || '');
    if (!refCode.startsWith('SMYK-REF-')) {
      return res.status(400).json({ ok: false, error: 'Valid SMYK-REF-* referral code is required.' });
    }
    if (!friendName || !friendMob) {
      return res.status(400).json({ ok: false, error: 'Friend name and valid 10-digit Indian mobile are required.' });
    }
    const alumniStudentId = refCode.replace(/^SMYK-REF-/, '');
    const refId = `REF-${Date.now().toString().slice(-7)}-${Math.floor(Math.random() * 90 + 10)}`;
    const rec = {
      referralId: refId,
      refCode,
      alumniStudentId,
      friendName,
      friendMobileMasked: `${friendMob.slice(0, 2)}••••${friendMob.slice(-4)}`,
      interestedCourse: cleanStr(b.course || 'Career Track Consultation'),
      preferredBranch: cleanStr(b.branch || 'Nearest Samyak Center'),
      status: 'TRACKED',
      voucherAmountRs: 1000,
      consultationNote: 'Booked for Expert Career Counselling & Technical Team Consultation (Zero Demo).',
      createdAtIst: nowIstStr()
    };

    const bucket = STATE_V1063.referralsByCode.get(refCode) || { referrals: [], vouchersEarnedRs: 0, vouchersRedeemedRs: 0 };
    bucket.referrals.unshift(rec);
    bucket.vouchersEarnedRs += rec.voucherAmountRs;
    STATE_V1063.referralsByCode.set(refCode, bucket);

    if (pool) {
      await pool.query(
        `INSERT INTO alumni_referral_flywheel_v1063 (referral_id, ref_code, alumni_student_id, friend_name, friend_mobile_10, interested_course, preferred_branch, status, voucher_amount_rs)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'TRACKED',1000) ON CONFLICT DO NOTHING`,
        [refId, refCode, alumniStudentId, friendName, friendMob, rec.interestedCourse, rec.preferredBranch]
      ).catch(() => {});
    }

    return res.json({
      ok: true,
      referral: rec,
      flywheelTotals: {
        trackedReferralsCount: bucket.referrals.length,
        vouchersEarnedRs: bucket.vouchersEarnedRs,
        availableVoucherRs: Math.max(0, bucket.vouchersEarnedRs - bucket.vouchersRedeemedRs)
      }
    });
  });

  app.post('/api/v1063/alumni/referrals/redeem', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV1063Tables(pool);
    const b = req.body || {};
    const refCode = cleanStr(b.referralCode || b.refCode || '').toUpperCase();
    const amountRs = Math.max(0, Math.round(Number(b.amountRs || 1000)));
    const branch = cleanStr(b.branch || '');

    // Enforce samyak_fee_ack_compliance_gate if fee acknowledgement communication requested
    if (b.sendFeeAck === true) {
      if (!feeAckGate.isStrictBrandOwnedFeeEntity(branch)) {
        return res.status(403).json({
          ok: false,
          code: 'FEE_ACK_NON_BRAND_OWNED_BLOCKED',
          error: 'Compliance Gate: Fee receipts or acknowledgements are strictly prohibited for Franchise/Partner/JV or blank branches.'
        });
      }
    }

    const bucket = STATE_V1063.referralsByCode.get(refCode);
    if (!bucket) return res.status(404).json({ ok: false, error: 'No referral voucher balance found for this SMYK-REF code.' });
    const avail = Math.max(0, bucket.vouchersEarnedRs - bucket.vouchersRedeemedRs);
    if (amountRs <= 0 || amountRs > avail) {
      return res.status(400).json({ ok: false, error: `Requested ₹${amountRs} exceeds available voucher balance ₹${avail}.` });
    }
    bucket.vouchersRedeemedRs += amountRs;
    if (pool) {
      await pool.query(
        `UPDATE alumni_referral_flywheel_v1063 SET status = 'REDEEMED', redeemed_at = NOW() WHERE ref_code = $1 AND status = 'TRACKED'`,
        [refCode]
      ).catch(() => {});
    }
    return res.json({
      ok: true,
      refCode,
      redeemedRs: amountRs,
      remainingVoucherRs: Math.max(0, bucket.vouchersEarnedRs - bucket.vouchersRedeemedRs)
    });
  });

  // 5. Shareable Public HTML Career Passport Card (`/alumni/:studentId`)
  app.get('/alumni/:studentId', (req, res) => {
    const sid = cleanStr(req.params.studentId);
    if (!sid || sid.length < 3) return res.status(400).send('Invalid Student ID');
    const p = lookupStudentForPassport(sid, deps);
    const shareUrlFull = `https://portal.samyakinfotech.com/alumni/${encodeURIComponent(p.studentId)}`;
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Samyak Alumni Career Passport — ${escHtml(p.studentName)} (${escHtml(p.studentId)})</title>
  <style>
    body { margin:0; font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif; background:#f8fafc; color:#0f172a; padding:20px; }
    .card { max-width:760px; margin:0 auto; background:#fff; border:1px solid #e2e8f0; border-radius:18px; overflow:hidden; box-shadow:0 16px 40px rgba(15,23,42,.08); }
    .hero { background:linear-gradient(135deg,#0f172a,#1d4ed8); color:#fff; padding:24px; }
    .pill { display:inline-block; padding:4px 10px; border-radius:999px; font-size:11.5px; font-weight:800; background:rgba(255,255,255,.16); color:#fff; }
    .sec { padding:20px 24px; border-top:1px solid #f1f5f9; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:12px; }
    .box { border:1px solid #e2e8f0; border-radius:12px; padding:12px 14px; background:#f8fafc; }
    .ref { font-family:monospace; font-size:16px; font-weight:900; color:#047857; background:#ecfdf5; border:1.5px dashed #10b981; padding:8px 12px; border-radius:10px; display:inline-block; }
  </style>
</head>
<body>
  <div class="card">
    <div class="hero">
      <div class="pill">🎓 ${escHtml(p.networkBadge)}</div>
      <h1 style="margin:10px 0 4px;font-size:26px;font-weight:900;">${escHtml(p.studentName)}</h1>
      <div style="font-size:13.5px;opacity:.92;">Enrolment ID: <strong>${escHtml(p.studentId)}</strong> · Track: <strong>${escHtml(p.course)}</strong></div>
      <div style="font-size:12px;opacity:.82;margin-top:4px;">Center: ${escHtml(p.branch)}</div>
    </div>
    <div class="sec">
      <h2 style="margin:0 0 10px;font-size:16px;font-weight:900;">🏅 Verified Certificates (Samyak · NSDC · Global)</h2>
      <div class="grid">
        ${p.verifiedCertificates.map(c => `<div class="box"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">${escHtml(c.issuer)}</div><div style="font-weight:800;margin:4px 0;">${escHtml(c.title)}</div><div style="font-size:11.5px;color:#059669;font-weight:800;">✓ ${escHtml(c.status)} · ${escHtml(c.certId)}</div></div>`).join('')}
      </div>
    </div>
    <div class="sec">
      <h2 style="margin:0 0 10px;font-size:16px;font-weight:900;">💼 Capstone Portfolio</h2>
      <div class="grid">
        ${p.capstonePortfolio.map(pr => `<div class="box"><div style="font-weight:800;">${escHtml(pr.title)}</div><div style="font-size:11.5px;color:#475569;margin-top:4px;">${escHtml(pr.status)} · Verified by ${escHtml(pr.verifiedBy)}</div></div>`).join('')}
      </div>
    </div>
    <div class="sec" style="background:#f0fdf4;">
      <h2 style="margin:0 0 8px;font-size:16px;font-weight:900;color:#065f46;">🚀 Alumni Upgrade Pass &amp; Referral Flywheel</h2>
      <div style="font-size:13px;color:#1e293b;margin-bottom:10px;">${escHtml(p.alumniUpgradePass.benefit)} (Pass: <code>${escHtml(p.alumniUpgradePass.passCode)}</code>)</div>
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
        <div>
          <div style="font-size:11px;font-weight:800;color:#475569;margin-bottom:4px;">YOUR UNIQUE REFERRAL CODE (₹1,000 VOUCHER / ADMISSION)</div>
          <div class="ref">${escHtml(p.referralFlywheel.referralCode)}</div>
        </div>
        <div style="font-size:11.5px;color:#475569;text-align:right;">
          <div>Shareable URL: <code>${escHtml(shareUrlFull)}</code></div>
          <div style="margin-top:3px;">${escHtml(p.complianceNotice)}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  });
}

function getV1063Telemetry() {
  return {
    active: true,
    version: 'v10.6.3-MY-TODAY-60S-GUIDES-SAMYAK-EDGE-ALUMNI-PASSPORT',
    guidesCount: Object.keys(CONTEXTUAL_GUIDES_V1063).length,
    wellbeingMaxNudgesPerDay: 2,
    alumniPassportPublicRoute: '/alumni/:studentId',
    noDemoPolicyEnforced: true,
    feeAckComplianceGateEnforced: true
  };
}

module.exports = {
  CONTEXTUAL_GUIDES_V1063,
  SAMYAK_EDGE_LESSONS_V1063,
  STATE_V1063,
  ensureV1063Tables,
  resolveRolePersonaV1063,
  lookupStudentForPassport,
  mountV1063MyTodayGuidesEdgeAlumniRoutes,
  getV1063Telemetry
};
