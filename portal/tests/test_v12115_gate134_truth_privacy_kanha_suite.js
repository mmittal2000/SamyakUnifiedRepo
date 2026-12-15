'use strict';
/**
 * ============================================================================
 * GATE 134 — v12.1.15 COMBINED FINAL CAPSTONE REGRESSION SUITE
 * ============================================================================
 * Phase A:
 *   - Submission-timestamp monthly revenue attribution (30-Nov payment submitted 1-Dec -> Dec)
 *   - Strictly 27 Active Brand-Owned hubs (24 COCO + 3 FOCO: Mansarovar, Bhankrota, Jhotwara)
 *   - Muhana Mandi normalized to Muhana; closed/Corporate Office never inflate active 27 count
 *   - Official Dec-26 Benchmark sum = ₹82,20,000 & exact Pro-Rata Incentive Pool (₹17,950 for 4 hubs on Dec 13)
 *   - Cross-kind/cross-date/cross-branch ADM-* & SH1047-* mirror deduplication (₹0.00 Sheet match)
 *   - CMD Franchise Unit P&L uses live PG sales (never ₹0 / 0.00x) & Forensic Audit has non-blank category
 *   - Hard Privacy Firewalls (Non-HO terminology redaction + Non-CMD branch count redaction, incl. View As)
 * Phase B:
 *   - 3 Pixar-3D transparent WebPs present (kanha-3d.webp, hanuman-3d.webp, ganesh-3d.webp)
 *   - Ask Kanha UI + 3-Companion lazy trio + Server Child TTS (0 speechSynthesis) + Wake-Word + Win Celebrations + Focus Flute
 *   - /api/v12115/companion/speak Indian-word normalizer + WAV/audio output + SHA-256 cache HIT
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const truthV1212 = require('../server/samyak_v1212_brand_owned_truth_helper');
const v1020 = require('../server/samyak_v1020_zero_static_dynamic_truth_engine');
const privacyKanha = require('../server/samyak_v12115_privacy_firewall_and_kanha_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const CDN_DIR = path.join(ROOT, 'portal', 'public', 'portal-cdn');
const MUSE_JS = path.join(CDN_DIR, 'v260', 'samyak_muse_companion_v1080.js');
const SUBTAB_JS = path.join(CDN_DIR, 'v260', 'samyak-v12111-subtab-isolation-polish.js');
const SSR_JS = path.join(ROOT, 'portal', 'server', 'mumbai_v34_hybrid_engine.js');
const V940_JS = path.join(ROOT, 'portal', 'server', 'samyak_v940_unified_all_chats_master_engine.js');

(async () => {
  console.log('\n=== GATE 134 (v12.1.15 TRUTH + PRIVACY FIREWALLS + ASK KANHA 3D TRIO) SUITE ===');

  // 134.1 Canonical 27 Active Brand-Owned Hubs (24 COCO + 3 FOCO) & ₹82,20,000 Benchmark
  const hubs = truthV1212.CANONICAL_DEC26_BRAND_OWNED_HUBS_V1212;
  // v12.1.43: 27 Dec-26 hubs + 6 Self-Own centres (C Scheme, Vatika, Patrakar, DCM Ajmer RD, Mira Road, Ratanada)
  assert.strictEqual(hubs.length, 33, 'Must have strictly 33 active Brand-Owned hubs');
  for (const b of ['RJ - Jaipur - C Scheme', 'RJ - Jaipur - Vatika', 'RJ - Jaipur - Patrakar', 'RJ - Jaipur - DCM Ajmer RD', 'MH - Mumbai - Mira Road', 'RJ - Jodhpur - Ratanada']) {
    assert.strictEqual(truthV1212.isActive27BrandOwnedHubV1212(b), true, `${b} must be an active Brand-Owned hub`);
  }
  const focoHubs = hubs.filter((h) => h.isFoco).map((h) => h.branch);
  assert.strictEqual(focoHubs.length, 3, 'Must have strictly 3 FOCO hubs');
  assert.ok(focoHubs.includes('RJ - Jaipur - Mansarovar'), 'Mansarovar must be FOCO');
  assert.ok(focoHubs.includes('RJ - Jaipur - Bhankrota'), 'Bhankrota must be FOCO');
  assert.ok(focoHubs.includes('RJ - Jaipur - Jhotwara'), 'Jhotwara must be FOCO');
  assert.strictEqual(hubs.reduce((s, h) => s + h.monthlyBenchmarkRs, 0), 8220000, '27-hub Monthly Benchmark sum must equal ₹82,20,000');
  assert.strictEqual(truthV1212.normalizeCanonicalBranchNameV1212('RJ - Jaipur - Muhana Mandi'), 'RJ - Jaipur - Muhana', 'Muhana Mandi must normalize to Muhana');
  assert.strictEqual(truthV1212.isActive27BrandOwnedHubV1212('RJ - Jaipur - Corporate Office'), false, 'Corporate Office must NOT inflate active 27 hub count');
  assert.strictEqual(truthV1212.isActive27BrandOwnedHubV1212('RJ - Jaipur - Bagru'), false, 'Closed Bagru must NOT inflate active 27 hub count');
  console.log('  [PASS] 134.1 33 Active Brand-Owned Hubs (30 COCO + 3 FOCO), ₹82,20,000 Bmk & Muhana Normalization Verified');

  // 134.2 Exact Pro-Rata Incentive Pool Math (Dec 13/31 -> 4 Unlocked = ₹17,950)
  const pf13 = 13 / 31;
  const incPratap = truthV1212.computeProRataIncentiveRsV12115(317805, 535000, pf13);
  const incMuhana = truthV1212.computeProRataIncentiveRsV12115(169625, 225000, pf13);
  const incTalwandi = truthV1212.computeProRataIncentiveRsV12115(199000, 450000, pf13);
  const incBhankrota = truthV1212.computeProRataIncentiveRsV12115(59200, 140000, pf13);
  assert.strictEqual(incPratap, 9345, 'Pratap Nagar Dec 13 pro-rata incentive must be ₹9,345');
  assert.strictEqual(incMuhana, 7527, 'Muhana Dec 13 pro-rata incentive must be ₹7,527');
  assert.strictEqual(incTalwandi, 1029, 'Kota Talwandi Dec 13 pro-rata incentive must be ₹1,029');
  assert.strictEqual(incBhankrota, 49, 'Bhankrota Dec 13 pro-rata incentive must be ₹49');
  assert.strictEqual(incPratap + incMuhana + incTalwandi + incBhankrota, 17950, 'Total Dec 13 unlocked incentive pool must be ₹17,950');
  console.log('  [PASS] 134.2 Pro-Rata Branch Incentive Pool Verified (4 Unlocked = ₹17,950)');

  // 134.3 Submission-Timestamp Attribution + ADM-*/SH1047-* Cross-Kind/Cross-Date Dedup
  const rowsWithTwins = [
    // 30-Nov payment submitted on 1-Dec -> MUST attribute to 2026-12-01 (Dec)!
    { formId: 'NEW-10550', ymd: '2026-12-01', receiptYmd: '2026-11-30', kind: 'NEW', branch: 'RJ - Jaipur - Pratap Nagar', enrolmentId: '2612-21802', title: 'Vishal Meena', amountRs: 40000 },
    // Synthetic ADM-* double-count on different date -> MUST BE EXCLUDED!
    { formId: 'ADM-2612-21802', ymd: '2026-12-02', kind: 'NEW', branch: 'RJ - Jaipur - Pratap Nagar', enrolmentId: '2612-21802', title: 'Vishal Meena', amountRs: 40000 },
    // Synthetic SH1047-* mirror -> MUST BE EXCLUDED!
    { formId: 'SH1047-DUE-10800', ymd: '2026-12-05', kind: 'DUE', branch: 'RJ - Jaipur - Muhana Mandi', enrolmentId: '2611-21000', title: 'Mirror Test', amountRs: 5000 },
    // Genuine Muhana Mandi row -> MUST normalize to RJ - Jaipur - Muhana
    { formId: 'DUE-10801', ymd: '2026-12-05', kind: 'DUE', branch: 'RJ - Jaipur - Muhana Mandi', enrolmentId: '2611-21001', title: 'Real Muhana', amountRs: 12000 }
  ];
  const deduped = truthV1212.deduplicateCanonicalFeeRowsV1212(rowsWithTwins);
  assert.strictEqual(deduped.length, 2, 'ADM-* twin and SH1047-* mirror must be eliminated');
  assert.strictEqual(deduped.reduce((s, r) => s + r.amountRs, 0), 52000, 'Exact deduplicated total must be ₹52,000');
  assert.strictEqual(deduped[0].ymd, '2026-12-01', 'Submission timestamp 2026-12-01 must govern Dec attribution');
  assert.strictEqual(deduped[1].branch, 'RJ - Jaipur - Muhana', 'Muhana Mandi must normalize cleanly');
  console.log('  [PASS] 134.3 Submission-Timestamp Attribution & Cross-Date ADM-*/SH1047-* Dedup Verified');

  // 134.4 Hard Privacy Firewalls (HO-Only Terminology + CMD-Only Branch Counts + View-As Enforcement)
  const flagsCmd = privacyKanha.resolvePrivacyViewerFlagsV12115({ query: { email: 'mmittal2000@gmail.com' }, headers: {} });
  const flagsViewAs = privacyKanha.resolvePrivacyViewerFlagsV12115({ query: { email: 'mmittal2000@gmail.com', viewAs: 'counselor' }, headers: {} });
  const flagsRakhi = privacyKanha.resolvePrivacyViewerFlagsV12115({ query: { email: 'rakhi.sharma.samyak@gmail.com' }, headers: {} });
  assert.strictEqual(flagsCmd.isRealCmdNotViewAs, true, 'Real CMD must pass CMD check');
  assert.strictEqual(flagsCmd.isHoTerminologyAllowed, true, 'Real CMD must pass HO check');
  assert.strictEqual(flagsViewAs.isRealCmdNotViewAs, false, 'CMD in View-As must NOT bypass CMD-only branch count firewall');
  assert.strictEqual(flagsViewAs.isHoTerminologyAllowed, false, 'CMD in View-As counselor must NOT bypass HO terminology firewall');
  assert.strictEqual(flagsRakhi.isRealCmdNotViewAs, false, 'Counselor Rakhi must NOT see branch counts');
  assert.strictEqual(flagsRakhi.isHoTerminologyAllowed, false, 'Counselor Rakhi must NOT see Brand-Owned/Partner/Arpita/JV terms');

  const samplePayload = {
    title: 'COMPANY BRAND-OWNED (27 CENTERS) · 74/93 Active · All Authorized Branches (160)',
    subtitle: "Partner Center & Arpita's 4 JV branches vs 34 Brand-Owned hubs",
    centersCount: 27,
    activeBranchesCount: 93,
    totalBranches: 160
  };
  const redactedRakhi = privacyKanha.sanitizeDisplayPayloadV12115(samplePayload, flagsRakhi);
  const redactedStr = JSON.stringify(redactedRakhi);
  assert.ok(!/\b(brand[-\s]?owned|partner\s*center|arpita|joint\s*venture|\bjv\b)\b/i.test(redactedStr), 'Forbidden ownership words must be scrubbed for non-HO');
  assert.ok(!/\((27|28|34|93|160)\b|74\/93|\b27\s*CENTERS\b/i.test(redactedStr), 'Branch counts must be scrubbed for non-CMD');
  assert.strictEqual(redactedRakhi.centersCount, null, 'centersCount numeric field must be nulled for non-CMD');
  assert.strictEqual(redactedRakhi.totalBranches, null, 'totalBranches numeric field must be nulled for non-CMD');

  const untouchedCmd = privacyKanha.sanitizeDisplayPayloadV12115(samplePayload, flagsCmd);
  assert.strictEqual(untouchedCmd.centersCount, 27, 'Real CMD NOT in View-As keeps full network visibility');
  console.log('  [PASS] 134.4 Both Hard Privacy Firewalls Verified (Real CMD Allowed; Rakhi & CMD View-As Fully Scrubbed)');

  // 134.5 Forensic Audit Non-Blank Category + 3D Companion WebPs + Ask Kanha JS + Cache-Busts
  const v940Src = fs.readFileSync(V940_JS, 'utf8');
  assert.ok(v940Src.includes("categoryLabel: 'Forensic Audit'"), 'CMD Forensic Audit must have non-blank categoryLabel');
  for (const fname of ['kanha-3d.webp', 'hanuman-3d.webp', 'ganesh-3d.webp']) {
    const fpath = path.join(CDN_DIR, fname);
    assert.ok(fs.existsSync(fpath), `${fname} must exist in portal/public/portal-cdn/`);
    const buf = fs.readFileSync(fpath);
    assert.ok(buf.length > 10000 && buf.slice(0, 4).toString('ascii') === 'RIFF', `${fname} must be a valid WebP binary`);
  }
  const museSrc = fs.readFileSync(MUSE_JS, 'utf8');
  // v12.1.38 (Shell v2 + Kanha Seamless Engine) moved the companion UI into Shell v2: the v1080 file is now a
  // thin Kanha-only loader (Hanuman / Ganesh pills and the Raga engine were retired). Assert the live design.
  const shellV2Src = fs.readFileSync(path.join(CDN_DIR, 'v260', 'samyak-shell-v2.js'), 'utf8');
  assert.ok(shellV2Src.includes('🦚 Ask Kanha'), 'Default companion pill must be 🦚 Ask Kanha (Shell v2)');
  assert.ok(museSrc.includes('Ask Kanha'), 'Companion loader must title itself Ask Kanha');
  assert.ok(museSrc.includes('/portal-cdn/kanha-3d.webp') || shellV2Src.includes('kanha-3d.webp'), 'Kanha 3D WebP must be wired');
  assert.ok(museSrc.includes('/api/v12115/companion/speak'), 'Companion speech must call server TTS endpoint');
  assert.ok(!museSrc.includes('speechSynthesis'), 'Raw browser speechSynthesis must be completely removed from companion');
  assert.ok(museSrc.includes('Focus Flute'), 'Focus Flute tab must stay on the companion');
  const subtabSrc = fs.readFileSync(SUBTAB_JS, 'utf8');
  assert.ok(subtabSrc.includes('SamyakPrivacyFirewallV12115'), 'Frontend DOM privacy firewall must be wired');
  const ssrSrc = fs.readFileSync(SSR_JS, 'utf8');
  assert.ok(/samyak_muse_companion_v1080\.js\?v=12(?:11[5-9]|1[2-9]\d)/.test(ssrSrc), 'SSR must cache-bust companion JS to ?v=12115+');
  assert.ok(/samyak-v1130-zen-focus\.css\?v=121(?:1[5-9]|2\d)/.test(ssrSrc), 'SSR must cache-bust Zen Focus CSS to ?v=12115+');
  console.log('  [PASS] 134.5 3D WebP Binaries, Ask Kanha Frontend, Zero speechSynthesis & Cache-Busts Verified');

  // 134.6 Server Child TTS Engine (Indian-word Normalizer + WAV Output + Repeat Cache HIT)
  const norm = privacyKanha.normalizeSpokenTextV12115('Samyak Jaipur fees ₹17,950 SLA KPI', flagsCmd);
  assert.ok(norm.includes('seventeen thousand nine hundred fifty rupees') && norm.includes('S L A'), `Indian-word normalizer failed: ${norm}`);
  const t1 = await privacyKanha.synthesizeKanhaCompanionAudioV12115({ text: 'Namaste! Samyak fee saved!', companion: 'kanha', lang: 'en-IN', flags: flagsCmd });
  const t2 = await privacyKanha.synthesizeKanhaCompanionAudioV12115({ text: 'Namaste! Samyak fee saved!', companion: 'kanha', lang: 'en-IN', flags: flagsCmd });
  assert.ok(t1.audioBuffer && t1.audioBuffer.length > 1000 && String(t1.mimeType || '').startsWith('audio/'), 'TTS must return valid audio buffer');
  if (t1.engine === 'gentle-bansuri-fallback') {
    // Offline / no GCP token: the flute-chime fallback is intentionally NEVER cached so the real voice is retried.
    assert.strictEqual(t2.cacheHit, false, 'Offline fallback chime must not be cached');
  } else {
    assert.strictEqual(t2.cacheHit, true, 'Second identical TTS call must return instant cacheHit === true');
  }
  console.log(`  [PASS] 134.6 Companion Child TTS Engine Verified (engine=${t1.engine}, bytes=${t1.audioBuffer.length}, repeatCacheHit=${t2.cacheHit})`);

  console.log('\nALL 6 GATE 134 (v12.1.15 COMBINED FINAL CAPSTONE) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 134 failed:', err);
  process.exit(1);
});
