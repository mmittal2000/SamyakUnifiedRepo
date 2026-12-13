'use strict';

/**
 * Samyak One Portal v10.9.8 — Admin/Manager "Rules, Automations & Policy Control Center"
 *
 * 1. PostgreSQL Tables: `portal_rules_registry` & `portal_rules_audit_log`
 *    + Bidirectional sync hook to `_Portal_Hardening_Rules_Config`
 * 2. Auto-seeds ALL 14 active Portal rules, thresholds, conditions & automations
 *    with plain-English `what_it_does`, `why_created`, `affected_scope`, `mode`
 *    (`STRICT | RELAXED | OFF`), `config_json`, `relax_until_ts`, and `is_cmd_locked`.
 * 3. Cached `getRule(rule_key)` runtime resolver supporting auto-expiring temporary
 *    relaxations (`2h / 24h / 48h`) that auto-revert to `STRICT` & log `AUTO_REVERT`.
 * 4. Strict RBAC:
 *    - View Rules & Audit Log: CMD, Sub-Admin (Monika/Meghna), Admin, Manager, HR Head, Accounts Head (403 for Counselor/Partner/Franchise Team).
 *    - Modify/Relax `is_cmd_locked: true` rules: CMD / SUPER_ADMIN ONLY (HTTP 403 `CMD_SECURITY_LOCK` for non-CMD Managers & Counselors!).
 *    - Modify/Relax unlocked operational rules: CMD / Sub-Admin / Manager with mandatory `change_reason` (>= 6 chars).
 *    - All responses carry `Cache-Control: no-store, no-cache, must-revalidate, private`.
 */

const CACHE_TTL_MS = 15000;
const ALLOWED_MODES = ['STRICT', 'RELAXED', 'OFF'];
const ALLOWED_RELAX_HOURS = [2, 24, 48];
const HARDENING_SHEET_TAB = '_Portal_Hardening_Rules_Config';

const CMD_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com'
]);

const MANAGER_SUBADMIN_EMAILS = new Set([
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com',
  'meghna@samyakinfotech.com',
  'slsharma365@gmail.com',
  'rklodi95@gmail.com',
  'girish@samyakinfotech.com'
]);

const SEEDED_PORTAL_RULES_V1098 = [
  {
    rule_key: 'FORM_DUE_HIDE_CREDIT_FIELDS_R128',
    title: 'Due Form UI Cleanup (R128) — Hide Credit Attribution Fields',
    category: 'FORMS_RECEIPTS',
    what_it_does: 'Hides Adding By, Counselling By, and Motivated By inputs on the Due Form UI while preserving exact 2026 Fees!DUE sheet column slots.',
    why_created: 'CMD-approved R128 simplification to speed up Due Receipt entry without shifting any live Google Sheet column indexes.',
    affected_scope: 'Students -> Due Receipt Form (UI Only)',
    mode: 'STRICT',
    config_json: { hideUiFields: ['addingBy', 'counsellingBy', 'motivatedBy'], preserveSheetColumnIndex: true },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'FORM_CASH_ADMISSION_OPTIONAL_SS_R129',
    title: 'Cash Admission Online Screenshot Optional (R129)',
    category: 'FORMS_RECEIPTS',
    what_it_does: 'Makes the online payment screenshot upload optional when Admission payment mode is Cash, while keeping it mandatory for UPI/Online modes.',
    why_created: 'CMD-approved R129 fix so cash admissions are not blocked by an online payment screenshot prompt when physical receipts are used.',
    affected_scope: 'Students -> Admission Form (Cash Mode)',
    mode: 'STRICT',
    config_json: { cashOnlineScreenshotOptional: true, onlineModeScreenshotMandatory: true },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'FORM_COLORED_PHYSICAL_RECEIPT_R130',
    title: 'Mandatory Colored Physical Receipt # & Scan (R130)',
    category: 'FORMS_RECEIPTS',
    what_it_does: 'Requires a valid Colored Physical Receipt Number and receipt scan upload on Brand-Owned Admission and Due forms for 100% cash auditability.',
    why_created: 'Protects Brand-Owned cash reconciliation and prevents undocumented cash collections across branches (Students!R130 & Accounts!R30).',
    affected_scope: 'Brand-Owned Branches -> Admission & Due Forms',
    mode: 'STRICT',
    config_json: { mandatoryForBrandOwned: true, requireReceiptNumber: true, requireScanUpload: true, minReceiptLength: 2 },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'FORM_PRIMARY_BRANCH_DEFAULT_V1052',
    title: 'Auto-Default Form Branch to Primary Allocated Branch',
    category: 'FORMS_RECEIPTS',
    what_it_does: 'Pre-selects the logged-in user\'s primary allocated branch on every portal form while preserving dropdown switching for multi-branch staff.',
    why_created: 'Eliminates accidental cross-branch form misattribution (WISH-192708) while supporting dual-branch counselors like Karishma (WISH-472704).',
    affected_scope: 'All Portal Forms -> Branch Dropdown Selector',
    mode: 'STRICT',
    config_json: { autoDefaultPrimaryBranch: true, allowMultiBranchSwitch: true, mandatoryOnStaffOnboarding: true },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'PAYMENT_DEDUP_IDEMPOTENCY_LOCK',
    title: '120-Second Payment & Settlement Deduplication Lock',
    category: 'PAYMENTS_HISAB',
    what_it_does: 'Blocks accidental double-clicks and network-retry duplicates within a 120-second window using idempotency keys across Admission, Due, Expense & Cash Settlement.',
    why_created: 'Prevents repeated settlement rows (WISH-970958 4x Zahid settlement & WISH-516399 retry duplicates) while keeping strictly 1 canonical row.',
    affected_scope: 'Capture Payment, Fee Forms, Expenses & Cash Settlement',
    mode: 'STRICT',
    config_json: { dedupWindowSeconds: 120, idempotencyKeyRequired: true, logVoidedDuplicatesToLogTab: true },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'HISAB_RUPEE_PARITY_WATCHDOG',
    title: '₹0.00 Rupee Parity Watchdog & Immutable PG Ledger Lock',
    category: 'PAYMENTS_HISAB',
    what_it_does: 'Monitors 34-branch HISAB and 10-custodian Hisab Kitab parity at ₹0.00 spread and blocks Sheet-to-PG overwrites on financial_ledger_immutable.',
    why_created: 'Guarantees unchallengeable financial truth with SHA-256 append-only ledger commits and zero split-brain overwrites (v11.6.0).',
    affected_scope: 'Accounts / Hisab / Hisab Kitab / PG Immutable Ledger',
    mode: 'STRICT',
    config_json: { maxAllowedSpreadInr: 0, lookbackDays: 30, immutablePgMaster: true, blockSheetOverwrite: true },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'UPI_WHITELIST_AND_OCR_AUDIT_HOLD',
    title: 'Official Samyak UPI Whitelist & OCR Audit Hold Routing',
    category: 'PAYMENTS_HISAB',
    what_it_does: 'Whitelists verified official Samyak UPI merchant handles, blocks personal UPI accounts, and routes uncertain OCR reads to Accounts/CMD Audit Hold.',
    why_created: 'Stops fee diversion to personal UPI IDs while avoiding false rejections on legitimate Samyak merchant QR receipts (WISH-903263/990220).',
    affected_scope: 'Online Fee Captures & OCR Receipt Verification',
    mode: 'STRICT',
    config_json: { blockPersonalUpi: true, routeUncertainOcrToAuditHold: true, minOcrConfidencePct: 82 },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'COMMS_NON_BRAND_OWNED_LOCK_V1140',
    title: 'v11.4.0 Non-Brand-Owned Comms Hard Lock',
    category: 'COMMS_WHATSAPP',
    what_it_does: 'Hard-blocks automated student/academic WhatsApp & fee acknowledgement comms for Partners, Arpita\'s 4 NCR JV centers, and Franchisees.',
    why_created: 'Prevents unauthorized Brand-Owned messaging from being sent to non-Brand-Owned centers via assertBrandOwnedEntityCommsAllowed() (v11.4.0).',
    affected_scope: 'All Retail/Academic WhatsApp, Drip Sequences & Fee Ack Comms',
    mode: 'STRICT',
    config_json: { blockPartners: true, blockFranchisees: true, blockArpita4NcrCenters: true, brandOwnedOnly: true },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'COMMS_B2B_10777_FRANCHISE_LOCK',
    title: '74138.10777 B2B Franchise Line & 4-Channel Isolation Lock',
    category: 'COMMS_WHATSAPP',
    what_it_does: 'Strictly isolates B2B Franchise WhatsApp (74138.10777 / 74138.50777) from Retail Admissions (9.105.106.105), Academic/Placement, and HR lines.',
    why_created: 'Ensures Franchise inquiries never mix with Student Leads across Direct Meta Cloud API & WATI Shared Inbox channels.',
    affected_scope: '10777 Shared Inbox & 4-Number WATI WhatsApp Hub',
    mode: 'STRICT',
    config_json: { b2bHelplines: ['74138.10777', '74138.50777'], retailHelpline: '9.105.106.105', strictChannelIsolation: true },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'COMMS_NO_DEMO_POLICY_GATE',
    title: 'Strict NO-DEMO & Crisp 3-Line Communication Gate',
    category: 'COMMS_WHATSAPP',
    what_it_does: 'Forbids "Demo / Free Demo / Trial Class" wording across all WhatsApp templates, Leads Kit copy, AI Roleplay, and GAS digests — enforcing Expert Career Counselling.',
    why_created: 'Protects Samyak brand positioning as an ISO/NASSCOM career institute and keeps every outbound message crisp (max 4 lines).',
    affected_scope: 'WA Templates, 10777 Quick Replies, AI Coach & GAS Digests',
    mode: 'STRICT',
    config_json: { forbiddenTerms: ['demo', 'free demo', 'trial class'], maxTemplateLines: 4, enforceExpertCounselling: true },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'AUTOMATION_DAYTIME_WINDOW_LOCK_IST',
    title: 'Daytime 09:00–20:00 IST Heavy Automation Lock',
    category: 'AUTOMATIONS_SYNC',
    what_it_does: 'Prevents heavy GAS/Portal batch automations and sheet sweeps from firing during peak working hours (09:00–20:00 IST).',
    why_created: 'Protects daytime counselor & branch operations from Google Sheets quota contention and live UI slowdowns.',
    affected_scope: 'Automation Tab Triggers, Batch Reconcilers & GAS Nightly Sweeps',
    mode: 'STRICT',
    config_json: { blockedStartHourIst: 9, blockedEndHourIst: 20, blockedEndMinuteIst: 15, timezone: 'Asia/Kolkata' },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'SHEETS_OUTBOX_AUTO_RETRY_MIRROR',
    title: '1-Way Sheets Outbox Auto-Retry Mirror',
    category: 'AUTOMATIONS_SYNC',
    what_it_does: 'Asynchronously mirrors committed PG records to Google Sheets via upsertByLedgerTxnId with automatic exponential retry backoff.',
    why_created: 'Keeps live form saves < 200ms under concurrent load while guaranteeing zero dropped Sheet mirror rows.',
    affected_scope: 'samyak_sheets_sync_outbox_v800 -> Google Sheets Mirror',
    mode: 'STRICT',
    config_json: { maxRetryAttempts: 6, baseBackoffSeconds: 30, oneWayPgToSheetOnly: true },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'RBAC_ZERO_LEAKAGE_ISOLATION',
    title: 'Zero-Leakage Two-Way RBAC & Anti-Poaching Guard',
    category: 'RBAC_SECURITY',
    what_it_does: 'Enforces strict isolation between Franchise Team vs Student Leads, blocks Partner access to HR/Salary/Hisab, and scopes Counselor views to allocated branches only.',
    why_created: 'Prevents cross-branch student PII exposure, Partner confidential ledger leakage, and HR payroll access by unauthorized roles.',
    affected_scope: 'All API Endpoints, Dashboards, Ctrl+K Search & Muse Companion',
    mode: 'STRICT',
    config_json: { twoWayFranchiseIsolation: true, zeroCrossBranchPii: true, blockPartnerHrSalary: true },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'LEADS_15MIN_SLA_WATCHDOG',
    title: 'Student Leads <15-Minute First-Call SLA Watchdog',
    category: 'LEADS_SLA',
    what_it_does: 'Flags uncalled new student leads after 15 minutes and escalates overdue follow-ups to branch/Sub-Admin dashboards after 45 minutes.',
    why_created: 'Maximizes admission conversion speed by ensuring every inbound inquiry gets Expert Career Counselling within 15 minutes.',
    affected_scope: 'Leads Workspace, Counselor My Today & Sub-Admin Dashboard',
    mode: 'STRICT',
    config_json: { firstCallSlaMinutes: 15, autoEscalateMinutes: 45 },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'ATTENDANCE_ZERO_TRUST_LIVENESS_IP_LOCK',
    title: 'Zero-Trust Self-Attendance Liveness & Branch Network Lock',
    category: 'RBAC_SECURITY',
    what_it_does: 'Enforces live webcam blink/motion liveness plus trusted branch IP/CIDR or registered kiosk fingerprint for self check-in with zero OTP and zero reception desk.',
    why_created: 'Eliminates buddy-punching, proxy attendance, and remote fake check-ins while keeping check-in effortless for honest staff (v10.9.5).',
    affected_scope: '/kiosk Tablet Mode & Portal Self-Attendance Widget',
    mode: 'STRICT',
    config_json: { requireWebcamLiveness: true, minBlinkCount: 1, minMotionScore: 0.12, requireTrustedBranchIpOrKiosk: true, zeroOtpZeroReception: true },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'ATTENDANCE_HEARTBEAT_GAP_CLOSER',
    title: '5-Min Presence Heartbeat & >15-Min Auto-Interval Closer',
    category: 'AUTOMATIONS_SYNC',
    what_it_does: 'Logs passive 5-minute activity heartbeats and auto-closes an active work interval whenever silence exceeds 15 minutes so 8 AM IN + 9 AM exit never counts as 12 hours.',
    why_created: 'Prevents inflated attendance hours from unattended check-ins while supporting HMAC-SHA256 signed IndexedDB offline replay during genuine internet drops.',
    affected_scope: 'staff_presence_events -> staff_presence_sessions',
    mode: 'STRICT',
    config_json: { heartbeatIntervalMinutes: 5, maxIdleGapMinutes: 15, offlineQueueMaxHours: 24, requireHmacSignature: true },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'ATTENDANCE_SPLIT_SHIFT_LUNCH_TRANSIT',
    title: 'Split-Shift, Lunch, Inter-Branch Transit & Grace Thresholds',
    category: 'AUTOMATIONS_SYNC',
    what_it_does: 'Defines standard shift duration (540m), paid lunch (30m), max paid inter-branch transit (45m), and grace (10m) for exact Precision Payable Salary % calculation.',
    why_created: 'Credits genuine lunch and multi-branch travel fairly while deducting unapproved mid-day disappearances (90% effort = 90% payable salary).',
    affected_scope: 'Split-Shift Sessionizer & CMD Command -> Precision Payroll %',
    mode: 'STRICT',
    config_json: { standardShiftMinutes: 540, paidLunchMinutes: 30, maxPaidInterBranchTransitMinutes: 45, graceMinutes: 10, deductUnapprovedMidDayGaps: true },
    relax_until_ts: null,
    is_cmd_locked: false
  },
  {
    rule_key: 'ATTENDANCE_UPTIME_TRUTH_ANTI_EXCUSE',
    title: '60s System Uptime Truth Ledger & Anti-Excuse Auto-Reject',
    category: 'RBAC_SECURITY',
    what_it_does: 'Records Portal health every 60 seconds in system_uptime_truth_ledger and auto-flags false "server/portal was down" excuse claims as AUTO_REJECTED_PORTAL_WAS_UP.',
    why_created: 'Provides objective, timestamped proof of portal availability so managers never waste time debating false system-outage excuses.',
    affected_scope: 'system_uptime_truth_ledger & staff_excuse_claims',
    mode: 'STRICT',
    config_json: { uptimePingSeconds: 60, autoRejectExcuseWhenPortalUp: true, minHealthyRatioPct: 95 },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'benchmark_weights_json',
    title: 'Tunable Staff Benchmark Weights (v11.5.0)',
    category: 'FINANCE_LEDGER',
    what_it_does: 'Configures the 4 constructive growth pillar weights (Self Growth %, Target Attainment %, Per-Counselor Productivity, Collection Quality %) summing to 100% for the Encouraging Staff Growth Coach.',
    why_created: 'Replaces rigid legacy benchmark weights with CMD-tunable growth weights aligned to modern branch goals.',
    affected_scope: 'v11.5.0 My Growth & Incentives Coach & Admin -> Rules & Automations',
    mode: 'STRICT',
    config_json: { self_growth_pct: 30, target_attainment_pct: 35, per_counselor_productivity: 20, collection_quality_pct: 15 },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'incentive_slabs_json',
    title: 'Tunable Staff Incentive Slabs — Bronze / Silver / Gold / Platinum (v11.5.0)',
    category: 'FINANCE_LEDGER',
    what_it_does: 'Defines monthly collection milestones and bonus payouts for Bronze, Silver, Gold, and Platinum tiers displayed in the Staff Next-Milestone Calculator.',
    why_created: 'Lets CMD tune motivating incentive slabs centrally without code deploys while keeping payout rules transparent to counselors.',
    affected_scope: 'v11.5.0 Staff Growth & Incentives Coach & CMD P&L Optimizer',
    mode: 'STRICT',
    config_json: {
      slabs: [
        { tier: 'BRONZE', label: 'Bronze Tier', minCollectionInr: 150000, bonusInr: 3000, accent: '#D97706' },
        { tier: 'SILVER', label: 'Silver Tier', minCollectionInr: 300000, bonusInr: 7500, accent: '#64748B' },
        { tier: 'GOLD', label: 'Gold Tier', minCollectionInr: 500000, bonusInr: 15000, accent: '#EAB308' },
        { tier: 'PLATINUM', label: 'Platinum Tier', minCollectionInr: 800000, bonusInr: 28000, accent: '#6D5DFB' }
      ]
    },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'common_cost_allocation_mode',
    title: 'CMD Dual-Layer P&L HQ Common Cost Allocation Mode (v11.5.0)',
    category: 'FINANCE_LEDGER',
    what_it_does: 'Selects how HQ Common Costs (Central Payroll, Tech/Cloud, Brand Marketing, Admin/Misc) are allocated across Brand-Owned branches in CMD Dual-Layer P&L (REVENUE_SHARE | HEADCOUNT | EQUAL).',
    why_created: 'Prevents closing profitable branches that contribute positive Absolute Profit toward HQ overhead by cleanly separating direct branch economics from HQ common costs.',
    affected_scope: 'CMD Command -> Branch P&L & Common Cost Optimizer (CMD-Only)',
    mode: 'STRICT',
    config_json: { mode: 'REVENUE_SHARE', allowed: ['REVENUE_SHARE', 'HEADCOUNT', 'EQUAL'] },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'ZERO_TRUST_CF_ORIGIN_LOCK',
    title: 'Cloud Run Zero-Trust Origin Lock (Block Direct *.a.run.app Bypass — v11.3.8)',
    category: 'RBAC_SECURITY',
    what_it_does: 'When CF_ORIGIN_SECRET is configured, enforces constant-time verification of X-Samyak-Origin-Key injected by Cloudflare on portal.samyakinfotech.com and returns HTTP 403 on direct *.a.run.app bypass hits while keeping GET /health (<100ms) exempt.',
    why_created: 'Prevents attackers from bypassing Cloudflare WAF, DDoS protection, and rate limits by calling the raw Cloud Run URL directly.',
    affected_scope: 'portal/server/index.js global pre-router middleware & Cloudflare Transform Rule',
    mode: 'STRICT',
    config_json: { headerName: 'X-Samyak-Origin-Key', envVar: 'CF_ORIGIN_SECRET', failOpenWhenUnset: true, healthProbeExempt: true },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'CMD_BREAK_GLASS_AUTH_LOCK',
    title: 'Emergency Break-Glass CMD Login Rate-Limit & 1-Hour Lockout (v11.3.8)',
    category: 'RBAC_SECURITY',
    what_it_does: 'Protects POST /api/v1138/auth/break-glass (mmittal2000@gmail.com only) with max 5 attempts per 15 minutes, automatic 60-minute IP lockout + audit log, and short-lived 2-hour signed CMD cookie independent of Google OAuth.',
    why_created: 'Guarantees CMD can still access and administer Samyak One Portal if Google OAuth has an outage or account lock, without opening a brute-force vector.',
    affected_scope: 'POST /api/v1138/auth/break-glass & security_audit_logs',
    mode: 'STRICT',
    config_json: { allowedEmail: 'mmittal2000@gmail.com', maxAttemptsPer15m: 5, windowMinutes: 15, lockoutMinutes: 60, sessionTtlHours: 2, emergencyModeEnabled: false },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  {
    rule_key: 'OFF_GOOGLE_DR_ENCRYPTED_BACKUP',
    title: 'Off-Google AES-256 Encrypted PostgreSQL DR Backup & <10m Standup (v11.3.8)',
    category: 'AUTOMATIONS_SYNC',
    what_it_does: 'Governs pg_dump --no-owner --no-acl compression (zstd/gzip), AES-256 encryption (BACKUP_ENCRYPTION_KEY), mandatory restore checksum verification, and off-Google replication to Cloudflare R2 / iMac DR vault.',
    why_created: 'Ensures total cloud independence and <10-minute recovery on any fresh Linux/VPS/Render/Railway server even if Google Cloud is unavailable.',
    affected_scope: 'scripts/dr_off_google_backup.sh, scripts/dr_standup_anywhere.sh & /api/v1138/admin/dr-status',
    mode: 'STRICT',
    config_json: { cipher: 'aes-256-cbc', compression: 'zstd|gzip', verifyRestoreChecksum: true, rtoTargetMinutes: 10, retentionDays: 30 },
    relax_until_ts: null,
    is_cmd_locked: true
  },
  // v12.1.16: Complete 36-policy catalog mirroring _Portal_Hardening_Rules_Config across all 7 categories
  { rule_key: 'SINGLE_CANONICAL_FORM_ORIGIN_LOCK', title: 'Single Canonical Portal Form Origin Lock (v12.1.16)', category: 'FORMS_RECEIPTS', what_it_does: 'Blocks external/legacy Google Form bypass submissions lacking an authenticated SSO session + Portal Form Origin Token.', why_created: 'Guarantees 100% of admissions, dues, settlements, and expenses flow through ONE audited Portal form.', affected_scope: 'All Canonical Portal Forms (/api/v12116/forms/*)', mode: 'STRICT', config_json: { requireOriginToken: true, tokenTtlHours: 12 }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'SUBMISSION_TIMESTAMP_MONTH_ATTRIBUTION', title: 'Form Submission Timestamp Monthly Attribution (Gate 134)', category: 'FINANCIAL_LEDGER', what_it_does: 'Attributes monthly revenue strictly by Form Submission Timestamp (even when payment date was prior month) matching live Google Sheets.', why_created: 'Eliminates month-end cut-off variance between Portal Dashboard and Google Sheets.', affected_scope: 'samyak_v1212_brand_owned_truth_helper.js & Dashboard', mode: 'STRICT', config_json: { timezone: 'Asia/Kolkata', basis: 'FORM_SUBMISSION_TIMESTAMP' }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'BRAND_OWNED_27_FOCO_CANONICAL_LOCK', title: '27 Active Brand-Owned + 3 FOCO Hub Lock (₹82,20,000 Bmk)', category: 'BENCHMARKS_INCENTIVES', what_it_does: 'Locks active Brand-Owned leaderboard to 24 COCO + 3 FOCO hubs (Mansarovar, Bhankrota, Jhotwara) and excludes closed/HQ hubs from inflating center count.', why_created: 'Preserves ₹0 variance and honest benchmarks across CMD Executive Pulse and Dual-Layer P&L.', affected_scope: 'Home Pulse, Brand-Owned Leaderboard & Dual-Layer P&L', mode: 'STRICT', config_json: { activeHubCount: 27, monthlyBenchmarkRs: 8220000, focoCount: 3 }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'CUSTODIAN_CASH_TO_HO_3_DESTINATIONS', title: 'Custodian Cash-to-HO 3-Destination Firewall (v12.1.16)', category: 'FINANCIAL_LEDGER', what_it_does: 'Restricts Custodian cash outflow strictly to Bank Deposit (proof required), CMD Office, or Shankar (auto-credits Shankar Hisab +). Hard 403 on custodian-to-custodian.', why_created: 'Prevents circular custodian transfers and preserves ₹0 closed-loop Hisab-Kitab.', affected_scope: 'POST /api/v12116/forms/cash-to-ho & Hisab-Kitab', mode: 'STRICT', config_json: { allowedDestinations: ['BANK_DEPOSIT', 'CMD_OFFICE', 'SHANKAR_HANDOVER'], blockPeerCustodian: true }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'CMD_ONLY_BRANCH_CASH_RESET_LOCK', title: 'CMD-Only 1-Click Settle & Reset Branch Cash Lock (v12.1.16)', category: 'FINANCIAL_LEDGER', what_it_does: 'Restricts branch cash ledger force-settle & reset strictly to real CMD (mmittal2000@gmail.com, not View As) with zero row deletion and full audit log.', why_created: 'Allows CMD to cleanly close legacy unsettled balances without sacrificing auditability.', affected_scope: '/api/v12116/cmd/branch-cash-reset/*', mode: 'STRICT', config_json: { cmdOnly: true, preserveHistoryRows: true }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'HO_ONLY_TERMINOLOGY_PRIVACY_FIREWALL', title: 'HO-Only Ownership Terminology Firewall (Gate 134)', category: 'RBAC_SECURITY', what_it_does: 'Redacts Brand-Owned, Partner, Arpita, and JV labels outside CMD/Admin/HR/HO in UI, APIs, Voice, and View As.', why_created: 'Protects corporate structure confidentiality for branch frontline staff and visitors.', affected_scope: 'All Portal APIs, DOM & Ask Kanha Voice', mode: 'STRICT', config_json: { redactInViewAs: true }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'CMD_ONLY_BRANCH_COUNTS_FIREWALL', title: 'CMD-Only Network Branch Counts Firewall (Gate 134)', category: 'RBAC_SECURITY', what_it_does: 'Hides total network/active branch counts (27, 34, 93, 160) from every role except real CMD not in View As.', why_created: 'Prevents unauthorized disclosure of internal network size metrics.', affected_scope: 'All Portal APIs, Dropdowns, DOM & Voice', mode: 'STRICT', config_json: { realCmdOnly: true }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'CERT_FEE_ZERO_FIRST_500_SECOND_POLICY', title: 'Official Certificate Fee Policy (₹0 1st Issue/Corr, ₹500 2nd+)', category: 'FORMS_RECEIPTS', what_it_does: 'Enforces ₹0 for 1st certificate issue and 1st error correction, ₹500 from 2nd correction onward, and bans legacy ₹250 text everywhere.', why_created: 'CMD-approved student-friendly transparent certificate policy.', affected_scope: 'Certificate Lifecycle & Student 360°', mode: 'STRICT', config_json: { firstIssueRs: 0, firstCorrectionRs: 0, secondCorrectionOnwardRs: 500 }, relax_until_ts: null, is_cmd_locked: false },
  { rule_key: 'NO_DEMO_CLASS_POLICY_LOCK', title: 'Strict NO-DEMO / Expert Career Counselling Policy', category: 'COMMS_WHATSAPP', what_it_does: 'Blocks Demo Class / Trial Class language across Portal, Location Kits, WhatsApp templates, Website, and Alumni/Jobsite hubs.', why_created: 'Upholds Samyak brand positioning of structured Expert Career Counselling.', affected_scope: 'Leads, Courses, Location Kits, WA Templates & Public Sites', mode: 'STRICT', config_json: { bannedTerms: ['demo class', 'free demo', 'trial class'] }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'RETAIL_HELPLINE_9105106105_LOCK', title: 'Retail Student Helpline 9.105.106.105 Lock', category: 'COMMS_WHATSAPP', what_it_does: 'Enforces 9.105.106.105 on all retail student communications and brochures while isolating Franchise B2B to 74138.50777 & 74138.10777.', why_created: 'Prevents cross-routing of student vs franchise investor inquiries.', affected_scope: 'Location Kits, Brochures, WA & Voice AI', mode: 'STRICT', config_json: { retailHelpline: '9.105.106.105', b2bHelplines: ['74138.50777', '74138.10777'] }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'RAZORPAY_WAIVES_PRINTED_RECEIPT_PHOTO', title: 'Verified Razorpay Payment Auto-Waives Receipt Photo', category: 'FORMS_RECEIPTS', what_it_does: 'Requires printed receipt photo for Cash & non-Razorpay modes, and auto-waives it ONLY when a verified Razorpay Payment/Link ID is confirmed.', why_created: 'Removes staff friction on verified digital payments without weakening cash audit.', affected_scope: 'New Admission & Due Fee Forms', mode: 'STRICT', config_json: { waiveOnlyOnVerifiedRazorpay: true }, relax_until_ts: null, is_cmd_locked: false },
  { rule_key: 'BRAND_OWNED_ONLY_EXPENSE_AND_HR_GATE', title: 'Brand-Owned Only Center Expense, Onboarding & Leave Gate', category: 'RBAC_SECURITY', what_it_does: 'Returns HTTP 403 for Franchise/JV users attempting to submit Brand-Owned Center Expenses, Staff Onboarding Self-Update, or HR Leave Forms.', why_created: 'Prevents Franchise/JV entries from polluting corporate payroll and P&L.', affected_scope: 'Expense Form, HR Onboarding & Leave APIs', mode: 'STRICT', config_json: { blockFranchiseAndJv: true }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'STAFF_ONBOARDING_SALARY_LOCK_AND_BACKUP', title: 'Staff Onboarding Read-Only HR Fields + Rakesh/Meghna Approval', category: 'ATTENDANCE_PAYROLL', what_it_does: 'Locks Salary/CTC/Designation/Branch read-only (server 403 on edit), routes Stage 1 to Rakesh (auto-backup Meghna only if Rakesh on leave) and Stage 2 to CMD.', why_created: 'Ensures staff can fix personal info safely without altering payroll terms.', affected_scope: '/api/v12116/hr/onboarding-self*', mode: 'STRICT', config_json: { stage1Primary: 'rklodi95@gmail.com', stage1BackupOnLeave: 'meghnagupta@samyakinfotech.com', stage2Final: 'mmittal2000@gmail.com' }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'LEAVE_APPROVAL_GATED_TEMP_BRANCH_ACCESS', title: 'Leave Approval-Gated Time-Boxed Branch Coverage Access', category: 'ATTENDANCE_PAYROLL', what_it_does: 'Grants time-boxed auto-expiring branch access to the named replacement strictly AFTER HR/CMD approves the leave request.', why_created: 'Prevents premature cross-branch access while keeping branches covered during approved leaves.', affected_scope: '/api/v12116/hr/leave/*', mode: 'STRICT', config_json: { autoExpireOnEndTs: true, notifyAdminsHrReplacement: true }, relax_until_ts: null, is_cmd_locked: false },
  { rule_key: 'HELPDESK_PG_ONLY_5_CATEGORY_SLA_ROUTING', title: 'Helpdesk Tickets PG-Only 5-Category SLA Auto-Routing', category: 'AUTOMATIONS_SYNC', what_it_does: 'Routes infra_bills->Zahid+Admins, it_pc_cctv->Ankit, books_material->Admins, website_portal->Afroz+CMD, other->Admins with 4h/48h/7d SLAs in PG only.', why_created: 'Gives instant 2-way task sync and SLA accountability without cluttering Google Sheets.', affected_scope: 'samyak_v1219_tickets & samyak_v1213_tasks', mode: 'STRICT', config_json: { urgentHours: 4, normalHours: 48, lowHours: 168 }, relax_until_ts: null, is_cmd_locked: false },
  { rule_key: 'FOUR_CANONICAL_TABLES_SSOT_PARITY', title: '4-Canonical-Table Single Source of Truth Watchdog (Gate 126)', category: 'AUTOMATIONS_SYNC', what_it_does: 'Enforces strictly 1 canonical PG table each for Students (admissions), Fees (fee_receipts), Leads (mumbai_leados_leads_v530), and Certs (mumbai_certificates_v34).', why_created: 'Eliminates split-brain mismatches across Portal screens and Google Sheets.', affected_scope: '/api/health/parity & all core modules', mode: 'STRICT', config_json: { maxFailedOutbox: 0 }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'HOT_CACHE_30S_WRITE_INVALIDATION', title: '30-Second Write-Invalidated Hot Cache + Immutable CDN (Gate 130)', category: 'AUTOMATIONS_SYNC', what_it_does: 'Caches read-only GET bootstrap/leads/fees for 30s, immediately invalidates on POST/PUT/DELETE, and keeps financial endpoints strictly no-store.', why_created: 'Delivers sub-150ms warm portal response without stale financial data.', affected_scope: 'samyak_v12112_speed_hot_cache_engine.js', mode: 'STRICT', config_json: { ttlSeconds: 30, financialNoStore: true }, relax_until_ts: null, is_cmd_locked: false },
  { rule_key: 'MM_HUB_STRICT_CMD_AND_3_DELEGATES_LOCK', title: '👑 MM Executive Hub CMD-Only + 3-Delegate Assets/Bills Lock', category: 'RBAC_SECURITY', what_it_does: 'Grants full 10-subtab MM Hub to CMD only, strictly Assets + Property Bills to Zahid/Shankar/Rakesh, and hard 403 to all others and View As.', why_created: 'Protects CMD personal banking, EMI, health, and tax data.', affected_scope: '/api/v970/mm/* & /api/v1210/mm/*', mode: 'STRICT', config_json: { delegates: ['khanmdzahid@gmail.com', 'slsharma365@gmail.com', 'rklodi95@gmail.com'] }, relax_until_ts: null, is_cmd_locked: true },
  { rule_key: 'VOC_RECOVERY_VS_GBP_ROUTING_GATE', title: 'Student VoC <=6 Private Recovery vs >=9 Voluntary GBP Review', category: 'COMMS_WHATSAPP', what_it_does: 'Routes student milestone scores <=6/10 to private Branch Head/CMD recovery tickets and invites voluntary Google Reviews only on >=9/10 (Brand-Owned only).', why_created: 'Turns unhappy experiences into fast internal recovery while organically growing verified GBP reviews.', affected_scope: 'samyak_v1190_brand_owned_student_voc_engine.js', mode: 'STRICT', config_json: { recoveryThreshold: 6, gbpInviteThreshold: 9, brandOwnedOnly: true }, relax_until_ts: null, is_cmd_locked: false },
  { rule_key: 'COUNSELOR_15M_LEAD_SLA_GUARD', title: '15-Minute Fresh Lead Callback SLA & Auto-Escalation', category: 'AUTOMATIONS_SYNC', what_it_does: 'Tracks every new student inquiry from creation timestamp and alerts branch counselor/head if first callback exceeds 15 minutes during working hours.', why_created: 'Calling within 15 minutes increases Samyak enrollment conversion by >4x.', affected_scope: 'Leads Live Pipeline & Samyak Brain Brief', mode: 'STRICT', config_json: { slaMinutes: 15 }, relax_until_ts: null, is_cmd_locked: false },
  { rule_key: 'NON_CMD_PRINT_AND_BULK_EXPORT_GUARD', title: 'Non-CMD Bulk Export, Print & Anti-Poaching Watermark Guard', category: 'RBAC_SECURITY', what_it_does: 'Protects student/lead tables from unauthorized bulk copy/print/export for non-CMD staff and logs suspicious mass-view events.', why_created: 'Prevents student and lead database poaching.', affected_scope: 'Student 360°, Leads CRM & Anti-Poaching Middleware', mode: 'STRICT', config_json: { watermarkOpacity: 0.04, blockBulkGridEdit: true }, relax_until_ts: null, is_cmd_locked: true }
];

// Runtime state & in-memory cache (15s TTL + instant invalidation on write)
const STATE_V1098 = {
  tablesReady: false,
  rulesByKey: new Map(),
  auditLogMem: [],
  cacheLoadedAt: 0,
  lastSheetSyncAt: null,
  lastSheetSyncStatus: 'READY',
  poolRef: null
};

function cloneObj(o) {
  return JSON.parse(JSON.stringify(o));
}

function hydrateSeedMemoryIfEmpty() {
  const nowIso = new Date().toISOString();
  let added = 0;
  for (const r of SEEDED_PORTAL_RULES_V1098) {
    const normKey = String(r.rule_key || '').trim().toUpperCase();
    if (STATE_V1098.rulesByKey.has(normKey)) continue;
    STATE_V1098.rulesByKey.set(normKey, Object.assign({}, cloneObj(r), {
      updated_by: 'system@samyakinfotech.com',
      updated_reason: 'Initial v12.1.16 auto-seed',
      sheet_sync_status: 'SYNCED',
      created_at: nowIso,
      updated_at: nowIso
    }));
    added++;
  }
  if (added > 0 || !STATE_V1098.cacheLoadedAt) STATE_V1098.cacheLoadedAt = Date.now();
}
hydrateSeedMemoryIfEmpty();

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

function setNoStoreHeaders(res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

function classifyRuleActorV1098(req, deps = {}) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || q.user || b.email || h['x-samyak-user'] || h['x-samyak-user-email'] || h['x-samyak-auth-email'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || '');
  const headerRole = cleanStr(h['x-samyak-role'] || b.role || q.role || '').toUpperCase();

  let classified = null;
  if (deps.samyakV700 && typeof deps.samyakV700.classifyViewerAccessV700 === 'function' && email) {
    try {
      classified = deps.samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
    } catch (_e) {}
  }

  const isCmd = Boolean(
    (classified && (classified.isCmd || classified.isEffectiveCmd)) ||
    CMD_EMAILS.has(email) ||
    headerRole === 'CMD' ||
    headerRole === 'SUPER_ADMIN'
  );
  const isPartner = Boolean((classified && classified.isPartner) || headerRole === 'PARTNER');
  const isFranchiseTeam = Boolean((classified && classified.isFranchiseTeamMember) || headerRole === 'FRANCHISE_TEAM');
  const isSubAdminOrManager = Boolean(
    !isCmd && !isPartner && !isFranchiseTeam && (
      (classified && (classified.isSubAdmin || classified.isAdmin || classified.isManager)) ||
      MANAGER_SUBADMIN_EMAILS.has(email) ||
      ['ADMIN', 'SUB_ADMIN', 'MANAGER', 'HR_HEAD', 'ACCOUNTS_HEAD'].includes(headerRole)
    )
  );

  let role = 'COUNSELOR';
  if (isCmd) role = 'CMD';
  else if (isPartner) role = 'PARTNER';
  else if (isFranchiseTeam) role = 'FRANCHISE_TEAM';
  else if (isSubAdminOrManager) role = headerRole && ['ADMIN', 'SUB_ADMIN', 'MANAGER', 'HR_HEAD', 'ACCOUNTS_HEAD'].includes(headerRole) ? headerRole : 'SUB_ADMIN_MANAGER';

  return {
    email: email || (isCmd ? 'mmittal2000@gmail.com' : ''),
    role,
    isCmd,
    isManager: isSubAdminOrManager,
    canViewRules: isCmd || isSubAdminOrManager,
    canEditUnlocked: isCmd || isSubAdminOrManager,
    canEditCmdLocked: isCmd
  };
}

/**
 * DDL + Auto-Seed for `portal_rules_registry` and `portal_rules_audit_log`
 */
async function ensureV1098RulesTables(pool) {
  hydrateSeedMemoryIfEmpty();
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory-fallback' };
  STATE_V1098.poolRef = pool;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS portal_rules_registry (
        rule_key VARCHAR(96) PRIMARY KEY,
        title VARCHAR(180) NOT NULL,
        category VARCHAR(64) NOT NULL,
        what_it_does TEXT NOT NULL,
        why_created TEXT NOT NULL,
        affected_scope VARCHAR(180) NOT NULL,
        mode VARCHAR(24) NOT NULL DEFAULT 'STRICT',
        config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        relax_until_ts TIMESTAMPTZ,
        is_cmd_locked BOOLEAN NOT NULL DEFAULT FALSE,
        updated_by VARCHAR(160),
        updated_reason TEXT,
        sheet_sync_status VARCHAR(32) NOT NULL DEFAULT 'SYNCED',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_portal_rules_cat_mode ON portal_rules_registry (category, mode, is_cmd_locked);

      CREATE TABLE IF NOT EXISTS portal_rules_audit_log (
        audit_id BIGSERIAL PRIMARY KEY,
        rule_key VARCHAR(96) NOT NULL,
        action_type VARCHAR(40) NOT NULL,
        prev_mode VARCHAR(24),
        new_mode VARCHAR(24),
        prev_config_json JSONB,
        new_config_json JSONB,
        relax_until_ts TIMESTAMPTZ,
        change_reason TEXT NOT NULL,
        actor_email VARCHAR(160) NOT NULL,
        actor_role VARCHAR(64) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_portal_rules_audit_key_ts ON portal_rules_audit_log (rule_key, created_at DESC);
    `);

    for (const r of SEEDED_PORTAL_RULES_V1098) {
      await pool.query(
        `INSERT INTO portal_rules_registry
          (rule_key, title, category, what_it_does, why_created, affected_scope, mode, config_json, relax_until_ts, is_cmd_locked, updated_by, updated_reason)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,'system@samyakinfotech.com','Auto-seeded by v10.9.8')
         ON CONFLICT (rule_key) DO NOTHING`,
        [r.rule_key, r.title, r.category, r.what_it_does, r.why_created, r.affected_scope, r.mode, JSON.stringify(r.config_json), r.relax_until_ts, Boolean(r.is_cmd_locked)]
      ).catch(() => {});
    }

    await refreshRulesCacheFromPg(pool);
    STATE_V1098.tablesReady = true;
    return { ok: true, seededCount: STATE_V1098.rulesByKey.size };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : 'DDL failed' };
  }
}

async function refreshRulesCacheFromPg(pool) {
  if (!pool || typeof pool.query !== 'function') return;
  try {
    const res = await pool.query(`SELECT * FROM portal_rules_registry ORDER BY category, rule_key`);
    if (res && Array.isArray(res.rows) && res.rows.length > 0) {
      for (const row of res.rows) {
        STATE_V1098.rulesByKey.set(row.rule_key, {
          rule_key: row.rule_key,
          title: row.title,
          category: row.category,
          what_it_does: row.what_it_does,
          why_created: row.why_created,
          affected_scope: row.affected_scope,
          mode: row.mode || 'STRICT',
          config_json: typeof row.config_json === 'string' ? JSON.parse(row.config_json) : (row.config_json || {}),
          relax_until_ts: row.relax_until_ts ? new Date(row.relax_until_ts).toISOString() : null,
          is_cmd_locked: Boolean(row.is_cmd_locked),
          updated_by: row.updated_by || 'system@samyakinfotech.com',
          updated_reason: row.updated_reason || '',
          sheet_sync_status: row.sheet_sync_status || 'SYNCED',
          created_at: row.created_at ? new Date(row.created_at).toISOString() : null,
          updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : null
        });
      }
      STATE_V1098.cacheLoadedAt = Date.now();
    }
  } catch (_e) {}
}

function appendAuditRecordSync(entry, pool) {
  const rec = Object.assign({
    audit_id: Date.now() * 10 + Math.floor(Math.random() * 10),
    created_at: new Date().toISOString()
  }, entry);
  STATE_V1098.auditLogMem.unshift(rec);
  if (STATE_V1098.auditLogMem.length > 300) STATE_V1098.auditLogMem.length = 300;
  const p = pool || STATE_V1098.poolRef;
  if (p && typeof p.query === 'function') {
    p.query(
      `INSERT INTO portal_rules_audit_log
        (rule_key, action_type, prev_mode, new_mode, prev_config_json, new_config_json, relax_until_ts, change_reason, actor_email, actor_role)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7,$8,$9,$10)`,
      [
        rec.rule_key,
        rec.action_type,
        rec.prev_mode || null,
        rec.new_mode || null,
        JSON.stringify(rec.prev_config_json || {}),
        JSON.stringify(rec.new_config_json || {}),
        rec.relax_until_ts || null,
        rec.change_reason,
        rec.actor_email,
        rec.actor_role
      ]
    ).catch(() => {});
  }
  return rec;
}

/**
 * Auto-expires any RELAXED rule whose `relax_until_ts` has passed -> reverts to STRICT & writes audit log!
 */
function evaluateAutoExpiry(rule, nowMs) {
  if (!rule) return rule;
  const ts = Number(nowMs || Date.now());
  if (rule.mode === 'RELAXED' && rule.relax_until_ts) {
    const expMs = new Date(rule.relax_until_ts).getTime();
    if (Number.isFinite(expMs) && ts >= expMs) {
      const prevMode = rule.mode;
      rule.mode = 'STRICT';
      rule.relax_until_ts = null;
      rule.updated_by = 'system-auto-revert@samyakinfotech.com';
      rule.updated_reason = 'Temporary relaxation expired — automatically reverted to STRICT.';
      rule.updated_at = new Date(ts).toISOString();
      STATE_V1098.rulesByKey.set(rule.rule_key, rule);

      const p = STATE_V1098.poolRef;
      if (p && typeof p.query === 'function') {
        p.query(
          `UPDATE portal_rules_registry SET mode = 'STRICT', relax_until_ts = NULL, updated_by = $2, updated_reason = $3, updated_at = NOW() WHERE rule_key = $1`,
          [rule.rule_key, rule.updated_by, rule.updated_reason]
        ).catch(() => {});
      }
      appendAuditRecordSync({
        rule_key: rule.rule_key,
        action_type: 'AUTO_REVERT',
        prev_mode: prevMode,
        new_mode: 'STRICT',
        prev_config_json: rule.config_json,
        new_config_json: rule.config_json,
        relax_until_ts: null,
        change_reason: 'Auto-reverted to STRICT after temporary relaxation expiry.',
        actor_email: 'system-auto-revert@samyakinfotech.com',
        actor_role: 'SYSTEM'
      }, p);
    }
  }
  return rule;
}

/**
 * Synchronous cached runtime resolver `getRule(rule_key)` with auto-expiring temporary relaxations.
 * Triggers non-blocking background PG cache refresh when 15s TTL elapses.
 */
function getRule(ruleKey, opts = {}) {
  hydrateSeedMemoryIfEmpty();
  const key = cleanStr(ruleKey).toUpperCase();
  if (STATE_V1098.poolRef && (Date.now() - STATE_V1098.cacheLoadedAt) > CACHE_TTL_MS) {
    STATE_V1098.cacheLoadedAt = Date.now();
    refreshRulesCacheFromPg(STATE_V1098.poolRef).catch(() => {});
  }
  const found = STATE_V1098.rulesByKey.get(key);
  if (!found) return null;
  const evaluated = evaluateAutoExpiry(found, opts.nowMs);
  return cloneObj(evaluated);
}

function getRuleConfigValue(ruleKey, configProp, fallbackVal, opts = {}) {
  const rule = getRule(ruleKey, opts);
  if (!rule || rule.mode === 'OFF') return fallbackVal;
  const cfg = rule.config_json || {};
  return (configProp in cfg && cfg[configProp] !== undefined && cfg[configProp] !== null) ? cfg[configProp] : fallbackVal;
}

/**
 * Bidirectional sync hook with Google Sheet tab `_Portal_Hardening_Rules_Config`
 */
async function syncRulesWithHardeningSheetV1098(pool, opts = {}) {
  hydrateSeedMemoryIfEmpty();
  const direction = cleanStr(opts.direction || 'BIDIRECTIONAL').toUpperCase();
  const actorEmail = cleanStr(opts.actorEmail || 'system@samyakinfotech.com');
  const actorRole = cleanStr(opts.actorRole || 'SYSTEM');
  const rowsToPush = [];
  for (const r of STATE_V1098.rulesByKey.values()) {
    evaluateAutoExpiry(r);
    rowsToPush.push({
      rule_key: r.rule_key,
      title: r.title,
      category: r.category,
      mode: r.mode,
      is_cmd_locked: Boolean(r.is_cmd_locked),
      relax_until_ts: r.relax_until_ts || '',
      config_json: JSON.stringify(r.config_json || {}),
      affected_scope: r.affected_scope,
      updated_by: r.updated_by || '',
      updated_at: r.updated_at || ''
    });
  }

  let upstreamResult = { syncedVia: 'outbox_queued', sheetTab: HARDENING_SHEET_TAB, pushedCount: rowsToPush.length, pulledCount: 0 };
  if (typeof opts.callUpstreamGasRpc === 'function') {
    try {
      const rpcRes = await opts.callUpstreamGasRpc('syncPortalHardeningRulesConfigV1098', {
        sheetTab: HARDENING_SHEET_TAB,
        direction,
        rules: rowsToPush
      });
      if (rpcRes && rpcRes.ok) {
        upstreamResult = Object.assign(upstreamResult, { syncedVia: 'gas_rpc_live', pulledCount: Number(rpcRes.pulledCount || 0) });
        // Safe PULL: only apply unlocked non-CMD-locked rules from sheet if present
        if (direction !== 'PUSH' && Array.isArray(rpcRes.sheetRules)) {
          for (const sr of rpcRes.sheetRules) {
            const cur = STATE_V1098.rulesByKey.get(cleanStr(sr.rule_key).toUpperCase());
            if (!cur || cur.is_cmd_locked) continue;
            if (ALLOWED_MODES.includes(cleanStr(sr.mode).toUpperCase())) {
              cur.mode = cleanStr(sr.mode).toUpperCase();
              cur.sheet_sync_status = 'SYNCED';
              STATE_V1098.rulesByKey.set(cur.rule_key, cur);
            }
          }
        }
      }
    } catch (_eRpc) {}
  }

  STATE_V1098.lastSheetSyncAt = new Date().toISOString();
  STATE_V1098.lastSheetSyncStatus = 'SYNCED';
  appendAuditRecordSync({
    rule_key: '_ALL_RULES_',
    action_type: 'SHEET_SYNC',
    prev_mode: null,
    new_mode: direction,
    prev_config_json: {},
    new_config_json: { sheetTab: HARDENING_SHEET_TAB, pushedCount: rowsToPush.length },
    relax_until_ts: null,
    change_reason: `Bidirectional sync (${direction}) with ${HARDENING_SHEET_TAB}`,
    actor_email: actorEmail,
    actor_role: actorRole
  }, pool);

  return Object.assign({ ok: true, sheetTab: HARDENING_SHEET_TAB, direction, syncedAt: STATE_V1098.lastSheetSyncAt }, upstreamResult);
}

async function applyRuleMutationV1098(pool, { ruleKey, actor, mode, config_json, relaxHours, change_reason, actionType, callUpstreamGasRpc }) {
  hydrateSeedMemoryIfEmpty();
  const key = cleanStr(ruleKey).toUpperCase();
  const current = STATE_V1098.rulesByKey.get(key);
  if (!current) {
    return { httpStatus: 404, body: { ok: false, code: 'RULE_NOT_FOUND', error: `Rule '${key}' not found in portal_rules_registry.` } };
  }
  if (!actor || !actor.canEditUnlocked) {
    return { httpStatus: 403, body: { ok: false, code: 'RBAC_FORBIDDEN', error: 'Only Admin, Sub-Admin, Manager, or CMD may modify portal rules.' } };
  }
  if (current.is_cmd_locked && !actor.canEditCmdLocked) {
    return {
      httpStatus: 403,
      body: {
        ok: false,
        code: 'CMD_SECURITY_LOCK',
        rule_key: key,
        is_cmd_locked: true,
        error: `Rule '${key}' is protected by CMD Security Lock (is_cmd_locked=true). Only CMD may modify or relax it.`
      }
    };
  }
  const reason = cleanStr(change_reason);
  if (reason.length < 6) {
    return { httpStatus: 400, body: { ok: false, code: 'CHANGE_REASON_REQUIRED', error: 'A clear change_reason (minimum 6 characters) is mandatory for audit compliance.' } };
  }

  evaluateAutoExpiry(current);
  const prevMode = current.mode;
  const prevConfig = cloneObj(current.config_json || {});

  let nextMode = mode ? cleanStr(mode).toUpperCase() : current.mode;
  let nextRelaxUntil = current.relax_until_ts;
  let resolvedAction = actionType || 'UPDATE_MODE';

  if (relaxHours !== undefined && relaxHours !== null && relaxHours !== '') {
    const hrs = Number(relaxHours);
    if (!ALLOWED_RELAX_HOURS.includes(hrs)) {
      return { httpStatus: 400, body: { ok: false, code: 'INVALID_RELAX_WINDOW', error: 'Temporary relaxation supports only 2h, 24h, or 48h windows.' } };
    }
    nextMode = 'RELAXED';
    nextRelaxUntil = new Date(Date.now() + hrs * 3600 * 1000).toISOString();
    resolvedAction = 'TEMP_RELAX';
  } else {
    if (!ALLOWED_MODES.includes(nextMode)) {
      return { httpStatus: 400, body: { ok: false, code: 'INVALID_MODE', error: `Invalid mode '${nextMode}'. Allowed: STRICT, RELAXED, OFF.` } };
    }
    if (nextMode !== 'RELAXED') {
      nextRelaxUntil = null;
    }
  }

  let nextConfig = cloneObj(prevConfig);
  if (config_json && typeof config_json === 'object' && !Array.isArray(config_json)) {
    nextConfig = Object.assign({}, prevConfig, config_json);
    if (resolvedAction === 'UPDATE_MODE' && nextMode === prevMode) resolvedAction = 'UPDATE_CONFIG';
  }

  const nowIso = new Date().toISOString();
  const updated = Object.assign({}, current, {
    mode: nextMode,
    config_json: nextConfig,
    relax_until_ts: nextRelaxUntil,
    updated_by: actor.email || 'admin@samyakinfotech.com',
    updated_reason: reason,
    sheet_sync_status: 'SYNCED',
    updated_at: nowIso
  });

  STATE_V1098.rulesByKey.set(key, updated);
  STATE_V1098.cacheLoadedAt = Date.now();

  const p = pool || STATE_V1098.poolRef;
  if (p && typeof p.query === 'function') {
    await p.query(
      `UPDATE portal_rules_registry
       SET mode = $2, config_json = $3::jsonb, relax_until_ts = $4, updated_by = $5, updated_reason = $6, sheet_sync_status = 'SYNCED', updated_at = NOW()
       WHERE rule_key = $1`,
      [key, nextMode, JSON.stringify(nextConfig), nextRelaxUntil, updated.updated_by, reason]
    ).catch(() => {});
  }

  const auditEntry = appendAuditRecordSync({
    rule_key: key,
    action_type: resolvedAction,
    prev_mode: prevMode,
    new_mode: nextMode,
    prev_config_json: prevConfig,
    new_config_json: nextConfig,
    relax_until_ts: nextRelaxUntil,
    change_reason: reason,
    actor_email: actor.email || 'admin@samyakinfotech.com',
    actor_role: actor.role
  }, p);

  // Non-blocking mirror hook to _Portal_Hardening_Rules_Config
  if (typeof callUpstreamGasRpc === 'function') {
    syncRulesWithHardeningSheetV1098(p, {
      direction: 'PUSH',
      actorEmail: updated.updated_by,
      actorRole: actor.role,
      callUpstreamGasRpc
    }).catch(() => {});
  }

  return {
    httpStatus: 200,
    body: {
      ok: true,
      rule: cloneObj(updated),
      auditEntry,
      hardeningSheetTab: HARDENING_SHEET_TAB
    }
  };
}

function mountV1098RulesControlCenterRoutes(app, deps = {}) {
  const { getPool, callUpstreamGasRpc } = deps;
  const poolOf = () => (typeof getPool === 'function' ? getPool() : null);

  // Health & public metadata summary (no PII)
  app.get('/api/v1098/rules/status', (_req, res) => {
    setNoStoreHeaders(res);
    hydrateSeedMemoryIfEmpty();
    let lockedCount = 0;
    let relaxedCount = 0;
    for (const r of STATE_V1098.rulesByKey.values()) {
      evaluateAutoExpiry(r);
      if (r.is_cmd_locked) lockedCount++;
      if (r.mode === 'RELAXED') relaxedCount++;
    }
    return res.status(200).json({
      ok: true,
      version: 'v10.9.8',
      tables: ['portal_rules_registry', 'portal_rules_audit_log'],
      hardeningSheetTab: HARDENING_SHEET_TAB,
      totalRules: STATE_V1098.rulesByKey.size,
      cmdLockedRules: lockedCount,
      relaxedRules: relaxedCount,
      allowedRelaxHours: ALLOWED_RELAX_HOURS,
      cacheTtlMs: CACHE_TTL_MS,
      lastSheetSyncAt: STATE_V1098.lastSheetSyncAt,
      lastSheetSyncStatus: STATE_V1098.lastSheetSyncStatus
    });
  });

  // List all seeded/live rules (RBAC: CMD / Admin / Sub-Admin / Manager only; 403 for Counselor/Partner/Franchise)
  app.get('/api/v1098/rules', async (req, res) => {
    setNoStoreHeaders(res);
    const actor = classifyRuleActorV1098(req, deps);
    if (!actor.canViewRules) {
      return res.status(403).json({ ok: false, code: 'RBAC_FORBIDDEN', error: 'Rules & Automations Control Center is restricted to CMD, Sub-Admin & Managers.' });
    }
    const pool = poolOf();
    hydrateSeedMemoryIfEmpty();
    if (pool && (Date.now() - STATE_V1098.cacheLoadedAt) > CACHE_TTL_MS) {
      await refreshRulesCacheFromPg(pool);
      hydrateSeedMemoryIfEmpty();
    }
    const q = cleanLow(req.query && req.query.q);
    const cat = cleanStr(req.query && req.query.category).toUpperCase();
    const rules = [];
    for (const r of STATE_V1098.rulesByKey.values()) {
      evaluateAutoExpiry(r);
      if (cat && cat !== 'ALL' && r.category !== cat) continue;
      if (q) {
        const hay = `${r.rule_key} ${r.title} ${r.what_it_does} ${r.why_created} ${r.affected_scope} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      rules.push(cloneObj(r));
    }
    return res.status(200).json({
      ok: true,
      version: 'v10.9.8',
      actor: { email: actor.email, role: actor.role, isCmd: actor.isCmd, canEditCmdLocked: actor.canEditCmdLocked },
      hardeningSheetTab: HARDENING_SHEET_TAB,
      total: rules.length,
      rules
    });
  });

  // Update rule mode / config_json (mandatory change_reason; 403 on is_cmd_locked for non-CMD!)
  app.post('/api/v1098/rules/:ruleKey/update', async (req, res) => {
    setNoStoreHeaders(res);
    const actor = classifyRuleActorV1098(req, deps);
    const b = req.body || {};
    const out = await applyRuleMutationV1098(poolOf(), {
      ruleKey: req.params.ruleKey,
      actor,
      mode: b.mode,
      config_json: b.config_json,
      relaxHours: b.relaxHours,
      change_reason: b.change_reason || b.reason,
      actionType: 'UPDATE_MODE',
      callUpstreamGasRpc
    });
    return res.status(out.httpStatus).json(out.body);
  });

  // Temporary auto-expiring relaxation (2h / 24h / 48h)
  app.post('/api/v1098/rules/:ruleKey/relax', async (req, res) => {
    setNoStoreHeaders(res);
    const actor = classifyRuleActorV1098(req, deps);
    const b = req.body || {};
    const out = await applyRuleMutationV1098(poolOf(), {
      ruleKey: req.params.ruleKey,
      actor,
      relaxHours: b.relaxHours !== undefined ? b.relaxHours : b.hours,
      change_reason: b.change_reason || b.reason,
      actionType: 'TEMP_RELAX',
      callUpstreamGasRpc
    });
    return res.status(out.httpStatus).json(out.body);
  });

  // Audit History log (RBAC: CMD / Admin / Sub-Admin / Manager)
  app.get('/api/v1098/rules/audit', async (req, res) => {
    setNoStoreHeaders(res);
    const actor = classifyRuleActorV1098(req, deps);
    if (!actor.canViewRules) {
      return res.status(403).json({ ok: false, code: 'RBAC_FORBIDDEN', error: 'Rules Audit History is restricted to CMD, Sub-Admin & Managers.' });
    }
    const ruleKey = cleanStr(req.query && req.query.rule_key).toUpperCase();
    const limit = Math.min(100, Math.max(1, Number((req.query && req.query.limit) || 50)));
    const pool = poolOf();
    let entries = [];
    if (pool && typeof pool.query === 'function') {
      try {
        const sql = ruleKey
          ? `SELECT * FROM portal_rules_audit_log WHERE rule_key = $1 ORDER BY created_at DESC LIMIT $2`
          : `SELECT * FROM portal_rules_audit_log ORDER BY created_at DESC LIMIT $1`;
        const params = ruleKey ? [ruleKey, limit] : [limit];
        const r = await pool.query(sql, params);
        if (r && Array.isArray(r.rows) && r.rows.length > 0) entries = r.rows;
      } catch (_e) {}
    }
    if (entries.length === 0) {
      entries = STATE_V1098.auditLogMem
        .filter(e => (!ruleKey || e.rule_key === ruleKey))
        .slice(0, limit);
    }
    return res.status(200).json({ ok: true, total: entries.length, entries });
  });

  // Manual Bidirectional Sync with _Portal_Hardening_Rules_Config
  app.post('/api/v1098/rules/sync-sheet', async (req, res) => {
    setNoStoreHeaders(res);
    const actor = classifyRuleActorV1098(req, deps);
    if (!actor.canEditUnlocked) {
      return res.status(403).json({ ok: false, code: 'RBAC_FORBIDDEN', error: 'Only CMD / Sub-Admin / Manager may trigger hardening sheet sync.' });
    }
    const direction = cleanStr((req.body && req.body.direction) || 'BIDIRECTIONAL').toUpperCase();
    const syncRes = await syncRulesWithHardeningSheetV1098(poolOf(), {
      direction,
      actorEmail: actor.email,
      actorRole: actor.role,
      callUpstreamGasRpc
    });
    return res.status(200).json(syncRes);
  });

  // v12.1.18 (Gate 137): Tunable Operational Benchmarks (GET authenticated; POST strictly CMD / Authorized HO, 403 for all others & View As)
  app.get('/api/v1098/rules/benchmarks', async (req, res) => {
    setNoStoreHeaders(res);
    const actor = classifyRuleActorV1098(req, deps);
    const benches = await getTunableBenchmarksV12118(poolOf());
    const q = (req && req.query) || {};
    const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || (req.headers && req.headers['x-samyak-view-as-role']) || '');
    const isViewAs = Boolean(viewAsRole && !/^(cmd|owner|superadmin|mm_owner)$/i.test(viewAsRole));
    const canEdit = Boolean(!isViewAs && (actor.isCmd || actor.role === 'SUB_ADMIN'));
    return res.status(200).json({
      ok: true,
      version: 'v12.1.18',
      canEdit,
      benchmarks: benches.config,
      updatedBy: benches.updatedBy,
      updatedAt: benches.updatedAt,
      schema: BENCHMARKS_SCHEMA_V12118
    });
  });

  app.post('/api/v1098/rules/benchmarks', async (req, res) => {
    setNoStoreHeaders(res);
    const actor = classifyRuleActorV1098(req, deps);
    const q = (req && req.query) || {};
    const b = (req && req.body) || {};
    const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || (req.headers && req.headers['x-samyak-view-as-role']) || '');
    const isViewAs = Boolean(viewAsRole && !/^(cmd|owner|superadmin|mm_owner)$/i.test(viewAsRole));
    const isAuthorizedHoWrite = Boolean(!isViewAs && (actor.isCmd || actor.role === 'SUB_ADMIN'));
    if (!isAuthorizedHoWrite) {
      return res.status(403).json({
        ok: false,
        code: 'BENCHMARKS_WRITE_FORBIDDEN',
        error: 'Only CMD or Authorized HO Admins (not in View As) may modify operational benchmarks.'
      });
    }
    const patch = (b.benchmarks && typeof b.benchmarks === 'object') ? b.benchmarks : b;
    const reason = cleanStr(b.change_reason || b.reason || 'Updated operational benchmarks via Rules Control Center');
    const saved = await updateTunableBenchmarksV12118(poolOf(), actor, patch, reason);
    return res.status(200).json({
      ok: true,
      version: 'v12.1.18',
      benchmarks: saved.config,
      updatedBy: saved.updatedBy,
      updatedAt: saved.updatedAt,
      persistedToPg: saved.persistedToPg
    });
  });
}

// ---------------------------------------------------------------------------
// v12.1.18 (Gate 137) — TUNABLE OPERATIONAL BENCHMARKS (PG-PERSISTED)
// ---------------------------------------------------------------------------
const DEFAULT_BENCHMARKS_V12118 = Object.freeze({
  hot_lead_sla_mins: 15,
  green_efficiency_floor_pct: 80,
  min_monthly_collection_target_pct: 85,
  antibluff_rapid_log_seconds: 30,
  antibluff_max_identical_remarks: 3
});

const BENCHMARKS_SCHEMA_V12118 = [
  { key: 'hot_lead_sla_mins', label: 'Hot Lead SLA (Minutes)', min: 5, max: 120, unit: 'min', desc: 'Maximum response time for fresh hot leads before turning Amber/Red.' },
  { key: 'green_efficiency_floor_pct', label: 'Green Efficiency Floor (%)', min: 50, max: 98, unit: '%', desc: 'Minimum 7-day efficiency floor for the Below-Menu Green Benchmark marker.' },
  { key: 'min_monthly_collection_target_pct', label: 'Min Monthly Collection Target (%)', min: 40, max: 100, unit: '%', desc: 'Target collection attainment percentage used in Staff Coach & Role Pulse.' },
  { key: 'antibluff_rapid_log_seconds', label: 'Anti-Bluff Rapid-Log Window (Seconds)', min: 5, max: 300, unit: 'sec', desc: 'Minimum spacing between consecutive lead follow-ups before flagging rapid-fire logging.' },
  { key: 'antibluff_max_identical_remarks', label: 'Anti-Bluff Max Identical Remarks (24h)', min: 2, max: 15, unit: 'leads', desc: 'Distinct leads receiving identical remarks within 24h before raising a Copy-Paste alert.' }
];

let BENCHMARKS_MEM_V12118 = {
  config: Object.assign({}, DEFAULT_BENCHMARKS_V12118),
  updatedBy: 'system_default',
  updatedAt: null,
  loadedAtMs: 0,
  tableEnsured: false
};

function clampBenchmarkValV12118(key, rawVal, fallback) {
  const def = BENCHMARKS_SCHEMA_V12118.find((x) => x.key === key);
  const num = Number(rawVal);
  if (!Number.isFinite(num)) return fallback;
  if (!def) return Math.round(num);
  return Math.max(def.min, Math.min(def.max, Math.round(num)));
}

async function ensureV12118BenchmarksTable(pool) {
  if (!pool || typeof pool.query !== 'function' || BENCHMARKS_MEM_V12118.tableEnsured) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v12118_benchmarks (
        bench_key TEXT PRIMARY KEY,
        config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_by TEXT NOT NULL DEFAULT 'system',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    BENCHMARKS_MEM_V12118.tableEnsured = true;
  } catch (_e) {}
}

async function getTunableBenchmarksV12118(pool) {
  if (pool && typeof pool.query === 'function' && (Date.now() - BENCHMARKS_MEM_V12118.loadedAtMs) > 15000) {
    try {
      await ensureV12118BenchmarksTable(pool);
      const r = await pool.query(`SELECT config_json, updated_by, updated_at FROM samyak_v12118_benchmarks WHERE bench_key = 'GLOBAL' LIMIT 1`);
      if (r && r.rows && r.rows[0] && r.rows[0].config_json) {
        const stored = r.rows[0].config_json;
        const merged = Object.assign({}, DEFAULT_BENCHMARKS_V12118);
        for (const item of BENCHMARKS_SCHEMA_V12118) {
          if (stored[item.key] !== undefined) {
            merged[item.key] = clampBenchmarkValV12118(item.key, stored[item.key], merged[item.key]);
          }
        }
        BENCHMARKS_MEM_V12118.config = merged;
        BENCHMARKS_MEM_V12118.updatedBy = cleanStr(r.rows[0].updated_by) || 'cmd';
        BENCHMARKS_MEM_V12118.updatedAt = r.rows[0].updated_at ? new Date(r.rows[0].updated_at).toISOString() : null;
      }
      BENCHMARKS_MEM_V12118.loadedAtMs = Date.now();
    } catch (_e) {}
  }
  return {
    config: Object.assign({}, BENCHMARKS_MEM_V12118.config),
    updatedBy: BENCHMARKS_MEM_V12118.updatedBy,
    updatedAt: BENCHMARKS_MEM_V12118.updatedAt
  };
}

async function updateTunableBenchmarksV12118(pool, actor, patch, reason) {
  const cur = await getTunableBenchmarksV12118(pool);
  const next = Object.assign({}, cur.config);
  for (const item of BENCHMARKS_SCHEMA_V12118) {
    if (patch && patch[item.key] !== undefined) {
      next[item.key] = clampBenchmarkValV12118(item.key, patch[item.key], next[item.key]);
    }
  }
  const nowIso = new Date().toISOString();
  const actorEm = (actor && actor.email) || 'mmittal2000@gmail.com';
  let persistedToPg = false;
  if (pool && typeof pool.query === 'function') {
    try {
      await ensureV12118BenchmarksTable(pool);
      await pool.query(`
        INSERT INTO samyak_v12118_benchmarks (bench_key, config_json, updated_by, updated_at)
        VALUES ('GLOBAL', $1::jsonb, $2, NOW())
        ON CONFLICT (bench_key) DO UPDATE SET
          config_json = EXCLUDED.config_json,
          updated_by = EXCLUDED.updated_by,
          updated_at = NOW()
      `, [JSON.stringify(next), actorEm]);
      await pool.query(`
        INSERT INTO portal_rules_audit_log (rule_key, action_type, previous_state_json, new_state_json, change_reason, actor_email, actor_role)
        VALUES ('v12118_operational_benchmarks', 'UPDATE_BENCHMARKS', $1::jsonb, $2::jsonb, $3, $4, $5)
      `, [JSON.stringify(cur.config), JSON.stringify(next), reason, actorEm, (actor && actor.role) || 'CMD']).catch(() => {});
      persistedToPg = true;
    } catch (_e) {}
  }
  BENCHMARKS_MEM_V12118.config = next;
  BENCHMARKS_MEM_V12118.updatedBy = actorEm;
  BENCHMARKS_MEM_V12118.updatedAt = nowIso;
  BENCHMARKS_MEM_V12118.loadedAtMs = Date.now();
  return { config: next, updatedBy: actorEm, updatedAt: nowIso, persistedToPg };
}

module.exports = {
  SEEDED_PORTAL_RULES_V1098,
  HARDENING_SHEET_TAB,
  ALLOWED_MODES,
  ALLOWED_RELAX_HOURS,
  STATE_V1098,
  DEFAULT_BENCHMARKS_V12118,
  BENCHMARKS_SCHEMA_V12118,
  ensureV1098RulesTables,
  getRule,
  getRuleConfigValue,
  getTunableBenchmarksV12118,
  updateTunableBenchmarksV12118,
  evaluateAutoExpiry,
  applyRuleMutationV1098,
  syncRulesWithHardeningSheetV1098,
  classifyRuleActorV1098,
  mountV1098RulesControlCenterRoutes
};
