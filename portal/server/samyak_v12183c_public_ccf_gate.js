'use strict';
/**
 * v12.1.83c (Gate 205) — public Student CCF / feedback submit without a staff sign-in.
 *
 * The external student page (/ccf, /student-ccf, /ccf-apply → server/ccf_v345.html) posts to
 * POST /api/v1048/ccf/student-submit. Students have no staff cookie, so the v12.1.38 mutation guard answered
 * 401 "Authentication required for Portal mutations (v12.1.38)" and no student could submit.
 *
 * This lets ONLY that exact route through when the caller has no verified staff identity, and only:
 *   - within a per-IP limit (6 submits / 10 min per instance; 429 + Retry-After after that),
 *   - when the body has the page's shape (public gateway flag, Student ID, last 4+ mobile digits, a known stage),
 *   - with every identity field (email / role / View-As / actor headers / session) removed, so the call is always
 *     an anonymous student and never acts as staff. The handler then checks the mobile against the Student ID.
 * Nothing here sets a cookie or reads the database. Every other mutation route stays behind the guard.
 */

const PUBLIC_CCF_SUBMIT_PATH_V12183C = '/api/v1048/ccf/student-submit';
const PUBLIC_CCF_RATE_WINDOW_MS_V12183C = 10 * 60 * 1000;
const PUBLIC_CCF_RATE_CAP_V12183C = 6;
const PUBLIC_CCF_STAGES_V12183C = Object.freeze(['100%_COMPLETION_CCF', 'MID_50_PULSE']);
const PUBLIC_CCF_MAX_ATTACHMENT_CHARS_V12183C = 15 * 1024 * 1024;

const IDENTITY_BODY_KEYS_V12183C = Object.freeze(['email', 'realEmail', 'actorEmail', 'previewEmail', 'viewAs', 'viewAsRole', 'viewAsEmail', 'role', 'staffEmail', 'userEmail']);
const IDENTITY_HEADER_KEYS_V12183C = Object.freeze(['x-samyak-user', 'x-samyak-real-user', 'x-samyak-auth-email', 'x-samyak-user-email', 'x-goog-authenticated-user-email',
  'x-samyak-view-as-role', 'x-samyak-session', 'x-samyak-session-token', 'authorization']);

const rateHitsV12183C = new Map();

function cleanStr(v) { return v == null ? '' : String(v).trim(); }

// Exact route only (Express matching is case-insensitive and allows one trailing slash, so this does too).
function isPublicCcfSubmitPathV12183C(p) {
  return cleanStr(p).replace(/\/$/, '').toLowerCase() === PUBLIC_CCF_SUBMIT_PATH_V12183C;
}

function publicCcfRateCheckV12183C(ip, nowMs) {
  const now = Number.isFinite(nowMs) ? nowMs : Date.now();
  const key = cleanStr(ip) || 'unknown';
  const hits = (rateHitsV12183C.get(key) || []).filter((t) => now - t < PUBLIC_CCF_RATE_WINDOW_MS_V12183C);
  if (hits.length >= PUBLIC_CCF_RATE_CAP_V12183C) {
    rateHitsV12183C.set(key, hits);
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((PUBLIC_CCF_RATE_WINDOW_MS_V12183C - (now - hits[0])) / 1000)) };
  }
  hits.push(now);
  rateHitsV12183C.set(key, hits);
  if (rateHitsV12183C.size > 5000) {
    for (const [k, v] of rateHitsV12183C) { if (!v.length || now - v[v.length - 1] >= PUBLIC_CCF_RATE_WINDOW_MS_V12183C) rateHitsV12183C.delete(k); }
  }
  return { ok: true };
}
function resetPublicCcfRateV12183C() { rateHitsV12183C.clear(); }

// Minimal shape of what ccf_v345.html sends; the handler keeps its own R99 / R100 / R101 checks.
function publicCcfShapeCheckV12183C(body) {
  const b = body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { ok: false, error: 'Invalid submission.' };
  if (b.submittedViaPublicStudentGateway !== true) return { ok: false, error: 'Please submit from the Student CCF page (/ccf).' };
  const eid = cleanStr(b.enrolmentId);
  if (!/^[A-Za-z0-9][A-Za-z0-9._\/-]{2,39}$/.test(eid)) return { ok: false, error: 'Student Enrolment ID is required.' };
  if (cleanStr(b.mobileDigits).replace(/\D/g, '').length < 4) return { ok: false, error: 'Please enter at least the last 4 digits of your registered mobile number.' };
  const stage = cleanStr(b.stage || PUBLIC_CCF_STAGES_V12183C[0]).toUpperCase();
  if (PUBLIC_CCF_STAGES_V12183C.indexOf(stage) === -1) return { ok: false, error: 'Unknown form stage.' };
  for (const k of ['ccfSignedAttachment', 'feePaymentSsAttachment']) {
    if (b[k] != null && (typeof b[k] !== 'string' || b[k].length > PUBLIC_CCF_MAX_ATTACHMENT_CHARS_V12183C)) return { ok: false, error: 'Attachment is not valid or too large.' };
  }
  return { ok: true };
}

// The public call is always an anonymous student: drop anything that could name a staff identity.
function stripStaffIdentityV12183C(req) {
  for (const src of [req.body, req.query]) {
    if (src && typeof src === 'object') for (const k of IDENTITY_BODY_KEYS_V12183C) delete src[k];
  }
  if (req.body && typeof req.body === 'object') delete req.body.sanityDryRun;
  if (req.headers) for (const h of IDENTITY_HEADER_KEYS_V12183C) delete req.headers[h];
  req.samyakVerifiedEmail = '';
  req.samyakActorEmail = '';
  req.samyakPublicCcfStudentV12183C = true;
}

function clientIpV12183C(req) {
  return cleanStr(String((req.headers && req.headers['x-forwarded-for']) || '').split(',')[0] || req.ip || (req.socket && req.socket.remoteAddress)) || 'unknown';
}

/** Middleware step for an anonymous call to the exact public CCF route: 429 / 400, or next() as an anonymous student. */
function handlePublicCcfSubmitV12183C(req, res, next) {
  const gate = publicCcfRateCheckV12183C(clientIpV12183C(req));
  if (!gate.ok) {
    res.set('Retry-After', String(gate.retryAfterSec));
    return res.status(429).json({ ok: false, code: 'CCF_PUBLIC_RATE_LIMIT_V12183C', error: 'Too many submissions. Please wait a few minutes and try again.' });
  }
  const shape = publicCcfShapeCheckV12183C(req.body);
  if (!shape.ok) return res.status(400).json({ ok: false, code: 'CCF_PUBLIC_BAD_REQUEST_V12183C', error: shape.error });
  stripStaffIdentityV12183C(req);
  return next();
}

/** Handler-side: the public submit must carry the mobile registered to the Student ID (same rule as student-lookup). */
function publicCcfMobileMatchesV12183C(stu, mobileDigits) {
  const stuMob = cleanStr(stu && (stu.mobile || stu.phone)).replace(/\D/g, '');
  const mob = cleanStr(mobileDigits).replace(/\D/g, '');
  if (stuMob.length < 4) return true; // no mobile on file: lookup lets the student through too
  return mob.length >= 4 && stuMob.endsWith(mob.slice(-4));
}

module.exports = {
  PUBLIC_CCF_SUBMIT_PATH_V12183C, PUBLIC_CCF_RATE_WINDOW_MS_V12183C, PUBLIC_CCF_RATE_CAP_V12183C, PUBLIC_CCF_STAGES_V12183C,
  isPublicCcfSubmitPathV12183C, publicCcfRateCheckV12183C, resetPublicCcfRateV12183C, publicCcfShapeCheckV12183C,
  stripStaffIdentityV12183C, handlePublicCcfSubmitV12183C, publicCcfMobileMatchesV12183C
};
