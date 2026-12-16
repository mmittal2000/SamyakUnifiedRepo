'use strict';
/**
 * ============================================================================
 * GATE 136 — v12.1.17 DELETE-FIRST UI REBUILD (ASK KANHA 3D DRAWER & AUDIO
 * MUTEX, STUDENT 360° & SAMYAK BRAIN PARITY, v23.0 COURSES CATALOG, MM ASSETS
 * GALLERY, FORMS SWITCHER & TICKET CLEANUP) + HR & ATTENDANCE SUITE
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const express = require('express');

const v700 = require('../server/samyak_v700_apple_os_engine');
const v830 = require('../server/samyak_v830_saturday_8capabilities_and_eod_engine');
const v1095 = require('../server/samyak_v1095_zero_trust_attendance_precision_payroll_engine');
const v1100 = require('../server/samyak_v1100_hr_leaves_appraisals_legal_vault_engine');
const v1110 = require('../server/samyak_v1110_samyak_brain_mv_engine');
const v1211 = require('../server/samyak_v1211_cmd_personal_hub_engine');
const v12115 = require('../server/samyak_v12115_privacy_firewall_and_kanha_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const CDN = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260');

function reqRaw(port, method, reqPath, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body != null ? Buffer.from(JSON.stringify(body)) : null;
    const req = http.request({
      host: '127.0.0.1',
      port,
      method,
      path: reqPath,
      headers: Object.assign(
        payload ? { 'Content-Type': 'application/json', 'Content-Length': payload.length } : {},
        headers
      )
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        let parsed = null;
        try { parsed = JSON.parse(buf.toString('utf8')); } catch (_e) {}
        resolve({ status: res.statusCode, headers: res.headers, body: parsed, raw: buf });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async () => {
  console.log('\n=== GATE 136 (v12.1.17 DELETE-FIRST UI, COURSES v23.0, MM GALLERY, FORMS & HR/KIOSK) SUITE ===');

  // 136.1 Part 1 — Ask Kanha 3D Showcase (NO flat beige circle, Hinglish-only, rigid action header, single-channel audio mutex)
  // v12.1.38 moved Ask Kanha from the muse companion into the Shell v2 Kanha engine (samyak-shell-v2.js), which is now the
  // sole owner of the stage, the rigid control row and the audio mutex — assert the same Part 1 contract there.
  const museSrc = fs.readFileSync(path.join(CDN, 'samyak_muse_companion_v1080.js'), 'utf8');
  const kanhaSrc = fs.readFileSync(path.join(CDN, 'samyak-shell-v2.js'), 'utf8');
  const legacyMounted = museSrc.includes('smyk-kanha12117-stage') && museSrc.includes('smyk-kanha12117-icons');
  const shellV2Mounted = kanhaSrc.includes("stage.id = 's137KanhaStage'") && kanhaSrc.includes('<div class="smyk-k2-controls">') && kanhaSrc.includes('data-k2-btn="mic"') && kanhaSrc.includes('data-k2-btn="voice"');
  assert.ok(legacyMounted || shellV2Mounted, 'Kanha 3D Showcase & rigid icon header must be mounted');
  for (const src of [museSrc, kanhaSrc]) {
    assert.ok(!src.includes('Talk or Type · 🪈 Bansuri Spotlight'), 'Meaningless filler subtitle must be deleted');
    assert.ok(!src.includes('id="smykMuseVoiceLangBtn"'), 'Language toggle button must be deleted (Hinglish-only)');
  }
  assert.ok(museSrc.includes('window.stopAllKanhaAudio = stopAllKanhaAudioV12117') || kanhaSrc.includes('window.stopAllKanhaAudio = stopAllKanhaAudio;'), 'Global single-channel audio mutex stopAllKanhaAudio must exist');
  assert.ok(museSrc.includes('/api/v12115/companion/stt') || kanhaSrc.includes('/api/v12115/companion/stt'), 'MediaRecorder Gemini STT fallback must be wired');
  console.log('  [PASS] 136.1 Ask Kanha 3D Showcase (Zero Beige Circle, Hinglish-Only, Rigid Icons, Audio Mutex & Mic STT) Verified');

  // 136.2 Part 2 — Samyak Brain UI Scrub (Zero duplicate Ask Muse/Buddy button, zero dev jargon) + Student 360° Date Window
  const brainUiSrc = fs.readFileSync(path.join(CDN, 'samyak-v1110-samyak-brain-ui.js'), 'utf8');
  assert.ok(!brainUiSrc.includes('Ask Muse Live Q&amp;A'), 'Duplicate Ask Muse Live Q&A button must be deleted from Samyak Brain');
  assert.ok(!brainUiSrc.includes('ms MV'), 'Raw dev jargon (ms MV) must be purged from Samyak Brain UI');
  const v830Src = fs.readFileSync(path.join(ROOT, 'portal', 'server', 'samyak_v830_saturday_8capabilities_and_eod_engine.js'), 'utf8');
  assert.ok(v830Src.includes('computeIstPeriodWindowV12117'), 'Student 360° /api/v83/admissions-intel must compute strict IST date window');
  console.log('  [PASS] 136.2 Samyak Brain Dev-Jargon Scrub & Student 360° IST Window Parity Verified');

  // 136.3 Part 3 — Courses & Fees v23.0 (🟢/🟡/🔴 Color Coding, Zero Govt in Trending, Zero Duplicates, Verified Sitemap URLs, Zero Samyak QR, Full-Page Sales Workspace)
  const v700UiSrc = fs.readFileSync(path.join(CDN, 'samyak-v700-apple-os.js'), 'utf8');
  assert.ok((v700UiSrc.includes('COLOR_TABS_V12117') || v700UiSrc.includes('smyk12124CourseReadinessLegend')) && v700UiSrc.includes('smyk12124c-signal-dot') && v700UiSrc.includes('smyk230CourseSalesWorkspace'), 'v23.0 Readiness Signal Legend/Dots & Full-Page Sales Workspace must exist');
  assert.ok(!v700UiSrc.includes('🏅 Samyak ISO + NSDC'), 'Hardcoded Samyak ISO + NSDC chip must be deleted');
  const cat = v700.buildColorCodedFeesCatalogV700();
  const names = cat.items.map((x) => x.name.toLowerCase().trim());
  assert.strictEqual(names.length, new Set(names).size, 'Courses catalog must have 0 duplicate canonical names');
  assert.ok(cat.countsByBatch.G > 50 && cat.countsByBatch.Y > 20 && cat.countsByBatch.R > 40, 'All 3 color tiers (G/Y/R) must be populated');
  const nonGovt = cat.items.filter((x) => !x.isArchived12m && !x.isGovtCourse);
  const govt = cat.items.filter((x) => !x.isArchived12m && x.isGovtCourse);
  assert.strictEqual(nonGovt.filter((x) => /rs-?cit|rkcl/i.test(x.name)).length, 0, 'Zero RS-CIT/RKCL courses in Trending/non-Govt pool');
  assert.ok(govt.some((x) => /rs-?cit/i.test(x.name)), 'RS-CIT must be isolated inside Govt tab');
  assert.strictEqual(cat.items.filter((x) => /asia-east1\.hosted\.app/i.test(x.websiteUrl || '')).length, 0, 'Zero stale asia-east1.hosted.app URLs allowed');
  assert.strictEqual(cat.items.filter((x) => /samyak\s*qr/i.test(JSON.stringify(x))).length, 0, 'Zero forbidden Samyak QR strings allowed in catalog');
  assert.ok(cat.items.filter((x) => x.websiteVerifiedSitemap).length >= 200, 'Verified sitemap /courses/<slug> matches must cover >= 200 programs');
  console.log(`  [PASS] 136.3 v23.0 Courses Catalog Verified (${cat.items.length} unique, G=${cat.countsByBatch.G}/Y=${cat.countsByBatch.Y}/R=${cat.countsByBatch.R}, 0 RS-CIT in Trending, ${cat.items.filter(x=>x.websiteVerifiedSitemap).length} verified sitemap URLs, 0 Samyak QR)`);

  // 136.4 Part 4 — MM Assets Inline Photos/Gallery, Forms Switcher Stale-DOM Fix & TKT-2026-1003 Archival
  const mmUiSrc = fs.readFileSync(path.join(CDN, 'samyak-v1211-cmd-personal-hub.js'), 'utf8');
  assert.ok(mmUiSrc.includes('smyk12117-prop-thumb') && mmUiSrc.includes('smyk12117MmGalleryWorkspace'), 'MM Assets inline thumbnails & full-page Gallery must be wired');
  assert.ok(v700UiSrc.includes('bodyEl.innerHTML = \'\'') && v700UiSrc.includes('STATE.v751.formResetNonce'), 'Forms Switcher must synchronously unmount & clear stale DOM');
  const tktSrc = fs.readFileSync(path.join(ROOT, 'portal', 'server', 'samyak_v1219_helpdesk_ticketing_engine.js'), 'utf8');
  assert.ok(tktSrc.includes("'TKT-2026-1003'"), 'TKT-2026-1003 must be auto-archived');
  console.log('  [PASS] 136.4 MM Assets Gallery, Forms Stale-DOM Reset & TKT-2026-1003 Cleanup Verified');

  // 136.5 Live Express Endpoint Integration Tests (MM Photo Proxy RBAC, /kiosk 30s HMAC QR + Anti-Proxy + Payable %, 7 Fillable HR Letterhead PDFs)
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  v12115.mountV12115PrivacyFirewallAndKanhaRoutes(app, {});
  v1211.mountV1211CmdPersonalHubRoutes(app, { getPool: () => null });
  v1095.mountV1095ZeroTrustAttendanceRoutes(app, { getPool: () => null });
  v1100.mountV1100UnifiedHrRoutes(app, { getPool: () => null });
  v1110.mountV1110SamyakBrainRoutes(app, { getPool: () => null, samyakV700: v700 });

  const srv = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = srv.address().port;

  try {
    // A. MM Property Photo Proxy: CMD=200 (real JPEG & architectural SVG fallback), Counselor=403
    const rPhotoReal = await reqRaw(port, 'GET', '/api/v12117/mm/property-photo/TR-B805?email=mmittal2000@gmail.com');
    assert.strictEqual(rPhotoReal.status, 200);
    assert.ok(String(rPhotoReal.headers['content-type']).includes('image/jpeg') && rPhotoReal.raw.length > 5000, 'TR-B805 must stream real JPEG');
    const rPhotoFallback = await reqRaw(port, 'GET', '/api/v12117/mm/property-photo/OPV-307?email=mmittal2000@gmail.com');
    assert.strictEqual(rPhotoFallback.status, 200);
    assert.ok(String(rPhotoFallback.headers['content-type']).includes('image/svg+xml') && rPhotoFallback.raw.toString().includes('width="640"'), 'Zero-photo property must stream 640x360 SVG');
    const rPhoto403 = await reqRaw(port, 'GET', '/api/v12117/mm/property-photo/TR-B805?email=rakhi.sharma.samyak@gmail.com');
    assert.strictEqual(rPhoto403.status, 403, 'Non-CMD/non-delegate must get 403 on MM photo proxy');

    // B. /kiosk 30s Rotating HMAC QR + Scan Punch (Face Liveness + GPS Geofence + Mobile-Data Anti-Proxy + Payable %)
    const rKioskHtml = await reqRaw(port, 'GET', '/kiosk');
    assert.strictEqual(rKioskHtml.status, 200);
    assert.ok(rKioskHtml.raw.toString().includes('30s ROTATING HMAC QR') && rKioskHtml.raw.toString().includes('/api/v1095/kiosk/qr-token'));

    const rQr = await reqRaw(port, 'GET', '/api/v1095/kiosk/qr-token?branch=RJ%20-%20Jaipur%20-%20Mansarovar');
    assert.strictEqual(rQr.status, 200);
    assert.strictEqual(rQr.body.validWindowSec, 30);
    assert.ok(rQr.body.token.startsWith('SMYKQR1.') && rQr.body.qrSvg.includes('<svg'));

    // Reject expired/tampered QR
    const rBadQr = await reqRaw(port, 'POST', '/api/v1095/kiosk/scan-punch', {
      staff_email: 'rakhi.sharma.samyak@gmail.com', branch_code: 'RJ - Jaipur - Mansarovar',
      qr_token: 'SMYKQR1.100.badtoken', liveness_verified: true, liveness_score: 0.92, distance_m: 15
    });
    assert.strictEqual(rBadQr.status, 403);
    assert.strictEqual(rBadQr.body.code, 'QR_TOKEN_EXPIRED_OR_INVALID');

    // Reject GPS outside 250m geofence
    const rFarGps = await reqRaw(port, 'POST', '/api/v1095/kiosk/scan-punch', {
      staff_email: 'rakhi.sharma.samyak@gmail.com', branch_code: 'RJ - Jaipur - Mansarovar',
      qr_token: rQr.body.token, liveness_verified: true, liveness_score: 0.92, distance_m: 850
    });
    assert.strictEqual(rFarGps.status, 403);
    assert.strictEqual(rFarGps.body.code, 'GEOFENCE_OUT_OF_RANGE');

    // Reject VPN/Proxy punch
    const rVpn = await reqRaw(port, 'POST', '/api/v1095/kiosk/scan-punch', {
      staff_email: 'rakhi.sharma.samyak@gmail.com', branch_code: 'RJ - Jaipur - Mansarovar',
      qr_token: rQr.body.token, liveness_verified: true, liveness_score: 0.92, distance_m: 20, proxy_detected: true
    });
    assert.strictEqual(rVpn.status, 403);
    assert.strictEqual(rVpn.body.code, 'ANTI_PROXY_REJECTED');

    // Valid punch -> Present 100% Payable
    const rGoodPunch = await reqRaw(port, 'POST', '/api/v1095/kiosk/scan-punch', {
      staff_email: 'rakhi.sharma.samyak@gmail.com', branch_code: 'RJ - Jaipur - Mansarovar',
      qr_token: rQr.body.token, liveness_verified: true, liveness_score: 0.95, distance_m: 18, network_type: 'MOBILE_DATA', worked_mins: 490
    });
    assert.strictEqual(rGoodPunch.status, 200);
    assert.strictEqual(rGoodPunch.body.punch.attendance_status, 'Present');
    assert.strictEqual(rGoodPunch.body.punch.payable_pct, 100);

    // Payroll CSV export: CMD/HR=200, Counselor=403
    const rCsvOk = await reqRaw(port, 'GET', '/api/v1095/payroll/export-csv?email=mmittal2000@gmail.com');
    assert.strictEqual(rCsvOk.status, 200);
    assert.ok(rCsvOk.raw.toString().includes('payable_pct'));
    const rCsv403 = await reqRaw(port, 'GET', '/api/v1095/payroll/export-csv?email=rakhi.sharma.samyak@gmail.com');
    assert.strictEqual(rCsv403.status, 403);

    // C. All 7 Fillable HR Letterhead Templates -> Instant %PDF-1.4 Binary (HR Rakesh & CMD=200, Counselor=403)
    const req7Templates = ['OFFER_LETTER', 'APPOINTMENT_LETTER', 'CONFIRMATION_LETTER', 'INCREMENT_LETTER', 'WARNING_SHOW_CAUSE', 'RELIEVING_LETTER', 'EXPERIENCE_LETTER'];
    for (const tk of req7Templates) {
      const rPdf = await reqRaw(port, 'POST', '/api/v1100/hr/letters/generate-pdf', {
        email: 'rklodi95@gmail.com',
        template_key: tk,
        fields: { STAFF_NAME: 'Karishma Gangwal', DESIGNATION: 'Senior Counselor', BRANCH_CODE: 'RJ - Jaipur - Gopalpura' }
      }, { 'x-samyak-user': 'rklodi95@gmail.com' });
      assert.strictEqual(rPdf.status, 200, `HR Rakesh must generate ${tk} PDF`);
      assert.ok(rPdf.raw.slice(0, 8).toString('utf8').startsWith('%PDF-1.4'), `${tk} must return valid %PDF-1.4`);
    }
    const rPdf403 = await reqRaw(port, 'POST', '/api/v1100/hr/letters/generate-pdf', {
      email: 'gangwalkarishma59@gmail.com',
      template_key: 'OFFER_LETTER'
    }, { 'x-samyak-user': 'gangwalkarishma59@gmail.com' });
    assert.strictEqual(rPdf403.status, 403, 'Counselor must be blocked (403) from generating HR letterhead PDFs');

    // Searchable Leave & Holiday Policy Vault
    const rPol = await reqRaw(port, 'GET', '/api/v1100/hr/policies-and-holidays?email=rklodi95@gmail.com&q=Diwali', null, { 'x-samyak-user': 'rklodi95@gmail.com' });
    assert.strictEqual(rPol.status, 200);
    assert.ok(rPol.body.ok);

    console.log('  [PASS] 136.5 MM Photo Proxy RBAC, /kiosk 30s HMAC QR Anti-Proxy + Payable % CSV & All 7 HR Letterhead PDFs Verified');
  } finally {
    srv.close();
  }

  console.log('\nALL GATE 136 (v12.1.17 CAPSTONE) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 136 failed:', err);
  process.exit(1);
});
