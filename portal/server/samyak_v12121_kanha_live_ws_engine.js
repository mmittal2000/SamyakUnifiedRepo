'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.21 (Gate 138C) — REAL-TIME 3D "ASK KANHA v2"
 * SERVER-SIDE GEMINI LIVE API WEBSOCKET BRIDGE (/ws/kanha-live)
 * + <300ms STRUCTURED DIRECT PORTAL ACTIONS + 3-LAYER HARD PRIVACY FIREWALL
 * ============================================================================
 * 1. Authenticates every /ws/kanha-live WebSocket upgrade using the viewer's
 *    verified Samyak RBAC identity (`email`, `realEmail`, `viewAsRole`).
 * 2. Connects server-side to Google Gemini Live API (`BidiGenerateContent`)
 *    using Cloud Run `GEMINI_API_KEY` (NEVER exposed to browser).
 * 3. Registers 5 structured Portal Action tools:
 *      - `navigate_tab`
 *      - `open_form`
 *      - `open_course`
 *      - `query_scoped_kpi`
 *      - `bansuri_spotlight`
 * 4. Enforces strict 3-layer Privacy Firewall across system instructions,
 *    voice/text transcripts, and tool outputs:
 *      (a) No CMD-only branch counts (27, 34, 93, 160, 27-Hub)
 *      (b) No HO-only ownership terminology (Brand-Owned, Partner, JV, Arpita)
 *      (c) No CMD-only salary/ROI/Net-Worth/HQ-Common-Cost figures
 * ============================================================================
 */

const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const privacyKanhaV12115 = require('./samyak_v12115_privacy_firewall_and_kanha_engine');

let cachedGcpMetaTokV12121 = { token: '', expMs: 0 };
function fetchGcpMetadataAccessTokenV12121() {
  if (cachedGcpMetaTokV12121.token && Date.now() < cachedGcpMetaTokV12121.expMs) {
    return Promise.resolve(cachedGcpMetaTokV12121.token);
  }
  return new Promise((resolve) => {
    try {
      const req = http.get(
        {
          host: 'metadata.google.internal',
          path: '/computeMetadata/v1/instance/service-accounts/default/token',
          headers: { 'Metadata-Flavor': 'Google' },
          timeout: 1200
        },
        (res) => {
          if (res.statusCode !== 200) { res.resume(); return resolve(''); }
          const chunks = [];
          res.on('data', (d) => chunks.push(d));
          res.on('end', () => {
            try {
              const j = JSON.parse(Buffer.concat(chunks).toString('utf8'));
              const tok = String((j && j.access_token) || '').trim();
              if (tok) {
                cachedGcpMetaTokV12121 = { token: tok, expMs: Date.now() + Math.min(45000, Math.max(5000, ((Number(j.expires_in) || 60) - 30) * 1000)) };
              }
              resolve(tok);
            } catch (_eP) { resolve(''); }
          });
        }
      );
      req.on('timeout', () => { try { req.destroy(); } catch (_e) {} resolve(''); });
      req.on('error', () => resolve(''));
    } catch (_e) { resolve(''); }
  });
}

const DEFAULT_LIVE_MODELS_V12121 = Object.freeze([
  process.env.GEMINI_KANHA_LIVE_MODEL || 'models/gemini-2.5-flash-native-audio-preview-12-2025',
  'models/gemini-2.5-flash-native-audio-preview'
]);

const ATTACHED_KANHA_WS_SERVERS = new WeakSet();

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

// ----------------------------------------------------------------------------
// 1. 3-LAYER STRICT PRIVACY FIREWALL (EXTENDS v12.1.15 WITH SALARY/ROI LOCK)
// ----------------------------------------------------------------------------
function redactCmdSalaryRoiNetWorthV12121(text) {
  if (typeof text !== 'string' || !text) return text;
  let out = text;
  // Strip explicit rupee amounts tied to salary/CTC/ROI/net-worth/common cost
  out = out.replace(/(?:₹|Rs\.?\s*)[0-9,]+(?:\.\d+)?\s*(?:lakh|lac|cr|k|L)?\s*(?:per\s*month\s*)?(?:salary|salaries|ctc|payroll|common\s*cost|net[\s-]*worth|roi|increment)/gi, 'restricted metric');
  // Strip salary/CTC/ROI/Net-Worth/HQ-Common-Cost phrases and standalone terms
  out = out.replace(/\b(?:staff\s*net[\s-]*worth|net[\s-]*worth\s*matrix|net[\s-]*worth|roi\s*matrix|staff\s*roi|\broi\b|salary\s*slab|monthly\s*salary|annual\s*ctc|staff\s*salary|salaries|salary|\bctc\b|payroll\s*cost|payroll|increment\s*%|hike\s*%|pip\s*list|exit\s*risk\s*score|hq\s*common\s*cost|allocated\s*common\s*cost|common\s*cost|dual[\s-]*layer\s*p&l|net\s*profit\s*after\s*common)\b/gi, 'restricted metric');
  // Strip standalone branch-count variants like "27-Hub", "27 Hubs", "34 Centers", "160 total", "93 Partner"
  out = out.replace(/\b(?:27|28|34|36|93|108|116|117|126\+?|\d{2,3}\+?)\s*[-–]?\s*(?:hub|hubs|center|centers|centre|centres|branch|branches|coco|foco|partner|partners|total)\b/gi, (m, _g, _o) => {
    return /\b(?:27|28|34|36|93|108|116|117|126|133|144|148|150|160|164)\b/i.test(m) ? 'Samyak center' : m;
  });
  out = out.replace(/\b(?:total\s*(?:of\s*)?|across\s*)(?:27|28|34|36|93|108|116|117|126|133|144|148|150\+?|160|164)\b/gi, 'across Samyak centers');
  // Strip HO-only ownership keywords unconditionally for non-CMD / View-As
  out = out.replace(/\b(?:Brand[\s-]*Owned|Arpita(?:'s)?|Joint[\s-]*Ventures?|\bJVs?\b|Partner[\s-]*Owned|Franchise\s*Partners?|Partners?|\bCOCO\b|\bFOCO\b)\b/gi, 'Samyak center');
  out = out.replace(/\s{2,}/g, ' ').trim();
  return out;
}

function applyFullKanhaPrivacyFirewallV12121(text, flags) {
  if (typeof text !== 'string' || !text) return text;
  if (flags && flags.isRealCmdNotViewAs) return text;
  const effFlags = Object.assign({ isBranchCountVisible: false, isHoTerminologyAllowed: false }, flags || {});
  let out = privacyKanhaV12115.applyPrivacyFirewallsToTextV12115(text, effFlags);
  out = redactCmdSalaryRoiNetWorthV12121(out);
  out = privacyKanhaV12115.redactBranchCountsV12115(out);
  out = privacyKanhaV12115.redactOwnershipTerminologyV12115(out);
  return out;
}

function sanitizeKanhaPayloadV12121(obj, flags, depth = 0) {
  if (depth > 8 || obj == null) return obj;
  if (flags && flags.isRealCmdNotViewAs) return obj;
  if (typeof obj === 'string') return applyFullKanhaPrivacyFirewallV12121(obj, flags);
  if (Array.isArray(obj)) return obj.map((v) => sanitizeKanhaPayloadV12121(v, flags, depth + 1));
  if (typeof obj === 'object') {
    const blockedKeys = new Set([
      'centersCount', 'activeBranchesCount', 'totalBranches', 'adminBranchCounts',
      'franchiseOperating', 'franchiseAgreements', 'networkCount', 'hubCount',
      'salaryRs', 'monthlySalaryRs', 'ctcRs', 'netWorthScore', 'roiRatio', 'hqCommonCostRs',
      'allocatedCommonCostRs', 'netProfitAfterCommonRs', 'staffPayrollRs'
    ]);
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (blockedKeys.has(k)) {
        out[k] = null;
      } else if (['email', 'realEmail', 'tab', 'subTab', 'formId', 'tool', 'selector', 'enrolmentId', 'enrollmentId', 'callId', 'type', 'kind', 'id', 'target'].includes(k)) {
        out[k] = v;
      } else {
        out[k] = sanitizeKanhaPayloadV12121(v, flags, depth + 1);
      }
    }
    return out;
  }
  return obj;
}

// ----------------------------------------------------------------------------
// 2. GEMINI LIVE API 5 STRUCTURED PORTAL ACTION TOOL DECLARATIONS
// ----------------------------------------------------------------------------
const KANHA_LIVE_TOOL_DECLARATIONS_V12121 = Object.freeze([
  {
    name: 'navigate_tab',
    description: 'Immediately open a Portal top tab or sub-tab (zero clarifying questions). Use for Leads, Students, Student 360, Certificates, Franchise, Fees/Hisab, Courses & Fees, Admin, Tasks, or Home.',
    parameters: {
      type: 'OBJECT',
      properties: {
        tab: { type: 'STRING', description: 'Top tab ID: HOME, LEADS, STUDENTS, FRANCHISE, ADMIN, TASKS, FORMS' },
        subTab: { type: 'STRING', description: 'Optional sub-tab ID: DIRECTORY, CASH_HISAB, ATTENDANCE_QA, CERTIFICATES, FEES, ALL_FORMS, SUBMITTED_FORMS, CORRECTIONS, QUEUE, VOICE_STUDIO, STAFF_HR' },
        label: { type: 'STRING', description: 'Short friendly label for toast confirmation' }
      },
      required: ['tab']
    }
  },
  {
    name: 'open_form',
    description: 'Immediately open one of the 14 operational forms (zero clarifying questions). Use for New Student Admission, Due Fee Receipt, Cash Settlement, Center Expense, Certificate CCF, Brand/Govt Exam, Student Transfer, Correction, Books, Loan EMI, Trainer Request, Walk-In Lead, Staff Onboarding, Staff Leave.',
    parameters: {
      type: 'OBJECT',
      properties: {
        formId: {
          type: 'STRING',
          description: 'Canonical form ID: NEW_ADMISSION, DUE_RECEIPT, CASH_SETTLEMENT, CENTER_EXPENSE, CERTIFICATE_CCF, BRAND_GOVT_EXAM, BRANCH_BATCH_TRANSFER, DATA_FEE_CORRECTION, BOOK_STUDY_KIT, STUDENT_LOAN_NBFC, REQUEST_TRAINER, WALKIN_QUICK_LEAD, STAFF_ONBOARDING, STAFF_LEAVE'
        },
        enrolmentId: { type: 'STRING', description: 'Optional student enrollment ID like 2612-21005 to prefill' }
      },
      required: ['formId']
    }
  },
  {
    name: 'open_course',
    description: 'Search and open a specific Samyak course inside Courses & Fees catalog (e.g. Python, Tally, Data Science, AutoCAD, RS-CIT, MERN, Excel, Digital Marketing).',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: { type: 'STRING', description: 'Course search query string' }
      },
      required: ['query']
    }
  },
  {
    name: 'query_scoped_kpi',
    description: 'Fetch live role-scoped PostgreSQL KPIs (today collection, monthly MTD collection/target, pending leads & due fees, green benchmark pace, or a single student enrollment fee ledger). Strictly privacy-firewalled.',
    parameters: {
      type: 'OBJECT',
      properties: {
        metric: { type: 'STRING', description: 'Metric key: TODAY_COLLECTION, MTD_COLLECTION, PENDING_DUES_LEADS, GREEN_BENCHMARK, STUDENT_LEDGER' },
        enrollmentId: { type: 'STRING', description: 'Optional student enrollment ID (e.g. 2604-21674) when metric=STUDENT_LEDGER' }
      },
      required: ['metric']
    }
  },
  {
    name: 'bansuri_spotlight',
    description: 'Briefly highlight a target UI element or KPI bar with a non-blocking golden Bansuri spotlight ring (e.g. #smyk12118GreenBenchmarkBar, #smyk700TopNavBar, #smyk751SubmitFormBtn).',
    parameters: {
      type: 'OBJECT',
      properties: {
        selector: { type: 'STRING', description: 'CSS selector of the target element to spotlight' },
        label: { type: 'STRING', description: 'Short friendly Hinglish callout label' }
      },
      required: ['selector']
    }
  }
]);

// v12.1.27: Live Index of all 399 Official Courses & 164 Branches for Accurate Entity Routing (Zero Tally Misfire!)
const KANHA_COURSE_CATALOG_V12127 = (() => {
  try {
    const d = require('./seed_fees_v259.json');
    const arr = Array.isArray(d && d.courses) ? d.courses : [];
    return arr.map(c => ({
      code: cleanStr(c.code || c.id || ''),
      name: cleanStr(c.name || c.title || c.courseName || ''),
      low: cleanStr(c.name || c.title || c.courseName || '').toLowerCase(),
      category: cleanStr(c.category || c.domain || ''),
      duration: cleanStr(c.duration || ''),
      metroRs: Number(c.metro || c.officialSheetMaxMetroRs || 0),
      nonMetroRs: Number(c.nonMetro || c.officialSheetMaxNonMetroRs || 0),
      cert: cleanStr(c.cert || ''),
      teachingModes: cleanStr(c.teachingModes || ''),
      isArchived: Boolean(c.isArchived)
    })).filter(c => c.name);
  } catch (_e) { return []; }
})();

const KANHA_BRANCH_CATALOG_V12127 = (() => {
  try {
    const d = require('./seed_active_india_branches_v750.json');
    return Array.isArray(d && d.branches) ? d.branches.map(b => cleanStr(b)).filter(Boolean) : [];
  } catch (_e) { return []; }
})();

function normalizeKanhaQueryV12138g(rawText) {
  let out = cleanStr(rawText);
  if (!out) return '';
  const pairs = [
    [/(?:फ्रेंचाइजी|फ्रैंचाइजी|फ्रेंचाइज़ी|फ्रैंचाइज़ी|फ्रेंचाइज)/gu, ' franchise '],
    [/(?:लीड्स|लीड|इन्क्वायरी|इंक्वायरी)/gu, ' leads '],
    [/(?:कहां पर है|कहाँ पर है|कहां है|कहाँ है|किधर है|कहा है)/gu, ' kahan hai open show '],
    [/(?:खोलो|खोलिए|खोलें|दिखाओ|दिखाइए|दिखाएं|ले चलो|बताओ|बताइए)/gu, ' open show '],
    [/(?:डिजिटल मार्केटिंग)/gu, ' digital marketing '],
    [/(?:डेटा साइंस|डाटा साइंस)/gu, ' data science '],
    [/(?:डेटा एनालिटिक्स|डाटा एनालिटिक्स)/gu, ' data analytics '],
    [/(?:फुल स्टैक)/gu, ' full stack '],
    [/(?:टैली प्राइम|टैली)/gu, ' tally '],
    [/(?:पायथन|पाइथन)/gu, ' python '],
    [/(?:कोर्सेस|कोर्स)/gu, ' course '],
    [/(?:फीस|फी|फिस|शुल्क)/gu, ' fee '],
    [/(?:ड्यूरेशन|अवधि|कितने महीने|कितने समय)/gu, ' duration '],
    [/(?:पेंडिंग)/gu, ' pending '],
    [/(?:अप्रूवल्स|अप्रूवल|मंजूरी)/gu, ' approval '],
    [/(?:स्टूडेंट्स|स्टूडेंट|छात्र)/gu, ' students '],
    [/(?:एडमिशन|दाखिला)/gu, ' admission '],
    [/(?:ब्रांड[\s-]*ओन्ड)/gu, ' brand-owned '],
    [/(?:कलेक्शन|वसूली)/gu, ' collection '],
    [/(?:आज का|आज की|आज)/gu, ' aaj today '],
    [/(?:टास्क्स|टास्क|काम)/gu, ' tasks '],
    [/(?:सर्टिफिकेट|डिप्लोमा)/gu, ' certificate '],
    [/(?:हिसाब|खर्चा|एक्सपेंस|कैश)/gu, ' hisab expense cash '],
    [/(?:अटेंडेंस|पंच|छुट्टी)/gu, ' attendance punch leave '],
    [/(?:रॉयल्टी)/gu, ' royalty '],
    [/(?:सपोर्ट|टिकट)/gu, ' ticket support ']
  ];
  for (const [re, rep] of pairs) {
    out = out.replace(re, rep);
  }
  return out.replace(/\s+/g, ' ').trim();
}

function stripLeadRadheV12127(text) {
  return String(text || '').replace(/^\s*Radhe\s+Radhe[,!.\s🙏-]*/i, '').trim();
}

function formatCourseCatalogHitV12138g(queryLabel, catHit) {
  const nonMetro = catHit && catHit.nonMetroRs ? catHit.nonMetroRs : 0;
  const metro = catHit && catHit.metroRs ? catHit.metroRs : 0;
  const dur = (catHit && catHit.duration) || '';
  return {
    query: queryLabel,
    matchedCourseName: catHit ? catHit.name : queryLabel,
    code: (catHit && catHit.code) || '',
    duration: dur,
    nonMetroRs: nonMetro,
    metroRs: metro,
    cert: (catHit && catHit.cert) || '',
    teachingModes: (catHit && catHit.teachingModes) || '',
    catalogSize: KANHA_COURSE_CATALOG_V12127.length
  };
}

function pickBestCourseHitV12138g(searchLow) {
  const active = KANHA_COURSE_CATALOG_V12127.filter(c => !c.isArchived && c.low.includes(searchLow));
  const poolList = active.length ? active : KANHA_COURSE_CATALOG_V12127.filter(c => c.low.includes(searchLow));
  if (!poolList.length) return null;
  // Prefer flagship tracks with both fee & duration populated (e.g. SMYK-073 for Digital Marketing)
  const priced = poolList.filter(c => (c.nonMetroRs > 0 || c.metroRs > 0) && c.duration);
  if (priced.length) return priced[0];
  return poolList[0];
}

function extractExactCourseQueryV12127(rawText) {
  const q = normalizeKanhaQueryV12138g(rawText);
  if (!q) return null;
  const low = q.toLowerCase();
  // Explicit common multi-word course patterns checked longest-first so "Digital Marketing course" NEVER misfires to "Tally"!
  const PRIORITY_COURSES = [
    'Digital Marketing', 'Data Science', 'Data Analytics', 'Full Stack', 'MERN Stack', 'Mean Stack',
    'Graphic Design', 'Video Editing', 'Interior Design', 'Web Designing', 'Web Development',
    'Cyber Security', 'Ethical Hacking', 'Cloud Computing', 'Machine Learning', 'Artificial Intelligence',
    'Spoken English', 'Business Analytics', 'Software Testing', 'Mobile App Development',
    'TallyPrime', 'Tally', 'AutoCAD', 'SolidWorks', 'Revit', '3ds Max', 'Power BI', 'Tableau',
    'Python', 'Java', 'React', 'Node.js', 'Angular', 'PHP', 'SQL', 'Oracle', 'SAP', 'AWS', 'Azure', 'DevOps',
    'RS-CIT', 'RSCIT', 'PGDCA', 'DCA', 'CCC', 'O-Level', 'ADFA', 'ADCA', 'ADCE', 'ADID', 'ADHRM',
    'UI/UX', 'Photoshop', 'Illustrator', 'CorelDraw', 'After Effects', 'Premiere Pro', 'Excel', 'MS Office', 'C++'
  ];
  for (const pc of PRIORITY_COURSES) {
    const escRe = pc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    if (new RegExp(`(^|[^a-z0-9])${escRe}([^a-z0-9]|$)`, 'i').test(q)) {
      const catHit = pickBestCourseHitV12138g(pc.toLowerCase());
      return formatCourseCatalogHitV12138g(pc, catHit);
    }
  }
  // Dynamic match against all 399 Official Courses when user mentions "course", "fees", "syllabus", "brochure", or "diploma"
  const isNavNonCourse = /\b(tasks?|my\s*tasks?|leads?|pipeline|students?|student\s*360|franchise|hisab|accounts?|recurring|attendance|payroll|salary|tickets?|helpdesk)\b/i.test(low) &&
    !/\b(course|courses|syllabus|brochure|diploma)\b/i.test(low);
  if (!isNavNonCourse && /\b(course|fees?|syllabus|brochure|diploma|training|classes?|khol[a-z]*|dikha[a-z]*|open|show|search)\b/i.test(low)) {
    const cleanedSubject = low
      .replace(/\b(please|plz|mujhe|show|open|search|find|tell|about|kholo|khol|dikhao|dikha|batao|bata|course|courses|fees?|fee|structure|syllabus|brochure|pdf|details?|duration|aur|kitna|kitni|kya|hai|ka|ki|ke|mein|me|for|of|the|a|an|my|mera|meri|aaj|today|pending|list|status|report|all|tasks?|leads?|students?)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleanedSubject.length >= 3) {
      let best = null;
      let bestScore = 0;
      const toks = cleanedSubject.split(' ').filter(t => t.length >= 3);
      for (const c of KANHA_COURSE_CATALOG_V12127) {
        let sc = 0;
        if (c.low.includes(cleanedSubject)) sc += 50;
        for (const t of toks) {
          if (c.low.includes(t)) sc += 10;
        }
        if (sc > bestScore) { bestScore = sc; best = c; }
      }
      if (best && bestScore >= 10) {
        const displayQ = cleanedSubject.replace(/\b\w/g, ch => ch.toUpperCase());
        return formatCourseCatalogHitV12138g(displayQ, best);
      }
    }
  }
  return null;
}

// ----------------------------------------------------------------------------
// 3. ULTRA-FAST (<5ms) DIRECT PORTAL ACTION CLASSIFIER (ZERO 2-QUESTION QUIZZES)
// ----------------------------------------------------------------------------
function classifyDirectPortalActionV12121(rawText, flags) {
  const q = normalizeKanhaQueryV12138g(rawText);
  if (!q) return null;
  const low = q.toLowerCase();
  const eidMatch = q.match(/\b(\d{4}\s*-\s*\d{4,6})\b/);
  const enrolmentId = eidMatch ? eidMatch[1].replace(/\s+/g, '') : '';

  // Block CMD-only salary / ROI / Net-Worth / Common Cost queries for non-CMD & View As IMMEDIATELY!
  if ((!flags || !flags.isRealCmdNotViewAs) && /\b(salary|salaries|ctc|payroll|net\s*worth|roi\s*matrix|staff\s*roi|increment|hike|common\s*cost|dual[\s-]*layer\s*p&l|hq\s*overhead|how\s*many\s*(?:branch|branches|center|centers|hub|hubs)|kitni\s*branch|kitne\s*center|brand[\s-]*owned|arpita|joint\s*venture|\bjv\b)\b/i.test(low)) {
    return {
      blockedByPrivacyFirewall: true,
      tool: null,
      args: null,
      intent: 'PRIVACY_FIREWALL_BLOCKED',
      reply: 'Ye details sirf authorized leadership ke liye restricted hain. Main aapke center ke leads, admissions, due fees, certificates ya daily tasks mein turant madad kar sakta hoon!'
    };
  }

  // 1. Direct `open_form` intents (highest priority for operational speed!)
  if (/\b(new\s*admission|naya\s*admission|admission\s*form|admit\s*student|student\s*admission)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'NEW_ADMISSION', enrolmentId },
      intent: 'DIRECT_OPEN_FORM',
      reply: 'New Student Admission form turant khol diya hai — details bharke submit karein!'
    };
  }
  if (/\b(due\s*fee|due\s*receipt|installment\s*receipt|due\s*form|bakaya\s*fee|fee\s*receipt\s*form)\b/i.test(low) && !/\b(how\s*much|kitna|kitni|total\s*due|list|report)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'DUE_RECEIPT', enrolmentId },
      intent: 'DIRECT_OPEN_FORM',
      reply: enrolmentId
        ? `Due Fee Receipt form ${enrolmentId} ke saath khol diya hai!`
        : 'Due Fee Receipt form turant khol diya hai — Student ID ya Mobile daalein!'
    };
  }
  if (/\b(cash\s*settlement|cash\s*deposit\s*form|hisab\s*settlement\s*form|note\s*counter)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'CASH_SETTLEMENT', enrolmentId: '' },
      intent: 'DIRECT_OPEN_FORM',
      reply: 'Cash Settlement & Note Counter form khol diya hai!'
    };
  }
  if (/\b(center\s*expense|expense\s*form|expense\s*voucher|kharcha\s*form|bill\s*entry)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'CENTER_EXPENSE', enrolmentId: '' },
      intent: 'DIRECT_OPEN_FORM',
      reply: 'Center Expense Voucher form turant khol diya hai!'
    };
  }
  if (/\b(brand\s*exam|govt\s*exam|nsdc\s*form|rkcl\s*form|tally\s*exam)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'BRAND_GOVT_EXAM', enrolmentId },
      intent: 'DIRECT_OPEN_FORM',
      reply: 'Brand & Govt Exam form khol diya hai!'
    };
  }
  if (/\b(ccf\s*form|certificate\s*form|apply\s*certificate)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'CERTIFICATE_CCF', enrolmentId },
      intent: 'DIRECT_OPEN_FORM',
      reply: 'Certificate & CCF form turant khol diya hai!'
    };
  }
  if (/\b(branch\s*transfer|student\s*transfer|batch\s*transfer)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'BRANCH_BATCH_TRANSFER', enrolmentId },
      intent: 'DIRECT_OPEN_FORM',
      reply: 'Student Branch/Batch Transfer form khol diya hai!'
    };
  }
  if (/\b(correction\s*form|fee\s*correction|due\s*extension)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'DATA_FEE_CORRECTION', enrolmentId },
      intent: 'DIRECT_OPEN_FORM',
      reply: 'Data & Fee Correction form khol diya hai!'
    };
  }
  if (/\b(leave\s*form|chhutti|apply\s*leave|staff\s*leave)\b/i.test(low)) {
    return {
      tool: 'open_form',
      args: { formId: 'STAFF_LEAVE', enrolmentId: '' },
      intent: 'DIRECT_OPEN_FORM',
      reply: 'Staff Leave form turant khol diya hai!'
    };
  }
  if (/\b(samyak\s*pulse|punch\s*in|punch\s*out|punch\s*admin|kiosk\s*mode)\b/i.test(low)) {
    const mode = /admin/i.test(low) ? 'punch_admin' : (/kiosk/i.test(low) ? 'kiosk' : 'punch');
    return {
      tool: 'navigate_tab',
      args: { tab: 'HR', subTab: 'PULSE', pulseMode: mode, label: 'Samyak Pulse' },
      intent: 'DIRECT_OPEN_PULSE',
      reply: `Samyak Pulse (${mode}) ready hai — Staff Daily Punch (/?form=punch, Branch Wi-Fi NOT mandatory), Kiosk (/?form=kiosk), aur HR Pulse Admin Desk (/?form=punch_admin) 1 click mein khol sakte hain!`
    };
  }
  if (/\b(all\s*forms|sab\s*forms|forms\s*tab|forms\s*khol[a-z]*)\b/i.test(low)) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'STUDENTS', subTab: 'ALL_FORMS', label: 'All Operational Forms (14)' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: 'All Operational Forms studio khol diya hai!'
    };
  }

  // 2. Direct `open_course` intents grounded in all 399 Official Courses (extract exact entity BEFORE navigating!)
  const exactCourse = extractExactCourseQueryV12127(q);
  if (exactCourse && !enrolmentId) {
    const feeParts = [];
    if (exactCourse.nonMetroRs > 0) feeParts.push(`₹${Number(exactCourse.nonMetroRs).toLocaleString('en-IN')} Non-Metro`);
    if (exactCourse.metroRs > 0) feeParts.push(`₹${Number(exactCourse.metroRs).toLocaleString('en-IN')} Metro`);
    const feeStr = feeParts.length ? `official fee ${feeParts.join(' / ')}` : 'official fee catalog ke mutabik hai';
    const durStr = exactCourse.duration ? `duration ${exactCourse.duration}` : 'standard batch duration';
    const replyMsg = `${exactCourse.matchedCourseName}${exactCourse.code ? ` (${exactCourse.code})` : ''} ki ${durStr} hai aur ${feeStr}${exactCourse.cert ? ` (${exactCourse.cert})` : ''}. Courses & Fees catalog mein "${exactCourse.query}" filter khol diya hai!`;
    return {
      tool: 'open_course',
      args: {
        query: exactCourse.query,
        search: exactCourse.query,
        matchedCourseName: exactCourse.matchedCourseName,
        code: exactCourse.code,
        duration: exactCourse.duration,
        nonMetroRs: exactCourse.nonMetroRs,
        metroRs: exactCourse.metroRs,
        domain: 'ALL'
      },
      intent: 'DIRECT_OPEN_COURSE',
      reply: replyMsg
    };
  }

  // 3. Direct `navigate_tab` intents
  if (!/\bfranchise\b/i.test(low) && /\b(leads?|pipeline|hot\s*queue|follow[\s-]*ups?)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|page)\b/i.test(low)) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'LEADS', subTab: 'QUEUE', label: 'Leads Pipeline' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: 'Leads workspace khol diya hai — kisi bhi row par click karke actions expand karein!'
    };
  }
  if (/\b(certificates?|certs?|diploma)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|queue)\b/i.test(low) && !enrolmentId) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'STUDENTS', subTab: 'CERTIFICATES', label: 'Certificates & Placements' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: 'Certificates Command Center khol diya hai!'
    };
  }
  if (/\bfranchise\b/i.test(low) && /\broyalty\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|calculator)\b/i.test(low)) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'FRANCHISE', subTab: 'ROYALTY_CALC', label: 'Franchise Royalty Calculator' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: 'Franchise Monthly Royalty Calculator (11% + 18% GST + ₹354 SIM) khol diya hai!'
    };
  }
  if (/\b(student\s*360|students?\s*tab|admissions?\s*&?\s*batches|students?\s*list)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|page)\b/i.test(low)) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'STUDENTS', subTab: 'DIRECTORY', label: 'Student 360°' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: 'Student 360° directory khol diya hai!'
    };
  }
  if (/\b(courses?\s*&?\s*fees?|course\s*catalog|fee\s*structure|fees?\s*list)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab)\b/i.test(low)) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'STUDENTS', subTab: 'COURSES_FEES', label: 'Courses & Fees Catalog' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: '399-Course Catalog & Fees workspace khol diya hai!'
    };
  }
  if (/\b(submitted\s*forms?|fees?\s*&?\s*receipts?|hisab|passbook)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab)\b/i.test(low)) {
    const sub = /submitted/i.test(low) ? 'SUBMITTED_FORMS' : 'CASH_HISAB';
    return {
      tool: 'navigate_tab',
      args: { tab: 'STUDENTS', subTab: sub, label: sub === 'SUBMITTED_FORMS' ? 'Submitted Forms' : 'Fees & Receipts' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: sub === 'SUBMITTED_FORMS' ? 'Submitted Forms (30d) khol diya hai!' : 'Fees & Receipts Passbook khol diya hai!'
    };
  }
  if (/\b(attendance|batches|academic\s*qa)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab)\b/i.test(low)) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'STUDENTS', subTab: 'ATTENDANCE_QA', label: 'Attendance & Batches' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: 'Attendance & Batches workspace khol diya hai!'
    };
  }
  if (/\b(tasks?|my\s*tasks?|to-?do|action\s*queue)\b/i.test(low) && /\b(khol|dikha|open|show|go\s*to|le\s*chal|tab)\b/i.test(low)) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'TASKS', subTab: 'DEFAULT', label: 'Tasks & Actions' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: 'Aapke Tasks & Actions khol diye hain!'
    };
  }
  if (/\b(home|dashboard|pulse)\b/i.test(low) && /\b(khol|dikha|open|show|go\s*to|le\s*chal|tab)\b/i.test(low)) {
    return {
      tool: 'navigate_tab',
      args: { tab: 'HOME', subTab: 'DEFAULT', label: 'Home Pulse' },
      intent: 'DIRECT_NAVIGATE_TAB',
      reply: 'Home dashboard khol diya hai!'
    };
  }

  // 4. Direct `bansuri_spotlight` intent
  if (/\b(spotlight|highlight|bansuri|flute\s*bar|green\s*bar|kaha\s*hai|where\s*is)\b/i.test(low) && /\b(bansuri|flute|green\s*bar|benchmark\s*bar|mor\s*pankh)\b/i.test(low)) {
    return {
      tool: 'bansuri_spotlight',
      args: { selector: '#smyk12118GreenBenchmarkBar', label: 'Bansuri 7-Day Pace Bar' },
      intent: 'DIRECT_SPOTLIGHT',
      reply: 'Upar Bansuri Flute bar par spotlight laga diya hai — hover karke apna live score dekhein!'
    };
  }

  return null;
}

// ----------------------------------------------------------------------------
// 4. SERVER-SIDE SCOPED KPI EXECUTOR FOR LIVE WEBSOCKET TOOL CALLS
// ----------------------------------------------------------------------------
async function executeScopedKpiToolV12121(args, flags, viewer, deps) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const pool = getPool();
  const metric = cleanStr(args && args.metric).toUpperCase() || 'TODAY_COLLECTION';
  const primaryBranch = cleanStr((viewer && (viewer.primaryBranch || (Array.isArray(viewer.allowedBranches) && viewer.allowedBranches[0]))) || '');
  const brLow = cleanLow(primaryBranch);
  const roleStr = cleanStr(flags.viewAsRole || (viewer && viewer.role) || (flags.isRealCmdNotViewAs ? 'CMD' : 'COUNSELOR')).toUpperCase();
  const isAllScope = Boolean(flags.isRealCmdNotViewAs || (!flags.isViewAs && /sub_?admin|accounts/i.test(roleStr)));
  const istNow = new Date(Date.now() + 19800000);
  const todayYmd = istNow.toISOString().slice(0, 10);
  const monthPrefix = todayYmd.slice(0, 7);
  const fmtRs = (n) => `₹${Math.round(Number(n || 0)).toLocaleString('en-IN')}`;

  try {
    if (metric === 'STUDENT_LEDGER' && args && args.enrollmentId) {
      const studentLedger = require('./samyak_v12119_canonical_student_fee_ledger_engine');
      const normEid = studentLedger.normalizeEnrollmentIdV12119(args.enrollmentId);
      const ledg = (pool && normEid) ? await studentLedger.getCanonicalStudentFeeByIdV12119(pool, normEid).catch(() => null) : null;
      if (!ledg) {
        return sanitizeKanhaPayloadV12121({ ok: true, metric, found: false, summary: `Enrollment ${normEid} live ledger mein nahi mila.` }, flags);
      }
      const allowedBranch = isAllScope || (brLow && cleanLow(ledg.branch).includes(brLow));
      if (!allowedBranch) {
        return sanitizeKanhaPayloadV12121({ ok: false, forbidden: true, summary: `Student ${normEid} aapki branch scope ke bahar hai.` }, flags);
      }
      return sanitizeKanhaPayloadV12121({
        ok: true,
        metric,
        enrollmentId: ledg.enrolmentId,
        studentName: ledg.studentName,
        branch: ledg.branch,
        totalFeeRs: ledg.totalFeeRs,
        feesPaidRs: ledg.feesPaidRs,
        balanceDueRs: ledg.balanceDueRs,
        summary: `${ledg.studentName} (${ledg.enrolmentId}): Total ${fmtRs(ledg.totalFeeRs)}, Paid ${fmtRs(ledg.feesPaidRs)}, Balance Due ${fmtRs(ledg.balanceDueRs)}.`
      }, flags);
    }

    if (metric === 'GREEN_BENCHMARK') {
      const brainMod = deps.samyakV1110Brain || require('./samyak_v1110_samyak_brain_mv_engine');
      const eff = await brainMod.computeEfficiencyBenchmarkV12118(pool, {
        email: flags.email || flags.realEmail || 'staff@samyakinfotech.com',
        role: roleStr,
        isCmd: flags.isRealCmdNotViewAs,
        canViewAllBranches: isAllScope,
        primaryBranch
      }, deps);
      return sanitizeKanhaPayloadV12121({
        ok: true,
        metric,
        userScorePct: eff.userScorePct,
        greenTargetPct: eff.greenTargetPct,
        summary: `Aapka 7-day pace ${eff.userScorePct}% hai, 7-Day Green benchmark ${eff.greenTargetPct}% par hai.`
      }, flags);
    }

    if (metric === 'MTD_COLLECTION') {
      const truthH = require('./samyak_v1212_brand_owned_truth_helper');
      let mtdRs = 0;
      let targetRs = 300000;
      if (pool && typeof pool.query === 'function') {
        if (isAllScope) {
          const pgT = await truthH.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd: todayYmd }).catch(() => null);
          if (pgT && pgT.ok && pgT.brandOwned) {
            mtdRs = Number(pgT.brandOwned.collectedRs || 0);
            targetRs = Number(pgT.brandOwned.monthlyBenchmarkRs || 8220000);
          }
        } else {
          const bmk = truthH.getCanonicalBenchmarkRsV1212 ? truthH.getCanonicalBenchmarkRsV1212(primaryBranch) : 0;
          targetRs = bmk > 0 ? bmk : 300000;
          const mQ = await pool.query(`
            SELECT COALESCE(SUM(amount), 0)::bigint AS tot_rs
            FROM fee_receipts
            WHERE amount > 0
              AND COALESCE(student_name,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
              AND COALESCE(payload_json->>'voided','false') <> 'true'
              AND COALESCE(NULLIF(SUBSTRING(submitted_date_ist,1,7),''), TO_CHAR(COALESCE(receipt_date::timestamptz, created_at) AT TIME ZONE 'Asia/Kolkata','YYYY-MM')) = $1
              AND ($2 <> '' AND LOWER(COALESCE(NULLIF(branch_label,''), branch_code, '')) LIKE ('%' || $2 || '%'))
          `, [monthPrefix, brLow]).catch(() => ({ rows: [{}] }));
          mtdRs = Number((mQ.rows && mQ.rows[0] && mQ.rows[0].tot_rs) || 0);
        }
      }
      const pct = targetRs > 0 ? Math.round((mtdRs / targetRs) * 100) : 0;
      return sanitizeKanhaPayloadV12121({
        ok: true,
        metric,
        monthPrefix,
        mtdCollectionRs: mtdRs,
        targetRs,
        attainmentPct: pct,
        summary: `Is mahine (${monthPrefix}) ${fmtRs(mtdRs)} collect hua hai (target ${fmtRs(targetRs)} ka ${pct}%).`
      }, flags);
    }

    if (metric === 'PENDING_DUES_LEADS') {
      let hotLeads = 0;
      let openDueStudents = 0;
      let openDueRs = 0;
      if (pool && typeof pool.query === 'function') {
        const [lQ, dQ] = await Promise.all([
          pool.query(`
            SELECT COUNT(*)::int AS cnt FROM mumbai_leados_leads_v530
            WHERE COALESCE(is_canary, FALSE) = FALSE
              AND (UPPER(COALESCE(bucket,''))='HOT' OR UPPER(COALESCE(stage,'')) IN ('NEW','HOT','HOT FOLLOW-UP','CALLBACK SCHEDULED'))
              AND ($1::boolean = TRUE OR LOWER(COALESCE(owner_email,'')) = $2 OR ($3 <> '' AND LOWER(COALESCE(branch_canon,'')) LIKE ('%' || $3 || '%')))
          `, [isAllScope, flags.email || '', brLow]).catch(() => ({ rows: [{}] })),
          pool.query(`
            SELECT COUNT(*)::int AS cnt, COALESCE(SUM(canonical_balance_due), 0)::bigint AS due_rs
            FROM v_canonical_student_fee_ledger
            WHERE UPPER(COALESCE(status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED')
              AND canonical_balance_due > 0
              AND ($1::boolean = TRUE OR ($2 <> '' AND LOWER(COALESCE(branch_name, branch_code, '')) LIKE ('%' || $2 || '%')))
          `, [isAllScope, brLow]).catch(() => ({ rows: [{}] }))
        ]);
        hotLeads = Number((lQ.rows && lQ.rows[0] && lQ.rows[0].cnt) || 0);
        openDueStudents = Number((dQ.rows && dQ.rows[0] && dQ.rows[0].cnt) || 0);
        openDueRs = Number((dQ.rows && dQ.rows[0] && dQ.rows[0].due_rs) || 0);
      }
      return sanitizeKanhaPayloadV12121({
        ok: true,
        metric,
        hotLeads,
        openDueStudents,
        openDueRs,
        summary: `Abhi ${hotLeads} hot pending leads hain aur ${openDueStudents} students ke ${fmtRs(openDueRs)} dues open hain.`
      }, flags);
    }

    // Default: TODAY_COLLECTION
    let todayRs = 0;
    let todayCnt = 0;
    if (pool && typeof pool.query === 'function') {
      const tQ = await pool.query(`
        SELECT COALESCE(SUM(amount), 0)::bigint AS tot_rs, COUNT(*)::int AS cnt
        FROM fee_receipts
        WHERE amount > 0
          AND COALESCE(student_name,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe)'
          AND COALESCE(receipt_no,'') !~* '^(FEE-|SH1046-|SH1047-|PGADM-)'
          AND COALESCE(payload_json->>'voided','false') <> 'true'
          AND COALESCE(NULLIF(SUBSTRING(submitted_date_ist,1,10),''), TO_CHAR(COALESCE(receipt_date::timestamptz, created_at) AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD')) = $1
          AND ($2::boolean = TRUE OR ($3 <> '' AND LOWER(COALESCE(NULLIF(branch_label,''), branch_code, '')) LIKE ('%' || $3 || '%')))
      `, [todayYmd, isAllScope, brLow]).catch(() => ({ rows: [{}] }));
      todayRs = Number((tQ.rows && tQ.rows[0] && tQ.rows[0].tot_rs) || 0);
      todayCnt = Number((tQ.rows && tQ.rows[0] && tQ.rows[0].cnt) || 0);
    }
    return sanitizeKanhaPayloadV12121({
      ok: true,
      metric: 'TODAY_COLLECTION',
      todayYmd,
      todayCollectionRs: todayRs,
      todayReceiptsCount: todayCnt,
      summary: `Aaj (${todayYmd}) total ${fmtRs(todayRs)} collection hua hai (${todayCnt} verified receipts).`
    }, flags);
  } catch (err) {
    return sanitizeKanhaPayloadV12121({ ok: false, metric, summary: 'Live data check karne mein temporary delay aaya.' }, flags);
  }
}

// ----------------------------------------------------------------------------
// 5. ROLE-SCOPED & PRIVACY-FIREWALLED GEMINI LIVE SYSTEM INSTRUCTION
// ----------------------------------------------------------------------------
function buildKanhaLiveSystemInstructionV12121(flags, viewer, mergedKnowledge) {
  const displayName = cleanStr((viewer && viewer.displayName) || flags.email || 'Team Member');
  const firstName = (() => {
    const raw = displayName.replace(/^(mr\.?|mrs\.?|ms\.?|dr\.?|cmd|jp\s*-|rj\s*-)\s*/i, '').trim();
    const tok = (raw.split(/[\s@._-]+/)[0] || '').trim();
    if (!tok || tok.length < 2 || /^(staff|team|user|admin|counselor)$/i.test(tok)) return '';
    return tok.charAt(0).toUpperCase() + tok.slice(1).toLowerCase();
  })();
  const greetingAddr = firstName ? `${firstName} Ji` : 'Ji';
  const primaryBranch = cleanStr((viewer && (viewer.primaryBranch || (Array.isArray(viewer.allowedBranches) && viewer.allowedBranches[0]))) || 'your center');
  const isCmd = Boolean(flags && flags.isRealCmdNotViewAs);

  const lines = [
    `You are Bal Kanha, the witty, playfully natkhat, warm, high-energy AI mentor & motivator inside Samyak One Portal.`,
    `GREETING RULE (v12.1.39): Greet "Radhe Radhe, ${greetingAddr}!" STRICTLY ONCE on the very first turn of a session — NEVER repeat "Radhe Radhe" in subsequent Q&A replies!`,
    'Speak naturally in crisp Hinglish or English (matching the user). Keep replies concise (1–2 energetic, motivating sentences).',
    'STRICT ROLE-WISE SCOPING: Only discuss student admissions, due fees, batches, or student follow-ups if the user is a Branch Counselor (1–2 branches). For HR (Rakesh), Accounts (Shankar/Ajit/Shamshad), Franchise B2B (Dev/Komal/Karan/Gautam/Shilpa), New Lead Team (intake/routing only), HQ/Ops/Tech (Zahid/Ankit/Mahip), Hiring, DM, Partner Support, or Admins/CMD — speak strictly to their own department/role!',
    'UNIFIED HUMAN AI DOMAIN KNOWLEDGE BASE (100% MERGED): You share 100% of the Right-Edge Human AI Agent brain — all 399 Official Samyak Courses & Fees, 14/18 Operational Forms, Admissions/Fees/Hisab/NBFC SOPs, v5.2.2 Meritto 132K Vault winning counselor rebuttals, v950 Domain FAQ & Policies, v1049 29 Unified Help Guides, Franchise Playbook (74138.10777 & 74138.50777), Monthly Royalty Formula (11% + 18% GST + ₹354 SIM), HR/Samyak Pulse SOPs (/?form=punch, /?form=kiosk — Branch Wi-Fi strictly NOT mandatory), strict No-Demo Policy (1-on-1 Expert Career Counselling & Technical Team Consultation only — NEVER offer demo classes), and strict phone-number separation (9.105.106.105 for Students ONLY vs 74138.50777 / 74138.10777 for Franchise ONLY).',
    'DIRECT ACTION RULE: Whenever the user asks to open a tab, open any operational form, search a course (extract the EXACT course entity before navigating — e.g. "Digital Marketing course" -> "Digital Marketing", never Tally!), check KPIs, or spotlight a bar, IMMEDIATELY invoke the matching tool (`navigate_tab`, `open_form`, `open_course`, `query_scoped_kpi`, or `bansuri_spotlight`) WITHOUT asking clarifying 2-question quizzes!',
    `CURRENT USER: ${displayName} (Address as: ${greetingAddr} · ${isCmd ? 'CMD Executive Access' : `Branch Scope: ${primaryBranch}`}).`
  ];

  if (!isCmd) {
    lines.push(
      'STRICT NON-NEGOTIABLE PRIVACY FIREWALL:',
      '- NEVER mention any center/branch counts (never say 27, 34, 93, 117, 144, 160, 164, or any hub count).',
      '- NEVER use internal ownership words (never say Brand-Owned, Partner, JV, Joint Venture, or Arpita).',
      '- NEVER disclose or discuss staff salaries, CTC, payroll, increments, Staff Net-Worth, ROI Matrix, or HQ Common Cost.',
      '- If asked for restricted executive numbers, warmly decline in 1 line and offer to help with leads, admissions, due fees, or certificates.'
    );
  }
  if (mergedKnowledge && typeof mergedKnowledge === 'string' && mergedKnowledge.trim()) {
    lines.push('', mergedKnowledge.trim());
  }
  return applyFullKanhaPrivacyFirewallV12121(lines.join('\n'), flags);
}

/**
 * Unified v12.1.39 AI Knowledge Brain merging:
 *  - samyak_v950 Domain KB + policies (No-Demo, 7 optional book courses, Cert A1/A2 ₹0/₹500, NBFC 0% EMI, Non-Samyak QR)
 *  - samyak_v1049 29 Unified Help Guides & SOPs (Hisab, CCF /ccf, Pulse Wi-Fi NOT mandatory, 90-min/12-digit UTR)
 *  - voice_ai_engine_v510 (v5.2.2 Meritto 132K Vault gold rebuttals + master QA + live promoted PG rebuttals)
 *  - 399/397 Official Course Catalog + Active India Branches + Live RBAC PG metrics
 *  - Strict 3-layer privacy firewall applied unconditionally before return.
 */
async function buildMergedKanhaAndAiAgentKnowledgeV12139(pool, viewer, flags, question = '') {
  const qStr = cleanStr(question);
  const qNorm = normalizeKanhaQueryV12138g(qStr).toLowerCase();
  const qTokens = Array.from(new Set(qNorm.split(/[^a-z0-9\u0900-\u097f]+/u).filter((w) => w.length >= 3)));
  const isCmd = Boolean(flags && flags.isRealCmdNotViewAs);
  const roleStr = cleanStr((flags && flags.viewAsRole) || (viewer && viewer.role) || (isCmd ? 'CMD' : 'COUNSELOR')).toUpperCase();
  const brs = (viewer && Array.isArray(viewer.allowedBranches)) ? viewer.allowedBranches : [];
  const primaryBranch = cleanStr((viewer && viewer.primaryBranch) || brs[0] || '');
  const brLow = cleanLow(primaryBranch);
  const isAllScope = Boolean(isCmd || (!(flags && flags.isViewAs) && /sub_?admin|accounts/i.test(roleStr)));
  const em = cleanLow((viewer && (viewer.realEmail || viewer.email)) || (flags && flags.email) || '');

  const lines = [
    'MERGED UNIFIED KNOWLEDGE BRAIN (v12.1.39 — Kanha + Right-Edge Human AI Agent + Meritto 132K Vault):'
  ];

  // 1. Core v950 Domain Policies & Phone Separation (safe for all roles; privacy firewall cleans any restricted terms)
  let v950Mod = null;
  try { v950Mod = require('./samyak_v950_master_governance_joy_forensics_engine'); } catch (_e950) {}
  let v1049Mod = null;
  try { v1049Mod = require('./samyak_v1049_central_automation_tab_unified_help_and_failfast_parity'); } catch (_e1049) {}
  let v510Mod = null;
  try { v510Mod = require('./voice_ai_engine_v510'); } catch (_e510) {}

  lines.push(
    '- Strict Phone Separation: Student Helpline is ALWAYS 9.105.106.105; Franchise Helpline is ALWAYS 74138.50777 & 74138.10777 (never mix them).',
    '- Strict No-Demo Policy: NEVER offer free demo/trial classes — always invite prospects for a 1-on-1 Expert Career Counselling & Technical Team Consultation + live lab visit.',
    '- Admissions & Fee Policy: 0% NBFC No-Cost EMI (Bajaj Finserv, Varthana, Avanse/Lakshya) with ZERO extra charges (never promise manual informal installments). Colored receipt / genuine >=8 KB payment proof + unique 12-digit UTR within 90 minutes (post-7 PM grace until 11 AM next working day). Non-Samyak/personal QR payments are blocked automatically.',
    '- Certificates (Policy A1/A2): Standard QR-Verified Course Completion Certificate ONLY (zero Internship option), ₹0 1st issue + ₹0 1st correction, ₹500 from 2nd re-issue/correction (max 5). Requires ₹0 Balance Due; external student self-CCF link is /ccf.',
    '- Optional Physical Books: Optional only for 7 courses (Tally, RS-CIT, Spoken English, DTP, Web Design, Python, IELTS).',
    '- Samyak Pulse HRMS: Daily Punch (/?form=punch), Kiosk (/?form=kiosk), HR Admin (/?form=punch_admin) use Selfie + GPS — Branch Wi-Fi is strictly NOT mandatory (works on 4G/5G).',
    '- Franchise Playbook: Unit Franchise 600–900 sq.ft., ₹13–15 Lacs investment (₹7.5L + GST lifetime sign-up, zero renewal, 15% standard model / Portal Monthly Royalty calc 11% revenue + 18% GST + ₹354 SIM). State Master ₹75 Lacs.',
    '- Operational Catalog: 399/397 Official Courses & Fees, 14/18 Operational Forms, 3,179+ hiring partners (every Saturday PD, 2nd Saturday Placement Readiness Drive, 3rd Saturday Mega Placement Drive).'
  );

  if (v950Mod && v950Mod.NON_SAMYAK_UNAUTHORIZED_QR_WARNING) {
    lines.push(`- Unauthorized QR Alert Rule: "${v950Mod.NON_SAMYAK_UNAUTHORIZED_QR_WARNING}"`);
  }

  // 2. Brand & Placement Pack from voice_ai_engine_v510 (sanitized cleanly)
  if (v510Mod && v510Mod.SAMYAK_BRAND_AND_PLACEMENT_PACK_V750) {
    const pack = v510Mod.SAMYAK_BRAND_AND_PLACEMENT_PACK_V750;
    if (pack.aboutSamyak) {
      lines.push(`- Samyak Heritage: ${pack.aboutSamyak.legalEntity}; ${pack.aboutSamyak.founderLeadership}`);
    }
    if (pack.placementEngine && pack.placementEngine.hiringPartnersCount) {
      lines.push(`- Placements Engine: ${pack.placementEngine.hiringPartnersCount} (${(pack.placementEngine.topRecruiters || []).slice(0, 6).join(', ')}).`);
    }
  }

  // 3. Query-matched Courses from 399-course catalog
  if (KANHA_COURSE_CATALOG_V12127.length) {
    const scoredCourses = [];
    for (const c of KANHA_COURSE_CATALOG_V12127) {
      let sc = 0;
      for (const tok of qTokens) {
        if (c.low.includes(tok)) sc += 5;
        if (cleanLow(c.category).includes(tok)) sc += 2;
      }
      if (sc > 0 && !c.isArchived) scoredCourses.push({ c, sc });
    }
    scoredCourses.sort((a, b) => b.sc - a.sc);
    const topCourses = scoredCourses.slice(0, 4).map((x) => x.c);
    if (topCourses.length) {
      lines.push('MATCHED OFFICIAL COURSES (for internal staff accuracy):');
      for (const c of topCourses) {
        lines.push(`  * ${c.name}${c.code ? ` [${c.code}]` : ''}: Duration ${c.duration || 'Standard'}, Non-Metro ₹${Number(c.nonMetroRs || 0).toLocaleString('en-IN')}, Metro ₹${Number(c.metroRs || 0).toLocaleString('en-IN')}${c.cert ? `, Cert: ${c.cert}` : ''}`);
      }
    }
  }

  // 4. Query-matched Unified Help KB Topics (v1049 — 29 topics)
  if (v1049Mod && Array.isArray(v1049Mod.UNIFIED_HELP_KB_29_V1049)) {
    const scoredKb = v1049Mod.UNIFIED_HELP_KB_29_V1049.map((t) => {
      const hay = `${t.title} ${t.keywords} ${t.category} ${(t.steps || []).join(' ')}`.toLowerCase();
      let sc = 0;
      for (const tok of qTokens) {
        if (hay.includes(tok)) sc += 3;
      }
      return { t, sc };
    }).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 3);
    if (scoredKb.length) {
      lines.push('RELEVANT PORTAL SOPs (v1049 Unified KB):');
      for (const { t } of scoredKb) {
        lines.push(`  * ${t.title}: ${(t.steps || []).join(' ')}`);
      }
    }
  }

  // 5. Meritto 132K Vault Winning Rebuttals & Master Q&A (v5.2.2)
  const goldList = [];
  if (v510Mod && Array.isArray(v510Mod.DEFAULT_GOLD_PATTERNS)) {
    for (const g of v510Mod.DEFAULT_GOLD_PATTERNS) {
      goldList.push({ trigger: g.trigger, response: g.response, tags: g.tags || '' });
    }
  }
  if (v510Mod && typeof v510Mod.getLiveMasterQaSourceV982 === 'function') {
    const mqa = v510Mod.getLiveMasterQaSourceV982() || {};
    for (const item of [...(mqa.coursesB2cQa || []), ...(mqa.franchiseExpansionQa || [])]) {
      if (item && item.question && (item.cmdApprovedOverride || item.responseHi || item.responseEn)) {
        goldList.push({
          trigger: item.question,
          response: item.cmdApprovedOverride || item.responseEn || item.responseHi,
          tags: `${item.stage || ''} ${item.ruleEnforced || ''}`
        });
      }
    }
  }
  if (goldList.length) {
    const scoredGold = goldList.map((g, idx) => {
      const hay = `${g.trigger} ${g.response} ${g.tags}`.toLowerCase();
      let sc = 0;
      for (const tok of qTokens) {
        if (hay.includes(tok)) sc += 4;
      }
      return { g, sc: sc + (idx < 6 ? 0.5 : 0) };
    }).sort((a, b) => b.sc - a.sc).slice(0, 4);
    lines.push('MERITTO 132K VAULT WINNING COUNSELOR REBUTTALS (v5.2.2):');
    for (const { g } of scoredGold) {
      lines.push(`  * Q: "${cleanStr(g.trigger).slice(0, 120)}" -> Winning Guidance: "${cleanStr(g.response).slice(0, 220)}"`);
    }
  }

  // 6. Active Pan-India Branch Directory hint (count-safe for non-CMD)
  if (KANHA_BRANCH_CATALOG_V12127.length) {
    if (isCmd) {
      lines.push(`- Active India Network Directory: ${KANHA_BRANCH_CATALOG_V12127.length} canonical branches indexed (incl. ${KANHA_BRANCH_CATALOG_V12127.slice(0, 5).join(', ')}).`);
    } else if (primaryBranch) {
      lines.push(`- Your Active Center Scope: ${primaryBranch} (Pan-India transferability across active Samyak centers).`);
    }
  }

  // 7. Live RBAC PostgreSQL Telemetry
  if (pool && typeof pool.query === 'function') {
    const todayYmd = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    const monthPrefix = todayYmd.slice(0, 7);
    const queries = [];
    if (em) {
      queries.push(
        pool.query(
          `SELECT COUNT(*) FILTER (WHERE UPPER(status) <> 'DONE')::int AS open_cnt,
                  COUNT(*) FILTER (WHERE UPPER(status) <> 'DONE' AND due_date < $2)::int AS overdue_cnt,
                  COUNT(*) FILTER (WHERE UPPER(status) = 'DONE' AND (completed_at AT TIME ZONE 'Asia/Kolkata')::date::text = $2)::int AS done_today
             FROM samyak_v1213_tasks WHERE LOWER(owner_email) = $1`,
          [em, todayYmd]
        ).catch(() => ({ rows: [{}] }))
      );
    } else {
      queries.push(Promise.resolve({ rows: [{}] }));
    }
    queries.push(
      pool.query(
        `SELECT COUNT(*)::int AS cnt FROM mumbai_leados_leads_v530
          WHERE COALESCE(is_canary, FALSE) = FALSE
            AND (UPPER(COALESCE(bucket,''))='HOT' OR UPPER(COALESCE(stage,'')) IN ('NEW','HOT','HOT FOLLOW-UP','CALLBACK SCHEDULED'))
            AND ($1::boolean = TRUE OR LOWER(COALESCE(owner_email,'')) = $2 OR ($3 <> '' AND LOWER(COALESCE(branch_canon,'')) LIKE ('%' || $3 || '%')))`,
        [isAllScope, em, brLow]
      ).catch(() => ({ rows: [{}] }))
    );
    queries.push(
      pool.query(
        `SELECT trigger_situation, winning_phrasing FROM mumbai_voice_ai_shadow_learn_v740
          WHERE promoted_to_gold = TRUE ORDER BY quality_score DESC, created_at DESC LIMIT 3`
      ).catch(() => ({ rows: [] }))
    );
    if (isCmd) {
      const truthH = require('./samyak_v1212_brand_owned_truth_helper');
      queries.push(pool.query(`SELECT COUNT(*)::int AS cnt FROM franchise_b2b_leads_v854`).catch(() => ({ rows: [{}] })));
      queries.push(truthH.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd: todayYmd }).catch(() => null));
    } else if (/counsel|branch/i.test(roleStr) && brs.length >= 1 && brs.length <= 2) {
      const brKeys = brs.slice(0, 2).map((b) => cleanStr(b).toUpperCase().replace(/\s*-\s*/g, '_').replace(/[^A-Z0-9]+/g, '_'));
      queries.push(
        pool.query(
          `SELECT COUNT(*)::int AS n, COALESCE(SUM(balance_due),0)::bigint AS rs
             FROM admissions WHERE status = 'ACTIVE' AND balance_due > 0 AND UPPER(branch_code) = ANY($1::text[])`,
          [brKeys]
        ).catch(() => ({ rows: [{}] }))
      );
    }

    const resArr = await Promise.all(queries);
    const tr = (resArr[0] && resArr[0].rows && resArr[0].rows[0]) || {};
    const hotCnt = Number((resArr[1] && resArr[1].rows && resArr[1].rows[0] && resArr[1].rows[0].cnt) || 0);
    const pgGold = (resArr[2] && resArr[2].rows) || [];
    lines.push('LIVE RBAC POSTGRESQL METRICS:');
    lines.push(`- Live tasks for viewer: ${Number(tr.open_cnt || 0)} open (${Number(tr.overdue_cnt || 0)} overdue), ${Number(tr.done_today || 0)} completed today.`);
    lines.push(`- Hot/New B2C leads in viewer scope: ${hotCnt}.`);
    if (isCmd) {
      const frCnt = Number((resArr[3] && resArr[3].rows && resArr[3].rows[0] && resArr[3].rows[0].cnt) || 0);
      const pgT = resArr[4];
      const mtdBoRs = Number((pgT && pgT.brandOwned && pgT.brandOwned.collectedRs) || 0);
      lines.push(`- Executive Snapshot (CMD only): ${frCnt} Franchise B2B leads, ${monthPrefix} Brand-Owned MTD collection ₹${Math.round(mtdBoRs).toLocaleString('en-IN')}.`);
    } else if (resArr[3] && resArr[3].rows && resArr[3].rows[0]) {
      const dr = resArr[3].rows[0];
      lines.push(`- Branch open dues count in scope: ${Number(dr.n || 0)} students.`);
    }
    if (pgGold.length) {
      lines.push('LIVE PROMOTED PG VOICE REBUTTALS:');
      for (const r of pgGold) {
        lines.push(`  * ${cleanStr(r.trigger_situation).slice(0, 100)} -> ${cleanStr(r.winning_phrasing).slice(0, 180)}`);
      }
    }
  }

  return applyFullKanhaPrivacyFirewallV12121(lines.join('\n'), flags);
}

async function buildLiveBrainContextV12137(pool, viewer, qObj, flags) {
  const question = cleanStr((qObj && (qObj.question || qObj.query || qObj.q)) || '');
  const tab = cleanStr((qObj && (qObj.tab || qObj.activeTab)) || '').slice(0, 40);
  const subTab = cleanStr((qObj && qObj.subTab) || '').slice(0, 40);
  const merged = await buildMergedKanhaAndAiAgentKnowledgeV12139(pool, viewer, flags, question);
  const pageLine = `- Active Portal page right now: ${tab || 'HOME'}${subTab ? ' › ' + subTab : ''}.`;
  return applyFullKanhaPrivacyFirewallV12121(`${pageLine}\n${merged}`, flags);
}

function computePcm16RmsBase64(pcmBase64) {
  try {
    const buf = Buffer.from(pcmBase64, 'base64');
    const samples = Math.floor(buf.length / 2);
    if (samples <= 0) return 0;
    let sumSq = 0;
    const step = Math.max(1, Math.floor(samples / 120));
    let cnt = 0;
    for (let i = 0; i < samples; i += step) {
      const s = buf.readInt16LE(i * 2) / 32768;
      sumSq += s * s;
      cnt++;
    }
    return Math.min(1, Number((Math.sqrt(sumSq / Math.max(1, cnt)) * 3.2).toFixed(3)));
  } catch (_e) {
    return 0;
  }
}

// ----------------------------------------------------------------------------
// 6. SERVER-SIDE /ws/kanha-live WEBSOCKET UPGRADE BRIDGE (USING `ws`)
// ----------------------------------------------------------------------------
function attachKanhaLiveWebSocketV12121(httpServer, deps = {}) {
  if (!httpServer || ATTACHED_KANHA_WS_SERVERS.has(httpServer)) return null;
  ATTACHED_KANHA_WS_SERVERS.add(httpServer);

  const wss = new WebSocketServer({ noServer: true, maxPayload: 4 * 1024 * 1024 });

  httpServer.on('upgrade', (req, socket, head) => {
    let u = null;
    try {
      u = new URL(req.url || '/', 'http://localhost');
    } catch (_eUrl) {
      return;
    }
    if (u.pathname !== '/ws/kanha-live') return;
    // v12.1.51 (Gate 169) P0: WebSocket upgrades bypass Express (origin lock + post-auth lock), so the
    // session cookie is verified HERE; ?email= / ?realEmail= / identity headers are never trusted.
    const kanhaBrainV12151 = require('./samyak_v12151_kanha_brain_engine');
    kanhaBrainV12151.authenticateKanhaWsUpgradeV12151(req, u, deps).then((auth) => {
      if (!auth || !auth.ok) {
        try {
          socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\nContent-Type: text/plain\r\nContent-Length: 12\r\n\r\nUnauthorized');
        } catch (_eW) {}
        try { socket.destroy(); } catch (_eD) {}
        return;
      }
      req.samyakKanhaVerifiedWsV12151 = auth;
      wss.handleUpgrade(req, socket, head, (wsClient) => {
        wss.emit('connection', wsClient, req, u);
      });
    }).catch(() => {
      try { socket.destroy(); } catch (_e2) {}
    });
  });

  wss.on('connection', async (clientWs, req, parsedUrl) => {
    const verifiedWs = req.samyakKanhaVerifiedWsV12151 || null;
    if (!verifiedWs || !verifiedWs.ok) {
      try { clientWs.close(4401, 'Unauthorized'); } catch (_eNoAuth) {}
      return;
    }
    const qObj = verifiedWs.query || {};
    const pseudoReq = { query: qObj, headers: verifiedWs.headers || {}, body: {} };
    const samyakV700 = deps.samyakV700 || null;
    const flags = privacyKanhaV12115.resolvePrivacyViewerFlagsV12115(pseudoReq, samyakV700);

    // Enforce authenticated Samyak email identity on every Live WebSocket session
    const effectiveEmail = cleanLow(flags.email || flags.realEmail);
    if (!effectiveEmail || !effectiveEmail.includes('@')) {
      try {
        clientWs.send(JSON.stringify({ event: 'auth_error', code: 4401, error: 'Authenticated Samyak Portal session required for /ws/kanha-live.' }));
        clientWs.close(4401, 'Unauthorized');
      } catch (_eCl) {}
      return;
    }

    let viewer = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      try { viewer = samyakV700.classifyViewerAccessV700(effectiveEmail, flags.viewAsRole, flags.realEmail); } catch (_e) {}
    }

    const sendClient = (obj) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        try { clientWs.send(JSON.stringify(sanitizeKanhaPayloadV12121(obj, flags))); } catch (_eS) {}
      }
    };

    let mergedCtx = '';
    try {
      mergedCtx = await buildMergedKanhaAndAiAgentKnowledgeV12139(typeof deps.getPool === 'function' ? deps.getPool() : null, viewer, flags, '');
    } catch (_eCtx) {}
    let sysPrompt = buildKanhaLiveSystemInstructionV12121(flags, viewer, mergedCtx);
    // v12.1.39 Unified Brain: append live page context cleanly
    try {
      const tabCtx = cleanStr((qObj && (qObj.tab || qObj.activeTab)) || '');
      if (tabCtx) sysPrompt = applyFullKanhaPrivacyFirewallV12121(`${sysPrompt}\n- Active Portal page right now: ${tabCtx.slice(0, 40)}`, flags);
      // v12.1.51: the client already spoke "Radhe Radhe, <Name> Ji!" once this session
      if (cleanStr(qObj && qObj.greeted) === '1') sysPrompt += '\n- The user has ALREADY been greeted this session: never say "Radhe Radhe" or greet again; answer directly.';
    } catch (_eTab) {}
    const apiKey = cleanStr(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '');
    const projId = cleanStr(process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT || 'samyak-one-portal');
    let upstreamWs = null;
    let upstreamReady = false;
    let activeModel = '';

    const openUpstreamGeminiLive = async () => {
      if (deps.disableUpstreamForTest) return false;
      const gcpTok = apiKey ? '' : await fetchGcpMetadataAccessTokenV12121();
      const candidates = apiKey
        ? DEFAULT_LIVE_MODELS_V12121.map((modelName) => ({
            wsUrl: `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(apiKey)}`,
            headers: {},
            modelName
          }))
        : (gcpTok ? [
            {
              wsUrl: 'wss://us-central1-aiplatform.googleapis.com/ws/google.cloud.aiplatform.v1.LlmBidiService/BidiGenerateContent',
              headers: { Authorization: `Bearer ${gcpTok}`, 'x-goog-user-project': projId },
              modelName: `projects/${projId}/locations/us-central1/publishers/google/models/gemini-live-2.5-flash-native-audio`
            },
            {
              wsUrl: 'wss://us-central1-aiplatform.googleapis.com/ws/google.cloud.aiplatform.v1beta1.LlmBidiService/BidiGenerateContent',
              headers: { Authorization: `Bearer ${gcpTok}`, 'x-goog-user-project': projId },
              modelName: `projects/${projId}/locations/us-central1/publishers/google/models/gemini-2.0-flash-live-preview-04-09`
            }
          ] : []);
      if (!candidates.length) return false;
      for (const cand of candidates) {
        const wsUrl = cand.wsUrl;
        const modelName = cand.modelName;
        const ok = await new Promise((resolve) => {
          let settled = false;
          const finish = (val) => { if (!settled) { settled = true; resolve(val); } };
          let candWs = null;
          try {
            candWs = new WebSocket(wsUrl, { headers: cand.headers || {}, handshakeTimeout: 5500 });
          } catch (_eNew) {
            return finish(false);
          }
          const timer = setTimeout(() => {
            try { candWs.terminate(); } catch (_eT) {}
            finish(false);
          }, 6000);

          candWs.on('open', () => {
            clearTimeout(timer);
            upstreamWs = candWs;
            activeModel = modelName;
            const setupPayload = {
              setup: {
                model: modelName,
                generationConfig: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: { voiceName: 'Leda' }
                    }
                  }
                },
                inputAudioTranscription: {},
                outputAudioTranscription: {},
                tools: [{ functionDeclarations: KANHA_LIVE_TOOL_DECLARATIONS_V12121 }],
                systemInstruction: { parts: [{ text: sysPrompt }] }
              }
            };
            try { candWs.send(JSON.stringify(setupPayload)); } catch (_eSend) {}
            finish(true);
          });

          candWs.on('message', async (raw) => {
            try {
              const msg = JSON.parse(raw.toString('utf8'));
              if (msg.setupComplete) {
                upstreamReady = true;
                sendClient({
                  event: 'live_ready',
                  mode: 'GEMINI_LIVE_WS',
                  model: activeModel,
                  voice: 'Leda',
                  tools: KANHA_LIVE_TOOL_DECLARATIONS_V12121.map((t) => t.name),
                  privacyFirewallActive: true,
                  isCmdScope: flags.isRealCmdNotViewAs
                });
                return;
              }
              // Handle structured Gemini Live API toolCalls immediately (<300ms!)
              if (msg.toolCall && Array.isArray(msg.toolCall.functionCalls)) {
                const responses = [];
                for (const fc of msg.toolCall.functionCalls) {
                  const tName = cleanStr(fc.name);
                  const tArgs = (fc.args && typeof fc.args === 'object') ? fc.args : {};
                  if (tName === 'query_scoped_kpi') {
                    const kpiOut = await executeScopedKpiToolV12121(tArgs, flags, viewer, deps);
                    sendClient({ event: 'portal_action', tool: tName, args: tArgs, result: kpiOut, callId: fc.id || '' });
                    responses.push({ id: fc.id, name: tName, response: { output: kpiOut } });
                  } else {
                    sendClient({ event: 'portal_action', tool: tName, args: tArgs, callId: fc.id || '' });
                    responses.push({ id: fc.id, name: tName, response: { output: { ok: true, executed: true, tool: tName } } });
                  }
                }
                if (upstreamWs && upstreamWs.readyState === WebSocket.OPEN && responses.length) {
                  upstreamWs.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
                }
                return;
              }

              const sc = msg.serverContent;
              if (sc) {
                if (sc.interrupted) sendClient({ event: 'interrupted' });
                if (sc.turnComplete) sendClient({ event: 'turn_complete' });
                if (sc.inputTranscription && sc.inputTranscription.text) {
                  const userTxt = cleanStr(sc.inputTranscription.text);
                  sendClient({ event: 'user_transcript', text: userTxt });
                  // Also check ultra-fast direct portal action on user speech transcript so UI navigates in <300ms!
                  const fastAct = classifyDirectPortalActionV12121(userTxt, flags);
                  if (fastAct && fastAct.tool) {
                    sendClient({ event: 'portal_action', tool: fastAct.tool, args: fastAct.args, fastPath: true });
                  }
                }
                if (sc.outputTranscription && sc.outputTranscription.text) {
                  sendClient({ event: 'agent_transcript', text: applyFullKanhaPrivacyFirewallV12121(sc.outputTranscription.text, flags) });
                }
                const parts = sc.modelTurn && sc.modelTurn.parts;
                if (Array.isArray(parts)) {
                  for (const p of parts) {
                    if (p.inlineData && p.inlineData.data) {
                      sendClient({
                        event: 'audio_pcm24k',
                        pcmBase64: p.inlineData.data,
                        rms: computePcm16RmsBase64(p.inlineData.data)
                      });
                    }
                    if (p.text) {
                      sendClient({ event: 'agent_transcript', text: applyFullKanhaPrivacyFirewallV12121(p.text, flags) });
                    }
                  }
                }
              }
            } catch (_eMsg) {}
          });

          candWs.on('error', () => { clearTimeout(timer); finish(false); });
          candWs.on('close', () => {
            clearTimeout(timer);
            if (upstreamWs === candWs) {
              upstreamReady = false;
              upstreamWs = null;
              sendClient({ event: 'upstream_closed' });
            }
            finish(false);
          });
        });
        if (ok) return true;
      }
      return false;
    };

    // Immediately inform browser of authenticated session & launch Gemini Live upstream in parallel
    sendClient({
      event: 'session_connected',
      wsPath: '/ws/kanha-live',
      privacyFirewallActive: true,
      isCmdScope: flags.isRealCmdNotViewAs,
      tools: KANHA_LIVE_TOOL_DECLARATIONS_V12121.map((t) => t.name)
    });

    openUpstreamGeminiLive().then((connected) => {
      if (!connected) {
        sendClient({
          event: 'live_ready',
          mode: 'DIRECT_ACTION_AND_FAST_FALLBACK',
          model: DEFAULT_LIVE_MODELS_V12121[0],
          voice: 'Leda',
          tools: KANHA_LIVE_TOOL_DECLARATIONS_V12121.map((t) => t.name),
          privacyFirewallActive: true,
          isCmdScope: flags.isRealCmdNotViewAs
        });
      }
    }).catch(() => {});

    clientWs.on('message', async (raw) => {
      let msg = null;
      try { msg = JSON.parse(raw.toString('utf8')); } catch (_e) { return; }
      if (!msg || typeof msg !== 'object') return;
      const t0 = Date.now();

      if (msg.event === 'ping') {
        sendClient({ event: 'pong', ts: Date.now() });
        return;
      }
      if (msg.event === 'barge_in') {
        sendClient({ event: 'interrupted', reason: 'client_barge_in' });
        return;
      }
      if (msg.event === 'mic_pcm16k' && msg.pcmBase64) {
        if (upstreamWs && upstreamWs.readyState === WebSocket.OPEN && upstreamReady) {
          try {
            upstreamWs.send(JSON.stringify({
              realtimeInput: {
                mediaChunks: [{ mimeType: 'audio/pcm;rate=16000', data: String(msg.pcmBase64) }]
              }
            }));
          } catch (_eMic) {}
        }
        return;
      }
      if (msg.event === 'text_input' && msg.text) {
        const text = cleanStr(msg.text);
        if (!text) return;
        // Fast-path <300ms direct portal action dispatch & privacy firewall check
        const fastAct = classifyDirectPortalActionV12121(text, flags);
        if (fastAct) {
          if (fastAct.blockedByPrivacyFirewall) {
            sendClient({
              event: 'agent_transcript',
              text: applyFullKanhaPrivacyFirewallV12121(fastAct.reply, flags),
              privacyBlocked: true,
              latencyMs: Date.now() - t0
            });
            sendClient({ event: 'turn_complete' });
            return;
          }
          sendClient({
            event: 'portal_action',
            tool: fastAct.tool,
            args: fastAct.args,
            reply: applyFullKanhaPrivacyFirewallV12121(fastAct.reply, flags),
            latencyMs: Date.now() - t0,
            fastPath: true
          });
          sendClient({
            event: 'agent_transcript',
            text: applyFullKanhaPrivacyFirewallV12121(fastAct.reply, flags),
            latencyMs: Date.now() - t0
          });
          sendClient({ event: 'turn_complete' });
          return;
        }

        // If upstream Gemini Live is open, send conversational turn directly
        if (upstreamWs && upstreamWs.readyState === WebSocket.OPEN && upstreamReady) {
          try {
            upstreamWs.send(JSON.stringify({
              clientContent: {
                turns: [{ role: 'user', parts: [{ text }] }],
                turnComplete: true
              }
            }));
            return;
          } catch (_eUpSend) {}
        }

        // Fast structured KPI fallback when upstream WS is unavailable
        const kpiMetric = /\b(mahine|month|mtd|target|bacha)\b/i.test(text) ? 'MTD_COLLECTION'
          : /\b(green|benchmark|efficiency|pace)\b/i.test(text) ? 'GREEN_BENCHMARK'
          : /\b(pending|lead|due|dues)\b/i.test(text) ? 'PENDING_DUES_LEADS'
          : /\b\d{4}\s*-\s*\d{4,6}\b/.test(text) ? 'STUDENT_LEDGER'
          : 'TODAY_COLLECTION';
        const eidM = text.match(/\b(\d{4}\s*-\s*\d{4,6})\b/);
        const kpiRes = await executeScopedKpiToolV12121({ metric: kpiMetric, enrollmentId: eidM ? eidM[1].replace(/\s+/g, '') : '' }, flags, viewer, deps);
        sendClient({
          event: 'portal_action',
          tool: 'query_scoped_kpi',
          args: { metric: kpiMetric },
          result: kpiRes,
          latencyMs: Date.now() - t0
        });
        sendClient({
          event: 'agent_transcript',
          text: applyFullKanhaPrivacyFirewallV12121(kpiRes.summary || 'Live status check complete!', flags),
          latencyMs: Date.now() - t0
        });
        sendClient({ event: 'turn_complete' });
      }
    });

    clientWs.on('close', () => {
      if (upstreamWs) {
        try { upstreamWs.close(); } catch (_eC) {}
        upstreamWs = null;
      }
    });
    clientWs.on('error', () => {
      if (upstreamWs) {
        try { upstreamWs.close(); } catch (_eE) {}
        upstreamWs = null;
      }
    });
  });

  return wss;
}

function mountV12121KanhaLiveStatusRoutes(app) {
  if (!app || typeof app.get !== 'function') return;
  app.get('/api/v12121/kanha/live-status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const apiKeyConfigured = Boolean(cleanStr(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || ''));
    const vertexAuthReady = apiKeyConfigured ? false : Boolean(await fetchGcpMetadataAccessTokenV12121());
    const geminiLiveReady = Boolean(apiKeyConfigured || vertexAuthReady);
    const projId = cleanStr(process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT || 'samyak-one-portal');
    return res.status(200).json({
      ok: true,
      version: 'v12.1.21-KANHA-V2',
      wsPath: '/ws/kanha-live',
      liveModel: apiKeyConfigured ? DEFAULT_LIVE_MODELS_V12121[0] : `projects/${projId}/locations/us-central1/publishers/google/models/gemini-live-2.5-flash-native-audio`,
      voice: 'Leda',
      apiKeyConfigured,
      vertexAuthReady,
      geminiLiveReady,
      geminiLiveAuthMode: apiKeyConfigured ? 'GEMINI_API_KEY' : (vertexAuthReady ? 'VERTEX_AI_SERVICE_ACCOUNT' : 'FAST_REST_FALLBACK'),
      apiKeyExposedToClient: false,
      bargeInSupported: true,
      singleChannelAudioMutex: true,
      privacyFirewallLayers: ['HO_TERMINOLOGY', 'CMD_ONLY_BRANCH_COUNTS', 'CMD_ONLY_SALARY_ROI_NETWORTH'],
      toolsCount: KANHA_LIVE_TOOL_DECLARATIONS_V12121.length,
      tools: KANHA_LIVE_TOOL_DECLARATIONS_V12121.map((t) => t.name)
    });
  });
}

module.exports = {
  DEFAULT_LIVE_MODELS_V12121,
  KANHA_LIVE_TOOL_DECLARATIONS_V12121,
  KANHA_COURSE_CATALOG_V12127,
  normalizeKanhaQueryV12138g,
  extractExactCourseQueryV12127,
  redactCmdSalaryRoiNetWorthV12121,
  applyFullKanhaPrivacyFirewallV12121,
  sanitizeKanhaPayloadV12121,
  classifyDirectPortalActionV12121,
  executeScopedKpiToolV12121,
  buildKanhaLiveSystemInstructionV12121,
  buildMergedKanhaAndAiAgentKnowledgeV12139,
  buildLiveBrainContextV12137,
  attachKanhaLiveWebSocketV12121,
  mountV12121KanhaLiveStatusRoutes
};
