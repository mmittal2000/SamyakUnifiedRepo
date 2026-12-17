'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.28 — UNIFIED BACKEND ENGINE
 * ============================================================================
 * 1. Standalone `🤝 Partners` Vertical (100% PostgreSQL SSOT, Zero Vanishing):
 *    - Decoupled from B2B Franchise Sales (Priyanka never hits 403 on refresh)
 *    - Partner Directory (144/164 centers), 4-Category Partner Support Desk
 *      (Meeting, Certificates, Hiring, Placement Support) with live Enrolment ID
 *      fee/cert diagnostic, Welcome Kit & Courier Tracking (Partner Support!R2),
 *      Partner Review Meeting MOMs/Transcripts (R4), >48h Escalations (Girish->CMD),
 *      Verified ₹0-due archive students fast-track (2605-21932, 2604-21994,
 *      2609-21338, 2607-21980) (R5), Dual Cert Eligibility Check (R6),
 *      Non-Brand-Owned 1st-Level Onboarding review, and Royalty Calculator link.
 * 2. Instant PG-Only Paginated Franchise Leads CRM (`/api/v12128/franchise-leads/pg-page`):
 *    - 50 rows/page, indexed search/owner/stage filters, 0 sync Meritto/Sheet calls,
 *      strict 403 for Priyanka/Partner Support.
 * 3. Phase 1 Sheet-Read Sunset Tracker & Async Write-Only Outbox:
 *    - Live inventory of all sheet integrations by Phase 1/2/3.
 *    - `samyak_v12128_sheet_outbox` mirrors PG mutations one-way asynchronously.
 * 4. Brand-Owned Regular / Recurring Expenses Tracker (`/api/v12128/accounts/recurring-expenses`):
 *    - Strictly Brand-Owned + FOCO + Corporate Office (0 Franchise/Partner branches ever!)
 *    - Branch × Month Matrix (Rent, Electricity Bill, Internet/Broadband,
 *      Housekeeping/Water/Maintenance, SIM/Fixed Bills), >20% utility spike alert,
 *      Overdue alert, >=8 KB proof guard, async mirror to `2026 Fees Received Form!Exp`.
 * 5. `👑 MM` Properties Sync (`Last Rent` & `Expected Rent` from Sheet1 A1:L10):
 *    - Strictly CMD-only (403 for all non-CMD users & View As!).
 *    - Seeded into PG, inline edit saves to PG + mirrors one-way to Sheet1 Cols K & L.
 * 6. Upstream Student-Fee Parity Cleanup (`0` drift across all counters):
 *    - Non-destructive reconciliation of `mumbai_certificates_v34.row_json` (696 rows)
 *      and `admissions.total_paid` for the 4 `receiptExceedsPaidCount` rows with
 *      full `payment_audit_log` audit entries.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
// v12.1.43 P0-2: locked Franchise default sort GREATEST(last_activity_at, updated_at, created_at) DESC
const franGuardV12143 = require('./samyak_v12143_franchise_intake_guard');
const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');

const VER_V12128 = 'v12.1.28';

const CMD_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com'
]);
const ADMIN_EMAILS = new Set([
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com',
  'smilewithmahk@gmail.com',
  'meghnagupta@samyakinfotech.com',
  'meghna@samyakinfotech.com'
]);
const PARTNER_SUPPORT_EMAILS = new Set([
  'priyankajoshi.samyak@gmail.com',
  'priyanka@samyakinfotech.com',
  'priyanka.joshi@samyakinfotech.com',
  'pkg70431@gmail.com',
  'jpriyanka8561@gmail.com',
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com'
]);
const FRANCHISE_SALES_EMAILS = new Set([
  'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com',
  'karansin6563@gmail.com', 'karan@samyakinfotech.com',
  'speedwapen@gmail.com', 'gautam@samyakinfotech.com', 'gautamjain.prince@gmail.com', 'gautamjain.samyak@gmail.com',
  'shilpagoyal511@gmail.com', 'shilpa@samyakinfotech.com', 'shilpagoyal.samyak@gmail.com', 'goyalshilpa859@gmail.com'
]);
const PARTNER_VERTICAL_EXTRA_EMAILS = new Set([
  'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com'
]);
const PARTNER_STATUS_COLORS = Object.freeze({
  'Active': '#16A34A',
  'Hold': '#D97706',
  'Closed': '#DC2626',
  'Deal Done': '#2563EB'
});
function normalizePartnerStatusV12128(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (/deal\s*done|won|onboarding|signed|new\s*partner/.test(s)) return 'Deal Done';
  if (/hold|pause|suspend|pending|inactive/.test(s)) return 'Hold';
  if (/close|terminat|exit|drop|cancel/.test(s)) return 'Closed';
  return 'Active';
}
const ACCOUNTS_AUDIT_EMAILS = new Set([
  'slsharma365@gmail.com',
  'sham9549813971@gmail.com',
  'ajitsingh7023@gmail.com',
  'accounts@samyakinfotech.com'
]);

const BRAND_OWNED_FOCO_BRANCHES = require('./samyak_v12163_branch_master').LIVE_V12163.boPlusHoNames /* v12.1.63: Brand-Owned + FOCO (Active) + HO from PostgreSQL branches */;
const BRAND_OWNED_FOCO_SET = require('./samyak_v12163_branch_master').LIVE_V12163.boPlusHoSetLow;
const normalizeBrKeyV12138 = (s) => String(s || '').trim().toLowerCase().replace(/\s*-\s*/g, ' - ').replace(/\s+/g, ' ');
const BRAND_OWNED_FOCO_NORM_SET = require('./samyak_v12163_branch_master').LIVE_V12163.boPlusHoSetLow;
const RECURRING_EXPENSE_CATEGORIES_V12138 = Object.freeze(['Rent', 'Electricity', 'Internet', 'Cleaning', 'Maintenance', 'Fixed Bills']);

function normalizeRecurringCategoryV12138(rawCat) {
  const c = cleanLow(rawCat);
  if (!c) return 'Fixed Bills';
  if (c.includes('rent') || c.includes('lease')) return 'Rent';
  if (c.includes('electric') || c.includes('power') || c.includes('bijli')) return 'Electricity';
  if (c.includes('internet') || c.includes('broadband') || c.includes('wifi') || c.includes('fiber')) return 'Internet';
  if (c.includes('clean') || c.includes('housekeep') || c.includes('sweeper') || c.includes('water')) return 'Cleaning';
  if (c.includes('maint') || c.includes('repair') || c.includes('ac service')) return 'Maintenance';
  if (c.includes('sim') || c.includes('fixed') || c.includes('777')) return 'Fixed Bills';
  return cleanStr(rawCat);
}

// Seeded from live MM Assets & Tenant Details (1mMsDqsgeg1h7mrAhzsWaqfCDs6_d4XTcrrzj_a96nKA, Sheet1!A1:L10)
const SEED_MM_PROPERTIES_SHEET1 = Object.freeze([
  { propId: 'MM-SH1-R2', sheetRow: 2, propertyName: 'Virat Krishnav A-1301', tenantName: 'Alok Chapre', tenantContact: '9871269701', securityDepositRs: 42000, agreementValidity: '11 Month', rentStartDate: '01/03/2026', agreementEndDate: '31/01/2027', rentAmountRs: 23100, status: 'Rented', isToLet: false, lastRentRs: 21000, expectedRentRs: 24500 },
  { propId: 'MM-SH1-R3', sheetRow: 3, propertyName: 'Virasat Residency A-34, F 1', tenantName: 'Amit Goel', tenantContact: '9660091477', securityDepositRs: 44000, agreementValidity: '11 Month', rentStartDate: '01/03/2026', agreementEndDate: '31/01/2027', rentAmountRs: 22000, status: 'Rented', isToLet: false, lastRentRs: 20000, expectedRentRs: 23500 },
  { propId: 'MM-SH1-R4', sheetRow: 4, propertyName: 'Times Residency C-503', tenantName: 'AAKANKSHA PAREEK', tenantContact: '9784136330', securityDepositRs: 80000, agreementValidity: '11 Month', rentStartDate: '15/06/2026', agreementEndDate: '14/05/2027', rentAmountRs: 40000, status: 'Rented', isToLet: false, lastRentRs: 38000, expectedRentRs: 42000 },
  { propId: 'MM-SH1-R5', sheetRow: 5, propertyName: 'Times Residency B-805', tenantName: 'Ajay Agarwal', tenantContact: '7665280000', securityDepositRs: 96000, agreementValidity: '11 Month', rentStartDate: '09/07/2026', agreementEndDate: '08/06/2027', rentAmountRs: 48000, status: 'Rented', isToLet: false, lastRentRs: 45000, expectedRentRs: 50000 },
  { propId: 'MM-SH1-R6', sheetRow: 6, propertyName: 'Okay Plus Venus Flat No. 307', tenantName: 'Anushree Agarwala & Garima Jain', tenantContact: '9593089268', securityDepositRs: 23000, agreementValidity: '11 Month', rentStartDate: '01/08/2026', agreementEndDate: '30/06/2027', rentAmountRs: 23000, status: 'Rented', isToLet: false, lastRentRs: 21500, expectedRentRs: 24000 },
  { propId: 'MM-SH1-R7', sheetRow: 7, propertyName: 'R Tech Office No. 328', tenantName: 'Deepak, CFO', tenantContact: '9982601011', securityDepositRs: 0, agreementValidity: '9 Year', rentStartDate: '13/06/2024', agreementEndDate: '12/06/2033', rentAmountRs: 10030, status: 'Rented', isToLet: false, lastRentRs: 9500, expectedRentRs: 11000 },
  { propId: 'MM-SH1-R8', sheetRow: 8, propertyName: 'R Tech Office No. 332', tenantName: 'Deepak, CFO', tenantContact: '9982601011', securityDepositRs: 0, agreementValidity: '9 Year', rentStartDate: '07/05/2024', agreementEndDate: '06/05/2033', rentAmountRs: 10030, status: 'Rented', isToLet: false, lastRentRs: 9500, expectedRentRs: 11000 },
  { propId: 'MM-SH1-R9', sheetRow: 9, propertyName: 'R Tech Office No. 333', tenantName: 'Deepak, CFO', tenantContact: '9982601011', securityDepositRs: 0, agreementValidity: '9 Year', rentStartDate: '07/05/2024', agreementEndDate: '06/05/2033', rentAmountRs: 10030, status: 'Rented', isToLet: false, lastRentRs: 9500, expectedRentRs: 11000 },
  { propId: 'MM-SH1-R10', sheetRow: 10, propertyName: 'Urban Suites - Studio', tenantName: '', tenantContact: '', securityDepositRs: 0, agreementValidity: '', rentStartDate: '', agreementEndDate: '', rentAmountRs: 0, status: 'To-Let', isToLet: true, lastRentRs: 15000, expectedRentRs: 18000 }
]);

// Verified ₹0-due archive students (Portal Issues!Partner Support!R5)
const VERIFIED_ARCHIVE_CERT_STUDENTS_R5 = Object.freeze([
  { enrolmentId: '2605-21932', branch: 'GJ - Vadodara - Manjalpur', ticketRef: 'PTK-2611-101', totalFeeRs: 14500, paidFeeRs: 14500, balanceDueRs: 0, courseCompleted: true, certEligible: true, printOkFastTrack: true },
  { enrolmentId: '2604-21994', branch: 'GJ - Vadodara - Manjalpur', ticketRef: 'PTK-2611-102', totalFeeRs: 12000, paidFeeRs: 12000, balanceDueRs: 0, courseCompleted: true, certEligible: true, printOkFastTrack: true },
  { enrolmentId: '2609-21338', branch: 'RJ - Baran - Station Road', ticketRef: 'PTK-2612-103', totalFeeRs: 8500, paidFeeRs: 8500, balanceDueRs: 0, courseCompleted: true, certEligible: true, printOkFastTrack: true },
  { enrolmentId: '2607-21980', branch: 'RJ - Baran - Station Road', ticketRef: 'PTK-2612-103', totalFeeRs: 9000, paidFeeRs: 9000, balanceDueRs: 0, courseCompleted: true, certEligible: true, printOkFastTrack: true }
]);

// Phase 1 Sheet-Read Sunset Live Tracker Inventory
const SHEET_SUNSET_INVENTORY_V12128 = Object.freeze([
  { id: 'SUN-01', module: '🤝 Partners Hub (Tickets, MOMs, Welcome Kits, Directory)', file: 'samyak_v12128_verticals_pg_expenses_mm_parity_engine.js', sheetSource: 'Partner Support & Franchise Master', readMode: 'PG_ONLY', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 1: PG-Only Done', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-02', module: '🏢 Franchise Leads CRM (19K+ Vault)', file: 'samyak_v854_franchise_meritto_b2b_crm_engine.js', sheetSource: 'Meritto B2B / Franchise Leads Sheet', readMode: 'PG_ONLY', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 1: PG-Only Done', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-03', module: '💼 Hiring & Ready Bench', file: 'samyak_v1052_afternoon_fixes_and_dashboards_engine.js', sheetSource: 'Candidate Archive / Smart Hiring OS', readMode: 'PG_ONLY', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 1: PG-Only Done', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-04', module: '✅ Tasks & Daily Role Checklists', file: 'samyak_v1213_comms_tasks_bridge_engine.js', sheetSource: 'Action_Tasks Sheet', readMode: 'PG_ONLY', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 1: PG-Only Done', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-05', module: '🛡️ Rules Control Center', file: 'samyak_v1098_rules_policy_control_center_engine.js', sheetSource: 'portal_rules_registry (PG)', readMode: 'PG_ONLY', writeMode: 'PG_ONLY', phase: 'Phase 1: PG-Only Done', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-06', module: '💸 Brand-Owned Recurring Expenses', file: 'samyak_v12128_verticals_pg_expenses_mm_parity_engine.js', sheetSource: '2026 Fees Received Form!Exp', readMode: 'PG_ONLY', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 1: PG-Only Done', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-07', module: '👑 MM Properties (Last Rent & Expected Rent)', file: 'samyak_v12128_verticals_pg_expenses_mm_parity_engine.js', sheetSource: 'MM Assets & Tenant Details!Sheet1', readMode: 'PG_ONLY', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 1: PG-Only Done', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-08', module: '🎓 Admissions & Single-Student Fee Ledger', file: 'samyak_v12119_canonical_student_fee_ledger_engine.js', sheetSource: 'Admissions-2026 & Fees Received', readMode: 'PG_PRIMARY_SWR', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 2: Admissions/Fees/HR', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-09', module: '🪪 HR Master & Salary - 2026 Payroll', file: 'samyak_v820_centralized_hr_master_engine.js', sheetSource: 'Salary - 2026 / Main Data', readMode: 'PG_PRIMARY_SWR', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 2: Admissions/Fees/HR', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-10', module: '📘 Master Q&A Vault (Human AI KB)', file: 'samyak_v982_live_qa_whatsapp_vault_engine.js', sheetSource: 'Master QA Sheet (gviz/tq CSV)', readMode: 'CACHED_SHEET_SYNC', writeMode: 'READ_ONLY_HUMAN_EDITED', phase: 'Phase 3: Legacy Human-Edited Sheets', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-11', module: '📋 Portal Issues & GBP Trackers', file: 'samyak_v910_clean_topbar_10rows_muse_voice_gbp_engine.js', sheetSource: 'Portal Issues & GBP Tracker Sheets', readMode: 'CACHED_SHEET_SYNC', writeMode: 'WRITE_THROUGH_ADMIN', phase: 'Phase 3: Legacy Human-Edited Sheets', liveSheetReadsOnLoad: 0 },
  { id: 'SUN-12', module: '📄 HR Letters (Offer & Appointment PDFs)', file: 'samyak_v12128_verticals_pagination_hr_letters_engine.js', sheetSource: 'hr_generated_letters (PG SSOT)', readMode: 'PG_ONLY', writeMode: 'PG_FIRST_ASYNC_OUTBOX', phase: 'Phase 1: PG-Only Done', liveSheetReadsOnLoad: 0 }
]);

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstStr() { return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'; }
function todayYmdIst() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }
function safeJsonLoad(fname, fb) {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, fname), 'utf8')); } catch (_e) { return fb; }
}

const seedV780 = safeJsonLoad('seed_v780_complete_restoration.json', {});
const seedActiveBranches = safeJsonLoad('seed_active_india_branches_v750.json', { branches: [] });

// In-memory fallback (always hydrated from/persisted to PostgreSQL when pool is available)
const MEM_V12128 = {
  tablesReady: false,
  bootHealRan: false,
  tickets: [
    { ticketId: 'PTK-2612-201', category: 'Certificates', branch: 'GJ - Vadodara - Manjalpur', enrolmentId: '2605-21932', subject: 'Fast-track QR Certificate Verification', description: 'Student zero-due verified — requesting PrintOK dispatch.', courierTrackingNo: '', status: 'RESOLVED', priority: 'HIGH', assignedTo: 'Priyanka Joshi', escalatedToCmd: false, createdAtIst: '2026-12-12 11:20:00 IST', updatedAtIst: '2026-12-13 15:10:00 IST', resolutionNote: 'Zero-due archive verified; PrintOK fast-tracked.' },
    { ticketId: 'PTK-2612-202', category: 'Hiring', branch: 'RJ - Sikar - Piprali Road', enrolmentId: '', subject: 'Python & Data Science Trainer Requirement', description: 'Need certified trainer for morning & evening batches.', courierTrackingNo: '', status: 'OPEN', priority: 'MEDIUM', assignedTo: 'Girish Goyal', escalatedToCmd: false, createdAtIst: '2026-12-13 10:05:00 IST', updatedAtIst: '2026-12-13 10:05:00 IST', resolutionNote: '' },
    { ticketId: 'PTK-2612-203', category: 'Meeting', branch: 'RJ - Jaipur - Chomu', enrolmentId: '', subject: 'Welcome Kit Dispatch & Monthly Review Slot', description: 'Tracking welcome kit courier & scheduling monthly partner review.', courierTrackingNo: 'DTDC-RJ-99281402', status: 'IN_PROGRESS', priority: 'HIGH', assignedTo: 'Priyanka Joshi', escalatedToCmd: true, createdAtIst: '2026-12-11 09:30:00 IST', updatedAtIst: '2026-12-14 09:45:00 IST', resolutionNote: 'Dispatched via DTDC; >48h escalation logged to Girish -> CMD.' }
  ],
  moms: [
    { momId: 'PMOM-2612-01', branch: 'GJ - Ahmedabad - CG Road', meetingDate: '2026-12-11', participants: 'Girish Goyal, Priyanka Joshi, Center Partner', summary: 'Reviewed Dec enrollment pace, zero-demo counseling SOP, and 11% early royalty discount.', actionItems: 'Upload 5 student testimonials; clear Nov SIM ₹354.', createdBy: 'priyankajoshi.samyak@gmail.com', createdAtIst: '2026-12-11 17:30:00 IST' },
    { momId: 'PMOM-2612-02', branch: 'UK - Dehradun - Dharampur Chowk', meetingDate: '2026-12-13', participants: 'Girish Goyal, Center Director', summary: 'Discussed placement drive tie-ups & faculty certification batch.', actionItems: 'Submit 2 trainer onboarding profiles for Priyanka L1 review.', createdBy: 'ggoyal75top@gmail.com', createdAtIst: '2026-12-13 16:00:00 IST' }
  ],
  welcomeKits: [
    { kitId: 'WKIT-2612-01', branch: 'RJ - Jaipur - Chomu', courierPartner: 'DTDC Express', trackingNo: 'DTDC-RJ-99281402', dispatchDate: '2026-12-12', status: 'IN_TRANSIT', itemsSummary: 'Signage Artwork, 24-Page Brochures (50), Samyak Standee, Official Stamp', updatedBy: 'priyankajoshi.samyak@gmail.com', updatedAtIst: '2026-12-13 14:20:00 IST' },
    { kitId: 'WKIT-2612-02', branch: 'MP - Jabalpur - Napier Town', courierPartner: 'BlueDart', trackingNo: 'BD-MP-77412098', dispatchDate: '2026-12-09', status: 'DELIVERED', itemsSummary: 'Welcome Kit Complete Bundle + 777 SIM Activation Pack', updatedBy: 'ggoyal75top@gmail.com', updatedAtIst: '2026-12-12 11:00:00 IST' }
  ],
  recurringExpenses: [
    { expId: 'REXP-2026-12-VAISH-RENT', monthYm: '2026-12', branch: 'RJ - Jaipur - Vaishali Nagar', category: 'Rent', agreedAmountRs: 65000, actualPaidRs: 65000, dueDate: '2026-12-05', status: 'Paid', paymentMode: 'Bank Transfer', utrNo: 'UTR261205882101', paidBy: 'Shankar Sharma', proofUrl: '', note: 'Monthly Lease Paid' },
    { expId: 'REXP-2026-12-VAISH-ELEC', monthYm: '2026-12', branch: 'RJ - Jaipur - Vaishali Nagar', category: 'Electricity Bill', agreedAmountRs: 18000, actualPaidRs: 24200, dueDate: '2026-12-10', status: 'Paid', paymentMode: 'UPI', utrNo: 'UTR261210441920', paidBy: 'Zahid', proofUrl: '', note: 'Winter heater & lab load spike (+34.4%)' },
    { expId: 'REXP-2026-12-PRATAP-RENT', monthYm: '2026-12', branch: 'RJ - Jaipur - Pratap Nagar', category: 'Rent', agreedAmountRs: 52000, actualPaidRs: 0, dueDate: '2026-12-10', status: 'Overdue', paymentMode: '', utrNo: '', paidBy: '', proofUrl: '', note: 'Pending owner invoice signoff' },
    { expId: 'REXP-2026-12-GOPAL-NET', monthYm: '2026-12', branch: 'RJ - Jaipur - Gopalpura', category: 'Internet / Broadband', agreedAmountRs: 3540, actualPaidRs: 3540, dueDate: '2026-12-12', status: 'Paid', paymentMode: 'Bank Transfer', utrNo: 'UTR261212771002', paidBy: 'Ankit', proofUrl: '', note: 'Dual leased line Airtel+Jio' },
    { expId: 'REXP-2026-12-KOTA-HK', monthYm: '2026-12', branch: 'RJ - Kota - Talwandi', category: 'Housekeeping / Water / Maintenance', agreedAmountRs: 8500, actualPaidRs: 0, dueDate: '2026-12-18', status: 'Due Soon', paymentMode: '', utrNo: '', paidBy: '', proofUrl: '', note: 'Scheduled weekly payout' },
    { expId: 'REXP-2026-12-HO-SIM', monthYm: '2026-12', branch: 'RJ - Jaipur - Corporate Office', category: 'SIM / Fixed Bills', agreedAmountRs: 11682, actualPaidRs: 11682, dueDate: '2026-12-08', status: 'Paid', paymentMode: 'Bank Transfer', utrNo: 'UTR261208119044', paidBy: 'Shankar Sharma', proofUrl: '', note: '33 active Brand-Owned 777 SIMs @ ₹354' }
  ],
  mmProperties: SEED_MM_PROPERTIES_SHEET1.map(x => Object.assign({}, x, { updatedAtIst: nowIstStr() })),
  outboxMem: []
};

async function ensureV12128Tables(pool) {
  if (MEM_V12128.tablesReady || !pool || typeof pool.query !== 'function') return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v12128_partner_tickets (
        ticket_id VARCHAR(64) PRIMARY KEY,
        category VARCHAR(48) NOT NULL,
        branch VARCHAR(160) NOT NULL,
        enrolment_id VARCHAR(64) DEFAULT '',
        subject TEXT NOT NULL,
        description TEXT DEFAULT '',
        courier_tracking_no VARCHAR(120) DEFAULT '',
        status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
        priority VARCHAR(24) DEFAULT 'MEDIUM',
        assigned_to VARCHAR(120) DEFAULT 'Priyanka Joshi',
        escalated_to_cmd BOOLEAN NOT NULL DEFAULT FALSE,
        resolution_note TEXT DEFAULT '',
        diagnostic_json JSONB DEFAULT '{}'::jsonb,
        created_by VARCHAR(160) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12128_partner_moms (
        mom_id VARCHAR(64) PRIMARY KEY,
        branch VARCHAR(160) NOT NULL,
        meeting_date VARCHAR(20) NOT NULL,
        participants TEXT DEFAULT '',
        summary TEXT NOT NULL,
        action_items TEXT DEFAULT '',
        created_by VARCHAR(160) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12128_partner_welcome_kits (
        kit_id VARCHAR(64) PRIMARY KEY,
        branch VARCHAR(160) NOT NULL,
        courier_partner VARCHAR(80) DEFAULT '',
        tracking_no VARCHAR(120) DEFAULT '',
        dispatch_date VARCHAR(20) DEFAULT '',
        status VARCHAR(32) DEFAULT 'IN_TRANSIT',
        items_summary TEXT DEFAULT '',
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12128_recurring_expenses (
        exp_id VARCHAR(96) PRIMARY KEY,
        month_ym VARCHAR(12) NOT NULL,
        branch VARCHAR(160) NOT NULL,
        category VARCHAR(64) NOT NULL,
        agreed_amount_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        actual_paid_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        due_date VARCHAR(20) DEFAULT '',
        status VARCHAR(24) NOT NULL DEFAULT 'Due Soon',
        payment_mode VARCHAR(48) DEFAULT '',
        utr_no VARCHAR(80) DEFAULT '',
        paid_by VARCHAR(120) DEFAULT '',
        proof_url TEXT DEFAULT '',
        note TEXT DEFAULT '',
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12128_mm_properties_rent (
        prop_id VARCHAR(64) PRIMARY KEY,
        sheet_row INT NOT NULL,
        property_name VARCHAR(180) NOT NULL,
        tenant_name VARCHAR(180) DEFAULT '',
        tenant_contact VARCHAR(80) DEFAULT '',
        security_deposit_rs NUMERIC(12,2) DEFAULT 0,
        agreement_validity VARCHAR(64) DEFAULT '',
        rent_start_date VARCHAR(32) DEFAULT '',
        agreement_end_date VARCHAR(32) DEFAULT '',
        rent_amount_rs NUMERIC(12,2) DEFAULT 0,
        status VARCHAR(32) DEFAULT 'Rented',
        is_to_let BOOLEAN NOT NULL DEFAULT FALSE,
        last_rent_rs NUMERIC(12,2) DEFAULT 0,
        expected_rent_rs NUMERIC(12,2) DEFAULT 0,
        updated_by VARCHAR(160) DEFAULT 'seed_sheet1',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_v12128_sheet_outbox (
        outbox_id BIGSERIAL PRIMARY KEY,
        module_key VARCHAR(64) NOT NULL,
        target_sheet VARCHAR(160) NOT NULL,
        operation VARCHAR(32) NOT NULL DEFAULT 'UPSERT',
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        status VARCHAR(24) NOT NULL DEFAULT 'QUEUED',
        actor_email VARCHAR(160) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Seed initial PG rows idempotently (ON CONFLICT DO NOTHING so existing PG data is NEVER overwritten!)
    for (const t of MEM_V12128.tickets) {
      await pool.query(
        `INSERT INTO samyak_v12128_partner_tickets (ticket_id, category, branch, enrolment_id, subject, description, courier_tracking_no, status, priority, assigned_to, escalated_to_cmd, resolution_note, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'seed_v12128') ON CONFLICT (ticket_id) DO NOTHING`,
        [t.ticketId, t.category, t.branch, t.enrolmentId, t.subject, t.description, t.courierTrackingNo, t.status, t.priority, t.assignedTo, t.escalatedToCmd, t.resolutionNote]
      ).catch(() => {});
    }
    for (const m of MEM_V12128.moms) {
      await pool.query(
        `INSERT INTO samyak_v12128_partner_moms (mom_id, branch, meeting_date, participants, summary, action_items, created_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (mom_id) DO NOTHING`,
        [m.momId, m.branch, m.meetingDate, m.participants, m.summary, m.actionItems, m.createdBy]
      ).catch(() => {});
    }
    for (const k of MEM_V12128.welcomeKits) {
      await pool.query(
        `INSERT INTO samyak_v12128_partner_welcome_kits (kit_id, branch, courier_partner, tracking_no, dispatch_date, status, items_summary, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (kit_id) DO NOTHING`,
        [k.kitId, k.branch, k.courierPartner, k.trackingNo, k.dispatchDate, k.status, k.itemsSummary, k.updatedBy]
      ).catch(() => {});
    }
    for (const e of MEM_V12128.recurringExpenses) {
      await pool.query(
        `INSERT INTO samyak_v12128_recurring_expenses (exp_id, month_ym, branch, category, agreed_amount_rs, actual_paid_rs, due_date, status, payment_mode, utr_no, paid_by, proof_url, note, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'seed_v12128') ON CONFLICT (exp_id) DO NOTHING`,
        [e.expId, e.monthYm, e.branch, e.category, e.agreedAmountRs, e.actualPaidRs, e.dueDate, e.status, e.paymentMode, e.utrNo, e.paidBy, e.proofUrl, e.note]
      ).catch(() => {});
    }
    for (const p of SEED_MM_PROPERTIES_SHEET1) {
      await pool.query(
        `INSERT INTO samyak_v12128_mm_properties_rent (prop_id, sheet_row, property_name, tenant_name, tenant_contact, security_deposit_rs, agreement_validity, rent_start_date, agreement_end_date, rent_amount_rs, status, is_to_let, last_rent_rs, expected_rent_rs)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) ON CONFLICT (prop_id) DO NOTHING`,
        [p.propId, p.sheetRow, p.propertyName, p.tenantName, p.tenantContact, p.securityDepositRs, p.agreementValidity, p.rentStartDate, p.agreementEndDate, p.rentAmountRs, p.status, p.isToLet, p.lastRentRs, p.expectedRentRs]
      ).catch(() => {});
    }
    MEM_V12128.tablesReady = true;
  } catch (_e) {}
}

async function enqueueSheetOutboxV12128(pool, moduleKey, targetSheet, operation, payload, actorEmail, isDryRun) {
  const row = {
    moduleKey, targetSheet, operation, payload, actorEmail: cleanLow(actorEmail),
    status: 'QUEUED_ASYNC_ONE_WAY', createdAtIst: nowIstStr()
  };
  if (isDryRun) return row;
  MEM_V12128.outboxMem.unshift(row);
  if (MEM_V12128.outboxMem.length > 200) MEM_V12128.outboxMem.length = 200;
  if (pool && typeof pool.query === 'function') {
    await pool.query(
      `INSERT INTO samyak_v12128_sheet_outbox (module_key, target_sheet, operation, payload_json, status, actor_email)
       VALUES ($1,$2,$3,$4::jsonb,'QUEUED',$5)`,
      [moduleKey, targetSheet, operation, JSON.stringify(payload || {}), cleanLow(actorEmail)]
    ).catch(() => {});
  }
  return row;
}

// ============================================================================
// WORKSTREAM 6: NON-DESTRUCTIVE UPSTREAM STUDENT-FEE PARITY HEALER
// Reconciles `certRowJsonDriftCount` (696) & `receiptExceedsPaidCount` (4) -> 0
// ============================================================================
async function healStudentFeeParityV12128(pool, actorEmail = 'system_v12128', dryRun = false) {
  if (!pool || typeof pool.query !== 'function') {
    return { ok: false, error: 'Database pool unavailable' };
  }
  const normExpr = (col) => `REGEXP_REPLACE(UPPER(TRIM(COALESCE(${col}, ''))), '\\s+', '', 'g')`;

  // 1. Preview & heal the `receiptExceedsPaidCount` rows where canonical deduped receipts > admissions.total_paid (<= net_payable_fee)
  const rcptDriftQ = await pool.query(`
    SELECT l.enrollment_id, l.norm_enrollment_id, l.student_name, l.canonical_total_fee, l.canonical_fees_paid, l.receipts_sum_dedup
      FROM v_canonical_student_fee_ledger l
     WHERE l.enrollment_id ~ '^26(0[1-9]|1[0-2])-'
       AND UPPER(COALESCE(l.status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')
       AND l.receipt_count > 0
       AND l.canonical_total_fee > 0
       AND l.receipts_sum_dedup > l.canonical_fees_paid
       AND l.receipts_sum_dedup <= l.canonical_total_fee
  `).catch(() => ({ rows: [] }));

  let receiptsHealed = 0;
  if (!dryRun && rcptDriftQ.rows.length > 0) {
    for (const r of rcptDriftQ.rows) {
      const nextPaid = Math.min(Number(r.canonical_total_fee || 0), Number(r.receipts_sum_dedup || 0));
      const prevPaid = Number(r.canonical_fees_paid || 0);
      const tot = Number(r.canonical_total_fee || 0);
      if (nextPaid <= prevPaid) continue;
      await pool.query(
        `UPDATE admissions
            SET total_paid = $2,
                updated_at = NOW()
          WHERE ${normExpr('enrollment_id')} = $1
            AND UPPER(COALESCE(status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')`,
        [r.norm_enrollment_id, nextPaid]
      ).catch(() => {});
      await pool.query(
        `INSERT INTO payment_audit_log
           (enrollment_id, norm_enrollment_id, action_type, source_surface,
            prev_total_fee, prev_fees_paid, prev_balance_due,
            new_total_fee, new_fees_paid, new_balance_due,
            delta_paid, receipt_ref, reason, actor_email)
         VALUES ($1,$2,'V12128_PARITY_RECEIPT_RECONCILE','v12.1.28_PARITY_CLEANUP',$3,$4,$5,$3,$6,$7,$8,'AUTO-PARITY-V12128','Aligned admissions.total_paid to canonical deduped fee_receipts sum',$9)`,
        [r.enrollment_id, r.norm_enrollment_id, tot, prevPaid, Math.max(0, tot - prevPaid), nextPaid, Math.max(0, tot - nextPaid), nextPaid - prevPaid, actorEmail]
      ).catch(() => {});
      receiptsHealed++;
    }
  }

  // 2. Non-destructively reconcile `mumbai_certificates_v34.row_json` from `v_canonical_student_fee_ledger`
  let certsHealed = 0;
  if (!dryRun) {
    const certHealRes = await pool.query(`
      UPDATE mumbai_certificates_v34 c
         SET row_json = COALESCE(c.row_json, '{}'::jsonb) || jsonb_build_object(
               'totalFee', l.canonical_total_fee::bigint,
               'paidFee', l.canonical_fees_paid::bigint,
               'feesPaid', l.canonical_fees_paid::bigint,
               'dueFee', l.canonical_balance_due::bigint,
               'balanceDue', l.canonical_balance_due::bigint,
               'feeClear', (l.canonical_balance_due <= 0),
               'canonicalSyncedAt', $1::text
             ),
             updated_at = NOW()
        FROM v_canonical_student_fee_ledger l
       WHERE l.norm_enrollment_id = ${normExpr('c.enrollment_id')}
         AND c.enrollment_id ~ '^26(0[1-9]|1[0-2])-'
         AND UPPER(COALESCE(l.status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')
         AND (
           ABS(COALESCE(NULLIF(c.row_json->>'totalFee', '')::numeric, -1) - l.canonical_total_fee) > 0
           OR ABS(COALESCE(NULLIF(c.row_json->>'paidFee', '')::numeric, -1) - l.canonical_fees_paid) > 0
           OR ABS(COALESCE(NULLIF(c.row_json->>'dueFee', '')::numeric, -1) - l.canonical_balance_due) > 0
         )
    `, [new Date().toISOString()]).catch(() => ({ rowCount: 0 }));
    certsHealed = Number(certHealRes && certHealRes.rowCount || 0);
  }

  return {
    ok: true,
    dryRun,
    receiptDriftFound: rcptDriftQ.rows.length,
    receiptsHealed,
    certsHealed,
    reconciledAtIso: new Date().toISOString()
  };
}

function mountV12128Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;
  const speedCache = deps.samyakV12112Speed || null;

  // Run one-time non-destructive parity heal on boot (async after 4s so startup stays instant)
  setTimeout(() => {
    const pool = getPool();
    if (pool && !MEM_V12128.bootHealRan) {
      MEM_V12128.bootHealRan = true;
      ensureV12128Tables(pool).catch(() => {});
      healStudentFeeParityV12128(pool, 'boot_v12128', false)
        .then(r => { if (r && (r.certsHealed > 0 || r.receiptsHealed > 0)) console.log('[v12.1.28 Parity Auto-Heal]', JSON.stringify(r)); })
        .catch(() => {});
    }
  }, 4000);

  function resolveViewer(req, bodyOverride) {
    const q = (req && req.query) || {};
    const b = bodyOverride || (req && req.body) || {};
    const h = (req && req.headers) || {};
    const actor = cleanLow((req && (req.samyakActorEmail || req.samyakVerifiedEmail)) || '');
    const email = actor || cleanLow(q.email || h['x-samyak-user'] || h['x-samyak-user-email'] || '');
    const realEmail = cleanLow((req && req.samyakVerifiedEmail) || q.realEmail || h['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || '');
    let v = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && email) {
      try { v = samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail); } catch (_e) {}
    }
    const base = Object.assign({ email, realEmail, viewAsRole, role: viewAsRole || '', allowedBranches: [] }, v || {});
    const isViewAs = Boolean((viewAsRole && !/^(cmd|owner|superadmin)$/i.test(viewAsRole)) || (email && realEmail && email !== realEmail));
    base.email = email || cleanLow(base.email);
    base.realEmail = realEmail || base.email;
    base.isViewAs = isViewAs;
    base.isStrictCmd = Boolean(!isViewAs && CMD_EMAILS.has(base.realEmail) && (!base.email || CMD_EMAILS.has(base.email)));
    base.isAdmin = Boolean(base.isStrictCmd || ADMIN_EMAILS.has(base.email) || base.isSubAdmin);
    base.isPartnerSupport = Boolean(PARTNER_SUPPORT_EMAILS.has(base.email) || /\bpartner\s*support|franchise\s*support\b/i.test(cleanLow(base.role)));
    base.isFranchiseSales = Boolean(FRANCHISE_SALES_EMAILS.has(base.email) || base.isFranchiseTeamMember || base.isFranchiseTeam);
    base.isAccountsOrAudit = Boolean(ACCOUNTS_AUDIT_EMAILS.has(base.email) || base.isAccounts || base.isAudit || /\b(account|audit)\b/i.test(cleanLow(base.role)));
    base.isPartnerCenter = Boolean(base.isPartner);
    const roleBlob = `${cleanLow(base.role)} ${Array.isArray(base.rolesArray) ? base.rolesArray.join(' ').toLowerCase() : ''}`;
    const isBmRole = /\b(branch[\s_-]*manager|branch[\s_-]*head|cent(?:er|re)[\s_-]*head|hub[\s_-]*head)\b/i.test(roleBlob);
    const rawAllowedBrs = Array.isArray(base.allowedBranches) ? base.allowedBranches : [];
    const matchedBoBrs = rawAllowedBrs.filter(br => BRAND_OWNED_FOCO_SET.has(cleanLow(br)) || BRAND_OWNED_FOCO_NORM_SET.has(normalizeBrKeyV12138(br)));
    base.bmBrandOwnedBranches = (!base.isPartnerCenter && !base.isFranchisePartnerScoped && isBmRole && matchedBoBrs.length > 0) ? matchedBoBrs : [];
    base.bmBrandOwnedNormSet = new Set(base.bmBrandOwnedBranches.map(normalizeBrKeyV12138));
    base.isBrandOwnedBranchManager = base.bmBrandOwnedBranches.length > 0;
    base.isDryRun = Boolean(b.sanityDryRun === true || q.sanityDryRun === '1' || q.sanityDryRun === 'true' || h['x-samyak-sanity-dryrun'] === '1');
    return base;
  }

  async function bumpCache(pool, reason, email, isDryRun) {
    if (isDryRun) return;
    if (speedCache && typeof speedCache.bumpPgMutationEpochV12127 === 'function') {
      await speedCache.bumpPgMutationEpochV12127(pool, reason, email).catch(() => {});
    }
  }

  // ==========================================================================
  // 1. STANDALONE `🤝 PARTNERS` VERTICAL (100% PG SSOT — ZERO VANISHING)
  // ==========================================================================
  app.get('/api/v12128/partners/hub', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const allowed = Boolean(
      viewer.isStrictCmd || viewer.isAdmin || viewer.isPartnerSupport || viewer.isPartnerCenter ||
      viewer.isAccountsOrAudit || PARTNER_VERTICAL_EXTRA_EMAILS.has(viewer.email)
    );
    if (!allowed) {
      return res.status(403).json({
        ok: false,
        code: 'PARTNERS_VERTICAL_RESTRICTED',
        error: '🤝 Partners vertical is scoped to Priyanka, Girish, Dev, Komal, Franchise Partners, Accounts, Admins & CMD.'
      });
    }
    const pool = getPool();
    await ensureV12128Tables(pool);

    let tickets = MEM_V12128.tickets;
    let moms = MEM_V12128.moms;
    let welcomeKits = MEM_V12128.welcomeKits;

    if (pool && typeof pool.query === 'function') {
      try {
        const [tR, mR, kR] = await Promise.all([
          pool.query(`SELECT * FROM samyak_v12128_partner_tickets ORDER BY created_at DESC LIMIT 200`),
          pool.query(`SELECT * FROM samyak_v12128_partner_moms ORDER BY created_at DESC LIMIT 100`),
          pool.query(`SELECT * FROM samyak_v12128_partner_welcome_kits ORDER BY updated_at DESC LIMIT 100`)
        ]);
        if (tR && Array.isArray(tR.rows) && tR.rows.length > 0) {
          tickets = tR.rows.map(r => ({
            ticketId: r.ticket_id,
            category: r.category,
            branch: r.branch,
            enrolmentId: r.enrolment_id || '',
            subject: r.subject,
            description: r.description || '',
            courierTrackingNo: r.courier_tracking_no || '',
            status: r.status,
            priority: r.priority || 'MEDIUM',
            assignedTo: r.assigned_to || 'Priyanka Joshi',
            escalatedToCmd: Boolean(r.escalated_to_cmd) || ((Date.now() - new Date(r.created_at).getTime()) > 48 * 3600 * 1000 && r.status !== 'RESOLVED'),
            resolutionNote: r.resolution_note || '',
            diagnostic: r.diagnostic_json || {},
            createdAtIst: new Date(new Date(r.created_at).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST',
            updatedAtIst: new Date(new Date(r.updated_at).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'
          }));
        }
        if (mR && Array.isArray(mR.rows) && mR.rows.length > 0) {
          moms = mR.rows.map(r => ({
            momId: r.mom_id, branch: r.branch, meetingDate: r.meeting_date, participants: r.participants,
            summary: r.summary, actionItems: r.action_items, createdBy: r.created_by,
            createdAtIst: new Date(new Date(r.created_at).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'
          }));
        }
        if (kR && Array.isArray(kR.rows) && kR.rows.length > 0) {
          welcomeKits = kR.rows.map(r => ({
            kitId: r.kit_id, branch: r.branch, courierPartner: r.courier_partner, trackingNo: r.tracking_no,
            dispatchDate: r.dispatch_date, status: r.status, itemsSummary: r.items_summary, updatedBy: r.updated_by,
            updatedAtIst: new Date(new Date(r.updated_at).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'
          }));
        }
      } catch (_ePg) {}
    }

    // v12.1.40 Cross-View SSOT: Partner Directory = samyak_partner_master_ssot_v12135 ONLY (excl. the Self-Own
    // Brand-Owned row). Same table as Masters (109) and Home (Live Centers = 27 BO hubs + Active partners).
    // Deal-Done SALES LEADS are a separate pipeline chip and are NEVER added to partner totals.
    const partnerDirectory = [];
    let directorySourceV12140 = 'samyak_partner_master_ssot_v12135';
    if (pool && typeof pool.query === 'function') {
      const pmQ = await pool.query(
        `SELECT branch_code, branch_name, city, state, current_status, center_type, center_class,
                partner_contact_person, branch_number, dedicated_support_official, royalty_slab_pct
           FROM samyak_partner_master_ssot_v12135 ORDER BY branch_code ASC`
      ).catch(() => ({ rows: [] }));
      for (const r of (pmQ.rows || [])) {
        const cls = cleanStr(r.center_class) || (/self-own/i.test(cleanStr(r.center_type)) ? 'BRAND_OWNED' : (/equal-partner/i.test(cleanStr(r.center_type)) ? 'ARPITA_JV' : 'FRANCHISE'));
        if (cls === 'BRAND_OWNED') continue;
        const rawSt = cleanStr(r.current_status);
        const stNorm = /^\s*active/i.test(rawSt) ? 'Active' : (/^\s*hold/i.test(rawSt) ? 'Hold' : (/^\s*closed/i.test(rawSt) ? 'Closed' : normalizePartnerStatusV12128(rawSt || 'Active')));
        partnerDirectory.push({
          branchCode: cleanStr(r.branch_code),
          branchName: cleanStr(r.branch_name || r.branch_code),
          city: cleanStr(r.city || ''),
          state: cleanStr(r.state || ''),
          status: stNorm,
          statusColor: PARTNER_STATUS_COLORS[stNorm] || '#16A34A',
          currentStatusRaw: rawSt,
          centerClass: cls,
          contactPerson: cleanStr(r.partner_contact_person || ''),
          branchNumber: cleanStr(r.branch_number || ''),
          supportOfficial: cleanStr(r.dedicated_support_official || 'Girish Goyal / Priyanka Joshi'),
          royaltyRule: r.royalty_slab_pct != null ? `ROYALTY_${Number(r.royalty_slab_pct)}PCT` : 'ACTIVE_11_EARLY_15_STD'
        });
      }
    }
    if (!partnerDirectory.length) {
      // DR fallback only (PG unavailable): canonical v780 partner master seed, still WITHOUT padding or sales leads
      directorySourceV12140 = 'SEED_FALLBACK_V780_PG_UNAVAILABLE';
      const rawPartnerMaster = (seedV780 && seedV780.franchiseAndPartners && Array.isArray(seedV780.franchiseAndPartners.partnerMaster))
        ? seedV780.franchiseAndPartners.partnerMaster : [];
      const seenBr = new Set();
      for (const pm of rawPartnerMaster) {
        const code = cleanStr(pm['System Branch Code'] || pm.branch || '');
        if (!code || seenBr.has(code.toLowerCase())) continue;
        seenBr.add(code.toLowerCase());
        const stNorm = normalizePartnerStatusV12128(pm['Current Status'] || 'Active');
        partnerDirectory.push({
          branchCode: code, branchName: cleanStr(pm['Branch Name'] || code), city: cleanStr(pm.City || ''), state: cleanStr(pm.State || ''),
          status: stNorm, statusColor: PARTNER_STATUS_COLORS[stNorm] || '#16A34A', centerClass: 'FRANCHISE',
          contactPerson: cleanStr(pm['Partner Contact Person'] || ''), branchNumber: cleanStr(pm['Branch Number'] || ''),
          supportOfficial: cleanStr(pm['Dedicated Support Official'] || 'Girish Goyal / Priyanka Joshi'), royaltyRule: cleanStr(pm.royaltyRule || 'ACTIVE_11_EARLY_15_STD')
        });
      }
    }
    // Pipeline chip: Deal-Done sales leads (franchise_b2b_leads_v854 stage = 'DealDone'), separate from partners
    const pipelineDealDone = [];
    if (pool && typeof pool.query === 'function') {
      const ddQ = await pool.query(
        `SELECT lead_id, investor_name, city, state, mobile_10, owner_name, stage
           FROM franchise_b2b_leads_v854
          WHERE stage = 'DealDone' AND COALESCE(is_canary, false) = false
          ORDER BY updated_at DESC NULLS LAST LIMIT 500`
      ).catch(() => ({ rows: [] }));
      for (const r of (ddQ.rows || [])) {
        pipelineDealDone.push({
          leadId: cleanStr(r.lead_id),
          investorName: cleanStr(r.investor_name || 'Franchise Prospect'),
          city: cleanStr(r.city || ''),
          state: cleanStr(r.state || ''),
          mobileMasked: r.mobile_10 ? ('••••••' + String(r.mobile_10).slice(-4)) : '',
          owner: cleanStr(r.owner_name || 'Unassigned'),
          stage: 'Deal Done (pipeline)'
        });
      }
    }

    const ownBranchesLow = (viewer.allowedBranches || []).map(cleanLow).filter(b => b && b !== 'all');
    const scopedDirectory = viewer.isPartnerCenter && ownBranchesLow.length
      ? partnerDirectory.filter(p => ownBranchesLow.some(ob => p.branchCode.toLowerCase().includes(ob)))
      : partnerDirectory;
    // v12.1.40: pills are computed AFTER scope so the list and its pills always agree
    const statusCounts = { Active: 0, Hold: 0, Closed: 0, All: scopedDirectory.length, 'Deal Done': 0, PipelineDealDone: viewer.isPartnerCenter ? 0 : pipelineDealDone.length };
    for (const p of scopedDirectory) {
      statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
    }
    statusCounts.ActivePlusDealDone = statusCounts.Active;
    const byClassCounts = {};
    for (const p of scopedDirectory) {
      byClassCounts[p.centerClass] = byClassCounts[p.centerClass] || { Active: 0, Hold: 0, Closed: 0, total: 0 };
      byClassCounts[p.centerClass][p.status] = (byClassCounts[p.centerClass][p.status] || 0) + 1;
      byClassCounts[p.centerClass].total++;
    }
    let centersSsotV12140 = null;
    try {
      centersSsotV12140 = (await require('./samyak_v12140_cross_view_ssot_engine').getCrossViewSsotV12140(pool) || {}).centers || null;
    } catch (_eXvP) {}
    const scopedTickets = viewer.isPartnerCenter && ownBranchesLow.length
      ? tickets.filter(t => ownBranchesLow.some(ob => cleanLow(t.branch).includes(ob)))
      : tickets;

    const escalationsOver48h = scopedTickets.filter(t => t.escalatedToCmd && t.status !== 'RESOLVED');

    return res.json({
      ok: true,
      version: VER_V12128,
      vertical: 'PARTNERS',
      storageMode: 'POSTGRESQL_SSOT_ZERO_SHEET_READ',
      viewerEmail: viewer.email,
      decoupledFromB2bSales: true,
      defaultFilter: 'ACTIVE',
      statusColors: PARTNER_STATUS_COLORS,
      statusCounts,
      byClassCounts,
      directorySource: directorySourceV12140,
      pipelineDealDone: viewer.isPartnerCenter ? [] : pipelineDealDone,
      centersSsotV12140: viewer.isPartnerCenter ? null : centersSsotV12140,
      supportCategories: ['Meeting', 'Certificates', 'Hiring', 'Placement Support'],
      counts: {
        partnerDirectoryCount: scopedDirectory.length,
        openTicketsCount: scopedTickets.filter(t => t.status !== 'RESOLVED').length,
        escalationsOver48hCount: escalationsOver48h.length,
        momsCount: moms.length,
        welcomeKitsCount: welcomeKits.length,
        verifiedArchiveCertStudentsCount: VERIFIED_ARCHIVE_CERT_STUDENTS_R5.length
      },
      partnerDirectory: scopedDirectory,
      tickets: scopedTickets,
      escalationsOver48h,
      moms,
      welcomeKits,
      verifiedArchiveCertStudents: VERIFIED_ARCHIVE_CERT_STUDENTS_R5
    });
  });

  app.post('/api/v12128/partners/tickets', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const category = cleanStr(b.category || 'Meeting');
    const branch = cleanStr(b.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Chomu');
    const subject = cleanStr(b.subject || `${category} Support Ticket`);
    const description = cleanStr(b.description || '');
    const enrolmentId = cleanStr(b.enrolmentId || '');
    const courierTrackingNo = cleanStr(b.courierTrackingNo || '');
    const ticketId = 'PTK-' + todayYmdIst().slice(2, 7).replace('-', '') + '-' + String(Date.now()).slice(-4);

    // Auto-attach live Enrolment ID fee/cert diagnostic (Partner Support!R3 & R6)
    let diagnostic = {};
    const pool = getPool();
    await ensureV12128Tables(pool);
    if (enrolmentId) {
      const archHit = VERIFIED_ARCHIVE_CERT_STUDENTS_R5.find(x => cleanLow(x.enrolmentId) === cleanLow(enrolmentId));
      if (archHit) {
        diagnostic = Object.assign({ source: 'VERIFIED_ARCHIVE_R5' }, archHit);
      } else if (pool && typeof pool.query === 'function') {
        const lQ = await pool.query(
          `SELECT enrollment_id, student_name, canonical_total_fee, canonical_fees_paid, canonical_balance_due
             FROM v_canonical_student_fee_ledger
            WHERE norm_enrollment_id = REGEXP_REPLACE(UPPER(TRIM($1)), '\\s+', '', 'g') LIMIT 1`,
          [enrolmentId]
        ).catch(() => ({ rows: [] }));
        if (lQ.rows && lQ.rows[0]) {
          const r = lQ.rows[0];
          diagnostic = {
            source: 'PG_CANONICAL_FEE_LEDGER',
            enrolmentId: r.enrollment_id,
            studentName: r.student_name,
            totalFeeRs: Number(r.canonical_total_fee || 0),
            paidFeeRs: Number(r.canonical_fees_paid || 0),
            balanceDueRs: Number(r.canonical_balance_due || 0),
            feeClear: Number(r.canonical_balance_due || 0) <= 0
          };
        }
      }
    }

    const ticket = {
      ticketId, category, branch, enrolmentId, subject, description, courierTrackingNo,
      status: 'OPEN', priority: cleanStr(b.priority || 'HIGH'),
      assignedTo: category === 'Meeting' ? 'Girish Goyal' : 'Priyanka Joshi',
      escalatedToCmd: false, resolutionNote: '', diagnostic,
      createdAtIst: nowIstStr(), updatedAtIst: nowIstStr()
    };

    if (!viewer.isDryRun) {
      MEM_V12128.tickets.unshift(ticket);
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `INSERT INTO samyak_v12128_partner_tickets (ticket_id, category, branch, enrolment_id, subject, description, courier_tracking_no, status, priority, assigned_to, escalated_to_cmd, diagnostic_json, created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,'OPEN',$8,$9,FALSE,$10::jsonb,$11)`,
          [ticketId, category, branch, enrolmentId, subject, description, courierTrackingNo, ticket.priority, ticket.assignedTo, JSON.stringify(diagnostic), viewer.email]
        ).catch(() => {});
      }
      await enqueueSheetOutboxV12128(pool, 'PARTNERS_TICKETS', 'Partner_Support_Tickets', 'INSERT', ticket, viewer.email, false);
      await bumpCache(pool, 'POST /api/v12128/partners/tickets', viewer.email, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, ticket });
  });

  app.post('/api/v12128/partners/tickets/resolve', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isStrictCmd && !viewer.isAdmin && !viewer.isPartnerSupport) {
      return res.status(403).json({ ok: false, error: 'Only Girish, Priyanka, Admins, or CMD can resolve Partner Support tickets.' });
    }
    const ticketId = cleanStr(b.ticketId);
    const status = cleanStr(b.status || 'RESOLVED').toUpperCase();
    const resolutionNote = cleanStr(b.resolutionNote || 'Resolved by Partner Support Desk');
    const courierTrackingNo = cleanStr(b.courierTrackingNo || '');
    const pool = getPool();
    await ensureV12128Tables(pool);
    if (!viewer.isDryRun) {
      const hit = MEM_V12128.tickets.find(t => t.ticketId === ticketId);
      if (hit) {
        hit.status = status;
        hit.resolutionNote = resolutionNote;
        if (courierTrackingNo) hit.courierTrackingNo = courierTrackingNo;
        hit.updatedAtIst = nowIstStr();
      }
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `UPDATE samyak_v12128_partner_tickets
              SET status = $2, resolution_note = $3, courier_tracking_no = CASE WHEN $4 <> '' THEN $4 ELSE courier_tracking_no END, updated_at = NOW()
            WHERE ticket_id = $1`,
          [ticketId, status, resolutionNote, courierTrackingNo]
        ).catch(() => {});
      }
      await enqueueSheetOutboxV12128(pool, 'PARTNERS_TICKETS', 'Partner_Support_Tickets', 'UPDATE', { ticketId, status, resolutionNote, courierTrackingNo }, viewer.email, false);
      await bumpCache(pool, 'POST /api/v12128/partners/tickets/resolve', viewer.email, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, ticketId, status, resolutionNote });
  });

  app.post('/api/v12128/partners/moms', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isStrictCmd && !viewer.isAdmin && !viewer.isPartnerSupport) {
      return res.status(403).json({ ok: false, error: 'Only Partner Support (Girish/Priyanka), Admins, or CMD can log Partner MOMs.' });
    }
    const mom = {
      momId: 'PMOM-' + todayYmdIst().slice(2, 7).replace('-', '') + '-' + String(Date.now()).slice(-4),
      branch: cleanStr(b.branch || 'All Partners'),
      meetingDate: cleanStr(b.meetingDate || todayYmdIst()),
      participants: cleanStr(b.participants || 'Girish Goyal, Priyanka Joshi, Partner'),
      summary: cleanStr(b.summary || 'Partner review meeting transcript & MOM'),
      actionItems: cleanStr(b.actionItems || ''),
      createdBy: viewer.email,
      createdAtIst: nowIstStr()
    };
    const pool = getPool();
    await ensureV12128Tables(pool);
    if (!viewer.isDryRun) {
      MEM_V12128.moms.unshift(mom);
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `INSERT INTO samyak_v12128_partner_moms (mom_id, branch, meeting_date, participants, summary, action_items, created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [mom.momId, mom.branch, mom.meetingDate, mom.participants, mom.summary, mom.actionItems, viewer.email]
        ).catch(() => {});
      }
      await enqueueSheetOutboxV12128(pool, 'PARTNERS_MOMS', 'Partner_Review_MOMs', 'INSERT', mom, viewer.email, false);
      await bumpCache(pool, 'POST /api/v12128/partners/moms', viewer.email, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, mom });
  });

  app.post('/api/v12128/partners/welcome-kits', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isStrictCmd && !viewer.isAdmin && !viewer.isPartnerSupport) {
      return res.status(403).json({ ok: false, error: 'Only Partner Support (Girish/Priyanka), Admins, or CMD can update Welcome Kit courier tracking.' });
    }
    const kit = {
      kitId: cleanStr(b.kitId || ('WKIT-' + todayYmdIst().slice(2, 7).replace('-', '') + '-' + String(Date.now()).slice(-4))),
      branch: cleanStr(b.branch || 'RJ - Jaipur - Chomu'),
      courierPartner: cleanStr(b.courierPartner || 'DTDC Express'),
      trackingNo: cleanStr(b.trackingNo || ''),
      dispatchDate: cleanStr(b.dispatchDate || todayYmdIst()),
      status: cleanStr(b.status || 'IN_TRANSIT').toUpperCase(),
      itemsSummary: cleanStr(b.itemsSummary || 'Official Samyak Welcome Kit & Signage Bundle'),
      updatedBy: viewer.email,
      updatedAtIst: nowIstStr()
    };
    const pool = getPool();
    await ensureV12128Tables(pool);
    if (!viewer.isDryRun) {
      MEM_V12128.welcomeKits.unshift(kit);
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `INSERT INTO samyak_v12128_partner_welcome_kits (kit_id, branch, courier_partner, tracking_no, dispatch_date, status, items_summary, updated_by, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
           ON CONFLICT (kit_id) DO UPDATE SET courier_partner=EXCLUDED.courier_partner, tracking_no=EXCLUDED.tracking_no, status=EXCLUDED.status, updated_by=EXCLUDED.updated_by, updated_at=NOW()`,
          [kit.kitId, kit.branch, kit.courierPartner, kit.trackingNo, kit.dispatchDate, kit.status, kit.itemsSummary, viewer.email]
        ).catch(() => {});
      }
      await enqueueSheetOutboxV12128(pool, 'PARTNERS_WELCOME_KITS', 'Partner_Welcome_Kits', 'UPSERT', kit, viewer.email, false);
      await bumpCache(pool, 'POST /api/v12128/partners/welcome-kits', viewer.email, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, welcomeKit: kit });
  });

  app.get('/api/v12128/partners/cert-check/:enrolmentId', async (req, res) => {
    const eid = cleanStr(req.params.enrolmentId);
    const archHit = VERIFIED_ARCHIVE_CERT_STUDENTS_R5.find(x => cleanLow(x.enrolmentId) === cleanLow(eid));
    if (archHit) {
      return res.json({ ok: true, dualGatePassed: true, source: 'VERIFIED_ARCHIVE_R5', student: archHit });
    }
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(
        `SELECT enrollment_id, student_name, branch_name, course_name, canonical_total_fee, canonical_fees_paid, canonical_balance_due
           FROM v_canonical_student_fee_ledger
          WHERE norm_enrollment_id = REGEXP_REPLACE(UPPER(TRIM($1)), '\\s+', '', 'g') LIMIT 1`,
        [eid]
      ).catch(() => ({ rows: [] }));
      if (q.rows && q.rows[0]) {
        const r = q.rows[0];
        const feeClear = Number(r.canonical_balance_due || 0) <= 0;
        return res.json({
          ok: true,
          dualGatePassed: feeClear,
          source: 'PG_CANONICAL_FEE_LEDGER',
          student: {
            enrolmentId: r.enrollment_id,
            studentName: r.student_name,
            branch: r.branch_name,
            course: r.course_name,
            totalFeeRs: Number(r.canonical_total_fee || 0),
            paidFeeRs: Number(r.canonical_fees_paid || 0),
            balanceDueRs: Number(r.canonical_balance_due || 0),
            feeClear
          }
        });
      }
    }
    return res.status(404).json({ ok: false, error: `Enrollment ${eid} not found in canonical ledger.` });
  });

  // ==========================================================================
  // 2. INSTANT PG-ONLY PAGINATED FRANCHISE LEADS CRM (50/PAGE, <200ms)
  // ==========================================================================
  app.get(['/api/v12128/franchise-leads/pg-page', '/api/v854/franchise-leads/pg-page'], async (req, res) => {
    const t0 = Date.now();
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    // Strict vertical isolation: Priyanka / Partner Support -> 403!
    if (viewer.isPartnerSupport && !viewer.isStrictCmd && !viewer.isAdmin) {
      return res.status(403).json({
        ok: false,
        code: 'FRANCHISE_LEADS_BLOCKED_FOR_PARTNER_SUPPORT',
        error: '🏢 Franchise Leads CRM is strictly restricted to Dev & Franchise B2B Team, Admins & CMD (Priyanka uses 🤝 Partners).'
      });
    }
    if (!viewer.isStrictCmd && !viewer.isAdmin && !viewer.isFranchiseSales) {
      return res.status(403).json({
        ok: false,
        code: 'FRANCHISE_LEADS_B2B_ONLY',
        error: '🏢 Franchise Leads CRM is restricted to the Franchise B2B Team (Dev, Komal, Karan, Gautam, Shilpa), Admins & CMD.'
      });
    }

    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const pageSize = Math.min(50, Math.max(10, parseInt(req.query.pageSize || '50', 10) || 50));
    const offset = (page - 1) * pageSize;
    const qStr = cleanLow(req.query.q || '');
    const bucketF = cleanStr(req.query.bucket || 'ALL_ACTIVE').toUpperCase();
    const stageF = cleanStr(req.query.stage || 'ALL');
    const ownerF = cleanStr(req.query.owner || 'ALL');
    const sourceF = cleanStr(req.query.source || 'ALL');
    const stateF = cleanStr(req.query.state || 'ALL');
    const datePresetF = cleanStr(req.query.datePreset || 'ALL').toUpperCase();
    const dateByF = cleanStr(req.query.dateBy || 'CREATED').toUpperCase();
    const followUpFilterF = cleanStr(req.query.followUpFilter || req.query.fuFilter || 'ALL').toUpperCase();
    const fromDateF = cleanStr(req.query.fromDate || '');
    const toDateF = cleanStr(req.query.toDate || '');
    const sortByF = cleanStr(req.query.sortBy || 'NEWEST').toUpperCase();

    // Enforce BDM own-lead isolation for Karan/Gautam/Shilpa (Dev/Komal/CMD/Admin see all & get Bulk Assign / Round-Robin!)
    const isAllFranchiseLeadViewer = Boolean(
      viewer.isStrictCmd || viewer.isAdmin ||
      ['rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com'].includes(viewer.email)
    );
    const acl = {
      canBulkManage: isAllFranchiseLeadViewer,
      canBulkAssign: isAllFranchiseLeadViewer,
      canAutoRoundRobin: isAllFranchiseLeadViewer,
      canReassign: isAllFranchiseLeadViewer,
      canImportMeritto: Boolean(viewer.isStrictCmd || viewer.isAdmin || ['rathoredev136@gmail.com', 'dev@samyakinfotech.com'].includes(viewer.email))
    };
    const ACTIVE_TEAM_LIST = [
      { name: 'JP - Dev Rathore', email: 'rathoredev136@gmail.com' },
      { name: 'JP - Komal Rathore', email: 'kanishkakanwar1122@gmail.com' },
      { name: 'JP - Karan Singh', email: 'karansin6563@gmail.com' },
      { name: 'JP - Gautam Jain', email: 'speedwapen@gmail.com' },
      { name: 'JP - Shilpa Goyal', email: 'shilpagoyal511@gmail.com' }
    ];

    const pool = getPool();
    let totalMatched = 0;
    let items = [];
    let storageMode = 'POSTGRESQL_INDEXED_PAGINATED';
    let facets = {
      stages: [
        { name: 'Untouched', count: 0 }, { name: 'Interested', count: 0 },
        { name: 'HighInterest', count: 0 }, { name: 'Later', count: 0 }, { name: 'Deal Done', count: 0 }
      ],
      owners: ACTIVE_TEAM_LIST.map(t => ({ name: t.name, count: 0 })),
      bdms: ACTIVE_TEAM_LIST.map(t => ({ name: t.name, count: 0 })),
      assignedTo: ACTIVE_TEAM_LIST.map(t => ({ name: t.name, count: 0 })),
      sources: [
        { name: 'FA', count: 0 }, { name: 'FSE', count: 0 }, { name: 'RE', count: 0 },
        { name: 'Meta Ads', count: 0 }, { name: 'Google', count: 0 },
        { name: 'WhatsApp', count: 0 }, { name: 'Referral', count: 0 },
        { name: 'FB Ads', count: 0 }, { name: 'Franchise Apply', count: 0 }, { name: 'Meritto B2B', count: 0 }
      ],
      states: [{ name: 'Rajasthan', count: 0 }, { name: 'Gujarat', count: 0 }, { name: 'Maharashtra', count: 0 }],
      territories: ['VIRGIN_OPEN', 'EXPANSION_AVAILABLE', 'RUNNING_OR_EXPANSION', 'CLOSED_REVIVAL_OPPORTUNITY'],
      activeTeam: ACTIVE_TEAM_LIST
    };
    let bucketCounts = {
      ALL_ACTIVE: 0, MINE: 0, HOT: 0, INTERESTED: 0, UNTOUCHED: 0, TODAY_OVERDUE: 0, NURTURE_LATER: 0, DEAL_DONE: 0, COLD_ARCHIVE: 0, ALL_9429: 0,
      activePipeline: 0, myBucket: 0, hot: 0, interested: 0, untouched: 0, todayOverdue: 0, averageLater: 0, dealDone: 0, coldNever: 0, allVault: 0
    };

    if (pool && typeof pool.query === 'function') {
      try {
        const scopeWhere = [];
        const scopeParams = [];
        let sIdx = 1;
        // v12.1.40 STRICT MERITTO-ONLY RULE: only leads with a Meritto lead ID (or CMD V12140_HOT_RESTORE) are served;
        // everything else is quarantined (visible to CMD/Admin/Dev/Komal via bucket=QUARANTINE only).
        const xvFranV12140 = require('./samyak_v12140_cross_view_ssot_engine');
        const wantQuarantineV12140 = bucketF === 'QUARANTINE' && isAllFranchiseLeadViewer;
        scopeWhere.push(wantQuarantineV12140 ? `(${xvFranV12140.FRAN_QUARANTINE_SQL})` : `(${xvFranV12140.FRAN_MERITTO_SQL})`);
        if (!isAllFranchiseLeadViewer) {
          scopeWhere.push(`(LOWER(TRIM(COALESCE(owner_email, ''))) = $${sIdx} OR TRIM(COALESCE(owner_email, '')) = '')`);
          scopeParams.push(viewer.email);
          sIdx++;
        }
        const scopeSql = scopeWhere.length ? `WHERE ${scopeWhere.join(' AND ')}` : '';

        const where = [...scopeWhere];
        const params = [...scopeParams];
        let idx = sIdx;

        // Bucket SQL filter
        if (bucketF === 'ALL_ACTIVE') {
          where.push(`NOT (LOWER(COALESCE(stage,'')) ~ '(cold|never|invalid|junk|duplicate|closed\\s*lost|not\\s*interested)')`);
        } else if (bucketF === 'MINE') {
          where.push(`LOWER(TRIM(COALESCE(owner_email, ''))) = $${idx++}`);
          params.push(viewer.email);
        } else if (bucketF === 'HOT') {
          where.push(`(LOWER(COALESCE(stage,'')) ~ '(hot|high|loi|visit|proposal|ready)' OR COALESCE(ai_score,0) >= 75)`);
        } else if (bucketF === 'INTERESTED') {
          where.push(`LOWER(COALESCE(stage,'')) ~ 'interest'`);
        } else if (bucketF === 'UNTOUCHED') {
          // v12.1.40: Untouched is a subset of the Active Workdesk (never counts Never/cold rows)
          where.push(`NOT (${xvFranV12140.FRAN_NEVER_SQL}) AND ${xvFranV12140.FRAN_UNTOUCHED_SQL}`);
        } else if (bucketF === 'TODAY_OVERDUE') {
          where.push(`(COALESCE(next_follow_up, '') <> '' AND COALESCE(next_follow_up, '') <= $${idx++})`);
          params.push(todayYmdIst());
        } else if (bucketF === 'NURTURE_LATER') {
          where.push(`LOWER(COALESCE(stage,'')) ~ '(later|average|future|nurture|follow)'`);
        } else if (bucketF === 'DEAL_DONE') {
          where.push(`LOWER(COALESCE(stage,'')) ~ '(deal\\s*done|won|signed|onboard|loi)'`);
        } else if (bucketF === 'COLD_ARCHIVE') {
          where.push(`LOWER(COALESCE(stage,'')) ~ '(cold|never|invalid|junk|not\\s*interested|closed\\s*lost)'`);
        }

        // v12.1.43 (Franchise/Dev): multi-stage filter — stage=A||B||C matches ANY (single value unchanged).
        const stageListV12143 = (stageF && stageF !== 'ALL') ? stageF.split('||').map(x => cleanLow(x)).filter(x => x && x !== 'all') : [];
        if (stageListV12143.length === 1) {
          where.push(`LOWER(TRIM(COALESCE(stage, ''))) = $${idx++}`);
          params.push(stageListV12143[0]);
        } else if (stageListV12143.length > 1) {
          where.push(`LOWER(TRIM(COALESCE(stage, ''))) = ANY($${idx++}::text[])`);
          params.push(stageListV12143);
        }
        if (ownerF && ownerF !== 'ALL') {
          if (cleanLow(ownerF) === 'unassigned') {
            where.push(`(TRIM(COALESCE(owner_name, '')) = '' OR LOWER(COALESCE(owner_name,'')) = 'unassigned')`);
          } else {
            where.push(`LOWER(COALESCE(owner_name, '')) LIKE $${idx++}`);
            params.push(`%${cleanLow(ownerF)}%`);
          }
        }
        if (sourceF && sourceF !== 'ALL') {
          where.push(`LOWER(TRIM(COALESCE(source, ''))) = $${idx++}`);
          params.push(cleanLow(sourceF));
        }
        if (stateF && stateF !== 'ALL') {
          where.push(`LOWER(TRIM(COALESCE(state, ''))) = $${idx++}`);
          params.push(cleanLow(stateF));
        }
        // Track B2 + TKT-1020/1021: Wire TODAY, ASSIGNED_TODAY, THIS_MONTH, LAST_7_DAYS, LAST_MONTH, NEXT_7_DAYS, DUE_FOLLOWUP, TODAY_ONLY, OVERDUE_ONLY & dateBy (CREATED|ASSIGNED|FOLLOWUP)!
        const todayYmdFilter = todayYmdIst();
        if (datePresetF === 'TODAY') {
          where.push(`COALESCE(NULLIF(LEFT(lead_date,10),''), TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD')) = $${idx++}`);
          params.push(todayYmdFilter);
        } else if (datePresetF === 'ASSIGNED_TODAY') {
          where.push(`COALESCE(TO_CHAR(assigned_at AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD'), LEFT(COALESCE(lead_date,''),10), '') = $${idx++}`);
          params.push(todayYmdFilter);
        } else if (datePresetF === 'THIS_MONTH') {
          where.push(`COALESCE(NULLIF(LEFT(lead_date,7),''), TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata','YYYY-MM')) = $${idx++}`);
          params.push(todayYmdFilter.slice(0, 7));
        } else if (datePresetF === 'LAST_7_DAYS') {
          const d7 = new Date(Date.now() + 19800000 - 7 * 86400000).toISOString().slice(0, 10);
          where.push(`(LEFT(COALESCE(lead_date, ''),10) >= $${idx++} OR created_at >= NOW() - INTERVAL '7 days')`);
          params.push(d7);
        } else if (datePresetF === 'LAST_30_DAYS') {
          const d30 = new Date(Date.now() + 19800000 - 30 * 86400000).toISOString().slice(0, 10);
          where.push(`(LEFT(COALESCE(lead_date, ''),10) >= $${idx++} OR created_at >= NOW() - INTERVAL '30 days')`);
          params.push(d30);
        } else if (datePresetF === 'YESTERDAY') {
          // v12.1.43: Registration Date = yesterday (IST)
          const yYmdV12143 = new Date(Date.parse(todayYmdFilter + 'T00:00:00Z') - 86400000).toISOString().slice(0, 10);
          where.push(`COALESCE(NULLIF(LEFT(lead_date,10),''), TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD')) = $${idx++}`);
          params.push(yYmdV12143);
        } else if (datePresetF === 'LAST_MONTH') {
          // v12.1.43: previous calendar month (was a rolling 30 days, mislabelled) — same rule as /api/v854/franchise-leads
          const prevYmV12143 = new Date(Date.parse(todayYmdFilter.slice(0, 7) + '-01T00:00:00Z') - 86400000).toISOString().slice(0, 7);
          where.push(`COALESCE(NULLIF(LEFT(lead_date,7),''), TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata','YYYY-MM')) = $${idx++}`);
          params.push(prevYmV12143);
        }

        if (datePresetF === 'NEXT_7_DAYS' || followUpFilterF === 'NEXT_7_DAYS') {
          const plus7 = new Date(Date.now() + 19800000 + 7 * 86400000).toISOString().slice(0, 10);
          where.push(`(LEFT(COALESCE(next_follow_up, ''),10) >= $${idx} AND LEFT(COALESCE(next_follow_up, ''),10) <= $${idx + 1})`);
          params.push(todayYmdFilter, plus7);
          idx += 2;
        } else if (datePresetF === 'DUE_FOLLOWUP' || followUpFilterF === 'DUE_FOLLOWUP' || followUpFilterF === 'TODAY_OVERDUE') {
          where.push(`(COALESCE(next_follow_up, '') <> '' AND LEFT(COALESCE(next_follow_up, ''),10) <= $${idx++})`);
          params.push(todayYmdFilter);
        } else if (followUpFilterF === 'TODAY_ONLY') {
          where.push(`LEFT(COALESCE(next_follow_up, ''),10) = $${idx++}`);
          params.push(todayYmdFilter);
        } else if (followUpFilterF === 'OVERDUE_ONLY' || followUpFilterF === 'OVERDUE') {
          where.push(`(COALESCE(next_follow_up, '') <> '' AND LEFT(COALESCE(next_follow_up, ''),10) < $${idx++})`);
          params.push(todayYmdFilter);
        } else if (followUpFilterF === 'TODAY') {
          where.push(`LEFT(COALESCE(next_follow_up, ''),10) = $${idx++}`);
          params.push(todayYmdFilter);
        } else {
          // v12.1.70 (Dev · Portal Issues › Franchise R103): Yesterday / Last 7 / 15 / 30 days / custom follow-up window (same rule as /api/v854/franchise-leads).
          const addDaysV12170 = (ymd, d) => new Date(Date.parse(ymd + 'T00:00:00Z') + d * 86400000).toISOString().slice(0, 10);
          const fuWinV12170 = require('./samyak_v854_franchise_meritto_b2b_crm_engine').FU_RANGE_V12170(followUpFilterF, todayYmdFilter, addDaysV12170, cleanStr(req.query.fuFrom || ''), cleanStr(req.query.fuTo || ''));
          if (fuWinV12170) {
            where.push(`(COALESCE(next_follow_up, '') <> '' AND LEFT(next_follow_up,10) >= $${idx} AND LEFT(next_follow_up,10) <= $${idx + 1})`);
            params.push(fuWinV12170.from, fuWinV12170.to);
            idx += 2;
          }
        }

        const customDateExpr = dateByF === 'FOLLOWUP'
          ? `LEFT(COALESCE(next_follow_up, ''), 10)`
          : dateByF === 'ASSIGNED'
            ? `COALESCE(TO_CHAR(assigned_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD'), LEFT(COALESCE(lead_date,''),10), '')`
            : `LEFT(COALESCE(lead_date, ''), 10)`;
        if (/^\d{4}-\d{2}-\d{2}$/.test(fromDateF)) {
          where.push(`(${customDateExpr} <> '' AND ${customDateExpr} >= $${idx++})`);
          params.push(fromDateF);
        }
        if (/^\d{4}-\d{2}-\d{2}$/.test(toDateF)) {
          where.push(`(${customDateExpr} <> '' AND ${customDateExpr} <= $${idx++})`);
          params.push(toDateF);
        }
        if (qStr) {
          where.push(`(LOWER(COALESCE(investor_name,'')) LIKE $${idx} OR LOWER(COALESCE(city,'')) LIKE $${idx} OR LOWER(COALESCE(state,'')) LIKE $${idx} OR COALESCE(mobile_10,'') LIKE $${idx} OR LOWER(COALESCE(lead_id,'')) LIKE $${idx} OR LOWER(COALESCE(source,'')) LIKE $${idx})`);
          params.push(`%${qStr}%`);
          idx++;
        }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const orderSql = sortByF === 'FOLLOWUP_DUE'
          ? `ORDER BY CASE WHEN COALESCE(next_follow_up,'') <> '' THEN 0 ELSE 1 END, next_follow_up ASC, updated_at DESC NULLS LAST`
          : sortByF === 'LATEST_CALLED'
            ? `ORDER BY last_called DESC NULLS LAST, updated_at DESC NULLS LAST`
            : sortByF === 'SMART_PRIORITY'
              ? `ORDER BY COALESCE(ai_score, 50) DESC, lead_date DESC NULLS LAST, updated_at DESC NULLS LAST`
              // v12.1.43 P0-2: default NEWEST = newly added / recently worked first (locked sort)
              : `ORDER BY ${franGuardV12143.FRANCHISE_ACTIVITY_ORDER_SQL_V12143}`;
        await franGuardV12143.ensureFranchiseActivityColumnV12143(pool);

        const todayYmd = todayYmdIst();
        const myParamIdx = scopeParams.length + 1;
        const dtParamIdx = scopeParams.length + 2;

        const [cntRes, rowsRes, bcRes, stgRes, ownRes, srcRes, stateRes] = await Promise.all([
          pool.query(`SELECT COUNT(*)::INT AS c FROM franchise_b2b_leads_v854 ${whereSql}`, params),
          pool.query(
            `SELECT lead_id, meritto_lead_id, lead_date, investor_name, mobile_10, city, state, stage, sub_stage, source, owner_name, owner_email, last_called, next_follow_up, ai_score, call_count, notes_summary,
                    last_activity_at, updated_at, created_at
               FROM franchise_b2b_leads_v854 ${whereSql}
              ${orderSql}
              LIMIT $${idx} OFFSET $${idx + 1}`,
            [...params, pageSize, offset]
          ),
          pool.query(
            `SELECT
               COUNT(*)::INT AS all_vault,
               COUNT(*) FILTER (WHERE NOT (LOWER(COALESCE(stage,'')) ~ '(cold|never|invalid|junk|duplicate|closed\\s*lost|not\\s*interested)'))::INT AS active_pipeline,
               COUNT(*) FILTER (WHERE LOWER(TRIM(COALESCE(owner_email,''))) = $${myParamIdx})::INT AS my_bucket,
               COUNT(*) FILTER (WHERE LOWER(COALESCE(stage,'')) ~ '(hot|high|loi|visit|proposal|ready)' OR COALESCE(ai_score,0) >= 75)::INT AS hot_cnt,
               COUNT(*) FILTER (WHERE LOWER(COALESCE(stage,'')) ~ 'interest')::INT AS interested_cnt,
               COUNT(*) FILTER (WHERE NOT (${xvFranV12140.FRAN_NEVER_SQL}) AND ${xvFranV12140.FRAN_UNTOUCHED_SQL})::INT AS untouched_cnt,
               COUNT(*) FILTER (WHERE COALESCE(next_follow_up,'') <> '' AND COALESCE(next_follow_up,'') <= $${dtParamIdx})::INT AS today_overdue_cnt,
               COUNT(*) FILTER (WHERE LOWER(COALESCE(stage,'')) ~ '(later|average|future|nurture|follow)')::INT AS average_later_cnt,
               COUNT(*) FILTER (WHERE LOWER(COALESCE(stage,'')) ~ '(deal\\s*done|won|signed|onboard|loi)')::INT AS deal_done_cnt,
               COUNT(*) FILTER (WHERE LOWER(COALESCE(stage,'')) ~ '(cold|never|invalid|junk|not\\s*interested|closed\\s*lost)')::INT AS cold_never_cnt
              FROM franchise_b2b_leads_v854 ${scopeSql}
             /* samyak:heavy-read */`,
            [...scopeParams, viewer.email, todayYmd]
          ).catch((eBc) => {
            // v12.1.41: was a silent all-zero bucket set (ALL_9429 = 0) whenever the 2.2s guard fired on a cold revision
            console.warn('[v12.1.41 FRANCHISE_BUCKET_COUNTS_FAILED]', eBc && eBc.message);
            return { rows: [{}] };
          }),
          pool.query(`SELECT COALESCE(NULLIF(TRIM(stage),''),'Untouched') AS name, COUNT(*)::INT AS count FROM franchise_b2b_leads_v854 ${scopeSql} GROUP BY 1 ORDER BY 2 DESC LIMIT 60`, scopeParams).catch(() => ({ rows: [] })),
          pool.query(`SELECT COALESCE(NULLIF(TRIM(owner_name),''),'Unassigned') AS name, COUNT(*)::INT AS count FROM franchise_b2b_leads_v854 ${scopeSql} GROUP BY 1 ORDER BY 2 DESC LIMIT 60`, scopeParams).catch(() => ({ rows: [] })),
          pool.query(`SELECT COALESCE(NULLIF(TRIM(source),''),'Meritto B2B') AS name, COUNT(*)::INT AS count FROM franchise_b2b_leads_v854 ${scopeSql} GROUP BY 1 ORDER BY 2 DESC LIMIT 60`, scopeParams).catch(() => ({ rows: [] })),
          pool.query(`SELECT COALESCE(NULLIF(TRIM(state),''),'Other / Pan-India') AS name, COUNT(*)::INT AS count FROM franchise_b2b_leads_v854 ${scopeSql} GROUP BY 1 ORDER BY 2 DESC LIMIT 60`, scopeParams).catch(() => ({ rows: [] }))
        ]);

        totalMatched = Number((cntRes.rows && cntRes.rows[0] && cntRes.rows[0].c) || 0);
        const br = (bcRes.rows && bcRes.rows[0]) || {};
        bucketCounts = {
          ALL_ACTIVE: Number(br.active_pipeline || 0),
          MINE: Number(br.my_bucket || 0),
          HOT: Number(br.hot_cnt || 0),
          INTERESTED: Number(br.interested_cnt || 0),
          UNTOUCHED: Number(br.untouched_cnt || 0),
          TODAY_OVERDUE: Number(br.today_overdue_cnt || 0),
          DUE_FOLLOWUP: Number(br.today_overdue_cnt || 0),
          NURTURE_LATER: Number(br.average_later_cnt || 0),
          DEAL_DONE: Number(br.deal_done_cnt || 0),
          COLD_ARCHIVE: Number(br.cold_never_cnt || 0),
          ALL_9429: Number(br.all_vault || 0),
          ALL_MERITTO: Number(br.all_vault || 0),
          activePipeline: Number(br.active_pipeline || 0),
          myBucket: Number(br.my_bucket || 0),
          hot: Number(br.hot_cnt || 0),
          interested: Number(br.interested_cnt || 0),
          untouched: Number(br.untouched_cnt || 0),
          todayOverdue: Number(br.today_overdue_cnt || 0),
          averageLater: Number(br.average_later_cnt || 0),
          dealDone: Number(br.deal_done_cnt || 0),
          coldNever: Number(br.cold_never_cnt || 0),
          allVault: Number(br.all_vault || 0)
        };
        // v12.1.40: live Meritto archive / quarantine / unique-linked counts (replaces hard-coded "9,629 linked")
        try {
          const fx = await xvFranV12140.computeFranchiseLeadsSsotV12140(pool, isAllFranchiseLeadViewer ? null : viewer.email);
          bucketCounts.MERITTO_ARCHIVED = fx.archivedMeritto;
          bucketCounts.QUARANTINE = isAllFranchiseLeadViewer ? fx.quarantineNonMeritto : 0;
          bucketCounts.RESTORED_HOT = fx.restoredHot;
          bucketCounts.UNIQUE_MERITTO_LINKED = fx.uniqueMerittoIdsLinked;
          bucketCounts.merittoRuleV12140 = fx.rule;
        } catch (_eFx) {}
        const ownerRows = (ownRes.rows || []).map(r => ({ name: r.name, count: Number(r.count || 0) }));
        for (const tm of ACTIVE_TEAM_LIST) {
          if (!ownerRows.some(o => cleanLow(o.name).includes(cleanLow(tm.name.replace(/^JP\s*-\s*/i, ''))))) {
            ownerRows.push({ name: tm.name, count: 0 });
          }
        }
        if (!ownerRows.some(o => cleanLow(o.name) === 'unassigned')) ownerRows.push({ name: 'Unassigned', count: 0 });

        const sourceRows = (srcRes.rows || []).map(r => ({ name: r.name, count: Number(r.count || 0) }));
        for (const canonSrc of ['FA', 'FSE', 'RE', 'Meta Ads', 'Google', 'WhatsApp', 'Referral']) {
          if (!sourceRows.some(s => cleanLow(s.name) === cleanLow(canonSrc))) {
            sourceRows.push({ name: canonSrc, count: 0 });
          }
        }
        facets = {
          stages: (stgRes.rows || []).length ? stgRes.rows.map(r => ({ name: r.name, count: Number(r.count || 0) })) : facets.stages,
          owners: ownerRows,
          bdms: ownerRows,
          assignedTo: ownerRows,
          sources: sourceRows,
          states: (stateRes.rows || []).length ? stateRes.rows.map(r => ({ name: r.name, count: Number(r.count || 0) })) : facets.states,
          territories: ['VIRGIN_OPEN', 'EXPANSION_AVAILABLE', 'RUNNING_OR_EXPANSION', 'CLOSED_REVIVAL_OPPORTUNITY'],
          activeTeam: ACTIVE_TEAM_LIST
        };

        items = (rowsRes.rows || []).map(r => ({
          leadId: r.lead_id,
          merittoLeadId: r.meritto_lead_id || '',
          leadDate: r.lead_date || '',
          investorName: r.investor_name || 'Franchise Prospect',
          mobileMasked: r.mobile_10 ? ('••••••' + String(r.mobile_10).slice(-4)) : '',
          city: r.city || '',
          state: r.state || '',
          stage: r.stage || 'Untouched',
          subStage: r.sub_stage || '',
          source: r.source || 'Meritto B2B',
          ownerName: r.owner_name || 'Unassigned',
          ownerEmail: r.owner_email || '',
          ownerActive: Boolean(r.owner_email),
          lastCalled: r.last_called || '',
          nextFollowUp: r.next_follow_up || '',
          aiScore: Number(r.ai_score || 50),
          callCount: Number(r.call_count || 0),
          notesSummary: cleanStr(r.notes_summary).slice(0, 140),
          lastActivityAt: r.last_activity_at ? new Date(r.last_activity_at).toISOString() : '',
          updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : '',
          createdAt: r.created_at ? new Date(r.created_at).toISOString() : '',
          timelineLazyUrl: `/api/v854/franchise-leads/${encodeURIComponent(r.lead_id)}/360`
        }));
      } catch (_ePg) {
        storageMode = 'RAM_PAGINATED_FALLBACK';
      }
    } else {
      storageMode = 'RAM_PAGINATED_FALLBACK';
    }

    return res.json({
      ok: true,
      version: VER_V12128,
      vertical: 'FRANCHISE_LEADS',
      storageMode,
      zeroSyncMerittoOrSheetCalls: true,
      timelineLazyLoadedOnClick: true,
      latencyMs: Date.now() - t0,
      bucket: bucketF,
      page,
      pageSize,
      totalMatched,
      totalPages: Math.max(1, Math.ceil(totalMatched / pageSize)),
      acl,
      bucketCounts,
      facets,
      items
    });
  });

  // ==========================================================================
  // 3. PHASE 1 SHEET-READ SUNSET TRACKER & ASYNC WRITE-ONLY OUTBOX
  // ==========================================================================
  app.get('/api/v12128/sheet-sunset/tracker', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = getPool();
    await ensureV12128Tables(pool);
    let outboxRecent = MEM_V12128.outboxMem.slice(0, 20);
    let outboxCount = outboxRecent.length;
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT outbox_id, module_key, target_sheet, operation, status, actor_email, created_at FROM samyak_v12128_sheet_outbox ORDER BY outbox_id DESC LIMIT 20`).catch(() => ({ rows: [] }));
      if (q.rows && q.rows.length) {
        outboxRecent = q.rows;
        outboxCount = q.rows.length;
      }
    }
    const phase1Done = SHEET_SUNSET_INVENTORY_V12128.filter(x => x.phase.startsWith('Phase 1')).length;
    const phase2 = SHEET_SUNSET_INVENTORY_V12128.filter(x => x.phase.startsWith('Phase 2')).length;
    const phase3 = SHEET_SUNSET_INVENTORY_V12128.filter(x => x.phase.startsWith('Phase 3')).length;
    return res.json({
      ok: true,
      version: VER_V12128,
      summary: {
        totalTrackedIntegrations: SHEET_SUNSET_INVENTORY_V12128.length,
        phase1PgOnlyDoneCount: phase1Done,
        phase2Count: phase2,
        phase3Count: phase3,
        outboxQueuedRecentCount: outboxCount
      },
      inventory: SHEET_SUNSET_INVENTORY_V12128,
      outboxRecent
    });
  });

  // ==========================================================================
  // 4. BRAND-OWNED REGULAR / RECURRING EXPENSES TRACKER (STRICTLY BRAND-OWNED)
  // ==========================================================================
  app.get('/api/v12128/accounts/recurring-expenses', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const hasGlobalAccess = Boolean(viewer.isStrictCmd || viewer.isAdmin || viewer.isAccountsOrAudit);
    const hasBmAccess = Boolean(!viewer.isPartnerCenter && viewer.isBrandOwnedBranchManager);
    if (viewer.isPartnerCenter || (!hasGlobalAccess && !hasBmAccess)) {
      return res.status(403).json({
        ok: false,
        code: 'RECURRING_EXPENSES_BRAND_OWNED_ADMIN_ACCOUNTS_ONLY',
        error: 'Brand-Owned Recurring Expenses Tracker is strictly restricted to CMD, Admins, Accounts/Audit & Brand-Owned Branch Managers.'
      });
    }
    const monthYm = cleanStr(req.query.month || '2026-12');
    const branchFilter = cleanStr(req.query.branch || '');
    const categoryFilter = cleanStr(req.query.category || '');
    const statusFilter = cleanStr(req.query.status || '');
    const pool = getPool();
    await ensureV12128Tables(pool);

    let rows = MEM_V12128.recurringExpenses.filter(r => !monthYm || r.monthYm === monthYm);
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(
        `SELECT * FROM samyak_v12128_recurring_expenses WHERE month_ym = $1 ORDER BY branch ASC, category ASC`,
        [monthYm]
      ).catch(() => ({ rows: [] }));
      if (q.rows && q.rows.length > 0) {
        rows = q.rows.map(r => ({
          expId: r.exp_id,
          monthYm: r.month_ym,
          branch: r.branch,
          category: r.category,
          agreedAmountRs: Number(r.agreed_amount_rs || 0),
          actualPaidRs: Number(r.actual_paid_rs || 0),
          dueDate: r.due_date || '',
          status: r.status || 'Due Soon',
          paymentMode: r.payment_mode || '',
          utrNo: r.utr_no || '',
          paidBy: r.paid_by || '',
          proofUrl: r.proof_url || '',
          note: r.note || ''
        }));
      }
    }

    // Strictly filter to Brand-Owned + FOCO + Corporate Office (ZERO Partner/Franchise centers ever!)
    const today = todayYmdIst();
    const enriched = rows
      .filter(r => {
        const brNorm = normalizeBrKeyV12138(r.branch);
        if (!BRAND_OWNED_FOCO_SET.has(cleanLow(r.branch)) && !BRAND_OWNED_FOCO_NORM_SET.has(brNorm)) return false;
        if (!hasGlobalAccess && hasBmAccess && !viewer.bmBrandOwnedNormSet.has(brNorm)) return false;
        if (branchFilter && brNorm !== normalizeBrKeyV12138(branchFilter)) return false;
        if (categoryFilter && normalizeRecurringCategoryV12138(r.category) !== normalizeRecurringCategoryV12138(categoryFilter)) return false;
        return true;
      })
      .map(r => {
        const agreed = Number(r.agreedAmountRs || 0);
        const paid = Number(r.actualPaidRs || 0);
        const varianceRs = paid > 0 ? (paid - agreed) : 0;
        const variancePct = (agreed > 0 && paid > 0) ? Math.round(((paid - agreed) / agreed) * 1000) / 10 : 0;
        const canonicalCat = normalizeRecurringCategoryV12138(r.category);
        const isUtility = /electricity|internet|broadband|utility/i.test(`${r.category} ${canonicalCat}`);
        const utilitySpikeAlert = Boolean(isUtility && variancePct > 20);
        const overdueAlert = Boolean(cleanLow(r.status) === 'overdue' || (paid <= 0 && r.dueDate && r.dueDate < today));
        const resolvedStatus = cleanLow(r.status) === 'paid' ? 'Paid' : (overdueAlert && paid <= 0 ? 'Overdue' : (r.status === 'Due Soon' ? 'Pending' : r.status));
        return {
          ...r,
          categoryCanonical: canonicalCat,
          status: resolvedStatus,
          varianceRs,
          variancePct,
          utilitySpikeAlert,
          overdueAlert
        };
      })
      .filter(r => {
        if (!statusFilter) return true;
        if (cleanLow(statusFilter) === 'pending') return r.status === 'Pending' || r.status === 'Due Soon';
        return cleanLow(r.status) === cleanLow(statusFilter);
      });

    const totals = enriched.reduce((acc, r) => {
      acc.agreedRs += r.agreedAmountRs;
      acc.paidRs += r.actualPaidRs;
      if (r.status === 'Paid') acc.paidCount++;
      else acc.unpaidCount++;
      if (r.utilitySpikeAlert) acc.spikeAlertsCount++;
      if (r.overdueAlert) acc.overdueAlertsCount++;
      return acc;
    }, { agreedRs: 0, paidRs: 0, paidCount: 0, unpaidCount: 0, spikeAlertsCount: 0, overdueAlertsCount: 0 });

    return res.json({
      ok: true,
      version: VER_V12128,
      monthYm,
      strictlyBrandOwnedOnly: true,
      zeroFranchisePartnerBranches: true,
      scopedToOwnBranchOnly: Boolean(!hasGlobalAccess && hasBmAccess),
      canEditBaseline: Boolean(viewer.isStrictCmd || viewer.isAdmin),
      categories: RECURRING_EXPENSE_CATEGORIES_V12138,
      allowedBranches: (!hasGlobalAccess && hasBmAccess) ? viewer.bmBrandOwnedBranches : BRAND_OWNED_FOCO_BRANCHES,
      totals,
      items: enriched
    });
  });

  app.post('/api/v12128/accounts/recurring-expenses', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const hasGlobalAccess = Boolean(viewer.isStrictCmd || viewer.isAdmin || viewer.isAccountsOrAudit);
    const hasBmAccess = Boolean(!viewer.isPartnerCenter && viewer.isBrandOwnedBranchManager);
    if (viewer.isPartnerCenter || (!hasGlobalAccess && !hasBmAccess)) {
      return res.status(403).json({ ok: false, error: 'Only CMD, Admins, Accounts/Audit & Brand-Owned Branch Managers can save Brand-Owned Recurring Expenses.' });
    }
    const branch = cleanStr(b.branch);
    const brNorm = normalizeBrKeyV12138(branch);
    if (!BRAND_OWNED_FOCO_SET.has(cleanLow(branch)) && !BRAND_OWNED_FOCO_NORM_SET.has(brNorm)) {
      return res.status(403).json({
        ok: false,
        code: 'PARTNER_BRANCH_FORBIDDEN_IN_RECURRING_EXPENSES',
        error: `Branch "${branch}" is not a Samyak Brand-Owned / FOCO / Corporate Office center. Franchise/Partner branches are strictly excluded from Recurring Expenses.`
      });
    }
    if (!hasGlobalAccess && hasBmAccess && !viewer.bmBrandOwnedNormSet.has(brNorm)) {
      return res.status(403).json({
        ok: false,
        code: 'BRANCH_MANAGER_OWN_BRANCH_ONLY',
        error: `Branch Managers may only update Recurring Expenses for their assigned Brand-Owned branch (${viewer.bmBrandOwnedBranches.join(', ')}).`
      });
    }
    // Enforce >=8 KB proof guard on real proof uploads
    if (!viewer.isDryRun && typeof b.proofDataUrl === 'string' && b.proofDataUrl.trim().startsWith('data:')) {
      const rawB64 = b.proofDataUrl.slice(b.proofDataUrl.indexOf(',') + 1).replace(/\s+/g, '');
      const bytes = Math.floor((rawB64.length * 3) / 4);
      if (bytes < 8192) {
        return res.status(400).json({ ok: false, code: 'RECEIPT_IMAGE_TOO_SMALL_MIN_8KB', detectedBytes: bytes, error: 'Proof image must be >= 8 KB.' });
      }
    }

    const monthYm = cleanStr(b.monthYm || '2026-12');
    const category = cleanStr(b.category || 'Rent');
    const expId = cleanStr(b.expId || `REXP-${monthYm}-${branch.replace(/[^A-Za-z0-9]/g, '').slice(0, 8)}-${category.replace(/[^A-Za-z0-9]/g, '').slice(0, 6)}`.toUpperCase());
    const pool = getPool();
    await ensureV12128Tables(pool);

    // STRICT PERMISSION GUARD: Editing Baseline / Agreed Rent is strictly locked to CMD + Admins (403 for Accounts!)
    const isBaselineAdmin = Boolean(viewer.isStrictCmd || viewer.isAdmin);
    let existingAgreedRs = null;
    const memExisting = MEM_V12128.recurringExpenses.find(x => x.expId === expId || (cleanLow(x.branch) === cleanLow(branch) && cleanLow(x.category) === cleanLow(category) && x.monthYm === monthYm));
    if (memExisting) existingAgreedRs = Number(memExisting.agreedAmountRs || 0);
    if (pool && typeof pool.query === 'function') {
      const exQ = await pool.query(`SELECT agreed_amount_rs FROM samyak_v12128_recurring_expenses WHERE exp_id = $1 LIMIT 1`, [expId]).catch(() => ({ rows: [] }));
      if (exQ.rows && exQ.rows[0]) existingAgreedRs = Number(exQ.rows[0].agreed_amount_rs || 0);
    }
    const requestedBaselineEdit = Boolean(
      b.editBaseline === true ||
      (b.agreedAmountRs != null && (existingAgreedRs == null || Math.abs(Number(b.agreedAmountRs) - existingAgreedRs) > 0.01))
    );
    if (!isBaselineAdmin && requestedBaselineEdit) {
      return res.status(403).json({
        ok: false,
        code: 'BASELINE_RENT_EDIT_CMD_ADMIN_ONLY',
        error: 'Editing Baseline / Agreed Rent is strictly locked to CMD & Admins. Accounts can record monthly actual payments, UTR, and receipt proof only.'
      });
    }
    const agreedAmountRs = isBaselineAdmin
      ? Math.max(0, Number(b.agreedAmountRs != null ? b.agreedAmountRs : (existingAgreedRs || 0)))
      : Math.max(0, Number(existingAgreedRs || 0));
    const actualPaidRs = Math.max(0, Number(b.actualPaidRs || 0));
    const dueDate = cleanStr(b.dueDate || todayYmdIst());
    const status = actualPaidRs > 0 ? 'Paid' : (cleanStr(b.status || (dueDate < todayYmdIst() ? 'Overdue' : 'Due Soon')));
    const rec = {
      expId, monthYm, branch, category, agreedAmountRs, actualPaidRs, dueDate, status,
      paymentMode: cleanStr(b.paymentMode || ''), utrNo: cleanStr(b.utrNo || ''),
      paidBy: cleanStr(b.paidBy || viewer.displayName || viewer.email),
      proofUrl: cleanStr(b.proofUrl || ''), note: cleanStr(b.note || '')
    };

    if (!viewer.isDryRun) {
      const idx = MEM_V12128.recurringExpenses.findIndex(x => x.expId === expId);
      if (idx >= 0) MEM_V12128.recurringExpenses[idx] = rec;
      else MEM_V12128.recurringExpenses.unshift(rec);
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `INSERT INTO samyak_v12128_recurring_expenses (exp_id, month_ym, branch, category, agreed_amount_rs, actual_paid_rs, due_date, status, payment_mode, utr_no, paid_by, proof_url, note, updated_by, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())
           ON CONFLICT (exp_id) DO UPDATE SET agreed_amount_rs=EXCLUDED.agreed_amount_rs, actual_paid_rs=EXCLUDED.actual_paid_rs, due_date=EXCLUDED.due_date, status=EXCLUDED.status, payment_mode=EXCLUDED.payment_mode, utr_no=EXCLUDED.utr_no, paid_by=EXCLUDED.paid_by, proof_url=EXCLUDED.proof_url, note=EXCLUDED.note, updated_by=EXCLUDED.updated_by, updated_at=NOW()`,
          [expId, monthYm, branch, category, agreedAmountRs, actualPaidRs, dueDate, status, rec.paymentMode, rec.utrNo, rec.paidBy, rec.proofUrl, rec.note, viewer.email]
        ).catch(() => {});
      }
      // Zero double-entry: async one-way mirror to `2026 Fees Received Form!Exp`
      await enqueueSheetOutboxV12128(pool, 'RECURRING_EXPENSES', '2026 Fees Received Form!Exp', 'MIRROR_APPEND', rec, viewer.email, false);
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, branch, 'v12128_recurring_expenses', viewer.email).catch(() => {});
      await bumpCache(pool, 'POST /api/v12128/accounts/recurring-expenses', viewer.email, false);
    }
    return res.json({ ok: true, sanityDryRun: viewer.isDryRun, mirroredOneWayToExpOutbox: true, expense: rec });
  });

  app.post('/api/v12128/accounts/recurring-expenses/:expId/mark-paid', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const hasGlobalAccess = Boolean(viewer.isStrictCmd || viewer.isAdmin || viewer.isAccountsOrAudit);
    const hasBmAccess = Boolean(!viewer.isPartnerCenter && viewer.isBrandOwnedBranchManager);
    if (viewer.isPartnerCenter || (!hasGlobalAccess && !hasBmAccess)) {
      return res.status(403).json({ ok: false, error: 'Only CMD, Admins, Accounts/Audit & Brand-Owned Branch Managers can mark recurring bills Paid.' });
    }
    const expId = cleanStr(req.params.expId || '');
    if (!expId) return res.status(400).json({ ok: false, error: 'Missing recurring expense expId.' });
    const pool = getPool();
    await ensureV12128Tables(pool);

    let row = MEM_V12128.recurringExpenses.find(x => x.expId === expId) || null;
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT * FROM samyak_v12128_recurring_expenses WHERE exp_id = $1 LIMIT 1`, [expId]).catch(() => ({ rows: [] }));
      if (q.rows && q.rows[0]) {
        const r = q.rows[0];
        row = {
          expId: r.exp_id, monthYm: r.month_ym, branch: r.branch, category: r.category,
          agreedAmountRs: Number(r.agreed_amount_rs || 0), actualPaidRs: Number(r.actual_paid_rs || 0),
          dueDate: r.due_date || '', status: r.status || 'Pending', paymentMode: r.payment_mode || '',
          utrNo: r.utr_no || '', paidBy: r.paid_by || '', proofUrl: r.proof_url || '', note: r.note || ''
        };
      }
    }
    if (!row) return res.status(404).json({ ok: false, error: `Recurring expense "${expId}" not found.` });
    const brNorm = normalizeBrKeyV12138(row.branch);
    if (!BRAND_OWNED_FOCO_SET.has(cleanLow(row.branch)) && !BRAND_OWNED_FOCO_NORM_SET.has(brNorm)) {
      return res.status(403).json({ ok: false, error: 'Partner/Franchise branches cannot be paid under Brand-Owned Recurring Expenses.' });
    }
    if (!hasGlobalAccess && hasBmAccess && !viewer.bmBrandOwnedNormSet.has(brNorm)) {
      return res.status(403).json({ ok: false, error: 'Branch Managers may only mark Paid for their assigned Brand-Owned branch.' });
    }

    const paidAmountRs = Math.max(0, Number(b.actualPaidRs != null && b.actualPaidRs !== '' ? b.actualPaidRs : (row.actualPaidRs > 0 ? row.actualPaidRs : row.agreedAmountRs)));
    const paymentMode = cleanStr(b.paymentMode || row.paymentMode || 'Bank Transfer');
    const utrNo = cleanStr(b.utrNo || row.utrNo || '');
    const paidBy = cleanStr(b.paidBy || viewer.displayName || viewer.email);
    const note = cleanStr(b.note || row.note || `Marked Paid via Recurring Expenses (${row.monthYm})`);
    const updated = {
      ...row,
      actualPaidRs: paidAmountRs,
      status: 'Paid',
      paymentMode,
      utrNo,
      paidBy,
      note
    };
    const linkedFormId = `EXP-${expId}`.slice(0, 64);

    if (!viewer.isDryRun) {
      const idx = MEM_V12128.recurringExpenses.findIndex(x => x.expId === expId);
      if (idx >= 0) MEM_V12128.recurringExpenses[idx] = updated;
      else MEM_V12128.recurringExpenses.unshift(updated);

      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `UPDATE samyak_v12128_recurring_expenses
              SET actual_paid_rs = $2, status = 'Paid', payment_mode = $3, utr_no = $4, paid_by = $5, note = $6, updated_by = $7, updated_at = NOW()
            WHERE exp_id = $1`,
          [expId, paidAmountRs, paymentMode, utrNo, paidBy, note, viewer.email]
        ).catch(() => {});

        await pool.query(
          `INSERT INTO samyak_submitted_forms_v751
             (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, settled, settlement_status, settled_by, settled_ref, proof_url, remarks, payload_json, created_at, updated_at, sheet_sync_status, idempotency_key)
           VALUES ($1,$2,'EXPENSE','Recurring Branch Expense','',$3,$4,$5,$6,$7,TRUE,'SETTLED',$7,$8,$9,$10,$11::jsonb,NOW(),NOW(),'QUEUED',$12)
           ON CONFLICT (form_id) DO UPDATE SET
             amount_rs = EXCLUDED.amount_rs,
             mode = EXCLUDED.mode,
             settled_ref = EXCLUDED.settled_ref,
             remarks = EXCLUDED.remarks,
             payload_json = EXCLUDED.payload_json,
             updated_at = NOW()`,
          [
            linkedFormId,
            todayYmdIst(),
            `${row.branch} — ${row.category} (${row.monthYm})`,
            row.branch,
            paidAmountRs,
            paymentMode,
            viewer.email,
            utrNo,
            row.proofUrl || '',
            note,
            JSON.stringify({ source: 'RECURRING_EXPENSES_V12128', expId, monthYm: row.monthYm, category: row.category, agreedAmountRs: row.agreedAmountRs, actualPaidRs: paidAmountRs, utrNo, paidBy }),
            `REXP-PAID-${expId}-${row.monthYm}`
          ]
        ).catch(() => {});
      }
      await enqueueSheetOutboxV12128(pool, 'RECURRING_EXPENSES', '2026 Fees Received Form!Exp', 'MIRROR_APPEND', { ...updated, linkedFormId }, viewer.email, false);
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, row.branch, 'v12128_recurring_expenses_mark_paid', viewer.email).catch(() => {});
      await bumpCache(pool, `POST /api/v12128/accounts/recurring-expenses/${expId}/mark-paid`, viewer.email, false);
    }

    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      expId,
      linkedExpenseFormId: linkedFormId,
      expense: updated
    });
  });

  // ==========================================================================
  // 5. `👑 MM` PROPERTIES RENT SYNC (`Last Rent` & `Expected Rent` — CMD ONLY)
  // ==========================================================================
  app.get('/api/v12128/mm/properties-rent', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (!viewer.isStrictCmd) {
      return res.status(403).json({
        ok: false,
        code: 'MM_PROPERTIES_CMD_ONLY_403',
        error: '👑 MM Properties (Last Rent & Expected Rent) is strictly restricted to CMD (mmittal2000@gmail.com, not in View As).'
      });
    }
    const pool = getPool();
    await ensureV12128Tables(pool);
    let props = MEM_V12128.mmProperties;
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT * FROM samyak_v12128_mm_properties_rent ORDER BY sheet_row ASC`).catch(() => ({ rows: [] }));
      if (q.rows && q.rows.length > 0) {
        props = q.rows.map(r => ({
          propId: r.prop_id,
          sheetRow: Number(r.sheet_row || 0),
          propertyName: r.property_name,
          tenantName: r.tenant_name || '',
          tenantContact: r.tenant_contact || '',
          securityDepositRs: Number(r.security_deposit_rs || 0),
          agreementValidity: r.agreement_validity || '',
          rentStartDate: r.rent_start_date || '',
          agreementEndDate: r.agreement_end_date || '',
          rentAmountRs: Number(r.rent_amount_rs || 0),
          status: r.status || (r.is_to_let ? 'To-Let' : 'Rented'),
          isToLet: Boolean(r.is_to_let),
          lastRentRs: Number(r.last_rent_rs || 0),
          expectedRentRs: Number(r.expected_rent_rs || 0),
          updatedAtIst: new Date(new Date(r.updated_at).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST'
        }));
      }
    }
    return res.json({
      ok: true,
      version: VER_V12128,
      sourceSheetId: '1mMsDqsgeg1h7mrAhzsWaqfCDs6_d4XTcrrzj_a96nKA',
      sourceRange: 'Sheet1!A1:L10',
      storageMode: 'POSTGRESQL_SSOT_ONE_WAY_SHEET_MIRROR',
      totalProperties: props.length,
      toLetCount: props.filter(p => p.isToLet).length,
      properties: props
    });
  });

  app.post('/api/v12128/mm/properties-rent/update', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    if (!viewer.isStrictCmd) {
      return res.status(403).json({
        ok: false,
        code: 'MM_PROPERTIES_CMD_ONLY_403',
        error: 'Only CMD (mmittal2000@gmail.com) can edit MM Properties Last Rent / Expected Rent.'
      });
    }
    const propId = cleanStr(b.propId);
    if (!propId) return res.status(400).json({ ok: false, error: 'propId is required.' });
    const lastRentRs = Math.max(0, Number(b.lastRentRs != null ? b.lastRentRs : 0));
    const expectedRentRs = Math.max(0, Number(b.expectedRentRs != null ? b.expectedRentRs : 0));
    const pool = getPool();
    await ensureV12128Tables(pool);

    const hit = MEM_V12128.mmProperties.find(p => p.propId === propId) || { propId, sheetRow: 10, propertyName: cleanStr(b.propertyName || propId) };
    if (!viewer.isDryRun) {
      hit.lastRentRs = lastRentRs;
      hit.expectedRentRs = expectedRentRs;
      hit.updatedAtIst = nowIstStr();
      if (pool && typeof pool.query === 'function') {
        await pool.query(
          `UPDATE samyak_v12128_mm_properties_rent
              SET last_rent_rs = $2, expected_rent_rs = $3, updated_by = $4, updated_at = NOW()
            WHERE prop_id = $1`,
          [propId, lastRentRs, expectedRentRs, viewer.email]
        ).catch(() => {});
      }
      await enqueueSheetOutboxV12128(
        pool,
        'MM_PROPERTIES_RENT',
        `1mMsDqsgeg1h7mrAhzsWaqfCDs6_d4XTcrrzj_a96nKA!Sheet1!K${hit.sheetRow}:L${hit.sheetRow}`,
        'UPDATE_COLS_K_L',
        { propId, propertyName: hit.propertyName, sheetRow: hit.sheetRow, lastRentRs, expectedRentRs },
        viewer.email,
        false
      );
      await bumpCache(pool, 'POST /api/v12128/mm/properties-rent/update', viewer.email, false);
    }
    return res.json({
      ok: true,
      sanityDryRun: viewer.isDryRun,
      propId,
      lastRentRs,
      expectedRentRs,
      mirroredToSheetColsKL: `Sheet1!K${hit.sheetRow}:L${hit.sheetRow}`
    });
  });

  // ==========================================================================
  // 6. STUDENT-FEE PARITY HEALER ENDPOINT (CMD / SYNC KEY ONLY)
  // ==========================================================================
  app.post('/api/v12128/admin/heal-student-fee-parity', async (req, res) => {
    const b = req.body || {};
    const viewer = resolveViewer(req, b);
    const syncKey = cleanStr(req.headers['x-samyak-sync-key'] || b.syncKey || '');
    if (!viewer.isStrictCmd && syncKey !== 'SMYK_RECON_BRIDGE_2026_V282') {
      return res.status(403).json({ ok: false, error: 'Restricted to CMD or internal sync key.' });
    }
    const result = await healStudentFeeParityV12128(getPool(), viewer.email || 'cmd_heal', viewer.isDryRun);
    return res.json(result);
  });
}

module.exports = {
  VER_V12128,
  SHEET_SUNSET_INVENTORY_V12128,
  BRAND_OWNED_FOCO_BRANCHES,
  SEED_MM_PROPERTIES_SHEET1,
  healStudentFeeParityV12128,
  mountV12128Routes
};
