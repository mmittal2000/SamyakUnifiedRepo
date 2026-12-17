'use strict';
/* Gate 190 — v12.1.71: Samyak Pulse multi-branch & multi-slot duty schedule.
 *  A. Static wiring + additive migration.
 *  B. The 8 acceptance points on the pure engine (slots, separate records, geofence + unassigned branch, overlaps,
 *     no double count / no unapproved travel, export columns, single-shift untouched).
 *  C. Routes on an in-memory app (fake database): RBAC (CMD / Rakesh only; Monika, Priyanka, Meghna, Sub-Admin,
 *     partner 403), overlap guard 409 → override with reason, exact CSV columns, ESS own-slots login gate.
 *  D. Security invariants (receipt pause, GAS frozen, MM Vault, no secrets, no new CMD literal). */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const AT = String.fromCharCode(64);
const CMD = ['mmittal', '2000', AT, 'gmail.com'].join('');

(async () => {
  const E = require(path.join(SERVER, 'samyak_v12171_pulse_duty_slots_engine.js'));
  const pulse = require(path.join(SERVER, 'samyak_v12145_pulse_hrms_engine.js'));
  const eng = read(path.join(SERVER, 'samyak_v12171_pulse_duty_slots_engine.js'));
  const p45 = read(path.join(SERVER, 'samyak_v12145_pulse_hrms_engine.js'));
  const idx = read(path.join(SERVER, 'index.js'));
  const mig = read(path.join(PORTAL, 'migrations', 'v12171', '001_pulse_duty_slots.sql'));
  const cockpit = read(path.join(V260, 'samyak-v12145-pulse-cockpit.js'));
  const ess = read(path.join(V260, 'samyak-v12145-pulse-ess.js'));
  const hybrid = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));

  console.log('A. Static wiring');
  check('A1 engine mounted in index.js after the v12.1.45 Pulse mount', /mountV12145PulseRoutes[\s\S]{0,400}mountV12171PulseDutyRoutes/.test(idx));
  check('A2 migration is additive: no DROP TABLE / TRUNCATE / DELETE / UPDATE of existing rows', !/\bDROP\s+TABLE\b|\bTRUNCATE\b|\bDELETE\s+FROM\b|^\s*UPDATE\s/im.test(mig));
  check('A3 only ALTER on existing tables = ADD COLUMN IF NOT EXISTS slot_id (nullable) + widened exception reason CHECK',
    (mig.match(/ALTER TABLE/g) || []).length === 3 && /ALTER TABLE pulse_attendance_punches ADD COLUMN IF NOT EXISTS slot_id TEXT REFERENCES pulse_duty_slots\(slot_id\);/.test(mig) && /UNASSIGNED_BRANCH/.test(mig));
  const oldReasons = ['OUTSIDE_GEOFENCE', 'LOW_ACCURACY', 'NO_GPS', 'NO_SELFIE', 'SELFIE_TOO_SMALL', 'MOCK_LOCATION', 'NO_GEOFENCE_CONFIGURED', 'IMPOSSIBLE_TRAVEL', 'SEQUENCE', 'MONTH_LOCKED', 'INACTIVE_EMPLOYEE'];
  const newCheck = (mig.split('ADD CONSTRAINT pulse_geofence_exceptions_reason_check')[1] || '');
  check('A4 widened reason CHECK is a superset of every v12.1.45 reason', oldReasons.every((r) => newCheck.includes(`'${r}'`)));
  check('A5 history table is append-only (trigger blocks UPDATE / DELETE)', /BEFORE UPDATE OR DELETE ON pulse_duty_slot_history/.test(mig) && /APPEND_ONLY/.test(mig));
  check('A6 override audit enforced in the database (reason + by + at when overlap_override)', /pulse_duty_slot_override_audit CHECK \(NOT overlap_override OR/.test(mig));
  check('A7 punch INSERT names slot_id only when provisioned (deploy-before-migration safe)', /device_info\$\{slotCtx\.provisioned \? ', slot_id' : ''\}\)/.test(p45) && /slotCtx\.provisioned \? \[slotMatch/.test(p45));
  check('A8 slot context never throws into the punch pipeline (legacy path on any error)', /try \{ slotCtx = await require\('\.\/samyak_v12171_pulse_duty_slots_engine'\)\.slotPunchContextV12171/.test(p45) && /catch \(_e\) \{ return \{ provisioned: false/.test(eng));
  check('A9 HR cockpit tab "Multi-Branch Duty" with "+ Add Another Branch / Time Slot", shown only to CMD / Rakesh (canUnlock)', /role\.canUnlock\) tabs\.splice\(4, 0, \['duty'/.test(cockpit) && /\+ Add Another Branch \/ Time Slot/.test(cockpit) && /duty-slots\/export/.test(cockpit));
  check('A10 ESS Duty tab + today card only for multi-branch employees', /S\.duty && S\.duty\.any\) t\.splice/.test(ess) && /dutyTodayCardV12171\(\)/.test(ess) && /\/api\/v12171\/pulse\/ess\/my-slots/.test(ess));
  check('A11 cache-bust: cockpit ?v=12171 in the hybrid shell, ESS ?v=12171', /pulse-cockpit\.js\?v=12171/.test(hybrid) && /pulse-ess\.js\?v=12171/.test(p45));
  check('A12 punch confirmation names the duty slot / flags an unassigned branch', /duty slot \$\{ev\.branch\}/.test(p45) && /not an assigned duty branch today/.test(p45));

  const kbArr = require(path.join(SERVER, 'samyak_v1049_central_automation_tab_unified_help_and_failfast_parity.js')).UNIFIED_HELP_KB_29_V1049;
  E.installKbAdditionsV12171(); E.installKbAdditionsV12171();
  check('A13 Help & Ask Kanha KB: multi-branch duty topic installed once (idempotent), cockpit guide step present', kbArr.filter((x) => x.ruleId === 'HELP_PULSE_MULTISLOT_V12171').length === 1 && /tab: 'duty', title: 'Multi-Branch Duty/.test(p45));

  console.log('B. Acceptance points (pure engine)');
  const t = E.timeToMinV12171;
  const mk = (id, branch, s, e, brk, extra) => Object.assign({ slotId: id, branch, startMin: t(s), endMin: t(e), breakMinutes: brk || 0, status: 'SCHEDULED' }, extra || {});
  // (1)+(2) 2–4 branches for one employee on one date, distinct timings
  const four = [mk('S1', 'Pitampura', '08:00', '10:00'), mk('S2', 'Rohini', '10:30', '13:00'), mk('S3', 'Janakpuri', '14:00', '17:00', 30), mk('S4', 'Dwarka', '17:30', '19:30')];
  check('B1 four branch slots on one date validate and do not overlap', four.every((s) => E.normSlotInputV12171({ branch: s.branch, startTime: E.minToHhmmV12171(s.startMin), endTime: E.minToHhmmV12171(s.endMin), breakMinutes: s.breakMinutes }).ok) && E.findOverlapsV12171(four).length === 0);
  check('B2 each slot keeps its own start / end (distinct windows)', new Set(four.map((s) => s.startMin + '-' + s.endMin)).size === 4);
  check('B2b end ≤ start rejected; break ≥ slot rejected; missing branch rejected',
    !E.normSlotInputV12171({ branch: 'Rohini', startTime: '10:00', endTime: '09:00' }).ok && !E.normSlotInputV12171({ branch: 'Rohini', startTime: '10:00', endTime: '10:30', breakMinutes: 30 }).ok && !E.normSlotInputV12171({ branch: '', startTime: '10:00', endTime: '11:00' }).ok);
  // (3) separate attendance per slot
  const punches = [
    { punchType: 'IN', min: t('08:05'), slotId: 'S1', punchId: 1 }, { punchType: 'OUT', min: t('10:00'), slotId: 'S1', punchId: 2 },
    { punchType: 'IN', min: t('10:40'), slotId: 'S2', punchId: 3 }, { punchType: 'OUT', min: t('13:00'), slotId: 'S2', punchId: 4 },
    { punchType: 'IN', min: t('14:00'), slotId: 'S3', punchId: 5 }, { punchType: 'OUT', min: t('16:30'), slotId: 'S3', punchId: 6 }
  ];
  const iv = E.assignIntervalsV12171(four, E.pairPunchesV12171(punches));
  const res = four.map((s) => E.computeSlotV12171(s, iv, { lateGraceMin: 10, earlyGraceMin: 10 }, true));
  check('B3 one attendance result per slot, each from its own punches', res.length === 4 && res[0].actualMinutes === 115 && res[1].actualMinutes === 140 && res[2].firstInMin === t('14:00'));
  check('B3b slot math: S2 late 10 min → status (grace 10) PRESENT; S3 early 30 → EARLY_EXIT; S4 no punches → ABSENT', res[1].lateMinutes === 10 && res[1].status === 'PRESENT' && res[2].earlyMinutes === 30 && res[2].status === 'EARLY_EXIT' && res[3].status === 'ABSENT');
  check('B3c break deducted only from the slot that has it (S3: 150 gross − 30 = 120 actual, sched 150)', res[2].grossMinutes === 150 && res[2].actualMinutes === 120 && res[2].scheduledMinutes === 150);
  check('B3d future slot with no punch = PENDING, open slot = IN_PROGRESS today', E.computeSlotV12171(four[3], [], {}, false).status === 'PENDING' &&
    E.computeSlotV12171(four[0], [{ inMin: t('08:00'), outMin: null, slotId: 'S1' }], {}, false).status === 'IN_PROGRESS');
  // (4) geofence + unassigned branch
  const m1 = E.matchSlotForPunchV12171(four, 'Rohini', 'IN', t('10:25'), []);
  const m2 = E.matchSlotForPunchV12171(four, 'Model Town', 'IN', t('10:25'), []);
  check('B4 punch inside Rohini geofence links to the Rohini slot; a branch with no slot → null (UNASSIGNED_BRANCH)', m1 && m1.slotId === 'S2' && m2 === null);
  const two = [mk('A', 'Rohini', '09:00', '11:00'), mk('B', 'Rohini', '15:00', '17:00')];
  check('B4b two slots at one branch: IN at 14:50 → afternoon slot; OUT closes the slot left open', E.matchSlotForPunchV12171(two, 'Rohini', 'IN', t('14:50'), [{ punchType: 'IN', slotId: 'A' }, { punchType: 'OUT', slotId: 'A' }]).slotId === 'B' &&
    E.matchSlotForPunchV12171(two, 'Rohini', 'OUT', t('16:59'), [{ punchType: 'IN', slotId: 'B' }]).slotId === 'B');
  check('B4c geofence rule reused: inside 100 m accepted, 300 m away rejected OUTSIDE_GEOFENCE', (() => {
    const g = [{ geofence_id: 1, branch: 'Rohini', lat: 28.7041, lng: 77.1025, radius_m: 100, active: true }];
    const a = pulse.evaluateGeofenceV12145({ lat: 28.7041, lng: 77.1026, accuracyM: 20 }, g); const b = pulse.evaluateGeofenceV12145({ lat: 28.7068, lng: 77.1025, accuracyM: 20 }, g);
    return a.ok && a.branch === 'Rohini' && !b.ok && b.reason === 'OUTSIDE_GEOFENCE';
  })());
  // (5) missing punches + overlap guard
  const ov = E.findOverlapsV12171([mk('X', 'Rohini', '09:00', '12:00'), mk('Y', 'Dwarka', '11:00', '13:00'), mk('Z', 'Rohini', '09:00', '12:00')]);
  check('B5 overlap (60 min) and exact duplicate both detected', ov.some((o) => o.kind === 'OVERLAP' && o.minutes === 60) && ov.some((o) => o.kind === 'DUPLICATE'));
  check('B5b back-to-back slots (09–11, 11–13) are not an overlap', E.findOverlapsV12171([mk('X', 'Rohini', '09:00', '11:00'), mk('Y', 'Dwarka', '11:00', '13:00')]).length === 0);
  const miss = E.computeSlotV12171(four[0], E.pairPunchesV12171([{ punchType: 'IN', min: t('08:00'), slotId: 'S1', punchId: 1 }]), {}, true);
  const missIn = E.computeSlotV12171(four[1], E.pairPunchesV12171([{ punchType: 'OUT', min: t('13:00'), slotId: 'S2', punchId: 1 }]), {}, true);
  check('B5c missing OUT and missing IN flagged per slot', miss.status === 'MISSING_OUT' && miss.missingOut && missIn.status === 'MISSING_IN' && missIn.missingIn);
  const cross = E.pairPunchesV12171([{ punchType: 'IN', min: t('08:00'), slotId: 'S1', punchId: 1 }, { punchType: 'OUT', min: t('13:00'), slotId: 'S2', punchId: 2 }]);
  check('B5d IN at slot A + OUT at slot B = two missing punches, never one cross-branch interval', cross.length === 2 && cross[0].outMin === null && cross[1].inMin === null);
  // (6) no double count; travel excluded unless approved
  const ovSlots = [mk('P', 'Rohini', '09:00', '12:00', 0, { overlapOverride: true }), mk('Q', 'Dwarka', '11:00', '14:00', 0, { overlapOverride: true })];
  const ovIv = [{ inMin: t('09:00'), outMin: t('12:00'), slotId: 'P' }, { inMin: t('11:00'), outMin: t('14:00'), slotId: 'Q' }];
  const ovRes = ovSlots.map((s) => E.computeSlotV12171(s, ovIv, {}, true));
  const ovDay = E.aggregateDayV12171(ovSlots, ovRes);
  check('B6 overlapping approved slots: day actual = 300 min (union), not 360; scheduled = 300; 60 min reported as not double-counted', ovDay.actualMinutes === 300 && ovDay.scheduledMinutes === 300 && ovDay.overlapMinutesNotDoubleCounted === 60);
  const trSlots = [mk('T1', 'Rohini', '09:00', '11:00'), mk('T2', 'Dwarka', '12:00', '14:00')];
  // one long punch 09:00–14:00 tagged to T1 (forgot OUT/IN): the 11:00–12:00 travel gap must not count
  const trIv = [{ inMin: t('09:00'), outMin: t('14:00'), slotId: 'T1' }];
  const trDay = E.aggregateDayV12171(trSlots, trSlots.map((s) => E.computeSlotV12171(s, trIv, {}, true)));
  check('B6b travel between branches (60 min inside punched time) excluded: day actual 240 of 300 punched', trDay.actualMinutes === 240 && trDay.travelMinutesExcluded === 60);
  const trSlotsOk = [mk('T1', 'Rohini', '09:00', '11:00', 0, { travelMinutesApproved: 30 }), trSlots[1]];
  const trDayOk = E.aggregateDayV12171(trSlotsOk, trSlotsOk.map((s) => E.computeSlotV12171(s, trIv, {}, true)));
  check('B6c HR-approved 30 travel min counted (270), the other 30 still excluded', trDayOk.actualMinutes === 270 && trDayOk.travelMinutesApprovedCounted === 30 && trDayOk.travelMinutesExcluded === 30);
  check('B6d approved travel never invents time that was not punched (no punch in the gap → 0 added)', (() => {
    const ivs = [{ inMin: t('09:00'), outMin: t('11:00'), slotId: 'T1' }, { inMin: t('12:00'), outMin: t('14:00'), slotId: 'T2' }];
    const d = E.aggregateDayV12171(trSlotsOk, trSlotsOk.map((s) => E.computeSlotV12171(s, ivs, {}, true)));
    return d.actualMinutes === 240 && d.travelMinutesApprovedCounted === 0;
  })());
  check('B6e union helper: [[0,60],[30,90],[120,150]] = 120', E.unionMinutesV12171([[0, 60], [30, 90], [120, 150]]) === 120);
  // (7) export columns exact
  const want = 'Employee Code | Employee Name | Date | Branch | Shift | Start Time | End Time | Punch In | Punch Out | Scheduled Hours | Actual Hours | Late Minutes | Early Minutes | Overtime | Attendance Status';
  check('B7 export columns exactly as specified (15, in order)', E.EXPORT_COLUMNS_V12171.join(' | ') === want);
  const csv = E.exportCsvV12171([Object.assign({ employeeCode: 'E1', employeeName: 'Asha, K', date: '2026-12-18', shift: 'GEN' }, res[1])]);
  const lines = csv.replace(/^﻿/, '').trim().split('\r\n');
  check('B7b CSV: BOM for Excel, header row exact, one row per slot, values formatted (HH:MM, hours 2dp)', csv.startsWith('﻿') && lines[0] === E.EXPORT_COLUMNS_V12171.join(',') && lines.length === 2 &&
    lines[1] === '"E1","Asha, K",2026-12-18,Rohini,GEN,10:30,13:00,10:40,13:00,2.50,2.33,10,0,0.00,PRESENT'.replace('"E1"', 'E1'));
  check('B7c CSV formula-injection guard (=, +, -, @ prefixed with \')', E.csvCellV12171('=HYPERLINK("x")').startsWith('"\'=') && E.csvCellV12171('@cmd') === "'@cmd");
  // (8) single shift untouched
  check('B8 legacy single-shift path unchanged: no slots → home geofences only, slot_id never sent unprovisioned', /const geos = slotCtx\.slots\.length \? homeGeos\.concat/.test(p45) && /: homeGeos;/.test(p45));
  check('B8b v12.1.45 exports unchanged in behaviour (decidePunchSequence still enforces IN/OUT order)', pulse.decidePunchSequenceV12145([], 'OUT', Date.now(), null, null).ok === false && pulse.decidePunchSequenceV12145([], 'IN', Date.now(), null, null).seqNo === 1);

  console.log('C. Routes on an in-memory app');
  const routes = {};
  const app = { get: (p, h) => { routes['GET ' + p] = h; }, post: (p, h) => { routes['POST ' + p] = h; }, put: () => {}, delete: () => {} };
  const calls = [];
  let existingSlots = [];
  const fakePool = {
    query: async (sql, params) => {
      calls.push(String(sql).slice(0, 60));
      if (/v12171-provisioned/.test(sql)) return { rows: [{ ok: true, col: true }] };
      if (/v12171-emp\*/.test(sql)) return { rows: [{ employee_code: params[0], full_name: 'Test Employee', status: 'ACTIVE' }] };
      if (/v12171-day-slots/.test(sql)) return { rows: existingSlots };
      if (/v12171-geo-check/.test(sql)) return { rows: [{ branch: 'Rohini' }, { branch: 'Dwarka' }] };
      if (/v12171-report-slots/.test(sql)) return { rows: [{ slot_id: 'DS-20261218-E1-AAAAAA', employee_code: 'E1', full_name: 'Asha', duty_date: '2026-12-18', branch: 'Rohini', shift_id: null, start_time: '10:30:00', end_time: '13:00:00', break_minutes: 0, scheduled_minutes: 150, status: 'SCHEDULED', created_by: 'x', version: 1, shift_name: 'GEN', late_grace_min: 10, early_grace_min: 10 }] };
      if (/v12171-report-punches/.test(sql)) return { rows: [{ employee_code: 'E1', work_date: '2026-12-18', punch_type: 'IN', seq_no: 1, effective_ts: '2026-12-18T05:10:00Z', slot_id: 'DS-20261218-E1-AAAAAA', punch_id: 1 }, { employee_code: 'E1', work_date: '2026-12-18', punch_type: 'OUT', seq_no: 2, effective_ts: '2026-12-18T07:30:00Z', slot_id: 'DS-20261218-E1-AAAAAA', punch_id: 2 }] };
      return { rows: [], rowCount: 1 };
    }
  };
  E.mountV12171PulseDutyRoutes(app, { getPool: () => fakePool });
  const VIEWERS = {
    none: null,
    cmd: { email: 'cmd@x', isCmd: true },
    rakesh: { email: 'rakesh@x', named: 'RAKESH' },
    monika: { email: 'monika@x', named: 'MONIKA', isSubAdmin: true },
    priyanka: { email: 'priyanka@x', named: 'PRIYANKA', isHr: true },
    meghna: { email: 'meghna@x', named: 'MEGHNA', isSubAdmin: true },
    subadmin: { email: 'sa@x', isSubAdmin: true, isHr: true },
    partner: { email: 'p@x', isPartner: true, isCmd: false }
  };
  const origResolve = pulse.resolveViewerV12145;
  async function call(method, p, who, body, query) {
    pulse.resolveViewerV12145 = () => VIEWERS[who];
    let status = 200; let out = null; const headers = {};
    const res = { setHeader: (k, v) => { headers[k.toLowerCase()] = v; }, status: (s) => { status = s; return res; }, json: (b) => { out = b; return res; }, send: (b) => { out = b; return res; }, type: () => res };
    await routes[method + ' ' + p]({ body: body || {}, query: query || {}, params: {}, headers: {} }, res);
    return { status, body: out, headers };
  }
  const LIST = '/api/v12171/pulse/admin/duty-slots';
  const r401 = await call('GET', LIST, 'none');
  check('C1 signed-out → 401', r401.status === 401);
  const denied = [];
  for (const who of ['monika', 'priyanka', 'meghna', 'subadmin', 'partner']) { const r = await call('GET', LIST, who); if (r.status !== 403 || r.body.code !== 'PULSE_DUTY_HR_403') denied.push(who + ':' + r.status); }
  check('C2 Monika, Priyanka, Meghna, Sub-Admin, partner → 403 PULSE_DUTY_HR_403 (list)', denied.length === 0, denied.join(','));
  const deniedPost = [];
  for (const who of ['monika', 'priyanka', 'subadmin']) { const r = await call('POST', LIST, who, { employeeCode: 'E1', dutyDate: '2026-12-18', slots: [{ branch: 'Rohini', startTime: '09:00', endTime: '11:00' }] }); if (r.status !== 403) deniedPost.push(who + ':' + r.status); }
  check('C3 non-CMD/Rakesh cannot assign (403) and no INSERT was attempted', deniedPost.length === 0 && !calls.some((c) => /slot-insert/.test(c)), deniedPost.join(','));
  const okCmd = await call('GET', LIST, 'cmd'); const okRk = await call('GET', LIST, 'rakesh');
  check('C4 CMD and Rakesh → 200', okCmd.status === 200 && okRk.status === 200, okCmd.status + '/' + okRk.status);
  existingSlots = [];
  const a3 = await call('POST', LIST, 'rakesh', { employeeCode: 'E1', dutyDate: '2026-12-18', slots: [{ branch: 'Rohini', startTime: '08:00', endTime: '10:00' }, { branch: 'Dwarka', startTime: '10:30', endTime: '13:00' }, { branch: 'Janakpuri', startTime: '14:00', endTime: '17:00', breakMinutes: 30 }] });
  check('C5 Rakesh assigns 3 branches on one date → 201, 3 slot ids, CREATE history each, geofence warning for Janakpuri', a3.status === 201 && a3.body.created.length === 3 && calls.filter((c) => /v12171-hist/.test(c)).length === 3 && /Janakpuri/.test((a3.body.warnings || []).join(' ')), JSON.stringify(a3.body).slice(0, 300));
  existingSlots = [{ slot_id: 'DS-20261218-E1-BBBBBB', employee_code: 'E1', duty_date: '2026-12-18', branch: 'Rohini', start_time: '09:00:00', end_time: '12:00:00', break_minutes: 0, status: 'SCHEDULED', version: 1 }];
  const ovr = await call('POST', LIST, 'cmd', { employeeCode: 'E1', dutyDate: '2026-12-18', slots: [{ branch: 'Dwarka', startTime: '11:00', endTime: '13:00' }] });
  check('C6 overlapping slot without reason → 409 SLOT_OVERLAP with the overlap listed', ovr.status === 409 && ovr.body.code === 'SLOT_OVERLAP' && ovr.body.overlaps.length === 1);
  const histBefore = calls.filter((c) => /v12171-hist/.test(c)).length;
  const ovrOk = await call('POST', LIST, 'cmd', { employeeCode: 'E1', dutyDate: '2026-12-18', slots: [{ branch: 'Dwarka', startTime: '11:00', endTime: '13:00' }], overrideReason: 'Covering exam day at Dwarka' });
  check('C7 with a written approval reason → 201 + CREATE and OVERRIDE history rows', ovrOk.status === 201 && ovrOk.body.overlapApproved && calls.filter((c) => /v12171-hist/.test(c)).length - histBefore === 2);
  const bad = await call('POST', LIST, 'cmd', { employeeCode: 'E1', dutyDate: '2026-12-18', slots: [{ branch: 'Rohini', startTime: '12:00', endTime: '11:00' }] });
  check('C8 invalid window → 400 BAD_SLOT', bad.status === 400 && bad.body.code === 'BAD_SLOT');
  const exp = await call('GET', '/api/v12171/pulse/admin/duty-slots/export', 'rakesh', null, { from: '2026-12-18', to: '2026-12-18' });
  const expLines = String(exp.body || '').replace(/^﻿/, '').trim().split('\r\n');
  check('C9 export → CSV attachment, header exact, 1 row per slot with linked punches (10:40 → 13:00)', /text\/csv/.test(exp.headers['content-type'] || '') && /attachment/.test(exp.headers['content-disposition'] || '') && expLines[0] === E.EXPORT_COLUMNS_V12171.join(',') && expLines.length === 2 && /,10:40,13:00,2\.50,2\.33,10,0,/.test(expLines[1]), expLines.join(' / '));
  const expDenied = await call('GET', '/api/v12171/pulse/admin/duty-slots/export', 'monika', null, {});
  check('C10 Monika cannot export (403)', expDenied.status === 403);
  const rep = await call('GET', '/api/v12171/pulse/admin/duty-report', 'cmd', null, { from: '2026-12-18', to: '2026-12-18' });
  check('C11 HR report: rows + daily + employee + branch summaries + exceptions queue; no salary keys anywhere', rep.status === 200 && rep.body.rows.length === 1 && rep.body.days.length === 1 && rep.body.monthly.length === 1 && rep.body.branches.length === 1 && Array.isArray(rep.body.unassignedBranchExceptions) && !/salary|ctc|basic_pay|net_pay/i.test(JSON.stringify(rep.body)));
  pulse.resolveViewerV12145 = origResolve;
  const essNoLogin = await (async () => { let status = 200; let out = null; const res = { setHeader() {}, status: (s) => { status = s; return res; }, json: (b) => { out = b; return res; } }; await routes['GET /api/v12171/pulse/ess/my-slots']({ headers: {}, query: {} }, res); return { status, out }; })();
  check('C12 ESS my-slots without an ESS session → 401 (own record only via ESS cookie)', essNoLogin.status === 401);
  const unprov = {}; const app2 = { get: (p, h) => { unprov[p] = h; }, post: () => {} };
  E.mountV12171PulseDutyRoutes(app2, { getPool: () => ({ query: async () => ({ rows: [{ ok: false, col: false }] }) }) });
  const up = await (async () => { let status = 200; let out = null; const res = { setHeader() {}, status: (s) => { status = s; return res; }, json: (b) => { out = b; return res; } }; await unprov[LIST]({ headers: {}, query: {} }, res); return { status, out }; })();
  check('C13 before the migration: routes answer 503 PULSE_SLOTS_NOT_PROVISIONED (never 500)', up.status === 503 && up.out.code === 'PULSE_SLOTS_NOT_PROVISIONED');
  const ctx = await E.slotPunchContextV12171({ query: async () => { throw new Error('boom'); } }, 'E1', '2026-12-18');
  check('C14 punch slot context on DB error → legacy (provisioned:false, no slots)', ctx.provisioned === false && ctx.slots.length === 0);

  console.log('D. Security invariants');
  const receiptFiles = fs.readdirSync(SERVER).filter((f) => /v12132/.test(f)).map((f) => read(path.join(SERVER, f))).join('\n');
  check('D1 digital fee receipt pause intact (env never assigned; === \'1\' gate present)', !/process\.env\.SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=(?!=)/.test(receiptFiles + eng + p45) && /SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED[^\n]*\|\| '0'\)\.trim\(\) === '1'/.test(receiptFiles));
  let gasDiff = '';
  try { gasDiff = execFileSync('git', ['-C', REPO, 'diff', '--name-only', 'origin/main', '--', 'gas', 'portal/gas'], { encoding: 'utf8' }).trim(); } catch (e) { gasDiff = 'git-error'; }
  check('D2 GAS @352 frozen — no changes under gas/ or portal/gas/ against origin/main', gasDiff === '', gasDiff);
  const vault = fs.readdirSync(SERVER).filter((f) => /v1040|v970/.test(f)).map((f) => read(path.join(SERVER, f))).join('\n');
  check('D3 MM Vault route still present with a 403 lock', /mm-and-samyak-vaults/.test(vault) && /403/.test(vault));
  const touched = [eng, p45, cockpit, ess, mig].join('\n');
  check('D4 no secret values in touched files', !/(AIza[0-9A-Za-z_-]{20}|BEGIN (RSA |EC )?PRIVATE KEY|postgres(ql)?:\/\/[^\s'"`]+:[^\s'"`]+@)/.test(touched));
  check('D5 no CMD address literal in any new / touched Pulse file', !touched.includes(CMD));
  check('D6 duty HR guard: partner and zero-salary identities refused before any CMD / Rakesh check', /if \(!viewer \|\| viewer\.isPartner \|\| \(role && role\.isZeroSalary\)\) return false;/.test(eng));

  console.log(`\nGate 190: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 190 crashed', e && e.stack); process.exit(1); });
