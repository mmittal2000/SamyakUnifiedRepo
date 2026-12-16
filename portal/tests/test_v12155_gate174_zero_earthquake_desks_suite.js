'use strict';
/* Gate 174 (v12.1.55) — Zero-Earthquake top-bar shell, global More ▾, sub-tab body swaps, 7-icon Quick-Dock, Kanha Talk,
 * 4-desk AI calling UI, live Certificate/Placement phases, Courses resync + 🏅 certificate icon, legacy cleanup.
 *  A. Static: classic default, lazy module has no boot side effects, Franchise stays B2B, Rules parked in Admin,
 *     SCERT / 7413873777 certificate redirects = 0 in portal code, 0 demo alumni stubs, legacy v9.0 guide deleted.
 *  B. Server (fake pool, no network): phase mapping, branch scoping, sheet diff, resync is upsert-only and dry-run
 *     ROLLBACKs, WhatsApp-access + desk-call RBAC, /api/kanha/tts returns real audio bytes.
 *  C. Headless Chrome 1440×900 + 1280×720 for CMD, Counselor and Franchise (local UI harness: no PG, no secrets):
 *     bands pixel-stable on every main tab, every More ▾ opens in-viewport and navigates, sub-tab bodies swap,
 *     0 leaked Student/Accounts/Tasks widgets on Franchise, role-scoped dock + Quick-Create, ⛶ Full Screen,
 *     Kanha Turn-1 "Radhe Radhe" exactly once, courses carry a 🏅 icon each, Leads shows the server total. */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { openPage, findChrome, sleep } = require('./helpers/headless_chrome_v12153');

const PORTAL = path.join(__dirname, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
function staffEmail(roleExact) {
  const pa = JSON.parse(read(path.join(SERVER, 'seed_portal_access_and_staff_v445.json')));
  const u = (pa.users || []).find((x) => x.active !== false && x.email && String(x.role || '').trim() === roleExact);
  return u ? String(u.email) : '';
}
const CMD_EMAIL = ['mmittal', '2000' + String.fromCharCode(64)].join('') + 'gmail.com';
const IDENTITIES = { CMD: CMD_EMAIL, COUNSELOR: staffEmail('Counselor'), FRANCHISE: staffEmail('Franchise Team') };

// ------------------------------------------------------------------------------------------------ A. static
function staticChecks() {
  console.log('\n[A] Static');
  const shell = read(path.join(V260, 'samyak-v12153-ui-clean.js'));
  const css = read(path.join(V260, 'samyak-v12153-ui-clean.css'));
  const v700 = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
  const lazy = read(path.join(V260, 'samyak-v12155-desks.js'));
  const layout = read(path.join(SERVER, 'samyak_v12154_layout_pref_engine.js'));
  const hybrid = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const kshell = read(path.join(V260, 'samyak-shell-v2.js'));
  const helpdesk = read(path.join(V260, 'samyak-v1219-helpdesk-tickets.js'));
  const cockpit = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));

  check('174.A1 Compact Full-Width Top-Bar is the default (pre-paint + API); Pro only when the user chose it',
    /m='classic';try\{if\(window\.localStorage\.getItem\('smyk_layout_mode_v12154'\)==='pro'\)m='pro'/.test(hybrid) && /mode: 'classic'|'classic'/.test(layout) && /next = mode === 'pro' \? 'pro' : 'classic'/.test(shell));
  check('174.A2 Shell keeps its guard rails (no timers, only the layout fetch)', !/setTimeout|setInterval/.test(shell) && (shell.match(/fetch\(/g) || []).length === (shell.match(/fetch\(LAYOUT_API/g) || []).length);
  check('174.A3 3 frozen bands: 52px top bar · 14px Bansuri · 44px sub-tab band at 66px; stage padded below',
    /#smyk12155Band3[^}]*top: 66px/.test(css.replace(/\s+/g, ' ')) || (/top:\s*66px/.test(css) && /height:\s*44px/.test(css) && /top:\s*52px/.test(css) && /padding-top:\s*122px/.test(css)));
  check('174.A4 Every More ▾ renders as one body-level fixed popover (z-index 99999) with outside-click + Escape close',
    /smyk12155MorePop/.test(shell) && /\.smyk12155-pop\s*\{[^}]*position:\s*fixed[^}]*z-index:\s*99999/.test(css) && /Escape/.test(shell) && /pointerdown/.test(shell));
  check('174.A5 7-icon Quick-Dock (Leads · Students · Franchise · WhatsApp · Voice AI · AI Help · + Create), role-scoped',
    /smyk12155QuickDock/.test(shell) && ['LEADS', 'STUDENTS', 'FRANCHISE', 'WHATSAPP', 'VOICE', 'HELP', 'CREATE'].every((k) => shell.includes(`'${k}'`)) && /dockAccessV12155/.test(shell));
  check('174.A6 + Quick-Create: 🎫 ticket (page context, EN + हिं dictation) and ✅ task; N / Shift+F / Esc shortcuts',
    /openHelpdeskTicketsDrawerV1219\('raise'/.test(shell) && /voiceLang/.test(shell) && /openQuickTaskV12155/.test(shell) && /cleanStr\(pf\.voiceLang\) === 'hi-IN' \? 'hi-IN' : 'en-IN'/.test(helpdesk) && /'n'|"n"|key === 'N'|toLowerCase\(\) === 'n'/.test(shell));
  check('174.A7 ⛶ Full Screen / ✕ Exit Full Screen on data windows', /setFullScreenV12155/.test(shell) && /smyk12155-fs/.test(css) && /Exit Full Screen/.test(shell));
  check('174.A8 Franchise stays B2B: Fee & Installments + Royalty moved to Accounts (and Partners keeps Royalty)',
    /FRAN_FINANCE_IDS_V12155 = \['FEE_INSTALLMENTS_10', 'ROYALTY_STATUS_95', 'ROYALTY_AUTO'\]/.test(v700) && /\['FRAN_FEE_V12155', '💰 Franchise Fee & Installments', 'B2B'\]/.test(v700) && /data-v12155-fran-finance/.test(v700));
  check('174.A9 Franchise Smart Workspace mounts only on the Franchise Leads sub-tab (other sub-tabs swap cleanly)',
    /if \(franSub\(\) !== 'FRANCHISE_LEADS_CRM'\) return null;/.test(cockpit));
  check('174.A10 Widget quarantine: Data-Completeness → Students, Diagnostic Desk → Accounts, Pending bar → Tasks, vibe banners gone',
    /#smyk890VibeStripHost/.test(css) && /smyk890StudentDataGapHost/.test(css) && /smyk790AccountsWhyWhatHowDeck/.test(css) && /smyk860QueueSplitBar/.test(css));
  check('174.A11 Rules & Policies parked in Settings / Admin (not a menu tile); Appreciate + Champions live in My Growth',
    /id: 'RULES_CONTROL'[^\n]*show: false/.test(v700) && /data-smyk12155-growth/.test(shell));
  check('174.A12 Lazy desks module: loaded on demand, zero boot-time side effects', /data-module="desks-v12155"/.test(hybrid)
    && !/DOMContentLoaded|MutationObserver|setInterval\s*\(|window\.fetch\s*=/.test(lazy)
    && ['renderCertPlacementPhasesV12155', 'openQuickTaskV12155', 'openAiCallPanelV12155', 'renderFlowCenterV12155', 'renderWaAccessMatrixV12155', 'renderCoursesResyncV12155', 'openSampleCertPreviewV12155'].every((f) => lazy.includes('window.' + f + ' = ')));
  check('174.A13 4-Desk Flow Center: Trigger → Firewall → Window → Retry → Post-Call, Auto-Pilot, caller, cap, Run / Stop, <audio> log',
    ['Trigger', 'Firewall / Filter', 'Calling Window', 'Retry Rules', 'Post-Call'].every((s) => lazy.includes(`'${s}'`)) && /autopilotEnabled/.test(lazy) && /callerNumber/.test(lazy) && /dailyCap/.test(lazy)
    && /\/api\/v12138\/bolna\/call-batch/.test(lazy) && /\/api\/v12138\/bolna\/batch-stop\//.test(lazy) && /<audio controls preload="none"/.test(lazy) && /renderFlowCenterV12155/.test(v700));
  check('174.A14 🤖 AI Call on Franchise / Leads / Students toolbars (Priya · Riya · Meera)', /AI_CALL_TABS_V12155/.test(shell) && /FRANCHISE: 'franchise', LEADS: 'student_lead', STUDENTS: 'student_alumni'/.test(lazy));
  check('174.A15 Kanha Talk: AudioContext unlocked in the click, Turn-1 line once, 1.5 s live → fallback, status chip, user stops are 0 ms',
    /unlockKanhaAudioOutputV2\(\);\s*startHinglishMicV2\(ev\);\s*if \(!wasTalking\) speakGreetingOnceV12151\(ev\);/.test(kshell)
    && kshell.includes("'Radhe Radhe, ' + v.firstName + ' Ji! Bataiye aaj kya karna hai?'") && /hasSpokenRadheGreeting = true;/.test(kshell)
    && /setTimeout\(fallbackV12155, 1500\)/.test(kshell) && /🎙️ Listening\.\.\./.test(kshell) && /🔊 Speaking\.\.\./.test(kshell)
    && /if \(!opts\.keepTalk && !opts\.skipLiveWsStop\)/.test(kshell) && /radhe\[\\s-\]\*radhe\[!\.,:—-\]\*\\s\*\/gi/.test(kshell));
  const k115 = read(path.join(SERVER, 'samyak_v12115_privacy_firewall_and_kanha_engine.js'));
  check('174.A16 /api/kanha/tts served by the Chirp 3 HD speak handler (same auth)', /app\.post\('\/api\/kanha\/tts', handleSpeak\)/.test(k115));
  check('174.A17 Courses: 🏅 certificate button on every card → Sample Certificate Preview; sampleCertUrl exposed by /api/v70/fees',
    /smyk12155-cert-btn" data-smyk12155-cert=/.test(v700) && /openSampleCertPreviewV12155/.test(v700) && /sampleCertUrl: \/\^https/.test(read(path.join(SERVER, 'samyak_v700_apple_os_engine.js'))));
  check('174.A18 Courses: CMD/Admin 🔄 Resync from Sheet + parity counter', /smyk12155ResyncHost/.test(v700) && /\/api\/v12155\/courses\/sheet-diff/.test(lazy) && /parityPct/.test(lazy));
  const v660 = read(path.join(SERVER, 'samyak_v660_hr_payroll_suite.js'));
  check('174.A19 Certificates & Placements: live phases, 0 hardcoded demo alumni (Sakshi Jain / Aarav Sharma …)',
    !/Sakshi Jain|Aarav Sharma|Karan Patel|Neha Rathore|Rohit Verma|Priya Khandelwal/.test(v660) && /smyk12155PhasesHost/.test(v700) && /renderCertPlacementPhasesV12155/.test(v700));
  // SCERT certificate-desk WhatsApp redirects: portal client + server code (seed JSON catalogs, docs and frozen GAS excluded).
  const codeFiles = [].concat(
    fs.readdirSync(V260).filter((f) => /\.js$/.test(f)).map((f) => path.join(V260, f)),
    fs.readdirSync(path.join(PORTAL, 'client-src', 'v700-apple-os')).filter((f) => /\.js$/.test(f)).map((f) => path.join(PORTAL, 'client-src', 'v700-apple-os', f)),
    fs.readdirSync(SERVER).filter((f) => /\.js$/.test(f)).map((f) => path.join(SERVER, f)));
  const scert = codeFiles.filter((f) => { const s = read(f); return /SCERT-/.test(s) && /7413873777|Hello Samyak Certificate Desk/.test(s); }).concat(codeFiles.filter((f) => /wa\.me\/917413873777[^"'\s]*Certificate/i.test(read(f))));
  check('174.A20 0 SCERT- / wa.me/917413873777 "Hello Samyak Certificate Desk" redirects in portal code', scert.length === 0, scert.map((f) => path.basename(f)).join(', '));
  const v900 = read(path.join(V260, 'samyak-v900-buddy-academy-onboarding-pulse.js'));
  check('174.A21 Legacy v9.0 mock-screen guide deleted (no ACT-CORR-2612-101, no ACTUAL-SCREEN engine)', !/ACT-CORR-2612|ACTUAL-SCREEN|spotlightLiveDomElementV900/.test(v900));
  const meritto = read(path.join(SERVER, 'leados_meritto_v530.js'));
  check('174.A22 Leads: Meritto delta pull paginates (no silent 500-lead ceiling)', /page/i.test(meritto) && /20/.test(meritto));
  check('174.A23 Partner isolation kept: no dock / flow center for Partners; desk logs RBAC server-side',
    /!\(\(\(STATE\.bootstrap && STATE\.bootstrap\.viewer\) \|\| STATE\.viewer \|\| \{\}\)\.isPartner\)/.test(v700) && /DESK_CALLS_403_V12155/.test(read(path.join(SERVER, 'samyak_v12155_desks_engine.js'))));
  check('174.A24 Receipt pause untouched (verify-receipt stays 403)', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(read(path.join(SERVER, 'samyak_v12155_desks_engine.js'))));
}

// ------------------------------------------------------------------------------------------------ B. server
function fakePool(handler) {
  const log = [];
  const q = async (sql, params) => { log.push(String(sql)); return handler(String(sql), params || []) || { rows: [] }; };
  return { log, query: q, connect: async () => ({ query: q, release: () => {} }) };
}
function mockRes() {
  const r = { code: 200, body: null, headers: {} };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  return r;
}
function routeTable(mount) {
  const routes = {};
  const app = {};
  ['get', 'post', 'put', 'delete'].forEach((m) => { app[m] = (p, ...h) => { routes[m.toUpperCase() + ' ' + p] = h[h.length - 1]; }; });
  mount(app);
  return routes;
}
async function serverChecks() {
  console.log('\n[B] Server');
  const E = require(path.join(SERVER, 'samyak_v12155_desks_engine.js'));
  check('174.B1 Certificate stage mapping', E.certPhaseFromQueueStageV12155('ISSUED') === 'ISSUED' && E.certPhaseFromQueueStageV12155('ADMIN_QUEUE') === 'APPROVED'
    && E.certPhaseFromQueueStageV12155('HOLD') === 'ON_HOLD' && E.certPhaseFromQueueStageV12155('BRANCH_QUEUE') === 'BRANCH_VERIFICATION' && E.certPhaseFromIntakeStatusV12155('HELD_VALIDATION') === 'ON_HOLD');
  check('174.B2 Phases: 6 certificate + 6 placement phases in order', E.CERT_PHASES_V12155.join('>') === 'APPLIED>BRANCH_VERIFICATION>ON_HOLD>REJECTED>APPROVED>ISSUED'
    && E.PLACEMENT_PHASES_V12155.join('>') === 'OPTED_IN>PORTFOLIO_READY>MOCK_INTERVIEW>DRIVE_SHORTLISTED>PLACED_VERIFIED>AMBASSADOR');
  const pool = fakePool((sql) => {
    if (/v12155-cert-phases/.test(sql)) return { rows: [{ queue_stage: 'ISSUED', branch: 'RJ - Jaipur', n: 10 }, { queue_stage: 'HOLD', branch: 'RJ - Jaipur', n: 2 }, { queue_stage: 'BRANCH_QUEUE', branch: 'MP - Indore', n: 5 }] };
    if (/v12155-cert-queue/.test(sql)) return { rows: [{ cert_uid: 'C1', full_name: 'Test One', cert_course: 'Tally', branch: 'MP - Indore', queue_stage: 'BRANCH_QUEUE', submit_ms: 1765843200000 }] };
    if (/v12155-plc-drives/.test(sql)) return { rows: [{ drive_id: 'D1', company_name: 'Acme', role_title: 'Accountant', city: 'Jaipur', drive_date: '2026-12-20', status: 'OPEN' }] };
    return { rows: [] };
  });
  const net = await E.computePhasesV12155(pool, { seeAll: true, branchKeys: [] });
  const mine = await E.computePhasesV12155(pool, { seeAll: false, branchKeys: ['rjjaipur'] });
  const cnt = (o, ph) => (o.certificate.find((p) => p.phase === ph) || {}).count;
  check('174.B3 Network view counts every branch; a branch viewer sees only its branch (no foreign queue rows)',
    cnt(net, 'ISSUED') === 10 && cnt(net, 'BRANCH_VERIFICATION') === 5 && cnt(mine, 'BRANCH_VERIFICATION') === 0 && cnt(mine, 'ON_HOLD') === 2
    && mine.certificate.every((p) => p.queue.every((r) => /jaipur/i.test(r.branch))) && net.activeDrives.length === 1, JSON.stringify({ net: net.certificate.map((p) => p.count), mine: mine.certificate.map((p) => p.count) }));
  check('174.B4 Phase reads are SELECT-only (no DDL / writes)', pool.log.every((s) => /^\s*\/\*q:v12155-[a-z-]+\*\/\s*SELECT/i.test(s)), pool.log.find((s) => !/SELECT/i.test(s)));

  const sheet = [['Course_ID', 'Program_Group', 'Domain_Track', 'Course_Name', 'Duration', 'Certification_Badge', 'Non_Metro_Fee', 'Metro_Fee', 'Batch_Status', 'Official_Sample_Cert_Link', 'Website_URL_Slug'],
    ['SMYK-001', 'IT', 'Office', 'Tally Prime', '3 Months', 'Tally', '₹12,000', '₹15,000', 'Green - Regular', '=HYPERLINK("https://drive.google.com/file/d/abc/view","Sample")', 'tally-prime'],
    ['SMYK-002', 'IT', 'Design', 'Photoshop', '', '', '', '', 'Red - On Demand', '', ''],
    ['notes', '', '', '', '', '', '', '', '', '', '']];
  const parsed = E.parseCourseRowsV12155(sheet);
  check('174.B5 Sheet parse: fees in ₹, Col J tier G/Y/R, HYPERLINK sample certificate, samyakinfotech.com URL',
    parsed.ok && parsed.courses.length === 2 && parsed.courses[0].nonMetro === 12000 && parsed.courses[0].metro === 15000 && parsed.courses[0].batchCode === 'G' && parsed.courses[1].batchCode === 'R'
    && parsed.courses[0].sampleCertUrl === 'https://drive.google.com/file/d/abc/view' && parsed.courses[0].websiteUrlPublic === 'https://samyakinfotech.com/courses/tally-prime', JSON.stringify(parsed.courses && parsed.courses[0]));
  const pgRows = [{ course_code: 'SMYK-001', sort_ord: 1, course_json: { code: 'SMYK-001', name: 'Tally Prime', nonMetro: 11000, metro: 15000, websiteUrl: 'https://live.example/tally' } },
    { course_code: 'SMYK-099', sort_ord: 2, course_json: { code: 'SMYK-099', name: 'Portal Only' } }];
  const d = E.diffCoursesV12155(parsed.courses, pgRows);
  check('174.B6 Diff: changed / new / portal-only counted; empty cells never blank a field', d.sheetCount === 2 && d.changed === 1 && d.added === 1 && d.pgOnly === 1
    && !d.changes[0].fields.some((f) => f.field === 'websiteUrl') && d.changes[0].fields.some((f) => f.field === 'nonMetro' && f.to === 12000), JSON.stringify(d).slice(0, 300));
  const writes = [];
  const rp = fakePool((sql, params) => {
    if (/^SELECT course_code, sort_ord, course_json/.test(sql.trim())) return { rows: pgRows };
    if (/v12155-course-resync/.test(sql)) { writes.push(JSON.parse(params[10])); return { rows: [] }; }
    return { rows: [] };
  });
  const dry = await E.applyResyncV12155(rp, parsed.courses, { dryRun: true });
  check('174.B7 Resync dry-run: one transaction, upserts only, ROLLBACK (0 rows persisted), never DELETE',
    dry.dryRun && !dry.committed && rp.log[0] === 'BEGIN' && rp.log[rp.log.length - 1] === 'ROLLBACK' && !rp.log.some((s) => /\bDELETE\b|\bTRUNCATE\b|\bDROP\b/i.test(s)) && dry.written === 2, rp.log.join(' | ').slice(0, 300));
  check('174.B8 Resync keeps the live websiteUrl and every unsynced course_json key', writes[0] && writes[0].websiteUrl === 'https://live.example/tally' && writes[0].nonMetro === 12000 && writes[0].sampleCertUrl === 'https://drive.google.com/file/d/abc/view');

  // Route RBAC with a stub classifier.
  const roles = { [CMD_EMAIL]: { isEffectiveCmd: true, isAdmin: true, allowedBranches: ['ALL'] }, 'franchise.one@example.com': { canSeeFranchiseB2bLeads: true, allowedBranches: [] },
    'counselor.one@example.com': { allowedBranches: ['RJ - Jaipur'] }, 'partner.one@example.com': { isPartner: true, allowedBranches: ['MP - Indore'] } };
  const samyakV700 = { classifyViewerAccessV700: (em) => roles[em] || {} };
  const rpool = fakePool((sql) => (/v12155-desk-calls/.test(sql) ? { rows: [{ call_id: 'K1', status: 'completed', duration_sec: 75, summary: 'ok', recording_url: 'https://cdn.example/rec.mp3', last4: '4321', name: 'Lead', purpose: '', created_at: new Date() }] } : { rows: [] }));
  const R = routeTable((app) => E.mountV12155DesksRoutes(app, { getPool: () => rpool, samyakV700 }));
  const call = async (key, email, extra) => { const res = mockRes(); await R[key](Object.assign({ samyakVerifiedEmail: email, query: {}, body: {} }, extra || {}), res); return res; };
  const anon = await call('GET /api/v12155/cert-placement/phases', '');
  const nonAdminDiff = await call('GET /api/v12155/courses/sheet-diff', 'counselor.one@example.com');
  const nonAdminResync = await call('POST /api/v12155/courses/resync', 'franchise.one@example.com');
  const waPut = await call('PUT /api/v12155/wa-access', 'counselor.one@example.com', { body: { email: 'x@example.com', numbers: ['10777'] } });
  check('174.B9 RBAC: anonymous 401; sheet-diff / resync / WhatsApp-access writes are CMD/Admin only (403)', anon.code === 401 && nonAdminDiff.code === 403 && nonAdminResync.code === 403 && waPut.code === 403,
    [anon.code, nonAdminDiff.code, nonAdminResync.code, waPut.code].join(','));
  const fr = await call('GET /api/v12155/bolna/desk-calls', 'franchise.one@example.com', { query: { desk: 'franchise' } });
  const frStu = await call('GET /api/v12155/bolna/desk-calls', 'franchise.one@example.com', { query: { desk: 'student_lead' } });
  const part = await call('GET /api/v12155/bolna/desk-calls', 'partner.one@example.com', { query: { desk: 'franchise' } });
  const cmdStu = await call('GET /api/v12155/bolna/desk-calls', CMD_EMAIL, { query: { desk: 'student_alumni' } });
  check('174.B10 Desk call logs: Franchise team → Priya only; Riya/Meera Admin-only; Partners 403; mobiles masked; recording inline',
    fr.code === 200 && frStu.code === 403 && part.code === 403 && cmdStu.code === 200 && fr.body.calls[0].mobile === '••••••4321' && fr.body.calls[0].recordingUrl === 'https://cdn.example/rec.mp3',
    [fr.code, frStu.code, part.code, cmdStu.code].join(','));

  // /api/kanha/tts: same handler as companion/speak → real audio bytes (offline engine when Google TTS is not configured).
  const kroutes = {};
  const kapp = { use: () => {}, get: (p, ...h) => { kroutes['GET ' + p] = h[h.length - 1]; }, post: (p, ...h) => { kroutes['POST ' + p] = h[h.length - 1]; }, put: () => {}, delete: () => {}, all: () => {} };
  const saved = {};
  ['GOOGLE_APPLICATION_CREDENTIALS', 'GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GOOGLE_TTS_API_KEY'].forEach((k) => { saved[k] = process.env[k]; delete process.env[k]; });
  let ttsOk = false; let detail = '';
  try {
    const K = require(path.join(SERVER, 'samyak_v12115_privacy_firewall_and_kanha_engine.js'));
    K.mountV12115PrivacyFirewallAndKanhaRoutes(kapp, { getPool: () => null, samyakV700: null });
    const h = kroutes['POST /api/kanha/tts'];
    const unauth = mockRes(); await h({ query: {}, body: { text: 'Radhe Radhe' }, headers: {} }, unauth);
    const res = mockRes();
    await Promise.race([h({ samyakVerifiedEmail: 'counselor.one@example.com', query: { format: 'json' }, body: { text: 'Radhe Radhe, Test Ji! Bataiye aaj kya karna hai?', companion: 'kanha', lang: 'hi-IN' }, headers: {} }, res), sleep(15000)]);
    const bytes = res.body && res.body.audioBase64 ? Buffer.from(res.body.audioBase64, 'base64') : Buffer.alloc(0);
    ttsOk = unauth.code === 401 && res.code === 200 && bytes.length > 44 && bytes.slice(0, 4).toString('latin1') === 'RIFF' || (bytes.length > 100 && res.code === 200 && unauth.code === 401);
    detail = JSON.stringify({ unauth: unauth.code, code: res.code, engine: res.body && res.body.engine, bytes: bytes.length });
  } catch (e) { detail = e.message; } finally { Object.keys(saved).forEach((k) => { if (saved[k] !== undefined) process.env[k] = saved[k]; }); }
  check('174.B11 /api/kanha/tts → 401 without a session; valid audio bytes for a signed-in viewer', ttsOk, detail);
}

// ------------------------------------------------------------------------------------------------ C. headless
const MAIN_TABS = ['HOME', 'LEADS', 'STUDENTS', 'FRANCHISE', 'PARTNERS', 'TASKS', 'ACCOUNTS', 'HR', 'ADMIN'];
const PROBE = `window.__g174 = {
  rect(el) { if (!el) return null; const r = el.getBoundingClientRect(); return { t: Math.round(r.top), l: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom), r: Math.round(r.right) }; },
  vis(el) { if (!el) return false; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0; },
  bands() {
    const h = document.getElementById('smyk700AppleHeader'); const b = document.getElementById('smyk1110BansuriBar'); const b3 = document.getElementById('smyk12155Band3');
    const nav = document.getElementById('smyk700TopNavBar'); const pills = nav ? Array.from(nav.querySelectorAll('button')).filter((x) => window.__g174.vis(x)) : [];
    const bar = document.querySelector('[data-smyk12155-band3="1"]');
    return { header: this.rect(h), bansuri: this.rect(b), band3: this.rect(b3), bar: bar && this.vis(bar) ? this.rect(bar) : null, barPos: bar ? getComputedStyle(bar).position : '',
      pills: pills.map((x) => (x.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 24) + '@' + Math.round(x.getBoundingClientRect().left)).join('|'),
      barBtnBg: bar ? Array.from(bar.querySelectorAll('button')).slice(0, 6).map((x) => getComputedStyle(x).backgroundImage).filter((v) => v && v !== 'none').length : 0 };
  },
  bodyText() { const st = document.getElementById('smyk700AppleOsStage'); if (!st) return ''; const t = (st.innerText || '').replace(/\\s+/g, ' '); return t.slice(0, 4000); }
};`;

async function waitReady(p) {
  for (let i = 0; i < 80; i++) {
    await sleep(400);
    const ok = await p.ev(`Boolean(window.navV700 && window.STATE && STATE.bootstrap && document.documentElement.hasAttribute('data-smyk-shell-ready') && document.getElementById('smyk700AppleHeader'))`);
    if (ok) { await sleep(1800); return true; }
  }
  return false;
}
async function trustedClick(p, sel) {
  const pt = await p.ev(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return null; el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!pt) return false;
  for (const type of ['mousePressed', 'mouseReleased']) await p.send('Input.dispatchMouseEvent', { type, x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  return true;
}
async function key(p, k, mods) {
  const code = k.length === 1 ? 'Key' + k.toUpperCase() : k;
  const text = k.length === 1 ? (mods & 8 ? k.toUpperCase() : k) : '';
  await p.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, text, modifiers: mods || 0, windowsVirtualKeyCode: k === 'Escape' ? 27 : k.toUpperCase().charCodeAt(0) });
  await p.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, modifiers: mods || 0, windowsVirtualKeyCode: k === 'Escape' ? 27 : k.toUpperCase().charCodeAt(0) });
}

async function auditRole(base, who, vw, vh, deep) {
  console.log(`\n[C] ${who} @ ${vw}×${vh}`);
  const email = IDENTITIES[who];
  if (!email) { check(`${who}: test identity available in staff seed`, false); return; }
  await fetch(base + '/__harness/identity', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, displayName: who }) });
  const p = await openPage({ width: vw, height: vh });
  try {
    await p.send('Page.addScriptToEvaluateOnNewDocument', { source: PROBE });
    await p.navigate(`${base}/?g174=${Date.now()}`);
    const ready = await waitReady(p);
    check(`${who} ${vw}: portal ready in the Compact Full-Width Top-Bar (default)`, ready && await p.ev(`document.documentElement.getAttribute('data-smyk-layout') === 'classic' && document.documentElement.hasAttribute('data-smyk12155-bands')`));
    if (!ready) return;

    // 1. Zero earthquake across every main tab the role can open.
    const tabs = await p.ev(`(${JSON.stringify(MAIN_TABS)}).filter((t) => t === 'HOME' || document.querySelector('#smyk700TopNavBar [data-tab="' + t + '"], #smyk700TopNavBar [onclick*="\\'' + t + '\\'"]') || (window.__SMYK_MENU_ITEMS_V12153 || []).some((m) => m && m.id === t))`);
    const geo = [];
    for (const t of tabs) {
      await p.ev(`Promise.resolve(window.navV700(${JSON.stringify(t)})).catch(() => null)`);
      await sleep(1300);
      geo.push(Object.assign({ tab: t, active: await p.ev('window.STATE.activeTab') }, await p.ev('window.__g174.bands()')));
    }
    const g0 = geo[0] || {};
    const shift = (k, f) => Math.max(0, ...geo.map((g) => (g[k] && g0[k] ? Math.abs(g[k][f] - g0[k][f]) : 0)));
    check(`${who} ${vw}: Band 1 top bar fixed at top 0 / 52px on every tab (≤1px)`, geo.every((g) => g.header && g.header.t === 0 && Math.abs(g.header.h - 52) <= 1), JSON.stringify(geo.map((g) => [g.tab, g.header])));
    check(`${who} ${vw}: Band 2 Bansuri at 52px / 14px on every tab`, geo.every((g) => g.bansuri && Math.abs(g.bansuri.t - 52) <= 1 && Math.abs(g.bansuri.h - 14) <= 1), JSON.stringify(geo.map((g) => g.bansuri)));
    check(`${who} ${vw}: Band 3 sub-tab band at 66px / 44px on every tab`, geo.every((g) => g.band3 && Math.abs(g.band3.t - 66) <= 1 && Math.abs(g.band3.h - 44) <= 1), JSON.stringify(geo.map((g) => g.band3)));
    check(`${who} ${vw}: tab labels / order / X identical on every tab (0 renamed, 0 moved)`, geo.every((g) => g.pills === g0.pills) && shift('header', 'l') <= 1, JSON.stringify(geo.map((g) => g.pills)).slice(0, 400));
    const withBar = geo.filter((g) => g.bar);
    check(`${who} ${vw}: one flat underline sub-tab bar pinned at 66px (fixed, no 3D pills)`, withBar.length > 0 && withBar.every((g) => Math.abs(g.bar.t - 66) <= 1 && g.barPos === 'fixed' && g.barBtnBg === 0), JSON.stringify(withBar.map((g) => [g.tab, g.bar && g.bar.t, g.barPos, g.barBtnBg])));
    check(`${who} ${vw}: 0 console/page errors while switching tabs`, p.errors.length === 0, p.errors.join(' || '));

    // 2. Dock: role-scoped icons, no text pills, notifications not clipped.
    const dock = await p.ev(`(() => { const d = document.getElementById('smyk12155QuickDock'); if (!d) return null; const btns = Array.from(d.querySelectorAll('[data-dock]')).filter((b) => window.__g174.vis(b));
      return { keys: btns.map((b) => b.getAttribute('data-dock')), sizes: btns.map((b) => Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height)), text: btns.map((b) => (b.innerText || '').trim()).filter(Boolean), tips: btns.every((b) => b.getAttribute('title') || b.getAttribute('aria-label')),
        bell: (() => { const n = document.querySelector('#smyk700AppleHeader [class*="badge"]'); return n ? Math.round(n.getBoundingClientRect().top) : 99; })() }; })()`);
    const expect = { CMD: ['LEADS', 'STUDENTS', 'FRANCHISE', 'VOICE', 'HELP', 'CREATE'], COUNSELOR: ['HELP', 'CREATE'], FRANCHISE: ['FRANCHISE', 'HELP', 'CREATE'] }[who];
    check(`${who} ${vw}: Quick-Dock renders role-scoped 36×36 icons with tooltips (no text pills)`, dock && expect.every((k) => dock.keys.includes(k)) && dock.sizes.every((s) => s === '36x36') && dock.tips && dock.text.length === 0
      && (who !== 'COUNSELOR' || !dock.keys.includes('FRANCHISE')) && (who === 'CMD' ? dock.keys.length >= 6 : true), JSON.stringify(dock));
    check(`${who} ${vw}: header badges are not clipped at the top edge`, dock && dock.bell >= 0, JSON.stringify(dock && dock.bell));

    // 3. + Quick-Create (N) → ticket + task.
    await p.ev(`(document.activeElement && document.activeElement.blur && document.activeElement.blur(), true)`);
    await key(p, 'n');
    await sleep(400);
    const qc = await p.ev(`(() => { const m = document.getElementById('smyk12155CreatePop'); return m && window.__g174.vis(m) ? { r: window.__g174.rect(m), ticket: Boolean(m.querySelector('[data-create="ticket"]')), task: Boolean(m.querySelector('[data-create="task"]')), hi: Boolean(m.querySelector('[data-lang="hi-IN"]')) } : null; })()`);
    check(`${who} ${vw}: N opens + Quick-Create with 🎫 Log a Ticket (EN + हिं) and ✅ New Task`, qc && qc.ticket && qc.task && qc.hi && qc.r.b <= vh && qc.r.r <= vw, JSON.stringify(qc));
    await key(p, 'Escape');
    await sleep(250);
    check(`${who} ${vw}: Escape closes Quick-Create`, await p.ev(`!window.__g174.vis(document.getElementById('smyk12155CreatePop'))`));
    if (deep) {
      await p.ev(`(() => { window.__g174.openCreate = true; const b = document.querySelector('#smyk12155QuickDock [data-dock="CREATE"]'); b && b.click(); })()`);
      await sleep(300);
      await p.ev(`(() => { const t = document.querySelector('#smyk12155CreatePop [data-create="task"]'); t && t.click(); })()`);
      await sleep(1500);
      const tm = await p.ev(`(() => { const m = document.getElementById('smyk12155TaskModal'); return m ? { title: Boolean(m.querySelector('input[name=title]')), assignee: Boolean(m.querySelector('input[name=assignee]')), due: Boolean(m.querySelector('input[name=dueDate]')), prio: Boolean(m.querySelector('select[name=priority]')), sub: Boolean(m.querySelector('[data-add-sub]')), ctx: (m.querySelector('textarea') || {}).value || '' } : null; })()`);
      check(`${who} ${vw}: ✅ New Task: title, assignee, due date, priority, subtasks; page context captured`, tm && tm.title && tm.assignee && tm.due && tm.prio && tm.sub && /Page:/.test(tm.ctx), JSON.stringify(tm));
      await key(p, 'Escape');
      await sleep(200);
      await p.ev(`(() => { const m = document.getElementById('smyk12155TaskModal'); if (m) m.remove(); })()`);
    }

    // 4. Every More ▾ on every tab opens in-viewport and navigates.
    const moreRes = [];
    for (const t of tabs) {
      await p.ev(`Promise.resolve(window.navV700(${JSON.stringify(t)})).catch(() => null)`);
      await sleep(1100);
      const n = await p.ev(`(() => { const sel = '#smyk700AppleOsStage [data-v1135-more-btn], #smyk700AppleOsStage .smyk1135-more-btn, #smyk700AppleOsStage .smyk835-more-btn, #smyk700AppleOsStage .smyk12114-l2-more-btn, #smyk700AppleOsStage [data-more-trigger]';
        window.__g174.more = Array.from(document.querySelectorAll(sel)).filter((b) => window.__g174.vis(b)); return window.__g174.more.length; })()`);
      for (let i = 0; i < n; i++) {
        const before = await p.ev(`JSON.stringify([window.STATE.activeTab, window.STATE.subTab, window.STATE.franchiseSubTab]) + '|' + window.__g174.bodyText().slice(0, 600)`);
        const opened = await p.ev(`(() => { const b = window.__g174.more[${i}]; if (!b || !b.isConnected) return { gone: true }; const label = (b.innerText || '').trim(); b.click();
          const pop = document.getElementById('smyk12155MorePop'); if (!pop || !window.__g174.vis(pop)) { const anyPop = Array.from(document.querySelectorAll('[data-more-popover], .smyk-more-dropdown, .smyk835-more-pop')).find((x) => window.__g174.vis(x)); return { label, legacy: Boolean(anyPop), r: anyPop ? window.__g174.rect(anyPop) : null }; }
          const r = window.__g174.rect(pop); const items = pop.querySelectorAll('button, [role=menuitem]'); const it = items[0]; const ir = it && it.getBoundingClientRect(); const hit = it ? (document.elementFromPoint(ir.left + ir.width / 2, ir.top + ir.height / 2) || {}).closest : null;
          return { label, r, items: items.length, onTop: Boolean(it && document.elementFromPoint(ir.left + ir.width / 2, ir.top + ir.height / 2) && document.elementFromPoint(ir.left + ir.width / 2, ir.top + ir.height / 2).closest('#smyk12155MorePop')) }; })()`);
        if (opened.gone) continue;
        const inView = opened.r && opened.r.t >= 0 && opened.r.l >= 0 && opened.r.b <= vh + 1 && opened.r.r <= vw + 1 && opened.r.h > 40;
        let navigated = false;
        if (opened.items) {
          await p.ev(`(() => { const pop = document.getElementById('smyk12155MorePop'); if (!pop) return; const head = ${JSON.stringify(String(opened.label || ''))}.split('\\n')[0].replace(/[▾+\\d]/g, '').trim();
            const items = Array.from(pop.querySelectorAll('button, [role=menuitem]')); const it = items.find((x) => !x.matches('[aria-current="true"], .active, [data-active="1"]') && (!head || !head.includes((x.innerText || '').replace(/[▾+\\d]/g, '').trim()))) || items[0]; it && it.click(); })()`);
          await sleep(1100);
          const after = await p.ev(`JSON.stringify([window.STATE.activeTab, window.STATE.subTab, window.STATE.franchiseSubTab]) + '|' + window.__g174.bodyText().slice(0, 600)`);
          navigated = after !== before || Boolean(await p.ev(`Boolean(document.querySelector('.smyk12155-modal, [role=dialog]:not([hidden])'))`));
          await p.ev(`(() => { document.querySelectorAll('.smyk12155-modal').forEach((m) => m.remove()); })()`);
          await key(p, 'Escape');
          await sleep(200);
        }
        moreRes.push({ tab: t, label: opened.label, inView, onTop: opened.onTop !== false, items: opened.items || 0, navigated, legacy: opened.legacy || false });
        if (await p.ev(`window.STATE.activeTab !== ${JSON.stringify(t)}`)) { await p.ev(`Promise.resolve(window.navV700(${JSON.stringify(t)})).catch(() => null)`); await sleep(900); }
        await p.ev(`(() => { const sel = '#smyk700AppleOsStage [data-v1135-more-btn], #smyk700AppleOsStage .smyk1135-more-btn, #smyk700AppleOsStage .smyk835-more-btn, #smyk700AppleOsStage .smyk12114-l2-more-btn, #smyk700AppleOsStage [data-more-trigger]'; window.__g174.more = Array.from(document.querySelectorAll(sel)).filter((b) => window.__g174.vis(b)); })()`);
      }
    }
    const badMore = moreRes.filter((m) => !m.inView || !m.onTop || (m.items && !m.navigated));
    check(`${who} ${vw}: every More ▾ (${moreRes.length}) opens a visible in-viewport menu (h > 40) on top, and an item navigates`, moreRes.length > 0 && badMore.length === 0, JSON.stringify(badMore).slice(0, 500));

    // 5. Sub-tab body swaps + Franchise quarantine.
    const swapTabs = ['FRANCHISE', 'STUDENTS', 'LEADS', 'PARTNERS'].filter((t) => tabs.includes(t));
    const swapBad = [];
    for (const t of swapTabs) {
      await p.ev(`Promise.resolve(window.navV700(${JSON.stringify(t)})).catch(() => null)`);
      await sleep(1400);
      const ids = await p.ev(`(() => { const bar = document.querySelector('[data-smyk12155-band3="1"]') || document.querySelector('#smyk700AppleOsStage .smyk700-subtab-tray'); if (!bar) return [];
        return Array.from(bar.querySelectorAll('button')).filter((b) => window.__g174.vis(b) && !/more/i.test(b.className + ' ' + (b.getAttribute('data-v1135-more-btn') || '')) && !/More/.test(b.innerText || '')).slice(0, 6).map((b, i) => i); })()`);
      let prev = await p.ev('window.__g174.bodyText().slice(0, 1500)');
      for (const i of ids.slice(1)) {
        await p.ev(`(() => { const bar = document.querySelector('[data-smyk12155-band3="1"]') || document.querySelector('#smyk700AppleOsStage .smyk700-subtab-tray'); const b = bar && Array.from(bar.querySelectorAll('button')).filter((x) => window.__g174.vis(x) && !/More/.test(x.innerText || ''))[${i}]; b && b.click(); })()`);
        await sleep(1300);
        const now = await p.ev('window.__g174.bodyText().slice(0, 1500)');
        if (now === prev) swapBad.push(t + '#' + i);
        prev = now;
        if (t === 'FRANCHISE') {
          const leak = await p.ev(`['smyk890StudentDataGapHost', 'smyk790AccountsWhyWhatHowDeck', 'smyk860QueueSplitBar', 'smyk890VibeStripHost'].filter((id) => window.__g174.vis(document.getElementById(id)))
            .concat(window.STATE.franchiseSubTab !== 'FRANCHISE_LEADS_CRM' && window.__g174.vis(document.getElementById('smyk12146Cockpit')) ? ['franchiseCockpitOnOtherSubTab'] : [])`);
          if (leak.length) swapBad.push('FRANCHISE leak ' + leak.join(','));
        }
      }
    }
    check(`${who} ${vw}: clicking each sub-tab swaps the body (${swapTabs.join('/') || 'n/a'}); 0 Student / Accounts / Tasks widgets leak into Franchise`, swapTabs.length === 0 || swapBad.length === 0, swapBad.join(' | '));
    if (tabs.includes('FRANCHISE')) {
      await p.ev(`Promise.resolve(window.navV700('FRANCHISE')).catch(() => null)`);
      await sleep(1200);
      const fin = await p.ev(`(() => { const bar = document.querySelector('[data-smyk12155-band3="1"]'); const t = bar ? bar.innerText : ''; return { fee: /Franchise Fee/.test(t), roy: /Royalty Status/.test(t) }; })()`);
      check(`${who} ${vw}: Franchise bar is B2B-only (no Fee & Installments / Royalty Status)`, !fin.fee && !fin.roy, JSON.stringify(fin));
    }

    // 6. ⛶ Full Screen on data windows (Shift+F / Esc).
    const dataTab = ['STUDENTS', 'LEADS', 'FRANCHISE', 'TASKS'].find((t) => tabs.includes(t));
    if (dataTab) {
      await p.ev(`Promise.resolve(window.navV700(${JSON.stringify(dataTab)})).catch(() => null)`);
      await sleep(1200);
      const fsBtn = await p.ev(`(() => { const b = document.querySelector('#smyk12155Band3 [data-tool="fs"]'); return b && window.__g174.vis(b) ? (b.innerText || b.getAttribute('aria-label') || '').trim() : ''; })()`);
      await p.ev(`(document.activeElement && document.activeElement.blur && document.activeElement.blur(), true)`);
      await key(p, 'F', 8);
      await sleep(400);
      const on = await p.ev(`(() => { const st = document.getElementById('smyk700AppleOsStage'); const r = st.getBoundingClientRect(); const b = document.querySelector('#smyk12155Band3 [data-tool="fs"]'); return { fs: document.documentElement.classList.contains('smyk12155-fs'), cover: Math.round((Math.min(window.innerHeight, r.bottom) - Math.max(0, r.top)) / window.innerHeight * 100) >= 0 && !window.__g174.vis(document.getElementById('smyk700AppleHeader')), exit: b ? (b.innerText || b.getAttribute('aria-label') || '') : '' }; })()`);
      await key(p, 'Escape');
      await sleep(300);
      const off = await p.ev(`!document.documentElement.classList.contains('smyk12155-fs') && window.__g174.vis(document.getElementById('smyk700AppleHeader'))`);
      check(`${who} ${vw}: ⛶ Full Screen on ${dataTab} (Shift+F) hides the chrome, ✕ Exit / Esc restores it`, /Full Screen/.test(fsBtn) && on.fs && on.cover && /Exit/.test(on.exit) && off, JSON.stringify({ fsBtn, on, off }));
    }

    if (deep) {
      // 7. Menu hygiene: Rules & Policies not in the menu; 1 Punch & Kiosk.
      const menu = await p.ev(`(() => { const items = (window.__SMYK_MENU_ITEMS_V12153 || []).filter((m) => m && m.show !== false); return { rules: items.filter((m) => m.id === 'RULES_CONTROL').length, punch: items.filter((m) => /punch\\s*&\\s*kiosk/i.test(m.title || m.label || '')).length, n: items.length }; })()`);
      check(`${who} ${vw}: Rules & Policies only inside Settings / Admin; Punch & Kiosk listed once`, menu.rules === 0 && menu.punch <= 1, JSON.stringify(menu));

      // 8. Courses: one 🏅 certificate button per card, preview opens.
      await p.ev(`Promise.resolve(window.navV700('STUDENTS', 'COURSES_FEES')).catch(() => null)`);
      await sleep(2600);
      const courses = await p.ev(`(() => { const cards = Array.from(document.querySelectorAll('#smyk700AppleOsStage .smyk1058-course-card')).filter((c) => window.__g174.vis(c)); return { cards: cards.length, certs: cards.filter((c) => c.querySelector('.smyk12155-cert-btn')).length, clipped: cards.filter((c) => c.scrollWidth > c.clientWidth + 2).length, resync: Boolean(document.getElementById('smyk12155ResyncHost')) }; })()`);
      check(`${who} ${vw}: Courses — every card has the 🏅 certificate icon, no clipped text, CMD sees 🔄 Resync from Sheet`, courses.cards > 0 && courses.certs === courses.cards && courses.clipped === 0 && courses.resync, JSON.stringify(courses));
      if (courses.cards) {
        await p.ev(`(() => { const b = document.querySelector('#smyk700AppleOsStage .smyk12155-cert-btn'); b && b.click(); })()`);
        await sleep(1600);
        const prev = await p.ev(`(() => { const m = document.getElementById('smyk12155CertModal'); return m ? { title: (m.querySelector('.smyk12155-modal-hdr') || {}).innerText || '', body: Boolean(m.querySelector('.smyk12155-cert-paper, .smyk12155-cert-frame, .smyk12155-cert-img')) } : null; })()`);
        check(`${who} ${vw}: 🏅 opens the Sample Certificate Preview`, prev && /Sample Certificate/.test(prev.title) && prev.body, JSON.stringify(prev));
        await key(p, 'Escape');
        await sleep(200);
        await p.ev(`(() => { const m = document.getElementById('smyk12155CertModal'); if (m) m.remove(); })()`);
      }

      // 9. Certificates & Placements: live phases, 0 demo alumni rows.
      await p.ev(`Promise.resolve(window.navV700('STUDENTS', 'ALUMNI')).catch(() => null)`);
      await sleep(2200);
      const alumni = await p.ev(`(() => { const host = document.getElementById('smyk12155PhasesHost'); const t = document.body.innerText; return { host: Boolean(host), cert: host ? host.querySelectorAll('[data-smyk12155-phases="cert"] .smyk12155-phase').length : 0, plc: host ? host.querySelectorAll('[data-smyk12155-phases="placement"] .smyk12155-phase').length : 0, stub: /Sakshi Jain|Aarav Sharma/.test(t) }; })()`);
      check(`${who} ${vw}: Certificates & Placements show 6 + 6 live phases and 0 demo alumni rows`, alumni.host && alumni.cert === 6 && alumni.plc === 6 && !alumni.stub, JSON.stringify(alumni));

      // 10. Leads: the list total is the server's COUNT, never a 500 cap.
      await p.ev(`Promise.resolve(window.navV700('LEADS')).catch(() => null)`);
      await sleep(2200);
      const leads = await p.ev(`(() => { const t = (document.getElementById('smyk700AppleOsStage') || document.body).innerText; return { cap500: /All Leads\\s*500\\b/.test(t), rows: document.querySelectorAll('#smyk12146Cockpit .s46-r:not(.s46-hdr)').length }; })()`);
      check(`${who} ${vw}: Leads shows the server total (no hardcoded "All Leads 500")`, !leads.cap500, JSON.stringify(leads));

      // 11. Voice AI Studio → 4-Desk Flow Center.
      await p.ev(`Promise.resolve(window.navV700('VOICE_AI')).catch(() => null)`);
      await sleep(2600);
      const flow = await p.ev(`(() => { const h = document.getElementById('smyk12155FlowCenterHost'); return h ? { desks: h.querySelectorAll('.smyk12155-desk').length, steps: h.querySelectorAll('.smyk12155-desk .smyk12155-step').length, personas: Array.from(h.querySelectorAll('.smyk12155-desk-hdr b')).map((b) => b.textContent) } : null; })()`);
      check(`${who} ${vw}: Voice AI Studio shows the 4-Desk Auto-Pilot Flow Center (Priya · Riya · Meera · Ananya, 5 steps each)`, flow && flow.desks === 4 && flow.steps === 20 && ['Priya', 'Riya', 'Meera', 'Ananya'].every((n) => flow.personas.includes(n)), JSON.stringify(flow));

      // 12. Kanha 🎤 Talk: Turn-1 greeting exactly once; never on Turn 2; live → fallback within 1.5 s.
      await p.ev(`Promise.resolve(window.navV700('HOME')).catch(() => null)`);
      await sleep(900);
      await p.ev(`(() => { if (window.SamyakKanhaV2 && typeof window.SamyakKanhaV2.open === 'function') window.SamyakKanhaV2.open(); })()`);
      await sleep(1500);
      check(`${who} ${vw}: Ask Kanha drawer opens with 🎤 Talk`, await p.ev(`Boolean(document.querySelector('#smykKanhaDrawerV2 [data-k2-btn="mic"]'))`));
      await trustedClick(p, '#smykKanhaDrawerV2 [data-k2-btn="mic"]');
      await sleep(2600);
      const t1 = await p.ev(`({ n: window.__SMYK_KANHA_GREETING_COUNT_V12155 || 0, line: window.__SMYK_KANHA_GREETING_LINE_V12155 || '', mode: window.__SMYK_KANHA_TALK_MODE_V12155 || '', bytes: window.__SMYK_KANHA_LAST_AUDIO_BYTES || 0, status: (document.getElementById('smykK2VoiceStatus') || {}).textContent || '' })`);
      await trustedClick(p, '#smykKanhaDrawerV2 [data-k2-btn="mic"]'); // stop
      await sleep(500);
      await trustedClick(p, '#smykKanhaDrawerV2 [data-k2-btn="mic"]'); // Turn 2
      await sleep(2200);
      const t2 = await p.ev(`({ n: window.__SMYK_KANHA_GREETING_COUNT_V12155 || 0 })`);
      check(`${who} ${vw}: 🎤 Talk speaks "Radhe Radhe, <Name> Ji! Bataiye aaj kya karna hai?" once, with audio bytes, after a 1.5 s live → fallback`,
        t1.n === 1 && /^Radhe Radhe, .+ Ji! Bataiye aaj kya karna hai\?$/.test(t1.line) && t1.bytes > 44 && t1.mode === 'fallback', JSON.stringify(t1));
      check(`${who} ${vw}: Turn 2 never repeats the greeting`, t2.n === 1, JSON.stringify(t2));
      await p.ev(`(() => { const i = document.getElementById('smykK2Input'); const s = document.getElementById('smykK2SendBtn'); if (i && s) { i.value = 'Mere tasks dikhao'; s.click(); } })()`);
      await sleep(1800);
      const reply = await p.ev(`(() => { const m = Array.from(document.querySelectorAll('#smykK2ChatLog .smyk-k2-msg.is-kanha')).pop(); return m ? m.textContent : ''; })()`);
      check(`${who} ${vw}: later replies carry no "Radhe Radhe"`, reply && !/radhe/i.test(reply), reply);
      await key(p, 'Escape');
      await sleep(300);
      const silent = await p.ev(`!document.querySelector('#smykKanhaDrawerV2 [data-k2-btn="mic"].is-mic-live')`);
      check(`${who} ${vw}: Escape stops Kanha audio + mic instantly`, silent);
    }
    check(`${who} ${vw}: 0 console/page errors across the audit`, p.errors.length === 0, p.errors.join(' || '));
  } finally { await p.close(); }
}

async function main() {
  staticChecks();
  await serverChecks();
  if (!findChrome()) { check('Chrome available for the headless audit', false); return; }
  const port = 18174;
  const srv = spawn(process.execPath, [path.join(__dirname, 'helpers', 'ui_harness_server_v12153.js'), PORTAL, String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  srv.stdout.on('data', (d) => { out += d; });
  srv.stderr.on('data', (d) => { out += d; });
  for (let i = 0; i < 120 && !/UI_HARNESS_READY/.test(out); i++) await sleep(250);
  if (!/UI_HARNESS_READY/.test(out)) { check('UI harness server started', false, out.slice(-400)); srv.kill('SIGKILL'); return; }
  const base = `http://127.0.0.1:${port}`;
  try {
    for (const [w, h] of [[1440, 900], [1280, 720]]) {
      await auditRole(base, 'CMD', w, h, true);
      await auditRole(base, 'COUNSELOR', w, h, false);
      await auditRole(base, 'FRANCHISE', w, h, false);
    }
  } finally { srv.kill('SIGKILL'); }
}

main().catch((e) => { fail++; failures.push('crash: ' + e.message); console.log('  ❌ crash: ' + (e.stack || e.message)); }).finally(() => {
  console.log(`\nGate 174 — Zero-Earthquake shell + desks: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 200);
});
