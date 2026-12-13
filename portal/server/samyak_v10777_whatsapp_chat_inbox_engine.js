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
    id: 'TPL_10777_COUNSEL_CONSULT',
    label: '1-on-1 Career Counselling Invite',
    category: 'COUNSELING',
    text: 'Samyak Computer Classes — Career Guidance Desk\nBook your 1-on-1 Expert Career Counselling (8 AM–8 PM, 0% EMI available).\nReply with your qualification & slot or call 9.105.106.105.'
  },
  {
    id: 'TPL_10777_COUNSEL_HI',
    label: '1-on-1 करियर काउंसलिंग (हिंदी)',
    category: 'COUNSELING',
    text: 'सम्यक कंप्यूटर क्लासेस — करियर मार्गदर्शन डेस्क\nअपनी 1-on-1 एक्सपर्ट करियर काउंसलिंग बुक करें (सुबह 8 – रात 8, 0% EMI उपलब्ध)।\nअपनी योग्यता व समय बताएं या कॉल करें: 9.105.106.105'
  },
  {
    id: 'TPL_10777_BATCH_SCHEDULE',
    label: 'Batch Timing & Class Update',
    category: 'ACADEMIC',
    text: 'Samyak Academic Desk — Batch Confirmed\nYour upcoming lab & class slot is confirmed at your branch.\nArrive 10 min early or call 9.105.106.105 for slot help.'
  },
  {
    id: 'TPL_10777_CERT_STATUS',
    label: 'Certificate Verification & Pickup',
    category: 'CERTIFICATE',
    text: 'Samyak Certification Desk — QR Certificate Ready\nYour QR-Verified Certificate is ready post zero-due CCF clearance.\nShare your Enrolment ID for pickup timings or call 9.105.106.105.'
  },
  {
    id: 'TPL_10777_FEE_REMINDER_POLITE',
    label: 'Polite Installment Reminder',
    category: 'FOLLOWUP',
    text: 'Samyak Branch Desk — Installment Reminder\nYour scheduled course installment is due (0% No-Cost EMI & Official Razorpay UPI available).\nReply with your Enrolment ID or call 9.105.106.105.'
  },
  {
    id: 'TPL_10777_PLACEMENT_DRIVE',
    label: 'Placement Drive Shortlist',
    category: 'PLACEMENT',
    text: 'Samyak Placement Cell (3,179+ Hiring Partners)\nNew interview shortlist open for certified students.\nReply with Enrolment ID & updated resume or call 9.105.106.105.'
  },
  {
    id: 'TPL_10777_FRANCHISE_INFO',
    label: 'Franchise Discovery Briefing',
    category: 'FRANCHISE',
    text: 'Samyak Franchise Desk — 164+ Centers Across India\n1-on-1 Franchise Discovery Briefing & 24-page ROI Booklet ready.\nReply with your target city or call 74138.50777 & 74138.10777.'
  }
];
const APPROVED_TEMPLATE_ID_SET_V10777 = new Set(APPROVED_QUICK_TEMPLATES_V10777.map(t => t.id));

const STATE_V10777 = {
  threadsById: new Map(),
  auditLogs: [],
  seeded: false
};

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
 * Strict Server-Side RBAC for 10777 WhatsApp Chat Inbox:
 * - CMD / Admin / Sub-Admin (incl. Monika): ALL_BRANCHES
 * - Branch Counselor / Branch Manager / Center Head: ALLOWED_BRANCHES (multi-branch supported!)
 * - Franchise / Partner: OWN_FRANCHISE_BRANCH (own branch only!)
 * - Faculty / Accounts / Audit / HR / Hiring / Tech Support / others: 403 FORBIDDEN
 */
function classifyV10777ChatRbac(viewer) {
  if (!viewer || typeof viewer !== 'object' || !viewer.email) {
    return { allowed: false, status: 403, code: 'V10777_AUTH_REQUIRED', error: 'Authorized staff sign-in required for 10777 Chat Inbox.' };
  }
  const em = cleanLow(viewer.email);
  const roleStr = cleanStr(viewer.role || '');
  const rolesJoined = (Array.isArray(viewer.rolesArray) ? viewer.rolesArray.join(' ') : '') + ' ' + roleStr;
  const rLow = cleanLow(rolesJoined);

  // 1. CMD (Executive Oversight ONLY) -> ALL branches & BOTH Student + Franchise threads
  const isEffectiveCmd = Boolean(viewer.isEffectiveCmd || viewer.isCmd || /\b(superadmin|cmd)\b/i.test(rLow));
  if (isEffectiveCmd) {
    return {
      allowed: true,
      scope: 'ALL_BRANCHES',
      leadTypeScope: 'ALL',
      roleLabel: 'CMD',
      allowedBranches: ['ALL'],
      canAssign: true,
      canReply: true
    };
  }

  // 2. Direction A — Franchise Team (Dev, Komal, Karan, Gautam, Shilpa + Franchise Team role):
  //    Full team-wide visibility into ALL Franchise 10777 threads; ZERO Student threads!
  const isFranchiseTeamMember = Boolean(
    !viewer.isPartner &&
    (
      v760Engine.FRANCHISE_TEAM_CORE_5_EMAILS_V1056.has(em) ||
      viewer.isFranchiseTeamMember ||
      viewer.isFranchiseTeam ||
      /\bfranchise[\s_-]*(team|bdm|head|desk|sales)\b/i.test(rLow)
    )
  );
  if (isFranchiseTeamMember) {
    return {
      allowed: true,
      scope: 'FRANCHISE_TEAM_ALL',
      leadTypeScope: 'FRANCHISE_ONLY',
      roleLabel: 'Franchise Team',
      allowedBranches: ['FRANCHISE_ALL'],
      canAssign: true,
      canReply: true
    };
  }

  // 3. Direction B — Sub-Admin (Monika, Meghna) -> ALL branches' STUDENT threads ONLY (ZERO Franchise 10777 threads!)
  const isSubAdmin = Boolean(
    viewer.isSubAdmin ||
    em === 'monikasain223@gmail.com' ||
    em === 'smilewithmahak@gmail.com' ||
    /\b(sub[\s_-]*admin|subadmin|admin)\b/i.test(rLow)
  );
  if (isSubAdmin) {
    return {
      allowed: true,
      scope: 'ALL_BRANCHES',
      leadTypeScope: 'STUDENT_ONLY',
      roleLabel: 'Sub-Admin',
      allowedBranches: ['ALL'],
      canAssign: true,
      canReply: true
    };
  }

  // 4. Explicitly detect restricted roles (Faculty / Accounts / Audit / HR / Hiring / Infra) -> HTTP 403
  // Check primary roleStr FIRST so fallback rolesArray=['COUNSELOR'] on HR/Hiring/Accounts never leaks chat access!
  const roleStrLow = cleanLow(roleStr);
  const explicitCounselorInPrimaryRole = /\b(counselor|counsellor|branch[\s_-]*counselor|branch[\s_-]*manager|center[\s_-]*head|centre[\s_-]*head|front[\s_-]*desk|telecaller|ivr)\b/i.test(roleStrLow);
  const hasPartnerRole = Boolean(viewer.isPartner || /\b(partner|franchisee?|equal[\s_-]*partner)\b/i.test(rLow));
  const isStrictlyRestrictedRole = Boolean(
    !explicitCounselorInPrimaryRole &&
    !hasPartnerRole &&
    (
      viewer.isAccounts ||
      viewer.isAudit ||
      viewer.isHiringTeam ||
      viewer.isAfrozOrDm ||
      viewer.isDueTeam ||
      viewer.isExamsDesk ||
      /\b(accounts?|audit|faculty|trainer|teacher|hr|hr[\s_-]*head|hiring|recruiter|infra|technical[\s_-]*support|due|exams?|dm[\s_-]*lead)\b/i.test(roleStrLow)
    )
  );
  const hasCounselorOrMgrRole = !isStrictlyRestrictedRole && (
    explicitCounselorInPrimaryRole ||
    /\b(counselor|counsellor|branch[\s_-]*counselor|branch[\s_-]*manager|center[\s_-]*head|centre[\s_-]*head|front[\s_-]*desk|telecaller|ivr)\b/i.test(rLow)
  );
  if (isStrictlyRestrictedRole) {
    return {
      allowed: false,
      status: 403,
      code: 'V10777_CHAT_RBAC_FORBIDDEN',
      error: `10777 WhatsApp Chat Inbox is restricted to CMD, Sub-Admin, Franchise Team, Branch Counselors/Managers, and Partners (blocked for ${roleStr || 'your role'}).`
    };
  }

  const allowedBrs = Array.isArray(viewer.allowedBranches)
    ? viewer.allowedBranches.map(cleanStr).filter(Boolean)
    : (viewer.branch ? [cleanStr(viewer.branch)] : []);

  // 5. Franchise / Partner -> strictly own Franchise branch STUDENT threads ONLY (ZERO Franchise B2B threads!)
  if (hasPartnerRole) {
    const partnerBrs = allowedBrs.filter(b => cleanLow(b) !== 'all');
    if (partnerBrs.length === 0 && viewer.branch && cleanLow(viewer.branch) !== 'all') {
      partnerBrs.push(cleanStr(viewer.branch));
    }
    if (partnerBrs.length === 0) {
      return {
        allowed: false,
        status: 403,
        code: 'V10777_PARTNER_NO_BRANCH_ASSIGNED',
        error: 'No Franchise branch is assigned to your account for 10777 Chat.'
      };
    }
    return {
      allowed: true,
      scope: 'OWN_FRANCHISE_BRANCH',
      leadTypeScope: 'STUDENT_ONLY',
      roleLabel: 'Partner',
      allowedBranches: partnerBrs.slice(0, 1),
      canAssign: true,
      canReply: true
    };
  }

  // 6. Branch Counselor / Branch Manager -> allowed_branches STUDENT threads ONLY (ZERO Franchise B2B threads!)
  if (hasCounselorOrMgrRole) {
    if (allowedBrs.length === 0) {
      return {
        allowed: false,
        status: 403,
        code: 'V10777_NO_ASSIGNED_BRANCH',
        error: 'No branch assigned to your account for 10777 Chat.'
      };
    }
    return {
      allowed: true,
      scope: 'ALLOWED_BRANCHES',
      leadTypeScope: 'STUDENT_ONLY',
      roleLabel: roleStr || 'Branch Counselor',
      allowedBranches: allowedBrs,
      canAssign: true,
      canReply: true
    };
  }

  return {
    allowed: false,
    status: 403,
    code: 'V10777_CHAT_RBAC_FORBIDDEN',
    error: `10777 WhatsApp Chat Inbox is not permitted for role: ${roleStr || 'Unknown'}.`
  };
}

function seedBaselineThreadsV10777(deps = {}) {
  if (STATE_V10777.seeded) return;
  STATE_V10777.seeded = true;

  const nowMs = Date.now();
  const baseThreads = [
    {
      threadId: 'TH10777-JGP-261221801',
      mobile10: '9829011223',
      contactName: 'Rohan Sharma',
      branch: 'RJ - Jaipur - Jagatpura',
      entityType: 'STUDENT',
      matchedStudentId: '2612-21801',
      matchedLeadId: 'LD-JGP-9021',
      assignedOwnerName: 'JP - Karishma Gangwal',
      assignedOwnerEmail: 'gangwalkarishma59@gmail.com',
      status: 'OPEN',
      unreadCount: 2,
      lastMessageAtMs: nowMs - 4 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-JGP-1',
          dir: 'INBOUND',
          sender: 'Rohan Sharma',
          text: 'Namaste ma\'am, kal Python & AI evening batch 5 PM pe hai ya 6 PM pe? Jagatpura branch.',
          deliveryStatus: 'RECEIVED',
          atIst: nowIstStamp()
        },
        {
          msgId: 'M10777-JGP-2',
          dir: 'INBOUND',
          sender: 'Rohan Sharma',
          text: 'Also please share next installment reminder date.',
          deliveryStatus: 'RECEIVED',
          atIst: nowIstStamp()
        }
      ]
    },
    {
      threadId: 'TH10777-SGN-261121445',
      mobile10: '9784522110',
      contactName: 'Pooja Meena',
      branch: 'RJ - Jaipur - Sanganer',
      entityType: 'STUDENT',
      matchedStudentId: '2611-21445',
      matchedLeadId: '',
      assignedOwnerName: 'JP - Karishma Gangwal',
      assignedOwnerEmail: 'gangwalkarishma59@gmail.com',
      status: 'OPEN',
      unreadCount: 1,
      lastMessageAtMs: nowMs - 11 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-SGN-1',
          dir: 'INBOUND',
          sender: 'Pooja Meena',
          text: 'Hello, mera TallyPrime certificate ready ho gaya kya Sanganer center pe?',
          deliveryStatus: 'RECEIVED',
          atIst: nowIstStamp()
        }
      ]
    },
    {
      threadId: 'TH10777-VSH-261222330',
      mobile10: '9928044556',
      contactName: 'Parth Tak',
      branch: 'RJ - Jaipur - Vaishali Nagar',
      entityType: 'STUDENT',
      matchedStudentId: '2612-22330',
      matchedLeadId: 'LD-VSH-7811',
      assignedOwnerName: 'JP - Monika Sain',
      assignedOwnerEmail: 'monikasain223@gmail.com',
      status: 'OPEN',
      unreadCount: 1,
      lastMessageAtMs: nowMs - 19 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-VSH-1',
          dir: 'INBOUND',
          sender: 'Parth Tak',
          text: 'Hi, Vaishali Nagar branch lab timing confirm karni thi.',
          deliveryStatus: 'RECEIVED',
          atIst: nowIstStamp()
        }
      ]
    },
    {
      threadId: 'TH10777-KTA-261221509',
      mobile10: '9414099881',
      contactName: 'Ankit Verma',
      branch: 'RJ - Kota - Talwandi',
      entityType: 'LEAD',
      matchedStudentId: '',
      matchedLeadId: 'LD-KTA-4402',
      assignedOwnerName: 'KT - Talwandi Desk',
      assignedOwnerEmail: '',
      status: 'OPEN',
      unreadCount: 1,
      lastMessageAtMs: nowMs - 27 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-KTA-1',
          dir: 'INBOUND',
          sender: 'Ankit Verma',
          text: 'ADDA Data Analytics course details & consultation time at Talwandi Kota?',
          deliveryStatus: 'RECEIVED',
          atIst: nowIstStamp()
        }
      ]
    },
    {
      threadId: 'TH10777-PRT-261121990',
      mobile10: '9822033445',
      contactName: 'Sneha Kulkarni',
      branch: 'MH - Pune - Chinchwad Station',
      entityType: 'STUDENT',
      matchedStudentId: '2611-21990',
      matchedLeadId: 'LD-PUN-5102',
      assignedOwnerName: 'PN - Shital Shailendra',
      assignedOwnerEmail: 'shital.shailendraw@gmail.com',
      status: 'OPEN',
      unreadCount: 2,
      lastMessageAtMs: nowMs - 16 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-PRT-1',
          dir: 'INBOUND',
          sender: 'Sneha Kulkarni',
          text: 'Hello ma\'am, please share Java Full Stack class notes for Chinchwad center.',
          deliveryStatus: 'RECEIVED',
          atIst: nowIstStamp()
        },
        {
          msgId: 'M10777-PRT-2',
          dir: 'OUTBOUND',
          sender: 'Partner Desk',
          text: 'Namaste Sneha! Notes are shared in your class group. See you at 4 PM.',
          deliveryStatus: 'READ',
          atIst: nowIstStamp()
        }
      ]
    },
    {
      threadId: 'TH10777-SKR-261221772',
      mobile10: '9660012345',
      contactName: 'Vikas Choudhary',
      branch: 'RJ - Sikar - Piprali Road',
      entityType: 'LEAD',
      matchedStudentId: '',
      matchedLeadId: 'LD-SKR-3310',
      assignedOwnerName: 'SK - Sikar Partner Desk',
      assignedOwnerEmail: '',
      status: 'OPEN',
      unreadCount: 1,
      lastMessageAtMs: nowMs - 35 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-SKR-1',
          dir: 'INBOUND',
          sender: 'Vikas Choudhary',
          text: 'RS-CIT new batch kab start hoga Sikar Piprali Road par?',
          deliveryStatus: 'RECEIVED',
          atIst: nowIstStamp()
        }
      ]
    },
    {
      threadId: 'TH10777-AHM-261221880',
      mobile10: '9765432180',
      contactName: 'Omkar Deshmukh',
      branch: 'MH - Ahmednagar - Savedi',
      entityType: 'STUDENT',
      matchedStudentId: '2612-AHM-21880',
      matchedLeadId: 'LD-AHM-9021',
      assignedOwnerName: 'Shital Waray',
      assignedOwnerEmail: 'shital.shailendraw@gmail.com',
      status: 'OPEN',
      unreadCount: 1,
      lastMessageAtMs: nowMs - 22 * 60000,
      lastUpdatedAtIst: nowIstStamp(),
      messages: [
        {
          msgId: 'M10777-AHM-1',
          dir: 'INBOUND',
          sender: 'Omkar Deshmukh',
          text: 'Hello Ma\'am, Ahmednagar Savedi Python lab slot tomorrow 10 AM confirm aahe ka?',
          deliveryStatus: 'RECEIVED',
          atIst: nowIstStamp()
        }
      ]
    },
    // Franchise B2B 10777 WhatsApp Threads (leadType: 'FRANCHISE' — visible ONLY to Franchise Team & CMD!)
    {
      threadId: 'WA10777-9829044112',
      mobile10: '9829044112',
      contactName: 'Rajeshwar Singh (Patna Franchise Investor)',
      branch: 'FRANCHISE_B2B - Patna, Bihar',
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
          atIst: nowIstStamp()
        }
      ]
    },
    {
      threadId: 'WA10777-9811455820',
      mobile10: '9811455820',
      contactName: 'Vikramaditya Mehta (Indore Franchise Investor)',
      branch: 'FRANCHISE_B2B - Indore, MP',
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
          atIst: nowIstStamp()
        },
        {
          msgId: 'M10777-FRAN-3',
          dir: 'OUTBOUND',
          sender: 'JP - Dev Rathore',
          text: 'Shared Official 24-Page Samyak Franchise Booklet PDF (Rs.13-15L CAPEX). See you on tomorrow 1:30 PM Zoom!',
          deliveryStatus: 'READ',
          atIst: nowIstStamp()
        }
      ]
    },
    {
      threadId: 'WA10777-9414077889',
      mobile10: '9414077889',
      contactName: 'Sandeep Kulkarni (Nashik Franchise Lead)',
      branch: 'FRANCHISE_B2B - Nashik, MH',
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
          atIst: nowIstStamp()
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
    const email = cleanLow(q.email || b.email || req.headers['x-samyak-user'] || '');
    const realEmail = cleanLow(q.realEmail || b.realEmail || req.headers['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || '');
    if (!email || !samyakV700 || typeof samyakV700.classifyViewerAccessV700 !== 'function') {
      return null;
    }
    return samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
  }

  function assertThreadAccess(rbac, thread) {
    if (!rbac || !rbac.allowed || !thread) return false;
    const isFran = isFranchiseThreadV10777(thread);
    // Two-Way Hard Isolation on leadType:
    // - Franchise Team (FRANCHISE_ONLY): ONLY Franchise threads (team-wide across all 5 members), ZERO Student threads!
    // - Everyone outside Franchise Team & CMD (STUDENT_ONLY): ZERO Franchise threads!
    if (rbac.leadTypeScope === 'FRANCHISE_ONLY') {
      return isFran;
    }
    if (rbac.leadTypeScope === 'STUDENT_ONLY' && isFran) {
      return false;
    }
    if (rbac.scope === 'ALL_BRANCHES') return true;
    return branchMatchesAllowedV10777(thread.branch, rbac.allowedBranches, samyakV700);
  }

  function getDeniedThreadPayloadV10777(rbac, thread) {
    const isFran = isFranchiseThreadV10777(thread);
    if (rbac.leadTypeScope === 'FRANCHISE_ONLY' && !isFran) {
      return {
        code: 'FRANCHISE_TEAM_STUDENT_CHAT_ISOLATED',
        error: 'Two-Way Hard Isolation: Franchise Team accounts cannot access Student 10777 WhatsApp threads.'
      };
    }
    if (rbac.leadTypeScope === 'STUDENT_ONLY' && isFran) {
      return {
        code: 'NON_FRANCHISE_TEAM_B2B_CHAT_ISOLATED',
        error: 'Two-Way Hard Isolation: Franchise B2B 10777 WhatsApp threads are strictly isolated to Franchise Team & CMD.'
      };
    }
    return {
      code: 'V10777_CROSS_BRANCH_FORBIDDEN',
      error: `Branch isolation: Thread belongs to ${thread.branch}, outside your allowed branches.`
    };
  }

  function getAssignableOwnersList(rbac) {
    if (rbac.leadTypeScope === 'FRANCHISE_ONLY') {
      return [
        { name: 'JP - Dev Rathore (Franchise Team)', email: 'rathoredev136@gmail.com' },
        { name: 'JP - Komal Rathore (Franchise Team)', email: 'kanishkakanwar1122@gmail.com' },
        { name: 'JP - Karan Singh (Franchise Team)', email: 'karansin6563@gmail.com' },
        { name: 'JP - Gautam Jain (Franchise Team)', email: 'speedwapen@gmail.com' },
        { name: 'JP - Shilpa Goyal (Franchise Team)', email: 'shilpagoyal511@gmail.com' }
      ];
    }
    const owners = [
      { name: 'JP - Monika Sain (Sub-Admin)', email: 'monikasain223@gmail.com' },
      { name: 'JP - Karishma Gangwal (Jagatpura / Sanganer)', email: 'gangwalkarishma59@gmail.com' },
      { name: 'PN - Shital Waray (Partner)', email: 'shital.shailendraw@gmail.com' },
      { name: 'Branch Desk (Unassigned)', email: '' }
    ];
    return rbac.scope === 'OWN_FRANCHISE_BRANCH' ? owners.slice(-2) : owners;
  }

  // 1. GET /api/v10777/threads — Paginated (LIMIT 50), search, branch filter, unread counts, matched Student/Lead ID
  app.get('/api/v10777/threads', async (req, res) => {
    const viewer = await resolveViewer(req);
    const rbac = classifyV10777ChatRbac(viewer);
    if (!rbac.allowed) {
      return res.status(rbac.status || 403).json({ ok: false, code: rbac.code, error: rbac.error });
    }

    const pool = typeof getPool === 'function' ? getPool() : null;
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '50', 10) || 50));
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const offset = (page - 1) * limit;
    const q = cleanLow(req.query.q || '');
    const branchFilter = cleanStr(req.query.branch || 'ALL');
    const unreadOnly = String(req.query.unreadOnly || '') === '1' || cleanLow(req.query.status) === 'unread';

    // Sync any DB-persisted threads using strict SQL two-way lead_type + branch = ANY($1) isolation
    if (pool) {
      try {
        let sqlRes;
        if (rbac.leadTypeScope === 'FRANCHISE_ONLY') {
          sqlRes = await pool.query(`SELECT * FROM samyak_v10777_chat_threads WHERE lead_type = 'FRANCHISE' ORDER BY last_message_at DESC LIMIT 200`);
        } else if (rbac.scope === 'ALL_BRANCHES' && rbac.leadTypeScope === 'ALL') {
          sqlRes = await pool.query(`SELECT * FROM samyak_v10777_chat_threads ORDER BY last_message_at DESC LIMIT 200`);
        } else if (rbac.scope === 'ALL_BRANCHES') {
          sqlRes = await pool.query(`SELECT * FROM samyak_v10777_chat_threads WHERE COALESCE(lead_type, 'STUDENT') <> 'FRANCHISE' ORDER BY last_message_at DESC LIMIT 200`);
        } else {
          sqlRes = await pool.query(`SELECT * FROM samyak_v10777_chat_threads WHERE COALESCE(lead_type, 'STUDENT') <> 'FRANCHISE' AND branch = ANY($1::text[]) ORDER BY last_message_at DESC LIMIT 200`, [rbac.allowedBranches]);
        }
        for (const r of (sqlRes.rows || [])) {
          if (!STATE_V10777.threadsById.has(r.thread_id)) {
            STATE_V10777.threadsById.set(r.thread_id, {
              threadId: r.thread_id,
              mobile10: cleanStr(r.mobile10),
              contactName: cleanStr(r.contact_name),
              branch: cleanStr(r.branch),
              entityType: cleanStr(r.entity_type || 'STUDENT'),
              leadType: cleanStr(r.lead_type || (cleanStr(r.entity_type).toUpperCase() === 'FRANCHISE_LEAD' ? 'FRANCHISE' : 'STUDENT')),
              matchedStudentId: cleanStr(r.matched_student_id || ''),
              matchedLeadId: cleanStr(r.matched_lead_id || ''),
              assignedOwnerName: cleanStr(r.assigned_owner_name || ''),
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
    const availableBranches = Array.from(new Set(list.map(t => t.branch).filter(Boolean))).sort();

    if (branchFilter && branchFilter.toUpperCase() !== 'ALL') {
      list = list.filter(t => branchMatchesAllowedV10777(t.branch, [branchFilter], samyakV700));
    }
    if (unreadOnly) {
      list = list.filter(t => Number(t.unreadCount || 0) > 0);
    }
    if (q) {
      list = list.filter(t => {
        const lastMsg = (t.messages && t.messages.length) ? t.messages[t.messages.length - 1].text : '';
        return cleanLow([t.threadId, t.contactName, t.mobile10, t.branch, t.matchedStudentId, t.matchedLeadId, t.assignedOwnerName, lastMsg].join(' ')).includes(q);
      });
    }

    list.sort((a, b) => Number(b.lastMessageAtMs || 0) - Number(a.lastMessageAtMs || 0));
    const totalCount = list.length;
    const unreadThreadsCount = list.filter(t => Number(t.unreadCount || 0) > 0).length;
    const totalUnreadMessages = list.reduce((s, t) => s + Number(t.unreadCount || 0), 0);
    const paged = list.slice(offset, offset + limit).map(summarizeThreadV10777);

    return res.json({
      ok: true,
      roleScope: rbac.scope,
      roleLabel: rbac.roleLabel,
      allowedBranches: rbac.allowedBranches,
      rbac: {
        scope: rbac.scope,
        leadTypeScope: rbac.leadTypeScope || 'STUDENT_ONLY',
        roleLabel: rbac.roleLabel,
        allowedBranches: rbac.allowedBranches,
        canAssign: rbac.canAssign,
        canReply: rbac.canReply
      },
      availableBranches,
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
      quickTemplates: APPROVED_QUICK_TEMPLATES_V10777,
      assignableOwners: getAssignableOwnersList(rbac),
      threads: paged
    });
  });

  // 2. GET /api/v10777/threads/:id/messages — Full timeline + delivery/read status
  app.get('/api/v10777/threads/:id/messages', async (req, res) => {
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

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool && (!thread.messages || thread.messages.length === 0)) {
      try {
        const mr = await pool.query(
          `SELECT msg_id, direction, sender, body, template_id, delivery_status, created_at_ist
             FROM samyak_v10777_chat_messages WHERE thread_id = $1 ORDER BY created_at ASC LIMIT 200`,
          [tid]
        );
        if (mr.rows && mr.rows.length > 0) {
          thread.messages = mr.rows.map(r => ({
            msgId: r.msg_id,
            dir: r.direction,
            sender: r.sender,
            text: r.body,
            templateId: r.template_id || '',
            deliveryStatus: r.delivery_status || 'DELIVERED',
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

    return res.json({
      ok: true,
      thread: summarizeThreadV10777(thread),
      messages: thread.messages || []
    });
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
    let text = cleanStr(b.text || b.message || '');

    if (templateId) {
      // Check compliance gate first (catches TPL_RCPT / FEE_RECEIPT / unapproved receipt templates!)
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
      if (!APPROVED_TEMPLATE_ID_SET_V10777.has(templateId)) {
        return res.status(403).json({
          ok: false,
          blocked: true,
          code: 'UNAPPROVED_TEMPLATE_BLOCKED',
          error: `Compliance Lock: Template "${templateId}" is not in the approved 10777 quick-reply catalog.`
        });
      }
      const tpl = APPROVED_QUICK_TEMPLATES_V10777.find(t => t.id === templateId);
      if (!text && tpl) text = tpl.text;
    }

    if (!text) {
      return res.status(400).json({ ok: false, error: 'Message text or approved templateId is required.' });
    }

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

    const msgObj = {
      msgId: 'M10777-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      dir: 'OUTBOUND',
      sender: cleanStr(viewer.displayName || viewer.email),
      senderEmail: cleanLow(viewer.email),
      text,
      templateId: templateId || '',
      deliveryStatus: 'DELIVERED',
      atIst: nowIstStamp()
    };

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (!b.sanityDryRun) {
      thread.messages = Array.isArray(thread.messages) ? thread.messages : [];
      thread.messages.push(msgObj);
      thread.unreadCount = 0;
      thread.lastMessageAtMs = Date.now();
      thread.lastUpdatedAtIst = msgObj.atIst;
      if (pool) {
        pool.query(
          `INSERT INTO samyak_v10777_chat_threads
             (thread_id, mobile10, contact_name, branch, entity_type, lead_type, matched_student_id, matched_lead_id, assigned_owner_name, assigned_owner_email, status, unread_count, last_message_at, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,0,NOW(),NOW())
           ON CONFLICT (thread_id) DO UPDATE SET lead_type = EXCLUDED.lead_type, unread_count = 0, last_message_at = NOW(), updated_at = NOW()`,
          [thread.threadId, thread.mobile10, thread.contactName, thread.branch, thread.entityType || 'STUDENT', isFranchiseThreadV10777(thread) ? 'FRANCHISE' : 'STUDENT', thread.matchedStudentId || '', thread.matchedLeadId || '', thread.assignedOwnerName || '', thread.assignedOwnerEmail || '', thread.status || 'OPEN']
        ).catch(() => {});
        pool.query(
          `INSERT INTO samyak_v10777_chat_messages (msg_id, thread_id, direction, sender, body, template_id, delivery_status, created_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (msg_id) DO NOTHING`,
          [msgObj.msgId, thread.threadId, msgObj.dir, msgObj.sender, msgObj.text, msgObj.templateId, msgObj.deliveryStatus, msgObj.atIst]
        ).catch(() => {});
      }
      await writeChatAuditV10777(pool, {
        threadId: thread.threadId,
        branch: thread.branch,
        action: 'REPLY',
        actorEmail: viewer.email,
        actorName: viewer.displayName || viewer.email,
        details: { msgId: msgObj.msgId, templateId: msgObj.templateId, feeGateChecked: true, isFeeAck: Boolean(gateRes.isFeeAck) }
      });
    }

    return res.json({
      ok: true,
      complianceGateVerified: true,
      compliance: {
        checked: true,
        isFeeAck: Boolean(gateRes.isFeeAck),
        rewrittenToMinimal: Boolean(gateRes.isFeeAck && gateRes.allowed)
      },
      thread: summarizeThreadV10777(thread),
      message: msgObj
    });
  });

  // 4. POST /api/v10777/threads/:id/assign — Assign thread owner + audit log
  app.post('/api/v10777/threads/:id/assign', async (req, res) => {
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
    const studentId = cleanStr(b.studentId || b.enrolmentId || '');
    const leadId = cleanStr(b.leadId || '');
    const requestedLeadType = cleanStr(b.leadType || b.entityType || '').toUpperCase();
    const isFranReq = requestedLeadType === 'FRANCHISE' || requestedLeadType === 'FRANCHISE_LEAD' || /^FRAN-B2B-/i.test(leadId);
    const mobile10 = cleanStr(b.mobile || b.mobile10 || '').replace(/\D/g, '').slice(-10);
    const contactName = cleanStr(b.name || b.studentName || b.contactName || 'Samyak Contact');
    const branch = cleanStr(b.branch || (rbac.allowedBranches[0] !== 'ALL' && rbac.allowedBranches[0] !== 'FRANCHISE_ALL' ? rbac.allowedBranches[0] : 'RJ - Jaipur - Corporate Office'));

    // Two-Way Hard Isolation on ensure:
    if (rbac.leadTypeScope === 'FRANCHISE_ONLY' && !isFranReq) {
      return res.status(403).json({
        ok: false,
        code: 'FRANCHISE_TEAM_STUDENT_CHAT_ISOLATED',
        error: 'Two-Way Hard Isolation: Franchise Team cannot open Student 10777 WhatsApp threads.'
      });
    }
    if (rbac.leadTypeScope === 'STUDENT_ONLY' && isFranReq) {
      return res.status(403).json({
        ok: false,
        code: 'NON_FRANCHISE_TEAM_B2B_CHAT_ISOLATED',
        error: 'Two-Way Hard Isolation: Non-Franchise Team accounts cannot open Franchise B2B 10777 threads.'
      });
    }

    if (rbac.scope !== 'ALL_BRANCHES' && rbac.scope !== 'FRANCHISE_TEAM_ALL' && !branchMatchesAllowedV10777(branch, rbac.allowedBranches, samyakV700)) {
      return res.status(403).json({
        ok: false,
        code: 'V10777_CROSS_BRANCH_FORBIDDEN',
        error: `Branch isolation: Cannot open 10777 chat for ${branch}.`
      });
    }

    // Search existing matching thread first
    let hit = null;
    for (const t of STATE_V10777.threadsById.values()) {
      if ((studentId && cleanLow(t.matchedStudentId) === cleanLow(studentId)) ||
          (leadId && cleanLow(t.matchedLeadId) === cleanLow(leadId)) ||
          (mobile10.length === 10 && t.mobile10 === mobile10)) {
        if (assertThreadAccess(rbac, t)) { hit = t; break; }
      }
    }
    if (!hit) {
      const tid = 'TH10777-' + (studentId || leadId || mobile10 || Date.now()).replace(/[^A-Za-z0-9]/g, '').slice(0, 18);
      hit = {
        threadId: tid,
        mobile10: mobile10 || '9000000000',
        contactName,
        branch,
        entityType: isFranReq ? 'FRANCHISE_LEAD' : (studentId ? 'STUDENT' : 'LEAD'),
        leadType: isFranReq ? 'FRANCHISE' : 'STUDENT',
        matchedStudentId: isFranReq ? '' : studentId,
        matchedLeadId: leadId,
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
            sender: '10777 Desk',
            text: `Opened 10777 WhatsApp conversation for ${contactName} (${branch})${studentId ? ' · Student ' + studentId : (leadId ? ' · Lead ' + leadId : '')}.`,
            deliveryStatus: 'DELIVERED',
            atIst: nowIstStamp()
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
