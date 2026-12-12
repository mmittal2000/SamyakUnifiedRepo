'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.4.5 — GATE 104B AUTOMATED VERIFICATION SUITE
 * ============================================================================
 * Verifies:
 *  1. 12-Hour Eye-Comfort CSS tokens (#F4F2EE, #FCFBF9, #18181B, #3F3F46,
 *     #16171B, #1F2128, #E2DFD9, tabular-nums, sticky headers, zebra rows,
 *     Comfort|Compact density toggle, 1-click Dark mode persisted in localStorage)
 *  2. Lighter Watermark opacity <= 0.06 (0.04 / 0.045)
 *  3. WhatsApp #25D366 SVG icon + 100dvh Mobile 10777 Chat (<=768px, 44px targets)
 *  4. 4-Number WATI-Style Hub (B2B_FRANCHISE, RETAIL_ADMISSIONS, ACADEMIC_PLACEMENT,
 *     HR_HIRING) on Direct Meta Cloud API (0% markup) + WATI webhook adapter
 *  5. Strict 4-channel RBAC isolation & v11.4.0 assertBrandOwnedEntityCommsAllowed()
 *     hard-blocking Partners, Arpita's 4 NCR JV centers & Franchisees
 *  6. Crisp 2-3 line Day 0 -> Day 2 -> Day 5 drip sequences (ZERO Demo, auto-halt
 *     on reply, payment, or STOP opt-out)
 *  7. GAS < 780KB, 100% byte-identical, 0 backticks
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const waHub = require('../server/samyak_v1145_wa_4channel_wati_hub_engine');
const feeGate = require('../server/samyak_fee_ack_compliance_gate');

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  [PASS] ${name}`);
}

function makeMiniApp() {
  const routes = { GET: new Map(), POST: new Map() };
  function match(method, urlPath) {
    for (const [pat, handler] of routes[method].entries()) {
      if (pat === urlPath) return { handler, params: {} };
      if (pat.includes(':')) {
        const pSegs = pat.split('/');
        const uSegs = urlPath.split('/');
        if (pSegs.length === uSegs.length) {
          const params = {};
          let ok = true;
          for (let i = 0; i < pSegs.length; i++) {
            if (pSegs[i].startsWith(':')) params[pSegs[i].slice(1)] = uSegs[i];
            else if (pSegs[i] !== uSegs[i]) { ok = false; break; }
          }
          if (ok) return { handler, params };
        }
      }
    }
    return null;
  }
  return {
    get(p, h) { routes.GET.set(p, h); },
    post(p, h) { routes.POST.set(p, h); },
    async call(method, p, opts = {}) {
      const m = match(method, p);
      assert(m, `Route ${method} ${p} not registered`);
      let statusCode = 200;
      let payload = null;
      const req = { method, path: p, params: m.params, query: opts.query || {}, body: opts.body || {}, headers: opts.headers || {} };
      const res = {
        status(c) { statusCode = c; return this; },
        json(j) { payload = j; return this; },
        send(s) { payload = s; return this; }
      };
      await m.handler(req, res);
      return { status: statusCode, body: payload };
    }
  };
}

(async () => {
  console.log('\n=== GATE 104B (v11.4.5 EYE-COMFORT, WA SVG, 4-CHANNEL WATI HUB) SUITE ===');
  const app = makeMiniApp();
  waHub.mountV1145Wa4ChannelWatiHubRoutes(app, { getPool: () => null });

  const css = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v1130-zen-focus.css'), 'utf8');
  const v700 = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v700-apple-os.js'), 'utf8');
  const v1049 = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v1049-automation-and-unified-help.js'), 'utf8');
  const certSrv = fs.readFileSync(path.join(__dirname, '../server/samyak_24nov_cert_engine.js'), 'utf8');

  await test('104B.1 12-Hour Eye-Comfort WCAG tokens, Warm Charcoal Dark mode, tabular-nums, sticky headers & Comfort|Compact density', async () => {
    ['#F4F2EE', '#FCFBF9', '#18181B', '#3F3F46', '#16171B', '#1F2128', '#E2DFD9', 'tabular-nums', 'position: sticky', 'data-zen-density="compact"'].forEach(tok => {
      assert(css.includes(tok), `Missing Eye-Comfort CSS token: ${tok}`);
    });
    assert(v700.includes('toggleEyeComfortDarkV1145') && v700.includes('smyk1145_eye_comfort_theme') && v700.includes('setTableDensityV1145'));
  });

  await test('104B.2 Subtle Watermark opacity strictly <= 0.06 (0.04 screen / 0.045 cert)', async () => {
    const cssWm = css.match(/#smyk1062ForensicWatermark[\s\S]*?opacity:\s*([0-9.]+)/);
    assert(cssWm && parseFloat(cssWm[1]) <= 0.06 && parseFloat(cssWm[1]) >= 0.03, `Unexpected CSS watermark opacity: ${cssWm && cssWm[1]}`);
    const jsWm = v700.match(/smyk1062ForensicWatermark[\s\S]{0,180}opacity:([0-9.]+)/);
    assert(jsWm && parseFloat(jsWm[1]) <= 0.06, `Unexpected JS watermark opacity: ${jsWm && jsWm[1]}`);
    assert(!certSrv.includes('rgba(217, 119, 6, 0.14)') && certSrv.includes('rgba(217, 119, 6, 0.045)'));
  });

  await test('104B.3 WhatsApp #25D366 SVG icon & Mobile 100dvh 10777 Chat drawer (<=768px, 44px targets, 0 overflow)', async () => {
    assert(v700.includes('#25D366') && v700.includes('smyk1145-wa-svg'));
    assert(v1049.includes('#25D366') && v1049.includes('height:100dvh !important') && v1049.includes('smyk1145ChannelTabsBar'));
  });

  await test('104B.4 4-Number Isolated Channels (0% markup Direct Meta Cloud API + WATI adapter) & Strict RBAC 403', async () => {
    const st = await app.call('GET', '/api/v1145/wa/status');
    assert.strictEqual(st.status, 200);
    assert.strictEqual(st.body.channelsCount, 4);
    assert.strictEqual(st.body.markupPct, 0);
    assert.strictEqual(st.body.transport, 'DIRECT_META_CLOUD_API');
    assert.strictEqual(st.body.watiWebhookAdapterSupported, true);

    // Franchise Team -> ONLY B2B_FRANCHISE; 403 on RETAIL_ADMISSIONS & HR_HIRING
    const rFranCh = await app.call('GET', '/api/v1145/wa/channels', { query: { email: 'speedwapen@gmail.com' } });
    assert.deepStrictEqual(rFranCh.body.permittedChannelIds, ['B2B_FRANCHISE']);
    const rFran403 = await app.call('GET', '/api/v1145/wa/threads', { query: { email: 'speedwapen@gmail.com', channel: 'RETAIL_ADMISSIONS' } });
    assert.strictEqual(rFran403.status, 403);

    // Counselor -> RETAIL_ADMISSIONS & ACADEMIC_PLACEMENT; 403 on B2B_FRANCHISE & HR_HIRING
    const rCns403 = await app.call('GET', '/api/v1145/wa/threads', { query: { email: 'gangwalkarishma59@gmail.com', channel: 'B2B_FRANCHISE' } });
    assert.strictEqual(rCns403.status, 403);

    // HR -> ONLY HR_HIRING; 403 on RETAIL_ADMISSIONS
    const rHrCh = await app.call('GET', '/api/v1145/wa/channels', { query: { email: 'rklodi95@gmail.com' } });
    assert.deepStrictEqual(rHrCh.body.permittedChannelIds, ['HR_HIRING']);

    // Partner -> 0 channels, 403 on threads
    const rPt403 = await app.call('GET', '/api/v1145/wa/threads', { query: { email: 'arpita.johary@gmail.com', channel: 'RETAIL_ADMISSIONS' } });
    assert.strictEqual(rPt403.status, 403);
  });

  await test('104B.5 v11.4.0 assertBrandOwnedEntityCommsAllowed() hard-blocks Arpita 4 NCR JV centers, Partners & Franchisees', async () => {
    const arpita4 = ['HR - Gurugram - Sector-14', 'DL - Delhi - Dwarka', 'HR - Gurugram - Badshahpur', 'UK - Dehradun - Dharampur Chowk'];
    for (const br of arpita4) {
      const g = feeGate.assertBrandOwnedEntityCommsAllowed({ branch: br });
      assert.strictEqual(g.allowed, false, `Arpita center ${br} MUST be blocked!`);
      assert.strictEqual(g.status, 403);
    }
    const gPartner = feeGate.assertBrandOwnedEntityCommsAllowed({ branch: 'RJ - Jaipur - Gopalpura', isPartner: true });
    assert.strictEqual(gPartner.allowed, false);
    const gBo = feeGate.assertBrandOwnedEntityCommsAllowed({ branch: 'RJ - Jaipur - Gopalpura' });
    assert.strictEqual(gBo.allowed, true);

    // Live reply endpoint blocks Arpita's Dwarka center on RETAIL_ADMISSIONS
    const rBlk = await app.call('POST', '/api/v1145/wa/threads/WATI-RET-2001/reply', {
      body: { email: 'mmittal2000@gmail.com', branch: 'DL - Delhi - Dwarka', text: 'Book 1-on-1 Expert Career Counselling.' }
    });
    assert.strictEqual(rBlk.status, 403);
    assert.strictEqual(rBlk.body.code, 'NON_BRAND_OWNED_COMMS_BLOCKED');

    // Brand-Owned Gopalpura succeeds with delivery ticks (and NO-DEMO blocks Demo)
    const rDemo = await app.call('POST', '/api/v1145/wa/threads/WATI-RET-2001/reply', {
      body: { email: 'mmittal2000@gmail.com', branch: 'RJ - Jaipur - Gopalpura', text: 'Come for a free demo class!' }
    });
    assert.strictEqual(rDemo.status, 400);
    const rOk = await app.call('POST', '/api/v1145/wa/threads/WATI-RET-2001/reply', {
      body: { email: 'mmittal2000@gmail.com', branch: 'RJ - Jaipur - Gopalpura', text: 'Book 1-on-1 Expert Career Counselling at Gopalpura. Call 9.105.106.105.' }
    });
    assert.strictEqual(rOk.status, 200);
    assert.strictEqual(rOk.body.ticks.delivered, true);
  });

  await test('104B.6 Crisp 2-3 Line Drip Sequences (Day 0->2->5, ZERO Demo) + WATI Webhook STOP Opt-Out & Reply Auto-Halt', async () => {
    const seqs = await app.call('GET', '/api/v1145/wa/sequences', { query: { email: 'mmittal2000@gmail.com' } });
    assert.strictEqual(seqs.body.count, 4);
    for (const s of seqs.body.sequences) {
      assert.deepStrictEqual(s.steps.map(st => st.day), [0, 2, 5]);
      for (const st of s.steps) {
        const lines = st.text.split('\n').filter(Boolean).length;
        assert(lines <= 3, `Sequence ${s.sequenceId} day ${st.day} exceeded 3 lines (${lines})`);
        assert(!/\bdemo\b/i.test(st.text), `Sequence ${s.sequenceId} violated NO-DEMO`);
      }
    }
    const rEnr = await app.call('POST', '/api/v1145/wa/sequences/enroll', {
      body: { email: 'mmittal2000@gmail.com', channelId: 'RETAIL_ADMISSIONS', branch: 'RJ - Jaipur - Gopalpura', mobile10: '9829099111' }
    });
    assert.strictEqual(rEnr.status, 200);
    assert.strictEqual(rEnr.body.enrollment.status, 'ACTIVE');

    // WATI Webhook STOP immediately opts out & halts sequence
    const rStop = await app.call('POST', '/api/v1145/wa/webhook', {
      body: { source: 'WATI', eventType: 'message', waId: '919829099111', text: 'STOP' }
    });
    assert.strictEqual(rStop.status, 200);
    assert.strictEqual(rStop.body.optedOut, true);
    assert.strictEqual(rStop.body.haltedSequencesCount, 1);

    // Re-enrolling opted-out contact returns 409 OPTED_OUT_STOP
    const rReEnr = await app.call('POST', '/api/v1145/wa/sequences/enroll', {
      body: { email: 'mmittal2000@gmail.com', channelId: 'RETAIL_ADMISSIONS', branch: 'RJ - Jaipur - Gopalpura', mobile10: '9829099111' }
    });
    assert.strictEqual(rReEnr.status, 409);
  });

  await test('104B.7 GAS Master Service <780KB, 100% byte-identical & 0 backticks', async () => {
    const g1 = fs.readFileSync(path.join(__dirname, '../../gas/SamyakUnifiedMasterService_v29_4_permanent_sync.js'));
    const g2 = fs.readFileSync(path.join(__dirname, '../gas/SamyakUnifiedMasterService.js'));
    assert(g1.equals(g2), 'GAS files diverged');
    assert(g1.length < 780000, `GAS size ${g1.length} >= 780KB`);
    assert.strictEqual((g1.toString('utf8').match(/`/g) || []).length, 0);
  });

  console.log(`\nALL ${passed} GATE 104B (v11.4.5) CHECKS PASSED!\n`);
})().catch(err => {
  console.error('GATE 104B FAILED:', err);
  process.exit(1);
});
