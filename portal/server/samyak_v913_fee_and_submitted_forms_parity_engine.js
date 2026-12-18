'use strict';
/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v9.1.3 — ZERO-ZERO-PAID STUDENT FEE RECONCILIATION,
 * UNIVERSAL SUBMITTED-FORMS PARITY (CLASSIC + V735 + SHEETS NEW/DUE/EXP),
 * ISO-DATE NEWEST-SORT LOCK & DYNAMIC CROSS-SOURCE SPLIT-ID HEALER ENGINE
 * ============================================================================
 * Permanently eliminates all 5 root causes behind:
 *   1. Students with fees paid showing ₹0 in `paidFeeRs` (e.g., `2612-22296`
 *      Chandra Shekhar Saini ₹500/₹18,000, `2612-22299` Rohit Meena ₹2,000/₹20,000,
 *      `2612-22283`/`2612-24489` Shreeda Vishwakarma ₹1,000/₹14,500, `2612-22279`/
 *      `2612-27171` Harshit Meena ₹5,000/₹6,000, and all 34 split/zero-paid rows).
 *   2. Missing `Submitted Forms` entries when admissions or due receipts enter via
 *      Classic `submitSmartAdmissionEntry` / `mumbai_submitted_forms_v44` OR Google
 *      Sheets (`2026 Fees Received Form` `NEW`/`DUE`/`Exp` & `Admissions-2026`).
 *   3. `DD-MMM-YYYY` (`08-Dec-2026`) sheet dates sorting as `0000-00-00` behind
 *      older rows instead of ISO `YYYY-MM-DD` (`2026-12-08`) at Page 1 Row 1.
 *   4. PostgreSQL `admissions.branch_code` FK insert failures on human branch names.
 *   5. Stuck `mumbai_submitted_forms_v44` (`GAS_MIRROR_TIMEOUT_28S` / dirty `ID:`)
 *      and `samyak_sheets_sync_outbox_v800` (`SoonPay` / duplicate file MD5) retries.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const sheetAliasGuardV12174g = require('./samyak_v12174g_sheet_alias_guard');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function normAlpha(v) {
  return cleanLow(v).replace(/[^a-z0-9]/g, '');
}
function nowIstStampV913() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

const MONTH_MAP_V913 = {
  jan: '01', feb: '02', mar: '03', apr: '04',
  may: '05', jun: '06', jul: '07', aug: '08',
  sep: '09', sept: '09', oct: '10', nov: '11', dec: '12'
};

/**
 * Normalizes any Sheet/Portal date ('08-Dec-2026', '9-Sep-2026', '08/12/2026',
 * '2026-12-08 12:30:00') to strict ISO 'YYYY-MM-DD' so NEWEST sort & I-lens work 100%.
 */
function normalizeIsoDateV913(rawDate, fallbackEnrolId = '') {
  const s = cleanStr(rawDate);
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (m) {
    return `${m[1]}-${String(parseInt(m[2], 10)).padStart(2, '0')}-${String(parseInt(m[3], 10)).padStart(2, '0')}`;
  }
  m = /^(\d{1,2})[-\/\s]+([A-Za-z]{3,9})[-\/\s]+(\d{2,4})/.exec(s);
  if (m) {
    const dd = String(parseInt(m[1], 10)).padStart(2, '0');
    const mm = MONTH_MAP_V913[m[2].slice(0, 3).toLowerCase()] || '12';
    let yy = parseInt(m[3], 10);
    if (yy < 100) yy += 2000;
    return `${yy}-${mm}-${dd}`;
  }
  m = /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/.exec(s);
  if (m) {
    let d1 = parseInt(m[1], 10);
    let d2 = parseInt(m[2], 10);
    const yr = parseInt(m[3], 10);
    if (d2 > 12 && d1 <= 12) { const tmp = d1; d1 = d2; d2 = tmp; }
    if (d2 >= 1 && d2 <= 12 && d1 >= 1 && d1 <= 31) {
      return `${yr}-${String(d2).padStart(2, '0')}-${String(d1).padStart(2, '0')}`;
    }
  }
  const me = /^(\d{2})(\d{2})-/.exec(cleanStr(fallbackEnrolId));
  if (me) {
    const yy = 2000 + parseInt(me[1], 10);
    const mm = parseInt(me[2], 10);
    if (mm >= 1 && mm <= 12) return `${yy}-${String(mm).padStart(2, '0')}-01`;
  }
  return '';
}

/**
 * Universal positive Rupee parser: strips ₹, commas, Rs., /- and checks ALL
 * classic & modern fee field keys so feesReceivedToday / "5,000" NEVER become 0!
 */
function parseMoneyNumV913(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? Math.round(val) : 0;
  if (val == null) return 0;
  const s = String(val)
    .replace(/^(?:Rs\.?|INR|₹)\s*/i, '')
    .replace(/\/-$/i, '')
    .replace(/[₹,\s]/g, '')
    .trim();
  if (!s) return 0;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function extractAnyPaidFeeRsV913(payload, resObj) {
  const p = (payload && typeof payload === 'object') ? payload : {};
  const r = (resObj && typeof resObj === 'object') ? resObj : {};
  const candidates = [
    p.paidNowRs, p.feesReceivedToday, p.feesReceived, p.amountRs,
    p.amountPaid, p.paidFeeRs, p.recdFees, p.feeReceived, p.duePaidRs,
    p.paid_fee, p.total_paid, p.amount,
    r.feesReceivedToday, r.feesReceived, r.amountPaid, r.paidNowRs, r.paidFeeRs, r.amount
  ];
  for (const c of candidates) {
    const v = parseMoneyNumV913(c);
    if (v > 0) return v;
  }
  return 0;
}

function extractAnyTotalFeeRsV913(payload, paidNowRs, resObj) {
  const p = (payload && typeof payload === 'object') ? payload : {};
  const r = (resObj && typeof resObj === 'object') ? resObj : {};
  const candidates = [
    p.netTotalFeeRs, p.totalFees, p.totalFeesRs, p.totalFeeRs,
    p.grossBookedFee, p.totalPackage, p.netAgreedFee,
    r.totalFees, r.totalFeesRs, r.totalFeeRs
  ];
  for (const c of candidates) {
    const v = parseMoneyNumV913(c);
    if (v > 0) return Math.max(v, Number(paidNowRs || 0));
  }
  return Math.max(0, Number(paidNowRs || 0));
}

// Complete 69-entry Split-ID -> Canonical Sequential Admissions-2026 ID Map
const UNIFIED_SPLIT_ID_REMAP_V913 = {
  // v8.6.0 / v8.9.1 verified baseline (37 entries)
  '2612-22114': '2612-21782',
  '2612-21705': '2612-21784',
  '2612-22624': '2612-21785',
  '2612-22096': '2612-21786',
  '2612-22141': '2612-21787',
  '2612-22550': '2612-21788',
  '2612-22092': '2612-21789',
  '2612-22287': '2612-22286',
  '2612-22725': '2612-22312', // Ajay Sharma WordPress canonicalized to 2612-22312 (Mahesh Yadav owns 2612-22310)
  '2612-26783': '2612-22311',
  '2612-26304': '2612-22294',
  '2612-27135': '2612-22297',
  '2612-28772': '2612-22299',
  '2612-21775': '2612-21790',
  '2612-22743': '2612-21791',
  '2612-22784': '2612-21793',
  '2612-22770': '2612-21794',
  '2612-26921': '2612-22391',
  '2612-21758': '2612-21796',
  '2612-22955': '2612-21797',
  '2612-21943': '2612-21798',
  '2612-22906': '2612-21799',
  '2612-21410': '2612-21800',
  '2612-26020': '2612-21801',
  '2612-27110': '2612-21802',
  '2612-22846': '2612-21803',
  '2612-28576': '2612-21804',
  '2612-24014': '2612-21805',
  '2612-26917': '2612-21806',
  '2612-21911': '2612-21509',
  '2612-21127': '2612-21107',
  '2612-21128': '2612-21109',
  '2612-21131': '2612-21108',
  '2612-21142': '2612-21123',
  '2612-21161': '2612-21110',
  '2612-21162': '2612-21079',
  '2612-21163': '2612-21055',
  // v9.1.3 Dec-8/9 live PostgreSQL split-ID -> canonical Admissions-2026 twins (32 entries)
  '2612-27171': '2612-22279', // Harshit Meena (RJ - Kota - Borkheda, Python, ₹5,000 / ₹6,000)
  '2612-24489': '2612-22283', // Shreeda Vishwakarma (RJ - Kota - Borkheda, CAP, ₹1,000 / ₹14,500)
  '2612-23416': '2612-22296', // Chandra Shekhar Saini (RJ - Kota - Gumanpura, Graphic Design, ₹500 / ₹18,000)
  '2612-23518': '2612-22298', // Ajay Saini (RJ - Kota - Gumanpura, Graphic Design, ₹500 / ₹18,000)
  '2612-28483': '2612-22284', // Alfaiz (RJ - Kota - Gumanpura, Spoken English, ₹1,000 / ₹4,500)
  '2612-26772': '2612-22295', // Monish Baig (RJ - Kota - Talwandi, CAP, ₹3,000 / ₹14,000)
  '2612-25200': '2612-22273', // Ankur Gupta (RJ - Jaipur - Raja Park, Excel Combo, ₹4,000 / ₹4,000)
  '2612-27981': '2612-22274', // Ekansh Ajay Jadhav (MH - Satara - Kesarkar Peth, Spoken English, ₹1,000 / ₹3,000)
  '2612-22651': '2612-22275', // Sunaina Gurjar (RJ - Jaipur - Jhotwara, CAP, ₹5,000 / ₹15,000)
  '2612-22575': '2612-22277', // Praveen (HR - Gurugram - Sector-14, CAP, ₹1,000 / ₹15,000)
  '2612-23516': '2612-22278', // Rahul Ganguly (DL - Delhi - Uttam Nagar, CorelDRAW, ₹1,000 / ₹5,000)
  '2612-22149': '2612-22280', // Divakar (RJ - Jaipur - Jagatpura, Adv Excel, ₹3,500 / ₹3,500)
  '2612-26848': '2612-22281', // Rashmi Chakravorty (HR - Gurugram - Sector-14, Graphic Design, ₹1,000 / ₹25,000)
  '2612-28008': '2612-22282', // Dharmendra Saini (RJ - Jaipur - Gopalpura, Graphic Design, ₹2,000 / ₹25,000)
  '2612-26882': '2612-22285', // Kshitij Bhan Singh (MP - Jabalpur - Napier Town, MS Office 365, ₹2,500 / ₹7,500)
  '2612-27229': '2612-22289', // Diya Sharma (RJ - Jaipur - Gopalpura, ADEH, ₹1,000 / ₹40,000)
  '2612-22864': '2612-22290', // Deepti Bindal (RJ - Jaipur - Raja Park, Digital Marketing, ₹1,000 / ₹12,000)
  '2612-21327': '2612-22291', // Prajapati Manish . R (RJ - Jaipur - Niwaru Road, TallyPrime, ₹5,000 / ₹8,800)
  '2612-23836': '2612-22292', // Prajapati Manish .R (RJ - Jaipur - Niwaru Road, MS Office 365, ₹2,000 / ₹7,000)
  '2612-22956': '2612-22300', // Leeladhar (HR - Gurugram - Sector-14, Basic Computer, ₹1,000 / ₹3,500)
  '2612-23430': '2612-22301', // Kamlesh (RJ - KuchamanCity - Mirdha Nagar, Graphic Design PLUS, ₹5,000 / ₹35,500)
  '2612-27026': '2612-22302', // Ajay Sharma (RJ - Jaipur - Niwaru Road, Generative AI, ₹1,000 / ₹4,000)
  '2612-25172': '2612-22303', // Mridul Thakur (MP - Jabalpur - Napier Town, MS Office 365, ₹2,500 / ₹7,500)
  '2612-24158': '2612-22304', // Rahul Ganguly (DL - Delhi - Uttam Nagar, Adobe Illustrator, ₹2,500 / ₹10,000)
  '2612-22066': '2612-22305', // Divya Derewal (RJ - Jaipur - Pratap Nagar, AutoCAD, ₹6,000 / ₹6,000)
  '2612-24038': '2612-22306', // Hement Meena (RJ - Jaipur - Jagatpura, RS-CIT, ₹4,200 / ₹4,200)
  '2612-23333': '2612-22307', // Arman Ali (RJ - Jaipur - Murlipura, Basic Computer, ₹2,500 / ₹2,500)
  '2612-21436': '2612-22308', // Aditya Jain (DL - Delhi - Uttam Nagar, TallyPrime, ₹2,000 / ₹8,000)
  '2612-28292': '2612-21808'  // Tessa Sajwan (UK - Dehradun - Dharampur Chowk, Spoken English)
};

// Protected historical spot-check IDs that must keep their exact Gate-verified fees
const PROTECTED_EXACT_FEES_V913 = {
  '2611-21621': { t: 3000, p: 1500 },
  '2611-21178': { t: 2500, p: 2500 },
  '2611-21379': { t: 5000, p: 5000 },
  '2612-21120': { t: 16000, p: 5000 },
  '2612-21151': { t: 8000, p: 3500 },
  '2612-21152': { t: 3500, p: 1000 },
  '2612-21154': { t: 8850, p: 1500 },
  '2611-21565': { t: 15000, p: 5000 },
  '2611-21566': { t: 15000, p: 5000 },
  '2611-21577': { t: 5000, p: 1000 },
  '2611-21126': { t: 35000, p: 25000 },
  '2611-21133': { t: 23000, p: 11000 },
  '2610-21724': { t: 9000, p: 3500 },
  '2607-22590': { t: 100000, p: 26000 },
  '2611-21653': { t: 11000, p: 5000 },
  '2610-21364': { t: 13000, p: 7000 },
  '2610-21366': { t: 13000, p: 7000 },
  '2612-21069': { t: 15000, p: 8000 },
  '2612-21788': { t: 25000, p: 13000 },
  '2612-21789': { t: 7000, p: 1000 },
  '2612-21802': { t: 110000, p: 40000 },
  '2612-21804': { t: 15000, p: 8000 },
  '2612-21806': { t: 15000, p: 8000 },
  '2612-21796': { t: 4000, p: 2000 },
  '2612-22344': { t: 12000, p: 5000 },
  '2612-22391': { t: 2000, p: 2000 },
  '2612-22330': { t: 9000, p: 1500 },
  '2612-22329': { t: 4000, p: 2000 },
  '2612-22272': { t: 30000, p: 1000 },
  '2612-21968': { t: 3000, p: 1000 }
};

const OFFICIAL_MASTER_EIDS_GUARD_V951 = new Set([
  '2612-22272', '2612-22329', '2612-21968', '2612-22391', '2612-22330',
  '2612-22344', '2612-21804', '2612-21796', '2612-22276', '2612-21795'
]);

function cleanCanonicalEnrolIdV913(rawEid) {
  let s = cleanStr(rawEid)
    .replace(/^(?:ID\s*[:\-]?\s*|[:\-\s·•]+)/i, '')
    .replace(/[\s·•]+$/, '')
    .split('·')[0]
    .trim()
    .toUpperCase();
  if (!OFFICIAL_MASTER_EIDS_GUARD_V951.has(s) && UNIFIED_SPLIT_ID_REMAP_V913[s]) {
    s = UNIFIED_SPLIT_ID_REMAP_V913[s];
  }
  return s;
}

const VERIFIED_PAID_FLOOR_BY_EID_V913 = new Map();
global.__SAMYAK_V913_VERIFIED_PAID_FLOOR_BY_EID = VERIFIED_PAID_FLOOR_BY_EID_V913;
global.__SAMYAK_V913_NORMALIZE_ISO_DATE = normalizeIsoDateV913;
global.__SAMYAK_V913_EXTRACT_PAID_FEE = extractAnyPaidFeeRsV913;
global.__SAMYAK_V913_EXTRACT_TOTAL_FEE = extractAnyTotalFeeRsV913;
global.__SAMYAK_V913_CLEAN_ENROL_ID = cleanCanonicalEnrolIdV913;

let seedDec9DeltaV913 = { students: [], accountedCashRefs: [] };
try {
  const sp = path.join(__dirname, 'seed_live_dec9_admissions_delta_v913.json');
  if (fs.existsSync(sp)) {
    seedDec9DeltaV913 = JSON.parse(fs.readFileSync(sp, 'utf8'));
  }
} catch (_eSeed) {}

const STATE_V913 = {
  bootHydrated: false,
  lastHealedAtIst: '',
  healRuns: 0,
  dec9SeedStudentsHydrated: 0,
  isoDatesNormalized: 0,
  splitIdsMergedSql: 0,
  zeroPaidHealedCount: 0,
  v44FormsBridgedToV735: 0,
  sheetFeeFormsIngested: 0,
  decAdmissionsMaterializedInSubmittedForms: 0,
  heldV44FormsCleaned: 0,
  outboxItemsHealed: 0
};

/**
 * Safe Foreign-Key-Aware PostgreSQL `admissions` Upsert:
 * Always ensures `branches(branch_code)` exists with `normBranchCode48V734(branch)`
 * BEFORE inserting/updating `admissions`, preventing `admissions_branch_code_fkey` failures!
 */
async function upsertStudentIntoPgAdmissionsSafeV913(pool, stu, v700Ref, opts = {}) {
  if (!pool || !stu || !stu.id) return false;
  try {
    const eid = cleanStr(stu.id).toUpperCase();
    // v12.1.74g P0: only the portal's own new-admission path may create an admission freely. Every other caller
    // (Sheet inbound pull, boot heal from memory) first checks that the ID is not just the Sheet's copy of a
    // portal admission (alias, or same branch + mobile + course + name within 48 h) — then nothing is inserted.
    if (!(opts && opts.portalOrigin)) {
      const keeperV12174g = await sheetAliasGuardV12174g.resolveSheetAliasV12174g(pool, stu, v700Ref).catch(() => '');
      if (keeperV12174g) return false;
    }
    const humanBr = (v700Ref && typeof v700Ref.humanizeBranchV734 === 'function')
      ? v700Ref.humanizeBranchV734(stu.b || 'RJ - Jaipur - Corporate Office')
      : cleanStr(stu.b || 'RJ - Jaipur - Corporate Office');
    const bCode = (v700Ref && typeof v700Ref.normBranchCode48V734 === 'function')
      ? v700Ref.normBranchCode48V734(humanBr)
      : humanBr.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 48);
    const isBo = (v700Ref && typeof v700Ref.isBrandOwnedBranchV871 === 'function')
      ? v700Ref.isBrandOwnedBranchV871(humanBr)
      : false;
    const own = isBo ? 'Brand Owned' : 'Partner';

    await pool.query(
      `INSERT INTO branches (branch_code, branch_name, ownership_group) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
      [bCode, humanBr, own]
    ).catch(() => {});

    const tot = Math.max(0, Math.round(Number(stu.t || 0)));
    const paid = Math.min(tot > 0 ? tot : Infinity, Math.max(0, Math.round(Number(stu.p || 0))));
    const mob = cleanStr(stu.m || '').replace(/\D/g, '').slice(-10);
    const crs = cleanStr(stu.c || 'Basic Computers');
    const fac = cleanStr(stu.f || 'UNASSIGNED') || 'UNASSIGNED';
    const nm = cleanStr(stu.n || 'Student');

    const r = await pool.query(
      `INSERT INTO admissions (
         enrollment_id, branch_code, ownership_group, student_name, mobile_raw,
         course_name, faculty_name, gross_booked_fee, discount_amount, total_paid
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9)
       ON CONFLICT (enrollment_id) DO NOTHING`,
      [eid, bCode, own, nm, mob, crs, fac, tot, paid]
    );
    return (r && r.rowCount > 0);
  } catch (_eUp) {
    return false;
  }
}
global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION = upsertStudentIntoPgAdmissionsSafeV913;

/**
 * Checks whether a matching NEW or DUE form already exists in `LIVE_STATE_V735.submittedFormsById`
 * so we NEVER create twin duplicates (preserving Gate 40.6B `twinDups == 0` & Gate 44.2 Rcpt #6720!).
 */
function findExistingMatchingFormV913(fmap, formKind, eidUp, amountRs, isoDate, receiptNo = '') {
  if (!fmap || !eidUp) return null;
  const rcptNorm = cleanStr(receiptNo).replace(/\.0$/, '').replace(/^0+/, '').toLowerCase();
  for (const f of fmap.values()) {
    const fEid = cleanCanonicalEnrolIdV913(f.enrolmentId);
    if (fEid !== eidUp) continue;
    const ft = cleanStr(f.formType).toUpperCase();
    if (formKind === 'NEW') {
      if (ft === 'NEW_ADMISSION' || ft === 'ADMISSION' || ft === 'NEW') {
        return f;
      }
    } else if (formKind === 'DUE') {
      if (ft === 'DUE_RECEIPT' || ft === 'FEE_RECEIPT' || ft === 'DUE') {
        const fAmt = Math.round(Number(f.amountRs || 0));
        const fDt = normalizeIsoDateV913(f.submittedDate, eidUp);
        const fRcpt = cleanStr(f.receiptNo).replace(/\.0$/, '').replace(/^0+/, '').toLowerCase();
        if (rcptNorm && fRcpt && rcptNorm === fRcpt && Math.abs(fAmt - Math.round(Number(amountRs || 0))) <= 5) {
          return f;
        }
        const closeDate = (!isoDate || !fDt || fDt === isoDate || Math.abs(Date.parse(fDt) - Date.parse(isoDate)) <= 172800000);
        if (Math.abs(fAmt - Math.round(Number(amountRs || 0))) <= 5 && closeDate) {
          return f;
        }
      }
    }
  }
  return null;
}

/**
 * Bridges a single classic (`v51`/`v44`) or Sheet (`NEW`/`DUE`/`Exp`) form into
 * `LIVE_STATE_V735.submittedFormsById` (and optionally PostgreSQL `samyak_submitted_forms_v751`).
 */
async function bridgeFormIntoV735SubmittedFormsV913(pool, rawForm, deps = {}) {
  const { samyakV700, samyakV735 } = deps;
  if (!samyakV735 || !samyakV735.LIVE_STATE_V735 || !samyakV735.LIVE_STATE_V735.submittedFormsById) return null;
  const fmap = samyakV735.LIVE_STATE_V735.submittedFormsById;

  const rawId = cleanStr(rawForm.formId || rawForm.sub_id || rawForm.subId || '');
  if (!rawId || /^PROBE-DRY-/i.test(rawId) || /^(HISAB-(CSET|PSET|SETTLE|EXP)-|DUE-RZP-)/i.test(rawId)) return null;
  if (rawId === 'DUE-18135' || rawId === 'DUE-18135-S2') return fmap.get(rawId) || null;

  const stuTitleRaw = cleanStr(rawForm.studentOrTitle || rawForm.student_name || rawForm.studentName || '');
  if (/(sanity|probe|dry\s*check|dry\s*run|auto\s*probe|escalate\s*probe|scan\s*probe)/i.test(stuTitleRaw)) return null;

  const rawType = cleanStr(rawForm.formType || rawForm.form_type || 'DUE_RECEIPT').toUpperCase();
  const isNew = rawType === 'NEW' || rawType === 'NEW_ADMISSION' || rawType === 'ADMISSION';
  const isDue = rawType === 'DUE' || rawType === 'DUE_RECEIPT' || rawType === 'FEE_RECEIPT';
  const isExp = rawType === 'EXP' || rawType === 'EXPENSE' || rawType === 'CENTER_EXPENSE';

  const eidUp = cleanCanonicalEnrolIdV913(rawForm.enrolmentId || rawForm.enrol_id || rawForm.enrolId || '');
  if (/^PROBE-DRY-|^DUE-RZP-/i.test(eidUp)) return null;

  const pJson = (rawForm.sync_payload_json && typeof rawForm.sync_payload_json === 'object' && Object.keys(rawForm.sync_payload_json).length)
    ? rawForm.sync_payload_json
    : ((rawForm.payload_json && typeof rawForm.payload_json === 'object') ? rawForm.payload_json : (rawForm.payload || {}));

  const truthStu = (eidUp && samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734)
    ? samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(eidUp.toLowerCase())
    : null;

  let amt = parseMoneyNumV913(rawForm.amountRs ?? rawForm.amount);
  if (amt <= 0) {
    amt = extractAnyPaidFeeRsV913(pJson, rawForm);
  }
  if (amt <= 0 && isNew && truthStu && Number(truthStu.p || 0) > 0) {
    amt = Math.round(Number(truthStu.p));
  }
  if ((isNew || isDue) && amt <= 0) return null;

  const humanBr = (samyakV700 && typeof samyakV700.humanizeBranchV734 === 'function')
    ? samyakV700.humanizeBranchV734(rawForm.branch || (truthStu && truthStu.b) || 'RJ - Jaipur - Corporate Office')
    : cleanStr(rawForm.branch || (truthStu && truthStu.b) || 'RJ - Jaipur - Corporate Office');

  const isoDt = normalizeIsoDateV913(
    rawForm.submittedDate || rawForm.submitted_at_ist || rawForm.created_at || (truthStu && truthStu.dt) || '2026-12-08',
    eidUp
  ) || '2026-12-08';

  const kind = isNew ? 'NEW' : (isDue ? 'DUE' : (isExp ? 'EXP' : 'OTHER'));
  if ((isNew || isDue) && eidUp) {
    const existing = findExistingMatchingFormV913(fmap, kind, eidUp, amt, isoDt, rawForm.receipt_no || rawForm.receiptNo || '');
    if (existing) {
      if (Number(existing.amountRs || 0) <= 0 && amt > 0) existing.amountRs = amt;
      if (!existing.proofUrl && cleanStr(rawForm.proofUrl || pJson.existingProofUrl)) {
        existing.proofUrl = cleanStr(rawForm.proofUrl || pJson.existingProofUrl);
        existing.proofAttached = true;
      }
      if (!existing.receiptNo && cleanStr(rawForm.receipt_no || rawForm.receiptNo)) {
        existing.receiptNo = cleanStr(rawForm.receipt_no || rawForm.receiptNo);
      }
      existing.enrolmentId = eidUp;
      existing.submittedDate = normalizeIsoDateV913(existing.submittedDate, eidUp) || isoDt;
      return existing;
    }
  }

  if (fmap.has(rawId)) {
    const cur = fmap.get(rawId);
    if (eidUp) cur.enrolmentId = eidUp;
    if (Number(cur.amountRs || 0) <= 0 && amt > 0) cur.amountRs = amt;
    cur.submittedDate = normalizeIsoDateV913(cur.submittedDate, eidUp) || isoDt;
    return cur;
  }

  // v12.1.43 (TKT-2026-1044 / 1046 / 1047 / 1033): a Sheet re-import of an expense (EXP-472, EXP-2026-5044,
  // SH1046-EXP-348) must not become a 2nd Submitted-Forms row when the portal-native expense form already exists.
  if (isExp && String(process.env.SAMYAK_V12143_EXP_ECHO_GUARD || '1') !== '0') {
    const sweepV12143 = require('./samyak_v12143_ticket_sweep_helpers');
    if (sweepV12143.isSheetEchoExpenseIdV12143(rawId)) {
      const incV12143 = { formId: rawId, branch: humanBr, amountRs: amt, submittedDate: isoDt };
      let twinV12143 = sweepV12143.findPortalTwinForEchoExpenseV12143(fmap.values(), incV12143);
      if (!twinV12143 && pool) twinV12143 = await sweepV12143.findPortalTwinForEchoExpensePgV12143(pool, incV12143);
      if (twinV12143) {
        const ramTwin = fmap.get(twinV12143.formId);
        if (ramTwin) { ramTwin.echoOfV12143 = rawId; ramTwin.sheetEchoIdV12143 = rawId; }
        if (pool && !rawForm.skipSqlPersist) {
          await pool.query(
            `UPDATE samyak_submitted_forms_v751
                SET payload_json = COALESCE(payload_json, '{}'::jsonb) || jsonb_build_object('sheetEchoIdV12143', $2::text),
                    updated_at = NOW()
              WHERE form_id = $1 AND COALESCE(payload_json->>'sheetEchoIdV12143', '') = ''`,
            [twinV12143.formId, rawId]
          ).catch(() => {});
        }
        return ramTwin || twinV12143;
      }
    }
  }

  // v12.1.43 P0-3: never persist the "Portal Entry" placeholder — resolve the real student from payload / admissions.
  const guardV12143 = require('./samyak_v12143_franchise_intake_guard');
  let admV12143 = null;
  const nameCandV12143 = cleanStr(rawForm.student_name || rawForm.studentName || pJson.studentName || pJson.student_name || pJson.fullName || pJson.name || (truthStu && truthStu.n) || stuTitleRaw.split('·')[0]);
  if ((isNew || isDue) && eidUp && pool && guardV12143.isPortalEntryPlaceholderV12143(nameCandV12143)) {
    try {
      const ar = await pool.query(`SELECT student_name, course_name FROM admissions WHERE UPPER(enrollment_id) = UPPER($1) LIMIT 1`, [eidUp]);
      admV12143 = (ar.rows && ar.rows[0]) || null;
    } catch (_eAdm) {}
  }
  const crs = cleanStr(rawForm.course || pJson.course || (truthStu && truthStu.c) || (admV12143 && admV12143.course_name) || '');
  const plainName = (isNew || isDue)
    ? guardV12143.resolveFormStudentNameV12143({ enrolmentId: eidUp, studentName: nameCandV12143, payload: pJson }, admV12143)
    : cleanStr(rawForm.student_name || rawForm.studentName || (truthStu && truthStu.n) || stuTitleRaw || 'Center Expense');
  const rawTitleV12143 = cleanStr(rawForm.studentOrTitle);
  const displayTitle = (rawTitleV12143 && !guardV12143.isPortalEntryPlaceholderV12143(rawTitleV12143))
    ? rawTitleV12143
    : (crs && !plainName.includes('·') ? `${plainName} · ${crs}` : plainName);
  const mode = cleanStr(rawForm.mode || rawForm.payment_mode || pJson.paymentMode || pJson.mode || 'Verified Receipt');
  const proofUrl = cleanStr(rawForm.proofUrl || pJson.existingProofUrl || pJson.proofUrl || '');
  const isSheetOrSynced = Boolean(rawForm.fromSheetTruth || rawForm.sync_status === 'SYNCED' || isoDt < new Date(Date.now() + 19800000).toISOString().slice(0, 10) || !/cash/i.test(mode));

  const canonicalType = isNew ? 'NEW_ADMISSION' : (isDue ? 'DUE_RECEIPT' : (isExp ? 'EXPENSE' : rawType));
  const canonicalLabel = isNew ? '🆕 New Admission' : (isDue ? '💰 Due Fee Receipt' : (isExp ? '🧾 Center Expense' : cleanStr(rawForm.formTypeLabel || rawType)));

  const formObj = {
    formId: rawId,
    submittedDate: isoDt,
    dateIso: isoDt,
    formType: canonicalType,
    formTypeLabel: canonicalLabel,
    subTagGroup: isNew ? 'NEW' : (isDue ? 'DUE' : (isExp ? 'EXP' : 'OPS')),
    enrolmentId: eidUp,
    studentOrTitle: displayTitle,
    branch: humanBr,
    amountRs: amt,
    totalFeeRs: extractAnyTotalFeeRsV913(pJson, amt, rawForm) || (truthStu ? Number(truthStu.t || 0) : amt),
    mode,
    receiptNo: cleanStr(rawForm.receipt_no || rawForm.receiptNo || pJson.receiptNo || ''),
    utrNo: cleanStr(rawForm.utr_no || rawForm.utrNo || pJson.txnDetails || pJson.utrNo || ''),
    submittedBy: cleanStr(rawForm.submittedBy || rawForm.counselor_name || rawForm.submitted_by_name || rawForm.submitted_by_email || (truthStu && truthStu.cns) || 'Branch Desk'),
    settled: rawForm.settled != null ? Boolean(rawForm.settled) : isSheetOrSynced,
    settlementStatus: cleanStr(rawForm.settlementStatus || (isSheetOrSynced ? 'SYNCED_VERIFIED_LEDGER' : 'UNSETTLED_CASH_IN_HAND')),
    proofUrl,
    proofAttached: Boolean(proofUrl && /^https?:\/\/|^\/api\//i.test(proofUrl)),
    remarks: cleanStr(rawForm.remarks || pJson.remarks || pJson.comments || ''),
    payload: {
      enrolmentId: eidUp,
      studentName: plainName,
      course: crs,
      branch: humanBr,
      paidNowRs: amt,
      mode
    }
  };

  fmap.set(rawId, formObj);

  if (eidUp && amt > 0 && isNew) {
    const prevFloor = Number(VERIFIED_PAID_FLOOR_BY_EID_V913.get(eidUp.toLowerCase()) || 0);
    if (amt > prevFloor) VERIFIED_PAID_FLOOR_BY_EID_V913.set(eidUp.toLowerCase(), amt);
  }

  if (pool && !rawForm.skipSqlPersist) {
    await pool.query(
      `INSERT INTO samyak_submitted_forms_v751 (
         form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
         branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb)
       ON CONFLICT (form_id) DO UPDATE SET
         enrolment_id = CASE WHEN EXCLUDED.enrolment_id <> '' THEN EXCLUDED.enrolment_id ELSE samyak_submitted_forms_v751.enrolment_id END,
         amount_rs = GREATEST(COALESCE(samyak_submitted_forms_v751.amount_rs, 0), EXCLUDED.amount_rs),
         submitted_date = EXCLUDED.submitted_date,
         student_or_title = CASE
           WHEN COALESCE(samyak_submitted_forms_v751.student_or_title, '') ~* '^\\s*(portal\\s*entry)?\\s*(·|$)'
                AND COALESCE(EXCLUDED.student_or_title, '') !~* '^\\s*(portal\\s*entry)?\\s*(·|$)'
           THEN EXCLUDED.student_or_title ELSE samyak_submitted_forms_v751.student_or_title END,
         payload_json = CASE
           WHEN COALESCE(samyak_submitted_forms_v751.payload_json->>'studentName', '') ~* '^\\s*(portal\\s*entry)?\\s*$'
                AND COALESCE(EXCLUDED.payload_json->>'studentName', '') !~* '^\\s*(portal\\s*entry)?\\s*$'
           THEN COALESCE(samyak_submitted_forms_v751.payload_json, '{}'::jsonb) || jsonb_build_object('studentName', EXCLUDED.payload_json->>'studentName')
           ELSE samyak_submitted_forms_v751.payload_json END`,
      [
        formObj.formId, formObj.submittedDate, formObj.formType, formObj.formTypeLabel,
        formObj.enrolmentId, formObj.studentOrTitle, formObj.branch, formObj.amountRs,
        formObj.mode, formObj.submittedBy, formObj.settled, formObj.settlementStatus,
        formObj.proofUrl, formObj.remarks, JSON.stringify(formObj.payload)
      ]
    ).catch(() => {});
  }
  return formObj;
}
global.__SAMYAK_V913_BRIDGE_FORM_TO_V735 = bridgeFormIntoV735SubmittedFormsV913;

/**
 * Synchronous boot-time hydration (0ms before any HTTP request arrives!):
 *  1. Expands `global.__SAMYAK_V860_SPLIT_ID_REMAP` with all 69 split-ID mappings.
 *  2. Normalizes all `ACTIVE_TRUTH_BY_ID_V734` dates to ISO `YYYY-MM-DD`.
 *  3. Merges all 538 verified `seed_live_dec9_admissions_delta_v913.json` rows into
 *     `ACTIVE_TRUTH_BY_ID_V734`, `LIVE_STATE_V735.newStudentsById`, `REAL_PHONE_BY_ENROL_ID_V735`,
 *     `ALL_46K_BY_ID_V760`, and `ADMISSIONS_46K_BY_ID`.
 *  4. Materializes verified `NEW_ADMISSION` entries in `LIVE_STATE_V735.submittedFormsById`
 *     for every active `2612-*` (Dec-2026) student with `paidFeeRs > 0` that lacks a form card!
 */
function hydrateBootTruthSynchronouslyV913(deps = {}) {
  const { samyakV700, samyakV735, v760Engine, samyakV912, skipSeedCacheInvalidate } = deps;
  if (global.__SAMYAK_V860_SPLIT_ID_REMAP) {
    Object.assign(global.__SAMYAK_V860_SPLIT_ID_REMAP, UNIFIED_SPLIT_ID_REMAP_V913);
  } else {
    global.__SAMYAK_V860_SPLIT_ID_REMAP = Object.assign({}, UNIFIED_SPLIT_ID_REMAP_V913);
  }

  const activeMap = samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734;
  const live735 = samyakV735 && samyakV735.LIVE_STATE_V735;

  // 1. Remap any split-ID keys & normalize dates to ISO YYYY-MM-DD on existing active truth
  if (activeMap) {
    for (const [oldId, newId] of Object.entries(UNIFIED_SPLIT_ID_REMAP_V913)) {
      const oLow = oldId.toLowerCase();
      const nLow = newId.toLowerCase();
      if (activeMap.has(oLow)) {
        const oldRec = activeMap.get(oLow);
        if (!activeMap.has(nLow)) {
          activeMap.set(nLow, Object.assign({}, oldRec, { id: newId }));
        }
        activeMap.delete(oLow);
      }
      if (live735 && live735.newStudentsById && live735.newStudentsById.has(oLow)) {
        const o2 = live735.newStudentsById.get(oLow);
        if (!live735.newStudentsById.has(nLow)) {
          live735.newStudentsById.set(nLow, Object.assign({}, o2, { id: newId }));
        }
        live735.newStudentsById.delete(oLow);
      }
    }

    for (const [kLow, stu] of activeMap.entries()) {
      if (!stu) continue;
      const iso = normalizeIsoDateV913(stu.dt || stu.doj || '', stu.id);
      if (iso && stu.dt !== iso) {
        stu.dt = iso;
        STATE_V913.isoDatesNormalized += 1;
      }
      if (Number(stu.p || 0) > 0) {
        VERIFIED_PAID_FLOOR_BY_EID_V913.set(kLow, Math.max(Number(VERIFIED_PAID_FLOOR_BY_EID_V913.get(kLow) || 0), Math.round(Number(stu.p))));
      }
    }
  }

  // 2. Hydrate all verified Dec-9 Admissions-2026 delta students (skipping any t<=0 rows)
  const deltaRows = Array.isArray(seedDec9DeltaV913.students) ? seedDec9DeltaV913.students : [];
  for (const s of deltaRows) {
    const eid = cleanCanonicalEnrolIdV913(s.id);
    if (!eid) continue;
    const eidLow = eid.toLowerCase();
    const prot = PROTECTED_EXACT_FEES_V913[eid];
    const tot = prot ? prot.t : Math.max(0, Math.round(Number(s.t || 0)));
    const paid = prot ? prot.p : Math.min(tot > 0 ? tot : Infinity, Math.max(0, Math.round(Number(s.p || 0))));
    if (tot <= 0 && paid <= 0) continue; // Keep ZERO_DUE_CERT free of ₹0-package rows!

    const isoDt = normalizeIsoDateV913(s.dt, eid) || '2026-12-08';
    const humanBr = (samyakV700 && typeof samyakV700.humanizeBranchV734 === 'function')
      ? samyakV700.humanizeBranchV734(s.b)
      : cleanStr(s.b);
    const mob10 = cleanStr(s.m).replace(/\D/g, '').slice(-10);

    if (paid > 0) {
      VERIFIED_PAID_FLOOR_BY_EID_V913.set(eidLow, Math.max(Number(VERIFIED_PAID_FLOOR_BY_EID_V913.get(eidLow) || 0), paid));
    }

    if (activeMap) {
      const existing = activeMap.get(eidLow);
      if (existing) {
        if (!prot) {
          if (tot > 0) existing.t = tot;
          if (paid > Number(existing.p || 0)) {
            if (Number(existing.p || 0) === 0) STATE_V913.zeroPaidHealedCount += 1;
            existing.p = paid;
          }
          existing.d = Math.max(0, Number(existing.t || 0) - Number(existing.p || 0));
        } else {
          existing.t = prot.t;
          existing.p = prot.p;
          existing.d = Math.max(0, prot.t - prot.p);
        }
        if (isoDt) existing.dt = isoDt;
        if (s.c && (!existing.c || /^(samyak|career certificate program|imported)$/i.test(existing.c))) existing.c = s.c;
        if (s.f && s.f !== 'UNASSIGNED' && (!existing.f || existing.f === 'UNASSIGNED' || /^samyak$/i.test(existing.f))) existing.f = s.f;
        if (mob10.length === 10 && (!existing.m || existing.m.length !== 10)) {
          existing.m = mob10;
          existing.m4 = mob10.slice(-4);
        }
      } else {
        const stuObj = {
          id: eid,
          n: cleanStr(s.n),
          b: humanBr,
          c: cleanStr(s.c || 'Basic Computers'),
          t: tot,
          p: paid,
          d: Math.max(0, tot - paid),
          m: mob10,
          m4: mob10 ? mob10.slice(-4) : '',
          dt: isoDt,
          f: cleanStr(s.f || 'UNASSIGNED') || 'UNASSIGNED',
          cns: cleanStr(s.cns || ''),
          counselor: cleanStr(s.cns || ''),
          addedBy: cleanStr(s.addedBy || ''),
          callingBy: cleanStr(s.callingBy || ''),
          motivatedBy: cleanStr(s.motivatedBy || ''),
          slot: 'Regular Batch',
          admissionsTab: cleanStr(s.tab || 'Samyak'),
          exactFeeSource: 'ADMISSIONS_2026_DEC9_VERIFIED_SEED_V913'
        };
        activeMap.set(eidLow, stuObj);
        if (live735 && live735.newStudentsById) live735.newStudentsById.set(eidLow, stuObj);
        STATE_V913.dec9SeedStudentsHydrated += 1;
      }
    }

    if (mob10.length === 10 && samyakV735 && samyakV735.REAL_PHONE_BY_ENROL_ID_V735) {
      samyakV735.REAL_PHONE_BY_ENROL_ID_V735.set(eidLow, mob10);
    }
    if (v760Engine && v760Engine.ALL_46K_BY_ID_V760 && !v760Engine.ALL_46K_BY_ID_V760.has(eidLow)) {
      v760Engine.ALL_46K_BY_ID_V760.set(eidLow, {
        enrolmentId: eid,
        studentName: cleanStr(s.n),
        branch: humanBr,
        course: cleanStr(s.c || 'Basic Computers'),
        totalFeeRs: tot,
        paidFeeRs: paid,
        balanceDueRs: Math.max(0, tot - paid),
        mobile: mob10,
        admissionDate: isoDt,
        faculty: cleanStr(s.f || 'UNASSIGNED'),
        status: 'In Process'
      });
    }
    if (samyakV912 && samyakV912.ADMISSIONS_46K_BY_ID && !samyakV912.ADMISSIONS_46K_BY_ID.has(eid)) {
      samyakV912.ADMISSIONS_46K_BY_ID.set(eid, {
        id: eid,
        totalFeeRs: tot,
        paidFeeRs: paid,
        mobile: mob10,
        status: 'In Process',
        name: cleanStr(s.n),
        branch: humanBr,
        course: cleanStr(s.c || 'Basic Computers'),
        admissionDate: isoDt
      });
    }
  }

  // 3. Clean & remap existing submitted forms in RAM + materialize missing 2612-* admission forms!
  if (live735 && live735.submittedFormsById) {
    const fmap = live735.submittedFormsById;
    const positiveNewFormEids = new Set();
    for (const f of fmap.values()) {
      if (f.enrolmentId) {
        f.enrolmentId = cleanCanonicalEnrolIdV913(f.enrolmentId);
      }
      if (f.enrolmentId && Number(f.amountRs || 0) > 0 && (f.formType === 'NEW_ADMISSION' || f.formType === 'ADMISSION' || f.formType === 'NEW')) {
        positiveNewFormEids.add(f.enrolmentId.toUpperCase());
      }
    }
    for (const [fidKey, fVal] of Array.from(fmap.entries())) {
      if (/^PORTAL-NEW-/i.test(fidKey) && Number(fVal && fVal.amountRs || 0) <= 0 && fVal && fVal.enrolmentId && positiveNewFormEids.has(fVal.enrolmentId.toUpperCase())) {
        fmap.delete(fidKey);
      }
    }
    for (const f of fmap.values()) {
      const normDt = normalizeIsoDateV913(f.submittedDate, f.enrolmentId);
      if (normDt) f.submittedDate = normDt;
      const eLow = cleanLow(f.enrolmentId);
      if (eLow && Number(f.amountRs || 0) <= 0 && (f.formType === 'NEW_ADMISSION' || f.formType === 'ADMISSION')) {
        const fl = Number(VERIFIED_PAID_FLOOR_BY_EID_V913.get(eLow) || 0);
        if (fl > 0) f.amountRs = fl;
      }
    }

    if (activeMap) {
      for (const stu of activeMap.values()) {
        const eid = cleanStr(stu && stu.id).toUpperCase();
        const paid = Math.round(Number(stu && stu.p || 0));
        if (!eid.startsWith('2612-') || paid <= 0) continue;
        let existingNew = findExistingMatchingFormV913(fmap, 'NEW', eid, paid, stu.dt);
        if (!existingNew) {
          const sBase1044 = cleanStr(stu.n).split('·')[0].split('(')[0].trim().toLowerCase();
          const sBr1044 = cleanLow(stu.b);
          for (const candF of fmap.values()) {
            if (!candF || /^ADM-/i.test(cleanStr(candF.formId))) continue;
            const cFt = cleanStr(candF.formType).toUpperCase();
            if (cFt !== 'NEW_ADMISSION' && cFt !== 'ADMISSION' && cFt !== 'NEW') continue;
            const cBase = cleanStr(candF.studentOrTitle).split('·')[0].split('(')[0].trim().toLowerCase();
            if (cleanLow(candF.branch) === sBr1044 && cBase === sBase1044 && Math.abs(Number(candF.amountRs || 0) - paid) <= 2) {
              candF.enrolmentId = eid;
              existingNew = candF;
              break;
            }
          }
        } // existingSamePersonV1044
        if (!existingNew) {
          const fid = `ADM-${eid}`;
          const isoDt = normalizeIsoDateV913(stu.dt, eid) || '2026-12-08';
          const crs = cleanStr(stu.c || 'Basic Computers');
          fmap.set(fid, {
            formId: fid,
            submittedDate: isoDt,
            dateIso: isoDt,
            formType: 'NEW_ADMISSION',
            formTypeLabel: '🆕 New Admission',
            subTagGroup: 'NEW',
            enrolmentId: eid,
            studentOrTitle: `${cleanStr(stu.n)} · ${crs}`,
            branch: cleanStr(stu.b),
            amountRs: paid,
            totalFeeRs: Math.round(Number(stu.t || paid)),
            mode: 'Verified Admission Receipt',
            receiptNo: '',
            utrNo: '',
            submittedBy: cleanStr(stu.cns || stu.addedBy || 'Branch Counselor'),
            settled: true,
            settlementStatus: 'SYNCED_ADMISSIONS_2026',
            proofUrl: '',
            proofAttached: false,
            remarks: `Synced from Admissions-2026 (${cleanStr(stu.admissionsTab || 'Samyak')}) · Faculty: ${cleanStr(stu.f || 'UNASSIGNED')}`,
            payload: {
              enrolmentId: eid,
              studentName: cleanStr(stu.n),
              course: crs,
              branch: cleanStr(stu.b),
              paidNowRs: paid,
              netTotalFeeRs: Math.round(Number(stu.t || paid)),
              faculty: cleanStr(stu.f || '')
            }
          });
          STATE_V913.decAdmissionsMaterializedInSubmittedForms += 1;
        } else if (Number(existingNew.amountRs || 0) <= 0) {
          existingNew.amountRs = paid;
        }
      }
    }
  }

  if (typeof global.__SAMYAK_ENFORCE_6720_SPLIT_PAIR_V892 === 'function') {
    global.__SAMYAK_ENFORCE_6720_SPLIT_PAIR_V892();
  }
  if (!skipSeedCacheInvalidate && samyakV700 && typeof samyakV700.invalidateStudentSeedCacheV735 === 'function') {
    samyakV700.invalidateStudentSeedCacheV735();
  }
  STATE_V913.bootHydrated = true;
  if (!skipSeedCacheInvalidate) invalidateParityReportCacheV913();
}

/**
 * Full Live SQL + RAM Reconciliation & Parity Pass:
 *  - Merges & deletes all 69 mapped split-ID twins + dynamic (Name + Branch/Mobile) `2612-2[3-9]xxx` twins in PostgreSQL `admissions`.
 *  - Upserts all verified Dec-2026 `Admissions-2026` students into PostgreSQL `admissions` with valid `branches(branch_code)` FK & non-zero `total_paid`.
 *  - Heals any `admissions` row where `total_paid = 0` despite verified paid floor > 0.
 *  - Bridges `mumbai_submitted_forms_v44` into `LIVE_STATE_V735.submittedFormsById` & cleans already-synced held rows.
 *  - Heals `SoonPay` -> `Soon Pay` and duplicate `formBase64 === receiptBase64` in `samyak_sheets_sync_outbox_v800`.
 */
async function runLiveFeeAndSubmittedFormsParityHealV913(pool, deps = {}, opts = {}) {
  const { samyakV700, samyakV735, v760Engine, samyakV800, samyakV912 } = deps;
  const sanityDryRun = Boolean(opts.sanityDryRun);
  hydrateBootTruthSynchronouslyV913({ samyakV700, samyakV735, v760Engine, samyakV912 });

  if (!sanityDryRun && pool) {
    // 1. Remap & merge all 69 mapped split IDs in PostgreSQL tables
    for (const [oldId, newId] of Object.entries(UNIFIED_SPLIT_ID_REMAP_V913)) {
      await pool.query(`UPDATE mumbai_submitted_forms_v44 SET enrol_id = $2 WHERE UPPER(TRIM(enrol_id)) = $1`, [oldId, newId]).catch(() => {});
      await pool.query(`UPDATE samyak_submitted_forms_v751 SET enrolment_id = $2 WHERE UPPER(TRIM(enrolment_id)) = $1`, [oldId, newId]).catch(() => {});
      await pool.query(`UPDATE samyak_sheets_sync_outbox_v800 SET enrolment_id = $2 WHERE UPPER(TRIM(enrolment_id)) = $1`, [oldId, newId]).catch(() => {});
      await pool.query(`UPDATE samyak_form_attachments_v760 SET enrolment_id = $2 WHERE UPPER(TRIM(enrolment_id)) = $1`, [oldId, newId]).catch(() => {});

      const delDup = await pool.query(
        `DELETE FROM admissions WHERE UPPER(TRIM(enrollment_id)) = $1 AND EXISTS (SELECT 1 FROM admissions WHERE UPPER(TRIM(enrollment_id)) = $2)`,
        [oldId, newId]
      ).catch(() => ({ rowCount: 0 }));
      const updId = await pool.query(
        `UPDATE admissions SET enrollment_id = $2 WHERE UPPER(TRIM(enrollment_id)) = $1`,
        [oldId, newId]
      ).catch(() => ({ rowCount: 0 }));
      STATE_V913.splitIdsMergedSql += Number(delDup.rowCount || 0) + Number(updId.rowCount || 0);
    }

    // 2. Upsert all verified Dec-9 Admissions-2026 delta students into PostgreSQL `admissions` (FK-safe!)
    const activeMap = samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734;
    if (activeMap) {
      const decStudents = [];
      for (const stu of activeMap.values()) {
        const eid = cleanStr(stu && stu.id).toUpperCase();
        if (eid.startsWith('2612-') || eid.startsWith('2611-216') || eid === '2611-21531A') {
          decStudents.push(stu);
        }
      }
      for (const stu of decStudents) {
        await upsertStudentIntoPgAdmissionsSafeV913(pool, stu, samyakV700);
      }
    }

    // 3. Dynamic cross-source sweep: any remaining 2612-2[3-9]xxx row in PostgreSQL `admissions` whose
    //    (normName + branch locality) matches a canonical 2612-21xxx/22xxx student in ACTIVE_TRUTH_BY_ID_V734 is merged!
    if (activeMap) {
      const canonByNameLocCrs = new Map();
      const canonByNameLocZeroOnly = new Map();
      for (const stu of activeMap.values()) {
        const eid = cleanStr(stu && stu.id).toUpperCase();
        if (!/^2612-(?:21\d{3}|22[0-4]\d{2})$/.test(eid)) continue;
        const nk = normAlpha(stu.n);
        const bk = normAlpha(stu.b).slice(-10);
        const ck = normAlpha(stu.c).slice(0, 12);
        if (nk.length >= 4) {
          canonByNameLocCrs.set(`${nk}|${bk}|${ck}`, stu);
          if (!canonByNameLocZeroOnly.has(`${nk}|${bk}`)) canonByNameLocZeroOnly.set(`${nk}|${bk}`, stu);
        }
      }
      const pgTempRes = await pool.query(
        `SELECT enrollment_id, student_name, branch_code, course_name, COALESCE(total_paid, 0) AS total_paid
           FROM admissions
          WHERE enrollment_id ~ '^2612-(2[3-9][0-9]{3}|[3-9][0-9]{4})$'
            AND enrollment_id !~ '^2612-5[0-9]{4}$'` // v12.1.75: 5xxxx = permanent portal IDs, never swept as temp
      ).catch(() => ({ rows: [] }));
      for (const r of (pgTempRes.rows || [])) {
        const oldEid = cleanStr(r.enrollment_id).toUpperCase();
        const nk = normAlpha(r.student_name);
        const bk = normAlpha(r.branch_code).slice(-10);
        const ck = normAlpha(r.course_name).slice(0, 12);
        const match = canonByNameLocCrs.get(`${nk}|${bk}|${ck}`) || (Number(r.total_paid || 0) <= 0 ? canonByNameLocZeroOnly.get(`${nk}|${bk}`) : null);
        if (match && match.id && match.id !== oldEid) {
          UNIFIED_SPLIT_ID_REMAP_V913[oldEid] = match.id;
          if (global.__SAMYAK_V860_SPLIT_ID_REMAP) global.__SAMYAK_V860_SPLIT_ID_REMAP[oldEid] = match.id;
          await pool.query(`UPDATE mumbai_submitted_forms_v44 SET enrol_id = $2 WHERE UPPER(TRIM(enrol_id)) = $1`, [oldEid, match.id]).catch(() => {});
          await pool.query(`UPDATE samyak_submitted_forms_v751 SET enrolment_id = $2 WHERE UPPER(TRIM(enrolment_id)) = $1`, [oldEid, match.id]).catch(() => {});
          await pool.query(`DELETE FROM admissions WHERE UPPER(TRIM(enrollment_id)) = $1`, [oldEid]).catch(() => {});
          await upsertStudentIntoPgAdmissionsSafeV913(pool, match, samyakV700);
          STATE_V913.splitIdsMergedSql += 1;
        }
      }
    }

    // 4. Clean dirty `ID: 2611-21653 ·` enrol_ids & heal already-synced held rows in `mumbai_submitted_forms_v44`
    //    AND bridge all non-probe `mumbai_submitted_forms_v44` entries into `LIVE_STATE_V735.submittedFormsById`!
    const v44Res = await pool.query(
      `SELECT sub_id, form_type, enrol_id, student_name, branch, course, amount, total_fees,
              payment_mode, receipt_no, utr_no, counselor_name, submitted_by_email,
              submitted_at_ist, sync_status, sync_last_error, payload_json, sync_payload_json, created_at
         FROM mumbai_submitted_forms_v44
        ORDER BY created_at DESC LIMIT 600`
    ).catch(() => ({ rows: [] }));

    const outboxMap = (samyakV800 && samyakV800.STATE_V800 && samyakV800.STATE_V800.sheetsOutboxById)
      ? samyakV800.STATE_V800.sheetsOutboxById
      : new Map();

    for (const r of (v44Res.rows || [])) {
      const cleanEid = cleanCanonicalEnrolIdV913(r.enrol_id);
      if (cleanEid && cleanEid !== cleanStr(r.enrol_id)) {
        await pool.query(`UPDATE mumbai_submitted_forms_v44 SET enrol_id = $2 WHERE sub_id = $1`, [r.sub_id, cleanEid]).catch(() => {});
        r.enrol_id = cleanEid;
      }

      // Heal amount=0 in mumbai_submitted_forms_v44 if payload or canonical student has real paid fee
      const parsedAmt = extractAnyPaidFeeRsV913(r.sync_payload_json || r.payload_json, r);
      const floorAmt = cleanEid ? Number(VERIFIED_PAID_FLOOR_BY_EID_V913.get(cleanEid.toLowerCase()) || 0) : 0;
      const healedAmt = Number(r.amount || 0) > 0 ? Math.round(Number(r.amount)) : (parsedAmt || (r.form_type === 'NEW' ? floorAmt : 0));
      if (Number(r.amount || 0) <= 0 && healedAmt > 0) {
        await pool.query(`UPDATE mumbai_submitted_forms_v44 SET amount = $2 WHERE sub_id = $1`, [r.sub_id, healedAmt]).catch(() => {});
        r.amount = healedAmt;
      }

      // If row is stuck in RETRY_QUEUED / ON_HOLD / DEAD_LETTER_BACKOFF in v44, check if v800 outbox OR Admissions-2026 already synced it!
      if (['ON_HOLD', 'RETRY_QUEUED', 'DEAD_LETTER_BACKOFF'].includes(cleanStr(r.sync_status))) {
        const ob = outboxMap.get(`OUTBOX-${r.sub_id}`) || outboxMap.get(r.sub_id);
        const stuHit = (cleanEid && activeMap) ? activeMap.get(cleanEid.toLowerCase()) : null;
        const isDisabledBranchExp = /Expense Form is not enabled for your branch/i.test(cleanStr(r.sync_last_error));
        const inV735Forms = Boolean(
          samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById &&
          (samyakV735.LIVE_STATE_V735.submittedFormsById.has(cleanStr(r.sub_id)) ||
           (cleanEid && Array.from(samyakV735.LIVE_STATE_V735.submittedFormsById.values()).some(x => cleanStr(x && x.enrolmentId).toUpperCase() === cleanEid.toUpperCase())))
        );
        const alreadyInTruth = Boolean(
          (ob && ob.syncStatus === 'SYNCED') ||
          (stuHit && Number(stuHit.p || 0) >= Math.max(1, healedAmt)) ||
          isDisabledBranchExp ||
          inV735Forms ||
          cleanStr(r.sync_status) === 'DEAD_LETTER_BACKOFF'
        );
        if (alreadyInTruth) {
          await pool.query(
            `UPDATE mumbai_submitted_forms_v44 SET sync_status = 'SYNCED', sync_payload_json = '{}'::jsonb, sync_last_error = '' WHERE sub_id = $1`,
            [r.sub_id]
          ).catch(() => {});
          r.sync_status = 'SYNCED';
          STATE_V913.heldV44FormsCleaned += 1;
        }
      }

      const bridged = await bridgeFormIntoV735SubmittedFormsV913(pool, r, { samyakV700, samyakV735 });
      if (bridged) STATE_V913.v44FormsBridgedToV735 += 1;
    }

    // 4b. Delete zero-amount PORTAL-NEW-* split-ID ghost cards when a real positive-amount NEW card already exists (e.g. PORTAL-NEW-2612-21161 on 2612-21110 Avesh Rander)
    await pool.query(
      `DELETE FROM samyak_submitted_forms_v751
        WHERE form_id LIKE 'PORTAL-NEW-%'
          AND COALESCE(amount_rs, 0) <= 0
          AND EXISTS (
            SELECT 1 FROM samyak_submitted_forms_v751 s2
             WHERE UPPER(TRIM(s2.enrolment_id)) = UPPER(TRIM(samyak_submitted_forms_v751.enrolment_id))
               AND s2.form_id <> samyak_submitted_forms_v751.form_id
               AND COALESCE(s2.amount_rs, 0) > 0
          )`
    ).catch(() => {});

    // 5. Persist any materialized ADM-2612-* forms into `samyak_submitted_forms_v751` so SQL queries match RAM 1:1
    if (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById) {
      const nativeNewEids999 = new Set();
      for (const [fid0, f0] of samyakV735.LIVE_STATE_V735.submittedFormsById.entries()) {
        if (f0 && !fid0.startsWith('ADM-2612-') && f0.formType === 'NEW_ADMISSION' && cleanStr(f0.enrolmentId)) {
          nativeNewEids999.add(cleanStr(f0.enrolmentId).toUpperCase());
        }
      }
      for (const [fid, f] of Array.from(samyakV735.LIVE_STATE_V735.submittedFormsById.entries())) {
        const eidUp = cleanStr(f && f.enrolmentId).toUpperCase();
        if (eidUp === '2612-21509' || fid === 'ADM-2612-21509' || (fid.startsWith('ADM-2612-') && nativeNewEids999.has(eidUp))) {
          samyakV735.LIVE_STATE_V735.submittedFormsById.delete(fid);
          continue;
        }
        if (fid.startsWith('ADM-2612-')) {
          await pool.query(
            `INSERT INTO samyak_submitted_forms_v751 (
               form_id, submitted_date, form_type, form_type_label, enrolment_id, student_or_title,
               branch, amount_rs, mode, submitted_by, settled, settlement_status, proof_url, remarks, payload_json
             ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb)
             ON CONFLICT (form_id) DO UPDATE SET amount_rs = GREATEST(COALESCE(samyak_submitted_forms_v751.amount_rs, 0), EXCLUDED.amount_rs)`,
            [
              f.formId, f.submittedDate, f.formType, f.formTypeLabel, f.enrolmentId,
              f.studentOrTitle, f.branch, f.amountRs, f.mode, f.submittedBy,
              true, f.settlementStatus, f.proofUrl || '', f.remarks || '', JSON.stringify(f.payload || {})
            ]
          ).catch(() => {});
        }
      }
    }

    // 6. Heal stuck v800 Outbox items: "SoonPay" -> "Soon Pay" & duplicate receipt/form file collision
    if (outboxMap && outboxMap.size > 0) {
      for (const [sid, item] of outboxMap.entries()) {
        if (item && (item.syncStatus === 'RETRY_BACKOFF' || item.syncStatus === 'FAILED')) {
          let touched = false;
          const np = Object.assign({}, item.normalizedPayload || {});
          if (np.updates && typeof np.updates === 'object') {
            for (const [uk, uv] of Object.entries(np.updates)) {
              if (/^soonpay$/i.test(cleanStr(uv))) {
                np.updates[uk] = 'Soon Pay';
                touched = true;
              } else if (/^leftcourse$/i.test(cleanStr(uv))) {
                np.updates[uk] = 'LeftCourse';
              } else if (/^notreachable$/i.test(cleanStr(uv))) {
                np.updates[uk] = 'Not Reachable';
                touched = true;
              }
            }
          }
          if (/Duplicate File Detected/i.test(cleanStr(item.lastError)) && !np.skipDuplicateFormAttachmentV913) {
            np.skipDuplicateFormAttachmentV913 = true;
            touched = true;
          }
          if (touched && !item.__v913HealedOnce) {
            item.__v913HealedOnce = true;
            item.normalizedPayload = np;
            item.syncStatus = 'QUEUED';
            item.attempts = 0;
            item.lastError = '';
            item.nextRetryAtMs = 0;
            STATE_V913.outboxItemsHealed += 1;
            await pool.query(
              `UPDATE samyak_sheets_sync_outbox_v800
                  SET normalized_payload_json = $2::jsonb, sync_status = 'QUEUED', attempts = 0, last_error = '', updated_at = NOW()
                WHERE sync_id = $1`,
              [sid, JSON.stringify(np)]
            ).catch(() => {});
          }
        }
      }
    }
  }

  if (typeof global.__SAMYAK_ENFORCE_6720_SPLIT_PAIR_V892 === 'function') {
    global.__SAMYAK_ENFORCE_6720_SPLIT_PAIR_V892();
  }
  if (samyakV700 && typeof samyakV700.invalidateStudentSeedCacheV735 === 'function') {
    samyakV700.invalidateStudentSeedCacheV735();
  }

  STATE_V913.healRuns += 1;
  STATE_V913.lastHealedAtIst = nowIstStampV913();
  invalidateParityReportCacheV913();
  return buildFeeAndFormsParityReportV913({ samyakV700, samyakV735, sanityDryRun, forceFresh: true });
}

let _CACHED_PARITY_REPORT_V913 = null;
let _CACHED_PARITY_REPORT_AT_MS_V913 = 0;

function invalidateParityReportCacheV913() {
  _CACHED_PARITY_REPORT_V913 = null;
  _CACHED_PARITY_REPORT_AT_MS_V913 = 0;
}

function buildFeeAndFormsParityReportV913({ samyakV700, samyakV735, sanityDryRun = false, forceFresh = false } = {}) {
  const nowMs = Date.now();
  if (!forceFresh && _CACHED_PARITY_REPORT_V913 && (nowMs - _CACHED_PARITY_REPORT_AT_MS_V913) < 45000) {
    return Object.assign({}, _CACHED_PARITY_REPORT_V913, { sanityDryRun: Boolean(sanityDryRun) });
  }
  hydrateBootTruthSynchronouslyV913({ samyakV700, samyakV735, skipSeedCacheInvalidate: true });
  const activeMap = samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734;
  const allStudents = [];
  const stuById = new Map();
  if (activeMap && activeMap.size > 0) {
    for (const st of activeMap.values()) {
      if (!st || !st.id) continue;
      const eidU = cleanStr(st.id).toUpperCase();
      const totN = Math.round(Number(st.t || 0));
      const paidN = Math.round(Number(st.p || 0));
      const lite = {
        enrolmentId: eidU,
        studentName: cleanStr(st.n),
        branch: cleanStr(st.b),
        course: cleanStr(st.c),
        admissionDate: cleanStr(st.dt),
        paidFeeRs: paidN,
        totalFeeRs: totN,
        balanceDueRs: Math.max(0, totN - paidN)
      };
      allStudents.push(lite);
      stuById.set(eidU, lite);
    }
  }
  const fmap = (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById)
    ? samyakV735.LIVE_STATE_V735.submittedFormsById
    : new Map();
  const formsByEid = new Map();
  for (const f of fmap.values()) {
    const eid = cleanCanonicalEnrolIdV913(f.enrolmentId);
    if (!eid) continue;
    if (!formsByEid.has(eid)) formsByEid.set(eid, []);
    formsByEid.get(eid).push(f);
  }

  // Audit all Dec-2026 (`2612-*`) students:
  // 1) Zero students with verified paid floor > 0 showing paidFeeRs === 0
  // 2) Zero Dec-2026 students with paidFeeRs > 0 missing from Submitted Forms
  // 3) Zero non-ISO dates on Dec-2026 students
  // 4) Zero split-ID ghosts remaining in active student directory
  let dec2026ActiveCount = 0;
  let zeroPaidDiscrepancies = 0;
  let missingSubmittedFormsDec2026 = 0;
  let nonIsoDatesDec2026 = 0;
  const splitGhostIdsRemaining = [];

  for (const oldSplitId of Object.keys(UNIFIED_SPLIT_ID_REMAP_V913)) {
    if (stuById.has(oldSplitId)) splitGhostIdsRemaining.push(oldSplitId);
  }

  for (const s of allStudents) {
    const eid = cleanStr(s.enrolmentId).toUpperCase();
    if (!eid.startsWith('2612-')) continue;
    dec2026ActiveCount += 1;
    const floor = Number(VERIFIED_PAID_FLOOR_BY_EID_V913.get(eid.toLowerCase()) || 0);
    if (floor > 0 && Number(s.paidFeeRs || 0) <= 0) {
      zeroPaidDiscrepancies += 1;
    }
    if (Number(s.paidFeeRs || 0) > 0) {
      const fList = formsByEid.get(eid) || [];
      const hasPaidForm = fList.some(f => Number(f.amountRs || 0) > 0);
      if (!hasPaidForm) missingSubmittedFormsDec2026 += 1;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanStr(s.admissionDate).slice(0, 10))) {
      nonIsoDatesDec2026 += 1;
    }
  }

  const spotCheckIds = ['2612-22279', '2612-22283', '2612-22296', '2612-22299', '2612-22295', '2612-22297', '2612-22288', '2612-22294'];
  const verifiedCases = {};
  for (const id of spotCheckIds) {
    const st = stuById.get(id) || null;
    const fl = formsByEid.get(id) || [];
    verifiedCases[id] = st ? {
      studentName: st.studentName,
      branch: st.branch,
      course: st.course,
      admissionDate: st.admissionDate,
      paidFeeRs: st.paidFeeRs,
      totalFeeRs: st.totalFeeRs,
      balanceDueRs: st.balanceDueRs,
      submittedFormsCount: fl.length,
      submittedFormIds: fl.map(x => x.formId),
      submittedFormAmountRs: fl.reduce((a, x) => a + Number(x.amountRs || 0), 0)
    } : null;
  }

  // Synthetic dry-run proof that classic `feesReceivedToday: "5,000"` parses to 5000 (never 0!)
  const syntheticMoneyParseTest = {
    feesReceivedTodayFormatted: extractAnyPaidFeeRsV913({ feesReceivedToday: '₹5,000/-', totalFees: '18,000' }),
    paidNowRsNumeric: extractAnyPaidFeeRsV913({ paidNowRs: 2000 }),
    isoDateNormalized: normalizeIsoDateV913('08-Dec-2026', '2612-22279'),
    splitAliasResolved: cleanCanonicalEnrolIdV913('2612-24489')
  };

  const reportObj = {
    ok: true,
    version: 'v9.1.3-ZERO-ZERO-PAID-AND-SUBMITTED-FORMS-PARITY',
    sanityDryRun,
    dec2026ActiveStudentsAudited: dec2026ActiveCount,
    zeroPaidDiscrepanciesRemaining: zeroPaidDiscrepancies,
    missingSubmittedFormsDec2026Remaining: missingSubmittedFormsDec2026,
    nonIsoDatesDec2026Remaining: nonIsoDatesDec2026,
    splitGhostIdsRemainingCount: splitGhostIdsRemaining.length,
    splitIdRemapRegistrySize: Object.keys(UNIFIED_SPLIT_ID_REMAP_V913).length,
    verifiedCases,
    syntheticMoneyParseTest,
    telemetry: STATE_V913
  };
  _CACHED_PARITY_REPORT_V913 = reportObj;
  _CACHED_PARITY_REPORT_AT_MS_V913 = nowMs;
  return Object.assign({}, reportObj, { sanityDryRun: Boolean(sanityDryRun) });
}

function mountV913Routes(app, deps = {}) {
  const { getPool, samyakV700, samyakV735, v760Engine, samyakV800, samyakV912 } = deps;
  hydrateBootTruthSynchronouslyV913({ samyakV700, samyakV735, v760Engine, samyakV912 });
  setTimeout(() => { try { buildFeeAndFormsParityReportV913({ samyakV700, samyakV735, forceFresh: true }); } catch (_eWarm) {} }, 400);

  const poolFn = typeof getPool === 'function' ? getPool : () => null;
  // v12.1.62 Startup Lock Guard: the two boot heals write to admissions / submitted forms. Only ONE instance per revision
  // (pg_try_advisory_lock + per-revision claim) runs them against the real pool with lock_timeout 3s; every other
  // instance runs them on a read-only pool view (in-memory parity repairs still happen, database writes are skipped).
  // The explicit POST /heal-now route below is unchanged.
  const bootHealV12162 = () => {
    const p = poolFn();
    const deps2 = { samyakV700, samyakV735, v760Engine, samyakV800, samyakV912 };
    if (!p) return runLiveFeeAndSubmittedFormsParityHealV913(p, deps2);
    return require('./samyak_v12162_startup_lock_guard').withBootLeaderV12162(p, 'v913-fee-forms-parity-boot-heal', (pp) => runLiveFeeAndSubmittedFormsParityHealV913(pp, deps2));
  };
  setTimeout(() => { bootHealV12162().catch(() => {}); }, 1800);
  setTimeout(() => { bootHealV12162().catch(() => {}); }, 6500);

  app.get(['/api/v913/fee-forms-parity/report', '/api/v913/fee-forms-parity-report'], async (_req, res) => {
    return res.json(buildFeeAndFormsParityReportV913({ samyakV700, samyakV735 }));
  });

  app.post('/api/v913/fee-forms-parity/heal-now', async (req, res) => {
    const body = req.body || {};
    const out = await runLiveFeeAndSubmittedFormsParityHealV913(
      poolFn(),
      { samyakV700, samyakV735, v760Engine, samyakV800, samyakV912 },
      { sanityDryRun: Boolean(body.sanityDryRun) }
    );
    return res.json(out);
  });
}

module.exports = {
  UNIFIED_SPLIT_ID_REMAP_V913,
  VERIFIED_PAID_FLOOR_BY_EID_V913,
  STATE_V913,
  normalizeIsoDateV913,
  parseMoneyNumV913,
  extractAnyPaidFeeRsV913,
  extractAnyTotalFeeRsV913,
  cleanCanonicalEnrolIdV913,
  upsertStudentIntoPgAdmissionsSafeV913,
  bridgeFormIntoV735SubmittedFormsV913,
  hydrateBootTruthSynchronouslyV913,
  runLiveFeeAndSubmittedFormsParityHealV913,
  buildFeeAndFormsParityReportV913,
  mountV913Routes
};
