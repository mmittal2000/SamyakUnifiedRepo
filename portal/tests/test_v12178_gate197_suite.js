'use strict';
/* Gate 197 — v12.1.78: branch identity = area + city (CMD 19-Dec-2026).
 *  Area names repeat across cities: "RJ - Ajmer - Vaishali Nagar" (Franchise, joining Mamta's owner group) and
 *  "RJ - Jaipur - Vaishali Nagar" (Brand-Owned; legacy alias code VAISHALI) are different centres, and
 *  "RJ - Jaipur - DCM Ajmer RD" is a Jaipur centre, not Ajmer. A branch is matched only by exact branch code,
 *  canonical name or Branch Master alias — never by area alone or city alone.
 *  A. Shared helper samyak_v12178_branch_identity.js         H. Mamta royalty write guard key (exact only)
 *  B. /api response privacy scrubber (v12174)               I. Sheet-echo expense twin (v12143)
 *  C. Muse cross-branch firewall (v12113)                   J. Closed-transfer guard (v700)
 *  D. Student Directory SQL scope (v700)                    K. Voice AI branch from conversation (v510)
 *  E. Hiring requisitions (v710)                            L. LeadOS routing + Meritto list (v530)
 *  F. HR student list (v660)                                M. branchMatchesAllowedV733 (v700) — unknown city never matches
 *  G. Partner 360 + royalty gross (v12130) — MONEY          N. Legacy two-way substring scopes → scopeMatchV12178
 *  O. Invariants (no DB write, GAS frozen, receipt pause, Bible / Registry). */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 200) : '')); }
}
const AJ = 'RJ - Ajmer - Vaishali Nagar';
const JP = 'RJ - Jaipur - Vaishali Nagar';
const DCM = 'RJ - Jaipur - DCM Ajmer RD';

(async () => {
  const bm = require(path.join(SERVER, 'samyak_v12163_branch_master.js'));
  const id = require(path.join(SERVER, 'samyak_v12178_branch_identity.js'));
  const snapRows = JSON.parse(read(bm.SNAPSHOT_FILE_V12163)).rows;
  const restoreMaster = () => bm.applyViewsV12163(bm.buildViewsV12163(snapRows), 'SNAPSHOT');

  console.log('A. Shared helper');
  check('A1 snapshot has both Vaishali Nagar centres, the DCM Ajmer RD centre and the legacy VAISHALI alias (data shape)',
    snapRows.some((r) => r.branch_code === 'RJ_AJMER_VAISHALI_NAGAR' && r.ownership_type === 'FRANCHISE') &&
    snapRows.some((r) => r.branch_code === 'RJ_JAIPUR_VAISHALI_NAGAR' && r.ownership_type === 'BRAND_OWNED') &&
    snapRows.some((r) => r.branch_code === 'VAISHALI' && r.canonical_branch === JP) && snapRows.some((r) => r.branch_code === 'RJ_JAIPUR_DCM_AJMER_RD'));
  check('A2 exact code / name / alias resolve with their city (VAISHALI → Jaipur; RJ_AJMER_VAISHALI_NAGAR → Ajmer; "Jaipur - Vaishali Nagar" → Jaipur)',
    id.resolveCanonicalV12178('VAISHALI') === JP && id.resolveCanonicalV12178('vaishali') === JP && id.resolveCanonicalV12178('RJ_AJMER_VAISHALI_NAGAR') === AJ &&
    id.resolveCanonicalV12178('rj_jaipur_vaishali_nagar') === JP && id.resolveCanonicalV12178('Jaipur - Vaishali Nagar') === JP && id.resolveCanonicalV12178('Ajmer - Vaishali Nagar') === AJ);
  check('A3 area alone / city alone never resolve ("Vaishali Nagar", "Ajmer", "Jaipur", "DCM Ajmer RD")',
    ['Vaishali Nagar', 'Ajmer', 'Jaipur', 'DCM Ajmer RD', 'vaishali nagar'].every((x) => id.resolveCanonicalV12178(x) === ''));
  check('A4 sameBranch: Ajmer ≠ Jaipur Vaishali Nagar; VAISHALI = Jaipur only; DCM Ajmer RD ≠ Ajmer; identical label = same',
    !id.sameBranchV12178(AJ, JP) && !id.sameBranchV12178('VAISHALI', AJ) && id.sameBranchV12178('VAISHALI', JP) && id.sameBranchV12178('RJ_JAIPUR_VAISHALI_NAGAR', JP) &&
    !id.sameBranchV12178(DCM, AJ) && !id.sameBranchV12178(DCM, 'Ajmer') && !id.sameBranchV12178('Vaishali Nagar', AJ) && id.sameBranchV12178(AJ, AJ));
  check('A5 branchKeys of Jaipur Vaishali Nagar carry the legacy code; Ajmer\'s keys never carry a Jaipur key',
    id.branchKeysV12178(JP).includes('vaishali') && id.branchCodesV12178(JP).includes('VAISHALI') && id.branchCodesV12178(JP).includes('RJ_JAIPUR_VAISHALI_NAGAR') &&
    !id.branchKeysV12178(AJ).some((k) => /jaipur|^vaishali$/.test(k)) && id.branchCodesV12178(AJ).join() === 'RJ_AJMER_VAISHALI_NAGAR');
  check('A6 ambiguous labels: shared area and bare city are ambiguous; a unique full name is not',
    id.isAmbiguousLabelV12178('Vaishali Nagar') && id.isAmbiguousLabelV12178('Ajmer') && id.isAmbiguousLabelV12178('jaipur') && !id.isAmbiguousLabelV12178(DCM));
  const legacy = (a, b) => () => String(a).toLowerCase().includes(String(b).toLowerCase()) || String(b).toLowerCase().includes(String(a).toLowerCase());
  check('A7 scopeMatch: both known → canonical decides (vaishali vs Ajmer false, vs Jaipur true); shared area / city never; unknown full names keep the legacy rule',
    !id.scopeMatchV12178('vaishali', 'rj - ajmer - vaishali nagar', legacy('vaishali', 'rj - ajmer - vaishali nagar')) &&
    id.scopeMatchV12178('vaishali', 'rj - jaipur - vaishali nagar', legacy('vaishali', 'rj - jaipur - vaishali nagar')) &&
    !id.scopeMatchV12178('vaishali nagar', AJ, legacy('vaishali nagar', AJ)) && !id.scopeMatchV12178('ajmer', DCM, legacy('ajmer', DCM)) &&
    id.scopeMatchV12178('RJ - Ladnun - Shubham Plaza', 'rj - ladnun - shubham plaza', legacy('RJ - Ladnun - Shubham Plaza', 'rj - ladnun - shubham plaza')));
  check('A8 Sheet short label: unique area pairs (Gopalpura), shared area never (Vaishali Nagar)',
    id.canonicalOfUniqueAreaV12178('Gopalpura') === 'RJ - Jaipur - Gopalpura' && id.canonicalOfUniqueAreaV12178('Vaishali Nagar') === '');
  {
    // Master change (Ajmer joins Mamta's group) is picked up at once by the helper index.
    bm.applyViewsV12163(bm.buildViewsV12163(snapRows.map((r) => (r.branch_code === 'RJ_AJMER_VAISHALI_NAGAR' ? Object.assign({}, r, { ownership_group: 'Mamta Owned' }) : r))), 'LIVE');
    const c = id.centreOfV12178('RJ_AJMER_VAISHALI_NAGAR');
    check('A9 helper follows the live master (Ajmer – Vaishali Nagar → Mamta Owned, still FRANCHISE, still Ajmer)', Boolean(c) && c.canonical === AJ && c.ownerGroup === 'MAMTA' && c.ownershipType === 'FRANCHISE' && bm.isMamtaGroupV12177(AJ) && !bm.isMamtaGroupV12177(JP));
  }

  console.log('H. Mamta royalty write-guard key (Ajmer in her group)');
  const MR = require(path.join(SERVER, 'samyak_v12177_mamta_royalty.js'));
  check('H1 exact code / name / city+area of Ajmer → hers; Jaipur (name, code, VAISHALI) → never',
    MR.isMamtaRoyaltyKeyV12177(AJ) && MR.isMamtaRoyaltyKeyV12177('RJ_AJMER_VAISHALI_NAGAR') && MR.isMamtaRoyaltyKeyV12177('Ajmer - Vaishali Nagar') &&
    !MR.isMamtaRoyaltyKeyV12177(JP) && !MR.isMamtaRoyaltyKeyV12177('RJ_JAIPUR_VAISHALI_NAGAR') && !MR.isMamtaRoyaltyKeyV12177('VAISHALI'));
  check('H2 a shared area / bare city is never "hers" ("Vaishali Nagar", "Ajmer"); a one-centre area ("Manu Marg") and "Alwar - Manu Marg" still are',
    !MR.isMamtaRoyaltyKeyV12177('Vaishali Nagar') && !MR.isMamtaRoyaltyKeyV12177('vaishali nagar') && !MR.isMamtaRoyaltyKeyV12177('Ajmer') &&
    MR.isMamtaRoyaltyKeyV12177('Manu Marg') && MR.isMamtaRoyaltyKeyV12177('Alwar - Manu Marg'));
  check('H3 source: no partial-name includes() on mamtaGroupSetLow', !/mamtaGroupSetLow \|\| \[\]\)\)\.some\(\(m\) => m\.includes/.test(read(path.join(SERVER, 'samyak_v12177_mamta_royalty.js'))));

  console.log('B. Privacy scrubber (every /api answer)');
  const lock = require(path.join(SERVER, 'samyak_v12174_privacy_lock_engine.js'));
  const viewerOf = (branches) => ({ isEffectiveCmd: false, isSubAdmin: false, isPreviewingRole: false, role: 'Partner', isPartner: true, canViewAllBranches: false, allowedBranches: branches });
  const recs = () => ({ items: [
    { enrolmentId: 'E-AJ', studentName: 'a', branch: AJ },
    { enrolmentId: 'E-AJC', studentName: 'b', branch_code: 'RJ_AJMER_VAISHALI_NAGAR' },
    { enrolmentId: 'E-JP', studentName: 'c', branch: JP },
    { enrolmentId: 'E-JPC', studentName: 'd', branch: 'RJ_JAIPUR_VAISHALI_NAGAR' },
    { enrolmentId: 'E-VA', studentName: 'e', branch: 'VAISHALI' },
    { enrolmentId: 'E-DCM', studentName: 'f', branch: DCM },
    { enrolmentId: 'E-AREA', studentName: 'g', branch: 'Vaishali Nagar' }
  ] });
  const ids = (sc) => lock.scrubRoleDataV12174(recs(), sc, '/api/x').out.items.map((x) => x.enrolmentId).sort().join(',');
  const scAj = lock.roleScopeForViewerV12174(viewerOf([AJ]));
  const scJp = lock.roleScopeForViewerV12174(viewerOf([JP]));
  const scCode = lock.roleScopeForViewerV12174(viewerOf(['RJ_AJMER_VAISHALI_NAGAR']));
  check('B1 Ajmer viewer: own rows (name + code) only — no Jaipur name / code / VAISHALI, no DCM Ajmer RD, no bare area', ids(scAj) === 'E-AJ,E-AJC', ids(scAj));
  check('B2 Jaipur viewer: own rows incl. legacy VAISHALI — never Ajmer', ids(scJp) === 'E-JP,E-JPC,E-VA', ids(scJp));
  check('B3 viewer whose roster holds only the code still sees own rows', ids(scCode) === 'E-AJ,E-AJC', ids(scCode));
  const lockSrc = read(path.join(SERVER, 'samyak_v12174_privacy_lock_engine.js'));
  check('B4 tail fallback gone (no lastSegV12174 / allowedTails / endsWith)', !/allowedTails|lastSegV12174\(|a\.endsWith\(k\)|k\.endsWith\(a\)/.test(lockSrc));

  console.log('C. Muse cross-branch firewall');
  const muse = require(path.join(SERVER, 'samyak_v12113_muse_diagnose_engine.js'));
  const mv = (b) => ({ role: 'Partner', allowedBranches: b });
  check('C1 Ajmer viewer cannot open a Jaipur Vaishali Nagar / VAISHALI / DCM Ajmer RD enrolment', !muse.isBranchAllowedForViewer(mv([AJ]), JP) && !muse.isBranchAllowedForViewer(mv([AJ]), 'VAISHALI') && !muse.isBranchAllowedForViewer(mv([AJ]), DCM));
  check('C2 Jaipur viewer cannot open an Ajmer enrolment; both open their own (name, code, alias)',
    !muse.isBranchAllowedForViewer(mv([JP]), AJ) && muse.isBranchAllowedForViewer(mv([JP]), 'VAISHALI') && muse.isBranchAllowedForViewer(mv([JP]), JP) &&
    muse.isBranchAllowedForViewer(mv([AJ]), 'RJ_AJMER_VAISHALI_NAGAR') && muse.isBranchAllowedForViewer(mv([AJ]), AJ));
  check('C3 normBranchKey (dropped "jaipur" + substring) removed', !/normBranchKey/.test(read(path.join(SERVER, 'samyak_v12113_muse_diagnose_engine.js'))));

  console.log('D. Student Directory SQL scope');
  const v700 = require(path.join(SERVER, 'samyak_v700_apple_os_engine.js'));
  const dirRun = async (branches) => {
    const qs = [];
    const pool = { query: async (sql, params) => { qs.push({ sql: String(sql), params }); if (/information_schema/i.test(sql)) return { rows: ['enrollment_id', 'student_name', 'branch_code', 'course_name', 'gross_booked_fee', 'total_paid', 'status', 'admission_date'].map((c) => ({ column_name: c })) }; return { rows: [{}] }; } };
    try { await v700.queryStudentsDirectoryV700(pool, { email: 'gate197@example.com', canViewAllBranches: false, allowedBranches: branches, role: 'Partner', isPartner: true }, { cohort: 'ALL_46K' }); } catch (_e) { /* captured SQL is what we check */ }
    return qs.filter((q) => /FROM\s+admissions/i.test(q.sql) && /ANY\(\$1\)/.test(q.sql));
  };
  const dAj = await dirRun([AJ]); const dJp = await dirRun([JP]);
  const flat = (q) => JSON.stringify((q && q.params) || []);
  check('D1 Ajmer viewer: only Ajmer keys bound, no LIKE pattern', dAj.length > 0 && /RJ_AJMER_VAISHALI_NAGAR/.test(flat(dAj[0])) && !/JAIPUR|"VAISHALI"|"vaishali"|%/.test(flat(dAj[0])) && !/LIKE ANY/.test(dAj[0].sql), flat(dAj[0]));
  check('D2 Jaipur viewer: own code, legacy VAISHALI and its alias key bound (own rows still show), never Ajmer', dJp.length > 0 && /"VAISHALI"/.test(flat(dJp[0])) && /RJ_JAIPUR_VAISHALI_NAGAR/.test(flat(dJp[0])) && /"vaishali"/.test(flat(dJp[0])) && !/AJMER/i.test(flat(dJp[0])), flat(dJp[0]));
  check('D3 locPatterns (LIKE ANY %area%) removed from the directory scope', !/locPatterns/.test(read(path.join(SERVER, 'samyak_v700_apple_os_engine.js'))));

  console.log('E / F. Hiring requisitions and HR student list');
  const v710Src = read(path.join(SERVER, 'samyak_v710_spatial_gamified_engine.js'));
  const hireBlock = (v710Src.match(/const branchMatchesLocalV710 = [\s\S]*?\n {2}\};/) || [''])[0];
  check('E1 hiring: no last-segment / two-way substring rule; exact identity via sameBranchV12178', hireBlock && !/bTail|aTail|\.includes\(/.test(hireBlock) && /sameBranchV12178/.test(hireBlock), hireBlock.slice(0, 120));
  const v660Src = read(path.join(SERVER, 'samyak_v660_hr_payroll_suite.js'));
  check('F1 HR list: no ILIKE %<last segment>% and no two-way substring in checkBr / branch filter', !/brFilter\.split\(' - '\)\.pop\(\)/.test(v660Src) && /branchInScopeV12178\(br, allowedBranches/.test(v660Src) && /branchKeysV12178\(brFilter\)/.test(v660Src) && !/n\.includes\(a\) \|\| a\.includes\(n\)/.test(v660Src));

  console.log('G. Partner 360 + royalty gross (money)');
  const cmdEmail = bm.cmdEmailV12163();
  const BR = [
    { branch_code: 'RJ_AJMER_VAISHALI_NAGAR', branch_name: AJ, city: 'Ajmer', state: 'RJ', status: 'Active' },
    { branch_code: 'RJ_JAIPUR_VAISHALI_NAGAR', branch_name: JP, city: 'Jaipur', state: 'RJ', status: 'Active' },
    { branch_code: 'VAISHALI', branch_name: 'Vaishali', city: 'Jaipur', state: 'RJ', status: 'Active' },
    { branch_code: 'RJ_JAIPUR_DCM_AJMER_RD', branch_name: DCM, city: 'Jaipur', state: 'RJ', status: 'Active' }
  ];
  const RC = [
    { branch_label: AJ, amount: 10000 }, { branch_label: 'RJ_AJMER_VAISHALI_NAGAR', amount: 500 },
    { branch_label: JP, amount: 50000 }, { branch_label: 'VAISHALI', amount: 3000 }, { branch_label: DCM, amount: 70000 }, { branch_label: 'Vaishali Nagar', amount: 900 }
  ];
  const sqlSeen = [];
  const alnum = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const p360 = { query: async (sql, params) => {
    const s = String(sql); sqlSeen.push({ s, params });
    if (/^\s*(INSERT|UPDATE|DELETE)/i.test(s)) return { rows: [] };
    if (/FROM branches/.test(s) && /ANY\(\$2::text\[\]\)/.test(s)) {
      const keys = params[1] || [];
      const hit = BR.filter((b) => keys.includes(b.branch_code.toLowerCase()) || keys.includes(b.branch_name.toLowerCase()))
        .sort((a, b) => (a.branch_code.toLowerCase() === params[0] ? 0 : a.branch_name.toLowerCase() === params[0] ? 1 : 2) - (b.branch_code.toLowerCase() === params[0] ? 0 : b.branch_name.toLowerCase() === params[0] ? 1 : 2));
      return { rows: hit.slice(0, 1) };
    }
    if (/FROM fee_receipts/.test(s) && /gross_rs/.test(s)) {
      const keys = params[0] || []; const norms = params[1] || [];
      const rows = RC.filter((r) => keys.includes(String(r.branch_label).trim().toLowerCase()) || norms.includes(alnum(r.branch_label)));
      return { rows: [{ gross_rs: rows.reduce((t, r) => t + r.amount, 0), due_coll_rs: 0 }] };
    }
    return { rows: [{}] };
  } };
  const handlers = {};
  const fakeApp = { get: (p, ...h) => { handlers['GET ' + p] = h[h.length - 1]; }, post: (p, ...h) => { handlers['POST ' + p] = h[h.length - 1]; }, use() {}, put() {}, patch() {}, delete() {} };
  require(path.join(SERVER, 'samyak_v12130_partner360_meetings_royalty_engine.js')).mountSamyakV12130Partner360MeetingsRoyaltyEngine(fakeApp, { getPool: () => p360 });
  const call = (key, branchKey, query = {}, body = {}) => new Promise((resolve) => {
    const res = { code: 200, setHeader() {}, status(c) { res.code = c; return res; }, json(b) { resolve({ code: res.code, body: b }); return res; } };
    Promise.resolve(handlers[key]({ params: { branchKey }, query: Object.assign({ monthYm: '2026-11' }, query), body, headers: { 'x-samyak-user': cmdEmail } }, res)).catch((e) => resolve({ code: 599, body: { error: e.message } }));
  });
  const rAj = await call('GET /api/v12130/partners/:branchKey/royalty', 'RJ_AJMER_VAISHALI_NAGAR');
  const rJp = await call('GET /api/v12130/partners/:branchKey/royalty', 'VAISHALI');
  const rArea = await call('GET /api/v12130/partners/:branchKey/royalty', 'vaishali nagar');
  const rCity = await call('GET /api/v12130/partners/:branchKey/royalty', 'Ajmer');
  const gross = (r) => r && r.body && r.body.royalty ? Number(r.body.royalty.grossRevenueRs) : NaN;
  check('G1 royalty gross for Ajmer – Vaishali Nagar = only its own receipts (₹10,500) — no Jaipur Vaishali Nagar, no VAISHALI, no DCM Ajmer RD, no bare area', rAj.code === 200 && gross(rAj) === 10500, JSON.stringify(rAj.body).slice(0, 160));
  check('G2 Jaipur via the legacy alias VAISHALI: its own receipts (name + legacy code = ₹53,000), never Ajmer\'s', rJp.code === 200 && gross(rJp) === 53000, JSON.stringify(rJp.body).slice(0, 160));
  check('G3 area-only or city-only key → 404 (never a near match)', rArea.code === 404 && rCity.code === 404 && rArea.body.code === 'PARTNER_BRANCH_NOT_FOUND_V12178');
  const mpArea = await call('POST /api/v12130/partners/:branchKey/royalty/mark-paid', 'vaishali nagar', {}, { billingYm: '2026-11' });
  check('G4 mark-paid on an area-only key → 404, nothing written', mpArea.code === 404 && !sqlSeen.some((q) => /^\s*INSERT INTO partner_royalty_ledger_v12130/.test(q.s)));
  const r360 = await call('GET /api/v12130/partners/:branchKey/360', AJ);
  check('G5 Partner 360 for Ajmer answers (200) and every branch-scoped read is exact (no LIKE pattern bound)', r360.code === 200 && sqlSeen.every((q) => !/LIKE \$\d/.test(q.s) || !/branch/i.test(q.s)) && sqlSeen.every((q) => !(q.params || []).some((p) => typeof p === 'string' && /^%.*%$/.test(p))));
  const v130Src = read(path.join(SERVER, 'samyak_v12130_partner360_meetings_royalty_engine.js'));
  check('G6 source: no city / partial LIKE left (likePat, cityLow, LIKE $3, %key%)', !/likePat|cityLow|LIKE \$3|`%\$\{keyLow\}%`/.test(v130Src));

  console.log('I. Sheet-echo expense twin');
  const tw = require(path.join(SERVER, 'samyak_v12143_ticket_sweep_helpers.js'));
  check('I1 short "Vaishali Nagar" never pairs with either city; "Gopalpura" still pairs; DCM Ajmer RD ≠ Ajmer',
    !tw.sameBranchV12143('Vaishali Nagar', AJ) && !tw.sameBranchV12143('Vaishali Nagar', JP) && tw.sameBranchV12143('Gopalpura', 'RJ - Jaipur - Gopalpura') &&
    !tw.sameBranchV12143('Ajmer', DCM) && tw.sameBranchV12143('DCM Ajmer RD', DCM) && tw.sameBranchV12143('VAISHALI', JP) && !tw.sameBranchV12143('VAISHALI', AJ) && !tw.sameBranchV12143(AJ, JP));
  const forms = [{ formId: 'EXP-967399-111', branch: AJ, amountRs: 580, submittedDate: '2026-12-10', formType: 'CENTER_EXPENSE', settlementStatus: 'UNSETTLED' }];
  check('I2 an echo labelled "Vaishali Nagar" is not absorbed by the Ajmer portal row; a full-name echo is',
    !tw.findPortalTwinForEchoExpenseV12143(forms, { formId: 'EXP-901', branch: 'Vaishali Nagar', amountRs: 580, submittedDate: '2026-12-10' }) &&
    Boolean(tw.findPortalTwinForEchoExpenseV12143(forms, { formId: 'EXP-902', branch: AJ, amountRs: 580, submittedDate: '2026-12-10' })));

  console.log('J. Closed-transfer guard');
  check('J1 Jaipur Vaishali Nagar (name, code, VAISHALI) is never a closed-transfer centre', [JP, 'RJ_JAIPUR_VAISHALI_NAGAR', 'VAISHALI'].every((b) => v700.isClosedXferBranchV835(b) === false));
  check('J2 Ajmer – Vaishali Nagar follows its own Branch Master status (ACTIVE → not closed, by name or code)', v700.isClosedXferBranchV835(AJ) === false && v700.isClosedXferBranchV835('RJ_AJMER_VAISHALI_NAGAR') === false);
  bm.applyViewsV12163(bm.buildViewsV12163(snapRows.map((r) => (r.branch_code === 'RJ_AJMER_VAISHALI_NAGAR' ? Object.assign({}, r, { status: 'CLOSED' }) : r))), 'LIVE');
  check('J3 if CMD closes Ajmer, the Jaipur guard no longer hides it (Ajmer → closed transfer; Jaipur still open)', v700.isClosedXferBranchV835(AJ) === true && v700.isClosedXferBranchV835(JP) === false);
  restoreMaster();

  console.log('K. Voice AI');
  const voice = require(path.join(SERVER, 'voice_ai_engine_v510.js'));
  const vb = (u) => voice.resolveActiveBranchFromConversationV750({ utterance: u }).branchCanon;
  check('K1 "Vaishali Nagar, Ajmer" → Ajmer – Vaishali Nagar (CMD 19-Dec 09:11: Jaipur unless Ajmer is mentioned), also when Ajmer is only in the lead city / history',
    vb('mujhe vaishali nagar ajmer me course chahiye') === AJ && vb('वैशाली नगर अजमेर') === AJ &&
    voice.resolveActiveBranchFromConversationV750({ branchHint: 'Vaishali Nagar', city: 'Ajmer' }).branchCanon === AJ &&
    voice.resolveActiveBranchFromConversationV750({ branchHint: 'Vaishali Nagar', history: [{ text: 'main ajmer se hoon' }] }).branchCanon === AJ &&
    voice.resolveActiveBranchFromConversationV750({ branchHint: 'Vaishali Nagar' }).branchCanon === JP);
  check('K2 Jaipur unchanged: "vaishali nagar" / "vaishali nagar jaipur" / "ajmer road vaishali" → Jaipur; "DCM Ajmer road" → Jaipur DCM', vb('vaishali nagar') === JP && vb('vaishali nagar jaipur') === JP && vb('ajmer road vaishali') === JP && vb('DCM ajmer road wala center') === DCM);
  check('K3 Jaipur sister-branch cluster is not used for Ajmer – Vaishali Nagar', voice.getNearbySisterBranchesV750(AJ).join() === AJ && voice.getNearbySisterBranchesV750(JP).includes('RJ - Jaipur - Sirsi Road'));

  console.log('L. LeadOS routing + Meritto list');
  const lo = require(path.join(SERVER, 'leados_meritto_v530.js'));
  const rl = (h) => lo.routeLeadBranchV530({ branchHint: h });
  check('L1 exact identity: Ajmer name / code → Ajmer; VAISHALI → Jaipur; Jaipur full name → Jaipur', rl(AJ) === AJ && rl('RJ_AJMER_VAISHALI_NAGAR') === AJ && rl('VAISHALI') === JP && rl(JP) === JP);
  const rlc = (h, c) => lo.routeLeadBranchV530({ branchHint: h, cityOrPin: c });
  check('L2 "Vaishali" / "Vaishali Nagar" alone → Jaipur Vaishali Nagar (CMD 19-Dec 09:11)', rl('Vaishali Nagar') === JP && rl('Vaishali') === JP && rl('vaishali nagar') === JP && rlc('Vaishali Nagar', 'ajmer road') === JP);
  check('L3 Ajmer mentioned → Ajmer: "Vaishali Nagar Ajmer"; lead city Ajmer + area Vaishali Nagar; VAISHALI + lead city Ajmer',
    rl('Vaishali Nagar Ajmer') === AJ && rlc('Vaishali Nagar', 'Ajmer') === AJ && rlc('VAISHALI', 'Ajmer') === AJ && rl('वैशाली नगर अजमेर') === AJ);
  check('L4 an area only one centre has → that centre ("Gopalpura" → Jaipur Gopalpura, "Manu Marg" → Alwar)', id.canonicalOfUniqueAreaV12178('Gopalpura') === 'RJ - Jaipur - Gopalpura' && rl('Gopalpura') === 'RJ - Jaipur - Gopalpura' && rl('Manu Marg') === 'RJ - Alwar - Manu Marg');
  check('L5 an area several cities share with no city → Corporate Office ("Krishna Nagar": Bharatpur + Lucknow); bare city / unknown / empty → Corporate Office',
    id.isAmbiguousLabelV12178('Krishna Nagar') && /Corporate Office/.test(rl('Krishna Nagar')) && ['Ajmer', 'nowhere', ''].every((h) => /Corporate Office/.test(rl(h))));
  check('L6 city + area → exact centre ("Krishna Nagar" + lead city Bharatpur; "Gopalpura" + Jaipur; "Jaipur - DCM Ajmer RD")',
    rlc('Krishna Nagar', 'Bharatpur') === 'RJ - Bharatpur - Krishna Nagar' && rlc('Krishna Nagar', 'Lucknow') === 'UP - Lucknow - Krishna Nagar' && rlc('Gopalpura', 'Jaipur') === 'RJ - Jaipur - Gopalpura' && rl('Jaipur - DCM Ajmer RD') === DCM);
  check('L7 Meritto list filters branch_canon by exact keys (no LIKE %x%)', !/LOWER\(branch_canon\) LIKE/.test(read(path.join(SERVER, 'leados_meritto_v530.js'))));

  console.log('M. branchMatchesAllowedV733');
  const m733 = v700.branchMatchesAllowedV733;
  check('M1 Ajmer viewer never matches Jaipur rows (VAISHALI, Jaipur VN, DCM Ajmer RD) nor a city-unknown area row', !m733('VAISHALI', [AJ]) && !m733(JP, [AJ]) && !m733(DCM, [AJ]) && !m733('Vaishali Nagar', [AJ]) && !m733(DCM, ['Ajmer']));
  check('M2 own rows still match (name, code; Jaipur incl. VAISHALI)', m733(AJ, [AJ]) && m733('RJ_AJMER_VAISHALI_NAGAR', [AJ]) && m733('VAISHALI', [JP]) && m733('RJ_JAIPUR_VAISHALI_NAGAR', [JP]) && m733('RJ - Jaipur - Gopalpura', ['RJ - Jaipur - Gopalpura']));

  console.log('N. Legacy substring scopes → scopeMatchV12178');
  const legacyFiles = ['samyak_royalty_hold_v12173r.js', 'samyak_v1020_zero_static_dynamic_truth_engine.js', 'samyak_v1110_samyak_brain_mv_engine.js', 'samyak_v1180_alumni_placements_career_buddy_engine.js',
    'samyak_v1190_brand_owned_student_voc_engine.js', 'samyak_v1200_joyful_os_branch_audit_engine.js', 'samyak_v12155_desks_engine.js', 'samyak_v51_native_platform.js', 'samyak_v640_auto_approver.js',
    'samyak_v660_hr_payroll_suite.js', 'samyak_v770_automations_variables_recon_and_approvals_engine.js', 'samyak_v780_restored_franchise_hr_faculty_lms_engine.js', 'student_360_ocr_ecosystem_v610.js',
    'samyak_v1218_canonical_ssot_sync_engine.js', 'unified_master_v44.js'];
  const bare = legacyFiles.filter((f) => /(\w+)\.includes\((\w+)\) \|\| \2\.includes\(\1\)\)?(?!\))/.test(read(path.join(SERVER, f)).split('\n').filter((l) => !/scopeMatchV12178/.test(l) && /allowed|branchKeys|ledger|bc\b/.test(l)).join('\n')));
  check('N1 every listed legacy two-way substring branch scope goes through scopeMatchV12178', legacyFiles.every((f) => /scopeMatchV12178/.test(read(path.join(SERVER, f)))) && bare.length === 0, bare.join(', '));
  const desks = require(path.join(SERVER, 'samyak_v12155_desks_engine.js'));
  if (typeof desks.branchAllowedV12155 === 'function') {
    const compact = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    check('N2 desks scope (functional): Ajmer desk never sees VAISHALI; Jaipur desk does', !desks.branchAllowedV12155({ branchKeys: [compact(AJ)] }, 'VAISHALI') && desks.branchAllowedV12155({ branchKeys: [compact(JP)] }, 'VAISHALI') && desks.branchAllowedV12155({ branchKeys: [compact(AJ)] }, AJ));
  } else {
    check('N2 desks scope uses scopeMatchV12178', /scopeMatchV12178\(k, b/.test(read(path.join(SERVER, 'samyak_v12155_desks_engine.js'))));
  }
  const rh = require(path.join(SERVER, 'samyak_royalty_hold_v12173r.js'));
  if (typeof rh.ledgerForBranchV12173R === 'function') {
    const nb = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const ledger = [{ names: [nb(AJ), nb('RJ_AJMER_VAISHALI_NAGAR')], code: 'AJ' }];
    check('N3 royalty hold: a Jaipur VAISHALI certificate is never matched to Ajmer\'s royalty ledger; Ajmer\'s own is', rh.ledgerForBranchV12173R(ledger, 'VAISHALI', nb) === null && Boolean(rh.ledgerForBranchV12173R(ledger, AJ, nb)));
  }

  console.log('O. Invariants');
  const BASE = (() => { try { return execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { return 'HEAD'; } })();
  let added = '';
  try { added = execFileSync('git', ['diff', BASE, '--', 'portal/server'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++') && /v12178|V12178|v12\.1\.78/.test(l)).join('\n'); } catch (_e) { added = ''; }
  check('O1 no DB write / DDL added by this release', !/\b(INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|ALTER\s+TABLE|CREATE\s+TABLE|DROP\s+)/i.test(added));
  let names = '';
  try { names = execFileSync('git', ['diff', '--name-only', 'HEAD', '--'], { cwd: REPO, encoding: 'utf8' }) + execFileSync('git', ['diff', '--name-only', '--cached', '--'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { names = ''; }
  check('O2 GAS @352 frozen; digital fee receipt pause untouched', !/^gas\//m.test(names) && !/^portal\/gas\//m.test(names) && !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(added));
  const bible = read(path.join(REPO, 'docs', 'SAMYAK_PORTAL_BIBLE.md'));
  const reg = read(path.join(REPO, 'docs', 'VALIDATIONS_AND_RULES_REGISTRY.md'));
  check('O3 Bible §2.52 + Registry §57 document v12.1.78 (IN BUILD, not live)', /2\.52[^\n]*v12\.1\.78[^\n]*IN BUILD/.test(bible) && /## 57\.[^\n]*v12\.1\.78/.test(reg));

  restoreMaster();
  console.log(`\nGate 197: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 197 crashed:', e && e.stack); process.exit(1); });
