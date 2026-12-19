'use strict';
/**
 * Samyak One Portal — Certificates "Royalty Hold" tab (v12.1.73r, CMD-approved 18-Dec-2026).
 *
 * A certificate that is on hold ONLY because its centre has not paid royalty is moved out of the main
 * "Held / Discrepancy" list that Head Office admins work, into its own "Royalty Hold" tab, grouped by branch
 * (branch · count · ₹ royalty due). When the centre's royalty is received (no unpaid bill left in
 * partner_royalty_ledger_v12130), the certificate leaves Royalty Hold and goes back to the normal branch
 * check queue by itself — the same path as a manual "Release Hold". All five certificate gates still apply.
 *
 * Nothing about who gets certificates or any money rule changes: this only decides WHERE these holds are shown,
 * and lifts a hold whose only reason (royalty) is gone.
 *
 * Words "Partner" and "Royalty Hold" are Head-Office only: partner / franchise / JV / branch viewers never get the
 * tab, the note, the grouping, or a hold label carrying those words.
 */

const ROYALTY_HOLD_NOTE_V12173R = 'Held because the partner has not paid royalty. Releases when royalty is received.';
const NON_HO_ROYALTY_LABEL_V12173R = 'On hold — royalty payment pending';
const ROYALTY_REASON_RE_V12173R = /royalt/i;
const PAID_RE_V12173R = /^(paid|settled|waived|cleared)$/i;

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }

/** All the hold-reason text a certificate row carries (row_json fields written by the Sheet sync and the portal). */
function holdReasonTextV12173R(rowJson) {
  const rj = rowJson && typeof rowJson === 'object' ? rowJson : {};
  return [rj.discrepancy, rj.discrepancyReason, rj.holdReason, rj.hold_reason, rj.remarks, rj.remark, rj.whatToDo, rj.status, rj.statusLabel]
    .map(cleanStr).filter(Boolean).join(' · ');
}

/**
 * True when the certificate is on hold and the hold reason is unpaid royalty, at a non-Brand-Owned centre.
 * @param {{queue_stage?:string, row_json?:object, branch?:string}} pgRow mumbai_certificates_v34 row
 * @param {(branch:string)=>boolean} [isBrandOwned]
 */
function isRoyaltyHoldRowV12173R(pgRow, isBrandOwned) {
  if (!pgRow) return false;
  const rj = pgRow.row_json && typeof pgRow.row_json === 'object' ? pgRow.row_json : {};
  const stage = cleanStr(pgRow.queue_stage || rj.queueStage).toUpperCase();
  if (stage !== 'HOLD') return false;
  if (!ROYALTY_REASON_RE_V12173R.test(holdReasonTextV12173R(rj))) return false;
  const branch = cleanStr(pgRow.branch || rj.branch);
  if (typeof isBrandOwned === 'function') { try { if (isBrandOwned(branch)) return false; } catch (_e) { /* unknown → treat as partner */ } }
  return true;
}

/** Head Office admin who works the certificate hold list (CMD, Sub-Admin, Accounts, Audit, HQ), never a partner-side login. */
function isHoCertViewerV12173R(viewer) {
  const v = viewer || {};
  if (v.isPartner || v.isFranchise || v.isJv || v.isFranchiseSales || v.isFranchiseSupport) return false;
  if (!v.canViewAllBranches) return false;
  return Boolean(v.isEffectiveCmd || v.isCmd || v.isSubAdmin || v.isAccounts || v.isAudit || v.isHq);
}

/**
 * Unpaid royalty per centre from partner_royalty_ledger_v12130.
 * @returns {Promise<Array<{key:string, names:string[], dueRs:number, bills:number}>>} one entry per branch_code
 */
async function loadRoyaltyLedgerV12173R(pool, normBranch) {
  if (!pool || typeof pool.query !== 'function') return [];
  let rows = [];
  try {
    rows = (await pool.query(`/*q:v12173r-royalty-due*/ SELECT branch_code, branch_name, total_payable_rs, payment_status FROM partner_royalty_ledger_v12130`)).rows || [];
  } catch (_e) { return []; }
  const byCode = new Map();
  for (const r of rows) {
    const code = cleanStr(r.branch_code) || cleanStr(r.branch_name);
    if (!code) continue;
    const e = byCode.get(code) || { key: code, names: [], dueRs: 0, bills: 0 };
    e.bills += 1;
    for (const n of [r.branch_code, r.branch_name]) { const k = normBranch(cleanStr(n)); if (k && !e.names.includes(k)) e.names.push(k); }
    if (!PAID_RE_V12173R.test(cleanStr(r.payment_status)) && num(r.total_payable_rs) > 0) e.dueRs += num(r.total_payable_rs);
    byCode.set(code, e);
  }
  return Array.from(byCode.values());
}

/** Ledger entry for a certificate's branch (exact normalised match first, then containment), or null. */
function ledgerForBranchV12173R(ledger, branch, normBranch) {
  const b = normBranch(cleanStr(branch));
  if (!b || !Array.isArray(ledger)) return null;
  const exact = ledger.find((e) => e.names.includes(b));
  if (exact) return exact;
  // v12.1.78: containment only when the Branch Master cannot tell the centres apart ("vaishali" = Jaipur, never Ajmer).
  return ledger.find((e) => e.names.some((n) => n.length >= 4 && require('./samyak_v12178_branch_identity').scopeMatchV12178(n, b, () => b.includes(n) || n.includes(b)))) || null;
}

/** Royalty Hold tab payload: grouped by branch (count + ₹ royalty due), biggest first. HO only. */
function groupRoyaltyHoldsV12173R(certs, ledger, normBranch) {
  const groups = new Map();
  for (const c of certs || []) {
    const name = cleanStr(c.branch) || '—';
    const g = groups.get(name) || { branch: name, count: 0, royaltyDueRs: null };
    g.count += 1;
    groups.set(name, g);
  }
  for (const g of groups.values()) {
    const e = ledgerForBranchV12173R(ledger, g.branch, normBranch);
    g.royaltyDueRs = e ? Math.round(e.dueRs) : null;
  }
  const branches = Array.from(groups.values()).sort((a, b) => b.count - a.count || a.branch.localeCompare(b.branch));
  return {
    note: ROYALTY_HOLD_NOTE_V12173R,
    totalCount: branches.reduce((s, g) => s + g.count, 0),
    branchCount: branches.length,
    totalRoyaltyDueRs: branches.reduce((s, g) => s + (g.royaltyDueRs || 0), 0),
    branches
  };
}

/** For a non-HO viewer: a royalty-hold certificate keeps its place, but its label never says "Partner" / "Royalty Hold". */
function maskForNonHoV12173R(cert) {
  return Object.assign({}, cert, { statusLabel: NON_HO_ROYALTY_LABEL_V12173R, discrepancyReason: NON_HO_ROYALTY_LABEL_V12173R });
}

/**
 * Auto-release: every Royalty Hold certificate whose centre now has ₹0 unpaid royalty in the ledger goes back to the
 * branch check queue (same as "Release Hold"; PG first, Sheet write-through by upsertCanonicalCertificateV1218).
 * A centre with no ledger rows is never released (we cannot tell that royalty was received).
 * Kill switch: SAMYAK_ROYALTY_HOLD_AUTO_RELEASE=0.
 */
async function releasePaidRoyaltyHoldsV12173R(pool, deps = {}) {
  const out = { checked: 0, released: 0, stillDue: 0, noLedger: 0, skipped: 0, errors: 0 };
  if (process.env.SAMYAK_ROYALTY_HOLD_AUTO_RELEASE === '0') return Object.assign(out, { disabled: true });
  if (!pool || typeof pool.query !== 'function') return out;
  const ssot = deps.ssot || require('./samyak_v1218_canonical_ssot_sync_engine');
  let isBrandOwned = deps.isBrandOwned;
  if (typeof isBrandOwned !== 'function') {
    try { const t = require('./samyak_v1212_brand_owned_truth_helper'); isBrandOwned = (b) => t.isCanonicalBrandOwnedBranchV1212(b); } catch (_e) { isBrandOwned = null; }
  }
  let rows = [];
  try {
    rows = (await pool.query(`/*q:v12173r-royalty-holds*/ SELECT cert_uid, queue_stage, branch, enrollment_id, full_name, cert_course, row_json FROM mumbai_certificates_v34 WHERE queue_stage = 'HOLD' LIMIT 5000`)).rows || [];
  } catch (_e) { return Object.assign(out, { errors: 1 }); }
  const holds = rows.filter((r) => isRoyaltyHoldRowV12173R(r, isBrandOwned));
  out.checked = holds.length;
  if (!holds.length) return out;
  const ledger = await loadRoyaltyLedgerV12173R(pool, ssot.normBranchCanonV1218);
  const max = Math.max(1, Number(deps.maxPerTick) || 200);
  for (const r of holds) {
    if (out.released >= max) break;
    const rj = r.row_json && typeof r.row_json === 'object' ? r.row_json : {};
    const e = ledgerForBranchV12173R(ledger, r.branch || rj.branch, ssot.normBranchCanonV1218);
    if (!e) { out.noLedger += 1; continue; }
    if (e.dueRs > 0) { out.stillDue += 1; continue; }
    if (cleanStr(rj.fileName)) { out.skipped += 1; continue; } // a file already exists: never touch an issued-looking row
    const previousReason = holdReasonTextV12173R(rj).slice(0, 300);
    const certData = Object.assign({}, rj, {
      certUid: r.cert_uid,
      enrollmentId: cleanStr(r.enrollment_id || rj.enrollmentId || rj.studentId),
      fullName: cleanStr(r.full_name || rj.fullName),
      certCourse: cleanStr(r.cert_course || rj.certCourse),
      branch: cleanStr(r.branch || rj.branch),
      stage: 'PENDING_BRANCH_APPROVAL',
      status: '',
      whatToDo: 'PendingBranchApproval',
      checkVal: '',
      discrepancy: '',
      discrepancyReason: '',
      holdReason: '',
      hold_reason: '',
      statusLabel: 'Hold released — royalty received',
      royaltyHoldReleasedV12173r: { at: new Date().toISOString(), previousReason }
    });
    try {
      const res = await ssot.upsertCanonicalCertificateV1218(pool, certData, {});
      if (res && res.ok && cleanStr(res.queueStage || 'BRANCH_QUEUE').toUpperCase() !== 'HOLD') out.released += 1; else out.errors += 1;
    } catch (_e) { out.errors += 1; }
  }
  return out;
}

module.exports = {
  ROYALTY_HOLD_NOTE_V12173R,
  NON_HO_ROYALTY_LABEL_V12173R,
  holdReasonTextV12173R,
  isRoyaltyHoldRowV12173R,
  isHoCertViewerV12173R,
  loadRoyaltyLedgerV12173R,
  ledgerForBranchV12173R,
  groupRoyaltyHoldsV12173R,
  maskForNonHoV12173R,
  releasePaidRoyaltyHoldsV12173R
};
