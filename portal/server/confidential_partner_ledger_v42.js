'use strict';
/**
 * SAMYAK ONE PORTAL — CONFIDENTIAL PARTNER LEDGERS & AUTO-ROYALTY ENGINE (Mumbai Cloud Run + PostgreSQL)
 * Ported 1:1 from PartnerLedgerConfidentialService.js (v26.9.0) for <3ms Mumbai Cloud Run execution.
 * STRICT ACCESS CONSTITUTION:
 *   - Default LOCKED to CMD (mmittal2000@gmail.com, vault.admin@samyakinfotech.com, vault.admin@samyakportal.com)
 *     and Accounts (slsharma365@gmail.com, sham9549813971@gmail.com, accounts@samyakinfotech.com).
 *   - Explicitly BLOCKS Audit (mamtayadav.lords@gmail.com, etc.), Sub-Admins, Managers, Branch Staff,
 *     and Partners (unless CMD explicitly unlocks Partner Self-View per branch or globally).
 */
const fs = require('fs');
const path = require('path');

const PRIVATE_LEDGER_SHEET_ID = '1Bcokxb-0LXdCHx7jWtLs1kqOc_95Kql7l8ypTDY7U5Q';
const PRIVATE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/' + PRIVATE_LEDGER_SHEET_ID + '/edit';

const CMD_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com'
]);

const ACCOUNTS_EMAILS = new Set([
  'slsharma365@gmail.com',
  'sham9549813971@gmail.com',
  'accounts@samyakinfotech.com'
]);

const EXPLICIT_BLOCK_EMAILS = new Set([
  'mamtayadav.lords@gmail.com',
  'mamtayadavlords@gmail.com',
  'palakbofficial03@gmail.com',
  'ajitsingh7023@gmail.com'
]);

const SEED_PATH = path.join(__dirname, 'seed_confidential_partner_ledger_v269.json');
let cachedSeedRaw = null;

function loadFreshSeedClone() {
  if (!cachedSeedRaw) {
    cachedSeedRaw = fs.existsSync(SEED_PATH)
      ? fs.readFileSync(SEED_PATH, 'utf8')
      : JSON.stringify({ gen: nowIstString(), kpis: {}, partners: [], mf_jv: [] });
  }
  return JSON.parse(cachedSeedRaw);
}

function nowIstString() {
  try {
    return new Date().toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (_e) {
    return new Date().toISOString();
  }
}

function cleanStr(v) {
  return v == null ? '' : String(v).replace(/\s+/g, ' ').trim();
}

async function initConfidentialPartnerLedgerTables(pool) {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mumbai_conf_partner_vis_v42 (
      scope_key TEXT PRIMARY KEY,
      visible BOOLEAN NOT NULL DEFAULT FALSE,
      updated_by TEXT,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS mumbai_conf_partner_notes_v42 (
      entry_id TEXT PRIMARY KEY,
      created_ist TEXT,
      logged_by TEXT,
      branch_code TEXT,
      action_type TEXT,
      adj_rs NUMERIC DEFAULT 0,
      note TEXT,
      partner_visible BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);
}

async function loadVisibilityMap(pool) {
  const vis = { globalPartnerSelfView: false, unlockedBranches: {}, extraAllowedStaff: {} };
  if (!pool) return vis;
  try {
    const { rows } = await pool.query('SELECT scope_key, visible, updated_by, updated_at FROM mumbai_conf_partner_vis_v42');
    for (const r of rows) {
      if (r.scope_key === '__GLOBAL__') {
        vis.globalPartnerSelfView = Boolean(r.visible);
      } else if (r.visible) {
        vis.unlockedBranches[r.scope_key] = {
          unlockedAt: r.updated_at ? new Date(r.updated_at).toISOString() : nowIstString(),
          by: r.updated_by || ''
        };
      }
    }
  } catch (_e) {}
  return vis;
}

async function loadSavedNotes(pool) {
  if (!pool) return [];
  try {
    const { rows } = await pool.query(
      'SELECT entry_id, created_ist, logged_by, branch_code, action_type, adj_rs, note, partner_visible FROM mumbai_conf_partner_notes_v42 ORDER BY created_at DESC LIMIT 250'
    );
    return rows.map(r => ({
      id: r.entry_id,
      at: r.created_ist,
      by: r.logged_by,
      branch: r.branch_code,
      type: r.action_type,
      adjRs: Number(r.adj_rs || 0),
      note: r.note,
      partnerVisible: Boolean(r.partner_visible)
    }));
  } catch (_e) {
    return [];
  }
}

function evaluateAccessProfile(user, rawCreds, vis, snap) {
  let email = '';
  let isImpersonating = false;
  if (user && typeof user === 'object') {
    email = cleanStr(user.email || user.userEmail || '').toLowerCase();
    isImpersonating = Boolean(user.isImpersonating);
  }
  if (!email && rawCreds && typeof rawCreds === 'object' && !rawCreds.sessionToken) {
    // Never trust unverified email without session; keep empty unless verified user resolved
    email = '';
  }
  if (!email || isImpersonating || EXPLICIT_BLOCK_EMAILS.has(email)) {
    return { allowed: false, mode: 'LOCKED_CMD_ACCOUNTS_ONLY', email, isCmd: false, isAccounts: false, isPartnerSelf: false };
  }
  if (CMD_EMAILS.has(email)) {
    return { allowed: true, mode: 'CMD_FULL', email, isCmd: true, isAccounts: true, isPartnerSelf: false, vis };
  }
  if (ACCOUNTS_EMAILS.has(email)) {
    return { allowed: true, mode: 'ACCOUNTS_FULL', email, isCmd: false, isAccounts: true, isPartnerSelf: false, vis };
  }
  const matchedBranches = [];
  for (const p of (snap.partners || [])) {
    if (p.em && String(p.em).trim().toLowerCase() === email) {
      if (vis.globalPartnerSelfView || vis.unlockedBranches[p.c]) {
        matchedBranches.push(p.c);
      }
    }
  }
  if (matchedBranches.length > 0) {
    return {
      allowed: true,
      mode: 'PARTNER_SELF_ONLY',
      email,
      isCmd: false,
      isAccounts: false,
      isPartnerSelf: true,
      partnerBranches: matchedBranches,
      vis: { globalPartnerSelfView: vis.globalPartnerSelfView, unlockedBranches: {} }
    };
  }
  return { allowed: false, mode: 'LOCKED_CMD_ACCOUNTS_ONLY', email, isCmd: false, isAccounts: false, isPartnerSelf: false };
}

function sanitizeForPartnerSelfView(p) {
  return {
    c: p.c, n: p.n, ct: p.ct, st: p.st, p: p.p, ph: p.ph, sim: p.sim, sb: p.sb,
    s: p.s, id: p.id, sl: p.sl, sll: p.sll, vis: true,
    sd: p.sd, sr: p.sr, sdu: p.sdu, ob: p.ob, wo: p.wo,
    rb: p.rb, rp: p.rp, rd: p.rd, dm: p.dm, ib: p.ib, ip: p.ip, idu: p.idu,
    m: (p.m || []).map(m => ({
      y: m.y, l: m.l, gr: m.gr, ed: m.ed, nr: m.nr, r: m.r,
      br: m.br, g: m.g, sm: m.sm, at: m.at, ec: m.ec,
      t15: m.t15, t11: m.t11, t75: m.t75, mtd: m.mtd
    })),
    py: (p.py || []).map(py => ({ d: py.d, t: py.t, s: 'Verified Payment', a: py.a })),
    em_d: [],
    fl: []
  };
}

async function getConfidentialPartnerLedgerBootstrapV269(pool, user, rawCreds) {
  const ds = loadFreshSeedClone();
  const vis = await loadVisibilityMap(pool);
  const acc = evaluateAccessProfile(user, rawCreds, vis, ds);
  if (!acc.allowed) {
    return {
      ok: false,
      allowed: false,
      mode: acc.mode,
      message: 'Confidential Partner Ledgers are restricted to CMD & Accounts Team.'
    };
  }
  const notes = await loadSavedNotes(pool);
  if (acc.isPartnerSelf) {
    const allowSet = new Set(acc.partnerBranches || []);
    return {
      ok: true,
      allowed: true,
      access: acc,
      generatedAt: ds.gen || nowIstString(),
      privateSheetUrl: '',
      partners: (ds.partners || []).filter(p => allowSet.has(p.c)).map(sanitizeForPartnerSelfView),
      mfJv: [],
      notes: []
    };
  }
  for (const p of (ds.partners || [])) {
    p.vis = Boolean(vis.globalPartnerSelfView || vis.unlockedBranches[p.c]);
  }
  return {
    ok: true,
    allowed: true,
    access: acc,
    generatedAt: ds.gen || nowIstString(),
    privateSheetUrl: PRIVATE_SHEET_URL,
    kpis: ds.kpis || {},
    partners: ds.partners || [],
    mfJv: ds.mf_jv || [],
    notes
  };
}

async function toggleConfidentialPartnerVisibilityV269(pool, user, rawCreds, payload) {
  const ds = loadFreshSeedClone();
  const vis = await loadVisibilityMap(pool);
  const acc = evaluateAccessProfile(user, rawCreds, vis, ds);
  if (!acc.allowed || !acc.isCmd) {
    return { ok: false, error: 'Only Manish Mittal (CMD) can unlock or lock Partner Self-View visibility.' };
  }
  const p = payload || {};
  const scopeKey = p.scope === 'GLOBAL' ? '__GLOBAL__' : cleanStr(p.branchCode);
  if (!scopeKey) return { ok: false, error: 'Missing branchCode or scope.' };
  const nextVis = Boolean(p.visible);
  if (pool) {
    await pool.query(
      `INSERT INTO mumbai_conf_partner_vis_v42 (scope_key, visible, updated_by, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (scope_key) DO UPDATE SET visible = EXCLUDED.visible, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
      [scopeKey, nextVis, acc.email]
    );
  }
  const updatedVis = await loadVisibilityMap(pool);
  return { ok: true, vis: updatedVis, updatedAt: nowIstString() };
}

async function saveConfidentialPartnerLedgerReviewV269(pool, user, rawCreds, payload) {
  const ds = loadFreshSeedClone();
  const vis = await loadVisibilityMap(pool);
  const acc = evaluateAccessProfile(user, rawCreds, vis, ds);
  if (!acc.allowed || (!acc.isCmd && !acc.isAccounts)) {
    return { ok: false, error: 'Restricted to CMD & Accounts Team.' };
  }
  const p = payload || {};
  const bc = cleanStr(p.branchCode);
  const noteText = cleanStr(p.note);
  const actionType = cleanStr(p.actionType || 'Reconciliation Note');
  const adjAmt = Number(p.adjustmentRs || 0);
  if (!bc || !noteText) {
    return { ok: false, error: 'Branch code and review note are required.' };
  }
  const entry = {
    id: 'CLN-' + Date.now(),
    at: nowIstString(),
    by: acc.email,
    branch: bc,
    type: actionType,
    adjRs: isNaN(adjAmt) ? 0 : Math.round(adjAmt * 100) / 100,
    note: noteText,
    partnerVisible: Boolean(p.showOnPartnerStatement)
  };
  if (pool) {
    await pool.query(
      `INSERT INTO mumbai_conf_partner_notes_v42 (entry_id, created_ist, logged_by, branch_code, action_type, adj_rs, note, partner_visible)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [entry.id, entry.at, entry.by, entry.branch, entry.type, entry.adjRs, entry.note, entry.partnerVisible]
    );
  }
  const notes = await loadSavedNotes(pool);
  return { ok: true, entry, notes };
}

module.exports = {
  initConfidentialPartnerLedgerTables,
  evaluateAccessProfile,
  getConfidentialPartnerLedgerBootstrapV269,
  toggleConfidentialPartnerVisibilityV269,
  saveConfidentialPartnerLedgerReviewV269
};
