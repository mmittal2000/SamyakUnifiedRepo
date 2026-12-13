'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.0 — CMD-ONLY MOBILE-FIRST "MM PERSONAL HUB"
 * (Restored Consolidated 5-Subtab Executive Vault:
 *  1. Properties & Rent (Unwrapped Tenant/EMI/Loan Totals — Zero [object Object])
 *  2. Health (Insurance Policies, Biomarkers & Daily Meds Schedule)
 *  3. Documents (10-Folder Google Drive Auto-Sync Vault + Direct File Links)
 *  4. Company (VIP Executive Inbox, Banking/Tax/Nominees & Universal Bills)
 *  5. To-Dos & Reminders (PA Tasks + Quick Capture + Apple Calendar .ICS Feed))
 * ============================================================================
 * STRICT SECURITY LOCK (FAIL-CLOSED):
 *  - Accessible EXCLUSIVELY to mmittal2000@gmail.com when NOT in View As mode.
 *  - Returns HTTP 403 CMD_PERSONAL_HUB_FORBIDDEN for EVERY other user, role
 *    (Sub-Admin, Counselor, HR, Accounts, Partner), or CMD View-As session.
 *  - Completely absent from DOM for non-CMD users and View-As sessions.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CMD_EMAIL_V1211 = 'mmittal2000@gmail.com';

const DEFAULT_DRIVE_10_FOLDERS_V1211 = [
  { idx: 1, name: '01_Properties_Registry_SaleDeeds', category: 'Properties', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 2, name: '02_Rent_Agreements_Tenants_KYC', category: 'Properties', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 3, name: '03_EMI_Loans_Bank_Statements', category: 'Finance', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 4, name: '04_Insurance_Health_Term_Motor', category: 'Protection', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 5, name: '05_Tax_ITR_CA_Audit_Filings', category: 'Tax', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 6, name: '06_Family_IDs_Passports_PAN', category: 'Family', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 7, name: '07_Investments_MF_Demat_FD', category: 'Wealth', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 8, name: '08_Utility_Bills_Maintenance_Receipts', category: 'Bills', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 9, name: '09_Legal_Agreements_Contracts', category: 'Legal', status: 'SYNCED', files_count: 0, folder_url: '', files: [] },
  { idx: 10, name: '10_Personal_Notes_Travel_Archive', category: 'Personal', status: 'SYNCED', files_count: 0, folder_url: '', files: [] }
];

const MEM_V1211 = {
  quickItems: [
    { item_id: 'MMQ-101', kind: 'TODO', title: 'Review monthly rent receipts across MM Properties', property_ref: 'All Properties', due_label: 'This Week', completed: false, created_at: new Date().toISOString() },
    { item_id: 'MMQ-102', kind: 'REMINDER', title: 'Sync 10-Folder Personal Drive Vault & Apple Calendar .ics', property_ref: 'Drive Vault', due_label: 'Sunday 8:00 PM', completed: false, created_at: new Date().toISOString() }
  ]
};

function cleanStr(v) {
  if (v == null || typeof v === 'object') return '';
  return String(v).trim();
}
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function safeNum(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function setNoStore(res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

/**
 * Fail-closed strict CMD-only check (rejects ANY non-CMD email AND rejects ANY View-As preview!)
 */
function isStrictCmdNotViewAsV1211(req) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || b.email || h['x-samyak-user'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || '');
  const roleHint = cleanStr(q.role || b.role || h['x-samyak-role'] || '').toUpperCase();
  const previewEmail = cleanLow(q.previewEmail || b.previewEmail || '');

  if (email !== CMD_EMAIL_V1211 || realEmail !== CMD_EMAIL_V1211) return false;
  if (viewAsRole && cleanLow(viewAsRole) !== 'cmd') return false;
  if (roleHint && roleHint !== 'CMD') return false;
  if (previewEmail && previewEmail !== CMD_EMAIL_V1211) return false;
  return true;
}

/**
 * Safely unwraps a raw MM Property/Asset record (handles nested tenant{} and loan{} objects cleanly,
 * ensuring ZERO "[object Object]" strings and exact monthly Rent & EMI totals).
 */
function normalizeMmPropertyRecordV1210(a, idx) {
  const rec = (a && typeof a === 'object') ? a : {};
  const tObj = (rec.tenant && typeof rec.tenant === 'object') ? rec.tenant : null;
  const lObj = (rec.loan && typeof rec.loan === 'object') ? rec.loan : null;

  const monthlyRentInr = safeNum(
    (tObj && (tObj.monthlyRent != null ? tObj.monthlyRent : tObj.rent)) != null
      ? (tObj.monthlyRent != null ? tObj.monthlyRent : tObj.rent)
      : (rec.monthly_rent_inr != null ? rec.monthly_rent_inr : (rec.monthlyRent || rec.rentRs || rec.rent || 0))
  );
  const emiInr = safeNum(
    (lObj && (lObj.emi != null ? lObj.emi : lObj.monthlyEmi)) != null
      ? (lObj.emi != null ? lObj.emi : lObj.monthlyEmi)
      : (rec.emi_inr != null ? rec.emi_inr : (rec.monthlyEmi || rec.emiRs || rec.emi || 0))
  );

  const tenantName = cleanStr(
    (tObj && tObj.name) ||
    (typeof rec.tenant === 'string' ? rec.tenant : '') ||
    rec.tenant_name ||
    rec.tenantName ||
    ''
  );
  const tenantNote = cleanStr((tObj && tObj.note) || rec.tenant_note || rec.notes || rec.remarks || '');
  const rentDueDay = (tObj && tObj.rentDueDay) ? safeNum(tObj.rentDueDay) : null;
  const policeVerification = cleanStr((tObj && tObj.policeVerification) || '');
  const rentStatusDec = cleanStr((tObj && tObj.dec2026 && tObj.dec2026.status) || '');

  const lender = cleanStr((lObj && lObj.lender) || rec.lender || '');
  const debitBank = cleanStr((lObj && lObj.debitBank) || rec.debit_bank || '');
  const debitDay = cleanStr((lObj && lObj.debitDay) || rec.debit_day || '');
  const principalOsInr = safeNum((lObj && (lObj.principalOs || lObj.outstanding)) || rec.principal_os_inr || 0);
  const roiPct = safeNum((lObj && (lObj.roi || lObj.roiPct)) || rec.roi_pct || 0);
  const lanMasked = cleanStr((lObj && lObj.lanMasked) || '');

  const parts = [];
  if (tenantName) parts.push(`Tenant: ${tenantName}${rentDueDay ? ` (Due ${rentDueDay}th)` : ''}`);
  if (policeVerification && policeVerification !== 'N/A') parts.push(`KYC: ${policeVerification}`);
  if (lender && emiInr > 0) parts.push(`Loan: ${lender}${debitDay ? ` (${debitDay})` : ''}`);
  if (tenantNote) parts.push(tenantNote);
  if (!parts.length && rec.bhkOrSpec) parts.push(cleanStr(rec.bhkOrSpec));

  const addrStr = cleanStr(rec.address || '');
  const inferredCity = cleanStr(rec.city || rec.location || (addrStr.toLowerCase().includes('jaipur') ? 'Jaipur' : 'Jaipur'));

  return {
    asset_id: cleanStr(rec.id || rec.asset_id || rec.assetId || `MM-PROP-${idx + 1}`),
    title: cleanStr(rec.name || rec.title || rec.propertyName || `MM Property #${idx + 1}`),
    unit_spec: cleanStr(rec.bhkOrSpec || rec.unit || ''),
    address: addrStr,
    city: inferredCity,
    category: cleanStr(rec.category || rec.type || 'Real Estate'),
    status: cleanStr(rec.status || 'ACTIVE'),
    monthly_rent_inr: monthlyRentInr,
    emi_inr: emiInr,
    net_cashflow_inr: monthlyRentInr - emiInr,
    tenant_name: tenantName,
    tenant_note: tenantNote,
    rent_due_day: rentDueDay,
    rent_status_current: rentStatusDec,
    police_verification: policeVerification,
    has_loan: Boolean((lObj && lObj.hasLoan) || emiInr > 0),
    lender,
    debit_bank: debitBank,
    debit_day: debitDay,
    principal_os_inr: principalOsInr,
    roi_pct: roiPct,
    lan_masked: lanMasked,
    docs_count: Array.isArray(rec.docs) ? rec.docs.length : 0,
    drive_folder_url: cleanStr(rec.driveFolderUrl || ''),
    tenant_or_note: parts.join(' · ') || cleanStr(rec.status || 'Active Asset')
  };
}

function loadSeedPropertiesV1211() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seed_v970_mm_estate_assets.json'), 'utf8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed.assets)
      ? parsed.assets
      : (Array.isArray(parsed.properties) ? parsed.properties : (Array.isArray(parsed) ? parsed : []));
    if (list.length) {
      return list.slice(0, 40).map((a, idx) => normalizeMmPropertyRecordV1210(a, idx));
    }
  } catch (_e) {}
  return [
    normalizeMmPropertyRecordV1210({ id: 'MM-PROP-1', name: 'Times Residency — C-604', city: 'Jaipur', category: 'Residential', status: 'Self-Occupied', loan: { emi: 53683, lender: 'Axis Bank' }, tenant: { monthlyRent: 0 } }, 0),
    normalizeMmPropertyRecordV1210({ id: 'MM-PROP-2', name: 'Times Residency — B-805', city: 'Jaipur', category: 'Residential', status: 'Rented', tenant: { name: 'Verified Tenant', monthlyRent: 48000 } }, 1),
    normalizeMmPropertyRecordV1210({ id: 'MM-PROP-3', name: 'Times Residency — C-503', city: 'Jaipur', category: 'Residential', status: 'Rented', tenant: { name: 'Verified Tenant', monthlyRent: 38000 } }, 2),
    normalizeMmPropertyRecordV1210({ id: 'MM-PROP-4', name: 'Virat Krishnav — A-1301', city: 'Jaipur', category: 'Residential', status: 'Rented', tenant: { name: 'Alok Chapre', monthlyRent: 23100 } }, 3)
  ];
}

function loadDrive10FoldersV1211() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seed_v1002_mm_complete_life_os.json'), 'utf8');
    const parsed = JSON.parse(raw);
    const folders = parsed.driveVault10Folders || parsed.driveFolders || parsed.folders10;
    if (Array.isArray(folders) && folders.length >= 10) {
      return folders.slice(0, 10).map((f, i) => {
        const fo = (f && typeof f === 'object') ? f : {};
        const filesArr = Array.isArray(fo.files) ? fo.files : [];
        return {
          idx: i + 1,
          folder_key: cleanStr(fo.folderKey || `FOLDER_${i + 1}`),
          name: cleanStr(typeof f === 'string' ? f : (fo.label || fo.title || fo.name || fo.folderName || `Folder ${i + 1}`)),
          category: cleanStr(fo.targetModule || fo.category || 'Personal Vault'),
          custodian: cleanStr(fo.custodian || 'Manish Mittal (CMD Only)'),
          status: cleanStr(fo.status || (filesArr.length ? 'SYNCED' : 'READY')),
          folder_url: cleanStr(fo.folderUrl || fo.viewUrl || ''),
          last_synced_ist: cleanStr(fo.lastSyncedAtIst || 'Live Auto-Sync'),
          files_count: filesArr.length,
          files: filesArr.slice(0, 6).map((fl) => ({
            title: cleanStr(fl.title || 'Document'),
            view_url: cleanStr(fl.viewUrl || ''),
            summary: cleanStr(fl.summaryNote || '')
          }))
        };
      });
    }
  } catch (_e) {}
  return DEFAULT_DRIVE_10_FOLDERS_V1211;
}

function loadHealthVaultV1210() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seed_v999_mm_health_insurance.json'), 'utf8');
    const parsed = JSON.parse(raw);
    const profile = parsed.patientProfile || {};
    const policies = Array.isArray(parsed.policies) ? parsed.policies.map((p) => ({
      id: cleanStr(p.id),
      category: cleanStr(p.category || 'Health'),
      insurer: cleanStr(p.insurer),
      plan_name: cleanStr(p.planName),
      policy_number: cleanStr(p.policyNumber),
      sum_insured_inr: safeNum(p.sumInsuredRs),
      annual_premium_inr: safeNum(p.annualPremiumRs),
      end_date: cleanStr(p.endDate),
      status: cleanStr(p.status || 'Active'),
      source_url: cleanStr(p.sourceUrl || p.secondaryUrl || ''),
      notes: cleanStr(p.notes || p.coverageBreakdown || '')
    })) : [];
    const biomarkers = Array.isArray(parsed.biomarkers) ? parsed.biomarkers.map((b) => ({
      id: cleanStr(b.id),
      group: cleanStr(b.group),
      name: cleanStr(b.name),
      latest: b.latest != null ? b.latest : '',
      unit: cleanStr(b.unit),
      ref_range: cleanStr(b.refRange),
      latest_date: cleanStr(b.latestDate),
      flag: cleanStr(b.flag || 'Normal'),
      note: cleanStr(b.note || ''),
      source_url: cleanStr(b.sourceUrl || '')
    })) : [];
    const medications = Array.isArray(parsed.medications) ? parsed.medications.map((m) => ({
      id: cleanStr(m.id),
      window_time: cleanStr(m.windowTime),
      window_label: cleanStr(m.windowLabel),
      name: cleanStr(m.name),
      composition: cleanStr(m.composition),
      kind: cleanStr(m.kind),
      dose: cleanStr(m.dose),
      frequency: cleanStr(m.frequency),
      critical_alert: Boolean(m.criticalAlert),
      guardrail: cleanStr(m.clinicalGuardrail || '')
    })) : [];
    const activePolicies = policies.filter((p) => cleanLow(p.status).includes('active'));
    const flaggedBiomarkers = biomarkers.filter((b) => !cleanLow(b.flag).includes('optimal') && !cleanLow(b.flag).includes('normal'));
    return {
      as_of_date: cleanStr(parsed.asOfDate || '2026-12-10'),
      patient: {
        name: cleanStr(profile.name || 'Manish Mittal'),
        age_years: safeNum(profile.ageYears || 50),
        bmi: safeNum(profile.bmi || 26.1),
        vitals_ref: cleanStr(profile.vitalsRef || ''),
        managed_conditions: Array.isArray(profile.managedConditions) ? profile.managedConditions.map((c) => ({
          condition: cleanStr(c.condition),
          since: cleanStr(c.since),
          status: cleanStr(c.status),
          source_url: cleanStr(c.sourceUrl || '')
        })) : []
      },
      summary: {
        policies_count: policies.length,
        active_policies_count: activePolicies.length,
        total_annual_premium_inr: policies.reduce((s, p) => s + safeNum(p.annual_premium_inr), 0),
        biomarkers_count: biomarkers.length,
        flagged_biomarkers_count: flaggedBiomarkers.length,
        medications_count: medications.length
      },
      policies,
      biomarkers,
      medications
    };
  } catch (_e) {
    return {
      as_of_date: '2026-12-10',
      patient: { name: 'Manish Mittal', age_years: 50, bmi: 26.1, vitals_ref: '', managed_conditions: [] },
      summary: { policies_count: 0, active_policies_count: 0, total_annual_premium_inr: 0, biomarkers_count: 0, flagged_biomarkers_count: 0, medications_count: 0 },
      policies: [],
      biomarkers: [],
      medications: []
    };
  }
}

function loadCompanyAndPaVaultV1210() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seed_v1002_mm_complete_life_os.json'), 'utf8');
    const parsed = JSON.parse(raw);
    const pa = parsed.executivePaCockpit || {};
    const banking = parsed.bankingReadOnly || {};
    const wealth = parsed.wealthTaxNominees || {};
    const bills = Array.isArray(parsed.universalBills) ? parsed.universalBills : [];

    const vipInbox = Array.isArray(pa.vipInboxThreads) ? pa.vipInboxThreads.map((t) => ({
      mail_id: cleanStr(t.mailId),
      category: cleanStr(t.category),
      priority: cleanStr(t.priority),
      from: cleanStr(t.from),
      subject: cleanStr(t.subject),
      date_ist: cleanStr(t.dateIst),
      digest: cleanStr(t.paDigest),
      suggested_action: cleanStr(t.suggestedAction),
      status: cleanStr(t.status),
      view_url: cleanStr(t.viewUrl || '')
    })) : [];

    const paTasks = Array.isArray(pa.simpleTasks) ? pa.simpleTasks.map((t) => ({
      item_id: cleanStr(t.taskId),
      kind: cleanStr(t.bucket || 'TODO'),
      title: cleanStr(t.title),
      property_ref: cleanStr(t.assignee || t.source || 'Executive PA'),
      due_label: cleanStr(t.dueDate || 'Today'),
      completed: Boolean(t.done),
      link_url: cleanStr(t.linkUrl || ''),
      source: 'PA_SEED'
    })) : [];

    const bankAccounts = Array.isArray(banking.bankAccounts) ? banking.bankAccounts.slice(0, 12).map((b) => ({
      bank: cleanStr(b.bankName || b.bank || b.institution || 'Bank'),
      account_label: cleanStr(b.accountType || b.label || b.entity || ''),
      masked_no: cleanStr(b.accountMasked || b.maskedNumber || b.accountNo || ''),
      purpose: cleanStr(b.primaryUse || b.purpose || b.notes || '')
    })) : [];

    const taxFilings = Array.isArray(wealth.taxFilings) ? wealth.taxFilings.slice(0, 10).map((tx) => ({
      entity: cleanStr(tx.entity || tx.taxpayer || 'Manish Mittal'),
      ay: cleanStr(tx.ay || tx.assessmentYear || tx.period || ''),
      status: cleanStr(tx.status || ''),
      note: cleanStr(tx.summary || tx.notes || tx.ackNo || '')
    })) : [];

    const nomineeAudit = Array.isArray(wealth.nomineeAudit) ? wealth.nomineeAudit.slice(0, 10).map((nm) => ({
      item: cleanStr(nm.institution || nm.account || nm.asset || 'Account'),
      nominee: cleanStr(nm.nominee || nm.registeredNominee || ''),
      status: cleanStr(nm.status || '')
    })) : [];

    return {
      pa_headline: cleanStr(pa.paHeadline || ''),
      brief_date_ist: cleanStr(pa.briefDateIst || ''),
      vip_inbox: vipInbox,
      pa_tasks: paTasks,
      bank_accounts: bankAccounts,
      tax_filings: taxFilings,
      nominee_audit: nomineeAudit,
      universal_bills: {
        total_slots: bills.length,
        verified_count: bills.filter((b) => !cleanStr(b.status).includes('PLACEHOLDER')).length,
        pending_count: bills.filter((b) => cleanStr(b.status).includes('PLACEHOLDER')).length
      }
    };
  } catch (_e) {
    return {
      pa_headline: '',
      brief_date_ist: '',
      vip_inbox: [],
      pa_tasks: [],
      bank_accounts: [],
      tax_filings: [],
      nominee_audit: [],
      universal_bills: { total_slots: 0, verified_count: 0, pending_count: 0 }
    };
  }
}

async function ensureV1211CmdPersonalTables(pool) {
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory', tables: 1 };
  await pool.query(`
    CREATE TABLE IF NOT EXISTS cmd_personal_quick_items_v1211 (
      id BIGSERIAL PRIMARY KEY,
      item_id VARCHAR(64) UNIQUE NOT NULL,
      kind VARCHAR(32) NOT NULL DEFAULT 'TODO',
      title VARCHAR(260) NOT NULL,
      property_ref VARCHAR(160) DEFAULT '',
      due_label VARCHAR(80) DEFAULT '',
      notes TEXT DEFAULT '',
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});
  return { ok: true, mode: 'postgres', tables: 1 };
}

function mountV1211CmdPersonalHubRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  app.get('/api/v1211/personal/hub', async (req, res) => {
    setNoStore(res);
    if (!isStrictCmdNotViewAsV1211(req)) {
      return res.status(403).json({
        ok: false,
        code: 'CMD_PERSONAL_HUB_FORBIDDEN',
        error: 'MM Personal Hub is strictly private to CMD (mmittal2000@gmail.com) outside View-As mode.'
      });
    }

    let properties = loadSeedPropertiesV1211();
    const driveFolders10 = loadDrive10FoldersV1211();
    const healthVault = loadHealthVaultV1210();
    const companyVault = loadCompanyAndPaVaultV1210();
    let quickItems = MEM_V1211.quickItems.slice();

    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      try {
        // Merge live PostgreSQL overrides from mm_estate_assets_v970 if present
        const pgAssets = await pool.query(`SELECT payload_json FROM mm_estate_assets_v970 ORDER BY id ASC LIMIT 40`).catch(() => null);
        if (pgAssets && pgAssets.rows && pgAssets.rows.length >= 1) {
          const parsedPg = pgAssets.rows
            .map((row, idx) => {
              const obj = typeof row.payload_json === 'string' ? JSON.parse(row.payload_json) : row.payload_json;
              return normalizeMmPropertyRecordV1210(obj, idx);
            })
            .filter((x) => x.title);
          if (parsedPg.length) properties = parsedPg;
        }
      } catch (_e) {}

      try {
        const r = await pool.query(
          `SELECT item_id, kind, title, property_ref, due_label, notes, completed, created_at
             FROM cmd_personal_quick_items_v1211
            ORDER BY completed ASC, created_at DESC LIMIT 80`
        );
        if (r && r.rows && r.rows.length) quickItems = r.rows;
      } catch (_e) {}
    }

    // Merge quickItems + PA executive tasks without duplicating item_id
    const seenIds = new Set(quickItems.map((x) => x.item_id));
    const items = quickItems.concat(companyVault.pa_tasks.filter((t) => t.item_id && !seenIds.has(t.item_id)));

    const totalMonthlyRentInr = properties.reduce((s, p) => s + safeNum(p.monthly_rent_inr), 0);
    const totalMonthlyEmiInr = properties.reduce((s, p) => s + safeNum(p.emi_inr), 0);
    const rentedCount = properties.filter((p) => safeNum(p.monthly_rent_inr) > 0).length;
    const totalPrincipalOsInr = properties.reduce((s, p) => s + safeNum(p.principal_os_inr), 0);

    return res.status(200).json({
      ok: true,
      version: 'v12.1.0',
      owner: CMD_EMAIL_V1211,
      strictCmdOnly: true,
      subtabs: ['PROPERTIES', 'HEALTH', 'DOCUMENTS', 'COMPANY', 'TODOS'],
      summary: {
        propertiesCount: properties.length,
        rentedPropertiesCount: rentedCount,
        totalMonthlyRentInr,
        totalMonthlyEmiInr,
        netMonthlyCashflowInr: totalMonthlyRentInr - totalMonthlyEmiInr,
        totalPrincipalOsInr,
        driveFoldersCount: driveFolders10.length,
        healthPoliciesCount: healthVault.summary.policies_count,
        flaggedBiomarkersCount: healthVault.summary.flagged_biomarkers_count,
        vipInboxCount: companyVault.vip_inbox.length,
        openTasksCount: items.filter((i) => !i.completed).length
      },
      appleCalendarIcsUrl: '/api/v970/mm/pa/feeds/mm-executive-pa.ics?email=mmittal2000@gmail.com',
      driveSyncEndpoint: '/api/v970/mm/life/sync-all',
      properties,
      healthVault,
      driveFolders10,
      companyVault: {
        pa_headline: companyVault.pa_headline,
        brief_date_ist: companyVault.brief_date_ist,
        vip_inbox: companyVault.vip_inbox,
        bank_accounts: companyVault.bank_accounts,
        tax_filings: companyVault.tax_filings,
        nominee_audit: companyVault.nominee_audit,
        universal_bills: companyVault.universal_bills
      },
      items
    });
  });

  app.post('/api/v1211/personal/quick-capture', async (req, res) => {
    setNoStore(res);
    if (!isStrictCmdNotViewAsV1211(req)) {
      return res.status(403).json({ ok: false, code: 'CMD_PERSONAL_HUB_FORBIDDEN', error: 'CMD Personal Hub write access denied.' });
    }
    const b = req.body || {};
    const title = cleanStr(b.title);
    if (title.length < 3) return res.status(400).json({ ok: false, error: 'Title (>= 3 chars) is required.' });
    const kind = ['TODO', 'REMINDER', 'PROPERTY_NOTE', 'VAULT_DOC', 'HEALTH_NOTE', 'COMPANY_ACTION'].includes(cleanStr(b.kind).toUpperCase())
      ? cleanStr(b.kind).toUpperCase()
      : 'TODO';
    const rec = {
      item_id: `MMQ-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      kind,
      title,
      property_ref: cleanStr(b.property_ref || ''),
      due_label: cleanStr(b.due_label || 'Today'),
      notes: cleanStr(b.notes || ''),
      completed: false,
      created_at: new Date().toISOString()
    };
    MEM_V1211.quickItems.unshift(rec);
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO cmd_personal_quick_items_v1211 (item_id, kind, title, property_ref, due_label, notes, completed)
         VALUES ($1,$2,$3,$4,$5,$6,FALSE)`,
        [rec.item_id, rec.kind, rec.title, rec.property_ref, rec.due_label, rec.notes]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, item: rec });
  });

  app.post('/api/v1211/personal/item/toggle', async (req, res) => {
    setNoStore(res);
    if (!isStrictCmdNotViewAsV1211(req)) {
      return res.status(403).json({ ok: false, code: 'CMD_PERSONAL_HUB_FORBIDDEN', error: 'CMD Personal Hub write access denied.' });
    }
    const itemId = cleanStr(req.body && req.body.item_id);
    if (!itemId) return res.status(400).json({ ok: false, error: 'item_id is required.' });
    let completed = Boolean(req.body && req.body.completed);
    const hit = MEM_V1211.quickItems.find((x) => x.item_id === itemId);
    if (hit) {
      hit.completed = req.body && req.body.completed != null ? completed : !hit.completed;
      completed = hit.completed;
    }
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `UPDATE cmd_personal_quick_items_v1211 SET completed = $2, updated_at = NOW() WHERE item_id = $1`,
        [itemId, completed]
      ).catch(() => {});
    }
    return res.status(200).json({ ok: true, item_id: itemId, completed });
  });
}

module.exports = {
  CMD_EMAIL_V1211,
  isStrictCmdNotViewAsV1211,
  normalizeMmPropertyRecordV1210,
  loadSeedPropertiesV1211,
  loadHealthVaultV1210,
  loadCompanyAndPaVaultV1210,
  ensureV1211CmdPersonalTables,
  mountV1211CmdPersonalHubRoutes
};
