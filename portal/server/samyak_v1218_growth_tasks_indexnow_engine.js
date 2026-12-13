'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.8 (Gate 127) — PRIORITY #2
 * Aggressive 1-2-3 Color-Coded Recurring Growth Tasks (All 144+ Branches:
 * Brand-Owned + JV + Franchise, Afroz SEO, Placement Cell) + 30s Bilingual
 * ("📖 How To" EN + Devanagari Hindi) Guides + Automated Mon/Thu IndexNow Ping
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

function getIstNowV1218() {
  return new Date(Date.now() + 19800000);
}

function getIstYmdV1218(offsetDays = 0) {
  return new Date(Date.now() + 19800000 + Number(offsetDays || 0) * 86400000).toISOString().slice(0, 10);
}

function slugifyBranchV1218(name) {
  return cleanLow(name).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'branch';
}

const INDEXNOW_CITIES_V1218 = [
  'jaipur', 'jodhpur', 'udaipur', 'kota', 'ajmer', 'alwar', 'bhilwara', 'sikar',
  'delhi', 'gurugram', 'faridabad', 'mumbai', 'pune', 'ahmedabad', 'indore'
];

const INDEXNOW_COURSES_V1218 = [
  'data-analytics', 'python-programming', 'full-stack-web-development', 'java-full-stack',
  'tally-prime-gst', 'digital-marketing', 'graphic-design', 'ui-ux-design',
  'autocad-civil-mechanical', 'c-cpp-dsa', 'excel-power-bi', 'cyber-security'
];

const INDEXNOW_CORE_URLS_V1218 = [
  'https://samyakinfotech.com/',
  'https://samyakinfotech.com/courses',
  'https://samyakinfotech.com/branches',
  'https://samyakinfotech.com/jobs',
  'https://samyakinfotech.com/placements'
];

function buildIndexNowPriorityUrlsV1218() {
  const urls = [...INDEXNOW_CORE_URLS_V1218];
  for (const city of INDEXNOW_CITIES_V1218) {
    for (const course of INDEXNOW_COURSES_V1218) {
      urls.push(`https://samyakinfotech.com/courses/${course}-in-${city}`);
    }
  }
  return urls; // 5 core + 180 CityxCourse = 185 URLs
}

function loadAllActiveBranchesV1218(samyakV700) {
  const seen = new Map();
  let brandOwnedSet = new Set();
  try {
    const seedPath = path.join(__dirname, 'seed_portal_access_and_staff_v445.json');
    const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    brandOwnedSet = new Set((seed.brandOwnedBranches || []).map(cleanLow).filter(Boolean));
    for (const b of (seed.allNetworkBranches || [])) {
      const name = cleanStr(b);
      if (name && !seen.has(cleanLow(name))) seen.set(cleanLow(name), name);
    }
  } catch (_eSeed) {}

  if (samyakV700 && samyakV700.BRANCH_GBP_INDEX_V700) {
    for (const b of Object.keys(samyakV700.BRANCH_GBP_INDEX_V700)) {
      const name = cleanStr(b);
      if (name && !seen.has(cleanLow(name))) seen.set(cleanLow(name), name);
    }
  }

  const branches = Array.from(seen.values()).sort((a, b) => a.localeCompare(b));
  return branches.map((branchName) => {
    const isBrandOwned = brandOwnedSet.has(cleanLow(branchName));
    return {
      branch: branchName,
      slug: slugifyBranchV1218(branchName),
      tier: isBrandOwned ? 'BRAND_OWNED' : 'FRANCHISE_OR_JV'
    };
  });
}

function buildBranchGrowthTaskSpecsV1218(branchName, slug, todayYmd, weeklyYmd, monthlyYmd) {
  return [
    {
      taskId: `GROWTH-BR-${slug}-D1`,
      cadence: 'DAILY',
      colorTag: 'RED',
      priority: 'URGENT',
      targetRole: 'BRANCH',
      projectName: 'Growth 1-2-3 (Daily)',
      branch: branchName,
      ownerEmail: `branch-growth@${slug}.samyak.local`,
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: todayYmd,
      title: `🔴 DAILY · [${branchName}] Call All New Leads <15m & Book Lab Counselling`,
      notes: '1. Open Leads → Follow-ups & call every new lead within 15 minutes.\n2. Send 1-Tap Branch Location Kit (Google Maps Pin + Address + 9.105.106.105).\n3. Invite student for 1-on-1 Expert Career Counselling & Practical Lab Tour (Strictly NO Demo wording).',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Click Leads → Follow-ups & sort by Newest First.',
        '2. Dial within 15 mins, listen to career goal, then tap 📍 Location Kit → New Lead Call → Send on WhatsApp.',
        '3. Log exact next follow-up date & book a Lab Counselling slot (never promise Free Demo).',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. पोर्टल में Leads → Follow-ups खोलें और हर नई लीड पर 15 मिनट के भीतर कॉल करें।',
        '2. छात्र का करियर लक्ष्य समझकर 📍 Location Kit से ब्रांच का मैप पिन और 9.105.106.105 व्हाट्सएप करें।',
        '3. छात्र को 1-on-1 एक्सपर्ट करियर काउंसलिंग और प्रैक्टिकल लैब विजिट के लिए आमंत्रित करें (Demo शब्द का उपयोग न करें)।'
      ].join('\n')
    },
    {
      taskId: `GROWTH-BR-${slug}-D2`,
      cadence: 'DAILY',
      colorTag: 'RED',
      priority: 'HIGH',
      targetRole: 'BRANCH',
      projectName: 'Growth 1-2-3 (Daily)',
      branch: branchName,
      ownerEmail: `branch-growth@${slug}.samyak.local`,
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: todayYmd,
      title: `🔴 DAILY · [${branchName}] Post 1 Live GBP Photo + WhatsApp Status + 2 Student Reviews`,
      notes: '1. Upload 1 clean real classroom/lab photo to Google Business Profile (GBP).\n2. Post today\'s batch update on Branch 777 WhatsApp Status.\n3. Request 2 happy students to submit genuine 5★ Google Reviews with course & city name.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Take 1 bright landscape photo of live practical class or certificate handover.',
        '2. Upload to your branch GBP listing & share the same update on Branch WhatsApp Status with 9.105.106.105.',
        '3. Open 📍 Location Kit → share Google Review link with 2 students who completed a milestone today.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. लाइव प्रैक्टिकल क्लास या सर्टिफिकेट वितरण की 1 साफ फोटो लें।',
        '2. इसे ब्रांच के Google Business Profile (GBP) पर अपलोड करें और ब्रांच व्हाट्सएप स्टेटस पर लगाएं।',
        '3. आज 2 संतुष्ट छात्रों से कोर्स और शहर के नाम के साथ असली Google Review करवाएं।'
      ].join('\n')
    },
    {
      taskId: `GROWTH-BR-${slug}-D3`,
      cadence: 'DAILY',
      colorTag: 'RED',
      priority: 'HIGH',
      targetRole: 'BRANCH',
      projectName: 'Growth 1-2-3 (Daily)',
      branch: branchName,
      ownerEmail: `branch-growth@${slug}.samyak.local`,
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: todayYmd,
      title: `🔴 DAILY · [${branchName}] Zero-Leakage Due Fee Follow-Up & Colored Receipt Check`,
      notes: '1. Open Students → Fees & Receipts and call every due installment scheduled today.\n2. Share Razorpay Payment Link / QR or collect at counter with printed Colored Receipt photo.\n3. Verify 100% same-day Settlement match before 7:30 PM IST.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Open + Forms → Due Fee Form, enter Enrolment ID & click 🔍 Auto Fetch.',
        '2. For online payment, share Razorpay QR; for cash/non-Razorpay, upload clear Colored Receipt photo.',
        '3. Cross-check daily collection total in Settlement tab before closing the center.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. + Forms → Due Fee Form खोलें, Enrolment ID डालें और 🔍 Auto Fetch दबाएं।',
        '2. ऑनलाइन भुगतान हेतु Razorpay लिंक भेजें; कैश या अन्य भुगतान पर रंगीन रसीद की साफ फोटो अवश्य अपलोड करें।',
        '3. शाम 7:30 बजे से पहले Settlement में आज के कुल कलेक्शन का ₹0 अंतर के साथ मिलान करें।'
      ].join('\n')
    },
    {
      taskId: `GROWTH-BR-${slug}-W1`,
      cadence: 'WEEKLY',
      colorTag: 'ORANGE',
      priority: 'HIGH',
      targetRole: 'BRANCH',
      projectName: 'Growth 1-2-3 (Weekly)',
      branch: branchName,
      ownerEmail: `branch-growth@${slug}.samyak.local`,
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: weeklyYmd,
      title: `🟠 WEEKLY · [${branchName}] 3 Short Reels + 2 Local College Outreach + GBP Post`,
      notes: '1. Record 3 crisp 30-second reels (Lab Demo-free Walkthrough, Student Story, Faculty Career Tip).\n2. Visit or call 2 nearby colleges/institutes for Career Awareness Seminar tie-up.\n3. Publish Weekly Batch Schedule post on GBP & reply to all Q&As.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Film vertical 9:16 video in good light; mention Branch locality + Course + Helpline 9.105.106.105.',
        '2. Post on Instagram Reels, YouTube Shorts, and Facebook Page.',
        '3. Add weekly batch dates inside GBP Updates & note college contact in Leads.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. अच्छी रोशनी में 30 सेकंड की 3 वर्टिकल रील बनाएं (लैब टूर, छात्र अनुभव, फैकल्टी करियर टिप)।',
        '2. पास के 2 कॉलेजों या कोचिंग सेंटर से करियर सेमिनार के लिए संपर्क करें।',
        '3. GBP पर साप्ताहिक नए बैच की पोस्ट डालें और सभी प्रश्नों का उत्तर दें।'
      ].join('\n')
    },
    {
      taskId: `GROWTH-BR-${slug}-M1`,
      cadence: 'MONTHLY',
      colorTag: 'GREEN',
      priority: 'MEDIUM',
      targetRole: 'BRANCH',
      projectName: 'Growth 1-2-3 (Monthly)',
      branch: branchName,
      ownerEmail: `branch-growth@${slug}.samyak.local`,
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: monthlyYmd,
      title: `🟢 MONTHLY · [${branchName}] 56-Point Center Audit, 3 Alumni Stories & Next-Month Batches`,
      notes: '1. Complete the 2-minute 56-Point Branch Quality Audit (Infra, Faculty, Counselor, Docs).\n2. Collect 3 verified Student Placement/Certificate stories with crisp photos.\n3. Publish next month\'s top 10 course batch timetable on Portal & GBP.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Open Menu ▾ → Branch Audit (56-Point) and tap Pass/Fail honestly with photos where needed.',
        '2. Capture 3 student testimonials (name, course, outcome) for local marketing.',
        '3. Finalize next month\'s morning/evening batch slots so counselors convert walk-ins faster.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. Menu ▾ → 56-पॉइंट ब्रांच ऑडिट पूरा करें और हर कमी को तुरंत ठीक करें।',
        '2. 3 सफल छात्रों की प्लेसमेंट या सर्टिफिकेट कहानी फोटो सहित एकत्र करें।',
        '3. अगले महीने के प्रमुख बैचों का टाइम-टेबल तय करके पोर्टल व GBP पर अपडेट करें।'
      ].join('\n')
    }
  ];
}

function buildCentralTeamGrowthTaskSpecsV1218(todayYmd, weeklyYmd, monthlyYmd) {
  return [
    // Afroz (SEO Team)
    {
      taskId: 'GROWTH-AFROZ-D1',
      cadence: 'DAILY',
      colorTag: 'RED',
      priority: 'URGENT',
      targetRole: 'SEO_AFROZ',
      projectName: 'SEO & Organic Growth (Afroz)',
      branch: 'Head Office',
      ownerEmail: 'afroz@samyakinfotech.com',
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: todayYmd,
      title: '🔴 DAILY · [Afroz SEO] Audit Search Console 404s, Top City×Course Ranks & IndexNow',
      notes: '1. Check Google Search Console & Bing Webmaster for crawl errors or dropped pages.\n2. Track top 20 Jaipur/Delhi/Mumbai/Pune City×Course keywords.\n3. Verify Mon/Thu automated IndexNow ping logs (185+ priority URLs) are HTTP 200/202.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Open Search Console → Pages → Fix any 404/Redirect/Canonical warnings immediately.',
        '2. Check /api/v1218/seo/indexnow-status to verify the latest Mon/Thu ping succeeded.',
        '3. Prioritize city landing pages sitting in positions #4–#12 for fast Page-1 wins.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. Google Search Console में 404 या क्रॉल एरर की जांच करें और तुरंत ठीक करें।',
        '2. प्रमुख City×Course कीवर्ड रैंकिंग ट्रैक करें और #4–#12 वाले पेजों को सुधारें।',
        '3. सोमवार/गुरुवार के IndexNow पिंग स्टेटस (185+ URL) की पुष्टि करें।'
      ].join('\n')
    },
    {
      taskId: 'GROWTH-AFROZ-W1',
      cadence: 'WEEKLY',
      colorTag: 'ORANGE',
      priority: 'HIGH',
      targetRole: 'SEO_AFROZ',
      projectName: 'SEO & Organic Growth (Afroz)',
      branch: 'Head Office',
      ownerEmail: 'afroz@samyakinfotech.com',
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: weeklyYmd,
      title: '🟠 WEEKLY · [Afroz SEO] Ship 4 Local City×Course Pages & Trigger IndexNow Ping',
      notes: '1. Publish/refresh 4 high-intent City×Course pages with FAQ Schema & real syllabus.\n2. Add internal links from Home, Courses & Branch pages.\n3. Trigger POST /api/v1218/seo/indexnow-ping to push instant crawl to Bing/Yandex/IndexNow.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Ensure every page uses zero "Free Demo" copy, accurate 9.105.106.105 helpline & JSON-LD Course schema.',
        '2. Interlink new pages from samyakinfotech.com/courses and matching branch pages.',
        '3. Run IndexNow ping and verify indexing within 48 hours.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. हर सप्ताह 4 नए City×Course पेज FAQ स्कीमा और सटीक सिलेबस के साथ पब्लिश करें।',
        '2. होमपेज और ब्रांच पेजों से मजबूत इंटरनल लिंक जोड़ें।',
        '3. IndexNow पिंग चलाएं ताकि सर्च इंजन तुरंत नए पेज इंडेक्स करें।'
      ].join('\n')
    },
    {
      taskId: 'GROWTH-AFROZ-M1',
      cadence: 'MONTHLY',
      colorTag: 'GREEN',
      priority: 'MEDIUM',
      targetRole: 'SEO_AFROZ',
      projectName: 'SEO & Organic Growth (Afroz)',
      branch: 'Head Office',
      ownerEmail: 'afroz@samyakinfotech.com',
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: monthlyYmd,
      title: '🟢 MONTHLY · [Afroz SEO] Core Web Vitals, Backlink Audit & 144+ Branch NAP Sync',
      notes: '1. Run PageSpeed Insights on top 10 money pages (target LCP < 2.2s, CLS < 0.05).\n2. Disavow spam links & build 5 high-authority local/edu citations.\n3. Verify NAP (Name, Address, Phone) consistency across all 144+ branches.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Compress oversized hero images to WebP and eliminate render-blocking JS.',
        '2. Audit branch GBP URLs against samyakinfotech.com/branches.',
        '3. Share Monthly Organic Traffic & Lead Attribution report with CMD.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. प्रमुख पेजों की स्पीड (Core Web Vitals) जांचें और भारी इमेज को WebP में ऑप्टिमाइज़ करें।',
        '2. सभी 144+ ब्रांचों के नाम, पते और फोन (NAP) की एकरूपता सुनिश्चित करें।',
        '3. महीने के अंत में ऑर्गेनिक लीड्स की रिपोर्ट CMD को भेजें।'
      ].join('\n')
    },
    // Placement Cell
    {
      taskId: 'GROWTH-PLACE-D1',
      cadence: 'DAILY',
      colorTag: 'RED',
      priority: 'URGENT',
      targetRole: 'PLACEMENT_CELL',
      projectName: 'Placements & Employer Growth',
      branch: 'Head Office',
      ownerEmail: 'ggoyal75top@gmail.com',
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: todayYmd,
      title: '🔴 DAILY · [Placement Cell] Source 5 Verified Job Openings & Track Active Interviews',
      notes: '1. Call 5 hiring HR partners across Jaipur/NCR/Pune/Ahmedabad for fresh IT/Accounts openings.\n2. Publish verified openings on jobs.samyakinfotech.com & notify eligible certified students.\n3. Follow up on today\'s scheduled student interviews and log shortlist status.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Open Placements Hub → Add Job Drive with clear skills, city, and interview date (no guaranteed-job wording).',
        '2. Share only DPDP-consented student profiles matching verified course certificates.',
        '3. Update interview feedback within 2 hours so counselors can coach candidates.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. प्रतिदिन 5 कंपनियों के HR से संपर्क करके नई वैकेंसी jobs.samyakinfotech.com पर डालें।',
        '2. केवल सर्टिफाइड और योग्य छात्रों की प्रोफाइल (DPDP सहमति के साथ) नियोक्ताओं को भेजें।',
        '3. आज के इंटरव्यू का फीडबैक और शॉर्टलिस्ट स्टेटस पोर्टल पर अपडेट करें।'
      ].join('\n')
    },
    {
      taskId: 'GROWTH-PLACE-W1',
      cadence: 'WEEKLY',
      colorTag: 'ORANGE',
      priority: 'HIGH',
      targetRole: 'PLACEMENT_CELL',
      projectName: 'Placements & Employer Growth',
      branch: 'Head Office',
      ownerEmail: 'ggoyal75top@gmail.com',
      assignedBy: 'mmittal2000@gmail.com',
      dueDate: weeklyYmd,
      title: '🟠 WEEKLY · [Placement Cell] Host Mock Interview Clinic & Publish 3 Verified Offers',
      notes: '1. Conduct 1 live technical + HR mock interview clinic for job-ready batch students.\n2. Audit resumes & LinkedIn headlines via Alumni Career Buddy.\n3. Publish 3 verified offer letters / placement spotlights (with student consent) for brand trust.',
      howtoGuide: [
        'EN (30s Guide):',
        '1. Schedule weekly 45-min mock interview session and mark attendance in Portal.',
        '2. Help students add their verified samyakinfotech.com/verify?cert=<id> badge on LinkedIn.',
        '3. Share 3 verified placement wins with branches and social channels.',
        '',
        'हिन्दी (30 सेकंड गाइड):',
        '1. सप्ताह में 1 मॉक इंटरव्यू और रिज्यूमे सुधार सत्र आयोजित करें।',
        '2. छात्रों के लिंक्डइन प्रोफाइल पर वेरिफाइड सम्यक सर्टिफिकेट लिंक जुड़वाएं।',
        '3. छात्र की सहमति से 3 वास्तविक प्लेसमेंट कहानियां वेबसाइट व ब्रांचों के साथ साझा करें।'
      ].join('\n')
    }
  ];
}

function buildAllRecurringGrowthTasksV1218(samyakV700) {
  const todayYmd = getIstYmdV1218(0);
  const weeklyYmd = getIstYmdV1218(3);
  const monthlyYmd = getIstYmdV1218(14);
  const branches = loadAllActiveBranchesV1218(samyakV700);
  const tasks = [];
  for (const b of branches) {
    tasks.push(...buildBranchGrowthTaskSpecsV1218(b.branch, b.slug, todayYmd, weeklyYmd, monthlyYmd));
  }
  const central = buildCentralTeamGrowthTaskSpecsV1218(todayYmd, weeklyYmd, monthlyYmd);
  tasks.push(...central);
  return {
    branches,
    brandOwnedCount: branches.filter((b) => b.tier === 'BRAND_OWNED').length,
    franchiseJvCount: branches.filter((b) => b.tier !== 'BRAND_OWNED').length,
    branchTasksCount: branches.length * 5,
    afrozTasksCount: central.filter((t) => t.targetRole === 'SEO_AFROZ').length,
    placementTasksCount: central.filter((t) => t.targetRole === 'PLACEMENT_CELL').length,
    tasks
  };
}

let seedInFlightPromiseV1218 = null;
let lastSeedReportV1218 = null;

async function ensureV1218GrowthTasksSchema(pool) {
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
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS cadence VARCHAR(20) NOT NULL DEFAULT 'DAILY';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS color_tag VARCHAR(24) NOT NULL DEFAULT 'RED';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS howto_guide TEXT NOT NULL DEFAULT '';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS target_role VARCHAR(48) NOT NULL DEFAULT 'BRANCH';
    ALTER TABLE samyak_v1213_tasks ADD COLUMN IF NOT EXISTS is_recurring BOOLEAN NOT NULL DEFAULT FALSE;
    CREATE INDEX IF NOT EXISTS idx_v1218_tasks_branch_rec ON samyak_v1213_tasks (LOWER(TRIM(branch)), is_recurring, cadence);
    CREATE INDEX IF NOT EXISTS idx_v1218_tasks_role_rec ON samyak_v1213_tasks (target_role, is_recurring);

    CREATE TABLE IF NOT EXISTS samyak_v1218_indexnow_runs (
      run_id TEXT PRIMARY KEY,
      day_ist VARCHAR(16) NOT NULL,
      triggered_by TEXT NOT NULL DEFAULT 'scheduler',
      url_count INTEGER NOT NULL DEFAULT 0,
      http_status INTEGER NOT NULL DEFAULT 0,
      dry_run BOOLEAN NOT NULL DEFAULT FALSE,
      response_snippet TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `).catch(() => {});
  return { ok: true, mode: 'postgres' };
}

async function seedRecurringGrowthTasksV1218(pool, samyakV700) {
  if (seedInFlightPromiseV1218) return seedInFlightPromiseV1218;
  seedInFlightPromiseV1218 = (async () => {
    const built = buildAllRecurringGrowthTasksV1218(samyakV700);
    if (!pool || typeof pool.query !== 'function') {
      lastSeedReportV1218 = {
        ok: true,
        mode: 'memory',
        seededAt: new Date().toISOString(),
        branchCount: built.branches.length,
        brandOwnedCount: built.brandOwnedCount,
        franchiseJvCount: built.franchiseJvCount,
        totalSeeded: built.tasks.length,
        afrozTasksCount: built.afrozTasksCount,
        placementTasksCount: built.placementTasksCount
      };
      return lastSeedReportV1218;
    }

    await ensureV1218GrowthTasksSchema(pool);
    // Batch multi-row upserts (100 rows per batch => ~8 queries, <350ms total)
    const CHUNK = 100;
    let upserted = 0;
    for (let i = 0; i < built.tasks.length; i += CHUNK) {
      const slice = built.tasks.slice(i, i + CHUNK);
      const values = [];
      const placeholders = [];
      slice.forEach((t, idx) => {
        const base = idx * 14;
        placeholders.push(
          `($${base + 1},$${base + 2},$${base + 3},$${base + 4},$${base + 5},$${base + 6},$${base + 7},'OPEN',$${base + 8},$${base + 9},$${base + 10},$${base + 11},$${base + 12},$${base + 13},$${base + 14})`
        );
        values.push(
          t.taskId,
          t.title,
          t.projectName,
          t.ownerEmail,
          t.assignedBy,
          t.branch,
          t.priority,
          t.dueDate,
          t.notes,
          t.cadence,
          t.colorTag,
          t.howtoGuide,
          t.targetRole,
          true
        );
      });
      await pool.query(
        `INSERT INTO samyak_v1213_tasks
           (task_id, title, project_name, owner_email, assigned_by, branch, priority, status, due_date, notes, cadence, color_tag, howto_guide, target_role, is_recurring)
         VALUES ${placeholders.join(',')}
         ON CONFLICT (task_id) DO UPDATE SET
           title = EXCLUDED.title,
           project_name = EXCLUDED.project_name,
           branch = EXCLUDED.branch,
           priority = EXCLUDED.priority,
           notes = EXCLUDED.notes,
           cadence = EXCLUDED.cadence,
           color_tag = EXCLUDED.color_tag,
           howto_guide = EXCLUDED.howto_guide,
           target_role = EXCLUDED.target_role,
           is_recurring = TRUE,
           updated_at = NOW()`,
        values
      );
      upserted += slice.length;
    }

    lastSeedReportV1218 = {
      ok: true,
      mode: 'postgres',
      seededAt: new Date().toISOString(),
      branchCount: built.branches.length,
      brandOwnedCount: built.brandOwnedCount,
      franchiseJvCount: built.franchiseJvCount,
      totalSeeded: upserted,
      afrozTasksCount: built.afrozTasksCount,
      placementTasksCount: built.placementTasksCount
    };
    return lastSeedReportV1218;
  })().finally(() => {
    seedInFlightPromiseV1218 = null;
  });
  return seedInFlightPromiseV1218;
}

let lastAutoIndexNowRunYmdV1218 = '';

async function runIndexNowPingV1218({ pool = null, dryRun = false, triggeredBy = 'manual' } = {}) {
  const urls = buildIndexNowPriorityUrlsV1218();
  const host = 'samyakinfotech.com';
  const key = cleanStr(process.env.INDEXNOW_KEY || 'samyakinfotechindexnowv1218key2026');
  const keyLocation = `https://${host}/${key}.txt`;
  const payload = { host, key, keyLocation, urlList: urls };
  const dayIst = getIstYmdV1218(0);
  const runId = `IDXNOW-${dayIst}-${Date.now().toString(36).toUpperCase()}`;

  let httpStatus = 200;
  let snippet = 'DRY_RUN_OK';

  if (!dryRun) {
    try {
      const resp = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
      });
      httpStatus = Number(resp.status || 0);
      snippet = cleanStr(await resp.text().catch(() => '')).slice(0, 240) || `HTTP_${httpStatus}`;
    } catch (err) {
      httpStatus = 0;
      snippet = `NETWORK_ERR: ${cleanStr(err && err.message).slice(0, 180)}`;
    }
  }

  if (pool && typeof pool.query === 'function') {
    await ensureV1218GrowthTasksSchema(pool);
    await pool.query(
      `INSERT INTO samyak_v1218_indexnow_runs (run_id, day_ist, triggered_by, url_count, http_status, dry_run, response_snippet)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (run_id) DO NOTHING`,
      [runId, dayIst, cleanStr(triggeredBy), urls.length, httpStatus, Boolean(dryRun), snippet]
    ).catch(() => {});
  }

  return {
    ok: dryRun ? true : (httpStatus >= 200 && httpStatus < 300),
    runId,
    dayIst,
    schedule: 'MON_THU_IST_0830',
    host,
    keyLocation,
    urlCount: urls.length,
    coreUrlCount: INDEXNOW_CORE_URLS_V1218.length,
    cityCourseUrlCount: urls.length - INDEXNOW_CORE_URLS_V1218.length,
    sampleUrls: urls.slice(0, 10),
    dryRun: Boolean(dryRun),
    httpStatus,
    responseSnippet: snippet
  };
}

function startMonThuIndexNowSchedulerV1218(getPool) {
  const timer = setInterval(() => {
    try {
      const ist = getIstNowV1218();
      const dow = ist.getUTCDay(); // 1 = Monday, 4 = Thursday
      const hr = ist.getUTCHours();
      const ymd = ist.toISOString().slice(0, 10);
      if ((dow === 1 || dow === 4) && hr === 8 && lastAutoIndexNowRunYmdV1218 !== ymd) {
        lastAutoIndexNowRunYmdV1218 = ymd;
        runIndexNowPingV1218({
          pool: typeof getPool === 'function' ? getPool() : null,
          dryRun: false,
          triggeredBy: 'mon_thu_ist_scheduler'
        }).catch(() => {});
      }
    } catch (_e) {}
  }, 15 * 60 * 1000);
  if (typeof timer.unref === 'function') timer.unref();
  return timer;
}

function mountV1218GrowthTasksIndexNowRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;

  function canManageGrowthAdmin(req) {
    const em = cleanLow((req.query && req.query.email) || (req.body && req.body.email) || (req.headers && req.headers['x-samyak-user']) || '');
    if (em === 'mmittal2000@gmail.com' || em === 'afroz@samyakinfotech.com') return true;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      const v = samyakV700.classifyViewerAccessV700(em);
      const r = cleanLow(v && (v.roleDisplay || v.role));
      return Boolean(v && (v.isCmd || r.includes('admin') || r.includes('sub-admin') || r.includes('superadmin')));
    }
    return false;
  }

  app.get('/api/v1218/growth-tasks/summary', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const built = buildAllRecurringGrowthTasksV1218(samyakV700);
    const pool = getPool();
    let dbCounts = null;
    if (pool && typeof pool.query === 'function') {
      try {
        const q = await pool.query(`
          SELECT
            COUNT(*)::int AS total_recurring,
            COUNT(DISTINCT CASE WHEN target_role = 'BRANCH' THEN LOWER(TRIM(branch)) END)::int AS branches_in_db,
            COUNT(*) FILTER (WHERE cadence = 'DAILY')::int AS daily_count,
            COUNT(*) FILTER (WHERE cadence = 'WEEKLY')::int AS weekly_count,
            COUNT(*) FILTER (WHERE cadence = 'MONTHLY')::int AS monthly_count,
            COUNT(*) FILTER (WHERE target_role = 'SEO_AFROZ')::int AS afroz_in_db,
            COUNT(*) FILTER (WHERE target_role = 'PLACEMENT_CELL')::int AS placement_in_db
          FROM samyak_v1213_tasks
          WHERE is_recurring = TRUE
        `);
        dbCounts = q && q.rows && q.rows[0] ? q.rows[0] : null;
      } catch (_eDb) {}
    }
    return res.status(200).json({
      ok: true,
      version: 'v12.1.8-gate127',
      unconditionalAllBranches: true,
      branchCount: built.branches.length,
      brandOwnedCount: built.brandOwnedCount,
      franchiseJvCount: built.franchiseJvCount,
      branchTasksCount: built.branchTasksCount,
      afrozTasksCount: built.afrozTasksCount,
      placementTasksCount: built.placementTasksCount,
      totalConfiguredTasks: built.tasks.length,
      cadenceLegend: [
        { cadence: 'DAILY', colorTag: 'RED', badge: '🔴 DAILY Must-Do' },
        { cadence: 'WEEKLY', colorTag: 'ORANGE', badge: '🟠 WEEKLY Sprint' },
        { cadence: 'MONTHLY', colorTag: 'GREEN', badge: '🟢 MONTHLY Compounding' }
      ],
      sampleBranchTasks: built.tasks.slice(0, 3),
      sampleCentralTasks: built.tasks.filter((t) => t.targetRole !== 'BRANCH'),
      dbCounts,
      lastSeedReport: lastSeedReportV1218
    });
  });

  app.post('/api/v1218/growth-tasks/seed', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!canManageGrowthAdmin(req)) {
      return res.status(403).json({ ok: false, code: 'ADMIN_ONLY_SEED', error: 'Only CMD/Admin/SEO lead can trigger growth task seeding.' });
    }
    try {
      const report = await seedRecurringGrowthTasksV1218(getPool(), samyakV700);
      return res.status(200).json(report);
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get('/api/v1218/seo/indexnow-status', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const urls = buildIndexNowPriorityUrlsV1218();
    const pool = getPool();
    let recentRuns = [];
    if (pool && typeof pool.query === 'function') {
      try {
        const q = await pool.query(`SELECT * FROM samyak_v1218_indexnow_runs ORDER BY created_at DESC LIMIT 10`);
        recentRuns = (q && q.rows) || [];
      } catch (_eDb) {}
    }
    return res.status(200).json({
      ok: true,
      version: 'v12.1.8-gate127',
      schedule: 'Every Monday & Thursday at 08:30 IST',
      host: 'samyakinfotech.com',
      urlCount: urls.length,
      coreUrls: INDEXNOW_CORE_URLS_V1218,
      sampleCityCourseUrls: urls.slice(5, 17),
      recentRuns
    });
  });

  app.post('/api/v1218/seo/indexnow-ping', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!canManageGrowthAdmin(req)) {
      return res.status(403).json({ ok: false, code: 'SEO_ADMIN_ONLY', error: 'Only CMD/Admin/Afroz can trigger IndexNow ping.' });
    }
    const dryRun = cleanLow((req.query && req.query.dryRun) || (req.body && req.body.dryRun)) === '1'
      || Boolean(req.body && req.body.dryRun === true);
    const em = cleanLow((req.query && req.query.email) || (req.body && req.body.email) || (req.headers && req.headers['x-samyak-user']) || 'cmd');
    const result = await runIndexNowPingV1218({ pool: getPool(), dryRun, triggeredBy: em });
    return res.status(200).json(result);
  });

  startMonThuIndexNowSchedulerV1218(getPool);
}

module.exports = {
  buildIndexNowPriorityUrlsV1218,
  loadAllActiveBranchesV1218,
  buildAllRecurringGrowthTasksV1218,
  ensureV1218GrowthTasksSchema,
  seedRecurringGrowthTasksV1218,
  runIndexNowPingV1218,
  mountV1218GrowthTasksIndexNowRoutes
};
