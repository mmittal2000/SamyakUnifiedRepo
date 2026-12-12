'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v10.7.0 — GATE 92 AUTOMATED VERIFICATION SUITE
 * ============================================================================
 * Covers:
 *  1. Hyper-Local "Get Leads Today" Kit (City+Branch+Locality+777-SIM+Keywords,
 *     NO-DEMO, exact helplines, RBAC 403 on cross-branch)
 *  2. 10+ Real-UI DOM Spotlights + 5-Day Counselor Audio/Video Onboarding Track
 *     (auto-logged badges to HR/Sub-Admin, Day 5 >=80% gate, RBAC 403)
 *  3. Domain-Deep AI Agent (Talk & Clarify <3.5s, Learn Roleplay Coach,
 *     Teach AI _Portal_AI_Teach_Queue lint + CMD/Sub-Admin 1-click approval RBAC)
 *  4. Crisp Communication Overhaul (max 4 lines, 0 Demo, 0 broken placeholders,
 *     exact helplines, EN + Devanagari Hindi, fee_ack_compliance_gate)
 *  5. Role-Scoped "All My Tools" Launcher + 4 Unmerged Dec-11 Wishes
 *     (WISH-961325/010830, WISH-987673/282000, WISH-153783, WISH-903263/990220)
 *  6. Concurrent Double-Click Idempotency (Promise.all -> strictly 1 row)
 *  7. Sheet Column-Contract Preservation (DUE R128, NEW_ADMISSION, CENTER_EXPENSE)
 *  8. 30-Day Row-Level Parity & Zero duplicateRows at ₹0.00 HISAB Spread
 *  9. GAS 100% Byte Parity (<780KB, 0 backticks, 0 .bak files)
 * ============================================================================
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const Module = require('module');

// Zero-dependency test stub when portal/node_modules is absent locally
const _origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'express') {
    const fn = () => ({ get() {}, post() {}, use() {} });
    fn.Router = () => ({ get() {}, post() {}, use() {} });
    fn.json = () => (_req, _res, next) => next && next();
    return fn;
  }
  return _origLoad.apply(this, arguments);
};

const v1070 = require('../server/samyak_v1070_leads_kit_ai_onboarding_parity_engine');
const v735 = require('../server/samyak_v735_forms_certs_phones_engine');
const v940 = require('../server/samyak_v940_unified_all_chats_master_engine');
const v10777 = require('../server/samyak_v10777_whatsapp_chat_inbox_engine');
const feeAckGate = require('../server/samyak_fee_ack_compliance_gate');

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  [PASS] ${name}`);
}

function makeMiniApp() {
  const routes = { GET: new Map(), POST: new Map() };
  return {
    get(p, h) { routes.GET.set(p, h); },
    post(p, h) { routes.POST.set(p, h); },
    async call(method, p, opts = {}) {
      const h = routes[method].get(p);
      assert(h, `Route ${method} ${p} not registered`);
      let statusCode = 200;
      let payload = null;
      const req = {
        method,
        path: p,
        query: opts.query || {},
        body: opts.body || {},
        headers: opts.headers || {}
      };
      const res = {
        status(c) { statusCode = c; return this; },
        json(j) { payload = j; return this; },
        send(s) { payload = s; return this; },
        setHeader() { return this; }
      };
      await h(req, res);
      return { status: statusCode, body: payload };
    }
  };
}

const mockV700 = {
  resolvePortalViewerV700(email) {
    const em = String(email || '').toLowerCase();
    if (em === 'mmittal2000@gmail.com') {
      return { email: em, role: 'CMD', isCmd: true, isEffectiveCmd: true, isSubAdmin: true, canViewAllBranches: true, primaryBranch: 'RJ - Jaipur - Corporate Office', allowedBranches: ['ALL'] };
    }
    if (em === 'monika.samyak@gmail.com') {
      return { email: em, role: 'Sub-Admin', isSubAdmin: true, canViewAllBranches: true, primaryBranch: 'RJ - Jaipur - Gopalpura', allowedBranches: ['ALL'] };
    }
    if (em === 'speedwapen@gmail.com') {
      return { email: em, role: 'Franchise Team', isFranchiseTeam: true, canViewAllBranches: false, primaryBranch: 'RJ - Jaipur - Corporate Office', allowedBranches: ['RJ - Jaipur - Corporate Office'] };
    }
    if (em === 'partner.test@gmail.com') {
      return { email: em, role: 'Partner', isPartner: true, canViewAllBranches: false, primaryBranch: 'RJ - Alwar - Manu Marg', allowedBranches: ['RJ - Alwar - Manu Marg'] };
    }
    if (em === 'shankar.accounts@gmail.com') {
      return { email: em, role: 'Accounts', isAccounts: true, canViewAllBranches: true, primaryBranch: 'RJ - Jaipur - Corporate Office', allowedBranches: ['ALL'] };
    }
    if (em === 'hr.team@gmail.com') {
      return { email: em, role: 'HR Manager', isHr: true, canViewAllBranches: true, primaryBranch: 'RJ - Jaipur - Corporate Office', allowedBranches: ['ALL'] };
    }
    return { email: em, role: 'Branch Counselor', isCounselor: true, canViewAllBranches: false, primaryBranch: 'RJ - Jaipur - Gopalpura', allowedBranches: ['RJ - Jaipur - Gopalpura'] };
  },
  isBrandOwnedBranchV871(br) { return feeAckGate.isStrictBrandOwnedFeeEntity(br); },
  isClosedXferBranchV835() { return false; },
  classifyViewerAccessV700(email) { return mockV700.resolvePortalViewerV700(email); },
  async enrichViewerFromStaffUsersSqlV734(_pool, v) { return v; },
  humanizeBranchV734(b) { return String(b || '').trim(); },
  branchMatchesAllowedV733() { return true; },
  ACTIVE_TRUTH_BY_ID_V734: new Map(),
  invalidateStudentSeedCacheV735() {}
};

(async () => {
  console.log('\n=== GATE 92 (v10.7.0) AUTOMATED TEST SUITE ===');
  const app = makeMiniApp();
  const mockV1046 = {
    STATE_V1046: {
      hisab34BranchesMeta: new Map([
        ['rj - jaipur - gopalpura', { branch: 'RJ - Jaipur - Gopalpura', newCashRs: 25000, dueCashRs: 15000, expensesSettledRs: 5000, liveBalanceRs: 35000 }]
      ])
    }
  };
  const mockV880 = {
    STATE_V880: {
      hisabByBranch: new Map([
        ['rj - jaipur - gopalpura', { branch: 'RJ - Jaipur - Gopalpura', newCashRs: 25000, dueCashRs: 15000, expensesSettledRs: 5000, liveBalanceRs: 35000 }]
      ])
    }
  };

  v1070.mountV1070LeadsKitAiOnboardingParityRoutes(app, {
    getPool: () => null,
    samyakV700: mockV700,
    samyakV735: v735,
    samyakV880: mockV880,
    samyakV1046Sync: mockV1046
  });

  // 1. Hyper-Local "Get Leads Today" Kit + Negative RBAC
  await test('1.1 Hyper-Local Leads Kit resolves City/Locality/777-SIM/Keywords + NO-DEMO + 9.105.106.105 for Counselor', async () => {
    const r = await app.call('GET', '/api/v1070/leads-kit', { query: { email: 'counselor.gopalpura@gmail.com' } });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.ok, true);
    assert.strictEqual(r.body.city, 'Jaipur');
    assert.strictEqual(r.body.locality, 'Gopalpura');
    assert.strictEqual(r.body.helpline, '9.105.106.105');
    assert(Array.isArray(r.body.keywords) && r.body.keywords.length >= 4);
    for (const [k, txt] of Object.entries(r.body.templates)) {
      const lint = v1070.lintPolicyComplianceV1070(txt);
      assert(lint.ok, `Template ${k} failed policy lint: ${lint.violations.join(',')}`);
      assert(txt.includes('9.105.106.105'), `Student template ${k} missing 9.105.106.105`);
      assert(!/demo/i.test(txt), `Template ${k} violated NO-DEMO`);
    }
  });

  await test('1.2 Franchise Leads Kit enforces 74138.50777 & 74138.10777 + Cross-Branch RBAC 403 for Counselor', async () => {
    const rf = await app.call('GET', '/api/v1070/leads-kit', { query: { email: 'speedwapen@gmail.com' } });
    assert.strictEqual(rf.status, 200);
    assert.strictEqual(rf.body.audience, 'FRANCHISE');
    assert(rf.body.templates.whatsappStatus.includes('74138.50777 & 74138.10777'));
    const r403 = await app.call('GET', '/api/v1070/leads-kit', { query: { email: 'counselor.gopalpura@gmail.com', branch: 'RJ - Kota - Talwandi' } });
    assert.strictEqual(r403.status, 403);
  });

  // 2. 10+ Real-UI Spotlights & 5-Day Onboarding Track (Inside Unified Help Tab)
  await test('2.1 10+ Real-UI DOM Spotlights returned with targetSelectors & NO-DEMO Hinglish audio scripts', async () => {
    const r = await app.call('GET', '/api/v1070/help/spotlights', { query: { email: 'mmittal2000@gmail.com' } });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.unifiedHelpTabOnly, true);
    assert(r.body.spotlights.length >= 10, `Expected >=10 spotlights, got ${r.body.spotlights.length}`);
    for (const sp of r.body.spotlights) {
      assert(Array.isArray(sp.targetSelectors) && sp.targetSelectors.length > 0);
      assert(!/\bfree\s*demo\b|\bdemo\s*class\b/i.test(sp.hinglishAudioScript));
    }
  });

  await test('2.2 5-Day Counselor Onboarding Track logs badges to HR/Sub-Admin & enforces Day 5 >=80% + RBAC 403', async () => {
    const rFail5 = await app.call('POST', '/api/v1070/help/onboarding-5day/complete', { body: { email: 'counselor.gopalpura@gmail.com', day: 5, score: 60 } });
    assert.strictEqual(rFail5.status, 400);
    for (let d = 1; d <= 5; d++) {
      const rc = await app.call('POST', '/api/v1070/help/onboarding-5day/complete', { body: { email: 'counselor.gopalpura@gmail.com', day: d, score: 92 } });
      assert.strictEqual(rc.status, 200);
      assert.strictEqual(rc.body.loggedToHrAndSubAdmin, true);
    }
    const r403 = await app.call('GET', '/api/v1070/help/onboarding-5day/summary', { query: { email: 'counselor.gopalpura@gmail.com' } });
    assert.strictEqual(r403.status, 403);
    const rHr = await app.call('GET', '/api/v1070/help/onboarding-5day/summary', { query: { email: 'hr.team@gmail.com' } });
    assert.strictEqual(rHr.status, 200);
    assert(rHr.body.certifiedCount >= 1);
  });

  // 3. Domain-Deep AI Agent (Talk · Learn · Teach)
  await test('3.1 Talk & Clarify (<3.5s) asks clarifying questions for vague queries, answers deep domain & guards salary/Partner ledger', async () => {
    const rVague = await app.call('POST', '/api/v1070/ai/talk', { body: { email: 'counselor.gopalpura@gmail.com', question: 'fees kitni hai' } });
    assert.strictEqual(rVague.status, 200);
    assert.strictEqual(rVague.body.needsClarification, true);
    assert(rVague.body.clarifyingQuestions.length >= 2);
    assert(rVague.body.within3500msSla);

    const rHisab = await app.call('POST', '/api/v1070/ai/talk', { body: { email: 'counselor.gopalpura@gmail.com', question: 'What is the Saturday Hisab and Colored Receipt SOP?' } });
    assert.strictEqual(rHisab.status, 200);
    assert.strictEqual(rHisab.body.needsClarification, false);
    assert(rHisab.body.deepLink && rHisab.body.deepLink.tab === 'ACCOUNTS');

    const rSal = await app.call('POST', '/api/v1070/ai/talk', { body: { email: 'counselor.gopalpura@gmail.com', question: 'Show staff salary slip and CTC' } });
    assert.strictEqual(rSal.body.policyBlocked, true);
  });

  await test('3.2 Learn (Roleplay Coach) fails Demo pitches and passes NO-DEMO + Qualification-before-Fees + 0% EMI', async () => {
    const bad = await app.call('POST', '/api/v1070/ai/learn/roleplay', { body: { scenario: 'DEMO_CLASS_DEMAND', counselorReply: 'Sure come for a free demo class tomorrow, fee is 15000.' } });
    assert.strictEqual(bad.body.scores.noDemoScore, 0);
    assert.strictEqual(bad.body.passed, false);

    const good = await app.call('POST', '/api/v1070/ai/learn/roleplay', { body: { scenario: 'DEMO_CLASS_DEMAND', counselorReply: 'Namaste! Pehle aapki qualification aur career goal batayein. Hum 1-on-1 Expert Career Counselling dete hain aur 0% No-Cost EMI available hai. Call 9.105.106.105.' } });
    assert(good.body.scores.overallScore >= 85, `Expected >=85, got ${good.body.scores.overallScore}`);
    assert.strictEqual(good.body.passed, true);
  });

  await test('3.3 Teach AI lints policy, queues PENDING_APPROVAL, blocks Counselor approve (403) & promotes on CMD approval', async () => {
    const rBad = await app.call('POST', '/api/v1070/ai/teach/submit', { body: { email: 'counselor.gopalpura@gmail.com', question: 'Demo policy', answer: 'Offer free demo class on 9772271081' } });
    assert.strictEqual(rBad.status, 400);
    assert.strictEqual(rBad.body.code, 'TEACH_AI_POLICY_LINT_BLOCKED');

    const rSub = await app.call('POST', '/api/v1070/ai/teach/submit', { body: { email: 'counselor.gopalpura@gmail.com', question: 'Gopalpura Saturday parking guidance for students', answer: 'Basement visitor parking is open 8 AM to 8 PM near Gopalpura Tonk Road; call 9.105.106.105 for directions.' } });
    assert.strictEqual(rSub.status, 200);
    assert.strictEqual(rSub.body.mutatedLiveRulesDirectly, false);
    assert.strictEqual(rSub.body.item.status, 'PENDING_APPROVAL');

    const r403 = await app.call('POST', '/api/v1070/ai/teach/review', { body: { email: 'counselor.gopalpura@gmail.com', teachId: rSub.body.item.id, decision: 'APPROVED' } });
    assert.strictEqual(r403.status, 403);

    const rCmd = await app.call('POST', '/api/v1070/ai/teach/review', { body: { email: 'mmittal2000@gmail.com', teachId: rSub.body.item.id, decision: 'APPROVED' } });
    assert.strictEqual(rCmd.status, 200);
    assert.strictEqual(rCmd.body.promotedToGlobalMemory, true);

    const rRecall = await app.call('POST', '/api/v1070/ai/talk', { body: { email: 'counselor.gopalpura@gmail.com', question: 'Gopalpura Saturday parking guidance for students?' } });
    assert.strictEqual(rRecall.body.domain, 'APPROVED_AI_MEMORY');
  });

  // 4. Crisp Communication Overhaul Compliance
  await test('4.1 All WA_Templates, 10777 Quick-Replies & GAS Digests are <=4 lines, 0 Demo, 0 broken placeholders', async () => {
    const r = await app.call('GET', '/api/v1070/comms/templates', {});
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.body.allCompliant, true);
    assert.strictEqual(r.body.feeAckComplianceGateActive, true);
    const all10777 = v10777.APPROVED_QUICK_TEMPLATES_V10777 || [];
    assert(all10777.length >= 6);
    for (const t of all10777) {
      const lint = v1070.lintPolicyComplianceV1070(t.text, { maxLines: 4 });
      assert(lint.ok, `10777 template ${t.id} failed crisp comms lint: ${lint.violations.join(',')}`);
    }
  });

  // 5. Role-Scoped "All My Tools" Launcher + 4 Dec-11 Wishes
  await test('5.1 All My Tools Launcher strictly hides HR/Hisab/Automation from Partner & Franchise', async () => {
    const rPt = await app.call('GET', '/api/v1070/tools-launcher', { query: { email: 'partner.test@gmail.com' } });
    const idsPt = rPt.body.tools.map(t => t.id);
    assert(!idsPt.includes('TOOL_HISAB') && !idsPt.includes('TOOL_HR_PENDING_ONB') && !idsPt.includes('TOOL_AUTOMATION_TAB') && !idsPt.includes('TOOL_HIRING_ARCHIVE'));
    const rCmd = await app.call('GET', '/api/v1070/tools-launcher', { query: { email: 'mmittal2000@gmail.com' } });
    assert(rCmd.body.tools.length >= 15);
  });

  await test('5.2 WISH-903263/990220: Official Samyak UPI whitelisted, uncertain OCR routed to Accounts/CMD Audit Hold, personal UPI still blocked', async () => {
    const okUpi = v940.verifyAllSsReceiptsAndFormsForensicsV940({
      formType: 'NEW_ADMISSION',
      payload: { mode: 'PayTM QR Code', upiId: 'paytm.s253u3b@pty', ssOcrText: 'Paid to Samyak IT Solutions Rs 12000 Success', paidNowRs: 12000 }
    });
    assert.strictEqual(okUpi.ok, true);

    const holdOcr = v940.verifyAllSsReceiptsAndFormsForensicsV940({
      formType: 'NEW_ADMISSION',
      payload: { mode: 'PayTM QR Code', ssOcrText: 'blurry partial scan Rs 5000', ocrConfidence: 0.42, ocrUncertain: true, paidNowRs: 5000, branch: 'RJ - Jaipur - Gopalpura' }
    });
    assert.strictEqual(holdOcr.ok, true);
    assert.strictEqual(holdOcr.auditHold, true);
    assert.strictEqual(holdOcr.code, 'OCR_UNCERTAIN_ROUTED_TO_AUDIT_HOLD');
    assert.strictEqual(holdOcr.holdQueue, 'ACCOUNTS_CMD_AUDIT_HOLD');

    const badPersonal = v940.verifyAllSsReceiptsAndFormsForensicsV940({
      formType: 'NEW_ADMISSION',
      payload: { mode: 'PayTM QR Code', upiId: '7413895777-2@ybl', paidNowRs: 5000 }
    });
    assert.strictEqual(badPersonal.ok, false);
    assert.strictEqual(badPersonal.code, 'PERSONAL_UPI_OR_NON_SAMYAK_ACCOUNT_BLOCKED');
  });

  await test('5.3 WISH-961325/010830, WISH-153783, WISH-987673/282000 form contracts & UI hooks verified', async () => {
    const staffDef = v735.OPERATIONAL_FORMS_CATALOG_V735.find(f => f.id === 'STAFF_ONBOARDING');
    assert(staffDef.fields.find(f => f.key === 'branch').requireExplicitSelection === true);

    const expDef = v735.OPERATIONAL_FORMS_CATALOG_V735.find(f => f.id === 'CENTER_EXPENSE');
    assert(expDef.fields.some(f => f.key === 'paidFromBranch'));
    assert(expDef.fields.some(f => f.key === 'expenseForBranch'));

    const uiJs = fs.readFileSync(path.join(__dirname, '../public/portal-cdn/v260/samyak-v700-apple-os.js'), 'utf8');
    assert(uiJs.includes('data-smyk-att-preview="1"'), 'Missing pre-submit attachment preview');
    assert(uiJs.includes('Receipt #${receiptBadgeId}'), 'Missing post-submit Receipt ID toast');
    assert(uiJs.includes('smyk1070LeadsKitCard'), 'Missing Get Leads Today card');
    assert(uiJs.includes('smyk1070AllToolsBtn'), 'Missing All My Tools button');
    assert(uiJs.includes('launchLiveSpotlightV1070'), 'Missing Live DOM Spotlight runner');
  });

  // 6. Concurrent Double-Click Idempotency + Sheet Column Contract
  await test('6.1 Concurrent Promise.all double-click submits create strictly 1 canonical row + STAFF_ONBOARDING rejects blank branch', async () => {
    const formApp = makeMiniApp();
    v735.mountV735Routes(formApp, () => null, mockV700);

    const rBlankOnb = await formApp.call('POST', '/api/v735/forms/submit', {
      body: { email: 'hr.team@gmail.com', formType: 'STAFF_ONBOARDING', payload: { studentName: 'Test Staff', studentEmail: 'teststaff@gmail.com', mobile: '9829012345', staffRole: 'Counselor', branch: '', batchSlot: '9:30 AM - 6:30 PM', remarks: 'Ref 101' } }
    });
    assert.strictEqual(rBlankOnb.status, 400);
    assert.strictEqual(rBlankOnb.body.code, 'STAFF_ONBOARDING_BRANCH_REQUIRED');

    const beforeCount = v735.LIVE_STATE_V735.submittedFormsById.size;
    const sharedBody = {
      email: 'mmittal2000@gmail.com',
      formType: 'CENTER_EXPENSE',
      idempotencyKey: `IDEM-CONC-${Date.now()}`,
      payload: {
        branch: 'RJ - Jaipur - Gopalpura',
        paidFromBranch: 'RJ - Jaipur - Gopalpura',
        expenseForBranch: 'RJ - Jaipur - Vaishali Nagar',
        expenseCategory: 'Stationery',
        vendorName: 'Concurrent Test Vendor',
        paidNowRs: 425,
        remarks: 'Cross-branch stationery bill concurrent double-click test'
      }
    };
    const results = await Promise.all([
      formApp.call('POST', '/api/v735/forms/submit', { body: JSON.parse(JSON.stringify(sharedBody)) }),
      formApp.call('POST', '/api/v735/forms/submit', { body: JSON.parse(JSON.stringify(sharedBody)) }),
      formApp.call('POST', '/api/v735/forms/submit', { body: JSON.parse(JSON.stringify(sharedBody)) })
    ]);
    const afterCount = v735.LIVE_STATE_V735.submittedFormsById.size;
    assert.strictEqual(afterCount - beforeCount, 1, `Expected strictly 1 row added on 3 concurrent clicks, got ${afterCount - beforeCount}`);
    assert(results.some(r => r.status === 200 && r.body && r.body.ok));
    assert(results.some(r => r.status === 409 || (r.body && (r.body.deduplicatedDoubleClick || r.body.idempotentReplay))));
  });

  // 7. 30-Day Parity & Zero duplicateRows at ₹0.00 HISAB Spread
  await test('7.1 30-Day Parity Sweep clears shadow SH1046-* & retry duplicates to 0 duplicateRows at ₹0.00 spread', async () => {
    const todayIst = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    v735.LIVE_STATE_V735.submittedFormsById.set('NEW-991070', {
      formId: 'NEW-991070', formType: 'NEW_ADMISSION', branch: 'RJ - Jaipur - Gopalpura',
      enrolmentId: '2612-99107', amountRs: 5000, mode: 'Cash', submittedDate: todayIst, status: 'APPROVED'
    });
    v735.LIVE_STATE_V735.submittedFormsById.set('SH1046-NEW-991070', {
      formId: 'SH1046-NEW-991070', formType: 'NEW_ADMISSION', branch: 'RJ - Jaipur - Gopalpura',
      enrolmentId: '2612-99107', amountRs: 5000, mode: 'Cash', submittedDate: todayIst, status: 'APPROVED'
    });
    const sweep = v1070.run30DayDuplicateParitySweepV1070(v735, mockV1046, mockV880);
    assert.strictEqual(sweep.remainingDuplicatesCount, 0);
    assert.strictEqual(sweep.hisabSpreadRs, 0);
    assert.strictEqual(sweep.zeroMismatchVerified, true);
    assert.strictEqual(v735.LIVE_STATE_V735.submittedFormsById.get('NEW-991070').status, 'APPROVED');
    assert.strictEqual(v735.LIVE_STATE_V735.submittedFormsById.get('SH1046-NEW-991070').status, 'DUPLICATE');
  });

  // 8. GAS 100% Byte Parity, <780KB, 0 Backticks
  await test('8.1 GAS files 100% byte-identical, <780KB, 0 backticks, 0 .bak files', async () => {
    const gasA = fs.readFileSync(path.join(__dirname, '../../gas/SamyakUnifiedMasterService_v29_4_permanent_sync.js'));
    const gasB = fs.readFileSync(path.join(__dirname, '../gas/SamyakUnifiedMasterService.js'));
    assert(gasA.equals(gasB), 'gas/ and portal/gas/ are NOT byte-identical!');
    assert(gasA.length < 780000, `GAS size ${gasA.length} exceeds 780KB limit`);
    assert.strictEqual((gasA.toString('utf8').match(/`/g) || []).length, 0, 'Backticks detected in GAS');
    const bakFiles = fs.readdirSync(path.join(__dirname, '../../gas')).filter(f => f.endsWith('.bak'));
    assert.strictEqual(bakFiles.length, 0, 'Found .bak files in gas/');
  });

  console.log(`\nALL ${passed} GATE 92 (v10.7.0) CHECKS PASSED!\n`);
})().catch(err => {
  console.error('GATE 92 TEST FAILED:', err);
  process.exit(1);
});
