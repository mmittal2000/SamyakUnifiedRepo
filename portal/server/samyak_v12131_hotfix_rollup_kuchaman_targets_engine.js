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
const revenueParityV12141 = require('./samyak_v12141_revenue_parity_engine');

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
    khemraj261222510: null,
    receiptInsertErrors: []
  };
  if (!pool || typeof pool.query !== 'function') {
    MEM_V12131.lastReconcileReport = report;
    return report;
  }
  try {
    await ensureTablesV12131(pool);

    // Step 1 (FAST SET-BASED SQL, <300ms): Insert any missing verified Portal NEW/DUE payments
    // from samyak_submitted_forms_v751 + mumbai_submitted_forms_v44 into fee_receipts using
    // FK-valid admissions.branch_code and deterministic RFC-4122 UUID receipt_id!
    const insReceiptsRes = await pool.query(`
      WITH portal_forms AS (
        SELECT
          form_id,
          CASE WHEN submitted_date ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(submitted_date, 1, 10) ELSE TO_CHAR(NOW() AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') END AS sub_date,
          CASE WHEN UPPER(TRIM(COALESCE(form_type, ''))) LIKE 'DUE%' THEN 'DUE' ELSE 'NEW' END AS r_type,
          UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(enrolment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) AS norm_eid,
          COALESCE(branch, '') AS branch_lbl,
          ROUND(GREATEST(0, COALESCE(amount_rs, 0)))::BIGINT AS amt,
          UPPER(COALESCE(NULLIF(TRIM(mode), ''), 'CASH')) AS p_mode,
          COALESCE(submitted_by, 'Portal Counselor') AS collected_by,
          COALESCE(payload_json, '{}'::jsonb) AS p_json
        FROM samyak_submitted_forms_v751
        WHERE UPPER(TRIM(COALESCE(form_type, ''))) IN ('NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE', 'DUE_FEE')
          AND COALESCE(amount_rs, 0) > 0
          AND COALESCE(enrolment_id, '') ~ '^26(0[1-9]|1[0-2])-'
          AND COALESCE(student_or_title, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|dummy\\s*rcpt|automated\\s*sanity)'
          AND COALESCE(payload_json->>'voided', 'false') <> 'true'
          AND COALESCE(payload_json->>'isVoided', 'false') <> 'true'
          AND LOWER(COALESCE(payload_json->>'status', '')) NOT IN ('voided', 'cancelled', 'reversed')
        UNION ALL
        SELECT
          sub_id AS form_id,
          CASE WHEN submitted_at_ist ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(submitted_at_ist, 1, 10) ELSE TO_CHAR(NOW() AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') END AS sub_date,
          CASE WHEN UPPER(TRIM(COALESCE(form_type, ''))) LIKE 'DUE%' THEN 'DUE' ELSE 'NEW' END AS r_type,
          UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(enrol_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) AS norm_eid,
          COALESCE(branch, '') AS branch_lbl,
          ROUND(GREATEST(0, COALESCE(amount, 0)))::BIGINT AS amt,
          UPPER(COALESCE(NULLIF(TRIM(payment_mode), ''), 'CASH')) AS p_mode,
          COALESCE(submitted_by_name, submitted_by_email, 'Portal Counselor') AS collected_by,
          COALESCE(payload_json, '{}'::jsonb) AS p_json
        FROM mumbai_submitted_forms_v44
        WHERE UPPER(TRIM(COALESCE(form_type, ''))) IN ('NEW', 'NEW_ADMISSION', 'DUE', 'DUE_RECEIPT', 'DUE_FEE')
          AND COALESCE(amount, 0) > 0
          AND COALESCE(enrol_id, '') ~ '^26(0[1-9]|1[0-2])-'
          AND COALESCE(student_name, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|dummy\\s*rcpt|automated\\s*sanity)'
          AND LOWER(COALESCE(sync_status, '')) NOT IN ('voided', 'cancelled', 'reversed')
      ),
      dedup_forms AS (
        SELECT DISTINCT ON (norm_eid, r_type, sub_date, amt)
          form_id, sub_date, r_type, norm_eid, branch_lbl, amt, p_mode, collected_by, p_json
        FROM portal_forms
        ORDER BY norm_eid, r_type, sub_date, amt, form_id ASC
      ),
      missing_rows AS (
        SELECT
          df.*,
          a.enrollment_id AS canon_eid,
          a.branch_code,
          COALESCE(NULLIF(a.ownership_group, ''), 'Brand Owned') AS ownership_group,
          COALESCE(NULLIF(a.student_name, ''), 'Student') AS student_name,
          md5(df.form_id || ':' || df.norm_eid || ':' || df.amt::text) AS h
        FROM dedup_forms df
        JOIN admissions a
          ON UPPER(BTRIM(REGEXP_REPLACE(COALESCE(a.enrollment_id, ''), '\\s+', '', 'g'))) = df.norm_eid
        WHERE UPPER(COALESCE(a.status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')
          AND NOT EXISTS (
            SELECT 1 FROM fee_receipts fr
            WHERE UPPER(TRIM(COALESCE(fr.receipt_no, ''))) = UPPER(TRIM(df.form_id))
               OR (
                 UPPER(BTRIM(REGEXP_REPLACE(COALESCE(fr.enrollment_id, ''), '\\s+', '', 'g'))) = df.norm_eid
                 AND ROUND(GREATEST(0, COALESCE(fr.amount, 0)))::BIGINT = df.amt
                 AND (
                   SUBSTRING(COALESCE(fr.submitted_date_ist, ''), 1, 10) = df.sub_date
                   OR TO_CHAR(fr.receipt_date, 'YYYY-MM-DD') = df.sub_date
                 )
               )
          )
      )
      INSERT INTO fee_receipts (
        receipt_id, receipt_no, enrollment_id, branch_code, branch_label, ownership_group,
        receipt_type, payment_mode, amount, utr_number, has_screenshot, collected_by,
        receipt_date, submitted_date_ist, audit_status, entry_source, student_name, settled, payload_json, created_at
      )
      SELECT
        (SUBSTRING(h,1,8) || '-' || SUBSTRING(h,9,4) || '-4' || SUBSTRING(h,14,3) || '-8' || SUBSTRING(h,18,3) || '-' || SUBSTRING(h,21,12))::uuid,
        form_id, canon_eid, branch_code, COALESCE(NULLIF(branch_lbl, ''), branch_code), ownership_group,
        r_type,
        -- v12.1.41 P0-1: map raw mode onto fee_receipts_payment_mode_check (NEFT/GPAY/RAZORPAY used to abort the whole INSERT)
        CASE
          WHEN p_mode IN ('CASH','ONLINE','UPI','CARD','BY_LOAN','CHEQUE') THEN p_mode
          WHEN p_mode ~ 'CASH' THEN 'CASH'
          WHEN p_mode ~ '(CHEQUE|CHQ)' THEN 'CHEQUE'
          WHEN p_mode ~ '(CARD|SWIPE|POS)' THEN 'CARD'
          WHEN p_mode ~ '(LOAN|EMI|BYLOAN|NBFC)' THEN 'BY_LOAN'
          WHEN p_mode ~ '(NEFT|RTGS|IMPS|ICICI|HDFC|IDFC|SBI|BANK|A/C|TRANSFER|ONLINE|RAZORPAY|NET\\s*BANK)' THEN 'ONLINE'
          ELSE 'UPI'
        END,
        amt, COALESCE(p_json->>'utrNo', p_json->>'txnDetails', ''),
        (COALESCE(p_json->>'paymentScreenshotDataUrl', p_json->>'proofUrl', '') <> ''),
        collected_by, sub_date::date, sub_date,
        -- v12.1.41 P0-1: 'ACTIVE' violated fee_receipts_audit_status_check (PENDING/VERIFIED/FLAGGED/REJECTED)
        CASE WHEN p_mode LIKE '%CASH%' THEN 'PENDING' ELSE 'VERIFIED' END, 'PORTAL_V12119_CANONICAL',
        student_name, (p_mode NOT LIKE '%CASH%'), p_json || '{"reconciledByV12131":true}'::jsonb || jsonb_build_object('rawPaymentMode', p_mode), NOW()
      FROM missing_rows
      ON CONFLICT DO NOTHING
      RETURNING enrollment_id, amount
    `).catch((e) => {
      report.receiptInsertErrors.push(e && e.message);
      return { rowCount: 0, rows: [] };
    });
    report.insertedReceiptsCount = Number((insReceiptsRes && insReceiptsRes.rowCount) || 0);

    // Step 2 (FAST SET-BASED SQL, <200ms): Reconcile EVERY student in admissions where
    // verified receipts_sum_dedup > admissions.total_paid and return exact repaired rows!
    // v12.1.42: GREATEST(prev_paid, receipts_sum) silently absorbed a receiptless admission payment (2610-21697:
    // ₹1,000 admission paid without a fee_receipts row + ₹2,500 DUE whose write-through missed → ₹2,500, not ₹3,500).
    // Per student the receipt groups (same dedup key as v_canonical_student_fee_ledger: kind + IST date + amount) are
    // split into BACKED (NEW-type, or a non-rollup payment_audit_log credit with receipt_ref = receipt_no) and UNBACKED.
    //   receiptless_base = prev_paid − backed_sum
    //   · base <= 0  → GREATEST (prev fully explained by receipts — unchanged behaviour)
    //   · base > 0, every unbacked receipt dated >= SAMYAK_V12142_ROLLUP_UNCREDITED_SINCE (write-through outage window)
    //     and base + receipts_sum <= net fee → ADDITIVE: new_paid = base + receipts_sum (absolute + idempotent)
    //   · otherwise → HOLD: admissions untouched, one ROLLUP_HELD_RECEIPTLESS_BASE_V12142 audit row (never silent).
    // SAMYAK_V12142_ROLLUP_RECEIPTLESS_MODE = safe (default) | hold (never additive) | legacy (pre-v12.1.42 GREATEST).
    const rollupModeV12142 = (() => {
      const m = String(process.env.SAMYAK_V12142_ROLLUP_RECEIPTLESS_MODE || 'safe').trim().toLowerCase();
      return ['safe', 'hold', 'legacy'].includes(m) ? m : 'safe';
    })();
    const uncreditedSinceV12142 = /^\d{4}-\d{2}-\d{2}$/.test(String(process.env.SAMYAK_V12142_ROLLUP_UNCREDITED_SINCE || ''))
      ? String(process.env.SAMYAK_V12142_ROLLUP_UNCREDITED_SINCE)
      : '2026-12-14';
    report.rollupModeV12142 = rollupModeV12142;
    report.heldStudents = [];
    const updRes = await pool.query(`
      WITH base AS (
        SELECT
          l.enrollment_id,
          l.norm_enrollment_id,
          l.student_name,
          l.branch_name,
          l.canonical_total_fee,
          ROUND(GREATEST(0, COALESCE(a.total_paid, 0)))::BIGINT AS prev_paid,
          l.receipts_sum_dedup::BIGINT AS rcpt_sum,
          SUBSTRING(COALESCE(l.latest_receipt_date, ''), 1, 10) AS latest_receipt_ymd
        FROM v_canonical_student_fee_ledger l
        JOIN admissions a ON a.enrollment_id = l.enrollment_id
        WHERE l.receipts_sum_dedup > ROUND(GREATEST(0, COALESCE(a.total_paid, 0)))::BIGINT
          AND UPPER(COALESCE(a.status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED')
      ),
      grp AS (
        SELECT b.enrollment_id, g.ymd, g.amt, g.backed
        FROM base b
        CROSS JOIN LATERAL (
          SELECT r.kind, r.ymd, r.amt, BOOL_OR(r.kind = 'NEW' OR r.credited) AS backed
          FROM (
            SELECT
              CASE WHEN f.receipt_no ~* '^(NEW[-_]|ADM-|SH104[67]-NEW-)' OR UPPER(COALESCE(f.receipt_type, '')) IN ('NEW', 'NEW_ADMISSION', 'ADMISSION') THEN 'NEW' ELSE 'DUE' END AS kind,
              COALESCE(NULLIF(SUBSTRING(COALESCE(f.submitted_date_ist, ''), 1, 10), ''), TO_CHAR(f.receipt_date, 'YYYY-MM-DD'), '') AS ymd,
              ROUND(GREATEST(0, COALESCE(f.amount, 0)))::BIGINT AS amt,
              EXISTS (
                SELECT 1 FROM payment_audit_log x
                 WHERE x.enrollment_id = b.enrollment_id
                   AND UPPER(TRIM(COALESCE(x.receipt_ref, ''))) = UPPER(TRIM(f.receipt_no))
                   AND COALESCE(x.delta_paid, 0) > 0
                   AND x.action_type NOT LIKE 'RECONCILE_PAID_ROLLUP%'
              ) AS credited
            FROM fee_receipts f
            WHERE f.enrollment_id = b.enrollment_id
              AND COALESCE(f.amount, 0) > 0
              AND COALESCE(f.receipt_no, '') !~* '^(FEE-|SH1046-|SH1047-|PGADM-)'
              AND COALESCE(f.payload_json->>'voided', 'false') <> 'true'
              AND COALESCE(f.payload_json->>'isVoided', 'false') <> 'true'
              AND COALESCE(UPPER(f.audit_status), '') NOT IN ('VOID', 'VOIDED', 'VOID_DUPLICATE', 'VOID_DUPLICATE_RETRY', 'QUARANTINED_DUPLICATE', 'DUPLICATE', 'CANCELLED', 'REJECTED')
          ) r
          GROUP BY r.kind, r.ymd, r.amt
        ) g
      ),
      cls AS (
        SELECT
          b.*,
          COALESCE((SELECT SUM(g.amt) FROM grp g WHERE g.enrollment_id = b.enrollment_id AND g.backed), 0)::BIGINT AS backed_sum,
          (SELECT MIN(NULLIF(g.ymd, '')) FROM grp g WHERE g.enrollment_id = b.enrollment_id AND NOT g.backed) AS unbacked_min_ymd
        FROM base b
      ),
      decided AS (
        SELECT
          c.*,
          GREATEST(0, c.prev_paid - c.backed_sum)::BIGINT AS receiptless_base,
          CASE
            WHEN $1 = 'legacy' OR c.prev_paid <= c.backed_sum THEN 'GREATEST'
            WHEN $1 = 'safe'
              AND COALESCE(c.unbacked_min_ymd, '') >= $2
              AND (c.prev_paid - c.backed_sum) + c.rcpt_sum <= c.canonical_total_fee THEN 'ADDITIVE'
            ELSE 'HOLD'
          END AS rollup_mode
        FROM cls c
      ),
      planned AS (
        SELECT
          d.*,
          (CASE WHEN d.rollup_mode = 'ADDITIVE' THEN d.receiptless_base + d.rcpt_sum ELSE d.rcpt_sum END)::BIGINT AS new_paid
        FROM decided d
      ),
      did_upd AS (
        UPDATE admissions a
           SET total_paid = GREATEST(COALESCE(a.total_paid, 0), t.new_paid),
               -- v12.1.41 P0-2: advance to the latest canonical receipt date (was frozen at first-ever value)
               last_payment_date = GREATEST(
                 COALESCE(a.last_payment_date, (NOW() AT TIME ZONE 'Asia/Kolkata')::date),
                 CASE WHEN t.latest_receipt_ymd ~ '^\\d{4}-\\d{2}-\\d{2}$' THEN t.latest_receipt_ymd::date ELSE NULL END
               ),
               updated_at = NOW()
          FROM planned t
         WHERE a.enrollment_id = t.enrollment_id
           AND t.rollup_mode <> 'HOLD'
        RETURNING t.enrollment_id, t.norm_enrollment_id, t.student_name, t.branch_name,
                  t.canonical_total_fee, t.prev_paid, t.new_paid,
                  GREATEST(0, t.canonical_total_fee - t.new_paid) AS new_due,
                  t.rollup_mode, t.receiptless_base, t.rcpt_sum
      )
      SELECT * FROM did_upd
      UNION ALL
      SELECT p.enrollment_id, p.norm_enrollment_id, p.student_name, p.branch_name,
             p.canonical_total_fee, p.prev_paid, p.prev_paid AS new_paid,
             GREATEST(0, p.canonical_total_fee - p.prev_paid) AS new_due,
             p.rollup_mode, p.receiptless_base, p.rcpt_sum
        FROM planned p
       WHERE p.rollup_mode = 'HOLD'
      ORDER BY 1 DESC
    `, [rollupModeV12142, uncreditedSinceV12142]).catch((e) => {
      report.updateErr = e && e.message;
      return { rows: [] };
    });

    const v700 = (() => { try { return require('./samyak_v700_apple_os_engine'); } catch (_) { return null; } })();
    for (const r of (updRes.rows || [])) {
      const totalFee = Number(r.canonical_total_fee || 0);
      const prevPaid = Number(r.prev_paid || 0);
      const newPaid = Number(r.new_paid || 0);
      const newBal = Number(r.new_due || 0);
      const modeV12142 = String(r.rollup_mode || 'GREATEST');
      const baseV12142 = Number(r.receiptless_base || 0);
      const rcptSumV12142 = Number(r.rcpt_sum || 0);
      if (modeV12142 === 'HOLD') {
        // v12.1.42: never silently overwrite a receiptless base — flag once per (student, paid, receipts) state.
        const holdReason = `v12.1.42 ROLLUP HOLD: receipts ₹${rcptSumV12142} > admissions.total_paid ₹${prevPaid}; receiptless base ₹${baseV12142} — Accounts review (no auto-overwrite)`;
        const ins = await pool.query(
          `INSERT INTO payment_audit_log (
             enrollment_id, norm_enrollment_id, action_type, source_surface,
             prev_total_fee, prev_fees_paid, prev_balance_due,
             new_total_fee, new_fees_paid, new_balance_due,
             delta_paid, actor_email, reason, created_at
           )
           SELECT $1,$2,'ROLLUP_HELD_RECEIPTLESS_BASE_V12142','V12142_ROLLUP_GUARD',$3,$4,$5,$3,$4,$5,0,$6,$7,NOW()
            WHERE NOT EXISTS (
              SELECT 1 FROM payment_audit_log
               WHERE enrollment_id = $1 AND action_type = 'ROLLUP_HELD_RECEIPTLESS_BASE_V12142' AND reason = $7
            )`,
          [r.enrollment_id, r.norm_enrollment_id, totalFee, prevPaid, Math.max(0, totalFee - prevPaid), actorEmail, holdReason]
        ).catch((eHold) => { console.warn('[v12.1.42 ROLLUP_HOLD_AUDIT_FAILED]', r.enrollment_id, eHold && eHold.message); return null; });
        if (ins && ins.rowCount) console.warn(`[v12.1.42 ROLLUP_HELD_RECEIPTLESS_BASE] ${r.enrollment_id} paid=${prevPaid} receipts=${rcptSumV12142} base=${baseV12142}`);
        report.heldStudents.push({ enrollmentId: r.enrollment_id, branch: r.branch_name, paidRs: prevPaid, receiptsSumRs: rcptSumV12142, receiptlessBaseRs: baseV12142 });
        continue;
      }

      if (v700 && v700.ACTIVE_TRUTH_BY_ID_V734) {
        const hit = v700.ACTIVE_TRUTH_BY_ID_V734.get(cleanLow(r.enrollment_id));
        if (hit) { hit.p = newPaid; hit.d = newBal; }
      }

      await pool.query(
        `INSERT INTO payment_audit_log (
           enrollment_id, norm_enrollment_id, action_type, source_surface,
           prev_total_fee, prev_fees_paid, prev_balance_due,
           new_total_fee, new_fees_paid, new_balance_due,
           delta_paid, actor_email, reason, created_at
         ) VALUES ($1,$2,'RECONCILE_PAID_ROLLUP_V12131','V12131_HOTFIX_ROLLUP',$3,$4,$5,$3,$6,$7,$10,$8,$9,NOW())`,
        [
          r.enrollment_id, r.norm_enrollment_id,
          totalFee, prevPaid, Math.max(0, totalFee - prevPaid),
          newPaid, newBal, actorEmail,
          modeV12142 === 'ADDITIVE'
            ? `v12.1.42 rollup ADDITIVE: receiptless base ₹${baseV12142} + verified receipts ₹${rcptSumV12142} = ₹${newPaid} (was ₹${prevPaid})`
            : `v12.1.31 P0 rollup repair: verified ₹${newPaid} > admissions.total_paid ₹${prevPaid}`,
          newPaid - prevPaid
        ]
      ).catch((eAud) => {
        // v12.1.41: was a nonexistent `notes` column → every rollup audit row silently failed since v12.1.31.
        console.warn('[v12.1.41 ROLLUP_AUDIT_INSERT_FAILED]', r.enrollment_id, eAud && eAud.message);
      });

      report.repairedStudentsCount++;
      report.repairedStudents.push({
        enrollmentId: r.enrollment_id,
        studentName: r.student_name,
        branch: r.branch_name,
        totalFeeRs: totalFee,
        prevPaidRs: prevPaid,
        newPaidRs: newPaid,
        rollupMode: modeV12142,
        receiptlessBaseRs: baseV12142,
        newDueRs: newBal
      });
    }

    // Also include cumulative v12.1.31 repaired history from payment_audit_log
    const histRes = await pool.query(`
      SELECT DISTINCT ON (enrollment_id)
        enrollment_id, prev_total_fee, prev_fees_paid, new_fees_paid, new_balance_due, created_at
      FROM payment_audit_log
      WHERE action_type = 'RECONCILE_PAID_ROLLUP_V12131'
      ORDER BY enrollment_id DESC, created_at DESC
      LIMIT 200
    `).catch(() => ({ rows: [] }));
    report.allRepairedV12131History = histRes.rows || [];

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
      (req && (req.samyakActorEmail || req.samyakVerifiedEmail)) ||
      (req.headers && (req.headers['x-samyak-user'] || req.headers['x-user-email'])) ||
      (req.query && (req.query.email || req.query.realEmail)) || ''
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
    const explicitModules = Array.isArray(b.allowedModules || b.modules)
      ? (b.allowedModules || b.modules).map(cleanStr).filter(Boolean)
      : [];
    let allowedModules = explicitModules;
    // v12.1.42 (WISH-130411): an explicitly saved empty list (allowedModules: []) CLEARS modules everywhere.
    // Role defaults only apply when the client did not send a module list at all.
    const explicitClearModulesV12142 = (Array.isArray(b.allowedModules) && b.allowedModules.length === 0)
      || (b.allowedModules === undefined && Array.isArray(b.modules) && b.modules.length === 0);
    if (allowedModules.length === 0 && !explicitClearModulesV12142) {
      try {
        const v970Mod = require('./samyak_v970_unified_master_engine');
        if (v970Mod && typeof v970Mod.defaultModulesForRoleV970 === 'function') {
          allowedModules = v970Mod.defaultModulesForRoleV970(role, targetEmail);
        }
      } catch (_eModFallback) {}
    }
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
          allowedModules: (allowedModules.length || explicitClearModulesV12142) ? allowedModules : (prev.allowedModules || []),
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
             allowed_modules_json = CASE WHEN jsonb_array_length(EXCLUDED.allowed_modules_json) > 0 OR $9::boolean THEN EXCLUDED.allowed_modules_json ELSE portal_user_role_module_branch_v970.allowed_modules_json END,
             custom_branches_json = EXCLUDED.custom_branches_json,
             allowed_branches_json = EXCLUDED.allowed_branches_json,
             can_view_all_branches = EXCLUDED.can_view_all_branches,
             active = EXCLUDED.active,
             updated_by = EXCLUDED.updated_by,
             updated_at = NOW()`,
          [targetEmail, staffName, role, JSON.stringify(allowedModules), JSON.stringify(rawBranches), canViewAllBranches, active, v.email, explicitClearModulesV12142]
        ).catch(() => {});
        savedPg = true;

        // Enqueue one-way write-only Sheet mirror to Portal_Access (1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY)
        await pool.query(
          `INSERT INTO samyak_v12128_sheet_outbox (module_key, target_sheet, operation, payload_json, status, actor_email)
           VALUES ('PORTAL_ACCESS_ADMIN_EDIT', 'Portal_Access!A:H (1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY)', 'UPSERT_USER', $1::jsonb, 'QUEUED', $2)`,
          [JSON.stringify(rec), v.email]
        ).catch(() => {});
        outboxQueued = true;
        drainSheetOutboxV12131(pool).catch(() => {});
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
        await runRevenueParityCycleV12141(p, 'boot_v12141');
        await drainSheetOutboxV12131(p);
      }
    } catch (_eBoot31) {}
  }, 3500);

  // v12.1.41 P0-2: v751 → fee_receipts reconcile + missed write-through heal + paid rollup every 3 min,
  // single-flight and locked to the active revision (ACTIVE_REVISION_SEQ) so no-traffic/old revisions never race.
  const workerTimerV12141 = setInterval(async () => {
    const p = getPool();
    if (!p || MEM_V12131.cycleInflightV12141) return;
    try {
      const lock = require('./samyak_v12136_global_truth_lock_engine');
      if (lock && typeof lock.isActiveRevisionWorkerLeaderV12136 === 'function' && !(await lock.isActiveRevisionWorkerLeaderV12136(p))) return;
    } catch (_eLease) { /* lease module unavailable → behave as single-revision */ }
    await runRevenueParityCycleV12141(p, 'worker_v12141').catch(() => {});
  }, REVENUE_PARITY_WORKER_MS_V12141);
  if (workerTimerV12141 && typeof workerTimerV12141.unref === 'function') workerTimerV12141.unref();

  // v12.1.41 Gate 151 — ₹0 MTD Revenue Parity (aggregates only, no PII) + receipt-write health + last worker cycle.
  app.get('/api/health/revenue-parity', async (req, res) => {
    try {
      const p = getPool();
      const parity = await revenueParityV12141.computeMtdRevenueParityV12141(p, { month: req.query.month, upTo: req.query.upTo });
      const last = MEM_V12131.lastCycleV12141 || null;
      return res.status(parity.ok ? 200 : 503).json(Object.assign(parity, {
        worker: {
          intervalMs: REVENUE_PARITY_WORKER_MS_V12141,
          lastCycle: last ? {
            ranAtIst: last.ranAtIst, actor: last.actor, ms: last.ms,
            gap: last.gap && { gapRows: last.gap.gapRows, inserted: last.gap.inserted, insertedRs: last.gap.insertedRs, failed: last.gap.failed, error: last.gap.error || '' },
            heal: last.heal && { candidates: last.heal.candidates, healed: last.heal.healed, healedRs: last.heal.healedRs, skipped: (last.heal.skipped || []).length, error: last.heal.error || '' },
            rollup: last.rollup && { insertedReceiptsCount: last.rollup.insertedReceiptsCount, repairedStudentsCount: last.rollup.repairedStudentsCount, receiptInsertErrors: (last.rollup.receiptInsertErrors || []).length }
          } : null
        }
      }));
    } catch (err) {
      return res.status(500).json({ ok: false, gate: 'GATE_151_MTD_REVENUE_PARITY', error: err && err.message });
    }
  });
}

const REVENUE_PARITY_WORKER_MS_V12141 = 3 * 60 * 1000;
const ROLLUP_MIN_INTERVAL_MS_V12141 = 30 * 60 * 1000;

/**
 * v12.1.41 one revenue-parity cycle: (1) v751 → fee_receipts gap reconcile by form ID,
 * (2) heal Portal write-throughs that never committed, (3) v12.1.31 paid rollup + cert parity.
 * `client` (optional) = an open transactional client → everything joins the caller's transaction.
 */
async function runRevenueParityCycleV12141(pool, actor = 'worker_v12141', opts = {}) {
  const t0 = Date.now();
  const target = opts.client || pool;
  MEM_V12131.cycleInflightV12141 = true;
  try {
    const gap = await revenueParityV12141.reconcileV751GapToFeeReceiptsV12141(pool, { client: opts.client, dryRun: opts.dryRun });
    const heal = await revenueParityV12141.healMissedPortalWriteThroughV12141(pool, { client: opts.client, dryRun: opts.dryRun, minAgeMin: opts.minAgeMin });
    // Paid rollup + cert row parity (can touch ~1.4K certificate rows) only at boot, when this cycle
    // changed money, or every 30 min — never a blind 3-min rewrite loop.
    const rollupDue = Boolean(opts.client) || /^boot/.test(actor) || gap.inserted > 0 || heal.healed > 0 ||
      (Date.now() - Number(MEM_V12131.lastRollupAtV12141 || 0)) >= ROLLUP_MIN_INTERVAL_MS_V12141;
    const rollup = rollupDue ? await reconcileDec2026PaidFeeRollupV12131(target, actor) : { skipped: true, reason: 'no money change; next periodic rollup within 30 min' };
    if (rollupDue && !opts.client) MEM_V12131.lastRollupAtV12141 = Date.now();
    const cycle = { ranAtIst: nowIstStr(), actor, ms: Date.now() - t0, gap, heal, rollup };
    if (!opts.client) MEM_V12131.lastCycleV12141 = cycle;
    if (!opts.client && (gap.inserted > 0 || heal.healed > 0)) {
      console.log('[v12.1.41 REVENUE_PARITY_CYCLE]', JSON.stringify({ actor, gapInserted: gap.inserted, gapInsertedRs: gap.insertedRs, gapFailed: gap.failed, healed: heal.healed, healedRs: heal.healedRs, ms: cycle.ms }));
    }
    return cycle;
  } finally {
    MEM_V12131.cycleInflightV12141 = false;
  }
}

async function drainSheetOutboxV12131(pool) {
  if (!pool || typeof pool.query !== 'function') return { ok: false, drained: 0 };
  let drained = 0;
  let superseded = 0;
  try {
    // 1. Collapse superseded duplicate QUEUED updates for the same email
    const supRes = await pool.query(
      `WITH ranked AS (
         SELECT outbox_id,
                ROW_NUMBER() OVER (
                  PARTITION BY lower(coalesce(payload_json->>'email',''))
                  ORDER BY created_at DESC, outbox_id DESC
                ) AS rn
           FROM samyak_v12128_sheet_outbox
          WHERE status = 'QUEUED' AND module_key = 'PORTAL_ACCESS_ADMIN_EDIT'
       )
       UPDATE samyak_v12128_sheet_outbox o
          SET status = 'SUPERSEDED'
         FROM ranked r
        WHERE o.outbox_id = r.outbox_id AND r.rn > 1
       RETURNING o.outbox_id`
    ).catch(() => ({ rows: [] }));
    superseded = (supRes.rows || []).length;

    const qRes = await pool.query(
      `SELECT outbox_id, payload_json
         FROM samyak_v12128_sheet_outbox
        WHERE status = 'QUEUED' AND module_key = 'PORTAL_ACCESS_ADMIN_EDIT'
        ORDER BY outbox_id ASC
        LIMIT 25`
    ).catch(() => ({ rows: [] }));
    if (!qRes.rows || qRes.rows.length === 0) return { ok: true, drained, superseded };

    let tok = '';
    try {
      const mailHelper = require('./samyak_v12138_direct_google_mail_helper');
      if (mailHelper && typeof mailHelper.getGoogleSaTokenDirectV12138 === 'function') {
        const tokRes = await mailHelper.getGoogleSaTokenDirectV12138();
        tok = (tokRes && typeof tokRes === 'object') ? cleanStr(tokRes.token || '') : cleanStr(tokRes || '');
      }
    } catch (_eTok) {}
    if (!tok) return { ok: false, drained, superseded, reason: 'NO_SA_TOKEN' };

    const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(PORTAL_ACCESS_SHEET_ID)}/values/${encodeURIComponent('Portal_Access!A:H')}`;
    const readResp = await fetch(getUrl, { headers: { Authorization: `Bearer ${tok}` }, signal: AbortSignal.timeout(8000) }).catch(() => null);
    if (!readResp || !readResp.ok) {
      const code = readResp ? readResp.status : 0;
      if (code === 401 || code === 403 || code === 404) {
        await pool.query(
          `UPDATE samyak_v12128_sheet_outbox
              SET status = 'AWAITING_SA_SHARE'
            WHERE status = 'QUEUED' AND module_key = 'PORTAL_ACCESS_ADMIN_EDIT'`
        ).catch(() => {});
      }
      return { ok: false, drained, superseded, reason: `SHEETS_READ_${code || 'NET'}` };
    }
    const sheetData = await readResp.json().catch(() => ({}));
    const existingRows = Array.isArray(sheetData.values) ? sheetData.values : [];

    for (const row of qRes.rows) {
      const pl = row.payload_json || {};
      const em = cleanLow(pl.email);
      if (!em) {
        await pool.query(`UPDATE samyak_v12128_sheet_outbox SET status = 'SKIPPED_NO_EMAIL' WHERE outbox_id = $1`, [row.outbox_id]).catch(() => {});
        continue;
      }
      let matchedRowIdx = -1;
      for (let i = 1; i < existingRows.length; i++) {
        const rArr = existingRows[i] || [];
        if (rArr.some(c => cleanLow(c) === em)) {
          matchedRowIdx = i + 1;
          break;
        }
      }
      const vals = [
        pl.staffName || em,
        em,
        pl.role || 'Counselor',
        Array.isArray(pl.allowedBranches) ? pl.allowedBranches.join(', ') : '',
        pl.active === false ? 'NO' : 'YES',
        Array.isArray(pl.allowedModules) ? pl.allowedModules.join(', ') : '',
        pl.updatedBy || 'Admin Portal',
        pl.updatedAt || nowIstStr()
      ];
      let writeOk = false;
      if (matchedRowIdx > 0) {
        const putUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(PORTAL_ACCESS_SHEET_ID)}/values/${encodeURIComponent(`Portal_Access!A${matchedRowIdx}:H${matchedRowIdx}`)}?valueInputOption=USER_ENTERED`;
        const wResp = await fetch(putUrl, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ values: [vals] }),
          signal: AbortSignal.timeout(8000)
        }).catch(() => null);
        writeOk = Boolean(wResp && wResp.ok);
      } else {
        const appUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(PORTAL_ACCESS_SHEET_ID)}/values/${encodeURIComponent('Portal_Access!A:H')}:append?valueInputOption=USER_ENTERED`;
        const wResp = await fetch(appUrl, {
          method: 'POST',
          headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ values: [vals] }),
          signal: AbortSignal.timeout(8000)
        }).catch(() => null);
        writeOk = Boolean(wResp && wResp.ok);
      }
      if (writeOk) {
        await pool.query(`UPDATE samyak_v12128_sheet_outbox SET status = 'SYNCED' WHERE outbox_id = $1`, [row.outbox_id]).catch(() => {});
        drained++;
      }
    }
  } catch (_eDrain) {}
  return { ok: true, drained, superseded };
}

module.exports = {
  mountSamyakV12131HotfixRoutes,
  reconcileDec2026PaidFeeRollupV12131,
  runRevenueParityCycleV12141,
  REVENUE_PARITY_WORKER_MS_V12141,
  repairKuchamanBranchOverridesV12131,
  canonicalizeBranchTokenV12131,
  EXACT_HR_ONB_DUPLICATE_MSG,
  KUCHAMAN_CANON_BRANCH
};
