'use strict';
/**
 * ============================================================================
 * GATE 153 — v12.1.43 ONE PAYMENT = ONE VERIFIED RECEIPT (duplicate DUE verification guard)
 * ============================================================================
 * Regression for the 15-Dec-2026 live bug: 2607-22000 DUE_-900836-3971 + DUE-10961 (₹5,000) and
 * 2609-21049 DUE_-938344-2940 + DUE-10959 (₹2,000) were both VERIFIED for one payment.
 * 153.1 pure same-payment rules (UTR / paper receipt conflicts keep genuine repeat instalments)
 * 153.2 v1218 Sheet webhook: second copy lands REJECTED + quarantined_duplicate, never VERIFIED
 * 153.3 v12119 DUE credit: already-credited equivalent payment is not added to total_paid again
 * 153.4 v12119 DUE credit: equivalent receipt NOT yet in total_paid is still credited (no money lost)
 * 153.5 kill switch SAMYAK_V12143_DUE_DEDUP=0 restores old behaviour
 * Offline mock pool, no DB, no network.
 * ============================================================================
 */
const assert = require('assert');
process.env.DISABLE_EXTERNAL_GAS_SYNC = '1';

const dd = require('../server/samyak_v12143_due_payment_dedup_guard');
const v1218 = require('../server/samyak_v1218_canonical_ssot_sync_engine');
const v12119 = require('../server/samyak_v12119_canonical_student_fee_ledger_engine');

function mockPool({ equivalent = null, totalPaid = 55000, netFee = 55000, receiptsSum = 5000 } = {}) {
  const log = [];
  const handler = async (sql, params = []) => {
    const q = String(sql);
    log.push({ q, params });
    if (/^\s*(BEGIN|COMMIT|ROLLBACK|SAVEPOINT|RELEASE)/i.test(q)) return { rows: [], rowCount: 0 };
    if (/FROM fee_receipts[\s\S]*UPPER\(COALESCE\(audit_status,''\)\) = 'VERIFIED'/i.test(q)) {
      return { rows: equivalent ? [equivalent] : [], rowCount: equivalent ? 1 : 0 };
    }
    if (/SELECT receipts_sum_dedup FROM v_canonical_student_fee_ledger/i.test(q)) return { rows: [{ receipts_sum_dedup: receiptsSum }], rowCount: 1 };
    if (/FROM admissions[\s\S]*FOR UPDATE|SELECT enrollment_id, branch_code, ownership_group, student_name, course_name, status, source_tab/i.test(q)) {
      return { rows: [{ enrollment_id: '2607-22000', branch_code: 'RJ_JAIPUR_SODALA', ownership_group: 'Brand Owned', student_name: 'S', course_name: 'C', status: 'ACTIVE', source_tab: '', gross_fee: netFee, discount_amt: 0, net_fee: netFee, total_paid: totalPaid, balance_due: Math.max(0, netFee - totalPaid) }], rowCount: 1 };
    }
    if (/SELECT enrollment_id FROM admissions/i.test(q)) return { rows: [], rowCount: 0 };
    if (/^\s*UPDATE fee_receipts/i.test(q)) return { rows: [], rowCount: 0 };
    return { rows: [], rowCount: 1 };
  };
  return {
    log,
    query: handler,
    connect: async () => ({ query: handler, release: () => {} })
  };
}
const inserts = (pool) => pool.log.filter(x => /INSERT INTO fee_receipts/i.test(x.q));
const admUpdates = (pool) => pool.log.filter(x => /UPDATE admissions\s+SET total_paid = \$2/i.test(x.q));

(async () => {
  console.log('\n=== GATE 153 (v12.1.43 ONE PAYMENT = ONE VERIFIED RECEIPT) ===');

  // 153.1 pure rules
  const formCopy = { receipt_no: 'DUE_-900836-3971', utr_number: '', payload_json: {} };
  assert.strictEqual(dd.paperReceiptNoV12143('DUE_-900836-3971'), '3971');
  assert.strictEqual(dd.isSamePaymentV12143({ receiptNo: 'DUE-10961', utr: '', payload: {} }, formCopy), true, 'Sheet row = same payment as form copy');
  assert.strictEqual(dd.isSamePaymentV12143({ receiptNo: 'DUE_-900999-4012', utr: '', payload: {} }, formCopy), false, 'different paper receipts = two payments');
  assert.strictEqual(dd.isSamePaymentV12143({ receiptNo: 'DUE-10970', utr: 'UTR123456789' }, { receipt_no: 'DUE-10961', utr_number: 'UTR987654321' }), false, 'different UTRs = two payments');
  assert.strictEqual(dd.isSamePaymentV12143({ receiptNo: 'DUE-10961' }, { receipt_no: 'DUE-10961' }), false, 'same receipt_no is an update, not a duplicate');
  console.log('  ✅ 153.1 Same-payment rules (UTR / paper-receipt conflicts keep genuine repeat instalments)');

  // 153.2 v1218 Sheet webhook copy is quarantined
  {
    const pool = mockPool({ equivalent: formCopy });
    const r = await v1218.upsertCanonicalFeeReceiptV1218(pool, { receiptNo: 'DUE-10961', enrollmentId: '2607-22000', branch: 'RJ - Jaipur - Sodala', receiptType: 'DUE', amountRs: 5000, receiptDate: '2026-12-15', settled: true }, { skipWriteThrough: true });
    assert.ok(r.ok);
    const ins = inserts(pool);
    assert.strictEqual(ins.length, 1);
    assert.ok(ins[0].params.includes('REJECTED') && !ins[0].params.includes('VERIFIED'), '153.2 second copy stored REJECTED');
    assert.ok(/quarantined_duplicate/.test(ins[0].params.find(p => typeof p === 'string' && p.includes('duplicateOfV12143')) || ''), '153.2 payload marks duplicateOfV12143');
    const clean = mockPool({ equivalent: null });
    await v1218.upsertCanonicalFeeReceiptV1218(clean, { receiptNo: 'DUE-10962', enrollmentId: '2607-22000', branch: 'RJ - Jaipur - Sodala', receiptType: 'DUE', amountRs: 5000, receiptDate: '2026-12-15', settled: true }, { skipWriteThrough: true });
    assert.ok(inserts(clean)[0].params.includes('VERIFIED'), '153.2 a genuinely new payment is still VERIFIED');
  }
  console.log('  ✅ 153.2 v1218 Sheet row for an already-VERIFIED payment → REJECTED quarantined duplicate');

  // 153.3 v12119 DUE credit skipped when already credited
  {
    const pool = mockPool({ equivalent: { receipt_no: 'DUE-10961', utr_number: '', payload_json: {} }, totalPaid: 55000, netFee: 55000, receiptsSum: 5000 });
    const r = await v12119.reconcileAndWriteThroughStudentFeeV12119(pool, { enrolmentId: '2607-22000', actionType: 'DUE_FEE', amountRs: 5000, receiptRef: 'DUE_-900836-3971', sourceSurface: 'V735_FORMS_SUBMIT', recordReceipt: { amountRs: 5000, settled: true } });
    assert.strictEqual(r.ledger.deltaPaidRs, 0, '153.3 no second credit');
    assert.strictEqual(r.ledger.duplicateOfV12143, 'DUE-10961');
    const up = admUpdates(pool);
    assert.ok(up.length === 0 || up.every(u => Number(u.params[1]) === 55000), '153.3 total_paid unchanged');
    const ins = inserts(pool);
    assert.ok(ins.length === 1 && ins[0].params.includes('REJECTED'), '153.3 form copy stored REJECTED');
  }
  console.log('  ✅ 153.3 v12119 DUE credit is idempotent for an already-credited payment');

  // 153.4 equivalent receipt exists but total_paid never included it → still credited
  {
    const pool = mockPool({ equivalent: { receipt_no: 'DUE-10961', utr_number: '', payload_json: {} }, totalPaid: 50000, netFee: 55000, receiptsSum: 55000 });
    const r = await v12119.reconcileAndWriteThroughStudentFeeV12119(pool, { enrolmentId: '2607-22000', actionType: 'DUE_FEE', amountRs: 5000, receiptRef: 'DUE_-900836-3971', sourceSurface: 'V735_FORMS_SUBMIT', recordReceipt: { amountRs: 5000, settled: true } });
    assert.strictEqual(r.ledger.deltaPaidRs, 5000, '153.4 uncredited payment is credited');
  }
  console.log('  ✅ 153.4 Payment not yet in total_paid is still credited (no money lost)');

  // 153.5 kill switch
  {
    process.env.SAMYAK_V12143_DUE_DEDUP = '0';
    const pool = mockPool({ equivalent: formCopy });
    await v1218.upsertCanonicalFeeReceiptV1218(pool, { receiptNo: 'DUE-10961', enrollmentId: '2607-22000', branch: 'RJ - Jaipur - Sodala', receiptType: 'DUE', amountRs: 5000, receiptDate: '2026-12-15', settled: true }, { skipWriteThrough: true });
    assert.ok(inserts(pool)[0].params.includes('VERIFIED'), '153.5 kill switch restores old behaviour');
    delete process.env.SAMYAK_V12143_DUE_DEDUP;
  }
  console.log('  ✅ 153.5 Kill switch SAMYAK_V12143_DUE_DEDUP=0');

  console.log('\n🟢 GATE 153 PASSED\n');
  process.exit(0);
})().catch((e) => {
  console.error('\n🔴 GATE 153 FAILED:', e && (e.stack || e.message));
  process.exit(1);
});
