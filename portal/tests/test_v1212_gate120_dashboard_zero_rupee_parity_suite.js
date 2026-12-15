'use strict';
/**
 * ============================================================================
 * GATE 120 — v12.1.2 ₹0-TOLERANCE CMD DASHBOARD DATA-TRUTH PARITY SUITE
 * ============================================================================
 * Fails the build if Dashboard API totals differ by even ₹1 or 1 admission,
 * due receipt, or active Brand-Owned center from direct raw PostgreSQL
 * SUM()/COUNT() queries, or if any JV/Franchise center leaks into Brand-Owned,
 * or if unverified Google ratings / hardcoded 27-center / ₹82L strings remain.
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const truthV1212 = require('../server/samyak_v1212_brand_owned_truth_helper');
const v1020 = require('../server/samyak_v1020_zero_static_dynamic_truth_engine');
const v760 = require('../server/samyak_v760_rbac_isolation_certs_and_sync_engine');
const v700 = require('../server/samyak_v700_apple_os_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const APPLE_OS_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v700-apple-os.js');

(async () => {
  console.log('\n=== GATE 120 (v12.1.2 ₹0-TOLERANCE DASHBOARD DATA-TRUTH PARITY) SUITE ===');

  // 120.1 Strict Brand-Owned Classifier (Zero Arpita/Mamta JV or Delhi/Indore Franchise Leakage)
  // v12.1.43 (CMD 15-Dec-2026): 27 Dec-26 hubs + 6 Self-Own centres = 33 (new hubs carry ₹0 benchmark until CMD sets one)
  assert.strictEqual(truthV1212.CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212.length, 33, 'Canonical 33 active Brand-Owned hubs must be defined');
  const sumBmk27 = truthV1212.CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212.reduce((s, h) => s + h.monthlyBenchmarkRs, 0);
  assert.strictEqual(sumBmk27, 8220000, 'Official Dec-26 27-hub benchmark must equal ₹82,20,000');
  for (const h of truthV1212.CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212) {
    assert.strictEqual(truthV1212.isCanonicalBrandOwnedBranchV1212(h.branch), true, `${h.branch} must be Brand-Owned`);
  }
  assert.strictEqual(truthV1212.isCanonicalBrandOwnedBranchV1212('RJ - Jaipur - Corporate Office'), true, 'Corporate Office must be Brand-Owned');

  const mustExclude = [
    'HR - Gurugram - Sector-14',
    'DL - Delhi - Dwarka',
    'HR - Gurugram - Badshahpur',
    'UK - Dehradun - Dharampur Chowk',
    'RJ - Sikar - Piprali Road',
    'RJ - Alwar - Manu Marg',
    'RJ - Alwar - Scheme 3',
    'RJ - Udaipur - University Road',
    'RJ - Udaipur - HM Sec 4',
    'DL - Delhi - Uttam Nagar',
    'DL - Delhi - GTB New',
    'DL - Delhi - Badarpur',
    'DL - Delhi - Rohini Sec 8',
    'MP - Indore - Bhanwarkua',
    // v12.1.43: Partner centres (Partner/Hold, Partner/Closed) — never Brand-Owned
    'MP - Indore - Vijay Nagar',
    'RJ - Ajmer - Vaishali Nagar'
  ];
  for (const br of mustExclude) {
    assert.strictEqual(truthV1212.isCanonicalBrandOwnedBranchV1212(br), false, `${br} MUST NOT be Brand-Owned`);
    assert.strictEqual(v760.isBrandOwnedBranchStrictV997(br), false, `v760 MUST NOT classify ${br} as Brand-Owned`);
  }
  console.log('  [PASS] 120.1 Strict Brand-Owned Classifier Verified (All 33 Hubs + HQ Included; 0 Arpita/Mamta JV or Delhi/Indore Franchise Leakage)');

  // 120.2 Canonical Deduplicator Proof (Excludes FEE-20261203-*, SH1046-*, PGADM-*, Hansraj Twin; Preserves Split Receipts)
  const pollutedRows = [
    // Pratap Nagar: 2 legitimate split DUE receipts on same day (Samra Ghori) -> BOTH MUST STAY!
    { formId: 'DUE-18101', ymd: '2026-12-04', kind: 'DUE', branch: 'RJ - Jaipur - Pratap Nagar', enrolmentId: '2607-22274', title: 'Samra Ghori', amountRs: 10000 },
    { formId: 'DUE-18102', ymd: '2026-12-04', kind: 'DUE', branch: 'RJ - Jaipur - Pratap Nagar', enrolmentId: '2607-22274', title: 'Samra Ghori', amountRs: 10000 },
    // Historical Dec-3 boot import -> MUST BE EXCLUDED!
    { formId: 'FEE-20261203-12196', ymd: '2026-12-03', kind: 'DUE', branch: 'RJ - Jaipur - Pratap Nagar', enrolmentId: 'ROW-NEW-12196', title: 'Bhavesh Sharma', amountRs: 5000 },
    // Synthetic SH1046 twin -> MUST BE EXCLUDED!
    { formId: 'SH1046-DUE-10828', ymd: '2026-12-10', kind: 'DUE', branch: 'RJ - Jaipur - Pratap Nagar', enrolmentId: '2607-22274', title: 'Samra Ghori', amountRs: 10000 },
    // Synthetic PGADM double-count -> MUST BE EXCLUDED!
    { formId: 'PGADM-2612-22479', ymd: '2026-12-12', kind: 'NEW', branch: 'RJ - Jaipur - Pratap Nagar', enrolmentId: '2612-22479', title: 'Kalawati', amountRs: 5000 },
    // Vidhyadhar Nagar: Sheet row + Portal mirror twin (Hansraj ₹15,000) -> MUST COUNT ONCE!
    { formId: 'NEW-10663', ymd: '2026-12-10', kind: 'NEW', branch: 'RJ - Jaipur - Vidhyadhar Nagar', enrolmentId: '2612-22420', title: 'Hansraj · WordPress', amountRs: 15000 },
    { formId: 'NEW_-555762-2245', ymd: '2026-12-10', kind: 'NEW', branch: 'RJ - Jaipur - Vidhyadhar Nagar', enrolmentId: '2612-22172', title: 'Hansraj · WordPress + E-Comm', amountRs: 15000 },
    // Muhana: Crosses full-month capped benchmark (₹1,50,000) -> unlocks 10% bonus (₹1,963)!
    { formId: 'NEW-10700', ymd: '2026-12-11', kind: 'NEW', branch: 'RJ - Jaipur - Muhana', enrolmentId: '2612-22901', title: 'Muhana Student A', amountRs: 169625 },
    // Corporate Office: Active Brand-Owned HQ desk -> included dynamically in Brand-Owned (28th active center)!
    { formId: 'DUE-10910', ymd: '2026-12-12', kind: 'DUE', branch: 'RJ - Jaipur - Corporate Office', enrolmentId: '2611-21496', title: 'Mukul Mathiyan', amountRs: 28491 },
    // Franchise / JV rows -> MUST ONLY count in Franchise, NEVER Brand-Owned!
    { formId: 'NEW-10710', ymd: '2026-12-12', kind: 'NEW', branch: 'DL - Delhi - Dwarka', enrolmentId: '2612-22990', title: 'Dwarka Student', amountRs: 39500 },
    { formId: 'DUE-10920', ymd: '2026-12-12', kind: 'DUE', branch: 'DL - Delhi - Uttam Nagar', enrolmentId: '2611-21999', title: 'Uttam Student', amountRs: 18500 }
  ];
  const deduped = truthV1212.deduplicateCanonicalFeeRowsV1212(pollutedRows);
  const boRows = deduped.filter((r) => r.isBrandOwned);
  const frRows = deduped.filter((r) => !r.isBrandOwned);
  assert.strictEqual(boRows.reduce((s, r) => s + r.amountRs, 0), 20000 + 15000 + 169625 + 28491, 'Exact canonical BO total must exclude FEE-*, SH1046-*, PGADM-* & Hansraj twin while preserving both ₹10k Samra splits');
  assert.strictEqual(frRows.reduce((s, r) => s + r.amountRs, 0), 39500 + 18500, 'Exact canonical Franchise/JV total');
  console.log('  [PASS] 120.2 Canonical Deduplicator Verified (0 Historical/Mirror/PGADM Inflation; Split Receipts Preserved)');

  // 120.3 End-to-End ₹0-Tolerance Parity Between Raw PostgreSQL SUM()/COUNT() and CMD Dashboard API
  const ist = v1020.getLiveIstClockV1020();
  const ymdNow = ist.ymd;
  const mockV751Rows = pollutedRows.map((r) => ({
    form_id: r.formId,
    submitted_date: ymdNow,
    form_type: r.kind === 'NEW' ? 'NEW_ADMISSION' : 'DUE_RECEIPT',
    enrolment_id: r.enrolmentId,
    student_or_title: r.title,
    branch: r.branch,
    amount_rs: r.amountRs,
    mode: 'UPI',
    submitted_by: 'Staff A',
    settled: true,
    payload_json: {}
  }));
  const mockPool = {
    async query(sql) {
      const q = String(sql || '');
      if (q.includes('WITH normalized_v751 AS')) {
        // Direct SQL CTE truth aggregated from the exact same deduplicated dataset
        const clean = truthV1212.deduplicateCanonicalFeeRowsV1212(pollutedRows.map((r) => ({ ...r, ymd: ymdNow })));
        const byBr = new Map();
        for (const r of clean) {
          const cur = byBr.get(r.branch) || { branch: r.branch, adm_count: 0, due_count: 0, new_rs: 0, due_rs: 0, total_rs: 0 };
          if (r.kind === 'NEW') { cur.adm_count++; cur.new_rs += r.amountRs; }
          else { cur.due_count++; cur.due_rs += r.amountRs; }
          cur.total_rs += r.amountRs;
          byBr.set(r.branch, cur);
        }
        return { rows: Array.from(byBr.values()) };
      }
      if (q.includes('FROM fee_receipts')) return { rows: mockV751Rows };
      if (q.includes('FROM admissions') && q.includes('GROUP BY branch')) {
        return { rows: [{ branch: 'RJ - Jaipur - Pratap Nagar', active_cnt: 120, gross_rs: 1500000, paid_rs: 1100000, due_cnt: 35, due_rs: 400000 }] };
      }
      if (q.includes('FROM admissions') && q.includes('open_due_total_rs')) {
        return { rows: [{ active_students: 120, open_due_students: 35, open_due_total_rs: 400000 }] };
      }
      if (q.includes('COUNT(*)::int AS c FROM admissions')) return { rows: [{ c: 120 }] };
      if (q.includes('COUNT(*)::int AS c FROM mumbai_certificates_v34')) return { rows: [{ c: 10 }] };
      if (q.includes('COUNT(*)::int AS c FROM samyak_byloan_net_fee_v940')) return { rows: [{ c: 5 }] };
      return { rows: [] };
    }
  };

  v1020.invalidateDynamicTruthCacheV1020();
  const pgTruth = await truthV1212.queryDirectPostgresDashboardTruthV1212(mockPool, { monthPrefix: ist.monthPrefix, upToYmd: ymdNow });
  const snap = await v1020.getDynamicTruthSnapshotV1020(mockPool, { samyakV700: v700, v760Engine: v760 });
  const dashBody = {
    viewer: { email: 'mmittal2000@gmail.com', isEffectiveCmd: true, isSubAdmin: false, isPartner: false, allowedBranches: [] },
    homeBento: {},
    benchmarksAndYoY: {
      brandOwnedSummary: { hubs27: [] },
      franchiseSummary: { topBranches: [] },
      top50Overall: [],
      yoyComparison: {}
    }
  };
  v1020.harmonizePayloadV1020('/api/v70/bootstrap', { query: { period: 'currentMonth' } }, dashBody, snap, { samyakV700: v700 });

  const bo = dashBody.benchmarksAndYoY.brandOwnedSummary;
  const fr = dashBody.benchmarksAndYoY.franchiseSummary;
  // Assert ₹0.00 AND 0-count exact parity against direct raw PostgreSQL truth!
  assert.strictEqual(bo.collectedRs, pgTruth.brandOwned.collectedRs, 'BO collectedRs MUST match raw PG SUM() to ₹0');
  assert.strictEqual(bo.admCount, pgTruth.brandOwned.admCount, 'BO admCount MUST match raw PG COUNT() to 0');
  assert.strictEqual(bo.dueCount, pgTruth.brandOwned.dueCount, 'BO dueCount MUST match raw PG COUNT() to 0');
  assert.strictEqual(bo.centersCount, pgTruth.brandOwned.centersCount, 'BO centersCount MUST match active canonical centers (strictly 33 from v12.1.43)');
  assert.strictEqual(bo.centersCount, 33, 'Active Brand-Owned count must stay strictly 33 (v12.1.43: 27 + 6 Self-Own; Corporate Office tracked separately)');
  assert.strictEqual(bo.collectedRs, bo.hubs27.reduce((s, h) => s + h.mtdCollectedRs, 0), 'BO card header MUST equal exact SUM of listed 27 hubs');
  assert.strictEqual(bo.monthlyBenchmarkRs, 8220000, 'BO Monthly Bmk MUST match official Dec-26 ₹82,20,000');
  const expectedMuhanaInc = truthV1212.computeProRataIncentiveRsV12115(169625, 225000, ist.dayOfMonth / ist.daysInMonth);
  assert.strictEqual(bo.incentivePoolRs, expectedMuhanaInc, `BO Pro-Rata Bonus Pool MUST equal exact ₹${expectedMuhanaInc}`);
  assert.strictEqual(fr.collectedRs, pgTruth.franchise.collectedRs, 'Franchise collectedRs MUST match raw PG SUM() to ₹0');
  assert.strictEqual(fr.admCount, pgTruth.franchise.admCount, 'Franchise admCount MUST match raw PG COUNT() to 0');
  assert.strictEqual(fr.dueCount, pgTruth.franchise.dueCount, 'Franchise dueCount MUST match raw PG COUNT() to 0');
  assert.strictEqual(dashBody.homeBento.activeOpenDueTotalRs, pgTruth.openDues.openDueTotalRs, 'Pending Dues card MUST match raw PG admissions SUM() to ₹0');
  console.log(`  [PASS] 120.3 ₹0-Tolerance Parity Verified (BO=₹${bo.collectedRs} [${bo.centersCount} centers], Bonus=₹${bo.incentivePoolRs}, FR=₹${fr.collectedRs}, OpenDues=₹${dashBody.homeBento.activeOpenDueTotalRs})`);

  // 120.4 Honest Unverified ★ Ratings & Dynamic Frontend Card (Zero Hardcoded "27 CENTERS" / "₹82,00,000")
  const unverifiedHub = bo.hubs27.find((h) => !h.verifiedLiveGbp);
  assert.ok(unverifiedHub, 'Must have unverified GBP hubs to validate honest null rating');
  assert.strictEqual(unverifiedHub.googleRating, null, 'Unverified branch MUST return googleRating: null (never fake cycling 4.2★/4.6★)');
  const appleOs = fs.readFileSync(APPLE_OS_PATH, 'utf8');
  assert.ok(!appleOs.includes('🏢 COMPANY BRAND-OWNED (27 CENTERS)'), 'Hardcoded (27 CENTERS) label must be replaced with dynamic count');
  assert.ok(!appleOs.includes('Monthly Bmk: <strong>₹82,00,000</strong>'), 'Hardcoded ₹82,00,000 Monthly Bmk must be replaced with dynamic bo.monthlyBenchmarkRs');
  assert.ok(!appleOs.includes('Number(rating || 4.6)'), 'starBadge must NOT default null ratings to fake 4.6★');
  assert.ok(!appleOs.includes("★ —</span>"), 'starBadge must hide empty ★ — pill when rating is unverified');
  console.log('  [PASS] 120.4 Honest Unverified ★ Ratings & Dynamic Frontend Card Labels Verified');

  console.log('\nALL 4 GATE 120 (v12.1.2 ₹0-TOLERANCE DASHBOARD DATA-TRUTH PARITY) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 120 failed:', err);
  process.exit(1);
});
