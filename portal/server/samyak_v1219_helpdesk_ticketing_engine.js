'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.10 (Gate 128) — UNIFIED HELPDESK & TICKETING SYSTEM
 * - PostgreSQL-Only (`samyak_v1219_tickets`) — STRICTLY ZERO Google Sheets writes
 * - Hard-Wired 5-Category Auto-Routing Matrix (Zahid+Admins, Ankit, Admins, Afroz+CMD, Admins)
 * - Automatic 2-Way Live Sync with `samyak_v1213_tasks` (Create, In-Progress, Done/Resolved, Reopen)
 * - Reporter Verification (`Confirm Closed` / `Re-open -> Urgent 4h`) + Overdue SLA Escalation
 * - Public Website Issue Intake Bridge (`POST /api/v1219/public/website-issue`)
 * ============================================================================
 */

const crypto = require('crypto');

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

function timingSafeStrEq(a, b) {
  const sa = Buffer.from(String(a || ''), 'utf8');
  const sb = Buffer.from(String(b || ''), 'utf8');
  if (sa.length === 0 || sa.length !== sb.length) return false;
  return crypto.timingSafeEqual(sa, sb);
}

const CMD_EMAIL_V1219 = 'mmittal2000@gmail.com';
const ADMIN_EMAILS_V1219 = ['monikasain223@gmail.com', 'smilewithmahak@gmail.com'];
const ZAHID_EMAIL_V1219 = 'khanmdzahid@gmail.com';
const ANKIT_EMAILS_V1219 = ['panwarsep@gmail.com', 'ankitsingh.samyak@gmail.com'];
const AFROZ_EMAILS_V1219 = ['afrojk200@gmail.com', 'afroz@samyakinfotech.com'];

const ALLOWED_SURFACES_V1219 = new Set([
  'portal',
  'samyakinfotech.com',
  'jobs.samyakinfotech.com',
  'placements.samyakinfotech.com'
]);

const ALLOWED_STATUSES_V1219 = new Set(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED']);

const URGENCY_META_V1219 = {
  urgent_4h: { key: 'urgent_4h', label: 'Urgent (4h)', badge: '🔴 Urgent 4h', slaHours: 4, taskPriority: 'URGENT', cadence: 'DAILY', colorTag: 'RED' },
  normal_48h: { key: 'normal_48h', label: 'Normal (48h)', badge: '🟠 Normal 48h', slaHours: 48, taskPriority: 'HIGH', cadence: 'WEEKLY', colorTag: 'ORANGE' },
  low_7d: { key: 'low_7d', label: 'Low (7d)', badge: '🟢 Low 7d', slaHours: 168, taskPriority: 'MEDIUM', cadence: 'MONTHLY', colorTag: 'GREEN' }
};

// Hard-Wired Auto-Routing Matrix (v12.1.23d: separate `portal` & `website` first; `website_portal` kept for backward compatibility)
const CATEGORY_ROUTING_V1219 = {
  portal: {
    key: 'portal',
    label: 'Portal',
    description: 'Samyak One Portal bugs, forms, dashboards, login, or UI issues',
    assignedToEmails: [CMD_EMAIL_V1219, ...ANKIT_EMAILS_V1219],
    assignedToRoles: ['CMD', 'TECH']
  },
  website: {
    key: 'website',
    label: 'Website',
    description: 'Website bugs/wrong info across samyakinfotech.com, jobs., placements.',
    assignedToEmails: [...AFROZ_EMAILS_V1219, CMD_EMAIL_V1219],
    assignedToRoles: ['AFROZ_SEO_WEB', 'CMD']
  },
  infra_bills: {
    key: 'infra_bills',
    label: 'Infra & Bills',
    description: 'Fan, AC, Light, Furniture, Plumbing, Electricity/Internet Bills, Rent/Maintenance',
    assignedToEmails: [ZAHID_EMAIL_V1219, ...ADMIN_EMAILS_V1219],
    assignedToRoles: ['ZAHID_INFRA', 'ADMIN']
  },
  it_pc_cctv: {
    key: 'it_pc_cctv',
    label: 'IT / PC / CCTV',
    description: 'PC, Laptop, CCTV, Projector, Printer, Biometric, Router/Hardware',
    assignedToEmails: [...ANKIT_EMAILS_V1219],
    assignedToRoles: ['ANKIT_IT']
  },
  books_material: {
    key: 'books_material',
    label: 'Books & Material',
    description: 'Books, Study Kits, Certificates/Stationery Supplies',
    assignedToEmails: [...ADMIN_EMAILS_V1219],
    assignedToRoles: ['ADMIN']
  },
  website_portal: {
    key: 'website_portal',
    label: 'Website & Portal',
    description: 'Website bugs/wrong info across samyakinfotech.com, jobs., placements., OR Portal bugs',
    assignedToEmails: [...AFROZ_EMAILS_V1219, CMD_EMAIL_V1219],
    assignedToRoles: ['AFROZ_SEO_WEB', 'CMD']
  },
  other: {
    key: 'other',
    label: 'Other / General',
    description: 'Anything else / General / Beyond Hiring',
    assignedToEmails: [...ADMIN_EMAILS_V1219],
    assignedToRoles: ['ADMIN']
  }
};

function resolveCategoryRoutingV1219(rawCategory) {
  const k = cleanLow(rawCategory);
  return CATEGORY_ROUTING_V1219[k] || CATEGORY_ROUTING_V1219.other;
}

function resolveUrgencyMetaV1219(rawUrgency) {
  const k = cleanLow(rawUrgency);
  return URGENCY_META_V1219[k] || URGENCY_META_V1219.normal_48h;
}

function computeSlaDueAtV1219(urgencyKey, fromMs = Date.now()) {
  const meta = resolveUrgencyMetaV1219(urgencyKey);
  return new Date(fromMs + meta.slaHours * 3600 * 1000).toISOString();
}

function computeSlaStateV1219(status, slaDueAt) {
  const st = cleanStr(status || 'OPEN').toUpperCase();
  const dueMs = slaDueAt ? new Date(slaDueAt).getTime() : 0;
  if (!dueMs || Number.isNaN(dueMs)) return { isOverdue: false, slaBadge: 'ACTIVE', slaCountdown: '—' };
  if (st === 'RESOLVED' || st === 'CLOSED') {
    return { isOverdue: false, slaBadge: st, slaCountdown: st === 'CLOSED' ? 'Closed' : 'Awaiting Confirmation' };
  }
  const diffMs = dueMs - Date.now();
  const absMins = Math.max(1, Math.round(Math.abs(diffMs) / 60000));
  const hrs = Math.floor(absMins / 60);
  const mins = absMins % 60;
  const durStr = hrs >= 24 ? `${Math.floor(hrs / 24)}d ${hrs % 24}h` : (hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`);
  if (diffMs < 0) {
    return { isOverdue: true, slaBadge: 'OVERDUE', slaCountdown: `OVERDUE by ${durStr}` };
  }
  return { isOverdue: false, slaBadge: 'ON_TRACK', slaCountdown: `${durStr} left` };
}

function getIstYmdV1219(fromMs = Date.now()) {
  return new Date(fromMs + 19800000).toISOString().slice(0, 10);
}

// In-memory store fallback when PG is unavailable (unit tests / local dry-run)
const MEM_TICKETS_V1219 = new Map();
let memTicketCounterV1219 = 1000;
const PUBLIC_RATE_LIMIT_MAP_V1219 = new Map(); // ip -> { count, windowStartMs }

async function ensureV1219TicketsTable(pool) {
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory' };
  await pool.query(`
    CREATE SEQUENCE IF NOT EXISTS samyak_v1219_ticket_seq START WITH 1001 INCREMENT BY 1;
    CREATE TABLE IF NOT EXISTS samyak_v1219_tickets (
      ticket_id TEXT PRIMARY KEY,
      source_surface VARCHAR(48) NOT NULL DEFAULT 'portal',
      page_url TEXT,
      category VARCHAR(32) NOT NULL DEFAULT 'other',
      urgency VARCHAR(24) NOT NULL DEFAULT 'normal_48h',
      branch TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      bill_amount NUMERIC(12,2),
      bill_due_date VARCHAR(16),
      photo_url TEXT DEFAULT '',
      reporter_name TEXT NOT NULL DEFAULT '',
      reporter_email TEXT NOT NULL DEFAULT '',
      reporter_phone TEXT NOT NULL DEFAULT '',
      assigned_to_emails TEXT[] NOT NULL DEFAULT '{}',
      assigned_to_roles TEXT[] NOT NULL DEFAULT '{}',
      linked_task_id TEXT DEFAULT '',
      status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
      resolution_note TEXT DEFAULT '',
      resolution_photo_url TEXT DEFAULT '',
      sla_due_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      resolved_at TIMESTAMPTZ,
      closed_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS idx_v1219_tickets_status_sla ON samyak_v1219_tickets (status, sla_due_at);
    CREATE INDEX IF NOT EXISTS idx_v1219_tickets_reporter ON samyak_v1219_tickets (LOWER(TRIM(reporter_email)), created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_v1219_tickets_assigned_gin ON samyak_v1219_tickets USING GIN (assigned_to_emails);
    UPDATE samyak_v1219_tickets
       SET status = 'CLOSED',
           resolution_note = COALESCE(NULLIF(resolution_note, ''), 'Automated QA verification ticket archived in v12.1.22'),
           closed_at = COALESCE(closed_at, NOW()),
           updated_at = NOW()
     WHERE ticket_id IN ('TKT-2026-1001', 'TKT-2026-1002', 'TKT-2026-1003', 'TKT-2026-1004')
       AND UPPER(COALESCE(status, '')) <> 'CLOSED';
    CREATE INDEX IF NOT EXISTS idx_v1219_tickets_linked_task ON samyak_v1219_tickets (linked_task_id);
    ALTER TABLE IF EXISTS samyak_v1213_tasks ADD COLUMN IF NOT EXISTS linked_ticket_id TEXT NOT NULL DEFAULT '';
    ALTER TABLE IF EXISTS samyak_v1213_tasks ADD COLUMN IF NOT EXISTS co_owner_emails TEXT[] NOT NULL DEFAULT '{}';
    CREATE INDEX IF NOT EXISTS idx_v1219_tasks_linked_ticket ON samyak_v1213_tasks (linked_ticket_id) WHERE linked_ticket_id <> '';
    UPDATE samyak_v1213_tasks
       SET status = 'DONE',
           updated_at = NOW()
     WHERE linked_ticket_id IN ('TKT-2026-1001', 'TKT-2026-1002', 'TKT-2026-1003', 'TKT-2026-1004')
       AND UPPER(COALESCE(status, '')) <> 'DONE';
  `).catch(() => {});
  return { ok: true, mode: 'postgres' };
}

async function generateTicketIdV1219(pool) {
  const year = new Date(Date.now() + 19800000).getUTCFullYear();
  if (pool && typeof pool.query === 'function') {
    try {
      const r = await pool.query(`SELECT nextval('samyak_v1219_ticket_seq')::bigint AS n`);
      const n = Number(r && r.rows && r.rows[0] && r.rows[0].n);
      if (Number.isFinite(n) && n > 0) {
        return `TKT-${year}-${String(n).padStart(4, '0')}`;
      }
    } catch (_eSeq) {}
  }
  memTicketCounterV1219 += 1;
  return `TKT-${year}-${String(memTicketCounterV1219).padStart(4, '0')}`;
}

function formatTicketRowV1219(r) {
  if (!r) return null;
  const catMeta = resolveCategoryRoutingV1219(r.category);
  const urgMeta = resolveUrgencyMetaV1219(r.urgency);
  const slaState = computeSlaStateV1219(r.status, r.sla_due_at || r.slaDueAt);
  const assignedEmails = Array.isArray(r.assigned_to_emails)
    ? r.assigned_to_emails
    : (Array.isArray(r.assignedToEmails) ? r.assignedToEmails : []);
  const assignedRoles = Array.isArray(r.assigned_to_roles)
    ? r.assigned_to_roles
    : (Array.isArray(r.assignedToRoles) ? r.assignedToRoles : []);
  return {
    ticketId: cleanStr(r.ticket_id || r.ticketId),
    sourceSurface: cleanStr(r.source_surface || r.sourceSurface || 'portal'),
    pageUrl: r.page_url || r.pageUrl || null,
    category: catMeta.key,
    categoryLabel: catMeta.label,
    urgency: urgMeta.key,
    urgencyLabel: urgMeta.label,
    urgencyBadge: urgMeta.badge,
    branch: cleanStr(r.branch || ''),
    title: cleanStr(r.title),
    description: cleanStr(r.description || ''),
    billAmount: r.bill_amount != null ? Number(r.bill_amount) : (r.billAmount != null ? Number(r.billAmount) : null),
    billDueDate: cleanStr(r.bill_due_date || r.billDueDate || '') || null,
    photoUrl: cleanStr(r.photo_url || r.photoUrl || ''),
    reporterName: cleanStr(r.reporter_name || r.reporterName || ''),
    reporterEmail: cleanLow(r.reporter_email || r.reporterEmail || ''),
    reporterPhone: cleanStr(r.reporter_phone || r.reporterPhone || ''),
    assignedToEmails: assignedEmails,
    assignedToRoles: assignedRoles,
    linkedTaskId: cleanStr(r.linked_task_id || r.linkedTaskId || ''),
    status: cleanStr(r.status || 'OPEN').toUpperCase(),
    resolutionNote: cleanStr(r.resolution_note || r.resolutionNote || ''),
    resolutionPhotoUrl: cleanStr(r.resolution_photo_url || r.resolutionPhotoUrl || ''),
    slaDueAt: r.sla_due_at || r.slaDueAt || null,
    isOverdue: slaState.isOverdue,
    slaBadge: slaState.slaBadge,
    slaCountdown: slaState.slaCountdown,
    createdAt: r.created_at || r.createdAt || new Date().toISOString(),
    updatedAt: r.updated_at || r.updatedAt || new Date().toISOString(),
    resolvedAt: r.resolved_at || r.resolvedAt || null,
    closedAt: r.closed_at || r.closedAt || null,
    storageEngine: 'POSTGRESQL_ONLY_ZERO_SHEETS'
  };
}

function buildLinkedTaskPayloadForTicketV1219(ticket) {
  const catMeta = resolveCategoryRoutingV1219(ticket.category);
  const urgMeta = resolveUrgencyMetaV1219(ticket.urgency);
  const branchTag = ticket.branch || (ticket.sourceSurface !== 'portal' ? ticket.sourceSurface : 'Head Office');
  const slaDueYmd = getIstYmdV1219(new Date(ticket.slaDueAt).getTime());
  const photoLine = ticket.photoUrl
    ? (ticket.photoUrl.startsWith('data:') ? 'Photo: Attached inline (open ticket to view compressed photo)' : `Photo: ${ticket.photoUrl}`)
    : 'Photo: None attached';
  const billLine = ticket.billAmount != null ? `Bill Amount: ₹${Number(ticket.billAmount).toLocaleString('en-IN')}${ticket.billDueDate ? ` · Due ${ticket.billDueDate}` : ''}` : '';
  const pageLine = ticket.pageUrl ? `Page URL: ${ticket.pageUrl}` : '';

  const notes = [
    `${urgMeta.badge} · SLA Due: ${ticket.slaDueAt}`,
    pageLine,
    billLine,
    photoLine,
    ticket.description ? `Details: ${ticket.description}` : '',
    '1. Verify reported issue & review attached photo/bill details.',
    '2. Fix root cause or coordinate vendor/IT/admin resolution within SLA.',
    '3. Mark task Done with a short resolution note (auto-resolves ticket for reporter confirmation).'
  ].filter(Boolean).join('\n');

  const howtoGuide = [
    'EN (30s Guide):',
    `1. Review ticket ${ticket.ticketId} (${catMeta.label}) reported by ${ticket.reporterName || ticket.reporterEmail || 'User'}.`,
    '2. Update status to In Progress while working, then mark Done once resolved.',
    '3. Reporter gets 1-tap Confirm Closed / Re-open so zero issues slip through.',
    '',
    'हिन्दी (30 सेकंड गाइड):',
    `1. टिकट ${ticket.ticketId} (${catMeta.label}) का विवरण और संलग्न फोटो जांचें।`,
    '2. कार्य शुरू करने पर स्थिति अपडेट करें और समाधान के बाद Done मार्क करें।',
    '3. समाधान होते ही रिपोर्टर को Confirm Closed / Re-open का विकल्प मिल जाएगा।'
  ].join('\n');

  return {
    taskId: `TSK-${ticket.ticketId}`,
    title: `[${ticket.ticketId}] ${catMeta.label}: ${ticket.title} — ${branchTag}`,
    projectName: 'Helpdesk Tickets',
    // v12.1.67: the task's owner is the first named non-CMD assignee (CMD stays a co-owner for visibility), so a
    // team's ticket never lands on CMD's personal progress bar.
    ownerEmail: (ticket.assignedToEmails || []).find((e) => String(e || '').toLowerCase() !== String(CMD_EMAIL_V1219 || '').toLowerCase()) || ticket.assignedToEmails[0] || ADMIN_EMAILS_V1219[0],
    coOwnerEmails: ticket.assignedToEmails,
    assignedBy: ticket.reporterEmail || CMD_EMAIL_V1219,
    branch: branchTag,
    priority: urgMeta.taskPriority,
    status: 'OPEN',
    dueDate: slaDueYmd,
    notes,
    cadence: urgMeta.cadence,
    colorTag: urgMeta.colorTag,
    howtoGuide,
    targetRole: 'TICKET_OWNER',
    isRecurring: false,
    linkedTicketId: ticket.ticketId
  };
}

/**
 * Create Ticket + Auto-Create Linked Task in `samyak_v1213_tasks` (PostgreSQL ONLY — ZERO Sheets writes).
 */
async function createTicketWithLinkedTaskV1219({ pool, samyakV1213, input }) {
  const sourceSurface = ALLOWED_SURFACES_V1219.has(cleanLow(input.sourceSurface))
    ? cleanLow(input.sourceSurface)
    : 'portal';
  let routing = resolveCategoryRoutingV1219(input.category);
  // v12.1.58 (Gate 177): portal tickets go to the OWNING team (Franchise / Partner Support / Accounts / HR / Audit / Tech-Ops);
  // CMD only for genuine CMD decisions. Kill switch SAMYAK_V12158_TICKET_ROUTING=0 restores CMD + Tech.
  if (routing.key === 'portal' && cleanStr(process.env.SAMYAK_V12158_TICKET_ROUTING) !== '0') {
    try {
      const r58 = require('./samyak_v12158_franchise_standalone_engine').routingForTicketV12158({ title: input.title, description: input.description, pageUrl: input.pageUrl, category: routing.key });
      if (r58 && r58.assignedToEmails && r58.assignedToEmails.length) routing = Object.assign({}, routing, { assignedToEmails: r58.assignedToEmails, assignedToRoles: r58.assignedToRoles, ownerTeamV12158: r58.team });
    } catch (_e) { /* keep category routing */ }
  }
  const urgMeta = resolveUrgencyMetaV1219(input.urgency);
  const title = cleanStr(input.title).slice(0, 180);
  if (!title || title.length < 3) {
    const err = new Error('Ticket title must be at least 3 characters.');
    err.statusCode = 400;
    err.code = 'TICKET_TITLE_REQUIRED';
    throw err;
  }

  // Enforce compressed photo limit (<= 350 KB base64 payload ~ 480 KB string)
  const rawPhoto = cleanStr(input.photoUrl || '');
  if (rawPhoto.startsWith('data:') && rawPhoto.length > 520000) {
    const err = new Error('Photo exceeds 350 KB compressed limit. Please re-capture or compress.');
    err.statusCode = 400;
    err.code = 'PHOTO_TOO_LARGE';
    throw err;
  }

  const nowIso = new Date().toISOString();
  const slaDueAt = computeSlaDueAtV1219(urgMeta.key);
  const billAmount = (input.billAmount !== undefined && input.billAmount !== null && String(input.billAmount).trim() !== '')
    ? Number(input.billAmount)
    : null;
  const safeBillAmount = (billAmount !== null && Number.isFinite(billAmount) && billAmount >= 0) ? billAmount : null;

  if (pool && typeof pool.query === 'function') {
    await ensureV1219TicketsTable(pool);
  }
  const ticketId = await generateTicketIdV1219(pool);

  const ticketObj = {
    ticketId,
    sourceSurface,
    pageUrl: cleanStr(input.pageUrl || '') || null,
    category: routing.key,
    urgency: urgMeta.key,
    branch: cleanStr(input.branch || ''),
    title,
    description: cleanStr(input.description || '').slice(0, 4000),
    billAmount: safeBillAmount,
    billDueDate: cleanStr(input.billDueDate || '') || null,
    photoUrl: rawPhoto,
    reporterName: cleanStr(input.reporterName || ''),
    reporterEmail: cleanLow(input.reporterEmail || ''),
    reporterPhone: cleanStr(input.reporterPhone || '').replace(/[^\d+\-\s]/g, '').slice(0, 20),
    assignedToEmails: routing.assignedToEmails.slice(),
    assignedToRoles: routing.assignedToRoles.slice(),
    linkedTaskId: `TSK-${ticketId}`,
    status: 'OPEN',
    resolutionNote: '',
    resolutionPhotoUrl: '',
    slaDueAt,
    createdAt: nowIso,
    updatedAt: nowIso,
    resolvedAt: null,
    closedAt: null
  };

  const taskObj = buildLinkedTaskPayloadForTicketV1219(ticketObj);

  if (pool && typeof pool.query === 'function') {
    if (samyakV1213 && typeof samyakV1213.ensureV1213TasksTable === 'function') {
      await samyakV1213.ensureV1213TasksTable(pool);
    }
    await ensureV1219TicketsTable(pool);

    // 1. Insert linked Task into `samyak_v1213_tasks`
    await pool.query(
      `INSERT INTO samyak_v1213_tasks
         (task_id, title, project_name, owner_email, co_owner_emails, assigned_by, branch, priority, status, due_date, notes, cadence, color_tag, howto_guide, target_role, is_recurring, linked_ticket_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       ON CONFLICT (task_id) DO UPDATE SET
         title = EXCLUDED.title,
         priority = EXCLUDED.priority,
         status = EXCLUDED.status,
         due_date = EXCLUDED.due_date,
         notes = EXCLUDED.notes,
         co_owner_emails = EXCLUDED.co_owner_emails,
         linked_ticket_id = EXCLUDED.linked_ticket_id,
         updated_at = NOW()`,
      [
        taskObj.taskId, taskObj.title, taskObj.projectName, taskObj.ownerEmail, taskObj.coOwnerEmails,
        taskObj.assignedBy, taskObj.branch, taskObj.priority, taskObj.status, taskObj.dueDate,
        taskObj.notes, taskObj.cadence, taskObj.colorTag, taskObj.howtoGuide, taskObj.targetRole,
        false, taskObj.linkedTicketId
      ]
    );

    // 2. Insert Ticket into `samyak_v1219_tickets` (PostgreSQL ONLY — zero Google Sheets calls!)
    await pool.query(
      `INSERT INTO samyak_v1219_tickets
         (ticket_id, source_surface, page_url, category, urgency, branch, title, description,
          bill_amount, bill_due_date, photo_url, reporter_name, reporter_email, reporter_phone,
          assigned_to_emails, assigned_to_roles, linked_task_id, status, sla_due_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
      [
        ticketObj.ticketId, ticketObj.sourceSurface, ticketObj.pageUrl, ticketObj.category, ticketObj.urgency,
        ticketObj.branch, ticketObj.title, ticketObj.description, ticketObj.billAmount, ticketObj.billDueDate,
        ticketObj.photoUrl, ticketObj.reporterName, ticketObj.reporterEmail, ticketObj.reporterPhone,
        ticketObj.assignedToEmails, ticketObj.assignedToRoles, ticketObj.linkedTaskId, ticketObj.status,
        ticketObj.slaDueAt
      ]
    );
  } else {
    MEM_TICKETS_V1219.set(ticketObj.ticketId, ticketObj);
    if (samyakV1213 && typeof samyakV1213.upsertMemTaskV1213 === 'function') {
      samyakV1213.upsertMemTaskV1213(taskObj);
    }
  }

  return { ticket: formatTicketRowV1219(ticketObj), linkedTask: taskObj };
}

/**
 * 2-Way Sync Hook: Task -> Ticket (called by `PATCH /api/v1213/tasks/:taskId`).
 */
async function syncTaskUpdateToTicketV1219({ pool, taskId, linkedTicketId, nextStatus, resolutionNote = '', resolutionPhotoUrl = '' }) {
  const tid = cleanStr(linkedTicketId || (cleanStr(taskId).startsWith('TSK-TKT-') ? cleanStr(taskId).slice(4) : ''));
  if (!tid) return null;

  const taskSt = cleanStr(nextStatus || '').toUpperCase();
  let targetTicketStatus = null;
  if (taskSt === 'DONE') targetTicketStatus = 'RESOLVED';
  else if (taskSt === 'IN_PROGRESS') targetTicketStatus = 'IN_PROGRESS';
  else if (taskSt === 'OPEN') targetTicketStatus = 'REOPENED';
  if (!targetTicketStatus) return null;

  const nowIso = new Date().toISOString();

  if (pool && typeof pool.query === 'function') {
    await ensureV1219TicketsTable(pool);
    const ex = await pool.query(`SELECT * FROM samyak_v1219_tickets WHERE ticket_id = $1 LIMIT 1`, [tid]);
    const row = ex && ex.rows && ex.rows[0];
    if (!row) return null;
    // If ticket was OPEN and task stays OPEN, keep OPEN rather than REOPENED
    if (targetTicketStatus === 'REOPENED' && cleanStr(row.status).toUpperCase() === 'OPEN') {
      targetTicketStatus = 'OPEN';
    }
    const nextResNote = cleanStr(resolutionNote) || row.resolution_note || '';
    const nextResPhoto = cleanStr(resolutionPhotoUrl) || row.resolution_photo_url || '';
    const nextResolvedAt = targetTicketStatus === 'RESOLVED' ? nowIso : (targetTicketStatus === 'REOPENED' ? null : row.resolved_at);
    const nextClosedAt = targetTicketStatus === 'REOPENED' ? null : row.closed_at;
    const upd = await pool.query(
      `UPDATE samyak_v1219_tickets
          SET status = $2,
              resolution_note = $3,
              resolution_photo_url = $4,
              resolved_at = $5,
              closed_at = $6,
              updated_at = NOW()
        WHERE ticket_id = $1
        RETURNING *`,
      [tid, targetTicketStatus, nextResNote, nextResPhoto, nextResolvedAt, nextClosedAt]
    );
    return upd && upd.rows && upd.rows[0] ? formatTicketRowV1219(upd.rows[0]) : null;
  }

  const cur = MEM_TICKETS_V1219.get(tid);
  if (!cur) return null;
  if (targetTicketStatus === 'REOPENED' && cur.status === 'OPEN') targetTicketStatus = 'OPEN';
  cur.status = targetTicketStatus;
  if (cleanStr(resolutionNote)) cur.resolutionNote = cleanStr(resolutionNote);
  if (cleanStr(resolutionPhotoUrl)) cur.resolutionPhotoUrl = cleanStr(resolutionPhotoUrl);
  if (targetTicketStatus === 'RESOLVED') cur.resolvedAt = nowIso;
  if (targetTicketStatus === 'REOPENED') { cur.resolvedAt = null; cur.closedAt = null; }
  cur.updatedAt = nowIso;
  return formatTicketRowV1219(cur);
}

/**
 * v12.1.83c (Gate 205): a reopened ticket reopens its linked task(s). Before this, reopen only touched
 * samyak_v1213_tasks WHERE task_id = linked_task_id, so a ticket whose linked task is the Tasks-hub row
 * (portal_tasks 'PT-TKT…', source_type 'TICKET' / source_ref = ticket id) stayed DONE and vanished from the
 * assignee's list. Linked = portal_tasks by task_id = linked_task_id or (source_type 'TICKET' AND source_ref =
 * ticket id); samyak_v1213_tasks by linked_ticket_id = ticket id or task_id = linked_task_id. Only DONE / COMPLETED
 * rows move back to 'OPEN' (CANCELLED and already-open rows are left alone), so a second call changes nothing.
 * `db` is the same client as the ticket UPDATE so both commit or roll back together.
 */
async function reopenLinkedTasksForTicketV12183c(db, { ticketId, linkedTaskId, reopenedBy = '' } = {}) {
  const tid = cleanStr(ticketId);
  const lid = cleanStr(linkedTaskId);
  const out = { portalTasks: [], v1213Tasks: [] };
  if (!tid || !db || typeof db.query !== 'function') return out;
  const reg = await db.query(`SELECT to_regclass('public.portal_tasks') IS NOT NULL AS has_portal, to_regclass('public.samyak_v1213_tasks') IS NOT NULL AS has_v1213`);
  const has = (reg && reg.rows && reg.rows[0]) || {};
  if (has.has_portal) {
    const note = JSON.stringify([{ at: new Date().toISOString(), by: 'system:v12183c-ticket-reopen', action: 'REOPENED', note: `Linked ticket ${tid} was reopened`, reopenedBy: cleanLow(reopenedBy) }]);
    const a = await db.query(
      `UPDATE portal_tasks
          SET status = 'OPEN', completed_at = NULL, completed_by = NULL,
              audit_log = COALESCE(audit_log, '[]'::jsonb) || $3::jsonb, updated_at = NOW()
        WHERE UPPER(COALESCE(status, '')) IN ('DONE', 'COMPLETED')
          AND ((source_type = 'TICKET' AND source_ref = $1) OR ($2::text <> '' AND task_id = $2))
        RETURNING task_id`, [tid, lid, note]);
    for (const x of (a && a.rows) || []) out.portalTasks.push(x.task_id);
  }
  if (has.has_v1213) {
    const b = await db.query(
      `UPDATE samyak_v1213_tasks
          SET status = 'OPEN', completed_at = NULL, updated_at = NOW()
        WHERE UPPER(COALESCE(status, '')) IN ('DONE', 'COMPLETED')
          AND (linked_ticket_id = $1 OR ($2::text <> '' AND task_id = $2))
        RETURNING task_id`, [tid, lid]);
    for (const x of (b && b.rows) || []) out.v1213Tasks.push(x.task_id);
  }
  return out;
}

/**
 * 2-Way Sync Hook: Ticket -> Task (updates `samyak_v1213_tasks` whenever Ticket status changes or is Re-opened).
 */
async function syncTicketUpdateToTaskV1219({ pool, samyakV1213, ticket }) {
  if (!ticket || !ticket.linkedTaskId) return null;
  const st = cleanStr(ticket.status).toUpperCase();
  const isReopened = st === 'REOPENED';
  const taskStatus = (st === 'RESOLVED' || st === 'CLOSED') ? 'DONE' : (st === 'IN_PROGRESS' ? 'IN_PROGRESS' : 'OPEN');
  const completedAt = taskStatus === 'DONE' ? new Date().toISOString() : null;
  const urgMeta = resolveUrgencyMetaV1219(isReopened ? 'urgent_4h' : ticket.urgency);
  const dueYmd = getIstYmdV1219(new Date(ticket.slaDueAt || Date.now()).getTime());

  if (pool && typeof pool.query === 'function') {
    await pool.query(
      `UPDATE samyak_v1213_tasks
          SET status = $2,
              priority = $3,
              cadence = $4,
              color_tag = $5,
              due_date = $6,
              completed_at = $7,
              updated_at = NOW()
        WHERE task_id = $1`,
      [ticket.linkedTaskId, taskStatus, urgMeta.taskPriority, urgMeta.cadence, urgMeta.colorTag, dueYmd, completedAt]
    ).catch(() => {});
    // v12.1.58 (Gate 177): also close the Tasks-hub mirror (portal_tasks PT-TKT…) and any other linked task — no zombies.
    if (taskStatus === 'DONE' && ticket.ticketId) {
      try { await require('./samyak_v12158_franchise_standalone_engine').closeZombieTasksV12158(pool, { ticketId: ticket.ticketId }); } catch (_e) { /* sweep retries every 15 min */ }
    }
    return { taskId: ticket.linkedTaskId, status: taskStatus, priority: urgMeta.taskPriority };
  }

  if (samyakV1213 && typeof samyakV1213.patchMemTaskV1213 === 'function') {
    samyakV1213.patchMemTaskV1213(ticket.linkedTaskId, {
      status: taskStatus,
      priority: urgMeta.taskPriority,
      cadence: urgMeta.cadence,
      colorTag: urgMeta.colorTag,
      dueDate: dueYmd,
      completedAt
    });
  }
  return { taskId: ticket.linkedTaskId, status: taskStatus, priority: urgMeta.taskPriority };
}

function mountV1219HelpdeskTicketingRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;
  const samyakV1213 = deps.samyakV1213 || null;
  const getEnv = typeof deps.getEnv === 'function' ? deps.getEnv : () => process.env;

  function resolveViewer(req) {
    const actor = cleanLow((req && (req.samyakActorEmail || req.samyakVerifiedEmail)) || '');
    const email = actor || cleanLow((req.query && req.query.email) || (req.headers && req.headers['x-samyak-user']) || '');
    const realEmail = cleanLow((req && req.samyakVerifiedEmail) || (req.query && req.query.realEmail) || (req.headers && req.headers['x-samyak-real-user']) || email);
    const viewAsRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || '');
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && email) {
      return samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
    }
    return {
      email,
      realEmail,
      isCmd: email === CMD_EMAIL_V1219,
      isEffectiveCmd: email === CMD_EMAIL_V1219,
      isSubAdmin: ADMIN_EMAILS_V1219.includes(email),
      displayName: email ? email.split('@')[0] : '',
      allowedBranches: []
    };
  }

  function isCmdOrAdmin(viewer) {
    if (!viewer) return false;
    const em = cleanLow(viewer.email);
    return Boolean(viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin || em === CMD_EMAIL_V1219 || ADMIN_EMAILS_V1219.includes(em));
  }

  // -------------------------------------------------------------------------
  // 1. Metadata & Routing Matrix Inspection (Portal UI + Gate 128)
  // -------------------------------------------------------------------------
  app.get('/api/v1219/tickets/meta', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      ok: true,
      version: 'v12.1.10-gate128',
      storageEngine: 'POSTGRESQL_ONLY_ZERO_SHEETS',
      googleSheetsMirror: false,
      categories: Object.values(CATEGORY_ROUTING_V1219),
      urgencies: Object.values(URGENCY_META_V1219),
      surfaces: Array.from(ALLOWED_SURFACES_V1219)
    });
  });

  // -------------------------------------------------------------------------
  // 2. Overdue SLA Escalation & Morning/Evening Pulse Summary
  // -------------------------------------------------------------------------
  app.get('/api/v1219/tickets/pulse-summary', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const em = cleanLow(viewer && viewer.email);
    if (!em) return res.status(401).json({ ok: false, error: 'Sign in required' });
    const fullVis = isCmdOrAdmin(viewer);
    const pool = getPool();

    let rows = [];
    if (pool && typeof pool.query === 'function') {
      await ensureV1219TicketsTable(pool);
      const q = fullVis
        ? await pool.query(`SELECT * FROM samyak_v1219_tickets ORDER BY created_at DESC LIMIT 500`)
        : await pool.query(`SELECT * FROM samyak_v1219_tickets WHERE LOWER(TRIM(reporter_email)) = $1 OR $1 = ANY(assigned_to_emails) ORDER BY created_at DESC LIMIT 300`, [em]);
      rows = (q && q.rows ? q.rows : []).map(formatTicketRowV1219);
    } else {
      rows = Array.from(MEM_TICKETS_V1219.values())
        .filter((t) => fullVis || t.reporterEmail === em || (t.assignedToEmails || []).includes(em))
        .map(formatTicketRowV1219);
    }

    const byCategory = {};
    let openCount = 0, inProgressCount = 0, resolvedCount = 0, closedCount = 0, reopenedCount = 0, overdueCount = 0;
    for (const t of rows) {
      byCategory[t.category] = (byCategory[t.category] || 0) + 1;
      if (t.status === 'OPEN') openCount += 1;
      else if (t.status === 'IN_PROGRESS') inProgressCount += 1;
      else if (t.status === 'RESOLVED') resolvedCount += 1;
      else if (t.status === 'CLOSED') closedCount += 1;
      else if (t.status === 'REOPENED') reopenedCount += 1;
      if (t.isOverdue) overdueCount += 1;
    }

    return res.status(200).json({
      ok: true,
      version: 'v12.1.10-gate128',
      storageEngine: 'POSTGRESQL_ONLY_ZERO_SHEETS',
      totalTickets: rows.length,
      openCount,
      inProgressCount,
      reopenedCount,
      resolvedAwaitingConfirmCount: resolvedCount,
      closedCount,
      overdueCount,
      overdueTickets: rows.filter((t) => t.isOverdue).slice(0, 20),
      byCategory
    });
  });

  // -------------------------------------------------------------------------
  // 3. List Tickets (My / Assigned / All for CMD & Admins)
  // -------------------------------------------------------------------------
  app.get('/api/v1219/tickets', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const em = cleanLow(viewer && viewer.email);
    if (!em) {
      return res.status(401).json({ ok: false, error: 'Sign in required to view tickets.' });
    }
    const fullVis = isCmdOrAdmin(viewer);
    const scope = cleanLow((req.query && req.query.scope) || (fullVis ? 'all' : 'mine_and_assigned'));
    const statusFilter = cleanStr((req.query && req.query.status) || 'ALL').toUpperCase();
    const categoryFilter = cleanLow((req.query && req.query.category) || 'all');
    const pool = getPool();

    try {
      let rows = [];
      let usedMemFallback = false;
      if (pool && typeof pool.query === 'function') {
        try {
          await ensureV1219TicketsTable(pool);
          const q = fullVis
            ? await pool.query(`SELECT * FROM samyak_v1219_tickets ORDER BY CASE WHEN status IN ('OPEN','REOPENED','IN_PROGRESS') THEN 0 WHEN status='RESOLVED' THEN 1 ELSE 2 END ASC, sla_due_at ASC LIMIT 400`)
            : await pool.query(
                `SELECT * FROM samyak_v1219_tickets
                  WHERE LOWER(TRIM(reporter_email)) = $1 OR $1 = ANY(assigned_to_emails)
                  ORDER BY CASE WHEN status IN ('OPEN','REOPENED','IN_PROGRESS') THEN 0 WHEN status='RESOLVED' THEN 1 ELSE 2 END ASC, sla_due_at ASC
                  LIMIT 250`,
                [em]
              );
          rows = (q && q.rows ? q.rows : []).map(formatTicketRowV1219);
        } catch (_ePgTickets) {
          usedMemFallback = true;
          rows = Array.from(MEM_TICKETS_V1219.values())
            .filter((t) => fullVis || t.reporterEmail === em || (t.assignedToEmails || []).includes(em))
            .map(formatTicketRowV1219)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        }
      } else {
        usedMemFallback = true;
        rows = Array.from(MEM_TICKETS_V1219.values())
          .filter((t) => fullVis || t.reporterEmail === em || (t.assignedToEmails || []).includes(em))
          .map(formatTicketRowV1219)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }

      if (scope === 'reported') {
        rows = rows.filter((t) => t.reporterEmail === em);
      } else if (scope === 'assigned') {
        rows = rows.filter((t) => (t.assignedToEmails || []).includes(em));
      }
      if (statusFilter === 'OVERDUE') {
        rows = rows.filter((t) => t.isOverdue);
      } else if (statusFilter && statusFilter !== 'ALL') {
        rows = rows.filter((t) => t.status === statusFilter);
      }
      if (categoryFilter && categoryFilter !== 'all') {
        rows = rows.filter((t) => t.category === categoryFilter);
      }

      return res.status(200).json({
        ok: true,
        version: 'v12.1.10-gate128',
        storageEngine: 'POSTGRESQL_ONLY_ZERO_SHEETS',
        googleSheetsMirror: false,
        canManageAll: fullVis,
        totalCount: rows.length,
        overdueCount: rows.filter((t) => t.isOverdue).length,
        tickets: rows
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // -------------------------------------------------------------------------
  // 4. Create Ticket (Portal Authenticated) + Auto-Create Linked Task
  // -------------------------------------------------------------------------
  app.post('/api/v1219/tickets', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const em = cleanLow(viewer && viewer.email);
    if (!em) {
      return res.status(401).json({ ok: false, error: 'Sign in required to raise a ticket.' });
    }
    const b = req.body || {};
    try {
      const created = await createTicketWithLinkedTaskV1219({
        pool: getPool(),
        samyakV1213,
        input: {
          sourceSurface: b.sourceSurface || b.source_surface || 'portal',
          pageUrl: b.pageUrl || b.page_url || '',
          category: b.category || 'other',
          urgency: b.urgency || 'normal_48h',
          branch: cleanStr(b.branch || ((viewer.allowedBranches && viewer.allowedBranches[0]) || 'Head Office')),
          title: b.title,
          description: b.description || '',
          billAmount: b.billAmount !== undefined ? b.billAmount : b.bill_amount,
          billDueDate: b.billDueDate || b.bill_due_date || '',
          photoUrl: b.photoUrl || b.photo_url || '',
          reporterName: cleanStr(b.reporterName || b.reporter_name || viewer.displayName || viewer.staffName || em.split('@')[0]),
          reporterEmail: em,
          reporterPhone: cleanStr(b.reporterPhone || b.reporter_phone || '')
        }
      });
      return res.status(201).json({
        ok: true,
        ticketId: created.ticket.ticketId,
        linkedTaskId: created.ticket.linkedTaskId,
        storageEngine: 'POSTGRESQL_ONLY_ZERO_SHEETS',
        googleSheetsMirror: false,
        ticket: created.ticket,
        linkedTask: created.linkedTask,
        message: `Ticket ${created.ticket.ticketId} raised & auto-assigned to ${created.ticket.assignedToRoles.join(' + ')} (linked Task ${created.ticket.linkedTaskId}).`
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({ ok: false, code: err.code || 'TICKET_CREATE_ERR', error: err.message });
    }
  });

  // -------------------------------------------------------------------------
  // 5. Update Ticket Status / Resolve / Reporter Confirm Closed / Reporter Re-open
  // -------------------------------------------------------------------------
  app.patch('/api/v1219/tickets/:ticketId', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const em = cleanLow(viewer && viewer.email);
    if (!em) return res.status(401).json({ ok: false, error: 'Sign in required.' });

    const ticketId = cleanStr(req.params && req.params.ticketId);
    const b = req.body || {};
    const action = cleanLow(b.action || '');
    const pool = getPool();

    try {
      let existing = null;
      if (pool && typeof pool.query === 'function') {
        await ensureV1219TicketsTable(pool);
        const q = await pool.query(`SELECT * FROM samyak_v1219_tickets WHERE ticket_id = $1 LIMIT 1`, [ticketId]);
        existing = q && q.rows && q.rows[0] ? formatTicketRowV1219(q.rows[0]) : null;
      } else {
        const m = MEM_TICKETS_V1219.get(ticketId);
        existing = m ? formatTicketRowV1219(m) : null;
      }

      if (!existing) {
        return res.status(404).json({ ok: false, code: 'TICKET_NOT_FOUND', error: `Ticket ${ticketId} not found.` });
      }

      const isReporter = existing.reporterEmail === em;
      const isAssignee = (existing.assignedToEmails || []).includes(em);
      const isAdmin = isCmdOrAdmin(viewer);

      if (!isReporter && !isAssignee && !isAdmin) {
        return res.status(403).json({ ok: false, code: 'TICKET_FORBIDDEN', error: 'Only the reporter, assigned owner, or CMD/Admin can update this ticket.' });
      }

      let nextStatus = existing.status;
      let nextUrgency = existing.urgency;
      let nextSlaDueAt = existing.slaDueAt;
      let nextResolvedAt = existing.resolvedAt;
      let nextClosedAt = existing.closedAt;
      let nextResolutionNote = cleanStr(b.resolutionNote !== undefined ? b.resolutionNote : b.resolution_note) || existing.resolutionNote;
      let nextResolutionPhoto = cleanStr(b.resolutionPhotoUrl !== undefined ? b.resolutionPhotoUrl : b.resolution_photo_url) || existing.resolutionPhotoUrl;
      const nowIso = new Date().toISOString();

      if (action === 'confirm_close' || cleanStr(b.status).toUpperCase() === 'CLOSED') {
        if (!isReporter && !isAdmin) {
          return res.status(403).json({ ok: false, code: 'REPORTER_CONFIRM_ONLY', error: 'Only the reporter or CMD/Admin can confirm ticket closed.' });
        }
        nextStatus = 'CLOSED';
        nextClosedAt = nowIso;
        if (!nextResolvedAt) nextResolvedAt = nowIso;
      } else if (action === 'reopen' || cleanStr(b.status).toUpperCase() === 'REOPENED') {
        nextStatus = 'REOPENED';
        nextUrgency = 'urgent_4h'; // Re-opening automatically escalates linked Task & Ticket to 🔴 Urgent 4h!
        nextSlaDueAt = computeSlaDueAtV1219('urgent_4h');
        nextResolvedAt = null;
        nextClosedAt = null;
        if (cleanStr(b.reopenReason)) {
          nextResolutionNote = `[REOPENED by ${em}]: ${cleanStr(b.reopenReason)}`;
        }
      } else if (b.status && ALLOWED_STATUSES_V1219.has(cleanStr(b.status).toUpperCase())) {
        nextStatus = cleanStr(b.status).toUpperCase();
        if (nextStatus === 'RESOLVED') nextResolvedAt = nowIso;
      }

      let updatedTicket = null;
      let reopenedTasks = null;
      // v12.1.83c (Gate 205): reopen = REOPENED, or a RESOLVED / CLOSED ticket set back to OPEN / IN_PROGRESS.
      const reopening = nextStatus === 'REOPENED'
        || (['RESOLVED', 'CLOSED'].includes(cleanStr(existing.status).toUpperCase()) && ['OPEN', 'IN_PROGRESS'].includes(nextStatus));
      if (pool && typeof pool.query === 'function') {
        const writeTicket = (db) => db.query(
          `UPDATE samyak_v1219_tickets
              SET status = $2,
                  urgency = $3,
                  sla_due_at = $4,
                  resolution_note = $5,
                  resolution_photo_url = $6,
                  resolved_at = $7,
                  closed_at = $8,
                  updated_at = NOW()
            WHERE ticket_id = $1
            RETURNING *`,
          [ticketId, nextStatus, nextUrgency, nextSlaDueAt, nextResolutionNote, nextResolutionPhoto, nextResolvedAt, nextClosedAt]
        );
        if (reopening) {
          // Ticket + linked tasks in one transaction: both reopen or neither does.
          const client = typeof pool.connect === 'function' ? await pool.connect() : null;
          const db = client || pool;
          try {
            if (client) await db.query('BEGIN');
            const upd = await writeTicket(db);
            updatedTicket = formatTicketRowV1219(upd.rows[0]);
            reopenedTasks = await reopenLinkedTasksForTicketV12183c(db, { ticketId, linkedTaskId: existing.linkedTaskId, reopenedBy: em });
            if (client) await db.query('COMMIT');
          } catch (txErr) {
            if (client) await db.query('ROLLBACK').catch(() => {});
            throw txErr;
          } finally {
            if (client && typeof client.release === 'function') client.release();
          }
        } else {
          const upd = await writeTicket(pool);
          updatedTicket = formatTicketRowV1219(upd.rows[0]);
        }
      } else {
        const cur = MEM_TICKETS_V1219.get(ticketId);
        cur.status = nextStatus;
        cur.urgency = nextUrgency;
        cur.slaDueAt = nextSlaDueAt;
        cur.resolutionNote = nextResolutionNote;
        cur.resolutionPhotoUrl = nextResolutionPhoto;
        cur.resolvedAt = nextResolvedAt;
        cur.closedAt = nextClosedAt;
        cur.updatedAt = nowIso;
        updatedTicket = formatTicketRowV1219(cur);
      }

      // 2-Way Sync: Ticket -> Linked Task
      const syncedTask = await syncTicketUpdateToTaskV1219({ pool, samyakV1213, ticket: updatedTicket });

      return res.status(200).json({
        ok: true,
        ticket: updatedTicket,
        syncedTask,
        reopenedTasks,
        storageEngine: 'POSTGRESQL_ONLY_ZERO_SHEETS',
        message: `Ticket ${ticketId} updated to ${updatedTicket.status}.`
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // -------------------------------------------------------------------------
  // 6. Public Website Issue Intake Bridge (`POST /api/v1219/public/website-issue`)
  //    Protected by X-Samyak-Origin-Key Website Bridge allowlist + IP rate limit + honeypot
  // -------------------------------------------------------------------------
  app.post('/api/v1219/public/website-issue', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const env = getEnv() || {};
    const providedKey = cleanStr(req.headers && (req.headers['x-samyak-origin-key'] || req.headers['X-Samyak-Origin-Key']));
    const cfSecret = cleanStr(env.CF_ORIGIN_SECRET);
    const bridgeSecret = cleanStr(env.WEBSITE_BRIDGE_ORIGIN_KEY);
    const fallbackTestKey = cleanStr(deps.expectedOriginKey || '');

    const validSecrets = [cfSecret, bridgeSecret, fallbackTestKey].filter(Boolean);
    const isOriginKeyValid = validSecrets.length > 0
      ? Boolean(providedKey && validSecrets.some((sec) => timingSafeStrEq(providedKey, sec)))
      : false;

    if (!providedKey || !isOriginKeyValid) {
      return res.status(403).json({
        ok: false,
        code: 'WEBSITE_BRIDGE_ORIGIN_KEY_403',
        error: 'Forbidden: Valid X-Samyak-Origin-Key header is required for Public Website Issue Bridge.'
      });
    }

    // Per-IP Rate Limit (max 20 reports per 15 min)
    const ip = cleanStr((req.headers && req.headers['x-forwarded-for']) || req.ip || 'unknown').split(',')[0].trim();
    const nowMs = Date.now();
    const bucket = PUBLIC_RATE_LIMIT_MAP_V1219.get(ip) || { count: 0, windowStartMs: nowMs };
    if (nowMs - bucket.windowStartMs > 15 * 60 * 1000) {
      bucket.count = 0;
      bucket.windowStartMs = nowMs;
    }
    bucket.count += 1;
    PUBLIC_RATE_LIMIT_MAP_V1219.set(ip, bucket);
    if (bucket.count > 20) {
      return res.status(429).json({
        ok: false,
        code: 'PUBLIC_ISSUE_RATE_LIMITED',
        error: 'Too many issue submissions from this IP. Please try again in 15 minutes.'
      });
    }

    const b = req.body || {};

    // Honeypot anti-bot trap (silent clean drop without writing to DB)
    if (cleanStr(b.website_hp || b.company_fax || b.hp_field)) {
      return res.status(200).json({ ok: true, ticketId: 'TKT-2026-0000', accepted: true });
    }

    const rawSurface = cleanLow(b.source_surface || b.sourceSurface || 'samyakinfotech.com');
    const safeSurface = ['samyakinfotech.com', 'jobs.samyakinfotech.com', 'placements.samyakinfotech.com'].includes(rawSurface)
      ? rawSurface
      : 'samyakinfotech.com';

    // Support non-destructive dryRun for live health verification without leaving test rows
    if (b.dryRun === true || cleanLow(b.dryRun) === 'true' || cleanLow(req.query && req.query.dryRun) === '1') {
      const routing = resolveCategoryRoutingV1219('website_portal');
      return res.status(200).json({
        ok: true,
        dryRun: true,
        ticketId: 'TKT-2026-DRY1',
        sourceSurface: safeSurface,
        pageUrl: cleanStr(b.page_url || b.pageUrl || `https://${safeSurface}/`),
        category: 'website_portal',
        assignedToEmails: routing.assignedToEmails,
        assignedToRoles: routing.assignedToRoles,
        storageEngine: 'POSTGRESQL_ONLY_ZERO_SHEETS',
        googleSheetsMirror: false
      });
    }

    try {
      const created = await createTicketWithLinkedTaskV1219({
        pool: getPool(),
        samyakV1213,
        input: {
          sourceSurface: safeSurface,
          pageUrl: cleanStr(b.page_url || b.pageUrl || `https://${safeSurface}/`),
          category: 'website_portal', // Always auto-routed to Afroz + CMD!
          urgency: b.urgency || 'normal_48h',
          branch: cleanStr(b.branch || safeSurface),
          title: cleanStr(b.title || 'Website Issue Reported'),
          description: cleanStr(b.description || ''),
          photoUrl: cleanStr(b.photo_url || b.photoUrl || ''),
          reporterName: cleanStr(b.reporter_name || b.reporterName || 'Website Visitor'),
          reporterEmail: cleanLow(b.reporter_email || b.reporterEmail || ''),
          reporterPhone: cleanStr(b.reporter_phone || b.reporterPhone || '')
        }
      });
      return res.status(200).json({
        ok: true,
        ticketId: created.ticket.ticketId,
        linkedTaskId: created.ticket.linkedTaskId,
        sourceSurface: created.ticket.sourceSurface,
        pageUrl: created.ticket.pageUrl,
        category: 'website_portal',
        assignedToEmails: created.ticket.assignedToEmails,
        assignedToRoles: created.ticket.assignedToRoles,
        storageEngine: 'POSTGRESQL_ONLY_ZERO_SHEETS',
        googleSheetsMirror: false
      });
    } catch (err) {
      return res.status(err.statusCode || 500).json({ ok: false, code: err.code || 'PUBLIC_ISSUE_ERR', error: err.message });
    }
  });
}

module.exports = {
  CATEGORY_ROUTING_V1219,
  URGENCY_META_V1219,
  CMD_EMAIL_V1219,
  ADMIN_EMAILS_V1219,
  ZAHID_EMAIL_V1219,
  ANKIT_EMAILS_V1219,
  AFROZ_EMAILS_V1219,
  resolveCategoryRoutingV1219,
  resolveUrgencyMetaV1219,
  computeSlaDueAtV1219,
  computeSlaStateV1219,
  ensureV1219TicketsTable,
  createTicketWithLinkedTaskV1219,
  syncTaskUpdateToTicketV1219,
  syncTicketUpdateToTaskV1219,
  reopenLinkedTasksForTicketV12183c,
  mountV1219HelpdeskTicketingRoutes
};
