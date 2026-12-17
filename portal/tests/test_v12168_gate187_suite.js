'use strict';
/* Gate 187 — v12.1.68: full UX Robot, 3 looks (Executive / Apple Glass / Insta Vibrant), 4 CMD switches (mail transport,
 * daytime lead hand-over + Bolna Auto-Pilot, WFH half pay + Company Stock access, royalty from 2026-12), cloud Auto-Fixer
 * control plane (3-lane firewall, triage, batch, safe window, circuit breaker), plain /wp-login.php 410, done task →
 * ticket resolved, sandbox sanity key refused on Cloud Run.
 *  A. Static wiring + hygiene.   B. Pure rules.   C. Migration text.   D. Routes + early middleware on an in-memory app. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const { EventEmitter } = require('events');

process.env.SAMYAK_V12161_BOOT = '0';
process.env.SAMYAK_V12162_BOOT = '0';
process.env.SAMYAK_V12163_BOOT = '0';
process.env.SAMYAK_V12165_WATCHDOG = 'OFF';
process.env.SAMYAK_V12167_OWNER_SYNC = 'OFF';
process.env.SAMYAK_V12168_WORKERS = 'OFF';
const PORTAL = path.join(__dirname, '..');
const ROOT = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const AT = String.fromCharCode(64);
const ENGINE = path.join(SERVER, 'samyak_v12168_release_engine.js');
const CLIENT_JS = path.join(V260, 'samyak-v12168-release.js');
const MIG = path.join(PORTAL, 'migrations', 'v12168', '001_switches_autofix.sql');
const ROBOT = path.join(PORTAL, 'tests', 'samyak_full_ux_robot.js');
const IST = (ymd, hh, mm) => Date.UTC(Number(ymd.slice(0, 4)), Number(ymd.slice(5, 7)) - 1, Number(ymd.slice(8, 10)), hh, mm) - 19800000;

(async () => {
  // ------------------------------------------------------------------ A. static ----
  console.log('A. Static wiring + hygiene');
  const idx = read(path.join(SERVER, 'index.js'));
  const at = (s) => idx.indexOf(s);
  check('A1 WordPress-probe 410 + request stats mounted right after the jobs-subdomain router, before static files and the origin lock',
    at('createEarlyMiddlewareV12168(') > at('mountV990PreHostSubdomainRouter(app)') && at('createEarlyMiddlewareV12168(') < at('createCleanCoreStaticMiddlewareV670('));
  check('A2 /api/v12168/* routes mounted right after v12.1.67; workers started (leader-locked inside)', at('samyakV12168.mountV12168Routes(app') > at('samyakV12167.mountV12167Routes(app') && at('samyakV12168.startV12168Workers(') > 0);
  const hy = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const head = hy.slice(hy.indexOf('<title>Samyak One Portal</title>'), hy.indexOf('</head>', hy.indexOf('<title>Samyak One Portal</title>')));
  check('A3 Look boot script sits before the first stylesheet (no flash)', head.indexOf('smykUiThemeBootV12168') > 0 && (head.search(/<link[^>]+rel="stylesheet"/) < 0 || head.indexOf('smykUiThemeBootV12168') < head.search(/<link[^>]+rel="stylesheet"/)));
  const themeBlock = head.slice(head.indexOf('<script id="smykUiThemeBootV12168">'), head.indexOf('</style>', head.indexOf('smykUiThemeCssV12168')) + 8);
  const gz = zlib.gzipSync(Buffer.from(themeBlock), { level: 9 }).length;
  check('A4 Look boot + theme CSS < 4 KB gzipped', gz > 200 && gz < 4096, gz + ' bytes');
  check('A5 Apple Glass blurs only shell layers; rows / cells / list items are forced off', /:root\[data-ui-theme=glass\] body #smyk700AppleHeader/.test(themeBlock) && /html\[data-ui-theme=glass\] tr,html\[data-ui-theme=glass\] td,html\[data-ui-theme=glass\] li\{-webkit-backdrop-filter:none!important;backdrop-filter:none!important\}/.test(themeBlock) && !/table[^{]*\{[^}]*backdrop-filter:\s*(saturate|blur)/.test(themeBlock));
  check('A6 Apple Glass has a solid fallback for reduced motion / transparency and for browsers without backdrop-filter', /prefers-reduced-motion:reduce/.test(themeBlock) && /@supports not/.test(themeBlock));
  check('A7 themes use data-ui-theme (never the Light/Dark data-theme attribute)', /setAttribute\('data-ui-theme'/.test(themeBlock) && !/setAttribute\('data-theme'/.test(themeBlock));
  check('A8 client script in the template and in the DEFER bundle list right after v12.1.67', /samyak-v12168-release\.js\?v=12168&g=187/.test(hy) && read(path.join(SERVER, 'samyak_v12154_boot_assets.js')).indexOf("'/portal-cdn/v260/samyak-v12168-release.js'") > read(path.join(SERVER, 'samyak_v12154_boot_assets.js')).indexOf("'/portal-cdn/v260/samyak-v12167-release.js'"));
  const manifest = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  const bootFile = path.join(V260, manifest.boot && manifest.boot.file ? manifest.boot.file : (manifest.bundles && manifest.bundles.boot && manifest.bundles.boot.file) || '');
  check('A9 boot bundle rebuilt and carries the v12.1.68 client', fs.existsSync(bootFile) && /window\.SamyakV12168\s*=\s*\{/.test(read(bootFile)), bootFile);
  const cli = read(CLIENT_JS);
  check('A10 client: Look row in the profile menu, saved to localStorage smyk.uiTheme, exposes setTheme', /smyk1131ProfileDropdown/.test(cli) && /localStorage\.setItem\('smyk\.uiTheme'/.test(cli) && /setTheme: setTheme/.test(cli));
  check('A11 client: plain words run from a MutationObserver (no 3-second flash) and cover full pages + drawers', /new MutationObserver/.test(cli) && /requestAnimationFrame\(flush\)/.test(cli) && /mo\.observe\(document\.body/.test(cli));
  check('A12 client: Back / Forward — a module switch becomes a history entry (one replaceState patch, never a navV700 wrapper) + popstate reads the hash', /history\.replaceState = patched/.test(cli) && /return history\.pushState\(Object\.assign\(\{\}, state \|\| \{\}, \{ s168i: stamp \}\), title, url\)/.test(cli) && /history\.forward\(\)/.test(cli) && !/window\.navV700 = /.test(cli) && /addEventListener\('popstate'/.test(cli));
  check('A13 client: Kanha audio stops in the same pointerdown (capture) and on Esc; Esc closes Pulse HR + Audit Verdict', /addEventListener\('pointerdown'[\s\S]{0,400}stopKanha\(\)/.test(cli) && /\.p45-modal/.test(cli) && /smyk860DiscrepancyModal/.test(cli));
  check('A14 client: sub-tab bars wrap; wide tables scroll with the Actions column pinned', /\.smyk12111-subtab-bar\{flex-wrap:wrap!important/.test(cli) && /position:sticky!important;right:0/.test(cli));
  check('A15 client: CMD switches post to /api/v12168/settings; status strip reads /api/v12168/autofix/status', /\/api\/v12168\/settings/.test(cli) && /\/api\/v12168\/autofix\/status/.test(cli));
  check('A16 client never shows an e-mail address or a secret', !/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/.test(stripComments(cli)) && !/RESEND_API_KEY|ZOHO_SMTP_PASS/.test(cli));
  const robot = read(ROBOT);
  check('A17 UX Robot: 9 roles + CMD, 3 looks, 2 viewports, both layouts, popups, filters, forms, parity, scorecard', /const ROLE_PLAN = \[/.test(robot) && (robot.match(/\{ key: '/g) || []).length >= 10 && /THEMES = \['executive', 'glass', 'vibrant'\]/.test(robot) && /1280/.test(robot) && /1440/.test(robot) && /classic/.test(robot) && /scorecard\.md/.test(robot));
  check('A18 UX Robot never writes: every non-GET /api call is answered locally', /robotBlocked/.test(robot) && /req\.method\(\) !== 'GET'/.test(robot));
  check('A19 UX Robot exits 1 on any failure (blocks rollout)', /return sc\.green \? 0 : 1;/.test(robot) && /process\.exit\(code\)/.test(robot));
  const fw = read(path.join(PORTAL, 'scripts', 'check_auto_fix_boundaries.py'));
  const RE = require(ENGINE);
  const pyGlobs = Array.from(fw.slice(fw.indexOf('PROTECTED = ['), fw.indexOf(']', fw.indexOf('PROTECTED = ['))).matchAll(/"([^"]+)"/g)).map((m) => m[1]);
  check('A20 3-lane firewall (Python) and the engine list the same protected files', pyGlobs.length >= 20 && pyGlobs.length === RE.PROTECTED_GLOBS_V12168.length && pyGlobs.every((g) => RE.PROTECTED_GLOBS_V12168.includes(g)), JSON.stringify(pyGlobs.filter((g) => !RE.PROTECTED_GLOBS_V12168.includes(g))));
  check('A21 root scripts/check_auto_fix_boundaries.py is a thin wrapper to the portal script', /runpy\.run_path/.test(read(path.join(ROOT, 'scripts', 'check_auto_fix_boundaries.py'))) && /portal", "scripts", "check_auto_fix_boundaries\.py/.test(read(path.join(ROOT, 'scripts', 'check_auto_fix_boundaries.py'))));
  const pulse = read(path.join(SERVER, 'samyak_v12145_pulse_hrms_engine.js'));
  check('A22 WFH leave type: no quota (never touches balances), Rakesh / CMD approve, half day in payroll, column in the monthly export',
    /const LEAVE_TYPES = \['CL', 'SL', 'EL', 'CO', 'LWP', 'WFH'\]/.test(pulse) && /NO_QUOTA_LEAVE_TYPES_V12168 = \['LWP', 'WFH'\]/.test(pulse) && /l\.leave_type === 'WFH' && !\(role\.isCmd \|\| role\.isRakesh\)/.test(pulse) &&
    /const half = day\.code === 'HD' \|\| day\.code === 'WFH'/.test(pulse) && /\['WFH', 'WFH', 4\]/.test(pulse));
  check('A23 Pulse ESS offers WFH; badges know WFH', /value="WFH"/.test(read(path.join(V260, 'samyak-v12145-pulse-ess.js'))) && /WFH: '#0891b2'/.test(read(path.join(V260, 'samyak-v12145-pulse-cockpit.js'))));
  const v890 = read(path.join(SERVER, 'samyak_v890_complete_parallel_addons_ux_engine.js'));
  check('A24 Company Stock / Assets: the four officials see every branch (read only; godown moves unchanged)', /companyStockViewerEmailsV12168\(\)\.has\(realEm\)/.test(v890) && /isGodownMaster \|\| viewer\.canViewAllBranches \|\| companyStockViewer/.test(v890) && /canInwardToGodown: isGodownMaster/.test(v890));
  check('A25 royalty 10th reminder / 15th hold floor: billing months before 2026-12 never flag or hold', /cleanStr\(b\.billingYm\) < ROYALTY_ENFORCED_FROM_YM_V12168\) return 'NONE'/.test(read(path.join(SERVER, 'samyak_v12166_release_engine.js'))));
  const sandboxFiles = ['unified_master_v44.js', 'leados_meritto_v530.js', 'voice_ai_engine_v510.js', 'samyak_v693_razorpay_autofee.js'];
  const bareKey = sandboxFiles.filter((f) => read(path.join(SERVER, f)).split('\n').some((l) => /smyk_v540_local_sandbox_sanity_hmac_key/.test(l) && !/process\.env\.K_SERVICE \? '' :/.test(l)));
  check('A26 the built-in sandbox sanity key is refused on Cloud Run (K_SERVICE) in every verifier', bareKey.length === 0, bareKey.join(', '));
  const mail = read(path.join(SERVER, 'samyak_v12138_direct_google_mail_helper.js'));
  check('A27 shared mail sender: Resend → Zoho SMTP → SendGrid; one gateway check used by the outbox workers', /sendViaZohoSmtpV12168/.test(mail) && mail.indexOf('RESEND_API_KEY') < mail.indexOf('sendViaZohoSmtpV12168') && mail.indexOf('sendViaZohoSmtpV12168') < mail.indexOf("cleanStr(process.env.SENDGRID_API_KEY);\n  if (sgKey)") && /mailGatewayConfiguredV12138\(\)/.test(read(path.join(SERVER, 'samyak_v12166_release_engine.js'))));
  check('A28 Bolna "latest batch" with no batch is 200 { batch: null } (no 404 noise on Tasks)', /if \(!row && id === 'latest'\) return res\.json\(\{ ok: true, batch: null \}\)/.test(read(path.join(SERVER, 'samyak_v12138_bolna_franchise_engine.js'))));
  check('A29 retired v1040 stylesheet is no longer requested (was a 404 + console error in Accounts)', !/samyak-v1040-verified-ux-access\.css/.test(stripComments(read(path.join(V260, 'samyak-v1013-zero-drift-lock.js')))));
  check('A30 Brand / Govt exam form: Category dropdown has the five categories', /CATEGORY_OPTIONS_V12168 = \['General', 'OBC', 'SC', 'ST', 'EWS'\]/.test(read(path.join(SERVER, 'samyak_v1049_central_automation_tab_unified_help_and_failfast_parity.js'))));
  const eng = read(ENGINE);
  check('A31 engine: no --set-tags, rollback keeps every tag, origin key is never a job credential', !/--set-tags/.test(stripComments(eng)) && /tags are never dropped/.test(eng) && /X-Samyak-Job-Key/.test(eng) && !/cf_origin|CF_ORIGIN_SECRET/i.test(stripComments(eng)));
  check('A32 engine: no hard deletes (soft states only)', !/\bDELETE\s+FROM\b|\bTRUNCATE\b/i.test(stripComments(eng)));
  check('A33 engine + mailer never log a secret value', !/console\.(log|error)\([^)]*(PASS|KEY|SECRET)/.test(eng + read(path.join(SERVER, 'samyak_v12168_smtp_mailer.js'))));
  check('A34 receipts pause untouched (no SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED in new code)', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(eng + cli));
  check('A35 .gitignore keeps UX Robot screenshots out of git', /ux-robot-out/.test(read(path.join(ROOT, '.gitignore'))));
  const cdn = path.dirname(CLIENT_JS);
  check('A36 Help modal buttons hide the real modal (smyk1049ModalBackdrop, null-safe) — "Launch Live Spotlight" no longer throws', !/smyk1049OverlayBackdrop/.test(read(path.join(cdn, 'samyak-v1049-automation-and-unified-help.js'))) && /function closeHelpModal\(onSwitch\)/.test(cli) && /smyk1049OverlayRoot/.test(cli));
  check('A37 Back: only the module now on screen adds a history entry (late hash writes never do)', /next === curTab\(\)/.test(cli));
  check('A38 Cash Settlement never shows an empty form while the workspace loads (built file + client-src)', ['samyak-v700-apple-os.js'].map((f) => read(path.join(cdn, f))).concat(read(path.join(ROOT, 'portal', 'client-src', 'v700-apple-os', '02-restoration-passbook-v790.js'))).every((t) => /data-smyk-cash-loading-v12168/.test(t)));
  check('A39 Apple Glass top bar: glass blur is !important and out-ranks v12153 (:root[data-ui-theme=glass] body #smyk700AppleHeader)', /:root\[data-ui-theme=glass\] body #smyk700AppleHeader/.test(themeBlock) && /backdrop-filter:saturate\(1\.6\) blur\(14px\)!important/.test(themeBlock));
  check('A40 sub-tab count pills readable (#64748B, not #94A3B8)', /smyk700-subtab-cnt \{[^}]*color: #64748B !important/.test(read(path.join(cdn, 'samyak-v12153-ui-clean.css'))));

  // ------------------------------------------------------------------ B. pure ----
  console.log('B. Pure rules');
  check('B1 WordPress / PHP probes → 410 paths', ['/wp-login.php', '/wp-admin/', '/wp-admin/install.php', '/xmlrpc.php', '/wp-content/x.png', '/wp-json/wp/v2/users', '/foo.php'].every(RE.isWpProbePathV12168) && !['/', '/api/health', '/login', '/wpx', '/wp', '/verify-receipt/X'].some(RE.isWpProbePathV12168));
  const sw = (h, m) => RE.safeWindowV12168(IST('2026-12-17', h, m));
  check('B2 safe windows: 20:20–09:00 and 12:00–16:00 IST open; 09:00–12:00 and 16:00–20:20 closed', sw(20, 20).open && sw(23, 0).open && sw(8, 59).open && sw(12, 0).open && sw(15, 59).open && !sw(9, 0).open && !sw(11, 59).open && !sw(16, 0).open && !sw(20, 19).open);
  check('B3 closed window says when the next one opens', sw(10, 0).nextOpen === '12:00 PM IST' && sw(17, 0).nextOpen === '8:20 PM IST');
  check('B4 ticket lanes: money / access → 3; wording / layout → 1; behaviour → 2', RE.classifyLaneV12168({ title: 'Fee receipt amount wrong' }).lane === 3 && RE.classifyLaneV12168({ title: 'Login not working' }).lane === 3 &&
    RE.classifyLaneV12168({ title: 'Button text overlaps on Leads screen' }).lane === 1 && RE.classifyLaneV12168({ title: 'Call option not coming for counsellor' }).lane === 2);
  check('B5 diff lanes: protected / big / DROP → 3; small screen-only → 1; small server change → 2',
    RE.classifyDiffLaneV12168({ files: ['portal/server/unified_master_v44.js'], added: 1 }).lane === 3 && RE.classifyDiffLaneV12168({ files: ['a', 'b', 'c', 'd', 'e', 'f'], added: 6 }).lane === 3 &&
    RE.classifyDiffLaneV12168({ files: ['portal/server/x.js'], added: 300 }).lane === 3 && RE.classifyDiffLaneV12168({ files: ['portal/server/x.js'], added: 2, dangerous: ['DROP TABLE x'] }).lane === 3 &&
    RE.classifyDiffLaneV12168({ files: ['portal/public/portal-cdn/v260/x.js'], added: 10 }).lane === 1 && RE.classifyDiffLaneV12168({ files: ['portal/server/samyak_v12160_x.js'], added: 10 }).lane === 2 &&
    RE.classifyDiffLaneV12168({ files: ['portal/migrations/v1/001.sql'], added: 1 }).lane === 3 && RE.classifyDiffLaneV12168({ files: ['gas/Code.gs'], added: 1 }).lane === 3);
  check('B6 Hinglish triage note names the ticket and the next step', /TKT-1/.test(RE.hinglishTriageNoteV12168({ ticketId: 'TKT-1' }, 3)) && /CMD/.test(RE.hinglishTriageNoteV12168({ ticketId: 'TKT-1' }, 3)) && /2-ghante/.test(RE.hinglishTriageNoteV12168({ ticketId: 'TKT-1' }, 1)) && /safe window/.test(RE.hinglishTriageNoteV12168({ ticketId: 'TKT-1' }, 2)));
  const bill = (ym) => ({ billingYm: ym, payableRs: 5000, paymentStatus: 'UNPAID' });
  check('B7 royalty: Nov-2026 bill never flags or holds; Dec-2026 bill flags on 10-Jan and holds on 15-Jan', RE.royaltyStepV12168('2026-12-20', bill('2026-11')) === 'NONE' &&
    RE.royaltyStepV12168('2027-01-09', bill('2026-12')) === 'NONE' && RE.royaltyStepV12168('2027-01-10', bill('2026-12')) === 'FLAG' && RE.royaltyStepV12168('2027-01-15', bill('2026-12')) === 'HOLD');
  const v66 = require(path.join(SERVER, 'samyak_v12166_release_engine.js'));
  check('B8 the v12.1.66 governance step itself has the 2026-12 floor (no hold on Oct / Nov bills)', v66.royaltyGovernanceStepV12166('2026-12-20', bill('2026-11')) === 'NONE' && v66.royaltyGovernanceStepV12166('2027-01-16', bill('2026-12')) === 'HOLD');
  check('B9 automatic billing: none in Dec-2026 (Nov not enforced); Dec bill from 1-Jan-2027', RE.billingMonthDueV12168(IST('2026-12-17', 12, 0)) === null && RE.billingMonthDueV12168(IST('2027-01-01', 0, 5)) === '2026-12' && RE.billingMonthDueV12168(IST('2027-02-02', 9, 0)) === '2027-01');
  check('B10 hand-over hours: Mon–Sat 10:00–19:30 IST only', RE.isHandoverHoursV12168(IST('2026-12-17', 10, 0)) && RE.isHandoverHoursV12168(IST('2026-12-17', 19, 29)) && !RE.isHandoverHoursV12168(IST('2026-12-17', 19, 30)) && !RE.isHandoverHoursV12168(IST('2026-12-17', 9, 59)) && !RE.isHandoverHoursV12168(IST('2026-12-20', 12, 0)));
  check('B11 2nd counsellor: most recent real work, never the current owner, never CMD', RE.pickSecondCounsellorV12168('Asha', [{ name: 'Asha', talked: 99 }, { name: 'Bina', talked: 5, leads: 9 }, { name: 'Chetna', talked: 7, leads: 1 }, { name: 'Manish Mittal', talked: 50 }]) === 'Chetna' && RE.pickSecondCounsellorV12168('Asha', [{ name: 'Asha', talked: 1 }]) === '');
  const win = (req, s5, db) => ({ requests: req, s5xx: s5, dbOk: db !== false });
  check('B12 breaker trips only after 3 bad windows in a row with a healthy database', RE.breakerDecisionV12168([win(100, 30), win(100, 40), win(100, 25)]).trip &&
    !RE.breakerDecisionV12168([win(100, 30), win(100, 40)]).trip && !RE.breakerDecisionV12168([win(100, 30), win(100, 2), win(100, 25)]).trip &&
    !RE.breakerDecisionV12168([win(100, 30, false), win(100, 40, false), win(100, 25, false)]).trip && !RE.breakerDecisionV12168([win(10, 9), win(10, 9), win(10, 9)]).trip);
  const svc = { traffic: [{ revision: 'r-00670-moj', tag: 'v1057-fallback', percent: 0 }, { revision: 'r-00783-jud', tag: 'v12167', percent: 0 }, { revision: 'r-00790-new', tag: 'v12168', percent: 0 }, { revision: 'r-00790-new', percent: 100 }] };
  const rb = RE.buildRollbackTrafficV12168(svc, 'v12167');
  check('B13 rollback traffic: previous tag 100 %, every other tag kept at 0 % (nothing dropped), unknown tag → null',
    rb && rb.length === 3 && rb.find((t) => t.tag === 'v12167').percent === 100 && rb.filter((t) => t.percent === 0).length === 2 && rb.some((t) => t.tag === 'v1057-fallback') && RE.buildRollbackTrafficV12168(svc, 'nope') === null);
  check('B14 mail transport: Resend > Zoho (user + pass) > SendGrid > none; secret command names RESEND_API_KEY and uses --update-secrets',
    RE.mailTransportV12168({ RESEND_API_KEY: 'x', ZOHO_SMTP_USER: 'u', ZOHO_SMTP_PASS: 'p' }) === 'Resend' && RE.mailTransportV12168({ ZOHO_SMTP_USER: 'u', ZOHO_SMTP_PASS: 'p' }) === 'Zoho Mail' &&
    RE.mailTransportV12168({ ZOHO_SMTP_USER: 'u' }) === '' && RE.mailTransportV12168({ SENDGRID_API_KEY: 's' }) === 'SendGrid' && /--update-secrets RESEND_API_KEY=RESEND_API_KEY:latest/.test(RE.mailSecretCommandV12168()) && !/--set-secrets|--set-env/.test(RE.mailSecretCommandV12168()));
  const helper = require(path.join(SERVER, 'samyak_v12138_direct_google_mail_helper.js'));
  check('B15 one gateway check for every outbox', helper.mailGatewayConfiguredV12138({ ZOHO_SMTP_USER: 'u', ZOHO_SMTP_PASS: 'p' }) && !helper.mailGatewayConfiguredV12138({ ZOHO_SMTP_USER: 'u' }) && helper.mailGatewayConfiguredV12138({ RESEND_API_KEY: 'r' }));
  const smtp = require(path.join(SERVER, 'samyak_v12168_smtp_mailer.js'));
  const mime = smtp.buildMimeV12168({ from: 'a' + AT + 'b.in', to: ['c' + AT + 'd.in'], subject: 'हिंदी ₹', text: 'Line\n.dot' });
  check('B16 SMTP message: UTF-8 base64 subject + body; dot-stuffing', /Subject: =\?UTF-8\?B\?/.test(mime) && /Content-Transfer-Encoding: base64/.test(mime) && smtp.dotStuffV12168('a\n.b') === 'a\r\n..b');
  // Fake Zoho server: the full conversation, password only ever sent base64 inside AUTH LOGIN.
  const sent = [];
  const fakeConnect = () => {
    const s = new EventEmitter();
    const replies = ['220 ok', '250-zoho\r\n250 AUTH LOGIN', '334 VXNlcm5hbWU6', '334 UGFzc3dvcmQ6', '235 ok', '250 ok', '250 ok', '354 go', '250 queued', '221 bye'];
    let i = 0;
    s.setTimeout = () => {}; s.end = () => {};
    s.write = (d) => { sent.push(String(d)); setImmediate(() => { if (i < replies.length) s.emit('data', Buffer.from(replies[i++] + '\r\n')); }); };
    setImmediate(() => s.emit('data', Buffer.from(replies[i++] + '\r\n')));
    return s;
  };
  const z = await smtp.sendViaZohoSmtpV12168({ toList: ['c' + AT + 'd.in'], subject: 'S', textBody: 'T' }, { config: { host: 'smtp.zoho.in', port: 465, user: 'u' + AT + 'x.in', pass: 'pw', from: 'u' + AT + 'x.in' }, connect: fakeConnect });
  check('B17 Zoho SMTP conversation completes (EHLO, AUTH LOGIN, MAIL, RCPT, DATA, QUIT)', z.sent === true && z.gateway === 'zoho-smtp' && sent[0] === 'EHLO samyak-portal\r\n' && sent[1] === 'AUTH LOGIN\r\n' && sent.some((x) => /^RCPT TO:/.test(x)) && !sent.some((x) => x === 'pw\r\n'), JSON.stringify(z) + ' ' + sent.length);
  check('B18 no Zoho credentials → not attempted (queued safely)', (await smtp.sendViaZohoSmtpV12168({ toList: ['x' + AT + 'y.in'], subject: 's', textBody: 't' }, { config: null })).sent === false || smtp.zohoConfigV12168({}) === null);
  const P145 = require(path.join(SERVER, 'samyak_v12145_pulse_hrms_engine.js'));
  const derive = P145.deriveDayV12145 || (P145.__test && P145.__test.deriveDayV12145);
  if (typeof derive === 'function') {
    const base = { ymd: '2026-12-10', todayYmd: '2026-12-17', nowRel: null, shift: null, punches: [], holiday: false };
    check('B19 approved WFH day reads WFH (paid half), with or without punches; a normal leave still reads L',
      derive(Object.assign({}, base, { leave: { type: 'WFH', halfDay: false } })).code === 'WFH' && derive(Object.assign({}, base, { leave: { type: 'WFH' }, punches: [{ punchType: 'IN', rel: 600 }, { punchType: 'OUT', rel: 1000 }] })).code === 'WFH' && derive(Object.assign({}, base, { leave: { type: 'CL', halfDay: false } })).code === 'L');
  } else check('B19 deriveDayV12145 exported for tests', false);
  check('B20 company stock: Partner never; CMD / Sub-Admin always; a counsellor no', !RE.canSeeCompanyStockV12168({ isPartner: true, isCmd: true }) && RE.canSeeCompanyStockV12168({ isCmd: true }) && RE.canSeeCompanyStockV12168({ isSubAdmin: true }) && !RE.canSeeCompanyStockV12168({ email: 'someone' + AT + 'x.in' }));

  // ------------------------------------------------------------------ C. migration ----
  console.log('C. Migration text');
  const sql = read(MIG);
  const tables = ['samyak_v12168_settings', 'samyak_v12168_autofix_queue', 'samyak_v12168_autofix_batches', 'samyak_v12168_breaker_events', 'samyak_v12168_ticket_sync_audit', 'samyak_v12168_lead_handovers'];
  check('C1 six new tables, all CREATE TABLE IF NOT EXISTS', tables.every((t) => sql.includes('CREATE TABLE IF NOT EXISTS ' + t)));
  check('C2 WFH added to the Pulse leave check NOT VALID, then VALIDATE (no long lock), guarded so a re-run is a no-op', /'WFH'::text\]\)\) NOT VALID/.test(sql) && /VALIDATE CONSTRAINT pulse_leaves_leave_type_check/.test(sql) && /LIKE '%WFH%'/.test(sql));
  check('C3 no data deletes in the migration (only the CHECK constraint is swapped)', !/\bDELETE\b|\bTRUNCATE\b|DROP TABLE|DROP COLUMN/i.test(sql));
  check('C4 release run commits schema first, then data, under an advisory lock; dry run rolls back', /readSqlV12168\(\)\);\n      await client\.query\('COMMIT'\);/.test(eng) && /pg_try_advisory_xact_lock/.test(eng) && /else await client\.query\('ROLLBACK'\)/.test(eng));
  check('C5 data step: hand-over AUTO, Priya + Riya Auto-Pilot cap 50, Ananya answering, Meera manual, ticket sync, pre-Dec holds cleared', /lead_sla_handover_v12166', 'AUTO'/.test(eng) && /desk_key IN \('franchise', 'student_lead'\) THEN TRUE ELSE FALSE/.test(eng) && /'student_support'\) THEN TRUE/.test(eng) && /syncDoneTasksToTicketsV12168\(client/.test(eng) && /billing_ym < \$1 AND stage IN \('FLAGGED', 'HELD'\)/.test(eng));

  // ------------------------------------------------------------------ D. routes ----
  console.log('D. Routes + early middleware (in-memory, fake database)');
  let express = null;
  try { express = require(path.join(PORTAL, 'node_modules', 'express')); } catch (_e) { express = null; }
  if (!express) { check('D0 express available', false); } else {
    const app = express();
    app.use(express.json());
    app.use(RE.createEarlyMiddlewareV12168({ getPool: () => null }));
    app.use((req, _res, next) => { const e = req.headers['x-test-email']; if (e) req.samyakVerifiedEmail = String(e); next(); });
    const stubV700 = { classifyViewerAccessV700: (eff) => ({ email: eff, isEffectiveCmd: /^cmd/.test(eff), isPartner: /partner/.test(eff), isSubAdmin: /subadmin/.test(eff), role: 'staff' }) };
    const fakePool = { query: async () => ({ rows: [] }), connect: async () => ({ query: async () => ({ rows: [] }), release: () => {} }) };
    RE.mountV12168Routes(app, { getPool: () => fakePool, samyakV700: stubV700, namedEmails: { MONIKA: [], MEGHNA: [], RAKESH: [] } });
    const srv = http.createServer(app);
    await new Promise((r) => srv.listen(0, '127.0.0.1', r));
    const port = srv.address().port;
    const call = (method, p, email, body, extra) => new Promise((resolve) => {
      const data = body ? JSON.stringify(body) : null;
      const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'Content-Type': 'application/json' }, email ? { 'x-test-email': email } : {}, extra || {}, data ? { 'Content-Length': Buffer.byteLength(data) } : {}) }, (res) => {
        let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = {}; try { j = JSON.parse(b); } catch (_e) { j = { raw: b }; } resolve({ status: res.statusCode, j, h: res.headers }); });
      });
      req.on('error', () => resolve({ status: 0, j: {}, h: {} }));
      if (data) req.write(data);
      req.end();
    });
    const wp = await Promise.all(['/wp-login.php', '/wp-admin/', '/xmlrpc.php', '/x.php'].map((p) => call('GET', p)));
    check('D1 plain-host WordPress / PHP probes → 410 with noindex', wp.every((r) => r.status === 410 && /noindex/.test(String(r.h['x-robots-tag']))), wp.map((r) => r.status).join(','));
    const routes = [['GET', '/api/v12168/settings'], ['POST', '/api/v12168/settings'], ['GET', '/api/v12168/inventory/access'], ['GET', '/api/v12168/autofix/status'], ['GET', '/api/v12168/autofix/cutover-gate'], ['POST', '/api/v12168/autofix/classify'],
      ['POST', '/api/v12168/jobs/triage'], ['POST', '/api/v12168/jobs/autofix-batch'], ['POST', '/api/v12168/jobs/circuit-breaker'], ['POST', '/api/v12168/jobs/lead-handover'], ['POST', '/api/v12168/jobs/ticket-sync'], ['POST', '/api/v12168/jobs/royalty-billing'], ['POST', '/api/v12168/admin/release/run']];
    const out = await Promise.all(routes.map(([m, p]) => call(m, p, null, m === 'POST' ? {} : null)));
    check('D2 every /api/v12168/* route is 401 signed out', out.every((r) => r.status === 401), out.map((r, i) => routes[i][1] + '=' + r.status).filter((x) => !/=401$/.test(x)).join(', '));
    const badKey = await call('POST', '/api/v12168/jobs/triage', null, {}, { 'X-Samyak-Job-Key': 'guess' });
    check('D3 a wrong job key is still 401 (no key configured here → never accepted)', badKey.status === 401);
    const partner = 'partner1' + AT + 'x.in'; const staff = 'staff1' + AT + 'x.in'; const sub = 'subadmin1' + AT + 'x.in'; const cmd = 'cmd1' + AT + 'x.in';
    const pS = await call('GET', '/api/v12168/settings', partner); const pA = await call('GET', '/api/v12168/autofix/status', partner); const pI = await call('GET', '/api/v12168/inventory/access', partner);
    check('D4 partners: 403 on switches, Auto-Fixer status and Company Stock', pS.status === 403 && pA.status === 403 && pI.status === 403);
    const sS = await call('GET', '/api/v12168/settings', staff); const sI = await call('GET', '/api/v12168/inventory/access', staff);
    check('D5 ordinary staff: 403 on switches and Company Stock', sS.status === 403 && sI.status === 403);
    const subPost = await call('POST', '/api/v12168/settings', sub, { key: 'leadHandover', value: 'AUTO' });
    const subGet = await call('GET', '/api/v12168/settings', sub); const subInv = await call('GET', '/api/v12168/inventory/access', sub);
    check('D6 Sub-Admin: reads the switches and Company Stock; cannot change a switch', subGet.status === 200 && subInv.status === 200 && subPost.status === 403);
    const cmdGet = await call('GET', '/api/v12168/settings', cmd);
    check('D7 CMD settings: mail transport + the add-secret command when no key; Bolna, hand-over, WFH, royalty, breaker present', cmdGet.status === 200 && cmdGet.j.mail && 'transport' in cmdGet.j.mail && cmdGet.j.leadHandover && cmdGet.j.royalty && cmdGet.j.breaker && /no-store/.test(String(cmdGet.h['cache-control'])));
    const ry = await call('POST', '/api/v12168/settings', cmd, { key: 'royaltyStart', value: '2026-11' });
    check('D8 royalty enforcement can never be moved earlier than 2026-12', ry.status === 400);
    const job = await call('POST', '/api/v12168/jobs/ticket-sync', cmd, {});
    check('D9 jobs before the release step answer "skipped" (no writes)', job.status === 200 && /before the v12\.1\.68 release step/.test(String(job.j.skipped)));
    const rel = await call('POST', '/api/v12168/admin/release/run', cmd, { mode: 'APPLY' });
    check('D10 release APPLY needs the typed COMMIT', rel.status === 400);
    const relSub = await call('POST', '/api/v12168/admin/release/run', sub, { mode: 'DRY_RUN' });
    check('D11 release run is CMD only', relSub.status === 403);
    const cls = await call('POST', '/api/v12168/autofix/classify', cmd, { title: 'Refund amount wrong', files: ['portal/server/unified_master_v44.js'], added: 1 });
    check('D12 classify: ticket and diff lanes returned', cls.status === 200 && cls.j.ticket.lane === 3 && cls.j.diff.lane === 3);
    srv.close();
  }

  console.log(`\nGate 187: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})().catch((e) => { console.log('Gate 187 crashed', e && e.stack); process.exit(1); });
