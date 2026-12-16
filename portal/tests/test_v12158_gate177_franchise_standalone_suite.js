'use strict';
/* Gate 177 — v12.1.58: Franchise standalone cutover · canonical lead key (List === Inline 360° === ↗ New Tab) ·
 * "Franchise lead not found." fix · Meritto Franchise Sync toggle (OFF-ready) · leaked staff e-mails stripped ·
 * zero-popup onboarding / approvals with 3-state feedback · Approvals History · ticket → task auto-close ·
 * owner-team ticket routing · plain-English Tasks (P0 / P1 / P2 + Department) · franchise table ergonomics ·
 * Shows & Inauguration editable (Franchise R95) · HR onboarding queue never shows decided rows as pending (TKT-1078).
 *  A. Static: wiring order, SSR tag + boot manifest, zero window.prompt / confirm, no Meritto key literals, phone / SCERT
 *     hygiene, GAS + digital-receipt pause untouched, v12146 full-DB franchise search + NEWEST default.
 *  B. Pure: key normalisation, ticket classifier, de-jargon, task presentation, staff e-mail detection.
 *  C. Routes on an in-memory pool (no PG, no network): canonical rewrite for :leadId + body routes + bulk, clear 404,
 *     search / record RBAC (Dev/Komal/CMD all · BDM own+unassigned · mobile override · partner 403), Meritto toggle
 *     (manager-only PUT, OFF → webhook 200 ignored + pull refused, never 500), approvals history (decided only),
 *     zombie sweep SQL scoped to RESOLVED / CLOSED tickets. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 400) : '')); }
}
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

(async () => {
  // ---------------------------------------------------------------------------------------------- A. static
  console.log('\nA. Static');
  const idx = read(path.join(SERVER, 'index.js'));
  const iPre = idx.indexOf('samyakV12158.mountV12158PreRoutes(app');
  const i854 = idx.indexOf('samyakV854.mountV854FranchiseB2bRoutes(app');
  const i930 = idx.indexOf('samyakV930.mountV930FranchiseCompleteRoutes(app');
  const i146 = idx.indexOf('samyakV12146Sales.mountV12146SalesCockpitRoutes(app');
  check('A1 v12158 pre-routes mount BEFORE v854 / v930 / v12146 lead routes', iPre > 0 && iPre < i854 && iPre < i930 && iPre < i146, { iPre, i854, i930, i146 });
  check('A2 /franchise-workspace route + background workers wired', /app\.get\('\/franchise-workspace'/.test(idx) && /startV12158BackgroundWorkers/.test(idx));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const assets = require(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  check('A3 SSR tag + boot manifest carry samyak-v12158-ux.js', /samyak-v12158-ux\.js\?v=12158/.test(ssr) && JSON.stringify(assets).includes('samyak-v12158-ux.js'));
  const uiFiles = ['samyak-v12143-admin-pending.js', 'samyak-v12144b-tasks-hub.js', 'samyak-v12158-ux.js', 'samyak-v12146-sales-cockpit.js'];
  const dialogHits = uiFiles.filter((f) => /window\.(prompt|confirm|alert)\s*\(/.test(stripComments(read(path.join(V260, f)))));
  check('A4 zero window.prompt / confirm / alert in onboarding, tasks, approvals, cockpit, UX helper', dialogHits.length === 0, dialogHits.join(','));
  check('A5 Rakesh / CMD get a Gate 2 button in the onboarding console (TKT-1078)', /btn\('GATE2', '✅ Gate 2 Approve \(HR\)'/.test(read(path.join(V260, 'samyak-v12143-admin-pending.js'))));
  const v854src = read(path.join(SERVER, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));
  check('A6 Meritto credentials come from env only (no key literals in source)',
    /accessKey: process\.env\.MERITTO_B2B_ACCESS_KEY \|\| ''/.test(v854src) && /secretKey: process\.env\.MERITTO_B2B_SECRET_KEY \|\| process\.env\.MERITTO_FRANCHISE_SECRET_KEY \|\| ''/.test(v854src)
    && !/(accessKey|secretKey|webhookToken)\s*:\s*['"][0-9a-zA-Z]{16,}['"]/.test(v854src));
  check('A6b boot hydrates Meritto keys from franchise_b2b_meritto_config_v854 when env is empty',
    /FROM\s+franchise_b2b_meritto_config_v854/.test(v854src) && /access_key/.test(v854src) && /(merittoB2bConfig\.accessKey\s*=|accessKey\s*:\s*[a-zA-Z_.]*access_key)/.test(v854src),
    'no boot hydration of access_key found');
  check('A7 stored Meritto keys are never blanked by a save (COALESCE/NULLIF upsert)', /COALESCE\(\s*NULLIF\(\s*EXCLUDED\.secret_key\s*,\s*''\s*\)/.test(v854src));
  check('A8 every Meritto call honours the OFF switch', /merittoSyncEnabledV12158\s*===\s*false\s*\)\s*return\s+Promise\.resolve\(\s*\{[^}]*MERITTO_SYNC_OFF_V12158/.test(v854src));
  const newFiles = ['samyak-v12158-ux.js'].map((f) => read(path.join(V260, f))).concat([read(path.join(SERVER, 'samyak_v12158_franchise_standalone_engine.js')), read(path.join(PORTAL, 'public', 'franchise-workspace.html'))]).join('\n');
  check('A9 0 SCERT- / 7413873777 / retail-number leaks in new v12.1.58 surfaces', !/SCERT-|7413873777|9\.?105\.?106\.?105/.test(newFiles));
  let gasDiff = '';
  try { gasDiff = execSync('git diff --name-only origin/main -- gas/', { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (_e) { gasDiff = ''; }
  check('A10 GAS @352 untouched', gasDiff === '', gasDiff);
  const rcpt = read(path.join(SERVER, 'samyak_v12132_admin_peaceful_receipt_engine.js'));
  check('A11 digital fee receipt pause (HTTP 403 disabledByCmd) still in place', (rcpt.match(/status\(403\)\.json\(\{ ok: false, disabledByCmd:/g) || []).length >= 3);
  const v146 = read(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  check('A12 franchise search scans 100% of the table (view ALL when q present) + Meritto ID / state searchable',
    /kindKey === 'franchise' && S\.qRaw\)\) \? 'ALL' : opts\.view/.test(v146) && /COALESCE\(meritto_lead_id,''\) ILIKE \$\{pTxt\}/.test(v146));
  check('A13 franchise list defaults to created_at DESC (NEWEST) server + client', /'franchise' \? 'NEWEST' : 'SMART'/.test(v146) && /createdSort: `created_at`/.test(v146)
    && /S\.sort = m\.kind === 'franchise' \? \(frPrefs\(\)\.sort \|\| 'NEWEST'\) : 'SMART'/.test(read(path.join(V260, 'samyak-v12146-sales-cockpit.js'))));
  const cock = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));
  check('A14 cockpit: header sort · ⚙ Columns · drag-resize · density · ↗ New Tab · in-place outcome (no reload)',
    /data-hsort/.test(cock) && /data-s58-colbtn/.test(cock) && /data-rz=/.test(cock) && /data-dens=/.test(cock) && /\/franchise-workspace\?lead=/.test(cock) && /frozen list — patch THIS row in place/.test(cock));
  const v930 = read(path.join(SERVER, 'samyak_v930_franchise_complete_portal_issues_engine.js'));
  check('A15 Shows & Inauguration (R95): PG read on GET + suite, fields clearable, re-open allowed, inline edit UI',
    (v930.match(/SELECT record_id, payload_json FROM franchise_shows_inaugurations_v930/g) || []).length >= 2 && /const pick = \(k, dflt\)/.test(v930) && /isReopen/.test(v930)
    && /window\.smyk930EditShowRow = function/.test(read(path.join(V260, 'samyak-v854-franchise-meritto-b2b.js'))));
  const v820 = read(path.join(SERVER, 'samyak_v820_centralized_hr_master_engine.js'));
  check('A16 HR onboarding queue: DEACTIVATED_IN_DATA is decided, never "pending" (TKT-1078)', /deactivat\|inactive\|left\|exited/.test(v820));
  const hd = read(path.join(SERVER, 'samyak_v1219_helpdesk_ticketing_engine.js'));
  check('A17 helpdesk: owner-team routing + ticket resolve closes portal_tasks mirror', /routingForTicketV12158/.test(hd) && /closeZombieTasksV12158\(pool, \{ ticketId: ticket\.ticketId \}\)/.test(hd));
  check('A18 workspace page is zero-modal and reads the canonical record API', /\/api\/v12158\/franchise-leads\/' \+ encodeURIComponent\(key\) \+ '\/record'/.test(read(path.join(PORTAL, 'public', 'franchise-workspace.html'))));

  // ------------------------------------------------------------------------------------------------- B. pure
  console.log('\nB. Pure');
  const E = require(path.join(SERVER, 'samyak_v12158_franchise_standalone_engine.js'));
  const k = E.normalizeLeadKeyV12158;
  check('B1 key: FB2B code any case / bare number', k('fb2b-20712').code === 'FB2B-20712' && k('20712').code === 'FB2B-20712' && k('FB2B 20712').code === 'FB2B-20712');
  check('B2 key: Meritto MID (32-hex) lower-cased', k('75921BB5F9364A58BFFA69DD162C646F').mid === '75921bb5f9364a58bffa69dd162c646f');
  check('B3 key: mobile in +91 / 0 / spaced forms → 10 digits', k('+91 72029 96320').mob10 === '7202996320' && k('07202996320').mob10 === '7202996320' && k('META-123').mob10 === '');
  const C = (title, description, pageUrl) => E.classifyTicketTeamV12158({ title, description, pageUrl }).team;
  check('B4 tickets: franchise number missing → Franchise (not CMD)', C('Number not showing', '9509035987 number franchise me show nahi ho raha', '#/franchise') === 'FRANCHISE');
  check('B5 tickets: tutorial video → Tech/Ops · payroll → HR · cash mismatch → Accounts · partner → Partner Support',
    C('Tutorial video', 'portal ka tutorial video chahiye', '') === 'TECH' && C('Payroll', 'added by rank galat', '#/hr/payroll') === 'HR'
    && C('Cash mismatch', 'hisab me 4000 ka difference', '') === 'ACCOUNTS' && C('Partner login', 'partner view-as not working', '#/partners') === 'PARTNER_SUPPORT');
  check('B6 tickets: only genuine CMD decisions route to CMD', C('Need CMD approval', 'policy exception for fee', '') === 'CMD' && C('Branch filter', 'student directory filter not working', '') === 'TECH');
  const dj = E.dejargonV12158('Fix v12.1.44b hisab SAMYAK_V12144B_HISAB_OUTBOX_MODE flip HUB_EXPENSE_V12148 HIRING_V12147 dry-run outbox');
  check('B7 de-jargon strips build tags / env names / source codes', !/v12\.1\.44b|SAMYAK_|HUB_EXPENSE_V12148|HIRING_V12147|dry-run|outbox/i.test(dj), dj);
  const P = (t) => E.presentTaskV12158(Object.assign({ title: 'x', status: 'OPEN' }, t), { email: 'me@x.in' }, '2026-12-16');
  check('B8 task buckets: URGENT/overdue → P0 · HIGH/due today → P1 · else P2',
    P({ priority: 'URGENT' }).priorityBucket === 'P0' && P({ priority: 'LOW', dueDate: '2026-12-01' }).priorityBucket === 'P0'
    && P({ priority: 'HIGH' }).priorityBucket === 'P1' && P({ priority: 'MEDIUM', dueDate: '2026-12-16' }).priorityBucket === 'P1' && P({ priority: 'MEDIUM' }).priorityBucket === 'P2');
  const pt = P({ sourceType: 'TICKET', sourceRef: 'TKT-2026-1051', assigneeRole: 'FRANCHISE' });
  check('B9 task: department, why-assigned and 1-click next action', pt.department === 'Franchise' && /Your team owns this/.test(pt.whyAssigned) && pt.nextAction.action === 'OPEN_TICKET' && pt.sourceLabel === 'Help-desk ticket');
  const v854 = require(path.join(SERVER, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));
  check('B10 lead e-mail sanitizer: brand / owner / staff e-mails never shown as the investor e-mail',
    v854.isStaffOrBrandEmailV12158('info@samyakinfotech.com', '') && v854.isStaffOrBrandEmailV12158('owner1@gmail.com', 'owner1@gmail.com') && !v854.isStaffOrBrandEmailV12158('investor.real@gmail.com', 'owner1@gmail.com')
    && v854.sanitizeLeadEmailV12158({ email: 'owner1@gmail.com', ownerEmail: 'owner1@gmail.com' }) === '');
  v854.registerStaffEmailsV12158(['bdm.one@gmail.com']);
  check('B11 staff_users e-mails register into the sanitizer', v854.isStaffOrBrandEmailV12158('BDM.one@gmail.com', ''));

  // ------------------------------------------------------------------------------------------------ C. routes
  console.log('\nC. Routes (in-memory pool)');
  const MID = '75921bb5f9364a58bffa69dd162c646f';
  const ROWS = [
    { lead_id: 'FB2B-20712', investor_name: 'Dasrath Singh', mobile_10: '7202996320', meritto_lead_id: MID, city: 'Ahmedabad', state: 'Gujarat', email: 'dev.owner@gmail.com', owner_email: 'dev.owner@gmail.com', owner_name: 'JP - Dev Rathore', stage: 'Interested', timeline_json: [{ ts: '2026-12-01T10:00:00Z', type: 'CALL', note: 'n1' }], created_at: '2026-11-01T00:00:00Z', updated_at: '2026-12-01T00:00:00Z' },
    { lead_id: 'FB2B-26887', investor_name: 'Ashish Mishra', mobile_10: '7834875795', meritto_lead_id: '', city: 'delhi', state: '', email: 'ashish.inv@gmail.com', owner_email: '', owner_name: 'Unassigned', stage: 'New', timeline_json: [], created_at: '2026-12-10T00:00:00Z', updated_at: '2026-12-10T00:00:00Z' }
  ];
  const sqlLog = [];
  const settings = new Map();
  const pool = {
    async query(sql, params) {
      sqlLog.push(sql);
      if (/v12158-resolve\*\//.test(sql)) {
        const [ids, mid, mob] = params;
        const hit = ROWS.find((r) => ids.includes(r.lead_id)) || ROWS.find((r) => mid && r.meritto_lead_id === mid) || ROWS.find((r) => mob && r.mobile_10 === mob);
        return { rows: hit ? [hit] : [] };
      }
      if (/v12158-resolve-many/.test(sql)) { const [ids, mids, mobs] = params; return { rows: ROWS.filter((r) => ids.includes(r.lead_id) || mids.includes(r.meritto_lead_id) || mobs.includes(r.mobile_10)) }; }
      if (/v12158-search-count/.test(sql)) return { rows: [{ n: params.length === 5 ? 1 : 2 }] };
      if (/v12158-search\*\//.test(sql)) return { rows: params.length === 5 ? [ROWS[1]] : ROWS };
      if (/CREATE TABLE IF NOT EXISTS samyak_v12158_settings/.test(sql)) return { rows: [] };
      if (/INSERT INTO samyak_v12158_settings/.test(sql)) { settings.set('MERITTO_FRANCHISE_SYNC', { value_json: JSON.parse(params[0]), updated_by: params[1], updated_at: new Date() }); return { rows: [] }; }
      if (/FROM samyak_v12158_settings/.test(sql)) { const v = settings.get('MERITTO_FRANCHISE_SYNC'); return { rows: v ? [v] : [] }; }
      if (/v12158-approvals-history/.test(sql)) return { rows: [{ issue_id: 'ISS-1', created_at: new Date(), department: 'Accounts', status: 'APPROVED', branch: 'RJ - Jaipur', amount_rs: 500, payload_json: { title: 'Fee correction', v12157DecidedBy: 'Shankar', v12157DecidedAt: '16 Dec 10:00' } }, { issue_id: 'ISS-2', created_at: new Date(), department: 'Accounts', status: 'REJECTED', branch: 'RJ - Jaipur', amount_rs: 900, payload_json: { title: 'Refund', v12157Reason: 'Duplicate' } }] };
      if (/UPDATE portal_tasks t/.test(sql) || /UPDATE samyak_v1213_tasks t/.test(sql)) return { rows: [{ task_id: /portal_tasks/.test(sql) ? 'PT-TKT1023' : 'TSK-TKT-1023' }] };
      return { rows: [] };
    }
  };
  const PEOPLE = {
    'cmd@x.in': { isEffectiveCmd: true },
    'dev@x.in': { isFranchiseTeam: true, mgr: true },
    'karan@x.in': { isFranchiseTeam: true },
    'partner@x.in': { isPartner: true },
    'acct@x.in': {}
  };
  const deps = {
    getPool: () => pool,
    samyakV700: { classifyViewerAccessV700: (email) => (PEOPLE[email] ? Object.assign({ email }, PEOPLE[email]) : null) },
    v854: {
      STATE_V854: {},
      resolveFranchiseB2bAclV854: (v) => {
        if (!v || v.isPartner) return { allowed: false };
        if (v.isEffectiveCmd || v.mgr) return { allowed: true, canViewAllOwners: true, canImportMeritto: true, canBulkManage: true };
        if (v.isFranchiseTeam) return { allowed: true, canViewAllOwners: false, canImportMeritto: false };
        return { allowed: false };
      },
      isStaffOrBrandEmailV12158: v854.isStaffOrBrandEmailV12158,
      syncLeadFromPgRowV12158: (r) => { deps.__synced = (deps.__synced || []).concat(r.lead_id); return r; }
    },
    v12146: { resolveOwnerIdentityV12146: async (_p, em) => ({ aliases: [em] }) },
    v44: {
      resolveViewerV12144: (req) => (req.samyakVerifiedEmail === 'acct@x.in' ? { email: 'acct@x.in', named: 'SHANKAR' } : null),
      visibleQueuesV12144: () => ['SHANKAR'],
      queueKeyForDeptV12144: () => 'SHANKAR'
    },
    v12157: { scopeForViewerV12157: () => ({ queues: ['SHANKAR'] }), itemVisibleV12157: () => true, redactForViewerV12157: (i) => i }
  };
  const express = require('express');
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  E.mountV12158PreRoutes(app, deps);
  E.mountV12158Routes(app, deps);
  // Stand-ins for the downstream v854 handlers: echo what they receive.
  app.get('/api/v854/franchise-leads/:leadId/360', (req, res) => res.json({ ok: true, leadId: req.params.leadId }));
  app.post('/api/v854/franchise-leads/disposition', (req, res) => res.json({ ok: true, leadId: req.body.leadId }));
  app.post('/api/v854/franchise-leads/bulk-action', (req, res) => res.json({ ok: true, leadIds: req.body.leadIds }));
  app.post('/api/v854/franchise-leads/webhooks/meritto-b2b', (_req, res) => res.json({ ok: true, processed: true }));
  app.post('/api/v854/franchise-leads/meritto-b2b-sync', (_req, res) => res.json({ ok: true, pulled: 5 }));
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, who, body) => {
    const r = await fetch(base + url, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, who ? { 'x-test-email': who } : {}), body: body ? JSON.stringify(body) : undefined });
    let j = null; try { j = await r.json(); } catch (_e) { j = null; }
    return { status: r.status, j: j || {} };
  };
  try {
    let r = await call('GET', '/api/v854/franchise-leads/fb2b-20712/360', 'dev@x.in');
    check('C1 360 by lower-case code → canonical FB2B-20712 + memory re-synced from PG', r.status === 200 && r.j.leadId === 'FB2B-20712' && (deps.__synced || []).includes('FB2B-20712'), JSON.stringify(r));
    r = await call('GET', `/api/v854/franchise-leads/${MID}/360`, 'dev@x.in');
    check('C2 360 by Meritto MID → FB2B-20712', r.j.leadId === 'FB2B-20712');
    r = await call('POST', '/api/v854/franchise-leads/disposition', 'dev@x.in', { leadId: '7834875795', stage: 'Interested' });
    check('C3 body route by mobile → FB2B-26887 (Ashish stays separate from Dasrath)', r.j.leadId === 'FB2B-26887');
    r = await call('POST', '/api/v854/franchise-leads/disposition', 'dev@x.in', { leadId: 'FB2B-99999' });
    check('C4 unknown key → clear 404 FRANCHISE_LEAD_UNKNOWN_V12158 (not a vague "not found")', r.status === 404 && r.j.code === 'FRANCHISE_LEAD_UNKNOWN_V12158' && /checked FB2B code, Meritto ID and mobile/.test(r.j.error));
    r = await call('POST', '/api/v854/franchise-leads/bulk-action', 'dev@x.in', { leadIds: ['20712', MID, '7834875795', 'nope'] });
    check('C5 bulk ids canonicalised + de-duplicated', JSON.stringify(r.j.leadIds) === JSON.stringify(['FB2B-20712', 'FB2B-26887']), JSON.stringify(r.j));
    r = await call('GET', `/api/v12158/franchise-leads/${MID}/record`, 'dev@x.in');
    check('C6 record (manager): canonical key, staff e-mail stripped, timeline present', r.status === 200 && r.j.canonicalKey === 'FB2B-20712' && r.j.record.email === '' && r.j.timeline.length === 1 && r.j.record.mobileMasked === '••••••6320');
    r = await call('GET', '/api/v12158/franchise-leads/FB2B-20712/record', 'karan@x.in');
    check('C7 record (BDM, another owner\'s lead by code) → 403 owner scope', r.status === 403 && r.j.code === 'FRANCHISE_OWNER_SCOPE_V12158');
    r = await call('GET', '/api/v12158/franchise-leads/7202996320/record', 'karan@x.in');
    check('C8 record (BDM by full mobile) → mobile-search override allowed', r.status === 200 && r.j.canonicalKey === 'FB2B-20712');
    r = await call('GET', '/api/v12158/franchise-leads/FB2B-26887/record', 'karan@x.in');
    check('C9 record (BDM, unassigned lead) allowed', r.status === 200);
    r = await call('GET', '/api/v12158/franchise-leads/FB2B-26887/record', 'partner@x.in');
    const r2 = await call('GET', '/api/v12158/franchise-leads/FB2B-26887/record', 'acct@x.in');
    const r3 = await call('GET', '/api/v12158/franchise-leads/FB2B-26887/record', '');
    check('C10 partner / non-franchise 403 · signed-out 401', r.status === 403 && r2.status === 403 && r3.status === 401);
    r = await call('GET', '/api/v12158/franchise-leads/search?q=mishra', 'karan@x.in');
    const rAll = await call('GET', '/api/v12158/franchise-leads/search?q=mishra', 'dev@x.in');
    const rMob = await call('GET', '/api/v12158/franchise-leads/search?q=7202996320', 'karan@x.in');
    check('C11 search: BDM scoped own+unassigned · manager ALL · ≥6-digit mobile = full vault', r.j.scope === 'OWN_AND_UNASSIGNED' && rAll.j.scope === 'ALL' && rMob.j.scope === 'ALL_BY_MOBILE' && rAll.j.total === 2);
    r = await call('GET', '/api/v12158/franchise/meritto-sync', 'dev@x.in');
    check('C12 Meritto toggle GET: ON by default, manager can toggle, Meritto not required for intake', r.status === 200 && r.j.enabled === true && r.j.canToggle === true && r.j.standalone.merittoRequired === false);
    r = await call('PUT', '/api/v12158/franchise/meritto-sync', 'karan@x.in', { enabled: false });
    check('C13 Meritto toggle PUT: BDM → 403', r.status === 403);
    r = await call('PUT', '/api/v12158/franchise/meritto-sync', 'dev@x.in', { enabled: false });
    check('C14 Meritto toggle PUT OFF (manager) persists + flips in-memory flag', r.status === 200 && r.j.enabled === false && deps.v854.STATE_V854.merittoSyncEnabledV12158 === false);
    r = await call('POST', '/api/v854/franchise-leads/webhooks/meritto-b2b', '', { lead: {} });
    const rp = await call('POST', '/api/v854/franchise-leads/meritto-b2b-sync', 'dev@x.in', {});
    check('C15 OFF: Meritto webhook 200 ignored · manual pull refused cleanly (never 500)', r.status === 200 && r.j.ignored === true && rp.status === 200 && rp.j.syncOff === true);
    await call('PUT', '/api/v12158/franchise/meritto-sync', 'dev@x.in', { enabled: true });
    r = await call('POST', '/api/v854/franchise-leads/webhooks/meritto-b2b', '', { lead: {} });
    check('C16 ON again: webhook reaches the v854 handler', r.j.processed === true);
    r = await call('GET', '/api/v12158/approvals/history', 'acct@x.in');
    check('C17 approvals history: decided rows only, approver / reason carried', r.status === 200 && r.j.counts.APPROVED === 1 && r.j.counts.REJECTED === 1 && r.j.items[0].decidedBy === 'Shankar' && r.j.items[1].reason === 'Duplicate');
    r = await call('GET', '/api/v12158/approvals/history', '');
    check('C18 approvals history signed-out → 401', r.status === 401);
    r = await call('GET', '/api/v12158/status', '');
    check('C19 status probe 200 (signed-out safe, no data)', r.status === 200 && r.j.gate === 177);
    sqlLog.length = 0;
    const z = await E.closeZombieTasksV12158(pool, { ticketId: 'TKT-2026-1023' });
    check('C20 zombie sweep closes portal_tasks + v1213 mirrors of RESOLVED / CLOSED tickets only', z.closed.length === 2 && sqlLog.every((q) => /k\.status IN \('RESOLVED', 'CLOSED'\)/.test(q)));
  } finally {
    server.close();
  }

  console.log(`\nGate 177: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('Failures:\n - ' + failures.join('\n - ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
