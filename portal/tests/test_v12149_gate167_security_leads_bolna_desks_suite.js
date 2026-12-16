'use strict';
/**
 * GATE 167 — v12.1.49 P0 Security + Lost-Leads Hotfix + Bolna AI 4-Desk Engine + Option 1 Recorded Click-to-Call
 *  167.1 v990 placement admin: ?email= / spoofed headers never authenticate (401 / 403, zero PII)
 *  167.2 Post-auth lock: v53 lead webhook needs a server-to-server key; public jobsite POSTs + machine callbacks pass
 *  167.3 Canonical lead sink: jobsite career leads -> mumbai_leados_leads_v530 (no leads_crm); employer posts stay in placement table; rate limit
 *  167.4 Boot theme: DARK / EYECARE survive reload; 4.5 KB junk comment gone
 *  167.5 4 verified Bolna desks, config validation (Franchise number forbidden on student desks, cap <= 2000)
 *  167.6 Unified inbound lookup (<150 ms, flat variables, branch category, fail-closed auth)
 *  167.7 Webhook router: test ping 200, Desk 2/3 Brand-Owned firewall, Desk 3 PTP, Desk 4 support ticket P0/P1/P2
 *  167.8 Calling: Desk 2/3 firewall at API + SQL, window + admin override, daily cap, no Franchise caller on student desks
 *  167.9 Option 1 click-to-call adapter (not-configured toast, signed callback, recording attached)
 *  167.10 Safety + wiring
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const { execSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

process.env.CF_ORIGIN_SECRET = 'gate167-origin-key';
const desksEng = require('../server/samyak_v12149_bolna_desks_engine');
const postAuth = require('../server/samyak_v12138_post_auth_lock_middleware');
const v990 = require('../server/samyak_v990_jobs_placement_launchpad_engine');

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };
const E = (k) => `gate167-${k}@test.local`;
const CMD_EMAIL_RUNTIME = ['mmittal', '2000@', 'gmail.com'].join('');
const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
const NOON_IST = Date.parse(`${today}T06:30:00Z`);
const NIGHT_IST = Date.parse(`${today}T16:30:00Z`);

const BO1 = 'RJ - Jaipur - Gopalpura';
const P1 = 'RJ - Jaipur - Chomu';
const CL1 = 'MP - Bhopal - Old City';
const CMD = E('cmd'); const SUB = E('monika'); const BOSTAFF = E('bostaff'); const PART = E('partner'); const NOBODY = E('nobody'); const FRAN = E('fran');
const VIEWERS = {
  [CMD]: { email: CMD, isEffectiveCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'] },
  [SUB]: { email: SUB, isSubAdmin: true, canViewAllBranches: true, allowedBranches: [] },
  [BOSTAFF]: { email: BOSTAFF, allowedBranches: [BO1] },
  [PART]: { email: PART, isPartner: true, allowedBranches: [P1] },
  [NOBODY]: { email: NOBODY, allowedBranches: [] },
  [FRAN]: { email: FRAN, isFranchiseTeam: true, allowedBranches: [] }
};
const samyakV700 = { classifyViewerAccessV700: (email) => VIEWERS[String(email).toLowerCase()] || null };

function listen(app) {
  return new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
}
function caller(server) {
  const port = server.address().port;
  return (method, url, email, body, headers) => new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : '';
    const h = Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, email ? { 'x-test-email': email } : {}, headers || {});
    const t0 = Date.now();
    const req = http.request({ host: '127.0.0.1', port, method, path: url, headers: h }, (res) => {
      let raw = '';
      res.on('data', (c) => { raw += c; });
      res.on('end', () => { let json = null; try { json = JSON.parse(raw); } catch (_e) {} resolve({ status: res.statusCode, json, raw, ms: Date.now() - t0, headers: res.headers }); });
    });
    req.on('error', () => resolve({ status: 0, json: null, raw: '', ms: Date.now() - t0 }));
    if (data) req.write(data);
    req.end();
  });
}

// ---------------------------------------------------------------------------- fake PG for the desks engine
function makeState() {
  return {
    desksMissing: false,
    desks: {
      franchise: { desk_key: 'franchise', agent_id: desksEng.DESKS_V12149.franchise.agentId, caller_number: '+917965862944', transfer_target: '+917413889911', enabled: true, autopilot_enabled: false, daily_cap: 50, window_start_ist: '10:00', window_end_ist: '19:30', today_calls_count: 0 },
      student_lead: { desk_key: 'student_lead', agent_id: desksEng.DESKS_V12149.student_lead.agentId, caller_number: '', transfer_target: '', enabled: true, autopilot_enabled: false, daily_cap: 50, window_start_ist: '10:00', window_end_ist: '19:30', today_calls_count: 0 },
      student_alumni: { desk_key: 'student_alumni', agent_id: desksEng.DESKS_V12149.student_alumni.agentId, caller_number: '', transfer_target: '', enabled: true, autopilot_enabled: false, daily_cap: 50, window_start_ist: '10:00', window_end_ist: '19:30', today_calls_count: 0 },
      student_support: { desk_key: 'student_support', agent_id: desksEng.DESKS_V12149.student_support.agentId, caller_number: '', transfer_target: '', enabled: true, autopilot_enabled: false, daily_cap: 50, window_start_ist: '10:00', window_end_ist: '19:30', today_calls_count: 0 }
    },
    hubs: [{ branch_name: BO1 }],
    partners: [{ branch_code: 'RJ-CHOMU', branch_name: P1, current_status: 'Active 15%' }, { branch_code: 'MP-BPL-OLD', branch_name: CL1, current_status: 'Closed' }],
    leads: [
      { lead_id: 'LD-BO-1', student_name: 'Aarav BO', mobile_10: '9876500001', branch_canon: BO1, is_brand_owned: true, owner_email: BOSTAFF, primary_course: 'Tally Prime', city_or_pin: 'Jaipur' },
      { lead_id: 'LD-P-1', student_name: 'Bhavna Partner', mobile_10: '9876500002', branch_canon: P1, is_brand_owned: false, owner_email: '', primary_course: 'DCA', city_or_pin: 'Chomu' }
    ],
    admissions: [
      { enrollment_id: 'SCC-BO-77', student_name: 'Chetan BO', mobile: '9876500011', branch_code: BO1, course_name: 'ADCA', balance_due: 4500, balance_rs: 4500, cert_hold: false, cert_stage: 'PRINTING' },
      { enrollment_id: 'SCC-P-88', student_name: 'Divya Partner', mobile: '9876500012', branch_code: P1, course_name: 'DCA', balance_due: 0, balance_rs: 0, cert_hold: false, cert_stage: '' },
      { enrollment_id: 'SCC-CL-99', student_name: 'Esha Closed', mobile: '9876500013', branch_code: CL1, course_name: 'DTP', balance_due: 1000, balance_rs: 1000, cert_hold: true, cert_stage: '' }
    ],
    fran: [{ mobile_10: '9876500021', investor_name: 'Farhan Investor', city: 'Kota', stage: 'Proposal Shared', owner_name: 'Dev Rathore', notes_summary: 'Has 900 sq ft', last_summary: 'Wants ROI sheet' }],
    tickets: [{ ticket_id: 'TKT-2026-2001', title: 'Certificate delay', status: 'OPEN', reporter_phone: '9876500011', reporter_name: 'Chetan BO', branch: BO1, assigned_to_emails: [SUB] }],
    calls: new Map(), tasks: [], deptLogs: [], leadTags: [], dials: [], ticketRoles: [], deskSaves: [], legacyMirror: [], human: new Map(), batchQueries: [], hang: false
  };
}
function makePool(st) {
  const res = (rows, rowCount) => Promise.resolve({ rows, rowCount: rowCount == null ? rows.length : rowCount });
  return {
    query(sql, p = []) {
      const s = String(sql);
      if (st.hang && /q:v121(49|59)-in-/.test(s)) return new Promise(() => {});
      if (/q:v12149-desks\*/.test(s)) return st.desksMissing ? Promise.reject(new Error('relation "samyak_v12149_bolna_desks" does not exist')) : res(Object.values(st.desks).map((d) => Object.assign({}, d)));
      if (/q:v12149-hubs/.test(s)) return res(st.hubs);
      if (/q:v12149-partners/.test(s)) return res(st.partners);
      if (/q:v121(49|59)-in-fran/.test(s)) return res(st.fran.filter((f) => f.mobile_10 === p[0]));
      if (/q:v121(49|59)-in-adm/.test(s)) return res(st.admissions.filter((a) => a.mobile === p[0]));
      if (/q:v121(49|59)-in-lead/.test(s)) return res(st.leads.filter((l) => l.mobile_10 === p[0]));
      if (/q:v121(49|59)-in-tkt/.test(s)) return res(st.tickets.filter((t) => t.reporter_phone === p[0] && ['OPEN', 'IN_PROGRESS', 'REOPENED'].includes(t.status)));
      if (/q:v12149-call-upsert/.test(s)) { const prev = st.calls.get(p[0]) || { followup_ref: '' }; st.calls.set(p[0], Object.assign(prev, { call_id: p[0], mobile_10: p[1], status: p[4], desk: p[12], ai_tag: p[13], mood: p[14] })); return res([], 1); }
      if (/q:v12149-claim/.test(s)) { const c = st.calls.get(p[0]); if (c && c.followup_ref === '') { c.followup_ref = 'CLAIMED'; return res([{ call_id: p[0] }]); } return res([], 0); }
      if (/followup_ref = '' WHERE call_id = \$1 AND followup_ref = 'CLAIMED'/.test(s)) { const c = st.calls.get(p[0]); if (c) c.followup_ref = ''; return res([], 1); }
      if (/q:v12149-call-link/.test(s)) { const c = st.calls.get(p[0]); if (c) Object.assign(c, { linked_entity_type: p[1], linked_entity_id: p[2], followup_ref: p[3] }); return res([], 1); }
      if (/q:v12149-lead-find/.test(s)) return res(st.leads.filter((l) => (p[0] && l.lead_id === p[0]) || (p[1] && l.mobile_10 === p[1])).slice(0, 1));
      if (/q:v12149-lead-tag/.test(s)) { st.leadTags.push(p); return res([], 1); }
      if (/q:v12149-task\*/.test(s)) { if (st.tasks.some((t) => t.ref === p[9])) return res([], 0); st.tasks.push({ title: p[1], priority: p[3], assignee: p[4], role: p[5], ref: p[9] }); return res([], 1); }
      if (/q:v12149-adm-id/.test(s) || /q:v12149-sup-adm-id/.test(s)) return res(st.admissions.filter((a) => a.enrollment_id === p[0]));
      if (/q:v12149-adm-mob/.test(s) || /q:v12149-sup-adm-mob/.test(s)) return res(st.admissions.filter((a) => a.mobile === p[0]));
      if (/q:v12149-sup-lead/.test(s)) return res(st.leads.filter((l) => l.mobile_10 === p[0]));
      if (/q:v12149-deptlog/.test(s)) { st.deptLogs.push({ dept: p[1], eid: p[2], nv: p[5] }); return res([], 1); }
      if (/q:v12149-ticket-roles/.test(s)) { st.ticketRoles.push(p); return res([], 1); }
      if (/q:v12149-call-lead-row/.test(s)) return res(st.leads.filter((l) => l.lead_id === p[0]));
      if (/q:v12149-call-stu-row/.test(s)) return res(st.admissions.filter((a) => a.enrollment_id === p[0]).map((a) => Object.assign({ mobile_raw: a.mobile }, a)));
      if (/q:v12149-call-ticket-row/.test(s) || /FROM samyak_v1219_tickets WHERE ticket_id = \$1/.test(s)) return res(st.tickets.filter((t) => t.ticket_id === p[0]));
      if (/q:v12149-dial-log/.test(s)) { st.dials.push({ desk: p[12], mobile: p[2], caller: p[5], agent: p[6], status: p[8], entity: p[15] }); return res([], 1); }
      if (/q:v12149-batch-leads/.test(s)) { st.batchQueries.push({ kind: 'leads', sql: s, hubKeys: p[1] }); return res(st.leads.filter((l) => p[0].includes(l.lead_id) && l.is_brand_owned && p[1].includes(l.branch_canon.toLowerCase().replace(/[^a-z0-9]/g, ''))).map((l) => ({ id: l.lead_id, name: l.student_name, mob: l.mobile_10, branch: l.branch_canon }))); }
      if (/q:v12149-batch-students/.test(s)) { st.batchQueries.push({ kind: 'students', sql: s, hubKeys: p[1] }); return res(st.admissions.filter((a) => p[0].includes(a.enrollment_id) && p[1].includes(a.branch_code.toLowerCase().replace(/[^a-z0-9]/g, ''))).map((a) => ({ id: a.enrollment_id, name: a.student_name, mob: a.mobile, branch: a.branch_code }))); }
      if (/q:v12149-desk-save/.test(s)) { st.deskSaves.push(p); return res([], 1); }
      if (/q:v12149-legacy-mirror/.test(s)) { st.legacyMirror.push(p); return res([], 1); }
      if (/INSERT INTO samyak_v12149_human_calls/.test(s)) { st.human.set(p[0], { call_id: p[0], provider: p[1], ticket_id: p[2], status: 'REQUESTED', recording_url: '' }); return res([], 1); }
      if (/UPDATE samyak_v12149_human_calls SET status = \$2, provider_call_id/.test(s)) { const h = st.human.get(p[0]); if (h) h.status = p[1]; return res([], 1); }
      if (/UPDATE samyak_v12149_human_calls SET status = \$2, duration_sec/.test(s)) { const h = st.human.get(p[0]); if (!h) return res([], 0); Object.assign(h, { status: p[1], recording_url: p[3] || h.recording_url }); return res([{ ticket_id: h.ticket_id }]); }
      if (/FROM samyak_v12149_human_calls WHERE ticket_id = \$1/.test(s)) return res(Array.from(st.human.values()).filter((h) => h.ticket_id === p[0]).map((h) => Object.assign({ duration_sec: 0, agent_email: 'x', created_at: new Date().toISOString() }, h)));
      if (/SELECT branch_code AS branch FROM admissions WHERE enrollment_id = \$1/.test(s)) return res(st.admissions.filter((a) => a.enrollment_id === p[0]).map((a) => ({ branch: a.branch_code })));
      if (/SELECT branch_canon AS branch FROM mumbai_leados_leads_v530 WHERE lead_id = \$1/.test(s)) return res(st.leads.filter((l) => l.lead_id === p[0]).map((l) => ({ branch: l.branch_canon })));
      return res([], 0);
    }
  };
}

(async () => {
  // =====================================================================
  // 167.1 v990 placement admin — verified identity only
  // =====================================================================
  const leadCalls = [];
  const jobQueries = [];
  {
    const jobPool = { query: (sql, p) => { jobQueries.push(String(sql)); return Promise.resolve({ rows: [], rowCount: 0 }); } };
    const leadosFake = { createOrUpdateLeadWithTimelineV530: async (pool, lead, actor) => { leadCalls.push({ lead, actor }); return { ok: true, leadId: 'LD-CANON-1' }; } };
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e).toLowerCase(); next(); });
    v990.mountV990Routes(app, { getPool: () => jobPool, samyakV700, leadosV530: leadosFake });
    const srv = await listen(app);
    const call = caller(srv);
    const q = `/api/v990/jobs/admin/workspace?email=${encodeURIComponent(CMD_EMAIL_RUNTIME)}`;
    const anon = await call('GET', q, null);
    ok(anon.status === 401 && anon.json && anon.json.ok === false && !/recentApplications|recentCareerLeads|mobile/i.test(anon.raw), '167.1a anonymous GET workspace?email=<CMD> -> 401, zero PII in body');
    const spoof = await call('GET', q, null, null, { 'x-samyak-user-email': CMD_EMAIL_RUNTIME, 'x-samyak-user': CMD_EMAIL_RUNTIME, 'x-user-email': CMD_EMAIL_RUNTIME });
    ok(spoof.status === 401 && !/recentApplications/.test(spoof.raw), '167.1b spoofed x-samyak-user / x-user-email headers still 401');
    const non = await call('GET', q, NOBODY);
    ok(non.status === 403 && !/recentApplications/.test(non.raw), '167.1c verified non-admin -> 403 (no data)');
    const part = await call('GET', '/api/v990/jobs/admin/workspace', PART);
    ok(part.status === 403, '167.1d Partner login -> 403');
    const cmd = await call('GET', '/api/v990/jobs/admin/workspace', CMD);
    ok(cmd.status === 200 && cmd.json && cmd.json.ok === true && cmd.json.viewer && cmd.json.viewer.email === CMD && /no-store/.test(cmd.headers['cache-control'] || ''), '167.1e verified CMD session -> 200 (no-store)');
    const mod = await call('POST', '/api/v990/jobs/admin/moderate', null, { employerPostId: 'EMP-1', action: 'APPROVE', email: CMD_EMAIL_RUNTIME });
    ok(mod.status === 401, '167.1f anonymous POST admin/moderate with body.email=<CMD> -> 401');
    const a1 = v990.isPlacementAdminViewerV990({ query: { email: CMD_EMAIL_RUNTIME }, headers: { 'x-samyak-user-email': CMD_EMAIL_RUNTIME }, body: { email: CMD_EMAIL_RUNTIME } }, { samyakV700 });
    ok(a1.allowed === false && a1.authenticated === false, '167.1g isPlacementAdminViewerV990 ignores query / header / body e-mail');
    const QF = read('server/samyak_v990_quality_forensics_healing_and_ux_engine.js');
    const fn = (QF.match(/function resolveInternalAuditViewerV990[\s\S]*?\n}\n/) || [''])[0];
    const code = fn.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
    ok(fn.length > 50 && /const email = cleanStr\(req && req\.samyakVerifiedEmail\)/.test(code) && !/q\.email|b\.email|headers\[|resolveViewerFromReqV700/.test(code), '167.1h forensics viewer resolver reads the verified session e-mail only');

    // =====================================================================
    // 167.3 Canonical lead sink + employer routing + rate limit (same app)
    // =====================================================================
    const ip = { 'x-forwarded-for': '203.0.113.7' };
    const lead = await call('POST', '/api/v990/jobs/lead', null, { name: 'Gaurav Jobseeker', mobile: '9876500031', city: 'Jaipur', targetRole: 'Accountant', leadType: 'COURSE_SKILL_UPGRADE' }, ip);
    ok(lead.status === 200 && lead.json && lead.json.ok === true, '167.3a public jobsite career lead accepted (200)');
    ok(leadCalls.length === 1 && leadCalls[0].lead.department === 'COURSE_B2C' && leadCalls[0].lead.mobile === '9876500031' && /Samyak Jobsite/.test(leadCalls[0].lead.source), '167.3b career lead written through createOrUpdateLeadWithTimelineV530 (mumbai_leados_leads_v530, COURSE_B2C)');
    ok(!jobQueries.some((s) => /INSERT INTO leads_crm/i.test(s)), '167.3c no write to the stranded legacy leads_crm table');
    ok(lead.json && lead.json.counsellingHelpline === '9.105.106.105' && !/74138/.test(lead.raw), '167.3d student response uses the Retail helpline only (no Franchise number)');
    const before = leadCalls.length;
    const emp = await call('POST', '/api/v990/jobs/employer-post', null, { companyName: 'Acme Pvt Ltd', hrMobile: '9876500032', roleTitle: 'Accounts Executive' }, { 'x-forwarded-for': '203.0.113.8' });
    ok(emp.status === 200 && jobQueries.some((s) => /INSERT INTO samyak_jobsite_employer_posts_v990/.test(s)) && leadCalls.length === before, '167.3e employer hiring inquiry -> employer / placement table, never a student counselor lead');
    let lastStatus = 0;
    for (let i = 0; i < 9; i++) { const r = await call('POST', '/api/v990/jobs/lead', null, { name: 'Rate Test', mobile: '9876500033', city: 'Jaipur' }, { 'x-forwarded-for': '203.0.113.9' }); lastStatus = r.status; }
    ok(lastStatus === 429, '167.3f public /lead rate-limited per IP (9th call in 10 min -> 429)');
    const big = await call('POST', '/api/v990/jobs/employer-post', null, { companyName: 'X'.repeat(13000), hrMobile: '9876500034', roleTitle: 'Y' }, { 'x-forwarded-for': '203.0.113.10' });
    ok(big.status === 413, '167.3g oversized public body -> 413');
    srv.close();
  }

  // =====================================================================
  // 167.2 Post-auth lock: v53 webhook key + public jobsite + machine callbacks
  // =====================================================================
  {
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e).toLowerCase(); next(); });
    app.use(postAuth.createPostAuthIdentityLockMiddlewareV12138());
    app.all('*', (req, res) => res.json({ ok: true, passed: true, keyVerified: Boolean(req.samyakLeadWebhookKeyVerifiedV12149) }));
    const srv = await listen(app);
    const call = caller(srv);
    const forged = await call('POST', '/api/v53/leados/webhooks/website', null, { name: 'Forged', mobile: '9876500041' });
    ok(forged.status === 401, '167.2a forged v53 lead webhook without key -> 401');
    const wrong = await call('POST', '/api/v53/leados/webhooks/website', null, { name: 'X' }, { 'x-samyak-origin-key': 'wrong-key' });
    ok(wrong.status === 401, '167.2b wrong origin key -> 401');
    const good = await call('POST', '/api/v53/leados/webhooks/website', null, { name: 'Website Lead', mobile: '9876500042' }, { 'x-samyak-origin-key': 'gate167-origin-key' });
    ok(good.status === 200 && good.json.keyVerified === true, '167.2c valid server-to-server key (X-Samyak-Origin-Key) -> passes, flagged keyVerified');
    process.env.SAMYAK_V53_WEBHOOK_TOKEN = 'gate167-hook-token';
    const tok = await call('POST', '/api/v53/leados/webhooks/justdial?token=gate167-hook-token', null, { name: 'JD' });
    ok(tok.status === 200, '167.2d dedicated SAMYAK_V53_WEBHOOK_TOKEN also accepted');
    delete process.env.SAMYAK_V53_WEBHOOK_TOKEN;
    const v1 = await call('POST', '/api/v53/leados/webhooks/v1/import', null, {}, { 'x-samyak-origin-key': 'gate167-origin-key' });
    ok(v1.status === 401, '167.2e key bypass is limited to /webhooks/:provider (not /webhooks/v1/*)');
    const pub = await Promise.all(['apply', 'lead', 'employer-post', 'ai-match-and-cover'].map((x) => call('POST', `/api/v990/jobs/${x}`, null, {})));
    ok(pub.every((r) => r.status === 200), '167.2f public jobsite POSTs (apply / lead / employer-post / ai-match-and-cover) reach their validated handlers');
    const mach = await Promise.all(['/api/v12138/bolna/autopilot-tick', '/api/v12138/telephony/callback-webhook'].map((u) => call('POST', u, null, {})));
    ok(mach.every((r) => r.status === 200), '167.2g autopilot tick + click-to-call callback pass the lock (each verifies its own secret)');
    const other = await call('POST', '/api/v990/jobs/admin/moderate', null, {});
    const other2 = await call('POST', '/api/v12138/telephony/call-student', null, {});
    ok(other.status === 401 && other2.status === 401, '167.2h every other anonymous mutation still 401 (admin moderate, call-student)');
    srv.close();
  }

  // =====================================================================
  // 167.4 Boot theme + junk comment
  // =====================================================================
  {
    const HY = read('server/mumbai_v34_hybrid_engine.js');
    const boot = (HY.match(/<script id="smykThemeBootV712">([\s\S]*?)<\/script>/) || [])[1] || '';
    const runBoot = (pref) => {
      const store = new Map([['smyk_theme_pref', pref], ['smyk_cache_ver', 'v12135']]);
      const attrs = {};
      const ctx = { window: { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }, matchMedia: () => ({ matches: false }) },
        document: { documentElement: { setAttribute: (k, v) => { attrs[k] = v; }, style: {} } }, navigator: {}, Date };
      ctx.window.document = ctx.document;
      vm.runInNewContext(boot, ctx);
      return { theme: attrs['data-theme'], stored: store.get('smyk_theme_pref'), scheme: ctx.document.documentElement.style.colorScheme };
    };
    const dark = runBoot('DARK');
    const eye = runBoot('EYECARE');
    const light = runBoot('LIGHT');
    ok(boot.length > 100 && dark.theme === 'dark' && dark.stored === 'DARK' && dark.scheme === 'dark', '167.4a reload with saved DARK -> data-theme=dark, preference NOT overwritten');
    ok(eye.theme === 'eyecare' && eye.stored === 'EYECARE', '167.4b reload with saved EYECARE -> data-theme=eyecare, preference kept');
    ok(light.theme === 'light' && !/setItem\(\s*['"]smyk_theme_pref['"]\s*,\s*['"]LIGHT['"]/.test(boot), '167.4c LIGHT still default; boot never force-writes LIGHT');
    ok(!/Apple-Sonoma-Zero-Vanish-Architecture/.test(HY), '167.4d ~4.5 KB repeated junk HTML comment deleted');
    const V7 = read('public/portal-cdn/v260/samyak-v700-apple-os.js');
    ok(/if \(p === 'DARK'\) return 'dark';/.test(V7) && /if \(p === 'EYECARE'\) return 'eyecare';/.test(V7) && /EYECARE: '🌿/.test(V7), '167.4e client theme engine honours DARK / EYECARE (no hard-lock to light)');
    ok(/samyak-v700-apple-os\.js\?[^"]*t=121(49|[5-9]\d)/.test(HY), '167.4f v700 client cache-busted (t ≥ 12149)');
  }

  // =====================================================================
  // 167.5 Desks + config validation
  // =====================================================================
  {
    const D = desksEng.DESKS_V12149;
    ok(D.franchise.agentId === 'e0e8596b-45ea-4456-910c-a44252534161' && D.student_lead.agentId === '584e8aea-c204-40d0-8eec-6b74ae85d030' &&
      D.student_alumni.agentId === '135916e5-251c-4f6c-9a93-ef21958e6574' && D.student_support.agentId === '6562f182-4d19-40b6-8627-9576376bd22b', '167.5a all 4 verified Bolna agent IDs (Priya / Riya / Meera / Ananya)');
    ok(D.franchise.callerNumber === '+917965862944' && D.franchise.transferTarget === '+917413889911' && !D.student_lead.callerNumber && !D.student_alumni.callerNumber && !D.student_support.callerNumber, '167.5b Desk 1 caller +917965862944 -> Dev +917413889911; student desks caller configurable (blank)');
    const SQL = read('migrations/v12149/001_bolna_desks_core.sql');
    ok(['e0e8596b-45ea-4456-910c-a44252534161', '584e8aea-c204-40d0-8eec-6b74ae85d030', '135916e5-251c-4f6c-9a93-ef21958e6574', '6562f182-4d19-40b6-8627-9576376bd22b'].every((id) => SQL.includes(id)) && /daily_cap\s+INT NOT NULL DEFAULT 50 CHECK \(daily_cap BETWEEN 1 AND 2000\)/.test(SQL), '167.5c migration seeds the 4 agents; daily_cap default 50, CHECK <= 2000');
    ok(/bolna_desks_student_not_franchise_number/.test(SQL) && /'7965862944', '7413810777'/.test(SQL), '167.5d PG CHECK forbids the Franchise numbers on student desks');
    ok(desksEng.deskForAgentIdV12149(D.student_support.agentId.toUpperCase(), []) === 'student_support' && desksEng.deskForAgentIdV12149('nope', []) === '', '167.5e agent_id -> desk routing (case-insensitive)');
    const bad = desksEng.normalizeDeskPatchV12149('student_lead', { callerNumber: '+917965862944' }, {});
    const bad2 = desksEng.normalizeDeskPatchV12149('student_alumni', { callerNumber: '74138 10777' }, {});
    ok(!bad.ok && bad.code === 'FRANCHISE_NUMBER_FORBIDDEN_V12149' && !bad2.ok, '167.5f student desk cannot be given the Franchise caller (7965862944) or Franchise WA (74138.10777)');
    const capHi = desksEng.normalizeDeskPatchV12149('franchise', { dailyCap: 9000 }, {});
    const capDef = desksEng.normalizeDeskPatchV12149('student_lead', {}, {});
    const win = desksEng.normalizeDeskPatchV12149('student_lead', { windowStartIst: '19:30', windowEndIst: '10:00' }, {});
    ok(capHi.ok && capHi.value.dailyCap === 2000 && capDef.ok && capDef.value.dailyCap === 50 && capDef.value.windowStartIst === '10:00' && capDef.value.windowEndIst === '19:30' && !win.ok, '167.5g cap clamps to 2000, defaults 50 / 10:00-19:30, inverted window rejected');
  }

  // ---- desks app (shared for 167.6 - 167.9)
  const st = makeState();
  const pool = makePool(st);
  let clock = NOON_IST;
  const bolnaPayloads = [];
  const httpReqs = [];
  const ticketsCreated = [];
  const timeline = [];
  const env = { BOLNA_WEBHOOK_SECRET: 'gate167-bolna-secret', BOLNA_API_KEY: 'gate167-bolna-key' };
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e).toLowerCase(); next(); });
  const mounted = desksEng.mountSamyakV12149BolnaDeskRoutes(app, {
    getPool: () => pool, samyakV700, env, nowMs: () => clock, sleep: async () => {},
    franchiseAclImpl: (v) => ({ allowed: Boolean(v && (v.isFranchiseTeam || v.isEffectiveCmd)) }),
    bolnaPostImpl: async (url, key, payload) => { bolnaPayloads.push(payload); return { status: 200, json: { execution_id: `exec-${bolnaPayloads.length}` }, raw: '' }; },
    httpImpl: async (r) => { httpReqs.push(r); return { status: 200, json: { Call: { Sid: 'CA-1' } }, raw: '' }; },
    samyakV1219Helpdesk: { createTicketWithLinkedTaskV1219: async ({ input }) => { ticketsCreated.push(input); return { ticket: { ticketId: `TKT-2026-9${ticketsCreated.length}` } }; } },
    leadosV530: { appendLeadTimelineEventV530: async (p, ev) => { timeline.push(ev); return 'TL-1'; } }
  });
  // Stand-in for the v12.1.38 Priya handlers (registered after the desks engine, like index.js).
  const legacyHits = [];
  app.get('/api/v12138/bolna/config', (req, res) => res.json({ ok: true, config: { enabled: true } }));
  app.post('/api/v12138/bolna/call-lead', (req, res) => { legacyHits.push('call-lead'); res.json({ ok: true, legacy: true }); });
  app.post('/api/v12138/bolna/call-batch', (req, res) => { legacyHits.push(['call-batch', req.body.maxCount]); res.json({ ok: true, legacy: true }); });
  app.post('/api/v12138/bolna/webhook', (req, res) => { legacyHits.push('webhook'); res.json({ ok: true, legacy: true }); });
  app.post('/api/v12138/bolna/webhook/pre-transfer', (req, res) => { legacyHits.push('pre-transfer'); res.json({ ok: true, legacy: true }); });
  const srv = await listen(app);
  const call = caller(srv);
  const BEARER = { Authorization: 'Bearer gate167-bolna-secret' };
  const WHS = { 'x-bolna-webhook-secret': 'gate167-bolna-secret' };

  // =====================================================================
  // 167.6 Unified inbound lookup
  // =====================================================================
  {
    const no = await call('GET', '/api/v12138/bolna/webhook/inbound-lookup?contact_number=9876500011', null);
    const wrong = await call('GET', '/api/v12138/bolna/webhook/inbound-lookup?contact_number=9876500011', null, null, { Authorization: 'Bearer nope' });
    ok(no.status === 401 && wrong.status === 401, '167.6a inbound lookup fails closed without / with wrong BOLNA_WEBHOOK_SECRET (401)');
    // v12.1.59 (Gate 178): per-agent domain isolation supersedes the v12.1.49 shared 14-variable context.
    const ANA = desksEng.DESKS_V12149.student_support.agentId; const PRI = desksEng.DESKS_V12149.franchise.agentId;
    await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=9876500011&agent_id=${ANA}`, null, null, BEARER); // warm branch sets
    const stu = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=%2B91%2098765%2000011&agent_id=${ANA}`, null, null, BEARER);
    const KEYS = ['caller_type', 'student_name', 'enrolment_id', 'course_name', 'branch_name', 'branch_category', 'fee_status', 'certificate_status', 'open_ticket_summary'];
    ok(stu.status === 200 && KEYS.every((k) => typeof stu.json[k] === 'string') && Object.keys(stu.json).length === KEYS.length, '167.6b Ananya: 200 with exactly the 9 support string variables (+91 / spaces normalised)');
    ok(stu.json.student_name === 'Chetan BO' && stu.json.enrolment_id === 'SCC-BO-77' && stu.json.branch_category === 'BRAND_OWNED' && /4,500/.test(stu.json.fee_status) && stu.json.certificate_status === 'PRINTING' && /TKT-2026-2001/.test(stu.json.open_ticket_summary), '167.6c student context: name, enrolment, BRAND_OWNED, fee, certificate, open ticket');
    ok(stu.ms < 150, `167.6d inbound lookup answered in ${stu.ms} ms (< 150 ms)`);
    const part = await call('POST', '/api/v12138/bolna/webhook/inbound-lookup', null, { contact_number: '9876500012', agent_id: ANA }, BEARER);
    const closed = await call('POST', '/api/v12138/bolna/webhook/inbound-lookup', null, { from_number: '+919876500013', agent_id: ANA }, BEARER);
    ok(part.status === 200 && part.json.branch_category === 'PARTNER_BRANCH' && closed.json.branch_category === 'CLOSED_BRANCH', '167.6e POST variant + silent branch_category PARTNER_BRANCH / CLOSED_BRANCH');
    const fr = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=9876500021&agent_id=${PRI}`, null, null, BEARER);
    const frA = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=9876500021&agent_id=${ANA}`, null, null, BEARER);
    ok(fr.json.caller_type === 'FRANCHISE_LEAD' && fr.json.lead_name === 'Farhan Investor' && fr.json.stage === 'Proposal Shared' && fr.json.owner === 'Dev Rathore' && fr.json.lead_city === 'Kota' && !JSON.stringify(frA.json).includes('Farhan'), '167.6f Priya gets the franchise lead; Ananya never sees it');
    const unk = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=9000000000&agent_id=${ANA}`, null, null, BEARER);
    const noAgent = await call('GET', '/api/v12138/bolna/webhook/inbound-lookup?contact_number=9876500021', null, null, BEARER);
    ok(unk.json.branch_category === 'UNKNOWN' && unk.json.caller_type === 'UNKNOWN' && JSON.stringify(noAgent.json) === '{"caller_type":"UNKNOWN"}', '167.6g unknown caller -> UNKNOWN; missing agent_id -> { caller_type: UNKNOWN }');
    st.hang = true;
    const hung = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=9876500011&agent_id=${ANA}`, null, null, BEARER);
    st.hang = false;
    ok(hung.status === 200 && hung.json.caller_type === 'UNKNOWN' && hung.ms < 250, `167.6h DB hang -> 200 UNKNOWN within budget (${hung.ms} ms)`);
  }

  // =====================================================================
  // 167.7 Webhook router
  // =====================================================================
  {
    const ping = await call('POST', '/api/v12138/bolna/webhook', null, {});
    ok(ping.status === 200 && ping.json.testPing === true && ping.json.persisted === false, '167.7a Bolna "Send test" ping -> 200, nothing persisted');
    const fr = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-fr', agent_id: desksEng.DESKS_V12149.franchise.agentId, recipient_phone_number: '+919876500021' });
    ok(fr.status === 200 && fr.json.legacy === true && legacyHits.includes('webhook'), '167.7b Desk 1 (Priya) payload falls through to the proven v12.1.38 handler');
    const noSec = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-s0', agent_id: desksEng.DESKS_V12149.student_support.agentId, telephony_data: { call_type: 'inbound', from_number: '+919876500012' } });
    ok(noSec.status === 401, '167.7c Desk 2-4 payload without the webhook secret -> 401');
    // Desk 4 support ticket (partner caller, angry)
    const sup = await call('POST', '/api/v12138/bolna/webhook', null, {
      execution_id: 'ex-sup-1', agent_id: desksEng.DESKS_V12149.student_support.agentId, status: 'completed', conversation_duration: 74,
      telephony_data: { call_type: 'inbound', from_number: '+919876500012', recording_url: 'https://recordings.bolna.example/ex-sup-1.mp3' },
      summary: 'Fee receipt not received after payment', extracted_data: { mood: 'Angry - urgent', department: 'fees / receipt', issue: 'Paid 3000 on 10 Dec, no receipt' }
    }, WHS);
    const tk = ticketsCreated[0] || {};
    ok(sup.status === 200 && sup.json.result === 'TICKET_CREATED' && sup.json.linkedEntityType === 'TICKET' && sup.json.priority === 'P0', '167.7d Desk 4 (Ananya) -> canonical support ticket, linked to the call, P0');
    ok(tk.title === '[AI Support - Fees] Divya Partner' && tk.urgency === 'urgent_4h' && tk.category === 'other' && /Branch category \(internal\): PARTNER_BRANCH/.test(tk.description) && /Recording: https:\/\/recordings\.bolna\.example/.test(tk.description) && tk.reporterPhone === '9876500012', '167.7e ticket title / urgency / silent branch_category / recording URL / caller phone');
    ok(st.ticketRoles.length === 1 && st.ticketRoles[0][1].includes('ACCOUNTS'), '167.7f ticket routed by department (Fees -> ACCOUNTS / DUE_DESK roles)');
    const dup = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-sup-1', agent_id: desksEng.DESKS_V12149.student_support.agentId, status: 'completed', conversation_duration: 74, telephony_data: { call_type: 'inbound', from_number: '+919876500012' }, summary: 'x' }, WHS);
    ok(dup.json.result === 'ALREADY_PROCESSED' && ticketsCreated.length === 1, '167.7g Bolna retry of the same execution never creates a second ticket');
    ok(desksEng.supportPriorityV12149('upset').priority === 'P1' && desksEng.supportPriorityV12149('calm').priority === 'P2' && desksEng.supportPriorityV12149('').urgency === 'low_7d', '167.7h priority map ANGRY_URGENT->P0 / UPSET->P1 / CALM_INFO->P2');
    // Desk 2 firewall + HOT
    const p2 = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-riya-p', agent_id: desksEng.DESKS_V12149.student_lead.agentId, status: 'completed', conversation_duration: 40, recipient_phone_number: '+919876500002', summary: 'Interested', extracted_data: { call_tag: 'HOT visit booked' } }, WHS);
    ok(p2.json.result === 'SKIPPED_NOT_BRAND_OWNED' && p2.json.firewall === 'BLOCKED' && !timeline.length && !st.leadTags.length, '167.7i Desk 2 (Riya) result for a Partner lead is firewalled (no lead / timeline write)');
    const bo2 = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-riya-bo', agent_id: desksEng.DESKS_V12149.student_lead.agentId, status: 'completed', conversation_duration: 95, recipient_phone_number: '+919876500001', summary: 'Visit booked Saturday 11am', recording_url: 'https://rec.example/riya.mp3', extracted_data: { call_tag: 'HOT_VISIT_BOOKED', course_interest: 'Tally', visit_date: 'Sat 11am' } }, WHS);
    ok(bo2.json.result === 'LEAD_UPDATED' && timeline.length === 1 && timeline[0].actorName === 'AI Riya' && timeline[0].channel === 'VOICE_AI' && timeline[0].recordingUrl === 'https://rec.example/riya.mp3', '167.7j Brand-Owned lead: timeline as "AI Riya" (VOICE_AI -> last_talked_by trigger) with recording URL');
    ok(st.leadTags.length === 1 && st.leadTags[0][1] === 'HOT_VISIT_BOOKED' && st.tasks.some((t) => t.role === 'COUNSELOR' && t.priority === 'URGENT' && t.assignee === BOSTAFF), '167.7k AI tag saved + URGENT counselor task to the lead owner');
    const joined = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-riya-j', agent_id: desksEng.DESKS_V12149.student_lead.agentId, status: 'completed', conversation_duration: 20, recipient_phone_number: '+919876500001', summary: 'Joined elsewhere', extracted_data: { call_tag: 'already joined' } }, WHS);
    ok(joined.json.result === 'LEAD_UPDATED' && st.leadTags[1][1] === 'ALREADY_JOINED' && /Already joined/.test(st.leadTags[1][3]) && st.tasks.filter((t) => t.role === 'COUNSELOR').length === 1, '167.7l ALREADY_JOINED marked cleanly (sub-stage), no task');
    // Desk 3 PTP + firewall + support callback
    const ptpDate = new Date(Date.parse(`${today}T00:00:00Z`) + 5 * 86400000).toISOString().slice(0, 10);
    const ptp = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-meera-1', agent_id: desksEng.DESKS_V12149.student_alumni.agentId, status: 'completed', conversation_duration: 61, recipient_phone_number: '+919876500011', user_data: { enrollment_id: 'SCC-BO-77', purpose: 'FEE_REMINDER' }, summary: 'Will pay 4500', extracted_data: { call_tag: 'PTP_FEE_PROMISED', promised_payment_date: ptpDate.split('-').reverse().join('/') } }, WHS);
    ok(ptp.json.result === 'STUDENT_LOGGED' && ptp.json.ptpRecorded === true && st.deptLogs[0].dept === 'DUE' && st.deptLogs[0].nv.includes(`followUpDate=${ptpDate}`) && st.deptLogs[0].eid === 'SCC-BO-77', '167.7m Desk 3 (Meera) PTP recorded on the Student 360° (DUE log, followUpDate = promised date, DD/MM/YYYY accepted)');
    const mp = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-meera-p', agent_id: desksEng.DESKS_V12149.student_alumni.agentId, status: 'completed', conversation_duration: 30, recipient_phone_number: '+919876500012', summary: 'x', extracted_data: { call_tag: 'happy' } }, WHS);
    ok(mp.json.result === 'SKIPPED_NOT_BRAND_OWNED' && st.deptLogs.length === 1, '167.7n Desk 3 result for a Partner student is firewalled');
    const cb = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-meera-2', agent_id: desksEng.DESKS_V12149.student_alumni.agentId, status: 'completed', conversation_duration: 45, recipient_phone_number: '+919876500011', summary: 'Certificate not received', extracted_data: { call_tag: 'needs support callback', department: 'certificate' } }, WHS);
    ok(cb.json.ticketId && ticketsCreated.length === 2 && /\[AI Support - Certificate\] Chetan BO/.test(ticketsCreated[1].title), '167.7o NEEDS_SUPPORT_CALLBACK -> support ticket');
    const ns = await call('POST', '/api/v12138/bolna/webhook', null, { execution_id: 'ex-sup-ring', agent_id: desksEng.DESKS_V12149.student_support.agentId, status: 'ringing', telephony_data: { call_type: 'inbound', from_number: '+919876500011' } }, WHS);
    ok(ns.json.result === 'NOT_COMPLETED_YET' && ticketsCreated.length === 2, '167.7p in-progress status webhook logs only (no ticket)');
    ok(desksEng.franchiseTaskDecisionV12149({ temperature: 'HOT' }).priority === 'URGENT' && desksEng.franchiseTaskDecisionV12149({ outcome: 'CHECK_SPACE_AND_REVERT' }).create && desksEng.franchiseTaskDecisionV12149({ outcome: 'CALLBACK_NOW' }).create && !desksEng.franchiseTaskDecisionV12149({ temperature: 'COLD' }).create, '167.7q Desk 1 task rule: HOT / WARM / CALLBACK_NOW / CHECK_SPACE_AND_REVERT');
    const LEG = read('server/samyak_v12138_bolna_franchise_engine.js');
    ok(/kitSentBefore/.test(LEG) && /alreadySent: kitSentBefore/.test(LEG) && /kitSentRecentlySqlV12161/.test(LEG) && /wa_kit_status IN \('SENT', 'SENDING'\)/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'server', 'samyak_v12161_release_engine.js'), 'utf8')), '167.7r Franchise Kit (74138.10777) max once per lead / mobile (v12.1.61: per 7 days)');
    ok(/verified session identity ONLY/.test(LEG) && !/req\.query && req\.query\.email\)/.test(LEG), '167.7s legacy Bolna actor no longer trusts ?email= / x-samyak-user');
  }

  // =====================================================================
  // 167.8 Calling
  // =====================================================================
  {
    const p = await call('POST', '/api/v12138/bolna/call-lead', CMD, { desk: 'student_lead', leadId: 'LD-P-1' });
    ok(p.status === 403 && p.json.code === 'NOT_BRAND_OWNED_V12149', '167.8a Desk 2 rejects a Partner lead at the API (403 even for CMD)');
    const ps = await call('POST', '/api/v12138/bolna/call-lead', CMD, { desk: 'student_alumni', enrollmentId: 'SCC-CL-99' });
    ok(ps.status === 403 && ps.json.code === 'NOT_BRAND_OWNED_V12149', '167.8b Desk 3 rejects a closed / Partner-branch student');
    const dry = await call('POST', '/api/v12138/bolna/call-lead', BOSTAFF, { desk: 'student_lead', leadId: 'LD-BO-1', dryRun: true });
    ok(dry.status === 200 && dry.json.status === 'DRY_RUN_VALIDATED' && dry.json.firewall === 'PASSED', '167.8c Brand-Owned staff dry-run on own-branch lead passes the firewall');
    const partCall = await call('POST', '/api/v12138/bolna/call-lead', PART, { desk: 'student_lead', leadId: 'LD-BO-1' });
    ok(partCall.status === 403, '167.8d Partner login cannot trigger student-desk AI calls');
    const live = await call('POST', '/api/v12138/bolna/call-lead', BOSTAFF, { desk: 'student_lead', leadId: 'LD-BO-1' });
    const pl = bolnaPayloads[bolnaPayloads.length - 1] || {};
    ok(live.status === 200 && live.json.status === 'INITIATED' && pl.agent_id === desksEng.DESKS_V12149.student_lead.agentId && !pl.from_phone_number && pl.user_data.desk === 'student_lead', '167.8e live Riya dial uses agent 584e8aea… with NO Franchise caller number');
    ok(st.dials.length === 1 && st.dials[0].desk === 'student_lead' && st.dials[0].entity === 'LD-BO-1', '167.8f dial logged with desk + linked entity');
    clock = NIGHT_IST;
    const night = await call('POST', '/api/v12138/bolna/call-lead', BOSTAFF, { desk: 'student_lead', leadId: 'LD-BO-1' });
    const nonAdminOverride = await call('POST', '/api/v12138/bolna/call-lead', BOSTAFF, { desk: 'student_lead', leadId: 'LD-BO-1', override_hours: true });
    const adminOverride = await call('POST', '/api/v12138/bolna/call-lead', CMD, { desk: 'student_alumni', enrollmentId: 'SCC-BO-77', purpose: 'FEEDBACK', override_hours: true });
    ok(night.status === 409 && night.json.code === 'OUTSIDE_CALLING_WINDOW_V12149', '167.8g 22:00 IST -> 409 outside the 10:00-19:30 window');
    ok(nonAdminOverride.status === 403 && adminOverride.status === 200 && adminOverride.json.status === 'INITIATED' && bolnaPayloads[bolnaPayloads.length - 1].user_data.purpose === 'FEEDBACK', '167.8h override_hours only for Admins (single manual test, purpose passed to Meera)');
    const frNight = await call('POST', '/api/v12138/bolna/call-lead', FRAN, { leadId: 'FB2B-1' });
    ok(frNight.status === 409 && !legacyHits.includes('call-lead'), '167.8i Desk 1 single call also respects the window (before the legacy dialer)');
    clock = NOON_IST;
    const fr = await call('POST', '/api/v12138/bolna/call-lead', FRAN, { leadId: 'FB2B-1' });
    ok(fr.status === 200 && fr.json.legacy === true, '167.8j Desk 1 inside the window falls through to the v12.1.38 Priya dialer');
    st.desks.student_lead.today_calls_count = 50;
    const cap = await call('POST', '/api/v12138/bolna/call-lead', BOSTAFF, { desk: 'student_lead', leadId: 'LD-BO-1' });
    ok(cap.status === 429 && cap.json.code === 'DAILY_CAP_REACHED_V12149', '167.8k daily cap enforced (429)');
    st.desks.student_lead.today_calls_count = 0;
    st.desks.student_alumni.enabled = false;
    const paused = await call('POST', '/api/v12138/bolna/call-lead', CMD, { desk: 'student_alumni', enrollmentId: 'SCC-BO-77' });
    ok(paused.status === 409 && paused.json.code === 'DESK_PAUSED_V12149', '167.8l PAUSE kill-switch blocks the desk');
    st.desks.student_alumni.enabled = true;
    const nb = await call('POST', '/api/v12138/bolna/call-batch', BOSTAFF, { desk: 'student_lead', leadIds: ['LD-BO-1'] });
    ok(nb.status === 403, '167.8m student-desk bulk calling is Admin / CMD only');
    const batch = await call('POST', '/api/v12138/bolna/call-batch', CMD, { desk: 'student_lead', leadIds: ['LD-BO-1', 'LD-P-1', 'LD-NONE'] });
    const bq = st.batchQueries[0] || {};
    ok(batch.status === 200 && batch.json.total === 1 && batch.json.skipReasons.NOT_BRAND_OWNED_OR_NOT_FOUND === 2 && /is_brand_owned/.test(bq.sql) && Array.isArray(bq.hubKeys) && bq.hubKeys.length === 1, '167.8n bulk queue: Partner / unknown leads dropped at SQL (is_brand_owned + 33-hub key list)');
    const big = await call('POST', '/api/v12138/bolna/call-batch', CMD, { desk: 'student_alumni', enrollmentIds: Array.from({ length: 1200 }, (_v, i) => `ID-${i}`) });
    ok(big.status === 400 && big.json.skipReasons && big.json.skipReasons.NOT_BRAND_OWNED_OR_NOT_FOUND === 1000, '167.8o bulk list capped at 1,000 ids');
    const fb = await call('POST', '/api/v12138/bolna/call-batch', CMD, { maxCount: 900 });
    ok(fb.status === 200 && legacyHits.some((h) => Array.isArray(h) && h[0] === 'call-batch' && h[1] === 50), '167.8p Desk 1 bulk falls through with maxCount clamped to the remaining daily cap');
    const sb = await call('POST', '/api/v12138/bolna/call-batch', CMD, { desk: 'student_support', leadIds: ['x'] });
    ok(sb.status === 400 && sb.json.code === 'SUPPORT_DESK_NO_BULK_V12149', '167.8q Ananya has no outbound bulk queue');
    const tickNo = await call('POST', '/api/v12138/bolna/autopilot-tick', null, {});
    const tick = await call('POST', '/api/v12138/bolna/autopilot-tick', null, {}, BEARER);
    ok(tickNo.status === 401 && tick.status === 200 && tick.json.ran.every((r) => r.reason === 'AUTOPILOT_OFF'), '167.8r autopilot tick secret-protected; every desk starts with autopilot OFF');
    const ENG = read('server/samyak_v12149_bolna_desks_engine.js');
    ok(/AUTOPILOT_MAX_ATTEMPTS_V12149 = 3/.test(ENG) && /AUTOPILOT_RETRY_GAP_HOURS_V12149 = 4/.test(ENG) && /attempts = 0 AND created_at > NOW\(\) - INTERVAL '30 minutes'\) DESC/.test(ENG) && /\}, 30000\);/.test(ENG), '167.8s autopilot: fresh Desk 1 leads first (30 s worker), max 3 attempts, >= 4 h gap');
    const cfgNo = await call('GET', '/api/v12138/bolna/config', BOSTAFF);
    const cfgGet = await call('GET', '/api/v12138/bolna/config', CMD);
    ok(cfgGet.status === 200 && Array.isArray(cfgGet.json.desks) && cfgGet.json.desks.length === 4 && cfgGet.json.desks.every((d) => typeof d.todayCallsCount === 'number' && 'dailyCap' in d && 'autopilotEnabled' in d), '167.8t GET config returns the 4-desk table (agent, caller, ON/PAUSE, autopilot, cap, window, today)');
    const save = await call('POST', '/api/v12138/bolna/config', CMD, { desks: [{ desk: 'franchise', enabled: false, dailyCap: 120 }, { desk: 'student_lead', callerNumber: '9123456780' }] });
    const saveBad = await call('POST', '/api/v12138/bolna/config', CMD, { desks: [{ desk: 'student_support', callerNumber: '+917965862944' }] });
    const saveNon = await call('POST', '/api/v12138/bolna/config', BOSTAFF, { desks: [{ desk: 'student_lead', enabled: false }] });
    ok(save.status === 200 && st.deskSaves.length === 2 && st.legacyMirror.length === 1 && st.legacyMirror[0][0] === false && saveBad.status === 400 && saveNon.status === 403 && cfgNo.json.ok === true, '167.8u POST config: admin-only, Franchise number rejected on Ananya, Desk 1 mirrored to the Priya config');
  }

  // =====================================================================
  // 167.9 Option 1 recorded click-to-call
  // =====================================================================
  {
    const nc = await call('POST', '/api/v12138/telephony/call-student', SUB, { ticketId: 'TKT-2026-2001', agentMobile: '9876500099' });
    ok(nc.status === 409 && nc.json.code === 'CLICK2CALL_NOT_CONFIGURED_V12149' && /not switched on yet/.test(nc.json.toast) && !st.human.size, '167.9a keys missing -> clean toast, nothing dialled');
    const forb = await call('POST', '/api/v12138/telephony/call-student', NOBODY, { ticketId: 'TKT-2026-2001', agentMobile: '9876500099' });
    ok(forb.status === 403, '167.9b non-assignee cannot place the recorded call');
    Object.assign(env, { CLICK2CALL_PROVIDER: 'exotel', CLICK2CALL_API_KEY: 'k', CLICK2CALL_API_SECRET: 'gate167-c2c-secret', CLICK2CALL_CALLER_ID: '01414000000', CLICK2CALL_ACCOUNT_SID: 'samyak1' });
    const okc = await call('POST', '/api/v12138/telephony/call-student', SUB, { ticketId: 'TKT-2026-2001', agentMobile: '9876500099' });
    const rq = httpReqs[httpReqs.length - 1] || {};
    ok(okc.status === 200 && okc.json.status === 'INITIATED' && /\/v1\/Accounts\/samyak1\/Calls\/connect\.json$/.test(rq.url) && /Record=true/.test(rq.body) && /To=09876500011/.test(rq.body) && /StatusCallback=/.test(rq.body), '167.9c Exotel adapter: agent first, student bridged, Record=true, signed StatusCallback');
    const cid = okc.json.callId;
    const badTok = await call('POST', `/api/v12138/telephony/callback-webhook?cid=${cid}&t=forged`, null, { RecordingUrl: 'https://evil.example/x.mp3' });
    ok(badTok.status === 401, '167.9d forged callback token -> 401');
    const t = desksEng.callbackTokenV12149(cid, 'gate167-c2c-secret');
    const cbk = await call('POST', `/api/v12138/telephony/callback-webhook?cid=${cid}&t=${t}`, null, { Status: 'completed', ConversationDuration: '83', RecordingUrl: 'https://recordings.exotel.example/c.mp3' });
    ok(cbk.status === 200 && cbk.json.recordingAttached === true && st.human.get(cid).recording_url === 'https://recordings.exotel.example/c.mp3', '167.9e completed human recording URL attached to the ticket call log');
    const ins = desksEng.parseClickToCallCallbackV12149({ RecordingUrl: 'http://insecure.example/a.mp3' });
    ok(ins.recordingUrl === '', '167.9f non-HTTPS recording URLs are dropped (audio player only streams https)');
    const tt = desksEng.buildClickToCallRequestV12149({ provider: 'tatatele', env: { CLICK2CALL_API_KEY: 'k', CLICK2CALL_CALLER_ID: 'c' }, agentMobile10: '9876500099', customerMobile10: '9876500011', callbackUrl: 'https://x', callId: 'HC-1' });
    const vb = desksEng.buildClickToCallRequestV12149({ provider: 'vobiz', env: { CLICK2CALL_API_KEY: 'k', CLICK2CALL_API_SECRET: 's', CLICK2CALL_CALLER_ID: 'c' }, agentMobile10: '9876500099', customerMobile10: '9876500011', callbackUrl: 'https://x', callId: 'HC-1' });
    ok(/click_to_call$/.test(tt.url) && JSON.parse(tt.body).destination_number === '9876500011' && /\/Call\/$/.test(vb.url) && vb.headers['X-Auth-Token'] === 's', '167.9g Tata Tele Smartflo + Vobiz adapters pluggable via CLICK2CALL_PROVIDER');
    const feed = await call('GET', '/api/v12138/bolna/entity-calls?type=TICKET&id=TKT-2026-2001', SUB);
    ok(feed.status === 200 && feed.json.humanCalls.length === 1 && feed.json.humanCalls[0].recordingUrl === 'https://recordings.exotel.example/c.mp3', '167.9h ticket drawer feed returns the human recording for the <audio> player');
    const feedNo = await call('GET', '/api/v12138/bolna/entity-calls?type=STUDENT&id=SCC-P-88', BOSTAFF);
    ok(feedNo.status === 403, '167.9i call feed respects branch scope');
  }
  srv.close();

  // =====================================================================
  // 167.10 Safety + wiring
  // =====================================================================
  {
    const CMD_LIT = ['mmittal', '2000@'].join('');
    const files = ['server/samyak_v12149_bolna_desks_engine.js', 'public/portal-cdn/v260/samyak-v12149-bolna-desks.js', 'migrations/v12149/001_bolna_desks_core.sql', 'migrations/v12149/001_DRYRUN.sql', 'migrations/v12149/001_APPLY.sql', 'tests/test_v12149_gate167_security_leads_bolna_desks_suite.js'];
    ok(files.every((f) => !read(f).includes(CMD_LIT)), '167.10a no CMD e-mail literal in any new v12.1.49 file');
    const IDX = read('server/index.js');
    const iDesk = IDX.indexOf('mountSamyakV12149BolnaDeskRoutes(app');
    const iLegacy = IDX.indexOf('samyakV12138Bolna.mountSamyakV12138BolnaRoutes(app');
    ok(iDesk > 0 && iLegacy > iDesk && /startV12149AutopilotWorker\(\{[\s\S]{0,300}isActiveRevisionWorkerLeaderV12136/.test(IDX), '167.10b index.js mounts the desks engine BEFORE the Priya routes + leader-only autopilot worker');
    const HY = read('server/mumbai_v34_hybrid_engine.js');
    ok(/samyak-v12149-bolna-desks\.js\?v=12149&g=167/.test(HY) && /samyak-v12146-sales-cockpit\.js\?v=12146&p=164&t=121(49|[5-9]\d)/.test(HY) && /samyak-v12144-mega-release\.js\?v=12144&p=160&t=121(49|[5-9]\d)/.test(HY), '167.10c client script tag + cache-bust of edited cockpit / Student 360° bundles');
    const CL = read('public/portal-cdn/v260/samyak-v12149-bolna-desks.js');
    ok(/<audio controls preload="none"/.test(CL) && /esc\(c\.recordingUrl\)/.test(CL) && !/drive\.google|googleapis\.com\/upload|storage\.googleapis/.test(CL + read('server/samyak_v12149_bolna_desks_engine.js')), '167.10d recordings stream via <audio controls> from the provider URL; zero Drive / GCS storage');
    ok(/data-v12138-bolna-config/.test(CL) && /smyk1219-tkt-card\[data-tid\]/.test(CL) && /#smyk12144LinkedHost\[data-enrolment\]/.test(CL) && /smyk854-drawer/.test(CL) && /data-ai-host12149/.test(CL), '167.10e UI on Admin Rules, Franchise drawer, Sales Cockpit cards, Student 360°, Support tickets');
    const ENG = read('server/samyak_v12149_bolna_desks_engine.js');
    ok(!/console\.(log|info)\(/.test(ENG) && !/CF_ORIGIN_SECRET/.test(ENG) && !/CREATE TABLE|ALTER TABLE/.test(ENG), '167.10f engine: no value logging, no origin-secret reads, no runtime DDL');
    const recRoute = execSync('git grep -n "disabledByCmd" -- server/*.js | wc -l', { cwd: ROOT }).toString().trim();
    ok(Number(recRoute) >= 1, '167.10g digital receipt pause (disabledByCmd) still present');
    const gasDiff = execSync('git diff --name-only HEAD -- ../gas | wc -l', { cwd: ROOT }).toString().trim();
    ok(gasDiff === '0', '167.10h no gas/ changes');
    const APPLY = read('migrations/v12149/001_APPLY.sql');
    const CORE = read('migrations/v12149/001_bolna_desks_core.sql');
    ok(!/probe|smoke|gate167/i.test(APPLY.replace(/^--.*$/gm, '')) && !/probe|smoke|gate167/i.test(CORE.replace(/^--.*$/gm, '')) && /ROLLBACK;\s*$/.test(read('migrations/v12149/001_DRYRUN.sql').trim()), '167.10i apply / core SQL carry zero smoke rows; dry-run ends in ROLLBACK');
    ok(mounted && typeof mounted.afterFranchiseWebhook === 'function', '167.10j Desk 1 after-hook exported for the Priya webhook wrapper');
  }

  console.log(`\nGATE 167 RESULT: ${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 167 CRASH', e && e.stack); process.exit(2); });
