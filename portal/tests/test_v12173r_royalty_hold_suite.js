#!/usr/bin/env node
'use strict';
/**
 * v12.1.73r — Certificates "Royalty Hold" tab (CMD-approved 18-Dec-2026). Pure + fake-pool checks, no database.
 *   R1 classification · R2 HO list split + grouped tab · R3 non-HO never sees "Partner" / "Royalty Hold"
 *   R4 auto-release when royalty is received · R5 approvals hub excludes Royalty Hold · R6 screen tab is HO-gated
 */
const fs = require('fs');
const path = require('path');
const RH = require('../server/samyak_royalty_hold_v12173r');
const ssot = require('../server/samyak_v1218_canonical_ssot_sync_engine');

let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass += 1; console.log(`  ✅ ${name}`); } else { fail += 1; failures.push(name); console.log(`  ❌ ${name}${detail ? ' — ' + detail : ''}`); }
}

const ROWS = [
  { cert_uid: 'C1', queue_stage: 'HOLD', branch: 'MH - Thane West', enrollment_id: '2601-1001', full_name: 'A', cert_course: 'Tally', submit_ms: 3, row_number: 3, sheet_key: 'SMYK', row_json: { whatToDo: 'Hold', discrepancy: 'Partner royalty unpaid' } },
  { cert_uid: 'C2', queue_stage: 'HOLD', branch: 'MH - Thane West', enrollment_id: '2601-1002', full_name: 'B', cert_course: 'Excel', submit_ms: 2, row_number: 2, sheet_key: 'SMYK', row_json: { whatToDo: 'Hold', remarks: 'Royalty pending for Nov' } },
  { cert_uid: 'C3', queue_stage: 'HOLD', branch: 'RJ - Kota', enrollment_id: '2601-1003', full_name: 'C', cert_course: 'DTP', submit_ms: 1, row_number: 1, sheet_key: 'SMYK', row_json: { whatToDo: 'Hold', discrepancy: 'Royalty not paid' } },
  { cert_uid: 'C4', queue_stage: 'HOLD', branch: 'MH - Thane West', enrollment_id: '2601-1004', full_name: 'D', cert_course: 'CCC', submit_ms: 4, row_number: 4, sheet_key: 'SMYK', row_json: { whatToDo: 'Hold', discrepancy: 'Spelling mismatch' } },
  { cert_uid: 'C5', queue_stage: 'BRANCH_QUEUE', branch: 'MH - Thane West', enrollment_id: '2601-1005', full_name: 'E', cert_course: 'CCC', submit_ms: 5, row_number: 5, sheet_key: 'SMYK', row_json: { whatToDo: 'PendingBranchApproval', remarks: 'royalty' } }
];
const LEDGER = [
  { branch_code: 'MH-THANE-WEST', branch_name: 'MH - Thane West', total_payable_rs: '12500', payment_status: 'UNPAID' },
  { branch_code: 'RJ-KOTA', branch_name: 'RJ - Kota', total_payable_rs: '8000', payment_status: 'PAID' }
];
function fakePool() {
  const writes = [];
  return {
    writes,
    query: async (sql, params) => {
      const s = String(sql);
      if (/FROM partner_royalty_ledger_v12130/.test(s)) return { rows: LEDGER };
      if (/v_canonical_student_fee_ledger/.test(s)) return { rows: [] };
      if (/FROM mumbai_certificates_v34\s+WHERE queue_stage = 'HOLD'/.test(s)) return { rows: ROWS.filter((r) => r.queue_stage === 'HOLD') };
      if (/FROM mumbai_certificates_v34/.test(s) && /^\s*SELECT/i.test(s)) return { rows: ROWS };
      if (/INSERT INTO mumbai_certificates_v34/.test(s)) { writes.push(params); return { rows: [] }; }
      return { rows: [] };
    }
  };
}

(async () => {
  console.log('Gate v12.1.73r — Certificates Royalty Hold');
  const notBo = () => false;
  check('R1a royalty reason in discrepancy / remarks → Royalty Hold', RH.isRoyaltyHoldRowV12173R(ROWS[0], notBo) && RH.isRoyaltyHoldRowV12173R(ROWS[1], notBo));
  check('R1b other hold reason stays in the main hold list', !RH.isRoyaltyHoldRowV12173R(ROWS[3], notBo));
  check('R1c not on hold → never Royalty Hold', !RH.isRoyaltyHoldRowV12173R(ROWS[4], notBo));
  check('R1d Brand-Owned centre → never Royalty Hold', !RH.isRoyaltyHoldRowV12173R(ROWS[0], () => true));
  check('R1e HO viewer = CMD / Sub-Admin / Accounts / Audit / HQ with all branches; partner-side never',
    RH.isHoCertViewerV12173R({ isSubAdmin: true, canViewAllBranches: true }) && !RH.isHoCertViewerV12173R({ isSubAdmin: true, canViewAllBranches: true, isPartner: true }) &&
    !RH.isHoCertViewerV12173R({ canViewAllBranches: false, isSubAdmin: true }) && !RH.isHoCertViewerV12173R({ isFranchise: true, canViewAllBranches: true }));

  const ho = await ssot.queryCanonicalCertificatesV1218(fakePool(), { tab: 'HELD', hoView: true, pageSize: 50 });
  check('R2a HO main hold list excludes Royalty Hold (1 left: spelling)', ho.ok && ho.kpis.heldDiscrepancyCount === 1 && ho.items.length === 1 && ho.items[0].certUid === 'C4', JSON.stringify(ho.kpis));
  check('R2b HO gets royaltyHoldCount', ho.kpis.royaltyHoldCount === 3);
  const tab = await ssot.queryCanonicalCertificatesV1218(fakePool(), { tab: 'ROYALTY_HOLD', hoView: true, pageSize: 50 });
  const g = tab.royaltyHold || {};
  check('R2c Royalty Hold tab: note text exact', g.note === 'Held because the partner has not paid royalty. Releases when royalty is received.');
  check('R2d grouped by branch with count + ₹ due', g.branchCount === 2 && g.branches[0].branch === 'MH - Thane West' && g.branches[0].count === 2 && g.branches[0].royaltyDueRs === 12500 && g.branches[1].royaltyDueRs === 0, JSON.stringify(g.branches));

  const br = await ssot.queryCanonicalCertificatesV1218(fakePool(), { tab: 'HELD', hoView: false, pageSize: 50 });
  const txt = JSON.stringify(br);
  check('R3a non-HO: no royaltyHoldCount, no Royalty Hold payload', br.kpis.royaltyHoldCount === undefined && !br.royaltyHold);
  check('R3b non-HO: hold list unchanged (4 holds stay where they were)', br.kpis.heldDiscrepancyCount === 4);
  check('R3c non-HO labels never say "Partner" or "Royalty Hold"', !/partner/i.test(br.items.map((c) => c.statusLabel + ' ' + c.discrepancyReason).join(' ')) && !/royalty hold/i.test(txt));
  const brTab = await ssot.queryCanonicalCertificatesV1218(fakePool(), { tab: 'ROYALTY_HOLD', hoView: false, pageSize: 50 });
  check('R3d non-HO asking for ROYALTY_HOLD gets no grouping', !brTab.royaltyHold && brTab.kpis.royaltyHoldCount === undefined);

  const pool = fakePool();
  const rel = await RH.releasePaidRoyaltyHoldsV12173R(pool, { ssot, isBrandOwned: notBo });
  check('R4a only the centre with ₹0 royalty due is released (Kota 1); Thane still due (2)', rel.checked === 3 && rel.released === 1 && rel.stillDue === 2, JSON.stringify(rel));
  const w = pool.writes[0] || [];
  check('R4b released row goes back to branch check queue (BRANCH_QUEUE), hold reason cleared, audit kept',
    w[0] === 'C3' && w[3] === 'BRANCH_QUEUE' && /royaltyHoldReleasedV12173r/.test(String(w[12])) && !/"discrepancy":"Royalty/.test(String(w[12])), JSON.stringify(w.slice(0, 4)));
  process.env.SAMYAK_ROYALTY_HOLD_AUTO_RELEASE = '0';
  const off = await RH.releasePaidRoyaltyHoldsV12173R(fakePool(), { ssot, isBrandOwned: notBo });
  delete process.env.SAMYAK_ROYALTY_HOLD_AUTO_RELEASE;
  check('R4c kill switch SAMYAK_ROYALTY_HOLD_AUTO_RELEASE=0 releases nothing', off.disabled === true && off.released === 0);

  const hub = fs.readFileSync(path.join(__dirname, '..', 'server', 'samyak_v12163_approvals_hub.js'), 'utf8');
  check('R5 approvals hub skips Royalty Hold certificates', /isRoyaltyHoldRowV12173R\(c, boV12173r\)\) continue;/.test(hub));
  const v700 = fs.readFileSync(path.join(__dirname, '..', 'public', 'portal-cdn', 'v260', 'samyak-v700-apple-os.js'), 'utf8');
  check('R6 screen shows the tab only when the server sends royaltyHoldCount (HO only)', /k\.royaltyHoldCount != null \? \[\['ROYALTY_HOLD', `💰 Royalty Hold/.test(v700) && /data-v12173r-royalty-hold="1"/.test(v700));
  const tick = fs.readFileSync(path.join(__dirname, '..', 'server', 'samyak_v12166_release_engine.js'), 'utf8');
  check('R7 auto-release runs in the 15-min governance tick (heal only)', /if \(opts\.heal !== false\) \{\s*try \{ out\.royaltyCertRelease = await require\('\.\/samyak_royalty_hold_v12173r'\)/.test(tick));

  console.log(`\nGate v12.1.73r: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('crashed:', e && e.stack); process.exit(1); });
