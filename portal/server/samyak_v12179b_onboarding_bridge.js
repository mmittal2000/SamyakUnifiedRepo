'use strict';
/**
 * SAMYAK ONE PORTAL v12.1.79b — Staff onboarding bridge (P1, CMD 19-Dec-2026)
 *
 * The branch-manager form "Staff & Faculty Onboarding Request" (v735 /api/v735/forms/submit, form type
 * STAFF_ONBOARDING) was saved only in samyak_submitted_forms_v751 and auto-settled like a ₹0 money form. Every HR
 * approval reader (v820 HR Master onboarding queue, v12163 Approvals Hub) reads samyak_staff_onboarding_v710 only, so
 * those requests never reached HR / admins (8 forms since 09-Dec, e.g. Jagatpura's counselor on 18-Dec).
 *
 * This bridge adds ONE pending row (approval_status PENDING_HR_APPROVAL, submitted_channel BRANCH_FORM_V12179B) to
 * samyak_staff_onboarding_v710 for each such form, through the same one-time guard the candidate self-service form
 * uses (insertOnboardingOnceV12143: advisory locks on mobile / e-mail, skipped when a live row already exists).
 * HR / admins then approve or reject it in the normal way. Nothing is approved here, no login is created, no money,
 * fee, receipt or cash table is touched. The onboarding_id is derived from the form id (ONB-F-<form_id>), so a second
 * run never adds a second row.
 */
const VER_V12179B = 'v12.1.79b';
const CHANNEL_V12179B = 'BRANCH_FORM_V12179B';

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

/** Pure: the v710 row for a v751 STAFF_ONBOARDING form (null when it cannot identify a person). */
function onboardingRowFromFormV12179B(form) {
  if (!form) return null;
  const p = (form.payload && typeof form.payload === 'object') ? form.payload
    : ((form.payload_json && typeof form.payload_json === 'object') ? form.payload_json : {});
  const formId = cleanStr(form.formId || form.form_id);
  if (!formId) return null;
  const fullName = cleanStr(p.staffName || p.fullName || p.studentName || form.studentOrTitle || form.student_or_title).replace(/\s+/g, ' ').replace(/^[^A-Za-z\u0900-\u097F]+/, '').split(' · ')[0].trim();
  const email = cleanLow(p.staffEmail || p.email || p.studentEmail).replace(/@googlemail\.com$/, '@gmail.com');
  const mobile10 = String(p.mobile || p.staffMobile || p.phone || '').replace(/\D/g, '').slice(-10);
  const branch = cleanStr(form.branch || p.branch);
  if (!fullName || !branch || (!email.includes('@') && mobile10.length !== 10)) return null;
  const parts = fullName.split(' ');
  const role = cleanStr(p.staffRole || p.role || p.designation || form.remarks) || 'Faculty';
  const notes = [
    `Branch onboarding form ${formId}`,
    cleanStr(form.submittedBy || form.submitted_by) ? `sent by ${cleanStr(form.submittedBy || form.submitted_by)}` : '',
    cleanStr(p.batchSlot) ? `timing: ${cleanStr(p.batchSlot)}` : '',
    cleanStr(p.remarks) && cleanLow(p.remarks) !== cleanLow(role) ? `note: ${cleanStr(p.remarks).slice(0, 200)}` : ''
  ].filter(Boolean).join(' · ');
  return {
    onboardingId: `ONB-F-${formId}`.slice(0, 60),
    email: (email.includes('@') ? email : `${mobile10}@gmail.com`).slice(0, 180),
    alias: fullName.slice(0, 120),
    firstName: (parts[0] || 'Staff').slice(0, 100),
    lastName: parts.slice(1).join(' ').slice(0, 100),
    fullName: fullName.slice(0, 180),
    mobile10: mobile10.length === 10 ? mobile10 : '',
    role: role.slice(0, 80),
    branch: branch.slice(0, 160),
    effectiveDate: cleanStr(form.submittedDate || form.submitted_date).slice(0, 10) || new Date(Date.now() + 19800000).toISOString().slice(0, 10),
    notes
  };
}

const INSERT_SQL_V12179B = `INSERT INTO samyak_staff_onboarding_v710
    (onboarding_id, email, canonical_alias, first_name, last_name, full_name, mobile_e164, role_name, employment_type,
     home_branch, weekly_off, takes_online, monthly_salary_rs, effective_date, slots_json, courses_json, notes,
     approval_status, approved_by, submitted_channel)
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'Full-Time Salaried',$9,'Sunday',false,0,$10,'[]'::jsonb,'[]'::jsonb,$11,
          'PENDING_HR_APPROVAL',NULL,'${CHANNEL_V12179B}')
  ON CONFLICT (onboarding_id) DO NOTHING`;

/**
 * Add the pending HR row for one form. Returns { ok, inserted, alreadySubmitted?, reason? }. Never throws.
 * deps.insertOnce = v820 insertOnboardingOnceV12143 (the same one-time guard as the self-service form).
 */
async function bridgeStaffOnboardingV12179B(pool, form, deps = {}) {
  try {
    if (!pool || typeof pool.query !== 'function') return { ok: false, inserted: false, reason: 'NO_POOL' };
    const row = onboardingRowFromFormV12179B(form);
    if (!row) return { ok: false, inserted: false, reason: 'NO_IDENTITY' };
    const have = await pool.query(`SELECT 1 FROM samyak_staff_onboarding_v710 WHERE onboarding_id = $1`, [row.onboardingId]);
    if (have.rows && have.rows.length) return { ok: true, inserted: false, reason: 'ALREADY_BRIDGED', onboardingId: row.onboardingId };
    const params = [row.onboardingId, row.email, row.alias, row.firstName, row.lastName, row.fullName, row.mobile10, row.role, row.branch, row.effectiveDate, row.notes];
    const insertFn = (db) => db.query(INSERT_SQL_V12179B, params);
    const out = typeof deps.insertOnce === 'function'
      ? await deps.insertOnce(pool, { mobile: row.mobile10, email: row.email }, insertFn)
      : (await insertFn(pool), { inserted: true });
    if (out && out.alreadySubmitted) return { ok: true, inserted: false, alreadySubmitted: true, matchedBy: out.matchedBy, reason: 'LIVE_ROW_EXISTS', onboardingId: row.onboardingId };
    return { ok: true, inserted: true, onboardingId: row.onboardingId };
  } catch (e) {
    return { ok: false, inserted: false, reason: cleanStr(e && e.message).slice(0, 120) };
  }
}

/** One-time catch-up: every STAFF_ONBOARDING form since `sinceYmd` that has no bridged row yet. */
const STRANDED_SQL_V12179B = `SELECT form_id, submitted_date, branch, student_or_title, submitted_by, remarks, payload_json
    FROM samyak_submitted_forms_v751 f
   WHERE f.form_type = 'STAFF_ONBOARDING' AND f.created_at >= $1::date
     AND NOT EXISTS (SELECT 1 FROM samyak_staff_onboarding_v710 o WHERE o.onboarding_id = 'ONB-F-' || f.form_id)
   ORDER BY f.created_at ASC`;

async function backfillStrandedV12179B(pool, deps = {}, sinceYmd = '2026-12-01') {
  const rows = (await pool.query(STRANDED_SQL_V12179B, [sinceYmd])).rows || [];
  const results = [];
  for (const r of rows) results.push(Object.assign({ formId: r.form_id, branch: r.branch }, await bridgeStaffOnboardingV12179B(pool, r, deps)));
  return results;
}

// v12.1.79b: public onboarding link — only these four RPCs may run without a sign-in (via /api/public/v34/onboarding-rpc).
const PUBLIC_ONBOARDING_RPCS_V12179B = Object.freeze([
  'sendPortalOnboardingGmailOtpV85',
  'verifyPortalOnboardingGmailOtpV85',
  'verifyOnboardingGoogleSsoV232',
  'submitPublicPortalOnboardingV84'
]);
function isPublicOnboardingRpcV12179B(fnName) {
  return PUBLIC_ONBOARDING_RPCS_V12179B.indexOf(String(fnName || '')) !== -1;
}

// In-memory per-IP limits (per instance): 40 calls / 10 min overall, 6 OTP sends and 5 submits / 10 min.
const RATE_WINDOW_MS_V12179B = 10 * 60 * 1000;
const RATE_LIMITS_V12179B = { all: 40, sendPortalOnboardingGmailOtpV85: 6, submitPublicPortalOnboardingV84: 5 };
const rateHitsV12179B = new Map();
function publicOnboardingRateCheckV12179B(ip, fnName, nowMs) {
  const now = Number.isFinite(nowMs) ? nowMs : Date.now();
  const key = String(ip || 'unknown');
  const hits = (rateHitsV12179B.get(key) || []).filter((h) => now - h.t < RATE_WINDOW_MS_V12179B);
  const allCount = hits.length;
  const fnCount = hits.filter((h) => h.fn === fnName).length;
  const fnCap = RATE_LIMITS_V12179B[fnName];
  if (allCount >= RATE_LIMITS_V12179B.all || (fnCap && fnCount >= fnCap)) {
    const oldest = hits[0] ? hits[0].t : now;
    rateHitsV12179B.set(key, hits);
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((RATE_WINDOW_MS_V12179B - (now - oldest)) / 1000)) };
  }
  hits.push({ t: now, fn: fnName });
  rateHitsV12179B.set(key, hits);
  if (rateHitsV12179B.size > 5000) {
    for (const [k, v] of rateHitsV12179B) { if (!v.length || now - v[v.length - 1].t >= RATE_WINDOW_MS_V12179B) rateHitsV12179B.delete(k); }
  }
  return { ok: true };
}
// The public submit must carry a real signed email-verification token (ONB710.*): the old test token is refused here.
function publicSubmitHasRealTokenV12179B(fnName, args) {
  if (fnName !== 'submitPublicPortalOnboardingV84') return true;
  const pl = (Array.isArray(args) && args[0] && typeof args[0] === 'object') ? args[0] : {};
  return /^ONB710\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(String(pl.otpSessionToken || '').trim());
}
function resetPublicOnboardingRateV12179B() { rateHitsV12179B.clear(); }

module.exports = {
  VER_V12179B, CHANNEL_V12179B, INSERT_SQL_V12179B, STRANDED_SQL_V12179B,
  onboardingRowFromFormV12179B, bridgeStaffOnboardingV12179B, backfillStrandedV12179B,
  PUBLIC_ONBOARDING_RPCS_V12179B, isPublicOnboardingRpcV12179B, publicOnboardingRateCheckV12179B, resetPublicOnboardingRateV12179B, publicSubmitHasRealTokenV12179B
};
