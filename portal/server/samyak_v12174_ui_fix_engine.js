'use strict';
/**
 * v12.1.74 (Gate 192) — UI fix release: display-only switches.
 *   GET /api/v12174/ui-flags  → { ok, flags: { mobileShell: bool }, canEdit }     (any signed-in user)
 *   PUT /api/v12174/ui-flags  { mobileShell: bool } → { ok, flags }                 (CMD only, verified cookie identity)
 * The phone layout switch ("one mobile shell + one bottom bar") lives in the existing portal_settings key/value table
 * (key ui_mobile_shell_v12174). No row → ON (the release default). The release itself writes nothing; the only write is
 * the CMD's own tap on the switch. Reads never create tables: if portal_settings is missing the default applies.
 *
 *   GET /api/v12174/one-numbers → ONE read-only answer for the figures every screen and Ask Kanha quote:
 *     revenue (brand-owned fee collection this month — canonical metrics, same as Benchmarks / P&L / Finance),
 *     target, approvals (three different measures, each labelled), custodian cash (Hisab cash ledger, the one with
 *     the ₹0-difference check) and live centres. It only reads the existing cached SSOT functions
 *     (v12.1.67 snapshot, v12.1.40 cross-view SSOT, v12.1.32 cash SSOT); it writes nothing.
 */

const KEY_MOBILE_SHELL = 'ui_mobile_shell_v12174';
const cleanLow = (v) => String(v == null ? '' : v).trim().toLowerCase();

function cmdEmail() {
  try { return cleanLow(require('./samyak_v12163_branch_master').cmdEmailV12163()); } catch (_e) { return ''; }
}
function verifiedEmail(req) {
  const e = cleanLow(req && req.samyakVerifiedEmail);
  return e && e.includes('@') ? e : '';
}
const asBool = (v, dflt) => {
  const s = cleanLow(v);
  if (['1', 'true', 'on', 'yes'].includes(s)) return true;
  if (['0', 'false', 'off', 'no'].includes(s)) return false;
  return dflt;
};

// 30 s in-process cache so every page load does not hit the DB.
let cache = { at: 0, flags: null };
async function readFlagsV12174(pool) {
  if (cache.flags && Date.now() - cache.at < 30000) return cache.flags;
  const flags = { mobileShell: true };
  if (pool && typeof pool.query === 'function') {
    try {
      const r = await pool.query('SELECT setting_value FROM portal_settings WHERE setting_key = $1', [KEY_MOBILE_SHELL]);
      if (r && r.rows && r.rows[0]) flags.mobileShell = asBool(r.rows[0].setting_value, true);
    } catch (_e) { /* table missing or DB slow: the default applies */ }
  }
  cache = { at: Date.now(), flags };
  return flags;
}

// ---------------------------------------------------------------------------
// One number everywhere (read-only)
// ---------------------------------------------------------------------------
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
const withTimeout = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((r) => setTimeout(() => r(null), ms))]);
let cashCache = { at: 0, v: null, inflight: null };
async function cashSsotCached(pool) {
  if (cashCache.v && Date.now() - cashCache.at < 60000) return cashCache.v;
  if (!cashCache.inflight) {
    cashCache.inflight = Promise.resolve()
      .then(() => require('./samyak_v12132_cash_ssot_forms_audit_engine').computeCanonicalCashSsotV12132(pool, {}))
      .then((v) => { if (v && v.ok !== false) cashCache = { at: Date.now(), v, inflight: null }; else cashCache.inflight = null; return cashCache.v; })
      .catch(() => { cashCache.inflight = null; return cashCache.v; });
  }
  return cashCache.v || withTimeout(cashCache.inflight, 9000);
}

/** Money figures (brand-owned revenue + target) from the v12.1.67 canonical snapshot (its own 30 s cache). */
async function revenueCoreV12174(pool, deps = {}) {
  const snap = await withTimeout(require('./samyak_v12167_release_engine').computeSnapshotV12167(pool, deps, { isAccounts: true }), 12000);
  if (!snap || !snap.revenue) return null;
  return {
    brandOwnedMonthRs: num(snap.revenue.brandOwnedMtdRs),
    netRs: num(snap.revenue.netRs),
    refundsRs: num(snap.revenue.refundsRs),
    centres: num(snap.revenue.centres),
    targetRs: snap.target ? num(snap.target.rs) : 0,
    targetLabel: snap.target ? String(snap.target.label || '') : '',
    asOfIst: snap.asOfIst || '',
    monthPrefix: snap.monthPrefix || ''
  };
}

async function computeOneNumbersV12174(pool, deps, v) {
  const money = Boolean(v && (v.isCmd || v.isSubAdmin || v.isAccounts || v.isAudit));
  const s67 = require('./samyak_v12167_release_engine');
  const s40 = require('./samyak_v12140_cross_view_ssot_engine');
  const [snap, cross, cash] = await Promise.all([
    withTimeout(s67.computeSnapshotV12167(pool, deps, v), 12000),
    withTimeout(s40.getCrossViewSsotV12140(pool, deps), 12000),
    money ? cashSsotCached(pool) : null
  ]);
  const out = { ok: true, version: 'v12.1.74-one-numbers', asOfIst: (snap && snap.asOfIst) || (cross && cross.computedAtIst) || '' };
  const appr = (snap && snap.approvals) || {};
  out.approvals = {
    waitingForYou: { n: num(appr.mine), label: 'Waiting for you (dependent on me)' },
    teamAllPending: { n: num(appr.team), label: 'Team · all pending' },
    cmdMoneyDecisions: { n: num(cross && cross.approvals && cross.approvals.cmdApprovalsPending), label: 'CMD money decisions pending (Hisab · corrections · logged · financial)' },
    source: 'Approvals in one place (/api/v12163/approvals/unified) + CMD queues (/api/v12140/cross-view/ssot)'
  };
  const c = (cross && cross.centers) || {};
  out.centres = {
    live: num(c.liveCenters), brandOwned: num(c.brandOwnedHubs), partnersAll: num(c.partnersTotal),
    formula: String(c.formula || ''), label: 'Live centres (active partners + brand-owned)'
  };
  if (money) {
    const rv = snap && snap.revenue;
    out.revenue = rv ? {
      brandOwnedMonthRs: num(rv.brandOwnedMtdRs), netRs: num(rv.netRs), refundsRs: num(rv.refundsRs), centres: num(rv.centres),
      label: 'Brand-owned fee collection this month (before refunds)', netLabel: 'After refunds', source: rv.source || 'canonical metrics'
    } : null;
    out.target = snap && snap.target ? { rs: num(snap.target.rs), label: String(snap.target.label || '') } : null;
    const cs = (cash && cash.custodianSummary) || {};
    const list = (cash && Array.isArray(cash.custodians)) ? cash.custodians : [];
    out.custodianCash = {
      rs: Math.round(num(cs.exactTotalRs || cs.totalLiveCashInHandRs || (cross && cross.cashDues && cross.cashDues.cash && cross.cashDues.cash.exactRs))),
      custodians: list.length || num(cs.custodianCount),
      withCash: list.filter((x) => Math.round(num(x.liveCashInHandRs != null ? x.liveCashInHandRs : x.balanceRs)) !== 0).length,
      label: 'Cash with custodians (Hisab cash ledger)',
      otherLedger: snap && snap.custodians ? { rs: Math.round(num(snap.custodians.totalRs)), count: num(snap.custodians.count), label: 'Custodian ledger (v12.1.63) — differs; listed for the data-trust release' } : null
    };
  }
  return out;
}

function mountV12174UiFixRoutes(app, deps = {}) {
  const getPool = deps.getPool || (() => null);

  app.get('/api/v12174/ui-flags', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const email = verifiedEmail(req);
    if (!email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const flags = await readFlagsV12174(getPool());
    return res.json({ ok: true, flags, canEdit: Boolean(email && email === cmdEmail()) });
  });

  app.get('/api/v12174/one-numbers', async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    if (!verifiedEmail(req)) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    let v = null;
    try { v = require('./samyak_v12144_mega_release_engine').resolveViewerV12144(req, deps); } catch (_e) { v = null; }
    if (!v) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (v.isPartner || v.isArpita || v.isMamta) return res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN', error: 'Not available for partner accounts.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable — try again in a minute.' });
    try { return res.json(await computeOneNumbersV12174(pool, deps, v)); } catch (_e) { return res.status(500).json({ ok: false, error: 'Figures unavailable — try again.' }); }
  });

  app.put('/api/v12174/ui-flags', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const email = verifiedEmail(req);
    if (!email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (email !== cmdEmail()) return res.status(403).json({ ok: false, code: 'CMD_ONLY', error: 'Only the CMD can change this setting.' });
    const b = req.body || {};
    if (typeof b.mobileShell !== 'boolean') return res.status(400).json({ ok: false, error: 'mobileShell must be true or false.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable — try again in a minute.' });
    try {
      await pool.query(
        `INSERT INTO portal_settings (setting_key, setting_value, updated_by, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [KEY_MOBILE_SHELL, b.mobileShell ? 'on' : 'off', email]
      );
      cache = { at: 0, flags: null };
      return res.json({ ok: true, flags: await readFlagsV12174(pool) });
    } catch (_e) {
      return res.status(500).json({ ok: false, error: 'Could not save the setting — try again.' });
    }
  });
}

module.exports = { mountV12174UiFixRoutes, readFlagsV12174, computeOneNumbersV12174, revenueCoreV12174, KEY_MOBILE_SHELL, _resetCacheV12174: () => { cache = { at: 0, flags: null }; } };
