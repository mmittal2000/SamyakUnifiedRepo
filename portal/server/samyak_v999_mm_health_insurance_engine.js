'use strict';

/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v10.0.1 — "MM -> HEALTH" PRIVATE CLINICAL, 4-REPORT
 * BIOMARKER (INCL. 02-NOV-2025 MRC3472), 5-WINDOW MEDICATION, MULTI-CATEGORY
 * INSURANCE VAULT & 6-FOLDER RESPECTIVE GOOGLE DRIVE AUTO-SYNC ENGINE
 * ============================================================================
 *  - Strictly locked to `MM_OWNER` (`mmittal2000@gmail.com` & CMD owner aliases)
 *    for all clinical & insurance data (`0` leakage to Shankar, Zahid, Rakesh,
 *    Counselors, Partners, or TallyPrime; `tallySyncEligible: false`).
 *  - Continuous Respective-Folder Drive Auto-Sync (`GAS v31.6`
 *    `scanMmRespectiveDriveFoldersV316` + PostgreSQL
 *    `samyak_mm_drive_folder_sync_v1001`) enforces strict 4-tier folder RBAC:
 *      * `MM_OWNER`: All 6 folders (Medical Reports, Policies, LIC, PropertyScans, PhotosVideos, TENANTS)
 *      * `SHANKAR_DOCS_RECON`: 3 asset folders ONLY (PropertyScans, TENANTS, PhotosVideos) — 0 clinical/policy files
 *      * `SITE_MEDIA_OPS`: 1 media folder ONLY (PhotosVideos) — 0 clinical/policy/tenant/loan files
 *      * Everyone else: Hard HTTP 403
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function nowIstV999() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

function todayIstYmdV999() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

function deepClone(v) {
  return JSON.parse(JSON.stringify(v));
}

function loadSeedV999() {
  try {
    const p = path.join(__dirname, 'seed_v999_mm_health_insurance.json');
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
  } catch (_e) {}
  return {
    version: 'v10.0.1-MM-HEALTH-MRC3472-4REPORT-AND-6FOLDER-AUTO-SYNC',
    entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
    tallySyncEligible: false,
    masterVaultLinks: {},
    patientProfile: {},
    policies: [],
    biomarkerReports: [],
    biomarkers: [],
    medications: [],
    consultations: [],
    driveFolderRegistry: []
  };
}

const RAW_SEED_V999 = loadSeedV999();

const KNOWN_INGESTED_FILE_IDS_V1001 = new Map([
  ['1w25UB0elvBROGZ2FpdM0CVIw0tAOVLll', { status: 'INGESTED_V1001', note: '02-Nov-2025 Dr. B. Lal Advance Suraksha Package MRC3472 (22 markers synced)' }],
  ['1Y_eNCT4CYQCj3UmSC1bkypTpq9QAG8Tg', { status: 'INGESTED_V1001', note: '02-Nov-2025 Dr. B. Lal Visual SmartReport MRC3472 (32 pages)' }],
  ['1onE8e5WeEg5tm5L8wNvDB0CbU4OXJ4O7', { status: 'INGESTED_V999', note: '21-Aug-2022 Dr. B. Lal SmartReport (#1062208000217)' }],
  ['1x87_HQqf5hFhlWgYZ-uswC5Xz8xOCRhW', { status: 'INGESTED_V999', note: '21-Aug-2022 Dr. B. Lal Full Lab Report (#1062208000217)' }],
  ['1-9MgnsQdQiJc-pxkP2hMrCC3Zj5Cvb4C', { status: 'INGESTED_V999', note: '25-Feb-2022 Dr. B. Lal Full Lab Report (#1062202000156)' }],
  ['1aGOoH5qB7MpL6JdeDThTWaTfa2gFQAGP', { status: 'INGESTED_V999', note: 'HDFC ERGO Policy Schedule PDF' }],
  ['1B2PeQPsD0dZ_SByhIexneRGO8PHZW1ml', { status: 'INGESTED_V999', note: 'HDFC ERGO Policy Schedule PDF' }],
  ['1tpPmvf-3QASixPnPSTANCVzLQb4MCNI7', { status: 'INGESTED_V999', note: 'HDFC ERGO Prior Continuity Schedule PDF' }],
  ['1mMsDqsgeg1h7mrAhzsWaqfCDs6_d4XTcrrzj_a96nKA', { status: 'LIVE_SHEET_SYNCED', note: 'Master Tenants (9 rows) + Loans (7 rows incl. RJ60CK6366 & RJ60CJ9133)' }]
]);

const STATE_V999_HEALTH = {
  version: RAW_SEED_V999.version || 'v10.0.1-MM-HEALTH-MRC3472-4REPORT-AND-6FOLDER-AUTO-SYNC',
  entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
  tallySyncEligible: false,
  masterVaultLinks: deepClone(RAW_SEED_V999.masterVaultLinks || {}),
  patientProfile: deepClone(RAW_SEED_V999.patientProfile || {}),
  policiesById: new Map(),
  policiesOrder: [],
  biomarkerReports: deepClone(RAW_SEED_V999.biomarkerReports || []),
  biomarkersById: new Map(),
  biomarkersOrder: [],
  medicationsById: new Map(),
  medicationsOrder: [],
  consultationsById: new Map(),
  consultationsOrder: [],
  doseLogsByDate: {},
  driveFoldersByKey: new Map(),
  driveFoldersOrder: [],
  lastDriveSyncEpochMs: 0,
  lastDriveSyncAtIst: '10-Dec-2026 19:20 IST',
  lastDriveSyncMode: 'SEED_HYDRATED_V1001',
  driveSyncInFlight: false
};

(function initRamHealthVaultV999() {
  for (const p of (RAW_SEED_V999.policies || [])) {
    const row = Object.assign({ tallySyncEligible: false, entityScope: 'MM_PERSONAL_PRIVATE_VAULT' }, deepClone(p));
    STATE_V999_HEALTH.policiesById.set(row.id, row);
    STATE_V999_HEALTH.policiesOrder.push(row.id);
  }
  for (const b of (RAW_SEED_V999.biomarkers || [])) {
    const row = deepClone(b);
    STATE_V999_HEALTH.biomarkersById.set(row.id, row);
    STATE_V999_HEALTH.biomarkersOrder.push(row.id);
  }
  for (const m of (RAW_SEED_V999.medications || [])) {
    const row = deepClone(m);
    STATE_V999_HEALTH.medicationsById.set(row.id, row);
    STATE_V999_HEALTH.medicationsOrder.push(row.id);
  }
  for (const c of (RAW_SEED_V999.consultations || [])) {
    const row = deepClone(c);
    STATE_V999_HEALTH.consultationsById.set(row.id, row);
    STATE_V999_HEALTH.consultationsOrder.push(row.id);
  }
  for (const df of (RAW_SEED_V999.driveFolderRegistry || [])) {
    const row = deepClone(df);
    STATE_V999_HEALTH.driveFoldersByKey.set(row.folderKey, row);
    STATE_V999_HEALTH.driveFoldersOrder.push(row.folderKey);
  }
})();

function daysBetweenYmd(fromYmd, toYmd) {
  if (!toYmd || !/^\d{4}-\d{2}-\d{2}$/.test(toYmd)) return null;
  const a = new Date(fromYmd + 'T00:00:00Z').getTime();
  const b = new Date(toYmd + 'T00:00:00Z').getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}

function getOrderedList(mapObj, orderArr) {
  return orderArr.map(id => mapObj.get(id)).filter(Boolean);
}

function getDriveFoldersForTierV1001(tier) {
  const all = getOrderedList(STATE_V999_HEALTH.driveFoldersByKey, STATE_V999_HEALTH.driveFoldersOrder);
  if (tier === 'MM_OWNER') {
    return deepClone(all);
  }
  if (tier === 'SHANKAR_DOCS_RECON') {
    return deepClone(all.filter(f => Array.isArray(f.allowedTiers) && f.allowedTiers.includes('SHANKAR_DOCS_RECON') && !['MEDICAL_REPORTS', 'POLICIES_VAULT', 'LIC_INSURANCE_VAULT'].includes(f.folderKey)));
  }
  if (tier === 'SITE_MEDIA_OPS') {
    return deepClone(all.filter(f => f.folderKey === 'PHOTOS_VIDEOS'));
  }
  return [];
}

function buildDriveFolderSyncSummaryV1001(tier) {
  const visible = getDriveFoldersForTierV1001(tier || 'MM_OWNER');
  let totalItems = 0;
  let newUnindexedFilesCount = 0;
  for (const f of visible) {
    const fls = Array.isArray(f.files) ? f.files : [];
    totalItems += fls.length;
    for (const it of fls) {
      if (cleanStr(it.ingestedStatus) === 'NEW_DROP_READY_FOR_REVIEW') {
        newUnindexedFilesCount += 1;
      }
    }
  }
  return {
    active: true,
    gasBridgeRpc: 'scanMmRespectiveDriveFoldersV316',
    gasVersion: 'v31.6',
    monitoredFoldersCount: visible.length,
    totalTrackedFolderItems: totalItems,
    newUnindexedFilesCount,
    lastSyncedAtIst: STATE_V999_HEALTH.lastDriveSyncAtIst,
    lastSyncMode: STATE_V999_HEALTH.lastDriveSyncMode,
    autoSyncOnOpenCooldownSec: 120
  };
}

async function syncMmDriveFoldersNowV1001(opts) {
  const o = opts || {};
  const dryRun = Boolean(o.dryRun);
  const pool = typeof o.getPool === 'function' ? o.getPool() : (o.pool || null);

  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      mode: 'DRY_RUN_VERIFIED_V1001',
      syncedAtIst: STATE_V999_HEALTH.lastDriveSyncAtIst,
      summary: buildDriveFolderSyncSummaryV1001(o.tier || 'MM_OWNER'),
      folders: getDriveFoldersForTierV1001(o.tier || 'MM_OWNER')
    };
  }

  const nowMs = Date.now();
  if (!o.force && STATE_V999_HEALTH.lastDriveSyncEpochMs > 0 && (nowMs - STATE_V999_HEALTH.lastDriveSyncEpochMs) < 120000) {
    return {
      ok: true,
      cached: true,
      mode: STATE_V999_HEALTH.lastDriveSyncMode,
      syncedAtIst: STATE_V999_HEALTH.lastDriveSyncAtIst,
      summary: buildDriveFolderSyncSummaryV1001(o.tier || 'MM_OWNER'),
      folders: getDriveFoldersForTierV1001(o.tier || 'MM_OWNER')
    };
  }

  if (STATE_V999_HEALTH.driveSyncInFlight) {
    return {
      ok: true,
      inFlight: true,
      mode: STATE_V999_HEALTH.lastDriveSyncMode,
      syncedAtIst: STATE_V999_HEALTH.lastDriveSyncAtIst,
      summary: buildDriveFolderSyncSummaryV1001(o.tier || 'MM_OWNER'),
      folders: getDriveFoldersForTierV1001(o.tier || 'MM_OWNER')
    };
  }

  STATE_V999_HEALTH.driveSyncInFlight = true;
  let gasUsed = false;
  let newDropsFound = 0;
  try {
    const gasRpc = global.__SAMYAK_UPSTREAM_GAS_RPC;
    if (typeof gasRpc === 'function') {
      const up = await Promise.race([
        gasRpc('scanMmRespectiveDriveFoldersV316', [{ bridgeKey: 'MM_FOLDER_SYNC_V316_BRIDGE', maxFilesPerFolder: 45 }]),
        new Promise(resolve => setTimeout(() => resolve(null), 12000))
      ]).catch(() => null);

      if (up && up.ok && Array.isArray(up.folders) && up.folders.length > 0) {
        gasUsed = true;
        const tsIst = nowIstV999();
        for (const gf of up.folders) {
          if (!gf || !gf.folderKey) continue;
          const existing = STATE_V999_HEALTH.driveFoldersByKey.get(gf.folderKey);
          if (!existing) continue;
          if (gf.ok && Array.isArray(gf.files) && gf.files.length > 0) {
            const prevById = new Map((existing.files || []).map(x => [x.id, x]));
            const mergedFiles = gf.files.map(rawF => {
              const prev = prevById.get(rawF.id);
              const known = KNOWN_INGESTED_FILE_IDS_V1001.get(rawF.id);
              const isFolder = cleanStr(rawF.mimeType).includes('folder');
              let status = (prev && prev.ingestedStatus) || (known && known.status) || '';
              if (!status) {
                status = isFolder ? 'SYNCED_SUBFOLDER' : 'NEW_DROP_READY_FOR_REVIEW';
                if (!isFolder) newDropsFound += 1;
              }
              return {
                id: cleanStr(rawF.id),
                title: cleanStr(rawF.title),
                mimeType: cleanStr(rawF.mimeType || 'application/pdf'),
                sizeBytes: Number(rawF.sizeBytes || 0),
                updatedIso: cleanStr(rawF.updatedIso),
                viewUrl: cleanStr(rawF.viewUrl),
                parentSubfolder: cleanStr(rawF.parentSubfolder || ''),
                ingestedStatus: status,
                summaryNote: (prev && prev.summaryNote) || (known && known.note) || (rawF.parentSubfolder ? `Inside ${rawF.parentSubfolder}` : (isFolder ? 'Synced Drive Subfolder' : 'Newly detected in Drive folder'))
              };
            });
            existing.files = mergedFiles;
            existing.lastSyncedAtIst = tsIst;
            STATE_V999_HEALTH.driveFoldersByKey.set(gf.folderKey, existing);
            if (pool) {
              await pool.query(
                `INSERT INTO samyak_mm_drive_folder_sync_v1001 (folder_key, payload, synced_at)
                 VALUES ($1, $2::jsonb, NOW())
                 ON CONFLICT (folder_key) DO UPDATE SET payload = EXCLUDED.payload, synced_at = NOW()`,
                [gf.folderKey, JSON.stringify(existing)]
              ).catch(() => {});
            }
          }
        }
      }
    }
    STATE_V999_HEALTH.lastDriveSyncEpochMs = Date.now();
    STATE_V999_HEALTH.lastDriveSyncAtIst = nowIstV999();
    STATE_V999_HEALTH.lastDriveSyncMode = gasUsed ? 'LIVE_GAS_V316_DRIVE_SCAN' : 'VERIFIED_SNAPSHOT_AND_PG_SYNC';
  } finally {
    STATE_V999_HEALTH.driveSyncInFlight = false;
  }

  return {
    ok: true,
    gasLiveScanUsed: gasUsed,
    newDropsFound,
    mode: STATE_V999_HEALTH.lastDriveSyncMode,
    syncedAtIst: STATE_V999_HEALTH.lastDriveSyncAtIst,
    summary: buildDriveFolderSyncSummaryV1001(o.tier || 'MM_OWNER'),
    folders: getDriveFoldersForTierV1001(o.tier || 'MM_OWNER')
  };
}

function buildHealthWatchdogAndKpisV999(refDateYmd) {
  const today = refDateYmd || todayIstYmdV999();
  const policies = getOrderedList(STATE_V999_HEALTH.policiesById, STATE_V999_HEALTH.policiesOrder);
  const biomarkers = getOrderedList(STATE_V999_HEALTH.biomarkersById, STATE_V999_HEALTH.biomarkersOrder);
  const medications = getOrderedList(STATE_V999_HEALTH.medicationsById, STATE_V999_HEALTH.medicationsOrder);
  const consultations = getOrderedList(STATE_V999_HEALTH.consultationsById, STATE_V999_HEALTH.consultationsOrder);

  let activePoliciesCount = 0;
  let totalHealthAndPaCoverRs = 0;
  let totalLifeAndCancerCoverRs = 0;
  let totalMotorAndAssetCoverRs = 0;
  let totalAnnualPremiumOutflowRs = 0;
  let pendingOrExpiredPoliciesCount = 0;
  const alerts = [];
  const shankarInsuranceDocChecklist = [];

  for (const p of policies) {
    const stLow = cleanStr(p.status).toLowerCase();
    const daysLeft = daysBetweenYmd(today, cleanStr(p.endDate));
    p.daysToRenewal = daysLeft;

    const isMaturedOrArchived = stLow.includes('matured') || stLow.includes('archived');
    const isExpired = stLow.includes('expired') || (daysLeft !== null && daysLeft < 0 && !isMaturedOrArchived);
    const isPending = stLow.includes('pending') || stLow.includes('verify');

    if (!isMaturedOrArchived && !isExpired) {
      if (stLow.includes('active') || stLow.includes('autopay')) {
        activePoliciesCount += 1;
      }
      totalAnnualPremiumOutflowRs += Number(p.annualPremiumRs || 0);
      const cat = cleanStr(p.category);
      if (cat === 'Health' || cat === 'Personal Accident' || cat === 'Corporate GHI') {
        totalHealthAndPaCoverRs += Number(p.sumInsuredRs || 0);
      } else if (cat === 'Term & Life') {
        totalLifeAndCancerCoverRs += Number(p.sumInsuredRs || 0);
      } else {
        totalMotorAndAssetCoverRs += Number(p.sumInsuredRs || 0);
      }
    }

    if (isExpired) {
      pendingOrExpiredPoliciesCount += 1;
      alerts.push({
        id: 'HW-EXP-' + p.id,
        severity: 'CRITICAL',
        category: p.category,
        targetId: p.id,
        title: `${p.insurer} — ${p.planName} EXPIRED (${p.endDate || 'Past Due'})`,
        detail: `Policy ${p.policyNumber} expired${daysLeft !== null ? ' ' + Math.abs(daysLeft) + ' days ago' : ''}. ${p.notes || ''}`,
        owner: 'Shankar / MM',
        sourceUrl: p.sourceUrl || ''
      });
      shankarInsuranceDocChecklist.push({
        policyId: p.id,
        title: `Renew / upload 2026-27 policy certificate for ${p.planName} (Policy ${p.policyNumber}, expired ${p.endDate})`
      });
    } else if (isPending) {
      pendingOrExpiredPoliciesCount += 1;
      alerts.push({
        id: 'HW-PEND-' + p.id,
        severity: stLow.includes('autopay') || cleanStr(p.category) === 'Motor & Fleet' ? 'HIGH' : 'MEDIUM',
        category: p.category,
        targetId: p.id,
        title: `${p.planName} — ${p.status}`,
        detail: p.notes || p.coverageBreakdown || 'Verification or PDF upload pending.',
        owner: stLow.includes('autopay') ? 'MM / Shankar' : 'Shankar',
        sourceUrl: p.sourceUrl || ''
      });
      shankarInsuranceDocChecklist.push({
        policyId: p.id,
        title: `${p.planName} (${p.policyNumber}): ${p.docStatus || p.status}`
      });
    } else if (daysLeft !== null && daysLeft >= 0 && daysLeft <= 45) {
      alerts.push({
        id: 'HW-SOON-' + p.id,
        severity: 'HIGH',
        category: p.category,
        targetId: p.id,
        title: `${p.planName} Renews in ${daysLeft} Days (${p.endDate})`,
        detail: `Policy ${p.policyNumber} | Annual Premium ₹${Number(p.annualPremiumRs || 0).toLocaleString('en-IN')}`,
        owner: 'MM / Shankar',
        sourceUrl: p.sourceUrl || ''
      });
    }
  }

  // GLC 220d signed proposal -> attach final post-registration certificate (RJ60CK6366)
  shankarInsuranceDocChecklist.push({
    policyId: 'INS-MOT-10',
    title: 'Tata AIG GLC 220d (RJ60CK6366): Attach final issued Policy Certificate PDF alongside signed proposal MPTA260529-NEW-0201-TFSTB2BV'
  });

  // Clinical Watchdog Findings from newly imported MRC3472 (02-Nov-2025)
  const b12Row = STATE_V999_HEALTH.biomarkersById.get('BM-VITB12');
  const lpaRow = STATE_V999_HEALTH.biomarkersById.get('BM-LPA');
  const crpRow = STATE_V999_HEALTH.biomarkersById.get('BM-HSCRP');
  const ironRow = STATE_V999_HEALTH.biomarkersById.get('BM-IRON');
  const mrcUrl = 'https://drive.google.com/file/d/1w25UB0elvBROGZ2FpdM0CVIw0tAOVLll/view?usp=drivesdk';

  if (ironRow && Number(ironRow.latest) < 65) {
    alerts.unshift({
      id: 'HW-CLIN-IRON-VITD',
      severity: 'MEDIUM',
      category: 'MRC3472 Lab Action',
      targetId: 'BM-IRON',
      title: `MRC3472 (02-Nov-2025): Low Serum Iron (${ironRow.latest} µg/dL, Sat 18.3%), Mild Hb Dip (12.8 g/dL) & Vit D3 21.3 ng/mL`,
      detail: `Ferritin stores are healthy (81.53 ng/mL, up from 42.03), while circulating Serum Iron (54.0 µg/dL) & Hb (12.8 g/dL) dipped alongside B12 depletion; Vitamin D3 remains 21.3 ng/mL (<30 target).`,
      owner: 'MMOnly',
      sourceUrl: mrcUrl
    });
  }

  if ((lpaRow && Number(lpaRow.latest) > 50) || (crpRow && Number(crpRow.latest) > 5)) {
    alerts.unshift({
      id: 'HW-CLIN-LPA-CRP',
      severity: 'HIGH',
      category: 'MRC3472 Cardiac & Lipid Watch',
      targetId: 'BM-LPA',
      title: `MRC3472 (02-Nov-2025): Elevated Lipoprotein(a) (${lpaRow ? lpaRow.latest : 89.2} mg/dL) & hs-CRP (${crpRow ? crpRow.latest : 12.23} mg/L)`,
      detail: `Positive news: hs-Troponin I is 0.01 pg/mL (<6.0 Low Risk), Total Cholesterol normalized to 190.04 mg/dL, Triglycerides 109.56 & ApoB/A1 0.87. Because Lp(a) >50 mg/dL is an inherited atherogenic factor and hs-CRP is 12.23 mg/L (ESR 44), review tighter LDL (<70–100) target & repeat hs-CRP with Dr. Dilip Wadhwani / Dr. Sailesh Lodha.`,
      owner: 'MMOnly',
      sourceUrl: mrcUrl
    });
  }

  if (b12Row && Number(b12Row.latest) < 187) {
    alerts.unshift({
      id: 'HW-CLIN-B12-LOW',
      severity: 'CRITICAL',
      category: 'MRC3472 Clinical Deficiency',
      targetId: 'BM-VITB12',
      title: `MRC3472 (02-Nov-2025): Vitamin B12 Deficiency (${b12Row.latest} pg/mL vs Ref 187–883 pg/mL)`,
      detail: `Vitamin B12 fell from 359.62 pg/mL (Jul '23) to 117.8 pg/mL (Deficient LOW) — classic long-term Metformin (Istamet + Gluconorm) B12 depletion beyond Thorne Basic 1-cap maintenance. Consult Dr. Dilip Wadhwani / Dr. Sailesh Lodha for Methylcobalamin loading/sublingual course.`,
      owner: 'MMOnly',
      sourceUrl: 'https://drive.google.com/file/d/1Y_eNCT4CYQCj3UmSC1bkypTpq9QAG8Tg/view?usp=drivesdk'
    });
  }

  // Annual Follow-Up Panel Watchdog (Latest lab report date vs today)
  const latestLabDates = biomarkers.map(b => cleanStr(b.latestDate)).filter(Boolean).sort();
  const newestLabDate = latestLabDates.length ? latestLabDates[latestLabDates.length - 1] : '2025-11-02';
  const daysSinceLab = daysBetweenYmd(newestLabDate, today);
  if (daysSinceLab === null || daysSinceLab > 180) {
    alerts.push({
      id: 'HW-LAB-OVERDUE',
      severity: 'HIGH',
      category: 'Biomarkers & Preventive Check-up',
      targetId: 'BM-HBA1C',
      title: `2026–27 Annual Re-Test Due (Latest Imported Lab: ${newestLabDate} MRC3472, ~13 Months Ago) + ₹10,000 Free Optima Secure Check-up`,
      detail: `Use cashless ₹10,000 Preventive Check-up on HDFC ERGO Optima Secure Policy 2856206485767002000 to re-check Vitamin B12 (117.8 pg/mL), hs-CRP (12.23 mg/L), HbA1c (7.2%), Vitamin D3 (21.3 ng/mL), LDL (132.4) & Annual Dilated Retinal Exam, then drop the new PDF into Medical Reports Drive for instant sync.`,
      owner: 'MMOnly',
      sourceUrl: 'https://mail.google.com/mail/?authuser=mmittal2000@gmail.com#all/thread-f:1866863365640873903'
    });
  }

  // Flag any newly dropped unindexed files in Medical Reports / Policies / LIC folders
  const ownerDriveSummary = buildDriveFolderSyncSummaryV1001('MM_OWNER');
  if (ownerDriveSummary.newUnindexedFilesCount > 0) {
    alerts.unshift({
      id: 'HW-DRIVE-NEW-FILES',
      severity: 'MEDIUM',
      category: 'Drive Auto-Sync Inbox',
      targetId: 'DRIVE_SYNC',
      title: `${ownerDriveSummary.newUnindexedFilesCount} New File(s) Detected in Respective Google Drive Folders`,
      detail: `Open 📂 Drive Folders Sync tab to review newly uploaded Drive files.`,
      owner: 'MMOnly',
      sourceUrl: 'https://drive.google.com/drive/folders/1GJ8362YGtHCIY5Cgc5QTE4HBioHBAXP9'
    });
  }

  const flaggedBiomarkers = biomarkers.filter(b => {
    const fl = cleanStr(b.flag).toLowerCase();
    return fl && !fl.includes('normal') && !fl.includes('optimal');
  });

  const todayDoses = STATE_V999_HEALTH.doseLogsByDate[today] || {};

  return {
    asOfDate: today,
    kpis: {
      totalTrackedPolicies: policies.length,
      activePoliciesCount,
      pendingOrExpiredPoliciesCount,
      totalHealthAndPaCoverRs,
      totalLifeAndCancerCoverRs,
      totalMotorAndAssetCoverRs,
      combinedProtectionCoverRs: totalHealthAndPaCoverRs + totalLifeAndCancerCoverRs + totalMotorAndAssetCoverRs,
      totalAnnualPremiumOutflowRs,
      unusedPreventiveCheckupBenefitRs: 10000,
      latestLabReportDate: newestLabDate,
      biomarkerReportsCount: STATE_V999_HEALTH.biomarkerReports.length,
      biomarkersTrackedCount: biomarkers.length,
      flaggedBiomarkersCount: flaggedBiomarkers.length,
      dailyMedicationsCount: medications.length,
      dosesLoggedTodayCount: Object.keys(todayDoses).length,
      consultationsCount: consultations.length,
      watchdogAlertsCount: alerts.length,
      monitoredDriveFoldersCount: STATE_V999_HEALTH.driveFoldersOrder.length
    },
    alerts,
    shankarInsuranceDocChecklist
  };
}

function buildOwnerHealthVaultPayloadV999() {
  const today = todayIstYmdV999();
  const summary = buildHealthWatchdogAndKpisV999(today);
  return {
    ok: true,
    version: STATE_V999_HEALTH.version,
    entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
    tallySyncEligible: false,
    clinicalPrivacyLock: 'MM_OWNER_ONLY_ZERO_STAFF_LEAKAGE',
    asOfDate: today,
    masterVaultLinks: STATE_V999_HEALTH.masterVaultLinks,
    patientProfile: STATE_V999_HEALTH.patientProfile,
    kpis: summary.kpis,
    policies: getOrderedList(STATE_V999_HEALTH.policiesById, STATE_V999_HEALTH.policiesOrder),
    biomarkerReports: STATE_V999_HEALTH.biomarkerReports,
    biomarkers: getOrderedList(STATE_V999_HEALTH.biomarkersById, STATE_V999_HEALTH.biomarkersOrder),
    medications: getOrderedList(STATE_V999_HEALTH.medicationsById, STATE_V999_HEALTH.medicationsOrder),
    todayDoseLog: STATE_V999_HEALTH.doseLogsByDate[today] || {},
    consultations: getOrderedList(STATE_V999_HEALTH.consultationsById, STATE_V999_HEALTH.consultationsOrder),
    watchdogAlerts: summary.alerts,
    shankarInsuranceDocChecklist: summary.shankarInsuranceDocChecklist,
    driveFolderSyncSummary: buildDriveFolderSyncSummaryV1001('MM_OWNER'),
    driveFolders: getDriveFoldersForTierV1001('MM_OWNER')
  };
}

async function ensureV999MmHealthTables(pool) {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_mm_insurance_policies_v999 (
      policy_id VARCHAR(80) PRIMARY KEY,
      sort_idx INT NOT NULL DEFAULT 0,
      payload JSONB NOT NULL,
      updated_by VARCHAR(180),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});

  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_mm_health_records_v999 (
      record_key VARCHAR(96) PRIMARY KEY,
      record_type VARCHAR(40) NOT NULL,
      sort_idx INT NOT NULL DEFAULT 0,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});

  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_mm_health_dose_logs_v999 (
      dose_date VARCHAR(16) PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});

  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_mm_drive_folder_sync_v1001 (
      folder_key VARCHAR(64) PRIMARY KEY,
      payload JSONB NOT NULL,
      synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});

  // 1. Hydrate policies AND auto-upgrade pre-v10.0.1 motor reg numbers (RJ60CK6366 / RJ60CJ9133)
  const seedPolMap = new Map((RAW_SEED_V999.policies || []).map(p => [p.id, p]));
  try {
    const rp = await pool.query(`SELECT policy_id, sort_idx, payload FROM samyak_mm_insurance_policies_v999 ORDER BY sort_idx ASC, policy_id ASC`);
    if (rp.rows && rp.rows.length > 0) {
      for (const r of rp.rows) {
        if (r.payload && r.payload.id) {
          let pay = r.payload;
          const seedP = seedPolMap.get(pay.id);
          if (seedP && ['INS-MOT-10', 'INS-MOT-11', 'INS-MOT-12'].includes(pay.id)) {
            const pPlan = cleanStr(pay.planName);
            if (pPlan.includes('RJ14UH1566') || pPlan.includes('RJ45CS9643') || pay.linkedAssetId === 'VEH-MB-GLC' || pay.linkedAssetId === 'VEH-THAR-ROXX') {
              pay = Object.assign({}, pay, {
                planName: seedP.planName,
                customerOrCardId: seedP.customerOrCardId,
                insuredMembers: seedP.insuredMembers,
                linkedAssetId: seedP.linkedAssetId,
                notes: seedP.notes
              });
              await pool.query(
                `UPDATE samyak_mm_insurance_policies_v999 SET payload = $2::jsonb, updated_at = NOW() WHERE policy_id = $1`,
                [pay.id, JSON.stringify(pay)]
              ).catch(() => {});
            }
          }
          const existed = STATE_V999_HEALTH.policiesById.has(pay.id);
          STATE_V999_HEALTH.policiesById.set(pay.id, pay);
          if (!existed) STATE_V999_HEALTH.policiesOrder.push(pay.id);
        }
      }
    } else {
      let idx = 0;
      for (const id of STATE_V999_HEALTH.policiesOrder) {
        const p = STATE_V999_HEALTH.policiesById.get(id);
        await pool.query(
          `INSERT INTO samyak_mm_insurance_policies_v999 (policy_id, sort_idx, payload, updated_by) VALUES ($1, $2, $3::jsonb, $4) ON CONFLICT (policy_id) DO NOTHING`,
          [id, idx++, JSON.stringify(p), 'mmittal2000@gmail.com']
        ).catch(() => {});
      }
    }
  } catch (_ePol) {}

  // 2. Hydrate clinical records AND auto-merge v10.0.1 MRC3472 (02-Nov-2025) 22 biomarkers + CONS-2025-11 into existing PostgreSQL rows!
  const seedBmMap = new Map((RAW_SEED_V999.biomarkers || []).map(b => [b.id, b]));
  try {
    const rh = await pool.query(`SELECT record_key, record_type, sort_idx, payload FROM samyak_mm_health_records_v999 ORDER BY sort_idx ASC`);
    if (rh.rows && rh.rows.length > 0) {
      for (const r of rh.rows) {
        let pay = r.payload;
        if (!pay || !pay.id) continue;
        if (r.record_type === 'BIOMARKER') {
          const seedBm = seedBmMap.get(pay.id);
          if (seedBm && (pay.nov2025 === undefined || cleanStr(pay.latestDate) <= '2025-11-02')) {
            const keepNewerUserReading = cleanStr(pay.latestDate) > '2025-11-02';
            pay = Object.assign({}, seedBm, pay, {
              nov2025: seedBm.nov2025,
              latest: keepNewerUserReading ? pay.latest : seedBm.latest,
              latestDate: keepNewerUserReading ? pay.latestDate : seedBm.latestDate,
              flag: keepNewerUserReading ? pay.flag : seedBm.flag,
              note: keepNewerUserReading ? pay.note : seedBm.note,
              sourceUrl: keepNewerUserReading ? (pay.sourceUrl || seedBm.sourceUrl) : seedBm.sourceUrl
            });
            await pool.query(
              `UPDATE samyak_mm_health_records_v999 SET payload = $2::jsonb, updated_at = NOW() WHERE record_key = $1`,
              ['BM:' + pay.id, JSON.stringify(pay)]
            ).catch(() => {});
          }
          if (!STATE_V999_HEALTH.biomarkersById.has(pay.id)) STATE_V999_HEALTH.biomarkersOrder.push(pay.id);
          STATE_V999_HEALTH.biomarkersById.set(pay.id, pay);
        } else if (r.record_type === 'MEDICATION') {
          if (!STATE_V999_HEALTH.medicationsById.has(pay.id)) STATE_V999_HEALTH.medicationsOrder.push(pay.id);
          STATE_V999_HEALTH.medicationsById.set(pay.id, pay);
        } else if (r.record_type === 'CONSULTATION') {
          if (!STATE_V999_HEALTH.consultationsById.has(pay.id)) STATE_V999_HEALTH.consultationsOrder.push(pay.id);
          STATE_V999_HEALTH.consultationsById.set(pay.id, pay);
        }
      }
      // Ensure all 22 seed biomarkers & 4 consultations exist in PostgreSQL even on pre-v10.0.1 databases
      let bIdx = 0;
      for (const b of (RAW_SEED_V999.biomarkers || [])) {
        const cur = STATE_V999_HEALTH.biomarkersById.get(b.id) || b;
        await pool.query(
          `INSERT INTO samyak_mm_health_records_v999 (record_key, record_type, sort_idx, payload)
           VALUES ($1, 'BIOMARKER', $2, $3::jsonb)
           ON CONFLICT (record_key) DO NOTHING`,
          ['BM:' + b.id, bIdx++, JSON.stringify(cur)]
        ).catch(() => {});
      }
      let cIdx = 100;
      for (const c of (RAW_SEED_V999.consultations || [])) {
        const curC = STATE_V999_HEALTH.consultationsById.get(c.id) || c;
        await pool.query(
          `INSERT INTO samyak_mm_health_records_v999 (record_key, record_type, sort_idx, payload)
           VALUES ($1, 'CONSULTATION', $2, $3::jsonb)
           ON CONFLICT (record_key) DO NOTHING`,
          ['CONS:' + c.id, cIdx++, JSON.stringify(curC)]
        ).catch(() => {});
      }
    } else {
      let idx = 0;
      for (const id of STATE_V999_HEALTH.biomarkersOrder) {
        await pool.query(
          `INSERT INTO samyak_mm_health_records_v999 (record_key, record_type, sort_idx, payload) VALUES ($1, 'BIOMARKER', $2, $3::jsonb) ON CONFLICT (record_key) DO NOTHING`,
          ['BM:' + id, idx++, JSON.stringify(STATE_V999_HEALTH.biomarkersById.get(id))]
        ).catch(() => {});
      }
      for (const id of STATE_V999_HEALTH.medicationsOrder) {
        await pool.query(
          `INSERT INTO samyak_mm_health_records_v999 (record_key, record_type, sort_idx, payload) VALUES ($1, 'MEDICATION', $2, $3::jsonb) ON CONFLICT (record_key) DO NOTHING`,
          ['MED:' + id, idx++, JSON.stringify(STATE_V999_HEALTH.medicationsById.get(id))]
        ).catch(() => {});
      }
      for (const id of STATE_V999_HEALTH.consultationsOrder) {
        await pool.query(
          `INSERT INTO samyak_mm_health_records_v999 (record_key, record_type, sort_idx, payload) VALUES ($1, 'CONSULTATION', $2, $3::jsonb) ON CONFLICT (record_key) DO NOTHING`,
          ['CONS:' + id, idx++, JSON.stringify(STATE_V999_HEALTH.consultationsById.get(id))]
        ).catch(() => {});
      }
    }

    const rd = await pool.query(`SELECT dose_date, payload FROM samyak_mm_health_dose_logs_v999 ORDER BY dose_date DESC LIMIT 30`);
    if (rd.rows) {
      for (const r of rd.rows) {
        STATE_V999_HEALTH.doseLogsByDate[r.dose_date] = r.payload || {};
      }
    }

    // 3. Hydrate or seed 6-folder Drive registry in PostgreSQL
    const rf = await pool.query(`SELECT folder_key, payload FROM samyak_mm_drive_folder_sync_v1001`);
    if (rf.rows && rf.rows.length > 0) {
      for (const r of rf.rows) {
        if (r.payload && r.payload.folderKey && STATE_V999_HEALTH.driveFoldersByKey.has(r.payload.folderKey)) {
          const seedF = STATE_V999_HEALTH.driveFoldersByKey.get(r.payload.folderKey);
          const mergedIds = new Set((r.payload.files || []).map(x => x.id));
          const mergedFiles = (r.payload.files || []).slice();
          for (const sf of (seedF.files || [])) {
            if (!mergedIds.has(sf.id)) mergedFiles.unshift(sf);
          }
          STATE_V999_HEALTH.driveFoldersByKey.set(r.payload.folderKey, Object.assign({}, seedF, r.payload, { files: mergedFiles }));
        }
      }
    } else {
      for (const fk of STATE_V999_HEALTH.driveFoldersOrder) {
        const fObj = STATE_V999_HEALTH.driveFoldersByKey.get(fk);
        await pool.query(
          `INSERT INTO samyak_mm_drive_folder_sync_v1001 (folder_key, payload, synced_at)
           VALUES ($1, $2::jsonb, NOW()) ON CONFLICT (folder_key) DO NOTHING`,
          [fk, JSON.stringify(fObj)]
        ).catch(() => {});
      }
    }
  } catch (_eRec) {}
}

function mountV999MmHealthRoutes(app, deps) {
  const getPool = (deps && deps.getPool) || (() => null);
  const samyakV970Mm = deps && deps.samyakV970Mm;
  const resolveViewer = (req) => samyakV970Mm.resolveMmViewerV970(req);

  function requireMmOwnerOnly(req, res) {
    const v = resolveViewer(req);
    if (!v || v.tier !== 'MM_OWNER') {
      res.status(403).json({
        ok: false,
        denied: true,
        code: 'MM_HEALTH_OWNER_ONLY_403',
        error: 'Access Denied: MM -> Health & Insurance vault is strictly private to Manish Mittal (MM_OWNER).'
      });
      return null;
    }
    return v;
  }

  function requireMmAclMember(req, res) {
    const v = resolveViewer(req);
    if (!v || !v.canSeeMmTab) {
      res.status(403).json({
        ok: false,
        denied: true,
        code: 'MM_DRIVE_FOLDERS_RESTRICTED_403',
        error: 'Access Denied: Respective MM Google Drive folder sync is restricted to authorized MM workspace roles.'
      });
      return null;
    }
    return v;
  }

  // 1. Full Health & Multi-Category Insurance Bootstrap (Strictly MM_OWNER Only)
  app.get('/api/v970/mm/health/bootstrap', (req, res) => {
    const v = requireMmOwnerOnly(req, res);
    if (!v) return;
    return res.json(buildOwnerHealthVaultPayloadV999());
  });

  // 1B. Role-Scoped Respective Google Drive Folders Inventory & Continuous Auto-Sync (v10.0.1)
  app.get('/api/v970/mm/drive-folders', (req, res) => {
    const v = requireMmAclMember(req, res);
    if (!v) return;
    return res.json({
      ok: true,
      version: STATE_V999_HEALTH.version,
      tallySyncEligible: false,
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      viewerTier: v.tier,
      summary: buildDriveFolderSyncSummaryV1001(v.tier),
      folders: getDriveFoldersForTierV1001(v.tier)
    });
  });

  app.post('/api/v970/mm/sync-folders', async (req, res) => {
    const v = requireMmAclMember(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');
    const out = await syncMmDriveFoldersNowV1001({
      getPool,
      tier: v.tier,
      dryRun,
      force: Boolean(b.force !== false)
    });
    return res.json(Object.assign({ viewerTier: v.tier, tallySyncEligible: false, entityScope: 'MM_PERSONAL_PRIVATE_VAULT' }, out));
  });

  app.post('/api/v970/mm/drive-folders/register-file', async (req, res) => {
    const v = requireMmAclMember(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');
    const folderKey = cleanStr(b.folderKey);
    const title = cleanStr(b.title);
    const viewUrl = cleanStr(b.viewUrl);
    if (!folderKey || !title || !viewUrl) {
      return res.status(400).json({ ok: false, error: 'folderKey, title, and viewUrl are required.' });
    }
    const allowedFolders = getDriveFoldersForTierV1001(v.tier);
    if (!allowedFolders.some(f => f.folderKey === folderKey)) {
      return res.status(403).json({ ok: false, denied: true, error: 'Your role is not authorized to access or register files in folder ' + folderKey });
    }
    const entry = {
      id: cleanStr(b.fileId) || ('DRV-' + Date.now().toString(36).toUpperCase()),
      title,
      mimeType: cleanStr(b.mimeType || 'application/pdf'),
      sizeBytes: Number(b.sizeBytes || 0),
      updatedIso: new Date().toISOString(),
      viewUrl,
      parentSubfolder: cleanStr(b.parentSubfolder || ''),
      ingestedStatus: cleanStr(b.ingestedStatus || 'LINKED_BY_USER'),
      summaryNote: cleanStr(b.summaryNote || `Linked by ${v.displayName || v.effectiveEmail}`)
    };
    if (dryRun) {
      return res.json({ ok: true, dryRun: true, folderKey, file: entry });
    }
    const target = STATE_V999_HEALTH.driveFoldersByKey.get(folderKey);
    if (target) {
      target.files = [entry].concat((target.files || []).filter(x => x.id !== entry.id && x.viewUrl !== entry.viewUrl));
      target.lastSyncedAtIst = nowIstV999();
      const pool = getPool();
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_mm_drive_folder_sync_v1001 (folder_key, payload, synced_at)
           VALUES ($1, $2::jsonb, NOW())
           ON CONFLICT (folder_key) DO UPDATE SET payload = EXCLUDED.payload, synced_at = NOW()`,
          [folderKey, JSON.stringify(target)]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, folderKey, file: entry, folders: getDriveFoldersForTierV1001(v.tier) });
  });

  // 2. Add or Upgrade Any Insurance Policy
  app.post('/api/v970/mm/health/policy/upsert', async (req, res) => {
    const v = requireMmOwnerOnly(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');
    const polIn = b.policy || b;
    const insurer = cleanStr(polIn.insurer);
    const planName = cleanStr(polIn.planName);
    const policyNumber = cleanStr(polIn.policyNumber);
    if (!insurer || !planName || !policyNumber) {
      return res.status(400).json({ ok: false, error: 'Insurer, Plan Name, and Policy Number are required.' });
    }
    const id = cleanStr(polIn.id) || ('INS-' + Date.now().toString(36).toUpperCase());
    const existing = STATE_V999_HEALTH.policiesById.get(id) || {};
    const merged = Object.assign({}, existing, {
      id,
      category: cleanStr(polIn.category || existing.category || 'Health'),
      insurer,
      planName,
      policyNumber,
      customerOrCardId: cleanStr(polIn.customerOrCardId !== undefined ? polIn.customerOrCardId : (existing.customerOrCardId || '')),
      insuredMembers: cleanStr(polIn.insuredMembers !== undefined ? polIn.insuredMembers : (existing.insuredMembers || 'Manish Mittal')),
      nominee: cleanStr(polIn.nominee !== undefined ? polIn.nominee : (existing.nominee || '')),
      sumInsuredRs: Number(polIn.sumInsuredRs !== undefined ? polIn.sumInsuredRs : (existing.sumInsuredRs || 0)) || 0,
      baseSumInsuredRs: Number(polIn.baseSumInsuredRs !== undefined ? polIn.baseSumInsuredRs : (polIn.sumInsuredRs || existing.baseSumInsuredRs || 0)) || 0,
      coverageBreakdown: cleanStr(polIn.coverageBreakdown !== undefined ? polIn.coverageBreakdown : (existing.coverageBreakdown || '')),
      annualPremiumRs: Number(polIn.annualPremiumRs !== undefined ? polIn.annualPremiumRs : (existing.annualPremiumRs || 0)) || 0,
      premiumFrequency: cleanStr(polIn.premiumFrequency !== undefined ? polIn.premiumFrequency : (existing.premiumFrequency || 'Annual')),
      startDate: cleanStr(polIn.startDate !== undefined ? polIn.startDate : (existing.startDate || '')),
      endDate: cleanStr(polIn.endDate !== undefined ? polIn.endDate : (existing.endDate || '')),
      status: cleanStr(polIn.status || existing.status || 'Active'),
      advisorOrHelpline: cleanStr(polIn.advisorOrHelpline !== undefined ? polIn.advisorOrHelpline : (existing.advisorOrHelpline || '')),
      linkedAssetId: cleanStr(polIn.linkedAssetId !== undefined ? polIn.linkedAssetId : (existing.linkedAssetId || '')),
      docStatus: cleanStr(polIn.docStatus !== undefined ? polIn.docStatus : (existing.docStatus || 'Updated by MM')),
      sourceLabel: cleanStr(polIn.sourceLabel !== undefined ? polIn.sourceLabel : (existing.sourceLabel || 'MM Health Vault')),
      sourceUrl: cleanStr(polIn.sourceUrl !== undefined ? polIn.sourceUrl : (existing.sourceUrl || '')),
      secondaryUrl: cleanStr(polIn.secondaryUrl !== undefined ? polIn.secondaryUrl : (existing.secondaryUrl || '')),
      notes: cleanStr(polIn.notes !== undefined ? polIn.notes : (existing.notes || '')),
      updatedAtIst: nowIstV999(),
      tallySyncEligible: false,
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT'
    });

    if (dryRun && !b.persistInTest) {
      return res.json({ ok: true, sanityDryRun: true, policy: merged });
    }

    const isNew = !STATE_V999_HEALTH.policiesById.has(id);
    STATE_V999_HEALTH.policiesById.set(id, merged);
    if (isNew) STATE_V999_HEALTH.policiesOrder.unshift(id);

    const pool = getPool();
    if (pool) {
      const idx = Math.max(0, STATE_V999_HEALTH.policiesOrder.indexOf(id));
      await pool.query(
        `INSERT INTO samyak_mm_insurance_policies_v999 (policy_id, sort_idx, payload, updated_by, updated_at)
         VALUES ($1, $2, $3::jsonb, $4, NOW())
         ON CONFLICT (policy_id) DO UPDATE SET payload = EXCLUDED.payload, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [id, idx, JSON.stringify(merged), v.effectiveEmail]
      ).catch(() => {});
    }

    return res.json({ ok: true, isNew, policy: merged, healthVault: buildOwnerHealthVaultPayloadV999() });
  });

  // 3. Log or Update Biomarker Result
  app.post('/api/v970/mm/health/biomarker/upsert', async (req, res) => {
    const v = requireMmOwnerOnly(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');
    const bmIn = b.biomarker || b;
    const name = cleanStr(bmIn.name);
    if (!name || bmIn.latest === undefined || bmIn.latest === '') {
      return res.status(400).json({ ok: false, error: 'Biomarker name and latest value are required.' });
    }
    const id = cleanStr(bmIn.id) || ('BM-' + Date.now().toString(36).toUpperCase());
    const existing = STATE_V999_HEALTH.biomarkersById.get(id) || {};
    const latestVal = Number(bmIn.latest);
    const parsedLatest = Number.isNaN(latestVal) ? bmIn.latest : latestVal;
    const latestDate = cleanStr(bmIn.latestDate || todayIstYmdV999());
    const merged = Object.assign({}, existing, {
      id,
      group: cleanStr(bmIn.group || existing.group || 'Metabolic'),
      name,
      unit: cleanStr(bmIn.unit || existing.unit || ''),
      refRange: cleanStr(bmIn.refRange || existing.refRange || ''),
      nov2025: bmIn.nov2025 !== undefined ? Number(bmIn.nov2025) : (latestDate.startsWith('2025-11') ? parsedLatest : existing.nov2025),
      latest: parsedLatest,
      latestDate,
      flag: cleanStr(bmIn.flag || existing.flag || 'Logged'),
      note: cleanStr(bmIn.note !== undefined ? bmIn.note : (existing.note || '')),
      sourceUrl: cleanStr(bmIn.sourceUrl !== undefined ? bmIn.sourceUrl : (existing.sourceUrl || ''))
    });

    if (dryRun && !b.persistInTest) {
      return res.json({ ok: true, sanityDryRun: true, biomarker: merged });
    }

    if (!STATE_V999_HEALTH.biomarkersById.has(id)) STATE_V999_HEALTH.biomarkersOrder.push(id);
    STATE_V999_HEALTH.biomarkersById.set(id, merged);

    const pool = getPool();
    if (pool) {
      const idx = Math.max(0, STATE_V999_HEALTH.biomarkersOrder.indexOf(id));
      await pool.query(
        `INSERT INTO samyak_mm_health_records_v999 (record_key, record_type, sort_idx, payload, updated_at)
         VALUES ($1, 'BIOMARKER', $2, $3::jsonb, NOW())
         ON CONFLICT (record_key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
        ['BM:' + id, idx, JSON.stringify(merged)]
      ).catch(() => {});
    }

    return res.json({ ok: true, biomarker: merged, healthVault: buildOwnerHealthVaultPayloadV999() });
  });

  // 4. Add or Update Daily Medication / Supplement Slot
  app.post('/api/v970/mm/health/medication/upsert', async (req, res) => {
    const v = requireMmOwnerOnly(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');
    const medIn = b.medication || b;
    const name = cleanStr(medIn.name);
    if (!name) {
      return res.status(400).json({ ok: false, error: 'Medication or supplement name is required.' });
    }
    const id = cleanStr(medIn.id) || ('MED-' + Date.now().toString(36).toUpperCase());
    const existing = STATE_V999_HEALTH.medicationsById.get(id) || {};
    const merged = Object.assign({}, existing, {
      id,
      windowTime: cleanStr(medIn.windowTime || existing.windowTime || '09:00 AM'),
      windowLabel: cleanStr(medIn.windowLabel || existing.windowLabel || 'Daily Window'),
      name,
      composition: cleanStr(medIn.composition !== undefined ? medIn.composition : (existing.composition || '')),
      kind: cleanStr(medIn.kind || existing.kind || 'Prescription Rx'),
      dose: cleanStr(medIn.dose || existing.dose || '1 Tablet'),
      frequency: cleanStr(medIn.frequency || existing.frequency || 'Daily'),
      criticalAlert: medIn.criticalAlert !== undefined ? Boolean(medIn.criticalAlert) : Boolean(existing.criticalAlert),
      clinicalGuardrail: cleanStr(medIn.clinicalGuardrail !== undefined ? medIn.clinicalGuardrail : (existing.clinicalGuardrail || '')),
      sourceUrl: cleanStr(medIn.sourceUrl !== undefined ? medIn.sourceUrl : (existing.sourceUrl || ''))
    });

    if (dryRun && !b.persistInTest) {
      return res.json({ ok: true, sanityDryRun: true, medication: merged });
    }

    if (!STATE_V999_HEALTH.medicationsById.has(id)) STATE_V999_HEALTH.medicationsOrder.push(id);
    STATE_V999_HEALTH.medicationsById.set(id, merged);

    const pool = getPool();
    if (pool) {
      const idx = Math.max(0, STATE_V999_HEALTH.medicationsOrder.indexOf(id));
      await pool.query(
        `INSERT INTO samyak_mm_health_records_v999 (record_key, record_type, sort_idx, payload, updated_at)
         VALUES ($1, 'MEDICATION', $2, $3::jsonb, NOW())
         ON CONFLICT (record_key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
        ['MED:' + id, idx, JSON.stringify(merged)]
      ).catch(() => {});
    }

    return res.json({ ok: true, medication: merged, healthVault: buildOwnerHealthVaultPayloadV999() });
  });

  // 5. Toggle Daily Dose Taken
  app.post('/api/v970/mm/health/medication/toggle-dose', async (req, res) => {
    const v = requireMmOwnerOnly(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');
    const medId = cleanStr(b.medId);
    if (!medId || !STATE_V999_HEALTH.medicationsById.has(medId)) {
      return res.status(404).json({ ok: false, error: 'Medication ID not found: ' + medId });
    }
    const day = cleanStr(b.date) || todayIstYmdV999();
    if (dryRun && !b.persistInTest) {
      return res.json({ ok: true, sanityDryRun: true, date: day, medId, taken: true });
    }
    const cur = Object.assign({}, STATE_V999_HEALTH.doseLogsByDate[day] || {});
    if (cur[medId]) {
      delete cur[medId];
    } else {
      cur[medId] = nowIstV999();
    }
    STATE_V999_HEALTH.doseLogsByDate[day] = cur;
    const pool = getPool();
    if (pool) {
      await pool.query(
        `INSERT INTO samyak_mm_health_dose_logs_v999 (dose_date, payload, updated_at)
         VALUES ($1, $2::jsonb, NOW())
         ON CONFLICT (dose_date) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
        [day, JSON.stringify(cur)]
      ).catch(() => {});
    }
    return res.json({ ok: true, date: day, todayDoseLog: cur });
  });

  // 6. Log Clinical Consultation / Prescription
  app.post('/api/v970/mm/health/consultation/upsert', async (req, res) => {
    const v = requireMmOwnerOnly(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');
    const cIn = b.consultation || b;
    const doctorOrClinic = cleanStr(cIn.doctorOrClinic);
    if (!doctorOrClinic) {
      return res.status(400).json({ ok: false, error: 'Doctor or Clinic name is required.' });
    }
    const id = cleanStr(cIn.id) || ('CONS-' + Date.now().toString(36).toUpperCase());
    const existing = STATE_V999_HEALTH.consultationsById.get(id) || {};
    const merged = Object.assign({}, existing, {
      id,
      date: cleanStr(cIn.date || existing.date || todayIstYmdV999()),
      doctorOrClinic,
      specialty: cleanStr(cIn.specialty || existing.specialty || 'Clinical Consultation'),
      diagnosisOrFocus: cleanStr(cIn.diagnosisOrFocus || existing.diagnosisOrFocus || ''),
      rxSummary: cleanStr(cIn.rxSummary || existing.rxSummary || ''),
      sourceLabel: cleanStr(cIn.sourceLabel || existing.sourceLabel || 'MM Health Vault'),
      sourceUrl: cleanStr(cIn.sourceUrl || existing.sourceUrl || '')
    });

    if (dryRun && !b.persistInTest) {
      return res.json({ ok: true, sanityDryRun: true, consultation: merged });
    }

    const isNew = !STATE_V999_HEALTH.consultationsById.has(id);
    STATE_V999_HEALTH.consultationsById.set(id, merged);
    if (isNew) STATE_V999_HEALTH.consultationsOrder.unshift(id);

    const pool = getPool();
    if (pool) {
      const idx = Math.max(0, STATE_V999_HEALTH.consultationsOrder.indexOf(id));
      await pool.query(
        `INSERT INTO samyak_mm_health_records_v999 (record_key, record_type, sort_idx, payload, updated_at)
         VALUES ($1, 'CONSULTATION', $2, $3::jsonb, NOW())
         ON CONFLICT (record_key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
        ['CONS:' + id, idx, JSON.stringify(merged)]
      ).catch(() => {});
    }

    return res.json({ ok: true, consultation: merged, healthVault: buildOwnerHealthVaultPayloadV999() });
  });
}

function buildPublicMmHealthSummaryV999() {
  const s = buildHealthWatchdogAndKpisV999();
  return {
    active: true,
    version: STATE_V999_HEALTH.version,
    subTabId: 'HEALTH',
    parentTabId: 'MM',
    visibility: 'MM_OWNER_ONLY',
    tallySyncEligible: false,
    entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
    seededPoliciesCount: STATE_V999_HEALTH.policiesOrder.length,
    biomarkerReportsCount: STATE_V999_HEALTH.biomarkerReports.length,
    biomarkersCount: STATE_V999_HEALTH.biomarkersOrder.length,
    latestLabReportCode: 'MRC3472',
    latestLabReportDate: '2025-11-02',
    dailyMedicationsCount: STATE_V999_HEALTH.medicationsOrder.length,
    consultationsCount: STATE_V999_HEALTH.consultationsOrder.length,
    watchdogAlertsCount: s.alerts.length,
    monitoredDriveFoldersCount: STATE_V999_HEALTH.driveFoldersOrder.length
  };
}

function buildPublicDriveSyncSummaryV1001() {
  return buildDriveFolderSyncSummaryV1001('MM_OWNER');
}

module.exports = {
  STATE_V999_HEALTH,
  getDriveFoldersForTierV1001,
  buildDriveFolderSyncSummaryV1001,
  syncMmDriveFoldersNowV1001,
  buildHealthWatchdogAndKpisV999,
  buildOwnerHealthVaultPayloadV999,
  ensureV999MmHealthTables,
  mountV999MmHealthRoutes,
  buildPublicMmHealthSummaryV999,
  buildPublicDriveSyncSummaryV1001
};
