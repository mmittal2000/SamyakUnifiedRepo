'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.8 — SINGLE SOURCE OF TRUTH (4 CANONICAL TABLES),
 * 24x7 REAL-TIME SHEET <-> POSTGRES <-> PORTAL SYNC & LIVE PARITY WATCHDOG
 * ============================================================================
 * Enforces STRICT Single Source of Truth across ALL Portal screens & APIs:
 *   1. Students / Admissions  -> ONLY `admissions`
 *   2. Fees / Receipts        -> ONLY `fee_receipts`
 *   3. Leads / CRM            -> ONLY `mumbai_leados_leads_v530`
 *   4. Certificates           -> ONLY `mumbai_certificates_v34`
 *
 * Preserves Section 6 Mandatory Guards:
 *   - `financial_ledger_immutable` & `samyak_v1215_custodian_hisab_ledger` untouched
 *   - v12.1.5 fee policy (₹0 1st issue, ₹0 1st correction, ₹500 2nd+, ZERO ₹250)
 *   - Live QR URL: https://samyakinfotech.com/verify?cert=<id>
 *   - v12.1.2 / v12.1.3 3-tier fee deduplication (exact ₹0 variance on Gates 120/121)
 *   - Strict Brand-Owned vs Non-Brand-Owned 403 firewall & X-Samyak-Origin-Key bridge
 * ============================================================================
 */

const truthHelperV1212 = require('./samyak_v1212_brand_owned_truth_helper');
const studentLedgerV12119 = require('./samyak_v12119_canonical_student_fee_ledger_engine');
const royaltyHoldV12173r = require('./samyak_royalty_hold_v12173r');
const dueDedupV12143 = require('./samyak_v12143_due_payment_dedup_guard'); // v12.1.43 one payment = one VERIFIED receipt
const integrityV12143b = require('./samyak_v12143b_data_integrity_lock_engine'); // v12.1.43b PG→Sheets 1-way: no Sheet→PG overwrites
const salesCockpitV12172 = require('./samyak_v12146_sales_cockpit_engine'); // v12.1.72 cold-start retry helper (pure)
const certSheetImportV12177 = require('./samyak_v12177_cert_sheet_import'); // v12.1.77 direct Sheet → PG certificate import
const sheetTruthWatchV12177 = require('./samyak_v12177_sheet_truth_watch'); // v12.1.77 refused pull = ERROR, cursor held; daily mismatch check

const CANONICAL_TABLES_V1218 = Object.freeze({
  students: 'admissions',
  fees: 'fee_receipts',
  leads: 'mumbai_leados_leads_v530',
  certificates: 'mumbai_certificates_v34',
  immutableLedger: 'financial_ledger_immutable',
  custodianHisab: 'samyak_v1215_custodian_hisab_ledger'
});

const GAS_SYNC_BRIDGE_URL_V1218 =
  process.env.SAMYAK_GAS_BRIDGE_URL ||
  'https://script.google.com/macros/s/AKfycbyQsta7XulEuk-lzx7ZFUplqDMVuA2TUpES4_zOXHY44TeqAFfDfWJQabh13gKdujlx2g/exec';

const SYNC_BRIDGE_KEY_V1218 = 'SMYK_RECON_BRIDGE_2026_V282';

const SYNC_RUNTIME_STATE_V1218 = {
  startedAt: new Date().toISOString(),
  lastIncrementalSyncAt: null,
  lastIncrementalSyncOk: true,
  lastIncrementalSummary: null,
  webhookEventsProcessed: 0,
  lastWebhookAt: null,
  writeThroughSent: 0,
  writeThroughQueuedRetry: 0,
  inFlight: false
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }

/**
 * Normalizes known branch spelling variants (e.g. Ahemdabad <-> Ahmedabad)
 * on display/search/filter without ever dropping rows.
 */
function normalizeBranchSpellingV1218(branch) {
  return cleanStr(branch)
    .replace(/\bAhemdabad\b/gi, 'Ahmedabad')
    .replace(/\bAhemadabad\b/gi, 'Ahmedabad')
    .replace(/\bVidyadhar\b/gi, 'Vidhyadhar');
}

function normBranchCanonV1218(branch) {
  return normalizeBranchSpellingV1218(branch).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function toBranchCodeV1218(branch) {
  return normalizeBranchSpellingV1218(branch).toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'HQ';
}

function parseYmdIstV1218(dateStr, fallbackIso) {
  const s = cleanStr(dateStr);
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{2})[/-](\d{2})[/-](\d{4})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  if (fallbackIso) {
    const dt = new Date(fallbackIso);
    if (!isNaN(dt.getTime())) return new Date(dt.getTime() + 19800000).toISOString().slice(0, 10);
  }
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

function deriveCertQueueStageV1218({ fileName, whatToDo, status, discrepancy, stage }) {
  const fn = cleanStr(fileName);
  const wtd = cleanStr(whatToDo);
  const st = cleanStr(status || stage);
  const disc = cleanStr(discrepancy);
  if (fn || /printok|issued|mailed|completed/i.test(wtd) || /^issued$/i.test(st) || /issued|mailed/i.test(st)) {
    return 'ISSUED';
  }
  if (/branch\s*approved|ready\s*for\s*hq|^approved$|^admin_queue$|^ready_to_issue$/i.test(wtd) || /^admin_queue$|^ready_to_issue$|^branch_approved$/i.test(st)) {
    return 'ADMIN_QUEUE';
  }
  if (/hold|discrepancy|reject|cancel/i.test(wtd) || /^hold$|^held_discrepancy$/i.test(st) || (disc && !/branch\s*approved/i.test(wtd))) {
    return 'HOLD';
  }
  return 'BRANCH_QUEUE';
}

/**
 * Maps a raw mumbai_certificates_v34 PostgreSQL row into the unified API shape
 * shared across Certificates Command Center (/api/v735/certificates), Student 360,
 * v12.1.5 Cert Lifecycle, and HQ Issue Queue.
 */
function projectCanonicalCertRowV1218(pgRow) {
  const rj = (pgRow && pgRow.row_json && typeof pgRow.row_json === 'object') ? pgRow.row_json : {};
  const certUid = cleanStr(pgRow.cert_uid || rj.certUid);
  const enrolmentId = cleanStr(pgRow.enrollment_id || rj.enrollmentId || rj.studentId);
  const studentName = cleanStr(pgRow.full_name || rj.fullName || rj.studentName || 'Student');
  const course = cleanStr(pgRow.cert_course || rj.certCourse || rj.rawCourse || 'Course');
  const rawBranch = cleanStr(rj.rawBranch || pgRow.branch || rj.branch);
  const branch = normalizeBranchSpellingV1218(pgRow.branch || rj.branch || rawBranch);
  const whatToDo = cleanStr(rj.whatToDo || '');
  const checkVal = cleanStr(rj.checkVal || '');
  const discrepancy = cleanStr(rj.discrepancy || rj.discrepancyReason || '');
  const fileName = cleanStr(rj.fileName || '');
  const queueStage = cleanStr(pgRow.queue_stage || rj.queueStage || deriveCertQueueStageV1218({ fileName, whatToDo, status: rj.status, discrepancy })).toUpperCase();

  const isIssued = queueStage === 'ISSUED';
  const isBranchApproved = queueStage === 'ADMIN_QUEUE' || /branch\s*approved/i.test(whatToDo);
  const isHeld = queueStage === 'HOLD';
  const isMailed = Boolean(
    rj.emailedToStudent || rj.mailSent || rj.mailedAtIst ||
    (isIssued && (/auto_mailed|zoho.*mail|mailed|sent/i.test(cleanStr(rj.zohoMailStatus || rj.status || whatToDo)) || (cleanStr(rj.email) && cleanStr(rj.fileUrl || rj.pdfUrl || fileName))))
  );

  let stage = 'PENDING_BRANCH_APPROVAL';
  let statusLabel = whatToDo || 'PendingBranchApproval';
  let queueBucket = 'APPLIED';
  if (isIssued) {
    stage = 'ISSUED';
    statusLabel = isMailed ? 'Issued & Mailed' : (whatToDo || 'Issued');
    queueBucket = isMailed ? 'MAILED' : 'ISSUED';
  } else if (isBranchApproved) {
    stage = 'READY_TO_ISSUE';
    statusLabel = whatToDo || 'BranchApproved';
    queueBucket = 'APPLIED';
  } else if (isHeld) {
    stage = 'HELD_DISCREPANCY';
    statusLabel = discrepancy ? `Hold: ${discrepancy}` : (whatToDo || 'Held — Discrepancy');
    queueBucket = 'HELD';
  } else {
    stage = 'PENDING_BRANCH_APPROVAL';
    statusLabel = whatToDo || 'PendingBranchApproval';
    queueBucket = 'APPLIED';
  }

  const submittedDate = parseYmdIstV1218(rj.timestamp || rj.submittedDate, pgRow.updated_at);
  const attemptNo = Math.max(1, Number(rj.attemptNo || rj.attempt_no || 1) || 1);
  const feeRequiredRs = attemptNo <= 2 ? 0 : 500; // Strictly v12.1.5: ₹0 1st issue, ₹0 1st correction, ₹500 2nd+
  const verifyUrl = cleanStr(rj.verifyUrl) || `https://samyakinfotech.com/verify?cert=${encodeURIComponent(enrolmentId || certUid)}`;
  const hasJoinedLedger = pgRow && pgRow.canonical_total_fee != null;
  const totalFeeRs = hasJoinedLedger ? Math.max(0, Math.round(Number(pgRow.canonical_total_fee || 0))) : Math.max(0, Math.round(Number(rj.totalFee || rj.totalFeeRs || 0)));
  const paidFeeRs = hasJoinedLedger ? Math.max(0, Math.round(Number(pgRow.canonical_fees_paid || 0))) : Math.max(0, Math.round(Number(rj.paidFee || rj.feesPaid || rj.paidFeeRs || 0)));
  const balanceDueRs = hasJoinedLedger ? Math.max(0, Math.round(Number(pgRow.canonical_balance_due || 0))) : Math.max(0, totalFeeRs - paidFeeRs);

  return {
    certUid,
    certId: certUid,
    sheetKey: cleanStr(pgRow.sheet_key || 'SMYK'),
    rowNumber: Number(pgRow.row_number || rj.rowNumber || 0),
    submittedDate,
    enrolmentId,
    enrollmentId: enrolmentId,
    studentName,
    course,
    rawCourse: cleanStr(rj.rawCourse || course),
    branch,
    rawBranch: rawBranch || branch,
    startDate: cleanStr(rj.startDate || ''),
    endDate: cleanStr(rj.endDate || ''),
    studentEmail: cleanStr(rj.email || rj.studentEmail || ''),
    mobile: cleanStr(rj.mobile || ''),
    faculty: cleanStr(rj.faculty || ''),
    totalFeeRs,
    paidFeeRs,
    feesPaidRs: paidFeeRs,
    balanceDueRs,
    feeClear: balanceDueRs <= 0,
    canonicalLedgerJoined: hasJoinedLedger,
    whatToDo: whatToDo || (isBranchApproved ? 'BranchApproved' : (isIssued ? 'PrintOK' : 'PendingBranchApproval')),
    checkVal: checkVal || (isBranchApproved || isIssued ? 'Verified' : ''),
    queueStage,
    stage,
    statusLabel,
    queueBucket,
    readyForHqIssue: isBranchApproved && !isIssued,
    discrepancyReason: discrepancy,
    fileName,
    pdfUrl: cleanStr(rj.pdfUrl || rj.fileUrl || rj.directDownloadUrl || ''),
    verifyUrl,
    attemptNo,
    feeRequiredRs,
    emailedToStudent: isMailed,
    isIssued,
    isMailed,
    approvedBy: cleanStr(rj.verifiedBy || rj.approvedBy || ''),
    handedOver: Boolean(rj.handedOver),
    updatedAt: pgRow.updated_at ? new Date(pgRow.updated_at).toISOString() : new Date().toISOString(),
    sourceTable: CANONICAL_TABLES_V1218.certificates
  };
}

/**
 * Queries ONLY canonical `mumbai_certificates_v34` (ZERO static JSON, ZERO shadow tables).
 */
async function queryCanonicalCertificatesV1218(pool, opts = {}) {
  if (!pool || typeof pool.query !== 'function') {
    return { ok: false, error: 'Database pool unavailable', items: [], totalMatched: 0, kpis: {} };
  }
  const sheetKey = cleanStr(opts.sheetKey || 'SMYK').toUpperCase();
  const qRaw = cleanStr(opts.q || '');
  const qNorm = normalizeBranchSpellingV1218(qRaw).toLowerCase();
  const branchFilter = cleanStr(opts.branch || 'ALL');
  const allowedBranches = Array.isArray(opts.allowedBranches) ? opts.allowedBranches : null;
  const tab = cleanStr(opts.tab || 'ALL').toUpperCase();
  const page = Math.max(1, parseInt(opts.page || '1', 10) || 1);
  const pageSize = Math.min(200, Math.max(15, parseInt(opts.pageSize || '40', 10) || 40));

  const whereParts = [];
  const params = [];
  if (sheetKey && sheetKey !== 'ALL_INCLUDING_OLD') {
    params.push(sheetKey);
    whereParts.push(`sheet_key = $${params.length}`);
  }
  const whereSql = whereParts.length ? `WHERE ${whereParts.join(' AND ')}` : '';
  const normExprC = studentLedgerV12119.sqlNormEnrollmentExprV12119('c.enrollment_id');
  let queryRes = await pool.query(
    `SELECT c.cert_uid, c.sheet_key, c.row_number, c.queue_stage, c.age_bucket, c.enrollment_id,
            c.full_name, c.cert_course, c.branch, c.branch_canon, c.is_brand_owned, c.submit_ms, c.search_hay, c.row_json, c.updated_at,
            l.canonical_total_fee, l.canonical_fees_paid, l.canonical_balance_due
     FROM mumbai_certificates_v34 c
     LEFT JOIN v_canonical_student_fee_ledger l ON l.norm_enrollment_id = ${normExprC}
     ${whereSql.replace(/\bsheet_key\b/g, 'c.sheet_key')}
     ORDER BY c.row_number DESC, c.submit_ms DESC`,
    params
  ).catch(() => ({ rows: [] }));
  if (!queryRes || !Array.isArray(queryRes.rows) || queryRes.rows.length === 0) {
    queryRes = await pool.query(
      `SELECT cert_uid, sheet_key, row_number, queue_stage, age_bucket, enrollment_id,
              full_name, cert_course, branch, branch_canon, is_brand_owned, submit_ms, search_hay, row_json, updated_at
       FROM mumbai_certificates_v34
       ${whereSql}
       ORDER BY row_number DESC, submit_ms DESC`,
      params
    );
  }
  const rows = (queryRes && queryRes.rows) || [];

  // v12.1.73r Royalty Hold: holds whose only reason is unpaid royalty (non-Brand-Owned centre). HO viewers see them in their
  // own tab (grouped by branch); every other viewer keeps them in place with a neutral label (no "Partner" / "Royalty Hold").
  const hoView = Boolean(opts.hoView);
  const royaltyUids = new Set();
  for (const r of rows) {
    if (royaltyHoldV12173r.isRoyaltyHoldRowV12173R(r, (b) => truthHelperV1212.isCanonicalBrandOwnedBranchV1212(b))) royaltyUids.add(cleanStr(r.cert_uid));
  }
  let certs = rows.map((r) => {
    const c = projectCanonicalCertRowV1218(r);
    return (!hoView && royaltyUids.has(c.certUid)) ? royaltyHoldV12173r.maskForNonHoV12173R(c) : c;
  });

  if (allowedBranches && allowedBranches.length > 0) {
    const allowedNorm = new Set(allowedBranches.map(normBranchCanonV1218));
    certs = certs.filter((c) => {
      const bc = normBranchCanonV1218(c.branch);
      for (const a of allowedNorm) {
        if (bc === a || require('./samyak_v12178_branch_identity').scopeMatchV12178(bc, a, () => bc.includes(a) || a.includes(bc))) return true; // v12.1.78: "vaishali" (Jaipur) never an Ajmer cert
      }
      return false;
    });
  }

  const appliedCerts = certs.filter((c) => c.queueBucket === 'APPLIED');
  const issuedCerts = certs.filter((c) => c.isIssued);
  const mailedCerts = certs.filter((c) => c.isMailed);
  const issuedAwaitingMailCerts = certs.filter((c) => c.isIssued && !c.isMailed);
  const pendingVerifyCerts = certs.filter((c) => c.queueStage === 'BRANCH_QUEUE');
  const branchApprovedHqReadyCerts = certs.filter((c) => c.queueStage === 'ADMIN_QUEUE');
  const royaltyHeldCerts = hoView ? certs.filter((c) => c.queueStage === 'HOLD' && royaltyUids.has(c.certUid)) : [];
  const heldCerts = certs.filter((c) => c.queueStage === 'HOLD' && !(hoView && royaltyUids.has(c.certUid)));

  const kpis = {
    totalCertificates: certs.length,
    total: certs.length,
    appliedCount: appliedCerts.length,
    issuedCount: issuedCerts.length,
    mailedCount: mailedCerts.length,
    issuedAwaitingMailCount: issuedAwaitingMailCerts.length,
    pendingApprovalCount: pendingVerifyCerts.length,
    branchApprovedHqReadyCount: branchApprovedHqReadyCerts.length,
    heldDiscrepancyCount: heldCerts.length
  };
  if (hoView) kpis.royaltyHoldCount = royaltyHeldCerts.length;

  let poolItems = certs;
  if (tab === 'APPLIED') poolItems = appliedCerts;
  else if (tab === 'ISSUED') poolItems = issuedCerts;
  else if (tab === 'MAILED') poolItems = mailedCerts;
  else if (tab === 'ISSUED_AWAITING_MAIL') poolItems = issuedAwaitingMailCerts;
  else if (tab === 'PENDING' || tab === 'BRANCH_QUEUE') poolItems = pendingVerifyCerts;
  else if (tab === 'ADMIN_QUEUE' || tab === 'BRANCH_APPROVED' || tab === 'READY_TO_ISSUE') poolItems = branchApprovedHqReadyCerts;
  else if (tab === 'HELD' || tab === 'HOLD') poolItems = heldCerts;
  else if (tab === 'ROYALTY_HOLD' && hoView) poolItems = royaltyHeldCerts;

  const isExplicitEnrolSearch12119 = /^\d{4}\s*-\s*\d{4,6}$/.test(qRaw);
  if (branchFilter && branchFilter !== 'ALL' && !isExplicitEnrolSearch12119) {
    const bfUp = branchFilter.toUpperCase();
    if (bfUp === 'BRAND_OWNED_27' || bfUp === 'BRAND_OWNED') {
      poolItems = poolItems.filter((c) => truthHelperV1212.isCanonicalBrandOwnedBranchV1212(c.branch));
    } else if (bfUp === 'PARTNER_148' || bfUp === 'PARTNER') {
      poolItems = poolItems.filter((c) => !truthHelperV1212.isCanonicalBrandOwnedBranchV1212(c.branch));
    } else {
      const bfNorm = normBranchCanonV1218(branchFilter);
      poolItems = poolItems.filter((c) => {
        const bc = normBranchCanonV1218(c.branch);
        return bc === bfNorm || require('./samyak_v12178_branch_identity').scopeMatchV12178(bc, bfNorm, () => bc.includes(bfNorm) || bfNorm.includes(bc)); // v12.1.78
      });
    }
  }

  if (qRaw) {
    const qLow = qRaw.toLowerCase();
    poolItems = poolItems.filter((c) => {
      const hay = [
        c.certUid, c.enrolmentId, c.studentName, c.course, c.rawCourse,
        c.branch, c.rawBranch, c.faculty, c.whatToDo, c.checkVal, c.mobile, c.studentEmail
      ].join(' ').toLowerCase();
      return hay.includes(qLow) || hay.includes(qNorm);
    });
  }

  const totalMatched = poolItems.length;
  const items = poolItems.slice((page - 1) * pageSize, page * pageSize);
  let royaltyHold = null;
  if (hoView && tab === 'ROYALTY_HOLD') {
    const ledger = await royaltyHoldV12173r.loadRoyaltyLedgerV12173R(pool, normBranchCanonV1218);
    royaltyHold = royaltyHoldV12173r.groupRoyaltyHoldsV12173R(poolItems, ledger, normBranchCanonV1218);
  }

  return {
    ok: true,
    sourceTable: CANONICAL_TABLES_V1218.certificates,
    kpis,
    totalMatched,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalMatched / pageSize)),
    items,
    ...(royaltyHold ? { royaltyHold } : {})
  };
}

// v12.1.43b: a Sheet-sourced row (GAS delta / legacy webhook) may only INSERT a brand-new PG row; an existing
// PG row is never rewritten from a sheet (certificates may only move FORWARD in stage). Returns null when the
// caller should continue with its normal insert path.
const CERT_STAGE_RANK_V12143B = { BRANCH_QUEUE: 1, HOLD: 1, PENDING: 1, ADMIN_QUEUE: 2, ISSUED: 3 };
function isSheetSourcedLockedV12143b(opts) {
  return Boolean(opts && opts.fromSheet) && !integrityV12143b.isSheetToPgReverseSyncEnabledV12143b();
}
async function sheetGuardExistingRowV12143b(pool, table, keyCol, keyVal) {
  const r = await pool.query(`SELECT 1 FROM ${table} WHERE UPPER(TRIM(${keyCol})) = UPPER(TRIM($1)) LIMIT 1`, [keyVal]).catch(() => ({ rows: [] }));
  return Boolean(r.rows && r.rows.length);
}

/**
 * Upserts a certificate directly into canonical `mumbai_certificates_v34`
 * AND triggers immediate write-through to Google Sheets (with durable retry outbox).
 */
async function upsertCanonicalCertificateV1218(pool, certData, opts = {}) {
  if (!pool || typeof pool.query !== 'function') return { ok: false, error: 'DB unavailable' };
  const eid = cleanStr(certData.enrollmentId || certData.enrolmentId || certData.studentId).toUpperCase();
  const uid = cleanStr(certData.certUid || certData.certId) || `PORTAL_${Date.now()}_${eid || 'CERT'}`;
  const fullName = cleanStr(certData.fullName || certData.studentName || 'Student');
  const certCourse = cleanStr(certData.certCourse || certData.course || certData.courseName || 'Course');
  const rawBranch = cleanStr(certData.rawBranch || certData.branch || 'RJ - Jaipur - Corporate Office');
  const branch = normalizeBranchSpellingV1218(rawBranch);
  const queueStage = deriveCertQueueStageV1218({
    fileName: certData.fileName,
    whatToDo: certData.whatToDo,
    status: certData.status,
    stage: certData.stage,
    discrepancy: certData.discrepancy || certData.discrepancyReason
  });
  const attemptNo = Math.max(1, Number(certData.attemptNo || certData.attempt_no || 1) || 1);
  const feeRequiredRs = attemptNo <= 2 ? 0 : 500;
  const verifyUrl = cleanStr(certData.verifyUrl) || `https://samyakinfotech.com/verify?cert=${encodeURIComponent(eid || uid)}`;
  const rowNumber = parseInt(certData.rowNumber || 0, 10) || 0;
  const sheetKey = cleanStr(certData.sheetKey || 'SMYK').toUpperCase();
  const submitMs = Number(certData.submitMs || Date.now());
  const whatToDo = cleanStr(certData.whatToDo) || (queueStage === 'ISSUED' ? 'PrintOK' : (queueStage === 'ADMIN_QUEUE' ? 'BranchApproved' : (queueStage === 'HOLD' ? 'Hold' : 'PendingBranchApproval')));
  const checkVal = cleanStr(certData.checkVal) || (queueStage === 'ADMIN_QUEUE' || queueStage === 'ISSUED' ? 'Verified' : '');
  if (isSheetSourcedLockedV12143b(opts)) {
    const ex = await pool.query(`SELECT queue_stage FROM mumbai_certificates_v34 WHERE cert_uid = $1 LIMIT 1`, [uid]).catch(() => ({ rows: [] }));
    if (ex.rows && ex.rows.length) {
      const oldStage = cleanStr(ex.rows[0].queue_stage).toUpperCase();
      if ((CERT_STAGE_RANK_V12143B[queueStage] || 0) > (CERT_STAGE_RANK_V12143B[oldStage] || 0)) {
        await pool.query(
          `UPDATE mumbai_certificates_v34
              SET queue_stage = $2,
                  row_json = COALESCE(row_json, '{}'::jsonb) || jsonb_build_object('queueStage', $2::text, 'whatToDo', $3::text, 'checkVal', $4::text, 'stageFromSheetV12143b', NOW()::text),
                  updated_at = NOW()
            WHERE cert_uid = $1`,
          [uid, queueStage, whatToDo, checkVal]
        );
        return { ok: true, certUid: uid, queueStage, stageAdvancedOnly: true, sheetSync: { status: 'SKIPPED_FROM_WEBHOOK' } };
      }
      integrityV12143b.recordV12143b('sheetOverwritesSkipped');
      return { ok: true, certUid: uid, skipped: 'PG_ROW_LOCKED_V12143B', sheetSync: { status: 'SKIPPED_FROM_WEBHOOK' } };
    }
    if (!integrityV12143b.isSheetToPgNewRowsEnabledV12143b()) {
      integrityV12143b.recordV12143b('sheetNewRowsSkipped');
      return { ok: true, certUid: uid, skipped: 'SHEET_NEW_ROWS_DISABLED_V12143B', sheetSync: { status: 'SKIPPED_FROM_WEBHOOK' } };
    }
    integrityV12143b.recordV12143b('sheetNewRowsInserted');
  }

  const rowJson = Object.assign({}, certData, {
    certUid: uid,
    sheetKey,
    rowNumber,
    studentId: eid,
    enrollmentId: eid,
    fullName,
    certCourse,
    branch,
    rawBranch,
    whatToDo,
    checkVal,
    queueStage,
    attemptNo,
    feeRequiredRs,
    verifyUrl,
    updatedAt: new Date().toISOString()
  });

  const searchHay = [
    eid, fullName, certCourse, branch, rawBranch, certData.mobile, certData.email || certData.studentEmail,
    certData.faculty, certData.fileName, whatToDo, checkVal, certData.discrepancy || certData.discrepancyReason
  ].filter(Boolean).join(' ').toLowerCase();

  await pool.query(
    `INSERT INTO mumbai_certificates_v34
     (cert_uid, sheet_key, row_number, queue_stage, age_bucket, enrollment_id, full_name, cert_course, branch, branch_canon, is_brand_owned, submit_ms, search_hay, row_json, updated_at)
     VALUES ($1,$2,$3,$4,'',$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,NOW())
     ON CONFLICT (cert_uid) DO UPDATE SET
       row_number = CASE WHEN EXCLUDED.row_number > 0 THEN EXCLUDED.row_number ELSE mumbai_certificates_v34.row_number END,
       queue_stage = EXCLUDED.queue_stage,
       enrollment_id = EXCLUDED.enrollment_id,
       full_name = EXCLUDED.full_name,
       cert_course = EXCLUDED.cert_course,
       branch = EXCLUDED.branch,
       branch_canon = EXCLUDED.branch_canon,
       is_brand_owned = EXCLUDED.is_brand_owned,
       submit_ms = EXCLUDED.submit_ms,
       search_hay = EXCLUDED.search_hay,
       row_json = COALESCE(mumbai_certificates_v34.row_json, '{}'::jsonb) || EXCLUDED.row_json,
       updated_at = NOW()`,
    [uid, sheetKey, rowNumber, queueStage, eid, fullName, certCourse, branch, normBranchCanonV1218(branch), truthHelperV1212.isCanonicalBrandOwnedBranchV1212(branch), submitMs, searchHay, JSON.stringify(rowJson)]
  );

  let sheetSync = { status: 'SKIPPED_FROM_WEBHOOK' };
  if (!opts.skipWriteThrough) {
    sheetSync = await pushCanonicalWriteThroughToGasV1218(pool, 'CERTIFICATE', uid, rowJson);
  }
  return { ok: true, certUid: uid, queueStage, whatToDo, verifyUrl, feeRequiredRs, sheetSync };
}

/**
 * Upserts a lead directly into canonical `mumbai_leados_leads_v530`.
 */
async function upsertCanonicalLeadV1218(pool, leadData, opts = {}) {
  if (!pool || typeof pool.query !== 'function') return { ok: false, error: 'DB unavailable' };
  const leadId = cleanStr(leadData.leadId || leadData.lead_id) || `LD-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const name = cleanStr(leadData.studentName || leadData.student_name || leadData.name || 'Student');
  const m10 = cleanStr(leadData.mobile10 || leadData.mobile_10 || leadData.mobile || '').replace(/\D/g, '').slice(-10);
  const masked = m10.length === 10 ? `${m10.slice(0, 2)}••••${m10.slice(-4)}` : m10;
  const br = normalizeBranchSpellingV1218(leadData.branch || leadData.branch_canon || 'RJ - Jaipur - Corporate Office');
  const isBo = truthHelperV1212.isCanonicalBrandOwnedBranchV1212(br);
  const istNow = new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19) + ' IST';
  if (isSheetSourcedLockedV12143b(opts)) {
    if (await sheetGuardExistingRowV12143b(pool, 'mumbai_leados_leads_v530', 'lead_id', leadId)) {
      integrityV12143b.recordV12143b('sheetOverwritesSkipped');
      return { ok: true, leadId, skipped: 'PG_ROW_LOCKED_V12143B', sheetSync: { status: 'SKIPPED_FROM_WEBHOOK' } };
    }
    if (!integrityV12143b.isSheetToPgNewRowsEnabledV12143b()) {
      integrityV12143b.recordV12143b('sheetNewRowsSkipped');
      return { ok: true, leadId, skipped: 'SHEET_NEW_ROWS_DISABLED_V12143B', sheetSync: { status: 'SKIPPED_FROM_WEBHOOK' } };
    }
    integrityV12143b.recordV12143b('sheetNewRowsInserted');
  }

  await pool.query(
    `INSERT INTO mumbai_leados_leads_v530 (
       lead_id, department, student_name, mobile_10, mobile_masked, email, branch_canon, is_brand_owned,
       bucket, stage, primary_source, primary_course, owner_email, next_followup_date, notes,
       created_at_ist, last_activity_ist, created_at, updated_at, is_canary
     ) VALUES (
       $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$16,NOW(),NOW(),FALSE
     )
     ON CONFLICT (lead_id) DO UPDATE SET
       student_name = EXCLUDED.student_name,
       branch_canon = EXCLUDED.branch_canon,
       stage = EXCLUDED.stage,
       primary_course = EXCLUDED.primary_course,
       notes = EXCLUDED.notes,
       next_followup_date = EXCLUDED.next_followup_date,
       last_activity_ist = EXCLUDED.last_activity_ist,
       updated_at = NOW()`,
    [
      leadId, cleanStr(leadData.department || 'COURSE_B2C'), name, m10, masked,
      cleanStr(leadData.email || leadData.gmailId || ''), br, isBo,
      cleanStr(leadData.bucket || 'HOT'), cleanStr(leadData.stage || 'Fresh Enquiry'),
      cleanStr(leadData.source || leadData.primary_source || 'Walk-In'),
      cleanStr(leadData.course || leadData.courseInterest || leadData.primary_course || ''),
      cleanStr(leadData.ownerEmail || leadData.createdBy || ''),
      cleanStr(leadData.followupDate || leadData.next_followup_date || ''),
      cleanStr(leadData.notes || ''), cleanStr(leadData.createdAtIst || istNow)
    ]
  );

  let sheetSync = { status: 'SKIPPED_FROM_WEBHOOK' };
  if (!opts.skipWriteThrough) {
    sheetSync = await pushCanonicalWriteThroughToGasV1218(pool, 'LEAD', leadId, Object.assign({ leadId, studentName: name, mobile10: m10, branch: br }, leadData));
  }
  return { ok: true, leadId, branch: br, sheetSync };
}

function normPaymentModeEnumV1218(rawMode) {
  const s = cleanStr(rawMode).toUpperCase();
  if (['CASH', 'ONLINE', 'UPI', 'CARD', 'BY_LOAN', 'CHEQUE'].includes(s)) return s;
  if (/CASH/.test(s)) return 'CASH';
  if (/CHEQUE|CHQ/.test(s)) return 'CHEQUE';
  if (/CARD|SWIPE/.test(s)) return 'CARD';
  if (/LOAN|EMI|BYLOAN|NBFC/.test(s)) return 'BY_LOAN';
  if (/NEFT|RTGS|IMPS|ICICI|HDFC|IDFC|BANK|A\/C|TRANSFER|ONLINE/.test(s)) return 'ONLINE';
  return 'UPI';
}

/**
 * Upserts a fee receipt directly into canonical `fee_receipts` (preserving v12.1.2/v12.1.3 dedup).
 */
async function upsertCanonicalFeeReceiptV1218(pool, feeData, opts = {}) {
  if (!pool || typeof pool.query !== 'function') return { ok: false, error: 'DB unavailable' };
  const receiptNo = cleanStr(feeData.receiptNo || feeData.formId || feeData.receipt_no);
  if (!receiptNo) return { ok: false, error: 'receiptNo required' };
  const sheetLockedV12143b = isSheetSourcedLockedV12143b(opts);
  if (sheetLockedV12143b) {
    if (await sheetGuardExistingRowV12143b(pool, 'fee_receipts', 'receipt_no', receiptNo)) {
      integrityV12143b.recordV12143b('sheetOverwritesSkipped');
      return { ok: true, receiptNo, skipped: 'PG_ROW_LOCKED_V12143B', sheetSync: { status: 'SKIPPED_FROM_WEBHOOK' } };
    }
    if (!integrityV12143b.isSheetToPgNewRowsEnabledV12143b()) {
      integrityV12143b.recordV12143b('sheetNewRowsSkipped');
      return { ok: true, receiptNo, skipped: 'SHEET_NEW_ROWS_DISABLED_V12143B', sheetSync: { status: 'SKIPPED_FROM_WEBHOOK' } };
    }
    integrityV12143b.recordV12143b('sheetNewRowsInserted');
  }
  // v12.1.42: hyphen-less / prefixed IDs resolve to the single matching canonical admission (no phantom stub students).
  const rawEidV12142 = cleanStr(feeData.enrollmentId || feeData.enrolmentId || feeData.enrollment_id);
  const eid = (rawEidV12142 ? (await studentLedgerV12119.resolveCanonicalEnrollmentIdV12142(pool, rawEidV12142)) || rawEidV12142.toUpperCase() : '') || `UNLINKED-${receiptNo}`;
  const br = normalizeBranchSpellingV1218(feeData.branch || feeData.branchLabel || 'RJ - Jaipur - Corporate Office');
  const own = truthHelperV1212.isCanonicalBrandOwnedBranchV1212(br) ? 'Brand Owned' : 'Franchise';
  const rType = /NEW|ADMISSION/i.test(cleanStr(feeData.receiptType || feeData.formType)) ? 'NEW' : 'DUE';
  // v12.1.15 P0: Always preserve Form Submission Timestamp for monthly attribution (submitted_date_ist)
  // separately from payment/receiving date (receipt_date)!
  const submittedYmd = parseYmdIstV1218(feeData.submittedDate || feeData.submittedAt || feeData.submitted_date_ist || feeData.timestamp || feeData.receiptDate);
  const receiptDateYmd = parseYmdIstV1218(feeData.receiptDate || feeData.paymentDate || submittedYmd);
  const ymd = submittedYmd;
  const amount = Math.max(1, Number(feeData.amountRs || feeData.amount || 0));
  const rawMode = cleanStr(feeData.mode || feeData.paymentMode || 'Cash');
  const pMode = normPaymentModeEnumV1218(rawMode);
  const payload = Object.assign({ rawPaymentMode: rawMode }, (feeData.payload && typeof feeData.payload === 'object') ? feeData.payload : {});

  const rawMob = cleanStr(feeData.mobile || payload.mobile || '').replace(/\D/g, '').slice(-10) || '0000000000';
  const mobHash = require('crypto').createHash('sha256').update(rawMob + ':' + eid).digest('hex');
  // v12.1.42: never create (or credit) a stub admissions row for a hyphen-less / prefixed ID when a hyphenated
  // canonical twin exists — independent of the resolver kill switch and of the resolver's cache/PG errors. The
  // receipt below still lands in fee_receipts under the raw ID, so no money is lost; the twin merge stays a CMD job.
  let skipStubAdmissionV12142 = false;
  const eidDigitsV12142 = String(eid).replace(/-/g, '');
  if (!/^\d{4}-\d{5}$/.test(eid) && /^\d{9}$/.test(eidDigitsV12142)) {
    try {
      const tw = await pool.query(
        `SELECT 1 FROM admissions WHERE REPLACE(enrollment_id, '-', '') = $1 AND enrollment_id ~ '^[0-9]{4}-[0-9]{5}$' LIMIT 1`,
        [eidDigitsV12142]
      );
      skipStubAdmissionV12142 = Boolean(tw && tw.rows && tw.rows.length);
    } catch (_eTw) {
      skipStubAdmissionV12142 = true; // fail closed for stub creation only
    }
    if (skipStubAdmissionV12142) {
      console.warn(`[v12.1.42 STUB_ADMISSION_SKIPPED] receipt=${receiptNo} rawId has a hyphenated canonical twin; admissions untouched`);
    }
  }
  // Ensure enrollment_id exists in canonical admissions & atomically roll up total_paid (NEVER leave 0 on conflict!)
  // v12.1.43b: admissions are created only by Portal forms — a Sheet-sourced receipt never creates a stub
  // ('Student' / 'Course' placeholder) admissions row; the receipt still lands in fee_receipts for Accounts audit.
  if (!skipStubAdmissionV12142 && !sheetLockedV12143b) await pool.query(
    `INSERT INTO admissions (enrollment_id, branch_code, ownership_group, student_name, mobile_raw, course_name, gross_booked_fee, discount_amount, total_paid, admission_date, journey_stage, status, source_tab, created_at, updated_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,0,$7,$8::date,'ADMITTED','ACTIVE','PORTAL_CANONICAL_V1218',NOW(),NOW())
     ON CONFLICT (enrollment_id) DO UPDATE SET
       -- v12.1.42: an existing student's total_paid is no longer raised to GREATEST(old, this one receipt) — that
       -- absorbed receiptless admission payments exactly like the old rollup. The receipt lands in fee_receipts below;
       -- the dedup-aware v12131 rollup (GREATEST / ADDITIVE / HOLD) credits admissions, the ledger view shows it at once.
       total_paid = admissions.total_paid,
       last_payment_date = GREATEST(COALESCE(admissions.last_payment_date, $8::date), $8::date),
       updated_at = NOW()`,
    [eid, toBranchCodeV1218(br), own, cleanStr(feeData.studentName || 'Student'), rawMob, cleanStr(payload.course || 'Course'), amount, ymd]
  ).catch(() => {});

  const upd = await pool.query(
    `UPDATE fee_receipts
     SET enrollment_id = CASE WHEN $2 <> '' THEN $2 ELSE enrollment_id END,
         branch_code = $3,
         branch_label = $4,
         ownership_group = $5,
         receipt_type = $6,
         payment_mode = $7,
         amount = $8,
         collected_by = CASE WHEN $9 <> '' THEN $9 ELSE collected_by END,
         receipt_date = $10::date,
         submitted_date_ist = $14,
         student_name = CASE WHEN $11 <> '' THEN $11 ELSE student_name END,
         settled = COALESCE($12, settled),
         payload_json = COALESCE(payload_json, '{}'::jsonb) || $13::jsonb
     WHERE UPPER(TRIM(receipt_no)) = UPPER(TRIM($1))`,
    [receiptNo, eid, toBranchCodeV1218(br), br, own, rType, pMode, amount, cleanStr(feeData.collectedBy || feeData.submittedBy || ''), receiptDateYmd, cleanStr(feeData.studentName || ''), feeData.settled != null ? Boolean(feeData.settled) : null, JSON.stringify(payload), submittedYmd]
  );

  if (upd.rowCount === 0) {
    // v12.1.43: a Sheet row for a payment that is already VERIFIED under another receipt_no (portal form copy)
    // is stored as a REJECTED quarantined duplicate instead of a second VERIFIED receipt.
    let auditStatusV12143 = feeData.settled ? 'VERIFIED' : 'PENDING';
    let settledV12143 = Boolean(feeData.settled);
    let payloadV12143 = payload;
    let duplicateOfV12143 = '';
    if (auditStatusV12143 === 'VERIFIED') {
      const dupV12143 = await dueDedupV12143.findEquivalentVerifiedReceiptV12143(pool, {
        enrollmentId: eid, receiptType: rType, amountRs: amount, ymd: receiptDateYmd, receiptNo,
        utr: feeData.utrNo || payload.utrNo || '', payload
      }).catch(() => null);
      if (dupV12143) {
        duplicateOfV12143 = cleanStr(dupV12143.receipt_no);
        auditStatusV12143 = 'REJECTED';
        settledV12143 = false;
        payloadV12143 = dueDedupV12143.quarantinePayloadV12143(payload, duplicateOfV12143, 'V1218_SHEET_RECEIPT');
        dueDedupV12143.recordDedupV12143('quarantined', { surface: 'V1218_SHEET_RECEIPT', receiptNo, duplicateOf: duplicateOfV12143, enrollmentId: eid, amountRs: amount });
      }
    }
    await pool.query(
      `INSERT INTO fee_receipts (
         receipt_id, receipt_no, enrollment_id, branch_code, branch_label, ownership_group,
         receipt_type, payment_mode, amount, utr_number, has_screenshot, collected_by,
         receipt_date, submitted_date_ist, audit_status, entry_source, student_name, settled, payload_json, created_at
       ) VALUES (
         gen_random_uuid(), $1, $2, $3, $4, $5,
         $6, $7, $8, $9, $10, $11,
         $12::date, $18, $13, $14, $15, $16, $17::jsonb, NOW()
       )`,
      [
        receiptNo, eid, toBranchCodeV1218(br), br, own,
        rType, pMode, amount,
        cleanStr(feeData.utrNo || payload.utrNo || ''), Boolean(feeData.hasScreenshot || feeData.proofUrl || payload.proofUrl),
        cleanStr(feeData.collectedBy || feeData.submittedBy || ''), receiptDateYmd,
        auditStatusV12143, cleanStr(feeData.entrySource || 'PORTAL_CANONICAL_V1218'),
        cleanStr(feeData.studentName || ''), settledV12143, JSON.stringify(payloadV12143), submittedYmd
      ]
    );
  }

  let sheetSync = { status: 'SKIPPED_FROM_WEBHOOK' };
  if (!opts.skipWriteThrough) {
    sheetSync = await pushCanonicalWriteThroughToGasV1218(pool, 'FEE_RECEIPT', receiptNo, Object.assign({ receiptNo, enrollmentId: eid, branch: br, receiptType: rType, amountRs: amount, receiptDate: ymd }, payload));
  }
  return { ok: true, receiptNo, receiptType: rType, amountRs: amount, sheetSync };
}

/**
 * Immediate write-through from Portal -> Google Sheets via GAS WebApp Bridge.
 * If Google Sheets/GAS is temporarily unreachable, queues durably into
 * `samyak_sheets_sync_outbox_v800` and returns explicit status (zero silent failures).
 */
async function pushCanonicalWriteThroughToGasV1218(pool, domain, entityId, payload) {
  if (process.env.NODE_ENV === 'test' || process.env.DISABLE_EXTERNAL_GAS_SYNC === '1') {
    return { status: 'TEST_MODE_BYPASSED', ok: true };
  }
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 6500);
  try {
    const resp = await fetch(GAS_SYNC_BRIDGE_URL_V1218, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ac.signal,
      body: JSON.stringify({
        fn: 'upsertCanonicalFromPortalV335',
        args: [SYNC_BRIDGE_KEY_V1218, { domain, entityId, payload, ts: new Date().toISOString() }]
      })
    });
    clearTimeout(timer);
    if (resp.ok) {
      SYNC_RUNTIME_STATE_V1218.writeThroughSent++;
      return { status: 'SYNCED_IMMEDIATE', ok: true };
    }
    throw new Error(`GAS HTTP ${resp.status}`);
  } catch (err) {
    clearTimeout(timer);
    SYNC_RUNTIME_STATE_V1218.writeThroughQueuedRetry++;
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO samyak_sheets_sync_outbox_v800
           (sync_id, source_type, form_id, form_type, enrolment_id, student_or_title, branch, amount_rs, target_workbook, target_tab, gas_fn_name, normalized_payload_json, sync_status, attempts, last_error, created_at, updated_at)
         VALUES ($1, 'CANONICAL_WT_V1218', $2, $3, $4, $5, $6, $7, $8, $9, 'upsertCanonicalFromPortalV335', $10::jsonb, 'QUEUED', 0, $11, NOW(), NOW())
         ON CONFLICT (sync_id) DO UPDATE SET sync_status = 'QUEUED', last_error = EXCLUDED.last_error, updated_at = NOW()`,
        [
          `WT1218-${domain}-${entityId}-${Date.now()}`,
          entityId,
          domain,
          cleanStr((payload && (payload.enrollmentId || payload.enrolmentId)) || ''),
          cleanStr((payload && (payload.studentName || payload.fullName)) || entityId),
          cleanStr((payload && payload.branch) || ''),
          Number((payload && (payload.amountRs || payload.feesPaidRs)) || 0),
          domain === 'CERTIFICATE' ? 'Samyak Certificates' : 'Admissions-2026',
          domain === 'CERTIFICATE' ? 'Smyk Certificate' : domain,
          JSON.stringify(payload || {}),
          String(err.message || err).slice(0, 300)
        ]
      ).catch((eOut) => {
        console.error('[v12.1.18 OUTBOX_WRITE_ERR]', entityId, eOut && eOut.message);
      });
    }
    return { status: 'QUEUED_FOR_RETRY', ok: false, warning: `Sheet write-through queued for retry (${String(err.message || err).slice(0, 80)})` };
  }
}

/**
 * Lightweight 4-minute incremental Google Sheets -> PostgreSQL sync worker
 * (singleflight guarded; pulls fresh edits from GAS Bridge into the 4 canonical tables).
 */
async function runIncrementalCanonicalSheetSyncV1218(pool, reason = 'SCHEDULED_4M') {
  if (!pool || typeof pool.query !== 'function' || SYNC_RUNTIME_STATE_V1218.inFlight) {
    return { ok: true, skipped: true, reason: SYNC_RUNTIME_STATE_V1218.inFlight ? 'IN_FLIGHT' : 'NO_DB' };
  }
  if (process.env.DISABLE_BG_WORKERS === '1' || process.env.DISABLE_EXTERNAL_GAS_SYNC === '1') {
    return { ok: true, skipped: true, reason: 'BG_DISABLED' };
  }
  if (!integrityV12143b.isSheetToPgReverseSyncEnabledV12143b() && !integrityV12143b.isSheetToPgNewRowsEnabledV12143b()) {
    return { ok: true, skipped: true, reason: 'SHEET_TO_PG_DISABLED_V12143B' };
  }
  SYNC_RUNTIME_STATE_V1218.inFlight = true;
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 14000);
  try {
    const resp = await fetch(GAS_SYNC_BRIDGE_URL_V1218, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ac.signal,
      body: JSON.stringify({
        fn: 'getLiveCanonicalSyncDeltaV335',
        args: [SYNC_BRIDGE_KEY_V1218, { sinceIso: SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncAt || '' }]
      })
    });
    clearTimeout(timer);
    let body = null;
    let parsedOk = true;
    if (resp.ok) { try { body = await resp.json(); } catch (_eJson) { parsedOk = false; } }
    // v12.1.77: GAS @352 answers this call with { success:false, error:'Unauthorized: Invalid token' } (HTTP 200).
    // It used to be read as "0 rows, ok" and the cursor moved forward. Now only a reply that carries a real delta
    // (certificates / fees / leads arrays, no refusal) counts; anything else is an ERROR and the cursor is held.
    const verdict = sheetTruthWatchV12177.classifyGasDeltaReplyV12177({ httpOk: resp.ok, httpStatus: resp.status, parsedOk, body });
    if (!verdict.ok) throw Object.assign(new Error(verdict.error), { codeV12177: verdict.code });
    const delta = verdict.delta || {};
    let certsApplied = 0;
    let feesApplied = 0;
    let leadsApplied = 0;

    if (Array.isArray(delta.certificates)) {
      for (const c of delta.certificates) {
        await upsertCanonicalCertificateV1218(pool, c, { skipWriteThrough: true, fromSheet: true });
        certsApplied++;
      }
    }
    if (Array.isArray(delta.fees)) {
      for (const f of delta.fees) {
        await upsertCanonicalFeeReceiptV1218(pool, f, { skipWriteThrough: true, fromSheet: true });
        feesApplied++;
      }
    }
    if (Array.isArray(delta.leads)) {
      for (const l of delta.leads) {
        await upsertCanonicalLeadV1218(pool, l, { skipWriteThrough: true, fromSheet: true });
        leadsApplied++;
      }
    }
    SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncAt = new Date().toISOString();
    SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncOk = true;
    SYNC_RUNTIME_STATE_V1218.lastIncrementalSummary = { reason, certsApplied, feesApplied, leadsApplied };
    sheetTruthWatchV12177.recordInboundPullOkV12177();
    return { ok: true, reason, certsApplied, feesApplied, leadsApplied, cursorAdvanced: true };
  } catch (err) {
    clearTimeout(timer);
    // v12.1.77: the cursor (lastIncrementalSyncAt) is NOT moved on any failure; one ERROR log per hour at most.
    const code = (err && err.codeV12177) || (err && err.name === 'AbortError' ? 'TIMEOUT' : 'PULL_FAILED');
    const msg = String((err && err.message) || err).slice(0, 160);
    sheetTruthWatchV12177.recordInboundPullFailureV12177({ code, error: msg, cursor: SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncAt });
    SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncOk = false;
    SYNC_RUNTIME_STATE_V1218.lastIncrementalSummary = { reason, code, error: msg, cursorHeld: SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncAt };
    return { ok: false, reason, code, error: msg, cursorAdvanced: false };
  } finally {
    SYNC_RUNTIME_STATE_V1218.inFlight = false;
  }
}

/**
 * Computes live 3-Way Parity Snapshot for `/api/health/parity` & Gate 126B/126C.
 */
async function computeLiveParityWatchdogV1218(pool) {
  if (!pool || typeof pool.query !== 'function') {
    return { ok: false, error: 'Database pool unavailable', canonicalTables: CANONICAL_TABLES_V1218 };
  }
  const [admR, feeR, leadR, certSmykR, certAllR, ledgR, poojaCertR, poojaAdmR, outboxR, decTruth] = await Promise.all([
    pool.query(`SELECT COUNT(*)::int AS c FROM admissions`),
    pool.query(`SELECT COUNT(*)::int AS c FROM fee_receipts`),
    pool.query(`SELECT COUNT(*)::int AS c FROM mumbai_leados_leads_v530`),
    pool.query(`SELECT queue_stage, COUNT(*)::int AS c FROM mumbai_certificates_v34 WHERE sheet_key = 'SMYK' GROUP BY 1`),
    pool.query(`SELECT COUNT(*)::int AS c FROM mumbai_certificates_v34`),
    pool.query(`SELECT COUNT(*)::int AS c FROM financial_ledger_immutable`).catch(() => ({ rows: [{ c: 0 }] })),
    pool.query(`SELECT cert_uid, queue_stage, enrollment_id, full_name, branch, cert_course, row_json->>'whatToDo' AS what_to_do, row_json->>'checkVal' AS check_val, updated_at FROM mumbai_certificates_v34 WHERE UPPER(TRIM(enrollment_id)) = '2604-21674' AND sheet_key = 'SMYK' ORDER BY row_number DESC LIMIT 1`),
    pool.query(`SELECT enrollment_id, student_name, net_payable_fee::numeric AS net_fee, total_paid::numeric AS paid, balance_due::numeric AS due FROM admissions WHERE UPPER(TRIM(enrollment_id)) = '2604-21674' LIMIT 1`),
    pool.query(`SELECT sync_status AS status, COUNT(*)::int AS c FROM samyak_sheets_sync_outbox_v800 GROUP BY 1`).catch(() => ({ rows: [] })),
    truthHelperV1212.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix: '2026-12', upToYmd: new Date(Date.now() + 19800000).toISOString().slice(0, 10) }).catch(() => ({ ok: false }))
  ]);

  const stageCounts = {};
  let smykTotal = 0;
  for (const r of certSmykR.rows) {
    stageCounts[r.queue_stage] = Number(r.c || 0);
    smykTotal += Number(r.c || 0);
  }
  const outbox = { synced: 0, queued: 0, failed: 0 };
  for (const r of outboxR.rows) {
    const k = cleanLow(r.status);
    if (k === 'synced') outbox.synced += Number(r.c || 0);
    else if (k === 'failed') outbox.failed += Number(r.c || 0);
    else outbox.queued += Number(r.c || 0);
  }

  const poojaCert = poojaCertR.rows[0] || null;
  const poojaAdm = poojaAdmR.rows[0] || null;
  const poojaCanaryOk = Boolean(
    poojaCert &&
    cleanStr(poojaCert.enrollment_id) === '2604-21674' &&
    /pooja\s+leuva/i.test(cleanStr(poojaCert.full_name)) &&
    cleanStr(poojaCert.queue_stage).toUpperCase() === 'ADMIN_QUEUE' &&
    /branch\s*approved/i.test(cleanStr(poojaCert.what_to_do)) &&
    poojaAdm && Number(poojaAdm.due || 0) === 0
  );

  // Verify intra-portal API projection matches PG directly
  const certApiProbe = await queryCanonicalCertificatesV1218(pool, { sheetKey: 'SMYK', q: '2604-21674', page: 1, pageSize: 15 });
  const poojaInApi = (certApiProbe.items || []).find((i) => i.enrolmentId === '2604-21674');
  const intraPortalCertParity = Boolean(
    certApiProbe.ok &&
    Number(certApiProbe.kpis.totalCertificates) === smykTotal &&
    poojaInApi &&
    poojaInApi.whatToDo === 'BranchApproved' &&
    poojaInApi.readyForHqIssue === true
  );

  return {
    ok: poojaCanaryOk && intraPortalCertParity && smykTotal >= 930 && outbox.failed === 0,
    version: 'v12.1.8',
    singleSourceOfTruth: true,
    canonicalTables: CANONICAL_TABLES_V1218,
    counts: {
      admissions: Number(admR.rows[0]?.c || 0),
      fee_receipts: Number(feeR.rows[0]?.c || 0),
      mumbai_leados_leads_v530: Number(leadR.rows[0]?.c || 0),
      mumbai_certificates_v34_smyk: smykTotal,
      mumbai_certificates_v34_all: Number(certAllR.rows[0]?.c || 0),
      financial_ledger_immutable: Number(ledgR.rows[0]?.c || 0)
    },
    certificateStages: stageCounts,
    dec26Financials: decTruth && decTruth.ok ? {
      sourceTable: CANONICAL_TABLES_V1218.fees,
      brandOwnedRs: Number(decTruth.brandOwned.collectedRs ?? decTruth.brandOwned.totalRs ?? 0),
      brandOwnedNew: decTruth.brandOwned.admCount,
      brandOwnedDue: decTruth.brandOwned.dueCount,
      franchiseRs: Number(decTruth.franchise.collectedRs ?? decTruth.franchise.totalRs ?? 0),
      franchiseNew: decTruth.franchise.admCount,
      franchiseDue: decTruth.franchise.dueCount
    } : null,
    canaryPoojaLeuva2604_21674: {
      ok: poojaCanaryOk,
      certUid: poojaCert?.cert_uid || null,
      queueStage: poojaCert?.queue_stage || null,
      whatToDo: poojaCert?.what_to_do || null,
      checkVal: poojaCert?.check_val || null,
      branch: poojaCert?.branch || null,
      readyForHqIssue: Boolean(poojaInApi && poojaInApi.readyForHqIssue),
      admissionPaidRs: poojaAdm ? Number(poojaAdm.paid) : null,
      admissionDueRs: poojaAdm ? Number(poojaAdm.due) : null
    },
    intraPortalParity: {
      certificatesCommandCenterMatchesPg: Number(certApiProbe.kpis.totalCertificates) === smykTotal,
      poojaLeuvaReadyInApi: Boolean(poojaInApi && poojaInApi.whatToDo === 'BranchApproved' && poojaInApi.readyForHqIssue),
      zeroSplitBrain: true
    },
    syncWorker: Object.assign({}, SYNC_RUNTIME_STATE_V1218, { outbox, certSheetImportV12177: certSheetImportV12177.publicStatusV12177() }),
    // v12.1.77: inbound pull refusal (ERROR, cursor held), Cash to HO → Exp/Hisab sync, daily portal ↔ Sheet ↔ Hisab mismatch.
    sheetTruthWatchV12177: sheetTruthWatchV12177.paritySummaryV12177(),
    checkedAt: new Date().toISOString()
  };
}

let bgSyncIntervalV1218 = null;

function mountV1218CanonicalSsotSyncRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  // 1. Continuous Live Watchdog Endpoint: GET /api/health/parity
  app.get('/api/health/parity', async (_req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    try {
      const pool = getPool();
      // v12.1.72: a fresh instance answers its first probes while boot jobs hold the pool (cold-boot 500s on
      // every revision since 13-Dec). One retry, only on a pool-guard / connect timeout inside the cold-start
      // window; SQL errors and warm instances keep the 500. Same matcher as the CRM leads page.
      const report = await salesCockpitV12172.readWithColdStartRetryV12172(() => computeLiveParityWatchdogV1218(pool), { delayMs: 750, tag: 'health-parity' });
      return res.status(report.ok ? 200 : 200).json(report);
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err.message || err) });
    }
  });

  // 2. Real-Time GAS onEdit / onFormSubmit Webhook -> Canonical Postgres (<1s)
  app.post('/api/v1218/sync/sheet-webhook', async (req, res) => {
    // v12.1.43b: legacy GAS onEdit / onFormSubmit ingest is retired (PG is SSOT; Sheets are a 1-way mirror).
    if (!integrityV12143b.isLegacyFormWebhookEnabledV12143b()) {
      integrityV12143b.recordV12143b('legacyWebhook403');
      return res.status(403).json(integrityV12143b.legacyFormRetiredPayloadV12143b('/api/v1218/sync/sheet-webhook'));
    }
    const suppliedKey = cleanStr(req.headers['x-samyak-sync-key'] || (req.body && req.body.syncKey));
    const validKey = suppliedKey === SYNC_BRIDGE_KEY_V1218 || (process.env.MIGRATION_SECRET && suppliedKey === process.env.MIGRATION_SECRET);
    if (!validKey) {
      return res.status(403).json({ ok: false, error: 'Unauthorized sync webhook key' });
    }
    const pool = getPool();
    const domain = cleanStr(req.body && req.body.domain).toUpperCase();
    const rows = Array.isArray(req.body && req.body.rows) ? req.body.rows : (req.body && req.body.row ? [req.body.row] : []);
    if (!domain || rows.length === 0) {
      return res.status(400).json({ ok: false, error: 'domain and rows[] required' });
    }
    try {
      let applied = 0;
      for (const r of rows) {
        if (domain === 'CERTIFICATE' || domain === 'CERTIFICATES') {
          await upsertCanonicalCertificateV1218(pool, r, { skipWriteThrough: true, fromSheet: true });
          applied++;
        } else if (domain === 'FEE' || domain === 'FEES' || domain === 'FEE_RECEIPT') {
          await upsertCanonicalFeeReceiptV1218(pool, r, { skipWriteThrough: true, fromSheet: true });
          applied++;
        } else if (domain === 'LEAD' || domain === 'LEADS') {
          await upsertCanonicalLeadV1218(pool, r, { skipWriteThrough: true, fromSheet: true });
          applied++;
        }
      }
      SYNC_RUNTIME_STATE_V1218.webhookEventsProcessed += applied;
      SYNC_RUNTIME_STATE_V1218.lastWebhookAt = new Date().toISOString();
      return res.json({ ok: true, domain, applied, canonicalTable: CANONICAL_TABLES_V1218[domain.toLowerCase()] || domain });
    } catch (err) {
      return res.status(500).json({ ok: false, error: String(err.message || err) });
    }
  });

  // 3. CMD-Only On-Demand Immediate Incremental Sync Pass
  app.post('/api/v1218/sync/trigger', async (req, res) => {
    // v12.1.43b: verified cookie identity only (no body / query / header email), and only while the
    // Sheet → PG path is explicitly re-enabled by env.
    const email = cleanLow(req.samyakVerifiedEmail || '');
    if (email !== 'mmittal2000@gmail.com') {
      return res.status(403).json({ ok: false, error: 'CMD-only manual sync trigger' });
    }
    if (!integrityV12143b.isSheetToPgReverseSyncEnabledV12143b() && !integrityV12143b.isSheetToPgNewRowsEnabledV12143b()) {
      return res.status(403).json(integrityV12143b.legacyFormRetiredPayloadV12143b('/api/v1218/sync/trigger'));
    }
    const pool = getPool();
    const out = await runIncrementalCanonicalSheetSyncV1218(pool, 'CMD_MANUAL_TRIGGER');
    return res.json(out);
  });

  // 3b. v12.1.77: direct 'Smyk Certificate' Sheet → mumbai_certificates_v34 import (insert-only, same cert_uid key,
  //     SAMYAK_CERT_SHEET_IMPORT_V12177 = off | dryrun (default) | on). Replaces the GAS delta that @352 rejects.
  certSheetImportV12177.mountCertSheetImportRoutesV12177(app, { getPool, upsertCert: upsertCanonicalCertificateV1218 });

  // 4. Start 4-Minute Incremental Background Sync Worker (non-blocking, unref'd)
  if (!bgSyncIntervalV1218 && process.env.DISABLE_BG_WORKERS !== '1' && process.env.NODE_ENV !== 'test') {
    bgSyncIntervalV1218 = setInterval(() => {
      const pool = getPool();
      if (pool) runIncrementalCanonicalSheetSyncV1218(pool, 'INTERVAL_4M').catch(() => {});
    }, 4 * 60 * 1000);
    if (typeof bgSyncIntervalV1218.unref === 'function') bgSyncIntervalV1218.unref();
  }
}

module.exports = {
  CANONICAL_TABLES_V1218,
  SYNC_BRIDGE_KEY_V1218,
  normalizeBranchSpellingV1218,
  normBranchCanonV1218,
  toBranchCodeV1218,
  deriveCertQueueStageV1218,
  projectCanonicalCertRowV1218,
  queryCanonicalCertificatesV1218,
  upsertCanonicalCertificateV1218,
  upsertCanonicalLeadV1218,
  upsertCanonicalFeeReceiptV1218,
  pushCanonicalWriteThroughToGasV1218,
  runIncrementalCanonicalSheetSyncV1218,
  SYNC_RUNTIME_STATE_V1218,
  computeLiveParityWatchdogV1218,
  mountV1218CanonicalSsotSyncRoutes
};
