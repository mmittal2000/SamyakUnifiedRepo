'use strict';
/**
 * v12.1.43 Ticket Sweep helpers (pure functions, no I/O) — used by the engines and by Gate 155.
 *
 *  - TKT-2026-1043  Custodian balances: full list only for CMD / HO Admin (Sub-Admin) / Accounts;
 *                   a designated custodian sees only their own card; everyone else sees none.
 *  - TKT-2026-1033 / 1044 / 1046 / 1047  Expense "sheet echo" twins: a Sheet re-import of an expense
 *                   (`EXP-472`, `EXP-2026-5044`, `SH1046-EXP-348`) must not create a second Submitted-Forms
 *                   row when the portal-native expense form (`EXP-967323-298`) for the same branch / amount /
 *                   date (±1 day) already exists.
 *  - TKT-2026-1037  DCA & other Samyak core courses mis-filed in the Govt / RS-CIT tab only because their seed
 *                   `domain` is "Govt Exams & Degrees".
 *  - Portal Issues  Students dropdowns (Calling By / Counselling By / Added By) scoped by branch authority.
 */

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

// ---------------------------------------------------------------- TKT-1043
function canSeeAllCustodiansV12143(viewer) {
  const v = viewer || {};
  return Boolean(v.isEffectiveCmd || v.isSubAdmin || v.isAccounts);
}

function scopeCustodiansV12143(list, viewer) {
  const rows = Array.isArray(list) ? list : [];
  if (canSeeAllCustodiansV12143(viewer)) return rows;
  const own = cleanLow(viewer && viewer.hisabCustodian);
  if (!own) return [];
  return rows.filter((c) => cleanLow(c && (c.custodian || c.name || c.key)) === own);
}

// ---------------------------------------------------------------- Expense echo twins
// Sheet re-import IDs (never typed by a user): EXP-472, EXP-5044, EXP-2026-5044, SH1046-EXP-348
const SHEET_ECHO_EXP_ID_RE_V12143 = /^(SH1046-|EXP-[0-9]{2,5}$|EXP-2026-[0-9]+$)/i;
// Portal-native expense / settlement form IDs: EXP-967323-298, PSET-361417-551, CSET-129760-633
const PORTAL_NATIVE_EXP_ID_RE_V12143 = /^(EXP|PSET|CSET)-[0-9]{6}-[0-9]{3}$/i;
const VOID_STATUS_RE_V12143 = /^(VOID|VOIDED|VOID_DUPLICATE|VOID_DUPLICATE_RETRY|VOID_DUPLICATE_V12142|VOID_DUPLICATE_V12143|QUARANTINED_DUPLICATE|DUPLICATE|CANCELLED|DELETED)$/i;

function isSheetEchoExpenseIdV12143(fid) { return SHEET_ECHO_EXP_ID_RE_V12143.test(cleanStr(fid)); }
function isPortalNativeExpenseIdV12143(fid) { return PORTAL_NATIVE_EXP_ID_RE_V12143.test(cleanStr(fid)); }

function ymdDiffDaysV12143(a, b) {
  const ta = Date.parse(cleanStr(a).slice(0, 10) + 'T00:00:00Z');
  const tb = Date.parse(cleanStr(b).slice(0, 10) + 'T00:00:00Z');
  if (!Number.isFinite(ta) || !Number.isFinite(tb)) return 99;
  return Math.abs(Math.round((ta - tb) / 86400000));
}

function normBranchV12143(b) {
  return cleanLow(b).replace(/^[a-z]{2}\s*-\s*/, '').replace(/[^a-z0-9]+/g, '');
}

/**
 * Same branch (v12.1.78 — area + city): identical label, or both resolve to the same Branch Master centre (code /
 * canonical / alias). The Sheet's short label ("Gopalpura") counts only when exactly ONE centre has that area and the
 * other side is that centre — "Vaishali Nagar" (Ajmer + Jaipur) never pairs. Unresolved labels never match.
 */
function sameBranchV12143(a, b) {
  const na = normBranchV12143(a);
  const nb = normBranchV12143(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const id = require('./samyak_v12178_branch_identity');
  if (id.sameBranchV12178(a, b)) return true;
  // both fully qualified ("ST - City - Locality") but different -> different branches (Jaipur vs Ajmer Vaishali Nagar)
  const full = (x) => String(x).split(/\s+-\s+/).length >= 3;
  if (full(a) && full(b)) return false;
  const ca = id.resolveCanonicalV12178(a) || (!full(a) ? id.canonicalOfUniqueAreaV12178(a) : '');
  const cb = id.resolveCanonicalV12178(b) || (!full(b) ? id.canonicalOfUniqueAreaV12178(b) : '');
  return Boolean(ca && cb && ca === cb);
}

/**
 * Find the portal-native twin of an incoming Sheet-echo expense.
 * `forms` = iterable of { formId, branch, amountRs, submittedDate, formType, settlementStatus, echoOfV12143 }.
 * Returns the twin form or null. One portal form can absorb only one echo (echoOfV12143 marks it).
 */
function findPortalTwinForEchoExpenseV12143(forms, incoming) {
  const inc = incoming || {};
  const fid = cleanStr(inc.formId);
  if (!isSheetEchoExpenseIdV12143(fid)) return null;
  const amt = Math.round(Number(inc.amountRs || 0));
  if (!(amt > 0)) return null;
  if (!normBranchV12143(inc.branch)) return null;
  // SH1046-EXP-348 is the Sheet mirror of EXP-348 itself
  const shSuffix = /^SH1046-/i.test(fid) ? fid.replace(/^SH1046-/i, '') : '';
  let best = null;
  for (const f of (forms || [])) {
    if (!f) continue;
    const ffid = cleanStr(f.formId);
    if (!ffid || ffid === fid) continue;
    if (VOID_STATUS_RE_V12143.test(cleanStr(f.settlementStatus))) continue;
    if (shSuffix && ffid.toUpperCase() === shSuffix.toUpperCase()) return f;
    if (!isPortalNativeExpenseIdV12143(ffid) || /^(PSET|CSET)-/i.test(ffid)) continue;
    if (!/EXP/i.test(cleanStr(f.formType))) continue;
    if (f.echoOfV12143 && f.echoOfV12143 !== fid) continue;
    if (Math.round(Number(f.amountRs || 0)) !== amt) continue;
    if (!sameBranchV12143(f.branch, inc.branch)) continue;
    const d = ymdDiffDaysV12143(f.submittedDate, inc.submittedDate);
    if (d > 1) continue;
    if (!best || d < best.__d) best = Object.assign({}, f, { __d: d, __ref: f });
  }
  return best ? best.__ref : null;
}

/**
 * PG variant: candidates = portal-native expense rows (and the SH1046 suffix row) created in the last 10 days
 * with the same rounded amount; the pure matcher above decides. Fails open (null) on any error.
 */
async function findPortalTwinForEchoExpensePgV12143(q, incoming) {
  const inc = incoming || {};
  if (!q || typeof q.query !== 'function' || !isSheetEchoExpenseIdV12143(inc.formId)) return null;
  const amt = Math.round(Number(inc.amountRs || 0));
  if (!(amt > 0)) return null;
  const fid = cleanStr(inc.formId);
  const shSuffix = /^SH1046-/i.test(fid) ? fid.replace(/^SH1046-/i, '') : '';
  try {
    const r = await q.query(
      `SELECT form_id, branch, amount_rs, submitted_date, form_type, settlement_status,
              COALESCE(payload_json->>'sheetEchoIdV12143', '') AS echo_of
         FROM samyak_submitted_forms_v751
        WHERE form_id <> $1
          AND (
            form_id = $3
            OR (form_id ~* '^EXP-[0-9]{6}-[0-9]{3}$'
                AND ROUND(COALESCE(amount_rs, 0)) = $2
                AND created_at >= NOW() - INTERVAL '10 days')
          )
        LIMIT 50`,
      [fid, amt, shSuffix || '__none__']
    );
    const forms = (r.rows || []).map((x) => ({
      formId: x.form_id, branch: x.branch, amountRs: Number(x.amount_rs || 0), submittedDate: cleanStr(x.submitted_date),
      formType: x.form_type, settlementStatus: x.settlement_status, echoOfV12143: cleanStr(x.echo_of)
    }));
    return findPortalTwinForEchoExpenseV12143(forms, inc);
  } catch (_e) {
    return null;
  }
}

// ---------------------------------------------------------------- TKT-1037
// Samyak core courses whose seed `domain` says "Govt Exams & Degrees" but which are NOT Govt / RKCL programmes.
const NOT_GOVT_COURSE_CODES_V12143 = new Set(['SMYK-058', 'ADCA', 'SMYK-026', 'SMYK-030', 'SMYK-052', 'SMYK-460']);
function isForcedNotGovtCourseV12143(c) {
  return NOT_GOVT_COURSE_CODES_V12143.has(cleanStr(c && c.code).toUpperCase());
}

// ---------------------------------------------------------------- Students dropdowns
/**
 * Staff names for Calling By / Counselling By / Added By dropdowns, scoped by branch authority.
 *  - CMD / HO Admin (Sub-Admin) / can-view-all viewers: every name (unchanged).
 *  - Others: a name stays if (a) its Portal-Access row's branches intersect the viewer's branches, or it is an
 *    HQ-wide caller (ALL / Head Office — IVR / Due team serve every branch); or (b) it has no access row and its
 *    city prefix ("JP - ", "KCM - ") is one of the viewer's branch city prefixes.  The viewer's own name always stays.
 * `accessRows` = [{ staffName, allowedBranches: [], canViewAll }], `prefixOf(branch)` -> city prefix ("JP").
 */
function scopeStaffOptionsByBranchV12143(names, viewer, accessRows, prefixOf) {
  const list = Array.isArray(names) ? names : [];
  const v = viewer || {};
  if (v.isEffectiveCmd || v.isSubAdmin || v.canViewAllBranches) return list;
  const mineBranches = (Array.isArray(v.allowedBranches) ? v.allowedBranches : []).filter(Boolean);
  const mine = new Set(mineBranches.map(normBranchV12143).filter(Boolean));
  const own = cleanLow(v.displayName || v.staffName);
  if (!mine.size) return list.filter((n) => own && cleanLow(n) === own);
  const myPrefixes = new Set();
  if (typeof prefixOf === 'function') {
    for (const b of mineBranches) { const px = cleanStr(prefixOf(b)).toUpperCase(); if (px) myPrefixes.add(px); }
  }
  const byName = new Map();
  for (const r of (Array.isArray(accessRows) ? accessRows : [])) {
    const k = cleanLow(r && r.staffName);
    if (!k) continue;
    const cur = byName.get(k) || { branches: [], canViewAll: false };
    cur.branches = cur.branches.concat(Array.isArray(r.allowedBranches) ? r.allowedBranches : []);
    cur.canViewAll = cur.canViewAll || Boolean(r.canViewAll);
    byName.set(k, cur);
  }
  const isHqWide = (b) => /^(all|head office|hq|corporate office)$/i.test(cleanStr(b));
  return list.filter((n) => {
    const k = cleanLow(n);
    if (!k) return false;
    if (own && k === own) return true;
    const acc = byName.get(k);
    if (acc) {
      if (acc.canViewAll || acc.branches.some(isHqWide)) return true;
      return acc.branches.some((b) => mine.has(normBranchV12143(b)));
    }
    const m = /^([A-Za-z]{2,4})\s*-\s*/.exec(cleanStr(n));
    return Boolean(m && myPrefixes.has(m[1].toUpperCase()));
  });
}

let STAFF_ACCESS_CACHE_V12143 = { at: 0, rows: [] };
/** Active Portal-Access rows (staff name -> branches), cached 10 min; fails open to the last good copy. */
async function loadStaffAccessRowsCachedV12143(pool) {
  if (Date.now() - STAFF_ACCESS_CACHE_V12143.at < 10 * 60 * 1000 && STAFF_ACCESS_CACHE_V12143.rows.length) return STAFF_ACCESS_CACHE_V12143.rows;
  if (!pool || typeof pool.query !== 'function') return STAFF_ACCESS_CACHE_V12143.rows;
  try {
    const r = await pool.query(
      `SELECT staff_name, allowed_branches, COALESCE(can_view_all, FALSE) AS can_view_all
         FROM mumbai_portal_access_v52
        WHERE COALESCE(is_active, TRUE) AND COALESCE(staff_name, '') <> ''`
    );
    const rows = (r.rows || []).map((x) => ({
      staffName: cleanStr(x.staff_name),
      allowedBranches: Array.isArray(x.allowed_branches) ? x.allowed_branches.map(cleanStr) : [],
      canViewAll: Boolean(x.can_view_all)
    }));
    STAFF_ACCESS_CACHE_V12143 = { at: Date.now(), rows };
    return rows;
  } catch (_e) {
    return STAFF_ACCESS_CACHE_V12143.rows;
  }
}

// ---------------------------------------------------------------- TKT-1039 / TKT-1049
/**
 * Audit Desk search fallback: the desk pool is the ~7.7K seed set, so PG legacy-import students (present in the
 * 46K index / Student sheet view, e.g. 2604-21396, 2603-21637) never appeared.  When a search (>= 3 chars) is
 * typed, append matching 46K-index students (branch-scoped, not already in the pool) shaped as desk rows.
 */
function search46kFallbackForDeskV12143(index46k, existingIds, q, viewer, branchMatcher, limit) {
  const needle = cleanLow(q);
  if (needle.length < 3 || !index46k) return [];
  const have = existingIds instanceof Set ? existingIds : new Set();
  const v = viewer || {};
  const allowed = Array.isArray(v.allowedBranches) ? v.allowedBranches : [];
  if (!v.canViewAllBranches && !allowed.length) return [];
  const digits = needle.replace(/\D+/g, '');
  const out = [];
  const max = Math.max(1, Number(limit) || 25);
  for (const r of (typeof index46k.values === 'function' ? index46k.values() : index46k)) {
    if (!r || !r.enrolmentId) continue;
    const eidLow = cleanLow(r.enrolmentId);
    if (have.has(eidLow)) continue;
    const mob = String(r.mobile || '').replace(/\D+/g, '');
    const hit = eidLow.includes(needle) || cleanLow(r.studentName).includes(needle) ||
      (digits.length >= 6 && mob && mob.includes(digits));
    if (!hit) continue;
    if (!v.canViewAllBranches && typeof branchMatcher === 'function' && !branchMatcher(r.branch, allowed)) continue;
    const total = Math.max(0, Math.round(Number(r.totalFeeRs || 0)));
    const paid = Math.max(0, Math.round(Number(r.paidFeeRs || 0)));
    out.push({
      enrolmentId: r.enrolmentId,
      studentName: cleanStr(r.studentName),
      branch: cleanStr(r.branch),
      course: cleanStr(r.course),
      admissionDate: cleanStr(r.admissionDate),
      faculty: cleanStr(r.faculty),
      totalFeeRs: total,
      paidFeeRs: paid,
      balanceDueRs: Number.isFinite(Number(r.balanceDueRs)) ? Math.max(0, Math.round(Number(r.balanceDueRs))) : Math.max(0, total - paid),
      mobileMasked: String(r.mobile || '').replace(/\D+/g, '').slice(-4) ? ('••••••' + String(r.mobile).replace(/\D+/g, '').slice(-4)) : '',
      status: cleanStr(r.status || 'ACTIVE'),
      counselor: '',
      journeyStage: 'ADMITTED',
      counselorDesk: {}, dueDesk: {}, auditDesk: {}, feedbackDesk: {},
      workingHistory: [],
      sourceV12143: 'PG_46K_INDEX_FALLBACK'
    });
    if (out.length >= max) break;
  }
  return out;
}

// ---------------------------------------------------------------- TKT-1035
/** Head-Office-only staff (IVR Team, HO desks): allowedBranches = ["Head Office"] has no student branch to match. */
function isHqOnlyScopeV12143(allowedBranches) {
  const list = (Array.isArray(allowedBranches) ? allowedBranches : []).map(cleanStr).filter(Boolean);
  return list.length > 0 && list.every((b) => /^(head office|hq|ho|corporate office|rj - jaipur - corporate office|rj - jaipur - head office)$/i.test(b));
}

module.exports = {
  loadStaffAccessRowsCachedV12143,
  isHqOnlyScopeV12143,
  search46kFallbackForDeskV12143,
  canSeeAllCustodiansV12143,
  scopeCustodiansV12143,
  isSheetEchoExpenseIdV12143,
  isPortalNativeExpenseIdV12143,
  findPortalTwinForEchoExpenseV12143,
  findPortalTwinForEchoExpensePgV12143,
  ymdDiffDaysV12143,
  normBranchV12143,
  sameBranchV12143,
  NOT_GOVT_COURSE_CODES_V12143,
  isForcedNotGovtCourseV12143,
  scopeStaffOptionsByBranchV12143
};
