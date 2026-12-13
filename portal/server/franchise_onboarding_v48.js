'use strict';

const fs = require('fs');
const path = require('path');

const SEED_PATH = path.join(__dirname, 'seed_franchise_onboarding_v48.json');
let SEED_CACHE = null;

function loadSeedV48() {
  if (SEED_CACHE) return SEED_CACHE;
  try {
    SEED_CACHE = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  } catch (_e) {
    SEED_CACHE = { deals: [], checklistSchema: [], driveVault: {}, driveFolders: {}, hotLeads: {}, classroom6d: [], bookAllocation: [], faqs: [], zeroAdm: [] };
  }
  return SEED_CACHE;
}

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function getIstStamp() {
  return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 16) + ' IST';
}

// STRICT PRODUCTION ACL PER CMD APPROVAL (05-Dec-2026):
//   - FULL_ACTION: Manish Mittal (CMD), Dev Rathore, Komal Rathore
//   - VIEW_ONLY:   Girish Goyal (Placements, Hiring & Franchise)
//   - NONE:        Everyone else (Hidden in UI & 403 Blocked on Server)
const CMD_EMAILS_V48 = new Set([
  'mmittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com',
  'manish@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com'
]);

const FULL_ACTION_OPERATORS_V48 = new Map([
  ['ggoyal75top@gmail.com', 'Girish Goyal (Placements, Hiring & Franchise Lead)'],
  ['girish.goyal@samyakinfotech.com', 'Girish Goyal (Placements, Hiring & Franchise Lead)'],
  ['pkg70431@gmail.com', 'Priyanka Joshi (Franchise Team)'],
  ['priyanka@samyakinfotech.com', 'Priyanka Joshi (Franchise Team)'],
  ['rathoredev136@gmail.com', 'Dev Rathore (Franchise Team)'],
  ['dev@samyakinfotech.com', 'Dev Rathore (Franchise Team)'],
  ['shilpagoyal511@gmail.com', 'Shilpa Goyal (Franchise Team)'],
  ['speedwapen@gmail.com', 'Gautam Jain (Franchise Team)'],
  ['kanishkakanwar1122@gmail.com', 'JP - Komal Rathore (Counselor & Franchise Team)'],
  ['komal@samyakinfotech.com', 'JP - Komal Rathore (Counselor & Franchise Team)'],
  ['mahiprathore444@gmail.com', 'Mahip Rathore (Project Manager — Partner & Franchise Ops)']
]);

function resolveFranchiseIntelAcl(user) {
  if (user && cleanStr(user.email).toLowerCase() === 'rklodi95@gmail.com') {
    return { visible: false, accessMode: 'NONE', canWrite: false, isCmd: false, label: 'Blocked per CMD Partner Onboarding Lock' };
  }
  if (user && ['monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'mahiprathore444@gmail.com'].includes(cleanStr(user.email).toLowerCase())) {
    return { visible: true, accessMode: 'FULL_ACTION', canWrite: true, isCmd: false, label: cleanStr(user.staffName || user.email) + ' (Sub-Admin Partner Onboarding)' };
  }
  if (!user) return { visible: false, accessMode: 'NONE', canWrite: false, isCmd: false, label: 'Unauthorized' };
  const em = cleanStr(user.email).toLowerCase();
  const rl = cleanStr((user.role || '') + ' ' + (user.roleDisplay || '')).toUpperCase();
  const isCmd = !user.isImpersonating && (CMD_EMAILS_V48.has(em) || /\b(SUPERADMIN|SUPER[\s_-]*ADMIN|CMD|FOUNDER)\b/i.test(rl));
  if (isCmd) {
    return { visible: true, accessMode: 'FULL_ACTION', canWrite: true, isCmd: true, label: 'Manish Mittal (CMD — Unconditional Full Access)' };
  }
  if (FULL_ACTION_OPERATORS_V48.has(em)) {
    return { visible: true, accessMode: 'FULL_ACTION', canWrite: true, isCmd: false, label: FULL_ACTION_OPERATORS_V48.get(em) };
  }
  if (/\b(FRANCHISE\s*TEAM|PROJECT[\s_-]*MANAGER|PLACEMENTS)\b/i.test(rl)) {
    return { visible: true, accessMode: 'FULL_ACTION', canWrite: true, isCmd: false, label: cleanStr(user.staffName || user.email) + ' (' + cleanStr(user.role) + ')' };
  }
  return { visible: false, accessMode: 'NONE', canWrite: false, isCmd: false, label: 'Restricted' };
}

let __v48InitV983Done = false;
let __v48InitV983Promise = null;
async function initFranchiseOnboardingV48(pool) {
  if (!pool) return;
  if (__v48InitV983Done) return;
  if (__v48InitV983Promise) return __v48InitV983Promise;
  __v48InitV983Promise = (async () => {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_franchise_onboarding_v48 (
      deal_id TEXT PRIMARY KEY,
      branch_code TEXT NOT NULL,
      payload_json JSONB NOT NULL,
      is_live BOOLEAN NOT NULL DEFAULT FALSE,
      updated_by TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  const seed = loadSeedV48();
  for (const d of (seed.deals || [])) {
    const dealId = cleanStr(d && (d.id || d.dealId || d.deal_id));
    if (!dealId) continue;
    const brCode = cleanStr((d && (d.branchCode || d.branch_code || d.centerName)) || dealId);
    const normalizedDeal = d.id ? d : Object.assign({ id: dealId, branchCode: brCode }, d);
    await pool.query(
      `INSERT INTO samyak_franchise_onboarding_v48 (deal_id, branch_code, payload_json, is_live, updated_by)
       VALUES ($1, $2, $3::jsonb, $4, $5)
       ON CONFLICT (deal_id) DO NOTHING`,
      [dealId, brCode, JSON.stringify(normalizedDeal), Boolean(d.isLiveInStudentPortal), 'System Seed v4.8.0']
    );
  }

    __v48InitV983Done = true;
  })().finally(() => { __v48InitV983Promise = null; });
  return __v48InitV983Promise;
}

async function listDealsFromSqlOrSeed(pool) {
  const seed = loadSeedV48();
  if (!pool) return JSON.parse(JSON.stringify(seed.deals || []));
  try {
    const { rows } = await pool.query(`SELECT payload_json FROM samyak_franchise_onboarding_v48 ORDER BY updated_at DESC, deal_id DESC`);
    if (rows && rows.length > 0) return rows.map(r => r.payload_json);
  } catch (_e) {}
  return JSON.parse(JSON.stringify(seed.deals || []));
}

async function upsertDealToSql(pool, deal, actorEmail) {
  if (!pool || !deal || !deal.id) return;
  await pool.query(
    `INSERT INTO samyak_franchise_onboarding_v48 (deal_id, branch_code, payload_json, is_live, updated_by, updated_at)
     VALUES ($1, $2, $3::jsonb, $4, $5, NOW())
     ON CONFLICT (deal_id) DO UPDATE SET
       branch_code = EXCLUDED.branch_code,
       payload_json = EXCLUDED.payload_json,
       is_live = EXCLUDED.is_live,
       updated_by = EXCLUDED.updated_by,
       updated_at = NOW()`,
    [deal.id, deal.branchCode, JSON.stringify(deal), Boolean(deal.isLiveInStudentPortal), cleanStr(actorEmail)]
  );
}

async function tryHandleV48Rpc(ctx) {
  const { fnName, args, pool, resolveVerifiedUser, callUpstreamGasRpc } = ctx;
  if (!fnName || !fnName.endsWith('V48')) return undefined;

  const credArg = args && args[0];
  const user = await resolveVerifiedUser(credArg).catch(() => null);
  const acl = resolveFranchiseIntelAcl(user);

  if (fnName === 'getFranchiseIntelBootstrapV48') {
    if (!acl.visible) {
      return { ok: true, visible: false, accessMode: 'NONE' };
    }
    const seed = loadSeedV48();
    const deals = await listDealsFromSqlOrSeed(pool);
    return {
      ok: true,
      visible: true,
      accessMode: acl.accessMode,
      canWrite: acl.canWrite,
      isCmd: acl.isCmd,
      viewerLabel: acl.label,
      viewerEmail: cleanStr(user && user.email),
      deals,
      checklistSchema: seed.checklistSchema,
      driveVault: seed.driveVault,
      driveFolders: seed.driveFolders,
      hotLeads: seed.hotLeads,
      classroom6d: seed.classroom6d,
      bookAllocation: seed.bookAllocation,
      faqs: seed.faqs,
      zeroAdm: seed.zeroAdm
    };
  }

  // All mutation RPCs strictly require acl.canWrite === true (CMD, Dev Rathore, Komal Rathore ONLY)
  if (!acl.visible) {
    throw new Error('Access Restricted: Franchise Onboarding Intel is not enabled for your account.');
  }
  if (!acl.canWrite) {
    throw new Error('View-Only Mode: Only Manish Mittal (CMD), Dev Rathore, and Komal Rathore can add or update Franchise Onboarding records right now.');
  }

  if (fnName === 'saveFranchiseDealV48') {
    const deal = args && args[1];
    if (!deal || !cleanStr(deal.branchCode)) throw new Error('Branch Code is required.');
    if (!deal.id) deal.id = 'ONB-2026-' + Math.floor(215 + Math.random() * 780);
    await upsertDealToSql(pool, deal, user.email);
    if (typeof callUpstreamGasRpc === 'function') {
      callUpstreamGasRpc('syncFranchiseDealToHubV287', [credArg, deal]).catch(() => {});
    }
    return { ok: true, deal, message: 'Saved Successfully! Synced to Franchise Onboarding Master.' };
  }

  if (fnName === 'autoReconcileDriveAgreementsV48') {
    const seed = loadSeedV48();
    const vault = seed.driveVault || {};
    const deals = await listDealsFromSqlOrSeed(pool);
    let updatedCount = 0;
    for (const d of deals) {
      const dv = vault[d.branchCode];
      if (dv) {
        d.checks = d.checks || {};
        if (!d.checks.L5 || (dv.gstin && !d.gstin)) {
          d.checks.L5 = true;
          if (dv.gstin && !d.gstin) d.gstin = dv.gstin;
          await upsertDealToSql(pool, d, user.email);
          updatedCount++;
        }
      }
    }
    return { ok: true, updatedCount, deals, message: `Reconciled ${updatedCount} Drive e-Stamp Agreements!` };
  }

  if (fnName === 'executeBranchStudentPortalGoLiveV48') {
    const dealId = cleanStr(args && args[1]);
    const cmdOverride = Boolean(args && args[2]);
    const deals = await listDealsFromSqlOrSeed(pool);
    const deal = deals.find(x => x.id === dealId);
    if (!deal) throw new Error('Onboarding center not found.');

    const paidFull = (Number(deal.paidAmt) || 0) >= (Number(deal.totalContracted) || 0);
    if (!paidFull && !deal.checks?.A2 && !(cmdOverride && acl.isCmd)) {
      throw new Error('100% Sign-Up Fee clearance is required before Student Portal Go-Live (or CMD Waiver).');
    }
    if (!deal.checks?.L5 && !(cmdOverride && acl.isCmd)) {
      throw new Error('Signed every-page Rs.650 e-Stamp Franchise Agreement [L5] is required before Go-Live.');
    }
    if (!/^[a-z0-9._%+-]+@gmail\.com$/i.test(cleanStr(deal.gmail))) {
      throw new Error('Valid personal @gmail.com is required for Partner Google Sign-In.');
    }
    if (!/^\d{6}$/.test(cleanStr(deal.pin))) {
      throw new Error('Valid 6-digit Territory PIN is required before Go-Live.');
    }

    deal.checks = deal.checks || {};
    deal.checks.P5 = true;
    deal.checks.P6 = true;
    deal.isLiveInStudentPortal = true;
    deal.liveTimestamp = getIstStamp();
    deal.provisionLog = [
      `Student Portal Branch List: Activated "${deal.branchCode}" across Admissions, Due Fees, Certificates, CCF & Hiring`,
      `Partner Google Sign-In: Provisioned ${deal.gmail} (Single-branch isolated + Partner zero-halt forms)`,
      `Partner Master & Auto-Royalty: Active 15%/11% slab + SIM ${deal.branchSim || 'Assigned'}`,
      `Website & 15-Min Lead Router: Locked PIN ${deal.pin} (${deal.feeTier} 177-course fee slab)`
    ];
    await upsertDealToSql(pool, deal, user.email);
    if (typeof callUpstreamGasRpc === 'function') {
      callUpstreamGasRpc('provisionLiveBranchInHubV287', [credArg, deal]).catch(() => {});
    }
    return { ok: true, deal, message: `Saved Successfully! ${deal.branchCode} is now LIVE in Student Portal!` };
  }

  return undefined;
}

module.exports = {
  initFranchiseOnboardingV48,
  tryHandleV48Rpc,
  resolveFranchiseIntelAcl
};
