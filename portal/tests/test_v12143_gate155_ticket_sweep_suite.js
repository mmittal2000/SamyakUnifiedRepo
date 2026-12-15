'use strict';
/**
 * GATE 155 — v12.1.43 Ticket Sweep (offline, no network, no DB):
 *  155.1 TKT-1043 custodian isolation: CMD / HO Admin / Accounts see every custodian; a custodian sees only own card;
 *        Audit & everyone else see none (server: v790 + v760 + v1047).
 *  155.2 TKT-1033/1044/1046/1047 expense Sheet-echo twin guard (v913 bridge + v1046 ingest).
 *  155.3 TKT-1037 DCA / ADCA / Basic Computers / MS Office / Figma leave the Govt tab; RS-CIT stays Govt.
 *  155.4 Students dropdowns (Calling / Counselling / Added By) branch-scoped; CMD / HO Admin keep all.
 *  155.5 Rakesh HR: all 33 Brand-Owned hubs visible, Partner / Arpita & Mamta JV rejected; shift assign persisted +
 *        HO Admin allowed + 403 on non-Brand-Owned targets.
 *  155.6 TKT-1039/1049 desk 46K search fallback (branch-scoped); TKT-1035 HQ-only ranks; UI fixes
 *        (1045 single expense form, 1032 Payment Mode Correction, 1034 IVR Team role, 1028 Transfer Type);
 *        guardrails (digital receipt still paused).
 */
process.env.DISABLE_EXTERNAL_GAS_SYNC = '1';
const fs = require('fs');
const path = require('path');
const SRV = path.join(__dirname, '..', 'server');
const CDN = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
let fails = 0;
let passes = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

(async () => {
  const h = require(path.join(SRV, 'samyak_v12143_ticket_sweep_helpers.js'));

  // 155.1 custodian isolation
  const custs = [{ custodian: 'Shankar' }, { custodian: 'Anand' }, { custodian: 'Zahid' }, { custodian: 'Rakesh' }];
  ok(h.scopeCustodiansV12143(custs, { isEffectiveCmd: true }).length === 4, '155.1 CMD sees all custodians');
  ok(h.scopeCustodiansV12143(custs, { isSubAdmin: true }).length === 4, '155.1 HO Admin sees all custodians');
  ok(h.scopeCustodiansV12143(custs, { isAccounts: true }).length === 4, '155.1 Accounts (incl. Shankar) sees all custodians');
  const own = h.scopeCustodiansV12143(custs, { hisabCustodian: 'anand' });
  ok(own.length === 1 && own[0].custodian === 'Anand', '155.1 a custodian sees only own card');
  ok(h.scopeCustodiansV12143(custs, { isAudit: true }).length === 0, '155.1 Audit no longer sees every custodian');
  ok(h.scopeCustodiansV12143(custs, { role: 'Counselor' }).length === 0, '155.1 regular staff see no custodian balances');
  const v790 = read(path.join(SRV, 'samyak_v790_branch_cash_forms_and_accounts_resolution_engine.js'));
  const v760 = read(path.join(SRV, 'samyak_v760_rbac_isolation_certs_and_sync_engine.js'));
  const v1047 = read(path.join(SRV, 'samyak_v1047_locked_hisab_form_rbac_ux_engine.js'));
  ok(v790.includes('scopeCustodiansV12143(custodiansRaw, viewer)') && v760.includes('scopeCustodiansV12143(custodiansRaw, viewer)'), '155.1 v790 + v760 workspaces use the shared custodian scope');
  ok(/canViewAllCustodians = Boolean\(viewer\.isCmd \|\| viewer\.isShankar \|\| viewer\.isAccounts \|\| viewer\.isSubAdmin\)/.test(v1047), '155.1 v1047 30-day ledger: Audit removed from all-custodian view');

  // 155.2 echo twin guard
  const forms = [
    { formId: 'EXP-967323-298', branch: 'RJ - Jaipur - Gopalpura', amountRs: 465, submittedDate: '2026-12-15', formType: 'CENTER_EXPENSE', settlementStatus: 'UNSETTLED' },
    { formId: 'EXP-950948-994', branch: 'RJ - Jaipur - Gopalpura', amountRs: 300, submittedDate: '2026-12-15', formType: 'CENTER_EXPENSE', settlementStatus: 'UNSETTLED' },
    { formId: 'EXP-205130-801', branch: 'RJ - Jaipur - Vaishali Nagar', amountRs: 580, submittedDate: '2026-12-10', formType: 'CENTER_EXPENSE', settlementStatus: 'VOID_DUPLICATE_V12143' },
    { formId: 'EXP-348', branch: 'DL - Delhi - KalkaJi', amountRs: 2000, submittedDate: '2026-12-08', formType: 'EXPENSE', settlementStatus: 'ACCOUNTED' }
  ];
  const t472 = h.findPortalTwinForEchoExpenseV12143(forms, { formId: 'EXP-472', branch: 'Gopalpura', amountRs: 465, submittedDate: '2026-12-15' });
  ok(t472 && t472.formId === 'EXP-967323-298', '155.2 EXP-472 echo -> portal twin EXP-967323-298');
  ok(!h.findPortalTwinForEchoExpenseV12143(forms, { formId: 'EXP-474', branch: 'RJ - Jaipur - Gopalpura', amountRs: 466, submittedDate: '2026-12-15' }), '155.2 different amount is not a twin');
  ok(!h.findPortalTwinForEchoExpenseV12143(forms, { formId: 'EXP-475', branch: 'RJ - Jaipur - Sanganer', amountRs: 465, submittedDate: '2026-12-15' }), '155.2 different branch is not a twin');
  ok(!h.sameBranchV12143('RJ - Ajmer - Vaishali Nagar', 'RJ - Jaipur - Vaishali Nagar') && h.sameBranchV12143('Gopalpura', 'RJ - Jaipur - Gopalpura'), '155.2 short Sheet branch names match; same locality in another city never does');
  ok(!h.findPortalTwinForEchoExpenseV12143(forms, { formId: 'EXP-476', branch: 'RJ - Jaipur - Gopalpura', amountRs: 465, submittedDate: '2026-12-12' }), '155.2 >1 day apart is not a twin');
  ok(!h.findPortalTwinForEchoExpenseV12143(forms, { formId: 'EXP-5115', branch: 'RJ - Jaipur - Vaishali Nagar', amountRs: 580, submittedDate: '2026-12-10' }), '155.2 voided portal rows never absorb an echo');
  const sh = h.findPortalTwinForEchoExpenseV12143(forms, { formId: 'SH1046-EXP-348', branch: 'DL - Delhi - KalkaJi', amountRs: 2000, submittedDate: '2026-12-03' });
  ok(sh && sh.formId === 'EXP-348', '155.2 SH1046-EXP-348 is the mirror of EXP-348');
  ok(!h.findPortalTwinForEchoExpenseV12143(forms, { formId: 'EXP-111111-222', branch: 'RJ - Jaipur - Gopalpura', amountRs: 465, submittedDate: '2026-12-15' }), '155.2 a portal-native ID is never treated as an echo');
  const echo2 = forms.map(f => f.formId === 'EXP-967323-298' ? Object.assign({}, f, { echoOfV12143: 'EXP-472' }) : f);
  ok(!h.findPortalTwinForEchoExpenseV12143(echo2, { formId: 'EXP-490', branch: 'RJ - Jaipur - Gopalpura', amountRs: 465, submittedDate: '2026-12-15' }), '155.2 one portal row absorbs only one echo');
  const v913 = read(path.join(SRV, 'samyak_v913_fee_and_submitted_forms_parity_engine.js'));
  const v1046 = read(path.join(SRV, 'samyak_v1046_hisab_100pct_sheet_portal_sync_and_voice_engine.js'));
  ok(v913.includes('findPortalTwinForEchoExpenseV12143(fmap.values()') && v913.includes('SAMYAK_V12143_EXP_ECHO_GUARD'), '155.2 v913 bridge wires the echo guard (env kill-switch)');
  ok(v1046.includes('findPortalTwinForEchoExpensePgV12143('), '155.2 v1046 Sheet ingest wires the echo guard');

  // 155.3 Govt tab
  const v700 = require(path.join(SRV, 'samyak_v700_apple_os_engine.js'));
  const cat = v700.buildColorCodedFeesCatalogV700(new Map(), null);
  const items = cat.courses || cat.items || [];
  const g = (code) => (items.find(x => x.code === code) || {}).fieldGroup;
  ok(g('SMYK-058') && g('SMYK-058') !== 'Govt / RS-CIT', `155.3 DCA (SMYK-058) leaves Govt tab -> ${g('SMYK-058')}`);
  ok(['ADCA', 'SMYK-026', 'SMYK-030', 'SMYK-052'].every(c => g(c) && g(c) !== 'Govt / RS-CIT'), '155.3 ADCA / Basic Computers / MS Office / Figma leave Govt tab');
  ok(g('SMYK-235') === 'Govt / RS-CIT', '155.3 RS-CIT (SMYK-235) stays Govt');

  // 155.4 staff dropdowns
  const names = ['JP - Tulika', 'JP - Anand', 'JP - Rakhi Sharma', 'KCM - Meenakshi Kumawat', 'KCM - Prem Vishnoi', 'DL - Varsha', 'Aarti Yadav'];
  const acc = [
    { staffName: 'JP - Tulika', allowedBranches: ['RJ - Jaipur - Vaishali Nagar'] },
    { staffName: 'JP - Anand', allowedBranches: ['RJ - Jaipur - Malviya Nagar'] },
    { staffName: 'JP - Rakhi Sharma', allowedBranches: ['Head Office'] },
    { staffName: 'DL - Varsha', allowedBranches: ['DL - Delhi - KalkaJi'] }
  ];
  const city = require(path.join(SRV, 'city_name_mandate_v772.js'));
  ok(h.scopeStaffOptionsByBranchV12143(names, { isEffectiveCmd: true }, acc, city.inferCityPrefixV772).length === names.length, '155.4 CMD keeps all staff');
  ok(h.scopeStaffOptionsByBranchV12143(names, { isSubAdmin: true }, acc, city.inferCityPrefixV772).length === names.length, '155.4 HO Admin keeps all staff');
  const vn = h.scopeStaffOptionsByBranchV12143(names, { allowedBranches: ['RJ - Jaipur - Vaishali Nagar'] }, acc, city.inferCityPrefixV772);
  ok(vn.includes('JP - Tulika') && vn.includes('JP - Rakhi Sharma') && !vn.includes('JP - Anand') && !vn.includes('DL - Varsha') && !vn.includes('KCM - Prem Vishnoi'), '155.4 Vaishali Nagar: own staff + HQ callers only');
  const kcm = h.scopeStaffOptionsByBranchV12143(names, { allowedBranches: ['RJ - KuchamanCity - Mirdha Nagar'], displayName: 'KCM - Meenakshi Kumawat' }, acc, city.inferCityPrefixV772);
  ok(kcm.includes('KCM - Prem Vishnoi') && kcm.includes('KCM - Meenakshi Kumawat') && !kcm.includes('JP - Tulika') && !kcm.includes('Aarti Yadav'), '155.4 Kuchaman partner: only KCM staff (+HQ callers)');
  const v735 = read(path.join(SRV, 'samyak_v735_forms_certs_phones_engine.js'));
  ok(v735.includes('scopeStaffOptionsByBranchV12143(full12143, viewer, rows12143') && v735.includes('SAMYAK_V12143_STAFF_DROPDOWN_SCOPE'), '155.4 forms catalog serves the scoped dropdown (env kill-switch)');

  // 155.5 Rakesh HR
  const truth = require(path.join(SRV, 'samyak_v1212_brand_owned_truth_helper.js'));
  const hubs = Array.from(truth.CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212).map(b => (typeof b === 'string' ? b : b.branch));
  const v760m = require(path.join(SRV, 'samyak_v760_rbac_isolation_certs_and_sync_engine.js'));
  ok(hubs.length === 33 && hubs.every(b => v760m.isPureBrandOwnedOrHqStaffScopeV998(b, 'Counselor') && v700.isBrandOwnedBranchV871(b)), '155.5 Rakesh sees staff of all 33 Brand-Owned hubs');
  ok(['HR - Gurugram - Sector-14', 'DL - Delhi - Dwarka', 'RJ - Ajmer - Vaishali Nagar', 'MP - Indore - Vijay Nagar', 'RJ - KuchamanCity - Mirdha Nagar'].every(b => !v760m.isPureBrandOwnedOrHqStaffScopeV998(b, 'Counselor') && !v700.isBrandOwnedBranchV871(b)), '155.5 Partner / Arpita & Mamta JV rejected for Rakesh');
  const v12127 = read(path.join(SRV, 'samyak_v12127_pulse_hrms_rbac_royalty_hardening_engine.js'));
  ok(v12127.includes("HR_SHIFT_TARGET_NOT_BRAND_OWNED") && v12127.includes('isShiftTargetAllowedForViewerV12143(viewer, targetEmPre12143)'), '155.5 shift assign 403 on non-Brand-Owned targets');
  ok(v12127.includes('persistShiftAssignmentV12143(targetEm, shiftObj)') && v12127.includes("shift_assignments_v12143") && v12127.includes('hydrateShiftAssignmentsV12143(false)'), '155.5 shift assignments persisted to PG pulse_kv + hydrated');
  ok(v12127.includes('!viewer.isRakesh && !viewer.isCmd && !viewer.isAdmin'), '155.5 HO Admin may assign shifts');

  // 155.6 desk fallback, ranks, UI, guardrails
  const idx = new Map([
    ['2604-21396', { enrolmentId: '2604-21396', studentName: 'Sharmila', branch: 'RJ - Jaipur - Vaishali Nagar', course: 'Samyak', totalFeeRs: 17500, paidFeeRs: 17500, mobile: '9000006432' }],
    ['2603-21637', { enrolmentId: '2603-21637', studentName: 'Nandita Sharma', branch: 'RJ - Jaipur - Vaishali Nagar', course: 'Samyak', totalFeeRs: 40000, paidFeeRs: 40000, mobile: '9000007318' }]
  ]);
  const bm = v700.branchMatchesAllowedV733;
  const vnV = { canViewAllBranches: false, allowedBranches: ['RJ - Jaipur - Vaishali Nagar'] };
  ok(h.search46kFallbackForDeskV12143(idx, new Set(), '2604-21396', vnV, bm, 25).length === 1, '155.6 TKT-1039 Sharmila 2604-21396 found on Audit Desk');
  ok(h.search46kFallbackForDeskV12143(idx, new Set(), 'nandita', vnV, bm, 25).length === 1, '155.6 TKT-1049 Nandita Sharma found on Audit Desk');
  ok(h.search46kFallbackForDeskV12143(idx, new Set(), '2604-21396', { canViewAllBranches: false, allowedBranches: ['RJ - Kota - Station Road'] }, bm, 25).length === 0, '155.6 desk fallback keeps the branch firewall');
  ok(h.search46kFallbackForDeskV12143(idx, new Set(['2604-21396']), '2604-21396', vnV, bm, 25).length === 0, '155.6 no duplicate when the seed pool already has the student');
  const v800 = read(path.join(SRV, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'));
  ok(v800.includes('search46kFallbackForDeskV12143(') && v800.includes('SAMYAK_V12143_DESK_46K_FALLBACK'), '155.6 v800 student-desks wires the 46K fallback (env kill-switch)');
  ok(h.isHqOnlyScopeV12143(['Head Office']) && !h.isHqOnlyScopeV12143(['RJ - Jaipur - Vaishali Nagar']) && !h.isHqOnlyScopeV12143([]), '155.6 TKT-1035 HQ-only scope detection');
  ok(read(path.join(SRV, 'samyak_v1020_zero_static_dynamic_truth_engine.js')).includes('!hqOnlyRk12143 && !viewerRk.canViewAllBranches'), '155.6 TKT-1035 ranks no longer empty for IVR / HO staff');
  const cli = read(path.join(CDN, 'samyak-v700-apple-os.js'));
  ok(cli.includes("(activeDef.id === 'CASH_SETTLEMENT' || activeDef.id === 'CENTER_EXPENSE') ?") && cli.includes("querySelectorAll('.smyk751-form-submit-footer')"), '155.6 TKT-1045 Center Expense renders one form');
  ok(cli.includes("'Payment Mode Correction (Cash / UPI / Bank / Card)'") && v735.includes("'Payment Mode Correction (Cash / UPI / Bank / Card)'") && cli.includes('value="Payment Mode Correction"'), '155.6 TKT-1032 Payment Mode Correction category');
  const c12132 = read(path.join(CDN, 'samyak-v12132-cash-ssot-and-3forms.js'));
  ok(c12132.includes('<option value="IVR Team">IVR Team</option>') && c12132.includes('roleSelV12143'), '155.6 TKT-1034 IVR Team role in Staff Access Editor');
  ok(cli.includes("{ key: 'transferType', label: 'Transfer Type', type: 'select'") && cli.includes("key: 'targetCourseOrBatch'"), '155.6 TKT-1028 Transfer Type + Batch / Course target');
  const ssr = read(path.join(SRV, 'mumbai_v34_hybrid_engine.js'));
  ok(ssr.includes('samyak-v12132-cash-ssot-and-3forms.js?v=12143') && ssr.includes('samyak-v700-apple-os.js?v=12143'), '155.6 cache-bust ?v=12143 on changed client bundles');
  const rcpt = read(path.join(SRV, 'samyak_v12132_admin_peaceful_receipt_engine.js'));
  ok(rcpt.includes('disabledByCmd'), '155.6 guardrail: digital fee receipt still paused (disabledByCmd)');

  console.log(`\n=== [Gate 155] ${passes} PASSED, ${fails} FAILED ===`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('[Gate 155] crashed:', e); process.exit(1); });
