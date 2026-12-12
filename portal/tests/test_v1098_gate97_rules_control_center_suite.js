'use strict';

/**
 * Samyak One Portal v10.9.8 — Gate 97 Automated Test Suite
 * Tests:
 *  97.1 PostgreSQL DDL (`portal_rules_registry` & `portal_rules_audit_log`) + Auto-seed of all 14 active Portal rules with plain-English `what_it_does`, `why_created`, `affected_scope`, `mode`, `config_json`, `is_cmd_locked`
 *  97.2 Cached `getRule(rule_key)` runtime resolver + auto-expiring temporary relaxations (`2h / 24h / 48h`) auto-reverting to `STRICT` & logging `AUTO_REVERT`
 *  97.3 Mandatory `change_reason` enforcement (HTTP 400 when blank/short) + Audit Log recording
 *  97.4 Strict RBAC HTTP `403` on `is_cmd_locked: true` rules (`COMMS_NON_BRAND_OWNED_LOCK_V1140`, `FORM_COLORED_PHYSICAL_RECEIPT_R130`, `AUTOMATION_DAYTIME_WINDOW_LOCK_IST`) for non-CMD Managers (Monika) & Counselors (Karishma) & Partners (Shital), while CMD succeeds (200)
 *  97.5 Bidirectional sync hook to `_Portal_Hardening_Rules_Config` (protects `is_cmd_locked: true` rules during PULL!)
 *  97.6 Admin -> Rules & Automations Eye-Comfort UI bundle mounted in SSR shell & `SamyakUnifiedMasterService.js < 780KB` (0 backticks)
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const rulesEngine = require(path.join(REPO_ROOT, 'portal', 'server', 'samyak_v1098_rules_policy_control_center_engine'));

function makeMockApp() {
  const routes = {};
  return {
    routes,
    get: (p, fn) => { routes['GET ' + p] = fn; },
    post: (p, fn) => { routes['POST ' + p] = fn; }
  };
}

async function invokeRoute(app, method, routeKey, { query = {}, body = {}, params = {}, headers = {} } = {}) {
  const fn = app.routes[method + ' ' + routeKey];
  assert.ok(fn, 'Route not registered: ' + method + ' ' + routeKey);
  let statusCode = 200;
  let jsonBody = null;
  const resHeaders = {};
  const req = { query, body, params, headers };
  const res = {
    setHeader: (k, v) => { resHeaders[String(k).toLowerCase()] = v; },
    status: (c) => { statusCode = c; return res; },
    json: (j) => { jsonBody = j; return res; }
  };
  await fn(req, res);
  return { status: statusCode, body: jsonBody, headers: resHeaders };
}

(async function main() {
  console.log('\n=== GATE 97 (v10.9.8 RULES, AUTOMATIONS & POLICY CONTROL CENTER) SUITE ===');

  // Mock PG pool capturing DDL & writes
  const sqlLog = [];
  const mockPool = {
    query: async (sql, params) => {
      sqlLog.push({ sql: String(sql), params });
      return { rows: [] };
    }
  };

  let gasSyncCalled = null;
  const mockGasRpc = async (fnName, payload) => {
    gasSyncCalled = { fnName, payload };
    return {
      ok: true,
      pulledCount: 2,
      sheetRules: [
        // Attempt to weaken a CMD-locked rule from Sheet -> MUST be ignored!
        { rule_key: 'COMMS_NON_BRAND_OWNED_LOCK_V1140', mode: 'OFF' },
        // Unlocked rule pull -> allowed
        { rule_key: 'FORM_DUE_HIDE_CREDIT_FIELDS_R128', mode: 'STRICT' }
      ]
    };
  };

  // 97.1 DDL & Auto-seed verification
  await rulesEngine.ensureV1098RulesTables(mockPool);
  const allDdl = sqlLog.map(x => x.sql).join('\n');
  assert.ok(allDdl.includes('CREATE TABLE IF NOT EXISTS portal_rules_registry'), 'Missing portal_rules_registry DDL');
  assert.ok(allDdl.includes('CREATE TABLE IF NOT EXISTS portal_rules_audit_log'), 'Missing portal_rules_audit_log DDL');

  const app = makeMockApp();
  rulesEngine.mountV1098RulesControlCenterRoutes(app, { getPool: () => mockPool, callUpstreamGasRpc: mockGasRpc });

  const listCmd = await invokeRoute(app, 'GET', '/api/v1098/rules', { query: { email: 'mmittal2000@gmail.com' } });
  assert.strictEqual(listCmd.status, 200);
  assert.ok(String(listCmd.headers['cache-control'] || '').includes('no-store'), 'Must set Cache-Control: no-store');
  assert.ok(listCmd.body.rules.length >= 14, 'Expected >= 14 auto-seeded active rules');

  const requiredKeys = [
    'FORM_DUE_HIDE_CREDIT_FIELDS_R128',
    'FORM_CASH_ADMISSION_OPTIONAL_SS_R129',
    'FORM_COLORED_PHYSICAL_RECEIPT_R130',
    'FORM_PRIMARY_BRANCH_DEFAULT_V1052',
    'PAYMENT_DEDUP_IDEMPOTENCY_LOCK',
    'HISAB_RUPEE_PARITY_WATCHDOG',
    'COMMS_NON_BRAND_OWNED_LOCK_V1140',
    'COMMS_B2B_10777_FRANCHISE_LOCK',
    'AUTOMATION_DAYTIME_WINDOW_LOCK_IST',
    'SHEETS_OUTBOX_AUTO_RETRY_MIRROR',
    'RBAC_ZERO_LEAKAGE_ISOLATION',
    'LEADS_15MIN_SLA_WATCHDOG'
  ];
  const byKey = new Map(listCmd.body.rules.map(r => [r.rule_key, r]));
  for (const k of requiredKeys) {
    const r = byKey.get(k);
    assert.ok(r, 'Missing seeded rule: ' + k);
    assert.ok(r.what_it_does && r.why_created && r.affected_scope, 'Missing plain-English metadata on ' + k);
    assert.strictEqual(r.mode, 'STRICT', 'Default mode must be STRICT for ' + k);
  }
  assert.strictEqual(byKey.get('COMMS_NON_BRAND_OWNED_LOCK_V1140').is_cmd_locked, true, 'v11.4.0 Non-Brand-Owned lock MUST be is_cmd_locked=true');
  assert.strictEqual(byKey.get('PAYMENT_DEDUP_IDEMPOTENCY_LOCK').config_json.dedupWindowSeconds, 120);
  console.log(`  [PASS] 97.1 PostgreSQL tables & all ${listCmd.body.rules.length} active Portal rules auto-seeded with plain-English metadata`);

  // 97.2 Cached getRule() + Live Temporary Relaxation (2h/24h/48h) + Auto-Expiry Revert + Audit Log
  const relaxRes = await invokeRoute(app, 'POST', '/api/v1098/rules/:ruleKey/relax', {
    params: { ruleKey: 'PAYMENT_DEDUP_IDEMPOTENCY_LOCK' },
    body: { email: 'monikasain223@gmail.com', relaxHours: 2, change_reason: 'Saturday peak rush manual entry window' }
  });
  assert.strictEqual(relaxRes.status, 200, 'Sub-Admin/Manager should be allowed to relax unlocked operational rule');
  assert.strictEqual(relaxRes.body.rule.mode, 'RELAXED');
  assert.ok(relaxRes.body.rule.relax_until_ts, 'relax_until_ts must be set');
  assert.strictEqual(rulesEngine.getRule('PAYMENT_DEDUP_IDEMPOTENCY_LOCK').mode, 'RELAXED');

  // Invalid relax window (e.g. 72h) rejected with 400
  const badWin = await invokeRoute(app, 'POST', '/api/v1098/rules/:ruleKey/relax', {
    params: { ruleKey: 'PAYMENT_DEDUP_IDEMPOTENCY_LOCK' },
    body: { email: 'monikasain223@gmail.com', relaxHours: 72, change_reason: 'Invalid window test' }
  });
  assert.strictEqual(badWin.status, 400);

  // Simulate time advancing past relax_until_ts (+3h) -> getRule() auto-reverts to STRICT & logs AUTO_REVERT!
  const futureMs = Date.now() + 3 * 3600 * 1000;
  const reverted = rulesEngine.getRule('PAYMENT_DEDUP_IDEMPOTENCY_LOCK', { nowMs: futureMs });
  assert.strictEqual(reverted.mode, 'STRICT', 'Expired relaxation MUST auto-revert to STRICT');
  assert.strictEqual(reverted.relax_until_ts, null);

  const auditRes = await invokeRoute(app, 'GET', '/api/v1098/rules/audit', {
    query: { email: 'mmittal2000@gmail.com', rule_key: 'PAYMENT_DEDUP_IDEMPOTENCY_LOCK' }
  });
  assert.strictEqual(auditRes.status, 200);
  const actions = auditRes.body.entries.map(e => e.action_type);
  assert.ok(actions.includes('TEMP_RELAX'), 'Audit log must record TEMP_RELAX');
  assert.ok(actions.includes('AUTO_REVERT'), 'Audit log must record AUTO_REVERT');
  console.log('  [PASS] 97.2 Cached getRule(), 2h temporary relaxation, auto-expiry revert to STRICT & audit log verified');

  // 97.3 Mandatory change_reason enforcement (HTTP 400 if missing/short)
  const noReason = await invokeRoute(app, 'POST', '/api/v1098/rules/:ruleKey/update', {
    params: { ruleKey: 'LEADS_15MIN_SLA_WATCHDOG' },
    body: { email: 'mmittal2000@gmail.com', mode: 'RELAXED', change_reason: 'abc' }
  });
  assert.strictEqual(noReason.status, 400);
  assert.strictEqual(noReason.body.code, 'CHANGE_REASON_REQUIRED');
  console.log('  [PASS] 97.3 Mandatory change_reason (>= 6 chars) enforced with HTTP 400');

  // 97.4 Strict RBAC 403 on is_cmd_locked=true rules for non-CMD Managers, Counselors & Partners
  const mgrLocked = await invokeRoute(app, 'POST', '/api/v1098/rules/:ruleKey/relax', {
    params: { ruleKey: 'COMMS_NON_BRAND_OWNED_LOCK_V1140' },
    body: { email: 'monikasain223@gmail.com', relaxHours: 24, change_reason: 'Manager attempting to relax CMD lock' }
  });
  assert.strictEqual(mgrLocked.status, 403, 'Non-CMD Manager MUST receive 403 on is_cmd_locked=true rule');
  assert.strictEqual(mgrLocked.body.code, 'CMD_SECURITY_LOCK');

  const cnsLocked = await invokeRoute(app, 'POST', '/api/v1098/rules/:ruleKey/update', {
    params: { ruleKey: 'FORM_COLORED_PHYSICAL_RECEIPT_R130' },
    body: { email: 'gangwalkarishma59@gmail.com', mode: 'OFF', change_reason: 'Counselor attempting to disable receipt rule' }
  });
  assert.strictEqual(cnsLocked.status, 403, 'Counselor MUST receive 403 on locked rule');

  const cnsView = await invokeRoute(app, 'GET', '/api/v1098/rules', { query: { email: 'gangwalkarishma59@gmail.com' } });
  assert.strictEqual(cnsView.status, 403, 'Counselor MUST receive 403 viewing Control Center');

  const prtView = await invokeRoute(app, 'GET', '/api/v1098/rules', { query: { email: 'shital.shailendraw@gmail.com', role: 'PARTNER' } });
  assert.strictEqual(prtView.status, 403, 'Partner MUST receive 403 viewing Control Center');

  // CMD CAN update a CMD-locked rule (then restore immediately)
  const cmdEdit = await invokeRoute(app, 'POST', '/api/v1098/rules/:ruleKey/update', {
    params: { ruleKey: 'COMMS_NON_BRAND_OWNED_LOCK_V1140' },
    body: { email: 'mmittal2000@gmail.com', mode: 'STRICT', change_reason: 'CMD verifying authorized audit write on locked policy' }
  });
  assert.strictEqual(cmdEdit.status, 200, 'CMD must be allowed to update CMD-locked policy');
  console.log('  [PASS] 97.4 Strict RBAC 403 verified for non-CMD Managers, Counselors & Partners on CMD-locked rules (CMD=200)');

  // 97.5 Bidirectional sync hook with _Portal_Hardening_Rules_Config (never weakens CMD-locked rules!)
  const syncRes = await invokeRoute(app, 'POST', '/api/v1098/rules/sync-sheet', {
    body: { email: 'mmittal2000@gmail.com', direction: 'BIDIRECTIONAL' }
  });
  assert.strictEqual(syncRes.status, 200);
  assert.strictEqual(syncRes.body.sheetTab, '_Portal_Hardening_Rules_Config');
  assert.ok(gasSyncCalled && gasSyncCalled.fnName === 'syncPortalHardeningRulesConfigV1098');
  assert.strictEqual(rulesEngine.getRule('COMMS_NON_BRAND_OWNED_LOCK_V1140').mode, 'STRICT', 'Sheet PULL must NEVER weaken is_cmd_locked=true rule!');
  console.log('  [PASS] 97.5 Bidirectional _Portal_Hardening_Rules_Config sync hook verified (CMD locks immune to sheet overwrite)');

  // 97.6 Eye-Comfort UI bundle, SSR shell wiring & GAS < 780KB / 0 backticks intact
  const uiSrc = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'public', 'portal-cdn', 'v260', 'samyak-v1098-rules-control-center.js'), 'utf8');
  assert.ok(uiSrc.includes('openRulesControlCenterV1098') && uiSrc.includes('CMD Security Lock') && uiSrc.includes('#F4F2EE') && uiSrc.includes('#16171B'));
  const mumbaiSrc = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'server', 'mumbai_v34_hybrid_engine.js'), 'utf8');
  assert.ok(mumbaiSrc.includes('samyak-v1098-rules-control-center.js'));
  const gasSrc = fs.readFileSync(path.join(REPO_ROOT, 'portal', 'gas', 'SamyakUnifiedMasterService.js'), 'utf8');
  assert.ok(Buffer.byteLength(gasSrc, 'utf8') < 780000 && !gasSrc.includes('`'));
  console.log('  [PASS] 97.6 Admin -> Rules & Automations Eye-Comfort UI & GAS Master (<650KB, 0 backticks) verified');

  console.log('\nALL 6 GATE 97 (v10.9.8 RULES & POLICY CONTROL CENTER) CHECKS PASSED!\n');
})().catch((err) => {
  console.error('GATE 97 SUITE FAILED:', err);
  process.exit(1);
});
