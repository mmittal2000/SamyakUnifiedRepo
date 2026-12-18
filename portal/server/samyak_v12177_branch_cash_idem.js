'use strict';
/**
 * v12.1.77 — Branch-cash submit (POST /api/v79/branch-cash/submit-smart) never loses a form and never saves it twice.
 *
 * Why (Cloud Run request log 16-Dec-2026, revision 00737): two submit-smart calls ended 504 after 300 s and no form row
 * was saved. The route saved the form row LAST — after the proof upload (`saveAttachmentDataUrlV760`: boot DDL check
 * + a multi-MB INSERT, no time limit) and, for a Full settlement, one awaited UPDATE per ticked row — and its INSERT
 * error was swallowed (`.catch(() => {})`), so a slow or failed write still answered ok. A retry made a fresh random id.
 *
 * Now:
 *   - the client sends one idempotency key per form fill (`idempotencyKeyV12177`, also accepted as the
 *     `Idempotency-Key` header) and re-uses it when the same form is submitted again after a timeout / error;
 *   - the form id + HK ref are derived from that key, so a retry lands on the same id: if the row is already saved,
 *     the route answers with that saved form (`idempotentReplayV12177: true`) and does nothing else;
 *   - the form row is saved in PostgreSQL FIRST (INSERT … ON CONFLICT DO NOTHING, 20 s limit). If that fails the
 *     route answers 503 `FORM_NOT_SAVED_V12177` before any other work — the user retries with the same key;
 *   - the proof upload runs after the save, limited to 25 s (the outbox reads the proof from the vault by form id).
 * Kill switch: SAMYAK_V12177_BRANCH_CASH_SAVE_FIRST=0 (old order, random ids).
 * The two time limits are read from module.exports at call time (Gate 195 shortens them with fakes).
 */

const crypto = require('crypto');

const SAVE_TIMEOUT_MS_V12177 = 20000;
const PROOF_TIMEOUT_MS_V12177 = 25000;

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }

function saveFirstOnV12177(env = process.env) { return String(env.SAMYAK_V12177_BRANCH_CASH_SAVE_FIRST || '1') !== '0'; }

/** A client key: 8–80 chars of letters, digits, '-' or '_'; anything else is ignored (old clients send none). */
function cleanIdemKeyV12177(v) {
  const s = cleanStr(v);
  return /^[A-Za-z0-9_-]{8,80}$/.test(s) ? s : '';
}

/** The key from the body (preferred) or the Idempotency-Key header. */
function idemKeyFromRequestV12177(req) {
  const b = (req && req.body) || {};
  let h = '';
  try { h = req && typeof req.get === 'function' ? req.get('Idempotency-Key') : ((req && req.headers && req.headers['idempotency-key']) || ''); } catch (_e) { h = ''; }
  return cleanIdemKeyV12177(b.idempotencyKeyV12177) || cleanIdemKeyV12177(h);
}

function prefixForModeV12177(mode) {
  const m = cleanStr(mode).toUpperCase();
  return m === 'EXPENSE' ? 'EXP' : (m === 'PARTIAL' ? 'PSET' : 'CSET');
}

/** Same shapes as the route's random ids: <PREFIX>-dddddd-ddd and HK-yymmdd-dddd, derived from the key. */
function idsForKeyV12177(mode, key, todayYmd) {
  const hex = crypto.createHash('sha256').update(`v12177-branch-cash|${cleanStr(mode).toUpperCase()}|${key}`).digest('hex');
  const a = BigInt(`0x${hex.slice(0, 15)}`) % 1000000000n;
  const b = BigInt(`0x${hex.slice(15, 27)}`) % 9000n;
  const d = a.toString().padStart(9, '0');
  const tag = cleanStr(todayYmd).slice(2, 10).replace(/-/g, '');
  return { formId: `${prefixForModeV12177(mode)}-${d.slice(0, 6)}-${d.slice(6, 9)}`, hkRef: `HK-${tag}-${1000 + Number(b)}` };
}

const SAVED_FORM_SQL_V12177 = `SELECT form_id, LEFT(submitted_date::text, 10) AS submitted_date, form_type, form_type_label, student_or_title, branch, amount_rs, mode,
    submitted_by, settled, settlement_status, settled_by, settled_ref, remarks
  FROM samyak_submitted_forms_v751 WHERE form_id = $1`;

async function savedFormV12177(pool, formId) {
  if (!pool || typeof pool.query !== 'function' || !cleanStr(formId)) return null;
  const r = await pool.query(SAVED_FORM_SQL_V12177, [formId]);
  return (r.rows && r.rows[0]) || null;
}

/** The saved row is this same submission (same branch + amount) — guards against a 1-in-10^9 id collision. */
function sameSubmissionV12177(row, branch, amountRs) {
  if (!row) return false;
  return cleanStr(row.branch).toLowerCase() === cleanStr(branch).toLowerCase() && Math.round(Number(row.amount_rs || 0)) === Math.round(Number(amountRs || 0));
}

/** The answer for a retry whose form is already saved: same shape as a fresh save, nothing re-done. */
function replayPayloadV12177(row, mode) {
  const remarks = cleanStr(row.remarks);
  const hk = (remarks.match(/\[(HK-\d{6}-\d{4})\]/) || cleanStr(row.student_or_title).match(/\[(HK-\d{6}-\d{4})\]/) || [])[1] || '';
  return {
    ok: true,
    formId: cleanStr(row.form_id),
    hkRef: hk,
    settlementMode: cleanStr(mode).toUpperCase(),
    stampedSettledCount: 0,
    stampedFormIds: [],
    idempotentReplayV12177: true,
    message: `Already saved earlier as ${cleanStr(row.form_id)} — not saved again.`,
    submittedForm: {
      formId: cleanStr(row.form_id), submittedDate: cleanStr(row.submitted_date), formType: cleanStr(row.form_type), formTypeLabel: cleanStr(row.form_type_label),
      studentOrTitle: cleanStr(row.student_or_title), branch: cleanStr(row.branch), amountRs: Math.round(Number(row.amount_rs || 0)), mode: cleanStr(row.mode),
      submittedBy: cleanStr(row.submitted_by), settled: Boolean(row.settled), settlementStatus: cleanStr(row.settlement_status), remarks
    }
  };
}

/** Promise with a time limit: resolves to `fallback` (never rejects) when slow or failing. */
function withTimeoutV12177(promise, ms, fallback) {
  let t = null;
  return Promise.race([
    Promise.resolve(promise).catch(() => fallback),
    new Promise((resolve) => { t = setTimeout(() => resolve(fallback), ms); })
  ]).finally(() => { if (t) clearTimeout(t); });
}

/** Save-first INSERT (same columns as the route's own INSERT). Resolves { saved, conflict } or throws (incl. timeout). */
async function saveFormFirstV12177(pool, rec) {
  const q = pool.query(
    `INSERT INTO samyak_submitted_forms_v751 (
       form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
       branch, amount_rs, mode, submitted_by, settled, settlement_status, settled_by, settled_ref, remarks
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
     ON CONFLICT (form_id) DO NOTHING
     RETURNING form_id`,
    [rec.formId, rec.submittedDate, rec.formType, rec.formTypeLabel, '', rec.studentOrTitle, rec.branch, rec.amountRs,
      rec.mode, rec.submittedBy, rec.settled, rec.settlementStatus, rec.settledBy, rec.settledRef, rec.remarks]
  );
  let t = null;
  const timeout = new Promise((_, reject) => { t = setTimeout(() => reject(new Error('SAVE_TIMEOUT_20S')), Number(module.exports.SAVE_TIMEOUT_MS_V12177) || SAVE_TIMEOUT_MS_V12177); });
  try {
    const r = await Promise.race([q, timeout]);
    return { saved: Boolean(r && r.rows && r.rows.length), conflict: !(r && r.rows && r.rows.length) };
  } finally { if (t) clearTimeout(t); }
}

module.exports = {
  SAVE_TIMEOUT_MS_V12177,
  PROOF_TIMEOUT_MS_V12177,
  SAVED_FORM_SQL_V12177,
  saveFirstOnV12177,
  cleanIdemKeyV12177,
  idemKeyFromRequestV12177,
  prefixForModeV12177,
  idsForKeyV12177,
  savedFormV12177,
  sameSubmissionV12177,
  replayPayloadV12177,
  withTimeoutV12177,
  saveFormFirstV12177
};
