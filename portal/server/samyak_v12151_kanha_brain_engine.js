'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.51 (Gate 169) — ASK KANHA UNIFIED BRAIN HELPERS
 * ============================================================================
 *  1. Verified identity for every Kanha surface (HTTP + /ws/kanha-live upgrade):
 *     the real identity is ALWAYS the verified session cookie; a different
 *     effective identity (?email= / x-samyak-user) is kept only when v700's own
 *     View-As rules grant it to that verified user. Anonymous -> 401 / 4401.
 *  2. Role-wise Turn-1 greeting ("Radhe Radhe, <FirstName> Ji!") + 3 quick chips
 *     for 8 role groups; never a raw role tag such as "(Superadmin)".
 *  3. normalizeForKanhaSpeechV12151(): snake_case / SCREAMING_CASE / markdown /
 *     URLs / emoji are never spoken aloud.
 *  4. buildUiActionsV12151(): one structured action list (navigate / openRecord /
 *     openForm / filter / spotlight) for the client to run in < 300 ms.
 *  5. composeGroundedFallbackV12151(): when the LLM is unreachable, answer from
 *     the matched course / SOP facts — never a canned route or tab description.
 * ============================================================================
 */

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

// ----------------------------------------------------------------------------
// 1. VERIFIED IDENTITY (HTTP + WS)
// ----------------------------------------------------------------------------
function effectiveEmailForVerifiedV12151(verifiedEmail, candidate, viewAsRole, samyakV700) {
  const ver = cleanLow(verifiedEmail);
  const cand = cleanLow(candidate);
  if (!cand || cand === ver) return ver;
  if (!samyakV700 || typeof samyakV700.classifyViewerAccessV700 !== 'function') return ver;
  try {
    const v = samyakV700.classifyViewerAccessV700(cand, viewAsRole, ver);
    return (v && cleanLow(v.email) === cand) ? cand : ver;
  } catch (_e) {
    return ver;
  }
}

/**
 * Rewrites the request's identity fields in place so every downstream resolver
 * (resolvePrivacyViewerFlagsV12115, classifyViewerAccessV700) sees only the
 * verified real identity and an allowed effective identity.
 */
function lockKanhaIdentityOnRequestV12151(req, verifiedEmail, samyakV700) {
  const ver = cleanLow(verifiedEmail);
  if (!req.query || typeof req.query !== 'object') req.query = {};
  if (!req.headers || typeof req.headers !== 'object') req.headers = {};
  const b = (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) ? req.body : null;
  const vaRole = cleanStr(req.query.viewAsRole || req.query.viewAs || (b && (b.viewAsRole || b.viewAs)) || req.headers['x-samyak-view-as-role'] || '');
  const cand = cleanLow(req.query.previewEmail || req.query.viewAsEmail || (b && (b.previewEmail || b.viewAsEmail)) || req.query.email || (b && b.email) || req.headers['x-samyak-user'] || '');
  const eff = effectiveEmailForVerifiedV12151(ver, cand, vaRole, samyakV700);
  req.query.email = eff;
  req.query.realEmail = ver;
  if (cleanStr(req.query.previewEmail)) req.query.previewEmail = eff;
  if (cleanStr(req.query.viewAsEmail)) req.query.viewAsEmail = eff;
  req.headers['x-samyak-user'] = eff;
  req.headers['x-samyak-real-user'] = ver;
  if (b) {
    if ('email' in b) b.email = eff;
    if ('realEmail' in b) b.realEmail = ver;
    if ('previewEmail' in b) b.previewEmail = eff;
    if ('viewAsEmail' in b) b.viewAsEmail = eff;
  }
  req.samyakKanhaIdentityV12151 = { verifiedEmail: ver, effectiveEmail: eff, viewAsRole: vaRole };
  return req.samyakKanhaIdentityV12151;
}

/**
 * Express guard for Kanha HTTP routes. Relies on `req.samyakVerifiedEmail`, set by the
 * v12.1.33 cookie middleware for every /api/* request with a valid, non-revoked session.
 * Returns true when the request may continue; otherwise it has already answered 401.
 */
function requireVerifiedKanhaViewerV12151(req, res, samyakV700) {
  const ver = cleanLow(req && req.samyakVerifiedEmail);
  if (!ver || !ver.includes('@')) {
    if (res && typeof res.status === 'function') {
      res.setHeader && res.setHeader('Cache-Control', 'no-store');
      res.status(401).json({ ok: false, code: 'KANHA_AUTH_REQUIRED_V12151', error: 'Sign in to the Portal to use Ask Kanha.' });
    }
    return false;
  }
  lockKanhaIdentityOnRequestV12151(req, ver, samyakV700);
  return true;
}

/**
 * Verifies a /ws/kanha-live upgrade request from its session cookie (no header or
 * query identity is trusted). Returns { ok, verifiedEmail, query, headers }.
 */
async function authenticateKanhaWsUpgradeV12151(req, parsedUrl, deps = {}) {
  let p0 = deps.p0 || null;
  if (!p0) {
    try { p0 = require('./samyak_v12133_p0_emergency_engine'); } catch (_eP0) { p0 = null; }
  }
  if (!p0 || typeof p0.resolveVerifiedSessionV12133 !== 'function') return { ok: false, reason: 'VERIFIER_UNAVAILABLE' };
  const pool = typeof deps.getPool === 'function' ? deps.getPool() : null;
  let sess = null;
  try {
    sess = await p0.resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: false });
  } catch (_eSess) {
    sess = null;
  }
  const ver = cleanLow(sess && sess.authenticated ? sess.email : '');
  if (!ver || !ver.includes('@')) return { ok: false, reason: 'UNAUTHENTICATED' };
  const query = Object.fromEntries((parsedUrl && parsedUrl.searchParams ? parsedUrl.searchParams.entries() : []));
  const pseudo = { query, headers: Object.assign({}, req.headers || {}), body: {} };
  lockKanhaIdentityOnRequestV12151(pseudo, ver, deps.samyakV700 || null);
  return { ok: true, verifiedEmail: ver, query: pseudo.query, headers: pseudo.headers, identity: pseudo.samyakKanhaIdentityV12151 };
}

// ----------------------------------------------------------------------------
// 2. ROLE-WISE GREETING + QUICK CHIPS (8 ROLE GROUPS)
// ----------------------------------------------------------------------------
const KANHA_ROLE_GROUPS_V12151 = Object.freeze({
  LEADERSHIP: {
    label: 'Leadership',
    chips: [
      { label: 'Aaj ka collection', q: 'Aaj ka collection kitna hua?' },
      { label: 'Pending approvals', q: 'Pending approvals dikhao' },
      { label: 'Franchise leads', q: 'Franchise leads kholo' }
    ]
  },
  COUNSELOR: {
    label: 'Counselor',
    chips: [
      { label: 'Hot leads', q: 'Mere hot leads dikhao' },
      { label: 'Aaj ka collection', q: 'Aaj mere center ka collection kitna hua?' },
      { label: 'Course fee', q: 'Digital Marketing course ki fee kya hai?' }
    ]
  },
  ACCOUNTS_AUDIT: {
    label: 'Accounts & Audit',
    chips: [
      { label: 'Aaj ka collection', q: 'Aaj ka collection kitna hua?' },
      { label: 'Fees & receipts', q: 'Fees & receipts kholo' },
      { label: 'Is mahine ka target', q: 'Is mahine ka collection aur target kitna bacha?' }
    ]
  },
  FRANCHISE_B2B: {
    label: 'Franchise',
    chips: [
      { label: 'Franchise leads', q: 'Franchise leads kholo' },
      { label: 'Royalty calculator', q: 'Franchise royalty calculator kholo' },
      { label: 'Franchise playbook', q: 'Franchise playbook aur royalty SOP batao' }
    ]
  },
  HR: {
    label: 'HR',
    chips: [
      { label: 'Samyak Pulse', q: 'Samyak Pulse punch admin kholo' },
      { label: 'Leave form', q: 'Staff leave form kholo' },
      { label: 'Pending tasks', q: 'Mere tasks dikhao' }
    ]
  },
  PARTNER_SUPPORT: {
    label: 'Partner Support',
    chips: [
      { label: 'Royalty status', q: 'Franchise royalty calculator kholo' },
      { label: 'Pending tasks', q: 'Mere tasks dikhao' },
      { label: 'Certificates', q: 'Certificates kholo' }
    ]
  },
  HIRING: {
    label: 'Hiring',
    chips: [
      { label: 'Pending tasks', q: 'Mere tasks dikhao' },
      { label: 'Placement SOP', q: 'Placement drive kab hota hai?' },
      { label: 'Leave form', q: 'Staff leave form kholo' }
    ]
  },
  DIGITAL_MARKETING: {
    label: 'Digital Marketing',
    chips: [
      { label: 'Leads pipeline', q: 'Leads pipeline kholo' },
      { label: 'Course catalog', q: 'Courses & fees catalog kholo' },
      { label: 'No-demo policy', q: 'No demo policy kya hai?' }
    ]
  }
});

function resolveKanhaRoleGroupV12151(viewer, flags) {
  const v = viewer || {};
  const f = flags || {};
  const role = cleanLow(f.viewAsRole || v.role || '');
  if (f.isRealCmdNotViewAs || ((v.isCmd || v.isEffectiveCmd) && !f.isViewAs) || v.isSubAdmin || /^(cmd|owner|superadmin|mm_owner|sub_?admin|admin)$/.test(role)) return 'LEADERSHIP';
  if (v.isHr || /\bhr\b|human[_\s]*resource/.test(role)) return 'HR';
  if (v.isAccounts || v.isAudit || /account|audit|hisab|custodian/.test(role)) return 'ACCOUNTS_AUDIT';
  if (v.isFranchiseTeam || v.isFranchiseHead || v.isFranchiseSupportOnly || v.isFranchisePartnerScoped || /franchise[_\s]*(sales|support|team|b2b|head)/.test(role)) return 'FRANCHISE_B2B';
  if (v.isHiringTeam || /hiring|recruit|placement/.test(role)) return 'HIRING';
  if (v.isAfrozOrDm || /marketing|\bdm\b|dm_lead|content|social|media/.test(role)) return 'DIGITAL_MARKETING';
  if (v.isPartner || /partner|support\s*manager|franchisee?$/.test(role)) return 'PARTNER_SUPPORT';
  return 'COUNSELOR';
}

function firstNameForKanhaV12151(viewer, email) {
  const v = viewer || {};
  const raw = cleanStr(v.realDisplayName || v.displayName || v.name || '')
    .replace(/^(mr\.?|mrs\.?|ms\.?|dr\.?|cmd|jp\s*-|rj\s*-)\s*/i, '')
    .replace(/[()[\]{}]/g, ' ')
    .trim();
  let tok = (raw.split(/[\s@._-]+/)[0] || '').trim();
  if (!tok || tok.length < 2 || /\d/.test(tok) || /^(staff|team|user|admin|counselor|superadmin|cmd|partner|unauthenticated)$/i.test(tok)) {
    const local = cleanLow(email).split('@')[0] || '';
    const letters = (local.match(/[a-z]{2,}/) || [''])[0];
    tok = letters && !/^(info|admin|hr|support|team|office|accounts|samyak)$/.test(letters) ? letters : '';
  }
  if (!tok) return '';
  return tok.charAt(0).toUpperCase() + tok.slice(1).toLowerCase();
}

function buildKanhaGreetingV12151({ viewer, flags, email } = {}) {
  const group = resolveKanhaRoleGroupV12151(viewer, flags);
  const def = KANHA_ROLE_GROUPS_V12151[group] || KANHA_ROLE_GROUPS_V12151.COUNSELOR;
  const first = firstNameForKanhaV12151(viewer, email || (viewer && viewer.email) || (flags && flags.email));
  return {
    greeting: first ? `Radhe Radhe, ${first} Ji!` : 'Radhe Radhe Ji!',
    firstName: first,
    roleGroup: group,
    roleLabel: def.label,
    chips: def.chips.slice(0, 3).map((c) => ({ label: c.label, q: c.q }))
  };
}

// ----------------------------------------------------------------------------
// 3. SPEECH NORMALIZER (NO RAW SNAKE_CASE / MARKDOWN / URL / EMOJI SPOKEN)
// ----------------------------------------------------------------------------
const SPEECH_ACRONYMS_V12151 = new Set(['CRM', 'CMD', 'HR', 'DM', 'SOP', 'GST', 'UTR', 'EMI', 'NBFC', 'CCF', 'KPI', 'SLA', 'PG', 'QR', 'ID', 'UPI', 'HO', 'TDS', 'PDF', 'IVR', 'WA', 'B2B', 'B2C', 'P&L', 'AI']);

function normalizeForKanhaSpeechV12151(rawText) {
  let t = String(rawText == null ? '' : rawText);
  if (!t) return '';
  t = t.replace(/https?:\/\/\S+/gi, ' link ');
  t = t.replace(/\/\?form=([a-z_]+)/gi, (_m, f) => ` ${f.replace(/_/g, ' ')} form `);
  t = t.replace(/`{1,3}/g, ' ').replace(/\*\*?|__|#{1,6}\s*/g, ' ');
  // Emoji & pictographs (keep Devanagari / Latin / digits / ₹ / punctuation)
  t = t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, ' ');
  // snake_case / SCREAMING_SNAKE identifiers -> spoken words
  t = t.replace(/\b[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+\b/g, (tok) => tok.split('_').filter(Boolean).map((p) => {
    const up = p.toUpperCase();
    if (SPEECH_ACRONYMS_V12151.has(up)) return up;
    if (/^v?\d+$/i.test(p)) return '';
    return p.toLowerCase();
  }).filter(Boolean).join(' '));
  // camelCase identifiers (e.g. openTickTickTasksV1213) -> words, version suffix dropped
  t = t.replace(/\b([a-z]+(?:[A-Z][a-z0-9]+){1,})\b/g, (_m, id) => id.replace(/V\d+[a-z]?$/, '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase());
  // Long SCREAMING words (not acronyms) -> lower case so TTS does not spell them
  t = t.replace(/\b[A-Z]{5,}\b/g, (w) => (SPEECH_ACRONYMS_V12151.has(w) ? w : w.toLowerCase()));
  t = t.replace(/\s*[|›»→•·]\s*/g, ', ');
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([,.!?])/g, '$1').trim();
  return t;
}

// ----------------------------------------------------------------------------
// 4. STRUCTURED UI ACTIONS (< 300 ms on the client)
// ----------------------------------------------------------------------------
function buildUiActionsV12151({ directAction, action, metrics } = {}) {
  const out = [];
  const da = directAction && typeof directAction === 'object' ? directAction : null;
  const args = (da && da.args) || {};
  if (da && da.tool === 'open_course') {
    const term = cleanStr(args.search || args.query || args.matchedCourseName || '');
    out.push({ type: 'navigate', tab: 'STUDENTS', subTab: 'COURSES_FEES' });
    if (term) out.push({ type: 'filter', target: 'COURSES_FEES', query: term });
  } else if (da && da.tool === 'open_form') {
    out.push({ type: 'openForm', formId: cleanStr(args.formId), enrolmentId: cleanStr(args.enrolmentId) });
  } else if (da && da.tool === 'navigate_tab') {
    out.push({ type: 'navigate', tab: cleanStr(args.tab), subTab: cleanStr(args.subTab) });
  } else if (da && da.tool === 'bansuri_spotlight') {
    out.push({ type: 'spotlight', selector: cleanStr(args.selector) || '#smyk1110BansuriBar' });
  } else if (action && action.tab) {
    out.push({ type: 'navigate', tab: cleanStr(action.tab), subTab: cleanStr(action.subTab) });
  }
  const m = metrics || {};
  if (m.enrollmentId && !m.forbidden && m.found !== false && m.studentName) {
    out.push({ type: 'openRecord', kind: 'student', id: cleanStr(m.enrollmentId) });
  }
  return out.filter((a) => a.type !== 'navigate' || a.tab);
}

// ----------------------------------------------------------------------------
// 5. GROUNDED OFFLINE ANSWER (LLM UNREACHABLE) — NO CANNED ROUTE BLURBS
// ----------------------------------------------------------------------------
function composeGroundedFallbackV12151({ question, courseHit, sopHit } = {}) {
  if (courseHit && courseHit.name) {
    const fee = [];
    if (Number(courseHit.nonMetroRs) > 0) fee.push(`₹${Number(courseHit.nonMetroRs).toLocaleString('en-IN')} Non-Metro`);
    if (Number(courseHit.metroRs) > 0) fee.push(`₹${Number(courseHit.metroRs).toLocaleString('en-IN')} Metro`);
    return `${courseHit.name}${courseHit.duration ? `: duration ${courseHit.duration}` : ''}${fee.length ? `, fee ${fee.join(' / ')}` : ''}.`;
  }
  if (sopHit && sopHit.title) {
    const steps = Array.isArray(sopHit.steps) ? sopHit.steps.slice(0, 2).join(' ') : '';
    return `${sopHit.title}: ${steps}`.trim();
  }
  const q = cleanStr(question).slice(0, 60);
  return q
    ? `"${q}" ka exact jawab abhi nahi mil paaya — thoda alag shabdon mein poochein, ya neeche ka koi chip try karein.`
    : 'Kuch bhi poochein — leads, students, fees, forms ya courses.';
}

function pickCourseHitV12151(catalog, question) {
  const list = Array.isArray(catalog) ? catalog : [];
  const qLow = cleanLow(question);
  if (!qLow || !list.length) return null;
  let best = null;
  for (const c of list) {
    if (!c || c.isArchived) continue;
    const name = cleanLow(c.name);
    if (name && name.length >= 3 && qLow.includes(name)) {
      if (!best || name.length > cleanLow(best.name).length) best = c;
    }
  }
  return best;
}

function pickSopHitV12151(kb, question) {
  const list = Array.isArray(kb) ? kb : [];
  const toks = Array.from(new Set(cleanLow(question).split(/[^a-z0-9ऀ-ॿ]+/u).filter((w) => w.length >= 4)));
  if (!toks.length) return null;
  let best = null;
  let bestSc = 0;
  for (const t of list) {
    const hay = `${t.title || ''} ${t.keywords || ''}`.toLowerCase();
    let sc = 0;
    for (const tok of toks) if (hay.includes(tok)) sc += 1;
    if (sc > bestSc) { best = t; bestSc = sc; }
  }
  return bestSc >= 2 ? best : null;
}

module.exports = {
  effectiveEmailForVerifiedV12151,
  lockKanhaIdentityOnRequestV12151,
  requireVerifiedKanhaViewerV12151,
  authenticateKanhaWsUpgradeV12151,
  KANHA_ROLE_GROUPS_V12151,
  resolveKanhaRoleGroupV12151,
  firstNameForKanhaV12151,
  buildKanhaGreetingV12151,
  normalizeForKanhaSpeechV12151,
  buildUiActionsV12151,
  composeGroundedFallbackV12151,
  pickCourseHitV12151,
  pickSopHitV12151
};
