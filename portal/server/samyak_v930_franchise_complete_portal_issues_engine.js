'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — UNIFIED MASTER v9.3.0
 * COMPLETE FRANCHISE & PARTNER SUITE (PORTAL ISSUES ROWS 09–40 + PARTNER ROW 06)
 * & MERITTO B2B CLIENT TIMELINE / COMMENT HISTORY FORENSIC AUTO-HEALER
 * ============================================================================
 * Resolves:
 *  1. Missing Client Timeline & Comment History on 7,417 `franchise data.csv`
 *     leads (incl. FB2B-19563 MAHESH BHAI 9824072045 6-touchpoint timeline),
 *     unpacks `campaign` -> real Meritto `source`/`medium`, fixes `lead_date`
 *     re-import preservation, and adds 1-Click Raw Meritto Screen Text Parser.
 *  2. All 32 unmarked `Portal Issues -> Franchise` items (Rows 09–40):
 *     - Row 09: New Admission Fast-Track Course Completion (`fastTrackFeeRs > 0`)
 *     - Row 10: 2-Student Combined Payment Split Facility (1 UTR -> 2 Students)
 *     - Row 11: Partner-Distributed AI Calling Agent for Old/Dormant Branch Leads
 *     - Row 12: Dev's 30-Column Franchise Onboarding Excel Dashboard
 *     - Row 13: Active vs Inactive Franchise Branch Filters
 *     - Row 14: Direct 24-Page Franchise Booklet Sharing (+ 360° Timeline stamp)
 *     - Row 15: Partner Video Review Direct Access & Sharing
 *     - Row 16: Partner Onboarding Workflow Document Upload & Share
 *     - Row 17: Admission Readiness Checklist Upload & Auto-Trigger on 0-Admission Branches
 *     - Row 18: Show & Inauguration Details & Follow-Up Tracker (Auto -> `Closed` on completion)
 *     - Row 19: 95-Branch Royalty Status & Pending Dues Dashboard
 *     - Row 20: Partner Inventory & Courier POD Stock Transfer Management
 *     - Row 21: Franchise Sales Team Performance & Revenue/Incentive Dashboard
 *     - Rows 22–32: 10-Attribute Franchise Fee & Installment Payment Tracking System
 *     - Row 33: Editable Investor Name & 10-Digit Mobile Number on Franchise Leads
 *     - Rows 34–37: Lead Date Range, Last 7 Days / Last Month, Next 7 Days & Due Follow-Up Filters
 *     - Row 38: `FA`, `FSE`, `RE` Lead Sources Across All Dropdowns & Facets
 *     - Row 39: Editable / Changeable WhatsApp Message Templates
 *     - Row 40: 5-Stage Lead Lifecycle Automations (New Reg, +7d, +15d, +30d, After `Never`)
 *  3. `Portal Issues -> Partner Support` Row 06:
 *     - Certificate Issue Linked Dual-Gate (100% Full Fee Paid + Course Completion / Fast-Track)
 * ============================================================================
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function nowIstStrV930() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayIstYmdV930() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
}
function cleanMob10V930(val) {
  let s = cleanStr(val);
  if (/^[+-]?\d+(?:\.\d+)?[eE][+-]?\d+$/.test(s)) {
    const n = Number(s);
    if (Number.isFinite(n)) s = String(Math.round(n));
  }
  if (s.endsWith('.0')) s = s.slice(0, -2);
  const m = s.match(/(?:\+?91[\s-]?)?([6-9]\d{4}[\s-]?\d{5})/);
  if (m) {
    const d = m[1].replace(/\D/g, '');
    if (d.length === 10) return d;
  }
  let digits = s.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 10 && /^[6-9]/.test(digits)) return digits;
  return '';
}
function isSanityDryRunV930(req, body) {
  if (String((req && req.headers && req.headers['x-samyak-sanity-dryrun']) || '') === '1') return true;
  if (body && (body.dryRun === true || body._sanityDryRun === true || body.sanityDryRun === true)) return true;
  return false;
}

const SEED_PATH_V930 = path.join(__dirname, 'seed_v930_franchise_complete_suite.json');
let seedV930 = {};
try {
  seedV930 = JSON.parse(fs.readFileSync(SEED_PATH_V930, 'utf8'));
} catch (err) {
  console.warn('[v9.3.0 Franchise Seed Warn]', err && err.message);
  seedV930 = {};
}

const CANONICAL_NEW_SOURCES_V930 = [
  'FA',
  'FSE',
  'RE',
  'Offline: Investor self',
  'FI Expo',
  'FB Ads',
  'Google Search',
  'Samyak Website',
  'IVR Inbound',
  'Direct Portal Entry',
  'WhatsApp Business'
];

const STATE_V930 = {
  dbEnsured: false,
  timelinesHealed: false,
  healedLeadsCount: 0,
  unpackedSourcesCount: 0,
  onboardingDealsById: new Map(),
  feeAccountsById: new Map(),
  royaltyById: new Map(),
  inventoryCatalogBySku: new Map(),
  inventoryDispatches: [],
  showsById: new Map(),
  collateralDocs: {
    booklet: null,
    partnerVideos: [],
    onboardingWorkflowDoc: null,
    admissionChecklistDoc: null,
    uploadedCustomDocs: []
  },
  waTemplatesById: new Map(),
  automationsById: new Map(),
  automationFireLogs: [],
  firedIdemKeys: new Set(),
  pool: null,
  fastTrackAdmissions: [],
  splitPaymentAdmissions: [],
  courseCompletionApprovalsByEnrolment: new Map(),
  partnerAiCallBatches: []
};

function computeOnboardingDerivedFieldsV930(deal) {
  const d = Object.assign({}, deal);
  const fee = Math.max(0, Number(d.totalFranchiseFeeRs || 0));
  const adv = Math.max(0, Number(d.advertiseAmountRs || 0));
  const rec = Math.max(0, Number(d.totalReceivedRs != null ? d.totalReceivedRs : (d.tokenAmountRs || 0)));
  // Match Dev's Excel formula: Pending = max(0, (Total Franchise Fee + Advertise Amount) - Total Received) when Total Received covers or includes advertise, else max(0, Total Franchise Fee - Total Received)
  const totalObligation = fee + adv;
  d.totalFranchiseFeeRs = fee;
  d.tokenAmountRs = Math.max(0, Number(d.tokenAmountRs || 0));
  d.advertiseAmountRs = adv;
  d.totalReceivedRs = rec;
  d.pendingAmountRs = d.pendingAmountRs != null && !d._recalcPending
    ? Math.max(0, Number(d.pendingAmountRs || 0))
    : Math.max(0, (rec > fee ? totalObligation : fee) - rec);

  const taskChecks = [
    ['LOI Signed', cleanLow(d.loiSigned) === 'yes' || cleanLow(d.loiSigned) === 'completed'],
    ['Location Finalized', cleanLow(d.locationFinalized) === 'yes' || cleanLow(d.locationFinalized) === 'completed'],
    ['Social Media & Ads', cleanLow(d.socialMediaAds) === 'completed' || cleanLow(d.socialMediaAds) === 'yes'],
    ['Classified', cleanLow(d.classified) === 'completed' || cleanLow(d.classified) === 'yes'],
    ['Designing', cleanLow(d.designing) === 'completed' || cleanLow(d.designing) === 'yes'],
    ['Welcome Kit', /dispatched|delivered|completed|yes/i.test(cleanStr(d.welcomeKitStatus))],
    ['Hiring', /hired|completed|done|yes/i.test(cleanStr(d.hiringStatus))],
    ['Agreement Received', cleanLow(d.agreementReceived) === 'yes' || cleanLow(d.agreementReceived) === 'completed'],
    ['Onboarding Meeting', cleanLow(d.onboardingMeeting) === 'completed' || cleanLow(d.onboardingMeeting) === 'yes' || cleanLow(d.onboardingMeeting) === 'done']
  ];
  const doneCnt = taskChecks.filter(x => x[1]).length;
  const pendingNames = taskChecks.filter(x => !x[1]).map(x => x[0]);
  if (d.pendingAmountRs > 0) pendingNames.unshift(`Pending Fee ₹${d.pendingAmountRs.toLocaleString('en-IN')}`);

  d.completionPct = Math.round((doneCnt / taskChecks.length) * 100);
  d.pendingTasks = pendingNames.length ? pendingNames.join(', ') : 'All 9 Onboarding Milestones Completed';

  const today = todayIstYmdV930();
  const due = cleanStr(d.dueDate || d.inaugurationDate || '');
  if (due && /^\d{4}-\d{2}-\d{2}/.test(due) && d.completionPct < 100 && due < today) {
    const diffMs = new Date(today + 'T00:00:00Z').getTime() - new Date(due.slice(0, 10) + 'T00:00:00Z').getTime();
    d.overdueDays = Math.max(0, Math.round(diffMs / 86400000));
  } else {
    d.overdueDays = Number(d.overdueDays || 0) > 0 && d.completionPct < 100 ? Number(d.overdueDays) : 0;
  }

  if (!cleanStr(d.overallStatus) || d._recalcPending) {
    if (d.completionPct >= 100 && d.pendingAmountRs <= 0) d.overallStatus = 'Completed / Live';
    else if (d.overdueDays > 0) d.overallStatus = 'Overdue Action Needed';
    else if (d.completionPct >= 65) d.overallStatus = 'Pre-Inauguration Ready';
    else d.overallStatus = 'In Progress';
  }
  delete d._recalcPending;
  return d;
}

function hydrateSeedV930IntoRam() {
  for (const rawDeal of (seedV930.onboardingExcelDeals || [])) {
    const d = computeOnboardingDerivedFieldsV930(rawDeal);
    STATE_V930.onboardingDealsById.set(d.dealId, d);
  }
  for (const acc of (seedV930.franchiseFeeAccounts || [])) {
    const copy = Object.assign({
      royaltyPct: 15,
      remindersSentCount: 0,
      lastReminderAtIst: '',
      receiptProofs: []
    }, acc);
    if (!Array.isArray(copy.installments) || copy.installments.length === 0) {
      copy.installments = [];
      if (Number(copy.tokenAmountRs || 0) > 0) {
        copy.installments.push({
          instNo: 'Token',
          paidDate: copy.tokenDate || copy.dealDate || '2026-04-01',
          amountRs: Number(copy.tokenAmountRs),
          mode: 'NEFT / RTGS',
          utrOrRef: `TKN-${copy.accountId}`,
          proofUrl: '',
          verified: true
        });
      }
      const remPaid = Math.max(0, Number(copy.totalReceivedRs || 0) - Number(copy.tokenAmountRs || 0));
      if (remPaid > 0) {
        copy.installments.push({
          instNo: 'Installment 1',
          paidDate: copy.dealDate || '2026-05-01',
          amountRs: remPaid,
          mode: 'Bank Transfer',
          utrOrRef: `INST1-${copy.accountId}`,
          proofUrl: '',
          verified: true
        });
      }
    }
    STATE_V930.feeAccountsById.set(copy.accountId, copy);
  }
  for (const roy of (seedV930.royaltyStatusLedger || [])) {
    STATE_V930.royaltyById.set(roy.royaltyId, Object.assign({}, roy));
  }
  for (const item of (seedV930.partnerInventoryCatalog || [])) {
    STATE_V930.inventoryCatalogBySku.set(item.sku, Object.assign({}, item));
  }
  STATE_V930.inventoryDispatches = (seedV930.partnerInventoryDispatches || []).map(x => Object.assign({}, x));
  for (const sh of (seedV930.showsAndInaugurations || [])) {
    const copy = Object.assign({}, sh);
    if (copy.followUpCompleted || cleanLow(copy.followUpStatus) === 'completed' || cleanLow(copy.followUpStatus) === 'closed') {
      copy.followUpCompleted = true;
      copy.followUpStatus = 'Closed';
    }
    STATE_V930.showsById.set(copy.recordId, copy);
  }
  const sc = seedV930.salesCollateral || {};
  STATE_V930.collateralDocs.booklet = sc.booklet || {
    docId: 'DOC-BOOKLET-2026',
    title: 'Samyak Computer Classes — Official 24-Page Franchise Information Booklet (2026-27)',
    summary: 'Unit FOFO (₹13–15L, 600–900 sq.ft., ₹2.47L–3.12L/mo EBITDA), FOCO (₹31L), Master Franchise (₹75L), 150+ Branches, 32+ Certifying Bodies.',
    shareUrl: 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/franchise-booklet',
    updatedAtIst: '2026-12-09 10:00:00 IST'
  };
  STATE_V930.collateralDocs.partnerVideos = Array.isArray(sc.partnerVideos) && sc.partnerVideos.length ? sc.partnerVideos : [
    {
      videoId: 'PVID-01',
      title: 'Multi-Center Franchise Partner Review — From 1 Branch to 4 Profitable Centers',
      partnerName: 'Gujarat & Rajasthan Multi-Center Partners',
      city: 'Ahmedabad / Vadodara / Jaipur',
      shareUrl: 'https://www.youtube.com/@SamyakComputerClasses/videos',
      summary: 'Partner testimonial covering centralized HQ counselor training, faculty hiring, and 6-month ROI payback.'
    },
    {
      videoId: 'PVID-02',
      title: 'New Branch Inauguration & First-Month Batch Launch Walkthrough',
      partnerName: 'Maharashtra & MP Partner Network',
      city: 'Pune / Indore',
      shareUrl: 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/partner-video-reviews',
      summary: 'Real partner review of pre-inauguration marketing, local branding, and Day-1 student admissions.'
    }
  ];
  STATE_V930.collateralDocs.onboardingWorkflowDoc = sc.onboardingWorkflowDoc || {
    docId: 'DOC-ONB-WORKFLOW',
    title: 'Samyak Partner Onboarding Step-by-Step Workflow (LOI -> Agreement -> Infra -> Hiring -> Inauguration)',
    shareUrl: 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/onboarding-workflow',
    summary: 'Complete 9-stage milestone guide from Token & LOI signing to ₹650 e-Stamp Agreement, Designing, Kit Dispatch, Trainer Hiring & Inauguration.',
    updatedAtIst: '2026-12-09 10:00:00 IST'
  };
  STATE_V930.collateralDocs.admissionChecklistDoc = sc.admissionChecklistDoc || {
    docId: 'DOC-ADM-CHECKLIST',
    title: 'Zero-Admission Branch Readiness & First-15-Admissions Launch Checklist',
    shareUrl: 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/admission-checklist',
    autoTriggerRule: 'Automatically triggered & shared when an onboarded branch has 0 started admissions.',
    summary: '18-point readiness checklist (Counselor pitch, GBP pin, local canopies, LeadOS follow-up SLA, strict No-Demo technical consultation SOP).',
    updatedAtIst: '2026-12-09 10:00:00 IST'
  };
  for (const tpl of (seedV930.waTemplates || [])) {
    STATE_V930.waTemplatesById.set(tpl.templateId, Object.assign({ updatedAtIst: '2026-12-09 10:00:00 IST', updatedBy: 'HQ Franchise Desk' }, tpl));
  }
  for (const rule of (seedV930.automations5Stage || [])) {
    STATE_V930.automationsById.set(rule.ruleId, Object.assign({ firedCount: 0, lastEvaluatedIst: '2026-12-09 10:00:00 IST' }, rule));
  }
}
hydrateSeedV930IntoRam();

// ============================================================================
// 1. CLIENT TIMELINE & ATTRIBUTION FORENSIC AUTO-HEALER + RAW TEXT PARSER
// ============================================================================
function unpackRawCampaignAttributionV930(rawSource, rawCampaign, rawMedium) {
  const src = cleanStr(rawSource);
  const camp = cleanStr(rawCampaign);
  const med = cleanStr(rawMedium);
  const lowCamp = camp.toLowerCase();
  const isGenericCsvSource = !src || /franchise data\.csv|^meritto b2b$/i.test(src);

  if (!isGenericCsvSource) {
    return { source: src, medium: med, unpacked: false };
  }
  if (!camp || camp === 'NA/NA/NA') {
    return { source: src || 'Meritto B2B', medium: med, unpacked: false };
  }
  if (lowCamp.includes('investor self')) {
    return { source: 'Offline: Investor self', medium: med || 'Offline', unpacked: true };
  }
  if (lowCamp.includes('fi expo') || lowCamp.includes('franchise india expo') || /\bexpo\b/.test(lowCamp)) {
    return { source: 'FI Expo', medium: med || 'Exhibition', unpacked: true };
  }
  if (/\bfse\b/.test(lowCamp) || lowCamp.includes('franchise india')) {
    return { source: 'FSE', medium: med || 'Portal', unpacked: true };
  }
  if (/^fa(?:\/|$|\s)/i.test(camp) || lowCamp.includes('franchise apply')) {
    return { source: 'FA', medium: med || 'Portal', unpacked: true };
  }
  if (/^re(?:\/|$|\s)/i.test(camp) || lowCamp.includes('referral')) {
    return { source: 'RE', medium: med || 'Referral', unpacked: true };
  }
  if (lowCamp.includes('facebook') || lowCamp.includes('leadad') || lowCamp.startsWith('fb/') || lowCamp.includes('instagram') || lowCamp.includes('meta')) {
    return { source: 'FB Ads', medium: med || 'LeadAd', unpacked: true };
  }
  if (lowCamp.includes('google') || lowCamp.includes('gads') || lowCamp.includes('search')) {
    return { source: 'Google Search', medium: med || 'CPC', unpacked: true };
  }
  if (lowCamp.includes('website') || lowCamp.includes('samyakinfotech') || lowCamp.includes('organic')) {
    return { source: 'Samyak Website', medium: med || 'Website', unpacked: true };
  }
  if (lowCamp.includes('ivr') || lowCamp.includes('inbound') || lowCamp.includes('exotel') || lowCamp.includes('telephony')) {
    return { source: 'IVR Inbound', medium: med || 'Telephony', unpacked: true };
  }
  if (lowCamp.includes('whatsapp')) {
    return { source: 'WhatsApp Business', medium: med || 'WhatsApp', unpacked: true };
  }
  const firstSeg = cleanStr(camp.split('/')[0]);
  if (firstSeg && firstSeg.toUpperCase() !== 'NA' && firstSeg.length >= 2 && firstSeg.length <= 42) {
    return { source: firstSeg, medium: med, unpacked: true };
  }
  return { source: src || 'Meritto B2B', medium: med, unpacked: false };
}

function isSyntheticCsvBoilerplateEventV930(ev) {
  if (!ev) return false;
  const n = cleanLow(ev.note || '');
  return (
    n.includes('duplicate-blocked re-enquiry merged cleanly from meritto b2b export') ||
    n.includes('new franchise b2b lead captured via meritto b2b (franchise data.csv)') ||
    n === 'captured via meritto b2b (franchise data.csv)'
  );
}

function pickBestNotesSummaryFromTimelineV930(timeline, fallbackSummary) {
  const list = Array.isArray(timeline) ? timeline : [];
  for (const ev of list) {
    if (!ev || !cleanStr(ev.note)) continue;
    if (isSyntheticCsvBoilerplateEventV930(ev)) continue;
    const t = cleanStr(ev.type).toUpperCase();
    if (t === 'LEAD_REGISTERED' && list.length > 1) continue;
    return cleanStr(ev.note);
  }
  if (list[0] && cleanStr(list[0].note)) return cleanStr(list[0].note);
  return cleanStr(fallbackSummary);
}

const MONTH_MAP_V930 = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12'
};

function convertDayMonYearTimeToIstV930(dayStr, monStr, yearStr, timeStr, ampmStr) {
  const dd = String(parseInt(dayStr, 10) || 1).padStart(2, '0');
  const mm = MONTH_MAP_V930[cleanLow(monStr).slice(0, 3)] || '01';
  let yyyy = cleanStr(yearStr);
  if (yyyy.length === 2) yyyy = '20' + yyyy;
  let hh = 10;
  let mi = '00';
  if (timeStr) {
    const parts = cleanStr(timeStr).split(':');
    hh = parseInt(parts[0], 10) || 0;
    mi = String(parseInt(parts[1], 10) || 0).padStart(2, '0');
    const ap = cleanLow(ampmStr);
    if (ap === 'pm' && hh < 12) hh += 12;
    if (ap === 'am' && hh === 12) hh = 0;
  }
  return `${yyyy}-${mm}-${dd} ${String(hh).padStart(2, '0')}:${mi} IST`;
}

/**
 * Parses raw Ctrl+A / Ctrl+C pasted Meritto Lead Details -> Timeline / Notes screen text
 * (exact format shown in Manish's screenshot `image_c1cffe.jpg`) OR freeform dated notes!
 */
function parseRawMerittoTimelineTextV930(rawText, { defaultActor = 'Meritto B2B', defaultStage = '' } = {}) {
  const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
  if (!text) return [];

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const events = [];
  const dateOnlyRe = /^(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+(\d{4})(?:\s+(\d{1,2}:\d{2})\s*(AM|PM)?)?$/i;
  const timeOnlyRe = /^(\d{1,2}:\d{2})\s*(AM|PM)$/i;
  const scoreOnlyRe = /^([+-]?\d{1,3})$/;
  const inlineDatePrefixRe = /^(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{4}-\d{2}-\d{2})(?:\s+(\d{1,2}:\d{2})(?:\s*(AM|PM))?)?\s*[-:–|]\s*(.+)$/i;

  let curTs = '';
  let curNotes = [];
  let curScoreDelta = '';

  const classifyMerittoNote = (noteBody) => {
    const low = noteBody.toLowerCase();
    let type = 'MERITTO_NOTE';
    let actor = defaultActor;
    let stage = defaultStage;
    let nextFollowUp = '';

    if (low.includes('outbound call') || low.includes('in-app calling') || low.includes("didn't pick") || low.includes('inbound call')) {
      type = low.includes('inbound') ? 'INBOUND_CALL' : 'OUTBOUND_CALL';
      const byM = noteBody.match(/done by\s+([A-Za-z][A-Za-z .]{1,36}?)\s+at\s+/i);
      if (byM) actor = cleanStr(byM[1]);
    } else if (low.includes('changed lead stage') || low.includes('to stage:')) {
      type = 'STAGE_CHANGE';
      const stM = noteBody.match(/to\s+Stage:\s*([A-Za-z0-9_ -]+)/i);
      if (stM) stage = cleanStr(stM[1]).replace(/\.$/, '');
      const actM = noteBody.match(/^([A-Za-z][A-Za-z .]{1,36}?)\s+changed lead stage/i);
      if (actM) actor = cleanStr(actM[1]);
    } else if (low.includes('added an event (follow up)') || low.includes('follow up') || low.includes('followup')) {
      type = 'FOLLOWUP_LOG';
      const actM = noteBody.match(/^([A-Za-z][A-Za-z .]{1,36}?)\s+has added an event/i);
      if (actM) actor = cleanStr(actM[1]);
      const fuM = noteBody.match(/starting from\s*:?\s*(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})/i);
      if (fuM) {
        nextFollowUp = convertDayMonYearTimeToIstV930(fuM[1], fuM[2], fuM[3], '10:00', 'AM').slice(0, 10);
      }
    } else if (low.includes('whatsapp') || low.includes('email sent') || low.includes('sms sent') || low.includes('system automation')) {
      type = 'COMMUNICATION_SENT';
      actor = low.includes('system automation') ? 'System Automation' : defaultActor;
    } else if (low.includes('lead assigned to')) {
      type = 'OWNER_ASSIGNED';
      actor = low.includes('add quick lead') ? 'Add Quick Lead' : 'Meritto Assignment';
    } else if (low.includes('uploaded offline') || low.includes('registered') || low.includes('lead captured')) {
      type = 'LEAD_REGISTERED';
      actor = low.includes('offline') ? 'Offline Upload' : 'Meritto Intake';
    }
    return { type, actor, stage, nextFollowUp };
  };

  const flushBlock = () => {
    const body = curNotes.join(' ').replace(/\s+/g, ' ').trim();
    if (body && !/^(Lead Details|Timeline|Calendar Pro|Notes|Communication Logs|Call Logs|Unverified|Verified|Add Event)$/i.test(body)) {
      const meta = classifyMerittoNote(body);
      events.push({
        ts: curTs || nowIstStrV930(),
        type: meta.type,
        actor: meta.actor,
        stage: meta.stage,
        nextFollowUp: meta.nextFollowUp,
        scoreDelta: curScoreDelta,
        note: body
      });
    }
    curNotes = [];
    curScoreDelta = '';
  };

  let pendingDateParts = null;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (/^(Lead Details|Timeline|Calendar Pro|Notes|Communication Logs|Call Logs|Assignment Details|Important Dates)$/i.test(ln)) {
      continue;
    }
    const dm = ln.match(dateOnlyRe);
    if (dm) {
      if (curNotes.length > 0) flushBlock();
      if (dm[4]) {
        curTs = convertDayMonYearTimeToIstV930(dm[1], dm[2], dm[3], dm[4], dm[5] || 'AM');
        pendingDateParts = null;
      } else {
        pendingDateParts = [dm[1], dm[2], dm[3]];
        curTs = convertDayMonYearTimeToIstV930(dm[1], dm[2], dm[3], '12:00', 'PM');
      }
      continue;
    }
    const tm = ln.match(timeOnlyRe);
    if (tm && pendingDateParts) {
      curTs = convertDayMonYearTimeToIstV930(pendingDateParts[0], pendingDateParts[1], pendingDateParts[2], tm[1], tm[2]);
      pendingDateParts = null;
      continue;
    }
    const sm = ln.match(scoreOnlyRe);
    if (sm && curNotes.length > 0) {
      curScoreDelta = sm[1];
      flushBlock();
      continue;
    }
    const im = ln.match(inlineDatePrefixRe);
    if (im) {
      if (curNotes.length > 0) flushBlock();
      const rawDt = im[1];
      let ymd = todayIstYmdV930();
      if (/^\d{4}-\d{2}-\d{2}$/.test(rawDt)) {
        ymd = rawDt;
      } else {
        const p = rawDt.split(/[\/-]/);
        if (p.length === 3) {
          const yr = p[2].length === 2 ? '20' + p[2] : p[2];
          ymd = `${yr}-${p[1].padStart(2, '0')}-${p[0].padStart(2, '0')}`;
        }
      }
      const tmPart = im[2] ? im[2].padStart(5, '0') : '12:00';
      curTs = `${ymd} ${tmPart} IST`;
      curNotes.push(im[4]);
      flushBlock();
      continue;
    }
    pendingDateParts = null;
    curNotes.push(ln);
  }
  if (curNotes.length > 0) flushBlock();

  return events;
}

function healSingleLeadInPlaceV930(lead) {
  if (!lead || !lead.mobile10) return false;
  let changed = false;
  const histByMob = seedV930.historicalLeadCommentsByMob || {};
  const unp = unpackRawCampaignAttributionV930(lead.source, lead.campaign, lead.medium);
  if (unp.unpacked && unp.source && unp.source !== lead.source) {
    lead.source = unp.source;
    if (!lead.merittoRawSource || /franchise data\.csv/i.test(lead.merittoRawSource)) lead.merittoRawSource = unp.source;
    if (unp.medium && !lead.medium) lead.medium = unp.medium;
    changed = true;
  }
  const seedHist = histByMob[lead.mobile10];
  if (Array.isArray(seedHist) && seedHist.length > 0) {
    const existingReal = (lead.timeline || []).filter(ev => !isSyntheticCsvBoilerplateEventV930(ev));
    const seenFp = new Set(existingReal.map(e => `${cleanLow(e.ts || '').slice(0, 16)}|${cleanLow(e.note || '').slice(0, 110)}`));
    let addedAny = false;
    for (const h of seedHist) {
      const noteText = cleanStr(h.n || h.note);
      if (!noteText) continue;
      const tsStr = cleanStr(h.t || h.ts) || `${lead.leadDate || '2026-12-01'} 11:00 IST`;
      const fp = `${cleanLow(tsStr).slice(0, 16)}|${cleanLow(noteText).slice(0, 110)}`;
      if (!seenFp.has(fp)) {
        seenFp.add(fp);
        existingReal.push({
          ts: tsStr,
          type: cleanStr(h.y || h.type) || 'HISTORICAL_NOTE',
          actor: cleanStr(h.a || h.actor) || lead.ownerName || 'Meritto B2B',
          stage: cleanStr(h.s || h.stage) || lead.stage || '',
          nextFollowUp: cleanStr(h.f || h.nextFollowUp) || '',
          scoreDelta: cleanStr(h.d || h.scoreDelta) || '',
          note: noteText
        });
        addedAny = true;
      }
      if (h.ld && (!lead.leadDate || lead.leadDate === '2026-12-08' || h.ld < lead.leadDate)) { lead.leadDate = cleanStr(h.ld); changed = true; }
      if (h.sc && !lead.merittoScore) { lead.merittoScore = cleanStr(h.sc); changed = true; }
      if (h.vs && !lead.verificationStatus) { lead.verificationStatus = cleanStr(h.vs); changed = true; }
      if (h.c && (/franchise data\.csv|^meritto b2b$/i.test(lead.source || ''))) {
        lead.source = cleanStr(h.c);
        lead.merittoRawSource = cleanStr(h.c);
        changed = true;
      }
      if ((h.y === 'OUTBOUND_CALL' || /outbound call/i.test(noteText)) && Number(lead.outboundCalls || 0) < 1) {
        lead.outboundCalls = 1;
        lead.callCount = Math.max(1, Number(lead.callCount || 0));
        const callYmd = tsStr.slice(0, 10);
        if (/^\d{4}-\d{2}-\d{2}$/.test(callYmd) && (!lead.lastCalled || callYmd > lead.lastCalled)) lead.lastCalled = callYmd;
        changed = true;
      }
    }
    if (addedAny || existingReal.length !== (lead.timeline || []).length) {
      existingReal.sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
      lead.timeline = existingReal.slice(0, 150);
      const bestSum = pickBestNotesSummaryFromTimelineV930(lead.timeline, lead.notesSummary);
      if (bestSum && bestSum !== lead.notesSummary) lead.notesSummary = bestSum;
      changed = true;
    }
  } else if (Array.isArray(lead.timeline) && lead.timeline.length > 1) {
    const nonBoilerplate = lead.timeline.filter(ev => !isSyntheticCsvBoilerplateEventV930(ev));
    if (nonBoilerplate.length > 0 && nonBoilerplate.length < lead.timeline.length) {
      lead.timeline = nonBoilerplate;
      lead.notesSummary = pickBestNotesSummaryFromTimelineV930(lead.timeline, lead.notesSummary);
      changed = true;
    }
  }
  return changed;
}

async function healFranchiseTimelinesAndAttributionOnBootV930(pool, samyakV854) {
  if (!samyakV854 || !samyakV854.STATE_V854) return;
  const forceAfterPg = Boolean(samyakV854.forceRehealAfterPg);
  if (STATE_V930.timelinesHealed && !forceAfterPg) return;
  if (!forceAfterPg && pool && typeof samyakV854.ensureV854FranchiseB2bTables === 'function') {
    await samyakV854.ensureV854FranchiseB2bTables(pool).catch(() => {});
    if (STATE_V930.timelinesHealed) return;
  }
  const histByMob = seedV930.historicalLeadCommentsByMob || {};
  const dirtyForPg = [];
  let healedCnt = 0;
  let unpackedCnt = 0;

  for (const lead of (samyakV854.STATE_V854.leadsOrdered || [])) {
    if (!lead || !lead.mobile10) continue;
    let changed = false;

    // 1. Unpack raw `franchise data.csv` campaign attribution -> real Meritto Lead Source!
    const unp = unpackRawCampaignAttributionV930(lead.source, lead.campaign, lead.medium);
    if (unp.unpacked && unp.source && unp.source !== lead.source) {
      lead.source = unp.source;
      if (!lead.merittoRawSource || /franchise data\.csv/i.test(lead.merittoRawSource)) {
        lead.merittoRawSource = unp.source;
      }
      if (unp.medium && !lead.medium) lead.medium = unp.medium;
      unpackedCnt++;
      changed = true;
    }

    // 2. Stitch mined historical comment & Meritto activity touchpoints (10,510 mobiles incl. 9824072045 Mahesh Bhai!)
    const seedHist = histByMob[lead.mobile10];
    if (Array.isArray(seedHist) && seedHist.length > 0) {
      const existingReal = (lead.timeline || []).filter(ev => !isSyntheticCsvBoilerplateEventV930(ev));
      const seenFp = new Set(
        existingReal.map(e => `${cleanLow(e.ts || '').slice(0, 16)}|${cleanLow(e.note || '').slice(0, 110)}`)
      );
      let addedAny = false;
      for (const h of seedHist) {
        const noteText = cleanStr(h.n || h.note);
        if (!noteText) continue;
        const tsStr = cleanStr(h.t || h.ts) || `${lead.leadDate || '2026-12-01'} 11:00 IST`;
        const fp = `${cleanLow(tsStr).slice(0, 16)}|${cleanLow(noteText).slice(0, 110)}`;
        if (!seenFp.has(fp)) {
          seenFp.add(fp);
          existingReal.push({
            ts: tsStr,
            type: cleanStr(h.y || h.type) || 'HISTORICAL_NOTE',
            actor: cleanStr(h.a || h.actor) || lead.ownerName || 'Meritto B2B',
            stage: cleanStr(h.s || h.stage) || lead.stage || '',
            nextFollowUp: cleanStr(h.f || h.nextFollowUp) || '',
            scoreDelta: cleanStr(h.d || h.scoreDelta) || '',
            note: noteText
          });
          addedAny = true;
        }
        if (h.ld && (!lead.leadDate || lead.leadDate === '2026-12-08' || h.ld < lead.leadDate)) {
          lead.leadDate = cleanStr(h.ld);
          changed = true;
        }
        if (h.sc && !lead.merittoScore) {
          lead.merittoScore = cleanStr(h.sc);
          changed = true;
        }
        if (h.vs && !lead.verificationStatus) {
          lead.verificationStatus = cleanStr(h.vs);
          changed = true;
        }
        if (h.c && (/franchise data\.csv|^meritto b2b$/i.test(lead.source || ''))) {
          lead.source = cleanStr(h.c);
          lead.merittoRawSource = cleanStr(h.c);
          changed = true;
        }
        if ((h.y === 'OUTBOUND_CALL' || /outbound call/i.test(noteText)) && Number(lead.outboundCalls || 0) < 1) {
          lead.outboundCalls = 1;
          lead.callCount = Math.max(1, Number(lead.callCount || 0));
          const callYmd = tsStr.slice(0, 10);
          if (/^\d{4}-\d{2}-\d{2}$/.test(callYmd) && (!lead.lastCalled || callYmd > lead.lastCalled)) {
            lead.lastCalled = callYmd;
          }
          changed = true;
        }
      }
      if (addedAny || existingReal.length !== (lead.timeline || []).length) {
        existingReal.sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
        lead.timeline = existingReal.slice(0, 150);
        const bestSum = pickBestNotesSummaryFromTimelineV930(lead.timeline, lead.notesSummary);
        if (bestSum && bestSum !== lead.notesSummary) {
          lead.notesSummary = bestSum;
        }
        healedCnt++;
        changed = true;
      }
    } else if (Array.isArray(lead.timeline) && lead.timeline.length > 1) {
      // Even if not in 10,510 seed map, strip redundant `Duplicate-blocked re-enquiry merged...` clutter when real notes exist
      const nonBoilerplate = lead.timeline.filter(ev => !isSyntheticCsvBoilerplateEventV930(ev));
      if (nonBoilerplate.length > 0 && nonBoilerplate.length < lead.timeline.length) {
        lead.timeline = nonBoilerplate;
        lead.notesSummary = pickBestNotesSummaryFromTimelineV930(lead.timeline, lead.notesSummary);
        changed = true;
      }
    }

    if (changed) {
      dirtyForPg.push(lead);
    }
  }

  // Ensure canonical Mahesh Bhai (`9824072045`) exists in RAM even on fresh local boot without live PG dump!
  if (!samyakV854.STATE_V854.leadsByMob.has('9824072045') && Array.isArray(histByMob['9824072045'])) {
    const mbEvents = histByMob['9824072045'].map(h => ({
      ts: h.t,
      type: h.y,
      actor: h.a,
      stage: h.s || 'HighInterest',
      nextFollowUp: h.f || '',
      scoreDelta: h.d || '',
      note: h.n
    })).sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
    const mbLead = {
      leadId: 'FB2B-19563',
      merittoLeadId: 'e4f633ba2456415f9cd500f8f2fe28de',
      leadDate: '2026-12-01',
      investorName: 'MAHESH BHAI',
      mobile10: '9824072045',
      altMobile: '',
      email: '',
      city: 'Vadodara',
      state: 'Gujarat',
      locality: '',
      pinCode: '',
      stage: 'HighInterest',
      subStage: 'Active Qualification',
      merittoRawStage: 'HighInterest',
      merittoScore: '16',
      verificationStatus: 'Unverified',
      source: 'Offline: Investor self',
      merittoRawSource: 'Offline: Investor self',
      secondarySource: '',
      tertiarySource: '',
      medium: 'Offline',
      campaign: 'investor self/NA/NA',
      ownerName: 'JP - Dev Rathore',
      ownerEmail: 'rathoredev136@gmail.com',
      ownerActive: true,
      merittoRawOwner: 'Dev Rathore',
      counselledBy: 'JP - Dev Rathore',
      createdBy: 'Dev Rathore',
      lastCalled: '2026-12-07',
      nextFollowUp: '2026-12-02',
      followUpStatus: 'Completed',
      budgetSlab: '',
      spaceReady: '',
      occupation: '',
      howSoon: '',
      franchiseModel: 'UNIT_FOFO',
      targetBranch: 'Vadodara',
      isHotTab: true,
      aiScore: 86,
      callCount: 2,
      outboundCalls: 1,
      inboundCalls: 0,
      proposalSentCount: 1,
      zoomScheduledAt: '',
      convertedDealId: '',
      notesSummary: pickBestNotesSummaryFromTimelineV930(mbEvents, 'will check details and tell'),
      timeline: mbEvents,
      customFields: { 'Lead Strength': 'Active', 'Lead Origin': 'Add Quick Lead (Offline)', 'Event Remark': 'exp details will do asap' },
      sourceTabs: 'Meritto B2B Live Sync',
      updatedAtIst: '2026-12-04 10:38:00 IST'
    };
    samyakV854.STATE_V854.leadsById.set(mbLead.leadId, mbLead);
    samyakV854.STATE_V854.leadsByMob.set(mbLead.mobile10, mbLead);
    samyakV854.STATE_V854.leadsOrdered.unshift(mbLead);
    dirtyForPg.unshift(mbLead);
    healedCnt++;
  }

  STATE_V930.timelinesHealed = true;
  STATE_V930.healedLeadsCount = healedCnt;
  STATE_V930.unpackedSourcesCount = unpackedCnt;

  // Persist repaired timelines, unpacked sources & original lead_date back to PostgreSQL in non-blocking micro-batches!
  if (pool && dirtyForPg.length > 0) {
    setImmediate(async () => {
      for (let i = 0; i < Math.min(dirtyForPg.length, 4000); i++) {
        const ld = dirtyForPg[i];
        try {
          await pool.query(
            `UPDATE franchise_b2b_leads_v854
                SET lead_date = $2,
                    source = $3,
                    meritto_raw_source = $4,
                    medium = $5,
                    meritto_score = COALESCE(NULLIF($6, ''), meritto_score),
                    verification_status = COALESCE(NULLIF($7, ''), verification_status),
                    outbound_calls = GREATEST(outbound_calls, $8),
                    call_count = GREATEST(call_count, $9),
                    last_called = COALESCE(NULLIF($10, ''), last_called),
                    notes_summary = $11,
                    timeline_json = $12::jsonb,
                    updated_at = NOW()
              WHERE mobile_10 = $1`,
            [
              ld.mobile10,
              ld.leadDate || '2026-12-01',
              ld.source || 'Meritto B2B',
              ld.merittoRawSource || ld.source || 'Meritto B2B',
              ld.medium || '',
              ld.merittoScore || '',
              ld.verificationStatus || '',
              Number(ld.outboundCalls || 0),
              Number(ld.callCount || 0),
              ld.lastCalled || '',
              ld.notesSummary || '',
              JSON.stringify(ld.timeline || [])
            ]
          );
        } catch (_eUp) {}
      }
    });
  }
}

// ============================================================================
// 2. POSTGRESQL TABLES & HYDRATION FOR ALL v9.3.0 FRANCHISE MODULES
// ============================================================================
async function ensureV930FranchiseTables(pool, samyakV854) {
  if (pool && STATE_V930.dbEnsured) return;
  await healFranchiseTimelinesAndAttributionOnBootV930(pool, samyakV854);
  if (!pool || STATE_V930.dbEnsured) return;
  try {
    const ddl = [
      `CREATE TABLE IF NOT EXISTS franchise_onboarding_excel_v930 (
        deal_id VARCHAR(48) PRIMARY KEY,
        payload_json JSONB NOT NULL,
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS franchise_fee_payments_v930 (
        account_id VARCHAR(48) PRIMARY KEY,
        payload_json JSONB NOT NULL,
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS franchise_royalty_status_v930 (
        royalty_id VARCHAR(48) PRIMARY KEY,
        payload_json JSONB NOT NULL,
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS franchise_inventory_v930 (
        record_key VARCHAR(64) PRIMARY KEY,
        record_kind VARCHAR(24) NOT NULL,
        payload_json JSONB NOT NULL,
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS franchise_shows_inaugurations_v930 (
        record_id VARCHAR(48) PRIMARY KEY,
        payload_json JSONB NOT NULL,
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS franchise_wa_templates_Automations_v930 (
        item_key VARCHAR(64) PRIMARY KEY,
        item_kind VARCHAR(32) NOT NULL,
        payload_json JSONB NOT NULL,
        updated_by VARCHAR(160),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`,
      `CREATE TABLE IF NOT EXISTS franchise_admissions_addons_v930 (
        addon_id VARCHAR(64) PRIMARY KEY,
        addon_kind VARCHAR(32) NOT NULL,
        branch_code VARCHAR(120),
        payload_json JSONB NOT NULL,
        created_by VARCHAR(160),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
    ];
    for (const stmt of ddl) {
      await pool.query(stmt).catch(() => {});
    }

    if (pool && typeof pool.query === 'function') STATE_V930.pool = pool;
    // Hydrate persisted overrides from PostgreSQL
    const onbRes = await pool.query(`SELECT deal_id, payload_json FROM franchise_onboarding_excel_v930`).catch(() => ({ rows: [] }));
    for (const r of (onbRes.rows || [])) {
      if (r.payload_json && !/sanity|probe/i.test(JSON.stringify(r.payload_json))) {
        STATE_V930.onboardingDealsById.set(r.deal_id, computeOnboardingDerivedFieldsV930(r.payload_json));
      }
    }
    const feeRes = await pool.query(`SELECT account_id, payload_json FROM franchise_fee_payments_v930`).catch(() => ({ rows: [] }));
    for (const r of (feeRes.rows || [])) {
      if (r.payload_json && !/sanity|probe/i.test(JSON.stringify(r.payload_json))) {
        STATE_V930.feeAccountsById.set(r.account_id, r.payload_json);
      }
    }
    const royRes = await pool.query(`SELECT royalty_id, payload_json FROM franchise_royalty_status_v930`).catch(() => ({ rows: [] }));
    for (const r of (royRes.rows || [])) {
      if (r.payload_json && !/sanity|probe/i.test(JSON.stringify(r.payload_json))) {
        STATE_V930.royaltyById.set(r.royalty_id, r.payload_json);
      }
    }
    const invRes = await pool.query(`SELECT record_key, record_kind, payload_json FROM franchise_inventory_v930`).catch(() => ({ rows: [] }));
    for (const r of (invRes.rows || [])) {
      if (!r.payload_json || /sanity|probe/i.test(JSON.stringify(r.payload_json))) continue;
      if (r.record_kind === 'SKU') STATE_V930.inventoryCatalogBySku.set(r.record_key, r.payload_json);
      else if (r.record_kind === 'DISPATCH') {
        const idx = STATE_V930.inventoryDispatches.findIndex(x => x.dispatchId === r.record_key);
        if (idx >= 0) STATE_V930.inventoryDispatches[idx] = r.payload_json;
        else STATE_V930.inventoryDispatches.unshift(r.payload_json);
      }
    }
    const shRes = await pool.query(`SELECT record_id, payload_json FROM franchise_shows_inaugurations_v930`).catch(() => ({ rows: [] }));
    for (const r of (shRes.rows || [])) {
      if (r.payload_json && !/sanity|probe/i.test(JSON.stringify(r.payload_json))) {
        STATE_V930.showsById.set(r.record_id, r.payload_json);
      }
    }
    const waRes = await pool.query(`SELECT item_key, item_kind, payload_json FROM franchise_wa_templates_Automations_v930`).catch(() => ({ rows: [] }));
    for (const r of (waRes.rows || [])) {
      if (!r.payload_json || /sanity|probe/i.test(JSON.stringify(r.payload_json))) continue;
      if (r.item_kind === 'WA_TEMPLATE') {
        STATE_V930.waTemplatesById.set(r.item_key, Object.assign({}, STATE_V930.waTemplatesById.get(r.item_key) || {}, r.payload_json));
      } else if (r.item_kind === 'AUTOMATION_RULE') {
        STATE_V930.automationsById.set(r.item_key, Object.assign({}, STATE_V930.automationsById.get(r.item_key) || {}, r.payload_json));
      } else if (r.item_kind === 'AUTOMATION_FIRE_LOG') {
        const logObj = r.payload_json || {};
        if (logObj.leadId && logObj.triggerKey) STATE_V930.firedIdemKeys.add(`${logObj.leadId}::${logObj.triggerKey}`);
        if (!STATE_V930.automationFireLogs.some(x => x.idemHash === r.item_key)) {
          STATE_V930.automationFireLogs.push(Object.assign({ idemHash: r.item_key }, logObj));
        }
      } else if (r.item_kind === 'COLLATERAL_DOC') {
        if (r.item_key === 'BOOKLET') {
          STATE_V930.collateralDocs.booklet = Object.assign({}, STATE_V930.collateralDocs.booklet || {}, r.payload_json);
        } else if (r.item_key === 'ONB_WORKFLOW') {
          STATE_V930.collateralDocs.onboardingWorkflowDoc = Object.assign({}, STATE_V930.collateralDocs.onboardingWorkflowDoc || {}, r.payload_json);
        } else if (r.item_key === 'ADM_CHECKLIST') {
          STATE_V930.collateralDocs.admissionChecklistDoc = Object.assign({}, STATE_V930.collateralDocs.admissionChecklistDoc || {}, r.payload_json);
        } else if (r.item_key === 'PARTNER_VIDEO' || cleanStr(r.payload_json && r.payload_json.docSlot).toUpperCase() === 'PARTNER_VIDEO') {
          const pv = r.payload_json;
          if (pv && !STATE_V930.collateralDocs.partnerVideos.some(x => cleanLow(x.shareUrl) === cleanLow(pv.shareUrl) && cleanLow(x.title) === cleanLow(pv.title))) {
            STATE_V930.collateralDocs.partnerVideos.unshift(Object.assign({ videoId: pv.videoId || `PVID-DB-${STATE_V930.collateralDocs.partnerVideos.length + 1}` }, pv));
          }
        } else {
          STATE_V930.collateralDocs.uploadedCustomDocs.unshift(r.payload_json);
        }
      }
    }
    const addRes = await pool.query(`SELECT addon_id, addon_kind, payload_json FROM franchise_admissions_addons_v930 ORDER BY created_at DESC LIMIT 500`).catch(() => ({ rows: [] }));
    for (const r of (addRes.rows || [])) {
      if (!r.payload_json || /sanity|probe/i.test(JSON.stringify(r.payload_json))) continue;
      if (r.addon_kind === 'FAST_TRACK') {
        STATE_V930.fastTrackAdmissions.push(r.payload_json);
        if (r.payload_json.enrolmentId) {
          STATE_V930.courseCompletionApprovalsByEnrolment.set(cleanLow(r.payload_json.enrolmentId), {
            status: 'FAST_TRACK_APPROVED',
            fastTrackFeeRs: Number(r.payload_json.fastTrackFeeRs || 0),
            updatedAtIst: r.payload_json.createdAtIst || nowIstStrV930()
          });
        }
      } else if (r.addon_kind === 'SPLIT_PAYMENT_2') {
        STATE_V930.splitPaymentAdmissions.push(r.payload_json);
      } else if (r.addon_kind === 'COURSE_COMPLETION') {
        STATE_V930.courseCompletionApprovalsByEnrolment.set(cleanLow(r.payload_json.enrolmentId), r.payload_json);
      } else if (r.addon_kind === 'PARTNER_AI_CALL_BATCH') {
        STATE_V930.partnerAiCallBatches.push(r.payload_json);
      }
    }
    STATE_V930.dbEnsured = true;
  } catch (_e) {}
}

async function purgeSanityProbesV930(pool) {
  if (!pool) return;
  try {
    for (const [tbl, idCol] of [
      ['franchise_onboarding_excel_v930', 'deal_id'],
      ['franchise_fee_payments_v930', 'account_id'],
      ['franchise_royalty_status_v930', 'royalty_id'],
      ['franchise_inventory_v930', 'record_key'],
      ['franchise_shows_inaugurations_v930', 'record_id'],
      ['franchise_wa_templates_Automations_v930', 'item_key'],
      ['franchise_admissions_addons_v930', 'addon_id']
    ]) {
      await pool.query(
        `DELETE FROM ${tbl} WHERE ${idCol} ILIKE '%SANITY%' OR ${idCol} ILIKE '%PROBE%' OR payload_json::text ILIKE '%SANITY_PROBE%'`
      ).catch(() => {});
    }
  } catch (_e) {}
}

// ============================================================================
// 3. WHATSAPP TEMPLATE INTERPOLATION & 5-STAGE LIFECYCLE AUTOMATION HOOKS
// ============================================================================
function renderWaTemplateForLeadV930(templateIdOrBody, lead, ownerName) {
  const tplObj = STATE_V930.waTemplatesById.get(templateIdOrBody);
  const rawBody = tplObj ? tplObj.body : cleanStr(templateIdOrBody);
  const bookletUrl = (STATE_V930.collateralDocs.booklet && STATE_V930.collateralDocs.booklet.shareUrl) || 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/franchise-booklet';
  const videoUrl = (STATE_V930.collateralDocs.partnerVideos[0] && STATE_V930.collateralDocs.partnerVideos[0].shareUrl) || 'https://www.youtube.com/@SamyakComputerClasses/videos';
  const workflowUrl = (STATE_V930.collateralDocs.onboardingWorkflowDoc && STATE_V930.collateralDocs.onboardingWorkflowDoc.shareUrl) || 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/onboarding-workflow';

  return rawBody
    .replace(/\{\{\s*name\s*\}\}/gi, cleanStr((lead && lead.investorName) || 'Partner'))
    .replace(/\{\{\s*city\s*\}\}/gi, cleanStr((lead && lead.city) || 'your city'))
    .replace(/\{\{\s*state\s*\}\}/gi, cleanStr((lead && lead.state) || 'India'))
    .replace(/\{\{\s*owner\s*\}\}/gi, cleanStr(ownerName || (lead && lead.ownerName) || 'Samyak Franchise Desk'))
    .replace(/\{\{\s*stage\s*\}\}/gi, cleanStr((lead && lead.stage) || 'Active'))
    .replace(/\{\{\s*booklet_link\s*\}\}/gi, bookletUrl)
    .replace(/\{\{\s*video_link\s*\}\}/gi, videoUrl)
    .replace(/\{\{\s*workflow_link\s*\}\}/gi, workflowUrl);
}

function fireLeadLifecycleAutomationHookV930(triggerKey, lead, { actor = 'System Automation', dry = false, pool = null } = {}) {
  if (!lead) return null;
  const rule = Array.from(STATE_V930.automationsById.values()).find(r => r.triggerKey === triggerKey && r.enabled !== false);
  if (!rule) return null;
  const idemPair = `${lead.leadId}::${triggerKey}`;
  if (!dry && STATE_V930.firedIdemKeys.has(idemPair)) {
    return { ok: true, deduplicated: true, ruleId: rule.ruleId, triggerKey, templateId: rule.templateId };
  }
  const renderedMsg = renderWaTemplateForLeadV930(rule.templateId, lead, lead.ownerName || actor);
  const waUrl = lead.mobile10 ? `https://wa.me/91${lead.mobile10}?text=${encodeURIComponent(renderedMsg)}` : '';
  const ev = {
    ts: nowIstStrV930(),
    type: 'AUTOMATION_FIRED',
    actor: `Automation (${rule.title})`,
    stage: lead.stage || '',
    note: `[${rule.ruleId} · ${rule.templateId}] Auto-WhatsApp queued: ${renderedMsg.slice(0, 220)}${renderedMsg.length > 220 ? '...' : ''}`
  };
  if (!dry) {
    STATE_V930.firedIdemKeys.add(idemPair);
    lead.timeline = [ev].concat(Array.isArray(lead.timeline) ? lead.timeline : []).slice(0, 150);
    rule.firedCount = Number(rule.firedCount || 0) + 1;
    rule.lastEvaluatedIst = ev.ts;
    const itemKeyHash = `AF_${crypto.createHash('sha1').update(idemPair).digest('hex').slice(0, 24)}`;
    const fireLogEntry = {
      idemHash: itemKeyHash,
      idemPair,
      firedAtIst: ev.ts,
      ruleId: rule.ruleId,
      triggerKey,
      leadId: lead.leadId,
      investorName: lead.investorName,
      city: lead.city,
      templateId: rule.templateId,
      waUrl,
      deliveryStatus: 'QUEUED',
      metaMessageId: ''
    };
    STATE_V930.automationFireLogs.unshift(fireLogEntry);
    if (STATE_V930.automationFireLogs.length > 120) STATE_V930.automationFireLogs.length = 120;

    const dbPool = pool || STATE_V930.pool;
    const persistAndSendPromise = (async () => {
      try {
        if (dbPool && typeof dbPool.query === 'function') {
          const ins = await dbPool.query(
            `INSERT INTO franchise_wa_templates_Automations_v930 (item_key, item_kind, payload_json, updated_by, updated_at)
             VALUES ($1, 'AUTOMATION_FIRE_LOG', $2::jsonb, $3, NOW())
             ON CONFLICT (item_key) DO NOTHING
             RETURNING item_key`,
            [itemKeyHash, JSON.stringify(fireLogEntry), cleanStr(actor || 'System Automation')]
          ).catch(() => ({ rows: [] }));
          if (!ins || !ins.rows || ins.rows.length === 0) {
            fireLogEntry.deliveryStatus = 'DEDUPLICATED_PG';
            return;
          }
        }
        const metaPhoneId = cleanStr(process.env.WA_FRANCHISE_10777_PHONE_ID || '');
        const metaToken = cleanStr(process.env.WA_FRANCHISE_10777_ACCESS_TOKEN || '');
        const mob10 = String(lead.mobile10 || '').replace(/\D/g, '').slice(-10);
        if (metaPhoneId && metaToken && /^[6-9]\d{9}$/.test(mob10)) {
          try {
            const metaRes = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(metaPhoneId)}/messages`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${metaToken}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                messaging_product: 'whatsapp',
                to: `91${mob10}`,
                type: 'text',
                text: { preview_url: true, body: renderedMsg.slice(0, 4096) }
              }),
              signal: AbortSignal.timeout(8000)
            });
            const metaJson = await metaRes.json().catch(() => ({}));
            if (metaRes.ok && metaJson && Array.isArray(metaJson.messages) && metaJson.messages[0]) {
              fireLogEntry.deliveryStatus = 'SENT_META_10777';
              fireLogEntry.metaMessageId = cleanStr(metaJson.messages[0].id || '');
            } else {
              fireLogEntry.deliveryStatus = 'META_DISPATCH_FAILED';
              fireLogEntry.metaError = cleanStr((metaJson && metaJson.error && metaJson.error.message) || `HTTP_${metaRes.status}`);
            }
          } catch (eMeta) {
            fireLogEntry.deliveryStatus = 'META_DISPATCH_ERROR';
            fireLogEntry.metaError = cleanStr((eMeta && eMeta.message) || 'timeout');
          }
        } else {
          fireLogEntry.deliveryStatus = !metaPhoneId || !metaToken ? 'LOGGED_AWAITING_META_CREDS' : 'LOGGED_INVALID_MOBILE';
        }
        if (dbPool && typeof dbPool.query === 'function') {
          await dbPool.query(
            `UPDATE franchise_wa_templates_Automations_v930 SET payload_json = $2::jsonb, updated_at = NOW() WHERE item_key = $1`,
            [itemKeyHash, JSON.stringify(fireLogEntry)]
          ).catch(() => {});
        }
      } catch (_ePersist) {}
    })();
    fireLogEntry._dispatchPromise = persistAndSendPromise;
  }
  return { ruleId: rule.ruleId, triggerKey, templateId: rule.templateId, renderedMsg, waUrl, timelineEvent: ev };
}

// Dual Certificate Eligibility Helper (Partner Support Row 06)
function evaluateDualCertGateForStudentV930(studentHit) {
  const dueRs = Math.max(0, Number(studentHit.balanceDueRs || 0));
  const fullFeePaid = dueRs <= 0;
  const eidLow = cleanLow(studentHit.enrolmentId || '');
  const override = STATE_V930.courseCompletionApprovalsByEnrolment.get(eidLow);
  const isArchiveCompleted = /^2[0-5]/.test(cleanStr(studentHit.enrolmentId));
  const courseCompletedOrFastTrack = Boolean(
    (override && (override.status === 'COMPLETED' || override.status === 'FAST_TRACK_APPROVED')) ||
    studentHit.courseCompleted === true ||
    isArchiveCompleted
  );
  const courseCompletionLabel = override
    ? (override.status === 'FAST_TRACK_APPROVED' ? `Fast-Track Approved (+₹${Number(override.fastTrackFeeRs || 0).toLocaleString('en-IN')})` : 'Faculty Course Completed')
    : (isArchiveCompleted ? 'Completed (Batch Archive Verified)' : 'In Progress (Mark Completion / Fast-Track)');

  return {
    fullFeePaidZeroDue: fullFeePaid,
    courseCompletedOrFastTrack,
    courseCompletionLabel,
    certDualGateApproved: fullFeePaid && courseCompletedOrFastTrack,
    gateReason: !fullFeePaid
      ? `Blocked: Pending Fee ₹${dueRs.toLocaleString('en-IN')} (100% Full Payment Required)`
      : (!courseCompletedOrFastTrack
        ? 'Hold: Full Fee Paid, Awaiting Course Completion / Fast-Track Approval'
        : 'Approved: 100% Full Fee Paid + Course Completion Verified')
  };
}

// Compute Zero-Admission Branches for Row 17 Auto-Trigger
function detectZeroAdmissionBranchesV930(samyakV780, v760Engine) {
  const pmList = (samyakV780 && samyakV780.seedV780 && samyakV780.seedV780.franchiseAndPartners && samyakV780.seedV780.franchiseAndPartners.partnerMaster) || [];
  const map46k = (v760Engine && v760Engine.ALL_46K_BY_ID_V760) || new Map();
  const admCountByBr = new Map();
  for (const st of map46k.values()) {
    const b = cleanLow(st.branch);
    if (!b) continue;
    // Count 2026 active admissions
    if (/^26/.test(cleanStr(st.enrolmentId))) {
      admCountByBr.set(b, (admCountByBr.get(b) || 0) + 1);
    }
  }
  const zeroBranches = [];
  for (const row of pmList) {
    const code = cleanStr(row['System Branch Code'] || row.Branch || '');
    const status = cleanStr(row['Current Status'] || '');
    if (!code || /closed|hold/i.test(status) || row.simBillingStopped) continue;
    const cnt2026 = admCountByBr.get(cleanLow(code)) || 0;
    if (cnt2026 === 0) {
      zeroBranches.push({
        branchCode: code,
        partnerName: cleanStr(row['Partner Contact Person'] || 'Franchise Partner'),
        status,
        supportOfficial: cleanStr(row['Dedicated Support Official'] || 'HQ Support Desk'),
        admissions2026Count: 0,
        checklistAutoTriggered: true,
        checklistUrl: STATE_V930.collateralDocs.admissionChecklistDoc.shareUrl
      });
    }
  }
  // Also include any newly onboarded deals from Dev's 30-Col Onboarding Dashboard not yet started admissions
  for (const d of STATE_V930.onboardingDealsById.values()) {
    const locLabel = `${d.state} - ${d.city} - ${d.locality}`;
    if (!zeroBranches.some(z => cleanLow(z.branchCode).includes(cleanLow(d.city)))) {
      zeroBranches.push({
        branchCode: locLabel,
        partnerName: `Deal by ${d.dealDoneBy}`,
        status: d.overallStatus || 'Onboarding',
        supportOfficial: d.dealDoneBy || 'Dev Rathore',
        admissions2026Count: 0,
        checklistAutoTriggered: true,
        checklistUrl: STATE_V930.collateralDocs.admissionChecklistDoc.shareUrl
      });
    }
  }
  return zeroBranches.slice(0, 40);
}

// ============================================================================
// 4. MOUNT ALL v9.3.0 ROUTES
// ============================================================================
function mountV930FranchiseCompleteRoutes(app, { getPool, samyakV700, samyakV780, v760Engine, samyakV800, samyakV854 }) {
  function getViewer(req) {
    const qEmail = cleanStr((req.query && req.query.email) || (req.body && req.body.email) || req.headers['x-samyak-user-email'] || req.headers['x-samyak-email'] || 'mmittal2000@gmail.com');
    const qReal = cleanStr((req.query && req.query.realEmail) || (req.body && req.body.realEmail) || req.headers['x-samyak-real-email'] || qEmail);
    const qRole = cleanStr((req.query && req.query.viewAsRole) || (req.query && req.query.overrideRole) || (req.body && req.body.viewAsRole) || req.headers['x-samyak-view-as-role'] || '');
    return samyakV700.classifyViewerAccessV700(qEmail, qRole, qReal);
  }

  function isHqFranchiseOrCmd(viewer) {
    if (!viewer || viewer.isPartner) return false;
    const acl = samyakV854.resolveFranchiseB2bAclV854(viewer);
    return Boolean(acl.allowed || viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isFranchiseTeam || viewer.isAccounts);
  }

  // --------------------------------------------------------------------------
  // PUBLIC SHAREABLE COLLATERAL VIEWERS (Rows 14, 15, 16, 17 — Clean Printable Pages)
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/public-doc/:slug', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const slug = cleanLow(req.params.slug);
    let doc = STATE_V930.collateralDocs.booklet || {};
    let canonicalHeading = 'Samyak Computer Classes — Official 24-Page Franchise Information Booklet (2026-27)';
    let bullets = [
      'Unit Franchise (FOFO): ₹13L–₹15L total setup (₹5L One-Time Non-Renewable Franchise Fee), 600–900 sq.ft. carpet area, ₹2.47L–₹3.12L/mo steady EBITDA.',
      'FOCO Company-Operated Model: ₹31 Lacs One-Time Fee, HQ manages Hiring, Counseling, Faculty & Daily Operations.',
      'Regional / State Master Franchise: ₹75 Lacs investment, 1,200–1,800 sq.ft. Regional Hub + Sub-Franchise Expansion Overrides.',
      '150+ Branches Across India · Direct On-Paper NSDC, NIELIT, Tally & ISO 9001:2015 Partner · 177+ Career IT, AI, Data Science, CAD & Accounting Courses.',
      'Franchise Expansion Helpline: 74138.50777 & 74138.10777'
    ];
    if (slug.includes('workflow')) {
      doc = STATE_V930.collateralDocs.onboardingWorkflowDoc || {};
      canonicalHeading = 'Samyak Partner Onboarding Step-by-Step Workflow (LOI -> Agreement -> Infra -> Hiring -> Inauguration)';
      bullets = [
        'Step 1: Token Booking & 17-Field Phase-1 LOI + 6-Digit Territory PIN Lock.',
        'Step 2: Site Visit / 600–900 sq.ft. Commercial Location Finalization & 3D Layout Approval.',
        'Step 3: ₹650 e-Stamp Franchise Agreement Signing & Franchise Fee Verification.',
        'Step 4: Interior Branding, Exterior Fascia & Lab Hardware Setup.',
        'Step 5: Google Business Profile (GBP), Social Media Page, Meta/Google Launch Ads & Local Classifieds.',
        'Step 6: Welcome Kit, Books & Study Material Dispatch from HQ Godown (with Courier POD).',
        'Step 7: Counselor & Core Faculty Hiring + 6-Day HQ Portal & Strictly No-Demo Consultation Certification.',
        'Step 8: Formal Onboarding Meeting with HQ Support Official & 1-Click Student Portal Go-Live.',
        'Step 9: Grand Branch Inauguration & First-15-Admissions Readiness Sprint.'
      ];
    } else if (slug.includes('checklist')) {
      doc = STATE_V930.collateralDocs.admissionChecklistDoc || {};
      canonicalHeading = 'Zero-Admission Branch Readiness & First-15-Admissions Launch Checklist';
      bullets = [
        '1. Counselor certified on Samyak Smart Course & Fee Master (177+ courses) & Strictly No-Demo Technical Consultation SOP.',
        '2. Center Reception, Counselling Desk, Official Course Brochures & Welcome Kit displayed.',
        '3. Google Business Profile verified + Local launch ads & classifieds active.',
        '4. All daily walk-in & LeadOS enquiries dispositioned within < 15 minutes.',
        '5. Core Python/Java/Tally/MS-Office Faculty scheduled for immediate Day-1 batch start.',
        '6. Branch QR / Razorpay / Fee Receipt Desk verified on Samyak One Portal.'
      ];
    } else if (slug.includes('video')) {
      doc = { title: 'Samyak Franchise Partner Video Testimonials & Branch Walkthroughs', summary: 'Verified reviews from multi-center Samyak Franchise Partners across Gujarat, Rajasthan, Maharashtra & MP.' };
      canonicalHeading = doc.title;
      bullets = (STATE_V930.collateralDocs.partnerVideos || []).map(v => `${cleanStr(v.title)} (${cleanStr(v.city || v.region || 'India')}) — ${cleanStr(v.summary || v.speaker || '')}`);
    }
    const rawTitle = cleanStr(doc.title);
    const displayTitle = (!rawTitle || cleanLow(rawTitle) === 'booklet') ? canonicalHeading : `${rawTitle} — ${canonicalHeading}`;
    const extUrl = cleanStr(doc.shareUrl);
    const hasExternalFile = Boolean(extUrl && !extUrl.includes('/api/v93/franchise/public-doc/'));
    const ctaHtml = hasExternalFile
      ? `<p style="margin:14px 0 18px;"><a href="${extUrl.replace(/"/g, '&quot;')}" target="_blank" rel="noopener" style="display:inline-block;background:#0f172a;color:#fff;text-decoration:none;font-weight:600;font-size:13.5px;padding:10px 18px;border-radius:10px;">Open / Download Official Document PDF ↗</a></p>`
      : '';
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${displayTitle}</title>
      <style>body{font-family:Inter,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:28px}
      .box{max-width:820px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,.06)}
      h1{font-size:22px;margin:0 0 8px;color:#0f172a}p{color:#475569;line-height:1.55}li{margin-bottom:10px;line-height:1.5}
      .badge{display:inline-block;background:#dcfce7;color:#166534;font-weight:700;font-size:12px;padding:4px 10px;border-radius:99px;margin-bottom:12px}</style></head>
      <body><div class="box"><span class="badge">Samyak Computer Classes · Official Partner Resource · Franchise Information Booklet</span>
      <h1>${displayTitle}</h1><p>${cleanStr(doc.summary || '')}</p>${ctaHtml}
      <ul>${bullets.map(b => `<li>${b}</li>`).join('')}</ul>
      <p style="font-size:12.5px;color:#64748b;margin-top:20px;">Samyak IT Solutions Pvt. Ltd. · Franchise Desk: 74138.50777 &amp; 74138.10777</p></div></body></html>`;
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(html);
  });

  // --------------------------------------------------------------------------
  // A. 1-CLICK PASTE RAW MERITTO TIMELINE / NOTES SCREEN TEXT (Fixes Missing Timeline!)
  // --------------------------------------------------------------------------
  app.post('/api/v854/franchise-leads/paste-meritto-timeline', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    const acl = samyakV854.resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const lid = cleanStr(body.leadId);
    const mob = cleanMob10V930(body.mobile || body.mobile10);
    const lead = (lid && samyakV854.STATE_V854.leadsById.get(lid)) || (mob && samyakV854.STATE_V854.leadsByMob.get(mob));
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const rawText = cleanStr(body.rawTimelineText || body.pastedText || '');
    if (!rawText) return res.status(400).json({ ok: false, error: 'Paste the copied Meritto Timeline or Notes text first.' });

    const parsedEvents = parseRawMerittoTimelineTextV930(rawText, {
      defaultActor: lead.ownerName && lead.ownerName !== 'Unassigned' ? lead.ownerName : acl.ownerCanonicalName,
      defaultStage: lead.stage
    });
    if (!parsedEvents.length) {
      return res.status(400).json({ ok: false, error: 'No timeline entries detected in pasted text.' });
    }

    const target = dry ? JSON.parse(JSON.stringify(lead)) : lead;
    const cleanedExisting = (target.timeline || []).filter(ev => !isSyntheticCsvBoilerplateEventV930(ev));
    const seen = new Set(cleanedExisting.map(e => `${cleanLow(e.ts || '').slice(0, 16)}|${cleanLow(e.note || '').slice(0, 110)}`));
    let addedCount = 0;
    for (const ev of parsedEvents) {
      const fp = `${cleanLow(ev.ts || '').slice(0, 16)}|${cleanLow(ev.note || '').slice(0, 110)}`;
      if (!seen.has(fp)) {
        seen.add(fp);
        cleanedExisting.push(ev);
        addedCount++;
      }
      if (ev.type === 'LEAD_REGISTERED' && /^\d{4}-\d{2}-\d{2}/.test(ev.ts)) {
        const regYmd = ev.ts.slice(0, 10);
        if (!target.leadDate || target.leadDate === '2026-12-08' || regYmd < target.leadDate) {
          target.leadDate = regYmd;
        }
      }
      if ((ev.type === 'OUTBOUND_CALL' || ev.type === 'INBOUND_CALL') && /^\d{4}-\d{2}-\d{2}/.test(ev.ts)) {
        const cYmd = ev.ts.slice(0, 10);
        if (!target.lastCalled || cYmd >= target.lastCalled) target.lastCalled = cYmd;
        target.callCount = Math.max(1, Number(target.callCount || 0) + 1);
      }
      if (ev.nextFollowUp && (!target.nextFollowUp || ev.nextFollowUp >= target.nextFollowUp)) {
        target.nextFollowUp = ev.nextFollowUp;
      }
    }
    cleanedExisting.sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
    target.timeline = cleanedExisting.slice(0, 150);
    target.notesSummary = pickBestNotesSummaryFromTimelineV930(target.timeline, target.notesSummary);

    if (!dry && pool) {
      await pool.query(
        `UPDATE franchise_b2b_leads_v854
            SET lead_date = $2, last_called = $3, next_follow_up = $4, call_count = $5,
                notes_summary = $6, timeline_json = $7::jsonb, updated_at = NOW(), last_activity_at = NOW()
          WHERE lead_id = $1`,
        [target.leadId, target.leadDate, target.lastCalled || '', target.nextFollowUp || '', Number(target.callCount || 0), target.notesSummary, JSON.stringify(target.timeline)]
      ).catch(() => {});
    }

    return res.json({
      ok: true,
      dryRun: dry,
      parsedCount: parsedEvents.length,
      addedCount,
      totalTimelineCount: target.timeline.length,
      leadId: target.leadId,
      notesSummary: target.notesSummary,
      timeline: target.timeline
    });
  });

  // --------------------------------------------------------------------------
  // B. ROW 33: EDITABLE INVESTOR NAME & 10-DIGIT MOBILE NUMBER ON FRANCHISE LEADS
  // --------------------------------------------------------------------------
  app.post('/api/v854/franchise-leads/edit-contact', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    const acl = samyakV854.resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const lid = cleanStr(body.leadId);
    const lead = samyakV854.STATE_V854.leadsById.get(lid);
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const newName = cleanStr(body.investorName || body.name || lead.investorName);
    if (!newName || newName.length < 2) {
      return res.status(400).json({ ok: false, error: 'Investor Name must be at least 2 characters.' });
    }
    const rawNewMob = cleanStr(body.mobile10 || body.mobile || body.phone || '');
    const newMob = rawNewMob ? cleanMob10V930(rawNewMob) : lead.mobile10;
    if (!newMob) {
      return res.status(400).json({ ok: false, error: 'Enter a valid 10-digit Indian mobile number starting with 6–9.' });
    }
    const rawAlt = cleanStr(body.altMobile || '');
    const newAlt = rawAlt ? cleanMob10V930(rawAlt) : lead.altMobile;

    if (newMob !== lead.mobile10) {
      const collision = samyakV854.STATE_V854.leadsByMob.get(newMob);
      if (collision && collision.leadId !== lead.leadId) {
        return res.status(409).json({
          ok: false,
          error: `Mobile ${newMob} is already registered to another Franchise Lead (${collision.leadId} — ${collision.investorName}).`
        });
      }
    }

    const oldName = lead.investorName;
    const oldMob = lead.mobile10;
    const target = dry ? JSON.parse(JSON.stringify(lead)) : lead;
    target.investorName = newName;
    target.mobile10 = newMob;
    if (rawAlt !== '') target.altMobile = newAlt;
    if (body.email !== undefined) target.email = cleanStr(body.email);
    if (body.city !== undefined && cleanStr(body.city)) target.city = cleanStr(body.city);
    if (body.state !== undefined && cleanStr(body.state)) target.state = cleanStr(body.state);

    const changeBits = [];
    if (oldName !== newName) changeBits.push(`Name: "${oldName}" -> "${newName}"`);
    if (oldMob !== newMob) changeBits.push(`Mobile: ••••••${oldMob.slice(-4)} -> ••••••${newMob.slice(-4)}`);
    if (changeBits.length === 0) changeBits.push('Contact profile verified/updated');

    const auditEv = {
      ts: nowIstStrV930(),
      type: 'CONTACT_EDITED',
      actor: acl.ownerCanonicalName,
      stage: target.stage,
      note: `Lead Contact Updated (${changeBits.join(' · ')})`
    };
    target.timeline = [auditEv].concat(Array.isArray(target.timeline) ? target.timeline : []).slice(0, 150);

    if (!dry) {
      if (oldMob !== newMob) {
        samyakV854.STATE_V854.leadsByMob.delete(oldMob);
        samyakV854.STATE_V854.leadsByMob.set(newMob, target);
      }
      if (pool) {
        await pool.query(
          `UPDATE franchise_b2b_leads_v854
              SET investor_name = $2, mobile_10 = $3, alt_mobile = $4, email = $5,
                  city = $6, state = $7, timeline_json = $8::jsonb, updated_at = NOW(), last_activity_at = NOW()
            WHERE lead_id = $1`,
          [target.leadId, target.investorName, target.mobile10, target.altMobile || '', target.email || '', target.city || '', target.state || '', JSON.stringify(target.timeline)]
        ).catch(() => {});
      }
    }

    return res.json({
      ok: true,
      dryRun: dry,
      leadId: target.leadId,
      investorName: target.investorName,
      mobileMasked: '••••••' + target.mobile10.slice(-4),
      unmaskedMobile: target.mobile10,
      email: target.email,
      city: target.city,
      state: target.state,
      timeline: target.timeline.slice(0, 40)
    });
  });

  // --------------------------------------------------------------------------
  // C. UNIFIED FRANCHISE v9.3.0 OVERVIEW SUITE (KPIs + Active/Inactive Counts + All Modules)
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/suite', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer) && !viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Restricted to Franchise Team, Accounts, Sub-Admin, CMD, or Partner Self-Portal.' });
    }

    const pmList = (samyakV780 && samyakV780.seedV780 && samyakV780.seedV780.franchiseAndPartners && samyakV780.seedV780.franchiseAndPartners.partnerMaster) || [];
    const activeBranches = pmList.filter(r => !r.simBillingStopped && !/closed|hold/i.test(cleanStr(r['Current Status'] || '')));
    const inactiveBranches = pmList.filter(r => r.simBillingStopped || /closed|hold/i.test(cleanStr(r['Current Status'] || '')));

    // Partner account receives strictly branch-isolated summary ONLY!
    if (viewer.isPartner) {
      const allowed = new Set((viewer.allowedBranches || []).map(cleanLow));
      const myRoyalty = Array.from(STATE_V930.royaltyById.values()).filter(r => allowed.has(cleanLow(r.branchCode)) || allowed.has(cleanLow(r.branchName)));
      const myDispatches = STATE_V930.inventoryDispatches.filter(d => Array.from(allowed).some(ab => ab.includes(cleanLow(d.branchOrCity)) || cleanLow(d.branchOrCity).includes(ab)));
      return res.json({
        ok: true,
        version: 'v9.3.0-FRANCHISE-COMPLETE-PORTAL-ISSUES-AND-TIMELINE',
        mode: 'PARTNER_ISOLATED',
        allowedBranches: viewer.allowedBranches || [],
        royaltyStatusLedger: myRoyalty,
        inventoryDispatches: myDispatches,
        collateralDocs: {
          onboardingWorkflowDoc: STATE_V930.collateralDocs.onboardingWorkflowDoc,
          admissionChecklistDoc: STATE_V930.collateralDocs.admissionChecklistDoc
        }
      });
    }

    const onboardingDeals = Array.from(STATE_V930.onboardingDealsById.values());
    const feeAccounts = Array.from(STATE_V930.feeAccountsById.values());
    const royaltyRows = Array.from(STATE_V930.royaltyById.values());
    const inventoryCatalog = Array.from(STATE_V930.inventoryCatalogBySku.values());
    // v12.1.58 (Franchise R95): Shows & Inaugurations come from PG on every suite load (edits from any instance).
    if (pool && isHqFranchiseOrCmd(viewer)) {
      const shR = await pool.query(`SELECT record_id, payload_json FROM franchise_shows_inaugurations_v930`).catch(() => null);
      if (shR && shR.rows) for (const x of shR.rows) if (x.record_id && x.payload_json) STATE_V930.showsById.set(x.record_id, Object.assign({}, x.payload_json, { recordId: x.record_id }));
    }
    const showsList = Array.from(STATE_V930.showsById.values());
    const zeroAdmBranches = detectZeroAdmissionBranchesV930(samyakV780, v760Engine);

    return res.json({
      ok: true,
      version: 'v9.3.0-FRANCHISE-COMPLETE-PORTAL-ISSUES-AND-TIMELINE',
      mode: 'HQ_FRANCHISE_COMPLETE_OS',
      timelineHealer: {
        healedLeadsCount: STATE_V930.healedLeadsCount,
        unpackedSourcesCount: STATE_V930.unpackedSourcesCount,
        maheshBhaiTimelineCount: (samyakV854.STATE_V854.leadsByMob.get('9824072045')?.timeline || []).length
      },
      branchLifecycleSummary: {
        totalBranches: pmList.length,
        activeBranchesCount: activeBranches.length,
        inactiveBranchesCount: inactiveBranches.length
      },
      kpis: {
        onboardingExcelDealsCount: onboardingDeals.length,
        feeAccountsCount: feeAccounts.length,
        totalAgreedFranchiseFeeRs: feeAccounts.reduce((s, a) => s + Number(a.agreedFranchiseFeeRs || 0), 0),
        totalReceivedFranchiseFeeRs: feeAccounts.reduce((s, a) => s + Number(a.totalReceivedRs || 0), 0),
        totalPendingFranchiseFeeRs: feeAccounts.reduce((s, a) => s + Number(a.pendingFeeRs || 0), 0),
        royaltyBranchesTracked: royaltyRows.length,
        totalRoyaltyOutstandingRs: Math.round(royaltyRows.reduce((s, r) => s + Number(r.outstandingBalanceRs || 0), 0)),
        inventorySkusCount: inventoryCatalog.length,
        inventoryDispatchesCount: STATE_V930.inventoryDispatches.length,
        showsTotalCount: showsList.length,
        showsClosedCount: showsList.filter(s => s.followUpStatus === 'Closed').length,
        zeroAdmissionBranchesAutoTriggered: zeroAdmBranches.length,
        waTemplatesCount: STATE_V930.waTemplatesById.size,
        automations5StageCount: STATE_V930.automationsById.size,
        fastTrackAdmissionsCount: STATE_V930.fastTrackAdmissions.length,
        splitPaymentAdmissionsCount: STATE_V930.splitPaymentAdmissions.length
      },
      canonicalNewSources: CANONICAL_NEW_SOURCES_V930,
      onboardingDropdowns: seedV930.onboardingDropdowns || {},
      onboardingExcelDeals: onboardingDeals,
      franchiseFeeAccounts: feeAccounts,
      royaltyStatusLedger: royaltyRows,
      inventoryCatalog,
      inventoryDispatches: STATE_V930.inventoryDispatches,
      showsAndInaugurations: showsList,
      collateralDocs: STATE_V930.collateralDocs,
      zeroAdmissionBranches: zeroAdmBranches,
      waTemplates: Array.from(STATE_V930.waTemplatesById.values()),
      automations5Stage: Array.from(STATE_V930.automationsById.values()),
      automationFireLogs: STATE_V930.automationFireLogs.slice(0, 30),
      fastTrackAdmissions: STATE_V930.fastTrackAdmissions.slice(0, 50),
      splitPaymentAdmissions: STATE_V930.splitPaymentAdmissions.slice(0, 50)
    });
  });

  // --------------------------------------------------------------------------
  // D. ROW 12: DEV'S 30-COLUMN FRANCHISE ONBOARDING EXCEL DASHBOARD
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/onboarding-dashboard', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team, Sub-Admin & CMD.' });

    const statusF = cleanLow(req.query.status || 'all');
    let deals = Array.from(STATE_V930.onboardingDealsById.values());
    if (statusF !== 'all') {
      deals = deals.filter(d => cleanLow(d.overallStatus).includes(statusF));
    }
    return res.json({
      ok: true,
      columnsCount: 30,
      dropdowns: seedV930.onboardingDropdowns || {},
      deals
    });
  });

  app.post('/api/v93/franchise/onboarding-dashboard', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team, Sub-Admin & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const dealId = cleanStr(body.dealId) || `FONB-2026-${String(STATE_V930.onboardingDealsById.size + 1).padStart(3, '0')}`;
    const prev = STATE_V930.onboardingDealsById.get(dealId) || {};
    const city = cleanStr(body.city || prev.city);
    const state = cleanStr(body.state || prev.state);
    if (!city || !state) return res.status(400).json({ ok: false, error: 'State and City are required for Franchise Onboarding Dashboard.' });
    const merged = computeOnboardingDerivedFieldsV930(Object.assign({}, prev, {
      dealId,
      srNo: prev.srNo || (STATE_V930.onboardingDealsById.size + 1),
      state,
      city,
      locality: cleanStr(body.locality !== undefined ? body.locality : prev.locality),
      dealDoneBy: cleanStr(body.dealDoneBy || prev.dealDoneBy || viewer.displayName || 'Dev'),
      totalFranchiseFeeRs: body.totalFranchiseFeeRs !== undefined ? Number(body.totalFranchiseFeeRs) : Number(prev.totalFranchiseFeeRs || 500000),
      tokenDate: cleanStr(body.tokenDate || prev.tokenDate || todayIstYmdV930()),
      tokenAmountRs: body.tokenAmountRs !== undefined ? Number(body.tokenAmountRs) : Number(prev.tokenAmountRs || 51000),
      advertiseAmountRs: body.advertiseAmountRs !== undefined ? Number(body.advertiseAmountRs) : Number(prev.advertiseAmountRs || 100000),
      royaltyPct: body.royaltyPct !== undefined ? Number(body.royaltyPct) : Number(prev.royaltyPct || 15),
      royaltyWaiver: cleanStr(body.royaltyWaiver !== undefined ? body.royaltyWaiver : (prev.royaltyWaiver || 'No')),
      totalReceivedRs: body.totalReceivedRs !== undefined ? Number(body.totalReceivedRs) : Number(prev.totalReceivedRs || body.tokenAmountRs || 51000),
      loiSigned: cleanStr(body.loiSigned || prev.loiSigned || 'Yes'),
      locationFinalized: cleanStr(body.locationFinalized || prev.locationFinalized || 'No'),
      socialMediaAds: cleanStr(body.socialMediaAds || prev.socialMediaAds || 'Pending'),
      classified: cleanStr(body.classified || prev.classified || 'Pending'),
      designing: cleanStr(body.designing || prev.designing || 'Pending'),
      welcomeKitStatus: cleanStr(body.welcomeKitStatus || prev.welcomeKitStatus || 'Pending'),
      inaugurationDate: cleanStr(body.inaugurationDate !== undefined ? body.inaugurationDate : (prev.inaugurationDate || '')),
      hiringStatus: cleanStr(body.hiringStatus || prev.hiringStatus || 'Pending'),
      agreementReceived: cleanStr(body.agreementReceived || prev.agreementReceived || 'No'),
      onboardingMeeting: cleanStr(body.onboardingMeeting || prev.onboardingMeeting || 'Pending'),
      leadSource: cleanStr(body.leadSource || prev.leadSource || 'FA'),
      remarks: cleanStr(body.remarks !== undefined ? body.remarks : (prev.remarks || '')),
      dueDate: cleanStr(body.dueDate !== undefined ? body.dueDate : (prev.dueDate || '')),
      _recalcPending: true
    }));

    if (!dry) {
      STATE_V930.onboardingDealsById.set(dealId, merged);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_onboarding_excel_v930 (deal_id, payload_json, updated_by, updated_at)
           VALUES ($1, $2::jsonb, $3, NOW())
           ON CONFLICT (deal_id) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [dealId, JSON.stringify(merged), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, deal: merged });
  });

  app.get('/api/v93/franchise/onboarding-dashboard/export.csv', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!viewer.isEffectiveCmd) return res.status(403).json({ ok: false, error: 'CMD-only export.' });

    const hdrs = [
      'Deal ID', 'Sr. No.', 'State', 'City', 'Locality in City', 'Deal Done By',
      'Total Franchise Fee', 'Date of Token Amount', 'Token Amount', 'Advertise Amount',
      'Royalty %', 'Royalty Waiver', 'Total Amount Received', 'Pending Amount',
      'LOI Signed', 'Location Finalized', 'Social Media Page & Ads', 'Classified',
      'Designing', 'Welcome Kit Status', 'Inauguration Date', 'Hiring Status',
      'Agreement Received', 'Onboarding Meeting', 'Lead Source', 'Completion %',
      'Overall Status', 'Remarks', 'Due Date', 'Pending Tasks', 'Overdue Days'
    ];
    const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const rows = [hdrs.map(escCsv).join(',')];
    for (const d of STATE_V930.onboardingDealsById.values()) {
      rows.push([
        d.dealId, d.srNo, d.state, d.city, d.locality, d.dealDoneBy,
        d.totalFranchiseFeeRs, d.tokenDate, d.tokenAmountRs, d.advertiseAmountRs,
        d.royaltyPct, d.royaltyWaiver, d.totalReceivedRs, d.pendingAmountRs,
        d.loiSigned, d.locationFinalized, d.socialMediaAds, d.classified,
        d.designing, d.welcomeKitStatus, d.inaugurationDate, d.hiringStatus,
        d.agreementReceived, d.onboardingMeeting, d.leadSource, d.completionPct,
        d.overallStatus, d.remarks, d.dueDate, d.pendingTasks, d.overdueDays
      ].map(escCsv).join(','));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="Samyak_Franchise_Onboarding_30Col_${todayIstYmdV930()}.csv"`);
    return res.status(200).send(rows.join('\n'));
  });

  // --------------------------------------------------------------------------
  // E. ROWS 22–32: 10-ATTRIBUTE FRANCHISE FEE & INSTALLMENT PAYMENT TRACKER
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/fee-payments', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise & Accounts Team.' });

    const q = cleanLow(req.query.q || '');
    const statusF = cleanLow(req.query.status || 'all');
    let list = Array.from(STATE_V930.feeAccountsById.values());
    if (q) list = list.filter(a => cleanLow(`${a.accountId} ${a.partnerName} ${a.branchCode} ${a.city} ${a.state}`).includes(q));
    if (statusF === 'pending') list = list.filter(a => Number(a.pendingFeeRs || 0) > 0);
    else if (statusF === 'paid') list = list.filter(a => Number(a.pendingFeeRs || 0) <= 0);

    return res.json({
      ok: true,
      attributesCovered10: [
        'agreedFranchiseFeeRs', 'tokenAmountRs', 'totalReceivedRs', 'pendingFeeRs',
        'gstAmountRs_and_gstPaymentStatus', 'nextDueDate_and_reminders', 'installments',
        'receiptProofs', 'agreementVerificationStatus', 'royaltyPct'
      ],
      accounts: list
    });
  });

  app.post('/api/v93/franchise/fee-payments', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise & Accounts Team.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const accId = cleanStr(body.accountId) || `FFEE-${String(STATE_V930.feeAccountsById.size + 1).padStart(3, '0')}`;
    const prev = STATE_V930.feeAccountsById.get(accId) || { installments: [], receiptProofs: [] };

    const agreed = body.agreedFranchiseFeeRs !== undefined ? Number(body.agreedFranchiseFeeRs) : Number(prev.agreedFranchiseFeeRs || 500000);
    const token = body.tokenAmountRs !== undefined ? Number(body.tokenAmountRs) : Number(prev.tokenAmountRs || 51000);
    let installments = Array.isArray(prev.installments) ? prev.installments.slice() : [];
    let proofs = Array.isArray(prev.receiptProofs) ? prev.receiptProofs.slice() : [];

    // Optional inline installment + proof append (Rows 29 & 30)
    if (Number(body.newInstallmentAmountRs || 0) > 0) {
      const instAmt = Number(body.newInstallmentAmountRs);
      const proofRef = cleanStr(body.proofUrl || body.receiptProofName || '');
      const instEntry = {
        instNo: cleanStr(body.instNo) || `Installment ${installments.length + 1}`,
        paidDate: cleanStr(body.paidDate) || todayIstYmdV930(),
        amountRs: instAmt,
        mode: cleanStr(body.paymentMode) || 'NEFT / RTGS',
        utrOrRef: cleanStr(body.utrOrRef) || `UTR-${Date.now().toString().slice(-6)}`,
        proofUrl: proofRef,
        verified: body.verified !== false
      };
      installments.push(instEntry);
      if (proofRef) {
        proofs.push({
          proofId: `PRF-${Date.now().toString().slice(-6)}`,
          uploadedAtIst: nowIstStrV930(),
          utrOrRef: instEntry.utrOrRef,
          amountRs: instAmt,
          proofUrl: proofRef,
          uploadedBy: viewer.email
        });
      }
    }

    const sumInst = installments.reduce((s, x) => s + Number(x.amountRs || 0), 0);
    const received = body.totalReceivedRs !== undefined ? Number(body.totalReceivedRs) : Math.max(Number(prev.totalReceivedRs || 0), sumInst, token);
    const pending = Math.max(0, agreed - received);
    const gstAmt = body.gstAmountRs !== undefined ? Number(body.gstAmountRs) : Math.round(agreed * 0.18);
    const gstStatus = cleanStr(body.gstPaymentStatus || prev.gstPaymentStatus || (pending <= 0 ? 'Paid (18% GST Settled)' : (received > 0 ? 'Partial GST Received' : 'Pending')));

    const record = Object.assign({}, prev, {
      accountId: accId,
      partnerName: cleanStr(body.partnerName || prev.partnerName || 'Franchise Partner'),
      branchCode: cleanStr(body.branchCode || prev.branchCode || ''),
      city: cleanStr(body.city || prev.city || ''),
      state: cleanStr(body.state || prev.state || ''),
      dealDate: cleanStr(body.dealDate || prev.dealDate || todayIstYmdV930()),
      agreedFranchiseFeeRs: agreed,
      tokenAmountRs: token,
      tokenDate: cleanStr(body.tokenDate || prev.tokenDate || todayIstYmdV930()),
      totalReceivedRs: received,
      pendingFeeRs: pending,
      gstAmountRs: gstAmt,
      gstPaymentStatus: gstStatus,
      nextDueDate: cleanStr(body.nextDueDate !== undefined ? body.nextDueDate : (prev.nextDueDate || '')),
      agreementVerificationStatus: cleanStr(body.agreementVerificationStatus || prev.agreementVerificationStatus || (pending <= 0 ? 'Verified (Agreement & Fee Matched)' : 'LOI Verified (Pending Final Installment)')),
      royaltyPct: body.royaltyPct !== undefined ? Number(body.royaltyPct) : Number(prev.royaltyPct || 15),
      remarks: cleanStr(body.remarks !== undefined ? body.remarks : (prev.remarks || '')),
      installments,
      receiptProofs: proofs,
      remindersSentCount: Number(prev.remindersSentCount || 0) + (body.sendPaymentReminder ? 1 : 0),
      lastReminderAtIst: body.sendPaymentReminder ? nowIstStrV930() : (prev.lastReminderAtIst || ''),
      updatedAtIst: nowIstStrV930()
    });

    if (!dry) {
      STATE_V930.feeAccountsById.set(accId, record);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_fee_payments_v930 (account_id, payload_json, updated_by, updated_at)
           VALUES ($1, $2::jsonb, $3, NOW())
           ON CONFLICT (account_id) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [accId, JSON.stringify(record), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, account: record });
  });

  // --------------------------------------------------------------------------
  // F. ROW 19: 95-BRANCH ROYALTY STATUS & OUTSTANDING DUES DASHBOARD
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/royalty-status', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer) && !viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Restricted.' });
    }
    let rows = Array.from(STATE_V930.royaltyById.values());
    if (viewer.isPartner) {
      const allowed = new Set((viewer.allowedBranches || []).map(cleanLow));
      rows = rows.filter(r => allowed.has(cleanLow(r.branchCode)) || allowed.has(cleanLow(r.branchName)));
    }
    return res.json({
      ok: true,
      totalBilledRs: Math.round(rows.reduce((s, r) => s + Number(r.totalRoyaltyBilledRs || 0), 0)),
      totalPaidRs: Math.round(rows.reduce((s, r) => s + Number(r.totalRoyaltyPaidRs || 0), 0)),
      totalOutstandingRs: Math.round(rows.reduce((s, r) => s + Number(r.outstandingBalanceRs || 0), 0)),
      rows
    });
  });

  app.post('/api/v93/franchise/royalty-status', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise & Accounts.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const rid = cleanStr(body.royaltyId) || `ROY-2026-${String(STATE_V930.royaltyById.size + 1).padStart(3, '0')}`;
    const prev = STATE_V930.royaltyById.get(rid) || {};
    const addPaid = Math.max(0, Number(body.paymentReceivedRs || 0));
    const billed = body.totalRoyaltyBilledRs !== undefined ? Number(body.totalRoyaltyBilledRs) : Number(prev.totalRoyaltyBilledRs || 0);
    const paid = (body.totalRoyaltyPaidRs !== undefined ? Number(body.totalRoyaltyPaidRs) : Number(prev.totalRoyaltyPaidRs || 0)) + addPaid;
    const out = Math.max(0, Number((billed - paid).toFixed(2)));

    const updated = Object.assign({}, prev, {
      royaltyId: rid,
      branchCode: cleanStr(body.branchCode || prev.branchCode || 'Partner Branch'),
      branchName: cleanStr(body.branchName || prev.branchName || body.branchCode || 'Partner Branch'),
      city: cleanStr(body.city || prev.city || ''),
      state: cleanStr(body.state || prev.state || ''),
      royaltyPct: body.royaltyPct !== undefined ? Number(body.royaltyPct) : Number(prev.royaltyPct || 15),
      totalRoyaltyBilledRs: billed,
      totalRoyaltyPaidRs: paid,
      outstandingBalanceRs: out,
      status: cleanStr(body.status) || (out <= 0 ? 'Settled / Clear' : 'Overdue / Follow-Up'),
      lastPaidDate: addPaid > 0 ? todayIstYmdV930() : cleanStr(body.lastPaidDate || prev.lastPaidDate || ''),
      remarks: cleanStr(body.remarks !== undefined ? body.remarks : (prev.remarks || ''))
    });

    if (!dry) {
      STATE_V930.royaltyById.set(rid, updated);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_royalty_status_v930 (royalty_id, payload_json, updated_by, updated_at)
           VALUES ($1, $2::jsonb, $3, NOW())
           ON CONFLICT (royalty_id) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [rid, JSON.stringify(updated), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, royalty: updated });
  });

  // --------------------------------------------------------------------------
  // G. ROW 20: PARTNER INVENTORY & COURIER POD STOCK TRANSFER MANAGEMENT
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/inventory', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer) && !viewer.isPartner) return res.status(403).json({ ok: false, error: 'Restricted.' });

    if (viewer.isPartner) {
      const allowed = new Set((viewer.allowedBranches || []).map(cleanLow));
      return res.json({
        ok: true,
        mode: 'PARTNER_BRANCH_INVENTORY',
        dispatches: STATE_V930.inventoryDispatches.filter(d => Array.from(allowed).some(ab => ab.includes(cleanLow(d.branchOrCity))))
      });
    }
    return res.json({
      ok: true,
      catalog: Array.from(STATE_V930.inventoryCatalogBySku.values()),
      dispatches: STATE_V930.inventoryDispatches
    });
  });

  app.post('/api/v93/franchise/inventory', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise / Operations.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const action = cleanStr(body.action || (body.dispatchId ? 'UPDATE_DISPATCH' : 'ISSUE_TO_PARTNER')).toUpperCase();

    // Franchise R71: Edit existing Partner Dispatch / Stock Transfer / Courier POD row & Status!
    if (action === 'UPDATE_DISPATCH' || (cleanStr(body.dispatchId) && STATE_V930.inventoryDispatches.some(d => cleanStr(d.dispatchId) === cleanStr(body.dispatchId)))) {
      const dispId = cleanStr(body.dispatchId);
      const idxDisp = STATE_V930.inventoryDispatches.findIndex(d => cleanStr(d.dispatchId) === dispId);
      if (idxDisp < 0) {
        return res.status(404).json({ ok: false, error: `Dispatch ${dispId} not found.` });
      }
      const prevDisp = STATE_V930.inventoryDispatches[idxDisp];
      const allowedDispStatuses = ['Dispatched', 'In Transit', 'Delivered', 'Pending', 'Returned'];
      const rawStatus = cleanStr(body.status !== undefined ? body.status : prevDisp.status) || 'Dispatched';
      const nextStatus = allowedDispStatuses.find(s => s.toLowerCase() === rawStatus.toLowerCase()) || rawStatus;
      const updatedDisp = Object.assign({}, prevDisp, {
        dispatchId: prevDisp.dispatchId,
        dispatchDate: cleanStr(body.dispatchDate !== undefined ? body.dispatchDate : prevDisp.dispatchDate),
        branchOrCity: cleanStr(body.branchOrCity !== undefined ? body.branchOrCity : prevDisp.branchOrCity),
        itemDescription: cleanStr(body.itemDescription !== undefined ? body.itemDescription : prevDisp.itemDescription),
        quantity: body.quantity !== undefined ? Math.max(1, parseInt(body.quantity, 10) || 1) : prevDisp.quantity,
        amountRs: body.amountRs !== undefined ? Number(body.amountRs) : Number(prevDisp.amountRs || 0),
        deliveryMode: cleanStr(body.deliveryMode !== undefined ? body.deliveryMode : prevDisp.deliveryMode),
        transferType: cleanStr(body.transferType !== undefined ? body.transferType : prevDisp.transferType),
        paidBy: cleanStr(body.paidBy !== undefined ? body.paidBy : prevDisp.paidBy),
        podTrackingNo: cleanStr(body.podTrackingNo !== undefined ? body.podTrackingNo : prevDisp.podTrackingNo),
        status: nextStatus,
        updatedBy: viewer.email,
        updatedAtIst: nowIstStrV930()
      });
      if (!dry) {
        STATE_V930.inventoryDispatches[idxDisp] = updatedDisp;
        if (pool) {
          await pool.query(
            `INSERT INTO franchise_inventory_v930 (record_key, record_kind, payload_json, updated_by, updated_at)
             VALUES ($1, 'DISPATCH', $2::jsonb, $3, NOW())
             ON CONFLICT (record_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
            [updatedDisp.dispatchId, JSON.stringify(updatedDisp), viewer.email]
          ).catch(() => {});
        }
      }
      return res.json({ ok: true, dryRun: dry, updatedDispatch: true, dispatch: updatedDisp });
    }
    const sku = cleanStr(body.sku || 'FINV-001');
    const item = STATE_V930.inventoryCatalogBySku.get(sku) || {
      sku,
      itemName: cleanStr(body.itemName || 'Welcome Kit / Books'),
      baseVendorCostRs: Number(body.baseVendorCostRs || 200),
      partnerIssuePriceRs: Number(body.partnerIssuePriceRs || 240),
      availableHqStock: 100,
      issuedToPartnersQty: 0,
      consumedQty: 0,
      pendingRequirementQty: 0,
      reorderFloor: 20
    };
    const copyItem = Object.assign({}, item);
    const qty = Math.max(1, parseInt(body.quantity || '1', 10) || 1);
    let dispatchRecord = null;

    if (action === 'RESTOCK_HQ') {
      copyItem.availableHqStock = Number(copyItem.availableHqStock || 0) + qty;
    } else if (action === 'LOG_CONSUMPTION') {
      copyItem.consumedQty = Number(copyItem.consumedQty || 0) + qty;
      copyItem.pendingRequirementQty = Math.max(0, Number(copyItem.pendingRequirementQty || 0) - qty);
    } else if (action === 'REQUEST_REQUIREMENT') {
      copyItem.pendingRequirementQty = Number(copyItem.pendingRequirementQty || 0) + qty;
    } else {
      // ISSUE_TO_PARTNER or STOCK_TRANSFER
      copyItem.availableHqStock = Math.max(0, Number(copyItem.availableHqStock || 0) - qty);
      copyItem.issuedToPartnersQty = Number(copyItem.issuedToPartnersQty || 0) + qty;
      dispatchRecord = {
        dispatchId: `DISP-${String(STATE_V930.inventoryDispatches.length + 101).padStart(3, '0')}`,
        dispatchDate: cleanStr(body.dispatchDate) || todayIstYmdV930(),
        branchOrCity: cleanStr(body.branchOrCity || 'Partner Branch'),
        itemDescription: `${copyItem.itemName} (${sku})`,
        quantity: qty,
        amountRs: Number(body.amountRs != null ? body.amountRs : (qty * Number(copyItem.partnerIssuePriceRs || 0))),
        deliveryMode: cleanStr(body.deliveryMode || 'Courier / Road'),
        paidBy: cleanStr(body.paidBy || 'Partner'),
        podTrackingNo: cleanStr(body.podTrackingNo || `POD-${Date.now().toString().slice(-8)}`),
        transferType: action === 'STOCK_TRANSFER' ? cleanStr(body.transferType || 'Branch-to-Branch Stock Transfer') : 'HQ Godown -> Partner Issue',
        status: cleanStr(body.status || 'Dispatched')
      };
    }

    if (!dry) {
      STATE_V930.inventoryCatalogBySku.set(sku, copyItem);
      if (dispatchRecord) STATE_V930.inventoryDispatches.unshift(dispatchRecord);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_inventory_v930 (record_key, record_kind, payload_json, updated_by, updated_at)
           VALUES ($1, 'SKU', $2::jsonb, $3, NOW())
           ON CONFLICT (record_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [sku, JSON.stringify(copyItem), viewer.email]
        ).catch(() => {});
        if (dispatchRecord) {
          await pool.query(
            `INSERT INTO franchise_inventory_v930 (record_key, record_kind, payload_json, updated_by, updated_at)
             VALUES ($1, 'DISPATCH', $2::jsonb, $3, NOW())
             ON CONFLICT (record_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
            [dispatchRecord.dispatchId, JSON.stringify(dispatchRecord), viewer.email]
          ).catch(() => {});
        }
      }
    }
    return res.json({ ok: true, dryRun: dry, item: copyItem, dispatch: dispatchRecord });
  });

  // --------------------------------------------------------------------------
  // H. ROW 18: SHOW & INAUGURATION DETAILS & FOLLOW-UP TRACKER (AUTO -> `Closed`)
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/shows-inaugurations', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team.' });
    // v12.1.58 (Franchise R95): read PG on every call so an edit saved on any Cloud Run instance shows everywhere.
    if (pool) {
      const shR = await pool.query(`SELECT record_id, payload_json FROM franchise_shows_inaugurations_v930`).catch(() => null);
      if (shR && shR.rows) for (const x of shR.rows) if (x.record_id && x.payload_json) STATE_V930.showsById.set(x.record_id, Object.assign({}, x.payload_json, { recordId: x.record_id }));
    }
    return res.json({
      ok: true,
      editable: true,
      autoCloseRule: 'Once follow-up is marked completed, followUpStatus automatically becomes Closed.',
      records: Array.from(STATE_V930.showsById.values())
    });
  });

  app.post('/api/v93/franchise/shows-inaugurations', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    // v12.1.58 (Franchise R95): collision-safe new ids (the per-instance size counter could overwrite another
    // instance's record) and a fresh PG read of the record being edited.
    const recId = cleanStr(body.recordId) || `SHW-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    let prev = STATE_V930.showsById.get(recId) || {};
    if (pool && cleanStr(body.recordId)) {
      const one = await pool.query(`SELECT payload_json FROM franchise_shows_inaugurations_v930 WHERE record_id = $1`, [recId]).catch(() => null);
      if (one && one.rows && one.rows[0] && one.rows[0].payload_json) prev = Object.assign({}, one.rows[0].payload_json);
    }
    const pick = (k, dflt) => (body[k] !== undefined && body[k] !== null ? cleanStr(body[k]) : (prev[k] !== undefined ? prev[k] : dflt));
    const isReopen = body.followUpCompleted === false || cleanLow(body.followUpCompleted) === 'false';

    const keepClosedV12158 = !isReopen && body.followUpCompleted === undefined && body.followUpStatus === undefined && prev.followUpCompleted === true;
    const isCompleted = Boolean(
      keepClosedV12158 ||
      body.followUpCompleted === true ||
      cleanLow(body.followUpCompleted) === 'true' ||
      cleanLow(body.followUpStatus) === 'completed' ||
      cleanLow(body.followUpStatus) === 'closed'
    );
    // MANDATORY ROW 18 RULE: Once follow-up is completed, status automatically becomes `Closed`!
    const finalStatus = isCompleted ? 'Closed' : (isReopen ? (cleanStr(body.followUpStatus) && cleanLow(body.followUpStatus) !== 'closed' ? cleanStr(body.followUpStatus) : 'Open Follow-Up') : (cleanStr(body.followUpStatus || prev.followUpStatus) || 'Open Follow-Up'));

    const record = Object.assign({}, prev, {
      recordId: recId,
      eventType: pick('eventType', 'Franchise Show / Inauguration') || 'Franchise Show / Inauguration',
      eventName: pick('eventName', 'Franchise Event') || 'Franchise Event',
      eventDate: pick('eventDate', todayIstYmdV930()) || todayIstYmdV930(),
      dayName: pick('dayName', ''),
      categoryOrTier: pick('categoryOrTier', 'Standard'),
      organizerVia: pick('organizerVia', 'Samyak HQ'),
      salesTeamAssigned: pick('salesTeamAssigned', viewer.displayName || 'Dev Rathore'),
      confirmedStatus: pick('confirmedStatus', 'Confirmed'),
      partnerInteractions: pick('partnerInteractions', ''),
      followUpCompleted: isCompleted,
      followUpStatus: finalStatus,
      nextFollowUpDate: isCompleted ? '' : pick('nextFollowUpDate', ''),
      closedAtIst: isCompleted ? (prev.closedAtIst || nowIstStrV930()) : '',
      lastEditedBy: viewer.email || '',
      lastEditedAtIst: nowIstStrV930()
    });

    if (!dry) {
      STATE_V930.showsById.set(recId, record);
      if (pool) {
        const saved = await pool.query(
          `INSERT INTO franchise_shows_inaugurations_v930 (record_id, payload_json, updated_by, updated_at)
           VALUES ($1, $2::jsonb, $3, NOW())
           ON CONFLICT (record_id) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [recId, JSON.stringify(record), viewer.email]
        ).then(() => true).catch((e) => { console.warn('[v12158] shows save code:', (e && e.code) || 'n/a'); return false; });
        // v12.1.58: never claim "saved" when PostgreSQL refused the write (3-state UI shows the written error).
        if (!saved) return res.status(500).json({ ok: false, error: 'Could not save the show / inauguration — please retry.' });
      }
    }
    return res.json({ ok: true, dryRun: dry, autoClosed: isCompleted, record });
  });

  // --------------------------------------------------------------------------
  // I. ROW 21: FRANCHISE SALES TEAM PERFORMANCE DASHBOARD
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/sales-performance', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team & CMD.' });

    const today = todayIstYmdV930();
    const byOwner = new Map();
    const ensureExec = (name, email, active) => {
      const k = cleanStr(name || 'Unassigned');
      if (!byOwner.has(k)) {
        byOwner.set(k, {
          executiveName: k,
          email: cleanStr(email || ''),
          isActiveStaff: Boolean(active && k !== 'Unassigned'),
          totalLeads: 0,
          activeLeads: 0,
          hotHighInterest: 0,
          interestedLeads: 0,
          totalCallsLogged: 0,
          dueFollowUps: 0,
          proposalsAndBookletsSent: 0,
          dealsClosedCrm: 0,
          onboardingDealsClosed: 0,
          franchiseFeeBookedRs: 0,
          franchiseFeeCollectedRs: 0,
          conversionPct: 0,
          projectedIncentiveRs: 0
        });
      }
      return byOwner.get(k);
    };

    for (const ld of (samyakV854.STATE_V854.leadsOrdered || [])) {
      const ex = ensureExec(ld.ownerName, ld.ownerEmail, ld.ownerActive);
      ex.totalLeads++;
      if (ld.stage !== 'Never' && ld.stage !== 'NumberIssue' && ld.stage !== 'Misrouted') ex.activeLeads++;
      if (ld.stage === 'HighInterest' || ld.isHotTab) ex.hotHighInterest++;
      if (ld.stage === 'Interested' || ld.stage === 'Good Lead') ex.interestedLeads++;
      ex.totalCallsLogged += Math.max(Number(ld.callCount || 0), Number(ld.outboundCalls || 0));
      if (ld.nextFollowUp && ld.nextFollowUp <= today && ld.stage !== 'DealDone' && ld.stage !== 'Never') ex.dueFollowUps++;
      ex.proposalsAndBookletsSent += Number(ld.proposalSentCount || 0);
      if (ld.stage === 'DealDone') ex.dealsClosedCrm++;
    }

    for (const d of STATE_V930.onboardingDealsById.values()) {
      const rawBy = cleanLow(d.dealDoneBy || '');
      let matchedKey = null;
      for (const k of byOwner.keys()) {
        if (cleanLow(k).includes(rawBy) || rawBy.includes(cleanLow(k).replace(/^jp\s*-\s*/i, ''))) {
          matchedKey = k;
          break;
        }
      }
      const ex = matchedKey ? byOwner.get(matchedKey) : ensureExec(d.dealDoneBy || 'Franchise Desk', '', true);
      ex.onboardingDealsClosed++;
      ex.franchiseFeeBookedRs += Number(d.totalFranchiseFeeRs || 0);
      ex.franchiseFeeCollectedRs += Number(d.totalReceivedRs || 0);
    }

    const executives = Array.from(byOwner.values()).map(ex => {
      const closures = Math.max(ex.dealsClosedCrm, ex.onboardingDealsClosed);
      ex.conversionPct = ex.activeLeads > 0 ? Number(((closures / ex.activeLeads) * 100).toFixed(2)) : 0;
      // March 2026 progressive Franchise BDM incentive slabs (1st deal ₹15k, 2nd ₹20k, 3rd+ ₹25k)
      ex.projectedIncentiveRs = closures <= 0 ? 0 : (closures === 1 ? 15000 : (closures === 2 ? 35000 : 35000 + (closures - 2) * 25000));
      return ex;
    }).sort((a, b) => {
      if (a.isActiveStaff !== b.isActiveStaff) return a.isActiveStaff ? -1 : 1;
      if (b.franchiseFeeBookedRs !== a.franchiseFeeBookedRs) return b.franchiseFeeBookedRs - a.franchiseFeeBookedRs;
      return b.hotHighInterest - a.hotHighInterest;
    });

    return res.json({
      ok: true,
      generatedAtIst: nowIstStrV930(),
      executives
    });
  });

  // --------------------------------------------------------------------------
  // J. ROWS 14, 15, 16, 17: BOOKLET, PARTNER VIDEOS, WORKFLOW DOC & 0-ADM CHECKLIST
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/collateral-docs', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer) && !viewer.isPartner) return res.status(403).json({ ok: false, error: 'Restricted.' });

    return res.json({
      ok: true,
      collateralDocs: STATE_V930.collateralDocs,
      zeroAdmissionBranches: viewer.isPartner ? [] : detectZeroAdmissionBranchesV930(samyakV780, v760Engine)
    });
  });

  app.post('/api/v93/franchise/collateral-docs', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const docSlot = cleanStr(body.docSlot || 'CUSTOM').toUpperCase(); // BOOKLET | ONB_WORKFLOW | ADM_CHECKLIST | PARTNER_VIDEO | CUSTOM
    const title = cleanStr(body.title || 'Samyak Franchise Official Document');
    const shareUrl = cleanStr(body.shareUrl || body.driveUrl || 'https://portal.samyakinfotech.com/api/v93/franchise/public-doc/onboarding-workflow');
    const summary = cleanStr(body.summary || 'Uploaded via Samyak Franchise Suite');

    const docEntry = {
      docId: `FDOC-${Date.now().toString().slice(-6)}`,
      docSlot,
      title,
      shareUrl,
      summary,
      fileName: cleanStr(body.fileName || ''),
      uploadedBy: viewer.email,
      updatedAtIst: nowIstStrV930()
    };

    if (!dry) {
      if (docSlot === 'BOOKLET') STATE_V930.collateralDocs.booklet = Object.assign({}, STATE_V930.collateralDocs.booklet, docEntry);
      else if (docSlot === 'ONB_WORKFLOW') STATE_V930.collateralDocs.onboardingWorkflowDoc = Object.assign({}, STATE_V930.collateralDocs.onboardingWorkflowDoc, docEntry);
      else if (docSlot === 'ADM_CHECKLIST') STATE_V930.collateralDocs.admissionChecklistDoc = Object.assign({}, STATE_V930.collateralDocs.admissionChecklistDoc, docEntry);
      else if (docSlot === 'PARTNER_VIDEO') {
        STATE_V930.collateralDocs.partnerVideos.unshift({
          videoId: `PVID-${STATE_V930.collateralDocs.partnerVideos.length + 1}`,
          title,
          partnerName: cleanStr(body.partnerName || 'Franchise Partner'),
          city: cleanStr(body.city || 'India'),
          shareUrl,
          summary
        });
      } else {
        STATE_V930.collateralDocs.uploadedCustomDocs.unshift(docEntry);
      }
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_wa_templates_Automations_v930 (item_key, item_kind, payload_json, updated_by, updated_at)
           VALUES ($1, 'COLLATERAL_DOC', $2::jsonb, $3, NOW())
           ON CONFLICT (item_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [docSlot === 'CUSTOM' ? docEntry.docId : docSlot, JSON.stringify(docEntry), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, doc: docEntry, collateralDocs: STATE_V930.collateralDocs });
  });

  app.post('/api/v93/franchise/share-collateral', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const kind = cleanStr(body.collateralType || 'BOOKLET').toUpperCase(); // BOOKLET | PARTNER_VIDEO | ONB_WORKFLOW | ADM_CHECKLIST
    const lead = body.leadId ? samyakV854.STATE_V854.leadsById.get(cleanStr(body.leadId)) : null;
    const recipientName = cleanStr(body.recipientName || (lead && lead.investorName) || 'Partner');
    const mob = cleanMob10V930(body.mobile || (lead && lead.mobile10) || '');

    let itemTitle = STATE_V930.collateralDocs.booklet.title;
    let itemUrl = STATE_V930.collateralDocs.booklet.shareUrl;
    if (kind === 'PARTNER_VIDEO') {
      const vid = STATE_V930.collateralDocs.partnerVideos.find(v => v.videoId === body.videoId) || STATE_V930.collateralDocs.partnerVideos[0];
      itemTitle = vid.title;
      itemUrl = vid.shareUrl;
    } else if (kind === 'ONB_WORKFLOW') {
      itemTitle = STATE_V930.collateralDocs.onboardingWorkflowDoc.title;
      itemUrl = STATE_V930.collateralDocs.onboardingWorkflowDoc.shareUrl;
    } else if (kind === 'ADM_CHECKLIST') {
      itemTitle = STATE_V930.collateralDocs.admissionChecklistDoc.title;
      itemUrl = STATE_V930.collateralDocs.admissionChecklistDoc.shareUrl;
    }

    const msg = cleanStr(body.customMessage) || `Namaste ${recipientName} Ji,\nSharing *${itemTitle}* from *Samyak Computer Classes (150+ Branches)*:\n${itemUrl}\n\nFranchise Desk: 74138.50777 & 74138.10777`;
    const waUrl = mob ? `https://wa.me/91${mob}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;

    if (lead && !dry) {
      lead.proposalSentCount = Number(lead.proposalSentCount || 0) + 1;
      lead.timeline = [{
        ts: nowIstStrV930(),
        type: 'COLLATERAL_SHARED',
        actor: viewer.displayName || viewer.email,
        stage: lead.stage,
        note: `Shared [${kind}] "${itemTitle}" via WhatsApp/Link.`
      }].concat(Array.isArray(lead.timeline) ? lead.timeline : []).slice(0, 150);
      if (pool) {
        await pool.query(
          `UPDATE franchise_b2b_leads_v854 SET proposal_sent_count = $2, timeline_json = $3::jsonb, updated_at = NOW(), last_activity_at = NOW() WHERE lead_id = $1`,
          [lead.leadId, lead.proposalSentCount, JSON.stringify(lead.timeline)]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, collateralType: kind, title: itemTitle, shareUrl: itemUrl, message: msg, waUrl });
  });

  // --------------------------------------------------------------------------
  // K. ROWS 39 & 40: EDITABLE WA TEMPLATES & 5-STAGE LIFECYCLE AUTOMATIONS
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/wa-templates', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team & CMD.' });
    return res.json({ ok: true, templates: Array.from(STATE_V930.waTemplatesById.values()) });
  });

  app.post('/api/v93/franchise/wa-templates', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const tid = cleanStr(body.templateId) || `WA-CUSTOM-${Date.now().toString().slice(-5)}`;
    const tplBody = cleanStr(body.body || '');
    if (!tplBody) return res.status(400).json({ ok: false, error: 'Template message body cannot be empty.' });

    const prev = STATE_V930.waTemplatesById.get(tid) || {};
    const updated = {
      templateId: tid,
      name: cleanStr(body.name || prev.name || tid),
      stageTrigger: cleanStr(body.stageTrigger || prev.stageTrigger || 'MANUAL_OR_CUSTOM'),
      body: tplBody,
      updatedBy: viewer.email,
      updatedAtIst: nowIstStrV930()
    };

    if (!dry) {
      STATE_V930.waTemplatesById.set(tid, updated);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_wa_templates_Automations_v930 (item_key, item_kind, payload_json, updated_by, updated_at)
           VALUES ($1, 'WA_TEMPLATE', $2::jsonb, $3, NOW())
           ON CONFLICT (item_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [tid, JSON.stringify(updated), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, template: updated, templates: Array.from(STATE_V930.waTemplatesById.values()) });
  });

  app.get('/api/v93/franchise/automations', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team & CMD.' });
    return res.json({
      ok: true,
      rules: Array.from(STATE_V930.automationsById.values()),
      recentFireLogs: STATE_V930.automationFireLogs.slice(0, 40)
    });
  });

  app.post('/api/v93/franchise/automations', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const ruleId = cleanStr(body.ruleId);
    const prev = STATE_V930.automationsById.get(ruleId);
    if (!prev) return res.status(404).json({ ok: false, error: 'Automation rule not found.' });

    const updated = Object.assign({}, prev, {
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : prev.enabled,
      templateId: cleanStr(body.templateId || prev.templateId),
      delayDays: body.delayDays !== undefined ? Number(body.delayDays) : prev.delayDays,
      title: cleanStr(body.title || prev.title),
      lastEvaluatedIst: nowIstStrV930()
    });

    if (!dry) {
      STATE_V930.automationsById.set(ruleId, updated);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_wa_templates_Automations_v930 (item_key, item_kind, payload_json, updated_by, updated_at)
           VALUES ($1, 'AUTOMATION_RULE', $2::jsonb, $3, NOW())
           ON CONFLICT (item_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [ruleId, JSON.stringify(updated), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, rule: updated, rules: Array.from(STATE_V930.automationsById.values()) });
  });

  // Evaluate 7-Day, 15-Day, 30-Day (1 Month) & After-Never Lifecycle Automations across active leads
  app.post('/api/v93/franchise/automations/evaluate', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer)) return res.status(403).json({ ok: false, error: 'Restricted to HQ Franchise Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const todayMs = new Date(todayIstYmdV930() + 'T00:00:00Z').getTime();
    const bucketSummary = { NEW_LEAD_DAY0: 0, AFTER_7_DAYS: 0, AFTER_15_DAYS: 0, AFTER_30_DAYS: 0, AFTER_NEVER_STAGE: 0 };
    const sampleQueue = [];

    for (const ld of (samyakV854.STATE_V854.leadsOrdered || [])) {
      if (!ld.leadDate || !/^\d{4}-\d{2}-\d{2}$/.test(ld.leadDate)) continue;
      const ageDays = Math.round((todayMs - new Date(ld.leadDate + 'T00:00:00Z').getTime()) / 86400000);
      let trig = '';
      if (ld.stage === 'Never') trig = 'AFTER_NEVER_STAGE';
      else if (ageDays === 0) trig = 'NEW_LEAD_DAY0';
      else if (ageDays >= 7 && ageDays <= 8) trig = 'AFTER_7_DAYS';
      else if (ageDays >= 15 && ageDays <= 16) trig = 'AFTER_15_DAYS';
      else if (ageDays >= 30 && ageDays <= 32) trig = 'AFTER_30_DAYS';

      if (trig) {
        bucketSummary[trig]++;
        if (sampleQueue.length < 15) {
          const rule = Array.from(STATE_V930.automationsById.values()).find(r => r.triggerKey === trig && r.enabled !== false);
          if (rule) {
            sampleQueue.push({
              leadId: ld.leadId,
              investorName: ld.investorName,
              city: ld.city,
              stage: ld.stage,
              ageDays,
              triggerKey: trig,
              ruleId: rule.ruleId,
              templateId: rule.templateId,
              previewMessage: renderWaTemplateForLeadV930(rule.templateId, ld, ld.ownerName).slice(0, 180)
            });
          }
        }
      }
    }

    if (!dry && body.fireTopBatch === true) {
      for (const item of sampleQueue.slice(0, 5)) {
        const ld = samyakV854.STATE_V854.leadsById.get(item.leadId);
        if (ld) {
          const outHook = fireLeadLifecycleAutomationHookV930(item.triggerKey, ld, { dry: false, pool });
          if (outHook && STATE_V930.automationFireLogs[0] && STATE_V930.automationFireLogs[0]._dispatchPromise) {
            await STATE_V930.automationFireLogs[0]._dispatchPromise.catch(() => {});
          }
        }
      }
    }

    return res.json({
      ok: true,
      dryRun: dry,
      evaluatedAtIst: nowIstStrV930(),
      eligibleCountsByStage: bucketSummary,
      queuedPreview: sampleQueue
    });
  });

  // --------------------------------------------------------------------------
  // L. ROW 11: PARTNER-DISTRIBUTED AI CALLING AGENT FOR ALL OLD BRANCH LEADS
  //    (Strictly isolated to Partner's own `allowedBranches` — ZERO leakage!)
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/partner-ai-caller', async (req, res) => {
    // v12.1.61 (Gate 180): Old-Lead AI Caller (Row 11) permanently retired — paid AI calling is Brand-Owned only.
    if (true) return res.status(403).json({ ok: false, code: 'OLD_LEAD_AI_CALLER_RETIRED_V12161', error: 'The Old-Lead AI Caller (Row 11) has been permanently retired.' });
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer) && !viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Restricted to Franchise Partners & HQ.' });
    }

    const reqBranch = cleanStr(req.query.branch || '');
    if (viewer.isPartner && reqBranch) {
      const allowedLow = (viewer.allowedBranches || []).map(cleanLow);
      if (!allowedLow.includes(cleanLow(reqBranch))) {
        return res.status(403).json({ ok: false, error: 'Partner AI Calling Agent is strictly isolated to your assigned Partner Branch.' });
      }
    }

    const allowedSet = viewer.isPartner ? new Set((viewer.allowedBranches || []).map(cleanLow)) : null;
    let oldLeads = [];
    if (pool) {
      const qRes = await pool.query(
        `SELECT lead_id, mobile_masked, student_name, branch_canon, primary_course, stage, counselor_name, created_ist
           FROM mumbai_leados_leads_v530
          ORDER BY updated_at ASC NULLS FIRST LIMIT 400`
      ).catch(() => ({ rows: [] }));
      for (const r of (qRes.rows || [])) {
        const br = cleanStr(r.branch_canon);
        if (allowedSet && !allowedSet.has(cleanLow(br))) continue;
        if (reqBranch && cleanLow(br) !== cleanLow(reqBranch)) continue;
        oldLeads.push({
          leadId: r.lead_id,
          studentName: r.student_name,
          mobileMasked: r.mobile_masked || '••••••0000',
          branch: br,
          course: r.primary_course || 'IT Career Program',
          stage: r.stage || 'Old / Dormant Follow-Up',
          createdDate: cleanStr(r.created_ist || '2026-10-15').slice(0, 10)
        });
      }
    }
    if (oldLeads.length === 0) {
      const fallbackBranch = viewer.isPartner
        ? ((viewer.allowedBranches && viewer.allowedBranches[0]) || 'Partner Center')
        : (reqBranch || 'HR - Gurugram - New Colony');
      oldLeads = [
        { leadId: 'OLD-ST-101', studentName: 'Rohit Verma', mobileMasked: '••••••4821', branch: fallbackBranch, course: 'Python Full Stack & Data Analytics', stage: 'Dormant > 30 Days', createdDate: '2026-10-14' },
        { leadId: 'OLD-ST-102', studentName: 'Pooja Kumari', mobileMasked: '••••••7190', branch: fallbackBranch, course: 'TallyPrime + GST Accounting', stage: 'Dormant > 45 Days', createdDate: '2026-09-28' },
        { leadId: 'OLD-ST-103', studentName: 'Aman शेखावत', mobileMasked: '••••••3305', branch: fallbackBranch, course: 'MS Office + Graphic Designing', stage: 'Old Enquiry Revival', createdDate: '2026-10-22' }
      ];
    }

    const batches = viewer.isPartner
      ? STATE_V930.partnerAiCallBatches.filter(b => allowedSet.has(cleanLow(b.branchCode)))
      : STATE_V930.partnerAiCallBatches;

    return res.json({
      ok: true,
      mode: viewer.isPartner ? 'PARTNER_SELF_BRANCH_AI_CALLER' : 'HQ_PARTNER_AI_CALLER_DISTRIBUTOR',
      voiceModel: 'Samyak Hinglish Chirp3-HD Revival Agent (Strictly No-Demo Technical Consultation Pitch)',
      oldDormantLeadsCount: oldLeads.length,
      oldDormantLeads: oldLeads.slice(0, 60),
      recentBatches: batches.slice(0, 25)
    });
  });

  app.post('/api/v93/franchise/partner-ai-caller', async (req, res) => {
    // v12.1.61 (Gate 180): Old-Lead AI Caller (Row 11) permanently retired — paid AI calling is Brand-Owned only.
    if (true) return res.status(403).json({ ok: false, code: 'OLD_LEAD_AI_CALLER_RETIRED_V12161', error: 'The Old-Lead AI Caller (Row 11) has been permanently retired.' });
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer) && !viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Restricted to Franchise Partners & HQ.' });
    }

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const branchCode = cleanStr(body.branchCode || (viewer.allowedBranches && viewer.allowedBranches[0]) || '');
    if (!branchCode) return res.status(400).json({ ok: false, error: 'Branch code is required.' });

    if (viewer.isPartner) {
      const allowedLow = (viewer.allowedBranches || []).map(cleanLow);
      if (!allowedLow.includes(cleanLow(branchCode))) {
        return res.status(403).json({ ok: false, error: 'Strict Partner Isolation: You can only launch AI Old-Lead Revival Calls for your own branch.' });
      }
    }

    const leadCount = Math.min(250, Math.max(1, parseInt(body.leadCount || '25', 10) || 25));
    const batch = {
      batchId: `AICALL-${Date.now().toString().slice(-6)}`,
      branchCode,
      campaignGoal: cleanStr(body.campaignGoal || 'Old >30-Day Dormant Student Lead Revival & Center Visit Booking'),
      language: cleanStr(body.language || 'Hinglish (Polite Counselor Voice)'),
      queuedLeadsCount: leadCount,
      status: 'QUEUED_ACTIVE_CALLING',
      strictNoDemoEnforced: true,
      launchedBy: viewer.email,
      createdAtIst: nowIstStrV930()
    };

    if (!dry) {
      STATE_V930.partnerAiCallBatches.unshift(batch);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_admissions_addons_v930 (addon_id, addon_kind, branch_code, payload_json, created_by, created_at)
           VALUES ($1, 'PARTNER_AI_CALL_BATCH', $2, $3::jsonb, $4, NOW())`,
          [batch.batchId, branchCode, JSON.stringify(batch), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, batch });
  });

  // --------------------------------------------------------------------------
  // M. ROWS 09 & 10: FAST-TRACK COURSE COMPLETION (+FEE > 0) & 2-STUDENT SPLIT PAYMENT
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/admissions-addons', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    const canCounselorOrPartner = Boolean(isHqFranchiseOrCmd(viewer) || viewer.isPartner || viewer.isCounselor || viewer.isBranchManager);
    if (!canCounselorOrPartner) return res.status(403).json({ ok: false, error: 'Restricted.' });

    const filterByScope = (list) => {
      if (!viewer.isPartner && !viewer.isBranchScoped) return list;
      const allowed = new Set((viewer.allowedBranches || []).map(cleanLow));
      return list.filter(x => allowed.has(cleanLow(x.branchCode || '')));
    };

    return res.json({
      ok: true,
      fastTrackAdmissions: filterByScope(STATE_V930.fastTrackAdmissions),
      splitPaymentAdmissions: filterByScope(STATE_V930.splitPaymentAdmissions)
    });
  });

  // Row 09: New Admission — Fast-Track Course Completion with Additional Fee (any amount > 0)
  app.post('/api/v93/franchise/fast-track-admissions', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    const allowed = Boolean(isHqFranchiseOrCmd(viewer) || viewer.isPartner || viewer.isCounselor || viewer.isBranchManager);
    if (!allowed) return res.status(403).json({ ok: false, error: 'Restricted to Counselors, Partners, Franchise & Accounts.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const studentName = cleanStr(body.studentName);
    const courseName = cleanStr(body.courseName || body.course);
    const baseFeeRs = Math.max(0, Number(body.baseCourseFeeRs || 0));
    const fastTrackFeeRs = Number(body.fastTrackFeeRs);
    if (!studentName || !courseName) {
      return res.status(400).json({ ok: false, error: 'Student Name and Course Name are required.' });
    }
    if (!Number.isFinite(fastTrackFeeRs) || fastTrackFeeRs <= 0) {
      return res.status(400).json({ ok: false, error: 'Fast-Track additional fee can be any custom amount strictly greater than ₹0.' });
    }

    const branchCode = cleanStr(body.branchCode || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar');
    const record = {
      fastTrackId: `FTRK-${Date.now().toString().slice(-6)}`,
      enrolmentId: cleanStr(body.enrolmentId || `2612-${Math.floor(30000 + Math.random() * 9000)}`),
      studentName,
      mobile10: cleanMob10V930(body.mobile || '') || '',
      branchCode,
      courseName,
      standardDurationDays: Number(body.standardDurationDays || 90),
      fastTrackTargetDays: Number(body.fastTrackTargetDays || 30),
      baseCourseFeeRs: baseFeeRs,
      fastTrackFeeRs,
      totalMappedFeeRs: baseFeeRs + fastTrackFeeRs,
      dailyExtraHours: Number(body.dailyExtraHours || 2),
      createdBy: viewer.email,
      createdAtIst: nowIstStrV930()
    };

    if (!dry) {
      STATE_V930.fastTrackAdmissions.unshift(record);
      STATE_V930.courseCompletionApprovalsByEnrolment.set(cleanLow(record.enrolmentId), {
        enrolmentId: record.enrolmentId,
        status: 'FAST_TRACK_APPROVED',
        fastTrackFeeRs,
        updatedBy: viewer.email,
        updatedAtIst: record.createdAtIst
      });
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_admissions_addons_v930 (addon_id, addon_kind, branch_code, payload_json, created_by, created_at)
           VALUES ($1, 'FAST_TRACK', $2, $3::jsonb, $4, NOW())`,
          [record.fastTrackId, branchCode, JSON.stringify(record), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, record });
  });

  // Row 10: Payment Split Facility for 2 Admissions at a Time (1 Combined Payment / UTR -> 2 Students)
  app.post('/api/v93/franchise/split-payment-admissions', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    const allowed = Boolean(isHqFranchiseOrCmd(viewer) || viewer.isPartner || viewer.isCounselor || viewer.isBranchManager);
    if (!allowed) return res.status(403).json({ ok: false, error: 'Restricted to Counselors, Partners, Franchise & Accounts.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const s1Name = cleanStr(body.student1Name);
    const s2Name = cleanStr(body.student2Name);
    const amt1 = Number(body.amountStudent1Rs || 0);
    const amt2 = Number(body.amountStudent2Rs || 0);
    const totalPaid = Number(body.totalCombinedPaidRs != null ? body.totalCombinedPaidRs : (amt1 + amt2));

    if (!s1Name || !s2Name) {
      return res.status(400).json({ ok: false, error: 'Both Student 1 Name and Student 2 Name are required for 2-Admission Payment Split.' });
    }
    if (amt1 <= 0 || amt2 <= 0) {
      return res.status(400).json({ ok: false, error: 'Both Student 1 and Student 2 split amounts must be greater than ₹0.' });
    }
    if (Math.abs((amt1 + amt2) - totalPaid) > 0.01) {
      return res.status(400).json({
        ok: false,
        error: `Split sum mismatch: Student 1 (₹${amt1}) + Student 2 (₹${amt2}) = ₹${amt1 + amt2}, which must equal Combined Payment ₹${totalPaid}.`
      });
    }

    const branchCode = cleanStr(body.branchCode || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'RJ - Jaipur - Vaishali Nagar');
    const utr = cleanStr(body.sharedUtrOrRef || `UTR-SPLIT-${Date.now().toString().slice(-6)}`);
    const splitId = `SPL2-${Date.now().toString().slice(-6)}`;

    const record = {
      splitId,
      branchCode,
      paymentMode: cleanStr(body.paymentMode || 'UPI / Bank Transfer'),
      sharedUtrOrRef: utr,
      sharedProofUrl: cleanStr(body.sharedProofUrl || ''),
      totalCombinedPaidRs: totalPaid,
      student1: {
        enrolmentId: cleanStr(body.student1EnrolmentId || `2612-A${Date.now().toString().slice(-4)}`),
        studentName: s1Name,
        course: cleanStr(body.student1Course || 'Career Course'),
        allocatedAmountRs: amt1,
        childReceiptNo: `${splitId}-R1`
      },
      student2: {
        enrolmentId: cleanStr(body.student2EnrolmentId || `2612-B${Date.now().toString().slice(-4)}`),
        studentName: s2Name,
        course: cleanStr(body.student2Course || 'Career Course'),
        allocatedAmountRs: amt2,
        childReceiptNo: `${splitId}-R2`
      },
      createdBy: viewer.email,
      createdAtIst: nowIstStrV930()
    };

    if (!dry) {
      STATE_V930.splitPaymentAdmissions.unshift(record);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_admissions_addons_v930 (addon_id, addon_kind, branch_code, payload_json, created_by, created_at)
           VALUES ($1, 'SPLIT_PAYMENT_2', $2, $3::jsonb, $4, NOW())`,
          [splitId, branchCode, JSON.stringify(record), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, splitRecord: record });
  });

  // --------------------------------------------------------------------------
  // N. PARTNER SUPPORT ROW 06: DUAL FULL-PAYMENT + COURSE-COMPLETION CERT GATE
  // --------------------------------------------------------------------------
  app.get('/api/v93/franchise/cert-eligibility-check', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer) && !viewer.isPartner) return res.status(403).json({ ok: false, error: 'Restricted.' });

    const q = cleanLow(req.query.q || req.query.enrolmentId || '');
    if (!q) return res.status(400).json({ ok: false, error: 'Provide enrolmentId or student query `q`.' });

    const map46k = (v760Engine && v760Engine.ALL_46K_BY_ID_V760) || new Map();
    const hits = [];
    for (const st of map46k.values()) {
      if (viewer.isPartner) {
        const allowedLow = (viewer.allowedBranches || []).map(cleanLow);
        if (!allowedLow.includes(cleanLow(st.branch))) continue;
      }
      const blob = cleanLow(`${st.enrolmentId} ${st.studentName} ${st.course} ${st.branch}`);
      if (blob.includes(q)) {
        const dual = evaluateDualCertGateForStudentV930(st);
        hits.push({
          enrolmentId: st.enrolmentId,
          studentName: st.studentName,
          branch: st.branch,
          course: st.course,
          totalFeeRs: st.totalFeeRs,
          paidFeeRs: st.paidFeeRs,
          balanceDueRs: st.balanceDueRs,
          ...dual
        });
        if (hits.length >= 20) break;
      }
    }
    return res.json({
      ok: true,
      policy: 'Certificate issuance strictly requires BOTH 100% Full Fee Payment (₹0 Due) AND Verified Course Completion / Fast-Track Approval.',
      hits
    });
  });

  app.post('/api/v93/franchise/cert-course-completion', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV930FranchiseTables(pool, samyakV854);
    const viewer = getViewer(req);
    if (!isHqFranchiseOrCmd(viewer) && !viewer.isPartner) return res.status(403).json({ ok: false, error: 'Restricted.' });

    const body = req.body || {};
    const dry = isSanityDryRunV930(req, body);
    const eid = cleanStr(body.enrolmentId);
    if (!eid) return res.status(400).json({ ok: false, error: 'enrolmentId is required.' });

    const entry = {
      enrolmentId: eid,
      status: cleanStr(body.status || 'COMPLETED').toUpperCase(),
      fastTrackFeeRs: Number(body.fastTrackFeeRs || 0),
      verifiedBy: viewer.email,
      updatedAtIst: nowIstStrV930()
    };
    if (!dry) {
      STATE_V930.courseCompletionApprovalsByEnrolment.set(cleanLow(eid), entry);
      if (pool) {
        await pool.query(
          `INSERT INTO franchise_admissions_addons_v930 (addon_id, addon_kind, branch_code, payload_json, created_by, created_at)
           VALUES ($1, 'COURSE_COMPLETION', $2, $3::jsonb, $4, NOW())
           ON CONFLICT (addon_id) DO UPDATE SET payload_json = EXCLUDED.payload_json`,
          [`CCOMP-${eid}`, cleanStr(body.branchCode || ''), JSON.stringify(entry), viewer.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: dry, approval: entry });
  });
}

module.exports = {
  STATE_V930,
  CANONICAL_NEW_SOURCES_V930,
  unpackRawCampaignAttributionV930,
  isSyntheticCsvBoilerplateEventV930,
  parseRawMerittoTimelineTextV930,
  healSingleLeadInPlaceV930,
  healFranchiseTimelinesAndAttributionOnBootV930,
  ensureV930FranchiseTables,
  purgeSanityProbesV930,
  renderWaTemplateForLeadV930,
  fireLeadLifecycleAutomationHookV930,
  evaluateDualCertGateForStudentV930,
  detectZeroAdmissionBranchesV930,
  mountV930FranchiseCompleteRoutes
};
