'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — RELEASE v12.1.30
 * Partner Support 360° Intelligence, Meeting Scheduler, Pre-Meeting Intake Form,
 * MediaRecorder + Gemini AI Transcripts, Editable Persistent MOMs (PG SSOT),
 * Automated Monthly Royalty Calculator (7% / 11% Day-3 11:59:59 PM IST / 15%),
 * `/api/v854/franchise-leads/pg-page` Alias & Hard >= 8 KB Upload Guard.
 * ============================================================================
 */

const crypto = require('crypto');

const CMD_EMAILS = new Set([
  'mmittal2000@gmail.com', 'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com', 'cmd@samyakinfotech.com',
  'vault.admin@samyakinfotech.com', 'vault.admin@samyakportal.com'
]);
const ADMIN_EMAILS = new Set([
  'monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'smilewithmahk@gmail.com',
  'meghnagupta@samyakinfotech.com', 'meghna@samyakinfotech.com', 'meghna.samyak@gmail.com'
]);
const PARTNER_SUPPORT_TEAM_EMAILS = new Set([
  'priyankajoshi.samyak@gmail.com', 'priyanka@samyakinfotech.com', 'priyanka.joshi@samyakinfotech.com', 'pkg70431@gmail.com', 'jpriyanka8561@gmail.com',
  'ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com',
  'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com',
  'slsharma365@gmail.com', 'sham9549813971@gmail.com', 'ajitsingh7023@gmail.com'
]);

const ACCOUNTS_RAZORPAY_EDITOR_EMAILS = new Set([
  'slsharma365@gmail.com', 'shankar@samyakinfotech.com', 'accounts@samyakinfotech.com',
  'sham9549813971@gmail.com', 'ajitsingh7023@gmail.com'
]);

const DEFAULT_RAZORPAY_SETTINGS_V12130 = Object.freeze({
  razorpay_pay_url: 'https://rzp.io/l/Samyak',
  razorpay_pay_label: 'Pay',
  razorpay_pay_enabled: true,
  entity: 'Samyak IT Solutions Pvt Ltd'
});

// v12.1.64: retired — the 7.5% category is read from the Partner Master status, never guessed from a branch name.
const TIER_7_BRANCH_TOKENS = [];
const MIN_UPLOAD_BYTES_V12130 = 8192;
const MIN_UPLOAD_ERR_MSG_V12130 = 'Please attach a clear photo/scan (>= 8 KB)';

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
/** v12.1.78: every exact key of a partner centre (its code, name, canonical + Branch Master aliases) — lower-case and
 *  alphanumeric-only — so Partner 360 / royalty gross never match by area or city alone. */
function branchScopeKeysV12178(meta) {
  const id = require('./samyak_v12178_branch_identity');
  const keys = new Set();
  for (const v of [meta && meta.branchName, meta && meta.branchCode]) {
    const low = cleanLow(v);
    if (low) keys.add(low);
    for (const k of id.branchKeysV12178(v)) keys.add(k);
  }
  const list = Array.from(keys).filter(Boolean);
  return { keys: list, normKeys: Array.from(new Set(list.map((k) => k.replace(/[^a-z0-9]+/g, '')).filter(Boolean))) };
}
function numVal(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function nowIstDate() {
  return new Date(Date.now() + 19800000);
}
function nowIstStr() {
  return nowIstDate().toISOString().replace('T', ' ').slice(0, 19) + ' IST';
}
function curMonthYmIst() {
  return nowIstDate().toISOString().slice(0, 7);
}
function prevMonthYmIst(refYm) {
  const ym = /^\d{4}-\d{2}$/.test(cleanStr(refYm)) ? cleanStr(refYm) : curMonthYmIst();
  const [y, m] = ym.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 2, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
}
function nextMonthFirstUtcMsForIst(billingYm) {
  const [y, m] = String(billingYm).split('-').map(Number);
  // 1st of next month 00:00:00 IST = UTC minus 5h30m
  return Date.UTC(y, m, 1, 0, 0, 0) - 19800000;
}

/**
 * Exact Day-3 Midnight IST Royalty Tier Calculator:
 *  - 7% for 7%-tier partners
 *  - 11% strictly if paid on or before Day 3, 23:59:59 IST (11:59:59 PM IST, 1st-3rd of new month)
 *  - 15% automatically from Day 4, 00:00:00 IST onward if unpaid
 *  - Net Royalty Base = Gross Revenue (NEW + DUE) - Approved R9 Govt/3rd-Party Exam Fees
 *  - Total Payable = Royalty + 18% GST + ₹354 SIM
 */
/** v12.1.64: CMD-only per-Partner royalty override (samyak_v12164_royalty_overrides), or null. */
async function royaltyOverrideV12164(pool, branchCode) {
  if (!pool || typeof pool.query !== 'function' || !branchCode) return null;
  const r = await pool.query(`SELECT slab_category, custom_full_rate_pct, custom_early_rate_pct FROM samyak_v12164_royalty_overrides WHERE LOWER(branch_code) = LOWER($1)`, [branchCode]).catch(() => ({ rows: [] }));
  return r.rows[0] || null;
}

function computeAutoRoyaltyV12130({
  billingYm,
  grossRevenueRs,
  r9ExamDeductionsRs = 0,
  isTier7Partner = false,
  paidAtIso = null,
  nowMs = Date.now(),
  royaltyOverride = null,
  isArrear = false
}) {
  const ym = /^\d{4}-\d{2}$/.test(cleanStr(billingYm)) ? cleanStr(billingYm) : prevMonthYmIst();
  const [y, m] = ym.split('-').map(Number);
  // Next month (due month)
  const nextDt = new Date(Date.UTC(y, m, 1));
  const dueY = nextDt.getUTCFullYear();
  const dueM = nextDt.getUTCMonth() + 1;
  const dueMonthLabel = `${dueY}-${String(dueM).padStart(2, '0')}`;

  // Exact IST cutoff: Day 3, 23:59:59.999 IST of due month
  // Day 4 00:00:00.000 IST in UTC epoch ms:
  const day4MidnightUtcMs = Date.UTC(dueY, dueM - 1, 4, 0, 0, 0, 0) - 19800000;
  const day3CutoffUtcMs = day4MidnightUtcMs - 1; // Day 3 23:59:59.999 IST
  const day3CutoffIstStr = `${dueY}-${String(dueM).padStart(2, '0')}-03 23:59:59 IST`;
  const day4EscalationIstStr = `${dueY}-${String(dueM).padStart(2, '0')}-04 00:00:00 IST`;

  const evalMs = paidAtIso ? new Date(paidAtIso).getTime() : nowMs;
  const isPaid = Boolean(paidAtIso && Number.isFinite(new Date(paidAtIso).getTime()));
  const paidBeforeDay3Midnight = evalMs <= day3CutoffUtcMs;

  // v12.1.64: rates, penalties and the net base come from the Dec-2026 royalty engine (15% category: 11% by Day 3 for the
  // current month only, 15% from Day 4, +10% a month unpaid; 7.5% category: flat 7.5%, +10% a week for 4 weeks then
  // +10% a month). The 7.5% category is read from the Partner Master status (never from the branch name).
  const v12164 = require('./samyak_v12164_royalty_engine').computeRoyaltyV12164({
    month: ym, grossCollectionsRs: grossRevenueRs, deductions: { otherPassThroughPaidRs: r9ExamDeductionsRs },
    partnerStatus: isTier7Partner ? 'Active 7.5%' : 'Active 15%', override: royaltyOverride || null, paidAtIso, nowMs, isArrear: Boolean(isArrear)
  });
  const ratePct = v12164.ratePct;
  const tierCode = v12164.category === 'LITE_7_5' ? (v12164.penaltyRs ? 'LITE_7_5_PCT_LATE' : 'LITE_7_5_PCT')
    : (v12164.onTime && !isArrear ? (isPaid ? 'PAID_ON_TIME_11_PCT' : 'WINDOW_OPEN_11_PCT') : (isPaid ? 'PAID_LATE_15_PCT' : 'ESCALATED_15_PCT'));
  const tierLabel = v12164.category === 'LITE_7_5'
    ? `7.5% category${v12164.penaltyRs ? ` + late penalty (${v12164.penaltyRule})` : ''}`
    : (v12164.onTime && !isArrear ? (isPaid ? '11% — paid by the 3rd' : '11% — pay by the 3rd, 11:59:59 PM') : `15%${v12164.penaltyRs ? ` + late penalty (${v12164.penaltyRule})` : ''}`);
  const gross = v12164.grossCollectionsRs;
  const r9Ded = v12164.deductionsRs;
  const netBaseRs = v12164.netBaseRs;
  const royaltyBaseRs = v12164.royaltyRs;
  const penaltyRs = v12164.penaltyRs;
  const gstRs = v12164.gstRs;
  const simChargesRs = v12164.simRs;
  const totalPayableRs = v12164.totalPayableRs;

  const msRemaining = Math.max(0, day3CutoffUtcMs - nowMs);
  const hoursRemaining = Math.floor(msRemaining / 3600000);
  const minsRemaining = Math.floor((msRemaining % 3600000) / 60000);

  return {
    billingYm: ym,
    dueMonthYm: dueMonthLabel,
    grossRevenueRs: gross,
    r9ExamDeductionsRs: r9Ded,
    netRoyaltyBaseRs: netBaseRs,
    ratePct,
    tierCode,
    tierLabel,
    royaltyAmountRs: royaltyBaseRs,
    latePenaltyRs: penaltyRs,
    gst18Rs: gstRs,
    simChargesRs,
    totalPayableRs,
    isTier7Partner: Boolean(isTier7Partner),
    isPaid,
    paidAtIso: isPaid ? paidAtIso : null,
    day3CutoffIst: day3CutoffIstStr,
    day4EscalationIst: day4EscalationIstStr,
    isPastDay3Cutoff: nowMs > day3CutoffUtcMs,
    countdownText: isPaid
      ? `Paid on ${new Date(new Date(paidAtIso).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 19)} IST`
      : (nowMs <= day3CutoffUtcMs
        ? `${hoursRemaining}h ${minsRemaining}m left for 11% rate (before ${day3CutoffIstStr})`
        : `Past Day-3 cutoff (${day3CutoffIstStr}) — 15% active since ${day4EscalationIstStr}`),
    formulaBreakdown: `₹${gross.toLocaleString('en-IN')} Gross - ₹${r9Ded.toLocaleString('en-IN')} R9 Exam Fees = ₹${netBaseRs.toLocaleString('en-IN')} Net Base × ${ratePct}% (₹${royaltyBaseRs.toLocaleString('en-IN')})${penaltyRs ? ` + late penalty ₹${penaltyRs.toLocaleString('en-IN')}` : ''} + 18% GST (₹${gstRs.toLocaleString('en-IN')}) + ₹${simChargesRs} SIM = ₹${totalPayableRs.toLocaleString('en-IN')}`
  };
}

function validateMinImageBytesV12130(b64OrBuf, minBytes = MIN_UPLOAD_BYTES_V12130) {
  let byteLength = 0;
  if (Buffer.isBuffer(b64OrBuf)) {
    byteLength = b64OrBuf.length;
  } else {
    const raw = String(b64OrBuf || '').replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
    if (!raw) return { ok: false, byteLength: 0, minRequiredBytes: minBytes, error: MIN_UPLOAD_ERR_MSG_V12130 };
    byteLength = Buffer.from(raw, 'base64').length;
  }
  if (byteLength < minBytes) {
    return {
      ok: false,
      code: 'UPLOAD_TOO_SMALL_UNDER_8KB',
      byteLength,
      minRequiredBytes: minBytes,
      error: MIN_UPLOAD_ERR_MSG_V12130
    };
  }
  return { ok: true, byteLength, minRequiredBytes: minBytes };
}

function normalizeLeadSourceBucket(rawSrc) {
  const s = cleanLow(rawSrc);
  if (!s) return 'Walk-in';
  if (/meta|facebook|fb\b|instagram|insta|ig\b/.test(s)) return 'Meta Ads';
  if (/google|adwords|ppc|gmb|gbp/.test(s)) return 'Google Ads';
  if (/walk|visit|direct|center|hoarding|banner|pamphlet|leaflet/.test(s) && !/event|camp|seminar|college/.test(s)) return 'Walk-in';
  if (/ref|friend|alumni|student\s*ref/.test(s)) return 'Reference';
  if (/repeat|ex[-\s]*student|existing|upgrade/.test(s)) return 'Repeat';
  if (/justdial|sulekha|shiksha|urbanpro|collegedunia|portal|indiamart/.test(s)) return 'Portals';
  if (/web|organic|seo|site|blog|youtube|whatsapp\s*bot/.test(s)) return 'Website/Organic';
  if (/offline|event|seminar|workshop|college|school|camp|fair/.test(s)) return 'Offline/Events';
  if (/tele|call|ivr|inbound|outbound|missed/.test(s)) return 'Telecalling';
  return 'Walk-in';
}

function normalizeCourseCategoryV12130(courseName) {
  const c = cleanLow(courseName);
  if (/data|ai\b|ml\b|machine\s*learning|analytics|power\s*bi|tableau|cloud|devops|cyber|aws|azure/.test(c)) return 'IT/AI/Data';
  if (/tally|gst|sap|account|cap\b|busy|marg|excel|mis|finance|tax/.test(c)) return 'Tally/GST/SAP';
  if (/python|java|c\+\+|react|node|full\s*stack|web|mern|angular|php|flutter|dsa|coding|software/.test(c)) return 'Coding';
  if (/autocad|cad\b|revit|3ds|interior|sketchup|solidworks|staad|civil|arch|catia/.test(c)) return 'AutoCAD/Interior';
  if (/digital\s*marketing|seo|smm|meta\s*ads|google\s*ads|graphic|photoshop|ui\/ux|video/.test(c)) return 'Digital Marketing';
  if (/rs-?cit|rkcl|ccc|o[\s-]*level|govt|patwari|cet|ia\b|cop[ao]/.test(c)) return 'RS-CIT/Govt';
  if (/spoken|english|ielts|pte|personality|communication|interview/.test(c)) return 'Spoken English';
  if (/kid|junior|scratch|robotics|abacus|smart\s*kid/.test(c)) return 'Smart Kids';
  return 'IT/AI/Data';
}

function normalizeAdmissionTypeV12130(courseName, sourceTab, batchMode) {
  const c = cleanLow(courseName);
  const st = cleanLow(sourceTab);
  const bm = cleanLow(batchMode);
  if (st.includes('distance') || /bca|mca|bba|mba|ba\b|bcom|pgdca|distance|university|degree/.test(c)) return 'Distance';
  if (bm.includes('online') || /online|live\s*zoom/.test(c)) return 'Online';
  if (/diploma|adca|adda|dca|pgd|1\s*year|6\s*month|full\s*stack|cap\b/.test(c)) return 'Diploma';
  if (/basic|excel|rs-?cit|spoken|crash|short|30\s*day|45\s*day|2\s*month/.test(c)) return 'Short-Term';
  return 'Regular';
}

function normalizePartnerStatusV12130(raw) {
  const s = cleanLow(raw);
  if (/deal\s*done|onboard|loi|signed|setup|pipeline/.test(s)) return 'Deal Done';
  if (/hold|pause|suspend|temp/.test(s)) return 'Hold';
  if (/close|inactive|terminat|exit|cancel/.test(s)) return 'Closed';
  return 'Active';
}

function statusBadgeMetaV12130(status) {
  const norm = normalizePartnerStatusV12130(status);
  if (norm === 'Active') return { status: 'Active', color: '#16A34A', bg: '#dcfce7', text: '#166534' };
  if (norm === 'Deal Done') return { status: 'Deal Done', color: '#2563EB', bg: '#dbeafe', text: '#1e40af' };
  if (norm === 'Hold') return { status: 'Hold', color: '#D97706', bg: '#fef3c7', text: '#92400e' };
  return { status: 'Closed', color: '#DC2626', bg: '#fee2e2', text: '#991b1b' };
}

// In-memory fallback store (used only when PG pool is absent in offline local smoke tests)
const MEM_V12130 = {
  meetings: [
    {
      meetingId: 'MTG-V12130-DEMO-01',
      branchCode: 'MH-AHM-SAV',
      branchName: 'MH - Ahmednagar - Savedi',
      title: 'Monthly Partner Review & Conversion Acceleration',
      scheduledAt: '2026-12-16 11:30 IST',
      meetLink: 'https://meet.google.com/smyk-partner-rev',
      attendees: ['Priyanka Joshi', 'Partner Owner', 'Branch Counselor'],
      topics: [
        'Lead → Visit conversion gap & 15-min call SLA',
        'Meta Ads vs Walk-in mix for Dec-26 batch launch',
        'Pending dues collection & Day-3 11% Royalty cutoff'
      ],
      status: 'SCHEDULED',
      recordingUrl: '',
      recordingMime: '',
      createdBy: 'priyankajoshi.samyak@gmail.com',
      createdAt: '2026-12-14 15:30:00 IST',
      updatedAt: '2026-12-14 15:30:00 IST'
    }
  ],
  prechecks: {
    'MTG-V12130-DEMO-01': {
      precheckId: 'PCK-DEMO-01',
      meetingId: 'MTG-V12130-DEMO-01',
      branchCode: 'MH-AHM-SAV',
      submittedBy: 'Partner Counselor',
      submittedRole: 'Branch Counselor',
      totalLeads: 48,
      walkIns: 14,
      digitalMarketingLeads: 22,
      onlineMarketingLeads: 8,
      onlineMarketingActivities: 'Instagram Reels + Meta Lead Ads (Python & Tally)',
      offlineMarketingLeads: 4,
      offlineMarketingActivities: 'College seminar flyers & local coaching standees',
      visitedThisMonth: 19,
      totalAdmissionsMonth: 11,
      duesCollectionMonth: 142000,
      notes: 'Requesting festive banner creatives for Jan batch.',
      submittedAt: '2026-12-14 15:40:00 IST'
    }
  },
  moms: {
    'MTG-V12130-DEMO-01': {
      momId: 'MOM-DEMO-01',
      meetingId: 'MTG-V12130-DEMO-01',
      branchCode: 'MH-AHM-SAV',
      transcriptText: 'Priyanka Joshi: Reviewed Dec leads (48), 19 visits, 11 admissions. Agreed to increase Meta Ads follow-up within 10 mins and clear royalty before 3rd midnight IST for 11% slab.',
      momSummary: 'Branch on track for 15+ Dec admissions; action items set for rapid walk-in conversion and on-time Day-3 royalty settlement.',
      keyPoints: [
        'Digital Marketing leads driving 45% of branch volume',
        'Counselor callback SLA tightened to <15 minutes',
        'Dues follow-up prioritized for ₹42,000 pending balance'
      ],
      decisions: [
        'Launch Tally + Data Analytics weekend batch on 20-Dec',
        'Submit R9 Govt exam fee proof before 2nd of month'
      ],
      actionItems: [
        { owner: 'Branch Counselor', task: 'Call all 19 visited prospects within 24h', dueDate: '2026-12-17', status: 'OPEN' },
        { owner: 'Priyanka Joshi', task: 'Share updated Meta Ad creatives & placement posters', dueDate: '2026-12-16', status: 'OPEN' }
      ],
      aiGenerated: true,
      revisionNo: 1,
      revisionHistory: [{ revisionNo: 1, updatedBy: 'priyankajoshi.samyak@gmail.com', updatedAt: '2026-12-14 15:45:00 IST', note: 'Initial AI MOM draft' }],
      updatedBy: 'priyankajoshi.samyak@gmail.com',
      createdAt: '2026-12-14 15:45:00 IST',
      updatedAt: '2026-12-14 15:45:00 IST'
    }
  },
  royaltyLedger: {},
  portalSettings: {
    razorpay_pay_url: DEFAULT_RAZORPAY_SETTINGS_V12130.razorpay_pay_url,
    razorpay_pay_label: DEFAULT_RAZORPAY_SETTINGS_V12130.razorpay_pay_label,
    razorpay_pay_enabled: 'true',
    updated_by: 'system_default',
    updated_at: '2026-12-14 16:00:00 IST'
  }
};

let _ddlEnsuredV12130 = false;
async function ensureTablesV12130(pool) {
  if (_ddlEnsuredV12130 || !pool || typeof pool.query !== 'function') return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS partner_meetings (
        meeting_id VARCHAR(64) PRIMARY KEY,
        branch_code VARCHAR(120) NOT NULL,
        branch_name VARCHAR(200) NOT NULL,
        title TEXT NOT NULL,
        scheduled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        scheduled_at_ist VARCHAR(48) DEFAULT '',
        meet_link TEXT DEFAULT '',
        attendees_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        topics_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        status VARCHAR(32) NOT NULL DEFAULT 'SCHEDULED',
        recording_url TEXT DEFAULT '',
        recording_mime VARCHAR(80) DEFAULT '',
        recording_base64_meta JSONB DEFAULT '{}'::jsonb,
        created_by VARCHAR(160) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_partner_meetings_branch ON partner_meetings (branch_code, scheduled_at DESC);
      CREATE INDEX IF NOT EXISTS idx_partner_meetings_sched ON partner_meetings (scheduled_at DESC);

      CREATE TABLE IF NOT EXISTS partner_meeting_precheck (
        precheck_id VARCHAR(64) PRIMARY KEY,
        meeting_id VARCHAR(64) NOT NULL UNIQUE,
        branch_code VARCHAR(120) NOT NULL,
        submitted_by VARCHAR(160) DEFAULT '',
        submitted_role VARCHAR(80) DEFAULT 'Partner / Counselor',
        total_leads INT NOT NULL DEFAULT 0,
        walk_ins INT NOT NULL DEFAULT 0,
        digital_marketing_leads INT NOT NULL DEFAULT 0,
        online_marketing_leads INT NOT NULL DEFAULT 0,
        online_marketing_activities TEXT DEFAULT '',
        offline_marketing_leads INT NOT NULL DEFAULT 0,
        offline_marketing_activities TEXT DEFAULT '',
        visited_this_month INT NOT NULL DEFAULT 0,
        total_admissions_month INT NOT NULL DEFAULT 0,
        dues_collection_month NUMERIC(14,2) NOT NULL DEFAULT 0,
        notes TEXT DEFAULT '',
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_partner_precheck_branch ON partner_meeting_precheck (branch_code, meeting_id);

      CREATE TABLE IF NOT EXISTS partner_meeting_moms (
        mom_id VARCHAR(64) PRIMARY KEY,
        meeting_id VARCHAR(64) NOT NULL UNIQUE,
        branch_code VARCHAR(120) NOT NULL,
        transcript_text TEXT DEFAULT '',
        mom_summary TEXT DEFAULT '',
        key_points_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        decisions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        action_items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        ai_generated BOOLEAN NOT NULL DEFAULT FALSE,
        revision_no INT NOT NULL DEFAULT 1,
        revision_history_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        updated_by VARCHAR(160) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_partner_moms_branch ON partner_meeting_moms (branch_code, meeting_id);

      CREATE TABLE IF NOT EXISTS partner_royalty_ledger_v12130 (
        ledger_key VARCHAR(160) PRIMARY KEY,
        branch_code VARCHAR(120) NOT NULL,
        branch_name VARCHAR(200) NOT NULL,
        billing_ym VARCHAR(12) NOT NULL,
        gross_revenue_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
        r9_exam_deductions_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
        net_royalty_base_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
        rate_pct NUMERIC(5,2) NOT NULL DEFAULT 11,
        royalty_amount_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
        gst_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
        sim_charges_rs NUMERIC(10,2) NOT NULL DEFAULT 354,
        total_payable_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
        payment_status VARCHAR(24) NOT NULL DEFAULT 'UNPAID',
        paid_at TIMESTAMPTZ NULL,
        payment_ref VARCHAR(120) DEFAULT '',
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_partner_royalty_branch_ym ON partner_royalty_ledger_v12130 (branch_code, billing_ym DESC);

      CREATE TABLE IF NOT EXISTS portal_settings (
        setting_key VARCHAR(120) PRIMARY KEY,
        setting_value TEXT NOT NULL,
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      INSERT INTO portal_settings (setting_key, setting_value, updated_by)
      VALUES
        ('razorpay_pay_url', 'https://rzp.io/l/Samyak', 'seed_v12130'),
        ('razorpay_pay_label', 'Pay', 'seed_v12130'),
        ('razorpay_pay_enabled', 'true', 'seed_v12130')
      ON CONFLICT (setting_key) DO NOTHING;
      UPDATE portal_settings SET setting_value = 'Pay', updated_by = 'v12.1.37-declutter', updated_at = NOW() WHERE setting_key = 'razorpay_pay_label' AND setting_value = 'Pay Online';
    `);
    _ddlEnsuredV12130 = true;
  } catch (err) {
    console.warn('[v12130] DDL warning:', err && err.message);
  }
}

function mountSamyakV12130Partner360MeetingsRoyaltyEngine(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => deps.pool || null);
  const bumpMutationEpoch = typeof deps.bumpMutationEpoch === 'function' ? deps.bumpMutationEpoch : (async () => {});

  function resolveViewer(req) {
    const email = cleanLow(
      (req.headers && (req.headers['x-samyak-user'] || req.headers['x-user-email'])) ||
      (req.query && (req.query.email || req.query.realEmail)) ||
      (req.body && (req.body.email || req.body.actorEmail)) || ''
    );
    const isCmd = CMD_EMAILS.has(email);
    const isAdmin = isCmd || ADMIN_EMAILS.has(email);
    const isPartnerSupport = isAdmin || PARTNER_SUPPORT_TEAM_EMAILS.has(email);
    return { email, isCmd, isAdmin, isPartnerSupport };
  }

  function assertPartnerSupportAuth(req, res) {
    const v = resolveViewer(req);
    if (!v.email) {
      res.status(401).json({ ok: false, error: 'Login required.' });
      return null;
    }
    if (!v.isPartnerSupport) {
      res.status(403).json({ ok: false, error: 'Restricted to Partner Support (Priyanka/Girish), Dev/Komal, Admins & CMD.' });
      return null;
    }
    return v;
  }

  async function resolvePartnerMeta(pool, branchKey) {
    const keyClean = cleanStr(decodeURIComponent(branchKey || ''));
    const keyLow = cleanLow(keyClean);
    let meta = {
      branchCode: keyClean || 'PARTNER-CENTER',
      branchName: keyClean || 'Partner Branch',
      city: '',
      state: '',
      contactPerson: 'Franchise Partner',
      branchNumber: '74138.10777',
      email: '',
      status: 'Active',
      supportOfficial: 'Priyanka Joshi',
      royaltyRule: '11% (<= Day 3 Midnight IST) / 15% (Day 4+) + 18% GST + ₹354 SIM',
      isTier7Partner: false,
      found: false
    };

    if (pool && typeof pool.query === 'function') {
      try {
        // v12.1.78: exact branch code / full name / Branch Master alias only (was also LIKE '%key%' LIMIT 1 — "vaishali nagar"
        // could open either city's centre). An unknown key is a 404 in the routes, never a near match.
        const bRes = await pool.query(
          `SELECT branch_code, branch_name, city, state, ownership_group, status
             FROM branches
            WHERE LOWER(TRIM(COALESCE(branch_code,''))) = ANY($2::text[])
               OR LOWER(TRIM(COALESCE(branch_name,''))) = ANY($2::text[])
            ORDER BY CASE WHEN LOWER(TRIM(COALESCE(branch_code,''))) = $1 THEN 0 WHEN LOWER(TRIM(COALESCE(branch_name,''))) = $1 THEN 1 ELSE 2 END
            LIMIT 1`,
          [keyLow, Array.from(new Set([keyLow].concat(require('./samyak_v12178_branch_identity').branchKeysV12178(keyClean)))).filter(Boolean)]
        ).catch(() => ({ rows: [] }));
        if (bRes.rows && bRes.rows[0]) {
          const r = bRes.rows[0];
          meta.found = true;
          meta.branchCode = r.branch_code || meta.branchCode;
          meta.branchName = r.branch_name || meta.branchName;
          meta.city = r.city || '';
          meta.state = r.state || '';
          meta.status = normalizePartnerStatusV12130(r.status || 'Active');
          meta.isTier7Partner = false;
        }
        // v12.1.64: 7.5% category comes from the Partner Master status only.
        const pm = await pool.query(`SELECT current_status FROM samyak_partner_master_ssot_v12135
            WHERE LOWER(TRIM(branch_name)) = LOWER(TRIM($1)) OR LOWER(TRIM(branch_code)) = LOWER(TRIM($2)) LIMIT 1`, [meta.branchName, meta.branchCode]).catch(() => ({ rows: [] }));
        if (pm.rows && pm.rows[0]) {
          meta.partnerStatus = pm.rows[0].current_status;
          meta.isTier7Partner = /7\.5\s*%/.test(String(pm.rows[0].current_status || ''));
          meta.royaltyRule = meta.isTier7Partner ? '7.5% by the 3rd + 18% GST + ₹354 SIM (late: +10% a week for 4 weeks, then +10% a month)' : '11% by the 3rd (this month only) / 15% from the 4th + 18% GST + ₹354 SIM (late: +10% a month)';
        }
      } catch (_eB) {}
    }

    // Parse city/state from canonical "ST - City - Area" format if missing
    const parts = String(meta.branchName || '').split(/\s*-\s*/);
    if (!meta.state && parts.length >= 2) meta.state = parts[0];
    if (!meta.city && parts.length >= 2) meta.city = parts[1];
    const badge = statusBadgeMetaV12130(meta.status);
    return { ...meta, ...badge };
  }

  async function computeLiveBranchPgActuals(pool, partnerMeta, monthYm) {
    const ym = /^\d{4}-\d{2}$/.test(cleanStr(monthYm)) ? cleanStr(monthYm) : curMonthYmIst();
    const out = {
      monthYm: ym,
      totalLeads: 0,
      walkIns: 0,
      digitalMarketingLeads: 0,
      visitedThisMonth: 0,
      totalAdmissionsMonth: 0,
      grossRevenueMonthRs: 0,
      duesCollectionMonthRs: 0,
      pendingDuesRs: 0
    };
    if (!pool || typeof pool.query !== 'function') return out;
    // v12.1.78: exact branch identity (code / canonical / Branch Master aliases) — never LIKE '%<city>%'. "%ajmer%" also
    // matched "RJ - Jaipur - DCM Ajmer RD", and this feeds the royalty gross on GET /royalty and POST /royalty/mark-paid.
    const scopeV12178 = branchScopeKeysV12178(partnerMeta);
    try {
      const [leadRes, admRes, rcptRes] = await Promise.all([
        pool.query(
          `SELECT
             COUNT(*)::INT AS total_leads,
             COUNT(*) FILTER (WHERE LOWER(COALESCE(primary_source,'')) ~ 'walk|direct|visit')::INT AS walk_ins,
             COUNT(*) FILTER (WHERE LOWER(COALESCE(primary_source,'')) ~ 'meta|fb|facebook|insta|google|ad|digital')::INT AS dm_leads,
             COUNT(*) FILTER (WHERE LOWER(COALESCE(stage,'')) ~ 'visit|counsel|1-on-1|convert')::INT AS visited
            FROM mumbai_leados_leads_v530
           WHERE (LOWER(TRIM(COALESCE(branch_canon,''))) = ANY($1::text[]) OR REGEXP_REPLACE(LOWER(COALESCE(branch_canon,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[]))
             AND TO_CHAR((created_at AT TIME ZONE 'Asia/Kolkata'), 'YYYY-MM') = $3`,
          [scopeV12178.keys, scopeV12178.normKeys, ym]
        ).catch(() => ({ rows: [{}] })),
        pool.query(
          `SELECT
             COUNT(*)::INT AS adm_cnt,
             COALESCE(SUM(GREATEST(0, COALESCE(a.net_payable_fee, a.gross_booked_fee, 0))), 0)::BIGINT AS booked_rs,
             COALESCE(SUM(GREATEST(0, COALESCE(a.total_paid, 0))), 0)::BIGINT AS paid_rs,
             COALESCE(SUM(GREATEST(0, COALESCE(a.net_payable_fee, a.gross_booked_fee, 0) - COALESCE(a.total_paid, 0))), 0)::BIGINT AS due_rs
            FROM admissions a
            LEFT JOIN branches b ON b.branch_code = a.branch_code
           WHERE (LOWER(TRIM(COALESCE(a.branch_code,''))) = ANY($1::text[])
               OR LOWER(TRIM(COALESCE(b.branch_name,''))) = ANY($1::text[])
               OR REGEXP_REPLACE(LOWER(COALESCE(b.branch_name,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[]))
             AND UPPER(COALESCE(a.status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED')
             AND TO_CHAR(a.admission_date, 'YYYY-MM') = $3`,
          [scopeV12178.keys, scopeV12178.normKeys, ym]
        ).catch(() => ({ rows: [{}] })),
        pool.query(
          `SELECT
             COALESCE(SUM(GREATEST(0, COALESCE(amount, 0))), 0)::BIGINT AS gross_rs,
             COALESCE(SUM(GREATEST(0, COALESCE(amount, 0))) FILTER (WHERE UPPER(COALESCE(receipt_type,'')) IN ('DUE','DUE_RECEIPT','DUE_FEE') OR receipt_no ~* '^DUE[-_]'), 0)::BIGINT AS due_coll_rs
            FROM fee_receipts
           WHERE (LOWER(TRIM(COALESCE(branch_label,''))) = ANY($1::text[]) OR REGEXP_REPLACE(LOWER(COALESCE(branch_label,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[]))
             AND COALESCE(payload_json->>'voided','false') <> 'true'
             AND (
               SUBSTRING(COALESCE(submitted_date_ist,''), 1, 7) = $3
               OR TO_CHAR(receipt_date, 'YYYY-MM') = $3
             )`,
          [scopeV12178.keys, scopeV12178.normKeys, ym]
        ).catch(() => ({ rows: [{}] }))
      ]);
      const lr = (leadRes.rows && leadRes.rows[0]) || {};
      const ar = (admRes.rows && admRes.rows[0]) || {};
      const rr = (rcptRes.rows && rcptRes.rows[0]) || {};
      out.totalLeads = Number(lr.total_leads || 0) + Number(ar.adm_cnt || 0);
      out.walkIns = Number(lr.walk_ins || 0);
      out.digitalMarketingLeads = Number(lr.dm_leads || 0);
      out.visitedThisMonth = Number(lr.visited || 0) + Number(ar.adm_cnt || 0);
      out.totalAdmissionsMonth = Number(ar.adm_cnt || 0);
      out.grossRevenueMonthRs = Math.max(Number(rr.gross_rs || 0), Number(ar.paid_rs || 0));
      out.duesCollectionMonthRs = Number(rr.due_coll_rs || 0);
      out.pendingDuesRs = Number(ar.due_rs || 0);
    } catch (_eAct) {}
    return out;
  }

  // =========================================================================
  // 1. TRACK A2 NOTE: /api/v854/franchise-leads/pg-page is mounted directly
  //    alongside /api/v12128/franchise-leads/pg-page in v12128 engine.
  // =========================================================================

  // =========================================================================
  // 1B. TRACK A: GENERAL EDITABLE `💳 Pay Online` RAZORPAY SETTINGS (PVT LTD ONLY)
  // =========================================================================
  function canEditRazorpaySettings(viewer) {
    return Boolean(viewer && (viewer.isCmd || ACCOUNTS_RAZORPAY_EDITOR_EMAILS.has(viewer.email)));
  }

  app.get('/api/v12130/settings/razorpay-pay', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const pool = getPool();
    await ensureTablesV12130(pool);

    let cfg = {
      razorpay_pay_url: MEM_V12130.portalSettings.razorpay_pay_url || DEFAULT_RAZORPAY_SETTINGS_V12130.razorpay_pay_url,
      razorpay_pay_label: MEM_V12130.portalSettings.razorpay_pay_label || DEFAULT_RAZORPAY_SETTINGS_V12130.razorpay_pay_label,
      razorpay_pay_enabled: String(MEM_V12130.portalSettings.razorpay_pay_enabled) !== 'false',
      updatedBy: MEM_V12130.portalSettings.updated_by || 'system_default',
      updatedAt: MEM_V12130.portalSettings.updated_at || nowIstStr()
    };

    if (pool && typeof pool.query === 'function') {
      try {
        const r = await pool.query(
          `SELECT setting_key, setting_value, updated_by, updated_at
             FROM portal_settings
            WHERE setting_key IN ('razorpay_pay_url','razorpay_pay_label','razorpay_pay_enabled')`
        );
        for (const row of (r.rows || [])) {
          if (row.setting_key === 'razorpay_pay_url' && cleanStr(row.setting_value)) cfg.razorpay_pay_url = cleanStr(row.setting_value);
          if (row.setting_key === 'razorpay_pay_label' && cleanStr(row.setting_value)) cfg.razorpay_pay_label = cleanStr(row.setting_value);
          if (row.setting_key === 'razorpay_pay_enabled') cfg.razorpay_pay_enabled = String(row.setting_value).toLowerCase() !== 'false';
          if (row.updated_by) cfg.updatedBy = row.updated_by;
          if (row.updated_at) cfg.updatedAt = new Date(row.updated_at).toISOString();
        }
      } catch (_eCfg) {}
    }

    return res.json({
      ok: true,
      ...cfg,
      entity: 'Samyak IT Solutions Pvt Ltd',
      pvtLtdOnly: true,
      canEdit: canEditRazorpaySettings(viewer)
    });
  });

  app.put('/api/v12130/settings/razorpay-pay', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!canEditRazorpaySettings(viewer)) {
      return res.status(403).json({
        ok: false,
        code: 'RAZORPAY_SETTINGS_CMD_OR_ACCOUNTS_ONLY',
        error: 'Strictly restricted to CMD & Shankar / Accounts team.'
      });
    }

    const b = req.body || {};
    const nextUrl = cleanStr(b.razorpay_pay_url || b.url || DEFAULT_RAZORPAY_SETTINGS_V12130.razorpay_pay_url);
    const nextLabel = cleanStr(b.razorpay_pay_label || b.label || DEFAULT_RAZORPAY_SETTINGS_V12130.razorpay_pay_label).slice(0, 40) || 'Pay Online';
    const nextEnabled = b.razorpay_pay_enabled != null ? Boolean(b.razorpay_pay_enabled) : (b.enabled != null ? Boolean(b.enabled) : true);

    if (!/^https:\/\/[a-z0-9.-]+/i.test(nextUrl)) {
      return res.status(400).json({ ok: false, error: 'Razorpay payment URL must be a valid https:// URL.' });
    }
    if (/proprietor|prop\b/i.test(nextUrl) || /proprietor/i.test(nextLabel)) {
      return res.status(400).json({ ok: false, error: 'Strictly Samyak IT Solutions Pvt Ltd Razorpay links only (never proprietorship).' });
    }

    const pool = getPool();
    await ensureTablesV12130(pool);
    const entries = [
      ['razorpay_pay_url', nextUrl],
      ['razorpay_pay_label', nextLabel],
      ['razorpay_pay_enabled', nextEnabled ? 'true' : 'false']
    ];
    let savedPg = false;
    if (pool && typeof pool.query === 'function') {
      try {
        for (const [k, v] of entries) {
          await pool.query(
            `INSERT INTO portal_settings (setting_key, setting_value, updated_by, updated_at)
             VALUES ($1,$2,$3,NOW())
             ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
            [k, v, viewer.email]
          );
        }
        await bumpMutationEpoch('portal_settings');
        savedPg = true;
      } catch (_eSaveCfg) {}
    }
    MEM_V12130.portalSettings = {
      razorpay_pay_url: nextUrl,
      razorpay_pay_label: nextLabel,
      razorpay_pay_enabled: nextEnabled ? 'true' : 'false',
      updated_by: viewer.email,
      updated_at: nowIstStr()
    };

    return res.json({
      ok: true,
      storageMode: savedPg ? 'POSTGRESQL_PORTAL_SETTINGS' : 'MEMORY_FALLBACK',
      razorpay_pay_url: nextUrl,
      razorpay_pay_label: nextLabel,
      razorpay_pay_enabled: nextEnabled,
      entity: 'Samyak IT Solutions Pvt Ltd',
      updatedBy: viewer.email,
      updatedAt: nowIstStr()
    });
  });

  // =========================================================================
  // 2. TRACK E1: HARD >= 8 KB PROOF UPLOAD VALIDATION ENDPOINT
  // =========================================================================
  app.post('/api/v12130/upload/validate-proof', (req, res) => {
    const b = req.body || {};
    const check = validateMinImageBytesV12130(b.base64 || b.proofBase64 || b.receiptBase64 || b.formBase64 || '');
    if (!check.ok) {
      return res.status(400).json(check);
    }
    return res.json({ ok: true, ...check });
  });

  // =========================================================================
  // 3. TRACK B2: DEDICATED PARTNER 360° FULL INTELLIGENCE PAGE API
  //    GET /api/v12130/partners/:branchKey/360?period=WEEKLY|MONTHLY|ALL_TIME
  // =========================================================================
  app.get('/api/v12130/partners/:branchKey/360', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;

    const pool = getPool();
    await ensureTablesV12130(pool);

    const period = ['WEEKLY', 'MONTHLY', 'ALL_TIME'].includes(cleanStr(req.query.period).toUpperCase())
      ? cleanStr(req.query.period).toUpperCase()
      : 'ALL_TIME';
    const partner = await resolvePartnerMeta(pool, req.params.branchKey);
    if (pool && typeof pool.query === 'function' && !partner.found) return res.status(404).json({ ok: false, code: 'PARTNER_BRANCH_NOT_FOUND_V12178', error: 'Branch not found — use its exact branch code or full name.' });
    // v12.1.78: exact branch identity only (was LIKE '%<city>%' — every Ajmer row incl. "RJ - Jaipur - DCM Ajmer RD").
    const scopeV12178 = branchScopeKeysV12178(partner);

    let staffRoster = [
      { name: partner.contactPerson || 'Center Director', role: 'Owner / Partner', phone: partner.branchNumber || '74138.10777', email: partner.email || 'partner@samyakinfotech.com', onboardingStatus: 'Approved' }
    ];
    let weeklyTrend = [];
    let monthlyTrend = [];
    const sourceMap = new Map([
      'Meta Ads', 'Google Ads', 'Walk-in', 'Reference', 'Repeat',
      'Portals', 'Website/Organic', 'Offline/Events', 'Telecalling'
    ].map(k => [k, { source: k, count: 0, converted: 0 }]));
    const catMap = new Map([
      'IT/AI/Data', 'Tally/GST/SAP', 'Coding', 'AutoCAD/Interior',
      'Digital Marketing', 'RS-CIT/Govt', 'Spoken English', 'Smart Kids'
    ].map(k => [k, { category: k, admissions: 0, revenueRs: 0 }]));
    const admTypeMap = new Map([
      'Regular', 'Diploma', 'Short-Term', 'Online', 'Distance'
    ].map(k => [k, { type: k, admissions: 0, revenueRs: 0 }]));
    const counselorMap = new Map();
    let monthlyHistory = [];
    let totalLeads = 0;
    let totalVisits = 0;
    let totalAdmissions = 0;
    let totalGrossRevenueRs = 0;
    let totalDuesCollectedRs = 0;
    let totalPendingDuesRs = 0;
    let activeStudents = 0;
    let dropoutStudents = 0;
    let certsIssued = 0;
    let certsPending = 0;
    let studentFeedbackRating = 4.6;
    let tickets = [];
    let welcomeKits = [];
    let escalationsOver48h = [];
    let meetings = [];
    let royaltyHistory = [];

    const periodDateClauseAdm = period === 'WEEKLY'
      ? `AND a.admission_date >= ((NOW() AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '7 days')`
      : (period === 'MONTHLY' ? `AND TO_CHAR(a.admission_date,'YYYY-MM') = '${curMonthYmIst()}'` : '');
    const periodDateClauseLead = period === 'WEEKLY'
      ? `AND created_at >= (NOW() - INTERVAL '7 days')`
      : (period === 'MONTHLY' ? `AND TO_CHAR((created_at AT TIME ZONE 'Asia/Kolkata'),'YYYY-MM') = '${curMonthYmIst()}'` : '');

    if (pool && typeof pool.query === 'function') {
      try {
        const [
          admRowsRes,
          leadRowsRes,
          certRes,
          onbStaffRes,
          tktRes,
          kitRes,
          mtgRes,
          pckRes,
          momRes,
          royLedgerRes,
          rcptMonthRes
        ] = await Promise.all([
          pool.query(
            `SELECT
               a.enrollment_id, a.student_name, a.course_name, a.counselor_name, a.faculty_name,
               a.source_tab, a.status, a.admission_date,
               COALESCE(a.net_payable_fee, a.gross_booked_fee, 0)::NUMERIC AS total_fee,
               COALESCE(a.total_paid, 0)::NUMERIC AS total_paid
              FROM admissions a
              LEFT JOIN branches b ON b.branch_code = a.branch_code
             WHERE (LOWER(TRIM(COALESCE(a.branch_code,''))) = ANY($1::text[])
                 OR LOWER(TRIM(COALESCE(b.branch_name,''))) = ANY($1::text[])
                 OR REGEXP_REPLACE(LOWER(COALESCE(b.branch_name,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[]))
             ORDER BY a.admission_date DESC NULLS LAST
             LIMIT 2500`,
            [scopeV12178.keys, scopeV12178.normKeys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT lead_id, primary_source, primary_course, stage, bucket, counselor_name, batch_mode, created_at
               FROM mumbai_leados_leads_v530
              WHERE (LOWER(TRIM(COALESCE(branch_canon,''))) = ANY($1::text[]) OR REGEXP_REPLACE(LOWER(COALESCE(branch_canon,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[]))
                AND COALESCE(department,'COURSE_B2C') <> 'FRANCHISE_B2B'
                ${periodDateClauseLead}
              ORDER BY created_at DESC
              LIMIT 2500`,
            [scopeV12178.keys, scopeV12178.normKeys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT
               COUNT(*) FILTER (WHERE UPPER(COALESCE(queue_stage,'')) IN ('ISSUED','DISPATCHED','DELIVERED','ARCHIVED'))::INT AS issued,
               COUNT(*) FILTER (WHERE UPPER(COALESCE(queue_stage,'')) NOT IN ('ISSUED','DISPATCHED','DELIVERED','ARCHIVED'))::INT AS pending
              FROM mumbai_certificates_v34
             WHERE LOWER(TRIM(COALESCE(branch,''))) = ANY($1::text[])
                OR LOWER(TRIM(COALESCE(branch_canon,''))) = ANY($1::text[])
                OR REGEXP_REPLACE(LOWER(COALESCE(branch,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[])`,
            [scopeV12178.keys, scopeV12178.normKeys]
          ).catch(() => ({ rows: [{}] })),
          pool.query(
            `SELECT employee_name, role, mobile, email, status, portal_access_approved, hr_payroll_approved
               FROM samyak_v12127_onboarding_submissions
              WHERE LOWER(TRIM(COALESCE(branch,''))) = ANY($1::text[]) OR REGEXP_REPLACE(LOWER(COALESCE(branch,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[])
              ORDER BY updated_at DESC LIMIT 40`,
            [scopeV12178.keys, scopeV12178.normKeys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT * FROM samyak_v12128_partner_tickets
              WHERE LOWER(TRIM(COALESCE(branch,''))) = ANY($1::text[]) OR REGEXP_REPLACE(LOWER(COALESCE(branch,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[])
              ORDER BY created_at DESC LIMIT 50`,
            [scopeV12178.keys, scopeV12178.normKeys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT * FROM samyak_v12128_partner_welcome_kits
              WHERE LOWER(TRIM(COALESCE(branch,''))) = ANY($1::text[]) OR REGEXP_REPLACE(LOWER(COALESCE(branch,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[])
              ORDER BY updated_at DESC LIMIT 20`,
            [scopeV12178.keys, scopeV12178.normKeys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT * FROM partner_meetings
              WHERE LOWER(TRIM(branch_code)) = ANY($1::text[]) OR LOWER(TRIM(branch_name)) = ANY($1::text[]) OR REGEXP_REPLACE(LOWER(COALESCE(branch_name,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[])
              ORDER BY scheduled_at DESC LIMIT 50`,
            [scopeV12178.keys, scopeV12178.normKeys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT * FROM partner_meeting_precheck
              WHERE LOWER(TRIM(branch_code)) = ANY($1::text[])
              ORDER BY submitted_at DESC LIMIT 50`,
            [scopeV12178.keys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT * FROM partner_meeting_moms
              WHERE LOWER(TRIM(branch_code)) = ANY($1::text[])
              ORDER BY updated_at DESC LIMIT 50`,
            [scopeV12178.keys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT * FROM partner_royalty_ledger_v12130
              WHERE LOWER(TRIM(branch_code)) = ANY($1::text[]) OR LOWER(TRIM(branch_name)) = ANY($1::text[])
              ORDER BY billing_ym DESC LIMIT 24`,
            [scopeV12178.keys]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT
               COALESCE(NULLIF(SUBSTRING(COALESCE(submitted_date_ist,''), 1, 7), ''), TO_CHAR(receipt_date, 'YYYY-MM')) AS ym,
               COALESCE(SUM(GREATEST(0, COALESCE(amount, 0))), 0)::BIGINT AS gross_rs,
               COALESCE(SUM(GREATEST(0, COALESCE(amount, 0))) FILTER (WHERE UPPER(COALESCE(receipt_type,'')) IN ('DUE','DUE_RECEIPT','DUE_FEE') OR receipt_no ~* '^DUE[-_]'), 0)::BIGINT AS due_coll_rs
              FROM fee_receipts
             WHERE (LOWER(TRIM(COALESCE(branch_label,''))) = ANY($1::text[]) OR REGEXP_REPLACE(LOWER(COALESCE(branch_label,'')), '[^a-z0-9]+', '', 'g') = ANY($2::text[]))
               AND COALESCE(payload_json->>'voided','false') <> 'true'
             GROUP BY 1
             ORDER BY 1 DESC LIMIT 24`,
            [scopeV12178.keys, scopeV12178.normKeys]
          ).catch(() => ({ rows: [] }))
        ]);

        const admAll = admRowsRes.rows || [];
        const leadRows = leadRowsRes.rows || [];
        const rcptByMonth = new Map((rcptMonthRes.rows || []).filter(r => r.ym).map(r => [r.ym, r]));
        const staffSeen = new Set([cleanLow(partner.contactPerson)]);

        // Populate Staff Roster from Onboarding + Admissions counselors/faculty
        for (const st of (onbStaffRes.rows || [])) {
          const nm = cleanStr(st.employee_name);
          if (nm && !staffSeen.has(cleanLow(nm))) {
            staffSeen.add(cleanLow(nm));
            staffRoster.push({
              name: nm,
              role: st.role || 'Staff',
              phone: st.mobile || '',
              email: st.email || '',
              onboardingStatus: st.status || (st.portal_access_approved ? 'Portal Approved' : 'Pending')
            });
          }
        }

        const monthAgg = new Map();
        const weekAgg = new Map();
        const nowTs = Date.now();
        const sevenDaysAgo = nowTs - 7 * 86400000;
        const curYm = curMonthYmIst();

        // Process leads
        for (const l of leadRows) {
          totalLeads++;
          const stgLow = cleanLow(l.stage);
          const isConv = cleanLow(l.bucket) === 'converted' || /convert/.test(stgLow);
          const isVis = isConv || /visit|counsel|1-on-1/.test(stgLow);
          if (isVis) totalVisits++;

          const srcKey = normalizeLeadSourceBucket(l.primary_source);
          const sb = sourceMap.get(srcKey);
          if (sb) {
            sb.count++;
            if (isConv) sb.converted++;
          }

          const cName = cleanStr(l.counselor_name) || 'Branch Counselor';
          if (!counselorMap.has(cName)) counselorMap.set(cName, { counselor: cName, leads: 0, visits: 0, admissions: 0 });
          const cm = counselorMap.get(cName);
          cm.leads++;
          if (isVis) cm.visits++;
          if (isConv) cm.admissions++;

          const cDt = l.created_at ? new Date(l.created_at) : new Date();
          const ym = cDt.toISOString().slice(0, 7);
          const wkStart = new Date(cDt);
          wkStart.setUTCDate(wkStart.getUTCDate() - wkStart.getUTCDay());
          const wkKey = wkStart.toISOString().slice(0, 10);
          weekAgg.set(wkKey, (weekAgg.get(wkKey) || 0) + 1);
          if (!monthAgg.has(ym)) monthAgg.set(ym, { monthYm: ym, leads: 0, admissions: 0, grossRevenueRs: 0, duesCollectedRs: 0, pendingDuesRs: 0, activeStudents: 0, dropouts: 0 });
          monthAgg.get(ym).leads++;
        }

        // Process admissions
        for (const a of admAll) {
          const stUp = cleanStr(a.status || 'ACTIVE').toUpperCase();
          const isDrop = ['DROPPED', 'CANCELLED', 'VOID', 'INACTIVE'].includes(stUp);
          const dt = a.admission_date ? new Date(a.admission_date) : null;
          const ym = dt && !isNaN(dt.getTime()) ? dt.toISOString().slice(0, 7) : curYm;

          // Build full till-date monthly history regardless of period filter
          if (!monthAgg.has(ym)) monthAgg.set(ym, { monthYm: ym, leads: 0, admissions: 0, grossRevenueRs: 0, duesCollectedRs: 0, pendingDuesRs: 0, activeStudents: 0, dropouts: 0 });
          const ma = monthAgg.get(ym);
          if (isDrop) {
            ma.dropouts++;
            dropoutStudents++;
          } else {
            ma.admissions++;
            ma.leads++;
            ma.activeStudents++;
            const totF = Math.max(0, Math.round(numVal(a.total_fee)));
            const paidF = Math.max(0, Math.round(numVal(a.total_paid)));
            const dueF = Math.max(0, totF - paidF);
            ma.grossRevenueRs += paidF;
            ma.pendingDuesRs += dueF;
            activeStudents++;
          }

          // Roster discovery from branch admissions
          const cn = cleanStr(a.counselor_name);
          if (cn && !staffSeen.has(cleanLow(cn)) && staffRoster.length < 25) {
            staffSeen.add(cleanLow(cn));
            staffRoster.push({ name: cn, role: 'Counselor', phone: '', email: '', onboardingStatus: 'Active on Portal' });
          }
          const fn = cleanStr(a.faculty_name);
          if (fn && !/pending|unassigned|tbd/i.test(fn) && !staffSeen.has(cleanLow(fn)) && staffRoster.length < 25) {
            staffSeen.add(cleanLow(fn));
            staffRoster.push({ name: fn, role: 'Faculty', phone: '', email: '', onboardingStatus: 'Active on Portal' });
          }

          // Period filter for funnel / mix
          const inPeriod = period === 'ALL_TIME'
            || (period === 'MONTHLY' && ym === curYm)
            || (period === 'WEEKLY' && dt && dt.getTime() >= sevenDaysAgo);

          if (inPeriod && !isDrop) {
            totalAdmissions++;
            totalLeads++;
            totalVisits++;
            const paidF = Math.max(0, Math.round(numVal(a.total_paid)));
            const totF = Math.max(0, Math.round(numVal(a.total_fee)));
            totalGrossRevenueRs += paidF;
            totalPendingDuesRs += Math.max(0, totF - paidF);

            // Category & Admission Type Mix
            const catKey = normalizeCourseCategoryV12130(a.course_name);
            const cb = catMap.get(catKey);
            if (cb) { cb.admissions++; cb.revenueRs += totF; }

            const typKey = normalizeAdmissionTypeV12130(a.course_name, a.source_tab, '');
            const tb = admTypeMap.get(typKey);
            if (tb) { tb.admissions++; tb.revenueRs += totF; }

            const sbWalk = sourceMap.get('Walk-in');
            if (sbWalk) { sbWalk.count++; sbWalk.converted++; }

            const cName = cn || 'Branch Counselor';
            if (!counselorMap.has(cName)) counselorMap.set(cName, { counselor: cName, leads: 0, visits: 0, admissions: 0 });
            const cm = counselorMap.get(cName);
            cm.leads++;
            cm.visits++;
            cm.admissions++;

            if (dt && !isNaN(dt.getTime())) {
              const wkStart = new Date(dt);
              wkStart.setUTCDate(wkStart.getUTCDate() - wkStart.getUTCDay());
              const wkKey = wkStart.toISOString().slice(0, 10);
              weekAgg.set(wkKey, (weekAgg.get(wkKey) || 0) + 1);
            }
          }
        }

        // Merge receipt dues collected by month
        for (const [ym, ma] of monthAgg.entries()) {
          const rr = rcptByMonth.get(ym);
          if (rr) {
            ma.grossRevenueRs = Math.max(ma.grossRevenueRs, Number(rr.gross_rs || 0));
            ma.duesCollectedRs = Number(rr.due_coll_rs || 0);
            totalDuesCollectedRs += ma.duesCollectedRs;
          }
          const denom = ma.grossRevenueRs + ma.pendingDuesRs;
          ma.pctCollected = denom > 0 ? Math.round((ma.grossRevenueRs / denom) * 1000) / 10 : 100;
          ma.certsIssued = 0;
          ma.certsPending = 0;
          ma.studentFeedbackRating = studentFeedbackRating;
        }

        monthlyHistory = Array.from(monthAgg.values()).sort((a, b) => b.monthYm.localeCompare(a.monthYm)).slice(0, 18);
        monthlyTrend = monthlyHistory.slice(0, 12).reverse().map(m => ({ label: m.monthYm, leads: m.leads, admissions: m.admissions }));
        weeklyTrend = Array.from(weekAgg.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .slice(-10)
          .map(([wk, cnt]) => ({ weekStart: wk, leads: cnt }));

        const cr = (certRes.rows && certRes.rows[0]) || {};
        certsIssued = Number(cr.issued || 0);
        certsPending = Number(cr.pending || 0);

        tickets = (tktRes.rows || []).map(t => ({
          ticketId: t.ticket_id,
          category: t.category,
          branch: t.branch,
          subject: t.subject,
          status: t.status,
          assignedTo: t.assigned_to,
          escalatedToCmd: Boolean(t.escalated_to_cmd),
          createdAt: t.created_at
        }));
        escalationsOver48h = tickets.filter(t => t.escalatedToCmd);
        welcomeKits = (kitRes.rows || []).map(k => ({
          kitId: k.kit_id,
          branch: k.branch,
          courierPartner: k.courier_partner,
          trackingNo: k.tracking_no,
          dispatchDate: k.dispatch_date,
          status: k.status,
          itemsSummary: k.items_summary
        }));

        const pckByMtg = new Map((pckRes.rows || []).map(p => [p.meeting_id, p]));
        const momByMtg = new Map((momRes.rows || []).map(m => [m.meeting_id, m]));
        meetings = (mtgRes.rows || []).map(m => {
          const p = pckByMtg.get(m.meeting_id);
          const mo = momByMtg.get(m.meeting_id);
          return {
            meetingId: m.meeting_id,
            branchCode: m.branch_code,
            branchName: m.branch_name,
            title: m.title,
            scheduledAt: m.scheduled_at_ist || (m.scheduled_at ? new Date(m.scheduled_at).toISOString() : ''),
            meetLink: m.meet_link || '',
            attendees: Array.isArray(m.attendees_json) ? m.attendees_json : [],
            topics: Array.isArray(m.topics_json) ? m.topics_json : [],
            status: m.status || 'SCHEDULED',
            recordingUrl: m.recording_url || '',
            recordingMime: m.recording_mime || '',
            precheckUrl: `/partner-precheck/${encodeURIComponent(m.meeting_id)}`,
            precheck: p ? {
              precheckId: p.precheck_id,
              submittedBy: p.submitted_by,
              submittedRole: p.submitted_role,
              totalLeads: Number(p.total_leads || 0),
              walkIns: Number(p.walk_ins || 0),
              digitalMarketingLeads: Number(p.digital_marketing_leads || 0),
              onlineMarketingLeads: Number(p.online_marketing_leads || 0),
              onlineMarketingActivities: p.online_marketing_activities || '',
              offlineMarketingLeads: Number(p.offline_marketing_leads || 0),
              offlineMarketingActivities: p.offline_marketing_activities || '',
              visitedThisMonth: Number(p.visited_this_month || 0),
              totalAdmissionsMonth: Number(p.total_admissions_month || 0),
              duesCollectionMonth: Number(p.dues_collection_month || 0),
              notes: p.notes || '',
              submittedAt: p.submitted_at
            } : null,
            mom: mo ? {
              momId: mo.mom_id,
              transcriptText: mo.transcript_text || '',
              momSummary: mo.mom_summary || '',
              keyPoints: Array.isArray(mo.key_points_json) ? mo.key_points_json : [],
              decisions: Array.isArray(mo.decisions_json) ? mo.decisions_json : [],
              actionItems: Array.isArray(mo.action_items_json) ? mo.action_items_json : [],
              aiGenerated: Boolean(mo.ai_generated),
              revisionNo: Number(mo.revision_no || 1),
              revisionHistory: Array.isArray(mo.revision_history_json) ? mo.revision_history_json : [],
              updatedBy: mo.updated_by || '',
              updatedAt: mo.updated_at
            } : null
          };
        });

        royaltyHistory = (royLedgerRes.rows || []).map(r => ({
          billingYm: r.billing_ym,
          grossRevenueRs: Number(r.gross_revenue_rs || 0),
          r9ExamDeductionsRs: Number(r.r9_exam_deductions_rs || 0),
          netRoyaltyBaseRs: Number(r.net_royalty_base_rs || 0),
          ratePct: Number(r.rate_pct || 11),
          royaltyAmountRs: Number(r.royalty_amount_rs || 0),
          gst18Rs: Number(r.gst_rs || 0),
          simChargesRs: Number(r.sim_charges_rs || 354),
          totalPayableRs: Number(r.total_payable_rs || 0),
          paymentStatus: r.payment_status,
          paidAtIso: r.paid_at ? new Date(r.paid_at).toISOString() : null,
          paymentRef: r.payment_ref || ''
        }));
      } catch (err360) {
        console.warn('[v12130] Partner 360 PG read warning:', err360 && err360.message);
      }
    } else {
      // Offline / local test fallback with clean structured demo data
      meetings = MEM_V12130.meetings.map(m => ({
        ...m,
        precheckUrl: `/partner-precheck/${encodeURIComponent(m.meetingId)}`,
        precheck: MEM_V12130.prechecks[m.meetingId] || null,
        mom: MEM_V12130.moms[m.meetingId] || null
      }));
      weeklyTrend = [
        { weekStart: '2026-11-16', leads: 14 },
        { weekStart: '2026-11-23', leads: 19 },
        { weekStart: '2026-11-30', leads: 22 },
        { weekStart: '2026-12-07', leads: 27 }
      ];
      monthlyTrend = [
        { label: '2026-10', leads: 64, admissions: 18 },
        { label: '2026-11', leads: 78, admissions: 24 },
        { label: '2026-12', leads: 48, admissions: 14 }
      ];
      monthlyHistory = [
        { monthYm: '2026-12', leads: 48, admissions: 14, grossRevenueRs: 268000, duesCollectedRs: 82000, pendingDuesRs: 64000, pctCollected: 80.7, activeStudents: 42, dropouts: 2, certsIssued: 12, certsPending: 4, studentFeedbackRating: 4.7 },
        { monthYm: '2026-11', leads: 78, admissions: 24, grossRevenueRs: 412000, duesCollectedRs: 118000, pendingDuesRs: 38000, pctCollected: 91.6, activeStudents: 38, dropouts: 1, certsIssued: 19, certsPending: 2, studentFeedbackRating: 4.6 }
      ];
      totalLeads = 126; totalVisits = 54; totalAdmissions = 38;
      totalGrossRevenueRs = 680000; totalDuesCollectedRs = 200000; totalPendingDuesRs = 102000;
      activeStudents = 42; dropoutStudents = 3; certsIssued = 31; certsPending = 6;
      sourceMap.get('Meta Ads').count = 52; sourceMap.get('Meta Ads').converted = 15;
      sourceMap.get('Walk-in').count = 34; sourceMap.get('Walk-in').converted = 14;
      sourceMap.get('Google Ads').count = 22; sourceMap.get('Google Ads').converted = 5;
      sourceMap.get('Reference').count = 18; sourceMap.get('Reference').converted = 4;
      catMap.get('IT/AI/Data').admissions = 14; catMap.get('IT/AI/Data').revenueRs = 310000;
      catMap.get('Tally/GST/SAP').admissions = 12; catMap.get('Tally/GST/SAP').revenueRs = 180000;
      catMap.get('Digital Marketing').admissions = 7; catMap.get('Digital Marketing').revenueRs = 140000;
      catMap.get('RS-CIT/Govt').admissions = 5; catMap.get('RS-CIT/Govt').revenueRs = 50000;
      admTypeMap.get('Regular').admissions = 16; admTypeMap.get('Regular').revenueRs = 290000;
      admTypeMap.get('Diploma').admissions = 12; admTypeMap.get('Diploma').revenueRs = 280000;
      admTypeMap.get('Short-Term').admissions = 10; admTypeMap.get('Short-Term').revenueRs = 110000;
      counselorMap.set('Branch Counselor', { counselor: 'Branch Counselor', leads: 126, visits: 54, admissions: 38 });
    }

    // Build Source Breakdown with % share and conversion %
    const totalSrcLeads = Array.from(sourceMap.values()).reduce((acc, s) => acc + s.count, 0) || 1;
    const leadSourceBreakdown = Array.from(sourceMap.values()).map(s => ({
      source: s.source,
      count: s.count,
      sharePct: Math.round((s.count / totalSrcLeads) * 1000) / 10,
      converted: s.converted,
      conversionPct: s.count > 0 ? Math.round((s.converted / s.count) * 1000) / 10 : 0
    }));

    // Build Conversion Funnel
    const leadToVisitPct = totalLeads > 0 ? Math.round((totalVisits / totalLeads) * 1000) / 10 : 0;
    const visitToAdmissionPct = totalVisits > 0 ? Math.round((totalAdmissions / totalVisits) * 1000) / 10 : 0;
    const leadToAdmissionPct = totalLeads > 0 ? Math.round((totalAdmissions / totalLeads) * 1000) / 10 : 0;
    const counselorWise = Array.from(counselorMap.values())
      .map(c => ({
        ...c,
        conversionPct: c.leads > 0 ? Math.round((c.admissions / c.leads) * 1000) / 10 : 0
      }))
      .sort((a, b) => b.admissions - a.admissions)
      .slice(0, 15);

    const avgTicketSizeRs = totalAdmissions > 0 ? Math.round(totalGrossRevenueRs / totalAdmissions) : 0;
    const overallPctCollected = (totalGrossRevenueRs + totalPendingDuesRs) > 0
      ? Math.round((totalGrossRevenueRs / (totalGrossRevenueRs + totalPendingDuesRs)) * 1000) / 10
      : 100;

    // Auto-compute Past-Month Automated Royalty (7% / 11% Day-3 11:59:59 PM IST / 15%)
    const prevYm = prevMonthYmIst();
    const prevMonthRow = monthlyHistory.find(m => m.monthYm === prevYm) || monthlyHistory[0] || { grossRevenueRs: 0 };
    const existingPaidLedger = royaltyHistory.find(r => r.billingYm === prevYm && r.paymentStatus === 'PAID')
      || MEM_V12130.royaltyLedger[`${partner.branchCode}::${prevYm}`];
    const currentRoyalty = computeAutoRoyaltyV12130({
      billingYm: prevYm,
      grossRevenueRs: prevMonthRow.grossRevenueRs || 0,
      r9ExamDeductionsRs: existingPaidLedger ? existingPaidLedger.r9ExamDeductionsRs : 0,
      isTier7Partner: partner.isTier7Partner,
      paidAtIso: existingPaidLedger && existingPaidLedger.paidAtIso ? existingPaidLedger.paidAtIso : null
    });

    // Build month-by-month royalty history if none in ledger yet
    const computedRoyaltyHistory = royaltyHistory.length > 0
      ? royaltyHistory
      : monthlyHistory.slice(0, 6).map(m => computeAutoRoyaltyV12130({
          billingYm: m.monthYm,
          grossRevenueRs: m.grossRevenueRs,
          r9ExamDeductionsRs: 0,
          isTier7Partner: partner.isTier7Partner
        }));

    // Auto-flagged Red-Flag Alerts
    const redFlagAlerts = [];
    if (totalLeads >= 10 && leadToAdmissionPct < 15) {
      redFlagAlerts.push({ code: 'CONVERSION_DROP', severity: 'HIGH', title: 'Low Lead → Admission Conversion', detail: `Conversion is ${leadToAdmissionPct}% (target >= 15%). Audit counselor follow-ups.` });
    }
    if (totalPendingDuesRs > 50000 || overallPctCollected < 75) {
      redFlagAlerts.push({ code: 'OVERDUE_DUES', severity: 'HIGH', title: 'Pending Student Dues Alert', detail: `₹${totalPendingDuesRs.toLocaleString('en-IN')} pending (${overallPctCollected}% collected).` });
    }
    if (certsPending >= 5) {
      redFlagAlerts.push({ code: 'CERTS_PENDING', severity: 'MEDIUM', title: 'Pending Certificates Backlog', detail: `${certsPending} student certificates awaiting fee clearance / issue.` });
    }
    if (!currentRoyalty.isPaid) {
      redFlagAlerts.push({
        code: currentRoyalty.isPastDay3Cutoff ? 'ROYALTY_15_PCT_ESCALATED' : 'ROYALTY_CUTOFF_APPROACHING',
        severity: currentRoyalty.isPastDay3Cutoff ? 'HIGH' : 'MEDIUM',
        title: currentRoyalty.isPastDay3Cutoff ? 'Royalty Escalated to 15% (Post Day-3 Midnight IST)' : 'Approaching Day-3 11:59:59 PM IST Royalty Cutoff',
        detail: `${currentRoyalty.billingYm} payable ₹${currentRoyalty.totalPayableRs.toLocaleString('en-IN')} at ${currentRoyalty.ratePct}% — ${currentRoyalty.countdownText}`
      });
    }

    const livePgActualsThisMonth = await computeLiveBranchPgActuals(pool, partner, curMonthYmIst());

    return res.json({
      ok: true,
      version: 'v12.1.30',
      period,
      generatedAtIst: nowIstStr(),
      partner,
      staffRoster,
      leadInflowTrend: {
        weekly: weeklyTrend,
        monthly: monthlyTrend
      },
      leadSourceBreakdown,
      admissionMix: {
        byCategory: Array.from(catMap.values()),
        byAdmissionType: Array.from(admTypeMap.values()),
        avgTicketSizeRs
      },
      conversionFunnel: {
        leads: totalLeads,
        visits: totalVisits,
        admissions: totalAdmissions,
        leadToVisitPct,
        visitToAdmissionPct,
        leadToAdmissionPct,
        counselorWise
      },
      businessHealthLedger: {
        summary: {
          totalAdmissions,
          grossRevenueRs: totalGrossRevenueRs,
          duesCollectedRs: totalDuesCollectedRs,
          pendingDuesRs: totalPendingDuesRs,
          pctCollected: overallPctCollected,
          activeStudents,
          dropoutStudents,
          certsIssued,
          certsPending,
          studentFeedbackRating
        },
        monthlyHistory,
        redFlagAlerts
      },
      royalty: {
        current: currentRoyalty,
        history: computedRoyaltyHistory
      },
      livePgActualsThisMonth,
      supportTimeline: {
        tickets,
        welcomeKits,
        escalationsOver48h,
        meetings
      }
    });
  });

  // =========================================================================
  // 4. TRACK B3: PARTNER MEETINGS, CUSTOM TOPICS, PRE-CHECK INTAKE,
  //    RECORDING, GEMINI AI TRANSCRIPT & EDITABLE PERSISTENT MOMS
  // =========================================================================
  app.get('/api/v12130/partners/meetings', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;
    const pool = getPool();
    await ensureTablesV12130(pool);
    const branchKey = cleanLow(req.query.branchCode || req.query.branch || '');
    if (pool && typeof pool.query === 'function') {
      const r = await pool.query(
        branchKey
          ? `SELECT * FROM partner_meetings WHERE LOWER(TRIM(branch_code)) = $1 OR LOWER(TRIM(branch_name)) = $1 ORDER BY scheduled_at DESC LIMIT 60`
          : `SELECT * FROM partner_meetings ORDER BY scheduled_at DESC LIMIT 60`,
        branchKey ? [branchKey] : []
      ).catch(() => ({ rows: [] }));
      return res.json({ ok: true, count: (r.rows || []).length, meetings: r.rows || [] });
    }
    const list = MEM_V12130.meetings.filter(m => !branchKey || cleanLow(m.branchCode) === branchKey || cleanLow(m.branchName) === branchKey);
    return res.json({ ok: true, count: list.length, meetings: list });
  });

  app.post('/api/v12130/partners/meetings', async (req, res) => {
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;
    const pool = getPool();
    await ensureTablesV12130(pool);

    const b = req.body || {};
    const branchCode = cleanStr(b.branchCode || b.branchName);
    const branchName = cleanStr(b.branchName || b.branchCode);
    if (!branchCode) return res.status(400).json({ ok: false, error: 'branchCode / branchName is required.' });

    const meetingId = 'MTG-' + Date.now().toString(36).toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
    const title = cleanStr(b.title) || `Partner Review Meeting — ${branchName}`;
    const scheduledAtRaw = cleanStr(b.scheduledAt) || nowIstStr();
    const meetLink = cleanStr(b.meetLink || '');
    const attendees = Array.isArray(b.attendees) ? b.attendees.map(cleanStr).filter(Boolean) : cleanStr(b.attendees).split(',').map(cleanStr).filter(Boolean);
    const topics = Array.isArray(b.topics) ? b.topics.map(cleanStr).filter(Boolean) : cleanStr(b.topics).split('\n').map(cleanStr).filter(Boolean);

    const precheckPath = `/partner-precheck/${encodeURIComponent(meetingId)}`;
    const precheckFullUrl = `https://portal.samyakinfotech.com${precheckPath}`;
    const waText = encodeURIComponent(`Namaste! Your Samyak Partner Review Meeting (${title}) is scheduled for ${scheduledAtRaw}. Please fill your Pre-Meeting Branch Data Form before the call: ${precheckFullUrl}`);
    const whatsappShareUrl = `https://wa.me/?text=${waText}`;

    const record = {
      meetingId,
      branchCode,
      branchName,
      title,
      scheduledAt: scheduledAtRaw,
      meetLink,
      attendees: attendees.length ? attendees : ['Priyanka Joshi', 'Partner Owner', 'Branch Counselor'],
      topics: topics.length ? topics : ['Monthly Lead & Conversion Review', 'Dues Collection & Royalty Status'],
      status: 'SCHEDULED',
      recordingUrl: '',
      recordingMime: '',
      precheckUrl: precheckPath,
      precheckFullUrl,
      whatsappShareUrl,
      createdBy: viewer.email,
      createdAt: nowIstStr(),
      updatedAt: nowIstStr()
    };

    let savedPgMtg = false;
    if (pool && typeof pool.query === 'function') {
      try {
        const schedTs = !isNaN(new Date(scheduledAtRaw).getTime()) ? new Date(scheduledAtRaw) : new Date();
        await pool.query(
          `INSERT INTO partner_meetings (meeting_id, branch_code, branch_name, title, scheduled_at, scheduled_at_ist, meet_link, attendees_json, topics_json, status, created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,'SCHEDULED',$10)`,
          [meetingId, branchCode, branchName, title, schedTs, scheduledAtRaw, meetLink, JSON.stringify(record.attendees), JSON.stringify(record.topics), viewer.email]
        );
        await bumpMutationEpoch('partner_meetings');
        savedPgMtg = true;
      } catch (_ePgMtg) {}
    }
    if (!savedPgMtg) {
      MEM_V12130.meetings.unshift(record);
    }

    return res.json({ ok: true, meeting: record });
  });

  app.patch('/api/v12130/partners/meetings/:id', async (req, res) => {
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;
    const pool = getPool();
    await ensureTablesV12130(pool);

    const meetingId = cleanStr(req.params.id);
    const b = req.body || {};
    const topics = Array.isArray(b.topics) ? b.topics.map(cleanStr).filter(Boolean) : null;
    const attendees = Array.isArray(b.attendees) ? b.attendees.map(cleanStr).filter(Boolean) : null;
    const meetLink = b.meetLink != null ? cleanStr(b.meetLink) : null;
    const status = b.status ? cleanStr(b.status).toUpperCase() : null;
    const recordingUrl = b.recordingUrl != null ? cleanStr(b.recordingUrl) : null;

    if (pool && typeof pool.query === 'function') {
      const r = await pool.query(
        `UPDATE partner_meetings
            SET topics_json = COALESCE($2::jsonb, topics_json),
                attendees_json = COALESCE($3::jsonb, attendees_json),
                meet_link = COALESCE($4, meet_link),
                status = COALESCE($5, status),
                recording_url = COALESCE($6, recording_url),
                updated_at = NOW()
          WHERE meeting_id = $1
          RETURNING *`,
        [
          meetingId,
          topics ? JSON.stringify(topics) : null,
          attendees ? JSON.stringify(attendees) : null,
          meetLink,
          status,
          recordingUrl
        ]
      );
      if (!r.rows || !r.rows.length) return res.status(404).json({ ok: false, error: 'Meeting not found.' });
      await bumpMutationEpoch('partner_meetings');
      return res.json({ ok: true, meeting: r.rows[0] });
    }

    const m = MEM_V12130.meetings.find(x => x.meetingId === meetingId);
    if (!m) return res.status(404).json({ ok: false, error: 'Meeting not found.' });
    if (topics) m.topics = topics;
    if (attendees) m.attendees = attendees;
    if (meetLink !== null) m.meetLink = meetLink;
    if (status) m.status = status;
    if (recordingUrl !== null) m.recordingUrl = recordingUrl;
    m.updatedAt = nowIstStr();
    return res.json({ ok: true, meeting: m });
  });

  // Pre-Meeting Intake Form GET (with side-by-side Portal PG actuals!) & POST
  app.get('/api/v12130/partners/meetings/:id/precheck', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = getPool();
    await ensureTablesV12130(pool);
    const meetingId = cleanStr(req.params.id);

    let meeting = null;
    let precheck = null;
    if (pool && typeof pool.query === 'function') {
      const [mR, pR] = await Promise.all([
        pool.query(`SELECT * FROM partner_meetings WHERE meeting_id = $1 LIMIT 1`, [meetingId]).catch(() => ({ rows: [] })),
        pool.query(`SELECT * FROM partner_meeting_precheck WHERE meeting_id = $1 LIMIT 1`, [meetingId]).catch(() => ({ rows: [] }))
      ]);
      if (mR.rows && mR.rows[0]) {
        const m = mR.rows[0];
        meeting = {
          meetingId: m.meeting_id,
          branchCode: m.branch_code,
          branchName: m.branch_name,
          title: m.title,
          scheduledAt: m.scheduled_at_ist || m.scheduled_at,
          topics: Array.isArray(m.topics_json) ? m.topics_json : []
        };
      }
      if (pR.rows && pR.rows[0]) precheck = pR.rows[0];
    } else {
      meeting = MEM_V12130.meetings.find(x => x.meetingId === meetingId) || null;
      precheck = MEM_V12130.prechecks[meetingId] || null;
    }

    if (!meeting) return res.status(404).json({ ok: false, error: 'Meeting not found.' });
    const partner = await resolvePartnerMeta(pool, meeting.branchCode || meeting.branchName);
    const livePgActuals = await computeLiveBranchPgActuals(pool, partner, curMonthYmIst());
    return res.json({ ok: true, meeting, precheck, livePgActuals });
  });

  app.post('/api/v12130/partners/meetings/:id/precheck', async (req, res) => {
    const pool = getPool();
    await ensureTablesV12130(pool);
    const meetingId = cleanStr(req.params.id);
    const b = req.body || {};

    let branchCode = cleanStr(b.branchCode || '');
    if (!branchCode) {
      if (pool && typeof pool.query === 'function') {
        const mR = await pool.query(`SELECT branch_code FROM partner_meetings WHERE meeting_id = $1 LIMIT 1`, [meetingId]).catch(() => ({ rows: [] }));
        branchCode = (mR.rows && mR.rows[0] && mR.rows[0].branch_code) || 'PARTNER-CENTER';
      } else {
        const m = MEM_V12130.meetings.find(x => x.meetingId === meetingId);
        branchCode = (m && m.branchCode) || 'PARTNER-CENTER';
      }
    }

    const rec = {
      precheckId: 'PCK-' + Date.now().toString(36).toUpperCase(),
      meetingId,
      branchCode,
      submittedBy: cleanStr(b.submittedBy || b.email || 'Partner / Counselor'),
      submittedRole: cleanStr(b.submittedRole || 'Partner / Counselor'),
      totalLeads: Math.max(0, Math.round(numVal(b.totalLeads))),
      walkIns: Math.max(0, Math.round(numVal(b.walkIns))),
      digitalMarketingLeads: Math.max(0, Math.round(numVal(b.digitalMarketingLeads))),
      onlineMarketingLeads: Math.max(0, Math.round(numVal(b.onlineMarketingLeads))),
      onlineMarketingActivities: cleanStr(b.onlineMarketingActivities || ''),
      offlineMarketingLeads: Math.max(0, Math.round(numVal(b.offlineMarketingLeads))),
      offlineMarketingActivities: cleanStr(b.offlineMarketingActivities || ''),
      visitedThisMonth: Math.max(0, Math.round(numVal(b.visitedThisMonth))),
      totalAdmissionsMonth: Math.max(0, Math.round(numVal(b.totalAdmissionsMonth))),
      duesCollectionMonth: Math.max(0, Math.round(numVal(b.duesCollectionMonth))),
      notes: cleanStr(b.notes || ''),
      submittedAt: nowIstStr()
    };

    let savedPgPck = false;
    if (pool && typeof pool.query === 'function') {
      try {
        await pool.query(
          `INSERT INTO partner_meeting_precheck (
             precheck_id, meeting_id, branch_code, submitted_by, submitted_role,
             total_leads, walk_ins, digital_marketing_leads, online_marketing_leads,
             online_marketing_activities, offline_marketing_leads, offline_marketing_activities,
             visited_this_month, total_admissions_month, dues_collection_month, notes, submitted_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,NOW())
           ON CONFLICT (meeting_id) DO UPDATE SET
             submitted_by = EXCLUDED.submitted_by,
             submitted_role = EXCLUDED.submitted_role,
             total_leads = EXCLUDED.total_leads,
             walk_ins = EXCLUDED.walk_ins,
             digital_marketing_leads = EXCLUDED.digital_marketing_leads,
             online_marketing_leads = EXCLUDED.online_marketing_leads,
             online_marketing_activities = EXCLUDED.online_marketing_activities,
             offline_marketing_leads = EXCLUDED.offline_marketing_leads,
             offline_marketing_activities = EXCLUDED.offline_marketing_activities,
             visited_this_month = EXCLUDED.visited_this_month,
             total_admissions_month = EXCLUDED.total_admissions_month,
             dues_collection_month = EXCLUDED.dues_collection_month,
             notes = EXCLUDED.notes,
             submitted_at = NOW()`,
          [
            rec.precheckId, rec.meetingId, rec.branchCode, rec.submittedBy, rec.submittedRole,
            rec.totalLeads, rec.walkIns, rec.digitalMarketingLeads, rec.onlineMarketingLeads,
            rec.onlineMarketingActivities, rec.offlineMarketingLeads, rec.offlineMarketingActivities,
            rec.visitedThisMonth, rec.totalAdmissionsMonth, rec.duesCollectionMonth, rec.notes
          ]
        );
        await bumpMutationEpoch('partner_meeting_precheck');
        savedPgPck = true;
      } catch (_ePgPck) {}
    }
    if (!savedPgPck) {
      MEM_V12130.prechecks[meetingId] = rec;
    }

    const partner = await resolvePartnerMeta(pool, branchCode);
    const livePgActuals = await computeLiveBranchPgActuals(pool, partner, curMonthYmIst());
    return res.json({ ok: true, precheck: rec, livePgActuals });
  });

  // Standalone Shareable Partner Pre-Meeting Intake Form Page (/partner-precheck/:meetingId)
  app.get('/partner-precheck/:meetingId', async (req, res) => {
    const meetingId = cleanStr(req.params.meetingId);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Samyak Partner Pre-Meeting Intake Form</title>
  <style>
    body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:20px;}
    .card{max-width:720px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:22px;box-shadow:0 8px 24px rgba(15,23,42,.06);}
    h1{margin:0 0 6px;font-size:20px;color:#0f766e;}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:14px;}
    label{display:block;font-size:12px;font-weight:800;color:#334155;margin-bottom:4px;}
    input,textarea{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;}
    button{margin-top:16px;background:#0f766e;color:#fff;border:none;border-radius:10px;padding:11px 18px;font-size:14px;font-weight:800;cursor:pointer;}
  </style>
</head>
<body>
  <div class="card">
    <h1>🤝 Samyak Partner Pre-Meeting Intake Form</h1>
    <div id="mtgMeta" style="font-size:12.5px;color:#475569;margin-bottom:10px;">Meeting ID: <strong>${escHtml(meetingId)}</strong> · Please submit accurate branch figures before your Partner Support review call.</div>
    <form id="pckForm">
      <div class="grid">
        <div><label>Your Name *</label><input name="submittedBy" required placeholder="Partner / Counselor Name" /></div>
        <div><label>Role</label><input name="submittedRole" value="Partner / Branch Counselor" /></div>
        <div><label>Total Leads (This Month) *</label><input type="number" name="totalLeads" min="0" value="0" required /></div>
        <div><label>Walk-ins *</label><input type="number" name="walkIns" min="0" value="0" required /></div>
        <div><label>Digital Marketing Leads</label><input type="number" name="digitalMarketingLeads" min="0" value="0" /></div>
        <div><label>Online Marketing Leads</label><input type="number" name="onlineMarketingLeads" min="0" value="0" /></div>
        <div><label>Offline Marketing Leads</label><input type="number" name="offlineMarketingLeads" min="0" value="0" /></div>
        <div><label>Visited This Month *</label><input type="number" name="visitedThisMonth" min="0" value="0" required /></div>
        <div><label>Total Admissions (This Month) *</label><input type="number" name="totalAdmissionsMonth" min="0" value="0" required /></div>
        <div><label>Dues Collection This Month (₹) *</label><input type="number" name="duesCollectionMonth" min="0" value="0" required /></div>
      </div>
      <div style="margin-top:12px;"><label>Online Marketing Activities</label><textarea name="onlineMarketingActivities" rows="2" placeholder="Meta Ads, Google Ads, Reels, GMB posts..."></textarea></div>
      <div style="margin-top:10px;"><label>Offline Marketing Activities</label><textarea name="offlineMarketingActivities" rows="2" placeholder="Seminars, flyers, college camps, hoardings..."></textarea></div>
      <div style="margin-top:10px;"><label>Support / Agenda Notes</label><textarea name="notes" rows="2" placeholder="Topics you want Priyanka / Partner Support to cover..."></textarea></div>
      <button type="submit">✅ Submit Pre-Meeting Intake</button>
      <div id="pckMsg" style="margin-top:12px;font-weight:800;font-size:13px;"></div>
    </form>
  </div>
  <script>
    fetch('/api/v12130/partners/meetings/${encodeURIComponent(meetingId)}/precheck').then(r=>r.json()).then(function(d){
      if(d && d.meeting){
        document.getElementById('mtgMeta').innerHTML = '<strong>'+d.meeting.branchName+'</strong> · '+d.meeting.title+' ('+d.meeting.scheduledAt+')';
      }
    }).catch(function(){});
    document.getElementById('pckForm').addEventListener('submit', function(e){
      e.preventDefault();
      var fd = new FormData(this);
      var obj = {};
      fd.forEach(function(v,k){ obj[k]=v; });
      fetch('/api/v12130/partners/meetings/${encodeURIComponent(meetingId)}/precheck', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(obj)
      }).then(r=>r.json()).then(function(res){
        document.getElementById('pckMsg').style.color = res.ok ? '#059669' : '#dc2626';
        document.getElementById('pckMsg').textContent = res.ok ? '✅ Submitted! Your figures are now visible side-by-side with Portal actuals on Priyanka’s meeting screen.' : (res.error || 'Failed');
      });
    });
  </script>
</body>
</html>`);
  });

  // Upload / Attach Recording (MediaRecorder base64 audio OR Meet / Drive recording URL)
  app.post('/api/v12130/partners/meetings/:id/recording', async (req, res) => {
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;
    const pool = getPool();
    await ensureTablesV12130(pool);

    const meetingId = cleanStr(req.params.id);
    const b = req.body || {};
    const recordingUrl = cleanStr(b.recordingUrl || '');
    const recordingBase64 = cleanStr(b.recordingBase64 || '');
    const recordingMime = cleanStr(b.recordingMime || 'audio/webm');
    const byteLen = recordingBase64 ? Buffer.from(recordingBase64.replace(/^data:[^;]+;base64,/, ''), 'base64').length : 0;

    if (!recordingUrl && !recordingBase64) {
      return res.status(400).json({ ok: false, error: 'Provide recordingUrl (Meet/Drive link) or recordingBase64 (MediaRecorder audio).' });
    }

    const storedUrl = recordingUrl || `in-portal-audio://${meetingId}/${Date.now()}.${recordingMime.includes('mp4') ? 'mp4' : 'webm'}`;
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `UPDATE partner_meetings
            SET recording_url = $2,
                recording_mime = $3,
                recording_base64_meta = $4::jsonb,
                status = CASE WHEN status = 'SCHEDULED' THEN 'RECORDED' ELSE status END,
                updated_at = NOW()
          WHERE meeting_id = $1`,
        [meetingId, storedUrl, recordingMime, JSON.stringify({ byteLen, uploadedBy: viewer.email, uploadedAt: nowIstStr() })]
      );
      await bumpMutationEpoch('partner_meetings');
    } else {
      const m = MEM_V12130.meetings.find(x => x.meetingId === meetingId);
      if (m) { m.recordingUrl = storedUrl; m.recordingMime = recordingMime; m.status = 'RECORDED'; }
    }

    return res.json({ ok: true, meetingId, recordingUrl: storedUrl, recordingMime, byteLen });
  });

  // POST /api/v12130/partners/meetings/:id/transcribe — Gemini AI Transcript + Structured MOM Draft
  app.post('/api/v12130/partners/meetings/:id/transcribe', async (req, res) => {
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;
    const pool = getPool();
    await ensureTablesV12130(pool);

    const meetingId = cleanStr(req.params.id);
    const b = req.body || {};
    let branchCode = cleanStr(b.branchCode || '');
    let branchName = cleanStr(b.branchName || '');
    let topics = [];

    if (pool && typeof pool.query === 'function') {
      const mR = await pool.query(`SELECT branch_code, branch_name, topics_json FROM partner_meetings WHERE meeting_id = $1 LIMIT 1`, [meetingId]).catch(() => ({ rows: [] }));
      if (mR.rows && mR.rows[0]) {
        branchCode = branchCode || mR.rows[0].branch_code;
        branchName = branchName || mR.rows[0].branch_name;
        topics = Array.isArray(mR.rows[0].topics_json) ? mR.rows[0].topics_json : [];
      }
    } else {
      const m = MEM_V12130.meetings.find(x => x.meetingId === meetingId);
      if (m) { branchCode = branchCode || m.branchCode; branchName = branchName || m.branchName; topics = m.topics || []; }
    }

    const rawNotesOrAudioText = cleanStr(b.rawTranscript || b.notes || b.audioSummary || '');
    const audioBase64 = cleanStr(b.audioBase64 || '').replace(/^data:[^;]+;base64,/, '');
    const audioMime = cleanStr(b.audioMime || 'audio/webm');

    let transcriptText = rawNotesOrAudioText;
    let momSummary = '';
    let keyPoints = [];
    let decisions = [];
    let actionItems = [];
    let aiEngine = 'STRUCTURED_FALLBACK';

    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || '';
    if (geminiKey && (audioBase64 || rawNotesOrAudioText)) {
      try {
        const parts = [{
          text: `You are Samyak IT Solutions Partner Support MOM AI. Return STRICT JSON only with keys: transcriptText (string), momSummary (string), keyPoints (string[]), decisions (string[]), actionItems (array of {owner, task, dueDate, status}). Branch: ${branchName}. Agenda topics: ${topics.join('; ')}. ${rawNotesOrAudioText ? 'Meeting Notes/Audio Transcript: ' + rawNotesOrAudioText : 'Transcribe the attached meeting audio accurately in English/Hinglish and draft structured MOM.'}`
        }];
        if (audioBase64 && audioBase64.length <= 8000000) {
          parts.push({ inline_data: { mime_type: audioMime, data: audioBase64 } });
        }
        const gRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
          })
        });
        if (gRes.ok) {
          const gJson = await gRes.json();
          const txt = gJson && gJson.candidates && gJson.candidates[0] && gJson.candidates[0].content && gJson.candidates[0].content.parts && gJson.candidates[0].content.parts[0] && gJson.candidates[0].content.parts[0].text;
          if (txt) {
            const parsed = JSON.parse(txt);
            transcriptText = cleanStr(parsed.transcriptText || transcriptText);
            momSummary = cleanStr(parsed.momSummary || '');
            keyPoints = Array.isArray(parsed.keyPoints) ? parsed.keyPoints.map(cleanStr).filter(Boolean) : [];
            decisions = Array.isArray(parsed.decisions) ? parsed.decisions.map(cleanStr).filter(Boolean) : [];
            actionItems = Array.isArray(parsed.actionItems) ? parsed.actionItems : [];
            aiEngine = 'GEMINI_2_5_FLASH';
          }
        }
      } catch (eGem) {
        console.warn('[v12130] Gemini transcribe fallback:', eGem && eGem.message);
      }
    }

    if (!momSummary) {
      transcriptText = transcriptText || `Partner review call recorded for ${branchName || branchCode}. Discussed topics: ${(topics.length ? topics : ['Lead inflow', 'Conversion funnel', 'Dues & Day-3 Royalty']).join('; ')}.`;
      momSummary = `AI-structured MOM for ${branchName || branchCode}: Reviewed weekly/monthly lead funnel, counselor follow-ups, pending dues collection, and on-time Day-3 (11:59:59 PM IST) 11% royalty compliance.`;
      keyPoints = topics.length ? topics : [
        'Verified Pre-Meeting Partner figures side-by-side against live Portal PG actuals',
        'Reviewed Lead → Visit → Admission conversion funnel and course mix',
        'Confirmed Day-3 11:59:59 PM IST cutoff for 11% royalty (15% from Day 4)'
      ];
      decisions = [
        'Maintain <15-min callback SLA on Meta & Google Ad leads',
        'Upload R9 third-party/Govt exam fee proofs before month-end'
      ];
      actionItems = [
        { owner: 'Branch Counselor', task: 'Follow up all open visited prospects & pending dues', dueDate: nowIstDate().toISOString().slice(0, 10), status: 'OPEN' },
        { owner: 'Priyanka Joshi', task: 'Track next review checkpoint & publish MOM on Partner 360°', dueDate: nowIstDate().toISOString().slice(0, 10), status: 'OPEN' }
      ];
    }

    const momId = 'MOM-' + Date.now().toString(36).toUpperCase();
    const revEntry = { revisionNo: 1, updatedBy: viewer.email, updatedAt: nowIstStr(), note: `AI Transcript & Draft (${aiEngine})` };
    let savedMom = {
      momId,
      meetingId,
      branchCode: branchCode || 'PARTNER-CENTER',
      transcriptText,
      momSummary,
      keyPoints,
      decisions,
      actionItems,
      aiGenerated: true,
      aiEngine,
      revisionNo: 1,
      revisionHistory: [revEntry],
      updatedBy: viewer.email,
      updatedAt: nowIstStr()
    };

    let savedPgTr = false;
    if (pool && typeof pool.query === 'function') {
      try {
        const exR = await pool.query(`SELECT revision_no, revision_history_json FROM partner_meeting_moms WHERE meeting_id = $1 LIMIT 1`, [meetingId]).catch(() => ({ rows: [] }));
        const prevRev = (exR.rows && exR.rows[0] && Number(exR.rows[0].revision_no || 0)) || 0;
        const prevHist = (exR.rows && exR.rows[0] && Array.isArray(exR.rows[0].revision_history_json)) ? exR.rows[0].revision_history_json : [];
        const nextRev = prevRev + 1;
        const nextHist = [...prevHist, { ...revEntry, revisionNo: nextRev }];
        await pool.query(
          `INSERT INTO partner_meeting_moms (
             mom_id, meeting_id, branch_code, transcript_text, mom_summary,
             key_points_json, decisions_json, action_items_json, ai_generated,
             revision_no, revision_history_json, updated_by, updated_at
           ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,TRUE,$9,$10::jsonb,$11,NOW())
           ON CONFLICT (meeting_id) DO UPDATE SET
             transcript_text = EXCLUDED.transcript_text,
             mom_summary = EXCLUDED.mom_summary,
             key_points_json = EXCLUDED.key_points_json,
             decisions_json = EXCLUDED.decisions_json,
             action_items_json = EXCLUDED.action_items_json,
             ai_generated = TRUE,
             revision_no = EXCLUDED.revision_no,
             revision_history_json = EXCLUDED.revision_history_json,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [momId, meetingId, savedMom.branchCode, transcriptText, momSummary, JSON.stringify(keyPoints), JSON.stringify(decisions), JSON.stringify(actionItems), nextRev, JSON.stringify(nextHist), viewer.email]
        );
        await pool.query(`UPDATE partner_meetings SET status = 'COMPLETED', updated_at = NOW() WHERE meeting_id = $1`, [meetingId]).catch(() => {});
        await bumpMutationEpoch('partner_meeting_moms');
        savedMom.revisionNo = nextRev;
        savedMom.revisionHistory = nextHist;
        savedPgTr = true;
      } catch (_ePgTr) {}
    }
    if (!savedPgTr) {
      MEM_V12130.moms[meetingId] = savedMom;
    }

    return res.json({ ok: true, aiEngine, mom: savedMom });
  });

  // PUT /api/v12130/partners/meetings/:id/mom — Editable Persistent MOM with Revision History
  app.put('/api/v12130/partners/meetings/:id/mom', async (req, res) => {
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;
    const pool = getPool();
    await ensureTablesV12130(pool);

    const meetingId = cleanStr(req.params.id);
    const b = req.body || {};
    let branchCode = cleanStr(b.branchCode || '');
    const transcriptText = cleanStr(b.transcriptText || '');
    const momSummary = cleanStr(b.momSummary || '');
    const keyPoints = Array.isArray(b.keyPoints) ? b.keyPoints.map(cleanStr).filter(Boolean) : cleanStr(b.keyPoints).split('\n').map(cleanStr).filter(Boolean);
    const decisions = Array.isArray(b.decisions) ? b.decisions.map(cleanStr).filter(Boolean) : cleanStr(b.decisions).split('\n').map(cleanStr).filter(Boolean);
    const actionItems = Array.isArray(b.actionItems) ? b.actionItems : [];
    const editNote = cleanStr(b.editNote || 'Edited MOM');

    if (!momSummary && !transcriptText && !keyPoints.length) {
      return res.status(400).json({ ok: false, error: 'MOM summary, key points, or transcript is required.' });
    }

    if (pool && typeof pool.query === 'function') {
      try {
        if (!branchCode) {
          const mR = await pool.query(`SELECT branch_code FROM partner_meetings WHERE meeting_id = $1 LIMIT 1`, [meetingId]).catch(() => ({ rows: [] }));
          branchCode = (mR.rows && mR.rows[0] && mR.rows[0].branch_code) || 'PARTNER-CENTER';
        }
        const exR = await pool.query(`SELECT mom_id, revision_no, revision_history_json FROM partner_meeting_moms WHERE meeting_id = $1 LIMIT 1`, [meetingId]).catch(() => ({ rows: [] }));
        const momId = (exR.rows && exR.rows[0] && exR.rows[0].mom_id) || ('MOM-' + Date.now().toString(36).toUpperCase());
        const prevRev = (exR.rows && exR.rows[0] && Number(exR.rows[0].revision_no || 0)) || 0;
        const prevHist = (exR.rows && exR.rows[0] && Array.isArray(exR.rows[0].revision_history_json)) ? exR.rows[0].revision_history_json : [];
        const nextRev = prevRev + 1;
        const nextHist = [...prevHist, { revisionNo: nextRev, updatedBy: viewer.email, updatedAt: nowIstStr(), note: editNote }];

        await pool.query(
          `INSERT INTO partner_meeting_moms (
             mom_id, meeting_id, branch_code, transcript_text, mom_summary,
             key_points_json, decisions_json, action_items_json, ai_generated,
             revision_no, revision_history_json, updated_by, updated_at
           ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8::jsonb,FALSE,$9,$10::jsonb,$11,NOW())
           ON CONFLICT (meeting_id) DO UPDATE SET
             transcript_text = EXCLUDED.transcript_text,
             mom_summary = EXCLUDED.mom_summary,
             key_points_json = EXCLUDED.key_points_json,
             decisions_json = EXCLUDED.decisions_json,
             action_items_json = EXCLUDED.action_items_json,
             revision_no = EXCLUDED.revision_no,
             revision_history_json = EXCLUDED.revision_history_json,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [momId, meetingId, branchCode, transcriptText, momSummary, JSON.stringify(keyPoints), JSON.stringify(decisions), JSON.stringify(actionItems), nextRev, JSON.stringify(nextHist), viewer.email]
        );
        await bumpMutationEpoch('partner_meeting_moms');
        return res.json({
          ok: true,
          mom: {
            momId, meetingId, branchCode, transcriptText, momSummary, keyPoints, decisions, actionItems,
            revisionNo: nextRev, revisionHistory: nextHist, updatedBy: viewer.email, updatedAt: nowIstStr()
          }
        });
      } catch (_ePgMom) {}
    }

    const prev = MEM_V12130.moms[meetingId];
    const nextRev = prev ? Number(prev.revisionNo || 1) + 1 : 1;
    const nextHist = [...((prev && prev.revisionHistory) || []), { revisionNo: nextRev, updatedBy: viewer.email, updatedAt: nowIstStr(), note: editNote }];
    const updated = {
      momId: (prev && prev.momId) || ('MOM-' + Date.now().toString(36).toUpperCase()),
      meetingId,
      branchCode: branchCode || (prev && prev.branchCode) || 'PARTNER-CENTER',
      transcriptText,
      momSummary,
      keyPoints,
      decisions,
      actionItems,
      revisionNo: nextRev,
      revisionHistory: nextHist,
      updatedBy: viewer.email,
      updatedAt: nowIstStr()
    };
    MEM_V12130.moms[meetingId] = updated;
    return res.json({ ok: true, mom: updated });
  });

  // =========================================================================
  // 5. TRACK B4: AUTOMATED MONTHLY ROYALTY CALCULATOR (7% / 11% DAY-3 MIDNIGHT / 15%)
  // =========================================================================
  app.get('/api/v12130/partners/:branchKey/royalty', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;
    const pool = getPool();
    await ensureTablesV12130(pool);

    const partner = await resolvePartnerMeta(pool, req.params.branchKey);
    if (pool && typeof pool.query === 'function' && !partner.found) return res.status(404).json({ ok: false, code: 'PARTNER_BRANCH_NOT_FOUND_V12178', error: 'Branch not found — use its exact branch code or full name.' });
    const billingYm = /^\d{4}-\d{2}$/.test(cleanStr(req.query.monthYm)) ? cleanStr(req.query.monthYm) : prevMonthYmIst();
    const r9Ded = Math.max(0, numVal(req.query.r9ExamDeductionsRs));
    const simulateIso = cleanStr(req.query.simulateIso || '');
    const evalNowMs = simulateIso && !isNaN(new Date(simulateIso).getTime()) ? new Date(simulateIso).getTime() : Date.now();
    const overrideTier7 = req.query.tier7 === '1' ? true : (req.query.tier7 === '0' ? false : partner.isTier7Partner);

    const pgActuals = await computeLiveBranchPgActuals(pool, partner, billingYm);
    const gross = req.query.grossRevenueRs != null ? numVal(req.query.grossRevenueRs) : pgActuals.grossRevenueMonthRs;

    let paidAtIso = null;
    if (pool && typeof pool.query === 'function') {
      const lr = await pool.query(
        `SELECT paid_at, r9_exam_deductions_rs, payment_status FROM partner_royalty_ledger_v12130 WHERE LOWER(TRIM(branch_code)) = $1 AND billing_ym = $2 LIMIT 1`,
        [cleanLow(partner.branchCode), billingYm]
      ).catch(() => ({ rows: [] }));
      if (lr.rows && lr.rows[0] && lr.rows[0].payment_status === 'PAID' && lr.rows[0].paid_at) {
        paidAtIso = new Date(lr.rows[0].paid_at).toISOString();
      }
    } else {
      const ml = MEM_V12130.royaltyLedger[`${partner.branchCode}::${billingYm}`];
      if (ml && ml.paymentStatus === 'PAID') paidAtIso = ml.paidAtIso;
    }

    const calc = computeAutoRoyaltyV12130({
      billingYm,
      grossRevenueRs: gross,
      r9ExamDeductionsRs: r9Ded,
      isTier7Partner: overrideTier7,
      royaltyOverride: await royaltyOverrideV12164(pool, partner.branchCode),
      paidAtIso,
      nowMs: evalNowMs
    });

    return res.json({ ok: true, partner, royalty: calc });
  });

  app.post('/api/v12130/partners/:branchKey/royalty/mark-paid', async (req, res) => {
    const viewer = assertPartnerSupportAuth(req, res);
    if (!viewer) return;
    const pool = getPool();
    await ensureTablesV12130(pool);

    const partner = await resolvePartnerMeta(pool, req.params.branchKey);
    if (pool && typeof pool.query === 'function' && !partner.found) return res.status(404).json({ ok: false, code: 'PARTNER_BRANCH_NOT_FOUND_V12178', error: 'Branch not found — use its exact branch code or full name.' });
    const b = req.body || {};
    const billingYm = /^\d{4}-\d{2}$/.test(cleanStr(b.billingYm)) ? cleanStr(b.billingYm) : prevMonthYmIst();
    const paidAtIso = cleanStr(b.paidAtIso) || new Date().toISOString();
    const r9Ded = Math.max(0, numVal(b.r9ExamDeductionsRs));
    const pgActuals = await computeLiveBranchPgActuals(pool, partner, billingYm);
    const gross = b.grossRevenueRs != null ? numVal(b.grossRevenueRs) : pgActuals.grossRevenueMonthRs;
    const calc = computeAutoRoyaltyV12130({
      billingYm,
      grossRevenueRs: gross,
      r9ExamDeductionsRs: r9Ded,
      // v12.1.64: the category comes from the Partner Master only; a custom rate only from CMD's override table.
      isTier7Partner: partner.isTier7Partner,
      royaltyOverride: await royaltyOverrideV12164(pool, partner.branchCode),
      paidAtIso
    });
    const ledgerKey = `${partner.branchCode}::${billingYm}`;
    const paymentRef = cleanStr(b.paymentRef || b.utrNo || 'PORTAL-ROYALTY');

    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO partner_royalty_ledger_v12130 (
           ledger_key, branch_code, branch_name, billing_ym, gross_revenue_rs,
           r9_exam_deductions_rs, net_royalty_base_rs, rate_pct, royalty_amount_rs,
           gst_rs, sim_charges_rs, total_payable_rs, payment_status, paid_at, payment_ref, updated_by, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'PAID',$13,$14,$15,NOW())
         ON CONFLICT (ledger_key) DO UPDATE SET
           gross_revenue_rs = EXCLUDED.gross_revenue_rs,
           r9_exam_deductions_rs = EXCLUDED.r9_exam_deductions_rs,
           net_royalty_base_rs = EXCLUDED.net_royalty_base_rs,
           rate_pct = EXCLUDED.rate_pct,
           royalty_amount_rs = EXCLUDED.royalty_amount_rs,
           gst_rs = EXCLUDED.gst_rs,
           total_payable_rs = EXCLUDED.total_payable_rs,
           payment_status = 'PAID',
           paid_at = EXCLUDED.paid_at,
           payment_ref = EXCLUDED.payment_ref,
           updated_by = EXCLUDED.updated_by,
           updated_at = NOW()`,
        [
          ledgerKey, partner.branchCode, partner.branchName, billingYm, calc.grossRevenueRs,
          calc.r9ExamDeductionsRs, calc.netRoyaltyBaseRs, calc.ratePct, calc.royaltyAmountRs,
          calc.gst18Rs, calc.simChargesRs, calc.totalPayableRs, new Date(paidAtIso), paymentRef, viewer.email
        ]
      );
      await bumpMutationEpoch('partner_royalty_ledger_v12130');
    } else {
      MEM_V12130.royaltyLedger[ledgerKey] = { ...calc, paymentStatus: 'PAID', paymentRef };
    }

    return res.json({ ok: true, partner, royalty: calc, paymentRef });
  });

  // Boot-time deferred lazy DDL init (runs after index.js finishes initializing PG pool)
  setImmediate(() => {
    try {
      const bootPool = getPool();
      if (bootPool) ensureTablesV12130(bootPool).catch(() => {});
    } catch (_eBoot) {}
  });
}

module.exports = {
  mountSamyakV12130Partner360MeetingsRoyaltyEngine,
  computeAutoRoyaltyV12130,
  validateMinImageBytesV12130,
  MIN_UPLOAD_BYTES_V12130,
  MIN_UPLOAD_ERR_MSG_V12130
};
