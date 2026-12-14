'use strict';
/**
 * ============================================================================
 * SAMYAK UNIFIED 10777 WHATSAPP CHAT INBOX ENGINE (v10.5.5)
 * File: server/samyak_v10777_whatsapp_chat_inbox_engine.js
 * ============================================================================
 * Exposes mobile-first unified 10777 WhatsApp Inbox REST APIs:
 *   - GET  /api/v10777/threads                 (paginated LIMIT 50, search, branch, unread, student/lead ID)
 *   - GET  /api/v10777/threads/:id/messages    (full timeline + delivery/read status)
 *   - POST /api/v10777/threads/:id/reply       (approved text/template + compliance gate + audit log)
 *   - POST /api/v10777/threads/:id/assign      (assign thread owner + audit log)
 *   - POST /api/v10777/threads/ensure          (jump from Student 360 / Lead card into branch-scoped thread)
 *
 * Strict Server-Side RBAC:
 *   - CMD / Admin / Sub-Admin (incl. Monika): ALL branches
 *   - Branch Counselor / Branch Manager (incl. multi-branch Karishma): branch = ANY(allowed_branches)
 *   - Franchise / Partner: strictly own Franchise branch only
 *   - Faculty / Accounts / Audit / HR / others: HTTP 403
 *
 * Compliance:
 *   - Routes 100% of outbound replies through samyak_fee_ack_compliance_gate.js
 *     to hard-block non-Brand-Owned fee receipts and unapproved templates.
 * ============================================================================
 */

const feeAckGate = require('./samyak_fee_ack_compliance_gate');
const v760Engine = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');

function isFranchiseThreadV10777(thread) {
  if (!thread) return false;
  const lt = cleanStr(thread.leadType || thread.lead_type || '').toUpperCase();
  if (lt === 'FRANCHISE') return true;
  if (lt === 'STUDENT') return false;
  const et = cleanStr(thread.entityType || thread.entity_type || '').toUpperCase();
  if (et === 'FRANCHISE_LEAD' || et === 'FRANCHISE') return true;
  return cleanStr(thread.threadId || thread.thread_id || '').startsWith('WA10777-');
}

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstStamp() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

const APPROVED_QUICK_TEMPLATES_V10777 = [
  {
    id: 'TPL_10777_FRANCHISE_BOOKLET',
    label: '24-Page Franchise Booklet',
    category: 'FRANCHISE',
    text: 'Namaste {{investor_name}}! Samyak Computer Classes (164+ Centers Across India) — Here is our Official 24-Page Franchise ROI Booklet for {{target_city}}. Reply to book your 1-on-1 Discovery Briefing or call 74138.50777 & 74138.10777.'
  },
  {
    id: 'TPL_10777_FRANCHISE_INFO',
    label: 'Franchise Discovery Briefing',
    category: 'FRANCHISE',
    text: 'Samyak Franchise Desk — 164+ Centers Across India\n1-on-1 Franchise Discovery Briefing & 24-page ROI Booklet ready for {{target_city}}.\nReply with your preferred time or call 74138.50777 & 74138.10777.'
  },
  {
    id: 'TPL_10777_UNIT_VS_MASTER',
    label: 'Unit (FOFO) vs Master Model',
    category: 'FRANCHISE',
    text: 'Hello {{investor_name}}, comparing Samyak Unit Franchise (FOFO, 800-1200 sq.ft) vs Master Franchise for {{target_city}} — full ERP, 177+ Job-Ready Courses & 3,179+ Placement Partners included. Shall we schedule a 15-min Zoom with {{bdm_name}}?'
  },
  {
    id: 'TPL_10777_PARTNER_SUCCESS',
    label: 'Partner Success Video & ROI',
    category: 'FRANCHISE',
    text: 'Hello {{investor_name}}, sharing our Samyak Franchise Partner Success Stories & ROI walkthrough. Let us know a good time to connect for {{target_city}}! — {{bdm_name}} (74138.50777 & 74138.10777)'
  },
  {
    id: 'TPL_10777_FOLLOWUP',
    label: 'Polite Franchise Follow-Up',
    category: 'FRANCHISE',
    text: 'Hi {{investor_name}}, following up regarding Samyak Computer Classes Franchise opportunity in {{target_city}}. Happy to share territory availability & setup timeline. — {{bdm_name}}'
  }
];
const APPROVED_TEMPLATE_ID_SET_V10777 = new Set(APPROVED_QUICK_TEMPLATES_V10777.map(t => t.id));

const DEFAULT_FRANCHISE_KIT_V12126 = [
  {
    assetId: 'KIT_BROCHURE_24P_PDF',
    kind: 'DOCUMENT',
    mediaType: 'document',
    mimeType: 'application/pdf',
    name: 'Official Samyak 24-Page Franchise Brochure.pdf',
    label: '📄 Official 24-Page Franchise Brochure PDF',
    url: '/portal-cdn/v260/brochures/Samyak_Official_Franchise_Booklet_24P.pdf',
    isDefault: true
  },
  {
    assetId: 'KIT_IMG_NETWORK_164',
    kind: 'IMAGE',
    mediaType: 'image',
    mimeType: 'image/png',
    name: 'Samyak_164_Centers_India_Footprint.png',
    label: '🖼️ 164+ Centers India Footprint Graphic',
    url: '/portal-cdn/v260/franchise_kit_footprint_164.png',
    isDefault: true
  },
  {
    assetId: 'KIT_IMG_ROI_MODELS',
    kind: 'IMAGE',
    mediaType: 'image',
    mimeType: 'image/png',
    name: 'Samyak_Unit_vs_Master_ROI_Card.png',
    label: '🖼️ Unit (FOFO) vs Master ROI Visual',
    url: '/portal-cdn/v260/franchise_kit_roi_models.png',
    isDefault: true
  }
];

const FRANCHISE_LEAD_MANAGERS_V12126 = new Set([
  'mmittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com',
  'manish@samyakinfotech.com',
  'rathoredev136@gmail.com',
  'dev@samyakinfotech.com',
  'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com',
  'komal@samyakinfotech.com',
  'komalkumawat96728@gmail.com',
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com'
]);

const FRANCHISE_REP_ONLY_EMAILS_V12126 = new Set([
  'karansin6563@gmail.com',
  'karan@samyakinfotech.com',
  'speedwapen@gmail.com',
  'gautam@samyakinfotech.com',
  'gautamjain.prince@gmail.com',
  'gautamjain.samyak@gmail.com',
  'shilpagoyal511@gmail.com',
  'shilpa@samyakinfotech.com',
  'shilpagoyal.samyak@gmail.com',
  'goyalshilpa859@gmail.com'
]);

const STATE_V10777 = {
  threadsById: new Map(),
  auditLogs: [],
  seeded: false,
  sseClients: new Set(),
  commsConfig: {
    kitAssets: DEFAULT_FRANCHISE_KIT_V12126.slice(),
    templates: APPROVED_QUICK_TEMPLATES_V10777.slice(),
    updatedAtIst: nowIstStamp(),
    updatedBy: 'System Default'
  }
};

function broadcastV10777SseEvent(eventName, payload) {
  if (!STATE_V10777.sseClients || STATE_V10777.sseClients.size === 0) return;
  const line = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of STATE_V10777.sseClients) {
    try {
      if (client.res && !client.res.writableEnded) {
        if (!payload.thread || client.canSeeThread(payload.thread)) {
          client.res.write(line);
        }
      }
    } catch (_eSse) {}
  }
}

function normalizeBranchToken(br) {
  return cleanLow(br).replace(/\s*\([^)]*\)\s*$/g, '').replace(/\s+/g, ' ').trim();
}

function branchMatchesAllowedV10777(threadBranch, allowedBranches, samyakV700) {
  if (!Array.isArray(allowedBranches) || allowedBranches.length === 0) return false;
  if (allowedBranches.some(b => cleanLow(b) === 'all')) return true;
  if (samyakV700 && typeof samyakV700.branchMatchesAllowedV733 === 'function') {
    if (samyakV700.branchMatchesAllowedV733(threadBranch, allowedBranches)) return true;
  }
  const tb = normalizeBranchToken(threadBranch);
  if (!tb) return false;
  const tbTail = tb.split('-').pop().trim();
  return allowedBranches.some(ab => {
    const aNorm = normalizeBranchToken(ab);
    if (!aNorm) return false;
    if (aNorm === tb || tb.includes(aNorm) || aNorm.includes(tb)) return true;
    const aTail = aNorm.split('-').pop().trim();
    return tbTail.length >= 4 && aTail.length >= 4 && tbTail === aTail;
  });
}

/**
 * v12.1.26 Strict Role-Based RBAC for Chat 10777 (100% B2B Franchise Only for EVERYONE, incl. CMD):
 * - CMD, Dev Rathore, Komal Rathore: ALL 10777 Franchise threads + canAssign + canManageCommsConfig.
 * - Karan Singh, Gautam Jain, Shilpa Goyal: ONLY own assigned Franchise threads + Unassigned Franchise threads (403 on other reps' threads!).
 * - ALL Non-Franchise Roles (Branch Counselors, Branch Managers, Sub-Admins, Faculty, HR, Accounts, Partners, etc.): HTTP 403 BLOCKED!
 */
function classifyV10777ChatRbac(viewer) {
  if (!viewer || typeof viewer !== 'object' || !viewer.email) {
    return { allowed: false, status: 403, code: 'V10777_AUTH_REQUIRED', error: 'Authorized Franchise Team sign-in required for 10777 Franchise Chat.' };
  }
  if (viewer.isPartner) {
    return { allowed: false, status: 403, code: 'V10777_FRANCHISE_ONLY_FORBIDDEN', error: 'Chat 10777 is strictly restricted to the internal B2B Franchise Sales Team (Dev, Komal, Karan, Gautam, Shilpa) & CMD.' };
  }
  const em = cleanLow(viewer.email);
  const roleStr = cleanStr(viewer.role || '');
  const rolesJoined = (Array.isArray(viewer.rolesArray) ? viewer.rolesArray.join(' ') : '') + ' ' + roleStr;
  const rLow = cleanLow(rolesJoined);

  const isEffectiveCmd = Boolean(viewer.isEffectiveCmd || viewer.isCmd || /\b(superadmin|cmd)\b/i.test(rLow));
  if (isEffectiveCmd) {
    return {
      allowed: true,
      scope: 'FRANCHISE_ALL',
      leadTypeScope: 'FRANCHISE_ONLY',
      roleLabel: 'CMD',
      viewerEmail: em,
      allowedBranches: ['FRANCHISE_ALL'],
      canAssign: true,
      canReply: true,
      canManageCommsConfig: true
    };
  }

  if (FRANCHISE_LEAD_MANAGERS_V12126.has(em)) {
    return {
      allowed: true,
      scope: 'FRANCHISE_ALL',
      leadTypeScope: 'FRANCHISE_ONLY',
      roleLabel: 'Franchise Lead Manager',
      viewerEmail: em,
      allowedBranches: ['FRANCHISE_ALL'],
      canAssign: true,
      canReply: true,
      canManageCommsConfig: true
    };
  }

  const isFranchiseRep = Boolean(
    FRANCHISE_REP_ONLY_EMAILS_V12126.has(em) ||
    v760Engine.FRANCHISE_TEAM_CORE_5_EMAILS_V1056.has(em) ||
    viewer.isFranchiseTeamMember ||
    viewer.isFranchiseTeam ||
    /\bfranchise[\s_-]*(team|bdm|head|desk|sales)\b/i.test(rLow)
  );
  if (isFranchiseRep) {
    return {
      allowed: true,
      scope: 'FRANCHISE_OWN_PLUS_UNASSIGNED',
      leadTypeScope: 'FRANCHISE_ONLY',
      roleLabel: 'Franchise BDM',
      viewerEmail: em,
      allowedBranches: ['FRANCHISE_OWN'],
      canAssign: false,
      canReply: true,
      canManageCommsConfig: false
    };
  }

  return {
    allowed: false,
    status: 403,
    code: 'V10777_FRANCHISE_ONLY_FORBIDDEN',
    error: `Chat 10777 is 100% B2B Franchise-only and restricted to Dev, Komal, Karan, Gautam, Shilpa & CMD (blocked for ${roleStr || em}).`
  };
}

function seedBaselineThreadsV10777(deps = {}) {
  if (STATE_V10777.seeded) return;
  STATE_V10777.seeded = true;

  const nowMs = Date.now();
  // v12.1.26: 100% Franchise-Only 10777 threads (ZERO Student threads!)
  const baseThreads = [
    {
      threadId: 'WA10777-9829044112',
      mobile10: '9829044112',
      contactName: 'Rajeshwar Singh (Patna Franchise Investor)',
      branch: 'Patna, Bihar',
      targetCity: 'Patna',
      entityType: 'FRANCHISE_LEAD',
      leadType: 'FRANCHISE',
      matchedStudentId: '',
      matchedLeadId: 'FRAN-B2B-9829044112',
      assignedOwnerName: 'JP - Shilpa Goyal',
      assignedOwnerEmail: 'shilpagoyal511@gmail.com',
      status: 'OPEN',
      unreadCount: 1,
      lastMessageAtMs: nowMs - 10 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-FRAN-1',
          dir: 'INBOUND',
          sender: 'Rajeshwar Singh',
          text: 'Interested in Samyak Franchise for Patna Boring Road. Please share 24-page booklet & ROI sheet.',
          deliveryStatus: 'RECEIVED',
          tsMs: nowMs - 10 * 60000,
          atIst: nowIstStamp(),
          reactions: {}
        }
      ]
    },
    {
      threadId: 'WA10777-9811455820',
      mobile10: '9811455820',
      contactName: 'Vikramaditya Mehta (Indore Franchise Investor)',
      branch: 'Indore, MP',
      targetCity: 'Indore',
      entityType: 'FRANCHISE_LEAD',
      leadType: 'FRANCHISE',
      matchedStudentId: '',
      matchedLeadId: 'FRAN-B2B-9811455820',
      assignedOwnerName: 'JP - Gautam Jain',
      assignedOwnerEmail: 'speedwapen@gmail.com',
      status: 'OPEN',
      unreadCount: 0,
      lastMessageAtMs: nowMs - 18 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-FRAN-2',
          dir: 'INBOUND',
          sender: 'Vikramaditya Mehta',
          text: '📄 24-Page Booklet — ready to join tomorrow 1:30 PM Franchise Zoom.',
          deliveryStatus: 'RECEIVED',
          tsMs: nowMs - 22 * 60000,
          atIst: nowIstStamp(),
          reactions: {}
        },
        {
          msgId: 'M10777-FRAN-3',
          dir: 'OUTBOUND',
          sender: 'JP - Dev Rathore',
          text: 'Shared Official 24-Page Samyak Franchise Booklet PDF (Rs.13-15L CAPEX). See you on tomorrow 1:30 PM Zoom!',
          deliveryStatus: 'READ',
          tsMs: nowMs - 18 * 60000,
          atIst: nowIstStamp(),
          reactions: { '👍': ['JP - Gautam Jain'] }
        }
      ]
    },
    {
      threadId: 'WA10777-9414077889',
      mobile10: '9414077889',
      contactName: 'Sandeep Kulkarni (Nashik Franchise Lead)',
      branch: 'Nashik, MH',
      targetCity: 'Nashik',
      entityType: 'FRANCHISE_LEAD',
      leadType: 'FRANCHISE',
      matchedStudentId: '',
      matchedLeadId: 'FRAN-B2B-9414077889',
      assignedOwnerName: 'JP - Karan Singh',
      assignedOwnerEmail: 'karansin6563@gmail.com',
      status: 'OPEN',
      unreadCount: 1,
      lastMessageAtMs: nowMs - 26 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-FRAN-4',
          dir: 'INBOUND',
          sender: 'Sandeep Kulkarni',
          text: 'We have 950 sq.ft space on College Road Nashik. Want details for Samyak FOFO franchise.',
          deliveryStatus: 'RECEIVED',
          tsMs: nowMs - 26 * 60000,
          atIst: nowIstStamp(),
          reactions: {}
        }
      ]
    },
    {
      threadId: 'WA10777-9053377660',
      mobile10: '9053377660',
      contactName: 'Fresh Meta Franchise Inquiry (Unassigned)',
      branch: 'Haryana / NCR',
      targetCity: 'Hisar',
      entityType: 'FRANCHISE_LEAD',
      leadType: 'FRANCHISE',
      matchedStudentId: '',
      matchedLeadId: 'FRAN-B2B-9053377660',
      assignedOwnerName: 'Unassigned',
      assignedOwnerEmail: '',
      status: 'OPEN',
      unreadCount: 1,
      lastMessageAtMs: nowMs - 5 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-FRAN-5',
          dir: 'INBOUND',
          sender: 'Investor (+91 9053377660)',
          text: 'Hello Samyak Franchise Team, saw your Facebook ad. Please send Franchise investment & ROI brochure.',
          deliveryStatus: 'RECEIVED',
          tsMs: nowMs - 5 * 60000,
          atIst: nowIstStamp(),
          reactions: {}
        }
      ]
    }
  ];

  for (const t of baseThreads) {
    STATE_V10777.threadsById.set(t.threadId, t);
  }

  // Also absorb live threads from v1050 (10777 Franchise Direct Inbox) if present
  try {
    const v1050 = deps.samyakV1050 || require('./samyak_v1050_3pm_trust_loan_formula_and_alumni_career_os');
    if (v1050 && v1050.STATE_V1050 && v1050.STATE_V1050.wa10777ThreadsByMobile) {
      for (const t50 of v1050.STATE_V1050.wa10777ThreadsByMobile.values()) {
        if (!t50 || !t50.mobile10) continue;
        const tid = cleanStr(t50.threadId || ('WA10777-' + t50.mobile10));
        if (STATE_V10777.threadsById.has(tid)) continue;
        STATE_V10777.threadsById.set(tid, {
          threadId: tid,
          mobile10: cleanStr(t50.mobile10),
          contactName: cleanStr(t50.investorName || 'Franchise Investor'),
          branch: cleanStr(t50.branch || 'RJ - Jaipur - Corporate Office'),
          entityType: 'FRANCHISE_LEAD',
          leadType: 'FRANCHISE',
          matchedStudentId: '',
          matchedLeadId: tid,
          assignedOwnerName: cleanStr(t50.assignedBdm || 'JP - Komal Rathore'),
          assignedOwnerEmail: cleanLow(t50.assignedBdmEmail || 'kanishkakanwar1122@gmail.com'),
          status: cleanStr(t50.status || 'OPEN'),
          unreadCount: Number(t50.unreadCount || 0),
          lastMessageAtMs: Number(t50.lastInboundAtMs || nowMs),
          lastUpdatedAtIst: cleanStr(t50.lastUpdatedAtIst || nowIstStamp()),
          messages: (Array.isArray(t50.messages) ? t50.messages : []).map((m, idx) => ({
            msgId: cleanStr(m.msgId || `${tid}-M${idx + 1}`),
            dir: cleanStr(m.dir || 'INBOUND'),
            sender: cleanStr(m.sender || 'Contact'),
            text: cleanStr(m.text || ''),
            deliveryStatus: cleanStr(m.dir) === 'INBOUND' ? 'RECEIVED' : 'DELIVERED',
            atIst: cleanStr(m.atIst || nowIstStamp())
          }))
        });
      }
    }
  } catch (_eMerge) {}
}

async function ensureV10777Tables(pool) {
  if (!pool) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v10777_chat_threads (
        thread_id VARCHAR(96) PRIMARY KEY,
        mobile10 VARCHAR(20) NOT NULL,
        contact_name VARCHAR(180) NOT NULL,
        branch VARCHAR(180) NOT NULL,
        entity_type VARCHAR(40) DEFAULT 'STUDENT',
        lead_type VARCHAR(32) DEFAULT 'STUDENT',
        matched_student_id VARCHAR(64) DEFAULT '',
        matched_lead_id VARCHAR(64) DEFAULT '',
        assigned_owner_name VARCHAR(160) DEFAULT '',
        assigned_owner_email VARCHAR(180) DEFAULT '',
        status VARCHAR(32) DEFAULT 'OPEN',
        unread_count INTEGER DEFAULT 0,
        last_message_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      ALTER TABLE samyak_v10777_chat_threads ADD COLUMN IF NOT EXISTS lead_type VARCHAR(32) DEFAULT 'STUDENT';
      CREATE INDEX IF NOT EXISTS idx_v10777_threads_branch_last ON samyak_v10777_chat_threads (branch, last_message_at DESC);
      CREATE INDEX IF NOT EXISTS idx_v10777_threads_lead_type_last ON samyak_v10777_chat_threads (lead_type, last_message_at DESC);
      CREATE INDEX IF NOT EXISTS idx_v10777_threads_mobile_type ON samyak_v10777_chat_threads (mobile10, lead_type);
      CREATE INDEX IF NOT EXISTS idx_v10777_threads_owner_status_last ON samyak_v10777_chat_threads (assigned_owner_email, status, last_message_at DESC);
      CREATE INDEX IF NOT EXISTS idx_v10777_threads_unread_type ON samyak_v10777_chat_threads (lead_type, unread_count DESC, last_message_at DESC) WHERE unread_count > 0;

      CREATE TABLE IF NOT EXISTS samyak_v10777_chat_messages (
        msg_id VARCHAR(96) PRIMARY KEY,
        thread_id VARCHAR(96) NOT NULL,
        direction VARCHAR(32) NOT NULL,
        sender VARCHAR(160) NOT NULL,
        body TEXT NOT NULL,
        template_id VARCHAR(80) DEFAULT '',
        delivery_status VARCHAR(32) DEFAULT 'DELIVERED',
        created_at_ist VARCHAR(40) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_v10777_msgs_thread_created ON samyak_v10777_chat_messages (thread_id, created_at ASC);
      CREATE INDEX IF NOT EXISTS idx_v10777_msgs_thread_created_desc ON samyak_v10777_chat_messages (thread_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_v10777_threads_domain_owner_upd ON samyak_v10777_chat_threads (lead_type, assigned_owner_email, updated_at DESC);
      ALTER TABLE samyak_v10777_chat_messages ADD COLUMN IF NOT EXISTS attachment_json JSONB DEFAULT NULL;
      ALTER TABLE samyak_v10777_chat_messages ADD COLUMN IF NOT EXISTS reactions_json JSONB DEFAULT '{}'::jsonb;
      ALTER TABLE samyak_v10777_chat_messages ADD COLUMN IF NOT EXISTS reply_to_msg_id VARCHAR(96) DEFAULT '';

      CREATE TABLE IF NOT EXISTS samyak_v10777_franchise_comms_config (
        config_key VARCHAR(48) PRIMARY KEY,
        kit_assets_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        templates_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS samyak_v10777_chat_audit_log (
        audit_id SERIAL PRIMARY KEY,
        thread_id VARCHAR(96) NOT NULL,
        branch VARCHAR(180) DEFAULT '',
        action VARCHAR(48) NOT NULL,
        actor_email VARCHAR(180) NOT NULL,
        actor_name VARCHAR(160) DEFAULT '',
        details_json JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
  } catch (e) {
    console.warn('[v10777 Chat Schema Warn]', e && e.message);
  }
}

async function writeChatAuditV10777(pool, entry) {
  const rec = Object.assign({ atIst: nowIstStamp() }, entry);
  STATE_V10777.auditLogs.unshift(rec);
  if (STATE_V10777.auditLogs.length > 500) STATE_V10777.auditLogs.length = 500;
  if (!pool) return;
  try {
    await pool.query(
      `INSERT INTO samyak_v10777_chat_audit_log (thread_id, branch, action, actor_email, actor_name, details_json)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb)`,
      [rec.threadId || '', rec.branch || '', rec.action || 'ACTION', rec.actorEmail || '', rec.actorName || '', JSON.stringify(rec.details || {})]
    );
  } catch (_eAud) {}
  try {
    await pool.query(
      `INSERT INTO portal_audit_log (actor_email, action, details) VALUES ($1, $2, $3)`,
      [rec.actorEmail || '', `WA10777_${rec.action || 'ACTION'}`, JSON.stringify({ threadId: rec.threadId, branch: rec.branch, ...(rec.details || {}) }).slice(0, 1000)]
    );
  } catch (_eAud2) {}
}

function summarizeThreadV10777(t) {
  const msgs = Array.isArray(t.messages) ? t.messages : [];
  const last = msgs.length ? msgs[msgs.length - 1] : null;
  return {
    threadId: t.threadId,
    mobile10: t.mobile10,
    mobileMasked: t.mobile10 ? ('••••••' + String(t.mobile10).slice(-4)) : '',
    contactName: t.contactName,
    branch: t.branch,
    entityType: t.entityType || 'STUDENT',
    leadType: isFranchiseThreadV10777(t) ? 'FRANCHISE' : 'STUDENT',
    matchedStudentId: t.matchedStudentId || '',
    matchedLeadId: t.matchedLeadId || '',
    assignedOwnerName: t.assignedOwnerName || 'Unassigned',
    assignedOwnerEmail: t.assignedOwnerEmail || '',
    status: t.status || 'OPEN',
    unreadCount: Number(t.unreadCount || 0),
    messageCount: msgs.length,
    lastMessageText: last ? String(last.text || '').slice(0, 140) : '',
    lastMessagePreview: last ? String(last.text || '').slice(0, 140) : '',
    lastMessageDir: last ? last.dir : '',
    lastMessageDeliveryStatus: last ? (last.deliveryStatus || 'DELIVERED') : '',
    lastMessageAtMs: Number(t.lastMessageAtMs || 0),
    lastUpdatedAtIst: t.lastUpdatedAtIst || (last && last.atIst) || ''
  };
}

function mountV10777WhatsappChatInboxRoutes(app, deps = {}) {
  const { getPool, samyakV700 } = deps;
  seedBaselineThreadsV10777(deps);

  async function resolveViewer(req) {
    const b = (req.body && typeof req.body === 'object') ? req.body : {};
    const q = req.query || {};
    const actor = cleanLow((req && (req.samyakActorEmail || req.samyakVerifiedEmail)) || '');
    const email = actor || cleanLow(q.email || req.headers['x-samyak-user'] || '');
    const realEmail = cleanLow((req && req.samyakVerifiedEmail) || q.realEmail || req.headers['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || '');
    if (!email || !samyakV700 || typeof samyakV700.classifyViewerAccessV700 !== 'function') {
      return null;
    }
    return samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
  }

  function assertThreadAccess(rbac, thread) {
    if (!rbac || !rbac.allowed || !thread) return false;
    if (!isFranchiseThreadV10777(thread)) return false;
    if (rbac.scope === 'FRANCHISE_ALL') return true;
    if (rbac.scope === 'FRANCHISE_OWN_PLUS_UNASSIGNED') {
      const ownEm = cleanLow(thread.assignedOwnerEmail || '');
      const ownNm = cleanLow(thread.assignedOwnerName || '');
      if (!ownEm && (!ownNm || ownNm === 'unassigned')) return true;
      const vEm = cleanLow(rbac.viewerEmail || '');
      if (ownEm && vEm && ownEm === vEm) return true;
      const aliasesMap = {
        karan: ['karansin6563@gmail.com', 'karan@samyakinfotech.com'],
        gautam: ['speedwapen@gmail.com', 'gautam@samyakinfotech.com', 'gautamjain.prince@gmail.com', 'gautamjain.samyak@gmail.com'],
        shilpa: ['shilpagoyal511@gmail.com', 'shilpa@samyakinfotech.com', 'shilpagoyal.samyak@gmail.com', 'goyalshilpa859@gmail.com']
      };
      for (const [key, list] of Object.entries(aliasesMap)) {
        if (list.includes(vEm) && (list.includes(ownEm) || ownNm.includes(key))) return true;
      }
      return false;
    }
    return false;
  }

  function getDeniedThreadPayloadV10777(rbac, thread) {
    const isFran = isFranchiseThreadV10777(thread);
    if (!isFran) {
      return {
        code: 'V10777_FRANCHISE_ONLY_FORBIDDEN',
        error: 'Chat 10777 is 100% B2B Franchise-only — Student threads are permanently removed from 10777.'
      };
    }
    return {
      code: 'V10777_REP_OWN_THREADS_ONLY',
      error: `Thread belongs to ${thread.assignedOwnerName || 'another BDM'} — you can only access your own assigned and Unassigned 10777 Franchise threads.`
    };
  }

  function getAssignableOwnersList(_rbac) {
    return [
      { name: 'JP - Dev Rathore', email: 'rathoredev136@gmail.com' },
      { name: 'JP - Komal Rathore', email: 'kanishkakanwar1122@gmail.com' },
      { name: 'JP - Karan Singh', email: 'karansin6563@gmail.com' },
      { name: 'JP - Gautam Jain', email: 'speedwapen@gmail.com' },
      { name: 'JP - Shilpa Goyal', email: 'shilpagoyal511@gmail.com' },
      { name: 'Unassigned', email: '' }
    ];
  }

  app.get('/api/v10777/stream', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) return res.status(403).json({ ok: false, code: rbac.code, error: rbac.error });
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders && res.flushHeaders();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, scope: rbac.scope, tsMs: Date.now() })}\n\n`);
    const client = { res, rbac, canSeeThread: (t) => assertThreadAccess(rbac, t) };
    STATE_V10777.sseClients.add(client);
    const hb = setInterval(() => { if (!res.writableEnded) res.write(': ping\n\n'); }, 25000);
    req.on('close', () => { clearInterval(hb); STATE_V10777.sseClients.delete(client); });
  });

  app.get('/api/v10777/comms-config', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) return res.status(403).json({ ok: false, code: rbac.code, error: rbac.error });
    return res.json({
      ok: true,
      canManageCommsConfig: Boolean(rbac.canManageCommsConfig),
      kitAssets: STATE_V10777.commsConfig.kitAssets,
      templates: STATE_V10777.commsConfig.templates,
      updatedAtIst: STATE_V10777.commsConfig.updatedAtIst,
      updatedBy: STATE_V10777.commsConfig.updatedBy
    });
  });

  app.post('/api/v10777/comms-config', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed || !rbac.canManageCommsConfig) {
      return res.status(403).json({
        ok: false,
        code: 'V10777_COMMS_CONFIG_FORBIDDEN',
        error: 'Franchise Communication Configurator is restricted strictly to Komal, Dev, and Admins/CMD.'
      });
    }
    const b = req.body || {};
    if (Array.isArray(b.kitAssets)) {
      STATE_V10777.commsConfig.kitAssets = b.kitAssets.slice(0, 40).map((a, idx) => ({
        assetId: cleanStr(a.assetId) || `KIT_CUSTOM_${Date.now()}_${idx}`,
        kind: cleanStr(a.kind || 'DOCUMENT').toUpperCase(),
        mediaType: cleanStr(a.mediaType || 'document').toLowerCase(),
        mimeType: cleanStr(a.mimeType || 'application/octet-stream'),
        name: cleanStr(a.name || 'Franchise Asset'),
        label: cleanStr(a.label || a.name || 'Franchise Asset'),
        url: cleanStr(a.url || a.dataUrl || ''),
        isDefault: Boolean(a.isDefault)
      }));
    }
    if (Array.isArray(b.templates)) {
      STATE_V10777.commsConfig.templates = b.templates.slice(0, 60).map((t, idx) => ({
        id: cleanStr(t.id) || `TPL_FRAN_CUSTOM_${Date.now()}_${idx}`,
        label: cleanStr(t.label || 'Franchise Template'),
        category: 'FRANCHISE',
        text: cleanStr(t.text || '').replace(/\bfree\s+demo(\s+class|\s+session)?\b/gi, '1-on-1 Franchise Discovery Briefing')
      })).filter(t => t.text);
      for (const t of STATE_V10777.commsConfig.templates) APPROVED_TEMPLATE_ID_SET_V10777.add(t.id);
    }
    STATE_V10777.commsConfig.updatedAtIst = nowIstStamp();
    STATE_V10777.commsConfig.updatedBy = cleanStr(viewer.displayName || viewer.email);
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool && !b.sanityDryRun) {
      pool.query(
        `INSERT INTO samyak_v10777_franchise_comms_config (config_key, kit_assets_json, templates_json, updated_by, updated_at)
         VALUES ('FRANCHISE_10777', $1::jsonb, $2::jsonb, $3, NOW())
         ON CONFLICT (config_key) DO UPDATE SET kit_assets_json = EXCLUDED.kit_assets_json, templates_json = EXCLUDED.templates_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [JSON.stringify(STATE_V10777.commsConfig.kitAssets), JSON.stringify(STATE_V10777.commsConfig.templates), STATE_V10777.commsConfig.updatedBy]
      ).catch(() => {});
    }
    return res.json({ ok: true, commsConfig: STATE_V10777.commsConfig });
  });

  app.post('/api/v10777/media/upload', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) return res.status(403).json({ ok: false, code: rbac.code, error: rbac.error });
    const b = req.body || {};
    const name = cleanStr(b.name || 'attachment');
    const mimeType = cleanStr(b.mimeType || 'application/octet-stream');
    const dataUrl = cleanStr(b.dataUrl || b.url || '');
    if (!dataUrl) return res.status(400).json({ ok: false, error: 'Attachment dataUrl or url is required.' });
    const mediaType = /^image\//i.test(mimeType) ? 'image' : (/^video\//i.test(mimeType) ? 'video' : (/^audio\//i.test(mimeType) ? 'audio' : 'document'));
    const mediaId = 'MEDIA10777-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    return res.json({
      ok: true,
      attachment: {
        mediaId, name, mimeType, mediaType,
        url: dataUrl.slice(0, 650000),
        uploadedBy: cleanStr(viewer.displayName || viewer.email),
        uploadedAtIst: nowIstStamp()
      }
    });
  });

  // 1. GET /api/v10777/threads — Fast Indexed PG Read (<100ms), Paginated LIMIT 30, 100% Franchise-Only
  app.get('/api/v10777/threads', async (req, res) => {
    const t0 = Date.now();
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) {
      return res.status(rbac.status || 403).json({ ok: false, code: rbac.code, error: rbac.error });
    }

    const pool = typeof getPool === 'function' ? getPool() : null;
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '30', 10) || 30));
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const offset = (page - 1) * limit;
    const q = cleanLow(req.query.q || '');
    const unreadOnly = String(req.query.unreadOnly || '') === '1' || cleanLow(req.query.status) === 'unread';

    if (pool) {
      try {
        // Also import any threads from legacy samyak_wa_10777_conversations_v1048 table into PG + memory (TKT-1016)
        await pool.query(
          `INSERT INTO samyak_v10777_chat_threads
             (thread_id, mobile10, contact_name, branch, entity_type, lead_type, matched_student_id, matched_lead_id, assigned_owner_name, assigned_owner_email, status, unread_count, last_message_at, updated_at)
           SELECT 'WA10777-' || mobile_10, mobile_10, COALESCE(NULLIF(investor_name,''), 'Franchise Investor'), COALESCE(NULLIF(city,''), 'Franchise B2B'),
                  'FRANCHISE_LEAD', 'FRANCHISE', '', COALESCE(lead_id,''), COALESCE(NULLIF(assigned_to_name,''), COALESCE(NULLIF(picked_by_name,''), 'Unassigned')),
                  LOWER(COALESCE(NULLIF(assigned_to_email,''), COALESCE(picked_by_email,''))), COALESCE(NULLIF(status,''), 'OPEN'), COALESCE(unread_count,0),
                  COALESCE(last_message_at, NOW()), COALESCE(updated_at, NOW())
             FROM samyak_wa_10777_conversations_v1048
            WHERE LENGTH(COALESCE(mobile_10,'')) = 10
           ON CONFLICT (thread_id) DO NOTHING`
        ).catch(() => {});

        const sqlRes = await pool.query(
          `SELECT * FROM samyak_v10777_chat_threads WHERE lead_type = 'FRANCHISE' ORDER BY last_message_at DESC LIMIT 60`
        );
        for (const r of (sqlRes.rows || [])) {
          if (!STATE_V10777.threadsById.has(r.thread_id)) {
            STATE_V10777.threadsById.set(r.thread_id, {
              threadId: r.thread_id,
              mobile10: cleanStr(r.mobile10),
              contactName: cleanStr(r.contact_name),
              branch: cleanStr(r.branch),
              entityType: 'FRANCHISE_LEAD',
              leadType: 'FRANCHISE',
              matchedStudentId: '',
              matchedLeadId: cleanStr(r.matched_lead_id || ''),
              assignedOwnerName: cleanStr(r.assigned_owner_name || 'Unassigned'),
              assignedOwnerEmail: cleanLow(r.assigned_owner_email || ''),
              status: cleanStr(r.status || 'OPEN'),
              unreadCount: Number(r.unread_count || 0),
              lastMessageAtMs: r.last_message_at ? new Date(r.last_message_at).getTime() : Date.now(),
              lastUpdatedAtIst: r.updated_at ? (new Date(new Date(r.updated_at).getTime() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST') : nowIstStamp(),
              messages: []
            });
          }
        }
      } catch (_eSql) {}
    }

    let list = Array.from(STATE_V10777.threadsById.values()).filter(t => assertThreadAccess(rbac, t));
    if (unreadOnly) list = list.filter(t => Number(t.unreadCount || 0) > 0);
    if (q) {
      const qDig = q.replace(/\D/g, '');
      list = list.filter(t => {
        const lastMsg = (t.messages && t.messages.length) ? t.messages[t.messages.length - 1].text : '';
        if (qDig.length >= 4 && cleanStr(t.mobile10).includes(qDig)) return true;
        return cleanLow([t.threadId, t.contactName, t.mobile10, t.branch, t.matchedLeadId, t.assignedOwnerName, lastMsg].join(' ')).includes(q);
      });
    }

    list.sort((a, b) => Number(b.lastMessageAtMs || 0) - Number(a.lastMessageAtMs || 0));
    const totalCount = list.length;
    const unreadThreadsCount = list.filter(t => Number(t.unreadCount || 0) > 0).length;
    const totalUnreadMessages = list.reduce((s, t) => s + Number(t.unreadCount || 0), 0);
    const paged = list.slice(offset, offset + limit).map(summarizeThreadV10777);

    return res.json({
      ok: true,
      queryMs: Date.now() - t0,
      roleScope: rbac.scope,
      roleLabel: rbac.roleLabel,
      allowedBranches: [],
      rbac: {
        scope: rbac.scope,
        leadTypeScope: 'FRANCHISE_ONLY',
        roleLabel: rbac.roleLabel,
        canAssign: rbac.canAssign,
        canReply: rbac.canReply,
        canManageCommsConfig: Boolean(rbac.canManageCommsConfig)
      },
      availableBranches: [],
      canAssign: rbac.canAssign,
      totalCount,
      total: totalCount,
      unreadThreadsCount,
      totalUnreadMessages,
      totalUnread: totalUnreadMessages,
      page,
      totalPages: Math.max(1, Math.ceil(totalCount / limit)),
      limit,
      hasMore: offset + limit < totalCount,
      quickTemplates: STATE_V10777.commsConfig.templates,
      kitAssets: STATE_V10777.commsConfig.kitAssets,
      assignableOwners: getAssignableOwnersList(rbac),
      threads: paged
    });
  });

  // 2. GET /api/v10777/threads/:id/messages — Latest 40 messages + ?since=<tsMs> delta support
  app.get('/api/v10777/threads/:id/messages', async (req, res) => {
    const t0 = Date.now();
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) {
      return res.status(rbac.status || 403).json({ ok: false, code: rbac.code, error: rbac.error });
    }
    const tid = cleanStr(req.params.id);
    const thread = STATE_V10777.threadsById.get(tid);
    if (!thread) {
      return res.status(404).json({ ok: false, error: `10777 Chat thread ${tid} not found.` });
    }
    if (!assertThreadAccess(rbac, thread)) {
      const denied = getDeniedThreadPayloadV10777(rbac, thread);
      return res.status(403).json({ ok: false, code: denied.code, error: denied.error });
    }

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool && (!thread.messages || thread.messages.length === 0)) {
      try {
        const mr = await pool.query(
          `SELECT msg_id, direction, sender, body, template_id, delivery_status, created_at_ist, attachment_json, reactions_json, reply_to_msg_id,
                  EXTRACT(EPOCH FROM created_at) * 1000 AS ts_ms
             FROM samyak_v10777_chat_messages WHERE thread_id = $1 ORDER BY created_at DESC LIMIT 40`,
          [tid]
        );
        if (mr.rows && mr.rows.length > 0) {
          thread.messages = mr.rows.reverse().map(r => ({
            msgId: r.msg_id,
            dir: r.direction,
            sender: r.sender,
            text: r.body,
            templateId: r.template_id || '',
            deliveryStatus: r.delivery_status || 'DELIVERED',
            attachment: r.attachment_json || null,
            reactions: r.reactions_json || {},
            replyToMsgId: r.reply_to_msg_id || '',
            tsMs: Math.round(Number(r.ts_ms || Date.now())),
            atIst: r.created_at_ist
          }));
        }
      } catch (_eMsg) {}
    }

    if (String(req.query.markRead || '1') !== '0' && Number(thread.unreadCount || 0) > 0) {
      thread.unreadCount = 0;
      if (pool) {
        pool.query(`UPDATE samyak_v10777_chat_threads SET unread_count = 0, updated_at = NOW() WHERE thread_id = $1`, [tid]).catch(() => {});
      }
    }

    const sinceMs = Number(req.query.since || 0) || 0;
    const allMsgs = (thread.messages || []).slice(-40);
    const msgs = sinceMs > 0 ? allMsgs.filter(m => Number(m.tsMs || 0) > sinceMs) : allMsgs;
    const lastTsMs = allMsgs.length ? Number(allMsgs[allMsgs.length - 1].tsMs || Date.now()) : 0;

    return res.json({
      ok: true,
      queryMs: Date.now() - t0,
      delta: sinceMs > 0,
      lastTsMs,
      thread: summarizeThreadV10777(thread),
      messages: msgs
    });
  });

  app.post('/api/v10777/threads/:id/react', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) return res.status(403).json({ ok: false, code: rbac.code, error: rbac.error });
    const tid = cleanStr(req.params.id);
    const thread = STATE_V10777.threadsById.get(tid);
    if (!thread) return res.status(404).json({ ok: false, error: 'Thread not found.' });
    if (!assertThreadAccess(rbac, thread)) {
      const denied = getDeniedThreadPayloadV10777(rbac, thread);
      return res.status(403).json({ ok: false, code: denied.code, error: denied.error });
    }
    const b = req.body || {};
    const msgId = cleanStr(b.msgId || '');
    const emoji = cleanStr(b.emoji || '').slice(0, 8);
    if (!msgId || !emoji) return res.status(400).json({ ok: false, error: 'msgId and emoji are required.' });
    const msg = (thread.messages || []).find(m => m.msgId === msgId);
    if (!msg) return res.status(404).json({ ok: false, error: 'Message not found.' });
    msg.reactions = msg.reactions && typeof msg.reactions === 'object' ? msg.reactions : {};
    const actor = cleanStr(viewer.displayName || viewer.email);
    const cur = Array.isArray(msg.reactions[emoji]) ? msg.reactions[emoji] : [];
    const idx = cur.indexOf(actor);
    if (idx === -1) cur.push(actor);
    else cur.splice(idx, 1);
    if (cur.length) msg.reactions[emoji] = cur;
    else delete msg.reactions[emoji];
    broadcastV10777SseEvent('reaction', { threadId: tid, msgId, reactions: msg.reactions, thread });
    return res.json({ ok: true, msgId, reactions: msg.reactions });
  });

  // 3. POST /api/v10777/threads/:id/reply — Send approved text/template via compliance gate + audit log
  app.post('/api/v10777/threads/:id/reply', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) {
      return res.status(rbac.status || 403).json({ ok: false, code: rbac.code, error: rbac.error });
    }
    const tid = cleanStr(req.params.id);
    const thread = STATE_V10777.threadsById.get(tid);
    if (!thread) {
      return res.status(404).json({ ok: false, error: `10777 Chat thread ${tid} not found.` });
    }
    if (!assertThreadAccess(rbac, thread)) {
      const denied = getDeniedThreadPayloadV10777(rbac, thread);
      return res.status(403).json({
        ok: false,
        code: denied.code,
        error: denied.error
      });
    }

    const b = req.body || {};
    const templateId = cleanStr(b.templateId || '');
    const attachment = (b.attachment && typeof b.attachment === 'object') ? b.attachment : null;
    const replyToMsgId = cleanStr(b.replyToMsgId || '');
    const replyToText = cleanStr(b.replyToText || '');
    let text = cleanStr(b.text || b.message || '');

    if (templateId) {
      const preGate = feeAckGate.evaluateOutboundFeeAckCompliance({
        channel: 'WHATSAPP_10777',
        branch: thread.branch,
        templateId,
        amountRs: b.amountRs || b.paidRs || 0,
        mode: b.mode || b.paymentMode || '',
        date: b.date || '',
        isFeeReceipt: Boolean(b.isFeeReceipt || b.isFeeAck),
        body: text
      });
      if (preGate.isFeeAck && !preGate.allowed) {
        return res.status(403).json({ ok: false, blocked: true, code: preGate.code, error: preGate.error });
      }
      const tplList = STATE_V10777.commsConfig.templates || APPROVED_QUICK_TEMPLATES_V10777;
      const tpl = tplList.find(t => t.id === templateId);
      if (!tpl && !APPROVED_TEMPLATE_ID_SET_V10777.has(templateId)) {
        return res.status(403).json({
          ok: false,
          blocked: true,
          code: 'UNAPPROVED_TEMPLATE_BLOCKED',
          error: `Compliance Lock: Template "${templateId}" is not in the approved 10777 Franchise catalog.`
        });
      }
      if (!text && tpl) text = tpl.text;
    }

    if (!text && !attachment) {
      return res.status(400).json({ ok: false, error: 'Message text, attachment, or approved templateId is required.' });
    }
    text = text
      .replace(/\{\{\s*investor_name\s*\}\}/gi, thread.contactName || 'Partner')
      .replace(/\{\{\s*target_city\s*\}\}/gi, thread.targetCity || thread.branch || 'your city')
      .replace(/\{\{\s*bdm_name\s*\}\}/gi, cleanStr(viewer.displayName || viewer.email || 'Samyak Franchise Desk'));

    // Route EVERY outbound message through samyak_fee_ack_compliance_gate.js
    const gateRes = feeAckGate.evaluateOutboundFeeAckCompliance({
      channel: 'WHATSAPP_10777',
      branch: thread.branch,
      templateId,
      amountRs: b.amountRs || b.paidRs || 0,
      mode: b.mode || b.paymentMode || '',
      date: b.date || '',
      isFeeReceipt: Boolean(b.isFeeReceipt || b.isFeeAck),
      body: text
    });
    if (gateRes.isFeeAck) {
      if (!gateRes.allowed) {
        const poolBlk = typeof getPool === 'function' ? getPool() : null;
        await writeChatAuditV10777(poolBlk, {
          threadId: thread.threadId,
          branch: thread.branch,
          action: 'REPLY_BLOCKED_COMPLIANCE',
          actorEmail: viewer.email,
          actorName: viewer.displayName || viewer.email,
          details: { code: gateRes.code, branch: thread.branch }
        });
        return res.status(403).json({
          ok: false,
          blocked: true,
          code: gateRes.code,
          error: gateRes.error
        });
      }
      text = gateRes.text;
    }

    // Enforce No-Demo policy on outbound counseling texts
    text = text.replace(/\bfree\s+demo(\s+class|\s+session)?\b/gi, '1-on-1 Expert Career Consultation');

    const nowTsMs = Date.now();
    // Optional direct Meta Cloud API dispatch when env vars are configured on Cloud Run
    const metaPhoneId = cleanStr(process.env.WA_FRANCHISE_10777_PHONE_ID || '');
    const metaToken = cleanStr(process.env.WA_FRANCHISE_10777_ACCESS_TOKEN || '');
    let metaConfigured = Boolean(metaPhoneId && metaToken);
    let metaSent = false;
    let metaMessageId = '';
    let metaError = '';
    let deliveryStatus = metaConfigured ? 'SENT' : 'QUEUED_META_CONFIG_NEEDED';

    if (!b.sanityDryRun && metaConfigured && cleanStr(thread.mobile10).length === 10 && text) {
      try {
        const metaRes = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(metaPhoneId)}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${metaToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: `91${cleanStr(thread.mobile10)}`,
            type: 'text',
            text: { body: text }
          })
        });
        const metaJson = await metaRes.json().catch(() => ({}));
        if (metaRes.ok && metaJson && Array.isArray(metaJson.messages) && metaJson.messages[0]) {
          metaSent = true;
          metaMessageId = cleanStr(metaJson.messages[0].id || '');
          deliveryStatus = 'SENT';
        } else {
          metaError = cleanStr((metaJson && metaJson.error && metaJson.error.message) || `Meta HTTP ${metaRes.status}`);
          deliveryStatus = 'META_API_ERROR';
        }
      } catch (errMeta) {
        metaError = cleanStr(errMeta && errMeta.message || 'Meta network error');
        deliveryStatus = 'META_API_ERROR';
      }
    }

    const msgObj = {
      msgId: metaMessageId || ('M10777-' + nowTsMs + '-' + Math.random().toString(36).slice(2, 6)),
      clientTempId: cleanStr(b.clientTempId || ''),
      dir: 'OUTBOUND',
      sender: cleanStr(viewer.displayName || viewer.email),
      senderEmail: cleanLow(viewer.email),
      text: text || (attachment ? `📎 ${attachment.name || 'Attachment'}` : ''),
      templateId: templateId || '',
      attachment: attachment || null,
      attachmentUrl: attachment ? (attachment.url || '') : '',
      replyToMsgId,
      replyToText,
      reactions: {},
      deliveryStatus,
      metaConfigured,
      metaSent,
      metaError,
      tsMs: nowTsMs,
      atIst: nowIstStamp()
    };

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (!b.sanityDryRun) {
      thread.messages = Array.isArray(thread.messages) ? thread.messages : [];
      thread.messages.push(msgObj);
      thread.unreadCount = 0;
      thread.lastMessageAtMs = nowTsMs;
      thread.lastUpdatedAtIst = msgObj.atIst;
      broadcastV10777SseEvent('message', { threadId: thread.threadId, message: msgObj, thread });
      if (pool) {
        pool.query(
          `INSERT INTO samyak_v10777_chat_threads
             (thread_id, mobile10, contact_name, branch, entity_type, lead_type, matched_student_id, matched_lead_id, assigned_owner_name, assigned_owner_email, status, unread_count, last_message_at, updated_at)
           VALUES ($1,$2,$3,$4,'FRANCHISE_LEAD','FRANCHISE','',$5,$6,$7,$8,0,NOW(),NOW())
           ON CONFLICT (thread_id) DO UPDATE SET lead_type = 'FRANCHISE', unread_count = 0, last_message_at = NOW(), updated_at = NOW()`,
          [thread.threadId, thread.mobile10, thread.contactName, thread.branch, thread.matchedLeadId || '', thread.assignedOwnerName || '', thread.assignedOwnerEmail || '', thread.status || 'OPEN']
        ).catch(() => {});
        pool.query(
          `INSERT INTO samyak_v10777_chat_messages (msg_id, thread_id, direction, sender, body, template_id, delivery_status, created_at_ist, attachment_json, reply_to_msg_id)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10) ON CONFLICT (msg_id) DO NOTHING`,
          [msgObj.msgId, thread.threadId, msgObj.dir, msgObj.sender, msgObj.text, msgObj.templateId, msgObj.deliveryStatus, msgObj.atIst, JSON.stringify(msgObj.attachment || null), msgObj.replyToMsgId || '']
        ).catch(() => {});
      }
      writeChatAuditV10777(pool, {
        threadId: thread.threadId,
        branch: thread.branch,
        action: 'REPLY',
        actorEmail: viewer.email,
        actorName: viewer.displayName || viewer.email,
        details: { msgId: msgObj.msgId, templateId: msgObj.templateId, hasAttachment: Boolean(attachment), feeGateChecked: true, isFeeAck: Boolean(gateRes.isFeeAck) }
      }).catch(() => {});
    }

    return res.json({
      ok: true,
      complianceGateVerified: true,
      metaConfigured,
      metaSent,
      metaError,
      compliance: {
        checked: true,
        isFeeAck: Boolean(gateRes.isFeeAck),
        rewrittenToMinimal: Boolean(gateRes.isFeeAck && gateRes.allowed)
      },
      thread: summarizeThreadV10777(thread),
      message: msgObj
    });
  });

  // 4. POST /api/v10777/threads/:id/assign — Assign thread owner + audit log (Dev, Komal, CMD ONLY!)
  app.post('/api/v10777/threads/:id/assign', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) {
      return res.status(rbac.status || 403).json({ ok: false, code: rbac.code, error: rbac.error });
    }
    if (!rbac.canAssign) {
      return res.status(403).json({ ok: false, code: 'V10777_ASSIGN_FORBIDDEN', error: 'Reassigning 10777 Franchise threads is restricted to Dev, Komal, and CMD.' });
    }
    const tid = cleanStr(req.params.id);
    const thread = STATE_V10777.threadsById.get(tid);
    if (!thread) {
      return res.status(404).json({ ok: false, error: `10777 Chat thread ${tid} not found.` });
    }
    if (!assertThreadAccess(rbac, thread)) {
      const denied = getDeniedThreadPayloadV10777(rbac, thread);
      return res.status(403).json({
        ok: false,
        code: denied.code,
        error: denied.error
      });
    }
    const b = req.body || {};
    const ownerName = cleanStr(b.ownerName || b.assignedOwnerName || '');
    const ownerEmail = cleanLow(b.ownerEmail || b.assignedOwnerEmail || '');
    if (!ownerName) {
      return res.status(400).json({ ok: false, error: 'ownerName is required to assign a thread.' });
    }
    const prevOwner = thread.assignedOwnerName || 'Unassigned';
    const pool = typeof getPool === 'function' ? getPool() : null;
    let systemMessage = null;
    if (!b.sanityDryRun) {
      thread.assignedOwnerName = ownerName;
      thread.assignedOwnerEmail = ownerEmail;
      thread.lastUpdatedAtIst = nowIstStamp();
      systemMessage = {
        msgId: 'M10777-ASSIGN-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
        dir: 'SYSTEM',
        sender: '10777 Desk',
        text: `Thread assigned to ${ownerName} (was ${prevOwner}) by ${cleanStr(viewer.displayName || viewer.email)}.`,
        deliveryStatus: 'DELIVERED',
        atIst: thread.lastUpdatedAtIst
      };
      thread.messages = Array.isArray(thread.messages) ? thread.messages : [];
      thread.messages.push(systemMessage);
      if (pool) {
        pool.query(
          `UPDATE samyak_v10777_chat_threads SET assigned_owner_name = $2, assigned_owner_email = $3, updated_at = NOW() WHERE thread_id = $1`,
          [thread.threadId, ownerName, ownerEmail]
        ).catch(() => {});
      }
      await writeChatAuditV10777(pool, {
        threadId: thread.threadId,
        branch: thread.branch,
        action: 'ASSIGN',
        actorEmail: viewer.email,
        actorName: viewer.displayName || viewer.email,
        details: { previousOwner: prevOwner, newOwner: ownerName, newOwnerEmail: ownerEmail }
      });
    }
    return res.json({
      ok: true,
      thread: summarizeThreadV10777(thread),
      systemMessage,
      message: `Assigned thread to ${ownerName}`
    });
  });

  // 5. POST /api/v10777/threads/ensure — Jump from Student 360 / Lead card into branch-scoped thread
  app.post('/api/v10777/threads/ensure', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) {
      return res.status(rbac.status || 403).json({ ok: false, code: rbac.code, error: rbac.error });
    }
    const b = req.body || {};
    const leadId = cleanStr(b.leadId || '');
    const mobile10 = cleanStr(b.mobile || b.mobile10 || '').replace(/\D/g, '').slice(-10);
    const contactName = cleanStr(b.name || b.contactName || 'Franchise Investor');
    const branch = cleanStr(b.city || b.branch || 'Franchise Inquiry');

    if (cleanStr(b.studentId || b.enrolmentId) && !leadId && cleanStr(b.leadType || '').toUpperCase() !== 'FRANCHISE') {
      return res.status(403).json({
        ok: false,
        code: 'V10777_FRANCHISE_ONLY_FORBIDDEN',
        error: 'Chat 10777 is strictly B2B Franchise-only — Student conversations are not hosted on 10777.'
      });
    }

    let hit = null;
    for (const t of STATE_V10777.threadsById.values()) {
      if (!isFranchiseThreadV10777(t)) continue;
      if ((leadId && cleanLow(t.matchedLeadId) === cleanLow(leadId)) ||
          (mobile10.length === 10 && t.mobile10 === mobile10)) {
        if (assertThreadAccess(rbac, t)) { hit = t; break; }
      }
    }
    if (!hit) {
      const tid = 'WA10777-' + (mobile10 || leadId || Date.now()).replace(/[^A-Za-z0-9]/g, '').slice(0, 18);
      hit = {
        threadId: tid,
        mobile10: mobile10 || '9000000000',
        contactName,
        branch,
        targetCity: branch,
        entityType: 'FRANCHISE_LEAD',
        leadType: 'FRANCHISE',
        matchedStudentId: '',
        matchedLeadId: leadId || ('FRAN-B2B-' + (mobile10 || Date.now())),
        assignedOwnerName: cleanStr(viewer.displayName || viewer.email),
        assignedOwnerEmail: cleanLow(viewer.email),
        status: 'OPEN',
        unreadCount: 0,
        lastMessageAtMs: Date.now(),
        lastUpdatedAtIst: nowIstStamp(),
        messages: [
          {
            msgId: 'M10777-INIT-' + Date.now(),
            dir: 'SYSTEM',
            sender: '10777 Franchise Desk',
            text: `Opened 10777 Franchise WhatsApp conversation for ${contactName} (${branch})${leadId ? ' · Lead ' + leadId : ''}.`,
            deliveryStatus: 'DELIVERED',
            tsMs: Date.now(),
            atIst: nowIstStamp(),
            reactions: {}
          }
        ]
      };
      STATE_V10777.threadsById.set(hit.threadId, hit);
    }
    return res.json({ ok: true, thread: summarizeThreadV10777(hit), messages: hit.messages || [] });
  });

  // 6. POST /api/v10777/wa-template-check — Compliance-gated message check for Brand-Owned Minimal Fee Confirmation
  app.post('/api/v10777/wa-template-check', async (req, res) => {
    const viewer = await resolveViewer(req);
    if (!viewer) return res.status(401).json({ ok: false, error: 'Login required.' });
    const b = req.body || {};
    const branch = cleanStr(b.branch || '');
    const text = cleanStr(b.text || '');
    const gateRes = feeAckGate.evaluateOutboundFeeAckCompliance({
      channel: 'WHATSAPP_QUICK_SEND',
      branch,
      templateId: cleanStr(b.templateId || ''),
      amountRs: b.amountRs || 0,
      mode: b.mode || '',
      date: b.date || '',
      isFeeReceipt: Boolean(b.isFeeReceipt || b.templateId === 'STU_FEE_CONFIRM_BO'),
      body: text
    });
    if (gateRes.isFeeAck && !gateRes.allowed) {
      return res.status(403).json({
        ok: false,
        blocked: true,
        code: gateRes.code,
        error: gateRes.error
      });
    }
    const cleanText = (gateRes.isFeeAck ? gateRes.text : text).replace(/\bfree\s+demo(\s+class|\s+session)?\b/gi, '1-on-1 Expert Career Counselling & Technical Team Consultation');
    return res.json({ ok: true, text: cleanText, complianceChecked: true, isFeeAck: Boolean(gateRes.isFeeAck) });
  });

  // 7. POST /api/v10777/wa-launch-log — Audit log for every outbound wa.me / Share Booklet / Partner Video / Brochure launch
  app.post('/api/v10777/wa-launch-log', async (req, res) => {
    const viewer = await resolveViewer(req);
    const b = req.body || {};
    const phone10 = cleanStr(b.phone || b.mobile10 || '').replace(/\D/g, '').slice(-10);
    const context = cleanStr(b.context || 'GENERAL').toUpperCase();
    const templateId = cleanStr(b.templateId || 'CUSTOM');
    const branch = cleanStr(b.branch || '');
    const entityId = cleanStr(b.entityId || b.studentId || b.leadId || '');
    const pool = typeof getPool === 'function' ? getPool() : null;
    await writeChatAuditV10777(pool, {
      threadId: entityId || ('WAME-' + (phone10 || Date.now())),
      branch: branch || 'PORTAL_WA_LAUNCH',
      action: 'WA_WEB_LAUNCH_' + context,
      actorEmail: (viewer && viewer.email) || cleanLow(b.email || 'staff'),
      actorName: (viewer && viewer.displayName) || cleanStr(b.email || 'Staff'),
      details: { phone10, context, templateId, entityId, channel: cleanStr(b.channel || 'WA_ME') }
    });
    return res.json({ ok: true, loggedAtIst: nowIstStamp(), phone10, context, templateId });
  });
}

module.exports = {
  STATE_V10777,
  APPROVED_QUICK_TEMPLATES_V10777,
  classifyV10777ChatRbac,
  ensureV10777Tables,
  mountV10777WhatsappChatInboxRoutes
};
