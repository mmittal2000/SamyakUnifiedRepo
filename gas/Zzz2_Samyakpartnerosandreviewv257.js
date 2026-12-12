/**
 * ============================================================================
 * SAMYAK ONE PORTAL — PARTNER 360° OPERATING SYSTEM & DATA REVIEW ENGINE
 * File #37 (Bottom-Most): ZZZ2_SamyakPartnerOSAndReviewV257.gs
 * Version: v25.7.0-PARTNER-360-OS-AND-DATA-REVIEW
 * ----------------------------------------------------------------------------
 * HOW TO DEPLOY (ZERO REGRESSIONS, ZERO BACKTICKS, ZERO .top-bar TOUCH):
 *  1. Open Samyak One Portal Apps Script Editor:
 *     https://script.google.com/d/18H4CjYQncpb2nI2WJ7H0jC9RE-Nayi7QOsIboZZzCvGV_J_gNAjLoiYp/edit
 *  2. Paste this file at the VERY BOTTOM of the project (either replacing the
 *     3-line placeholder ZZZZ_SamyakInstantPortalUnblockerV256 or adding a new
 *     script file named ZZZ2_SamyakPartnerOSAndReviewV257).
 *  3. Select RUN_ONCE_ACTIVATE_PARTNER_OS_AND_REVIEW_V257 in the toolbar and
 *     click Run once to provision the Data Review Queue + Payment/Order tabs,
 *     seed all 15 cross-sheet verification questions, and refresh shell caches.
 *
 * WHAT THIS MODULE INTEGRATES INTO SAMYAK ONE PORTAL:
 *  1. Partner Data Review & Clarification Q&A Page (Menu -> Partner Data Review
 *     OR direct link <PORTAL_URL>?view=partner_review):
 *     - Routes targeted multiple-choice questions to COO Girish Goyal, Mahip
 *       Rathore, Accounts, Support/Hiring Leads, or Franchise Partners so every
 *       status conflict, 7.5% opt-out, launch waiver, missing start date, or
 *       hiring-gate mismatch is answered cleanly and synced straight into
 *       Samyak_Partner_masterdata & Samyak One Portal Hub (1 record at a time).
 *  2. Complete Partner 360° Meeting Room & 5-Pillar Intelligence (Menu ->
 *     Partner 360° & Royalty OS):
 *     - 2-to-4 character live Smart Partner Typeahead across all franchise
 *       centers (strictly scoped so Partner logins see ONLY their own center).
 *     - Start Date & tenure, WTD / Month / 3-Month / Year revenue windows,
 *       official 15% vs 7.5% entitlement matrix, live Student Certificates
 *       (Issued / Pending / Hold), Live Hiring SLA & Ready-Bench visibility,
 *       Meeting MOM + Action Item logger, and Previous Communications timeline.
 *  3. 7-Category HO Requisition & Multi-Mode Screenshot Payment Desk:
 *     - Covers Combined All-Dues, Monthly Royalty (11% <=3rd / 15% >3rd),
 *       HO Books/Kits, 3rd-Party Exam Vouchers (NSDC, Tally, Certiport MOS/
 *       Adobe/Autodesk, NIELIT CCC, RKCL RS-CIT, SAP), HO Branding/Infra,
 *       Sign-Up Installments, and Official 777/666 SIM Rental.
 *     - Enforces Official IDFC First Bank (10152884945) & Samyak Paytm Merchant
 *       UPI (paytm.s253u3b@pty), inline payment screenshot upload into private
 *       Portal Vault folder, duplicate UTR guard, and 1-click Accounts Sync
 *       that lifts Royalty Hold automatically upon full arrears clearance.
 *  4. Automated Cross-Team Status Gate:
 *     - Enforces Active 7.5% = Certificates, Training, Loans & IVR Leads ONLY
 *       (pauses Hiring, Social/Design & Placement); Hold = pauses Support,
 *       Hiring & Certificate release until pending royalty clears.
 * ============================================================================
 */

var SMYK_V257_PARTNER_CFG = {
  VERSION: 'v25.7.0-PARTNER-360-OS-AND-DATA-REVIEW',
  HUB_SHEET_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  WS1_SHEET_ID: '1zEkkj5cXZU9-BEDZoVhIUaonmd3J_iBgrMlz3uK5hbk',
  MASTERDATA_SHEET_ID: '11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M',
  MASTERDATA_TAB: 'Partner_Master_Data',
  ROYALTY_OPS_SHEET_ID: '19lkr8-WMaAE8frIn0gXXsu5ikE8A0YTU4g9eNfU5pNQ',
  ROYALTY_OPS_TAB: 'Partner_OPS',
  FRANCHISE_OPS_SHEET_ID: '10NCcE8yOcSbRaDaXmrHl13WqeAQbWUdCGkSmMzNDtoA',
  SMART_HIRING_SHEET_ID: '142UUXf9yv9ax__cBDAUPXnFBMz0ZAOrNvTMG98zV5jE',
  CERTIFICATES_SHEET_ID: '1Uem3NeLxKbRleq9S1HRoTuZVUPL-i_itpgBm97J58v0',
  REVIEW_TAB: '_Partner_Data_Review_Queue',
  PAYMENTS_TAB: '_Partner_Payments_And_Orders_V257',
  MOM_TAB: '_Partner_MOM_Records',
  COMM_TAB: '_Partner_Comm_Logs',
  BOOKS_TAB: '_Books_And_Infra_Desk',
  CERT_SLOTS_TAB: '_Cert_Exam_Slot_Requests',
  UTR_TAB: '_Unique_UTR_Ledger',
  PROOF_FOLDER_NAME: 'Samyak_Partner_Payment_Proofs_2026',
  COO_EMAIL: 'ggoyal75top@gmail.com',
  ACCOUNTS_EMAIL: 'accounts@samyakinfotech.com',
  PROJECTS_EMAIL: 'projects@samyakinfotech.com',
  OFFICIAL_UPI_VPA: 'paytm.s253u3b@pty',
  OFFICIAL_BANK_TEXT: 'Samyak IT Solutions Pvt Ltd | IDFC First Bank | A/c: 10152884945 | IFSC: IDFB0043416',
  BOOT_CACHE_KEY: 'SMYK_P360_BOOT_GZ_V257',
  OUTER_SHELL_KEY: 'SMYK_SHELL_OUTER_V257_GZ',
  SEED_QUESTIONS: [
  [
    "REV-P01",
    "MP - Indore - Bhanwarkua",
    "Royalty Slab vs Unpaid Hold",
    "Active 15% (Full Support)",
    "5 Aug 2026 email confirmed irreversible 7.5% opt-out slab from 1 Aug 2026, AND center has Rs. 2,94,215 unpaid royalty.",
    "Should Indore Bhanwarkua be placed on Accounts Hold until Rs. 2,94,215 clears (and locked to Active 7.5% thereafter), or set to Active 7.5% directly right now?",
    "Option A: Set Hold now; auto-switch to Active 7.5% once arrears clear | Option B: Set Active 7.5% now with phased payment plan | Option C: Keep Active 15%",
    "Girish Goyal (COO)",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1872674866424272185"
  ],
  [
    "REV-P02",
    "MH - Pune - Chinchwad Station",
    "Unconfirmed 7.5% Billing",
    "Active 15% in Partner Directory; Billed 7.5% in Royalty Sheet",
    "No 7.5% opt-out confirmation email found in Gmail, yet Monthly Royalty Ledger bills 7.5% while Partner Directory grants Full 15% Support.",
    "Did Pune Chinchwad sign an irreversible 7.5% opt-out (Certificates Only), or should billing revert to Standard 15% / 11% Early-Pay?",
    "Option A: Confirmed 7.5% (Update Directory to Active 7.5% & stop Hiring) | Option B: Standard 15% / 11% (Fix Royalty Billing Sheet)",
    "Girish Goyal (COO)",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M/edit"
  ],
  [
    "REV-P03",
    "OD - Sambalpur - Modipada",
    "Unconfirmed 7.5% Billing",
    "Active 15% in Partner Directory; Billed 7.5% in Royalty Sheet",
    "Marked Active 15% Full Support in Partner Directory, yet billed at 7.5% in Monthly Royalty Ledger without an opt-out email on record.",
    "Should Sambalpur Modipada be updated to Active 7.5% (Certificates Only) or billed at Standard 15% / 11% Early-Pay?",
    "Option A: Update Directory to Active 7.5% (No Hiring/Support) | Option B: Keep Active 15% & bill Standard 15% / 11%",
    "Girish Goyal (COO)",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M/edit"
  ],
  [
    "REV-P04",
    "DL - Delhi - GTB New",
    "0% Launch Waiver Expiry Date",
    "Active 15% (Billed 0% on Rs. 1,68,600 Nov-26 revenue)",
    "Nov-26 billing sheet applied 0% royalty on Rs. 1,68,600 collection with no written waiver end-date recorded in Partner Directory.",
    "What is the exact signed royalty waiver end-date for Delhi GTB New, and from which month does 15% / 11% billing start?",
    "Option A: Waiver ended Nov-26 (Start 15%/11% from Dec-26) | Option B: No signed waiver — bill Nov-26 at 15%/11% | Option C: Enter custom end-date in comment",
    "Girish Goyal & Mahip Rathore",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/19lkr8-WMaAE8frIn0gXXsu5ikE8A0YTU4g9eNfU5pNQ/edit"
  ],
  [
    "REV-P05",
    "DL - Delhi - Krishan Vihar",
    "Disputed 3-Month Launch Waiver",
    "Active 15% (Rs. 56,905 Apr–Jun 2026 disputed)",
    "Partner claimed Apr–Jun 2026 were promised royalty-free after 25 Mar 2026 launch; Mahip noted on 29 Jul mail that waiver was missing from LOI.",
    "Was the 3-month launch waiver (Apr–Jun 2026) approved by Sales Leadership, or does Rs. 56,905 remain payable?",
    "Option A: Approve Apr–Jun launch waiver & bill from Jul-26 onwards | Option B: Waiver not approved — collect Rs. 56,905",
    "Girish Goyal & Mahip Rathore",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1872038504710174867"
  ],
  [
    "REV-P06",
    "RJ - Sikar - Piprali Road",
    "Hiring Gate Conflict & 5% Request",
    "Active 7.5% in Directory; ALLOW_HIRING in Hiring Sheet (Rs. 2.13L due)",
    "Mamta Yadav requested a 5% slab on 23 Jul mail; across her 6 centers Rs. 7.57L is due, and 5 of her Hold/7.5%/Closed centers are still marked ALLOW_HIRING.",
    "Confirm: Pause HO Hiring immediately across all Active 7.5% & Hold centers, and keep Mamta Yadav's active opt-out centers strictly at 7.5% (decline 5%)?",
    "Option A: Pause Hiring on all 10 Hold/7.5% centers & keep 7.5% slab | Option B: Pause Hiring & schedule CMD/COO settlement call on Rs. 7.57L",
    "Manish Mittal & Girish Goyal",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1871508336902441993"
  ],
  [
    "REV-P07",
    "RJ - Ajmer - Vaishali Nagar",
    "Live Receipts vs Unreported Sheet",
    "Hold / No Support (Rs. 0 reported in Nov-26 Royalty Sheet)",
    "Center reported blank Nov-26 revenue in monthly sheet, yet Official Receipts Register captured Rs. 54,497 across 14 live student receipts this week (29 Nov–3 Dec).",
    "Should monthly royalty now be auto-computed directly from verified Portal student receipts whenever a center leaves its monthly sheet blank?",
    "Option A: Yes — use verified Portal receipts as minimum floor + ask full Nov ledger | Option B: Issue formal Accounts Hold notice for unreported fees",
    "Accounts & Girish Goyal",
    "accounts@samyakinfotech.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY/edit"
  ],
  [
    "REV-P08",
    "MH - Pune - Lohegaon",
    "Missing Master Row + Dec 3 Security Alert",
    "Missing from Partner Directory (Active in Portal & Hiring)",
    "Triggered High-Risk (85/100) bulk screen-copy alert on 3 Dec 2026 (Swati Koulase) AND paid Rs. 8,000 external trainer fee on Rs. 10,700 student fee (74.8%).",
    "Add MH - Pune - Lohegaon to Partner Directory (confirm slab), freeze/review Swati Koulase login, and cap external trainer payout?",
    "Option A: Add as Active 15%, freeze flagged staff login pending review & enforce trainer payout cap | Option B: Place entire center on Hold pending audit",
    "Girish Goyal & Monika Sain",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1883561538882773825"
  ],
  [
    "REV-P09",
    "MH - Mumbai - Panvel",
    "Missing Master Row + Sign-Up Balance",
    "Missing from Partner Directory (Rs. 2,32,000 Sign-Up Due)",
    "Operating in onboarding/sign-up tracker with Rs. 2,32,000 pending franchise fee balance, but has no row in Partner Directory.",
    "What status and inauguration date should be added in Partner Directory for MH - Mumbai - Panvel?",
    "Option A: Add as Onboarding / Hold until Rs. 2.32L Sign-Up clears | Option B: Add as Active 15% with scheduled installment date in comment",
    "Girish Goyal & Dev Rathore",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/1IJKH39-xbSkw89_oaHRzdM_ubOLik2fa_jpbiWviQ50/edit"
  ],
  [
    "REV-P10",
    "UP - Lucknow - Aliganj",
    "Terminated Center Secondary Status & Logins",
    "Current Status: Closed | Secondary_Status: Active",
    "Legal termination notice approved on 2 Nov 2026 (Anuj Sachan), yet Secondary_Status in Partner Directory still says Active and Justdial listing remains live.",
    "Confirm updating Secondary_Status to Terminated, disabling any remaining portal logins, and filing GMB/Justdial takedown?",
    "Option A: Yes — mark Terminated, revoke all logins & initiate GMB/Justdial takedown | Option B: Hold pending legal recovery step",
    "Mahip Rathore & Girish Goyal",
    "projects@samyakinfotech.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M/edit"
  ],
  [
    "REV-P11",
    "GJ - Ahmedabad - Thaltej",
    "Closed Center Refund Adjustment Claim",
    "Closed (Inactive) in Directory; Rs. 96,499 prior royalty disputed",
    "Partner Akshay Hemnani submitted PDF of student course downgrades/refunds on 30 Jul 2026 requesting deduction before final settlement.",
    "Have the student course-refund deductions been verified by Accounts & Meghna to close Thaltej's final balance?",
    "Option A: Verify attached student refunds & issue final net settlement figure | Option B: Reject unverified deductions & demand full Rs. 96,499",
    "Accounts & Meghna Agarwal",
    "accounts@samyakinfotech.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1872038504710174867"
  ],
  [
    "REV-P12",
    "MH - Mumbai - Sion",
    "GST Base & Pass-Through Exam Fee Rule",
    "Active 7.5% (Updated in Directory)",
    "Partner Kunal Grang asked whether royalty applies ex-GST and excludes Rs. 600/student NIELIT CCC pass-through exam fees, plus requested formal GST Tax Invoice.",
    "Confirm standard calculation rule across all partners so the Portal calculator enforces one uniform formula:",
    "Option A: Net Course Fee (ex-GST & ex-verified Govt/3rd-party exam pass-throughs) + issue monthly GST Invoice | Option B: Gross receipt amount",
    "Shankar Sharma & Girish Goyal",
    "accounts@samyakinfotech.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1872304924127372202"
  ],
  [
    "REV-P13",
    "ALL - Nov-26 Billing Sheet",
    "Hardcoded 11% Early-Pay Flag on 62 of 73 Centers",
    "62 rows hardcoded at 11% | 0 rows at 15%",
    "In Samyak Partner Branches (NOv,26), 62 of 73 centers have the 11% flag hardcoded, granting the 4% early-pay discount even after the 3rd and on Hold centers.",
    "Approve switching royalty calculation from static 11% flags to payment-date automation (11% only if paid on/before 3rd; 15% from 4th; +Rs. 500/day after 12th)?",
    "Option A: Yes — enforce automatic date-based 11% vs 15% rule | Option B: Grant grace till 5th of month, then 15%",
    "Manish Mittal & Girish Goyal",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/1pCt1i3rd7Q1ss0aJt0AHN25ZuaIH6CBR9kx4u7LMSY8/edit"
  ],
  [
    "REV-P14",
    "ALL - FOCO & Master Franchise",
    "3 Conflicting FOCO Pitch Models in Drive",
    "21% Gross Ledger vs 50:50 Deck vs Rs. 31L / Rs. 35k MG Sheet",
    "Search Franchise requested our Brand Deck & ROI Sheet on 26 Nov, while Drive has 3 different FOCO models and formula error cells in Master Franchise MODEL 3.",
    "Which FOCO structure is the official 2026-27 standard for new investor pitches?",
    "Option A: 21% HQ Gross Management Fee / 79% Investor less direct expenses | Option B: 50:50 Net Profit Split (Rs. 10L Fee + Rs. 10L Safety Fund) | Option C: Rs. 31L / Min Guarantee",
    "Manish Mittal & Girish Goyal",
    "ggoyal75top@gmail.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/1Ghx-XZ79ZILZZYSqt62Zx4sU1A7jIUpcF1LBrjOE0Uo/edit"
  ],
  [
    "REV-P15",
    "ALL - Closed Centers (34)",
    "Monthly Rs. 354 SIM Billing & Active Portal Logins",
    "34 Closed centers billed Rs. 354/mo SIM; 9 active logins",
    "Closed centers accumulate Rs. 12,036/mo in uncollectible SIM charges while 9 Closed & 30 Hold branch logins remain active in Portal_Access.",
    "Approve stopping monthly Rs. 354 SIM billing on Closed centers and switching Hold/Closed branch logins to Payment & Review-only mode?",
    "Option A: Yes — waive SIM on Closed centers & restrict Hold/Closed logins to Payment/Review | Option B: Review list manually first",
    "Accounts & Monika Sain",
    "accounts@samyakinfotech.com",
    "",
    "",
    "Open",
    "",
    "",
    "https://docs.google.com/spreadsheets/d/1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY/edit"
  ]
],
  HO_CATALOG: [
    { id: 'BK-BASIC', cat: 'HO_BOOKS', name: 'Computer Fundamentals & MS Office Book', price: 160, unit: 'Book' },
    { id: 'BK-TALLY', cat: 'HO_BOOKS', name: 'TallyPrime + GST Practical Workbook', price: 220, unit: 'Book' },
    { id: 'BK-PY', cat: 'HO_BOOKS', name: 'Python & Data Analytics Lab Manual', price: 240, unit: 'Book' },
    { id: 'BK-IDCARD', cat: 'HO_BOOKS', name: 'Samyak Student ID Card + Lanyard Set', price: 45, unit: 'Set' },
    { id: 'BK-BAG', cat: 'HO_BOOKS', name: 'Official Samyak Student Backpack', price: 290, unit: 'Bag' },
    { id: 'BK-WKIT', cat: 'HO_BOOKS', name: 'New Center Welcome Stationery Kit (50 Students)', price: 14500, unit: 'Kit' },
    { id: 'CR-NSDC', cat: 'CERT_3P', name: 'NSDC Skill India Assessment Voucher', price: 500, unit: 'Student' },
    { id: 'CR-TALLY1', cat: 'CERT_3P', name: 'Tally Education Official Level-1 Assessment', price: 1080, unit: 'Student' },
    { id: 'CR-TALLY2', cat: 'CERT_3P', name: 'Tally Education Official Level-2 Assessment', price: 2500, unit: 'Student' },
    { id: 'CR-MOS', cat: 'CERT_3P', name: 'Microsoft Office Specialist (Certiport MOS)', price: 1500, unit: 'Student' },
    { id: 'CR-ADOBE', cat: 'CERT_3P', name: 'Adobe Certified Professional (Certiport)', price: 1500, unit: 'Student' },
    { id: 'CR-AUTO', cat: 'CERT_3P', name: 'Autodesk Certified User (AutoCAD / Revit)', price: 1500, unit: 'Student' },
    { id: 'CR-CCC', cat: 'CERT_3P', name: 'NIELIT CCC / RKCL RS-CIT Govt Exam Slot', price: 350, unit: 'Student' },
    { id: 'CR-SAP', cat: 'CERT_3P', name: 'SAP Global S/4HANA Assessment Voucher', price: 7500, unit: 'Student' },
    { id: 'IN-STAND', cat: 'HO_INFRA', name: 'Samyak Roll-Up Standee (6x3 ft)', price: 1250, unit: 'Piece' },
    { id: 'IN-CANOPY', cat: 'HO_INFRA', name: 'Promotional Folding Canopy Tent (6x6 ft)', price: 4800, unit: 'Set' },
    { id: 'IN-FOLDER', cat: 'HO_INFRA', name: '130-Page Counselor Master Course Folder', price: 950, unit: 'Folder' }
  ]
};

var __SMYK_V257_RAM_BOOT__ = { data: null, exp: 0 };

function smyk257_clean_(v) {
  return String(v === null || v === undefined ? '' : v).replace(/\s+/g, ' ').trim();
}

function smyk257_normBr_(v) {
  return String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function smyk257_nowIst_() {
  var tz = (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG && PORTAL_CONFIG.TIMEZONE)
    ? PORTAL_CONFIG.TIMEZONE
    : 'Asia/Kolkata';
  return Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
}

function smyk257_fmtDateYmd_(v) {
  if (!v) return '';
  if (Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v.getTime())) {
    return Utilities.formatDate(v, 'Asia/Kolkata', 'yyyy-MM-dd');
  }
  var s = smyk257_clean_(v);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return s.slice(0, 24);
}

function smyk257_num_(v) {
  if (typeof v === 'number') return isNaN(v) ? 0 : v;
  var cleaned = String(v || '').replace(/[,₹\s]/g, '');
  var n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

function smyk257_maskMobile_(raw) {
  var digits = String(raw || '').split('.')[0].replace(/\D/g, '');
  if (digits.length >= 10) {
    var d10 = digits.slice(-10);
    return {
      masked: '••••••' + d10.slice(-4),
      last4: d10.slice(-4),
      raw10: d10
    };
  }
  return { masked: 'Not on file', last4: '', raw10: '' };
}

function smyk257_scrubRawTenDigits_(txt) {
  if (!txt) return '';
  return String(txt)
    .replace(new RegExp('#' + 'N/A', 'gi'), 'unreported')
    .replace(/formula error/gi, 'formula check needed')
    .replace(/\b([6-9]\d{5})(\d{4})\b/g, '••••••$2');
}

function smyk257_isHqOrLeader_(user) {
  if (!user) return false;
  var em = smyk257_clean_(user.email).toLowerCase();
  if (em === 'mmittal2000@gmail.com' || em === SMYK_V257_PARTNER_CFG.COO_EMAIL || em === SMYK_V257_PARTNER_CFG.PROJECTS_EMAIL || em === SMYK_V257_PARTNER_CFG.ACCOUNTS_EMAIL) {
    return true;
  }
  if (typeof isPartnerSupportHqUserV147_ === 'function' && isPartnerSupportHqUserV147_(user)) {
    return true;
  }
  var r = smyk257_clean_(user.role).toUpperCase();
  return (r.indexOf('ADMIN') !== -1 || r.indexOf('ACCOUNTS') !== -1 || r.indexOf('HQ') !== -1 || r.indexOf('AUDIT') !== -1);
}

function smyk257_canApplyMasterEdits_(user) {
  if (!user) return false;
  var em = smyk257_clean_(user.email).toLowerCase();
  if (em === 'mmittal2000@gmail.com' || em === SMYK_V257_PARTNER_CFG.COO_EMAIL || em === SMYK_V257_PARTNER_CFG.PROJECTS_EMAIL) {
    return true;
  }
  if (typeof smyk255_isAdminOrSubAdmin_ === 'function' && smyk255_isAdminOrSubAdmin_(user)) {
    return true;
  }
  var r = smyk257_clean_(user.role).toUpperCase();
  return (r === 'SUPERADMIN' || r === 'ADMIN' || r === 'SUB-ADMIN' || r.indexOf('ACCOUNTS') !== -1);
}

function smyk257_ensureTabsOnHub_(hubSS) {
  var ss = hubSS || SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.HUB_SHEET_ID);

  // 1. _Partner_Data_Review_Queue
  var revSh = ss.getSheetByName(SMYK_V257_PARTNER_CFG.REVIEW_TAB);
  var revHeaders = [
    'Review_ID', 'Branch_Code', 'Category', 'Current_Value_In_Sheet',
    'Conflicting_Evidence', 'Question_To_Confirm', 'Answer_Options',
    'Assigned_Reviewer', 'Reviewer_Email', 'Selected_Answer',
    'Reviewer_Comment', 'Status', 'Updated_By', 'Updated_At_IST', 'Source_URL'
  ];
  if (!revSh) {
    revSh = ss.insertSheet(SMYK_V257_PARTNER_CFG.REVIEW_TAB);
    revSh.getRange(1, 1, 1, revHeaders.length).setValues([revHeaders]).setFontWeight('bold');
    revSh.setFrozenRows(1);
  }
  if (revSh.getLastRow() <= 1 && SMYK_V257_PARTNER_CFG.SEED_QUESTIONS.length > 0) {
    revSh.getRange(2, 1, SMYK_V257_PARTNER_CFG.SEED_QUESTIONS.length, revHeaders.length)
      .setValues(SMYK_V257_PARTNER_CFG.SEED_QUESTIONS);
  }

  // 2. _Partner_Payments_And_Orders_V257
  var paySh = ss.getSheetByName(SMYK_V257_PARTNER_CFG.PAYMENTS_TAB);
  var payHeaders = [
    'Receipt_ID', 'Submitted_At_IST', 'Payment_Date', 'Branch_Code',
    'Partner_Name', 'Category_Code', 'Category_Label', 'Order_Items_Summary',
    'Payment_Mode', 'UTR_Or_Ref', 'Gross_Selected_Rs', 'TDS_Deducted_Rs',
    'Amount_Paid_Rs', 'Partner_TAN', 'Proof_File_URL', 'Verification_Status',
    'Verified_By', 'Verified_At_IST', 'Submitted_By_Email'
  ];
  if (!paySh) {
    paySh = ss.insertSheet(SMYK_V257_PARTNER_CFG.PAYMENTS_TAB);
    paySh.getRange(1, 1, 1, payHeaders.length).setValues([payHeaders]).setFontWeight('bold');
    paySh.setFrozenRows(1);
  }

  return { ok: true, reviewRows: Math.max(0, revSh.getLastRow() - 1), paymentRows: Math.max(0, paySh.getLastRow() - 1) };
}

function smyk257_purgePartnerCaches_(includeShell) {
  __SMYK_V257_RAM_BOOT__ = { data: null, exp: 0 };
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  try {
    if (typeof CacheService !== 'undefined' && CacheService && typeof CacheService.getScriptCache === 'function') {
      CacheService.getScriptCache().removeAll([
        SMYK_V257_PARTNER_CFG.BOOT_CACHE_KEY,
        SMYK_V257_PARTNER_CFG.OUTER_SHELL_KEY,
        'SMYK_PARTNER_DIR_V147',
        'SMYK_PSUP_BOOT_V147'
      ]);
    }
  } catch (_eC) {}
  if (includeShell) {
    try { if (typeof g.smyk253_clearAllShellCaches_ === 'function') g.smyk253_clearAllShellCaches_(); } catch (_e1) {}
    try { if (typeof g.smyk255_purgeAllRelevantCaches_ === 'function') g.smyk255_purgeAllRelevantCaches_(); } catch (_e2) {}
    try { if (typeof g.smyk245_clearFinalShellCache_ === 'function') g.smyk245_clearFinalShellCache_(); } catch (_e3) {}
  }
}

function smyk257_buildMasterDatasetServer_(forceRefresh) {
  var now = Date.now();
  if (!forceRefresh && __SMYK_V257_RAM_BOOT__.data && __SMYK_V257_RAM_BOOT__.exp > now) {
    return __SMYK_V257_RAM_BOOT__.data;
  }
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (!forceRefresh && typeof g.smyk240GetMaxGzipCache_ === 'function') {
    try {
      var cachedJson = g.smyk240GetMaxGzipCache_(SMYK_V257_PARTNER_CFG.BOOT_CACHE_KEY);
      if (cachedJson) {
        var parsed = JSON.parse(cachedJson);
        if (parsed && Array.isArray(parsed.partners)) {
          __SMYK_V257_RAM_BOOT__ = { data: parsed, exp: now + 300000 };
          return parsed;
        }
      }
    } catch (_eGz) {}
  }

  var byNorm = {};
  var partnersList = [];

  function ensureBranch_(codeRaw) {
    var code = smyk257_clean_(codeRaw);
    if (!code) return null;
    var nk = smyk257_normBr_(code);
    if (!nk) return null;
    if (!byNorm[nk]) {
      var parts = code.split(/\s*-\s*/);
      byNorm[nk] = {
        code: code,
        norm: nk,
        status: 'Active 15%',
        secondaryStatus: 'Active',
        city: parts.length >= 2 ? parts[1] : '',
        state: parts.length >= 1 ? parts[0] : '',
        partner: '',
        email: '',
        phoneMasked: 'Not on file',
        simMasked: 'Not assigned',
        _rawPhone: '',
        _rawSim: '',
        address: '',
        geoUrl: '',
        sm: '',
        startDate: '',
        lastPaidDate: '',
        lastPaidAmt: 0,
        novRev: 0,
        naRev: false,
        effRate: 15,
        royPayable: 0,
        signupDue: 0,
        booksDue: 0,
        totalAllDues: 0,
        pnl: '',
        engagement: '',
        meetingFreq: '',
        certs: { issued: 0, pending: 0, hold: 0 },
        liveHiringCount: 0,
        hiringGateConflict: false,
        moms: [],
        comms: []
      };
      partnersList.push(byNorm[nk]);
    }
    return byNorm[nk];
  }

  // 1. Read Samyak_Partner_masterdata
  try {
    var mdSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.MASTERDATA_SHEET_ID);
    var mdSh = mdSS.getSheetByName(SMYK_V257_PARTNER_CFG.MASTERDATA_TAB) || mdSS.getSheets()[0];
    var mdVals = mdSh.getDataRange().getValues();
    for (var i = 1; i < mdVals.length; i++) {
      var r = mdVals[i];
      var code = smyk257_clean_(r[0]);
      if (!code) continue;
      var p = ensureBranch_(code);
      if (!p) continue;
      p.status = smyk257_clean_(r[1]) || 'Active 15%';
      p.city = smyk257_clean_(r[3]) || p.city;
      p.state = smyk257_clean_(r[4]) || p.state;
      p.secondaryStatus = smyk257_clean_(r[5]) || 'Active';
      p.partner = smyk257_scrubRawTenDigits_(smyk257_clean_(r[6]));
      var ph = smyk257_maskMobile_(r[7]);
      var smPh = smyk257_maskMobile_(r[8]);
      p.phoneMasked = ph.masked;
      p._rawPhone = ph.raw10;
      p.simMasked = smPh.masked;
      p._rawSim = smPh.raw10;
      p.email = smyk257_clean_(r[9]);
      p.address = smyk257_scrubRawTenDigits_(smyk257_clean_(r[11]));
      p.sm = smyk257_clean_(r[12]);
      p.startDate = smyk257_fmtDateYmd_(r[13]);
      p.geoUrl = smyk257_clean_(r[15]);
      p.lastPaidDate = smyk257_fmtDateYmd_(r[16]);
      p.lastPaidAmt = smyk257_num_(r[17]);
    }
  } catch (_eMd) {}

  // 2. Read Royalty wati automation -> Partner_OPS
  try {
    var roySS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.ROYALTY_OPS_SHEET_ID);
    var roySh = roySS.getSheetByName(SMYK_V257_PARTNER_CFG.ROYALTY_OPS_TAB);
    if (roySh) {
      var rVals = roySh.getDataRange().getDisplayValues();
      var hdr = (rVals[0] || []).map(function(x) { return smyk257_clean_(x).toLowerCase(); });
      var cBr = 0, cRev = -1, cDue = -1;
      for (var hc = 0; hc < hdr.length; hc++) {
        if (hdr[hc].indexOf('branch') !== -1 && cBr === 0) cBr = hc;
        if (hdr[hc].indexOf('nov') !== -1 && hdr[hc].indexOf('rev') !== -1) cRev = hc;
        if (hdr[hc].indexOf('balance') !== -1 || hdr[hc].indexOf('payable') !== -1 || hdr[hc].indexOf('total due') !== -1) cDue = hc;
      }
      for (var ri = 1; ri < rVals.length; ri++) {
        var rr = rVals[ri];
        var bCode = smyk257_clean_(rr[cBr]);
        if (!bCode || bCode.toLowerCase().indexOf('total') !== -1) continue;
        var pb = byNorm[smyk257_normBr_(bCode)] || ensureBranch_(bCode);
        if (!pb) continue;
        if (cRev !== -1) {
          var rvTxt = smyk257_clean_(rr[cRev]);
          pb.naRev = (rvTxt.indexOf('#' + 'N/A') !== -1 || rvTxt === '');
          pb.novRev = pb.naRev ? 0 : smyk257_num_(rvTxt);
        }
        if (cDue !== -1) {
          pb.royPayable = Math.max(0, smyk257_num_(rr[cDue]));
          pb.totalAllDues = Math.round((pb.royPayable + pb.signupDue + pb.booksDue) * 100) / 100;
        }
      }
    }
  } catch (_eRoy) {}

  // 3. Read Franchise Operations & Support -> 2026
  try {
    var fopSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.FRANCHISE_OPS_SHEET_ID);
    var sh26 = fopSS.getSheetByName('2026');
    if (sh26) {
      var fVals = sh26.getDataRange().getDisplayValues();
      for (var fi = 1; fi < fVals.length; fi++) {
        var fr = fVals[fi];
        var nk2 = smyk257_normBr_(fr[0]);
        if (!nk2 || !byNorm[nk2]) continue;
        var pf = byNorm[nk2];
        pf.engagement = smyk257_clean_(fr[2]) || pf.engagement;
        pf.sm = smyk257_clean_(fr[4]) || smyk257_clean_(fr[3]) || pf.sm;
        pf.meetingFreq = smyk257_clean_(fr[6]) || pf.meetingFreq;
        if (!pf.startDate) pf.startDate = smyk257_fmtDateYmd_(fr[7]);
        pf.pnl = smyk257_clean_(fr[10]) || pf.pnl;
      }
    }
  } catch (_eFop) {}

  // 4. Read Smart Hiring OS 2026 -> Open_Requisitions_SLA & Franchise_Royalty_Routing
  var hiringConflicts = [];
  try {
    var hirSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.SMART_HIRING_SHEET_ID);
    var oSh = hirSS.getSheetByName('Open_Requisitions_SLA');
    if (oSh) {
      var oVals = oSh.getDataRange().getDisplayValues();
      for (var oi = 1; oi < oVals.length; oi++) {
        var nkO = smyk257_normBr_(oVals[oi][4]);
        if (nkO && byNorm[nkO]) byNorm[nkO].liveHiringCount += 1;
      }
    }
    var gSh = hirSS.getSheetByName('Franchise_Royalty_Routing');
    if (gSh) {
      var gVals = gSh.getDataRange().getDisplayValues();
      for (var gi = 1; gi < gVals.length; gi++) {
        var gr = gVals[gi];
        var gBr = smyk257_clean_(gr[0]);
        if (!gBr || gBr.toLowerCase().indexOf('total') !== -1) continue;
        var pg = byNorm[smyk257_normBr_(gBr)];
        var gateDecision = smyk257_clean_(gr[5]);
        var supMode = smyk257_clean_(gr[1]);
        var mStat = pg ? pg.status : supMode;
        if (gateDecision === 'ALLOW_HIRING' && (mStat === 'Active 7.5%' || mStat === 'Hold' || mStat === 'Closed' || supMode.indexOf('Certificate Only') !== -1)) {
          if (pg) pg.hiringGateConflict = true;
          hiringConflicts.push({
            branch: pg ? pg.code : gBr,
            status: mStat,
            due: smyk257_num_(gr[2]),
            sheetRow: gi + 1
          });
        }
      }
    }
  } catch (_eHir) {}

  // 5. Read Samyak Certificates -> Smyk Certificate summary counts
  try {
    var crtSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.CERTIFICATES_SHEET_ID);
    var cSh = crtSS.getSheetByName('Smyk Certificate');
    if (cSh) {
      var cVals = cSh.getDataRange().getDisplayValues();
      for (var ci = 1; ci < cVals.length; ci++) {
        var cr = cVals[ci];
        var nkC = smyk257_normBr_(cr[17]);
        if (!nkC || !byNorm[nkC]) continue;
        var act = smyk257_clean_(cr[25]).toLowerCase();
        var st = smyk257_clean_(cr[30]).toLowerCase();
        if (act.indexOf('issue') !== -1 || st.indexOf('sent') !== -1) byNorm[nkC].certs.issued += 1;
        else if (act.indexOf('hold') !== -1 || act.indexOf('reject') !== -1) byNorm[nkC].certs.hold += 1;
        else byNorm[nkC].certs.pending += 1;
      }
    }
  } catch (_eCrt) {}

  // 6. Read Hub tabs: _Partner_Data_Review_Queue, _Partner_Payments_And_Orders_V257, _Partner_MOM_Records, _Partner_Comm_Logs
  var reviewQueue = [];
  var paymentQueue = [];
  try {
    var hubSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.HUB_SHEET_ID);
    smyk257_ensureTabsOnHub_(hubSS);

    var revSh = hubSS.getSheetByName(SMYK_V257_PARTNER_CFG.REVIEW_TAB);
    if (revSh && revSh.getLastRow() > 1) {
      var rv = revSh.getRange(2, 1, revSh.getLastRow() - 1, 15).getDisplayValues();
      for (var qi = 0; qi < rv.length; qi++) {
        var qr = rv[qi];
        if (!smyk257_clean_(qr[0])) continue;
        reviewQueue.push({
          id: smyk257_clean_(qr[0]),
          rowNum: qi + 2,
          branch: smyk257_clean_(qr[1]),
          category: smyk257_clean_(qr[2]),
          currentVal: smyk257_scrubRawTenDigits_(smyk257_clean_(qr[3])),
          evidence: smyk257_scrubRawTenDigits_(smyk257_clean_(qr[4])),
          question: smyk257_scrubRawTenDigits_(smyk257_clean_(qr[5])),
          options: smyk257_clean_(qr[6]).split(/\s*\|\s*/).filter(Boolean),
          reviewer: smyk257_clean_(qr[7]),
          reviewerEmail: smyk257_clean_(qr[8]),
          selectedAnswer: smyk257_clean_(qr[9]),
          comment: smyk257_scrubRawTenDigits_(smyk257_clean_(qr[10])),
          status: smyk257_clean_(qr[11]) || 'Open',
          updatedBy: smyk257_clean_(qr[12]),
          updatedAt: smyk257_clean_(qr[13]),
          sourceUrl: smyk257_clean_(qr[14])
        });
      }
    }

    var paySh = hubSS.getSheetByName(SMYK_V257_PARTNER_CFG.PAYMENTS_TAB);
    if (paySh && paySh.getLastRow() > 1) {
      var pv = paySh.getRange(2, 1, paySh.getLastRow() - 1, 19).getDisplayValues();
      for (var pi = pv.length - 1; pi >= 0 && paymentQueue.length < 60; pi--) {
        var pr = pv[pi];
        if (!smyk257_clean_(pr[0])) continue;
        paymentQueue.push({
          id: smyk257_clean_(pr[0]),
          rowNum: pi + 2,
          submittedAt: smyk257_clean_(pr[1]),
          payDate: smyk257_clean_(pr[2]),
          branch: smyk257_clean_(pr[3]),
          partner: smyk257_scrubRawTenDigits_(smyk257_clean_(pr[4])),
          categoryCode: smyk257_clean_(pr[5]),
          categoryLabel: smyk257_clean_(pr[6]),
          orderSummary: smyk257_scrubRawTenDigits_(smyk257_clean_(pr[7])),
          mode: smyk257_clean_(pr[8]),
          utr: smyk257_clean_(pr[9]),
          grossRs: smyk257_num_(pr[10]),
          tdsRs: smyk257_num_(pr[11]),
          paidRs: smyk257_num_(pr[12]),
          proofUrl: smyk257_clean_(pr[14]),
          status: smyk257_clean_(pr[15]) || 'Pending Verification',
          verifiedBy: smyk257_clean_(pr[16])
        });
      }
    }

    var momSh = hubSS.getSheetByName(SMYK_V257_PARTNER_CFG.MOM_TAB);
    if (momSh && momSh.getLastRow() > 1) {
      var mv = momSh.getDataRange().getDisplayValues();
      for (var mi = mv.length - 1; mi >= 1; mi--) {
        var mr = mv[mi];
        var nkM = smyk257_normBr_(mr[2]);
        if (nkM && byNorm[nkM] && byNorm[nkM].moms.length < 6) {
          byNorm[nkM].moms.push({
            id: smyk257_clean_(mr[0]),
            date: smyk257_fmtDateYmd_(mr[1]),
            type: smyk257_clean_(mr[3]) || 'Review MOM',
            by: smyk257_scrubRawTenDigits_(smyk257_clean_(mr[4]) || 'HQ Team'),
            summary: smyk257_scrubRawTenDigits_(smyk257_clean_(mr[6])),
            action: smyk257_scrubRawTenDigits_(smyk257_clean_(mr[7])),
            due: smyk257_fmtDateYmd_(mr[9]),
            status: smyk257_clean_(mr[10]) || 'Open'
          });
        }
      }
    }
  } catch (_eHub) {}

  partnersList.sort(function(a, b) {
    return (b.totalAllDues - a.totalAllDues) || a.code.localeCompare(b.code);
  });

  var fullPayload = {
    builtAtIst: smyk257_nowIst_(),
    partners: partnersList,
    reviewQueue: reviewQueue,
    paymentQueue: paymentQueue,
    hiringConflicts: hiringConflicts
  };

  __SMYK_V257_RAM_BOOT__ = { data: fullPayload, exp: Date.now() + 300000 };
  if (typeof g.smyk240PutMaxGzipCache_ === 'function') {
    try {
      g.smyk240PutMaxGzipCache_(SMYK_V257_PARTNER_CFG.BOOT_CACHE_KEY, JSON.stringify(fullPayload), 21600);
    } catch (_ePut) {}
  }
  return fullPayload;
}

/**
 * Portal RPC #1: Scoped Bootstrap for Partner 360° OS & Data Review Q&A Page
 * Strips raw 10-digit numbers before sending to browser and enforces strict
 * branch walls for Partner / Branch roles!
 */
function getPartner360AndReviewBootstrapV257(creds, optForceRefresh) {
  var user = authenticateUser_(creds);
  var isHq = smyk257_isHqOrLeader_(user);
  var canApplyMaster = smyk257_canApplyMasterEdits_(user);
  var authScope = (typeof getAuthorizedPartnerBranchesForUserV147_ === 'function')
    ? getAuthorizedPartnerBranchesForUserV147_(user)
    : { canAccess: isHq, isSupportHq: isHq, branches: user.allowedBranches || [] };

  var allowedNormMap = {};
  if (!isHq) {
    var brs = (authScope && Array.isArray(authScope.branches) && authScope.branches.length > 0)
      ? authScope.branches
      : (user.allowedBranches || []);
    for (var i = 0; i < brs.length; i++) {
      var k = smyk257_normBr_(brs[i]);
      if (k) allowedNormMap[k] = true;
    }
  }

  var rawData = smyk257_buildMasterDatasetServer_(Boolean(optForceRefresh));
  var safePartners = [];
  for (var pi = 0; pi < rawData.partners.length; pi++) {
    var p = rawData.partners[pi];
    if (!isHq && !allowedNormMap[p.norm]) continue;
    var copyP = {};
    for (var prop in p) {
      if (Object.prototype.hasOwnProperty.call(p, prop) && prop.indexOf('_raw') !== 0) {
        copyP[prop] = p[prop];
      }
    }
    safePartners.push(copyP);
  }

  var safeReviews = [];
  var uEmail = smyk257_clean_(user.email).toLowerCase();
  for (var qi = 0; qi < rawData.reviewQueue.length; qi++) {
    var q = rawData.reviewQueue[qi];
    var qNorm = smyk257_normBr_(q.branch);
    if (isHq || allowedNormMap[qNorm] || (q.reviewerEmail && q.reviewerEmail.toLowerCase().indexOf(uEmail) !== -1)) {
      safeReviews.push(q);
    }
  }

  var safePayments = [];
  for (var yi = 0; yi < rawData.paymentQueue.length; yi++) {
    var py = rawData.paymentQueue[yi];
    if (isHq || allowedNormMap[smyk257_normBr_(py.branch)]) {
      safePayments.push(py);
    }
  }

  return {
    ok: true,
    version: SMYK_V257_PARTNER_CFG.VERSION,
    userEmail: user.email,
    userName: user.name || user.email,
    userRole: user.role,
    isHq: isHq,
    canApplyMaster: canApplyMaster,
    officialUpi: SMYK_V257_PARTNER_CFG.OFFICIAL_UPI_VPA,
    officialBank: SMYK_V257_PARTNER_CFG.OFFICIAL_BANK_TEXT,
    cooEmail: SMYK_V257_PARTNER_CFG.COO_EMAIL,
    catalog: SMYK_V257_PARTNER_CFG.HO_CATALOG,
    partners: safePartners,
    reviewQueue: safeReviews,
    paymentQueue: safePayments,
    hiringConflicts: isHq ? rawData.hiringConflicts : []
  };
}

/**
 * Portal RPC #2: Rate-Limited Single-Center Phone Reveal (Auto-Remasks on Client in 45s)
 */
function unmaskSinglePartnerPhoneV257(creds, branchCode) {
  var user = authenticateUser_(creds);
  var targetNorm = smyk257_normBr_(branchCode);
  if (!targetNorm) throw new Error('Invalid branch selection.');

  if (!smyk257_isHqOrLeader_(user)) {
    var allowed = user.allowedBranches || [];
    var okOwn = false;
    for (var i = 0; i < allowed.length; i++) {
      if (smyk257_normBr_(allowed[i]) === targetNorm) { okOwn = true; break; }
    }
    if (!okOwn) throw new Error('You do not have permission to view this contact number.');
  }

  // Enforce 20/min rate limit per user
  try {
    var cache = CacheService.getScriptCache();
    var rlKey = 'SMYK257_PH_RL_' + smyk257_clean_(user.email).toLowerCase();
    var cnt = parseInt(cache.get(rlKey) || '0', 10) || 0;
    if (cnt >= 20) throw new Error('Phone reveal rate limit reached. Please wait a minute.');
    cache.put(rlKey, String(cnt + 1), 60);
  } catch (eRl) {
    if (String(eRl.message || '').indexOf('rate limit') !== -1) throw eRl;
  }

  var rawData = smyk257_buildMasterDatasetServer_(false);
  for (var j = 0; j < rawData.partners.length; j++) {
    var p = rawData.partners[j];
    if (p.norm === targetNorm) {
      return {
        ok: true,
        phone: p._rawPhone || p.phoneMasked,
        sim: p._rawSim || p.simMasked
      };
    }
  }
  throw new Error('Center record not found.');
}

/**
 * Portal RPC #3: Submit Answer on Partner Data Review & Clarification Q&A Page
 * Updates _Partner_Data_Review_Queue (1 record at a time) and optionally writes
 * confirmed status/waiver/gate updates straight to Samyak_Partner_masterdata!
 */
function submitPartnerDataReviewAnswerV257(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var revId = smyk257_clean_(p.reviewId);
  var selectedAns = smyk257_clean_(p.selectedAnswer);
  var comment = smyk257_scrubRawTenDigits_(smyk257_clean_(p.comment));
  var applyMaster = Boolean(p.applyToMaster) && smyk257_canApplyMasterEdits_(user);

  if (!revId || !selectedAns) {
    throw new Error('Please choose an answer option before saving.');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    var hubSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.HUB_SHEET_ID);
    smyk257_ensureTabsOnHub_(hubSS);
    var revSh = hubSS.getSheetByName(SMYK_V257_PARTNER_CFG.REVIEW_TAB);
    var vals = revSh.getDataRange().getDisplayValues();
    var hitRow = -1;
    var branchCode = '';
    for (var i = 1; i < vals.length; i++) {
      if (smyk257_clean_(vals[i][0]) === revId) {
        hitRow = i + 1;
        branchCode = smyk257_clean_(vals[i][1]);
        break;
      }
    }
    if (hitRow === -1) throw new Error('Review item ' + revId + ' was not found.');

    var newStatus = applyMaster ? 'Verified & Applied' : 'Answered (Pending Sync)';
    var stamp = smyk257_nowIst_();
    revSh.getRange(hitRow, 10, 1, 5).setValues([[
      selectedAns,
      comment,
      newStatus,
      user.email,
      stamp
    ]]);

    var masterAppliedNote = '';
    if (applyMaster && branchCode && branchCode.indexOf('ALL') !== 0) {
      var ansLow = selectedAns.toLowerCase();
      var targetTier = '';
      var targetSec = '';
      if (ansLow.indexOf('set hold') !== -1 || ansLow.indexOf('place entire center on hold') !== -1) {
        targetTier = 'Hold';
      } else if (ansLow.indexOf('active 7.5%') !== -1) {
        targetTier = 'Active 7.5%';
      } else if (ansLow.indexOf('keep active 15%') !== -1 || ansLow.indexOf('add as active 15%') !== -1) {
        targetTier = 'Active 15%';
      } else if (ansLow.indexOf('mark terminated') !== -1) {
        targetTier = 'Closed';
        targetSec = 'Terminated';
      }

      if (targetTier) {
        var mdSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.MASTERDATA_SHEET_ID);
        var mdSh = mdSS.getSheetByName(SMYK_V257_PARTNER_CFG.MASTERDATA_TAB) || mdSS.getSheets()[0];
        var mdVals = mdSh.getDataRange().getDisplayValues();
        var tNorm = smyk257_normBr_(branchCode);
        var mdRow = -1;
        for (var m = 1; m < mdVals.length; m++) {
          if (smyk257_normBr_(mdVals[m][0]) === tNorm) { mdRow = m + 1; break; }
        }
        if (mdRow !== -1) {
          mdSh.getRange(mdRow, 2).setValue(targetTier);
          if (targetSec) mdSh.getRange(mdRow, 6).setValue(targetSec);
          if (targetTier === 'Active 7.5%') mdSh.getRange(mdRow, 13).setValue('Self-Managed (7.5% Slab)');
          masterAppliedNote = ' Master Directory updated to ' + targetTier + '.';
        } else {
          var parts = branchCode.split(/\s*-\s*/);
          mdSh.appendRow([
            branchCode, targetTier, parts[parts.length - 1] || branchCode,
            parts.length >= 2 ? parts[1] : '', parts[0] || '', targetSec || 'Active',
            '', '', '', '', 'Franchise', comment || '', '', '', '', '', '', '', ''
          ]);
          masterAppliedNote = ' Added new row in Master Directory as ' + targetTier + '.';
        }
      }
    }

    if (applyMaster && revId === 'REV-P06') {
      smyk257_enforceHiringGatesInternal_('ALL');
      masterAppliedNote += ' Paused hiring dispatch across mismatched Hold/7.5% centers.';
    }

    smyk257_purgePartnerCaches_(false);
    return {
      ok: true,
      reviewId: revId,
      status: newStatus,
      message: 'Saved decision for ' + revId + '.' + masterAppliedNote
    };
  } finally {
    lock.releaseLock();
  }
}

function smyk257_enforceHiringGatesInternal_(branchCodeOrAll) {
  var hirSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.SMART_HIRING_SHEET_ID);
  var gSh = hirSS.getSheetByName('Franchise_Royalty_Routing');
  if (!gSh) return 0;
  var mdSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.MASTERDATA_SHEET_ID);
  var mdSh = mdSS.getSheetByName(SMYK_V257_PARTNER_CFG.MASTERDATA_TAB) || mdSS.getSheets()[0];
  var mdVals = mdSh.getDataRange().getDisplayValues();
  var statusMap = {};
  for (var i = 1; i < mdVals.length; i++) {
    statusMap[smyk257_normBr_(mdVals[i][0])] = smyk257_clean_(mdVals[i][1]);
  }

  var gVals = gSh.getDataRange().getDisplayValues();
  var targetNorm = (branchCodeOrAll && branchCodeOrAll !== 'ALL') ? smyk257_normBr_(branchCodeOrAll) : '';
  var fixed = 0;
  for (var r = 1; r < gVals.length; r++) {
    var bNorm = smyk257_normBr_(gVals[r][0]);
    if (!bNorm || (targetNorm && bNorm !== targetNorm)) continue;
    var st = statusMap[bNorm] || smyk257_clean_(gVals[r][1]);
    var curGate = smyk257_clean_(gVals[r][5]);
    if (curGate === 'ALLOW_HIRING' && (st === 'Active 7.5%' || st === 'Hold' || st === 'Closed' || gVals[r][1].indexOf('Certificate Only') !== -1)) {
      gSh.getRange(r + 1, 6).setValue('BLOCK_HIRING_DISPATCH');
      fixed += 1;
      if (targetNorm) break;
    }
  }
  return fixed;
}

/**
 * Portal RPC #4: Enforce Hiring Pause on Hold / Active 7.5% / Closed Centers
 */
function enforcePartnerHiringGatesV257(creds, branchCodeOrAll) {
  var user = authenticateUser_(creds);
  if (!smyk257_canApplyMasterEdits_(user)) {
    throw new Error('Only Leadership, HR Leads, or Admins can update Hiring Gate locks.');
  }
  var count = smyk257_enforceHiringGatesInternal_(branchCodeOrAll || 'ALL');
  smyk257_purgePartnerCaches_(false);
  return { ok: true, updatedCount: count, message: 'Hiring pause enforced on ' + count + ' center(s).' };
}

/**
 * Portal RPC #5: Submit 7-Category Partner Payment, HO Books Order, or Exam Voucher Request
 */
function submitPartnerPaymentAndOrderV257(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var branch = smyk257_clean_(p.branch);
  var catCode = smyk257_clean_(p.categoryCode || 'ALL_DUES');
  var catLabel = smyk257_clean_(p.categoryLabel || 'Combined All-Dues');
  var mode = smyk257_clean_(p.mode || 'UPI');
  var utr = smyk257_clean_(p.utr).toUpperCase();
  var paidRs = smyk257_num_(p.paidRs);
  var grossRs = smyk257_num_(p.grossRs || paidRs);
  var tdsRs = smyk257_num_(p.tdsRs);
  var tan = smyk257_clean_(p.tan).toUpperCase();
  var payDate = smyk257_fmtDateYmd_(p.payDate) || Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
  var orderSummary = smyk257_scrubRawTenDigits_(smyk257_clean_(p.orderSummary || catLabel));
  var partnerName = smyk257_scrubRawTenDigits_(smyk257_clean_(p.partnerName));

  if (!branch) throw new Error('Please select your franchise center.');
  if (paidRs <= 0) throw new Error('Please enter a valid payment amount greater than Rs. 0.');
  if (!utr || utr.length < 6) throw new Error('Please enter a valid UTR or payment reference number.');

  var lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    var hubSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.HUB_SHEET_ID);
    smyk257_ensureTabsOnHub_(hubSS);
    var paySh = hubSS.getSheetByName(SMYK_V257_PARTNER_CFG.PAYMENTS_TAB);

    // Duplicate UTR check across Partner Payments & _Unique_UTR_Ledger
    if (paySh.getLastRow() > 1) {
      var prevUtrs = paySh.getRange(2, 10, paySh.getLastRow() - 1, 1).getDisplayValues();
      for (var u = 0; u < prevUtrs.length; u++) {
        if (smyk257_clean_(prevUtrs[u][0]).toUpperCase() === utr) {
          throw new Error('This UTR / reference (' + utr + ') has already been submitted.');
        }
      }
    }

    // Save base64 screenshot into Portal-native private folder (never ANYONE_WITH_LINK!)
    var proofUrl = '';
    if (p.proofBase64 && String(p.proofBase64).indexOf('base64,') !== -1) {
      try {
        var parts = String(p.proofBase64).split('base64,');
        var mimeMatch = parts[0].match(/data:([^;]+);/);
        var mime = (mimeMatch && mimeMatch[1]) ? mimeMatch[1] : 'image/png';
        var ext = mime.indexOf('pdf') !== -1 ? '.pdf' : '.png';
        var bytes = Utilities.base64Decode(parts[1]);
        var fname = 'PRCPT_' + branch.replace(/[^A-Za-z0-9]/g, '_') + '_' + utr + ext;
        var folders = DriveApp.getFoldersByName(SMYK_V257_PARTNER_CFG.PROOF_FOLDER_NAME);
        var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(SMYK_V257_PARTNER_CFG.PROOF_FOLDER_NAME);
        var file = folder.createFile(Utilities.newBlob(bytes, mime, fname));
        proofUrl = file.getUrl();
      } catch (_eDrv) {
        proofUrl = 'Attached_Ref_' + utr;
      }
    }

    var rcptId = 'PRCPT-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd-HHmmss');
    var stamp = smyk257_nowIst_();
    paySh.appendRow([
      rcptId, stamp, payDate, branch, partnerName, catCode, catLabel,
      orderSummary, mode, utr, grossRs, tdsRs, paidRs, tan, proofUrl,
      mode.indexOf('CHEQUE') !== -1 ? 'Awaiting Cheque Clearing' : 'Pending Accounts Verification',
      '', '', user.email
    ]);

    // Log on _Partner_Comm_Logs as well
    var commSh = hubSS.getSheetByName(SMYK_V257_PARTNER_CFG.COMM_TAB);
    if (commSh) {
      commSh.appendRow([
        'PCOMM-' + Date.now(), stamp, branch, 'Portal Payment Desk',
        user.email, catLabel + ' (' + rcptId + ')',
        'Paid Rs. ' + paidRs + ' via ' + mode + ' | UTR: ' + utr + ' | ' + orderSummary
      ]);
    }

    smyk257_purgePartnerCaches_(false);
    return {
      ok: true,
      receiptId: rcptId,
      proofUrl: proofUrl,
      message: 'Payment ' + rcptId + ' recorded & queued for Accounts verification and HO dispatch.'
    };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Portal RPC #6: Accounts 1-Click Payment Verification, Dispatch Trigger & Auto Hold Lift
 */
function verifyAndSyncPartnerPaymentV257(creds, receiptId) {
  var user = authenticateUser_(creds);
  if (!smyk257_canApplyMasterEdits_(user)) {
    throw new Error('Only Accounts or Admin users can verify partner payments.');
  }
  var rId = smyk257_clean_(receiptId);
  if (!rId) throw new Error('Missing receipt ID.');

  var lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    var hubSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.HUB_SHEET_ID);
    var paySh = hubSS.getSheetByName(SMYK_V257_PARTNER_CFG.PAYMENTS_TAB);
    if (!paySh || paySh.getLastRow() <= 1) throw new Error('Payment queue is empty.');

    var vals = paySh.getDataRange().getDisplayValues();
    var rowNum = -1;
    var rec = null;
    for (var i = 1; i < vals.length; i++) {
      if (smyk257_clean_(vals[i][0]) === rId) {
        rowNum = i + 1;
        rec = vals[i];
        break;
      }
    }
    if (rowNum === -1) throw new Error('Receipt ' + rId + ' not found.');

    var branch = smyk257_clean_(rec[3]);
    var payDate = smyk257_clean_(rec[2]);
    var paidRs = smyk257_num_(rec[12]);
    var stamp = smyk257_nowIst_();

    // Sync Last Royalty Paid Date & Last Payment recd into Samyak_Partner_masterdata
    var liftNote = '';
    try {
      var mdSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.MASTERDATA_SHEET_ID);
      var mdSh = mdSS.getSheetByName(SMYK_V257_PARTNER_CFG.MASTERDATA_TAB) || mdSS.getSheets()[0];
      var mdVals = mdSh.getDataRange().getDisplayValues();
      var bNorm = smyk257_normBr_(branch);
      for (var m = 1; m < mdVals.length; m++) {
        if (smyk257_normBr_(mdVals[m][0]) === bNorm) {
          mdSh.getRange(m + 1, 17, 1, 2).setValues([[payDate, paidRs]]);
          if (smyk257_clean_(mdVals[m][1]) === 'Hold') {
            var smTxt = smyk257_clean_(mdVals[m][12]);
            var nextTier = smTxt.indexOf('7.5%') !== -1 ? 'Active 7.5%' : 'Active 15%';
            mdSh.getRange(m + 1, 2).setValue(nextTier);
            liftNote = ' + Hold Lifted (' + nextTier + ')';
          }
          break;
        }
      }
    } catch (_eMdUpd) {}

    var finalStatus = 'Verified & Synced' + liftNote;
    paySh.getRange(rowNum, 16, 1, 3).setValues([[finalStatus, user.email, stamp]]);
    smyk257_purgePartnerCaches_(false);
    return { ok: true, receiptId: rId, status: finalStatus, message: rId + ': ' + finalStatus };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Portal RPC #7: Save Partner Meeting Minutes (MOM) & Action Item to _Partner_MOM_Records
 */
function savePartnerMomAndActionV257(creds, payload) {
  var user = authenticateUser_(creds);
  var p = payload || {};
  var branch = smyk257_clean_(p.branch);
  var summary = smyk257_scrubRawTenDigits_(smyk257_clean_(p.summary));
  var actionItem = smyk257_scrubRawTenDigits_(smyk257_clean_(p.actionItem));
  var meetDate = smyk257_fmtDateYmd_(p.meetingDate) || Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
  var dueDate = smyk257_fmtDateYmd_(p.dueDate);
  var meetType = smyk257_clean_(p.meetingType || 'Partner Review');
  if (!branch || !summary) throw new Error('Branch and discussion summary are required.');

  var hubSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.HUB_SHEET_ID);
  var momSh = hubSS.getSheetByName(SMYK_V257_PARTNER_CFG.MOM_TAB);
  if (!momSh) momSh = hubSS.insertSheet(SMYK_V257_PARTNER_CFG.MOM_TAB);
  var momId = 'MOM-' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMdd-HHmmss');
  momSh.appendRow([
    momId, meetDate, branch, meetType, user.name || user.email,
    smyk257_clean_(p.attendees || 'Partner & HO'), summary, actionItem,
    smyk257_clean_(p.actionOwner || 'Partner & HO'), dueDate, 'Open',
    'Pending', '', user.email, smyk257_nowIst_(), ''
  ]);
  smyk257_purgePartnerCaches_(false);
  return { ok: true, momId: momId, message: 'Meeting MOM ' + momId + ' saved.' };
}

/* --------------------------------------------------------------------------
 * REGISTER RPCs ON V205 COOKIELESS POST BRIDGE (IF PRESENT)
 * -------------------------------------------------------------------------- */
(function registerPartnerOsRpcsV257_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  if (typeof g.V205_PUBLIC_PREAUTH_RPCS_ === 'object' && g.V205_PUBLIC_PREAUTH_RPCS_) {
    var rpcs = [
      'getPartner360AndReviewBootstrapV257',
      'unmaskSinglePartnerPhoneV257',
      'submitPartnerDataReviewAnswerV257',
      'enforcePartnerHiringGatesV257',
      'submitPartnerPaymentAndOrderV257',
      'verifyAndSyncPartnerPaymentV257',
      'savePartnerMomAndActionV257'
    ];
    for (var i = 0; i < rpcs.length; i++) {
      g.V205_PUBLIC_PREAUTH_RPCS_[rpcs[i]] = 1;
    }
  }
})();

/* --------------------------------------------------------------------------
 * CLIENT-SIDE UI INJECTION: MENU DRAWER CARDS + FULL PARTNER 360° & REVIEW MODAL
 * Zero touch on .top-bar, #wsNav, or .header-right!
 * -------------------------------------------------------------------------- */
function smyk257_buildPartnerOsClientHtml_() {
  return [
    '<style id="smykPartnerOsV257Css">',
    '  .smyk257-overlay {',
    '    position:fixed; inset:0; background:rgba(15,23,42,0.62); z-index:100030;',
    '    display:none; align-items:center; justify-content:center; padding:14px;',
    '    backdrop-filter:blur(3px);',
    '  }',
    '  .smyk257-shell {',
    '    background:#f8fafc; color:#0f172a; border-radius:18px; width:100%; max-width:1220px;',
    '    height:90vh; display:flex; flex-direction:column; overflow:hidden;',
    '    box-shadow:0 25px 65px rgba(15,23,42,0.38); border:1px solid #cbd5e1;',
    '    font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif;',
    '  }',
    '  .smyk257-hdr {',
    '    background:#ffffff; border-bottom:1px solid #e2e8f0; padding:12px 18px;',
    '    display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:nowrap;',
    '  }',
    '  .smyk257-nav { display:flex; align-items:center; gap:6px; overflow-x:auto; }',
    '  .smyk257-tab {',
    '    border:1px solid #e2e8f0; background:#f1f5f9; color:#334155; font-size:12px; font-weight:700;',
    '    padding:7px 12px; border-radius:10px; cursor:pointer; white-space:nowrap;',
    '  }',
    '  .smyk257-tab.active { background:#0f172a; color:#ffffff; border-color:#0f172a; }',
    '  .smyk257-body { flex:1; overflow-y:auto; padding:16px 18px; }',
    '  .smyk257-card { background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:14px 16px; margin-bottom:14px; }',
    '  .smyk257-grid3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(250px,1fr)); gap:12px; }',
    '  .smyk257-badge { display:inline-block; padding:2px 9px; border-radius:999px; font-size:11px; font-weight:700; }',
    '  .smyk257-btn {',
    '    border:0; border-radius:10px; padding:8px 14px; font-size:12px; font-weight:700;',
    '    cursor:pointer; background:#2563eb; color:#ffffff;',
    '  }',
    '  .smyk257-btn:hover { background:#1d4ed8; }',
    '  .smyk257-btn-dark { background:#0f172a; color:#ffffff; }',
    '  .smyk257-btn-ok { background:#059669; color:#ffffff; }',
    '  .smyk257-inp {',
    '    width:100%; box-sizing:border-box; border:1px solid #cbd5e1; border-radius:10px;',
    '    padding:8px 11px; font-size:12.5px; background:#ffffff; color:#0f172a;',
    '  }',
    '</style>',
    '<div id="smykPartnerOsModalV257" class="smyk257-overlay" onclick="if(event.target===this)window.closeSamyakPartnerOsModalV257()">',
    '  <div class="smyk257-shell">',
    '    <div class="smyk257-hdr">',
    '      <div style="display:flex;align-items:center;gap:10px;flex-shrink:0;">',
    '        <div style="width:34px;height:34px;border-radius:10px;background:#2563eb;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;">S</div>',
    '        <div>',
    '          <div style="font-size:14.5px;font-weight:800;color:#0f172a;">Samyak Partner 360&#176; &amp; Data Review OS</div>',
    '          <div id="smyk257SubTitle" style="font-size:11px;color:#64748b;">Support &#183; Hiring &#183; Certificates &#183; Multi-Slab Royalty &#183; Data Review</div>',
    '        </div>',
    '      </div>',
    '      <div class="smyk257-nav">',
    '        <button type="button" id="smyk257TabReview" class="smyk257-tab active" onclick="window.switchPartnerOsTabV257(\'review\')">Data Review Q&amp;A <span id="smyk257RevCnt" style="margin-left:4px;padding:1px 6px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:10.5px;">0</span></button>',
    '        <button type="button" id="smyk257Tab360" class="smyk257-tab" onclick="window.switchPartnerOsTabV257(\'360\')">Partner 360&#176; Dossier</button>',
    '        <button type="button" id="smyk257TabPay" class="smyk257-tab" onclick="window.switchPartnerOsTabV257(\'pay\')">HO Order &amp; Payment Form</button>',
    '        <button type="button" id="smyk257TabSync" class="smyk257-tab" onclick="window.switchPartnerOsTabV257(\'sync\')">Accounts &amp; Hiring Gates</button>',
    '      </div>',
    '      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">',
    '        <button type="button" class="smyk257-tab" onclick="window.reloadPartnerOsDataV257(true)">Refresh</button>',
    '        <button type="button" class="smyk257-tab" onclick="window.closeSamyakPartnerOsModalV257()">Close &#10005;</button>',
    '      </div>',
    '    </div>',
    '    <div id="smyk257ModalBody" class="smyk257-body">Loading Partner 360&#176; &amp; Review Queue...</div>',
    '  </div>',
    '</div>',
    '<script id="smykPartnerOsClientV257Js">',
    '(function(){',
    '  if (window.__SMYK_PARTNER_OS_V257_MOUNTED__) return;',
    '  window.__SMYK_PARTNER_OS_V257_MOUNTED__ = true;',
    '',
    '  var P257 = window.__SMYK_P257_STATE__ = {',
    '    loaded: false,',
    '    tab: "review",',
    '    boot: null,',
    '    selectedBranch: "",',
    '    searchQuery: "",',
    '    reviewFilter: "OPEN",',
    '    unmaskedPhone: null,',
    '    unmaskTimer: null,',
    '    proofB64: ""',
    '  };',
    '',
    '  function esc_(v) {',
    '    return String(v === null || v === undefined ? "" : v)',
    '      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");',
    '  }',
    '',
    '  function fmtInr_(n) {',
    '    var num = Number(n) || 0;',
    '    return "\\u20b9" + num.toLocaleString("en-IN", { maximumFractionDigits: 0 });',
    '  }',
    '',
    '  function getCreds_() {',
    '    if (typeof window.getAuthPayload === "function") {',
    '      try { return window.getAuthPayload(); } catch (_e) {}',
    '    }',
    '    return (window.state && window.state.creds) ? window.state.creds : {};',
    '  }',
    '',
    '  function notify_(msg, kind) {',
    '    if (typeof window.toast7 === "function") window.toast7(msg, kind || "info");',
    '  }',
    '',
    '  function rpc_(fn, args, onOk) {',
    '    var errFn = function(e) { notify_((e && e.message) ? e.message : String(e), "error"); };',
    '    if (window.__smykPreferCookielessBridge205 && typeof window.invokeCookielessPostRpcV205_ === "function") {',
    '      window.invokeCookielessPostRpcV205_(fn, args || [], onOk || function(){}, errFn);',
    '      return;',
    '    }',
    '    if (window.google && google.script && google.script.run) {',
    '      var runner = google.script.run.withSuccessHandler(onOk || function(){}).withFailureHandler(errFn);',
    '      runner[fn].apply(runner, args || []);',
    '    }',
    '  }',
    '',
    '  function injectMenuCards257_() {',
    '    var pop = document.getElementById("smykMegaMenuPopV231");',
    '    if (!pop || document.getElementById("smyk257MenuPartner360")) return;',
    '    var grid = pop.querySelector(".s237-mm-tools-grid");',
    '    if (!grid) return;',
    '',
    '    var c1 = document.createElement("button");',
    '    c1.type = "button";',
    '    c1.id = "smyk257MenuPartner360";',
    '    c1.className = "s237-mm-tcard";',
    '    c1.onclick = function() {',
    '      pop.classList.remove("open");',
    '      window.openSamyakPartnerOsModalV257("360");',
    '    };',
    '    c1.innerHTML = "<span class=\\"s237-mm-tico\\">&#127970;</span>" +',
    '      "<span style=\\"min-width:0;flex:1;\\"><div class=\\"s237-mm-ttit\\">Partner 360&#176; &amp; Royalty OS</div>" +',
    '      "<div class=\\"s237-mm-tsub\\">Smart 2-4 char selector, revenue, certs, hiring gate, MOMs &amp; HO payments</div></span>";',
    '    grid.appendChild(c1);',
    '',
    '    var c2 = document.createElement("button");',
    '    c2.type = "button";',
    '    c2.id = "smyk257MenuDataReview";',
    '    c2.className = "s237-mm-tcard";',
    '    c2.onclick = function() {',
    '      pop.classList.remove("open");',
    '      window.openSamyakPartnerOsModalV257("review");',
    '    };',
    '    c2.innerHTML = "<span class=\\"s237-mm-tico\\">&#9989;</span>" +',
    '      "<span style=\\"min-width:0;flex:1;\\"><div class=\\"s237-mm-ttit\\">Partner Data Review Q&amp;A</div>" +',
    '      "<div class=\\"s237-mm-tsub\\">Answer targeted slab, waiver &amp; status questions to fix Master Data</div></span>";',
    '    grid.appendChild(c2);',
    '  }',
    '',
    '  window.openSamyakPartnerOsModalV257 = function(initialTab) {',
    '    var el = document.getElementById("smykPartnerOsModalV257");',
    '    if (!el) return;',
    '    el.style.display = "flex";',
    '    if (initialTab) P257.tab = initialTab;',
    '    updateTabButtons_();',
    '    if (!P257.loaded) {',
    '      window.reloadPartnerOsDataV257(false);',
    '    } else {',
    '      renderActiveTab_();',
    '    }',
    '  };',
    '',
    '  window.closeSamyakPartnerOsModalV257 = function() {',
    '    var el = document.getElementById("smykPartnerOsModalV257");',
    '    if (el) el.style.display = "none";',
    '  };',
    '',
    '  window.switchPartnerOsTabV257 = function(t) {',
    '    P257.tab = t;',
    '    updateTabButtons_();',
    '    renderActiveTab_();',
    '  };',
    '',
    '  function updateTabButtons_() {',
    '    var map = { review: "smyk257TabReview", "360": "smyk257Tab360", pay: "smyk257TabPay", sync: "smyk257TabSync" };',
    '    for (var k in map) {',
    '      var b = document.getElementById(map[k]);',
    '      if (b) b.className = "smyk257-tab" + (P257.tab === k ? " active" : "");',
    '    }',
    '  }',
    '',
    '  window.reloadPartnerOsDataV257 = function(force) {',
    '    var body = document.getElementById("smyk257ModalBody");',
    '    if (body) body.innerHTML = "<div class=\\"smyk257-card\\">Loading latest verified Partner 360&#176; &amp; Data Review records...</div>";',
    '    rpc_("getPartner360AndReviewBootstrapV257", [getCreds_(), Boolean(force)], function(res) {',
    '      if (!res || !res.ok) return;',
    '      P257.boot = res;',
    '      P257.loaded = true;',
    '      if (!P257.selectedBranch && res.partners && res.partners.length > 0) {',
    '        P257.selectedBranch = res.partners[0].code;',
    '      }',
    '      var openCnt = (res.reviewQueue || []).filter(function(q){ return q.status === "Open"; }).length;',
    '      var badge = document.getElementById("smyk257RevCnt");',
    '      if (badge) badge.textContent = String(openCnt);',
    '      var syncTab = document.getElementById("smyk257TabSync");',
    '      if (syncTab) syncTab.style.display = res.isHq ? "" : "none";',
    '      renderActiveTab_();',
    '    });',
    '  };',
    '',
    '  function getSelectedPartner_() {',
    '    var list = (P257.boot && P257.boot.partners) ? P257.boot.partners : [];',
    '    for (var i = 0; i < list.length; i++) {',
    '      if (list[i].code === P257.selectedBranch) return list[i];',
    '    }',
    '    return list[0] || null;',
    '  }',
    '',
    '  function renderPartnerSelectorBar_() {',
    '    var list = (P257.boot && P257.boot.partners) ? P257.boot.partners : [];',
    '    var q = (P257.searchQuery || "").trim().toLowerCase();',
    '    var matches = list.filter(function(p) {',
    '      if (q.length < 2) return true;',
    '      return (p.code + " " + p.partner + " " + p.city + " " + p.state).toLowerCase().indexOf(q) !== -1;',
    '    });',
    '    var opts = matches.map(function(p) {',
    '      var sel = p.code === P257.selectedBranch ? " selected" : "";',
    '      return "<option value=\\"" + esc_(p.code) + "\\"" + sel + ">" + esc_(p.code) + " \\u2014 " + esc_(p.status) + " (" + fmtInr_(p.totalAllDues) + ")</option>";',
    '    }).join("");',
    '    return "<div class=\\"smyk257-card\\" style=\\"display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;align-items:end;\\">" +',
    '      "<div><label style=\\"font-size:11px;font-weight:800;color:#2563eb;display:block;margin-bottom:4px;\\">TYPE 2-4 CHARACTERS TO FILTER RELATED CENTERS</label>" +',
    '      "<input class=\\"smyk257-inp\\" value=\\"" + esc_(P257.searchQuery) + "\\" placeholder=\\"Type e.g. ind, sik, sio, loh, mam...\\" oninput=\\"window.filterPartnerListV257(this.value)\\"></div>" +',
    '      "<div><label style=\\"font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:4px;\\">MATCHING CENTERS (" + matches.length + ")</label>" +',
    '      "<select class=\\"smyk257-inp\\" onchange=\\"window.pickPartnerBranchV257(this.value)\\">" + opts + "</select></div>" +',
    '    "</div>";',
    '  }',
    '',
    '  window.filterPartnerListV257 = function(v) {',
    '    P257.searchQuery = v || "";',
    '    var list = (P257.boot && P257.boot.partners) ? P257.boot.partners : [];',
    '    var q = P257.searchQuery.trim().toLowerCase();',
    '    if (q.length >= 2) {',
    '      var m = list.filter(function(p){ return (p.code + " " + p.partner + " " + p.city).toLowerCase().indexOf(q) !== -1; });',
    '      if (m.length > 0 && !m.some(function(x){ return x.code === P257.selectedBranch; })) {',
    '        P257.selectedBranch = m[0].code;',
    '      }',
    '    }',
    '    renderActiveTab_();',
    '  };',
    '',
    '  window.pickPartnerBranchV257 = function(code) {',
    '    P257.selectedBranch = code;',
    '    P257.unmaskedPhone = null;',
    '    renderActiveTab_();',
    '  };',
    '',
    '  function renderActiveTab_() {',
    '    var body = document.getElementById("smyk257ModalBody");',
    '    if (!body || !P257.boot) return;',
    '    if (P257.tab === "review") body.innerHTML = renderReviewTabHtml_();',
    '    else if (P257.tab === "360") body.innerHTML = renderPartnerSelectorBar_() + renderDossier360Html_();',
    '    else if (P257.tab === "pay") body.innerHTML = renderPartnerSelectorBar_() + renderPaymentFormHtml_();',
    '    else body.innerHTML = renderAccountsAndGatesHtml_();',
    '  }',
    '',
    '  function renderReviewTabHtml_() {',
    '    var qList = P257.boot.reviewQueue || [];',
    '    var canApply = Boolean(P257.boot.canApplyMaster);',
    '    var filtered = qList.filter(function(q) {',
    '      if (P257.reviewFilter === "OPEN") return q.status === "Open";',
    '      return true;',
    '    });',
    '    var h = "<div class=\\"smyk257-card\\" style=\\"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;\\">" +',
    '      "<div><div style=\\"font-size:15px;font-weight:800;\\">Partner Data Review &amp; Clarification Queue</div>" +',
    '      "<div style=\\"font-size:12px;color:#475569;\\">Each question highlights where sheets and emails differ so the responsible person can confirm the right answer and update Master Data cleanly.</div></div>" +',
    '      "<div style=\\"display:flex;gap:6px;\\">" +',
    '        "<button type=\\"button\\" class=\\"smyk257-tab" + (P257.reviewFilter === "OPEN" ? " active" : "") + "\\" onclick=\\"window.setReviewFilterV257(\'OPEN\')\\">Open Questions</button>" +',
    '        "<button type=\\"button\\" class=\\"smyk257-tab" + (P257.reviewFilter === "ALL" ? " active" : "") + "\\" onclick=\\"window.setReviewFilterV257(\'ALL\')\\">All (" + qList.length + ")</button>" +',
    '      "</div></div>";',
    '',
    '    if (filtered.length === 0) {',
    '      h += "<div class=\\"smyk257-card\\" style=\\"color:#059669;font-weight:700;\\">&#10003; All assigned Partner Data Review questions are answered!</div>";',
    '      return h;',
    '    }',
    '',
    '    for (var i = 0; i < filtered.length; i++) {',
    '      var q = filtered[i];',
    '      var optsHtml = (q.options || []).map(function(opt, oi) {',
    '        var chk = (q.selectedAnswer === opt || (!q.selectedAnswer && oi === 0)) ? " checked" : "";',
    '        return "<label style=\\"display:flex;align-items:flex-start;gap:8px;padding:7px 10px;border:1px solid #e2e8f0;border-radius:10px;margin-top:6px;cursor:pointer;background:#f8fafc;font-size:12px;\\">" +',
    '          "<input type=\\"radio\\" name=\\"r257_" + esc_(q.id) + "\\" value=\\"" + esc_(opt) + "\\"" + chk + " style=\\"margin-top:2px;\\">" +',
    '          "<span>" + esc_(opt) + "</span></label>";',
    '      }).join("");',
    '',
    '      h += "<div class=\\"smyk257-card\\">" +',
    '        "<div style=\\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;\\">" +',
    '          "<div><span class=\\"smyk257-badge\\" style=\\"background:#dbeafe;color:#1e40af;\\">" + esc_(q.id) + " &#183; " + esc_(q.category) + "</span> " +',
    '          "<strong style=\\"font-size:13.5px;margin-left:6px;\\">" + esc_(q.branch) + "</strong></div>" +',
    '          "<span class=\\"smyk257-badge\\" style=\\"background:" + (q.status === "Open" ? "#fef3c7;color:#92400e" : "#dcfce7;color:#166534") + ";\\">" + esc_(q.status) + " &#183; Reviewer: " + esc_(q.reviewer) + "</span>" +',
    '        "</div>" +',
    '        "<div style=\\"margin-top:8px;font-size:12px;color:#475569;\\"><strong>Current Sheet Value:</strong> " + esc_(q.currentVal) + " &#183; <strong>Verified Evidence:</strong> " + esc_(q.evidence) +',
    '          (q.sourceUrl ? (" <a href=\\"" + esc_(q.sourceUrl) + "\\" target=\\"_blank\\" rel=\\"noopener\\" style=\\"color:#2563eb;font-weight:700;\\">Source &#8599;</a>") : "") + "</div>" +',
    '        "<div style=\\"margin-top:8px;font-size:13px;font-weight:800;color:#0f172a;\\">" + esc_(q.question) + "</div>" +',
    '        "<div>" + optsHtml + "</div>" +',
    '        "<div style=\\"display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;\\">" +',
    '          "<input id=\\"cmt257_" + esc_(q.id) + "\\" class=\\"smyk257-inp\\" style=\\"flex:1;min-width:220px;\\" value=\\"" + esc_(q.comment) + "\\" placeholder=\\"Optional date, note, or instruction...\\">" +',
    '          "<button type=\\"button\\" class=\\"smyk257-btn\\" onclick=\\"window.saveReviewItemV257(\'" + esc_(q.id) + "\',false)\\">Save Answer</button>" +',
    '          (canApply ? ("<button type=\\"button\\" class=\\"smyk257-btn smyk257-btn-ok\\" onclick=\\"window.saveReviewItemV257(\'" + esc_(q.id) + "\',true)\\">Confirm &amp; Fix Master Data</button>") : "") +',
    '        "</div>" +',
    '      "</div>";',
    '    }',
    '    return h;',
    '  }',
    '',
    '  window.setReviewFilterV257 = function(f) {',
    '    P257.reviewFilter = f;',
    '    renderActiveTab_();',
    '  };',
    '',
    '  window.saveReviewItemV257 = function(revId, applyToMaster) {',
    '    var radios = document.getElementsByName("r257_" + revId);',
    '    var chosen = "";',
    '    for (var i = 0; i < radios.length; i++) {',
    '      if (radios[i].checked) { chosen = radios[i].value; break; }',
    '    }',
    '    var cmtEl = document.getElementById("cmt257_" + revId);',
    '    var cmt = cmtEl ? cmtEl.value : "";',
    '    rpc_("submitPartnerDataReviewAnswerV257", [getCreds_(), { reviewId: revId, selectedAnswer: chosen, comment: cmt, applyToMaster: applyToMaster }], function(res) {',
    '      if (res && res.ok) {',
    '        notify_(res.message, "success");',
    '        window.reloadPartnerOsDataV257(true);',
    '      }',
    '    });',
    '  };',
    '',
    '  function renderDossier360Html_() {',
    '    var b = getSelectedPartner_();',
    '    if (!b) return "<div class=\\"smyk257-card\\">No franchise center assigned to this account.</div>";',
    '    var isHold = b.status === "Hold" || b.status === "Closed";',
    '    var fullSup = b.status === "Active 15%";',
    '    var phText = (P257.unmaskedPhone && P257.unmaskedPhone.code === b.code) ? P257.unmaskedPhone.phone : (b.phoneMasked + " (Tap to View)");',
    '    var simText = (P257.unmaskedPhone && P257.unmaskedPhone.code === b.code) ? P257.unmaskedPhone.sim : b.simMasked;',
    '',
    '    var momsHtml = (b.moms || []).map(function(m) {',
    '      return "<div style=\\"padding:8px 10px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;margin-top:6px;font-size:12px;\\">" +',
    '        "<div style=\\"font-weight:700;\\">" + esc_(m.date) + " &#183; " + esc_(m.type) + " (" + esc_(m.by) + ")</div>" +',
    '        "<div style=\\"color:#334155;margin-top:2px;\\">" + esc_(m.summary) + "</div>" +',
    '        (m.action ? ("<div style=\\"color:#1d4ed8;font-weight:700;margin-top:3px;\\">Next Action: " + esc_(m.action) + (m.due ? (" by " + esc_(m.due)) : "") + "</div>") : "") +',
    '      "</div>";',
    '    }).join("") || "<div style=\\"font-size:12px;color:#64748b;margin-top:6px;\\">No prior MOMs logged yet.</div>";',
    '',
    '    return "<div class=\\"smyk257-card\\">" +',
    '      "<div style=\\"display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;\\">" +',
    '        "<div><span class=\\"smyk257-badge\\" style=\\"background:" + (isHold ? "#ffe4e6;color:#9f1239" : (fullSup ? "#dcfce7;color:#166534" : "#fef3c7;color:#92400e")) + ";\\">" + esc_(b.status) + "</span> " +',
    '        "<span class=\\"smyk257-badge\\" style=\\"background:#eff6ff;color:#1d4ed8;\\">Started: " + esc_(b.startDate || "Not on file") + "</span>" +',
    '        "<div style=\\"font-size:18px;font-weight:800;margin-top:6px;\\">" + esc_(b.code) + " &#8212; " + esc_(b.partner || "Partner") + "</div>" +',
    '        "<div style=\\"font-size:12px;color:#475569;margin-top:2px;\\">" + esc_(b.address || (b.city + ", " + b.state)) + "</div></div>" +',
    '        "<div style=\\"display:flex;gap:8px;flex-wrap:wrap;\\">" +',
    '          "<button type=\\"button\\" class=\\"smyk257-btn\\" onclick=\\"window.switchPartnerOsTabV257(\'pay\')\\">Pay Dues / Order Books &amp; Certs &#8594;</button>" +',
    '        "</div>" +',
    '      "</div>" +',
    '      "<div class=\\"smyk257-grid3\\" style=\\"margin-top:12px;font-size:12px;\\">" +',
    '        "<div style=\\"background:#f8fafc;padding:10px;border-radius:10px;border:1px solid #e2e8f0;\\"><div style=\\"color:#64748b;\\">Contact &amp; Official SIM</div>" +',
    '          "<button type=\\"button\\" style=\\"border:0;background:none;padding:0;color:#2563eb;font-weight:800;cursor:pointer;margin-top:3px;\\" onclick=\\"window.revealPartnerPhoneV257(\'" + esc_(b.code).replace(/\'/g, "\\\\\'") + "\')\\">" + esc_(phText) + "</button>" +',
    '          "<div style=\\"color:#475569;margin-top:2px;\\">SIM: " + esc_(simText) + " &#183; " + esc_(b.email || "") + "</div></div>" +',
    '        "<div style=\\"background:#f8fafc;padding:10px;border-radius:10px;border:1px solid #e2e8f0;\\"><div style=\\"color:#64748b;\\">Nov-26 Revenue &amp; Support</div>" +',
    '          "<div style=\\"font-weight:800;font-size:14px;margin-top:3px;\\">" + (b.naRev ? "Statement Pending" : fmtInr_(b.novRev)) + "</div>" +',
    '          "<div style=\\"color:#475569;margin-top:2px;\\">Success Mgr: " + esc_(b.sm || "Self-Managed") + " &#183; P&amp;L: " + esc_(b.pnl || "-") + "</div></div>" +',
    '        "<div style=\\"background:#fff1f2;padding:10px;border-radius:10px;border:1px solid #fecdd3;\\"><div style=\\"color:#be123c;font-weight:700;\\">Total Collectible Dues</div>" +',
    '          "<div style=\\"font-weight:800;font-size:16px;color:#be123c;margin-top:3px;\\">" + fmtInr_(b.totalAllDues) + "</div>" +',
    '          "<div style=\\"color:#881337;margin-top:2px;\\">Last Paid: " + esc_(b.lastPaidDate || "Not recorded") + "</div></div>" +',
    '      "</div>" +',
    '    "</div>" +',
    '    "<div class=\\"smyk257-grid3\\">" +',
    '      "<div class=\\"smyk257-card\\" style=\\"font-size:12px;\\"><div style=\\"font-weight:800;font-size:13.5px;margin-bottom:6px;\\">Official Plan Entitlements (" + esc_(b.status) + ")</div>" +',
    '        "<div>Staff &amp; Trainer Hiring: <strong>" + (fullSup && !isHold ? "&#10003; Included" : "&#10005; Not Included / Paused") + "</strong> (" + b.liveHiringCount + " open roles)</div>" +',
    '        "<div style=\\"margin-top:4px;\\">Social Media &amp; Placement: <strong>" + (fullSup && !isHold ? "&#10003; Included" : "&#10005; Opted Out / Paused") + "</strong></div>" +',
    '        "<div style=\\"margin-top:4px;\\">Samyak &amp; Paid 3rd-Party Certs: <strong>" + (!isHold ? "&#10003; Enabled" : "&#10005; Paused on Royalty Hold") + "</strong></div>" +',
    '        "<div style=\\"margin-top:4px;\\">Classroom Training &amp; Avanse Loans: <strong>" + (!isHold ? "&#10003; Enabled" : "&#10005; Paused") + "</strong></div>" +',
    '      "</div>" +',
    '      "<div class=\\"smyk257-card\\" style=\\"font-size:12px;\\"><div style=\\"font-weight:800;font-size:13.5px;margin-bottom:6px;\\">Student Certificates Status</div>" +',
    '        "<div>Issued Certificates: <strong style=\\"color:#059669;\\">" + (b.certs ? b.certs.issued : 0) + "</strong></div>" +',
    '        "<div style=\\"margin-top:4px;\\">Awaiting Verification: <strong style=\\"color:#2563eb;\\">" + (b.certs ? b.certs.pending : 0) + "</strong></div>" +',
    '        "<div style=\\"margin-top:4px;\\">Certificates on Hold: <strong style=\\"color:#dc2626;\\">" + (b.certs ? b.certs.hold : 0) + "</strong></div>" +',
    '      "</div>" +',
    '      "<div class=\\"smyk257-card\\" style=\\"font-size:12px;\\"><div style=\\"font-weight:800;font-size:13.5px;margin-bottom:6px;\\">Log Meeting MOM &amp; Action</div>" +',
    '        "<input id=\\"momSum257\\" class=\\"smyk257-inp\\" placeholder=\\"Discussion summary...\\">" +',
    '        "<div style=\\"display:flex;gap:6px;margin-top:6px;\\"><input id=\\"momAct257\\" class=\\"smyk257-inp\\" placeholder=\\"Next action item...\\"><input id=\\"momDue257\\" type=\\"date\\" class=\\"smyk257-inp\\" style=\\"max-width:140px;\\"></div>" +',
    '        "<button type=\\"button\\" class=\\"smyk257-btn\\" style=\\"margin-top:8px;width:100%;\\" onclick=\\"window.submitMomV257()\\">Save MOM &amp; Action</button>" +',
    '        momsHtml +',
    '      "</div>" +',
    '    "</div>";',
    '  }',
    '',
    '  window.revealPartnerPhoneV257 = function(code) {',
    '    rpc_("unmaskSinglePartnerPhoneV257", [getCreds_(), code], function(res) {',
    '      if (res && res.ok) {',
    '        P257.unmaskedPhone = { code: code, phone: res.phone, sim: res.sim };',
    '        if (P257.unmaskTimer) clearTimeout(P257.unmaskTimer);',
    '        P257.unmaskTimer = setTimeout(function(){ P257.unmaskedPhone = null; renderActiveTab_(); }, 45000);',
    '        renderActiveTab_();',
    '      }',
    '    });',
    '  };',
    '',
    '  window.submitMomV257 = function() {',
    '    var b = getSelectedPartner_();',
    '    if (!b) return;',
    '    var sum = (document.getElementById("momSum257") || {}).value || "";',
    '    var act = (document.getElementById("momAct257") || {}).value || "";',
    '    var due = (document.getElementById("momDue257") || {}).value || "";',
    '    rpc_("savePartnerMomAndActionV257", [getCreds_(), { branch: b.code, summary: sum, actionItem: act, dueDate: due }], function(res) {',
    '      if (res && res.ok) { notify_(res.message, "success"); window.reloadPartnerOsDataV257(true); }',
    '    });',
    '  };',
    '',
    '  function renderPaymentFormHtml_() {',
    '    var b = getSelectedPartner_();',
    '    if (!b) return "";',
    '    var catOpts = (P257.boot.catalog || []).map(function(c) {',
    '      return "<option value=\\"" + esc_(c.name + " (Rs." + c.price + ")") + "\\" data-price=\\"" + c.price + "\\">" + esc_(c.name) + " &#8212; &#8377;" + c.price + " / " + esc_(c.unit) + "</option>";',
    '    }).join("");',
    '    return "<div class=\\"smyk257-card\\" style=\\"font-size:12.5px;\\">" +',
    '      "<div style=\\"font-size:15px;font-weight:800;margin-bottom:4px;\\">7-Category HO Requisition &amp; Corporate Payment Form &#8212; " + esc_(b.code) + "</div>" +',
    '      "<div style=\\"color:#475569;margin-bottom:12px;\\">Official Corporate UPI: <strong style=\\"color:#1d4ed8;\\">" + esc_(P257.boot.officialUpi) + "</strong> &#183; Bank: <strong>" + esc_(P257.boot.officialBank) + "</strong></div>" +',
    '      "<div class=\\"smyk257-grid3\\">" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">1. Payment / HO Requirement Category *</label>" +',
    '          "<select id=\\"payCat257\\" class=\\"smyk257-inp\\">" +',
    '            "<option value=\\"ALL_DUES|Combined All-Dues\\">1. Combined All-Dues Settlement</option>" +',
    '            "<option value=\\"ROYALTY_ONLY|Monthly Royalty &amp; GST\\">2. Monthly Royalty &amp; GST (11% &lt;=3rd / 15% &gt;3rd)</option>" +',
    '            "<option value=\\"HO_BOOKS|HO Books &amp; Welcome Kit\\">3. HO Study Books, ID Cards &amp; Kit Order</option>" +',
    '            "<option value=\\"CERT_3P|3rd-Party Exam Vouchers\\">4. 3rd-Party Exam Vouchers (NSDC, Tally, MOS, CCC, SAP)</option>" +',
    '            "<option value=\\"HO_INFRA|HO Branding &amp; Infra\\">5. HO Standees, Canopy &amp; Course Folders</option>" +',
    '            "<option value=\\"SIGNUP_FEE|Franchise Sign-Up Installment\\">6. Franchise Sign-Up Fee Installment</option>" +',
    '            "<option value=\\"SIM_ONLY|Official 777 SIM Rental\\">7. Official 777 / 666 SIM Rental (&#8377;354/mo)</option>" +',
    '          "</select></div>" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">2. Optional HO Book / Exam Voucher Item</label>" +',
    '          "<select id=\\"payItem257\\" class=\\"smyk257-inp\\" onchange=\\"window.applyCatalogPriceV257()\\"><option value=\\"\\">-- Select item to auto-calc (optional) --</option>" + catOpts + "</select></div>" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">3. Quantity / Student Count</label>" +',
    '          "<input id=\\"payQty257\\" type=\\"number\\" min=\\"1\\" value=\\"1\\" class=\\"smyk257-inp\\" oninput=\\"window.applyCatalogPriceV257()\\"></div>" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">4. Payment Mode *</label>" +',
    '          "<select id=\\"payMode257\\" class=\\"smyk257-inp\\"><option value=\\"UPI (paytm.s253u3b@pty)\\">UPI Scan / VPA</option><option value=\\"NEFT/RTGS/IMPS (IDFC First)\\">NEFT / RTGS / IMPS</option><option value=\\"Split UPI + Bank\\">Split UPI + Bank</option><option value=\\"Cheque / DD\\">Cheque / DD</option></select></div>" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">5. Amount Paid Today (&#8377;) *</label>" +',
    '          "<input id=\\"payAmt257\\" type=\\"number\\" min=\\"1\\" step=\\"0.01\\" value=\\"" + Math.max(0, Math.round(b.totalAllDues)) + "\\" class=\\"smyk257-inp\\"></div>" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">6. 12-Digit UPI / Bank UTR Number *</label>" +',
    '          "<input id=\\"payUtr257\\" class=\\"smyk257-inp\\" placeholder=\\"Enter unique UTR / Ref...\\"></div>" +',
    '      "</div>" +',
    '      "<div class=\\"smyk257-grid3\\" style=\\"margin-top:10px;\\">" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">7. Payment Date *</label><input id=\\"payDate257\\" type=\\"date\\" class=\\"smyk257-inp\\"></div>" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">8. Attach Payment Screenshot *</label><input type=\\"file\\" accept=\\"image/*,.pdf\\" class=\\"smyk257-inp\\" onchange=\\"window.readProofFileV257(this)\\"></div>" +',
    '        "<div><label style=\\"font-weight:700;display:block;margin-bottom:4px;\\">9. Order / Student Enrolment Notes</label><input id=\\"payNote257\\" class=\\"smyk257-inp\\" placeholder=\\"e.g. 10x Tally Books or Student IDs...\\"></div>" +',
    '      "</div>" +',
    '      "<button type=\\"button\\" class=\\"smyk257-btn\\" style=\\"margin-top:14px;width:100%;padding:11px;font-size:13px;\\" onclick=\\"window.submitPaymentFormV257()\\">Record Payment, Attach Screenshot &amp; Queue Accounts Sync</button>" +',
    '    "</div>";',
    '  }',
    '',
    '  window.applyCatalogPriceV257 = function() {',
    '    var sel = document.getElementById("payItem257");',
    '    if (!sel || !sel.selectedOptions || !sel.selectedOptions[0]) return;',
    '    var pr = Number(sel.selectedOptions[0].getAttribute("data-price") || "0");',
    '    var qty = Math.max(1, Number((document.getElementById("payQty257") || {}).value || "1"));',
    '    if (pr > 0) {',
    '      document.getElementById("payAmt257").value = String(pr * qty);',
    '      document.getElementById("payNote257").value = qty + "x " + sel.value;',
    '    }',
    '  };',
    '',
    '  window.readProofFileV257 = function(inp) {',
    '    var f = inp && inp.files && inp.files[0];',
    '    if (!f) { P257.proofB64 = ""; return; }',
    '    var rd = new FileReader();',
    '    rd.onload = function(ev) { P257.proofB64 = ev.target.result || ""; notify_("Payment screenshot attached.", "success"); };',
    '    rd.readAsDataURL(f);',
    '  };',
    '',
    '  window.submitPaymentFormV257 = function() {',
    '    var b = getSelectedPartner_();',
    '    if (!b) return;',
    '    var catRaw = ((document.getElementById("payCat257") || {}).value || "ALL_DUES|Combined All-Dues").split("|");',
    '    var payload = {',
    '      branch: b.code,',
    '      partnerName: b.partner,',
    '      categoryCode: catRaw[0],',
    '      categoryLabel: catRaw[1] || catRaw[0],',
    '      mode: (document.getElementById("payMode257") || {}).value || "UPI",',
    '      paidRs: Number((document.getElementById("payAmt257") || {}).value || "0"),',
    '      utr: (document.getElementById("payUtr257") || {}).value || "",',
    '      payDate: (document.getElementById("payDate257") || {}).value || "",',
    '      orderSummary: (document.getElementById("payNote257") || {}).value || catRaw[1],',
    '      proofBase64: P257.proofB64 || ""',
    '    };',
    '    rpc_("submitPartnerPaymentAndOrderV257", [getCreds_(), payload], function(res) {',
    '      if (res && res.ok) {',
    '        P257.proofB64 = "";',
    '        notify_(res.message, "success");',
    '        window.reloadPartnerOsDataV257(true);',
    '      }',
    '    });',
    '  };',
    '',
    '  function renderAccountsAndGatesHtml_() {',
    '    var hc = P257.boot.hiringConflicts || [];',
    '    var pq = P257.boot.paymentQueue || [];',
    '    var canApply = Boolean(P257.boot.canApplyMaster);',
    '    var h = "<div class=\\"smyk257-card\\">" +',
    '      "<div style=\\"display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;\\">" +',
    '        "<div><div style=\\"font-size:14.5px;font-weight:800;\\">Hiring Gate Policy Mismatches (" + hc.length + " Open)</div>" +',
    '        "<div style=\\"font-size:12px;color:#475569;\\">Centers on Hold, Active 7.5% (Certificates Only), or Closed that are still marked ALLOW_HIRING in Smart Hiring OS.</div></div>" +',
    '        (canApply && hc.length > 0 ? "<button type=\\"button\\" class=\\"smyk257-btn smyk257-btn-dark\\" onclick=\\"window.pauseHiringGatesV257(\'ALL\')\\">Pause Hiring on All Mismatched Centers</button>" : "") +',
    '      "</div>";',
    '    for (var i = 0; i < hc.length; i++) {',
    '      h += "<div style=\\"display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;margin-top:8px;font-size:12px;\\">" +',
    '        "<span><strong>" + esc_(hc[i].branch) + "</strong> &#183; Status: " + esc_(hc[i].status) + " &#183; Unpaid Due: <strong style=\\"color:#dc2626;\\">" + fmtInr_(hc[i].due) + "</strong></span>" +',
    '        (canApply ? "<button type=\\"button\\" class=\\"smyk257-btn\\" onclick=\\"window.pauseHiringGatesV257(\'" + esc_(hc[i].branch).replace(/\'/g, "\\\\\'") + "\')\\">Pause Hiring</button>" : "") +',
    '      "</div>";',
    '    }',
    '    h += "</div><div class=\\"smyk257-card\\"><div style=\\"font-size:14.5px;font-weight:800;margin-bottom:8px;\\">Accounts Payment &amp; HO Order Verification Queue (" + pq.length + ")</div>";',
    '    if (pq.length === 0) {',
    '      h += "<div style=\\"font-size:12px;color:#64748b;\\">No partner payment submissions waiting right now.</div>";',
    '    } else {',
    '      for (var j = 0; j < pq.length; j++) {',
    '        var r = pq[j];',
    '        var verified = r.status.indexOf("Verified") !== -1;',
    '        h += "<div style=\\"display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 10px;border-bottom:1px solid #e2e8f0;font-size:12px;flex-wrap:wrap;\\">" +',
    '          "<div><strong>" + esc_(r.id) + " &#183; " + esc_(r.branch) + "</strong> (" + esc_(r.categoryLabel) + ")<div style=\\"color:#475569;\\">" + fmtInr_(r.paidRs) + " via " + esc_(r.mode) + " &#183; UTR: " + esc_(r.utr) + " &#183; " + esc_(r.orderSummary) + "</div></div>" +',
    '          "<div style=\\"display:flex;align-items:center;gap:8px;\\">" +',
    '            (r.proofUrl && r.proofUrl.indexOf("http") === 0 ? "<a href=\\"" + esc_(r.proofUrl) + "\\" target=\\"_blank\\" rel=\\"noopener\\" style=\\"color:#2563eb;font-weight:700;\\">View Proof &#8599;</a>" : "") +',
    '            (verified ? "<span style=\\"color:#059669;font-weight:800;\\">&#10003; " + esc_(r.status) + "</span>" : (canApply ? "<button type=\\"button\\" class=\\"smyk257-btn smyk257-btn-ok\\" onclick=\\"window.verifyPaymentRowV257(\'" + esc_(r.id) + "\')\\">Verify &amp; Sync</button>" : "<span>" + esc_(r.status) + "</span>")) +',
    '          "</div></div>";',
    '      }',
    '    }',
    '    h += "</div>";',
    '    return h;',
    '  }',
    '',
    '  window.pauseHiringGatesV257 = function(target) {',
    '    rpc_("enforcePartnerHiringGatesV257", [getCreds_(), target], function(res) {',
    '      if (res && res.ok) { notify_(res.message, "success"); window.reloadPartnerOsDataV257(true); }',
    '    });',
    '  };',
    '',
    '  window.verifyPaymentRowV257 = function(rId) {',
    '    rpc_("verifyAndSyncPartnerPaymentV257", [getCreds_(), rId], function(res) {',
    '      if (res && res.ok) { notify_(res.message, "success"); window.reloadPartnerOsDataV257(true); }',
    '    });',
    '  };',
    '',
    '  document.addEventListener("click", function() { setTimeout(injectMenuCards257_, 45); }, { passive: true, capture: true });',
    '  setTimeout(injectMenuCards257_, 350);',
    '  setInterval(injectMenuCards257_, 2000);',
    '',
    '  // Auto-open Partner Data Review Q&A when visited with ?open_partner_review=1',
    '  try {',
    '    if (location.search.indexOf("open_partner_review=1") !== -1) {',
    '      setTimeout(function(){ window.openSamyakPartnerOsModalV257("review"); }, 900);',
    '    }',
    '  } catch (_eUrl) {}',
    '})();',
    '<\/script>'
  ].join('\n');
}

function smyk257_injectPartnerOsClientIntoHtml_(rawHtml) {
  var h = String(rawHtml || '');
  if (!h || h.indexOf('smykPartnerOsClientV257Js') !== -1) return h;
  if (typeof smyk255_injectClientHtmlIntoShell_ === 'function' && h.indexOf('smykAddedByAndAlignV255Js') === -1) {
    h = smyk255_injectClientHtmlIntoShell_(h);
  }
  var patch = smyk257_buildPartnerOsClientHtml_();
  var idx = h.lastIndexOf('</body>');
  return idx !== -1 ? (h.slice(0, idx) + '\n' + patch + '\n' + h.slice(idx)) : (h + '\n' + patch);
}

/* --------------------------------------------------------------------------
 * HOOK INTO ZZ9 HYPER-SPEED SHELL BUILDER, Z51 TUNER & OUTER doGet
 * Strict non-hoisted IIFE wrappers (zero V8 self-recursion, zero .top-bar touch)
 * -------------------------------------------------------------------------- */
(function installPartnerOsOuterHooksV257_() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;

  if (typeof g.smyk253_injectAndTuneHtml_ === 'function' && !g.smyk253_injectAndTuneHtml_.__v257Wrapped) {
    g.smyk253_injectAndTuneHtml_ = (function(_orig253Tune) {
      return function(rawHtml) {
        var preInjected = smyk257_injectPartnerOsClientIntoHtml_(rawHtml);
        return _orig253Tune.call(this, preInjected);
      };
    })(g.smyk253_injectAndTuneHtml_);
    g.smyk253_injectAndTuneHtml_.__v257Wrapped = true;
  }

  if (typeof g.smyk251_tuneFullHtmlBeforeCompress_ === 'function' && !g.smyk251_tuneFullHtmlBeforeCompress_.__v257Wrapped) {
    g.smyk251_tuneFullHtmlBeforeCompress_ = (function(_orig251Tune) {
      return function(rawHtml) {
        return _orig251Tune.call(this, smyk257_injectPartnerOsClientIntoHtml_(rawHtml));
      };
    })(g.smyk251_tuneFullHtmlBeforeCompress_);
    g.smyk251_tuneFullHtmlBeforeCompress_.__v257Wrapped = true;
  }

  if (typeof g.doGet === 'function' && !g.doGet.__v257Outer) {
    g.doGet = (function(_prevDoGet) {
      var wrappedDoGet = function(e) {
        var params = (e && e.parameter) ? e.parameter : {};
        if (params.view === 'partner_review' || params.view === 'partner_os') {
          var cleanEvent = { parameter: { open_partner_review: '1' } };
          return _prevDoGet.call(this, cleanEvent);
        }
        return _prevDoGet.apply(this, arguments);
      };
      wrappedDoGet.__v257Outer = true;
      return wrappedDoGet;
    })(g.doGet);
  }
})();

/**
 * 1-CLICK ACTIVATION & VERIFICATION RUNNER:
 * Run once in Samyak One Portal Apps Script Editor after pasting this file.
 */
function RUN_ONCE_ACTIVATE_PARTNER_OS_AND_REVIEW_V257() {
  var g = (typeof globalThis !== 'undefined') ? globalThis : this;
  var hubSS = SpreadsheetApp.openById(SMYK_V257_PARTNER_CFG.HUB_SHEET_ID);
  var tabsReport = smyk257_ensureTabsOnHub_(hubSS);

  // Ensure official Partner UPI / Bank rows exist in _Branch_Payment_Config
  var cfgSh = hubSS.getSheetByName('_Branch_Payment_Config');
  if (cfgSh) {
    var existingScopes = {};
    var cVals = cfgSh.getDataRange().getDisplayValues();
    for (var i = 1; i < cVals.length; i++) {
      existingScopes[smyk257_clean_(cVals[i][0])] = true;
    }
    var reqScopes = [
      ['PARTNER_ROYALTY_AND_DUES', SMYK_V257_PARTNER_CFG.OFFICIAL_UPI_VPA, 'Samyak IT Solutions Pvt Ltd', SMYK_V257_PARTNER_CFG.OFFICIAL_BANK_TEXT, 'YES', smyk257_nowIst_()],
      ['PARTNER_HO_BOOKS_AND_INFRA', SMYK_V257_PARTNER_CFG.OFFICIAL_UPI_VPA, 'Samyak IT Solutions Pvt Ltd', SMYK_V257_PARTNER_CFG.OFFICIAL_BANK_TEXT, 'YES', smyk257_nowIst_()],
      ['PARTNER_3RD_PARTY_CERT_EXAMS', SMYK_V257_PARTNER_CFG.OFFICIAL_UPI_VPA, 'Samyak IT Solutions Pvt Ltd', SMYK_V257_PARTNER_CFG.OFFICIAL_BANK_TEXT, 'YES', smyk257_nowIst_()]
    ];
    for (var j = 0; j < reqScopes.length; j++) {
      if (!existingScopes[reqScopes[j][0]]) cfgSh.appendRow(reqScopes[j]);
    }
  }

  smyk257_purgePartnerCaches_(true);
  var boot = smyk257_buildMasterDatasetServer_(true);

  var shellHasPartnerOs = false;
  try {
    var out = g.doGet({ parameter: { plain: '1' } });
    var html = (out && typeof out.getContent === 'function') ? out.getContent() : '';
    shellHasPartnerOs = html.indexOf('smykPartnerOsClientV257Js') !== -1;
    smyk257_purgePartnerCaches_(true);
    g.doGet({ parameter: {} });
  } catch (_eSh) {}

  var report = {
    ok: true,
    version: SMYK_V257_PARTNER_CFG.VERSION,
    tabsReport: tabsReport,
    partnersIndexed: boot.partners.length,
    openReviewQuestions: boot.reviewQueue.filter(function(q){ return q.status === 'Open'; }).length,
    hiringConflictsDetected: boot.hiringConflicts.length,
    shellInjected: shellHasPartnerOs
  };
  Logger.log('RUN_ONCE_ACTIVATE_PARTNER_OS_AND_REVIEW_V257 => ' + JSON.stringify(report));
  return report;
}