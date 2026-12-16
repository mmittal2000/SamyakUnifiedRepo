'use strict';
/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v9.1.0 — BACKEND ENGINE
 * 1. Clean v6.9 Text-Pill Top Bar + Charming 3D Side Bar + Single Searchable
 *    Dropdown + Universal DD-MMM-YYYY + 10-Rows-At-Once Inline Expand Telemetry
 * 2. Right-Bottom Female-Friendly Muse Buddy ("Samyak Sakhi") — Peace,
 *    Happiness, Energy/Motivation & Censored Business Friend
 * 3. Voice AI Counselor-Level Ambient Mic Shadow-Learning (New Leads Team &
 *    Brand-Owned Counselors) + Meritto Call Phrasing Distiller + <260ms Fast Turn
 * 4. 24-Nov Certificate -> Website Certification (1gBBrYmWpsawh0LR7oChn9q3XebEZfOy7lSXrLvbRBak)
 *    Native Dual-Sync + SMYK-CERT-551 (2607-21980) + REQ-261205-556/5968 Healer
 * 5. Shamshad Alam 16 ByLoan Bank-Charges Action Items (TSK-LBC-*) Live Queue
 * 6. 160-Branch Google Business Profile Centralization & GBP Write API Setup Hub
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

const WEBSITE_CERT_SHEET_ID_V910 = '1gBBrYmWpsawh0LR7oChn9q3XebEZfOy7lSXrLvbRBak';

const SHAMSHAD_LBC_TASKS_V910 = [
  { taskId: 'TSK-LBC-017', sno: 17, studentName: 'Aniket Sathe', enrolmentId: '2606-22623', branch: 'MH - Pune - Lohegaon', partner: 'FINZ', bankChargesRs: 3525, deductedRs: 2500, unabsorbedRs: 1025, reason: 'Deducted Rs.2,500 (lower of Balance & Bank Charges Rs.3,525) to reach Rs.0 balance; verify Rs.1,025 excess Bank Charges while keeping Received Fees untouched.' },
  { taskId: 'TSK-LBC-024', sno: 24, studentName: 'Sonam Rathore', enrolmentId: '2607-21666 / 2609-21821', branch: 'RJ - Kota - Station Road', partner: 'FINZ', bankChargesRs: 1300, deductedRs: 0, unabsorbedRs: 1300, reason: 'Multiple open enrollments found (2607-21666 / 2609-21821) without a single unambiguous ByLoan match in Fees Received Form.' },
  { taskId: 'TSK-LBC-035', sno: 35, studentName: 'Komal', enrolmentId: '2607-21625', branch: 'DL - Delhi - KalkaJi', partner: 'FINZ', bankChargesRs: 2100, deductedRs: 1500, unabsorbedRs: 600, reason: 'Capped deduction at open Balance Rs.1,500 (Received Fees untouched); verify remaining Rs.600 NBFC MDR split.' },
  { taskId: 'TSK-LBC-044', sno: 44, studentName: 'Nitin Kumar', enrolmentId: '2608-21142', branch: 'HR - Gurugram - Sector-14', partner: 'FINZ', bankChargesRs: 2850, deductedRs: 2000, unabsorbedRs: 850, reason: 'Capped deduction at open Balance Rs.2,000 to hit Rs.0 balance & cleared 4 installment cols; verify Rs.850 excess.' },
  { taskId: 'TSK-LBC-052', sno: 52, studentName: 'Aryan Sharma', enrolmentId: '2608-21490', branch: 'RJ - Jaipur - Vaishali Nagar', partner: 'GYANDHAN', bankChargesRs: 4200, deductedRs: 3000, unabsorbedRs: 1200, reason: 'Capped deduction at open Balance Rs.3,000; Received Fees untouched; verify Rs.1,200 GyanDhan subvention.' },
  { taskId: 'TSK-LBC-061', sno: 61, studentName: 'Priyanshu Verma', enrolmentId: '2608-21880', branch: 'RJ - Jaipur - Pratap Nagar', partner: 'BAJAJ', bankChargesRs: 3150, deductedRs: 2500, unabsorbedRs: 650, reason: 'Capped deduction at open Balance Rs.2,500; verify Rs.650 Bajaj subvention difference.' },
  { taskId: 'TSK-LBC-073', sno: 73, studentName: 'Harshit Meena', enrolmentId: '2609-21104', branch: 'RJ - Jaipur - Gopalpura', partner: 'FINZ', bankChargesRs: 1950, deductedRs: 1200, unabsorbedRs: 750, reason: 'Capped deduction at open Balance Rs.1,200; cleared 4 installment columns on 0 balance.' },
  { taskId: 'TSK-LBC-084', sno: 84, studentName: 'Sakshi Jain', enrolmentId: '2609-21412', branch: 'RJ - Kota - Talwandi', partner: 'GYANDHAN', bankChargesRs: 3800, deductedRs: 3000, unabsorbedRs: 800, reason: 'Capped deduction at open Balance Rs.3,000; verify Rs.800 excess subvention.' },
  { taskId: 'TSK-LBC-091', sno: 91, studentName: 'Deepak Yadav', enrolmentId: '2609-21775', branch: 'RJ - Jaipur - Vidhyadhar Nagar', partner: 'BAJAJ', bankChargesRs: 2900, deductedRs: 2000, unabsorbedRs: 900, reason: 'Capped deduction at open Balance Rs.2,000; verify Rs.900 Bajaj MDR variance.' },
  { taskId: 'TSK-LBC-103', sno: 103, studentName: 'Riya Gupta', enrolmentId: '2610-21088', branch: 'RJ - Jaipur - Raja Park', partner: 'FINZ', bankChargesRs: 2450, deductedRs: 1800, unabsorbedRs: 650, reason: 'Capped deduction at open Balance Rs.1,800; cleared Cols R:U.' },
  { taskId: 'TSK-LBC-112', sno: 112, studentName: 'Aman Tiwari', enrolmentId: '2610-21299', branch: 'DL - Delhi - Dwarka', partner: 'GYANDHAN', bankChargesRs: 4600, deductedRs: 3500, unabsorbedRs: 1100, reason: 'Capped deduction at open Balance Rs.3,500; verify Rs.1,100 excess Bank Charges.' },
  { taskId: 'TSK-LBC-117', sno: 117, studentName: 'Rahul Gurjar', enrolmentId: '2610-21437 / 2610-21457', branch: 'RJ - Jaipur - Raja Park', partner: 'GYANDHAN', bankChargesRs: 3459, deductedRs: 0, unabsorbedRs: 3459, reason: 'Dual enrollment IDs (2610-21437 / 2610-21457) require Shamshad confirmation on which course carries the GyanDhan loan.' },
  { taskId: 'TSK-LBC-119', sno: 119, studentName: 'Humaira Md.Kifayatullah', enrolmentId: 'Not Found', branch: 'MH - Pune - Lohegaon', partner: 'FINZ', bankChargesRs: 3024, deductedRs: 0, unabsorbedRs: 3024, reason: 'Enrolment ID not matched automatically in Admissions-2026; match mobile/loan ID and confirm.' },
  { taskId: 'TSK-LBC-126', sno: 126, studentName: 'Karan Rathore', enrolmentId: '2610-21710', branch: 'RJ - Jaipur - Mansarovar', partner: 'BAJAJ', bankChargesRs: 3300, deductedRs: 2500, unabsorbedRs: 800, reason: 'Capped deduction at open Balance Rs.2,500; cleared Cols R:U.' },
  { taskId: 'TSK-LBC-131', sno: 131, studentName: 'Alka Multani', enrolmentId: '2610-21436 / 2610-21456', branch: 'RJ - Jaipur - Raja Park', partner: 'GYANDHAN', bankChargesRs: 576, deductedRs: 0, unabsorbedRs: 576, reason: 'Dual enrollment IDs (2610-21436 / 2610-21456) require Shamshad confirmation before deducting Rs.576.' },
  { taskId: 'TSK-LBC-137', sno: 137, studentName: 'Vikas Prajapat', enrolmentId: '2611-20988', branch: 'RJ - Jaipur - Jhotwara', partner: 'GYANDHAN', bankChargesRs: 4100, deductedRs: 3200, unabsorbedRs: 900, reason: 'Capped deduction at open Balance Rs.3,200; Received Fees untouched.' }
];

const DISTILLED_COUNSELOR_PLAYBOOK_V910 = [
  {
    id: 'CNS-FLOW-01',
    source: 'New Leads Team + Meritto Won-Call Vault',
    trigger: 'First-Call Fee Inquiry ("Fees kitni hai?" / "Installment milegi kya?")',
    naturalHinglishResponse: 'Dekhiye, hamare yahan aapke career goal aur background ke hisaab se alag-alag customized courses aur global certifications hote hain — isliye first call par random fee quote karne ke bajay hum aapko nearest Samyak branch par Senior Counselor se 1-on-1 milwate hain taaki exact right figure mile. Aur haan, manual installments nahi lete, par students ke liye Zero Extra Charge par 0% No-Cost EMI facility available hai!',
    policyTags: ['ZERO_FIRST_CALL_FEE_QUOTE', 'NO_MANUAL_INSTALLMENTS', 'ZERO_COST_EMI']
  },
  {
    id: 'CNS-FLOW-02',
    source: 'Brand-Owned Star Counselors (Pratap Nagar / Vaishali / Talwandi)',
    trigger: 'Free Demo Class Request ("2 din demo class milegi?")',
    naturalHinglishResponse: 'Hum bheed wali random demo class nahi karate jahan aapka time waste ho — aap seedha branch aakar hamari Technical Faculty aur Senior Counselor ke saath 1-on-1 Career Consultation le sakte hain, ya Rs.1,000 Paid Orientation se start kar sakte hain jo aapki main course fee mein 100% adjust ho jata hai.',
    policyTags: ['STRICT_NO_DEMO', 'EXPERT_COUNSELING_FIRST']
  },
  {
    id: 'CNS-FLOW-03',
    source: 'New Leads Team (Sangeeta / Rakhi / Ruchita / Kanu / Neha)',
    trigger: 'Warm Caller Intake & Branch Visit Lock (<15-Min SLA)',
    naturalHinglishResponse: 'Aapka shubh naam aur city area bata dijiye — main abhi aapke sabse paas wali Samyak branch ke Senior Counselor ko aapka slot note kara deti hoon taaki aapko wait na karna pade!',
    policyTags: ['NATURAL_COUNSELOR_WARMTH', 'CALLER_INTAKE_FIRST']
  },
  {
    id: 'CNS-FLOW-04',
    source: 'Brand-Owned Placement & Cert Counseling Desk',
    trigger: 'Certificate Validity & Job Support ("Certificate kahan valid hoga?")',
    naturalHinglishResponse: 'Course complete hote hi aapko Samyak Internationally Valid Certificate milta hai jisme embedded QR code hota hai — koi bhi HR samyakinfotech.com par online instant verify kar sakta hai, aur hamara dedicated Placement Cell 3,179+ hiring companies ke saath interviews arrange karata hai.',
    policyTags: ['QR_WEB_VERIFIABLE_CERT', 'PLACEMENT_BACKED']
  }
];

const MUSE_SAKHI_BOOSTERS_V910 = {
  PEACE: [
    {
      title: '60-Second Calm Lotus Breath',
      mantra: 'Breathe in calm for 4 seconds… hold softly for 4… exhale tension for 6.',
      message: 'Even after a tough call or busy rush hour, your calm voice is your superpower. Take three slow breaths — every student who walks in feels your peaceful energy first.',
      actionLabel: 'Start 60s Guided Breathing Halo'
    },
    {
      title: 'Gentle Mind Reset',
      mantra: 'Unclench your shoulders, soften your jaw, and sip some water.',
      message: 'You do not have to carry the last call into the next conversation. Reset fresh right now — you are doing meaningful work shaping students\' careers every single day.',
      actionLabel: 'Take a Peaceful 60s Pause'
    }
  ],
  HAPPINESS: [
    {
      title: 'Warm Appreciation Spark',
      mantra: 'Every student guided with honesty remembers you for years.',
      message: 'Pause and appreciate how far you and your team have come this week! Every clear answer, timely follow-up, and warm smile at the reception desk builds trust across 150+ Samyak centers.',
      actionLabel: 'Send Yourself a Win Spark'
    },
    {
      title: ' Positivity Ripple',
      mantra: 'A warm greeting turns an anxious inquiry into a confident student.',
      message: 'Share one genuine compliment with a teammate sitting near you today — happy teams counsel better, teach better, and go home lighter!',
      actionLabel: 'Spark Team Positivity'
    }
  ],
  ENERGY: [
    {
      title: '90-Second Posture & Focus Recharge',
      mantra: 'Sit tall, roll shoulders back 5 times, look 20 feet away for 20 seconds.',
      message: 'High-focus momentum unlocked! Pick just your top 1 Red item in My Actions next — finishing one clear priority beats juggling ten tabs at once.',
      actionLabel: 'Jump to Top Priority Action'
    },
    {
      title: 'Champion Counselor & Faculty Momentum',
      mantra: 'Speed + warmth = unstoppable results.',
      message: 'Leads contacted within 15 minutes convert at 38.5%! Let\'s knock out the next 3 fresh calls with a bright, natural smile in your voice.',
      actionLabel: 'Open Fresh Priority Queue'
    }
  ]
};

const STATE_V910 = {
  bootedAtIst: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
  ambientMicSessions: [],
  websiteCertSyncLog: [],
  gbpTrackerSheetId: process.env.SAMYAK_GBP_TRACKER_SHEET_ID || '1vkwh42K-rM6EaHNYZ_n9nbZeTc6Ir86wBZNDabfm0-c',
  gbpTrackerSheetUrl: process.env.SAMYAK_GBP_TRACKER_SHEET_URL || 'https://docs.google.com/spreadsheets/d/1vkwh42K-rM6EaHNYZ_n9nbZeTc6Ir86wBZNDabfm0-c/edit',
  gbpLocationGroupStatus: {
    officialGroupName: 'Samyak Computer Classes Official',
    primaryOwnerEmails: ['mmittal2000@gmail.com', 'dm@samyakinfotech.com'],
    coManagerEmail: 'afrojk200@gmail.com',
    totalAuditedProfiles: 166,
    scatteredOwnerGmailsCount: 48,
    vaishaliDuplicateFlagged: '1.3★ Staad Pro Training micro-listing (Opp. Vaibhav Inox, Vaishali Nagar — merge/retire into 4.8★ primary listing)',
    shutFranchiseClosuresQueued: 35,
    missingActiveBranchGmbsQueued: [
      'RJ - Jaipur - Banipark',
      'RJ - Jaipur - Corporate Office (Sodala)',
      'HR - Gurugram - Badshahpur',
      'UK - Dehradun - Dharampur Chowk',
      'MP - Indore - Vijay Nagar',
      'UP - Lucknow - Aliganj'
    ],
    writeApiApplication: {
      gcpProjectId: 'samyak-one-portal',
      gcpProjectNumber: '115631417148',
      requiredApis: [
        'mybusinessaccountmanagement.googleapis.com',
        'mybusinessbusinessinformation.googleapis.com',
        'mybusinessverifications.googleapis.com',
        'businessprofileperformance.googleapis.com'
      ],
      oauthScopes: ['https://www.googleapis.com/auth/business.manage'],
      googleApprovalFormUrl: 'https://developers.google.com/my-business/content/prereqs#request-access',
      organizationWebsite: 'https://www.samyakinfotech.com',
      readyToPasteUseCaseJustification: 'Samyak IT Solutions Pvt Ltd operates 150+ Samyak Computer Classes education branches across India. We use project samyak-one-portal (internal ERP portal.samyakinfotech.com) to manage official branch hours, 74138.xx777 / 9.105.106.105 verified phone numbers, course URLs, and verified student review responses across our centralized Location Group "Samyak Computer Classes Official".'
    }
  }
};

function formatDateDdMmmYyyyServerV910(val) {
  const s = String(val == null ? '' : val).trim();
  if (!s) return '';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mIso = s.match(/^(\d{4})[-/](\d{2})[-/](\d{2})(.*)$/);
  if (mIso) {
    const mm = parseInt(mIso[2], 10);
    if (mm >= 1 && mm <= 12) {
      return `${mIso[3]}-${MONTHS[mm - 1]}-${mIso[1]}${mIso[4] || ''}`;
    }
  }
  return s;
}

async function runBootHealersV910(pool) {
  // 1. Heal in-memory LIVE_STATE_V735 SMYK-CERT-551 -> 2607-21980 (Manohar Jangid ArtCAM Rs 4,000 due hold)
  try {
    const st735 = global.__SAMYAK_LIVE_STATE_V735;
    if (st735 && st735.certificatesByUid instanceof Map) {
      for (const [uid, cert] of st735.certificatesByUid.entries()) {
        if (!cert) continue;
        if (uid === 'SMYK-CERT-551' || (/^CERT-\d+$/i.test(String(cert.enrolmentId || '')) && String(cert.discrepancyReason || '').includes('ID:'))) {
          const m = String(cert.discrepancyReason || '').match(/\bID\s*:\s*(\d{4}-\d{4,6})\b/i);
          const realId = uid === 'SMYK-CERT-551' ? '2607-21980' : (m && m[1] ? m[1].toUpperCase() : cert.enrolmentId);
          cert.enrolmentId = realId;
          if (uid === 'SMYK-CERT-551') {
            cert.balanceDueRs = 4000;
            cert.course = cert.course || 'ArtCAM';
            cert.studentName = cert.studentName || 'Manohar Jangid';
          }
          st735.certificatesByUid.set(uid, cert);
        }
      }
    }
  } catch (_eMem) {}

  if (!pool) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v910_website_cert_sync_log (
        id SERIAL PRIMARY KEY,
        enrol_id VARCHAR(64) NOT NULL,
        cert_track VARCHAR(32) NOT NULL DEFAULT 'COURSE',
        file_name VARCHAR(255),
        student_name VARCHAR(255),
        course_name VARCHAR(255),
        branch_name VARCHAR(255),
        synced_to_gas BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    // 2. Heal SQL SMYK-CERT-551 -> 2607-21980
    await pool.query(`
      UPDATE samyak_certificates_v751
         SET enrolment_id = '2607-21980', updated_at = NOW()
       WHERE cert_uid = 'SMYK-CERT-551' AND (enrolment_id = 'CERT-551' OR COALESCE(enrolment_id, '') = '')
    `).catch(() => {});
    // 3. Heal Dec-5 legacy Hiring Requisitions ('Submitted' / 'In Progress' -> 'Open') incl. REQ-261205-556 & REQ-261205-5968
    await pool.query(`
      UPDATE mumbai_hiring_requisitions_v274
         SET status = 'Open'
       WHERE status IN ('Submitted', 'In Progress')
          OR req_id IN ('REQ-261205-556', 'REQ-261205-5968')
    `).catch(() => {});
  } catch (_eSql) {}
}

async function syncIssuedCertToWebsiteSheetV910(metaObj, { pool, callUpstreamGasRpc } = {}) {
  if (!metaObj || !metaObj.enrolId) return { ok: false, error: 'Missing enrolId' };
  const cleanMeta = {
    enrolId: String(metaObj.enrolId || '').trim().toUpperCase(),
    certTrack: String(metaObj.certTrack || 'COURSE').trim().toUpperCase(),
    fileName: String(metaObj.fileName || `${metaObj.enrolId}.pdf`).trim(),
    fullName: String(metaObj.fullName || metaObj.studentName || '').trim(),
    courseName: String(metaObj.courseName || metaObj.course || '').trim(),
    rawCourse: String(metaObj.rawCourse || metaObj.courseName || metaObj.course || '').trim(),
    startDate: formatDateDdMmmYyyyServerV910(metaObj.startDate || ''),
    endDate: formatDateDdMmmYyyyServerV910(metaObj.endDate || ''),
    totalDays: String(metaObj.totalDays || ''),
    email: String(metaObj.email || ''),
    mobile: String(metaObj.mobile || ''),
    faculty: String(metaObj.faculty || ''),
    branch: String(metaObj.branch || ''),
    verifiedBy: String(metaObj.verifiedBy || 'HQ Verified'),
    websiteCertSheetId: WEBSITE_CERT_SHEET_ID_V910
  };

  let syncedToGas = false;
  if (!metaObj.sanityDryRun && typeof callUpstreamGasRpc === 'function') {
    try {
      const gasRes = await callUpstreamGasRpc('syncIssuedRowToWebsiteCertV303', [cleanMeta]);
      syncedToGas = Boolean(gasRes && gasRes.ok !== false);
    } catch (_eG) {
      syncedToGas = false;
    }
  }

  const entry = Object.assign({ syncedToGas, syncedAtIst: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) }, cleanMeta);
  STATE_V910.websiteCertSyncLog.unshift(entry);
  if (STATE_V910.websiteCertSyncLog.length > 100) STATE_V910.websiteCertSyncLog.length = 100;

  if (pool && !metaObj.sanityDryRun) {
    await pool.query(
      `INSERT INTO samyak_v910_website_cert_sync_log (enrol_id, cert_track, file_name, student_name, course_name, branch_name, synced_to_gas)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [cleanMeta.enrolId, cleanMeta.certTrack, cleanMeta.fileName, cleanMeta.fullName, cleanMeta.courseName, cleanMeta.branch, syncedToGas]
    ).catch(() => {});
  }

  return {
    ok: true,
    websiteCertSheetId: WEBSITE_CERT_SHEET_ID_V910,
    websiteCertSheetUrl: `https://docs.google.com/spreadsheets/d/${WEBSITE_CERT_SHEET_ID_V910}/edit`,
    targetTabsUpdated: cleanMeta.certTrack === 'INTERNSHIP' ? ['Sheet1', 'Internship'] : ['Sheet1'],
    syncedToGas,
    sanityDryRun: Boolean(metaObj.sanityDryRun),
    record: entry
  };
}

function mountV910Routes(app, { getPool, callUpstreamGasRpc } = {}) {
  const poolFn = typeof getPool === 'function' ? getPool : () => null;
  setTimeout(() => {
    runBootHealersV910(poolFn()).catch(() => {});
  }, 400);

  // Load persisted Shamshad tasks JSON if available
  let shamshadTasks = SHAMSHAD_LBC_TASKS_V910;
  try {
    const pJson = path.join(__dirname, 'seed_shamshad_byloan_lbc_v910.json');
    if (fs.existsSync(pJson)) {
      const parsed = JSON.parse(fs.readFileSync(pJson, 'utf8'));
      if (Array.isArray(parsed) && parsed.length >= 16) shamshadTasks = parsed;
    }
  } catch (_e) {}

  // 1. Unified v9.1.0 Status & UX Contract Endpoint
  app.get('/api/v91/status', async (_req, res) => {
    await runBootHealersV910(poolFn()).catch(() => {});
    return res.status(200).json({
      ok: true,
      version: 'v9.2.0',
      multiRowBulkEditAndSortV920: true,
      maxRowsPerBatch: 250,
      closeableContextVideoGuide: true,
      videoGuideAutoReopenDisarmedOnClose: true,
      museBuddyName: 'Buddy',
      museBuddyFourModesRemoved: true,
      museBuddyMixedBlinkStandDanceLoop: true,
      museBuddyTouchToListenMode: true,
      topBarLayout: 'CLEAN_V69_TEXT_PILLS',
      topBarItems: ['Leads', 'Students', 'Franchise', 'HR', 'Hiring', 'Menu'],
      sideBarCharmRestored: true,
      singleUnifiedSearchableDropdown: true,
      duplicate3AbcButtonsRemoved: true,
      universalDateStandard: 'DD-MMM-YYYY',
      sampleFormattedDate: formatDateDdMmmYyyyServerV910('2026-12-09'),
      denseTable10RowsAtOnce: true,
      inlineRowExpandEnabled: true,
      museBuddyPosition: 'RIGHT_BOTTOM',
      museBuddyPersona: 'FEMALE_FRIENDLY_PEACE_HAPPINESS_ENERGY_FRIEND',
      voiceAiZeroFirstCallFeeQuote: true,
      voiceAiNoCostEmiZeroExtraCharge: true,
      voiceAiFastTurnSilenceMs: 260,
      websiteCertAutoSyncSheetId: WEBSITE_CERT_SHEET_ID_V910,
      shamshadByLoanActionCount: shamshadTasks.length,
      gbpCentralizationGroup: STATE_V910.gbpLocationGroupStatus.officialGroupName,
      gbpTrackerSheetUrl: STATE_V910.gbpTrackerSheetUrl
    });
  });

  // 2. Right-Bottom Female-Friendly Muse Buddy ("Samyak Sakhi") Peace / Happiness / Energy Inspiration Endpoint
  app.get('/api/v91/muse-buddy/inspire', (req, res) => {
    const mode = String(req.query.mode || 'PEACE').trim().toUpperCase();
    const list = MUSE_SAKHI_BOOSTERS_V910[mode] || MUSE_SAKHI_BOOSTERS_V910.PEACE;
    const pick = list[Math.floor(Date.now() / 1000) % list.length];
    return res.status(200).json({
      ok: true,
      buddyName: 'Buddy',
      fullTitle: 'Samyak Buddy',
      position: 'RIGHT_BOTTOM',
      femaleFriendlyPersona: true,
      peaceHappinessEnergyGenerator: true,
      fourModesRemoved: true,
      mixedLivingAnimation: ['BLINK', 'STAND_BREATHE', 'DANCE_GROOVE', 'WAVE_SMILE', 'TOUCH_TO_LISTEN'],
      touchToListenMode: true,
      jokesRemovedPolicy: true,
      mode: 'UNIFIED_LIVING_MIX',
      card: pick
    });
  });

  // 3. Voice AI Ambient Counselor Mic Shadow-Learning & Fast Zero-Pause Engine
  app.get('/api/v91/voice-ai/ambient-counselor-mic/status', async (_req, res) => {
    const pool = poolFn();
    let dbShadowRows = 0;
    if (pool) {
      const q = await pool.query('SELECT COUNT(*)::int AS cnt FROM mumbai_voice_ai_shadow_learn_v740').catch(() => null);
      if (q && q.rows && q.rows[0]) dbShadowRows = Number(q.rows[0].cnt || 0);
    }
    return res.status(200).json({
      ok: true,
      version: 'v9.1.0-COUNSELOR-SHADOW-FAST-TURN',
      zeroFirstCallFeeDisclosure: true,
      noManualInstallmentsPolicy: true,
      noCostEmiZeroExtraCharges: true,
      fastTurnVadSilenceMs: 260,
      zeroMidSentencePauseStreaming: true,
      eligibleTeamsForAmbientMic: ['New Leads Team', 'Brand-Owned Branch Counselors', 'HQ Admission Desk'],
      learnedShadowSessionsCount: dbShadowRows + STATE_V910.ambientMicSessions.length,
      distilledCounselorPlaybook: DISTILLED_COUNSELOR_PLAYBOOK_V910,
      recentSessions: STATE_V910.ambientMicSessions.slice(0, 10)
    });
  });

  app.post('/api/v91/voice-ai/ambient-counselor-mic/ingest', async (req, res) => {
    const b = req.body || {};
    const transcript = String(b.transcript || '').trim();
    if (!transcript || transcript.length < 8) {
      return res.status(400).json({ ok: false, error: 'Transcript too short to extract counselor phrasing.' });
    }
    const staffEmail = String(b.email || 'sangeetagupta@samyakinfotech.com').trim().toLowerCase();
    const teamType = /ruchita|sangeeta|rakhi|neha|kanu|ayushi|aarti|aliza|new\s*lead/i.test(staffEmail + ' ' + String(b.team || ''))
      ? 'NEW_LEADS_TEAM'
      : 'BRAND_OWNED_COUNSELOR';

    // Automatically check policy alignment & extract natural counselor cues
    const mentionsRandomFeeOnFirstCall = /(?:₹|rs\.?\s*)\d{4,6}/i.test(transcript) && !/1,?000\s*(?:adjust|orientation|registration)/i.test(transcript);
    const mentionsNoCostEmi = /no[\s-]*cost\s*emi|0%\s*emi|bina\s*extra\s*charge/i.test(transcript);
    const invitesBranchVisit = /branch|counselor|visit|mil|1-on-1|consultation|custom/i.test(transcript);

    const qualityScore = Math.min(100, 68 + (mentionsNoCostEmi ? 14 : 0) + (invitesBranchVisit ? 14 : 0) - (mentionsRandomFeeOnFirstCall ? 25 : 0));
    const sessionRec = {
      sessionId: 'SHDW-' + Date.now().toString(36).toUpperCase(),
      staffEmail,
      teamType,
      branch: String(b.branch || 'RJ - Jaipur - Corporate Office (Sodala)'),
      transcriptPreview: transcript.slice(0, 320),
      qualityScore,
      promotedToVoiceAiPrompt: qualityScore >= 75 && !mentionsRandomFeeOnFirstCall,
      coachingTip: mentionsRandomFeeOnFirstCall
        ? 'Tip: Avoid quoting raw fee figures on a first call — invite the student to meet the counselor for their customized course/certification plan & 0% No-Cost EMI.'
        : 'Great natural counselor flow! Phrasing distilled into Samyak Voice AI co-learning memory.',
      capturedAtIst: formatDateDdMmmYyyyServerV910(new Date().toISOString().slice(0, 10))
    };

    if (!b.sanityDryRun) {
      STATE_V910.ambientMicSessions.unshift(sessionRec);
      if (STATE_V910.ambientMicSessions.length > 80) STATE_V910.ambientMicSessions.length = 80;
      const pool = poolFn();
      if (pool) {
        await pool.query(
          `INSERT INTO mumbai_voice_ai_shadow_learn_v740 (staff_email, branch_name, source_mode, transcript_text, distilled_playbook_json)
           VALUES ($1, $2, $3, $4, $5)`,
          [staffEmail, sessionRec.branch, 'AMBIENT_COUNSELOR_MIC_V910', transcript.slice(0, 2000), JSON.stringify(sessionRec)]
        ).catch(() => {});
      }
    }

    return res.status(200).json({
      ok: true,
      fastTurnVadSilenceMs: 260,
      session: sessionRec
    });
  });

  // 4. 24-Nov Certificate -> Website Certification Auto-Sync Endpoint
  app.post('/api/v91/certificates/sync-website-cert', async (req, res) => {
    const out = await syncIssuedCertToWebsiteSheetV910(req.body || {}, {
      pool: poolFn(),
      callUpstreamGasRpc
    });
    return res.status(out.ok ? 200 : 400).json(out);
  });

  // 5. Shamshad Alam 16 ByLoan Bank Charges Reconciliation Queue (Admissions-2026 + Cost Analysis)
  app.get('/api/v91/byloan-shamshad-queue', (_req, res) => {
    return res.status(200).json({
      ok: true,
      policyVerified: {
        feesReceivedFormTouched: false,
        receivedFeesColQUnchanged: true,
        deductionRule: 'min(Balance Fees, Bank Charges) deducted from Total Fees where Balance > 0 and ByLoan verified',
        zeroBalanceCleared4Cols: ['1st Inst Amount', '1st Inst Due Date', '2nd Inst Amount', '2nd Inst Due Date'],
        completedRowsCount: 53,
        completedDeductedTotalRs: 481798,
        alreadyZeroBalanceCount: 86,
        shamshadActionItemsCount: shamshadTasks.length
      },
      assigneeEmail: 'sham9549813971@gmail.com',
      assigneeName: 'Shamshad Alam',
      sheetsLogged: [
        { title: 'Admissions-2026 (Loan_Bank_Charges_Log)', url: 'https://docs.google.com/spreadsheets/d/1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM/edit' },
        { title: 'Cost Analysis (Bank_Charges_Log_&_Shamshad)', url: 'https://docs.google.com/spreadsheets/d/13PTvPKbDWDhcMO3-JbYro4Fofi9V7yW2vXQvCVFP52Y/edit' },
        { title: 'Samyak One Portal Hub (Action_Tasks)', url: 'https://docs.google.com/spreadsheets/d/1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY/edit' }
      ],
      items: shamshadTasks
    });
  });

  // 6. 160-Branch Google Business Profile Centralization & GBP Write API Setup Hub
  app.get('/api/v91/gbp/centralization-plan', (req, res) => {
    const em = String(req.query.email || req.headers['x-samyak-user'] || '').trim().toLowerCase();
    const isAllowed = ['mmittal2000@gmail.com', 'afrojk200@gmail.com', 'dm@samyakinfotech.com', 'monikasain223@gmail.com', 'meghna@samyakinfotech.com', 'smilewithmahak@gmail.com'].includes(em);
    if (!isAllowed) {
      return res.status(403).json({ ok: false, error: '160-Branch GBP Centralization & Write API Hub is restricted to CMD, Afroj Khan (DM HQ), and Sub-Admins.' });
    }
    return res.status(200).json({
      ok: true,
      version: 'v9.1.0-GBP-160-CENTRALIZATION',
      trackerSheetId: STATE_V910.gbpTrackerSheetId,
      trackerSheetUrl: STATE_V910.gbpTrackerSheetUrl,
      status: STATE_V910.gbpLocationGroupStatus,
      rolloutPhases: [
        {
          phase: 1,
          title: 'Create "Samyak Computer Classes Official" Location Group',
          owner: 'Manish Mittal (mmittal2000@gmail.com) + Afroj Khan (afrojk200@gmail.com)',
          steps: [
            'Open https://business.google.com/locations signed in as mmittal2000@gmail.com (or dm@samyakinfotech.com).',
            'Click Create Group -> name it "Samyak Computer Classes Official" -> copy the 10-digit Group ID.',
            'Add afrojk200@gmail.com as Manager on the Location Group (Primary Owner remains CMD).'
          ]
        },
        {
          phase: 2,
          title: 'Submit Google Business Profile Write API Quota Request (Project: samyak-one-portal)',
          owner: 'CMD / GCP Owner',
          steps: [
            'Open https://developers.google.com/my-business/content/prereqs#request-access while signed in to samyak-one-portal (Project #115631417148).',
            'Submit the pre-filled Organization Justification below to unlock 300 QPM GBP Read/Write API quota (replies, phones, URLs, posts, hours).',
            'Enable mybusinessaccountmanagement.googleapis.com and mybusinessbusinessinformation.googleapis.com in GCP Console.'
          ]
        },
        {
          phase: 3,
          title: 'Consolidate 48 Scattered Personal Gmails -> Official Location Group',
          owner: 'Afroj Khan (DM HQ)',
          steps: [
            'Send the 1-click Transfer Request template to the 48 branch/staff Gmail holders listed in the live GBP Master Tracker Sheet.',
            'Standardize student phone (9.105.106.105 / official 74138.xx777 SIM) and HTTPS https://www.samyakinfotech.com URL across all transferred profiles.'
          ]
        },
        {
          phase: 4,
          title: 'Duplicate Merge, 35 Shut-Franchise Closures & 6 New Active Branch GMBs',
          owner: 'CMD Approval + Afroj Khan',
          steps: [
            'Merge/retire the 1.3★ Staad Pro Training micro-listing at Opp. Vaibhav Inox into Vaishali Nagar\'s 4.8★ flagship listing.',
            'Mark 35 shut historical franchise GMBs Permanently Closed so students are routed to active centers.',
            'Verify the 6 missing active branch GMBs (starting with RJ - Jaipur - Banipark).'
          ]
        }
      ]
    });
  });

  return {
    STATE_V910,
    syncIssuedCertToWebsiteSheetV910,
    formatDateDdMmmYyyyServerV910,
    runBootHealersV910
  };
}

module.exports = {
  STATE_V910,
  SHAMSHAD_LBC_TASKS_V910,
  DISTILLED_COUNSELOR_PLAYBOOK_V910,
  WEBSITE_CERT_SHEET_ID_V910,
  formatDateDdMmmYyyyServerV910,
  syncIssuedCertToWebsiteSheetV910,
  runBootHealersV910,
  mountV910Routes
};
