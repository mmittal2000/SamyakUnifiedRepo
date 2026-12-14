'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.3 — CROSS-MODULE PARITY, UNIVERSAL 7-ROLE SSO,
 * CRISP 3–5 LINE ROLE/CONTEXT-SCOPED LOCATION KITS & 2-IN-1 TICKTICK/PRO TASKS
 * ============================================================================
 */

const crypto = require('crypto');

const RETAIL_HELPLINE_V1213 = '9.105.106.105';
const FRANCHISE_HELPLINE_V1213 = '74138.50777 & 74138.10777';
const FORBIDDEN_DEMO_RE_V1213 = /\b(free\s+demo|demo\s+class|demo\s+session|trial\s+class|free\s+trial|\bdemo\b)\b/i;

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

function normalizeSsoEmailV1213(rawEmail) {
  let e = cleanLow(rawEmail).replace(/\s+/g, '');
  if (!e || !e.includes('@')) return '';
  if (e.endsWith('@googlemail.com')) e = e.slice(0, -15) + '@gmail.com';
  const [localRaw, dom] = e.split('@');
  if (!localRaw || !dom) return '';
  const local = localRaw.split('+')[0];
  return `${local}@${dom}`;
}

function getIstTodayYmdV1213(offsetDays = 0) {
  const ms = Date.now() + 19800000 + (Number(offsetDays || 0) * 86400000);
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Resolve role-bucket across the 7 active Samyak Portal roles.
 */
function classifySevenRoleBucketV1213(viewer) {
  const em = normalizeSsoEmailV1213(viewer && viewer.email);
  const role = cleanLow(viewer && (viewer.roleDisplay || viewer.role));
  if (em === 'mmittal2000@gmail.com' || role.includes('cmd') || role.includes('superadmin')) return 'CMD';
  if (role.includes('partner') || role.includes('franchise')) return 'Partner';
  if (role.includes('account') || role.includes('hisab') || role.includes('finance')) return 'Accounts';
  if (role.includes('hr') || role.includes('hiring') || role.includes('recruit')) return 'HR';
  if (role.includes('sub-admin') || role.includes('subadmin') || role.includes('admin') || role.includes('audit')) return 'Sub-Admin';
  if (role.includes('faculty') || role.includes('trainer') || role.includes('teacher')) return 'Faculty';
  return 'Counselor';
}

function canSelectOtherBranchesForKitV1213(viewer) {
  if (!viewer) return false;
  const bucket = classifySevenRoleBucketV1213(viewer);
  if (bucket === 'CMD' || bucket === 'Sub-Admin') return true;
  if (viewer.canViewAllBranches) return true;
  const role = cleanLow(viewer.roleDisplay || viewer.role);
  if (/new\s*lead|central\s*lead|telecall|digital\s*marketing|\bdm\b/i.test(role)) return true;
  return false;
}

/**
 * Lint a set of templates against v12.1.3 Crisp Comms & Brand Rules:
 * - Strictly 3-5 non-empty lines max
 * - Zero "Demo" / "Trial Class" wording
 * - Strict helpline separation (Retail 9.105.106.105 vs Franchise 74138.50777 & 74138.10777)
 */
function lintCommsTemplatesV1213(templates, opts = {}) {
  const isFranchise = Boolean(opts.isFranchise);
  const violations = [];
  for (const t of (Array.isArray(templates) ? templates : [])) {
    const lines = String(t.body || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (lines.length < 2 || lines.length > 5) {
      violations.push(`${t.id}: line_count=${lines.length} (must be 2-5 lines)`);
    }
    if (FORBIDDEN_DEMO_RE_V1213.test(t.body || '')) {
      violations.push(`${t.id}: forbidden Demo/Trial wording found`);
    }
    if (isFranchise && String(t.body || '').includes(RETAIL_HELPLINE_V1213)) {
      violations.push(`${t.id}: retail helpline leaked into Franchise template`);
    }
    if (!isFranchise && String(t.body || '').includes('74138.50777')) {
      violations.push(`${t.id}: franchise helpline leaked into Retail template`);
    }
  }
  return { ok: violations.length === 0, violations };
}

/**
 * Build strictly context-scoped (3-5 templates) & 3-5 line crisp Branch Location + Action Kits.
 */
function buildContextScopedLocationKitV1213({ branchMeta, context = 'VISIT_LOCATION', studentName = '', courseName = '', dueAmountRs = 0 }) {
  const ctx = cleanStr(context || 'VISIT_LOCATION').toUpperCase();
  const b = branchMeta || {};
  const branchName = cleanStr(b.branch || 'RJ - Jaipur - Corporate Office');
  const locality = cleanStr(b.locality || branchName.split('-').pop() || 'Jaipur');
  const city = cleanStr(b.city || 'Jaipur');
  const address = cleanStr(b.address || `Samyak Computer Classes, ${locality}, ${city}`);
  const mapsUrl = cleanStr((b.actionLinks && b.actionLinks.googleReviewAskUrl) || b.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Samyak Computer Classes ' + locality + ' ' + city)}`);
  const photoUrl = cleanStr(b.buildingPhotoUrl || b.branchWebUrl || '');
  const webUrl = cleanStr(b.branchWebUrl || 'https://samyakinfotech.com');
  const nameLabel = cleanStr(studentName) || 'Sir/Ma\'am';
  const courseLabel = cleanStr(courseName) || 'Data Analytics / Python / TallyPrime / Full-Stack';
  const dueStr = Number(dueAmountRs) > 0 ? `₹${Math.round(Number(dueAmountRs)).toLocaleString('en-IN')}` : 'your scheduled installment';

  const photoLine = photoUrl ? `🏢 Center Info & Photos: ${photoUrl}` : `🌐 Website: ${webUrl}`;

  if (ctx === 'FRANCHISE_B2B') {
    const templates = [
      {
        id: 'fr_intro_b2b',
        label: 'Franchise Overview & Call',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}! Welcome to Samyak Computer Classes Franchise Network (160+ Centers).`,
          `Start an ISO & NSDC-aligned IT & Career Training Center in ${city} with complete curriculum & placement support.`,
          `Franchise Desk: ${FRANCHISE_HELPLINE_V1213} | 🌐 https://samyakinfotech.com/franchise`,
          `Reply YES to receive the Franchise Proposal & ROI Sheet.`
        ].join('\n')
      },
      {
        id: 'fr_hq_visit',
        label: 'HQ / Regional Meeting Location',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}, looking forward to your Franchise Partner meeting with Samyak.`,
          `📍 Location: ${address}`,
          `🗺️ Google Maps Pin: ${mapsUrl}`,
          `📞 Franchise Desk: ${FRANCHISE_HELPLINE_V1213} — Reply with your preferred time slot.`
        ].join('\n')
      },
      {
        id: 'fr_followup_cta',
        label: 'Partner Follow-Up & Next Step',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}, following up on your Samyak Franchise enquiry for ${city}.`,
          `Our Brand & Onboarding team is ready to review territory availability and center setup milestones.`,
          `📞 Call/WhatsApp: ${FRANCHISE_HELPLINE_V1213} to lock a 15-min consultation.`
        ].join('\n')
      }
    ];
    return { context: 'FRANCHISE_B2B', helpline: FRANCHISE_HELPLINE_V1213, branchMeta: { branch: branchName, city, locality, address, mapsUrl, buildingPhotoUrl: photoUrl }, templates };
  }

  if (ctx === 'NEW_LEAD') {
    const templates = [
      {
        id: 'lead_location_invite',
        label: 'Branch Location + Counselling Invite',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}! Thank you for connecting with Samyak (${locality}, ${city}) for ${courseLabel}.`,
          `📍 Address: ${address}`,
          `🗺️ Google Maps: ${mapsUrl}`,
          photoLine,
          `👉 Visit for 1-on-1 Expert Career Counselling & Practical Lab Tour — Call ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      },
      {
        id: 'lead_missed_call',
        label: 'Quick Callback Follow-Up',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}, we tried reaching you from Samyak (${locality}) regarding ${courseLabel}.`,
          `Get course roadmap, duration, fee options & placement assistance in a 5-min Expert Career Counselling session.`,
          `👉 Reply with a good time to call, or reach us at ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      },
      {
        id: 'lead_batch_alert',
        label: 'New Practical Batch Starting',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}! A fresh practical batch for ${courseLabel} starts this week at Samyak ${locality}.`,
          `Includes live project labs, web-verifiable certificate & interview prep support.`,
          `👉 Reserve your Expert Career Counselling slot today: ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      }
    ];
    return { context: 'NEW_LEAD', helpline: RETAIL_HELPLINE_V1213, branchMeta: { branch: branchName, city, locality, address, mapsUrl, buildingPhotoUrl: photoUrl }, templates };
  }

  if (ctx === 'SYLLABUS_SHARE') {
    const templates = [
      {
        id: 'syl_brochure',
        label: 'Course Syllabus & Career Roadmap',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}! Here is the practical roadmap for ${courseLabel} at Samyak (${locality}).`,
          `✅ Live Lab Projects + Industry Tools + Web-Verifiable Certification`,
          `🌐 Explore Syllabus: ${webUrl}`,
          `👉 Visit ${locality} Center for Expert Career Counselling — Call ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      },
      {
        id: 'syl_center_pin',
        label: 'Visit Lab & Meet Technical Team',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}, visit Samyak ${locality} to see our practical labs & meet our Technical Faculty.`,
          `📍 Address: ${address}`,
          `🗺️ Maps Pin: ${mapsUrl}`,
          `👉 Reply with your visit time or call ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      },
      {
        id: 'syl_emi_options',
        label: 'Easy Installment & Batch Timings',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}! Flexible morning/evening batches & easy fee installments are open for ${courseLabel}.`,
          `📍 Center: Samyak ${locality}, ${city} (${mapsUrl})`,
          `👉 Book your Expert Career Counselling slot: ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      }
    ];
    return { context: 'SYLLABUS_SHARE', helpline: RETAIL_HELPLINE_V1213, branchMeta: { branch: branchName, city, locality, address, mapsUrl, buildingPhotoUrl: photoUrl }, templates };
  }

  if (ctx === 'FEE_DUE') {
    const templates = [
      {
        id: 'due_gentle_reminder',
        label: 'Polite Installment Reminder',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}! Friendly reminder from Samyak (${locality}) for ${dueStr}.`,
          `Please submit your fee at the branch counter or via official Samyak UPI to keep your batch & certificate schedule smooth.`,
          `👉 Share receipt confirmation here or call ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      },
      {
        id: 'due_branch_counter',
        label: 'Branch Counter Location & Timings',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}, you can complete ${dueStr} at Samyak (${locality}) between 9:30 AM – 7:30 PM.`,
          `📍 Address: ${address}`,
          `🗺️ Google Maps: ${mapsUrl}`,
          `👉 Collect your official Colored Receipt after payment · Helpdesk: ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      },
      {
        id: 'due_receipt_confirm',
        label: 'Receipt & Schedule Confirmation',
        channel: 'WhatsApp',
        body: [
          `Namaste ${nameLabel}, thank you for staying on track with your ${courseLabel} program at Samyak (${locality}).`,
          `Need an updated installment date or fee receipt copy?`,
          `👉 Reply here or call our Student Helpdesk at ${RETAIL_HELPLINE_V1213}.`
        ].join('\n')
      }
    ];
    return { context: 'FEE_DUE', helpline: RETAIL_HELPLINE_V1213, branchMeta: { branch: branchName, city, locality, address, mapsUrl, buildingPhotoUrl: photoUrl }, templates };
  }

  // Default: VISIT_LOCATION (Admissions / Student Call / Branch Visit)
  const templates = [
    {
      id: 'visit_full_kit',
      label: 'Branch Address + Maps Pin + Photo',
      channel: 'WhatsApp',
      body: [
        `Namaste ${nameLabel}! Welcome to Samyak Computer Classes (${locality}, ${city}).`,
        `📍 Address: ${address}`,
        `🗺️ Google Maps Pin: ${mapsUrl}`,
        photoLine,
        `👉 Visit us for Expert Career Counselling & Practical Lab Tour · Call ${RETAIL_HELPLINE_V1213}.`
      ].join('\n')
    },
    {
      id: 'visit_same_day',
      label: 'Today Visit Confirmation',
      channel: 'WhatsApp',
      body: [
        `Namaste ${nameLabel}! Your Expert Career Counselling visit is scheduled at Samyak (${locality}) today.`,
        `🗺️ Directions: ${mapsUrl}`,
        `👉 Call ${RETAIL_HELPLINE_V1213} if you need directions near ${locality}.`
      ].join('\n')
    },
    {
      id: 'visit_docs_checklist',
      label: 'Admission & Enrollment Checklist',
      channel: 'WhatsApp',
      body: [
        `Namaste ${nameLabel}! Ready to join ${courseLabel} at Samyak (${locality})?`,
        `Bring 1 passport photo & ID proof for instant Enrollment ID & batch allocation.`,
        `📍 ${address} (${mapsUrl})`,
        `👉 Questions? Call ${RETAIL_HELPLINE_V1213}.`
      ].join('\n')
    }
  ];
  return { context: 'VISIT_LOCATION', helpline: RETAIL_HELPLINE_V1213, branchMeta: { branch: branchName, city, locality, address, mapsUrl, buildingPhotoUrl: photoUrl }, templates };
}

// In-memory store fallback when PG is unavailable (unit tests / local dry-run)
const MEM_TASKS_V1213 = [];

function upsertMemTaskV1213(taskObj) {
  if (!taskObj || !taskObj.taskId) return null;
  const idx = MEM_TASKS_V1213.findIndex((t) => t.taskId === taskObj.taskId);
  if (idx >= 0) MEM_TASKS_V1213[idx] = Object.assign({}, MEM_TASKS_V1213[idx], taskObj);
  else MEM_TASKS_V1213.unshift(Object.assign({}, taskObj));
  return taskObj;
}

function patchMemTaskV1213(taskId, patch) {
  const idx = MEM_TASKS_V1213.findIndex((t) => t.taskId === taskId);
  if (idx < 0) return null;
  MEM_TASKS_V1213[idx] = Object.assign({}, MEM_TASKS_V1213[idx], patch || {});
  return MEM_TASKS_V1213[idx];
}

async function ensureV1213TasksTable(pool) {
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory' };
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_v1213_tasks (
      task_id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      project_name TEXT NOT NULL DEFAULT 'General',
      owner_email TEXT NOT NULL,
      assigned_by TEXT NOT NULL,
      branch TEXT NOT NULL DEFAULT '',
      priority TEXT NOT NULL DEFAULT 'MEDIUM',
      status TEXT NOT NULL DEFAULT 'OPEN',
      due_date VARCHAR(16) NOT NULL,
      reminder_at TIMESTAMPTZ,
      depends_on_task_id TEXT DEFAULT '',
      snoozed_until TIMESTAMPTZ,
      completed_at TIMESTAMPTZ,
      notes TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_v1213_tasks_owner_status_due ON samyak_v1213_tasks (owner_email, status, due_date);
    CREATE INDEX IF NOT EXISTS idx_v1213_tasks_project_status ON samyak_v1213_tasks (project_name, status);
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS cadence VARCHAR(20) NOT NULL DEFAULT 'DAILY';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS color_tag VARCHAR(24) NOT NULL DEFAULT 'RED';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS howto_guide TEXT NOT NULL DEFAULT '';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS target_role VARCHAR(48) NOT NULL DEFAULT 'BRANCH';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS is_recurring BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS linked_ticket_id TEXT NOT NULL DEFAULT '';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS co_owner_emails TEXT[] NOT NULL DEFAULT '{}';
  `).catch(() => {});
  return { ok: true, mode: 'postgres' };
}

function computeTaskAnalyticsV1213(tasks) {
  const todayYmd = getIstTodayYmdV1213(0);
  const list = Array.isArray(tasks) ? tasks : [];
  let done = 0, open = 0, overdue = 0;
  const ownerMap = new Map();
  const projectMap = new Map();

  for (const t of list) {
    const st = cleanStr(t.status || 'OPEN').toUpperCase();
    const due = cleanStr(t.dueDate || t.due_date || todayYmd).slice(0, 10);
    const isDone = st === 'DONE';
    const isOverdue = !isDone && due && due < todayYmd;
    if (isDone) done += 1;
    else {
      open += 1;
      if (isOverdue) overdue += 1;
    }

    const owner = cleanStr(t.ownerEmail || t.owner_email || 'unassigned');
    const oCur = ownerMap.get(owner) || { owner, openCount: 0, doneCount: 0, overdueCount: 0 };
    if (isDone) oCur.doneCount += 1;
    else {
      oCur.openCount += 1;
      if (isOverdue) oCur.overdueCount += 1;
    }
    ownerMap.set(owner, oCur);

    const proj = cleanStr(t.projectName || t.project_name || 'General') || 'General';
    const pCur = projectMap.get(proj) || { projectName: proj, total: 0, done: 0, overdue: 0 };
    pCur.total += 1;
    if (isDone) pCur.done += 1;
    else if (isOverdue) pCur.overdue += 1;
    projectMap.set(proj, pCur);
  }

  const total = list.length;
  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

  // 7-day overdue & completion sparkline
  const overdueSparkline7d = [];
  for (let d = -6; d <= 0; d++) {
    const ymd = getIstTodayYmdV1213(d);
    let dayOverdue = 0, dayDone = 0;
    for (const t of list) {
      const st = cleanStr(t.status || 'OPEN').toUpperCase();
      const due = cleanStr(t.dueDate || t.due_date || '').slice(0, 10);
      const comp = cleanStr(t.completedAt || t.completed_at || '').slice(0, 10);
      if (st === 'DONE' && comp === ymd) dayDone += 1;
      if (st !== 'DONE' && due && due <= ymd) dayOverdue += 1;
    }
    overdueSparkline7d.push({ ymd, overdueCount: dayOverdue, completedCount: dayDone });
  }

  const teamWorkloadBars = Array.from(ownerMap.values())
    .sort((a, b) => (b.openCount + b.overdueCount) - (a.openCount + a.overdueCount))
    .slice(0, 10);

  const projects = Array.from(projectMap.values()).map((p) => ({
    ...p,
    completionPct: p.total > 0 ? Math.round((p.done / p.total) * 100) : 0
  })).sort((a, b) => b.total - a.total);

  return {
    todayYmd,
    completionDonut: { total, done, open, overdue, completionPct },
    teamWorkloadBars,
    overdueSparkline7d,
    projects
  };
}

function formatTaskRowV1213(r) {
  return {
    taskId: cleanStr(r.task_id || r.taskId),
    title: cleanStr(r.title),
    projectName: cleanStr(r.project_name || r.projectName || 'General'),
    ownerEmail: normalizeSsoEmailV1213(r.owner_email || r.ownerEmail),
    assignedBy: normalizeSsoEmailV1213(r.assigned_by || r.assignedBy),
    branch: cleanStr(r.branch),
    priority: cleanStr(r.priority || 'MEDIUM').toUpperCase(),
    status: cleanStr(r.status || 'OPEN').toUpperCase(),
    dueDate: cleanStr(r.due_date || r.dueDate || getIstTodayYmdV1213(0)).slice(0, 10),
    reminderAt: r.reminder_at || r.reminderAt || null,
    dependsOnTaskId: cleanStr(r.depends_on_task_id || r.dependsOnTaskId || ''),
    snoozedUntil: r.snoozed_until || r.snoozedUntil || null,
    completedAt: r.completed_at || r.completedAt || null,
    notes: cleanStr(r.notes || ''),
    cadence: cleanStr(r.cadence || 'DAILY').toUpperCase(),
    colorTag: cleanStr(r.color_tag || r.colorTag || 'RED').toUpperCase(),
    howtoGuide: cleanStr(r.howto_guide || r.howtoGuide || ''),
    targetRole: cleanStr(r.target_role || r.targetRole || 'BRANCH').toUpperCase(),
    isRecurring: Boolean(r.is_recurring || r.isRecurring),
    linkedTicketId: cleanStr(r.linked_ticket_id || r.linkedTicketId || ''),
    coOwnerEmails: Array.isArray(r.co_owner_emails) ? r.co_owner_emails : (Array.isArray(r.coOwnerEmails) ? r.coOwnerEmails : []),
    createdAt: r.created_at || r.createdAt || new Date().toISOString()
  };
}

function mountV1213CommsTasksBridgeRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;
  const samyakV1212Truth = deps.samyakV1212Truth || null;
  const samyakV1020 = deps.samyakV1020 || null;

  function resolveViewer(req) {
    const email = normalizeSsoEmailV1213((req.query && req.query.email) || (req.body && req.body.email) || (req.headers && req.headers['x-samyak-user']) || '');
    const realEmail = normalizeSsoEmailV1213((req.query && req.query.realEmail) || (req.body && req.body.realEmail) || (req.headers && req.headers['x-samyak-real-user']) || email);
    const viewAsRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || '');
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      return samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
    }
    return {
      email: email || '',
      role: email === 'mmittal2000@gmail.com' ? 'CMD' : 'Counselor',
      canViewAllBranches: email === 'mmittal2000@gmail.com',
      allowedBranches: []
    };
  }

  // -------------------------------------------------------------------------
  // 0A. Cross-Module Parity Audit (Submitted Forms == Settlement == Student Data == Dashboard)
  // -------------------------------------------------------------------------
  app.get('/api/v1213/parity/cross-module', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const em = normalizeSsoEmailV1213((req.query && req.query.email) || (req.headers && req.headers['x-samyak-user']) || '');
    if (em !== 'mmittal2000@gmail.com') {
      return res.status(403).json({
        ok: false,
        code: 'CMD_ONLY_PARITY',
        whatFailed: 'Cross-Module Parity audit blocked.',
        why: 'Only CMD can run full-network financial & student parity diagnostics.',
        howToFix: 'Sign in with mmittal2000@gmail.com (not in View As mode).'
      });
    }
    if (!samyakV1212Truth || typeof samyakV1212Truth.computeCrossModuleParityV1213 !== 'function') {
      return res.status(503).json({ ok: false, error: 'Parity helper unavailable' });
    }
    try {
      const result = await samyakV1212Truth.computeCrossModuleParityV1213(getPool(), {
        branch: cleanStr(req.query && req.query.branch),
        monthPrefix: cleanStr(req.query && req.query.monthPrefix),
        upToYmd: cleanStr(req.query && req.query.upToYmd),
        samyakV1020,
        v1020Deps: deps.v1020Deps || {}
      });
      return res.status(200).json(result);
    } catch (err) {
      return res.status(500).json({ ok: false, whatFailed: 'Parity check could not finish.', why: err.message, howToFix: 'Retry in a few seconds.' });
    }
  });

  // -------------------------------------------------------------------------
  // 0B. Universal 7-Role Google SSO Verification Helper (LOWER(TRIM(email)))
  // -------------------------------------------------------------------------
  app.post('/api/v1213/auth/sso-verify', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const rawEmail = cleanStr((req.body && req.body.email) || (req.query && req.query.email) || '');
    const normEmail = normalizeSsoEmailV1213(rawEmail);
    if (!normEmail) {
      return res.status(400).json({
        ok: false,
        code: 'SSO_EMAIL_REQUIRED',
        whatFailed: 'Sign-In email is missing.',
        why: 'Google Sign-In did not return a valid email address.',
        howToFix: 'Click "Sign in with Google" and choose your registered Samyak Gmail account.'
      });
    }

    const pool = getPool();
    let dbUser = null;
    if (pool && typeof pool.query === 'function') {
      try {
        const r = await pool.query(
          `SELECT email, staff_name, role, branch, active, allowed_branches
             FROM staff_users
            WHERE LOWER(TRIM(email)) = LOWER(TRIM($1))
            LIMIT 1`,
          [normEmail]
        );
        if (r && r.rows && r.rows[0]) dbUser = r.rows[0];
      } catch (_eDb) {}
    }

    if (dbUser && dbUser.active === false) {
      return res.status(403).json({
        ok: false,
        code: 'SSO_USER_INACTIVE',
        email: normEmail,
        whatFailed: `Sign-In paused for ${normEmail}.`,
        why: 'Your Samyak Portal Access account is currently marked Inactive.',
        howToFix: 'Contact HR (Rakesh) or CMD to reactivate your account.'
      });
    }

    const viewer = (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function')
      ? samyakV700.classifyViewerAccessV700(normEmail)
      : null;

    const isKnownInRoster = Boolean(
      dbUser ||
      normEmail === 'mmittal2000@gmail.com' ||
      (viewer && viewer.matchedInRoster !== false && viewer.role && cleanLow(viewer.role) !== 'guest' && cleanLow(viewer.role) !== 'unknown' && (viewer.canViewAllBranches || (Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length > 0)))
    );

    if (!isKnownInRoster) {
      return res.status(403).json({
        ok: false,
        code: 'SSO_USER_UNREGISTERED',
        email: normEmail,
        whatFailed: `${normEmail} is not registered in Samyak Portal Access.`,
        why: 'Only approved Samyak staff, faculty, and franchise partners can access the portal.',
        howToFix: 'Switch to your registered Gmail account or complete Staff Onboarding at /?form=onboarding.'
      });
    }

    const effectiveViewer = dbUser
      ? {
          email: normEmail,
          staffName: cleanStr(dbUser.staff_name || (viewer && viewer.staffName) || normEmail),
          role: cleanStr(dbUser.role || (viewer && viewer.role) || 'Counselor'),
          canViewAllBranches: Boolean(viewer && viewer.canViewAllBranches),
          allowedBranches: Array.isArray(dbUser.allowed_branches) && dbUser.allowed_branches.length
            ? dbUser.allowed_branches
            : (dbUser.branch ? [cleanStr(dbUser.branch)] : ((viewer && viewer.allowedBranches) || []))
        }
      : viewer;

    const roleBucket = classifySevenRoleBucketV1213(effectiveViewer);
    return res.status(200).json({
      ok: true,
      version: 'v12.1.3',
      normalizedEmail: normEmail,
      roleBucket,
      role: cleanStr(effectiveViewer.role || roleBucket),
      staffName: cleanStr(effectiveViewer.staffName || effectiveViewer.name || normEmail),
      canViewAllBranches: Boolean(effectiveViewer.canViewAllBranches),
      allowedBranches: Array.isArray(effectiveViewer.allowedBranches) ? effectiveViewer.allowedBranches : [],
      supportedRoles: ['CMD', 'Sub-Admin', 'Accounts', 'HR', 'Counselor', 'Faculty', 'Partner']
    });
  });

  // -------------------------------------------------------------------------
  // 1. Role & Context-Scoped 1-Tap Branch Location & Crisp Comms Kit
  // -------------------------------------------------------------------------
  app.get('/api/v1213/comms/location-kit', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (!viewer || !viewer.email) {
      return res.status(401).json({
        ok: false,
        code: 'AUTH_REQUIRED',
        whatFailed: 'Sign in required to load Branch Location Kits.',
        why: 'Location kits are scoped to your role and branch.',
        howToFix: 'Sign in with your Samyak Google account and retry.'
      });
    }

    const gbpIndex = (samyakV700 && samyakV700.BRANCH_GBP_INDEX_V700) || {};
    const allBranches = Object.keys(gbpIndex).sort();
    const canSelectOthers = canSelectOtherBranchesForKitV1213(viewer);
    const allowedSet = new Set((Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : []).map(cleanLow).filter(Boolean));
    const availableBranches = canSelectOthers
      ? allBranches
      : allBranches.filter((b) => allowedSet.has(cleanLow(b)));

    const fallbackAllowed = (Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length)
      ? viewer.allowedBranches
      : (allBranches.length ? [allBranches[0]] : ['RJ - Jaipur - Corporate Office']);
    const scopedBranches = availableBranches.length ? availableBranches : (canSelectOthers ? allBranches : fallbackAllowed);

    const requestedBranch = cleanStr(req.query && req.query.branch);
    let selectedBranch = requestedBranch || scopedBranches[0] || 'RJ - Jaipur - Corporate Office';

    if (requestedBranch && !canSelectOthers) {
      const isPermitted = scopedBranches.some((b) => cleanLow(b) === cleanLow(requestedBranch));
      if (!isPermitted) {
        return res.status(403).json({
          ok: false,
          code: 'BRANCH_SCOPE_FORBIDDEN',
          whatFailed: `You cannot send Location Kit for "${requestedBranch}".`,
          why: 'Branch counselors and managers are strictly scoped to their own allocated branch.',
          howToFix: `Use your assigned branch (${scopedBranches[0]}) instead.`
        });
      }
    }

    // Resolve exact branch metadata
    const matchedKey = allBranches.find((b) => cleanLow(b) === cleanLow(selectedBranch)) || selectedBranch;
    const branchMeta = gbpIndex[matchedKey] || {
      branch: matchedKey,
      city: (matchedKey.split('-')[1] || 'Jaipur').trim(),
      locality: (matchedKey.split('-')[2] || matchedKey).trim(),
      address: `Samyak Computer Classes, ${matchedKey}`,
      branchWebUrl: 'https://samyakinfotech.com'
    };

    const ctx = cleanStr((req.query && req.query.context) || 'VISIT_LOCATION').toUpperCase();
    const kit = buildContextScopedLocationKitV1213({
      branchMeta,
      context: ctx,
      studentName: cleanStr(req.query && req.query.studentName),
      courseName: cleanStr(req.query && req.query.courseName),
      dueAmountRs: Number((req.query && req.query.dueAmountRs) || 0)
    });
    const lint = lintCommsTemplatesV1213(kit.templates, { isFranchise: ctx === 'FRANCHISE_B2B' });

    return res.status(200).json({
      ok: true,
      version: 'v12.1.3',
      roleBucket: classifySevenRoleBucketV1213(viewer),
      canSelectOtherBranches: canSelectOthers,
      selectedBranch: matchedKey,
      availableBranches: scopedBranches,
      context: kit.context,
      helpline: kit.helpline,
      branchMeta: kit.branchMeta,
      templates: kit.templates,
      commsLint: lint
    });
  });

  // -------------------------------------------------------------------------
  // 2. 2-in-1 Projects & Tasks Hub (TickTick-Simple Default + Pro Org Charts)
  // -------------------------------------------------------------------------
  app.get('/api/v1213/tasks', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const em = normalizeSsoEmailV1213(viewer && viewer.email);
    if (!em) {
      return res.status(401).json({ ok: false, whatFailed: 'Sign in required.', why: 'Tasks are linked to your Samyak account.', howToFix: 'Sign in with Google.' });
    }
    const bucket = classifySevenRoleBucketV1213(viewer);
    const isOrgLead = bucket === 'CMD' || bucket === 'Sub-Admin';
    const filter = cleanLow((req.query && req.query.filter) || 'all');
    const projectFilter = cleanStr(req.query && req.query.project);
    const todayYmd = getIstTodayYmdV1213(0);
    const pool = getPool();

    try {
      let rows = [];
      const userBranchesLow = (Array.isArray(viewer && viewer.allowedBranches) ? viewer.allowedBranches : [])
        .map(cleanLow)
        .filter((b) => b && b !== 'all');
      if (pool && typeof pool.query === 'function') {
        try {
          await ensureV1213TasksTable(pool);
          const q = isOrgLead
            ? await pool.query(`SELECT * FROM samyak_v1213_tasks ORDER BY CASE WHEN status='DONE' THEN 1 ELSE 0 END ASC, is_recurring DESC, due_date ASC, created_at DESC LIMIT 500`)
            : await pool.query(
                `SELECT * FROM samyak_v1213_tasks
                  WHERE LOWER(TRIM(owner_email)) = $1
                     OR LOWER(TRIM(assigned_by)) = $1
                     OR $1 = ANY(co_owner_emails)
                     OR (is_recurring = TRUE AND target_role = 'BRANCH' AND LOWER(TRIM(branch)) = ANY($2::text[]))
                  ORDER BY CASE WHEN status='DONE' THEN 1 ELSE 0 END ASC,
                           CASE cadence WHEN 'DAILY' THEN 0 WHEN 'WEEKLY' THEN 1 ELSE 2 END ASC,
                           due_date ASC, created_at DESC
                  LIMIT 250`,
                [em, userBranchesLow]
              );
          rows = (q && q.rows ? q.rows : []).map(formatTaskRowV1213);
        } catch (_ePgFallback) {
          rows = MEM_TASKS_V1213.filter((t) => isOrgLead || t.ownerEmail === em || t.assignedBy === em || (Array.isArray(t.coOwnerEmails) && t.coOwnerEmails.includes(em)) || (t.isRecurring && userBranchesLow.includes(cleanLow(t.branch)))).map(formatTaskRowV1213);
        }
      } else {
        rows = MEM_TASKS_V1213.filter((t) => isOrgLead || t.ownerEmail === em || t.assignedBy === em || (Array.isArray(t.coOwnerEmails) && t.coOwnerEmails.includes(em)) || (t.isRecurring && userBranchesLow.includes(cleanLow(t.branch)))).map(formatTaskRowV1213);
      }

      // v12.1.26 Franchise Tasks Isolation: Hard-exclude ALL Student/Counselor tasks, Counselor checklists,
      // Student Follow-Ups, Due Calls, Physical Forms <24h, and Certificates for {Dev, Komal, Karan, Gautam, Shilpa}!
      const FRANCHISE_CORE_5_EMAILS_V12126 = new Set([
        'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com',
        'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com',
        'karansin6563@gmail.com', 'karan@samyakinfotech.com',
        'speedwapen@gmail.com', 'gautam@samyakinfotech.com', 'gautamjain.prince@gmail.com', 'gautamjain.samyak@gmail.com',
        'shilpagoyal511@gmail.com', 'shilpa@samyakinfotech.com', 'shilpagoyal.samyak@gmail.com', 'goyalshilpa859@gmail.com'
      ]);
      const isFranchiseCore5 = !isOrgLead && (FRANCHISE_CORE_5_EMAILS_V12126.has(em) || Boolean(viewer && (viewer.isFranchiseTeamMember || viewer.isFranchiseTeam)));
      if (isFranchiseCore5) {
        const COUNSELOR_TASK_BLOCK_RE = /\b(counselor|counsellor|student\s*follow[\s-]*up|due\s*call|physical\s*form|24h|certificate|ccf|admission\s*form|fee\s*receipt|daily[\s_]*role[\s_]*checklist|rs[\s-]*cit|batch\s*attendance)\b/i;
        rows = rows.filter((t) => {
          const blob = `${t.title || ''} ${t.projectName || ''} ${t.category || ''} ${t.description || ''} ${t.targetRole || ''}`;
          return !COUNSELOR_TASK_BLOCK_RE.test(blob);
        });
      }

      const analytics = computeTaskAnalyticsV1213(rows);
      let filtered = rows;
      if (projectFilter && projectFilter !== 'ALL') {
        filtered = filtered.filter((t) => cleanLow(t.projectName) === cleanLow(projectFilter));
      }
      if (filter === 'today') {
        filtered = filtered.filter((t) => t.status !== 'DONE' && t.dueDate <= todayYmd);
      } else if (filter === 'upcoming') {
        filtered = filtered.filter((t) => t.status !== 'DONE' && t.dueDate > todayYmd);
      } else if (filter === 'assigned') {
        filtered = filtered.filter((t) => t.ownerEmail === em);
      }

      return res.status(200).json({
        ok: true,
        version: 'v12.1.3',
        todayYmd,
        roleBucket: bucket,
        canViewOrgProCharts: isOrgLead,
        tasks: filtered,
        totalCount: rows.length,
        analytics
      });
    } catch (err) {
      return res.status(500).json({ ok: false, whatFailed: 'Could not load tasks.', why: err.message, howToFix: 'Click Retry to reload your tasks.' });
    }
  });

  app.post('/api/v1213/tasks', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const em = normalizeSsoEmailV1213(viewer && viewer.email);
    if (!em) {
      return res.status(401).json({ ok: false, whatFailed: 'Sign in required.', why: 'Cannot save task without an active session.', howToFix: 'Sign in with Google and try again.' });
    }
    const body = req.body || {};
    const title = cleanStr(body.title);
    if (!title || title.length < 2) {
      return res.status(400).json({
        ok: false,
        code: 'TASK_TITLE_REQUIRED',
        whatFailed: 'Task title is empty.',
        why: 'Every reminder needs a short description.',
        howToFix: 'Type what needs to be done (at least 2 characters) and press Enter.'
      });
    }

    const bucket = classifySevenRoleBucketV1213(viewer);
    const isOrgLead = bucket === 'CMD' || bucket === 'Sub-Admin';
    const duePreset = cleanLow(body.duePreset || '');
    let dueDate = cleanStr(body.dueDate);
    if (!dueDate) {
      if (duePreset === 'tomorrow') dueDate = getIstTodayYmdV1213(1);
      else if (duePreset === 'next_week') dueDate = getIstTodayYmdV1213(7);
      else dueDate = getIstTodayYmdV1213(0);
    }

    const task = {
      taskId: `TSK-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      title,
      projectName: cleanStr(body.projectName || 'General') || 'General',
      ownerEmail: (isOrgLead && normalizeSsoEmailV1213(body.ownerEmail)) || em,
      assignedBy: em,
      branch: cleanStr(body.branch || ((viewer.allowedBranches && viewer.allowedBranches[0]) || '')),
      priority: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'].includes(cleanStr(body.priority).toUpperCase()) ? cleanStr(body.priority).toUpperCase() : 'MEDIUM',
      status: 'OPEN',
      dueDate: dueDate.slice(0, 10),
      reminderAt: body.reminderAt || null,
      dependsOnTaskId: cleanStr(body.dependsOnTaskId || ''),
      notes: cleanStr(body.notes || ''),
      createdAt: new Date().toISOString()
    };

    const pool = getPool();
    try {
      if (pool && typeof pool.query === 'function') {
        await ensureV1213TasksTable(pool);
        await pool.query(
          `INSERT INTO samyak_v1213_tasks
             (task_id, title, project_name, owner_email, assigned_by, branch, priority, status, due_date, reminder_at, depends_on_task_id, notes)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
          [task.taskId, task.title, task.projectName, task.ownerEmail, task.assignedBy, task.branch, task.priority, task.status, task.dueDate, task.reminderAt, task.dependsOnTaskId, task.notes]
        );
      } else {
        MEM_TASKS_V1213.unshift(task);
      }
      return res.status(201).json({
        ok: true,
        taskId: task.taskId,
        task,
        message: `Saved reminder "${task.title}" (${task.taskId}) for ${task.dueDate}.`
      });
    } catch (err) {
      return res.status(500).json({ ok: false, whatFailed: 'Could not save reminder.', why: err.message, howToFix: 'Check your connection and click Save again.' });
    }
  });

  app.patch('/api/v1213/tasks/:taskId', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const em = normalizeSsoEmailV1213(viewer && viewer.email);
    if (!em) return res.status(401).json({ ok: false, whatFailed: 'Sign in required.', why: 'Session expired.', howToFix: 'Sign in with Google.' });

    const taskId = cleanStr(req.params && req.params.taskId);
    const body = req.body || {};
    const bucket = classifySevenRoleBucketV1213(viewer);
    const isOrgLead = bucket === 'CMD' || bucket === 'Sub-Admin';
    const pool = getPool();

    let nextStatus = body.status ? cleanStr(body.status).toUpperCase() : null;
    let nextDueDate = body.dueDate ? cleanStr(body.dueDate).slice(0, 10) : null;
    let snoozedUntil = null;
    if (body.snoozePreset) {
      const sp = cleanLow(body.snoozePreset);
      if (sp === 'tomorrow') {
        nextDueDate = getIstTodayYmdV1213(1);
        snoozedUntil = new Date(Date.now() + 86400000).toISOString();
      } else if (sp === 'next_week') {
        nextDueDate = getIstTodayYmdV1213(7);
        snoozedUntil = new Date(Date.now() + 7 * 86400000).toISOString();
      } else {
        snoozedUntil = new Date(Date.now() + 3 * 3600000).toISOString();
      }
      if (!nextStatus) nextStatus = 'SNOOZED';
    }
    const completedAt = nextStatus === 'DONE' ? new Date().toISOString() : (nextStatus === 'OPEN' ? null : undefined);

    try {
      if (pool && typeof pool.query === 'function') {
        await ensureV1213TasksTable(pool);
        const ex = await pool.query(`SELECT * FROM samyak_v1213_tasks WHERE task_id = $1 LIMIT 1`, [taskId]);
        const row = ex && ex.rows && ex.rows[0];
        if (!row) {
          return res.status(404).json({ ok: false, whatFailed: `Task ${taskId} not found.`, why: 'It may have been deleted.', howToFix: 'Refresh the Tasks list.' });
        }
        const userBranchesLowPatch = (Array.isArray(viewer && viewer.allowedBranches) ? viewer.allowedBranches : []).map(cleanLow).filter(Boolean);
        const isBranchRecurringMatch = Boolean(row.is_recurring && userBranchesLowPatch.includes(cleanLow(row.branch)));
        const isCoOwnerMatch = Array.isArray(row.co_owner_emails) && row.co_owner_emails.map(cleanLow).includes(em);
        if (!isOrgLead && normalizeSsoEmailV1213(row.owner_email) !== em && normalizeSsoEmailV1213(row.assigned_by) !== em && !isBranchRecurringMatch && !isCoOwnerMatch) {
          return res.status(403).json({ ok: false, whatFailed: 'Cannot update another staff member\'s task.', why: 'Tasks are private to their owner and manager.', howToFix: 'Update only your own tasks.' });
        }
        const updStatus = nextStatus || row.status;
        const updDue = nextDueDate || row.due_date;
        const updProj = body.projectName ? cleanStr(body.projectName) : row.project_name;
        const updPrio = body.priority ? cleanStr(body.priority).toUpperCase() : row.priority;
        const updComp = completedAt === undefined ? row.completed_at : completedAt;
        const updSnooze = snoozedUntil || row.snoozed_until;
        const upd = await pool.query(
          `UPDATE samyak_v1213_tasks
              SET status = $2, due_date = $3, project_name = $4, priority = $5, completed_at = $6, snoozed_until = $7, updated_at = NOW()
            WHERE task_id = $1
            RETURNING *`,
          [taskId, updStatus, updDue, updProj, updPrio, updComp, updSnooze]
        );
        const updatedRow = formatTaskRowV1213(upd.rows[0]);
        let syncedTicket = null;
        if (typeof deps.onTaskStatusUpdatedV1219 === 'function' && (updatedRow.linkedTicketId || taskId.startsWith('TSK-TKT-'))) {
          syncedTicket = await deps.onTaskStatusUpdatedV1219({
            pool,
            taskId,
            linkedTicketId: updatedRow.linkedTicketId,
            nextStatus: updatedRow.status,
            resolutionNote: cleanStr(body.resolutionNote || body.notes || ''),
            resolutionPhotoUrl: cleanStr(body.resolutionPhotoUrl || '')
          }).catch(() => null);
        }
        return res.status(200).json({ ok: true, task: updatedRow, syncedTicket, message: `Updated ${taskId} (${updStatus}).` });
      } else {
        const idx = MEM_TASKS_V1213.findIndex((t) => t.taskId === taskId);
        if (idx === -1) return res.status(404).json({ ok: false, whatFailed: `Task ${taskId} not found.`, why: 'Unknown task ID.', howToFix: 'Refresh the Tasks list.' });
        const cur = MEM_TASKS_V1213[idx];
        const isCoOwnerMem = Array.isArray(cur.coOwnerEmails) && cur.coOwnerEmails.map(cleanLow).includes(em);
        if (!isOrgLead && cur.ownerEmail !== em && cur.assignedBy !== em && !isCoOwnerMem) {
          return res.status(403).json({ ok: false, whatFailed: 'Cannot update another staff member\'s task.', why: 'Permission denied.', howToFix: 'Update only your own tasks.' });
        }
        if (nextStatus) cur.status = nextStatus;
        if (nextDueDate) cur.dueDate = nextDueDate;
        if (body.projectName) cur.projectName = cleanStr(body.projectName);
        if (body.priority) cur.priority = cleanStr(body.priority).toUpperCase();
        if (completedAt !== undefined) cur.completedAt = completedAt;
        if (snoozedUntil) cur.snoozedUntil = snoozedUntil;
        const updatedRow = formatTaskRowV1213(cur);
        let syncedTicket = null;
        if (typeof deps.onTaskStatusUpdatedV1219 === 'function' && (updatedRow.linkedTicketId || taskId.startsWith('TSK-TKT-'))) {
          syncedTicket = await deps.onTaskStatusUpdatedV1219({
            pool: null,
            taskId,
            linkedTicketId: updatedRow.linkedTicketId,
            nextStatus: updatedRow.status,
            resolutionNote: cleanStr(body.resolutionNote || body.notes || ''),
            resolutionPhotoUrl: cleanStr(body.resolutionPhotoUrl || '')
          }).catch(() => null);
        }
        return res.status(200).json({ ok: true, task: updatedRow, syncedTicket, message: `Updated ${taskId} (${cur.status}).` });
      }
    } catch (err) {
      return res.status(500).json({ ok: false, whatFailed: 'Could not update task.', why: err.message, howToFix: 'Try clicking again.' });
    }
  });
}

module.exports = {
  RETAIL_HELPLINE_V1213,
  FRANCHISE_HELPLINE_V1213,
  normalizeSsoEmailV1213,
  classifySevenRoleBucketV1213,
  canSelectOtherBranchesForKitV1213,
  lintCommsTemplatesV1213,
  buildContextScopedLocationKitV1213,
  computeTaskAnalyticsV1213,
  ensureV1213TasksTable,
  upsertMemTaskV1213,
  patchMemTaskV1213,
  mountV1213CommsTasksBridgeRoutes
};
