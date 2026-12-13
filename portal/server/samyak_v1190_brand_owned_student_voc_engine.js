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
 *    JV centers & Mamta's 5 JV centers.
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
    label: 'Day-3 Counselor Check-in',
    channel: 'RETAIL_ADMISSIONS',
    parameter: 'Counselor Clarity & Welcome',
    prompt: 'Namaste! Welcome to Samyak. How smooth & clear was your Day-3 onboarding and career counselling? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  WEEK2_FACULTY_FEEDBACK: {
    key: 'WEEK2_FACULTY_FEEDBACK',
    label: 'Week-2 Faculty Feedback',
    channel: 'ACADEMIC_PLACEMENT',
    parameter: 'Faculty Teaching & Practical Depth',
    prompt: 'Hi from Samyak Academic Desk! How are you finding your faculty teaching & hands-on lab sessions in Week 2? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  MONTHLY_BRANCH_EXPERIENCE: {
    key: 'MONTHLY_BRANCH_EXPERIENCE',
    label: 'Monthly Branch Experience',
    channel: 'RETAIL_ADMISSIONS',
    parameter: 'Branch Lab, Staff & Support',
    prompt: 'Quick 10-sec monthly check-in from Samyak: how satisfied are you with lab systems, scheduling & branch support? Tap 1–10.',
    helpline: '9.105.106.105'
  },
  COMPLETION_NPS: {
    key: 'COMPLETION_NPS',
    label: 'Completion NPS',
    channel: 'ACADEMIC_PLACEMENT',
    parameter: 'Course Completion & Placement Readiness NPS',
    prompt: 'Congratulations on completing your Samyak course! How likely are you to recommend Samyak to a friend? Tap 1–10.',
    helpline: '9.105.106.105'
  }
};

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

  const isCmd = Boolean(email === CMD_EMAIL_V1190 && (!viewAsRole || cleanLow(viewAsRole) === 'cmd') && (!roleHint || roleHint === 'CMD'));
  const isPartner = Boolean(
    !isCmd && (
      roleHint === 'PARTNER' ||
      cleanLow(viewAsRole).includes('partner') ||
      (viewer && viewer.isPartner) ||
      email === 'arpita.johary@gmail.com' ||
      email === 'shital.shailendraw@gmail.com'
    )
  );
  const isSubAdmin = Boolean(!isCmd && !isPartner && (roleHint === 'SUB_ADMIN' || (viewer && viewer.isSubAdmin)));
  const isBranchHead = Boolean(!isCmd && !isPartner && (roleHint === 'BRANCH_HEAD' || cleanLow(viewAsRole).includes('branch')));
  const allowedBranches = (viewer && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length)
    ? viewer.allowedBranches
    : (cleanStr(q.branch || b.branch) ? [cleanStr(q.branch || b.branch)] : []);

  return {
    email,
    realEmail,
    isCmd,
    isPartner,
    isSubAdmin,
    isBranchHead,
    canViewNetworkVoc: Boolean(isCmd || isSubAdmin),
    canViewVocDashboard: Boolean(isCmd || isSubAdmin || isBranchHead),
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
      by_counselor: aggregateVocDimension(responses, (r) => r.counselor_name || 'Branch Counselor'),
      by_faculty: aggregateVocDimension(responses, (r) => r.faculty_name || 'Assigned Faculty'),
      by_parameter: aggregateVocDimension(responses, (r) => r.parameter_name || r.milestone_key)
    },
    recovery_tickets: recoveryTickets.slice(0, 50)
  };
}

// ---------------------------------------------------------------------------
// 3. EXPRESS ROUTE MOUNTER
// ---------------------------------------------------------------------------
function mountV1190StudentVocRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  app.get('/api/v1190/voc/status', (_req, res) => {
    setNoStore(res);
    return res.status(200).json({
      ok: true,
      version: 'v11.9.0',
      module: 'Brand-Owned-Only Student WhatsApp/Email Milestone Pulses & Consolidated VoC Intelligence',
      senderEntity: SENDER_ENTITY_V1190,
      brandOwnedFirewallActive: typeof feeAckGate.assertBrandOwnedEntityCommsAllowed === 'function',
      milestones: Object.keys(MILESTONE_PULSES_V1190),
      routingPolicy: {
        detractorMaxScore: 6,
        detractorAction: 'PRIVATE_RECOVERY_TICKET_NEVER_PUBLIC_REVIEW',
        promoterMinScore: 9,
        promoterAction: 'VOLUNTARY_VERIFIED_GBP_REVIEW'
      },
      tables: ['student_voc_pulses_v1190', 'student_voc_responses_v1190', 'student_voc_recovery_tickets_v1190']
    });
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

    const pulse = {
      pulse_id: `PLS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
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
        `INSERT INTO student_voc_pulses_v1190 (pulse_id, enrolment_id, student_name, branch_code, zone_name, counselor_name, faculty_name, milestone_key, channel_id, delivery_mode, sender_entity, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'SENT')`,
        [pulse.pulse_id, pulse.enrolment_id, pulse.student_name, pulse.branch_code, pulse.zone_name, pulse.counselor_name, pulse.faculty_name, pulse.milestone_key, pulse.channel_id, pulse.delivery_mode, pulse.sender_entity]
      ).catch(() => {});
    }

    return res.status(200).json({ ok: true, entityGate: gate.entityGate, pulse });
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

  // 3. Submit 1-Tap Student Milestone Pulse Response (1–10 Scale -> <=6 Private Recovery Ticket vs >=9 Voluntary GBP Review)
  app.post('/api/v1190/voc/respond', async (req, res) => {
    setNoStore(res);
    const b = req.body || {};
    const branch = cleanStr(b.branch_code || b.branch);
    const gate = feeAckGate.assertBrandOwnedEntityCommsAllowed({ branch });
    if (!gate.allowed) {
      return res.status(403).json({
        ok: false,
        code: gate.code || 'NON_BRAND_OWNED_ENTITY_BLOCKED',
        error: 'VoC responses & GBP review invitations are strictly scoped to 100% Brand-Owned Samyak centers.'
      });
    }

    const score = Number(b.score);
    if (!Number.isInteger(score) || score < 1 || score > 10) {
      return res.status(400).json({ ok: false, error: 'score must be an integer between 1 and 10.' });
    }
    const milestoneKey = cleanStr(b.milestone_key || 'DAY3_COUNSELOR_CHECKIN').toUpperCase();
    const milestone = MILESTONE_PULSES_V1190[milestoneKey] || MILESTONE_PULSES_V1190.DAY3_COUNSELOR_CHECKIN;
    const responseId = `VOC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const zoneName = resolveZoneForBranchV1190(branch);

    let routingAction = 'PASSIVE_LOGGED';
    let gbpReviewUrl = null;
    let publicReviewInvited = false;
    let recoveryTicket = null;

    if (score <= 6) {
      // STRICT RULE: <=6/10 NEVER routed to public review links -> Private Recovery Ticket to Branch Head / CMD SLA queue!
      routingAction = 'PRIVATE_RECOVERY_TICKET';
      const isP0 = score <= 4;
      const slaHours = isP0 ? 4 : 24;
      recoveryTicket = {
        ticket_id: `REC-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        response_id: responseId,
        enrolment_id: cleanStr(b.enrolment_id) || 'STU-BO',
        student_name: cleanStr(b.student_name) || 'Brand-Owned Student',
        branch_code: branch,
        zone_name: zoneName,
        milestone_key: milestone.key,
        score_1_to_10: score,
        priority: isP0 ? 'P0_CMD_4H' : 'P1_BRANCH_HEAD_24H',
        routed_to: isP0 ? 'CMD_AND_BRANCH_HEAD_SLA' : 'BRANCH_HEAD_SLA',
        issue_summary: cleanStr(b.comment) || `${milestone.label} scored ${score}/10 — immediate private student care callback required.`,
        status: 'OPEN',
        sla_due_at: new Date(Date.now() + slaHours * 3600000).toISOString(),
        created_at: new Date().toISOString()
      };
      MEM_V1190.recoveryTickets.unshift(recoveryTicket);
    } else if (score >= 9) {
      routingAction = 'VOLUNTARY_GBP_REVIEW';
      publicReviewInvited = true;
      gbpReviewUrl = resolveVerifiedGbpReviewUrlV1190(branch);
    }

    const respRec = {
      response_id: responseId,
      pulse_id: cleanStr(b.pulse_id),
      enrolment_id: cleanStr(b.enrolment_id) || 'STU-BO',
      student_name: cleanStr(b.student_name) || 'Brand-Owned Student',
      branch_code: branch,
      zone_name: zoneName,
      counselor_name: cleanStr(b.counselor_name) || 'Branch Counselor',
      faculty_name: cleanStr(b.faculty_name) || 'Batch Faculty',
      milestone_key: milestone.key,
      parameter_name: milestone.parameter,
      score_1_to_10: score,
      comment_text: cleanStr(b.comment),
      routing_action: routingAction,
      recovery_ticket_id: recoveryTicket ? recoveryTicket.ticket_id : '',
      gbp_review_invited: publicReviewInvited,
      created_at: new Date().toISOString()
    };
    MEM_V1190.responses.unshift(respRec);

    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO student_voc_responses_v1190 (response_id, pulse_id, enrolment_id, student_name, branch_code, zone_name, counselor_name, faculty_name, milestone_key, parameter_name, score_1_to_10, comment_text, routing_action, recovery_ticket_id, gbp_review_invited)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [respRec.response_id, respRec.pulse_id, respRec.enrolment_id, respRec.student_name, respRec.branch_code, respRec.zone_name, respRec.counselor_name, respRec.faculty_name, respRec.milestone_key, respRec.parameter_name, respRec.score_1_to_10, respRec.comment_text, respRec.routing_action, respRec.recovery_ticket_id, respRec.gbp_review_invited]
      ).catch(() => {});
      if (recoveryTicket) {
        await pool.query(
          `INSERT INTO student_voc_recovery_tickets_v1190 (ticket_id, response_id, enrolment_id, student_name, branch_code, zone_name, milestone_key, score_1_to_10, priority, routed_to, issue_summary, status, sla_due_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'OPEN',$12)`,
          [recoveryTicket.ticket_id, recoveryTicket.response_id, recoveryTicket.enrolment_id, recoveryTicket.student_name, recoveryTicket.branch_code, recoveryTicket.zone_name, recoveryTicket.milestone_key, recoveryTicket.score_1_to_10, recoveryTicket.priority, recoveryTicket.routed_to, recoveryTicket.issue_summary, recoveryTicket.sla_due_at]
        ).catch(() => {});
      }
    }

    return res.status(200).json({
      ok: true,
      response: respRec,
      routing: routingAction,
      public_review_invited: publicReviewInvited,
      gbp_review_url: gbpReviewUrl,
      recovery_ticket: recoveryTicket,
      thank_you_message: score <= 6
        ? 'Thank you for telling us honestly. Our Branch Head has received a private care ticket and will call you personally to make this right.'
        : (score >= 9
            ? 'Thank you for the wonderful rating! If you wish, share a quick voluntary review on your center’s verified Google page.'
            : 'Thank you for your valuable feedback! We are continuously improving your Samyak learning experience.')
    });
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
      const matchB = (b) => allowedLow.some((a) => cleanLow(b) === a || cleanLow(b).includes(a) || a.includes(cleanLow(b)));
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
  resolveVerifiedGbpReviewUrlV1190,
  buildConsolidatedVocReportV1190,
  ensureV1190StudentVocTables,
  mountV1190StudentVocRoutes
};
