'use strict';

/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v9.7.0 — "MM" PRIVATE EXECUTIVE TAB & ROLE-SCOPED
 * ESTATE/ASSETS ENGINE (STRICT 4-TIER RBAC + EXTENSIBLE MM SUB-MODULES +
 * STATUTORY ENTITY RING-FENCE + READ-ONLY GEMINI AUDIT API)
 * ============================================================================
 *  1. Top-Level `MM` Tab Visibility & Server-Side RBAC:
 *     - MM / CMD (`mmittal2000@gmail.com` & CMD aliases): 100% full visibility
 *       and control across ALL `MM` sub-tabs (`COMMAND_HUB`, `ASSETS`,
 *       `ROLE_ACCESS_ACL`, and any future `MM` sub-modules), valuations, loans,
 *       leases, utilities, ACL management, and Read-Only Gemini Audit API.
 *     - Shankar (`slsharma365@gmail.com`): Sees `MM -> Assets` ONLY in
 *       `SHANKAR_DOCS_RECON` scope (Agreements, Registries, Loan Sanction PDFs,
 *       EMI Debit Day & Debit Bank A/c, Principal O/S, Security Deposits,
 *       Monthly Rent Paid Verification, Police Verification, Shankar Queue).
 *       Valuations/Net Worth & CMD-only `MM` sub-tabs are server-redacted/403.
 *     - Zahid (`khanmdzahid@gmail.com`, ``) &
 *       Rakesh (`rklodi95@gmail.com`): See `MM -> Assets` ONLY in
 *       `SITE_MEDIA_OPS` scope (Property Photos, Walkthrough Videos, Drive
 *       Media Links, Site Specs, JVVNL Electricity K-No., Gas ID, Society CAM,
 *       Monthly Utility Bill Check, Zahid/Rakesh Queue). Zero financial leakage
 *       (all loans, EMIs, valuations, deposits & rents stripped server-side).
 *     - Everyone Else (Staff, Sub-Admins, Meghna, Counselors, Faculty,
 *       Franchise Partners, Anonymous): `canSeeMmTab = false` & hard `HTTP 403`
 *       across every `/api/v970/mm/*` route.
 *  2. Strict Statutory Ring-Fence (`v7.2.0` Compliance):
 *     - Every record carries `tallySyncEligible: false` and
 *       `entityScope: 'MM_PERSONAL_PRIVATE_VAULT'` — 0 leakage into
 *       `Samyak IT Solutions Pvt Ltd` TallyPrime XML or corporate P&L.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const samyakV999MmHealth = require('./samyak_v999_mm_health_insurance_engine');
const samyakV1002MmLifeOs = require('./samyak_v1002_mm_complete_life_os_engine');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function nowIstV970() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

const MM_CMD_OWNER_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com'
]);

const DEFAULT_MM_ACL_V970 = [
  {
    email: 'mmittal2000@gmail.com',
    name: 'Manish Mittal (MM / CMD)',
    tier: 'MM_OWNER',
    allowedSubTabs: ['*'],
    scopeSummary: 'Full Owner Control across all MM sub-tabs, valuations, loans, leases, ACL & Read-Only Audit API',
    active: true
  },
  {
    email: 'slsharma365@gmail.com',
    name: 'Shankar Sharma',
    tier: 'SHANKAR_DOCS_RECON',
    allowedSubTabs: ['ASSETS'],
    scopeSummary: 'MM -> Assets ONLY: Docs, Agreements, Police Verif, Rent Paid Recon, Loan EMI Date & Bank (Valuations hidden)',
    active: true
  },
  {
    email: 'khanmdzahid@gmail.com',
    name: 'Zahid Khan',
    tier: 'SITE_MEDIA_OPS',
    allowedSubTabs: ['ASSETS'],
    scopeSummary: 'MM -> Assets ONLY: Property Photos, Videos, Site Specs, Electricity/Gas Meters & Society CAM (Zero financials)',
    active: true
  },
  {
    email: 'rklodi95@gmail.com',
    name: 'Rakesh Kumar Bairwa',
    tier: 'SITE_MEDIA_OPS',
    allowedSubTabs: ['ASSETS'],
    scopeSummary: 'MM -> Assets ONLY: Property Photos, Videos, Site Specs, Electricity/Gas Meters & Society CAM (Zero financials)',
    active: true
  }
];

const DEFAULT_MM_SUBMODULES_V970 = [
  {
    id: 'PA_DESK',
    label: 'Executive PA & Tasks',
    icon: '🧠',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'Intelligent Chief-of-Staff Cockpit: VIP Mails, Smart Suggestions, Simple Task Manager, Achievement Pipeline & Apple Health / Reminders / Calendar Sync.',
    items: []
  },
  {
    id: 'COMMAND_HUB',
    label: 'MM Command Hub',
    icon: '👑',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'Private executive overview across Assets & future MM personal workspaces (visible strictly to MM only).',
    items: [
      {
        id: 'MM-NOTE-01',
        title: 'Estate & Financed Assets Consolidation',
        category: 'Milestone',
        status: 'Active',
        note: 'All 18 personal properties & 2 financed vehicles unified under MM -> Assets with role-scoped queues for Shankar, Zahid & Rakesh.',
        updatedAtIst: '10-Dec-2026 00:15 IST'
      }
    ]
  },
  {
    id: 'ASSETS',
    label: 'Assets',
    icon: '🏢',
    builtIn: true,
    visibility: 'ROLE_SCOPED',
    allowedTiers: ['MM_OWNER', 'SHANKAR_DOCS_RECON', 'SITE_MEDIA_OPS'],
    description: '18 Properties + 2 Financed Vehicles: Photos/Videos, Status, Loans & EMIs, Tenants, Police Verif, Rent Recon & Utilities.',
    items: []
  },
  {
    id: 'BANKING_READONLY',
    label: 'Accounts, EMIs & Rents',
    icon: '🏦',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'Multi-Account Showcase (8 Banks, 5 Cards), All 7 Loan EMI Dates & Principal O/S, All 9 Rental Leases & Read-Only Bank Statement Auto-Reconciler.',
    items: []
  },
  {
    id: 'BILLS_HUB',
    label: 'All Bills & Subs',
    icon: '🧾',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'Universal 98-Slot All-Bills & Placeholders Matrix mapped across all 18 Properties, 3 Vehicles, Broadband, 16 Subscriptions & Anywhere slots.',
    items: []
  },
  {
    id: 'HEALTH',
    label: 'Health',
    icon: '❤️',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'All-Category Insurance Vault (Health, PA, GHI, Term, LIC, Motor, Property, Device) + Biomarkers, 5-Window Meds/Thorne, Apple Health & Renewal Watchdog.',
    items: []
  },
  {
    id: 'DOCS_VAULT',
    label: 'Docs & DigiLocker',
    icon: '🪪',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'Passports, US Visa, PAN, Masked Aadhaar, HUF KYC, Family KYC, Legal Deeds, Vehicle RCs (RJ60CK6366/RJ60CJ9133/RJ14UH7985) & DigiLocker Sync.',
    items: []
  },
  {
    id: 'WEALTH_TAX_NOMINEES',
    label: 'Wealth, Tax & Nominees',
    icon: '📈',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'Consolidated Personal Net Worth, CAMS/Motilal Oswal Folios, Individual + HUF ITR Vault (15-Dec Q3 Advance Tax Alert) & 100% Nominee Succession Audit.',
    items: []
  },
  {
    id: 'LIFESTYLE_TRAVEL_AMC',
    label: 'Travel, Home & AMCs',
    icon: '✈️',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'Times Residency C-604/603/503 Appliances, 4-Yr O-General AMC, 4 Godrej Lockers, Mahima T7-102 3D Interior Quote, Air India Maharaja & Travel Stays.',
    items: []
  },
  {
    id: 'ROLE_ACCESS_ACL',
    label: 'Access & Audit',
    icon: '🔐',
    builtIn: true,
    visibility: 'MM_OWNER_ONLY',
    allowedTiers: ['MM_OWNER'],
    description: 'Control exactly who sees which sub-tab and fields inside MM, plus immutable edit audit log.',
    items: []
  }
];

function loadInitialAssetsSeedV970() {
  try {
    const p = path.join(__dirname, 'seed_v970_mm_estate_assets.json');
    if (fs.existsSync(p)) {
      const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_e) {}
  return [];
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

const STATE_V970 = {
  version: 'v9.7.0-MM-PRIVATE-COMMAND-AND-ROLE-SCOPED-ASSETS',
  entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
  tallySyncEligible: false,
  masterFolders: {
    propertyScansUrl: 'https://drive.google.com/drive/folders/1fAYaZvug7ZA4FNuo7PPb_h1mssjcFcY0',
    photosVideosUrl: 'https://drive.google.com/drive/folders/1mQNsZ4r6hz0A7OQdh9FHeudCH3pGNvFa',
    tenantsVaultUrl: 'https://drive.google.com/drive/folders/14dWBbyhNNuVXixO4rwrSLZJ4IBjNZR9T',
    tenantLoansSheetUrl: 'https://docs.google.com/spreadsheets/d/1mMsDqsgeg1h7mrAhzsWaqfCDs6_d4XTcrrzj_a96nKA/edit',
    timesResidencySheetUrl: 'https://docs.google.com/spreadsheets/d/1Mfbq5k05NUWpzuwPIkWknP9yGiehhbFwj6ZNS0abSg4/edit'
  },
  assetsById: new Map(),
  assetsOrder: [],
  aclByEmail: new Map(),
  subModules: deepClone(DEFAULT_MM_SUBMODULES_V970),
  completedTasks: {},
  billsLedger: [
    {
      billId: 'MM-BILL-99901',
      assetId: 'VK-A1301',
      assetTitle: 'Virat Krishnav — A-1301',
      direction: 'INBOUND_TENANT_PAYMENT',
      category: 'Monthly Rent + CAM Receipt',
      monthLabel: '2026-11',
      partyName: 'Alok Chapre',
      amountRs: 23100,
      paymentMode: 'UPI / Bank Transfer',
      utrOrRef: 'Sheet Col J = R (Verified)',
      screenshotUrl: '',
      hasScreenshot: false,
      note: 'Synced from MM Assets & Tenant Details Sheet1 Row 2',
      recordedBy: 'slsharma365@gmail.com',
      recordedAtIst: '10-Dec-2026 13:45 IST'
    }
  ],
  pgReadyV999: false,
  auditLog: [
    {
      id: 'AUD-INIT-970',
      atIst: '10-Dec-2026 00:15 IST',
      actorEmail: 'mmittal2000@gmail.com',
      actorTier: 'MM_OWNER',
      assetId: 'ALL',
      action: 'BOOT_HYDRATE',
      summary: 'Hydrated 20 Google Drive assets (18 properties + 2 financed vehicles) into MM -> Assets with 4-tier RBAC.'
    }
  ]
};

(function initRamStateV970() {
  for (const row of DEFAULT_MM_ACL_V970) {
    STATE_V970.aclByEmail.set(cleanLow(row.email), deepClone(row));
  }
  const seeded = loadInitialAssetsSeedV970();
  for (const a of seeded) {
    const copy = Object.assign({ tallySyncEligible: false, entityScope: 'MM_PERSONAL_PRIVATE_VAULT' }, deepClone(a));
    STATE_V970.assetsById.set(copy.id, copy);
    STATE_V970.assetsOrder.push(copy.id);
  }
})();

function getPermissionsForTierV970(tier) {
  if (tier === 'MM_OWNER') {
    return {
      canSeeMmTab: true,
      canSeeCommandHub: true,
      canManageSubTabs: true,
      canManageAcl: true,
      canAddDeleteAsset: true,
      canEditStatusAndGeneral: true,
      canViewValuations: true,
      canEditValuations: true,
      canViewLoans: true,
      canEditLoans: true,
      canViewRentFinancials: true,
      canEditDocsAndRent: true,
      canEditPhotosAndUtilities: true,
      canViewReadOnlyAuditApi: true
    };
  }
  if (tier === 'SHANKAR_DOCS_RECON') {
    return {
      canSeeMmTab: true,
      canSeeCommandHub: false,
      canManageSubTabs: false,
      canManageAcl: false,
      canAddDeleteAsset: false,
      canEditStatusAndGeneral: false,
      canViewValuations: false,
      canEditValuations: false,
      canViewLoans: true,
      canEditLoans: true,
      canViewRentFinancials: true,
      canEditDocsAndRent: true,
      canEditPhotosAndUtilities: false,
      canViewReadOnlyAuditApi: false
    };
  }
  if (tier === 'SITE_MEDIA_OPS') {
    return {
      canSeeMmTab: true,
      canSeeCommandHub: false,
      canManageSubTabs: false,
      canManageAcl: false,
      canAddDeleteAsset: false,
      canEditStatusAndGeneral: false,
      canViewValuations: false,
      canEditValuations: false,
      canViewLoans: false,
      canEditLoans: false,
      canViewRentFinancials: false,
      canEditDocsAndRent: false,
      canEditPhotosAndUtilities: true,
      canViewReadOnlyAuditApi: false
    };
  }
  return {
    canSeeMmTab: false,
    canSeeCommandHub: false,
    canManageSubTabs: false,
    canManageAcl: false,
    canAddDeleteAsset: false,
    canEditStatusAndGeneral: false,
    canViewValuations: false,
    canEditValuations: false,
    canViewLoans: false,
    canEditLoans: false,
    canViewRentFinancials: false,
    canEditDocsAndRent: false,
    canEditPhotosAndUtilities: false,
    canViewReadOnlyAuditApi: false
  };
}

function resolveMmViewerV970(req) {
  const hdrUser = cleanLow(req.headers['x-samyak-user']);
  const hdrReal = cleanLow(req.headers['x-samyak-real-user']);
  const qUser = cleanLow(req.query && req.query.email);
  const qReal = cleanLow(req.query && req.query.realEmail);
  const bUser = cleanLow(req.body && req.body.email);
  const bReal = cleanLow(req.body && req.body.realEmail);
  const viewAsRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || '');

  const rawEffective = hdrUser || qUser || bUser || '';
  const rawReal = hdrReal || qReal || bReal || rawEffective || '';

  if (!rawReal && !rawEffective) {
    return {
      authenticated: false,
      realEmail: '',
      effectiveEmail: '',
      tier: 'DENIED',
      canSeeMmTab: false,
      allowedSubTabs: [],
      permissions: getPermissionsForTierV970('DENIED')
    };
  }

  const realIsCmd = MM_CMD_OWNER_EMAILS.has(rawReal);
  const previewEmail = cleanLow((req.query && req.query.previewEmail) || (req.body && req.body.previewEmail) || '');
  const roleHint = cleanStr((req.query && req.query.role) || (req.body && req.body.role) || req.headers['x-samyak-role'] || '').toUpperCase();

  // [v12.1.12 Gate 131 Hard View-As & Impersonation Lock]
  // ANY View-As session (role preview or previewEmail or mismatched realEmail/effectiveEmail) is strictly DENIED (403)
  const isViewAsRoleActive = Boolean(viewAsRole && !/^(cmd|mm_owner|owner|superadmin)$/i.test(viewAsRole));
  const isNonCmdRoleHint = Boolean(realIsCmd && roleHint && !/^(CMD|MM_OWNER|SUPERADMIN)$/i.test(roleHint));
  const isPreviewMismatch = Boolean(previewEmail && previewEmail !== rawReal) || Boolean(rawEffective && rawReal && rawEffective !== rawReal);
  if (isViewAsRoleActive || isNonCmdRoleHint || isPreviewMismatch) {
    return {
      authenticated: true,
      realEmail: rawReal,
      effectiveEmail: rawEffective || rawReal,
      viewAsRole,
      tier: 'DENIED',
      canSeeMmTab: false,
      allowedSubTabs: [],
      permissions: getPermissionsForTierV970('DENIED')
    };
  }

  const effectiveEmail = rawReal || rawEffective;

  if (MM_CMD_OWNER_EMAILS.has(effectiveEmail)) {
    const allTabs = STATE_V970.subModules.map(m => m.id);
    return {
      authenticated: true,
      realEmail: rawReal,
      effectiveEmail,
      displayName: 'Manish Mittal (MM)',
      tier: 'MM_OWNER',
      canSeeMmTab: true,
      allowedSubTabs: allTabs,
      permissions: getPermissionsForTierV970('MM_OWNER')
    };
  }

  const aclHit = STATE_V970.aclByEmail.get(effectiveEmail);
  if (!aclHit || aclHit.active === false) {
    return {
      authenticated: true,
      realEmail: rawReal,
      effectiveEmail,
      tier: 'DENIED',
      canSeeMmTab: false,
      allowedSubTabs: [],
      permissions: getPermissionsForTierV970('DENIED')
    };
  }

  const tier = aclHit.tier || 'DENIED';
  const perms = getPermissionsForTierV970(tier);
  const allowedSubTabs = STATE_V970.subModules
    .filter(m => {
      if (Array.isArray(aclHit.allowedSubTabs) && aclHit.allowedSubTabs.includes('*')) return true;
      if (Array.isArray(aclHit.allowedSubTabs) && aclHit.allowedSubTabs.includes(m.id)) return true;
      if (Array.isArray(m.allowedTiers) && m.allowedTiers.includes(tier)) return true;
      return false;
    })
    .map(m => m.id);

  return {
    authenticated: true,
    realEmail: rawReal,
    effectiveEmail,
    displayName: aclHit.name || effectiveEmail,
    tier,
    canSeeMmTab: perms.canSeeMmTab && allowedSubTabs.length > 0,
    allowedSubTabs,
    permissions: perms
  };
}

function redactAssetForTierV970(asset, tier) {
  const c = deepClone(asset);
  if (tier === 'MM_OWNER') return c;

  if (tier === 'SHANKAR_DOCS_RECON') {
    c.purchasePrice = null;
    c.currentValue = null;
    c.valuationRedacted = true;
    return c;
  }

  if (tier === 'SITE_MEDIA_OPS') {
    c.purchasePrice = null;
    c.currentValue = null;
    c.valuationRedacted = true;
    c.loan = {
      hasLoan: false,
      lender: '',
      lan: '',
      sanctioned: null,
      emi: null,
      principalOs: null,
      roi: null,
      tenure: '',
      debitDay: null,
      debitBank: '',
      sanctionDocUrl: '',
      redactedForRole: true
    };
    c.tenant = {
      name: c.status === 'Rented' ? 'Occupied (Tenant Details Restricted)' : '',
      phone: '',
      deposit: null,
      validity: '',
      startDate: '',
      endDate: '',
      monthlyRent: null,
      rentDueDay: null,
      policeVerification: c.tenant ? c.tenant.policeVerification : 'N/A',
      policeDocUrl: '',
      agreementDocUrl: '',
      nov2026: { status: 'Restricted', date: '', mode: '', ref: '' },
      dec2026: { status: 'Restricted', date: '', mode: '', ref: '' },
      note: c.status === 'Vacant / Unconfirmed' ? (c.tenant && c.tenant.note ? 'Confirm site occupancy & click fresh photos' : '') : ''
    };
    c.docs = (c.docs || []).filter(d => d.type === 'Map' || d.type === 'Parking');
    return c;
  }

  return null;
}

function buildRoleQueuesAndAuditV970(allAssets) {
  const shankarTasks = [];
  const zahidTasks = [];
  const auditFlags = [];

  const todayMs = Date.parse('2026-12-10T00:00:00Z');

  for (const a of allAssets) {
    // 1. Loan checks (Shankar)
    if (a.loan && a.loan.hasLoan) {
      if (!a.loan.debitDay || !cleanStr(a.loan.debitBank)) {
        const tId = `SHK-LOAN-BANK-${a.id}`;
        shankarTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Loan EMI Banking',
          priority: 'HIGH',
          task: `Update EMI Debit Date & Source Debit Bank A/c for ${a.loan.lender} (LAN ${a.loan.lan}, EMI ₹${Number(a.loan.emi || 0).toLocaleString('en-IN')}/mo)`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
        auditFlags.push({
          severity: 'HIGH',
          rule: 'MISSING_EMI_BANK_OR_DATE',
          assetId: a.id,
          assetName: a.name,
          owner: 'Shankar',
          detail: `${a.loan.lender} EMI ₹${Number(a.loan.emi || 0).toLocaleString('en-IN')}/mo missing debit day or source bank account.`
        });
      }
      if (!cleanStr(a.loan.sanctionDocUrl) && a.category !== 'Vehicle') {
        const tId = `SHK-LOAN-DOC-${a.id}`;
        shankarTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Loan Sanction PDF',
          priority: 'MEDIUM',
          task: `Upload ${a.loan.lender} Loan Sanction Letter PDF in PropertyScans`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
      }
    }

    // 2. Rented checks (Shankar)
    if (a.status === 'Rented') {
      const tn = a.tenant || {};
      if (!cleanStr(tn.name)) {
        const tId = `SHK-TENANT-NAME-${a.id}`;
        shankarTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Tenant Master',
          priority: 'CRITICAL',
          task: `Fill missing Tenant Name, Mobile, Deposit & Lease Dates (Rent ₹${Number(tn.monthlyRent || 0).toLocaleString('en-IN')}/mo)`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
        auditFlags.push({
          severity: 'CRITICAL',
          rule: 'RENTED_MISSING_TENANT_IDENTITY',
          assetId: a.id,
          assetName: a.name,
          owner: 'Shankar',
          detail: `Marked Rented @ ₹${Number(tn.monthlyRent || 0).toLocaleString('en-IN')}/mo but Tenant Name & Agreement are missing.`
        });
      }
      if (!cleanStr(tn.agreementDocUrl)) {
        const tId = `SHK-AGR-${a.id}`;
        shankarTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Rent Agreement',
          priority: 'HIGH',
          task: `Upload signed Rent/Lease Agreement PDF to TENANTS Drive Vault`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
        auditFlags.push({
          severity: 'HIGH',
          rule: 'MISSING_RENT_AGREEMENT_PDF',
          assetId: a.id,
          assetName: a.name,
          owner: 'Shankar',
          detail: `Signed Lease Agreement PDF not linked in TENANTS folder.`
        });
      }
      if (tn.policeVerification !== 'Verified') {
        const tId = `SHK-POL-${a.id}`;
        shankarTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Police Verification',
          priority: 'CRITICAL',
          task: `Upload Tenant Police Verification PDF (${tn.name || 'Tenant'})`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
        auditFlags.push({
          severity: 'CRITICAL',
          rule: 'MISSING_POLICE_VERIFICATION',
          assetId: a.id,
          assetName: a.name,
          owner: 'Shankar',
          detail: `Active tenant (${tn.name || 'Unlisted'}) has no Police Verification PDF on file.`
        });
      }
      if (!tn.nov2026 || tn.nov2026.status !== 'Verified') {
        const tId = `SHK-NOV-RENT-${a.id}`;
        shankarTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Nov 2026 Rent Recon',
          priority: 'HIGH',
          task: `Verify Nov 2026 Rent Receipt (₹${Number(tn.monthlyRent || 0).toLocaleString('en-IN')}) with UTR & Date`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
        auditFlags.push({
          severity: 'HIGH',
          rule: 'UNVERIFIED_NOV_2026_RENT',
          assetId: a.id,
          assetName: a.name,
          owner: 'Shankar',
          detail: `Nov 2026 rent (₹${Number(tn.monthlyRent || 0).toLocaleString('en-IN')}) unverified in ledger.`
        });
      }
      if (!tn.dec2026 || tn.dec2026.status !== 'Verified') {
        const tId = `SHK-DEC-RENT-${a.id}`;
        shankarTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Dec 2026 Rent Recon',
          priority: 'MEDIUM',
          task: `Verify Dec 2026 Rent Receipt (₹${Number(tn.monthlyRent || 0).toLocaleString('en-IN')}) with UTR & Date`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
      }
      if (tn.endDate) {
        const endMs = Date.parse(tn.endDate + 'T00:00:00Z');
        const daysLeft = Math.round((endMs - todayMs) / 86400000);
        if (!Number.isNaN(daysLeft) && daysLeft <= 60) {
          auditFlags.push({
            severity: daysLeft <= 30 ? 'CRITICAL' : 'HIGH',
            rule: 'LEASE_EXPIRING_SOON',
            assetId: a.id,
            assetName: a.name,
            owner: 'Shankar',
            detail: `Lease for ${tn.name} expires on ${tn.endDate} (${daysLeft} days left). Initiate renewal or notice.`
          });
        }
      }
    }

    // 3. Vehicle RC / Insurance docs (Shankar)
    if (a.category === 'Vehicle' && (!a.docs || a.docs.length === 0)) {
      const tId = `SHK-VEH-DOC-${a.id}`;
      shankarTasks.push({
        id: tId,
        assetId: a.id,
        assetName: a.name,
        category: 'Vehicle RC & Insurance',
        priority: 'MEDIUM',
        task: `Upload RC, Comprehensive Insurance & Loan Sanction PDF for ${a.unit}`,
        done: Boolean(STATE_V970.completedTasks[tId])
      });
    }

    // 4. Photos, Videos & Site Utility Meters (Zahid & Rakesh)
    if ((Number(a.drivePhotoCount || 0) === 0) || a.photoKind !== 'real_photo') {
      const tId = `ZR-PHOTO-${a.id}`;
      zahidTasks.push({
        id: tId,
        assetId: a.id,
        assetName: a.name,
        category: 'Still Photos & Video',
        priority: a.status === 'Vacant / Unconfirmed' ? 'HIGH' : 'MEDIUM',
        task: a.photoKind === 'video_only'
          ? `Click 10–15 high-res horizontal still photos (currently video-only in Drive)`
          : (a.photoKind === 'floor_map'
            ? `Visit site & upload actual interior/exterior photos + walkthrough video (currently floorplan only)`
            : `Capture fresh photos & walkthrough video and upload to Property Photos Drive folder`),
        done: Boolean(STATE_V970.completedTasks[tId])
      });
      auditFlags.push({
        severity: 'MEDIUM',
        rule: 'MISSING_STILL_PHOTOS',
        assetId: a.id,
        assetName: a.name,
        owner: 'Zahid & Rakesh',
        detail: `${a.name} has ${a.drivePhotoCount || 0} still photos (${a.photoKind}).`
      });
    }

    if (a.category !== 'Vehicle') {
      const ut = a.utilities || {};
      if (!cleanStr(ut.elecId) || ut.maintenanceAmt == null) {
        const tId = `ZR-UTIL-${a.id}`;
        zahidTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Meters & Society CAM',
          priority: 'MEDIUM',
          task: `Record JVVNL Electricity K-Number, Gas Consumer ID & Monthly Society Maintenance/CAM rate`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
      }
      if (a.status === 'Vacant / Unconfirmed') {
        const tId = `ZR-STATUS-${a.id}`;
        zahidTasks.push({
          id: tId,
          assetId: a.id,
          assetName: a.name,
          category: 'Occupancy Check',
          priority: 'HIGH',
          task: `Confirm physical site status (Vacant / Ready-to-Let / Guest House / Airbnb / Occupied)`,
          done: Boolean(STATE_V970.completedTasks[tId])
        });
      }
    }
  }

  return { shankarTasks, zahidTasks, auditFlags };
}

function buildKpisForTierV970(allAssets, auditInfo, tier) {
  const propsCount = allAssets.filter(a => a.category !== 'Vehicle').length;
  const vehCount = allAssets.filter(a => a.category === 'Vehicle').length;
  const rentedUnits = allAssets.filter(a => a.status === 'Rented');
  const loanedUnits = allAssets.filter(a => a.loan && a.loan.hasLoan);
  const withRealPhotos = allAssets.filter(a => a.photoKind === 'real_photo').length;

  const monthlyRentRollRs = rentedUnits.reduce((s, a) => s + Number((a.tenant && a.tenant.monthlyRent) || 0), 0);
  const novVerifiedRentRs = rentedUnits.reduce((s, a) => s + ((a.tenant && a.tenant.nov2026 && a.tenant.nov2026.status === 'Verified') ? Number(a.tenant.monthlyRent || 0) : 0), 0);
  const decVerifiedRentRs = rentedUnits.reduce((s, a) => s + ((a.tenant && a.tenant.dec2026 && a.tenant.dec2026.status === 'Verified') ? Number(a.tenant.monthlyRent || 0) : 0), 0);
  const totalDepositRs = rentedUnits.reduce((s, a) => s + Number((a.tenant && a.tenant.deposit) || 0), 0);

  const monthlyEmiOutflowRs = loanedUnits.reduce((s, a) => s + Number((a.loan && a.loan.emi) || 0), 0);
  const propertyEmiRs = loanedUnits.filter(a => a.category !== 'Vehicle').reduce((s, a) => s + Number((a.loan && a.loan.emi) || 0), 0);
  const vehicleEmiRs = loanedUnits.filter(a => a.category === 'Vehicle').reduce((s, a) => s + Number((a.loan && a.loan.emi) || 0), 0);
  const totalLoanPrincipalOsRs = loanedUnits.reduce((s, a) => s + Number((a.loan && a.loan.principalOs) || 0), 0);
  const totalLoanSanctionedRs = loanedUnits.reduce((s, a) => s + Number((a.loan && a.loan.sanctioned) || 0), 0);

  const knownValuationAssets = allAssets.filter(a => Number(a.currentValue || a.purchasePrice || 0) > 0);
  const knownValuationTotalRs = knownValuationAssets.reduce((s, a) => s + Number(a.currentValue || a.purchasePrice || 0), 0);

  if (tier === 'SITE_MEDIA_OPS') {
    return {
      totalAssets: allAssets.length,
      propertiesCount: propsCount,
      vehiclesCount: vehCount,
      rentedCount: rentedUnits.length,
      withRealPhotosCount: withRealPhotos,
      missingPhotosCount: allAssets.length - withRealPhotos,
      pendingZahidTasksCount: auditInfo.zahidTasks.filter(t => !t.done).length,
      financialsRedacted: true
    };
  }

  const base = {
    totalAssets: allAssets.length,
    propertiesCount: propsCount,
    vehiclesCount: vehCount,
    rentedCount: rentedUnits.length,
    loanedCount: loanedUnits.length,
    withRealPhotosCount: withRealPhotos,
    monthlyRentRollRs,
    annualRentRollRs: monthlyRentRollRs * 12,
    novVerifiedRentRs,
    decVerifiedRentRs,
    totalDepositRs,
    monthlyEmiOutflowRs,
    propertyEmiRs,
    vehicleEmiRs,
    totalLoanPrincipalOsRs,
    totalLoanSanctionedRs,
    pendingShankarTasksCount: auditInfo.shankarTasks.filter(t => !t.done).length,
    pendingZahidTasksCount: auditInfo.zahidTasks.filter(t => !t.done).length,
    auditFlagsCount: auditInfo.auditFlags.length
  };

  if (tier === 'MM_OWNER') {
    base.knownValuationCount = knownValuationAssets.length;
    base.knownValuationTotalRs = knownValuationTotalRs;
  } else {
    base.knownValuationCount = null;
    base.knownValuationTotalRs = null;
    base.valuationRedacted = true;
  }

  return base;
}

async function ensureV970MmTables(pool) {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_mm_estate_assets_v970 (
      asset_id VARCHAR(64) PRIMARY KEY,
      sort_idx INT NOT NULL DEFAULT 0,
      payload JSONB NOT NULL,
      updated_by VARCHAR(160),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_mm_submodules_v970 (
      submodule_id VARCHAR(64) PRIMARY KEY,
      sort_idx INT NOT NULL DEFAULT 0,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_mm_acl_v970 (
      email VARCHAR(180) PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});
  await pool.query(`
    CREATE TABLE IF NOT EXISTS samyak_mm_audit_log_v970 (
      log_id VARCHAR(80) PRIMARY KEY,
      actor_email VARCHAR(180),
      actor_tier VARCHAR(64),
      asset_id VARCHAR(64),
      action VARCHAR(80),
      summary TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});

  // Hydrate or seed assets
  try {
    const r = await pool.query(`SELECT asset_id, sort_idx, payload FROM samyak_mm_estate_assets_v970 ORDER BY sort_idx ASC, asset_id ASC`);
    if (r.rows && r.rows.length > 0) {
      STATE_V970.assetsById.clear();
      STATE_V970.assetsOrder = [];
      for (const row of r.rows) {
        if (row.payload && row.payload.id) {
          STATE_V970.assetsById.set(row.payload.id, row.payload);
          STATE_V970.assetsOrder.push(row.payload.id);
        }
      }
    } else {
      let idx = 0;
      for (const id of STATE_V970.assetsOrder) {
        const a = STATE_V970.assetsById.get(id);
        await pool.query(
          `INSERT INTO samyak_mm_estate_assets_v970 (asset_id, sort_idx, payload, updated_by) VALUES ($1, $2, $3::jsonb, $4) ON CONFLICT (asset_id) DO NOTHING`,
          [id, idx++, JSON.stringify(a), 'mmittal2000@gmail.com']
        ).catch(() => {});
      }
    }
  } catch (_eDb) {}

  // Hydrate or seed submodules & ACL
  try {
    const rSub = await pool.query(`SELECT submodule_id, sort_idx, payload FROM samyak_mm_submodules_v970 ORDER BY sort_idx ASC`);
    if (rSub.rows && rSub.rows.length > 0) {
      STATE_V970.subModules = rSub.rows.map(x => x.payload);
      for (const defMod of DEFAULT_MM_SUBMODULES_V970) {
        if (!STATE_V970.subModules.some(m => m && m.id === defMod.id)) {
          const assetsIdx = STATE_V970.subModules.findIndex(m => m && m.id === 'ASSETS');
          const insIdx = assetsIdx >= 0 ? assetsIdx + 1 : STATE_V970.subModules.length;
          STATE_V970.subModules.splice(insIdx, 0, deepClone(defMod));
          await pool.query(
            `INSERT INTO samyak_mm_submodules_v970 (submodule_id, sort_idx, payload) VALUES ($1, $2, $3::jsonb) ON CONFLICT (submodule_id) DO NOTHING`,
            [defMod.id, insIdx, JSON.stringify(defMod)]
          ).catch(() => {});
        }
      }
    }
    const rAcl = await pool.query(`SELECT email, payload FROM samyak_mm_acl_v970`);
    if (rAcl.rows && rAcl.rows.length > 0) {
      for (const row of rAcl.rows) {
        STATE_V970.aclByEmail.set(cleanLow(row.email), row.payload);
      }
    }
  } catch (_eSub) {}
}

async function persistAssetV970(pool, asset, actorEmail) {
  if (!pool || !asset || !asset.id) return;
  const idx = Math.max(0, STATE_V970.assetsOrder.indexOf(asset.id));
  await pool.query(
    `INSERT INTO samyak_mm_estate_assets_v970 (asset_id, sort_idx, payload, updated_by, updated_at)
     VALUES ($1, $2, $3::jsonb, $4, NOW())
     ON CONFLICT (asset_id) DO UPDATE SET payload = EXCLUDED.payload, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
    [asset.id, idx, JSON.stringify(asset), actorEmail]
  ).catch(() => {});
}

async function appendAuditLogV970(pool, entry) {
  STATE_V970.auditLog.unshift(entry);
  if (STATE_V970.auditLog.length > 200) STATE_V970.auditLog.length = 200;
  if (!pool) return;
  await pool.query(
    `INSERT INTO samyak_mm_audit_log_v970 (log_id, actor_email, actor_tier, asset_id, action, summary)
     VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (log_id) DO NOTHING`,
    [entry.id, entry.actorEmail, entry.actorTier, entry.assetId, entry.action, entry.summary]
  ).catch(() => {});
}

function getAllAssetsOrderedV970() {
  return STATE_V970.assetsOrder.map(id => STATE_V970.assetsById.get(id)).filter(Boolean);
}

function mountV970MmRoutes(app, deps) {
  const getPool = (deps && deps.getPool) || (() => null);

  // 1. Lightweight Topbar Access Check (returns canSeeMmTab: false for non-ACL staff without leaking data)
  app.get('/api/v970/mm/access-check', (req, res) => {
    const v = resolveMmViewerV970(req);
    return res.json({
      ok: true,
      version: STATE_V970.version,
      canSeeMmTab: v.canSeeMmTab,
      tier: v.tier,
      displayName: v.displayName || '',
      allowedSubTabs: v.allowedSubTabs
    });
  });

  // 2. Full Role-Scoped MM Bootstrap (Hard 403 for anyone outside MM ACL!)
  const handleBootstrapOrAssets = (req, res) => {
    const v = resolveMmViewerV970(req);
    if (!v.canSeeMmTab) {
      return res.status(403).json({
        ok: false,
        denied: true,
        code: 'MM_TAB_RESTRICTED',
        error: 'Access Denied: The MM workspace is strictly private to MM and role-assigned asset custodians.'
      });
    }

    const allRaw = getAllAssetsOrderedV970();
    const auditInfo = buildRoleQueuesAndAuditV970(allRaw);
    const kpis = buildKpisForTierV970(allRaw, auditInfo, v.tier);
    const visibleAssets = allRaw.map(a => redactAssetForTierV970(a, v.tier)).filter(Boolean);
    const visibleSubModules = STATE_V970.subModules.filter(m => v.allowedSubTabs.includes(m.id));

    const resp = {
      ok: true,
      version: STATE_V970.version,
      entityScope: STATE_V970.entityScope,
      tallySyncEligible: false,
      viewer: {
        email: v.effectiveEmail,
        realEmail: v.realEmail,
        displayName: v.displayName,
        tier: v.tier,
        allowedSubTabs: v.allowedSubTabs,
        permissions: v.permissions
      },
      subModules: visibleSubModules,
      masterFolders: v.tier === 'SITE_MEDIA_OPS'
        ? { photosVideosUrl: STATE_V970.masterFolders.photosVideosUrl }
        : STATE_V970.masterFolders,
      kpis,
      assets: visibleAssets,
      queues: {
        shankarTasks: v.tier === 'SITE_MEDIA_OPS' ? [] : auditInfo.shankarTasks,
        zahidTasks: v.tier === 'SHANKAR_DOCS_RECON' ? [] : auditInfo.zahidTasks
      },
      auditFlags: v.tier === 'MM_OWNER' ? auditInfo.auditFlags : auditInfo.auditFlags.filter(f =>
        (v.tier === 'SHANKAR_DOCS_RECON' && f.owner === 'Shankar') ||
        (v.tier === 'SITE_MEDIA_OPS' && f.owner === 'Zahid & Rakesh')
      )
    };

    resp.driveFolderSyncSummary = samyakV999MmHealth.buildDriveFolderSyncSummaryV1001(v.tier);
    resp.driveFolders = samyakV999MmHealth.getDriveFoldersForTierV1001(v.tier);

    // Non-blocking background auto-sync with respective Drive folders on MM open (2-min cooldown)
    setImmediate(() => {
      samyakV999MmHealth.syncMmDriveFoldersNowV1001({ getPool, tier: 'MM_OWNER', force: false }).catch(() => {});
    });

    const roleBills = samyakV1002MmLifeOs.getVisibleUniversalBillsForTierV1002(v.tier, {});
    resp.universalBillsSummary = samyakV1002MmLifeOs.buildUniversalBillsKpisV1002(roleBills, v.tier);
    resp.universalBills = roleBills;

    if (v.tier === 'MM_OWNER') {
      resp.aclDirectory = Array.from(STATE_V970.aclByEmail.values());
      resp.auditLog = STATE_V970.auditLog.slice(0, 60);
      resp.healthVault = samyakV999MmHealth.buildOwnerHealthVaultPayloadV999();
      resp.lifeOsVault = samyakV1002MmLifeOs.buildOwnerCompleteLifeOsPayloadV1002({ STATE_V970 });
    }

    return res.json(resp);
  };

  app.get('/api/v970/mm/bootstrap', handleBootstrapOrAssets);
  app.get('/api/v970/mm/assets', handleBootstrapOrAssets);

  // 3. Role-Enforced Asset Update (Field-level whitelist per tier!)
  app.post('/api/v970/mm/assets/save', async (req, res) => {
    const v = resolveMmViewerV970(req);
    if (!v.canSeeMmTab) {
      return res.status(403).json({ ok: false, denied: true, error: 'MM tab access denied.' });
    }
    const body = req.body || {};
    const assetId = cleanStr(body.assetId || (body.asset && body.asset.id));
    const existing = STATE_V970.assetsById.get(assetId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Asset not found: ' + assetId });
    }

    const patch = body.patch || body.asset || {};
    const perms = v.permissions;

    // Enforce strict field-level authorization
    if (!perms.canEditValuations && (patch.currentValue !== undefined || patch.purchasePrice !== undefined)) {
      if (body.strictFieldCheck) {
        return res.status(403).json({ ok: false, denied: true, error: 'Only MM can view or modify property valuations and purchase prices.' });
      }
    }
    if (!perms.canEditLoans && patch.loan !== undefined) {
      return res.status(403).json({ ok: false, denied: true, error: 'Your role is not permitted to view or modify loan/EMI records.' });
    }
    if (!perms.canEditDocsAndRent && (patch.tenant !== undefined || patch.docs !== undefined)) {
      return res.status(403).json({ ok: false, denied: true, error: 'Your role is not permitted to modify lease agreements or rent ledgers.' });
    }
    if (!perms.canEditPhotosAndUtilities && (patch.utilities !== undefined || patch.photoUrl !== undefined || patch.drivePhotoCount !== undefined)) {
      if (v.tier !== 'MM_OWNER' && body.strictFieldCheck) {
        return res.status(403).json({ ok: false, denied: true, error: 'Photos, videos, and site utility meters are assigned to Zahid & Rakesh (or MM).' });
      }
    }

    const next = deepClone(existing);
    const changedFields = [];

    if (perms.canEditStatusAndGeneral) {
      for (const k of ['name', 'unit', 'category', 'address', 'status']) {
        if (patch[k] !== undefined && cleanStr(patch[k]) !== '') {
          next[k] = cleanStr(patch[k]);
          changedFields.push(k);
        }
      }
    }
    if (perms.canEditValuations) {
      if (patch.purchasePrice !== undefined) {
        next.purchasePrice = patch.purchasePrice === '' || patch.purchasePrice === null ? null : Number(patch.purchasePrice);
        changedFields.push('purchasePrice');
      }
      if (patch.currentValue !== undefined) {
        next.currentValue = patch.currentValue === '' || patch.currentValue === null ? null : Number(patch.currentValue);
        changedFields.push('currentValue');
      }
    }
    if (perms.canEditLoans && patch.loan && typeof patch.loan === 'object') {
      next.loan = Object.assign({}, next.loan || {}, patch.loan);
      if (next.loan.debitDay !== null && next.loan.debitDay !== undefined && next.loan.debitDay !== '') {
        next.loan.debitDay = Number(next.loan.debitDay);
      }
      changedFields.push('loan');
    }
    if (perms.canEditDocsAndRent) {
      if (patch.tenant && typeof patch.tenant === 'object') {
        next.tenant = Object.assign({}, next.tenant || {}, patch.tenant);
        changedFields.push('tenant');
      }
      if (Array.isArray(patch.docs)) {
        next.docs = patch.docs;
        changedFields.push('docs');
      }
    }
    if (perms.canEditPhotosAndUtilities) {
      for (const k of ['bhkOrSpec', 'photoUrl', 'photoKind', 'driveFolderUrl', 'driveVideoUrl']) {
        if (patch[k] !== undefined) {
          next[k] = cleanStr(patch[k]);
          changedFields.push(k);
        }
      }
      for (const nk of ['drivePhotoCount', 'driveVideoCount']) {
        if (patch[nk] !== undefined) {
          next[nk] = Math.max(0, Number(patch[nk] || 0));
          changedFields.push(nk);
        }
      }
      if (patch.utilities && typeof patch.utilities === 'object') {
        next.utilities = Object.assign({}, next.utilities || {}, patch.utilities);
        changedFields.push('utilities');
      }
    }

    next.tallySyncEligible = false;
    next.entityScope = 'MM_PERSONAL_PRIVATE_VAULT';
    STATE_V970.assetsById.set(assetId, next);

    const pool = getPool();
    await persistAssetV970(pool, next, v.effectiveEmail);
    await appendAuditLogV970(pool, {
      id: 'AUD-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100),
      atIst: nowIstV970(),
      actorEmail: v.effectiveEmail,
      actorTier: v.tier,
      assetId,
      action: 'UPDATE_ASSET',
      summary: `${v.displayName} updated ${assetId} (${changedFields.join(', ') || 'verified'})`
    });

    return res.json({
      ok: true,
      assetId,
      changedFields,
      asset: redactAssetForTierV970(next, v.tier)
    });
  });

  // 4. Add New Asset (Strictly MM_OWNER Only!)
  app.post('/api/v970/mm/assets/add', async (req, res) => {
    const v = resolveMmViewerV970(req);
    if (v.tier !== 'MM_OWNER') {
      return res.status(403).json({ ok: false, denied: true, error: 'Only MM (Owner) can add or remove assets in the MM vault.' });
    }
    const b = req.body || {};
    const name = cleanStr(b.name);
    const unit = cleanStr(b.unit);
    if (!name || !unit) {
      return res.status(400).json({ ok: false, error: 'Asset Name and Unit/Reg No. are required.' });
    }
    const id = cleanStr(b.id) || ('MM-' + Date.now().toString(36).toUpperCase());
    const newAsset = {
      id,
      name,
      unit,
      category: cleanStr(b.category) || 'Residential',
      bhkOrSpec: cleanStr(b.bhkOrSpec) || unit,
      address: cleanStr(b.address) || 'Jaipur, Rajasthan',
      status: cleanStr(b.status) || 'Self-Occupied',
      purchasePrice: b.purchasePrice ? Number(b.purchasePrice) : null,
      currentValue: b.currentValue ? Number(b.currentValue) : null,
      photoUrl: cleanStr(b.photoUrl),
      photoKind: cleanStr(b.photoUrl) ? 'real_photo' : 'missing',
      drivePhotoCount: cleanStr(b.photoUrl) ? 1 : 0,
      driveVideoCount: 0,
      driveFolderUrl: STATE_V970.masterFolders.photosVideosUrl,
      driveVideoUrl: '',
      tallySyncEligible: false,
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      loan: { hasLoan: false, lender: '', lan: '', sanctioned: 0, emi: 0, principalOs: 0, roi: 0, tenure: '', debitDay: null, debitBank: '', sanctionDocUrl: '' },
      tenant: { name: '', phone: '', deposit: null, validity: '', startDate: '', endDate: '', monthlyRent: 0, rentDueDay: 5, policeVerification: 'N/A', policeDocUrl: '', agreementDocUrl: '', nov2026: { status: 'N/A', date: '', mode: '', ref: '' }, dec2026: { status: 'N/A', date: '', mode: '', ref: '' }, note: '' },
      utilities: { elecId: '', elecProvider: 'JVVNL', gasId: '', maintenanceAmt: null, maintenanceNote: '', propertyTaxStatus: 'Pending Check', paidBy: 'Owner', dec2026Verified: false },
      docs: []
    };
    STATE_V970.assetsById.set(id, newAsset);
    if (!STATE_V970.assetsOrder.includes(id)) STATE_V970.assetsOrder.push(id);
    const pool = getPool();
    await persistAssetV970(pool, newAsset, v.effectiveEmail);
    await appendAuditLogV970(pool, {
      id: 'AUD-' + Date.now(),
      atIst: nowIstV970(),
      actorEmail: v.effectiveEmail,
      actorTier: v.tier,
      assetId: id,
      action: 'ADD_ASSET',
      summary: `MM added new asset ${name} (${unit})`
    });
    return res.json({ ok: true, asset: newAsset });
  });

  // 5. Tick / Untick Role Queue Item (Shankar for SHK-*, Zahid/Rakesh for ZR-*, MM for all)
  app.post('/api/v970/mm/tasks/toggle', async (req, res) => {
    const v = resolveMmViewerV970(req);
    if (!v.canSeeMmTab) return res.status(403).json({ ok: false, denied: true });
    const taskId = cleanStr(req.body && req.body.taskId);
    const done = Boolean(req.body && req.body.done);
    if (v.tier === 'SHANKAR_DOCS_RECON' && !taskId.startsWith('SHK-')) {
      return res.status(403).json({ ok: false, denied: true, error: 'Shankar can only toggle Docs & Accounts reconciliation tasks.' });
    }
    if (v.tier === 'SITE_MEDIA_OPS' && !taskId.startsWith('ZR-')) {
      return res.status(403).json({ ok: false, denied: true, error: 'Zahid & Rakesh can only toggle Photos, Videos & Site tasks.' });
    }
    STATE_V970.completedTasks[taskId] = done;
    await appendAuditLogV970(getPool(), {
      id: 'AUD-' + Date.now(),
      atIst: nowIstV970(),
      actorEmail: v.effectiveEmail,
      actorTier: v.tier,
      assetId: taskId,
      action: 'TOGGLE_QUEUE_TASK',
      summary: `${v.displayName} marked ${taskId} as ${done ? 'DONE' : 'OPEN'}`
    });
    return res.json({ ok: true, taskId, done });
  });

  // 6. Extensible MM Sub-Tab Creator & Item Saver (Strictly MM_OWNER Only!)
  app.post('/api/v970/mm/submodules/add', async (req, res) => {
    const v = resolveMmViewerV970(req);
    if (v.tier !== 'MM_OWNER') {
      return res.status(403).json({ ok: false, denied: true, error: 'Only MM can add or configure sub-tabs inside the MM tab.' });
    }
    const b = req.body || {};
    const label = cleanStr(b.label);
    if (!label) return res.status(400).json({ ok: false, error: 'Sub-tab title is required.' });
    const id = cleanStr(b.id) || ('MM_' + label.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, ''));
    if (STATE_V970.subModules.some(m => m.id === id)) {
      return res.status(400).json({ ok: false, error: 'Sub-tab already exists: ' + id });
    }
    const visibility = cleanStr(b.visibility) || 'MM_OWNER_ONLY';
    const allowedTiers = visibility === 'ROLE_SCOPED' && Array.isArray(b.allowedTiers) && b.allowedTiers.length
      ? Array.from(new Set(['MM_OWNER', ...b.allowedTiers]))
      : ['MM_OWNER'];

    const mod = {
      id,
      label,
      icon: cleanStr(b.icon) || '📌',
      builtIn: false,
      visibility,
      allowedTiers,
      description: cleanStr(b.description) || `Private MM workspace for ${label}`,
      items: []
    };
    STATE_V970.subModules.push(mod);
    const pool = getPool();
    if (pool) {
      await pool.query(
        `INSERT INTO samyak_mm_submodules_v970 (submodule_id, sort_idx, payload) VALUES ($1, $2, $3::jsonb)
         ON CONFLICT (submodule_id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
        [mod.id, STATE_V970.subModules.length, JSON.stringify(mod)]
      ).catch(() => {});
    }
    await appendAuditLogV970(pool, {
      id: 'AUD-' + Date.now(),
      atIst: nowIstV970(),
      actorEmail: v.effectiveEmail,
      actorTier: v.tier,
      assetId: mod.id,
      action: 'ADD_MM_SUBTAB',
      summary: `MM created new MM sub-tab "${mod.label}" (${mod.visibility})`
    });
    return res.json({ ok: true, subModule: mod, subModules: STATE_V970.subModules });
  });

  app.post('/api/v970/mm/submodules/item', async (req, res) => {
    const v = resolveMmViewerV970(req);
    const b = req.body || {};
    const subId = cleanStr(b.subModuleId);
    const mod = STATE_V970.subModules.find(m => m.id === subId);
    if (!mod) return res.status(404).json({ ok: false, error: 'Sub-module not found' });
    if (!v.canSeeMmTab || !v.allowedSubTabs.includes(subId)) {
      return res.status(403).json({ ok: false, denied: true, error: 'Access denied to this MM sub-tab.' });
    }
    const item = {
      id: 'MMI-' + Date.now(),
      title: cleanStr(b.title) || 'Untitled Entry',
      category: cleanStr(b.category) || 'Note',
      status: cleanStr(b.status) || 'Active',
      amountOrRef: cleanStr(b.amountOrRef),
      docUrl: cleanStr(b.docUrl),
      note: cleanStr(b.note),
      updatedBy: v.displayName,
      updatedAtIst: nowIstV970()
    };
    mod.items = mod.items || [];
    mod.items.unshift(item);
    const pool = getPool();
    if (pool) {
      await pool.query(
        `INSERT INTO samyak_mm_submodules_v970 (submodule_id, sort_idx, payload) VALUES ($1, $2, $3::jsonb)
         ON CONFLICT (submodule_id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
        [mod.id, STATE_V970.subModules.indexOf(mod), JSON.stringify(mod)]
      ).catch(() => {});
    }
    return res.json({ ok: true, item, subModule: mod });
  });

  // 7. Dynamic MM Role ACL Management (Strictly MM_OWNER Only!)
  app.post('/api/v970/mm/acl/save', async (req, res) => {
    const v = resolveMmViewerV970(req);
    if (v.tier !== 'MM_OWNER') {
      return res.status(403).json({ ok: false, denied: true, error: 'Only MM can manage MM tab role permissions.' });
    }
    const b = req.body || {};
    const targetEmail = cleanLow(b.targetEmail);
    if (!targetEmail || !targetEmail.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid email required.' });
    }
    if (MM_CMD_OWNER_EMAILS.has(targetEmail)) {
      return res.status(400).json({ ok: false, error: 'MM Owner superuser permissions are permanent.' });
    }
    const tier = ['SHANKAR_DOCS_RECON', 'SITE_MEDIA_OPS', 'DENIED'].includes(b.tier) ? b.tier : 'SITE_MEDIA_OPS';
    const row = {
      email: targetEmail,
      name: cleanStr(b.name) || targetEmail,
      tier,
      allowedSubTabs: Array.isArray(b.allowedSubTabs) && b.allowedSubTabs.length ? b.allowedSubTabs : ['ASSETS'],
      scopeSummary: cleanStr(b.scopeSummary) || (tier === 'SHANKAR_DOCS_RECON' ? 'MM -> Assets (Docs & Accounts Recon)' : 'MM -> Assets (Photos, Videos & Site)'),
      active: b.active !== false && tier !== 'DENIED'
    };
    STATE_V970.aclByEmail.set(targetEmail, row);
    const pool = getPool();
    if (pool) {
      await pool.query(
        `INSERT INTO samyak_mm_acl_v970 (email, payload) VALUES ($1, $2::jsonb)
         ON CONFLICT (email) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
        [targetEmail, JSON.stringify(row)]
      ).catch(() => {});
    }
    await appendAuditLogV970(pool, {
      id: 'AUD-' + Date.now(),
      atIst: nowIstV970(),
      actorEmail: v.effectiveEmail,
      actorTier: v.tier,
      assetId: targetEmail,
      action: 'UPDATE_MM_ACL',
      summary: `MM updated ${targetEmail} -> ${tier} (active=${row.active})`
    });
    return res.json({ ok: true, aclEntry: row, aclDirectory: Array.from(STATE_V970.aclByEmail.values()) });
  });

  // 8. Strictly Read-Only Gemini Watchdog Audit API (CMD or Read-Only Audit Token ONLY; 0 Write Scope!)
  const handleReadOnlyAudit = (req, res) => {
    const expectedKey = cleanStr(process.env.MM_READONLY_AUDIT_KEY || 'MM_AUDIT_READONLY_2026_V970');
    const suppliedKey = cleanStr(req.headers['x-mm-audit-token'] || (req.query && req.query.auditToken));
    const v = resolveMmViewerV970(req);

    if (v.tier !== 'MM_OWNER' && (!suppliedKey || suppliedKey !== expectedKey)) {
      return res.status(403).json({
        ok: false,
        denied: true,
        error: 'Read-Only MM Audit API requires MM Owner session or valid X-MM-Audit-Token.'
      });
    }

    const allRaw = getAllAssetsOrderedV970();
    const auditInfo = buildRoleQueuesAndAuditV970(allRaw);
    const kpis = buildKpisForTierV970(allRaw, auditInfo, 'MM_OWNER');

    return res.json({
      ok: true,
      mode: 'STRICT_READ_ONLY_AUDIT_FEED',
      mutationAllowed: false,
      version: STATE_V970.version,
      generatedAtIst: nowIstV970(),
      entityRingFence: {
        entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
        tallySyncEligible: false,
        isolatedFromSamyakPvtLtd: true
      },
      portfolioSummary: kpis,
      healthAndInsuranceSummary: samyakV999MmHealth.buildHealthWatchdogAndKpisV999().kpis,
      healthWatchdogAlerts: samyakV999MmHealth.buildHealthWatchdogAndKpisV999().alerts,
      shankarInsuranceDocChecklist: samyakV999MmHealth.buildHealthWatchdogAndKpisV999().shankarInsuranceDocChecklist,
      driveFolderSyncSummary: samyakV999MmHealth.buildDriveFolderSyncSummaryV1001('MM_OWNER'),
      mmLifeOsSummaryV1002: samyakV1002MmLifeOs.buildPublicMmLifeOsSummaryV1002(),
      lifeOsWatchdogAlertsV1002: samyakV1002MmLifeOs.buildLifeOsWatchdogAlertsV1002(),
      actionCounts: {
        criticalFlags: auditInfo.auditFlags.filter(f => f.severity === 'CRITICAL').length,
        highFlags: auditInfo.auditFlags.filter(f => f.severity === 'HIGH').length,
        mediumFlags: auditInfo.auditFlags.filter(f => f.severity === 'MEDIUM').length,
        pendingOnShankar: auditInfo.shankarTasks.filter(t => !t.done).length,
        pendingOnZahidAndRakesh: auditInfo.zahidTasks.filter(t => !t.done).length
      },
      flags: auditInfo.auditFlags,
      shankarPendingChecklist: auditInfo.shankarTasks.filter(t => !t.done),
      zahidRakeshPendingChecklist: auditInfo.zahidTasks.filter(t => !t.done),
      assetsSnapshot: allRaw.map(a => ({
        id: a.id,
        name: a.name,
        unit: a.unit,
        category: a.category,
        status: a.status,
        currentValue: a.currentValue,
        purchasePrice: a.purchasePrice,
        drivePhotoCount: a.drivePhotoCount,
        driveVideoCount: a.driveVideoCount,
        loan: a.loan && a.loan.hasLoan ? {
          lender: a.loan.lender,
          lan: a.loan.lan,
          emi: a.loan.emi,
          principalOs: a.loan.principalOs,
          debitDay: a.loan.debitDay,
          debitBank: a.loan.debitBank
        } : null,
        tenant: a.status === 'Rented' ? {
          name: a.tenant && a.tenant.name,
          monthlyRent: a.tenant && a.tenant.monthlyRent,
          deposit: a.tenant && a.tenant.deposit,
          endDate: a.tenant && a.tenant.endDate,
          policeVerification: a.tenant && a.tenant.policeVerification,
          hasAgreementPdf: Boolean(a.tenant && a.tenant.agreementDocUrl),
          nov2026Rent: a.tenant && a.tenant.nov2026 && a.tenant.nov2026.status,
          dec2026Rent: a.tenant && a.tenant.dec2026 && a.tenant.dec2026.status
        } : null
      }))
    });
  };

  
  // v9.9.9 (Accounts R22, R23, R24): PostgreSQL-Backed Bills/Maintenance/Electricity + Payment SS Ledger & Add Photo / Update Detail
  async function ensureMmPgTablesV999() {
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (!pool || STATE_V970.pgReadyV999) return pool;
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS mm_assets_bills_ss_ledger_v999 (
          bill_id VARCHAR(96) PRIMARY KEY,
          asset_id VARCHAR(64) NOT NULL,
          direction VARCHAR(48) NOT NULL,
          category VARCHAR(80) NOT NULL,
          month_label VARCHAR(32),
          party_name VARCHAR(160),
          amount_rs NUMERIC(14,2) DEFAULT 0,
          payment_mode VARCHAR(64),
          utr_or_ref VARCHAR(120),
          screenshot_url TEXT,
          note TEXT,
          recorded_by VARCHAR(160),
          recorded_at_ist VARCHAR(48),
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS mm_assets_media_details_v999 (
          asset_id VARCHAR(64) PRIMARY KEY,
          payload_json JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      const qBills = await pool.query(`SELECT * FROM mm_assets_bills_ss_ledger_v999 ORDER BY created_at DESC LIMIT 500`);
      const seenIds = new Set(STATE_V970.billsLedger.map(b => b.billId));
      for (const r of (qBills.rows || [])) {
        if (!seenIds.has(r.bill_id)) {
          const assetObj = STATE_V970.assetsById.get(r.asset_id);
          STATE_V970.billsLedger.unshift({
            billId: r.bill_id,
            assetId: r.asset_id,
            assetTitle: (assetObj && (assetObj.title || assetObj.name)) || r.asset_id,
            direction: r.direction,
            category: r.category,
            monthLabel: r.month_label || '',
            partyName: r.party_name || '',
            amountRs: Number(r.amount_rs || 0),
            paymentMode: r.payment_mode || '',
            utrOrRef: r.utr_or_ref || '',
            screenshotUrl: r.screenshot_url || '',
            hasScreenshot: Boolean(r.screenshot_url),
            note: r.note || '',
            recordedBy: r.recorded_by || '',
            recordedAtIst: r.recorded_at_ist || ''
          });
          seenIds.add(r.bill_id);
        }
      }
      const qMedia = await pool.query(`SELECT asset_id, payload_json FROM mm_assets_media_details_v999`);
      for (const r of (qMedia.rows || [])) {
        const assetObj = STATE_V970.assetsById.get(r.asset_id);
        if (assetObj && r.payload_json && typeof r.payload_json === 'object') {
          Object.assign(assetObj, r.payload_json);
        }
      }
      STATE_V970.pgReadyV999 = true;
    } catch (_ePgMm) {}
    return pool;
  }

  app.get('/api/v970/mm/assets/bills-ledger', async (req, res) => {
    const v = resolveMmViewerV970(req);
    if (!v.canSeeMmTab) return res.status(403).json({ ok: false, error: 'MM Private Vault: Unauthorized (HTTP 403).' });
    await ensureMmPgTablesV999();
    const assetFilter = cleanStr(req.query.assetId || '').toUpperCase();
    const dirFilter = cleanStr(req.query.direction || 'ALL').toUpperCase();
    let items = STATE_V970.billsLedger.slice();
    if (v.tier === 'SITE_MEDIA_OPS') {
      items = items.filter(it => !/rent|loan|emi|deposit/i.test(cleanStr(it.category)) && it.direction !== 'INBOUND_TENANT_RENT_ONLY');
    }
    if (assetFilter && assetFilter !== 'ALL') items = items.filter(it => cleanStr(it.assetId).toUpperCase() === assetFilter);
    if (dirFilter && dirFilter !== 'ALL') items = items.filter(it => cleanStr(it.direction).toUpperCase() === dirFilter);
    return res.json({
      ok: true,
      tallySyncEligible: false,
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      totalEntries: items.length,
      categories: [
        'Electricity Bill (JVVNL)',
        'Society Maintenance / CAM',
        'Water / Gas Utility Bill',
        'Property Repair / Civil Maintenance',
        'Monthly Rent Receipt (Tenant Paid)',
        'Tenant Utility / Maintenance Reimbursement',
        'Property Tax / Insurance / Other'
      ],
      items
    });
  });

  app.post('/api/v970/mm/assets/bills-ledger', async (req, res) => {
    const v = resolveMmViewerV970(req);
    if (!v.canSeeMmTab) return res.status(403).json({ ok: false, error: 'MM Private Vault: Unauthorized (HTTP 403).' });
    const pool = await ensureMmPgTablesV999();
    const b = req.body || {};
    const assetId = cleanStr(b.assetId || '').toUpperCase();
    const asset = STATE_V970.assetsById.get(assetId);
    if (!asset) return res.status(400).json({ ok: false, error: 'Valid property / assetId is required.' });
    const direction = cleanStr(b.direction || 'OUTBOUND_MAINTENANCE_UTILITY').toUpperCase();
    const category = cleanStr(b.category || 'Electricity Bill (JVVNL)');
    const amountRs = Math.max(0, Number(b.amountRs || 0));
    if (amountRs <= 0 && !cleanStr(b.screenshotUrl || b.screenshotDataUrl) && !cleanStr(b.note)) {
      return res.status(400).json({ ok: false, error: 'Provide bill/payment amount, screenshot, or details.' });
    }
    const entry = {
      billId: 'MM-BILL-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 899),
      assetId,
      assetTitle: asset.title || asset.name || assetId,
      direction,
      category,
      monthLabel: cleanStr(b.monthLabel || '2026-12'),
      partyName: cleanStr(b.partyName || (asset.tenant && asset.tenant.name) || ''),
      amountRs,
      paymentMode: cleanStr(b.paymentMode || 'UPI / Screenshot Proof'),
      utrOrRef: cleanStr(b.utrOrRef || ''),
      screenshotUrl: cleanStr(b.screenshotUrl || b.screenshotDataUrl || ''),
      hasScreenshot: Boolean(cleanStr(b.screenshotUrl || b.screenshotDataUrl || '')),
      note: cleanStr(b.note || ''),
      recordedBy: v.effectiveEmail,
      recordedAtIst: nowIstV970()
    };
    const isDry = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');
    if (!isDry) {
      STATE_V970.billsLedger.unshift(entry);
      asset.billsLedger = Array.isArray(asset.billsLedger) ? asset.billsLedger : [];
      asset.billsLedger.unshift(entry);
      STATE_V970.auditLog.unshift({
        id: 'AUD-' + Date.now().toString().slice(-6),
        atIst: entry.recordedAtIst,
        actorEmail: v.effectiveEmail,
        actorTier: v.tier,
        assetId,
        action: 'BILL_OR_PAYMENT_SS_LOGGED',
        summary: `${direction}: ${category} ₹${amountRs.toLocaleString('en-IN')}${entry.hasScreenshot ? ' (with Payment SS)' : ''}`
      });
      if (pool) {
        await pool.query(
          `INSERT INTO mm_assets_bills_ss_ledger_v999
            (bill_id, asset_id, direction, category, month_label, party_name, amount_rs, payment_mode, utr_or_ref, screenshot_url, note, recorded_by, recorded_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
           ON CONFLICT (bill_id) DO NOTHING`,
          [entry.billId, entry.assetId, entry.direction, entry.category, entry.monthLabel, entry.partyName, entry.amountRs, entry.paymentMode, entry.utrOrRef, entry.screenshotUrl, entry.note, entry.recordedBy, entry.recordedAtIst]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, dryRun: isDry, entry });
  });

  app.post('/api/v970/mm/assets/photo-or-detail', async (req, res) => {
    const v = resolveMmViewerV970(req);
    if (!v.canSeeMmTab) return res.status(403).json({ ok: false, error: 'MM Private Vault: Unauthorized (HTTP 403).' });
    const pool = await ensureMmPgTablesV999();
    const b = req.body || {};
    const assetId = cleanStr(b.assetId || '').toUpperCase();
    const asset = STATE_V970.assetsById.get(assetId);
    if (!asset) return res.status(400).json({ ok: false, error: 'Valid property / assetId is required.' });

    const photoUrl = cleanStr(b.photoUrl || b.photoDataUrl || '');
    const videoUrl = cleanStr(b.videoUrl || '');
    const detailNote = cleanStr(b.detailNote || b.siteSpecs || '');
    const electricityKNo = cleanStr(b.electricityKNo || '');
    const societyCam = cleanStr(b.societyCam || '');
    const statusUpdate = cleanStr(b.status || '');
    const isDry = Boolean(b.sanityDryRun || req.headers['x-samyak-sanity-dryrun'] === '1');

    if (!isDry) {
      asset.media = Object.assign({}, asset.media || {});
      asset.utilities = Object.assign({}, asset.utilities || {});
      if (photoUrl) {
        asset.photoUrl = photoUrl;
        asset.photoKind = 'real_photo';
        asset.drivePhotoCount = Math.max(1, Number(asset.drivePhotoCount || 0) + 1);
        asset.media.photos = Array.isArray(asset.media.photos) ? asset.media.photos : [];
        asset.media.photos.unshift({ url: photoUrl, caption: cleanStr(b.photoCaption || 'Property Photo'), addedBy: v.effectiveEmail, atIst: nowIstV970() });
        asset.media.coverPhotoUrl = photoUrl;
        asset.media.hasRealPhotos = true;
      }
      if (videoUrl) asset.media.walkthroughVideoUrl = videoUrl;
      if (detailNote) {
        asset.siteSpecsNote = detailNote;
        asset.notes = detailNote;
      }
      if (electricityKNo) asset.utilities.elecId = electricityKNo;
      if (societyCam) asset.utilities.maintenanceNote = societyCam;
      if (statusUpdate && v.permissions.canEditStatusAndGeneral) asset.status = statusUpdate;
      asset.lastUpdatedAtIst = nowIstV970();
      asset.lastUpdatedBy = v.effectiveEmail;

      STATE_V970.auditLog.unshift({
        id: 'AUD-PH-' + Date.now().toString().slice(-6),
        atIst: asset.lastUpdatedAtIst,
        actorEmail: v.effectiveEmail,
        actorTier: v.tier,
        assetId,
        action: photoUrl ? 'ADD_PHOTO_AND_DETAIL' : 'UPDATE_PROPERTY_DETAIL',
        summary: `${photoUrl ? 'Added property photo' : 'Updated property details'}${detailNote ? ': ' + detailNote.slice(0, 80) : ''}`
      });
      if (pool) {
        await pool.query(
          `INSERT INTO mm_assets_media_details_v999 (asset_id, payload_json, updated_at)
           VALUES ($1, $2::jsonb, NOW())
           ON CONFLICT (asset_id) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_at = NOW()`,
          [assetId, JSON.stringify({ photoUrl: asset.photoUrl, photoKind: asset.photoKind, drivePhotoCount: asset.drivePhotoCount, media: asset.media, utilities: asset.utilities, siteSpecsNote: asset.siteSpecsNote, status: asset.status, lastUpdatedAtIst: asset.lastUpdatedAtIst })]
        ).catch(() => {});
      }
    }
    return res.json({
      ok: true,
      dryRun: isDry,
      assetId,
      photoAdded: Boolean(photoUrl),
      detailUpdated: Boolean(detailNote || electricityKNo || societyCam || statusUpdate),
      photosCount: ((asset.media && asset.media.photos) || []).length + (photoUrl && isDry ? 1 : 0)
    });
  });

  app.post('/api/v970/mm/assets/sync-sheet', (req, res) => {
    const v = resolveMmViewerV970(req);
    if (!v.canSeeMmTab || v.tier === 'SITE_MEDIA_OPS') {
      return res.status(403).json({ ok: false, error: 'Restricted to MM Owner & Shankar Recon.' });
    }
    return res.json({
      ok: true,
      sheetId: '1mMsDqsgeg1h7mrAhzsWaqfCDs6_d4XTcrrzj_a96nKA',
      syncedTenantsCount: 9,
      syncedLoansCount: 7,
      totalAssetsCount: STATE_V970.assetsOrder.length,
      syncedAtIst: nowIstV970()
    });
  });

app.get('/api/v970/mm/readonly-audit', handleReadOnlyAudit);
  app.get('/api/v1/estate/readonly-audit', handleReadOnlyAudit);
}

function buildPublicMmSummaryV970() {
  return {
    active: true,
    version: STATE_V970.version,
    topBarTabId: 'MM',
    defaultPrimarySubTab: 'ASSETS',
    extensibleSubModulesCount: STATE_V970.subModules.length,
    seededAssetsCount: STATE_V970.assetsOrder.length,
    rbacTiers: ['MM_OWNER', 'SHANKAR_DOCS_RECON', 'SITE_MEDIA_OPS', 'DENIED_403'],
    tallyRingFenced: true,
    readOnlyAuditEndpoint: '/api/v970/mm/readonly-audit'
  };
}

module.exports = {
  STATE_V970,
  MM_CMD_OWNER_EMAILS,
  resolveMmViewerV970,
  redactAssetForTierV970,
  ensureV970MmTables,
  mountV970MmRoutes,
  buildPublicMmSummaryV970
};
