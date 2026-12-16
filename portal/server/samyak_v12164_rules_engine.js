'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.64 (Gate 183) — Locked revenue / sales rules, Student Pulse, lead sources
 * ============================================================================
 *  Flag-Never-Hold (entries are never blocked; flags go to samyak_v12163_audit_flags with WHY, WHERE, HOW, Safety Index):
 *   • Discount above 15%          → Shankar + CMD
 *   • Any refund                  → Shankar + CMD
 *   • Same phone + same course    → Monika + CMD
 *   • Backdated entry             → Shankar + Admins
 *   • Branch cash over its limit  → Shankar + CMD (Branch Master cash_limit_inr, default ₹25,000)
 *  Student Pulse: deterministic 0–100 = Feedback 35 + Fee regularity 30 + Attendance / batch 20 + Support friction 15;
 *  badges Star (≥80) · Healthy (60–79) · Watchlist (40–59) · At-Risk (<40). Missing inputs are re-weighted, never guessed.
 *  Lead follow-up SLA (working hours 09:00–19:00 IST, Mon–Sat): untouched by 12:00 IST (overnight leads) or 4 working
 *  hours → 2nd counselor of the same branch; still untouched 2 working hours later → AI follow-up call. Brand-Owned
 *  leads only (Partner / Arpita JV: zero paid features). Actions run only when SAMYAK_V12164_LEAD_SLA=LIVE.
 * ============================================================================
 */

const VER_V12164_RU = 'v12.1.64-rules';
const WINDOW_DAYS_V12164 = 30;

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function rsTxt(n) { return `₹${Math.round(num(n)).toLocaleString('en-IN')}`; }

// ---------------------------------------------------------------------------
// Pure rule functions
// ---------------------------------------------------------------------------
function discountFlagV12164(a) {
  const gross = num(a.gross_booked_fee); const disc = num(a.discount_amount);
  if (gross <= 0 || disc <= 0) return null;
  const pct = Math.round((disc / gross) * 1000) / 10;
  if (pct <= 15) return null;
  return { category: 'DISCOUNT_GT_15', key: `DISCOUNT_GT_15:${a.enrollment_id}`, sourceTable: 'admissions', sourceId: a.enrollment_id, branch: a.branch, amountRs: disc,
    safety: pct > 25 ? 'RED' : 'AMBER', owner: 'SHANKAR+CMD',
    why: `${pct}% discount (${rsTxt(disc)} on ${rsTxt(gross)}) is above the 15% limit.`,
    where: `#students?q=${encodeURIComponent(a.enrollment_id)}`, how: 'Check the approval note; if it was not approved, correct the fee with a Data / Fee Correction form.' };
}

function refundFlagV12164(f) {
  if (num(f.amount_rs) <= 0) return null;
  return { category: 'REFUND', key: `REFUND:${f.form_id}`, sourceTable: 'samyak_submitted_forms_v751', sourceId: f.form_id, branch: f.branch, amountRs: num(f.amount_rs),
    safety: num(f.amount_rs) > 5000 ? 'RED' : 'AMBER', owner: 'SHANKAR+CMD',
    why: `Refund of ${rsTxt(f.amount_rs)} — it is deducted from revenue in the month it is paid (${cleanStr(f.submitted_date).slice(0, 7)}).`,
    where: `#forms?q=${encodeURIComponent(f.form_id)}`, how: 'Confirm the refund proof and the student status (cancelled / dropped).' };
}

/** rows: [{ mobile10, course_name, enrollment_id, branch, total_paid, admission_date }] already grouped as one duplicate set. */
function duplicateFlagV12164(set) {
  if (!set || set.length < 2) return null;
  const ids = set.map((x) => x.enrollment_id).sort();
  const paidAll = set.filter((x) => num(x.total_paid) > 0).length;
  return { category: 'DUPLICATE_STUDENT', key: `DUPLICATE_STUDENT:${ids.join('+')}`, sourceTable: 'admissions', sourceId: ids.join(', '), branch: set[0].branch, amountRs: set.reduce((s, x) => s + num(x.total_paid), 0),
    safety: paidAll >= 2 ? 'RED' : 'AMBER', owner: 'MONIKA+CMD',
    why: `${set.length} enrolments with the same phone (…${cleanStr(set[0].mobile10).slice(-4)}) and course "${cleanStr(set[0].course_name)}"${paidAll >= 2 ? ' — more than one has a payment, so revenue may be counted twice' : ''}.`,
    where: `#students?q=${encodeURIComponent(ids[0])}`, how: 'Keep the correct enrolment; cancel the duplicate and void its receipt (never delete).' };
}

function backdatedFlagV12164(f) {
  const d = cleanStr(f.submitted_date).slice(0, 10); const c = cleanStr(f.created_ymd).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !/^\d{4}-\d{2}-\d{2}$/.test(c) || d >= c) return null;
  const days = Math.round((Date.parse(`${c}T00:00:00Z`) - Date.parse(`${d}T00:00:00Z`)) / 86400000);
  if (days < 2) return null;
  return { category: 'BACKDATED_ENTRY', key: `BACKDATED_ENTRY:${f.form_id}`, sourceTable: 'samyak_submitted_forms_v751', sourceId: f.form_id, branch: f.branch, amountRs: num(f.amount_rs),
    safety: days > 7 ? 'RED' : 'AMBER', owner: 'SHANKAR+ADMINS',
    why: `Entered on ${c} for ${d} (${days} days back). It was accepted; please check it.`,
    where: `#forms?q=${encodeURIComponent(f.form_id)}`, how: 'Confirm the date with the branch; correct it with a correction form if wrong.' };
}

function cashLimitFlagV12164(b, todayYmd) {
  const cash = num(b.cashInHandRs); const limit = num(b.cashLimitRs) || 25000;
  if (cash <= limit) return null;
  return { category: 'CASH_LIMIT', key: `CASH_LIMIT:${b.branch}:${todayYmd}`, sourceTable: 'branches', sourceId: b.branch, branch: b.branch, amountRs: cash,
    safety: cash > 2 * limit ? 'RED' : 'AMBER', owner: 'SHANKAR+CMD',
    why: `Cash in hand ${rsTxt(cash)} is above this branch's limit of ${rsTxt(limit)}.`,
    where: `#branch-cash?branch=${encodeURIComponent(b.branch)}`, how: 'Ask the branch to hand over cash to a custodian or deposit it today.' };
}

/** Pure — Student Pulse 0–100. inputs: { feedbackAvg5|null, overdueDays|null, hasBatch|null, attendancePct|null, openTickets|null } */
function studentPulseV12164(i = {}) {
  const parts = [];
  if (i.feedbackAvg5 != null) parts.push({ k: 'Feedback', w: 35, s: Math.max(0, Math.min(1, (num(i.feedbackAvg5) - 1) / 4)) });
  if (i.overdueDays != null) parts.push({ k: 'Fee regularity', w: 30, s: num(i.overdueDays) <= 0 ? 1 : num(i.overdueDays) <= 7 ? 0.7 : num(i.overdueDays) <= 30 ? 0.4 : 0.1 });
  if (i.attendancePct != null) parts.push({ k: 'Attendance / batch', w: 20, s: Math.max(0, Math.min(1, num(i.attendancePct) / 100)) });
  else if (i.hasBatch != null) parts.push({ k: 'Attendance / batch', w: 20, s: i.hasBatch ? 0.75 : 0.25 });
  if (i.openTickets != null) parts.push({ k: 'Support friction', w: 15, s: num(i.openTickets) === 0 ? 1 : num(i.openTickets) === 1 ? 0.5 : 0 });
  const wSum = parts.reduce((s, p) => s + p.w, 0);
  if (!wSum) return { score: null, badge: 'Not enough data', parts: [] };
  const score = Math.round(parts.reduce((s, p) => s + p.w * p.s, 0) * 100 / wSum);
  const badge = score >= 80 ? 'Star' : score >= 60 ? 'Healthy' : score >= 40 ? 'Watchlist' : 'At-Risk';
  return { score, badge, reweighted: wSum !== 100, parts: parts.map((p) => ({ part: p.k, weight: p.w, points: Math.round(p.w * p.s) })) };
}

/** Pure — legacy lead source → canonical (aliases from samyak_v12164_lead_source_aliases). */
function canonicalLeadSourceV12164(raw, aliasMap) {
  const k = cleanLow(raw).replace(/[^a-z0-9]/g, '');
  if (!k) return 'Unknown';
  const hit = aliasMap && (aliasMap.get ? aliasMap.get(k) : aliasMap[k]);
  return hit || cleanStr(raw);
}

/** Pure — working-hours SLA deadline for a lead created at `createdMs` (09:00–19:00 IST, Mon–Sat). */
function leadSlaDeadlineMsV12164(createdMs) {
  const IST = 19800000; const H = 3600000;
  const startOfIstDay = (ms) => { const d = new Date(ms + IST); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - IST; };
  const isWorkDay = (ms) => new Date(ms + IST).getUTCDay() !== 0;
  let t = createdMs;
  // Move to the next working moment.
  for (let guard = 0; guard < 10; guard++) {
    const day0 = startOfIstDay(t);
    if (!isWorkDay(t)) { // a Sunday lead is treated like an overnight lead: due 12:00 IST on the next working day
      let next = day0 + 24 * H; while (!isWorkDay(next + 12 * H)) next += 24 * H;
      return next + 12 * H;
    }
    if (t < day0 + 9 * H) {
      // Overnight / early lead: due by 12:00 IST the same working day.
      return day0 + 12 * H;
    }
    if (t >= day0 + 19 * H) { t = day0 + 24 * H + 9 * H; if (!isWorkDay(t)) continue; return startOfIstDay(t) + 12 * H; }
    break;
  }
  let left = 4 * H;
  for (let guard = 0; guard < 20 && left > 0; guard++) {
    const day0 = startOfIstDay(t);
    const close = day0 + 19 * H;
    const use = Math.min(left, close - t);
    t += use; left -= use;
    if (left > 0) { t = day0 + 24 * H + 9 * H; while (!isWorkDay(t)) t += 24 * H; }
  }
  return t;
}

// ---------------------------------------------------------------------------
// Sweep (inside any client / pool; inserts are idempotent on flag_key)
// ---------------------------------------------------------------------------
async function collectFlagsV12164(q, opts = {}) {
  const since = opts.sinceYmd || new Date(Date.now() + 19800000 - WINDOW_DAYS_V12164 * 86400000).toISOString().slice(0, 10);
  const flags = [];
  const adm = await q.query(`SELECT a.enrollment_id, COALESCE(NULLIF(b.branch_name, ''), a.branch_code) AS branch, a.gross_booked_fee, a.discount_amount
      FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
     WHERE a.admission_date >= $1::date AND COALESCE(a.gross_booked_fee, 0) > 0 AND COALESCE(a.discount_amount, 0) > 0.15 * a.gross_booked_fee
       AND UPPER(COALESCE(a.status, '')) !~ '(CANCEL|VOID)'`, [since]);
  for (const a of adm.rows) { const f = discountFlagV12164(a); if (f) flags.push(f); }
  const ref = await q.query(`SELECT form_id, branch, amount_rs, submitted_date FROM samyak_submitted_forms_v751
     WHERE (form_type ~* 'refund' OR form_type_label ~* 'refund') AND COALESCE(submitted_date, '') >= $1
       AND COALESCE(UPPER(settlement_status), '') !~ '(VOID|QUARANTIN|DUPLICATE|DELETED)'`, [since]);
  for (const f of ref.rows) { const x = refundFlagV12164(f); if (x) flags.push(x); }
  const dup = await q.query(`WITH a AS (
        SELECT a.enrollment_id, RIGHT(regexp_replace(COALESCE(a.mobile_raw, ''), '\\D', '', 'g'), 10) AS mobile10, LOWER(TRIM(a.course_name)) AS course_key,
               a.course_name, COALESCE(NULLIF(b.branch_name, ''), a.branch_code) AS branch, a.total_paid, a.admission_date
          FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
         WHERE UPPER(COALESCE(a.status, 'ACTIVE')) !~ '(CANCEL|VOID|DROP|REFUND)' AND COALESCE(a.course_name, '') <> ''
           -- only enrolments the portal issued in the window (ID starts with the YYMM it was issued in): bulk imports of
           -- old students re-stamp admission / created dates and would otherwise flood the list
           AND a.enrollment_id ~ '^[0-9]{4}-' AND LEFT(a.enrollment_id, 4) >= TO_CHAR($1::date, 'YYMM')
           AND NOT samyak_is_placeholder_course_v12143b(a.course_name))
      SELECT a.* FROM a JOIN (
        SELECT mobile10, course_key FROM a WHERE mobile10 ~ '^[6-9][0-9]{9}$' AND mobile10 !~ '^([0-9])\\1{9}$'
         GROUP BY 1, 2 HAVING COUNT(*) > 1) d USING (mobile10, course_key)
      ORDER BY mobile10, course_key, enrollment_id`, [since]);
  const sets = new Map();
  for (const r of dup.rows) { const k = `${r.mobile10}|${r.course_key}`; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(r); }
  for (const s of sets.values()) { const x = duplicateFlagV12164(s); if (x) flags.push(x); }
  const bd = await q.query(`SELECT form_id, branch, amount_rs, submitted_date, TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS created_ymd
      FROM samyak_submitted_forms_v751 WHERE created_at >= $1::date AND COALESCE(submitted_date, '') ~ '^\\d{4}-\\d{2}-\\d{2}'
       -- typed in the portal (Sheet-sync imports carry the Sheet's own date and are not backdating)
       AND form_id ~ '^(NEW_-|DUE_-|EXP-|PSET-|CSET-|HKF-)'
       AND COALESCE(UPPER(settlement_status), '') !~ '(VOID|QUARANTIN|DUPLICATE|DELETED)' AND COALESCE(UPPER(sheet_sync_status), '') !~ '(QUARANTIN|DUPLICATE)'
       AND LEFT(submitted_date, 10) < TO_CHAR(created_at AT TIME ZONE 'Asia/Kolkata' - INTERVAL '1 day', 'YYYY-MM-DD')`, [since]);
  for (const f of bd.rows) { const x = backdatedFlagV12164(f); if (x) flags.push(x); }
  if (Array.isArray(opts.branchCash)) {
    const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    for (const b of opts.branchCash) { const x = cashLimitFlagV12164(b, today); if (x) flags.push(x); }
  }
  return flags;
}

async function writeFlagsV12164(q, flags) {
  let inserted = 0;
  for (const f of flags) {
    const r = await q.query(`INSERT INTO samyak_v12163_audit_flags (flag_key, category, source_table, source_id, branch, amount_rs, why, where_link, how, owner_key)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (flag_key) DO NOTHING`,
    [f.key, f.category, f.sourceTable, String(f.sourceId).slice(0, 200), f.branch, f.amountRs, `${{ RED: '🔴', AMBER: '🟡', GREEN: '🟢' }[f.safety] || ''} ${f.why}`.trim(), f.where, f.how, f.owner]);
    inserted += r.rowCount || 0;
  }
  return inserted;
}

/** Branch cash vs Branch Master limits (Brand-Owned + FOCO cash cards). */
async function branchCashWithLimitsV12164(q) {
  const cash = require('./samyak_v12132_cash_ssot_forms_audit_engine');
  const ss = await cash.computeCanonicalCashSsotV12132(q, { forceRefresh: true });
  const lim = await q.query(`SELECT LOWER(COALESCE(NULLIF(canonical_branch, ''), branch_name)) AS k, MAX(cash_limit_inr) AS lim FROM branches GROUP BY 1`).catch(() => ({ rows: [] }));
  const lm = new Map(lim.rows.map((r) => [r.k, num(r.lim)]));
  return (ss.branches || []).map((b) => ({ branch: b.branch || b.name, cashInHandRs: num(b.liveCashInHandRs != null ? b.liveCashInHandRs : b.cashInHandRs), cashLimitRs: lm.get(cleanLow(b.branch || b.name)) || 25000 }));
}

module.exports = {
  VER_V12164_RU,
  discountFlagV12164,
  refundFlagV12164,
  duplicateFlagV12164,
  backdatedFlagV12164,
  cashLimitFlagV12164,
  studentPulseV12164,
  canonicalLeadSourceV12164,
  leadSlaDeadlineMsV12164,
  collectFlagsV12164,
  writeFlagsV12164,
  branchCashWithLimitsV12164
};
