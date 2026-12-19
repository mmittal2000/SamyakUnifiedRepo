'use strict';
/**
 * v12.1.48 (Gate 166) — Post-Admission 4-Desk Intelligence & Student Satisfaction Pulse,
 * Brand-Owned Recurring Expenses Matrix, Portal-Native Legacy Forms #4–#9 & Certificate Intake.
 *
 *  Track A  0–100 Student Satisfaction Pulse (PG rollup `samyak_v12148_student_pulse`, refreshed by
 *           `samyak_v12148_refresh_student_pulse()`), 4 persona badges, live COUNT pills, 5-second strip.
 *  Track B  4-desk team quality scores (Feedback / Due / Audit / Counselor) with the Anti-Copy-Paste
 *           note detector and the Date-Pusher detector; CMD / Admins / desk heads see the team,
 *           everyone else sees only their own scorecard.
 *  Track C  Personal coaching card (score ring, tier, diagnosis, top-3 actions).
 *  Track D  Brand-Owned Recurring Expenses Matrix (33 hubs × 7 heads; Accounts / Shankar, Admins, CMD),
 *           portal-native forms #5 GST Receipt, #7 Catalysts Incentive, #8 External Faculty Payment
 *           (#4 / #6 / #9 already live in v7.35) and the Certificate Application Intake.
 *
 * Every rule is enforced here on the server; the client only renders.
 */
const crypto = require('crypto');
const helpersV12182 = require('./samyak_v12182_ticket_bug_helpers'); // v12.1.82 (TKT-2026-1114): live certificate status

const VER_V12148 = 'v12.1.48-DESK-INTEL';

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[,₹\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function compactKey(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function round1(v) { return Math.round(v * 10) / 10; }
function istToday(ms) { return new Date((ms == null ? Date.now() : ms) + 19800000).toISOString().slice(0, 10); }
function istMonth(ms) { return istToday(ms).slice(0, 7); }
function newId(prefix) { return `${prefix}-${istToday().slice(2).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`; }
function deny(res, status, code, error) { return res.status(status).json({ ok: false, code, error }); }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
function normName(v) { return cleanLow(v).replace(/^[a-z]{1,4}\s*-\s*/, '').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim(); }

const PAYROLL_KEY_RE_V12148 = /(salary|ctc|payroll|wage|net_?pay|base_?pay|external_?faculty|faculty_?pay|rate_?per_?session)/i;

// ============================================================================
// TRACK A — Persona model (pure; mirrors the SQL in migrations/v12148/001)
// ============================================================================
const PERSONAS_V12148 = Object.freeze([
  { id: 'STAR', icon: '🌟', label: 'Star / Placement-Ready', color: '#7c3aed', hint: 'Score ≥ 85, 4–5★, low or zero dues → Google Review QR, referral, next-course upsell' },
  { id: 'HEALTHY', icon: '🟢', label: 'Healthy / On-Track', color: '#059669', hint: 'Score 65–84' },
  { id: 'WATCH', icon: '🟡', label: 'Silent / Watchlist', color: '#d97706', hint: 'Score 45–64, 21+ days uncontacted, or 1 missed installment' },
  { id: 'RISK', icon: '🔴', label: 'Dropout / Escalation Risk', color: '#dc2626', hint: 'Score < 45, ≤ 3★, absence noted, negative feedback, or 30+ days overdue with a broken promise' }
]);
const PULSE_FLAGS_V12148 = Object.freeze(['SCORE_BELOW_45', 'LOW_RATING', 'ABSENCE_NOTED', 'NEGATIVE_FEEDBACK', 'OVERDUE_30_BROKEN_PTP',
  'UNCONTACTED_21D', 'BROKEN_PTP', 'MISSED_INSTALLMENT', 'TRAINER_UNASSIGNED', 'AUDIT_FLAG', 'CERT_HOLD', 'NEVER_RATED']);

/** "k=v · k=v" desk-log text → value (mirror of SQL samyak_v12148_kv). */
function parseKvV12148(txt, key) {
  const s = cleanStr(txt);
  const re = new RegExp(`(?:^|· )${key.replace(/[^A-Za-z0-9_]/g, '')}=([^·]*)`);
  const m = s.match(re);
  const v = m ? m[1].trim() : '';
  return v || null;
}
function ratingFromTextV12148(t) { const m = cleanStr(t).match(/([1-5])\s*(?:★|\*|star)/i); return m ? Number(m[1]) : null; }
function isAbsentTextV12148(t) { return /(not attend|absent|nahi aa|nhi aa|not coming|discontinu|left the course|band kar|drop ?out|classes? (chhod|chod))/i.test(cleanStr(t)); }
function isNegativeTextV12148(t) { return /(not satisf|unsatisf|unhappy|complain|refund|worst|very bad|poor (class|faculty|teach)|faculty (change|not good)|not happy|naraz|gussa|escalat)/i.test(cleanStr(t)); }

/**
 * Deterministic 0–100 score from student signals (JS mirror of samyak_v12148_refresh_student_pulse).
 * sig: { rating, contactedWithin21, everContacted, negative, paidPct, overdueDays, brokenPtp, trainerAssigned,
 *        absent, openCorrections, certHold, auditFlag, uncontactedDays }
 */
function scorePulseV12148(sig) {
  const s = sig || {};
  const ratingPts = ({ 5: 30, 4: 24, 3: 14, 2: 6, 1: 0 })[s.rating] ?? 15;
  const fb = clamp(ratingPts + (s.everContacted && s.contactedWithin21 ? 5 : 0) - (s.negative ? 10 : 0), 0, 35);
  const paidPct = clamp(num(s.paidPct), 0, 100);
  const od = Math.max(0, Math.floor(num(s.overdueDays)));
  const broken = Math.max(0, Math.floor(num(s.brokenPtp)));
  const fee = Math.min(30, Math.round(15 * paidPct / 100) + (od === 0 ? 10 : od <= 15 ? 7 : od <= 30 ? 4 : 0) + (broken === 0 ? 5 : broken === 1 ? 2 : 0));
  const att = (s.trainerAssigned ? 6 : 0) + (s.absent ? 0 : 10);
  const issues = Math.max(0, Math.floor(num(s.openCorrections))) + (s.certHold ? 1 : 0) + (s.auditFlag ? 1 : 0);
  const sup = Math.max(0, 15 - 5 * issues);
  const score = fb + fee + att + sup;
  return { score, fb, fee, att, sup, persona: personaForV12148(Object.assign({}, s, { score, overdueDays: od, brokenPtp: broken, paidPct })) };
}
function personaForV12148(s) {
  const score = num(s.score);
  const rating = s.rating == null ? null : Number(s.rating);
  const od = num(s.overdueDays); const broken = num(s.brokenPtp);
  if (score < 45 || (rating != null && rating <= 3) || s.absent || s.negative || (od > 30 && broken >= 1)) return 'RISK';
  if (score < 65 || num(s.uncontactedDays) >= 21 || broken === 1 || (od >= 1 && od <= 30)) return 'WATCH';
  if (score >= 85 && (rating || 0) >= 4 && num(s.paidPct) >= 90) return 'STAR';
  return 'HEALTHY';
}
function personaMetaV12148(id) { return PERSONAS_V12148.find(p => p.id === id) || PERSONAS_V12148[1]; }

/** 5-second Cross-Check strip payload from one pulse row. */
function buildStripV12148(row) {
  if (!row) return null;
  const p = personaMetaV12148(row.persona);
  const lastFb = row.last_fb_at ? {
    rating: row.last_rating == null ? null : Number(row.last_rating),
    quote: cleanStr(row.last_fb_quote).slice(0, 200),
    by: cleanStr(row.last_fb_by),
    desk: cleanStr(row.last_fb_desk),
    at: new Date(row.last_fb_at).toISOString(),
    daysAgo: Number(row.days_uncontacted) || 0
  } : null;
  const reasons = Array.isArray(row.reasons) ? row.reasons : [];
  const issues = [];
  if (row.audit_flag) issues.push({ kind: 'AUDIT_FLAG', label: `Audit: ${row.audit_flag}`, jump: { desk: 'AUDIT' } });
  if (row.cert_hold) issues.push({ kind: 'CERT_HOLD', label: 'Certificate on hold', jump: { certificates: true } });
  if (Number(row.open_issues) > issues.length) issues.push({ kind: 'CORRECTION', label: `${Number(row.open_issues) - issues.length} open correction(s)`, jump: { tab: 'CORRECTIONS' } });
  return {
    enrollmentId: row.enrollment_id,
    name: row.student_name,
    branch: row.branch_name,
    course: row.course_name,
    persona: { id: p.id, icon: p.icon, label: p.label, color: p.color },
    score: Number(row.score),
    breakdown: [
      { key: 'feedback', label: 'Feedback', pts: Number(row.fb_pts), max: 35 },
      { key: 'fee', label: 'Fee regularity', pts: Number(row.fee_pts), max: 30 },
      { key: 'attendance', label: 'Attendance & batch', pts: Number(row.att_pts), max: 20 },
      { key: 'support', label: 'Support / friction', pts: Number(row.sup_pts), max: 15 }
    ],
    lastFeedback: lastFb,
    neverCalled: !lastFb,
    fee: {
      netFeeRs: num(row.net_fee_rs), paidRs: num(row.paid_rs), balanceRs: num(row.balance_rs), paidPct: num(row.paid_pct),
      overdueDays: Number(row.overdue_days) || 0, nextDueDate: row.next_due_date ? String(row.next_due_date).slice(0, 10) : null,
      nextPtpDate: row.next_ptp_date ? String(row.next_ptp_date).slice(0, 10) : null, brokenPtp: Number(row.broken_ptp) || 0, ptpTotal: Number(row.ptp_total) || 0
    },
    batch: {
      trainer: cleanStr(row.faculty_name), trainerAssigned: Boolean(row.trainer_assigned),
      attendancePct: row.attendance_pct == null ? null : num(row.attendance_pct),
      attendanceSource: row.attendance_pct == null ? 'NO_ATTENDANCE_FEED' : 'ATTENDANCE_LOG',
      absentFlag: Boolean(row.absent_flag)
    },
    issues,
    reasons,
    computedAt: row.computed_at ? new Date(row.computed_at).toISOString() : null
  };
}

// ============================================================================
// TRACK B — Note quality (Anti-Copy-Paste) + Date-Pusher detectors (pure)
// ============================================================================
const GENERIC_NOTES_V12148 = new Set(['ok', 'okay', 'k', 'good', 'fine', 'all good', 'done', 'nice', 'satisfied', 'theek hai', 'thik hai', 'sahi hai',
  'good feedback', 'feedback good', 'feedback is good', 'no issue', 'no issues', 'normal', 'na', 'nil', 'yes', 'no', 'called', 'call done', 'verified', 'verified ok', 'all ok']);
const STRUCTURE_RES_V12148 = [
  /(trainer|faculty|teacher|sir|mam|ma'am|madam)/i,
  /(pace|speed|syllabus|topic|module|\d{1,3}\s*%|complete)/i,
  /(doubt|query|question|clear|samajh)/i,
  /(next|follow|will |kal |tomorrow|action|call back|callback|visit|pay on|promise)/i,
  /(attend|class|batch|regular|practical|lab)/i
];
function normNoteV12148(t) { return cleanLow(t).replace(/[^a-z0-9ऀ-ॿ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
/**
 * notes: [{ staff, eid, text }]. Returns per-note verdicts + summary.
 * short  < 15 chars · generic = stock phrase · duplicate = same normalized text used for > 30 % of a caller's
 * students (min 3 notes) or for ≥ 3 different students · structured = ≥ 2 of trainer / pace / doubts / next-action / class cues.
 */
function noteQualityV12148(notes) {
  const list = (Array.isArray(notes) ? notes : []).map(n => ({ staff: cleanStr(n.staff), eid: cleanStr(n.eid), text: cleanStr(n.text), at: n.at || null }));
  const byText = new Map(); // norm → Set(eid)
  const byStaffText = new Map(); // staff|norm → Set(eid)
  const byStaff = new Map(); // staff → Set(eid)
  for (const n of list) {
    const k = normNoteV12148(n.text);
    if (!k) continue;
    if (!byText.has(k)) byText.set(k, new Set());
    byText.get(k).add(n.eid);
    const sk = `${n.staff}|${k}`;
    if (!byStaffText.has(sk)) byStaffText.set(sk, new Set());
    byStaffText.get(sk).add(n.eid);
    if (!byStaff.has(n.staff)) byStaff.set(n.staff, new Set());
    byStaff.get(n.staff).add(n.eid);
  }
  let short = 0, generic = 0, duplicate = 0, structured = 0, good = 0;
  const verdicts = list.map(n => {
    const k = normNoteV12148(n.text);
    const isShort = n.text.length < 15;
    const isGeneric = !k || GENERIC_NOTES_V12148.has(k);
    const staffStudents = (byStaff.get(n.staff) || new Set()).size;
    const sameByStaff = (byStaffText.get(`${n.staff}|${k}`) || new Set()).size;
    const sameAll = (byText.get(k) || new Set()).size;
    const isDuplicate = Boolean(k) && !isGeneric && ((staffStudents >= 3 && sameByStaff / staffStudents > 0.3 && sameByStaff >= 2) || sameAll >= 3);
    const cues = STRUCTURE_RES_V12148.filter(re => re.test(n.text)).length;
    const isStructured = cues >= 2 && !isShort;
    if (isShort) short++;
    if (isGeneric) generic++;
    if (isDuplicate) duplicate++;
    if (isStructured) structured++;
    const ok = !isShort && !isGeneric && !isDuplicate;
    if (ok) good++;
    const flags = [isShort && 'SHORT', isGeneric && 'GENERIC', isDuplicate && 'DUPLICATE'].filter(Boolean);
    return Object.assign({}, n, { flags, structured: isStructured, ok });
  });
  const total = list.length;
  return {
    total, short, generic, duplicate, structured, good,
    goodPct: total ? round1(100 * good / total) : null,
    structuredPct: total ? round1(100 * structured / total) : null,
    flagged: verdicts.filter(v => v.flags.length)
  };
}

/**
 * Date-Pusher: the same staff member logged ≥ 3 distinct promise dates for one student and ₹0 was
 * collected since the first promise. ptps: [{ staff, eid, ptpDate, setOn }], receipts: [{ eid, date, amount }].
 */
function detectDatePushersV12148(ptps, receipts) {
  const recv = new Map();
  for (const r of Array.isArray(receipts) ? receipts : []) {
    if (!(num(r.amount) > 0)) continue;
    const k = cleanStr(r.eid);
    if (!recv.has(k)) recv.set(k, []);
    recv.get(k).push(String(r.date).slice(0, 10));
  }
  const groups = new Map();
  for (const p of Array.isArray(ptps) ? ptps : []) {
    if (!p || !p.ptpDate) continue;
    const k = `${cleanStr(p.staff)}|${cleanStr(p.eid)}`;
    if (!groups.has(k)) groups.set(k, { staff: cleanStr(p.staff), eid: cleanStr(p.eid), dates: new Set(), firstSetOn: null });
    const g = groups.get(k);
    g.dates.add(String(p.ptpDate).slice(0, 10));
    const so = String(p.setOn || p.ptpDate).slice(0, 10);
    if (!g.firstSetOn || so < g.firstSetOn) g.firstSetOn = so;
  }
  const out = [];
  for (const g of groups.values()) {
    if (g.dates.size < 3) continue;
    const collected = (recv.get(g.eid) || []).filter(d => d >= g.firstSetOn).length;
    if (collected > 0) continue;
    out.push({ staff: g.staff, eid: g.eid, pushes: g.dates.size, dates: Array.from(g.dates).sort(), firstSetOn: g.firstSetOn, collectedRs: 0 });
  }
  return out.sort((a, b) => b.pushes - a.pushes);
}

/** PTP kept / broken evaluation for one promise (pure). */
function evaluatePtpV12148(ptp, receipts, today) {
  const set = String(ptp.setOn || '').slice(0, 10);
  const due = String(ptp.ptpDate || '').slice(0, 10);
  const graceEnd = new Date(Date.parse(due + 'T00:00:00Z') + 3 * 86400000).toISOString().slice(0, 10);
  const kept = (receipts || []).some(r => cleanStr(r.eid) === cleanStr(ptp.eid) && num(r.amount) > 0 && String(r.date).slice(0, 10) >= set && String(r.date).slice(0, 10) <= graceEnd);
  if (kept) return 'KEPT';
  return graceEnd < (today || istToday()) ? 'BROKEN' : 'OPEN';
}

// ============================================================================
// TRACK B — Desk scores (pure). Each returns { score 0–100, parts[{key,label,pts,max,value}] }.
// ============================================================================
function part(key, label, pts, max, value) { return { key, label, pts: Math.round(clamp(pts, 0, max)), max, value }; }
function total(parts) { return clamp(parts.reduce((a, p) => a + p.pts, 0), 0, 100); }
function ratio(a, b) { return b > 0 ? a / b : 0; }

function feedbackDeskScoreV12148(m) {
  const x = m || {};
  const parts = [
    part('volume', 'Call volume vs target', 25 * Math.min(1, ratio(num(x.calls), num(x.targetCalls))), 25, `${num(x.calls)} / ${num(x.targetCalls)}`),
    part('coverage', 'Active student coverage (30 d)', 25 * Math.min(1, ratio(num(x.uniqueStudents), num(x.coverageTarget))), 25, `${num(x.uniqueStudents)} / ${num(x.coverageTarget)}`),
    part('quality', 'Note quality (anti copy-paste)', x.notes > 0 ? 30 * (0.8 * num(x.goodPct) / 100 + 0.2 * num(x.structuredPct) / 100) : 15, 30, x.notes > 0 ? `${num(x.goodPct)}% clean · ${num(x.structuredPct)}% structured` : 'no notes'),
    part('earlySave', 'Early-save impact (≤ 3★ / at-risk resolved)', num(x.atRisk) > 0 ? 20 * ratio(num(x.saved), num(x.atRisk)) : 14, 20, num(x.atRisk) > 0 ? `${num(x.saved)} / ${num(x.atRisk)}` : 'no at-risk calls yet')
  ];
  return { score: total(parts), parts };
}
function dueDeskScoreV12148(m) {
  const x = m || {};
  const resolved = num(x.ptpKept) + num(x.ptpBroken);
  const parts = [
    part('calls', 'Daily calls vs target', 20 * Math.min(1, ratio(num(x.calls), num(x.targetCalls))), 20, `${num(x.calls)} / ${num(x.targetCalls)}`),
    part('connect', 'Connect %', 20 * ratio(num(x.connected), num(x.calls)), 20, x.calls ? `${Math.round(100 * ratio(num(x.connected), num(x.calls)))}%` : 'no calls'),
    part('ptpKept', 'Promise-to-Pay kept %', resolved > 0 ? 30 * ratio(num(x.ptpKept), resolved) : 15, 30, resolved > 0 ? `${num(x.ptpKept)} / ${resolved}` : 'no promises due yet'),
    part('recovery', 'Recovery yield (₹)', (num(x.recoveredRs) + num(x.openBalanceRs)) > 0 ? 20 * ratio(num(x.recoveredRs), num(x.recoveredRs) + num(x.openBalanceRs)) : 10, 20, `₹${Math.round(num(x.recoveredRs)).toLocaleString('en-IN')}`),
    part('ageing', 'Ageing (30+ d overdue share)', num(x.worked) > 0 ? 10 * (1 - ratio(num(x.aged30), num(x.worked))) : 5, 10, num(x.worked) > 0 ? `${num(x.aged30)} of ${num(x.worked)} still 30+ d` : 'no worked students')
  ];
  return { score: total(parts), parts, datePushers: num(x.datePushers) };
}
function auditDeskScoreV12148(m) {
  const x = m || {};
  const h = x.medianSlaHours == null ? null : num(x.medianSlaHours);
  const slaPts = h == null ? 15 : (h <= 24 ? 30 : h >= 96 ? 0 : 30 * (96 - h) / 72);
  const anomalyRate = ratio(num(x.anomalies), num(x.audits));
  let anomalyPts;
  if (!num(x.audits)) anomalyPts = 12;
  else if (anomalyRate >= 0.03 && anomalyRate <= 0.4) anomalyPts = 25;
  else if (anomalyRate < 0.03) anomalyPts = num(x.audits) >= 20 ? 10 : 18; // zero anomalies on many audits = possible rubber stamp
  else anomalyPts = 18;
  const parts = [
    part('sla', 'SLA turnaround (median hours)', slaPts, 30, h == null ? 'no audits' : `${round1(h)} h`),
    part('backlog', 'Backlog cleared (> 48 h unaudited)', num(x.newAdmissions) > 0 ? 25 * (1 - ratio(num(x.backlog48), num(x.newAdmissions))) : 20, 25, `${num(x.backlog48)} waiting > 48 h of ${num(x.newAdmissions)}`),
    part('anomalies', 'Real anomalies caught', anomalyPts, 25, `${num(x.anomalies)} of ${num(x.audits)} (${Math.round(anomalyRate * 100)}%)`),
    part('rubberStamp', 'Rubber-stamp rate (low is good)', num(x.audits) > 0 ? 20 * (1 - ratio(num(x.rubberStamps), num(x.audits))) : 10, 20, num(x.audits) > 0 ? `${Math.round(100 * ratio(num(x.rubberStamps), num(x.audits)))}%` : 'no audits')
  ];
  return { score: total(parts), parts };
}
function counselorDeskScoreV12148(m) {
  const x = m || {};
  const parts = [
    part('onboarding', 'Batch / trainer onboarding', num(x.students) > 0 ? 25 * ratio(num(x.trainerAssigned), num(x.students)) : 12, 25, `${num(x.trainerAssigned)} / ${num(x.students)}`),
    part('retention', '30 / 60-day retention', num(x.cohort60) > 0 ? 25 * ratio(num(x.retained60), num(x.cohort60)) : 15, 25, num(x.cohort60) > 0 ? `${num(x.retained60)} / ${num(x.cohort60)} (60 d)` : 'no 60-day cohort'),
    part('satisfaction', 'Average student pulse', num(x.students) > 0 ? 25 * num(x.avgPulse) / 100 : 12, 25, num(x.students) > 0 ? `${Math.round(num(x.avgPulse))}/100` : '—'),
    part('feeRegularity', 'Fee regularity', num(x.students) > 0 ? 15 * ratio(num(x.feeRegular), num(x.students)) : 8, 15, `${num(x.feeRegular)} / ${num(x.students)}`),
    part('certReady', 'Certificate readiness', num(x.certEligible) > 0 ? 10 * ratio(num(x.certReady), num(x.certEligible)) : 7, 10, num(x.certEligible) > 0 ? `${num(x.certReady)} / ${num(x.certEligible)}` : 'none due yet')
  ];
  return { score: total(parts), parts };
}
function tierForScoreV12148(score) {
  const s = num(score);
  if (s >= 85) return { id: 'CHAMPION', label: 'Champion', icon: '🏆' };
  if (s >= 70) return { id: 'STRONG', label: 'Strong', icon: '💪' };
  if (s >= 50) return { id: 'BUILDING', label: 'Building', icon: '🧱' };
  return { id: 'NEEDS_FOCUS', label: 'Needs Focus', icon: '🎯' };
}

// ============================================================================
// TRACK C — Personal coaching card (pure)
// ============================================================================
const DIAGNOSIS_V12148 = {
  volume: 'Your call count is below the daily target — more students are waiting to hear from you.',
  coverage: 'Many active students have not been contacted in 30 days. Spread calls across more students.',
  quality: 'Several notes are very short, generic ("ok", "good") or copied. Write what the student said about the trainer, pace, doubts and next step.',
  earlySave: 'Students who gave ≤ 3★ or sounded unhappy still need a follow-up that fixes the problem.',
  calls: 'Your due-call count is below the daily target.',
  connect: 'Many calls are not connecting. Try different time slots and WhatsApp before calling.',
  ptpKept: 'Too many payment promises were not kept. Confirm an exact amount and date, and call one day before.',
  recovery: 'Collections from the students you call are low compared with their pending balance.',
  ageing: 'Several students you work with are still 30+ days overdue.',
  sla: 'New admissions wait too long before the first audit. Aim for under 24 hours.',
  backlog: 'Admissions older than 48 hours are still unaudited.',
  anomalies: 'Very few anomalies were raised for the number of audits — check proofs, names and amounts carefully.',
  rubberStamp: 'Many audits are marked "Verified OK" with a short or copied note. Write what you checked.',
  onboarding: 'Some of your students still have no trainer / batch assigned.',
  retention: 'Students from the last 60 days are dropping or showing absence.',
  satisfaction: 'The average satisfaction pulse of your students is low.',
  feeRegularity: 'Several of your students have missed installments or broken promises.',
  certReady: 'Students who finished the course are not yet certificate-ready (dues or holds).'
};
const ACTIONS_V12148 = {
  FEEDBACK: [
    { key: 'coverage', label: 'Call silent students (never called / 21+ days)', flag: 'UNCONTACTED_21D', alt: 'NEVER_RATED' },
    { key: 'earlySave', label: 'Re-call ≤ 3★ and unhappy students', flag: 'LOW_RATING', alt: 'NEGATIVE_FEEDBACK' },
    { key: 'quality', label: 'Rewrite your short / copied notes', spotCheck: true },
    { key: 'volume', label: 'Start today\'s call list (Watchlist first)', persona: 'WATCH' }
  ],
  DUE: [
    { key: 'ptpKept', label: 'Call students whose promise date passed', flag: 'BROKEN_PTP' },
    { key: 'ageing', label: 'Work 30+ day overdue students', flag: 'OVERDUE_30_BROKEN_PTP', alt: 'MISSED_INSTALLMENT' },
    { key: 'recovery', label: 'Close missed installments this week', flag: 'MISSED_INSTALLMENT' },
    { key: 'calls', label: 'Start today\'s due list', persona: 'WATCH' }
  ],
  AUDIT: [
    { key: 'backlog', label: 'Audit admissions waiting > 24 h', backlog: true },
    { key: 'anomalies', label: 'Close audit flags older than 24 h', flag: 'AUDIT_FLAG' },
    { key: 'rubberStamp', label: 'Re-check your "Verified OK" short notes', spotCheck: true },
    { key: 'sla', label: 'Pick the oldest unaudited admission', backlog: true }
  ],
  COUNSELOR: [
    { key: 'onboarding', label: 'Assign trainer / batch to unassigned students', flag: 'TRAINER_UNASSIGNED' },
    { key: 'retention', label: 'Call students marked absent', flag: 'ABSENCE_NOTED' },
    { key: 'satisfaction', label: 'Talk to your Watchlist students', persona: 'WATCH' },
    { key: 'feeRegularity', label: 'Follow up broken promises', flag: 'BROKEN_PTP' }
  ]
};
/** scorecard: { desk, score, parts } ; counts: { [flag|persona|'spotCheck'|'backlog']: n } */
function coachCardV12148(desk, scorecard, counts) {
  const d = cleanStr(desk).toUpperCase();
  const sc = scorecard || { score: 0, parts: [] };
  const tier = tierForScoreV12148(sc.score);
  const parts = (sc.parts || []).slice().sort((a, b) => (a.pts / a.max) - (b.pts / b.max));
  const weakest = parts[0] || null;
  const c = counts || {};
  const diagnosis = weakest
    ? `${DIAGNOSIS_V12148[weakest.key] || 'Keep going.'} (${weakest.label}: ${weakest.pts}/${weakest.max})`
    : 'No desk activity in the last 30 days yet — your card fills in after your first logged calls.';
  const order = new Map(parts.map((p, i) => [p.key, i]));
  const pool = (ACTIONS_V12148[d] || []).slice().sort((a, b) => (order.has(a.key) ? order.get(a.key) : 99) - (order.has(b.key) ? order.get(b.key) : 99));
  const actions = [];
  for (const a of pool) {
    if (actions.length >= 3) break;
    let n = 0; let target = null;
    if (a.flag) { n = num(c[a.flag]); target = { flag: a.flag }; if (!n && a.alt) { n = num(c[a.alt]); target = { flag: a.alt }; } }
    else if (a.persona) { n = num(c[a.persona]); target = { persona: a.persona }; }
    else if (a.spotCheck) { n = num(c.spotCheck); target = { spotCheck: true }; }
    else if (a.backlog) { n = num(c.backlog); target = { backlog: true }; }
    actions.push({ key: a.key, label: `${a.label}${n ? ` (${n})` : ''}`, count: n, target });
  }
  if (!weakest) return { desk: d, score: null, target: 85, gapToTarget: null, tier: { id: 'NOT_STARTED', label: 'Not started', icon: '⏳' }, diagnosis, actions };
  return { desk: d, score: sc.score, target: 85, gapToTarget: Math.max(0, 85 - num(sc.score)), tier, diagnosis, actions };
}

// ============================================================================
// TRACK D — Recurring expenses matrix + forms + certificate intake (pure)
// ============================================================================
const EXPENSE_CATEGORIES_V12148 = Object.freeze([
  { id: 'RENT', label: 'Rent', v12128Label: 'Rent', re: /rent/i },
  { id: 'ELECTRICITY', label: 'Electricity', v12128Label: 'Electricity Bill', re: /electric/i },
  { id: 'INTERNET', label: 'Internet', v12128Label: 'Internet / Broadband', re: /(internet|broadband|wifi)/i },
  { id: 'SOFTWARE', label: 'Software / Subscriptions', v12128Label: 'Software / Subscriptions', re: /(software|subscription|saas)/i },
  { id: 'HOUSEKEEPING', label: 'Housekeeping', v12128Label: 'Housekeeping', re: /housekeep/i },
  { id: 'SECURITY', label: 'Security', v12128Label: 'Security', re: /(security|guard)/i },
  { id: 'MAINTENANCE', label: 'Maintenance', v12128Label: 'Maintenance', re: /(maint|repair)/i }
]);
function expenseCategoryIdV12148(label) {
  const hit = EXPENSE_CATEGORIES_V12148.find(c => c.re.test(cleanStr(label)));
  return hit ? hit.id : null;
}
/** Cell status: PAID / OVERDUE / PENDING / NOT_SET. */
function matrixStatusV12148(cell, today) {
  if (!cell) return 'NOT_SET';
  const agreed = num(cell.agreedRs); const paid = num(cell.paidRs);
  if (/^paid$/i.test(cleanStr(cell.status)) || (agreed > 0 && paid >= agreed)) return 'PAID';
  if (!(agreed > 0) && !cell.dueDate) return 'NOT_SET';
  if (cell.dueDate && String(cell.dueDate).slice(0, 10) < (today || istToday())) return 'OVERDUE';
  return 'PENDING';
}
/** Month-over-month variance on actual spend: alert when |Δ| > 20 % and ≥ ₹500. */
function expenseVarianceV12148(curRs, prevRs) {
  const c = num(curRs); const p = num(prevRs);
  if (!(c > 0) || !(p > 0)) return { pct: null, deltaRs: null, alert: false };
  const delta = c - p; const pct = round1(100 * delta / p);
  return { pct, deltaRs: Math.round(delta), alert: Math.abs(pct) > 20 && Math.abs(delta) >= 500 };
}
function dataUrlBytesV12148(dataUrl) {
  const s = cleanStr(dataUrl); const i = s.indexOf(',');
  if (!s.startsWith('data:') || i < 0) return 0;
  return Math.floor((s.length - i - 1) * 3 / 4);
}
function validateProofV12148(dataUrl, { required } = {}) {
  const s = cleanStr(dataUrl);
  if (!s) return required ? { ok: false, code: 'PROOF_REQUIRED_V12148', error: 'Attach the bill / invoice / screenshot.' } : { ok: true, none: true };
  if (!/^data:(image\/(png|jpe?g|webp)|application\/pdf);base64,/i.test(s)) return { ok: false, code: 'PROOF_TYPE_V12148', error: 'Attach a PNG / JPG / WEBP image or a PDF.' };
  const bytes = dataUrlBytesV12148(s);
  if (bytes < 8 * 1024) return { ok: false, code: 'PROOF_TOO_SMALL_V12148', error: 'Proof is smaller than 8 KB — attach a clear, full image.' };
  if (bytes > 6 * 1024 * 1024) return { ok: false, code: 'PROOF_TOO_LARGE_V12148', error: 'Proof is larger than 6 MB.' };
  return { ok: true, bytes };
}

const LEGACY_FORMS_V12148 = Object.freeze([
  { no: 4, key: 'EXPENSES', legacyName: 'Expenses Form', portalFormId: 'CENTER_EXPENSE', native: 'V735' },
  { no: 5, key: 'GST_RECEIPTS', legacyName: 'GST Receipts Form', portalFormId: 'GST_RECEIPT_REQUEST', native: 'V12148' },
  { no: 6, key: 'BRANCH_TRANSFER', legacyName: 'Student Branch Transfer Form', portalFormId: 'BRANCH_BATCH_TRANSFER', native: 'V735' },
  { no: 7, key: 'CATALYSTS_INCENTIVE', legacyName: 'Catalysts Incentive Form', portalFormId: 'CATALYSTS_INCENTIVE', native: 'V12148' },
  { no: 8, key: 'EXTERNAL_FACULTY', legacyName: 'External Faculty Payment Form', portalFormId: 'EXTERNAL_FACULTY_PAYMENT', native: 'V12148' },
  { no: 9, key: 'CORRECTION', legacyName: 'Correction Reporting Form', portalFormId: 'DATA_FEE_CORRECTION', native: 'V735' },
  { no: 10, key: 'CERTIFICATE', legacyName: 'Samyak Certificate Form', portalFormId: 'CERTIFICATE_APPLICATION', native: 'V12148' }
]);
const GSTIN_RE_V12148 = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const EID_RE_V12148 = /^[A-Za-z0-9][A-Za-z0-9\-/]{3,40}$/;

function validateGstReceiptV12148(b) {
  const x = b || {};
  const eid = cleanStr(x.enrolmentId);
  if (!EID_RE_V12148.test(eid)) return { ok: false, code: 'ENROLMENT_REQUIRED_V12148', error: 'Enter a valid Enrollment ID.' };
  const billingName = cleanStr(x.billingName);
  if (billingName.length < 3) return { ok: false, code: 'BILLING_NAME_REQUIRED_V12148', error: 'Enter the billing name for the GST invoice.' };
  const gstin = cleanStr(x.gstin).toUpperCase();
  if (gstin && !GSTIN_RE_V12148.test(gstin)) return { ok: false, code: 'GSTIN_INVALID_V12148', error: 'GSTIN must be 15 characters (e.g. 08ABCDE1234F1Z5).' };
  const amount = Math.round(num(x.amountRs) * 100) / 100;
  if (!(amount > 0)) return { ok: false, code: 'AMOUNT_REQUIRED_V12148', error: 'Enter the receipt amount.' };
  const invoiceFor = cleanStr(x.invoiceFor) || 'Course Fee';
  if (!['Course Fee', 'Exam / Certification Fee', 'Books / Study Kit', 'Registration Fee'].includes(invoiceFor)) return { ok: false, code: 'INVOICE_FOR_INVALID_V12148', error: 'Choose what the invoice is for.' };
  const email = cleanStr(x.email);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, code: 'EMAIL_INVALID_V12148', error: 'Enter a valid email or leave it blank.' };
  return { ok: true, value: { enrolmentId: eid, billingName, gstin, amountRs: amount, invoiceFor, email, remarks: cleanStr(x.remarks).slice(0, 500) } };
}
function validateExternalFacultyV12148(b) {
  const x = b || {};
  const facultyName = cleanStr(x.facultyName);
  if (facultyName.length < 3) return { ok: false, code: 'FACULTY_REQUIRED_V12148', error: 'Enter the faculty name.' };
  const course = cleanStr(x.courseOrBatch);
  if (course.length < 2) return { ok: false, code: 'COURSE_REQUIRED_V12148', error: 'Enter the course / batch.' };
  const sessions = Math.floor(num(x.sessions));
  const rate = Math.round(num(x.ratePerSessionRs) * 100) / 100;
  if (!(sessions > 0 && sessions <= 200)) return { ok: false, code: 'SESSIONS_INVALID_V12148', error: 'Sessions must be 1–200.' };
  if (!(rate > 0 && rate <= 50000)) return { ok: false, code: 'RATE_INVALID_V12148', error: 'Enter a rate per session (₹1–₹50,000).' };
  const amount = Math.round(num(x.amountRs) * 100) / 100;
  if (Math.abs(amount - sessions * rate) > 1) return { ok: false, code: 'AMOUNT_MISMATCH_V12148', error: `Amount must equal sessions × rate (₹${(sessions * rate).toLocaleString('en-IN')}).` };
  const from = cleanStr(x.periodFrom); const to = cleanStr(x.periodTo);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from) return { ok: false, code: 'PERIOD_INVALID_V12148', error: 'Enter a valid period (from ≤ to).' };
  const payeeMode = cleanStr(x.payeeMode) || 'Bank Transfer';
  if (!['Bank Transfer', 'UPI', 'Cash (HQ approved)'].includes(payeeMode)) return { ok: false, code: 'PAYEE_MODE_INVALID_V12148', error: 'Choose Bank Transfer, UPI or Cash (HQ approved).' };
  return { ok: true, value: { facultyName, courseOrBatch: course, sessions, ratePerSessionRs: rate, amountRs: amount, periodFrom: from, periodTo: to, payeeMode, remarks: cleanStr(x.remarks).slice(0, 500) } };
}
function validateCatalystsV12148(b) {
  const x = b || {};
  const month = cleanStr(x.incentiveMonth);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return { ok: false, code: 'MONTH_INVALID_V12148', error: 'Choose the incentive month (YYYY-MM).' };
  const totalRs = Math.round(num(x.totalIncentiveRs) * 100) / 100;
  if (!(totalRs >= 0 && totalRs <= 1000000)) return { ok: false, code: 'TOTAL_INVALID_V12148', error: 'Enter the total incentive (₹0–₹10,00,000).' };
  const texts = ['facultyEarnedDeductionText', 'facultyProposedText', 'studentReferenceText', 'specialMarketingText', 'engagementPartyText'];
  const value = { incentiveMonth: month, totalIncentiveRs: totalRs };
  for (const k of texts) value[k] = cleanStr(x[k]).slice(0, 2000);
  if (!texts.some(k => value[k].length >= 3)) return { ok: false, code: 'DETAILS_REQUIRED_V12148', error: 'Fill at least one incentive detail.' };
  return { ok: true, value };
}
const CERT_STATUSES_V12148 = Object.freeze(['APPLIED', 'BRANCH_VERIFICATION', 'ON_HOLD', 'REJECTED', 'APPROVED', 'ISSUED', 'DELIVERED']);
const CERT_TRANSITIONS_V12148 = Object.freeze({
  APPLIED: ['BRANCH_VERIFICATION', 'ON_HOLD', 'REJECTED'],
  BRANCH_VERIFICATION: ['APPROVED', 'ON_HOLD', 'REJECTED'],
  ON_HOLD: ['BRANCH_VERIFICATION', 'REJECTED'],
  APPROVED: ['ISSUED', 'ON_HOLD'],
  ISSUED: ['DELIVERED'],
  REJECTED: [], DELIVERED: []
});
/** Who may move a certificate application: branch side only to BRANCH_VERIFICATION; HQ certificate team everything else. */
function certTransitionAllowedV12148(from, to, roles) {
  const f = cleanStr(from).toUpperCase(); const t = cleanStr(to).toUpperCase();
  if (!(CERT_TRANSITIONS_V12148[f] || []).includes(t)) return { ok: false, http: 409, code: 'CERT_TRANSITION_INVALID_V12148', error: `${f} → ${t} is not allowed.` };
  const r = roles || {};
  if (r.isCertHq) return { ok: true };
  if (t === 'BRANCH_VERIFICATION' && r.branchOk) return { ok: true };
  return { ok: false, http: 403, code: 'CERT_TRANSITION_403_V12148', error: 'Only the HQ certificate team can approve, hold, reject or issue.' };
}
function certQueueForStatusV12148(status) {
  return ({ APPLIED: 'APPLIED', BRANCH_VERIFICATION: 'BRANCH_QUEUE', ON_HOLD: 'HOLD', REJECTED: 'REJECTED', APPROVED: 'ADMIN_QUEUE', ISSUED: 'ISSUED', DELIVERED: 'ISSUED' })[cleanStr(status).toUpperCase()] || 'APPLIED';
}
function validateCertIntakeV12148(b) {
  const x = b || {};
  const eid = cleanStr(x.enrolmentId);
  if (!EID_RE_V12148.test(eid)) return { ok: false, code: 'ENROLMENT_REQUIRED_V12148', error: 'Enter a valid Enrollment ID.' };
  const start = cleanStr(x.startDate); const end = cleanStr(x.endDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) return { ok: false, code: 'DATES_REQUIRED_V12148', error: 'Enter course start and completion dates.' };
  if (end < start) return { ok: false, code: 'DATES_ORDER_V12148', error: 'Completion date must be on or after the start date.' };
  if (end > istToday()) return { ok: false, code: 'COMPLETION_IN_FUTURE_V12148', error: 'Completion date cannot be in the future.' };
  const rating = Math.floor(num(x.experienceRating));
  if (!(rating >= 1 && rating <= 5)) return { ok: false, code: 'RATING_REQUIRED_V12148', error: 'Choose the student\'s course feedback (1–5★).' };
  const email = cleanStr(x.studentEmail);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, code: 'EMAIL_INVALID_V12148', error: 'Enter a valid email or leave it blank.' };
  return { ok: true, value: { enrolmentId: eid, startDate: start, endDate: end, experienceRating: rating, studentEmail: email, faculty: cleanStr(x.faculty).slice(0, 160), remarks: cleanStr(x.remarks).slice(0, 500) } };
}

/** Recursively removes salary / CTC / payroll keys (Monika & Priyanka responses). */
function stripPayrollV12148(obj) {
  if (Array.isArray(obj)) return obj.map(stripPayrollV12148);
  if (!obj || typeof obj !== 'object' || obj instanceof Date) return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) { if (!PAYROLL_KEY_RE_V12148.test(k)) out[k] = stripPayrollV12148(v); }
  return out;
}

// ============================================================================
// Viewer / roles (fail-closed; v12.1.44 resolver — verified cookie identity + v7.00 view-as)
// ============================================================================
function envList(name) { return cleanStr(process.env[name]).split(/[,;\s]+/).map(cleanLow).filter(e => e.includes('@')); }
function rolesV12148(viewer) {
  if (!viewer) return null;
  const v = viewer;
  const deskHeads = envList('SAMYAK_V12148_DESK_HEAD_EMAILS');
  const isAdmin = Boolean(v.isCmd || v.isSubAdmin);
  const isDeskHead = deskHeads.includes(cleanLow(v.email));
  const isMonikaOrPriyanka = ['MONIKA', 'PRIYANKA'].includes(v.named);
  const isPartnerLogin = Boolean(v.isPartner && !isAdmin);
  const isFranchiseOnly = Boolean(v.isFranchiseTeam && !isAdmin && !v.isAccounts && !v.isAudit);
  return {
    email: v.email,
    realEmail: v.realEmail,
    named: v.named,
    isCmd: Boolean(v.isCmd),
    isAdmin,
    isPartnerLogin,
    isFranchiseOnly,
    isMonikaOrPriyanka,
    allowed: Array.isArray(v.allowedBranches) ? v.allowedBranches : [],
    canSeeTeam: Boolean(isAdmin || isDeskHead),
    canExpenses: Boolean(!isPartnerLogin && (v.isCmd || v.isSubAdmin || v.isAccounts || v.named === 'SHANKAR')),
    canEditExpenseBaseline: Boolean(!isPartnerLogin && (v.isCmd || v.isSubAdmin || v.named === 'SHANKAR')),
    canCertHq: Boolean(!isPartnerLogin && (v.isCmd || v.isSubAdmin || v.named === 'MONIKA')),
    canExternalFaculty: Boolean(!isPartnerLogin && !isFranchiseOnly && !isMonikaOrPriyanka),
    canCatalysts: Boolean(!isPartnerLogin && !isFranchiseOnly),
    canRefreshPulse: isAdmin,
    canCloseLegacy: Boolean(v.isCmd && cleanLow(v.realEmail) === cleanLow(v.email)),
    allBranches: Boolean(isAdmin || v.isAccounts || v.isAudit)
  };
}
function branchVisibleV12148(roles, branch, ownershipGroup) {
  if (!roles) return false;
  if (roles.allBranches) return true;
  if (roles.isFranchiseOnly) return false;
  if (roles.isPartnerLogin && /brand\s*owned/i.test(cleanStr(ownershipGroup))) return false;
  const list = roles.allowed || [];
  if (!list.length) return !roles.isPartnerLogin;
  const k = compactKey(branch);
  return list.some(b => compactKey(b) === k || compactKey(b) === 'all');
}

// ============================================================================
// Data loaders
// ============================================================================
const CACHE_V12148 = { desk: null, deskAt: 0, cutoverCols: null };
async function loadDeskDatasetV12148(pool, { force } = {}) {
  if (!force && CACHE_V12148.desk && Date.now() - CACHE_V12148.deskAt < 5 * 60 * 1000) return CACHE_V12148.desk;
  const [logs, receipts, pulseAgg, audit, activeN] = await Promise.all([
    pool.query(`/*q:v12148-desk-logs*/ SELECT dept, staff_name, enrolment_id, branch, new_value, created_at
                  FROM samyak_student_dept_log_v800 WHERE created_at >= NOW() - INTERVAL '40 days' ORDER BY created_at`),
    pool.query(`/*q:v12148-desk-receipts*/ SELECT enrollment_id, receipt_date, amount FROM fee_receipts
                 WHERE receipt_date >= (NOW() - INTERVAL '75 days')::date AND amount > 0 AND COALESCE(audit_status, '') <> 'REJECTED'`),
    pool.query(`/*q:v12148-desk-pulse*/ SELECT enrollment_id, branch_name, counselor_name, persona, score, trainer_assigned, absent_flag,
                       overdue_days, broken_ptp, balance_rs, cert_hold, admission_date, last_rating, negative_flag, reasons
                  FROM samyak_v12148_student_pulse`),
    pool.query(`/*q:v12148-desk-audit*/ SELECT a.enrollment_id, a.created_at,
                       (SELECT MIN(l.created_at) FROM samyak_student_dept_log_v800 l WHERE l.dept = 'AUDIT' AND l.enrolment_id = a.enrollment_id) AS first_audit_at
                  FROM admissions a JOIN v_samyak_active_cohort_v12140 c ON c.enrollment_id = a.enrollment_id
                 WHERE a.created_at >= NOW() - INTERVAL '30 days'`),
    pool.query(`/*q:v12148-desk-active*/ SELECT COUNT(*)::int AS n FROM samyak_v12148_student_pulse`)
  ]);
  const ds = { logs: logs.rows, receipts: receipts.rows, pulse: pulseAgg.rows, admissions30: audit.rows, activeN: activeN.rows[0] ? activeN.rows[0].n : 0, at: Date.now() };
  CACHE_V12148.desk = ds; CACHE_V12148.deskAt = Date.now();
  return ds;
}

function noteTextForDept(dept, nv) {
  const d = cleanStr(dept).toUpperCase();
  if (d === 'FEEDBACK') return [parseKvV12148(nv, 'overallFb'), parseKvV12148(nv, 'classStatus'), parseKvV12148(nv, 'comments')].filter(Boolean).join(' · ');
  if (d === 'DUE') return parseKvV12148(nv, 'dueComments') || '';
  if (d === 'AUDIT') return parseKvV12148(nv, 'importantNotes') || parseKvV12148(nv, 'note') || '';
  return parseKvV12148(nv, 'comments') || '';
}
function workingDaysV12148(fromIso, toIso) {
  let n = 0; let t = Date.parse(fromIso + 'T00:00:00Z'); const end = Date.parse(toIso + 'T00:00:00Z');
  while (t <= end) { if (new Date(t).getUTCDay() !== 0) n++; t += 86400000; }
  return Math.max(1, n);
}
const NOT_CONNECTED_RE_V12148 = /(not picked|not pick|np\b|n\.p|switch(ed)? off|not reachable|unreachable|busy|no answer|nahi utha|nhi utha|call cut|ringing|not respond|no response)/i;

/** Builds every desk's per-staff + team scorecards from the cached dataset (pure over `ds`). */
function computeDeskBoardV12148(ds, opts) {
  const o = opts || {};
  const today = o.today || istToday();
  const since30 = new Date(Date.parse(today + 'T00:00:00Z') - 29 * 86400000).toISOString().slice(0, 10);
  const targetFb = Math.max(1, num(o.feedbackTarget || process.env.SAMYAK_V12148_FEEDBACK_DAILY_TARGET || 25));
  const targetDue = Math.max(1, num(o.dueTarget || process.env.SAMYAK_V12148_DUE_DAILY_TARGET || 40));
  const logs = (ds.logs || []).map(l => ({ dept: cleanStr(l.dept).toUpperCase(), staff: cleanStr(l.staff_name), eid: cleanStr(l.enrolment_id), branch: cleanStr(l.branch), nv: cleanStr(l.new_value), day: istToday(new Date(l.created_at).getTime()), at: new Date(l.created_at).getTime() }));
  const in30 = logs.filter(l => l.day >= since30 && l.staff);
  const pulseByEid = new Map((ds.pulse || []).map(p => [cleanStr(p.enrollment_id), p]));
  const receipts = (ds.receipts || []).map(r => ({ eid: cleanStr(r.enrollment_id), date: String(r.receipt_date instanceof Date ? r.receipt_date.toISOString() : r.receipt_date).slice(0, 10), amount: num(r.amount) }));
  const board = { FEEDBACK: [], DUE: [], AUDIT: [], COUNSELOR: [] };
  const flaggedNotes = { FEEDBACK: [], DUE: [], AUDIT: [], COUNSELOR: [] };

  // ---------- Feedback desk ----------
  {
    const fb = in30.filter(l => l.dept === 'FEEDBACK');
    const staffList = Array.from(new Set(fb.map(l => l.staff)));
    const firstDay = fb.length ? fb[0].day : today;
    const wd = workingDaysV12148(firstDay < since30 ? since30 : firstDay, today);
    const notes = fb.map(l => ({ staff: l.staff, eid: l.eid, text: noteTextForDept('FEEDBACK', l.nv), at: l.at }));
    const q = noteQualityV12148(notes);
    flaggedNotes.FEEDBACK = q.flagged;
    const coverageTarget = Math.max(1, Math.round((ds.activeN || 0) / Math.max(1, staffList.length)));
    for (const s of staffList) {
      const mine = fb.filter(l => l.staff === s);
      const qs = noteQualityV12148(notes.filter(n => n.staff === s).map(n => n));
      const eids = new Set(mine.map(l => l.eid));
      let atRisk = 0, saved = 0;
      for (const e of eids) {
        const p = pulseByEid.get(e);
        const ratings = mine.filter(l => l.eid === e).map(l => ratingFromTextV12148(parseKvV12148(l.nv, 'overallFb'))).filter(x => x != null);
        if (ratings.length && Math.min(...ratings) <= 3) { atRisk++; if (ratings[ratings.length - 1] >= 4 || (p && p.persona !== 'RISK')) saved++; }
      }
      const sc = feedbackDeskScoreV12148({ calls: mine.length, targetCalls: targetFb * wd, uniqueStudents: eids.size, coverageTarget, notes: qs.total, goodPct: qs.goodPct || 0, structuredPct: qs.structuredPct || 0, atRisk, saved });
      board.FEEDBACK.push(Object.assign({ staff: s, calls: mine.length, students: eids.size, notesFlagged: qs.flagged.length }, sc));
    }
  }

  // ---------- Due desk ----------
  const ptpRows = [];
  for (const l of logs.filter(x => x.dept === 'DUE' || x.dept === 'COUNSELOR')) {
    const fu = parseKvV12148(l.nv, 'followUpDate');
    const conf = parseKvV12148(l.nv, 'expertConf') || parseKvV12148(l.nv, 'counselorConf') || '';
    if (!fu || !/^\d{4}-\d{2}-\d{2}/.test(fu) || /^(paid|cancel)/i.test(conf)) continue;
    const d = fu.slice(0, 10);
    if (d < l.day) continue;
    ptpRows.push({ staff: l.staff, eid: l.eid, ptpDate: d, setOn: l.day, dept: l.dept });
  }
  const datePushers = detectDatePushersV12148(ptpRows, receipts);
  {
    const due = in30.filter(l => l.dept === 'DUE');
    const staffList = Array.from(new Set(due.map(l => l.staff)));
    const firstDay = due.length ? due[0].day : today;
    const wd = workingDaysV12148(firstDay < since30 ? since30 : firstDay, today);
    const notes = due.map(l => ({ staff: l.staff, eid: l.eid, text: noteTextForDept('DUE', l.nv), at: l.at }));
    flaggedNotes.DUE = noteQualityV12148(notes).flagged;
    for (const s of staffList) {
      const mine = due.filter(l => l.staff === s);
      const connected = mine.filter(l => { const t = noteTextForDept('DUE', l.nv); return t && !NOT_CONNECTED_RE_V12148.test(t); }).length;
      const myPtps = ptpRows.filter(p => p.staff === s && p.setOn >= since30);
      const seen = new Set(); let kept = 0, broken = 0;
      for (const p of myPtps) {
        const k = `${p.eid}|${p.ptpDate}`; if (seen.has(k)) continue; seen.add(k);
        const r = evaluatePtpV12148(p, receipts, today);
        if (r === 'KEPT') kept++; else if (r === 'BROKEN') broken++;
      }
      const eids = new Set(mine.map(l => l.eid));
      let recovered = 0, openBal = 0, aged30 = 0;
      for (const e of eids) {
        const firstCall = mine.filter(l => l.eid === e)[0].day;
        const lim = new Date(Date.parse(firstCall + 'T00:00:00Z') + 30 * 86400000).toISOString().slice(0, 10);
        recovered += receipts.filter(r => r.eid === e && r.date >= firstCall && r.date <= lim).reduce((a, r) => a + r.amount, 0);
        const p = pulseByEid.get(e);
        if (p) { openBal += num(p.balance_rs); if (num(p.overdue_days) > 30) aged30++; }
      }
      const pushers = datePushers.filter(d => d.staff === s).length;
      const sc = dueDeskScoreV12148({ calls: mine.length, targetCalls: targetDue * wd, connected, ptpKept: kept, ptpBroken: broken, recoveredRs: recovered, openBalanceRs: openBal, worked: eids.size, aged30, datePushers: pushers });
      board.DUE.push(Object.assign({ staff: s, calls: mine.length, students: eids.size, ptpKept: kept, ptpBroken: broken, recoveredRs: Math.round(recovered), datePushers: pushers }, sc));
    }
  }

  // ---------- Audit desk ----------
  {
    const au = in30.filter(l => l.dept === 'AUDIT');
    const staffList = Array.from(new Set(au.map(l => l.staff)));
    const notes = au.map(l => ({ staff: l.staff, eid: l.eid, text: noteTextForDept('AUDIT', l.nv), at: l.at }));
    const q = noteQualityV12148(notes);
    flaggedNotes.AUDIT = q.flagged;
    const flaggedKey = new Set(q.flagged.map(f => `${f.staff}|${f.eid}|${f.at}`));
    const nowMs = Date.parse(today + 'T23:59:59Z');
    const adm = (ds.admissions30 || []).map(a => ({ eid: cleanStr(a.enrollment_id), created: new Date(a.created_at).getTime(), first: a.first_audit_at ? new Date(a.first_audit_at).getTime() : null }));
    const backlog48 = adm.filter(a => !a.first && nowMs - a.created > 48 * 3600000).length;
    for (const s of staffList) {
      const mine = au.filter(l => l.staff === s);
      const anomalies = mine.filter(l => /(issue found|escalat|sendback|mismatch|missing|wrong|fake|duplicate|tamper)/i.test(l.nv)).length;
      const rubber = mine.filter(l => /auditStatus=(verified ok|verified)\b/i.test(l.nv) && flaggedKey.has(`${l.staff}|${l.eid}|${l.at}`)).length;
      const hours = [];
      const firstByEid = new Map();
      for (const l of mine) if (!firstByEid.has(l.eid)) firstByEid.set(l.eid, l.at);
      for (const a of adm) { const t = firstByEid.get(a.eid); if (t && t >= a.created) hours.push((t - a.created) / 3600000); }
      hours.sort((x, y) => x - y);
      const median = hours.length ? hours[Math.floor(hours.length / 2)] : null;
      const sc = auditDeskScoreV12148({ medianSlaHours: median, backlog48, newAdmissions: adm.length, audits: mine.length, anomalies, rubberStamps: rubber });
      board.AUDIT.push(Object.assign({ staff: s, audits: mine.length, anomalies, rubberStamps: rubber, medianSlaHours: median == null ? null : round1(median), backlog48 }, sc));
    }
    board.AUDIT_BACKLOG = { backlog48, newAdmissions: adm.length, backlog24: adm.filter(a => !a.first && nowMs - a.created > 24 * 3600000).length };
  }

  // ---------- Counselor / branch desk (by admissions.counselor_name) ----------
  {
    const by = new Map();
    for (const p of ds.pulse || []) {
      const c = cleanStr(p.counselor_name);
      if (!c) continue;
      if (!by.has(c)) by.set(c, []);
      by.get(c).push(p);
    }
    const d60 = new Date(Date.parse(today + 'T00:00:00Z') - 60 * 86400000).toISOString().slice(0, 10);
    for (const [c, rows] of by) {
      if (rows.length < 3) continue;
      const cohort60 = rows.filter(r => r.admission_date && String(r.admission_date instanceof Date ? r.admission_date.toISOString() : r.admission_date).slice(0, 10) >= d60);
      const retained60 = cohort60.filter(r => !r.absent_flag && r.persona !== 'RISK').length;
      const avg = rows.reduce((a, r) => a + num(r.score), 0) / rows.length;
      const feeRegular = rows.filter(r => num(r.overdue_days) === 0 && num(r.broken_ptp) === 0).length;
      const certEligible = rows.filter(r => r.cert_hold || num(r.balance_rs) === 0).length;
      const certReady = rows.filter(r => !r.cert_hold && num(r.balance_rs) === 0).length;
      const sc = counselorDeskScoreV12148({ students: rows.length, trainerAssigned: rows.filter(r => r.trainer_assigned).length, cohort60: cohort60.length, retained60, avgPulse: avg, feeRegular, certEligible, certReady });
      board.COUNSELOR.push(Object.assign({ staff: c, students: rows.length, branches: Array.from(new Set(rows.map(r => r.branch_name))).slice(0, 4) }, sc));
    }
    flaggedNotes.COUNSELOR = noteQualityV12148(in30.filter(l => l.dept === 'COUNSELOR').map(l => ({ staff: l.staff, eid: l.eid, text: noteTextForDept('COUNSELOR', l.nv), at: l.at }))).flagged;
  }

  const team = {};
  for (const d of ['FEEDBACK', 'DUE', 'AUDIT', 'COUNSELOR']) {
    board[d].sort((a, b) => b.score - a.score);
    const rows = board[d];
    team[d] = { staff: rows.length, avgScore: rows.length ? Math.round(rows.reduce((a, r) => a + r.score, 0) / rows.length) : null };
  }
  return { board, team, flaggedNotes, datePushers, ptpRows, window: { from: since30, to: today }, targets: { feedbackPerDay: targetFb, duePerDay: targetDue } };
}

/** Does a desk staff label belong to the viewer? Full name / prefix-stripped equality, or single-token first name. */
function staffMatchesViewerV12148(staffLabel, aliases) {
  const s = normName(staffLabel);
  if (!s) return false;
  const set = new Set((aliases || []).map(normName).filter(Boolean));
  if (set.has(s)) return true;
  if (!s.includes(' ')) { for (const a of set) if (a.split(' ')[0] === s && s.length >= 4) return true; }
  return false;
}
async function viewerAliasesV12148(pool, email) {
  const out = [];
  try {
    const r = await pool.query(`/*q:v12148-staff-name*/ SELECT full_name FROM staff_users WHERE lower(email) = $1 AND COALESCE(is_active, TRUE) LIMIT 3`, [cleanLow(email)]);
    for (const row of r.rows) if (row.full_name) out.push(row.full_name);
  } catch (_e) { /* fail-closed: no aliases → no own scorecard */ }
  return out;
}

// ============================================================================
// Routes
// ============================================================================
function mountV12148DeskIntelRoutes(app, deps) {
  const getPool = deps.getPool || (() => null);
  const v12144 = deps.v12144 || require('./samyak_v12144_mega_release_engine');
  const vdeps = { samyakV700: deps.samyakV700 };
  if (deps.namedEmails) vdeps.namedEmails = deps.namedEmails;
  const wrap = fn => async (req, res) => {
    try { await fn(req, res); } catch (e) {
      try { console.error('[v12148]', req.method, req.path, e && e.code ? e.code : 'ERR'); } catch (_e) { /* ignore */ }
      if (!res.headersSent) res.status(e && e.http ? e.http : 500).json({ ok: false, code: (e && e.code && /^[A-Z0-9_]+$/.test(e.code)) ? e.code : 'V12148_ERROR', error: e && e.http ? e.message : 'Request failed.' });
    }
  };
  const ctxOf = (req, res) => {
    const viewer = v12144.resolveViewerV12144(req, vdeps);
    if (!viewer) { deny(res, 401, 'AUTH_REQUIRED_V12148', 'Sign in required.'); return null; }
    const pool = getPool();
    if (!hasPool(pool)) { deny(res, 503, 'DB_UNAVAILABLE_V12148', 'Database unavailable.'); return null; }
    const roles = rolesV12148(viewer);
    const send = (body) => res.json(roles.isMonikaOrPriyanka ? stripPayrollV12148(body) : body);
    return { viewer, roles, pool, send };
  };
  const pulseReady = async (pool) => {
    const r = await pool.query(`/*q:v12148-ready*/ SELECT to_regclass('public.samyak_v12148_student_pulse') IS NOT NULL AS ok`);
    return Boolean(r.rows[0] && r.rows[0].ok);
  };
  const notProvisioned = res => deny(res, 503, 'DESK_INTEL_NOT_PROVISIONED_V12148', 'Apply migration v12148/001 first.');
  /** SQL scope for pulse rows. Returns { where, params } or null when the viewer has no student scope. */
  const pulseScope = (roles, startIdx) => {
    if (roles.allBranches) return { where: 'TRUE', params: [] };
    if (roles.isFranchiseOnly) return null;
    const list = (roles.allowed || []).map(cleanLow).filter(Boolean);
    if (!list.length) return roles.isPartnerLogin ? null : { where: 'TRUE', params: [] };
    if (list.includes('all')) return roles.isPartnerLogin ? { where: `ownership_group <> 'Brand Owned'`, params: [] } : { where: 'TRUE', params: [] };
    const brandGuard = roles.isPartnerLogin ? ` AND ownership_group <> 'Brand Owned'` : '';
    return { where: `lower(branch_name) = ANY($${startIdx}::text[])${brandGuard}`, params: [list] };
  };

  app.get('/api/v12148/me', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const r = ctx.roles;
    ctx.send({
      ok: true, version: VER_V12148,
      roles: { canSeeTeam: r.canSeeTeam, canExpenses: r.canExpenses, canCertHq: r.canCertHq, isPartner: r.isPartnerLogin, canExternalFaculty: r.canExternalFaculty, canCatalysts: r.canCatalysts, canCloseLegacy: r.canCloseLegacy, canRefreshPulse: r.canRefreshPulse },
      tabs: [
        r.isFranchiseOnly ? null : { id: 'PULSE', label: '💗 Student Pulse' },
        r.isPartnerLogin || r.isFranchiseOnly ? null : { id: 'MY_DESK', label: '🎯 My Desk Coach' },
        r.canSeeTeam ? { id: 'TEAM', label: '🏅 4-Desk Team Quality' } : null,
        r.canExpenses ? { id: 'EXPENSES', label: '🏢 Hub Expenses Matrix' } : null,
        { id: 'FORMS', label: '🧾 Forms #4–#9 & Certificate Intake' }
      ].filter(Boolean),
      personas: PERSONAS_V12148
    });
  }));

  // ---------------- Track A: Student Pulse ----------------
  app.get('/api/v12148/pulse/student/:id', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'STUDENT_PULSE_FRANCHISE_ISOLATION_V12148', 'Franchise team does not see retail students.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const id = cleanStr(req.params.id).slice(0, 64);
    const r = await ctx.pool.query(`/*q:v12148-pulse-one*/ SELECT * FROM samyak_v12148_student_pulse WHERE enrollment_id = $1`, [id]);
    const row = r.rows[0];
    if (!row) return ctx.send({ ok: true, found: false, enrollmentId: id, note: 'Not in the active cohort (cancelled, archived or not yet synced).' });
    if (!branchVisibleV12148(ctx.roles, row.branch_name, row.ownership_group)) return deny(res, 403, 'STUDENT_PULSE_BRANCH_403_V12148', 'This student belongs to another branch.');
    ctx.send({ ok: true, found: true, strip: buildStripV12148(row) });
  }));

  app.get('/api/v12148/pulse/batch', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'STUDENT_PULSE_FRANCHISE_ISOLATION_V12148', 'Franchise team does not see retail students.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const ids = cleanStr(req.query.ids).split(',').map(cleanStr).filter(x => EID_RE_V12148.test(x)).slice(0, 60);
    if (!ids.length) return ctx.send({ ok: true, items: {} });
    const r = await ctx.pool.query(`/*q:v12148-pulse-batch*/ SELECT enrollment_id, branch_name, ownership_group, persona, score FROM samyak_v12148_student_pulse WHERE enrollment_id = ANY($1::text[])`, [ids]);
    const items = {};
    for (const row of r.rows) {
      if (!branchVisibleV12148(ctx.roles, row.branch_name, row.ownership_group)) continue;
      const p = personaMetaV12148(row.persona);
      items[row.enrollment_id] = { persona: p.id, icon: p.icon, label: p.label, color: p.color, score: Number(row.score) };
    }
    ctx.send({ ok: true, items });
  }));

  app.get('/api/v12148/pulse/pills', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'STUDENT_PULSE_FRANCHISE_ISOLATION_V12148', 'Franchise team does not see retail students.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const sc = pulseScope(ctx.roles, 1);
    if (!sc) return deny(res, 403, 'STUDENT_PULSE_SCOPE_403_V12148', 'No branch access.');
    const params = sc.params.slice();
    let extra = '';
    const branch = cleanStr(req.query.branch);
    if (branch && branch !== 'ALL') {
      if (!branchVisibleV12148(ctx.roles, branch, '')) return deny(res, 403, 'STUDENT_PULSE_BRANCH_403_V12148', 'Own branch only.');
      params.push(cleanLow(branch)); extra = ` AND lower(branch_name) = $${params.length}`;
    }
    const t0 = Date.now();
    const r = await ctx.pool.query(`/*q:v12148-pulse-pills*/ SELECT COUNT(*)::int AS all_n,
        COUNT(*) FILTER (WHERE persona = 'STAR')::int AS star, COUNT(*) FILTER (WHERE persona = 'HEALTHY')::int AS healthy,
        COUNT(*) FILTER (WHERE persona = 'WATCH')::int AS watch, COUNT(*) FILTER (WHERE persona = 'RISK')::int AS risk,
        COUNT(*) FILTER (WHERE 'UNCONTACTED_21D' = ANY(reasons))::int AS uncontacted, COUNT(*) FILTER (WHERE 'NEVER_RATED' = ANY(reasons))::int AS never_rated,
        COUNT(*) FILTER (WHERE 'LOW_RATING' = ANY(reasons))::int AS low_rating, COUNT(*) FILTER (WHERE 'BROKEN_PTP' = ANY(reasons))::int AS broken_ptp,
        COUNT(*) FILTER (WHERE 'MISSED_INSTALLMENT' = ANY(reasons))::int AS missed_installment, COUNT(*) FILTER (WHERE 'TRAINER_UNASSIGNED' = ANY(reasons))::int AS trainer_unassigned,
        COUNT(*) FILTER (WHERE 'ABSENCE_NOTED' = ANY(reasons))::int AS absence, COUNT(*) FILTER (WHERE 'AUDIT_FLAG' = ANY(reasons))::int AS audit_flag,
        COUNT(*) FILTER (WHERE 'CERT_HOLD' = ANY(reasons))::int AS cert_hold, MAX(computed_at) AS computed_at
      FROM samyak_v12148_student_pulse WHERE ${sc.where}${extra}`, params);
    const x = r.rows[0] || {};
    ctx.send({
      ok: true, ms: Date.now() - t0, computedAt: x.computed_at,
      pills: [
        { id: 'ALL', label: 'All active', count: x.all_n || 0 },
        ...PERSONAS_V12148.map(p => ({ id: p.id, icon: p.icon, label: p.label, color: p.color, count: x[p.id.toLowerCase()] || 0 }))
      ],
      flags: { UNCONTACTED_21D: x.uncontacted || 0, NEVER_RATED: x.never_rated || 0, LOW_RATING: x.low_rating || 0, BROKEN_PTP: x.broken_ptp || 0, MISSED_INSTALLMENT: x.missed_installment || 0, TRAINER_UNASSIGNED: x.trainer_unassigned || 0, ABSENCE_NOTED: x.absence || 0, AUDIT_FLAG: x.audit_flag || 0, CERT_HOLD: x.cert_hold || 0 }
    });
  }));

  app.get('/api/v12148/pulse/students', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'STUDENT_PULSE_FRANCHISE_ISOLATION_V12148', 'Franchise team does not see retail students.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const sc = pulseScope(ctx.roles, 1);
    if (!sc) return deny(res, 403, 'STUDENT_PULSE_SCOPE_403_V12148', 'No branch access.');
    const params = sc.params.slice();
    const conds = [sc.where];
    const persona = cleanStr(req.query.persona).toUpperCase();
    if (persona && persona !== 'ALL') { if (!PERSONAS_V12148.some(p => p.id === persona)) return deny(res, 400, 'PERSONA_INVALID_V12148', 'Unknown persona.'); params.push(persona); conds.push(`persona = $${params.length}`); }
    const flag = cleanStr(req.query.flag).toUpperCase();
    if (flag) { if (!PULSE_FLAGS_V12148.includes(flag)) return deny(res, 400, 'FLAG_INVALID_V12148', 'Unknown flag.'); params.push(flag); conds.push(`$${params.length} = ANY(reasons)`); }
    const branch = cleanStr(req.query.branch);
    if (branch && branch !== 'ALL') {
      if (!branchVisibleV12148(ctx.roles, branch, '')) return deny(res, 403, 'STUDENT_PULSE_BRANCH_403_V12148', 'Own branch only.');
      params.push(cleanLow(branch)); conds.push(`lower(branch_name) = $${params.length}`);
    }
    const q = cleanLow(req.query.q).slice(0, 60);
    if (q) { params.push(`%${q}%`); conds.push(`(lower(student_name) LIKE $${params.length} OR lower(enrollment_id) LIKE $${params.length})`); }
    const counselor = cleanStr(req.query.counselor);
    if (counselor) { params.push(cleanLow(counselor)); conds.push(`lower(counselor_name) = $${params.length}`); }
    const pageSize = 50;
    const page = Math.max(1, Math.min(500, Math.floor(num(req.query.page) || 1)));
    const where = conds.join(' AND ');
    const t0 = Date.now();
    const [rows, cnt] = await Promise.all([
      ctx.pool.query(`/*q:v12148-pulse-list*/ SELECT enrollment_id, student_name, branch_name, ownership_group, course_name, counselor_name, persona, score,
             fb_pts, fee_pts, att_pts, sup_pts, last_rating, last_fb_at, days_uncontacted, balance_rs, paid_pct, overdue_days, next_ptp_date, broken_ptp, reasons
        FROM samyak_v12148_student_pulse WHERE ${where} ORDER BY score ASC, enrollment_id LIMIT ${pageSize} OFFSET ${(page - 1) * pageSize}`, params),
      ctx.pool.query(`/*q:v12148-pulse-count*/ SELECT COUNT(*)::int AS n FROM samyak_v12148_student_pulse WHERE ${where}`, params)
    ]);
    const n = cnt.rows[0] ? cnt.rows[0].n : 0;
    ctx.send({
      ok: true, ms: Date.now() - t0, page, pageSize, total: n,
      showing: n ? `${(page - 1) * pageSize + 1}–${Math.min(n, page * pageSize)} of ${n}` : '0 of 0',
      items: rows.rows.map(r => {
        const p = personaMetaV12148(r.persona);
        return { enrollmentId: r.enrollment_id, name: r.student_name, branch: r.branch_name, course: r.course_name, counselor: r.counselor_name, persona: p.id, icon: p.icon, score: Number(r.score),
          parts: [Number(r.fb_pts), Number(r.fee_pts), Number(r.att_pts), Number(r.sup_pts)], lastRating: r.last_rating, lastContactAt: r.last_fb_at, daysUncontacted: r.days_uncontacted,
          balanceRs: num(r.balance_rs), paidPct: num(r.paid_pct), overdueDays: r.overdue_days, nextPtpDate: r.next_ptp_date, brokenPtp: r.broken_ptp, reasons: r.reasons };
      })
    });
  }));

  app.post('/api/v12148/pulse/refresh', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canRefreshPulse) return deny(res, 403, 'PULSE_REFRESH_ADMIN_ONLY_V12148', 'Only CMD / Admins can refresh the pulse.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const t0 = Date.now();
    const r = await ctx.pool.query(`/*q:v12148-refresh*/ SELECT samyak_v12148_refresh_student_pulse() AS n`);
    CACHE_V12148.deskAt = 0;
    ctx.send({ ok: true, scored: r.rows[0].n, ms: Date.now() - t0 });
  }));

  // ---------------- Track B / C: desks ----------------
  const flagCountsFor = async (ctx, desk) => {
    const sc = pulseScope(ctx.roles, 1);
    if (!sc) return {};
    const r = await ctx.pool.query(`/*q:v12148-coach-counts*/ SELECT
        COUNT(*) FILTER (WHERE 'UNCONTACTED_21D' = ANY(reasons))::int AS "UNCONTACTED_21D", COUNT(*) FILTER (WHERE 'NEVER_RATED' = ANY(reasons))::int AS "NEVER_RATED",
        COUNT(*) FILTER (WHERE 'LOW_RATING' = ANY(reasons))::int AS "LOW_RATING", COUNT(*) FILTER (WHERE 'NEGATIVE_FEEDBACK' = ANY(reasons))::int AS "NEGATIVE_FEEDBACK",
        COUNT(*) FILTER (WHERE 'BROKEN_PTP' = ANY(reasons))::int AS "BROKEN_PTP", COUNT(*) FILTER (WHERE 'OVERDUE_30_BROKEN_PTP' = ANY(reasons))::int AS "OVERDUE_30_BROKEN_PTP",
        COUNT(*) FILTER (WHERE 'MISSED_INSTALLMENT' = ANY(reasons))::int AS "MISSED_INSTALLMENT", COUNT(*) FILTER (WHERE 'TRAINER_UNASSIGNED' = ANY(reasons))::int AS "TRAINER_UNASSIGNED",
        COUNT(*) FILTER (WHERE 'ABSENCE_NOTED' = ANY(reasons))::int AS "ABSENCE_NOTED", COUNT(*) FILTER (WHERE 'AUDIT_FLAG' = ANY(reasons))::int AS "AUDIT_FLAG",
        COUNT(*) FILTER (WHERE persona = 'WATCH')::int AS "WATCH", COUNT(*) FILTER (WHERE persona = 'RISK')::int AS "RISK"
      FROM samyak_v12148_student_pulse WHERE ${sc.where}`, sc.params);
    return r.rows[0] || {};
  };

  app.get('/api/v12148/desks/me', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isPartnerLogin) return deny(res, 403, 'DESK_SCORES_PARTNER_403_V12148', 'Desk scorecards are for Samyak staff.');
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'DESK_SCORES_FRANCHISE_403_V12148', 'Desk scorecards are for the post-admission desks.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const ds = await loadDeskDatasetV12148(ctx.pool);
    const b = computeDeskBoardV12148(ds);
    const aliases = await viewerAliasesV12148(ctx.pool, ctx.roles.email);
    const desk = cleanStr(req.query.desk).toUpperCase();
    const mine = {};
    for (const d of ['FEEDBACK', 'DUE', 'AUDIT', 'COUNSELOR']) {
      const hit = b.board[d].find(r => staffMatchesViewerV12148(r.staff, aliases));
      if (hit) mine[d] = hit;
    }
    const pickDesk = desk && mine[desk] ? desk : (Object.keys(mine).sort((a, c) => (mine[c].calls || mine[c].audits || mine[c].students || 0) - (mine[a].calls || mine[a].audits || mine[a].students || 0))[0] || desk || 'FEEDBACK');
    const counts = await flagCountsFor(ctx, pickDesk);
    counts.spotCheck = (b.flaggedNotes[pickDesk] || []).filter(n => staffMatchesViewerV12148(n.staff, aliases)).length;
    counts.backlog = b.board.AUDIT_BACKLOG ? b.board.AUDIT_BACKLOG.backlog24 : 0;
    const card = coachCardV12148(pickDesk, mine[pickDesk] || { score: 0, parts: [] }, counts);
    ctx.send({ ok: true, version: VER_V12148, matchedName: aliases[0] || '', window: b.window, scorecards: mine, coach: card, myFlaggedNotes: (b.flaggedNotes[pickDesk] || []).filter(n => staffMatchesViewerV12148(n.staff, aliases)).slice(0, 25), teamVisible: false });
  }));

  app.get('/api/v12148/desks/team', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canSeeTeam) return deny(res, 403, 'DESK_TEAM_403_V12148', 'Team scores are for CMD, Admins and desk heads. Open "My Desk Coach" for your own scorecard.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const ds = await loadDeskDatasetV12148(ctx.pool, { force: req.query.fresh === '1' });
    const b = computeDeskBoardV12148(ds);
    const desk = cleanStr(req.query.desk).toUpperCase();
    const desks = desk && b.board[desk] ? [desk] : ['FEEDBACK', 'DUE', 'AUDIT', 'COUNSELOR'];
    const out = {};
    for (const d of desks) out[d] = { team: b.team[d], staff: b.board[d].map(r => Object.assign({ tier: tierForScoreV12148(r.score) }, r)) };
    ctx.send({ ok: true, version: VER_V12148, window: b.window, targets: b.targets, desks: out, auditBacklog: b.board.AUDIT_BACKLOG, datePushers: b.datePushers.length });
  }));

  app.get('/api/v12148/desks/spot-check', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canSeeTeam) return deny(res, 403, 'DESK_TEAM_403_V12148', 'Spot-check is for CMD, Admins and desk heads.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const ds = await loadDeskDatasetV12148(ctx.pool);
    const b = computeDeskBoardV12148(ds);
    const desk = cleanStr(req.query.desk).toUpperCase() || 'FEEDBACK';
    if (!b.flaggedNotes[desk]) return deny(res, 400, 'DESK_INVALID_V12148', 'Choose FEEDBACK, DUE, AUDIT or COUNSELOR.');
    const lowRated = (ds.pulse || []).filter(p => p.last_rating != null && Number(p.last_rating) <= 3).slice(0, 50).map(p => ({ enrollmentId: p.enrollment_id, branch: p.branch_name, rating: Number(p.last_rating), persona: p.persona }));
    ctx.send({ ok: true, desk, flagged: b.flaggedNotes[desk].slice(-200).reverse().map(n => ({ staff: n.staff, enrollmentId: n.eid, text: n.text.slice(0, 200), flags: n.flags, at: n.at ? new Date(n.at).toISOString() : null })), lowRated });
  }));

  app.get('/api/v12148/desks/date-pushers', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canSeeTeam) return deny(res, 403, 'DESK_TEAM_403_V12148', 'Date-Pusher list is for CMD, Admins and desk heads.');
    if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
    const ds = await loadDeskDatasetV12148(ctx.pool);
    const b = computeDeskBoardV12148(ds);
    ctx.send({ ok: true, rule: 'Same staff member logged ≥ 3 different promise dates for one student with ₹0 collected since the first promise.', items: b.datePushers });
  }));

  app.get('/api/v12148/coach/me', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isPartnerLogin) return deny(res, 403, 'DESK_SCORES_PARTNER_403_V12148', 'Desk scorecards are for Samyak staff.');
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'DESK_SCORES_FRANCHISE_403_V12148', 'Desk scorecards are for the post-admission desks.');
    const desk = ['FEEDBACK', 'DUE', 'AUDIT', 'COUNSELOR'].includes(cleanStr(req.query.desk).toUpperCase()) ? cleanStr(req.query.desk).toUpperCase() : 'FEEDBACK';
    // v12.1.56 (Gate 175): never 500. Live 500s were pg `connectionTimeoutMillis` (5 s) timeouts on cold
    // revisions while the v12148 worker held pool slots. Any load failure now degrades to the last cached
    // dataset (even if stale) or a 200 "warming up" card; every board/row/count access is null-guarded.
    const warming = (why) => ctx.send({ ok: true, coach: coachCardV12148(desk, null, {}), matched: false, warming: true, reason: why });
    let ds = null;
    try {
      if (!(await pulseReady(ctx.pool))) return notProvisioned(res);
      ds = await loadDeskDatasetV12148(ctx.pool);
    } catch (e) {
      try { console.warn('[v12148] coach/me dataset degraded:', (e && (e.code || e.message)) ? String(e.code || e.message).slice(0, 80) : 'ERR'); } catch (_e) { /* ignore */ }
      ds = CACHE_V12148.desk || null;
    }
    if (!ds) return warming('DATASET_WARMING');
    let b = null;
    try { b = computeDeskBoardV12148(ds); } catch (_eB) { b = null; }
    if (!b || !b.board) return warming('BOARD_UNAVAILABLE');
    const aliases = await viewerAliasesV12148(ctx.pool, ctx.roles.email).catch(() => []);
    const deskRows = Array.isArray(b.board[desk]) ? b.board[desk] : [];
    const mine = deskRows.find(r => r && staffMatchesViewerV12148(r.staff, aliases)) || { score: 0, parts: [] };
    const counts = Object.assign({}, await flagCountsFor(ctx, desk).catch(() => ({})));
    counts.spotCheck = ((b.flaggedNotes && b.flaggedNotes[desk]) || []).filter(n => n && staffMatchesViewerV12148(n.staff, aliases)).length;
    counts.backlog = b.board.AUDIT_BACKLOG ? num(b.board.AUDIT_BACKLOG.backlog24) : 0;
    ctx.send({ ok: true, coach: coachCardV12148(desk, mine, counts), matched: Boolean(mine.staff) });
  }));

  // ---------------- Track D: Recurring expenses matrix ----------------
  const expensesGuard = (ctx, res) => {
    if (!ctx.roles.canExpenses) { deny(res, 403, 'HUB_EXPENSES_403_V12148', 'The Brand-Owned expenses matrix is for Accounts (Shankar), Admins and CMD.'); return false; }
    return true;
  };
  const loadHubs = async pool => (await pool.query(`/*q:v12148-hubs*/ SELECT hub_seq, branch_name FROM samyak_brand_owned_hubs_v12140 WHERE is_active ORDER BY hub_seq`)).rows;
  const prevMonth = ym => { const [y, m] = ym.split('-').map(Number); const d = new Date(Date.UTC(y, m - 2, 1)); return d.toISOString().slice(0, 7); };
  const buildMatrix = async (pool, month) => {
    const today = istToday();
    const hubs = await loadHubs(pool);
    const pm = prevMonth(month);
    const [cur, prev, base] = await Promise.all([
      pool.query(`/*q:v12148-rexp-cur*/ SELECT * FROM samyak_v12128_recurring_expenses WHERE month_ym = $1`, [month]),
      pool.query(`/*q:v12148-rexp-prev*/ SELECT branch, category, actual_paid_rs FROM samyak_v12128_recurring_expenses WHERE month_ym = $1`, [pm]),
      pool.query(`/*q:v12148-rexp-base*/ SELECT * FROM samyak_v12148_hub_expense_baseline`).catch(() => ({ rows: [] }))
    ]);
    const key = (b, c) => `${compactKey(b)}|${c}`;
    const curMap = new Map(); for (const r of cur.rows) { const c = expenseCategoryIdV12148(r.category); if (c) curMap.set(key(r.branch, c), r); }
    const prevMap = new Map(); for (const r of prev.rows) { const c = expenseCategoryIdV12148(r.category); if (c) prevMap.set(key(r.branch, c), num(r.actual_paid_rs)); }
    const baseMap = new Map(); for (const r of base.rows) baseMap.set(key(r.branch, r.category), r);
    const rows = []; const totals = { PAID: 0, PENDING: 0, OVERDUE: 0, NOT_SET: 0, expectedRs: 0, paidRs: 0, alerts: 0 };
    for (const h of hubs) {
      const cells = {};
      for (const c of EXPENSE_CATEGORIES_V12148) {
        const r = curMap.get(key(h.branch_name, c.id));
        const b = baseMap.get(key(h.branch_name, c.id));
        const dueDate = r ? cleanStr(r.due_date).slice(0, 10) : (b ? `${month}-${String(b.due_day).padStart(2, '0')}` : '');
        const cell = r ? { expId: r.exp_id, agreedRs: num(r.agreed_amount_rs), paidRs: num(r.actual_paid_rs), dueDate, status: r.status, proofUrl: r.proof_url, utr: r.utr_no, mode: r.payment_mode }
          : (b ? { expId: null, agreedRs: num(b.expected_rs), paidRs: 0, dueDate, status: '' } : null);
        const st = matrixStatusV12148(cell, today);
        const variance = expenseVarianceV12148(cell ? cell.paidRs : 0, prevMap.get(key(h.branch_name, c.id)));
        totals[st]++; if (variance.alert) totals.alerts++;
        if (cell) { totals.expectedRs += cell.agreedRs; totals.paidRs += cell.paidRs; }
        cells[c.id] = cell ? Object.assign({}, cell, { state: st, variance, fromBaseline: !r }) : { state: 'NOT_SET', variance };
      }
      rows.push({ hubSeq: h.hub_seq, branch: h.branch_name, cells });
    }
    return { month, prevMonth: pm, categories: EXPENSE_CATEGORIES_V12148.map(c => ({ id: c.id, label: c.label })), hubs: rows, totals };
  };
  const raiseExpenseTasks = async (pool, matrix, actor) => {
    let created = 0;
    for (const h of matrix.hubs) {
      for (const [cat, cell] of Object.entries(h.cells)) {
        const tasks = [];
        if (cell.state === 'OVERDUE') tasks.push({ ref: `rexp-overdue:${matrix.month}:${h.hubSeq}:${cat}`, pr: 'HIGH', title: `🏢 Overdue ${cat.toLowerCase()} — ${h.branch} (${matrix.month})`, desc: `Expected ₹${Math.round(cell.agreedRs).toLocaleString('en-IN')} due ${cell.dueDate}; paid ₹${Math.round(cell.paidRs).toLocaleString('en-IN')}.` });
        if (cell.variance && cell.variance.alert) tasks.push({ ref: `rexp-variance:${matrix.month}:${h.hubSeq}:${cat}`, pr: 'MEDIUM', title: `📈 ${cat.toLowerCase()} changed ${cell.variance.pct}% MoM — ${h.branch}`, desc: `Paid ₹${Math.round(cell.paidRs).toLocaleString('en-IN')} vs last month (Δ ₹${cell.variance.deltaRs.toLocaleString('en-IN')}). Check the bill.` });
        for (const t of tasks) {
          const r = await pool.query(`/*q:v12148-rexp-task*/ INSERT INTO portal_tasks (task_id, title, description, priority, assignee_role, branch, created_by, source_type, source_ref, audit_log)
            VALUES ($1,$2,$3,$4,'ACCOUNTS',$5,$6,'HUB_EXPENSE_V12148',$7,'[]'::jsonb) ON CONFLICT DO NOTHING`, [newId('PT'), t.title.slice(0, 200), t.desc, t.pr, h.branch, actor || 'system:v12148', t.ref]);
          created += r.rowCount || 0;
        }
      }
    }
    return created;
  };

  app.get('/api/v12148/expenses/matrix', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!expensesGuard(ctx, res)) return;
    const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(cleanStr(req.query.month)) ? cleanStr(req.query.month) : istMonth();
    const t0 = Date.now();
    const m = await buildMatrix(ctx.pool, month);
    ctx.send(Object.assign({ ok: true, ms: Date.now() - t0, canEditBaseline: ctx.roles.canEditExpenseBaseline }, m));
  }));

  app.post('/api/v12148/expenses/matrix/cell', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!expensesGuard(ctx, res)) return;
    const b = req.body || {};
    const month = cleanStr(b.month);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return deny(res, 400, 'MONTH_INVALID_V12148', 'Choose a month (YYYY-MM).');
    const cat = EXPENSE_CATEGORIES_V12148.find(c => c.id === cleanStr(b.category).toUpperCase());
    if (!cat) return deny(res, 400, 'CATEGORY_INVALID_V12148', 'Unknown expense head.');
    const hubs = await loadHubs(ctx.pool);
    const hub = hubs.find(h => compactKey(h.branch_name) === compactKey(b.branch));
    if (!hub) return deny(res, 403, 'NOT_BRAND_OWNED_HUB_V12148', 'Only the 33 Brand-Owned hubs are tracked here.');
    const agreed = b.agreedRs == null || b.agreedRs === '' ? null : Math.round(num(b.agreedRs) * 100) / 100;
    const paid = b.paidRs == null || b.paidRs === '' ? null : Math.round(num(b.paidRs) * 100) / 100;
    if ((agreed != null && !(agreed >= 0 && agreed <= 5000000)) || (paid != null && !(paid >= 0 && paid <= 5000000))) return deny(res, 400, 'AMOUNT_INVALID_V12148', 'Amounts must be ₹0–₹50,00,000.');
    const dueDate = cleanStr(b.dueDate);
    if (dueDate && (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || dueDate.slice(0, 7) !== month)) return deny(res, 400, 'DUE_DATE_INVALID_V12148', 'Due date must be inside the chosen month.');
    const mode = cleanStr(b.mode); const utr = cleanStr(b.utr).slice(0, 80);
    let proofUrl = '';
    if (paid != null && paid > 0) {
      const pv = validateProofV12148(b.proofDataUrl, { required: !utr });
      if (!pv.ok) return deny(res, 400, pv.code, pv.error);
      if (!pv.none) {
        const v760 = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
        proofUrl = await v760.saveAttachmentDataUrlV760(ctx.pool, { formId: `REXP${hub.hub_seq}${month.replace('-', '')}${cat.id.slice(0, 4)}${Date.now().toString().slice(-5)}`, formType: 'HUB_EXPENSE', enrolmentId: '', branch: hub.branch_name, fileLabel: 'EXPENSE_PROOF', dataUrl: b.proofDataUrl, uploadedBy: ctx.roles.email }) || '';
        if (!proofUrl) return deny(res, 500, 'PROOF_SAVE_FAILED_V12148', 'Could not save the proof.');
      }
    }
    const existing = (await ctx.pool.query(`/*q:v12148-rexp-existing*/ SELECT exp_id, category FROM samyak_v12128_recurring_expenses WHERE month_ym = $1 AND lower(branch) = lower($2)`, [month, hub.branch_name])).rows.find(r => expenseCategoryIdV12148(r.category) === cat.id);
    const expId = existing ? existing.exp_id : `REXP-${month}-V12148-H${String(hub.hub_seq).padStart(2, '0')}-${cat.id}`;
    const r = await ctx.pool.query(`/*q:v12148-rexp-upsert*/ INSERT INTO samyak_v12128_recurring_expenses
        (exp_id, month_ym, branch, category, agreed_amount_rs, actual_paid_rs, due_date, status, payment_mode, utr_no, paid_by, proof_url, note, updated_by, updated_at)
      VALUES ($1,$2,$3,$4,COALESCE($5,0),COALESCE($6,0),$7,'Due Soon',$8,$9,$10,$11,$12,$10,NOW())
      ON CONFLICT (exp_id) DO UPDATE SET
        agreed_amount_rs = COALESCE($5, samyak_v12128_recurring_expenses.agreed_amount_rs),
        actual_paid_rs = COALESCE($6, samyak_v12128_recurring_expenses.actual_paid_rs),
        due_date = CASE WHEN $7 <> '' THEN $7 ELSE samyak_v12128_recurring_expenses.due_date END,
        payment_mode = CASE WHEN $8 <> '' THEN $8 ELSE samyak_v12128_recurring_expenses.payment_mode END,
        utr_no = CASE WHEN $9 <> '' THEN $9 ELSE samyak_v12128_recurring_expenses.utr_no END,
        proof_url = CASE WHEN $11 <> '' THEN $11 ELSE samyak_v12128_recurring_expenses.proof_url END,
        note = CASE WHEN $12 <> '' THEN $12 ELSE samyak_v12128_recurring_expenses.note END,
        updated_by = $10, updated_at = NOW()
      RETURNING *`, [expId, month, hub.branch_name, existing ? existing.category : cat.v12128Label, agreed, paid, dueDate, mode, utr, ctx.roles.email, proofUrl, cleanStr(b.note).slice(0, 500)]);
    const row = r.rows[0];
    const st = matrixStatusV12148({ agreedRs: row.agreed_amount_rs, paidRs: row.actual_paid_rs, dueDate: row.due_date, status: '' }, istToday());
    const label = st === 'PAID' ? 'Paid' : st === 'OVERDUE' ? 'Overdue' : 'Due Soon';
    if (row.status !== label) await ctx.pool.query(`/*q:v12148-rexp-status*/ UPDATE samyak_v12128_recurring_expenses SET status = $2 WHERE exp_id = $1`, [expId, label]);
    const m = await buildMatrix(ctx.pool, month);
    const tasks = await raiseExpenseTasks(ctx.pool, { month, hubs: m.hubs.filter(h => h.hubSeq === hub.hub_seq) }, ctx.roles.email);
    ctx.send({ ok: true, expId, state: st, tasksCreated: tasks });
  }));

  app.post('/api/v12148/expenses/baseline', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canEditExpenseBaseline) return deny(res, 403, 'HUB_EXPENSE_BASELINE_403_V12148', 'Only CMD, Admins and Shankar can set expected amounts.');
    const b = req.body || {};
    const cat = EXPENSE_CATEGORIES_V12148.find(c => c.id === cleanStr(b.category).toUpperCase());
    if (!cat) return deny(res, 400, 'CATEGORY_INVALID_V12148', 'Unknown expense head.');
    const hub = (await loadHubs(ctx.pool)).find(h => compactKey(h.branch_name) === compactKey(b.branch));
    if (!hub) return deny(res, 403, 'NOT_BRAND_OWNED_HUB_V12148', 'Only the 33 Brand-Owned hubs are tracked here.');
    const exp = Math.round(num(b.expectedRs) * 100) / 100;
    const day = Math.floor(num(b.dueDay));
    if (!(exp >= 0 && exp <= 5000000)) return deny(res, 400, 'AMOUNT_INVALID_V12148', 'Expected amount must be ₹0–₹50,00,000.');
    if (!(day >= 1 && day <= 28)) return deny(res, 400, 'DUE_DAY_INVALID_V12148', 'Due day must be 1–28.');
    await ctx.pool.query(`/*q:v12148-baseline-upsert*/ INSERT INTO samyak_v12148_hub_expense_baseline (branch, category, expected_rs, due_day, updated_by) VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (branch, category) DO UPDATE SET expected_rs = EXCLUDED.expected_rs, due_day = EXCLUDED.due_day, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [hub.branch_name, cat.id, exp, day, ctx.roles.email]);
    ctx.send({ ok: true });
  }));

  // ---------------- Track D: Legacy forms #4–#9 + certificate intake ----------------
  const studentFor = async (pool, eid) => {
    const r = await pool.query(`/*q:v12148-student*/ SELECT a.enrollment_id, a.student_name, a.course_name, a.branch_code, a.ownership_group, a.status, a.faculty_name,
           COALESCE(l.branch_name, a.branch_code) AS branch_name, COALESCE(l.canonical_fees_paid, a.total_paid, 0) AS paid, GREATEST(COALESCE(l.canonical_balance_due, a.balance_due, 0), 0) AS balance
      FROM admissions a LEFT JOIN v_canonical_student_fee_ledger l ON l.enrollment_id = a.enrollment_id WHERE a.enrollment_id = $1 LIMIT 1`, [eid]);
    return r.rows[0] || null;
  };

  app.get('/api/v12148/forms/legacy', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    let catalog = [];
    try { catalog = (require('./samyak_v735_forms_certs_phones_engine').OPERATIONAL_FORMS_CATALOG_V735 || []).map(f => f.id); } catch (_e) { catalog = []; }
    const cut = await ctx.pool.query(`/*q:v12148-cutover*/ SELECT form_no, status, closed_by, closed_at FROM samyak_v12148_legacy_form_cutover`).catch(() => ({ rows: [] }));
    const cutMap = new Map(cut.rows.map(r => [Number(r.form_no), r]));
    const items = LEGACY_FORMS_V12148.map(f => {
      const c = cutMap.get(f.no);
      const live = f.native === 'V735' ? catalog.includes(f.portalFormId) : true;
      let canUse = live;
      if (f.portalFormId === 'EXTERNAL_FACULTY_PAYMENT') canUse = ctx.roles.canExternalFaculty;
      if (f.portalFormId === 'CATALYSTS_INCENTIVE') canUse = ctx.roles.canCatalysts;
      if (f.portalFormId === 'CENTER_EXPENSE') canUse = !ctx.roles.isPartnerLogin;
      return { no: f.no, key: f.key, legacyName: f.legacyName, portalFormId: f.portalFormId, engine: f.native, portalNative: live, canUse, legacyStatus: c ? c.status : 'PORTAL_NATIVE', closedAt: c && c.closed_at ? c.closed_at : null };
    });
    ctx.send({ ok: true, items });
  }));

  app.post('/api/v12148/forms/legacy/:formNo/close', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canCloseLegacy) return deny(res, 403, 'LEGACY_CLOSE_CMD_ONLY_V12148', 'Only CMD (signed in as themselves) can record a legacy form as closed.');
    const no = Math.floor(num(req.params.formNo));
    const note = cleanStr(req.body && req.body.note);
    if (note.length < 5) return deny(res, 400, 'CLOSE_NOTE_REQUIRED_V12148', 'Add a short note (≥ 5 characters), e.g. "Google Form responses switched off".');
    const r = await ctx.pool.query(`/*q:v12148-cutover-close*/ UPDATE samyak_v12148_legacy_form_cutover SET status = 'LEGACY_CLOSED', closed_by = $2, closed_at = NOW(), note = $3 WHERE form_no = $1 AND status <> 'LEGACY_CLOSED' RETURNING form_no`, [no, ctx.roles.email, note.slice(0, 300)]);
    if (!r.rowCount) return deny(res, 409, 'LEGACY_ALREADY_CLOSED_V12148', 'Already closed or unknown form.');
    ctx.send({ ok: true, formNo: no, note: 'Recorded in the portal only. The Google Form itself is switched off in Google Forms by its owner (this release changes no Google settings).' });
  }));

  app.post('/api/v12148/forms/:formId', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const formId = cleanStr(req.params.formId).toUpperCase();
    const b = req.body || {};
    if (formId === 'GST_RECEIPT_REQUEST') {
      if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'FORM_403_V12148', 'Not available for the franchise team.');
      const v = validateGstReceiptV12148(b); if (!v.ok) return deny(res, 400, v.code, v.error);
      const st = await studentFor(ctx.pool, v.value.enrolmentId);
      if (!st) return deny(res, 404, 'STUDENT_NOT_FOUND_V12148', 'No student with this Enrollment ID.');
      if (!branchVisibleV12148(ctx.roles, st.branch_name, st.ownership_group)) return deny(res, 403, 'FORM_BRANCH_403_V12148', 'This student belongs to another branch.');
      if (v.value.amountRs > num(st.paid) + 1) return deny(res, 400, 'GST_AMOUNT_ABOVE_PAID_V12148', `Amount is more than the fees paid (₹${Math.round(num(st.paid)).toLocaleString('en-IN')}).`);
      const idem = `GST|${st.enrollment_id}|${v.value.amountRs}|${istToday()}`;
      const dup = await ctx.pool.query(`/*q:v12148-form-dup*/ SELECT form_id FROM samyak_submitted_forms_v751 WHERE idempotency_key = $1 LIMIT 1`, [idem]).catch(() => ({ rows: [] }));
      if (dup.rows.length) return deny(res, 409, 'DUPLICATE_SUBMISSION_V12148', `Already submitted today (${dup.rows[0].form_id}).`);
      const id = newId('GST');
      await ctx.pool.query(`/*q:v12148-gst-insert*/ INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, settled, settlement_status, remarks, payload_json, idempotency_key)
        VALUES ($1,$2,'GST_RECEIPT_REQUEST','🧾 GST Receipt Request',$3,$4,$5,$6,'',$7,FALSE,'PENDING_ACCOUNTS_GST',$8,$9::jsonb,$10)`,
        [id, istToday(), st.enrollment_id, st.student_name, st.branch_name, v.value.amountRs, ctx.roles.email, v.value.remarks, JSON.stringify(Object.assign({ source: 'PORTAL_NATIVE_V12148', legacyFormNo: 5 }, v.value)), idem]);
      return ctx.send({ ok: true, formId: id, status: 'PENDING_ACCOUNTS_GST' });
    }
    if (formId === 'EXTERNAL_FACULTY_PAYMENT') {
      if (!ctx.roles.canExternalFaculty) return deny(res, 403, 'EXTERNAL_FACULTY_403_V12148', 'External faculty payments are handled by Brand-Owned centres and HQ (no Partner / Monika / Priyanka access).');
      const v = validateExternalFacultyV12148(b); if (!v.ok) return deny(res, 400, v.code, v.error);
      const hubs = await loadHubs(ctx.pool);
      const hub = hubs.find(h => compactKey(h.branch_name) === compactKey(b.branch));
      if (!hub) return deny(res, 403, 'NOT_BRAND_OWNED_HUB_V12148', 'External faculty payments are only for the 33 Brand-Owned hubs.');
      if (!branchVisibleV12148(ctx.roles, hub.branch_name, 'Brand Owned')) return deny(res, 403, 'FORM_BRANCH_403_V12148', 'Own branch only.');
      const pv = validateProofV12148(b.invoiceDataUrl, { required: true }); if (!pv.ok) return deny(res, 400, pv.code, pv.error);
      const id = newId('EXF');
      const v760 = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
      const proofUrl = await v760.saveAttachmentDataUrlV760(ctx.pool, { formId: id.replace(/-/g, ''), formType: 'EXTERNAL_FACULTY_PAYMENT', enrolmentId: '', branch: hub.branch_name, fileLabel: 'FACULTY_INVOICE', dataUrl: b.invoiceDataUrl, uploadedBy: ctx.roles.email });
      if (!proofUrl) return deny(res, 500, 'PROOF_SAVE_FAILED_V12148', 'Could not save the invoice.');
      const idem = `EXF|${compactKey(hub.branch_name)}|${compactKey(v.value.facultyName)}|${v.value.periodFrom}|${v.value.periodTo}`;
      const dup = await ctx.pool.query(`/*q:v12148-form-dup*/ SELECT form_id FROM samyak_submitted_forms_v751 WHERE idempotency_key = $1 LIMIT 1`, [idem]).catch(() => ({ rows: [] }));
      if (dup.rows.length) return deny(res, 409, 'DUPLICATE_SUBMISSION_V12148', `This faculty + period is already submitted (${dup.rows[0].form_id}).`);
      await ctx.pool.query(`/*q:v12148-exf-insert*/ INSERT INTO samyak_submitted_forms_v751 (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json, idempotency_key)
        VALUES ($1,$2,'EXTERNAL_FACULTY_PAYMENT','👩‍🏫 External Faculty Payment','',$3,$4,$5,$6,$7,FALSE,'PENDING_SHANKAR_SCRUTINY',$8,$9,$10::jsonb,$11)`,
        [id, istToday(), v.value.facultyName, hub.branch_name, v.value.amountRs, v.value.payeeMode, ctx.roles.email, proofUrl, v.value.remarks, JSON.stringify(Object.assign({ source: 'PORTAL_NATIVE_V12148', legacyFormNo: 8 }, v.value)), idem]);
      return ctx.send({ ok: true, formId: id, status: 'PENDING_SHANKAR_SCRUTINY' });
    }
    if (formId === 'CATALYSTS_INCENTIVE') {
      if (!ctx.roles.canCatalysts) return deny(res, 403, 'CATALYSTS_403_V12148', 'Catalysts incentive is submitted by Samyak staff only.');
      const v = validateCatalystsV12148(b); if (!v.ok) return deny(res, 400, v.code, v.error);
      const branch = cleanStr(b.branch);
      if (!branch || !branchVisibleV12148(ctx.roles, branch, '')) return deny(res, 403, 'FORM_BRANCH_403_V12148', 'Choose your own branch.');
      const id = newId('CAT');
      await ctx.pool.query(`/*q:v12148-cat-insert*/ INSERT INTO samyak_v12132_catalysts_incentive (submission_id, branch, incentive_month, total_incentive_rs, faculty_earned_deduction_text, faculty_proposed_text, student_reference_text, special_marketing_text, engagement_party_text, submitted_by, sheet_sync_status)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'PG_ONLY_V12148')`, [id, branch, v.value.incentiveMonth, v.value.totalIncentiveRs, v.value.facultyEarnedDeductionText, v.value.facultyProposedText, v.value.studentReferenceText, v.value.specialMarketingText, v.value.engagementPartyText, ctx.roles.email]);
      return ctx.send({ ok: true, formId: id });
    }
    return deny(res, 404, 'FORM_UNKNOWN_V12148', 'Forms #4, #6 and #9 open in the existing Forms tab; this route serves #5, #7 and #8.');
  }));

  const certMirror = async (client, intake) => {
    const queue = certQueueForStatusV12148(intake.status);
    const rowJson = {
      source: 'PORTAL_INTAKE_V12148', intakeId: intake.intake_id, sheetKey: 'PORTAL', rowNumber: 0, queueStage: queue,
      studentId: intake.enrollment_id, enrollmentId: intake.enrollment_id, fullName: intake.student_name, certCourse: intake.course, branch: intake.branch,
      faculty: intake.faculty, startDate: intake.start_date ? String(intake.start_date).slice(0, 10) : '', endDate: intake.end_date ? String(intake.end_date).slice(0, 10) : '',
      email: intake.student_email, status: intake.status, discrepancy: intake.hold_reason || '', whatToDo: intake.status === 'ON_HOLD' ? `Hold: ${intake.hold_reason}` : intake.status.replace(/_/g, ' '),
      experienceRating: intake.experience_rating, updatedAt: new Date().toISOString()
    };
    const hay = [intake.enrollment_id, intake.student_name, intake.course, intake.branch, intake.faculty].filter(Boolean).join(' ').toLowerCase();
    await client.query(`/*q:v12148-cert-mirror*/ INSERT INTO mumbai_certificates_v34 (cert_uid, sheet_key, row_number, queue_stage, age_bucket, enrollment_id, full_name, cert_course, branch, branch_canon, is_brand_owned, submit_ms, search_hay, row_json, updated_at)
      VALUES ($1,'PORTAL',0,$2,'',$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,NOW())
      ON CONFLICT (cert_uid) DO UPDATE SET queue_stage = EXCLUDED.queue_stage, row_json = COALESCE(mumbai_certificates_v34.row_json, '{}'::jsonb) || EXCLUDED.row_json, search_hay = EXCLUDED.search_hay, updated_at = NOW()`,
      [intake.cert_uid, queue, intake.enrollment_id, intake.student_name, intake.course, intake.branch, compactKey(intake.branch), Boolean(intake.is_brand_owned), new Date(intake.created_at || Date.now()).getTime(), hay, JSON.stringify(rowJson)]);
  };

  app.get('/api/v12148/certificates/intake', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'CERT_INTAKE_FRANCHISE_403_V12148', 'Not available for the franchise team.');
    const status = cleanStr(req.query.status).toUpperCase();
    if (status && status !== 'ALL' && !CERT_STATUSES_V12148.includes(status)) return deny(res, 400, 'STATUS_INVALID_V12148', 'Unknown status.');
    const params = []; const conds = ['TRUE'];
    if (!ctx.roles.allBranches) {
      const list = (ctx.roles.allowed || []).map(cleanLow).filter(Boolean);
      if (!list.length && ctx.roles.isPartnerLogin) return deny(res, 403, 'CERT_INTAKE_SCOPE_403_V12148', 'No branch access.');
      if (list.length && !list.includes('all')) { params.push(list); conds.push(`lower(branch) = ANY($${params.length}::text[])`); }
      if (ctx.roles.isPartnerLogin) conds.push('NOT is_brand_owned');
    }
    const page = Math.max(1, Math.floor(num(req.query.page) || 1));
    const scopeWhere = conds.join(' AND ');
    // v12.1.82 (TKT-2026-1114): status = the live status — an application whose linked certificate is already ISSUED in
    // the certificate queue reads ISSUED (stored_status keeps what the row holds; nothing is rewritten).
    const liveStatusV12182 = helpersV12182.CERT_LIVE_STATUS_SQL_V12182;
    const listParams = params.slice(); let listWhere = scopeWhere;
    if (status && status !== 'ALL') { listParams.push(status); listWhere += ` AND ${liveStatusV12182} = $${listParams.length}`; }
    const [rows, counts] = await Promise.all([
      ctx.pool.query(`/*q:v12148-cert-list*/ SELECT intake_id, enrollment_id, student_name, course, branch, ${liveStatusV12182} AS status, i.status AS stored_status, hold_reason, balance_due_rs, cert_uid, created_at, updated_at, submitted_by
        FROM samyak_v12148_cert_intake i WHERE ${listWhere} ORDER BY created_at DESC LIMIT 50 OFFSET ${(page - 1) * 50}`, listParams),
      ctx.pool.query(`/*q:v12148-cert-counts*/ SELECT ${liveStatusV12182} AS status, COUNT(*)::int AS n FROM samyak_v12148_cert_intake i WHERE ${scopeWhere} GROUP BY 1`, params)
    ]);
    ctx.send({ ok: true, page, statuses: CERT_STATUSES_V12148, counts: Object.fromEntries(counts.rows.map(r => [r.status, r.n])), items: rows.rows, canHq: ctx.roles.canCertHq });
  }));

  app.post('/api/v12148/certificates/intake', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'CERT_INTAKE_FRANCHISE_403_V12148', 'Not available for the franchise team.');
    const v = validateCertIntakeV12148(req.body); if (!v.ok) return deny(res, 400, v.code, v.error);
    const st = await studentFor(ctx.pool, v.value.enrolmentId);
    if (!st) return deny(res, 404, 'STUDENT_NOT_FOUND_V12148', 'No student with this Enrollment ID.');
    if (cleanStr(st.status).toUpperCase() === 'CANCELLED') return deny(res, 409, 'STUDENT_CANCELLED_V12148', 'This admission is cancelled.');
    if (!branchVisibleV12148(ctx.roles, st.branch_name, st.ownership_group)) return deny(res, 403, 'CERT_INTAKE_BRANCH_403_V12148', 'This student belongs to another branch.');
    const course = cleanStr(st.course_name);
    const issued = await ctx.pool.query(`/*q:v12148-cert-issued*/ SELECT cert_uid FROM mumbai_certificates_v34 WHERE enrollment_id = $1 AND queue_stage = 'ISSUED' AND lower(btrim(cert_course)) = lower(btrim($2)) LIMIT 1`, [st.enrollment_id, course]);
    if (issued.rows.length) return deny(res, 409, 'CERT_ALREADY_ISSUED_V12148', 'A certificate for this course is already issued.');
    const pv = validateProofV12148(req.body && req.body.proofDataUrl, { required: false }); if (!pv.ok) return deny(res, 400, pv.code, pv.error);
    const balance = Math.round(num(st.balance));
    const id = newId('CIN');
    const status = balance > 0 ? 'ON_HOLD' : 'APPLIED';
    const holdReason = balance > 0 ? `Pending fee ₹${balance.toLocaleString('en-IN')}` : '';
    let proofUrl = '';
    if (!pv.none) {
      const v760 = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
      proofUrl = await v760.saveAttachmentDataUrlV760(ctx.pool, { formId: id.replace(/-/g, ''), formType: 'CERTIFICATE_APPLICATION', enrolmentId: st.enrollment_id, branch: st.branch_name, fileLabel: 'CCF_PROOF', dataUrl: req.body.proofDataUrl, uploadedBy: ctx.roles.email }) || '';
    }
    const client = await ctx.pool.connect();
    try {
      await client.query('BEGIN');
      const ins = await client.query(`/*q:v12148-cert-insert*/ INSERT INTO samyak_v12148_cert_intake (intake_id, enrollment_id, student_name, course, branch, is_brand_owned, faculty, start_date, end_date, student_email, experience_rating, status, hold_reason, balance_due_rs, cert_uid, proof_url, remarks, submitted_by, history)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19::jsonb) RETURNING *`,
        [id, st.enrollment_id, st.student_name, course, st.branch_name, /brand\s*owned/i.test(cleanStr(st.ownership_group)), v.value.faculty || cleanStr(st.faculty_name), v.value.startDate, v.value.endDate, v.value.studentEmail, v.value.experienceRating, status, holdReason, balance, `PCI-${id}`, proofUrl, v.value.remarks, ctx.roles.email,
          JSON.stringify([{ at: new Date().toISOString(), by: ctx.roles.email, to: status, note: holdReason || 'Submitted' }])]);
      await certMirror(client, ins.rows[0]);
      await client.query('COMMIT');
      ctx.send({ ok: true, intakeId: id, status, holdReason, certUid: `PCI-${id}` });
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      if (e && e.code === '23505') return deny(res, 409, 'CERT_INTAKE_DUPLICATE_V12148', 'An open certificate application already exists for this student and course.');
      throw e;
    } finally { client.release(); }
  }));

  app.post('/api/v12148/certificates/intake/:id/transition', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (ctx.roles.isFranchiseOnly) return deny(res, 403, 'CERT_INTAKE_FRANCHISE_403_V12148', 'Not available for the franchise team.');
    const to = cleanStr(req.body && req.body.to).toUpperCase();
    const note = cleanStr(req.body && req.body.note);
    if (!CERT_STATUSES_V12148.includes(to)) return deny(res, 400, 'STATUS_INVALID_V12148', 'Unknown status.');
    if (['ON_HOLD', 'REJECTED'].includes(to) && note.length < 3) return deny(res, 400, 'REASON_REQUIRED_V12148', 'Add the reason for hold / rejection.');
    const client = await ctx.pool.connect();
    try {
      await client.query('BEGIN');
      const cur = await client.query(`/*q:v12148-cert-lock*/ SELECT * FROM samyak_v12148_cert_intake WHERE intake_id = $1 FOR UPDATE`, [cleanStr(req.params.id)]);
      const row = cur.rows[0];
      if (!row) { await client.query('ROLLBACK'); return deny(res, 404, 'CERT_INTAKE_NOT_FOUND_V12148', 'Application not found.'); }
      const branchOk = branchVisibleV12148(ctx.roles, row.branch, row.is_brand_owned ? 'Brand Owned' : '');
      if (!branchOk && !ctx.roles.canCertHq) { await client.query('ROLLBACK'); return deny(res, 403, 'CERT_INTAKE_BRANCH_403_V12148', 'This application belongs to another branch.'); }
      // v12.1.82 (TKT-2026-1114): already issued from the certificate queue → no lifecycle move (the mirror would pull the issued certificate back).
      const v34V12182 = await client.query(`/*q:v12148-cert-v34-stage*/ SELECT queue_stage FROM mumbai_certificates_v34 WHERE cert_uid = $1 LIMIT 1`, [row.cert_uid]);
      if (helpersV12182.certIssuedInQueueBlocksMoveV12182(row.status, v34V12182.rows[0] && v34V12182.rows[0].queue_stage)) {
        await client.query('ROLLBACK');
        return deny(res, 409, 'CERT_ISSUED_IN_QUEUE_V12182', 'This certificate is already issued from the certificate queue, so this application is done. Nothing to change here.');
      }
      const allowed = certTransitionAllowedV12148(row.status, to, { isCertHq: ctx.roles.canCertHq, branchOk });
      if (!allowed.ok) { await client.query('ROLLBACK'); return deny(res, allowed.http, allowed.code, allowed.error); }
      if (to === 'BRANCH_VERIFICATION' && row.status === 'ON_HOLD' && /pending fee/i.test(row.hold_reason)) {
        const st = await studentFor(client, row.enrollment_id);
        if (st && num(st.balance) > 0) { await client.query('ROLLBACK'); return deny(res, 409, 'CERT_FEE_PENDING_V12148', `Fee still pending (₹${Math.round(num(st.balance)).toLocaleString('en-IN')}).`); }
      }
      const upd = await client.query(`/*q:v12148-cert-update*/ UPDATE samyak_v12148_cert_intake SET status = $2, hold_reason = CASE WHEN $2 IN ('ON_HOLD','REJECTED') THEN $3 ELSE '' END,
          history = history || $4::jsonb WHERE intake_id = $1 RETURNING *`, [row.intake_id, to, note.slice(0, 300), JSON.stringify([{ at: new Date().toISOString(), by: ctx.roles.email, from: row.status, to, note: note.slice(0, 300) }])]);
      await certMirror(client, upd.rows[0]);
      await client.query('COMMIT');
      ctx.send({ ok: true, intakeId: row.intake_id, from: row.status, to });
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      if (e && e.code === '42501') return deny(res, 409, 'CERT_TRANSITION_INVALID_V12148', 'This status change is not allowed.');
      throw e;
    } finally { client.release(); }
  }));
}

// ============================================================================
// Background worker (active-revision leader only)
// ============================================================================
async function runDeskIntelOnceV12148(pool) {
  const out = { pulse: null, certReMirrored: 0, expenseTasks: 0 };
  if (!hasPool(pool)) return out;
  const ok = await pool.query(`/*q:w-ready*/ SELECT to_regclass('public.samyak_v12148_student_pulse') IS NOT NULL AS ok`);
  if (!(ok.rows[0] && ok.rows[0].ok)) return out;
  const r = await pool.query(`/*q:w-refresh*/ SELECT samyak_v12148_refresh_student_pulse() AS n`);
  out.pulse = r.rows[0].n;
  CACHE_V12148.deskAt = 0;
  // Re-mirror portal certificate applications whose lifecycle row is missing (e.g. a legacy queue rebuild removed it).
  const miss = await pool.query(`/*q:w-cert-missing*/ SELECT i.* FROM samyak_v12148_cert_intake i WHERE NOT EXISTS (SELECT 1 FROM mumbai_certificates_v34 m WHERE m.cert_uid = i.cert_uid) LIMIT 50`);
  for (const row of miss.rows) {
    const queue = certQueueForStatusV12148(row.status);
    await pool.query(`/*q:w-cert-remirror*/ INSERT INTO mumbai_certificates_v34 (cert_uid, sheet_key, row_number, queue_stage, age_bucket, enrollment_id, full_name, cert_course, branch, branch_canon, is_brand_owned, submit_ms, search_hay, row_json, updated_at)
      VALUES ($1,'PORTAL',0,$2,'',$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,NOW()) ON CONFLICT (cert_uid) DO NOTHING`,
      [row.cert_uid, queue, row.enrollment_id, row.student_name, row.course, row.branch, compactKey(row.branch), Boolean(row.is_brand_owned), new Date(row.created_at).getTime(),
        [row.enrollment_id, row.student_name, row.course, row.branch].join(' ').toLowerCase(), JSON.stringify({ source: 'PORTAL_INTAKE_V12148', intakeId: row.intake_id, status: row.status, studentId: row.enrollment_id, fullName: row.student_name, certCourse: row.course, branch: row.branch, discrepancy: row.hold_reason })]);
    out.certReMirrored++;
  }
  // Overdue hub expenses → Accounts tasks (idempotent by source_ref).
  const month = istMonth();
  const cur = await pool.query(`/*q:w-rexp*/ SELECT r.exp_id, r.branch, r.category, r.agreed_amount_rs, r.actual_paid_rs, r.due_date, h.hub_seq
      FROM samyak_v12128_recurring_expenses r JOIN samyak_brand_owned_hubs_v12140 h ON lower(h.branch_name) = lower(r.branch) AND h.is_active WHERE r.month_ym = $1`, [month]);
  for (const row of cur.rows) {
    const cat = expenseCategoryIdV12148(row.category); if (!cat) continue;
    if (matrixStatusV12148({ agreedRs: row.agreed_amount_rs, paidRs: row.actual_paid_rs, dueDate: row.due_date }, istToday()) !== 'OVERDUE') continue;
    const ins = await pool.query(`/*q:w-rexp-task*/ INSERT INTO portal_tasks (task_id, title, description, priority, assignee_role, branch, created_by, source_type, source_ref, audit_log)
      VALUES ($1,$2,$3,'HIGH','ACCOUNTS',$4,'system:v12148','HUB_EXPENSE_V12148',$5,'[]'::jsonb) ON CONFLICT DO NOTHING`,
      [newId('PT'), `🏢 Overdue ${cat.toLowerCase()} — ${row.branch} (${month})`.slice(0, 200), `Expected ₹${Math.round(num(row.agreed_amount_rs)).toLocaleString('en-IN')} due ${cleanStr(row.due_date)}; paid ₹${Math.round(num(row.actual_paid_rs)).toLocaleString('en-IN')}.`, row.branch, `rexp-overdue:${month}:${row.hub_seq}:${cat}`]);
    out.expenseTasks += ins.rowCount || 0;
  }
  return out;
}
function startV12148BackgroundWorkers(deps) {
  if (cleanStr(process.env.SAMYAK_V12148_WORKER) === '0') return null;
  const getPool = deps.getPool || (() => null);
  const isLeader = deps.isLeader || (async () => false);
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      if (!(await isLeader())) return;
      await runDeskIntelOnceV12148(getPool());
    } catch (e) { try { console.error('[v12148 worker]', e && e.code ? e.code : 'ERR'); } catch (_e) { /* ignore */ } } finally { running = false; }
  };
  const first = setTimeout(tick, 90 * 1000); if (first.unref) first.unref();
  const iv = setInterval(tick, 10 * 60 * 1000); if (iv.unref) iv.unref();
  return { stop: () => { clearTimeout(first); clearInterval(iv); }, tick };
}

module.exports = {
  VER_V12148,
  PERSONAS_V12148,
  PULSE_FLAGS_V12148,
  EXPENSE_CATEGORIES_V12148,
  LEGACY_FORMS_V12148,
  CERT_STATUSES_V12148,
  CERT_TRANSITIONS_V12148,
  GENERIC_NOTES_V12148,
  parseKvV12148,
  ratingFromTextV12148,
  isAbsentTextV12148,
  isNegativeTextV12148,
  scorePulseV12148,
  personaForV12148,
  personaMetaV12148,
  buildStripV12148,
  noteQualityV12148,
  detectDatePushersV12148,
  evaluatePtpV12148,
  feedbackDeskScoreV12148,
  dueDeskScoreV12148,
  auditDeskScoreV12148,
  counselorDeskScoreV12148,
  tierForScoreV12148,
  coachCardV12148,
  expenseCategoryIdV12148,
  matrixStatusV12148,
  expenseVarianceV12148,
  validateProofV12148,
  validateGstReceiptV12148,
  validateExternalFacultyV12148,
  validateCatalystsV12148,
  validateCertIntakeV12148,
  certTransitionAllowedV12148,
  certQueueForStatusV12148,
  stripPayrollV12148,
  rolesV12148,
  branchVisibleV12148,
  staffMatchesViewerV12148,
  computeDeskBoardV12148,
  workingDaysV12148,
  mountV12148DeskIntelRoutes,
  runDeskIntelOnceV12148,
  startV12148BackgroundWorkers
};
