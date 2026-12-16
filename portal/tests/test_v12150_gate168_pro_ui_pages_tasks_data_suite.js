'use strict';
/**
 * GATE 168 — v12.1.50 Pro-Grade UI, Pages-Not-Popups, Pixel-Stable Tabs, Real Tasks Hub & Live Data Cleanup
 *  168.1 Pages, not popups: no floating corner pills, workspaces are native sub-tab pages, no stacked drawers
 *  168.2 Pixel-stable bars: no promotion / swap on click, one Franchise bar, Partners bar split independent of the active tab
 *  168.3 Role-scoped calm header: Cash / 🎬 / Forms only for the right roles; fixed top bar with Tasks; no version tags in headers
 *  168.4 Design tokens + zero clipping CSS; raw prompt / alert / confirm removed from the touched flows
 *  168.5 Real Tasks hub: legacy My-Actions takeover and v9 mock guide gone, badge = hub summary, 3-tier approvals (Tier 2 batch ≤ ₹2,000), 11:00 digests
 *  168.6 Students: admission_date DESC, legacy cert-PDF imports behind an explicit toggle
 *  168.7 % Course: 1899 / 1900 / time strings cleaned, 0–100 % dropdown, write validation, dry-run / apply migration
 *  168.8 Franchise: labelled fee form, no empty "()", list headers + 1-tap Call / WA / Open
 *  168.9 Partner Health thresholds (RED < 55, Yellow 55–74) — warning signs never score GREEN
 *  168.10 Preservation (Audit Team Reporting Form, forms / tabs registry) + safety
 *  168.11 Headless Chrome evidence (when H168_REPORT points at a harness report)
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const REPO = path.resolve(ROOT, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const CDN = 'public/portal-cdn/v260/';
let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };
const noComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

const V700 = read(CDN + 'samyak-v700-apple-os.js');
const V910 = read(CDN + 'samyak-v910-clean-topbar-10rows-muse-voice-gbp.js');
const V890 = read(CDN + 'samyak-v890-complete-ux-actions-analytics-videos.js');
const V900 = read(CDN + 'samyak-v900-buddy-academy-onboarding-pulse.js');
const V47 = read(CDN + 'samyak-v12147-partner-hiring.js');
const V48 = read(CDN + 'samyak-v12148-desk-intel.js');
const V128 = read(CDN + 'samyak-v12128-partners-expenses-sitemap.js');
const V150 = read(CDN + 'samyak-v12150-pro-ui.js');
const V146C = read(CDN + 'samyak-v12146-sales-cockpit.js');
const V854 = read(CDN + 'samyak-v854-franchise-meritto-b2b.js');
const V144C = read(CDN + 'samyak-v12144-mega-release.js');
const V144B = read(CDN + 'samyak-v12144b-tasks-hub.js');
const TOKENS = read(CDN + 'samyak-tokens.css');
const SHELL = read('server/mumbai_v34_hybrid_engine.js');

(async () => {
  // ------------------------------------------------------------------ 168.1
  {
    ok(!/s47Fab\s*\{|#s47Fab\{|id\s*=\s*'s47Fab'|\.id = 's47Fab'/.test(noComments(V47)) && !/s48Fab\s*\{|#s48Fab\{|\.id = 's48Fab'|function fab\(/.test(noComments(V48)), '168.1a no floating 💗 Desk Intel / 🤝 Partner 360° corner pills are created');
    ok(/FLOATING_IDS = \['s47Fab', 's48Fab'\]/.test(V150) && /MutationObserver/.test(V150), '168.1b stale floating pills are swept if any old bundle adds one');
    ok(/window\.renderDeskIntelPageV12148\s*=/.test(V48) && /window\.renderPartnerHiringPageV12147\s*=/.test(V47), '168.1c both workspaces render inline as pages');
    const pages = (V150.match(/id: '([A-Z0-9_]+_V12150)'/g) || []).map((x) => x.slice(5, -1));
    const want = ['PULSE_V12150', 'TEAM_SCORES_V12150', 'COACH_V12150', 'LEGACY_FORMS_V12150', 'EXPENSES_MATRIX_V12150', 'MY_BRANCH_V12150', 'P360_V12150', 'HIRING_V12150'];
    ok(want.every((w) => pages.includes(w)), `168.1d page registry: Students 4 · Accounts 1 · Partners 3 (${pages.length} pages)`);
    ok(/SamyakPagesV12150\.tabsFor\('STUDENTS'\)/.test(V700) && /SamyakPagesV12150\.tabsFor\('ACCOUNTS'\)/.test(V700) && /SamyakPagesV12150\.tabsFor\('PARTNERS'\)/.test(V128), '168.1e Students / Accounts / Partners sub-tab bars include the pages');
    const od48 = V48.slice(V48.indexOf('async function openDrawer(tab)'), V48.indexOf('window.openDeskIntelV12148'));
    const od47 = V47.slice(V47.indexOf('function openDrawer()'), V47.indexOf('function renderTabs()'));
    ok(/navV700\(dest\[0\], dest\[1\]\)/.test(od48) && /navV700\('PARTNERS', sub\)/.test(od47) && !/appendChild|innerHTML/.test(od48 + od47), '168.1f every old drawer entry point navigates to a page (no slide-over)');
    ok(/eagerAllowed/.test(V150), '168.1g page tabs resolve right after boot so bars are complete on first paint');
  }

  // ------------------------------------------------------------------ 168.2
  {
    ok(/if \(false && !isFormsActive910/.test(V910) && /menuDestActive910/.test(V910) && /menuDestActive12150/.test(V700), '168.2a top bar never promotes a Menu destination into the pills (Menu ▾ turns active)');
    ok(/smyk12150-more-lbl/.test(V700) && !/primary\[primary\.length - 1\] = activeOverflow/.test(V700), '168.2b sub-tab tray keeps the active overflow tab inside More ▾ (label shows it)');
    const franUses = (V700.match(/franTrayV12150\(/g) || []).length;
    ok(franUses >= 3 && !/data-v12130-franchise-subtabs="1">\s*<button/.test(V700), `168.2c ONE Franchise sub-tab bar on every Franchise sub-tab (${franUses} render paths share it)`);
    ok(/FRANCHISE_LEADS_CRM: 'Franchise Leads CRM', ONBOARDING_EXCEL_30: 'Onboarding', FEE_INSTALLMENTS_10: 'Franchise Fee & Installments', ROYALTY_STATUS_95: 'Royalty Status', SALES_TEAM_PERF: 'Sales Performance'/.test(V700)
      && /tabs: tabsArr\.map\(\(\[id, lbl\]\) => \(\{ id, label: FRAN_LABELS_V12150\[id\] \|\| lbl, cnt: '', icon: '' \}\)\)/.test(V700), '168.2d Franchise bar: fixed short labels, no live counts (no width changes)');
    ok(V700.includes('const fixedLimitV1135 = Math.min(4,') && /primaryLimitV12150 = \(trayKey === 'FRANCHISE' && Number\(maxVisible\) === 5\) \? 5 : fixedLimitV1135/.test(V700), '168.2e ≤ 4 primary sub-tabs everywhere; documented 5-tab exception for the Franchise bar only');
    ok(/if \(used > avail\) overflow\.push\(b\)/.test(V150) && !/used > avail && !b\.classList\.contains\('active'\)/.test(V150), '168.2f Partners bar split does not depend on the active tab');
    ok(/#smyk700AppleHeader > #smyk700TopNavBar \{ margin-left: 12px !important; margin-right: auto !important;/.test(TOKENS), '168.2g top nav anchored after the logo (no re-centring when the right cluster grows)');
  }

  // ------------------------------------------------------------------ 168.3
  {
    const hdr = V700.slice(V700.indexOf('roleTxt12150'), V700.indexOf('const showRakeshVidBtn = Boolean('));
    ok(/showCashPill12150/.test(hdr) && /showMediaBtn12150/.test(hdr) && /showFormsBtn12150/.test(hdr), '168.3a role flags for Cash / 🎬 / Forms defined');
    ok(/\$\{showCashPill12150 \?/.test(V700) && /\$\{showFormsBtn12150 \?/.test(V700) && /data-v12150-media-btn="1"/.test(V700), '168.3b Cash pill, Forms button and 🎬 button are gated by those flags');
    ok(/isTopAdmin12150/.test(hdr) && /!isTopAdmin12150/.test(hdr), '168.3c CMD / Sub-Admin never get Cash / 🎬 / Forms in the top bar (still in Menu ▾)');
    ok(/cleanPills960\.push\(\{ id: 'TASKS', label: '✅ Tasks' \}\)/.test(V700) && /pills\.push\(\{ id: 'TASKS', label: '✅ Tasks' \}\)/.test(V910) && /\{ id: 'ADMIN',\s+icon: '🛡️'/.test(V700), '168.3d CMD top bar: Leads · Students · Franchise · Partners · Tasks · Menu ▾ (Admin in Menu ▾)');
    ok(!/<h[1-4][^>]*>[^<]*\(v1\d*\.\d\.\d+\)/.test(V700) && !/v12\.1\.47 · Partner/.test(V47) && !/the v12\.1\.44b migration/.test(V144B), '168.3e no internal version tags in user-facing headers');
  }

  // ------------------------------------------------------------------ 168.4
  {
    const want = { '--smyk-canvas': '#F8FAFC', '--smyk-surface': '#FFFFFF', '--smyk-border': '#E2E8F0', '--smyk-ink': '#0F172A', '--smyk-muted': '#475569', '--smyk-brand': '#1D4ED8' };
    ok(Object.entries(want).every(([k, v]) => new RegExp(`${k}: ${v};`).test(TOKENS)), '168.4a design tokens (Canvas / Surface / Border / Ink / Muted / Brand) exact');
    ok(/\.smyk920-bulk-apply-bar \{ flex-wrap: wrap !important; min-width: 0;/.test(TOKENS) && /\.tbl700-wrap, \.smyk854-table-wrap \{ max-width: 100%; overflow-x: auto !important; \}/.test(TOKENS) && /#smyk700AppleOsStage \{ min-width: 0;/.test(TOKENS), '168.4b zero-clipping rules: min-width 0, tables scroll in their card, bulk bar wraps');
    ok(!/font-weight: ?(800|900)/.test(TOKENS) && /--smyk-weight-strong: 600/.test(TOKENS), '168.4c no 800 / 900 weight shouting in the calm chrome layer');
    ok(/samyak-tokens\.css\?v=12150&g=168/.test(SHELL) && /samyak-v12150-pro-ui\.js\?v=12150&g=168/.test(SHELL), '168.4d tokens stylesheet + pro-ui script linked from the shell');
    const touched = [V47, V48].map(noComments).join('\n');
    ok(!/window\.prompt\(|[^.\w]prompt\(|window\.alert\(|[^.\w]alert\(/.test(touched), '168.4e no raw prompt() / alert() in Partner & Hiring / Desk Intel flows');
    ok(!/window\.confirm\(`Approve/.test(V144C) && /data-armed/.test(V144C), '168.4f Tier 2 Approve All uses an in-app two-tap confirm');
  }

  // ------------------------------------------------------------------ 168.5
  {
    ok(/if \(tab === 'TASKS'\) return;/.test(V890) && /renderTasksHubV12144b/.test(V890.slice(V890.indexOf('renderMyActionsStageV890'))), '168.5a legacy My Actions & Guided Queue never takes over ✅ Tasks (delegates to the hub)');
    const all = [V700, V890, V900, V910, V144C, V144B].map(noComments).join('\n');
    ok(!/CONTEXT-SENSITIVE ACTUAL-SCREEN/.test(all) && !/ACT-CORR-2612-101/.test(all) && !/renderVideoStudioDomV900/.test(V900), '168.5b v9.0 mock-screen guide overlay deleted');
    ok(/\/api\/v12144b\/tasks-hub\/summary\?scope=/.test(V910) && /data-smyk-tasks-badge/.test(V910) && /data-smyk-tasks-badge="1"/.test(V700), '168.5c top-right ✓ badge reads the same summary as the Tasks hub');
    const MEGA = require('../server/samyak_v12144_mega_release_engine');
    const t = (o) => MEGA.classifyApprovalTierV12144 ? MEGA.classifyApprovalTierV12144(o).tier : null;
    ok(t({ amountRs: 1500, constraintCode: 'OLD_SCREENSHOT' }) === 1 && t({ amountRs: 1500, constraintCode: 'OTHER' }) === 2 && t({ amountRs: 30000, constraintCode: 'OTHER' }) === 3 && t({ amountRs: 100, constraintCode: 'REFUND' }) === 3, '168.5d 3-tier classifier: Tier 1 safe · Tier 2 batch · Tier 3 blocked');
    const SRC = read('server/samyak_v12144_mega_release_engine.js');
    ok(/tier2BatchMaxRs: 2000/.test(SRC) && /TIER2_OVER_BATCH_CAP_2000/.test(SRC) && /Number\(i\.amountRs \|\| 0\) <= 2000/.test(V144C), '168.5e Tier 2 Approve All covers ≤ ₹2,000 only (server refuses larger; UI only pre-selects ≤ ₹2,000)');
    ok(/ist\.getUTCHours\(\) === 11/.test(SRC) && /\['ALL', 'MEGHNA', 'MONIKA', 'SHANKAR', 'RAKESH', 'PRIYANKA'\]/.test(SRC), '168.5f 11:00 IST role-scoped digests (CMD / Meghna / Monika / Shankar / Rakesh / Priyanka)');
    ok(/workingHoursWaited|Mon–Sat 10:00–19:00/.test(SRC + V144C) && /2-step Reject \/ Reconsider/.test(SRC), '168.5g Tier 1 ≥ 6 working hours (Mon–Sat 10–19 IST) + Reject / Reconsider preview');
    ok(['MY_TASKS', 'CORRECTIONS', 'ONBOARDING', 'APPROVALS', 'DISCREPANCIES'].every((k) => new RegExp(`${k}: render`).test(V144B)), '168.5h Unified Tasks hub: My Tasks · Corrections · Onboarding Approvals · Approvals & Flags · Discrepancies');
  }

  // ------------------------------------------------------------------ 168.6
  {
    const COCK = require('../server/samyak_v12146_sales_cockpit_engine');
    const SRC = read('server/samyak_v12146_sales_cockpit_engine.js');
    const ENG = read('server/samyak_v700_apple_os_engine.js');
    ok(/ORDER BY a\.admission_date DESC NULLS LAST, a\.enrollment_id DESC/.test(SRC) && /"\$\{cDate\}" DESC NULLS LAST/.test(ENG), '168.6a Students default sort = admission_date DESC (newest 2612-* first)');
    const L = COCK.LEGACY_CERT_IMPORT_SQL_V12150 || '';
    ok(/ILIKE '%\.pdf%'/.test(L) && /\^Z/.test(L) && /net_payable_fee, 0\) = 0/.test(L) && /NOT \(\$\{LEGACY_CERT_IMPORT_SQL_V12150\}\)/.test(SRC), '168.6b legacy *.pdf / Z* ₹0 cert-PDF imports excluded by default');
    ok(/legacy === '1'|cleanStr\(req\.query\.legacy\) === '1'/.test(SRC) && /data-legacyimports="1"/.test(V146C) && /Archive \/ Legacy Cert Imports|Older certificate records/.test(V146C), '168.6c explicit older-certificate-records toggle (v12.1.53 plain label)');
    ok(/CAST\("\$\{cName\}" AS TEXT\) NOT ILIKE '%\.pdf%'/.test(ENG), '168.6d classic Students directory also hides *.pdf import rows');
  }

  // ------------------------------------------------------------------ 168.7
  {
    const V800 = require('../server/samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine');
    const s = V800.sanitizePctCourseV12150;
    ok(s('12/29/1899') === '' && s('1900-01-01') === '' && s('10:38:50') === '' && s('10') === '10%' && s('150%') === '' && s('45%') === '45%' && s('OVER') === 'OVER', '168.7a % Course sanitizer: dates / times / > 100 → blank, 10 → 10%');
    const v = V800.isValidPctCourseInputV12150;
    ok(v('') && v('0%') && v('100%') && !v('12/29/1899') && !v('150%') && !v('10:38:50'), '168.7b writes refuse non-percent / out-of-range % Course (single + batch)');
    const SRC = read('server/samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js');
    ok(/pctCourse: \['0%', '10%', '20%', '25%', '30%', '40%', '50%', '60%', '70%', '75%', '80%', '90%', '100%'\]/.test(SRC) && /cleanPctOpts = \['0%', '10%'/.test(V910), '168.7c % Course dropdowns are 0 %–100 % only');
    ok(/PCT_COURSE_RANGE_V12150/.test(SRC) && (SRC.match(/isValidPctCourseInputV12150\(/g) || []).length >= 3, '168.7d both write paths validate');
    const CORE = read('migrations/v12150/001_pct_course_cleanup_core.sql');
    const DRY = read('migrations/v12150/001_DRYRUN.sql');
    const APPLY = read('migrations/v12150/001_APPLY.sql');
    ok(!/\bBEGIN\b|\bCOMMIT\b/.test(CORE.replace(/^--.*$/gm, '')) && /samyak_v12150_pct_course_cleanup_log/.test(CORE) && /IS DISTINCT FROM samyak_pct_course_clean_v12150/.test(CORE), '168.7e core: no transaction control, logs old → new, idempotent filter');
    ok(/^BEGIN;/m.test(DRY) && /ROLLBACK;/.test(DRY) && !/COMMIT;/.test(DRY) && /\\ir 001_pct_course_cleanup_core\.sql[\s\S]*\\ir 001_pct_course_cleanup_core\.sql/.test(DRY), '168.7f dry run runs core twice and always ROLLBACKs');
    ok(/COMMIT;\s*$/.test(APPLY) && !/INSERT|probe|smoke|gate168/i.test(APPLY.replace(/^--.*$/gm, '')) && !/probe|smoke|gate168/i.test(CORE.replace(/^--.*$/gm, '')), '168.7g live APPLY has zero test rows');
  }

  // ------------------------------------------------------------------ 168.8
  {
    ok((V854.match(/class="smyk12150-fld"/g) || []).length === 11 && /Agreed franchise fee \(₹\) \*/.test(V854) && /Royalty % \*/.test(V854), '168.8a all 11 Franchise Fee form fields carry visible labels (no raw 500000 / 15 boxes)');
    ok(/cleanParen12150\(i\.utrOrRef\)/.test(V854) && !/\(\$\{esc\(i\.utrOrRef\)\}\)/.test(V854), '168.8b blank installment refs never print "()"');
    ok(/function headerHtml\(\)/.test(V146C) && /Who talked last/.test(V146C) && /data-qa-call=/.test(V146C) && /data-qa-wa=/.test(V146C) && /data-qa-open=/.test(V146C), '168.8c Franchise / Student lead list: column headers + 1-tap Call / WA / Open');
    ok(/touch\(x, 'call'\)/.test(V146C.slice(V146C.indexOf('data-qa-call]'))) && /S\.pendingPanel = 'wa'/.test(V146C), '168.8d 1-tap actions reuse the logged touch API (Who Talked Last stays correct)');
  }

  // ------------------------------------------------------------------ 168.9
  {
    const PH = require('../server/samyak_v12147_partner_hiring_engine');
    const h = (m) => PH.healthScoreV12147(m);
    ok(PH.HEALTH_BANDS_V12150 && PH.HEALTH_BANDS_V12150.GREEN_MIN === 75 && PH.HEALTH_BANDS_V12150.AMBER_MIN === 55, '168.9a bands: GREEN ≥ 75 · Yellow 55–74 · RED < 55');
    ok(h({ collectedThisMonthRs: 0, collectedLastMonthRs: 100000, admissionsThisMonth: 3 }).band === 'RED', '168.9b collections down 100 % → RED');
    ok(h({ collectedThisMonthRs: 40000, collectedLastMonthRs: 100000, admissionsThisMonth: 3 }).band !== 'GREEN', '168.9c collections down ≥ 50 % → never GREEN');
    ok(h({ royaltyDuesRs: 60000, admissionsThisMonth: 3 }).band !== 'GREEN' && h({ royaltyDuesRs: 5000, royaltyOverdueDays: 45, admissionsThisMonth: 3 }).band !== 'GREEN', '168.9d royalty ≥ ₹50,000 or > 30 days → never GREEN');
    ok(h({ tickets48h: 1, admissionsThisMonth: 3 }).band !== 'GREEN', '168.9e any ticket > 48 h → never GREEN');
    ok(h({ collectedThisMonthRs: 200000, collectedLastMonthRs: 210000, admissionsThisMonth: 10 }).band === 'GREEN', '168.9f healthy partner stays GREEN');
    ok(h({ collectedThisMonthRs: 50000, collectedLastMonthRs: 200000, collectedLastMonthSamePeriodRs: 52000, admissionsThisMonth: 3 }).band === 'GREEN', '168.9g month-to-date compared with the same days of last month (no false alarm mid-month)');
    const SRC = read('server/samyak_v12147_partner_hiring_engine.js');
    ok(/prev_same_rs/.test(SRC) && /yellow: amberN/.test(SRC), '168.9h live route passes same-period collections and returns Yellow counts');
  }

  // ------------------------------------------------------------------ 168.10
  {
    const reg = JSON.parse(read('server/samyak_v12144_canonical_forms_tabs_registry.json'));
    const audit = (reg.clientEntryPoints || []).find((c) => c.fn === 'openAuditTeamDailyDashboardV1048');
    const fileOf = (rel) => fs.readFileSync(path.join(REPO, rel), 'utf8');
    ok(audit && new RegExp(`window\\.${audit.fn}\\s*=`).test(fileOf(audit.file)) && fileOf(audit.launcher).includes(audit.fn), '168.10a Audit Team Reporting Form: function + Tasks launcher present');
    ok(/\/api\/v1048\/audit-team\//.test(read('server/samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine.js')), '168.10b Audit Team server routes present');
    const missing = (reg.clientEntryPoints || []).filter((c) => !fileOf(c.file).includes(c.fn)).map((c) => c.fn);
    ok(missing.length === 0, `168.10c all ${reg.clientEntryPoints.length} registered client entry points intact${missing.length ? ' — MISSING ' + missing.join(',') : ''}`);
    const formIds = (reg.forms && reg.forms.ids) || [];
    const formsFile = reg.forms && reg.forms.file ? fileOf(reg.forms.file) : '';
    ok(formIds.length >= 14 && formIds.every((id) => formsFile.includes(id)), `168.10d ${formIds.length} canonical forms still registered`);
    const recRoute = execSync('git grep -n "disabledByCmd" -- server/*.js | wc -l', { cwd: ROOT }).toString().trim();
    ok(Number(recRoute) >= 1, '168.10e digital receipt pause (disabledByCmd) still present');
    const gasDiff = execSync('git diff --name-only HEAD -- ../gas | wc -l', { cwd: ROOT }).toString().trim();
    ok(gasDiff === '0', '168.10f no gas/ changes');
    const CMD = ['mmittal', '2000@', 'gmail.com'].join('');
    ok(![V150, TOKENS, read('migrations/v12150/001_pct_course_cleanup_core.sql')].some((x) => x.includes(CMD)), '168.10g no CMD email literal in new v12.1.50 files');
    ok(!/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(V150 + read('server/samyak_v12146_sales_cockpit_engine.js')), '168.10h digital fee receipt stays paused');
  }

  // ------------------------------------------------------------------ 168.11
  {
    const rp = process.env.H168_REPORT;
    if (!rp || !fs.existsSync(rp)) {
      console.log('SKIP 168.11 headless report not provided (run the local harness and set H168_REPORT)');
    } else {
      const r = JSON.parse(fs.readFileSync(rp, 'utf8'));
      const runs = r.runs || [];
      const vps = new Set(runs.map((x) => x.viewport));
      ok(vps.has('1280x800') && vps.has('1440x900') && runs.every((x) => x.ready), `168.11a ${runs.length} headless runs at 1280×800 + 1440×900 all booted`);
      const tabs = runs.flatMap((x) => Object.values(x.tabs || {}));
      ok(tabs.every((t) => t.overflowPx === 0), '168.11b 0 px horizontal overflow on every top tab');
      ok(tabs.every((t) => t.fixedPills === 0 && !t.fab && t.overlays === 0), '168.11c 0 floating pills, 0 stacked modals');
      ok(runs.every((x) => x.topJumpPx === 0 && x.topRows === 1 && tabs.every((t) => t.trayRows <= 1)), '168.11d 0 px top-bar jump, single-line bars');
      const fr = runs.filter((x) => x.franchise);
      ok(fr.length > 0 && fr.every((x) => x.franchise.jumpPx === 0 && x.franchise.swappedBars === 0 && x.franchise.ids.length === 5), '168.11e Franchise bar: 5 fixed tabs, 0 px jump, 0 swapped bars');
      const cmd = runs.filter((x) => x.who === 'CMD');
      ok(cmd.length && cmd.every((x) => !x.header.cash && !x.header.media && !x.header.forms), '168.11f CMD top bar hides 💵 Cash / 🎬 / 📝 Forms');
      ok(cmd.every((x) => x.tabs.TASKS && x.tabs.TASKS.tasksHub && x.tabs.TASKS.tasksTabs === 5 && !x.tabs.TASKS.legacyQueue && !x.tabs.TASKS.mockGuide && x.header.badge !== ''), '168.11g ✅ Tasks mounts the real Unified hub; badge filled from the same summary');
      ok(runs.every((x) => !(x.errors || []).length), '168.11h 0 JavaScript exceptions');
    }
  }

  console.log(`\nGATE 168 RESULT: ${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 168 CRASH', e && e.stack); process.exit(2); });
