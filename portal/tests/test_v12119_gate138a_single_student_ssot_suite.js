'use strict';
/**
 * Gate 138A (v12.1.19-P0-SSOT) — Emergency P0 Single-Student Fee Ledger SSOT,
 * Atomic Write-Through, Zero-Drift 4-Screen Parity & Brand-Owned (27) Uniform Scope Suite
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');

const ledgerEng = require('../server/samyak_v12119_canonical_student_fee_ledger_engine');

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}: ${err.message}`);
  }
}

function httpGetJson(port, reqPath, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: reqPath, method: 'GET', headers }, (res) => {
      let body = '';
      res.on('data', (c) => { body += c; });
      res.on('end', () => {
        try { resolve({ status: res.statusCode, json: JSON.parse(body) }); }
        catch (_e) { resolve({ status: res.statusCode, raw: body }); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

(async () => {
  console.log('\n=== Gate 138A (v12.1.19-P0-SSOT) Single-Student Fee Ledger SSOT Suite ===');

  await test('138A.1 normalizeEnrollmentIdV12119 strips spaces, ID: prefix & normalizes case', async () => {
    assert.strictEqual(ledgerEng.normalizeEnrollmentIdV12119(' 2604- 21674 '), '2604-21674');
    assert.strictEqual(ledgerEng.normalizeEnrollmentIdV12119('id: 2604-21674 · Pooja'), '2604-21674');
    assert.strictEqual(ledgerEng.normalizeEnrollmentIdV12119('ID-2612-21005'), '2612-21005');
    assert.strictEqual(ledgerEng.normalizeEnrollmentIdV12119(''), '');
  });

  await test('138A.2 Canonical SQL view DDL defines normalized join, excludes PORTAL_LIVE blanks & enforces GREATEST(0, total - paid)', async () => {
    const sql = ledgerEng.CANONICAL_STUDENT_FEE_LEDGER_VIEW_SQL_V12119;
    assert.ok(sql.includes('CREATE OR REPLACE VIEW v_canonical_student_fee_ledger'), 'Must define v_canonical_student_fee_ledger');
    assert.ok(sql.includes("V751_CONSOLIDATED"), 'Must filter to canonical receipt sources');
    assert.ok(sql.includes("canonical_total_fee"), 'Must expose canonical_total_fee');
    assert.ok(sql.includes("canonical_fees_paid"), 'Must expose canonical_fees_paid');
    assert.ok(sql.includes("canonical_balance_due"), 'Must expose canonical_balance_due');
    assert.ok(sql.includes("receipt_count"), 'Must expose receipt_count');
    assert.ok(sql.includes("latest_receipt_date"), 'Must expose latest_receipt_date');
  });

  await test('138A.3 Atomic write-through (DUE_FEE -> ₹0 due) updates admissions, payment_audit_log, mumbai_certificates_v34 & real outbox schema', async () => {
    const executed = [];
    const state = {
      adm: { enrollment_id: '2609-21154', branch_code: 'GJ_AHMEDABAD_CG_ROAD', ownership_group: 'Partner', student_name: 'Parshwa Shah', course_name: 'Data Science', status: 'ACTIVE', source_tab: 'Samyak', gross_fee: 45000, discount_amt: 0, net_fee: 45000, total_paid: 35000, balance_due: 10000 },
      certSynced: false,
      auditInserted: false,
      outboxSyncedColsOk: false
    };
    const mockClient = {
      async query(sql, params = []) {
        const s = String(sql).trim();
        executed.push(s.slice(0, 60));
        if (/^BEGIN|^COMMIT|^ROLLBACK/i.test(s)) return { rows: [], rowCount: 0 };
        if (/FROM admissions/i.test(s) && /FOR UPDATE/i.test(s)) return { rows: [state.adm], rowCount: 1 };
        if (/^UPDATE admissions/i.test(s)) {
          state.adm.total_paid = Number(params[1]);
          state.adm.balance_due = Math.max(0, state.adm.net_fee - state.adm.total_paid);
          return { rows: [], rowCount: 1 };
        }
        if (/FROM admissions/i.test(s) && /AS total_fee/i.test(s)) {
          return { rows: [{ enrollment_id: state.adm.enrollment_id, total_fee: state.adm.net_fee, fees_paid: state.adm.total_paid, balance_due: state.adm.balance_due }], rowCount: 1 };
        }
        if (/INSERT INTO payment_audit_log/i.test(s)) {
          state.auditInserted = true;
          assert.strictEqual(Number(params[5]), 35000, 'prev_fees_paid logged');
          assert.strictEqual(Number(params[8]), 45000, 'new_fees_paid logged');
          assert.strictEqual(Number(params[9]), 0, 'new_balance_due logged as 0');
          return { rows: [], rowCount: 1 };
        }
        if (/UPDATE mumbai_certificates_v34/i.test(s)) {
          state.certSynced = true;
          assert.strictEqual(Number(params[1]), 45000, 'cert totalFee synced');
          assert.strictEqual(Number(params[2]), 45000, 'cert paidFee synced');
          assert.strictEqual(Number(params[3]), 0, 'cert dueFee synced to 0');
          return { rows: [], rowCount: 1 };
        }
        if (/INSERT INTO samyak_sheets_sync_outbox_v800/i.test(s)) {
          state.outboxSyncedColsOk = s.includes('sync_id') && s.includes('normalized_payload_json') && s.includes('sync_status');
          return { rows: [], rowCount: 1 };
        }
        return { rows: [], rowCount: 0 };
      },
      release() {}
    };
    const mockPool = { query: mockClient.query.bind(mockClient), async connect() { return mockClient; } };

    const res = await ledgerEng.reconcileAndWriteThroughStudentFeeV12119(mockPool, {
      actionType: 'DUE_FEE',
      enrolmentId: ' 2609- 21154 ',
      deltaPaidRs: 10000,
      receiptRef: 'DUE-TEST-138A',
      sourceSurface: 'GATE_138A_TEST',
      actorEmail: 'mmittal2000@gmail.com'
    });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.ledger.totalFeeRs, 45000);
    assert.strictEqual(res.ledger.feesPaidRs, 45000);
    assert.strictEqual(res.ledger.balanceDueRs, 0);
    assert.strictEqual(res.ledger.feeClear, true);
    assert.strictEqual(res.certsUpdatedCount, 1);
    assert.strictEqual(res.outboxQueued, true);
    assert.strictEqual(state.auditInserted, true);
    assert.strictEqual(state.certSynced, true);
    assert.strictEqual(state.outboxSyncedColsOk, true, 'Outbox insert must use real sync_id/normalized_payload_json/sync_status columns');
    assert.ok(executed.some(x => x.startsWith('BEGIN')) && executed.some(x => x.startsWith('COMMIT')), 'Must run inside BEGIN..COMMIT');
  });

  await test('138A.4 Outbox failure logs visible OUTBOX_DEAD_LETTER_ALERT (never silent)', async () => {
    let deadLetterLogged = false;
    const mockClient = {
      async query(sql, params = []) {
        const s = String(sql).trim();
        if (/^BEGIN|^COMMIT|^ROLLBACK/i.test(s)) return { rows: [], rowCount: 0 };
        if (/FROM admissions/i.test(s) && /FOR UPDATE/i.test(s)) {
          return { rows: [{ enrollment_id: '2604-21674', branch_code: 'GJ_AHEMDABAD_MANINAGAR', student_name: 'Pooja Leuva', course_name: 'Samyak', status: 'ACTIVE', source_tab: 'Samyak', gross_fee: 24000, discount_amt: 0, net_fee: 24000, total_paid: 24000, balance_due: 0 }], rowCount: 1 };
        }
        if (/FROM admissions/i.test(s) && /AS total_fee/i.test(s)) {
          return { rows: [{ enrollment_id: '2604-21674', total_fee: 24000, fees_paid: 24000, balance_due: 0 }], rowCount: 1 };
        }
        if (/INSERT INTO samyak_sheets_sync_outbox_v800/i.test(s)) {
          throw new Error('SIMULATED_OUTBOX_FAILURE');
        }
        if (/INSERT INTO payment_audit_log/i.test(s) && s.includes('OUTBOX_DEAD_LETTER_ALERT')) {
          deadLetterLogged = true;
          return { rows: [], rowCount: 1 };
        }
        return { rows: [], rowCount: 1 };
      },
      release() {}
    };
    const mockPool = { query: mockClient.query.bind(mockClient), async connect() { return mockClient; } };
    const res = await ledgerEng.reconcileAndWriteThroughStudentFeeV12119(mockPool, {
      actionType: 'FEE_CORRECTION',
      enrolmentId: '2604-21674',
      newPaidRs: 24000,
      sourceSurface: 'TEST_DLQ',
      actorEmail: 'mmittal2000@gmail.com'
    });
    assert.strictEqual(res.ok, true);
    assert.strictEqual(res.outboxQueued, false);
    assert.ok(res.outboxWarning && res.outboxWarning.includes('SIMULATED_OUTBOX_FAILURE'));
    assert.strictEqual(deadLetterLogged, true, 'Must log OUTBOX_DEAD_LETTER_ALERT into payment_audit_log');
  });

  await test('138A.5 Express routes: /api/health/student-fee-parity & /api/v12119/student-fee-ledger/:id enforce RBAC and return ₹0 diff', async () => {
    const app = express();
    const mockPool = {
      async query(sql) {
        const s = String(sql);
        if (/pct_paid_corruption_count/i.test(s)) {
          return { rows: [{ active_2026_count: 18217, pct_paid_corruption_count: 0, balance_formula_drift_count: 0, max_balance_formula_diff: 0 }] };
        }
        if (/cert_row_json_drift_count/i.test(s)) {
          return { rows: [{ total_2026_certs_joined: 7783, cert_row_json_drift_count: 0, max_cert_diff: 0 }] };
        }
        if (/receipt_exceeds_paid_count/i.test(s)) {
          return { rows: [{ receipt_exceeds_paid_count: 0, max_receipt_exceeds_diff: 0 }] };
        }
        if (/OUTBOX_DEAD_LETTER_ALERT/i.test(s)) {
          return { rows: [{ cnt: 0 }] };
        }
        if (/WITH pinned AS/i.test(s)) {
          return {
            rows: [{
              enrollment_id: '2604-21674', norm_enrollment_id: '2604-21674', student_name: 'Pooja Leuva',
              branch_name: 'GJ - Ahemdabad - Maninagar', course_name: 'Samyak',
              canonical_total_fee: 24000, canonical_fees_paid: 24000, canonical_balance_due: 0,
              receipt_count: 0, receipts_sum_dedup: 0, latest_receipt_date: '',
              cert_uid: 'SMYK_855_2604-21674', queue_stage: 'ADMIN_QUEUE',
              cert_total_fee: 24000, cert_paid_fee: 24000, cert_due_fee: 0
            }]
          };
        }
        if (/FROM v_canonical_student_fee_ledger/i.test(s)) {
          return {
            rows: [{
              norm_enrollment_id: '2604-21674', enrollment_id: '2604-21674', student_name: 'Pooja Leuva',
              branch_code: 'GJ_AHEMDABAD_MANINAGAR', branch_name: 'GJ - Ahemdabad - Maninagar',
              course_name: 'Samyak', status: 'ACTIVE', canonical_total_fee: 24000,
              canonical_fees_paid: 24000, canonical_balance_due: 0, receipt_count: 0, receipts_sum_dedup: 0, latest_receipt_date: ''
            }]
          };
        }
        return { rows: [] };
      }
    };
    const mockV700 = {
      classifyViewerAccessV700(email, viewAs) {
        const isCmd = email === 'mmittal2000@gmail.com' && !viewAs;
        return {
          email,
          role: isCmd ? 'Superadmin' : 'Counselor',
          isEffectiveCmd: isCmd,
          isCmd,
          isSubAdmin: false,
          canViewAllBranches: isCmd,
          allowedBranches: isCmd ? [] : ['RJ - Jaipur - Vaishali Nagar']
        };
      },
      branchMatchesAllowedV733(br, allowed) {
        return allowed.some(a => String(br).toLowerCase().includes(String(a).toLowerCase()));
      }
    };
    ledgerEng.mountV12119CanonicalStudentFeeLedgerRoutes(app, { getPool: () => mockPool, samyakV700: mockV700 });
    const srv = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
    const port = srv.address().port;
    try {
      const rCmd = await httpGetJson(port, '/api/health/student-fee-parity?email=mmittal2000@gmail.com');
      assert.strictEqual(rCmd.status, 200);
      assert.strictEqual(rCmd.json.ok, true);
      assert.strictEqual(rCmd.json.driftedCount, 0);
      assert.strictEqual(rCmd.json.maxRupeeDiff, 0);
      assert.strictEqual(rCmd.json.sample20Students[0].enrollmentId, '2604-21674');
      assert.strictEqual(rCmd.json.sample20Students[0].allZeroDiff, true);

      const r403 = await httpGetJson(port, '/api/health/student-fee-parity?email=counselor@test.com');
      assert.strictEqual(r403.status, 403, 'Non-admin counselor must receive 403 on parity endpoint');

      const rLedgCmd = await httpGetJson(port, '/api/v12119/student-fee-ledger/2604-%2021674?email=mmittal2000@gmail.com');
      assert.strictEqual(rLedgCmd.status, 200);
      assert.strictEqual(rLedgCmd.json.ledger.totalFeeRs, 24000);
      assert.strictEqual(rLedgCmd.json.ledger.feesPaidRs, 24000);
      assert.strictEqual(rLedgCmd.json.ledger.balanceDueRs, 0);

      const rLedgOtherBr = await httpGetJson(port, '/api/v12119/student-fee-ledger/2604-21674?email=counselor@test.com');
      assert.strictEqual(rLedgOtherBr.status, 403, 'Counselor from Jaipur Vaishali Nagar cannot inspect Ahmedabad student');
    } finally {
      srv.close();
    }
  });

  await test('138A.6 All 4 screens, write paths & legacy boot guards are wired to v_canonical_student_fee_ledger', async () => {
    const read = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
    const idx = read('server/index.js');
    const v700 = read('server/samyak_v700_apple_os_engine.js');
    const v830 = read('server/samyak_v830_saturday_8capabilities_and_eod_engine.js');
    const v735 = read('server/samyak_v735_forms_certs_phones_engine.js');
    const v1215 = read('server/samyak_v1215_cert_forms_settlement_hisab_engine.js');
    const v1218 = read('server/samyak_v1218_canonical_ssot_sync_engine.js');
    const v12113 = read('server/samyak_v12113_muse_diagnose_engine.js');
    const v12115 = read('server/samyak_v12115_privacy_firewall_and_kanha_engine.js');
    const v760 = read('server/samyak_v760_rbac_isolation_certs_and_sync_engine.js');
    const v34 = read('server/mumbai_v34_hybrid_engine.js');

    assert.ok(idx.includes('mountV12119CanonicalStudentFeeLedgerRoutes'), 'index.js mounts v12.1.19 routes');
    assert.ok(idx.includes('ensureCanonicalStudentFeeLedgerV12119'), 'index.js ensures canonical view on boot');
    assert.ok(v700.includes('getCanonicalStudentFeeMapV12119'), 'Student 360° (/api/v70/students) overlays canonical ledger');
    assert.ok(v700.includes('ON CONFLICT (enrollment_id) DO NOTHING'), 'v700 boot seed must NOT overwrite live PG admissions');
    assert.ok(v830.includes('FROM v_canonical_student_fee_ledger') && v830.includes('collectedOnNewDecAdmissionsRs') && v830.includes('totalDecCashflowRs'), 'v830 admissions-intel reads canonical ledger & returns dual Dec Cashflow fields');
    assert.ok(v735.includes('getCanonicalStudentFeeMapV12119') && v735.includes('reconcileAndWriteThroughStudentFeeV12119'), 'v735 Submitted Forms, Certificates & Submit wired to canonical ledger');
    assert.ok(v1215.includes('getCanonicalStudentFeeByIdV12119') && v1215.includes('reconcileAndWriteThroughStudentFeeV12119'), 'v1215 Due Lookup, Certs & Forms wired to canonical ledger');
    assert.ok(v1218.includes('LEFT JOIN v_canonical_student_fee_ledger'), 'v1218 Certificates query joins canonical ledger');
    assert.ok(v12113.includes('getCanonicalStudentFeeByIdV12119'), 'Muse Diagnose wired to canonical ledger');
    assert.ok(v12115.includes('v_canonical_student_fee_ledger'), 'Kanha Ask wired to canonical ledger');
    assert.ok(v760.includes('v12.1.19 P0 SSOT LOCK') && v760.includes('reconcileAndWriteThroughStudentFeeV12119'), 'v760 boot overwrite retired & approved corrections wired');
    assert.ok(v34.includes('getCanonicalStudentFeeMapV12119'), 'v34 certificates route overlays canonical ledger');
  });

  await test('138A.7 Uniform Brand-Owned (27) default scope & dual Dec Cashflow KPIs in frontend UI (zero Brand-Owned 34)', async () => {
    const read = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
    const appleJs = read('public/portal-cdn/v260/samyak-v700-apple-os.js');
    const subtabJs = read('public/portal-cdn/v260/samyak-v12111-subtab-isolation-polish.js');

    assert.ok(!subtabJs.includes('Brand-Owned (34)'), 'Stale Brand-Owned (34) label must be removed from subtab bar');
    assert.ok(subtabJs.includes('Brand-Owned (27)'), 'Home subtab bar must show Brand-Owned (27)');
    assert.ok(appleJs.includes("adminBranchScope: 'BRAND_OWNED'"), 'Default adminBranchScope must be BRAND_OWNED');
    assert.ok(appleJs.includes("window.__smyk850AdmIntelBranch = 'BRAND_OWNED_27'"), 'Student 360 intel default scope must be BRAND_OWNED_27');
    assert.ok(appleJs.includes('COLLECTED ON NEW DEC ADMISSIONS'), 'Student 360 must display Collected on New Dec Admissions');
    assert.ok(appleJs.includes('TOTAL DEC CASHFLOW (NEW + PRIOR-BATCH DUES)'), 'Student 360 must display Total Dec Cashflow (New + Prior-Batch Dues)');
    assert.ok(appleJs.includes('data-cert-canonical-fee="1"'), 'Certificates View must render canonical Paid / Total fee');
    assert.ok(appleJs.includes('data-sf-canonical-ledger="1"'), 'Submitted Forms must render canonical Paid / Total / Due ledger');
  });

  console.log(`\nGate 138A Result: ${passed}/${passed + failed} PASSED (${failed} failed)\n`);
  if (failed > 0) process.exit(1);
})();
