'use strict';
/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.71 — Samyak Pulse: Multi-Branch & Multi-Slot Duty Schedule (Gate 190)
 * ----------------------------------------------------------------------------
 * Additive on top of v12.1.45 Pulse HRMS (migration v12171/001):
 *  - pulse_duty_slots: many branch-wise duty slots per employee per date (same-day windows).
 *  - pulse_duty_slot_history: append-only CREATE / RESCHEDULE / CANCEL / OVERRIDE / TRAVEL_APPROVE trail.
 *  - pulse_attendance_punches.slot_id: each accepted ESS punch is linked to the slot whose branch geofence it
 *    was made in (separate IN / OUT per slot). A geofence-valid punch at a branch with no slot that day is
 *    accepted but flagged UNASSIGNED_BRANCH → HR exception queue.
 *  - Overlap / duplicate guard: overlapping or duplicate slots on one date are blocked (409) unless CMD or Rakesh
 *    approve with a written reason (stored on the slot + history).
 *  - Slot math: scheduled / actual / late / early / short / overtime / missing IN / OUT per slot; day + month
 *    totals from the union of slot-linked punch intervals (overlap never double-counted) minus travel between
 *    branches (only HR-approved travel minutes are added back).
 *  - Export: 1 row per slot, exact columns (CSV, opens in Excel).
 * Employees with no slots are untouched: legacy shift + home-branch geofence + legacy reports.
 * RBAC: every HR duty-slot route (view, assign, reschedule, cancel, overlap override, travel approval, export) =
 * CMD or Rakesh only (+ optional explicit SAMYAK_V12171_PULSE_DUTY_HR_EMAILS); 403 for everyone else incl. Monika /
 * Priyanka / Sub-Admins / partners. Pay fields are stripped from every response. Employees see only their own slots (ESS).
 * ============================================================================ */
const crypto = require('crypto');

const VER_V12171 = 'v12.1.71-PULSE-MULTI-SLOT';
const IST_MS = 19800000;
const EXPORT_COLUMNS_V12171 = ['Employee Code', 'Employee Name', 'Date', 'Branch', 'Shift', 'Start Time', 'End Time', 'Punch In', 'Punch Out',
  'Scheduled Hours', 'Actual Hours', 'Late Minutes', 'Early Minutes', 'Overtime', 'Attendance Status'];
const MAX_SLOTS_PER_DAY_V12171 = 8;

const cleanStr = (v) => String(v == null ? '' : v).trim();
const cleanLow = (v) => cleanStr(v).toLowerCase();
const isYmd = (v) => /^\d{4}-\d{2}-\d{2}$/.test(cleanStr(v)) && Number.isFinite(Date.parse(cleanStr(v) + 'T00:00:00Z'));

/** 'HH:MM' or 'HH:MM:SS' → minutes since midnight; NaN when invalid. */
function timeToMinV12171(t) {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(cleanStr(t));
  if (!m) return NaN;
  const h = Number(m[1]); const mi = Number(m[2]);
  if (h > 23 || mi > 59) return NaN;
  return h * 60 + mi;
}
function minToHhmmV12171(min) {
  if (min == null || !Number.isFinite(Number(min))) return '';
  const m = Math.round(Number(min));
  const h = Math.floor(m / 60); const mm = ((m % 60) + 60) % 60;
  return String(h).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
}
const hours2 = (min) => (Math.round((Number(min) || 0) / 60 * 100) / 100).toFixed(2);

/** Validate one slot input. Returns { ok, slot | error }. */
function normSlotInputV12171(s) {
  const x = s || {};
  const branch = cleanStr(x.branch);
  const start = timeToMinV12171(x.startTime || x.start);
  const end = timeToMinV12171(x.endTime || x.end);
  const brk = x.breakMinutes == null || x.breakMinutes === '' ? 0 : Number(x.breakMinutes);
  if (branch.length < 2) return { ok: false, error: 'Branch is required for every slot.' };
  if (!Number.isFinite(start) || !Number.isFinite(end)) return { ok: false, error: `Start and End time (HH:MM) are required (${branch}).` };
  if (end <= start) return { ok: false, error: `End time must be after Start time on the same day (${branch} ${minToHhmmV12171(start)}–${minToHhmmV12171(end)}). Overnight duty stays on the normal shift.` };
  if (!Number.isInteger(brk) || brk < 0 || brk > 240) return { ok: false, error: 'Break must be 0–240 minutes.' };
  if (brk >= end - start) return { ok: false, error: `Break (${brk} min) must be shorter than the slot (${branch}).` };
  return { ok: true, slot: { branch, startMin: start, endMin: end, breakMinutes: brk, shiftId: cleanStr(x.shiftId).toUpperCase() || null, notes: cleanStr(x.notes).slice(0, 300) } };
}

/** Overlap / duplicate pairs among slots of ONE employee on ONE date (cancelled ignored). Touching (5–7, 7–8) is fine. */
function findOverlapsV12171(slots) {
  const live = (slots || []).filter((s) => s && s.status !== 'CANCELLED');
  const out = [];
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i]; const b = live[j];
      const dup = a.startMin === b.startMin && a.endMin === b.endMin && cleanLow(a.branch) === cleanLow(b.branch);
      if (dup || (a.startMin < b.endMin && b.startMin < a.endMin)) {
        out.push({ a: a.slotId || `#${i + 1}`, b: b.slotId || `#${j + 1}`, kind: dup ? 'DUPLICATE' : 'OVERLAP',
          minutes: Math.min(a.endMin, b.endMin) - Math.max(a.startMin, b.startMin),
          text: `${a.branch} ${minToHhmmV12171(a.startMin)}–${minToHhmmV12171(a.endMin)} ${dup ? 'duplicates' : 'overlaps'} ${b.branch} ${minToHhmmV12171(b.startMin)}–${minToHhmmV12171(b.endMin)}` });
      }
    }
  }
  return out;
}

/** Merge [start,end) intervals → total minutes of the union. */
function unionMinutesV12171(intervals) {
  const xs = (intervals || []).filter((i) => i && Number.isFinite(i[0]) && Number.isFinite(i[1]) && i[1] > i[0]).sort((p, q) => p[0] - q[0]);
  let total = 0; let cs = null; let ce = null;
  for (const [s, e] of xs) {
    if (cs == null) { cs = s; ce = e; continue; }
    if (s <= ce) { ce = Math.max(ce, e); continue; }
    total += ce - cs; cs = s; ce = e;
  }
  if (cs != null) total += ce - cs;
  return total;
}
/** Minutes of A (list) that fall inside B (list). */
function intersectMinutesV12171(a, b) {
  let t = 0;
  for (const [s1, e1] of a || []) for (const [s2, e2] of b || []) t += Math.max(0, Math.min(e1, e2) - Math.max(s1, s2));
  return t;
}

/**
 * Pair ACCEPTED punches (sorted by seq) into intervals. punches: [{ punchType, min, slotId, punchId }].
 * Returns [{ inMin, outMin, slotId, inPunchId, outPunchId }] — inMin or outMin null when that punch is missing.
 */
function pairPunchesV12171(punches) {
  const out = []; let open = null;
  for (const p of punches || []) {
    if (p.punchType === 'IN') {
      if (open) out.push(open);
      open = { inMin: p.min, outMin: null, slotId: p.slotId || null, inPunchId: p.punchId, outPunchId: null };
    } else if (p.punchType === 'OUT') {
      if (open && open.slotId && p.slotId && open.slotId !== p.slotId) {
        // IN at slot A, OUT at slot B (forgot to punch out at A): two missing punches, never one cross-branch interval
        out.push(open); open = null;
        out.push({ inMin: null, outMin: p.min, slotId: p.slotId, inPunchId: null, outPunchId: p.punchId });
      } else if (open) { open.outMin = p.min; open.outPunchId = p.punchId; if (!open.slotId) open.slotId = p.slotId || null; out.push(open); open = null; }
      else out.push({ inMin: null, outMin: p.min, slotId: p.slotId || null, inPunchId: null, outPunchId: p.punchId });
    }
  }
  if (open) out.push(open);
  return out;
}

/** Give every interval a slot: its own slot_id, else the live slot it overlaps most (legacy / HR-manual punches). */
function assignIntervalsV12171(slots, intervals) {
  const live = (slots || []).filter((s) => s.status !== 'CANCELLED');
  const ids = new Set(live.map((s) => s.slotId));
  return (intervals || []).map((iv) => {
    if (iv.slotId && ids.has(iv.slotId)) return iv;
    const s0 = iv.inMin != null ? iv.inMin : iv.outMin; const e0 = iv.outMin != null ? iv.outMin : iv.inMin;
    let best = null; let bestOv = -1;
    for (const s of live) {
      const ov = Math.max(0, Math.min(e0, s.endMin) - Math.max(s0, s.startMin));
      const near = ov > 0 ? ov : -Math.min(Math.abs(s0 - s.startMin), Math.abs(e0 - s.endMin)) / 1000;
      if (near > bestOv) { bestOv = near; best = s; }
    }
    return Object.assign({}, iv, { slotId: best && bestOv > 0 ? best.slotId : null });
  });
}

/** Slot-level math. rules: { lateGraceMin, earlyGraceMin }. isPast: the slot's end time has passed. */
function computeSlotV12171(slot, intervals, rules, isPast) {
  const lateGrace = rules && Number.isFinite(rules.lateGraceMin) ? rules.lateGraceMin : 10;
  const earlyGrace = rules && Number.isFinite(rules.earlyGraceMin) ? rules.earlyGraceMin : 10;
  const mine = (intervals || []).filter((iv) => iv.slotId === slot.slotId).sort((a, b) => (a.inMin == null ? a.outMin : a.inMin) - (b.inMin == null ? b.outMin : b.inMin));
  const scheduled = slot.endMin - slot.startMin - (slot.breakMinutes || 0);
  const ins = mine.map((m) => m.inMin).filter((v) => v != null);
  const outs = mine.map((m) => m.outMin).filter((v) => v != null);
  const firstIn = ins.length ? Math.min(...ins) : null;
  const lastOut = outs.length ? Math.max(...outs) : null;
  const missingIn = mine.some((m) => m.inMin == null);
  const missingOut = mine.some((m) => m.outMin == null);
  const complete = mine.filter((m) => m.inMin != null && m.outMin != null);
  const gross = unionMinutesV12171(complete.map((m) => [m.inMin, m.outMin]));
  const brk = slot.breakMinutes || 0;
  const net = brk > 0 && gross > brk ? gross - brk : gross;
  const late = firstIn != null ? Math.max(0, Math.round(firstIn - slot.startMin)) : 0;
  const early = lastOut != null ? Math.max(0, Math.round(slot.endMin - lastOut)) : 0;
  const ot = complete.length && !missingOut ? Math.max(0, Math.round(net - scheduled)) : 0;
  const short = complete.length && !missingOut ? Math.max(0, Math.round(scheduled - net)) : 0;
  let status;
  if (!mine.length) status = isPast ? 'ABSENT' : 'PENDING';
  else if (missingOut) status = isPast ? 'MISSING_OUT' : 'IN_PROGRESS';
  else if (missingIn) status = 'MISSING_IN';
  else if (late > lateGrace) status = 'LATE';
  else if (early > earlyGrace) status = 'EARLY_EXIT';
  else if (short > Math.max(lateGrace, earlyGrace)) status = 'SHORT_HOURS';
  else status = 'PRESENT';
  return { slotId: slot.slotId, branch: slot.branch, startMin: slot.startMin, endMin: slot.endMin, breakMinutes: brk,
    scheduledMinutes: scheduled, actualMinutes: Math.round(net), grossMinutes: Math.round(gross), lateMinutes: late, earlyMinutes: early,
    overtimeMinutes: ot, shortMinutes: short, firstInMin: firstIn, lastOutMin: lastOut, missingIn, missingOut, status,
    intervals: complete.map((m) => [m.inMin, m.outMin]) };
}

/**
 * Day totals for one employee from slot results. Scheduled = union of slot windows − breaks (overlapping windows counted once).
 * Actual = union of slot-linked punched intervals − breaks − travel minutes between consecutive slots at different branches
 * (+ HR-approved travel, capped at what was actually inside punched time).
 */
function aggregateDayV12171(slots, slotResults) {
  const live = (slots || []).filter((s) => s.status !== 'CANCELLED').sort((a, b) => a.startMin - b.startMin);
  const windows = live.map((s) => [s.startMin, s.endMin]);
  const breaks = (slotResults || []).reduce((t, r) => t + (r.grossMinutes > r.breakMinutes && r.breakMinutes > 0 ? r.breakMinutes : 0), 0);
  const scheduledUnion = unionMinutesV12171(windows);
  const scheduledSum = live.reduce((t, s) => t + (s.endMin - s.startMin), 0);
  const allIv = (slotResults || []).flatMap((r) => r.intervals || []);
  const punchedUnion = unionMinutesV12171(allIv);
  const travelWindows = [];
  for (let i = 1; i < live.length; i++) {
    const p = live[i - 1]; const n = live[i];
    if (cleanLow(p.branch) !== cleanLow(n.branch) && n.startMin > p.endMin) travelWindows.push([p.endMin, n.startMin]);
  }
  const travelInside = intersectMinutesV12171(allIv, travelWindows);
  const travelApproved = live.reduce((t, s) => t + (Number(s.travelMinutesApproved) || 0), 0);
  const travelCounted = Math.min(travelApproved, travelInside);
  const actual = Math.max(0, punchedUnion - travelInside + travelCounted - breaks);
  const scheduled = Math.max(0, scheduledUnion - live.reduce((t, s) => t + (s.breakMinutes || 0), 0));
  const sum = (k) => (slotResults || []).reduce((t, r) => t + (Number(r[k]) || 0), 0);
  return { slots: live.length, scheduledMinutes: scheduled, actualMinutes: Math.round(actual), overlapMinutesNotDoubleCounted: scheduledSum - scheduledUnion,
    travelMinutesExcluded: Math.round(travelInside - travelCounted), travelMinutesApprovedCounted: Math.round(travelCounted),
    lateMinutes: sum('lateMinutes'), earlyMinutes: sum('earlyMinutes'), overtimeMinutes: Math.max(0, Math.round(actual - scheduled)),
    shortMinutes: Math.max(0, Math.round(scheduled - actual)), missingPunches: (slotResults || []).filter((r) => r.missingIn || r.missingOut || r.status === 'ABSENT').length,
    completed: (slotResults || []).filter((r) => /^(PRESENT|LATE|EARLY_EXIT|SHORT_HOURS)$/.test(r.status)).length,
    pending: (slotResults || []).filter((r) => /^(PENDING|IN_PROGRESS)$/.test(r.status)).length };
}

/** Pick the slot a new punch belongs to: same branch, IN → nearest upcoming / current open slot; OUT → the slot left open. */
function matchSlotForPunchV12171(slots, branch, punchType, nowMin, linkedPunches) {
  const live = (slots || []).filter((s) => s.status !== 'CANCELLED' && cleanLow(s.branch) === cleanLow(branch));
  if (!live.length) return null;
  const openSlotIds = new Set();
  const bySlot = {};
  for (const p of linkedPunches || []) { if (!p.slotId) continue; bySlot[p.slotId] = p.punchType; }
  for (const [id, last] of Object.entries(bySlot)) if (last === 'IN') openSlotIds.add(id);
  if (punchType === 'OUT') {
    const open = live.find((s) => openSlotIds.has(s.slotId));
    if (open) return open;
  }
  let best = null; let bestD = Infinity;
  for (const s of live) {
    const d = nowMin < s.startMin ? s.startMin - nowMin : nowMin > s.endMin ? nowMin - s.endMin : 0;
    if (d < bestD) { bestD = d; best = s; }
  }
  return best;
}

function csvCellV12171(v) {
  const s = String(v == null ? '' : v);
  const safe = /^[=+\-@\t\r]/.test(s) ? "'" + s : s; // spreadsheet-formula injection guard
  return /[",\n\r]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
}
/** rows: [{ employeeCode, employeeName, date, branch, shift, startMin, endMin, firstInMin, lastOutMin, scheduledMinutes, actualMinutes, lateMinutes, earlyMinutes, overtimeMinutes, status }] */
function exportCsvV12171(rows) {
  const lines = [EXPORT_COLUMNS_V12171.join(',')];
  for (const r of rows || []) {
    lines.push([r.employeeCode, r.employeeName, r.date, r.branch, r.shift || '', minToHhmmV12171(r.startMin), minToHhmmV12171(r.endMin),
      minToHhmmV12171(r.firstInMin), minToHhmmV12171(r.lastOutMin), hours2(r.scheduledMinutes), hours2(r.actualMinutes),
      r.lateMinutes || 0, r.earlyMinutes || 0, hours2(r.overtimeMinutes), r.status].map(csvCellV12171).join(','));
  }
  return '﻿' + lines.join('\r\n') + '\r\n';
}

// ============================================================================
// Database helpers
// ============================================================================
const hasPool = (p) => Boolean(p && typeof p.query === 'function');
function slotRowV12171(r) {
  return { slotId: r.slot_id, employeeCode: r.employee_code, employeeName: cleanStr(r.full_name || r.employee_name), dutyDate: ymdOfV12171(r.duty_date), branch: cleanStr(r.branch),
    shiftId: r.shift_id || null, startMin: timeToMinV12171(String(r.start_time)), endMin: timeToMinV12171(String(r.end_time)), breakMinutes: Number(r.break_minutes || 0),
    scheduledMinutes: Number(r.scheduled_minutes || 0), status: r.status, overlapOverride: Boolean(r.overlap_override), overrideReason: cleanStr(r.override_reason),
    overrideBy: cleanStr(r.override_by), travelMinutesApproved: Number(r.travel_minutes_approved || 0), notes: cleanStr(r.notes), createdBy: cleanStr(r.created_by),
    updatedBy: cleanStr(r.updated_by), version: Number(r.version || 1), lateGraceMin: r.late_grace_min == null ? 10 : Number(r.late_grace_min), earlyGraceMin: r.early_grace_min == null ? 10 : Number(r.early_grace_min) };
}
function ymdOfV12171(v) {
  if (!v) return '';
  if (v instanceof Date) return new Date(v.getTime() + IST_MS).toISOString().slice(0, 10) === v.toISOString().slice(0, 10) ? v.toISOString().slice(0, 10) : (v.getUTCHours() >= 12 ? new Date(v.getTime() + IST_MS).toISOString().slice(0, 10) : v.toISOString().slice(0, 10));
  return String(v).slice(0, 10);
}
const istMinOfTs = (ts, ymd) => (new Date(ts).getTime() - Date.parse(ymd + 'T00:00:00Z') + IST_MS) / 60000;
const todayIst = () => new Date(Date.now() + IST_MS).toISOString().slice(0, 10);
const nowMinIst = () => { const d = new Date(Date.now() + IST_MS); return d.getUTCHours() * 60 + d.getUTCMinutes(); };

async function slotsProvisionedV12171(db) {
  const r = await db.query(`/*q:v12171-provisioned*/ SELECT to_regclass('public.pulse_duty_slots') IS NOT NULL AS ok,
    EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'pulse_attendance_punches' AND column_name = 'slot_id') AS col`);
  return Boolean(r.rows[0] && r.rows[0].ok && r.rows[0].col);
}

/** For the ESS punch pipeline: the employee's live slots on workDate + those branches' active geofences. Never throws. */
async function slotPunchContextV12171(db, code, workDate) {
  try {
    if (!hasPool(db) || !(await slotsProvisionedV12171(db))) return { provisioned: false, slots: [], geos: [], linked: [] };
    const r = await db.query(`/*q:v12171-slot-ctx*/ SELECT * FROM pulse_duty_slots WHERE employee_code = $1 AND duty_date = $2::date AND status = 'SCHEDULED' ORDER BY start_time`, [code, workDate]);
    const slots = (r.rows || []).map(slotRowV12171);
    if (!slots.length) return { provisioned: true, slots: [], geos: [], linked: [] };
    const branches = Array.from(new Set(slots.map((s) => s.branch)));
    const [g, p] = await Promise.all([
      db.query('/*q:v12171-slot-geo*/ SELECT * FROM pulse_geofences WHERE active AND branch = ANY($1::text[])', [branches]),
      db.query(`/*q:v12171-slot-linked*/ SELECT punch_type, slot_id FROM pulse_attendance_punches WHERE employee_code = $1 AND work_date = $2::date AND status = 'ACCEPTED' ORDER BY seq_no`, [code, workDate])
    ]);
    return { provisioned: true, slots, geos: g.rows || [], linked: (p.rows || []).map((x) => ({ punchType: x.punch_type, slotId: x.slot_id })) };
  } catch (_e) { return { provisioned: false, slots: [], geos: [], linked: [] }; }
}

/** Build the slot report for codes × [from, to]. Employees without slots are simply absent from the result. */
async function buildSlotReportV12171(db, { from, to, employeeCode, branch }) {
  const params = [from, to]; const conds = [`s.duty_date BETWEEN $1::date AND $2::date`, `s.status = 'SCHEDULED'`];
  if (employeeCode) { params.push(employeeCode); conds.push(`s.employee_code = $${params.length}`); }
  if (branch) { params.push(branch); conds.push(`s.branch = $${params.length}`); }
  const sr = await db.query(`/*q:v12171-report-slots samyak:heavy-read*/ SELECT s.*, e.full_name, sh.late_grace_min, sh.early_grace_min, sh.name AS shift_name
      FROM pulse_duty_slots s JOIN pulse_employees e ON e.employee_code = s.employee_code LEFT JOIN pulse_shifts sh ON sh.shift_id = s.shift_id
     WHERE ${conds.join(' AND ')} ORDER BY s.employee_code, s.duty_date, s.start_time LIMIT 20000`, params);
  const slots = (sr.rows || []).map((r) => Object.assign(slotRowV12171(r), { shiftName: cleanStr(r.shift_name) }));
  const codes = Array.from(new Set(slots.map((s) => s.employeeCode)));
  let punches = [];
  if (codes.length) {
    const pr = await db.query(`/*q:v12171-report-punches samyak:heavy-read*/ SELECT employee_code, work_date, punch_type, seq_no, effective_ts, slot_id, punch_id
        FROM pulse_attendance_punches WHERE employee_code = ANY($1::text[]) AND work_date BETWEEN $2::date AND $3::date AND status = 'ACCEPTED' ORDER BY employee_code, work_date, seq_no`, [codes, from, to]);
    punches = pr.rows || [];
  }
  const byDay = new Map();
  for (const s of slots) { const k = s.employeeCode + '|' + s.dutyDate; if (!byDay.has(k)) byDay.set(k, { slots: [], punches: [] }); byDay.get(k).slots.push(s); }
  for (const p of punches) { const ymd = ymdOfV12171(p.work_date); const k = p.employee_code + '|' + ymd; if (byDay.has(k)) byDay.get(k).punches.push({ punchType: p.punch_type, min: istMinOfTs(p.effective_ts, ymd), slotId: p.slot_id, punchId: Number(p.punch_id) }); }
  const today = todayIst(); const nowMin = nowMinIst();
  const rows = []; const days = [];
  for (const [k, d] of byDay) {
    const [code, ymd] = k.split('|');
    const intervals = assignIntervalsV12171(d.slots, pairPunchesV12171(d.punches));
    const results = d.slots.map((s) => {
      const isPast = ymd < today || (ymd === today && nowMin > s.endMin);
      return Object.assign(computeSlotV12171(s, intervals, { lateGraceMin: s.lateGraceMin, earlyGraceMin: s.earlyGraceMin }, isPast),
        { employeeCode: code, employeeName: s.employeeName, date: ymd, shift: s.shiftName || s.shiftId || '', overlapOverride: s.overlapOverride, travelMinutesApproved: s.travelMinutesApproved });
    });
    rows.push(...results);
    days.push(Object.assign({ employeeCode: code, employeeName: d.slots[0].employeeName, date: ymd, unassignedIntervals: intervals.filter((i) => !i.slotId).length }, aggregateDayV12171(d.slots, results)));
  }
  const month = {}; const branchSum = {};
  for (const d of days) {
    const m = month[d.employeeCode] || (month[d.employeeCode] = { employeeCode: d.employeeCode, employeeName: d.employeeName, days: 0, scheduledMinutes: 0, actualMinutes: 0, lateMinutes: 0, earlyMinutes: 0, overtimeMinutes: 0, shortMinutes: 0, missingPunches: 0 });
    m.days += 1; for (const f of ['scheduledMinutes', 'actualMinutes', 'lateMinutes', 'earlyMinutes', 'overtimeMinutes', 'shortMinutes', 'missingPunches']) m[f] += d[f];
  }
  for (const r of rows) {
    const b = branchSum[r.branch] || (branchSum[r.branch] = { branch: r.branch, slots: 0, scheduledMinutes: 0, actualMinutes: 0, lateMinutes: 0, earlyMinutes: 0, overtimeMinutes: 0 });
    b.slots += 1; b.scheduledMinutes += r.scheduledMinutes; b.actualMinutes += r.actualMinutes; b.lateMinutes += r.lateMinutes; b.earlyMinutes += r.earlyMinutes; b.overtimeMinutes += r.overtimeMinutes;
  }
  return { rows, days, monthly: Object.values(month), branches: Object.values(branchSum) };
}

function dutyHrAllowedV12171(viewer, role) {
  if (!viewer || viewer.isPartner || (role && role.isZeroSalary)) return false;
  if (viewer.isCmd || (role && role.isRakesh)) return true;
  const extra = cleanStr(process.env.SAMYAK_V12171_PULSE_DUTY_HR_EMAILS).toLowerCase().split(/[\s,;]+/).filter(Boolean);
  return Boolean(extra.length && (extra.includes(cleanLow(viewer.email)) || extra.includes(cleanLow(viewer.realEmail))));
}
function newSlotIdV12171(code, ymd) {
  return ('DS-' + ymd.replace(/-/g, '') + '-' + cleanStr(code).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) + '-' + crypto.randomBytes(3).toString('hex').toUpperCase()).slice(0, 63);
}

// ============================================================================
// Help & Training + Ask Kanha KB (runtime addition, same pattern as v12.1.69)
// ============================================================================
const KB_ADDITIONS_V12171 = Object.freeze([
  { ruleId: 'HELP_PULSE_MULTISLOT_V12171', category: 'Module Guides', title: 'Samyak Pulse — Multi-Branch Duty Slots (one employee, several branches in a day)', roles: ['ALL'],
    keywords: 'multi branch duty, duty slot, two branches, branch slot, split shift, multi slot attendance, duty schedule, travel time, unassigned branch, pulse slot export',
    steps: [
      'HR (CMD / Rakesh only): Samyak Pulse → HR Admin Cockpit → 🗓️ Multi-Branch Duty → enter Employee Code + Duty Date → pick Branch, Start, End, Break → "+ Add Another Branch / Time Slot" for each extra branch → Save.',
      'Overlapping or duplicate timings are blocked. Only CMD / Rakesh can approve an overlap, with a written reason; every create / reschedule / cancel / override is kept in History.',
      'Staff: in Pulse ESS the Home card shows today\'s slots; punch IN when you reach each branch and OUT when you leave it (selfie + GPS inside that branch\'s geofence). The confirmation names the duty slot.',
      'A valid punch at a branch that is not one of your slots that day is saved but flagged "not an assigned duty branch" and goes to the HR exceptions queue.',
      'Hours come only from slot punches: overlapping minutes are counted once, travel between branches is not work time unless HR approves travel minutes on the slot.',
      'Export (one row per slot): Employee Code, Employee Name, Date, Branch, Shift, Start Time, End Time, Punch In, Punch Out, Scheduled Hours, Actual Hours, Late Minutes, Early Minutes, Overtime, Attendance Status.',
      'Employees without duty slots keep their normal single shift — nothing changes for them.'
    ] }
]);
function installKbAdditionsV12171() {
  try {
    const kb = require('./samyak_v1049_central_automation_tab_unified_help_and_failfast_parity').UNIFIED_HELP_KB_29_V1049;
    if (!Array.isArray(kb)) return 0;
    let n = 0;
    for (const t of KB_ADDITIONS_V12171) if (!kb.some((x) => x && x.ruleId === t.ruleId)) { kb.push(Object.assign({}, t)); n += 1; }
    return n;
  } catch (_e) { return 0; }
}

// ============================================================================
// Routes
// ============================================================================
function mountV12171PulseDutyRoutes(app, deps = {}) {
  installKbAdditionsV12171();
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const pulse = require('./samyak_v12145_pulse_hrms_engine');
  const P = '/api/v12171/pulse';
  const fail = (res, http, code, error, extra) => res.status(http).json(Object.assign({ ok: false, code, error }, extra || {}));
  const wrap = (fn) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = getPool();
    if (!hasPool(pool)) return fail(res, 503, 'DB_UNAVAILABLE', 'Database unavailable.');
    try {
      if (!(await slotsProvisionedV12171(pool))) return fail(res, 503, 'PULSE_SLOTS_NOT_PROVISIONED', 'Multi-branch duty slots are not provisioned yet (migration v12171/001 pending).');
      return await fn(req, res, pool);
    } catch (e) {
      if (e && e.code === '23505') return fail(res, 409, 'SLOT_DUPLICATE', 'That exact slot (employee, date, branch, start) already exists.');
      if (e && e.code === '23514') return fail(res, 409, 'RULE_VIOLATION', 'Blocked by a data rule.');
      if (e && e.code === '23503') return fail(res, 400, 'UNKNOWN_REFERENCE', 'Unknown employee or shift.');
      if (e && e.http) return fail(res, e.http, e.code, e.message);
      return fail(res, 500, 'V12171_ERROR', `v12.1.71: ${cleanStr(e && e.message).slice(0, 160)}`);
    }
  };
  // Access: CMD or Rakesh only (+ optional explicit allow-list SAMYAK_V12171_PULSE_DUTY_HR_EMAILS, empty by default).
  // Everyone else — Sub-Admins, Meghna, Monika, Priyanka, partners, staff — gets 403. Responses never carry pay fields.
  const hr = (need, fn) => wrap(async (req, res, pool) => {
    const viewer = pulse.resolveViewerV12145(req, deps);
    if (!viewer) return fail(res, 401, 'AUTH_REQUIRED_V12171', 'Sign in required.');
    const role = pulse.pulseRoleV12145(viewer, deps) || {};
    if (!dutyHrAllowedV12171(viewer, role)) return fail(res, 403, 'PULSE_DUTY_HR_403', 'Multi-Branch Duty Schedule is restricted to CMD and Rakesh (HR).');
    const origJson = res.json.bind(res);
    res.json = (body) => origJson(pulse.stripSalaryDeepV12145(body));
    return fn(req, res, pool, role, viewer);
  });
  const hist = (db, slotId, action, before, after, reason, actor) => db.query(`/*q:v12171-hist*/ INSERT INTO pulse_duty_slot_history (slot_id, action, before_json, after_json, reason, actor) VALUES ($1,$2,$3::jsonb,$4::jsonb,$5,$6)`,
    [slotId, action, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null, cleanStr(reason).slice(0, 500) || null, actor]);
  const geoBranches = async (db, branches) => {
    const r = await db.query('/*q:v12171-geo-check*/ SELECT DISTINCT branch FROM pulse_geofences WHERE active AND branch = ANY($1::text[])', [branches]);
    const have = new Set((r.rows || []).map((x) => x.branch));
    return branches.filter((b) => !have.has(b));
  };

  app.get(`${P}/admin/duty-slots`, hr('view', async (req, res, pool, role) => {
    const from = isYmd(req.query.from) ? req.query.from : todayIst();
    const to = isYmd(req.query.to) ? req.query.to : from;
    const params = [from, to]; const conds = ['s.duty_date BETWEEN $1::date AND $2::date'];
    if (cleanStr(req.query.employee)) { params.push(cleanStr(req.query.employee)); conds.push(`s.employee_code = $${params.length}`); }
    if (cleanStr(req.query.branch)) { params.push(cleanStr(req.query.branch)); conds.push(`s.branch = $${params.length}`); }
    if (req.query.includeCancelled !== '1') conds.push(`s.status = 'SCHEDULED'`);
    const r = await pool.query(`/*q:v12171-slots-list*/ SELECT s.*, e.full_name FROM pulse_duty_slots s JOIN pulse_employees e ON e.employee_code = s.employee_code WHERE ${conds.join(' AND ')} ORDER BY s.duty_date, e.full_name, s.start_time LIMIT 5000`, params);
    return res.json({ ok: true, version: VER_V12171, from, to, canEdit: true, canOverride: true, slots: (r.rows || []).map(slotRowV12171) });
  }));

  // Assign 1..N slots to one employee on one date (+ Add Another Branch / Time Slot)
  app.post(`${P}/admin/duty-slots`, hr('edit', async (req, res, pool, role, viewer) => {
    const b = req.body || {};
    const code = cleanStr(b.employeeCode);
    const ymd = cleanStr(b.dutyDate);
    if (!code || !isYmd(ymd)) return fail(res, 400, 'BAD_INPUT', 'Employee Code and Duty Date (YYYY-MM-DD) are required.');
    const inputs = Array.isArray(b.slots) ? b.slots : [];
    if (!inputs.length) return fail(res, 400, 'NO_SLOTS', 'Add at least one branch / time slot.');
    const normed = [];
    for (const s of inputs) { const n = normSlotInputV12171(s); if (!n.ok) return fail(res, 400, 'BAD_SLOT', n.error); normed.push(n.slot); }
    const emp = await pool.query('/*q:v12171-emp*/ SELECT employee_code, full_name, status FROM pulse_employees WHERE employee_code = $1', [code]);
    if (!emp.rows[0]) return fail(res, 404, 'UNKNOWN_EMPLOYEE', `Employee ${code} not found in Pulse.`);
    if (emp.rows[0].status !== 'ACTIVE') return fail(res, 409, 'INACTIVE_EMPLOYEE', `Employee ${code} is not active.`);
    const existing = await pool.query(`/*q:v12171-day-slots*/ SELECT * FROM pulse_duty_slots WHERE employee_code = $1 AND duty_date = $2::date AND status = 'SCHEDULED'`, [code, ymd]);
    const current = (existing.rows || []).map(slotRowV12171);
    if (current.length + normed.length > MAX_SLOTS_PER_DAY_V12171) return fail(res, 400, 'TOO_MANY_SLOTS', `At most ${MAX_SLOTS_PER_DAY_V12171} slots per employee per day.`);
    const overlaps = findOverlapsV12171(current.concat(normed.map((s, i) => Object.assign({ slotId: `new#${i + 1}` }, s))));
    const reason = cleanStr(b.overrideReason);
    if (overlaps.length) {
      if (!reason) return fail(res, 409, 'SLOT_OVERLAP', 'Overlapping or duplicate duty slots on this date. Fix the timings, or ask CMD / Rakesh to approve with a reason.', { overlaps });
    }
    const noGeo = await geoBranches(pool, Array.from(new Set(normed.map((s) => s.branch))));
    const actor = cleanLow(viewer.realEmail || viewer.email);
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    const db = client || pool; const created = [];
    try {
      await db.query('BEGIN');
      await db.query('/*q:v12171-lock*/ SELECT pg_advisory_xact_lock(hashtext($1))', [`pulse-duty:${code}:${ymd}`]);
      for (const s of normed) {
        const id = newSlotIdV12171(code, ymd);
        const ov = overlaps.length > 0;
        await db.query(`/*q:v12171-slot-insert*/ INSERT INTO pulse_duty_slots (slot_id, employee_code, duty_date, branch, shift_id, start_time, end_time, break_minutes, overlap_override, override_reason, override_by, override_at, notes, created_by)
          VALUES ($1,$2,$3::date,$4,$5,$6::time,$7::time,$8,$9,$10,$11,$12,$13,$14)`,
        [id, code, ymd, s.branch, s.shiftId, minToHhmmV12171(s.startMin), minToHhmmV12171(s.endMin), s.breakMinutes, ov, ov ? reason : null, ov ? actor : null, ov ? new Date().toISOString() : null, s.notes || null, actor]);
        const after = { branch: s.branch, start: minToHhmmV12171(s.startMin), end: minToHhmmV12171(s.endMin), breakMinutes: s.breakMinutes, shiftId: s.shiftId, dutyDate: ymd };
        await hist(db, id, 'CREATE', null, after, null, actor);
        if (ov) await hist(db, id, 'OVERRIDE', null, { overlaps }, reason, actor);
        created.push(Object.assign({ slotId: id }, after));
      }
      await db.query('COMMIT');
    } catch (e) { try { await db.query('ROLLBACK'); } catch (_e) {} throw e; } finally { if (client && client.release) client.release(); }
    return res.status(201).json({ ok: true, employeeCode: code, dutyDate: ymd, created, overlapApproved: overlaps.length ? { overlaps, reason } : null,
      warnings: noGeo.length ? [`No active attendance geofence for: ${noGeo.join(', ')} — punches there will be rejected until HR adds one.`] : [] });
  }));

  const loadSlot = async (db, id) => { const r = await db.query('/*q:v12171-slot-get*/ SELECT * FROM pulse_duty_slots WHERE slot_id = $1', [cleanStr(id)]); return r.rows[0] ? slotRowV12171(r.rows[0]) : null; };

  app.post(`${P}/admin/duty-slots/:slotId/reschedule`, hr('edit', async (req, res, pool, role, viewer) => {
    const cur = await loadSlot(pool, req.params.slotId);
    if (!cur) return fail(res, 404, 'UNKNOWN_SLOT', 'Slot not found.');
    if (cur.status !== 'SCHEDULED') return fail(res, 409, 'SLOT_CANCELLED', 'A cancelled slot cannot be rescheduled.');
    const b = req.body || {};
    const linked = await pool.query('/*q:v12171-slot-punched*/ SELECT COUNT(*)::int n FROM pulse_attendance_punches WHERE slot_id = $1 AND status = \'ACCEPTED\'', [cur.slotId]);
    if (linked.rows[0].n > 0) return fail(res, 409, 'SLOT_HAS_PUNCHES', 'This slot already has punches; add a new slot instead (history is kept).');
    const n = normSlotInputV12171({ branch: b.branch || cur.branch, startTime: b.startTime || minToHhmmV12171(cur.startMin), endTime: b.endTime || minToHhmmV12171(cur.endMin), breakMinutes: b.breakMinutes == null ? cur.breakMinutes : b.breakMinutes, shiftId: b.shiftId || cur.shiftId });
    if (!n.ok) return fail(res, 400, 'BAD_SLOT', n.error);
    const ymd = isYmd(b.dutyDate) ? b.dutyDate : cur.dutyDate;
    const others = await pool.query(`/*q:v12171-day-slots*/ SELECT * FROM pulse_duty_slots WHERE employee_code = $1 AND duty_date = $2::date AND status = 'SCHEDULED' AND slot_id <> $3`, [cur.employeeCode, ymd, cur.slotId]);
    const overlaps = findOverlapsV12171((others.rows || []).map(slotRowV12171).concat([Object.assign({ slotId: cur.slotId }, n.slot)]));
    const reason = cleanStr(b.overrideReason);
    if (overlaps.length && !reason) return fail(res, 409, 'SLOT_OVERLAP', 'The new timing overlaps another slot. Fix it, or ask CMD / Rakesh to approve with a reason.', { overlaps });
    const actor = cleanLow(viewer.realEmail || viewer.email);
    const before = { branch: cur.branch, start: minToHhmmV12171(cur.startMin), end: minToHhmmV12171(cur.endMin), breakMinutes: cur.breakMinutes, dutyDate: cur.dutyDate };
    const after = { branch: n.slot.branch, start: minToHhmmV12171(n.slot.startMin), end: minToHhmmV12171(n.slot.endMin), breakMinutes: n.slot.breakMinutes, dutyDate: ymd };
    const client = typeof pool.connect === 'function' ? await pool.connect() : null; const db = client || pool;
    try {
      await db.query('BEGIN');
      await db.query(`/*q:v12171-slot-resched*/ UPDATE pulse_duty_slots SET duty_date = $2::date, branch = $3, start_time = $4::time, end_time = $5::time, break_minutes = $6, shift_id = $7,
          overlap_override = $8, override_reason = CASE WHEN $8 THEN $9 ELSE NULL END, override_by = CASE WHEN $8 THEN $10 ELSE NULL END, override_at = CASE WHEN $8 THEN NOW() ELSE NULL END,
          updated_by = $10, updated_at = NOW(), version = version + 1 WHERE slot_id = $1 AND version = $11`,
      [cur.slotId, ymd, n.slot.branch, after.start, after.end, n.slot.breakMinutes, n.slot.shiftId, overlaps.length > 0, reason || null, actor, cur.version]);
      await hist(db, cur.slotId, 'RESCHEDULE', before, after, cleanStr(b.reason), actor);
      if (overlaps.length) await hist(db, cur.slotId, 'OVERRIDE', null, { overlaps }, reason, actor);
      await db.query('COMMIT');
    } catch (e) { try { await db.query('ROLLBACK'); } catch (_e) {} throw e; } finally { if (client && client.release) client.release(); }
    return res.json({ ok: true, slotId: cur.slotId, before, after });
  }));

  app.post(`${P}/admin/duty-slots/:slotId/cancel`, hr('edit', async (req, res, pool, role, viewer) => {
    const cur = await loadSlot(pool, req.params.slotId);
    if (!cur) return fail(res, 404, 'UNKNOWN_SLOT', 'Slot not found.');
    const reason = cleanStr(req.body && req.body.reason);
    if (reason.length < 3) return fail(res, 400, 'REASON_REQUIRED', 'A reason is required to cancel a slot.');
    if (cur.status === 'CANCELLED') return res.json({ ok: true, slotId: cur.slotId, alreadyCancelled: true });
    const actor = cleanLow(viewer.realEmail || viewer.email);
    await pool.query(`/*q:v12171-slot-cancel*/ UPDATE pulse_duty_slots SET status = 'CANCELLED', updated_by = $2, updated_at = NOW(), version = version + 1 WHERE slot_id = $1`, [cur.slotId, actor]);
    await hist(pool, cur.slotId, 'CANCEL', { status: 'SCHEDULED' }, { status: 'CANCELLED' }, reason, actor);
    return res.json({ ok: true, slotId: cur.slotId, cancelled: true });
  }));

  app.post(`${P}/admin/duty-slots/:slotId/travel`, hr('edit', async (req, res, pool, role, viewer) => {
    const cur = await loadSlot(pool, req.params.slotId);
    if (!cur) return fail(res, 404, 'UNKNOWN_SLOT', 'Slot not found.');
    const minutes = Number(req.body && req.body.minutes);
    const reason = cleanStr(req.body && req.body.reason);
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 240) return fail(res, 400, 'BAD_MINUTES', 'Travel minutes must be 0–240.');
    if (reason.length < 3) return fail(res, 400, 'REASON_REQUIRED', 'A reason is required to approve travel time.');
    const actor = cleanLow(viewer.realEmail || viewer.email);
    await pool.query(`/*q:v12171-slot-travel*/ UPDATE pulse_duty_slots SET travel_minutes_approved = $2, travel_approved_by = CASE WHEN $2 > 0 THEN $3 ELSE NULL END, updated_by = $3, updated_at = NOW(), version = version + 1 WHERE slot_id = $1`, [cur.slotId, minutes, actor]);
    await hist(pool, cur.slotId, 'TRAVEL_APPROVE', { travelMinutesApproved: cur.travelMinutesApproved }, { travelMinutesApproved: minutes }, reason, actor);
    return res.json({ ok: true, slotId: cur.slotId, travelMinutesApproved: minutes });
  }));

  app.get(`${P}/admin/duty-slots/:slotId/history`, hr('view', async (req, res, pool) => {
    const r = await pool.query('/*q:v12171-slot-hist*/ SELECT action, before_json, after_json, reason, actor, at FROM pulse_duty_slot_history WHERE slot_id = $1 ORDER BY at, history_id', [cleanStr(req.params.slotId)]);
    return res.json({ ok: true, slotId: cleanStr(req.params.slotId), history: r.rows || [] });
  }));

  app.get(`${P}/admin/duty-report`, hr('view', async (req, res, pool) => {
    const from = isYmd(req.query.from) ? req.query.from : todayIst();
    const to = isYmd(req.query.to) ? req.query.to : from;
    if (Date.parse(to) - Date.parse(from) > 62 * 86400000 || to < from) return fail(res, 400, 'BAD_RANGE', 'Pick a range of up to 62 days.');
    const rep = await buildSlotReportV12171(pool, { from, to, employeeCode: cleanStr(req.query.employee), branch: cleanStr(req.query.branch) });
    const exc = await pool.query(`/*q:v12171-exc*/ SELECT exception_id, employee_code, punch_id, punch_type, reason, attempted_at, details FROM pulse_geofence_exceptions
       WHERE reason = 'UNASSIGNED_BRANCH' AND reviewed_at IS NULL AND attempted_at >= $1::date AND attempted_at < ($2::date + 1) ORDER BY attempted_at DESC LIMIT 200`, [from, to]);
    return res.json(Object.assign({ ok: true, version: VER_V12171, from, to, unassignedBranchExceptions: exc.rows || [] }, rep));
  }));

  app.get(`${P}/admin/duty-slots/export`, hr('view', async (req, res, pool) => {
    const from = isYmd(req.query.from) ? req.query.from : todayIst();
    const to = isYmd(req.query.to) ? req.query.to : from;
    if (Date.parse(to) - Date.parse(from) > 62 * 86400000 || to < from) return fail(res, 400, 'BAD_RANGE', 'Pick a range of up to 62 days.');
    const rep = await buildSlotReportV12171(pool, { from, to, employeeCode: cleanStr(req.query.employee), branch: cleanStr(req.query.branch) });
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="pulse-duty-slots-${from}_to_${to}.csv"`);
    return res.send(exportCsvV12171(rep.rows));
  }));

  // Employee Dashboard (ESS session, own record only)
  app.get(`${P}/ess/my-slots`, wrap(async (req, res, pool) => {
    const sess = await pulse.essSessionFromReqV12145(pool, req);
    if (!sess) return fail(res, 401, 'ESS_LOGIN_REQUIRED', 'Please log in to Samyak Pulse.');
    const today = todayIst();
    const from = isYmd(req.query.from) ? req.query.from : today.slice(0, 8) + '01';
    const to = isYmd(req.query.to) ? req.query.to : today;
    if (Date.parse(to) - Date.parse(from) > 62 * 86400000 || to < from) return fail(res, 400, 'BAD_RANGE', 'Pick a range of up to 62 days.');
    const rep = await buildSlotReportV12171(pool, { from, to, employeeCode: sess.code });
    const upcoming = await pool.query(`/*q:v12171-ess-upcoming*/ SELECT * FROM pulse_duty_slots WHERE employee_code = $1 AND duty_date > $2::date AND duty_date <= ($2::date + 14) AND status = 'SCHEDULED' ORDER BY duty_date, start_time`, [sess.code, to]);
    return res.json(pulse.stripSalaryDeepV12145({ ok: true, employeeCode: sess.code, from, to, slots: rep.rows, days: rep.days, monthly: rep.monthly[0] || null, upcoming: (upcoming.rows || []).map(slotRowV12171) }));
  }));
}

module.exports = {
  VER_V12171, EXPORT_COLUMNS_V12171, MAX_SLOTS_PER_DAY_V12171,
  timeToMinV12171, minToHhmmV12171, normSlotInputV12171, findOverlapsV12171, unionMinutesV12171, intersectMinutesV12171,
  pairPunchesV12171, assignIntervalsV12171, computeSlotV12171, aggregateDayV12171, matchSlotForPunchV12171, exportCsvV12171, csvCellV12171,
  KB_ADDITIONS_V12171, installKbAdditionsV12171, dutyHrAllowedV12171, slotPunchContextV12171, slotsProvisionedV12171, buildSlotReportV12171, mountV12171PulseDutyRoutes
};
