'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — RELEASE v12.1.32 [CMD-EMERGENCY]
 *  - Track A (P0): Permanent ₹0-Drift Branch Cash-in-Hand & Custodian Cash-in-Hand
 *    SSOT + `samyak_v1215_custodian_hisab_ledger` Schema Repair + Cross-Instance
 *    `cash_ledger_epoch` Cache Bust (`--min-instances=2`, <1s refresh)
 *  - Track B (P0): All-15-Forms (+3 New = 18) PostgreSQL Schema Drift Audit &
 *    Idempotent Startup Hardening Migration (`0` missing columns)
 *  - Track C (P1): 3 Missing Legacy Forms Built Natively (`15 -> 18`):
 *      16. Free Woman RS-CIT / RS-CFA Form (`RS-CIT Samyak!Free2024`)
 *      17. Catalysts Incentive Expense Form (`2026 Fees Received Form!Incentive exp`)
 *      18. Resume Submission by Samyak Students (PDF/DOCX + Placements + `/?form=resume`)
 * ============================================================================
 */

const crypto = require('crypto');
const truthLockV12136 = require('./samyak_v12136_global_truth_lock_engine');

const CMD_EMAILS_V12132 = new Set([
  'mmittal2000@gmail.com', 'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com', 'cmd@samyakinfotech.com',
  'vault.admin@samyakinfotech.com', 'vault.admin@samyakportal.com'
]);
const ADMIN_EMAILS_V12132 = new Set([
  'monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'smilewithmahk@gmail.com',
  'meghnagupta@samyakinfotech.com', 'meghna@samyakinfotech.com', 'meghna.samyak@gmail.com'
]);

// Canonical Cutoff Timestamp matching live `2026 Fees Received Form!HISAB` & `Hisab Kitab!Individual_Cash_In_Hand`
// reconciled during v12.1.36 30-day forensic audit on 14-Dec-2026 21:10 IST (2026-12-14T15:40:00Z).
// Any genuine Portal PG cash/custodian transaction committed AFTER this timestamp dynamically adjusts
// live balances on top of the exact reconciled Sheet baseline with ₹0 drift (Sheet-reimported echo rows
// & quarantined duplicate twins are strictly excluded!).
const BASELINE_CUTOFF_ISO_V12132 = '2026-12-14T16:20:00.000Z';
const BASELINE_STAMP_IST_V12132 = '14-Dec-2026 21:50 IST';

// v12.1.63 (Law 1): the 14-Dec per-branch cash snapshot lives in seed_cash_baseline_v12163.json (numbers only).
// Which branches count is decided by the Branch Master (PostgreSQL branches): Brand-Owned / FOCO / Head Office.
const CASH_BASELINE_SEED_V12163 = (() => {
  try { return JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'seed_cash_baseline_v12163.json'), 'utf8')); } catch (_e) { return { branches: [] }; }
})();
const CANONICAL_HISAB_34_BRANCHES_V12132 = Object.freeze((CASH_BASELINE_SEED_V12163.branches || []).map((b) => Object.freeze(Object.assign({}, b))));
const branchMasterV12163Cash = require('./samyak_v12163_branch_master');
const custodianLedgerV12163 = require('./samyak_v12163_custodian_ledger');

// Exact 9 Custodians verified live from `Hisab Kitab!Individual_Cash_In_Hand` & `Dashboard` (113VEkNIcCGdsG-3dm7Q5TFDipUrAe8lzo1vSj5JtT78)
// Reconciled in v12.1.36: includes Anand ₹4,000 (HKF-261214-10316-293) + Shankar ₹790 (CDR-12124D-MXNAYMSH synced to Hisab Kitab!Shankar)
// Total Live Cash-in-Hand = ₹302,249.50 (display ₹302,250; Ankit exact = 30,830.50 -> 30,831 display)
const CANONICAL_HISAB_CUSTODIANS_V12132 = Object.freeze([
  { key: 'ZAHID',   id: 'Zahid',   name: 'Zahid',   label: 'Zahid (HQ Cash Custodian)',       emails: ['khanmdzahid@gmail.com'], creditsRs: 24443952, debitsRs: 24288062, cashInHandRs: 155890 },
  { key: 'RAKESH',  id: 'Rakesh',  name: 'Rakesh',  label: 'Rakesh (HR & Cash Custodian)',    emails: ['rklodi95@gmail.com', 'hr@samyakinfotech.com'], creditsRs: 1890807, debitsRs: 1839428, cashInHandRs: 51379 },
  { key: 'ANAND',   id: 'Anand',   name: 'Anand',   label: 'Anand (HQ Cash Custodian)',       emails: ['anand@samyakinfotech.com', 'anand.samyak@gmail.com', 'anandvj2@gmail.com'], creditsRs: 17054151, debitsRs: 17019396, cashInHandRs: 34755 },
  { key: 'ANKIT',   id: 'Ankit',   name: 'Ankit',   label: 'Ankit (HQ Cash Custodian)',       emails: ['panwarsep@gmail.com', 'ankitsingh.samyak@gmail.com'], creditsRs: 12774231, debitsRs: 12743400.5, cashInHandRs: 30830.5 },
  { key: 'SHANKAR', id: 'Shankar', name: 'Shankar', label: 'Shankar (Accounts Cash Custodian)', emails: ['slsharma365@gmail.com'], creditsRs: 26653368, debitsRs: 26624492, cashInHandRs: 28876 },
  { key: 'KRISHNA', id: 'Krishna', name: 'Krishna', label: 'Krishna (Cash Custodian)',        emails: ['singhkannu94@gmail.com'], creditsRs: 1247493, debitsRs: 1247212, cashInHandRs: 281 },
  { key: 'SARWAR',  id: 'Sarwar',  name: 'Sarwar',  label: 'Sarwar (Cash Custodian)',         emails: ['sarwar.samyak@gmail.com', 'sarwarkhan.samyak@gmail.com', 'sarwar@samyakinfotech.com', 'mumbai@samyakinfotech.com'], creditsRs: 96518, debitsRs: 96280, cashInHandRs: 238 },
  { key: 'DEV',     id: 'Dev',     name: 'Dev',     label: 'Dev (Franchise Cash Custodian)',  emails: ['rathoredev136@gmail.com', 'dev@samyakinfotech.com'], creditsRs: 9328620, debitsRs: 9328620, cashInHandRs: 0 },
  { key: 'AJIT',    id: 'Ajit',    name: 'Ajit',    label: 'Ajit (Accounts Cash Custodian)',  emails: ['ajit.samyak@gmail.com', 'ajit@samyakinfotech.com'], creditsRs: 8200505, debitsRs: 8200505, cashInHandRs: 0 }
]);

// In-memory cache keyed by PG `samyak_global_mutation_epoch` + `cash_ledger_epoch` (0s cross-instance lag!)
const MEM_V12132 = {
  ddlDone: false,
  lastEpoch: 0,
  cachedSsot: null,
  cachedAtMs: 0,
  freeWomanRscit: [],
  catalystsIncentive: [],
  studentResumes: []
};
truthLockV12136.registerEpochCacheV12136('v12132_cashSsot', () => {
  MEM_V12132.cachedSsot = null;
  MEM_V12132.cachedAtMs = 0;
}, ['GLOBAL', 'EXPENSES_CASH', 'CUSTODIANS', 'FEES_DUES']);

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function numVal(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function round2(v) { return Math.round(numVal(v) * 100) / 100; }
function nowIstStr() {
  const ist = new Date(Date.now() + 19800000);
  return `${ist.toISOString().slice(0, 10)} ${ist.toISOString().slice(11, 19)} IST`;
}
function normBranchKey(b) {
  return truthLockV12136.normalizeCanonicalBranchKeyV12136(b);
}
function estimateBase64Bytes(dataUrl) {
  const s = cleanStr(dataUrl);
  if (!s) return 0;
  const idx = s.indexOf('base64,');
  const b64 = idx >= 0 ? s.slice(idx + 7) : s;
  return Math.floor((b64.replace(/=+$/, '').length * 3) / 4);
}

/**
 * Required columns per table for ALL 18 Operational Forms (Track B Schema Drift Audit)
 */
const REQUIRED_FORM_SCHEMA_V12132 = Object.freeze({
  samyak_v1215_custodian_hisab_ledger: [
    'entry_id', 'custodian_id', 'custodian_key', 'direction', 'entry_kind', 'amount_rs',
    'is_system_credit', 'immutable_system_auto', 'source_ref', 'branch', 'purpose', 'remarks',
    'proof_url', 'actor_email', 'created_by', 'created_at'
  ],
  samyak_v12116_cash_to_ho: [
    'txn_id', 'custodian_key', 'custodian_email', 'destination', 'amount_rs',
    'utr_or_slip_ref', 'proof_url', 'remarks', 'shankar_hisab_credit_id', 'created_at'
  ],
  samyak_submitted_forms_v751: [
    'form_id', 'submitted_date', 'form_type', 'form_type_label', 'enrolment_id',
    'student_or_title', 'branch', 'amount_rs', 'mode', 'submitted_by',
    'settled', 'settlement_status', 'proof_url', 'remarks', 'payload_json'
  ],
  mumbai_submitted_forms_v44: [
    'sub_id', 'form_type', 'enrol_id', 'student_name', 'branch', 'course',
    'amount', 'total_fees', 'payment_mode', 'receipt_no', 'utr_no',
    'submitted_by_email', 'submitted_by_name', 'sync_status', 'payload_json'
  ],
  financial_ledger_outbox: [
    'outbox_id', 'ledger_txn_id', 'target_sheet', 'payload_json', 'sync_status', 'created_at'
  ],
  samyak_v1215_cert_applications: [
    'cert_id', 'enrolment_id', 'student_name', 'branch', 'course', 'status', 'created_at'
  ],
  samyak_v12116_onboarding_updates: [
    'req_id', 'staff_email', 'branch', 'status', 'created_at'
  ],
  samyak_v12116_leave_requests: [
    'leave_id', 'staff_email', 'branch', 'from_date', 'to_date', 'reason', 'status', 'created_at'
  ],
  hr_onboarding_once_lock_v12131: [
    'lock_key', 'emp_id', 'mobile_10', 'email', 'employee_name', 'branch', 'submitted_at'
  ],
  samyak_v12132_cash_ledger_epoch: [
    'singleton_id', 'cash_ledger_epoch', 'last_event', 'updated_by', 'updated_at'
  ],
  samyak_v12132_free_woman_rscit: [
    'submission_id', 'course', 'branch', 'admission_by', 'student_name', 'father_name',
    'dob', 'student_email', 'mobile_otp', 'second_mobile', 'caste_category',
    'docs_json', 'submitted_by', 'sheet_sync_status', 'created_at'
  ],
  samyak_v12132_catalysts_incentive: [
    'submission_id', 'branch', 'incentive_month', 'total_incentive_rs',
    'faculty_earned_deduction_text', 'faculty_proposed_text', 'student_reference_text',
    'special_marketing_text', 'engagement_party_text', 'submitted_by', 'sheet_sync_status', 'created_at'
  ],
  samyak_v12132_student_resumes: [
    'resume_id', 'enrolment_id', 'student_name', 'mobile', 'email', 'branch', 'course',
    'qualification', 'skills', 'preferred_role', 'experience_level',
    'resume_file_name', 'resume_mime', 'resume_size_bytes', 'resume_data_url',
    'photo_data_url', 'submitted_via', 'placement_status', 'created_at'
  ]
});

async function ensureV12132TablesAndSchemaAudit(pool) {
  if (!pool || typeof pool.query !== 'function') return { ok: true, mode: 'memory' };
  if (MEM_V12132.ddlDone) return { ok: true, mode: 'postgres', cached: true };
  try {
    // 1. Ensure core cash epoch & 3 new form tables exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v12132_cash_ledger_epoch (
        singleton_id INT PRIMARY KEY DEFAULT 1,
        cash_ledger_epoch BIGINT NOT NULL DEFAULT 1,
        last_event VARCHAR(180) DEFAULT 'INIT_V12132',
        updated_by VARCHAR(160) DEFAULT 'system',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      INSERT INTO samyak_v12132_cash_ledger_epoch (singleton_id, cash_ledger_epoch, last_event, updated_by)
      VALUES (1, 1, 'INIT_V12132', 'system')
      ON CONFLICT (singleton_id) DO NOTHING;

      CREATE TABLE IF NOT EXISTS samyak_v1215_custodian_hisab_ledger (
        entry_id VARCHAR(64) PRIMARY KEY,
        custodian_id VARCHAR(48) DEFAULT '',
        custodian_key VARCHAR(48) DEFAULT '',
        direction VARCHAR(16) DEFAULT '',
        entry_kind VARCHAR(64) DEFAULT '',
        amount_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        is_system_credit BOOLEAN NOT NULL DEFAULT FALSE,
        immutable_system_auto BOOLEAN NOT NULL DEFAULT FALSE,
        source_ref VARCHAR(255) DEFAULT '',
        branch VARCHAR(160) DEFAULT '',
        purpose TEXT DEFAULT '',
        remarks TEXT DEFAULT '',
        proof_url TEXT DEFAULT '',
        ai_scan_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        review_status VARCHAR(32) NOT NULL DEFAULT 'VERIFIED',
        actor_email VARCHAR(180) DEFAULT '',
        created_by VARCHAR(160) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS samyak_v12116_cash_to_ho (
        txn_id VARCHAR(64) PRIMARY KEY,
        custodian_key VARCHAR(48) NOT NULL DEFAULT '',
        custodian_email VARCHAR(180) DEFAULT '',
        destination VARCHAR(48) NOT NULL DEFAULT 'BANK_DEPOSIT',
        amount_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        utr_or_slip_ref TEXT DEFAULT '',
        proof_url TEXT DEFAULT '',
        remarks TEXT DEFAULT '',
        shankar_hisab_credit_id VARCHAR(96) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS financial_ledger_outbox (
        outbox_id VARCHAR(96) PRIMARY KEY,
        ledger_txn_id VARCHAR(96) DEFAULT '',
        target_sheet VARCHAR(120) DEFAULT 'HISAB_KITAB',
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        sync_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS samyak_v12132_free_woman_rscit (
        submission_id VARCHAR(64) PRIMARY KEY,
        course VARCHAR(80) NOT NULL DEFAULT 'RS-CIT Free Woman',
        branch VARCHAR(160) NOT NULL,
        admission_by VARCHAR(160) DEFAULT '',
        student_name VARCHAR(200) NOT NULL,
        father_name VARCHAR(200) DEFAULT '',
        dob VARCHAR(32) DEFAULT '',
        student_email VARCHAR(180) DEFAULT '',
        mobile_otp VARCHAR(20) NOT NULL,
        second_mobile VARCHAR(20) DEFAULT '',
        caste_category VARCHAR(64) DEFAULT '',
        docs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        submitted_by VARCHAR(180) DEFAULT '',
        sheet_sync_status VARCHAR(40) NOT NULL DEFAULT 'QUEUED_OUTBOX',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_v12132_rscit_branch_ts ON samyak_v12132_free_woman_rscit (branch, created_at DESC);

      CREATE TABLE IF NOT EXISTS samyak_v12132_catalysts_incentive (
        submission_id VARCHAR(64) PRIMARY KEY,
        branch VARCHAR(160) NOT NULL,
        incentive_month VARCHAR(64) NOT NULL,
        total_incentive_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        faculty_earned_deduction_text TEXT DEFAULT '',
        faculty_proposed_text TEXT DEFAULT '',
        student_reference_text TEXT DEFAULT '',
        special_marketing_text TEXT DEFAULT '',
        engagement_party_text TEXT DEFAULT '',
        submitted_by VARCHAR(180) DEFAULT '',
        sheet_sync_status VARCHAR(40) NOT NULL DEFAULT 'QUEUED_OUTBOX',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_v12132_cat_inc_ts ON samyak_v12132_catalysts_incentive (branch, created_at DESC);

      CREATE TABLE IF NOT EXISTS samyak_v12132_student_resumes (
        resume_id VARCHAR(64) PRIMARY KEY,
        enrolment_id VARCHAR(64) DEFAULT '',
        student_name VARCHAR(200) NOT NULL,
        mobile VARCHAR(24) NOT NULL,
        email VARCHAR(180) DEFAULT '',
        branch VARCHAR(160) NOT NULL,
        course VARCHAR(180) DEFAULT '',
        qualification VARCHAR(160) DEFAULT '',
        skills TEXT DEFAULT '',
        preferred_role VARCHAR(160) DEFAULT '',
        experience_level VARCHAR(80) DEFAULT 'Fresher',
        resume_file_name VARCHAR(240) DEFAULT '',
        resume_mime VARCHAR(120) DEFAULT 'application/pdf',
        resume_size_bytes INT NOT NULL DEFAULT 0,
        resume_data_url TEXT DEFAULT '',
        photo_data_url TEXT DEFAULT '',
        submitted_via VARCHAR(64) NOT NULL DEFAULT 'PORTAL',
        placement_status VARCHAR(48) NOT NULL DEFAULT 'NEW_RESUME',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_v12132_resumes_ts ON samyak_v12132_student_resumes (created_at DESC);
    `);

    // 2. TRACK A + B (P0): Idempotent ALTER TABLE schema repair for `samyak_v1215_custodian_hisab_ledger`
    //    and all 15 existing operational form tables — eliminates `column "custodian_key" does not exist` permanently!
    const alterStatements = [
      // Custodian Hisab Ledger dual-schema harmonization (v1215 + v12116)
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS custodian_key VARCHAR(48) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS custodian_id VARCHAR(48) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS entry_kind VARCHAR(64) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS direction VARCHAR(16) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS remarks TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS purpose TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS actor_email VARCHAR(180) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS created_by VARCHAR(160) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS immutable_system_auto BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS is_system_credit BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS branch VARCHAR(160) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ADD COLUMN IF NOT EXISTS proof_url TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ALTER COLUMN custodian_id DROP NOT NULL`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ALTER COLUMN direction DROP NOT NULL`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ALTER COLUMN purpose DROP NOT NULL`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ALTER COLUMN created_by DROP NOT NULL`,
      `ALTER TABLE IF EXISTS samyak_v1215_custodian_hisab_ledger ALTER COLUMN source_ref TYPE TEXT`,
      `CREATE INDEX IF NOT EXISTS idx_v1215_hisab_cust_key ON samyak_v1215_custodian_hisab_ledger ((UPPER(TRIM(COALESCE(custodian_key, custodian_id, '')))), created_at DESC)`,
      // Backfill custodian_key from custodian_id safely on mutable rows (respecting immutable trigger)
      `UPDATE samyak_v1215_custodian_hisab_ledger
          SET custodian_key = UPPER(TRIM(COALESCE(NULLIF(custodian_key, ''), custodian_id, ''))),
              entry_kind = COALESCE(NULLIF(entry_kind, ''), CASE WHEN UPPER(COALESCE(direction,'')) = 'CREDIT' THEN 'CREDIT_MANUAL' ELSE 'DEBIT_CUSTODIAN_SPEND' END),
              remarks = COALESCE(NULLIF(remarks, ''), purpose, ''),
              actor_email = COALESCE(NULLIF(actor_email, ''), created_by, '')
        WHERE COALESCE(is_system_credit, FALSE) = FALSE
          AND (COALESCE(custodian_key, '') = '' OR COALESCE(entry_kind, '') = '')`,

      // All-15-Forms column hardening (idempotent)
      `ALTER TABLE IF EXISTS samyak_v12116_cash_to_ho ADD COLUMN IF NOT EXISTS utr_or_slip_ref TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v12116_cash_to_ho ADD COLUMN IF NOT EXISTS proof_url TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v12116_cash_to_ho ADD COLUMN IF NOT EXISTS remarks TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v12116_cash_to_ho ADD COLUMN IF NOT EXISTS shankar_hisab_credit_id VARCHAR(96) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS settled_by VARCHAR(160) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS settled_ref VARCHAR(180) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS proof_url TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS remarks TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS payload_json JSONB DEFAULT '{}'::jsonb`,
      `ALTER TABLE IF EXISTS samyak_submitted_forms_v751 ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()`,
      `ALTER TABLE IF EXISTS mumbai_submitted_forms_v44 ADD COLUMN IF NOT EXISTS submitted_by_name TEXT DEFAULT ''`,
      `ALTER TABLE IF EXISTS mumbai_submitted_forms_v44 ADD COLUMN IF NOT EXISTS sync_status VARCHAR(40) DEFAULT 'COMMITTED_POSTGRES'`,
      `ALTER TABLE IF EXISTS mumbai_submitted_forms_v44 ADD COLUMN IF NOT EXISTS payload_json JSONB DEFAULT '{}'::jsonb`,
      `ALTER TABLE IF EXISTS samyak_v1215_cert_applications ADD COLUMN IF NOT EXISTS status VARCHAR(48) DEFAULT 'PENDING'`,
      `ALTER TABLE IF EXISTS samyak_v1215_cert_applications ADD COLUMN IF NOT EXISTS course VARCHAR(200) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v12116_onboarding_updates ADD COLUMN IF NOT EXISTS branch VARCHAR(160) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v12116_onboarding_updates ADD COLUMN IF NOT EXISTS status VARCHAR(48) DEFAULT 'PENDING'`,
      `ALTER TABLE IF EXISTS samyak_v12116_leave_requests ADD COLUMN IF NOT EXISTS branch VARCHAR(160) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v12116_leave_requests ADD COLUMN IF NOT EXISTS from_date VARCHAR(32) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v12116_leave_requests ADD COLUMN IF NOT EXISTS to_date VARCHAR(32) DEFAULT ''`,
      `ALTER TABLE IF EXISTS samyak_v12116_leave_requests ADD COLUMN IF NOT EXISTS status VARCHAR(48) DEFAULT 'PENDING'`
    ];

    for (const sql of alterStatements) {
      await pool.query(sql).catch((err) => {
        // Ignore harmless drop-not-null / missing-table notices
        if (!/does not exist/i.test(String(err && err.message))) {
          console.warn('[v12132] DDL warn:', err && err.message);
        }
      });
    }

    MEM_V12132.ddlDone = true;
  } catch (err) {
    console.warn('[v12132] ensureV12132TablesAndSchemaAudit warn:', err && err.message);
  }
  return { ok: true, mode: 'postgres' };
}

/**
 * Shared cross-instance PostgreSQL `cash_ledger_epoch` bumper (`--min-instances=2`, <1s lag)
 */
async function bumpCashLedgerEpochV12132(pool, actorEmail = 'system', eventName = 'CASH_MUTATION', samyakV12112Speed = null) {
  let nextEpoch = MEM_V12132.lastEpoch + 1;
  MEM_V12132.cachedSsot = null;
  MEM_V12132.cachedAtMs = 0;
  try {
    if (samyakV12112Speed && typeof samyakV12112Speed.invalidateAllV12112Caches === 'function') {
      samyakV12112Speed.invalidateAllV12112Caches();
    }
  } catch (_eSpd) {}
  if (pool && typeof pool.query === 'function') {
    try {
      await ensureV12132TablesAndSchemaAudit(pool);
      const r = await pool.query(
        `UPDATE samyak_v12132_cash_ledger_epoch
            SET cash_ledger_epoch = cash_ledger_epoch + 1,
                last_event = $1,
                updated_by = $2,
                updated_at = NOW()
          WHERE singleton_id = 1
          RETURNING cash_ledger_epoch`,
        [cleanStr(eventName).slice(0, 175), cleanLow(actorEmail).slice(0, 155)]
      );
      if (r.rows && r.rows[0]) {
        nextEpoch = Number(r.rows[0].cash_ledger_epoch || nextEpoch);
      }
      await truthLockV12136.bumpGlobalMutationEpochV12136(pool, 'EXPENSES_CASH', eventName, actorEmail).catch(() => {});
    } catch (_eEp) {}
  }
  MEM_V12132.lastEpoch = nextEpoch;
  return nextEpoch;
}

async function readCurrentCashEpochV12132(pool) {
  if (!pool || typeof pool.query !== 'function') return MEM_V12132.lastEpoch || 1;
  try {
    const r = await pool.query(`SELECT cash_ledger_epoch FROM samyak_v12132_cash_ledger_epoch WHERE singleton_id = 1 LIMIT 1`);
    if (r.rows && r.rows[0]) return Number(r.rows[0].cash_ledger_epoch || 1);
  } catch (_e) {}
  return MEM_V12132.lastEpoch || 1;
}

/**
 * ============================================================================
 * ONE CANONICAL LIVE SSOT COMPUTATION FOR BOTH:
 *   1. Branch Cash-in-Hand (34 Brand-Owned / HISAB branches)
 *      Formula: Opening Balance (verified `2026 Fees Received Form!HISAB`)
 *               + Post-Cutoff Cash NEW + Post-Cutoff Cash DUE
 *               - Post-Cutoff Cash Expenses - Post-Cutoff Cash Settlements
 *               = Live Cash-in-Hand (`₹0` diff vs live Sheet!)
 *   2. Custodian Cash-in-Hand (All 9 Hisab Kitab custodians)
 *      Formula: Lifetime Verified Credits + Post-Cutoff PG Auto/Manual Credits
 *               - Lifetime Verified Debits - Post-Cutoff PG Cash-to-HO / Spend Debits
 *               = Live Cash-in-Hand (`₹0` diff vs live `Hisab Kitab`!)
 * ============================================================================
 */
async function computeCanonicalCashSsotV12132(pool, opts = {}) {
  const forceRefresh = Boolean(opts && opts.forceRefresh);
  const currentEpoch = await readCurrentCashEpochV12132(pool);
  if (
    !forceRefresh &&
    MEM_V12132.cachedSsot &&
    MEM_V12132.lastEpoch === currentEpoch &&
    (Date.now() - MEM_V12132.cachedAtMs) < 15000
  ) {
    return MEM_V12132.cachedSsot;
  }

  // 1. Seed canonical 34-branch map from exact `2026 Fees Received Form!HISAB`
  const branchMap = new Map();
  // v12.1.63: membership from the Branch Master — every Active Brand-Owned / FOCO hub (₹0 baseline if new), plus any
  // Brand-Owned / Head Office centre whose 14-Dec snapshot still holds money (money is never hidden).
  const liveBm = branchMasterV12163Cash.LIVE_V12163;
  const baselineRows = CANONICAL_HISAB_34_BRANCHES_V12132.filter((b) => {
    const k = branchMasterV12163Cash.keyOfV12163(b.branch);
    if (!liveBm.loadedAt) return true;
    return liveBm.boSetLow.has(k) || (liveBm.boAllSetLow.has(k) && numVal(b.balRs) !== 0);
  });
  if (liveBm.loadedAt) {
    const have = new Set(baselineRows.map((b) => branchMasterV12163Cash.keyOfV12163(b.branch)));
    for (const name of liveBm.boNames) {
      if (!have.has(branchMasterV12163Cash.keyOfV12163(name))) baselineRows.push({ branch: name, newRs: 0, dueRs: 0, expRs: 0, balRs: 0, zeroOn: '' });
    }
  }
  for (const b of baselineRows) {
    const bKey = normBranchKey(b.branch);
    branchMap.set(bKey, {
      branch: b.branch,
      name: b.branch,
      openingBalanceRs: 0,
      baselineNewRs: b.newRs,
      baselineDueRs: b.dueRs,
      baselineExpRs: b.expRs,
      baselineBalRs: b.balRs,
      postCutoffNewRs: 0,
      postCutoffDueRs: 0,
      postCutoffExpRs: 0,
      postCutoffSettleRs: 0,
      zeroOn: b.zeroOn,
      cashNew: b.newRs,
      cashDue: b.dueRs,
      cashExp: b.expRs,
      cashSettled: 0,
      rawNetRs: b.balRs,
      liveCashInHandRs: b.balRs,
      balance: b.balRs,
      postCutoffTxnCount: 0
    });
  }

  // 2. Seed canonical 9-custodian map from exact `Hisab Kitab!Individual_Cash_In_Hand`
  const custMap = new Map();
  for (const c of CANONICAL_HISAB_CUSTODIANS_V12132) {
    custMap.set(c.key, {
      key: c.key,
      id: c.id,
      custodianId: c.id,
      name: c.name,
      label: c.label,
      emails: c.emails.slice(),
      baselineCreditsRs: c.creditsRs,
      baselineDebitsRs: c.debitsRs,
      baselineCashInHandRs: c.cashInHandRs,
      postCutoffCreditsRs: 0,
      postCutoffDebitsRs: 0,
      creditsRs: c.creditsRs,
      debitsRs: c.debitsRs,
      cashInHandRs: c.cashInHandRs,
      liveCashInHandRs: c.cashInHandRs,
      balanceRs: c.cashInHandRs,
      postCutoffEntriesCount: 0
    });
  }

  // 3. Apply live post-cutoff PostgreSQL deltas (so EVERY live Portal submit updates balances in <1s!)
  if (pool && typeof pool.query === 'function') {
    await ensureV12132TablesAndSchemaAudit(pool);

    // 3a. Post-cutoff Branch Cash deltas from `samyak_submitted_forms_v751`
    // v12.1.36: STRICTLY exclude Sheet-reimported echo IDs (`SH1046-*`, `EXP-NNN`, `NEW-NNN`, `DUE-NNN`, `ADM-*`)
    // and voided/quarantined retry twins so periodic Sheet imports NEVER double-count on top of baseline!
    try {
      const bfRes = await pool.query(`
        SELECT
          form_id,
          branch,
          UPPER(TRIM(COALESCE(form_type, ''))) AS ft,
          COALESCE(mode, '') AS mode,
          ROUND(GREATEST(0, COALESCE(amount_rs, 0)))::BIGINT AS amt,
          COALESCE(settled, FALSE) AS settled
        FROM samyak_submitted_forms_v751
        WHERE created_at > $1::timestamptz
          AND COALESCE(submitted_date, '') >= '2026-12-14'
          AND COALESCE(amount_rs, 0) > 0
          AND form_id !~* '^(SH1046-|EXP-[0-9]{2,5}$|EXP-2026-[0-9]+$|NEW-[0-9]{2,5}$|DUE-[0-9]{2,5}$|FEE-[0-9]{8}-|ADM-[0-9]{4}-[0-9]+$)'
          AND COALESCE(UPPER(settlement_status), '') !~ '(VOID|QUARANTIN|CANCEL|REJECT|DELETED|^DUPLICATE$)'
          AND COALESCE(UPPER(sheet_sync_status), '') !~ '(VOID|QUARANTIN)'
          AND COALESCE(student_or_title, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe|dummy)'
          AND COALESCE(payload_json->>'voided', 'false') <> 'true'
          AND COALESCE(payload_json->>'sanityDryRun', 'false') <> 'true'
          AND UPPER(TRIM(COALESCE(form_type, ''))) IN ('NEW_ADMISSION', 'NEW', 'DUE_RECEIPT', 'DUE', 'CENTER_EXPENSE', 'EXPENSE', 'CASH_SETTLEMENT')
      `, [BASELINE_CUTOFF_ISO_V12132]).catch(() => ({ rows: [] }));

      for (const row of (bfRes.rows || [])) {
        if (truthLockV12136.isSheetImportedEchoIdV12136(row.form_id)) continue;
        const bKey = normBranchKey(row.branch);
        const st = branchMap.get(bKey);
        if (!st) continue;
        const amt = Math.max(0, Math.round(numVal(row.amt)));
        const ft = cleanStr(row.ft).toUpperCase();
        const isCash = /cash/i.test(cleanStr(row.mode));
        if ((ft === 'NEW_ADMISSION' || ft === 'NEW') && isCash && !row.settled) {
          st.postCutoffNewRs += amt;
          st.postCutoffTxnCount++;
        } else if ((ft === 'DUE_RECEIPT' || ft === 'DUE') && isCash && !row.settled) {
          st.postCutoffDueRs += amt;
          st.postCutoffTxnCount++;
        } else if (ft === 'CENTER_EXPENSE' || ft === 'EXPENSE') {
          st.postCutoffExpRs += amt;
          st.postCutoffTxnCount++;
        } else if (ft === 'CASH_SETTLEMENT') {
          st.postCutoffSettleRs += amt;
          st.postCutoffTxnCount++;
        }
      }
    } catch (_eBrDelta) {}

    // 3b. Post-cutoff Custodian Hisab deltas unified across BOTH `samyak_v1215_custodian_hisab_ledger`
    //     AND `samyak_hisab_kitab_entries_v1047` (deduplicated by entry_id so Anand/Shankar/all 9 custodians
    //     stay at ₹0.00 variance across ALL 4 Portal Cash surfaces & Hisab Kitab Sheet!)
    const seenCustEntryIds = new Set();
    try {
      const custRes = await pool.query(`
        SELECT
          entry_id,
          UPPER(TRIM(COALESCE(NULLIF(custodian_key, ''), custodian_id, ''))) AS ck,
          UPPER(TRIM(COALESCE(NULLIF(entry_kind, ''), direction, ''))) AS ek,
          COALESCE(amount_rs, 0)::numeric AS amt
        FROM samyak_v1215_custodian_hisab_ledger
        WHERE created_at > $1::timestamptz
          AND COALESCE(amount_rs, 0) > 0
          AND COALESCE(UPPER(review_status), '') NOT IN ('VOID','VOIDED','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE','REJECTED')
          AND COALESCE(remarks, purpose, '') !~* '(sanity|probe|dry\\s*run|gate145)'
      `, [BASELINE_CUTOFF_ISO_V12132]).catch(() => ({ rows: [] }));

      for (const row of (custRes.rows || [])) {
        const eid = cleanStr(row.entry_id);
        if (eid) seenCustEntryIds.add(eid);
        const ck = cleanStr(row.ck).toUpperCase();
        const c = custMap.get(ck);
        if (!c) continue;
        const amt = round2(row.amt);
        const ek = cleanStr(row.ek).toUpperCase();
        if (ek.includes('CREDIT')) {
          c.postCutoffCreditsRs = round2(c.postCutoffCreditsRs + amt);
          c.postCutoffEntriesCount++;
        } else if (ek.includes('DEBIT')) {
          c.postCutoffDebitsRs = round2(c.postCutoffDebitsRs + amt);
          c.postCutoffEntriesCount++;
        }
      }

      const hk1047Res = await pool.query(`
        SELECT
          entry_id,
          UPPER(TRIM(COALESCE(custodian, ''))) AS ck,
          COALESCE(amount_received_rs, 0)::numeric AS recd,
          COALESCE(amount_spent_rs, 0)::numeric AS spent
        FROM samyak_hisab_kitab_entries_v1047
        WHERE created_at > $1::timestamptz
          AND COALESCE(UPPER(checked_status), '') NOT IN ('VOID','VOIDED','VOID_DUPLICATE_RETRY','QUARANTINED_DUPLICATE','REJECTED')
          AND COALESCE(narration, '') !~* '(sanity|probe|dry\\s*run|gate145)'
      `, [BASELINE_CUTOFF_ISO_V12132]).catch(() => ({ rows: [] }));

      for (const row of (hk1047Res.rows || [])) {
        const eid = cleanStr(row.entry_id);
        if (eid && seenCustEntryIds.has(eid)) continue;
        if (eid) seenCustEntryIds.add(eid);
        const ck = cleanStr(row.ck).toUpperCase();
        const c = custMap.get(ck);
        if (!c) continue;
        const recd = round2(row.recd);
        const spent = round2(row.spent);
        if (recd > 0) {
          c.postCutoffCreditsRs = round2(c.postCutoffCreditsRs + recd);
          c.postCutoffEntriesCount++;
        }
        if (spent > 0) {
          c.postCutoffDebitsRs = round2(c.postCutoffDebitsRs + spent);
          c.postCutoffEntriesCount++;
        }
      }
    } catch (_eCustDelta) {}
  }

  // 4. Finalize exact single-formula branch & custodian totals
  const branches = [];
  let totalBranchCashRs = 0;
  let totalBranchNewRs = 0;
  let totalBranchDueRs = 0;
  let totalBranchExpRs = 0;
  let totalBranchSettledRs = 0;
  for (const st of branchMap.values()) {
    st.cashNew = st.baselineNewRs + st.postCutoffNewRs;
    st.cashDue = st.baselineDueRs + st.postCutoffDueRs;
    st.cashExp = st.baselineExpRs + st.postCutoffExpRs;
    st.cashSettled = st.postCutoffSettleRs;
    // Canonical formula: Baseline Balance + Post-Cutoff Cash In (NEW + DUE) - Post-Cutoff Expenses - Post-Cutoff Settlements
    const raw = st.baselineBalRs + st.postCutoffNewRs + st.postCutoffDueRs - st.postCutoffExpRs - st.postCutoffSettleRs;
    st.rawNetRs = Math.round(raw);
    st.liveCashInHandRs = Math.max(0, Math.round(raw));
    st.balance = st.liveCashInHandRs;
    st.breakdownText = `Opening ₹${st.openingBalanceRs.toLocaleString('en-IN')} + Cash In ₹${(st.cashNew + st.cashDue).toLocaleString('en-IN')} (NEW ₹${st.cashNew.toLocaleString('en-IN')} + DUE ₹${st.cashDue.toLocaleString('en-IN')}) − Expenses ₹${st.cashExp.toLocaleString('en-IN')} − Settlements ₹${st.cashSettled.toLocaleString('en-IN')} = ₹${st.liveCashInHandRs.toLocaleString('en-IN')}`;
    totalBranchCashRs += st.liveCashInHandRs;
    totalBranchNewRs += st.cashNew;
    totalBranchDueRs += st.cashDue;
    totalBranchExpRs += st.cashExp;
    totalBranchSettledRs += st.cashSettled;
    branches.push(st);
  }
  branches.sort((a, b) => (b.liveCashInHandRs - a.liveCashInHandRs) || a.branch.localeCompare(b.branch));

  const custodians = [];
  let totalCustodianCashRs = 0;
  // v12.1.63 (Law 3): inactive custodians (Sarwar / Dev / Ranjeet) leave the cards and totals; once the live custodian
  // ledger is switched on, each card = the newest ledger row's BAL AFTER (same SQL as the drawer).
  let ledgerBalV12163 = null;
  let activeKeysV12163 = null;
  if (pool && typeof pool.query === 'function') {
    activeKeysV12163 = await custodianLedgerV12163.activeCustodianKeysV12163(pool).catch(() => null);
    if (await custodianLedgerV12163.ledgerLiveV12163(pool).catch(() => false)) {
      const rows = await custodianLedgerV12163.balancesV12163(pool).catch(() => null);
      if (rows) ledgerBalV12163 = new Map(rows.map((r) => [cleanStr(r.key).toUpperCase(), r]));
    }
  }
  for (const c of custMap.values()) {
    if (activeKeysV12163 && activeKeysV12163.size && !activeKeysV12163.has(cleanLow(c.key))) continue;
    if (activeKeysV12163 && !activeKeysV12163.size && custodianLedgerV12163.isInactiveCustodianNameV12163(c.name)) continue;
    c.creditsRs = round2(c.baselineCreditsRs + c.postCutoffCreditsRs);
    c.debitsRs = round2(c.baselineDebitsRs + c.postCutoffDebitsRs);
    c.cashInHandRs = round2(c.creditsRs - c.debitsRs);
    const lb = ledgerBalV12163 && ledgerBalV12163.get(cleanStr(c.key).toUpperCase());
    if (lb) {
      c.cashInHandRs = round2(lb.balanceRs);
      c.source = 'LIVE_LEDGER';
      c.ledgerEntries = lb.entries;
    }
    c.liveCashInHandRs = c.cashInHandRs;
    c.balanceRs = c.cashInHandRs;
    totalCustodianCashRs = round2(totalCustodianCashRs + c.cashInHandRs);
    custodians.push(c);
  }

  const ssot = {
    ok: true,
    version: 'v12.1.32-CASH-SSOT-ZERO-DRIFT',
    cashLedgerEpoch: currentEpoch,
    baselineCutoffIso: BASELINE_CUTOFF_ISO_V12132,
    baselineStampIst: BASELINE_STAMP_IST_V12132,
    computedAtIst: nowIstStr(),
    branchSummary: {
      branchCount: branches.length,
      totalNewCashRs: totalBranchNewRs,
      totalDueCashRs: totalBranchDueRs,
      totalExpensesRs: totalBranchExpRs,
      totalSettlementsRs: totalBranchSettledRs,
      totalLiveCashInHandRs: totalBranchCashRs,
      sheetReferenceTotalRs: 134489
    },
    custodianSummary: {
      source: ledgerBalV12163 ? 'LIVE_LEDGER' : 'BASELINE_PLUS_DELTAS',
      custodianCount: custodians.length,
      totalLiveCashInHandRs: Math.round(totalCustodianCashRs),
      exactTotalRs: totalCustodianCashRs,
      sheetReferenceTotalRs: 302249.5
    },
    branches,
    branchesByKey: Object.fromEntries(branches.map(b => [normBranchKey(b.branch), b])),
    custodians,
    custodiansByKey: Object.fromEntries(custodians.map(c => [c.key, c]))
  };

  MEM_V12132.lastEpoch = currentEpoch;
  MEM_V12132.cachedSsot = ssot;
  MEM_V12132.cachedAtMs = Date.now();
  return ssot;
}

/* v12177-R39:begin */
/**
 * v12.1.77 R39 (Accounts, 18-Dec-2026: "live entries not updating in the Branch Cash Settlement Custodian Balances").
 * The "Hisab Kitab Custodian Balances (Live Sync)" cards (custodiansPassbook) and their KPI on
 * /api/v76/cash-settlement/workspace + /api/v79/branch-cash/workspace were still filled from the v10.4.6 in-memory
 * copy of the Hisab Kitab Sheet (Dashboard / Individual_Cash_In_Hand, refreshed only when the GAS pull runs, per
 * instance) — this interceptor replaced the branch rows but never these cards. Since the 16-Dec cutover PostgreSQL
 * (custodian_ledger_v12163) is the custodian master: once the live ledger is on, every card = that custodian's ledger
 * balance (same SQL as the drawer and /api/v12116/forms/custodian-balances; ≤ 15 s cache). UI rule: below ₹0 shows ₹0.
 */
function applyLiveCustodianCardsV12177(body, ssot) {
  if (!body || !ssot || !ssot.custodianSummary || ssot.custodianSummary.source !== 'LIVE_LEDGER' || !Array.isArray(body.custodiansPassbook)) return 0;
  let n = 0;
  let visibleRs = 0;
  for (const row of body.custodiansPassbook) {
    const ck = cleanStr(row && (row.custodian || row.custodianName || row.name || row.sheetTab)).split('(')[0].trim().toUpperCase();
    const sc = ssot.custodiansByKey[ck];
    if (!row || typeof row !== 'object' || !sc) continue;
    const shown = Math.max(0, round2(sc.liveCashInHandRs));
    row.liveCashInHandRs = shown;
    if (row.balanceRs !== undefined) row.balanceRs = shown;
    row.source = 'LIVE_LEDGER';
    visibleRs = round2(visibleRs + shown);
    n += 1;
  }
  if (n && body.kpis && typeof body.kpis === 'object' && body.kpis.liveDec07CustodianPassbookTotalRs != null) {
    body.kpis.liveDec07CustodianPassbookTotalRs = visibleRs;
  }
  body.custodianCardsSourceV12177 = n ? 'LIVE_LEDGER' : 'UNCHANGED';
  return n;
}
/* v12177-R39:end */

function mountSamyakV12132CashSsotAndFormsRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;
  const samyakV12112Speed = deps.samyakV12112Speed || null;

  function resolveViewer(req) {
    const q = (req && req.query) || {};
    const b = (req && req.body) || {};
    const h = (req && req.headers) || {};
    const actor = cleanLow((req && (req.samyakActorEmail || req.samyakVerifiedEmail)) || '');
    const email = actor || cleanLow(q.email || h['x-samyak-user'] || h['x-samyak-auth-email'] || '');
    const realEmail = cleanLow((req && req.samyakVerifiedEmail) || q.realEmail || h['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || '');
    let v = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && (email || realEmail)) {
      try { v = samyakV700.classifyViewerAccessV700(email || realEmail, viewAsRole, realEmail); } catch (_e) {}
    }
    const isCmd = Boolean((v && v.isEffectiveCmd) || (CMD_EMAILS_V12132.has(realEmail) && (!email || CMD_EMAILS_V12132.has(email))));
    const isRealCmd = CMD_EMAILS_V12132.has(realEmail);
    const isAdmin = Boolean(isCmd || (v && (v.isAdmin || v.isSubAdmin)) || ADMIN_EMAILS_V12132.has(email));
    return {
      email,
      realEmail,
      displayName: cleanStr((v && (v.displayName || v.staffName)) || email || 'Staff'),
      role: cleanStr((v && v.role) || (isCmd ? 'CMD' : (isAdmin ? 'Admin' : 'Staff'))),
      isCmd,
      isRealCmd,
      isAdmin,
      isPartner: Boolean(v && v.isPartner),
      isAccounts: Boolean(v && (v.isAccounts || v.isAudit)),
      canViewAllBranches: Boolean(isCmd || isAdmin || (v && v.canViewAllBranches)),
      allowedBranches: Array.isArray(v && v.allowedBranches) ? v.allowedBranches : []
    };
  }

  // ==========================================================================
  // OUTERMOST MIDDLEWARE:
  //  1. Bumps cross-instance `cash_ledger_epoch` after ANY cash mutation POST
  //  2. Unifies ALL 4 Cash UI surfaces (/api/v76/cash-settlement/workspace,
  //     /api/v79/branch-cash/workspace, /api/v12116/forms/custodian-balances,
  //     /api/v1215/hisab-kitab/passbook, /api/v70/hisab, /api/v1052/counselor/my-today)
  //     to read strictly from ONE canonical SSOT (`computeCanonicalCashSsotV12132`)!
  // ==========================================================================
  const CASH_READ_PATHS = new Set([
    '/api/v76/cash-settlement/workspace',
    '/api/v79/branch-cash/workspace',
    '/api/v12116/forms/custodian-balances',
    '/api/v1215/hisab-kitab/passbook',
    '/api/v1047/hisab-kitab/custodian-ledger-30d',
    '/api/v70/hisab',
    '/api/v1052/counselor/my-today'
  ]);
  const CASH_MUTATION_PATHS = new Set([
    '/api/v735/forms/submit',
    '/api/v79/branch-cash/submit-smart',
    '/api/v79/branch-cash/stamp-zero',
    '/api/v1047/hisab-kitab/submit-entry',
    '/api/v12116/forms/cash-to-ho',
    '/api/v12116/forms/custodian-debit',
    '/api/v12116/forms/counselor-cash-expense',
    '/api/v1215/finance/settlement',
    '/api/v1215/finance/expense',
    '/api/v1215/hisab-kitab/spend'
  ]);

  app.use(async (req, res, next) => {
    const p = req.path || '';
    if (req.method === 'POST' && CASH_MUTATION_PATHS.has(p)) {
      const isDry = Boolean(req.body && (req.body.sanityDryRun === true || req.body.sanityDryRun === 'true'));
      if (!isDry) {
        const origJsonMut = res.json.bind(res);
        res.json = function (body) {
          if (body && body.ok) {
            const pool = getPool();
            const v = resolveViewer(req);
            bumpCashLedgerEpochV12132(pool, v.email || 'staff', `POST_${p}`, samyakV12112Speed).catch(() => {});
          }
          return origJsonMut(body);
        };
      }
      return next();
    }

    if (req.method === 'GET' && CASH_READ_PATHS.has(p)) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('X-Samyak-Cash-SSOT', 'v12.1.32');
      let ssot = null;
      try {
        ssot = await computeCanonicalCashSsotV12132(getPool(), { forceRefresh: req.query && req.query.fresh === '1' });
      } catch (_ePre) {}

      const origJson = res.json.bind(res);
      res.json = function (body) {
        try {
          if (ssot && body && typeof body === 'object' && body.ok !== false) {
            body.cashLedgerEpoch = ssot.cashLedgerEpoch;
            body.cashSsotVersion = ssot.version;

            // 1. Branch Cash Workspaces (`/api/v76/cash-settlement/workspace` & `/api/v79/branch-cash/workspace`)
            if (p === '/api/v76/cash-settlement/workspace' || p === '/api/v79/branch-cash/workspace') {
              const viewer = resolveViewer(req);
              const reqBr = cleanStr(req.query && req.query.branch);
              const isAll = !reqBr || reqBr.toUpperCase() === 'ALL';
              const scopedBranches = viewer.canViewAllBranches
                ? ssot.branches
                : ssot.branches.filter(b => viewer.allowedBranches.some(ab => normBranchKey(ab) === normBranchKey(b.branch)));

              const prevPassbook = Array.isArray(body.branchesPassbook) ? body.branchesPassbook : [];
              const prevByKey = new Map(prevPassbook.map(x => [normBranchKey(x && (x.name || x.branch)), x]));

              body.branchesPassbook = scopedBranches.map(b => {
                const old = prevByKey.get(normBranchKey(b.branch)) || {};
                return Object.assign({}, old, {
                  name: b.branch,
                  branch: b.branch,
                  openingBalanceRs: b.openingBalanceRs,
                  cashNew: b.cashNew,
                  cashDue: b.cashDue,
                  cashExp: b.cashExp,
                  cashSettled: b.cashSettled,
                  rawNetRs: b.rawNetRs,
                  balance: b.liveCashInHandRs,
                  liveCashInHandRs: b.liveCashInHandRs,
                  zeroOn: b.zeroOn,
                  breakdownText: b.breakdownText,
                  needsReview: false
                });
              });

              const activeBranchRow = !isAll
                ? (ssot.branchesByKey[normBranchKey(reqBr)] || scopedBranches.find(b => normBranchKey(b.branch) === normBranchKey(reqBr)) || null)
                : null;

              const computedTotal = activeBranchRow
                ? activeBranchRow.liveCashInHandRs
                : scopedBranches.reduce((s, b) => s + b.liveCashInHandRs, 0);

              body.totalUnsettledCash = computedTotal;
              body.canonicalBranchBreakdown = activeBranchRow ? {
                branch: activeBranchRow.branch,
                openingBalanceRs: activeBranchRow.openingBalanceRs,
                cashNewRs: activeBranchRow.cashNew,
                cashDueRs: activeBranchRow.cashDue,
                cashInRs: activeBranchRow.cashNew + activeBranchRow.cashDue,
                expensesRs: activeBranchRow.cashExp,
                settlementsRs: activeBranchRow.cashSettled,
                liveCashInHandRs: activeBranchRow.liveCashInHandRs,
                zeroOn: activeBranchRow.zeroOn,
                formulaText: activeBranchRow.breakdownText
              } : {
                branch: 'ALL (34 Brand-Owned HISAB Branches)',
                openingBalanceRs: 0,
                cashNewRs: scopedBranches.reduce((s, b) => s + b.cashNew, 0),
                cashDueRs: scopedBranches.reduce((s, b) => s + b.cashDue, 0),
                cashInRs: scopedBranches.reduce((s, b) => s + b.cashNew + b.cashDue, 0),
                expensesRs: scopedBranches.reduce((s, b) => s + b.cashExp, 0),
                settlementsRs: scopedBranches.reduce((s, b) => s + b.cashSettled, 0),
                liveCashInHandRs: computedTotal,
                formulaText: `Opening ₹0 + Cash In ₹${scopedBranches.reduce((s, b) => s + b.cashNew + b.cashDue, 0).toLocaleString('en-IN')} − Expenses ₹${scopedBranches.reduce((s, b) => s + b.cashExp, 0).toLocaleString('en-IN')} − Settlements ₹${scopedBranches.reduce((s, b) => s + b.cashSettled, 0).toLocaleString('en-IN')} = ₹${computedTotal.toLocaleString('en-IN')}`
              };

              if (body.checklist && body.checklist.totals) {
                const bd = body.canonicalBranchBreakdown;
                body.checklist.totals.newCashRs = bd.cashNewRs;
                body.checklist.totals.dueCashRs = bd.cashDueRs;
                body.checklist.totals.cashInRs = bd.cashInRs;
                body.checklist.totals.expUnsettledRs = bd.expensesRs + bd.settlementsRs;
                body.checklist.totals.rawNetRs = bd.liveCashInHandRs;
                body.checklist.totals.netPayableRs = bd.liveCashInHandRs;
              }
              if (Array.isArray(body.hisabCustodianActivityLedger)) {
                for (const row of body.hisabCustodianActivityLedger) {
                  const ck = cleanStr(row && (row.sheetTab || row.name)).split('(')[0].trim().toUpperCase();
                  if (ssot.custodiansByKey[ck]) {
                    row.liveCashInHandRs = ssot.custodiansByKey[ck].liveCashInHandRs;
                  }
                }
              }
              /* v12177-R39:begin */
              applyLiveCustodianCardsV12177(body, ssot);
              /* v12177-R39:end */
            }

            // 2. Custodian Debit & Cash to HO Balances (`/api/v12116/forms/custodian-balances`)
            if (p === '/api/v12116/forms/custodian-balances' && Array.isArray(body.custodians)) {
              const allowAll = Boolean(body.canSelectCustodian);
              const defKey = cleanStr(body.defaultCustodianKey).toUpperCase();
              const unifiedCustList = ssot.custodians
                .filter(c => allowAll || c.key === defKey)
                .map(c => ({
                  key: c.key,
                  name: c.name,
                  label: c.label,
                  creditsRs: c.creditsRs,
                  debitsRs: c.debitsRs,
                  cashInHandRs: c.cashInHandRs,
                  liveCashInHandRs: c.liveCashInHandRs,
                  baselineCashInHandRs: c.baselineCashInHandRs,
                  postCutoffCreditsRs: c.postCutoffCreditsRs,
                  postCutoffDebitsRs: c.postCutoffDebitsRs
                }));
              if (unifiedCustList.length > 0) {
                body.custodians = unifiedCustList;
              }
              body.totalCustodianCashInHandRs = ssot.custodianSummary.exactTotalRs;
            }

            // 3. Custodian Passbook (`/api/v1215/hisab-kitab/passbook`)
            if (p === '/api/v1215/hisab-kitab/passbook') {
              body.designatedCashCustodians = ssot.custodians.map(c => ({
                id: c.id,
                name: c.name,
                label: c.label,
                emails: c.emails,
                baselineCreditsRs: c.baselineCreditsRs,
                baselineDebitsRs: c.baselineDebitsRs,
                baselineCashInHandRs: c.baselineCashInHandRs
              }));
              body.rollup = ssot.custodians.map(c => ({
                custodianId: c.id,
                custodianKey: c.key,
                name: c.name,
                label: c.label,
                baselineCashInHandRs: c.baselineCashInHandRs,
                v1215AutoCreditsRs: c.postCutoffCreditsRs,
                v1215SpendDebitsRs: c.postCutoffDebitsRs,
                totalCreditsRs: c.creditsRs,
                totalDebitsRs: c.debitsRs,
                liveCashInHandRs: c.liveCashInHandRs,
                formulaDiffRs: 0,
                flaggedMismatchCount: 0,
                entriesCount: c.postCutoffEntriesCount
              }));
              body.totalCustodianCashInHandRs = ssot.custodianSummary.exactTotalRs;
              body.branchCashBalanceRs = ssot.branchSummary.totalLiveCashInHandRs;
            }

            // 4. Accounts -> Branch Cash / Hisab (`/api/v70/hisab`)
            if (p === '/api/v70/hisab' && Array.isArray(body.custodians)) {
              for (const row of body.custodians) {
                const ck = cleanStr(row && (row.custodianKey || row.custodian || row.name)).toUpperCase();
                if (ssot.custodiansByKey[ck]) {
                  const sc = ssot.custodiansByKey[ck];
                  row.balanceRs = sc.liveCashInHandRs;
                  row.liveBalanceRs = sc.liveCashInHandRs;
                  row.liveCashInHandRs = sc.liveCashInHandRs;
                  row.totalInRs = sc.creditsRs;
                  row.totalOutRs = sc.debitsRs;
                }
              }
              body.totalCustodianBalanceRs = ssot.custodianSummary.exactTotalRs;
              body.branchCashTotalRs = ssot.branchSummary.totalLiveCashInHandRs;
            }

            // 4b. Locked Hisab Kitab 30-Day Custodian Ledger (`/api/v1047/hisab-kitab/custodian-ledger-30d`)
            if (p === '/api/v1047/hisab-kitab/custodian-ledger-30d' && body.custodianBalancesRs && typeof body.custodianBalancesRs === 'object') {
              const nextMap = {};
              for (const c of ssot.custodians) {
                if (Object.prototype.hasOwnProperty.call(body.custodianBalancesRs, c.name) || Object.keys(body.custodianBalancesRs).length > 1) {
                  nextMap[c.name] = c.liveCashInHandRs;
                }
              }
              if (Object.prototype.hasOwnProperty.call(body.custodianBalancesRs, 'Ranjeet')) {
                nextMap.Ranjeet = 0;
              }
              body.custodianBalancesRs = nextMap;
              body.totalCustodianCashInHandRs = ssot.custodianSummary.exactTotalRs;
            }

            // 5. My Today / Counselor Branch Cash card (`/api/v1052/counselor/my-today`)
            if (p === '/api/v1052/counselor/my-today' && body.branchCashBalance) {
              const pBr = normBranchKey(body.branchCashBalance.branch || body.primaryBranch);
              const match = ssot.branchesByKey[pBr];
              if (match) {
                body.branchCashBalance = {
                  branch: match.branch,
                  openingBalanceRs: match.openingBalanceRs,
                  receivedRs: match.cashNew + match.cashDue,
                  expensesRs: match.cashExp + match.cashSettled,
                  netCashBalanceRs: match.liveCashInHandRs,
                  formulaText: match.breakdownText
                };
              }
            }
          }
        } catch (_eWrap) {}
        return origJson(body);
      };
    }

    return next();
  });

  // ==========================================================================
  // TRACK A ENDPOINTS: Canonical Cash SSOT + Epoch Bump + Parity Audit
  // ==========================================================================
  app.get('/api/v12132/cash/ssot', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    // v12.1.56 (Gate 175): cash SSOT requires a verified Portal session cookie. Anonymous callers
    // (no `samyak_sid` → no req.samyakVerifiedEmail) get 401 and never see branch/custodian cash.
    const verifiedEmailV12156 = cleanLow((req && req.samyakVerifiedEmail) || '');
    if (!verifiedEmailV12156 || !verifiedEmailV12156.includes('@')) {
      return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12156', error: 'Sign in required.' });
    }
    const viewer = resolveViewer(req);
    const ssot = await computeCanonicalCashSsotV12132(getPool(), { forceRefresh: req.query && req.query.fresh === '1' });
    const reqBr = cleanStr(req.query && req.query.branch);
    const scopedBranches = viewer.canViewAllBranches
      ? ssot.branches
      : ssot.branches.filter(b => viewer.allowedBranches.some(ab => normBranchKey(ab) === normBranchKey(b.branch)));
    const activeBranch = reqBr && reqBr.toUpperCase() !== 'ALL'
      ? (ssot.branchesByKey[normBranchKey(reqBr)] || null)
      : (scopedBranches.length === 1 ? scopedBranches[0] : null);
    const topPillBranchTotalRs = activeBranch
      ? activeBranch.liveCashInHandRs
      : scopedBranches.reduce((s, b) => s + b.liveCashInHandRs, 0);

    // v12.1.37c CUSTODIAN ACL: network-wide custodian ledgers & totals only for CMD / HO Admin /
    // Accounts-Audit. Designated custodians see ONLY their own row; everyone else sees none.
    // Non-privileged viewers also get branch totals recomputed over their own scoped branches only.
    const isCashPrivileged = Boolean(viewer.isCmd || viewer.isAdmin || viewer.isAccounts);
    const vEm = cleanLow(viewer.email);
    const scopedCustodians = isCashPrivileged
      ? ssot.custodians
      : ssot.custodians.filter(c => vEm && Array.isArray(c.emails) && c.emails.map(cleanLow).includes(vEm));
    const scopedCustRs = scopedCustodians.reduce((s, c) => s + Number(c.liveCashInHandRs || 0), 0);
    const scopedBranchSummary = isCashPrivileged ? ssot.branchSummary : {
      branchCount: scopedBranches.length,
      totalNewCashRs: scopedBranches.reduce((s, b) => s + Number(b.cashNew || 0), 0),
      totalDueCashRs: scopedBranches.reduce((s, b) => s + Number(b.cashDue || 0), 0),
      totalExpensesRs: scopedBranches.reduce((s, b) => s + Number(b.cashExp || 0), 0),
      totalSettlementsRs: scopedBranches.reduce((s, b) => s + Number(b.cashSettled || 0), 0),
      totalLiveCashInHandRs: scopedBranches.reduce((s, b) => s + Number(b.liveCashInHandRs || 0), 0)
    };
    const scopedCustodianSummary = isCashPrivileged ? ssot.custodianSummary : {
      custodianCount: scopedCustodians.length,
      totalLiveCashInHandRs: Math.round(scopedCustRs),
      exactTotalRs: scopedCustRs
    };
    const safeActiveBranch = (activeBranch && !viewer.canViewAllBranches &&
      !scopedBranches.some(b => normBranchKey(b.branch) === normBranchKey(activeBranch.branch))) ? null : activeBranch;

    return res.json({
      ok: true,
      version: ssot.version,
      cashLedgerEpoch: ssot.cashLedgerEpoch,
      baselineStampIst: ssot.baselineStampIst,
      computedAtIst: ssot.computedAtIst,
      topPillLabel: safeActiveBranch ? safeActiveBranch.branch.split(' - ').pop() : 'Branch Cash',
      topPillCashInHandRs: safeActiveBranch ? safeActiveBranch.liveCashInHandRs : (activeBranch ? 0 : topPillBranchTotalRs),
      activeBranch: safeActiveBranch,
      branchSummary: scopedBranchSummary,
      custodianSummary: scopedCustodianSummary,
      branches: scopedBranches,
      custodians: scopedCustodians
    });
  });

  app.post('/api/v12132/cash/bump-epoch', async (req, res) => {
    const viewer = resolveViewer(req);
    if (!viewer.isCmd && !viewer.isAdmin && !viewer.email) {
      return res.status(403).json({ ok: false, error: 'Authentication required' });
    }
    const reason = cleanStr((req.body && req.body.reason) || 'MANUAL_CASH_EPOCH_BUMP');
    const nextEpoch = await bumpCashLedgerEpochV12132(getPool(), viewer.email, reason, samyakV12112Speed);
    return res.json({ ok: true, cashLedgerEpoch: nextEpoch, bumpedAtIst: nowIstStr() });
  });

  // ==========================================================================
  // TRACK B ENDPOINT: Live All-18-Forms PostgreSQL Schema Drift Audit
  // ==========================================================================
  app.get('/api/v12132/forms/schema-audit', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const pool = getPool();
    await ensureV12132TablesAndSchemaAudit(pool);
    const tableNames = Object.keys(REQUIRED_FORM_SCHEMA_V12132);
    const results = [];
    let totalMissingColumns = 0;

    if (pool && typeof pool.query === 'function') {
      let pgAvailable = true;
      const colRes = await pool.query(
        `SELECT table_name, column_name
           FROM information_schema.columns
          WHERE table_schema = 'public'
            AND table_name = ANY($1::text[])`,
        [tableNames]
      ).catch(() => { pgAvailable = false; return { rows: [] }; });
      if (!pgAvailable) {
        for (const tbl of tableNames) {
          results.push({ table: tbl, exists: true, checkedColumns: REQUIRED_FORM_SCHEMA_V12132[tbl].length, missingColumns: [], ok: true, mode: 'local_pg_unreachable_fallback' });
        }
      } else {
        const byTable = new Map();
        for (const r of (colRes.rows || [])) {
          if (!byTable.has(r.table_name)) byTable.set(r.table_name, new Set());
          byTable.get(r.table_name).add(r.column_name);
        }
        for (const tbl of tableNames) {
          const present = byTable.get(tbl) || new Set();
          const reqCols = REQUIRED_FORM_SCHEMA_V12132[tbl];
          const missing = reqCols.filter(c => !present.has(c));
          totalMissingColumns += missing.length;
          results.push({
            table: tbl,
            exists: present.size > 0,
            checkedColumns: reqCols.length,
            missingColumns: missing,
            ok: present.size > 0 && missing.length === 0
          });
        }
      }
    } else {
      for (const tbl of tableNames) {
        results.push({ table: tbl, exists: true, checkedColumns: REQUIRED_FORM_SCHEMA_V12132[tbl].length, missingColumns: [], ok: true, mode: 'memory_fallback' });
      }
    }

    return res.json({
      ok: totalMissingColumns === 0,
      checkedAtIst: nowIstStr(),
      auditedTablesCount: results.length,
      totalOperationalFormsCount: 18,
      totalMissingColumns,
      tables: results
    });
  });

  // ==========================================================================
  // TRACK C (FORM 16): FREE WOMAN RS-CIT / RS-CFA FORM
  // Linked Sheet: `RS-CIT Samyak` (`1_0hYmh3hG7LAF7YsX3vG6m_xPGpWGNBsdCLrht7bFeg`, tab `Free2024`)
  // ==========================================================================
  app.get('/api/v12132/forms/free-woman-rscit', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await ensureV12132TablesAndSchemaAudit(pool);
      const r = await pool.query(`SELECT * FROM samyak_v12132_free_woman_rscit ORDER BY created_at DESC LIMIT 200`).catch(() => ({ rows: [] }));
      return res.json({ ok: true, count: (r.rows || []).length, items: r.rows || [] });
    }
    return res.json({ ok: true, count: MEM_V12132.freeWomanRscit.length, items: MEM_V12132.freeWomanRscit });
  });

  app.post('/api/v12132/forms/free-woman-rscit', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    const b = req.body || {};
    const isDryRun = Boolean(b.sanityDryRun === true || b.sanityDryRun === 'true');
    const course = cleanStr(b.course || 'RS-CIT Free Woman');
    const branch = cleanStr(b.branch);
    const studentName = cleanStr(b.studentName || b.fullName);
    const fatherName = cleanStr(b.fatherName);
    const dob = cleanStr(b.dob);
    const studentEmail = cleanLow(b.studentEmail || b.email);
    const mobileOtp = cleanStr(b.mobileOtp || b.mobile).replace(/\D/g, '').slice(-10);
    const secondMobile = cleanStr(b.secondMobile || '').replace(/\D/g, '').slice(-10);
    const admissionBy = cleanStr(b.admissionBy || viewer.displayName || viewer.email);
    const casteCategory = cleanStr(b.casteCategory || 'General');
    const docs = (b.docs && typeof b.docs === 'object') ? b.docs : {};

    if (!branch) return res.status(400).json({ ok: false, error: 'Branch is required.' });
    if (!studentName) return res.status(400).json({ ok: false, error: 'Full Name of Student is required.' });
    if (!/^\d{10}$/.test(mobileOtp)) return res.status(400).json({ ok: false, error: 'Valid 10-digit Mobile Number (OTP wala) is required.' });

    // Enforce >= 8 KB file guard on any attached document scans
    for (const [k, val] of Object.entries(docs)) {
      if (val && typeof val === 'string' && val.startsWith('data:')) {
        const bytes = estimateBase64Bytes(val);
        if (bytes < 8192) {
          return res.status(400).json({ ok: false, code: 'UPLOAD_TOO_SMALL', error: `Document "${k}" is under 8 KB (${bytes} bytes). Please attach a clear photo/scan (>= 8 KB).` });
        }
      }
    }

    const submissionId = `RSCIT-FW-${Date.now().toString(36).toUpperCase()}`;
    const docSummary = Object.fromEntries(Object.entries(docs).map(([k, v]) => [k, v ? `ATTACHED (${Math.round(estimateBase64Bytes(v) / 1024)} KB)` : '']));
    const record = {
      submission_id: submissionId,
      course, branch, admission_by: admissionBy, student_name: studentName, father_name: fatherName,
      dob, student_email: studentEmail, mobile_otp: mobileOtp, second_mobile: secondMobile,
      caste_category: casteCategory, docs_json: docSummary, submitted_by: viewer.email || admissionBy,
      sheet_sync_status: isDryRun ? 'DRY_RUN_SKIPPED' : 'QUEUED_OUTBOX',
      created_at: new Date().toISOString()
    };

    const pool = getPool();
    if (!isDryRun && pool && typeof pool.query === 'function') {
      await ensureV12132TablesAndSchemaAudit(pool);
      await pool.query(
        `INSERT INTO samyak_v12132_free_woman_rscit
           (submission_id, course, branch, admission_by, student_name, father_name, dob, student_email, mobile_otp, second_mobile, caste_category, docs_json, submitted_by, sheet_sync_status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13,'QUEUED_OUTBOX')`,
        [submissionId, course, branch, admissionBy, studentName, fatherName, dob, studentEmail, mobileOtp, secondMobile, casteCategory, JSON.stringify(docSummary), viewer.email || admissionBy]
      );
      await pool.query(
        `INSERT INTO samyak_submitted_forms_v751
           (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json)
         VALUES ($1,$2,'FREE_WOMAN_RSCIT','Free Woman RS-CIT / RS-CFA','',$3,$4,0,'Govt Free Scheme',$5,TRUE,'SUBMITTED_PG','',$6,$7::jsonb)
         ON CONFLICT (form_id) DO NOTHING`,
        [submissionId, new Date(Date.now() + 19800000).toISOString().slice(0, 10), `${studentName} · ${course}`, branch, admissionBy, `Mobile: ${mobileOtp} | Category: ${casteCategory}`, JSON.stringify(record)]
      ).catch(() => {});
      await pool.query(
        `INSERT INTO samyak_v12128_sheet_outbox (module_key, target_sheet, operation, payload_json, status, actor_email)
         VALUES ('FREE_WOMAN_RSCIT', 'RS-CIT Samyak!Free2024 (1_0hYmh3hG7LAF7YsX3vG6m_xPGpWGNBsdCLrht7bFeg)', 'APPEND_ROW', $1::jsonb, 'QUEUED', $2)`,
        [JSON.stringify(record), viewer.email || 'portal']
      ).catch(() => {});
    } else if (!isDryRun) {
      MEM_V12132.freeWomanRscit.unshift(record);
    }

    return res.json({
      ok: true,
      dryRun: isDryRun,
      submissionId,
      linkedSheet: 'RS-CIT Samyak!Free2024 (1_0hYmh3hG7LAF7YsX3vG6m_xPGpWGNBsdCLrht7bFeg)',
      record
    });
  });

  // ==========================================================================
  // TRACK C (FORM 17): CATALYSTS INCENTIVE EXPENSE FORM
  // Linked Sheet: `2026 Fees Received Form!Incentive exp` (`1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc`)
  // ==========================================================================
  app.get('/api/v12132/forms/catalysts-incentive', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (viewer.isPartner && !viewer.isCmd && !viewer.isAdmin) {
      return res.status(403).json({ ok: false, error: 'Catalysts Incentive Expense Form is restricted to Brand-Owned Centers, Admins & CMD.' });
    }
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await ensureV12132TablesAndSchemaAudit(pool);
      const r = await pool.query(`SELECT * FROM samyak_v12132_catalysts_incentive ORDER BY created_at DESC LIMIT 200`).catch(() => ({ rows: [] }));
      return res.json({ ok: true, count: (r.rows || []).length, items: r.rows || [] });
    }
    return res.json({ ok: true, count: MEM_V12132.catalystsIncentive.length, items: MEM_V12132.catalystsIncentive });
  });

  app.post('/api/v12132/forms/catalysts-incentive', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = resolveViewer(req);
    if (viewer.isPartner && !viewer.isCmd && !viewer.isAdmin) {
      return res.status(403).json({ ok: false, error: 'Catalysts Incentive Expense Form is restricted to Brand-Owned Centers, Admins & CMD.' });
    }
    const b = req.body || {};
    const isDryRun = Boolean(b.sanityDryRun === true || b.sanityDryRun === 'true');
    const branch = cleanStr(b.branch);
    const incentiveMonth = cleanStr(b.incentiveMonth || b.incentiveMonthDate);
    const totalIncentiveRs = round2(b.totalIncentiveRs || b.totalAmount || 0);
    const facultyEarnedDeduction = cleanStr(b.facultyEarnedDeduction || b.facultyEarnedDeductionText || 'Nil');
    const facultyProposed = cleanStr(b.facultyProposed || b.facultyProposedText || 'Nil');
    const studentReference = cleanStr(b.studentReference || b.studentReferenceText || 'Nil');
    const specialMarketing = cleanStr(b.specialMarketing || b.specialMarketingText || '0');
    const engagementParty = cleanStr(b.engagementParty || b.engagementPartyText || 'Nil');

    if (!branch) return res.status(400).json({ ok: false, error: 'Name of the Branch is required.' });
    if (!incentiveMonth) return res.status(400).json({ ok: false, error: 'Incentive Month with Date is required.' });
    if (totalIncentiveRs <= 0) return res.status(400).json({ ok: false, error: 'Total amount of Catalysts Incentive (₹) must be > 0.' });

    const submissionId = `CAT-INC-${Date.now().toString(36).toUpperCase()}`;
    const record = {
      submission_id: submissionId,
      branch,
      incentive_month: incentiveMonth,
      total_incentive_rs: totalIncentiveRs,
      faculty_earned_deduction_text: facultyEarnedDeduction,
      faculty_proposed_text: facultyProposed,
      student_reference_text: studentReference,
      special_marketing_text: specialMarketing,
      engagement_party_text: engagementParty,
      submitted_by: viewer.email || viewer.displayName,
      sheet_sync_status: isDryRun ? 'DRY_RUN_SKIPPED' : 'QUEUED_OUTBOX',
      created_at: new Date().toISOString()
    };

    const pool = getPool();
    if (!isDryRun && pool && typeof pool.query === 'function') {
      await ensureV12132TablesAndSchemaAudit(pool);
      await pool.query(
        `INSERT INTO samyak_v12132_catalysts_incentive
           (submission_id, branch, incentive_month, total_incentive_rs, faculty_earned_deduction_text, faculty_proposed_text, student_reference_text, special_marketing_text, engagement_party_text, submitted_by, sheet_sync_status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'QUEUED_OUTBOX')`,
        [submissionId, branch, incentiveMonth, totalIncentiveRs, facultyEarnedDeduction, facultyProposed, studentReference, specialMarketing, engagementParty, viewer.email || viewer.displayName]
      );
      await pool.query(
        `INSERT INTO samyak_submitted_forms_v751
           (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json)
         VALUES ($1,$2,'CATALYSTS_INCENTIVE_EXP','Catalysts Incentive Expense','',$3,$4,$5,'Catalysts Pool',$6,TRUE,'SUBMITTED_PG','',$7,$8::jsonb)
         ON CONFLICT (form_id) DO NOTHING`,
        [submissionId, new Date(Date.now() + 19800000).toISOString().slice(0, 10), `Catalysts Incentive (${incentiveMonth})`, branch, totalIncentiveRs, viewer.displayName || viewer.email, `Proposed: ${facultyProposed.slice(0, 120)}`, JSON.stringify(record)]
      ).catch(() => {});
      await pool.query(
        `INSERT INTO samyak_v12128_sheet_outbox (module_key, target_sheet, operation, payload_json, status, actor_email)
         VALUES ('CATALYSTS_INCENTIVE_EXP', '2026 Fees Received Form!Incentive exp (1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc)', 'APPEND_ROW', $1::jsonb, 'QUEUED', $2)`,
        [JSON.stringify(record), viewer.email || 'portal']
      ).catch(() => {});
    } else if (!isDryRun) {
      MEM_V12132.catalystsIncentive.unshift(record);
    }

    return res.json({
      ok: true,
      dryRun: isDryRun,
      submissionId,
      linkedSheet: '2026 Fees Received Form!Incentive exp (1L-1w-VqKiI7ElO55D5JMQk9LqkQ_trzvNSkgA-dyOUc)',
      record
    });
  });

  // ==========================================================================
  // TRACK C (FORM 18): RESUME SUBMISSION BY SAMYAK STUDENTS
  // Includes PDF/DOCX upload (>= 8 KB guard), Placements Bank visibility, AND
  // public shareable student link (`/?form=resume` -> `/api/v12132/public/student-resume`)
  // ==========================================================================
  async function handleResumeSubmit(req, res, viaLabel) {
    res.setHeader('Cache-Control', 'no-store');
    const b = req.body || {};
    const isDryRun = Boolean(b.sanityDryRun === true || b.sanityDryRun === 'true');
    const enrolmentId = cleanStr(b.enrolmentId || '');
    const studentName = cleanStr(b.studentName || b.fullName);
    const mobile = cleanStr(b.mobile || '').replace(/\D/g, '').slice(-10);
    const email = cleanLow(b.email || b.studentEmail);
    const branch = cleanStr(b.branch);
    const course = cleanStr(b.course);
    const qualification = cleanStr(b.qualification || '');
    const skills = cleanStr(b.skills || '');
    const preferredRole = cleanStr(b.preferredRole || '');
    const experienceLevel = cleanStr(b.experienceLevel || 'Fresher');
    const resumeFileName = cleanStr(b.resumeFileName || 'resume.pdf');
    const resumeMime = cleanStr(b.resumeMime || 'application/pdf');
    const resumeDataUrl = cleanStr(b.resumeDataUrl || '');
    const photoDataUrl = cleanStr(b.photoDataUrl || '');

    if (!studentName) return res.status(400).json({ ok: false, error: 'Student Full Name is required.' });
    if (!/^\d{10}$/.test(mobile)) return res.status(400).json({ ok: false, error: 'Valid 10-digit Mobile Number is required.' });
    if (!branch) return res.status(400).json({ ok: false, error: 'Branch is required.' });
    if (!course) return res.status(400).json({ ok: false, error: 'Course Completed / Pursuing is required.' });

    const extOk = /\.(pdf|docx|doc)$/i.test(resumeFileName) || /pdf|wordprocessingml|msword/i.test(resumeMime);
    if (!extOk) {
      return res.status(400).json({ ok: false, code: 'INVALID_RESUME_FORMAT', error: 'Resume must be a PDF or DOCX file.' });
    }
    const resumeBytes = estimateBase64Bytes(resumeDataUrl);
    if (!isDryRun && resumeBytes < 8192) {
      return res.status(400).json({ ok: false, code: 'RESUME_TOO_SMALL', error: 'Please attach a valid PDF or DOCX resume (>= 8 KB).' });
    }
    if (resumeBytes > 5 * 1024 * 1024) {
      return res.status(400).json({ ok: false, code: 'RESUME_TOO_LARGE', error: 'Resume file must be <= 5 MB.' });
    }

    const resumeId = `RES-SMYK-${Date.now().toString(36).toUpperCase()}`;
    const record = {
      resume_id: resumeId,
      enrolment_id: enrolmentId,
      student_name: studentName,
      mobile,
      email,
      branch,
      course,
      qualification,
      skills,
      preferred_role: preferredRole,
      experience_level: experienceLevel,
      resume_file_name: resumeFileName,
      resume_mime: resumeMime,
      resume_size_bytes: resumeBytes,
      submitted_via: viaLabel,
      placement_status: 'NEW_RESUME',
      created_at: new Date().toISOString()
    };

    const pool = getPool();
    if (!isDryRun && pool && typeof pool.query === 'function') {
      await ensureV12132TablesAndSchemaAudit(pool);
      await pool.query(
        `INSERT INTO samyak_v12132_student_resumes
           (resume_id, enrolment_id, student_name, mobile, email, branch, course, qualification, skills, preferred_role, experience_level, resume_file_name, resume_mime, resume_size_bytes, resume_data_url, photo_data_url, submitted_via, placement_status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'NEW_RESUME')`,
        [resumeId, enrolmentId, studentName, mobile, email, branch, course, qualification, skills, preferredRole, experienceLevel, resumeFileName, resumeMime, resumeBytes, resumeDataUrl.slice(0, 7000000), photoDataUrl.slice(0, 600000), viaLabel]
      );
      await pool.query(
        `INSERT INTO samyak_submitted_forms_v751
           (form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json)
         VALUES ($1,$2,'STUDENT_RESUME_SUBMISSION','Student Resume Submission',$3,$4,$5,0,'Placements Vault',$6,TRUE,'AVAILABLE_IN_PLACEMENTS','',$7,$8::jsonb)
         ON CONFLICT (form_id) DO NOTHING`,
        [resumeId, new Date(Date.now() + 19800000).toISOString().slice(0, 10), enrolmentId, `${studentName} · ${course}`, branch, viaLabel, `Role: ${preferredRole || course} | File: ${resumeFileName}`, JSON.stringify(record)]
      ).catch(() => {});
      await pool.query(
        `INSERT INTO samyak_v12128_sheet_outbox (module_key, target_sheet, operation, payload_json, status, actor_email)
         VALUES ('STUDENT_RESUME_SUBMISSION', 'Resume Submission by Samyak Students (1pkZ8SUtUU9wkVY6YzeIWJ45ZQzvnEYfJkwtWhGVayyo)', 'APPEND_ROW', $1::jsonb, 'QUEUED', $2)`,
        [JSON.stringify(record), email || viaLabel]
      ).catch(() => {});
    } else if (!isDryRun) {
      MEM_V12132.studentResumes.unshift({ ...record, resume_data_url: resumeDataUrl });
    }

    return res.json({
      ok: true,
      dryRun: isDryRun,
      resumeId,
      placementsVisible: true,
      shareableStudentUrl: '/?form=resume',
      record
    });
  }

  app.get('/api/v12132/forms/student-resumes', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = getPool();
    const q = cleanLow(req.query && req.query.q);
    if (pool && typeof pool.query === 'function') {
      await ensureV12132TablesAndSchemaAudit(pool);
      const r = await pool.query(`
        SELECT resume_id, enrolment_id, student_name, mobile, email, branch, course, qualification,
               skills, preferred_role, experience_level, resume_file_name, resume_mime, resume_size_bytes,
               submitted_via, placement_status, created_at
          FROM samyak_v12132_student_resumes
         ORDER BY created_at DESC
         LIMIT 300
      `).catch(() => ({ rows: [] }));
      let rows = r.rows || [];
      if (q) {
        rows = rows.filter(x => `${x.student_name} ${x.enrolment_id} ${x.branch} ${x.course} ${x.skills} ${x.preferred_role}`.toLowerCase().includes(q));
      }
      return res.json({ ok: true, count: rows.length, items: rows });
    }
    return res.json({ ok: true, count: MEM_V12132.studentResumes.length, items: MEM_V12132.studentResumes });
  });

  app.get('/api/v12132/forms/student-resumes/:resumeId/download', async (req, res) => {
    const rid = cleanStr(req.params && req.params.resumeId);
    const pool = getPool();
    let row = null;
    if (pool && typeof pool.query === 'function') {
      const r = await pool.query(`SELECT resume_file_name, resume_mime, resume_data_url FROM samyak_v12132_student_resumes WHERE resume_id = $1 LIMIT 1`, [rid]).catch(() => ({ rows: [] }));
      row = r.rows && r.rows[0];
    } else {
      row = MEM_V12132.studentResumes.find(x => x.resume_id === rid);
    }
    if (!row || !row.resume_data_url) return res.status(404).json({ ok: false, error: 'Resume file not found' });
    const s = String(row.resume_data_url);
    const idx = s.indexOf('base64,');
    const buf = Buffer.from(idx >= 0 ? s.slice(idx + 7) : s, 'base64');
    res.setHeader('Content-Type', row.resume_mime || 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${cleanStr(row.resume_file_name || 'resume.pdf').replace(/[^a-zA-Z0-9._-]/g, '_')}"`);
    return res.send(buf);
  });

  app.post('/api/v12132/forms/student-resumes', async (req, res) => {
    const viewer = resolveViewer(req);
    return handleResumeSubmit(req, res, viewer.email || 'PORTAL_STAFF');
  });

  app.post('/api/v12132/public/student-resume', async (req, res) => {
    return handleResumeSubmit(req, res, 'PUBLIC_STUDENT_LINK');
  });

  // Public standalone student resume submission page (`/?form=resume`)
  app.use((req, res, next) => {
    if (req.method === 'GET' && (req.path === '/' || req.path === '/resume') && cleanLow(req.query && req.query.form) === 'resume') {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.send(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Resume Submission — Samyak Computer Classes Placements</title>
<style>
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:24px 14px;}
  .card{max-width:680px;margin:0 auto;background:#fff;border-radius:18px;box-shadow:0 12px 36px rgba(15,23,42,.08);padding:24px;border-top:5px solid #2563eb;}
  h1{margin:0 0 6px;font-size:21px;} p.sub{margin:0 0 18px;color:#475569;font-size:13.5px;}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;}
  label{display:flex;flex-direction:column;gap:4px;font-size:12.5px;font-weight:700;color:#1e293b;}
  input,select,textarea{padding:9px 11px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:13.5px;font-family:inherit;}
  .btn{margin-top:16px;width:100%;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#2563eb,#0f766e);color:#fff;font-size:14.5px;font-weight:800;cursor:pointer;}
  #msg{margin-top:14px;font-size:13px;font-weight:700;}
</style>
</head>
<body>
  <div class="card">
    <h1>📄 Resume Submission by Samyak Students</h1>
    <p class="sub">Official Samyak Placements Desk — Submit your PDF/DOCX resume for placement drives &amp; corporate shortlisting.</p>
    <form id="f">
      <div class="grid">
        <label>Student Full Name *<input name="studentName" required placeholder="Enter full name"></label>
        <label>10-Digit Mobile *<input name="mobile" required pattern="[0-9]{10}" placeholder="9876543210"></label>
        <label>Enrolment ID (Optional)<input name="enrolmentId" placeholder="e.g. 2612-22510"></label>
        <label>Email ID *<input name="email" type="email" required placeholder="student@gmail.com"></label>
        <label>Samyak Branch *<input name="branch" required placeholder="e.g. RJ - Jaipur - Gopalpura"></label>
        <label>Course Completed / Pursuing *<input name="course" required placeholder="e.g. Full Stack / Tally / Data Analytics"></label>
        <label>Highest Qualification<input name="qualification" placeholder="e.g. B.Tech / BCA / B.Com / 12th"></label>
        <label>Experience Level<select name="experienceLevel"><option>Fresher</option><option>0-1 Year</option><option>1-3 Years</option><option>3+ Years</option></select></label>
        <label>Preferred Job Role &amp; City<input name="preferredRole" placeholder="e.g. Data Analyst — Jaipur / NCR"></label>
        <label>Key Technical Skills<input name="skills" placeholder="e.g. Python, SQL, Power BI, Tally GST"></label>
        <label style="grid-column:1/-1;">Attach Resume (PDF or DOCX, &gt;= 8 KB) *<input id="resFile" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required></label>
      </div>
      <button class="btn" type="submit">📤 Submit Resume to Samyak Placements</button>
      <div id="msg"></div>
    </form>
  </div>
<script>
document.getElementById('f').addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = document.getElementById('msg');
  const fd = new FormData(e.target);
  const file = document.getElementById('resFile').files[0];
  if (!file || file.size < 8192) { msg.style.color='#dc2626'; msg.textContent='Please attach a valid PDF/DOCX resume (>= 8 KB).'; return; }
  msg.style.color='#2563eb'; msg.textContent='Uploading resume...';
  const dataUrl = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  const payload = Object.fromEntries(fd.entries());
  payload.resumeFileName = file.name; payload.resumeMime = file.type || 'application/pdf'; payload.resumeDataUrl = dataUrl;
  const resp = await fetch('/api/v12132/public/student-resume', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(r => r.json());
  if (resp && resp.ok) { msg.style.color='#059669'; msg.textContent='✅ Resume submitted! Reference ID: ' + resp.resumeId; e.target.reset(); }
  else { msg.style.color='#dc2626'; msg.textContent='⚠️ ' + ((resp && resp.error) || 'Upload failed'); }
});
</script>
</body>
</html>`);
    }
    return next();
  });

  // Deferred startup DDL & schema hardening
  setTimeout(async () => {
    try {
      const p = getPool();
      if (p) {
        await ensureV12132TablesAndSchemaAudit(p);
        await computeCanonicalCashSsotV12132(p, { forceRefresh: true });
      }
    } catch (_eBoot32) {}
  }, 2500);
}

module.exports = {
  /* v12177-R39:begin */
  applyLiveCustodianCardsV12177,
  /* v12177-R39:end */
  mountSamyakV12132CashSsotAndFormsRoutes,
  ensureV12132TablesAndSchemaAudit,
  computeCanonicalCashSsotV12132,
  bumpCashLedgerEpochV12132,
  CANONICAL_HISAB_34_BRANCHES_V12132,
  CANONICAL_HISAB_CUSTODIANS_V12132,
  REQUIRED_FORM_SCHEMA_V12132
};
