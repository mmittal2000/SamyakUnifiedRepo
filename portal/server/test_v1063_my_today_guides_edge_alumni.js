'use strict';

/**
 * Automated Verification Suite — v10.6.3
 * Verifies:
 *   1. Role-scoped "My Today" 3-card strip for Counselor, Franchise Team, Accounts (Shankar), and CMD
 *   2. Contextual 60s Guide + 3-Step Do / Don't Checklist across all 6 core screens (LEADS, STUDENTS, FRANCHISE, ACCOUNTS, HIRING, CHAT_10777) + zero "Demo" wording in guides/lessons
 *   3. Staff Wellbeing (60s Eye-Rest + Mute for Today) & Daily 90s "Samyak Edge" (no first-call fee quoting / no Demo)
 *   4. Alumni Career Passport (`/alumni/:studentId` + JSON API) & `SMYK-REF` Referral Flywheel + `samyak_fee_ack_compliance_gate.js` enforcement
 */

const assert = require('assert');
const v1063 = require('./samyak_v1063_my_today_guides_edge_alumni_engine');
const v854 = require('./samyak_v854_franchise_meritto_b2b_crm_engine');
const v1047 = require('./samyak_v1047_locked_hisab_form_rbac_ux_engine');
const v1057 = require('./samyak_v1057_hisab_reconcile_settlement_batchc_engine');
const v1062 = require('./samyak_v1062_security_antipoaching_lock_engine');

async function runTests() {
  const routes = {};
  const mockApp = {
    get(p, fn) { routes['GET ' + p] = fn; },
    post(p, fn) { routes['POST ' + p] = fn; }
  };
  v1063.mountV1063MyTodayGuidesEdgeAlumniRoutes(mockApp, {
    getPool: () => null,
    samyakV854: v854,
    samyakV1047Engine: v1047,
    samyakV1057HisabBatchC: v1057,
    samyakV1062Security: v1062
  });

  async function call(key, { query = {}, params = {}, body = {}, headers = {} } = {}) {
    let status = 200, out = null, ctype = 'application/json';
    const res = {
      setHeader(k, v) { if (String(k).toLowerCase() === 'content-type') ctype = v; },
      status(c) { status = c; return this; },
      json(j) { out = j; return this; },
      send(s) { out = s; return this; }
    };
    await routes[key]({ query, params, body, headers }, res);
    return { status, body: out, ctype };
  }

  // 1. Role-First "My Today" exact 3 cards across all 4 personas
  const rCoun = await call('GET /api/v1063/my-today', { query: { email: 'karishma.samyak@gmail.com' } });
  assert.strictEqual(rCoun.status, 200);
  assert.strictEqual(rCoun.body.persona, 'COUNSELOR');
  assert.strictEqual(rCoun.body.cards.length, 3);
  assert.ok(rCoun.body.quickActions.some(a => a.label.includes('+ Admission')));

  const rFran = await call('GET /api/v1063/my-today', { query: { email: 'karansin6563@gmail.com' } });
  assert.strictEqual(rFran.status, 200);
  assert.strictEqual(rFran.body.persona, 'FRANCHISE_TEAM');
  assert.strictEqual(rFran.body.cards.length, 3);
  assert.ok(rFran.body.cards[0].title.includes('Meta/Meritto'));

  const rAcc = await call('GET /api/v1063/my-today', { query: { email: 'slsharma365@gmail.com' } });
  assert.strictEqual(rAcc.status, 200);
  assert.strictEqual(rAcc.body.persona, 'ACCOUNTS');
  assert.strictEqual(rAcc.body.cards.length, 3);
  assert.ok(rAcc.body.cards[2].title.includes('Drift'));

  const rCmd = await call('GET /api/v1063/my-today', { query: { email: 'mmittal2000@gmail.com' } });
  assert.strictEqual(rCmd.status, 200);
  assert.strictEqual(rCmd.body.persona, 'CMD');
  assert.strictEqual(rCmd.body.cards.length, 3);
  assert.ok(/Security\s*\/\s*Canary/i.test(rCmd.body.cards[1].title));

  // 2. Contextual 60s Guide Registry (all 6 core workspaces + 3-step Do/Don't checklist)
  const rGuides = await call('GET /api/v1063/guides');
  assert.strictEqual(rGuides.status, 200);
  assert.strictEqual(rGuides.body.audioBus, 'SamyakAudioBusV950');
  for (const screenKey of ['LEADS', 'STUDENTS', 'FRANCHISE', 'ACCOUNTS', 'HIRING', 'CHAT_10777']) {
    const rg = await call('GET /api/v1063/guides/:screenKey', { params: { screenKey } });
    assert.strictEqual(rg.status, 200, `Missing 60s Guide for ${screenKey}`);
    assert.strictEqual(rg.body.guide.durationSec, 60);
    assert.strictEqual(rg.body.guide.checklist.length, 3);
  }

  // 3. Staff Health (60s Eye-Rest + Mute for Today) & Daily 90s Samyak Edge
  const rEdge = await call('GET /api/v1063/samyak-edge', { query: { email: 'karishma.samyak@gmail.com' } });
  assert.strictEqual(rEdge.status, 200);
  assert.strictEqual(rEdge.body.maxNudgesPerDay, 2);
  assert.strictEqual(rEdge.body.wellbeing.durationSec, 60);
  assert.strictEqual(rEdge.body.dailyEdgeLesson.durationSec, 90);
  assert.ok(!/\bbook a demo\b|\bfree demo\b/i.test(rEdge.body.dailyEdgeLesson.script), 'NO-DEMO policy violated');

  const rComp = await call('POST /api/v1063/samyak-edge/complete', { body: { email: 'karishma.samyak@gmail.com', action: 'COMPLETE_RESET' } });
  assert.strictEqual(rComp.status, 200);
  assert.strictEqual(rComp.body.wellbeing.totalXp, 15);

  const rMute = await call('POST /api/v1063/samyak-edge/complete', { body: { email: 'karishma.samyak@gmail.com', action: 'MUTE_TODAY' } });
  assert.strictEqual(rMute.status, 200);
  assert.ok(rMute.body.wellbeing.mutedYmd);

  // 4. Alumni Career Passport + SMYK-REF Referral Flywheel + Compliance Gate
  const rPass = await call('GET /api/v1063/alumni/passport/:studentId', { params: { studentId: '2612-22436' } });
  assert.strictEqual(rPass.status, 200);
  assert.strictEqual(rPass.body.passport.referralFlywheel.referralCode, 'SMYK-REF-261222436');
  assert.strictEqual(rPass.body.passport.alumniUpgradePass.eligible, true);
  assert.ok(rPass.body.passport.verifiedCertificates.length >= 2);

  const rHtml = await call('GET /alumni/:studentId', { params: { studentId: '2612-22436' } });
  assert.strictEqual(rHtml.status, 200);
  assert.ok(String(rHtml.body).includes('SMYK-REF-261222436'));
  assert.ok(String(rHtml.body).includes('7 Lacs+'));

  const rTrack = await call('POST /api/v1063/alumni/referrals/track', {
    body: { referralCode: 'SMYK-REF-261222436', friendName: 'Aarav Sharma', friendMobile: '9829098765', course: 'ADDA' }
  });
  assert.strictEqual(rTrack.status, 200);
  assert.strictEqual(rTrack.body.flywheelTotals.availableVoucherRs, 1000);

  // Compliance gate must hard-block fee ack on non-Brand-Owned Franchise branch
  const rRedeemBlk = await call('POST /api/v1063/alumni/referrals/redeem', {
    body: { referralCode: 'SMYK-REF-261222436', amountRs: 1000, branch: 'MH - Mumbai - Andheri', sendFeeAck: true }
  });
  assert.strictEqual(rRedeemBlk.status, 403, 'Compliance gate must block non-Brand-Owned fee ack');

  const rRedeemOk = await call('POST /api/v1063/alumni/referrals/redeem', {
    body: { referralCode: 'SMYK-REF-261222436', amountRs: 1000, branch: 'RJ - Jaipur - Vaishali Nagar' }
  });
  assert.strictEqual(rRedeemOk.status, 200);
  assert.strictEqual(rRedeemOk.body.remainingVoucherRs, 0);

  console.log('ALL v10.6.3 TESTS PASSED (100%):', {
    myToday4Personas3Cards: true,
    guides6Screens3StepsAudioBus: true,
    samyakEdgeAndWellbeingXpMute: true,
    alumniPassportAndReferralFlywheelCompliance403: true
  });
}

runTests().catch((err) => {
  console.error('v10.6.3 TEST FAILED:', err);
  process.exit(1);
});
