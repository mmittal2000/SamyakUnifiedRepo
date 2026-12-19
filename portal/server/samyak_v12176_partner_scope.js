'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.76 (Gate 196) — Partner / JV entries off every Head Office approval queue
 * ============================================================================
 * CMD rule (18-Dec-2026): Partner and JV branches (Franchise, Arpita JV, Mamta JV) run their own discounts, fee
 * revisions and money in and out. Their entries come off every Head Office approval queue and show everywhere.
 *
 * isOffHoQueueItemV12176(item) is the ONE test every HO queue uses (approvals hub, Zero-Wait hub, Sub-Admin / Shankar
 * queues, the 11 AM digests). It is a READ filter only: nothing in the database changes, and the decide routes are
 * untouched. An item is taken off when ALL hold:
 *   - switch on (SAMYAK_V12176_PARTNER_OFF_HO_QUEUES is not "0"; default ON);
 *   - it is a money approval: Fees & payments, Corrections (fee revisions) or Audit flags. Certificates, staff
 *     onboarding, leave / hiring and Partner Support tickets (a partner asking HO for help) stay where they are;
 *   - the canonical branch master (PostgreSQL `branches`) says its branch is Franchise, Arpita JV or Mamta JV.
 *     A branch the master does not know stays on the queue (never hidden on a guess).
 * ============================================================================
 */

const OFF_HO_CATEGORIES_V12176 = Object.freeze(['FEE_PAYMENT', 'CORRECTION', 'AUDIT_FLAG']);
const PARTNER_OWNERSHIPS_V12176 = Object.freeze(['FRANCHISE', 'ARPITA_JV', 'MAMTA_JV']);
const STATS_V12176P = { checked: 0, offQueue: 0 };

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function partnerOffHoQueuesOnV12176() { return process.env.SAMYAK_V12176_PARTNER_OFF_HO_QUEUES !== '0'; }

/** FRANCHISE | ARPITA_JV | BRAND_OWNED | HO | UNKNOWN — canonical branch master only (Mamta's branches → FRANCHISE). */
function branchOwnershipV12176(branch, bm) {
  const b = cleanStr(branch);
  if (!b) return 'UNKNOWN';
  const m = bm || (() => { try { return require('./samyak_v12163_branch_master'); } catch (_e) { return null; } })();
  if (!m) return 'UNKNOWN';
  try {
    if (m.isArpitaJvV12163(b)) return 'ARPITA_JV';
    // CMD 18-Dec-2026: Mamta's branches are pure franchise (partner), not JV - no JV settlement split.
    if (m.isMamtaJvV12163(b)) return 'FRANCHISE';
    if (m.isHeadOfficeV12163(b)) return 'HO';
    if (m.isBrandOwnedOrHoV12163(b)) return 'BRAND_OWNED';
    if (m.isNonBrandOwnedV12163(b)) return 'FRANCHISE';
  } catch (_e) { /* unknown */ }
  return 'UNKNOWN';
}
function isPartnerJvBranchV12176(branch, bm) { return PARTNER_OWNERSHIPS_V12176.includes(branchOwnershipV12176(branch, bm)); }

/** Category of a queue item: the hub's own category, else the hub's mapping from the constraint code. */
function categoryOfV12176(item) {
  const c = cleanStr(item && item.category).toUpperCase();
  if (c) return c;
  try { return require('./samyak_v12163_approvals_hub').categoryForConstraintV12163(item && item.constraintCode, item && (item.formType || item.form_type)); } catch (_e) { return ''; }
}

function isOffHoQueueItemV12176(item, bm) {
  if (!item || !partnerOffHoQueuesOnV12176()) return false;
  STATS_V12176P.checked++;
  if (cleanStr(item.source).toUpperCase() === 'PARTNER_SUPPORT') return false;
  if (item.salary) return false;
  if (!OFF_HO_CATEGORIES_V12176.includes(categoryOfV12176(item))) return false;
  const branch = item.branch || (item.payload_json && item.payload_json.branch) || (item.payload && item.payload.branch);
  if (!isPartnerJvBranchV12176(branch, bm)) return false;
  STATS_V12176P.offQueue++;
  return true;
}
/** Filter helper for HO queue lists. */
function hoQueueItemsV12176(items, bm) { return (items || []).filter((i) => !isOffHoQueueItemV12176(i, bm)); }

module.exports = {
  OFF_HO_CATEGORIES_V12176, PARTNER_OWNERSHIPS_V12176, STATS_V12176P,
  partnerOffHoQueuesOnV12176, branchOwnershipV12176, isPartnerJvBranchV12176, categoryOfV12176, isOffHoQueueItemV12176, hoQueueItemsV12176
};
