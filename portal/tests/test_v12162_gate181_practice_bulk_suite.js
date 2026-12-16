'use strict';
/* Gate 181 — v12.1.62: AI Practice & Feedback, Franchise bulk reassign, plain-language UI, Step-0 fixes.
 *  A. Static wiring + hygiene (mount order, assets, zero modals, no jargon in UI strings, GAS / receipt pause
 *     untouched, env names only, no SCERT- / 7413873777 leaks).
 *  B. Pure helpers (practice desk matrix, bulk permission + targets + plan, feedback validation / query binding,
 *     Added-By IVR merge, image active-content scan, correction classifier, inbound Student-ID parsing).
 *  C. Routes on an in-memory pool + mocked Bolna HTTP (no PG, no network): web-call session RBAC (Partner / Arpita
 *     403, per-team desks, CMD all), agent resolved server-side, 429 passthrough, practice log row, feedback
 *     POST / GET / PATCH (CMD-only), bulk reassign 403 matrix + ONE_OWNER + ROUND_ROBIN + atomic rollback,
 *     early paid firewall still 403s Partners on the new Bolna paths.
 *  D. Inbound lookup by Student ID on the Support desk only (zero franchise leakage). */
const fs = require('fs');
const path = require('path');
const http = require('http');

process.env.SAMYAK_V12161_BOOT = '0';
process.env.SAMYAK_V12162_BOOT = '0';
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
const CMD = 'mmittal2000' + AT + 'gmail.com';
const X = {
  MONIKA: 'monika' + AT + 'x.in', MEGHNA: 'meghna' + AT + 'x.in', DEV: 'dev' + AT + 'x.in', KOMAL: 'komal' + AT + 'x.in',
  KARAN: 'karan' + AT + 'x.in', GAUTAM: 'gautam' + AT + 'x.in', SHILPA: 'shilpa' + AT + 'x.in',
  COUNSELOR: 'counselor' + AT + 'x.in', IVR: 'ivr' + AT + 'x.in', ACCOUNTS: 'accounts' + AT + 'x.in',
  PARTNER: 'partner' + AT + 'x.in', ARPITA: 'arpita' + AT + 'x.in'
};
const AG = { support: '6562f182-4d19-40b6-8627-9576376bd22b', franchise: 'e0e8596b-45ea-4456-910c-a44252534161', student_leads: '584e8aea-c204-40d0-8eec-6b74ae85d030', alumni: '135916e5-251c-4f6c-9a93-ef21958e6574' };

const E = require(path.join(SERVER, 'samyak_v12162_release_engine'));
const E161 = require(path.join(SERVER, 'samyak_v12161_release_engine'));

(async () => {
  // ------------------------------------------------------------------------------------------ A. static
  console.log('\nA. Static');
  const idx = read(path.join(SERVER, 'index.js'));
  const eng = read(path.join(SERVER, 'samyak_v12162_release_engine.js'));
  const ux = read(path.join(V260, 'samyak-v12162-ux.js'));
  const css = read(path.join(V260, 'samyak-v12162-ux.css'));
  const cockpit = read(path.join(V260, 'samyak-v12146-sales-cockpit.js'));
  const bench = read(path.join(V260, 'samyak-v12157-approvals.js'));
  const benchSrv = read(path.join(SERVER, 'samyak_v12157_approvals_parity_engine.js'));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const assets = require(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  const manifest = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  const iMount = idx.indexOf('samyakV12162.mountV12162Routes(app');
  check('A1 index.js mounts v12.1.62 routes after the v12.1.61 Bolna pre-routes and before the v12.1.49 desk engine',
    iMount > idx.indexOf('samyakV12161.mountV12161BolnaRoutes(app') && iMount < idx.indexOf("require('./samyak_v12149_bolna_desks_engine')") && /samyakV12162\.startV12162BootJobs\(/.test(idx));
  check('A2 SSR + boot assets + manifest carry samyak-v12162-ux.js / .css (?v=12162&g=181)',
    /samyak-v12162-ux\.js\?v=12162&g=181/.test(ssr) && /samyak-v12162-ux\.css\?v=12162&g=181/.test(ssr) &&
    assets.DEFER.includes('/portal-cdn/v260/samyak-v12162-ux.js') && assets.CSS.includes('/portal-cdn/v260/samyak-v12162-ux.css') &&
    JSON.stringify(manifest).includes('samyak-v12162-ux'));
  const uxCode = stripComments(ux);
  check('A3 zero modal popups in the new UI (no alert / confirm / prompt / role="dialog" / overlay backdrop)',
    !/\b(alert|confirm|prompt)\s*\(/.test(uxCode) && !/role="dialog"|aria-modal|backdrop/i.test(ux + css) && !/\b(alert|confirm|prompt)\s*\(/.test(stripComments(cockpit).match(/function bulkBar62Html[\s\S]*?function bindRowExtras62[\s\S]*?\n  }\n/)[0]));
  check('A4 Bolna web-call SDK pinned to the v3.1.0 CDN build; agent ids never in client code', /cdn\.jsdelivr\.net\/gh\/bolna-ai\/web-call@v3\.1\.0\/dist\/bolna-web-call\.min\.js/.test(ux) && !Object.values(AG).some((a) => ux.includes(a) || cockpit.includes(a)));
  check('A5 5-minute cap: warning 30 s before, stop() at 300 s; mute via setMuted(); volume meter via "volume-level"',
    /max - 30/.test(ux) && /el >= max\)/.test(ux) && /\.stop\(\)/.test(ux) && /setMuted\(/.test(ux) && /'volume-level'/.test(ux) && E.PRACTICE_MAX_SECONDS_V12162 === 300);
  check('A6 friendly microphone_denied / at_capacity (HTTP 429) messages', /Microphone access is blocked/.test(ux) && /at capacity/.test(ux) && /429/.test(ux));
  check('A7 Branch Benchmarks: no internal names in payload or card; subtitle "Live · <d Mon yyyy>"',
    /source: 'Live'/.test(benchSrv) && !/queryDirectPostgresDashboardTruthV1212\)|receipts CTE|same numbers as Home \/ truth-parity/.test(stripComments(benchSrv)) && /Live · ' \+ esc\(prettyYmd62\(b\.upToYmd\)\)/.test(bench) && !/esc\(b\.source/.test(bench));
  const pretty = (() => { const m = /function prettyYmd62[\s\S]*?\n  }/.exec(bench); return new Function(m[0] + '; return prettyYmd62;')(); })(); // eslint-disable-line no-new-func
  check('A8 prettyYmd62("2026-12-16") = "16 Dec 2026"', pretty('2026-12-16') === '16 Dec 2026');
  const uiFiles = ['samyak-v700-apple-os.js', 'samyak-v12135-night-build-os.js', 'samyak-v12132-cash-ssot-and-3forms.js', 'samyak-v1200-joyful-os-cmdk-audit.js', 'samyak-v1180-alumni-placements-hub.js', 'samyak-v1190-student-voc-dashboard.js', 'samyak-v12122-seo-visibility-command.js', 'samyak-v1210-risk-shield-telemetry.min.js'];
  const leaks = [];
  uiFiles.forEach((f) => {
    const src = read(path.join(V260, f));
    (src.match(/>[^<>`'"\n]*\b(SSOT|v1[12]\.\d+\.\d+)\b[^<>`'"\n]*</g) || []).forEach((m) => leaks.push(f + ': ' + m.slice(0, 80)));
  });
  check('A9 jargon purge: no visible "SSOT" / "v11.x.y" / "v12.x.y" text nodes in the main UI files', leaks.length === 0, leaks.slice(0, 6).join(' | '));
  const clean = new Function('return ' + /var RULES = (\[[\s\S]*?\]);/.exec(ux)[1])(); // eslint-disable-line no-new-func
  const run = (s) => clean.reduce((a, [re, to]) => a.replace(re, to), s);
  check('A10 display guard rewrites leftovers: "(v11.7.0)", "v12.0.0 · ", "PG SSOT", "truth-parity", function names — names / numbers untouched',
    run('🎯 ACCOUNTABILITY (v11.7.0)') === '🎯 ACCOUNTABILITY' && run('v12.0.0 · 2-Minute Audit') === '2-Minute Audit' && run('Hiring (PG SSOT)') === 'Hiring' &&
    run('same as truth-parity') === 'same as live check' && run('Vishwas Tatla 2612-27531 ₹6,500') === 'Vishwas Tatla 2612-27531 ₹6,500');
  check('A11 Franchise grid: one shared template (no per-row max-content), 36 px select + 156 px Actions, ellipsis cells',
    !/width:max-content;min-width:100%/.test(cockpit) && /\{ k: 'sel', label: '', w: 36, fixed: true \}/.test(cockpit) && /\{ k: 'actions', label: 'Actions', w: 156, fixed: true \}/.test(cockpit) && /text-overflow:ellipsis/.test(cockpit));
  check('A12 every row renders the same 5 action slots 📞 💬 🤖 ↗ ▾ (unavailable = disabled, never omitted)',
    /data-qa-call=[\s\S]{0,400}data-qa-wa=[\s\S]{0,400}data-s62-ai=[\s\S]{0,500}data-qa-newtab[\s\S]{0,200}data-qa-open=/.test(cockpit) && /grid-template-columns: repeat\(5, 26px\)/.test(css));
  check('A13 Quick-Add collapsed behind "+ Add Franchise Lead"; Dev\'s sources / stages / owners (TKT-2026-1092)',
    /if \(!S\.qaOpen62\) return '';/.test(cockpit) && /\+ Add Franchise Lead/.test(cockpit) &&
    ['AshokFBLeads', 'FI Expo DL 2026', 'Franchise Discovery', 'Rocking Events', 'Self Generate'].every((s) => cockpit.includes(`'${s}'`)) &&
    ['HighInterest', 'Good Lead', 'DealDone', 'Later', 'Never'].every((s) => cockpit.includes(`['${s}'`)));
  check('A14 bulk bar: Select 25 / 50 / All matching (≤ 1000), 1-owner + round-robin, ⏳ → ✓ Reassigned N, posts to /api/v12162/franchise/bulk-reassign',
    /data-s62-pick="25"/.test(cockpit) && /data-s62-pick="50"/.test(cockpit) && /data-s62-pick="ALL"/.test(cockpit) && /const want = 1000/.test(cockpit) &&
    /⏳ Reassigning…/.test(cockpit) && /✓ Reassigned \$\{/.test(cockpit) && /\/api\/v12162\/franchise\/bulk-reassign/.test(cockpit) && /S\.sel62 = \{\};/.test(cockpit));
  check('A15 momentum strip 28 px; search sits inside the 4-filter strip; AI pills right-aligned', /height: 28px/.test(css) && /s62-search/.test(cockpit) && /\.s161-nwrap \{ margin-left: auto/.test(css));
  check('A16 GAS untouched; receipt pause intact; no secret values in new code (env names only)',
    !/clasp|SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*1/.test(eng + ux) && /env\.BOLNA_API_KEY/.test(eng) && !/Bearer [A-Za-z0-9]{16,}/.test(eng + ux));
  check('A17 no SCERT- / 7413873777 leaks in the new files', !/SCERT-|7413873777/.test(eng + ux + css));
  check('A18 Students: one admission-date format ("2026-12-15" → "15-Dec-2026") (TKT-2026-1064)', (() => { const m = /const MON62[\s\S]*?function admDate62[\s\S]*?\n  }/.exec(cockpit); const f = new Function(m[0] + '; return admDate62;')(); return f('2026-12-15') === '15-Dec-2026' && f('15-Dec-2026') === '15-Dec-2026'; })()); // eslint-disable-line no-new-func
  const v700 = read(path.join(V260, 'samyak-v700-apple-os.js'));
  check('A19 Audit Students sub-tabs surface the Feedback Desk (TKT-2026-1065)', /\['AUDIT_DESK', 'FEEDBACK_DESK', 'CORRECTIONS'/.test(v700));

  // ------------------------------------------------------------------------------------------ B. pure
  console.log('\nB. Pure helpers');
  const id = (o) => Object.assign({ email: 'x' + AT + 'x.in', realEmail: 'x' + AT + 'x.in', sameIdentity: true, raw: {}, name: 'X', isCmd: false, isSubAdmin: false, isPartner: false, role: '', isNewLeadsIvr: false, isFranchiseTeam: false }, o);
  const D = E.practiceDesksForV12162;
  check('B1 desks: CMD all 4; Sub-Admin support only; roster BDM franchise only; counselor / IVR student_leads + alumni; Partner none',
    D(id({ isCmd: true })).join() === 'support,franchise,student_leads,alumni' && D(id({ isSubAdmin: true })).join() === 'support' &&
    D(id({ isFranchiseTeam: true }), { name: 'JP - Dev Rathore' }).join() === 'franchise' && D(id({ role: 'Counselor' })).join() === 'student_leads,alumni' &&
    D(id({ isNewLeadsIvr: true })).join() === 'student_leads,alumni' && D(id({ isPartner: true, role: 'Counselor' })).length === 0 && D(id({ role: 'Accounts' })).length === 0);
  check('B2 View-As never grants a practice desk', D(id({ sameIdentity: false, isSubAdmin: false, role: 'Counselor' })).length === 0);
  const P = E.bulkReassignAllowedV12162;
  check('B3 bulk: CMD / Sub-Admin / lead manager (canBulkManage) yes; BDM, Partner, View-As no',
    P(id({ isCmd: true })).allowed && P(id({ isSubAdmin: true })).allowed && P(id({}), { allowed: true, canBulkManage: true }).allowed &&
    !P(id({}), { allowed: true, canBulkManage: false }).allowed && !P(id({ isPartner: true }), { allowed: true, canBulkManage: true }).allowed &&
    !P(id({ sameIdentity: false, isSubAdmin: true }), { allowed: true, canBulkManage: true }).allowed);
  const ROSTER = { dev: { name: 'JP - Dev Rathore', email: 'd' + AT + 'x.in' }, komal: { name: 'JP - Komal Rathore', email: 'k' + AT + 'x.in' }, karan: { name: 'JP - Karan Singh', email: 'ka' + AT + 'x.in' }, gautam: { name: 'JP - Gautam Jain', email: 'g' + AT + 'x.in' }, shilpa: { name: 'JP - Shilpa Goyal', email: 's' + AT + 'x.in' } };
  const rm = (n) => ROSTER[String(n || '').toLowerCase().trim()] || Object.values(ROSTER).find((r) => r.email === String(n || '').toLowerCase()) || null;
  const T = E.resolveBulkTargetsV12162;
  check('B4 targets: ONE_OWNER roster / Unassigned; ROUND_ROBIN 2–5 distinct; 1 or 6 or unknown rejected',
    T('ONE_OWNER', { toOwner: 'Dev' }, rm).owners[0].name === 'JP - Dev Rathore' && T('ONE_OWNER', { toOwner: 'unassigned' }, rm).owners[0].email === '' &&
    !T('ONE_OWNER', { toOwner: 'Stranger' }, rm).ok && T('ROUND_ROBIN', { toOwners: ['Dev', 'Komal', 'Dev'] }, rm).owners.length === 2 &&
    !T('ROUND_ROBIN', { toOwners: ['Dev'] }, rm).ok && !T('ROUND_ROBIN', { toOwners: ['Dev', 'Nobody'] }, rm).ok && !T('X', {}, rm).ok);
  const plan = E.planBulkV12162(['L1', 'L2', 'L3', 'L4', 'L5'], [{ name: 'A' }, { name: 'B' }]);
  check('B5 round-robin plan deals in order (A B A B A)', plan.map((p) => p.owner.name).join('') === 'ABABA');
  const sql = E.bulkUpdateSqlV12162();
  check('B6 bulk SQL: one statement over unnest, old owner under FOR UPDATE, timeline "Reassigned from X → Y by Actor", RETURNING old owner',
    /unnest\(\$1::text\[\], \$2::text\[\], \$3::text\[\]\)/.test(sql) && /FOR UPDATE OF f/.test(sql) && /'Reassigned from '/.test(sql) && /' → '/.test(sql) && /' by '/.test(sql) && /RETURNING f\.\*, o\.old_owner AS v12162_old_owner/.test(sql) && /'BULK_REASSIGNED'/.test(sql));
  const V = E.validateFeedbackV12162;
  check('B7 feedback validation: rating 1–5, known desk, allow-listed tags only, ids pattern-checked',
    !V({ desk: 'support', rating: 0 }).ok && !V({ desk: 'nope', rating: 3 }).ok &&
    V({ desk: 'franchise', rating: 4, issueTags: ['Tone/Script', 'evil'] }).row.tags.join() === 'Tone/Script' &&
    V({ desk: 'alumni', rating: 2, bolnaExecutionId: "x'; DROP TABLE" }).row.execId === '' && V({ desk: 'alumni', rating: 2, practiceCallId: 'WEB-abc123-deadbeef' }).row.practiceCallId === 'WEB-abc123-deadbeef');
  const q1 = E.buildFeedbackQueryV12162({ staff: 'Nobody', desk: 'support' }, { isCmd: false, email: X.DEV });
  const q2 = E.buildFeedbackQueryV12162({ desk: 'support', status: 'open', staff: "a'b" }, { isCmd: true, email: CMD });
  check('B8 feedback query: staff pinned to own email; CMD filters bound as parameters (no string splicing)',
    q1.params.includes(X.DEV) && !q1.params.includes('Nobody') && q2.params.includes('support') && q2.params.includes('open') && !q2.where.includes("a'b"));
  const merged = E.addedByIvrOnlyV12162([{ name: 'JP - Deepika Chaudhary', count: 3, _amt: 100, branches: 'A' }, { name: 'Deepika Chaudhary', count: 2, _amt: 50, branches: 'B' }, { name: 'KT - Counselor Z', count: 9 }], new Set(['deepika chaudhary']));
  check('B9 Added By: prefix variants merged into one row, non-IVR names dropped (TKT-2026-1076)', merged.length === 1 && merged[0].count === 5 && merged[0]._amt === 150 && merged[0].branches === 'A, B' && merged[0].name === 'Deepika Chaudhary');
  const v940 = require(path.join(SERVER, 'samyak_v940_unified_all_chats_master_engine.js'));
  const scan = v940.imageCarriesActiveContentV12162 || (() => null);
  const jpg = (extra, tail) => Buffer.concat([Buffer.from([0xFF, 0xD8]), extra || Buffer.alloc(0), Buffer.from([0xFF, 0xDA, 0x00, 0x04, 0, 0]), Buffer.from('<script>noise in entropy data javascript: onload=</script>'), Buffer.from([0xFF, 0xD9]), tail || Buffer.alloc(0)]);
  const com = (txt) => { const b = Buffer.from(txt); const h = Buffer.from([0xFF, 0xFE, (b.length + 2) >> 8, (b.length + 2) & 255]); return Buffer.concat([h, b]); };
  check('B10 image safe-check: script-like bytes inside compressed scan data pass; script in a JPEG comment / appended EXE blocked (TKT-2026-1087)',
    typeof v940.imageCarriesActiveContentV12162 === 'function' && !scan(jpg(), 'image/jpeg') && Boolean(scan(jpg(com('<script>alert(1)</script>')), 'image/jpeg')) && Boolean(scan(jpg(null, Buffer.concat([Buffer.from('MZ'), Buffer.alloc(58), Buffer.from([0x40, 0, 0, 0]), Buffer.from('PE\0\0')])), 'image/jpeg')));
  const v760 = require(path.join(SERVER, 'samyak_v760_rbac_isolation_certs_and_sync_engine.js'));
  const cls = v760.classifyCorrectionAutoApproveV793;
  const c1 = cls ? cls({ fieldName: 'Course', oldValue: 'Tally', newValue: '' }) : null;
  check('B11 correction with an empty new value is never auto-approved (TKT-2026-1088)', Boolean(c1) && c1.autoApprove === false && c1.ruleCode === 'NEW_VALUE_MISSING_MANUAL_REVIEW_V12162', JSON.stringify(c1));
  const v159 = require(path.join(SERVER, 'samyak_v12159_release_engine.js'));
  check('B12 inbound Student-ID parsing: "2612-27531" kept, mobiles never treated as IDs', v159.studentIdV12162('2612-27531') === '2612-27531' && v159.studentIdV12162('9876543210') === '' && v159.studentIdV12162('+91 98765 43210') === '');

  // ------------------------------------------------------------------------------------------ C. routes
  console.log('\nC. Routes (in-memory pool, mocked Bolna)');
  const PEOPLE = {
    [CMD]: { isEffectiveCmd: true, canViewAllBranches: true, displayName: 'CMD' },
    [X.MONIKA]: { isSubAdmin: true, isAdmin: true, canViewAllBranches: true, displayName: 'Monika Sain' },
    [X.MEGHNA]: { isSubAdmin: true, isAdmin: true, canViewAllBranches: true, displayName: 'Meghna Agarwal' },
    [X.DEV]: { isFranchiseTeam: true, displayName: 'Dev Rathore' },
    [X.KOMAL]: { isFranchiseTeam: true, displayName: 'Komal Rathore' },
    [X.KARAN]: { isFranchiseTeam: true, displayName: 'Karan Singh' },
    [X.GAUTAM]: { isFranchiseTeam: true, displayName: 'Gautam Jain' },
    [X.SHILPA]: { isFranchiseTeam: true, displayName: 'Shilpa Goyal' },
    [X.COUNSELOR]: { role: 'Counselor', allowedBranches: ['RJ - Jaipur - Gopalpura'], displayName: 'Counselor C' },
    [X.IVR]: { isNewLeadsIvr: true, canViewAllBranches: true, displayName: 'IVR I' },
    [X.ACCOUNTS]: { role: 'Accounts', canViewAllBranches: true, displayName: 'Accounts A' },
    [X.PARTNER]: { isPartner: true, role: 'Counselor', allowedBranches: ['RJ - Ajmer - Partner'], displayName: 'Partner P' },
    [X.ARPITA]: { isPartner: true, isArpita: true, allowedBranches: ['RJ - Kota - JV One'], displayName: 'Arpita' }
  };
  const ROST = { [X.DEV]: { name: 'JP - Dev Rathore', email: X.DEV, canBulk: true }, [X.KOMAL]: { name: 'JP - Komal Rathore', email: X.KOMAL, canBulk: true }, [X.KARAN]: { name: 'JP - Karan Singh', email: X.KARAN }, [X.GAUTAM]: { name: 'JP - Gautam Jain', email: X.GAUTAM }, [X.SHILPA]: { name: 'JP - Shilpa Goyal', email: X.SHILPA } };
  const byShort = { dev: X.DEV, komal: X.KOMAL, karan: X.KARAN, gautam: X.GAUTAM, shilpa: X.SHILPA };
  const rosterOf = (k) => { const s = String(k || '').toLowerCase().trim(); return ROST[s] || ROST[byShort[s]] || null; };
  const samyakV700 = { classifyViewerAccessV700: (e) => Object.assign({ email: e }, PEOPLE[e] || {}) };
  const v854 = { resolveFranchiseB2bAclV854: (v) => { if (v.isEffectiveCmd) return { allowed: true, canBulkManage: true }; const r = ROST[v.email]; return r ? { allowed: true, canBulkManage: Boolean(r.canBulk) } : { allowed: false }; }, syncLeadFromPgRowV12158: () => {} };
  const st = { leads: { L1: 'JP - Karan Singh', L2: 'Unassigned', L3: 'JP - Gautam Jain', L4: 'JP - Shilpa Goyal' }, logs: [], fb: [], rolledBack: 0 };
  const answer = (sql, params) => {
    if (/^\s*ROLLBACK/.test(sql)) { st.rolledBack++; return { rows: [] }; }
    if (/^\s*(BEGIN|COMMIT|SET LOCAL)/.test(sql)) return { rows: [] };
    if (/q:v12162-bulk-reassign/.test(sql)) {
      const [ids, names, emails] = params;
      return { rows: ids.map((lid, i) => st.leads[lid] ? { lead_id: lid, owner_name: names[i], owner_email: emails[i], v12162_old_owner: st.leads[lid] } : null).filter(Boolean) };
    }
    if (/q:v12162-practice-log/.test(sql)) { st.logs.push(params); return { rows: [] }; }
    if (/q:v12162-fb-insert/.test(sql)) { st.fb.push(params); return { rows: [{ id: st.fb.length, created_at: new Date() }] }; }
    if (/q:v12162-fb-count/.test(sql)) return { rows: [{ n: st.fb.length, open_n: st.fb.length }] };
    if (/q:v12162-fb-list/.test(sql)) return { rows: st.fb.map((p, i) => ({ id: i + 1, desk: p[0], rating: p[5], issue_tags: p[6], what_ai_said: p[7], what_it_should_say: p[8], status: 'open', cmd_notes: '', tester_name: p[3], tester_email: p[4], bolna_execution_id: p[2], recording_url: 'https://rec.example/1.mp3', log_call_id: 'WEB-1', has_transcript: true, created_at: new Date() })) };
    if (/q:v12162-fb-patch/.test(sql)) return { rows: params[0] === 1 ? [{ id: 1, status: params[1] || 'open', cmd_notes: params[2] || '', updated_at: new Date() }] : [] };
    if (/q:v12161-bo-hubs/.test(sql)) return { rows: [{ branch_name: 'RJ - Jaipur - Gopalpura' }] };
    return { rows: [], rowCount: 0 };
  };
  const pool = { query: async (sql, params) => answer(sql, params || []), connect: async () => ({ query: async (sql, params) => answer(sql, params || []), release() {} }) };
  const bolna = { calls: [], next: null };
  const httpImpl = async (method, url, key, body) => { bolna.calls.push({ method, url, key, body }); if (bolna.next) { const n = bolna.next; bolna.next = null; return n; } return { status: 200, json: { url: 'wss://rt.example/abc', token: 't', execution_id: 'exec-web-1' } }; };
  const env = { BOLNA_API_KEY: 'gate181-fake-key' };

  const express = require(path.join(PORTAL, 'node_modules', 'express'));
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; if (req.headers['x-test-actor']) req.samyakActorEmail = req.headers['x-test-actor']; next(); });
  E161.mountV12161EarlyGuards(app, { getPool: () => pool, samyakV700 });
  E.mountV12162Routes(app, { getPool: () => pool, samyakV700, env, httpImpl, v854, rosterOf });
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, email, body, headers) => {
    const h = Object.assign({ 'content-type': 'application/json' }, headers || {});
    if (email) h['x-test-email'] = email;
    const r = await fetch(base + url, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    let j = null; try { j = await r.json(); } catch (_e) { j = null; }
    return { status: r.status, j: j || {}, h: r.headers };
  };
  const WC = '/api/v12138/bolna/web-call/session';
  try {
    let r = await call('POST', WC, '', { desk: 'support' });
    check('C1 web-call session signed-out → 401', r.status === 401);
    const pr = await call('POST', WC, X.PARTNER, { desk: 'student_leads' });
    const ar = await call('POST', WC, X.ARPITA, { desk: 'franchise' });
    const pf = await call('GET', '/api/v12138/bolna/practice-feedback', X.PARTNER);
    check('C2 Partner + Arpita (JV) → 403 on web-call and feedback (paid firewall + route check); no Bolna call made', pr.status === 403 && ar.status === 403 && pf.status === 403 && bolna.calls.length === 0, `${pr.status} ${ar.status} ${pf.status}`);
    const matrix = [
      [X.MONIKA, 'support', 200], [X.MEGHNA, 'support', 200], [X.MONIKA, 'franchise', 403],
      [X.DEV, 'franchise', 200], [X.KARAN, 'franchise', 200], [X.SHILPA, 'support', 403], [X.GAUTAM, 'student_leads', 403],
      [X.COUNSELOR, 'student_leads', 200], [X.COUNSELOR, 'alumni', 200], [X.COUNSELOR, 'franchise', 403], [X.COUNSELOR, 'support', 403],
      [X.IVR, 'alumni', 200], [X.ACCOUNTS, 'support', 403], [CMD, 'support', 200], [CMD, 'franchise', 200], [CMD, 'student_leads', 200], [CMD, 'alumni', 200]
    ];
    const bad = [];
    for (const [who, desk, want] of matrix) { const x = await call('POST', WC, who, { desk }); if (x.status !== want) bad.push(`${who.split(AT)[0]}/${desk}=${x.status}`); }
    check('C3 desk matrix: Support = Monika / Meghna / CMD; Franchise = 5 BDMs + CMD; Student Leads + Alumni = counselors / New Leads Team + CMD; others 403', bad.length === 0, bad.join(' '));
    bolna.calls.length = 0; st.logs.length = 0;
    r = await call('POST', WC, X.DEV, { desk: 'franchise', agent_id: 'attacker-agent', user_data: { caller_name: 'Rahul', city: 'Jaipur', agent_id: 'evil', practice_mode: false, tester_name: 'spoof', nested: { a: 1 } } });
    const sent = bolna.calls[0] || {};
    check('C4 agent resolved server-side (client agent_id ignored); user_data = flat scenario + practice_mode:true + tester_name from the session; Bearer key from env',
      r.status === 200 && sent.url === 'https://api.bolna.ai/web-call/session' && sent.key === 'gate181-fake-key' && sent.body.agent_id === AG.franchise &&
      sent.body.user_data.caller_name === 'Rahul' && sent.body.user_data.practice_mode === true && sent.body.user_data.tester_name === 'Dev Rathore' && !('nested' in sent.body.user_data), JSON.stringify(sent.body));
    check('C5 Bolna JSON returned unchanged + practice call id / 300 s headers', r.j.url === 'wss://rt.example/abc' && r.j.execution_id === 'exec-web-1' && /^WEB-/.test(r.h.get('x-samyak-practice-call-id') || '') && r.h.get('x-samyak-practice-max-seconds') === '300');
    await new Promise((z) => setTimeout(z, 30));
    const lg = st.logs[0] || [];
    check('C6 practice call logged in samyak_v12138_bolna_calls (call_channel web_practice, desk, initiated_by name / email)', lg[1] === 'franchise' && lg[2] === AG.franchise && lg[3] === 'Dev Rathore' && lg[4] === X.DEV && lg[5] === 'PRACTICE_SESSION', JSON.stringify(lg));
    bolna.next = { status: 429, json: { detail: 'at capacity' } };
    r = await call('POST', WC, X.MONIKA, { desk: 'support' });
    check('C7 Bolna 429 passed through unchanged (client shows "at capacity")', r.status === 429 && r.j.detail === 'at capacity');
    bolna.next = { status: 0, json: null, raw: '' };
    r = await call('POST', WC, X.MONIKA, { desk: 'support' });
    check('C8 Bolna unreachable → 502 friendly', r.status === 502);
    r = await call('POST', WC, X.MONIKA, { desk: 'support' }, { 'x-test-actor': X.COUNSELOR });
    check('C9 View-As never mints a practice session', r.status === 403);
    r = await call('POST', WC, X.MONIKA, { desk: 'nope' });
    check('C10 unknown desk → 400', r.status === 400);

    // Feedback
    r = await call('POST', '/api/v12138/bolna/practice-feedback', X.DEV, { desk: 'franchise', rating: 2, issueTags: ['Slow/Pause'], whatAiSaid: 'Wrong fee', whatItShouldSay: 'Right fee', bolnaExecutionId: 'exec-web-1', practiceCallId: 'WEB-abc123-deadbeef' });
    const r2 = await call('POST', '/api/v12138/bolna/practice-feedback', X.DEV, { desk: 'support', rating: 4 });
    const r3 = await call('POST', '/api/v12138/bolna/practice-feedback', X.DEV, { desk: 'franchise', rating: 9 });
    check('C11 feedback POST saves own-desk feedback; other desk 403; invalid rating 400', r.status === 200 && r.j.ok && r2.status === 403 && r3.status === 400 && st.fb[0][4] === X.DEV);
    const mine = await call('GET', '/api/v12138/bolna/practice-feedback', X.DEV);
    const all = await call('GET', '/api/v12138/bolna/practice-feedback?desk=franchise&status=open', CMD);
    check('C12 GET: staff scope MINE without recording / emails; CMD scope ALL with recording + canReview', mine.j.scope === 'MINE' && mine.j.rows[0].recordingUrl === '' && mine.j.rows[0].testerEmail === '' && all.j.scope === 'ALL' && all.j.canReview === true && /^https:/.test(all.j.rows[0].recordingUrl));
    const p1 = await call('PATCH', '/api/v12138/bolna/practice-feedback/1', X.MONIKA, { status: 'fixed_in_prompt' });
    const p2 = await call('PATCH', '/api/v12138/bolna/practice-feedback/1', CMD, { status: 'fixed_in_prompt', cmdNotes: 'Fee corrected in prompt' });
    const p3 = await call('PATCH', '/api/v12138/bolna/practice-feedback/1', CMD, { status: 'weird' });
    const p4 = await call('PATCH', '/api/v12138/bolna/practice-feedback/99', CMD, { status: 'dismissed' });
    check('C13 PATCH is CMD-only (Sub-Admin 403); status allow-list; 404 for unknown id', p1.status === 403 && p2.status === 200 && p2.j.row.status === 'fixed_in_prompt' && p3.status === 400 && p4.status === 404);

    // Bulk reassign
    const BR = '/api/v12162/franchise/bulk-reassign';
    const deny = [];
    for (const who of [X.KARAN, X.GAUTAM, X.SHILPA, X.PARTNER, X.ARPITA, X.COUNSELOR]) { const x = await call('POST', BR, who, { mode: 'ONE_OWNER', leadIds: ['L1'], toOwner: 'Dev' }); if (x.status !== 403) deny.push(`${who.split(AT)[0]}=${x.status}`); }
    check('C14 bulk reassign 403 for Karan / Gautam / Shilpa / Partner / Arpita / non-franchise staff', deny.length === 0, deny.join(' '));
    r = await call('POST', BR, X.DEV, { mode: 'ONE_OWNER', leadIds: ['L1', 'L2'], toOwner: 'Komal' });
    check('C15 Dev: ONE_OWNER → both leads to Komal; old owners reported', r.status === 200 && r.j.updatedCount === 2 && r.j.distribution['Komal Rathore'] === 2 && r.j.items[0].from === 'Karan Singh', JSON.stringify(r.j));
    r = await call('POST', BR, X.MEGHNA, { mode: 'ROUND_ROBIN', leadIds: ['L1', 'L2', 'L3', 'L4'], toOwners: ['Dev', 'Gautam'] });
    check('C16 Sub-Admin: ROUND_ROBIN across 2 BDMs → 2 + 2', r.status === 200 && r.j.distribution['Dev Rathore'] === 2 && r.j.distribution['Gautam Jain'] === 2, JSON.stringify(r.j));
    r = await call('POST', BR, CMD, { mode: 'ONE_OWNER', leadIds: ['L1'], toOwner: 'Unassigned' });
    check('C17 CMD: ONE_OWNER Unassigned allowed', r.status === 200 && r.j.distribution.Unassigned === 1);
    const rb0 = st.rolledBack;
    r = await call('POST', BR, X.KOMAL, { mode: 'ONE_OWNER', leadIds: ['L1', 'GONE-1'], toOwner: 'Dev' });
    check('C18 atomic: one missing lead → ROLLBACK + 409, nothing changed', r.status === 409 && st.rolledBack === rb0 + 1);
    const bad1 = await call('POST', BR, X.DEV, { mode: 'ROUND_ROBIN', leadIds: ['L1'], toOwners: ['Dev'] });
    const bad2 = await call('POST', BR, X.DEV, { mode: 'ONE_OWNER', leadIds: [], toOwner: 'Dev' });
    const bad3 = await call('POST', BR, X.DEV, { mode: 'ONE_OWNER', leadIds: Array.from({ length: 1001 }, (_, i) => 'L' + i), toOwner: 'Dev' });
    check('C19 validation: round-robin needs 2–5, at least 1 lead, at most 1000', bad1.status === 400 && bad2.status === 400 && bad3.status === 400);
    r = await call('POST', BR, X.DEV, { mode: 'ONE_OWNER', leadIds: ['L1'], toOwner: 'Komal' }, { 'x-test-actor': X.KARAN });
    check('C20 View-As never bulk-reassigns', r.status === 403);
    const s1 = await call('GET', '/api/v12162/status', X.KARAN);
    const s2 = await call('GET', '/api/v12162/status', CMD);
    const s3 = await call('GET', '/api/v12162/status', X.PARTNER);
    check('C21 status: Karan no bulk + franchise desk; CMD bulk + 4 desks + feedback queue; Partner nothing',
      s1.j.bulkReassign.allowed === false && s1.j.practice.desks.map((d) => d.key).join() === 'franchise' && s2.j.bulkReassign.allowed && s2.j.practice.desks.length === 4 && s2.j.feedbackQueue === true &&
      s3.j.practice.desks.length === 0 && s3.j.bulkReassign.allowed === false && s3.j.feedbackQueue === false);
  } catch (e) { check('C routes reachable', false, e && e.stack); }
  server.close();

  // ------------------------------------------------------------------------------------------ D. inbound by Student ID
  console.log('\nD. Inbound lookup by Student ID');
  try {
    const seen = [];
    const ipool = { query: async (sql, params) => {
      seen.push(sql);
      if (/q:v12162-in-adm-id/.test(sql)) return params[0] === '2612-27531' ? { rows: [{ enrollment_id: '2612-27531', student_name: 'Vishwas Tatla', course: 'Tally', branch: 'RJ - Jaipur - Jagatpura', mobile_10: '9000000001' }] } : { rows: [] };
      return { rows: [] };
    } };
    const sets = { franchise: new Set(), student_support: new Set() };
    const s1 = await v159.lookupDeskIsolatedV12159(ipool, 'student_support', '', sets, { studentId: '2612-27531' });
    const franSeenBefore = seen.filter((q) => /franchise/i.test(q)).length;
    const s2 = await v159.lookupDeskIsolatedV12159(ipool, 'franchise', '', sets, { studentId: '2612-27531' });
    const franLeak = JSON.stringify(s2 || {}).includes('Vishwas');
    check('D1 Support desk: Student ID finds the enrolled student; Support path never queries franchise tables',
      Boolean(s1) && JSON.stringify(s1).includes('Vishwas Tatla') && franSeenBefore === 0, JSON.stringify(s1).slice(0, 200));
    check('D2 Franchise desk with a Student ID returns no student data (zero leakage)', !franLeak);
  } catch (e) { check('D inbound lookup', false, e && e.stack); }

  // ------------------------------------------------------------------------------------------ E. startup lock guard
  console.log('\nE. Startup lock guard (post-incident)');
  try {
    const G = require(path.join(SERVER, 'samyak_v12162_startup_lock_guard'));
    const idxSrc = read(path.join(SERVER, 'index.js'));
    const v860s = read(path.join(SERVER, 'samyak_v860_forensic_72h_master_healer.js'));
    const v913s = read(path.join(SERVER, 'samyak_v913_fee_and_submitted_forms_parity_engine.js'));
    check('E1 index.js routes every promise-style pool.query through executeGuardedV12162 (one choke point for all engines)',
      /samyakV12162StartupGuard\.executeGuardedV12162\(_origPoolQueryV983, pool, textOrCfg, values\)/.test(idxSrc) && !/Promise\.resolve\(\)\.then\(\(\) => _origPoolQueryV983\(textOrCfg, values\)\)/.test(idxSrc));
    check('E2 v860 heal + v913 boot heals run through withBootLeaderV12162 (one leader per revision)',
      /withBootLeaderV12162\(realPool, 'v860-forensic-72h-heal'/.test(v860s) && /async function runForensic72hMasterHealBodyV860\(pool\)/.test(v860s) &&
      /withBootLeaderV12162\(p, 'v913-fee-forms-parity-boot-heal'/.test(v913s) && /setTimeout\(\(\) => \{ bootHealV12162\(\)\.catch/.test(v913s));
    check('E3 v12162 schema step reads information_schema.columns / pg_indexes before its ALTER / CREATE INDEX', /q:v12162-schema-cols/.test(eng) && /q:v12162-schema-ix/.test(eng));
    // Mock pool: records every statement per client.
    const mk = (opts) => {
      const log = []; const o = opts || {};
      const answer = async (sql, params) => {
        log.push(sql);
        if (/q:v12162-catalog-ix/.test(sql)) return { rows: [{ indexname: 'idx_have' }] };
        if (/q:v12162-catalog-cols/.test(sql)) return { rows: [{ table_name: 'fee_receipts', column_name: 'entry_source' }, { table_name: 'fee_receipts', column_name: 'x2' }] };
        if (/pg_try_advisory_lock/.test(sql)) return { rows: [{ ok: o.lockOk !== false }] };
        if (/q:v12162-boot-claim/.test(sql)) return { rows: o.claimOk === false ? [] : [{ '?column?': 1 }] };
        if (/LOCKED/.test(sql)) { const e = new Error('canceling statement due to lock timeout'); e.code = '55P03'; throw e; }
        return { rows: [{ ok: 1 }], rowCount: 1 };
      };
      const pool = { log, raw: answer, connect: async () => ({ query: answer, release() { log.push('RELEASE'); } }) };
      // Same wiring as index.js: every pool.query goes through the guard.
      pool.query = (t, v) => G.executeGuardedV12162(answer, pool, t, v);
      return pool;
    };
    G.CATALOG_V12162.at = 0; G.CATALOG_V12162.indexes = null;
    const p1 = mk();
    const r1 = await G.executeGuardedV12162(p1.raw, p1, 'CREATE INDEX IF NOT EXISTS idx_have ON admissions (enrollment_id)');
    const r2 = await G.executeGuardedV12162(p1.raw, p1, "ALTER TABLE fee_receipts ADD COLUMN IF NOT EXISTS entry_source TEXT, ADD COLUMN IF NOT EXISTS x2 INT");
    check('E4 index / columns already in the catalog → skipped, the table is never touched', r1.skippedByV12162 && r2.skippedByV12162 && !p1.log.some((x) => /^\s*(CREATE INDEX|ALTER TABLE)/.test(x)));
    const p2 = mk();
    await G.executeGuardedV12162(p2.raw, p2, 'CREATE INDEX IF NOT EXISTS idx_new ON admissions (student_name)');
    const iSet = p2.log.findIndex((x) => /SET lock_timeout = '3s'/.test(x)); const iDdl = p2.log.findIndex((x) => /CREATE INDEX IF NOT EXISTS idx_new/.test(x));
    check('E5 a missing index is built on its own connection after SET lock_timeout = 3s, then RESET + release; cache learns it',
      iSet >= 0 && iDdl > iSet && p2.log.includes('RESET lock_timeout') && p2.log.includes('RELEASE') && G.CATALOG_V12162.indexes.has('idx_new'));
    const p3 = mk(); let code = '';
    try { await G.executeGuardedV12162(p3.raw, p3, 'ALTER TABLE admissions ALTER COLUMN x TYPE TEXT; LOCKED'); } catch (e) { code = e.code; }
    check('E6 DDL that cannot get its lock in 3 s fails fast with 55P03 (never waits behind live traffic)', code === '55P03' && G.STATS_V12162.lockTimeouts >= 1);
    const p4 = mk();
    const r4 = await G.executeGuardedV12162(p4.raw, p4, '/*q:x*/ SELECT 1');
    check('E7 plain reads pass straight through (no extra connection, no SET)', r4.rows[0].ok === 1 && p4.log.length === 1);
    // Leader election
    const pl = mk(); const seenL = [];
    const outL = await G.withBootLeaderV12162(pl, 'gate181-job', async (pp, info) => { seenL.push(info.leader); await pp.query('DELETE FROM admissions WHERE x = 1'); return 'L'; });
    check('E8 leader: lock + claim → runs with the real pool; its writes use lock_timeout 3s; lock released after',
      outL === 'L' && seenL[0] === true && pl.log.filter((x) => /SET lock_timeout = '3s'/.test(x)).length >= 2 && pl.log.some((x) => /pg_advisory_unlock/.test(x)) && pl.log.some((x) => /DELETE FROM admissions/.test(x)));
    const pf = mk({ lockOk: false }); const seenF = [];
    await G.withBootLeaderV12162(pf, 'gate181-job', async (pp, info) => { seenF.push(info.reason); const w = await pp.query('DELETE FROM admissions WHERE x = 1'); const rd = await pp.query('SELECT 1'); seenF.push(w.skippedByV12162 === true, rd.rows[0].ok === 1); });
    check('E9 follower (lock busy): runs on a read-only view — writes skipped, reads allowed, nothing written', seenF[0] === 'LOCK_BUSY' && seenF[1] && seenF[2] && !pf.log.some((x) => /DELETE FROM admissions/.test(x)));
    const pc = mk({ claimOk: false }); const seenC = [];
    await G.withBootLeaderV12162(pc, 'gate181-job', async (pp, info) => { seenC.push(info.reason); await pp.query('UPDATE admissions SET a = 1'); });
    check('E10 already ran for this revision → follower too (no repeat writes during one rollout)', seenC[0] === 'ALREADY_RAN_THIS_REVISION' && !pc.log.some((x) => /UPDATE admissions SET a = 1/.test(x)) && pc.log.some((x) => /pg_advisory_unlock/.test(x)));
    const batch = `CREATE TABLE IF NOT EXISTS t_have (a INT);
      CREATE INDEX IF NOT EXISTS idx_have ON admissions (enrollment_id);
      ALTER TABLE IF EXISTS fee_receipts ADD COLUMN IF NOT EXISTS entry_source VARCHAR(32) DEFAULT '';`;
    check('E11 an all-IF-NOT-EXISTS batch is split per statement; mixed / function batches are never split',
      (G.splitIdempotentDdlBatchV12162(batch) || []).length === 3 &&
      G.splitIdempotentDdlBatchV12162("ALTER TABLE x ADD COLUMN IF NOT EXISTS a TEXT; UPDATE x SET a = ''") === null &&
      G.splitIdempotentDdlBatchV12162('CREATE TABLE IF NOT EXISTS a (x INT); CREATE OR REPLACE FUNCTION f() RETURNS trigger AS $$ BEGIN RETURN NEW; END $$ LANGUAGE plpgsql') === null);
    G.CATALOG_V12162.at = 0; G.CATALOG_V12162.indexes = null;
    const pb = mk();
    await G.executeGuardedV12162(pb.raw, pb, batch);
    check('E12 split batch: existing index + column skipped, only the new CREATE TABLE reaches PostgreSQL',
      !pb.log.some((x) => /CREATE INDEX IF NOT EXISTS idx_have|ADD COLUMN IF NOT EXISTS entry_source/.test(x)) && pb.log.some((x) => /^CREATE TABLE IF NOT EXISTS t_have/.test(x)));
    const sc = read(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
    check('E13 Students page admissions scans use the 6.5 s heavy-read cap (no 500 at the 2.2 s cap under DB load)',
      ['students-count', 'students-count-other', 'students-rows'].every((t) => sc.includes(`/*q:${t} samyak:heavy-read*/`)) && /samyak:heavy-read/.test(idxSrc));
  } catch (e) { check('E startup lock guard', false, e && e.stack); }

  console.log(`\nGate 181: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})();
