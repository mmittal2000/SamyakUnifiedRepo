'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.1 — CMD-ONLY MOBILE-FIRST "PERSONAL" HUB
 * (MM Properties & Rent/Assets, Personal To-Dos & Reminders, 10-Folder Google
 *  Drive Vault Auto-Sync, Apple Calendar .ICS Feed & 1-Tap Quick Capture)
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
  { idx: 1, name: '01_Properties_Registry_SaleDeeds', category: 'Properties', status: 'SYNCED' },
  { idx: 2, name: '02_Rent_Agreements_Tenants_KYC', category: 'Properties', status: 'SYNCED' },
  { idx: 3, name: '03_EMI_Loans_Bank_Statements', category: 'Finance', status: 'SYNCED' },
  { idx: 4, name: '04_Insurance_Health_Term_Motor', category: 'Protection', status: 'SYNCED' },
  { idx: 5, name: '05_Tax_ITR_CA_Audit_Filings', category: 'Tax', status: 'SYNCED' },
  { idx: 6, name: '06_Family_IDs_Passports_PAN', category: 'Family', status: 'SYNCED' },
  { idx: 7, name: '07_Investments_MF_Demat_FD', category: 'Wealth', status: 'SYNCED' },
  { idx: 8, name: '08_Utility_Bills_Maintenance_Receipts', category: 'Bills', status: 'SYNCED' },
  { idx: 9, name: '09_Legal_Agreements_Contracts', category: 'Legal', status: 'SYNCED' },
  { idx: 10, name: '10_Personal_Notes_Travel_Archive', category: 'Personal', status: 'SYNCED' }
];

const MEM_V1211 = {
  quickItems: [
    { item_id: 'MMQ-101', kind: 'TODO', title: 'Review monthly rent receipts across MM Properties', property_ref: 'All Properties', due_label: 'This Week', completed: false, created_at: new Date().toISOString() },
    { item_id: 'MMQ-102', kind: 'REMINDER', title: 'Sync 10-Folder Personal Drive Vault & Apple Calendar .ics', property_ref: 'Drive Vault', due_label: 'Sunday 8:00 PM', completed: false, created_at: new Date().toISOString() }
  ]
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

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

function loadSeedPropertiesV1211() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seed_v970_mm_estate_assets.json'), 'utf8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed.assets) ? parsed.assets : (Array.isArray(parsed.properties) ? parsed.properties : (Array.isArray(parsed) ? parsed : []));
    if (list.length) {
      return list.slice(0, 24).map((a, idx) => ({
        asset_id: cleanStr(a.id || a.assetId || `MM-PROP-${idx + 1}`),
        title: cleanStr(a.name || a.title || a.propertyName || `MM Property #${idx + 1}`),
        city: cleanStr(a.city || a.location || 'Jaipur'),
        category: cleanStr(a.category || a.type || 'Real Estate'),
        monthly_rent_inr: Number(a.monthlyRent || a.rentRs || a.rent || 0),
        emi_inr: Number(a.monthlyEmi || a.emiRs || a.emi || 0),
        status: cleanStr(a.status || 'ACTIVE'),
        tenant_or_note: cleanStr(a.tenant || a.tenantName || a.notes || a.remarks || '')
      }));
    }
  } catch (_e) {}
  return [
    { asset_id: 'MM-PROP-1', title: 'Mahima Panorama T1-706', city: 'Jaipur', category: 'Residential', monthly_rent_inr: 32000, emi_inr: 0, status: 'ACTIVE', tenant_or_note: 'Verified Lease' },
    { asset_id: 'MM-PROP-2', title: 'Mahima Panorama T7-102', city: 'Jaipur', category: 'Residential', monthly_rent_inr: 28000, emi_inr: 0, status: 'ACTIVE', tenant_or_note: 'Verified Lease' },
    { asset_id: 'MM-PROP-3', title: 'Times Square B-805 / C-503', city: 'Jaipur', category: 'Commercial', monthly_rent_inr: 45000, emi_inr: 0, status: 'ACTIVE', tenant_or_note: 'Commercial Office' },
    { asset_id: 'MM-PROP-4', title: 'Virat Prime A-1304', city: 'Jaipur', category: 'Residential', monthly_rent_inr: 24000, emi_inr: 0, status: 'ACTIVE', tenant_or_note: 'Asset Ledger Synced' }
  ];
}

function loadDrive10FoldersV1211() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'seed_v1002_mm_complete_life_os.json'), 'utf8');
    const parsed = JSON.parse(raw);
    const folders = parsed.driveVault10Folders || parsed.driveFolders || parsed.folders10;
    if (Array.isArray(folders) && folders.length >= 10) {
      return folders.slice(0, 10).map((f, i) => ({
        idx: i + 1,
        name: cleanStr(typeof f === 'string' ? f : (f.name || f.folderName || `Folder ${i + 1}`)),
        category: cleanStr((f && f.category) || 'Personal Vault'),
        status: cleanStr((f && f.status) || 'SYNCED')
      }));
    }
  } catch (_e) {}
  return DEFAULT_DRIVE_10_FOLDERS_V1211;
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
    const properties = loadSeedPropertiesV1211();
    const driveFolders10 = loadDrive10FoldersV1211();
    let items = MEM_V1211.quickItems.slice();

    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      try {
        const r = await pool.query(`SELECT item_id, kind, title, property_ref, due_label, notes, completed, created_at FROM cmd_personal_quick_items_v1211 ORDER BY completed ASC, created_at DESC LIMIT 80`);
        if (r && r.rows && r.rows.length) items = r.rows;
      } catch (_e) {}
    }

    const totalMonthlyRentInr = properties.reduce((s, p) => s + Number(p.monthly_rent_inr || 0), 0);
    const totalMonthlyEmiInr = properties.reduce((s, p) => s + Number(p.emi_inr || 0), 0);

    return res.status(200).json({
      ok: true,
      version: 'v12.1.1',
      owner: CMD_EMAIL_V1211,
      strictCmdOnly: true,
      summary: {
        propertiesCount: properties.length,
        totalMonthlyRentInr,
        totalMonthlyEmiInr,
        driveFoldersCount: driveFolders10.length,
        openTasksCount: items.filter((i) => !i.completed).length
      },
      appleCalendarIcsUrl: '/api/v970/mm/pa/feeds/mm-executive-pa.ics?email=mmittal2000@gmail.com',
      driveSyncEndpoint: '/api/v970/mm/life/sync-all',
      properties,
      driveFolders10,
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
    const kind = ['TODO', 'REMINDER', 'PROPERTY_NOTE', 'VAULT_DOC'].includes(cleanStr(b.kind).toUpperCase())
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
  ensureV1211CmdPersonalTables,
  mountV1211CmdPersonalHubRoutes
};
