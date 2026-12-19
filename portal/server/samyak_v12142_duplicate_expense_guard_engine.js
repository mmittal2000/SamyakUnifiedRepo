'use strict';
/**
 * v12.1.42 — Duplicate Expense Submission Guard (TKT-2026-1033)
 *
 * Blocks a second expense with the same branch + amount + expense head + date, across ALL Cloud Run instances
 * (PostgreSQL check), plus an in-process 120 s lock for concurrent double-clicks on the same instance.
 *
 * Covered routes (POST):
 *   - /api/v735/forms/submit             formType CENTER_EXPENSE | EXPENSE   (payload.branch, paidNowRs, expenseCategory, expenseDate)
 *   - /api/v79/branch-cash/submit-smart  settlementMode EXPENSE              (branch, amountRs, methodOrCategory, today IST)
 *
 * Genuine repeat expenses (e.g. two cleaners paid ₹580 the same day): the client re-submits with
 * `confirmDuplicateExpenseV12142: true` (top-level body or payload) after an explicit user confirmation.
 * Fail-open on any PG error (never blocks a submission because of the guard itself).
 * Kill switch: SAMYAK_V12142_DUP_EXPENSE_GUARD=0.
 */

const LOCK_WINDOW_MS_V12142 = 120000;
const LOCKS_V12142 = new Map();

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function normKeyV12142(v) { return cleanStr(v).toLowerCase().replace(/[^a-z0-9]+/g, ''); }
function todayIstV12142() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }
function ymdV12142(v) {
  const s = cleanStr(v);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const d = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (d) return `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}`;
  return '';
}

/** Extracts the expense fingerprint from a request, or null when the request is not an expense submission. */
function extractExpenseFingerprintV12142(path, body) {
  const b = body && typeof body === 'object' ? body : {};
  if (path === '/api/v735/forms/submit') {
    const payload = b.payload && typeof b.payload === 'object' ? b.payload : b;
    const formType = cleanStr(b.formType || payload.formType).toUpperCase();
    if (formType !== 'CENTER_EXPENSE' && formType !== 'EXPENSE') return null;
    if (payload.sanityDryRun || b.sanityDryRun) return null;
    const confirmed = Boolean(b.confirmDuplicateExpenseV12142 || payload.confirmDuplicateExpenseV12142 || payload.allowIntentionalRepeat);
    return {
      confirmed,
      branch: cleanStr(payload.branch),
      amountRs: Math.round(Number(payload.paidNowRs || payload.amountRs || payload.amount || 0)),
      category: cleanStr(payload.expenseCategory || payload.category || payload.expenseHead),
      dates: Array.from(new Set([ymdV12142(payload.expenseDate), todayIstV12142()].filter(Boolean)))
    };
  }
  if (path === '/api/v79/branch-cash/submit-smart') {
    if (cleanStr(b.settlementMode).toUpperCase() !== 'EXPENSE') return null;
    if (b.sanityDryRun) return null;
    return {
      confirmed: Boolean(b.confirmDuplicateExpenseV12142 || b.allowIntentionalRepeat),
      branch: cleanStr(b.branch),
      amountRs: Math.round(Number(b.amountRs || 0)),
      category: cleanStr(b.methodOrCategory),
      dates: [todayIstV12142()]
    };
  }
  return null;
}

function lockKeyV12142(fp) {
  return [normKeyV12142(fp.branch), fp.amountRs, normKeyV12142(fp.category), fp.dates.join(',')].join('|');
}

async function findExistingDuplicateExpensesV12142(pool, fp) {
  if (!pool || typeof pool.query !== 'function') return [];
  const catNorm = normKeyV12142(fp.category);
  const r = await pool.query(
    `SELECT form_id, LEFT(submitted_date::text, 10) AS submitted_ymd, form_type, amount_rs, student_or_title
       FROM samyak_submitted_forms_v751
      WHERE form_type IN ('CENTER_EXPENSE', 'EXPENSE')
        AND LOWER(TRIM(branch)) = LOWER(TRIM($1))
        AND ROUND(COALESCE(amount_rs, 0)) = $2
        AND LEFT(submitted_date::text, 10) = ANY($3::text[])
        AND ($4 = '' OR REGEXP_REPLACE(LOWER(COALESCE(student_or_title, '')), '[^a-z0-9]+', '', 'g') LIKE $4 || '%')
        AND COALESCE(settlement_status, '') !~* '(VOID|CANCEL|REJECT)'
        AND COALESCE(payload_json->>'voided', 'false') <> 'true'
        AND COALESCE(payload_json->>'fromSheetEcho', 'false') <> 'true'
      ORDER BY form_id
      LIMIT 5`,
    [fp.branch, fp.amountRs, fp.dates, catNorm]
  );
  return r.rows || [];
}

function createDuplicateExpenseGuardMiddlewareV12142(getPoolFn) {
  const getPool = typeof getPoolFn === 'function' ? getPoolFn : () => null;
  return async function duplicateExpenseGuardV12142(req, res, next) {
    if (req.method !== 'POST') return next();
    if (req.path !== '/api/v735/forms/submit' && req.path !== '/api/v79/branch-cash/submit-smart') return next();
    if (String(process.env.SAMYAK_V12142_DUP_EXPENSE_GUARD || '1') === '0') return next();
    let fp = null;
    try {
      fp = extractExpenseFingerprintV12142(req.path, req.body);
      if (!fp || fp.confirmed || !fp.branch || !(fp.amountRs > 0)) return next();
      /* v12177-BCS:begin */
      // v12.1.77: a retry of a branch-cash form whose idempotency key already saved a row is not a duplicate — the route
      // answers with that saved form (idempotentReplayV12177) and saves nothing.
      if (req.path === '/api/v79/branch-cash/submit-smart') {
        const bcs = require('./samyak_v12177_branch_cash_idem');
        const key = bcs.saveFirstOnV12177() ? bcs.idemKeyFromRequestV12177(req) : '';
        if (key) {
          const prev = await bcs.savedFormV12177(getPool(), bcs.idsForKeyV12177(req.body && req.body.settlementMode, key, todayIstV12142()).formId).catch(() => null);
          if (prev && bcs.sameSubmissionV12177(prev, fp.branch, fp.amountRs)) return next();
        }
      }
      /* v12177-BCS:end */

      const key = lockKeyV12142(fp);
      const now = Date.now();
      for (const [k, ts] of LOCKS_V12142.entries()) {
        if (now - ts > LOCK_WINDOW_MS_V12142) LOCKS_V12142.delete(k);
      }
      if (LOCKS_V12142.has(key)) {
        return res.status(409).json({
          ok: false, code: 'DUPLICATE_EXPENSE_V12142', existingFormIds: [],
          error: `This ₹${fp.amountRs.toLocaleString('en-IN')} "${fp.category || 'expense'}" for ${fp.branch} was just submitted a moment ago. Please wait for the confirmation instead of submitting again.`
        });
      }

      const existing = await findExistingDuplicateExpensesV12142(getPool(), fp);
      if (existing.length > 0) {
        const ids = existing.map(x => x.form_id);
        return res.status(409).json({
          ok: false, code: 'DUPLICATE_EXPENSE_V12142', existingFormIds: ids,
          error: `Duplicate blocked: a ₹${fp.amountRs.toLocaleString('en-IN')} "${fp.category || 'expense'}" expense for ${fp.branch} on ${existing[0].submitted_ymd} is already saved (${ids.join(', ')}). If this is a genuinely separate expense, confirm to submit it again.`
        });
      }

      LOCKS_V12142.set(key, now);
      res.on('finish', () => {
        // Release the lock early when the downstream save failed, so the user can retry immediately.
        if (res.statusCode >= 400) LOCKS_V12142.delete(key);
      });
      return next();
    } catch (_e) {
      return next();
    }
  };
}

module.exports = {
  createDuplicateExpenseGuardMiddlewareV12142,
  extractExpenseFingerprintV12142,
  findExistingDuplicateExpensesV12142,
  lockKeyV12142,
  _LOCKS_V12142: LOCKS_V12142
};
