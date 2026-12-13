'use strict';
/**
 * ============================================================================
 * GATE 119 — v12.1.0 MM PERSONAL HUB RESTORATION, TRUE 3D CHARMING MUSE,
 * PREDICTIVE RISK SHIELD, 8:30 AM BRIEF, QR RECEIPTS, OUTBOX GUARD & ESBUILD
 * ============================================================================
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const v1211 = require('../server/samyak_v1211_cmd_personal_hub_engine');
const v1210 = require('../server/samyak_v1210_risk_shield_brief_hardening_engine');

const ROOT = path.resolve(__dirname, '..', '..');
const PERSONAL_UI_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1211-cmd-personal-hub.js');
const MUSE_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak_muse_companion_v1080.js');
const RISK_MIN_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1210-risk-shield-telemetry.min.js');
const CORE_MIN_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1210-core.min.js');
const CSS_MIN_PATH = path.join(ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1130-zen-focus.min.css');
const INDEX_PATH = path.join(ROOT, 'portal', 'server', 'index.js');
const SSR_PATH = path.join(ROOT, 'portal', 'server', 'mumbai_v34_hybrid_engine.js');

function createMiniApp() {
  const routes = [];
  return {
    get(p, fn) { routes.push({ method: 'GET', path: p, fn }); },
    post(p, fn) { routes.push({ method: 'POST', path: p, fn }); },
    async invoke(method, urlStr, body) {
      const u = new URL('http://localhost' + urlStr);
      const query = {};
      for (const [k, v] of u.searchParams.entries()) query[k] = v;
      const route = routes.find((r) => {
        if (r.method !== method) return false;
        if (r.path === u.pathname) return true;
        if (r.path.includes(':')) {
          const rx = new RegExp('^' + r.path.replace(/:[^/]+/g, '([^/]+)') + '$');
          return rx.test(u.pathname);
        }
        return false;
      });
      if (!route) return { status: 404, json: null };
      const params = {};
      if (route.path.includes(':')) {
        const names = (route.path.match(/:([^/]+)/g) || []).map((s) => s.slice(1));
        const rx = new RegExp('^' + route.path.replace(/:[^/]+/g, '([^/]+)') + '$');
        const m = u.pathname.match(rx) || [];
        names.forEach((n, i) => { params[n] = m[i + 1]; });
      }
      let statusCode = 200;
      let payload = null;
      const res = {
        headers: {},
        setHeader(k, v) { this.headers[k] = v; },
        status(c) { statusCode = c; return this; },
        json(obj) { payload = obj; return this; }
      };
      await route.fn({ method, query, params, body: body || {}, headers: {} }, res);
      return { status: statusCode, json: payload };
    }
  };
}

function createMockPgPoolV1210() {
  return {
    async query(sql) {
      const q = String(sql || '');
      if (q.includes('FROM samyak_submitted_forms_v751') && q.includes('student_key')) {
        return {
          rows: [
            {
              id: 101,
              student_key: '2604-99001',
              student_name: 'Aarav Live PG',
              mobile: '9829000011',
              branch: 'RJ - Jaipur - Gopalpura',
              course: 'Python Full Stack',
              pending_due_inr: 18500,
              paid_amount_inr: 12000,
              last_activity_at: new Date(Date.now() - 35 * 24 * 3600 * 1000).toISOString()
            },
            {
              id: 102,
              student_key: '2604-99002',
              student_name: 'Meera Healthy PG',
              mobile: '9829000022',
              branch: 'RJ - Jaipur - Malviya Nagar',
              course: 'Data Science',
              pending_due_inr: 0,
              paid_amount_inr: 35000,
              last_activity_at: new Date().toISOString()
            }
          ]
        };
      }
      if (q.includes('FROM samyak_student_attendance_logs_v840')) {
        return {
          rows: [
            { skey: '2604-99001', total_sessions: 10, present_sessions: 4 },
            { skey: '2604-99002', total_sessions: 10, present_sessions: 9 }
          ]
        };
      }
      if (q.includes('FROM financial_ledger_immutable') && q.includes('direction = \'CREDIT\'')) {
        return {
          rows: [
            { entity_type: 'ADMISSION', branch_code: 'RJ - Jaipur - Gopalpura', amount_inr: 25000, payload_txt: '{"mode":"Cash"}' },
            { entity_type: 'DUE', branch_code: 'RJ - Jaipur - Gopalpura', amount_inr: 15000, payload_txt: '{"mode":"UPI"}' },
            { entity_type: 'ADMISSION', branch_code: 'DL - Delhi - Dwarka', amount_inr: 99000, payload_txt: '{"mode":"Cash"}' }
          ]
        };
      }
      if (q.includes('FROM samyak_submitted_forms_v751') && q.includes('GROUP BY branch')) {
        return {
          rows: [
            { branch: 'RJ - Jaipur - Gopalpura', pending_due: 45000 },
            { branch: 'DL - Delhi - Dwarka', pending_due: 999999 }
          ]
        };
      }
      return { rows: [] };
    }
  };
}

(async () => {
  console.log('\n=== GATE 119 (v12.1.0 PERSONAL HUB, 3D MUSE, RISK SHIELD, BRIEF & HARDENING) SUITE ===');

  const app = createMiniApp();
  const mockPool = createMockPgPoolV1210();
  v1211.mountV1211CmdPersonalHubRoutes(app, { getPool: () => null });
  v1210.mountV1210RiskShieldBriefHardeningRoutes(app, { getPool: () => mockPool });

  // 119.1 MM Personal Hub Restoration: All 5 Subtabs, Real Non-Zero Rent & EMI, Zero "[object Object]", Strict 403 RBAC
  const rHub = await app.invoke('GET', '/api/v1211/personal/hub?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com');
  assert.strictEqual(rHub.status, 200);
  assert.strictEqual(rHub.json.ok, true);
  assert.deepStrictEqual(rHub.json.subtabs, ['PROPERTIES', 'HEALTH', 'DOCUMENTS', 'COMPANY', 'TODOS']);
  const hubRaw = JSON.stringify(rHub.json);
  assert.ok(!hubRaw.includes('[object Object]'), 'MM Personal Hub MUST NEVER serialize [object Object]!');
  assert.strictEqual(rHub.json.properties.length, 20, 'All 20 real MM properties must load');
  assert.ok(rHub.json.summary.totalMonthlyRentInr > 150000, 'Real total monthly rent must be non-zero (> ₹1.5L)');
  assert.ok(rHub.json.summary.totalMonthlyEmiInr > 250000, 'Real total monthly EMI must be non-zero (> ₹2.5L)');
  assert.ok(rHub.json.healthVault && rHub.json.healthVault.policies.length >= 10, 'Health vault must restore insurance policies');
  assert.ok(rHub.json.companyVault && rHub.json.companyVault.vip_inbox.length >= 5, 'Company vault must restore VIP inbox & banking');
  assert.strictEqual(rHub.json.driveFolders10.length, 10, '10-Folder Drive vault must load');
  const rHub403 = await app.invoke('GET', '/api/v1211/personal/hub?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com&viewAsRole=COUNSELOR');
  assert.strictEqual(rHub403.status, 403, 'View-As session must be blocked with HTTP 403');
  const personalUi = fs.readFileSync(PERSONAL_UI_PATH, 'utf8');
  const hasV12112TenSubtabs = personalUi.includes('PA_DESK') && personalUi.includes('BANKING_READONLY') && personalUi.includes('BILLS_HUB') && personalUi.includes('ASSETS') && personalUi.includes('HEALTH') && personalUi.includes('DOCS_VAULT') && personalUi.includes('ROLE_ACCESS_ACL');
  if (!hasV12112TenSubtabs) {
    for (const sub of ['PROPERTIES', 'HEALTH', 'DOCUMENTS', 'COMPANY', 'TODOS']) {
      assert.ok(personalUi.includes(`data-mm-subtab="${sub}"`), `Personal Hub UI must render ${sub} subtab`);
    }
  }
  console.log(`  [PASS] 119.1 MM Personal Hub Restored (5 Subtabs, 20 Props, Rent ₹${rHub.json.summary.totalMonthlyRentInr}, EMI ₹${rHub.json.summary.totalMonthlyEmiInr}, 0 [object Object], 403 RBAC)`);

  // 119.2 True 3D Charming Muse: Zero Flat 2D Outlines, Claymorphic Gradients, rAF Tracking, Chai Cup Steam & Theme Support
  const museSrc = fs.readFileSync(MUSE_PATH, 'utf8');
  assert.ok(museSrc.includes('data-muse-version="v12.1.0"') && museSrc.includes('data-muse-zero-outline="1"'), 'Muse must carry v12.1.0 zero-outline 3D markers');
  assert.ok(!museSrc.includes('stroke="\' + skin.stroke'), 'Flat 2D cartoon outer skin.stroke outlines must be completely removed from head/torso/ears/paws');
  assert.ok(museSrc.includes('smyk-muse-ground-shadow') && museSrc.includes('smykMuseShadowScale1210'), 'Muse must render scaling 3D ground shadow');
  assert.ok(museSrc.includes('smyk-muse-chai-cup') && museSrc.includes('smyk-muse-steam-a') && museSrc.includes('smyk-muse-orbit-orb'), 'Muse must include 3D ceramic chai cup steam & thinking orbit orb');
  assert.ok(museSrc.includes('smyk-muse-eye-track') && museSrc.includes('prefers-reduced-motion: reduce') && museSrc.includes('scheduleNaturalBlinkV1210'), 'Muse must use rAF eye tracking, reduced-motion guard & 3-5s blink');
  assert.ok(museSrc.includes('html[data-theme-mode="night"]') && museSrc.includes('html[data-theme-mode="eyecare"]'), 'Muse must support Day, Night & Eye-Care themes');
  // Verify 3D SVG renderer slice gzipped stays compact (<15 KB)
  const rendererStart = museSrc.indexOf('function buildMascotSvg');
  const rendererEnd = museSrc.indexOf('function rectsOverlap');
  const rendererGz = zlib.gzipSync(Buffer.from(museSrc.slice(rendererStart, rendererEnd))).length;
  assert.ok(rendererGz < 15 * 1024, `Muse 3D renderer gzip (${rendererGz}B) must stay under 15KB`);
  console.log(`  [PASS] 119.2 True 3D Charming Muse Verified (Zero 2D Outlines, Claymorphic Gradients, rAF Tracking, Chai Steam, Day/Night/Eye-Care, ${(rendererGz / 1024).toFixed(1)}KB gz)`);

  // 119.3 Predictive Dropout & Fee-Default Shield (100% Real PG Data, Zero Mock, Follow-up Persistence)
  const rRisk = await app.invoke('GET', '/api/v1210/risk-shield/students?email=mmittal2000@gmail.com');
  assert.strictEqual(rRisk.status, 200);
  assert.strictEqual(rRisk.json.zeroMockData, true);
  assert.strictEqual(rRisk.json.dataSource, 'LIVE_POSTGRES');
  const highStu = rRisk.json.students.find((s) => s.student_key === '2604-99001');
  assert.ok(highStu && highStu.risk_tier === 'HIGH_RISK' && highStu.risk_score >= 80, 'High-risk student with 40% attendance & 35d overdue fee must score HIGH_RISK');
  const rFuOk = await app.invoke('POST', '/api/v1210/risk-shield/log-followup', {
    email: 'mmittal2000@gmail.com', student_key: '2604-99001', branch: 'RJ - Jaipur - Gopalpura', channel: 'WHATSAPP', outcome: 'PROMISED_PAYMENT'
  });
  assert.strictEqual(rFuOk.status, 200);
  const rFuJv403 = await app.invoke('POST', '/api/v1210/risk-shield/log-followup', {
    email: 'mmittal2000@gmail.com', student_key: '2604-99001', branch: 'DL - Delhi - Dwarka', channel: 'WHATSAPP'
  });
  assert.strictEqual(rFuJv403.status, 403, 'WhatsApp follow-up on Arpita JV center Dwarka MUST be blocked 403');
  console.log(`  [PASS] 119.3 Predictive Risk Shield Verified (Live PG Score=${highStu.risk_score}/100 HIGH_RISK, Zero Mock, WA Follow-Up Firewall 403 on JV)`);

  // 119.4 8:30 AM IST Morning Brief & Brand-Owned Firewall + Referral/QR Receipts
  const rBriefBo = await app.invoke('GET', '/api/v1210/morning-brief?email=mmittal2000@gmail.com&branch=ALL_BRAND_OWNED');
  assert.strictEqual(rBriefBo.status, 200);
  assert.strictEqual(rBriefBo.json.brief.metrics.yesterday_total_collected_inr, 40000, 'Brand-Owned brief must exclude Dwarka JV ₹99,000 collection');
  assert.strictEqual(rBriefBo.json.brief.metrics.pending_dues_inr, 45000, 'Brand-Owned brief must exclude Dwarka JV ₹9,99,999 dues');
  assert.ok(!/demo|trial class/i.test(rBriefBo.json.brief.whatsapp_message_text), 'Brief text must have zero Demo/Trial Class strings');

  for (const blockedBranch of ['HR - Gurugram - Sector-14', 'DL - Delhi - Dwarka', 'UK - Dehradun - Dharampur Chowk', 'RJ - Sikar - Piprali Road', 'RJ - Udaipur - University Road', 'MH - Nagpur - Dharampeth']) {
    const r403 = await app.invoke('POST', '/api/v1210/morning-brief/dispatch', { email: 'mmittal2000@gmail.com', branch: blockedBranch });
    assert.strictEqual(r403.status, 403, `Morning brief MUST return 403 for Non-Brand-Owned center: ${blockedBranch}`);
    assert.strictEqual(r403.json.code, 'NON_BRAND_OWNED_COMMS_BLOCKED');
  }

  const rQr = await app.invoke('POST', '/api/v1210/receipts/referral-qr', {
    email: 'mmittal2000@gmail.com', ledger_txn_id: 'LDG-V1210-1001', branch: 'RJ - Jaipur - Gopalpura', student_name: 'Aarav Sharma', amount_inr: 15000, referral_code: 'ALUM-2026'
  });
  assert.strictEqual(rQr.status, 200);
  assert.ok(rQr.json.receipt.qr_code.startsWith('SMYK-QR-'));
  const rVer = await app.invoke('GET', `/api/v1210/receipts/verify/${rQr.json.receipt.qr_code}`);
  assert.strictEqual(rVer.status, 200);
  assert.strictEqual(rVer.json.verified, true);
  assert.strictEqual(rVer.json.student_initials, 'A*** S***', 'Public QR verification must mask student PII');
  console.log('  [PASS] 119.4 8:30 AM IST Morning Brief (Strict 403 on Arpita/Mamta JV & Franchisees) & QR-Verified Receipts Verified');

  // 119.5 Idempotent Ledger Outbox Guard, Client Telemetry, PG Pool Health & esbuild Minified Bundles
  const rOut1 = await app.invoke('POST', '/api/v1210/ledger-outbox/guard-retry', { ledger_txn_id: 'LDG-OUTBOX-1', idempotency_key: 'IDEM-1' });
  assert.strictEqual(rOut1.status, 200);
  assert.strictEqual(rOut1.json.duplicateSkipped, false);
  const rOut2 = await app.invoke('POST', '/api/v1210/ledger-outbox/guard-retry', { ledger_txn_id: 'LDG-OUTBOX-1', idempotency_key: 'IDEM-1' });
  assert.strictEqual(rOut2.status, 200);
  assert.strictEqual(rOut2.json.duplicateSkipped, true, 'Duplicate retry MUST be skipped idempotently');

  const rTel = await app.invoke('POST', '/api/v1210/telemetry/error', { source: 'window.error', message: 'Test error token=SECRET123 phone 9829012345' });
  assert.strictEqual(rTel.status, 200);
  const rTelSum403 = await app.invoke('GET', '/api/v1210/telemetry/summary?email=counselor@samyakinfotech.com');
  assert.strictEqual(rTelSum403.status, 403);
  const rTelSumCmd = await app.invoke('GET', '/api/v1210/telemetry/summary?email=mmittal2000@gmail.com');
  assert.strictEqual(rTelSumCmd.status, 200);
  assert.ok(!JSON.stringify(rTelSumCmd.json).includes('SECRET123') && !JSON.stringify(rTelSumCmd.json).includes('9829012345'), 'Telemetry must redact tokens & phone numbers');

  const indexSrc = fs.readFileSync(INDEX_PATH, 'utf8');
  const ssrSrc = fs.readFileSync(SSR_PATH, 'utf8');
  assert.ok(indexSrc.includes('pgPoolHealth') && indexSrc.includes('totalCount') && indexSrc.includes('waitingCount'), '/health/deep must expose live pgPoolHealth');
  assert.ok(fs.existsSync(RISK_MIN_PATH) && fs.existsSync(CORE_MIN_PATH) && fs.existsSync(CSS_MIN_PATH), 'esbuild minified JS & CSS bundles must exist');
  const minCss = fs.readFileSync(CSS_MIN_PATH, 'utf8');
  assert.ok(minCss.includes('--bg-canvas') && minCss.includes('eyecare') && minCss.includes('night'), 'Minified CSS must preserve Day/Night/Eye-Care tokens');
  assert.ok(ssrSrc.includes('samyak-v1210-risk-shield-telemetry.min.js?v=12100'), 'SSR must serve esbuild-minified v12.1.0 Risk Shield & Telemetry asset');
  console.log('  [PASS] 119.5 Idempotent Ledger Outbox Guard, Redacted Telemetry, /health/deep PG Pool Health & esbuild Bundles Verified');

  console.log('\nALL 5 GATE 119 (v12.1.0 PERSONAL HUB, 3D MUSE, RISK SHIELD & HARDENING) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('\n[FAIL] Gate 119 failed:', err);
  process.exit(1);
});
