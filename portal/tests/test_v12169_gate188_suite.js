'use strict';
/* Gate 188 — v12.1.69: Voice AI Studio (4 agents, practice, feedback, taught Q&A, sync to live), Bolna 1-at-a-time +
 * Bulk / Auto-Pilot paused by default, Hiring-only tasks, trainer-flag routing (never CMD), Gate-1 onboarding deep-link
 * + fields + playbook, Kanha follow-ups, Partner Support SLA, pool guard read detection + shared counts, Jobs modal
 * backdrop close, placements robots flag.
 *  A. Static wiring + hygiene.   B. Pure rules.   C. Migration text.   D. Routes on an in-memory app (fake database). */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

process.env.SAMYAK_V12161_BOOT = '0';
process.env.SAMYAK_V12162_BOOT = '0';
process.env.SAMYAK_V12163_BOOT = '0';
process.env.SAMYAK_V12165_WATCHDOG = 'OFF';
process.env.SAMYAK_V12167_OWNER_SYNC = 'OFF';
process.env.SAMYAK_V12168_WORKERS = 'OFF';
process.env.SAMYAK_V12169_WORKERS = 'OFF';
const PORTAL = path.join(__dirname, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const AT = String.fromCharCode(64);
const CMD = ['mmittal', '2000', AT, 'gmail.com'].join('');
const ENGINE = path.join(SERVER, 'samyak_v12169_release_engine.js');
const CLIENT_JS = path.join(V260, 'samyak-v12169-release.js');
const CLIENT_CSS = path.join(V260, 'samyak-v12169-release.css');
const MIG = path.join(PORTAL, 'migrations', 'v12169', '001_studio_policy_followups.sql');

(async () => {
  const RE = require(ENGINE);
  // ------------------------------------------------------------------ A. static ----
  console.log('A. Static wiring + hygiene');
  const idx = read(path.join(SERVER, 'index.js'));
  const at = (s) => idx.indexOf(s);
  check('A1 Bolna policy mounted before the v12.1.61 Bolna routes and the v12.1.49 / v12.1.38 handlers, after the partner firewall',
    at('mountV12169BolnaPolicy(app') > at('mountV12161EarlyGuards(app') && at('mountV12169BolnaPolicy(app') < at('samyakV12161.mountV12161BolnaRoutes(app') && at('mountV12169BolnaPolicy(app') < at('mountSamyakV12149BolnaDeskRoutes(app'));
  check('A2 Auto-Pilot worker wrapped by the pause gate', /mounted: samyakV12169\.wrapAutopilotMountedV12169\(samyakV12149BolnaMounted/.test(idx));
  check('A3 /api/v12169/* routes + workers mounted right after v12.1.68', at("mountV12169Routes(app") > at('samyakV12168.startV12168Workers(') && at('startV12169Workers(') > at('mountV12169Routes(app'));
  check('A4 pool guard uses poolCapMsV12169; client error handler attached on connect', /const capMs = samyakV12169PoolCapMs\(sqlStr\)/.test(idx) && /pool\.on\('connect', \(client\) => attachClientErrorHandlerV12169\(client\)\)/.test(idx) && /pool\.on\('error'/.test(idx));
  const hy = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  check('A5 SSR loads the v12.1.69 stylesheet and client (after v12.1.68)', hy.indexOf('samyak-v12169-release.css?v=12169') > hy.indexOf('samyak-v12163-truth-ops.css') && hy.indexOf('samyak-v12169-release.js?v=12169') > hy.indexOf('samyak-v12168-release.js'));
  const ba = read(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  check('A6 boot asset lists include the v12.1.69 css + js', ba.includes("'/portal-cdn/v260/samyak-v12169-release.css'") && ba.includes("'/portal-cdn/v260/samyak-v12169-release.js'"));
  let fresh = false; let freshOut = '';
  try { freshOut = execFileSync(process.execPath, [path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js'), '--check'], { cwd: PORTAL, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); fresh = true; } catch (e) { freshOut = String(e.stdout || e.message); }
  check('A7 committed boot bundles are fresh (tasks hub / truth-ops / v12.1.69 edits rebuilt)', fresh, freshOut.slice(-300));
  const hub = read(path.join(SERVER, 'samyak_v12163_approvals_hub.js'));
  check('A8 "↗ Open onboarding" lands on Tasks → Onboarding (Gate-1), not HR → Live Attendance', /where\('TASKS', 'ONBOARDING', 'Open onboarding'/.test(hub) && !/where\('HR', 'ONBOARDING', 'Open onboarding'/.test(hub));
  const tops = read(path.join(V260, 'samyak-v12163-truth-ops.js'));
  check('A9 link handler picks the Tasks Hub tab before navigating', /where\.hub === 'TASKS' && typeof window\.setTasksHubTabV12153 === 'function'/.test(tops));
  const th = read(path.join(V260, 'samyak-v12144b-tasks-hub.js'));
  check('A10 Gate-1 card: no payroll / salary notice; five Gate-1 fields inline', !/salary figures are never sent to your login/.test(th) && /\['Branch',[\s\S]*\['Role',[\s\S]*\['Portal Access',[\s\S]*\['Reporting Manager',[\s\S]*\['Joining Date'/.test(th));
  const jobs = read(path.join(V260, 'samyak-v990-jobs-launchpad.js'));
  check('A11 Jobs windows close on backdrop click only when the press starts and ends on the backdrop (Esc kept)', /sjPressOnBackdropV12169 === t/.test(jobs) && /pointerdown/.test(jobs) && /e\.key === 'Escape'\) closeModals\(\)/.test(jobs));
  const jcss = read(path.join(V260, 'samyak-v990-jobs-launchpad.css'));
  check('A11b Jobs on phones (≤768px): simulator grid one column, every control ≥ 44 px (dock pills, footer links, chips)', /@media \(max-width: 768px\)[\s\S]*\.sj-sim-grid \{ grid-template-columns: minmax\(0, 1fr\); \}[\s\S]*min-height: 44px[\s\S]*\.sj-dock-pill \{ min-height: 44px; \}[\s\S]*\.sj-footer-links a/.test(jcss));
  const cjs = read(CLIENT_JS);
  check('A12 dock AI Agent opens the Studio in one click (capture phase) from any tab', /#smyk12127EdgeTalkingAgentBtn, \[data-edge-btn="TALKING_AI_AGENT"\]/.test(cjs) && /stopImmediatePropagation/.test(cjs) && /window\.openTalkingHumanAiAgentV12127 = function/.test(cjs));
  check('A13 Studio UI: switcher, 👍 / 👎, tags, Teach Better Reply, preview, delete / restore, sync, paused label', ['data-s169-desk', '👍 Good', '👎 Needs Fix', '✏️ Teach Better Reply', '🔊 Preview', '🗑 Remove', '↩ Restore', 'Sync to Live Bolna Agent', 'Bulk &amp; Auto-Pilot paused by CMD'].every((s) => cjs.includes(s)));
  check('A14 Kanha bubble: title श्री कान्हा जी 🦚🪈, Open Fixed Screen, Got it', cjs.includes('श्री कान्हा जी 🦚🪈') && cjs.includes('Open Fixed Screen') && cjs.includes('Got it'));
  const css = read(CLIENT_CSS);
  check('A15 mobile ≤768px: full-width sheet, ≥44px tap targets, no horizontal overflow', /@media \(max-width: 768px\)/.test(css) && /min-height: 44px/.test(css) && /overflow-x: hidden/.test(css) && /width: min\(440px, 100vw\)/.test(css));
  const newSrc = [ENGINE, CLIENT_JS, CLIENT_CSS, MIG].map(read).join('\n');
  check('A16 no CMD e-mail literal, no secret values, receipts pause untouched', !newSrc.includes(CMD) && !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*1/.test(newSrc) && !/sk_live|BEGIN PRIVATE KEY/.test(newSrc));
  check('A17 no forbidden Cloud Run flags in the release files', !/--set-env-vars|--set-secrets|--set-tags/.test(newSrc));
  const v146 = read(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  check('A18 Students page: counts shared / cached, run in parallel with rows, fall back instead of 500', /memoV12169\(countKey, 60000/.test(v146) && /Promise\.all\(\[countsP, rowsSql/.test(v146) && /countApprox/.test(v146));
  check('A19 v12146 log names the pool-guard timeout (no more "n/a")', /QUERY_TIMEOUT_\$\{guardMsV12169\}MS/.test(v146));
  check('A21 branch-scoped Students: allowed codes resolved first (index), no OR across branch name / code', /a\.branch_code = ANY\(ARRAY\(SELECT b2\.branch_code FROM branches b2/.test(v146) && !/OR LOWER\(a\.branch_code\) = ANY\(\$1::text\[\]\)/.test(v146));
  check('A22 Students list + Dues pill: cancelled / dropped / refunded owe ₹0 (same rule as the canonical ledger / 360°)', /THEN 0 ELSE GREATEST\(0, COALESCE\(a\.balance_due, 0\)\) END AS balance_due/.test(v146) && /balance_due, 0\) > 0 AND UPPER\(COALESCE\(a\.status, ''\)\) !~ '\(CANCEL\|DROP\|REFUND\)'/.test(v146));
  const v161 = read(path.join(SERVER, 'samyak_v12161_release_engine.js'));
  check('A20 nurture pool count + rows shared / cached 60 s', /memo\('v12161-nurture-count', 60000/.test(v161));

  // ------------------------------------------------------------------ B. pure ----
  console.log('B. Pure rules');
  check('B1 pool cap: untagged read 2.2 s · heavy 6.5 s · write 5 s (unchanged)', RE.poolCapMsV12169('SELECT 1') === 2200 && RE.poolCapMsV12169('SELECT * FROM v_canonical_student_fee_ledger') === 6500 && RE.poolCapMsV12169('UPDATE x SET a=1') === 5000);
  check('B2 pool cap: tagged heavy read now 6.5 s; tagged plain read keeps 5 s; tagged write 5 s', RE.poolCapMsV12169('/*q:students-count samyak:heavy-read*/ SELECT 1') === 6500 && RE.poolCapMsV12169('/*q:x*/ SELECT 1') === 5000 && RE.poolCapMsV12169('/*q:x*/ UPDATE t SET a=1') === 5000 && RE.poolCapMsV12169('-- c\nWITH a AS (SELECT 1) SELECT * FROM a, normalized_v751') === 6500);
  check('B3 leading comments stripped (block + line, several)', RE.stripLeadingSqlCommentsV12169(' /*a*/ -- b\n /*c*/SELECT 1') === 'SELECT 1');
  {
    let calls = 0;
    const slow = () => new Promise((r) => setTimeout(() => { calls++; r(calls); }, 20));
    const [a, b] = await Promise.all([RE.memoV12169('t1', 1000, slow), RE.memoV12169('t1', 1000, slow)]);
    const c = await RE.memoV12169('t1', 1000, slow);
    check('B4 memo: concurrent identical reads share one query; fresh value cached', calls === 1 && a.value === 1 && b.value === 1 && c.cached === true);
    const st = await RE.memoV12169('t1', 0, async () => { throw new Error('PG_POOL_FAST_GUARD_V983_6500MS'); });
    check('B5 memo: a failed refresh serves the last good value (stale)', st.stale === true && st.value === 1);
    let threw = false; try { await RE.memoV12169('t2', 1000, async () => { throw new Error('x'); }); } catch (_e) { threw = true; }
    const ok2 = await RE.memoV12169('t2', 1000, async () => 7);
    check('B6 memo: failures are never cached', threw && ok2.value === 7);
  }
  {
    const listeners = {}; const fake = { on: (ev, fn) => { listeners[ev] = (listeners[ev] || 0) + 1; fake.fn = fn; } };
    RE.attachClientErrorHandlerV12169(fake); RE.attachClientErrorHandlerV12169(fake);
    let threw = false; try { fake.fn(Object.assign(new Error('Connection terminated unexpectedly'), { code: undefined })); } catch (_e) { threw = true; }
    check('B7 client error handler: one listener per connection, never throws', listeners.error === 1 && !threw);
  }
  const taught = [{ id: 1, question: 'Tally course ki fees kitni hai?', ideal_reply: 'जी, Tally Prime with GST की फीस ब्रांच पर…' }, { id: 2, question: 'Demo class milegi?', ideal_reply: 'हम 1-on-1 Expert Career Consultation कराते हैं।' }];
  check('B8 taught match: exact / near-exact wins; unrelated does not', (RE.taughtMatchV12169(taught, 'Tally course ki fees kitni hai') || {}).id === 1 && !RE.taughtMatchV12169(taught, 'Branch kahan hai?'));
  const sp1 = RE.withTaughtBlockV12169('You are Priya.', RE.taughtBlockV12169(taught));
  const sp2 = RE.withTaughtBlockV12169(sp1, RE.taughtBlockV12169(taught.slice(0, 1)));
  check('B9 taught block: inserted once between markers, replaced (not duplicated), removable', sp1.includes(RE.TAUGHT_BLOCK_START_V12169) && sp2.split(RE.TAUGHT_BLOCK_START_V12169).length === 2 && !sp2.includes('Demo class milegi') && RE.withTaughtBlockV12169(sp2, '') === 'You are Priya.');
  check('B10 brain pack: No-Demo + retail / franchise phone separation', /Never offer or mention a "demo class"/.test(RE.BRAIN_PACK_V12169) && /9\.105\.106\.105/.test(RE.BRAIN_PACK_V12169) && /74138\.50777/.test(RE.BRAIN_PACK_V12169));
  check('B11 4 Studio agents with the CMD-given desk numbers', RE.STUDIO_AGENTS_V12169.franchise.deskNumber === '+917965862944' && RE.STUDIO_AGENTS_V12169.student_leads.deskNumber === '+917965863100' && RE.STUDIO_AGENTS_V12169.alumni.deskNumber === '+917965863044' && RE.STUDIO_AGENTS_V12169.support.deskNumber === '+917965863044' && RE.STUDIO_AGENTS_V12169.support.persona === 'Ananya');
  check('B12 Hiring task rule: HIRING source / role / hiring words yes; tickets, Accounts, Franchise no', RE.isHiringTaskV12169({ sourceType: 'HIRING_V12147', title: 'x' }) && RE.isHiringTaskV12169({ title: 'Interview 3 candidates for Kota trainer' }) && !RE.isHiringTaskV12169({ sourceType: 'TICKET', title: 'Hiring page slow' }) && !RE.isHiringTaskV12169({ assigneeRole: 'ACCOUNTS', title: 'Verify receipt' }) && !RE.isHiringTaskV12169({ title: 'Collect due fee' }));
  {
    const store = { tasks: [{ taskId: 'a', sourceType: 'HIRING_V12147', title: 'h' }, { taskId: 'b', assigneeRole: 'ACCOUNTS', title: 'acc' }, { taskId: 'c', title: 'Fee follow-up' }], subtasks: [], deps: [] };
    let seen = null; RE.hiringOnlyTaskViewV12169({}, store, (v, s) => { seen = s.tasks.map((t) => t.taskId); return { items: s.tasks }; }, 'TEAM', 'WE');
    check('B13 Hiring view is built over Hiring tasks only (items and counts)', JSON.stringify(seen) === '["a"]');
  }
  const dept = require(path.join(SERVER, 'samyak_v12158_franchise_standalone_engine.js'));
  check('B14 Tasks department: Hiring is its own department; payroll stays HR', dept.presentTaskV12158({ sourceType: 'HIRING_V12147', title: 't' }, {}, '2026-12-17').department === 'Hiring' && dept.presentTaskV12158({ assigneeRole: 'HR', title: 't' }, {}, '2026-12-17').department === 'HR');
  const sup = { email: 'monika' + AT + 'example.org', name: 'Monika Sain' };
  const hist = [{ assignee_name: 'GGN - Ajay Kumar Rai', email: 'ajay' + AT + 'example.org' }];
  check('B15 trainer flag owner: same counsellor\'s known e-mail first', RE.trainerFlagOwnerV12169({ assignee_name: 'GGN - Ajay Kumar Rai' }, hist, [], sup).rule === 'SAME_COUNSELLOR_KNOWN_EMAIL');
  check('B16 trainer flag owner: unique staff-directory name second', RE.trainerFlagOwnerV12169({ assignee_name: 'CBE - Ashly A' }, [], [{ full_name: 'Ashly A', email: 'ashly' + AT + 'example.org' }], sup).email === 'ashly' + AT + 'example.org');
  check('B17 trainer flag owner: Academic Supervisor last; never CMD', RE.trainerFlagOwnerV12169({ assignee_name: 'Kajal Rathore' }, [{ assignee_name: 'Kajal Rathore', email: CMD }], [], sup).rule === 'ACADEMIC_SUPERVISOR' && RE.trainerFlagOwnerV12169({ assignee_name: 'X' }, [], [], { email: CMD }) === null);
  const now = Date.UTC(2026, 11, 17, 8);
  const sla = (h, esc) => RE.partnerTicketSlaV12169({ created_at: new Date(now - h * 3600000).toISOString(), escalated_to_coo: esc }, now);
  check('B18 partner SLA: L1 Priyanka 24 h → L2 Girish 48 h; on track / due soon / breached', sla(2).level === 'L1' && sla(2).state === 'ON_TRACK' && sla(20).state === 'DUE_SOON' && sla(30).level === 'L2' && sla(50).state === 'BREACHED' && sla(1, true).owner === 'Girish (L2)');
  const fu = RE.followupForTicketV12169({ ticket_id: 'TKT-2026-1135', reporter_email: 'a' + AT + 'example.org', reporter_name: 'Nishi', resolution_note: 'Late Due Form SOP added', page_url: 'https://evil.example/x' });
  check('B19 follow-up: deep link stays on the portal; Hindi + English summary', fu.link.startsWith('https://portal.samyakinfotech.com/') && /TKT-2026-1135/.test(fu.title) && /Late Due Form SOP added/.test(fu.summary) && RE.followupForTicketV12169({ ticket_id: 'X', reporter_email: '' }) === null);
  const mail = RE.followupEmailV12169(fu);
  check('B20 follow-up e-mail carries the fixed-screen link', mail.body.includes(fu.link) && /Resolved: TKT-2026-1135/.test(mail.subject));
  RE.installKbAdditionsV12169(); RE.installKbAdditionsV12169();
  const kb = require(path.join(SERVER, 'samyak_v1049_central_automation_tab_unified_help_and_failfast_parity.js')).UNIFIED_HELP_KB_29_V1049;
  const brain = require(path.join(SERVER, 'samyak_v12151_kanha_brain_engine.js'));
  check('B21 Ask Kanha KB: Gate-1 vs Gate-2 playbook + Late Due Form SOP installed once', kb.filter((x) => x.ruleId === 'HELP_GATE1_GATE2_V12169').length === 1 && kb.filter((x) => x.ruleId === 'HELP_LATE_DUE_FORM_V12169').length === 1);
  check('B22 Ask Kanha picks them for plain questions', (brain.pickSopHitV12151(kb, 'onboarding gate 1 portal access kaise approve kare') || {}).ruleId === 'HELP_GATE1_GATE2_V12169' && (brain.pickSopHitV12151(kb, 'late due form submission kaise kare') || {}).ruleId === 'HELP_LATE_DUE_FORM_V12169');
  check('B23 placements robots flag default OFF; ON allows public pages but never /vault', RE.placementsIndexEnabledV12169({}) === false && RE.placementsIndexEnabledV12169({ PLACEMENTS_PUBLIC_INDEX_ENABLED: 'true' }) === true && /Disallow: \/vault/.test(RE.placementsRobotsTxtV12169(true)) && RE.placementsRobotsTxtV12169(false).includes('Disallow: /'));
  check('B24 prompt summary skips headings', RE.promptSummaryV12169('# Role\nYou are Priya, Senior Franchise Advisor at Samyak Computer Classes.\n') === 'You are Priya, Senior Franchise Advisor at Samyak Computer Classes.');

  {
    const ig = require(path.join(SERVER, 'samyak_v12143b_data_integrity_lock_engine.js'));
    const before = ig.overlayErrorsLastHourV12169();
    ig.recordV12143b('overlayErrors', 3);
    check('B25 table-vs-360 invariant counts overlay errors of the last hour only (since-boot total stays as telemetry)', ig.overlayErrorsLastHourV12169() === before + 3 && ig.overlayErrorsLastHourV12169(Date.now() + 3600001) === 0 && /Math\.max\(0, viewDrift\) \+ overlayErrorsLastHourV12169\(\)/.test(read(path.join(SERVER, 'samyak_v12143b_data_integrity_lock_engine.js'))));
  }

  {
    const jvLogin = String(require(path.join(SERVER, 'samyak_v1040_verified_issues_access_and_leads_intel_engine.js')).ARPITA_JV_LOGIN_V1040 || '').toLowerCase();
    const J = RE.jvOrPartnerV12169;
    check('B26 Partner / JV firewall: CMD never; Partner flags, JV login (effective or real), Mamta flag yes; plain staff no; no identity → blocked',
      J({ isCmd: true, email: CMD }) === false && J({ isPartner: true, email: 'x' + AT + 'y.z' }) === true && Boolean(jvLogin) && J({ email: jvLogin, raw: {} }) === true
      && J({ email: CMD, realEmail: jvLogin, raw: {} }) === true && J({ email: 'm' + AT + 'y.z', raw: { isMamta: true } }) === true && J({ email: 'staff' + AT + 'y.z', raw: { allowedBranches: [] } }) === false && J(null) === true);
    const cj = read(CLIENT_JS); const cc = read(CLIENT_CSS);
    check('B27 dock AI Agent hidden until /api/v12169/status clears the login (fail closed) and shown again only then',
      /return !GATE\.known \|\| GATE\.blocked;/.test(cj) && /api\('GET', '\/api\/v12169\/status'\)/.test(cj) && /classList\.add\('s169-dock-off'\)/.test(cj)
      && /classList\.toggle\('s169-dock-off', isPartner\(\)\)/.test(cj) && /html\.s169-dock-off #smyk12127EdgeTalkingAgentBtn/.test(cc));
    check('B28 phones: Studio entry in the bottom dock ⋯ More sheet (≥44 px), never for Partner / JV',
      /s169MoreStudioBtn/.test(cj) && /smyk1214MoreSheet/.test(cj) && /isPartner\(\)\) return;\s*\n\s*var stack/.test(cj) && /\.s169-more-studio \{ min-height: 44px/.test(cc));
    const v890 = read(path.join(V260, 'samyak-v890-complete-ux-actions-analytics-videos.js'));
    check('B29 Back: only one history entry per navigation however often navV700 is re-wrapped', /const pushedV12169 = location\.hash === urlV12169/.test(v890) && /if \(!pushedV12169 && !ST890\.suppressHistoryPush/.test(v890));
    check('B30 UI clean-up: classic header right group never shrinks, Vibrant active sub-tab white, Accounts audit cells wrap, Recurring table fits',
      /data-smyk-layout="classic"\] #smyk700AppleHeader > \.smyk700-hdr-right \{ flex-shrink: 0/.test(cc) && /data-ui-theme=vibrant\] \.smyk12111-subtab-pill\.smyk12114-l2-tab\.active/.test(cc)
      && /smyk-stu360-table td \{ white-space: normal/.test(cc) && /table\.smyk12128-tbl \{ width: 100% !important/.test(cc));
    const v168 = read(path.join(SERVER, 'samyak_v12168_release_engine.js'));
    check('B31 Auto-Fixer status line: run date in plain words, never a version number', /on the last check\$\{robot\.at/.test(v168) && !/issues`\} on \$\{cleanStr\(robot\.version\)\}/.test(v168));
    const robot = read(path.join(PORTAL, 'tests', 'samyak_full_ux_robot.js'));
    check('B32 UX Robot opens the Studio like a person: hover the right edge (desktop) / ⋯ More (phone), no JS shortcut; classic active state from the top bar',
      /page\.mouse\.move\(vp\.width - 3/.test(robot) && /#smyk1214DockMoreBtn/.test(robot) && !/SamyakV12169\.openStudio\(\)/.test(robot) && /data-smyk-layout'\) === 'classic'/.test(robot));
  }

  {
    const v160 = read(path.join(SERVER, 'samyak_v12160_release_engine.js'));
    const v161c = read(path.join(V260, 'samyak-v12161-ux.js'));
    const eng = read(ENGINE);
    check('B33 robot leftovers: Franchise facets heavy-read + shared 60 s + partial (never 500 for one slow count); taught list empty before the release step (42P01); AI Call Logs never paints a screen already left',
      /v12160-fr-facet samyak:heavy-read/.test(v160) && /FACET_CACHE_V12169/.test(v160) && /partial: partialV12169/.test(v160)
      && /e\.code === '42P01'\) return \{ rows: \[\], notReady: true \}/.test(eng) && /if \(!tb \|\| !tb\.isConnected \|\| !host\.querySelector\('\[data-s161-total\]'\)\) return;/.test(v161c));
  }

  // ------------------------------------------------------------------ C. migration ----
  console.log('C. Migration text');
  const mig = read(MIG);
  const exec = mig.split('\n').filter((l) => !/^\s*--/.test(l)).join('\n');
  check('C1 6 additive tables, IF NOT EXISTS', (exec.match(/CREATE TABLE IF NOT EXISTS/g) || []).length === 6 && ['bolna_taught_qa', 'bolna_agent_feedback', 'kanha_proactive_followups', 'samyak_v12169_ai_call_locks', 'samyak_v12169_settings', 'samyak_v12169_flag_reroutes'].every((t) => exec.includes(t)));
  check('C2 nothing destructive (no DROP / TRUNCATE / DELETE / ALTER)', !/\b(DROP|TRUNCATE|DELETE|ALTER)\b/i.test(exec));
  check('C3 taught replies keep author + time; feedback verdict constrained', /taught_by_name TEXT/.test(exec) && /taught_by_email TEXT/.test(exec) && /CHECK \(verdict IN \('GOOD', 'NEEDS_FIX'\)\)/.test(exec));

  // ------------------------------------------------------------------ D. routes ----
  console.log('D. Routes (in-memory, fake database)');
  let express = null;
  try { express = require(path.join(PORTAL, 'node_modules', 'express')); } catch (_e) { express = null; }
  if (!express) { check('D0 express available', false); } else {
    const db = { taught: [], feedback: [], locks: {}, settings: {}, snapshots: 0, puts: 0, calls: [] };
    const q = async (sql, p) => {
      const s = String(sql);
      if (/information_schema\.tables/.test(s)) return { rows: [{ n: 6 }] };
      if (/FROM samyak_v12169_settings WHERE setting_key/.test(s)) return { rows: db.settings[p[0]] ? [{ value_json: db.settings[p[0]] }] : [] };
      if (/INSERT INTO samyak_v12169_settings/.test(s)) { db.settings[p[0]] = JSON.parse(p[1]); return { rows: [] }; }
      if (/FROM samyak_v12161_bolna_agent_snapshots/.test(s)) return { rows: [{ snapshot_json: { agent_prompts: { task_1: { system_prompt: 'You are Priya, Senior Franchise Advisor at Samyak Computer Classes.' } } }, created_at: '2026-12-16T12:34:03Z' }] };
      if (/INSERT INTO samyak_v12161_bolna_agent_snapshots/.test(s)) { db.snapshots++; return { rows: [{ snapshot_id: 99 }] }; }
      if (/SELECT desk, COUNT\(\*\)::int AS n FROM bolna_taught_qa/.test(s)) return { rows: [] };
      if (/FROM bolna_taught_qa WHERE desk = \$1 AND active ORDER BY/.test(s)) return { rows: db.taught.filter((t) => t.desk === p[0] && t.active) };
      if (/INSERT INTO bolna_taught_qa/.test(s)) { const r = { id: db.taught.length + 1, desk: p[0], question: p[2], ideal_reply: p[3], lang: p[4], taught_by_name: p[6], taught_by_email: p[7], active: true }; db.taught.push(r); return { rows: [{ id: r.id, created_at: '2026-12-17T08:00:00Z' }] }; }
      if (/INSERT INTO bolna_agent_feedback/.test(s)) { db.feedback.push(p); return { rows: [{ id: db.feedback.length, created_at: '2026-12-17T08:00:00Z' }] }; }
      if (/FROM samyak_v12169_ai_call_locks WHERE user_email = \$1 AND expires_at > NOW\(\)/.test(s)) return { rows: db.locks[p[0]] ? [db.locks[p[0]]] : [] };
      if (/FROM samyak_v12138_bolna_calls/.test(s)) return { rows: db.calls };
      if (/INSERT INTO samyak_v12169_ai_call_locks/.test(s)) { if (db.locks[p[0]] && !p[5]) return { rows: [] }; db.locks[p[0]] = { user_email: p[0], desk: p[2], acquired_at: new Date().toISOString(), expires_at: new Date(Date.now() + 600000).toISOString() }; return { rows: [{ user_email: p[0] }] }; }
      if (/DELETE FROM samyak_v12169_ai_call_locks/.test(s)) { delete db.locks[p[0]]; return { rows: [] }; }
      return { rows: [] };
    };
    const fakePool = { query: q, connect: async () => ({ query: q, release: () => {} }) };
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e); next(); });
    const NAMED = require(path.join(SERVER, 'samyak_v12144_mega_release_engine.js')).loadNamedEmailsV12144({});
    const PRIYANKA = String((NAMED.PRIYANKA || [])[0] || '').toLowerCase();
    const JV_LOGIN = String(require(path.join(SERVER, 'samyak_v1040_verified_issues_access_and_leads_intel_engine.js')).ARPITA_JV_LOGIN_V1040 || '').toLowerCase();
    const stubV700 = { classifyViewerAccessV700: (eff) => ({ email: eff, displayName: eff.split(AT)[0], isEffectiveCmd: eff === CMD, isPartner: /partner/.test(eff), isSubAdmin: /subadmin/.test(eff), isFranchisePartnerScoped: Boolean(PRIYANKA) && eff === PRIYANKA, role: (/counsel/.test(eff) || eff === JV_LOGIN) ? 'Counselor' : 'staff' }) };
    const http0 = async (method, url) => {
      if (method === 'GET') return { status: 200, json: { agent_name: 'Priya', agent_prompts: { task_1: { system_prompt: db.lastPrompt || 'You are Priya.' } }, tasks: [{ task_type: 'conversation', tools_config: {} }] } };
      if (method === 'PUT') { db.puts++; return { status: 200, json: { ok: true } }; }
      return { status: 404, json: null };
    };
    const bolnaIo = { http: async (method, url, body) => { if (method === 'PUT') db.lastPrompt = body.agent_prompts.task_1.system_prompt; return http0(method, url); } };
    let lastSys = '';
    const studioIo = { token: '', post: async (_u, _h, body) => { lastSys = body.systemInstruction.parts[0].text; return { status: 200, json: { candidates: [{ content: { parts: [{ text: 'जी, ज़रूर — मैं मदद करती हूँ।' }] } }] } }; } };
    process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'test-key-not-real';
    RE.mountV12169BolnaPolicy(app, { getPool: () => fakePool, samyakV700: stubV700 });
    app.post('/api/v12138/bolna/call-lead', (req, res) => res.json({ ok: true, dialled: true }));
    app.post('/api/v12138/bolna/call-batch', (req, res) => res.json({ ok: true, batch: true }));
    app.post('/api/v12138/bolna/autopilot-tick', (req, res) => res.json({ ok: true, dialled: 3 }));
    app.post('/api/v12138/bolna/config', (req, res) => res.json({ ok: true }));
    RE.mountV12169Routes(app, { getPool: () => fakePool, samyakV700: stubV700, studioIo, bolnaIo });
    const srv = http.createServer(app);
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    const port = srv.address().port;
    const call = (method, url, email, body) => new Promise((resolve) => {
      const data = body ? JSON.stringify(body) : '';
      const rq = http.request({ host: '127.0.0.1', port, path: url, method, headers: Object.assign({ 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, email ? { 'x-test-email': email } : {}) }, (rs) => {
        let b = ''; rs.on('data', (c) => { b += c; }); rs.on('end', () => { let j = {}; try { j = JSON.parse(b); } catch (_e) { j = {}; } resolve({ status: rs.statusCode, j }); });
      });
      rq.end(data);
    });
    const partner = 'partner.arpita' + AT + 'example.org';
    const counsel = 'counsel.riya' + AT + 'example.org';
    const sub = 'subadmin.meghna' + AT + 'example.org';
    const outs = await Promise.all(['/api/v12169/studio/agents', '/api/v12169/status', '/api/v12169/hiring/tasks', '/api/v12169/followups/mine', '/api/v12169/bolna/policy', '/api/v12169/partner-support/queue'].map((u) => call('GET', u, null)));
    check('D1 every /api/v12169/* read is 401 signed out', outs.every((o) => o.status === 401), outs.map((o) => o.status).join(','));
    const pA = await call('GET', '/api/v12169/studio/agents', partner);
    const pT = await call('POST', '/api/v12169/studio/practice/turn', partner, { desk: 'franchise', text: 'hi' });
    const pQ = await call('POST', '/api/v12169/studio/taught', partner, { desk: 'franchise', question: 'abc', idealReply: 'def' });
    check('D2 Partner / Arpita: 403 on every Studio API (zero paid features)', pA.status === 403 && pT.status === 403 && pQ.status === 403);
    const cA = await call('GET', '/api/v12169/studio/agents', CMD);
    check('D3 CMD sees all 4 agents with role, desk number, prompt summary, taught count', cA.status === 200 && cA.j.agents.length === 4 && cA.j.agents.every((a) => a.deskNumber && a.role && typeof a.taughtCount === 'number') && /Priya/.test(cA.j.agents.find((a) => a.desk === 'franchise').promptSummary), JSON.stringify(cA.j).slice(0, 300));
    check('D4 Studio says it never dials; Bulk & Auto-Pilot paused by default', cA.j.neverDials === true && cA.j.bulkAutopilotPaused === true);
    const kA = await call('GET', '/api/v12169/studio/agents', counsel);
    const kT = await call('POST', '/api/v12169/studio/practice/turn', counsel, { desk: 'franchise', text: 'fees?' });
    check('D5 Counselor: Riya + Meera only; Priya desk → 403', kA.status === 200 && kA.j.agents.map((a) => a.desk).sort().join(',') === 'alumni,student_leads' && kT.status === 403);
    const t1 = await call('POST', '/api/v12169/studio/practice/turn', CMD, { desk: 'franchise', text: 'Franchise ka investment kitna hai?', history: [] });
    check('D6 practice turn uses the live Bolna prompt + brain pack (Gemini), returns a reply', t1.status === 200 && t1.j.source === 'LIVE_PROMPT' && /Senior Franchise Advisor/.test(lastSys) && /Samyak brain pack/.test(lastSys) && t1.j.neverDials === true, JSON.stringify(t1.j));
    const fbBad = await call('POST', '/api/v12169/studio/feedback', CMD, { desk: 'franchise', verdict: 'NEEDS_FIX', issueTag: 'Pricing' });
    const fbOk = await call('POST', '/api/v12169/studio/feedback', CMD, { desk: 'franchise', verdict: 'NEEDS_FIX', issueTag: 'Fees', agentReply: 'x', userText: 'y' });
    check('D7 feedback: only Tone / Accuracy / Fees / Branch / Script; saved with tester', fbBad.status === 400 && fbOk.status === 200 && db.feedback[0][9] === 'mmittal2000');
    const tq = await call('POST', '/api/v12169/studio/taught', CMD, { desk: 'franchise', question: 'Franchise ka investment kitna hai?', idealReply: 'जी, निवेश सेंटर साइज़ पर निर्भर करता है — हमारी टीम 74138.50777 से पूरी जानकारी देगी।' });
    check('D8 Teach Better Reply saved (Devanagari → hi) with author', tq.status === 200 && tq.j.activeNextTurn === true && db.taught[0].lang === 'hi' && db.taught[0].taught_by_email === CMD, JSON.stringify(db.taught[0]));
    const t2 = await call('POST', '/api/v12169/studio/practice/turn', CMD, { desk: 'franchise', text: 'Franchise ka investment kitna hai?' });
    check('D9 the taught reply is active on the very next turn (with author)', t2.status === 200 && t2.j.source === 'TAUGHT' && /निवेश/.test(t2.j.reply) && t2.j.taughtBy === 'mmittal2000', JSON.stringify(t2.j));
    const sk = await call('POST', '/api/v12169/studio/sync-live', counsel, { desk: 'student_leads', confirm: 'SYNC' });
    const sc = await call('POST', '/api/v12169/studio/sync-live', CMD, { desk: 'franchise' });
    const sy = await call('POST', '/api/v12169/studio/sync-live', CMD, { desk: 'franchise', confirm: 'SYNC' });
    check('D10 Sync to Live: counselor 403 · CMD must confirm · CMD sync snapshots first, PUTs, verifies', sk.status === 403 && sc.status === 400 && sy.status === 200 && sy.j.verified === true && db.snapshots === 1 && db.puts === 1 && db.lastPrompt.includes(RE.TAUGHT_BLOCK_START_V12169), JSON.stringify(sy.j));
    const polSub = await call('POST', '/api/v12169/bolna/policy', sub, { paused: false });
    check('D11 Bulk & Auto-Pilot switch is CMD only', polSub.status === 403);
    const bSub = await call('POST', '/api/v12138/bolna/call-batch', sub, {});
    const bCmd = await call('POST', '/api/v12138/bolna/call-batch', CMD, {});
    check('D12 Bulk / Top-25: non-CMD 403; CMD 403 "paused by CMD" while paused', bSub.status === 403 && bCmd.status === 403 && /paused by CMD/.test(bCmd.j.error));
    const cfgOn = await call('POST', '/api/v12138/bolna/config', CMD, { desks: [{ desk: 'franchise', autopilotEnabled: true }] });
    const cfgOff = await call('POST', '/api/v12138/bolna/config', CMD, { desks: [{ desk: 'franchise', autopilotEnabled: false }] });
    const tick = await call('POST', '/api/v12138/bolna/autopilot-tick', null, {});
    check('D13 Auto-Pilot: switch-on refused while paused, switch-off allowed, scheduler tick dials 0', cfgOn.status === 403 && cfgOff.status === 200 && tick.status === 200 && tick.j.paused === true && tick.j.dialled === 0);
    const lift = await call('POST', '/api/v12169/bolna/policy', CMD, { paused: false });
    RE.memoClearV12169('v12169-bulk-pause');
    const bCmd2 = await call('POST', '/api/v12138/bolna/call-batch', CMD, {});
    check('D14 CMD can lift the pause; then CMD bulk passes through', lift.status === 200 && lift.j.bulkAutopilotPaused === false && bCmd2.status === 200);
    await call('POST', '/api/v12169/bolna/policy', CMD, { paused: true }); RE.memoClearV12169('v12169-bulk-pause');
    const c1 = await call('POST', '/api/v12138/bolna/call-lead', counsel, { desk: 'student_lead', leadId: 'L1' });
    const c2 = await call('POST', '/api/v12138/bolna/call-lead', counsel, { desk: 'student_lead', leadId: 'L2' });
    check('D15 1-at-a-time: the 2nd live AI call is 409 with a clear message', c1.status === 200 && c2.status === 409 && /One AI call at a time/.test(c2.j.error), c2.status + ' ' + JSON.stringify(c2.j));
    db.calls = [{ st: 'COMPLETED' }];
    const c3 = await call('POST', '/api/v12138/bolna/call-lead', counsel, { desk: 'student_lead', leadId: 'L3' });
    check('D16 lock ends when the call row is terminal (next call allowed)', c3.status === 200);
    const dry = await call('POST', '/api/v12138/bolna/call-lead', counsel, { dryRun: true });
    check('D17 dry runs never take the lock', dry.status === 200);
    const hk = await call('GET', '/api/v12169/hiring/tasks', counsel);
    check('D18 Hiring tasks API: counselor 403', hk.status === 403);
    const rs = await call('POST', '/api/v12169/admin/release/run', sub, { mode: 'DRY_RUN' });
    const ra = await call('POST', '/api/v12169/admin/release/run', CMD, { mode: 'APPLY' });
    check('D19 release run: CMD only; APPLY needs the typed COMMIT', rs.status === 403 && ra.status === 400);
    const pq = await call('GET', '/api/v12169/partner-support/queue', counsel);
    check('D20 Partner Support queue: not for counselors', pq.status === 403);
    // v12.1.69 UX Robot fixes: the JV login is classified as a Counselor by v700 — the Studio firewall still holds.
    const jvA = await call('GET', '/api/v12169/studio/agents', JV_LOGIN);
    const jvS = await call('GET', '/api/v12169/status', JV_LOGIN);
    check('D24 Arpita JV login (not flagged Partner by v700): Studio 403, status says studioBlocked with no desks', Boolean(JV_LOGIN) && jvA.status === 403 && jvS.status === 200 && jvS.j.studioBlocked === true && Array.isArray(jvS.j.studioDesks) && jvS.j.studioDesks.length === 0, `${jvA.status} ${JSON.stringify(jvS.j).slice(0, 160)}`);
    const cS = await call('GET', '/api/v12169/status', CMD);
    check('D25 CMD status: studioBlocked false, 4 desks', cS.status === 200 && cS.j.studioBlocked === false && cS.j.studioDesks.length === 4);
    const prQ = await call('GET', '/api/v12169/partner-support/queue', PRIYANKA);
    const prA = await call('GET', '/api/v12169/studio/agents', PRIYANKA);
    check('D26 Priyanka (Franchise-Support scoped): Partner Support queue 200 by the allow-list; Studio still 403', Boolean(PRIYANKA) && prQ.status === 200 && prA.status === 403, `${prQ.status}/${prA.status}`);
    srv.close();

    // Placements robots on the real v9.9.0 router.
    const papp = express();
    require(path.join(SERVER, 'samyak_v990_jobs_placement_launchpad_engine.js')).mountV990PreHostSubdomainRouter(papp);
    const psrv = http.createServer(papp);
    await new Promise((r) => psrv.listen(0, '127.0.0.1', r));
    const pget = (u) => new Promise((resolve) => { http.get({ host: '127.0.0.1', port: psrv.address().port, path: u, headers: { 'x-samyak-subdomain': 'placements' } }, (rs) => { let b = ''; rs.on('data', (c) => { b += c; }); rs.on('end', () => resolve({ status: rs.statusCode, b, h: rs.headers })); }); });
    delete process.env.PLACEMENTS_PUBLIC_INDEX_ENABLED;
    const r0 = await pget('/robots.txt'); const v0 = await pget('/vault'); const h0 = await pget('/');
    process.env.PLACEMENTS_PUBLIC_INDEX_ENABLED = 'true';
    const r1 = await pget('/robots.txt'); const v1 = await pget('/vault/x'); const h1 = await pget('/');
    delete process.env.PLACEMENTS_PUBLIC_INDEX_ENABLED;
    check('D21 placements default: robots Disallow all, page noindex (meta + header)', /Disallow: \/\n/.test(r0.b) && h0.h['x-robots-tag'] === 'noindex, nofollow' && /<meta name="robots" content="noindex, nofollow"/.test(h0.b));
    check('D22 placements flag ON: public page indexable, robots allows / but not /vault', /Allow: \//.test(r1.b) && /Disallow: \/vault/.test(r1.b) && h1.h['x-robots-tag'] === 'index, follow');
    check('D23 /vault is 403 + noindex whatever the flag', v0.status === 403 && v1.status === 403 && v0.h['x-robots-tag'] === 'noindex, nofollow' && v1.h['x-robots-tag'] === 'noindex, nofollow');
    psrv.close();
  }

  console.log(`\nGate 188: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 188 crashed', e && e.stack); process.exit(1); });
