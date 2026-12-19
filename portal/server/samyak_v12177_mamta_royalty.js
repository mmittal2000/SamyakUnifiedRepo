'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.77 — royalty on Mamta's franchise centres, behind a switch
 * ============================================================================
 * CMD 18-Dec-2026: Mamta's centres are pure franchise (not JV) and pay royalty like every other franchise partner once
 * her Partner Master record is Active. Hard rule: no royalty row may be saved for her centres until CMD has seen the
 * count and the ₹ — so the new eligibility sits behind one switch:
 *
 *   SAMYAK_V12177_MAMTA_ROYALTY = off (default) | preview | on
 *     off     — the monthly auto-bill (runRoyaltyBillingV12168) skips her centres; a manual royalty record for them
 *               (mark-paid / pay-with-proof) is refused with 409. Nothing is saved.
 *     preview — same as off for saving; the monthly auto-bill also counts what it WOULD bill (count + ₹, no row).
 *     on      — her centres are billed exactly like every other franchise partner: Partner Master status Active, same
 *               15% / 7.5% slab, same canonical receipts, same partner_royalty_ledger_v12130 row.
 *   Any other value reads as off.
 *
 * GET /api/v12177/mamta-royalty/preview (CMD only, read-only — SELECTs only, any switch value): per centre, per month,
 * receipts count + ₹ received + the bill the monthly run would save, why it is (not) saved today, and how to undo.
 *
 * Every other partner's royalty is untouched: the switch only ever looks at Mamta's centres (Partner Master
 * center_class MAMTA_JV, center_type "… Mamta …", or the Branch Master 'Mamta Owned' group). Arpita's JV centres stay
 * royalty-free (isNoRoyaltyJvClassV12177). Words "Partner" / "JV" / owner names are in CMD-only replies; the refusal a
 * centre may see is neutral.
 * ============================================================================
 */

const VER_V12177_MR = 'v12.1.77-mamta-royalty';
const MODES_V12177_MR = Object.freeze(['off', 'preview', 'on']);
const MAX_MONTHS_V12177_MR = 12;
const REFUSAL_V12177_MR = Object.freeze({
  ok: false,
  code: 'ROYALTY_NOT_STARTED_V12177',
  error: 'Royalty for this centre has not started yet. Head Office will confirm before any royalty is recorded.'
});

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function bm() { return require('./samyak_v12163_branch_master'); }
function ry() { return require('./samyak_v12164_royalty_engine'); }

/** off (default) | preview | on — anything else is off. */
function mamtaRoyaltyModeV12177(env = process.env) {
  const m = cleanLow(env && env.SAMYAK_V12177_MAMTA_ROYALTY);
  return MODES_V12177_MR.includes(m) ? m : 'off';
}
/** True only when CMD switched it on — the one condition under which a royalty row may be saved for her centres. */
function mamtaRoyaltySaveAllowedV12177(env = process.env) { return mamtaRoyaltyModeV12177(env) === 'on'; }

/**
 * Is this one of Mamta's centres? Accepts a Partner Master row ({ branch_code, center_class, center_type }) or a
 * branch name / code. Works before and after migration v12177/001 (center_class MAMTA_JV → FRANCHISE, center_type
 * → 'Franchise (Mamta group)', branches.ownership_group 'Mamta Owned' kept).
 */
function isMamtaRoyaltyBranchV12177(rowOrName) {
  if (rowOrName && typeof rowOrName === 'object') {
    if (/MAMTA/i.test(cleanStr(rowOrName.center_class)) || /mamta/i.test(cleanStr(rowOrName.center_type))) return true;
    try { return bm().isMamtaGroupV12177(cleanStr(rowOrName.branch_code)); } catch (_e) { return false; }
  }
  try { return bm().isMamtaGroupV12177(cleanStr(rowOrName)); } catch (_e) { return false; }
}

/**
 * Key from a royalty write request → is it Mamta's centre? v12.1.78 (area + city): Branch Master identity only — exact
 * code / name / canonical / alias / "City - Area", or a short area label that exactly ONE centre has ("Manu Marg").
 * The old substring fallback (`mamtaGroupSetLow.some(m => m.includes(key))`) is gone: an area several centres share
 * ("Vaishali Nagar" — Ajmer franchise and Jaipur Brand-Owned) or a bare city never names her centre. The v12130 route
 * itself no longer resolves a partial name (exact code / name / alias, else 404).
 */
function isMamtaRoyaltyKeyV12177(key) {
  const k = cleanStr(key);
  if (!k) return false;
  if (isMamtaRoyaltyBranchV12177(k)) return true;
  let canon = '';
  try {
    const id = require('./samyak_v12178_branch_identity');
    canon = id.resolveCanonicalV12178(k) || (k.split(/\s+-\s+/).length < 2 ? id.canonicalOfUniqueAreaV12178(k) : '');
  } catch (_e) { canon = ''; }
  return Boolean(canon) && isMamtaRoyaltyBranchV12177(canon);
}

/**
 * Express middleware (mounted before the v12130 / v12131 royalty routes): while the switch is not on, a manual
 * royalty record for Mamta's centres is refused (409, neutral wording). Every other centre passes untouched.
 *   POST /api/v12130/partners/:branchKey/royalty/mark-paid
 *   POST /api/v12131/partners/royalty/pay-with-proof   (body.branchCode / body.branchName)
 */
function createMamtaRoyaltyWriteGuardV12177(opts = {}) {
  const envOf = () => opts.env || process.env;
  return function mamtaRoyaltyWriteGuardV12177(req, res, next) {
    if (String(req.method || '').toUpperCase() !== 'POST') return next();
    const p = String(req.path || req.url || '').split('?')[0];
    let keys = null;
    const m = p.match(/^\/api\/v12130\/partners\/([^/]+)\/royalty\/mark-paid\/?$/);
    if (m) { let k = m[1]; try { k = decodeURIComponent(k); } catch (_e) { /* keep raw */ } keys = [k]; }
    else if (/^\/api\/v12131\/partners\/royalty\/pay-with-proof\/?$/.test(p)) { const b = req.body || {}; keys = [b.branchCode, b.branchName]; }
    if (!keys) return next();
    if (mamtaRoyaltySaveAllowedV12177(envOf())) return next();
    if (!keys.some((k) => isMamtaRoyaltyKeyV12177(k))) return next();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(409).json(Object.assign({}, REFUSAL_V12177_MR));
  };
}

/**
 * Pure — the decision the monthly auto-bill applies to one Partner Master row.
 * @returns {'BILL'|'PREVIEW'|'SKIP'} BILL = same as any partner; PREVIEW = compute, never save; SKIP = not looked at.
 */
function billingDecisionV12177(partnerRow, env = process.env) {
  if (!isMamtaRoyaltyBranchV12177(partnerRow)) return 'BILL';
  const mode = mamtaRoyaltyModeV12177(env);
  return mode === 'on' ? 'BILL' : (mode === 'preview' ? 'PREVIEW' : 'SKIP');
}

function istYm(ms) { return new Date(Number(ms) + 19800000).toISOString().slice(0, 7); }
function nextYm(ym) { const [y, m] = ym.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`; }
/** Pure — months from..to (inclusive, 'YYYY-MM'), capped at 12; default = the current IST month. */
function monthsRangeV12177(from, to, nowMs = Date.now()) {
  const re = /^\d{4}-(0[1-9]|1[0-2])$/;
  const a = re.test(cleanStr(from)) ? cleanStr(from) : istYm(nowMs);
  const b = re.test(cleanStr(to)) ? cleanStr(to) : a;
  if (b < a) return [a];
  const out = [];
  for (let ym = a; ym <= b && out.length < MAX_MONTHS_V12177_MR; ym = nextYm(ym)) out.push(ym);
  return out;
}

async function rowsOf(pool, sql, params) { return (await pool.query(sql, params || [])).rows || []; }

/** How to undo, as CMD would read it (no secret values; switch name only). */
function undoTextV12177(keys) {
  return {
    stopNewBills: 'Set SAMYAK_V12177_MAMTA_ROYALTY to off (or remove it) and roll out — the next monthly run bills none of these centres. Or set the centre\'s Partner Master status to Hold.',
    removeUnpaidBills: keys.length
      ? `UPDATE partner_royalty_ledger_v12130 SET payment_status = 'WAIVED', updated_by = 'cmd-undo-v12177', updated_at = NOW() WHERE ledger_key = ANY(ARRAY[${keys.map((k) => `'${k.replace(/'/g, "''")}'`).join(', ')}]) AND payment_status = 'UNPAID' AND updated_by = 'v12168-auto-billing';`
      : 'No bill keys in this range.',
    note: 'WAIVED keeps the row as a record and counts as settled, so a certificate on Royalty Hold for that centre is released by the normal 15-minute pass. PAID rows are never touched. No receipt, fee or cash row is involved.'
  };
}

/**
 * Read-only preview (SELECTs only). Same money definition as the monthly bill: canonical receipts whose branch equals
 * the Partner Master branch_code (CANONICAL_V751_RECEIPTS_CTE_SQL), same slab + CMD override, same 18% GST + SIM.
 * Receipts filed under another name of the same centre (legacy code / alias) are shown separately and are NOT charged
 * — exactly like every other partner.
 */
async function previewMamtaRoyaltyV12177(pool, opts = {}) {
  const env = opts.env || process.env;
  const nowMs = Number(opts.nowMs) || Date.now();
  const months = Array.isArray(opts.months) && opts.months.length ? opts.months.slice(0, MAX_MONTHS_V12177_MR) : monthsRangeV12177(null, null, nowMs);
  const mode = mamtaRoyaltyModeV12177(env);
  const R = ry();
  const truthH = opts.truthHelper || require('./samyak_v1212_brand_owned_truth_helper');
  const B = bm();
  const out = {
    ok: true, version: VER_V12177_MR, readOnly: true, switch: 'SAMYAK_V12177_MAMTA_ROYALTY', mode,
    savesNow: mode === 'on', months, billingStartYm: '', rule: 'Same as every franchise partner: Partner Master status Active, canonical receipts of the month, 15% (11% if paid by the 3rd) or 7.5% category, + 18% GST + ₹354 SIM; a month with ₹0 received gets no bill.',
    centres: [], centresWithoutPartnerRecord: [], rows: [],
    totals: { receipts: 0, grossRs: 0, billsIfActive: 0, billTotalIfActiveRs: 0, billsNow: 0, billTotalNowRs: 0, otherNameReceipts: 0, otherNameRs: 0, existingBills: 0 },
    undo: null
  };
  const st = await rowsOf(pool, `/*q:v12177-mr-start*/ SELECT value_json FROM samyak_v12168_settings WHERE setting_key = 'royalty_start'`).catch(() => []);
  out.billingStartYm = cleanStr(st[0] && st[0].value_json && st[0].value_json.ym) || '2026-12';
  const pm = (await rowsOf(pool, `/*q:v12177-mr-partners*/ SELECT branch_code, branch_name, current_status, center_class, center_type FROM samyak_partner_master_ssot_v12135`))
    .filter((p) => isMamtaRoyaltyBranchV12177(p));
  const groupRows = (B.LIVE_V12163.canonicalRows || []).filter((c) => c.ownerGroup === 'MAMTA');
  const namesOf = (c) => [c.canonical, c.code].concat((c.aliases || []).map((a) => a.name), (c.aliases || []).map((a) => a.code)).map(cleanLow).filter(Boolean);
  const centres = pm.map((p) => {
    const code = cleanStr(p.branch_code);
    const g = groupRows.find((c) => B.keyOfV12163(c.canonical) === B.keyOfV12163(code));
    const charged = cleanLow(code);
    const other = g ? Array.from(new Set(namesOf(g).filter((n) => n !== charged))) : [];
    return { branch: code, partnerStatus: cleanStr(p.current_status), active: /^active/i.test(cleanStr(p.current_status)), centerClass: cleanStr(p.center_class), chargedName: charged, otherNames: other };
  });
  out.centres = centres.map((c) => ({ branch: c.branch, partnerStatus: c.partnerStatus, active: c.active, otherNamesChecked: c.otherNames.length }));
  out.centresWithoutPartnerRecord = groupRows.filter((g) => !centres.some((c) => B.keyOfV12163(c.branch) === B.keyOfV12163(g.canonical)))
    .map((g) => ({ branch: g.canonical, code: g.code, note: 'In Mamta\'s group in the Branch Master but has no Partner Master record, so no royalty is ever billed for it.' }));
  const allKeys = Array.from(new Set(centres.flatMap((c) => [c.chargedName].concat(c.otherNames)).concat(out.centresWithoutPartnerRecord.map((g) => cleanLow(g.branch)))));
  const ovRows = centres.length ? await rowsOf(pool, `/*q:v12177-mr-overrides*/ SELECT * FROM samyak_v12164_royalty_overrides WHERE LOWER(branch_code) = ANY($1::text[])`, [centres.map((c) => c.chargedName)]).catch(() => []) : [];
  const ledgerKeys = centres.flatMap((c) => months.map((ym) => `${c.branch}::${ym}`));
  const ledger = ledgerKeys.length ? await rowsOf(pool, `/*q:v12177-mr-ledger*/ SELECT ledger_key, payment_status, total_payable_rs FROM partner_royalty_ledger_v12130 WHERE ledger_key = ANY($1::text[])`, [ledgerKeys]).catch(() => []) : [];
  for (const ym of months) {
    const got = allKeys.length
      ? await rowsOf(pool, `${truthH.CANONICAL_V751_RECEIPTS_CTE_SQL} /*q:v12177-mr-receipts*/ SELECT LOWER(TRIM(branch)) AS k, COUNT(*)::int AS n, COALESCE(SUM(amount_rs), 0)::bigint AS rs FROM canonical_dedup WHERE LOWER(TRIM(branch)) = ANY($3::text[]) GROUP BY 1`,
        [`${ym}%`, `${ym}-31`, allKeys])
      : [];
    const byKey = new Map(got.map((r) => [cleanLow(r.k), { n: num(r.n), rs: num(r.rs) }]));
    const w = R.dueWindowV12164(ym);
    for (const c of centres) {
      const hit = byKey.get(c.chargedName) || { n: 0, rs: 0 };
      const others = c.otherNames.map((n) => byKey.get(n)).filter(Boolean);
      const ov = ovRows.find((o) => cleanLow(o.branch_code) === c.chargedName) || null;
      const base = { month: ym, grossCollectionsRs: hit.rs, partnerStatus: c.partnerStatus, override: ov };
      const early = R.computeRoyaltyV12164(Object.assign({}, base, { nowMs: w.day3EndMs }));
      const late = R.computeRoyaltyV12164(Object.assign({}, base, { nowMs: w.day4StartMs }));
      const key = `${c.branch}::${ym}`;
      const existing = ledger.find((l) => l.ledger_key === key) || null;
      const billable = ym >= out.billingStartYm;
      const billIfActive = billable && hit.rs > 0 && !existing;
      const billNow = billIfActive && c.active;
      const blockedBy = [];
      if (mode !== 'on') blockedBy.push(mode === 'preview' ? 'Switch is on preview: nothing is saved.' : 'Switch is off: nothing is saved.');
      if (!c.active) blockedBy.push(`Partner Master status is ${c.partnerStatus || 'blank'}, not Active.`);
      if (hit.rs <= 0) blockedBy.push('No money received this month (canonical receipts) — no bill.');
      if (!billable) blockedBy.push(`Month is before royalty billing starts (${out.billingStartYm}).`);
      if (existing) blockedBy.push('A bill for this month already exists.');
      const row = {
        branch: c.branch, month: ym, partnerStatus: c.partnerStatus, partnerActive: c.active,
        receipts: hit.n, grossRs: hit.rs, category: early.category, ratePctIfPaidBy3rd: early.ratePct, ratePctFrom4th: late.ratePct,
        royaltyRs: early.royaltyRs, gstRs: early.gstRs, simRs: early.simRs, billTotalRs: hit.rs > 0 ? early.totalPayableRs : 0,
        billTotalFrom4thRs: hit.rs > 0 ? late.totalPayableRs : 0, dueBy: early.dueBy,
        wouldBillIfActive: billIfActive, wouldBillNow: billNow, wouldSaveNow: billNow && mode === 'on', blockedBy,
        otherNameReceipts: others.reduce((s, o) => s + o.n, 0), otherNameRs: others.reduce((s, o) => s + o.rs, 0),
        existingBill: existing ? { status: cleanStr(existing.payment_status), totalPayableRs: num(existing.total_payable_rs) } : null,
        ledgerKey: key,
        note: ym === istYm(nowMs) ? 'Month still running: figures are so far; the bill is made after the month ends.' : ''
      };
      out.rows.push(row);
      const t = out.totals;
      t.receipts += row.receipts; t.grossRs += row.grossRs; t.otherNameReceipts += row.otherNameReceipts; t.otherNameRs += row.otherNameRs;
      if (billIfActive) { t.billsIfActive += 1; t.billTotalIfActiveRs += row.billTotalRs; }
      if (billNow) { t.billsNow += 1; t.billTotalNowRs += row.billTotalRs; }
      if (existing) t.existingBills += 1;
    }
    for (const g of out.centresWithoutPartnerRecord) {
      const h = byKey.get(cleanLow(g.branch));
      if (h) { g.receiptsByMonth = Object.assign(g.receiptsByMonth || {}, { [ym]: { receipts: h.n, grossRs: h.rs } }); }
    }
  }
  out.undo = undoTextV12177(out.rows.filter((r) => r.wouldBillIfActive).map((r) => r.ledgerKey));
  return out;
}

function isCmdV12177MR(req) {
  try { return require('./samyak_v12177_cert_sheet_import').isCmdRequestV12177(req); } catch (_e) { return false; }
}

function mountMamtaRoyaltyRoutesV12177(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  app.use(createMamtaRoyaltyWriteGuardV12177());
  app.get('/api/v12177/mamta-royalty/preview', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!isCmdV12177MR(req)) return res.status(403).json({ ok: false, error: 'CMD only.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    const q = req.query || {};
    const months = monthsRangeV12177(q.from || q.month, q.to || q.month);
    try { return res.json(await previewMamtaRoyaltyV12177(pool, { months })); } catch (e) { return res.status(500).json({ ok: false, error: cleanStr(e && e.message).slice(0, 200) }); }
  });
}

module.exports = {
  VER_V12177_MR,
  MODES_V12177_MR,
  REFUSAL_V12177_MR,
  mamtaRoyaltyModeV12177,
  mamtaRoyaltySaveAllowedV12177,
  isMamtaRoyaltyBranchV12177,
  isMamtaRoyaltyKeyV12177,
  createMamtaRoyaltyWriteGuardV12177,
  billingDecisionV12177,
  monthsRangeV12177,
  undoTextV12177,
  previewMamtaRoyaltyV12177,
  mountMamtaRoyaltyRoutesV12177
};
