'use strict';
/* Gate 178 — v12.1.59: Bolna 4-desk per-agent isolation · legacy_students_archive (CMD / Meghna / Monika only) ·
 * Franchise multi-stage filter (R93) · Prev / Next (R94, inline + ↗ New Tab) · Shows & Inauguration click-to-edit (R95) ·
 * Classic View toggle (R96) · Registration-date filter (R90) · universal click-to-edit with zero order / scroll jump ·
 * mobile column (TKT-1083) · Pulse shift-assignment bad input → 400 (16-Dec ERROR log).
 *  A. Static wiring + hygiene (no popups, no SCERT- / 7413873777 leaks, GAS + receipt pause untouched).
 *  B. Pure helpers (agent → desk, field whitelist, context builders, legacy query classifier, Sheet import planner).
 *  C. Routes on an in-memory pool (no PG, no network): inbound-lookup per desk (SQL log proves which tables each desk
 *     touched), fail-closed UNKNOWN, 401 without secret; legacy search 200 for CMD / Meghna / Monika, 403 others,
 *     401 signed-out, 403 when CMD views-as a counselor; stage filter → `stage = ANY($n)`; stage facets; date range. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 400) : '')); }
}
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

const PRIYA = 'e0e8596b-45ea-4456-910c-a44252534161';
const RIYA = '584e8aea-c204-40d0-8eec-6b74ae85d030';
const MEERA = '135916e5-251c-4f6c-9a93-ef21958e6574';
const ANANYA = '6562f182-4d19-40b6-8627-9576376bd22b';
const CMD = ['mmittal', '2000', '@', 'gmail.com'].join('');
const MEGHNA = 'smilewithmahak@gmail.com';
const MONIKA = 'monikasain223@gmail.com';

(async () => {
  // ------------------------------------------------------------------------------------------ A. static
  console.log('\nA. Static');
  const idx = read(path.join(SERVER, 'index.js'));
  check('A1 v12159 routes + boot job + /legacy-students page wired', /samyakV12159\.mountV12159Routes\(app/.test(idx) && /startV12159BootJobs/.test(idx) && /app\.get\('\/legacy-students'/.test(idx));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const assets = require(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  const manifest = read(path.join(V260, 'samyak-bundles-v12154.json'));
  check('A2 SSR tag + boot assets + committed bundle manifest carry samyak-v12159-ux.js', /samyak-v12159-ux\.js\?v=12159/.test(ssr) && JSON.stringify(assets).includes('samyak-v12159-ux.js') && manifest.includes('samyak-v12159-ux.js'));
  const bootFile = JSON.parse(manifest).boot.file;
  check('A3 committed boot bundle exists and contains the v12159 module + cockpit multi-stage code', fs.existsSync(path.join(V260, bootFile)) && read(path.join(V260, bootFile)).includes('SamyakInlineEditV12159') && read(path.join(V260, bootFile)).includes('data-stagepill'));
  const ux = read(path.join(V260, 'samyak-v12159-ux.js'));
  const cockpit = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));
  const ws = read(path.join(PORTAL, 'public', 'franchise-workspace.html'));
  const lp = read(path.join(PORTAL, 'public', 'legacy-students.html'));
  const noPopup = [ux, cockpit, ws, lp].filter((s) => /window\.(prompt|confirm|alert)\s*\(|\balert\s*\(/.test(stripComments(s)));
  check('A4 zero window.prompt / confirm / alert in the new UX module, cockpit, workspace, legacy page', noPopup.length === 0);
  const eng = read(path.join(SERVER, 'samyak_v12159_release_engine.js'));
  check('A5 0 SCERT- / 7413873777 / retail-number leaks in new v12.1.59 surfaces', !/SCERT-|7413873777|9\.?105\.?106\.?105/.test(ux + eng + lp));
  let gasDiff = '';
  try { gasDiff = execSync('git diff --name-only HEAD -- gas/ && git ls-files --others --exclude-standard -- gas/', { cwd: REPO }).toString().trim(); } catch (_e) { gasDiff = 'git-error'; }
  check('A6 GAS @352 untouched (no gas/ changes)', gasDiff === '', gasDiff);
  const rcpt = read(path.join(SERVER, 'index.js')) + read(path.join(SERVER, 'samyak_v12159_release_engine.js'));
  check('A7 digital receipt pause not bypassed (no SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED=1 in v12.1.59 code)', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(rcpt));
  const desks = read(path.join(SERVER, 'samyak_v12149_bolna_desks_engine.js'));
  const b38 = read(path.join(SERVER, 'samyak_v12138_bolna_franchise_engine.js'));
  check('A8 both inbound-lookup handlers route through the v12159 isolation (desk router + v12138 fallback)', /iso\.lookupDeskIsolatedV12159\(pool, desk, mobile/.test(desks) && /iso\.lookupDeskIsolatedV12159\(pool, desk, mobile/.test(b38) && !/lookupInboundCallerV12143\(pool, mob\)/.test(b38));
  check('A9 cockpit: multi-stage pills + Clear All + stages param', /data-stagepill/.test(cockpit) && /data-stageclear/.test(cockpit) && /p\.set\('stages', frStages\(\)\.join\(','\)\)/.test(cockpit));
  check('A10 cockpit: inline 360° Prev / Next crosses page edges (expandAt first / last)', /function stepLead\(dir\)/.test(cockpit) && /load\(\{ expandAt: 'first' \}\)/.test(cockpit) && /load\(\{ expandAt: 'last' \}\)/.test(cockpit) && /navBarHtml\(x\)/.test(cockpit));
  check('A11 cockpit publishes the exact list order for ↗ New Tab; workspace walks it with page-edge fetch', /smyk12159_fr_nav/.test(cockpit) && /smyk12159_fr_nav/.test(ws) && /\/api\/v12146\/leads\/franchise\/page\?/.test(ws) && /navPrev/.test(ws) && /navNext/.test(ws));
  check('A12 Classic View: 1-click toolbar toggle persisted per user (localStorage key carries e-mail)', /data-s59-classic/.test(cockpit) && /frSave\(\{ classic: on \}\)/.test(cockpit) && /smyk12158_fr_table_v1:\$\{String\(v\.email/.test(cockpit));
  const doneCb = (cockpit.match(/done: \(\) => \{[^\n]*\}/) || [''])[0];
  check('A13 inline edit save: no re-query / re-sort — re-renders the SAME in-memory list and restores window + table scroll', doneCb.includes('render()') && doneCb.includes('window.scrollTo(0, y)') && doneCb.includes('scrollLeft = sx') && !/load\(/.test(doneCb));
  check('A14 inline edit helper: Enter saves, Esc cancels, ⏳ Saving… → ✓ Saved, red error keeps typed text', /ev\.key === 'Escape'/.test(ux) && /ev\.key === 'Enter'/.test(ux) && /⏳ Saving…/.test(ux) && /✓ Saved/.test(ux) && /💾 Retry/.test(ux) && /smyk159-err/.test(ux));
  check('A15 Shows & Inauguration (R95): cell click-to-edit posts {recordId, field} and patches the row in place', /tr\[data-smyk930-show\] > td/.test(ux) && /\/api\/v93\/franchise\/shows-inaugurations', \{ recordId: id, \[k\]: v \}/.test(ux));
  check('A16 Ctrl+K legacy group only after /api/v12159/status says allowed (never called for other users)', /if \(!\(await legacyAllowed\(\)\)\) return;/.test(ux) && /if \(!maybeEligible\(\)\) \{ LEGACY\.allowed = false;/.test(ux) && /🗄 Legacy Archive \(Read-Only\)/.test(ux));
  check('A17 Registration date filter (R90): quick ranges + From / To + Clear', /'LAST_MONTH', 'Last Month'/.test(cockpit) && /data-reg-from/.test(cockpit) && /data-reg-clear/.test(cockpit));
  check('A18 Mobile column in the franchise table (TKT-1083)', /\{ k: 'mobile', label: 'Mobile'/.test(cockpit));
  const pulse = read(path.join(SERVER, 'samyak_v12145_pulse_hrms_engine.js'));
  check('A19 Pulse shift-assignment: FK / check / bad-date errors → 400, never 500', /SHIFT_ASSIGN_INVALID_V12159/.test(pulse) && /'23503', '23514', '22P02'/.test(pulse));
  const mig = read(path.join(PORTAL, 'migrations', 'v12159', '001_legacy_students_archive.sql'));
  check('A20 migration: isolated table + mobile / enrolment / branch B-Tree + name trigram indexes', /CREATE TABLE IF NOT EXISTS legacy_students_archive/.test(mig) && /\(mobile_10\)/.test(mig) && /UPPER\(enrolment_id\)/.test(mig) && /\(branch\)/.test(mig) && /gin_trgm_ops/.test(mig));
  const liveRefs = fs.readdirSync(SERVER).filter((f) => f.endsWith('.js') && f !== 'samyak_v12159_release_engine.js' && f !== 'samyak_v12149_bolna_desks_engine.js' && f !== 'samyak_v12138_bolna_franchise_engine.js').filter((f) => /legacy_students_archive/.test(read(path.join(SERVER, f))));
  check('A21 legacy_students_archive is never referenced by live students / revenue / dues / reports engines', liveRefs.length === 0, liveRefs.join(','));

  // ------------------------------------------------------------------------------------------ B. pure
  console.log('\nB. Pure');
  const E = require(path.join(SERVER, 'samyak_v12159_release_engine.js'));
  check('B1 agent_id → desk: 4 hard-coded agents', E.deskForAgentV12159(PRIYA) === 'franchise' && E.deskForAgentV12159(RIYA) === 'student_lead' && E.deskForAgentV12159(MEERA) === 'student_alumni' && E.deskForAgentV12159(ANANYA) === 'student_support');
  check('B2 agent_id → desk: configured desk rows win; unknown / blank → ""', E.deskForAgentV12159('11111111-2222-3333-4444-555555555555', [{ desk: 'student_support', agentId: '11111111-2222-3333-4444-555555555555' }]) === 'student_support' && E.deskForAgentV12159('nope') === '' && E.deskForAgentV12159('') === '');
  const p1 = E.inboundParamsV12159({ query: { contact_number: '+91 95494 75000', agent_id: PRIYA } });
  const p2 = E.inboundParamsV12159({ query: {}, body: { user_number: '09549475000', agent_id: ANANYA } });
  const p3 = E.inboundParamsV12159({ query: { from: '919549475000' }, body: {} });
  check('B3 caller number from contact_number / user_number / from (+91 / 0 / 91 prefixes)', p1.mobile === '9549475000' && p2.mobile === '9549475000' && p3.mobile === '9549475000' && p1.agentId === PRIYA && p2.agentId === ANANYA && p3.agentId === '');
  const sets = { boHubs: new Set(['rjjaipurgopalpura']), partners: new Set(['rjkotapartnerx']), closed: new Set(['rjoldclosed']), names: new Map([['rjjaipurgopalpura', 'RJ - Jaipur - Gopalpura']]) };
  const fran = { investor_name: 'Manish Mittal', city: 'jaipur', stage: 'Untouched', owner_name: 'Komal', notes_summary: 'Franchise note' };
  const admBO = { enrollment_id: '2612-1', student_name: 'Asha', course_name: 'Tally', branch_code: 'RJ_JAIPUR_GOPALPURA', balance_due: 0, cert_stage: 'ISSUED' };
  const admP = { enrollment_id: '2612-2', student_name: 'Ravi', course_name: 'DCA', branch_code: 'RJ_KOTA_PARTNER_X', balance_due: 3000 };
  const c1 = E.buildDeskContextV12159('franchise', { fran }, sets);
  check('B4 Priya: FRANCHISE_LEAD with only lead_name / lead_city / stage / owner / notes', c1.caller_type === 'FRANCHISE_LEAD' && c1.lead_name === 'Manish Mittal' && Object.keys(c1).sort().join() === ['caller_type', 'lead_city', 'lead_name', 'notes', 'owner', 'stage'].sort().join());
  const c4 = E.buildDeskContextV12159('student_support', { fran, adms: [], leads: [], tickets: [] }, sets);
  check('B5 Ananya: even with a franchise row handed in, no franchise field / name / notes leaves (UNKNOWN)', c4.caller_type === 'UNKNOWN' && !JSON.stringify(c4).includes('Manish') && !JSON.stringify(c4).includes('Franchise note') && !('lead_name' in c4) && !('stage' in c4));
  const c4b = E.buildDeskContextV12159('student_support', { adms: [admP], tickets: [{ ticket_id: 'TKT-1', status: 'OPEN', title: 'Fee' }] }, sets);
  check('B6 Ananya: partner-branch student served with branch_category PARTNER_BRANCH + open ticket summary', c4b.caller_type === 'ENROLLED_STUDENT' && c4b.branch_category === 'PARTNER_BRANCH' && /TKT-1/.test(c4b.open_ticket_summary));
  const c4c = E.buildDeskContextV12159('student_support', { adms: [], legacy: { student_name: 'Old', enrolment_id: 'OLD-1', course_name: 'CCC', branch: 'RJ - Jaipur - Gopalpura', balance: 0 } }, sets);
  check('B7 Ananya: legacy archive fallback when not enrolled', c4c.caller_type === 'LEGACY_STUDENT' && c4c.enrolment_id === 'OLD-1' && c4c.branch_category === 'BRAND_OWNED');
  const c3 = E.buildDeskContextV12159('student_alumni', { adms: [admP, admBO] }, sets);
  const c3p = E.buildDeskContextV12159('student_alumni', { adms: [admP] }, sets);
  check('B8 Meera: Brand-Owned enrolment only (partner student → UNKNOWN); fields whitelisted', c3.caller_type === 'ENROLLED_STUDENT' && c3.student_name === 'Asha' && c3.branch_name === 'RJ - Jaipur - Gopalpura' && c3p.caller_type === 'UNKNOWN' && !('branch_category' in c3));
  const c2 = E.buildDeskContextV12159('student_lead', { leads: [{ student_name: 'P', branch_canon: 'RJ - Kota - Partner X' }, { student_name: 'B', branch_canon: 'RJ - Jaipur - Gopalpura', primary_course: 'Excel' }] }, sets);
  const c2p = E.buildDeskContextV12159('student_lead', { leads: [{ student_name: 'P', branch_canon: 'RJ - Kota - Partner X' }] }, sets);
  check('B9 Riya: canonical Brand-Owned hub lead only (partner lead → UNKNOWN)', c2.caller_type === 'STUDENT_LEAD' && c2.student_name === 'B' && c2.course_interest === 'Excel' && c2p.caller_type === 'UNKNOWN');
  check('B10 desk query plan: franchise SQL reachable ONLY from Desk 1', E.DESK_QUERIES_V12159.franchise.join() === 'fran' && ['student_lead', 'student_alumni', 'student_support'].every((d) => !E.DESK_QUERIES_V12159[d].includes('fran')));
  check('B11 unknown desk → { caller_type: UNKNOWN } and nothing else', JSON.stringify(E.buildDeskContextV12159('nope', { fran }, sets)) === '{"caller_type":"UNKNOWN"}');
  const cq = (q) => E.classifyLegacyQueryV12159(q).kind;
  check('B12 legacy query classifier: mobile / enrolment / name / none', cq('9549475000') === 'MOBILE' && cq('2405-1234') === 'ENROLMENT' && cq('ras') === 'NAME' && cq('ab') === 'NONE' && cq('12') === 'NONE');
  const values = [['Samyak Admissions'], ['Enrollment ID', 'Student Name', 'Mobile No', 'Branch', 'Course', 'Admission Date', 'Total Fee', 'Fees Paid', 'Balance'],
    ['2405-1', 'Old One', '9876500001', 'RJ - Jaipur - Gopalpura', 'Tally', 45300, 5000, 5000, 0],
    ['2612-9', 'Live Student', '9876500002', 'X', 'DCA', '', 1, 1, 0],
    ['', 'Mob Match', '9876500003', 'X', 'DCA', '', 1, 1, 0],
    ['2405-1', 'Old One', '9876500001', 'RJ - Jaipur - Gopalpura', 'Tally', 45300, 5000, 5000, 0],
    ['', '', '', '', '', '', '', '', '']];
  const live = E.buildLiveIndexV12159([{ enrollment_id: '2612-9', student_name: 'Live Student', mobile_raw: '' }, { enrollment_id: 'X', student_name: 'Mob Matcher', mobile_raw: '+91 98765 00003' }]);
  const plan = E.planLegacyImportV12159([{ tab: 'Samyak', values }], live);
  check('B13 Sheet planner: header found below a title row; IMPORTRANGE copies already live skipped (id + mobile/name); in-sheet dupes skipped', plan.rows.length === 1 && plan.skippedLive === 2 && plan.skippedDup === 1 && plan.tabs[0].headerRow === 2 && plan.rows[0].admission_date === '2024-01-09' && plan.rows[0].total_fee === 5000, JSON.stringify(plan).slice(0, 300));
  const allowed = E.legacyAllowedEmailsV12159();
  check('B14 legacy allow-list = CMD + Meghna + Monika only', allowed.has(CMD) && allowed.has(MEGHNA) && allowed.has(MONIKA) && !allowed.has('counselor@x.in') && allowed.size <= 6);
  const combo = E.comboSqlV12159(E.DESK_QUERIES_V12159.student_support);
  check('B16 Ananya one-round-trip combo: 4 sub-selects, no inner query tags, never franchise SQL', /^\/\*q:v12159-in-combo\*\//.test(combo) && (combo.match(/\/\*q:/g) || []).length === 1 && ['adms', 'legacy', 'leads', 'tickets'].every((k) => combo.includes(`AS ${k}`)) && !/franchise_b2b_leads_v854/.test(combo));
  const comboPool = { query: async (sql) => (/q:v12159-in-combo/.test(sql) ? { rows: [{ adms: [], legacy: [{ student_name: 'Old Combo', enrolment_id: 'OLD-9', branch: 'RJ - Jaipur - Gopalpura' }], leads: [], tickets: [] }] } : { rows: [] }) };
  const viaCombo = await E.lookupDeskIsolatedV12159(comboPool, 'student_support', '9876500099', sets);
  const viaFallback = await E.lookupDeskIsolatedV12159({ query: async (sql) => (/q:v12159-in-combo/.test(sql) ? Promise.reject(new Error('42P01')) : { rows: /q:v12159-in-legacy/.test(sql) ? [{ student_name: 'Old Split', enrolment_id: 'OLD-8', branch: 'x' }] : [] }) }, 'student_support', '9876500099', sets);
  check('B17 combo rows used when answered; combo error falls back to per-query path', viaCombo.caller_type === 'LEGACY_STUDENT' && viaCombo.student_name === 'Old Combo' && viaFallback.caller_type === 'LEGACY_STUDENT' && viaFallback.student_name === 'Old Split');
  const C146 = require(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  check('B15 stage parser: comma list, trimmed, de-duplicated, capped', JSON.stringify(C146.parseStagesV12159('New, Interested,,New')) === '["New","Interested"]' && C146.parseStagesV12159(Array(30).fill(0).map((_, i) => 's' + i).join(',')).length === 20);

  // ------------------------------------------------------------------------------------------ C. routes
  console.log('\nC. Routes (in-memory pool)');
  const sqlLog = [];
  const pool = {
    query: async (sql, params) => {
      sqlLog.push(sql);
      if (/v12149-desks/.test(sql)) return { rows: [] };
      if (/v12149-hubs/.test(sql)) return { rows: [{ branch_name: 'RJ - Jaipur - Gopalpura' }] };
      if (/v12149-partners/.test(sql)) return { rows: [{ branch_code: 'RJ_KOTA_PARTNER_X', branch_name: 'RJ - Kota - Partner X', current_status: 'Active' }] };
      if (/v12159-in-fran/.test(sql)) return { rows: params[0] === '9549475000' ? [fran] : [] };
      if (/v12159-in-adm/.test(sql)) return { rows: params[0] === '9876500002' ? [admBO] : [] };
      if (/v12159-in-lead/.test(sql)) return { rows: [] };
      if (/v12159-in-legacy/.test(sql)) return { rows: [] };
      if (/v12159-in-tkt/.test(sql)) return { rows: [] };
      if (/v12159-legacy-mob/.test(sql)) return { rows: [{ archive_id: 7, enrolment_id: 'OLD-1', student_name: 'Old One', mobile_10: params[0], branch: 'B', course_name: 'C', admission_date: '2019-01-01', total_fee: 100, fee_paid: 100, balance: 0, status: '', source_tab: 'Samyak', source_row: 3 }] };
      if (/v12159-legacy-/.test(sql)) return { rows: [] };
      return { rows: [] };
    },
    connect: async () => ({ query: pool.query, release: () => {} })
  };
  const express = require(path.join(PORTAL, 'node_modules', 'express'));
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  const D = require(path.join(SERVER, 'samyak_v12149_bolna_desks_engine.js'));
  D.mountSamyakV12149BolnaDeskRoutes(app, { getPool: () => pool, env: { BOLNA_WEBHOOK_SECRET: 'test-secret-178' } });
  E.mountV12159Routes(app, { getPool: () => pool });
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, opts = {}) => {
    const headers = Object.assign({ 'content-type': 'application/json' }, opts.headers || {});
    if (opts.email) headers['x-test-email'] = opts.email;
    if (opts.as) headers['x-samyak-user'] = opts.as;
    const t0 = Date.now();
    const r = await fetch(base + url, { method, headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
    let j = null; try { j = await r.json(); } catch (_e) { j = null; }
    return { status: r.status, j, ms: Date.now() - t0, desk: r.headers.get('x-samyak-desk') };
  };
  const auth = { authorization: 'Bearer test-secret-178' };
  try {
    await new Promise((r) => setTimeout(r, 30));
    let r = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=9549475000&agent_id=${PRIYA}`, { headers: auth });
    check('C1 Priya + 9549475000 → FRANCHISE_LEAD "Manish Mittal" (<150 ms)', r.status === 200 && r.j.caller_type === 'FRANCHISE_LEAD' && r.j.lead_name === 'Manish Mittal' && r.ms < 150 && r.desk === 'franchise', JSON.stringify(r));
    sqlLog.length = 0;
    r = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=9549475000&agent_id=${ANANYA}`, { headers: auth });
    const ananyaSql = sqlLog.join('\n');
    check('C2 Ananya + 9549475000 → UNKNOWN, zero franchise name / notes / stage', r.status === 200 && r.j.caller_type === 'UNKNOWN' && !/Manish|Franchise note|Untouched/.test(JSON.stringify(r.j)) && !('lead_name' in r.j), JSON.stringify(r.j));
    check('C3 Ananya: franchise_b2b_leads_v854 never queried (SQL log)', !/franchise_b2b_leads_v854/.test(ananyaSql) && /v12159-in-adm/.test(ananyaSql) && /v12159-in-legacy/.test(ananyaSql) && /v12159-in-tkt/.test(ananyaSql), ananyaSql.slice(0, 300));
    sqlLog.length = 0;
    r = await call('POST', '/api/v12138/bolna/webhook/inbound-lookup', { headers: auth, body: { user_number: '+919876500002', agent_id: MEERA } });
    check('C4 Meera (POST, user_number) → Brand-Owned ENROLLED_STUDENT; no franchise / lead SQL', r.j.caller_type === 'ENROLLED_STUDENT' && r.j.student_name === 'Asha' && !/franchise_b2b_leads_v854|mumbai_leados_leads_v530/.test(sqlLog.join('\n')), JSON.stringify(r.j));
    sqlLog.length = 0;
    r = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?phone=9549475000&agent_id=${RIYA}`, { headers: auth });
    check('C5 Riya → UNKNOWN for a franchise-only number; franchise table never queried', r.j.caller_type === 'UNKNOWN' && !/franchise_b2b_leads_v854/.test(sqlLog.join('\n')) && Object.keys(r.j).sort().join() === ['branch_name', 'caller_type', 'city', 'course_interest', 'student_name'].sort().join());
    sqlLog.length = 0;
    r = await call('GET', '/api/v12138/bolna/webhook/inbound-lookup?contact_number=9549475000', { headers: auth });
    check('C6 missing agent_id → exactly { caller_type: UNKNOWN }, zero data SQL', JSON.stringify(r.j) === '{"caller_type":"UNKNOWN"}' && !/v12159-in-/.test(sqlLog.join('\n')));
    r = await call('GET', '/api/v12138/bolna/webhook/inbound-lookup?contact_number=9549475000&agent_id=deadbeef', { headers: auth });
    check('C7 unrecognised agent_id → { caller_type: UNKNOWN }', JSON.stringify(r.j) === '{"caller_type":"UNKNOWN"}');
    r = await call('GET', `/api/v12138/bolna/webhook/inbound-lookup?contact_number=9549475000&agent_id=${PRIYA}`);
    check('C8 no Bearer secret → 401 (auth still fails closed)', r.status === 401);

    r = await call('GET', '/api/v12159/legacy-students/search?q=9876500001', { email: CMD });
    check('C9 legacy search: CMD 200, read-only payload', r.status === 200 && r.j.readOnly === true && r.j.items.length === 1 && r.j.items[0].enrolmentId === 'OLD-1');
    r = await call('GET', '/api/v12159/legacy-students/search?q=9876500001', { email: MEGHNA });
    const rM = await call('GET', '/api/v12159/legacy-students/search?q=9876500001', { email: MONIKA });
    check('C10 legacy search: Meghna 200 + Monika 200', r.status === 200 && rM.status === 200);
    r = await call('GET', '/api/v12159/legacy-students/search?q=9876500001', { email: 'counselor@x.in' });
    check('C11 legacy search: any other role → 403', r.status === 403 && r.j.code === 'LEGACY_ARCHIVE_403_V12159');
    r = await call('GET', '/api/v12159/legacy-students/search?q=9876500001', {});
    check('C12 legacy search: signed-out → 401', r.status === 401);
    r = await call('GET', '/api/v12159/legacy-students/search?q=9876500001', { email: CMD, as: 'counselor@x.in' });
    check('C13 legacy search: CMD viewing-as a counselor → 403 (effective identity must qualify too)', r.status === 403);
    r = await call('POST', '/api/v12159/legacy-students/import?dry=1', { email: MEGHNA });
    check('C14 legacy import: CMD only (Meghna → 403)', r.status === 403);
    r = await call('GET', '/api/v12159/status', { email: 'counselor@x.in' });
    const rS = await call('GET', '/api/v12159/status', { email: MONIKA });
    check('C15 status: gate 178, legacyArchive false for counselor / true for Monika', r.j.gate === 178 && r.j.legacyArchive === false && rS.j.legacyArchive === true);
  } finally { server.close(); }

  // Stage filter + date range SQL on the real v12146 list builder (in-memory pool).
  const q146 = [];
  const pool146 = { query: async (sql, params) => { q146.push({ sql, params }); return /COUNT\(\*\)::int AS n/.test(sql) ? { rows: [{ n: 3 }] } : { rows: [] }; } };
  const S = { K: { table: 'franchise_b2b_leads_v854', created: 'created_at', search: () => 'TRUE' }, conds: ['TRUE'], params: [['dev@x.in']], pAl: '$1', qRaw: '', qDig: '', mobileOverride: false };
  try {
    S.K = C146.KINDS_V12146.franchise;
    await C146.listLeadsV12146(pool146, 'franchise', S, { view: 'ALL', sort: 'NEWEST', pageSize: 50, page: 1, stages: ['New', 'Interested'], createdFrom: '2026-12-01', createdTo: '2026-12-16', nowMs: Date.now() });
    const cnt = q146.find((x) => /list-count/.test(x.sql)) || { sql: '', params: [] };
    check('C16 multi-stage list SQL uses stage = ANY($n::text[]) with both stages bound', /COALESCE\(stage,''\) = ANY\(\$\d+::text\[\]\)/.test(cnt.sql) && cnt.params.some((p) => Array.isArray(p) && p.join() === 'New,Interested'), cnt.sql.slice(-300));
    check('C17 registration date range bound as IST dates (inclusive)', /AT TIME ZONE 'Asia\/Kolkata'\)::date >= \$\d+::date/.test(cnt.sql) && /::date <= \$\d+::date/.test(cnt.sql) && cnt.params.includes('2026-12-01') && cnt.params.includes('2026-12-16'));
    q146.length = 0;
    await C146.listLeadsV12146(pool146, 'retail', Object.assign({}, S, { K: C146.KINDS_V12146.retail }), { view: 'ALL', sort: 'SMART', pageSize: 50, page: 1, stages: ['New'], nowMs: Date.now() });
    check('C18 stage filter is franchise-only (Student Leads untouched — deferred by CMD)', !q146.some((x) => /= ANY\(\$\d+::text\[\]\)/.test(x.sql) && x.params.some((p) => Array.isArray(p) && p.join() === 'New')));
  } catch (e) { check('C16-18 list builder reachable', false, e && e.message); }
  const src146 = read(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  check('C19 stage facets route uses the same RBAC scope builder as the list', /app\.get\('\/api\/v12159\/franchise\/stage-facets', wrap\(async \(req, res\) => \{\s*const p = pool\(\);\s*const S = await buildScopeV12146\('franchise', req, deps, p\);\s*if \(S\.deny\) return deny\(res, S\.deny\);/.test(src146));

  console.log(`\nGate 178: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('Failures:\n - ' + failures.join('\n - ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
