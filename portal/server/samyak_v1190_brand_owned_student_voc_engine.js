'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.9.0 — BRAND-OWNED-ONLY STUDENT WHATSAPP/EMAIL
 * MILESTONE PULSES & CONSOLIDATED MULTI-DIMENSIONAL VoC INTELLIGENCE
 * ============================================================================
 * Strict Governance & Brand Firewall:
 *  - Enforces v11.4.0 `assertBrandOwnedEntityCommsAllowed()` on EVERY student
 *    pulse, email, WhatsApp trigger & response: ONLY 100% Brand-Owned centers
 *    owned by Samyak IT Solutions Pvt Ltd may dispatch/process pulses.
 *  - Strictly HTTP 403 / skipped for ALL Franchisees, Partners, Arpita's 4 NCR
 *    JV centers & Mamta's 5 franchise centres.
 *  - 4 Automated 1-Tap Milestone Pulses (1–10 scale) on RETAIL_ADMISSIONS /
 *    ACADEMIC_PLACEMENT channels:
 *      1. DAY3_COUNSELOR_CHECKIN    (RETAIL_ADMISSIONS)
 *      2. WEEK2_FACULTY_FEEDBACK    (ACADEMIC_PLACEMENT)
 *      3. MONTHLY_BRANCH_EXPERIENCE (RETAIL_ADMISSIONS)
 *      4. COMPLETION_NPS            (ACADEMIC_PLACEMENT)
 *  - Closed-Loop Routing:
 *      * Score <= 6/10 -> Auto-opens Private Recovery Ticket to Branch Head /
 *        CMD SLA Queue (NEVER routed to public Google review links!)
 *      * Score 7–8/10  -> Passive appreciation logged (no public review push)
 *      * Score >= 9/10 -> Invites voluntary Google Review on branch's verified GBP link
 * ============================================================================
 */

const crypto = require('crypto');
const feeAckGate = require('./samyak_fee_ack_compliance_gate');

const CMD_EMAIL_V1190 = 'mmittal2000@gmail.com';
const SENDER_ENTITY_V1190 = 'Samyak IT Solutions Pvt Ltd';

const MILESTONE_PULSES_V1190 = {
  DAY3_COUNSELOR_CHECKIN: {
    key: 'DAY3_COUNSELOR_CHECKIN',
    stage: 'DAY7_ONBOARDING',
    label: 'Day-3 / Day-7 Onboarding Check-in',
    channel: 'RETAIL_ADMISSIONS',
    parameter: 'Counselor Clarity & Onboarding Welcome',
    quickChips: ['Warm Welcome', 'Clear Course Plan', 'Fast Batch Allotment', 'Lab Setup Help', 'Timing Clarity Needed'],
    prompt: 'Namaste! Welcome to Samyak. How smooth & clear was your onboarding and career counselling? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  DAY7_ONBOARDING: {
    key: 'DAY7_ONBOARDING',
    stage: 'DAY7_ONBOARDING',
    label: 'Day-7 Onboarding Pulse',
    channel: 'RETAIL_ADMISSIONS',
    parameter: 'Day-7 Onboarding & Lab Setup',
    quickChips: ['Smooth Onboarding', 'Helpful Counsellor', 'Batch Started On Time', 'System / Lab Issue', 'Need Schedule Help'],
    prompt: 'Namaste! It has been 7 days at Samyak. How smooth was your onboarding, batch start & lab experience? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  WEEK2_FACULTY_FEEDBACK: {
    key: 'WEEK2_FACULTY_FEEDBACK',
    stage: 'MID_COURSE',
    label: 'Week-2 Faculty Feedback',
    channel: 'ACADEMIC_PLACEMENT',
    parameter: 'Faculty Teaching & Practical Depth',
    quickChips: ['Clear Explanation', 'Hands-on Practicals', 'Doubt Clearing', 'Pace Too Fast', 'More Practice Needed'],
    prompt: 'Hi from Samyak Academic Desk! How are you finding your faculty teaching & hands-on lab sessions in Week 2? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  MID_COURSE: {
    key: 'MID_COURSE',
    stage: 'MID_COURSE',
    label: 'Mid-Course Learning Pulse',
    channel: 'ACADEMIC_PLACEMENT',
    parameter: 'Mid-Course Teaching & Lab Quality',
    quickChips: ['Great Faculty', 'Strong Lab Practicals', 'Projects Helpful', 'Doubt Support Needed', 'Syllabus Pace Issue'],
    prompt: 'Mid-course check-in from Samyak: how satisfied are you with your faculty, lab systems & practical projects? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  MONTHLY_BRANCH_EXPERIENCE: {
    key: 'MONTHLY_BRANCH_EXPERIENCE',
    stage: 'PRE_COMPLETION',
    label: 'Monthly / Pre-Completion Experience',
    channel: 'RETAIL_ADMISSIONS',
    parameter: 'Branch Lab, Staff & Support',
    quickChips: ['Clean Labs & PCs', 'Friendly Staff', 'Smooth Support', 'PC / Network Lag', 'Need Revision Class'],
    prompt: 'Quick 10-sec check-in from Samyak: how satisfied are you with lab systems, scheduling & branch support? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  PRE_COMPLETION: {
    key: 'PRE_COMPLETION',
    stage: 'PRE_COMPLETION',
    label: 'Pre-Completion Readiness Pulse',
    channel: 'ACADEMIC_PLACEMENT',
    parameter: 'Capstone & Exam Readiness',
    quickChips: ['Ready for Capstone', 'Syllabus On Track', 'Mock Test Helpful', 'Pending Topics', 'Need Extra Lab Hours'],
    prompt: 'You are nearing course completion at Samyak! How confident do you feel on syllabus coverage & capstone readiness? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  COMPLETION_NPS: {
    key: 'COMPLETION_NPS',
    stage: 'PLACEMENT_POST_COURSE',
    label: 'Completion & Placement NPS',
    channel: 'ACADEMIC_PLACEMENT',
    parameter: 'Course Completion & Placement Readiness NPS',
    quickChips: ['Loved Faculty', 'Great Career Guidance', 'Certificate Smooth', 'Mock Interviews Helpful', 'Need Placement Follow-up'],
    prompt: 'Congratulations on completing your Samyak course! How likely are you to recommend Samyak to a friend? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  PLACEMENT_POST_COURSE: {
    key: 'PLACEMENT_POST_COURSE',
    stage: 'PLACEMENT_POST_COURSE',
    label: 'Placement & Post-Course Pulse',
    channel: 'ACADEMIC_PLACEMENT',
    parameter: 'Placement Assistance & Post-Course Support',
    quickChips: ['Great Interview Prep', 'Resume & ATS Helped', 'Active Placement Calls', 'Need More Mock Rounds', 'Certificate Query'],
    prompt: 'Post-course check-in from Samyak Placements: how helpful has our placement readiness & alumni support been? Tap 1–10.',
    helpline: '9.105.106.105'
  }
};

const CANONICAL_4_MILESTONES_V1190 = Object.freeze([
  'DAY7_ONBOARDING',
  'MID_COURSE',
  'PRE_COMPLETION',
  'PLACEMENT_POST_COURSE'
]);

// Verified Brand-Owned Google Business Profile (GBP) Review Links
const VERIFIED_BRAND_OWNED_GBP_LINKS_V1190 = {
  'rj - jaipur - gopalpura': 'https://g.page/r/samyak-jaipur-gopalpura/review',
  'rj - jaipur - vaishali nagar': 'https://g.page/r/samyak-jaipur-vaishali-nagar/review',
  'rj - jaipur - malviya nagar': 'https://g.page/r/samyak-jaipur-malviya-nagar/review',
  'rj - jaipur - mansarovar': 'https://g.page/r/samyak-jaipur-mansarovar/review',
  'rj - jaipur - pratap nagar': 'https://g.page/r/samyak-jaipur-pratap-nagar/review',
  'rj - jaipur - vidhyadhar nagar': 'https://g.page/r/samyak-jaipur-vidyadhar-nagar/review',
  'rj - kota - talwandi': 'https://g.page/r/samyak-kota-talwandi/review',
  'dl - delhi - kalkaji': 'https://g.page/r/samyak-delhi-kalkaji/review',
  'gj - ahmedabad - south bopal': 'https://g.page/r/samyak-ahmedabad-south-bopal/review',
  'mh - pune - lohegaon': 'https://g.page/r/samyak-pune-lohegaon/review'
};

const MEM_V1190 = {
  pulses: [],
  responses: [],
  recoveryTickets: []
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function round2(n) { return Math.round(Number(n || 0) * 100) / 100; }

function setNoStore(res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

function resolveZoneForBranchV1190(branchCode) {
  const low = cleanLow(branchCode);
  if (/kota|borkheda|gumanpura|talwandi|station\s*road/i.test(low)) return 'Kota Hub';
  if (/delhi|kalkaji|ahmedabad|bopal|pune|mumbai|mira\s*road/i.test(low)) return 'Metro / West-North';
  if (/gopalpura|vaishali|malviya|mansarovar|raja\s*park|sodala|banipark/i.test(low)) return 'Jaipur Core';
  return 'Jaipur & Rajasthan Hubs';
}

function resolveVerifiedGbpReviewUrlV1190(branchCode) {
  const low = cleanLow(branchCode);
  if (VERIFIED_BRAND_OWNED_GBP_LINKS_V1190[low]) return VERIFIED_BRAND_OWNED_GBP_LINKS_V1190[low];
  const slug = low.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'samyak-center';
  return `https://g.page/r/samyak-${slug}/review`;
}

function resolveActorV1190(req, deps = {}) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || b.email || h['x-samyak-user'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || '');
  const roleHint = cleanStr(q.role || b.role || h['x-samyak-role'] || '').toUpperCase();

  let viewer = null;
  if (deps.samyakV700 && typeof deps.samyakV700.classifyViewerV700 === 'function' && email) {
    try { viewer = deps.samyakV700.classifyViewerV700(email, viewAsRole, realEmail); } catch (_e) {}
  }

  const isViewAsNonPrivileged = Boolean(
    viewAsRole && !['cmd', 'sub_admin', 'ho', 'regional_manager', 'branch_head', 'branch_manager'].includes(cleanLow(viewAsRole))
  );
  const isCmd = Boolean(email === CMD_EMAIL_V1190 && realEmail === CMD_EMAIL_V1190 && (!viewAsRole || cleanLow(viewAsRole) === 'cmd') && (!roleHint || roleHint === 'CMD'));
  const isPartner = Boolean(
    !isCmd && (
      roleHint === 'PARTNER' ||
      cleanLow(viewAsRole).includes('partner') ||
      (viewer && viewer.isPartner) ||
      email === 'arpita.johary@gmail.com' ||
      email === 'shital.shailendraw@gmail.com'
    )
  );
  const isSubAdmin = Boolean(!isCmd && !isPartner && !isViewAsNonPrivileged && (roleHint === 'SUB_ADMIN' || roleHint === 'HO' || cleanLow(viewAsRole) === 'sub_admin' || (viewer && viewer.isSubAdmin)));
  const isRegional = Boolean(!isCmd && !isPartner && !isViewAsNonPrivileged && (roleHint === 'REGIONAL_MANAGER' || cleanLow(viewAsRole).includes('regional')));
  const isBranchHead = Boolean(!isCmd && !isPartner && !isViewAsNonPrivileged && (roleHint === 'BRANCH_HEAD' || roleHint === 'BRANCH_MANAGER' || cleanLow(viewAsRole).includes('branch')));
  const allowedBranches = (viewer && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length)
    ? viewer.allowedBranches
    : (cleanStr(q.branch || b.branch) ? [cleanStr(q.branch || b.branch)] : []);

  return {
    email,
    realEmail,
    isCmd,
    isPartner,
    isSubAdmin,
    isRegional,
    isBranchHead,
    canViewNetworkVoc: Boolean(isCmd || isSubAdmin || isRegional),
    canViewVocDashboard: Boolean(!isPartner && !isViewAsNonPrivileged && (isCmd || isSubAdmin || isRegional || isBranchHead)),
    allowedBranches,
    primaryBranch: (viewer && viewer.primaryBranch) || allowedBranches[0] || ''
  };
}

// ---------------------------------------------------------------------------
// 1. POSTGRESQL DDL
// ---------------------------------------------------------------------------
async function ensureV1190StudentVocTables(pool) {
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory', tables: 3 };
  const ddls = [
    `CREATE TABLE IF NOT EXISTS student_voc_pulses_v1190 (
      id BIGSERIAL PRIMARY KEY,
      pulse_id VARCHAR(64) UNIQUE NOT NULL,
      enrolment_id VARCHAR(64) NOT NULL,
      student_name VARCHAR(160) NOT NULL DEFAULT '',
      branch_code VARCHAR(160) NOT NULL,
      zone_name VARCHAR(80) NOT NULL DEFAULT '',
      counselor_name VARCHAR(140) DEFAULT '',
      faculty_name VARCHAR(140) DEFAULT '',
      milestone_key VARCHAR(48) NOT NULL,
      channel_id VARCHAR(48) NOT NULL,
      delivery_mode VARCHAR(24) NOT NULL DEFAULT 'WHATSAPP',
      sender_entity VARCHAR(120) NOT NULL DEFAULT 'Samyak IT Solutions Pvt Ltd',
      status VARCHAR(24) NOT NULL DEFAULT 'SENT',
      sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS student_voc_responses_v1190 (
      id BIGSERIAL PRIMARY KEY,
      response_id VARCHAR(64) UNIQUE NOT NULL,
      pulse_id VARCHAR(64) DEFAULT '',
      enrolment_id VARCHAR(64) NOT NULL,
      student_name VARCHAR(160) NOT NULL DEFAULT '',
      branch_code VARCHAR(160) NOT NULL,
      zone_name VARCHAR(80) NOT NULL DEFAULT '',
      counselor_name VARCHAR(140) DEFAULT '',
      faculty_name VARCHAR(140) DEFAULT '',
      milestone_key VARCHAR(48) NOT NULL,
      parameter_name VARCHAR(120) NOT NULL,
      score_1_to_10 INTEGER NOT NULL CHECK (score_1_to_10 BETWEEN 1 AND 10),
      comment_text TEXT DEFAULT '',
      routing_action VARCHAR(40) NOT NULL,
      recovery_ticket_id VARCHAR(64) DEFAULT '',
      gbp_review_invited BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS student_voc_recovery_tickets_v1190 (
      id BIGSERIAL PRIMARY KEY,
      ticket_id VARCHAR(64) UNIQUE NOT NULL,
      response_id VARCHAR(64) NOT NULL,
      enrolment_id VARCHAR(64) NOT NULL,
      student_name VARCHAR(160) NOT NULL DEFAULT '',
      branch_code VARCHAR(160) NOT NULL,
      zone_name VARCHAR(80) NOT NULL DEFAULT '',
      milestone_key VARCHAR(48) NOT NULL,
      score_1_to_10 INTEGER NOT NULL,
      priority VARCHAR(32) NOT NULL DEFAULT 'P1_BRANCH_HEAD_24H',
      routed_to VARCHAR(80) NOT NULL DEFAULT 'BRANCH_HEAD_AND_CMD_SLA',
      issue_summary TEXT DEFAULT '',
      status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
      resolution_note TEXT DEFAULT '',
      resolved_by VARCHAR(160) DEFAULT '',
      sla_due_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `ALTER TABLE IF EXISTS student_voc_pulses_v1190 ADD COLUMN IF NOT EXISTS pulse_token VARCHAR(64)`,
    `ALTER TABLE IF EXISTS student_voc_pulses_v1190 ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ`,
    `ALTER TABLE IF EXISTS student_voc_responses_v1190 ADD COLUMN IF NOT EXISTS quick_chips_json JSONB NOT NULL DEFAULT '[]'::jsonb`,
    `ALTER TABLE IF EXISTS student_voc_responses_v1190 ADD COLUMN IF NOT EXISTS helpdesk_ticket_id VARCHAR(64) DEFAULT ''`,
    `ALTER TABLE IF EXISTS student_voc_recovery_tickets_v1190 ADD COLUMN IF NOT EXISTS helpdesk_ticket_id VARCHAR(64) DEFAULT ''`,
    `CREATE UNIQUE INDEX IF NOT EXISTS idx_v1190_voc_pulse_token ON student_voc_pulses_v1190 (pulse_token) WHERE pulse_token IS NOT NULL`,
    `CREATE INDEX IF NOT EXISTS idx_v1190_voc_resp_branch_ts ON student_voc_responses_v1190 (branch_code, created_at DESC)`,
    `CREATE INDEX IF NOT EXISTS idx_v1190_voc_tkt_status ON student_voc_recovery_tickets_v1190 (status, priority, created_at DESC)`
  ];
  for (const sql of ddls) {
    await pool.query(sql).catch(() => {});
  }
  return { ok: true, mode: 'postgres', tables: 3 };
}

// ---------------------------------------------------------------------------
// 2. MULTI-DIMENSIONAL VoC AGGREGATOR (Zone, Branch, Counselor, Faculty, Parameter)
// ---------------------------------------------------------------------------
function aggregateVocDimension(rows, keyFn) {
  const map = new Map();
  for (const r of rows) {
    const label = cleanStr(keyFn(r)) || 'Unassigned';
    if (!map.has(label)) {
      map.set(label, { label, responses: 0, scoreSum: 0, promoters: 0, passives: 0, detractors: 0 });
    }
    const b = map.get(label);
    const s = Number(r.score_1_to_10 || 0);
    b.responses += 1;
    b.scoreSum += s;
    if (s >= 9) b.promoters += 1;
    else if (s <= 6) b.detractors += 1;
    else b.passives += 1;
  }
  return Array.from(map.values())
    .map((b) => ({
      label: b.label,
      responses: b.responses,
      avg_score: b.responses ? round2(b.scoreSum / b.responses) : 0,
      nps_score: b.responses ? Math.round(((b.promoters - b.detractors) / b.responses) * 100) : 0,
      promoters: b.promoters,
      passives: b.passives,
      detractors: b.detractors
    }))
    .sort((a, b) => (b.responses - a.responses) || (b.avg_score - a.avg_score));
}

function buildConsolidatedVocReportV1190(responses, recoveryTickets) {
  const total = responses.length;
  const promoters = responses.filter((r) => Number(r.score_1_to_10) >= 9).length;
  const detractors = responses.filter((r) => Number(r.score_1_to_10) <= 6).length;
  const passives = total - promoters - detractors;
  const avgScore = total ? round2(responses.reduce((s, r) => s + Number(r.score_1_to_10 || 0), 0) / total) : 0;
  const npsScore = total ? Math.round(((promoters - detractors) / total) * 100) : 0;
  const openTickets = recoveryTickets.filter((t) => t.status !== 'RESOLVED');

  return {
    summary: {
      total_responses: total,
      avg_score_10: avgScore,
      nps_score: npsScore,
      promoters_count: promoters,
      passives_count: passives,
      detractors_count: detractors,
      gbp_invites_sent: responses.filter((r) => Boolean(r.gbp_review_invited)).length,
      open_recovery_tickets: openTickets.length,
      total_recovery_tickets: recoveryTickets.length
    },
    dimensions: {
      by_zone: aggregateVocDimension(responses, (r) => r.zone_name || resolveZoneForBranchV1190(r.branch_code)),
      by_branch: aggregateVocDimension(responses, (r) => r.branch_code),
      by_milestone: aggregateVocDimension(responses, (r) => {
        const m = MILESTONE_PULSES_V1190[cleanStr(r.milestone_key).toUpperCase()];
        return m ? m.label : (r.milestone_key || 'Onboarding');
      }),
      by_counselor: aggregateVocDimension(responses, (r) => r.counselor_name || 'Branch Counselor'),
      by_faculty: aggregateVocDimension(responses, (r) => r.faculty_name || 'Assigned Faculty'),
      by_parameter: aggregateVocDimension(responses, (r) => r.parameter_name || r.milestone_key)
    },
    recovery_tickets: recoveryTickets.slice(0, 50)
  };
}

function escHtmlV1190(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderPublicFeedbackHtmlV1190({ token, pulse, milestone, alreadySubmitted, errorMessage }) {
  const safeToken = escHtmlV1190(token);
  const firstName = escHtmlV1190((cleanStr(pulse && pulse.student_name).split(/\s+/)[0]) || 'Student');
  const branchLbl = escHtmlV1190(cleanStr(pulse && pulse.branch_code) || 'Samyak Center');
  const mLabel = escHtmlV1190((milestone && milestone.label) || 'Student Feedback Pulse');
  const mPrompt = escHtmlV1190((milestone && milestone.prompt) || 'How has your experience been so far? Tap a score from 1 to 10.');
  const chips = (milestone && Array.isArray(milestone.quickChips)) ? milestone.quickChips : ['Great Teaching', 'Helpful Staff', 'Lab Systems', 'Doubt Support'];

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Samyak Student Feedback — ${mLabel}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif; background: #F5F2EC; color: #18181B; min-height: 100dvh; display: flex; justify-content: center; padding: 14px; }
  .card { width: 100%; max-width: 440px; background: #FFFFFF; border: 1px solid rgba(24,24,27,0.10); border-radius: 22px; padding: 20px 18px; box-shadow: 0 18px 48px rgba(15,23,42,0.10); align-self: flex-start; }
  .badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px; border-radius: 999px; background: rgba(109,93,251,0.12); color: #5B4CF0; font-size: 11px; font-weight: 800; }
  h1 { margin: 10px 0 4px; font-size: 20px; line-height: 1.25; font-weight: 900; }
  .sub { margin: 0 0 14px; font-size: 13.5px; color: #52525B; line-height: 1.45; }
  .scores { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin: 14px 0; }
  .sc-btn { min-height: 46px; border-radius: 13px; border: 1.5px solid #E2DFD9; background: #FAF8F5; color: #18181B; font-size: 15px; font-weight: 900; cursor: pointer; touch-action: manipulation; transition: transform .12s, background .15s; }
  .sc-btn:active { transform: scale(0.95); }
  .sc-btn.sel-low { background: #E11D48; color: #FFFFFF; border-color: #E11D48; }
  .sc-btn.sel-mid { background: #D97706; color: #FFFFFF; border-color: #D97706; }
  .sc-btn.sel-high { background: #059669; color: #FFFFFF; border-color: #059669; }
  .chips { display: flex; flex-wrap: wrap; gap: 7px; margin: 12px 0; }
  .chip { min-height: 40px; padding: 7px 12px; border-radius: 999px; border: 1px solid #D4D0C8; background: #FAF8F5; color: #27272A; font-size: 12.5px; font-weight: 700; cursor: pointer; }
  .chip.on { background: #6D5DFB; color: #FFFFFF; border-color: #6D5DFB; }
  textarea { width: 100%; min-height: 78px; padding: 11px 12px; border-radius: 13px; border: 1px solid #D4D0C8; background: #FAF8F5; font: inherit; font-size: 13.5px; color: #18181B; resize: vertical; }
  .submit-btn { width: 100%; min-height: 48px; margin-top: 12px; border: none; border-radius: 14px; background: linear-gradient(135deg, #6D5DFB, #5B4CF0); color: #FFFFFF; font-size: 15px; font-weight: 900; cursor: pointer; }
  .submit-btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .cta-gbp { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 48px; padding: 10px 14px; text-align: center; line-height: 1.3; margin-top: 14px; border-radius: 14px; background: linear-gradient(135deg, #10B981, #059669); color: #FFFFFF; font-size: 14.5px; font-weight: 900; text-decoration: none; }
  .box-priv { margin-top: 14px; padding: 14px; border-radius: 14px; background: #FFF1F2; border: 1px solid #FECDD3; color: #881337; font-size: 13.5px; line-height: 1.5; }
  .box-ok { margin-top: 14px; padding: 14px; border-radius: 14px; background: #ECFDF5; border: 1px solid #A7F3D0; color: #065F46; font-size: 13.5px; line-height: 1.5; }
  .err { margin-top: 10px; color: #DC2626; font-size: 13px; font-weight: 700; }
</style>
</head>
<body>
  <main class="card" data-voc-public-page="1" data-voc-token="${safeToken}">
    <span class="badge">🦚 Samyak Computer Classes · ${mLabel}</span>
    ${errorMessage ? `
      <h1>Link Not Available</h1>
      <p class="sub">${escHtmlV1190(errorMessage)}</p>
    ` : (alreadySubmitted ? `
      <h1>Thank You, ${firstName}!</h1>
      <div class="box-ok">Your feedback for <strong>${branchLbl}</strong> has already been recorded. Thank you for helping us keep Samyak learning standards at their best!</div>
    ` : `
      <h1>Namaste ${firstName}! 👋</h1>
      <p class="sub"><strong>${branchLbl}</strong> — ${mPrompt}</p>
      <div id="vocFormWrap">
        <div style="display:flex;justify-content:space-between;font-size:11.5px;font-weight:700;color:#71717A;">
          <span>1 = Needs Urgent Attention</span><span>10 = Excellent!</span>
        </div>
        <div class="scores" id="vocScoreGrid" role="radiogroup" aria-label="Rating 1 to 10">
          ${[1,2,3,4,5,6,7,8,9,10].map((n) => `<button type="button" class="sc-btn" data-score="${n}" onclick="window.__pickVocScore(${n})">${n}</button>`).join('')}
        </div>
        <div style="font-size:12px;font-weight:800;color:#3F3F46;margin-top:8px;">Quick Tags (Optional):</div>
        <div class="chips" id="vocChipsWrap">
          ${chips.map((c) => `<button type="button" class="chip" data-chip="${escHtmlV1190(c)}" onclick="window.__toggleVocChip(this)">${escHtmlV1190(c)}</button>`).join('')}
        </div>
        <textarea id="vocComment" placeholder="Anything you'd like to share privately with our team? (Optional)"></textarea>
        <div id="vocErr" class="err"></div>
        <button type="button" id="vocSubmitBtn" class="submit-btn" onclick="window.__submitVocPulse()" disabled>Select a Score (1–10) to Submit</button>
      </div>
      <div id="vocResultWrap" style="display:none;"></div>
    `)}
  </main>
  <script>
    (function () {
      var selectedScore = 0;
      var selectedChips = [];
      window.__pickVocScore = function (n) {
        selectedScore = n;
        var btns = document.querySelectorAll('#vocScoreGrid .sc-btn');
        for (var i = 0; i < btns.length; i++) {
          var v = Number(btns[i].getAttribute('data-score'));
          btns[i].className = 'sc-btn' + (v === n ? (n <= 6 ? ' sel-low' : (n >= 9 ? ' sel-high' : ' sel-mid')) : '');
        }
        var sb = document.getElementById('vocSubmitBtn');
        if (sb) { sb.disabled = false; sb.textContent = 'Submit Rating (' + n + '/10) →'; }
      };
      window.__toggleVocChip = function (el) {
        var c = el.getAttribute('data-chip') || '';
        var idx = selectedChips.indexOf(c);
        if (idx >= 0) { selectedChips.splice(idx, 1); el.classList.remove('on'); }
        else { selectedChips.push(c); el.classList.add('on'); }
      };
      window.__submitVocPulse = async function () {
        var err = document.getElementById('vocErr');
        var sb = document.getElementById('vocSubmitBtn');
        if (!selectedScore) { if (err) err.textContent = 'Please tap a score from 1 to 10.'; return; }
        if (sb) { sb.disabled = true; sb.textContent = 'Submitting...'; }
        if (err) err.textContent = '';
        try {
          var resp = await fetch('/api/v1190/voc/public/' + encodeURIComponent('${safeToken}') + '/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              score: selectedScore,
              quick_chips: selectedChips,
              comment: (document.getElementById('vocComment') || {}).value || ''
            })
          });
          var j = await resp.json();
          if (!resp.ok || !j.ok) {
            if (err) err.textContent = (j && j.error) || 'Could not save feedback.';
            if (sb) { sb.disabled = false; sb.textContent = 'Retry Submit'; }
            return;
          }
          document.getElementById('vocFormWrap').style.display = 'none';
          var out = document.getElementById('vocResultWrap');
          out.style.display = 'block';
          if (j.routing === 'PRIVATE_RECOVERY_TICKET') {
            var refId = (j.helpdesk_ticket && j.helpdesk_ticket.ticketId) || (j.recovery_ticket && j.recovery_ticket.ticket_id) || 'CARE';
            out.innerHTML = '<div class="box-priv" data-voc-outcome="PRIVATE_RECOVERY"><strong>🛡️ Private Care Ticket Opened (' + refId + ')</strong><br/><br/>' + (j.thank_you_message || 'Our Branch Manager and HO Quality Team have received this privately and will personally call you to resolve it.') + '</div>';
          } else if (j.public_review_invited && j.gbp_review_url) {
            out.innerHTML = '<div class="box-ok" data-voc-outcome="GOOGLE_REVIEW_CTA"><strong>🌟 Thank You So Much!</strong><br/><br/>' + (j.thank_you_message || 'We are thrilled you love learning with Samyak!') + '</div>' +
              '<a class="cta-gbp" data-voc-google-cta="1" href="' + j.gbp_review_url + '" target="_blank" rel="noopener">⭐ Share 1-Tap Google Review for ${branchLbl} ↗</a>';
          } else {
            out.innerHTML = '<div class="box-ok" data-voc-outcome="PASSIVE_LOGGED"><strong>✅ Feedback Recorded</strong><br/><br/>' + (j.thank_you_message || 'Thank you for sharing your honest feedback!') + '</div>';
          }
        } catch (e) {
          if (err) err.textContent = 'Network issue — please tap Retry.';
          if (sb) { sb.disabled = false; sb.textContent = 'Retry Submit'; }
        }
      };
    })();
  </script>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// 3. EXPRESS ROUTE MOUNTER
// ---------------------------------------------------------------------------
function mountV1190StudentVocRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  async function findPulseByTokenV1190(token) {
    const cleanTok = cleanStr(token);
    if (!cleanTok) return null;
    const memHit = MEM_V1190.pulses.find((p) => p.pulse_token === cleanTok || p.pulse_id === cleanTok);
    if (memHit) return memHit;
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      try {
        const r = await pool.query(
          `SELECT * FROM student_voc_pulses_v1190 WHERE pulse_token = $1 OR pulse_id = $1 LIMIT 1`,
          [cleanTok]
        );
        if (r && r.rows && r.rows[0]) return r.rows[0];
      } catch (_e) {}
    }
    return null;
  }

  async function recordVocResponseAndRouteV1190({ branch, score, milestoneKey, pulseId, enrolmentId, studentName, counselorName, facultyName, comment, quickChips = [] }) {
    const gate = feeAckGate.assertBrandOwnedEntityCommsAllowed({ branch });
    if (!gate.allowed) {
      return {
        statusCode: 403,
        body: {
          ok: false,
          code: gate.code || 'NON_BRAND_OWNED_ENTITY_BLOCKED',
          error: 'VoC responses & GBP review invitations are strictly scoped to 100% Brand-Owned Samyak centers.'
        }
      };
    }
    const cleanScore = Number(score);
    if (!Number.isInteger(cleanScore) || cleanScore < 1 || cleanScore > 10) {
      return { statusCode: 400, body: { ok: false, error: 'score must be an integer between 1 and 10.' } };
    }
    const mKey = cleanStr(milestoneKey || 'DAY7_ONBOARDING').toUpperCase();
    const milestone = MILESTONE_PULSES_V1190[mKey] || MILESTONE_PULSES_V1190.DAY7_ONBOARDING;
    const responseId = `VOC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const zoneName = resolveZoneForBranchV1190(branch);
    const chipsArr = Array.isArray(quickChips) ? quickChips.map((c) => cleanStr(c).slice(0, 48)).filter(Boolean).slice(0, 8) : [];
    const safeStudent = cleanStr(studentName) || 'Brand-Owned Student';
    const safeEnrol = cleanStr(enrolmentId) || 'STU-BO';
    const fullComment = [chipsArr.length ? `[Tags: ${chipsArr.join(', ')}]` : '', cleanStr(comment)].filter(Boolean).join(' ');

    let routingAction = 'PASSIVE_LOGGED';
    let gbpReviewUrl = null;
    let publicReviewInvited = false;
    let recoveryTicket = null;
    let helpdeskTicket = null;

    const pool = getPool();
    if (cleanScore <= 6) {
      // STRICT RULE: <=6/10 NEVER routed to public review links -> Private Recovery Ticket in VoC + Unified Helpdesk (Branch Manager + HO QA)!
      routingAction = 'PRIVATE_RECOVERY_TICKET';
      const isP0 = cleanScore <= 4;
      const slaHours = isP0 ? 4 : 24;
      if (deps.samyakV1219Helpdesk && typeof deps.samyakV1219Helpdesk.createTicketWithLinkedTaskV1219 === 'function') {
        try {
          const created = await deps.samyakV1219Helpdesk.createTicketWithLinkedTaskV1219({
            pool,
            samyakV1213: deps.samyakV1213CommsTasks || null,
            input: {
              sourceSurface: 'portal',
              category: 'other',
              urgency: isP0 ? 'urgent_4h' : 'normal_48h',
              branch,
              title: `[VoC Private Recovery ${cleanScore}/10] ${safeStudent} (${milestone.label})`,
              description: `Private Student VoC Recovery (${milestone.label}, Score ${cleanScore}/10, Enrolment ${safeEnrol}). ${fullComment || 'Immediate personal callback by Branch Manager & HO QA required. Never share public review links.'}`,
              reporterName: safeStudent,
              reporterEmail: 'voc-recovery@samyakinfotech.com'
            }
          });
          if (created && created.ticket) {
            helpdeskTicket = {
              ticketId: created.ticket.ticketId,
              linkedTaskId: created.ticket.linkedTaskId,
              assignedToRoles: ['BRANCH_MANAGER', 'HO_QA', ...(created.ticket.assignedToRoles || [])],
              assignedToEmails: created.ticket.assignedToEmails || []
            };
          }
        } catch (_eHd) {}
      }
      recoveryTicket = {
        ticket_id: `REC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        helpdesk_ticket_id: helpdeskTicket ? helpdeskTicket.ticketId : '',
        response_id: responseId,
        enrolment_id: safeEnrol,
        student_name: safeStudent,
        branch_code: branch,
        zone_name: zoneName,
        milestone_key: milestone.key,
        score_1_to_10: cleanScore,
        priority: isP0 ? 'P0_CMD_4H' : 'P1_BRANCH_HEAD_24H',
        routed_to: 'BRANCH_MANAGER_AND_HO_QA_SLA',
        issue_summary: fullComment || `${milestone.label} scored ${cleanScore}/10 — immediate private student care callback required.`,
        status: 'OPEN',
        sla_due_at: new Date(Date.now() + slaHours * 3600000).toISOString(),
        created_at: new Date().toISOString()
      };
      MEM_V1190.recoveryTickets.unshift(recoveryTicket);
    } else if (cleanScore >= 9) {
      routingAction = 'VOLUNTARY_GBP_REVIEW';
      publicReviewInvited = true;
      gbpReviewUrl = resolveVerifiedGbpReviewUrlV1190(branch);
    }

    const respRec = {
      response_id: responseId,
      pulse_id: cleanStr(pulseId),
      enrolment_id: safeEnrol,
      student_name: safeStudent,
      branch_code: branch,
      zone_name: zoneName,
      counselor_name: cleanStr(counselorName) || 'Branch Counselor',
      faculty_name: cleanStr(facultyName) || 'Batch Faculty',
      milestone_key: milestone.key,
      parameter_name: milestone.parameter,
      score_1_to_10: cleanScore,
      quick_chips: chipsArr,
      comment_text: fullComment,
      routing_action: routingAction,
      recovery_ticket_id: recoveryTicket ? recoveryTicket.ticket_id : '',
      helpdesk_ticket_id: helpdeskTicket ? helpdeskTicket.ticketId : '',
      gbp_review_invited: publicReviewInvited,
      created_at: new Date().toISOString()
    };
    MEM_V1190.responses.unshift(respRec);

    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO student_voc_responses_v1190 (response_id, pulse_id, enrolment_id, student_name, branch_code, zone_name, counselor_name, faculty_name, milestone_key, parameter_name, score_1_to_10, quick_chips_json, comment_text, routing_action, recovery_ticket_id, helpdesk_ticket_id, gbp_review_invited)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,$14,$15,$16,$17)`,
        [respRec.response_id, respRec.pulse_id, respRec.enrolment_id, respRec.student_name, respRec.branch_code, respRec.zone_name, respRec.counselor_name, respRec.faculty_name, respRec.milestone_key, respRec.parameter_name, respRec.score_1_to_10, JSON.stringify(chipsArr), respRec.comment_text, respRec.routing_action, respRec.recovery_ticket_id, respRec.helpdesk_ticket_id, respRec.gbp_review_invited]
      ).catch(() => {});
      if (recoveryTicket) {
        await pool.query(
          `INSERT INTO student_voc_recovery_tickets_v1190 (ticket_id, helpdesk_ticket_id, response_id, enrolment_id, student_name, branch_code, zone_name, milestone_key, score_1_to_10, priority, routed_to, issue_summary, status, sla_due_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'OPEN',$13)`,
          [recoveryTicket.ticket_id, recoveryTicket.helpdesk_ticket_id, recoveryTicket.response_id, recoveryTicket.enrolment_id, recoveryTicket.student_name, recoveryTicket.branch_code, recoveryTicket.zone_name, recoveryTicket.milestone_key, recoveryTicket.score_1_to_10, recoveryTicket.priority, recoveryTicket.routed_to, recoveryTicket.issue_summary, recoveryTicket.sla_due_at]
        ).catch(() => {});
      }
      if (respRec.pulse_id) {
        await pool.query(
          `UPDATE student_voc_pulses_v1190 SET status = 'SUBMITTED', submitted_at = NOW() WHERE pulse_id = $1`,
          [respRec.pulse_id]
        ).catch(() => {});
      }
    }

    return {
      statusCode: 200,
      body: {
        ok: true,
        response: respRec,
        routing: routingAction,
        public_review_invited: publicReviewInvited,
        gbp_review_url: gbpReviewUrl,
        recovery_ticket: recoveryTicket,
        helpdesk_ticket: helpdeskTicket,
        thank_you_message: cleanScore <= 6
          ? 'Thank you for telling us honestly. Our Branch Manager & HO Quality Team have received a private care ticket and will call you personally to make this right.'
          : (cleanScore >= 9
              ? 'Thank you for the wonderful rating! If you wish, share a quick voluntary review on your center’s verified Google page.'
              : 'Thank you for your valuable feedback! We are continuously improving your Samyak learning experience.')
      }
    };
  }

  app.get('/api/v1190/voc/status', (_req, res) => {
    setNoStore(res);
    return res.status(200).json({
      ok: true,
      version: 'v11.9.0-v12122',
      module: 'Brand-Owned-Only Student WhatsApp/Email Milestone Pulses, Public /feedback/:token & Consolidated VoC Intelligence',
      senderEntity: SENDER_ENTITY_V1190,
      brandOwnedFirewallActive: typeof feeAckGate.assertBrandOwnedEntityCommsAllowed === 'function',
      milestones: Object.keys(MILESTONE_PULSES_V1190),
      canonical4Milestones: CANONICAL_4_MILESTONES_V1190,
      publicFeedbackRoute: '/feedback/:token',
      unifiedHelpdeskBridgeActive: Boolean(deps.samyakV1219Helpdesk),
      routingPolicy: {
        detractorMaxScore: 6,
        detractorAction: 'PRIVATE_RECOVERY_TICKET_NEVER_PUBLIC_REVIEW',
        promoterMinScore: 9,
        promoterAction: 'VOLUNTARY_VERIFIED_GBP_REVIEW'
      },
      tables: ['student_voc_pulses_v1190', 'student_voc_responses_v1190', 'student_voc_recovery_tickets_v1190']
    });
  });

  // Public Mobile-First 1-Tap Feedback Token Page (/feedback/:token)
  app.get('/feedback/:token', async (req, res) => {
    setNoStore(res);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const token = cleanStr(req.params && req.params.token);
    const pulse = await findPulseByTokenV1190(token);
    if (!pulse) {
      return res.status(404).send(renderPublicFeedbackHtmlV1190({ token, errorMessage: 'This student feedback link is invalid or expired.' }));
    }
    const gate = feeAckGate.assertBrandOwnedEntityCommsAllowed({ branch: pulse.branch_code });
    if (!gate.allowed) {
      return res.status(403).send(renderPublicFeedbackHtmlV1190({ token, errorMessage: 'Student VoC feedback pulses are restricted to authorized Brand-Owned centers.' }));
    }
    const milestone = MILESTONE_PULSES_V1190[cleanStr(pulse.milestone_key).toUpperCase()] || MILESTONE_PULSES_V1190.DAY7_ONBOARDING;
    const alreadySubmitted = cleanStr(pulse.status).toUpperCase() === 'SUBMITTED' || Boolean(pulse.submitted_at);
    return res.status(200).send(renderPublicFeedbackHtmlV1190({ token, pulse, milestone, alreadySubmitted }));
  });

  app.get('/api/v1190/voc/public/:token', async (req, res) => {
    setNoStore(res);
    const token = cleanStr(req.params && req.params.token);
    const pulse = await findPulseByTokenV1190(token);
    if (!pulse) return res.status(404).json({ ok: false, error: 'Feedback token not found.' });
    const gate = feeAckGate.assertBrandOwnedEntityCommsAllowed({ branch: pulse.branch_code });
    if (!gate.allowed) return res.status(403).json({ ok: false, code: 'NON_BRAND_OWNED_ENTITY_BLOCKED', error: 'Feedback restricted to Brand-Owned hubs.' });
    const milestone = MILESTONE_PULSES_V1190[cleanStr(pulse.milestone_key).toUpperCase()] || MILESTONE_PULSES_V1190.DAY7_ONBOARDING;
    return res.status(200).json({
      ok: true,
      pulse: {
        pulse_id: pulse.pulse_id,
        pulse_token: pulse.pulse_token || token,
        student_first_name: (cleanStr(pulse.student_name).split(/\s+/)[0]) || 'Student',
        branch_code: pulse.branch_code,
        milestone_key: milestone.key,
        milestone_label: milestone.label,
        prompt: milestone.prompt,
        quick_chips: milestone.quickChips || [],
        already_submitted: cleanStr(pulse.status).toUpperCase() === 'SUBMITTED' || Boolean(pulse.submitted_at)
      }
    });
  });

  app.post('/api/v1190/voc/public/:token/submit', async (req, res) => {
    setNoStore(res);
    const token = cleanStr(req.params && req.params.token);
    const pulse = await findPulseByTokenV1190(token);
    if (!pulse) return res.status(404).json({ ok: false, error: 'Feedback token not found.' });
    const b = req.body || {};
    const out = await recordVocResponseAndRouteV1190({
      branch: pulse.branch_code,
      score: b.score,
      milestoneKey: pulse.milestone_key,
      pulseId: pulse.pulse_id,
      enrolmentId: pulse.enrolment_id,
      studentName: pulse.student_name,
      counselorName: pulse.counselor_name,
      facultyName: pulse.faculty_name,
      comment: b.comment,
      quickChips: b.quick_chips
    });
    if (out.statusCode === 200) {
      pulse.status = 'SUBMITTED';
      pulse.submitted_at = new Date().toISOString();
    }
    return res.status(out.statusCode).json(out.body);
  });

  // 1. Trigger a Brand-Owned Student Milestone Pulse (STRICT v11.4.0 Brand-Owned Firewall -> HTTP 403 for Non-Brand-Owned!)
  app.post('/api/v1190/voc/pulse/trigger', async (req, res) => {
    setNoStore(res);
    const b = req.body || {};
    const branch = cleanStr(b.branch_code || b.branch);
    const milestoneKey = cleanStr(b.milestone_key || 'DAY3_COUNSELOR_CHECKIN').toUpperCase();
    const milestone = MILESTONE_PULSES_V1190[milestoneKey];
    if (!milestone) {
      return res.status(400).json({ ok: false, error: `Unknown milestone_key: ${milestoneKey}` });
    }

    const actor = resolveActorV1190(req, deps);
    const gate = feeAckGate.assertBrandOwnedEntityCommsAllowed({
      branch,
      viewer: actor.isPartner ? { isPartner: true, email: actor.email } : null
    });
    if (!gate.allowed) {
      return res.status(403).json({
        ok: false,
        code: gate.code || 'NON_BRAND_OWNED_ENTITY_BLOCKED',
        entityGate: gate.entityGate,
        error: gate.error || 'Student milestone pulses are strictly restricted to 100% Brand-Owned Samyak IT Solutions Pvt Ltd centers.'
      });
    }

    const deliveryMode = ['WHATSAPP', 'EMAIL', 'BOTH'].includes(cleanStr(b.delivery_mode).toUpperCase())
      ? cleanStr(b.delivery_mode).toUpperCase()
      : 'BOTH';

    const pulseToken = crypto.randomBytes(12).toString('hex');
    const pulse = {
      pulse_id: `PLS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      pulse_token: pulseToken,
      feedback_url: `/feedback/${pulseToken}`,
      public_feedback_url: `https://portal.samyakinfotech.com/feedback/${pulseToken}`,
      enrolment_id: cleanStr(b.enrolment_id) || 'STU-BO',
      student_name: cleanStr(b.student_name) || 'Brand-Owned Student',
      branch_code: branch,
      zone_name: resolveZoneForBranchV1190(branch),
      counselor_name: cleanStr(b.counselor_name) || 'Branch Counselor',
      faculty_name: cleanStr(b.faculty_name) || 'Batch Faculty',
      milestone_key: milestone.key,
      milestone_label: milestone.label,
      parameter_name: milestone.parameter,
      channel_id: milestone.channel,
      delivery_mode: deliveryMode,
      sender_entity: SENDER_ENTITY_V1190,
      prompt_text: milestone.prompt,
      status: 'SENT',
      sent_at: new Date().toISOString()
    };

    MEM_V1190.pulses.unshift(pulse);
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO student_voc_pulses_v1190 (pulse_id, pulse_token, enrolment_id, student_name, branch_code, zone_name, counselor_name, faculty_name, milestone_key, channel_id, delivery_mode, sender_entity, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'SENT')`,
        [pulse.pulse_id, pulse.pulse_token, pulse.enrolment_id, pulse.student_name, pulse.branch_code, pulse.zone_name, pulse.counselor_name, pulse.faculty_name, pulse.milestone_key, pulse.channel_id, pulse.delivery_mode, pulse.sender_entity]
      ).catch(() => {});
    }

    return res.status(200).json({ ok: true, entityGate: gate.entityGate, pulse, feedback_url: pulse.feedback_url, public_feedback_url: pulse.public_feedback_url });
  });

  // 2. Batch Sweep Trigger (Strictly skips any Partner / Arpita JV / Franchise center, dispatching ONLY 100% Brand-Owned!)
  app.post('/api/v1190/voc/pulse/batch', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1190(req, deps);
    if (!actor.canViewNetworkVoc) {
      return res.status(403).json({ ok: false, error: 'Batch milestone pulse dispatch is restricted to CMD and Sub-Admin.' });
    }
    const items = Array.isArray(req.body && req.body.students) ? req.body.students : [];
    const sent = [];
    const skippedNonBrandOwned = [];
    for (const s of items) {
      const br = cleanStr(s.branch_code || s.branch);
      const gate = feeAckGate.assertBrandOwnedEntityCommsAllowed({ branch: br });
      if (!gate.allowed) {
        skippedNonBrandOwned.push({ enrolment_id: s.enrolment_id || '', branch_code: br, reason: gate.code || 'NON_BRAND_OWNED_BLOCKED' });
        continue;
      }
      const mk = cleanStr(s.milestone_key || 'DAY3_COUNSELOR_CHECKIN').toUpperCase();
      const m = MILESTONE_PULSES_V1190[mk] || MILESTONE_PULSES_V1190.DAY3_COUNSELOR_CHECKIN;
      sent.push({
        pulse_id: `PLS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        enrolment_id: cleanStr(s.enrolment_id),
        branch_code: br,
        milestone_key: m.key,
        channel_id: m.channel,
        sender_entity: SENDER_ENTITY_V1190
      });
    }
    return res.status(200).json({ ok: true, sentCount: sent.length, skippedNonBrandOwnedCount: skippedNonBrandOwned.length, sent, skippedNonBrandOwned });
  });

  // 3. Submit 1-Tap Student Milestone Pulse Response (1–10 Scale -> <=6 Private Recovery Ticket + Unified Helpdesk vs >=9 Voluntary GBP Review)
  app.post('/api/v1190/voc/respond', async (req, res) => {
    setNoStore(res);
    const b = req.body || {};
    const out = await recordVocResponseAndRouteV1190({
      branch: cleanStr(b.branch_code || b.branch),
      score: b.score,
      milestoneKey: b.milestone_key || 'DAY3_COUNSELOR_CHECKIN',
      pulseId: b.pulse_id,
      enrolmentId: b.enrolment_id,
      studentName: b.student_name,
      counselorName: b.counselor_name,
      facultyName: b.faculty_name,
      comment: b.comment,
      quickChips: b.quick_chips
    });
    return res.status(out.statusCode).json(out.body);
  });

  // 4. Consolidated Multi-Dimensional VoC Dashboard (CMD, Sub-Admin & Brand-Owned Branch Heads ONLY -> 403 for Partners/Others!)
  app.get('/api/v1190/voc/dashboard', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1190(req, deps);
    if (!actor.email) return res.status(401).json({ ok: false, error: 'Sign in required for VoC Intelligence.' });
    if (actor.isPartner || !actor.canViewVocDashboard) {
      return res.status(403).json({
        ok: false,
        code: 'VOC_DASHBOARD_BRAND_OWNED_ADMIN_ONLY',
        error: 'Consolidated Student VoC Dashboard is strictly restricted to CMD, Sub-Admin, and Brand-Owned Branch Heads.'
      });
    }

    const pool = getPool();
    let responses = MEM_V1190.responses.slice();
    let tickets = MEM_V1190.recoveryTickets.slice();
    if (pool && typeof pool.query === 'function') {
      try {
        const [rResp, rTkt] = await Promise.all([
          pool.query(`SELECT * FROM student_voc_responses_v1190 ORDER BY created_at DESC LIMIT 500`),
          pool.query(`SELECT * FROM student_voc_recovery_tickets_v1190 ORDER BY created_at DESC LIMIT 200`)
        ]);
        if (rResp && Array.isArray(rResp.rows)) responses = rResp.rows;
        if (rTkt && Array.isArray(rTkt.rows)) tickets = rTkt.rows;
      } catch (_e) {}
    }

    // Strict Brand-Owned filtering + Branch Head single-branch scoping
    responses = responses.filter((r) => feeAckGate.isStrictBrandOwnedFeeEntity(r.branch_code));
    tickets = tickets.filter((t) => feeAckGate.isStrictBrandOwnedFeeEntity(t.branch_code));
    if (!actor.canViewNetworkVoc) {
      const allowedLow = actor.allowedBranches.map(cleanLow).filter(Boolean);
      const matchB = (b) => allowedLow.some((a) => cleanLow(b) === a || require('./samyak_v12178_branch_identity').scopeMatchV12178(b, a, () => cleanLow(b).includes(a) || a.includes(cleanLow(b)))); // v12.1.78
      responses = responses.filter((r) => matchB(r.branch_code));
      tickets = tickets.filter((t) => matchB(t.branch_code));
    }

    const report = buildConsolidatedVocReportV1190(responses, tickets);
    return res.status(200).json({
      ok: true,
      version: 'v11.9.0',
      scope: actor.canViewNetworkVoc ? 'BRAND_OWNED_NETWORK' : (actor.primaryBranch || 'BRAND_OWNED_BRANCH'),
      data_source: pool ? 'LIVE_POSTGRES_VOC' : 'MEMORY_VOC',
      report
    });
  });

  // 5. Resolve Private Recovery Ticket (CMD / Sub-Admin / Brand-Owned Branch Head)
  app.post('/api/v1190/voc/recovery/resolve', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1190(req, deps);
    if (actor.isPartner || !actor.canViewVocDashboard) {
      return res.status(403).json({ ok: false, error: 'Resolving VoC recovery tickets is restricted to Brand-Owned Branch Heads & CMD.' });
    }
    const ticketId = cleanStr(req.body && req.body.ticket_id);
    const note = cleanStr(req.body && req.body.resolution_note);
    if (!ticketId || note.length < 5) {
      return res.status(400).json({ ok: false, error: 'ticket_id and resolution_note (>= 5 chars) are required.' });
    }
    const memT = MEM_V1190.recoveryTickets.find((t) => t.ticket_id === ticketId);
    if (memT) {
      memT.status = 'RESOLVED';
      memT.resolution_note = note;
      memT.resolved_by = actor.email;
      memT.updated_at = new Date().toISOString();
    }
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `UPDATE student_voc_recovery_tickets_v1190 SET status = 'RESOLVED', resolution_note = $2, resolved_by = $3, updated_at = NOW() WHERE ticket_id = $1`,
        [ticketId, note, actor.email]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, ticket_id: ticketId, status: 'RESOLVED', resolved_by: actor.email });
  });
}

module.exports = {
  SENDER_ENTITY_V1190,
  MILESTONE_PULSES_V1190,
  CANONICAL_4_MILESTONES_V1190,
  resolveVerifiedGbpReviewUrlV1190,
  buildConsolidatedVocReportV1190,
  renderPublicFeedbackHtmlV1190,
  ensureV1190StudentVocTables,
  mountV1190StudentVocRoutes
};
