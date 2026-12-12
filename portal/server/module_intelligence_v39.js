'use strict';

const fs = require('fs');
const path = require('path');

let sharedSeedCache = null;
function loadSharedEcosystemSeedV39() {
  if (sharedSeedCache) return sharedSeedCache;
  try {
    const p = path.join(__dirname, 'seed_shared_ecosystem_v39.json');
    sharedSeedCache = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (_e) {
    sharedSeedCache = { generatedAtIST: new Date().toISOString(), totalSources: 42 };
  }
  return sharedSeedCache;
}

const V39_DDL = [
  `CREATE TABLE IF NOT EXISTS mumbai_module_training_progress_v39 (
    user_email VARCHAR(160) NOT NULL,
    module_id VARCHAR(24) NOT NULL,
    completed_steps JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_email, module_id)
  )`,
  `CREATE TABLE IF NOT EXISTS mumbai_partner_connect_v39 (
    ticket_id VARCHAR(48) PRIMARY KEY,
    partner_branch VARCHAR(140) NOT NULL,
    department VARCHAR(120) NOT NULL,
    routed_to VARCHAR(160) NOT NULL,
    sla_hours INT NOT NULL DEFAULT 24,
    subject VARCHAR(260) NOT NULL,
    details TEXT,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    raised_by VARCHAR(160) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS mumbai_partner_mom_vault_v39 (
    mom_id VARCHAR(48) PRIMARY KEY,
    partner_branch VARCHAR(140) NOT NULL,
    attendees VARCHAR(240),
    mom_summary TEXT NOT NULL,
    next_actions TEXT,
    transcript_link TEXT,
    logged_by VARCHAR(160) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS mumbai_placement_offers_readiness_v39 (
    record_id VARCHAR(48) PRIMARY KEY,
    entry_mode VARCHAR(32) NOT NULL DEFAULT 'READINESS',
    enrollment_id VARCHAR(48),
    student_name VARCHAR(160) NOT NULL,
    masked_mobile VARCHAR(24),
    branch_code VARCHAR(120),
    company_or_session VARCHAR(200),
    package_lpa VARCHAR(40),
    offer_letter_url TEXT,
    featured_highlight BOOLEAN NOT NULL DEFAULT FALSE,
    logged_by VARCHAR(160) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`
];

let v39InitDone = false;
async function initModuleIntelligenceV39Tables(pool) {
  if (v39InitDone) return;
  for (const sql of V39_DDL) {
    try { await pool.query(sql); } catch (_e) {}
  }
  v39InitDone = true;
}

function normEm(v) {
  return String(v || '').trim().toLowerCase().replace(/@googlemail\.com$/, '@gmail.com');
}

function maskMob(v) {
  const d = String(v || '').replace(/\D+/g, '');
  return d.length >= 4 ? ('••••••' + d.slice(-4)) : '••••••';
}

async function getModuleIntelligenceAndGuideCatalogV277(pool, user) {
  await initModuleIntelligenceV39Tables(pool);
  const email = normEm(user && user.email);
  const progress = {};
  if (email) {
    try {
      const r = await pool.query(
        'SELECT module_id, completed_steps FROM mumbai_module_training_progress_v39 WHERE user_email = $1',
        [email]
      );
      for (const row of r.rows) {
        progress[row.module_id] = row.completed_steps || {};
      }
    } catch (_eP) {}
  }
  let recentHighlights = [];
  try {
    const hr = await pool.query(
      'SELECT record_id, student_name, branch_code, company_or_session, package_lpa, offer_letter_url FROM mumbai_placement_offers_readiness_v39 WHERE featured_highlight = TRUE ORDER BY created_at DESC LIMIT 8'
    );
    recentHighlights = hr.rows;
  } catch (_eH) {}

  return {
    ok: true,
    version: 'v3.9.0-ALL-14-MODULES-LIVE-V277',
    email,
    connectedSourcesCount: 42,
    userProgress: progress,
    recentHighlights,
    sharedEcosystem: loadSharedEcosystemSeedV39()
  };
}

async function recordModuleQuickTrainingTickV277(pool, user, payload) {
  await initModuleIntelligenceV39Tables(pool);
  const email = normEm(user && user.email);
  if (!email) throw new Error('Sign in required to save module training steps.');
  const modId = String((payload && payload.moduleId) || 'MOD-01').trim();
  const idx = String(Number((payload && payload.taskIndex) || 0));
  const done = Boolean(payload && payload.completed);

  const cur = await pool.query(
    'SELECT completed_steps FROM mumbai_module_training_progress_v39 WHERE user_email = $1 AND module_id = $2',
    [email, modId]
  );
  const steps = (cur.rows[0] && cur.rows[0].completed_steps) ? { ...cur.rows[0].completed_steps } : {};
  steps[idx] = done;

  await pool.query(
    `INSERT INTO mumbai_module_training_progress_v39 (user_email, module_id, completed_steps, updated_at)
     VALUES ($1, $2, $3::jsonb, NOW())
     ON CONFLICT (user_email, module_id) DO UPDATE
     SET completed_steps = EXCLUDED.completed_steps, updated_at = NOW()`,
    [email, modId, JSON.stringify(steps)]
  );
  return { ok: true, moduleId: modId, completedSteps: steps };
}

function runPartnerRoyaltySchedulePreviewV277(user, payload) {
  const p = payload || {};
  const branch = String(p.partnerBranch || 'Partner Branch').trim();
  const cycle = String(p.cycleMode || '25TH_PROJECTED').toUpperCase();
  const gross = Math.max(0, Number(p.monthlyCollectionRs || 0));
  const slab = Number(p.royaltySlabPct || 15) === 7.5 ? 7.5 : 15;
  const sim = Math.max(0, Number(p.simOrPortalChargesRs || 0));
  const baseRoyalty = Math.round((gross * slab) / 100);
  const gst = Math.round(baseRoyalty * 0.18);
  const total = baseRoyalty + gst + sim;
  const monthLabel = String(p.monthLabel || 'Dec 2026').trim();
  const payLink = 'https://portal.samyakinfotech.com/?portal=partner_royalty_pay&branch=' +
    encodeURIComponent(branch) + '&month=' + encodeURIComponent(monthLabel) + '&amt=' + total;
  const officialBank = 'IDFC First Bank • A/c 10152884945 • IFSC IDFB0043416 (Samyak IT Solutions Pvt Ltd)';
  const waMsg = cycle === '1ST_FINAL'
    ? ('Namaste ' + branch + ' Partner, Your FINAL Samyak Royalty Invoice for ' + monthLabel +
       ' is live: Gross Rs. ' + gross.toLocaleString('en-IN') + ' | Royalty (' + slab + '%): Rs. ' +
       baseRoyalty.toLocaleString('en-IN') + ' + GST Rs. ' + gst.toLocaleString('en-IN') +
       ' = Total Rs. ' + total.toLocaleString('en-IN') + '. Pay via Official Link: ' + payLink +
       ' (' + officialBank + '). Support: 74138.50777')
    : ('Namaste ' + branch + ' Partner, 25th PROJECTED Royalty Preview for ' + monthLabel +
       ': Collections till 25th: Rs. ' + gross.toLocaleString('en-IN') + ' | Projected Royalty (' +
       slab + '% + GST): Rs. ' + total.toLocaleString('en-IN') +
       '. Please review admissions on Samyak One Portal before month-end close.');
  return {
    ok: true,
    requestedBy: normEm(user && user.email),
    partnerBranch: branch,
    cycleMode: cycle,
    grossCollectionRs: gross,
    slabPct: slab,
    baseRoyaltyRs: baseRoyalty,
    gstAmountRs: gst,
    totalPayableRs: total,
    officialBank,
    paymentLink: payLink,
    whatsAppPreview: waMsg
  };
}

async function submitPartnerConnectDepartmentTicketV277(pool, user, payload) {
  await initModuleIntelligenceV39Tables(pool);
  const p = payload || {};
  const deptMap = {
    ACCOUNTS: { label: 'Accounts & Royalty Desk', owner: 'slsharma365@gmail.com', sla: 24 },
    EXAMS: { label: 'Certificates & Govt/Vendor Exam Desk', owner: 'smilewithmahak@gmail.com', sla: 24 },
    MARKETING: { label: 'Digital Marketing, GMB & Leads Desk', owner: 'afrojk200@gmail.com', sla: 24 },
    ACADEMICS: { label: 'Courseware, Faculty & Batch Desk', owner: 'rklodi95@gmail.com', sla: 24 },
    PLACEMENT: { label: 'Campus Drives & 2nd-Sat Readiness Cell', owner: 'mahiprathore444@gmail.com', sla: 24 },
    LEADERSHIP: { label: 'Placements, Hiring & Franchise Support Desk', owner: 'ggoyal75top@gmail.com', sla: 12 }
  };
  const key = String(p.department || 'ACCOUNTS').toUpperCase();
  const route = deptMap[key] || deptMap.ACCOUNTS;
  const ticketId = 'PC-' + Date.now().toString().slice(-6);
  const branch = String(p.partnerBranch || (user && user.branch) || 'Partner Branch').trim();
  const subject = String(p.subject || 'Partner Support Request').trim();
  const details = String(p.details || '').trim();
  const actor = normEm(user && user.email) || 'partner@samyakinfotech.com';

  await pool.query(
    `INSERT INTO mumbai_partner_connect_v39 (ticket_id, partner_branch, department, routed_to, sla_hours, subject, details, raised_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [ticketId, branch, route.label, route.owner, route.sla, subject, details, actor]
  );
  return {
    ok: true,
    ticketId,
    partnerBranch: branch,
    department: route.label,
    routedTo: route.owner,
    slaHours: route.sla,
    message: 'Ticket ' + ticketId + ' routed to ' + route.label + ' (' + route.sla + 'h SLA).'
  };
}

async function savePartnerMeetingMomVaultV277(pool, user, payload) {
  await initModuleIntelligenceV39Tables(pool);
  const p = payload || {};
  const momId = 'MOM-' + Date.now().toString().slice(-6);
  const branch = String(p.partnerBranch || 'Partner Branch').trim();
  const attendees = String(p.attendees || 'Partner & Success Manager').trim();
  const summary = String(p.momSummary || '').trim();
  const nextActions = String(p.nextActionItems || '').trim();
  const link = String(p.transcriptLink || '').trim();
  const actor = normEm(user && user.email) || 'hq@samyakinfotech.com';

  await pool.query(
    `INSERT INTO mumbai_partner_mom_vault_v39 (mom_id, partner_branch, attendees, mom_summary, next_actions, transcript_link, logged_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [momId, branch, attendees, summary, nextActions, link, actor]
  );
  return { ok: true, momId, partnerBranch: branch, message: 'Meeting MoM ' + momId + ' saved to Partner 360 Vault.' };
}

async function logPlacementOfferAndReadinessV277(pool, user, payload) {
  await initModuleIntelligenceV39Tables(pool);
  const p = payload || {};
  const mode = String(p.mode || 'READINESS').toUpperCase();
  const recId = (mode === 'OFFER_LETTER' ? 'OFR-' : 'RDY-') + Date.now().toString().slice(-6);
  const studentName = String(p.studentName || 'Student').trim();
  const enrollmentId = String(p.enrollmentId || '').trim();
  const masked = maskMob(p.mobile || '');
  const branch = String(p.branch || (user && user.branch) || 'Jaipur').trim();
  const comp = String(p.companyOrSession || '2nd-Saturday Placement Readiness').trim();
  const pkg = String(p.packageLpa || '').trim();
  const url = String(p.offerLetterUrl || '').trim();
  const feat = Boolean(p.featureInBanner);
  const actor = normEm(user && user.email) || 'placement@samyakinfotech.com';

  await pool.query(
    `INSERT INTO mumbai_placement_offers_readiness_v39
     (record_id, entry_mode, enrollment_id, student_name, masked_mobile, branch_code, company_or_session, package_lpa, offer_letter_url, featured_highlight, logged_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
    [recId, mode, enrollmentId, studentName, masked, branch, comp, pkg, url, feat, actor]
  );
  return {
    ok: true,
    recordId: recId,
    mode,
    studentName,
    driveEligible: true,
    featuredInBanner: feat,
    message: mode === 'OFFER_LETTER'
      ? ('Offer Letter ' + recId + ' saved for ' + studentName + (feat ? ' and pinned to Placement Highlights!' : '.'))
      : (studentName + ' certified 2nd-Saturday Drive-Ready and unlocked for Campus Placement Drives!')
  };
}

module.exports = {
  initModuleIntelligenceV39Tables,
  loadSharedEcosystemSeedV39,
  getModuleIntelligenceAndGuideCatalogV277,
  recordModuleQuickTrainingTickV277,
  runPartnerRoyaltySchedulePreviewV277,
  submitPartnerConnectDepartmentTicketV277,
  savePartnerMeetingMomVaultV277,
  logPlacementOfferAndReadinessV277
};
