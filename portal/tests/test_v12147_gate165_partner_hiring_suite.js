'use strict';
/**
 * GATE 165 — v12.1.47 Partner Support 360° · Partner Self-View · Guided Hiring Copilot · Retention Guard
 * (offline: fake pool, local HTTP only, no DB, no deploy).
 *  165.1 Schema      staged SQL 001: fee-lock evidence + discount acks (insert-only), hiring_tickets + retention columns,
 *                    retention events (insert-only), candidate pool (dedupe), sourcing channels, posts, activity,
 *                    server-side freeze triggers, BEGIN … ROLLBACK.
 *  165.2 No-Reduction  detector + assessor; v6.40 / v7.9.3 / v12.1.44 / v7.70 auto-approvers never auto-approve a
 *                    Partner fee reduction; Tier 3 → Girish / CMD.
 *  165.3 Lock MW     Partner approve / direct fee mutation → 403; requests → Tier-3 routed + logged; staff untouched.
 *  165.4 Royalty     Net Base = MAX(0, Gross − paid pass-through); Day-3 11 % vs Day-4 15 %; 7.5 % penalties; GST split;
 *                    Day 1–3 banner; only PAID Cert / Book rows deducted.
 *  165.5 Partner UI  DM panel (W / M / All), funnel vs anonymous benchmark, health score, claimed-vs-actuals,
 *                    coach card, own-branch only, zero radar / Brand-Owned leakage; Support 360° / radar RBAC.
 *  165.6 Retention   NORMAL / WARNING (400 without reason) / FROZEN; eligibility 403 for 7.5 % / Hold / Closed;
 *                    unlock strictly CMD (real) / HR Head; tasks created.
 *  165.7 Copilot     pool match + masked phones for partners, posting kit, channels, X-Ray, CSV import + dedupe
 *                    (salary columns never imported), traffic light, what-to-do, screening, WhatsApp templates.
 *  165.8 Legacy      REQUEST_TRAINER form guard (eligibility, freeze, reason); worker sync / tasks.
 *  165.9 Safety      wiring, script tag, no CMD literal, receipt pause intact, no gas/ edits, no secret logging.
 */
process.env.NODE_ENV = 'test';
process.env.SAMYAK_V12147_WORKER = '0';
delete process.env.SAMYAK_V12147_PARTNER_FEE_LOCK;
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const eng = require('../server/samyak_v12147_partner_hiring_engine');
const lock = require('../server/samyak_v12147_partner_fee_lock');

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };
const DAY = 86400000;

const P15 = 'RJ - Bhilwara - Gandhi Nagar';
const P75 = 'MP - Indore - Vijay Nagar';
const PHOLD = 'GJ - Surat - Adajan';
const PCLOSED = 'UP - Agra - Sanjay Place';
const PJV = 'RJ - Ajmer - Vaishali Nagar';
const BO = 'RJ - Jaipur - Vaishali Nagar';
const E = (k) => `gate165-${k}@test.local`;
const CMD = E('cmd'); const SUB = E('monika'); const GIR = E('girish'); const PRI = E('priyanka'); const RAK = E('rakesh'); const HR2 = E('hr');
const PART15 = E('p15'); const PART75 = E('p75'); const PARTHOLD = E('phold'); const PARTCLOSED = E('pclosed'); const BOSTAFF = E('bostaff'); const FRAN = E('fran');
const VIEWERS = {
  [CMD]: { email: CMD, isEffectiveCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'] },
  [SUB]: { email: SUB, isSubAdmin: true, canViewAllBranches: true, allowedBranches: ['ALL'] },
  [GIR]: { email: GIR, canViewAllBranches: true, allowedBranches: ['ALL'] },
  [PRI]: { email: PRI, isPartner: true, allowedBranches: [] },
  [RAK]: { email: RAK, isHr: true, allowedBranches: [] },
  [HR2]: { email: HR2, isHr: true, allowedBranches: [] },
  [PART15]: { email: PART15, isPartner: true, allowedBranches: [P15] },
  [PART75]: { email: PART75, isPartner: true, allowedBranches: [P75] },
  [PARTHOLD]: { email: PARTHOLD, isPartner: true, allowedBranches: [PHOLD] },
  [PARTCLOSED]: { email: PARTCLOSED, isPartner: true, allowedBranches: [PCLOSED] },
  [BOSTAFF]: { email: BOSTAFF, allowedBranches: [BO] },
  [FRAN]: { email: FRAN, isFranchiseTeam: true, allowedBranches: [] }
};
const samyakV700 = { classifyViewerAccessV700: (email) => VIEWERS[String(email).toLowerCase()] || null };
const namedPeople = { GIRISH: [GIR], PRIYANKA: [PRI], MONIKA: [SUB], RAKESH: [RAK], HR_HEAD: [RAK] };
const PM = {
  [P15.toLowerCase()]: { branch_code: P15, current_status: 'Active 15%', state: 'Rajasthan', dues_as_on_dec14: 0, sim_blocked: '' },
  [P75.toLowerCase()]: { branch_code: P75, current_status: 'Active 7.5%', state: 'Madhya Pradesh', dues_as_on_dec14: 0 },
  [PHOLD.toLowerCase()]: { branch_code: PHOLD, current_status: 'Hold', state: 'Gujarat' },
  [PCLOSED.toLowerCase()]: { branch_code: PCLOSED, current_status: 'Closed', state: 'Uttar Pradesh' },
  [PJV.toLowerCase()]: { branch_code: PJV, current_status: 'Active (Always Eligible - 50:50 JV)', state: 'Rajasthan' },
  [BO.toLowerCase()]: { branch_code: BO, current_status: 'Active (Brand-Owned)', state: 'Rajasthan' }
};

function makePool(state) {
  const log = [];
  const tag = (sql) => (String(sql).match(/\/\*q:([a-z0-9_-]+)\*\//) || [])[1] || 'untagged';
  const now = Date.now();
  const H = {
    'pm-row': (p) => (PM[String(p[0]).toLowerCase()] ? [PM[String(p[0]).toLowerCase()]] : []),
    'actuals-receipts': () => [{ cur_rs: 150000, prev_rs: 260000, due_cur_rs: 90000, cur_n: 30 }],
    'actuals-admissions': () => [{ adm_cur: 12, adm_prev: 0, payable_rs: 900000, paid_rs: 600000, balance_rs: 300000, overdue_rs: 120000, overdue_n: 9, adm_all: 40 }],
    'branch-leads': () => state.leads,
    'network-funnels': () => [{ leads: 50, visits: 25, admissions: 10 }, { leads: 40, visits: 10, admissions: 2 }, { leads: 30, visits: 15, admissions: 9 }, { leads: 3, visits: 1, admissions: 1 }],
    'course-mix': () => [{ course: 'RS-CIT', n: 20, avg_ticket: 4200 }, { course: 'Tally Prime with GST', n: 8, avg_ticket: 9000 }],
    'top-overdue': () => [{ enrollment_id: '2612-1', student_name: 'Anjali Verma', mobile_raw: '+91 98765 43210', course_name: 'RS-CIT', balance_due: 4000, next_due_date: '2026-12-01', days_overdue: 14 }],
    'roy-gross': () => [{ gross: state.gross, n: 30 }],
    'roy-passthrough': (p) => { state.passthroughParams = p; return [{ paid: state.paidPassThrough, n: 1 }]; },
    'roy-passthrough-pending': () => [{ n: 2, rs: 1200 }],
    'roy-exam-deductions': () => [{ rs: state.examDed, n: 1 }],
    'tickets-48h': () => [{ src: 'PST', ticket_id: 'PST-1', subject: 'Certificate delay', status: 'Open', created_at: new Date(now - 72 * 3600000) }],
    'precheck-latest': () => [{ branch_code: P15, total_leads: 60, walk_ins: 5, visited_this_month: 20, total_admissions_month: 30, dues_collection_month: 95000, submitted_at: new Date(now - DAY) }],
    'radar-lock-events': () => [{ a30: state.lockEvents30, a90: state.lockEvents30 }],
    'radar-cancellations': () => [{ c30: 0, c90: 1 }],
    'radar-discounts': () => [{ d30: 22, d90: 18, hi90: 4 }],
    'radar-network-median': () => [{ med: 3 }],
    'radar-receipts': () => [{ n30: 30, backdated: 9, dup_utr: 1, dup_proof: 0 }],
    'radar-events-list': () => [{ event_id: 1, reduction_kind: 'NET_FEE', field_label: 'Net Fee', old_value: '10000', new_value: '8000', decision: 'BLOCKED_403', created_at: new Date() }],
    'lock-alerts': () => [{ event_id: 1, branch: P15, reduction_kind: 'NET_FEE', status: 'OPEN', created_at: new Date() }],
    'listed-fee': (p) => (/rs-cit/i.test(p[0]) ? [{ course_name: 'RS-CIT', metro_fee: 5000, non_metro_fee: 4500 }] : []),
    'discount-ack': (p) => { state.acks.push(p); return []; },
    'health-all': () => [
      { branch_code: P15, current_status: 'Active 15%', state: 'Rajasthan', dues_as_on_dec14: 0, sim_blocked: '', cur_rs: 200000, prev_rs: 210000, adm_cur: 10, payable: 900000, overdue: 50000, tickets48h: 0, lock30: 0 },
      { branch_code: P75, current_status: 'Active 7.5%', state: 'MP', dues_as_on_dec14: 90000, sim_blocked: 'Yes', cur_rs: 10000, prev_rs: 200000, adm_cur: 0, payable: 500000, overdue: 300000, tickets48h: 2, lock30: 3 }
    ],
    'branch-tickets-12m': () => state.branchTickets,
    'prior-tickets': (p) => state.priors[`${String(p[0]).toLowerCase()}|${p[1]}`] || [],
    'ticket-one': (p) => (state.tickets[p[0]] ? [state.tickets[p[0]]] : []),
    'tickets-list': (p) => Object.values(state.tickets).filter(t => !p.length || t.branch_name.toLowerCase() === String(p[0]).toLowerCase()),
    'ticket-acts': () => state.acts,
    'ticket-posts-count': () => [],
    'ticket-insert': (p) => { state.inserted.push(p); return []; },
    'retention-event': (p) => { state.retEvents.push(p); return []; },
    'task-insert': (p) => { state.tasks.push(p); return []; },
    'task-insert-ps': (p) => { state.psTasks.push(p); return []; },
    'ticket-acts-one': () => state.acts,
    'ticket-posts': () => [],
    channels: () => [
      { channel_id: 'PI-APNA', region: 'PAN_INDIA', channel_type: 'JOB_PORTAL', label: 'Apna', url_template: 'https://apna.co/', cost_hint: 'Free', sort_ord: 10 },
      { channel_id: 'RJ-FB-GROUPS', region: 'RAJASTHAN', channel_type: 'FB_GROUPS', label: 'FB {city}', url_template: 'https://www.facebook.com/search/groups/?q={role}%20{city}', cost_hint: 'Free', sort_ord: 20 },
      { channel_id: 'GJ-FB-GROUPS', region: 'GUJARAT', channel_type: 'FB_GROUPS', label: 'FB GJ', url_template: 'https://www.facebook.com/search/groups/?q=gujarat', cost_hint: 'Free', sort_ord: 30 }
    ],
    'pool-candidates': () => [
      { candidate_id: 'HCP-1', full_name: 'Neha Jain', phone_10: '9876543210', city: 'Bhilwara', role_tags: 'AutoCAD Trainer', skills: 'AutoCAD, Revit', status: 'Ready_Bench', last_contacted_at: null, last_contacted_by: E('rec'), source: 'TALENTOS' },
      { candidate_id: 'HCP-2', full_name: 'Far Away', phone_10: '9123456780', city: 'Chennai', role_tags: 'Telecaller', skills: '', status: 'Denied', source: 'MASTER_2026' }
    ],
    'retention-decide': (p) => { state.decided = p; return []; },
    'tasks-close-frozen': () => [],
    'post-insert': (p) => { state.posts.push(p); return []; },
    'post-delete': () => [],
    'activity-insert': (p) => { state.activity.push(p); return []; },
    'pool-touch': () => [],
    'hire-outcome': (p) => { state.outcome = p; return []; },
    'pool-dupe': (p) => (state.existingPhones.includes(p[0]) ? [{ candidate_id: 'X' }] : []),
    'pool-insert': (p) => { state.poolInserts.push(p); return []; },
    'risk-tickets': () => state.branchTickets.map(t => Object.assign({ branch_name: P15 }, t)),
    'fee-lock-event': (p) => { state.lockEvents.push(p); return []; },
    'sync-v970': () => ({ rowCount: 2 }),
    'sync-overlay': () => ({ rowCount: 1 }),
    'red-tickets': () => [{ ticket_id: 'HT-OLD', branch_name: P15, role_title: 'Counsellor', raised_at: new Date(now - 9 * DAY) }],
    'task-insert-red': (p) => { state.redTasks.push(p); return []; },
    'worker-ready': () => [{ ok: true }]
  };
  const query = async (sql, params) => {
    const t = tag(sql);
    log.push({ t, sql: String(sql), params: params || [] });
    if (state.failTags && state.failTags[t]) { const e = new Error(state.failTags[t].msg || 'fail'); e.code = state.failTags[t].code; throw e; }
    const h = H[t];
    const out = h ? h(params || []) : [];
    if (out && !Array.isArray(out)) return Object.assign({ rows: [] }, out);
    return { rows: out, rowCount: out.length };
  };
  return { log, query, connect: async () => ({ query, release() {} }) };
}
function baseState() {
  const now = Date.now();
  return {
    leads: [
      { created_at: new Date(now - 2 * DAY), primary_source: 'Meta Lead Ads', stage: 'Visited', visited_date: '2026-12-10', converted_enrol_id: '2612-9' },
      { created_at: new Date(now - 3 * DAY), primary_source: 'JustDial', stage: 'New', visited_date: '', converted_enrol_id: '' },
      { created_at: new Date(now - 4 * DAY), primary_source: 'Walk-In', stage: 'Visited', visited_date: '2026-12-09', converted_enrol_id: '' },
      { created_at: new Date(now - 40 * DAY), primary_source: 'Meta', stage: 'New', visited_date: '', converted_enrol_id: '' }
    ],
    gross: 200000, paidPassThrough: 15000, examDed: 5000, acks: [], lockEvents30: 0, branchTickets: [], priors: {}, tickets: {}, acts: [],
    inserted: [], retEvents: [], tasks: [], psTasks: [], posts: [], activity: [], existingPhones: ['9000000001'], poolInserts: [], lockEvents: [], redTasks: []
  };
}
async function withApp(state, fn, extraMw) {
  const pool = makePool(state);
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-email'] || ''); next(); });
  if (extraMw) extraMw(app, pool);
  eng.mountV12147PartnerHiringRoutes(app, { getPool: () => pool, samyakV700, namedPeople });
  app.all('*', (req, res) => res.json({ ok: true, passedThrough: true, lock: req.samyakPartnerFeeLockV12147 || null }));
  const srv = http.createServer(app).listen(0);
  const port = srv.address().port;
  const call = async (method, url, who, body, headers) => {
    const r = await fetch(`http://127.0.0.1:${port}${url}`, { method, headers: Object.assign({ 'content-type': 'application/json', 'x-test-email': who || '' }, headers || {}), body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return Object.assign(j, { status: r.status, hdr: r.headers });
  };
  try { return await fn(call, pool); } finally { srv.close(); }
}
const deepKeys = (o, acc = new Set()) => { if (Array.isArray(o)) o.forEach(x => deepKeys(x, acc)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { acc.add(k); deepKeys(v, acc); } return acc; };

(async () => {
  const SQL = read('migrations/v12147/001_partner_hiring_DRYRUN.sql');
  // =====================================================================
  // 165.1 Schema
  // =====================================================================
  {
    const lines = SQL.trim().split('\n').filter(l => l.trim() && !l.trim().startsWith('--'));
    ok(/^BEGIN;$/m.test(SQL) && lines[lines.length - 1].trim() === 'ROLLBACK;', '165.1a staged migration is BEGIN … ROLLBACK (dry run until COMMIT)');
    ok(['samyak_v12147_partner_fee_lock_events', 'samyak_v12147_partner_discount_acks', 'hiring_tickets', 'hiring_retention_events', 'hiring_candidate_pool', 'hiring_sourcing_channels', 'hiring_ticket_channel_posts', 'hiring_ticket_activity']
      .every(t => new RegExp(`CREATE TABLE IF NOT EXISTS ${t} \\(`).test(SQL)), '165.1b 8 idempotent tables (fee-lock, acks, tickets, retention, pool, channels, posts, activity)');
    ok(['branch_name', 'role_title', 'city', 'status', 'hired_candidate_name', 'joined_at', 'exited_at', 'tenure_days', 'exit_reason', 'retention_gate_level', 'retention_unlocked_by', 'retention_unlocked_at', 'retention_unlock_note']
      .every(c => new RegExp(`\\n  ${c}\\s`).test(SQL)), '165.1c hiring_tickets tracks branch / role / city / status / hire / join / exit / tenure / exit reason / gate / unlock fields');
    ok(/CHECK \(retention_gate_level IN \('NORMAL','WARNING','FROZEN_PENDING_CMD'\)\)/.test(SQL) && /ADD COLUMN IF NOT EXISTS retention_gate_level/.test(SQL), '165.1d gate CHECK (NORMAL | WARNING | FROZEN_PENDING_CMD) + ADD COLUMN IF NOT EXISTS extension');
    ok(/tenure_days\s+INT GENERATED ALWAYS AS/.test(SQL) && /hiring_tickets_exit_after_join/.test(SQL), '165.1e tenure_days generated from join / exit; exit ≥ join');
    ok(/hiring_tickets_unlock_note CHECK \(retention_decision IS NULL OR length\(btrim\(COALESCE\(retention_unlock_note,''\)\)\) >= 5\)/.test(SQL), '165.1f unlock decision needs a ≥ 5-char note (DB CHECK)');
    ok(/RETENTION_FREEZE: unlock needs a CMD \/ HR Head decision/.test(SQL), '165.1g DB refuses leaving FROZEN without an UNLOCKED decision');
    ok(/BEFORE INSERT ON hiring_ticket_channel_posts/.test(SQL) && /BEFORE INSERT ON hiring_ticket_activity/.test(SQL) && /NEW\.activity IN \('CALL','WHATSAPP','INTERVIEW_SCHEDULED','OFFER'\)/.test(SQL), '165.1h freeze triggers block posting + outreach on frozen tickets');
    ok(/BEFORE UPDATE OR DELETE ON hiring_retention_events/.test(SQL) && /BEFORE DELETE ON samyak_v12147_partner_fee_lock_events/.test(SQL) && /fee-lock evidence is immutable/.test(SQL) && /BEFORE UPDATE OR DELETE ON samyak_v12147_partner_discount_acks/.test(SQL), '165.1i insert-only retention events / acks; fee-lock evidence immutable (status reviewable)');
    ok(/uq_v12147_hcp_phone ON hiring_candidate_pool \(phone_10\)/.test(SQL) && /uq_v12147_hcp_email ON hiring_candidate_pool \(LOWER\(email\)\)/.test(SQL) && /phone_10 ~ '\^\[6-9\]\[0-9\]\{9\}\$'/.test(SQL), '165.1j candidate pool dedupe (unique phone / email) + phone shape check');
    ok((SQL.match(/^\s*\('(PI|JP|RJ|GJ|NCR)-[A-Z-]+',/gm) || []).length >= 15 && !/chat\.whatsapp\.com\/[A-Za-z0-9]{6,}/.test(SQL) && /url_template ~ '\^https:\/\/'/.test(SQL), '165.1k sourcing directory seeded for Jaipur / Rajasthan / Gujarat / NCR / Pan-India (search links only, https)');
    ok((SQL.match(/^\s*\('[^']*', '[^']*', '[^']*', '[^']*', '[^']*', '[^']*', '[^']*', '[^']*', '[^']*', '[^']*'\)[,;]?$/gm) || []).length === 214 || (SQL.match(/_v12147_seed_reqs VALUES/g) || []).length === 1, '165.1l v6.90 hiring seed backfilled as static VALUES');
    ok(/role_key = t\.role_key/.test(SQL) && /FUNCTION samyak_v12147_role_key/.test(SQL) && /ON CONFLICT \(ticket_id\) DO NOTHING/.test(SQL), '165.1m prior counts by branch + exact role key; backfills idempotent');
    ok(!/@/.test(SQL.replace(/--.*$/gm, '').replace(/'smoke@test\.local'/g, '')), '165.1n migration carries no e-mail literals (smoke probe excepted)');
    ok((SQL.match(/PH_SMOKE \d+/g) || []).length >= 16, '165.1o ≥ 16 in-transaction smoke checks');
    // JS ↔ SQL role mapping parity
    const fams = [['Tele Caller', 'TELECALLER'], ['consellor', 'COUNSELOR'], ['Centre Head', 'CENTER_MANAGER'], ['Receptionist', 'ADMIN'], ['AutoCAD Trainer', 'FACULTY']];
    ok(fams.every(([t, f]) => eng.roleFamilyV12147(t) === f) && eng.roleKeyV12147('AutoCAD Trainer') === 'FACULTY:autocad' && eng.roleKeyV12147('Spoken English & Public Speaking') === 'FACULTY:spokenenglishpublicspeak' && eng.roleKeyV12147('Counsellor') === 'COUNSELOR', '165.1p JS role family / role key mirror the SQL functions');
  }

  // =====================================================================
  // 165.2 No-Reduction detector + auto-approvers
  // =====================================================================
  {
    const d = lock.detectFeeReductionV12147;
    ok(d({ field: 'Agreed Price', oldValue: '25000', newValue: '20000' }).isReduction && d({ field: 'Agreed Price', oldValue: '25000', newValue: '20000' }).kind === 'AGREED_FEE', '165.2a agreed-fee decrease detected');
    ok(d({ field: 'Net Payable Fee', oldValue: '₹18,000', newValue: '₹15,000' }).deltaRs === 3000, '165.2b net fee decrease with ₹ / commas → delta 3000');
    ok(d({ field: 'Paid Amount', oldValue: '5000', newValue: '0' }).kind === 'PAID_AMOUNT' && d({ field: 'Discount', oldValue: '0', newValue: '2000' }).kind === 'DISCOUNT', '165.2c paid-amount decrease + discount increase detected');
    ok(d({ field: 'Admission Status', newValue: 'Cancelled' }).kind === 'CANCEL_WIPE' && d({ type: 'cancellation' }).kind === 'CANCEL_WIPE', '165.2d cancellation / fee-wipe detected');
    ok(!d({ field: 'Net Fee', oldValue: '15000', newValue: '18000' }).isReduction && !d({ field: 'Mobile', oldValue: '9876543210', newValue: '9123456789' }).isReduction && !d({ field: 'Student Name', oldValue: 'A', newValue: 'B' }).isReduction, '165.2e increases / mobile / name changes are not reductions');
    ok(lock.isPartnerBranchV12147(P15) && !lock.isPartnerBranchV12147(BO) && !lock.isPartnerBranchV12147('RJ - Jaipur - Corporate Office') && lock.isPartnerBranchV12147('X', 'Franchise'), '165.2f Partner vs Brand-Owned / HQ branch detection');
    const a = lock.assessPartnerFeeLockV12147({ field: 'Net Fee', oldValue: 10000, newValue: 8000, branch: P15 });
    ok(a.locked && a.tier === 3 && a.routeTo === 'GIRISH_CMD' && /Tier 3 High-Risk Royalty-Impact Alert/.test(a.label), '165.2g Partner reduction → Tier 3 High-Risk Royalty-Impact Alert → Girish / CMD');
    ok(!lock.assessPartnerFeeLockV12147({ field: 'Net Fee', oldValue: 10000, newValue: 8000, branch: BO }).locked, '165.2h Brand-Owned reduction is not partner-locked (existing Accounts → CMD gate applies)');
    const v760 = require('../server/samyak_v760_rbac_isolation_certs_and_sync_engine');
    const c1 = v760.classifyCorrectionAutoApproveV793 ? v760.classifyCorrectionAutoApproveV793({ fieldLabel: 'Agreed Price', oldValue: '25000', newValue: '20000', branch: P15 }) : null;
    ok(c1 && c1.autoApprove === false && c1.ruleCode === 'PARTNER_FEE_REDUCTION_TIER3_GIRISH_CMD', '165.2i v7.9.3 classifier: "Agreed Price" decrease on a Partner branch is NOT auto-approved (was fallback rule 3)');
    const c2 = v760.classifyCorrectionAutoApproveV793({ fieldLabel: 'Agreed Price', oldValue: '25000', newValue: '20000', branch: BO });
    ok(c2.autoApprove === false && c2.isMoneyMutation === true, '165.2j v7.9.3 classifier: any downward money change is gated (Brand-Owned → Accounts → CMD)');
    ok(v760.classifyCorrectionAutoApproveV793({ fieldLabel: 'Student Name', oldValue: 'Rahul', newValue: 'Rahul Sharma', branch: P15 }).autoApprove === true, '165.2k safe non-money corrections still auto-approve');
    const v640 = require('../server/samyak_v640_auto_approver');
    const fn640 = v640.classifyCorrectionDeterministically || (v640.__test && v640.__test.classifyCorrectionDeterministically);
    const SRC640 = read('server/samyak_v640_auto_approver.js');
    ok(/assessPartnerFeeLockV12147\(\{ field, oldValue: oldVal, newValue: newVal, branch: br/.test(SRC640) && SRC640.indexOf('PARTNER_FEE_REDUCTION_TIER3_GIRISH_CMD') < SRC640.indexOf('Rule AA-02'), '165.2l v6.40 deterministic approver checks the Partner lock BEFORE every auto-approve rule');
    if (typeof fn640 === 'function') ok(fn640({ branch: P15, field_name: 'Total Course Fees', old_val: '20000', new_val: '15000', reason: 'adjust' }).autoApprove === false, '165.2m v6.40 approver refuses Partner fee reduction (runtime)');
    else ok(/autoApprove: false,\n\s+ruleCode: 'PARTNER_FEE_REDUCTION_TIER3_GIRISH_CMD'/.test(SRC640), '165.2m v6.40 approver returns autoApprove:false for the Partner lock');
    const v44 = require('../server/samyak_v12144_mega_release_engine');
    const t1 = v44.classifyApprovalTierV12144({ amountRs: 500, constraintCode: 'SCHOLARSHIP_OVER_15_PCT', discountPct: 18, branch: P15 });
    ok(t1.tier === 3 && t1.partnerFeeLock && t1.queue === 'CMD' && /Girish/.test(t1.recommendation), '165.2n v12.1.44 3-tier: Partner scholarship / discount → Tier 3, CMD queue (never Tier-1 auto)');
    const t2 = v44.classifyApprovalTierV12144({ amountRs: 500, constraintCode: 'SCHOLARSHIP_OVER_15_PCT', discountPct: 18, branch: BO });
    ok(t2.tier === 1 && !t2.partnerFeeLock, '165.2o Brand-Owned small scholarship keeps its Tier-1 policy');
    const SRC770 = read('server/samyak_v770_automations_variables_recon_and_approvals_engine.js');
    ok(/iss\.canAutoApprove\) \{\n\s+\/\/ v12\.1\.47 Partner No-Reduction Lock[\s\S]{0,400}if \(lk\.locked\) \{ iss\.canAutoApprove = false;[\s\S]{0,120}continue; \}/.test(SRC770), '165.2p v7.70 sweep skips Partner fee reductions');
    const SRC760 = read('server/samyak_v760_rbac_isolation_certs_and_sync_engine.js');
    ok(/riskTier: feeLockV12147 \? 'TIER3_ROYALTY'/.test(SRC760) && /approvalGate: feeLockV12147 \? 'GIRISH_THEN_CMD'/.test(SRC760), '165.2q RAISE_NEW stores riskTier TIER3_ROYALTY + approvalGate GIRISH_THEN_CMD');
  }

  // =====================================================================
  // 165.3 Fee-lock middleware
  // =====================================================================
  {
    const st = baseState();
    await withApp(st, async (call) => {
      const r1 = await call('POST', '/api/v70/modifications/approve', PART15, { requestId: 'M1' });
      ok(r1.status === 403 && r1.code === lock.FEE_LOCK_CODE_V12147 && r1.tier === 3, '165.3a Partner approve route → 403 (Tier 3, Girish / CMD)');
      const r2 = await call('POST', '/api/v80/student-desks/update', PART15, { enrolmentId: '2612-1', updates: { totalFeeRs: 15000, old_totalFeeRs: 20000 } });
      ok(r2.status === 403, '165.3b Partner direct net-fee reduction → 403');
      const r3 = await call('POST', '/api/v83/students/batch-quick-edit', PART15, { edits: [{ enrolmentId: '2612-2', paidFeeRs: 0 }] });
      ok(r3.status === 403, '165.3c Partner bulk paid-fee overwrite → 403');
      const r4 = await call('POST', '/api/v80/student-desks/update', PART15, { enrolmentId: '2612-1', updates: { mobile: '9876543210' } });
      ok(r4.status === 200 && r4.passedThrough, '165.3d Partner non-fee desk edit passes through');
      const r5 = await call('POST', '/api/v76/corrections/act', PART15, { action: 'RAISE_NEW', fieldLabel: 'Total Course Fees', oldValue: '20000', newValue: '15000', branch: P15 });
      ok(r5.status === 200 && r5.lock && r5.lock.locked && r5.hdr.get('x-samyak-fee-lock') === 'TIER3_ROYALTY_ROUTED_GIRISH_CMD'.replace('ROYALTY_', ''), '165.3e Partner correction REQUEST passes, annotated Tier-3 + header');
      const r6 = await call('POST', '/api/v1047/students/cancellation-request', PART15, { enrolmentId: '2612-1', reason: 'left' });
      ok(r6.status === 200 && r6.lock && r6.lock.kind === 'CANCEL_WIPE', '165.3f Partner cancellation request routed as CANCEL_WIPE Tier 3');
      const r7 = await call('POST', '/api/v1047/students/cancellation-decide', PART15, { requestId: 'C1', decision: 'APPROVE' });
      ok(r7.status === 403, '165.3g Partner cannot decide cancellations (403)');
      const r8 = await call('POST', '/api/v70/modifications/approve', CMD, { requestId: 'M1' });
      ok(r8.status === 200 && r8.passedThrough, '165.3h CMD approval untouched by the lock');
      const r9 = await call('POST', '/api/v76/corrections/act', PART15, { action: 'APPROVE_APPLY', requestId: 'CR-1' });
      ok(r9.status === 403, '165.3i Partner APPROVE_APPLY on corrections → 403');
      const r10 = await call('POST', '/api/v70/modifications/approve', '', {});
      ok(r10.status === 200, '165.3j anonymous requests are left to the post-auth lock (no double handling)');
      ok(st.lockEvents.length >= 5 && st.lockEvents.some(e => e[9] === 'BLOCKED_403') && st.lockEvents.some(e => e[9] === 'ROUTED_TIER3'), '165.3k every block / route is logged to the fee-lock evidence table');
    }, (app, pool) => app.use(lock.createPartnerFeeLockMiddlewareV12147({ getPool: () => pool, samyakV700 })));
    process.env.SAMYAK_V12147_PARTNER_FEE_LOCK = '0';
    await withApp(baseState(), async (call) => {
      const r = await call('POST', '/api/v70/modifications/approve', PART15, {});
      ok(r.status === 200, '165.3l kill-switch SAMYAK_V12147_PARTNER_FEE_LOCK=0 disables the middleware (rollback path)');
    }, (app, pool) => app.use(lock.createPartnerFeeLockMiddlewareV12147({ getPool: () => pool, samyakV700 })));
    delete process.env.SAMYAK_V12147_PARTNER_FEE_LOCK;
  }

  // =====================================================================
  // 165.4 Royalty
  // =====================================================================
  {
    const R = eng.computeNetRoyaltyV12147;
    const now = Date.parse('2027-01-02T10:00:00+05:30');
    const d3 = R({ grossRs: 200000, deductionsRs: 20000, slabPct: 15, billingYm: '2026-12', payDateIso: '2027-01-03T23:59:00', state: 'Rajasthan', nowMs: now });
    ok(d3.netBaseRs === 180000 && d3.effectiveRatePct === 11 && d3.royaltyRs === 19800, '165.4a Day 3 23:59 IST → 11% of Net Base (₹1,80,000 → ₹19,800)');
    ok(d3.cgstRs === 1782 && d3.sgstRs === 1782 && d3.igstRs === 0 && d3.totalPayableRs === 23364, '165.4b Rajasthan GST = CGST 9 + SGST 9 → total ₹23,364');
    const d4 = R({ grossRs: 200000, deductionsRs: 20000, slabPct: 15, billingYm: '2026-12', payDateIso: '2027-01-04T00:01:00', state: 'Gujarat', nowMs: now });
    ok(d4.effectiveRatePct === 15 && d4.royaltyRs === 27000 && d4.igstRs > 0 && d4.cgstRs === 0, '165.4c Day 4 00:01 IST → 15% (₹27,000); outside Rajasthan → IGST 18');
    ok(d4.lines.length === 5 && d4.lines[0].rs === 200000 && d4.lines[1].rs === -20000 && d4.lines[4].rs === d4.totalPayableRs, '165.4d 5-line card: Revenue − Pass-Through = Net Base × Slab + GST = Total');
    ok(R({ grossRs: 5000, deductionsRs: 9000, slabPct: 15, billingYm: '2026-12', payDateIso: '2027-01-02T10:00:00', nowMs: now }).netBaseRs === 0, '165.4e Net Base = MAX(0, Gross − Deductions)');
    const s75 = R({ grossRs: 100000, deductionsRs: 0, slabPct: 7.5, billingYm: '2026-12', payDateIso: '2027-01-12T10:00:00', state: 'Rajasthan', nowMs: now });
    ok(s75.effectiveRatePct === 7.5 && s75.royaltyRs === 7500 && s75.penaltyRs === 1500, '165.4f 7.5% slab: 9 days late → 2 weekly 10% penalties (₹1,500)');
    const ar = R({ grossRs: 100000, slabPct: 15, billingYm: '2026-12', payDateIso: '2027-01-02T10:00:00', arrearsRs: 10000, nowMs: now });
    ok(ar.royaltyRs === 11000 && ar.arrearsRs === 10000 && ar.nonDeductible.includes('Previous Dues / Arrears') && ar.nonDeductible.includes('SIM') && ar.nonDeductible.includes('GST'), '165.4g 11% only on the current month; arrears billed in full and never deducted');
    const B = eng.day3BannerV12147;
    ok(B({ nowMs: Date.parse('2027-01-02T10:00:00+05:30'), slabPct: 15, netBaseRs: 180000 }).show && B({ nowMs: Date.parse('2027-01-02T10:00:00+05:30'), slabPct: 15, netBaseRs: 180000 }).saveRs === 7200, '165.4h Day 1–3 banner: "Save 4% (₹7,200)"');
    ok(!B({ nowMs: Date.parse('2027-01-04T00:01:00+05:30'), slabPct: 15, netBaseRs: 1 }).show && !B({ nowMs: Date.parse('2027-01-02T10:00:00+05:30'), slabPct: 7.5, netBaseRs: 1 }).show, '165.4i banner hidden from Day 4 and for 7.5% partners');
    ok(/Pay before 3rd 11:59 PM IST/.test(B({ nowMs: Date.parse('2027-01-01T08:00:00+05:30'), slabPct: 15, netBaseRs: 1000 }).text) && B({ nowMs: Date.parse('2027-01-03T23:00:00+05:30'), slabPct: 15, netBaseRs: 1 }).msLeft === 3599000, '165.4j banner text + live countdown milliseconds');
    const st = baseState();
    await withApp(st, async (call, pool) => {
      const r = await call('GET', `/api/v12147/partner/royalty?branch=${encodeURIComponent(P15)}&ym=2026-12`, PART15);
      ok(r.status === 200 && r.royalty.grossRevenueRs === 200000 && r.royalty.passThroughDeductionsRs === 20000 && r.royalty.netBaseRs === 180000, '165.4k route: gross receipts − (paid Cert/Book ₹15,000 + exam ₹5,000) = ₹1,80,000');
      const pt = pool.log.find(l => l.t === 'roy-passthrough');
      ok(pt && /UPPER\(status\) IN \('PAID','VERIFIED','APPROVED'\)/.test(pt.sql) && /CERTIFICATE_CHARGES','BOOK_CHARGES'/.test(pt.sql), '165.4l only PAID / VERIFIED Certificate & Book charges are deducted');
      const g = pool.log.find(l => l.t === 'roy-gross');
      ok(g && /receipt_type IN \('NEW','DUE'\)/.test(g.sql) && /voided/.test(g.sql) && g.params[1] === '2026-12-01' && g.params[2] === '2027-01-01', '165.4m gross = NEW + DUE receipts 1st–31st, voided excluded');
      ok(r.royalty.deductionSources.pendingNotDeductedCount === 2, '165.4n submitted-but-unverified charges shown but not deducted');
      const jv = await call('GET', `/api/v12147/partner/royalty?branch=${encodeURIComponent(PJV)}`, CMD);
      ok(jv.status === 200 && jv.royalty.applicable === false, '165.4o 50:50 JV branch → royalty card not applicable');
      const other = await call('GET', `/api/v12147/partner/royalty?branch=${encodeURIComponent(P75)}`, PART15);
      ok(other.status === 403, '165.4p partner cannot read another partner\'s royalty (403)');
      const proofSmall = await call('POST', '/api/v12147/partner/royalty-proof', PART15, { branch: P15, dataUrl: 'data:image/png;base64,' + Buffer.alloc(1000).toString('base64') });
      ok(proofSmall.status === 400 && proofSmall.code === 'PROOF_TOO_SMALL_V12147', '165.4q Other-mode screenshot < 8 KB → 400');
    });
  }

  // =====================================================================
  // 165.5 Partner Self-View + Support 360° + radar RBAC
  // =====================================================================
  {
    const now = Date.now();
    const leads = [
      { createdMs: now - DAY, channel: 'META', visited: true, admitted: true }, { createdMs: now - 2 * DAY, channel: 'META', visited: false, admitted: false },
      { createdMs: now - 3 * DAY, channel: 'GBP', visited: true, admitted: false }, { createdMs: now - 10 * DAY, channel: 'META', visited: false, admitted: false }
    ];
    const wk = eng.buildDmPanelV12147(leads, eng.periodWindowV12147('WEEK', now));
    const meta = wk.rows.find(r => r.channel === 'META');
    ok(wk.totalLeads === 3 && meta.leads === 2 && meta.sharePct === 66.7 && meta.conversionPct === 50 && meta.momPct === 100 && meta.trend === '▲', '165.5a DM panel: leads / share / conversion / ▲ vs previous week');
    ok(eng.buildDmPanelV12147(leads, eng.periodWindowV12147('ALL', now)).rows.every(r => r.momPct === null) && eng.periodWindowV12147('MONTH', now).period === 'MONTH', '165.5b Weekly / Monthly / All-Time windows (no MoM on All-Time)');
    ok(eng.classifyLeadChannelV12147('Meta Lead Ads') === 'META' && eng.classifyLeadChannelV12147('JustDial') === 'GBP' && eng.classifyLeadChannelV12147('Walk-In') === 'WALKIN' && eng.classifyLeadChannelV12147('Google Ads') === 'GOOGLE_ADS' && eng.classifyLeadChannelV12147('Incoming Call') === 'TELECALLING' && eng.classifyLeadChannelV12147('Reference from friend') === 'REFERENCE' && eng.classifyLeadChannelV12147('College seminar') === 'OFFLINE' && eng.classifyLeadChannelV12147('Samyak AI Website Guide') === 'WEBSITE', '165.5c 8 channels: Meta / Google Ads / GBP / Website / Walk-in / Reference / Offline / Telecalling');
    const bm = eng.networkBenchmarkV12147([{ leads: 50, visits: 25, admissions: 10 }, { leads: 40, visits: 10, admissions: 2 }, { leads: 30, visits: 15, admissions: 9 }, { leads: 3, visits: 1, admissions: 1 }]);
    ok(bm.available && bm.sampleSize === 3 && !JSON.stringify(bm).match(/[A-Z]{2} - /), '165.5d anonymous benchmark: numbers only, no branch names');
    ok(!eng.networkBenchmarkV12147([{ leads: 50, visits: 1, admissions: 1 }]).available, '165.5e benchmark hidden when the sample is too small');
    const h1 = eng.healthScoreV12147({ collectedThisMonthRs: 10000, collectedLastMonthRs: 200000, admissionsThisMonth: 0, overdueRs: 300000, totalPayableRs: 500000, royaltyDuesRs: 90000, simBlocked: 'Yes', tickets48h: 2, feeLockAttempts30d: 3 });
    ok(h1.band === 'RED' && h1.reasons.length >= 5, '165.5f Health Score RED for a slipping partner (reasons listed)');
    ok(eng.healthScoreV12147({ collectedThisMonthRs: 200000, collectedLastMonthRs: 210000, admissionsThisMonth: 10 }).band === 'GREEN', '165.5g healthy partner → GREEN');
    const cv = eng.claimedVsActualsV12147({ totalLeads: 60, visits: 20, admissions: 30, duesCollectedRs: 95000 }, { totalLeads: 3, visits: 2, admissions: 12, duesCollectedRs: 90000 });
    ok(cv.flagged === 3 && cv.rows.find(r => r.field === 'admissions').gap === 18 && !cv.rows.find(r => r.field === 'duesCollectedRs').flag, '165.5h Claimed-vs-Actuals flags inflated leads / visits / admissions, not a ₹5k dues gap');
    const fr = eng.fraudRadarBandV12147({ reductionAttempts30d: 3, duplicateUtr: 1, avgDiscountPct30d: 22, networkMedianDiscountPct: 3, highDiscountCount90d: 4, backdatedPct: 30, receipts30d: 30 });
    ok(fr.band === 'RED' && fr.flags.length >= 5, '165.5i Fraud radar: reduction attempts / dup UTR / discount vs median / back-dating → RED');
    ok(eng.fraudRadarBandV12147({}).band === 'GREEN', '165.5j clean partner → GREEN radar');
    const coach = eng.coachCardV12147({ banner: { show: true, saveRs: 7200 }, overdueCount: 3, overdueTopRs: 12000, funnel: { visitToAdmissionPct: 10 }, benchmark: { available: true, visitToAdmissionPct: 40 }, gbpLeads: 0, totalLeads: 5 });
    ok(coach.length === 3 && coach[0].action === 'openPay' && coach[1].action === 'openOverdue' && coach[2].action === 'openFunnel', '165.5k "What to Do This Week": top 3 clickable actions');

    const st = baseState(); st.lockEvents30 = 4;
    await withApp(st, async (call) => {
      const self = await call('GET', `/api/v12147/partner/self?period=MONTH`, PART15);
      ok(self.status === 200 && self.branch === P15 && self.royalty && self.dmPanel && self.funnel && self.courseMix.length && self.topOverdue.length === 1, '165.5l Partner Self-View: royalty + DM + funnel + mix + overdue (own branch by default)');
      const keys = deepKeys(self);
      ok(!['fraudWatch', 'fraudRadar', 'feeLockEvents', 'claimedVsActuals', 'healthScore'].some(k => keys.has(k)), '165.5m Partner payload carries zero radar / health / claimed-vs-actual fields');
      ok(!JSON.stringify(self).includes(BO) && !JSON.stringify(self).includes(P75), '165.5n Partner payload carries zero Brand-Owned / other-partner names');
      ok(self.topOverdue[0].mobileMasked === '98xxxxxx10' && /wa\.me\/919876543210/.test(self.topOverdue[0].whatsappUrl) && self.topOverdue[0].callUrl === 'tel:+919876543210', '165.5o top-5 overdue: masked display + 1-click call / WhatsApp');
      ok(self.coachCard.length === 3 && Array.isArray(self.gbpChecklist) && self.gbpChecklist.length >= 5 && self.dmGrowthChecklist.length >= 5, '165.5p coach card + GBP (Reviews / Calls / Photos) + local DM checklists');
      ok(/lock after submission/i.test(self.feeLockNotice), '165.5q fee-lock notice on the self-view');
      const oth = await call('GET', `/api/v12147/partner/self?branch=${encodeURIComponent(P75)}`, PART15);
      ok(oth.status === 403 && oth.code === 'PARTNER_OWN_BRANCH_ONLY_V12147', '165.5r Partner opening another branch → 403');
      const bo = await call('GET', `/api/v12147/partner/self?branch=${encodeURIComponent(BO)}`, CMD);
      ok(bo.status === 403, '165.5s Brand-Owned branch is never served as a partner view');
      const staff = await call('GET', `/api/v12147/partner/self?branch=${encodeURIComponent(P15)}`, BOSTAFF);
      ok(staff.status === 403, '165.5t ordinary Brand-Owned staff cannot open partner views');
      const anon = await call('GET', '/api/v12147/partner/self', '');
      ok(anon.status === 401, '165.5u anonymous → 401');
      for (const [who, label] of [[PART15, 'Partner'], [BOSTAFF, 'Brand-Owned staff'], [FRAN, 'Franchise team'], [RAK, 'HR']]) {
        const h = await call('GET', '/api/v12147/partners/health', who);
        ok(h.status === 403, `165.5v Partner 360° health → 403 for ${label}`);
      }
      const hc = await call('GET', '/api/v12147/partners/health', CMD);
      ok(hc.status === 200 && hc.partners[0].band === 'RED' && hc.partners[0].branch === P75 && hc.partners[0].escalate48h, '165.5w Health list: slipping (RED) partners first + 48-h escalation flag');
      const hp = await call('GET', '/api/v12147/partners/health', PRI);
      ok(hp.status === 200, '165.5x Priyanka (Partner Support) sees the health list');
      const x = await call('GET', `/api/v12147/partners/${encodeURIComponent(P15)}/360x`, GIR);
      ok(x.status === 200 && x.fraudWatch && x.fraudWatch.band === 'RED' && x.claimedVsActuals.flagged >= 1 && x.tickets48h.length === 1 && /Girish \/ CMD/.test(x.escalationBadge), '165.5y Girish 360°: Fraud & Leakage Watch + claimed-vs-actuals + 48-h escalation');
      const xm = await call('GET', `/api/v12147/partners/${encodeURIComponent(P15)}/360x`, SUB);
      ok(xm.status === 200 && xm.fraudWatch, '165.5z Admin (Monika) sees the radar card');
      const xp = await call('GET', `/api/v12147/partners/${encodeURIComponent(P15)}/360x`, PART15);
      ok(xp.status === 403, '165.5za Partner → 360° 403');
      const fr1 = await call('GET', `/api/v12147/partners/${encodeURIComponent(P15)}/fraud-radar`, PART15);
      const fr2 = await call('GET', `/api/v12147/partners/${encodeURIComponent(P15)}/fraud-radar`, PRI);
      ok(fr1.status === 403 && fr1.code === 'FRAUD_RADAR_403_V12147' && fr2.status === 200 && fr2.events.length === 1, '165.5zb Fraud radar: Partner 403, Priyanka 200 with drill-down events');
      const al = await call('GET', '/api/v12147/partner-fee-lock/alerts', PART15);
      const al2 = await call('GET', '/api/v12147/partner-fee-lock/alerts', CMD);
      ok(al.status === 403 && al2.status === 200 && al2.tier === 3, '165.5zc royalty-impact alerts: Partner 403, CMD 200');
      const asPartner = await call('GET', '/api/v12147/partners/health', CMD, null, { 'x-samyak-user': PART15 });
      ok(asPartner.status === 403, '165.5zd CMD viewing-as a Partner gets the Partner\'s 403 (no view-as leakage)');
      const cd = await call('POST', `/api/v12147/partners/${encodeURIComponent(P15)}/claimed-diff`, PRI, { totalLeads: 100, admissions: 12 });
      ok(cd.status === 200 && cd.rows.find(r => r.field === 'totalLeads').flag && !cd.rows.find(r => r.field === 'admissions').flag, '165.5ze live claimed-diff during a meeting');
      const dc = await call('POST', '/api/v12147/partner/discount-check', PART15, { branch: P15, course: 'RS-CIT', agreedFeeRs: 3000, ack: true, formType: 'NEW_ADMISSION' });
      ok(dc.status === 200 && dc.listedFeeRs === 4500 && dc.discountPct === 33.3 && dc.severity === 'HIGH' && dc.acknowledged && st.acks.length === 1, '165.5zf Pre-submit warning: Listed ₹4,500 vs Agreed ₹3,000 = 33.3% (non-metro) + acknowledgement stored');
      const dc2 = await call('POST', '/api/v12147/partner/discount-check', PART15, { branch: P75, course: 'RS-CIT', agreedFeeRs: 3000 });
      ok(dc2.status === 403, '165.5zg discount check for another branch → 403');
      const me = await call('GET', '/api/v12147/me', PART15);
      const me75 = await call('GET', '/api/v12147/me', PART75);
      ok(me.canSelfView && me.canHiring && !me.canSupport && !me.canRadar && !me.canUnlockRetention && me75.canSelfView && !me75.canHiring, '165.5zh capabilities: 15% partner self-view + hiring; 7.5% partner self-view only; no support / radar');
    });
  }

  // =====================================================================
  // 165.6 Retention gate + eligibility + unlock RBAC
  // =====================================================================
  {
    const G = eng.evaluateRetentionGateV12147;
    const n = Date.now();
    ok(G([], n).level === 'NORMAL', '165.6a first request → 🟢 NORMAL');
    ok(G([{ raised_at: new Date(n - 300 * DAY), status: 'Hired', joined_at: new Date(n - 290 * DAY) }], n).level === 'NORMAL', '165.6b previous hire stayed > 180 days → NORMAL');
    ok(G([{ raised_at: new Date(n - 40 * DAY), status: 'Open' }], n).level === 'WARNING', '165.6c 2nd request in 6 months → 🟡 WARNING');
    ok(G([{ raised_at: new Date(n - 250 * DAY), status: 'Hired', joined_at: '2026-04-01', exited_at: '2026-05-20' }], n).level === 'WARNING', '165.6d previous hire left within 90 days → WARNING');
    ok(G([{ raised_at: new Date(n - 40 * DAY), status: 'Open' }, { raised_at: new Date(n - 200 * DAY), status: 'Closed' }], n).level === 'FROZEN_PENDING_CMD', '165.6e 3rd request in 12 months → 🔴 FROZEN_PENDING_CMD');
    ok(G([{ raised_at: new Date(n - 500 * DAY), status: 'Hired', joined_at: '2025-01-01', exited_at: '2025-02-01' }, { raised_at: new Date(n - 600 * DAY), status: 'Hired', joined_at: '2024-10-01', exited_at: '2024-11-10' }], n).level === 'FROZEN_PENDING_CMD', '165.6f chronic exits < 60 days → FROZEN');
    ok(G([{ raised_at: new Date(n - 40 * DAY), status: 'Wrong form' }, { raised_at: new Date(n - 50 * DAY), status: 'Duplicate' }], n).level === 'NORMAL', '165.6g Wrong form / Duplicate never count');
    const risk = eng.branchRetentionRiskV12147([{ role_title: 'Counsellor', raised_at: new Date(n - 10 * DAY), status: 'Open' }, { role_title: 'Counsellor', raised_at: new Date(n - 100 * DAY), status: 'Closed' }, { role_title: 'Counsellor', raised_at: new Date(n - 300 * DAY), status: 'Closed' }], n);
    ok(risk.band === 'RED' && /COUNSELOR: 3 requests/.test(risk.reasons[0]), '165.6h Branch Retention Risk badge RED for 3 requests in 12 months');

    const st = baseState();
    const rkC = eng.roleKeyV12147('Counsellor');
    st.priors[`${P15.toLowerCase()}|${rkC}`] = [{ ticket_id: 'HT-A', raised_at: new Date(n - 30 * DAY), status: 'Hired', hired_candidate_name: 'Ravi', joined_at: '2026-11-20', exited_at: '2026-12-05', tenure_days: 15, exit_reason: 'Better offer' }];
    const rkT = eng.roleKeyV12147('Telecaller');
    st.priors[`${P15.toLowerCase()}|${rkT}`] = [{ ticket_id: 'HT-B', raised_at: new Date(n - 20 * DAY), status: 'Open' }, { ticket_id: 'HT-C', raised_at: new Date(n - 120 * DAY), status: 'Closed' }];
    st.tickets['HT-FZ'] = { ticket_id: 'HT-FZ', branch_name: P15, role_title: 'Telecaller', role_family: 'TELECALLER', role_key: rkT, city: 'Bhilwara', state_code: 'RJ', status: 'Open', raised_at: new Date(n - 2 * DAY), retention_gate_level: 'FROZEN_PENDING_CMD', retention_reason: 'This is request #3', offer_status: '' };
    st.tickets['HT-OK'] = { ticket_id: 'HT-OK', branch_name: P15, role_title: 'AutoCAD Trainer', role_family: 'FACULTY', role_key: 'FACULTY:autocad', city: 'Bhilwara', state_code: 'RJ', status: 'Open', raised_at: new Date(n - 9 * DAY), retention_gate_level: 'NORMAL', offer_status: '' };
    await withApp(st, async (call) => {
      for (const [who, label] of [[PART75, '7.5% partner'], [PARTHOLD, 'Hold partner'], [PARTCLOSED, 'Closed partner']]) {
        const r = await call('POST', '/api/v12147/hiring/tickets', who, { roleTitle: 'AutoCAD Trainer' });
        ok(r.status === 403 && /Active 15% partners only/.test(r.error), `165.6i ${label} cannot raise hiring tickets (403)`);
        const l = await call('GET', '/api/v12147/hiring/tickets', who);
        ok(l.status === 403, `165.6j ${label} cannot see hiring tickets (403)`);
      }
      const fr = await call('GET', '/api/v12147/hiring/tickets', FRAN);
      ok(fr.status === 403, '165.6k Franchise team → hiring 403');
      const w0 = await call('POST', '/api/v12147/hiring/tickets', PART15, { branch: P15, roleTitle: 'Counsellor' });
      ok(w0.status === 400 && w0.code === 'PREVIOUS_EXIT_REASON_REQUIRED_V12147' && w0.gate.level === 'WARNING', '165.6l WARNING without "Why did the previous person leave?" → 400');
      const w1 = await call('POST', '/api/v12147/hiring/tickets', PART15, { branch: P15, roleTitle: 'Counsellor', previousExitReason: 'Left for a higher salary elsewhere' });
      ok(w1.status === 201 && w1.gate.level === 'WARNING' && st.tasks.some(t => t[4] === 'HR') && st.psTasks.length === 2, '165.6m WARNING with reason → 201 + HR Head task + Partner Support (Priyanka / Girish) tasks');
      ok(st.inserted[0][10] === 'WARNING' && /higher salary/.test(st.inserted[0][14]) && st.retEvents.some(e => e[3] === 'WARNING_EXPLAINED'), '165.6n reason stored on the ticket + insert-only retention event');
      st.tasks.length = 0;
      const fz = await call('POST', '/api/v12147/hiring/tickets', PART15, { branch: P15, roleTitle: 'Telecaller' });
      ok(fz.status === 201 && fz.frozen && st.inserted[1][10] === 'FROZEN_PENDING_CMD' && st.tasks.some(t => t[4] === 'CMD' && t[3] === 'URGENT'), '165.6o 3rd request in 12 m → created FROZEN_PENDING_CMD + URGENT CMD task');
      const nb = await call('POST', '/api/v12147/hiring/tickets', BOSTAFF, { branch: BO, roleTitle: 'AutoCAD Trainer' });
      ok(nb.status === 201 && nb.gate.level === 'NORMAL', '165.6p Brand-Owned staff raises a NORMAL ticket for their own branch');
      const nbo = await call('POST', '/api/v12147/hiring/tickets', BOSTAFF, { branch: P15, roleTitle: 'AutoCAD Trainer' });
      ok(nbo.status === 403, '165.6q Brand-Owned staff cannot raise for another branch');
      const hr = await call('POST', '/api/v12147/hiring/tickets', HR2, { branch: PJV, roleTitle: 'Faculty Python' });
      ok(hr.status === 201, '165.6r HR raises for any branch (JV eligible)');
      for (const [who, label] of [[PART15, 'Partner'], [GIR, 'Girish'], [PRI, 'Priyanka'], [SUB, 'Monika (Sub-Admin)'], [HR2, 'HR staff (not HR Head)'], [BOSTAFF, 'Brand-Owned staff']]) {
        const u = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/retention-decision', who, { decision: 'UNLOCK', note: 'Approved after review' });
        ok(u.status === 403 && u.code === 'RETENTION_UNLOCK_403_V12147', `165.6s ${label} cannot unlock a frozen ticket (403)`);
      }
      const va = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/retention-decision', CMD, { decision: 'UNLOCK', note: 'Approved after review' }, { 'x-samyak-user': RAK });
      ok(va.status === 403, '165.6t CMD viewing-as the HR Head cannot unlock (real identity only)');
      const shortN = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/retention-decision', RAK, { decision: 'UNLOCK', note: 'ok' });
      ok(shortN.status === 400 && shortN.code === 'UNLOCK_NOTE_REQUIRED_V12147', '165.6u unlock without a ≥ 5-char note → 400');
      const badD = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/retention-decision', RAK, { decision: 'MAYBE', note: 'Approved after review' });
      ok(badD.status === 400, '165.6v unknown decision → 400');
      const nf = await call('POST', '/api/v12147/hiring/tickets/HT-OK/retention-decision', CMD, { decision: 'UNLOCK', note: 'Approved after review' });
      ok(nf.status === 409, '165.6w unlocking a ticket that is not frozen → 409');
      const okR = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/retention-decision', RAK, { decision: 'UNLOCK', note: 'Exit reasons reviewed; approved' });
      ok(okR.status === 200 && okR.decision === 'UNLOCKED' && st.decided[1] === 'UNLOCKED' && st.decided[2] === RAK, '165.6x HR Head unlocks with note (decision + actor recorded)');
      const okC = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/retention-decision', CMD, { decision: 'REJECT', note: 'Fix retention first' });
      ok(okC.status === 200 && okC.decision === 'REJECTED', '165.6y CMD can Reject / Hold');
      const post = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/channel-posts', HR2, { channelId: 'PI-APNA' });
      ok(post.status === 403 && post.code === 'RETENTION_FREEZE_V12147', '165.6z posting on a FROZEN ticket → 403');
      const callA = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/activity', HR2, { activity: 'CALL' });
      const noteA = await call('POST', '/api/v12147/hiring/tickets/HT-FZ/activity', HR2, { activity: 'NOTE', note: 'waiting' });
      ok(callA.status === 403 && noteA.status === 200, '165.6za outreach blocked while frozen; notes allowed');
      const det = await call('GET', '/api/v12147/hiring/tickets/HT-FZ', HR2);
      ok(det.status === 200 && det.sourcingKit.locked && det.trafficLight === 'RED' && det.whatToDoNow[0].key === 'WAIT_UNLOCK', '165.6zb frozen ticket: Sourcing Kit locked, 🔴 alarm, "wait for unlock"');
      const pv = await call('GET', `/api/v12147/hiring/gate-preview?branch=${encodeURIComponent(P15)}&role=Counsellor`, PART15);
      ok(pv.status === 200 && pv.gate.level === 'WARNING' && pv.history[0].personHired === 'Ravi' && pv.history[0].tenureDays === 15 && pv.history[0].exitDate === '2026-12-05', '165.6zc Prior Vacancy History preview: date / status / hired / joining / exit / tenure');
      const pv2 = await call('GET', `/api/v12147/hiring/gate-preview?branch=${encodeURIComponent(P75)}&role=Counsellor`, PART15);
      ok(pv2.status === 403, '165.6zd no cross-branch history for partners');
      const ho1 = await call('POST', '/api/v12147/hiring/tickets/HT-OK/hire-outcome', PART15, { joinedAt: '2026-12-01' });
      const ho2 = await call('POST', '/api/v12147/hiring/tickets/HT-OK/hire-outcome', RAK, { exitedAt: '2026-12-10' });
      const ho3 = await call('POST', '/api/v12147/hiring/tickets/HT-OK/hire-outcome', RAK, { hiredCandidateName: 'Neha Jain', joinedAt: '2026-12-01', exitedAt: '2026-12-10', exitReason: 'Relocated' });
      ok(ho1.status === 403 && ho2.status === 400 && ho3.status === 200 && st.outcome[2] === '2026-12-01', '165.6ze hire outcome: HR only; exit needs a join date + reason');
      const rr = await call('GET', '/api/v12147/hiring/retention-risk', PART15);
      const rr2 = await call('GET', '/api/v12147/hiring/retention-risk', PRI);
      ok(rr.status === 403 && rr2.status === 200, '165.6zf Branch Retention Risk: Partner 403, Partner Support 200');
    });
  }

  // =====================================================================
  // 165.7 Copilot
  // =====================================================================
  {
    const n = Date.now();
    const T = (o) => Object.assign({ ticket_id: 'T', branch_name: P15, role_title: 'AutoCAD Trainer', role_family: 'FACULTY', status: 'Open', raised_at: new Date(n - 2 * 3600000), retention_gate_level: 'NORMAL', offer_status: '' }, o);
    ok(eng.trafficLightV12147(T({}), [], 2, n).light === 'GREEN', '165.7a new ticket with 2 channels → 🟢 On Track');
    ok(eng.trafficLightV12147(T({}), [], 1, n).light === 'YELLOW', '165.7b < 2 channels posted → 🟡 Slow');
    ok(/0 calls in the last 24 h/.test(eng.trafficLightV12147(T({ raised_at: new Date(n - 30 * 3600000) }), [], 3, n).reasons.join()), '165.7c 0 calls in 24 h → 🟡');
    ok(/0 interviews in the last 72 h/.test(eng.trafficLightV12147(T({ raised_at: new Date(n - 4 * DAY) }), [{ activity: 'CALL', created_at: new Date(n - 3600000) }], 3, n).reasons.join()), '165.7d 0 interviews in 72 h → 🟡');
    ok(eng.trafficLightV12147(T({ raised_at: new Date(n - 8 * DAY) }), [], 3, n).light === 'RED', '165.7e > 7 days open → 🔴 Alarm');
    const ns = [1, 2, 3].map(() => ({ activity: 'INTERVIEW_SCHEDULED', created_at: new Date(n - DAY) })).concat([1, 2].map(() => ({ activity: 'NO_SHOW', created_at: new Date(n - DAY) })));
    ok(/No-show 67%/.test(eng.trafficLightV12147(T({}), ns, 3, n).reasons[0]), '165.7f no-show > 40% → 🔴');
    ok(eng.trafficLightV12147(T({ offer_status: 'AT_RISK' }), [], 3, n).light === 'RED' && eng.trafficLightV12147(T({ offer_status: 'OFFERED', joining_date_planned: new Date(n + DAY) }), [], 3, n).light === 'RED', '165.7g offer / joining risk → 🔴');
    ok(eng.trafficLightV12147(T({ status: 'Hired', closed_at: new Date() }), [], 0, n).light === 'CLOSED', '165.7h closed tickets leave the alarm board');
    ok(eng.whatToDoNowV12147(T({}), { reasons: ['0 interviews in the last 72 h'] }, 0, 4).length === 3, '165.7i "What to Do Right Now": top 3 actions');
    for (const f of ['COUNSELOR', 'FACULTY', 'TELECALLER', 'CENTER_MANAGER', 'ADMIN']) ok(eng.screeningCardV12147(f).questions.length === 5, `165.7j 5-question screening card for ${f}`);
    const wa = eng.waTemplatesV12147(T({}));
    ok(wa.length === 4 && ['INTERVIEW_SCHEDULED', 'DAY_BEFORE', 'TWO_HOURS', 'DAY_BEFORE_JOINING'].every(k => wa.some(w => w.key === k)) && /\{mapsLink\}/.test(wa.find(w => w.key === 'TWO_HOURS').text), '165.7k WhatsApp anti-no-show templates incl. 2-hours-before Maps pin');
    const kit = eng.postingKitV12147(T({ city: 'Bhilwara' }));
    const words = kit.newspaperClassified.split(/\s+/).length;
    ok(kit.whatsappEnglish && /chahiye/.test(kit.whatsappHinglish) && /Responsibilities/.test(kit.linkedinJd) && words >= 25 && words <= 35, `165.7l posting kit: WA English + Hinglish + LinkedIn JD + newspaper classified (${words} words)`);
    const xr = eng.xrayLinksV12147('AutoCAD Trainer', 'Kota');
    ok(xr.length === 4 && xr.every(x => x.url.startsWith('https://www.google.com/search?q=')) && decodeURIComponent(xr[0].url).includes('site:linkedin.com/in "AutoCAD Trainer" "Kota"'), '165.7m Google X-Ray Boolean links (role + city)');
    ok(eng.regionForStateV12147('RJ', 'Jaipur').includes('JAIPUR') && eng.regionForStateV12147('GJ', 'Surat').includes('GUJARAT') && eng.regionForStateV12147('HR', 'Gurugram').includes('NCR') && eng.regionForStateV12147('MP', 'Indore').join() === 'PAN_INDIA', '165.7n city → sourcing regions');
    const csv = 'Candidate Name,Mobile Number,Email,Current Location,Job Title,Key Skills,Expected CTC,Current Salary\n"Jain, Neha",+91 98765 43210,neha@x.in,Kota,AutoCAD Trainer,AutoCAD,4 LPA,20000\nDup Phone,9876543210,,Kota,Trainer,,,\nNo Contact,,,,,,,\nRavi,9000000001,,Jaipur,Counsellor,,,\nAmit,08123456789,amit@x.in,Ajmer,Telecaller,,,';
    const norm = eng.normalizeCandidateRowsV12147(eng.parseCsvV12147(csv));
    ok(norm.items.length === 3 && norm.invalid === 1 && norm.items[0].full_name === 'Jain, Neha' && norm.items[0].phone_10 === '9876543210' && norm.items[2].phone_10 === '8123456789', '165.7o CSV importer: quoted fields, +91 / 0 prefixes, in-file dedupe, invalid rows counted');
    ok(!Object.keys(norm.mapped).some(k => /ctc|salary/i.test(k)) && !JSON.stringify(norm.items).includes('LPA') && !JSON.stringify(norm.items).includes('20000'), '165.7p salary / CTC columns are never imported');
    const m1 = eng.matchScoreV12147({ role_tags: 'AutoCAD Trainer', skills: 'AutoCAD', city: 'Bhilwara', status: 'Ready_Bench' }, T({ city: 'Bhilwara' }));
    const m2 = eng.matchScoreV12147({ role_tags: 'Telecaller', city: 'Chennai', status: 'Denied' }, T({ city: 'Bhilwara' }));
    ok(m1.score >= 90 && m2.score === 0, '165.7q match score: skill + family + city + availability');
    const st = baseState();
    st.tickets['HT-OK'] = { ticket_id: 'HT-OK', branch_name: P15, role_title: 'AutoCAD Trainer', role_family: 'FACULTY', role_key: 'FACULTY:autocad', city: 'Bhilwara', state_code: 'RJ', status: 'Open', raised_at: new Date(n - DAY), retention_gate_level: 'NORMAL', offer_status: '' };
    await withApp(st, async (call) => {
      const p = await call('GET', '/api/v12147/hiring/tickets/HT-OK', PART15);
      const top = p.sourcingKit.step1PoolMatches[0];
      ok(p.status === 200 && top.name === 'Neha Jain' && top.phone === '98xxxxxx10' && top.lastContactedBy === '' && p.sourcingKit.step1PoolMatches.length === 1, '165.7r Step 1 pool match for a partner: masked phone, no recruiter e-mail, poor matches dropped');
      const h = await call('GET', '/api/v12147/hiring/tickets/HT-OK', RAK);
      ok(h.sourcingKit.step1PoolMatches[0].phone === '9876543210' && /wa\.me\/919876543210/.test(h.sourcingKit.step1PoolMatches[0].whatsappUrl) && /Namaste Neha/.test(decodeURIComponent(h.sourcingKit.step1PoolMatches[0].whatsappUrl)), '165.7s HR sees the full phone + 1-click call / Hinglish WhatsApp outreach');
      const chans = h.sourcingKit.step2Channels;
      ok(chans.length === 2 && chans.some(c => c.channelId === 'RJ-FB-GROUPS' && /AutoCAD%20Trainer%20Bhilwara/.test(c.url)) && !chans.some(c => c.region === 'GUJARAT'), '165.7t Step 2 directory filtered to Rajasthan + Pan-India with role / city filled');
      ok(h.sourcingKit.step3XRay.length === 4 && h.sourcingKit.step3ImportSources.includes('NAUKRI') && h.screeningCard.family === 'FACULTY' && h.whatsappTemplates.length === 4, '165.7u Step 3 X-Ray + import sources; screening + WhatsApp on the ticket');
      const ps = await call('POST', '/api/v12147/hiring/tickets/HT-OK/channel-posts', PART15, { channelId: 'PI-APNA' });
      ok(ps.status === 200 && st.posts[0][1] === 'PI-APNA', '165.7v ✓ Mark Posted toggle (eligible partner, own branch)');
      const ac = await call('POST', '/api/v12147/hiring/tickets/HT-OK/activity', PART15, { activity: 'CALL', candidateId: 'HCP-1' });
      ok(ac.status === 200 && st.activity[0][1] === 'CALL', '165.7w activity logged (feeds the traffic light)');
      const ab = await call('POST', '/api/v12147/hiring/tickets/HT-OK/activity', PART15, { activity: 'HACK' });
      ok(ab.status === 400, '165.7x unknown activity → 400');
      const imP = await call('POST', '/api/v12147/hiring/candidates/import', PART15, { source: 'APNA', csvText: csv });
      ok(imP.status === 403, '165.7y candidate import: Partner 403');
      const im = await call('POST', '/api/v12147/hiring/candidates/import', RAK, { source: 'NAUKRI', csvText: csv });
      ok(im.status === 200 && im.parsed === 3 && im.duplicates === 1 && im.inserted === 2 && st.poolInserts.length === 2 && st.poolInserts[0][8] === 'IMPORT_NAUKRI' && im.salaryColumnsIgnored, '165.7z HR import: dedupe vs pool by phone / email, source recorded');
      const bad = await call('POST', '/api/v12147/hiring/candidates/import', RAK, { csvText: 'foo,bar\n1,2' });
      ok(bad.status === 400 && bad.code === 'CSV_HEADERS_UNMAPPED_V12147', '165.7za unmappable CSV → 400');
      const list = await call('GET', '/api/v12147/hiring/tickets', RAK);
      ok(list.status === 200 && list.tickets.length === 1 && list.tickets[0].trafficLight && list.canUnlock === true, '165.7zb cockpit list with traffic lights; HR Head canUnlock');
      const listP = await call('GET', '/api/v12147/hiring/tickets', PART15);
      ok(listP.status === 200 && listP.canUnlock === false && listP.scope === 'OWN', '165.7zc partner list scoped to own branch');
    });
  }

  // =====================================================================
  // 165.8 Legacy form guard + worker
  // =====================================================================
  {
    const st = baseState(); const n = Date.now();
    st.priors[`${P15.toLowerCase()}|COUNSELOR`] = [{ ticket_id: 'X', raised_at: new Date(n - 20 * DAY), status: 'Open' }];
    st.priors[`${P15.toLowerCase()}|TELECALLER`] = [{ ticket_id: 'Y', raised_at: new Date(n - 20 * DAY), status: 'Open' }, { ticket_id: 'Z', raised_at: new Date(n - 100 * DAY), status: 'Open' }];
    await withApp(st, async (call) => {
      const a = await call('POST', '/api/v735/forms/submit', PART75, { formType: 'REQUEST_TRAINER', payload: { branch: P75, course: 'AutoCAD' } });
      ok(a.status === 403, '165.8a legacy Request-Trainer form: 7.5% partner → 403');
      const b = await call('POST', '/api/v735/forms/submit', PART15, { formType: 'REQUEST_TRAINER', payload: { branch: P15, course: 'Telecaller' } });
      ok(b.status === 403 && b.code === 'RETENTION_FREEZE_V12147', '165.8b legacy form on a frozen branch + role → 403');
      const c = await call('POST', '/api/v735/forms/submit', PART15, { formType: 'REQUEST_TRAINER', payload: { branch: P15, course: 'Counsellor' } });
      ok(c.status === 400 && c.code === 'PREVIOUS_EXIT_REASON_REQUIRED_V12147', '165.8c legacy form WARNING without reason → 400');
      const d = await call('POST', '/api/v735/forms/submit', PART15, { formType: 'REQUEST_TRAINER', payload: { branch: P15, course: 'Counsellor', previousExitReason: 'Moved to another city' } });
      ok(d.status === 200 && d.passedThrough, '165.8d legacy form WARNING with reason passes');
      const e = await call('POST', '/api/v735/forms/submit', PART75, { formType: 'NEW_ADMISSION', payload: { branch: P75 } });
      ok(e.status === 200, '165.8e other forms untouched by the hiring guard');
    }, (app, pool) => app.use(eng.createLegacyHiringFormGuardV12147({ getPool: () => pool, samyakV700, namedPeople })));
    const ws = baseState(); const wp = makePool(ws);
    const out = await eng.runHiringSyncOnceV12147(wp);
    ok(out.synced === 2 && out.overlaid === 1 && out.tasks === 1 && ws.redTasks[0][4] === 'HT-OLD#OVERDUE' && /Overdue hiring/.test(ws.redTasks[0][1]), '165.8f worker: v9.70 sync + status overlay + one HR task per overdue ticket');
    const syncSql = wp.log.find(l => l.t === 'sync-overlay').sql;
    ok(/retention_gate_level <> 'FROZEN_PENDING_CMD'/.test(syncSql) && /NOT EXISTS \(SELECT 1 FROM portal_tasks/.test(wp.log.find(l => l.t === 'red-tickets').sql), '165.8g overlay never un-freezes; tasks idempotent');
    const SRC = read('server/samyak_v12147_partner_hiring_engine.js');
    ok(/SAMYAK_V12147_WORKER\) === '0'/.test(SRC) && /isLeader/.test(SRC) && /\.unref\(\)/.test(SRC), '165.8h worker is leader-only, kill-switchable, unref\'d');
  }

  // =====================================================================
  // 165.9 Safety + wiring
  // =====================================================================
  {
    const CMD_LIT = ['mmittal', '2000@'].join('');
    const files = ['server/samyak_v12147_partner_hiring_engine.js', 'server/samyak_v12147_partner_fee_lock.js', 'public/portal-cdn/v260/samyak-v12147-partner-hiring.js', 'migrations/v12147/001_partner_hiring_DRYRUN.sql', 'tests/test_v12147_gate165_partner_hiring_suite.js'];
    ok(files.every(f => !read(f).includes(CMD_LIT)), '165.9a no CMD e-mail literal in any v12.1.47 file');
    const IDX = read('server/index.js');
    ok(/require\('\.\/samyak_v12147_partner_fee_lock'\)/.test(IDX) && /require\('\.\/samyak_v12147_partner_hiring_engine'\)/.test(IDX), '165.9b index.js requires both v12.1.47 modules');
    const iPost = IDX.indexOf('createPostAuthIdentityLockMiddlewareV12138()');
    const iLock = IDX.indexOf('createPartnerFeeLockMiddlewareV12147(');
    const iGuard = IDX.indexOf('createLegacyHiringFormGuardV12147(');
    ok(iPost > 0 && iLock > iPost && iGuard > iLock && iLock - iPost < 400, '165.9c fee-lock + hiring guard mounted right after the post-auth identity lock');
    ok(/mountV12147PartnerHiringRoutes\(app, \{ getPool: \(\) => pool, samyakV700 \}\)/.test(IDX) && /startV12147BackgroundWorkers\(\{[\s\S]{0,200}isActiveRevisionWorkerLeaderV12136/.test(IDX), '165.9d routes mounted; worker locked to the active-revision leader');
    const HY = read('server/mumbai_v34_hybrid_engine.js');
    ok(/samyak-v12147-partner-hiring\.js\?v=12147&p=165/.test(HY), '165.9e client script tag ?v=12147&p=165');
    const CL = read('public/portal-cdn/v260/samyak-v12147-partner-hiring.js');
    ok(/\/api\/v12147\/me/.test(CL) && /confirmDiscount/.test(CL) && /PREVIOUS_EXIT_REASON_REQUIRED_V12147/.test(CL) && /create-qr-and-link/.test(CL) && /PARTNER_ROYALTY/.test(CL) && /royalty-proof/.test(CL), '165.9f client: capabilities, discount modal, legacy reason retry, Razorpay PARTNER_ROYALTY + Other-mode proof');
    ok(/data-period/.test(CL) && /Weekly/.test(CL) && /All-Time/.test(CL) && /s47Count/.test(CL), '165.9g client: Weekly / Monthly / All-Time toggle + live countdown');
    ok(/esc\(/.test(CL) && !/innerHTML\s*=\s*[^`'"]*\+\s*d\./.test(CL), '165.9h client escapes server text');
    const recRoute = execSync('git grep -n "disabledByCmd" -- server/*.js | wc -l', { cwd: ROOT }).toString().trim();
    ok(Number(recRoute) >= 1, '165.9i digital receipt pause (disabledByCmd) still present');
    const gasDiff = execSync('git diff --name-only HEAD -- ../gas | wc -l', { cwd: ROOT }).toString().trim();
    ok(gasDiff === '0', '165.9j no gas/ changes (GAS @352 frozen)');
    const ENG = read('server/samyak_v12147_partner_hiring_engine.js') + read('server/samyak_v12147_partner_fee_lock.js');
    ok(!/console\.(log|info)\(/.test(ENG) && !/process\.env\.(CF_ORIGIN_SECRET|RAZORPAY_KEY_SECRET)/.test(ENG), '165.9k no value logging; no secret env reads');
    ok(/SALARY_KEY_RE_V12147/.test(ENG) && eng.stripForPartnerV12147({ a: 1, fraudWatch: { x: 1 }, nested: [{ ctcRs: 5, ok: 2 }] }).nested[0].ctcRs === undefined, '165.9l partner strip removes radar + salary / CTC keys');
    ok(/\.slice\(0, 5000\)/.test(ENG) && /3 \* 1024 \* 1024/.test(ENG), '165.9m import capped (3 MB / 5,000 rows)');
  }

  console.log(`\nGATE 165 RESULT: ${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 165 CRASH', e && e.stack); process.exit(2); });
