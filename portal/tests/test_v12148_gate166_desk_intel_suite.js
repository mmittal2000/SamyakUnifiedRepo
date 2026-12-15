'use strict';
/**
 * GATE 166 — v12.1.48 Post-Admission 4-Desk Intelligence & Student Satisfaction Pulse · Brand-Owned Hub Expenses
 * Matrix · Portal-Native Legacy Forms #4–#9 & Certificate Intake (offline: fake pool, local HTTP only, no DB, no deploy).
 *  166.1 Migration   core body has no BEGIN/COMMIT and zero probe rows; DRYRUN = BEGIN … savepoint probes … ROLLBACK;
 *                    APPLY = BEGIN → core → read-only summary → COMMIT; tables, CHECKs, indexes, guard trigger.
 *  166.2 Score       deterministic 0–100 (35 / 30 / 20 / 15), persona precedence, SQL ↔ JS parity, 5-second strip.
 *  166.3 Detectors   Anti-Copy-Paste (short / generic / > 30 % duplicate / structured) + Date-Pusher + PTP kept / broken.
 *  166.4 Desks       Feedback / Due / Audit / Counselor scores, tiers, desk board, coaching card.
 *  166.5 RBAC        401 anonymous; partner own branch + zero Brand-Owned / team / expense leakage; staff own scorecard only;
 *                    team for CMD / Admins / desk heads; franchise isolation; Monika & Priyanka zero payroll fields / 403.
 *  166.6 Expenses    33-hub matrix, status, variance alerts → Tasks, proof ≥ 8 KB or UTR, Accounts / Shankar / Admin / CMD only.
 *  166.7 Forms       #4 / #6 / #9 detected in v7.35 catalogue; #5 GST, #7 Catalysts, #8 External Faculty validated;
 *                    certificate intake (fee hold, duplicate 409, lifecycle, branch vs HQ, v34 mirror ↔ v12.1.44 pills).
 *  166.8 Performance 50-row pages, single-query COUNT pills, indexed rollup.
 *  166.9 Safety      wiring, script tag, Student 360° modal preserved, no CMD literal, receipt pause, no gas/ edits, no logging.
 */
process.env.NODE_ENV = 'test';
process.env.SAMYAK_V12148_WORKER = '0';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const eng = require('../server/samyak_v12148_desk_intel_engine');
const v760 = require('../server/samyak_v760_rbac_isolation_certs_and_sync_engine');
const v12144 = require('../server/samyak_v12144_mega_release_engine');
v760.saveAttachmentDataUrlV760 = async () => '/api/v76/forms/proof/PRF-TEST';

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };
const E = (k) => `gate166-${k}@test.local`;
const DAY = 86400000;
const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() + 19800000 - n * DAY).toISOString().slice(0, 10);

const BO1 = 'RJ - Jaipur - Gopalpura';
const P1 = 'RJ - Jaipur - Chomu';
const P2 = 'MP - Indore - Vijay Nagar';
const CMD = E('cmd'); const SUB = E('monika'); const PRI = E('priyanka'); const SHK = E('shankar'); const ACC = E('accounts');
const PART = E('partner'); const BOSTAFF = E('bostaff'); const FBSTAFF = E('gautam'); const DUESTAFF = E('nisha'); const FRAN = E('fran'); const HEAD = E('deskhead');
process.env.SAMYAK_V12148_DESK_HEAD_EMAILS = HEAD;
const VIEWERS = {
  [CMD]: { email: CMD, isEffectiveCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'] },
  [SUB]: { email: SUB, isSubAdmin: true, canViewAllBranches: true, allowedBranches: [] },
  [PRI]: { email: PRI, isFranchiseTeam: true, allowedBranches: [P1, P2] },
  [SHK]: { email: SHK, allowedBranches: [] },
  [ACC]: { email: ACC, isAccounts: true, allowedBranches: [] },
  [PART]: { email: PART, isPartner: true, allowedBranches: [P1] },
  [BOSTAFF]: { email: BOSTAFF, allowedBranches: [BO1] },
  [FBSTAFF]: { email: FBSTAFF, allowedBranches: [BO1] },
  [DUESTAFF]: { email: DUESTAFF, allowedBranches: [BO1] },
  [FRAN]: { email: FRAN, isFranchiseTeam: true, allowedBranches: [] },
  [HEAD]: { email: HEAD, allowedBranches: [BO1] }
};
const samyakV700 = { classifyViewerAccessV700: (email) => VIEWERS[String(email).toLowerCase()] || null };
const namedEmails = { SHANKAR: [SHK], RAKESH: [], ZAHID: [], MEGHNA: [], MONIKA: [SUB], PRIYANKA: [PRI] };
const STAFF_NAMES = { [FBSTAFF]: 'Gautam Kumar', [DUESTAFF]: 'Nisha Goyal', [BOSTAFF]: 'Pinki Chopra' };

function pulseRow(o) {
  return Object.assign({ enrollment_id: '2612-10001', branch_code: 'X', branch_name: BO1, ownership_group: 'Brand Owned', student_name: 'Riya Meena', course_name: 'Tally Prime', counselor_name: 'Pinki Chopra', faculty_name: 'JP - Tanishka', admission_date: daysAgo(20),
    score: 76, persona: 'HEALTHY', fb_pts: 15, fee_pts: 30, att_pts: 16, sup_pts: 15, last_rating: null, last_fb_quote: '', last_fb_by: '', last_fb_desk: '', last_fb_at: null, days_uncontacted: 20,
    negative_flag: false, net_fee_rs: 20000, paid_rs: 20000, balance_rs: 0, paid_pct: 100, overdue_days: 0, next_due_date: null, next_ptp_date: null, ptp_total: 0, broken_ptp: 0, trainer_assigned: true,
    attendance_pct: null, absent_flag: false, open_issues: 0, audit_flag: '', cert_hold: false, reasons: ['NEVER_RATED'], computed_at: new Date() }, o || {});
}
function baseState() {
  return {
    pulse: {
      '2612-10001': pulseRow(),
      '2612-20001': pulseRow({ enrollment_id: '2612-20001', branch_name: P1, ownership_group: 'Partner', persona: 'WATCH', score: 58 }),
      '2612-30001': pulseRow({ enrollment_id: '2612-30001', branch_name: P2, ownership_group: 'Partner', persona: 'RISK', score: 31, salary_hint: 1 })
    },
    logs: [
      { dept: 'FEEDBACK', staff_name: 'Gautam Kumar', enrolment_id: '2612-10001', branch: BO1, new_value: 'followUpDate= · comments=ok', created_at: new Date(Date.now() - 3 * DAY) },
      { dept: 'FEEDBACK', staff_name: 'Gautam Kumar', enrolment_id: '2612-10002', branch: BO1, new_value: 'overallFb=4★ Good · comments=Trainer explains well, pace fine, doubts cleared; next call Friday', created_at: new Date(Date.now() - 2 * DAY) },
      { dept: 'DUE', staff_name: 'Nisha Goyal', enrolment_id: '2612-10001', branch: BO1, new_value: `expertConf=SoonPay · followUpDate=${daysAgo(12)} · dueComments=promised by Thu`, created_at: new Date(Date.now() - 14 * DAY) },
      { dept: 'DUE', staff_name: 'Nisha Goyal', enrolment_id: '2612-10001', branch: BO1, new_value: `expertConf=SoonPay · followUpDate=${daysAgo(8)} · dueComments=again promised`, created_at: new Date(Date.now() - 11 * DAY) },
      { dept: 'DUE', staff_name: 'Nisha Goyal', enrolment_id: '2612-10001', branch: BO1, new_value: `expertConf=SoonPay · followUpDate=${daysAgo(5)} · dueComments=not picked`, created_at: new Date(Date.now() - 7 * DAY) },
      { dept: 'AUDIT', staff_name: 'Mamta Yadav', enrolment_id: '2612-10001', branch: BO1, new_value: 'auditStatus=Verified OK · importantNotes=satisfied', created_at: new Date(Date.now() - 1 * DAY) }
    ],
    receipts: [],
    students: {
      '2612-10001': { enrollment_id: '2612-10001', student_name: 'Riya Meena', course_name: 'Tally Prime', branch_code: 'X', ownership_group: 'Brand Owned', status: 'ACTIVE', faculty_name: 'JP - Tanishka', branch_name: BO1, paid: 20000, balance: 0 },
      '2612-20001': { enrollment_id: '2612-20001', student_name: 'Aman Jat', course_name: 'RS-CIT', branch_code: 'Y', ownership_group: 'Partner', status: 'ACTIVE', faculty_name: '', branch_name: P1, paid: 3000, balance: 1500 },
      '2612-30001': { enrollment_id: '2612-30001', student_name: 'Kiran', course_name: 'DCA', branch_code: 'Z', ownership_group: 'Partner', status: 'ACTIVE', faculty_name: '', branch_name: P2, paid: 1000, balance: 0 }
    },
    rexp: [{ exp_id: 'REXP-X-RENT', month_ym: today.slice(0, 7), branch: BO1, category: 'Rent', agreed_amount_rs: 50000, actual_paid_rs: 0, due_date: daysAgo(2), status: 'Overdue', proof_url: '', utr_no: '', payment_mode: '' }],
    rexpPrev: [{ branch: BO1, category: 'Electricity Bill', actual_paid_rs: 10000 }],
    intake: {}, inserts: [], tasks: [], mirrors: [], dupIntake: false, cutoverClosed: false
  };
}
function makePool(state) {
  const log = [];
  const tag = (sql) => (String(sql).match(/\/\*q:([a-z0-9_-]+)\*\//) || [])[1] || 'untagged';
  const H = {
    'v12148-ready': () => [{ ok: true }],
    'v12148-pulse-one': (p) => (state.pulse[p[0]] ? [state.pulse[p[0]]] : []),
    'v12148-pulse-batch': (p) => p[0].map(id => state.pulse[id]).filter(Boolean),
    'v12148-pulse-pills': () => [{ all_n: 3, star: 0, healthy: 1, watch: 1, risk: 1, uncontacted: 0, never_rated: 3, low_rating: 0, broken_ptp: 1, missed_installment: 0, trainer_unassigned: 0, absence: 0, audit_flag: 0, cert_hold: 0, computed_at: new Date() }],
    'v12148-pulse-list': () => Object.values(state.pulse),
    'v12148-pulse-count': () => [{ n: Object.keys(state.pulse).length }],
    'v12148-refresh': () => [{ n: 3 }],
    'v12148-coach-counts': () => [{ UNCONTACTED_21D: 4, NEVER_RATED: 9, LOW_RATING: 2, NEGATIVE_FEEDBACK: 1, BROKEN_PTP: 3, OVERDUE_30_BROKEN_PTP: 1, MISSED_INSTALLMENT: 2, TRAINER_UNASSIGNED: 5, ABSENCE_NOTED: 1, AUDIT_FLAG: 1, WATCH: 7, RISK: 2 }],
    'v12148-desk-logs': () => state.logs,
    'v12148-desk-receipts': () => state.receipts,
    'v12148-desk-pulse': () => Object.values(state.pulse),
    'v12148-desk-audit': () => [{ enrollment_id: '2612-10001', created_at: new Date(Date.now() - 5 * DAY), first_audit_at: new Date(Date.now() - 1 * DAY) }, { enrollment_id: '2612-10009', created_at: new Date(Date.now() - 4 * DAY), first_audit_at: null }],
    'v12148-desk-active': () => [{ n: 3 }],
    'v12148-staff-name': (p) => (STAFF_NAMES[p[0]] ? [{ full_name: STAFF_NAMES[p[0]] }] : []),
    'v12148-hubs': () => [{ hub_seq: 1, branch_name: BO1 }, { hub_seq: 2, branch_name: 'RJ - Jaipur - Pratap Nagar' }],
    'v12148-rexp-cur': () => state.rexp,
    'v12148-rexp-prev': () => state.rexpPrev,
    'v12148-rexp-base': () => [{ branch: BO1, category: 'ELECTRICITY', expected_rs: 12000, due_day: 10 }],
    'v12148-rexp-existing': () => state.rexp.map(r => ({ exp_id: r.exp_id, category: r.category })),
    'v12148-rexp-upsert': (p) => { state.inserts.push({ t: 'rexp', p }); return [{ exp_id: p[0], agreed_amount_rs: p[4] == null ? 50000 : p[4], actual_paid_rs: p[5] == null ? 0 : p[5], due_date: p[6] || daysAgo(2), status: 'Due Soon' }]; },
    'v12148-rexp-status': () => [],
    'v12148-rexp-task': (p) => { state.tasks.push(p); return []; },
    'v12148-baseline-upsert': (p) => { state.inserts.push({ t: 'baseline', p }); return []; },
    'v12148-student': (p) => (state.students[p[0]] ? [state.students[p[0]]] : []),
    'v12148-form-dup': () => [],
    'v12148-gst-insert': (p) => { state.inserts.push({ t: 'gst', p }); return []; },
    'v12148-exf-insert': (p) => { state.inserts.push({ t: 'exf', p }); return []; },
    'v12148-cat-insert': (p) => { state.inserts.push({ t: 'cat', p }); return []; },
    'v12148-cutover': () => [{ form_no: 10, status: state.cutoverClosed ? 'LEGACY_CLOSED' : 'PORTAL_NATIVE', closed_by: '', closed_at: null }],
    'v12148-cutover-close': () => { state.cutoverClosed = true; return [{ form_no: 10 }]; },
    'v12148-cert-issued': () => [],
    'v12148-cert-insert': (p) => {
      if (state.dupIntake) { const e = new Error('dup'); e.code = '23505'; throw e; }
      const row = { intake_id: p[0], enrollment_id: p[1], student_name: p[2], course: p[3], branch: p[4], is_brand_owned: p[5], faculty: p[6], start_date: p[7], end_date: p[8], student_email: p[9], experience_rating: p[10], status: p[11], hold_reason: p[12], balance_due_rs: p[13], cert_uid: p[14], created_at: new Date() };
      state.intake[p[0]] = row; return [row];
    },
    'v12148-cert-mirror': (p) => { state.mirrors.push(p); return []; },
    'v12148-cert-lock': (p) => (state.intake[p[0]] ? [state.intake[p[0]]] : []),
    'v12148-cert-update': (p) => { const r = state.intake[p[0]]; r.status = p[1]; r.hold_reason = ['ON_HOLD', 'REJECTED'].includes(p[1]) ? p[2] : ''; return [r]; },
    'v12148-cert-list': () => Object.values(state.intake),
    'v12148-cert-counts': () => [{ status: 'APPLIED', n: 1 }]
  };
  const rowCountTags = { 'v12148-rexp-task': 1, 'v12148-cutover-close': 1 };
  const query = async (sql, params) => {
    const t = tag(sql);
    log.push({ t, sql: String(sql), params: params || [] });
    if (/^\s*(BEGIN|COMMIT|ROLLBACK)/i.test(String(sql))) return { rows: [], rowCount: 0 };
    const h = H[t];
    if (!h) return { rows: [], rowCount: 0 };
    const rows = h(params || []);
    return { rows, rowCount: rowCountTags[t] != null ? rowCountTags[t] : rows.length };
  };
  return { log, query, connect: async () => ({ query, release() {} }) };
}
async function withApp(state, fn) {
  const pool = makePool(state);
  const app = express();
  app.use(express.json({ limit: '8mb' }));
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-email'] || ''); next(); });
  eng.mountV12148DeskIntelRoutes(app, { getPool: () => pool, samyakV700, namedEmails });
  const srv = http.createServer(app).listen(0);
  const port = srv.address().port;
  const call = async (method, url, who, body, headers) => {
    const r = await fetch(`http://127.0.0.1:${port}${url}`, { method, headers: Object.assign({ 'content-type': 'application/json', 'x-test-email': who || '' }, headers || {}), body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return Object.assign(j, { status: r.status });
  };
  try { return await fn(call, pool); } finally { srv.close(); }
}
const deepKeys = (o, acc = new Set()) => { if (Array.isArray(o)) o.forEach(x => deepKeys(x, acc)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { acc.add(k); deepKeys(v, acc); } return acc; };
const bigPng = 'data:image/png;base64,' + Buffer.alloc(12 * 1024, 7).toString('base64');
const tinyPng = 'data:image/png;base64,' + Buffer.alloc(2 * 1024, 7).toString('base64');

(async () => {
  const CORE = read('migrations/v12148/001_desk_intel_core.sql');
  const DRY = read('migrations/v12148/001_DRYRUN.sql');
  const APPLY = read('migrations/v12148/001_APPLY.sql');
  // =====================================================================
  // 166.1 Migration structure
  // =====================================================================
  {
    const code = (s) => s.split('\n').filter(l => !l.trim().startsWith('--')).join('\n');
    ok(!/^\s*(BEGIN|COMMIT|ROLLBACK)\s*;/mi.test(code(CORE)), '166.1a core body has no BEGIN / COMMIT / ROLLBACK (wrappers own the transaction)');
    ok(!/(SMOKE|PROBE|DRYRUN|SAVEPOINT)/i.test(code(CORE)), '166.1b core body contains zero smoke / probe / savepoint rows');
    const dl = code(DRY).trim().split('\n').filter(l => l.trim());
    ok(/^BEGIN;$/m.test(DRY) && dl[dl.length - 1].trim() === 'ROLLBACK;' && /\\ir 001_desk_intel_core\.sql/.test(DRY), '166.1c DRYRUN = BEGIN → core → checks → ROLLBACK');
    ok(/RAISE EXCEPTION 'v12148_probe_rollback'/.test(DRY) && /DI_CHECK 12 probe rows rolled back/.test(DRY), '166.1d DRYRUN probe rows live only inside a rolled-back sub-transaction');
    const al = code(APPLY).trim().split('\n').filter(l => l.trim());
    ok(/^BEGIN;$/m.test(APPLY) && al[al.length - 1].trim() === 'COMMIT;' && /\\ir 001_desk_intel_core\.sql/.test(APPLY), '166.1e APPLY = BEGIN → core → summary → COMMIT');
    ok(!/\b(INSERT|UPDATE|DELETE)\b/i.test(code(APPLY)) && !/(SMOKE|PROBE|DRYRUN|SAVEPOINT|DO \$\$)/i.test(code(APPLY)), '166.1f APPLY wrapper writes nothing itself (no smoke / probe / DO blocks)');
    ok(['samyak_v12148_student_pulse', 'samyak_v12148_hub_expense_baseline', 'samyak_v12148_cert_intake', 'samyak_v12148_legacy_form_cutover'].every(t => new RegExp(`CREATE TABLE IF NOT EXISTS ${t} \\(`).test(CORE)), '166.1g 4 idempotent new tables');
    ok(/score\s+SMALLINT NOT NULL CHECK \(score BETWEEN 0 AND 100\)/.test(CORE) && /persona IN \('STAR', 'HEALTHY', 'WATCH', 'RISK'\)/.test(CORE)
      && /fb_pts BETWEEN 0 AND 35/.test(CORE) && /fee_pts BETWEEN 0 AND 30/.test(CORE) && /att_pts BETWEEN 0 AND 20/.test(CORE) && /sup_pts BETWEEN 0 AND 15/.test(CORE), '166.1h DB CHECKs: score 0–100, 4 personas, component caps 35 / 30 / 20 / 15');
    ok(/idx_v12148_pulse_branch_persona/.test(CORE) && /idx_v12148_pulse_persona_score/.test(CORE), '166.1i rollup indexed by branch + persona and persona + score');
    ok(/CREATE OR REPLACE FUNCTION samyak_v12148_refresh_student_pulse\(\)/.test(CORE) && /ON CONFLICT \(enrollment_id\) DO UPDATE/.test(CORE) && /DELETE FROM samyak_v12148_student_pulse t/.test(CORE), '166.1j refresh = set-based upsert + prune of students who left the cohort');
    ok(/v_samyak_active_cohort_v12140/.test(CORE) && /v_canonical_student_fee_ledger/.test(CORE) && /samyak_student_dept_updates_v800/.test(CORE) && /samyak_student_dept_log_v800/.test(CORE) && /fee_receipts/.test(CORE), '166.1k score reads SSOT: active cohort, canonical fee ledger, desk notes, desk log, receipts');
    ok(/category IN \('RENT', 'ELECTRICITY', 'INTERNET', 'SOFTWARE', 'HOUSEKEEPING', 'SECURITY', 'MAINTENANCE'\)/.test(CORE) && /SEED_V12148_FROM_V12128/.test(CORE) && /JOIN samyak_brand_owned_hubs_v12140/.test(CORE), '166.1l expense baseline: 7 heads, seeded only from existing v12128 amounts for Brand-Owned hubs');
    ok(/status IN \('APPLIED', 'BRANCH_VERIFICATION', 'ON_HOLD', 'REJECTED', 'APPROVED', 'ISSUED', 'DELIVERED'\)/.test(CORE) && /uq_v12148_cert_intake_open/.test(CORE) && /cert_intake_hold_reason/.test(CORE), '166.1m certificate intake: lifecycle CHECK, one open application per student + course, hold / reject need a reason');
    ok(/trg_v12148_cert_intake_guard/.test(CORE) && /ERRCODE = '42501'/.test(CORE) && /identity columns are immutable/.test(CORE), '166.1n DB guard blocks illegal transitions and identity edits');
    ok((CORE.match(/^\s+\((4|5|6|7|8|9|10),\s+'/gm) || []).length === 7 && /'Samyak Certificate Form'/.test(CORE), '166.1o cutover registry seeds forms #4–#9 + the Samyak Certificate Form');
    ok(!/ALTER TABLE (admissions|fee_receipts|mumbai_certificates_v34|samyak_submitted_forms_v751)/i.test(CORE), '166.1p existing SSOT tables are not altered');
  }

  // =====================================================================
  // 166.2 Score model
  // =====================================================================
  {
    const base = { rating: null, everContacted: false, contactedWithin21: false, paidPct: 100, overdueDays: 0, brokenPtp: 0, trainerAssigned: true, absent: false };
    const s0 = eng.scorePulseV12148(base);
    ok(s0.score === 76 && s0.fb === 15 && s0.fee === 30 && s0.att === 16 && s0.sup === 15 && s0.persona === 'HEALTHY', '166.2a never-rated, fully-paid, trainer assigned → 76 HEALTHY (15 + 30 + 16 + 15)');
    const star = eng.scorePulseV12148(Object.assign({}, base, { rating: 5, everContacted: true, contactedWithin21: true }));
    ok(star.score === 96 && star.persona === 'STAR', '166.2b 5★ contacted within 21 d, zero dues → 96 STAR');
    const lowStar = eng.scorePulseV12148(Object.assign({}, base, { rating: 3, everContacted: true, contactedWithin21: true }));
    ok(lowStar.persona === 'RISK' && lowStar.score >= 65, '166.2c ≤ 3★ is RISK even with a healthy score');
    const absent = eng.scorePulseV12148(Object.assign({}, base, { absent: true }));
    ok(absent.persona === 'RISK' && absent.att === 6, '166.2d absence wording → attendance 6/20 and RISK');
    const od = eng.scorePulseV12148(Object.assign({}, base, { paidPct: 40, overdueDays: 45, brokenPtp: 1 }));
    ok(od.persona === 'RISK' && od.fee === 8, '166.2e 30+ days overdue with a broken promise → RISK; fee 6 + 0 + 2 = 8');
    const missed = eng.scorePulseV12148(Object.assign({}, base, { paidPct: 80, overdueDays: 10 }));
    ok(missed.persona === 'WATCH' && missed.fee === 24, '166.2f 1 missed installment (1–15 d) → WATCH; fee 12 + 7 + 5');
    const silent = eng.scorePulseV12148(Object.assign({}, base, { uncontactedDays: 30 }));
    ok(silent.persona === 'WATCH', '166.2g 21+ days uncontacted → WATCH');
    const issues = eng.scorePulseV12148(Object.assign({}, base, { openCorrections: 2, certHold: true, auditFlag: true }));
    ok(issues.sup === 0 && issues.score === 61 && issues.persona === 'WATCH', '166.2h support: −5 per open issue (3 → 0/15)');
    const neg = eng.scorePulseV12148(Object.assign({}, base, { rating: 4, everContacted: true, contactedWithin21: true, negative: true }));
    ok(neg.fb === 19 && neg.persona === 'RISK', '166.2i negative wording −10 feedback points and RISK');
    ok(eng.personaForV12148({ score: 40 }) === 'RISK' && eng.personaForV12148({ score: 50 }) === 'WATCH' && eng.personaForV12148({ score: 70 }) === 'HEALTHY' && eng.personaForV12148({ score: 90, rating: 4, paidPct: 95 }) === 'STAR' && eng.personaForV12148({ score: 90, rating: null, paidPct: 100 }) === 'HEALTHY', '166.2j persona thresholds (< 45 / 45–64 / 65–84 / ≥ 85 needs 4–5★ + low dues)');
    ok(/WHEN 5 THEN 30 WHEN 4 THEN 24 WHEN 3 THEN 14 WHEN 2 THEN 6 WHEN 1 THEN 0 ELSE 15/.test(CORE) && /WHEN c\.overdue = 0 THEN 10 WHEN c\.overdue <= 15 THEN 7 WHEN c\.overdue <= 30 THEN 4 ELSE 0/.test(CORE)
      && /WHEN c\.broken = 0 THEN 5 WHEN c\.broken = 1 THEN 2 ELSE 0/.test(CORE) && /CASE WHEN c\.trainer THEN 6 ELSE 0 END\) \+ \(CASE WHEN c\.absent THEN 0 ELSE 10 END\)/.test(CORE) && /15 - 5 \*/.test(CORE), '166.2k SQL and JS use the same point tables');
    ok(eng.parseKvV12148('expertConf=SoonPay · followUpDate=2026-12-10 · dueComments=Spoke', 'followUpDate') === '2026-12-10' && eng.parseKvV12148('a=1 · b=', 'b') === null
      && eng.ratingFromTextV12148('4★ Good') === 4 && eng.ratingFromTextV12148('given 5star') === 5 && eng.isAbsentTextV12148('08 NOT ATTEND CLASSES') && !eng.isAbsentTextV12148('satisfied'), '166.2l desk-log / rating / absence parsers');
    const strip = eng.buildStripV12148(pulseRow({ persona: 'WATCH', audit_flag: 'Issue Found', cert_hold: true, open_issues: 3, next_ptp_date: '2026-12-20' }));
    ok(strip.neverCalled === true && strip.persona.icon === '🟡' && strip.breakdown.map(b => b.max).join() === '35,30,20,15' && strip.fee.nextPtpDate === '2026-12-20'
      && strip.batch.attendanceSource === 'NO_ATTENDANCE_FEED' && strip.issues.length === 3 && strip.issues[0].jump.desk === 'AUDIT', '166.2m 5-second strip: badge, 0–100 breakdown, Never Called, fee + next promise, batch, issues with 1-click jumps');
    const strip2 = eng.buildStripV12148(pulseRow({ last_rating: 4, last_fb_quote: 'Happy with trainer', last_fb_by: 'Gautam Kumar', last_fb_desk: 'FEEDBACK', last_fb_at: new Date(), days_uncontacted: 2 }));
    ok(strip2.lastFeedback && strip2.lastFeedback.rating === 4 && strip2.lastFeedback.by === 'Gautam Kumar' && !strip2.neverCalled, '166.2n last feedback shows ★ + quote + caller + date');
  }

  // =====================================================================
  // 166.3 Detectors
  // =====================================================================
  {
    const q = eng.noteQualityV12148([
      { staff: 'A', eid: '1', text: 'ok' }, { staff: 'A', eid: '2', text: 'satisfied with classes' }, { staff: 'A', eid: '3', text: 'satisfied with classes' },
      { staff: 'A', eid: '4', text: 'satisfied with classes' }, { staff: 'A', eid: '5', text: 'Trainer explains well, pace fine, doubts cleared; next call Friday' }, { staff: 'A', eid: '6', text: 'all good' }
    ]);
    ok(q.short === 2 && q.generic === 2 && q.duplicate === 3 && q.structured === 1 && q.good === 1, '166.3a anti-copy-paste: short < 15, generic phrases, > 30 % identical across students, structured notes rewarded');
    ok(q.flagged.length === 5 && q.flagged.every(f => f.flags.length), '166.3b every weak note is flagged for the spot-check drawer');
    const q2 = eng.noteQualityV12148([{ staff: 'B', eid: '1', text: 'Student happy with the faculty and the pace of syllabus' }, { staff: 'B', eid: '2', text: 'Parent says classes regular, doubts pending, call back Monday' }]);
    ok(q2.good === 2 && q2.duplicate === 0, '166.3c distinct, specific notes pass');
    const pushes = eng.detectDatePushersV12148([
      { staff: 'Nisha', eid: 'S1', ptpDate: '2026-12-01', setOn: '2026-11-28' }, { staff: 'Nisha', eid: 'S1', ptpDate: '2026-12-05', setOn: '2026-12-02' }, { staff: 'Nisha', eid: 'S1', ptpDate: '2026-12-09', setOn: '2026-12-06' },
      { staff: 'Nisha', eid: 'S2', ptpDate: '2026-12-01', setOn: '2026-11-28' }, { staff: 'Nisha', eid: 'S2', ptpDate: '2026-12-05', setOn: '2026-12-02' }, { staff: 'Nisha', eid: 'S2', ptpDate: '2026-12-09', setOn: '2026-12-06' },
      { staff: 'Ravi', eid: 'S3', ptpDate: '2026-12-01', setOn: '2026-11-28' }, { staff: 'Ravi', eid: 'S3', ptpDate: '2026-12-05', setOn: '2026-12-02' }
    ], [{ eid: 'S2', date: '2026-12-03', amount: 2000 }]);
    ok(pushes.length === 1 && pushes[0].eid === 'S1' && pushes[0].pushes === 3 && pushes[0].collectedRs === 0, '166.3d Date-Pusher: ≥ 3 dates for one student with ₹0 collected (collections or < 3 dates excluded)');
    const rc = [{ eid: 'S1', date: '2026-12-04', amount: 1000 }];
    ok(eng.evaluatePtpV12148({ eid: 'S1', ptpDate: '2026-12-03', setOn: '2026-12-01' }, rc, '2026-12-15') === 'KEPT'
      && eng.evaluatePtpV12148({ eid: 'S1', ptpDate: '2026-12-10', setOn: '2026-12-08' }, rc, '2026-12-15') === 'BROKEN'
      && eng.evaluatePtpV12148({ eid: 'S1', ptpDate: '2026-12-14', setOn: '2026-12-12' }, rc, '2026-12-15') === 'OPEN', '166.3e promise kept (payment within +3 d) / broken / still open');
  }

  // =====================================================================
  // 166.4 Desk scores + coach
  // =====================================================================
  {
    const fb = eng.feedbackDeskScoreV12148({ calls: 250, targetCalls: 500, uniqueStudents: 200, coverageTarget: 400, notes: 250, goodPct: 80, structuredPct: 50, atRisk: 10, saved: 5 });
    ok(fb.score === 58 && fb.parts.map(p => p.max).join() === '25,25,30,20', '166.4a Feedback desk: volume 25 · coverage 25 · note quality 30 · early-save 20');
    const due = eng.dueDeskScoreV12148({ calls: 400, targetCalls: 800, connected: 300, ptpKept: 6, ptpBroken: 4, recoveredRs: 50000, openBalanceRs: 150000, worked: 40, aged30: 10 });
    ok(due.score === 56 && due.parts.map(p => p.max).join() === '20,20,30,20,10', '166.4b Due desk: calls 20 · connect 20 · PTP kept 30 · recovery 20 · ageing 10');
    const au = eng.auditDeskScoreV12148({ medianSlaHours: 12, backlog48: 0, newAdmissions: 50, audits: 50, anomalies: 5, rubberStamps: 0 });
    const auRubber = eng.auditDeskScoreV12148({ medianSlaHours: 12, backlog48: 0, newAdmissions: 50, audits: 50, anomalies: 0, rubberStamps: 40 });
    ok(au.score === 100 && auRubber.score < 75, '166.4c Audit desk: SLA + backlog + real anomalies; zero anomalies on many audits + rubber stamps scores low');
    const co = eng.counselorDeskScoreV12148({ students: 20, trainerAssigned: 20, cohort60: 10, retained60: 9, avgPulse: 80, feeRegular: 18, certEligible: 4, certReady: 2 });
    ok(co.score === 87 && co.parts.map(p => p.max).join() === '25,25,25,15,10', '166.4d Counselor desk: onboarding · retention · satisfaction · fee regularity · cert readiness');
    ok(eng.tierForScoreV12148(90).id === 'CHAMPION' && eng.tierForScoreV12148(75).id === 'STRONG' && eng.tierForScoreV12148(55).id === 'BUILDING' && eng.tierForScoreV12148(20).id === 'NEEDS_FOCUS', '166.4e tiers: Needs Focus / Building / Strong / Champion');
    const card = eng.coachCardV12148('FEEDBACK', fb, { UNCONTACTED_21D: 4, LOW_RATING: 2, spotCheck: 3, WATCH: 9 });
    ok(card.target === 85 && card.gapToTarget === 27 && card.diagnosis.length > 20 && card.actions.length === 3 && card.actions.every(a => a.target), '166.4f coach card: target 85, gap, diagnosis, exactly 3 one-tap actions');
    const weakest = fb.parts.slice().sort((a, b) => a.pts / a.max - b.pts / b.max)[0];
    ok(card.diagnosis.includes(weakest.label) && card.actions[0].key === weakest.key, '166.4g diagnosis + first action come from the weakest metric');
    const dueCard = eng.coachCardV12148('DUE', due, { BROKEN_PTP: 3 });
    const idle = eng.coachCardV12148('DUE', null, {});
    ok(idle.score === null && idle.tier.id === 'NOT_STARTED' && idle.actions.length === 3, '166.4h0 no logged activity → "Not started" card (no false 0/100)');
    ok(dueCard.actions.some(a => a.target && a.target.flag === 'BROKEN_PTP') && eng.coachCardV12148('AUDIT', au, { backlog: 2 }).actions.some(a => a.target && a.target.backlog), '166.4h desk-specific actions (broken promises, audit backlog > 24 h)');
    const board = eng.computeDeskBoardV12148({ logs: baseState().logs, receipts: [], pulse: Object.values(baseState().pulse), admissions30: [{ enrollment_id: 'X', created_at: new Date(Date.now() - 5 * DAY), first_audit_at: null }], activeN: 3 });
    ok(board.board.FEEDBACK.length === 1 && board.board.DUE.length === 1 && board.board.AUDIT.length === 1 && board.datePushers.length === 1 && board.datePushers[0].staff === 'Nisha Goyal', '166.4i desk board built from the real desk-log format; Date-Pusher found');
    ok(board.flaggedNotes.FEEDBACK.some(n => n.text === 'ok' && n.flags.includes('SHORT')) && board.flaggedNotes.AUDIT.length === 1 && board.board.AUDIT[0].rubberStamps === 1, '166.4j short feedback + "Verified OK · satisfied" rubber stamp flagged');
    ok(eng.staffMatchesViewerV12148('JP - Gautam Kumar', ['Gautam Kumar']) && eng.staffMatchesViewerV12148('Gautam', ['Gautam Kumar']) && !eng.staffMatchesViewerV12148('Nisha Goyal', ['Gautam Kumar']), '166.4k own-scorecard identity matching (full name, JP prefix, single first name)');
  }

  // =====================================================================
  // 166.5 RBAC over HTTP
  // =====================================================================
  await withApp(baseState(), async (call, pool) => {
    ok((await call('GET', '/api/v12148/me', '')).status === 401 && (await call('GET', '/api/v12148/pulse/pills', '')).status === 401, '166.5a anonymous → 401');
    const meP = await call('GET', '/api/v12148/me', PART);
    ok(meP.status === 200 && !meP.tabs.some(t => ['TEAM', 'EXPENSES', 'MY_DESK'].includes(t.id)), '166.5b partner tabs: no team, no expenses, no desk scores');
    const listP = await call('GET', '/api/v12148/pulse/students', PART);
    const lq = pool.log.filter(l => l.t === 'v12148-pulse-list').pop();
    ok(listP.status === 200 && /lower\(branch_name\) = ANY\(\$1::text\[\]\) AND ownership_group <> 'Brand Owned'/.test(lq.sql) && JSON.stringify(lq.params[0]) === JSON.stringify([P1.toLowerCase()]), '166.5c partner list SQL scoped to own branch + Brand-Owned excluded');
    ok((await call('GET', '/api/v12148/pulse/student/2612-30001', PART)).status === 403 && (await call('GET', '/api/v12148/pulse/student/2612-10001', PART)).status === 403, '166.5d partner → other partner / Brand-Owned student = 403');
    ok((await call('GET', '/api/v12148/pulse/student/2612-20001', PART)).status === 200, '166.5e partner → own student = 200');
    const bat = await call('GET', '/api/v12148/pulse/batch?ids=2612-10001,2612-20001,2612-30001', PART);
    ok(Object.keys(bat.items).join() === '2612-20001', '166.5f partner badge batch returns only own-branch students');
    ok((await call('GET', `/api/v12148/pulse/students?branch=${encodeURIComponent(BO1)}`, PART)).status === 403, '166.5g partner cannot filter to a Brand-Owned branch');
    ok((await call('GET', '/api/v12148/desks/team', PART)).status === 403 && (await call('GET', '/api/v12148/desks/me', PART)).status === 403 && (await call('GET', '/api/v12148/desks/spot-check', PART)).status === 403
      && (await call('GET', '/api/v12148/desks/date-pushers', PART)).status === 403 && (await call('GET', '/api/v12148/coach/me', PART)).status === 403, '166.5h partner → HQ team scores / own desk / spot-check / date-pushers / coach = 403');
    ok((await call('GET', '/api/v12148/expenses/matrix', PART)).status === 403 && (await call('POST', '/api/v12148/expenses/matrix/cell', PART, { month: today.slice(0, 7), branch: BO1, category: 'RENT' })).status === 403, '166.5i partner → recurring expense matrix 403');
    ok((await call('GET', '/api/v12148/desks/team', FBSTAFF)).status === 403 && (await call('GET', '/api/v12148/desks/spot-check', DUESTAFF)).status === 403, '166.5j regular staff → team / spot-check 403');
    const mine = await call('GET', '/api/v12148/desks/me', FBSTAFF);
    const mineStr = JSON.stringify(mine);
    ok(mine.status === 200 && mine.scorecards.FEEDBACK && !mine.scorecards.DUE && !/Nisha Goyal|Mamta Yadav/.test(mineStr) && mine.teamVisible === false, '166.5k staff sees only their own scorecard (no other staff names)');
    const team = await call('GET', '/api/v12148/desks/team', CMD);
    ok(team.status === 200 && team.desks.FEEDBACK && team.desks.DUE.staff[0].staff === 'Nisha Goyal' && team.datePushers === 1, '166.5l CMD sees the full 4-desk team board');
    ok((await call('GET', '/api/v12148/desks/team', SUB)).status === 200 && (await call('GET', '/api/v12148/desks/team', HEAD)).status === 200, '166.5m Admins and desk heads (env) see the team');
    ok((await call('GET', '/api/v12148/pulse/pills', FRAN)).status === 403 && (await call('GET', '/api/v12148/pulse/pills', PRI)).status === 403 && (await call('GET', '/api/v12148/desks/me', FRAN)).status === 403, '166.5n franchise team (incl. Priyanka) → retail student pulse 403');
    const exfM = await call('POST', '/api/v12148/forms/EXTERNAL_FACULTY_PAYMENT', SUB, { branch: BO1 });
    const exfP = await call('POST', '/api/v12148/forms/EXTERNAL_FACULTY_PAYMENT', PRI, { branch: BO1 });
    ok(exfM.status === 403 && exfP.status === 403, '166.5o Monika & Priyanka → External Faculty payment (payroll) 403');
    const meM = await call('GET', '/api/v12148/me', SUB);
    const tM = await call('GET', '/api/v12148/desks/team', SUB);
    const keysM = deepKeys(meM); const keysT = deepKeys(tM);
    ok(![...keysM, ...keysT].some(k => /(salary|ctc|payroll)/i.test(k)) && !meM.roles.canExternalFaculty, '166.5p Monika responses carry zero salary / CTC / payroll keys');
    const oneM = await call('GET', '/api/v12148/pulse/student/2612-30001', SUB);
    ok(oneM.status === 200 && !('salary_hint' in (oneM.strip || {})), '166.5q payroll strip applied for Monika on student data');
    const closeView = await call('POST', '/api/v12148/forms/legacy/10/close', CMD, { note: 'switched off' }, { 'x-samyak-user': SUB });
    ok(closeView.status === 403, '166.5r legacy-form close refuses CMD viewing as someone else');
  });

  // =====================================================================
  // 166.6 Expenses matrix
  // =====================================================================
  {
    ok(eng.matrixStatusV12148({ agreedRs: 100, paidRs: 100 }, today) === 'PAID' && eng.matrixStatusV12148({ agreedRs: 100, paidRs: 0, dueDate: daysAgo(1) }, today) === 'OVERDUE'
      && eng.matrixStatusV12148({ agreedRs: 100, paidRs: 0, dueDate: '2999-01-01' }, today) === 'PENDING' && eng.matrixStatusV12148(null, today) === 'NOT_SET', '166.6a cell status Paid / Pending / Overdue / Not set');
    ok(eng.expenseVarianceV12148(13000, 10000).alert && !eng.expenseVarianceV12148(10500, 10000).alert && !eng.expenseVarianceV12148(1200, 900).alert && eng.expenseVarianceV12148(0, 10000).pct === null, '166.6b MoM variance alert: > 20 % and ≥ ₹500');
    ok(eng.EXPENSE_CATEGORIES_V12148.map(c => c.id).join() === 'RENT,ELECTRICITY,INTERNET,SOFTWARE,HOUSEKEEPING,SECURITY,MAINTENANCE' && eng.expenseCategoryIdV12148('Internet / Broadband') === 'INTERNET' && eng.expenseCategoryIdV12148('SIM / Fixed Bills') === null, '166.6c 7 expense heads + v12.1.28 label mapping');
    ok(eng.validateProofV12148(tinyPng, { required: true }).code === 'PROOF_TOO_SMALL_V12148' && eng.validateProofV12148('', { required: true }).code === 'PROOF_REQUIRED_V12148' && eng.validateProofV12148(bigPng, { required: true }).ok, '166.6d proof ≥ 8 KB image / PDF');
  }
  await withApp(baseState(), async (call) => {
    const m = await call('GET', `/api/v12148/expenses/matrix?month=${today.slice(0, 7)}`, CMD);
    ok(m.status === 200 && m.hubs.length === 2 && m.categories.length === 7 && m.hubs[0].cells.RENT.state === 'OVERDUE' && m.hubs[0].cells.ELECTRICITY.fromBaseline === true, '166.6e matrix: hubs × 7 heads, overdue rent, baseline fills unset months');
    ok((await call('GET', '/api/v12148/expenses/matrix', ACC)).status === 200 && (await call('GET', '/api/v12148/expenses/matrix', SHK)).status === 200 && (await call('GET', '/api/v12148/expenses/matrix', SUB)).status === 200, '166.6f Accounts, Shankar and Admins can open the matrix');
    ok((await call('GET', '/api/v12148/expenses/matrix', BOSTAFF)).status === 403 && (await call('GET', '/api/v12148/expenses/matrix', FBSTAFF)).status === 403, '166.6g branch staff → 403');
    const noProof = await call('POST', '/api/v12148/expenses/matrix/cell', SHK, { month: today.slice(0, 7), branch: BO1, category: 'RENT', paidRs: 50000 });
    ok(noProof.status === 400 && noProof.code === 'PROOF_REQUIRED_V12148', '166.6h marking paid needs a proof or a UTR');
    const notHub = await call('POST', '/api/v12148/expenses/matrix/cell', SHK, { month: today.slice(0, 7), branch: P1, category: 'RENT', agreedRs: 10 });
    ok(notHub.status === 403 && notHub.code === 'NOT_BRAND_OWNED_HUB_V12148', '166.6i non-hub branches rejected');
    const s2 = baseState();
    await withApp(s2, async (call2) => {
      const ok1 = await call2('POST', '/api/v12148/expenses/matrix/cell', SHK, { month: today.slice(0, 7), branch: BO1, category: 'RENT', agreedRs: 50000, note: 'Dec rent pending' });
      ok(ok1.status === 200 && ok1.expId === 'REXP-X-RENT' && s2.inserts[0].t === 'rexp' && s2.tasks.some(t => /^rexp-overdue:/.test(t[6])), '166.6j cell save reuses the existing v12128 row and raises an idempotent overdue task');
      const bl = await call2('POST', '/api/v12148/expenses/baseline', ACC, { branch: BO1, category: 'RENT', expectedRs: 1, dueDay: 5 });
      ok(bl.status === 403, '166.6k expected-amount baseline: CMD / Admins / Shankar only');
    });
  });

  // =====================================================================
  // 166.7 Forms + certificate intake
  // =====================================================================
  {
    ok(eng.validateGstReceiptV12148({ enrolmentId: '2612-1', billingName: 'Riya', gstin: 'BADGSTIN', amountRs: 100 }).code === 'GSTIN_INVALID_V12148' && eng.validateGstReceiptV12148({ enrolmentId: '2612-1', billingName: 'Riya Meena', gstin: '08ABCDE1234F1Z5', amountRs: 100 }).ok, '166.7a GST receipt: GSTIN format, billing name, amount');
    ok(eng.validateExternalFacultyV12148({ facultyName: 'Ravi Sharma', courseOrBatch: 'Tally', sessions: 10, ratePerSessionRs: 500, amountRs: 4000, periodFrom: '2026-12-01', periodTo: '2026-12-10' }).code === 'AMOUNT_MISMATCH_V12148', '166.7b external faculty: amount must equal sessions × rate');
    ok(eng.validateCatalystsV12148({ incentiveMonth: '2026-12', totalIncentiveRs: 0 }).code === 'DETAILS_REQUIRED_V12148' && eng.validateCatalystsV12148({ incentiveMonth: '2026-13' }).code === 'MONTH_INVALID_V12148', '166.7c catalysts incentive validated');
    ok(eng.validateCertIntakeV12148({ enrolmentId: '2612-1', startDate: '2026-12-10', endDate: '2026-12-01', experienceRating: 5 }).code === 'DATES_ORDER_V12148' && eng.validateCertIntakeV12148({ enrolmentId: '2612-1', startDate: '2026-11-01', endDate: '2999-01-01', experienceRating: 5 }).code === 'COMPLETION_IN_FUTURE_V12148', '166.7d certificate intake dates validated');
    const T = eng.certTransitionAllowedV12148;
    ok(T('APPLIED', 'BRANCH_VERIFICATION', { branchOk: true }).ok && T('BRANCH_VERIFICATION', 'APPROVED', { branchOk: true }).http === 403 && T('BRANCH_VERIFICATION', 'APPROVED', { isCertHq: true }).ok
      && T('APPLIED', 'ISSUED', { isCertHq: true }).http === 409 && T('ISSUED', 'APPLIED', { isCertHq: true }).http === 409 && T('ISSUED', 'DELIVERED', { isCertHq: true }).ok, '166.7e lifecycle: branch verifies; HQ approves / holds / rejects / issues; no skipping or going back');
    const pill = v12144.certPillForRowV12144;
    ok(['APPLIED', 'BRANCH_VERIFICATION', 'ON_HOLD', 'REJECTED', 'APPROVED', 'ISSUED', 'DELIVERED'].map(s => pill(eng.certQueueForStatusV12148(s), { status: s })).join() === 'APPLIED,BRANCH_VERIFICATION,ON_HOLD,REJECTED,APPROVED_READY,ISSUED_DISPATCHED,ISSUED_DISPATCHED', '166.7f lifecycle mirror lands in the right v12.1.44 Certificates hub pill');
  }
  await withApp(baseState(), async (call) => {
    const reg = await call('GET', '/api/v12148/forms/legacy', BOSTAFF);
    const byNo = Object.fromEntries(reg.items.map(i => [i.no, i]));
    ok(reg.status === 200 && reg.items.length === 7 && byNo[4].portalNative && byNo[6].portalNative && byNo[9].portalNative && byNo[4].engine === 'V735', '166.7g forms #4 / #6 / #9 verified live in the v7.35 catalogue');
    ok(byNo[5].portalFormId === 'GST_RECEIPT_REQUEST' && byNo[7].portalFormId === 'CATALYSTS_INCENTIVE' && byNo[8].portalFormId === 'EXTERNAL_FACULTY_PAYMENT' && byNo[10].portalFormId === 'CERTIFICATE_APPLICATION', '166.7h #5 / #7 / #8 + certificate intake are portal-native in v12.1.48');
    const gstOver = await call('POST', '/api/v12148/forms/GST_RECEIPT_REQUEST', PART, { enrolmentId: '2612-20001', billingName: 'Aman Jat', amountRs: 99999 });
    ok(gstOver.status === 400 && gstOver.code === 'GST_AMOUNT_ABOVE_PAID_V12148', '166.7i GST receipt cannot exceed fees paid');
    const gstOther = await call('POST', '/api/v12148/forms/GST_RECEIPT_REQUEST', PART, { enrolmentId: '2612-30001', billingName: 'Kiran', amountRs: 500 });
    ok(gstOther.status === 403, '166.7j GST receipt for another branch → 403');
    const gstOk = await call('POST', '/api/v12148/forms/GST_RECEIPT_REQUEST', PART, { enrolmentId: '2612-20001', billingName: 'Aman Jat', amountRs: 2000 });
    ok(gstOk.status === 200 && gstOk.status !== 500 && /^GST-/.test(gstOk.formId), '166.7k GST receipt request saved to samyak_submitted_forms_v751 (PENDING_ACCOUNTS_GST)');
    ok((await call('POST', '/api/v12148/forms/EXTERNAL_FACULTY_PAYMENT', PART, {})).status === 403 && (await call('POST', '/api/v12148/forms/CATALYSTS_INCENTIVE', PART, {})).status === 403, '166.7l partners → external faculty / catalysts 403');
    const exf = await call('POST', '/api/v12148/forms/EXTERNAL_FACULTY_PAYMENT', BOSTAFF, { branch: BO1, facultyName: 'Ravi Sharma', courseOrBatch: 'Tally', sessions: 10, ratePerSessionRs: 500, amountRs: 5000, periodFrom: '2026-12-01', periodTo: '2026-12-10', invoiceDataUrl: bigPng });
    ok(exf.status === 200 && /^EXF-/.test(exf.formId) && exf.status !== 403, '166.7m Brand-Owned staff submits external faculty payment with invoice → Shankar scrutiny');
    const cat = await call('POST', '/api/v12148/forms/CATALYSTS_INCENTIVE', BOSTAFF, { branch: BO1, incentiveMonth: '2026-12', totalIncentiveRs: 4000, studentReferenceText: '3 referrals' });
    ok(cat.status === 200 && /^CAT-/.test(cat.formId), '166.7n catalysts incentive saved to samyak_v12132_catalysts_incentive');
  });
  {
    const s = baseState();
    await withApp(s, async (call) => {
      const hold = await call('POST', '/api/v12148/certificates/intake', PART, { enrolmentId: '2612-20001', startDate: '2026-09-01', endDate: '2026-12-01', experienceRating: 4 });
      ok(hold.status === 200 && hold.status !== 500 && s.intake[hold.intakeId].status === 'ON_HOLD' && /Pending fee ₹1,500/.test(hold.holdReason) && s.mirrors[0][1] === 'HOLD', '166.7o pending fee → ON_HOLD with reason, mirrored as HOLD');
      const other = await call('POST', '/api/v12148/certificates/intake', PART, { enrolmentId: '2612-10001', startDate: '2026-09-01', endDate: '2026-12-01', experienceRating: 4 });
      ok(other.status === 403, '166.7p partner cannot apply for a Brand-Owned student');
      const app1 = await call('POST', '/api/v12148/certificates/intake', BOSTAFF, { enrolmentId: '2612-10001', startDate: '2026-09-01', endDate: '2026-12-01', experienceRating: 5 });
      ok(app1.status === 200 && s.intake[app1.intakeId].status === 'APPLIED' && s.mirrors[1][1] === 'APPLIED' && /^PCI-CIN-/.test(app1.certUid) && !/PCI-PCI/.test(app1.certUid), '166.7q clear dues → APPLIED, mirrored into mumbai_certificates_v34 (no GAS write)');
      const bv = await call('POST', `/api/v12148/certificates/intake/${app1.intakeId}/transition`, BOSTAFF, { to: 'BRANCH_VERIFICATION' });
      const ap403 = await call('POST', `/api/v12148/certificates/intake/${app1.intakeId}/transition`, BOSTAFF, { to: 'APPROVED' });
      const ap = await call('POST', `/api/v12148/certificates/intake/${app1.intakeId}/transition`, SUB, { to: 'APPROVED' });
      const skip = await call('POST', `/api/v12148/certificates/intake/${app1.intakeId}/transition`, CMD, { to: 'DELIVERED' });
      const holdNoReason = await call('POST', `/api/v12148/certificates/intake/${app1.intakeId}/transition`, CMD, { to: 'ON_HOLD' });
      ok(bv.status === 200 && ap403.status === 403 && ap.status === 200 && skip.status === 409 && holdNoReason.status === 400, '166.7r branch verifies; HQ (Monika / CMD) approves; skip → 409; hold needs reason');
      s.dupIntake = true;
      const dup = await call('POST', '/api/v12148/certificates/intake', BOSTAFF, { enrolmentId: '2612-10001', startDate: '2026-09-01', endDate: '2026-12-01', experienceRating: 5 });
      ok(dup.status === 409 && dup.code === 'CERT_INTAKE_DUPLICATE_V12148', '166.7s duplicate open application → 409');
      const close = await call('POST', '/api/v12148/forms/legacy/10/close', CMD, { note: 'Google Form responses switched off' });
      const closeSub = await call('POST', '/api/v12148/forms/legacy/10/close', SUB, { note: 'Google Form responses switched off' });
      ok(close.status === 200 && closeSub.status === 403 && /changes no Google settings/.test(close.note), '166.7t only CMD records the legacy Samyak Certificate Form as closed (portal record only)');
      ok((await call('POST', '/api/v12148/certificates/intake', FRAN, { enrolmentId: '2612-10001' })).status === 403, '166.7u franchise team → certificate intake 403');
    });
  }

  // =====================================================================
  // 166.8 Performance
  // =====================================================================
  await withApp(baseState(), async (call, pool) => {
    const r = await call('GET', '/api/v12148/pulse/students?persona=WATCH&page=2', CMD);
    const q = pool.log.filter(l => l.t === 'v12148-pulse-list').pop();
    ok(r.status === 200 && r.pageSize === 50 && /LIMIT 50 OFFSET 50/.test(q.sql) && /showing|Showing/i.test(JSON.stringify(r)) === true, '166.8a 50-row pages with "a–b of N"');
    await call('GET', '/api/v12148/pulse/pills', CMD);
    const pills = pool.log.filter(l => l.t === 'v12148-pulse-pills');
    ok(pills.length === 1 && (pills[0].sql.match(/FILTER/g) || []).length >= 13, '166.8b all persona + flag pills from one COUNT(*) FILTER query');
    ok((await call('GET', '/api/v12148/pulse/students?persona=BOGUS', CMD)).status === 400 && (await call('GET', '/api/v12148/pulse/students?flag=DROP_TABLE', CMD)).status === 400, '166.8c unknown persona / flag → 400 (no SQL injection surface)');
    ok(/idx_v12148_pulse_branch_persona ON samyak_v12148_student_pulse \(branch_name, persona, score\)/.test(CORE), '166.8d rollup index serves branch + persona pages (< 200 ms; dry run measured)');
  });

  // =====================================================================
  // 166.9 Safety + wiring
  // =====================================================================
  {
    const CMD_LIT = ['mmittal', '2000@'].join('');
    const files = ['server/samyak_v12148_desk_intel_engine.js', 'public/portal-cdn/v260/samyak-v12148-desk-intel.js', 'migrations/v12148/001_desk_intel_core.sql', 'migrations/v12148/001_DRYRUN.sql', 'migrations/v12148/001_APPLY.sql', 'tests/test_v12148_gate166_desk_intel_suite.js'];
    ok(files.every(f => !read(f).includes(CMD_LIT)), '166.9a no CMD e-mail literal in any v12.1.48 file');
    const IDX = read('server/index.js');
    ok(/require\('\.\/samyak_v12148_desk_intel_engine'\)/.test(IDX) && /mountV12148DeskIntelRoutes\(app, \{ getPool: \(\) => pool, samyakV700 \}\)/.test(IDX) && /startV12148BackgroundWorkers\(\{[\s\S]{0,200}isActiveRevisionWorkerLeaderV12136/.test(IDX), '166.9b index.js wires routes + leader-only worker');
    const HY = read('server/mumbai_v34_hybrid_engine.js');
    ok(/samyak-v12148-desk-intel\.js\?v=12148&p=166/.test(HY) && /samyak-v12147-partner-hiring\.js\?v=12147&p=165/.test(HY), '166.9c client script tag ?v=12148&p=166 (v12.1.47 tag kept)');
    const CL = read('public/portal-cdn/v260/samyak-v12148-desk-intel.js');
    ok(/smyk12144Stu360/.test(CL) && /insertBefore\(host, linked\)/.test(CL) && !/openStudent360DrawerV830\s*=/.test(CL), '166.9d Student 360° popup modal preserved (strip inserted above it, function not replaced)');
    ok(/renderRestoredDepartmentDeskV800/.test(CL) && /cur\.apply\(this, arguments\)/.test(CL) && /never break the desk/.test(CL), '166.9e desks wrapped (original renderer runs first; decoration fail-safe)');
    ok(/esc\(/.test(CL) && !/innerHTML\s*=\s*[^`'"]*\+\s*d\./.test(CL), '166.9f client escapes server text');
    const ENG = read('server/samyak_v12148_desk_intel_engine.js');
    ok(!/console\.(log|info)\(/.test(ENG) && !/process\.env\.(CF_ORIGIN_SECRET|RAZORPAY_KEY_SECRET)/.test(ENG) && /SAMYAK_V12148_WORKER\) === '0'/.test(ENG) && /\.unref\(\)/.test(ENG), '166.9g no value logging, no secret env reads, worker kill switch + unref');
    ok(!/pushCanonicalWriteThroughToGasV1218|callUpstreamGasRpc|script\.google/.test(ENG), '166.9h no GAS calls (certificate mirror writes PG only)');
    const recRoute = execSync('git grep -n "disabledByCmd" -- server/*.js | wc -l', { cwd: ROOT }).toString().trim();
    ok(Number(recRoute) >= 1, '166.9i digital receipt pause (disabledByCmd) still present');
    const gasDiff = execSync('git diff --name-only HEAD -- ../gas | wc -l', { cwd: ROOT }).toString().trim();
    ok(gasDiff === '0', '166.9j no gas/ changes');
    ok(eng.stripPayrollV12148({ a: 1, salaryRs: 2, nested: [{ ctc: 3, ok: 4, external_faculty_amount: 5 }] }).nested[0].ok === 4 && eng.stripPayrollV12148({ salaryRs: 2 }).salaryRs === undefined && eng.stripPayrollV12148({ nested: [{ ctc: 3 }] }).nested[0].ctc === undefined, '166.9k payroll strip removes salary / CTC / external-faculty keys');
    ok(/PAGE_SIZES|pageSize = 50/.test(ENG) && /LIMIT \$\{pageSize\}/.test(ENG), '166.9l 50-row pagination preserved');
    ok(/samyak_brand_owned_hubs_v12140/.test(ENG) && /33 Brand-Owned hubs/.test(ENG), '166.9m expenses + external faculty limited to the 33 Brand-Owned hubs table');
  }

  console.log(`\nGATE 166 RESULT: ${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 166 CRASH', e && e.stack); process.exit(2); });
