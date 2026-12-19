'use strict';
/**
 * v12.1.82 (Gate 202) — staff ticket bug batch: pure helpers (no I/O).
 *
 *  - TKT-2026-1114  "Certificate issued but branch verification still pending."
 *                   A portal certificate application (samyak_v12148_cert_intake) mirrors into mumbai_certificates_v34
 *                   by cert_uid, but the mirror is one-way. When the certificate is issued from the certificate queue
 *                   itself (e.g. the Brand-Owned auto-issue moves BRANCH_QUEUE / ADMIN_QUEUE → ISSUED), the
 *                   application row keeps BRANCH_VERIFICATION / APPROVED. The application list now reads the live
 *                   status from the linked certificate (read-only — no row is rewritten), and a lifecycle move on an
 *                   application whose certificate is already issued is refused (the mirror would pull it back).
 *  - TKT-2026-1121  "MS Office missing from course category list." MS Office 365 / Basic Computer sit in the course
 *                   master under "Govt Exams & Degrees" (or fall into "Accounts & Tally" because the name says
 *                   "Excel"); Courses & Fees had no field group for them. They now get their own group.
 */

function cleanStr(v) { return String(v == null ? '' : v).trim(); }

// ---------------------------------------------------------------- TKT-2026-1114
/** Application statuses that are still "open" before issue — these follow an issued linked certificate. */
const CERT_OPEN_STATUSES_V12182 = Object.freeze(['APPLIED', 'BRANCH_VERIFICATION', 'APPROVED']);

/** SQL: the live status of an application row aliased `i` (read-only; the stored status is never changed). */
const CERT_LIVE_STATUS_SQL_V12182 = `CASE WHEN i.status IN ('APPLIED', 'BRANCH_VERIFICATION', 'APPROVED') AND EXISTS (SELECT 1 FROM mumbai_certificates_v34 m WHERE m.cert_uid = i.cert_uid AND m.queue_stage = 'ISSUED') THEN 'ISSUED' ELSE i.status END`;

/** Pure twin of CERT_LIVE_STATUS_SQL_V12182: stored application status + linked certificate queue stage → live status. */
function liveCertIntakeStatusV12182(status, v34QueueStage) {
  const st = cleanStr(status).toUpperCase();
  if (CERT_OPEN_STATUSES_V12182.includes(st) && cleanStr(v34QueueStage).toUpperCase() === 'ISSUED') return 'ISSUED';
  return st;
}

/** Pure: may this application still move through its lifecycle? Not once its certificate is issued in the queue. */
function certIssuedInQueueBlocksMoveV12182(status, v34QueueStage) {
  const st = cleanStr(status).toUpperCase();
  return st !== 'ISSUED' && st !== 'DELIVERED' && cleanStr(v34QueueStage).toUpperCase() === 'ISSUED';
}

// ---------------------------------------------------------------- TKT-2026-1121
const BASIC_IT_OFFICE_GROUP_V12182 = 'Basic IT & MS Office';
const BASIC_IT_OFFICE_RE_V12182 = /\b(ms[\s-]*office|microsoft\s*office|office\s*365|mos\s*office|word\s*,?\s*excel|basic\s*computers?|computer\s*basics?|computer\s*fundamentals)\b/i;
// Govt / RKCL programmes and the diplomas that merely include MS Office keep their own group.
const NOT_BASIC_IT_RE_V12182 = /\b(rs-?cit|rscit|rkcl|ccc|nielit|o-?level|govt|government|dca|adca|pgdca|diploma|tally)\b/i;

/** Pure: is this an MS Office / Basic Computer course (own field group in Courses & Fees)? */
function isBasicItOfficeCourseV12182(name) {
  const s = cleanStr(name);
  return Boolean(s) && BASIC_IT_OFFICE_RE_V12182.test(s) && !NOT_BASIC_IT_RE_V12182.test(s);
}

module.exports = {
  CERT_OPEN_STATUSES_V12182,
  CERT_LIVE_STATUS_SQL_V12182,
  liveCertIntakeStatusV12182,
  certIssuedInQueueBlocksMoveV12182,
  BASIC_IT_OFFICE_GROUP_V12182,
  isBasicItOfficeCourseV12182
};
