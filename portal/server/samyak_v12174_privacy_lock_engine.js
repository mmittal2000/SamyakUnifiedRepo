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
  privacyLockStatusV12174,
  IMPERSONATION_FIELDS_V12174
};
