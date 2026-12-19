'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.64 (Gate 183) — Partner Royalty Engine (Dec-2026 slabs, CMD 16-Dec-2026)
 * ============================================================================
 *  Two Partner categories (Partner Master status; CMD may override per Partner):
 *   • 15% category ("Active 15%", full HQ support + hiring — hiring is enabled ONLY here):
 *       paid on/before the 3rd of the next month 23:59:59 IST → 11% early-pay rate (current month only, never arrears);
 *       from the 4th 00:00 IST → 15%; still unpaid → +10% penalty per completed month after the 4th.
 *   • 7.5% category ("Active 7.5%", zero hiring, no full HQ support): flat 7.5% due by the 3rd;
 *       unpaid → +10% per week started after the 3rd (weeks 1–4), then +10% per completed month after the 4th.
 *  Per-Partner custom rates: CMD only (samyak_v12164_royalty_overrides, every change audited).
 *  Net Royalty Base = Gross collections − paid Certificate / Book / similar pass-through charges. Royalty, SIM, previous
 *  dues and GST are NEVER deducted. Penalties apply to the royalty amount; 18% GST is charged on royalty + penalty.
 *  SIM (₹354 per centre per month) is a separate line, never part of the base.
 *  Anti-fraud: any Partner fee reduction or cancellation is DANGEROUS in the Approvals Hub (Girish → CMD waiver only).
 * ============================================================================
 */

const VER_V12164_RY = 'v12.1.64-royalty';
const GST_PCT_V12164 = 18;
const SIM_RS_V12164 = 354;
const SLABS_V12164 = Object.freeze({
  STANDARD_15: Object.freeze({ fullPct: 15, earlyPct: 11, label: '15% category' }),
  LITE_7_5: Object.freeze({ fullPct: 7.5, earlyPct: 7.5, label: '7.5% category' })
});
const ALLOWED_DEDUCTIONS_V12164 = Object.freeze(['certChargesPaidRs', 'bookChargesPaidRs', 'otherPassThroughPaidRs']);
const NEVER_DEDUCT_V12164 = Object.freeze(['royalty', 'sim', 'prevDues', 'previousDues', 'gst']);

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function rs(n) { return Math.round(num(n)); }

/**
 * v12.1.77 (CMD 18-Dec-2026: "Mamta's is not JV, pure franchise" — "Yes, everywhere"): only Arpita's JV centres
 * (profit-sharing partner) have no royalty. Mamta's centres (Partner Master center_class still MAMTA_JV until the v12177 migration is applied)
 * are franchise: royalty applies on all money received, no JV split.
 */
function isNoRoyaltyJvClassV12177(centerClass) {
  const c = cleanStr(centerClass).toUpperCase();
  return /JV/.test(c) && !/MAMTA/.test(c);
}
/** SQL twin of isNoRoyaltyJvClassV12177 (for a Partner Master `center_class` column reference). */
function noRoyaltyJvSqlV12177(col) { return `(COALESCE(${col}, '') ~* 'JV' AND COALESCE(${col}, '') !~* 'MAMTA')`; }

/** Pure — category from Partner Master status (+ CMD override). */
function slabCategoryV12164(partnerStatus, override) {
  if (override && SLABS_V12164[override.slab_category || override.slabCategory]) return override.slab_category || override.slabCategory;
  return /7\.5\s*%/.test(cleanStr(partnerStatus)) ? 'LITE_7_5' : 'STANDARD_15';
}

/** Pure — hiring is allowed only for an Active 15% Partner. */
function hiringAllowedV12164(partnerStatus, override) {
  return /^active/i.test(cleanStr(partnerStatus)) && slabCategoryV12164(partnerStatus, override) === 'STANDARD_15';
}

/** Pure — IST epoch ms helpers for the month after `ym` ('YYYY-MM'). */
function dueWindowV12164(ym) {
  const [y, m] = cleanStr(ym).split('-').map(Number);
  const dueY = m === 12 ? y + 1 : y;
  const dueM = m === 12 ? 1 : m + 1;
  const day4StartMs = Date.UTC(dueY, dueM - 1, 4, 0, 0, 0) - 19800000; // 4th 00:00:00 IST
  return { dueY, dueM, day3EndMs: day4StartMs - 1, day4StartMs, dueLabel: `${String(3).padStart(2, '0')}-${String(dueM).padStart(2, '0')}-${dueY} 23:59:59 IST` };
}

/** Pure — completed calendar months from the 4th of the due month to `evalMs` (IST). */
function completedMonthsLateV12164(day4StartMs, evalMs) {
  if (evalMs < day4StartMs) return 0;
  const a = new Date(day4StartMs + 19800000); const b = new Date(evalMs + 19800000);
  let months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth());
  if (b.getUTCDate() < a.getUTCDate()) months -= 1;
  return Math.max(0, months);
}

/**
 * Pure — one month's royalty.
 * input: { month 'YYYY-MM', grossCollectionsRs, deductions {certChargesPaidRs, bookChargesPaidRs, otherPassThroughPaidRs},
 *          partnerStatus, override {slab_category, custom_full_rate_pct, custom_early_rate_pct}, paidAtIso, nowMs, isArrear }
 */
function computeRoyaltyV12164(input = {}) {
  const month = cleanStr(input.month);
  if (!/^\d{4}-\d{2}$/.test(month)) return { ok: false, error: 'Month must look like 2026-12.' };
  const category = slabCategoryV12164(input.partnerStatus, input.override);
  const slab = SLABS_V12164[category];
  const ov = input.override || {};
  const fullPct = ov.custom_full_rate_pct != null && ov.custom_full_rate_pct !== '' ? num(ov.custom_full_rate_pct) : slab.fullPct;
  const earlyPct = ov.custom_early_rate_pct != null && ov.custom_early_rate_pct !== '' ? num(ov.custom_early_rate_pct) : slab.earlyPct;
  const gross = Math.max(0, rs(input.grossCollectionsRs));
  const ded = input.deductions || {};
  const ignored = Object.keys(ded).filter((k) => !ALLOWED_DEDUCTIONS_V12164.includes(k));
  const dedRs = Math.min(gross, ALLOWED_DEDUCTIONS_V12164.reduce((s, k) => s + Math.max(0, rs(ded[k])), 0));
  const baseRs = gross - dedRs;
  const w = dueWindowV12164(month);
  const paidMs = input.paidAtIso ? Date.parse(input.paidAtIso) : NaN;
  const isPaid = Number.isFinite(paidMs);
  const evalMs = isPaid ? paidMs : num(input.nowMs || Date.now());
  const onTime = evalMs <= w.day3EndMs;
  const ratePct = onTime && !input.isArrear ? earlyPct : fullPct;
  const royaltyRs = Math.round(baseRs * ratePct / 100);
  let penaltyPct = 0;
  let penaltyRule = 'none';
  if (!onTime) {
    const monthsLate = completedMonthsLateV12164(w.day4StartMs, evalMs);
    if (category === 'LITE_7_5') {
      const daysLate = Math.floor((evalMs - w.day4StartMs) / 86400000) + 1;
      const weeks = Math.min(4, Math.ceil(daysLate / 7));
      penaltyPct = 10 * weeks + 10 * monthsLate;
      penaltyRule = `10% × ${weeks} week(s) + 10% × ${monthsLate} month(s)`;
    } else {
      penaltyPct = 10 * monthsLate;
      penaltyRule = monthsLate ? `10% × ${monthsLate} month(s)` : 'none (15% rate applies from the 4th)';
    }
  }
  const penaltyRs = Math.round(royaltyRs * penaltyPct / 100);
  const gstRs = Math.round((royaltyRs + penaltyRs) * GST_PCT_V12164 / 100);
  return {
    ok: true, version: VER_V12164_RY, month, category, categoryLabel: slab.label, customRate: Boolean(ov.custom_full_rate_pct != null || ov.custom_early_rate_pct != null),
    grossCollectionsRs: gross, deductionsRs: dedRs, ignoredDeductions: ignored, netBaseRs: baseRs,
    ratePct, earlyRatePct: earlyPct, fullRatePct: fullPct, onTime, isPaid, isArrear: Boolean(input.isArrear),
    dueBy: w.dueLabel, royaltyRs, penaltyPct, penaltyRule, penaltyRs, gstRs, simRs: SIM_RS_V12164,
    totalPayableRs: royaltyRs + penaltyRs + gstRs + SIM_RS_V12164
  };
}

/** Pure — Partner fee reduction / cancellation is always DANGEROUS (anti-fraud; Girish → CMD waiver only). */
function partnerFeeChangeRiskV12164(change = {}) {
  const isPartner = Boolean(change.isPartnerBranch);
  const before = num(change.feeBeforeRs); const after = num(change.feeAfterRs);
  const reduction = after < before;
  const cancel = /cancel|drop|refund/i.test(cleanStr(change.newStatus));
  if (isPartner && (reduction || cancel)) return { risk: 'DANGEROUS', route: ['Girish', 'CMD'], why: reduction ? `Partner fee reduced by ₹${rs(before - after).toLocaleString('en-IN')}` : 'Partner admission cancelled' };
  return { risk: reduction ? 'REVIEW' : 'SAFE', route: [], why: '' };
}

function mountV12164RoyaltyRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const branchMaster = require('./samyak_v12163_branch_master');
  const who = (req) => branchMaster.identityV12163(req, deps.samyakV700);
  app.get('/api/v12164/royalty/:branch', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = who(req);
    if (!id) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (id.isPartner) return res.status(403).json({ ok: false, error: 'Not available for partner accounts.' });
    if (!(id.isCmd || id.isSubAdmin || id.isAccounts || id.isFranchiseTeam)) return res.status(403).json({ ok: false, error: 'For CMD, Accounts and the Franchise team.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const branch = cleanStr(req.params.branch);
    const month = cleanStr(req.query.month) || new Date(Date.now() + 19800000 - 30 * 86400000).toISOString().slice(0, 7);
    const pm = (await pool.query(`SELECT current_status, center_class, last_royalty_paid_date FROM samyak_partner_master_ssot_v12135 WHERE LOWER(branch_code) = LOWER($1) LIMIT 1`, [branch]).catch(() => ({ rows: [] }))).rows[0];
    if (!pm) return res.status(404).json({ ok: false, error: 'Partner not found in the Partner Master.' });
    if (isNoRoyaltyJvClassV12177(pm.center_class)) return res.status(403).json({ ok: false, error: 'Joint-venture centres have no royalty.' });
    const ov = (await pool.query(`SELECT * FROM samyak_v12164_royalty_overrides WHERE LOWER(branch_code) = LOWER($1)`, [branch]).catch(() => ({ rows: [] }))).rows[0] || null;
    // Gross collections = the same canonical receipts definition as Home / Performance / P&L, for this one branch.
    const truthH = require('./samyak_v1212_brand_owned_truth_helper');
    const g = await pool.query(`${truthH.CANONICAL_V751_RECEIPTS_CTE_SQL} SELECT COALESCE(SUM(amount_rs), 0)::bigint AS rs FROM canonical_dedup WHERE LOWER(TRIM(branch)) = LOWER(TRIM($3))`,
      [`${month}%`, `${month}-31`, branch]).catch(() => ({ rows: [{ rs: null }] }));
    const grossRs = g.rows[0] ? g.rows[0].rs : null;
    if (grossRs == null) return res.status(503).json({ ok: false, error: 'Collections for this month are unavailable — try again in a minute.' });
    const out = computeRoyaltyV12164({
      month, grossCollectionsRs: grossRs, partnerStatus: pm.current_status, override: ov,
      deductions: { certChargesPaidRs: req.query.certPaid, bookChargesPaidRs: req.query.bookPaid, otherPassThroughPaidRs: req.query.otherPaid },
      paidAtIso: cleanStr(req.query.paidAt) || null
    });
    return res.json(Object.assign({ branch, partnerStatus: pm.current_status, hiringAllowed: hiringAllowedV12164(pm.current_status, ov), override: ov, canEditOverride: id.isCmd }, out));
  });
  app.put('/api/v12164/royalty/overrides/:branch', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = who(req);
    if (!id) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (!id.isCmd) return res.status(403).json({ ok: false, error: 'Only CMD can change a Partner royalty rate.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const b = req.body || {};
    const branch = cleanStr(req.params.branch);
    const cat = cleanStr(b.slabCategory);
    if (cat && !SLABS_V12164[cat]) return res.status(400).json({ ok: false, error: 'Category must be the 15% or the 7.5% category.' });
    const pct = (v) => (v == null || v === '' ? null : num(v));
    const full = pct(b.customFullRatePct); const early = pct(b.customEarlyRatePct);
    if ((full != null && (full < 0 || full > 50)) || (early != null && (early < 0 || early > 50))) return res.status(400).json({ ok: false, error: 'Rates must be between 0% and 50%.' });
    const before = (await pool.query(`SELECT * FROM samyak_v12164_royalty_overrides WHERE branch_code = $1`, [branch])).rows[0] || null;
    const after = (await pool.query(`INSERT INTO samyak_v12164_royalty_overrides (branch_code, slab_category, custom_full_rate_pct, custom_early_rate_pct, note, updated_by)
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (branch_code) DO UPDATE SET slab_category = EXCLUDED.slab_category, custom_full_rate_pct = EXCLUDED.custom_full_rate_pct,
          custom_early_rate_pct = EXCLUDED.custom_early_rate_pct, note = EXCLUDED.note, updated_by = EXCLUDED.updated_by, updated_at = NOW()
        RETURNING *`, [branch, cat || null, full, early, cleanStr(b.note).slice(0, 300), id.email])).rows[0];
    await pool.query(`INSERT INTO samyak_v12164_royalty_override_audit (branch_code, before_json, after_json, changed_by) VALUES ($1, $2, $3, $4)`, [branch, before, after, id.email]);
    return res.json({ ok: true, override: after });
  });
}

module.exports = {
  VER_V12164_RY,
  SLABS_V12164,
  ALLOWED_DEDUCTIONS_V12164,
  NEVER_DEDUCT_V12164,
  slabCategoryV12164,
  hiringAllowedV12164,
  dueWindowV12164,
  completedMonthsLateV12164,
  computeRoyaltyV12164,
  partnerFeeChangeRiskV12164,
  isNoRoyaltyJvClassV12177,
  noRoyaltyJvSqlV12177,
  mountV12164RoyaltyRoutes
};
