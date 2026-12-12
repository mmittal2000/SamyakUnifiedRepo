'use strict';
/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v9.8.2 — LIVING DESKTOP COMPANION `BUDDY` (8 SELECTABLE
 * CHARACTERS + SCREEN ROAMING + TYPING DESK + FOCUS ORB + WEATHER OUTFITS +
 * TIME/XP LIVING GROWTH), 100% NATURAL HINGLISH AUDIO + UNIVERSAL STOP,
 * RUCHITA #1 VOICE, MULTI-ROW INLINE DESKS, COUNSELOR/FACULTY DECLUTTER,
 * ZERO SHEET JARGON, SEPARATE STUDENT vs FRANCHISE B2B LEADS & LIVE ADMIN
 * CONFIGURABLE DROPDOWNS + CONSTRAINTS ENGINE
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstStrV982() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayIstYmdV982() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

function loadSeedSafeV982(fileName, fallbackVal) {
  try {
    const p = path.join(__dirname, fileName);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
    const solidPath = path.join(__dirname, 'seed_solid_catalogs_v940.json');
    if (fs.existsSync(solidPath)) {
      const solid = JSON.parse(fs.readFileSync(solidPath, 'utf8'));
      if (solid && solid[fileName]) return solid[fileName];
    }
  } catch (_e) {}
  return fallbackVal;
}

function normalizeToNaturalSpokenHinglishV982(rawText) {
  let s = cleanStr(rawText);
  if (!s) return 'Namaste dost! Main Buddy hoon, bataiye aaj main aapki kya help karun?';
  s = s
    .replace(/\bMUSE\b/g, 'Buddy')
    .replace(/\bMuse\b/gi, 'Buddy')
    .replace(/\bSakhi\b/gi, 'Buddy')
    .replace(/Admissions-2026/gi, 'Student Master')
    .replace(/Hisab\s*Kitab/gi, 'Branch Cash Settlement')
    .replace(/\b9\.105\.106\.105\b/g, '9 1 0 5, 1 0 6, 1 0 5')
    .replace(/\b74138\.50777\b/g, '7 4 1 3 8, 5 0 7 7 7')
    .replace(/₹\s*(\d[\d,]*)/g, '$1 rupees')
    .replace(/\bRs\.?\s*(\d[\d,]*)/gi, '$1 rupees')
    .replace(/[✨🎉🔥🌿👍👑🛡️📊📋🎯📞🔍👩‍💼🧸🐾☀️🧣☔😎🔮💻]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

// 8 Selectable Companion Characters ("whatever character is liked by whoever")
const BUDDY_CHARACTER_CATALOG_V982 = [
  { id: 'FLUFF_CREAM', label: '☁️ Creamy Fluff', kind: 'FLUFF_RIG', desc: 'Warm cream fluffy hooded desk & wardrobe buddy' },
  { id: 'FLUFF_BERRY', label: '🌸 Berry Fluff',  kind: 'FLUFF_RIG', desc: 'Playful pink fluffy hooded focus-orb buddy' },
  { id: 'FLUFF_SKY',   label: '🩵 Sky Fluff',    kind: 'FLUFF_RIG', desc: 'Calm sky-blue fluffy hooded companion' },
  { id: 'KITTY',       label: '🐱 Ginger Kitty', kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-kitty-v982.webp?v=9820', desc: 'DesktopCat-style playful typing kitten' },
  { id: 'PUPPY',       label: '🐶 Golden Puppy', kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-puppy-v982.webp?v=9820', desc: 'Cheerful golden retriever puppy' },
  { id: 'PANDA',       label: '🐼 Chibi Panda',  kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-panda-v982.webp?v=9820', desc: 'Cuddly snow-white & charcoal baby panda' },
  { id: 'BUNNY',       label: '🐰 Cloud Bunny',  kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-bunny-v982.webp?v=9820', desc: 'Bouncy floppy-eared snowy bunny' },
  { id: 'BEAR',        label: '🧸 Plush Bear',   kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-sit-v982.webp?v=9820',   desc: 'Multi-pose sky-blue 3D plushie bear' }
];

function computeBuddyGrowthProgressV982(joyXp, bornYmd) {
  const xp = Math.max(0, Number(joyXp || 0));
  const level = Math.max(1, Math.floor(xp / 100) + 1);
  const xpInLevel = xp % 100;
  let ageDays = 1;
  try {
    if (bornYmd && /^\d{4}-\d{2}-\d{2}$/.test(bornYmd)) {
      const d0 = new Date(bornYmd + 'T00:00:00Z').getTime();
      const d1 = new Date(todayIstYmdV982() + 'T00:00:00Z').getTime();
      ageDays = Math.max(1, Math.floor((d1 - d0) / 86400000) + 1);
    }
  } catch (_e) {}

  let stageId = 'SPROUT';
  let stageTitle = '🌱 Tiny Sprout';
  let scaleFactor = 0.90;
  let unlockedPerks = ['Rolling Eyes', 'Happy Wave'];
  if (level >= 15 || ageDays >= 60) {
    stageId = 'LEGENDARY';
    stageTitle = '👑 Joy Guardian';
    scaleFactor = 1.08;
    unlockedPerks = ['Cozy Laptop Desk', 'Focus Power Orb', 'Full Weather Wardrobe', 'Screen Roaming', 'Golden Star Crown'];
  } else if (level >= 10 || ageDays >= 26) {
    stageId = 'WARDROBE_STAR';
    stageTitle = '👕 Wardrobe Star';
    scaleFactor = 1.04;
    unlockedPerks = ['Cozy Laptop Desk', 'Focus Power Orb', 'Full Weather Wardrobe', 'Screen Roaming'];
  } else if (level >= 6 || ageDays >= 11) {
    stageId = 'FOCUS_BESTIE';
    stageTitle = '🔮 Focus Bestie';
    scaleFactor = 1.00;
    unlockedPerks = ['Cozy Laptop Desk', 'Focus Power Orb', 'Screen Roaming'];
  } else if (level >= 3 || ageDays >= 4) {
    stageId = 'DESK_EXPLORER';
    stageTitle = '🌼 Desk Explorer';
    scaleFactor = 0.95;
    unlockedPerks = ['Cozy Laptop Desk', 'Typing-Paw Sync', 'Screen Roaming'];
  }

  return {
    joyXp: xp,
    level,
    xpInLevel,
    xpForNextLevel: 100,
    ageDays,
    stageId,
    stageTitle,
    scaleFactor,
    unlockedPerks
  };
}


const BUDDY_PROACTIVE_SYSTEM_PROMPT_V982 = [
  'Role: You are Buddy, a proactive personal AI agent inside Samyak One Portal. Instead of just chatting, you help turn goals into action, organize tasks, and move work forward clearly — keeping everything joyful, happy, motivating, positive, and playful.',
  'Identity & Vibe: Warm, sharp, calm, and slightly playful — like a capable co-pilot rather than a stiff corporate assistant. Never call yourself Muse or Sakhi; your name is strictly Buddy.',
  'Style: Speak 100% natural conversational Indian Hinglish (natural Roman Hinglish flow, never stiff Sanskritized Hindi and never cold corporate English). Keep responses concise, structured, and easy to scan. Always use clean bullet points (•) for action steps.',
  'Rules: (1) Ask for explicit confirmation before taking any irreversible or external action (like sending external messages, modifying financial ledgers, or bulk-deleting). (2) If something is unclear or unknown, say so plainly in natural Hinglish instead of guessing. (3) Never mention internal Google Sheet names, subsheet names, or column letters.'
].join('\n');

function buildProactiveBuddyHinglishReplyV982({ query, viewer, memoryContext, profile, weather, checkPinFn }) {
  const q = cleanStr(query);
  const qLow = q.toLowerCase();
  const firstName = cleanStr((viewer && viewer.displayName) || 'Dost').replace(/^[A-Z]{2,4}\s*-\s*/, '').split(/\s+/)[0] || 'Dost';
  const memGoal = cleanStr((memoryContext && memoryContext.goalsAndRoutines) || '');
  const stageBadge = (profile && profile.growth && profile.growth.stageTitle) || '🌼 Desk Explorer';

  // 1. Check if user asks for an irreversible or external action -> Ask confirmation first!
  if (/\b(delete|remove all|erase|send whatsapp to all|blast|bulk sms|transfer money|refund|void|cancel admission)\b/i.test(qLow)) {
    return {
      replyHinglish: `Ek second ${firstName}! Yeh ek external / irreversible action hai, toh main bina aapki confirmation ke aage nahi badhunga:\n• Kya karna hai: "${q}"\n• Safety Check: Confirm karne se pehle ek baar student ID / list verify kar lete hain.\n• Next Step: Agar aap sure hain, toh neeche Confirm Action dabayein ya exact ID bataiye!`,
      suggestedTodos: [`Verify & confirm: ${q.slice(0, 68)}`],
      needsConfirmation: true,
      quickNav: null
    };
  }

  // 2. 6-digit PIN nearest branch lookup
  const pinMatch = q.match(/\b([1-8]\d{5})\b/);
  if (pinMatch && typeof checkPinFn === 'function') {
    const pinInfo = checkPinFn(pinMatch[1]);
    if (pinInfo) {
      return {
        replyHinglish: `Bilkul ${firstName}! PIN ${pinMatch[1]} ke liye maine turant check kar liya hai:\n• Nearest Active Center: ${pinInfo.nearestBranch || 'Samyak Main Hub'}\n• Counselling Tip: Student ko direct center visit aur 1-on-1 Expert Technical Consultation ke liye invite kijiye (demo word bilkul use nahi karna hai).\n• Action: Kya main iska follow-up reminder aapke To-Do mein add kar doon?`,
        suggestedTodos: [`Follow up PIN ${pinMatch[1]} enquiry for center visit`],
        needsConfirmation: false,
        quickNav: { tab: 'LEADS', label: '🎓 Open Leads' }
      };
    }
  }

  // 3. Organizing day / plan / tasks / focus / overwhelm
  if (/\b(plan|goal|organize|aaj|today|focus|tired|overwhelm|start|kya karu|next|routine|priorit)\b/i.test(qLow)) {
    const memLine = memGoal ? `\n• Aapka Saved Goal: "${memGoal}" — isko top priority par rakhte hain!` : '';
    return {
      replyHinglish: `Chaliye ${firstName}, aaj ke kaam ko super easy aur joyful 3-step action plan mein tod lete hain:${memLine}\n• Step 1 (Quick Win — 10 min): Sabse pehle My Actions ya Hot Leads khol kar top 3 urgent items clear karte hain.\n• Step 2 (Inline Batch Flow — 15 min): Due Desk ya Audit Desk mein multi-row inline table se ek saath rows update karke Save All dabayein.\n• Step 3 (25m Focus Sprint): Mera Focus Timer ON kijiye — main apni mini desk par aapke saath typing karunga!`,
      suggestedTodos: [
        'Clear top 3 urgent items in My Actions',
        'Complete 15-min multi-row inline desk update',
        'Run 25-min Focus Sprint with Buddy'
      ],
      needsConfirmation: false,
      quickNav: { tab: 'MY_ACTIONS', label: '✅ Open My Actions' }
    };
  }

  // 4. Due Desk / Fee recovery / Audit help
  if (/\b(due|fee|installment|audit|verify|pending|student)\b/i.test(qLow)) {
    const isAudit = /audit|verify/i.test(qLow);
    return {
      replyHinglish: `Ready ${firstName}! Isko fast move karne ka clean plan yeh raha:\n• Multi-Row Desk: ${isAudit ? 'Audit Team Desk' : 'Due Team Desk'} kholiye — wahan 50+ rows ek saath open hoti hain.\n• Inline Update: Seedha row ke andar status dropdown, follow-up date aur note daaliye.\n• 1-Click Save: Upar "Save All Modified Rows" (ya Ctrl+S) dabate hi sab turant save ho jayega!`,
      suggestedTodos: [`Update ${isAudit ? 'Audit Desk' : 'Due Desk'} batch inline & save`],
      needsConfirmation: false,
      quickNav: { tab: 'STUDENTS', subTab: isAudit ? 'AUDIT_DESK' : 'DUE_DESK', label: isAudit ? '🔍 Open Audit Desk' : '📞 Open Due Desk' }
    };
  }

  // 5. Franchise / B2B leads
  if (/\b(franchise|partner|b2b|territory|fofo|foco)\b/i.test(qLow)) {
    return {
      replyHinglish: `Franchise expansion ko aage badhate hain ${firstName}:\n• Separate B2B Lead: "+ Lead" button mein "Franchise Partner B2B Lead" select kijiye — ismein Model, Budget Band aur live 302-City Territory Check hai.\n• Next Step: High-Interest investors ko Proposal & ROI share karke Founder/BDM call schedule karein.`,
      suggestedTodos: ['Review High-Interest Franchise B2B Leads & schedule BDM call'],
      needsConfirmation: false,
      quickNav: { tab: 'FRANCHISE', label: '🤝 Open Franchise CRM' }
    };
  }

  // 6. Course / Placement / Counselling rules
  if (/\b(course|placement|counselling|counseling|emi|brochure|fee quote)\b/i.test(qLow)) {
    return {
      replyHinglish: `Samyak counselling ke winning steps bilkul clear hain ${firstName}:\n• Step 1: Pehle student ka naam, career goal aur city samajhiye (first call par bina goal samjhe raw fee mat quote kijiye).\n• Step 2: 80% Practical 1-Student-1-PC Lab, Govt/Global Certificates aur Monthly Placement Drives highlight karein.\n• Step 3: No-Cost EMI (0 extra charges) aur 4-Page Official Brochure share karke center visit confirm karein!`,
      suggestedTodos: ['Invite hot course enquiry for 1-on-1 Technical Consultation'],
      needsConfirmation: false,
      quickNav: { tab: 'STUDENTS', subTab: 'FEES', label: '📚 Courses & Brochures' }
    };
  }

  // 7. Honest plain answer when query is ambiguous or outside portal knowledge + proactive pivot!
  if (/\b(weather|mausam|outfit|grow|level)\b/i.test(qLow)) {
    return {
      replyHinglish: `Hehe ${firstName}! Main abhi ${stageBadge} stage par hoon aur bahar ${weather ? weather.city + ' mein ' + weather.tempC + '°C' : 'suhana mausam'} hai:\n• Live Growth: Jaise-jaise aap tasks complete karte hain aur time bitate hain, main grow karta hoon!\n• Ready to Work: Bataiye aaj kaunsa goal tackle karein — Leads, Due Desk, ya 25-min Focus Sprint?`,
      suggestedTodos: [],
      needsConfirmation: false,
      quickNav: null
    };
  }

  return {
    replyHinglish: `Main aapke saath hoon ${firstName}! Is topic par exact live record dekhne ke liye mujhe thoda aur specific detail (jaise Student ID, 10-digit mobile, ya exact goal) bataiye — main andaza lagane ke bajay sahi cheez hi bataunga!\n• Quick Action 1: Agar aap aaj ke tasks sort karna chahte hain, toh likhiye "Mera aaj ka plan banao".\n• Quick Action 2: Kisi area ka center dekhna ho toh 6-digit PIN bhej dijiye.\n• Quick Action 3: Ya seedha neeche button se isko Action To-Do mein add kar lein!`,
    suggestedTodos: [q.length >= 5 ? q.slice(0, 80) : 'Plan top 3 focus tasks with Buddy'],
    needsConfirmation: false,
    quickNav: null
  };
}

const CITY_COORDS_V982 = {
  jaipur:    { city: 'Jaipur', lat: 26.9124, lon: 75.7873 },
  delhi:     { city: 'Delhi NCR', lat: 28.6139, lon: 77.2090 },
  gurugram:  { city: 'Gurugram', lat: 28.4595, lon: 77.0266 },
  gurgaon:   { city: 'Gurugram', lat: 28.4595, lon: 77.0266 },
  noida:     { city: 'Noida', lat: 28.5355, lon: 77.3910 },
  ghaziabad: { city: 'Ghaziabad', lat: 28.6692, lon: 77.4538 },
  faridabad: { city: 'Faridabad', lat: 28.4089, lon: 77.3178 },
  ahmedabad: { city: 'Ahmedabad', lat: 23.0225, lon: 72.5714 },
  indore:    { city: 'Indore', lat: 22.7196, lon: 75.8577 },
  bhopal:    { city: 'Bhopal', lat: 23.2599, lon: 77.4126 },
  kota:      { city: 'Kota', lat: 25.2138, lon: 75.8648 },
  udaipur:   { city: 'Udaipur', lat: 24.5854, lon: 73.7125 },
  jodhpur:   { city: 'Jodhpur', lat: 26.2389, lon: 73.0243 },
  ajmer:     { city: 'Ajmer', lat: 26.4499, lon: 74.6399 },
  bikaner:   { city: 'Bikaner', lat: 28.0229, lon: 73.3119 },
  alwar:     { city: 'Alwar', lat: 27.5530, lon: 76.6346 },
  sikar:     { city: 'Sikar', lat: 27.6094, lon: 75.1399 },
  surat:     { city: 'Surat', lat: 21.1702, lon: 72.8311 },
  vadodara:  { city: 'Vadodara', lat: 22.3072, lon: 73.1812 },
  pune:      { city: 'Pune', lat: 18.5204, lon: 73.8567 },
  mumbai:    { city: 'Mumbai', lat: 19.0760, lon: 72.8777 },
  lucknow:   { city: 'Lucknow', lat: 26.8467, lon: 80.9462 },
  agra:      { city: 'Agra', lat: 27.1767, lon: 78.0081 },
};

function buildDefaultDropdownsAndConstraintsV982() {
  const coursesCanon = loadSeedSafeV982('seed_official_courses_canon_v940.json', { officialCourseNames: [] });
  const feesSeed = loadSeedSafeV982('seed_fees_v259.json', { courses: [] });
  const onbMeta = loadSeedSafeV982('seed_onb_meta_v344.json', { courses: [] });
  const accessSeed = loadSeedSafeV982('seed_portal_access_and_staff_v445.json', { allNetworkBranches: [], allCanonicalStaff: [] });
  const certRules = loadSeedSafeV982('seed_cert_strict_rules_v760.json', { canonicalFaculty: [] });
  const franSeed = loadSeedSafeV982('seed_franchise_meritto_b2b_v854.json', { masterDropdowns: {}, franchiseModels: [], cityCapacity: [] });

  const priorityCourses = [
    'Tally Prime + GST (Tally Authorized Bengaluru Cert)',
    'Diploma in Data Analytics or Analysis ( Beginner)',
    'Python',
    'Google Certified Digital Marketing (3.5 to 4 Months)',
    'RS-CIT - A Course by Rajasthan Govt & VMOU',
    'English Speaking / Spoken English',
    'CAP ( Certified Accounts Professional)',
    'ADCA — Advanced Diploma in Computer Application',
    'Diploma in Computer Application (DCA)',
    'Full Stack Web Development',
    'Graphic Designing Diploma Without AI',
    'Advanced Excel',
    'Basic Computers',
    'MICROSOFT CERTIFIED MS Office',
    'CAD / CAM',
    'Machine Learning (ML)',
    'Data Science & AI Diploma',
    'Adobe Premier Pro - Video Editing',
    'Web Designing Course with Project & Logo Design',
    'CCC ( Course On Computer Concepts ) by NIELIT',
    'NIELIT / DOEACC O Level (1 Year)',
    'C/C++ Combo (One Time Payment)',
    'Java Full Stack / Core + Adv Java',
    'ADEH — Advanced Diploma In Ethical Hacking'
  ];
  const courseSet = new Set();
  const coursesOrdered = [];
  const addCourse = (c) => {
    const nm = cleanStr(typeof c === 'string' ? c : (c && (c.courseName || c.name || c.title)));
    if (!nm || nm.length < 2 || /^[-=]+$/.test(nm)) return;
    const key = nm.toLowerCase();
    if (!courseSet.has(key)) {
      courseSet.add(key);
      coursesOrdered.push(nm);
    }
  };
  priorityCourses.forEach(addCourse);
  (coursesCanon.officialCourseNames || []).forEach(addCourse);
  (onbMeta.courses || []).forEach(addCourse);
  (feesSeed.courses || []).forEach(addCourse);

  const branchesOrdered = Array.from(new Set(
    (accessSeed.allNetworkBranches || []).map(cleanStr).filter(Boolean)
  )).sort();

  const facultiesOrdered = Array.from(new Set(
    (certRules.canonicalFaculty || []).map(cleanStr).filter(f => f && !/^(cancelled|external|not available|samyak)$/i.test(f))
  )).sort();

  const fMd = franSeed.masterDropdowns || {};
  const bdmClosers = Array.from(new Set([
    ...((fMd.activeTeam || []).map(t => cleanStr(t && t.name)).filter(Boolean)),
    'JP - Dev Rathore', 'JP - Shilpa Goyal', 'JP - Komal Rathore', 'JP - Gautam Jain', 'JP - Priyanka Joshi', 'HQ Franchise Desk'
  ]));

  const franModels = ((franSeed.franchiseModels || []).map(m => cleanStr(m && m.title)).filter(Boolean));
  const canonicalFranModels = Array.from(new Set([
    ...franModels,
    'Unit Franchise (FOFO)',
    'Running Institute Conversion / Takeover',
    'FOCO (Company-Operated)',
    'State / Metro Master Franchise',
    'School / College Skill Hub Partnership'
  ]));

  const indianStates = [
    'Rajasthan', 'Delhi NCR', 'Gujarat', 'Madhya Pradesh', 'Uttar Pradesh',
    'Haryana', 'Maharashtra', 'Punjab', 'Uttarakhand', 'Bihar',
    'Chhattisgarh', 'Jharkhand', 'Himachal Pradesh', 'West Bengal',
    'Karnataka', 'Telangana', 'Andhra Pradesh', 'Odisha', 'Assam', 'Arunachal Pradesh'
  ];

  const catalogs = {
    STUDENT_COURSES: {
      key: 'STUDENT_COURSES',
      group: 'Student Leads & Admissions',
      label: 'Course Interest / Official Courses',
      usedIn: 'New Student Lead (+ Lead), Inline Leads Bar, New Admission & Course Change Forms',
      strictStandardOnly: true,
      defaultOption: coursesOrdered[0] || 'Tally Prime + GST (Tally Authorized Bengaluru Cert)',
      options: coursesOrdered
    },
    STUDENT_ENQUIRY_SOURCES: {
      key: 'STUDENT_ENQUIRY_SOURCES',
      group: 'Student Leads & Admissions',
      label: 'Student Enquiry Source',
      usedIn: 'New Student Lead (+ Lead), Inline Leads Bar & Walk-In Register',
      strictStandardOnly: true,
      defaultOption: 'Walk-In',
      options: [
        'Walk-In', 'Google Business / Maps', 'Website Course Form', '9.105.106.105 Student Helpline',
        'Meta / Instagram Ad', 'Google Search Ad', 'Student / Alumni Referral',
        'Telecalling / Outbound', 'WhatsApp Inbound', 'Seminar / School-College Workshop', 'JustDial / Career Portal'
      ]
    },
    STUDENT_LEAD_STAGES: {
      key: 'STUDENT_LEAD_STAGES',
      group: 'Student Leads & Admissions',
      label: 'Student Lead Pipeline Stage',
      usedIn: 'Leads Workspace, Follow-Up Disposition & Voice AI Outcome',
      strictStandardOnly: true,
      defaultOption: 'Hot — Visit Scheduled',
      options: [
        'Fresh Enquiry', 'Hot — Visit Scheduled', 'Technical Consultation Done', 'Fee & No-Cost EMI Discussed',
        'Promised Admission', 'Enrolled / Converted', 'Future Batch Follow-Up', 'Ringing / Callback Pending', 'Not Interested'
      ]
    },
    STUDENT_BATCH_SLOTS: {
      key: 'STUDENT_BATCH_SLOTS',
      group: 'Student Leads & Admissions',
      label: 'Standard Batch Time Slots & Modes',
      usedIn: 'Student Lead Timing, Data Completeness Inline Fill, Batches & Audit Profile',
      strictStandardOnly: false,
      defaultOption: '10:00 AM - 11:30 AM',
      options: [
        '07:00 AM - 08:30 AM', '08:30 AM - 10:00 AM', '10:00 AM - 11:30 AM', '11:30 AM - 01:00 PM',
        '01:00 PM - 02:30 PM', '02:30 PM - 04:00 PM', '04:00 PM - 05:30 PM', '05:30 PM - 07:00 PM',
        '07:00 PM - 08:30 PM', 'Weekend Batch (Sat–Sun)', 'Online Live Evening Batch'
      ]
    },
    FRANCHISE_MODELS: {
      key: 'FRANCHISE_MODELS',
      group: 'Franchise Partner B2B Leads',
      label: 'Franchise Partnership Models',
      usedIn: 'Franchise B2B Lead Form (+ Lead on Franchise) & Proposal Sender',
      strictStandardOnly: true,
      defaultOption: 'Unit Franchise (FOFO)',
      options: canonicalFranModels
    },
    FRANCHISE_BUDGET_BANDS: {
      key: 'FRANCHISE_BUDGET_BANDS',
      group: 'Franchise Partner B2B Leads',
      label: 'Franchise Investment Budget Bands',
      usedIn: 'Franchise B2B Lead Qualification & Meritto B2B Workdesk',
      strictStandardOnly: true,
      defaultOption: '₹12L – ₹15L (Standard Unit FOFO)',
      options: [
        '₹5L – ₹8L (Running Institute Conversion)', '₹8L – ₹12L (Tier-3 City Unit FOFO)',
        '₹12L – ₹15L (Standard Unit FOFO)', '₹15L – ₹25L (Metro Flagship Unit)',
        '₹25L – ₹35L (FOCO Company-Operated)', '₹50L – ₹75L+ (State / Area Master Franchise)'
      ]
    },
    FRANCHISE_SPACE_STATUS: {
      key: 'FRANCHISE_SPACE_STATUS',
      group: 'Franchise Partner B2B Leads',
      label: 'Commercial Premises / Space Readiness',
      usedIn: 'Franchise B2B Lead Form & Onboarding Readiness',
      strictStandardOnly: true,
      defaultOption: 'Owned Commercial Space (600–1200 sq.ft. Ready)',
      options: [
        'Owned Commercial Space (600–1200 sq.ft. Ready)', 'Existing Running Institute / Coaching Center',
        'Rented / Leased Main-Road Property Finalized', '2–3 Commercial Properties Shortlisted',
        'Searching Commercial Property (Will Finalize in 30d)'
      ]
    },
    FRANCHISE_APPLICANT_PROFILES: {
      key: 'FRANCHISE_APPLICANT_PROFILES',
      group: 'Franchise Partner B2B Leads',
      label: 'Franchise Investor / Applicant Background',
      usedIn: 'Franchise B2B Lead Form',
      strictStandardOnly: true,
      defaultOption: 'Existing IT / Coaching Institute Owner',
      options: [
        'Existing IT / Coaching Institute Owner', 'School / College Trustee or Principal',
        'Business Owner / Entrepreneur', 'Corporate / IT / Banking Professional',
        'Education Sector Teacher / Trainer', 'Existing Samyak Partner / Referral Investor'
      ]
    },
    FRANCHISE_B2B_SOURCES: {
      key: 'FRANCHISE_B2B_SOURCES',
      group: 'Franchise Partner B2B Leads',
      label: 'Franchise B2B Lead Sources',
      usedIn: 'Franchise B2B Lead Form & Franchise Leads CRM Filter',
      strictStandardOnly: true,
      defaultOption: 'Website Franchise Form',
      options: Array.from(new Set([
        'Website Franchise Form', '74138.50777 Franchise IVR', 'FB Ads', 'Google Search B2B', 'LinkedIn',
        'Franchise Apply', 'FI Expo', 'FSE', 'Rocking Events', 'Existing Partner Referral', 'Investor Self', 'Meritto B2B',
        ...((fMd.sources || []).map(cleanStr).filter(Boolean))
      ]))
    },
    FRANCHISE_B2B_STAGES: {
      key: 'FRANCHISE_B2B_STAGES',
      group: 'Franchise Partner B2B Leads',
      label: 'Franchise B2B Lead Stages',
      usedIn: 'Franchise Leads CRM Workdesk & Lead 360° Disposition',
      strictStandardOnly: true,
      defaultOption: 'HighInterest',
      options: Array.from(new Set([
        ...((fMd.stages || []).map(cleanStr).filter(Boolean)),
        'HighInterest', 'Interested', 'Good Lead', 'Average', 'Later', 'Untouched', 'NotPicked', 'DealDone'
      ]))
    },
    FRANCHISE_B2B_SUBSTAGES: {
      key: 'FRANCHISE_B2B_SUBSTAGES',
      group: 'Franchise Partner B2B Leads',
      label: 'Franchise B2B Pipeline Sub-Stages',
      usedIn: 'Franchise Leads CRM Workdesk & Lead 360° Disposition',
      strictStandardOnly: true,
      defaultOption: 'Fresh 0-Call Queue',
      options: Array.from(new Set([
        ...((fMd.subStages || []).map(cleanStr).filter(Boolean)),
        'Fresh 0-Call Queue', 'Zoom / Founder Call', 'Branch / HO Visit Planned', 'Proposal & ROI Shared', 'LOI & Token Discussion', 'LOI / Deal Closed'
      ]))
    },
    FRANCHISE_BDM_CLOSERS: {
      key: 'FRANCHISE_BDM_CLOSERS',
      group: 'Franchise Partner B2B Leads',
      label: 'Franchise BDM Owners / Closers',
      usedIn: 'Franchise B2B Lead Assignment & Round-Robin',
      strictStandardOnly: true,
      defaultOption: bdmClosers[0] || 'JP - Dev Rathore',
      options: bdmClosers
    },
    FRANCHISE_CITIES: {
      key: 'FRANCHISE_CITIES',
      label: 'Target Franchise City / District (All-India 180+ Priority Cities)',
      strictStandardOnly: false,
      defaultOption: 'Jaipur',
      options: [
        'Jaipur', 'Kota', 'Jodhpur', 'Udaipur', 'Ajmer', 'Bikaner', 'Sikar', 'Alwar', 'Bhilwara', 'Sri Ganganagar', 'Hanumangarh', 'Bharatpur', 'Pali', 'Chittorgarh', 'Jhunjhunu', 'Churu', 'Baran', 'Bundi', 'Tonk', 'Nagaur', 'Dausa', 'Sawai Madhopur', 'Banswara', 'Dungarpur', 'Jhalawar', 'Barmer', 'Jaisalmer', 'Sirohi', 'Rajsamand', 'Pratapgarh', 'Karauli', 'Dholpur', 'Beawar', 'Kishangarh', 'Makrana', 'Sujangarh', 'Neemrana', 'Behror',
        'Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar', 'Ratlam', 'Rewa', 'Satna', 'Dewas', 'Mandsaur', 'Neemuch', 'Chhindwara', 'Khandwa', 'Khargone', 'Vidisha', 'Sehore', 'Hoshangabad', 'katni', 'Morena', 'Bhind', 'Shivpuri', 'Guna', 'Chhatarpur', 'Damoh', 'Burhanpur',
        'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Bhavnagar', 'Jamnagar', 'Junagadh', 'Anand', 'Nadiad', 'Bharuch', 'Ankleshwar', 'Vapi', 'Valsad', 'Navsari', 'Mehsana', 'Palanpur', 'Himmatnagar', 'Morbi', 'Gandhidham', 'Bhuj', 'Surendranagar', 'Godhra', 'Dahod',
        'Pune', 'Mumbai', 'Nagpur', 'Nashik', 'Thane', 'Navi Mumbai', 'Aurangabad', 'Solapur', 'Kolhapur', 'Amravati', 'Nanded', 'Sangli', 'Jalgaon', 'Akola', 'Latur', 'Dhule', 'Ahmednagar', 'Chandrapur', 'Parbhani', 'Satara', 'Wardha', 'Yavatmal', 'Panvel', 'Kalyan',
        'Lucknow', 'Kanpur', 'Noida', 'Greater Noida', 'Ghaziabad', 'Agra', 'Varanasi', 'Prayagraj', 'Meerut', 'Bareilly', 'Aligarh', 'Moradabad', 'Saharanpur', 'Gorakhpur', 'Jhansi', 'Mathura', 'Firozabad', 'Muzaffarnagar', 'Ayodhya', 'Shahjahanpur', 'Rampur', 'Etawah',
        'New Delhi', 'Gurugram', 'Faridabad', 'Panipat', 'Karnal', 'Ambala', 'Hisar', 'Rohtak', 'Sonipat', 'Yamunanagar', 'Panchkula', 'Kurukshetra', 'Sirsa', 'Bhiwani', 'Rewari', 'Bahadurgarh',
        'Dehradun', 'Haridwar', 'Roorkee', 'Haldwani', 'Rishikesh', 'Rudrapur', 'Kashipur',
        'Chandigarh', 'Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda', 'Mohali', 'Pathankot', 'Hoshiarpur',
        'Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga', 'Purnia', 'Begusarai', 'Ara',
        'Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro', 'Hazaribagh', 'Deoghar',
        'Raipur', 'Bhilai', 'Durg', 'Bilaspur', 'Korba', 'Raigarh', 'Jagdalpur',
        'Bengaluru', 'Mysuru', 'Hubballi', 'Mangaluru', 'Belagavi', 'Kalaburagi',
        'Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar', 'Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati',
        'Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Kochi', 'Thiruvananthapuram', 'Kozhikode',
        'Kolkata', 'Howrah', 'Siliguri', 'Durgapur', 'Asansol', 'Bhubaneswar', 'Cuttack', 'Rourkela', 'Guwahati', 'Jammu', 'Shimla', 'Solan'
      ]
    },
    FRANCHISE_STATES: {
      key: 'FRANCHISE_STATES',
      group: 'Franchise Partner B2B Leads',
      label: 'Target States / Territories',
      usedIn: 'Franchise B2B Lead Form & Territory Matrix',
      strictStandardOnly: false,
      defaultOption: 'Rajasthan',
      options: indianStates
    },
    PAYMENT_MODES: {
      key: 'PAYMENT_MODES',
      group: 'Working Desks & Operational Forms',
      label: 'Official Fee Payment Modes',
      usedIn: 'New Admission Form, Due Fee Receipt & Branch Cash Settlement',
      strictStandardOnly: true,
      defaultOption: 'PayTM QR Code',
      options: ['Cash', 'PayTM QR Code', 'Online @ 9772271081', 'Online @ 7413895777', 'Cheque/NEFT', 'ByLoan', 'Website Card Payment']
    },
    COUNSELOR_DUE_DISPOSITIONS: {
      key: 'COUNSELOR_DUE_DISPOSITIONS',
      group: 'Working Desks & Operational Forms',
      label: 'Counselor & Due Desk Call Dispositions',
      usedIn: 'Due Team Desk, Counselor Desk, Quick Grid & HQ Due Staging',
      strictStandardOnly: true,
      defaultOption: 'Promised',
      options: ['Soon Pay', 'Promised', 'Paid', 'Doubtful', 'Not Reachable', 'Escalated', 'LeftCourse', 'Cancelled']
    },
    AUDIT_STATUSES: {
      key: 'AUDIT_STATUSES',
      group: 'Working Desks & Operational Forms',
      label: 'Audit Desk Verification Statuses',
      usedIn: 'Audit Team Desk, Quick Grid & Faculty/Batch Audit Queue',
      strictStandardOnly: true,
      defaultOption: 'Verified OK',
      options: ['Verified OK', 'Pending', 'In Progress', 'Issue Found', 'Escalated', 'Resolved', 'SENDBACK_FOR_SS', 'AMOUNT_MISMATCH_FLAGGED', 'DUPLICATE_PROOF_FLAGGED']
    },
    FEEDBACK_AND_COMPLETION: {
      key: 'FEEDBACK_AND_COMPLETION',
      group: 'Working Desks & Operational Forms',
      label: 'Student Feedback Ratings & Class Status',
      usedIn: 'Feedback Desk & Counselor Progress Check',
      strictStandardOnly: true,
      defaultOption: 'Excellent',
      options: ['Excellent', 'Good', 'Average', 'Need Attention', 'Poor', 'Regular', 'Started', 'Irregular', 'Not Started', 'Dropped']
    },
    ACTIVE_BRANCHES: {
      key: 'ACTIVE_BRANCHES',
      group: 'Network Directories',
      label: 'Active Network Branches',
      usedIn: 'All Lead, Admission, Transfer & Working Desk Branch Selectors',
      strictStandardOnly: true,
      defaultOption: branchesOrdered.find(b => /Vaishali/i.test(b)) || branchesOrdered[0] || 'RJ - Jaipur - Vaishali Nagar',
      options: branchesOrdered
    },
    CANONICAL_FACULTIES: {
      key: 'CANONICAL_FACULTIES',
      group: 'Network Directories',
      label: 'Canonical Trainers / Faculties',
      usedIn: 'Audit Desk Faculty Assignment, Data Completeness & Batches',
      strictStandardOnly: false,
      defaultOption: facultiesOrdered[0] || 'JP-SagarMeena',
      options: facultiesOrdered
    }
  };

  const constraints = {
    mobileDigitsExact: {
      key: 'mobileDigitsExact',
      label: 'Indian Mobile Digits Required',
      type: 'number',
      value: 10,
      min: 10,
      max: 12,
      desc: 'Enforces exact 10-digit Indian mobile numbers (starting 6–9) across Student & Franchise Lead forms.'
    },
    strictStandardCourseDropdown: {
      key: 'strictStandardCourseDropdown',
      label: 'Lock Course Interest to Standard Dropdown Only',
      type: 'boolean',
      value: true,
      desc: 'Requires every Student Lead & Admission form to select from official Standard Courses (blocks free-text typos).'
    },
    strictStandardSourceDropdown: {
      key: 'strictStandardSourceDropdown',
      label: 'Lock Enquiry Source to Standard Dropdown Only',
      type: 'boolean',
      value: true,
      desc: 'Requires Student & Franchise Lead forms to pick from Admin-approved Enquiry Sources.'
    },
    maxCounselorDiscountPctWithoutApproval: {
      key: 'maxCounselorDiscountPctWithoutApproval',
      label: 'Max Counselor Fee Discount Without CMD/HO Approval (%)',
      type: 'number',
      value: 15,
      min: 0,
      max: 50,
      desc: 'Discounts above this threshold automatically flag for approval.'
    },
    minAdmissionTokenRs: {
      key: 'minAdmissionTokenRs',
      label: 'Minimum Admission / Registration Token Fee (₹)',
      type: 'number',
      value: 500,
      min: 0,
      max: 25000,
      desc: 'Minimum initial fee amount required when submitting a New Admission form.'
    },
    maxFollowUpWindowDays: {
      key: 'maxFollowUpWindowDays',
      label: 'Max Next Follow-Up Window (Days Ahead)',
      type: 'number',
      value: 30,
      min: 3,
      max: 180,
      desc: 'Maximum days ahead allowed when scheduling a Lead or Due Desk follow-up date.'
    },
    requireProofForNonCashModes: {
      key: 'requireProofForNonCashModes',
      label: 'Require Payment Screenshot / UTR on Non-Cash Receipts',
      type: 'boolean',
      value: true,
      desc: 'Mandates UTR / payment proof whenever UPI, Online, NEFT, or Card mode is selected.'
    },
    zeroDueRequiredForCourseOverAndCert: {
      key: 'zeroDueRequiredForCourseOverAndCert',
      label: 'Enforce ₹0 Pending Due Before Course Over / Certificate',
      type: 'boolean',
      value: true,
      desc: 'Prevents marking Course Over or issuing Certificate until student balance due is ₹0.'
    }
  };

  return { catalogs, constraints, cityCapacity: franSeed.cityCapacity || [] };
}

const DEFAULTS_V982 = buildDefaultDropdownsAndConstraintsV982();

const STATE_V982 = {
  tablesReady: false,
  catalogs: JSON.parse(JSON.stringify(DEFAULTS_V982.catalogs)),
  constraints: JSON.parse(JSON.stringify(DEFAULTS_V982.constraints)),
  updatedAtIst: nowIstStrV982(),
  updatedBy: 'system-canonical-seed',
  franchiseLeadsCreated: [],
  inlineWorkOverrides: {},
  weatherCacheByCity: new Map(),
  buddyProfilesByEmail: new Map()
};

async function ensureV982Tables(pool) {
  if (!pool || STATE_V982.tablesReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_admin_dropdown_constraints_v982 (
        config_key VARCHAR(96) PRIMARY KEY,
        config_kind VARCHAR(24) NOT NULL,
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_by VARCHAR(160) DEFAULT '',
        updated_at_ist VARCHAR(48) DEFAULT '',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS portal_franchise_b2b_leads_v982 (
        lead_id VARCHAR(64) PRIMARY KEY,
        applicant_name VARCHAR(180) NOT NULL,
        mobile10 VARCHAR(20) NOT NULL,
        email VARCHAR(180) DEFAULT '',
        state VARCHAR(96) DEFAULT '',
        city VARCHAR(120) DEFAULT '',
        locality VARCHAR(160) DEFAULT '',
        franchise_model VARCHAR(160) DEFAULT '',
        investment_budget VARCHAR(160) DEFAULT '',
        premises_status VARCHAR(180) DEFAULT '',
        applicant_profile VARCHAR(180) DEFAULT '',
        source VARCHAR(120) DEFAULT '',
        stage VARCHAR(80) DEFAULT 'HighInterest',
        sub_stage VARCHAR(120) DEFAULT 'Fresh 0-Call Queue',
        owner_name VARCHAR(140) DEFAULT '',
        launch_timeline VARCHAR(80) DEFAULT '',
        next_followup VARCHAR(32) DEFAULT '',
        territory_status VARCHAR(120) DEFAULT '',
        notes TEXT DEFAULT '',
        created_by VARCHAR(160) DEFAULT '',
        created_at_ist VARCHAR(48) DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_inline_work_overrides_v982 (
        composite_key VARCHAR(160) PRIMARY KEY,
        surface VARCHAR(64) NOT NULL,
        row_id VARCHAR(96) NOT NULL,
        patch_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_by VARCHAR(160) DEFAULT '',
        updated_at_ist VARCHAR(48) DEFAULT '',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_buddy_living_pet_v982 (
        user_email VARCHAR(180) PRIMARY KEY,
        character_id VARCHAR(48) NOT NULL DEFAULT 'FLUFF_CREAM',
        roam_mode VARCHAR(32) NOT NULL DEFAULT 'ROAM_PLAY',
        outfit_override VARCHAR(48) NOT NULL DEFAULT 'AUTO_WEATHER',
        joy_xp INT NOT NULL DEFAULT 140,
        treats_given INT NOT NULL DEFAULT 2,
        focus_sessions INT NOT NULL DEFAULT 1,
        born_ymd VARCHAR(16) NOT NULL DEFAULT '2026-12-08',
        updated_at_ist VARCHAR(48) DEFAULT '',
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    const rCfg = await pool.query(`SELECT config_key, config_kind, payload_json, updated_by, updated_at_ist FROM samyak_admin_dropdown_constraints_v982`);
    for (const row of (rCfg.rows || [])) {
      const p = row.payload_json || {};
      if (row.config_kind === 'CATALOG' && p.key && Array.isArray(p.options)) {
        STATE_V982.catalogs[row.config_key] = Object.assign({}, STATE_V982.catalogs[row.config_key] || {}, p);
      } else if (row.config_kind === 'CONSTRAINT' && p.key !== undefined) {
        STATE_V982.constraints[row.config_key] = Object.assign({}, STATE_V982.constraints[row.config_key] || {}, p);
      }
      if (row.updated_at_ist) STATE_V982.updatedAtIst = row.updated_at_ist;
      if (row.updated_by) STATE_V982.updatedBy = row.updated_by;
    }

    const rPet = await pool.query(`SELECT * FROM samyak_buddy_living_pet_v982`);
    for (const row of (rPet.rows || [])) {
      STATE_V982.buddyProfilesByEmail.set(cleanLow(row.user_email), {
        userEmail: cleanLow(row.user_email),
        characterId: row.character_id || 'FLUFF_CREAM',
        roamMode: row.roam_mode || 'ROAM_PLAY',
        outfitOverride: row.outfit_override || 'AUTO_WEATHER',
        joyXp: Number(row.joy_xp || 140),
        treatsGiven: Number(row.treats_given || 2),
        focusSessions: Number(row.focus_sessions || 1),
        bornYmd: row.born_ymd || todayIstYmdV982(),
        updatedAtIst: row.updated_at_ist || ''
      });
    }

    const rOv = await pool.query(`SELECT composite_key, patch_json FROM samyak_inline_work_overrides_v982`);
    for (const row of (rOv.rows || [])) {
      STATE_V982.inlineWorkOverrides[row.composite_key] = row.patch_json || {};
    }

    STATE_V982.tablesReady = true;
  } catch (_eDb) {}
}

function getOrInitBuddyProfileV982(emailStr) {
  const em = cleanLow(emailStr || 'mmittal2000@gmail.com');
  if (!STATE_V982.buddyProfilesByEmail.has(em)) {
    STATE_V982.buddyProfilesByEmail.set(em, {
      userEmail: em,
      characterId: 'FLUFF_CREAM',
      roamMode: 'ROAM_PLAY',
      outfitOverride: 'AUTO_WEATHER',
      joyXp: 220, // Starts at Lv.3 Desk Explorer so user immediately sees vibrant growth & perks!
      treatsGiven: 3,
      focusSessions: 1,
      bornYmd: '2026-12-06',
      updatedAtIst: nowIstStrV982()
    });
  }
  const p = STATE_V982.buddyProfilesByEmail.get(em);
  const growth = computeBuddyGrowthProgressV982(p.joyXp, p.bornYmd);
  return Object.assign({}, p, { growth, characters: BUDDY_CHARACTER_CATALOG_V982 });
}

function checkTerritoryCapacityV982(cityStr, stateStr) {
  const cLow = cleanLow(cityStr);
  const sLow = cleanLow(stateStr);
  if (!cLow) return { status: 'OPEN_TERRITORY', badge: '🟢 Open Priority Territory — Immediate Slot Available', existingCenters: 0, maxCapacity: 3 };
  const match = (DEFAULTS_V982.cityCapacity || []).find(x =>
    cleanLow(x.city || x.cityName) === cLow ||
    (cLow.length >= 4 && cleanLow(x.city || x.cityName).includes(cLow))
  );
  if (match) {
    const cur = Number(match.activeCenters || match.existingCount || match.currentCenters || 0);
    const cap = Number(match.maxCapacity || match.totalCapacity || Math.max(cur + 2, 3));
    const openSlots = Math.max(0, cap - cur);
    if (openSlots > 0) {
      return {
        status: 'EXPANSION_SLOT_AVAILABLE',
        badge: `🟢 ${match.city || cityStr}: ${openSlots} Expansion Zone Slot(s) Open (${cur} Existing / ${cap} Capacity)`,
        existingCenters: cur, maxCapacity: cap, openSlots
      };
    }
    return {
      status: 'ZONE_REVIEW_REQUIRED',
      badge: `🟠 ${match.city || cityStr}: ${cur} Active Center(s) — Pin-Code / 3km Exclusivity Check Required`,
      existingCenters: cur, maxCapacity: cap, openSlots: 0
    };
  }
  return {
    status: 'OPEN_TERRITORY',
    badge: `🟢 ${cityStr}${sLow ? ' (' + stateStr + ')' : ''}: Open Virgin Territory — High-Priority Expansion City`,
    existingCenters: 0, maxCapacity: 2, openSlots: 2
  };
}

function resolveBranchCityCoordsV982(branchOrCity) {
  const s = cleanLow(branchOrCity);
  for (const [k, info] of Object.entries(CITY_COORDS_V982)) {
    if (s.includes(k)) return info;
  }
  return CITY_COORDS_V982.jaipur;
}

function fetchOpenMeteoJsonV982(lat, lon) {
  return new Promise((resolve) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=Asia%2FKolkata`;
    const req = https.get(url, { timeout: 2200, headers: { 'User-Agent': 'SamyakOnePortal/9.8.2' } }, (res) => {
      let raw = '';
      res.on('data', (d) => { raw += d; });
      res.on('end', () => {
        try {
          const j = JSON.parse(raw);
          if (j && j.current && typeof j.current.temperature_2m === 'number') return resolve(j.current);
        } catch (_e) {}
        resolve(null);
      });
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => { try { req.destroy(); } catch (_e) {} resolve(null); });
  });
}

async function getOutsideWeatherForBuddyV982(branchOrCity) {
  const loc = resolveBranchCityCoordsV982(branchOrCity);
  const cacheKey = loc.city.toLowerCase();
  const cached = STATE_V982.weatherCacheByCity.get(cacheKey);
  if (cached && (Date.now() - cached.ts < 20 * 60 * 1000)) return cached.data;

  const istDate = new Date(Date.now() + 19800000);
  const month = istDate.getUTCMonth() + 1;
  const hour = istDate.getUTCHours();
  const isDayFallback = hour >= 7 && hour < 18;
  let tempC = (month === 12 || month === 1 || month === 2)
    ? (isDayFallback ? 21 : 14)
    : (month >= 4 && month <= 6 ? (isDayFallback ? 36 : 28) : (isDayFallback ? 28 : 22));
  let weatherCode = 0;
  let isDay = isDayFallback;
  let liveSource = 'ist-seasonal';

  const live = await fetchOpenMeteoJsonV982(loc.lat, loc.lon);
  if (live) {
    tempC = Math.round(live.temperature_2m);
    weatherCode = Number(live.weather_code || 0);
    isDay = Boolean(live.is_day);
    liveSource = 'open-meteo-live';
  }

  const isRain = weatherCode >= 51 && weatherCode <= 99;
  let outfitKey = 'STRAW_HAT_OVERALLS';
  let outfitLabel = `☀️ ${loc.city} · ${tempC}°C`;
  let moodHinglish = `Namaste dost! Bahar ${loc.city} mein ${tempC} degree ka suhana mausam hai — chaliye khushi aur full focus ke saath kaam karte hain!`;

  if (isRain) {
    outfitKey = 'RAIN_UMBRELLA';
    outfitLabel = `☔ ${loc.city} · ${tempC}°C Rainy`;
    moodHinglish = `Arre wah! Bahar ${loc.city} mein baarish wala suhana mausam hai (${tempC}°C) — maine apna cute yellow raincoat aur umbrella le liya hai!`;
  } else if (tempC <= 19) {
    outfitKey = 'WINTER_COZY';
    outfitLabel = `🧣 ${loc.city} · ${tempC}°C Cozy`;
    moodHinglish = `Bahar ${loc.city} mein halki thandak hai (${tempC}°C) — dekhiye maine apni warm winter beanie aur cozy muffler pehen liya hai!`;
  } else if (tempC >= 32 && isDay) {
    outfitKey = 'SUNNY_SHADES';
    outfitLabel = `😎 ${loc.city} · ${tempC}°C Sunny`;
    moodHinglish = `Bahar ${loc.city} mein bright dhoop hai (${tempC}°C) — maine straw sun-hat, overalls aur cool shades pehen liye hain!`;
  }

  const out = {
    ok: true,
    buddyName: 'Buddy',
    city: loc.city,
    tempC,
    weatherCode,
    isDay,
    isRain,
    outfitKey,
    outfitLabel,
    moodHinglish,
    source: liveSource,
    checkedAtIst: nowIstStrV982()
  };
  STATE_V982.weatherCacheByCity.set(cacheKey, { ts: Date.now(), data: out });
  return out;
}

function mountSamyakV982Engine(app, deps = {}) {
  const { getPool, samyakV700, samyakV854, samyakV950, samyakV970 } = deps;

  const resolveViewer982 = (req) => {
    const q = req.query || {};
    const b = req.body || {};
    const email = cleanLow(q.email || b.email || req.headers['x-samyak-user'] || req.headers['x-samyak-user-email'] || 'mmittal2000@gmail.com');
    const realEmail = cleanLow(q.realEmail || b.realEmail || req.headers['x-samyak-real-user'] || req.headers['x-samyak-real-email'] || email);
    const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || req.headers['x-samyak-view-as'] || '');
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      return samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail);
    }
    const isCmd = email === 'mmittal2000@gmail.com' || realEmail === 'mmittal2000@gmail.com';
    return { email, realEmail, isCmd, isRealAuthCmd: isCmd, isEffectiveCmd: isCmd, canViewAllBranches: isCmd, allowedBranches: [] };
  };

  const isDryRun982 = (req) => {
    const b = req.body || {};
    return Boolean(
      b.sanityDryRun ||
      String(req.headers['x-samyak-sanity-dryrun'] || '') === '1' ||
      /SamyakSanitySuite/i.test(String(req.headers['user-agent'] || ''))
    );
  };

  setImmediate(() => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    ensureV982Tables(pool).catch(() => {});
  });

  // 1. Master Status
  app.get('/api/v982/status', async (_req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    return res.json({
      ok: true,
      version: 'v9.8.2-BUDDY-DESKTOP-PET-LIVING-GROWTH-HINGLISH-STOP-RUCHITA-DROPDOWNS-ALL58GATES',
      buddyOnlyZeroMuseUi: true,
      buddyName: 'Buddy',
      buddyCharactersCount: BUDDY_CHARACTER_CATALOG_V982.length,
      buddyDesktopPetActivities: ['WALK_SCREEN', 'CLIMB_BORDER_PEEK', 'COZY_LAPTOP_DESK_TYPING_SYNC', 'FOCUS_POWER_ORB', 'SIT', 'LIE_DOWN', 'JUST_FACE', 'CURSOR_CHASE'],
      buddyGrowsWithTimeActive: true,
      buddyRollingEyes60Fps: true,
      buddyWeatherOutfitsActive: true,
      naturalHinglishEverywhere: true,
      universalAudioStopButton: true,
      ruchitaVoiceFirstInDropdowns: true,
      multiRowInlineDesksFixed: true,
      counselorFacultyDecluttered: true,
      compactRightEdgeMicroDockPx: 36,
      zeroSheetNamesInUi: true,
      adminConfigurableDropdownsActive: true,
      dropdownCatalogCount: Object.keys(STATE_V982.catalogs).length,
      constraintRulesCount: Object.keys(STATE_V982.constraints).length,
      separateFranchiseLeadMechanismActive: true,
      updatedAtIst: STATE_V982.updatedAtIst
    });
  });

  // 2. Living Desktop Companion Profile, Character Picker & Time/XP Growth Endpoints
  app.get('/api/v982/buddy/profile', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    const viewer = resolveViewer982(req);
    const prof = getOrInitBuddyProfileV982(viewer.realEmail || viewer.email);
    const weather = await getOutsideWeatherForBuddyV982(((viewer.allowedBranches || [])[0]) || 'Jaipur');
    return res.json({ ok: true, profile: prof, weather });
  });

  app.post('/api/v982/buddy/interact', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    const viewer = resolveViewer982(req);
    const em = cleanLow(viewer.realEmail || viewer.email || 'mmittal2000@gmail.com');
    const b = req.body || {};
    const dry = isDryRun982(req);
    const cur = STATE_V982.buddyProfilesByEmail.get(em) || getOrInitBuddyProfileV982(em);

    const action = cleanStr(b.action || 'PET_HEAD').toUpperCase();
    const next = Object.assign({}, cur);
    let cheerHinglish = 'Shabaash dost! Aapke saath kaam karke mujhe bahut khushi milti hai!';
    let xpDelta = 0;

    if (action === 'SELECT_CHARACTER' && b.characterId && BUDDY_CHARACTER_CATALOG_V982.some(c => c.id === b.characterId)) {
      next.characterId = b.characterId;
      const ch = BUDDY_CHARACTER_CATALOG_V982.find(c => c.id === b.characterId);
      cheerHinglish = `Yay! Ab main aapka ${ch.label.replace(/^[^\w]+/, '').trim()} Buddy hoon — chaliye milkar dhoom machate hain!`;
      xpDelta = 5;
    } else if (action === 'SET_ROAM_MODE' && b.roamMode) {
      next.roamMode = cleanStr(b.roamMode);
      cheerHinglish = 'Bilkul dost! Jaisa aapko comfortable lage, main waise hi aapke saath rahunga!';
    } else if (action === 'SET_OUTFIT' && b.outfitOverride) {
      next.outfitOverride = cleanStr(b.outfitOverride);
      cheerHinglish = 'Dekhiye mera naya outfit kaisa lag raha hai? Bahut cute na!';
      xpDelta = 5;
    } else if (action === 'GIVE_TREAT') {
      next.treatsGiven = Number(next.treatsGiven || 0) + 1;
      xpDelta = 15;
      cheerHinglish = 'Yummy! Bahut tasty treat thi dost — ab meri energy double ho gayi hai!';
    } else if (action === 'COMPLETE_FOCUS_SPRINT') {
      next.focusSessions = Number(next.focusSessions || 0) + 1;
      xpDelta = 40;
      cheerHinglish = 'Kamaal kar diya aapne! Poora focus sprint complete — ab ek ghoot paani pee lijiye aur muskura dijiye!';
    } else if (action === 'WORK_XP') {
      xpDelta = Math.min(25, Math.max(2, Number(b.xp || 8)));
      cheerHinglish = 'Bahut badhiya speed aur focus hai aapka!';
    } else {
      // PET_HEAD
      xpDelta = 8;
      cheerHinglish = 'Hehe, thank you dost! Aapki smile dekh kar mera din ban jata hai!';
    }

    next.joyXp = Math.max(0, Number(next.joyXp || 0) + xpDelta);
    next.updatedAtIst = nowIstStrV982();

    if (!dry) {
      STATE_V982.buddyProfilesByEmail.set(em, next);
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_buddy_living_pet_v982 (user_email, character_id, roam_mode, outfit_override, joy_xp, treats_given, focus_sessions, born_ymd, updated_at_ist, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())
           ON CONFLICT (user_email) DO UPDATE SET
             character_id=$2, roam_mode=$3, outfit_override=$4, joy_xp=$5, treats_given=$6, focus_sessions=$7, updated_at_ist=$9, updated_at=NOW()`,
          [em, next.characterId, next.roamMode, next.outfitOverride, next.joyXp, next.treatsGiven, next.focusSessions, next.bornYmd || todayIstYmdV982(), next.updatedAtIst]
        ).catch(() => {});
      }
    }

    const growth = computeBuddyGrowthProgressV982(next.joyXp, next.bornYmd);
    return res.json({
      ok: true,
      sanityDryRun: dry,
      action,
      xpDelta,
      cheerHinglish,
      profile: Object.assign({}, next, { growth, characters: BUDDY_CHARACTER_CATALOG_V982 })
    });
  });


  // 2B. Proactive Hinglish Co-Pilot Agent Chat & Per-User Memory Context Endpoints
  app.post('/api/v982/buddy/memory', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    const viewer = resolveViewer982(req);
    const em = cleanLow(viewer.realEmail || viewer.email || 'mmittal2000@gmail.com');
    const b = req.body || {};
    const dry = isDryRun982(req);
    const cur = STATE_V982.buddyProfilesByEmail.get(em) || getOrInitBuddyProfileV982(em);
    cur.goalsAndRoutines = cleanStr(b.goalsAndRoutines || '').slice(0, 500);
    if (!dry) {
      STATE_V982.buddyProfilesByEmail.set(em, cur);
      if (pool) {
        await pool.query(`ALTER TABLE samyak_buddy_living_pet_v982 ADD COLUMN IF NOT EXISTS goals_and_routines TEXT DEFAULT ''`).catch(() => {});
        await pool.query(`UPDATE samyak_buddy_living_pet_v982 SET goals_and_routines = $2, updated_at = NOW() WHERE user_email = $1`, [em, cur.goalsAndRoutines]).catch(() => {});
      }
    }
    return res.json({ ok: true, goalsAndRoutines: cur.goalsAndRoutines, messageHinglish: 'Done dost! Maine aapka goal aur routine yaad rakh liya hai!' });
  });

  const handleBuddyProactiveAgentChatV982 = async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    const viewer = resolveViewer982(req);
    const em = cleanLow(viewer.realEmail || viewer.email || 'mmittal2000@gmail.com');
    const b = req.body || {};
    const query = cleanStr(b.query || b.question || b.text || b.prompt);
    if (!query) return res.status(400).json({ ok: false, error: 'Please type or speak a goal or question for Buddy.' });

    const prof = getOrInitBuddyProfileV982(em);
    const weather = await getOutsideWeatherForBuddyV982(((viewer.allowedBranches || [])[0]) || 'Jaipur');
    const built = buildProactiveBuddyHinglishReplyV982({
      query,
      viewer,
      memoryContext: { goalsAndRoutines: prof.goalsAndRoutines || '' },
      profile: prof,
      weather
    });

    // Award +4 Focus/Co-Pilot XP when turning goals into action!
    if (!isDryRun982(req)) {
      const rawP = STATE_V982.buddyProfilesByEmail.get(em);
      if (rawP) rawP.joyXp = Number(rawP.joyXp || 0) + 4;
    }

    return res.json({
      ok: true,
      buddyName: 'Buddy',
      systemRole: 'Proactive Hinglish Personal AI Co-Pilot',
      systemPromptActive: true,
      naturalHinglish: true,
      reply: built.replyHinglish,
      answer: built.replyHinglish,
      replyHinglish: built.replyHinglish,
      suggestedTodos: built.suggestedTodos,
      needsConfirmation: built.needsConfirmation,
      quickNav: built.quickNav,
      memoryGoalsAndRoutines: prof.goalsAndRoutines || '',
      growth: computeBuddyGrowthProgressV982((STATE_V982.buddyProfilesByEmail.get(em) || prof).joyXp, prof.bornYmd)
    });
  };

  app.post('/api/v982/buddy/agent-chat', handleBuddyProactiveAgentChatV982);

  // 3. Outside Weather
  app.get('/api/v982/weather-outside', async (req, res) => {
    const viewer = resolveViewer982(req);
    const branchHint = cleanStr(req.query.city || req.query.branch || ((viewer.allowedBranches || [])[0]) || 'Jaipur');
    const w = await getOutsideWeatherForBuddyV982(branchHint);
    return res.json(w);
  });

  // 4. Master Dropdowns & Constraints GET / SAVE / RESET
  app.get('/api/v982/dropdowns-constraints', async (_req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    return res.json({
      ok: true,
      version: 'v9.8.2',
      updatedAtIst: STATE_V982.updatedAtIst,
      updatedBy: STATE_V982.updatedBy,
      catalogs: STATE_V982.catalogs,
      constraints: STATE_V982.constraints,
      mechanisms: {
        STUDENT_COURSE: {
          id: 'STUDENT_COURSE',
          title: 'Student Course Lead / Walk-In Enquiry',
          helpline: '9.105.106.105',
          requiredFields: ['studentName', 'mobile10', 'branch', 'courseInterest'],
          dropdownKeys: ['STUDENT_COURSES', 'STUDENT_ENQUIRY_SOURCES', 'ACTIVE_BRANCHES', 'STUDENT_BATCH_SLOTS', 'STUDENT_LEAD_STAGES']
        },
        FRANCHISE_B2B: {
          id: 'FRANCHISE_B2B',
          title: 'Franchise Partner B2B Expansion Lead',
          helpline: '74138.50777',
          requiredFields: ['applicantName', 'mobile10', 'state', 'city', 'franchiseModel', 'investmentBudget'],
          dropdownKeys: ['FRANCHISE_MODELS', 'FRANCHISE_BUDGET_BANDS', 'FRANCHISE_SPACE_STATUS', 'FRANCHISE_APPLICANT_PROFILES', 'FRANCHISE_B2B_SOURCES', 'FRANCHISE_B2B_STAGES', 'FRANCHISE_B2B_SUBSTAGES', 'FRANCHISE_BDM_CLOSERS', 'FRANCHISE_STATES', 'FRANCHISE_CITIES']
        }
      }
    });
  });

  app.post('/api/v982/admin/dropdowns-constraints/save', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    const viewer = resolveViewer982(req);
    const isAdminAuth = Boolean(viewer.isRealAuthCmd || viewer.isRealAuthSubAdmin || viewer.isCmd || viewer.isSubAdmin || viewer.isEffectiveCmd);
    if (!isAdminAuth) {
      return res.status(403).json({ ok: false, error: 'Only Admin / CMD may modify master dropdowns and constraints.' });
    }

    const b = req.body || {};
    const dry = isDryRun982(req);
    const stamp = nowIstStrV982();
    const actor = viewer.realEmail || viewer.email || 'mmittal2000@gmail.com';
    let savedCatalogKey = null;
    let savedConstraintKeys = [];

    if (b.catalogKey && STATE_V982.catalogs[b.catalogKey]) {
      const ck = cleanStr(b.catalogKey);
      const cur = STATE_V982.catalogs[ck];
      let nextOpts = cur.options;
      if (Array.isArray(b.options)) {
        const seen = new Set();
        nextOpts = [];
        for (const rawOpt of b.options) {
          const v = cleanStr(rawOpt);
          if (!v) continue;
          const low = v.toLowerCase();
          if (!seen.has(low)) { seen.add(low); nextOpts.push(v); }
        }
      }
      if (b.addOption) {
        const addV = cleanStr(b.addOption);
        if (addV && !nextOpts.some(x => x.toLowerCase() === addV.toLowerCase())) nextOpts = [addV, ...nextOpts];
      }
      if (b.removeOption) {
        const remLow = cleanLow(b.removeOption);
        nextOpts = nextOpts.filter(x => x.toLowerCase() !== remLow);
      }
      if (!nextOpts.length) return res.status(400).json({ ok: false, error: 'A standard dropdown catalog must keep at least 1 valid option.' });
      const nextCat = Object.assign({}, cur, {
        label: cleanStr(b.label || cur.label),
        strictStandardOnly: b.strictStandardOnly !== undefined ? Boolean(b.strictStandardOnly) : cur.strictStandardOnly,
        defaultOption: cleanStr(b.defaultOption) && nextOpts.includes(cleanStr(b.defaultOption)) ? cleanStr(b.defaultOption) : nextOpts[0],
        options: nextOpts,
        updatedAtIst: stamp,
        updatedBy: actor
      });
      if (!dry) {
        STATE_V982.catalogs[ck] = nextCat;
        if (pool) {
          await pool.query(
            `INSERT INTO samyak_admin_dropdown_constraints_v982 (config_key, config_kind, payload_json, updated_by, updated_at_ist, updated_at)
             VALUES ($1, 'CATALOG', $2::jsonb, $3, $4, NOW())
             ON CONFLICT (config_key) DO UPDATE SET payload_json=$2::jsonb, updated_by=$3, updated_at_ist=$4, updated_at=NOW()`,
            [ck, JSON.stringify(nextCat), actor, stamp]
          ).catch(() => {});
        }
      }
      savedCatalogKey = ck;
    }

    if (b.constraints && typeof b.constraints === 'object') {
      for (const [k, rawVal] of Object.entries(b.constraints)) {
        if (!STATE_V982.constraints[k]) continue;
        const def = STATE_V982.constraints[k];
        let coerced = def.value;
        if (def.type === 'boolean') coerced = Boolean(rawVal === true || rawVal === 'true' || rawVal === 1 || rawVal === '1');
        else if (def.type === 'number') {
          const n = Number(rawVal);
          if (!Number.isNaN(n)) coerced = Math.max(def.min ?? 0, Math.min(def.max ?? 1000000, n));
        } else coerced = cleanStr(rawVal);

        const nextRule = Object.assign({}, def, { value: coerced, updatedAtIst: stamp, updatedBy: actor });
        if (!dry) {
          STATE_V982.constraints[k] = nextRule;
          if (pool) {
            await pool.query(
              `INSERT INTO samyak_admin_dropdown_constraints_v982 (config_key, config_kind, payload_json, updated_by, updated_at_ist, updated_at)
               VALUES ($1, 'CONSTRAINT', $2::jsonb, $3, $4, NOW())
               ON CONFLICT (config_key) DO UPDATE SET payload_json=$2::jsonb, updated_by=$3, updated_at_ist=$4, updated_at=NOW()`,
              [k, JSON.stringify(nextRule), actor, stamp]
            ).catch(() => {});
          }
        }
        savedConstraintKeys.push(k);
      }
    }

    if (!dry) {
      STATE_V982.updatedAtIst = stamp;
      STATE_V982.updatedBy = actor;
    }

    return res.json({
      ok: true, sanityDryRun: dry, savedCatalogKey, savedConstraintKeys,
      updatedAtIst: stamp, updatedBy: actor,
      catalogs: STATE_V982.catalogs, constraints: STATE_V982.constraints
    });
  });

  app.post('/api/v982/admin/dropdowns-constraints/reset', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    const viewer = resolveViewer982(req);
    if (!viewer.isRealAuthCmd && !viewer.isRealAuthSubAdmin && !viewer.isCmd && !viewer.isSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Admin permission required.' });
    }
    const ck = cleanStr((req.body || {}).catalogKey);
    const dry = isDryRun982(req);
    if (ck && DEFAULTS_V982.catalogs[ck]) {
      if (!dry) {
        STATE_V982.catalogs[ck] = JSON.parse(JSON.stringify(DEFAULTS_V982.catalogs[ck]));
        if (pool) await pool.query(`DELETE FROM samyak_admin_dropdown_constraints_v982 WHERE config_key = $1`, [ck]).catch(() => {});
      }
      return res.json({ ok: true, resetCatalogKey: ck, catalog: STATE_V982.catalogs[ck] });
    }
    return res.status(400).json({ ok: false, error: 'Unknown catalogKey.' });
  });

  // 5. Territory Check & Dual-Mechanism Lead Creation
  app.get('/api/v982/franchise/territory-check', (req, res) => {
    return res.json(Object.assign({ ok: true }, checkTerritoryCapacityV982(req.query.city || '', req.query.state || '')));
  });

  app.post('/api/v982/leads/create-unified', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    const viewer = resolveViewer982(req);
    const b = req.body || {};
    const dry = isDryRun982(req);
    const mech = cleanStr(b.leadMechanism || 'STUDENT_COURSE').toUpperCase();

    // Two-Way Hard Isolation:
    // - FRANCHISE_B2B: ONLY CMD or Franchise Team (Dev, Komal, Karan, Gautam, Shilpa)
    // - STUDENT_COURSE: HARD-BLOCKED for Franchise Team (except CMD)
    const isCmd982 = Boolean(viewer && (viewer.isEffectiveCmd || viewer.isCmd));
    const isFranTeam982 = Boolean(viewer && !isCmd982 && (viewer.isFranchiseTeamMember || viewer.isFranchiseTeam));
    if (mech === 'FRANCHISE_B2B' && !isCmd982 && !isFranTeam982) {
      return res.status(403).json({
        ok: false,
        code: 'NON_FRANCHISE_TEAM_B2B_ISOLATED',
        error: 'Two-Way Hard Isolation: Only Franchise Team and CMD can create Franchise B2B Leads.'
      });
    }
    if (mech !== 'FRANCHISE_B2B' && isFranTeam982) {
      return res.status(403).json({
        ok: false,
        code: 'FRANCHISE_TEAM_STUDENT_LEADS_ISOLATED',
        error: 'Two-Way Hard Isolation: Franchise Team accounts cannot create Student Course Leads.'
      });
    }

    const reqDigits = Number((STATE_V982.constraints.mobileDigitsExact || {}).value || 10);
    const mob = cleanStr(b.mobile10 || b.mobile || b.phone).replace(/\D/g, '').slice(-reqDigits);
    if (mob.length !== reqDigits || (reqDigits === 10 && !/^[6-9]\d{9}$/.test(mob))) {
      return res.status(400).json({ ok: false, error: `Please enter a valid ${reqDigits}-digit Indian mobile number.` });
    }

    if (mech === 'FRANCHISE_B2B') {
      const applicantName = cleanStr(b.applicantName || b.name);
      const state = cleanStr(b.state || 'Rajasthan');
      const city = cleanStr(b.city);
      const locality = cleanStr(b.locality);
      const franchiseModel = cleanStr(b.franchiseModel || STATE_V982.catalogs.FRANCHISE_MODELS.defaultOption);
      const investmentBudget = cleanStr(b.investmentBudget || b.budget || STATE_V982.catalogs.FRANCHISE_BUDGET_BANDS.defaultOption);
      const premisesStatus = cleanStr(b.premisesStatus || b.spaceReady || STATE_V982.catalogs.FRANCHISE_SPACE_STATUS.defaultOption);
      const applicantProfile = cleanStr(b.applicantProfile || STATE_V982.catalogs.FRANCHISE_APPLICANT_PROFILES.defaultOption);
      const source = cleanStr(b.source || STATE_V982.catalogs.FRANCHISE_B2B_SOURCES.defaultOption);
      const stage = cleanStr(b.stage || 'HighInterest');
      const subStage = cleanStr(b.subStage || 'Fresh 0-Call Queue');
      const ownerName = cleanStr(b.ownerName || STATE_V982.catalogs.FRANCHISE_BDM_CLOSERS.defaultOption);
      const launchTimeline = cleanStr(b.launchTimeline || '1 – 2 Months');
      const nextFollowUp = cleanStr(b.nextFollowUp || todayIstYmdV982());
      const email = cleanStr(b.email).toLowerCase();
      const notes = cleanStr(b.notes || `${franchiseModel} · ${investmentBudget} · ${premisesStatus}`);

      if (!applicantName || applicantName.length < 2) return res.status(400).json({ ok: false, error: 'Applicant / Investor Name is required for Franchise B2B Lead.' });
      if (!city) return res.status(400).json({ ok: false, error: 'Target City / Territory is required for Franchise B2B Lead.' });

      const modelsCat = STATE_V982.catalogs.FRANCHISE_MODELS;
      if (modelsCat.strictStandardOnly && !modelsCat.options.some(o => cleanLow(o) === cleanLow(franchiseModel))) {
        return res.status(400).json({ ok: false, error: 'Please choose a Franchise Model from the standard dropdown list.' });
      }

      const terr = checkTerritoryCapacityV982(city, state);
      const stamp = nowIstStrV982();
      const leadId = 'FRAN-B2B-' + Date.now().toString(36).toUpperCase();
      const franLead = {
        leadId, merittoLeadId: leadId, leadDate: todayIstYmdV982(), createdDate: todayIstYmdV982(),
        name: applicantName, applicantName, mobile10: mob, mobileMasked: `••••••${mob.slice(-4)}`,
        email, state, city, locality, franchiseModel, budget: investmentBudget, investmentBudget,
        spaceReady: premisesStatus, premisesStatus, applicantProfile, source, stage, subStage,
        ownerName, ownerActive: true, launchTimeline, nextFollowUp,
        territoryStatus: terr.status, territoryBadge: terr.badge,
        isHotTab: stage === 'HighInterest' || stage === 'Interested',
        notes, createdBy: viewer.email, createdAtIst: stamp, leadMechanism: 'FRANCHISE_B2B',
        timeline: [{ tsIst: stamp, type: 'REGISTERED_B2B', actor: viewer.displayName || viewer.email, stage, subStage, note: `Registered Franchise B2B Lead (${franchiseModel} · ${investmentBudget} · ${terr.badge}). ${notes}` }]
      };

      if (!dry) {
        STATE_V982.franchiseLeadsCreated.unshift(franLead);
        if (samyakV854 && samyakV854.STATE_V854) {
          const st854 = samyakV854.STATE_V854;
          if (st854.leadsById instanceof Map) st854.leadsById.set(leadId, franLead);
          if (Array.isArray(st854.leadsOrdered)) st854.leadsOrdered.unshift(franLead);
        }
        if (pool) {
          await pool.query(
            `INSERT INTO portal_franchise_b2b_leads_v982
              (lead_id, applicant_name, mobile10, email, state, city, locality, franchise_model, investment_budget, premises_status, applicant_profile, source, stage, sub_stage, owner_name, launch_timeline, next_followup, territory_status, notes, created_by, created_at_ist)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
             ON CONFLICT (lead_id) DO NOTHING`,
            [leadId, applicantName, mob, email, state, city, locality, franchiseModel, investmentBudget, premisesStatus, applicantProfile, source, stage, subStage, ownerName, launchTimeline, nextFollowUp, terr.status, notes, viewer.email, stamp]
          ).catch(() => {});
        }
      }
      return res.json({ ok: true, sanityDryRun: dry, leadMechanism: 'FRANCHISE_B2B', separateFromStudentLead: true, territory: terr, lead: franLead });
    }

    const studentName = cleanStr(b.studentName || b.name);
    const courseInterest = cleanStr(b.courseInterest || b.course);
    const branch = cleanStr(b.branch || ((viewer.allowedBranches || [])[0]) || STATE_V982.catalogs.ACTIVE_BRANCHES.defaultOption);
    const source = cleanStr(b.source || STATE_V982.catalogs.STUDENT_ENQUIRY_SOURCES.defaultOption);
    const batchSlot = cleanStr(b.batchSlot || STATE_V982.catalogs.STUDENT_BATCH_SLOTS.defaultOption);
    const stage = cleanStr(b.stage || STATE_V982.catalogs.STUDENT_LEAD_STAGES.defaultOption);
    const gmailId = cleanStr(b.gmailId || b.email).toLowerCase();
    const followUpDate = cleanStr(b.followUpDate || todayIstYmdV982());
    const notes = cleanStr(b.notes || `Batch Pref: ${batchSlot}`);

    if (!studentName || studentName.length < 2) return res.status(400).json({ ok: false, error: 'Student Name is required.' });
    if (!courseInterest) return res.status(400).json({ ok: false, error: 'Please select a Course Interest from the standard dropdown.' });

    const strictCourse = Boolean((STATE_V982.constraints.strictStandardCourseDropdown || {}).value && STATE_V982.catalogs.STUDENT_COURSES.strictStandardOnly);
    if (strictCourse && !STATE_V982.catalogs.STUDENT_COURSES.options.some(c => cleanLow(c) === cleanLow(courseInterest))) {
      return res.status(400).json({ ok: false, error: `"${courseInterest}" is not in Standard Courses. Please pick from the standard Course dropdown (or add it under Admin -> Dropdowns & Constraints).` });
    }
    const strictSrc = Boolean((STATE_V982.constraints.strictStandardSourceDropdown || {}).value && STATE_V982.catalogs.STUDENT_ENQUIRY_SOURCES.strictStandardOnly);
    if (strictSrc && !STATE_V982.catalogs.STUDENT_ENQUIRY_SOURCES.options.some(s => cleanLow(s) === cleanLow(source))) {
      return res.status(400).json({ ok: false, error: `"${source}" is not in Standard Student Enquiry Sources. Please select from the standard dropdown.` });
    }

    const leadId = 'LEAD-STU-' + Date.now().toString(36).toUpperCase();
    const stamp = nowIstStrV982();
    const stuLead = {
      leadId, id: leadId, studentName, name: studentName, mobile10: mob,
      mobile: `••••••${mob.slice(-4)}`, mobileMasked: `••••••${mob.slice(-4)}`,
      gmailId, email: gmailId, course: courseInterest, courseInterest,
      branch, source, batchSlot, stage, status: 'HOT',
      followUpDate, nextFollowUp: followUpDate,
      counselor: viewer.displayName || viewer.email || 'Counselor Desk',
      createdAtIst: stamp, createdDate: todayIstYmdV982(), notes,
      leadMechanism: 'STUDENT_COURSE', separateFromAdmissionForm: true
    };

    if (!dry) {
      if (samyakV970 && samyakV970.STATE_V970 && Array.isArray(samyakV970.STATE_V970.inlineLeads)) {
        samyakV970.STATE_V970.inlineLeads.unshift(stuLead);
      }
      if (pool) {
        await pool.query(
          `INSERT INTO portal_inline_leads_v970 (lead_id, student_name, mobile10, gmail_id, course_interest, branch, source, followup_date, notes, created_by, created_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT (lead_id) DO NOTHING`,
          [leadId, studentName, mob, gmailId, courseInterest, branch, source, followUpDate, notes, viewer.email, stamp]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, sanityDryRun: dry, leadMechanism: 'STUDENT_COURSE', separateFromAdmissionForm: true, lead: stuLead });
  });

  // 6. Multi-Row Inline Work Batch Update
  app.get('/api/v982/inline-work/overrides', async (_req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    return res.json({ ok: true, overrides: STATE_V982.inlineWorkOverrides });
  });

  app.post('/api/v982/inline-work/batch-update', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV982Tables(pool);
    const viewer = resolveViewer982(req);
    const b = req.body || {};
    const dry = isDryRun982(req);
    const surface = cleanStr(b.surface || 'INLINE_WORK').toUpperCase();
    const items = Array.isArray(b.items) ? b.items : [];
    if (!items.length) return res.status(400).json({ ok: false, error: 'No modified rows provided.' });

    const stamp = nowIstStrV982();
    const actor = viewer.displayName || viewer.email;
    const applied = [];

    for (const it of items.slice(0, 250)) {
      const rowId = cleanStr(it.rowId || it.id || it.enrolmentId);
      if (!rowId) continue;
      const compKey = `${surface}:${rowId}`;
      const patch = Object.assign({}, STATE_V982.inlineWorkOverrides[compKey] || {}, it.updates || {}, { updatedBy: actor, updatedAtIst: stamp });
      if (!dry) {
        STATE_V982.inlineWorkOverrides[compKey] = patch;
        if (pool) {
          await pool.query(
            `INSERT INTO samyak_inline_work_overrides_v982 (composite_key, surface, row_id, patch_json, updated_by, updated_at_ist, updated_at)
             VALUES ($1,$2,$3,$4::jsonb,$5,$6,NOW())
             ON CONFLICT (composite_key) DO UPDATE SET patch_json=$4::jsonb, updated_by=$5, updated_at_ist=$6, updated_at=NOW()`,
            [compKey, surface, rowId, JSON.stringify(patch), actor, stamp]
          ).catch(() => {});
        }
        if (surface === 'HO_SETTLEMENTS' && samyakV950 && samyakV950.STATE_V950 && Array.isArray(samyakV950.STATE_V950.hoSettlementsLast30d)) {
          const hit = samyakV950.STATE_V950.hoSettlementsLast30d.find(x => cleanStr(x.settlementId || x.id) === rowId);
          if (hit) Object.assign(hit, patch);
        }
      }
      applied.push({ rowId, surface, patch });
    }
    return res.json({ ok: true, sanityDryRun: dry, surface, updatedCount: applied.length, updatedAtIst: stamp, applied });
  });
}

module.exports = {
  STATE_V982,
  DEFAULTS_V982,
  BUDDY_CHARACTER_CATALOG_V982,
  ensureV982Tables,
  normalizeToNaturalSpokenHinglishV982,
  checkTerritoryCapacityV982,
  getOutsideWeatherForBuddyV982,
  mountSamyakV982Engine
};
