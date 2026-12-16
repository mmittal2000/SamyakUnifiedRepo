'use strict';
/* Gate 179 — v12.1.60: ticket sweep fixes · 3-Tier Auto-Approval LIVE (PG-persisted, CMD-only pill) · Franchise B2B
 * Quick-Add + mobile under Lead Name + fixed alignment + semantic colour pills · mandatory 4-filter strip + right-edge
 * Smart Filter (100 % server-side PG, RBAC) + saved views · universal Activity & AI Pulse (I / We) with RBAC.
 *  A. Static wiring + hygiene (no popups, no SCERT- / 7413873777 leaks, GAS + receipt pause untouched, bundles).
 *  B. Pure helpers (filter parsers → bound SQL, salary redaction, We-scope, module registry, NUL-free search).
 *  C. Routes on an in-memory pool (no PG, no network): auto-approval mode (CMD-only PUT, audit row, instant runtime,
 *     cross-instance re-sync, boot seed never overrides CMD), franchise facets RBAC, Smart Filter isolation, saved
 *     views owner-scoped, Pulse I / We / analytics RBAC + Monika / Priyanka salary redaction, salary route 403. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

process.env.SAMYAK_V12160_BOOT = '0';
const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const AT = String.fromCharCode(64);
const ID = {
  CMD: 'mmittal2000' + AT + 'gmail.com',
  MEGHNA: 'smilewithmahak' + AT + 'gmail.com',
  MONIKA: 'monikasain223' + AT + 'gmail.com',
  PRIYANKA: 'pkg70431' + AT + 'gmail.com'
};
const X = { DEV: 'dev' + AT + 'x.in', KARAN: 'karan' + AT + 'x.in', PARTNER: 'partner' + AT + 'x.in', COUNSELOR: 'counselor' + AT + 'x.in' };

(async () => {
  // ------------------------------------------------------------------------------------------ A. static
  console.log('\nA. Static');
  const idx = read(path.join(SERVER, 'index.js'));
  const eng = read(path.join(SERVER, 'samyak_v12160_release_engine.js'));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const assets = JSON.stringify(require(path.join(SERVER, 'samyak_v12154_boot_assets.js')));
  const manifestRaw = read(path.join(V260, 'samyak-bundles-v12154.json'));
  const manifest = JSON.parse(manifestRaw);
  const ux = read(path.join(V260, 'samyak-v12160-ux.js'));
  const css = read(path.join(V260, 'samyak-v12160-ux.css'));
  const cockpit = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));
  const appr = read(path.join(V260, 'samyak-v12157-approvals.js'));
  const v970 = read(path.join(V260, 'samyak-v970-muse3d-clean-ui-roles.js'));
  const pulsePage = read(path.join(PORTAL, 'public', 'activity-pulse.html'));
  const v146 = read(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  const v158 = read(path.join(SERVER, 'samyak_v12158_franchise_standalone_engine.js'));
  const v144 = read(path.join(SERVER, 'samyak_v12144_mega_release_engine.js'));
  const v854src = read(path.join(SERVER, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));

  check('A1 index.js mounts v12160 routes + boot job + /activity-pulse page (no-store)', /samyakV12160\.mountV12160Routes\(app, \{ getPool: \(\) => pool, samyakV700, v854: samyakV854 \}\)/.test(idx) && /samyakV12160\.startV12160BootJobs\(/.test(idx) && /app\.get\('\/activity-pulse'[\s\S]{0,160}no-store[\s\S]{0,120}activity-pulse\.html/.test(idx));
  check('A2 SSR tags + boot assets + committed manifest carry samyak-v12160-ux.js and .css', /samyak-v12160-ux\.js\?v=12160&g=179/.test(ssr) && /samyak-v12160-ux\.css\?v=12160&g=179/.test(ssr) && assets.includes('samyak-v12160-ux.js') && assets.includes('samyak-v12160-ux.css') && manifestRaw.includes('samyak-v12160-ux.js') && manifestRaw.includes('samyak-v12160-ux.css'));
  const bootJs = read(path.join(V260, manifest.boot.file)) + read(path.join(V260, manifest.core.file)); const bootCss = read(path.join(V260, manifest.css.file));
  check('A3 committed boot + core bundles contain the Smart Filter module, the Approvals LIVE pill, Quick-Add + 4-filter strip; CSS bundle has s60 / smyk160 classes',
    bootJs.includes('SamyakSmartFilterV12160') && bootJs.includes('data-s160-aaset') && bootJs.includes('data-s60-qa') && bootJs.includes('data-s60-clearall') && bootCss.includes('#smyk160FilterPill') && bootCss.includes('.s60-temp--hot'));
  check('A3b bundle builder --check is clean (committed bundles match sources)', (() => { try { execSync(`"${process.execPath}" "${path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js')}" --check`, { stdio: 'pipe' }); return true; } catch (_e) { return false; } })());
  const noPopup = [ux, cockpit, appr, pulsePage].filter((s) => /window\.(prompt|confirm|alert)\s*\(|\balert\s*\(|\bconfirm\s*\(/.test(stripComments(s)));
  check('A4 ZERO popups: no prompt / confirm / alert in the Smart Filter module, cockpit, approvals pill, Pulse page', noPopup.length === 0);
  check('A4b Smart Filter drawer is non-modal (no backdrop / role=dialog / aria-modal) and closes on Esc', !/backdrop|aria-modal|role="dialog"/.test(stripComments(ux) + css.replace(/\/\*[\s\S]*?\*\//g, '')) && /ev\.key === 'Escape'/.test(ux));
  check('A5 0 SCERT- / 7413873777 / retail-number leaks in v12.1.60 surfaces', !/SCERT-|7413873777|9\.?105\.?106\.?105/.test(ux + css + eng + pulsePage));
  let gasDiff = '';
  try { gasDiff = execSync('git diff --name-only HEAD -- gas/ && git ls-files --others --exclude-standard -- gas/', { cwd: REPO }).toString().trim(); } catch (_e) { gasDiff = 'git-error'; }
  check('A6 GAS @352 untouched (no gas/ changes)', gasDiff === '', gasDiff);
  const rcpt = read(path.join(SERVER, 'samyak_v12132_admin_peaceful_receipt_engine.js'));
  check('A7 digital receipt pause intact (≥3 × 403 disabledByCmd) and never enabled by v12.1.60 code', (rcpt.match(/status\(403\)\.json\(\{ ok: false, disabledByCmd:/g) || []).length >= 3 && !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(eng + idx));
  check('A8 env NAMES only: the engine reads SAMYAK_V12160_AUTO_APPROVAL_DEFAULT / SAMYAK_V12160_BOOT, no secret literals', /SAMYAK_V12160_AUTO_APPROVAL_DEFAULT/.test(eng) && /SAMYAK_V12160_BOOT/.test(eng) && !/(sk_live|re_[A-Za-z0-9]{20,}|postgres:\/\/[^'"\s]*:[^'"\s]*@)/.test(eng + ux));

  // (a) ticket sweep fixes
  check('A9 (a) 16-Dec ERROR log fix: search never binds a NUL byte (SQLSTATE 22021) — v12146 list + v12158 search bind NULL', !/\\u0000/.test(stripComments(v146)) && !/\\u0000/.test(stripComments(v158)) && /S\.qDig\.length >= 4 \? `%\$\{S\.qDig\}%` : null/.test(v146) && /qd\.length >= 4 \? `%\$\{qd\}%` : null/.test(v158));
  check('A10 (a) TKT-1083/1085: mobile sits under the Lead Name with 1-click call (tel:+91) + copy; the separate column is optional (hidden by default)',
    /function mobLineV12160\(m\)/.test(cockpit) && /href="tel:\+91\$\{d\}"/.test(cockpit) && /data-s60-copy="\$\{d\}"/.test(cockpit) && /\{ k: 'mobile', label: 'Mobile', w: 104, hidden: true \}/.test(cockpit) && /navigator\.clipboard/.test(cockpit));
  check('A11 (a) TKT-1084: bulk allocation to MULTIPLE BDMs (round-robin, ≤5, strict roster, 400 on an unknown name) + cockpit bulk bar',
    /BULK_MULTI_OWNER_INVALID_V12160/.test(v854src) && /Array\.isArray\(body\.toOwners\)/.test(v854src) && /multiOwnersV12160\[\(multiIdxV12160\+\+\) % /.test(v854src) && /BULK_REASSIGN_OWNER/.test(cockpit) && /toOwners/.test(cockpit) && /data-s60-sel/.test(cockpit));
  check('A12 (a) Student walk-in bar never leaks onto Franchise: v970 injects only into the ACTIVE panel + v12160 guard removes a stray bar',
    /:scope > \.smyk1137-view-panel\[data-v12111-active="1"\]/.test(v970) && /function guardWalkInBar\(\)/.test(ux) && /smyk970InlineLeadEnquiryBar/.test(ux) && /tab\(\) === 'FRANCHISE'/.test(ux));
  const v735src = read(path.join(SERVER, 'samyak_v735_forms_certs_phones_engine.js'));
  check('A12b (a) TKT-1088: a correction with an empty new value is never "auto-approved" (stays PENDING for a human)', /if \(cls793\.autoApprove && !cleanStr\(payload\.newValue \|\| payload\.requestedChange \|\| ''\)\) \{\s*cls793\.autoApprove = false;/.test(v735src) && v735src.indexOf('cls793.autoApprove = false;') < v735src.indexOf("status: cls793.autoApprove ? 'APPROVED' : 'PENDING'"));
  check('A13 (a) Gate 177 A12 invariant kept: franchise text search still scans 100 % (view ALL) and filters add v60Active', /kindKey === 'franchise' && S\.qRaw\)\) \? 'ALL' : opts\.view/.test(v146) && /const v60Active = Boolean\(kindKey === 'franchise' && opts\.v60 && opts\.v60\.active\)/.test(v146));

  // (b) auto-approval
  check('A14 (b) runner re-reads the PG mode before every tick; legacy settings POST also persists', /RUNTIME_V12144\.modeResolverV12160/.test(v144) && /RUNTIME_V12144\.persistModeV12160\(/.test(v144));
  check('A15 (b) Approvals header pill: CMD-only buttons (isEffectiveCmd), PUT /api/v12160/auto-approval/mode, inline Saving… / Saved (no modal); read-only for others',
    /function aaPillHtmlV12160\(mode\)/.test(appr) && /var cmd = Boolean\(viewer\(\)\.isEffectiveCmd\)/.test(appr) && /api\('PUT', '\/api\/v12160\/auto-approval\/mode'/.test(appr) && /⏳ Saving…/.test(appr) && /class="ro"/.test(appr) && /bindAaPillV12160\(el\)/.test(appr));

  // (c) Quick-Add, alignment, colour classes
  check('A16 (c) Franchise B2B Quick-Add: single line (Prospect Name, 10-digit Mobile, City/State, Source, "+ Add Franchise Lead"), collapses in Focus View, posts to v854 create, validates ^[6-9]\\d{9}$',
    /class="s60-qa s46-hideinfocus" data-s60-qa="1"/.test(cockpit) && /Prospect Name \*/.test(cockpit) && /10-Digit Mobile \*/.test(cockpit) && /City, State/.test(cockpit) && /\+ Add Franchise Lead/.test(cockpit) && /\/api\/v854\/franchise-leads\/create/.test(cockpit) && /\/\^\[6-9\]\\d\{9\}\$\/\.test\(mob\)/.test(cockpit) && /\.s46-focus \.s46-hideinfocus\{display:none!important\}/.test(cockpit));
  const needCss = ['.s60-temp--hot', '.s60-temp--warm', '.s60-temp--new', '.s60-temp--cold', '.s60-stage--high', '.s60-stage--warm', '.s60-stage--new', '.s60-stage--later', '.s60-stage--no', '.s60-own--un', '.s60-fu--over', '.s60-fu--today', '.s60-fu--nc', '.s60-act--call', '.s60-act--wa', '.s60-act--tab', '.s60-st--active', '.s60-st--cancel', '.s60-bar', '.s60-due--ok', '.s60-due--new', '.s60-due--old', '.smyk160-pill--overdue', '.smyk160-pill--ontrack', '.smyk160-dept--0'];
  const missing = needCss.filter((c) => !css.includes(c));
  check('A17 (c) semantic colour classes: Temp HOT crimson / WARM amber / NEW indigo / COLD teal; Stage; Owner (amber Unassigned); Follow-up; actions; Students status / Paid bar / Due aging; Tickets-Tasks priority / SLA / dept', missing.length === 0 && /\.s60-temp--hot \{[^}]*#B91C1C/.test(css) && /\.s60-own--un \{[^}]*#FEF3C7/.test(css), missing.join(','));
  check('A18 (c) cockpit rows emit those classes (temp, stage tone, owner chip, follow-up pill, colour actions, students pills / bar / due)',
    /s60-temp s60-temp--/.test(cockpit) && /s60-stage s60-stage--/.test(cockpit) && /function ownerChipV12160/.test(cockpit) && /function fuPillV12160/.test(cockpit) && /s60-act--call/.test(cockpit) && /s60-act--wa/.test(cockpit) && /s60-act--tab/.test(cockpit) && /function paidBarV12160/.test(cockpit) && /function dueBadgeV12160/.test(cockpit) && /s60-st--/.test(cockpit));
  check('A19 (c) alignment + density: 38 px rows, fixed grid / table-layout:fixed, ellipsis cells, sticky warm-ivory headers, zebra + hover, edge-to-edge stage, no horizontal overflow of the bars',
    /\.s46-r \{ min-height: 38px/.test(css) && /table-layout: fixed/.test(css) && /text-overflow: ellipsis/.test(css) && /position: sticky; top: 0/.test(css) && /--s60-ivory: #FFF8EC/.test(css) && /nth-of-type\(even\)/.test(css) && /:hover \{ background: #FFF1DC/.test(css) && /\[data-smyk160-data="1"\] #smyk700AppleOsStage#smyk700AppleOsStage \{ max-width: none/.test(css) && /\.s60-strip \{[^}]*overflow-x: auto/.test(css));
  check('A19b (c) frozen top bands untouched: v12.1.60 CSS never sets padding-top / top-band heights', !/#smyk700AppleOsStage[^{]*\{[^}]*padding-top/.test(css.replace(/\/\*[\s\S]*?\*\//g, '')) && !/smyk12155Band3|smyk1110BansuriBar \{/.test(css));

  // (d) 4 filters + Smart Filter
  check('A20 (d) mandatory 4-filter strip: Registration Date (IST presets) · Lead Stage multi-select with counts · Lead Owner / Teams · Campaign Source + Clear All + active-count badge',
    /function f60StripHtml\(\)/.test(cockpit) && /data-reg-quick/.test(cockpit) && /'LAST_MONTH'/.test(cockpit) && /data-stagepill/.test(cockpit) && /Lead Owner/.test(cockpit) && /Campaign Source/.test(cockpit) && /data-s60-clearall/.test(cockpit) && /s60-count/.test(cockpit) && /\/api\/v12160\/franchise\/facets/.test(cockpit));
  check('A21 (d) right-edge oval Smart Filter pill: position:fixed; right:0; top:45%, shown only on filterable modules allowed by /api/v12160/status',
    /#smyk160FilterPill \{ position: fixed; right: 0; top: 45%;/.test(css) && /border-radius: 999px 0 0 999px/.test(css) && /function allowed\(mod\)/.test(ux) && /\/api\/v12160\/status/.test(ux) && /function detectModule\(\)/.test(ux));
  check('A22 (d) drawer facets adapt per module; drawer modules call the server (smart-filter facets / rows); cockpit modules drive the cockpit API; saved views Save / Delete',
    /\/api\/v12160\/smart-filter\/' \+ mod \+ '\/facets/.test(ux) && /\/api\/v12160\/smart-filter\/' \+ mod \+ '\/rows/.test(ux) && /c\.apply\(patch\)/.test(ux) && /'POST', '\/api\/v12160\/saved-views'/.test(ux) && /'DELETE', '\/api\/v12160\/saved-views\//.test(ux));

  // (e) Pulse
  check('A23 (e) Activity & AI Pulse page: I / We lens (We disabled unless allowed), feed with recordings + Reject / Reconsider, next actions, KPI analytics; header 🛰 Pulse icon obeys the lens',
    /data-lens="WE"/.test(pulsePage) && /P\.weAllowed/.test(pulsePage) && /\/api\/v12160\/pulse\/feed/.test(pulsePage) && /\/api\/v12160\/pulse\/next-actions/.test(pulsePage) && /\/api\/v12160\/pulse\/analytics/.test(pulsePage) && /<audio controls preload="none"/.test(pulsePage) && /Reject \/ Reconsider/.test(pulsePage) && /function injectPulseIcon\(\)/.test(ux) && /scope=' \+ \(lens === 'WE' \? 'WE' : 'I'\)/.test(ux));

  // ------------------------------------------------------------------------------------------ B. helpers
  console.log('\nB. Pure helpers');
  const E = require(path.join(SERVER, 'samyak_v12160_release_engine.js'));
  const C146 = require(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
  check('B1 version / gate', E.VER_V12160 === 'v12.1.60' && E.GATE_V12160 === 179);
  const f1 = E.parseFranchiseFiltersV12160({ temps: 'hot,warm,LUKEWARM', followups: 'OVERDUE,today,bogus', bolna: 'AI_HOT', sourceBuckets: 'META_ADS,EVIL', owners: '__UNASSIGNED__,Karan', callMin: '2', callMax: 'x' });
  check('B2 franchise filter parser whitelists enums (drops LUKEWARM / bogus / EVIL), keeps owners, ints only', JSON.stringify(f1.temps) === '["HOT","WARM"]' && JSON.stringify(f1.followups) === '["OVERDUE","TODAY"]' && JSON.stringify(f1.sourceBuckets) === '["META_ADS"]' && f1.callMin === 2 && f1.callMax === null && f1.active === true);
  check('B2b empty query → inactive filter → no SQL', E.parseFranchiseFiltersV12160({}).active === false && E.franchiseFilterSqlV12160(C146.KINDS_V12146.franchise, () => '$9', E.parseFranchiseFiltersV12160({})).length === 0);
  const inj = "x' OR 1=1 --";
  const pr = []; const addp = (x) => { pr.push(x); return `$${pr.length}`; };
  const sqlF = E.franchiseFilterSqlV12160(C146.KINDS_V12146.franchise, addp, E.parseFranchiseFiltersV12160({ owners: inj, city: inj, temps: 'HOT', followups: 'OVERDUE', bolna: 'NO_AI', sourceBuckets: 'META_ADS', callMin: '1' })).join(' AND ');
  check('B3 every filter value is a bound parameter (injection text never reaches SQL); owner key strips "JP - "; unassigned key', !sqlF.includes('1=1') && pr.some((p) => Array.isArray(p) && p.includes(inj)) && pr.includes(`%${inj}%`) && /= ANY\(\$\d+::text\[\]\)/.test(sqlF) && E.FR_OWNER_SQL_V12160.includes('^JP\\s*-\\s*') && E.FR_OWNER_SQL_V12160.includes(E.UNASSIGNED_KEY_V12160), sqlF.slice(0, 200));
  const sf = E.parseStudentFiltersV12160({ statuses: 'active,cancelled', dueMin: '1', dueMax: '', admFrom: '2026-01-01', admTo: 'bad' });
  const sp = []; const sSql = E.studentFilterSqlV12160((x) => { sp.push(x); return `$${sp.length}`; }, sf).join(' AND ');
  check('B4 students filters: statuses upper-cased + bound, due range numeric, bad date dropped', sf.active && JSON.stringify(sf.statuses) === '["ACTIVE","CANCELLED"]' && sf.dueMin === 1 && sf.dueMax === null && sf.admFrom === '2026-01-01' && sf.admTo === '' && /a\.balance_due/.test(sSql) && sp.length === 3);
  const vCmd = { email: 'c' + AT + 'x.in', isCmd: true, franchise: { allowed: true, canViewAllOwners: true }, raw: { isEffectiveCmd: true } };
  const vMon = { email: ID.MONIKA, isCmd: false, isSubAdmin: true, named: 'MONIKA', franchise: { allowed: false }, raw: {} };
  const vPri = { email: ID.PRIYANKA, isCmd: false, named: 'PRIYANKA', franchise: { allowed: false }, raw: {} };
  const vMeg = { email: ID.MEGHNA, isCmd: false, isSubAdmin: true, named: 'MEGHNA', franchise: { allowed: false }, raw: {} };
  const vLead = { email: X.DEV, isCmd: false, franchise: { allowed: true, canViewAllOwners: true }, raw: {} };
  const vBdm = { email: X.KARAN, isCmd: false, isFranchiseTeam: true, franchise: { allowed: true, canViewAllOwners: false }, raw: {} };
  const vPartner = { email: X.PARTNER, isCmd: false, isPartner: true, franchise: { allowed: true, canViewAllOwners: true }, raw: {} };
  check('B5 We-scope: CMD / Meghna / Monika → ORG; Franchise lead → FRANCHISE; BDM, Partner, Priyanka → none', E.weScopeV12160(vCmd) === 'ORG' && E.weScopeV12160(vMeg) === 'ORG' && E.weScopeV12160(vMon) === 'ORG' && E.weScopeV12160(vLead) === 'FRANCHISE' && E.weScopeV12160(vBdm) === '' && E.weScopeV12160(vPartner) === '' && E.weScopeV12160(vPri) === '');
  const items = [{ title: '🎫 Ticket raised · T1', detail: 'Salary revision for Jaipur staff', module: 'tickets' }, { title: 'Payroll export', detail: '', module: 'tasks' }, { title: 'CTC change', detail: '', module: 'approvals' }, { title: 'Printer broken', detail: '', module: 'tickets' }];
  check('B6 salary redaction: Monika + Priyanka lose salary / payroll / CTC items; Meghna + CMD keep all', E.isSalaryLockedV12160(vMon) && E.isSalaryLockedV12160(vPri) && !E.isSalaryLockedV12160(vMeg) && !E.isSalaryLockedV12160(vCmd) && E.redactSalaryV12160(vMon, items).length === 1 && E.redactSalaryV12160(vPri, items).length === 1 && E.redactSalaryV12160(vMeg, items).length === 4);
  const mods = (v) => E.smartModulesForV12160(v).map((m) => m.id);
  check('B7 Smart Filter modules adapt to RBAC: CMD gets tickets / tasks / partners / fees / attendance; Partner and BDM never get partners or fees', ['tickets', 'tasks', 'partners', 'fees', 'attendance', 'activity'].every((m) => mods(vCmd).includes(m)) && !mods(vPartner).includes('partners') && !mods(vBdm).includes('partners') && !mods(vBdm).includes('fees'), JSON.stringify({ cmd: mods(vCmd), p: mods(vPartner), b: mods(vBdm) }));
  const tp = []; const tw = E.smartWhereV12160(E.MODULES_V12160.tickets, vBdm, E.parseSmartFiltersV12160(E.MODULES_V12160.tickets, { status: inj, q: 'abc' }), tp);
  check('B8 Smart Filter where: non-org viewer pinned to own tickets (reporter / assignee bound); facet + text values bound', tw.ok && /reporter_email/.test(tw.where) && tp.includes(X.KARAN) && tp.some((p) => Array.isArray(p) && p.includes(inj)) && !tw.where.includes('1=1') && tp.includes('%abc%'));
  check('B9 Partners module is HO-only (Partner / BDM → 403 SMART_FILTER_PARTNERS_HO_ONLY_V12160)', E.smartWhereV12160(E.MODULES_V12160.partners, vPartner, { facets: {} }, []).code === 'SMART_FILTER_PARTNERS_HO_ONLY_V12160' && E.smartWhereV12160(E.MODULES_V12160.partners, vCmd, { facets: {} }, []).ok);
  // Real list builder with v60 filters — view flips to ALL and filters land inside the RBAC conds.
  const q146 = [];
  const pool146 = { query: async (sql, params) => { q146.push({ sql, params }); return /COUNT\(\*\)::int AS n/.test(sql) ? { rows: [{ n: 2 }] } : { rows: [] }; } };
  try {
    const K = C146.KINDS_V12146.franchise;
    const bdmScope = `(${K.unassigned} OR ${K.ownerMatch('$1')})`;
    await C146.listLeadsV12146(pool146, 'franchise', { K, conds: [K.base(), 'cardinality($1::text[]) >= 0', bdmScope], params: [[X.KARAN]], pAl: '$1', qRaw: '', qDig: '', mobileOverride: false },
      { view: 'MY_FOCUS', sort: 'NEWEST', pageSize: 50, page: 1, v60: E.parseFranchiseFiltersV12160({ temps: 'HOT', followups: 'OVERDUE' }), nowMs: Date.now() });
    const cnt = q146.find((x) => /list-count/.test(x.sql)) || { sql: '', params: [] };
    check('B10 (d) franchise list: temp + follow-up filters bound in the SAME query as the BDM RBAC scope (own + unassigned), server-side', cnt.sql.includes(bdmScope) && /= ANY\(\$\d+::text\[\]\)/.test(cnt.sql) && cnt.params.some((p) => Array.isArray(p) && p.join() === 'HOT') && cnt.params.some((p) => Array.isArray(p) && p.join() === 'OVERDUE'), cnt.sql.slice(-400));
    q146.length = 0;
    await C146.listLeadsV12146(pool146, 'franchise', { K, conds: [K.base(), 'cardinality($1::text[]) >= 0'], params: [[X.DEV]], pAl: '$1', qRaw: '7', qDig: '7', mobileOverride: false }, { view: 'ALL', sort: 'NEWEST', pageSize: 50, page: 1, nowMs: Date.now() });
    const all = q146.map((x) => x.params).flat();
    check('B11 (a) 1-digit search "7" binds NULL, never "\\u0000" (16-Dec 500 / SQLSTATE 22021)', !all.some((p) => typeof p === 'string' && p.includes('\u0000')));
  } catch (e) { check('B10-11 list builder reachable', false, e && e.message); }

  // ------------------------------------------------------------------------------------------ C. routes
  console.log('\nC. Routes (in-memory pool)');
  const v700 = require(path.join(SERVER, 'samyak_v700_apple_os_engine'));
  const PEOPLE = {
    [X.DEV]: { isFranchiseTeam: true, mgr: true },
    [X.KARAN]: { isFranchiseTeam: true },
    [X.PARTNER]: { isPartner: true, allowedBranches: ['rj - kota - partner x'] },
    [X.COUNSELOR]: { allowedBranches: ['rj - jaipur - gopalpura'] }
  };
  const deps = {
    samyakV700: { classifyViewerAccessV700: (asEmail, _x, real) => (PEOPLE[asEmail] ? Object.assign({ email: asEmail }, PEOPLE[asEmail]) : v700.classifyViewerAccessV700(asEmail, '', real)) },
    v854: {
      resolveFranchiseB2bAclV854: (v) => {
        if (!v || v.isPartner) return { allowed: false };
        if (v.isEffectiveCmd || v.mgr) return { allowed: true, canViewAllOwners: true, canBulkManage: true, ownerCanonicalName: '' };
        if (v.isFranchiseTeam) return { allowed: true, canViewAllOwners: false, canBulkManage: false, ownerCanonicalName: 'Karan Singh' };
        return { allowed: false };
      }
    }
  };
  const store = { settings: new Map(), audit: [], views: [] };
  const sqlLog = [];
  const answer = (sql, params) => {
    sqlLog.push({ sql, params });
    if (/^\s*(BEGIN|COMMIT|ROLLBACK)/.test(sql) || /CREATE (TABLE|INDEX)/.test(sql)) return { rows: [] };
    if (/pg_try_advisory_xact_lock/.test(sql)) return { rows: [{ ok: true }] };
    if (/FROM samyak_v12160_settings WHERE setting_key = \$1 FOR UPDATE/.test(sql) || /SELECT value_json, updated_by, updated_at FROM samyak_v12160_settings/.test(sql)) { const r = store.settings.get(params[0]); return { rows: r ? [r] : [] }; }
    if (/INSERT INTO samyak_v12160_settings \(/.test(sql)) { store.settings.set(params[0], { value_json: JSON.parse(params[1]), updated_by: params[2], updated_at: new Date() }); return { rows: [] }; }
    if (/INSERT INTO samyak_v12160_settings_audit/.test(sql)) { store.audit.push({ old_value: params[1] ? JSON.parse(params[1]) : null, new_value: JSON.parse(params[2]), actor_email: params[3], reason: params[5], created_at: new Date() }); return { rows: [] }; }
    if (/FROM samyak_v12160_settings_audit/.test(sql)) return { rows: store.audit.slice().reverse() };
    if (/SELECT COUNT\(\*\)::int AS n FROM samyak_v12160_saved_views/.test(sql)) return { rows: [{ n: store.views.filter((x) => x.owner_email === params[0] && x.module === params[1]).length }] };
    if (/INSERT INTO samyak_v12160_saved_views/.test(sql)) { store.views.push({ view_id: params[0], owner_email: params[1], module: params[2], name: params[3], filters_json: JSON.parse(params[4]), updated_at: new Date() }); return { rows: [{ view_id: params[0] }] }; }
    if (/FROM samyak_v12160_saved_views WHERE owner_email = \$1 AND module = \$2/.test(sql)) return { rows: store.views.filter((x) => x.owner_email === params[0] && x.module === params[1]) };
    if (/DELETE FROM samyak_v12160_saved_views/.test(sql)) { const n0 = store.views.length; store.views = store.views.filter((x) => !(x.view_id === params[0] && x.owner_email === params[1])); return { rows: [], rowCount: n0 - store.views.length }; }
    if (/q:v12160-pulse-tickets/.test(sql)) return { rows: [{ ticket_id: 'TKT-S1', title: 'Salary revision for Jaipur staff', status: 'OPEN', reporter_name: 'HR', branch: 'HO', created_at: new Date() }, { ticket_id: 'TKT-N1', title: 'Printer broken', status: 'OPEN', reporter_name: 'Desk', branch: 'Gopalpura', created_at: new Date(Date.now() - 60000) }] };
    if (/q:v12160-pulse-bolna/.test(sql)) return { rows: [{ call_id: 'C1', lead_id: 'FB2B-1', investor_name: 'Investor A', status: 'COMPLETED', duration_sec: 95, summary: 'Interested in a Kota centre', recording_url: 'https://rec.example/1.mp3', lead_temperature: 'hot', desk: 'franchise', created_at: new Date(Date.now() - 120000) }] };
    if (/q:v12160-pulse-auto/.test(sql)) return { rows: [{ action_id: 'A1', source_id: 'ISS-9', tier: 1, decision: 'AUTO_APPROVED', owner_queue: 'PRIYANKA', amount_rs: 0, reason: 'T1 after 6 working hours', created_at: new Date(Date.now() - 180000) }] };
    if (/q:v12160-smart-count/.test(sql)) return { rows: [{ n: 1 }] };
    if (/q:v12160-smart-rows/.test(sql)) return { rows: [{ id: 'TKT-1', title: 'Payroll query', status: 'OPEN', priority: 'HIGH', sla: 'OVERDUE', department: 'HR', branch: 'HO', person: 'x', at: new Date(), due_at: null }, { id: 'TKT-2', title: 'Fan repair', status: 'OPEN', priority: 'LOW', sla: 'ON_TRACK', department: 'Admin', branch: 'HO', person: 'y', at: new Date(), due_at: null }] };
    if (/q:v12160-fr-facet/.test(sql)) return { rows: [{ k: 'HOT', n: 3 }] };
    if (/COUNT\(\*\)::int AS n/.test(sql)) return { rows: [{ n: 0 }] };
    return { rows: [] };
  };
  const pool = { query: async (sql, params) => answer(sql, params || []), connect: async () => ({ query: async (sql, params) => answer(sql, params || []), release() {} }) };
  const express = require(path.join(PORTAL, 'node_modules', 'express'));
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  app.use(require(path.join(SERVER, 'samyak_v12157_approvals_parity_engine')).createSalaryRouteLockMiddlewareV12157());
  app.get('/api/v1095/payroll/export-csv', (_req, res) => res.json({ ok: true }));
  E.mountV12160Routes(app, Object.assign({ getPool: () => pool }, deps));
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, email, body, as) => {
    const headers = { 'content-type': 'application/json' };
    if (email) headers['x-test-email'] = email;
    if (as) headers['x-samyak-user'] = as;
    const r = await fetch(base + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    let j = null; try { j = await r.json(); } catch (_e) { j = null; }
    return { status: r.status, j: j || {} };
  };
  const RT = require(path.join(SERVER, 'samyak_v12144_mega_release_engine')).RUNTIME_V12144;
  try {
    // (b) Auto-approval mode
    let r = await call('GET', '/api/v12160/status');
    const r2 = await call('GET', '/api/v12160/auto-approval/mode');
    check('C1 signed-out → 401 on status + mode', r.status === 401 && r2.status === 401);
    r = await call('GET', '/api/v12160/auto-approval/mode', ID.CMD);
    check('C2 CMD reads the mode (no PG row yet → env / runtime default) and canToggle', r.status === 200 && ['LIVE', 'DRY_RUN'].includes(r.j.mode) && r.j.canToggle === true && /never auto-approved/.test(r.j.rules.tier3));
    const denied = {};
    for (const k of ['MEGHNA', 'MONIKA', 'PRIYANKA']) denied[k] = (await call('PUT', '/api/v12160/auto-approval/mode', ID[k], { mode: 'LIVE' })).j.code;
    denied.DEV = (await call('PUT', '/api/v12160/auto-approval/mode', X.DEV, { mode: 'LIVE' })).status;
    denied.CMD_AS_MEGHNA = (await call('PUT', '/api/v12160/auto-approval/mode', ID.CMD, { mode: 'LIVE' }, ID.MEGHNA)).status;
    check('C3 (b) toggle is CMD-only: Meghna / Monika / Priyanka → 403 AUTO_APPROVAL_TOGGLE_CMD_ONLY_V12160, Franchise lead 403, CMD viewing-as Meghna 403', denied.MEGHNA === 'AUTO_APPROVAL_TOGGLE_CMD_ONLY_V12160' && denied.MONIKA === denied.MEGHNA && denied.PRIYANKA === denied.MEGHNA && denied.DEV === 403 && denied.CMD_AS_MEGHNA === 403 && store.audit.length === 0, JSON.stringify(denied));
    r = await call('PUT', '/api/v12160/auto-approval/mode', ID.CMD, { mode: 'LIVE', reason: 'Gate 179' });
    check('C4 (b) CMD flips to LIVE: PG row written + 1 audit row (actor, reason) + RUNTIME_V12144.runnerMode = LIVE instantly', r.status === 200 && r.j.mode === 'LIVE' && store.settings.get('auto_approval_mode') && store.settings.get('auto_approval_mode').value_json.mode === 'LIVE' && store.audit.length === 1 && store.audit[0].actor_email === ID.CMD && store.audit[0].reason === 'Gate 179' && RT.runnerMode === 'LIVE', JSON.stringify({ j: r.j, keys: [...store.settings.keys()], audit: store.audit.length, rt: RT.runnerMode }));
    r = await call('PUT', '/api/v12160/auto-approval/mode', ID.CMD, { mode: 'MAYBE' });
    check('C5 invalid mode → 400 AUTO_APPROVAL_MODE_INVALID_V12160 (no audit row)', r.status === 400 && r.j.code === 'AUTO_APPROVAL_MODE_INVALID_V12160' && store.audit.length === 1);
    store.settings.set('auto_approval_mode', { value_json: { mode: 'DRY_RUN' }, updated_by: ID.CMD, updated_at: new Date() });
    const m2 = await RT.modeResolverV12160();
    const fresh = await E.readAutoApprovalModeV12160(pool, { fresh: true });
    check('C6 (b) instant across instances: the runner hook re-reads PG (another instance set DRY_RUN → this runtime follows)', typeof RT.modeResolverV12160 === 'function' && (m2 === 'DRY_RUN' || fresh === 'DRY_RUN') && RT.runnerMode === 'DRY_RUN', JSON.stringify({ m2, fresh, rt: RT.runnerMode }));
    const seed = await E.setAutoApprovalModeV12160(pool, 'LIVE', { email: 'deploy:v12.1.60', seedOnly: true });
    check('C7 (b) boot seed never overrides a CMD choice (row exists → skipped ALREADY_SET)', seed.skipped === 'ALREADY_SET' && store.settings.get('auto_approval_mode').value_json.mode === 'DRY_RUN');
    r = await call('GET', '/api/v12160/auto-approval/audit', ID.MEGHNA);
    const rA = await call('GET', '/api/v12160/auto-approval/audit', X.DEV);
    check('C8 audit log: Sub-Admin 200 (who / when / reason), Franchise lead 403', r.status === 200 && r.j.items.length === 1 && r.j.items[0].to === 'LIVE' && rA.status === 403);
    r = await call('GET', '/api/v12160/status', ID.CMD);
    const rS = await call('GET', '/api/v12160/status', ID.MEGHNA);
    check('C9 status: gate 179, canToggle CMD only, We for CMD + Meghna', r.j.gate === 179 && r.j.autoApproval.canToggle === true && rS.j.autoApproval.canToggle === false && r.j.pulse.we === true && rS.j.pulse.we === true);

    // (d) Franchise facets + Smart Filter RBAC
    r = await call('GET', '/api/v12160/franchise/facets', X.DEV);
    const rK = await call('GET', '/api/v12160/franchise/facets', X.KARAN);
    const rP = await call('GET', '/api/v12160/franchise/facets', X.PARTNER);
    check('C10 (d) franchise facets: lead sees all owners + 5-BDM roster; BDM own + unassigned, no roster; Partner 403', r.status === 200 && r.j.rbac.canViewAllOwners === true && r.j.roster.length === 5 && rK.status === 200 && rK.j.rbac.canViewAllOwners === false && rK.j.roster.length === 0 && rP.status === 403, JSON.stringify([r.status, rK.status, rP.status, rP.j.code]));
    const kSql = sqlLog.filter((x) => /q:v12160-fr-facet/.test(x.sql)).map((x) => x.sql);
    check('C11 (d) BDM facet SQL carries the own + unassigned scope (counts never leak other BDMs)', kSql.some((s) => /owner/i.test(s) && / OR /.test(s)));
    sqlLog.length = 0;
    r = await call('GET', `/api/v12160/smart-filter/tickets/rows?status=${encodeURIComponent(inj)}`, X.COUNSELOR);
    const cs = sqlLog.find((x) => /q:v12160-smart-rows/.test(x.sql)) || { sql: '', params: [] };
    check('C12 (d) Smart Filter tickets: counselor pinned to own tickets (reporter / assignee); filter value bound, never in SQL', r.status === 200 && /reporter_email/.test(cs.sql) && cs.params.includes(X.COUNSELOR) && !cs.sql.includes('1=1'));
    r = await call('GET', '/api/v12160/smart-filter/partners/rows', X.PARTNER);
    const rPc = await call('GET', '/api/v12160/smart-filter/partners/facets', X.KARAN);
    const rPo = await call('GET', '/api/v12160/smart-filter/partners/rows', ID.CMD);
    check('C13 (d) Partner isolation: partner master is HO-only (Partner 403, BDM 403, CMD 200)', r.status === 403 && r.j.code === 'SMART_FILTER_PARTNERS_HO_ONLY_V12160' && rPc.status === 403 && rPo.status === 200);
    r = await call('GET', '/api/v12160/smart-filter/tickets/rows', ID.MONIKA);
    const rMg = await call('GET', '/api/v12160/smart-filter/tickets/rows', ID.MEGHNA);
    check('C14 (e) Smart Filter rows: Monika never sees salary / payroll rows; Meghna does', r.status === 200 && r.j.items.length === 1 && r.j.items[0].id === 'TKT-2' && rMg.j.items.length === 2);
    r = await call('GET', '/api/v12160/smart-filter/nope/rows', ID.CMD);
    check('C15 unknown module → 404', r.status === 404);

    // Saved views
    r = await call('POST', '/api/v12160/saved-views', X.KARAN, { module: 'franchise', name: 'My hot ones', filters: { temps: ['HOT'] } });
    const vid = r.j.id;
    const rL = await call('GET', '/api/v12160/saved-views?module=franchise', X.KARAN);
    const rO = await call('GET', '/api/v12160/saved-views?module=franchise', X.DEV);
    const rD1 = await call('DELETE', `/api/v12160/saved-views/${encodeURIComponent(vid)}`, X.DEV);
    const rD2 = await call('DELETE', `/api/v12160/saved-views/${encodeURIComponent(vid)}`, X.KARAN);
    const rBad = await call('POST', '/api/v12160/saved-views', X.KARAN, { module: 'franchise', name: 'x' });
    check('C16 (d) saved views: save → listed with presets for its owner only; another user cannot delete it (404); owner deletes; name validated', r.status === 200 && rL.j.views.length === 1 && rL.j.presets.length >= 4 && rO.j.views.length === 0 && rD1.status === 404 && rD2.status === 200 && rBad.status === 400, JSON.stringify([r.status, rL.j.views && rL.j.views.length, rO.j.views && rO.j.views.length, rD1.status, rD2.status, rBad.status]));

    // (e) Pulse I / We
    r = await call('GET', '/api/v12160/pulse/feed?scope=I', X.COUNSELOR);
    const rWe = await call('GET', '/api/v12160/pulse/feed?scope=WE', X.COUNSELOR);
    const rWeP = await call('GET', '/api/v12160/pulse/feed?scope=WE', X.PARTNER);
    const rWeB = await call('GET', '/api/v12160/pulse/feed?scope=WE', X.KARAN);
    check('C17 (e) Pulse I view open to every signed-in role; We → 403 PULSE_WE_FORBIDDEN_V12160 for counselor / Partner / BDM', r.status === 200 && r.j.scope === 'I' && rWe.status === 403 && rWe.j.code === 'PULSE_WE_FORBIDDEN_V12160' && rWeP.status === 403 && rWeB.status === 403);
    sqlLog.length = 0;
    r = await call('GET', '/api/v12160/pulse/feed?scope=I', X.COUNSELOR);
    const iSql = sqlLog.filter((x) => /q:v12160-pulse-tickets/.test(x.sql));
    check('C18 (e) I view is pinned to the viewer (tickets query bound to own e-mail; no franchise / Bolna SQL for a non-franchise role)', iSql.length === 1 && iSql[0].params.includes(X.COUNSELOR) && !sqlLog.some((x) => /q:v12160-pulse-bolna/.test(x.sql)));
    r = await call('GET', '/api/v12160/pulse/feed?scope=WE', ID.CMD);
    const kinds = new Set((r.j.items || []).map((i) => i.kind));
    const bolna = (r.j.items || []).find((i) => i.kind === 'AI_CALL');
    const auto = (r.j.items || []).find((i) => i.kind === 'AI_AUTO_APPROVAL');
    check('C19 (e) We view (CMD, ORG): combined Human + AI — Bolna call with duration + summary + https recording; auto-approval with Reject / Reconsider; tickets', r.status === 200 && r.j.teamScope === 'ORG' && kinds.has('AI_CALL') && kinds.has('AI_AUTO_APPROVAL') && kinds.has('TICKET_RAISED') && /95s/.test(bolna.title) && /Kota/.test(bolna.detail) && bolna.meta.recordingUrl === 'https://rec.example/1.mp3' && auto.meta.reconsider === true, JSON.stringify([...kinds]));
    r = await call('GET', '/api/v12160/pulse/feed?scope=WE&actor=AI', ID.CMD);
    check('C20 (e) We filter Human vs AI: actor=AI returns AI items only', r.status === 200 && r.j.items.length > 0 && r.j.items.every((i) => i.actorType === 'AI'));
    r = await call('GET', '/api/v12160/pulse/feed?scope=WE', ID.MONIKA);
    const rMeg = await call('GET', '/api/v12160/pulse/feed?scope=WE', ID.MEGHNA);
    check('C21 (e) Monika = Meghna Sub-Admin parity on the We feed, except salary items are redacted for Monika', r.status === 200 && rMeg.status === 200 && !(r.j.items || []).some((i) => /Salary/i.test(i.detail || '')) && (rMeg.j.items || []).some((i) => /Salary/i.test(i.detail || '')) && r.j.teamScope === 'ORG');
    r = await call('GET', '/api/v12160/pulse/feed?scope=WE', X.DEV);
    check('C22 (e) Franchise lead We = FRANCHISE team scope only (no tickets / fees / approvals SQL)', r.status === 200 && r.j.teamScope === 'FRANCHISE' && !(r.j.items || []).some((i) => ['tickets', 'fees', 'approvals'].includes(i.module)));
    r = await call('GET', '/api/v12160/pulse/analytics', ID.MEGHNA);
    const rAnB = await call('GET', '/api/v12160/pulse/analytics', X.KARAN);
    const rAnF = await call('GET', '/api/v12160/pulse/analytics', X.DEV);
    check('C23 (e) analytics KPIs (Human vs AI calls, auto vs manual approvals, top reps, SLA bottlenecks): Sub-Admin 200 ORG; Franchise lead 200 FRANCHISE (no approval KPIs); BDM 403',
      r.status === 200 && r.j.teamScope === 'ORG' && r.j.kpis.some((k) => k.key === 'approvals_ai') && r.j.kpis.some((k) => k.key === 'calls_ai') && Array.isArray(r.j.topReps) && r.j.bottlenecks.some((b) => b.key === 'tickets_overdue') && rAnF.status === 200 && !rAnF.j.kpis.some((k) => k.key === 'approvals_ai') && rAnB.status === 403);
    r = await call('GET', '/api/v12160/pulse/next-actions', X.COUNSELOR);
    check('C24 (e) next-actions available to every role (plain-English queue)', r.status === 200 && Array.isArray(r.j.items));
    const sal = {};
    for (const k of ['MONIKA', 'PRIYANKA', 'MEGHNA', 'CMD']) sal[k] = (await call('GET', '/api/v1095/payroll/export-csv', ID[k])).status;
    check('C25 (e) Monika / Priyanka Salary-CTC-Payroll lock still 403 (Meghna + CMD 200) with v12.1.60 mounted', sal.MONIKA === 403 && sal.PRIYANKA === 403 && sal.MEGHNA === 200 && sal.CMD === 200, JSON.stringify(sal));
  } finally { server.close(); }

  console.log(`\nGate 179: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('Failures:\n - ' + failures.join('\n - ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
