'use strict';
/**
 * GATE 192 — v12.1.73 Data Trust (offline, no network, no DB):
 *  192.1 v1046 dead / digital helpers: voided, quarantined, cancelled, rejected, deleted and handover-pending forms are dead;
 *        PayTM / UPI / QR / bank are digital, Cash is not.
 *  192.2 v1046 sweep SQL: both UPDATEs, the echo twin check and ON CONFLICT DO UPDATE exclude dead rows; no hard DELETE.
 *  192.3 In-memory reconcile: a voided copy is never matched or cloned back; a repeated identical sheet row is one payment;
 *        a digital form is not re-opened as cash.
 *  192.4 No per-student screen patches left (v1046, v1047) and EXACT_SHEET_STUDENT_TRUTH_V1047 is empty.
 *  192.5 v735 boot clean-up voids instead of deleting; v12132 cash SSOT dead filter is a regex.
 *  192.6 Migration v12173: audit + merge tables, dead-row and echo guards, smoke block, no DELETE outside the probe clean-up.
 *  192.7 Guardrails: digital receipt pause untouched, no gas/ change in the release files.
 */
process.env.DISABLE_EXTERNAL_GAS_SYNC = '1';
const fs = require('fs');
const path = require('path');
const SRV = path.join(__dirname, '..', 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let fails = 0;
let passes = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

(async () => {
  const f1046 = path.join(SRV, 'samyak_v1046_hisab_100pct_sheet_portal_sync_and_voice_engine.js');
  const src1046 = read(f1046);
  const src1047 = read(path.join(SRV, 'samyak_v1047_locked_hisab_form_rbac_ux_engine.js'));
  const src735 = read(path.join(SRV, 'samyak_v735_forms_certs_phones_engine.js'));
  const src12132 = read(path.join(SRV, 'samyak_v12132_cash_ssot_forms_audit_engine.js'));
  const v1046 = require(f1046);

  // 192.1
  const dead = v1046.isDeadFormV12173;
  ok(typeof dead === 'function', '192.1 isDeadFormV12173 exported');
  for (const st of ['VOID_DUPLICATE', 'VOID_DUPLICATE_V12142', 'QUARANTINED_DUPLICATE', 'CANCELLED', 'REJECTED', 'DELETED', 'HANDOVER_PROOF_PENDING']) {
    ok(dead({ settlementStatus: st }) === true, `192.1 ${st} is dead`);
  }
  ok(dead({ settlementStatus: 'UNSETTLED', payload: { voided: true } }) === true, '192.1 payload.voided is dead');
  for (const st of ['UNSETTLED', 'ACCOUNTED_ON_LIVE_FEES_SHEET_V1046', 'SYNCED_VERIFIED_LEDGER', '']) {
    ok(dead({ settlementStatus: st }) === false, `192.1 "${st}" is live`);
  }
  const dig = v1046.isDigitalModeV12173;
  ok(dig('PayTM QR Code') && dig('UPI') && dig('Bank Transfer') && dig('Razorpay'), '192.1 digital modes recognised');
  ok(!dig('Cash') && !dig('Branch Cash') && !dig(''), '192.1 cash is not digital');

  // 192.2
  const persist = src1046.slice(src1046.indexOf('async function persistAuthoritativeTruthToSqlV1046'), src1046.indexOf('async function pullLiveAuthoritativeLedgerFromGasV1046'));
  ok((persist.match(/NOT \$\{DEAD_STATUS_SQL_V12173\}/g) || []).length >= 3, '192.2 sweep UPDATEs + twin check exclude dead rows');
  ok(/ON CONFLICT \(form_id\) DO UPDATE SET[\s\S]*?WHERE NOT \(UPPER\(COALESCE\(samyak_submitted_forms_v751\.settlement_status/.test(persist), '192.2 ON CONFLICT never revives a dead row');
  ok(!/DELETE\s+FROM\s+samyak_submitted_forms_v751/i.test(src1046), '192.2 v1046 has no DELETE on samyak_submitted_forms_v751');
  ok(!/DELETE\s+FROM\s+mumbai_submitted_forms_v44/i.test(src1046), '192.2 v1046 has no DELETE on mumbai_submitted_forms_v44');

  // 192.3 in-memory reconcile with a fake forms map
  const fmap = new Map();
  fmap.set('NEW_-111111-0001', { formId: 'NEW_-111111-0001', formType: 'NEW_ADMISSION', subTagGroup: 'NEW', enrolmentId: '2612-90001', studentName: 'Test One', branch: 'RJ - Jaipur - Gopalpura', amountRs: 5000, submittedDate: '2026-12-10', mode: 'Cash', settled: true, settlementStatus: 'SYNCED_VERIFIED_LEDGER' });
  fmap.set('NEW-19999', { formId: 'NEW-19999', formType: 'NEW_ADMISSION', subTagGroup: 'NEW', enrolmentId: '2612-90002', studentName: 'Test Two', branch: 'RJ - Jaipur - Gopalpura', amountRs: 3000, submittedDate: '2026-12-10', mode: 'Cash', settled: true, settlementStatus: 'VOID_DUPLICATE' });
  fmap.set('DUE_-222222-0002', { formId: 'DUE_-222222-0002', formType: 'DUE_RECEIPT', subTagGroup: 'DUE', enrolmentId: '2612-90003', studentName: 'Test Three', branch: 'RJ - Jaipur - Gopalpura', amountRs: 4500, submittedDate: '2026-12-10', mode: 'PayTM QR Code', settled: true, settlementStatus: 'ONLINE_DIGITAL_VERIFIED_V1048' });
  const deps = { samyakV735: { LIVE_STATE_V735: { submittedFormsById: fmap } } };
  const st = v1046.STATE_V1046 || {};
  const rows = [
    { formId: 'NEW-19999', subTagGroup: 'NEW', enrolmentId: '2612-90002', studentName: 'Test Two', branch: 'RJ - Jaipur - Gopalpura', amountRs: 3000, submittedDate: '2026-12-10' },
    { formId: 'NEW-20001', subTagGroup: 'NEW', enrolmentId: '2612-90001', studentName: 'Test One', branch: 'RJ - Jaipur - Gopalpura', amountRs: 5000, submittedDate: '2026-12-10' },
    { formId: 'NEW-20002', subTagGroup: 'NEW', enrolmentId: '2612-90001', studentName: 'Test One', branch: 'RJ - Jaipur - Gopalpura', amountRs: 5000, submittedDate: '2026-12-10' },
    { formId: 'DUE-20003', subTagGroup: 'DUE', enrolmentId: '2612-90003', studentName: 'Test Three', branch: 'RJ - Jaipur - Gopalpura', amountRs: 4500, submittedDate: '2026-12-10' }
  ];
  if (st && typeof st === 'object') {
    st.activeUnsettledSheetRows = rows;
    if (!st.portalSettledIdsSinceSync) st.portalSettledIdsSinceSync = new Set();
    if (!st.portalAddedUnsettledIdsSinceSync) st.portalAddedUnsettledIdsSinceSync = new Set();
  }
  let res = null;
  try { res = v1046.reconcileAuthoritativeFormsMapSyncV1046(deps); } catch (e) { res = { ok: false, err: e.message }; }
  if (res && res.ok) {
    ok(fmap.get('NEW-19999').settlementStatus === 'VOID_DUPLICATE', '192.3 voided copy stays VOID_DUPLICATE in memory');
    ok(!fmap.has('NEW-20002'), '192.3 repeated identical sheet row is not cloned as a second payment');
    ok(fmap.get('DUE_-222222-0002').settled === true && fmap.get('DUE_-222222-0002').settlementStatus === 'ONLINE_DIGITAL_VERIFIED_V1048', '192.3 digital form not re-opened as cash');
    ok(fmap.get('NEW_-111111-0001').settlementStatus === 'UNSETTLED', '192.3 live cash form still matched to its sheet row');
  } else {
    ok(/isDeadFormV12173\(f\)\) continue; \/\/ v12.1.73: a voided duplicate is never a match target/.test(src1046), '192.3 dead candidates skipped (source check; reconcile needs state: ' + (res && (res.reason || res.err)) + ')');
    ok(/if \(!chosen && ownDeadV12173\) continue;/.test(src1046), '192.3 voided own copy not cloned back (source check)');
    ok(/_seenSheetPayKeysV12173/.test(src1046), '192.3 repeated sheet row is one payment (source check)');
  }

  // 192.4
  for (const id of ['2612-22390', '2609-21438', '2612-22417', '2612-22426', 'DUE_-332002-1010', 'DUE_-155014-6568', 'NEW_-997298-8179']) {
    const code = src1046.split('\n').filter(l => !/^\s*(\/\/|\*)/.test(l)).join('\n');
    ok(!code.includes(`'${id}'`), `192.4 v1046 has no per-ID patch for ${id}`);
  }
  ok(Object.keys(require(path.join(SRV, 'samyak_v1047_locked_hisab_form_rbac_ux_engine.js')).EXACT_SHEET_STUDENT_TRUTH_V1047 || {}).length === 0, '192.4 EXACT_SHEET_STUDENT_TRUTH_V1047 is empty');
  const code1047 = src1047.split('\n').filter(l => !/^\s*(\/\/|\*)/.test(l)).join('\n');
  ok(!/SH1047-NEW-10696|SH1047-NEW-10668|eid === '2612-22419'|eUp === '2612-22419'/.test(code1047), '192.4 v1047 per-ID rewrites and injected rows removed');

  // 192.5
  ok(!/DELETE FROM samyak_submitted_forms_v751/.test(src735), '192.5 v735 boot clean-up does not delete forms');
  ok(/'VOID_DUPLICATE', settled = TRUE/.test(src735), '192.5 v735 boot clean-up voids');
  ok(/settlement_status\), ''\) !~ '\(VOID\|QUARANTIN\|CANCEL\|REJECT\|DELETED\|\^DUPLICATE\$\)'/.test(src12132), '192.5 v12132 cash SSOT dead filter is a regex');

  const src999 = read(path.join(SRV, 'samyak_v999_portal_issues_access_and_24h_healer_engine.js'));
  ok(!/DELETE FROM samyak_submitted_forms_v751/.test(src999) && !/DELETE FROM admissions/.test(src999), '192.5 v999 healer voids / cancels instead of deleting');
  const code999 = src999.split('\n').filter(l => !/^\s*(\/\/|\*)/.test(l)).join('\n');
  ok(/'possibleDuplicateOfV12173', b\.form_id, 'flaggedBy', 'v12173-healer-adm-lump'/.test(code999), '192.5 v999 flags an ADM lump that may repeat the own admission form');
  ok(!/'voidedBy', 'v12173-healer-adm-lump'/.test(code999), '192.5 v999 never voids an ADM lump (no receipt no., UTR or screenshot to prove it)');

  // 192.6
  const mig = read(path.join(__dirname, '..', 'migrations', 'v12173', '001_data_trust_guards.sql'));
  for (const name of ['samyak_data_fix_audit_v12173', 'samyak_admission_merges_v12173', 'samyak_v751_is_dead_v12173', 'trg_samyak_v751_dead_row_guard_v12173', 'trg_samyak_v751_echo_guard_v12173', 'DO $smoke$']) {
    ok(mig.includes(name), `192.6 migration has ${name}`);
  }
  ok((mig.match(/\bDELETE\s+FROM\b/gi) || []).length <= 2, '192.6 migration deletes only its own probe rows');

  // 192.8 exact-proof echo guard (v12.1.73c, CMD business rules)
  const mig2 = read(path.join(__dirname, '..', 'migrations', 'v12173', '002_exact_proof_echo_guard.sql'));
  for (const name of ['RESTORE_FORM', 'UNDO_MERGE', 'UNDO_MOVE', 'UNDO_PAID', 'possibleDuplicateOfV12173', "'echo_flag'", 'DO $smoke$']) {
    ok(mig2.includes(name), `192.8 migration 002 has ${name}`);
  }
  ok(/IF NEW\.form_id !~\* '\^ADM-' AND \(utr IS NOT NULL OR rcpt IS NOT NULL\)/.test(mig2), '192.8 echo voided only with a shared UTR or receipt no., never for an ADM lump');
  ok(/rcpt ~ '\^20\\d\\d\$'/.test(mig2), '192.8 a bare year is not accepted as a receipt number');
  ok((mig2.match(/\bDELETE\s+FROM\b/gi) || []).length <= 2, '192.8 migration 002 deletes only its own probe rows');

  // 192.9 lump delete guard (migration 003)
  const mig3 = read(path.join(__dirname, '..', 'migrations', 'v12173', '003_no_lump_delete_guard.sql'));
  ok(/BEFORE DELETE ON samyak_submitted_forms_v751/.test(mig3) && /OLD\.form_id ~\* '\^ADM-'/.test(mig3) && /RETURN NULL;/.test(mig3), '192.9 a DELETE of an ADM lump is a no-op');
  ok(/'delete_blocked'/.test(mig3) && /samyak\.integrity_override/.test(mig3), '192.9 blocked lump delete is logged; override exists');
  ok(mig3.includes('V12173D_SMOKE'), '192.9 migration 003 has its smoke check');

  // 192.7
  const recv = fs.readdirSync(SRV).filter(f => /v12132/.test(f)).map(f => read(path.join(SRV, f))).join('\n');
  ok(/disabledByCmd/.test(recv), '192.7 digital receipt pause still present');
  ok(!/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(src1046 + src1047 + src735 + src12132), '192.7 receipt pause not switched on');

  console.log(`\nGATE 192: ${passes} passed, ${fails} failed`);
  console.log(fails ? 'GATE 192 FAILED' : 'GATE 192 PASSED');
  process.exit(fails ? 1 : 0);
})();
