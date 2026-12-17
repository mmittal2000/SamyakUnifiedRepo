'use strict';
/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.45 — Samyak Pulse HRMS & Staff Attendance Cockpit (Gate 162)
 * ----------------------------------------------------------------------------
 * One centralized PostgreSQL schema (portal/migrations/v12145/001_*):
 *  ESS (Employee Self-Service, /pulse/ess):
 *    Employee Code + DOB first login → mandatory password change (scrypt, salted; DOB is never a
 *    password and is stored only as a salted hash); duplicate registration blocked; HR-issued
 *    one-time reset codes; 5-strike lockout. Own-record-only APIs behind an HttpOnly ESS session.
 *    Punch In / Out: live selfie (≥ 8 KB) + GPS inside an active branch geofence, server time only,
 *    IN/OUT sequence + double-tap guard, mock-location / low-accuracy / impossible-travel rejection;
 *    every rejection is stored (REJECTED punch + geofence exception / spoof log).
 *  HR Admin Cockpit (Google identity; CMD / Rakesh / authorised HR): live KPIs, employee master
 *    CRUD + .xlsx import / export, daily log + selfie & GPS evidence, shifts (overnight + effective
 *    dates), geofences, leave & regularization queues (also routed to ✅ Tasks), month-end lock,
 *    9 reports (xlsx / csv / pdf), guide video + walkthrough + 1-page role PDF.
 *  Payroll (CMD / Rakesh / SAMYAK_V12145_PULSE_PAYROLL_EMAILS only; Monika & Priyanka → 403 always):
 *    salary master + insert-only revisions, DRAFT → PUBLISHED slips (legacy v660 formula), payroll export.
 * Env names (values never logged): SAMYAK_V12145_PULSE (0 = off), SAMYAK_V12145_PULSE_HR_ADMIN_EMAILS,
 *   SAMYAK_V12145_PULSE_PAYROLL_EMAILS, GCS_VAULT_BUCKET (selfies / attachments; existing).
 * ============================================================================ */
const crypto = require('crypto');
const docs = require('./samyak_v12145_pulse_docs_helper');

const VER_V12145 = 'v12.1.45-PULSE-HRMS';
const IST_MS = 19800000;
const ESS_COOKIE_V12145 = 'smyk_pulse_ess';
const ESS_SESSION_HOURS = 12;
const ESS_SETUP_MINUTES = 15;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 30;
const MIN_UPLOAD_BYTES = 8192;           // AGENTS.md ≥ 8 KB upload guard (169-byte dummy JPG shield)
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
const MAX_GPS_ACCURACY_M = 150;
const DOUBLE_TAP_MS = 2 * 60 * 1000;
const MAX_TRAVEL_KMPH = 150;
const LEAVE_TYPES = ['CL', 'SL', 'EL', 'CO', 'LWP', 'WFH']; // v12.1.68: WFH = work from home, 0.5× pay, no quota, Rakesh / CMD approve
const NO_QUOTA_LEAVE_TYPES_V12168 = ['LWP', 'WFH'];
const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const REPORT_KEYS_V12145 = ['daily-attendance', 'monthly-attendance', 'late-early', 'missing-punch', 'leave', 'regularization', 'geofence-exceptions', 'hr-helpdesk', 'payroll-export'];
const SALARY_KEY_RE_V12145 = /(salary|ctc|payroll|wage|net_?pay|base_?pay|incentive|advance_?ded|pf_?esi|petrol)/i;

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
function envList(name) { return cleanLow(process.env[name]).split(/[\s,;]+/).filter((x) => x.includes('@')); }

// ============================================================================
// Time (IST) helpers — the server clock is the only clock
// ============================================================================
function istParts(ms) {
  const d = new Date(Number(ms) + IST_MS);
  return { ymd: d.toISOString().slice(0, 10), minutes: d.getUTCHours() * 60 + d.getUTCMinutes(), dow: DOW[d.getUTCDay()], hhmm: d.toISOString().slice(11, 16) };
}
function istMidnightMs(ymd) { const [y, m, d] = ymd.split('-').map(Number); return Date.UTC(y, m - 1, d) - IST_MS; }
function addDays(ymd, n) { const [y, m, d] = ymd.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); }
function dowOf(ymd) { const [y, m, d] = ymd.split('-').map(Number); return DOW[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]; }
function daysInMonth(ym) { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function monthDates(ym) { const n = daysInMonth(ym); return Array.from({ length: n }, (_x, i) => `${ym}-${String(i + 1).padStart(2, '0')}`); }
function isYmd(v) { return /^\d{4}-\d{2}-\d{2}$/.test(cleanStr(v)) && !Number.isNaN(Date.parse(`${cleanStr(v)}T00:00:00Z`)); }
function isYm(v) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(cleanStr(v)); }
function timeToMin(t) { const m = cleanStr(t).match(/^(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; }
function minToHhmm(min) { if (min == null || !Number.isFinite(min)) return ''; const m = ((Math.round(min) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
function nowIst() { const p = istParts(Date.now()); return `${p.ymd} ${p.hhmm} IST`; }
function fmtIst(ts) { if (!ts) return ''; const p = istParts(new Date(ts).getTime()); return `${p.ymd} ${p.hhmm}`; }
function newId(prefix) { return `${prefix}-${istParts(Date.now()).ymd.slice(2).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`; }

// ============================================================================
// Secrets: scrypt (salted) — DOB, passwords and reset codes are never stored in clear
// ============================================================================
const SCRYPT = { N: 16384, r: 8, p: 1, len: 32 };
function hashSecretV12145(secret) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(String(secret), salt, SCRYPT.len, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${h.toString('base64')}`;
}
function verifySecretV12145(secret, stored) {
  const parts = cleanStr(stored).split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, N, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, 'base64');
  let got;
  try { got = crypto.scryptSync(String(secret), Buffer.from(saltB64, 'base64'), expected.length, { N: Number(N), r: Number(r), p: Number(p) }); } catch (_e) { return false; }
  return got.length === expected.length && crypto.timingSafeEqual(got, expected);
}
/** Accepts YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY or an Excel serial; returns YYYY-MM-DD or ''. */
function normalizeDobV12145(v) {
  if (typeof v === 'number' && v > 10000 && v < 80000) return new Date(Math.round((v - 25569) * 86400000)).toISOString().slice(0, 10);
  const s = cleanStr(v);
  let y; let m; let d;
  let mm = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (mm) { y = +mm[1]; m = +mm[2]; d = +mm[3]; } else if ((mm = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) { d = +mm[1]; m = +mm[2]; y = +mm[3]; } else return '';
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return '';
  if (y < 1940 || dt.getTime() > Date.now() - 14 * 365.25 * 86400000) return '';
  return dt.toISOString().slice(0, 10);
}
function passwordPolicyErrorV12145(pw, ctx = {}) {
  const s = String(pw || '');
  if (s.length < 8 || s.length > 72) return 'Password must be 8–72 characters.';
  if (!/[A-Za-z]/.test(s) || !/[0-9]/.test(s)) return 'Password needs at least one letter and one number.';
  const low = s.toLowerCase();
  if (ctx.employeeCode && low.includes(cleanLow(ctx.employeeCode))) return 'Password must not contain your employee code.';
  for (const dob of dobCandidatesFromPasswordV12145(s)) {
    if (ctx.dobHash && verifySecretV12145(dob, ctx.dobHash)) return 'Password must not be your date of birth.';
  }
  if (/^(password|samyak)[0-9@#!]*$/i.test(s) || /^(.)\1+$/.test(s) || /^(12345678|123456789|87654321)$/.test(s)) return 'Password is too easy to guess.';
  return '';
}
/** Every date a password could be hiding (DDMMYYYY / YYYYMMDD runs, or a separated date). */
function dobCandidatesFromPasswordV12145(pw) {
  const out = new Set();
  const s = String(pw || '');
  const sep = s.match(/\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}/g) || [];
  for (const x of sep) { const d = normalizeDobV12145(x); if (d) out.add(d); }
  const digits = s.replace(/\D/g, '');
  for (let i = 0; i + 8 <= digits.length; i++) {
    const r = digits.slice(i, i + 8);
    const a = normalizeDobV12145(`${r.slice(0, 2)}/${r.slice(2, 4)}/${r.slice(4)}`);
    const b = normalizeDobV12145(`${r.slice(0, 4)}-${r.slice(4, 6)}-${r.slice(6)}`);
    if (a) out.add(a);
    if (b) out.add(b);
  }
  return Array.from(out);
}
function sha256Hex(v) { return crypto.createHash('sha256').update(String(v)).digest('hex'); }

// ============================================================================
// Geofence, sequence and day-status logic (pure, unit-tested by Gate 162)
// ============================================================================
function haversineM(lat1, lng1, lat2, lng2) {
  const R = 6371000; const rad = (x) => (Number(x) * Math.PI) / 180;
  const dLat = rad(lat2 - lat1); const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
/** gps: {lat,lng,accuracyM,mockLocation}; geofences: active rows for the employee's branches. */
function evaluateGeofenceV12145(gps, geofences) {
  const lat = Number(gps && gps.lat); const lng = Number(gps && gps.lng);
  if (!gps || gps.lat == null || gps.lng == null || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) {
    return { ok: false, reason: 'NO_GPS' };
  }
  if (gps.mockLocation === true || gps.mockLocation === 'true') return { ok: false, reason: 'MOCK_LOCATION', lat, lng };
  const acc = Number(gps.accuracyM);
  if (!Number.isFinite(acc) || acc <= 0 || acc > MAX_GPS_ACCURACY_M) return { ok: false, reason: 'LOW_ACCURACY', lat, lng, accuracyM: Number.isFinite(acc) ? acc : null };
  const fences = (geofences || []).filter((g) => g && g.active !== false);
  if (!fences.length) return { ok: false, reason: 'NO_GEOFENCE_CONFIGURED', lat, lng, accuracyM: acc };
  let best = null;
  for (const g of fences) {
    const dist = haversineM(lat, lng, Number(g.lat), Number(g.lng));
    if (!best || dist - Number(g.radius_m || g.radiusM) < best.dist - best.radius) best = { g, dist, radius: Number(g.radius_m || g.radiusM) };
  }
  const inside = best.dist <= best.radius;
  return { ok: inside, reason: inside ? '' : 'OUTSIDE_GEOFENCE', lat, lng, accuracyM: acc, geofenceId: best.g.geofence_id || best.g.geofenceId || null, distanceM: Math.round(best.dist * 10) / 10, radiusM: best.radius, branch: best.g.branch };
}
/** accepted: today's ACCEPTED punches sorted by seq; lastAny: last ACCEPTED punch (any day) with ms + lat/lng. */
function decidePunchSequenceV12145(accepted, type, nowMs, lastAny, gps) {
  const t = cleanStr(type).toUpperCase();
  if (t !== 'IN' && t !== 'OUT') return { ok: false, reason: 'SEQUENCE', message: 'Punch type must be IN or OUT.' };
  const last = accepted.length ? accepted[accepted.length - 1] : null;
  if (last && last.punchType === t && nowMs - last.ms < DOUBLE_TAP_MS) {
    return { ok: false, reason: 'SEQUENCE', duplicate: true, message: `Duplicate ${t} — you already punched ${t} at ${minToHhmm(istParts(last.ms).minutes)}.` };
  }
  const nextSeq = accepted.length + 1;
  const expected = nextSeq % 2 === 1 ? 'IN' : 'OUT';
  if (t !== expected) {
    return { ok: false, reason: 'SEQUENCE', message: t === 'IN' ? 'You are already punched IN — punch OUT first.' : 'You have not punched IN yet today.' };
  }
  if (lastAny && gps && lastAny.lat != null && nowMs > lastAny.ms) {
    const km = haversineM(Number(lastAny.lat), Number(lastAny.lng), Number(gps.lat), Number(gps.lng)) / 1000;
    const hrs = (nowMs - lastAny.ms) / 3600000;
    if (km > 2 && hrs > 0 && km / hrs > MAX_TRAVEL_KMPH) return { ok: false, reason: 'IMPOSSIBLE_TRAVEL', message: `Location jumped ${km.toFixed(1)} km in ${Math.round(hrs * 60)} min.` };
  }
  return { ok: true, seqNo: nextSeq, punchType: t };
}
function normShiftV12145(row) {
  if (!row) return null;
  const startMin = timeToMin(row.start_time != null ? row.start_time : row.startTime);
  const endMin = timeToMin(row.end_time != null ? row.end_time : row.endTime);
  if (startMin == null || endMin == null) return null;
  return {
    shiftId: cleanStr(row.shift_id || row.shiftId), name: cleanStr(row.name), startMin, endMin, isOvernight: endMin <= startMin,
    workingMin: Number(row.working_minutes != null ? row.working_minutes : row.workingMin) || 0,
    breakMin: Number(row.break_minutes != null ? row.break_minutes : row.breakMin) || 0,
    lateGrace: Number(row.late_grace_min != null ? row.late_grace_min : row.lateGrace != null ? row.lateGrace : 10),
    earlyGrace: Number(row.early_grace_min != null ? row.early_grace_min : row.earlyGrace != null ? row.earlyGrace : 10),
    halfDayMin: Number(row.half_day_min_minutes != null ? row.half_day_min_minutes : row.halfDayMin) || 0,
    shortHoursMin: Number(row.short_hours_min_minutes != null ? row.short_hours_min_minutes : row.shortHoursMin) || 0,
    otAfter: Number(row.ot_after_minutes != null ? row.ot_after_minutes : row.otAfter != null ? row.otAfter : 60),
    weeklyOff: Array.isArray(row.weekly_off) ? row.weekly_off : Array.isArray(row.weeklyOff) ? row.weeklyOff : ['SUN']
  };
}
/** Overnight shifts: a punch in the small hours belongs to the previous day's shift. */
function workDateForV12145(ms, shift) {
  const p = istParts(ms);
  if (shift && shift.isOvernight && p.minutes < shift.endMin + 240) return addDays(p.ymd, -1);
  return p.ymd;
}
function relMin(ms, workDate) { return (Number(ms) - istMidnightMs(workDate)) / 60000; }

/** Day status: P / A / WO / H / L / HD / WFH / PND ('' = future or not yet due). WFH (v12.1.68) = approved work-from-home, paid 0.5. */
function deriveDayV12145(ctx) {
  const { ymd, todayYmd, nowRel, shift, punches = [], holiday, leave, pendingReg, pendingLeave } = ctx;
  const weeklyOff = ctx.weeklyOff != null ? ctx.weeklyOff : (shift ? shift.weeklyOff : ['SUN']).includes(dowOf(ymd));
  const out = { ymd, code: '', workedMin: 0, firstIn: null, lastOut: null, late: false, early: false, missingPunch: false, otMin: 0, shortHours: false, open: false, punchCount: punches.length };
  if (ymd > todayYmd) return out;
  let worked = 0; let openIn = null;
  for (const p of punches) {
    if (p.punchType === 'IN') { openIn = p.rel; if (out.firstIn == null) out.firstIn = p.rel; } else if (openIn != null) { worked += Math.max(0, p.rel - openIn); out.lastOut = p.rel; openIn = null; }
  }
  out.open = openIn != null;
  const net = Math.max(0, worked - (shift && worked > (shift.breakMin || 0) ? shift.breakMin : 0));
  out.workedMin = Math.round(net);
  const endRel = shift ? (shift.isOvernight ? shift.endMin + 1440 : shift.endMin) : 1440;
  out.missingPunch = out.open && (ymd < todayYmd || (nowRel != null && nowRel > endRel + 120));
  const has = punches.length > 0;
  if (leave && leave.type === 'WFH') { out.code = 'WFH'; return out; }
  if (leave && !leave.halfDay) { out.code = 'L'; return out; }
  if (!has) {
    if (holiday) out.code = 'H';
    else if (weeklyOff) out.code = 'WO';
    else if (pendingReg || pendingLeave) out.code = 'PND';
    else if (ymd === todayYmd && (nowRel == null || nowRel <= endRel)) out.code = '';
    else out.code = 'A';
    return out;
  }
  if (out.missingPunch) out.code = 'PND';
  else if (out.open) out.code = 'P';
  else if (leave && leave.halfDay) out.code = 'HD';
  else if (shift && shift.halfDayMin && net < shift.halfDayMin) out.code = 'HD';
  else out.code = 'P';
  if (shift && out.firstIn != null) out.late = out.firstIn > shift.startMin + shift.lateGrace;
  if (shift && !out.open && out.lastOut != null) out.early = out.lastOut < endRel - shift.earlyGrace;
  if (shift && !out.open && shift.workingMin) {
    out.otMin = net > shift.workingMin + shift.otAfter ? Math.round(net - shift.workingMin) : 0;
    out.shortHours = out.code === 'P' && net < shift.workingMin - shift.shortHoursMin;
  }
  return out;
}

/** Legacy v660 payroll formula (reproduces all 247 Nov-26 rows): paid offs = min(weekly offs, ⌊present/4.5⌋); 5 lates = 1 day. */
function computeSlipV12145(i) {
  const monthDays = Number(i.monthDays);
  const present = Number(i.presentDays || 0);
  const paidOffs = Math.min(Number(i.weeklyOffDays || 0), Math.floor(present / 4.5));
  const latePenalty = Math.floor(Number(i.lates || 0) / 5);
  const payable = Math.max(0, Math.min(monthDays, present + Number(i.paidLeaveDays || 0) + Number(i.holidayDays || 0) + paidOffs - latePenalty));
  const base = Number(i.baseSalaryRs || 0);
  const earned = (base * payable) / monthDays;
  const net = Math.round(earned + Number(i.petrolAllowanceRs || 0) + Number(i.incentiveRs || 0) - Number(i.advanceDedRs || 0) - Number(i.pfEsiDedRs || 0));
  return { monthDays, presentDays: present, paidLeaveDays: Number(i.paidLeaveDays || 0), holidayDays: Number(i.holidayDays || 0), paidOffs, latesCount: Number(i.lates || 0), latePenaltyDays: latePenalty, payableDays: Math.round(payable * 10) / 10, earnedBaseRs: Math.round(earned * 100) / 100, netPayableRs: net };
}

// ============================================================================
// Roles (Google-identity side). Monika & Priyanka are hard-denied every salary surface.
// ============================================================================
function resolveViewerV12145(req, deps) {
  try { return require('./samyak_v12144_mega_release_engine').resolveViewerV12144(req, deps); } catch (_e) { return null; }
}
/** Monika & Priyanka (v12.1.43 named identities): strict zero salary / CTC / payroll / slip access. */
function zeroSalaryEmailsV12145(deps) {
  let named = deps && deps.__named;
  if (!named) {
    try { named = require('./samyak_v12144_mega_release_engine').loadNamedEmailsV12144(deps || {}); } catch (_e) { named = null; }
    if (deps && named) deps.__named = named;
  }
  return new Set([...((named && named.MONIKA) || []), ...((named && named.PRIYANKA) || [])].map(cleanLow).filter(Boolean));
}
function pulseRoleV12145(viewer, deps) {
  if (!viewer) return null;
  const email = cleanLow(viewer.email);
  const named = cleanStr(viewer.named);
  const zero = zeroSalaryEmailsV12145(deps);
  const isZeroSalary = named === 'MONIKA' || named === 'PRIYANKA' || zero.has(email) || zero.has(cleanLow(viewer.realEmail));
  const isRakesh = named === 'RAKESH';
  const hrAdmins = envList('SAMYAK_V12145_PULSE_HR_ADMIN_EMAILS');
  const payroll = envList('SAMYAK_V12145_PULSE_PAYROLL_EMAILS');
  const canEdit = Boolean(!viewer.isPartner && (viewer.isCmd || isRakesh || named === 'MEGHNA' || hrAdmins.includes(email)));
  const canView = Boolean(!viewer.isPartner && (canEdit || viewer.isSubAdmin || viewer.isHr || isZeroSalary)) || Boolean(viewer.isCmd);
  const canPayroll = Boolean(!isZeroSalary && !viewer.isPartner && (viewer.isCmd || isRakesh || payroll.includes(email)));
  return { email, named, canView, canEdit, canPayroll, canUnlock: Boolean(viewer.isCmd || isRakesh), isZeroSalary, isCmd: Boolean(viewer.isCmd), isRakesh };
}
/** Defense in depth: strip any pay field from a non-payroll response. */
function stripSalaryDeepV12145(v) {
  if (Array.isArray(v)) return v.map(stripSalaryDeepV12145);
  if (v && typeof v === 'object' && !(v instanceof Date) && !Buffer.isBuffer(v)) {
    const o = {};
    for (const [k, x] of Object.entries(v)) if (!SALARY_KEY_RE_V12145.test(k)) o[k] = stripSalaryDeepV12145(x);
    return o;
  }
  return v;
}

// ============================================================================
// Uploads: selfie / attachments → GCS vault (private; streamed only via authenticated routes)
// ============================================================================
function decodeUploadV12145(b64, allowPdf) {
  const s = cleanStr(b64);
  if (!s) return { ok: false, reason: 'NO_SELFIE' };
  const m = s.match(/^data:([a-z/+.-]+);base64,(.*)$/i);
  let buf;
  try { buf = Buffer.from(m ? m[2] : s, 'base64'); } catch (_e) { return { ok: false, reason: 'NO_SELFIE' }; }
  let mime = '';
  if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) mime = 'image/jpeg';
  else if (buf.slice(0, 4).toString('hex') === '89504e47') mime = 'image/png';
  else if (allowPdf && buf.slice(0, 4).toString() === '%PDF') mime = 'application/pdf';
  if (!mime) return { ok: false, reason: 'NO_SELFIE', message: 'Unsupported file type.' };
  if (buf.length < MIN_UPLOAD_BYTES) return { ok: false, reason: 'SELFIE_TOO_SMALL', message: `File is ${buf.length} bytes; at least 8 KB is required.` };
  if (buf.length > MAX_UPLOAD_BYTES) return { ok: false, reason: 'NO_SELFIE', message: 'File is larger than 3 MB.' };
  return { ok: true, buf, mime };
}
async function storeEvidenceV12145(deps, pool, code, kind, up) {
  const ext = up.mime === 'application/pdf' ? 'pdf' : up.mime === 'image/png' ? 'png' : 'jpg';
  const path = `pulse/${kind}/${istParts(Date.now()).ymd.slice(0, 7)}/${code}/${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const bucket = typeof deps.getBucket === 'function' ? deps.getBucket() : null;
  if (bucket && typeof bucket.file === 'function') {
    try {
      await bucket.file(path).save(up.buf, { resumable: false, contentType: up.mime, metadata: { cacheControl: 'private, no-store' } });
      return `gcs:${path}`;
    } catch (_e) { /* fall through to the capped PG store */ }
  }
  const ref = `pg:${crypto.randomUUID()}`;
  await pool.query('/*q:evidence_put*/ INSERT INTO pulse_evidence_blobs (evidence_ref, employee_code, mime, bytes) VALUES ($1,$2,$3,$4)', [ref, code, up.mime, up.buf]);
  return ref;
}
async function readEvidenceV12145(deps, pool, ref) {
  const r = cleanStr(ref);
  if (r.startsWith('gcs:pulse/')) {
    const bucket = typeof deps.getBucket === 'function' ? deps.getBucket() : null;
    if (!bucket) return null;
    const [buf] = await bucket.file(r.slice(4)).download();
    return { buf, mime: r.endsWith('.pdf') ? 'application/pdf' : r.endsWith('.png') ? 'image/png' : 'image/jpeg' };
  }
  if (r.startsWith('pg:')) {
    const q = await pool.query('/*q:evidence_get*/ SELECT mime, bytes FROM pulse_evidence_blobs WHERE evidence_ref = $1', [r]);
    return q.rows[0] ? { buf: q.rows[0].bytes, mime: q.rows[0].mime } : null;
  }
  return null;
}

// ============================================================================
// Data access
// ============================================================================
function projectEmployee(r) {
  if (!r) return null;
  return {
    employeeCode: r.employee_code, fullName: cleanStr(r.full_name), email: cleanLow(r.email), mobileMasked: cleanStr(r.mobile_masked),
    role: cleanStr(r.role), department: cleanStr(r.department), branch: cleanStr(r.branch), allowedBranches: r.allowed_branches || [],
    shiftId: cleanStr(r.shift_id), status: cleanStr(r.status), separationDate: r.separation_date ? String(r.separation_date).slice(0, 10) : '',
    registered: Boolean(r.registered_at), hasDob: Boolean(r.dob_hash), mustChangePassword: Boolean(r.must_change_password),
    lockedUntil: r.locked_until && new Date(r.locked_until).getTime() > Date.now() ? r.locked_until : null
  };
}
async function getEmployeeRow(db, code) {
  const r = await db.query('/*q:emp_get*/ SELECT * FROM pulse_employees WHERE employee_code = $1', [cleanStr(code).toUpperCase()]);
  return r.rows[0] || null;
}
async function shiftForDate(db, code, ymd, empRow) {
  const r = await db.query(`/*q:shift_for_date*/ SELECT s.* FROM pulse_shift_assignments a JOIN pulse_shifts s ON s.shift_id = a.shift_id
     WHERE a.employee_code = $1 AND a.effective_from <= $2::date AND (a.effective_to IS NULL OR a.effective_to >= $2::date)
     ORDER BY a.effective_from DESC LIMIT 1`, [code, ymd]);
  if (r.rows[0]) return normShiftV12145(r.rows[0]);
  const sid = empRow && empRow.shift_id;
  if (!sid) return null;
  const s = await db.query('/*q:shift_get*/ SELECT * FROM pulse_shifts WHERE shift_id = $1', [sid]);
  return normShiftV12145(s.rows[0]);
}
async function geofencesForEmployee(db, emp) {
  const branches = [cleanStr(emp.branch), ...(emp.allowed_branches || []).map(cleanStr)].filter(Boolean);
  if (!branches.length) return [];
  const r = await db.query('/*q:geo_for_emp*/ SELECT * FROM pulse_geofences WHERE active AND branch = ANY($1::text[])', [branches]);
  return r.rows || [];
}
async function isMonthLocked(db, ymd) {
  const r = await db.query('/*q:month_locked*/ SELECT is_locked FROM pulse_month_locks WHERE year_month = $1', [String(ymd).slice(0, 7)]);
  return Boolean(r.rows[0] && r.rows[0].is_locked);
}
function punchRowToLite(r, workDate) {
  const ms = new Date(r.effective_ts).getTime();
  return { punchId: Number(r.punch_id), punchType: r.punch_type, seq: Number(r.seq_no), ms, rel: relMin(ms, workDate || String(r.work_date).slice(0, 10)), lat: r.lat == null ? null : Number(r.lat), lng: r.lng == null ? null : Number(r.lng), source: r.source };
}
function ymdOf(v) { if (!v) return ''; if (v instanceof Date) return new Date(v.getTime() + IST_MS).toISOString().slice(0, 10) === v.toISOString().slice(0, 10) ? v.toISOString().slice(0, 10) : new Date(v.getTime() + IST_MS).toISOString().slice(0, 10); return String(v).slice(0, 10); }

/** Context for many employees over a date range: shifts, punches, leaves, holidays, pending regs. */
async function loadRangeContext(db, codes, from, to) {
  const [assign, punches, leaves, hols, regs] = await Promise.all([
    db.query(`/*q:ctx_assign*/ SELECT a.employee_code, a.effective_from, a.effective_to, s.* FROM pulse_shift_assignments a JOIN pulse_shifts s ON s.shift_id = a.shift_id
      WHERE a.employee_code = ANY($1::text[]) AND a.effective_from <= $3::date AND (a.effective_to IS NULL OR a.effective_to >= $2::date)`, [codes, from, to]),
    db.query(`/*q:ctx_punches*/ SELECT punch_id, employee_code, work_date, punch_type, seq_no, effective_ts, lat, lng, source, geofence_ok, selfie_ref
      FROM pulse_attendance_punches WHERE status = 'ACCEPTED' AND employee_code = ANY($1::text[]) AND work_date BETWEEN $2::date AND $3::date ORDER BY employee_code, work_date, seq_no`, [codes, from, to]),
    db.query(`/*q:ctx_leaves*/ SELECT leave_id, employee_code, leave_type, from_date, to_date, half_day, status FROM pulse_leaves
      WHERE status IN ('APPROVED', 'PENDING') AND employee_code = ANY($1::text[]) AND from_date <= $3::date AND to_date >= $2::date`, [codes, from, to]),
    db.query('/*q:ctx_holidays*/ SELECT holiday_date, branch, name FROM pulse_holidays WHERE holiday_date BETWEEN $1::date AND $2::date', [from, to]),
    db.query(`/*q:ctx_regs*/ SELECT employee_code, work_date FROM pulse_regularizations WHERE status = 'PENDING' AND employee_code = ANY($1::text[]) AND work_date BETWEEN $2::date AND $3::date`, [codes, from, to])
  ]);
  const ctx = { assign: new Map(), punches: new Map(), leaves: new Map(), holidays: new Map(), regs: new Set() };
  for (const a of assign.rows || []) { const k = a.employee_code; if (!ctx.assign.has(k)) ctx.assign.set(k, []); ctx.assign.get(k).push({ from: ymdOf(a.effective_from), to: a.effective_to ? ymdOf(a.effective_to) : '9999-12-31', shift: normShiftV12145(a) }); }
  for (const p of punches.rows || []) { const k = `${p.employee_code}|${ymdOf(p.work_date)}`; if (!ctx.punches.has(k)) ctx.punches.set(k, []); ctx.punches.get(k).push(Object.assign(punchRowToLite(p, ymdOf(p.work_date)), { geofenceOk: p.geofence_ok, hasSelfie: Boolean(p.selfie_ref) })); }
  for (const l of leaves.rows || []) { if (!ctx.leaves.has(l.employee_code)) ctx.leaves.set(l.employee_code, []); ctx.leaves.get(l.employee_code).push({ from: ymdOf(l.from_date), to: ymdOf(l.to_date), halfDay: l.half_day, status: l.status, type: l.leave_type }); }
  for (const h of hols.rows || []) { const k = ymdOf(h.holiday_date); if (!ctx.holidays.has(k)) ctx.holidays.set(k, []); ctx.holidays.get(k).push({ branch: cleanStr(h.branch), name: h.name }); }
  for (const r of regs.rows || []) ctx.regs.add(`${r.employee_code}|${ymdOf(r.work_date)}`);
  return ctx;
}
function dayFromContext(ctx, emp, ymd, defaultShift) {
  const now = istParts(Date.now());
  const as = (ctx.assign.get(emp.employee_code) || []).filter((a) => a.from <= ymd && a.to >= ymd).sort((a, b) => (a.from < b.from ? 1 : -1))[0];
  const shift = as ? as.shift : defaultShift || null;
  const leaves = (ctx.leaves.get(emp.employee_code) || []).filter((l) => l.from <= ymd && l.to >= ymd);
  const leave = leaves.find((l) => l.status === 'APPROVED') || null;
  const hol = (ctx.holidays.get(ymd) || []).find((h) => !h.branch || h.branch === emp.branch);
  return deriveDayV12145({
    ymd, todayYmd: now.ymd, nowRel: ymd === now.ymd ? now.minutes : null, shift,
    punches: ctx.punches.get(`${emp.employee_code}|${ymd}`) || [], holiday: Boolean(hol), leave,
    pendingReg: ctx.regs.has(`${emp.employee_code}|${ymd}`), pendingLeave: leaves.some((l) => l.status === 'PENDING')
  });
}
async function shiftsById(db) {
  const r = await db.query('/*q:shifts_all*/ SELECT * FROM pulse_shifts');
  return new Map((r.rows || []).map((s) => [s.shift_id, normShiftV12145(s)]));
}

// ============================================================================
// ✅ Tasks bridge (leave / regularization queues surface for Rakesh)
// ============================================================================
async function routeTaskV12145(db, { sourceType, sourceRef, title, description, priority }) {
  try {
    const exists = await db.query("/*q:tasks_exists*/ SELECT to_regclass('portal_tasks') AS t");
    if (!exists.rows[0] || !exists.rows[0].t) return null;
    let rakesh = '';
    try { rakesh = cleanLow(require('./samyak_v12143_admin_pending_onboarding_certs_engine').RAKESH_EMAIL_V12143); } catch (_e) { rakesh = ''; }
    const taskId = `PT-${sourceType}-${sourceRef}`.slice(0, 80);
    await db.query(`/*q:task_insert*/ INSERT INTO portal_tasks (task_id, title, description, priority, due_date, assignee_email, assignee_role, created_by, source_type, source_ref, audit_log)
      VALUES ($1, $2, $3, $4, (NOW() AT TIME ZONE 'Asia/Kolkata')::date + 1, NULLIF($5, ''), CASE WHEN $5 = '' THEN 'HR' END, 'pulse-v12145', $6, $7,
              jsonb_build_array(jsonb_build_object('at', NOW(), 'by', 'pulse-v12145', 'action', 'CREATED')))
      ON CONFLICT DO NOTHING`, [taskId, title.slice(0, 240), description || '', priority || 'MEDIUM', rakesh, sourceType, sourceRef]);
    return taskId;
  } catch (_e) { return null; }
}
async function closeTaskV12145(db, sourceType, sourceRef, by) {
  try {
    await db.query(`/*q:task_close*/ UPDATE portal_tasks SET status = 'DONE', completed_at = NOW(), completed_by = $3::text, updated_at = NOW(),
      audit_log = audit_log || jsonb_build_array(jsonb_build_object('at', NOW(), 'by', $3::text, 'action', 'DONE_BY_PULSE_DECISION'))
      WHERE source_type = $1 AND source_ref = $2 AND status <> 'DONE'`, [sourceType, sourceRef, by]);
  } catch (_e) { /* tasks table absent: ignore */ }
}

// ============================================================================
// ESS sessions
// ============================================================================
function parseCookies(req) {
  const out = {};
  for (const part of String((req.headers && req.headers.cookie) || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
function setEssCookie(res, token, hours) {
  const parts = [`${ESS_COOKIE_V12145}=${token ? encodeURIComponent(token) : ''}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${token ? Math.round(hours * 3600) : 0}`];
  if (process.env.NODE_ENV !== 'test') parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}
async function createEssSession(db, res, code, scope, ua) {
  const token = crypto.randomBytes(32).toString('base64url');
  const hours = scope === 'FULL' ? ESS_SESSION_HOURS : ESS_SETUP_MINUTES / 60;
  await db.query(`/*q:sess_create*/ INSERT INTO pulse_ess_sessions (token_hash, employee_code, scope, expires_at, user_agent)
    VALUES ($1, $2, $3, NOW() + ($4 || ' minutes')::interval, $5)`, [sha256Hex(token), code, scope, String(Math.round(hours * 60)), cleanStr(ua).slice(0, 200)]);
  setEssCookie(res, token, hours);
  return token;
}
async function essSessionFromReq(db, req) {
  const token = parseCookies(req)[ESS_COOKIE_V12145];
  if (!token) return null;
  const r = await db.query(`/*q:sess_get*/ SELECT s.token_hash, s.scope, e.* FROM pulse_ess_sessions s JOIN pulse_employees e ON e.employee_code = s.employee_code
    WHERE s.token_hash = $1 AND s.revoked_at IS NULL AND s.expires_at > NOW()`, [sha256Hex(token)]);
  const row = r.rows[0];
  if (!row) return null;
  if (row.status !== 'ACTIVE') return null;
  db.query('/*q:sess_touch*/ UPDATE pulse_ess_sessions SET last_seen_at = NOW() WHERE token_hash = $1', [row.token_hash]).catch(() => {});
  return { tokenHash: row.token_hash, scope: row.scope, emp: row, code: row.employee_code };
}
async function authEvent(db, code, event, ok, detail, req) {
  const ip = cleanStr((req && (req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress))) || '').split(',')[0];
  await db.query('/*q:auth_event*/ INSERT INTO pulse_auth_events (employee_code, event, ok, detail, ip_hash) VALUES ($1,$2,$3,$4,$5)',
    [code || null, event, ok, cleanStr(detail).slice(0, 200), ip ? sha256Hex(ip).slice(0, 16) : null]).catch(() => {});
}
async function registerFailure(db, code) {
  await db.query(`/*q:auth_fail*/ UPDATE pulse_employees SET failed_attempts = failed_attempts + 1,
    locked_until = CASE WHEN failed_attempts + 1 >= $2 THEN NOW() + ($3 || ' minutes')::interval ELSE locked_until END, updated_at = NOW()
    WHERE employee_code = $1`, [code, MAX_FAILED_ATTEMPTS, String(LOCKOUT_MINUTES)]);
}
function isLocked(emp) { return Boolean(emp && emp.locked_until && new Date(emp.locked_until).getTime() > Date.now()); }

// ============================================================================
// Punch pipeline (ESS)
// ============================================================================
async function logException(db, code, punchId, type, ev, details) {
  await db.query(`/*q:exc_insert*/ INSERT INTO pulse_geofence_exceptions (employee_code, punch_id, punch_type, reason, lat, lng, accuracy_m, nearest_geofence_id, distance_m, details)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb)`,
  [code, punchId, type === 'IN' || type === 'OUT' ? type : null, ev.reason, ev.lat == null ? null : ev.lat, ev.lng == null ? null : ev.lng,
    ev.accuracyM == null ? null : ev.accuracyM, ev.geofenceId || null, ev.distanceM == null ? null : ev.distanceM, JSON.stringify(details || {})]);
}
async function punchV12145(deps, pool, sess, body, req) {
  const code = sess.code;
  const emp = sess.emp;
  const type = cleanStr(body.type).toUpperCase();
  const nowMs = Date.now();
  const empShift = await shiftForDate(pool, code, istParts(nowMs).ymd, emp);
  let shift = empShift;
  let workDate = workDateForV12145(nowMs, shift);
  if (workDate !== istParts(nowMs).ymd) shift = await shiftForDate(pool, code, workDate, emp);
  const gps = { lat: body.lat, lng: body.lng, accuracyM: body.accuracyM, mockLocation: body.mockLocation };
  const device = { ua: cleanStr(req.headers['user-agent']).slice(0, 160), platform: cleanStr(body.platform).slice(0, 40) };
  const clientTs = Number.isFinite(Date.parse(cleanStr(body.clientTs))) ? new Date(cleanStr(body.clientTs)).toISOString() : null;
  const reject = async (ev, status, message, extra) => {
    const ins = await pool.query(`/*q:punch_reject*/ INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, status, source, client_ts, selfie_ref, selfie_bytes, lat, lng, accuracy_m, geofence_id, distance_m, geofence_ok, exception_reason, device_info)
      VALUES ($1,$2::date,$3,'REJECTED','ESS',$4,$5,$6,$7,$8,$9,$10,$11,FALSE,$12,$13::jsonb) RETURNING punch_id`,
    [code, workDate, type === 'OUT' ? 'OUT' : 'IN', clientTs, (extra && extra.selfieRef) || null, (extra && extra.selfieBytes) || null,
      ev.lat == null ? null : ev.lat, ev.lng == null ? null : ev.lng, ev.accuracyM == null ? null : ev.accuracyM, ev.geofenceId || null, ev.distanceM == null ? null : ev.distanceM, ev.reason, JSON.stringify(device)]);
    const punchId = ins.rows[0] ? Number(ins.rows[0].punch_id) : null;
    await logException(pool, code, punchId, type, ev, Object.assign({ message }, (extra && extra.details) || {}));
    return { status, body: { ok: false, code: ev.reason, error: message, punchId, serverTimeIst: nowIst() } };
  };
  if (type !== 'IN' && type !== 'OUT') return { status: 400, body: { ok: false, error: 'type must be IN or OUT.' } };
  if (await isMonthLocked(pool, workDate)) return reject({ reason: 'MONTH_LOCKED' }, 423, `${workDate.slice(0, 7)} is locked by HR. Contact HR.`);
  const up = decodeUploadV12145(body.selfie, false);
  let selfieRef = null;
  if (up.ok) selfieRef = await storeEvidenceV12145(deps, pool, code, 'selfies', up);
  // v12.1.71 (Gate 190): multi-branch duty slots — employees with slots today may punch at any slot branch; the
  // accepted punch is linked to its slot. No slots → legacy home-branch path, byte-for-byte unchanged.
  let slotCtx = { provisioned: false, slots: [], geos: [], linked: [] };
  try { slotCtx = await require('./samyak_v12171_pulse_duty_slots_engine').slotPunchContextV12171(pool, code, workDate); } catch (_e) { /* legacy path */ }
  const homeGeos = await geofencesForEmployee(pool, emp);
  const geos = slotCtx.slots.length ? homeGeos.concat((slotCtx.geos || []).filter((g) => !homeGeos.some((h) => String(h.geofence_id) === String(g.geofence_id)))) : homeGeos;
  const ev = evaluateGeofenceV12145(gps, geos);
  const extra = { selfieRef, selfieBytes: up.ok ? up.buf.length : null };
  if (!up.ok) return reject(Object.assign({}, ev, { reason: up.reason }), 422, up.message || 'A live selfie is required to punch.', extra);
  if (!ev.ok) {
    const msg = {
      NO_GPS: 'Location is required. Turn on GPS / location permission and try again.',
      MOCK_LOCATION: 'Mock / fake location detected. Punch rejected and reported to HR.',
      LOW_ACCURACY: `GPS accuracy is too weak (needs ≤ ${MAX_GPS_ACCURACY_M} m). Step near a window or outdoors and retry.`,
      NO_GEOFENCE_CONFIGURED: 'Your branch has no attendance geofence yet. HR has been notified.',
      OUTSIDE_GEOFENCE: `You are ${Math.round(ev.distanceM || 0)} m from ${ev.branch || 'your branch'} (allowed ${ev.radiusM || 0} m). Punch rejected and logged.`
    }[ev.reason] || 'Location not authorised.';
    return reject(ev, 403, msg, extra);
  }
  const client = typeof pool.connect === 'function' ? await pool.connect() : null;
  const db = client || pool;
  try {
    await db.query('BEGIN');
    await db.query('/*q:punch_lock*/ SELECT pg_advisory_xact_lock(hashtext($1))', [`pulse-punch:${code}`]);
    const todayRows = await db.query(`/*q:punch_today*/ SELECT * FROM pulse_attendance_punches WHERE employee_code = $1 AND work_date = $2::date AND status = 'ACCEPTED' ORDER BY seq_no`, [code, workDate]);
    const lastAnyQ = await db.query(`/*q:punch_last_any*/ SELECT * FROM pulse_attendance_punches WHERE employee_code = $1 AND status = 'ACCEPTED' AND source = 'ESS' ORDER BY server_ts DESC LIMIT 1`, [code]);
    const accepted = (todayRows.rows || []).map((r) => punchRowToLite(r, workDate));
    const lastAny = lastAnyQ.rows[0] ? punchRowToLite(lastAnyQ.rows[0]) : null;
    const dec = decidePunchSequenceV12145(accepted, type, nowMs, lastAny, ev);
    if (!dec.ok) {
      await db.query('ROLLBACK');
      return reject(Object.assign({}, ev, { reason: dec.reason }), 409, dec.message, Object.assign(extra, { details: { duplicate: Boolean(dec.duplicate) } }));
    }
    // v12.1.71: link to the duty slot at this branch, or flag an unassigned-branch punch for HR review
    let slotMatch = null; let unassignedBranch = false;
    if (slotCtx.slots.length) {
      const nowD = new Date(nowMs + 19800000); const nowMinIst = nowD.getUTCHours() * 60 + nowD.getUTCMinutes();
      slotMatch = require('./samyak_v12171_pulse_duty_slots_engine').matchSlotForPunchV12171(slotCtx.slots, ev.branch, dec.punchType, nowMinIst, slotCtx.linked);
      unassignedBranch = !slotMatch;
    }
    const ins = await db.query(`/*q:punch_accept*/ INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, seq_no, status, source, client_ts, selfie_ref, selfie_bytes, lat, lng, accuracy_m, geofence_id, distance_m, geofence_ok, device_info${slotCtx.provisioned ? ', slot_id' : ''})
      VALUES ($1,$2::date,$3,$4,'ACCEPTED','ESS',$5,$6,$7,$8,$9,$10,$11,$12,TRUE,$13::jsonb${slotCtx.provisioned ? ',$14' : ''}) RETURNING punch_id, server_ts`,
    [code, workDate, dec.punchType, dec.seqNo, clientTs, selfieRef, up.buf.length, ev.lat, ev.lng, ev.accuracyM, ev.geofenceId, ev.distanceM, JSON.stringify(device)].concat(slotCtx.provisioned ? [slotMatch ? slotMatch.slotId : null] : []));
    await db.query('COMMIT');
    if (unassignedBranch) {
      await logException(pool, code, Number((ins.rows[0] || {}).punch_id) || null, dec.punchType, Object.assign({}, ev, { reason: 'UNASSIGNED_BRANCH' }),
        { message: `Punch at ${ev.branch || 'a branch'} which is not one of today's duty slots (${slotCtx.slots.map((x) => x.branch).join(', ')}).`, slotBranches: slotCtx.slots.map((x) => x.branch) }).catch(() => {});
    }
    const row = ins.rows[0] || {};
    return { status: 201, body: { ok: true, punchId: Number(row.punch_id), type: dec.punchType, seqNo: dec.seqNo, workDate, serverTimeIst: fmtIst(row.server_ts || new Date()), branch: ev.branch, distanceM: ev.distanceM, slotId: slotMatch ? slotMatch.slotId : null, unassignedBranch, message: `${dec.punchType === 'IN' ? 'Punched IN' : 'Punched OUT'} at ${fmtIst(row.server_ts || new Date()).slice(11)} (server time)${slotMatch ? ` · duty slot ${ev.branch} ${String(Math.floor(slotMatch.startMin / 60)).padStart(2, '0')}:${String(slotMatch.startMin % 60).padStart(2, '0')}–${String(Math.floor(slotMatch.endMin / 60)).padStart(2, '0')}:${String(slotMatch.endMin % 60).padStart(2, '0')}` : ''}${unassignedBranch ? ' · ⚠ not an assigned duty branch today — sent to HR for review' : ''}.` } };
  } catch (e) {
    try { await db.query('ROLLBACK'); } catch (_e) {}
    if (/PULSE_MONTH_LOCKED/.test(String(e && e.message))) return reject({ reason: 'MONTH_LOCKED' }, 423, 'This month is locked by HR.');
    if (e && e.code === '23505') return reject(Object.assign({}, ev, { reason: 'SEQUENCE' }), 409, 'Duplicate punch blocked.', extra);
    throw e;
  } finally { if (client && client.release) client.release(); }
}

// ============================================================================
// Regularization apply (shared by ESS request approval and HR manual entry) — non-destructive
// ============================================================================
async function applyRegularizationV12145(db, reg, by, empRow) {
  const code = reg.employee_code;
  const wd = ymdOf(reg.work_date);
  await db.query('/*q:punch_lock*/ SELECT pg_advisory_xact_lock(hashtext($1))', [`pulse-punch:${code}`]);
  const cur = await db.query(`/*q:punch_today*/ SELECT * FROM pulse_attendance_punches WHERE employee_code = $1 AND work_date = $2::date AND status = 'ACCEPTED' ORDER BY seq_no`, [code, wd]);
  const lite = (cur.rows || []).map((r) => punchRowToLite(r, wd));
  const firstIn = lite.find((p) => p.punchType === 'IN');
  const lastOut = lite.slice().reverse().find((p) => p.punchType === 'OUT');
  const inMin = reg.requested_in != null ? timeToMin(reg.requested_in) : firstIn ? firstIn.rel : null;
  let outMin = reg.requested_out != null ? timeToMin(reg.requested_out) : lastOut ? lastOut.rel : null;
  if (inMin == null) throw Object.assign(new Error('Regularization needs an IN time (no IN punch exists).'), { http: 400 });
  if (outMin != null && outMin <= inMin) outMin += 1440; // overnight OUT
  if (outMin != null && outMin - inMin > 20 * 60) throw Object.assign(new Error('IN → OUT span cannot exceed 20 hours.'), { http: 400 });
  for (const p of cur.rows || []) {
    await db.query(`/*q:punch_void*/ UPDATE pulse_attendance_punches SET status = 'VOIDED', void_reason = $2, voided_by = $3, voided_at = NOW() WHERE punch_id = $1`,
      [p.punch_id, `REGULARIZATION ${reg.regularization_id}`, by]);
  }
  const base = istMidnightMs(wd);
  const ins = async (type, seq, min) => db.query(`/*q:punch_reg_insert*/ INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, seq_no, status, source, effective_ts, geofence_ok, created_by, regularization_id)
    VALUES ($1,$2::date,$3,$4,'ACCEPTED','REGULARIZATION',$5,FALSE,$6,$7)`, [code, wd, type, seq, new Date(base + min * 60000).toISOString(), by, reg.regularization_id]);
  await ins('IN', 1, inMin);
  if (outMin != null) await ins('OUT', 2, outMin);
  return { inTime: minToHhmm(inMin), outTime: outMin == null ? '' : minToHhmm(outMin), voided: (cur.rows || []).length };
}

// ============================================================================
// Reports (9) — rows builders
// ============================================================================
const R_COLS = {
  'daily-attendance': [['employeeCode', 'Emp Code'], ['fullName', 'Name', 18], ['branch', 'Branch', 18], ['shift', 'Shift', 10], ['status', 'Status', 5], ['firstIn', 'First IN', 6], ['lastOut', 'Last OUT', 6], ['workedHrs', 'Worked h', 6], ['late', 'Late', 4], ['early', 'Early', 4], ['missingPunch', 'Missing', 5], ['otMin', 'OT min', 5], ['evidence', 'Selfie+GPS', 7]],
  'monthly-attendance': [['employeeCode', 'Emp Code'], ['fullName', 'Name', 18], ['branch', 'Branch', 16], ['P', 'P', 3], ['HD', 'HD', 3], ['WFH', 'WFH', 4], ['A', 'A', 3], ['L', 'L', 3], ['WO', 'WO', 3], ['H', 'H', 3], ['PND', 'PND', 3], ['lates', 'Late', 3], ['earlies', 'Early', 3], ['workedHrs', 'Worked h', 5], ['days', 'Day codes', 40]],
  'late-early': [['date', 'Date', 8], ['employeeCode', 'Emp Code'], ['fullName', 'Name', 18], ['branch', 'Branch', 16], ['shift', 'Shift', 10], ['firstIn', 'First IN', 6], ['lastOut', 'Last OUT', 6], ['kind', 'Late/Early', 7], ['minutes', 'Minutes', 5]],
  'missing-punch': [['date', 'Date', 8], ['employeeCode', 'Emp Code'], ['fullName', 'Name', 18], ['branch', 'Branch', 16], ['firstIn', 'IN', 6], ['pendingRegularization', 'Reg. pending', 6]],
  leave: [['leaveId', 'Leave ID', 12], ['employeeCode', 'Emp Code'], ['fullName', 'Name', 16], ['branch', 'Branch', 14], ['leaveType', 'Type', 4], ['fromDate', 'From', 8], ['toDate', 'To', 8], ['days', 'Days', 4], ['status', 'Status', 8], ['reason', 'Reason', 20], ['decidedBy', 'Decided by', 14]],
  regularization: [['regularizationId', 'Reg ID', 12], ['employeeCode', 'Emp Code'], ['fullName', 'Name', 16], ['workDate', 'Date', 8], ['originalPunches', 'Original', 14], ['requestedIn', 'Req IN', 5], ['requestedOut', 'Req OUT', 5], ['reason', 'Reason', 18], ['status', 'Status', 8], ['decidedBy', 'Decided by', 14]],
  'geofence-exceptions': [['attemptedAtIst', 'When (IST)', 11], ['employeeCode', 'Emp Code'], ['fullName', 'Name', 16], ['branch', 'Branch', 14], ['punchType', 'Type', 4], ['reason', 'Reason', 14], ['distanceM', 'Distance m', 6], ['accuracyM', 'Accuracy m', 6], ['latLng', 'Lat, Lng', 14], ['reviewed', 'Reviewed', 10]],
  'hr-helpdesk': [['ticketId', 'Ticket', 12], ['employeeCode', 'Emp Code'], ['fullName', 'Name', 16], ['category', 'Category', 9], ['subject', 'Subject', 22], ['status', 'Status', 8], ['createdAtIst', 'Created', 11], ['replies', 'Replies', 4]],
  'payroll-export': [['employeeCode', 'Emp Code'], ['fullName', 'Name', 16], ['branch', 'Branch', 14], ['status', 'Slip', 6], ['monthDays', 'Days', 3], ['presentDays', 'Present', 4], ['paidOffs', 'Paid offs', 4], ['latePenaltyDays', 'Late pen.', 4], ['payableDays', 'Payable', 4], ['baseSalaryRs', 'Base Rs', 7], ['petrolAllowanceRs', 'Petrol Rs', 6], ['incentiveRs', 'Incentive Rs', 6], ['advanceDedRs', 'Advance Rs', 6], ['pfEsiDedRs', 'PF/ESI Rs', 6], ['netPayableRs', 'Net Rs', 7]]
};
const REPORT_TITLES_V12145 = {
  'daily-attendance': '1. Daily Attendance', 'monthly-attendance': '2. Monthly Attendance', 'late-early': '3. Late / Early',
  'missing-punch': '4. Missing Punch', leave: '5. Leave', regularization: '6. Regularization', 'geofence-exceptions': '7. Geofence Exception',
  'hr-helpdesk': '8. HR Help Desk', 'payroll-export': '9. Payroll Export'
};
function reportColumnsV12145(key) { return (R_COLS[key] || []).map(([k, label, width]) => ({ key: k, label, width })); }

async function activeEmployees(db, branch) {
  const r = await db.query(`/*q:emp_active*/ SELECT * FROM pulse_employees WHERE status = 'ACTIVE' AND ($1 = '' OR branch = $1) ORDER BY branch, full_name`, [cleanStr(branch)]);
  return r.rows || [];
}
async function attendanceGrid(db, branch, from, to) {
  const emps = await activeEmployees(db, branch);
  const ctx = await loadRangeContext(db, emps.map((e) => e.employee_code), from, to);
  const sh = await shiftsById(db);
  const grid = [];
  for (const e of emps) {
    const def = e.shift_id ? sh.get(e.shift_id) : null;
    for (let d = from; d <= to; d = addDays(d, 1)) grid.push({ emp: e, ymd: d, day: dayFromContext(ctx, e, d, def), shift: def, ctx });
  }
  return { emps, ctx, grid, shifts: sh };
}
function hrs(min) { return Math.round((Number(min || 0) / 60) * 100) / 100; }

async function buildReportV12145(db, key, q) {
  const branch = cleanStr(q.branch);
  const today = istParts(Date.now()).ymd;
  const from = isYmd(q.from) ? q.from : isYm(q.month) ? `${q.month}-01` : today;
  const to = isYmd(q.to) ? q.to : isYm(q.month) ? `${q.month}-${String(daysInMonth(q.month)).padStart(2, '0')}` : from;
  if (to < from || (Date.parse(to) - Date.parse(from)) / 86400000 > 92) throw Object.assign(new Error('Date range must be 0–92 days.'), { http: 400 });
  const title = REPORT_TITLES_V12145[key];
  const subtitle = `${from === to ? from : `${from} → ${to}`}${branch ? ' · ' + branch : ' · all branches'}`;
  let rows = [];
  if (key === 'daily-attendance') {
    const g = await attendanceGrid(db, branch, from, from);
    rows = g.grid.map(({ emp, day, shift, ctx }) => {
      const ps = ctx.punches.get(`${emp.employee_code}|${from}`) || [];
      return { employeeCode: emp.employee_code, fullName: emp.full_name, branch: emp.branch, shift: shift ? shift.shiftId : '-', status: day.code || '-', firstIn: minToHhmm(day.firstIn), lastOut: minToHhmm(day.lastOut), workedHrs: hrs(day.workedMin), late: day.late ? 'Y' : '', early: day.early ? 'Y' : '', missingPunch: day.missingPunch ? 'Y' : '', otMin: day.otMin || 0, evidence: ps.length ? (ps.every((p) => p.source !== 'ESS' || (p.hasSelfie && p.geofenceOk)) ? 'OK' : 'CHECK') : '' };
    });
  } else if (key === 'monthly-attendance' || key === 'late-early' || key === 'missing-punch') {
    const g = await attendanceGrid(db, branch, from, to);
    if (key === 'monthly-attendance') {
      const by = new Map();
      for (const { emp, day } of g.grid) {
        const k = emp.employee_code;
        if (!by.has(k)) by.set(k, { employeeCode: k, fullName: emp.full_name, branch: emp.branch, P: 0, HD: 0, WFH: 0, A: 0, L: 0, WO: 0, H: 0, PND: 0, lates: 0, earlies: 0, worked: 0, codes: [] });
        const o = by.get(k);
        if (o[day.code] != null) o[day.code] += 1;
        if (day.late) o.lates += 1;
        if (day.early) o.earlies += 1;
        o.worked += day.workedMin;
        o.codes.push(day.code || '-');
      }
      rows = Array.from(by.values()).map((o) => Object.assign(o, { workedHrs: hrs(o.worked), days: o.codes.join(' ') }));
    } else if (key === 'late-early') {
      for (const { emp, ymd, day, shift } of g.grid) {
        if (!shift) continue;
        const endRel = shift.isOvernight ? shift.endMin + 1440 : shift.endMin;
        if (day.late) rows.push({ date: ymd, employeeCode: emp.employee_code, fullName: emp.full_name, branch: emp.branch, shift: shift.shiftId, firstIn: minToHhmm(day.firstIn), lastOut: minToHhmm(day.lastOut), kind: 'LATE', minutes: Math.round(day.firstIn - shift.startMin) });
        if (day.early) rows.push({ date: ymd, employeeCode: emp.employee_code, fullName: emp.full_name, branch: emp.branch, shift: shift.shiftId, firstIn: minToHhmm(day.firstIn), lastOut: minToHhmm(day.lastOut), kind: 'EARLY', minutes: Math.round(endRel - day.lastOut) });
      }
    } else {
      for (const { emp, ymd, day, ctx } of g.grid) {
        if (day.missingPunch) rows.push({ date: ymd, employeeCode: emp.employee_code, fullName: emp.full_name, branch: emp.branch, firstIn: minToHhmm(day.firstIn), pendingRegularization: ctx.regs.has(`${emp.employee_code}|${ymd}`) ? 'Y' : '' });
      }
    }
  } else if (key === 'leave') {
    const r = await db.query(`/*q:rep_leave*/ SELECT l.*, e.full_name, e.branch FROM pulse_leaves l JOIN pulse_employees e ON e.employee_code = l.employee_code
      WHERE l.from_date <= $2::date AND l.to_date >= $1::date AND ($3 = '' OR e.branch = $3) ORDER BY l.from_date, e.full_name`, [from, to, branch]);
    rows = (r.rows || []).map((l) => ({ leaveId: l.leave_id, employeeCode: l.employee_code, fullName: l.full_name, branch: l.branch, leaveType: l.leave_type, fromDate: ymdOf(l.from_date), toDate: ymdOf(l.to_date), days: Number(l.days), status: l.status, reason: l.reason, decidedBy: cleanStr(l.decided_by) }));
  } else if (key === 'regularization') {
    const r = await db.query(`/*q:rep_reg*/ SELECT g.*, e.full_name FROM pulse_regularizations g JOIN pulse_employees e ON e.employee_code = g.employee_code
      WHERE g.work_date BETWEEN $1::date AND $2::date AND ($3 = '' OR e.branch = $3) ORDER BY g.work_date, e.full_name`, [from, to, branch]);
    rows = (r.rows || []).map((g) => ({ regularizationId: g.regularization_id, employeeCode: g.employee_code, fullName: g.full_name, workDate: ymdOf(g.work_date), originalPunches: (g.original_json || []).map((p) => `${p.type} ${p.at}`).join(', ') || 'none', requestedIn: cleanStr(g.requested_in).slice(0, 5), requestedOut: cleanStr(g.requested_out).slice(0, 5), reason: g.reason, status: g.status, decidedBy: cleanStr(g.decided_by) }));
  } else if (key === 'geofence-exceptions') {
    const r = await db.query(`/*q:rep_geo*/ SELECT x.*, e.full_name, e.branch FROM pulse_geofence_exceptions x JOIN pulse_employees e ON e.employee_code = x.employee_code
      WHERE (x.attempted_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN $1::date AND $2::date AND ($3 = '' OR e.branch = $3) ORDER BY x.attempted_at DESC LIMIT 5000`, [from, to, branch]);
    rows = (r.rows || []).map((x) => ({ exceptionId: Number(x.exception_id), attemptedAtIst: fmtIst(x.attempted_at), employeeCode: x.employee_code, fullName: x.full_name, branch: x.branch, punchType: cleanStr(x.punch_type), reason: x.reason, distanceM: x.distance_m == null ? '' : Number(x.distance_m), accuracyM: x.accuracy_m == null ? '' : Number(x.accuracy_m), latLng: x.lat == null ? '' : `${Number(x.lat).toFixed(5)}, ${Number(x.lng).toFixed(5)}`, reviewed: x.reviewed_by ? `${x.reviewed_by}` : '' }));
  } else if (key === 'hr-helpdesk') {
    const r = await db.query(`/*q:rep_tickets*/ SELECT t.*, e.full_name FROM pulse_hr_tickets t JOIN pulse_employees e ON e.employee_code = t.employee_code
      WHERE (t.created_at AT TIME ZONE 'Asia/Kolkata')::date BETWEEN $1::date AND $2::date AND ($3 = '' OR e.branch = $3) ORDER BY t.created_at DESC`, [from, to, branch]);
    rows = (r.rows || []).map((t) => ({ ticketId: t.ticket_id, employeeCode: t.employee_code, fullName: t.full_name, category: t.category, subject: t.subject, status: t.status, createdAtIst: fmtIst(t.created_at), replies: (t.replies || []).length }));
  } else if (key === 'payroll-export') {
    const ym = from.slice(0, 7);
    rows = (await payrollRowsV12145(db, ym, branch)).rows;
    return { title, subtitle: `${ym}${branch ? ' · ' + branch : ''}`, columns: reportColumnsV12145(key), rows };
  }
  return { title, subtitle, columns: reportColumnsV12145(key), rows };
}

// ============================================================================
// Payroll
// ============================================================================
async function computeMonthForEmployees(db, ym, branch, codesFilter) {
  const from = `${ym}-01`; const to = `${ym}-${String(daysInMonth(ym)).padStart(2, '0')}`;
  const g = await attendanceGrid(db, branch, from, to);
  const out = new Map();
  for (const { emp, ymd, day, shift } of g.grid) {
    if (codesFilter && !codesFilter.has(emp.employee_code)) continue;
    const k = emp.employee_code;
    if (!out.has(k)) out.set(k, { emp, present: 0, paidLeave: 0, holidays: 0, weeklyOffs: 0, lates: 0, sundays: 0, presentNonSun: 0, holidaysNonSun: 0, sundayWorked: [] });
    const o = out.get(k);
    const wo = (shift ? shift.weeklyOff : ['SUN']).includes(dowOf(ymd));
    if (wo) o.weeklyOffs += 1;
    // v12.1.65 constitution counters (used only when the CMD payroll rules are ON)
    const isSun = dowOf(ymd) === 'SUN';
    // v12.1.68: WFH pays half a day, the same weight as HD.
    const half = day.code === 'HD' || day.code === 'WFH';
    if (isSun) { o.sundays += 1; if (day.code === 'P' || half) o.sundayWorked.push({ ymd, days: half ? 0.5 : 1 }); }
    else { if (day.code === 'P') o.presentNonSun += 1; else if (half) o.presentNonSun += 0.5; if (day.code === 'H') o.holidaysNonSun += 1; }
    if (day.code === 'P') o.present += 1; else if (half) o.present += 0.5;
    if (day.code === 'WFH') o.wfhDays = (o.wfhDays || 0) + 1;
    if (day.code === 'H') o.holidays += 1;
    if (day.late) o.lates += 1;
    if (day.early) o.lates += 1;
    if (day.code === 'L') {
      const leave = (g.ctx.leaves.get(k) || []).find((l) => l.status === 'APPROVED' && l.from <= ymd && l.to >= ymd);
      if (leave && leave.type !== 'LWP') o.paidLeave += 1;
    }
  }
  return out;
}
async function payrollRowsV12145(db, ym, branch) {
  const slips = await db.query(`/*q:slips_month*/ SELECT s.*, e.full_name, e.branch FROM pulse_salary_slips s JOIN pulse_employees e ON e.employee_code = s.employee_code
    WHERE s.year_month = $1 AND ($2 = '' OR e.branch = $2) ORDER BY e.branch, e.full_name`, [ym, cleanStr(branch)]);
  return { source: 'slips', rows: (slips.rows || []).map(slipRowToApi) };
}
function slipRowToApi(s) {
  return {
    slipId: s.slip_id, employeeCode: s.employee_code, fullName: cleanStr(s.full_name), branch: cleanStr(s.branch), yearMonth: s.year_month, status: s.status,
    monthDays: Number(s.month_days), presentDays: Number(s.present_days), paidLeaveDays: Number(s.paid_leave_days), holidayDays: Number(s.holiday_days),
    paidOffs: Number(s.paid_offs), latesCount: Number(s.lates_count), latePenaltyDays: Number(s.late_penalty_days), payableDays: Number(s.payable_days),
    baseSalaryRs: Number(s.base_salary_rs), earnedBaseRs: s.calc_json && s.calc_json.earnedBaseRs != null ? Number(s.calc_json.earnedBaseRs) : null,
    petrolAllowanceRs: Number(s.petrol_allowance_rs), incentiveRs: Number(s.incentive_rs), advanceDedRs: Number(s.advance_ded_rs), pfEsiDedRs: Number(s.pf_esi_ded_rs),
    netPayableRs: Number(s.net_payable_rs), generatedAtIst: fmtIst(s.generated_at), publishedAtIst: fmtIst(s.published_at), publishedBy: cleanStr(s.published_by)
  };
}
/** v12.1.65 CMD payroll rules (only when samyak_v12163_settings.pulse_constitution_payroll_v12165 = ON). */
async function constitutionInputsV12165(db, ym) {
  const out = { on: false, flags: new Set(), advances: new Map() };
  try {
    const r = await db.query(`/*q:v12165_setting*/ SELECT value FROM samyak_v12163_settings WHERE key = 'pulse_constitution_payroll_v12165'`);
    out.on = Boolean(r.rows && r.rows[0] && String(r.rows[0].value).toUpperCase() === 'ON');
  } catch (_e) { out.on = false; }
  if (!out.on) return out;
  const from = `${ym}-01`; const to = `${ym}-${String(daysInMonth(ym)).padStart(2, '0')}`;
  try {
    const f = await db.query(`/*q:v12165_extra*/ SELECT employee_code, to_char(work_date, 'YYYY-MM-DD') AS d FROM samyak_v12165_extra_day_flags WHERE work_date BETWEEN $1::date AND $2::date`, [from, to]);
    for (const x of f.rows || []) out.flags.add(`${x.employee_code}|${x.d}`);
    const a = await db.query(`/*q:v12165_adv*/ SELECT employee_code, SUM(amount_rs)::numeric AS amt FROM samyak_v12165_staff_advances
       WHERE status = 'APPROVED_TO_DEDUCT' AND (deduct_month IS NULL OR deduct_month = $1) AND employee_code <> '' GROUP BY 1`, [ym]);
    for (const x of a.rows || []) out.advances.set(x.employee_code, Number(x.amt || 0));
  } catch (_e) { /* tables not there yet: rules still apply, no flags / advances */ }
  return out;
}
function computeConstitutionSlipV12165(i) {
  const monthDays = daysInMonth(i.ym);
  const a = i.a;
  let extraPaid = 0; let extraUnflagged = 0;
  for (const w of a.sundayWorked || []) { if (i.flags.has(`${i.code}|${w.ymd}`)) extraPaid += w.days; else extraUnflagged += w.days; }
  const latePenalty = Math.floor(Number(a.lates || 0) / 5);
  // Flagged extra days are paid on top (never lost to the month cap).
  const payable = Math.max(0, Math.min(monthDays, Number(a.presentNonSun || 0) + Number(a.sundays || 0) + Number(a.holidaysNonSun || 0) - latePenalty)) + extraPaid;
  const base = Number(i.baseSalaryRs || 0);
  const earned = (base * payable) / monthDays;
  const net = Math.round(earned + Number(i.petrolAllowanceRs || 0) + Number(i.incentiveRs || 0) - Number(i.advanceDedRs || 0) - Number(i.pfEsiDedRs || 0));
  return { monthDays, presentDays: Number(a.presentNonSun || 0) + extraPaid, paidLeaveDays: 0, holidayDays: Number(a.holidaysNonSun || 0), paidOffs: Number(a.sundays || 0), latesCount: Number(a.lates || 0),
    latePenaltyDays: latePenalty, payableDays: Math.round(payable * 10) / 10, earnedBaseRs: Math.round(earned * 100) / 100, netPayableRs: net,
    sundaysOff: Number(a.sundays || 0), extraDaysPaid: extraPaid, extraDaysUnflagged: extraUnflagged };
}

async function generateSlipsV12145(db, ym, by) {
  if (!(await isMonthLocked(db, `${ym}-01`))) throw Object.assign(new Error(`Lock ${ym} before generating salary slips (attendance must be final).`), { http: 409, code: 'MONTH_NOT_LOCKED' });
  const master = await db.query(`/*q:salary_master_all*/ SELECT m.* FROM pulse_salary_master m JOIN pulse_employees e ON e.employee_code = m.employee_code WHERE e.status = 'ACTIVE'`);
  const byCode = new Map((master.rows || []).map((m) => [m.employee_code, m]));
  const month = await computeMonthForEmployees(db, ym, '', new Set(byCode.keys()));
  const existing = await db.query('/*q:slips_existing*/ SELECT employee_code, status, incentive_rs, advance_ded_rs FROM pulse_salary_slips WHERE year_month = $1', [ym]);
  const ex = new Map((existing.rows || []).map((s) => [s.employee_code, s]));
  const con = await constitutionInputsV12165(db, ym);
  let drafted = 0; let skippedPublished = 0;
  for (const [code, m] of byCode) {
    const prev = ex.get(code);
    if (prev && prev.status === 'PUBLISHED') { skippedPublished += 1; continue; }
    const a = month.get(code) || { present: 0, paidLeave: 0, holidays: 0, weeklyOffs: 0, lates: 0, sundays: 0, presentNonSun: 0, holidaysNonSun: 0, sundayWorked: [] };
    const advanceDed = con.on ? Math.max(prev ? Number(prev.advance_ded_rs || 0) : 0, Number(con.advances.get(code) || 0)) : (prev ? prev.advance_ded_rs : 0);
    const calc = con.on
      ? computeConstitutionSlipV12165({ ym, a, flags: con.flags, code, baseSalaryRs: m.base_salary_rs, petrolAllowanceRs: m.petrol_allowance_rs, incentiveRs: prev ? prev.incentive_rs : 0, advanceDedRs: advanceDed, pfEsiDedRs: m.pf_esi_ded_rs })
      : computeSlipV12145({ monthDays: daysInMonth(ym), weeklyOffDays: a.weeklyOffs, presentDays: a.present, paidLeaveDays: a.paidLeave, holidayDays: a.holidays, lates: a.lates,
        baseSalaryRs: m.base_salary_rs, petrolAllowanceRs: m.petrol_allowance_rs, incentiveRs: prev ? prev.incentive_rs : 0, advanceDedRs: prev ? prev.advance_ded_rs : 0, pfEsiDedRs: m.pf_esi_ded_rs });
    await db.query(`/*q:slip_upsert*/ INSERT INTO pulse_salary_slips (slip_id, employee_code, year_month, status, month_days, present_days, paid_leave_days, holiday_days, paid_offs, lates_count, late_penalty_days, payable_days,
        base_salary_rs, petrol_allowance_rs, incentive_rs, advance_ded_rs, pf_esi_ded_rs, net_payable_rs, calc_json, generated_by)
      VALUES ($1,$2,$3,'DRAFT',$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18::jsonb,$19)
      ON CONFLICT (employee_code, year_month) DO UPDATE SET month_days = EXCLUDED.month_days, present_days = EXCLUDED.present_days, paid_leave_days = EXCLUDED.paid_leave_days,
        holiday_days = EXCLUDED.holiday_days, paid_offs = EXCLUDED.paid_offs, lates_count = EXCLUDED.lates_count, late_penalty_days = EXCLUDED.late_penalty_days,
        payable_days = EXCLUDED.payable_days, base_salary_rs = EXCLUDED.base_salary_rs, petrol_allowance_rs = EXCLUDED.petrol_allowance_rs, pf_esi_ded_rs = EXCLUDED.pf_esi_ded_rs,
        net_payable_rs = EXCLUDED.net_payable_rs, calc_json = EXCLUDED.calc_json, generated_by = EXCLUDED.generated_by, generated_at = NOW()
      WHERE pulse_salary_slips.status = 'DRAFT'`,
    [`PS-${ym}-${code}`, code, ym, calc.monthDays, calc.presentDays, calc.paidLeaveDays, calc.holidayDays, calc.paidOffs, calc.latesCount, calc.latePenaltyDays, calc.payableDays,
      Number(m.base_salary_rs), Number(m.petrol_allowance_rs), prev ? Number(prev.incentive_rs) : 0, Number(advanceDed || 0), Number(m.pf_esi_ded_rs), calc.netPayableRs,
      JSON.stringify(con.on
        ? { earnedBaseRs: calc.earnedBaseRs, sundaysOff: calc.sundaysOff, extraDaysPaid: calc.extraDaysPaid, extraDaysUnflagged: calc.extraDaysUnflagged, advanceFromRequestsRs: Number(con.advances.get(code) || 0), formula: 'CMD rules: base × (present Mon–Sat + Sundays + festival holidays + flagged extra days − 1 day per 5 lates) / monthDays + petrol + incentive − advance − pfEsi; no paid leave' }
        : { earnedBaseRs: calc.earnedBaseRs, weeklyOffDays: a.weeklyOffs, formula: 'v660: base × (present + paidLeave + holidays + paidOffs − latePenalty) / monthDays + petrol + incentive − advance − pfEsi' }), by]);
    if (con.on && con.advances.get(code)) {
      await db.query(`/*q:adv_link_month*/ UPDATE samyak_v12165_staff_advances SET deduct_month = $2, updated_at = NOW() WHERE employee_code = $1 AND status = 'APPROVED_TO_DEDUCT' AND deduct_month IS NULL`, [code, ym]).catch(() => {});
    }
    drafted += 1;
  }
  return { yearMonth: ym, drafted, skippedPublished };
}

// ============================================================================
// Guide (Rakesh top-right button)
// ============================================================================
const GUIDE_V12145 = {
  videoUrl: '/portal-cdn/v260/samyak-pulse-hr-guide-v12127.webm',
  videoNote: 'Recorded for v12.1.27 (Hinglish). The walkthrough below follows the v12.1.45 cockpit.',
  walkthrough: [
    { tab: 'dashboard', title: 'Daily KPIs', text: 'Start every morning here: Present / Absent / Leave / Late / Early / Missing Punch / Pending Approvals for today. Click a row to see the selfie + GPS evidence.' },
    { tab: 'approvals', title: 'Leave & Regularization', text: 'Approve or reject pending requests. Each one is also a task in ✅ Tasks → My Tasks. Original vs requested punches are shown side by side.' },
    { tab: 'employees', title: 'Employee Master', text: 'Add / edit staff, set DOB (needed for first ESS login), issue a one-time reset code, import or export Excel.' },
    { tab: 'shifts', title: 'Shifts', text: 'Create shifts (overnight allowed) with late / early grace, half-day, OT rules; assign with an effective date — history is kept.' },
    { tab: 'duty', title: 'Multi-Branch Duty (CMD / Rakesh)', text: 'v12.1.71: give one employee several branch duty slots on a date (+ Add Another Branch / Time Slot). Overlaps are blocked unless CMD / Rakesh approve with a reason; each slot gets its own punch IN / OUT; travel is not work time unless approved; export 1 row per slot. Staff without slots keep their normal shift.' },
    { tab: 'geofences', title: 'Geofences', text: 'Each branch can have several geofences. Use “My location” at the branch to pin it. Rejected punches appear in the exception / spoof log.' },
    { tab: 'monthlock', title: 'Month-end lock', text: 'Lock the month after approvals are done. Locked months block attendance edits. Unlock needs a reason and is logged forever.' },
    { tab: 'salary', title: 'Salary (Payroll only)', text: 'Generate DRAFT slips after locking the month, review incentive / advance, then Publish. Staff only see PUBLISHED slips.' },
    { tab: 'reports', title: '9 Reports', text: 'Download Excel, CSV or PDF for any date range and branch.' }
  ]
};
function roleGuideSectionsV12145(role) {
  const s = [
    { heading: 'Every morning (10 min)', bullets: ['Open Samyak Pulse → Dashboard. Check Absent, Late and Missing Punch for today.', 'Open any row to see the selfie and GPS distance from the branch geofence.', 'Exceptions tab: review rejected punches (outside geofence, mock location, weak GPS) — mark reviewed with a note.'] },
    { heading: 'Approvals (Leave & Regularization)', bullets: ['Approvals tab lists every pending leave and regularization. They also appear in ✅ Tasks → My Tasks.', 'Regularization shows ORIGINAL punches next to REQUESTED times. Approving voids the old punches (kept for audit) and records the corrected ones.', 'Paid leave reduces the leave balance; if the balance is short, approve as LWP or reject.'] },
    { heading: 'Staff, shifts and geofences', bullets: ['Employees: set DOB before a new joiner logs in to ESS (Employee Code + DOB, then they must set a password).', 'Forgot password: open the Help Desk reset ticket → Employees → Issue reset code → tell the employee the code (valid 24 h).', 'Shifts: overnight shifts are allowed; assign with an effective date — old assignments stay in history.', 'Geofences: stand at the branch, press “Use my location”, keep radius 100 m unless the building is large.'] },
    { heading: 'Month-end close', bullets: ['After all approvals: Month Lock → Lock month. Nobody can change attendance for a locked month.', 'Unlock only if essential: a reason is mandatory and is stored permanently.'] },
    { heading: 'Reports', bullets: ['Reports tab: Daily, Monthly, Late/Early, Missing Punch, Leave, Regularization, Geofence Exception, HR Help Desk' + (role && role.canPayroll ? ', Payroll Export' : '') + ' — Excel, CSV or PDF.'] }
  ];
  if (role && role.canPayroll) s.splice(4, 0, { heading: 'Payroll (CMD / Rakesh / Payroll only)', bullets: ['Salary → Generate DRAFT slips for the locked month (formula: base × payable days ÷ month days + petrol + incentive − advance − PF/ESI; 5 lates = 1 day; paid weekly offs = min(Sundays, present ÷ 4.5)).', 'Edit incentive / advance on DRAFT slips, then Publish. Published slips cannot change and become visible to the employee in ESS.', 'Salary revisions are permanent history (who, when, old → new, reason).'] });
  s.push({ heading: 'Rules that never bend', bullets: ['Server time only — phone clocks are ignored. Punches are never deleted.', 'Salary, slips and payroll export are blocked (403) for Monika, Priyanka, branches, counsellors, franchise and partners.'] });
  return s;
}

// ============================================================================
// ESS page
// ============================================================================
function essPageHtmlV12145() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Samyak Pulse — Employee Self-Service</title><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0f172a">
<link rel="icon" href="/favicon.ico"></head><body><div id="pulseEssRoot">Loading Samyak Pulse…</div>
<script defer src="/portal-cdn/v260/samyak-v12145-pulse-ess.js?v=12171"></script></body></html>`;
}

// ============================================================================
// Routes
// ============================================================================
function mountV12145PulseRoutes(app, deps = {}) {
  if (process.env.SAMYAK_V12145_PULSE === '0') return;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const P = '/api/v12145/pulse';
  const wrap = (fn) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = getPool();
    if (!hasPool(pool)) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try { return await fn(req, res, pool); } catch (e) {
      const msg = cleanStr(e && e.message);
      if (e && e.code === '42P01') return res.status(503).json({ ok: false, code: 'PULSE_NOT_PROVISIONED', error: 'Samyak Pulse tables are not provisioned yet (migration v12145/001 pending).' });
      if (/PULSE_MONTH_LOCKED/.test(msg)) return res.status(423).json({ ok: false, code: 'MONTH_LOCKED', error: 'That month is locked by HR.' });
      if (e && e.http) return res.status(e.http).json({ ok: false, code: e.code, error: msg });
      if (e && e.code === '23505') return res.status(409).json({ ok: false, code: 'DUPLICATE', error: 'Duplicate request blocked.' });
      if (e && e.code === '23514') return res.status(409).json({ ok: false, code: 'RULE_VIOLATION', error: 'Blocked by a data rule.' });
      return res.status(500).json({ ok: false, error: `v12.1.45: ${msg.slice(0, 160)}` });
    }
  };

  // ---------------- ESS page ----------------
  app.get(['/pulse/ess', '/pulse/ess/'], (_req, res) => { res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex'); res.type('html').send(essPageHtmlV12145()); });
  app.get('/ess', (_req, res) => res.redirect(302, '/pulse/ess'));

  // ---------------- ESS auth ----------------
  const essCsrf = (req, res) => {
    if (cleanStr(req.headers['x-requested-with']) !== 'pulse-ess') { res.status(403).json({ ok: false, code: 'CSRF', error: 'Missing ESS request header.' }); return false; }
    return true;
  };
  app.post(`${P}/ess/first-login`, wrap(async (req, res, pool) => {
    if (!essCsrf(req, res)) return undefined;
    const code = cleanStr(req.body && req.body.employeeCode).toUpperCase();
    const dob = normalizeDobV12145(req.body && req.body.dob);
    const emp = /^SMYK[0-9]{3,}$/.test(code) ? await getEmployeeRow(pool, code) : null;
    if (!emp || emp.status !== 'ACTIVE') { await authEvent(pool, code, 'FIRST_LOGIN', false, 'unknown_or_inactive', req); return res.status(401).json({ ok: false, code: 'INVALID', error: 'Employee code or date of birth is not correct.' }); }
    if (isLocked(emp)) return res.status(423).json({ ok: false, code: 'LOCKED', error: `Too many attempts. Try again after ${LOCKOUT_MINUTES} minutes or contact HR.` });
    if (emp.password_hash) { await authEvent(pool, code, 'FIRST_LOGIN', false, 'already_registered', req); return res.status(409).json({ ok: false, code: 'ALREADY_REGISTERED', error: 'You are already registered. Log in with your password, or use Forgot password.' }); }
    if (!emp.dob_hash) return res.status(409).json({ ok: false, code: 'DOB_NOT_ON_FILE', error: 'Your date of birth is not on file yet. Ask HR (Rakesh) to add it, then try again.' });
    if (!dob || !verifySecretV12145(dob, emp.dob_hash)) {
      await registerFailure(pool, code); await authEvent(pool, code, 'FIRST_LOGIN', false, 'dob_mismatch', req);
      return res.status(401).json({ ok: false, code: 'INVALID', error: 'Employee code or date of birth is not correct.' });
    }
    await pool.query('/*q:auth_reset_fail*/ UPDATE pulse_employees SET failed_attempts = 0, locked_until = NULL WHERE employee_code = $1', [code]);
    await createEssSession(pool, res, code, 'CHANGE_PASSWORD_ONLY', req.headers['user-agent']);
    await authEvent(pool, code, 'FIRST_LOGIN', true, 'dob_verified', req);
    return res.json({ ok: true, mustChangePassword: true, employeeCode: code, fullName: emp.full_name });
  }));
  app.post(`${P}/ess/login`, wrap(async (req, res, pool) => {
    if (!essCsrf(req, res)) return undefined;
    const code = cleanStr(req.body && req.body.employeeCode).toUpperCase();
    const pw = String((req.body && req.body.password) || '');
    const emp = /^SMYK[0-9]{3,}$/.test(code) ? await getEmployeeRow(pool, code) : null;
    if (!emp || emp.status !== 'ACTIVE' || !emp.password_hash) { await authEvent(pool, code, 'LOGIN', false, 'unknown_or_unregistered', req); return res.status(401).json({ ok: false, code: 'INVALID', error: 'Employee code or password is not correct. First time? Use “First-time login”.' }); }
    if (isLocked(emp)) return res.status(423).json({ ok: false, code: 'LOCKED', error: `Too many attempts. Try again after ${LOCKOUT_MINUTES} minutes or contact HR.` });
    if (!verifySecretV12145(pw, emp.password_hash)) {
      await registerFailure(pool, code); await authEvent(pool, code, 'LOGIN', false, 'bad_password', req);
      return res.status(401).json({ ok: false, code: 'INVALID', error: 'Employee code or password is not correct.' });
    }
    await pool.query('/*q:auth_reset_fail*/ UPDATE pulse_employees SET failed_attempts = 0, locked_until = NULL WHERE employee_code = $1', [code]);
    const scope = emp.must_change_password ? 'CHANGE_PASSWORD_ONLY' : 'FULL';
    await createEssSession(pool, res, code, scope, req.headers['user-agent']);
    await authEvent(pool, code, 'LOGIN', true, scope, req);
    return res.json({ ok: true, mustChangePassword: scope !== 'FULL', employeeCode: code, fullName: emp.full_name });
  }));
  app.post(`${P}/ess/reset`, wrap(async (req, res, pool) => {
    if (!essCsrf(req, res)) return undefined;
    const code = cleanStr(req.body && req.body.employeeCode).toUpperCase();
    const resetCode = cleanStr(req.body && req.body.resetCode).toUpperCase();
    const emp = /^SMYK[0-9]{3,}$/.test(code) ? await getEmployeeRow(pool, code) : null;
    if (!emp || emp.status !== 'ACTIVE' || !emp.reset_code_hash || !emp.reset_code_expires_at || new Date(emp.reset_code_expires_at).getTime() < Date.now()) {
      await authEvent(pool, code, 'RESET', false, 'no_valid_code', req);
      return res.status(401).json({ ok: false, code: 'INVALID', error: 'Reset code is not valid or has expired. Ask HR for a new one.' });
    }
    if (isLocked(emp)) return res.status(423).json({ ok: false, code: 'LOCKED', error: 'Too many attempts. Contact HR.' });
    if (!verifySecretV12145(resetCode, emp.reset_code_hash)) { await registerFailure(pool, code); await authEvent(pool, code, 'RESET', false, 'bad_code', req); return res.status(401).json({ ok: false, code: 'INVALID', error: 'Reset code is not valid or has expired.' }); }
    await pool.query(`/*q:reset_consume*/ UPDATE pulse_employees SET reset_code_hash = NULL, reset_code_expires_at = NULL, must_change_password = TRUE, failed_attempts = 0, locked_until = NULL, updated_at = NOW() WHERE employee_code = $1`, [code]);
    await pool.query('/*q:sess_revoke_all*/ UPDATE pulse_ess_sessions SET revoked_at = NOW() WHERE employee_code = $1 AND revoked_at IS NULL', [code]);
    await createEssSession(pool, res, code, 'CHANGE_PASSWORD_ONLY', req.headers['user-agent']);
    await authEvent(pool, code, 'RESET', true, 'hr_code', req);
    return res.json({ ok: true, mustChangePassword: true, employeeCode: code, fullName: emp.full_name });
  }));
  app.post(`${P}/ess/forgot`, wrap(async (req, res, pool) => {
    if (!essCsrf(req, res)) return undefined;
    const code = cleanStr(req.body && req.body.employeeCode).toUpperCase();
    const emp = /^SMYK[0-9]{3,}$/.test(code) ? await getEmployeeRow(pool, code) : null;
    if (emp && emp.status === 'ACTIVE') {
      const open = await pool.query(`/*q:ticket_open_reset*/ SELECT ticket_id FROM pulse_hr_tickets WHERE employee_code = $1 AND category = 'PASSWORD_RESET' AND status IN ('OPEN', 'IN_PROGRESS') LIMIT 1`, [code]);
      if (!open.rows[0]) {
        await pool.query(`/*q:ticket_insert*/ INSERT INTO pulse_hr_tickets (ticket_id, employee_code, category, subject, description) VALUES ($1,$2,'PASSWORD_RESET',$3,$4)`,
          [newId('PH'), code, 'Password reset request', 'Raised from the ESS “Forgot password” screen. HR: Employees → Issue reset code.']);
      }
      await authEvent(pool, code, 'FORGOT', true, 'ticket', req);
    }
    return res.json({ ok: true, message: 'If the employee code is active, HR has been asked to issue a one-time reset code. Collect it from HR (Rakesh).' });
  }));

  // ESS session guard
  const ess = (fn, opts = {}) => wrap(async (req, res, pool) => {
    if (req.method !== 'GET' && !essCsrf(req, res)) return undefined;
    const sess = await essSessionFromReq(pool, req);
    if (!sess) return res.status(401).json({ ok: false, code: 'ESS_LOGIN_REQUIRED', error: 'Please log in to Samyak Pulse.' });
    if (sess.scope !== 'FULL' && !opts.allowSetup) return res.status(403).json({ ok: false, code: 'PASSWORD_CHANGE_REQUIRED', error: 'Set a new password first.' });
    return fn(req, res, pool, sess);
  });
  app.post(`${P}/ess/logout`, ess(async (req, res, pool, sess) => {
    await pool.query('/*q:sess_revoke*/ UPDATE pulse_ess_sessions SET revoked_at = NOW() WHERE token_hash = $1', [sess.tokenHash]);
    setEssCookie(res, '', 0);
    return res.json({ ok: true });
  }, { allowSetup: true }));
  app.post(`${P}/ess/change-password`, ess(async (req, res, pool, sess) => {
    const emp = sess.emp;
    const pw = String((req.body && req.body.newPassword) || '');
    if (sess.scope === 'FULL') {
      if (!verifySecretV12145(String((req.body && req.body.currentPassword) || ''), emp.password_hash)) return res.status(401).json({ ok: false, code: 'INVALID', error: 'Current password is not correct.' });
    }
    const err = passwordPolicyErrorV12145(pw, { employeeCode: emp.employee_code, dobHash: emp.dob_hash });
    if (err) return res.status(400).json({ ok: false, code: 'WEAK_PASSWORD', error: err });
    if (emp.password_hash && verifySecretV12145(pw, emp.password_hash)) return res.status(400).json({ ok: false, code: 'WEAK_PASSWORD', error: 'Choose a password you have not used before.' });
    const first = !emp.registered_at;
    // Race guard: a first registration only succeeds while no password exists (two phones after one DOB check → second gets 409).
    const upd = await pool.query(`/*q:pw_set*/ UPDATE pulse_employees SET password_hash = $2, must_change_password = FALSE, password_changed_at = NOW(),
        registered_at = COALESCE(registered_at, NOW()), failed_attempts = 0, locked_until = NULL, updated_at = NOW()
      WHERE employee_code = $1 AND ($3::boolean = FALSE OR password_hash IS NULL) RETURNING employee_code`, [emp.employee_code, hashSecretV12145(pw), !emp.password_hash]);
    if (!upd.rows[0]) return res.status(409).json({ ok: false, code: 'ALREADY_REGISTERED', error: 'This employee code was registered from another device. Log in with that password or ask HR for a reset code.' });
    await pool.query('/*q:sess_revoke_others*/ UPDATE pulse_ess_sessions SET revoked_at = NOW() WHERE employee_code = $1 AND token_hash <> $2 AND revoked_at IS NULL', [emp.employee_code, sess.tokenHash]);
    await pool.query("/*q:sess_upgrade*/ UPDATE pulse_ess_sessions SET scope = 'FULL', expires_at = NOW() + ($2 || ' hours')::interval WHERE token_hash = $1", [sess.tokenHash, String(ESS_SESSION_HOURS)]);
    await authEvent(pool, emp.employee_code, first ? 'REGISTERED' : 'PASSWORD_CHANGED', true, '', req);
    return res.json({ ok: true, registered: true });
  }, { allowSetup: true }));

  // ---------------- ESS self-service (own record only) ----------------
  app.get(`${P}/ess/me`, ess(async (req, res, pool, sess) => {
    const now = istParts(Date.now());
    const emp = sess.emp;
    const shift = await shiftForDate(pool, emp.employee_code, now.ymd, emp);
    const wd = workDateForV12145(Date.now(), shift);
    const ctx = await loadRangeContext(pool, [emp.employee_code], wd, wd);
    const day = dayFromContext(ctx, emp, wd, shift);
    const punches = ctx.punches.get(`${emp.employee_code}|${wd}`) || [];
    const geos = await geofencesForEmployee(pool, emp);
    const pend = await pool.query(`/*q:ess_pending*/ SELECT (SELECT count(*) FROM pulse_leaves WHERE employee_code = $1 AND status = 'PENDING')::int AS leaves,
      (SELECT count(*) FROM pulse_regularizations WHERE employee_code = $1 AND status = 'PENDING')::int AS regs,
      (SELECT count(*) FROM pulse_hr_tickets WHERE employee_code = $1 AND status IN ('OPEN', 'IN_PROGRESS'))::int AS tickets`, [emp.employee_code]);
    const accepted = punches.length;
    return res.json({
      ok: true, version: VER_V12145, serverTimeIst: nowIst(), profile: projectEmployee(emp),
      shift: shift ? { shiftId: shift.shiftId, name: shift.name, start: minToHhmm(shift.startMin), end: minToHhmm(shift.endMin), overnight: shift.isOvernight, weeklyOff: shift.weeklyOff } : null,
      today: { workDate: wd, code: day.code, firstIn: minToHhmm(day.firstIn), lastOut: minToHhmm(day.lastOut), workedMin: day.workedMin, late: day.late, punches: punches.map((p) => ({ type: p.punchType, at: minToHhmm(p.rel), source: p.source })), nextPunch: accepted % 2 === 0 ? 'IN' : 'OUT' },
      geofences: geos.map((g) => ({ branch: g.branch, label: g.label, radiusM: g.radius_m })),
      pending: pend.rows[0] || {},
      features: { slips: !zeroSalaryEmailsV12145(deps).has(cleanLow(emp.email)) }
    });
  }));
  app.post(`${P}/ess/punch`, ess(async (req, res, pool, sess) => {
    const r = await punchV12145(deps, pool, sess, req.body || {}, req);
    return res.status(r.status).json(r.body);
  }));
  app.get(`${P}/ess/attendance`, ess(async (req, res, pool, sess) => {
    const today = istParts(Date.now()).ymd;
    const to = isYmd(req.query.to) ? req.query.to : today;
    const from = isYmd(req.query.from) ? req.query.from : addDays(to, -30);
    if (to < from || (Date.parse(to) - Date.parse(from)) / 86400000 > 62) return res.status(400).json({ ok: false, error: 'Range must be 0–62 days.' });
    const emp = sess.emp;
    const ctx = await loadRangeContext(pool, [emp.employee_code], from, to);
    const sh = emp.shift_id ? (await shiftsById(pool)).get(emp.shift_id) : null;
    const days = [];
    for (let d = to; d >= from; d = addDays(d, -1)) {
      const x = dayFromContext(ctx, emp, d, sh);
      days.push({ date: d, code: x.code, firstIn: minToHhmm(x.firstIn), lastOut: minToHhmm(x.lastOut), workedMin: x.workedMin, late: x.late, early: x.early, missingPunch: x.missingPunch, punches: (ctx.punches.get(`${emp.employee_code}|${d}`) || []).map((p) => ({ type: p.punchType, at: minToHhmm(p.rel), source: p.source })) });
    }
    return res.json({ ok: true, from, to, days });
  }));
  app.get(`${P}/ess/calendar`, ess(async (req, res, pool, sess) => {
    const ym = isYm(req.query.month) ? req.query.month : istParts(Date.now()).ymd.slice(0, 7);
    const dates = monthDates(ym);
    const emp = sess.emp;
    const ctx = await loadRangeContext(pool, [emp.employee_code], dates[0], dates[dates.length - 1]);
    const sh = emp.shift_id ? (await shiftsById(pool)).get(emp.shift_id) : null;
    const days = dates.map((d) => { const x = dayFromContext(ctx, emp, d, sh); return { date: d, dow: dowOf(d), code: x.code, late: x.late, workedMin: x.workedMin }; });
    const summary = {};
    for (const d of days) if (d.code) summary[d.code] = (summary[d.code] || 0) + 1;
    return res.json({ ok: true, month: ym, locked: await isMonthLocked(pool, `${ym}-01`), days, summary, legend: { P: 'Present', A: 'Absent', WO: 'Weekly off', H: 'Holiday', L: 'Leave', HD: 'Half day', WFH: 'Work from home (half pay)', PND: 'Pending / missing punch' } });
  }));
  app.get(`${P}/ess/leaves`, ess(async (req, res, pool, sess) => {
    const year = Number(req.query.year) || Number(istParts(Date.now()).ymd.slice(0, 4));
    const [l, b] = await Promise.all([
      pool.query('/*q:ess_leaves*/ SELECT leave_id, leave_type, from_date, to_date, half_day, days, reason, status, decided_by, decided_at, decision_note, jsonb_array_length(attachment_refs) AS attachments, created_at FROM pulse_leaves WHERE employee_code = $1 ORDER BY created_at DESC LIMIT 100', [sess.code]),
      pool.query('/*q:ess_balances*/ SELECT leave_type, entitled_days, used_days FROM pulse_leave_balances WHERE employee_code = $1 AND leave_year = $2', [sess.code, year])
    ]);
    const pendingByType = {};
    for (const x of l.rows || []) if (x.status === 'PENDING') pendingByType[x.leave_type] = (pendingByType[x.leave_type] || 0) + Number(x.days);
    return res.json({
      ok: true, year,
      balances: ['CL', 'SL', 'EL', 'CO'].map((t) => { const r = (b.rows || []).find((x) => x.leave_type === t); return r ? { type: t, entitled: Number(r.entitled_days), used: Number(r.used_days), pending: pendingByType[t] || 0, available: Number(r.entitled_days) - Number(r.used_days) - (pendingByType[t] || 0) } : { type: t, entitled: null, used: 0, pending: pendingByType[t] || 0, available: null, note: 'Not set by HR yet' }; }),
      leaves: (l.rows || []).map((x) => ({ leaveId: x.leave_id, type: x.leave_type, from: ymdOf(x.from_date), to: ymdOf(x.to_date), halfDay: x.half_day, days: Number(x.days), reason: x.reason, status: x.status, decidedBy: cleanStr(x.decided_by), decidedAtIst: fmtIst(x.decided_at), note: cleanStr(x.decision_note), attachments: Number(x.attachments || 0) }))
    });
  }));
  app.post(`${P}/ess/leaves`, ess(async (req, res, pool, sess) => {
    const b = req.body || {};
    const type = cleanStr(b.leaveType).toUpperCase();
    if (!LEAVE_TYPES.includes(type)) return res.status(400).json({ ok: false, error: `Leave type must be one of ${LEAVE_TYPES.join(', ')}.` });
    if (!isYmd(b.fromDate) || !isYmd(b.toDate) || b.toDate < b.fromDate) return res.status(400).json({ ok: false, error: 'Valid From and To dates are required.' });
    const span = (Date.parse(b.toDate) - Date.parse(b.fromDate)) / 86400000 + 1;
    if (span > 60) return res.status(400).json({ ok: false, error: 'A single leave cannot exceed 60 days.' });
    if (b.fromDate < addDays(istParts(Date.now()).ymd, -30)) return res.status(400).json({ ok: false, error: 'Leave older than 30 days must go through a regularization / HR ticket.' });
    const halfDay = Boolean(b.halfDay) && b.fromDate === b.toDate;
    const days = halfDay ? 0.5 : span;
    const reason = cleanStr(b.reason);
    if (reason.length < 3) return res.status(400).json({ ok: false, error: 'Please give a reason.' });
    if ((await isMonthLocked(pool, b.fromDate)) || (await isMonthLocked(pool, b.toDate))) return res.status(423).json({ ok: false, code: 'MONTH_LOCKED', error: 'That month is locked by HR.' });
    const overlap = await pool.query(`/*q:leave_overlap*/ SELECT leave_id FROM pulse_leaves WHERE employee_code = $1 AND status IN ('PENDING', 'APPROVED') AND from_date <= $3::date AND to_date >= $2::date LIMIT 1`, [sess.code, b.fromDate, b.toDate]);
    if (overlap.rows[0]) return res.status(409).json({ ok: false, code: 'OVERLAP', error: `Overlaps leave ${overlap.rows[0].leave_id}.` });
    if (!NO_QUOTA_LEAVE_TYPES_V12168.includes(type)) {
      const bal = await pool.query('/*q:leave_balance_one*/ SELECT entitled_days, used_days FROM pulse_leave_balances WHERE employee_code = $1 AND leave_year = $2 AND leave_type = $3', [sess.code, Number(b.fromDate.slice(0, 4)), type]);
      const row = bal.rows[0];
      if (row && Number(row.entitled_days) - Number(row.used_days) < days) return res.status(409).json({ ok: false, code: 'INSUFFICIENT_BALANCE', error: `Only ${Number(row.entitled_days) - Number(row.used_days)} ${type} day(s) left. Apply as LWP or a different type.` });
    }
    const atts = Array.isArray(b.attachments) ? b.attachments.slice(0, 3) : [];
    const refs = [];
    for (const a of atts) {
      const up = decodeUploadV12145(a && a.b64, true);
      if (!up.ok) return res.status(422).json({ ok: false, code: up.reason, error: `Attachment “${cleanStr(a && a.name).slice(0, 40)}”: ${up.message || 'unsupported or empty file (min 8 KB).'}` });
      refs.push({ name: cleanStr(a.name).slice(0, 80) || 'attachment', ref: await storeEvidenceV12145(deps, pool, sess.code, 'leave', up), bytes: up.buf.length, mime: up.mime });
    }
    const leaveId = newId('PL');
    const taskId = await routeTaskV12145(pool, { sourceType: 'PULSE_LEAVE', sourceRef: leaveId, title: `Leave ${type} ${days}d — ${sess.emp.full_name} (${sess.code}) ${b.fromDate}${b.toDate !== b.fromDate ? ' → ' + b.toDate : ''}`, description: `Approve in Samyak Pulse → Approvals. Reason: ${reason}`, priority: 'MEDIUM' });
    await pool.query(`/*q:leave_insert*/ INSERT INTO pulse_leaves (leave_id, employee_code, leave_type, from_date, to_date, half_day, days, reason, attachment_refs, task_id)
      VALUES ($1,$2,$3,$4::date,$5::date,$6,$7,$8,$9::jsonb,$10)`, [leaveId, sess.code, type, b.fromDate, b.toDate, halfDay, days, reason, JSON.stringify(refs), taskId]);
    return res.status(201).json({ ok: true, leaveId, days, status: 'PENDING' });
  }));
  app.post(`${P}/ess/leaves/:leaveId/cancel`, ess(async (req, res, pool, sess) => {
    const r = await pool.query(`/*q:leave_cancel_own*/ UPDATE pulse_leaves SET status = 'CANCELLED', decided_by = $2, decided_at = NOW(), decision_note = 'Cancelled by employee'
      WHERE leave_id = $1 AND employee_code = $2 AND status = 'PENDING' RETURNING leave_id`, [cleanStr(req.params.leaveId), sess.code]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'No pending leave with that ID.' });
    await closeTaskV12145(pool, 'PULSE_LEAVE', r.rows[0].leave_id, sess.code);
    return res.json({ ok: true });
  }));
  app.get(`${P}/ess/regularizations`, ess(async (req, res, pool, sess) => {
    const r = await pool.query('/*q:ess_regs*/ SELECT * FROM pulse_regularizations WHERE employee_code = $1 ORDER BY created_at DESC LIMIT 100', [sess.code]);
    return res.json({ ok: true, items: (r.rows || []).map(regToApi) });
  }));
  app.post(`${P}/ess/regularizations`, ess(async (req, res, pool, sess) => {
    const b = req.body || {};
    const wd = cleanStr(b.workDate);
    const today = istParts(Date.now()).ymd;
    if (!isYmd(wd) || wd > today || wd < addDays(today, -45)) return res.status(400).json({ ok: false, error: 'Date must be within the last 45 days.' });
    const inT = cleanStr(b.requestedIn); const outT = cleanStr(b.requestedOut);
    if ((!inT && !outT) || (inT && timeToMin(inT) == null) || (outT && timeToMin(outT) == null)) return res.status(400).json({ ok: false, error: 'Give a valid IN and / or OUT time (HH:MM).' });
    if (cleanStr(b.reason).length < 5) return res.status(400).json({ ok: false, error: 'Please explain the reason (at least 5 characters).' });
    if (await isMonthLocked(pool, wd)) return res.status(423).json({ ok: false, code: 'MONTH_LOCKED', error: 'That month is locked by HR.' });
    const cur = await pool.query(`/*q:punch_today*/ SELECT * FROM pulse_attendance_punches WHERE employee_code = $1 AND work_date = $2::date AND status = 'ACCEPTED' ORDER BY seq_no`, [sess.code, wd]);
    const original = (cur.rows || []).map((p) => ({ punchId: Number(p.punch_id), type: p.punch_type, at: minToHhmm(relMin(new Date(p.effective_ts).getTime(), wd)), source: p.source }));
    const id = newId('PR');
    const taskId = await routeTaskV12145(pool, { sourceType: 'PULSE_REG', sourceRef: id, title: `Regularization ${wd} — ${sess.emp.full_name} (${sess.code}) IN ${inT || '-'} / OUT ${outT || '-'}`, description: `Original: ${original.map((p) => `${p.type} ${p.at}`).join(', ') || 'no punches'}. Reason: ${cleanStr(b.reason)}`, priority: 'MEDIUM' });
    await pool.query(`/*q:reg_insert*/ INSERT INTO pulse_regularizations (regularization_id, employee_code, work_date, original_json, requested_in, requested_out, reason, audit_log, task_id)
      VALUES ($1,$2,$3::date,$4::jsonb,NULLIF($5,'')::time,NULLIF($6,'')::time,$7,$8::jsonb,$9)`,
    [id, sess.code, wd, JSON.stringify(original), inT, outT, cleanStr(b.reason), JSON.stringify([{ action: 'REQUESTED', by: sess.code, at: new Date().toISOString(), requestedIn: inT || null, requestedOut: outT || null }]), taskId]);
    return res.status(201).json({ ok: true, regularizationId: id, original });
  }));
  const essSlipsBlocked = (sess) => zeroSalaryEmailsV12145(deps).has(cleanLow(sess.emp.email));
  const slip403 = (res) => res.status(403).json({ ok: false, code: 'PULSE_SALARY_403', error: 'Salary slips are not available for this account.' });
  app.get(`${P}/ess/slips`, ess(async (req, res, pool, sess) => {
    if (essSlipsBlocked(sess)) return slip403(res);
    const r = await pool.query(`/*q:ess_slips*/ SELECT slip_id, year_month, net_payable_rs, published_at FROM pulse_salary_slips WHERE employee_code = $1 AND status = 'PUBLISHED' ORDER BY year_month DESC`, [sess.code]);
    return res.json({ ok: true, slips: (r.rows || []).map((s) => ({ slipId: s.slip_id, yearMonth: s.year_month, netPayableRs: Number(s.net_payable_rs), publishedAtIst: fmtIst(s.published_at) })) });
  }));
  app.get(`${P}/ess/slips/:slipId/pdf`, ess(async (req, res, pool, sess) => {
    if (essSlipsBlocked(sess)) return slip403(res);
    const r = await pool.query(`/*q:ess_slip_one*/ SELECT s.*, e.full_name, e.branch FROM pulse_salary_slips s JOIN pulse_employees e ON e.employee_code = s.employee_code
      WHERE s.slip_id = $1 AND s.employee_code = $2 AND s.status = 'PUBLISHED'`, [cleanStr(req.params.slipId), sess.code]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'Slip not found.' }); // DRAFT or someone else's slip → indistinguishable 404
    const s = slipRowToApi(r.rows[0]);
    if (s.earnedBaseRs == null) s.earnedBaseRs = Math.round((s.baseSalaryRs * s.payableDays / s.monthDays) * 100) / 100;
    const pdf = await docs.buildSalarySlipPdf(s, Object.assign(projectEmployee(sess.emp), { fullName: sess.emp.full_name }));
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="Salary-Slip-${s.yearMonth}-${sess.code}.pdf"`);
    return res.send(pdf);
  }));
  app.get(`${P}/ess/tickets`, ess(async (req, res, pool, sess) => {
    const r = await pool.query('/*q:ess_tickets*/ SELECT * FROM pulse_hr_tickets WHERE employee_code = $1 ORDER BY created_at DESC LIMIT 100', [sess.code]);
    return res.json({ ok: true, items: (r.rows || []).map(ticketToApi) });
  }));
  app.post(`${P}/ess/tickets`, ess(async (req, res, pool, sess) => {
    const b = req.body || {};
    const cat = cleanStr(b.category).toUpperCase();
    if (!['ATTENDANCE', 'LEAVE', 'SALARY', 'DOCUMENTS', 'OTHER'].includes(cat)) return res.status(400).json({ ok: false, error: 'Pick a category.' });
    if (cleanStr(b.subject).length < 3) return res.status(400).json({ ok: false, error: 'Subject is required.' });
    const id = newId('PH');
    await pool.query('/*q:ticket_insert*/ INSERT INTO pulse_hr_tickets (ticket_id, employee_code, category, subject, description) VALUES ($1,$2,$3,$4,$5)', [id, sess.code, cat, cleanStr(b.subject).slice(0, 160), cleanStr(b.description).slice(0, 4000)]);
    return res.status(201).json({ ok: true, ticketId: id });
  }));
  app.post(`${P}/ess/tickets/:ticketId/reply`, ess(async (req, res, pool, sess) => {
    const text = cleanStr(req.body && req.body.text);
    if (text.length < 1) return res.status(400).json({ ok: false, error: 'Reply is empty.' });
    const r = await pool.query(`/*q:ticket_reply_own*/ UPDATE pulse_hr_tickets SET replies = replies || jsonb_build_array(jsonb_build_object('by', $2::text, 'role', 'EMPLOYEE', 'text', $3::text, 'at', NOW())),
      status = CASE WHEN status = 'RESOLVED' THEN 'OPEN' ELSE status END, updated_at = NOW() WHERE ticket_id = $1 AND employee_code = $2 AND status <> 'CLOSED' RETURNING ticket_id`, [cleanStr(req.params.ticketId), sess.code, text.slice(0, 2000)]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'Ticket not found.' });
    return res.json({ ok: true });
  }));

  // ---------------- HR cockpit (Google identity) ----------------
  const hr = (fn, need) => wrap(async (req, res, pool) => {
    const viewer = resolveViewerV12145(req, deps);
    if (!viewer) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12145', error: 'Sign in required.' });
    const role = pulseRoleV12145(viewer, deps);
    const allowed = need === 'payroll' ? role.canPayroll : need === 'edit' ? role.canEdit : need === 'unlock' ? role.canUnlock : role.canView;
    if (!allowed) {
      const salary = need === 'payroll';
      return res.status(403).json({ ok: false, code: salary ? 'PULSE_SALARY_403' : 'PULSE_HR_403', error: salary ? 'Salary, slips and payroll are restricted to CMD, Rakesh and authorised Payroll.' : 'Not available for your role.' });
    }
    if (need !== 'payroll') {
      const origJson = res.json.bind(res);
      res.json = (body) => origJson(role.canPayroll ? body : stripSalaryDeepV12145(body));
    }
    return fn(req, res, pool, role, viewer);
  });

  app.get(`${P}/admin/me`, hr(async (req, res, pool, role) => res.json({ ok: true, version: VER_V12145, role: { canView: role.canView, canEdit: role.canEdit, canPayroll: role.canPayroll, canUnlock: role.canUnlock }, reports: REPORT_KEYS_V12145.filter((k) => k !== 'payroll-export' || role.canPayroll).map((k) => ({ key: k, title: REPORT_TITLES_V12145[k] })), essUrl: '/pulse/ess' })));

  app.get(`${P}/admin/kpis`, hr(async (req, res, pool) => {
    const date = isYmd(req.query.date) ? req.query.date : istParts(Date.now()).ymd;
    const branch = cleanStr(req.query.branch);
    const g = await attendanceGrid(pool, branch, date, date);
    const k = { total: g.emps.length, present: 0, absent: 0, leave: 0, late: 0, early: 0, missingPunch: 0, weeklyOff: 0, holiday: 0, notYet: 0, pendingApprovals: 0, geofenceExceptions: 0 };
    const rows = [];
    for (const { emp, day, shift, ctx } of g.grid) {
      if (day.code === 'P' || day.code === 'HD' || day.code === 'WFH' || (day.code === 'PND' && day.punchCount > 0)) k.present += 1; else if (day.code === 'A') k.absent += 1; else if (day.code === 'L') k.leave += 1;
      else if (day.code === 'WO') k.weeklyOff += 1; else if (day.code === 'H') k.holiday += 1; else if (day.code === '') k.notYet += 1;
      if (day.late) k.late += 1;
      if (day.early) k.early += 1;
      if (day.missingPunch) k.missingPunch += 1;
      rows.push({ employeeCode: emp.employee_code, fullName: emp.full_name, branch: emp.branch, shift: shift ? `${minToHhmm(shift.startMin)}–${minToHhmm(shift.endMin)}` : '', code: day.code, firstIn: minToHhmm(day.firstIn), lastOut: minToHhmm(day.lastOut), workedMin: day.workedMin, late: day.late, early: day.early, missingPunch: day.missingPunch, punches: (ctx.punches.get(`${emp.employee_code}|${date}`) || []).map((p) => ({ punchId: p.punchId, type: p.punchType, at: minToHhmm(p.rel), source: p.source, geofenceOk: p.geofenceOk, hasSelfie: p.hasSelfie })) });
    }
    const pend = await pool.query(`/*q:kpi_pending*/ SELECT (SELECT count(*) FROM pulse_leaves WHERE status = 'PENDING')::int + (SELECT count(*) FROM pulse_regularizations WHERE status = 'PENDING')::int AS n,
      (SELECT count(*) FROM pulse_geofence_exceptions WHERE (attempted_at AT TIME ZONE 'Asia/Kolkata')::date = $1::date)::int AS exc`, [date]);
    k.pendingApprovals = Number((pend.rows[0] || {}).n || 0);
    k.geofenceExceptions = Number((pend.rows[0] || {}).exc || 0);
    return res.json({ ok: true, date, branch, kpis: k, rows, monthLocked: await isMonthLocked(pool, date) });
  }));
  app.get(`${P}/admin/punches`, hr(async (req, res, pool) => {
    const date = isYmd(req.query.date) ? req.query.date : istParts(Date.now()).ymd;
    const code = cleanStr(req.query.employeeCode).toUpperCase();
    const r = await pool.query(`/*q:admin_punches*/ SELECT p.*, g.branch AS geofence_branch, g.label AS geofence_label, g.radius_m FROM pulse_attendance_punches p LEFT JOIN pulse_geofences g ON g.geofence_id = p.geofence_id
      WHERE p.work_date = $1::date AND ($2 = '' OR p.employee_code = $2) ORDER BY p.employee_code, p.server_ts`, [date, code]);
    return res.json({ ok: true, items: (r.rows || []).map((p) => ({ punchId: Number(p.punch_id), employeeCode: p.employee_code, type: p.punch_type, seq: p.seq_no, status: p.status, source: p.source, serverTimeIst: fmtIst(p.server_ts), effectiveIst: fmtIst(p.effective_ts), clientTimeIst: fmtIst(p.client_ts), lat: p.lat == null ? null : Number(p.lat), lng: p.lng == null ? null : Number(p.lng), accuracyM: p.accuracy_m == null ? null : Number(p.accuracy_m), distanceM: p.distance_m == null ? null : Number(p.distance_m), geofence: p.geofence_branch ? `${p.geofence_branch} · ${p.geofence_label} (${p.radius_m} m)` : '', geofenceOk: p.geofence_ok, exceptionReason: cleanStr(p.exception_reason), hasSelfie: Boolean(p.selfie_ref), voidReason: cleanStr(p.void_reason), createdBy: cleanStr(p.created_by) })) });
  }));
  app.get(`${P}/admin/punches/:punchId/selfie`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:punch_selfie_ref*/ SELECT selfie_ref FROM pulse_attendance_punches WHERE punch_id = $1', [Number(req.params.punchId) || 0]);
    const ev = r.rows[0] && r.rows[0].selfie_ref ? await readEvidenceV12145(deps, pool, r.rows[0].selfie_ref) : null;
    if (!ev) return res.status(404).json({ ok: false, error: 'No selfie stored for this punch.' });
    res.setHeader('Content-Type', ev.mime); res.setHeader('Cache-Control', 'private, no-store');
    return res.send(ev.buf);
  }));
  app.post(`${P}/admin/attendance/manual`, hr(async (req, res, pool, role, viewer) => {
    const b = req.body || {};
    const code = cleanStr(b.employeeCode).toUpperCase();
    const emp = await getEmployeeRow(pool, code);
    if (!emp) return res.status(404).json({ ok: false, error: 'Employee not found.' });
    if (!isYmd(b.workDate) || b.workDate > istParts(Date.now()).ymd) return res.status(400).json({ ok: false, error: 'Valid past work date required.' });
    if (cleanStr(b.reason).length < 5) return res.status(400).json({ ok: false, error: 'Reason (≥ 5 chars) is required for a manual entry.' });
    if (!timeToMin(b.inTime) && timeToMin(b.inTime) !== 0) return res.status(400).json({ ok: false, error: 'IN time is required.' });
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    const db = client || pool;
    try {
      await db.query('BEGIN');
      const cur = await db.query(`/*q:punch_today*/ SELECT * FROM pulse_attendance_punches WHERE employee_code = $1 AND work_date = $2::date AND status = 'ACCEPTED' ORDER BY seq_no`, [code, b.workDate]);
      const original = (cur.rows || []).map((p) => ({ punchId: Number(p.punch_id), type: p.punch_type, at: minToHhmm(relMin(new Date(p.effective_ts).getTime(), b.workDate)), source: p.source }));
      const id = newId('PR');
      const audit = [{ action: 'HR_MANUAL_ENTRY', by: viewer.email, at: new Date().toISOString(), reason: cleanStr(b.reason) }];
      await db.query(`/*q:reg_insert_hr*/ INSERT INTO pulse_regularizations (regularization_id, employee_code, work_date, original_json, requested_in, requested_out, reason, audit_log)
        VALUES ($1,$2,$3::date,$4::jsonb,NULLIF($5,'')::time,NULLIF($6,'')::time,$7,$8::jsonb)`, [id, code, b.workDate, JSON.stringify(original), cleanStr(b.inTime), cleanStr(b.outTime), `HR manual: ${cleanStr(b.reason)}`, JSON.stringify(audit)]);
      const applied = await applyRegularizationV12145(db, { regularization_id: id, employee_code: code, work_date: b.workDate, requested_in: cleanStr(b.inTime) || null, requested_out: cleanStr(b.outTime) || null }, viewer.email, emp);
      await db.query(`/*q:reg_decide*/ UPDATE pulse_regularizations SET status = 'APPROVED', decided_by = $2, decided_at = NOW(), decision_note = 'HR manual entry',
        audit_log = audit_log || $3::jsonb WHERE regularization_id = $1`, [id, viewer.email, JSON.stringify([{ action: 'APPROVED', by: viewer.email, at: new Date().toISOString(), applied }])]);
      await db.query('COMMIT');
      return res.status(201).json({ ok: true, regularizationId: id, applied });
    } catch (e) { try { await db.query('ROLLBACK'); } catch (_e) {} throw e; } finally { if (client && client.release) client.release(); }
  }, 'edit'));

  // Employees
  app.get(`${P}/admin/employees`, hr(async (req, res, pool) => {
    const q = cleanLow(req.query.q); const branch = cleanStr(req.query.branch); const status = cleanStr(req.query.status).toUpperCase();
    const r = await pool.query(`/*q:emp_list*/ SELECT * FROM pulse_employees WHERE ($1 = '' OR lower(full_name) LIKE '%' || $1 || '%' OR lower(employee_code) LIKE '%' || $1 || '%' OR lower(COALESCE(email, '')) LIKE '%' || $1 || '%')
      AND ($2 = '' OR branch = $2) AND ($3 = '' OR status = $3) ORDER BY branch, full_name LIMIT 1000`, [q, branch, status]);
    const br = await pool.query('/*q:emp_branches*/ SELECT DISTINCT branch FROM pulse_employees WHERE branch <> \'\' ORDER BY 1');
    return res.json({ ok: true, items: (r.rows || []).map(projectEmployee), branches: (br.rows || []).map((x) => x.branch) });
  }));
  const applyEmployeeFields = (b, isNew) => {
    const f = {};
    if (isNew || b.fullName != null) { f.full_name = cleanStr(b.fullName); if (f.full_name.length < 2) throw Object.assign(new Error('Full name is required.'), { http: 400 }); }
    if (b.email != null) { f.email = cleanLow(b.email) || null; if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) throw Object.assign(new Error('Email is not valid.'), { http: 400 }); }
    for (const [k, col] of [['mobileMasked', 'mobile_masked'], ['role', 'role'], ['department', 'department'], ['branch', 'branch']]) if (b[k] != null) f[col] = cleanStr(b[k]).slice(0, 120);
    if (b.allowedBranches != null) f.allowed_branches = (Array.isArray(b.allowedBranches) ? b.allowedBranches : String(b.allowedBranches).split(/[;|]/)).map(cleanStr).filter(Boolean).slice(0, 10);
    if (b.status != null) { f.status = cleanStr(b.status).toUpperCase(); if (!['ACTIVE', 'INACTIVE', 'RESIGNED', 'HOLD'].includes(f.status)) throw Object.assign(new Error('Bad status.'), { http: 400 }); }
    if (b.separationDate != null) { f.separation_date = cleanStr(b.separationDate) || null; if (f.separation_date && !isYmd(f.separation_date)) throw Object.assign(new Error('Separation date must be YYYY-MM-DD.'), { http: 400 }); }
    if (b.shiftId != null) f.shift_id = cleanStr(b.shiftId).toUpperCase() || null;
    if (b.dob != null && cleanStr(b.dob) !== '') { const d = normalizeDobV12145(b.dob); if (!d) throw Object.assign(new Error('DOB is not a valid date (YYYY-MM-DD or DD/MM/YYYY).'), { http: 400 }); f.dob_hash = hashSecretV12145(d); }
    return f;
  };
  async function upsertEmployee(db, code, f, isNew, by) {
    const cols = Object.keys(f);
    if (isNew) {
      const all = ['employee_code', ...cols, 'source'];
      const vals = [code, ...cols.map((c) => f[c]), `HR:${by}`];
      await db.query(`/*q:emp_insert*/ INSERT INTO pulse_employees (${all.join(', ')}) VALUES (${all.map((c, i) => (c === 'allowed_branches' ? `$${i + 1}::text[]` : `$${i + 1}`)).join(', ')})`, vals);
    } else if (cols.length) {
      await db.query(`/*q:emp_update*/ UPDATE pulse_employees SET ${cols.map((c, i) => `${c} = $${i + 2}${c === 'allowed_branches' ? '::text[]' : ''}`).join(', ')}, updated_at = NOW() WHERE employee_code = $1`, [code, ...cols.map((c) => f[c])]);
    }
  }
  app.post(`${P}/admin/employees`, hr(async (req, res, pool, role, viewer) => {
    const code = cleanStr(req.body && req.body.employeeCode).toUpperCase();
    if (!/^SMYK[0-9]{3,}$/.test(code)) return res.status(400).json({ ok: false, error: 'Employee code must look like SMYK00123.' });
    if (await getEmployeeRow(pool, code)) return res.status(409).json({ ok: false, code: 'DUPLICATE', error: 'That employee code already exists.' });
    await upsertEmployee(pool, code, applyEmployeeFields(req.body || {}, true), true, viewer.email);
    return res.status(201).json({ ok: true, employeeCode: code });
  }, 'edit'));
  app.patch(`${P}/admin/employees/:code`, hr(async (req, res, pool, role, viewer) => {
    const code = cleanStr(req.params.code).toUpperCase();
    const emp = await getEmployeeRow(pool, code);
    if (!emp) return res.status(404).json({ ok: false, error: 'Employee not found.' });
    const f = applyEmployeeFields(req.body || {}, false);
    if (f.dob_hash && emp.registered_at && !role.canUnlock) return res.status(403).json({ ok: false, error: 'DOB of a registered employee can only be changed by CMD / Rakesh.' });
    await upsertEmployee(pool, code, f, false, viewer.email);
    if (f.status && f.status !== 'ACTIVE') await pool.query('/*q:sess_revoke_all*/ UPDATE pulse_ess_sessions SET revoked_at = NOW() WHERE employee_code = $1 AND revoked_at IS NULL', [code]);
    return res.json({ ok: true, employeeCode: code, changed: Object.keys(f).map((k) => (k === 'dob_hash' ? 'dob' : k)) });
  }, 'edit'));
  app.post(`${P}/admin/employees/:code/reset-code`, hr(async (req, res, pool, role, viewer) => {
    const code = cleanStr(req.params.code).toUpperCase();
    const emp = await getEmployeeRow(pool, code);
    if (!emp || emp.status !== 'ACTIVE') return res.status(404).json({ ok: false, error: 'Active employee not found.' });
    const resetCode = Array.from(crypto.randomBytes(8)).map((x) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('');
    await pool.query(`/*q:reset_issue*/ UPDATE pulse_employees SET reset_code_hash = $2, reset_code_expires_at = NOW() + INTERVAL '24 hours', must_change_password = TRUE, failed_attempts = 0, locked_until = NULL, updated_at = NOW() WHERE employee_code = $1`, [code, hashSecretV12145(resetCode)]);
    await pool.query('/*q:sess_revoke_all*/ UPDATE pulse_ess_sessions SET revoked_at = NOW() WHERE employee_code = $1 AND revoked_at IS NULL', [code]);
    await pool.query(`/*q:ticket_resolve_reset*/ UPDATE pulse_hr_tickets SET status = 'RESOLVED', resolved_at = NOW(), updated_at = NOW(),
      replies = replies || jsonb_build_array(jsonb_build_object('by', $2::text, 'role', 'HR', 'text', 'One-time reset code issued (valid 24 h). Collect it from HR.', 'at', NOW()))
      WHERE employee_code = $1 AND category = 'PASSWORD_RESET' AND status IN ('OPEN', 'IN_PROGRESS')`, [code, viewer.email]);
    await authEvent(pool, code, 'RESET_CODE_ISSUED', true, `by ${viewer.email}`, req);
    return res.json({ ok: true, employeeCode: code, resetCode, expiresInHours: 24, note: 'Shown once. Give it to the employee directly; it is stored only as a hash.' });
  }, 'edit'));
  app.post(`${P}/admin/employees/:code/unlock`, hr(async (req, res, pool) => {
    await pool.query('/*q:auth_reset_fail*/ UPDATE pulse_employees SET failed_attempts = 0, locked_until = NULL WHERE employee_code = $1', [cleanStr(req.params.code).toUpperCase()]);
    return res.json({ ok: true });
  }, 'edit'));
  app.get(`${P}/admin/employees/export`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:emp_export*/ SELECT * FROM pulse_employees ORDER BY branch, full_name');
    const cols = [['employeeCode', 'Employee Code'], ['fullName', 'Full Name'], ['email', 'Email'], ['mobileMasked', 'Mobile'], ['role', 'Role'], ['department', 'Department'], ['branch', 'Branch'], ['allowedBranches', 'Allowed Branches'], ['shiftId', 'Shift ID'], ['status', 'Status'], ['separationDate', 'Separation Date'], ['dobOnFile', 'DOB on file'], ['registered', 'ESS registered']].map(([key, label]) => ({ key, label }));
    const rows = (r.rows || []).map(projectEmployee).map((e) => Object.assign(e, { allowedBranches: (e.allowedBranches || []).join('; '), dobOnFile: e.hasDob ? 'Yes' : 'No', registered: e.registered ? 'Yes' : 'No' }));
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="Samyak-Pulse-Employees-${istParts(Date.now()).ymd}.xlsx"`);
    return res.send(docs.buildXlsx('Employees', cols, rows));
  }));
  app.post(`${P}/admin/employees/import`, hr(async (req, res, pool, role, viewer) => {
    const b = req.body || {};
    let raw;
    try { raw = Buffer.from(cleanStr(b.fileB64).replace(/^data:[^,]*,/, ''), 'base64'); } catch (_e) { raw = Buffer.alloc(0); }
    if (raw.length < 10) return res.status(400).json({ ok: false, error: 'Attach an .xlsx or .csv file.' });
    let rows;
    try { rows = raw.slice(0, 2).toString() === 'PK' ? docs.readXlsxRows(raw) : docs.parseCsvRows(raw.toString('utf8')); } catch (e) { return res.status(400).json({ ok: false, error: `Could not read the file (${cleanStr(e.message)}).` }); }
    const hdr = (rows[0] || []).map((h) => cleanLow(h));
    const find = (re) => hdr.findIndex((h) => re.test(h));
    const ix = { code: find(/^(employee|emp)\s*code$|^code$/), name: find(/^(full\s*)?name$/), email: find(/^e-?mail/), mobile: find(/^mobile|^phone/), role: find(/^role$|designation/), dept: find(/^department|^dept/), branch: find(/^branch$|home branch/), status: find(/^status$/), dob: find(/^dob$|date of birth|birth/), shift: find(/^shift/), allowed: find(/allowed/) };
    if (ix.code < 0 || ix.name < 0) return res.status(400).json({ ok: false, error: 'Header row needs at least “Employee Code” and “Full Name”.' });
    const existing = new Set(((await pool.query('/*q:emp_codes*/ SELECT employee_code FROM pulse_employees')).rows || []).map((x) => x.employee_code));
    const shiftIds = new Set(((await pool.query('/*q:shift_ids*/ SELECT shift_id FROM pulse_shifts')).rows || []).map((x) => x.shift_id));
    const plan = []; const errors = [];
    rows.slice(1).forEach((r, i) => {
      if (!r || r.every((c) => cleanStr(c) === '')) return;
      const line = i + 2;
      const code = cleanStr(r[ix.code]).toUpperCase();
      if (!/^SMYK[0-9]{3,}$/.test(code)) { errors.push({ line, error: `Bad employee code “${cleanStr(r[ix.code]).slice(0, 20)}”` }); return; }
      const body = { fullName: r[ix.name] };
      if (ix.email >= 0) body.email = r[ix.email];
      if (ix.mobile >= 0) body.mobileMasked = r[ix.mobile];
      if (ix.role >= 0) body.role = r[ix.role];
      if (ix.dept >= 0) body.department = r[ix.dept];
      if (ix.branch >= 0) body.branch = r[ix.branch];
      if (ix.status >= 0 && cleanStr(r[ix.status])) body.status = /^active$/i.test(cleanStr(r[ix.status])) ? 'ACTIVE' : cleanStr(r[ix.status]).toUpperCase();
      if (ix.dob >= 0 && cleanStr(r[ix.dob])) body.dob = r[ix.dob];
      if (ix.shift >= 0 && cleanStr(r[ix.shift])) { body.shiftId = r[ix.shift]; if (!shiftIds.has(cleanStr(r[ix.shift]).toUpperCase())) { errors.push({ line, error: `Unknown shift “${cleanStr(r[ix.shift])}”` }); return; } }
      if (ix.allowed >= 0 && cleanStr(r[ix.allowed])) body.allowedBranches = r[ix.allowed];
      try { plan.push({ line, code, isNew: !existing.has(code), fields: applyEmployeeFields(body, !existing.has(code)) }); } catch (e) { errors.push({ line, error: cleanStr(e.message) }); }
    });
    const summary = { rows: plan.length + errors.length, insert: plan.filter((p) => p.isNew).length, update: plan.filter((p) => !p.isNew).length, errors: errors.length, dobSet: plan.filter((p) => p.fields.dob_hash).length };
    if (!b.apply) return res.json({ ok: true, dryRun: true, summary, errors: errors.slice(0, 200), preview: plan.slice(0, 50).map((p) => ({ line: p.line, employeeCode: p.code, action: p.isNew ? 'INSERT' : 'UPDATE', fields: Object.keys(p.fields).map((k) => (k === 'dob_hash' ? 'dob' : k)) })) });
    if (errors.length) return res.status(400).json({ ok: false, error: 'Fix the errors first (nothing was imported).', summary, errors: errors.slice(0, 200) });
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    const db = client || pool;
    try {
      await db.query('BEGIN');
      for (const p of plan) await upsertEmployee(db, p.code, p.fields, p.isNew, viewer.email);
      await db.query('COMMIT');
    } catch (e) { try { await db.query('ROLLBACK'); } catch (_e) {} throw e; } finally { if (client && client.release) client.release(); }
    return res.json({ ok: true, applied: true, summary });
  }, 'edit'));

  // Shifts
  app.get(`${P}/admin/shifts`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:shifts_list*/ SELECT s.*, (SELECT count(*) FROM pulse_employees e WHERE e.shift_id = s.shift_id AND e.status = \'ACTIVE\')::int AS employees FROM pulse_shifts s ORDER BY s.active DESC, s.start_time');
    return res.json({ ok: true, items: (r.rows || []).map((s) => Object.assign(normShiftV12145(s), { start: cleanStr(s.start_time).slice(0, 5), end: cleanStr(s.end_time).slice(0, 5), active: s.active, employees: Number(s.employees || 0) })) });
  }));
  const shiftFields = (b) => {
    const st = cleanStr(b.start); const en = cleanStr(b.end);
    if (timeToMin(st) == null || timeToMin(en) == null || st === en) throw Object.assign(new Error('Start and end (HH:MM) are required and must differ.'), { http: 400 });
    const span = ((timeToMin(en) - timeToMin(st)) + 1440) % 1440;
    const int = (v, d, lo, hi) => { const n = v === '' || v == null ? d : Number(v); if (!Number.isInteger(n) || n < lo || n > hi) throw Object.assign(new Error('Shift rule values are out of range.'), { http: 400 }); return n; };
    const wo = Array.isArray(b.weeklyOff) ? b.weeklyOff.map((x) => cleanStr(x).toUpperCase()) : ['SUN'];
    if (!wo.every((d) => DOW.includes(d))) throw Object.assign(new Error('Weekly off must use MON..SUN.'), { http: 400 });
    return { name: cleanStr(b.name) || `${st}–${en}`, start_time: st, end_time: en, working_minutes: int(b.workingMin, span, 30, 1440), break_minutes: int(b.breakMin, 0, 0, 240), late_grace_min: int(b.lateGrace, 10, 0, 180), early_grace_min: int(b.earlyGrace, 10, 0, 180), half_day_min_minutes: int(b.halfDayMin, Math.max(30, Math.round(span / 2)), 0, 1440), short_hours_min_minutes: int(b.shortHoursMin, 0, 0, 1440), ot_after_minutes: int(b.otAfter, 60, 0, 1440), weekly_off: wo, active: b.active !== false };
  };
  app.post(`${P}/admin/shifts`, hr(async (req, res, pool, role, viewer) => {
    const f = shiftFields(req.body || {});
    const id = cleanStr(req.body && req.body.shiftId).toUpperCase() || `SH-${f.start_time.replace(':', '')}-${f.end_time.replace(':', '')}`;
    if (!/^[A-Z0-9][A-Z0-9_-]{1,39}$/.test(id)) return res.status(400).json({ ok: false, error: 'Shift ID: letters, digits, - or _.' });
    await pool.query(`/*q:shift_insert*/ INSERT INTO pulse_shifts (shift_id, name, start_time, end_time, working_minutes, break_minutes, late_grace_min, early_grace_min, half_day_min_minutes, short_hours_min_minutes, ot_after_minutes, weekly_off, active, created_by)
      VALUES ($1,$2,$3::time,$4::time,$5,$6,$7,$8,$9,$10,$11,$12::text[],$13,$14)`, [id, f.name, f.start_time, f.end_time, f.working_minutes, f.break_minutes, f.late_grace_min, f.early_grace_min, f.half_day_min_minutes, f.short_hours_min_minutes, f.ot_after_minutes, f.weekly_off, f.active, viewer.email]);
    return res.status(201).json({ ok: true, shiftId: id, overnight: timeToMin(f.end_time) <= timeToMin(f.start_time) });
  }, 'edit'));
  app.patch(`${P}/admin/shifts/:id`, hr(async (req, res, pool) => {
    const f = shiftFields(req.body || {});
    const r = await pool.query(`/*q:shift_update*/ UPDATE pulse_shifts SET name = $2, start_time = $3::time, end_time = $4::time, working_minutes = $5, break_minutes = $6, late_grace_min = $7, early_grace_min = $8,
      half_day_min_minutes = $9, short_hours_min_minutes = $10, ot_after_minutes = $11, weekly_off = $12::text[], active = $13, updated_at = NOW() WHERE shift_id = $1 RETURNING shift_id`,
    [cleanStr(req.params.id).toUpperCase(), f.name, f.start_time, f.end_time, f.working_minutes, f.break_minutes, f.late_grace_min, f.early_grace_min, f.half_day_min_minutes, f.short_hours_min_minutes, f.ot_after_minutes, f.weekly_off, f.active]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'Shift not found.' });
    return res.json({ ok: true, note: 'Rule changes apply to every day still derived from this shift; lock months you need frozen.' });
  }, 'edit'));
  app.get(`${P}/admin/shift-assignments`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:assign_list*/ SELECT a.*, s.name FROM pulse_shift_assignments a JOIN pulse_shifts s ON s.shift_id = a.shift_id WHERE a.employee_code = $1 ORDER BY a.effective_from DESC', [cleanStr(req.query.employeeCode).toUpperCase()]);
    return res.json({ ok: true, items: (r.rows || []).map((a) => ({ shiftId: a.shift_id, name: a.name, from: ymdOf(a.effective_from), to: a.effective_to ? ymdOf(a.effective_to) : '', by: cleanStr(a.created_by) })) });
  }));
  app.post(`${P}/admin/shift-assignments`, hr(async (req, res, pool, role, viewer) => {
    const b = req.body || {};
    const code = cleanStr(b.employeeCode).toUpperCase(); const sid = cleanStr(b.shiftId).toUpperCase(); const from = cleanStr(b.effectiveFrom);
    if (!isYmd(from)) return res.status(400).json({ ok: false, error: 'Effective-from date (YYYY-MM-DD) is required.' });
    // v12.1.59 (Gate 178): bad input is a 400 with a reason, never a 500 (16-Dec 12:45 IST shift-assignment 500).
    if (!code || !sid) return res.status(400).json({ ok: false, error: 'Employee code and shift are required.' });
    if (await isMonthLocked(pool, from)) return res.status(423).json({ ok: false, code: 'MONTH_LOCKED', error: 'Effective date falls in a locked month.' });
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    const db = client || pool;
    try {
      await db.query('BEGIN');
      const later = await db.query('/*q:assign_later*/ SELECT 1 FROM pulse_shift_assignments WHERE employee_code = $1 AND effective_from >= $2::date LIMIT 1', [code, from]);
      if (later.rows[0]) { await db.query('ROLLBACK'); return res.status(409).json({ ok: false, error: 'An assignment already starts on or after that date; history is append-only.' }); }
      await db.query('/*q:assign_close*/ UPDATE pulse_shift_assignments SET effective_to = $2::date - 1 WHERE employee_code = $1 AND effective_to IS NULL', [code, from]);
      await db.query('/*q:assign_insert*/ INSERT INTO pulse_shift_assignments (employee_code, shift_id, effective_from, created_by) VALUES ($1,$2,$3::date,$4)', [code, sid, from, viewer.email]);
      if (from <= istParts(Date.now()).ymd) await db.query('/*q:emp_shift_set*/ UPDATE pulse_employees SET shift_id = $2, updated_at = NOW() WHERE employee_code = $1', [code, sid]);
      await db.query('COMMIT');
    } catch (e) {
      try { await db.query('ROLLBACK'); } catch (_e) {}
      if (e && ['23503', '23514', '22P02', '22007', '22008', '23505'].includes(e.code)) return res.status(400).json({ ok: false, code: 'SHIFT_ASSIGN_INVALID_V12159', error: e.code === '23505' ? 'This employee already has an assignment on that date.' : 'Unknown employee code or shift, or an invalid date — please check and retry.' });
      throw e;
    } finally { if (client && client.release) client.release(); }
    return res.status(201).json({ ok: true });
  }, 'edit'));

  // Geofences + exceptions
  app.get(`${P}/admin/geofences`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:geo_list*/ SELECT * FROM pulse_geofences ORDER BY branch, label');
    const missing = await pool.query(`/*q:geo_missing*/ SELECT branch, count(*)::int AS employees FROM pulse_employees e WHERE status = 'ACTIVE' AND branch <> '' AND NOT EXISTS (SELECT 1 FROM pulse_geofences g WHERE g.branch = e.branch AND g.active) GROUP BY branch ORDER BY 2 DESC`);
    return res.json({ ok: true, items: (r.rows || []).map((g) => ({ geofenceId: Number(g.geofence_id), branch: g.branch, label: g.label, lat: Number(g.lat), lng: Number(g.lng), radiusM: g.radius_m, address: cleanStr(g.address), active: g.active })), branchesWithoutGeofence: missing.rows || [] });
  }));
  const geoFields = (b) => {
    const lat = Number(b.lat); const lng = Number(b.lng); const radius = Number(b.radiusM || 100);
    if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lng) || Math.abs(lng) > 180 || (lat === 0 && lng === 0)) throw Object.assign(new Error('Valid latitude and longitude are required.'), { http: 400 });
    if (!Number.isInteger(radius) || radius < 20 || radius > 2000) throw Object.assign(new Error('Radius must be 20–2000 m.'), { http: 400 });
    if (cleanStr(b.branch).length < 2) throw Object.assign(new Error('Branch is required.'), { http: 400 });
    return { branch: cleanStr(b.branch), label: cleanStr(b.label) || 'MAIN', lat, lng, radius, address: cleanStr(b.address).slice(0, 240), active: b.active !== false };
  };
  app.post(`${P}/admin/geofences`, hr(async (req, res, pool, role, viewer) => {
    const f = geoFields(req.body || {});
    const r = await pool.query('/*q:geo_insert*/ INSERT INTO pulse_geofences (branch, label, lat, lng, radius_m, address, active, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING geofence_id', [f.branch, f.label, f.lat, f.lng, f.radius, f.address, f.active, viewer.email]);
    return res.status(201).json({ ok: true, geofenceId: Number(r.rows[0].geofence_id) });
  }, 'edit'));
  app.patch(`${P}/admin/geofences/:id`, hr(async (req, res, pool) => {
    const f = geoFields(req.body || {});
    const r = await pool.query('/*q:geo_update*/ UPDATE pulse_geofences SET branch = $2, label = $3, lat = $4, lng = $5, radius_m = $6, address = $7, active = $8, updated_at = NOW() WHERE geofence_id = $1 RETURNING geofence_id', [Number(req.params.id) || 0, f.branch, f.label, f.lat, f.lng, f.radius, f.address, f.active]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'Geofence not found.' });
    return res.json({ ok: true });
  }, 'edit'));
  app.get(`${P}/admin/geofence-exceptions`, hr(async (req, res, pool) => {
    const rep = await buildReportV12145(pool, 'geofence-exceptions', { from: req.query.from || addDays(istParts(Date.now()).ymd, -7), to: req.query.to || istParts(Date.now()).ymd, branch: req.query.branch });
    return res.json({ ok: true, items: rep.rows });
  }));
  app.post(`${P}/admin/geofence-exceptions/:id/review`, hr(async (req, res, pool, role, viewer) => {
    const note = cleanStr(req.body && req.body.note);
    if (note.length < 3) return res.status(400).json({ ok: false, error: 'Add a short review note.' });
    const r = await pool.query('/*q:exc_review*/ UPDATE pulse_geofence_exceptions SET reviewed_by = $2, reviewed_at = NOW(), review_note = $3 WHERE exception_id = $1 AND reviewed_at IS NULL RETURNING exception_id', [Number(req.params.id) || 0, viewer.email, note.slice(0, 500)]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'Exception not found or already reviewed.' });
    return res.json({ ok: true });
  }, 'edit'));

  // Holidays + leave balances
  app.get(`${P}/admin/holidays`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:hol_list*/ SELECT * FROM pulse_holidays WHERE holiday_date >= CURRENT_DATE - 400 ORDER BY holiday_date');
    return res.json({ ok: true, items: (r.rows || []).map((h) => ({ holidayId: Number(h.holiday_id), date: ymdOf(h.holiday_date), branch: h.branch, name: h.name })) });
  }));
  app.post(`${P}/admin/holidays`, hr(async (req, res, pool, role, viewer) => {
    const b = req.body || {};
    if (!isYmd(b.date) || cleanStr(b.name).length < 2) return res.status(400).json({ ok: false, error: 'Date and name are required.' });
    if (await isMonthLocked(pool, b.date)) return res.status(423).json({ ok: false, code: 'MONTH_LOCKED', error: 'That month is locked.' });
    await pool.query('/*q:hol_insert*/ INSERT INTO pulse_holidays (holiday_date, branch, name, created_by) VALUES ($1::date,$2,$3,$4)', [b.date, cleanStr(b.branch), cleanStr(b.name), viewer.email]);
    return res.status(201).json({ ok: true });
  }, 'edit'));
  app.get(`${P}/admin/leave-balances`, hr(async (req, res, pool) => {
    const year = Number(req.query.year) || Number(istParts(Date.now()).ymd.slice(0, 4));
    const r = await pool.query('/*q:bal_list*/ SELECT b.*, e.full_name, e.branch FROM pulse_leave_balances b JOIN pulse_employees e ON e.employee_code = b.employee_code WHERE b.leave_year = $1 ORDER BY e.branch, e.full_name, b.leave_type', [year]);
    return res.json({ ok: true, year, items: (r.rows || []).map((x) => ({ employeeCode: x.employee_code, fullName: x.full_name, branch: x.branch, type: x.leave_type, entitled: Number(x.entitled_days), used: Number(x.used_days) })) });
  }));
  app.put(`${P}/admin/leave-balances`, hr(async (req, res, pool, role, viewer) => {
    const b = req.body || {};
    const type = cleanStr(b.type).toUpperCase(); const year = Number(b.year); const ent = Number(b.entitled);
    if (!['CL', 'SL', 'EL', 'CO'].includes(type) || !Number.isInteger(year) || !Number.isFinite(ent) || ent < 0 || ent > 365) return res.status(400).json({ ok: false, error: 'type (CL/SL/EL/CO), year and entitled days are required.' });
    await pool.query(`/*q:bal_upsert*/ INSERT INTO pulse_leave_balances (employee_code, leave_year, leave_type, entitled_days, updated_by) VALUES ($1,$2,$3,$4,$5)
      ON CONFLICT (employee_code, leave_year, leave_type) DO UPDATE SET entitled_days = EXCLUDED.entitled_days, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [cleanStr(b.employeeCode).toUpperCase(), year, type, ent, viewer.email]);
    return res.json({ ok: true });
  }, 'edit'));

  // Approval queues
  app.get(`${P}/admin/leaves`, hr(async (req, res, pool) => {
    const status = cleanStr(req.query.status || 'PENDING').toUpperCase();
    const r = await pool.query(`/*q:admin_leaves*/ SELECT l.*, e.full_name, e.branch FROM pulse_leaves l JOIN pulse_employees e ON e.employee_code = l.employee_code WHERE ($1 = 'ALL' OR l.status = $1) ORDER BY l.created_at DESC LIMIT 300`, [status]);
    return res.json({ ok: true, items: (r.rows || []).map((l) => ({ leaveId: l.leave_id, employeeCode: l.employee_code, fullName: l.full_name, branch: l.branch, type: l.leave_type, from: ymdOf(l.from_date), to: ymdOf(l.to_date), halfDay: l.half_day, days: Number(l.days), reason: l.reason, status: l.status, attachments: (l.attachment_refs || []).map((a, i) => ({ index: i, name: a.name, mime: a.mime })), createdAtIst: fmtIst(l.created_at), decidedBy: cleanStr(l.decided_by), note: cleanStr(l.decision_note) })) });
  }));
  app.get(`${P}/admin/leaves/:id/attachments/:idx`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:leave_att*/ SELECT attachment_refs FROM pulse_leaves WHERE leave_id = $1', [cleanStr(req.params.id)]);
    const a = r.rows[0] && (r.rows[0].attachment_refs || [])[Number(req.params.idx)];
    const ev = a ? await readEvidenceV12145(deps, pool, a.ref) : null;
    if (!ev) return res.status(404).json({ ok: false, error: 'Attachment not found.' });
    res.setHeader('Content-Type', ev.mime); res.setHeader('Cache-Control', 'private, no-store');
    return res.send(ev.buf);
  }));
  app.post(`${P}/admin/leaves/:id/decide`, hr(async (req, res, pool, role, viewer) => {
    const decision = cleanStr(req.body && req.body.decision).toUpperCase();
    const note = cleanStr(req.body && req.body.note);
    if (!['APPROVE', 'REJECT'].includes(decision)) return res.status(400).json({ ok: false, error: 'decision must be APPROVE or REJECT.' });
    if (decision === 'REJECT' && note.length < 3) return res.status(400).json({ ok: false, error: 'A reason is required to reject.' });
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    const db = client || pool;
    try {
      await db.query('BEGIN');
      const l = (await db.query("/*q:leave_lock*/ SELECT * FROM pulse_leaves WHERE leave_id = $1 AND status = 'PENDING' FOR UPDATE", [cleanStr(req.params.id)])).rows[0];
      if (!l) { await db.query('ROLLBACK'); return res.status(404).json({ ok: false, error: 'No pending leave with that ID.' }); }
      if (l.leave_type === 'WFH' && !(role.isCmd || role.isRakesh)) { await db.query('ROLLBACK'); return res.status(403).json({ ok: false, code: 'WFH_APPROVER_V12168', error: 'Work-from-home is approved by Rakesh or CMD only.' }); }
      if (decision === 'APPROVE' && !NO_QUOTA_LEAVE_TYPES_V12168.includes(l.leave_type)) {
        const up = await db.query('/*q:bal_use*/ UPDATE pulse_leave_balances SET used_days = used_days + $4, updated_by = $5, updated_at = NOW() WHERE employee_code = $1 AND leave_year = $2 AND leave_type = $3 RETURNING used_days, entitled_days',
          [l.employee_code, Number(ymdOf(l.from_date).slice(0, 4)), l.leave_type, Number(l.days), viewer.email]).catch((e) => { if (e && e.code === '23514') throw Object.assign(new Error(`Not enough ${l.leave_type} balance — approve as LWP or reject.`), { http: 409, code: 'INSUFFICIENT_BALANCE' }); throw e; });
        void up;
      }
      await db.query(`/*q:leave_decide*/ UPDATE pulse_leaves SET status = $2, decided_by = $3, decided_at = NOW(), decision_note = NULLIF($4, '') WHERE leave_id = $1`, [l.leave_id, decision === 'APPROVE' ? 'APPROVED' : 'REJECTED', viewer.email, note]);
      await db.query('COMMIT');
      await closeTaskV12145(pool, 'PULSE_LEAVE', l.leave_id, viewer.email);
      return res.json({ ok: true, leaveId: l.leave_id, status: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED' });
    } catch (e) { try { await db.query('ROLLBACK'); } catch (_e) {} throw e; } finally { if (client && client.release) client.release(); }
  }, 'edit'));
  app.get(`${P}/admin/regularizations`, hr(async (req, res, pool) => {
    const status = cleanStr(req.query.status || 'PENDING').toUpperCase();
    const r = await pool.query(`/*q:admin_regs*/ SELECT g.*, e.full_name, e.branch FROM pulse_regularizations g JOIN pulse_employees e ON e.employee_code = g.employee_code WHERE ($1 = 'ALL' OR g.status = $1) ORDER BY g.created_at DESC LIMIT 300`, [status]);
    return res.json({ ok: true, items: (r.rows || []).map((g) => Object.assign(regToApi(g), { fullName: g.full_name, branch: g.branch })) });
  }));
  app.post(`${P}/admin/regularizations/:id/decide`, hr(async (req, res, pool, role, viewer) => {
    const decision = cleanStr(req.body && req.body.decision).toUpperCase();
    const note = cleanStr(req.body && req.body.note);
    if (!['APPROVE', 'REJECT'].includes(decision)) return res.status(400).json({ ok: false, error: 'decision must be APPROVE or REJECT.' });
    if (decision === 'REJECT' && note.length < 3) return res.status(400).json({ ok: false, error: 'A reason is required to reject.' });
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    const db = client || pool;
    try {
      await db.query('BEGIN');
      const g = (await db.query("/*q:reg_lock*/ SELECT * FROM pulse_regularizations WHERE regularization_id = $1 AND status = 'PENDING' FOR UPDATE", [cleanStr(req.params.id)])).rows[0];
      if (!g) { await db.query('ROLLBACK'); return res.status(404).json({ ok: false, error: 'No pending regularization with that ID.' }); }
      let applied = null;
      if (decision === 'APPROVE') applied = await applyRegularizationV12145(db, g, viewer.email, null);
      await db.query(`/*q:reg_decide*/ UPDATE pulse_regularizations SET status = $2, decided_by = $3, decided_at = NOW(), decision_note = NULLIF($4, ''),
        audit_log = audit_log || $5::jsonb WHERE regularization_id = $1`, [g.regularization_id, decision === 'APPROVE' ? 'APPROVED' : 'REJECTED', viewer.email, note, JSON.stringify([{ action: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED', by: viewer.email, at: new Date().toISOString(), note: note || null, applied }])]);
      await db.query('COMMIT');
      await closeTaskV12145(pool, 'PULSE_REG', g.regularization_id, viewer.email);
      return res.json({ ok: true, regularizationId: g.regularization_id, applied });
    } catch (e) { try { await db.query('ROLLBACK'); } catch (_e) {} throw e; } finally { if (client && client.release) client.release(); }
  }, 'edit'));

  // Month locks
  app.get(`${P}/admin/month-locks`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:locks_list*/ SELECT * FROM pulse_month_locks ORDER BY year_month DESC LIMIT 36');
    return res.json({ ok: true, items: (r.rows || []).map((m) => ({ yearMonth: m.year_month, locked: m.is_locked, lockedBy: m.locked_by, lockedAtIst: fmtIst(m.locked_at), auditLog: m.unlock_audit_log || [] })) });
  }));
  app.post(`${P}/admin/month-locks/:ym/lock`, hr(async (req, res, pool, role, viewer) => {
    const ym = cleanStr(req.params.ym);
    if (!isYm(ym) || ym > istParts(Date.now()).ymd.slice(0, 7)) return res.status(400).json({ ok: false, error: 'Pick a current or past month (YYYY-MM).' });
    const pend = await pool.query(`/*q:lock_pending*/ SELECT (SELECT count(*) FROM pulse_leaves WHERE status = 'PENDING' AND to_char(from_date, 'YYYY-MM') <= $1 AND to_char(to_date, 'YYYY-MM') >= $1)::int AS leaves,
      (SELECT count(*) FROM pulse_regularizations WHERE status = 'PENDING' AND to_char(work_date, 'YYYY-MM') = $1)::int AS regs`, [ym]);
    const p = pend.rows[0] || {};
    if ((Number(p.leaves) || Number(p.regs)) && !(req.body && req.body.force)) return res.status(409).json({ ok: false, code: 'PENDING_APPROVALS', error: `${p.leaves} leave and ${p.regs} regularization request(s) are still pending for ${ym}. Decide them first (or lock with force).` });
    const entry = JSON.stringify([{ action: 'LOCK', by: viewer.email, at: new Date().toISOString(), forced: Boolean(req.body && req.body.force) }]);
    await pool.query(`/*q:lock_upsert*/ INSERT INTO pulse_month_locks (year_month, is_locked, locked_by, unlock_audit_log) VALUES ($1, TRUE, $2, $3::jsonb)
      ON CONFLICT (year_month) DO UPDATE SET is_locked = TRUE, locked_by = EXCLUDED.locked_by, locked_at = NOW(), unlock_audit_log = pulse_month_locks.unlock_audit_log || EXCLUDED.unlock_audit_log`, [ym, viewer.email, entry]);
    return res.json({ ok: true, yearMonth: ym, locked: true });
  }, 'edit'));
  app.post(`${P}/admin/month-locks/:ym/unlock`, hr(async (req, res, pool, role, viewer) => {
    const ym = cleanStr(req.params.ym);
    const reason = cleanStr(req.body && req.body.reason);
    if (reason.length < 5) return res.status(400).json({ ok: false, code: 'REASON_REQUIRED', error: 'A reason (≥ 5 characters) is required to unlock a month.' });
    const r = await pool.query(`/*q:unlock*/ UPDATE pulse_month_locks SET is_locked = FALSE,
      unlock_audit_log = unlock_audit_log || jsonb_build_array(jsonb_build_object('action', 'UNLOCK', 'by', $2::text, 'reason', $3::text, 'at', NOW()))
      WHERE year_month = $1 AND is_locked RETURNING year_month`, [ym, viewer.email, reason.slice(0, 500)]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'That month is not locked.' });
    return res.json({ ok: true, yearMonth: ym, locked: false });
  }, 'unlock'));

  // Help desk (HR side)
  app.get(`${P}/admin/tickets`, hr(async (req, res, pool) => {
    const status = cleanStr(req.query.status || 'OPEN').toUpperCase();
    const r = await pool.query(`/*q:admin_tickets*/ SELECT t.*, e.full_name, e.branch FROM pulse_hr_tickets t JOIN pulse_employees e ON e.employee_code = t.employee_code
      WHERE ($1 = 'ALL' OR ($1 = 'OPEN' AND t.status IN ('OPEN', 'IN_PROGRESS')) OR t.status = $1) ORDER BY t.created_at DESC LIMIT 300`, [status]);
    return res.json({ ok: true, items: (r.rows || []).map((t) => Object.assign(ticketToApi(t), { fullName: t.full_name, branch: t.branch })) });
  }));
  app.post(`${P}/admin/tickets/:id/reply`, hr(async (req, res, pool, role, viewer) => {
    const text = cleanStr(req.body && req.body.text);
    const status = cleanStr(req.body && req.body.status).toUpperCase();
    if (!text && !status) return res.status(400).json({ ok: false, error: 'Reply text or a status is required.' });
    if (status && !['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(status)) return res.status(400).json({ ok: false, error: 'Bad status.' });
    const r = await pool.query(`/*q:ticket_reply_hr*/ UPDATE pulse_hr_tickets SET
        replies = CASE WHEN $2 = '' THEN replies ELSE replies || jsonb_build_array(jsonb_build_object('by', $4::text, 'role', 'HR', 'text', $2::text, 'at', NOW())) END,
        status = COALESCE(NULLIF($3, ''), status), resolved_at = CASE WHEN $3 IN ('RESOLVED', 'CLOSED') THEN NOW() ELSE resolved_at END, assigned_to = COALESCE(assigned_to, $4), updated_at = NOW()
      WHERE ticket_id = $1 RETURNING ticket_id`, [cleanStr(req.params.id), text.slice(0, 2000), status, viewer.email]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'Ticket not found.' });
    return res.json({ ok: true });
  }, 'edit'));

  // Payroll (CMD / Rakesh / Payroll only — Monika & Priyanka 403)
  app.get(`${P}/admin/salary/master`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:salary_master_list*/ SELECT m.*, e.full_name, e.branch, e.status FROM pulse_salary_master m JOIN pulse_employees e ON e.employee_code = m.employee_code ORDER BY e.branch, e.full_name');
    return res.json({ ok: true, items: (r.rows || []).map((m) => ({ employeeCode: m.employee_code, fullName: m.full_name, branch: m.branch, status: m.status, baseSalaryRs: Number(m.base_salary_rs), petrolAllowanceRs: Number(m.petrol_allowance_rs), pfEsiDedRs: Number(m.pf_esi_ded_rs), mediclaim: m.mediclaim_active, payMode: m.pay_mode, effectiveFrom: ymdOf(m.effective_from), source: m.source, updatedBy: cleanStr(m.updated_by) })) });
  }, 'payroll'));
  app.put(`${P}/admin/salary/master/:code`, hr(async (req, res, pool, role, viewer) => {
    const code = cleanStr(req.params.code).toUpperCase();
    const b = req.body || {};
    const num = (v, name) => { const n = Number(v); if (!Number.isFinite(n) || n < 0 || n > 10000000) throw Object.assign(new Error(`${name} must be a non-negative amount.`), { http: 400 }); return n; };
    const next = { baseSalaryRs: num(b.baseSalaryRs, 'Base salary'), petrolAllowanceRs: num(b.petrolAllowanceRs || 0, 'Petrol allowance'), pfEsiDedRs: num(b.pfEsiDedRs || 0, 'PF/ESI'), payMode: ['BANK', 'UPI', 'CASH'].includes(cleanStr(b.payMode).toUpperCase()) ? cleanStr(b.payMode).toUpperCase() : 'BANK', mediclaim: Boolean(b.mediclaim) };
    const eff = cleanStr(b.effectiveFrom);
    if (!isYmd(eff)) return res.status(400).json({ ok: false, error: 'Effective-from date is required.' });
    if (cleanStr(b.reason).length < 3) return res.status(400).json({ ok: false, error: 'A revision reason is required.' });
    if (!(await getEmployeeRow(pool, code))) return res.status(404).json({ ok: false, error: 'Employee not found.' });
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    const db = client || pool;
    try {
      await db.query('BEGIN');
      const old = (await db.query('/*q:salary_master_one*/ SELECT * FROM pulse_salary_master WHERE employee_code = $1 FOR UPDATE', [code])).rows[0];
      await db.query(`/*q:salary_master_upsert*/ INSERT INTO pulse_salary_master (employee_code, base_salary_rs, petrol_allowance_rs, pf_esi_ded_rs, pay_mode, mediclaim_active, effective_from, updated_by, source)
        VALUES ($1,$2,$3,$4,$5,$6,$7::date,$8,'HR')
        ON CONFLICT (employee_code) DO UPDATE SET base_salary_rs = EXCLUDED.base_salary_rs, petrol_allowance_rs = EXCLUDED.petrol_allowance_rs, pf_esi_ded_rs = EXCLUDED.pf_esi_ded_rs,
          pay_mode = EXCLUDED.pay_mode, mediclaim_active = EXCLUDED.mediclaim_active, effective_from = EXCLUDED.effective_from, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
      [code, next.baseSalaryRs, next.petrolAllowanceRs, next.pfEsiDedRs, next.payMode, next.mediclaim, eff, viewer.email]);
      await db.query(`/*q:salary_revision_insert*/ INSERT INTO pulse_salary_revisions (employee_code, old_base_salary_rs, new_base_salary_rs, old_json, new_json, effective_from, reason, revised_by)
        VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6::date,$7,$8)`, [code, old ? Number(old.base_salary_rs) : null, next.baseSalaryRs,
        old ? JSON.stringify({ baseSalaryRs: Number(old.base_salary_rs), petrolAllowanceRs: Number(old.petrol_allowance_rs), pfEsiDedRs: Number(old.pf_esi_ded_rs), payMode: old.pay_mode }) : null,
        JSON.stringify(next), eff, cleanStr(b.reason).slice(0, 500), viewer.email]);
      await db.query('COMMIT');
    } catch (e) { try { await db.query('ROLLBACK'); } catch (_e) {} throw e; } finally { if (client && client.release) client.release(); }
    return res.json({ ok: true });
  }, 'payroll'));
  app.get(`${P}/admin/salary/revisions/:code`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:salary_revisions*/ SELECT * FROM pulse_salary_revisions WHERE employee_code = $1 ORDER BY revised_at DESC', [cleanStr(req.params.code).toUpperCase()]);
    return res.json({ ok: true, items: (r.rows || []).map((x) => ({ revisionId: Number(x.revision_id), oldBaseSalaryRs: x.old_base_salary_rs == null ? null : Number(x.old_base_salary_rs), newBaseSalaryRs: Number(x.new_base_salary_rs), effectiveFrom: ymdOf(x.effective_from), reason: x.reason, revisedBy: x.revised_by, revisedAtIst: fmtIst(x.revised_at) })) });
  }, 'payroll'));
  app.get(`${P}/admin/salary/slips`, hr(async (req, res, pool) => {
    const ym = isYm(req.query.yearMonth) ? req.query.yearMonth : addDays(`${istParts(Date.now()).ymd.slice(0, 7)}-01`, -1).slice(0, 7);
    const p = await payrollRowsV12145(pool, ym, cleanStr(req.query.branch));
    return res.json({ ok: true, yearMonth: ym, locked: await isMonthLocked(pool, `${ym}-01`), items: p.rows, totals: { slips: p.rows.length, published: p.rows.filter((x) => x.status === 'PUBLISHED').length, netRs: p.rows.reduce((s, x) => s + x.netPayableRs, 0) } });
  }, 'payroll'));
  app.post(`${P}/admin/salary/slips/generate`, hr(async (req, res, pool, role, viewer) => {
    const ym = cleanStr(req.body && req.body.yearMonth);
    if (!isYm(ym)) return res.status(400).json({ ok: false, error: 'yearMonth (YYYY-MM) is required.' });
    return res.json(Object.assign({ ok: true }, await generateSlipsV12145(pool, ym, viewer.email)));
  }, 'payroll'));
  app.patch(`${P}/admin/salary/slips/:slipId`, hr(async (req, res, pool) => {
    const b = req.body || {};
    const inc = Number(b.incentiveRs || 0); const adv = Number(b.advanceDedRs || 0);
    if (!Number.isFinite(inc) || inc < 0 || !Number.isFinite(adv) || adv < 0) return res.status(400).json({ ok: false, error: 'Incentive and advance must be non-negative.' });
    const s = (await pool.query("/*q:slip_one*/ SELECT * FROM pulse_salary_slips WHERE slip_id = $1 AND status = 'DRAFT'", [cleanStr(req.params.slipId)])).rows[0];
    if (!s) return res.status(404).json({ ok: false, error: 'Draft slip not found (published slips cannot change).' });
    const earned = Number(s.base_salary_rs) * Number(s.payable_days) / Number(s.month_days);
    const net = Math.round(earned + Number(s.petrol_allowance_rs) + inc - adv - Number(s.pf_esi_ded_rs));
    await pool.query("/*q:slip_adjust*/ UPDATE pulse_salary_slips SET incentive_rs = $2, advance_ded_rs = $3, net_payable_rs = $4 WHERE slip_id = $1 AND status = 'DRAFT'", [s.slip_id, inc, adv, net]);
    return res.json({ ok: true, slipId: s.slip_id, netPayableRs: net });
  }, 'payroll'));
  app.post(`${P}/admin/salary/slips/publish`, hr(async (req, res, pool, role, viewer) => {
    const ym = cleanStr(req.body && req.body.yearMonth);
    const ids = Array.isArray(req.body && req.body.slipIds) ? req.body.slipIds.map(cleanStr).filter(Boolean) : null;
    if (!isYm(ym)) return res.status(400).json({ ok: false, error: 'yearMonth is required.' });
    if (!(await isMonthLocked(pool, `${ym}-01`))) return res.status(409).json({ ok: false, code: 'MONTH_NOT_LOCKED', error: 'Lock the month before publishing slips.' });
    const r = await pool.query(`/*q:slip_publish*/ UPDATE pulse_salary_slips SET status = 'PUBLISHED', published_by = $2, published_at = NOW() WHERE year_month = $1 AND status = 'DRAFT' AND ($3::text[] IS NULL OR slip_id = ANY($3::text[])) RETURNING slip_id`, [ym, viewer.email, ids]);
    return res.json({ ok: true, yearMonth: ym, published: (r.rows || []).length });
  }, 'payroll'));
  app.get(`${P}/admin/salary/slips/:slipId/pdf`, hr(async (req, res, pool) => {
    const r = await pool.query('/*q:slip_pdf_admin*/ SELECT s.*, e.full_name, e.branch, e.role, e.department FROM pulse_salary_slips s JOIN pulse_employees e ON e.employee_code = s.employee_code WHERE s.slip_id = $1', [cleanStr(req.params.slipId)]);
    if (!r.rows[0]) return res.status(404).json({ ok: false, error: 'Slip not found.' });
    const s = slipRowToApi(r.rows[0]);
    if (s.earnedBaseRs == null) s.earnedBaseRs = Math.round((s.baseSalaryRs * s.payableDays / s.monthDays) * 100) / 100;
    const pdf = await docs.buildSalarySlipPdf(s, { employeeCode: s.employeeCode, fullName: r.rows[0].full_name, branch: r.rows[0].branch, role: r.rows[0].role, department: r.rows[0].department });
    res.setHeader('Content-Type', 'application/pdf'); res.setHeader('Content-Disposition', `inline; filename="Salary-Slip-${s.yearMonth}-${s.employeeCode}.pdf"`);
    return res.send(pdf);
  }, 'payroll'));

  // Reports (1–8: HR view; 9 payroll-export: payroll only)
  const sendReport = async (req, res, pool) => {
    const key = cleanStr(req.params.key);
    const rep = await buildReportV12145(pool, key, req.query || {});
    const fmt = cleanLow(req.query.format) || 'json';
    const fname = `Samyak-Pulse-${rep.title.replace(/^\d+\.\s*/, '').replace(/[^A-Za-z0-9]+/g, '-')}-${cleanStr(req.query.from || req.query.month || istParts(Date.now()).ymd)}`;
    if (fmt === 'xlsx') { res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); res.setHeader('Content-Disposition', `attachment; filename="${fname}.xlsx"`); return res.send(docs.buildXlsx(rep.title.replace(/^\d+\.\s*/, ''), rep.columns, rep.rows)); }
    if (fmt === 'csv') { res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', `attachment; filename="${fname}.csv"`); return res.send(docs.buildCsv(rep.columns, rep.rows)); }
    if (fmt === 'pdf') { const pdf = await docs.buildTablePdf({ title: `Samyak Pulse — ${rep.title}`, subtitle: rep.subtitle, columns: rep.columns, rows: rep.rows, generatedAtIst: nowIst(), footerNote: key === 'payroll-export' ? 'CONFIDENTIAL — payroll' : '' }); res.setHeader('Content-Type', 'application/pdf'); res.setHeader('Content-Disposition', `inline; filename="${fname}.pdf"`); return res.send(pdf); }
    return res.json({ ok: true, key, title: rep.title, subtitle: rep.subtitle, columns: rep.columns, rows: rep.rows.slice(0, 2000), total: rep.rows.length });
  };
  app.get(`${P}/admin/reports/payroll-export`, hr(async (req, res, pool) => { req.params.key = 'payroll-export'; return sendReport(req, res, pool); }, 'payroll'));
  app.get(`${P}/admin/reports/:key`, hr(async (req, res, pool) => {
    if (!REPORT_KEYS_V12145.includes(req.params.key) || req.params.key === 'payroll-export') return res.status(404).json({ ok: false, error: 'Unknown report.' });
    return sendReport(req, res, pool);
  }));

  // Guide
  app.get(`${P}/admin/guide`, hr(async (req, res, pool, role) => res.json({ ok: true, videoUrl: GUIDE_V12145.videoUrl, videoNote: GUIDE_V12145.videoNote, walkthrough: GUIDE_V12145.walkthrough.filter((s) => s.tab !== 'salary' || role.canPayroll), rolePdfUrl: `${P}/admin/guide/role-pdf` })));
  app.get(`${P}/admin/guide/role-pdf`, hr(async (req, res, pool, role) => {
    const pdf = await docs.buildRoleGuidePdf({ title: 'Samyak Pulse — HR Cockpit role guide (Rakesh / HR)', sections: roleGuideSectionsV12145(role), generatedAtIst: nowIst() });
    res.setHeader('Content-Type', 'application/pdf'); res.setHeader('Content-Disposition', 'inline; filename="Samyak-Pulse-HR-Role-Guide.pdf"');
    return res.send(pdf);
  }));
}

function regToApi(g) {
  return { regularizationId: g.regularization_id, employeeCode: g.employee_code, workDate: ymdOf(g.work_date), original: g.original_json || [], requestedIn: cleanStr(g.requested_in).slice(0, 5), requestedOut: cleanStr(g.requested_out).slice(0, 5), reason: g.reason, status: g.status, decidedBy: cleanStr(g.decided_by), decidedAtIst: fmtIst(g.decided_at), note: cleanStr(g.decision_note), auditLog: g.audit_log || [], createdAtIst: fmtIst(g.created_at) };
}
function ticketToApi(t) {
  return { ticketId: t.ticket_id, employeeCode: t.employee_code, category: t.category, subject: t.subject, description: t.description, status: t.status, replies: t.replies || [], createdAtIst: fmtIst(t.created_at), updatedAtIst: fmtIst(t.updated_at) };
}

module.exports = {
  VER_V12145, ESS_COOKIE_V12145, REPORT_KEYS_V12145, REPORT_TITLES_V12145, GUIDE_V12145, SALARY_KEY_RE_V12145,
  hashSecretV12145, verifySecretV12145, normalizeDobV12145, passwordPolicyErrorV12145,
  haversineM, evaluateGeofenceV12145, resolveViewerV12145, essSessionFromReqV12145: essSessionFromReq, decidePunchSequenceV12145, normShiftV12145, workDateForV12145, deriveDayV12145, computeSlipV12145, computeConstitutionSlipV12165,
  pulseRoleV12145, zeroSalaryEmailsV12145, stripSalaryDeepV12145, decodeUploadV12145, reportColumnsV12145, roleGuideSectionsV12145, essPageHtmlV12145,
  istParts, istMidnightMs, addDays, minToHhmm, timeToMin,
  mountV12145PulseRoutes
};
