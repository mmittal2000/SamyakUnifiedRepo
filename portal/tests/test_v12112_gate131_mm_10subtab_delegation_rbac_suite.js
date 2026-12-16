'use strict';
/**
 * Gate 131 (v12.1.12) — "👑 MM" 10-Subtab Executive Hub (CMD ONLY) +
 * Strict Property/Bills-Only Delegation for Zahid, Rakesh & Shankar
 */
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const path = require('path');
const express = require('express');

const v970Mm = require('../server/samyak_v970_mm_private_command_and_assets_engine');
const v1002Life = require('../server/samyak_v1002_mm_complete_life_os_engine');
const v1211Hub = require('../server/samyak_v1211_cmd_personal_hub_engine');
const v1214Mob = require('../server/samyak_v1214_mobile_app_attendance_engine');

const ROOT = path.resolve(__dirname, '..', '..');

const CMD = 'mmittal2000@gmail.com';
const ZAHID = 'khanmdzahid@gmail.com';
const SHANKAR = 'slsharma365@gmail.com';
const RAKESH = 'rklodi95@gmail.com';
const ADMIN = 'monikasain223@gmail.com';
const COUNSELOR = 'rakhi.sharma.samyak@gmail.com';
const FRANCHISE = 'arpita.johary@gmail.com';

const ALL_10_SUBTABS = [
  'PA_DESK',
  'BANKING_READONLY',
  'BILLS_HUB',
  'ASSETS',
  'HEALTH',
  'DOCS_VAULT',
  'WEALTH_TAX_NOMINEES',
  'LIFESTYLE_TRAVEL_AMC',
  'COMMAND_HUB',
  'ROLE_ACCESS_ACL'
];
const RESTRICTED_FOR_DELEGATES = [
  'PA_DESK',
  'BANKING_READONLY',
  'BILLS_HUB',
  'HEALTH',
  'DOCS_VAULT',
  'WEALTH_TAX_NOMINEES',
  'LIFESTYLE_TRAVEL_AMC',
  'COMMAND_HUB',
  'ROLE_ACCESS_ACL'
];

function reqJson(port, method, urlPath, bodyObj = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? Buffer.from(JSON.stringify(bodyObj), 'utf8') : null;
    const req = http.request({
      host: '127.0.0.1',
      port,
      method,
      path: urlPath,
      headers: Object.assign(
        payload ? { 'Content-Type': 'application/json', 'Content-Length': String(payload.length) } : {},
        headers
      )
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_e) {}
        resolve({ status: res.statusCode, headers: res.headers, text, json });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

(async function runGate131() {
  console.log('=== Gate 131 (v12.1.12 "👑 MM" 10-Subtab Hub & Delegation RBAC) Suite ===');

  const app = express();
  app.use(express.json({ limit: '5mb' }));
  v970Mm.mountV970MmRoutes(app, { getPool: () => null });
  v1002Life.mountV1002MmLifeOsRoutes(app, { getPool: () => null, samyakV970Mm: v970Mm });
  v1211Hub.mountV1211CmdPersonalHubRoutes(app, { getPool: () => null });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;

  try {
    // 1. CMD (MM_OWNER) full 10-subtab access + exact Rent Roll ₹2,01,190/mo + EMI ₹3,38,589/mo + 0 [object Object]
    const rCmd = await reqJson(port, 'GET', `/api/v1210/mm/hub?email=${CMD}&realEmail=${CMD}`);
    assert.strictEqual(rCmd.status, 200, 'CMD must get 200 on /api/v1210/mm/hub');
    assert.strictEqual(rCmd.json.brandLabel, '👑 MM');
    assert.strictEqual(rCmd.json.viewer.tier, 'MM_OWNER');
    assert.deepStrictEqual(rCmd.json.subtabs.map((t) => t.id), ALL_10_SUBTABS, 'CMD must receive all 10 sub-tabs');
    assert.strictEqual(rCmd.json.summary.totalMonthlyRentInr, 201190, 'Rent Roll must equal ₹2,01,190/mo');
    assert.strictEqual(rCmd.json.summary.totalMonthlyEmiInr, 338589, 'EMI Calendar must equal ₹3,38,589/mo');
    assert.strictEqual(rCmd.json.subtabsData.BILLS_HUB.totalSlots, 98, 'Universal Bills must have 98 slots');
    assert.strictEqual(rCmd.json.subtabsData.DOCS_VAULT.digiLockerFolder, 'MM_DigiLocker_And_Identity_Vault');
    assert.strictEqual(rCmd.json.subtabsData.DOCS_VAULT.billsWarrantiesFolder, 'MM_All_Bills_And_Warranties_Vault');
    assert.strictEqual(rCmd.json.subtabsData.WEALTH_TAX_NOMINEES.taxPackFolder, 'MM_Tax_And_CA_Pack_FY26_27');
    assert(!rCmd.text.includes('[object Object]'), 'Serialized MM hub payload must have ZERO [object Object]');
    for (const subId of ALL_10_SUBTABS) {
      const rs = await reqJson(port, 'GET', `/api/v1210/mm/subtab/${subId}?email=${CMD}&realEmail=${CMD}`);
      assert.strictEqual(rs.status, 200, `CMD must get 200 on subtab ${subId}`);
    }
    console.log('  [PASS] 131.1 CMD full 10-subtab access (Rent ₹2,01,190/mo, EMI ₹3,38,589/mo, 98 Bills, 0 [object Object])');

    // 2. Zahid, Shankar & Rakesh strictly scoped to ASSETS + PROPERTY_BILLS (hard 403 on all other 8 sub-tabs + ACL!)
    const allBills = rCmd.json.subtabsData.BILLS_HUB.bills;
    const propUtilBill = allBills.find((b) => b.visibilityScope === 'PROPERTY_UTILITY');
    const privOwnerBill = allBills.find((b) => b.visibilityScope === 'MM_OWNER_PRIVATE');
    assert(propUtilBill && privOwnerBill, 'Seed must contain both PROPERTY_UTILITY and MM_OWNER_PRIVATE bills');

    for (const [name, em] of [['Zahid', ZAHID], ['Shankar', SHANKAR], ['Rakesh', RAKESH]]) {
      const rDel = await reqJson(port, 'GET', `/api/v1210/mm/hub?email=${em}&realEmail=${em}`);
      assert.strictEqual(rDel.status, 200, `${name} must get 200 on scoped MM hub`);
      assert.deepStrictEqual(rDel.json.viewer.allowedSubTabs, ['ASSETS', 'PROPERTY_BILLS'], `${name} allowedSubTabs strictly ASSETS + PROPERTY_BILLS`);
      assert(!rDel.json.subtabsData.BANKING_READONLY && !rDel.json.subtabsData.HEALTH && !rDel.json.subtabsData.PA_DESK, `${name} must not receive private subtabs`);
      assert(!rDel.text.includes('[object Object]'), `${name} payload must have zero [object Object]`);

      const rAssets = await reqJson(port, 'GET', `/api/v1210/mm/subtab/ASSETS?email=${em}&realEmail=${em}`);
      assert.strictEqual(rAssets.status, 200, `${name} must access ASSETS`);
      const rPBills = await reqJson(port, 'GET', `/api/v1210/mm/subtab/PROPERTY_BILLS?email=${em}&realEmail=${em}`);
      assert.strictEqual(rPBills.status, 200, `${name} must access PROPERTY_BILLS`);

      for (const blockedSub of RESTRICTED_FOR_DELEGATES) {
        const rBlk = await reqJson(port, 'GET', `/api/v1210/mm/subtab/${blockedSub}?email=${em}&realEmail=${em}`);
        assert.strictEqual(rBlk.status, 403, `${name} MUST receive 403 on ${blockedSub}`);
      }
      const rAclBlk = await reqJson(port, 'POST', '/api/v1210/mm/acl/update', { email: em, realEmail: em, targetEmail: ZAHID, active: false });
      assert.strictEqual(rAclBlk.status, 403, `${name} MUST receive 403 on ACL update`);

      const rPrivBillBlk = await reqJson(port, 'POST', '/api/v1210/mm/bills/mark-paid', { email: em, realEmail: em, billSlotId: privOwnerBill.billSlotId, dryRun: true });
      assert.strictEqual(rPrivBillBlk.status, 403, `${name} MUST receive 403 on private owner bill`);

      const rUtilBillOk = await reqJson(port, 'POST', '/api/v1210/mm/bills/mark-paid', { email: em, realEmail: em, billSlotId: propUtilBill.billSlotId, dryRun: true });
      assert.strictEqual(rUtilBillOk.status, 200, `${name} must be able to mark assigned property utility bill paid`);
    }
    console.log('  [PASS] 131.2 Zahid, Shankar & Rakesh strictly scoped to ASSETS + Property Bills (27/27 restricted subtabs 403 + private bill 403)');

    // 3. Everyone Else (Admin, Counselor, Franchise, Anon) + ANY View-As session -> Hard 403 on BOTH /api/v1210/mm/* & /api/v970/mm/*
    const blockedMatrix = [
      ['Admin', `email=${ADMIN}&realEmail=${ADMIN}`],
      ['Counselor', `email=${COUNSELOR}&realEmail=${COUNSELOR}`],
      ['Franchise', `email=${FRANCHISE}&realEmail=${FRANCHISE}`],
      ['Anonymous', ''],
      ['CMD View-As Admin', `email=${CMD}&realEmail=${CMD}&viewAsRole=ADMIN`],
      ['CMD View-As Counselor', `email=${CMD}&realEmail=${CMD}&viewAsRole=COUNSELOR`],
      ['CMD View-As Partner', `email=${CMD}&realEmail=${CMD}&viewAsRole=PARTNER`],
      ['CMD View-As Accounts', `email=${CMD}&realEmail=${CMD}&viewAsRole=ACCOUNTS`],
      ['CMD Preview Shankar', `email=${CMD}&realEmail=${CMD}&previewEmail=${SHANKAR}`]
    ];
    for (const [label, qs] of blockedMatrix) {
      const r1210 = await reqJson(port, 'GET', `/api/v1210/mm/hub?${qs}`);
      assert.strictEqual(r1210.status, 403, `${label} MUST receive 403 on /api/v1210/mm/hub`);
      const r970 = await reqJson(port, 'GET', `/api/v970/mm/bootstrap?${qs}`);
      assert.strictEqual(r970.status, 403, `${label} MUST receive 403 on /api/v970/mm/bootstrap`);
    }
    console.log(`  [PASS] 131.3 Everyone else & ALL View-As sessions (${blockedMatrix.length} cases × 2 APIs = ${blockedMatrix.length * 2}/18) hard HTTP 403`);

    // 4. CMD 1-click ACL Revoke & Restore takes effect immediately
    const rRevoke = await reqJson(port, 'POST', '/api/v1210/mm/acl/update', { email: CMD, realEmail: CMD, targetEmail: RAKESH, tier: 'DENIED', active: false });
    assert.strictEqual(rRevoke.status, 200);
    const rRakBlocked = await reqJson(port, 'GET', `/api/v1210/mm/hub?email=${RAKESH}&realEmail=${RAKESH}`);
    assert.strictEqual(rRakBlocked.status, 403, 'Revoked custodian must immediately get 403');
    const rRestore = await reqJson(port, 'POST', '/api/v1210/mm/acl/update', { email: CMD, realEmail: CMD, targetEmail: RAKESH, tier: 'SITE_MEDIA_OPS', active: true });
    assert.strictEqual(rRestore.status, 200);
    const rRakOk = await reqJson(port, 'GET', `/api/v1210/mm/hub?email=${RAKESH}&realEmail=${RAKESH}`);
    assert.strictEqual(rRakOk.status, 200, 'Restored custodian must immediately get 200');
    console.log('  [PASS] 131.4 CMD 1-click ACL Revoke -> 403 & Restore -> 200 verified live');

    // 5. Desktop & Mobile UI rename ("🏠 Personal" -> "👑 MM") & Zero-Leakage checks
    const uiJs = fs.readFileSync(path.join(ROOT, 'portal/public/portal-cdn/v260/samyak-v1211-cmd-personal-hub.js'), 'utf8');
    const mobJs = fs.readFileSync(path.join(ROOT, 'portal/public/portal-cdn/v260/samyak-v1214-mobile-app-camera-attendance.js'), 'utf8');
    const mobMin = fs.readFileSync(path.join(ROOT, 'portal/public/portal-cdn/v260/samyak-v1214-mobile-app-camera-attendance.min.js'), 'utf8');
    // v12.1.24 made the pill icon-only (👑) with "👑 MM …" as its title / aria-label; either form satisfies the rename.
    assert(uiJs.includes('<span>👑</span><span>MM</span>') || (uiJs.includes("btn.innerHTML = '<span>👑</span>'") && /'👑 MM Executive Hub/.test(uiJs) && uiJs.includes("btn.setAttribute('aria-label', titleTxt)")), 'Desktop top-header pill must be renamed to 👑 MM');
    assert(!uiJs.includes('<span>🏡</span><span>Personal</span>'), 'Legacy 🏡 Personal desktop pill must be gone');
    const mobMinHasMm = mobMin.includes('label:"MM",icon:"👑"') || mobMin.includes("label: 'MM', icon: '👑'");
    assert(mobJs.includes("label: 'MM', icon: '👑'") && mobMinHasMm, 'Mobile dock must be renamed to 👑 MM');
    const mobDockCmd = v1214Mob.resolveMobileDockConfigV1214({ email: CMD, realEmail: CMD });
    const mmDockItem = mobDockCmd.dockItems.find((x) => x.id === 'mm_personal');
    assert.strictEqual(mmDockItem.icon, '👑');
    assert.strictEqual(mmDockItem.label, 'MM');
    console.log('  [PASS] 131.5 Desktop & Mobile top-header/dock renamed cleanly from 🏠 Personal -> 👑 MM');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }

  console.log('\nGate 131 PASSED (5/5 verification groups, 100% RBAC matrix locked).');
})().catch((err) => {
  console.error('Gate 131 FAILED:', err);
  process.exit(1);
});
