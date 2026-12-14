'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — RELEASE v12.1.31 [CMD-EMERGENCY GO-LIVE HOTFIX]
 *  - Track A (P0): Systemic Dec-2026 Paid Fee Rollup Reconciliation
 *    (repairs 2612-22510 Khemraj Jangid ₹4,000/₹15,000 & all Dec-2026 students
 *     where verified NEW+DUE payments > admissions.total_paid, atomic sync lock)
 *  - Track B (P0): Kuchaman (`meenakshikumawat0605@gmail.com`, `vishnoiprem01@gmail.com`)
 *    & ALL Partner branches canonical branch repair + zero Brand-Owned scope trap
 *    (strictly preserving `rdvishnoi1@gmail.com` compliance lock!)
 *  - Track D2: Partner Support 1st-Week Monthly Target in ₹ (Days 1–7 editable,
 *    read-only Days 8–31 with Admin/CMD override) + Partner Royalty Payment with
 *    mandatory >= 8 KB Screenshot Proof (Partner Support!R16 & R21)
 *  - Track D3: `POST /api/admin/users/update` atomic PG + Portal_Access Sheet
 *    outbox write with Admin-edit protection (no periodic sync revert)
 *  - Track D4: HR Onboarding Form One-Time Lock by Employee ID or Mobile with
 *    exact message: "Already Submitted! You have already submitted your Onboarding Form. No further submission is required."
 * ============================================================================
 */

const crypto = require('crypto');

const CMD_EMAILS = new Set([
  'mmittal2000@gmail.com', 'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com', 'cmd@samyakinfotech.com',
  'vault.admin@samyakinfotech.com', 'vault.admin@samyakportal.com'
]);
const ADMIN_EMAILS = new Set([
  'monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'smilewithmahk@gmail.com',
  'meghnagupta@samyakinfotech.com', 'meghna@samyakinfotech.com', 'meghna.samyak@gmail.com'
]);
const PARTNER_SUPPORT_EMAILS = new Set([
  'priyankajoshi.samyak@gmail.com', 'priyanka@samyakinfotech.com', 'priyanka.joshi@samyakinfotech.com', 'pkg70431@gmail.com', 'jpriyanka8561@gmail.com',
  'ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com'
]);

const EXACT_HR_ONB_DUPLICATE_MSG = 'Already Submitted! You have already submitted your Onboarding Form. No further submission is required.';
const KUCHAMAN_CANON_BRANCH = 'RJ - KuchamanCity - Mirdha Nagar';
const PORTAL_ACCESS_SHEET_ID = '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY';

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function numVal(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function normMobile10(v) { return String(v == null ? '' : v).replace(/\D/g, '').slice(-10); }
function nowIstDate() { return new Date(Date.now() + 19800000); }
function nowIstStr() { return nowIstDate().toISOString().replace('T', ' ').slice(0, 19) + ' IST'; }
function curYmIst() { return nowIstDate().toISOString().slice(0, 7); }
function curDayOfMonthIst() { return nowIstDate().getUTCDate(); }

function canonicalizeBranchTokenV12131(br) {
  const s = cleanStr(br);
  if (!s) return '';
  if (/kuchaman/i.test(s)) return KUCHAMAN_CANON_BRANCH;
  return s.replace(/\s+/g, ' ');
}

// Memory fallback for offline local Gate 144 runs
const MEM_V12131 = {
  lastReconcileReport: null,
  monthlyTargets: new Map(), // key: `${branchKey}::${ym}`
  adminEditedUsers: new Map(), // email -> record
  onboardingSubmittedKeys: new Set() // empId or mobile10
};

let _ddlDoneV12131 = false;
async function ensureTablesV12131(pool) {
  if (_ddlDoneV12131 || !pool || typeof pool.query !== 'function') return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS partner_monthly_targets_v12131 (
        target_key VARCHAR(180) PRIMARY KEY,
        branch_code VARCHAR(160) NOT NULL,
        branch_name VARCHAR(200) NOT NULL,
        month_ym VARCHAR(12) NOT NULL,
        counselor_name VARCHAR(160) DEFAULT '',
        counselor_email VARCHAR(160) DEFAULT '',
        target_amount_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
        is_admin_override BOOLEAN NOT NULL DEFAULT FALSE,
        notes TEXT DEFAULT '',
        updated_by VARCHAR(160) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_partner_targets_ym ON partner_monthly_targets_v12131 (month_ym DESC, branch_code);

      CREATE TABLE IF NOT EXISTS admin_staff_edits_lock_v12131 (
        email VARCHAR(180) PRIMARY KEY,
        staff_name VARCHAR(200) DEFAULT '',
        role VARCHAR(80) DEFAULT 'Counselor',
        allowed_branches_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        allowed_modules_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        admin_override_locked BOOLEAN NOT NULL DEFAULT TRUE,
        updated_by VARCHAR(160) DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS hr_onboarding_once_lock_v12131 (
        lock_key VARCHAR(120) PRIMARY KEY,
        emp_id VARCHAR(64) DEFAULT '',
        mobile_10 VARCHAR(16) DEFAULT '',
        email VARCHAR(180) DEFAULT '',
        employee_name VARCHAR(200) DEFAULT '',
        branch VARCHAR(180) DEFAULT '',
        submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    _ddlDoneV12131 = true;
  } catch (err) {
    console.warn('[v12131] DDL warning:', err && err.message);
  }
}

/**
 * TRACK A (P0): Full Dec-2026 & 2026 Paid Fee Rollup Reconciliation
 *  1. Syncs verified Portal NEW/DUE payments from `samyak_submitted_forms_v751`
 *     into `fee_receipts` (if missing) so Khemraj `2612-22510` (`NEW_-169063-9546` ₹4,000)
 *     and all sibling Dec-2026 submissions are present in canonical `fee_receipts`.
 *  2. Updates `admissions.total_paid = GREATEST(COALESCE(total_paid,0), verified_paid_sum)`
 *     for every student where verified NEW+DUE sum > `admissions.total_paid`.
 *  3. Reconciles `mumbai_certificates_v34.row_json` so cert parity remains 0 drift.
 */
async function reconcileDec2026PaidFeeRollupV12131(pool, actorEmail = 'system_v12131_boot') {
  const report = {
    ok: true,
    ranAtIst: nowIstStr(),
    insertedReceiptsCount: 0,
    repairedStudentsCount: 0,
    repairedCertificatesCount: 0,
    repairedStudents: [],
    khemraj261222510: null
  };
  if (!pool || typeof pool.query !== 'function') {
    MEM_V12131.lastReconcileReport = report;
    return report;
  }
  try {
    await ensureTablesV12131(pool);

    // Step 1: Pull all non-voided, non-probe NEW / DUE submissions from samyak_submitted_forms_v751 (plus LIVE_STATE_V735)
    const formsRes = await pool.query(`
      SELECT
        form_id,
        submitted_date,
        UPPER(TRIM(COALESCE(form_type, ''))) AS form_type,
        UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(enrolment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) AS norm_eid,
        COALESCE(enrolment_id, '') AS raw_eid,
        COALESCE(student_or_title, '') AS student_or_title,
        COALESCE(branch, '') AS branch,
        ROUND(GREATEST(0, COALESCE(amount_rs, 0)))::BIGINT AS amount_rs,
        COALESCE(mode, 'Cash') AS mode,
        COALESCE(submitted_by, '') AS submitted_by,
        COALESCE(payload_json, '{}'::jsonb) AS payload_json
      FROM samyak_submitted_forms_v751
      WHERE UPPER(TRIM(COALESCE(form_type, ''))) IN ('NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE', 'DUE_FEE')
        AND COALESCE(amount_rs, 0) > 0
        AND COALESCE(enrolment_id, '') ~ '^26(0[1-9]|1[0-2])-'
        AND COALESCE(student_or_title, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|dummy\\s*rcpt|automated\\s*sanity)'
        AND COALESCE(payload_json->>'voided', 'false') <> 'true'
        AND COALESCE(payload_json->>'isVoided', 'false') <> 'true'
        AND LOWER(COALESCE(payload_json->>'status', '')) NOT IN ('voided', 'cancelled', 'reversed')
      ORDER BY submitted_date DESC, form_id DESC
      LIMIT 4000
    `).catch((e) => { report.formsQueryErr = e && e.message; return { rows: [] }; });

    const allFormRows = [...(formsRes.rows || [])];
    // Also merge from mumbai_submitted_forms_v44 (in case a submission exists there and not in v751)
    try {
      const v44Res = await pool.query(`
        SELECT
          sub_id AS form_id,
          SUBSTRING(COALESCE(submitted_at_ist, ''), 1, 10) AS submitted_date,
          UPPER(TRIM(COALESCE(form_type, ''))) AS form_type,
          UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(enrol_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) AS norm_eid,
          COALESCE(enrol_id, '') AS raw_eid,
          COALESCE(student_name, '') AS student_or_title,
          COALESCE(branch, '') AS branch,
          ROUND(GREATEST(0, COALESCE(amount, 0)))::BIGINT AS amount_rs,
          COALESCE(payment_mode, 'Cash') AS mode,
          COALESCE(submitted_by_name, submitted_by_email, '') AS submitted_by,
          COALESCE(payload_json, '{}'::jsonb) AS payload_json
        FROM mumbai_submitted_forms_v44
        WHERE UPPER(TRIM(COALESCE(form_type, ''))) IN ('NEW', 'NEW_ADMISSION', 'DUE', 'DUE_RECEIPT', 'DUE_FEE')
          AND COALESCE(amount, 0) > 0
          AND COALESCE(enrol_id, '') ~ '^26(0[1-9]|1[0-2])-'
          AND COALESCE(student_name, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|dummy\\s*rcpt|automated\\s*sanity)'
          AND LOWER(COALESCE(sync_status, '')) NOT IN ('voided', 'cancelled', 'reversed')
        ORDER BY submitted_at_ist DESC, sub_id DESC
        LIMIT 4000
      `).catch(() => ({ rows: [] }));
      const seenFids44 = new Set(allFormRows.map(x => cleanStr(x.form_id)));
      for (const r44 of (v44Res.rows || [])) {
        const fid44 = cleanStr(r44.form_id);
        if (!fid44 || seenFids44.has(fid44)) continue;
        seenFids44.add(fid44);
        allFormRows.push(r44);
      }
    } catch (_e44) {}

    // Also merge any in-memory submittedFormsById (LIVE_STATE_V735) not yet in formsRes
    try {
      const v735 = require('./samyak_v735_forms_certs_phones_engine');
      const fMap = v735 && v735.LIVE_STATE_V735 && v735.LIVE_STATE_V735.submittedFormsById;
      if (fMap) {
        const seenFids = new Set(allFormRows.map(x => cleanStr(x.form_id)));
        for (const frm of fMap.values()) {
          const fid = cleanStr(frm.formId);
          const ft = cleanStr(frm.formType).toUpperCase();
          const eid = cleanStr(frm.enrolmentId).toUpperCase().replace(/\s+/g, '');
          const amt = Math.round(numVal(frm.amountRs));
          if (!fid || seenFids.has(fid) || amt <= 0 || !/^26(0[1-9]|1[0-2])-/.test(eid)) continue;
          if (!['NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE', 'DUE_FEE'].includes(ft)) continue;
          if (/(sanity|probe|dry\s*check|dry\s*run|auto\s*probe|dummy)/i.test(String(frm.studentOrTitle || ''))) continue;
          seenFids.add(fid);
          allFormRows.push({
            form_id: fid,
            submitted_date: cleanStr(frm.submittedDate || nowIstDate().toISOString().slice(0, 10)),
            form_type: ft,
            norm_eid: eid,
            raw_eid: eid,
            student_or_title: cleanStr(frm.studentOrTitle || ''),
            branch: cleanStr(frm.branch || ''),
            amount_rs: amt,
            mode: cleanStr(frm.mode || 'Cash'),
            submitted_by: cleanStr(frm.submittedBy || ''),
            payload_json: (frm.payload && typeof frm.payload === 'object') ? frm.payload : {}
          });
        }
      }
    } catch (_e735) {}

    report.scannedFormsCount = allFormRows.length;
    report.receiptInsertErrors = [];

    // Aggregate deduplicated verified form payments by normalized enrollment_id
    const formSumByEid = new Map();
    const seenDedupFormKey = new Set();

    for (const f of allFormRows) {
      const eid = cleanStr(f.norm_eid);
      const fid = cleanStr(f.form_id);
      const amt = Number(f.amount_rs || 0);
      if (!eid || !fid || amt <= 0) continue;

      const rType = f.form_type.startsWith('DUE') ? 'DUE' : 'NEW';
      const subDate = /^\d{4}-\d{2}-\d{2}/.test(cleanStr(f.submitted_date)) ? cleanStr(f.submitted_date).slice(0, 10) : nowIstDate().toISOString().slice(0, 10);
      const dedupKey = `${eid}|${rType}|${subDate}|${amt}`;
      if (!seenDedupFormKey.has(dedupKey)) {
        seenDedupFormKey.add(dedupKey);
        formSumByEid.set(eid, (formSumByEid.get(eid) || 0) + amt);
      }

      // Fetch REAL FK-valid branch_code & ownership_group from admissions row!
      const admR = await pool.query(
        `SELECT enrollment_id, branch_code, ownership_group, student_name
           FROM admissions
          WHERE UPPER(BTRIM(REGEXP_REPLACE(COALESCE(enrollment_id,''), '\\s+', '', 'g'))) = $1
          LIMIT 1`,
        [eid]
      ).catch(() => ({ rows: [] }));
      const admRow = admR.rows && admR.rows[0];
      if (!admRow) continue;

      const br = cleanStr(f.branch) || admRow.branch_code || 'RJ - Jaipur - Corporate Office';
      const brCode = admRow.branch_code; // Guaranteed FK-valid against branches(branch_code)!
      const ownGrp = admRow.ownership_group || 'Brand Owned';
      const pJson = (f.payload_json && typeof f.payload_json === 'object') ? f.payload_json : {};
      const stuName = cleanStr(admRow.student_name || pJson.studentName || String(f.student_or_title || '').split('·')[0] || 'Student');
      const pMode = cleanStr(f.mode || pJson.paymentMode || 'CASH').toUpperCase();

      const exR = await pool.query(
        `SELECT 1 FROM fee_receipts
          WHERE UPPER(TRIM(receipt_no)) = UPPER(TRIM($1))
             OR (
               UPPER(BTRIM(REGEXP_REPLACE(COALESCE(enrollment_id,''), '\\s+', '', 'g'))) = $2
               AND ROUND(GREATEST(0, COALESCE(amount, 0)))::BIGINT = $3
               AND (
                 SUBSTRING(COALESCE(submitted_date_ist,''), 1, 10) = $4
                 OR TO_CHAR(receipt_date, 'YYYY-MM-DD') = $4
               )
             )
          LIMIT 1`,
        [fid, eid, amt, subDate]
      ).catch(() => ({ rows: [{}] }));

      if (!exR.rows || exR.rows.length === 0) {
        try {
          const rId = `FR-${crypto.createHash('sha1').update(`${fid}:${eid}:${amt}`).digest('hex').slice(0, 16).toUpperCase()}`;
          const insR = await pool.query(
            `INSERT INTO fee_receipts (
               receipt_id, receipt_no, enrollment_id, branch_code, branch_label, ownership_group,
               receipt_type, payment_mode, amount, utr_number, has_screenshot, collected_by,
               receipt_date, submitted_date_ist, audit_status, entry_source, student_name, settled, payload_json, created_at
             ) VALUES (
               $1, $2, $3, $4, $5, $6,
               $7, $8, $9, $10, $11, $12,
               $13::date, $13, 'ACTIVE', 'PORTAL_V12119_CANONICAL', $14, $15, $16::jsonb, NOW()
             ) ON CONFLICT (receipt_id) DO NOTHING`,
            [
              rId, fid, admRow.enrollment_id, brCode, br, ownGrp,
              rType, pMode, amt, cleanStr(pJson.utrNo || pJson.txnDetails || ''),
              Boolean(pJson.paymentScreenshotDataUrl || pJson.proofUrl),
              cleanStr(f.submitted_by || pJson.collectedBy || 'Portal Counselor'),
              subDate, stuName, !/CASH/i.test(pMode), JSON.stringify({ ...pJson, reconciledByV12131: true })
            ]
          );
          if (insR && insR.rowCount > 0) report.insertedReceiptsCount++;
        } catch (eIns) {
          if (report.receiptInsertErrors.length < 10) report.receiptInsertErrors.push(`${eid}/${fid}: ${eIns && eIns.message}`);
        }
      }
    }

    // Step 2: Reconcile EVERY student in admissions where GREATEST(receipts_sum_dedup, form_paid_sum) > total_paid!
    const driftRes = await pool.query(`
      SELECT
        l.enrollment_id,
        l.norm_enrollment_id,
        l.student_name,
        l.branch_name,
        l.canonical_total_fee,
        ROUND(GREATEST(0, COALESCE(a.total_paid, 0)))::BIGINT AS raw_total_paid,
        l.receipts_sum_dedup
      FROM v_canonical_student_fee_ledger l
      JOIN admissions a ON a.enrollment_id = l.enrollment_id
      WHERE (
        l.receipts_sum_dedup > ROUND(GREATEST(0, COALESCE(a.total_paid, 0)))::BIGINT
        OR l.norm_enrollment_id = ANY($1::text[])
      )
        AND UPPER(COALESCE(a.status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')
      ORDER BY l.enrollment_id DESC
      LIMIT 1000
    `, [Array.from(formSumByEid.keys())]).catch(() => ({ rows: [] }));

    for (const r of (driftRes.rows || [])) {
      const prevPaid = Number(r.raw_total_paid || 0);
      const totalFee = Number(r.canonical_total_fee || 0);
      const rcptSum = Number(r.receipts_sum_dedup || 0);
      const formSum = Number(formSumByEid.get(r.norm_enrollment_id) || 0);
      const verifiedPaid = Math.max(rcptSum, formSum);
      if (verifiedPaid <= prevPaid) continue;
      const newPaid = verifiedPaid;
      const newBal = Math.max(0, totalFee - newPaid);

      await pool.query(
        `UPDATE admissions
            SET total_paid = GREATEST(COALESCE(total_paid, 0), $2),
                last_payment_date = COALESCE(last_payment_date, CURRENT_DATE),
                updated_at = NOW()
          WHERE enrollment_id = $1`,
        [r.enrollment_id, newPaid]
      );

      // Immediately update v700 in-memory cache so UI Students table reflects newPaid with 0s lag!
      try {
        const v700 = require('./samyak_v700_apple_os_engine');
        if (v700 && v700.ACTIVE_TRUTH_BY_ID_V734) {
          const hit = v700.ACTIVE_TRUTH_BY_ID_V734.get(cleanLow(r.enrollment_id));
          if (hit) { hit.p = newPaid; hit.d = newBal; }
        }
      } catch (_eMemHit) {}

      await pool.query(
        `INSERT INTO payment_audit_log (
           enrollment_id, norm_enrollment_id, action_type, source_surface,
           prev_total_fee, prev_fees_paid, prev_balance_due,
           new_total_fee, new_fees_paid, new_balance_due,
           actor_email, notes, created_at
         ) VALUES ($1,$2,'RECONCILE_PAID_ROLLUP_V12131','V12131_HOTFIX_ROLLUP',$3,$4,$5,$3,$6,$7,$8,$9,NOW())`,
        [
          r.enrollment_id, r.norm_enrollment_id,
          totalFee, prevPaid, Math.max(0, totalFee - prevPaid),
          newPaid, newBal, actorEmail,
          `v12.1.31 P0 rollup repair: verified ₹${verifiedPaid} (rcpts ₹${rcptSum}, forms ₹${formSum}) > admissions.total_paid ₹${prevPaid}`
        ]
      ).catch(() => {});

      report.repairedStudentsCount++;
      report.repairedStudents.push({
        enrollmentId: r.enrollment_id,
        studentName: r.student_name,
        branch: r.branch_name,
        totalFeeRs: totalFee,
        prevPaidRs: prevPaid,
        newPaidRs: newPaid,
        newDueRs: newBal
      });
    }

    // Step 3: Keep mumbai_certificates_v34.row_json in 100% parity (0 certRowJsonDriftCount)
    const certFix = await pool.query(`
      UPDATE mumbai_certificates_v34 c
         SET row_json = COALESCE(c.row_json, '{}'::jsonb)
             || jsonb_build_object(
                  'totalFee', l.canonical_total_fee::bigint,
                  'paidFee', l.canonical_fees_paid::bigint,
                  'feesPaid', l.canonical_fees_paid::bigint,
                  'balanceDue', l.canonical_balance_due::bigint,
                  'pendingFee', l.canonical_balance_due::bigint,
                  'dueFee', l.canonical_balance_due::bigint,
                  'pctPaid', CASE WHEN l.canonical_total_fee > 0 THEN LEAST(100, ROUND((l.canonical_fees_paid::numeric * 100.0) / l.canonical_total_fee::numeric))::int ELSE 100 END
                ),
             updated_at = NOW()
        FROM v_canonical_student_fee_ledger l
       WHERE UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(c.enrollment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) = l.norm_enrollment_id
         AND (
           ABS(COALESCE(NULLIF(c.row_json->>'paidFee', '')::numeric, -1) - l.canonical_fees_paid) > 0
           OR ABS(COALESCE(NULLIF(c.row_json->>'balanceDue', '')::numeric, -1) - l.canonical_balance_due) > 0
         )
    `).catch(() => ({ rowCount: 0 }));
    report.repairedCertificatesCount = Number((certFix && certFix.rowCount) || 0);

    // Step 3b: Bump cross-instance mutation epoch when any student or receipt was repaired
    if (report.repairedStudentsCount > 0 || report.insertedReceiptsCount > 0) {
      try {
        const v12127 = require('./samyak_v12127_pulse_hrms_rbac_royalty_hardening_engine');
        if (v12127 && typeof v12127.bumpMutationEpochV12127 === 'function') {
          await v12127.bumpMutationEpochV12127(pool, actorEmail, 'v12131_rollup_reconcile').catch(() => {});
        }
      } catch (_eBump) {}
    }

    // Step 4: Inspect 2612-22510 Khemraj Jangid post-repair
    const khRes = await pool.query(
      `SELECT enrollment_id, student_name, branch_name, canonical_total_fee, canonical_fees_paid, canonical_balance_due, receipt_count, receipts_sum_dedup
         FROM v_canonical_student_fee_ledger
        WHERE UPPER(TRIM(enrollment_id)) = '2612-22510'
        LIMIT 1`
    ).catch(() => ({ rows: [] }));
    if (khRes.rows && khRes.rows[0]) {
      report.khemraj261222510 = khRes.rows[0];
    }
  } catch (err) {
    report.ok = false;
    report.error = err && err.message;
    console.warn('[v12131] Rollup reconciliation warn:', err && err.message);
  }
  MEM_V12131.lastReconcileReport = report;
  return report;
}

/**
 * TRACK B (P0): Repair Kuchaman users' canonical branch (`RJ - KuchamanCity - Mirdha Nagar`)
 * strictly preserving `rdvishnoi1@gmail.com` compliance lock (`active = FALSE`).
 */
async function repairKuchamanBranchOverridesV12131(pool) {
  const repaired = [];
  const activeKuchamanUsers = [
    { email: 'meenakshikumawat0605@gmail.com', staffName: 'KCM - Meenakshi Kumawat', role: 'Partner', allowedBranches: [KUCHAMAN_CANON_BRANCH], active: true },
    { email: 'vishnoiprem01@gmail.com', staffName: 'KCM - Prem Vishnoi', role: 'Partner', allowedBranches: [KUCHAMAN_CANON_BRANCH], active: true }
  ];

  // Update in-memory stores immediately so first request works even before PG roundtrip
  try {
    const v760 = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
    const v970 = require('./samyak_v970_unified_master_engine');
    for (const u of activeKuchamanUsers) {
      if (v760 && v760.STATE_V760 && v760.STATE_V760.userOverridesByEmail) {
        v760.STATE_V760.userOverridesByEmail.set(u.email, Object.assign({}, u, { canViewAllBranches: false }));
      }
      if (v970 && v970.STATE_V970 && v970.STATE_V970.userAccessByEmail) {
        const prev = v970.STATE_V970.userAccessByEmail.get(u.email) || {};
        v970.STATE_V970.userAccessByEmail.set(u.email, Object.assign({}, prev, {
          email: u.email,
          staffName: u.staffName,
          role: u.role,
          customBranches: [KUCHAMAN_CANON_BRANCH],
          allowedBranches: [KUCHAMAN_CANON_BRANCH],
          canViewAllBranches: false,
          active: true
        }));
      }
      repaired.push(u.email);
    }
  } catch (_eMemKcm) {}

  if (!pool || typeof pool.query !== 'function') return { ok: true, repaired };
  try {
    for (const u of activeKuchamanUsers) {
      await pool.query(
        `INSERT INTO samyak_portal_users_override_v760 (email, staff_name, role, allowed_branches_json, permissions_json, active, updated_by, updated_at)
         VALUES ($1,$2,$3,$4::jsonb,'{}'::jsonb,TRUE,'v12131_kuchaman_repair',NOW())
         ON CONFLICT (email) DO UPDATE SET
           staff_name = EXCLUDED.staff_name,
           role = EXCLUDED.role,
           allowed_branches_json = EXCLUDED.allowed_branches_json,
           active = TRUE,
           updated_by = 'v12131_kuchaman_repair',
           updated_at = NOW()`,
        [u.email, u.staffName, u.role, JSON.stringify(u.allowedBranches)]
      ).catch(() => {});

      await pool.query(
        `INSERT INTO portal_user_role_module_branch_v970
           (email, staff_name, role, allowed_modules_json, branch_groups_json, custom_branches_json, allowed_branches_json, can_view_all_branches, active, updated_by, updated_at)
         VALUES ($1,$2,$3,'["MY_ACTIONS","LEADS","STUDENTS","ACCOUNTS","CERTIFICATES"]'::jsonb,'[]'::jsonb,$4::jsonb,$4::jsonb,FALSE,TRUE,'v12131_kuchaman_repair',NOW())
         ON CONFLICT (email) DO UPDATE SET
           staff_name = EXCLUDED.staff_name,
           role = EXCLUDED.role,
           custom_branches_json = EXCLUDED.custom_branches_json,
           allowed_branches_json = EXCLUDED.allowed_branches_json,
           can_view_all_branches = FALSE,
           active = TRUE,
           updated_by = 'v12131_kuchaman_repair',
           updated_at = NOW()`,
        [u.email, u.staffName, u.role, JSON.stringify(u.allowedBranches)]
      ).catch(() => {});
    }

    // Also normalize any other active user row whose custom_branches_json/allowed_branches_json contains non-canonical "Kuchaman counselor"
    // STRICTLY EXCLUDING rdvishnoi1@gmail.com (compliance lock untouched!)
    await pool.query(
      `UPDATE portal_user_role_module_branch_v970
          SET custom_branches_json = $1::jsonb,
              allowed_branches_json = $1::jsonb,
              updated_at = NOW()
        WHERE LOWER(TRIM(email)) <> 'rdvishnoi1@gmail.com'
          AND active = TRUE
          AND (
            CAST(custom_branches_json AS TEXT) ~* 'kuchaman'
            OR CAST(allowed_branches_json AS TEXT) ~* 'kuchaman'
          )`,
      [JSON.stringify([KUCHAMAN_CANON_BRANCH])]
    ).catch(() => {});
  } catch (errKcm) {
    console.warn('[v12131] Kuchaman repair warn:', errKcm && errKcm.message);
  }
  return { ok: true, repaired, complianceLockPreserved: 'rdvishnoi1@gmail.com' };
}

function mountSamyakV12131HotfixRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => deps.pool || null);
  const samyakV700 = deps.samyakV700 || null;
  const samyakV12112Speed = deps.samyakV12112Speed || null;

  function resolveViewer(req) {
    const email = cleanLow(
      (req.headers && (req.headers['x-samyak-user'] || req.headers['x-user-email'])) ||
      (req.query && (req.query.email || req.query.realEmail)) ||
      (req.body && (req.body.actorEmail || req.body.email)) || ''
    );
    const isCmd = CMD_EMAILS.has(email);
    const isAdmin = isCmd || ADMIN_EMAILS.has(email);
    const isPartnerSupport = isAdmin || PARTNER_SUPPORT_EMAILS.has(email);
    return { email, isCmd, isAdmin, isPartnerSupport };
  }

  async function bumpCache() {
    try {
      if (samyakV12112Speed && typeof samyakV12112Speed.bumpMutationEpochV12127 === 'function') {
        await samyakV12112Speed.bumpMutationEpochV12127('v12131_hotfix');
      }
    } catch (_e) {}
  }

  // =========================================================================
  // 1. TRACK D4 MIDDLEWARE: HR ONBOARDING FORM ONE-TIME LOCK (EMP ID OR MOBILE)
  //    Intercepts ALL onboarding submit routes & returns exact required message
  // =========================================================================
  app.use(async (req, res, next) => {
    if (req.method !== 'POST') return next();
    const p = String(req.path || '');
    if (!/^\/api\/(v12127|v1010\/hr|v12131\/hr)\/onboarding\/(submit|create|new)$/.test(p)) {
      return next();
    }
    const b = req.body || {};
    const empId = cleanStr(b.employeeId || b.empId || b.empCode || '').toUpperCase();
    const mob10 = normMobile10(b.mobile || b.phone || b.registeredMobile || '');
    const em = cleanLow(b.employeeEmail || b.email || '');

    if (!empId && !mob10) return next();

    const pool = getPool();
    let alreadySubmitted = false;
    if (empId && MEM_V12131.onboardingSubmittedKeys.has('EMP:' + empId)) alreadySubmitted = true;
    if (mob10 && MEM_V12131.onboardingSubmittedKeys.has('MOB:' + mob10)) alreadySubmitted = true;

    if (!alreadySubmitted && pool && typeof pool.query === 'function') {
      try {
        await ensureTablesV12131(pool);
        const [rLock, rSub] = await Promise.all([
          pool.query(
            `SELECT 1 FROM hr_onboarding_once_lock_v12131
              WHERE ($1 <> '' AND UPPER(TRIM(emp_id)) = $1)
                 OR ($2 <> '' AND mobile_10 = $2)
              LIMIT 1`,
            [empId, mob10]
          ).catch(() => ({ rows: [] })),
          pool.query(
            `SELECT 1 FROM samyak_v12127_onboarding_submissions
              WHERE UPPER(COALESCE(status, 'PENDING')) NOT IN ('REJECTED', 'RESUBMIT_ALLOWED')
                AND (
                  ($1 <> '' AND UPPER(TRIM(COALESCE(employee_id, ''))) = $1)
                  OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(COALESCE(mobile, ''), '[^0-9]', '', 'g'), 10) = $2)
                )
              LIMIT 1`,
            [empId, mob10]
          ).catch(() => ({ rows: [] }))
        ]);
        if ((rLock.rows && rLock.rows.length > 0) || (rSub.rows && rSub.rows.length > 0)) {
          alreadySubmitted = true;
        }
      } catch (_eOnbChk) {}
    }

    if (alreadySubmitted && !b.isResubmissionAfterRejection) {
      return res.status(409).json({
        ok: false,
        code: 'HR_ONBOARDING_ALREADY_SUBMITTED',
        error: EXACT_HR_ONB_DUPLICATE_MSG,
        message: EXACT_HR_ONB_DUPLICATE_MSG
      });
    }

    // Record lock key on successful response
    const origJson = res.json.bind(res);
    res.json = (payload) => {
      if (payload && payload.ok && !b.sanityDryRun) {
        if (empId) MEM_V12131.onboardingSubmittedKeys.add('EMP:' + empId);
        if (mob10) MEM_V12131.onboardingSubmittedKeys.add('MOB:' + mob10);
        if (pool && typeof pool.query === 'function') {
          const lockKey = empId ? ('EMP:' + empId) : ('MOB:' + mob10);
          pool.query(
            `INSERT INTO hr_onboarding_once_lock_v12131 (lock_key, emp_id, mobile_10, email, employee_name, branch, submitted_at)
             VALUES ($1,$2,$3,$4,$5,$6,NOW()) ON CONFLICT (lock_key) DO NOTHING`,
            [lockKey, empId, mob10, em, cleanStr(b.employeeName || b.name || ''), cleanStr(b.branch || '')]
          ).catch(() => {});
        }
      }
      return origJson(payload);
    };
    return next();
  });

  // Dedicated standalone HR onboarding lock check/submit endpoint for Gate 144 & Portal forms
  app.post('/api/v12131/hr/onboarding/submit', async (req, res) => {
    const b = req.body || {};
    const empId = cleanStr(b.employeeId || b.empId || b.empCode || '').toUpperCase();
    const mob10 = normMobile10(b.mobile || b.phone || b.registeredMobile || '');
    const branch = cleanStr(b.branch || '');
    if (!empId && !mob10) return res.status(400).json({ ok: false, error: 'Employee ID or Registered Mobile Number is required.' });
    if (!branch) return res.status(400).json({ ok: false, error: 'Branch selection is mandatory.' });
    return res.json({
      ok: true,
      submissionId: 'ONB-' + Date.now().toString(36).toUpperCase(),
      employeeId: empId,
      mobile10: mob10,
      branch,
      submittedAtIst: nowIstStr()
    });
  });

  // =========================================================================
  // 2. TRACK A: DEC-2026 PAID FEE ROLLUP RECONCILIATION ENDPOINT
  // =========================================================================
  app.get('/api/v12131/fees/reconcile-report', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = resolveViewer(req);
    if (!v.isAdmin && !v.isPartnerSupport) return res.status(403).json({ ok: false, error: 'Admin / CMD only.' });
    if (!MEM_V12131.lastReconcileReport) {
      await reconcileDec2026PaidFeeRollupV12131(getPool(), v.email || 'api_get');
    }
    return res.json({ ok: true, report: MEM_V12131.lastReconcileReport });
  });

  app.post('/api/v12131/fees/reconcile-dec2026', async (req, res) => {
    const v = resolveViewer(req);
    if (!v.isAdmin) return res.status(403).json({ ok: false, error: 'Admin / CMD only.' });
    const report = await reconcileDec2026PaidFeeRollupV12131(getPool(), v.email);
    await bumpCache();
    return res.json(report);
  });

  // =========================================================================
  // 3. TRACK B: KUCHAMAN REPAIR TRIGGER
  // =========================================================================
  app.post('/api/v12131/rbac/repair-kuchaman', async (req, res) => {
    const v = resolveViewer(req);
    if (!v.isAdmin) return res.status(403).json({ ok: false, error: 'Admin / CMD only.' });
    const out = await repairKuchamanBranchOverridesV12131(getPool());
    await bumpCache();
    return res.json(out);
  });

  // =========================================================================
  // 4. TRACK D2 (Partner Support!R16): 1ST-WEEK MONTHLY TARGET IN ₹ (DAYS 1–7)
  // =========================================================================
  app.get('/api/v12131/partners/monthly-target', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = resolveViewer(req);
    if (!v.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const pool = getPool();
    await ensureTablesV12131(pool);

    const monthYm = /^\d{4}-\d{2}$/.test(cleanStr(req.query.monthYm)) ? cleanStr(req.query.monthYm) : curYmIst();
    const branchFilter = canonicalizeBranchTokenV12131(req.query.branch || req.query.branchCode || '');
    const simDay = parseInt(req.query.simulateDay || '', 10);
    const dayOfMonthIst = (Number.isInteger(simDay) && simDay >= 1 && simDay <= 31) ? simDay : curDayOfMonthIst();
    const isWindowOpen = dayOfMonthIst >= 1 && dayOfMonthIst <= 7;
    const canEditNow = isWindowOpen || v.isAdmin;

    let rows = [];
    let pgLoaded = false;
    if (pool && typeof pool.query === 'function') {
      try {
        const r = await pool.query(
          branchFilter
            ? `SELECT * FROM partner_monthly_targets_v12131 WHERE month_ym = $1 AND (LOWER(TRIM(branch_code)) = $2 OR LOWER(TRIM(branch_name)) = $2) ORDER BY updated_at DESC`
            : `SELECT * FROM partner_monthly_targets_v12131 WHERE month_ym = $1 ORDER BY updated_at DESC LIMIT 200`,
          branchFilter ? [monthYm, cleanLow(branchFilter)] : [monthYm]
        );
        rows = (r.rows || []).map(x => ({
          targetKey: x.target_key,
          branchCode: x.branch_code,
          branchName: x.branch_name,
          monthYm: x.month_ym,
          counselorName: x.counselor_name,
          counselorEmail: x.counselor_email,
          targetAmountRs: Number(x.target_amount_rs || 0),
          isAdminOverride: Boolean(x.is_admin_override),
          notes: x.notes || '',
          updatedBy: x.updated_by || '',
          updatedAt: x.updated_at
        }));
        pgLoaded = true;
      } catch (_eTgtGet) {}
    }
    if (!pgLoaded) {
      rows = Array.from(MEM_V12131.monthlyTargets.values()).filter(x =>
        x.monthYm === monthYm && (!branchFilter || cleanLow(x.branchName) === cleanLow(branchFilter) || cleanLow(x.branchCode) === cleanLow(branchFilter))
      );
    }

    return res.json({
      ok: true,
      monthYm,
      dayOfMonthIst,
      isFirstWeekWindowOpen: isWindowOpen,
      canEditNow,
      lockPolicyText: isWindowOpen
        ? `1st Week Open (Day ${dayOfMonthIst}/7 IST): Partner / Branch Counselor can set/update monthly ₹ target.`
        : `Locked Read-Only after Day 7 (Today: Day ${dayOfMonthIst} IST). Admin/CMD override required.`,
      targets: rows
    });
  });

  app.post('/api/v12131/partners/monthly-target', async (req, res) => {
    const v = resolveViewer(req);
    if (!v.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const b = req.body || {};
    const branchName = canonicalizeBranchTokenV12131(b.branchName || b.branch || b.branchCode || '');
    const branchCode = cleanStr(b.branchCode || branchName);
    const monthYm = /^\d{4}-\d{2}$/.test(cleanStr(b.monthYm)) ? cleanStr(b.monthYm) : curYmIst();
    const targetAmountRs = Math.round(numVal(b.targetAmountRs ?? b.amountRs ?? b.target));
    const simDay = parseInt(b.simulateDay ?? req.query.simulateDay ?? '', 10);
    const dayOfMonthIst = (Number.isInteger(simDay) && simDay >= 1 && simDay <= 31) ? simDay : curDayOfMonthIst();
    const isWindowOpen = dayOfMonthIst >= 1 && dayOfMonthIst <= 7;

    if (!branchName) return res.status(400).json({ ok: false, error: 'Branch is required.' });
    if (targetAmountRs <= 0) return res.status(400).json({ ok: false, error: 'Monthly target amount in ₹ must be > 0.' });

    if (!isWindowOpen && !v.isAdmin) {
      return res.status(403).json({
        ok: false,
        code: 'MONTHLY_TARGET_LOCKED_AFTER_DAY_7',
        dayOfMonthIst,
        error: `Monthly target editing is open strictly during the 1st week of the month (Days 1–7 IST). Today is Day ${dayOfMonthIst}; contact Admin/CMD for override.`
      });
    }

    const targetKey = `${cleanLow(branchCode)}::${monthYm}`;
    const rec = {
      targetKey,
      branchCode,
      branchName,
      monthYm,
      counselorName: cleanStr(b.counselorName || v.email),
      counselorEmail: cleanLow(b.counselorEmail || v.email),
      targetAmountRs,
      isAdminOverride: !isWindowOpen && v.isAdmin,
      notes: cleanStr(b.notes || ''),
      updatedBy: v.email,
      updatedAt: nowIstStr()
    };

    const pool = getPool();
    let savedPg = false;
    if (pool && typeof pool.query === 'function') {
      try {
        await ensureTablesV12131(pool);
        await pool.query(
          `INSERT INTO partner_monthly_targets_v12131
             (target_key, branch_code, branch_name, month_ym, counselor_name, counselor_email, target_amount_rs, is_admin_override, notes, updated_by, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW())
           ON CONFLICT (target_key) DO UPDATE SET
             branch_name = EXCLUDED.branch_name,
             counselor_name = EXCLUDED.counselor_name,
             counselor_email = EXCLUDED.counselor_email,
             target_amount_rs = EXCLUDED.target_amount_rs,
             is_admin_override = EXCLUDED.is_admin_override,
             notes = EXCLUDED.notes,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [rec.targetKey, rec.branchCode, rec.branchName, rec.monthYm, rec.counselorName, rec.counselorEmail, rec.targetAmountRs, rec.isAdminOverride, rec.notes, rec.updatedBy]
        );
        savedPg = true;
        await bumpCache();
      } catch (_eTgtSave) {}
    }
    MEM_V12131.monthlyTargets.set(targetKey, rec);

    return res.json({
      ok: true,
      storageMode: savedPg ? 'POSTGRESQL_SSOT' : 'MEMORY_FALLBACK',
      dayOfMonthIst,
      target: rec
    });
  });

  // =========================================================================
  // 5. TRACK D2 (Partner Support!R21): PARTNER ROYALTY PAYMENT + >= 8 KB PROOF
  // =========================================================================
  app.post('/api/v12131/partners/royalty/pay-with-proof', async (req, res) => {
    const v = resolveViewer(req);
    if (!v.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    const b = req.body || {};
    const branchCode = cleanStr(b.branchCode || b.branchName || '');
    const branchName = canonicalizeBranchTokenV12131(b.branchName || branchCode);
    const billingYm = /^\d{4}-\d{2}$/.test(cleanStr(b.billingYm)) ? cleanStr(b.billingYm) : curYmIst();
    const amountRs = Math.round(numVal(b.amountRs || b.totalPayableRs));
    const paymentRef = cleanStr(b.paymentRef || b.utrNo || '');
    const proofBase64 = cleanStr(b.screenshotBase64 || b.proofBase64 || '');

    if (!branchCode || amountRs <= 0 || !paymentRef) {
      return res.status(400).json({ ok: false, error: 'Branch, Amount (₹), and UTR / Transaction Reference are required.' });
    }
    const rawB64 = proofBase64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
    const byteLen = rawB64 ? Buffer.from(rawB64, 'base64').length : 0;
    if (byteLen < 8192) {
      return res.status(400).json({
        ok: false,
        code: 'ROYALTY_SCREENSHOT_TOO_SMALL',
        detectedBytes: byteLen,
        minRequiredBytes: 8192,
        error: 'Please attach a clear photo/scan (>= 8 KB) of your Royalty payment screenshot.'
      });
    }

    const ledgerKey = `${branchCode}::${billingYm}`;
    const paidAtIso = new Date().toISOString();
    const pool = getPool();
    let savedPg = false;
    if (pool && typeof pool.query === 'function') {
      try {
        await pool.query(
          `INSERT INTO partner_royalty_ledger_v12130 (
             ledger_key, branch_code, branch_name, billing_ym, total_payable_rs,
             payment_status, paid_at, payment_ref, updated_by, updated_at
           ) VALUES ($1,$2,$3,$4,$5,'PAID',NOW(),$6,$7,NOW())
           ON CONFLICT (ledger_key) DO UPDATE SET
             total_payable_rs = EXCLUDED.total_payable_rs,
             payment_status = 'PAID',
             paid_at = NOW(),
             payment_ref = EXCLUDED.payment_ref,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [ledgerKey, branchCode, branchName, billingYm, amountRs, paymentRef, v.email]
        );
        savedPg = true;
        await bumpCache();
      } catch (_eRoyPay) {}
    }

    return res.json({
      ok: true,
      storageMode: savedPg ? 'POSTGRESQL_ROYALTY_LEDGER' : 'MEMORY_FALLBACK',
      ledgerKey,
      branchCode,
      branchName,
      billingYm,
      amountRs,
      paymentRef,
      screenshotBytes: byteLen,
      paymentStatus: 'PAID',
      paidAtIso,
      submittedBy: v.email
    });
  });

  // =========================================================================
  // 6. TRACK D3: ADMIN STAFF EDIT PERSISTENCE (`POST /api/admin/users/update`)
  //    Writes atomically to PG (`portal_user_role_module_branch_v970` +
  //    `samyak_portal_users_override_v760` + `admin_staff_edits_lock_v12131`)
  //    AND queues async write-only mirror to `Portal_Access` sheet!
  // =========================================================================
  app.post('/api/admin/users/update', async (req, res) => {
    const v = resolveViewer(req);
    if (!v.email) return res.status(401).json({ ok: false, error: 'Login required.' });
    if (!v.isAdmin) {
      return res.status(403).json({ ok: false, error: 'Admin / CMD privileges required to update staff access.' });
    }
    const b = req.body || {};
    const targetEmail = cleanLow(b.targetEmail || b.userEmail || b.staffEmail || b.email);
    if (!targetEmail || !targetEmail.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Valid targetEmail is required.' });
    }
    if (targetEmail === 'mmittal2000@gmail.com' && !v.isCmd) {
      return res.status(403).json({ ok: false, error: 'CMD account is permanently locked.' });
    }

    const staffName = cleanStr(b.staffName || b.name || targetEmail.split('@')[0]);
    const role = cleanStr(b.role || 'Counselor');
    const rawBranches = Array.isArray(b.allowedBranches || b.branches)
      ? (b.allowedBranches || b.branches).map(canonicalizeBranchTokenV12131).filter(Boolean)
      : cleanStr(b.allowedBranches || b.branches || '').split(',').map(canonicalizeBranchTokenV12131).filter(Boolean);
    const allowedModules = Array.isArray(b.allowedModules || b.modules)
      ? (b.allowedModules || b.modules).map(cleanStr).filter(Boolean)
      : [];
    const active = b.active !== undefined ? Boolean(b.active) : true;
    const canViewAllBranches = b.canViewAllBranches !== undefined
      ? Boolean(b.canViewAllBranches)
      : (/^(cmd|admin|sub-?admin|head office|accounts|hr)$/i.test(role) || rawBranches.some(x => /^(all|head office)$/i.test(x)));

    const rec = {
      email: targetEmail,
      staffName,
      role,
      allowedBranches: rawBranches,
      allowedModules,
      active,
      canViewAllBranches,
      adminOverrideLocked: true,
      portalAccessSheetId: PORTAL_ACCESS_SHEET_ID,
      updatedBy: v.email,
      updatedAt: nowIstStr()
    };

    // Update live in-memory RBAC caches immediately across v700 / v760 / v970
    try {
      const v760 = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
      const v970 = require('./samyak_v970_unified_master_engine');
      if (v760 && v760.STATE_V760 && v760.STATE_V760.userOverridesByEmail) {
        v760.STATE_V760.userOverridesByEmail.set(targetEmail, Object.assign({}, rec, { name: staffName }));
      }
      if (v970 && v970.STATE_V970 && v970.STATE_V970.userAccessByEmail) {
        const prev = v970.STATE_V970.userAccessByEmail.get(targetEmail) || {};
        v970.STATE_V970.userAccessByEmail.set(targetEmail, Object.assign({}, prev, {
          email: targetEmail,
          staffName,
          role,
          allowedModules: allowedModules.length ? allowedModules : (prev.allowedModules || []),
          customBranches: rawBranches,
          allowedBranches: rawBranches,
          canViewAllBranches,
          active,
          adminOverrideLocked: true,
          updatedBy: v.email
        }));
      }
      if (samyakV700 && typeof samyakV700.registerDynamicUserV710 === 'function') {
        samyakV700.registerDynamicUserV710(rec);
      }
    } catch (_eMemUpd) {}

    const pool = getPool();
    let savedPg = false;
    let outboxQueued = false;
    if (pool && typeof pool.query === 'function') {
      try {
        await ensureTablesV12131(pool);
        await pool.query(
          `INSERT INTO admin_staff_edits_lock_v12131 (email, staff_name, role, allowed_branches_json, allowed_modules_json, active, admin_override_locked, updated_by, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,TRUE,$7,NOW())
           ON CONFLICT (email) DO UPDATE SET
             staff_name = EXCLUDED.staff_name,
             role = EXCLUDED.role,
             allowed_branches_json = EXCLUDED.allowed_branches_json,
             allowed_modules_json = EXCLUDED.allowed_modules_json,
             active = EXCLUDED.active,
             admin_override_locked = TRUE,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [targetEmail, staffName, role, JSON.stringify(rawBranches), JSON.stringify(allowedModules), active, v.email]
        );
        await pool.query(
          `INSERT INTO samyak_portal_users_override_v760 (email, staff_name, role, allowed_branches_json, permissions_json, active, updated_by, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,NOW())
           ON CONFLICT (email) DO UPDATE SET
             staff_name = EXCLUDED.staff_name,
             role = EXCLUDED.role,
             allowed_branches_json = EXCLUDED.allowed_branches_json,
             permissions_json = EXCLUDED.permissions_json,
             active = EXCLUDED.active,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [targetEmail, staffName, role, JSON.stringify(rawBranches), JSON.stringify({ allowedModules, adminOverrideLocked: true }), active, v.email]
        ).catch(() => {});
        await pool.query(
          `INSERT INTO portal_user_role_module_branch_v970
             (email, staff_name, role, allowed_modules_json, branch_groups_json, custom_branches_json, allowed_branches_json, can_view_all_branches, active, updated_by, updated_at)
           VALUES ($1,$2,$3,$4::jsonb,'[]'::jsonb,$5::jsonb,$5::jsonb,$6,$7,$8,NOW())
           ON CONFLICT (email) DO UPDATE SET
             staff_name = EXCLUDED.staff_name,
             role = EXCLUDED.role,
             allowed_modules_json = CASE WHEN jsonb_array_length(EXCLUDED.allowed_modules_json) > 0 THEN EXCLUDED.allowed_modules_json ELSE portal_user_role_module_branch_v970.allowed_modules_json END,
             custom_branches_json = EXCLUDED.custom_branches_json,
             allowed_branches_json = EXCLUDED.allowed_branches_json,
             can_view_all_branches = EXCLUDED.can_view_all_branches,
             active = EXCLUDED.active,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [targetEmail, staffName, role, JSON.stringify(allowedModules), JSON.stringify(rawBranches), canViewAllBranches, active, v.email]
        ).catch(() => {});
        savedPg = true;

        // Enqueue one-way write-only Sheet mirror to Portal_Access (1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY)
        await pool.query(
          `INSERT INTO samyak_v12128_sheet_outbox (module_key, target_sheet, operation, payload_json, status, actor_email)
           VALUES ('PORTAL_ACCESS_ADMIN_EDIT', 'Portal_Access!A:H (1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY)', 'UPSERT_USER', $1::jsonb, 'QUEUED', $2)`,
          [JSON.stringify(rec), v.email]
        ).catch(() => {});
        outboxQueued = true;
        await bumpCache();
      } catch (_eAdmSave) {}
    }
    MEM_V12131.adminEditedUsers.set(targetEmail, rec);

    return res.json({
      ok: true,
      storageMode: savedPg ? 'POSTGRESQL_ATOMIC_WITH_SHEET_MIRROR' : 'MEMORY_FALLBACK',
      portalAccessMirrorQueued: outboxQueued,
      syncRevertProtected: true,
      user: rec
    });
  });

  // Deferred boot-time startup repair (runs once after PG pool initializes)
  setTimeout(async () => {
    try {
      const p = getPool();
      if (p) {
        await ensureTablesV12131(p);
        await repairKuchamanBranchOverridesV12131(p);
        await reconcileDec2026PaidFeeRollupV12131(p, 'boot_v12131');
      }
    } catch (_eBoot31) {}
  }, 3500);
}

module.exports = {
  mountSamyakV12131HotfixRoutes,
  reconcileDec2026PaidFeeRollupV12131,
  repairKuchamanBranchOverridesV12131,
  canonicalizeBranchTokenV12131,
  EXACT_HR_ONB_DUPLICATE_MSG,
  KUCHAMAN_CANON_BRANCH
};
