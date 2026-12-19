/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.74 — PRIVACY LOCK (CMD, 18-Dec-2026; Gate 193 · Registry §53 "Privacy lock")
 *
 * 1. Custodian cash: only CMD, the Sub-Admins (Monika, Meghna) and Accounts head Shankar see every
 *    custodian's cash in hand and ledger. A designated custodian sees only their own. Everyone else
 *    (other Accounts / Audit staff included) sees no custodian figures. Enforced in the shared
 *    custodian reply filter (samyak_v12143b_data_integrity_lock_engine.js), which runs on the server
 *    before any answer leaves.
 * 2. View-As / "log in as": CMD only. Nobody else can act as, preview, or impersonate any person,
 *    CMD included, by header, query, request body, RPC credentials or the older classic-screen
 *    impersonation. Logins are still issued only after Google / OTP sign-in.
 * 3. Records by role (every /api/ answer): the Franchise team gets no student / student-lead records (its
 *    franchise leads stay); branch-scoped staff get only their own branches' student / lead records; counselors
 *    and branch staff get no franchise (B2B) leads.
 * 4. Wording: "Brand-Owned / Partner / JV" is HO-internal. For anyone who is not brand-owned HO staff, display
 *    sentences are rewritten with the v12.1.15 firewall wording (redactOwnershipTerminologyV12115); one-word
 *    values that screens use as codes, and id / type / status style keys, are never changed.
 *
 * Kill switch (CMD only, instant): SAMYAK_V12174_PRIVACY_LOCK=0 restores the v12.1.73 behaviour.
 * Names only in this file — identities come from the existing rosters (v700 classifier, Hisab map).
 * ============================================================================ */
'use strict';

const VER_V12174P = 'v12.1.74-privacy-lock';
const IMPERSONATION_FIELDS_V12174 = ['previewEmail', 'viewAsEmail', 'impersonateEmail', 'impersonatedEmail', 'actAsEmail', 'viewAsRole'];
const VIEW_AS_HEADERS_V12174 = ['x-samyak-view-as', 'x-samyak-view-as-role'];

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function privacyLockOnV12174() { return process.env.SAMYAK_V12174_PRIVACY_LOCK !== '0'; }

let v700Ref = null;
function v700() {
  if (!v700Ref) { try { v700Ref = require('./samyak_v700_apple_os_engine'); } catch (_e) { v700Ref = null; } }
  return v700Ref;
}

const STATS_V12174P = { viewAsStripped: 0, legacyImpersonationRefused: 0 };

/** True only for the real CMD login(s) (the v700 CMD list). */
function isRealCmdEmailV12174(email) {
  const em = cleanLow(email);
  if (!em || !em.includes('@')) return false;
  try {
    const v = v700() && v700().classifyViewerAccessV700(em, '', em);
    return Boolean(v && v.isRealAuthCmd);
  } catch (_e) { return false; }
}

function hisabEntryForEmailV12174(email) {
  const em = cleanLow(email);
  const list = (v700() && v700().HISAB_CUSTODIAN_IDENTITY_MAP_V700) || [];
  return list.find((h) => Array.isArray(h.emails) && h.emails.some((e) => cleanLow(e) === em)) || null;
}

/**
 * A custodian's identity from EITHER roster: the v12.1.16 designated-custodian list or the Hisab identity map
 * (Ajit's and Ranjeet's Hisab logins are only in the Hisab map). Returns { key, name } or null.
 */
function custodianIdentityForEmailV12174(email) {
  const em = cleanLow(email);
  if (!em) return null;
  try {
    const cap = require('./samyak_v12116_capstone_os_engine');
    for (const c of Object.values((cap && cap.DESIGNATED_CUSTODIANS_V12116) || {})) {
      if (c && c.key && Array.isArray(c.emails) && c.emails.some((e) => cleanLow(e) === em)) return { key: cleanStr(c.key).toUpperCase(), name: cleanStr(c.name) };
    }
  } catch (_e) { /* fall through to the Hisab map */ }
  const h = hisabEntryForEmailV12174(em);
  return h ? { key: cleanStr(h.custodian).toUpperCase(), name: cleanStr(h.custodian) } : null;
}

/** Shankar (Accounts head) — identified through his Hisab custodian identity, never a literal address. */
function isAccountsHeadShankarV12174(email) {
  const h = hisabEntryForEmailV12174(email);
  return Boolean(h && cleanLow(h.custodian) === 'shankar');
}

/**
 * Who may see EVERY custodian's cash in hand and ledger: CMD, Sub-Admins (Monika, Meghna) and Shankar.
 * `v` is a classifyViewerAccessV700 result for the effective identity. A preview (CMD viewing as
 * someone) gets that person's scope, so CMD can check what each role sees.
 */
function isAllCustodianViewerV12174(v) {
  if (!v) return false;
  if (v.isEffectiveCmd) return true;
  if (v.isPreviewingRole) return false;
  if (v.isPartner) return false;
  return Boolean(v.isSubAdmin || isAccountsHeadShankarV12174(v.email));
}

/** Old classic-screen impersonation: CMD only while the lock is on. */
function legacyImpersonationAllowedV12174(verifiedEmail, previousRule) {
  if (!privacyLockOnV12174()) return Boolean(previousRule);
  const ok = isRealCmdEmailV12174(verifiedEmail);
  if (!ok && previousRule) STATS_V12174P.legacyImpersonationRefused++;
  return ok;
}

function stripImpersonationFieldsV12174(obj, real) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return 0;
  let n = 0;
  for (const k of IMPERSONATION_FIELDS_V12174) {
    if (!(k in obj)) continue;
    const val = cleanLow(obj[k]);
    if (!val) continue;
    if (k !== 'viewAsRole' && val === real) continue;
    delete obj[k];
    n++;
  }
  return n;
}

/**
 * Mounted right after express.json(): for every signed-in non-CMD request, removes every
 * act-as / preview / impersonate field (query, body, body.creds, RPC args and their creds) and the
 * View-As headers, and pins the acting identity headers to the verified login.
 */
function createViewAsLockMiddlewareV12174() {
  return function viewAsLockV12174(req, res, next) {
    if (!privacyLockOnV12174()) return next();
    const p = cleanStr(req.path);
    if (!p.startsWith('/api/')) return next();
    const real = cleanLow(req.samyakVerifiedEmail);
    if (!real || !real.includes('@')) return next();
    if (isRealCmdEmailV12174(real)) return next();
    let n = 0;
    n += stripImpersonationFieldsV12174(req.query, real);
    const b = req.body;
    if (b && typeof b === 'object' && !Array.isArray(b)) {
      n += stripImpersonationFieldsV12174(b, real);
      n += stripImpersonationFieldsV12174(b.creds, real);
      if (Array.isArray(b.args)) for (const a of b.args) { n += stripImpersonationFieldsV12174(a, real); if (a && typeof a === 'object') n += stripImpersonationFieldsV12174(a.creds, real); }
    }
    const h = req.headers || {};
    for (const hk of VIEW_AS_HEADERS_V12174) if (cleanStr(h[hk])) { delete h[hk]; n++; }
    for (const hk of ['x-samyak-user', 'x-samyak-user-email']) if (cleanStr(h[hk]) && cleanLow(h[hk]) !== real) { h[hk] = real; n++; }
    if (n) STATS_V12174P.viewAsStripped++;
    return next();
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Server-wide custodian-figure scrub. The v12.1.43b filter covers the cash / Hisab route families; custodian
// totals also travel inside status, parity, telemetry and dashboard answers (e.g. liveHisabKitabCustodianTotalRs,
// total10CustodiansCashInHandRs). For anyone who is not an all-custodian viewer, every /api/ JSON answer loses:
//   • numeric fields whose key names a custodian figure (unless the key says own / self / my),
//   • custodian rows that carry money (array items with a custodian identity + a non-zero amount) unless they are
//     the viewer's own custodian rows,
//   • custodian-keyed money maps ({ Zahid: 1234, … }) except the viewer's own entry.
// Name-only custodian lists (e.g. "cash handed to" dropdowns) are kept. Never touches requests without a verified login
// (those routes answer 401 themselves) or trusted machine calls.
// ---------------------------------------------------------------------------------------------------------------
const CUST_ID_KEYS_V12174 = ['custodian', 'custodianName', 'custodian_name', 'custodianKey', 'custodian_key', 'custodianId', 'custodian_id', 'custodianEmail', 'custodian_email', 'activeCustodian', 'hisabCustodian', 'toCustodian', 'to_custodian', 'cashCustodian', 'cash_custodian'];
const MONEY_KEY_RE_V12174 = /(cash|balance|amount|amt|rs$|_rs$|inhand|in_hand|debit|credit|total|opening|closing)/i;
const CUST_FIGURE_KEY_RE_V12174 = /custodian/i;
const CUST_KEEP_KEY_RE_V12174 = /(own|self|my|label|source|formula|note|names?$|list$|count$|exclud|requires|rule|policy|enabled|view|key$|id$|email|split|form|active$|designated$|select|default)/i;
const isNumLikeV12174 = (v) => typeof v === 'number' || (typeof v === 'string' && /^-?₹?\s*[\d,]+(\.\d+)?$/.test(v.trim()));
const nonZeroV12174 = (v) => isNumLikeV12174(v) && Number(String(v).replace(/[₹,\s]/g, '')) !== 0;

function custodianNamesV12174() {
  const out = new Set();
  for (const h of ((v700() && v700().HISAB_CUSTODIAN_IDENTITY_MAP_V700) || [])) if (h && h.custodian) out.add(cleanLow(h.custodian));
  try { for (const c of Object.values(require('./samyak_v12116_capstone_os_engine').DESIGNATED_CUSTODIANS_V12116 || {})) { if (c && c.key) out.add(cleanLow(c.key)); if (c && c.name) out.add(cleanLow(String(c.name).split(/[\s(]/)[0])); } } catch (_e) { /* ignore */ }
  return out;
}

function scrubCustodianFiguresV12174(payload, own) {
  // own: { key, name, email } of the viewer's custodian identity, or null
  const ownKeys = own ? [cleanLow(own.key), cleanLow(own.name), cleanLow(String(own.name || '').split(/[\s(]/)[0]), cleanLow(own.email)].filter(Boolean) : [];
  const isOwnLabel = (s) => { const x = cleanLow(s); if (!x || !ownKeys.length) return false; const first = x.split(/[\s(/_-]+/)[0]; return ownKeys.includes(x) || ownKeys.includes(first); };
  const names = custodianNamesV12174();
  let budget = 300000; let changed = 0;
  const seen = new WeakMap();
  const rowIsForeignMoney = (it, underCust) => {
    if (!it || typeof it !== 'object' || Array.isArray(it)) return false;
    // inside a custodian list ({ custodians: [{ key, name, cashInHandRs }] }) the row's key / name is the identity
    const idKey = CUST_ID_KEYS_V12174.find((k) => typeof it[k] === 'string' && it[k].trim()) ||
      (underCust ? ['key', 'name', 'label'].find((k) => typeof it[k] === 'string' && it[k].trim()) : undefined);
    const ems = Array.isArray(it.emails) ? it.emails.map(cleanLow) : [];
    if (!idKey && !ems.length) return false;
    const hasMoney = Object.keys(it).some((k) => MONEY_KEY_RE_V12174.test(k) && nonZeroV12174(it[k]));
    if (!hasMoney) return false;
    const mine = Boolean((idKey && isOwnLabel(it[idKey])) || (own && own.email && ems.includes(cleanLow(own.email))));
    return !mine;
  };
  const walk = (node, depth, underCust) => {
    if (budget-- <= 0 || depth > 16 || node == null || typeof node !== 'object') return node;
    // v12.1.74b copy-on-write: figures are removed from a copy, never from the route's own (often cached) object —
    // deleting in place took them out of the cash cache for every later viewer, HO included.
    if (seen.has(node)) return seen.get(node);
    seen.set(node, node);
    let result = node;
    if (Array.isArray(node)) {
      let out = node; let own = false;
      if (node.some((it) => rowIsForeignMoney(it, underCust))) { out = node.filter((it) => !rowIsForeignMoney(it, underCust)); changed += node.length - out.length; own = true; }
      for (let i = 0; i < out.length; i++) {
        const nv = walk(out[i], depth + 1, false);
        if (nv !== out[i]) { if (!own) { out = out.slice(); own = true; } out[i] = nv; }
      }
      result = out;
    } else {
      let copy = null;
      const mine = () => copy || (copy = Object.assign({}, node));
      for (const k of Object.keys(node)) {
        const v = node[k];
        if (CUST_FIGURE_KEY_RE_V12174.test(k) && !CUST_KEEP_KEY_RE_V12174.test(k) && isNumLikeV12174(v)) { delete mine()[k]; changed++; continue; }
        let vv = v;
        if ((underCust || CUST_FIGURE_KEY_RE_V12174.test(k)) && v && typeof v === 'object' && !Array.isArray(v)) {
          // custodian-keyed money map / summary
          let vcopy = null;
          for (const ck of Object.keys(v)) {
            const cv = v[ck];
            const isName = names.has(cleanLow(ck)) || names.has(cleanLow(ck).split(/[\s(_-]+/)[0]);
            if (isName && !isOwnLabel(ck) && (nonZeroV12174(cv) || (cv && typeof cv === 'object'))) { if (!vcopy) vcopy = Object.assign({}, v); delete vcopy[ck]; changed++; continue; }
            if (!isName && CUST_FIGURE_KEY_RE_V12174.test(k) && MONEY_KEY_RE_V12174.test(ck) && !CUST_KEEP_KEY_RE_V12174.test(ck) && nonZeroV12174(cv)) { if (!vcopy) vcopy = Object.assign({}, v); delete vcopy[ck]; changed++; }
          }
          if (vcopy) vv = vcopy;
        }
        const nv = walk(vv, depth + 1, CUST_FIGURE_KEY_RE_V12174.test(k));
        if (nv !== v) mine()[k] = nv;
      }
      if (copy) result = copy;
    }
    seen.set(node, result);
    return result;
  };
  try { const out = walk(payload, 0, false); return { out, changed }; } catch (_e) { return { out: payload, changed: 0 }; }
}

function createCustodianFigureScrubMiddlewareV12174(deps = {}) {
  const samyakV700 = deps.samyakV700 || null;
  return function custodianFigureScrubV12174(req, res, next) {
    if (!privacyLockOnV12174()) return next();
    if (!cleanStr(req.path).startsWith('/api/')) return next();
    const origJson = res.json.bind(res);
    res.json = function (payload) {
      try {
        const real = cleanLow(req.samyakVerifiedEmail);
        if (!real || !real.includes('@') || !payload || typeof payload !== 'object') return origJson(payload);
        const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
        const v7 = samyakV700 || v700();
        const v = v7 && typeof v7.classifyViewerAccessV700 === 'function' ? v7.classifyViewerAccessV700(asEmail, '', real) : null;
        if (isAllCustodianViewerV12174(v)) return origJson(payload);
        const ident = custodianIdentityForEmailV12174((v && v.email) || real);
        const own = ident ? Object.assign({ email: cleanLow((v && v.email) || real) }, ident) : null;
        const r = scrubCustodianFiguresV12174(payload, own);
        if (r.changed) STATS_V12174P.custodianFiguresScrubbed = (STATS_V12174P.custodianFiguresScrubbed || 0) + 1;
        return origJson(r.out);
      } catch (_e) { return origJson(payload); }
    };
    return next();
  };
}

// ---------------------------------------------------------------------------------------------------------------
// 3 + 4. Records by role and HO wording — one walk over every /api/ JSON answer for non-HO viewers.
// ---------------------------------------------------------------------------------------------------------------
const STUDENT_ID_KEY_RE_V12174 = /^(enrol(l)?ment_?id|enrol(l)?mentId|enrolmentId|enrolId|enrol_id|student_?id|studentId|enrollment_no|enrolment_no)$/i;
const LEAD_ID_KEY_RE_V12174 = /^(lead_?id|leadId|lead_uid|leadUid)$/i;
const B2B_KEY_RE_V12174 = /(franchise_?lead|b2b|investor|franchiseLead|partner_?lead|fr_lead|franchise_?enquiry|franchiseEnquiry)/i;
const B2B_PATH_RE_V12174 = /(franchise|partner|b2b|investor)/i;
const BRANCH_KEYS_V12174 = ['branch', 'branchName', 'branch_name', 'branchLabel', 'center', 'centre', 'centerName', 'branch_code', 'branchCode'];
const WORD_ROLE_KEY_RE_V12174 = /^(role|roles)$/i; // role names: rewritten only for non-partner viewers (a partner's own role names stay, so its screens still match)
const WORD_SKIP_KEY_RE_V12174 = /^(email|realEmail|branch|branchCode|branch_code|enrolmentId|enrollmentId|url|href|src|link|id|key|code|slug|tab|subTab|model|type|kind|cls|state|ownership|ownershipType|ownership_type|category|mode|scope|segment|tier|class|group|source|version|route|path|endpoint|action|jumpTab|jumpSubTab|value|token|icon|color|accent)$/i;
const WORD_RE_V12174 = /\b(brand[\s-]+owned|joint\s+ventures?|JV|partners?|equal[\s-]+partner)\b/i;
// v12.1.74b: an `action` inside a timeline / log / history list is free text a person typed, not a code — rewrite it.
const WORD_LOG_PATH_RE_V12174 = /(timeline|logs?\b|log[A-Z_.]|history|activity|comments?|notes?)/i;
// v12.1.74b: the shared rewrite only knows "Partner"; centre counts in the plural slipped through ("108 Partners",
// "active partners"). Only a count or status word before "partners" is rewritten — generic plurals such as
// "placement partners" / "hiring partners" keep their meaning.
function pluralPartnerWordsV12174(s) {
  return s.replace(/\b(\d[\d,]*|active|live|inactive|closed|all|our|franchise)(\s+)partners\b/gi, (m, a, sp) => a + sp + (/^PARTNERS$/.test(m.slice(-8)) ? 'CENTERS' : /^P/.test(m.slice(-8)) ? 'Centers' : 'centers'));
}

let v12115Ref = null;
function v12115() { if (!v12115Ref) { try { v12115Ref = require('./samyak_v12115_privacy_firewall_and_kanha_engine'); } catch (_e) { v12115Ref = null; } } return v12115Ref; }
let truthRef = null;
function branchKeyV12174(b) {
  if (!truthRef) { try { truthRef = require('./samyak_v12136_global_truth_lock_engine'); } catch (_e) { truthRef = {}; } }
  const raw = cleanStr(b);
  if (!raw) return '';
  try { if (truthRef.normalizeCanonicalBranchKeyV12136) return truthRef.normalizeCanonicalBranchKeyV12136(raw); } catch (_e) { /* fall back */ }
  return cleanLow(raw).replace(/[^a-z0-9]+/g, '_');
}
// v12.1.78: the "last two tokens" fallback (lastSegV12174) is gone — "vaishali_nagar" is both the Ajmer and the Jaipur centre.
// A record is in scope only on an exact key or the same Branch Master centre (code / canonical / alias; area + city).
let branchIdRefV12178 = null;
function branchIdV12178() { if (!branchIdRefV12178) { try { branchIdRefV12178 = require('./samyak_v12178_branch_identity'); } catch (_e) { branchIdRefV12178 = {}; } } return branchIdRefV12178; }

/** Same "HO terminology allowed" rule as v12.1.15 (resolvePrivacyViewerFlagsV12115), from a classifier result. */
function isHoWordingViewerV12174(v) {
  if (!v) return false;
  if (v.isEffectiveCmd) return true;
  if (v.isPreviewingRole) return false;
  const roleStr = cleanLow(v.role);
  if (/\b(counselor|counsellor|faculty|teacher|partner|franchise)\b/.test(roleStr) || v.isPartner || v.isFranchiseTeam) return false;
  return Boolean(v.isSubAdmin || v.isHr || v.isHrHead || v.isAccounts || v.isAudit ||
    /\b(sub[\s-]?admin|admin|hr|head\s*office|corporate\s*office)\b/.test(roleStr) ||
    (v.allowedBranches || []).some((b) => /corporate\s*office|head\s*office|\bho\b/i.test(String(b || ''))));
}

function roleScopeForViewerV12174(v) {
  if (!v || v.isEffectiveCmd || (v.isSubAdmin && !v.isPreviewingRole)) return null; // full view
  const franchiseTeam = Boolean(v.isFranchiseTeam && !v.isSubAdmin);
  const roleStr = cleanLow(v.role);
  const branchScoped = Boolean(!v.canViewAllBranches);
  const frontline = /\b(counselor|counsellor|branch|branch-manager|manager|faculty|teacher)\b/.test(roleStr) || v.isPartner;
  const allowed = (v.allowedBranches || []).map(branchKeyV12174).filter(Boolean);
  // No branch on the roster (filled later from staff_users): leave branch scoping to the route itself rather than blank
  // everything. Franchise-team and franchise-lead rules still apply.
  // v12.1.83a (CMD 19-Dec-2026 "Yes, partner branches"): Partner Support (Franchise support-only) gets student records of
  // its partner branches only (v700 partnerStudentBranchesV12183: Branch Master FRANCHISE, never Brand-Owned / HO /
  // Arpita JV / Mamta's group). Other Franchise-team logins keep the 18-Dec lock. Empty list → students still dropped.
  const partnerStudentsRaw = (franchiseTeam && v.canSeePartnerStudentsV12183 && Array.isArray(v.partnerStudentBranchesV12183))
    ? v.partnerStudentBranchesV12183.map(cleanStr).filter(Boolean) : [];
  const studentScoped = partnerStudentsRaw.length > 0;
  return {
    dropStudents: Boolean(franchiseTeam && !studentScoped),
    studentScoped,
    studentAllowed: partnerStudentsRaw.map(branchKeyV12174).filter(Boolean),
    studentAllowedRaw: partnerStudentsRaw,
    dropStudentLeads: franchiseTeam,
    dropB2bLeads: Boolean(!franchiseTeam && (branchScoped || frontline) && !v.isAccounts && !v.isAudit),
    branchScoped: Boolean(branchScoped && !franchiseTeam && allowed.length > 0),
    allowed,
    allowedRaw: (v.allowedBranches || []).map(cleanStr).filter(Boolean),
    words: !isHoWordingViewerV12174(v),
    partnerViewer: Boolean(v.isPartner || /partner/.test(roleStr))
  };
}

function scrubRoleDataV12174(payload, scope, routePath) {
  if (!scope || payload == null || typeof payload !== 'object') return { out: payload, changed: 0 };
  const routeIsB2b = B2B_PATH_RE_V12174.test(String(routePath || ''));
  const redact = (v12115() && v12115().redactOwnershipTerminologyV12115) || null;
  let budget = 400000; let changed = 0;
  let seen = new WeakMap();
  const inScope = (branch) => {
    if (!scope.branchScoped) return true;
    const k = branchKeyV12174(branch);
    if (!k || /head_?office|corporate/.test(k)) return true;
    if (!scope.allowed.length) return false;
    if (scope.allowed.includes(k)) return true;
    const id = branchIdV12178();
    return Boolean(id.branchInScopeV12178 && id.branchInScopeV12178(branch, scope.allowedRaw || []));
  };
  // v12.1.83a: Partner Support student scope — exact key or the same Branch Master centre (area + city), never area alone.
  const inStudentScope = (branch) => {
    const k = branchKeyV12174(branch);
    if (!k) return false;
    if (scope.studentAllowed.includes(k)) return true;
    const id = branchIdV12178();
    return Boolean(id.branchInScopeV12178 && id.branchInScopeV12178(branch, scope.studentAllowedRaw || []));
  };
  let outOfScopeStudentSeen = false;
  let branchlessStudentKept = 0;
  let dropBranchlessStudents = false;
  const recordKind = (it, keyPath) => {
    if (!it || typeof it !== 'object' || Array.isArray(it)) return '';
    const keys = Object.keys(it);
    const hasName = keys.some((k) => /name/i.test(k));
    if (keys.some((k) => STUDENT_ID_KEY_RE_V12174.test(k)) && hasName) return 'STUDENT';
    if (keys.some((k) => LEAD_ID_KEY_RE_V12174.test(k)) && (hasName || keys.some((k) => /(phone|mobile)/i.test(k)))) {
      return (keys.some((k) => B2B_KEY_RE_V12174.test(k)) || routeIsB2b || B2B_PATH_RE_V12174.test(keyPath)) ? 'B2B' : 'LEAD';
    }
    return '';
  };
  const dropRecord = (it, keyPath) => {
    const kind = recordKind(it, keyPath);
    if (!kind) return false;
    if (kind === 'STUDENT' && scope.dropStudents) return true;
    if (kind === 'STUDENT' && scope.studentScoped) {
      const sbk = BRANCH_KEYS_V12174.find((k) => typeof it[k] === 'string' && it[k].trim());
      if (!sbk) {
        // A branch-less student piece (e.g. a fee row inside a 360) is kept unless the same answer also carried an
        // out-of-scope student — then every branch-less piece goes too (second pass, fail-closed).
        if (dropBranchlessStudents) return true;
        branchlessStudentKept++;
        return false;
      }
      if (!inStudentScope(it[sbk])) { outOfScopeStudentSeen = true; return true; }
      return false;
    }
    if (kind === 'LEAD' && scope.dropStudentLeads) return true;
    if (kind === 'B2B' && scope.dropB2bLeads) return true;
    if ((kind === 'STUDENT' || kind === 'LEAD') && scope.branchScoped) {
      const bk = BRANCH_KEYS_V12174.find((k) => typeof it[k] === 'string' && it[k].trim());
      if (bk && !inScope(it[bk])) return true;
    }
    return false;
  };
  const walk = (node, depth, key, keyPath) => {
    if (budget-- <= 0 || depth > 16 || node == null) return node;
    if (typeof node === 'string') {
      const skipKey = WORD_SKIP_KEY_RE_V12174.test(key || '') && !(/^action$/i.test(key || '') && WORD_LOG_PATH_RE_V12174.test(keyPath || ''));
      if (!scope.words || !redact || skipKey || (scope.partnerViewer && WORD_ROLE_KEY_RE_V12174.test(key || '')) || node.indexOf(' ') < 0 || node.length > 4000 || !WORD_RE_V12174.test(node)) return node;
      if (/^(https?:|\/)/.test(node)) return node;
      const r = pluralPartnerWordsV12174(String(redact(node))).replace(/\b(Center|Centre|Network)(?=[A-Z][a-z])/g, '$1 ');
      if (r !== node) changed++;
      return r;
    }
    if (typeof node !== 'object') return node;
    // v12.1.74b copy-on-write: never change the object a route handed us. Routes often answer with shared caches or
    // frozen constants (e.g. the v10.6.3 guides); writing into them threw (frozen → whole answer left unfiltered) or
    // changed what every later viewer, HO included, was shown.
    if (seen.has(node)) return seen.get(node);
    seen.set(node, node);
    let result = node;
    if (Array.isArray(node)) {
      let out = node; let own = false;
      if (scope.dropStudents || scope.studentScoped || scope.dropStudentLeads || scope.dropB2bLeads || scope.branchScoped) {
        const keep = node.filter((it) => !dropRecord(it, keyPath));
        if (keep.length !== node.length) { changed += node.length - keep.length; out = keep; own = true; }
      }
      for (let i = 0; i < out.length; i++) {
        const nv = walk(out[i], depth + 1, key, keyPath);
        if (nv !== out[i]) { if (!own) { out = out.slice(); own = true; } out[i] = nv; }
      }
      result = out;
    } else {
      let copy = null;
      for (const k of Object.keys(node)) {
        const cur = node[k];
        const nv = walk(cur, depth + 1, k, keyPath ? keyPath + '.' + k : k);
        if (nv !== cur) { if (!copy) copy = Object.assign({}, node); copy[k] = nv; }
      }
      if (copy) result = copy;
    }
    seen.set(node, result);
    return result;
  };
  // v12.1.83a: a student record that is not inside an array (e.g. { student: {...} } from a 360 route) is checked as well.
  const topLevelStudentOut = (node) => {
    if (!scope.studentScoped || !node || typeof node !== 'object' || Array.isArray(node)) return false;
    const pieces = [[node, '']].concat(Object.keys(node).map((k) => [node[k], k]));
    for (const [it, k] of pieces) {
      if (it && typeof it === 'object' && !Array.isArray(it) && recordKind(it, k) === 'STUDENT') {
        const sbk = BRANCH_KEYS_V12174.find((bk) => typeof it[bk] === 'string' && it[bk].trim());
        if (sbk && !inStudentScope(it[sbk])) return true;
      }
    }
    return false;
  };
  try {
    if (topLevelStudentOut(payload)) outOfScopeStudentSeen = true;
    let out = walk(payload, 0, '', '');
    if (scope.studentScoped && outOfScopeStudentSeen) {
      if (topLevelStudentOut(payload)) return { out: { ok: false, code: 'PARTNER_STUDENT_SCOPE_V12183', error: 'This student is not in your partner branches.' }, changed: changed + 1 };
      if (branchlessStudentKept) {
        dropBranchlessStudents = true; budget = 400000; changed = 0; seen = new WeakMap();
        out = walk(payload, 0, '', '');
      }
    }
    return { out, changed };
  } catch (_e) { return { out: payload, changed: 0 }; }
}

function createRoleDataScrubMiddlewareV12174(deps = {}) {
  const samyakV700 = deps.samyakV700 || null;
  return function roleDataScrubV12174(req, res, next) {
    if (!privacyLockOnV12174()) return next();
    const p = cleanStr(req.path);
    if (!p.startsWith('/api/') || /^\/api\/(auth|health|v12174\/ui-flags)/.test(p)) return next();
    const origJson = res.json.bind(res);
    res.json = function (payload) {
      try {
        const real = cleanLow(req.samyakVerifiedEmail);
        if (!real || !real.includes('@') || !payload || typeof payload !== 'object') return origJson(payload);
        const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
        const v7 = samyakV700 || v700();
        const v = v7 && typeof v7.classifyViewerAccessV700 === 'function' ? v7.classifyViewerAccessV700(asEmail, '', real) : null;
        const scope = roleScopeForViewerV12174(v);
        if (!scope) return origJson(payload);
        const r = scrubRoleDataV12174(payload, scope, p);
        if (r.changed) STATS_V12174P.roleDataScrubbed = (STATS_V12174P.roleDataScrubbed || 0) + 1;
        return origJson(r.out);
      } catch (_e) { return origJson(payload); }
    };
    return next();
  };
}

function privacyLockStatusV12174() {
  return { version: VER_V12174P, on: privacyLockOnV12174(), stats: Object.assign({}, STATS_V12174P) };
}

module.exports = {
  VER_V12174P,
  privacyLockOnV12174,
  isRealCmdEmailV12174,
  isAccountsHeadShankarV12174,
  custodianIdentityForEmailV12174,
  isAllCustodianViewerV12174,
  legacyImpersonationAllowedV12174,
  createViewAsLockMiddlewareV12174,
  createCustodianFigureScrubMiddlewareV12174,
  createRoleDataScrubMiddlewareV12174,
  scrubRoleDataV12174,
  roleScopeForViewerV12174,
  isHoWordingViewerV12174,
  scrubCustodianFiguresV12174,
  privacyLockStatusV12174,
  IMPERSONATION_FIELDS_V12174
};
