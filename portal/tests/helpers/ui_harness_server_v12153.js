'use strict';
/* Headless UI harness server (Gate 171+). Serves the REAL portal shell (SSR), the REAL client bundles and the REAL
 * v700 bootstrap (no database), for a chosen test identity. Every other /api/* answers with empty JSON, except a few
 * fixtures that exercise known regressions. Local only (127.0.0.1), read-only, no PG, no network, no secrets:
 * the session HMAC secret below is a throwaway value that exists only inside this process.
 * Usage: node tests/helpers/ui_harness_server_v12153.js <portalDir> <port>   → prints "UI_HARNESS_READY <port>". */
const path = require('path');
const crypto = require('crypto');

const PORTAL = path.resolve(process.argv[2] || path.join(__dirname, '..', '..'));
const PORT = Number(process.argv[3] || 18171);
process.env.DISABLE_BG_WORKERS = '1';
process.env.SAMYAK_SESSION_HMAC_SECRET = 'ui-harness-session-' + crypto.randomBytes(8).toString('hex');
delete process.env.CF_ORIGIN_SECRET;
delete process.env.SAMYAK_PG_URL;
delete process.env.DATABASE_URL;

function signSid(email) {
  const emB64 = Buffer.from(email.toLowerCase(), 'utf8').toString('base64url');
  const expHex = (Date.now() + 3600e3).toString(16);
  const nonce = crypto.randomBytes(8).toString('hex');
  const mac = crypto.createHmac('sha256', process.env.SAMYAK_SESSION_HMAC_SECRET).update(`SMYK12133|${emB64}|${expHex}|${nonce}`).digest('hex');
  return `SMYK12133.${emB64}.${expHex}.${nonce}.${mac}`;
}

const express = require(path.join(PORTAL, 'node_modules', 'express'));
const app = express();
app.use(express.json({ limit: '1mb' }));
let IDENTITY = { email: '', displayName: '' };
const FIXTURES = { slowRetailMs: 0 };

app.post('/__harness/identity', (req, res) => { IDENTITY = { email: String(req.body.email || ''), displayName: String(req.body.displayName || '') }; res.json({ ok: true }); });
app.post('/__harness/fixtures', (req, res) => { Object.assign(FIXTURES, req.body || {}); res.json({ ok: true, FIXTURES }); });
app.get('/api/auth/me', (req, res) => res.json({ ok: true, authenticated: Boolean(IDENTITY.email), user: { email: IDENTITY.email, realEmail: IDENTITY.email, displayName: IDENTITY.displayName } }));
// Inject the verified identity the way the post-auth middleware does, so the real bootstrap classifies the viewer.
app.use((req, res, next) => {
  if (IDENTITY.email) {
    req.headers.cookie = 'samyak_sid=' + signSid(IDENTITY.email);
    req.headers['x-samyak-user'] = IDENTITY.email;
    req.headers['x-samyak-real-user'] = IDENTITY.email;
    req.samyakVerifiedEmail = IDENTITY.email;
  }
  next();
});

const v700 = require(path.join(PORTAL, 'server', 'samyak_v700_apple_os_engine'));
const real = express.Router();
v700.mountV700Routes(real, () => null);
app.use((req, res, next) => (req.path === '/api/v70/bootstrap' ? real(req, res, next) : next()));

app.get('/api/v12144b/tasks-hub/summary', (req, res) => res.json({ ok: true, scope: 'WE', badge: 7, counts: { MY_TASKS: 3, CORRECTIONS: 1, ONBOARDING: 1, APPROVALS: 2, DISCREPANCIES: 0, APPROVALS_DETAIL: { deptIssues: 2, staffPayments: 0 } }, tabs: ['MY_TASKS', 'CORRECTIONS', 'ONBOARDING', 'APPROVALS', 'DISCREPANCIES'] }));

// Students-tab regression fixture: a SLOW Student Leads page and a FAST Students page.
const page = (kind, n, label) => ({ ok: true, kind, page: 1, pageSize: 50, totalPages: 1, total: n, items: Array.from({ length: n }, (_, i) => ({ leadId: `${kind.toUpperCase()}-${i + 1}`, name: `${label} ${i + 1}`, branch: 'RJ - Jaipur', course: 'Tally', stage: 'NEW' })) });
app.get('/api/v12146/leads/retail/page', (req, res) => setTimeout(() => res.json(page('retail', 12, 'Lead Person')), FIXTURES.slowRetailMs || 0));
app.get('/api/v12146/students/page', (req, res) => res.json({ ok: true, kind: 'students', page: 1, pageSize: 50, totalPages: 1, total: 5, totalMatched: 5, showingLabel: 'Showing 1–5 of 5', buckets: { students: 5, olderCertificateRecords: 3, total: 8 }, items: Array.from({ length: 5 }, (_, i) => ({ enrolmentId: `SIT-H-${i + 1}`, studentName: `Enrolled Student ${i + 1}`, status: 'ACTIVE', branch: 'RJ - Jaipur', course: 'Tally', admissionDate: '2026-12-1' + i })) }));

// Gate 172 fixtures: role-wise Kanha greeting (CMD → Leadership) and a cash SSOT payload with custodian totals.
app.get('/api/kanha/greeting', (req, res) => {
  const isCmd = String(IDENTITY.email || '').toLowerCase() === ['mmittal', '2000' + String.fromCharCode(64)].join('') + 'gmail.com';
  res.json({ ok: true, greeting: 'Radhe Radhe Ji!', firstName: '', roleGroup: isCmd ? 'LEADERSHIP' : 'COUNSELOR', roleLabel: isCmd ? 'Leadership' : 'Counselor',
    chips: [{ label: 'Pending tasks', q: 'Mere tasks dikhao' }, { label: 'Aaj ka collection', q: 'Aaj ka collection kitna hua?' }, { label: 'Course fee', q: 'Course fee batao' }] });
});
app.get('/api/v12132/cash/ssot', (req, res) => res.json({ ok: true, topPillLabel: 'Branch Cash', topPillCashInHandRs: 12345, activeBranch: null, custodianSummary: { custodianCount: 3, totalLiveCashInHandRs: 250000 } }));

// Gate 174 fixtures: real course catalogue (seed fallback, no DB), zero-count live phases, Kanha chat + TTS (tiny valid WAV).
app.use((req, res, next) => (req.path === '/api/v70/fees' ? real(req, res, next) : next()));
const desksV12155 = require(path.join(PORTAL, 'server', 'samyak_v12155_desks_engine'));
app.get('/api/v12155/cert-placement/phases', async (req, res) => res.json(Object.assign({ ok: true, scope: 'NETWORK' }, await desksV12155.computePhasesV12155({ query: async () => ({ rows: [] }) }, { seeAll: true, branchKeys: [] }))));
const wavV12155 = (() => { const n = 1600; const b = Buffer.alloc(44 + n, 128); b.write('RIFF', 0, 'latin1'); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8, 'latin1'); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36, 'latin1'); b.writeUInt32LE(n, 40); return b; })();
app.post(['/api/v12115/companion/speak', '/api/kanha/tts'], (req, res) => res.json({ ok: true, engine: 'harness-wav', mimeType: 'audio/wav', audioBytes: wavV12155.length, audioBase64: wavV12155.toString('base64') }));
app.post('/api/kanha/chat', (req, res) => res.json({ ok: true, reply: 'Radhe Radhe! Aapke 3 tasks pending hain — Tasks tab kholun? Radhe Radhe.' }));

// Gate 175 fixtures (v12.1.56) — only when UI_HARNESS_FIXTURES_V12156=1, so Gates 171–174 see exactly what they saw before.
if (process.env.UI_HARNESS_FIXTURES_V12156 === '1') {
  const EIDS = ['2612-10001', '2612-10002', '2612-10003'];
  const NOTES = []; // inline follow-up saves land here; the gate rolls them back via DELETE /__harness/notes
  app.get('/__harness/notes', (req, res) => res.json({ ok: true, notes: NOTES }));
  app.delete('/__harness/notes', (req, res) => { const n = NOTES.length; NOTES.length = 0; res.json({ ok: true, rolledBack: n }); });
  const stu = (eid, i) => ({ enrolmentId: eid, studentName: `Desk Student ${i + 1}`, branch: 'RJ - Jaipur', course: 'Tally Prime', admissionDate: '2026-12-0' + (i + 1), totalFeeRs: 20000, paidFeeRs: 5000 * (i + 1), balanceDueRs: 20000 - 5000 * (i + 1), counselor: 'Counselor A', faculty: 'Trainer B', counselorDesk: {}, dueDesk: {}, auditDesk: {}, feedbackDesk: {}, mobileMasked: '••••••1234' });
  app.get('/api/v80/student-desks', (req, res) => res.json({ ok: true, rows: EIDS.map(stu), total: 3, dropdowns: {} }));
  app.post('/api/v80/student-desks/update', (req, res) => { NOTES.push(req.body || {}); res.json({ ok: true, enrolmentId: (req.body || {}).enrolmentId }); });
  app.get('/api/v735/certificates', (req, res) => res.json({ ok: true, items: EIDS.map((e, i) => ({ certUid: `CERT-${i + 1}`, certRef: `CERT-${i + 1}`, enrolmentId: e, studentName: `Desk Student ${i + 1}`, branch: 'RJ - Jaipur', course: 'Tally Prime', status: 'APPLIED', queueStage: 'APPLIED', submittedAt: '2026-12-10' })), kpis: {} }));
  app.get('/api/v12144/student360/:id/linked', (req, res) => res.json({ ok: true, student: { enrollmentId: req.params.id, name: 'Linked Student', branch: 'RJ - Jaipur', course: 'Tally Prime', status: 'ACTIVE', netFeeRs: 20000, totalPaidRs: 5000, balanceDueRs: 15000, admissionDate: '2026-12-01', mobile: '••••••1234' },
    waDirectAllowed: false, waNumber: '', journey: [], timeline: [{ at: '2026-12-01', kind: 'ADMISSION', label: 'Admission · Tally Prime' }, { at: '2026-12-05', kind: 'FEE', label: '₹5,000 · CASH · R-1' }],
    phoneLinked: { matchKey: 'last-10-digit mobile', admissions: [{ enrollmentId: '2601-00007', course: 'RS-CIT', branch: 'RJ - Jaipur', status: 'COMPLETED', paidRs: 4000, dueRs: 0 }], leads: [{ leadId: 'L-9', course: 'Advanced Excel', stage: 'NEW' }], certificates: [] },
    upsell: [{ course: 'GST with Tally', liveFeeRs: 9000, waPitchText: 'Hi there, your next step could be GST with Tally.' }] }));
  app.get('/api/v83/student-360/:id', (req, res) => res.json({ ok: true, student: { enrolmentId: req.params.id, studentName: 'Linked Student', branch: 'RJ - Jaipur', course: 'Tally Prime', admissionDate: '2026-12-01', faculty: 'Trainer B', batchSlot: '10-11 AM', counselor: 'Counselor A', totalFeeRs: 20000, paidFeeRs: 5000, balanceDueRs: 15000, paidPct: 25, nextFollowUpDate: '', mobileMasked: '••••••1234' },
    fourDesks: { counselorDesk: { pctCourse: '40%' }, dueDesk: {}, auditDesk: {}, feedbackDesk: {}, workingHistory: [] }, stages7: [{ key: 'BATCH_TRAINER', done: true }], receipts: [{ receiptNo: 'R-1', date: '2026-12-05', amountRs: 5000, mode: 'Cash', type: 'DUE', verifiedStatus: 'RECONCILED_100PCT', collectedBy: 'Counselor A' }], actionHistory: [] }));
  const partners = [['RJ - Kota - Talwandi', 'Kota', 'Active'], ['MP - Indore - Vijay Nagar', 'Indore', 'Active'], ['GJ - Surat - Adajan', 'Surat', 'Hold']].map(([code, city, status]) => ({ branchCode: code, branchName: code, city, state: code.slice(0, 2), status, contactPerson: 'Partner Owner', supportOfficial: 'Partner Support', royaltyRule: '11_PCT', branchNumber: '74138.10777' }));
  app.get('/api/v12128/partners/hub', (req, res) => res.json({ ok: true, partnerDirectory: partners, statusCounts: { Active: 2, Hold: 1, Closed: 0, All: 3 }, counts: {}, tickets: [], moms: [], welcomeKits: [], escalationsOver48h: [], verifiedArchiveCertStudents: [] }));
  app.get('/api/v12130/partners/:k/360', (req, res) => res.json({ ok: true, partner: Object.assign({}, partners.find((p) => p.branchCode === req.params.k) || partners[0]), staffRoster: [{ name: 'Owner' }, { name: 'Counselor' }],
    leadInflowTrend: { weekly: [{ leads: 12 }], monthly: [{ leads: 48 }] }, leadSourceBreakdown: [{ source: 'Meta Ads', count: 20 }, { source: 'Walk-in', count: 15 }], conversionFunnel: { leads: 48, visits: 20, admissions: 9, leadToVisitPct: 42, visitToAdmissionPct: 45, leadToAdmissionPct: 19 },
    businessHealthLedger: { summary: { grossRevenueRs: 180000, duesCollectedRs: 120000, pendingDuesRs: 60000, pctCollected: 67, certsIssued: 5, certsPending: 2 } }, royalty: { current: { ratePct: 11, payableRs: 19800, status: 'DUE' }, history: [] }, supportTimeline: { tickets: [], meetings: [{ title: 'Monthly review', scheduledAt: '2026-12-02' }] } }));
  const tasks = [1, 2, 3].map((i) => ({ taskId: `TSK-${i}`, title: `Inline task ${i}`, description: `Description for task ${i}`, status: 'OPEN', priority: 'MEDIUM', dueDate: '2026-12-20', assigneeEmail: 'staff@example.com', createdBy: 'staff@example.com', canEdit: true, subtasks: [], blockedBy: [], blocks: [] }));
  app.get('/api/v12144b/tasks', (req, res) => res.json({ ok: true, items: tasks, counts: { ASSIGNED_TO_ME: 3 } }));
  const tickets = [1, 2, 3].map((i) => ({ ticketId: `TKT-2026-90${i}`, title: `Inline ticket ${i}`, description: `Printer issue ${i}`, category: 'it_portal', categoryLabel: 'Portal / IT', status: 'OPEN', branch: 'RJ - Jaipur', reporterName: 'Staff', urgency: 'normal_48h', slaBadge: '48h', createdAt: '2026-12-15', assignedToRoles: ['IT'] }));
  app.get('/api/v1219/tickets', (req, res) => res.json({ ok: true, totalCount: 3, overdueCount: 0, tickets }));
  app.patch('/api/v1219/tickets/:id', (req, res) => res.json({ ok: true, ticket: Object.assign({}, tickets.find((t) => t.ticketId === req.params.id) || {}, { status: (req.body || {}).status || 'OPEN' }) }));
  app.get('/api/v12144/approvals/queue', (req, res) => res.json({ ok: true, queues: ['ACCOUNTS'], tiers: { tier1: [], tier2: [{ id: 'ISS-1', tier: 2, queue: 'ACCOUNTS', amountRs: 1500, branch: 'RJ - Jaipur', status: 'PENDING_DEPT_APPROVAL', title: 'Stationery bill' }], tier3: [{ id: 'ISS-2', tier: 3, queue: 'ACCOUNTS', amountRs: 25000, branch: 'RJ - Kota', status: 'PENDING_DEPT_APPROVAL', title: 'Lab repair' }] } }));
  app.get('/api/v12146/leads/franchise/page', (req, res) => res.json(Object.assign(page('franchise', 6, 'Investor'), { showingLabel: 'Showing 1–6 of 6' })));
  app.get('/api/v76/cash-settlement/workspace', (req, res) => res.json({ ok: true, branchesPassbook: [], passbookTxns: [{ date: '2026-12-15', formId: 'DUE-77', branch: 'RJ - Jaipur', type: 'DUE', party: 'Desk Student 1 · 2612-10001', cashIn: 5000, cashOut: 0, settled: false, settledTag: 'Open' }, { date: '2026-12-15', formId: 'EXP-12', branch: 'RJ - Jaipur', type: 'EXPENSE', party: 'Stationery', cashIn: 0, cashOut: 300, settled: false, settledTag: 'Open' }] }));
  app.get('/api/v109/academics/batches', (req, res) => res.json({ ok: true, batches: [{ batch_name: 'Tally 10 AM', course_name: 'Tally Prime', branch: 'RJ - Jaipur', faculty_name: 'Trainer B', slot_time: '10-11 AM', pace_status: 'On-Track' }, { batch_name: 'Excel 5 PM', course_name: 'Advanced Excel', branch: 'RJ - Jaipur', faculty_name: 'Trainer C', slot_time: '5-6 PM', pace_status: 'On-Track' }] }));
  app.get('/api/v73/leads/:id/timeline', (req, res) => res.json({ ok: true, events: [{ ts: '2026-12-14 10:00', type: 'CALL', actor: 'Counselor A', summary: 'Interested in Tally' }] }));
}

// Gate 176 fixtures (v12.1.57) — the REAL v12.1.57 approvals routes + Salary/CTC/Payroll lock, on an in-memory pool
// (no PG). On with UI_HARNESS_FIXTURES_V12157=1, and with the Gate 175 flag so its Approvals list exercises the live path.
if (process.env.UI_HARNESS_FIXTURES_V12157 === '1' || process.env.UI_HARNESS_FIXTURES_V12156 === '1') {
  const v157 = require(path.join(PORTAL, 'server', 'samyak_v12157_approvals_parity_engine'));
  const DAY = 86400000; const now = Date.now();
  const P = (o) => Object.assign({ hasProofAttached: true, proofUrl: 'https://drive.google.com/file/d/harness/view' }, o);
  const SEED = () => [
    { issue_id: 'ISS-H-T1C', created_at: new Date(now - 10 * DAY), department: 'EXAMS_DESK', status: 'PENDING_DEPT_APPROVAL', branch: 'RJ - Jaipur - Pratap Nagar', enrolment_id: 'E-PAID', form_id: 'CRT-1', form_type: 'CERTIFICATE', amount_rs: 0, raised_by_email: 'branch.pn@example.test', payload_json: P({ title: 'Certificate print — fully paid', constraintCode: 'CERT_5GATE_HQ_PRINTOK', studentName: 'Harness Student A', raisedBy: 'Branch PN' }) },
    { issue_id: 'ISS-H-T1F', created_at: new Date(now - 60000), department: 'AUDIT', status: 'PENDING_DEPT_APPROVAL', branch: 'RJ - Jaipur - Vaishali Nagar', enrolment_id: 'E-FIX', form_id: 'ADM-2', form_type: 'ADMISSION', amount_rs: 0, raised_by_email: 'branch.vn@example.test', payload_json: P({ title: 'Batch timing typo fix', constraintCode: 'PROFILE_BATCH_NON_FEE_FIX', studentName: 'Harness Student B', raisedBy: 'Branch VN' }) },
    { issue_id: 'ISS-H-T1P', created_at: new Date(now - 9 * DAY), department: 'EXAMS_DESK', status: 'PENDING_DEPT_APPROVAL', branch: 'MH - Ahmednagar - Savedi', enrolment_id: 'E-PAID2', form_id: 'CRT-3', form_type: 'CERTIFICATE', amount_rs: 0, raised_by_email: 'partner.savedi@example.test', payload_json: P({ title: 'Partner certificate print — fully paid', constraintCode: 'CERT_5GATE_HQ_PRINTOK', studentName: 'Harness Student P', raisedBy: 'Partner Savedi' }) },
    { issue_id: 'ISS-H-T2A', created_at: new Date(now - 2 * DAY), department: 'ACCOUNTS', status: 'PENDING_DEPT_APPROVAL', branch: 'RJ - Jaipur - Pratap Nagar', enrolment_id: 'E-SCH1', form_id: 'ADM-4', form_type: 'ADMISSION', amount_rs: 1200, raised_by_email: 'branch.kota@example.test', payload_json: P({ title: 'Scholarship 18% — merit', constraintCode: 'SCHOLARSHIP_OVER_15_PCT', detail: 'Booked at ₹9,840 vs Listed ₹12,000', studentName: 'Harness Student C', raisedBy: 'Branch Kota' }) },
    { issue_id: 'ISS-H-T2B', created_at: new Date(now - 2 * DAY), department: 'ACCOUNTS', status: 'PENDING_DEPT_APPROVAL', branch: 'RJ - Jaipur - Sanganer', enrolment_id: 'E-SCH2', form_id: 'ADM-5', form_type: 'ADMISSION', amount_rs: 1800, raised_by_email: 'branch.sg@example.test', payload_json: P({ title: 'Scholarship 20% — sibling', constraintCode: 'SCHOLARSHIP_OVER_15_PCT', detail: 'Booked at ₹7,200 vs Listed ₹9,000', studentName: 'Harness Student D', raisedBy: 'Branch Sanganer' }) },
    { issue_id: 'ISS-H-T3U', created_at: new Date(now - 3 * DAY), department: 'ACCOUNTS', status: 'PENDING_DEPT_APPROVAL', branch: 'RJ - Kota - Station', enrolment_id: 'E-UTR', form_id: 'RCP-6', form_type: 'DUE_RECEIPT', amount_rs: 15000, raised_by_email: 'branch.kota@example.test', payload_json: P({ title: 'Shared UTR across two admissions', constraintCode: 'SPLIT_SIBLING_SHARED_UTR', studentName: 'Harness Student E', raisedBy: 'Branch Kota' }) },
    { issue_id: 'ISS-H-SAL', created_at: new Date(now - 1 * DAY), department: 'HR', status: 'PENDING_DEPT_APPROVAL', branch: 'RJ - Jaipur - Pratap Nagar', enrolment_id: '', form_id: 'HR-7', form_type: 'SALARY_CHANGE', amount_rs: 4000, raised_by_email: 'branch.pn@example.test', payload_json: P({ title: 'Salary increment request — counselor', constraintCode: 'SALARY_CHANGE', raisedBy: 'Branch PN' }) }
  ];
  const AUTO_SEED = () => [
    { issue_id: 'ISS-H-AUTO1', created_at: new Date(now - 4 * DAY), department: 'EXAMS_DESK', status: 'AUTO_APPROVED_V12144', branch: 'RJ - Jaipur - Pratap Nagar', enrolment_id: 'E-AUTO1', form_id: 'CRT-8', form_type: 'CERTIFICATE', amount_rs: 0, raised_by_email: 'branch.pn@example.test', payload_json: P({ title: 'Certificate print (auto)', constraintCode: 'CERT_5GATE_HQ_PRINTOK', v12144AutoApprovedAt: new Date(now - 3 * DAY).toISOString() }) },
    { issue_id: 'ISS-H-AUTO2', created_at: new Date(now - 4 * DAY), department: 'EXAMS_DESK', status: 'AUTO_APPROVED_V12144', branch: 'RJ - Jaipur - Vaishali Nagar', enrolment_id: 'E-ISSUED', form_id: 'CRT-9', form_type: 'CERTIFICATE', amount_rs: 0, raised_by_email: 'branch.vn@example.test', payload_json: P({ title: 'Certificate print (auto, already issued)', constraintCode: 'CERT_5GATE_HQ_PRINTOK', v12144AutoApprovedAt: new Date(now - 3 * DAY).toISOString() }) }
  ];
  const DB = { rows: [], writes: [] };
  const reset = () => { DB.rows = SEED().concat(AUTO_SEED()); DB.writes = []; };
  reset();
  const byId = (id) => DB.rows.find((r) => r.issue_id === id) || null;
  const q = async (sql, params = []) => {
    const t = String(sql).replace(/\s+/g, ' ').trim();
    if (/^(BEGIN|COMMIT|ROLLBACK|SAVEPOINT|RELEASE|CREATE )/i.test(t)) return { rows: [], rowCount: 0 };
    if (/information_schema|to_regclass|pg_tables/i.test(t)) return { rows: [{ exists: true, ok: true, t: 'samyak_v12144_auto_approval_actions' }], rowCount: 1 };
    if (/FROM mumbai_dept_issues_v770 WHERE status = 'PENDING_DEPT_APPROVAL'/.test(t)) return { rows: DB.rows.filter((r) => r.status === 'PENDING_DEPT_APPROVAL') };
    if (/v_canonical_student_fee_ledger/.test(t)) return { rows: (params[0] || []).map((k) => ({ k, due: /PAID/.test(k) ? 0 : 2500 })) };
    if (/FROM samyak_v12144_auto_approval_actions a/.test(t)) {
      return { rows: AUTO_SEED().map((a, i) => { const cur = byId(a.issue_id) || a; return { action_id: 'AAA-H-' + i, source_id: a.issue_id, tier: 1, owner_queue: 'PRIYANKA', amount_rs: 0, working_hours_waited: 6.2, created_at: new Date(now - 3 * DAY), reason: 'Tier 1 · fully-paid standard certificate · 6 working hours untouched', before_json: { status: 'PENDING_DEPT_APPROVAL' }, after_json: { status: 'AUTO_APPROVED_V12144' }, current_status: cur.status, branch: cur.branch, enrolment_id: cur.enrolment_id, form_type: cur.form_type, payload_json: cur.payload_json }; }) };
    }
    if (/FROM mumbai_dept_issues_v770 WHERE issue_id = \$1 FOR UPDATE/.test(t)) { const r = byId(params[0]); return { rows: r ? [JSON.parse(JSON.stringify(r))] : [] }; }
    if (/FROM mumbai_dept_issues_v770 WHERE issue_id = ANY\(\$1\) FOR UPDATE/.test(t)) return { rows: DB.rows.filter((r) => (params[0] || []).includes(r.issue_id)).map((r) => JSON.parse(JSON.stringify(r))) };
    if (/FROM mumbai_certificates_v34/.test(t)) return { rows: params[0] === 'E-ISSUED' ? [{ cert_uid: 'SMYK-CERT-H9', queue_stage: 'ISSUED_QR_EMAILED' }] : [] };
    if (/FROM fee_receipts/.test(t)) return { rows: [] };
    let m;
    if ((m = /^UPDATE mumbai_dept_issues_v770 SET status = (\$2|'([A-Z0-9_]+)')/.exec(t))) {
      const r = byId(params[0]); const status = m[1] === '$2' ? params[1] : m[2]; const patch = JSON.parse(params[m[1] === '$2' ? 2 : 1] || '{}');
      if (r) { r.status = status; r.payload_json = Object.assign({}, r.payload_json, patch); }
      DB.writes.push({ op: 'UPDATE', id: params[0], status }); return { rows: [], rowCount: r ? 1 : 0 };
    }
    if (/^UPDATE mumbai_dept_issues_v770 SET payload_json/.test(t)) { const r = byId(params[0]); if (r) r.payload_json = Object.assign({}, r.payload_json, JSON.parse(params[1] || '{}')); DB.writes.push({ op: 'PATCH', id: params[0] }); return { rows: [], rowCount: 1 }; }
    if (/^INSERT INTO/i.test(t)) { DB.writes.push({ op: 'INSERT', table: (/INSERT INTO (\w+)/i.exec(t) || [])[1] }); return { rows: [{ approver_key: 'X' }], rowCount: 1 }; }
    return { rows: [], rowCount: 0 };
  };
  const pool157 = { query: q, connect: async () => ({ query: q, release() {} }) };
  const truth157 = { ok: true, upToYmd: '2026-12-16', brandOwned: { collectedRs: 2699494, hubs: [
    { branch: 'RJ - Jaipur - Pratap Nagar', model: 'COCO', mtdCollectedRs: 348250, admCount: 36, dueCount: 27, monthlyBenchmarkRs: 535000 },
    { branch: 'RJ - Jaipur - Vaishali Nagar', model: 'COCO', mtdCollectedRs: 245649, admCount: 12, dueCount: 15, monthlyBenchmarkRs: 500000 },
    { branch: 'RJ - Kota - Station', model: 'COCO', mtdCollectedRs: 120000, admCount: 9, dueCount: 6, monthlyBenchmarkRs: 300000 }] } };
  app.use(v157.createSalaryRouteLockMiddlewareV12157());
  v157.mountV12157ApprovalsParityRoutes(app, { getPool: () => pool157, samyakV700: v700, queryTruthV12157: async () => truth157 });
  app.get('/__harness/v12157/writes', (req, res) => res.json({ ok: true, writes: DB.writes, statuses: Object.fromEntries(DB.rows.map((r) => [r.issue_id, r.status])) }));
  app.delete('/__harness/v12157/writes', (req, res) => { const n = DB.writes.length; reset(); res.json({ ok: true, rolledBack: n }); });
}

app.all(/^\/api\//, (req, res) => res.json({ ok: true, items: [], rows: [], data: [], total: 0 }));
const createMumbaiV34Engine = require(path.join(PORTAL, 'server', 'mumbai_v34_hybrid_engine'));
app.use(createMumbaiV34Engine({ pool: null }).router);
app.use(express.static(path.join(PORTAL, 'public')));
app.listen(PORT, '127.0.0.1', () => console.log('UI_HARNESS_READY ' + PORT));
