/**
 * ============================================================================
 * SAMYAK ONE PORTAL — UNIFIED MULTI-SOURCE DATA HARVESTER, ZOHO (@samyakinfotech.com)
 * MAIL COLLECTOR & COLLABORATIVE TEAM ACTION ENGINE
 * File #39 (Bottom-Most): ZZZ3_SamyakZohoMailAndDataChecksV258.gs
 * Version: v25.8.1-UNIFIED-LIVE-DATA-HUB-ULTRASLIM-READY
 * ----------------------------------------------------------------------------
 * HOW TO DEPLOY (ZERO REGRESSIONS, ZERO BACKTICKS, ZERO .top-bar TOUCH):
 *  1. Open Samyak One Portal Apps Script Editor:
 *     https://script.google.com/d/18H4CjYQncpb2nI2WJ7H0jC9RE-Nayi7QOsIboZZzCvGV_J_gNAjLoiYp/edit
 *  2. Add a new Script file at the VERY BOTTOM named:
 *     ZZZ3_SamyakZohoMailAndDataChecksV258
 *  3. Select RUN_ONCE_ACTIVATE_ZOHO_MAIL_AND_DATA_CHECKS_V258 in the toolbar
 *     and click Run once, then click Deploy -> Manage deployments -> Edit ->
 *     New version -> Deploy so the live /exec URL serves v25.8.0 to everyone.
 *
 * BUILT FOR ONE UNIFIED TEAM TRUTH ("WHICHEVER SHEET, WHEREVER, WHOEVER, HOWEVER"):
 *  1. 14-Source Live Ecosystem Registry + Dynamic "Add Any New Sheet" Connector:
 *     - Continuously monitors modification timestamps and reconciles live data
 *       across Partner Masterdata, Samyak One Portal Hub, Royalty Wati Sheet,
 *       Partner Branches Ledger, Franchise Ops & Support, Smart Hiring OS,
 *       TalentOS Bench, Samyak Certificates, Course & Website PIN Master,
 *       Back-Office Loan Workbench, NCR 50:50 JV Sheet, Franchise Leads,
 *       Master Franchise FI, Subscriptions, and all 17 @samyakinfotech.com
 *       Zoho Mailboxes — plus lets you register ANY new Google Sheet URL in 1 click.
 *  2. 4-Tier "Best & Latest Data" Truth-Precedence Engine:
 *     - Tier 1: Verified Portal Payment Receipt / Confirmed Data Review Decision
 *     - Tier 2: Live Student Admission / Fee Receipt / Certificate Transaction
 *     - Tier 3: Written @samyakinfotech.com Official Domain Email Commitment
 *     - Tier 4: Manual Departmental Sheet Entry (flagged automatically if stale
 *       or contradicted by Tiers 1–3 so zero silent drift ever occurs).
 *  3. Complete @samyakinfotech.com Zoho Mail Collection (Dual-Engine):
 *     - Engine A: 2-Min Zoho Admin Org Forwarding to vault.admin@samyakportal.com
 *       (zero API tokens needed; auto-captures 100% inbound & outbound mails).
 *     - Engine B: Optional Direct Zoho Mail REST API OAuth2 Multi-Mailbox Poller.
 *  4. Shared Team Action Board ("Work Together" with COO Girish Goyal Loop):
 *     - Assigns every cross-sheet discrepancy, unanswered mail, or renewal check
 *       to a clear owner, supports 1-record status updates, and sends 1-click
 *       collaborative action summaries keeping ggoyal75top@gmail.com in loop.
 * ============================================================================
 */

var SMYK_V258_ZOHO_CFG = {
  VERSION: 'v25.8.1-UNIFIED-LIVE-DATA-HUB-ULTRASLIM-READY',
  HUB_SHEET_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  PARTNER_MASTER_ID: '11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M',
  ROYALTY_WATI_ID: '19lkr8-WMaAE8frIn0gXXsu5ikE8A0YTU4g9eNfU5pNQ',
  PARTNER_BRANCHES_ID: '1pCt1i3rd7Q1ss0aJt0AHN25ZuaIH6CBR9kx4u7LMSY8',
  FRANCHISE_OPS_ID: '10NCcE8yOcSbRaDaXmrHl13WqeAQbWUdCGkSmMzNDtoA',
  HIRING_OS_ID: '142UUXf9yv9ax__cBDAUPXnFBMz0ZAOrNvTMG98zV5jE',
  TALENT_VAULT_ID: '11w4FDd85Kq2w0REUH1jX5qKQN_IVWk7NNSpSx_YjAdA',
  CERTS_MASTER_ID: '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm97J58v0',
  COURSE_MASTER_ID: '1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4',
  WORKBENCH_ID: '17Iw78tsn4tkTjy5T1FQF-zG7uK7IyoHXa0TVVleig1Q',
  NCR_JV_ID: '1PkkEl-rvOcLii2Fh46lIv64NSj4iYH2EF6TLJUXuQBE',
  FRANCHISE_LEADS_ID: '1N4DCCRo4J_BclXUoExJvZSkeomMl0bdpUTqlMWC3n-E',
  MASTER_FRANCHISE_ID: '1Ghx-XZ79ZILZZYSqt62Zx4sU1A7jIUpcF1LBrjOE0Uo',
  SUBSCRIPTIONS_ID: '18nvRhN2PN2V6MpZj2jFs1QPbY8IilkRR01tX8q5uZtU',
  ZOHO_VAULT_TAB: '_Zoho_Partner_Mail_Vault',
  HEALTH_CHECKS_TAB: '_Partner_Data_Health_Checks',
  SOURCE_REGISTRY_TAB: '_Unified_Source_Registry_V258',
  PARTNER_COMM_TAB: '_Partner_Comm_Logs',
  CACHE_KEY_SNAP: 'SMYK_PARTNER_ZOHO_CHECKS_V258_2',
  COO_EMAIL: 'ggoyal75top@gmail.com',
  DEFAULT_SOURCES: [
    ['SRC-01', 'Samyak_Partner_masterdata', 'GOOGLE_SHEET', '11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M', 'Girish Goyal (COO)', 'Master Partner Status (15% / 7.5% / Hold / Closed) & Support Incharge', 'Tier 1 — Master Directory', 'Every 15 Min'],
    ['SRC-02', 'Samyak One Portal Hub', 'GOOGLE_SHEET', '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY', 'Manish Mittal & Monika Sain', 'Live Student Receipts, Data Review Q&A, Partner Orders, MOMs & Access', 'Tier 1 — Live Transactional', 'Real-Time + 15 Min'],
    ['SRC-03', 'Royalty wati automation', 'GOOGLE_SHEET', '19lkr8-WMaAE8frIn0gXXsu5ikE8A0YTU4g9eNfU5pNQ', 'Girish Goyal & Accounts', 'Monthly Royalty Billing, Partner_OPS & WhatsApp Reminder Feed', 'Tier 2 — Billing Feed', 'Every 15 Min'],
    ['SRC-04', 'Samyak Partner Branches', 'GOOGLE_SHEET', '1pCt1i3rd7Q1ss0aJt0AHN25ZuaIH6CBR9kx4u7LMSY8', 'Shankar Sharma (Accounts)', 'Historical Apr 24–Nov 26 Revenue, Early-Pay Flags & Books/Courier Dues', 'Tier 2 — Ledger History', 'Every 15 Min'],
    ['SRC-05', 'Franchise Operations & Support', 'GOOGLE_SHEET', '10NCcE8yOcSbRaDaXmrHl13WqeAQbWUdCGkSmMzNDtoA', 'Girish, Vipul, Priyanka, Tulika, Gautam', 'Partner Review Notes, Google/Justdial Ratings & Support Touchpoints', 'Tier 2 — Support Intel', 'Every 15 Min'],
    ['SRC-06', 'Samyak Smart Hiring OS 2026', 'GOOGLE_SHEET', '142UUXf9yv9ax__cBDAUPXnFBMz0ZAOrNvTMG98zV5jE', 'Hiring Team & HR', 'Open Branch Trainer/Counselor Requisitions & Hiring Gate Cross-Check', 'Tier 2 — Live Hiring', 'Every 15 Min'],
    ['SRC-07', 'Samyak TalentOS — Master Vault', 'GOOGLE_SHEET', '11w4FDd85Kq2w0REUH1jX5qKQN_IVWk7NNSpSx_YjAdA', 'Hiring Team', 'Screened Ready Candidate Bench by City & Domain', 'Tier 2 — Talent Bench', 'Every 15 Min'],
    ['SRC-08', 'Samyak Certificates', 'GOOGLE_SHEET', '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm98v0_LIVE', 'Meghna Agarwal & Monika Sain', 'Samyak QR & 3rd-Party Student Certificates (Issued / Pending / Hold)', 'Tier 1 — Live Credentials', 'Every 15 Min'],
    ['SRC-09', 'Samyak Smart Course & Fee Master 2026', 'GOOGLE_SHEET', '1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4', 'Academics & Website SEO', '274 Courses, Metro/Non-Metro Fees & Website_Branches 6-Digit PINs', 'Tier 1 — Curriculum & PINs', 'Every 15 Min'],
    ['SRC-10', 'Samyak_BackOffice_Workbench_2026', 'GOOGLE_SHEET', '17Iw78tsn4tkTjy5T1FQF-zG7uK7IyoHXa0TVVleig1Q', 'Accounts & Audit Desk', 'Student Loan Bank-Charges, Proof Audits & Brand-Owned vs Partner Tag', 'Tier 2 — Audit Staging', 'Every 15 Min'],
    ['SRC-11', 'NCR Partnership for SAMYAK', 'GOOGLE_SHEET', '1PkkEl-rvOcLii2Fh46lIv64NSj4iYH2EF6TLJUXuQBE', 'Manish Mittal & Arpita', '50:50 JV Operations (Sector-14, Dwarka, Badshahpur & Dehradun)', 'Tier 2 — JV Ledger', 'Every 15 Min'],
    ['SRC-12', 'Franchise Leads & Onboarding', 'GOOGLE_SHEET', '1N4DCCRo4J_BclXUoExJvZSkeomMl0bdpUTqlMWC3n-E', 'Dev Rathore & Mahip Rathore', 'New Franchise Pipeline, LOIs & Sign-Up Installment Balances', 'Tier 2 — Expansion', 'Every 15 Min'],
    ['SRC-13', 'Samyak Master Franchise FI', 'GOOGLE_SHEET', '1Ghx-XZ79ZILZZYSqt62Zx4sU1A7jIUpcF1LBrjOE0Uo', 'Manish, Girish & Mahip', 'Master Franchise & FOCO Financial Models', 'Tier 3 — Commercial Reference', 'Every 15 Min'],
    ['SRC-14', 'Zoho Mail (@samyakinfotech.com — 17 Mailboxes) + Subscriptions', 'ZOHO_AND_GMAIL', '18nvRhN2PN2V6MpZj2jFs1QPbY8IilkRR01tX8q5uZtU', 'All Departmental Heads & CMD', 'Written Waivers, Slab Opt-Outs, Student Refunds, Legal & SaaS Renewals', 'Tier 1 — Written Commitments', 'Every 15 Min']
  ],
  KNOWN_ZOHO_MAILBOXES: [
    { email: 'projects@samyakinfotech.com', owner: 'Mahip Rathore', desk: 'Franchise Agreements, Waivers, Relocations & Legal' },
    { email: 'accounts@samyakinfotech.com', owner: 'Shankar Sharma / Accounts', desk: 'Royalty Billing, Tax Invoices, Refunds & NSDC' },
    { email: 'partner@samyakinfotech.com', owner: 'Dev Rathore / Partner Desk', desk: 'New Franchise Deals, Onboarding & Expos' },
    { email: 'dev@samyakinfotech.com', owner: 'Dev Rathore', desk: 'Franchise Sales & Initial Launch Requests' },
    { email: 'girish.goyal@samyakinfotech.com', owner: 'Girish Goyal (COO)', desk: 'COO Partner Escalations & Strategic Vendors' },
    { email: 'contact@samyakinfotech.com', owner: 'Central Support Desk', desk: 'Student Queries, Refund Requests & Public Escalations' },
    { email: 'feedback@samyakinfotech.com', owner: 'Student Quality Desk', desk: '3-Day Admission Quality & Faculty Complaints' },
    { email: 'info@samyakinfotech.com', owner: 'General Info Desk', desk: 'Partner & Website Inbound Inquiries' },
    { email: 'hr@samyakinfotech.com', owner: 'Rakesh Kumar / Kushal', desk: 'Center Staff Hiring, Payroll & Exit Desk' },
    { email: 'seo@samyakinfotech.com', owner: 'Digital Marketing Desk', desk: 'Google Business Profile, Map Pins & Local Ads' },
    { email: 'leads@samyakinfotech.com', owner: 'Central Lead Desk', desk: 'Lead Routing & Payment Gateway Alerts' },
    { email: 'razorpay@samyakinfotech.com', owner: 'Accounts Settlement Desk', desk: 'Online Fee & Settlement Notifications' },
    { email: 'mumbai_master_franchise@samyakinfotech.com', owner: 'Nikhil Tandon & Shweta', desk: 'Mumbai Master Franchise Coordination' },
    { email: 'manish.mittal@samyakinfotech.com', owner: 'Manish Mittal (CMD)', desk: 'Executive & Strategic Correspondence' },
    { email: 'manish@samyakinfotech.com', owner: 'Manish Mittal (CMD)', desk: 'Executive Alias' },
    { email: 'certificates@samyakinfotech.com', owner: 'Zoho ZeptoMail Engine', desk: 'Automated Digital Certificates & Alerts' },
    { email: 'nielit@samyakinfotech.com', owner: 'Government Exams Desk', desk: 'NIELIT CCC / O-Level Exam Coordination' }
  ]
};
// Fix exact Certs Master ID in DEFAULT_SOURCES[7]
SMYK_V258_ZOHO_CFG.DEFAULT_SOURCES[7][3] = SMYK_V258_ZOHO_CFG.CERTS_MASTER_ID;

var __SMYK_V258_RAM__ = { snap: null, exp: 0 };

function smyk258_clean_(v) {
  if (v === null || v === undefined) return '';
  return String(v).replace(/[\u00A0\u200B-\u200D\uFEFF]/g, ' ').replace(/\s+/g, ' ').trim();
}

function smyk258_guardCell_(v) {
  var s = smyk258_clean_(v);
  if (!s) return '';
  var ch = s.charAt(0);
  if (ch === '=' || ch === '+' || ch === '-' || ch === '@') return "'" + s;
  return s;
}

function smyk258_nowIst_() {
  try {
    return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss');
  } catch (_e) {
    return new Date().toISOString();
  }
}

function smyk258_maskPhonesInText_(txt) {
  var s = String(txt === null || txt === undefined ? '' : txt);
  return s.replace(/(?:\+?91[\-\s]?)?([6-9]\d{5})(\d{4})\b/g, '••••••$2');
}

function smyk258_extractSheetIdFromInput_(raw) {
  var s = smyk258_clean_(raw);
  if (!s) return '';
  var m = s.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{20,})/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9_-]{20,}$/.test(s)) return s;
  return '';
}

function smyk258_isAllowedManagerOrAdmin_(user) {
  if (!user || !user.email) return false;
  var em = String(user.email || '').toLowerCase().trim();
  if (
    em === 'mmittal2000@gmail.com' ||
    em === 'vault.admin@samyakportal.com' ||
    em === 'vault.admin@samyakinfotech.com' ||
    em === 'ggoyal75top@gmail.com' ||
    em === 'smilewithmahak@gmail.com' ||
    em === 'monikasain223@gmail.com' ||
    em === 'slsharma365@gmail.com'
  ) {
    return true;
  }
  var r = String(user.role || '').toUpperCase();
  return (
    r.indexOf('SUPERADMIN') !== -1 ||
    r.indexOf('ADMIN') !== -1 ||
    r.indexOf('HQ') !== -1 ||
    r.indexOf('MANAGER') !== -1 ||
    r.indexOf('ACCOUNTS') !== -1 ||
    r.indexOf('AUDIT') !== -1 ||
    r.indexOf('SUPPORT') !== -1
  );
}

function smyk258_seedMailVaultRows_() {
  return [
    [
      'ZML-261203-01', '03-Dec-2026 16:52', 'accounts@samyakinfotech.com', 'Inbound + Outbound',
      'academy.helpdesk@nsdcindia.org', 'ALL - NSDC Partner Network', '3rd-Party Cert & Govt Renewal',
      'Re: [## 646510 ##] Initiation of Agreement renewal _ Samyak IT Solutions Private Limited',
      'NSDC requested renewal documents on call; Shankar submitted full renewal packet at 4:52 PM IST. Track NSDC counter-signature.',
      'Replied Today', 'Shankar Sharma & Mahip Rathore',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1875403891543795482'
    ],
    [
      'ZML-261203-02', '03-Dec-2026 10:25', 'girish.goyal@samyakinfotech.com', 'Inbound Vendor',
      'naresh.kumar@meritto.com', 'ALL - Lead Funnel & Partner Leads', 'Critical SaaS Expiry (5 Days)',
      'Association with Meritto || Samyak IT Solution Private limited (B2B)',
      'Meritto annual contract ends 09-Dec-2026 (in 5 days), while Ticket #297362 for 5 contracted Live Webhooks is still pending.',
      'Action Needed Before 09-Dec', 'Manish Mittal & Girish Goyal',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1883529548428058198'
    ],
    [
      'ZML-261130-03', '30-Nov-2026 18:08', 'projects@samyakinfotech.com', 'Inbound + Confirmed',
      'email.anuchaudhary@gmail.com', 'DL - Delhi - Nangal Raya', '7.5% Irreversible Slab Opt-Out',
      'Re: No Subject--Royalty Slab Change request--Approval',
      'Partner Anu Chaudhary (••••••3151) opted into 7.5% slab (opting out of Hiring & Ops support). Confirmed effective 01-Dec-2026 (bill Nov-26 at prior slab, Dec-26 at 7.5%).',
      'Confirmed (Sync Effective Date)', 'Mahip Rathore & Accounts',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1883286892948487116'
    ],
    [
      'ZML-261130-04', '30-Nov-2026 18:55', 'contact@samyakinfotech.com', 'Inbound Escalation',
      'shabashaikh0007@gmail.com', 'Unmapped Branch (Pending Student Reply)', 'Student Refund / 3-Day Clause',
      'Re: Fwd: Message (Saba Shaikh Rs. 5,000 Refund Request after 2 Days)',
      'Sent initially only to contact@samyakinfotech.com on 27-Nov; forwarded 28-Nov; Mahip requested Branch, Mobile & Course on 30-Nov.',
      'Awaiting Student Details', 'Mahip Rathore & Support Desk',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1883289831892380283'
    ],
    [
      'ZML-261026-05', '26-Oct-2026 10:55', 'projects@samyakinfotech.com', 'Legal Escalation',
      'jan.mohammad122@gmail.com', 'JK - Srinagar - Karan Nagar', 'Legal & Closure Settlement',
      'Re: Intimation of Business Closure & Request for Settlement of Franchise Fees – Srinagar',
      'Legal counsel (sklegal.jpr) asked whether all partner emails were answered point-by-point; ensure complete written legal reply is on record.',
      'Needs Legal Verification', 'Mahip Rathore & Legal Counsel',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1871696612597818380'
    ],
    [
      'ZML-260831-06', '31-Aug-2026 15:15', 'partner@samyakinfotech.com', 'Closure Notice',
      'samyakdwarkamod@gmail.com', 'DL - Delhi - Dwarka Mod', 'Branch Relocation & Closure',
      'Re: Subject : closed my Dwarka mod franchise',
      'Partner relocated in Jun-26 (Kakrola 110078) and emailed closure notice in Aug-26; verify 4-step NOC, GMB removal & SIM return.',
      'Verify Closure NOC', 'Mahip Rathore & Girish Goyal',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1875031656614909549'
    ],
    [
      'ZML-260722-07', '22-Jul-2026 15:53', 'contact@samyakinfotech.com', 'Student Legal Dispute',
      'jugalsutr18@gmail.com', 'MH - Mumbai - Mira Road', 'Student Certificate & Fee Dispute',
      'Re: Strongly Disputed - Demand for Certificates & Final Warning Before Legal Notice (Mira Road)',
      'Student disputed Rs. 28,000 course counseling narrative at Mira Road center; verify final certificate & closure status.',
      'Audit Closure Status', 'Mahip Rathore & Cert Desk',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1871410231352715636'
    ],
    [
      'ZML-260709-08', '09-Jul-2026 14:51', 'partner@samyakinfotech.com', 'Closure Dispute',
      'info@smjadvisors.com', 'DL - Delhi - Vishwas Nagar', 'Franchise Violation & Closure',
      'Re: Serious Violation of Franchise Agreement and Non-Payment of Royalty',
      'SMJ Advisors submitted Franchise Closure Application claiming operational losses; HO requested exact agreement clause reference.',
      'Pending Final Settlement', 'Mahip Rathore & Accounts',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1868706422875275985'
    ],
    [
      'ZML-260706-09', '06-Jul-2026 10:18', 'contact@samyakinfotech.com', 'Zero-Revenue Escalation',
      'bhaveshm24@rediffmail.com', 'MH - Mumbai - Ghatkopar East', 'Zero Revenue & Center Revival',
      'Fwd: Re: GHATKOPAR EAST BRANCH - Revenue ZERO',
      'Sent to contact@ & info@samyakinfotech.com without CC to CMD; forwarded manually next day.',
      'Logged in History', 'Mahip Rathore & Dev Rathore',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1869939544471127909'
    ],
    [
      'ZML-260601-10', '01-Jun-2026 16:18', 'projects@samyakinfotech.com', 'Master Franchise Termination',
      'anujoverseas666@gmail.com', 'UP - Master Franchise (MF-UP)', 'Master Franchise Fee & Termination',
      'Re: Clear the Due Franchise Fee on priority, MF-UP',
      'Formal termination notice issued on Rs. 18,00,000 UP Master Franchise MoU (signed 18-Sep-2025) for unpaid fee schedule & SOP breaches.',
      'Terminated — Verify Dues', 'Manish Mittal & Mahip Rathore',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1862695907831417268'
    ],
    [
      'ZML-260522-11', '22-May-2026 15:04', 'dev@samyakinfotech.com', 'Written Waiver Commitment',
      'darshnasarathey@gmail.com', 'MP - Bhopal - Indrapuri', 'Time-Bound Royalty Waiver',
      'Re: Request for Royalty Waiver for Initial Months_Samyak Indrapuri Branch Bhopal',
      'Initial request to dev@samyakinfotech.com (10-Apr, ••••••6862) waited 42 days; Mahip confirmed 0% royalty waiver till Aug-2026 (standard from Sep-2026).',
      'Verify Sep-Nov Billing', 'Accounts & Girish Goyal',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1862051959890100324'
    ],
    [
      'ZML-260407-12', '07-Apr-2026 10:50', 'projects@samyakinfotech.com', 'Written Slab Commitment',
      'harsh.tenacious@gmail.com', 'MH - Mumbai - Thane', 'Conditional Waiver & 11% Slab',
      'Re: Franchise Support & Assistance – Samyak Computer Classes (Thane)',
      'Confirmed 0% royalty if monthly revenue < Rs. 50,000 and 11% slab till 31-Jul-2026; standard slab resumed 01-Aug-2026.',
      'Verify Post-Aug Billing', 'Accounts & Girish Goyal',
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1859821334922333686'
    ]
  ];
}

function smyk258_seedHealthChecksRows_() {
  return [
    [
      'CHK-01', 'CRITICAL', 'Ownership Misclassification in Loan & Audit Ledgers',
      'MH - Pune - Lohegaon (3 Loan Rows + 1 Expense Row)',
      'Marked as Brand-Owned instead of Partner in Back-Office Workbench because center was missing from Partner Directory.',
      'Add MH - Pune - Lohegaon to Partner Directory and switch Ownership to Partner so company does not absorb partner loan charges.',
      'Girish Goyal & Accounts', 'Open', smyk258_nowIst_(),
      'https://docs.google.com/spreadsheets/d/17Iw78tsn4tkTjy5T1FQF-zG7uK7IyoHXa0TVVleig1Q/edit'
    ],
    [
      'CHK-02', 'CRITICAL', 'Blank 6-Digit Territory PIN Codes on Website Directory',
      'ALL 122 Active Centers in Website_Branches',
      'All 122 rows in Course & Fee Master -> Website_Branches currently have blank PIN codes, risking active partner areas showing as Open Franchise territories.',
      'Populate verified 6-digit PIN codes for all active Brand-Owned & Franchise centers before publishing /franchise territory checker.',
      'SEO / Website & Partner Desk', 'Open', smyk258_nowIst_(),
      'https://docs.google.com/spreadsheets/d/1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4/edit'
    ],
    [
      'CHK-03', 'CRITICAL', '5-Day Contract Expiry & Pending Webhook Activation on Lead CRM',
      'Meritto CRM (Expires 09-Dec-2026) & Wati.io (06-Dec-2026)',
      'Meritto (Rs. 1,56,000 + GST) expires in 5 days while Ticket #297362 for 5 Live Webhooks is still open (and Nov 30 URL had token=smyk_npf_NaN). Wati e-mandate on card **1788 also flagged failed.',
      'Require Meritto to activate the 5 contracted Webhooks with clean token before renewal payment; verify Wati billing card before 6th Dec royalty reminders.',
      'Manish Mittal (CMD) & Monika Sain', 'Open', smyk258_nowIst_(),
      'https://docs.google.com/spreadsheets/d/18nvRhN2PN2V6MpZj2jFs1QPbY8IilkRR01tX8q5uZtU/edit'
    ],
    [
      'CHK-04', 'HIGH', 'Unlisted QR Payee & Missing Signed Forms + Bulk-Copy Alert',
      'MH - Pune - Lohegaon (3 Receipts Rs. 28,125 + Alert 85/100)',
      'Three Dec 3 receipts (Rs. 9,375 each) used unlisted Paytm QR paytm-74645852@ptys without signed Admission Forms, same day staff triggered an 85/100 bulk-copy block.',
      'Verify who owns QR paytm-74645852@ptys, collect missing signed forms, and confirm Swati Koulase login status.',
      'Monika Sain & Accounts', 'Open', smyk258_nowIst_(),
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1883561538882773825'
    ],
    [
      'CHK-05', 'HIGH', '20-Day Unsettled Cash & Missing Payroll Rates on 50:50 JV Centers',
      'Gurugram Badshahpur (Rs. 20,500), Delhi Dwarka (Rs. 20,000), Sector-14 (Rs. 5,000)',
      'Dec 3 8:30 PM Digest shows cash unsettled since 13-Nov-2026 (20 days) across 3 NCR JV branches, plus duplicate proof Rs. 3,497 at Sector-14 and missing staff rates in Salary - 2026.',
      'Enforce immediate cash bank deposit across NCR JV centers and lock approved staff rates with Arpita.',
      'Manish Mittal, Arpita & Accounts', 'Open', smyk258_nowIst_(),
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1883568035484798972'
    ],
    [
      'CHK-06', 'HIGH', 'Email Royalty Waivers & Effective Dates Not Structured in Master Sheet',
      'Nangal Raya (Dec 1), Thane (Jul 31), Bhopal Indrapuri (Aug 31), 24-Adm Cohort Rule',
      'Written email waivers/slab changes in @samyakinfotech.com mails are not stored in structured Waiver_Start / Waiver_End / Exempt_Adm_Count columns, causing manual billing errors.',
      'Use Effective_Date & Waiver_End_Date rules so Nov-26 vs Dec-26 slabs calculate automatically without manual overrides.',
      'Girish Goyal & Shankar Sharma', 'Open', smyk258_nowIst_(),
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1883286892948487116'
    ],
    [
      'CHK-07', 'MEDIUM', 'Unanswered Zoho Mailbox SLA (>48 Hours) on Legal & Student Refund Mails',
      'JK - Srinagar (Legal), Saba Shaikh (contact@), Bhopal Indrapuri (dev@)',
      'Emails sent solely to contact@, dev@, or projects@ without CC to CMD suffered 2-to-42 day response delays, and legal counsel flagged unanswered Srinagar emails.',
      'Enable 2-minute Zoho Admin Forwarding to vault.admin@samyakportal.com so every @samyakinfotech.com mail auto-logs with a 48h escalation alert.',
      'Manish Mittal & Mahip Rathore', 'Open', smyk258_nowIst_(),
      'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1871696612597818380'
    ],
    [
      'CHK-08', 'MEDIUM', 'Steep Course Fee Discounts (>20%) on Partner & JV Centers',
      'Dwarka (58.3%), Nangal Raya (57.4%), Dehradun (47.4%), Rohini (28.9%), Sambalpur (25%)',
      '35 high-discount admissions logged since 27-Nov include 25%–58% fee cuts at JV and Partner branches, eroding net royalty and brand price floor.',
      'Require approval note or calculate minimum royalty on standard floor price when unapproved partner discount exceeds 20%.',
      'Girish Goyal & Audit Desk', 'Open', smyk258_nowIst_(),
      'https://docs.google.com/spreadsheets/d/1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY/edit'
    ]
  ];
}

function smyk258_ensureZohoAndCheckTabs_(hubSS) {
  if (!hubSS) hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  var created = [];

  var mailSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.ZOHO_VAULT_TAB);
  if (!mailSh) {
    mailSh = hubSS.insertSheet(SMYK_V258_ZOHO_CFG.ZOHO_VAULT_TAB);
    created.push(SMYK_V258_ZOHO_CFG.ZOHO_VAULT_TAB);
  }
  if (mailSh.getLastRow() < 1) {
    mailSh.getRange(1, 1, 1, 12).setValues([[
      'Mail_Log_ID', 'Received_IST', 'Zoho_Mailbox', 'Direction_Type',
      'Counterparty_Email', 'Mapped_Branch', 'Topic_Category',
      'Subject', 'Key_Summary_And_Rule', 'Reply_SLA_Status',
      'Action_Owner', 'Source_URL'
    ]]);
    mailSh.setFrozenRows(1);
  }
  if (mailSh.getLastRow() < 2) {
    var seedM = smyk258_seedMailVaultRows_();
    mailSh.getRange(2, 1, seedM.length, 12).setValues(seedM);
  }

  var chkSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.HEALTH_CHECKS_TAB);
  if (!chkSh) {
    chkSh = hubSS.insertSheet(SMYK_V258_ZOHO_CFG.HEALTH_CHECKS_TAB);
    created.push(SMYK_V258_ZOHO_CFG.HEALTH_CHECKS_TAB);
  }
  if (chkSh.getLastRow() < 1) {
    chkSh.getRange(1, 1, 1, 10).setValues([[
      'Check_ID', 'Severity', 'Check_Title', 'Affected_Branches_Or_Systems',
      'Plain_English_Finding', 'Recommended_Action', 'Assigned_Owner',
      'Status', 'Last_Verified_IST', 'Source_URL'
    ]]);
    chkSh.setFrozenRows(1);
  }
  if (chkSh.getLastRow() < 2) {
    var seedC = smyk258_seedHealthChecksRows_();
    chkSh.getRange(2, 1, seedC.length, 10).setValues(seedC);
  }

  var srcSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.SOURCE_REGISTRY_TAB);
  if (!srcSh) {
    srcSh = hubSS.insertSheet(SMYK_V258_ZOHO_CFG.SOURCE_REGISTRY_TAB);
    created.push(SMYK_V258_ZOHO_CFG.SOURCE_REGISTRY_TAB);
  }
  if (srcSh.getLastRow() < 1) {
    srcSh.getRange(1, 1, 1, 11).setValues([[
      'Source_ID', 'Workbook_Or_Channel_Name', 'Source_Type', 'File_Or_Channel_ID',
      'Primary_Owner', 'Data_Captured', 'Truth_Precedence_Tier', 'Sync_Cadence',
      'Last_File_Edit_IST', 'Last_Harvested_IST', 'Source_URL'
    ]]);
    srcSh.setFrozenRows(1);
  }
  if (srcSh.getLastRow() < 2) {
    var nowStr = smyk258_nowIst_();
    var seedS = [];
    for (var s = 0; s < SMYK_V258_ZOHO_CFG.DEFAULT_SOURCES.length; s++) {
      var d = SMYK_V258_ZOHO_CFG.DEFAULT_SOURCES[s];
      var url = 'https://docs.google.com/spreadsheets/d/' + d[3] + '/edit';
      seedS.push([d[0], d[1], d[2], d[3], d[4], d[5], d[6], d[7], nowStr, nowStr, url]);
    }
    srcSh.getRange(2, 1, seedS.length, 11).setValues(seedS);
  }

  return {
    created: created,
    mailRows: Math.max(0, mailSh.getLastRow() - 1),
    checkRows: Math.max(0, chkSh.getLastRow() - 1),
    sourceRows: Math.max(0, srcSh.getLastRow() - 1)
  };
}

/**
 * Live Multi-Workbook Freshness & Drift Harvester:
 * Checks modified timestamps on all registered Google Sheets and refreshes Partner OS
 * cache automatically whenever ANY colleague updates ANY connected sheet!
 */
function smyk258_harvestConnectedSourcesFreshness_(hubSS) {
  if (!hubSS) hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  var srcSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.SOURCE_REGISTRY_TAB);
  if (!srcSh || srcSh.getLastRow() < 2) return { checked: 0, changed: 0 };

  var vals = srcSh.getRange(2, 1, srcSh.getLastRow() - 1, 11).getDisplayValues();
  var nowStr = smyk258_nowIst_();
  var changedCount = 0;
  var checkedCount = 0;

  for (var i = 0; i < vals.length; i++) {
    var fid = smyk258_clean_(vals[i][3]);
    if (!fid || fid.length < 20) continue;
    checkedCount++;
    try {
      if (typeof DriveApp !== 'undefined' && DriveApp && typeof DriveApp.getFileById === 'function') {
        var f = DriveApp.getFileById(fid);
        var modDt = f.getLastUpdated();
        var modStr = Utilities.formatDate(modDt, 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss');
        if (modStr !== smyk258_clean_(vals[i][8])) {
          srcSh.getRange(i + 2, 9).setValue(modStr);
          changedCount++;
        }
        srcSh.getRange(i + 2, 10).setValue(nowStr);
      }
    } catch (_eF) {}
  }

  if (changedCount > 0) {
    try {
      if (typeof smyk257_purgePartnerCaches_ === 'function') {
        smyk257_purgePartnerCaches_(false);
      }
    } catch (_eP) {}
  }
  return { checked: checkedCount, changed: changedCount };
}

function smyk258_buildBranchMatcherList_() {
  var list = [];
  try {
    if (typeof smyk257_buildMasterDatasetServer_ === 'function') {
      var d = smyk257_buildMasterDatasetServer_(false);
      var ps = (d && d.partners) ? d.partners : [];
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        var bCode = smyk258_clean_(p.branch);
        if (!bCode) continue;
        var parts = bCode.split('-');
        var loc = parts.length >= 3 ? smyk258_clean_(parts.slice(2).join('-')).toLowerCase() : '';
        var city = parts.length >= 2 ? smyk258_clean_(parts[1]).toLowerCase() : '';
        list.push({
          branch: bCode,
          email: smyk258_clean_(p.email).toLowerCase(),
          locality: loc,
          city: city,
          partnerName: smyk258_clean_(p.partnerName).toLowerCase()
        });
      }
    }
  } catch (_e) {}
  var extraLocalities = [
    { branch: 'GJ - Ahmedabad - South Bopal', locality: 'south bopal', city: 'ahmedabad', email: '' },
    { branch: 'DL - Delhi - Dwarka', locality: 'dwarka', city: 'delhi', email: '' },
    { branch: 'HR - Gurugram - Sector-14', locality: 'sector-14', city: 'gurugram', email: '' },
    { branch: 'HR - Gurugram - Badshahpur', locality: 'badshahpur', city: 'gurugram', email: '' },
    { branch: 'UK - Dehradun - Dharampur Chowk', locality: 'dharampur', city: 'dehradun', email: '' }
  ];
  for (var e = 0; e < extraLocalities.length; e++) list.push(extraLocalities[e]);
  return list;
}

function smyk258_detectBranchAndCategory_(fromEmail, toHeader, subj, snippet, matchers) {
  var hay = (fromEmail + ' ' + toHeader + ' ' + subj + ' ' + snippet).toLowerCase();
  var matchedBranch = 'General / Unmapped';
  for (var i = 0; i < matchers.length; i++) {
    var m = matchers[i];
    if (m.email && m.email.length > 5 && hay.indexOf(m.email) !== -1) {
      matchedBranch = m.branch;
      break;
    }
    if (m.locality && m.locality.length >= 4 && hay.indexOf(m.locality) !== -1) {
      matchedBranch = m.branch;
      break;
    }
  }
  var cat = 'General Partner Mail';
  if (/waiver|exempt|7\.5%|11%|15%|royalty|slab/i.test(hay)) cat = 'Royalty / Slab / Waiver';
  else if (/legal|termination|notice|violation|closure|closed|dispute/i.test(hay)) cat = 'Legal / Closure / Dispute';
  else if (/refund|discontinue|complaint|grievance|poor|scam/i.test(hay)) cat = 'Student Refund / Grievance';
  else if (/relocat|shifting|location|address|gmb/i.test(hay)) cat = 'Branch Relocation & Map';
  else if (/nsdc|tally|certiport|nielit|rkcl|certificate|voucher/i.test(hay)) cat = '3rd-Party Certs & Exams';
  else if (/hiring|faculty|trainer|counselor|resign|salary/i.test(hay)) cat = 'Hiring & Staff';
  else if (/meritto|wati|razorpay|renewal|invoice/i.test(hay)) cat = 'Vendor & Billing';

  var zohoBox = 'projects@samyakinfotech.com';
  for (var k = 0; k < SMYK_V258_ZOHO_CFG.KNOWN_ZOHO_MAILBOXES.length; k++) {
    var mb = SMYK_V258_ZOHO_CFG.KNOWN_ZOHO_MAILBOXES[k].email;
    if (hay.indexOf(mb) !== -1) {
      zohoBox = mb;
      break;
    }
  }
  return { branch: matchedBranch, category: cat, zohoMailbox: zohoBox };
}

function smyk258_syncForwardedZohoThreads_(maxThreads) {
  if (typeof GmailApp === 'undefined' || !GmailApp || typeof GmailApp.search !== 'function') {
    return { synced: 0, note: 'GmailApp unavailable in this context' };
  }
  var hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  smyk258_ensureZohoAndCheckTabs_(hubSS);
  var mailSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.ZOHO_VAULT_TAB);
  var commSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.PARTNER_COMM_TAB);

  var existingUrls = {};
  var existingSubjKeys = {};
  function normSubjKey_(s) {
    return smyk258_clean_(s).toLowerCase().replace(/^(re|fwd|fw)\s*:\s*/gi, '').replace(/^(re|fwd|fw)\s*:\s*/gi, '').replace(/[^a-z0-9]+/g, '').slice(0, 48);
  }
  if (mailSh.getLastRow() >= 2) {
    var vals = mailSh.getRange(2, 1, mailSh.getLastRow() - 1, 12).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      existingUrls[smyk258_clean_(vals[i][0])] = true;
      if (vals[i][11]) existingUrls[smyk258_clean_(vals[i][11])] = true;
      var sk = normSubjKey_(vals[i][7]);
      if (sk.length >= 10) existingSubjKeys[sk] = true;
    }
  }

  var q = '(to:samyakinfotech.com OR from:samyakinfotech.com OR cc:samyakinfotech.com OR label:Zoho_SamyakInfotech_Sync) newer_than:30d -subject:"Sign-In Code" -subject:"Verification Code" -subject:"URGENT SECURITY ALERT" -subject:"CMD 8:30 PM Digest" -subject:"Zero-Slippage Alert" -subject:"Your settlement has been processed"';
  var threads = [];
  try {
    threads = GmailApp.search(q, 0, Math.min(Number(maxThreads) || 25, 40));
  } catch (_eSearch) {
    return { synced: 0, note: 'Gmail search skipped: ' + String(_eSearch && _eSearch.message || _eSearch) };
  }

  var matchers = smyk258_buildBranchMatcherList_();
  var added = 0;
  for (var t = 0; t < threads.length; t++) {
    var th = threads[t];
    var thId = smyk258_clean_(th.getId());
    var logId = 'ZML-' + thId.slice(-10).toUpperCase();
    var tUrl = 'https://mail.google.com/mail/u/0/#all/' + thId;
    if (existingUrls[logId] || existingUrls[tUrl]) continue;

    var msgs = th.getMessages();
    if (!msgs || !msgs.length) continue;
    var lastMsg = msgs[msgs.length - 1];
    var subj = smyk258_clean_(lastMsg.getSubject() || th.getFirstMessageSubject());
    if (/Sign-In Code|Verification Code|Official Samyak Digital Certificate Issued|Your ad was approved|Your settlement has been processed/i.test(subj)) continue;
    var sKey = normSubjKey_(subj);
    if (sKey.length >= 10 && existingSubjKeys[sKey]) continue;

    var fromRaw = smyk258_clean_(lastMsg.getFrom());
    var toRaw = smyk258_clean_(lastMsg.getTo()) + ' ' + smyk258_clean_(lastMsg.getCc());
    var plain = '';
    try { plain = smyk258_clean_(lastMsg.getPlainBody()).slice(0, 320); } catch (_eB) {}
    var dt = lastMsg.getDate();
    var dtStr = Utilities.formatDate(dt, 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
    var ageHrs = Math.round((Date.now() - dt.getTime()) / 3600000);
    var isFromSamyak = /@samyakinfotech\.com/i.test(fromRaw) || /mmittal2000@gmail\.com/i.test(fromRaw);
    var slaStatus = isFromSamyak ? 'Replied by Samyak' : (ageHrs > 48 ? 'OVERDUE >48h — Reply Needed' : 'Pending Reply (<48h)');

    var det = smyk258_detectBranchAndCategory_(fromRaw, toRaw, subj, plain, matchers);
    var cleanSnippet = smyk258_maskPhonesInText_(plain.slice(0, 220));

    mailSh.appendRow([
      logId, dtStr, det.zohoMailbox,
      isFromSamyak ? 'Outbound / Replied' : 'Inbound External',
      smyk258_guardCell_(fromRaw.slice(0, 90)),
      det.branch, det.category,
      smyk258_guardCell_(subj.slice(0, 160)),
      smyk258_guardCell_(cleanSnippet),
      slaStatus,
      det.zohoMailbox.indexOf('accounts@') === 0 ? 'Accounts Team' : 'Projects & Partner Desk',
      tUrl
    ]);

    if (commSh && det.branch !== 'General / Unmapped') {
      commSh.appendRow([
        'PLG-Z' + thId.slice(-6).toUpperCase(),
        dtStr,
        Utilities.formatDate(dt, 'Asia/Kolkata', 'dd-MMM-yyyy'),
        det.branch,
        isFromSamyak ? 'HO' : 'PARTNER',
        smyk258_guardCell_(fromRaw.slice(0, 60)),
        det.zohoMailbox,
        det.category,
        'Zoho Mail (@samyakinfotech.com)',
        smyk258_guardCell_('[' + subj.slice(0, 90) + '] ' + cleanSnippet.slice(0, 160)),
        tUrl
      ]);
    }
    existingUrls[logId] = true;
    if (sKey.length >= 10) existingSubjKeys[sKey] = true;
    added++;
  }
  return { synced: added, scanned: threads.length };
}

function smyk258_pollDirectZohoMailApi_() {
  var props = PropertiesService.getScriptProperties();
  var cid = smyk258_clean_(props.getProperty('SMYK_ZOHO_MAIL_CLIENT_ID'));
  var csec = smyk258_clean_(props.getProperty('SMYK_ZOHO_MAIL_CLIENT_SECRET'));
  var rtok = smyk258_clean_(props.getProperty('SMYK_ZOHO_MAIL_REFRESH_TOKEN'));
  var dc = smyk258_clean_(props.getProperty('SMYK_ZOHO_MAIL_DC') || 'in').toLowerCase();
  if (dc !== 'in' && dc !== 'com' && dc !== 'eu' && dc !== 'au') dc = 'in';

  if (!cid || !csec || !rtok) {
    return { configured: false, synced: 0, mode: 'FORWARDING_ACTIVE_API_OPTIONAL' };
  }

  var tokResp = UrlFetchApp.fetch('https://accounts.zoho.' + dc + '/oauth/v2/token', {
    method: 'post',
    muteHttpExceptions: true,
    payload: {
      refresh_token: rtok,
      client_id: cid,
      client_secret: csec,
      grant_type: 'refresh_token'
    }
  });
  var tokJson = {};
  try { tokJson = JSON.parse(tokResp.getContentText() || '{}'); } catch (_eJ) {}
  if (!tokJson.access_token) {
    return { configured: true, ok: false, synced: 0, error: 'Zoho OAuth token refresh failed — verify Client ID/Secret/Refresh Token (' + dc + ').' };
  }

  var accResp = UrlFetchApp.fetch('https://mail.zoho.' + dc + '/api/accounts', {
    method: 'get',
    muteHttpExceptions: true,
    headers: { Authorization: 'Zoho-oauthtoken ' + tokJson.access_token }
  });
  var accData = {};
  try { accData = JSON.parse(accResp.getContentText() || '{}'); } catch (_eA) {}
  var accounts = (accData && accData.data && Array.isArray(accData.data)) ? accData.data : [];
  if (!accounts.length) {
    return { configured: true, ok: true, synced: 0, accountsFound: 0 };
  }

  var hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  smyk258_ensureZohoAndCheckTabs_(hubSS);
  var mailSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.ZOHO_VAULT_TAB);
  var existingIds = {};
  if (mailSh.getLastRow() >= 2) {
    var vals = mailSh.getRange(2, 1, mailSh.getLastRow() - 1, 1).getDisplayValues();
    for (var r = 0; r < vals.length; r++) existingIds[smyk258_clean_(vals[r][0])] = true;
  }

  var matchers = smyk258_buildBranchMatcherList_();
  var synced = 0;
  for (var a = 0; a < Math.min(accounts.length, 15); a++) {
    var acc = accounts[a];
    var accId = acc.accountId;
    var accEmail = smyk258_clean_(acc.primaryEmailAddress || acc.incomingUserName || 'projects@samyakinfotech.com');
    if (!accId) continue;

    var msgResp = UrlFetchApp.fetch('https://mail.zoho.' + dc + '/api/accounts/' + encodeURIComponent(accId) + '/messages/view?limit=25&includeto=true', {
      method: 'get',
      muteHttpExceptions: true,
      headers: { Authorization: 'Zoho-oauthtoken ' + tokJson.access_token }
    });
    var msgJson = {};
    try { msgJson = JSON.parse(msgResp.getContentText() || '{}'); } catch (_eM) {}
    var list = (msgJson && Array.isArray(msgJson.data)) ? msgJson.data : [];
    for (var mIdx = 0; mIdx < list.length; mIdx++) {
      var m = list[mIdx];
      var mId = 'ZAPI-' + String(m.messageId || '').slice(-10);
      if (!m.messageId || existingIds[mId]) continue;
      var subj = smyk258_clean_(m.subject || '(No Subject)');
      if (/Sign-In Code|Verification Code|Digital Certificate Issued/i.test(subj)) continue;
      var fromAddr = smyk258_clean_(m.fromAddress || m.sender || '');
      var toAddr = smyk258_clean_(m.toAddress || '');
      var summary = smyk258_maskPhonesInText_(smyk258_clean_(m.summary || ''));
      var recvMs = Number(m.receivedTime) || Date.now();
      var dtStr = Utilities.formatDate(new Date(recvMs), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm');
      var det = smyk258_detectBranchAndCategory_(fromAddr, toAddr + ' ' + accEmail, subj, summary, matchers);
      var isOutbound = fromAddr.toLowerCase().indexOf('@samyakinfotech.com') !== -1;

      mailSh.appendRow([
        mId, dtStr, accEmail, isOutbound ? 'Outbound Zoho' : 'Inbound Zoho',
        smyk258_guardCell_(fromAddr), det.branch, det.category,
        smyk258_guardCell_(subj.slice(0, 160)),
        smyk258_guardCell_(summary.slice(0, 220)),
        isOutbound ? 'Sent from Zoho' : 'Captured Direct via Zoho API',
        accEmail, 'https://mail.zoho.' + dc
      ]);
      existingIds[mId] = true;
      synced++;
    }
  }
  return { configured: true, ok: true, synced: synced, accountsFound: accounts.length };
}

function smyk258_loadSnapshotServer_(forceRefresh) {
  var now = Date.now();
  if (!forceRefresh && __SMYK_V258_RAM__.snap && __SMYK_V258_RAM__.exp > now) {
    return __SMYK_V258_RAM__.snap;
  }
  if (!forceRefresh) {
    try {
      var cRaw = CacheService.getScriptCache().get(SMYK_V258_ZOHO_CFG.CACHE_KEY_SNAP);
      if (cRaw) {
        var parsed = JSON.parse(cRaw);
        __SMYK_V258_RAM__ = { snap: parsed, exp: now + 300000 };
        return parsed;
      }
    } catch (_eC) {}
  }

  var hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  smyk258_ensureZohoAndCheckTabs_(hubSS);
  var mailSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.ZOHO_VAULT_TAB);
  var chkSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.HEALTH_CHECKS_TAB);
  var srcSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.SOURCE_REGISTRY_TAB);

  var mails = [];
  if (mailSh && mailSh.getLastRow() >= 2) {
    var mVals = mailSh.getRange(2, 1, mailSh.getLastRow() - 1, 12).getDisplayValues();
    for (var i = mVals.length - 1; i >= 0 && mails.length < 80; i--) {
      var r = mVals[i];
      if (!smyk258_clean_(r[0])) continue;
      mails.push({
        id: smyk258_clean_(r[0]),
        receivedIst: smyk258_clean_(r[1]),
        mailbox: smyk258_clean_(r[2]),
        direction: smyk258_clean_(r[3]),
        counterparty: smyk258_maskPhonesInText_(smyk258_clean_(r[4])),
        branch: smyk258_clean_(r[5]),
        category: smyk258_clean_(r[6]),
        subject: smyk258_maskPhonesInText_(smyk258_clean_(r[7])),
        summary: smyk258_maskPhonesInText_(smyk258_clean_(r[8])),
        slaStatus: smyk258_clean_(r[9]),
        owner: smyk258_clean_(r[10]),
        sourceUrl: smyk258_clean_(r[11])
      });
    }
  }

  var checks = [];
  if (chkSh && chkSh.getLastRow() >= 2) {
    var cVals = chkSh.getRange(2, 1, chkSh.getLastRow() - 1, 10).getDisplayValues();
    for (var j = 0; j < cVals.length; j++) {
      var c = cVals[j];
      if (!smyk258_clean_(c[0])) continue;
      checks.push({
        id: smyk258_clean_(c[0]),
        severity: smyk258_clean_(c[1]),
        title: smyk258_clean_(c[2]),
        affected: smyk258_clean_(c[3]),
        finding: smyk258_maskPhonesInText_(smyk258_clean_(c[4])),
        action: smyk258_clean_(c[5]),
        owner: smyk258_clean_(c[6]),
        status: smyk258_clean_(c[7]) || 'Open',
        verifiedIst: smyk258_clean_(c[8]),
        sourceUrl: smyk258_clean_(c[9]),
        rowNumber: j + 2
      });
    }
  }

  var sources = [];
  if (srcSh && srcSh.getLastRow() >= 2) {
    var sVals = srcSh.getRange(2, 1, srcSh.getLastRow() - 1, 11).getDisplayValues();
    for (var k = 0; k < sVals.length; k++) {
      var sr = sVals[k];
      if (!smyk258_clean_(sr[0])) continue;
      sources.push({
        id: smyk258_clean_(sr[0]),
        name: smyk258_clean_(sr[1]),
        type: smyk258_clean_(sr[2]),
        fileId: smyk258_clean_(sr[3]),
        owner: smyk258_clean_(sr[4]),
        purpose: smyk258_clean_(sr[5]),
        tier: smyk258_clean_(sr[6]),
        cadence: smyk258_clean_(sr[7]),
        lastEditedIst: smyk258_clean_(sr[8]),
        lastHarvestedIst: smyk258_clean_(sr[9]),
        url: smyk258_clean_(sr[10])
      });
    }
  }

  var props = PropertiesService.getScriptProperties();
  var apiConfigured = Boolean(
    smyk258_clean_(props.getProperty('SMYK_ZOHO_MAIL_CLIENT_ID')) &&
    smyk258_clean_(props.getProperty('SMYK_ZOHO_MAIL_REFRESH_TOKEN'))
  );
  var zeptoActive = Boolean(smyk258_clean_(props.getProperty('SMYK_ZOHO_SEND_TOKEN_V150')));

  var snap = {
    ok: true,
    version: SMYK_V258_ZOHO_CFG.VERSION,
    generatedIst: smyk258_nowIst_(),
    zohoStatus: {
      zeptoOutboundActive: zeptoActive,
      directOAuthConfigured: apiConfigured,
      zohoDc: smyk258_clean_(props.getProperty('SMYK_ZOHO_MAIL_DC') || 'in'),
      forwardingTarget: 'vault.admin@samyakportal.com',
      mailboxesTracked: SMYK_V258_ZOHO_CFG.KNOWN_ZOHO_MAILBOXES
    },
    sources: sources,
    mails: mails,
    checks: checks
  };

  __SMYK_V258_RAM__ = { snap: snap, exp: now + 300000 };
  try {
    var sJson = JSON.stringify(snap);
    if (sJson.length < 92000) {
      CacheService.getScriptCache().put(SMYK_V258_ZOHO_CFG.CACHE_KEY_SNAP, sJson, 1800);
    }
  } catch (_ePut) {}
  return snap;
}

/**
 * Public RPCs (Session-verified, strictly 1-record mutations, zero bulk exports)
 */
function getZohoMailAndDataChecksBootstrapV258(creds, forceRefresh) {
  var user = authenticateUser_(creds);
  if (!smyk258_isAllowedManagerOrAdmin_(user)) {
    throw new Error('Only Head Office, Support, Accounts, or Admin team members can view the Unified Data & Domain Mail Hub.');
  }
  return smyk258_loadSnapshotServer_(Boolean(forceRefresh));
}

function triggerZohoMailSyncNowV258(creds) {
  var user = authenticateUser_(creds);
  if (!smyk258_isAllowedManagerOrAdmin_(user)) {
    throw new Error('Administrator, Support, or Accounts access is required to run Live Multi-Source & Zoho Sync.');
  }
  var hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  var srcRes = smyk258_harvestConnectedSourcesFreshness_(hubSS);
  var fwdRes = smyk258_syncForwardedZohoThreads_(30);
  var apiRes = smyk258_pollDirectZohoMailApi_();
  __SMYK_V258_RAM__ = { snap: null, exp: 0 };
  try { CacheService.getScriptCache().remove(SMYK_V258_ZOHO_CFG.CACHE_KEY_SNAP); } catch (_e) {}
  var fresh = smyk258_loadSnapshotServer_(true);
  return {
    ok: true,
    sourcesChecked: srcRes.checked || 0,
    sourcesUpdatedRecently: srcRes.changed || 0,
    forwardedSynced: fwdRes.synced || 0,
    directApiSynced: apiRes.synced || 0,
    directApiConfigured: Boolean(apiRes.configured),
    snapshot: fresh
  };
}

function registerAdditionalDataSourceV258(creds, payload) {
  var user = authenticateUser_(creds);
  if (!smyk258_isAllowedManagerOrAdmin_(user)) {
    throw new Error('Only Head Office Managers or Admins can connect a new Google Sheet source.');
  }
  payload = payload || {};
  if (Array.isArray(payload)) throw new Error('Please register one data source at a time.');

  var name = smyk258_clean_(payload.name);
  var rawUrlOrId = smyk258_clean_(payload.urlOrId);
  var owner = smyk258_clean_(payload.owner || user.staffName || user.email);
  var purpose = smyk258_clean_(payload.purpose || 'Team Operational Feed');
  var sheetId = smyk258_extractSheetIdFromInput_(rawUrlOrId);
  if (!name || !sheetId) {
    throw new Error('Please enter a descriptive Source Name and paste a valid Google Sheet link or ID.');
  }

  var hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  smyk258_ensureZohoAndCheckTabs_(hubSS);
  var srcSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.SOURCE_REGISTRY_TAB);
  var nextSeq = srcSh.getLastRow();
  var srcCode = 'SRC-' + (nextSeq < 10 ? '0' + nextSeq : String(nextSeq));
  var nowStr = smyk258_nowIst_();
  var modStr = nowStr;
  try {
    var f = DriveApp.getFileById(sheetId);
    if (!name) name = f.getName();
    modStr = Utilities.formatDate(f.getLastUpdated(), 'Asia/Kolkata', 'dd-MMM-yyyy HH:mm:ss');
  } catch (_eD) {}

  srcSh.appendRow([
    srcCode,
    smyk258_guardCell_(name),
    'GOOGLE_SHEET',
    sheetId,
    smyk258_guardCell_(owner),
    smyk258_guardCell_(purpose),
    'Tier 2 — Connected Live Feed',
    'Every 15 Min',
    modStr,
    nowStr,
    'https://docs.google.com/spreadsheets/d/' + sheetId + '/edit'
  ]);

  __SMYK_V258_RAM__ = { snap: null, exp: 0 };
  try { CacheService.getScriptCache().remove(SMYK_V258_ZOHO_CFG.CACHE_KEY_SNAP); } catch (_e) {}
  return {
    ok: true,
    sourceId: srcCode,
    snapshot: smyk258_loadSnapshotServer_(true)
  };
}

function saveZohoMailApiCredentialsV258(creds, payload) {
  var user = authenticateUser_(creds);
  var em = String(user && user.email || '').toLowerCase();
  if (em !== 'mmittal2000@gmail.com' && em !== 'vault.admin@samyakportal.com' && em !== 'vault.admin@samyakinfotech.com') {
    throw new Error('Only Super-Admin (Manish Mittal) can update Zoho Mail OAuth credentials.');
  }
  payload = payload || {};
  var cid = smyk258_clean_(payload.clientId);
  var csec = smyk258_clean_(payload.clientSecret);
  var rtok = smyk258_clean_(payload.refreshToken);
  var dc = smyk258_clean_(payload.dc || 'in').toLowerCase();
  if (!cid || !csec || !rtok) {
    throw new Error('Please paste Client ID, Client Secret, and Refresh Token from Zoho API Console (api-console.zoho.in).');
  }
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SMYK_ZOHO_MAIL_CLIENT_ID', cid);
  props.setProperty('SMYK_ZOHO_MAIL_CLIENT_SECRET', csec);
  props.setProperty('SMYK_ZOHO_MAIL_REFRESH_TOKEN', rtok);
  props.setProperty('SMYK_ZOHO_MAIL_DC', dc === 'com' ? 'com' : 'in');

  var pollRes = smyk258_pollDirectZohoMailApi_();
  __SMYK_V258_RAM__ = { snap: null, exp: 0 };
  try { CacheService.getScriptCache().remove(SMYK_V258_ZOHO_CFG.CACHE_KEY_SNAP); } catch (_e) {}
  return {
    ok: Boolean(pollRes.ok !== false),
    pollResult: pollRes,
    snapshot: smyk258_loadSnapshotServer_(true)
  };
}

function updateSingleDataHealthCheckStatusV258(creds, payload) {
  var user = authenticateUser_(creds);
  if (!smyk258_isAllowedManagerOrAdmin_(user)) {
    throw new Error('You do not have permission to update Data Health Check items.');
  }
  payload = payload || {};
  if (Array.isArray(payload)) {
    throw new Error('Please update one check item at a time.');
  }
  var checkId = smyk258_clean_(payload.checkId);
  var newStatus = smyk258_clean_(payload.newStatus || 'Resolved');
  var note = smyk258_clean_(payload.note || '');
  var notifyLoop = Boolean(payload.notifyCooLoop);
  if (!checkId) throw new Error('Missing Check ID.');

  var hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  var chkSh = hubSS.getSheetByName(SMYK_V258_ZOHO_CFG.HEALTH_CHECKS_TAB);
  if (!chkSh || chkSh.getLastRow() < 2) throw new Error('Data Health Checks list is empty.');

  var vals = chkSh.getRange(2, 1, chkSh.getLastRow() - 1, 10).getDisplayValues();
  var targetRow = -1;
  var rowData = null;
  for (var i = 0; i < vals.length; i++) {
    if (smyk258_clean_(vals[i][0]) === checkId) {
      targetRow = i + 2;
      rowData = vals[i];
      break;
    }
  }
  if (targetRow === -1) throw new Error('Check item not found: ' + checkId);

  var actor = smyk258_clean_(user.staffName || user.email);
  var stamp = smyk258_nowIst_() + ' by ' + actor;
  chkSh.getRange(targetRow, 8).setValue(smyk258_guardCell_(newStatus));
  chkSh.getRange(targetRow, 9).setValue(smyk258_guardCell_(stamp + (note ? ' — ' + note : '')));

  if (notifyLoop && typeof safeCompliantSendMailV142_ === 'function') {
    try {
      safeCompliantSendMailV142_({
        to: SMYK_V258_ZOHO_CFG.COO_EMAIL,
        subject: '[Partner Unified Hub] ' + checkId + ' (' + newStatus + ') — ' + smyk258_clean_(rowData[2]),
        htmlBody: '<div style="font-family:Inter,Arial,sans-serif;max-width:600px;border:1px solid #cbd5e1;border-radius:12px;padding:18px;color:#0f172a">' +
          '<h3 style="margin:0 0 8px;color:#1e3a8a">' + smyk258_clean_(rowData[0]) + ': ' + smyk258_clean_(rowData[2]) + '</h3>' +
          '<p style="font-size:13px;margin:4px 0"><strong>Updated Status:</strong> ' + newStatus + ' (' + stamp + ')</p>' +
          '<p style="font-size:13px;margin:4px 0"><strong>Affected Scope:</strong> ' + smyk258_clean_(rowData[3]) + '</p>' +
          (note ? '<p style="font-size:13px;margin:8px 0;padding:10px;background:#f8fafc;border-radius:8px"><strong>Team Note:</strong> ' + note + '</p>' : '') +
          '</div>',
        category: 'FOUNDER_ALERT',
        contextLabel: 'Unified Partner Check Loop'
      });
    } catch (_eMail) {}
  }

  __SMYK_V258_RAM__ = { snap: null, exp: 0 };
  try { CacheService.getScriptCache().remove(SMYK_V258_ZOHO_CFG.CACHE_KEY_SNAP); } catch (_e) {}
  return {
    ok: true,
    checkId: checkId,
    newStatus: newStatus,
    snapshot: smyk258_loadSnapshotServer_(true)
  };
}

function smykZohoMailAndHealthCronEvery15MinV258_() {
  try { smyk258_harvestConnectedSourcesFreshness_(); } catch (_e0) {}
  try { smyk258_syncForwardedZohoThreads_(20); } catch (_e1) {}
  try { smyk258_pollDirectZohoMailApi_(); } catch (_e2) {}
}

/**
 * Header-Safe UI Injection (Zero .top-bar touch; 100% delegated click listeners, 0 inline quote traps)
 */
function smyk258_buildClientHtmlBlock_() {
  return [
    '<style id="smykZohoChecksCss258">',
    '#smykZohoGuardModal258{position:fixed;inset:0;z-index:10060;background:rgba(15,23,42,.62);display:none;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(3px)}',
    '#smykZohoGuardModal258.open{display:flex}',
    '.smyk258-card{background:#fff;width:min(1200px,98vw);max-height:92vh;border-radius:16px;box-shadow:0 24px 60px rgba(15,23,42,.28);display:flex;flex-direction:column;overflow:hidden;border:1px solid #cbd5e1;font-family:Inter,system-ui,sans-serif}',
    '.smyk258-hdr{background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#fff;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}',
    '.smyk258-tabs{display:flex;gap:8px;padding:10px 20px;background:#f8fafc;border-bottom:1px solid #e2e8f0;flex-wrap:wrap}',
    '.smyk258-tab{padding:8px 14px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#334555;font-size:12.5px;font-weight:700;cursor:pointer}',
    '.smyk258-tab.active{background:#1d4ed8;color:#fff;border-color:#1d4ed8}',
    '.smyk258-body{padding:16px 20px;overflow-y:auto;flex:1;background:#f8fafc}',
    '.smyk258-kpi-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px}',
    '.smyk258-kpi{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px}',
    '.smyk258-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700}',
    '.smyk258-badge.CRIT{background:#fee2e2;color:#991b1b}',
    '.smyk258-badge.HIGH{background:#ffedd5;color:#9a3412}',
    '.smyk258-badge.MED{background:#fef9c3;color:#854d0e}',
    '.smyk258-badge.OK{background:#dcfce7;color:#166534}',
    '.smyk258-rowcard{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;margin-bottom:10px}',
    '.smyk258-btn{padding:7px 13px;border-radius:8px;border:1px solid #1d4ed8;background:#1d4ed8;color:#fff;font-size:12px;font-weight:700;cursor:pointer}',
    '.smyk258-btn.sec{background:#fff;color:#1e293b;border-color:#cbd5e1}',
    '</style>',
    '<div id="smykZohoGuardModal258" role="dialog" aria-modal="true" aria-label="Unified Data Harvester and Domain Mail Hub">',
    '<div class="smyk258-card">',
    '<div class="smyk258-hdr">',
    '<div>',
    '<div style="font-size:16px;font-weight:800;letter-spacing:-0.01em">Samyak Unified Multi-Sheet Data Hub &amp; @samyakinfotech.com Mail Sync</div>',
    '<div style="font-size:12px;color:#cbd5e1;margin-top:2px">One shared truth across all 14 workbooks + 17 Zoho mailboxes — auto-reconciled every 15 minutes</div>',
    '</div>',
    '<div style="display:flex;gap:8px;align-items:center">',
    '<button type="button" class="smyk258-btn" style="background:#059669;border-color:#059669" data-smyk258-act="sync_now">Sync All Sheets &amp; Mails Now</button>',
    '<button type="button" class="smyk258-btn sec" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.28)" data-smyk258-act="close">Close</button>',
    '</div>',
    '</div>',
    '<div class="smyk258-tabs">',
    '<button type="button" class="smyk258-tab active" id="smyk258TabBtnChecks" data-smyk258-tab="checks">Shared Team Actions &amp; Checks (8)</button>',
    '<button type="button" class="smyk258-tab" id="smyk258TabBtnSources" data-smyk258-tab="sources">Connected Live Sheets &amp; Precedence (14)</button>',
    '<button type="button" class="smyk258-tab" id="smyk258TabBtnMails" data-smyk258-tab="mails">@samyakinfotech.com Mail Feed</button>',
    '<button type="button" class="smyk258-tab" id="smyk258TabBtnSetup" data-smyk258-tab="setup">Zoho Mail 100% Capture Setup</button>',
    '</div>',
    '<div class="smyk258-body" id="smyk258Body">Loading Unified Data Hub &amp; Domain Mail Sync...</div>',
    '</div>',
    '</div>',
    '<script id="smykZohoChecksJs258">',
    'window.__SMYK_ZOHO258_BOOT__=1;(function(){',
    'if(window.__SMYK_ZOHO_CHECKS_V258__)return;',
    'window.__SMYK_ZOHO_CHECKS_V258__=true;',
    'var ST={tab:"checks",snap:null};',
    'function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}',
    'function getCreds(){',
    '  try{if(typeof getActiveSessionCreds_==="function")return getActiveSessionCreds_();}catch(e){}',
    '  try{if(window.STATE&&window.STATE.session)return window.STATE.session;}catch(e2){}',
    '  try{var raw=localStorage.getItem("smyk_portal_session_v1");if(raw)return JSON.parse(raw);}catch(e3){}',
    '  return {};',
    '}',
    'window.smyk258OpenModal=function(defaultTab){',
    '  if(defaultTab)ST.tab=defaultTab;',
    '  var m=document.getElementById("smykZohoGuardModal258");',
    '  if(m)m.classList.add("open");',
    '  switchTab258(ST.tab);',
    '  if(!ST.snap)load258(false);',
    '};',
    'function close258(){',
    '  var m=document.getElementById("smykZohoGuardModal258");',
    '  if(m)m.classList.remove("open");',
    '}',
    'function switchTab258(t){',
    '  ST.tab=t||"checks";',
    '  ["checks","sources","mails","setup"].forEach(function(k){',
    '    var b=document.getElementById("smyk258TabBtn"+k.charAt(0).toUpperCase()+k.slice(1));',
    '    if(b)b.classList.toggle("active",k===ST.tab);',
    '  });',
    '  render258();',
    '}',
    'function load258(force){',
    '  var b=document.getElementById("smyk258Body");',
    '  if(b&&!ST.snap)b.innerHTML="<div style=\\"padding:24px;color:#475569;font-size:13px\\">Loading live multi-sheet sources, @samyakinfotech.com mail feed &amp; team action checks...</div>";',
    '  if(window.google&&google.script&&google.script.run){',
    '    google.script.run.withSuccessHandler(function(res){ST.snap=res;render258();}).withFailureHandler(function(err){',
    '      if(b)b.innerHTML="<div style=\\"padding:18px;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;color:#991b1b;font-size:13px\\">"+esc(err&&err.message||err)+"</div>";',
    '    }).getZohoMailAndDataChecksBootstrapV258(getCreds(),Boolean(force));',
    '  }',
    '}',
    'function syncNow258(){',
    '  var b=document.getElementById("smyk258Body");',
    '  if(b)b.insertAdjacentHTML("afterbegin","<div style=\\"padding:8px 12px;margin-bottom:10px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;color:#1e40af;font-size:12px;font-weight:600\\">Checking all 14 connected workbooks &amp; syncing @samyakinfotech.com threads now...</div>");',
    '  if(window.google&&google.script&&google.script.run){',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if(res&&res.snapshot)ST.snap=res.snapshot;',
    '      render258();',
    '    }).withFailureHandler(function(err){',
    '      if(b)b.insertAdjacentHTML("afterbegin","<div style=\\"padding:8px 12px;margin-bottom:10px;background:#fef2f2;color:#991b1b;border-radius:8px;font-size:12px\\">"+esc(err&&err.message||err)+"</div>");',
    '    }).triggerZohoMailSyncNowV258(getCreds());',
    '  }',
    '}',
    'function markCheck258(chkId,newSt,notifyLoop){',
    '  var noteEl=document.getElementById("smyk258Note_"+chkId);',
    '  var note=noteEl?noteEl.value:"";',
    '  if(window.google&&google.script&&google.script.run){',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if(res&&res.snapshot)ST.snap=res.snapshot;',
    '      render258();',
    '    }).updateSingleDataHealthCheckStatusV258(getCreds(),{checkId:chkId,newStatus:newSt,note:note,notifyCooLoop:Boolean(notifyLoop)});',
    '  }',
    '}',
    'function addSource258(){',
    '  var nm=(document.getElementById("smyk258SrcName")||{}).value||"";',
    '  var url=(document.getElementById("smyk258SrcUrl")||{}).value||"";',
    '  var own=(document.getElementById("smyk258SrcOwner")||{}).value||"";',
    '  var purp=(document.getElementById("smyk258SrcPurp")||{}).value||"";',
    '  var msg=document.getElementById("smyk258SrcMsg");',
    '  if(msg)msg.textContent="Connecting Google Sheet to 15-minute live harvester...";',
    '  if(window.google&&google.script&&google.script.run){',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if(res&&res.snapshot)ST.snap=res.snapshot;',
    '      render258();',
    '    }).withFailureHandler(function(err){',
    '      if(msg)msg.textContent=String(err&&err.message||err);',
    '    }).registerAdditionalDataSourceV258(getCreds(),{name:nm,urlOrId:url,owner:own,purpose:purp});',
    '  }',
    '}',
    'function saveApi258(){',
    '  var cid=(document.getElementById("smyk258Cid")||{}).value||"";',
    '  var csec=(document.getElementById("smyk258Csec")||{}).value||"";',
    '  var rtok=(document.getElementById("smyk258Rtok")||{}).value||"";',
    '  var dc=(document.getElementById("smyk258Dc")||{}).value||"in";',
    '  var msg=document.getElementById("smyk258ApiMsg");',
    '  if(msg)msg.textContent="Verifying Zoho Mail OAuth connection...";',
    '  if(window.google&&google.script&&google.script.run){',
    '    google.script.run.withSuccessHandler(function(res){',
    '      if(res&&res.snapshot)ST.snap=res.snapshot;',
    '      render258();',
    '    }).withFailureHandler(function(err){',
    '      if(msg)msg.textContent=String(err&&err.message||err);',
    '    }).saveZohoMailApiCredentialsV258(getCreds(),{clientId:cid,clientSecret:csec,refreshToken:rtok,dc:dc});',
    '  }',
    '}',
    'function render258(){',
    '  var b=document.getElementById("smyk258Body");',
    '  if(!b||!ST.snap)return;',
    '  var s=ST.snap,chks=s.checks||[],mails=s.mails||[],srcs=s.sources||[],zs=s.zohoStatus||{};',
    '  var openCrit=chks.filter(function(c){return c.status!=="Resolved"&&c.severity==="CRITICAL";}).length;',
    '  var openAll=chks.filter(function(c){return c.status!=="Resolved";}).length;',
    '  var kpi="<div class=\\"smyk258-kpi-row\\">" +',
    '    "<div class=\\"smyk258-kpi\\"><div style=\\"font-size:11px;color:#64748b;font-weight:700\\">CONNECTED LIVE SOURCES</div><div style=\\"font-size:22px;font-weight:800;color:#1d4ed8;margin-top:2px\\">"+srcs.length+" <span style=\\"font-size:12px;color:#059669\\">Auto-Synced</span></div></div>" +',
    '    "<div class=\\"smyk258-kpi\\"><div style=\\"font-size:11px;color:#64748b;font-weight:700\\">OPEN TEAM ACTIONS</div><div style=\\"font-size:22px;font-weight:800;color:#0f172a;margin-top:2px\\">"+openAll+" <span style=\\"font-size:12px;color:#dc2626\\">("+openCrit+" Critical)</span></div></div>" +',
    '    "<div class=\\"smyk258-kpi\\"><div style=\\"font-size:11px;color:#64748b;font-weight:700\\">INDEXED @SAMYAKINFOTECH MAILS</div><div style=\\"font-size:22px;font-weight:800;color:#0f766e;margin-top:2px\\">"+mails.length+" <span style=\\"font-size:12px;color:#64748b\\">(17 Boxes)</span></div></div>" +',
    '    "<div class=\\"smyk258-kpi\\"><div style=\\"font-size:11px;color:#64748b;font-weight:700\\">TRUTH PRECEDENCE</div><div style=\\"font-size:12px;font-weight:800;color:#166534;margin-top:6px\\">Receipts &gt; Live Adm &gt; Zoho Mail &gt; Manual</div></div>" +',
    '  "</div>";',
    '  if(ST.tab==="checks"){',
    '    var rowsHtml=chks.map(function(c){',
    '      var sevCls=c.severity==="CRITICAL"?"CRIT":(c.severity==="HIGH"?"HIGH":"MED");',
    '      var stCls=c.status==="Resolved"?"OK":sevCls;',
    '      return "<div class=\\"smyk258-rowcard\\">" +',
    '        "<div style=\\"display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center\\">" +',
    '          "<div><span class=\\"smyk258-badge "+sevCls+"\\">"+esc(c.severity)+"</span> <strong style=\\"font-size:14px;color:#0f172a;margin-left:6px\\">"+esc(c.id)+" — "+esc(c.title)+"</strong></div>" +',
    '          "<span class=\\"smyk258-badge "+stCls+"\\">"+esc(c.status)+"</span>" +',
    '        "</div>" +',
    '        "<div style=\\"font-size:12.5px;color:#1e40af;font-weight:600;margin-top:6px\\">Scope: "+esc(c.affected)+" &bull; Owner: "+esc(c.owner)+"</div>" +',
    '        "<div style=\\"font-size:12.5px;color:#334155;margin-top:5px;line-height:1.5\\"><strong>Finding:</strong> "+esc(c.finding)+"</div>" +',
    '        "<div style=\\"font-size:12.5px;color:#0f766e;margin-top:4px;line-height:1.5\\"><strong>Action:</strong> "+esc(c.action)+"</div>" +',
    '        "<div style=\\"display:flex;gap:8px;align-items:center;margin-top:9px;flex-wrap:wrap\\">" +',
    '          (c.sourceUrl?"<a href=\\""+esc(c.sourceUrl)+"\\" target=\\"_blank\\" rel=\\"noopener\\" class=\\"smyk258-btn sec\\" style=\\"text-decoration:none\\">Open Source</a>":"") +',
    '          "<input id=\\"smyk258Note_"+esc(c.id)+"\\" type=\\"text\\" placeholder=\\"Add team action note (1 record update)...\\" style=\\"flex:1;min-width:190px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\\">" +',
    '          "<button type=\\"button\\" class=\\"smyk258-btn\\" data-smyk258-act=\\"mark_prog\\" data-chk=\\""+esc(c.id)+"\\">In Progress + Loop COO</button>" +',
    '          "<button type=\\"button\\" class=\\"smyk258-btn\\" style=\\"background:#15803d;border-color:#15803d\\" data-smyk258-act=\\"mark_done\\" data-chk=\\""+esc(c.id)+"\\">Mark Resolved</button>" +',
    '        "</div>" +',
    '      "</div>";',
    '    }).join("");',
    '    b.innerHTML=kpi+rowsHtml;',
    '  }else if(ST.tab==="sources"){',
    '    var sHtml=srcs.map(function(sr){',
    '      return "<div class=\\"smyk258-rowcard\\" style=\\"display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center\\">" +',
    '        "<div style=\\"flex:1;min-width:260px\\">" +',
    '          "<div><span class=\\"smyk258-badge OK\\">"+esc(sr.tier)+"</span> <strong style=\\"font-size:13.5px;color:#0f172a;margin-left:6px\\">"+esc(sr.id)+" — "+esc(sr.name)+"</strong></div>" +',
    '          "<div style=\\"font-size:12px;color:#334155;margin-top:4px\\">"+esc(sr.purpose)+"</div>" +',
    '          "<div style=\\"font-size:11.5px;color:#64748b;margin-top:3px\\">Owner: <strong>"+esc(sr.owner)+"</strong> &bull; Sync: "+esc(sr.cadence)+" &bull; Last File Edit: "+esc(sr.lastEditedIst||"Live")+"</div>" +',
    '        "</div>" +',
    '        (sr.url?"<a href=\\""+esc(sr.url)+"\\" target=\\"_blank\\" rel=\\"noopener\\" class=\\"smyk258-btn sec\\" style=\\"text-decoration:none\\">Open Sheet</a>":"") +',
    '      "</div>";',
    '    }).join("");',
    '    var addBox="<div class=\\"smyk258-rowcard\\" style=\\"border-color:#93c5fd;background:#eff6ff\\">" +',
    '      "<div style=\\"font-size:13.5px;font-weight:800;color:#1e3a8a\\">Connect Any New Sheet or Team Tracker Instantly</div>" +',
    '      "<div style=\\"font-size:12px;color:#334155;margin-top:3px\\">Created a new Google Sheet with any team member? Paste its link below so the 15-minute harvester keeps everyone unified:</div>" +',
    '      "<div style=\\"display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:8px\\">" +',
    '        "<input id=\\"smyk258SrcName\\" type=\\"text\\" placeholder=\\"Sheet / Source Title\\" style=\\"padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#fff\\">" +',
    '        "<input id=\\"smyk258SrcUrl\\" type=\\"text\\" placeholder=\\"Paste Google Sheet URL or ID\\" style=\\"padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#fff\\">" +',
    '        "<input id=\\"smyk258SrcOwner\\" type=\\"text\\" placeholder=\\"Owner (e.g. Girish / Accounts)\\" style=\\"padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#fff\\">" +',
    '        "<input id=\\"smyk258SrcPurp\\" type=\\"text\\" placeholder=\\"What data it holds\\" style=\\"padding:7px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#fff\\">" +',
    '      "</div>" +',
    '      "<div style=\\"margin-top:8px;display:flex;gap:10px;align-items:center\\"><button type=\\"button\\" class=\\"smyk258-btn\\" data-smyk258-act=\\"add_source\\">Connect Sheet to Unified Hub</button><span id=\\"smyk258SrcMsg\\" style=\\"font-size:12px;color:#1e40af;font-weight:600\\"></span></div>" +',
    '    "</div>";',
    '    b.innerHTML=kpi+addBox+sHtml;',
    '  }else if(ST.tab==="mails"){',
    '    var mHtml=mails.map(function(m){',
    '      var over=m.slaStatus.indexOf("OVERDUE")!==-1||m.slaStatus.indexOf("Action Needed")!==-1||m.slaStatus.indexOf("Needs")!==-1;',
    '      return "<div class=\\"smyk258-rowcard\\">" +',
    '        "<div style=\\"display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap\\">" +',
    '          "<div><span class=\\"smyk258-badge "+(over?"HIGH":"OK")+"\\">"+esc(m.mailbox)+"</span> <strong style=\\"font-size:13.5px;color:#0f172a;margin-left:6px\\">"+esc(m.subject)+"</strong></div>" +',
    '          "<span style=\\"font-size:11.5px;color:#64748b;font-weight:600\\">"+esc(m.receivedIst)+" &bull; "+esc(m.slaStatus)+"</span>" +',
    '        "</div>" +',
    '        "<div style=\\"font-size:12px;color:#1d4ed8;font-weight:600;margin-top:5px\\">Center: "+esc(m.branch)+" &bull; Category: "+esc(m.category)+" &bull; Counterparty: "+esc(m.counterparty)+"</div>" +',
    '        "<div style=\\"font-size:12.5px;color:#334155;margin-top:5px;line-height:1.45\\">"+esc(m.summary)+"</div>" +',
    '        (m.sourceUrl?"<div style=\\"margin-top:7px\\"><a href=\\""+esc(m.sourceUrl)+"\\" target=\\"_blank\\" rel=\\"noopener\\" style=\\"font-size:12px;color:#1d4ed8;font-weight:700;text-decoration:none\\">Open Original Thread &rarr;</a></div>":"") +',
    '      "</div>";',
    '    }).join("");',
    '    b.innerHTML=kpi+mHtml;',
    '  }else{',
    '    var mbList=(zs.mailboxesTracked||[]).map(function(x){',
    '      return "<div style=\\"padding:7px 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:12px\\"><strong>"+esc(x.email)+"</strong><div style=\\"color:#475569;font-size:11px\\">"+esc(x.owner)+" — "+esc(x.desk)+"</div></div>";',
    '    }).join("");',
    '    b.innerHTML=kpi +',
    '      "<div class=\\"smyk258-rowcard\\">" +',
    '        "<div style=\\"font-size:14px;font-weight:800;color:#0f172a\\">Recommended 2-Minute Setup: Capture 100% of Zoho @samyakinfotech.com Mails Automatically (Zero API Keys Needed)</div>" +',
    '        "<ol style=\\"font-size:12.5px;color:#334155;line-height:1.65;margin:8px 0 0 18px;padding:0\\">" +',
    '          "<li>Sign in to <strong>Zoho Mail Admin Console</strong> (<a href=\\"https://mailadmin.zoho.in\\" target=\\"_blank\\" rel=\\"noopener\\">mailadmin.zoho.in</a>).</li>" +',
    '          "<li>Open <strong>Mail Settings &rarr; Email Forwarding / Routing (or Dual Delivery)</strong> for <code>samyakinfotech.com</code>.</li>" +',
    '          "<li>Add forwarding copy destination: <strong>vault.admin@samyakportal.com</strong> (keeps personal Gmail clean while capturing every un-copied mail to <code>projects@</code>, <code>accounts@</code>, <code>partner@</code>, <code>dev@</code>, <code>contact@</code>, <code>feedback@</code>, <code>girish.goyal@</code>, and <code>hr@</code>).</li>" +',
    '          "<li>Done! Samyak One Portal indexes every new partner &amp; student-grievance mail every 15 minutes and alerts if any external mail stays unanswered &gt;48 hours.</li>" +',
    '        "</ol>" +',
    '      "</div>" +',
    '      "<div class=\\"smyk258-rowcard\\">" +',
    '        "<div style=\\"font-size:14px;font-weight:800;color:#0f172a\\">Optional Direct Zoho Mail REST API Connection (Retroactive Historical Pull)</div>" +',
    '        "<div style=\\"font-size:12px;color:#475569;margin-top:4px\\">Create a Self Client at <a href=\\"https://api-console.zoho.in\\" target=\\"_blank\\" rel=\\"noopener\\">api-console.zoho.in</a> with scope <code>ZohoMail.accounts.READ,ZohoMail.messages.READ</code> to pull historical Zoho messages directly:</div>" +',
    '        "<div style=\\"display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-top:10px\\">" +',
    '          "<input id=\\"smyk258Cid\\" type=\\"text\\" placeholder=\\"Zoho Client ID\\" style=\\"padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\\">" +',
    '          "<input id=\\"smyk258Csec\\" type=\\"password\\" placeholder=\\"Zoho Client Secret\\" style=\\"padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\\">" +',
    '          "<input id=\\"smyk258Rtok\\" type=\\"password\\" placeholder=\\"Zoho Refresh Token\\" style=\\"padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\\">" +',
    '          "<select id=\\"smyk258Dc\\" style=\\"padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px\\"><option value=\\"in\\">India (.zoho.in)</option><option value=\\"com\\">Global (.zoho.com)</option></select>" +',
    '        "</div>" +',
    '        "<div style=\\"margin-top:10px;display:flex;gap:10px;align-items:center\\"><button type=\\"button\\" class=\\"smyk258-btn\\" data-smyk258-act=\\"save_api\\">Save &amp; Test Direct Zoho API</button><span id=\\"smyk258ApiMsg\\" style=\\"font-size:12px;color:#1e40af;font-weight:600\\"></span></div>" +',
    '      "</div>" +',
    '      "<div class=\\"smyk258-rowcard\\"><div style=\\"font-size:13.5px;font-weight:800;color:#0f172a;margin-bottom:8px\\">17 Mapped @samyakinfotech.com Zoho Mailboxes</div><div style=\\"display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px\\">"+mbList+"</div></div>";',
    '  }',
    '}',
    'document.addEventListener("click",function(ev){',
    '  var t=ev&&ev.target&&ev.target.closest?ev.target.closest("[data-smyk258-tab],[data-smyk258-act]"):null;',
    '  if(!t)return;',
    '  var tb=t.getAttribute("data-smyk258-tab");',
    '  if(tb){switchTab258(tb);return;}',
    '  var act=t.getAttribute("data-smyk258-act");',
    '  if(act==="close")close258();',
    '  else if(act==="sync_now")syncNow258();',
    '  else if(act==="add_source")addSource258();',
    '  else if(act==="save_api")saveApi258();',
    '  else if(act==="mark_prog")markCheck258(t.getAttribute("data-chk"),"In Progress",true);',
    '  else if(act==="mark_done")markCheck258(t.getAttribute("data-chk"),"Resolved",true);',
    '});',
    'function injectMegaMenuCard258(){',
    '  var pop=document.getElementById("smykMegaMenuPopV231");',
    '  if(!pop||document.getElementById("smykMegaZohoChecksCard258"))return;',
    '  var card=document.createElement("div");',
    '  card.id="smykMegaZohoChecksCard258";',
    '  card.style.cssText="margin:8px 10px;padding:10px 12px;border-radius:10px;background:linear-gradient(135deg,#eff6ff,#f0fdf4);border:1px solid #bfdbfe;display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer";',
    '  card.innerHTML="<div><div style=\\"font-size:12.5px;font-weight:800;color:#1e3a8a\\">Unified Multi-Sheet Hub &amp; @samyakinfotech Mail</div><div style=\\"font-size:11px;color:#475569\\">14 live sheets + 17 Zoho mailboxes + shared team actions</div></div><span style=\\"padding:4px 9px;border-radius:999px;background:#1d4ed8;color:#fff;font-size:11px;font-weight:700\\">Open</span>";',
    '  card.addEventListener("click",function(){pop.style.display="none";window.smyk258OpenModal("checks");});',
    '  pop.appendChild(card);',
    '}',
    'if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",function(){setTimeout(injectMegaMenuCard258,700);});}else{setTimeout(injectMegaMenuCard258,700);}',
    'document.addEventListener("click",function(ev){if(ev&&ev.target&&ev.target.closest&&ev.target.closest("#smykMegaMenuBtnV231,#wsNav"))setTimeout(injectMegaMenuCard258,120);});',
    '})();',
    '</script>'
  ].join('\n');
}

function smyk258_injectClientIntoHtml_(rawHtml) {
  var h = String(rawHtml || '');
  if (!h || h.indexOf('smykZohoChecksJs258') !== -1) return h;
  var block = smyk258_buildClientHtmlBlock_();
  var idx = h.lastIndexOf('</body>');
  if (idx !== -1) {
    return h.slice(0, idx) + '\n' + block + '\n' + h.slice(idx);
  }
  return h + '\n' + block;
}

(function installZohoMailAndDataChecksV258_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  if (typeof g.V205_BLOCKED_TOOLBAR_FNS_ === 'object' && g.V205_BLOCKED_TOOLBAR_FNS_) {
    g.V205_BLOCKED_TOOLBAR_FNS_.RUN_ONCE_ACTIVATE_ZOHO_MAIL_AND_DATA_CHECKS_V258 = 1;
  }

  if (typeof g.smyk253_injectAndTuneHtml_ === 'function' && !g.smyk253_injectAndTuneHtml_.__v258Wrapped) {
    g.smyk253_injectAndTuneHtml_ = (function(_orig253) {
      return function(rawHtml) {
        return _orig253.call(this, smyk258_injectClientIntoHtml_(rawHtml));
      };
    })(g.smyk253_injectAndTuneHtml_);
    g.smyk253_injectAndTuneHtml_.__v258Wrapped = true;
  }

  if (typeof g.smyk251_tuneFullHtmlBeforeCompress_ === 'function' && !g.smyk251_tuneFullHtmlBeforeCompress_.__v258Wrapped) {
    g.smyk251_tuneFullHtmlBeforeCompress_ = (function(_orig251) {
      return function(rawHtml) {
        return _orig251.call(this, smyk258_injectClientIntoHtml_(rawHtml));
      };
    })(g.smyk251_tuneFullHtmlBeforeCompress_);
    g.smyk251_tuneFullHtmlBeforeCompress_.__v258Wrapped = true;
  }

  // Also ensure outer doGet injects cleanly even if ZZZZ2 UltraSlim served an older cached shell
  if (typeof g.doGet === 'function' && !g.doGet.__v258ZohoOuter) {
    g.doGet = (function(_prevDoGet258) {
      var wrapped258 = function(e) {
        var out = _prevDoGet258.apply(this, arguments);
        try {
          var p = (e && e.parameter) ? e.parameter : {};
          var hasSpecial = Boolean(p.worker || p.webhook || p.cert_dl || p.verify || p.pwa_manifest || p.unsubscribe);
          if (!hasSpecial && out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
            var c = out.getContent();
            if (c && c.length > 200000 && c.indexOf('smykZohoChecksJs258') === -1 && /<\/body>/i.test(c)) {
              out.setContent(smyk258_injectClientIntoHtml_(c));
            }
          }
        } catch (_eW) {}
        return out;
      };
      wrapped258.__v258ZohoOuter = true;
      return wrapped258;
    })(g.doGet);
  }
})();

/**
 * 1-CLICK ACTIVATION RUNNER:
 * Run once in Samyak One Portal Apps Script Editor after pasting ZZZ3 at the bottom.
 */
function RUN_ONCE_ACTIVATE_ZOHO_MAIL_AND_DATA_CHECKS_V258() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var hubSS = SpreadsheetApp.openById(SMYK_V258_ZOHO_CFG.HUB_SHEET_ID);
  var tabsRes = smyk258_ensureZohoAndCheckTabs_(hubSS);
  var srcRes = smyk258_harvestConnectedSourcesFreshness_(hubSS);
  var fwdRes = smyk258_syncForwardedZohoThreads_(30);

  var triggerInstalled = false;
  try {
    var trigs = ScriptApp.getProjectTriggers();
    var exists = false;
    for (var i = 0; i < trigs.length; i++) {
      if (trigs[i].getHandlerFunction() === 'smykZohoMailAndHealthCronEvery15MinV258_') {
        exists = true;
        break;
      }
    }
    if (!exists && trigs.length < 18) {
      ScriptApp.newTrigger('smykZohoMailAndHealthCronEvery15MinV258_').timeBased().everyMinutes(15).create();
      triggerInstalled = true;
    } else if (exists) {
      triggerInstalled = true;
    }
  } catch (_eTr) {}

  try {
    if (typeof g.smyk257_purgePartnerCaches_ === 'function') g.smyk257_purgePartnerCaches_(true);
    if (typeof g.smyk256_purgeLegacyBrokenAndStaleShellCaches_ === 'function') g.smyk256_purgeLegacyBrokenAndStaleShellCaches_();
    if (typeof g.smyk258_clearSlimCaches_ === 'function') g.smyk258_clearSlimCaches_();
    if (typeof g.bumpGenericSheetCacheEpochV159_ === 'function') g.bumpGenericSheetCacheEpochV159_();
  } catch (_ePurge) {}

  var shellOk = false;
  var htmlMiB = 0;
  try {
    var out = g.doGet({ parameter: {} });
    var html = (out && typeof out.getContent === 'function') ? out.getContent() : '';
    shellOk = html.indexOf('smykZohoChecksJs258') !== -1;
    htmlMiB = Math.round((Utilities.newBlob(html, 'text/html', 'p.html').getBytes().length / (1024 * 1024)) * 1000) / 1000;
  } catch (_eDo) {}

  var snap = smyk258_loadSnapshotServer_(true);
  var report = {
    ok: true,
    version: SMYK_V258_ZOHO_CFG.VERSION,
    tabsProvisioned: tabsRes,
    liveSourcesChecked: srcRes.checked || 0,
    forwardedMailsSyncedNow: fwdRes.synced || 0,
    totalConnectedSources: snap.sources.length,
    totalIndexedDomainMails: snap.mails.length,
    openTeamActionChecks: snap.checks.length,
    triggerActiveEvery15Min: triggerInstalled,
    shellInjected: shellOk,
    nativeHtmlMiB: htmlMiB
  };
  Logger.log('RUN_ONCE_ACTIVATE_ZOHO_MAIL_AND_DATA_CHECKS_V258 => ' + JSON.stringify(report, null, 2));
  return report;
}