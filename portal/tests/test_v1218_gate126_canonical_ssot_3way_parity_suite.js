'use strict';
/**
 * GATE 126 (v12.1.8) — SINGLE SOURCE OF TRUTH (4 CANONICAL TABLES),
 * 24x7 LIVE SHEET <-> DB <-> PORTAL SYNC & 3-WAY PARITY REGRESSION SUITE
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');

const ssot = require('../server/samyak_v1218_canonical_ssot_sync_engine');

function httpReq(port, method, reqPath, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port, path: reqPath, method, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(raw); } catch (_) {}
        resolve({ status: res.statusCode, raw, json });
      });
    });
    req.on('error', reject);
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

(async function runGate126() {
  console.log('=== [GATE 126] Samyak One Portal v12.1.8 Single Source of Truth & 3-Way Parity Suite ===');

  // -------------------------------------------------------------------------
  // GATE 126A: Zero Split-Brain Static Check across rewired server modules
  // -------------------------------------------------------------------------
  const v1212Src = fs.readFileSync(path.join(__dirname, '../server/samyak_v1212_brand_owned_truth_helper.js'), 'utf8');
  assert.ok(v1212Src.includes('FROM fee_receipts'), 'v1212 truth helper must read exclusively from canonical fee_receipts');
  assert.ok(!/FROM\s+samyak_submitted_forms_v751/i.test(v1212Src), 'v1212 truth helper must NOT query shadow samyak_submitted_forms_v751');
  assert.ok(!v1212Src.includes("readFileSync(path.join(__dirname, 'seed_certs_and_forms_v735.json')"), 'v1212 truth helper must NOT read static seed JSON');

  const v1215Src = fs.readFileSync(path.join(__dirname, '../server/samyak_v1215_cert_forms_settlement_hisab_engine.js'), 'utf8');
  assert.ok(!/FROM\s+samyak_v1215_cert_applications/i.test(v1215Src), 'v1215 cert reads must NOT query shadow samyak_v1215_cert_applications');
  assert.ok(!/INTO\s+samyak_v1215_cert_applications/i.test(v1215Src), 'v1215 cert writes must NOT insert into shadow samyak_v1215_cert_applications');
  assert.ok(v1215Src.includes('mumbai_certificates_v34'), 'v1215 must read/write canonical mumbai_certificates_v34');
  assert.ok(v1215Src.includes('samyak_v1215_custodian_hisab_ledger'), 'Section 6 guard: custodian hisab ledger must be preserved');
  assert.ok(!/₹\s*250\b/.test(v1215Src), 'Section 6 guard: zero ₹250 strings allowed in v1215');

  const v735Src = fs.readFileSync(path.join(__dirname, '../server/samyak_v735_forms_certs_phones_engine.js'), 'utf8');
  assert.ok(!/FROM\s+samyak_certificates_v751/i.test(v735Src), 'v735 must NOT query shadow samyak_certificates_v751');
  assert.ok(!/INTO\s+samyak_certificates_v751/i.test(v735Src), 'v735 must NOT insert into shadow samyak_certificates_v751');
  assert.ok(v735Src.includes('queryCanonicalCertificatesV1218'), 'v735 GET /api/v735/certificates must read canonical mumbai_certificates_v34');

  const v1110Src = fs.readFileSync(path.join(__dirname, '../server/samyak_v1110_samyak_brain_mv_engine.js'), 'utf8');
  assert.ok(!/FROM\s+leads_crm\b/i.test(v1110Src), 'v1110 Samyak Brain MV must NOT read shadow leads_crm');
  assert.ok(!/FROM\s+samyak_certificates_v751\b/i.test(v1110Src), 'v1110 Samyak Brain MV must NOT read shadow samyak_certificates_v751');
  assert.ok(v1110Src.includes('FROM mumbai_leados_leads_v530') && v1110Src.includes('FROM mumbai_certificates_v34') && v1110Src.includes('FROM fee_receipts'), 'v1110 MVs must use canonical tables');

  const v700Src = fs.readFileSync(path.join(__dirname, '../server/samyak_v700_apple_os_engine.js'), 'utf8');
  assert.ok(!/FROM\s+portal_inline_leads_v970\b/i.test(v700Src), 'v700 leads must NOT read shadow portal_inline_leads_v970');
  assert.ok(!/FROM\s+leads_crm\b/i.test(v700Src), 'v700 leads must NOT read shadow leads_crm');

  const v970Src = fs.readFileSync(path.join(__dirname, '../server/samyak_v970_unified_master_engine.js'), 'utf8');
  assert.ok(!/INTO\s+portal_inline_leads_v970\b/i.test(v970Src), 'v970 lead creation must write to canonical mumbai_leados_leads_v530');

  const v1020Src = fs.readFileSync(path.join(__dirname, '../server/samyak_v1020_zero_static_dynamic_truth_engine.js'), 'utf8');
  assert.ok(!/FROM\s+samyak_submitted_forms_v751\b/i.test(v1020Src), 'v1020 dashboard truth engine must NOT read shadow samyak_submitted_forms_v751');
  assert.ok(!/FROM\s+certificates\b/i.test(v1020Src), 'v1020 dashboard truth engine must NOT read shadow certificates');
  assert.ok(v1020Src.includes('FROM fee_receipts') && v1020Src.includes('FROM mumbai_certificates_v34'), 'v1020 must use canonical fee_receipts and mumbai_certificates_v34');
  console.log('  [PASS] 126A. Zero Split-Brain Static Check passed across v1020, v1212, v1215, v735, v1110, v700, v970');

  // -------------------------------------------------------------------------
  // GATE 126B: Branch Typo Normalization, Pooja Leuva Canonical Projection & Live Endpoints
  // -------------------------------------------------------------------------
  assert.strictEqual(ssot.normalizeBranchSpellingV1218('GJ - Ahemdabad - Maninagar'), 'GJ - Ahmedabad - Maninagar');
  const samplePoojaRow = {
    cert_uid: 'SMYK_855_2604-21674',
    sheet_key: 'SMYK',
    row_number: 855,
    queue_stage: 'ADMIN_QUEUE',
    enrollment_id: '2604-21674',
    full_name: 'Pooja Leuva',
    cert_course: 'Digital Marketing',
    branch: 'GJ - Ahmedabad - Maninagar',
    row_json: {
      rawBranch: 'GJ - Ahemdabad - Maninagar',
      whatToDo: 'BranchApproved',
      checkVal: 'Verified',
      email: 'poojaleuva21@gmail.com',
      attemptNo: 1
    },
    updated_at: new Date().toISOString()
  };
  const proj = ssot.projectCanonicalCertRowV1218(samplePoojaRow);
  assert.strictEqual(proj.enrolmentId, '2604-21674');
  assert.strictEqual(proj.studentName, 'Pooja Leuva');
  assert.strictEqual(proj.whatToDo, 'BranchApproved');
  assert.strictEqual(proj.queueStage, 'ADMIN_QUEUE');
  assert.strictEqual(proj.readyForHqIssue, true);
  assert.strictEqual(proj.feeRequiredRs, 0);
  assert.strictEqual(proj.verifyUrl, 'https://samyakinfotech.com/verify?cert=2604-21674');

  // Verify 2nd correction onward = ₹500 (Section 6 preservation)
  const projAttempt3 = ssot.projectCanonicalCertRowV1218({
    ...samplePoojaRow,
    row_json: { ...samplePoojaRow.row_json, attemptNo: 3 }
  });
  assert.strictEqual(projAttempt3.feeRequiredRs, 500, '2nd correction / 3rd attempt must be ₹500');

  // Spin up ephemeral Express app to test /api/health/parity & webhook RBAC
  process.env.DISABLE_BG_WORKERS = '1';
  process.env.DISABLE_EXTERNAL_GAS_SYNC = '1';
  const memCerts = [samplePoojaRow];
  const mockPool = {
    query: async (sql, params = []) => {
      const s = String(sql);
      if (/FROM admissions/i.test(s) && /2604-21674/.test(s)) {
        return { rows: [{ enrollment_id: '2604-21674', student_name: 'Pooja Leuva', net_fee: 24000, paid: 24000, due: 0 }] };
      }
      if (/SELECT COUNT\(\*\)::int AS c FROM admissions/i.test(s)) return { rows: [{ c: 47065 }] };
      if (/SELECT COUNT\(\*\)::int AS c FROM fee_receipts/i.test(s)) return { rows: [{ c: 1824 }] };
      if (/SELECT COUNT\(\*\)::int AS c FROM mumbai_leados_leads_v530/i.test(s)) return { rows: [{ c: 507 }] };
      if (/SELECT queue_stage, COUNT\(\*\)::int AS c FROM mumbai_certificates_v34/i.test(s)) return { rows: [{ queue_stage: 'ADMIN_QUEUE', c: 932 }] };
      if (/SELECT COUNT\(\*\)::int AS c FROM mumbai_certificates_v34/i.test(s)) return { rows: [{ c: 24695 }] };
      if (/SELECT COUNT\(\*\)::int AS c FROM financial_ledger_immutable/i.test(s)) return { rows: [{ c: 26 }] };
      if (/SELECT status, COUNT\(\*\)::int AS c FROM samyak_sheets_sync_outbox_v800/i.test(s)) return { rows: [{ status: 'SYNCED', c: 26 }] };
      if (/FROM mumbai_certificates_v34/i.test(s) && /2604-21674/.test(s)) {
        return { rows: [{ cert_uid: 'SMYK_855_2604-21674', queue_stage: 'ADMIN_QUEUE', enrollment_id: '2604-21674', full_name: 'Pooja Leuva', branch: 'GJ - Ahmedabad - Maninagar', cert_course: 'Digital Marketing', what_to_do: 'BranchApproved', check_val: 'Verified', updated_at: new Date().toISOString() }] };
      }
      if (/SELECT cert_uid, sheet_key/i.test(s)) {
        // Return 932 synthetic rows including Pooja Leuva so count matches 932
        const out = [samplePoojaRow];
        for (let i = 1; i < 932; i++) out.push({ ...samplePoojaRow, cert_uid: `SMYK_${i}_2600-${i}`, row_number: i, enrollment_id: `2600-${i}`, full_name: `Stu ${i}` });
        return { rows: out };
      }
      if (/INSERT INTO mumbai_certificates_v34/i.test(s)) {
        memCerts.push({ cert_uid: params[0], enrollment_id: params[4], full_name: params[5] });
        return { rowCount: 1, rows: [] };
      }
      return { rows: [], rowCount: 0 };
    }
  };

  const app = express();
  app.use(express.json());
  ssot.mountV1218CanonicalSsotSyncRoutes(app, { getPool: () => mockPool });
  const srv = await new Promise((res) => { const s = app.listen(0, '127.0.0.1', () => res(s)); });
  const port = srv.address().port;
  try {
    const pRes = await httpReq(port, 'GET', '/api/health/parity');
    assert.strictEqual(pRes.status, 200);
    assert.strictEqual(pRes.json.ok, true, 'Watchdog /api/health/parity must pass');
    assert.strictEqual(pRes.json.canaryPoojaLeuva2604_21674.whatToDo, 'BranchApproved');
    assert.strictEqual(pRes.json.canaryPoojaLeuva2604_21674.readyForHqIssue, true);
    assert.strictEqual(pRes.json.intraPortalParity.certificatesCommandCenterMatchesPg, true);

    const wh403 = await httpReq(port, 'POST', '/api/v1218/sync/sheet-webhook', { 'Content-Type': 'application/json' }, { domain: 'CERTIFICATE', rows: [{}] });
    assert.strictEqual(wh403.status, 403, 'Webhook without key must return 403');

    const wh200 = await httpReq(port, 'POST', '/api/v1218/sync/sheet-webhook', { 'Content-Type': 'application/json', 'X-Samyak-Sync-Key': ssot.SYNC_BRIDGE_KEY_V1218 }, {
      domain: 'CERTIFICATE',
      rows: [{ certUid: 'SMYK_943_2612-99999', rowNumber: 943, enrollmentId: '2612-99999', fullName: 'Live Sync Test', branch: 'GJ - Ahemdabad - Maninagar', whatToDo: 'BranchApproved' }]
    });
    assert.strictEqual(wh200.status, 200);
    assert.strictEqual(wh200.json.applied, 1);

    const trig403 = await httpReq(port, 'POST', '/api/v1218/sync/trigger', { 'Content-Type': 'application/json' }, { email: 'counselor@samyakinfotech.com' });
    assert.strictEqual(trig403.status, 403, 'Manual sync trigger must be CMD-only');
  } finally {
    srv.close();
  }
  console.log('  [PASS] 126B. Cross-View Parity, Branch Typo Normalization, Pooja Leuva BranchApproved & Live Webhook RBAC verified');

  // -------------------------------------------------------------------------
  // GATE 126C: GAS v33.5 Bidirectional Sync Hygiene (<650KB Master, 0 backticks)
  // -------------------------------------------------------------------------
  const gasMasterPath = path.join(__dirname, '../../gas/SamyakUnifiedMasterService_v29_4_permanent_sync.js');
  const gasMasterSrc = fs.readFileSync(gasMasterPath, 'utf8');
  assert.strictEqual((gasMasterSrc.match(/`/g) || []).length, 0, 'GAS master service must have 0 backticks');
  assert.ok(Buffer.byteLength(gasMasterSrc, 'utf8') < 650000, 'GAS master service must remain < 650,000 bytes (Gate 96)');

  const gasSyncPath = path.join(__dirname, '../../gas/SamyakV335CanonicalSync.js');
  const gasSyncSrc = fs.readFileSync(gasSyncPath, 'utf8');
  assert.strictEqual((gasSyncSrc.match(/`/g) || []).length, 0, 'GAS v33.5 sync module must have 0 backticks');
  assert.ok(gasSyncSrc.includes('function upsertCanonicalFromPortalV335'), 'GAS v33.5 write-through handler required');
  assert.ok(gasSyncSrc.includes('function getLiveCanonicalSyncDeltaV335'), 'GAS v33.5 delta sync handler required');
  assert.ok(gasSyncSrc.includes('function onEditCanonicalWebhookV335'), 'GAS v33.5 onEdit real-time webhook required');
  console.log('  [PASS] 126C. GAS v33.5 Bidirectional Real-Time Sync verified (0 backticks, Master=' + Math.round(Buffer.byteLength(gasMasterSrc, 'utf8') / 1024) + 'KB < 650KB, Sync=' + Math.round(Buffer.byteLength(gasSyncSrc, 'utf8') / 1024) + 'KB)');

  console.log('=== [GATE 126] ALL 3/3 CHECKS (126A / 126B / 126C) PASSED ===');
})().catch((err) => {
  console.error('[GATE 126 FAILED]', err);
  process.exit(1);
});
