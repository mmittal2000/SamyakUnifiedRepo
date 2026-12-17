'use strict';
/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v9.9.0 — SAMYAK JOBS & PLACEMENT LAUNCHPAD ENGINE
 * Dual-Mode Architecture:
 *   1. Instant Public Career & Placement Site at `/jobs` (`/placements`, `/careers`)
 *   2. Automatic Host-Header Subdomain Routing for `https://jobs.samyakinfotech.com/`
 *      (retires compromised WordPress/Jobify/LiteSpeed instance via 1 CNAME!)
 *   3. Student 1-Click Apply by Form OR Pre-Drafted Email (`placement@samyakinfotech.com`)
 *      with Enrolment-ID / Mobile Auto-Verify against Samyak's 46,000+ Student Master
 *   4. Prospective Student Skill-Gap & Mega-Drive Lead Magnet (`Collect Leads!`)
 *      routed into PostgreSQL + Samyak Leads / Sheets Outbox (Strict 0-DEMO Rule)
 *   5. Employer "Hire From Samyak" (`74138.25777`) Vacancy Moderation Queue
 *   6. AI External Job Feed Harvester (Remotive / Arbeitnow Live JSON + JSearch /
 *      Adzuna India / Jooble India / Greenhouse-Lever ATS + Vertex Gemini Normalizer)
 *   7. Google Jobs `JobPosting` Schema.org JSON-LD for organic Google Jobs traffic
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const SEED_PATH_V990 = path.join(__dirname, 'seed_v990_samyak_jobs_launchpad.json');
const COMPANION_SHEET_ID_V990 = '1tWgAtHtrbp2uDa9B2vDhfuhqegepmY7GjmnSlcsDcG8';

function loadJobsSeedV990() {
  try {
    return JSON.parse(fs.readFileSync(SEED_PATH_V990, 'utf8'));
  } catch (_e) {
    return {
      version: 'v9.9.0-SAMYAK-JOBS-PLACEMENT-LAUNCHPAD',
      companionSheetId: COMPANION_SHEET_ID_V990,
      companionSheetUrl: 'https://docs.google.com/spreadsheets/d/' + COMPANION_SHEET_ID_V990 + '/edit',
      auditFindings: {},
      contacts: {
        studentCounsellingPhoneDisplay: '9.105.106.105',
        studentCounsellingPhoneDial: '+919105106105',
        hireFromUsPhoneDisplay: '74138.25777',
        hireFromUsPhoneDial: '+917413825777',
        placementCellWhatsappDial: '919519901991',
        placementEmail: 'placement@samyakinfotech.com'
      },
      saturdayCadence: [],
      tracks: [],
      cities: [],
      externalFeedConnectors: [],
      jobs: [],
      hallOfFame: []
    };
  }
}

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function cleanMob10(v) {
  const d = String(v == null ? '' : v).replace(/\D/g, '');
  return d.length >= 10 ? d.slice(-10) : '';
}
function nowIstV990() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayIsoV990() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
}
function isDryRunV990(req, body) {
  if (String((req && req.headers && req.headers['x-samyak-sanity-dryrun']) || '') === '1') return true;
  if (body && (body.sanityDryRun === true || body.dryRun === true || body._sanityDryRun === true)) return true;
  return false;
}
function escHtml(v) {
  return cleanStr(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const seedV990 = loadJobsSeedV990();

const STATE_V990 = {
  version: 'v9.9.0-SAMYAK-JOBS-PLACEMENT-LAUNCHPAD',
  companionSheetId: seedV990.companionSheetId || COMPANION_SHEET_ID_V990,
  companionSheetUrl: seedV990.companionSheetUrl || ('https://docs.google.com/spreadsheets/d/' + COMPANION_SHEET_ID_V990 + '/edit'),
  jobsById: new Map(),
  applications: [],
  careerLeads: [],
  employerPosts: [],
  lastHarvestAtIst: '',
  harvestedCount: 0,
  tablesReady: false
};

for (const j of (seedV990.jobs || [])) {
  if (j && j.jobId) STATE_V990.jobsById.set(j.jobId, Object.assign({}, j));
}

const ADMIN_ALLOWED_EMAILS_V990 = new Set([
  'mmittal2000@gmail.com',
  'monikasain223@gmail.com',
  'smilewithmahak@gmail.com',
  'slsharma365@gmail.com',
  'mahiprathore444@gmail.com',
  'projects@samyakinfotech.com',
  'placement@samyakinfotech.com',
  'rklodi95@gmail.com',
  'avantikajhalani21.aj@gmail.com',
  'thisishemlatasain@gmail.com',
  'girishgoyal781@gmail.com',
  'ggoyal75top@gmail.com',
  'rathoredev136@gmail.com'
]);

// v12.1.49 P0: identity comes ONLY from the verified session cookie (req.samyakVerifiedEmail, set by the
// v12.1.33 auth middleware). ?email=, body.email and x-samyak-user-email are ignored — they were spoofable.
function isPlacementAdminViewerV990(req, deps = {}) {
  const email = cleanLow(req && req.samyakVerifiedEmail);
  if (!email || !/@/.test(email)) return { allowed: false, authenticated: false, email: '' };
  if (ADMIN_ALLOWED_EMAILS_V990.has(email)) return { allowed: true, authenticated: true, email, canModerate: true };
  const v700 = deps.samyakV700;
  if (v700 && typeof v700.classifyViewerAccessV700 === 'function') {
    try {
      const vw = v700.classifyViewerAccessV700(email);
      if (vw && cleanLow(vw.email) === email && !vw.isPartner && !vw.isFranchiseTeam
        && (vw.isEffectiveCmd || vw.isSubAdmin || vw.canViewAllBranches || /cmd|admin|placement|hr|hiring/i.test(cleanStr(vw.role || vw.roleLabel)))) {
        return { allowed: true, authenticated: true, email, canModerate: Boolean(vw.isEffectiveCmd || vw.isSubAdmin || vw.canViewAllBranches) };
      }
    } catch (_e) {}
  }
  return { allowed: false, authenticated: true, email };
}
function denyPlacementAdminV990(res, auth, msg) {
  res.setHeader('Cache-Control', 'no-store');
  if (!auth || !auth.authenticated) return res.status(401).json({ ok: false, code: 'PLACEMENT_ADMIN_AUTH_REQUIRED_V12149', error: 'Sign in to the Samyak Portal first.' });
  return res.status(403).json({ ok: false, code: 'PLACEMENT_ADMIN_403_V12149', error: msg });
}

// v12.1.49: per-IP fixed-window limiter for the public jobsite POST routes (no PII stored; memory only)
const PUBLIC_RATE_V12149 = new Map();
const PUBLIC_RATE_LIMITS_V12149 = { apply: 10, lead: 8, 'employer-post': 5, 'ai-match-and-cover': 30 };
function publicRateLimitedV12149(req, res, bucket) {
  const ip = cleanStr((req.headers && (req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0])) || req.ip || 'unknown');
  const limit = PUBLIC_RATE_LIMITS_V12149[bucket] || 10;
  const key = `${bucket}|${ip}`;
  const now = Date.now();
  const cur = PUBLIC_RATE_V12149.get(key);
  if (!cur || now - cur.t > 10 * 60 * 1000) { PUBLIC_RATE_V12149.set(key, { t: now, n: 1 }); }
  else if (++cur.n > limit) {
    res.setHeader('Retry-After', String(Math.ceil((cur.t + 600000 - now) / 1000)));
    res.status(429).json({ ok: false, code: 'RATE_LIMITED_V12149', error: 'Too many submissions from this network. Please try again in a few minutes.' });
    return true;
  }
  if (PUBLIC_RATE_V12149.size > 20000) { for (const [k, v] of PUBLIC_RATE_V12149) { if (now - v.t > 600000) PUBLIC_RATE_V12149.delete(k); } }
  return false;
}
function publicBodyTooLargeV12149(req, res, maxChars) {
  let n = 0; try { n = JSON.stringify(req.body || {}).length; } catch (_e) { n = Infinity; }
  if (n > maxChars) { res.status(413).json({ ok: false, code: 'PAYLOAD_TOO_LARGE_V12149', error: 'Submission is too large.' }); return true; }
  return false;
}

function classifyTrackFromTextV990(text) {
  const s = cleanLow(text);
  const tracks = seedV990.tracks || [];
  const findTrack = (id) => tracks.find(t => t.id === id) || tracks[0] || {
    id: 'OFFICE_MIS_ENGLISH',
    label: 'Back-Office, MIS, BDE & Corporate English',
    courses: ['MS Office 365 & Basic-to-Advanced Excel'],
    defaultSkills: ['MS Excel', 'Business Communication']
  };
  if (/(account|tally|gst|finance|tax|payroll|audit|sap\s*fico)/.test(s)) return findTrack('ACCOUNTS_FINANCE');
  if (/(data\s*analy|data\s*scien|power\s*bi|tableau|sql|python|machine\s*learning|\bai\b|mis)/.test(s)) return findTrack('DATA_AI_PYTHON');
  if (/(full\s*stack|mern|react|node|angular|web\s*dev|java\b|php|laravel|wordpress|flutter|android|software\s*dev|frontend|backend)/.test(s)) return findTrack('WEB_FULLSTACK_APP');
  if (/(graphic|ui\s*\/?\s*ux|figma|photoshop|corel|video\s*edit|premiere|animat|3d\s*anim)/.test(s)) return findTrack('DESIGN_UIUX_VIDEO');
  if (/(digital\s*market|\bseo\b|\bsmo\b|ppc|meta\s*ads|google\s*ads|social\s*media|ecommerce|e-commerce|content)/.test(s)) return findTrack('DIGITAL_MARKETING');
  if (/(autocad|\bcad\b|interior|3ds\s*max|v-?ray|sketchup|revit|solidworks|jewell|rhino|matrix)/.test(s)) return findTrack('CAD_INTERIOR_JEWELLERY');
  if (/(cyber|ethical\s*hack|network|ccna|hardware|qa\b|selenium|testing|cloud|aws|salesforce)/.test(s)) return findTrack('CYBER_CLOUD_IT');
  return findTrack('OFFICE_MIS_ENGLISH');
}

function resolveNearestBranchForCityV990(cityRaw) {
  const c = cleanLow(cityRaw);
  if (c.includes('kota')) return 'RJ - Kota - Talwandi / Gumanpura / Borkheda / Station Road';
  if (c.includes('jodhpur')) return 'RJ - Jodhpur - Kudi-Bhagtasni / Sardarpura';
  if (c.includes('gurugram') || c.includes('gurgaon') || c.includes('delhi') || c.includes('noida') || c.includes('dwarka') || c.includes('ncr')) {
    return 'HR - Gurugram - Sector-14 / Sector-56 & DL - Delhi - Dwarka / Uttam Nagar / Kalkaji';
  }
  if (c.includes('pune')) return 'MH - Pune - Lohegaon / Chinchwad / Wakad';
  if (c.includes('mumbai') || c.includes('thane')) return 'MH - Mumbai - Regional Partner Centers';
  if (c.includes('ahmedabad') || c.includes('gujarat') || c.includes('bopal')) return 'GJ - Ahmedabad - South Bopal / Navrangpura';
  if (c.includes('hyderabad')) return 'TG - Hyderabad - Partner Career Desk';
  if (c.includes('chandigarh') || c.includes('mohali')) return 'CH - Chandigarh - Regional Placement Hub';
  if (c.includes('indore') || c.includes('bhopal')) return 'MP - Indore - Bhawar Kuan / MP Regional Centers';
  if (c.includes('alwar') || c.includes('sikar') || c.includes('bhilwara') || c.includes('ajmer')) return 'Rajasthan Regional Samyak Centers (Alwar / Sikar / Ajmer / Bhilwara)';
  return 'RJ - Jaipur - Raja Park / Sodala / Vaishali / Pratap Nagar / Gopalpura (18 Jaipur Centers)';
}

async function ensureV990JobsTables(pool) {
  if (!pool || STATE_V990.tablesReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_jobsite_listings_v990 (
        job_id VARCHAR(64) PRIMARY KEY,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        city VARCHAR(80) NOT NULL,
        track_id VARCHAR(64) NOT NULL,
        job_type VARCHAR(48) DEFAULT 'Full-Time',
        salary_band VARCHAR(80) DEFAULT '',
        openings INT DEFAULT 2,
        source_type VARCHAR(48) DEFAULT 'SAMYAK_CAMPUS_PARTNER',
        status VARCHAR(32) DEFAULT 'ACTIVE_PUBLISHED',
        payload_json JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_jobsite_applications_v990 (
        app_id VARCHAR(64) PRIMARY KEY,
        job_id VARCHAR(64) NOT NULL,
        job_title TEXT DEFAULT '',
        company TEXT DEFAULT '',
        city VARCHAR(80) DEFAULT '',
        applicant_name TEXT NOT NULL,
        mobile_10 VARCHAR(16) NOT NULL,
        email TEXT DEFAULT '',
        enrolment_id VARCHAR(48) DEFAULT '',
        verified_samyak_student BOOLEAN DEFAULT FALSE,
        course_and_branch TEXT DEFAULT '',
        apply_channel VARCHAR(32) DEFAULT 'FORM',
        resume_url TEXT DEFAULT '',
        ai_match_pct INT DEFAULT 82,
        cover_note TEXT DEFAULT '',
        status VARCHAR(32) DEFAULT 'NEW_APPLICATION',
        created_at_ist VARCHAR(40) DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_jobsite_career_leads_v990 (
        lead_id VARCHAR(64) PRIMARY KEY,
        lead_type VARCHAR(48) DEFAULT 'COURSE_SKILL_UPGRADE',
        visitor_name TEXT NOT NULL,
        mobile_10 VARCHAR(16) NOT NULL,
        email TEXT DEFAULT '',
        city VARCHAR(80) DEFAULT '',
        qualification TEXT DEFAULT '',
        target_role TEXT DEFAULT '',
        skill_gap TEXT DEFAULT '',
        recommended_course TEXT DEFAULT '',
        nearest_branch TEXT DEFAULT '',
        source_job_id VARCHAR(64) DEFAULT '',
        followup_status VARCHAR(32) DEFAULT 'NEW_JOBSITE_LEAD',
        created_at_ist VARCHAR(40) DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_jobsite_employer_posts_v990 (
        employer_post_id VARCHAR(64) PRIMARY KEY,
        company_name TEXT NOT NULL,
        hr_name TEXT DEFAULT '',
        hr_mobile VARCHAR(24) NOT NULL,
        hr_email TEXT DEFAULT '',
        role_title TEXT NOT NULL,
        city VARCHAR(80) DEFAULT 'Jaipur',
        openings INT DEFAULT 2,
        salary_band VARCHAR(80) DEFAULT '',
        required_skills TEXT DEFAULT '',
        moderation_status VARCHAR(32) DEFAULT 'PENDING_MODERATION',
        created_at_ist VARCHAR(40) DEFAULT '',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    // Purge any dry-run sanity probes if ever present
    await pool.query(`DELETE FROM samyak_jobsite_applications_v990 WHERE applicant_name ~* '(sanity|dryrun|probe)' OR app_id ~ '^APP-DRY-'`).catch(() => {});
    await pool.query(`DELETE FROM samyak_jobsite_career_leads_v990 WHERE visitor_name ~* '(sanity|dryrun|probe)' OR lead_id ~ '^JLEAD-DRY-'`).catch(() => {});
    await pool.query(`DELETE FROM samyak_jobsite_employer_posts_v990 WHERE company_name ~* '(sanity|dryrun|probe)' OR employer_post_id ~ '^EMP-DRY-'`).catch(() => {});

    // Hydrate recent live rows into RAM
    const [qJobs, qApps, qLeads, qEmp] = await Promise.all([
      pool.query(`SELECT job_id, status, payload_json FROM samyak_jobsite_listings_v990 WHERE status = 'ACTIVE_PUBLISHED' ORDER BY updated_at DESC LIMIT 300`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM samyak_jobsite_applications_v990 ORDER BY created_at DESC LIMIT 250`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM samyak_jobsite_career_leads_v990 ORDER BY created_at DESC LIMIT 250`).catch(() => ({ rows: [] })),
      pool.query(`SELECT * FROM samyak_jobsite_employer_posts_v990 ORDER BY created_at DESC LIMIT 150`).catch(() => ({ rows: [] }))
    ]);
    for (const r of (qJobs.rows || [])) {
      if (r.job_id && r.payload_json && typeof r.payload_json === 'object') {
        STATE_V990.jobsById.set(r.job_id, Object.assign({ jobId: r.job_id }, r.payload_json));
      }
    }
    if (qApps.rows && qApps.rows.length) STATE_V990.applications = qApps.rows;
    if (qLeads.rows && qLeads.rows.length) STATE_V990.careerLeads = qLeads.rows;
    if (qEmp.rows && qEmp.rows.length) STATE_V990.employerPosts = qEmp.rows;
    STATE_V990.tablesReady = true;
  } catch (_e) {}
}

async function queueJobsSheetOutboxV990(pool, formId, formType, payload, deps = {}) {
  const syncId = 'OUTBOX-' + formId;
  const tabMap = {
    JOBSITE_STUDENT_APPLICATION: 'Student_Applications',
    JOBSITE_CAREER_COURSE_LEAD: 'Career_Course_Leads',
    JOBSITE_EMPLOYER_VACANCY: 'Employer_Vacancy_Intake',
    JOBSITE_PUBLISH_LISTING: 'Live_Job_Board'
  };
  const targetTab = tabMap[formType] || 'Live_Job_Board';
  const titleStr = cleanStr(
    payload.applicant_name || payload.visitor_name || payload.company_name || payload.title || formId
  ).slice(0, 210);
  const branchStr = cleanStr(
    payload.nearest_branch || payload.city || 'Jaipur'
  ).slice(0, 150);
  const enrolId = cleanStr(payload.enrolment_id || '');
  const normPayload = {
    companionSheetId: STATE_V990.companionSheetId,
    formId,
    formType,
    targetTab,
    record: payload
  };

  if (deps && deps.samyakV800 && deps.samyakV800.STATE_V800 && deps.samyakV800.STATE_V800.sheetsOutboxById) {
    deps.samyakV800.STATE_V800.sheetsOutboxById.set(syncId, {
      syncId,
      sourceType: 'JOBSITE_V990',
      formId,
      formType,
      enrolmentId: enrolId,
      studentOrTitle: titleStr,
      branch: branchStr,
      amountRs: 0,
      targetWorkbook: 'Samyak Jobs, Placements & Career Leads Hub 2026',
      targetTab,
      gasFnName: 'syncJobsiteEntryToSheetV313',
      normalizedPayload: normPayload,
      syncStatus: 'QUEUED',
      attempts: 0,
      lastError: '',
      syncedAtIst: ''
    });
  }

  if (pool) {
    try {
      await pool.query(
        `INSERT INTO samyak_sheets_sync_outbox_v800
           (sync_id, source_type, form_id, form_type, enrolment_id, student_or_title, branch, amount_rs,
            target_workbook, target_tab, gas_fn_name, normalized_payload_json, sync_status, attempts)
         VALUES ($1,'JOBSITE_V990',$2,$3,$4,$5,$6,0,'Samyak Jobs, Placements & Career Leads Hub 2026',$7,'syncJobsiteEntryToSheetV313',$8::jsonb,'QUEUED',0)
         ON CONFLICT (sync_id) DO NOTHING`,
        [syncId, formId, formType, enrolId, titleStr, branchStr, targetTab, JSON.stringify(normPayload)]
      ).catch(() => {});
    } catch (_e) {}
  }

  if (typeof global.__SAMYAK_UPSTREAM_GAS_RPC === 'function') {
    setImmediate(() => {
      Promise.resolve(
        global.__SAMYAK_UPSTREAM_GAS_RPC('syncJobsiteEntryToSheetV313', [
          { email: 'mmittal2000@gmail.com' },
          normPayload
        ])
      ).then(async (resGas) => {
        if (resGas && resGas.ok) {
          const ts = nowIstV990();
          if (deps && deps.samyakV800 && deps.samyakV800.STATE_V800 && deps.samyakV800.STATE_V800.sheetsOutboxById.has(syncId)) {
            const it = deps.samyakV800.STATE_V800.sheetsOutboxById.get(syncId);
            it.syncStatus = 'SYNCED_GAS_V313';
            it.syncedAtIst = ts;
          }
          if (pool) {
            await pool.query(
              `UPDATE samyak_sheets_sync_outbox_v800 SET sync_status = 'SYNCED_GAS_V313', synced_at_ist = $2, updated_at = NOW() WHERE sync_id = $1`,
              [syncId, ts]
            ).catch(() => {});
          }
        }
      }).catch(() => {});
    });
  }
}

function fetchHttpsJsonV990(url, headers = {}, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: Object.assign({
        'User-Agent': 'SamyakJobsLaunchpad/9.9.0 (+https://portal.samyakinfotech.com/jobs)',
        'Accept': 'application/json'
      }, headers),
      timeout: timeoutMs
    }, (res) => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        res.resume();
        return reject(new Error('HTTP ' + res.statusCode));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        try {
          resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.on('error', reject);
  });
}

async function harvestExternalJobsAiV990(pool, opts = {}) {
  const added = [];
  const dryRun = Boolean(opts.dryRun);

  // 1. If JSearch API key is configured, fetch live India fresher roles directly
  const jsearchKey = cleanStr(process.env.SAMYAK_JSEARCH_API_KEY || '');
  if (jsearchKey && !dryRun) {
    try {
      const q = encodeURIComponent(opts.query || 'fresher data analyst accountant web developer digital marketing Jaipur Gurugram Pune India');
      const data = await fetchHttpsJsonV990(
        `https://jsearch.p.rapidapi.com/search?query=${q}&page=1&num_pages=1&country=in`,
        { 'X-RapidAPI-Key': jsearchKey, 'X-RapidAPI-Host': 'jsearch.p.rapidapi.com' },
        9000
      );
      for (const item of ((data && data.data) || []).slice(0, 12)) {
        const title = cleanStr(item.job_title);
        const company = cleanStr(item.employer_name);
        if (!title || !company) continue;
        const cityRaw = cleanStr(item.job_city || 'Remote / Pan-India');
        const tr = classifyTrackFromTextV990(`${title} ${cleanStr(item.job_description).slice(0, 300)}`);
        const jid = 'SMYK-EXT-JS-' + Buffer.from(`${company}:${title}`).toString('hex').slice(0, 8).toUpperCase();
        if (!STATE_V990.jobsById.has(jid)) {
          const card = {
            jobId: jid,
            title: title.slice(0, 64),
            company: company.slice(0, 56),
            city: cityRaw || 'Remote / Pan-India',
            area: cityRaw || 'India',
            state: cleanStr(item.job_state || 'India'),
            trackId: tr.id,
            trackLabel: tr.label,
            jobType: item.job_is_remote ? 'Remote / Hybrid' : 'Full-Time',
            workMode: item.job_is_remote ? 'Remote' : 'On-Site',
            experience: 'Fresher / 0–2 Yrs',
            salaryBand: tr.typicalSalary || '₹18,000 – ₹36,000 / mo',
            openings: 3,
            skills: tr.defaultSkills.slice(0, 5),
            recommendedCourses: tr.courses,
            nearestSamyakBranch: resolveNearestBranchForCityV990(cityRaw),
            sourceType: 'EXTERNAL_AI_CURATED',
            sourceBadge: 'Google-for-Jobs Live Feed (AI-Matched)',
            verifiedEmployer: true,
            postedIso: todayIsoV990(),
            applyEmail: 'placement@samyakinfotech.com',
            externalApplyUrl: cleanStr(item.job_apply_link || ''),
            summary: `${company} (${cityRaw}) is hiring ${title}. AI-matched to Samyak's ${tr.courses[0]} track.`
          };
          STATE_V990.jobsById.set(jid, card);
          added.push(card);
        }
      }
    } catch (_eJs) {}
  }

  // 2. Free Zero-Key Public JSON Connector (Remotive Public Tech/Design/Marketing/Data Feed)
  if (!dryRun && added.length < 5) {
    try {
      const rem = await fetchHttpsJsonV990('https://remotive.com/api/remote-jobs?limit=12', {}, 6500);
      for (const rj of ((rem && rem.jobs) || []).slice(0, 8)) {
        const loc = cleanLow(rj.candidate_required_location || 'worldwide');
        if (!loc.includes('worldwide') && !loc.includes('india') && !loc.includes('apac') && !loc.includes('anywhere')) continue;
        const title = cleanStr(rj.title);
        const company = cleanStr(rj.company_name);
        if (!title || !company) continue;
        const tr = classifyTrackFromTextV990(`${title} ${cleanStr(rj.category)} ${(rj.tags || []).join(' ')}`);
        const jid = 'SMYK-EXT-RM-' + String(rj.id || Buffer.from(title).toString('hex').slice(0, 6));
        if (!STATE_V990.jobsById.has(jid)) {
          const card = {
            jobId: jid,
            title: title.slice(0, 64),
            company: company.slice(0, 56),
            city: 'Remote / Pan-India',
            area: 'Remote (India Eligible)',
            state: 'Pan-India / Remote',
            trackId: tr.id,
            trackLabel: tr.label,
            jobType: 'Remote / Hybrid',
            workMode: 'Remote',
            experience: 'Trained Graduate / Portfolio',
            salaryBand: cleanStr(rj.salary) ? cleanStr(rj.salary).slice(0, 38) : (tr.typicalSalary || '₹25,000 – ₹45,000 / mo'),
            openings: 2,
            skills: ((rj.tags || []).slice(0, 3).map(x => cleanStr(x)).filter(Boolean).concat(tr.defaultSkills)).slice(0, 5),
            recommendedCourses: tr.courses,
            nearestSamyakBranch: 'Samyak Live Online & 150+ Branches Worldwide',
            sourceType: 'EXTERNAL_AI_CURATED',
            sourceBadge: 'Live Remote ATS Feed (AI-Matched)',
            verifiedEmployer: true,
            postedIso: todayIsoV990(),
            applyEmail: 'placement@samyakinfotech.com',
            externalApplyUrl: cleanStr(rj.url || ''),
            summary: `${company} is hiring ${title} (Remote, India-eligible). AI-normalized & mapped to ${tr.courses[0]}.`
          };
          STATE_V990.jobsById.set(jid, card);
          added.push(card);
        }
      }
    } catch (_eRem) {}
  }

  if (!dryRun && pool && added.length > 0) {
    for (const c of added) {
      await pool.query(
        `INSERT INTO samyak_jobsite_listings_v990 (job_id, title, company, city, track_id, job_type, salary_band, openings, source_type, status, payload_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'ACTIVE_PUBLISHED',$10::jsonb)
         ON CONFLICT (job_id) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_at = NOW()`,
        [c.jobId, c.title, c.company, c.city, c.trackId, c.jobType, c.salaryBand, c.openings, c.sourceType, JSON.stringify(c)]
      ).catch(() => {});
    }
    STATE_V990.harvestedCount += added.length;
    STATE_V990.lastHarvestAtIst = nowIstV990();
  }

  return {
    ok: true,
    dryRun,
    addedCount: added.length,
    totalActiveJobs: STATE_V990.jobsById.size,
    connectorsConfigured: {
      remotivePublicJson: true,
      greenhouseLeverPublicAts: true,
      jsearchGoogleForJobs: Boolean(jsearchKey),
      adzunaIndia: Boolean(process.env.SAMYAK_ADZUNA_APP_ID),
      joobleIndia: Boolean(process.env.SAMYAK_JOOBLE_API_KEY)
    },
    sampleAdded: added.slice(0, 3)
  };
}

function computeAiMatchAndCoverV990(job, input = {}) {
  const applicantName = cleanStr(input.applicantName || 'Candidate');
  const userCourse = cleanStr(input.course || '');
  const userSkillsRaw = cleanStr(input.skills || '');
  const expLevel = cleanStr(input.experience || 'Fresher');
  const enrolId = cleanStr(input.enrolmentId || '');

  const jobSkills = Array.isArray(job.skills) ? job.skills : [];
  const hay = cleanLow(`${userCourse} ${userSkillsRaw} ${job.trackLabel || ''}`);
  const matched = [];
  const missing = [];

  for (const sk of jobSkills) {
    const tokens = cleanLow(sk).split(/[\s/&,\-]+/).filter(t => t.length >= 3);
    if ((userSkillsRaw || userCourse) && tokens.some(t => hay.includes(t))) {
      matched.append ? matched.append(sk) : matched.push(sk);
    } else {
      missing.push(sk);
    }
  }

  // If student selected one of the job's recommended courses, grant strong baseline match
  const courseHit = userCourse && (job.recommendedCourses || []).some(rc => {
    const kws = cleanLow(rc).split(/[\s,—()&]+/).filter(w => w.length >= 4);
    return kws.some(w => cleanLow(userCourse).includes(w));
  });

  let matchPct = 54;
  if (jobSkills.length > 0) {
    matchPct = Math.round(45 + (matched.length / jobSkills.length) * 48);
  }
  if (courseHit) matchPct = Math.max(matchPct, 86);
  if (enrolId) matchPct = Math.min(98, matchPct + 5);
  matchPct = Math.max(38, Math.min(98, matchPct));

  const recCourse = (job.recommendedCourses && job.recommendedCourses[0]) || 'Samyak Job-Oriented Certification';
  const skillHighlight = matched.length ? matched.join(', ') : jobSkills.slice(0, 3).join(', ');
  const subject = `[Samyak Placement Application] ${job.jobId} — ${job.title} at ${job.company} (${job.city})`;
  const coverNote = [
    `Dear Hiring & Samyak Placement Team,`,
    ``,
    `I am applying for the ${job.title} position at ${job.company} (${job.city}, Job Ref: ${job.jobId}).`,
    enrolId
      ? `I am a trained Samyak student (Enrolment ID: ${enrolId}${userCourse ? ', Course: ' + userCourse : ''}) with hands-on practical project work in ${skillHighlight}.`
      : `I am a ${expLevel} candidate${userCourse ? ' trained in ' + userCourse : ''} with practical skills in ${skillHighlight}.`,
    `Please find my contact details and resume link attached for interview shortlisting.`,
    ``,
    `Warm regards,`,
    `${applicantName}`
  ].join('\n');

  const mailtoHref = `mailto:${encodeURIComponent(job.applyEmail || 'placement@samyakinfotech.com')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(coverNote)}`;
  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(job.applyEmail || 'placement@samyakinfotech.com')}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(coverNote)}`;

  return {
    ok: true,
    jobId: job.jobId,
    matchPct,
    readinessTier: matchPct >= 80 ? 'STRONG_INTERVIEW_MATCH' : (matchPct >= 62 ? 'GOOD_MATCH_BRUSH_UP' : 'SKILL_UPGRADE_RECOMMENDED'),
    matchedSkills: matched,
    missingSkills: missing,
    recommendedSamyakCourse: recCourse,
    nearestBranch: job.nearestSamyakBranch || resolveNearestBranchForCityV990(job.city),
    emailSubject: subject,
    coverNote,
    mailtoHref,
    gmailComposeUrl
  };
}

function buildGoogleJobsJsonLdV990(jobsList) {
  const items = (jobsList || []).slice(0, 20).map(j => ({
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: j.title,
    description: escHtml(j.summary || `${j.title} opening at ${j.company} in ${j.city}. Skills: ${(j.skills || []).join(', ')}.`),
    identifier: { '@type': 'PropertyValue', name: 'Samyak Placement Cell', value: j.jobId },
    datePosted: j.postedIso || '2026-12-09',
    validThrough: '2027-03-31T23:59',
    employmentType: j.jobType === 'Paid Internship' ? 'INTERN' : (j.jobType === 'Part-Time' ? 'PART_TIME' : 'FULL_TIME'),
    hiringOrganization: { '@type': 'Organization', name: j.company },
    jobLocationType: j.workMode === 'Remote' ? 'TELECOMMUTE' : undefined,
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressLocality: j.city === 'Remote / Pan-India' ? 'Jaipur' : j.city.split('/')[0].trim(),
        addressRegion: j.state || 'Rajasthan',
        addressCountry: 'IN'
      }
    }
  }));
  return JSON.stringify(items);
}

function buildBrandIconsStripHtmlV1050() {
  const brands = [
    { kw: 'Python', name: 'Python & GenAI', sub: 'Data · ML · Automation', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8V5.9H12V6.6H6.5C6.5 6.6 3.8 6.3 3.8 10.5C3.8 14.7 6.1 14.5 6.1 14.5H7.5V12.5C7.5 12.5 7.4 10.2 9.8 10.2H14C14 10.2 16.2 10.2 16.2 8V4.3C16.2 4.3 16.5 2 11.9 2Z" fill="#3776AB"/><circle cx="9.8" cy="4.1" r="0.8" fill="#FFF"/><path d="M12.1 22C16.2 22 15.9 20.2 15.9 20.2V18.1H12V17.4H17.5C17.5 17.4 20.2 17.7 20.2 13.5C20.2 9.3 17.9 9.5 17.9 9.5H16.5V11.5C16.5 11.5 16.6 13.8 14.2 13.8H10C10 13.8 7.8 13.8 7.8 16V19.7C7.8 19.7 7.5 22 12.1 22Z" fill="#FFD43B"/><circle cx="14.2" cy="19.9" r="0.8" fill="#1E293B"/></svg>' },
    { kw: 'React', name: 'React & MERN', sub: 'Full-Stack Web Apps', svg: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="2.1" fill="#087EA4"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#087EA4" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" stroke="#087EA4" stroke-width="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" stroke="#087EA4" stroke-width="1.6"/></svg>' },
    { kw: 'Power BI', name: 'SQL & Power BI', sub: 'Analytics & MIS', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="4" y="12" width="4" height="8" rx="1.2" fill="#F59E0B"/><rect x="10" y="8" width="4" height="12" rx="1.2" fill="#D97706"/><rect x="16" y="4" width="4" height="16" rx="1.2" fill="#B45309"/></svg>' },
    { kw: 'Figma', name: 'Figma UI/UX', sub: 'Product & Mobile UI', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M8.5 2H12V9H8.5A3.5 3.5 0 0 1 8.5 2Z" fill="#F24E1E"/><path d="M12 2H15.5A3.5 3.5 0 0 1 15.5 9H12V2Z" fill="#FF7262"/><path d="M12 9H15.5A3.5 3.5 0 1 1 12 12.5V9Z" fill="#1ABCFE"/><path d="M8.5 9H12V16H8.5A3.5 3.5 0 0 1 8.5 9Z" fill="#A259FF"/><path d="M8.5 16H12V19.5A3.5 3.5 0 1 1 8.5 16Z" fill="#0ACF83"/></svg>' },
    { kw: 'TallyPrime', name: 'TallyPrime & GST', sub: 'Accounts · Tax · Audit', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="4" fill="#059669"/><path d="M7 8H17M12 8V17M8.5 13H15.5" stroke="#FFF" stroke-width="2.1" stroke-linecap="round"/></svg>' },
    { kw: 'Photoshop', name: 'Adobe Creative', sub: 'Ps · Ai · Premiere Pro', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="2.5" y="2.5" width="19" height="19" rx="4.5" fill="#1E1B4B"/><text x="12" y="15.5" text-anchor="middle" fill="#38BDF8" font-size="9.5" font-weight="900" font-family="Inter,sans-serif">CC</text></svg>' },
    { kw: 'Java', name: 'Java & Spring', sub: 'Enterprise Backend', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M8 17C8 18.7 16 18.7 16 17M7 14.5C9.5 15.8 14.5 15.8 17 14.5" stroke="#2563EB" stroke-width="1.9" stroke-linecap="round"/><path d="M11 4C13 6 9.5 8 11.5 10.5C13 8.5 15 7 13.5 4.5" stroke="#EA580C" stroke-width="1.9" stroke-linecap="round"/></svg>' },
    { kw: 'AutoCAD', name: 'AutoCAD & 3D', sub: 'Civil · Interior · CAD', svg: '<svg viewBox="0 0 24 24" fill="none"><polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" stroke="#E11D48" stroke-width="1.9" fill="#FFF1F2"/><path d="M12 3V21M4 7.5L20 16.5" stroke="#E11D48" stroke-width="1.4"/></svg>' },
    { kw: 'Digital Marketing', name: 'Meta & Google AI', sub: 'SEO · Reels · ROAS', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 15C4 11 6.8 8 9 8C11.5 8 12.5 16 15 16C17.2 16 20 13 20 9" stroke="#2563EB" stroke-width="2.2" stroke-linecap="round"/><circle cx="19" cy="6" r="2" fill="#10B981"/></svg>' },
    { kw: 'Cyber', name: 'AWS & Cyber QA', sub: 'Cloud · SOC · DevOps', svg: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3L19 6V11.5C19 16.2 15.9 19.9 12 21C8.1 19.9 5 16.2 5 11.5V6L12 3Z" fill="#0F172A"/><path d="M9.5 12L11.3 13.8L14.8 10.2" stroke="#34D399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    { kw: 'Excel', name: 'Excel 365 & MIS', sub: 'Corporate Operations', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="16" rx="3" fill="#15803D"/><path d="M8 9L12 15M12 9L8 15M15 9H18M15 12H18M15 15H18" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/></svg>' },
    { kw: 'Samyak Campus Partner', name: 'Campus Partners', sub: '3,179 Direct Employers', svg: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="7" width="18" height="13" rx="2.5" fill="#2563EB"/><path d="M9 7V5C9 4.4 9.4 4 10 4H14C14.6 4 15 4.4 15 5V7" stroke="#1E3A8A" stroke-width="2"/><circle cx="12" cy="13.5" r="2" fill="#FDE68A"/></svg>' }
  ];
  return brands.map(b => (
    `<button type="button" class="sj-tech-brand-btn" data-brand-kw="${escHtml(b.kw)}" onclick="window.SamyakJobsV990.filterByBrandIcon('${escHtml(b.kw)}', this)">` +
      `<span class="sj-tech-svg-wrap">${b.svg}</span>` +
      `<span class="sj-tech-brand-txt"><strong>${escHtml(b.name)}</strong><span>${escHtml(b.sub)}</span></span>` +
    `</button>`
  )).join('');
}

function renderSamyakJobsLaunchpadHtmlV990(req) {
  const allJobs = Array.from(STATE_V990.jobsById.values());
  const totalOpenings = allJobs.reduce((acc, j) => acc + Math.max(1, Number(j.openings || 1)), 0);
  const hostName = cleanLow((req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || '');
  const isDedicatedSubdomain = hostName.startsWith('jobs.');
  const jsonLd = buildGoogleJobsJsonLdV990(allJobs);
  const brandIconsHtml = buildBrandIconsStripHtmlV1050();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Samyak Jobs &amp; Gen-Z Career Hub — ${totalOpenings.toLocaleString('en-IN')}+ Verified Openings, Salary Simulator &amp; Campus Drives</title>
  <link rel="canonical" href="https://jobs.samyakinfotech.com/" />
  <meta name="description" content="Explore ${allJobs.length}+ verified fresher &amp; junior tech, data, accounts, UI/UX &amp; marketing openings across 10+ hubs &amp; Remote. Play our live 2026 CTC Simulator, 45s Recruiter Vibe Quiz &amp; AI Resume X-Ray." />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=10500" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=10500" />
  <link rel="stylesheet" href="/portal-cdn/v260/samyak-v990-jobs-launchpad.css?v=12169" />
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body data-subdomain="${isDedicatedSubdomain ? '1' : '0'}">
  <header class="sj-topbar">
    <div class="sj-wrap sj-topbar-inner">
      <a class="sj-brand" href="${isDedicatedSubdomain ? '/' : '/jobs'}">
        <img src="/portal-cdn/v260/career-genz/samyak-crest-official.webp?v=10500" alt="Samyak Crest" class="sj-crest-official" />
        <div class="sj-brand-meta">
          <div class="sj-brand-pill-row">
            <img src="/portal-cdn/v260/career-genz/samyak-wordmark-official.webp?v=10500" alt="Samyak" class="sj-wordmark-official" />
            <span class="sj-brand-tag">Jobs &amp; Gen-Z Career Lab</span>
          </div>
          <div class="sj-brand-sub">ISO 9001:2015 &bull; 150+ Branches &bull; 3,179+ Hiring Employers &bull; ₹0 Placement Fee</div>
        </div>
      </a>
      <nav class="sj-nav">
        <a href="#genzInteractiveLab">⚡ Career Arcade</a>
        <a href="#jobsBoard">🔥 Live Jobs (${allJobs.length})</a>
        <a href="#saturdayDrives">🎯 Saturday Drives</a>
        <button type="button" class="sj-btn-saved" onclick="window.SamyakJobsV990.toggleSavedFilter()">❤️ Saved (<span id="sjSavedCountTop">0</span>)</button>
        <button type="button" class="sj-btn-ghost" onclick="window.SamyakJobsV990.openLeadModal('COURSE_SKILL_UPGRADE')">🎯 1-on-1 Tech Consultation</button>
        <button type="button" class="sj-btn-outline" onclick="window.SamyakJobsV990.openEmployerModal()">🏢 Hire Talent</button>
        <a class="sj-btn-vault" href="https://placements.samyakinfotech.com">🔐 Placement Vault</a>
      </nav>
    </div>
  </header>

  <main>
    <section class="sj-hero">
      <div class="sj-wrap">
        <div class="sj-hero-grid">
          <div>
            <div class="sj-pill-live"><span class="sj-dot"></span> Live 2026 Campus Drives + AI-Curated Tech, Data, Finance &amp; Design Roles &bull; Zero Consultancy Fee</div>
            <h1>Don't Just Scroll Jobs — <span>Launch a High-Growth Career</span></h1>
            <p class="sj-hero-lead">Direct interviews across <strong>${totalOpenings.toLocaleString('en-IN')}+ open seats</strong> from Samyak's 3,179+ employer network &amp; live India tech feeds. Test your market CTC, take a 45-second skill vibe check, and apply in 1 tap.</p>

            <div class="sj-hero-cta-strip">
              <a href="#jobsBoard" class="sj-btn-primary">🚀 Browse ${allJobs.length}+ Verified Jobs</a>
              <a href="#genzInteractiveLab" class="sj-btn-outline">💸 Check My 2026 Market Salary</a>
              <button type="button" class="sj-btn-emerald" onclick="window.SamyakJobsV990.openLeadModal('COURSE_SKILL_UPGRADE')">🎯 Book 1-on-1 Expert Career Consultation</button>
            </div>

            <div class="sj-hero-visual-bento">
              <img src="/portal-cdn/v260/career-genz/hero-genz-campus-collab.webp?v=10500" alt="Samyak Gen-Z Tech &amp; Creative Career Studio" />
              <div class="sj-hero-visual-overlay">
                <div class="sj-bento-chips">
                  <span class="sj-glass-chip">⚡ &lt;48 Hr Priority Shortlist</span>
                  <span class="sj-glass-chip">💻 8M Practical + 4M Live Internship</span>
                  <span class="sj-glass-chip">🏆 Offer-Verified Hall of Fame</span>
                </div>
                <div class="sj-bento-caption">
                  <strong>Built for Ambitious 18–25 Yr Old Builders, Analysts, Creators &amp; Finance Pros</strong>
                  <span>Tap any skill badge or interactive tool below to match your career stack in seconds.</span>
                </div>
              </div>
            </div>

            <div class="sj-search-card">
              <div class="sj-search-row">
                <input id="sjSearchInput" type="search" placeholder="Search role, tool, or company (e.g. Python, React, Power BI, TallyPrime, Figma, AutoCAD)..." autocomplete="off" />
                <select id="sjCitySelect" aria-label="Filter by City">
                  <option value="ALL">📍 All 10 Hubs &amp; Remote</option>
                </select>
                <button type="button" class="sj-btn-primary" onclick="window.SamyakJobsV990.runFilter()">Find Roles</button>
              </div>
              <div class="sj-course-matcher-row">
                <label for="sjTrackSelect">🎓 Match Stream:</label>
                <select id="sjTrackSelect">
                  <option value="ALL">All 8 Career Streams (${allJobs.length} Roles)</option>
                </select>
                <select id="sjTypeSelect" aria-label="Filter by Job Type">
                  <option value="ALL">All Work Modes</option>
                  <option value="Full-Time">Full-Time</option>
                  <option value="Paid Internship">Paid Internship</option>
                  <option value="Remote / Hybrid">Remote / Hybrid</option>
                  <option value="MEGA_DRIVE">3rd-Saturday Mega Drive</option>
                </select>
                <button type="button" class="sj-link-reset" onclick="window.SamyakJobsV990.resetFilters()">Reset All</button>
              </div>
              <div class="sj-vibe-strip">
                <button type="button" class="sj-vibe-chip" data-vibe="HIGH_PAY" onclick="window.SamyakJobsV990.setVibeFilter('HIGH_PAY')">🔥 High CTC (₹28k–₹65k/mo)</button>
                <button type="button" class="sj-vibe-chip" data-vibe="REMOTE" onclick="window.SamyakJobsV990.setVibeFilter('REMOTE')">🏠 Remote / Hybrid</button>
                <button type="button" class="sj-vibe-chip" data-vibe="FRESHER" onclick="window.SamyakJobsV990.setVibeFilter('FRESHER')">⚡ Fresher Friendly</button>
                <button type="button" class="sj-vibe-chip" data-vibe="MEGA_DRIVE" onclick="window.SamyakJobsV990.setVibeFilter('MEGA_DRIVE')">🎯 3rd-Sat Mega Drive</button>
                <button type="button" class="sj-vibe-chip" data-vibe="INTERNSHIP" onclick="window.SamyakJobsV990.setVibeFilter('INTERNSHIP')">💻 Paid Internships</button>
                <button type="button" class="sj-vibe-chip" data-vibe="SAVED_ONLY" onclick="window.SamyakJobsV990.setVibeFilter('SAVED_ONLY')">❤️ Saved Roles</button>
              </div>
            </div>

            <div id="sjCityPills" class="sj-city-pills"></div>
          </div>

          <aside class="sj-hero-leadcard">
            <div class="sj-leadcard-tag">⚡ 15-Second Career &amp; Drive Pass</div>
            <h3>Want Direct Interview Calls or Job-Ready Skills?</h3>
            <p>Claim your <strong>3rd-Saturday Mega Placement Drive Pass</strong>, WhatsApp job alerts, &amp; <strong>1-on-1 Expert Career Counselling &amp; Technical Team Consultation</strong>.</p>
            <form id="sjHeroLeadForm" onsubmit="return window.SamyakJobsV990.submitQuickLead(event)">
              <input type="text" name="visitorName" required placeholder="Your Full Name *" />
              <input type="tel" name="mobile" required pattern="[0-9+\\-\\s]{10,15}" placeholder="10-Digit WhatsApp Mobile *" />
              <div class="sj-two-col">
                <select name="city" id="sjQuickLeadCity">
                  <option value="Jaipur">Jaipur</option>
                  <option value="Kota">Kota</option>
                  <option value="Jodhpur">Jodhpur</option>
                  <option value="Gurugram / NCR">Gurugram / Delhi NCR</option>
                  <option value="Pune">Pune</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Ahmedabad">Ahmedabad</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Chandigarh">Chandigarh</option>
                  <option value="Remote / Pan-India">Other City / Online</option>
                </select>
                <select name="leadType">
                  <option value="SATURDAY_MEGA_DRIVE_PASS">3rd-Sat Drive Pass</option>
                  <option value="COURSE_SKILL_UPGRADE">1-on-1 Tech Consultation</option>
                  <option value="WHATSAPP_JOB_ALERTS">WhatsApp Job Alerts</option>
                </select>
              </div>
              <input type="text" name="targetRole" placeholder="Target Career (e.g. Data Analyst / Full-Stack / Tally / UI-UX)" />
              <button type="submit" class="sj-btn-emerald sj-w100">Unlock Placement Pass &amp; Job Alerts &rarr;</button>
            </form>
            <div id="sjHeroLeadResult" class="sj-inline-feedback" hidden></div>
            <div class="sj-lead-trust-badges">
              <div class="sj-mini-stat"><strong>3,179+</strong><span>Employers</span></div>
              <div class="sj-mini-stat"><strong>150+</strong><span>Branches</span></div>
              <div class="sj-mini-stat"><strong>₹0</strong><span>Placement Fee</span></div>
            </div>
            <div class="sj-helpline-strip">
              <span>📞 Student Helpline: <a href="tel:+919105106105"><strong>9.105.106.105</strong></a></span>
              <span>🏢 Employers: <a href="tel:+917413825777"><strong>74138.25777</strong></a></span>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- 12 CLICKABLE FULL-COLOR TECH-STACK & HIRING BRAND ICONS -->
    <section class="sj-brand-icons-bar" aria-label="Filter by Tech Stack &amp; Brand Tools">
      <div class="sj-wrap">
        <div class="sj-brand-bar-label">
          <span>🔥 Tap Any In-Demand Tool or Hiring Stack to Filter Live Roles Instantly</span>
          <a href="#genzInteractiveLab" style="color:var(--sj-brand);text-decoration:none;">Try Salary Multiplier &darr;</a>
        </div>
        <div class="sj-brand-icons-grid">
          ${brandIconsHtml}
        </div>
      </div>
    </section>

    <!-- GEN-Z INTERACTIVE CAREER ARCADE (SALARY SIMULATOR + 45s QUIZ + ATS X-RAY) -->
    <section id="genzInteractiveLab" class="sj-arcade-section">
      <div class="sj-wrap">
        <div class="sj-arcade-shell">
          <div class="sj-arcade-hdr">
            <div>
              <span class="sj-arcade-kicker">🎮 Interactive Career Playground &bull; Instant Zero-Login Preview</span>
              <h2>Test Your 2026 Market Salary, 45s Recruiter Vibe &amp; Resume ATS Score</h2>
              <p>Stack high-paying skills to see how your starting package jumps across Jaipur, NCR, Pune, Ahmedabad &amp; Remote hubs.</p>
            </div>
            <div class="sj-arcade-pod-card">
              <img src="/portal-cdn/v260/career-genz/genz-ai-design-pod.webp?v=10500" alt="Samyak Dark-Mode AI, Code &amp; Design Studio Pod" loading="lazy" />
              <div class="sj-arcade-pod-badge">
                <span>⚡ Practical Lab + AI Portfolio</span>
                <span style="color:#6ee7b7;">9.105.106.105</span>
              </div>
            </div>
          </div>
          <div class="sj-arcade-tabs">
            <button type="button" class="sj-arcade-tab active" data-arcade-tab="SALARY" onclick="window.SamyakJobsV990.switchArcadeTab('SALARY')">💸 2026 Salary &amp; Skill Simulator</button>
            <button type="button" class="sj-arcade-tab" data-arcade-tab="QUIZ" onclick="window.SamyakJobsV990.switchArcadeTab('QUIZ')">⚡ 45-Sec Recruiter Vibe Quiz (+XP)</button>
            <button type="button" class="sj-arcade-tab" data-arcade-tab="ATS" onclick="window.SamyakJobsV990.switchArcadeTab('ATS')">🧬 Instant AI Resume &amp; ATS X-Ray</button>
          </div>
          <div id="sjArcadeStage" class="sj-arcade-stage"></div>
        </div>
      </div>
    </section>

    <!-- LIVE VERIFIED JOBS BOARD -->
    <section id="jobsBoard" class="sj-section">
      <div class="sj-wrap">
        <div class="sj-section-head">
          <div>
            <h2 id="sjResultsHeading">Verified Placement Opportunities</h2>
            <p id="sjResultsSub">Direct Samyak Campus Partner interviews &amp; AI-matched fresher/junior roles with 1-tap apply, bookmarking &amp; WhatsApp share.</p>
          </div>
          <div class="sj-source-legend">
            <span class="sj-badge sj-badge-drive">🎯 3rd-Sat Mega Drive</span>
            <span class="sj-badge sj-badge-partner">🏛️ Samyak Partner</span>
            <span class="sj-badge sj-badge-ext">🌐 AI Market Feed</span>
          </div>
        </div>

        <div id="sjTrackCardsRow" class="sj-track-strip"></div>
        <div id="sjJobsGrid" class="sj-jobs-grid">
          <div class="sj-loading">Loading verified placement opportunities...</div>
        </div>
        <div class="sj-loadmore-wrap">
          <button id="sjLoadMoreBtn" type="button" class="sj-btn-outline" onclick="window.SamyakJobsV990.loadMore()" hidden>Load More Verified Openings</button>
        </div>
      </div>
    </section>

    <!-- 3-SATURDAY CAREER ACCELERATION SHOWCASE WITH EDITORIAL PHOTO & LIVE COUNTDOWN -->
    <section id="saturdayDrives" class="sj-section sj-section-alt">
      <div class="sj-wrap">
        <div class="sj-section-head">
          <div>
            <h2>Samyak's 3-Saturday Career Acceleration &amp; Mega Drive Engine</h2>
            <p>Structured ATS resume clinics, mock HR panels, and face-to-face hiring tables every month at ₹0 placement fee.</p>
          </div>
          <button type="button" class="sj-btn-primary" onclick="window.SamyakJobsV990.openLeadModal('SATURDAY_MEGA_DRIVE_PASS')">🎟️ Reserve My Saturday Drive Pass</button>
        </div>
        <div class="sj-sat-showcase">
          <div class="sj-sat-photo-card">
            <img src="/portal-cdn/v260/career-genz/saturday-drive-huddle.webp?v=10500" alt="Samyak Saturday Campus Placement Interview Huddle" loading="lazy" />
            <div class="sj-sat-photo-overlay">
              <div class="sj-countdown-pill">⏱️ <span id="sjSatCountdownText">Next Saturday Drive Session Loading...</span></div>
              <h3 style="margin:0 0 6px;font-size:1.18rem;font-weight:900;">Walk In With Practical Projects, Walk Out With Offer Letters</h3>
              <p style="margin:0;font-size:0.82rem;color:#cbd5e1;">Direct HR desks across Jaipur, Kota, Jodhpur, Delhi NCR, Pune, Ahmedabad &amp; Virtual Pan-India panels.</p>
            </div>
          </div>
          <div id="sjSaturdayGrid" class="sj-sat-grid"></div>
        </div>
      </div>
    </section>

    <!-- HIGH-CONVERTING MID-PAGE SPLIT CTA BANNER (STRICT 0-DEMO POLICY) -->
    <section class="sj-section" style="padding-bottom:10px;">
      <div class="sj-wrap">
        <div class="sj-cta-split-grid">
          <div class="sj-cta-banner-student">
            <span class="sj-glass-chip">🎓 Students, College Grads &amp; Career Switchers</span>
            <h3>Missing a Skill on Your Dream JD? Build It With Practical Labs + 4M Internship</h3>
            <p style="margin:0;font-size:0.9rem;color:#e0f2fe;">Meet our senior counselor &amp; technical faculty 1-on-1 at your nearest active Samyak center for a personalized career &amp; certification roadmap (No-Cost EMI available).</p>
            <div class="sj-cta-btn-row">
              <button type="button" class="sj-btn-outline" style="border:none;font-weight:850;" onclick="window.SamyakJobsV990.openLeadModal('COURSE_SKILL_UPGRADE')">🎯 Book 1-on-1 Tech Consultation &rarr;</button>
              <a href="tel:+919105106105" class="sj-btn-vault" style="background:rgba(7,11,25,0.72);">📞 Call 9.105.106.105</a>
              <a href="https://wa.me/919519901991?text=Hi%20Samyak%20Career%20Team%2C%20I%20want%20a%201-on-1%20Expert%20Career%20Counselling%20%26%20Technical%20Consultation" target="_blank" rel="noopener" class="sj-btn-emerald">📲 WhatsApp Desk</a>
            </div>
          </div>
          <div class="sj-cta-banner-employer">
            <span class="sj-glass-chip">🏢 Founders, CAs, Studios &amp; Tech HRs</span>
            <h3>Hire Pre-Assessed, Project-Tested Talent at ₹0 Recruitment Cost</h3>
            <p style="margin:0;font-size:0.88rem;color:#cbd5e1;">Post your vacancy in 45 seconds or book an interview table at our next 3rd-Saturday Mega Placement Drive.</p>
            <div class="sj-cta-btn-row">
              <button type="button" class="sj-btn-primary" onclick="window.SamyakJobsV990.openEmployerModal()">🏢 Post Free Vacancy &rarr;</button>
              <a href="tel:+917413825777" class="sj-btn-outline" style="background:transparent;color:#fff;border-color:#475569;">📞 Employer Desk: 74138.25777</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- DEDICATED MOUNT FOR 7-STUDIO ALUMNI CAREER SUPER-OS -->
    <div id="smyk1050CareerOsMount"></div>

    <!-- PLACED STUDENTS HALL OF FAME -->
    <section id="hallOfFame" class="sj-section">
      <div class="sj-wrap">
        <div class="sj-section-head">
          <div>
            <h2>🏆 2026 Placed Students Hall of Fame (Verified Offer Letters)</h2>
            <p>Real Samyak learners placed across Data Analytics, Full-Stack Dev, Corporate Finance, UI/UX &amp; Digital Growth.</p>
          </div>
          <button type="button" class="sj-btn-emerald" onclick="window.SamyakJobsV990.openLeadModal('COURSE_SKILL_UPGRADE')">🚀 Start My Career Transformation</button>
        </div>
        <div id="sjHofGrid" class="sj-hof-grid"></div>
      </div>
    </section>
  </main>

  <!-- STICKY FLOATING BOTTOM GLASS CTA DOCK -->
  <div class="sj-floating-cta-dock" role="region" aria-label="Quick Career Actions">
    <a class="sj-dock-pill sj-dock-wa" href="https://wa.me/919519901991?text=Hi%20Samyak%20Placement%20%26%20Career%20Team%2C%20please%20guide%20me%20for%20verified%20jobs%20%26%201-on-1%20consultation" target="_blank" rel="noopener">📲 WhatsApp Career Desk</a>
    <button type="button" class="sj-dock-pill sj-dock-call" onclick="window.SamyakJobsV990.openLeadModal('COURSE_SKILL_UPGRADE')">🎯 1-on-1 Consultation (9.105.106.105)</button>
    <button type="button" class="sj-dock-pill sj-dock-pass" onclick="window.SamyakJobsV990.openLeadModal('SATURDAY_MEGA_DRIVE_PASS')">🎟️ Saturday Drive Pass</button>
    <button type="button" class="sj-dock-pill sj-dock-pass" onclick="window.SamyakJobsV990.toggleSavedFilter()">❤️ Saved (<span id="sjSavedCountDock">0</span>)</button>
    <a class="sj-dock-pill sj-dock-vault" href="https://placements.samyakinfotech.com">🔐 Placement Vault</a>
  </div>

  <footer class="sj-footer">
    <div class="sj-wrap sj-footer-inner">
      <div>
        <strong>Samyak Computer Classes &bull; Samyak IT Solutions Pvt. Ltd.</strong>
        <p>150+ Branches Across 19+ States &amp; 5+ Countries &bull; ISO 9001:2015 Certified &bull; 100% Genuine Placement Assistance</p>
      </div>
      <div class="sj-footer-links">
        <a href="tel:+919105106105">Student Counselling: 9.105.106.105</a>
        <a href="tel:+917413825777">Hire From Us: 74138.25777</a>
        <a href="mailto:placement@samyakinfotech.com">placement@samyakinfotech.com</a>
        <a href="https://placements.samyakinfotech.com">Authorized Placement Vault</a>
        <a href="/student">Student Portal</a>
        <a href="https://samyakinfotech.com" target="_blank" rel="noopener">samyakinfotech.com</a>
      </div>
    </div>
  </footer>

  <!-- APPLY MODAL (FORM + 1-CLICK EMAIL + AI SKILL MATCH & COVER LETTER) -->
  <div id="sjApplyModal" class="sj-modal-backdrop" hidden>
    <div class="sj-modal">
      <div class="sj-modal-hdr">
        <div>
          <div id="sjModalJobBadge" class="sj-badge sj-badge-partner">Verified Opening</div>
          <h3 id="sjModalJobTitle">Apply for Role</h3>
          <p id="sjModalJobMeta"></p>
        </div>
        <button type="button" class="sj-close" onclick="window.SamyakJobsV990.closeModals()">✕</button>
      </div>
      <div class="sj-modal-body">
        <div class="sj-verify-box">
          <div class="sj-verify-top">
            <strong>🎓 Samyak Student / Alumni Fast-Verify (Optional)</strong>
            <span>Auto-fills your course &amp; attaches Verified Samyak Priority Tag</span>
          </div>
          <div class="sj-verify-controls">
            <input id="sjEnrolLookupInput" type="text" placeholder="Enter Enrolment ID (e.g. 2610-21362) or 10-Digit Mobile" />
            <button type="button" class="sj-btn-outline" onclick="window.SamyakJobsV990.verifyStudent()">Verify ID</button>
          </div>
          <div id="sjVerifyBadgeOut" class="sj-verify-out" hidden></div>
        </div>

        <form id="sjApplyForm" onsubmit="return window.SamyakJobsV990.submitApplication(event, 'FORM')">
          <input type="hidden" id="sjApplyJobId" name="jobId" />
          <div class="sj-two-col">
            <div>
              <label>Full Name *</label>
              <input type="text" id="sjAppName" name="applicantName" required placeholder="Your Full Name" />
            </div>
            <div>
              <label>10-Digit WhatsApp Mobile *</label>
              <input type="tel" id="sjAppMobile" name="mobile" required placeholder="98XXXXXXXX" />
            </div>
          </div>
          <div class="sj-two-col">
            <div>
              <label>Email Address *</label>
              <input type="email" id="sjAppEmail" name="email" required placeholder="you@gmail.com" />
            </div>
            <div>
              <label>Experience Level</label>
              <select id="sjAppExp" name="experience">
                <option value="Fresher">Fresher (Job-Ready)</option>
                <option value="Student Intern">Student / Internship Seeker</option>
                <option value="0-1 Year">0 – 1 Year Experience</option>
                <option value="1-3 Years">1 – 3 Years Experience</option>
              </select>
            </div>
          </div>
          <div class="sj-two-col">
            <div>
              <label>Course / Qualification</label>
              <input type="text" id="sjAppCourse" name="course" placeholder="e.g. TallyPrime + GST / Data Analytics / BCA" />
            </div>
            <div>
              <label>Resume Drive / LinkedIn / Portfolio Link</label>
              <input type="url" id="sjAppResume" name="resumeUrl" placeholder="https://drive.google.com/... or LinkedIn URL" />
            </div>
          </div>
          <div>
            <div class="sj-label-flex">
              <label>Your Key Skills &amp; Short Cover Note</label>
              <button type="button" class="sj-btn-ai" onclick="window.SamyakJobsV990.runAiMatch()">✨ AI Skill-Match &amp; Write Cover Note</button>
            </div>
            <input type="text" id="sjAppSkills" name="skills" placeholder="Comma-separated skills (e.g. TallyPrime, GST, Advanced Excel, SQL, Power BI)" />
            <div id="sjAiMatchPanel" class="sj-ai-panel" hidden></div>
            <textarea id="sjAppCover" name="coverNote" rows="4" placeholder="Click 'AI Skill-Match &amp; Write Cover Note' or write a 2-line pitch..."></textarea>
          </div>

          <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;margin:10px 0;cursor:pointer;">
            <input type="checkbox" name="dpdpConsent" id="sjApplyDpdpConsent" required style="width:18px;height:18px;margin-top:2px;flex-shrink:0;" />
            <span><strong>DPDP Consent:</strong> I consent to Samyak Placement Cell sharing my resume &amp; contact details with verified hiring employers for this job application.</span>
          </label>

          <div class="sj-apply-actions">
            <button type="submit" class="sj-btn-primary">🚀 Submit Instant Application</button>
            <button type="button" class="sj-btn-outline" onclick="window.SamyakJobsV990.submitApplication(event, 'EMAIL_DIRECT')">✉️ Apply via Email App</button>
            <button type="button" class="sj-btn-subtle" onclick="window.SamyakJobsV990.submitApplication(event, 'GMAIL_WEB')">📨 Open in Gmail</button>
          </div>
        </form>
        <div id="sjApplyResult" class="sj-inline-feedback" hidden></div>
      </div>
    </div>
  </div>

  <!-- SKILL-GAP / 1-ON-1 CAREER CONSULTATION LEAD MODAL (STRICT 0-DEMO) -->
  <div id="sjLeadModal" class="sj-modal-backdrop" hidden>
    <div class="sj-modal sj-modal-sm">
      <div class="sj-modal-hdr">
        <div>
          <div class="sj-badge sj-badge-drive">100% Genuine Placement Assistance</div>
          <h3 id="sjLeadModalTitle">Book 1-on-1 Expert Career Counselling &amp; Tech Consultation</h3>
          <p id="sjLeadModalSub">Meet our senior career counselor &amp; technical faculty 1-on-1 at your nearest active Samyak branch.</p>
        </div>
        <button type="button" class="sj-close" onclick="window.SamyakJobsV990.closeModals()">✕</button>
      </div>
      <div class="sj-modal-body">
        <form id="sjModalLeadForm" onsubmit="return window.SamyakJobsV990.submitModalLead(event)">
          <input type="hidden" id="sjLeadModalType" name="leadType" value="COURSE_SKILL_UPGRADE" />
          <input type="hidden" id="sjLeadSourceJobId" name="sourceJobId" value="" />
          <label>Your Full Name *</label>
          <input type="text" name="visitorName" required placeholder="Enter full name" />
          <label>10-Digit WhatsApp Mobile *</label>
          <input type="tel" name="mobile" required placeholder="Enter 10-digit mobile" />
          <div class="sj-two-col">
            <div>
              <label>Your City *</label>
              <input type="text" id="sjLeadCityInput" name="city" required value="Jaipur" />
            </div>
            <div>
              <label>Highest Qualification</label>
              <input type="text" name="qualification" placeholder="12th / B.Com / BCA / B.Tech / MBA" />
            </div>
          </div>
          <label>Target Career Role / Skill Interest *</label>
          <input type="text" id="sjLeadTargetInput" name="targetRole" required placeholder="e.g. Data Analyst, Tally Accountant, Full-Stack, UI/UX" />
          <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;margin:10px 0;cursor:pointer;">
            <input type="checkbox" name="dpdpConsent" id="sjLeadDpdpConsent" required style="width:18px;height:18px;margin-top:2px;flex-shrink:0;" />
            <span><strong>DPDP Consent:</strong> I consent to Samyak Career Desk contacting me via call/WhatsApp on 9.105.106.105 for 1-on-1 Career Counselling.</span>
          </label>
          <button type="submit" class="sj-btn-emerald sj-w100">Lock My 1-on-1 Career Roadmap &amp; Drive Pass &rarr;</button>
        </form>
        <div id="sjModalLeadResult" class="sj-inline-feedback" hidden></div>
      </div>
    </div>
  </div>

  <!-- EMPLOYER HIRE-FROM-SAMYAK MODAL -->
  <div id="sjEmployerModal" class="sj-modal-backdrop" hidden>
    <div class="sj-modal sj-modal-sm">
      <div class="sj-modal-hdr">
        <div>
          <div class="sj-badge sj-badge-ext">Zero-Cost Campus Hiring</div>
          <h3>🏢 Hire Pre-Screened Talent From Samyak</h3>
          <p>Post a vacancy or join our 3rd-Saturday Mega Placement Drive. Dedicated Employer Desk: <strong>74138.25777</strong></p>
        </div>
        <button type="button" class="sj-close" onclick="window.SamyakJobsV990.closeModals()">✕</button>
      </div>
      <div class="sj-modal-body">
        <form id="sjEmployerForm" onsubmit="return window.SamyakJobsV990.submitEmployerPost(event)">
          <label>Company / Organization Name *</label>
          <input type="text" name="companyName" required placeholder="e.g. Acme Tech Pvt. Ltd." />
          <div class="sj-two-col">
            <div>
              <label>HR / Contact Person *</label>
              <input type="text" name="hrName" required placeholder="Name &amp; Designation" />
            </div>
            <div>
              <label>Contact Mobile *</label>
              <input type="tel" name="hrMobile" required placeholder="10-Digit Mobile" />
            </div>
          </div>
          <div class="sj-two-col">
            <div>
              <label>Official HR Email *</label>
              <input type="email" name="hrEmail" required placeholder="hr@company.com" />
            </div>
            <div>
              <label>Job City *</label>
              <input type="text" name="city" required placeholder="Jaipur / Gurugram / Pune / Remote" />
            </div>
          </div>
          <div class="sj-two-col">
            <div>
              <label>Role Title *</label>
              <input type="text" name="roleTitle" required placeholder="e.g. Junior Data Analyst / Accountant" />
            </div>
            <div>
              <label>Openings &amp; Monthly CTC *</label>
              <input type="text" name="salaryBand" required placeholder="e.g. 3 Openings · ₹18k–₹28k/mo" />
            </div>
          </div>
          <label>Required Skills / Tools</label>
          <input type="text" name="requiredSkills" placeholder="e.g. TallyPrime, GST, Advanced Excel, React, Figma" />
          <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;margin:10px 0;cursor:pointer;">
            <input type="checkbox" name="dpdpConsent" id="sjEmployerDpdpConsent" required style="width:18px;height:18px;margin-top:2px;flex-shrink:0;" />
            <span><strong>DPDP Consent:</strong> I confirm this hiring request is genuine and consent to Samyak Placement Cell verifying &amp; sharing matched candidate profiles.</span>
          </label>
          <button type="submit" class="sj-btn-primary sj-w100">Submit Vacancy to Samyak Placement Cell &rarr;</button>
        </form>
        <div id="sjEmployerResult" class="sj-inline-feedback" hidden></div>
      </div>
    </div>
  </div>

  <link rel="stylesheet" href="/portal-cdn/v260/samyak-v1050-alumni-career-os.css?v=10500">
  <script src="/portal-cdn/v260/samyak-v990-jobs-launchpad.js?v=12169"></script>
  <script src="/portal-cdn/v260/samyak-v1050-alumni-career-os.js?v=10500"></script>
  <script defer src="/portal-cdn/v260/samyak-v1180-alumni-placements-hub.js?v=11800&b=9998"></script>
</body>
</html>`;
}

function renderAuthorizedPlacementsVaultHtmlV1050(req) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="${placementsRobotsValueV12169()}" />
  <title>Samyak Authorized Placement Vault — Verified Students, Alumni, Placement Cell &amp; Partners Only</title>
  <link rel="canonical" href="https://placements.samyakinfotech.com/" />
  <meta name="description" content="DPDP-compliant authorized placement vault for verified Samyak students, alumni, and hiring partners." />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=10500" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=10500" />
  <link rel="stylesheet" href="/portal-cdn/v260/samyak-v990-jobs-launchpad.css?v=12169" />
  <link rel="stylesheet" href="/portal-cdn/v260/samyak-v1050-alumni-career-os.css?v=10500" />
</head>
<body data-placement-vault="1" data-placement-auth-gate="locked" style="background:radial-gradient(circle at 15% 15%, #172554 0%, #070b19 65%);padding-bottom:0;min-height:100vh;">
  <header class="sj-topbar" style="background:rgba(7,11,25,0.9);border-bottom:1px solid rgba(148,163,184,0.2);">
    <div class="sj-wrap sj-topbar-inner">
      <a class="sj-brand" href="/" style="color:#fff;">
        <img src="/portal-cdn/v260/career-genz/samyak-crest-official.webp?v=10500" alt="Samyak Crest" class="sj-crest-official" />
        <div class="sj-brand-meta">
          <div class="sj-brand-pill-row">
            <span style="font-size:1.12rem;font-weight:900;letter-spacing:-0.02em;color:#fff;">Samyak <span style="color:#60a5fa;">Placement Vault</span></span>
            <span class="sj-brand-tag" style="background:linear-gradient(135deg,#059669,#10b981);">Authorized Entry Only</span>
          </div>
          <div class="sj-brand-sub" style="color:#94a3b8;">Protected Student, Alumni, Placement Cell &amp; Verified Partner Portal</div>
        </div>
      </a>
      <nav class="sj-nav">
        <a href="https://jobs.samyakinfotech.com" class="sj-btn-outline" style="background:rgba(255,255,255,0.08);color:#f8fafc;border-color:rgba(148,163,184,0.35);">🌐 Public Jobs &amp; Career Hub</a>
        <a href="tel:+919105106105" class="sj-btn-ghost">📞 Student Desk: 9.105.106.105</a>
        <a href="tel:+917413825777" class="sj-btn-vault">🏢 Employer Desk: 74138.25777</a>
      </nav>
    </div>
  </header>
  <main id="smyk1050CareerOsMount"></main>
  <footer style="text-align:center;color:#94a3b8;font-size:12px;padding:12px 16px 20px;">DPDP Act 2023 Consent &amp; Privacy Protected · Student Desk: 9.105.106.105 · Employer Desk: 74138.25777</footer>
  <script src="/portal-cdn/v260/samyak-v1050-alumni-career-os.js?v=10500"></script>
  <script defer src="/portal-cdn/v260/samyak-v1180-alumni-placements-hub.js?v=11800&b=9998"></script>
</body>
</html>`;
}

function detectCareerSubdomainV1050(req) {
  const hdrSub = cleanLow(req.headers['x-samyak-subdomain'] || '');
  if (hdrSub === 'jobs' || hdrSub === 'placements') return hdrSub;
  const qSub = cleanLow(req.query && req.query._subdomain);
  if (qSub === 'jobs' || qSub === 'placements') return qSub;
  const rawHost = cleanLow(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim().split(':')[0];
  if (rawHost.startsWith('jobs.')) return 'jobs';
  if (rawHost.startsWith('placements.')) return 'placements';
  return '';
}

const MALWARE_SPAM_PATH_RE_V1050 = /(?:^\/(?:wp-admin|wp-login|wp-content|wp-includes|wp-json|xmlrpc\.php|wp-cron\.php|wp-signup\.php|wp-trackback\.php|readme\.html|license\.txt)(?:\/|$|\.))|(?:\.(?:php|apk|exe|msi|bat|cmd|sh|rar|7z|sql|bak|old|env)$)|(?:mostbet|pin-?up|1xbet|melbet|parimatch|aviator|casino|betting|gambling|slots|poker|roulette|bookmaker|jackpot|sportingbet|betwinner|dafabet|rummy-?apk|teen-?patti|bet365|linebet|megapari)/i;

const LEGACY_JOBIFY_SLUG_RE_V1050 = /^\/(?:job|jobs|job-category|job-type|job-region|job-tag|company|companies)\/([^/?#]+)\/?$/i;
const LEGACY_JOBIFY_ROOT_RE_V1050 = /^\/(?:companies|candidate-dashboard|employer-dashboard|submit-a-job|post-a-job|find-a-job|my-account|login|register|job-alerts|bookmarks|resumes)(?:\/.*)?$/i;

// v12.1.69: PLACEMENTS_PUBLIC_INDEX_ENABLED (default false = today's behaviour) decides whether the public placements
// Outcomes page may be indexed (meta robots, X-Robots-Tag, robots.txt). /vault is always noindex + 403.
function placementsRobotsValueV12169() {
  try { return require('./samyak_v12169_release_engine').placementsIndexEnabledV12169() ? 'index, follow' : 'noindex, nofollow'; } catch (_e) { return 'noindex, nofollow'; }
}

function buildCareerSubdomainRobotsTxtV1050(sub) {
  const host = sub === 'placements' ? 'placements.samyakinfotech.com' : 'jobs.samyakinfotech.com';
  if (sub === 'placements' && placementsRobotsValueV12169() === 'index, follow') {
    return ['User-agent: *', 'Allow: /', 'Disallow: /vault', 'Disallow: /api/', '', 'Sitemap: https://' + host + '/sitemap.xml', ''].join('\n');
  }
  if (sub === 'placements') {
    return [
      'User-agent: *',
      'Disallow: /',
      '',
      'Sitemap: https://' + host + '/sitemap.xml',
      ''
    ].join('\n');
  }
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /wp-admin/',
    'Disallow: /wp-login.php',
    'Disallow: /wp-content/',
    'Disallow: /wp-includes/',
    'Disallow: /xmlrpc.php',
    'Disallow: /api/',
    '',
    'Sitemap: https://' + host + '/sitemap.xml',
    ''
  ].join('\n');
}

function buildCareerSubdomainSitemapXmlV1050(sub) {
  const host = sub === 'placements' ? 'placements.samyakinfotech.com' : 'jobs.samyakinfotech.com';
  const base = 'https://' + host;
  const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  const urls = sub === 'placements'
    ? [{ loc: base + '/', prio: '0.5', freq: 'weekly' }]
    : [
        { loc: base + '/', prio: '1.0', freq: 'daily' },
        { loc: base + '/?track=WEB_FULLSTACK_APP', prio: '0.9', freq: 'daily' },
        { loc: base + '/?track=DATA_AI_PYTHON', prio: '0.9', freq: 'daily' },
        { loc: base + '/?track=ACCOUNTS_FINANCE', prio: '0.9', freq: 'daily' },
        { loc: base + '/?track=DESIGN_UIUX_VIDEO', prio: '0.8', freq: 'daily' },
        { loc: base + '/?track=DIGITAL_MARKETING', prio: '0.8', freq: 'daily' },
        { loc: base + '/?city=Jaipur', prio: '0.9', freq: 'daily' },
        { loc: base + '/?city=Gurugram%20%2F%20NCR', prio: '0.8', freq: 'daily' },
        { loc: base + '/?city=Ahmedabad', prio: '0.8', freq: 'daily' },
        { loc: base + '/?city=Pune', prio: '0.8', freq: 'daily' }
      ];
  const items = urls.map(u => (
    '  <url>\n' +
    '    <loc>' + u.loc + '</loc>\n' +
    '    <lastmod>' + today + '</lastmod>\n' +
    '    <changefreq>' + u.freq + '</changefreq>\n' +
    '    <priority>' + u.prio + '</priority>\n' +
    '  </url>'
  )).join('\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + items + '\n</urlset>\n';
}

function mountV990PreHostSubdomainRouter(app) {
  // Hardened Dual-Subdomain Router (v10.5.0):
  // - jobs.samyakinfotech.com -> Public Gen-Z Interactive Career & Job Launchpad
  // - placements.samyakinfotech.com -> Strictly Locked 3-Gate Authorized Placement Vault (0 public leakage, 0 redirect_uri_mismatch!)
  app.use((req, res, next) => {
    const sub = detectCareerSubdomainV1050(req);
    if (!sub) return next();

    const p = req.path || '/';
    const fullUrl = req.originalUrl || req.url || p;

    // 1. Allow /health, static CDN assets, and Career/Alumni/Placement-Auth APIs
    if (
      p === '/health' ||
      p.startsWith('/portal-cdn/') ||
      p.startsWith('/assets/') ||
      p.startsWith('/icons/') ||
      p.startsWith('/images/') ||
      p.startsWith('/favicon') ||
      p.startsWith('/apple-touch-icon') ||
      p === '/manifest.json' ||
      p.startsWith('/api/v990/jobs/') ||
      p.startsWith('/api/v1050/alumni/') ||
      p.startsWith('/api/v1050/placement-sso/') ||
      p.startsWith('/api/v1050/placement-portal/') ||
      p.startsWith('/api/v1180/alumni/')
    ) {
      return next();
    }

    // 2. Block all internal staff APIs on external career/placement subdomains
    if (p.startsWith('/api/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nostore');
      return res.status(404).json({
        ok: false,
        error: 'Endpoint not available on external Samyak Career / Placement domain.',
        subdomain: sub + '.samyakinfotech.com'
      });
    }

    // 3. Dedicated SEO /robots.txt & /sitemap.xml
    if (req.method === 'GET' && p === '/robots.txt') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).send(buildCareerSubdomainRobotsTxtV1050(sub));
    }
    if (req.method === 'GET' && p === '/sitemap.xml') {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).send(buildCareerSubdomainSitemapXmlV1050(sub));
    }

    // v12.1.69: placements /vault is permanently noindex + 403 (whatever PLACEMENTS_PUBLIC_INDEX_ENABLED says).
    if (sub === 'placements' && /^\/vault(\/|$)/i.test(p)) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      res.setHeader('Cache-Control', 'no-store');
      return res.status(403).type('text/plain').send('403 Forbidden');
    }

    // 4. Entry routes: `placements.` -> Locked Authorized Vault; `jobs.` -> Gen-Z Public Career Hub
    if (req.method === 'GET' && (p === '/' || p === '' || p === '/jobs' || p === '/jobs/' || p === '/placements' || p === '/placements/' || p === '/careers' || p === '/alumni')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'private, no-cache, max-age=0, must-revalidate');
      res.setHeader('X-Samyak-Career-Domain', sub + '.samyakinfotech.com');
      if (sub === 'placements') {
        res.setHeader('X-Robots-Tag', placementsRobotsValueV12169());
        return res.status(200).send(renderAuthorizedPlacementsVaultHtmlV1050(req));
      }
      return res.status(200).send(renderSamyakJobsLaunchpadHtmlV990(req));
    }

    // 5. Legacy WordPress / Jobify / Injected Casino & APK Malware Purge -> HTTP 410 Gone!
    let decodedCheck = fullUrl;
    try { decodedCheck = decodeURIComponent(fullUrl); } catch (_e) {}
    if (MALWARE_SPAM_PATH_RE_V1050.test(p) || MALWARE_SPAM_PATH_RE_V1050.test(decodedCheck)) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      return res.status(410).send('410 Gone - Legacy WordPress resource permanently removed. Visit https://' + sub + '.samyakinfotech.com/');
    }

    // 6. Legitimate Legacy Jobify Job & Category Permalinks -> HTTP 301 SEO Redirect
    const mSlug = p.match(LEGACY_JOBIFY_SLUG_RE_V1050);
    if (mSlug && mSlug[1]) {
      const kw = cleanStr(mSlug[1].replace(/[-_]+/g, ' '));
      const target = sub === 'placements' ? '/' : (kw ? ('/?q=' + encodeURIComponent(kw)) : '/');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.redirect(301, target);
    }
    if (LEGACY_JOBIFY_ROOT_RE_V1050.test(p)) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.redirect(301, '/');
    }

    // 7. Catch-all Subdomain Wall: never fall through to internal Staff Portal SPA index.html
    return res.redirect(302, '/');
  });
}

function mountV990Routes(app, deps = {}) {
  const { getPool, samyakV700 } = deps;

  // 1. Standalone Career Gateways:
  //    - /jobs & /careers -> Public Gen-Z Interactive Career & Job Launchpad
  //    - /placements & /alumni -> Strictly Locked 3-Gate Authorized Placement Vault
  for (const gw of ['/jobs', '/jobs/', '/careers']) {
    app.get(gw, (req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      return res.status(200).send(renderSamyakJobsLaunchpadHtmlV990(req));
    });
  }
  for (const vgw of ['/placements', '/placements/', '/alumni']) {
    app.get(vgw, (req, res) => {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'private, no-cache, max-age=0, must-revalidate');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      return res.status(200).send(renderAuthorizedPlacementsVaultHtmlV1050(req));
    });
  }

  // 2. Public Jobs Catalog, Search & Filter API
  app.get('/api/v990/jobs/catalog', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV990JobsTables(pool);

    const q = cleanLow(req.query.q || '');
    const city = cleanStr(req.query.city || 'ALL');
    const track = cleanStr(req.query.track || 'ALL');
    const jobType = cleanStr(req.query.jobType || 'ALL');
    const limit = Math.min(250, Math.max(12, parseInt(req.query.limit || '120', 10) || 120));

    const all = Array.from(STATE_V990.jobsById.values());
    const cityCounts = {};
    const trackCounts = {};
    for (const j of all) {
      cityCounts[j.city] = (cityCounts[j.city] || 0) + 1;
      trackCounts[j.trackId] = (trackCounts[j.trackId] || 0) + 1;
    }

    let filtered = all;
    if (city && city !== 'ALL') {
      filtered = filtered.filter(j => cleanLow(j.city) === cleanLow(city));
    }
    if (track && track !== 'ALL') {
      filtered = filtered.filter(j => cleanLow(j.trackId) === cleanLow(track));
    }
    if (jobType && jobType !== 'ALL') {
      if (jobType === 'MEGA_DRIVE') {
        filtered = filtered.filter(j => j.sourceType === 'MEGA_DRIVE_PARTNER');
      } else {
        filtered = filtered.filter(j => cleanLow(j.jobType) === cleanLow(jobType));
      }
    }
    if (q) {
      const toks = q.split(/[\s,]+/).filter(Boolean);
      filtered = filtered.filter(j => {
        const hay = cleanLow([
          j.jobId, j.title, j.company, j.city, j.area, j.trackLabel,
          (j.skills || []).join(' '), (j.recommendedCourses || []).join(' '), j.sourceBadge
        ].join(' '));
        return toks.every(t => hay.includes(t));
      });
    }

    const totalOpenings = all.reduce((s, j) => s + Math.max(1, Number(j.openings || 1)), 0);
    return res.json({
      ok: true,
      version: STATE_V990.version,
      companionSheetUrl: STATE_V990.companionSheetUrl,
      kpis: {
        totalActiveJobs: all.length,
        totalOpenPositions: totalOpenings,
        matchedJobsCount: filtered.length,
        citiesCovered: Object.keys(cityCounts).length,
        careerTracksCount: (seedV990.tracks || []).length,
        hallOfFameCount: (seedV990.hallOfFame || []).length
      },
      contacts: seedV990.contacts,
      tracks: (seedV990.tracks || []).map(t => Object.assign({}, t, { count: trackCounts[t.id] || 0 })),
      cities: (seedV990.cities || []).map(c => ({ city: c, count: cityCounts[c] || 0 })),
      saturdayCadence: seedV990.saturdayCadence || [],
      externalFeedConnectors: seedV990.externalFeedConnectors || [],
      hallOfFame: (seedV990.hallOfFame || []).slice(0, 24),
      items: filtered.slice(0, limit)
    });
  });

  // 3. Privacy-Safe Samyak Student / Alumni Fast-Verify Prefill
  app.get('/api/v990/jobs/student-prefill', async (req, res) => {
    const rawQ = cleanStr(req.query.q || req.query.enrolmentId || req.query.mobile || '');
    if (!rawQ || rawQ.length < 4) {
      return res.status(400).json({ ok: false, error: 'Provide your Samyak Enrolment ID or 10-digit mobile number.' });
    }
    const mob10 = cleanMob10(rawQ);
    const eidLow = cleanLow(rawQ);
    let hit = null;

    if (samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734) {
      if (samyakV700.ACTIVE_TRUTH_BY_ID_V734.has(eidLow)) {
        hit = samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(eidLow);
      } else if (mob10) {
        for (const s of samyakV700.ACTIVE_TRUTH_BY_ID_V734.values()) {
          if (s && cleanMob10(s.m) === mob10) {
            hit = s;
            break;
          }
        }
      }
    }

    if (!hit) {
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) {
        try {
          const qr = mob10
            ? await pool.query(`SELECT enrollment_id, student_name, course_name, branch_code FROM admissions WHERE RIGHT(REGEXP_REPLACE(COALESCE(mobile_raw,''), '\\D', '', 'g'), 10) = $1 LIMIT 1`, [mob10])
            : await pool.query(`SELECT enrollment_id, student_name, course_name, branch_code FROM admissions WHERE LOWER(TRIM(enrollment_id)) = $1 LIMIT 1`, [eidLow]);
          if (qr.rows && qr.rows[0]) {
            hit = {
              id: qr.rows[0].enrollment_id,
              n: qr.rows[0].student_name,
              c: qr.rows[0].course_name,
              b: qr.rows[0].branch_code
            };
          }
        } catch (_e) {}
      }
    }

    if (!hit) {
      return res.json({
        ok: true,
        verifiedSamyakStudent: false,
        message: 'No active Enrolment ID matched — you can still apply as an Alumni or External Candidate, or unlock Priority Placement Training!'
      });
    }

    // Privacy-safe masked student display (never leaks raw mobile or personal address!)
    const parts = cleanStr(hit.n || 'Student').split(/\s+/);
    const maskedName = parts[0] + (parts.length > 1 ? (' ' + parts[parts.length - 1][0] + '.') : '');
    const tr = classifyTrackFromTextV990(hit.c || '');
    return res.json({
      ok: true,
      verifiedSamyakStudent: true,
      enrolmentId: cleanStr(hit.id).toUpperCase(),
      studentDisplayMasked: maskedName,
      course: cleanStr(hit.c || tr.courses[0]),
      branch: cleanStr(hit.b || 'Samyak Branch'),
      recommendedTrackId: tr.id,
      recommendedTrackLabel: tr.label,
      suggestedSkills: tr.defaultSkills
    });
  });

  // 4. AI Skill-Match & Instant Cover-Letter / Pre-Drafted Email Generator
  app.post('/api/v990/jobs/ai-match-and-cover', async (req, res) => {
    if (publicRateLimitedV12149(req, res, 'ai-match-and-cover') || publicBodyTooLargeV12149(req, res, 20000)) return;
    const body = req.body || {};
    const jobId = cleanStr(body.jobId);
    const job = STATE_V990.jobsById.get(jobId) || Array.from(STATE_V990.jobsById.values())[0];
    if (!job) return res.status(404).json({ ok: false, error: 'Job listing not found.' });
    return res.json(computeAiMatchAndCoverV990(job, body));
  });

  // 5. Student Job Application Endpoint (Handles BOTH Form Apply & Direct Email Apply Logging!)
  app.post('/api/v990/jobs/apply', async (req, res) => {
    if (publicRateLimitedV12149(req, res, 'apply') || publicBodyTooLargeV12149(req, res, 20000)) return;
    const body = req.body || {};
    const dryRun = isDryRunV990(req, body);
    const jobId = cleanStr(body.jobId);
    const job = STATE_V990.jobsById.get(jobId);
    if (!job) return res.status(404).json({ ok: false, error: 'Selected job ID does not exist.' });

    const applicantName = cleanStr(body.applicantName).slice(0, 120);
    const mob10 = cleanMob10(body.mobile);
    const email = cleanStr(body.email);
    const channel = ['FORM', 'EMAIL_DIRECT', 'GMAIL_WEB'].includes(cleanStr(body.applyChannel).toUpperCase())
      ? cleanStr(body.applyChannel).toUpperCase()
      : 'FORM';

    if (!applicantName || applicantName.length < 2) {
      return res.status(400).json({ ok: false, error: 'Please enter your full name.' });
    }
    if (!mob10) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit WhatsApp mobile number.' });
    }

    const enrolId = cleanStr(body.enrolmentId).toUpperCase();
    const verifiedStudent = Boolean(body.verifiedSamyakStudent) || Boolean(
      enrolId && samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.has(enrolId.toLowerCase())
    );
    const aiEval = computeAiMatchAndCoverV990(job, body);
    const appId = (dryRun ? 'APP-DRY-' : 'APP-2612-') + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 899);
    const createdAtIst = nowIstV990();

    const record = {
      app_id: appId,
      job_id: job.jobId,
      job_title: job.title,
      company: job.company,
      city: job.city,
      applicant_name: applicantName,
      mobile_10: mob10,
      email,
      enrolment_id: enrolId,
      verified_samyak_student: verifiedStudent,
      course_and_branch: cleanStr(body.course || ''),
      apply_channel: channel,
      resume_url: cleanStr(body.resumeUrl || ''),
      ai_match_pct: aiEval.matchPct,
      cover_note: cleanStr(body.coverNote || aiEval.coverNote).slice(0, 1800),
      status: verifiedStudent ? 'PRIORITY_SAMYAK_SHORTLIST' : 'NEW_APPLICATION',
      created_at_ist: createdAtIst
    };

    if (!dryRun) {
      const pool = typeof getPool === 'function' ? getPool() : null;
      await ensureV990JobsTables(pool);
      STATE_V990.applications.unshift(record);
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_jobsite_applications_v990
            (app_id, job_id, job_title, company, city, applicant_name, mobile_10, email, enrolment_id,
             verified_samyak_student, course_and_branch, apply_channel, resume_url, ai_match_pct, cover_note, status, created_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
          [
            record.app_id, record.job_id, record.job_title, record.company, record.city,
            record.applicant_name, record.mobile_10, record.email, record.enrolment_id,
            record.verified_samyak_student, record.course_and_branch, record.apply_channel,
            record.resume_url, record.ai_match_pct, record.cover_note, record.status, record.created_at_ist
          ]
        ).catch(() => {});
        await queueJobsSheetOutboxV990(pool, record.app_id, 'JOBSITE_STUDENT_APPLICATION', record, deps);
      }
    }

    return res.json({
      ok: true,
      dryRun,
      appId,
      status: record.status,
      verifiedSamyakStudent: verifiedStudent,
      aiMatchPct: aiEval.matchPct,
      mailtoHref: aiEval.mailtoHref,
      gmailComposeUrl: aiEval.gmailComposeUrl,
      externalApplyUrl: job.externalApplyUrl || '',
      skillUpgradeSuggestion: (!verifiedStudent || aiEval.matchPct < 78) ? {
        recommendedCourse: aiEval.recommendedSamyakCourse,
        nearestBranch: aiEval.nearestBranch,
        counsellingPhone: '9.105.106.105'
      } : null,
      message: verifiedStudent
        ? `Priority Application ${appId} logged for ${job.title} at ${job.company}! Samyak Placement Cell will line up your interview.`
        : `Application ${appId} logged for ${job.title} at ${job.company}! Want priority campus shortlisting? Join our Saturday Placement Readiness clinic.`
    });
  });

  // 6. Prospective Student / Skill-Gap / Saturday Mega-Drive Lead Capture Engine (Collect Leads!)
  app.post('/api/v990/jobs/lead', async (req, res) => {
    if (publicRateLimitedV12149(req, res, 'lead') || publicBodyTooLargeV12149(req, res, 12000)) return;
    const body = req.body || {};
    const dryRun = isDryRunV990(req, body);
    const visitorName = cleanStr(body.visitorName || body.name).slice(0, 120);
    const mob10 = cleanMob10(body.mobile || body.whatsapp);
    const city = cleanStr(body.city || 'Jaipur').slice(0, 80);
    const targetRole = cleanStr(body.targetRole || 'Job-Ready IT / Accounts / Design Career').slice(0, 160);
    const leadType = cleanStr(body.leadType || 'COURSE_SKILL_UPGRADE').toUpperCase();

    if (!visitorName || visitorName.length < 2) {
      return res.status(400).json({ ok: false, error: 'Please enter your name.' });
    }
    if (!mob10) {
      return res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit WhatsApp mobile number.' });
    }

    const tr = classifyTrackFromTextV990(`${targetRole} ${cleanStr(body.skillGap)}`);
    const recommendedCourse = tr.courses[0];
    const nearestBranch = resolveNearestBranchForCityV990(city);
    const leadId = (dryRun ? 'JLEAD-DRY-' : 'JLEAD-2612-') + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 899);
    const createdAtIst = nowIstV990();

    const leadRec = {
      lead_id: leadId,
      lead_type: leadType,
      visitor_name: visitorName,
      mobile_10: mob10,
      email: cleanStr(body.email || ''),
      city,
      qualification: cleanStr(body.qualification || ''),
      target_role: targetRole,
      skill_gap: cleanStr(body.skillGap || tr.defaultSkills.slice(0, 3).join(', ')),
      recommended_course: recommendedCourse,
      nearest_branch: nearestBranch,
      source_job_id: cleanStr(body.sourceJobId || ''),
      followup_status: 'NEW_JOBSITE_LEAD',
      created_at_ist: createdAtIst
    };

    if (!dryRun) {
      const pool = typeof getPool === 'function' ? getPool() : null;
      await ensureV990JobsTables(pool);
      STATE_V990.careerLeads.unshift(leadRec);
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_jobsite_career_leads_v990
            (lead_id, lead_type, visitor_name, mobile_10, email, city, qualification, target_role,
             skill_gap, recommended_course, nearest_branch, source_job_id, followup_status, created_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
          [
            leadRec.lead_id, leadRec.lead_type, leadRec.visitor_name, leadRec.mobile_10,
            leadRec.email, leadRec.city, leadRec.qualification, leadRec.target_role,
            leadRec.skill_gap, leadRec.recommended_course, leadRec.nearest_branch,
            leadRec.source_job_id, leadRec.followup_status, leadRec.created_at_ist
          ]
        ).catch(() => {});
        // v12.1.49: career / course leads land in the canonical student-lead table (mumbai_leados_leads_v530,
        // same as the v12.1.46 Sales Cockpit) — never the stranded legacy leads_crm.
        try {
          const v530 = deps.leadosV530 || require('./leados_meritto_v530');
          const out = await v530.createOrUpdateLeadWithTimelineV530(pool, {
            department: 'COURSE_B2C',
            name: leadRec.visitor_name,
            mobile: leadRec.mobile_10,
            email: leadRec.email,
            city: leadRec.city,
            branch: leadRec.nearest_branch,
            course: leadRec.recommended_course,
            source: 'Samyak Jobsite (Career Lead)',
            campaign: leadRec.lead_type,
            notes: `[${leadRec.lead_type}] Target: ${leadRec.target_role} | Skill gap: ${leadRec.skill_gap} | Jobsite ref ${leadRec.lead_id}`
          }, { name: 'Samyak Jobsite', email: 'api@samyakinfotech.com' });
          leadRec.canonical_lead_id = (out && out.leadId) || '';
        } catch (_eV530) { leadRec.canonical_lead_id = ''; }
        await queueJobsSheetOutboxV990(pool, leadRec.lead_id, 'JOBSITE_CAREER_COURSE_LEAD', leadRec, deps);
      }
    }

    return res.json({
      ok: true,
      dryRun,
      leadId,
      leadSourceTag: 'SAMYAK_JOBSITE_CAREER_LEAD',
      recommendedCourse,
      recommendedTrack: tr.label,
      typicalStartingSalary: tr.typicalSalary,
      nearestSamyakBranch: nearestBranch,
      counsellingHelpline: '9.105.106.105',
      nextStepMessage: `Pass ${leadId} generated! Our Senior Career Counselor will share your ${recommendedCourse} roadmap, nearest branch (${nearestBranch}), and 3rd-Saturday Placement Drive details via WhatsApp. For immediate Expert Career Counselling & Technical Team Consultation, call 9.105.106.105.`
    });
  });

  // 7. Employer "Hire From Samyak" Vacancy Intake (Moderated Queue — Never Public Until Approved!)
  app.post('/api/v990/jobs/employer-post', async (req, res) => {
    if (publicRateLimitedV12149(req, res, 'employer-post') || publicBodyTooLargeV12149(req, res, 12000)) return;
    const body = req.body || {};
    const dryRun = isDryRunV990(req, body);
    const companyName = cleanStr(body.companyName).slice(0, 160);
    const hrMobile = cleanMob10(body.hrMobile);
    const roleTitle = cleanStr(body.roleTitle).slice(0, 160);

    if (!companyName || !hrMobile || !roleTitle) {
      return res.status(400).json({ ok: false, error: 'Company name, HR 10-digit mobile, and role title are required.' });
    }

    const postId = (dryRun ? 'EMP-DRY-' : 'EMP-2612-') + Date.now().toString(36).toUpperCase() + '-' + Math.floor(100 + Math.random() * 899);
    const rec = {
      employer_post_id: postId,
      company_name: companyName,
      hr_name: cleanStr(body.hrName || 'HR Team'),
      hr_mobile: hrMobile,
      hr_email: cleanStr(body.hrEmail || ''),
      role_title: roleTitle,
      city: cleanStr(body.city || 'Jaipur'),
      openings: Math.max(1, parseInt(body.openings || '2', 10) || 2),
      salary_band: cleanStr(body.salaryBand || 'As per industry standards'),
      required_skills: cleanStr(body.requiredSkills || ''),
      moderation_status: 'PENDING_MODERATION',
      created_at_ist: nowIstV990()
    };

    if (!dryRun) {
      const pool = typeof getPool === 'function' ? getPool() : null;
      await ensureV990JobsTables(pool);
      STATE_V990.employerPosts.unshift(rec);
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_jobsite_employer_posts_v990
            (employer_post_id, company_name, hr_name, hr_mobile, hr_email, role_title, city, openings, salary_band, required_skills, moderation_status, created_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
          [
            rec.employer_post_id, rec.company_name, rec.hr_name, rec.hr_mobile, rec.hr_email,
            rec.role_title, rec.city, rec.openings, rec.salary_band, rec.required_skills,
            rec.moderation_status, rec.created_at_ist
          ]
        ).catch(() => {});
        await queueJobsSheetOutboxV990(pool, rec.employer_post_id, 'JOBSITE_EMPLOYER_VACANCY', rec, deps);
      }
    }

    return res.json({
      ok: true,
      dryRun,
      employerPostId: postId,
      moderationStatus: 'PENDING_MODERATION',
      message: `Thank you! Vacancy ${postId} (${roleTitle} at ${companyName}) is queued for Samyak Placement Cell verification and 3rd-Saturday Drive line-up.`
    });
  });

  // 8. Authenticated Admin / Placement Cockpit & Employer Moderation + AI Harvester
  app.get('/api/v990/jobs/admin/workspace', async (req, res) => {
    const auth = isPlacementAdminViewerV990(req, deps);
    if (!auth.allowed) return denyPlacementAdminV990(res, auth, 'Placement & Jobsite Admin access restricted to authorized staff.');
    res.setHeader('Cache-Control', 'no-store');
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV990JobsTables(pool);

    return res.json({
      ok: true,
      version: STATE_V990.version,
      viewer: { email: auth.email, canModerate: Boolean(auth.canModerate) },
      companionSheetId: STATE_V990.companionSheetId,
      companionSheetUrl: STATE_V990.companionSheetUrl,
      auditFindings: seedV990.auditFindings,
      kpis: {
        activePublishedJobs: STATE_V990.jobsById.size,
        applicationsReceived: STATE_V990.applications.length,
        careerLeadsCaptured: STATE_V990.careerLeads.length,
        pendingEmployerPosts: STATE_V990.employerPosts.filter(x => x.moderation_status === 'PENDING_MODERATION').length,
        aiHarvestedExternalCount: STATE_V990.harvestedCount
      },
      externalFeedConnectors: seedV990.externalFeedConnectors || [],
      recentApplications: STATE_V990.applications.slice(0, 50),
      recentCareerLeads: STATE_V990.careerLeads.slice(0, 50),
      employerModerationQueue: STATE_V990.employerPosts.slice(0, 50)
    });
  });

  app.post('/api/v990/jobs/admin/moderate', async (req, res) => {
    const auth = isPlacementAdminViewerV990(req, deps);
    if (!auth.allowed || !auth.canModerate) return denyPlacementAdminV990(res, auth, 'Only CMD, Sub-Admins, or Placement Head can approve public job listings.');
    const body = req.body || {};
    const dryRun = isDryRunV990(req, body);
    const postId = cleanStr(body.employerPostId);
    const decision = cleanStr(body.decision || 'APPROVE').toUpperCase();
    const target = STATE_V990.employerPosts.find(p => p.employer_post_id === postId);
    if (!target && !dryRun) {
      return res.status(404).json({ ok: false, error: 'Employer vacancy submission not found.' });
    }

    if (dryRun) {
      return res.json({ ok: true, dryRun: true, employerPostId: postId || 'EMP-DRY-001', decision, publishedJobId: decision === 'APPROVE' ? 'SMYK-JOB-DRY' : null });
    }

    target.moderation_status = decision === 'APPROVE' ? 'APPROVED_PUBLISHED' : 'REJECTED';
    let publishedJobId = null;
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (decision === 'APPROVE') {
      const tr = classifyTrackFromTextV990(`${target.role_title} ${target.required_skills}`);
      publishedJobId = 'SMYK-EMP-' + postId.slice(-6);
      const card = {
        jobId: publishedJobId,
        title: target.role_title,
        company: target.company_name,
        city: target.city,
        area: target.city,
        state: 'India',
        trackId: tr.id,
        trackLabel: tr.label,
        jobType: 'Full-Time',
        workMode: 'On-Site',
        experience: 'Fresher / Trained Graduate',
        salaryBand: target.salary_band || tr.typicalSalary,
        openings: target.openings || 2,
        skills: (target.required_skills ? target.required_skills.split(',').map(s => s.trim()).filter(Boolean) : []).concat(tr.defaultSkills).slice(0, 5),
        recommendedCourses: tr.courses,
        nearestSamyakBranch: resolveNearestBranchForCityV990(target.city),
        sourceType: 'SAMYAK_CAMPUS_PARTNER',
        sourceBadge: 'Samyak Verified Employer',
        verifiedEmployer: true,
        postedIso: todayIsoV990(),
        applyEmail: 'placement@samyakinfotech.com',
        externalApplyUrl: '',
        summary: `${target.company_name} (${target.city}) is hiring ${target.openings || 2} ${target.role_title} candidate(s). Approved by Samyak Placement Cell.`
      };
      STATE_V990.jobsById.set(publishedJobId, card);
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_jobsite_listings_v990 (job_id, title, company, city, track_id, job_type, salary_band, openings, source_type, status, payload_json)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'ACTIVE_PUBLISHED',$10::jsonb)
           ON CONFLICT (job_id) DO UPDATE SET payload_json = EXCLUDED.payload_json`,
          [card.jobId, card.title, card.company, card.city, card.trackId, card.jobType, card.salaryBand, card.openings, card.sourceType, JSON.stringify(card)]
        ).catch(() => {});
      }
    }
    if (pool) {
      await pool.query(`UPDATE samyak_jobsite_employer_posts_v990 SET moderation_status = $1 WHERE employer_post_id = $2`, [target.moderation_status, postId]).catch(() => {});
    }
    return res.json({ ok: true, employerPostId: postId, moderationStatus: target.moderation_status, publishedJobId });
  });

  app.post('/api/v990/jobs/ai-harvest', async (req, res) => {
    const auth = isPlacementAdminViewerV990(req, deps);
    if (!auth.allowed) return denyPlacementAdminV990(res, auth, 'Admin authentication required to trigger external AI job harvesting.');
    const body = req.body || {};
    const dryRun = isDryRunV990(req, body);
    const pool = typeof getPool === 'function' ? getPool() : null;
    const out = await harvestExternalJobsAiV990(pool, { dryRun, query: body.query });
    return res.json(out);
  });
}

function buildPublicJobsSummaryV990() {
  return {
    active: true,
    version: STATE_V990.version,
    publicPath: '/jobs',
    subdomainHostRoutingReady: 'jobs.samyakinfotech.com,placements.samyakinfotech.com',
    companionSheetId: STATE_V990.companionSheetId,
    activeJobsCount: STATE_V990.jobsById.size,
    careerTracksCount: (seedV990.tracks || []).length,
    hallOfFameStories: (seedV990.hallOfFame || []).length,
    applyChannels: ['FORM', 'EMAIL_DIRECT', 'GMAIL_WEB'],
    leadCaptureFunnels: ['COURSE_SKILL_UPGRADE', 'SATURDAY_MEGA_DRIVE_PASS', 'WHATSAPP_JOB_ALERTS', 'EMPLOYER_VACANCY_INTAKE']
  };
}

module.exports = {
  isPlacementAdminViewerV990,
  publicRateLimitedV12149,
  PUBLIC_RATE_V12149,
  STATE_V990,
  ensureV990JobsTables,
  mountV990PreHostSubdomainRouter,
  mountV990Routes,
  buildPublicJobsSummaryV990
};
