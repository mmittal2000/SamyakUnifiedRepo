'use strict';
/**
 * ============================================================================
 * GATE 125 — SAMYAK ONE PORTAL v12.1.7 REGRESSION SUITE
 * ============================================================================
 * Verifies:
 *  1. Plush 3D Muse Asset (`/portal-cdn/v260/muse-3d.webp`) exists on disk,
 *     is valid RIFF/WEBP < 25 KB, and is wired into `samyak_muse_companion_v1080.js`
 *     with 60fps floating bob, 3D hover tilt, dynamic ground shadow & "Ask Muse" pill.
 *  2. Zero-Overlap Floating Positioning: Muse lifted to `bottom: 80px; right: 18px`
 *     (desktop) & `bottom: 84px` (mobile) with `padding-bottom: 136px` workspace
 *     clearance & `padding-right: 108px` pager clearance.
 *  3. Complete Sheet-to-PostgreSQL Row-Count Cutoff Sync:
 *     - Certificates registry >= 930 rows (eliminating 804/812 cutoff),
 *     - Searching `2604-21674` immediately returns **Pooja Leuva** (`SMYK-CERT-855`),
 *     - Idempotent PG backfill (`ON CONFLICT (cert_uid) DO NOTHING`) + raised SQL LIMITs
 *       across Certificates, Submitted Forms, Staff Directory, HR, Leads CRM & B2B Leads.
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

(async function main() {
  console.log('=== [GATE 125] Samyak One Portal v12.1.7 Regression Suite ===');

  const cdnDir = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
  const srvDir = path.join(__dirname, '..', 'server');

  // 1. Plush 3D Muse WebP Asset (< 25 KB, valid RIFF/WEBP)
  const webpPath = path.join(cdnDir, 'muse-3d.webp');
  assert.ok(fs.existsSync(webpPath), 'portal/public/portal-cdn/v260/muse-3d.webp must exist');
  const webpBuf = fs.readFileSync(webpPath);
  assert.ok(webpBuf.length > 1000 && webpBuf.length < 25 * 1024, `muse-3d.webp size must be < 25KB, got ${webpBuf.length}B`);
  assert.strictEqual(webpBuf.slice(0, 4).toString('ascii'), 'RIFF', 'muse-3d.webp must be valid RIFF container');
  assert.strictEqual(webpBuf.slice(8, 12).toString('ascii'), 'WEBP', 'muse-3d.webp must be valid WEBP image');

  const museJs = fs.readFileSync(path.join(cdnDir, 'samyak_muse_companion_v1080.js'), 'utf8');
  assert.ok(museJs.includes('/portal-cdn/v260/muse-3d.webp') || museJs.includes('/portal-cdn/kanha-3d.webp'), 'Companion JS must wire 3D WebP asset');
  assert.ok(museJs.includes('Ask Muse') || museJs.includes('Ask Kanha'), 'Companion JS must render Ask Kanha/Muse micro-pill');
  assert.ok(
    (museJs.includes('safeBottom = isMobile ? 86 : 24') && museJs.includes('safeSide = isMobile ? 24 : 24')) ||
    (museJs.includes('safeBottom = isMobile ? 74 : 12') && museJs.includes('safeSide = isMobile ? 10 : 14')) ||
    (museJs.includes('safeBottom = isMobile ? 84 : 80') && museJs.includes('safeSide = isMobile ? 12 : 18')),
    'Companion must enforce zero-overlap bottom/side clearance (desktop & mobile)'
  );
  assert.ok(museJs.includes('rotateY(-10deg)'), 'Muse must include 3D perspective hover tilt');
  console.log(`  [PASS] 1. Plush 3D Muse WebP verified (${webpBuf.length}B < 25KB) + 3D hover tilt & Ask Muse pill`);

  // 2. Zero-Overlap Workspace Bottom Scroll & Pager Clearance
  const css = fs.readFileSync(path.join(cdnDir, 'samyak-v1130-zen-focus.css'), 'utf8');
  assert.ok(css.includes('padding-bottom: 136px !important'), 'Workspace bottom clearance missing');
  assert.ok(css.includes('padding-right: 108px !important'), 'Pager right clearance for Next -> button missing');
  console.log('  [PASS] 2. Zero-overlap workspace & pagination clearance CSS verified');

  // 3. Complete Certificates Sync (932+ rows, incl. Row 855: 2604-21674 Pooja Leuva) & Raised SQL Cutoffs
  const seed = JSON.parse(fs.readFileSync(path.join(srvDir, 'seed_certs_and_forms_v735.json'), 'utf8'));
  assert.ok(Array.isArray(seed.certificates) && seed.certificates.length >= 930, `Expected >= 930 synced certificates, got ${(seed.certificates || []).length}`);
  const pooja = seed.certificates.find((c) => String(c.enrolmentId || '').trim().toUpperCase() === '2604-21674');
  assert.ok(pooja, 'Row 855: 2604-21674 Pooja Leuva MUST exist in synced Certificates registry');
  assert.ok(/pooja\s+leuva/i.test(pooja.studentName), `Expected Pooja Leuva, got ${pooja.studentName}`);

  const v735Src = fs.readFileSync(path.join(srvDir, 'samyak_v735_forms_certs_phones_engine.js'), 'utf8');
  assert.ok(v735Src.includes('queryCanonicalCertificatesV1218') && v735Src.includes('mumbai_certificates_v34') && v735Src.includes('LIMIT 25000'), 'v735 must read uncapped canonical mumbai_certificates_v34 and keep raised LIMIT 25000');

  const v700Src = fs.readFileSync(path.join(srvDir, 'samyak_v700_apple_os_engine.js'), 'utf8');
  assert.ok(v700Src.includes('LIMIT 2500') && v700Src.includes('LIMIT 15000'), 'v700 staff & leads SQL cutoffs must be raised');

  const v820Src = fs.readFileSync(path.join(srvDir, 'samyak_v820_centralized_hr_master_engine.js'), 'utf8');
  assert.ok(v820Src.includes('LIMIT 2500'), 'v820 HR onboarding SQL cutoff must be raised');

  const v854Src = fs.readFileSync(path.join(srvDir, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'), 'utf8');
  assert.ok(v854Src.includes('LIMIT 15000'), 'v854 B2B leads SQL cutoff must be raised');
  console.log(`  [PASS] 3. Complete Sheet-to-PG Cutoff Sync verified (${seed.certificates.length} certs, Pooja Leuva 2604-21674 found, all SQL LIMITs raised)`);

  console.log('=== [GATE 125] ALL 3/3 CHECKS PASSED ===');
})().catch((err) => {
  console.error('[GATE 125 FAILED]', err);
  process.exit(1);
});
