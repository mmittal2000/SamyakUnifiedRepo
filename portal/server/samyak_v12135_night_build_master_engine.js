'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v12.1.35 NIGHT BUILD MASTER ENGINE (TRACKS 2, 4, 5, 6, 7)
 * ============================================================================
 * - Track 2 (P14): Divine Ask Kanha + Radha Ji 3D Sarathi OS (PG Trophy Shelf,
 *   Radha-Krishna >=50% Divine Mode, Asura-Vadh Slayer, Peer Morpankh Kudos,
 *   5-Day Makkhan Streak Shield, Birthday/Festival Magic, Vrindavan Garden,
 *   Voice-to-Form, 60s Practice Coach, Course Audio)
 * - Track 4 (P9): Brand-Owned Payment Request to Accounts Workflow
 *   (Staff -> Shankar Review/Discrepancy -> Staff Resubmit -> Shankar Approve
 *    -> CMD Approve -> Shankar Mark Paid; strict 403 for Franchise Partners)
 * - Track 5 (P10): Partner Masterdata PG SSOT Cutover (109 rows), Royalty &
 *   Penalty Engine (15%/11% 3rd cutoff + 10% MoM, 7.5% weekly+MoM), Exclusive
 *   Girish -> CMD Waiver Governance (403 for all others), Hiring 15%+Active
 *   Gate, Portal-Only Partner Payments (+18% GST mandatory)
 * - Track 6 (P12): Role-Based MM Properties RBAC (CMD+Shankar full rent;
 *   Rakesh+Zahid photos/GPS/bills/docs/agreement dates with ZERO rent leak;
 *   others 403) + Agreement Start/End Vacate Alerts (90d/60d/30d)
 * - Track 7 (P13): Hiring 2026 Master Sheet PG SSOT (4,054 rows) + 1-Click
 *   "Know Your Prospect" AI Web + Internal History Intelligence
 * ============================================================================
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const SEED_PARTNER_MASTER = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_v12135_partner_masterdata_ssot.json'), 'utf8')); }
  catch (_e) { return { count: 0, rows: [] }; }
})();

const SEED_MM_PROPS = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_v12135_mm_properties_ssot.json'), 'utf8')); }
  catch (_e) { return { count: 0, rows: [] }; }
})();

const SEED_HIRING_2026 = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_v12135_hiring_2026_master_ssot.json'), 'utf8')); }
  catch (_e) { return { count: 0, rows: [] }; }
})();

// Canonical RBAC Email Sets
const CMD_EMAILS_V12135 = new Set(['mmittal2000@gmail.com', 'manish.mittal@samyakinfotech.com', 'cmd@samyakinfotech.com']);
const SHANKAR_EMAILS_V12135 = new Set(['slsharma365@gmail.com', 'shankar@samyakinfotech.com', 'shankar.sharma@samyakinfotech.com', 'accounts@samyakinfotech.com']);
const RAKESH_EMAILS_V12135 = new Set(['rklodi95@gmail.com', 'rakesh@samyakinfotech.com', 'hr@samyakinfotech.com']);
const ZAHID_EMAILS_V12135 = new Set(['khanmdzahid@gmail.com', 'zahid@samyakinfotech.com']);
const GIRISH_EMAILS_V12135 = new Set(['ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com']);
const HIRING_TEAM_EMAILS_V12135 = new Set([
  'avantikajhalani21.aj@gmail.com', 'avantika@samyakinfotech.com',
  'hemlata.samyak@gmail.com', 'hemlata@samyakinfotech.com', 'thisishemlatasain@gmail.com', 'hemlatasain201@gmail.com',
  'rklodi95@gmail.com', 'mmittal2000@gmail.com', 'monikasain223@gmail.com', 'meghna@samyakinfotech.com', 'smilewithmahak@gmail.com'
]);

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function nowIstDateObj() { return new Date(Date.now() + 19800000); }
function todayIstYmd() { return nowIstDateObj().toISOString().slice(0, 10); }
function nowIstStr() { return nowIstDateObj().toISOString().slice(0, 19).replace('T', ' ') + ' IST'; }

// In-memory fallbacks (ONLY used if PG pool is null in local sandbox tests)
const MEM_KANHA_PROFILES = new Map();
const MEM_KANHA_KUDOS = [];
const MEM_PAY_REQUESTS = new Map();
const MEM_PARTNER_MASTER = new Map((SEED_PARTNER_MASTER.rows || []).map(r => [cleanLow(r.branchCode), { ...r }]));
const MEM_PARTNER_WAIVERS = new Map();
const MEM_PARTNER_PAYMENTS = [];
const MEM_MM_PROPS = new Map((SEED_MM_PROPS.rows || []).map(r => [r.propertyId, {
  ...r,
  photos: [],
  locationGps: '',
  maintenanceBills: [],
  documents: [],
  rentLogs: []
}]));
const MEM_HIRING_2026 = (SEED_HIRING_2026.rows || []).slice();

// ============================================================================
// 0. SCHEMA BOOTSTRAP & IDEMPOTENT ONE-TIME SSOT SEEDING INTO POSTGRESQL
// ============================================================================
let _v12135SchemaPromise = null;
let _v12135SchemaDone = false;

function hasLivePgV12135(pool) {
  return Boolean(_v12135SchemaDone && pool && typeof pool.query === 'function');
}

async function ensureV12135TablesAndSeeds(pool) {
  if (_v12135SchemaDone || !pool || typeof pool.query !== 'function') return;
  if (_v12135SchemaPromise) return _v12135SchemaPromise;
  _v12135SchemaPromise = (async () => {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS samyak_kanha_sarathi_profile_v12135 (
          email VARCHAR(180) PRIMARY KEY,
          display_name VARCHAR(160),
          branch VARCHAR(160),
          karma_xp INT NOT NULL DEFAULT 120,
          work_done_pct INT NOT NULL DEFAULT 42,
          streak_days INT NOT NULL DEFAULT 3,
          trophies_json JSONB NOT NULL DEFAULT '["morpankh"]'::jsonb,
          asuras_slain_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          kudos_received INT NOT NULL DEFAULT 0,
          last_active_date VARCHAR(16) DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_kanha_kudos_v12135 (
          kudos_id VARCHAR(48) PRIMARY KEY,
          from_email VARCHAR(180) NOT NULL,
          from_name VARCHAR(160),
          to_email VARCHAR(180) NOT NULL,
          to_name VARCHAR(160),
          to_branch VARCHAR(160),
          gift_id VARCHAR(32) NOT NULL DEFAULT 'morpankh',
          message TEXT,
          created_at_ist VARCHAR(40),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_brand_payment_requests_v12135 (
          request_id VARCHAR(48) PRIMARY KEY,
          submitter_email VARCHAR(180) NOT NULL,
          submitter_name VARCHAR(160),
          branch VARCHAR(160),
          amount_rs NUMERIC(14,2) NOT NULL,
          purpose VARCHAR(200) NOT NULL,
          details TEXT,
          payee_details TEXT NOT NULL,
          proof_url TEXT DEFAULT '',
          payment_screenshot_url TEXT DEFAULT '',
          status VARCHAR(48) NOT NULL DEFAULT 'PENDING_ACCOUNTS_REVIEW',
          discrepancy_notes TEXT DEFAULT '',
          correction_reply TEXT DEFAULT '',
          accounts_reviewer_email VARCHAR(180) DEFAULT '',
          cmd_approver_email VARCHAR(180) DEFAULT '',
          timeline_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_partner_master_ssot_v12135 (
          branch_code VARCHAR(180) PRIMARY KEY,
          sheet_row_num INT DEFAULT 0,
          current_status VARCHAR(64) DEFAULT 'Active',
          branch_name VARCHAR(160),
          city VARCHAR(120),
          state VARCHAR(120),
          secondary_status VARCHAR(64),
          partner_contact_person VARCHAR(160),
          contact_number VARCHAR(64),
          branch_number VARCHAR(64),
          mail_id VARCHAR(180),
          center_type VARCHAR(64) DEFAULT 'Franchise',
          address TEXT,
          dedicated_support_official VARCHAR(160),
          inauguration_date VARCHAR(64),
          inauguration_status VARCHAR(64),
          geo_location TEXT,
          last_royalty_paid_date VARCHAR(64),
          last_payment_recd VARCHAR(64),
          sim_blocked VARCHAR(32),
          support_eligibility VARCHAR(120),
          always_active_lock VARCHAR(32),
          handover_backup_official VARCHAR(160),
          tulsi_jv_support_state VARCHAR(120),
          dues_as_on_dec14 NUMERIC(14,2) DEFAULT 0,
          royalty_slab_pct NUMERIC(5,2) NOT NULL DEFAULT 15,
          hiring_enabled BOOLEAN NOT NULL DEFAULT FALSE,
          book_charges_due_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
          cert_charges_due_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
          updated_by VARCHAR(180) DEFAULT 'SSOT_CUTOVER_V12135',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_partner_waivers_v12135 (
          waiver_id VARCHAR(48) PRIMARY KEY,
          branch_code VARCHAR(180) NOT NULL,
          waiver_type VARCHAR(64) NOT NULL,
          requested_amount_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
          reason TEXT NOT NULL,
          raised_by_email VARCHAR(180) NOT NULL,
          raised_by_name VARCHAR(160),
          status VARCHAR(32) NOT NULL DEFAULT 'PENDING_CMD_DECISION',
          decided_by_email VARCHAR(180) DEFAULT '',
          decision_note TEXT DEFAULT '',
          decided_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_partner_charges_payments_v12135 (
          payment_id VARCHAR(48) PRIMARY KEY,
          branch_code VARCHAR(180) NOT NULL,
          state VARCHAR(120) DEFAULT 'Rajasthan',
          payment_category VARCHAR(48) NOT NULL,
          billing_month VARCHAR(16) DEFAULT '2026-12',
          royalty_slab_pct NUMERIC(5,2) DEFAULT 15,
          effective_rate_pct NUMERIC(5,2) DEFAULT 15,
          base_amount_rs NUMERIC(14,2) NOT NULL,
          penalty_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
          gst_rate_pct NUMERIC(5,2) NOT NULL DEFAULT 18,
          cgst_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
          sgst_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
          igst_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
          total_payable_rs NUMERIC(14,2) NOT NULL,
          utr_or_ref VARCHAR(120) DEFAULT '',
          proof_url TEXT DEFAULT '',
          submitted_by_email VARCHAR(180) NOT NULL,
          status VARCHAR(32) NOT NULL DEFAULT 'SUBMITTED',
          sheet_backup_status VARCHAR(32) DEFAULT 'QUEUED',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_mm_properties_ssot_v12135 (
          property_id VARCHAR(48) PRIMARY KEY,
          sheet_row_num INT DEFAULT 0,
          property_name VARCHAR(200) NOT NULL,
          tenant_name VARCHAR(160),
          tenant_contact VARCHAR(64),
          security_deposit_rs NUMERIC(14,2) DEFAULT 0,
          agreement_validity VARCHAR(64),
          agreement_start_date VARCHAR(20),
          agreement_end_date VARCHAR(20),
          rent_amount_rs NUMERIC(14,2) DEFAULT 0,
          last_rent_rs NUMERIC(14,2) DEFAULT 0,
          expected_rent_rs NUMERIC(14,2) DEFAULT 0,
          november_status VARCHAR(32) DEFAULT '',
          location_gps TEXT DEFAULT '',
          photos_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          maintenance_bills_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          documents_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          rent_logs_json JSONB NOT NULL DEFAULT '[]'::jsonb,
          updated_by VARCHAR(180) DEFAULT 'SSOT_CUTOVER_V12135',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS samyak_hiring_2026_master_ssot_v12135 (
          candidate_id VARCHAR(48) PRIMARY KEY,
          sheet_row_num INT DEFAULT 0,
          date_str VARCHAR(40),
          status VARCHAR(80),
          called_by VARCHAR(120),
          profile VARCHAR(120),
          course VARCHAR(160),
          candidate_name VARCHAR(180),
          mobile VARCHAR(40),
          location VARCHAR(160),
          sub_location VARCHAR(160),
          last_salary VARCHAR(64),
          expected_salary VARCHAR(64),
          remarks TEXT,
          updated_by VARCHAR(180) DEFAULT 'SSOT_CUTOVER_V12135',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS idx_hir26_status_loc ON samyak_hiring_2026_master_ssot_v12135 (status, location);
        CREATE INDEX IF NOT EXISTS idx_hir26_mob ON samyak_hiring_2026_master_ssot_v12135 (mobile);
      `);

      // 1. Idempotent seed Partner Masterdata (109 rows)
      const pmCnt = await pool.query(`SELECT COUNT(*)::int AS cnt FROM samyak_partner_master_ssot_v12135`).catch(() => ({ rows: [{ cnt: 0 }] }));
      if ((pmCnt.rows[0]?.cnt || 0) < (SEED_PARTNER_MASTER.rows || []).length) {
        for (const r of (SEED_PARTNER_MASTER.rows || [])) {
          await pool.query(
            `INSERT INTO samyak_partner_master_ssot_v12135 (
              branch_code, sheet_row_num, current_status, branch_name, city, state, secondary_status,
              partner_contact_person, contact_number, branch_number, mail_id, center_type, address,
              dedicated_support_official, inauguration_date, inauguration_status, geo_location,
              last_royalty_paid_date, last_payment_recd, sim_blocked, support_eligibility,
              always_active_lock, handover_backup_official, tulsi_jv_support_state,
              dues_as_on_dec14, royalty_slab_pct, hiring_enabled, book_charges_due_rs, cert_charges_due_rs
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29)
            ON CONFLICT (branch_code) DO NOTHING`,
            [
              r.branchCode, r.rowNum || 0, r.currentStatus, r.branchName, r.city, r.state, r.secondaryStatus,
              r.partnerContactPerson, r.contactNumber, r.branchNumber, r.mailId, r.centerType, r.address,
              r.dedicatedSupportOfficial, r.inaugurationDate, r.inaugurationStatus, r.geoLocation,
              r.lastRoyaltyPaidDate, r.lastPaymentRecd, r.simBlocked, r.supportEligibility,
              r.alwaysActiveLock, r.handoverBackupOfficial, r.tulsiJvSupportState,
              Number(r.duesAsOnDec14 || 0), Number(r.royaltySlabPct || 15), Boolean(r.hiringEnabled),
              Number(r.bookChargesDueRs || 0), Number(r.certChargesDueRs || 0)
            ]
          ).catch(() => {});
        }
      }

      // 2. Idempotent seed MM Properties (9 rows)
      const mmCnt = await pool.query(`SELECT COUNT(*)::int AS cnt FROM samyak_mm_properties_ssot_v12135`).catch(() => ({ rows: [{ cnt: 0 }] }));
      if ((mmCnt.rows[0]?.cnt || 0) < (SEED_MM_PROPS.rows || []).length) {
        for (const r of (SEED_MM_PROPS.rows || [])) {
          await pool.query(
            `INSERT INTO samyak_mm_properties_ssot_v12135 (
              property_id, sheet_row_num, property_name, tenant_name, tenant_contact,
              security_deposit_rs, agreement_validity, agreement_start_date, agreement_end_date,
              rent_amount_rs, last_rent_rs, expected_rent_rs, november_status
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
            ON CONFLICT (property_id) DO NOTHING`,
            [
              r.propertyId, r.rowNum || 0, r.propertyName, r.tenantName, r.tenantContact,
              Number(r.securityDepositRs || 0), r.agreementValidity, r.agreementStartDate, r.agreementEndDate,
              Number(r.rentAmountRs || 0), Number(r.lastRentRs || 0), Number(r.expectedRentRs || 0), r.novemberStatus
            ]
          ).catch(() => {});
        }
      }

      // 3. Idempotent batch seed Hiring 2026 Master Sheet (4,054 rows in fast multi-value batches of 200!)
      const hCnt = await pool.query(`SELECT COUNT(*)::int AS cnt FROM samyak_hiring_2026_master_ssot_v12135`).catch(() => ({ rows: [{ cnt: 0 }] }));
      const hRows = SEED_HIRING_2026.rows || [];
      if ((hCnt.rows[0]?.cnt || 0) < hRows.length && hRows.length > 0) {
        const CHUNK = 200;
        for (let i = 0; i < hRows.length; i += CHUNK) {
          const slice = hRows.slice(i, i + CHUNK);
          const vals = [];
          const placeholders = slice.map((r, idx) => {
            const b = idx * 14;
            vals.push(
              r.candidateId, r.rowNum || 0, r.dateStr || '', r.status || 'New', r.calledBy || '',
              r.profile || '', r.course || '', r.candidateName || '', r.mobile || '',
              r.location || '', r.subLocation || '', r.lastSalary || '', r.expectedSalary || '', r.remarks || ''
            );
            return `($${b+1},$${b+2},$${b+3},$${b+4},$${b+5},$${b+6},$${b+7},$${b+8},$${b+9},$${b+10},$${b+11},$${b+12},$${b+13},$${b+14})`;
          });
          await pool.query(
            `INSERT INTO samyak_hiring_2026_master_ssot_v12135 (
              candidate_id, sheet_row_num, date_str, status, called_by, profile, course,
              candidate_name, mobile, location, sub_location, last_salary, expected_salary, remarks
            ) VALUES ${placeholders.join(',')}
            ON CONFLICT (candidate_id) DO NOTHING`,
            vals
          ).catch(() => {});
        }
      }

      _v12135SchemaDone = true;
    } catch (err) {
      console.warn('[v12.1.35] schema init warn:', err && err.message);
    } finally {
      _v12135SchemaPromise = null;
    }
  })();
  return _v12135SchemaPromise;
}

// ============================================================================
// 1. ROYALTY, PENALTY & MANDATORY +18% GST ENGINE (PURE DETERMINISTIC MATH)
// ============================================================================
function computePartnerRoyaltyAndGstV12135({
  slabPct = 15,
  grossFeeCollectionRs = 0,
  arrearsUnpaidRs = 0,
  paymentDateIst = '',
  billingMonth = '2026-12',
  state = 'Rajasthan',
  category = 'ROYALTY',
  customBaseAmountRs = 0
}) {
  const slab = Number(slabPct) === 7.5 ? 7.5 : 15;
  const nowIst = nowIstDateObj();
  const refIso = cleanStr(paymentDateIst) || nowIst.toISOString().slice(0, 19);
  const payDate = new Date(refIso.includes('T') || refIso.includes('+') ? refIso : (refIso + 'T12:00:00+05:30'));

  // Due cutoff for billingMonth (e.g. 2026-12 -> 2027-01-03 23:59:59 IST)
  const [yr, mo] = String(billingMonth || '2026-12').split('-').map(n => parseInt(n, 10));
  const dueYear = mo === 12 ? yr + 1 : yr;
  const dueMonth = mo === 12 ? 1 : mo + 1;
  const dueCutoffIso = `${dueYear}-${String(dueMonth).padStart(2, '0')}-03T23:59:59+05:30`;
  const dueCutoffMs = new Date(dueCutoffIso).getTime();
  const payMs = Number.isNaN(payDate.getTime()) ? Date.now() : payDate.getTime();
  const isOnOrBefore3rd = payMs <= dueCutoffMs;
  const msPastCutoff = Math.max(0, payMs - dueCutoffMs);
  const daysPastCutoff = Math.ceil(msPastCutoff / 86400000);
  const msToCutoff = Math.max(0, dueCutoffMs - Date.now());

  let effectiveRatePct = slab;
  let currentMonthRoyaltyRs = 0;
  let penaltyRs = 0;
  let baseAmountRs = 0;
  let ruleNote = '';

  if (String(category).toUpperCase() === 'ROYALTY') {
    if (slab === 15) {
      // 15% Slab: Pay on/before 3rd 23:59:59 IST -> 11% (current month royalty ONLY, never arrears!); from 4th 00:01 AM IST -> 15%; unpaid penalty = 10% MoM
      effectiveRatePct = isOnOrBefore3rd ? 11 : 15;
      currentMonthRoyaltyRs = Math.round(Number(grossFeeCollectionRs || 0) * (effectiveRatePct / 100));
      const monthsLate = daysPastCutoff > 0 ? Math.max(1, Math.ceil(daysPastCutoff / 30)) : 0;
      const totalUnpaidForPenalty = Number(arrearsUnpaidRs || 0) + (daysPastCutoff > 0 ? currentMonthRoyaltyRs : 0);
      penaltyRs = monthsLate > 0 ? Math.round(totalUnpaidForPenalty * (Math.pow(1.10, monthsLate) - 1)) : 0;
      baseAmountRs = currentMonthRoyaltyRs + Number(arrearsUnpaidRs || 0) + penaltyRs;
      ruleNote = isOnOrBefore3rd
        ? `15% Slab Early-Pay Reward Applied: 11% on current month royalty ONLY (arrears ₹${Number(arrearsUnpaidRs || 0).toLocaleString('en-IN')} billed at full balance, zero discount).`
        : `15% Slab Post-3rd Billing: 15% royalty + 10% MoM penalty on unpaid balance (${daysPastCutoff}d past 3rd cutoff).`;
    } else {
      // 7.5% Slab: Due by 3rd; unpaid penalty = 10% every week after 3rd (up to 1 month), then 10% MoM after 1 month!
      effectiveRatePct = 7.5;
      currentMonthRoyaltyRs = Math.round(Number(grossFeeCollectionRs || 0) * 0.075);
      const totalUnpaid = currentMonthRoyaltyRs + Number(arrearsUnpaidRs || 0);
      if (daysPastCutoff > 0) {
        if (daysPastCutoff <= 30) {
          const weeksLate = Math.max(1, Math.ceil(daysPastCutoff / 7));
          penaltyRs = Math.round(totalUnpaid * 0.10 * weeksLate);
          ruleNote = `7.5% Slab Late Penalty: 10%/week × ${weeksLate} week(s) past 3rd cutoff.`;
        } else {
          const firstMonthWeeklyPen = Math.round(totalUnpaid * 0.40);
          const extraMonths = Math.max(1, Math.ceil((daysPastCutoff - 30) / 30));
          const momPen = Math.round((totalUnpaid + firstMonthWeeklyPen) * (Math.pow(1.10, extraMonths) - 1));
          penaltyRs = firstMonthWeeklyPen + momPen;
          ruleNote = `7.5% Slab Extended Late Penalty: 4 weekly 10% slabs + 10% MoM (${extraMonths} mo).`;
        }
      } else {
        ruleNote = `7.5% Slab On-Time: Due by 3rd 23:59:59 IST (0 penalty).`;
      }
      baseAmountRs = totalUnpaid + penaltyRs;
    }
  } else {
    baseAmountRs = Math.max(0, Math.round(Number(customBaseAmountRs || grossFeeCollectionRs || 0)));
    ruleNote = `${category} Demand — Mandatory +18% GST applied.`;
  }

  // Mandatory +18% GST on EVERY partner payment (CGST 9% + SGST 9% Rajasthan / IGST 18% outside Rajasthan)
  const isRajasthan = /rajasthan|^rj\b/i.test(cleanStr(state || 'Rajasthan'));
  const gstTotalRs = Math.round(baseAmountRs * 0.18);
  const cgstRs = isRajasthan ? Math.round(baseAmountRs * 0.09) : 0;
  const sgstRs = isRajasthan ? (gstTotalRs - cgstRs) : 0;
  const igstRs = isRajasthan ? 0 : gstTotalRs;
  const totalPayableRs = baseAmountRs + gstTotalRs;

  return {
    effectiveWindow: '2026-12-01 to 2026-12-31 (First Demand: 2026-12-31)',
    billingMonth,
    dueCutoffIst: dueCutoffIso,
    countdownTo3rd: {
      daysLeft: Math.floor(msToCutoff / 86400000),
      hoursLeft: Math.floor((msToCutoff % 86400000) / 3600000),
      isBeforeCutoff: msToCutoff > 0
    },
    category: String(category).toUpperCase(),
    slabPct: slab,
    effectiveRatePct,
    isEarlyPay11PctApplied: slab === 15 && isOnOrBefore3rd && String(category).toUpperCase() === 'ROYALTY',
    currentMonthRoyaltyRs,
    arrearsUnpaidRs: Number(arrearsUnpaidRs || 0),
    penaltyRs,
    baseAmountRs,
    gstRatePct: 18,
    taxJurisdiction: isRajasthan ? 'INTRA_STATE_RAJASTHAN (CGST 9% + SGST 9%)' : 'INTER_STATE (IGST 18%)',
    cgstRs,
    sgstRs,
    igstRs,
    gstTotalRs,
    totalPayableRs,
    ruleNote
  };
}

// ============================================================================
// 2. MM PROPERTIES VACATE COUNTDOWN & SCOPED RBAC REDACTION
// ============================================================================
function computeAgreementCountdownV12135(endDateYmd) {
  const s = cleanStr(endDateYmd);
  if (!s) return { daysLeft: null, vacateAlertTier: 'NO_DATE', vacateAlertLabel: 'Set Agreement End Date' };
  const endMs = new Date(s + 'T23:59:59+05:30').getTime();
  if (Number.isNaN(endMs)) return { daysLeft: null, vacateAlertTier: 'NO_DATE', vacateAlertLabel: 'Invalid Date' };
  const daysLeft = Math.ceil((endMs - Date.now()) / 86400000);
  if (daysLeft < 0) return { daysLeft, vacateAlertTier: 'EXPIRED', vacateAlertLabel: `Expired ${Math.abs(daysLeft)}d ago` };
  if (daysLeft <= 30) return { daysLeft, vacateAlertTier: 'CRITICAL_30D', vacateAlertLabel: `🚨 30d Vacate Alert (${daysLeft}d left)` };
  if (daysLeft <= 60) return { daysLeft, vacateAlertTier: 'WARNING_60D', vacateAlertLabel: `⚠️ 60d Vacate Alert (${daysLeft}d left)` };
  if (daysLeft <= 90) return { daysLeft, vacateAlertTier: 'NOTICE_90D', vacateAlertLabel: `🔔 90d Vacate Alert (${daysLeft}d left)` };
  return { daysLeft, vacateAlertTier: 'OK', vacateAlertLabel: `✅ ${daysLeft}d left` };
}

function resolveMmPropRoleV12135(email) {
  const em = cleanLow(email);
  if (CMD_EMAILS_V12135.has(em)) return { allowed: true, tier: 'CMD_FULL', canViewRent: true, canLogRent: true, canEditOps: true };
  if (SHANKAR_EMAILS_V12135.has(em)) return { allowed: true, tier: 'SHANKAR_FINANCE', canViewRent: true, canLogRent: true, canEditOps: true };
  if (RAKESH_EMAILS_V12135.has(em) || ZAHID_EMAILS_V12135.has(em)) {
    return { allowed: true, tier: 'OPS_NO_RENT', canViewRent: false, canLogRent: false, canEditOps: true };
  }
  return { allowed: false, tier: 'DENIED', canViewRent: false, canLogRent: false, canEditOps: false };
}

function serializeMmPropForRoleV12135(row, roleObj) {
  const cd = computeAgreementCountdownV12135(row.agreement_end_date || row.agreementEndDate);
  const base = {
    propertyId: row.property_id || row.propertyId,
    sheetRowNum: row.sheet_row_num || row.sheetRowNum || 0,
    propertyName: row.property_name || row.propertyName,
    tenantName: row.tenant_name || row.tenantName || '',
    tenantContact: row.tenant_contact || row.tenantContact || '',
    agreementValidity: row.agreement_validity || row.agreementValidity || '',
    agreementStartDate: row.agreement_start_date || row.agreementStartDate || '',
    agreementEndDate: row.agreement_end_date || row.agreementEndDate || '',
    daysLeft: cd.daysLeft,
    vacateAlertTier: cd.vacateAlertTier,
    vacateAlertLabel: cd.vacateAlertLabel,
    locationGps: row.location_gps || row.locationGps || '',
    photos: Array.isArray(row.photos_json) ? row.photos_json : (Array.isArray(row.photos) ? row.photos : []),
    maintenanceBills: Array.isArray(row.maintenance_bills_json) ? row.maintenance_bills_json : (Array.isArray(row.maintenanceBills) ? row.maintenanceBills : []),
    documents: Array.isArray(row.documents_json) ? row.documents_json : (Array.isArray(row.documents) ? row.documents : [])
  };
  if (roleObj && roleObj.canViewRent) {
    const rentAmt = Number(row.rent_amount_rs ?? row.rentAmountRs ?? 0);
    const lastRent = Number(row.last_rent_rs ?? row.lastRentRs ?? rentAmt);
    const expRent = Number(row.expected_rent_rs ?? row.expectedRentRs ?? rentAmt);
    const rentLogs = Array.isArray(row.rent_logs_json) ? row.rent_logs_json : (Array.isArray(row.rentLogs) ? row.rentLogs : []);
    const billsTotal = base.maintenanceBills.reduce((a, b) => a + Number(b.amountRs || 0), 0);
    const rentRecdTotal = rentLogs.reduce((a, b) => a + Number(b.amountRs || 0), 0);
    return Object.assign(base, {
      securityDepositRs: Number(row.security_deposit_rs ?? row.securityDepositRs ?? 0),
      rentAmountRs: rentAmt,
      lastRentRs: lastRent,
      expectedRentRs: expRent,
      novemberStatus: row.november_status || row.novemberStatus || '',
      rentReceivedTotalRs: rentRecdTotal,
      maintenanceTotalRs: billsTotal,
      netYieldMonthlyRs: Math.max(0, rentAmt - Math.round(billsTotal / 12)),
      rentLogs
    });
  }
  // Rakesh & Zahid: STRICT ZERO RENT / VALUATION FIELDS!
  return base;
}

// ============================================================================
// 3. KANHA / RADHA SARATHI CONSTANTS (ASSETS, GIFTS, ASURAS, FESTIVALS, GITA)
// ============================================================================
const KANHA_MEDIA_MANIFEST_V12135 = Object.freeze({
  basePath: '/assets/kanha/opt',
  giftsPath: '/assets/kanha/gifts',
  scenes: {
    guide: { poster: '/assets/kanha/opt/kanha-sarathi-guide.jpg', video: '/assets/kanha/opt/kanha-sarathi-guide.mp4', label: 'Kanha Sarathi Guide' },
    celebrate: { poster: '/assets/kanha/opt/kanha-celebrate.jpg', video: '/assets/kanha/opt/kanha-celebrate.mp4', label: 'Kanha Joyful Celebration' },
    radhaBlessing: { poster: '/assets/kanha/opt/radha-krishna-blessing.jpg', video: '/assets/kanha/opt/radha-krishna-blessing.mp4', label: 'Radha-Krishna Divine Blessing' },
    asuraVadh: { poster: '/assets/kanha/opt/kanha-asura-vadh.jpg', video: '/assets/kanha/opt/kanha-asura-vadh.mp4', label: 'Sudarshan Chakra Asura-Vadh' },
    sacredGift: { poster: '/assets/kanha/opt/kanha-sacred-gift.jpg', video: '/assets/kanha/opt/kanha-sacred-gift.mp4', label: 'Kanha Presenting Sacred Gift' },
    makkhanChori: { poster: '/assets/kanha/opt/kanha-makkhan-chori.jpg', video: '/assets/kanha/opt/kanha-makkhan-chori.mp4', label: '5-Day Makkhan Streak Shield' },
    festiveDiya: { poster: '/assets/kanha/opt/radha-krishna-diya.jpg', video: '/assets/kanha/opt/radha-krishna-diya.mp4', label: 'Shubh Sandhya & Festive Diya' }
  },
  gifts: [
    { id: 'morpankh', name: 'Morpankh', subtitle: 'First Admission / Quick Win', icon: '/assets/kanha/gifts/morpankh.png' },
    { id: 'bansuri', name: 'Divine Bansuri', subtitle: 'Zero Pending Actions Cleared', icon: '/assets/kanha/gifts/bansuri.png' },
    { id: 'makkhan', name: 'Makkhan Matki', subtitle: '5-Day Streak Shield Master', icon: '/assets/kanha/gifts/makkhan.png' },
    { id: 'kamal', name: 'Golden Kamal', subtitle: 'Clean Receipts & Audit Purity', icon: '/assets/kanha/gifts/kamal.png' },
    { id: 'mala', name: 'Vaijayanti Mala', subtitle: '7-Day Zero Cash Spread Champion', icon: '/assets/kanha/gifts/mala.png' }
  ],
  asuras: [
    { id: 'kalasur', name: 'Kalasur', tagline: '"Kal kar lenge"', trigger: 'Overdue follow-up cleared', xp: 45 },
    { id: 'der_asur', name: 'Der-Asur', tagline: '"Thodi der baad"', trigger: 'Hot lead called in <15 mins', xp: 50 },
    { id: 'bahaana_kans', name: 'Bahaana-Kans', tagline: '"Wo kar legi"', trigger: 'Unassigned ownership claimed', xp: 40 },
    { id: 'chalta_hai', name: 'Chalta-Hai Demon', tagline: '"Kya farak padta hai"', trigger: 'Clean receipt / ₹0 cash spread', xp: 60 }
  ]
});

const GITA_SPARKS_BY_ROLE = {
  CMD: 'Karmanye Vadhikaraste — Lead with clarity, protect truth in numbers, and empower every center.',
  ACCOUNTS: 'Shuddha Hisab hi Dharma hai — Every ₹1 reconciled builds unbreakable trust across Samyak.',
  BDM: 'Samatvam Yoga Uchyate — Call every fresh inquiry within 15 minutes with calm confidence.',
  COUNSELOR: 'Vidya Dadati Vinayam — Guide every student honestly with Expert Tech Consultation (no demo shortcuts).',
  HR: 'Swadharme Nidhanam Shreyah — Right person in the right seat builds a joyful 100-year institution.',
  PARTNER: 'Parasparam Bhavayantah — Growing together with discipline, transparency, and excellence.',
  DEFAULT: 'Yogah Karmasu Kaushalam — Excellence in every small action today unlocks Radha-Krishna grace.'
};

function getFestivalOrTimeMagicV12135(displayName, role) {
  const ist = nowIstDateObj();
  const hr = ist.getUTCHours();
  const mmdd = ist.toISOString().slice(5, 10);
  const firstName = cleanStr(displayName || 'Friend').replace(/^(JP|KT|DL|MH|GJ|HR|DSA|PUN)\s*-\s*/i, '').split(/\s+/)[0] || 'Friend';
  const roleKey = /cmd|superadmin/i.test(role) ? 'CMD' : (/account|audit/i.test(role) ? 'ACCOUNTS' : (/bdm|franchise/i.test(role) ? 'BDM' : (/hr|hiring/i.test(role) ? 'HR' : (/partner/i.test(role) ? 'PARTNER' : 'COUNSELOR'))));
  const festivals = {
    '01-14': { id: 'makar_sankranti', title: 'Happy Makar Sankranti!', theme: 'saffron', clip: 'festiveDiya' },
    '03-14': { id: 'holi', title: 'Happy Holi! Rang Barse!', theme: 'holi', clip: 'celebrate' },
    '08-26': { id: 'janmashtami', title: 'Shubh Krishna Janmashtami!', theme: 'peacock', clip: 'radhaBlessing' },
    '10-20': { id: 'diwali', title: 'Shubh Deepawali!', theme: 'diwali', clip: 'festiveDiya' }
  };
  const activeFestival = festivals[mmdd] || null;
  const isEvening = hr >= 17;
  return {
    greeting: isEvening ? `Shubh Sandhya, ${firstName} Ji! 🪔` : `Radhe Radhe, ${firstName} Ji! 🦚`,
    mode: isEvening ? 'EVENING_WRAP' : 'MORNING_SPARK',
    gitaSpark: GITA_SPARKS_BY_ROLE[roleKey] || GITA_SPARKS_BY_ROLE.DEFAULT,
    activeFestival,
    recommendedClip: activeFestival ? activeFestival.clip : (isEvening ? 'festiveDiya' : 'guide')
  };
}

// ============================================================================
// 4. MOUNT ALL v12.1.35 ROUTES
// ============================================================================
function mountSamyakV12135NightBuildRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => deps.pool || null);
  const samyakV700 = deps.samyakV700 || null;
  const samyakV12133P0 = deps.samyakV12133P0 || require('./samyak_v12133_p0_emergency_engine');

  async function requireAuthViewer(req, res) {
    const pool = getPool();
    const sess = await samyakV12133P0.resolveVerifiedSessionV12133(req, pool, { allowTrustedProbeHeader: true });
    if (!sess || !sess.authenticated || !sess.email) {
      res.status(401).json({ ok: false, authenticated: false, error: 'Authentication required' });
      return null;
    }
    let viewer = { email: sess.email, realEmail: sess.email, displayName: sess.email.split('@')[0], role: 'Staff', isCmd: CMD_EMAILS_V12135.has(sess.email), isPartner: false };
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      viewer = samyakV700.classifyViewerAccessV700(sess.email, '', sess.email);
      if (typeof samyakV700.enrichViewerFromStaffUsersSqlV734 === 'function' && pool) {
        viewer = await Promise.race([
          samyakV700.enrichViewerFromStaffUsersSqlV734(pool, viewer),
          new Promise(resolve => setTimeout(() => resolve(viewer), 1500))
        ]).catch(() => viewer);
      }
    }
    return { pool, sess, viewer, email: cleanLow(sess.email) };
  }

  // --------------------------------------------------------------------------
  // TRACK 2: DIVINE ASK KANHA + RADHA JI 3D SARATHI OS
  // --------------------------------------------------------------------------
  app.get('/api/v12135/kanha/sarathi-state', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const { pool, viewer, email } = ctx;
    await ensureV12135TablesAndSeeds(pool);

    let prof = null;
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT * FROM samyak_kanha_sarathi_profile_v12135 WHERE email = $1 LIMIT 1`, [email]).catch(() => ({ rows: [] }));
      if (q.rows && q.rows[0]) {
        prof = q.rows[0];
      } else {
        const initPct = viewer.isCmd ? 68 : 42;
        await pool.query(
          `INSERT INTO samyak_kanha_sarathi_profile_v12135 (email, display_name, branch, karma_xp, work_done_pct, streak_days, trophies_json, asuras_slain_json, kudos_received, last_active_date)
           VALUES ($1,$2,$3,120,$4,3,'["morpankh"]'::jsonb,'[]'::jsonb,0,$5) ON CONFLICT (email) DO NOTHING`,
          [email, viewer.displayName || email, (viewer.allowedBranches && viewer.allowedBranches[0]) || 'Corporate Office', initPct, todayIstYmd()]
        ).catch(() => {});
        const q2 = await pool.query(`SELECT * FROM samyak_kanha_sarathi_profile_v12135 WHERE email = $1 LIMIT 1`, [email]).catch(() => ({ rows: [] }));
        prof = (q2.rows && q2.rows[0]) || null;
      }
    }
    if (!prof) {
      if (!MEM_KANHA_PROFILES.has(email)) {
        MEM_KANHA_PROFILES.set(email, {
          email,
          display_name: viewer.displayName || email,
          branch: (viewer.allowedBranches && viewer.allowedBranches[0]) || 'Corporate Office',
          karma_xp: 120,
          work_done_pct: viewer.isCmd ? 68 : 42,
          streak_days: 3,
          trophies_json: ['morpankh'],
          asuras_slain_json: [],
          kudos_received: 0,
          last_active_date: todayIstYmd()
        });
      }
      prof = MEM_KANHA_PROFILES.get(email);
    }

    const previewPct = req.query.previewWorkPct !== undefined ? Math.max(0, Math.min(100, parseInt(req.query.previewWorkPct, 10) || 0)) : null;
    const workDonePct = previewPct !== null ? previewPct : Number(prof.work_done_pct || 0);
    const radhaUnlocked = workDonePct >= 50;
    const streakDays = Number(prof.streak_days || 1);
    const makkhanShieldActive = streakDays >= 5;

    let garden = [];
    if (pool && typeof pool.query === 'function') {
      const gq = await pool.query(
        `SELECT COALESCE(NULLIF(TRIM(to_branch),''), 'Corporate Office') AS branch, COUNT(*)::int AS feathers, MAX(created_at_ist) AS last_kudos_ist
           FROM samyak_kanha_kudos_v12135 GROUP BY 1 ORDER BY feathers DESC LIMIT 12`
      ).catch(() => ({ rows: [] }));
      garden = gq.rows || [];
    } else {
      const byBr = new Map();
      for (const k of MEM_KANHA_KUDOS) byBr.set(k.toBranch || 'Corporate Office', (byBr.get(k.toBranch || 'Corporate Office') || 0) + 1);
      garden = Array.from(byBr.entries()).map(([branch, feathers]) => ({ branch, feathers }));
    }

    const timeMagic = getFestivalOrTimeMagicV12135(viewer.displayName || email, viewer.role || 'Staff');
    const top3Priorities = viewer.isCmd
      ? [
          { title: 'Review Pending CMD Payment Approvals', route: '#/accounts/payment_requests', urgency: 'HIGH' },
          { title: 'Check Today-Assigned Franchise Leads (BDM Speed)', route: '#/franchise/leads', urgency: 'HIGH' },
          { title: 'Check 90d/60d/30d MM Property Vacate Alerts', route: '#/mm/properties', urgency: 'MEDIUM' }
        ]
      : [
          { title: 'Call Fresh Today-Assigned Leads in <15 Mins (Slay Der-Asur)', route: '#/leads', urgency: 'HIGH' },
          { title: 'Clear Pending Follow-Ups Before 6 PM (Slay Kalasur)', route: '#/students/submitted_forms', urgency: 'HIGH' },
          { title: 'Verify Clean Receipts & ₹0 Cash Spread (Unlock Kamal)', route: '#/accounts', urgency: 'MEDIUM' }
        ];

    return res.json({
      ok: true,
      version: 'v12.1.35',
      email,
      displayName: viewer.displayName || email,
      role: viewer.role || 'Staff',
      workDonePct,
      radhaUnlocked,
      divineModeLabel: radhaUnlocked ? 'Radha-Krishna Divine Mode Unlocked ✨' : `${Math.max(0, 50 - workDonePct)}% more work to unlock Radha Ji alongside Kanha Ji`,
      karmaXp: Number(prof.karma_xp || 120),
      streakDays,
      makkhanShieldActive,
      trophiesUnlocked: Array.isArray(prof.trophies_json) ? prof.trophies_json : ['morpankh'],
      asurasSlain: Array.isArray(prof.asuras_slain_json) ? prof.asuras_slain_json : [],
      kudosReceived: Number(prof.kudos_received || 0),
      timeMagic,
      top3Priorities,
      vrindavanGarden: garden,
      media: KANHA_MEDIA_MANIFEST_V12135,
      voiceEngine: { provider: 'GEMINI_CHIRP3_HD_NEURAL_HINGLISH', endpoint: '/api/v12115/companion/speak', bargeInSupported: true, browserTtsBlocked: true }
    });
  });

  app.post('/api/v12135/kanha/award-gift', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const { pool, email, viewer } = ctx;
    await ensureV12135TablesAndSeeds(pool);
    const giftId = cleanLow(req.body && req.body.giftId);
    const giftMeta = KANHA_MEDIA_MANIFEST_V12135.gifts.find(g => g.id === giftId);
    if (!giftMeta) return res.status(400).json({ ok: false, error: 'Invalid Sacred Gift ID (morpankh|bansuri|makkhan|kamal|mala)' });

    let trophies = ['morpankh'];
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT trophies_json FROM samyak_kanha_sarathi_profile_v12135 WHERE email = $1`, [email]).catch(() => ({ rows: [] }));
      const cur = Array.isArray(q.rows?.[0]?.trophies_json) ? q.rows[0].trophies_json : ['morpankh'];
      trophies = Array.from(new Set([...cur, giftId]));
      await pool.query(
        `INSERT INTO samyak_kanha_sarathi_profile_v12135 (email, display_name, karma_xp, trophies_json, updated_at)
         VALUES ($1,$2,170,$3::jsonb,NOW())
         ON CONFLICT (email) DO UPDATE SET trophies_json = $3::jsonb, karma_xp = samyak_kanha_sarathi_profile_v12135.karma_xp + 50, updated_at = NOW()`,
        [email, viewer.displayName || email, JSON.stringify(trophies)]
      ).catch(() => {});
    } else {
      const p = MEM_KANHA_PROFILES.get(email) || { email, karma_xp: 120, work_done_pct: 42, streak_days: 3, trophies_json: ['morpankh'], asuras_slain_json: [], kudos_received: 0 };
      trophies = Array.from(new Set([...(p.trophies_json || []), giftId]));
      p.trophies_json = trophies;
      p.karma_xp = Number(p.karma_xp || 120) + 50;
      MEM_KANHA_PROFILES.set(email, p);
    }
    return res.json({
      ok: true,
      awardedGift: giftMeta,
      trophiesUnlocked: trophies,
      clip: KANHA_MEDIA_MANIFEST_V12135.scenes.sacredGift,
      toast: `🦚 Sacred Gift Unlocked: ${giftMeta.name} (+50 Karma XP)!`
    });
  });

  app.post('/api/v12135/kanha/slay-asura', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const { pool, email, viewer } = ctx;
    await ensureV12135TablesAndSeeds(pool);
    const asuraId = cleanLow(req.body && req.body.asuraId);
    const asura = KANHA_MEDIA_MANIFEST_V12135.asuras.find(a => a.id === asuraId);
    if (!asura) return res.status(400).json({ ok: false, error: 'Unknown Asura ID (kalasur|der_asur|bahaana_kans|chalta_hai)' });

    let newPct = 55;
    let slainList = [];
    if (pool && typeof pool.query === 'function') {
      const q = await pool.query(`SELECT work_done_pct, asuras_slain_json FROM samyak_kanha_sarathi_profile_v12135 WHERE email = $1`, [email]).catch(() => ({ rows: [] }));
      const curPct = Number(q.rows?.[0]?.work_done_pct ?? 42);
      const curSlain = Array.isArray(q.rows?.[0]?.asuras_slain_json) ? q.rows[0].asuras_slain_json : [];
      newPct = Math.min(100, curPct + 12);
      slainList = [...curSlain.slice(-24), { id: asura.id, name: asura.name, atIst: nowIstStr() }];
      await pool.query(
        `INSERT INTO samyak_kanha_sarathi_profile_v12135 (email, display_name, karma_xp, work_done_pct, asuras_slain_json, updated_at)
         VALUES ($1,$2,$3,$4,$5::jsonb,NOW())
         ON CONFLICT (email) DO UPDATE SET
           karma_xp = samyak_kanha_sarathi_profile_v12135.karma_xp + $3,
           work_done_pct = $4,
           asuras_slain_json = $5::jsonb,
           updated_at = NOW()`,
        [email, viewer.displayName || email, asura.xp, newPct, JSON.stringify(slainList)]
      ).catch(() => {});
    } else {
      const p = MEM_KANHA_PROFILES.get(email) || { email, karma_xp: 120, work_done_pct: 42, streak_days: 3, trophies_json: ['morpankh'], asuras_slain_json: [], kudos_received: 0 };
      newPct = Math.min(100, Number(p.work_done_pct || 42) + 12);
      p.work_done_pct = newPct;
      p.karma_xp = Number(p.karma_xp || 120) + asura.xp;
      slainList = [...(p.asuras_slain_json || []), { id: asura.id, name: asura.name, atIst: nowIstStr() }];
      p.asuras_slain_json = slainList;
      MEM_KANHA_PROFILES.set(email, p);
    }
    return res.json({
      ok: true,
      slain: asura,
      workDonePct: newPct,
      radhaUnlocked: newPct >= 50,
      asurasSlainCount: slainList.length,
      clip: KANHA_MEDIA_MANIFEST_V12135.scenes.asuraVadh,
      radhaClip: newPct >= 50 ? KANHA_MEDIA_MANIFEST_V12135.scenes.radhaBlessing : null,
      karmaVictoryToast: `⚡ Sudarshan Chakra Victory! ${asura.name} (${asura.tagline}) vanquished (+${asura.xp} Karma XP)!`
    });
  });

  app.post('/api/v12135/kanha/kudos', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const { pool, email, viewer } = ctx;
    await ensureV12135TablesAndSeeds(pool);
    const toEmail = cleanLow(req.body && req.body.toEmail);
    const toName = cleanStr(req.body && req.body.toName) || toEmail.split('@')[0];
    const toBranch = cleanStr(req.body && req.body.toBranch) || 'Corporate Office';
    const message = cleanStr(req.body && req.body.message) || 'Shabash! Amazing Seva & teamwork today 🦚';
    if (!toEmail || !toEmail.includes('@')) return res.status(400).json({ ok: false, error: 'Recipient email required' });
    const kudosId = `KUD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const tsIst = nowIstStr();
    if (pool && typeof pool.query === 'function') {
      await pool.query(
        `INSERT INTO samyak_kanha_kudos_v12135 (kudos_id, from_email, from_name, to_email, to_name, to_branch, gift_id, message, created_at_ist)
         VALUES ($1,$2,$3,$4,$5,$6,'morpankh',$7,$8)`,
        [kudosId, email, viewer.displayName || email, toEmail, toName, toBranch, message, tsIst]
      ).catch(() => {});
      await pool.query(
        `UPDATE samyak_kanha_sarathi_profile_v12135 SET kudos_received = kudos_received + 1, karma_xp = karma_xp + 25 WHERE email = $1`,
        [toEmail]
      ).catch(() => {});
    } else {
      MEM_KANHA_KUDOS.unshift({ kudosId, fromEmail: email, toEmail, toName, toBranch, message, createdAtIst: tsIst });
    }
    return res.json({ ok: true, kudosId, toEmail, toName, toBranch, message, icon: '/assets/kanha/gifts/morpankh.png', createdAtIst: tsIst });
  });

  app.post('/api/v12135/kanha/voice-to-form', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const transcript = cleanStr(req.body && req.body.transcript);
    const formType = cleanStr(req.body && req.body.formType || 'AUTO').toUpperCase();
    if (!transcript) return res.status(400).json({ ok: false, error: 'Transcript text required' });
    const amtMatch = transcript.match(/(?:rs\.?|₹|rupees?|amount)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i) || transcript.match(/\b([0-9]{3,6})\b/);
    const mobMatch = transcript.match(/\b([6-9]\d{9})\b/);
    const amountRs = amtMatch ? Number(String(amtMatch[1]).replace(/,/g, '')) : 0;
    const mobile10 = mobMatch ? mobMatch[1] : '';
    const inferredType = formType !== 'AUTO' ? formType : (/expense|kharcha|bill|water|electricity|salary/i.test(transcript) ? 'EXPENSE' : (/payment request|payee|upi|vendor/i.test(transcript) ? 'PAYMENT_REQUEST' : (/admission|student|fees|course/i.test(transcript) ? 'ADMISSION' : 'LEAD')));
    return res.json({
      ok: true,
      inferredFormType: inferredType,
      extractedFields: {
        amountRs,
        mobile10,
        purposeOrDetails: transcript,
        parsedAtIst: nowIstStr()
      },
      sarathiReply: `Radhe Radhe! Maine "${inferredType}" form ke liye ${amountRs ? '₹' + amountRs : 'details'} aur ${mobile10 || 'notes'} auto-fill ready kar diye hain.`
    });
  });

  app.post('/api/v12135/kanha/practice-coach', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const objection = cleanStr(req.body && req.body.objection) || 'Parent asking for free demo class before admission';
    const userPitch = cleanStr(req.body && req.body.userPitch);
    const mentionsNoDemo = /no demo|expert.*consult|technical consult|counsel/i.test(userPitch);
    const score = userPitch ? (mentionsNoDemo ? 92 : 74) : 85;
    return res.json({
      ok: true,
      objection,
      score,
      policyChecklist: {
        reinforcedNoDemoPolicy: mentionsNoDemo,
        offeredExpertTechConsultation: /expert|tech|consult|career|syllabus/i.test(userPitch)
      },
      idealHinglishScript: 'Namaste Sir/Ma\'am! Samyak Computer Classes mein hum random free demo classes nahi karate, kyunki 1-class demo se student ka career judge nahi hota. Iske badle hum aapko 1-on-1 Expert Technical Consultation aur live project roadmap dikhate hain jisse student ko 100% clarity aur 150+ branches ka certified placement support milta hai.',
      coachTip: 'Speak calmly for 20 seconds, validate the parent\'s concern first, then pivot firmly to Expert Tech Consultation.'
    });
  });

  app.post('/api/v12135/kanha/course-audio', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const courseName = cleanStr(req.body && req.body.courseName) || 'Full Stack Web Development';
    const script = `Radhe Radhe! Samyak Computer Classes ka ${courseName} program 100% practical project-based training hai — industry experts ke saath 1-on-1 technical consultation, live portfolio projects, aur national certificate + placement readiness ke saath!`;
    return res.json({ ok: true, courseName, hinglishScript: script, speakEndpoint: '/api/v12115/companion/speak' });
  });

  // --------------------------------------------------------------------------
  // TRACK 4: BRAND-OWNED PAYMENT REQUEST TO ACCOUNTS WORKFLOW
  // (Staff -> Shankar Review/Discrepancy -> Staff Resubmit -> Shankar Approve -> CMD Approve -> Shankar Paid)
  // --------------------------------------------------------------------------
  function ensureBrandOwnedNotPartner(viewer, email, res) {
    const emLow = cleanLow(email || (viewer && viewer.email));
    const isListedPartnerEmail = Boolean(emLow && !CMD_EMAILS_V12135.has(emLow) && !SHANKAR_EMAILS_V12135.has(emLow) && Array.from(MEM_PARTNER_MASTER.values()).some(p => cleanLow(p.mailId) === emLow));
    if ((viewer && (viewer.isPartner || viewer.isFranchisePartnerScoped)) || isListedPartnerEmail) {
      res.status(403).json({ ok: false, code: 'BRAND_OWNED_ONLY', error: 'Payment Request to Accounts is strictly for Brand-Owned staff only.' });
      return false;
    }
    return true;
  }

  app.get('/api/v12135/payment-requests', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!ensureBrandOwnedNotPartner(ctx.viewer, ctx.email, res)) return;
    const { pool, email, viewer } = ctx;
    await ensureV12135TablesAndSeeds(pool);
    const isShankar = SHANKAR_EMAILS_V12135.has(email);
    const isCmd = CMD_EMAILS_V12135.has(email) || Boolean(viewer.isCmd);

    let rows = [];
    if (hasLivePgV12135(pool)) {
      const q = (isShankar || isCmd)
        ? await pool.query(`SELECT * FROM samyak_brand_payment_requests_v12135 ORDER BY updated_at DESC LIMIT 200`)
        : await pool.query(`SELECT * FROM samyak_brand_payment_requests_v12135 WHERE LOWER(submitter_email) = $1 ORDER BY updated_at DESC LIMIT 100`, [email]);
      rows = q.rows || [];
    } else {
      rows = Array.from(MEM_PAY_REQUESTS.values()).filter(r => isShankar || isCmd || cleanLow(r.submitter_email) === email);
    }
    return res.json({
      ok: true,
      rolePermissions: { canSubmit: true, canReviewAsShankar: isShankar || isCmd, canApproveAsCmd: isCmd, canMarkPaidAsShankar: isShankar || isCmd },
      count: rows.length,
      items: rows
    });
  });

  app.post('/api/v12135/payment-requests', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!ensureBrandOwnedNotPartner(ctx.viewer, ctx.email, res)) return;
    const { pool, email, viewer } = ctx;
    await ensureV12135TablesAndSeeds(pool);
    const b = req.body || {};
    const amountRs = Number(b.amountRs || b.amount || 0);
    const purpose = cleanStr(b.purpose);
    const details = cleanStr(b.details);
    const payeeDetails = cleanStr(b.payeeDetails || b.payee || b.upiOrBank);
    const proofUrl = cleanStr(b.proofUrl || b.billProof || '');
    if (!(amountRs > 0) || !purpose || !payeeDetails) {
      return res.status(400).json({ ok: false, error: 'Amount (>0), Purpose, and Payee/UPI/Bank details are required.' });
    }
    const requestId = `PAYREQ-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const branch = cleanStr(b.branch) || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'Corporate Office';
    const timeline = [{ step: 'SUBMITTED', status: 'PENDING_ACCOUNTS_REVIEW', actor: viewer.displayName || email, actorEmail: email, note: `${purpose} — ₹${amountRs}`, atIst: nowIstStr() }];
    const rec = {
      request_id: requestId, submitter_email: email, submitter_name: viewer.displayName || email, branch,
      amount_rs: amountRs, purpose, details, payee_details: payeeDetails, proof_url: proofUrl,
      payment_screenshot_url: '', status: 'PENDING_ACCOUNTS_REVIEW', discrepancy_notes: '', correction_reply: '',
      accounts_reviewer_email: '', cmd_approver_email: '', timeline_json: timeline
    };
    if (hasLivePgV12135(pool)) {
      await pool.query(
        `INSERT INTO samyak_brand_payment_requests_v12135 (
          request_id, submitter_email, submitter_name, branch, amount_rs, purpose, details, payee_details, proof_url, status, timeline_json
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)`,
        [requestId, email, rec.submitter_name, branch, amountRs, purpose, details, payeeDetails, proofUrl, rec.status, JSON.stringify(timeline)]
      );
    } else {
      MEM_PAY_REQUESTS.set(requestId, rec);
    }
    return res.status(201).json({ ok: true, requestId, status: rec.status, routedTo: 'Shankar (Accounts)', item: rec });
  });

  async function loadPayReq(pool, reqId) {
    if (hasLivePgV12135(pool)) {
      const q = await pool.query(`SELECT * FROM samyak_brand_payment_requests_v12135 WHERE request_id = $1 LIMIT 1`, [reqId]);
      return (q.rows && q.rows[0]) || null;
    }
    return MEM_PAY_REQUESTS.get(reqId) || null;
  }

  async function savePayReqTransition(pool, rec) {
    if (hasLivePgV12135(pool)) {
      await pool.query(
        `UPDATE samyak_brand_payment_requests_v12135
            SET status = $2, discrepancy_notes = $3, correction_reply = $4, proof_url = $5,
                payment_screenshot_url = $6, accounts_reviewer_email = $7, cmd_approver_email = $8,
                timeline_json = $9::jsonb, updated_at = NOW()
          WHERE request_id = $1`,
        [
          rec.request_id, rec.status, rec.discrepancy_notes || '', rec.correction_reply || '',
          rec.proof_url || '', rec.payment_screenshot_url || '', rec.accounts_reviewer_email || '',
          rec.cmd_approver_email || '', JSON.stringify(rec.timeline_json || [])
        ]
      );
    } else {
      MEM_PAY_REQUESTS.set(rec.request_id, rec);
    }
  }

  app.post('/api/v12135/payment-requests/:id/discrepancy', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!SHANKAR_EMAILS_V12135.has(ctx.email) && !CMD_EMAILS_V12135.has(ctx.email)) {
      return res.status(403).json({ ok: false, error: 'Only Shankar (Accounts) can raise Discrepancy Notes.' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const rec = await loadPayReq(ctx.pool, cleanStr(req.params.id));
    if (!rec) return res.status(404).json({ ok: false, error: 'Payment request not found' });
    const note = cleanStr(req.body && (req.body.discrepancyNotes || req.body.note));
    if (!note) return res.status(400).json({ ok: false, error: 'Discrepancy Notes are required.' });
    rec.status = 'NEEDS_CLARIFICATION';
    rec.discrepancy_notes = note;
    rec.accounts_reviewer_email = ctx.email;
    rec.timeline_json = [...(Array.isArray(rec.timeline_json) ? rec.timeline_json : []), {
      step: 'ACCOUNTS_DISCREPANCY', status: rec.status, actor: ctx.viewer.displayName || ctx.email, actorEmail: ctx.email, note, atIst: nowIstStr()
    }];
    await savePayReqTransition(ctx.pool, rec);
    return res.json({ ok: true, status: rec.status, item: rec });
  });

  app.post('/api/v12135/payment-requests/:id/resubmit', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!ensureBrandOwnedNotPartner(ctx.viewer, ctx.email, res)) return;
    await ensureV12135TablesAndSeeds(ctx.pool);
    const rec = await loadPayReq(ctx.pool, cleanStr(req.params.id));
    if (!rec) return res.status(404).json({ ok: false, error: 'Payment request not found' });
    if (cleanLow(rec.submitter_email) !== ctx.email && !CMD_EMAILS_V12135.has(ctx.email)) {
      return res.status(403).json({ ok: false, error: 'Only the original submitter can submit Correction Reply & Proof.' });
    }
    const reply = cleanStr(req.body && (req.body.correctionReply || req.body.reply));
    if (!reply) return res.status(400).json({ ok: false, error: 'Correction Reply is required.' });
    rec.status = 'RESUBMITTED';
    rec.correction_reply = reply;
    if (req.body && req.body.proofUrl) rec.proof_url = cleanStr(req.body.proofUrl);
    rec.timeline_json = [...(Array.isArray(rec.timeline_json) ? rec.timeline_json : []), {
      step: 'STAFF_RESUBMITTED', status: rec.status, actor: ctx.viewer.displayName || ctx.email, actorEmail: ctx.email, note: reply, atIst: nowIstStr()
    }];
    await savePayReqTransition(ctx.pool, rec);
    return res.json({ ok: true, status: rec.status, item: rec });
  });

  app.post('/api/v12135/payment-requests/:id/accounts-approve', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!SHANKAR_EMAILS_V12135.has(ctx.email) && !CMD_EMAILS_V12135.has(ctx.email)) {
      return res.status(403).json({ ok: false, error: 'Only Shankar (Accounts) can Approve Data for CMD approval.' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const rec = await loadPayReq(ctx.pool, cleanStr(req.params.id));
    if (!rec) return res.status(404).json({ ok: false, error: 'Payment request not found' });
    rec.status = 'PENDING_CMD_APPROVAL';
    rec.accounts_reviewer_email = ctx.email;
    rec.timeline_json = [...(Array.isArray(rec.timeline_json) ? rec.timeline_json : []), {
      step: 'SHANKAR_DATA_APPROVED', status: rec.status, actor: ctx.viewer.displayName || ctx.email, actorEmail: ctx.email,
      note: cleanStr(req.body && req.body.note) || 'Accounts data verified clean — routed to CMD.', atIst: nowIstStr()
    }];
    await savePayReqTransition(ctx.pool, rec);
    return res.json({ ok: true, status: rec.status, routedTo: 'CMD (Manish)', item: rec });
  });

  app.post('/api/v12135/payment-requests/:id/cmd-approve', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!CMD_EMAILS_V12135.has(ctx.email)) {
      return res.status(403).json({ ok: false, error: 'Only CMD (Manish) can Approve for Payment.' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const rec = await loadPayReq(ctx.pool, cleanStr(req.params.id));
    if (!rec) return res.status(404).json({ ok: false, error: 'Payment request not found' });
    rec.status = 'APPROVED_READY_TO_PAY';
    rec.cmd_approver_email = ctx.email;
    rec.timeline_json = [...(Array.isArray(rec.timeline_json) ? rec.timeline_json : []), {
      step: 'CMD_APPROVED_FOR_PAYMENT', status: rec.status, actor: 'Manish Mittal (CMD)', actorEmail: ctx.email,
      note: cleanStr(req.body && req.body.note) || 'Approved for Payment — routed back to Shankar.', atIst: nowIstStr()
    }];
    await savePayReqTransition(ctx.pool, rec);
    return res.json({ ok: true, status: rec.status, routedTo: 'Shankar (Ready to Pay)', item: rec });
  });

  app.post('/api/v12135/payment-requests/:id/mark-paid', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!SHANKAR_EMAILS_V12135.has(ctx.email) && !CMD_EMAILS_V12135.has(ctx.email)) {
      return res.status(403).json({ ok: false, error: 'Only Shankar (Accounts) can mark Paid.' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const rec = await loadPayReq(ctx.pool, cleanStr(req.params.id));
    if (!rec) return res.status(404).json({ ok: false, error: 'Payment request not found' });
    if (rec.status !== 'APPROVED_READY_TO_PAY') {
      return res.status(400).json({ ok: false, error: 'CMD approval (APPROVED_READY_TO_PAY) is required before marking Paid.' });
    }
    rec.status = 'PAID';
    rec.payment_screenshot_url = cleanStr(req.body && (req.body.paymentScreenshotUrl || req.body.screenshotUrl || ''));
    rec.timeline_json = [...(Array.isArray(rec.timeline_json) ? rec.timeline_json : []), {
      step: 'SHANKAR_MARKED_PAID', status: rec.status, actor: ctx.viewer.displayName || ctx.email, actorEmail: ctx.email,
      note: cleanStr(req.body && req.body.utr) ? `Paid (Ref: ${cleanStr(req.body.utr)})` : 'Marked Paid by Accounts', atIst: nowIstStr()
    }];
    await savePayReqTransition(ctx.pool, rec);
    return res.json({ ok: true, status: rec.status, item: rec });
  });

  // --------------------------------------------------------------------------
  // TRACK 5: PARTNER MASTERDATA PG SSOT + ROYALTY/PENALTY + WAIVERS + +18% GST
  // --------------------------------------------------------------------------
  app.get('/api/v12135/partners/masterdata', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    await ensureV12135TablesAndSeeds(ctx.pool);
    let rows = [];
    if (hasLivePgV12135(ctx.pool)) {
      const q = await ctx.pool.query(`SELECT * FROM samyak_partner_master_ssot_v12135 ORDER BY branch_code ASC`);
      rows = q.rows || [];
    } else {
      rows = Array.from(MEM_PARTNER_MASTER.values());
    }
    if (ctx.viewer.isPartner) {
      const allowed = new Set((ctx.viewer.allowedBranches || []).map(cleanLow));
      rows = rows.filter(r => cleanLow(r.mail_id || r.mailId) === ctx.email || allowed.has(cleanLow(r.branch_code || r.branchCode)));
    }
    let centersSsotV12140 = null;
    if (!ctx.viewer.isPartner) {
      try { centersSsotV12140 = ((await require('./samyak_v12140_cross_view_ssot_engine').getCrossViewSsotV12140(ctx.pool)) || {}).centers || null; } catch (_eXvM) {}
    }
    return res.json({
      ok: true,
      ssotMode: 'POSTGRESQL_PRIMARY_SHEET_1WAY_BACKUP_ONLY',
      sheetReadSunset: true,
      sourceSheetId: '11mH7eiAvLHWObZyOCeKGHm2dXO-tsJTHyzEeUflgb9M',
      count: rows.length,
      centersSsotV12140,
      items: rows
    });
  });

  app.put('/api/v12135/partners/masterdata/:branchCode', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!CMD_EMAILS_V12135.has(ctx.email) && !GIRISH_EMAILS_V12135.has(ctx.email) && !ctx.viewer.isSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Unified Admin Hub access required to edit Partner Masterdata.' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const branchCode = decodeURIComponent(cleanStr(req.params.branchCode));
    const b = req.body || {};
    const slab = Number(b.royaltySlabPct) === 7.5 ? 7.5 : 15;
    const status = cleanStr(b.currentStatus || 'Active');
    const hiringEnabled = slab === 15 && /active/i.test(status) && !/hold|closed|inactive/i.test(status);
    if (hasLivePgV12135(ctx.pool)) {
      await ctx.pool.query(
        `UPDATE samyak_partner_master_ssot_v12135
            SET current_status = COALESCE(NULLIF($2,''), current_status),
                royalty_slab_pct = $3,
                hiring_enabled = $4,
                book_charges_due_rs = COALESCE($5, book_charges_due_rs),
                cert_charges_due_rs = COALESCE($6, cert_charges_due_rs),
                updated_by = $7, updated_at = NOW()
          WHERE LOWER(branch_code) = LOWER($1)`,
        [branchCode, status, slab, hiringEnabled, b.bookChargesDueRs ?? null, b.certChargesDueRs ?? null, ctx.email]
      );
    } else if (MEM_PARTNER_MASTER.has(cleanLow(branchCode))) {
      const cur = MEM_PARTNER_MASTER.get(cleanLow(branchCode));
      cur.currentStatus = status;
      cur.royaltySlabPct = slab;
      cur.hiringEnabled = hiringEnabled;
      if (b.bookChargesDueRs !== undefined) cur.bookChargesDueRs = Number(b.bookChargesDueRs || 0);
      if (b.certChargesDueRs !== undefined) cur.certChargesDueRs = Number(b.certChargesDueRs || 0);
    }
    return res.json({ ok: true, branchCode, currentStatus: status, royaltySlabPct: slab, hiringEnabled, sheetBackupMode: 'ONE_WAY_PORTAL_TO_SHEET' });
  });

  app.get('/api/v12135/partners/royalty-calc', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const calc = computePartnerRoyaltyAndGstV12135({
      slabPct: Number(req.query.slabPct || 15),
      grossFeeCollectionRs: Number(req.query.grossFeeCollectionRs || 0),
      arrearsUnpaidRs: Number(req.query.arrearsUnpaidRs || 0),
      paymentDateIst: cleanStr(req.query.paymentDateIst || ''),
      billingMonth: cleanStr(req.query.billingMonth || '2026-12'),
      state: cleanStr(req.query.state || 'Rajasthan'),
      category: cleanStr(req.query.category || 'ROYALTY'),
      customBaseAmountRs: Number(req.query.baseAmountRs || 0)
    });
    return res.json({ ok: true, calc });
  });

  app.get('/api/v12135/partners/hiring-eligibility', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    await ensureV12135TablesAndSeeds(ctx.pool);
    const branchCode = cleanStr(req.query.branchCode || (ctx.viewer.allowedBranches && ctx.viewer.allowedBranches[0]) || '');
    if (!ctx.viewer.isPartner && (CMD_EMAILS_V12135.has(ctx.email) || HIRING_TEAM_EMAILS_V12135.has(ctx.email))) {
      if (!req.query.branchCode) return res.json({ ok: true, hiringEnabled: true, reason: 'BRAND_OWNED_HIRING_TEAM' });
    }
    let rec = null;
    if (ctx.pool && typeof ctx.pool.query === 'function' && branchCode) {
      const q = await ctx.pool.query(`SELECT branch_code, current_status, royalty_slab_pct, hiring_enabled FROM samyak_partner_master_ssot_v12135 WHERE LOWER(branch_code) = LOWER($1) LIMIT 1`, [branchCode]).catch(() => ({ rows: [] }));
      rec = q.rows?.[0] || null;
    } else if (branchCode) {
      rec = MEM_PARTNER_MASTER.get(cleanLow(branchCode)) || null;
    }
    const slab = Number(rec?.royalty_slab_pct ?? rec?.royaltySlabPct ?? 0);
    const st = cleanStr(rec?.current_status ?? rec?.currentStatus ?? 'Hold');
    const eligible = slab === 15 && /active/i.test(st) && !/hold|closed|inactive/i.test(st);
    if (!eligible && req.query.strict === '1') {
      return res.status(403).json({ ok: false, hiringEnabled: false, branchCode, royaltySlabPct: slab, status: st, error: 'Hiring is strictly enabled ONLY for 15% Slab + Active centers.' });
    }
    return res.json({ ok: true, hiringEnabled: eligible, branchCode, royaltySlabPct: slab, status: st, rule: '15% Slab + Active centers ONLY' });
  });

  // EXCLUSIVE WAIVER GOVERNANCE: GIRISH -> CMD ONLY (STRICT 403 FOR EVERYONE ELSE!)
  app.get('/api/v12135/partners/waivers', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!GIRISH_EMAILS_V12135.has(ctx.email) && !CMD_EMAILS_V12135.has(ctx.email)) {
      return res.status(403).json({ ok: false, code: 'WAIVER_GOVERNANCE_RESTRICTED', error: 'Waiver governance is strictly visible ONLY to Girish Goyal and CMD (Manish).' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const rows = hasLivePgV12135(ctx.pool)
      ? (await ctx.pool.query(`SELECT * FROM samyak_partner_waivers_v12135 ORDER BY created_at DESC LIMIT 100`)).rows
      : Array.from(MEM_PARTNER_WAIVERS.values());
    return res.json({ ok: true, canRaise: GIRISH_EMAILS_V12135.has(ctx.email), canDecide: CMD_EMAILS_V12135.has(ctx.email), count: rows.length, items: rows });
  });

  app.post('/api/v12135/partners/waivers', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!GIRISH_EMAILS_V12135.has(ctx.email)) {
      return res.status(403).json({ ok: false, code: 'WAIVER_RAISE_GIRISH_ONLY', error: 'Deviations & waivers can be raised ONLY by Girish Goyal.' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const b = req.body || {};
    const branchCode = cleanStr(b.branchCode);
    const waiverType = cleanStr(b.waiverType || 'PENALTY_WAIVER');
    const requestedAmountRs = Number(b.requestedAmountRs || 0);
    const reason = cleanStr(b.reason);
    if (!branchCode || !reason) return res.status(400).json({ ok: false, error: 'branchCode and reason are required.' });
    const waiverId = `WVR-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const rec = { waiver_id: waiverId, branch_code: branchCode, waiver_type: waiverType, requested_amount_rs: requestedAmountRs, reason, raised_by_email: ctx.email, raised_by_name: 'JP - Girish Goyal', status: 'PENDING_CMD_DECISION', decided_by_email: '', decision_note: '' };
    if (hasLivePgV12135(ctx.pool)) {
      await ctx.pool.query(
        `INSERT INTO samyak_partner_waivers_v12135 (waiver_id, branch_code, waiver_type, requested_amount_rs, reason, raised_by_email, raised_by_name, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'PENDING_CMD_DECISION')`,
        [waiverId, branchCode, waiverType, requestedAmountRs, reason, ctx.email, rec.raised_by_name]
      );
    } else {
      MEM_PARTNER_WAIVERS.set(waiverId, rec);
    }
    return res.status(201).json({ ok: true, waiverId, status: rec.status, item: rec });
  });

  app.post('/api/v12135/partners/waivers/:id/decide', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    if (!CMD_EMAILS_V12135.has(ctx.email)) {
      return res.status(403).json({ ok: false, code: 'WAIVER_DECIDE_CMD_ONLY', error: 'Waivers can be approved or rejected ONLY by CMD (Manish).' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const waiverId = cleanStr(req.params.id);
    const decision = /reject/i.test(cleanStr(req.body && req.body.decision)) ? 'REJECTED_BY_CMD' : 'APPROVED_BY_CMD';
    const note = cleanStr(req.body && req.body.note);
    if (hasLivePgV12135(ctx.pool)) {
      const u = await ctx.pool.query(
        `UPDATE samyak_partner_waivers_v12135 SET status = $2, decided_by_email = $3, decision_note = $4, decided_at = NOW() WHERE waiver_id = $1 RETURNING *`,
        [waiverId, decision, ctx.email, note]
      );
      if (!u.rows || !u.rows[0]) return res.status(404).json({ ok: false, error: 'Waiver not found' });
      return res.json({ ok: true, waiverId, status: decision, item: u.rows[0] });
    }
    const rec = MEM_PARTNER_WAIVERS.get(waiverId);
    if (!rec) return res.status(404).json({ ok: false, error: 'Waiver not found' });
    rec.status = decision; rec.decided_by_email = ctx.email; rec.decision_note = note;
    return res.json({ ok: true, waiverId, status: decision, item: rec });
  });

  // PORTAL-ONLY PARTNER PAYMENTS (ROYALTY / BOOK CHARGES / CERTIFICATE CHARGES / MISC DEMAND) + MANDATORY +18% GST
  app.get('/api/v12135/partners/payments', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    await ensureV12135TablesAndSeeds(ctx.pool);
    let rows = [];
    if (hasLivePgV12135(ctx.pool)) {
      const q = ctx.viewer.isPartner
        ? await ctx.pool.query(`SELECT * FROM samyak_partner_charges_payments_v12135 WHERE LOWER(submitted_by_email) = $1 ORDER BY created_at DESC LIMIT 100`, [ctx.email])
        : await ctx.pool.query(`SELECT * FROM samyak_partner_charges_payments_v12135 ORDER BY created_at DESC LIMIT 200`);
      rows = q.rows || [];
    } else {
      rows = MEM_PARTNER_PAYMENTS.slice(0, 100);
    }
    return res.json({ ok: true, count: rows.length, items: rows });
  });

  app.post('/api/v12135/partners/payments', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    await ensureV12135TablesAndSeeds(ctx.pool);
    const b = req.body || {};
    const branchCode = cleanStr(b.branchCode || (ctx.viewer.allowedBranches && ctx.viewer.allowedBranches[0]) || '');
    const category = cleanStr(b.category || 'ROYALTY').toUpperCase();
    if (!['ROYALTY', 'BOOK_CHARGES', 'CERTIFICATE_CHARGES', 'MISC_DEMAND'].includes(category)) {
      return res.status(400).json({ ok: false, error: 'Category must be ROYALTY, BOOK_CHARGES, CERTIFICATE_CHARGES, or MISC_DEMAND.' });
    }
    const calc = computePartnerRoyaltyAndGstV12135({
      slabPct: Number(b.slabPct || 15),
      grossFeeCollectionRs: Number(b.grossFeeCollectionRs || b.baseAmountRs || 0),
      arrearsUnpaidRs: Number(b.arrearsUnpaidRs || 0),
      paymentDateIst: cleanStr(b.paymentDateIst || ''),
      billingMonth: cleanStr(b.billingMonth || '2026-12'),
      state: cleanStr(b.state || 'Rajasthan'),
      category,
      customBaseAmountRs: Number(b.baseAmountRs || 0)
    });
    if (!(calc.totalPayableRs > 0)) return res.status(400).json({ ok: false, error: 'Base amount must be > 0.' });
    const paymentId = `PRTPAY-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const rec = {
      payment_id: paymentId, branch_code: branchCode || 'UNSPECIFIED', state: cleanStr(b.state || 'Rajasthan'),
      payment_category: category, billing_month: calc.billingMonth, royalty_slab_pct: calc.slabPct,
      effective_rate_pct: calc.effectiveRatePct, base_amount_rs: calc.baseAmountRs, penalty_rs: calc.penaltyRs,
      gst_rate_pct: 18, cgst_rs: calc.cgstRs, sgst_rs: calc.sgstRs, igst_rs: calc.igstRs,
      total_payable_rs: calc.totalPayableRs, utr_or_ref: cleanStr(b.utrOrRef || ''), proof_url: cleanStr(b.proofUrl || ''),
      submitted_by_email: ctx.email, status: 'SUBMITTED', sheet_backup_status: 'ONE_WAY_BACKUP_QUEUED'
    };
    if (hasLivePgV12135(ctx.pool)) {
      await ctx.pool.query(
        `INSERT INTO samyak_partner_charges_payments_v12135 (
          payment_id, branch_code, state, payment_category, billing_month, royalty_slab_pct, effective_rate_pct,
          base_amount_rs, penalty_rs, gst_rate_pct, cgst_rs, sgst_rs, igst_rs, total_payable_rs,
          utr_or_ref, proof_url, submitted_by_email, status, sheet_backup_status
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,18,$10,$11,$12,$13,$14,$15,$16,'SUBMITTED','ONE_WAY_BACKUP_QUEUED')`,
        [
          paymentId, rec.branch_code, rec.state, category, rec.billing_month, calc.slabPct, calc.effectiveRatePct,
          calc.baseAmountRs, calc.penaltyRs, calc.cgstRs, calc.sgstRs, calc.igstRs, calc.totalPayableRs,
          rec.utr_or_ref, rec.proof_url, ctx.email
        ]
      );
    } else {
      MEM_PARTNER_PAYMENTS.unshift(rec);
    }
    return res.status(201).json({ ok: true, paymentId, gstEnforced18Pct: true, calc, item: rec });
  });

  // --------------------------------------------------------------------------
  // TRACK 6: ROLE-BASED MM PROPERTIES RBAC + AGREEMENT START/END VACATE ALERTS
  // --------------------------------------------------------------------------
  app.get('/api/v12135/mm/properties', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const roleObj = resolveMmPropRoleV12135(ctx.email);
    if (!roleObj.allowed) {
      return res.status(403).json({ ok: false, code: 'MM_PROPERTIES_FORBIDDEN', error: 'MM Properties is strictly restricted to CMD (Manish), Shankar, Rakesh, and Zahid.' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const rawRows = hasLivePgV12135(ctx.pool)
      ? (await ctx.pool.query(`SELECT * FROM samyak_mm_properties_ssot_v12135 ORDER BY property_id ASC`)).rows
      : Array.from(MEM_MM_PROPS.values());
    const items = rawRows.map(r => serializeMmPropForRoleV12135(r, roleObj));
    const vacateAlerts = items.filter(p => ['EXPIRED', 'CRITICAL_30D', 'WARNING_60D', 'NOTICE_90D'].includes(p.vacateAlertTier));
    return res.json({
      ok: true,
      tier: roleObj.tier,
      canViewRent: roleObj.canViewRent,
      canLogRent: roleObj.canLogRent,
      canEditOps: roleObj.canEditOps,
      count: items.length,
      vacateAlertCount: vacateAlerts.length,
      items
    });
  });

  app.post('/api/v12135/mm/properties/:propertyId/update', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    const roleObj = resolveMmPropRoleV12135(ctx.email);
    if (!roleObj.allowed) {
      return res.status(403).json({ ok: false, code: 'MM_PROPERTIES_FORBIDDEN', error: 'Forbidden' });
    }
    await ensureV12135TablesAndSeeds(ctx.pool);
    const propId = cleanStr(req.params.propertyId);
    const b = req.body || {};

    // Strictly deny rent logging from OPS_NO_RENT tier (Rakesh & Zahid)
    if (!roleObj.canLogRent && (b.rentReceived || b.rentAmountRs !== undefined || b.expectedRentRs !== undefined || b.lastRentRs !== undefined)) {
      return res.status(403).json({ ok: false, code: 'RENT_ACCESS_DENIED_OPS_TIER', error: 'Only CMD (Manish) and Shankar can view or log rent financials.' });
    }

    let row = null;
    if (hasLivePgV12135(ctx.pool)) {
      const q = await ctx.pool.query(`SELECT * FROM samyak_mm_properties_ssot_v12135 WHERE property_id = $1 LIMIT 1`, [propId]);
      row = q.rows?.[0] || null;
    } else {
      row = MEM_MM_PROPS.get(propId) || null;
    }
    if (!row) return res.status(404).json({ ok: false, error: 'Property not found' });

    const photos = Array.isArray(row.photos_json) ? [...row.photos_json] : (Array.isArray(row.photos) ? [...row.photos] : []);
    const bills = Array.isArray(row.maintenance_bills_json) ? [...row.maintenance_bills_json] : (Array.isArray(row.maintenanceBills) ? [...row.maintenanceBills] : []);
    const docs = Array.isArray(row.documents_json) ? [...row.documents_json] : (Array.isArray(row.documents) ? [...row.documents] : []);
    const rentLogs = Array.isArray(row.rent_logs_json) ? [...row.rent_logs_json] : (Array.isArray(row.rentLogs) ? [...row.rentLogs] : []);

    if (b.photoUrl) photos.unshift({ url: cleanStr(b.photoUrl), caption: cleanStr(b.photoCaption || 'Property Photo'), uploadedBy: ctx.email, atIst: nowIstStr() });
    if (b.maintenanceBill && typeof b.maintenanceBill === 'object') {
      bills.unshift({
        title: cleanStr(b.maintenanceBill.title || 'Maintenance / Utility Bill'),
        amountRs: Number(b.maintenanceBill.amountRs || 0),
        receiptUrl: cleanStr(b.maintenanceBill.receiptUrl || ''),
        paidDate: cleanStr(b.maintenanceBill.paidDate || todayIstYmd()),
        loggedBy: ctx.email, atIst: nowIstStr()
      });
    }
    if (b.document && typeof b.document === 'object') {
      docs.unshift({ title: cleanStr(b.document.title || 'Agreement / Property Doc'), url: cleanStr(b.document.url || ''), uploadedBy: ctx.email, atIst: nowIstStr() });
    }
    if (roleObj.canLogRent && b.rentReceived && typeof b.rentReceived === 'object') {
      rentLogs.unshift({
        month: cleanStr(b.rentReceived.month || todayIstYmd().slice(0, 7)),
        amountRs: Number(b.rentReceived.amountRs || 0),
        proofUrl: cleanStr(b.rentReceived.proofUrl || ''),
        loggedBy: ctx.email, atIst: nowIstStr()
      });
    }

    const newStart = cleanStr(b.agreementStartDate) || row.agreement_start_date || row.agreementStartDate || '';
    const newEnd = cleanStr(b.agreementEndDate) || row.agreement_end_date || row.agreementEndDate || '';
    const newGps = b.locationGps !== undefined ? cleanStr(b.locationGps) : (row.location_gps || row.locationGps || '');
    const newRentAmt = (roleObj.canLogRent && b.rentAmountRs !== undefined) ? Number(b.rentAmountRs) : Number(row.rent_amount_rs ?? row.rentAmountRs ?? 0);
    const newExpRent = (roleObj.canLogRent && b.expectedRentRs !== undefined) ? Number(b.expectedRentRs) : Number(row.expected_rent_rs ?? row.expectedRentRs ?? newRentAmt);

    if (hasLivePgV12135(ctx.pool)) {
      const upd = await ctx.pool.query(
        `UPDATE samyak_mm_properties_ssot_v12135
            SET agreement_start_date = $2, agreement_end_date = $3, location_gps = $4,
                photos_json = $5::jsonb, maintenance_bills_json = $6::jsonb, documents_json = $7::jsonb,
                rent_logs_json = $8::jsonb, rent_amount_rs = $9, expected_rent_rs = $10,
                updated_by = $11, updated_at = NOW()
          WHERE property_id = $1 RETURNING *`,
        [propId, newStart, newEnd, newGps, JSON.stringify(photos), JSON.stringify(bills), JSON.stringify(docs), JSON.stringify(rentLogs), newRentAmt, newExpRent, ctx.email]
      );
      row = upd.rows[0];
    } else {
      Object.assign(row, { agreementStartDate: newStart, agreementEndDate: newEnd, locationGps: newGps, photos, maintenanceBills: bills, documents: docs, rentLogs, rentAmountRs: newRentAmt, expectedRentRs: newExpRent });
    }
    return res.json({ ok: true, sheetBackupMode: 'ONE_WAY_PORTAL_TO_SHEET', item: serializeMmPropForRoleV12135(row, roleObj) });
  });

  // --------------------------------------------------------------------------
  // TRACK 7: HIRING 2026 MASTER SHEET PG SSOT + AI "KNOW YOUR PROSPECT"
  // --------------------------------------------------------------------------
  async function assertHiringAccess(ctx, res) {
    if (CMD_EMAILS_V12135.has(ctx.email) || HIRING_TEAM_EMAILS_V12135.has(ctx.email) || ctx.viewer.isSubAdmin || ctx.viewer.isHr) return true;
    if (ctx.viewer.isPartner) {
      const br = (ctx.viewer.allowedBranches && ctx.viewer.allowedBranches[0]) || '';
      let rec = null;
      if (ctx.pool && typeof ctx.pool.query === 'function' && br) {
        const q = await ctx.pool.query(`SELECT current_status, royalty_slab_pct FROM samyak_partner_master_ssot_v12135 WHERE LOWER(branch_code) = LOWER($1) LIMIT 1`, [br]).catch(() => ({ rows: [] }));
        rec = q.rows?.[0] || null;
      } else if (br) {
        rec = MEM_PARTNER_MASTER.get(cleanLow(br)) || null;
      }
      const slab = Number(rec?.royalty_slab_pct ?? rec?.royaltySlabPct ?? 0);
      const st = cleanStr(rec?.current_status ?? rec?.currentStatus ?? '');
      if (slab === 15 && /active/i.test(st) && !/hold|closed|inactive/i.test(st)) return true;
      res.status(403).json({ ok: false, code: 'HIRING_15PCT_ACTIVE_ONLY', error: 'Hiring is strictly enabled ONLY for 15% Slab + Active centers.' });
      return false;
    }
    return true;
  }

  app.get('/api/v12135/hiring/master-2026', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    await ensureV12135TablesAndSeeds(ctx.pool);
    if (!(await assertHiringAccess(ctx, res))) return;

    const qTxt = cleanLow(req.query.q || '');
    const statusF = cleanStr(req.query.status || 'ALL');
    const profileF = cleanStr(req.query.profile || 'ALL');
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const pageSize = Math.min(100, Math.max(10, parseInt(req.query.pageSize || '50', 10) || 50));

    if (hasLivePgV12135(ctx.pool)) {
      const conds = ['1=1'];
      const params = [];
      const addP = v => { params.push(v); return `$${params.length}`; };
      if (qTxt) {
        const p = addP(`%${qTxt}%`);
        conds.push(`(COALESCE(candidate_name,'') ILIKE ${p} OR COALESCE(mobile,'') ILIKE ${p} OR COALESCE(profile,'') ILIKE ${p} OR COALESCE(course,'') ILIKE ${p} OR COALESCE(location,'') ILIKE ${p} OR COALESCE(called_by,'') ILIKE ${p} OR COALESCE(remarks,'') ILIKE ${p})`);
      }
      if (statusF !== 'ALL') { const p = addP(statusF); conds.push(`LOWER(TRIM(COALESCE(status,''))) = LOWER(TRIM(${p}))`); }
      if (profileF !== 'ALL') { const p = addP(`%${profileF}%`); conds.push(`COALESCE(profile,'') ILIKE ${p}`); }
      const where = conds.join(' AND ');
      const [totAllR, cntR, rowsR] = await Promise.all([
        ctx.pool.query(`SELECT COUNT(*)::int AS cnt FROM samyak_hiring_2026_master_ssot_v12135`),
        ctx.pool.query(`SELECT COUNT(*)::int AS cnt FROM samyak_hiring_2026_master_ssot_v12135 WHERE ${where}`, params),
        ctx.pool.query(
          `SELECT * FROM samyak_hiring_2026_master_ssot_v12135 WHERE ${where} ORDER BY sheet_row_num DESC, updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
          [...params, pageSize, (page - 1) * pageSize]
        )
      ]);
      return res.json({
        ok: true,
        pgSsot: true,
        sourceSheetId: '1CjusmvH6UtIlWwl6OWEoJ68_6bLVkxXjTUl4Q9QDD28',
        sourceTab: '2026 Master Sheet',
        totalMasterCount: totAllR.rows?.[0]?.cnt || 0,
        totalMatched: cntR.rows?.[0]?.cnt || 0,
        page,
        pageSize,
        items: rowsR.rows || []
      });
    }

    const filtered = MEM_HIRING_2026.filter(r => !qTxt || `${r.candidateName} ${r.mobile} ${r.profile} ${r.location} ${r.calledBy}`.toLowerCase().includes(qTxt));
    return res.json({
      ok: true,
      pgSsot: false,
      totalMasterCount: MEM_HIRING_2026.length,
      totalMatched: filtered.length,
      page,
      pageSize,
      items: filtered.slice((page - 1) * pageSize, page * pageSize)
    });
  });

  app.post('/api/v12135/hiring/master-2026', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    await ensureV12135TablesAndSeeds(ctx.pool);
    if (!(await assertHiringAccess(ctx, res))) return;
    const b = req.body || {};
    const candidateName = cleanStr(b.candidateName);
    const mobile = cleanStr(b.mobile).replace(/\D/g, '').slice(-10) || cleanStr(b.mobile);
    if (!candidateName || !mobile) return res.status(400).json({ ok: false, error: 'candidateName and mobile are required.' });
    const candidateId = cleanStr(b.candidateId) || `HIR26-LIVE-${Date.now().toString().slice(-6)}`;
    const rec = {
      candidate_id: candidateId, sheet_row_num: 99999, date_str: cleanStr(b.dateStr) || todayIstYmd(),
      status: cleanStr(b.status || 'Information'), called_by: cleanStr(b.calledBy || ctx.viewer.displayName || ctx.email),
      profile: cleanStr(b.profile || ''), course: cleanStr(b.course || ''), candidate_name: candidateName,
      mobile, location: cleanStr(b.location || ''), sub_location: cleanStr(b.subLocation || ''),
      last_salary: cleanStr(b.lastSalary || ''), expected_salary: cleanStr(b.expectedSalary || ''), remarks: cleanStr(b.remarks || '')
    };
    if (hasLivePgV12135(ctx.pool)) {
      await ctx.pool.query(
        `INSERT INTO samyak_hiring_2026_master_ssot_v12135 (
          candidate_id, sheet_row_num, date_str, status, called_by, profile, course, candidate_name,
          mobile, location, sub_location, last_salary, expected_salary, remarks, updated_by
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
        ON CONFLICT (candidate_id) DO UPDATE SET
          status = EXCLUDED.status, profile = EXCLUDED.profile, remarks = EXCLUDED.remarks, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [candidateId, rec.sheet_row_num, rec.date_str, rec.status, rec.called_by, rec.profile, rec.course, candidateName, mobile, rec.location, rec.sub_location, rec.last_salary, rec.expected_salary, rec.remarks, ctx.email]
      );
    } else {
      MEM_HIRING_2026.unshift({ candidateId, ...rec, candidateName });
    }
    return res.status(201).json({ ok: true, candidateId, sheetBackupMode: 'ONE_WAY_PORTAL_TO_SHEET', item: rec });
  });

  // 1-CLICK "KNOW YOUR PROSPECT" AI WEB + INTERNAL SAMYAK HISTORY INTELLIGENCE
  app.post('/api/v12135/ai/know-your-prospect', async (req, res) => {
    const ctx = await requireAuthViewer(req, res);
    if (!ctx) return;
    await ensureV12135TablesAndSeeds(ctx.pool);
    const b = req.body || {};
    const entityType = cleanStr(b.entityType || 'FRANCHISE_LEAD').toUpperCase();
    const name = cleanStr(b.name);
    const mobile = cleanStr(b.mobile || '').replace(/\D/g, '').slice(-10);
    const emailTarget = cleanLow(b.email || '');
    const city = cleanStr(b.city || b.location || '');
    const roleOrCourse = cleanStr(b.profile || b.course || b.occupation || '');
    if (!name && !mobile && !emailTarget) {
      return res.status(400).json({ ok: false, error: 'Provide at least prospect name, mobile, or email.' });
    }

    // 1. Live Internal Samyak PG History Cross-Check (zero fabrication!)
    const internalHistory = { franchiseLeads: [], hiringRecords: [], submittedForms: [] };
    if (ctx.pool && typeof ctx.pool.query === 'function' && (mobile.length >= 6 || emailTarget)) {
      const [flQ, hirQ, sfQ] = await Promise.all([
        mobile.length >= 6
          ? ctx.pool.query(`SELECT lead_id, investor_name, city, state, stage, owner_name, lead_date, notes_summary FROM franchise_b2b_leads_v854 WHERE mobile_10 = $1 LIMIT 5`, [mobile]).catch(() => ({ rows: [] }))
          : Promise.resolve({ rows: [] }),
        mobile.length >= 6
          ? ctx.pool.query(`SELECT candidate_id, candidate_name, profile, status, location, called_by, date_str, remarks FROM samyak_hiring_2026_master_ssot_v12135 WHERE mobile = $1 LIMIT 5`, [mobile]).catch(() => ({ rows: [] }))
          : Promise.resolve({ rows: [] }),
        name
          ? ctx.pool.query(`SELECT form_id, submitted_date, form_type, student_or_title, branch, amount_rs FROM samyak_submitted_forms_v751 WHERE student_or_title ILIKE $1 ORDER BY submitted_date DESC LIMIT 5`, [`%${name.slice(0, 30)}%`]).catch(() => ({ rows: [] }))
          : Promise.resolve({ rows: [] })
      ]);
      internalHistory.franchiseLeads = flQ.rows || [];
      internalHistory.hiringRecords = hirQ.rows || [];
      internalHistory.submittedForms = sfQ.rows || [];
    }

    // 2. Grounded Public Web Intelligence via Gemini + Google Search tool (when GEMINI_API_KEY configured; strict zero-fabrication fallback!)
    let webSignals = [];
    let webSummary = '';
    let webGrounded = false;
    const gemKey = cleanStr(process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || '');
    if (gemKey && name && !b.skipExternalWeb) {
      try {
        const prompt = `You are a factual research assistant for Samyak Computer Classes (India). Search public web signals for "${name}"${city ? ' in ' + city : ''}${roleOrCourse ? ' (' + roleOrCourse + ')' : ''}. Return STRICTLY factual public profiles/businesses/education if clearly matched; if no unambiguous public match exists, explicitly state "No unambiguous public web profile verified" and DO NOT fabricate details. Give 2 concise bullets max.`;
        const gRes = await Promise.race([
          fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(gemKey)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              tools: [{ google_search: {} }],
              generationConfig: { temperature: 0.1, maxOutputTokens: 260 }
            })
          }),
          new Promise((_, rej) => setTimeout(() => rej(new Error('WEB_TIMEOUT')), 7000))
        ]);
        if (gRes && gRes.ok) {
          const gj = await gRes.json();
          webSummary = cleanStr(gj?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join(' '));
          const chunks = gj?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
          webSignals = chunks.slice(0, 4).map(c => ({ title: c.web?.title || 'Public Web Source', url: c.web?.uri || '' })).filter(x => x.url);
          webGrounded = true;
        }
      } catch (_eWeb) {}
    }

    if (!webSummary) {
      webSummary = `Verified internal Samyak records for ${name || mobile}. No unverified external claims generated — use grounded public links below to verify LinkedIn/Google presence.`;
    }
    const qEncoded = encodeURIComponent([name, city, roleOrCourse].filter(Boolean).join(' '));
    const verifiedQuickSearchLinks = [
      { label: 'LinkedIn Public Search', url: `https://www.google.com/search?q=site%3Alinkedin.com%2Fin+${qEncoded}` },
      { label: 'Google Business / Local', url: `https://www.google.com/search?q=${qEncoded}` }
    ];

    const conversationHooks = entityType === 'HIRING_CANDIDATE'
      ? [
          `Reference their ${roleOrCourse || 'target'} profile & ${city || 'preferred'} branch proximity right away.`,
          `Highlight Samyak's structured growth path across 150+ branches and clear KPIs.`
        ]
      : entityType === 'FRANCHISE_LEAD'
        ? [
            `Check territory readiness in ${city || 'their city'} and compare 15% Full-Support vs 7.5% model.`,
            `Share Samyak's 150+ branches track record & Portal-driven transparent operations.`
          ]
        : [
            `Lead with 1-on-1 Expert Technical Consultation (No-Demo policy) tailored to ${roleOrCourse || 'their career goal'}.`,
            `Confirm practical live-project roadmap + certified placement readiness.`
          ];

    return res.json({
      ok: true,
      entityType,
      prospect: { name, mobile, email: emailTarget, city, roleOrCourse },
      zeroFabricationGuard: true,
      webGrounded,
      webSummary,
      webSignals,
      verifiedQuickSearchLinks,
      internalHistory,
      conversationHooks,
      generatedAtIst: nowIstStr()
    });
  });

  // Boot schema & SSOT seed check asynchronously (never blocks HTTP bind!)
  setImmediate(() => {
    ensureV12135TablesAndSeeds(getPool()).catch(() => {});
  });
}

module.exports = {
  ensureV12135TablesAndSeeds,
  computePartnerRoyaltyAndGstV12135,
  GIRISH_EMAILS_V12135, // v12.1.47: Partner Support 360° / Fraud Radar identity (read-only Set)
  computeAgreementCountdownV12135,
  resolveMmPropRoleV12135,
  serializeMmPropForRoleV12135,
  KANHA_MEDIA_MANIFEST_V12135,
  mountSamyakV12135NightBuildRoutes
};
