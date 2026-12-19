'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.66 (Gate 185) — Two worlds, masters, Franchise filters, Partner Support, governance
 * ============================================================================
 *  Track 1  Two-world separation: Partner Master never holds a Brand-Owned / FOCO / Head Office row (DB trigger +
 *           one archived removal); Partner / Franchise APIs never return one (response guard). 35 unclassified branch
 *           rows cleaned in 3 reversible buckets (alias → ALIAS_MERGED, active partner / HO, no activity → CLOSED);
 *           ownership_type is preserved, so Brand-Owned revenue and active students cannot move. Every change is in
 *           branch_classification_audit with 1-click undo (CMD).
 *  Track 2  Strict masters: 9 expense heads, 5 bank accounts (old spellings auto-map), proof / UTR from ₹1 at submit.
 *  Track 3  Franchise R98 (12 lead sources, multi-select), R99 (5 owners; multi-select only Dev / Komal / admins),
 *           Lead → Visit % and Visit → Admission %, lead SLA board (10:00–19:30 IST quiet hours for any AI call / WA).
 *  Track 4  Partner Support tickets get an owner task (Girish + Priyanka, 2-way with Tasks) and appear in Approvals;
 *           royalty 10th → flag Girish & CMD, 15th → hold Certificates & Support (billed and unpaid only; CMD override).
 *  Track 5  Guided action e-mails (outbox with "Open directly" + "Show me how"), CMD Away Mode P0 alert,
 *           Due Desk 3rd promise-to-pay flag.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const branchMaster = require('./samyak_v12163_branch_master');

const VER_V12166 = 'v12.1.66';
const MIG_DIR_V12166 = path.join(__dirname, '..', 'migrations', 'v12166');
const MIG_FILE_V12166 = '001_two_worlds_masters_partner_support.sql';
const RELEASE_LOCK_KEY_V12166 = 912166001;
const PORTAL_URL_V12166 = 'https://portal.samyakinfotech.com';

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function normKey(v) { return cleanLow(v).replace(/[^a-z0-9]+/g, ''); }
function istNow() { return `${new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19)} IST`; }
function istYmd(ms) { return new Date(Number(ms == null ? Date.now() : ms) + 19800000).toISOString().slice(0, 10); }
function rs(n) { return `₹${Math.round(num(n)).toLocaleString('en-IN')}`; }
function readSqlV12166() { return fs.readFileSync(path.join(MIG_DIR_V12166, MIG_FILE_V12166), 'utf8'); }
function cmdEmailV12166() {
  const env = cleanLow(process.env.CMD_EMAIL);
  if (env.includes('@')) return env;
  try { return require('./samyak_v12162_release_engine').cmdEmailV12162(); } catch (_e) { return ''; }
}

// ---------------------------------------------------------------------------
// Track 2 masters (strict dropdowns; aliases map old spellings)
// ---------------------------------------------------------------------------
const EXPENSE_CATEGORIES_V12166 = Object.freeze([
  { name: 'Mobile Recharge', aliases: ['mobile', 'recharge', 'mobile bill', 'phone recharge', 'sim recharge'] },
  { name: 'Cleaner / Office Boy Salary', aliases: ['cleaner', 'office boy', 'office boy salary', 'cleaner salary', 'peon', 'safai', 'housekeeping'] },
  { name: 'Printing / Stationery', aliases: ['printing', 'stationery', 'stationary', 'print', 'xerox', 'photocopy', 'printing stationery'] },
  { name: 'Utility Items', aliases: ['utility', 'utilities', 'utility item', 'office items', 'misc items'] },
  { name: 'Water', aliases: ['water', 'water bottle', 'water jar', 'drinking water', 'pani'] },
  { name: 'Electricity / Internet', aliases: ['electricity', 'internet', 'wifi', 'wi-fi', 'broadband', 'light bill', 'electricity bill', 'electricity internet'] },
  { name: 'Reward', aliases: ['reward', 'rewards', 'incentive', 'prize', 'gift'] },
  { name: 'Fees Refund', aliases: ['refund', 'fee refund', 'fees refund', 'student refund'] },
  { name: 'Conveyance / Travel', aliases: ['conveyance', 'travel', 'transport', 'petrol', 'fuel', 'auto', 'cab', 'bus fare', 'travelling'] }
]);
const BANK_ACCOUNTS_V12166 = Object.freeze([
  { name: 'IDFC FIRST Bank', aliases: ['idfc', 'idfc bank', 'idfc first', 'idfc bank deposit', 'idfc first bank'] },
  { name: 'ICICI Bank', aliases: ['icici', 'icici bank', 'icici bank deposit'] },
  { name: 'Axis Bank', aliases: ['axis', 'axis bank', 'axis bank deposit'] },
  { name: 'HDFC Bank', aliases: ['hdfc', 'hdfc bank', 'hdfc bank deposit'] },
  { name: 'Razorpay', aliases: ['razorpay', 'razor pay', 'rzp', 'razorpay link', 'razorpay settlement'] }
]);
function masterLookupV12166(list) {
  const m = new Map();
  for (const it of list) { m.set(normKey(it.name), it.name); for (const a of it.aliases) m.set(normKey(a), it.name); }
  return m;
}
const EXPENSE_IDX_V12166 = masterLookupV12166(EXPENSE_CATEGORIES_V12166);
const BANK_IDX_V12166 = masterLookupV12166(BANK_ACCOUNTS_V12166);
/** "Electricity/Internet" → "Electricity / Internet"; unknown → null (never guessed). */
function canonicalExpenseCategoryV12166(raw) { const k = normKey(raw); return k ? (EXPENSE_IDX_V12166.get(k) || null) : null; }
function canonicalBankV12166(raw) {
  const k = normKey(raw);
  if (!k) return null;
  if (BANK_IDX_V12166.has(k)) return BANK_IDX_V12166.get(k);
  for (const it of BANK_ACCOUNTS_V12166) if (k.startsWith(normKey(it.aliases[0]))) return it.name; // "IDFC Bank Deposit (CDM)" → IDFC FIRST Bank
  return null;
}

const EXPENSE_FORMS_V12166 = Object.freeze(['CENTER_EXPENSE', 'EXPENSE', 'HUB_EXPENSE']);
const SETTLEMENT_FORMS_V12166 = Object.freeze(['CASH_SETTLEMENT', 'EXPENSE_SETTLEMENT']);
const PROOF_FIELDS_V12166 = Object.freeze(['billOrSlipDataUrl', 'proofDataUrl', 'proofUrl', 'proof', 'billPhoto', 'billDataUrl', 'receiptPhoto', 'attachment', 'attachmentDataUrl',
  'screenshot', 'screenshotDataUrl', 'proof_gcs_path', 'proofGcsPath', 'fileDataUrl', 'billImage', 'slipPhoto']);
function hasProofAttachmentV12166(p) {
  for (const f of PROOF_FIELDS_V12166) {
    const v = p && p[f];
    if (typeof v === 'string' && (/^data:[a-z]+\/[a-z0-9.+-]+;base64,/i.test(v) || /^(gs|https?):\/\//i.test(v))) return true;
  }
  if (Array.isArray(p && p.attachments) && p.attachments.some((a) => a && (cleanStr(a.dataUrl || a.url || a.gcsPath)))) return true;
  // The portal forms send every attachment slot as payload.<slot>DataUrl (e.g. billOrSlipDataUrl).
  for (const [k, v] of Object.entries(p || {})) if (/DataUrl$/i.test(k) && typeof v === 'string' && /^data:[a-z]+\/[a-z0-9.+-]+;base64,/i.test(v)) return true;
  return false;
}
function isBankDepositSettlementV12166(p) {
  return /bank/i.test(cleanStr(p && p.settlementChannel)) || /bank deposit|official bank/i.test(cleanStr(p && p.custodianOrBank)) || Boolean(cleanStr(p && p.depositBank));
}
/**
 * Pure — the submit-time rules for expense and bank-deposit forms. Returns { ok, normalized } or
 * { ok:false, status:400, code, field, error } with a plain Hinglish message. Valid forms post immediately (Flag-Never-Hold).
 */
function validateMastersSubmitV12166(formType, payload) {
  const ft = cleanStr(formType).toUpperCase();
  const p = payload || {};
  const normalized = {};
  const amount = num(String(p.paidNowRs != null ? p.paidNowRs : (p.amountRs != null ? p.amountRs : p.amount)).replace(/[₹,\s]/g, ''));
  const ref = cleanStr(p.utrOrReceiptNo || p.utr || p.utrNumber || p.billNo || p.invoiceNo);
  const fail = (code, field, error) => ({ ok: false, status: 400, code, field, error });
  if (EXPENSE_FORMS_V12166.includes(ft)) {
    const raw = cleanStr(p.expenseCategory || p.expenseHead || p.expenseType || p.category);
    if (raw) {
      const c = canonicalExpenseCategoryV12166(raw);
      if (!c) return fail('EXPENSE_HEAD_NOT_IN_MASTER_V12166', 'expenseCategory', `"${raw}" expense head list mein nahi hai. Dropdown se 9 mein se ek chuniye (jaise Mobile Recharge, Water, Conveyance / Travel).`);
      normalized.expenseCategory = c;
    }
    if (amount >= 1 && ref.length < 3 && !hasProofAttachmentV12166(p)) {
      return fail('PROOF_REQUIRED_FROM_RS1_V12166', 'utrOrReceiptNo', `₹${Math.round(amount).toLocaleString('en-IN')} ke kharche ke liye bill ki photo ya Bill / UTR number zaroori hai. Photo lagaiye ya number likhiye — phir form turant live ho jayega.`);
    }
  }
  if (SETTLEMENT_FORMS_V12166.includes(ft) && isBankDepositSettlementV12166(p)) {
    const rawBank = cleanStr(p.depositBank || p.bankAccount || p.bankName);
    const bank = canonicalBankV12166(rawBank);
    if (!bank) return fail('BANK_ACCOUNT_REQUIRED_V12166', 'depositBank', rawBank
      ? `"${rawBank}" hamara official bank account nahi hai. IDFC FIRST Bank, ICICI Bank, Axis Bank, HDFC Bank ya Razorpay mein se chuniye.`
      : 'Bank deposit ke liye bank account chuniye: IDFC FIRST Bank, ICICI Bank, Axis Bank, HDFC Bank ya Razorpay.');
    normalized.depositBank = bank;
    if (amount >= 1 && ref.length < 3 && !hasProofAttachmentV12166(p)) {
      return fail('PROOF_REQUIRED_FROM_RS1_V12166', 'utrOrReceiptNo', 'Deposit slip ka number / UTR ya slip ki photo zaroori hai (₹1 se upar har deposit).');
    }
  }
  return { ok: true, normalized };
}

/** Middleware on POST /api/v735/forms/submit: rejects bad heads / banks / missing proof, normalises old spellings in place. */
function createMastersSubmitGuardV12166() {
  return function mastersSubmitGuardV12166(req, res, next) {
    if (req.method !== 'POST' || req.path !== '/api/v735/forms/submit') return next();
    try {
      const body = req.body || {};
      const payload = body.payload && typeof body.payload === 'object' ? body.payload : body;
      const formType = cleanStr(body.formType || payload.formType).toUpperCase();
      if (!EXPENSE_FORMS_V12166.includes(formType) && !SETTLEMENT_FORMS_V12166.includes(formType)) return next();
      const r = validateMastersSubmitV12166(formType, payload);
      if (!r.ok) { res.setHeader('Cache-Control', 'no-store'); return res.status(400).json({ ok: false, code: r.code, field: r.field, error: r.error }); }
      Object.assign(payload, r.normalized);
      return next();
    } catch (_e) { return next(); }
  };
}

// ---------------------------------------------------------------------------
// Track 3 — Franchise lead sources (R98) and owners (R99)
// ---------------------------------------------------------------------------
const FRANCHISE_SOURCES_V12166 = Object.freeze([
  { name: 'AshokFBLeads', keys: ['ashokfbleads', 'ashokfb'] },
  { name: 'FI Expo', keys: ['fiexpo', 'fiexpodl2026', 'delhiexpo', 'franchiseindiaexpo'] },
  { name: 'FSE', keys: ['fse'] },
  { name: 'FA Data', keys: ['fadata', 'fa'] },
  { name: 'Franchise Apply', keys: ['franchiseapply'] },
  { name: 'Rocking Events', keys: ['rockingevents', 'rocking'] },
  { name: 'FB Ads', keys: ['fbads', 'facebook', 'meta', 'metaads', 'metafranchiseads', 'fb', 'instagram', 'instagramads', 'paidads'] },
  { name: 'Investor Self', keys: ['investorself', 'offlineinvestorself'] },
  { name: 'LinkedIn FI Expo DL 2026', keys: ['linkedinfiexpodl2026', 'linkedin'] },
  { name: 'Self Generate', keys: ['selfgenerate'] },
  { name: 'Franchise Circle', keys: ['franchisecircle'] },
  { name: 'Franchise Discovery', keys: ['franchisediscovery'] }
]);
const OTHER_SOURCE_V12166 = 'Other sources';
function franchiseSourceOfV12166(raw) {
  const k = normKey(raw);
  if (!k) return OTHER_SOURCE_V12166;
  for (const s of FRANCHISE_SOURCES_V12166) if (s.keys.includes(k)) return s.name;
  return OTHER_SOURCE_V12166;
}
/** Same mapping in SQL (values are constants, never user input). */
function franchiseSourceSqlV12166() {
  const k = `regexp_replace(LOWER(COALESCE(source,'')), '[^a-z0-9]+', '', 'g')`;
  const whens = FRANCHISE_SOURCES_V12166.map((s) => `WHEN ${k} IN (${s.keys.map((x) => `'${x.replace(/'/g, '')}'`).join(', ')}) THEN '${s.name.replace(/'/g, '')}'`).join(' ');
  return `(CASE ${whens} ELSE '${OTHER_SOURCE_V12166}' END)`;
}
const FRANCHISE_OWNERS_V12166 = Object.freeze(['Dev Rathore', 'Gautam Jain', 'Komal Rathore', 'Shilpa Goyal', 'Karan Singh']);
/** R99: the owner filter lists the 5 BDMs (+ Unassigned); only Dev, Komal and admins may pick several at once. */
function ownerFilterPolicyV12166(acl) {
  const a = acl || {};
  return { multi: Boolean(a.canViewAllOwners || a.canBulkManage), options: FRANCHISE_OWNERS_V12166.slice() };
}

// ---------------------------------------------------------------------------
// Track 3 — conversion metrics + lead SLA board
// ---------------------------------------------------------------------------
function pct(a, b) { return b > 0 ? Math.round((a / b) * 1000) / 10 : 0; }
function conversionMetricsV12166(c) {
  const leads = num(c && c.leads); const visits = num(c && c.visits); const admissions = num(c && c.admissions); const visitAdmissions = num(c && c.visitAdmissions);
  return { leads, visits, admissions, leadToVisitPct: pct(visits, leads), visitToAdmissionPct: pct(visitAdmissions, visits), leadToAdmissionPct: pct(admissions, leads) };
}
/** AI calls and automatic WhatsApp only between 10:00 and 19:30 IST. */
function isQuietHoursOkV12166(ms) {
  const d = new Date(Number(ms) + 19800000); const mins = d.getUTCHours() * 60 + d.getUTCMinutes();
  return mins >= 600 && mins < 1170;
}
/** Working minutes (Mon–Sat, 10:00–19:30 IST) between two instants. */
function workingMinutesBetweenV12166(fromMs, toMs) {
  let t = Number(fromMs); const end = Number(toMs);
  if (!(end > t)) return 0;
  let mins = 0;
  for (let guard = 0; t < end && guard < 20000; guard += 1, t += 60000 * 5) {
    const d = new Date(t + 19800000);
    if (d.getUTCDay() !== 0 && isQuietHoursOkV12166(t)) mins += Math.min(5, (end - t) / 60000);
  }
  return Math.round(mins);
}
/**
 * Lead SLA plan: untouched 4 working hours (or since 12 PM for morning leads) → hand over to the 2nd counsellor;
 * untouched 4 more working hours → AI follow-up call, only inside quiet hours.
 */
function slaPlanV12166(lead, nowMs) {
  const created = Date.parse(lead && lead.createdAt);
  if (!Number.isFinite(created) || (lead && lead.touched)) return { state: 'OK' };
  const wm = workingMinutesBetweenV12166(created, nowMs);
  const noonCut = (() => { const d = new Date(created + 19800000); return d.getUTCHours() < 12 && istYmd(created) < istYmd(nowMs); })();
  if (wm >= 480) return { state: 'AI_FOLLOW_UP', workingMinutes: wm, canCallNow: isQuietHoursOkV12166(nowMs), action: 'Bolna AI follow-up call (quiet hours 10:00–19:30 IST)' };
  if (wm >= 240 || noonCut) return { state: 'HANDOVER', workingMinutes: wm, action: 'Hand over to the 2nd counsellor of the branch' };
  return { state: 'WITHIN_SLA', workingMinutes: wm };
}

// ---------------------------------------------------------------------------
// Track 1 — branch cleanup planner (pure)
// ---------------------------------------------------------------------------
/** Legacy codes that are spellings of one active centre (verified 17-Dec-2026: one centre per locality). */
const BRANCH_ALIAS_MAP_V12166 = Object.freeze({
  PREETV_DELHI: 'DL_DELHI_PREET_VIHAR',
  PUNE_VIMAN_NAGAR: 'MH_PUNE_VIMAN_NAGAR',
  KOTHAPET_HYDERABAD: 'TG_HYDERABAD_KOTHAPET',
  SARDARSHAHAR_CHURU: 'RJ_CHURU_SARDAR_SHAHAR',
  NMKTHNA: 'RJ_NEEM_KA_THANA_ABHAY_COLONY',
  INDORE_VN: 'MP_INDORE_VIJAY_NAGAR',
  CHENNAI: 'TN_CHENNAI_T_NAGAR',
  BHARATPUR: 'RJ_BHARATPUR_KRISHNA_NAGAR'
});
const RETIRED_STATUSES_V12166 = Object.freeze(['CLOSED', 'ALIAS_MERGED']);
/**
 * rows: [{ branch_code, branch_name, ownership_type, status, canonical_branch, activity90, staff }]
 * ctx:  { canon: Map(code → { status, ownership_type }), partnerActive: Map(lower name → 'FRANCHISE' | 'HO') }
 * → [{ code, name, bucket, after: { status, ownership_type }, aliasOf, reason }] | bucket 'LEAVE' (still needs a person)
 */
function planBranchCleanupV12166(rows, ctx) {
  const out = [];
  const canon = (ctx && ctx.canon) || new Map();
  const partnerActive = (ctx && ctx.partnerActive) || new Map();
  for (const r of rows || []) {
    if (cleanStr(r.ownership_type)) continue; // only the unclassified rows
    const code = cleanStr(r.branch_code); const name = cleanStr(r.branch_name);
    const before = { status: cleanStr(r.status) || null, ownership_type: cleanStr(r.ownership_type) || null, canonical_branch: cleanStr(r.canonical_branch) || null };
    const target = BRANCH_ALIAS_MAP_V12166[code];
    const tc = target ? canon.get(target) : null;
    if (tc && cleanStr(tc.status).toUpperCase() === 'ACTIVE') {
      out.push({ code, name, bucket: 'ALIAS', before, after: { status: 'ALIAS_MERGED', ownership_type: before.ownership_type }, aliasOf: target,
        reason: `Old spelling of ${tc.branch_name || target}; old records still open, hidden from new-entry lists` });
      continue;
    }
    const pa = partnerActive.get(cleanLow(name)) || partnerActive.get(cleanLow(code));
    if (pa) {
      out.push({ code, name, bucket: 'ACTIVE_PARTNER_HO', before, after: { status: 'ACTIVE', ownership_type: pa }, reason: `Active in Partner Master as ${pa === 'HO' ? 'Head Office' : 'a Partner'}` });
      continue;
    }
    if (num(r.activity90) === 0) {
      const scope = /,/.test(name) || /^(all)$/i.test(code);
      out.push({ code, name, bucket: 'CLOSED_NO_ACTIVITY', before, after: { status: 'CLOSED', ownership_type: before.ownership_type },
        reason: scope ? `Staff multi-branch scope row, not a centre (${num(r.staff)} staff keep their login); no fees, leads or new admissions in 90 days`
          : 'No fees, leads or new admissions in the last 90 days; old records stay searchable in History & Certificates' });
      continue;
    }
    out.push({ code, name, bucket: 'LEAVE', before, after: before, reason: 'Has recent activity — needs a person to choose the type' });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Track 1 — two-world response guard for Partner / Franchise APIs
// ---------------------------------------------------------------------------
const BRANCH_FIELDS_V12166 = Object.freeze(['branch', 'branch_code', 'branchCode', 'branch_name', 'branchName', 'partner_branch', 'partnerBranch', 'centre', 'center', 'branchKey', 'branch_canon']);
/** True when a centre name / code is Brand-Owned (any status), FOCO or Head Office — and not a Franchise / JV. */
function isBrandOwnedWorldV12166(nameOrCode) {
  const k = branchMaster.keyOfV12163(nameOrCode);
  if (!k) return false;
  const L = branchMaster.LIVE_V12163;
  if (L.nonBoSetLow && L.nonBoSetLow.has(k)) return false;
  return Boolean((L.boAllSetLow && L.boAllSetLow.has(k)) || (L.boPlusHoSetLow && L.boPlusHoSetLow.has(k)) || (L.hoSetLow && L.hoSetLow.has(k)));
}
function rowIsBrandOwnedV12166(row, isBo) {
  if (!row || typeof row !== 'object') return false;
  if (/^(BRAND_OWNED|FOCO|HO)$/i.test(cleanStr(row.center_class || row.centerClass || row.ownership_type || row.ownershipType))) return true;
  if (/self-own|brand-owned/i.test(cleanStr(row.center_type || row.centerType))) return true;
  const f = isBo || isBrandOwnedWorldV12166;
  return BRANCH_FIELDS_V12166.some((k) => typeof row[k] === 'string' && row[k] && f(row[k]));
}
/** Pure — drops Brand-Owned rows from every top-level array (and one level down in data / result). */
function twoWorldFilterV12166(payload, isBo) {
  let removed = 0;
  const clean = (obj) => {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
    for (const [k, v] of Object.entries(obj)) {
      if (Array.isArray(v) && v.length && v.some((x) => x && typeof x === 'object')) {
        const kept = v.filter((x) => !rowIsBrandOwnedV12166(x, isBo));
        removed += v.length - kept.length;
        obj[k] = kept;
      }
    }
    return obj;
  };
  if (Array.isArray(payload)) { const kept = payload.filter((x) => !rowIsBrandOwnedV12166(x, isBo)); removed += payload.length - kept.length; return { payload: kept, removed }; }
  clean(payload);
  if (payload && typeof payload === 'object') { clean(payload.data); clean(payload.result); }
  return { payload, removed };
}
const PARTNER_LIST_PATHS_V12166 = Object.freeze(['/api/v12128/partners/hub', '/api/v12135/partners/masterdata', '/api/v12135/partners/royalty-calc',
  '/api/v12135/partners/hiring-eligibility', '/api/v12135/partners/payments', '/api/v12135/partners/waivers', '/api/v1047/partner-support/partners-directory',
  '/api/v12147/partners/health', '/api/v12130/partners/meetings', '/api/v12128/partners/tickets']);
const PARTNER_PARAM_RES_V12166 = Object.freeze([
  /^\/api\/v12130\/partners\/([^/]+)\/(?:360|royalty)\/?$/i,
  /^\/api\/v12147\/partners\/([^/]+)\/(?:360x|fraud-radar)\/?$/i,
  /^\/api\/v12164\/royalty\/([^/]+)\/?$/i
]);
function createTwoWorldGuardV12166() {
  return function twoWorldGuardV12166(req, res, next) {
    if (req.method !== 'GET') return next();
    const p = req.path;
    for (const re of PARTNER_PARAM_RES_V12166) {
      const m = p.match(re);
      if (m) {
        let key = m[1]; try { key = decodeURIComponent(key); } catch (_e) { /* raw */ }
        if (!['meetings', 'health', 'masterdata'].includes(cleanLow(key)) && isBrandOwnedWorldV12166(key)) {
          res.setHeader('Cache-Control', 'no-store');
          return res.status(404).json({ ok: false, code: 'NOT_A_PARTNER_CENTRE_V12166', error: 'This is a Brand-Owned centre — it lives in the Brand-Owned screens, not in Partners.' });
        }
        return next();
      }
    }
    if (!PARTNER_LIST_PATHS_V12166.includes(p)) return next();
    const orig = res.json.bind(res);
    res.json = (body) => {
      try { const r = twoWorldFilterV12166(body); if (r.removed) res.setHeader('X-Samyak-Two-World-Removed', String(r.removed)); return orig(r.payload); } catch (_e) { return orig(body); }
    };
    return next();
  };
}

// ---------------------------------------------------------------------------
// Track 4 — Partner Support routing + royalty governance (pure)
// ---------------------------------------------------------------------------
/** Route an open Partner Support ticket: policy / money questions → Girish & Priyanka (CMD decides money). */
function partnerTicketRouteV12166(t) {
  const subj = `${cleanStr(t && t.category)} ${cleanStr(t && t.subject)}`;
  const money = /(royalt|waive|refund|billing|slab|7\.5%|5%|gst|fee|balance|payable|hold)/i.test(subj);
  const reduction = /(waive|refund|reduc|discount|concession|opt-out|5% request|deduction)/i.test(subj);
  const cert = /certificate/i.test(subj);
  const technical = /(error|not loading|bug|blank screen|otp not|cannot log ?in|can't log ?in|unable to log ?in|not able to log ?in|password reset)/i.test(subj) && !money;
  return {
    lane: technical ? 'LANE_B_AUTOFIX' : (money ? 'LANE_C_CMD' : 'LANE_A_GUIDE'),
    category: cert ? 'CERTIFICATE' : (money ? 'FEE_PAYMENT' : 'CORRECTION'),
    risk: reduction ? 'RED' : (money ? 'AMBER' : 'GREEN'),
    partnerFeeReduction: reduction,
    owner: 'PARTNER_SUPPORT'
  };
}
const ROYALTY_ENFORCED_FROM_YM_V12168 = '2026-12';
/** 10th of the next month → FLAG Girish & CMD; 15th → HOLD Certificates & Support. Only billed and unpaid royalty counts. */
function royaltyGovernanceStepV12166(todayYmd, bill) {
  const b = bill || {};
  if (!/^\d{4}-\d{2}$/.test(cleanStr(b.billingYm)) || num(b.payableRs) <= 0) return 'NONE';
  if (cleanStr(b.billingYm) < ROYALTY_ENFORCED_FROM_YM_V12168) return 'NONE'; // v12.1.68 CMD: reminders / holds only for 2026-12 onwards
  if (/^(paid|settled|waived|cleared)$/i.test(cleanStr(b.paymentStatus))) return 'NONE';
  const [y, m] = b.billingYm.split('-').map(Number);
  const next = new Date(Date.UTC(m === 12 ? y + 1 : y, m === 12 ? 0 : m, 1));
  const ym = next.toISOString().slice(0, 7);
  const t = cleanStr(todayYmd);
  if (t < `${ym}-10`) return 'NONE';
  if (t < `${ym}-15`) return 'FLAG';
  return 'HOLD';
}
function thirdPtpFlagV12166(ptpTotal) { return num(ptpTotal) >= 3; }

/** Guided e-mail: what happened, why it is on you, one "Open directly" link and one "Show me how" link. */
function guidedEmailV12166(e) {
  const open = `${PORTAL_URL_V12166}/${cleanStr(e.openHash || '#/tasks/approvals').replace(/^\/+/, '')}`;
  const help = `${PORTAL_URL_V12166}/#/help?topic=${encodeURIComponent(cleanStr(e.helpTopic || 'approvals'))}`;
  const subject = `[Samyak Portal] ${cleanStr(e.title).slice(0, 120)}`;
  const body = [
    `Namaste ${cleanStr(e.toName) || ''},`.replace(' ,', ','),
    '',
    cleanStr(e.what),
    e.why ? `Why it is with you: ${cleanStr(e.why)}` : '',
    e.how ? `What to do: ${cleanStr(e.how)}` : '',
    '',
    `Open directly: ${open}`,
    `Show me how: ${help}`,
    '',
    '— Samyak One Portal'
  ].filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n');
  return { subject, body, openLink: open, helpLink: help };
}
async function queueGuidedEmailV12166(pool, e) {
  const to = Array.from(new Set((e.to || []).map(cleanLow).filter((x) => x.includes('@'))));
  if (!to.length || !pool) return { queued: false };
  const g = guidedEmailV12166(e);
  const r = await pool.query(`INSERT INTO samyak_v12166_email_outbox (event_key, to_emails, subject, body, open_link, help_link) VALUES ($1, $2::text[], $3, $4, $5, $6)
      ON CONFLICT (event_key) DO NOTHING RETURNING id`, [cleanStr(e.eventKey).slice(0, 200), to, g.subject, g.body, g.openLink, g.helpLink]).catch(() => ({ rowCount: 0 }));
  return { queued: r.rowCount > 0 };
}

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------
function girishEmailsV12166() { try { return Array.from(require('./samyak_v12135_night_build_master_engine').GIRISH_EMAILS_V12135 || []).map(cleanLow); } catch (_e) { return []; } }
function priyankaEmailV12166() { try { return cleanLow(require('./samyak_v12143_admin_pending_onboarding_certs_engine').PRIYANKA_EMAIL_V12143); } catch (_e) { return ''; } }
function isPartnerSupportLeadV12166(v) {
  if (!v) return false;
  if (v.isCmd) return true;
  const n = cleanStr(v.named).toUpperCase();
  return n === 'GIRISH' || n === 'PRIYANKA' || girishEmailsV12166().includes(cleanLow(v.email));
}

// ---------------------------------------------------------------------------
// Release run (DRY_RUN rolls back; APPLY commits the schema step first, then the data step)
// ---------------------------------------------------------------------------
async function runReleaseV12166(pool, opts = {}) {
  const mode = opts.mode === 'APPLY' ? 'APPLY' : 'DRY_RUN';
  const actor = cleanLow(opts.actor) || 'release';
  const rep = { ok: false, version: VER_V12166, mode, startedAtIst: istNow(), actor, committed: false };
  const client = await pool.connect();
  let began = false;
  if (mode === 'APPLY') {
    const s0 = Date.now();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL lock_timeout = '5s'`);
      await client.query(readSqlV12166());
      await client.query('COMMIT');
      rep.schemaMs = Date.now() - s0;
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      client.release();
      rep.error = `Schema step not applied (${cleanStr(e && e.message).slice(0, 200)}). Nothing changed.`;
      rep.markdown = releaseMarkdownV12166(rep);
      return rep;
    }
  }
  // Planning reads outside the transaction (row locks stay short); every UPDATE below re-checks the row is still unclassified.
  let bulkDay = null; let rows = []; let canon = new Map(); const partnerActive = new Map();
  try {
    bulkDay = (await client.query(`SELECT MIN(created_at)::date AS d FROM admissions`)).rows[0].d;
    rows = (await client.query(`/* samyak:heavy-read */ SELECT b.branch_code, b.branch_name, b.ownership_type, b.status, b.canonical_branch,
          (SELECT COUNT(*) FROM staff_users s WHERE s.branch_code = b.branch_code)::int AS staff,
          ((SELECT COUNT(*) FROM fee_receipts f WHERE f.branch_code = b.branch_code AND f.created_at >= NOW() - INTERVAL '90 days')
           + (SELECT COUNT(*) FROM admissions a WHERE a.branch_code = b.branch_code AND a.created_at >= NOW() - INTERVAL '90 days' AND a.created_at::date > $1::date)
           + (SELECT COUNT(*) FROM mumbai_leados_leads_v530 l WHERE LOWER(TRIM(COALESCE(l.branch_canon,''))) IN (LOWER(b.branch_name), LOWER(b.branch_code)) AND l.created_at >= NOW() - INTERVAL '90 days'))::int AS activity90
        FROM branches b WHERE COALESCE(TRIM(b.ownership_type), '') = '' AND COALESCE(b.status, 'ACTIVE') NOT IN ('CLOSED','ALIAS_MERGED') ORDER BY b.branch_code`, [bulkDay])).rows;
    canon = new Map((await client.query(`SELECT branch_code, branch_name, status, ownership_type FROM branches WHERE branch_code = ANY($1::text[])`, [Object.values(BRANCH_ALIAS_MAP_V12166)])).rows.map((r) => [r.branch_code, r]));
    const pm = (await client.query(`SELECT branch_code, branch_name, current_status FROM samyak_partner_master_ssot_v12135 WHERE current_status ~* '^active'`)).rows;
    for (const p of pm) { partnerActive.set(cleanLow(p.branch_code), 'FRANCHISE'); partnerActive.set(cleanLow(p.branch_name), 'FRANCHISE'); }
  } catch (e) {
    client.release();
    rep.error = `Could not read the branch rows (${cleanStr(e && e.message).slice(0, 200)}). Nothing changed.`;
    rep.markdown = releaseMarkdownV12166(rep);
    return rep;
  }
  const txStart = Date.now();
  try {
    await client.query('BEGIN');
    began = true;
    await client.query(`SET LOCAL lock_timeout = '5s'`);
    await client.query(`SET LOCAL statement_timeout = '120s'`);
    const lk = await client.query(`SELECT pg_try_advisory_xact_lock($1) AS ok`, [RELEASE_LOCK_KEY_V12166]);
    if (!lk.rows[0].ok) throw new Error('Another release run is in progress.');
    if (mode === 'DRY_RUN') await client.query(readSqlV12166());
    const q = (sql, p) => client.query(sql, p || []);

    // ---- 1. Two worlds: Partner Master → no Brand-Owned / FOCO / HO row (archived in the audit first)
    const bo = (await q(`SELECT p.*, row_to_json(p.*) AS j FROM samyak_partner_master_ssot_v12135 p
        WHERE UPPER(COALESCE(p.center_class,'')) IN ('BRAND_OWNED','FOCO','HO') OR COALESCE(p.center_type,'') ~* '(self-own|brand-owned|brand owned|foco|head office)'
           OR COALESCE(p.current_status,'') ~* 'brand-owned'
           OR EXISTS (SELECT 1 FROM branches b WHERE (LOWER(b.branch_name) = LOWER(p.branch_code) OR b.branch_code = p.branch_code) AND b.ownership_type IN ('BRAND_OWNED','FOCO','HO'))`)).rows;
    rep.partnerMasterRemoved = [];
    for (const r of bo) {
      const b = (await q(`SELECT branch_code FROM branches WHERE LOWER(branch_name) = LOWER($1) OR branch_code = $1 LIMIT 1`, [r.branch_code])).rows[0];
      await q(`INSERT INTO branch_classification_audit (branch_code, bucket, before_json, after_json, reason, actor) VALUES ($1, 'PARTNER_MASTER_REMOVED', $2::jsonb, '{}'::jsonb, $3, $4)`,
        [b ? b.branch_code : r.branch_code, JSON.stringify(r.j), 'Brand-Owned centre removed from Partner Master (it belongs to the Brand-Owned world)', `${VER_V12166} ${actor}`]);
      await q(`DELETE FROM samyak_partner_master_ssot_v12135 WHERE branch_code = $1`, [r.branch_code]);
      rep.partnerMasterRemoved.push({ name: r.branch_code, sheetRow: r.sheet_row_num, status: r.current_status, type: r.center_type });
    }

    // ---- 2. 0-drift proof (branch type / status are not inputs to either number)
    const driftSql = `SELECT (SELECT COALESCE(SUM(f.amount),0) FROM fee_receipts f JOIN branches b ON b.branch_code = f.branch_code WHERE b.ownership_type IS NULL)::bigint AS rs_unclassified,
        (SELECT COUNT(*) FROM admissions a JOIN branches b ON b.branch_code = a.branch_code WHERE b.ownership_type IN ('BRAND_OWNED','FOCO') AND b.status = 'ACTIVE')::int AS bo_admissions,
        (SELECT COUNT(*) FROM branches WHERE ownership_type IN ('BRAND_OWNED','FOCO') AND status = 'ACTIVE')::int AS bo_centres`;
    
    const d0 = (await q(driftSql)).rows[0];

    // ---- 3. 35 unclassified rows → 3 buckets
    const plan = planBranchCleanupV12166(rows, { canon, partnerActive });
    rep.branches = { unclassifiedBefore: rows.length, ALIAS: 0, ACTIVE_PARTNER_HO: 0, CLOSED_NO_ACTIVITY: 0, LEAVE: 0, rows: [] };
    const tag = `${VER_V12166} ${actor}`;
    const todo = [];
    for (const it of plan) {
      rep.branches[it.bucket] += 1;
      rep.branches.rows.push({ code: it.code, bucket: it.bucket, aliasOf: it.aliasOf || null, status: it.after.status });
      if (it.bucket !== 'LEAVE') todo.push({ code: it.code, bucket: it.bucket, status: it.after.status, otype: it.after.ownership_type, alias_of: it.aliasOf || null, reason: it.reason,
        before: it.before, after: Object.assign({}, it.after, it.aliasOf ? { alias_of: it.aliasOf } : {}) });
    }
    // One statement each (few round trips → short row locks): update, alias map, audit — only rows still unclassified.
    const upd = await q(`WITH x AS (SELECT * FROM jsonb_to_recordset($1::jsonb) AS t(code text, status text, otype text))
        UPDATE branches b SET status = x.status, ownership_type = x.otype, master_updated_by = $2, master_updated_at = NOW() FROM x
         WHERE b.branch_code = x.code AND COALESCE(TRIM(b.ownership_type), '') = '' AND COALESCE(b.status, 'ACTIVE') NOT IN ('CLOSED','ALIAS_MERGED')
        RETURNING b.branch_code`, [JSON.stringify(todo), tag]);
    const done = new Set(upd.rows.map((r) => r.branch_code));
    const applied = todo.filter((t) => done.has(t.code));
    rep.branches.changedMeanwhile = todo.length - applied.length;
    await q(`INSERT INTO branch_aliases (alias_code, canonical_code, reason, created_by)
        SELECT t.code, t.alias_of, t.reason, $2 FROM jsonb_to_recordset($1::jsonb) AS t(code text, alias_of text, reason text) WHERE t.alias_of IS NOT NULL
        ON CONFLICT (alias_code) DO UPDATE SET canonical_code = EXCLUDED.canonical_code, reason = EXCLUDED.reason`, [JSON.stringify(applied.filter((t) => t.bucket === 'ALIAS')), tag]);
    await q(`INSERT INTO branch_classification_audit (branch_code, bucket, before_json, after_json, reason, actor)
        SELECT t.code, t.bucket, t.before, t.after, t.reason, $2 FROM jsonb_to_recordset($1::jsonb) AS t(code text, bucket text, before jsonb, after jsonb, reason text)`,
    [JSON.stringify(applied), tag]);
    rep.branches.unclassifiedAfter = (await q(`SELECT COUNT(*)::int AS n FROM branches WHERE COALESCE(TRIM(ownership_type), '') = '' AND COALESCE(status, 'ACTIVE') NOT IN ('CLOSED','ALIAS_MERGED')`)).rows[0].n;
    const d1 = (await q(driftSql)).rows[0];
    rep.drift = { unclassifiedReceiptsRs: num(d0.rs_unclassified), boAdmissionsBefore: d0.bo_admissions, boAdmissionsAfter: d1.bo_admissions,
      boCentresBefore: d0.bo_centres, boCentresAfter: d1.bo_centres, zero: num(d0.rs_unclassified) === 0 && d0.bo_admissions === d1.bo_admissions && d0.bo_centres === d1.bo_centres };
    if (!rep.drift.zero) throw new Error(`Brand-Owned numbers would move (${JSON.stringify(rep.drift)}) — nothing changed.`);

    // ---- 4. Masters (9 expense heads, 5 banks) + Franchise lead-source aliases
    const masterRows = EXPENSE_CATEGORIES_V12166.map((it, n) => ({ kind: 'EXPENSE_CATEGORY', canonical: it.name, aliases: it.aliases, sort_order: n + 1 }))
      .concat(BANK_ACCOUNTS_V12166.map((it, n) => ({ kind: 'BANK_ACCOUNT', canonical: it.name, aliases: it.aliases, sort_order: n + 1 })));
    await q(`INSERT INTO samyak_v12166_masters (kind, canonical, aliases, sort_order, updated_by)
        SELECT t.kind, t.canonical, ARRAY(SELECT jsonb_array_elements_text(t.aliases)), t.sort_order, $2 FROM jsonb_to_recordset($1::jsonb) AS t(kind text, canonical text, aliases jsonb, sort_order int)
        ON CONFLICT (kind, canonical) DO UPDATE SET aliases = EXCLUDED.aliases, sort_order = EXCLUDED.sort_order, active = TRUE, updated_at = NOW()`, [JSON.stringify(masterRows), tag]);
    rep.masters = { expenseCategories: EXPENSE_CATEGORIES_V12166.length, bankAccounts: BANK_ACCOUNTS_V12166.length };
    const aliasRows = [];
    for (const src of FRANCHISE_SOURCES_V12166) for (const k of src.keys) aliasRows.push({ k, c: src.name });
    const al = await q(`INSERT INTO samyak_v12164_lead_source_aliases (alias_key, canonical_source, pipeline, added_by)
        SELECT t.k, t.c, 'FRANCHISE', $2 FROM jsonb_to_recordset($1::jsonb) AS t(k text, c text) ON CONFLICT (alias_key) DO NOTHING`, [JSON.stringify(aliasRows), VER_V12166]);
    rep.leadSourceAliasesAdded = al.rowCount;
    const expRaw = (await q(`SELECT COALESCE(NULLIF(TRIM(expense_category),''),'(blank)') AS c, COUNT(*)::int AS n FROM expenses_hisab GROUP BY 1 ORDER BY 2 DESC LIMIT 40`).catch(() => ({ rows: [] }))).rows;
    rep.expenseHeadsInHistory = expRaw.map((r) => ({ head: r.c, rows: r.n, mapsTo: canonicalExpenseCategoryV12166(r.c) || '—' }));

    // ---- 5. Partner Support: owner task (Girish + Priyanka), triage, Approvals
    const girish = girishEmailsV12166();
    const priyanka = priyankaEmailV12166();
    const owner = girish[0] || priyanka || cmdEmailV12166();
    const co = Array.from(new Set([].concat(girish.slice(0, 1), priyanka ? [priyanka] : []))).filter(Boolean);
    const open = (await q(`SELECT ticket_id, partner_branch, category, subject, status, created_at FROM partner_support_tickets WHERE LOWER(TRIM(COALESCE(status,''))) IN ('open','in progress','pending','escalated','reopened') ORDER BY created_at, ticket_id`)).rows;
    rep.partnerTickets = { open: open.length, routed: 0, lanes: {}, autoFixed: 0, items: [] };
    const today = istYmd();
    const taskRows = [];
    for (const t of open) {
      const rt = partnerTicketRouteV12166(t);
      const due = new Date(Date.now() + (rt.lane === 'LANE_C_CMD' ? 2 : 1) * 86400000 + 19800000).toISOString().slice(0, 10);
      taskRows.push({ task_id: `TSK-${t.ticket_id}`, ticket_id: t.ticket_id, title: `[${t.ticket_id}] ${cleanStr(t.subject).slice(0, 140)} — ${cleanStr(t.partner_branch)}`,
        branch: cleanStr(t.partner_branch).slice(0, 120), priority: rt.risk === 'RED' ? 'URGENT' : 'HIGH', due,
        notes: `${cleanStr(t.category)}: ${cleanStr(t.subject)}\nDecide in Tasks → Approvals (Partner Support). Money decisions (waivers, refunds, slab changes) go to CMD.`,
        color: rt.risk === 'RED' ? 'RED' : 'ORANGE', lane: rt.lane, tstatus: rt.lane === 'LANE_B_AUTOFIX' ? 'AUTO_GUIDED' : (rt.lane === 'LANE_C_CMD' ? 'ESCALATED_CMD' : 'OPEN') });
      rep.partnerTickets.routed += 1;
      rep.partnerTickets.lanes[rt.lane] = (rep.partnerTickets.lanes[rt.lane] || 0) + 1;
      rep.partnerTickets.items.push({ id: t.ticket_id, branch: t.partner_branch, lane: rt.lane, category: rt.category, risk: rt.risk });
    }
    const howto = 'EN: 1. Read the partner question. 2. Check Partner 360 for the numbers. 3. Write the decision as the note and mark Done — the ticket closes with your note.\nहिन्दी: 1. सवाल पढ़ें। 2. Partner 360 में आंकड़े देखें। 3. फैसला नोट में लिखें और Done करें।';
    await q(`INSERT INTO samyak_v1213_tasks (task_id, title, project_name, owner_email, co_owner_emails, assigned_by, branch, priority, status, due_date, notes, cadence, color_tag, howto_guide, target_role, is_recurring, linked_ticket_id)
        SELECT t.task_id, t.title, 'Partner Support', $2, $3::text[], $4, t.branch, t.priority, 'OPEN', t.due::date, t.notes, 'DAILY', t.color, $5, 'TICKET_OWNER', FALSE, t.ticket_id
          FROM jsonb_to_recordset($1::jsonb) AS t(task_id text, ticket_id text, title text, branch text, priority text, due text, notes text, color text)
        ON CONFLICT (task_id) DO NOTHING`, [JSON.stringify(taskRows), owner, co, cmdEmailV12166() || owner, howto]);
    await q(`UPDATE partner_support_tickets p SET linked_task_id = t.task_id, triage_lane = t.lane, triage_status = t.tstatus, assigned_to = 'Girish & Priyanka', updated_at = NOW()
        FROM jsonb_to_recordset($1::jsonb) AS t(task_id text, ticket_id text, lane text, tstatus text) WHERE p.ticket_id = t.ticket_id`, [JSON.stringify(taskRows)]);
    if (open.length) {
      for (const to of co.length ? co : [owner]) {
        await q(`INSERT INTO samyak_v12166_email_outbox (event_key, to_emails, subject, body, open_link, help_link) VALUES ($1, $2::text[], $3, $4, $5, $6) ON CONFLICT (event_key) DO NOTHING`,
          (() => { const g = guidedEmailV12166({ title: `${open.length} Partner Support tickets are now with you`, what: `${open.length} open Partner Support tickets were routed to you (Girish & Priyanka) with a task each: ${open.map((t) => t.ticket_id).join(', ')}.`,
            why: 'Partner policy and billing questions are owned by Partner Support; money decisions still go to CMD.', how: 'Open Tasks → Approvals, read each question, write your decision as the note.', openHash: '#/tasks/approvals', helpTopic: 'partner-support' });
          return [`PST-ROUTE-${today}-${to}`, [to], g.subject, g.body, g.openLink, g.helpLink]; })());
      }
    }

    // ---- 6. Settings (CMD can switch from Settings → Master Settings)
    await q(`INSERT INTO samyak_v12163_settings (key, value, updated_by, updated_at) VALUES ('royalty_governance_v12166', 'ON', $1, NOW()), ('cmd_away_mode_v12166', 'OFF', $1, NOW()), ('lead_sla_handover_v12166', 'BOARD_ONLY', $1, NOW())
        ON CONFLICT (key) DO NOTHING`, [tag]);
    rep.settings = { royaltyGovernance: 'ON (billed + unpaid only)', cmdAwayMode: 'OFF', leadSlaHandover: 'BOARD_ONLY' };

    if (mode === 'APPLY') { await client.query('COMMIT'); rep.committed = true; } else await client.query('ROLLBACK');
    began = false;
    rep.ok = true;
  } catch (e) {
    rep.error = cleanStr(e && e.message).slice(0, 400);
    if (began) await client.query('ROLLBACK').catch(() => {});
  } finally {
    client.release();
    rep.transactionMs = Date.now() - txStart;
  }
  if (rep.committed) {
    try { await require('./samyak_v12112_speed_hot_cache_engine').bumpPgMutationEpochV12127(pool, '/api/v12166/admin/release/run', actor); } catch (_e) { /* best effort */ }
    try { await branchMaster.loadBranchMasterV12163(pool); } catch (_e) { /* refreshes within 30 s */ }
  }
  try { rep.twoWorld = await twoWorldCheckV12166(pool); } catch (e) { rep.twoWorld = { error: cleanStr(e.message) }; }
  try { rep.parity = await require('./samyak_v12164_parity_gate').runSameInstantParityV12164(pool, opts.deps || {}); } catch (e) { rep.parity = { ok: false, error: cleanStr(e.message) }; }
  rep.markdown = releaseMarkdownV12166(rep);
  return rep;
}

/** Live count of Brand-Owned / FOCO / HO rows inside every Partner / Franchise table (must be 0). */
async function twoWorldCheckV12166(pool) {
  const bo = `SELECT LOWER(branch_name) AS k FROM branches WHERE ownership_type IN ('BRAND_OWNED','FOCO','HO') UNION SELECT LOWER(branch_code) FROM branches WHERE ownership_type IN ('BRAND_OWNED','FOCO','HO')`;
  const one = async (label, sql) => { try { return { label, rows: num((await pool.query(sql)).rows[0].n) }; } catch (_e) { return { label, rows: null }; } };
  const out = await Promise.all([
    one('Partner Master', `SELECT COUNT(*)::int AS n FROM samyak_partner_master_ssot_v12135 WHERE LOWER(branch_code) IN (${bo}) OR UPPER(COALESCE(center_class,'')) IN ('BRAND_OWNED','FOCO','HO') OR COALESCE(center_type,'') ~* 'self-own|brand-owned'`),
    one('Partner royalty ledger', `SELECT COUNT(*)::int AS n FROM partner_royalty_ledger_v12130 WHERE LOWER(branch_name) IN (${bo}) OR LOWER(branch_code) IN (${bo})`),
    one('Royalty overrides', `SELECT COUNT(*)::int AS n FROM samyak_v12164_royalty_overrides WHERE LOWER(branch_code) IN (${bo})`),
    one('Partner tickets (v12.1.28)', `SELECT COUNT(*)::int AS n FROM samyak_v12128_partner_tickets WHERE LOWER(branch) IN (${bo}) AND UPPER(COALESCE(status,'')) NOT IN ('RESOLVED','CLOSED')`)
  ]);
  let questions = [];
  try {
    questions = (await pool.query(`SELECT ticket_id, partner_branch, subject FROM partner_support_tickets WHERE LOWER(partner_branch) IN (${bo}) AND LOWER(TRIM(COALESCE(status,''))) IN ('open','in progress','pending','escalated','reopened')`)).rows
      .map((r) => ({ id: r.ticket_id, branch: r.partner_branch, subject: cleanStr(r.subject).slice(0, 120) }));
  } catch (_e) { questions = []; }
  return { tables: out, total: out.reduce((s, x) => s + (x.rows == null ? 0 : x.rows), 0), pass: out.every((x) => x.rows === 0 || x.rows == null), openQuestions: questions };
}

function releaseMarkdownV12166(rep) {
  const L = [`# ${VER_V12166} release — ${rep.mode === 'APPLY' ? 'APPLIED' : 'DRY RUN (rolled back)'}`, '', `Started ${rep.startedAtIst} by ${rep.actor}.`, ''];
  if (rep.error) L.push(`**Stopped:** ${rep.error}`, '');
  if (rep.branches) {
    const b = rep.branches;
    L.push('## Branch rows with no type', '', `${b.unclassifiedBefore} before → ${b.unclassifiedAfter == null ? '—' : b.unclassifiedAfter} after. Old spellings merged: ${b.ALIAS} · active Partner / Head Office: ${b.ACTIVE_PARTNER_HO} · closed (no activity in 90 days): ${b.CLOSED_NO_ACTIVITY} · left for a person: ${b.LEAVE}.`, '');
    for (const r of b.rows) L.push(`- ${r.code} → ${r.bucket === 'ALIAS' ? `same centre as ${r.aliasOf}` : r.status}${r.bucket === 'LEAVE' ? ' (left as is)' : ''}`);
    L.push('');
  }
  if (rep.drift) L.push(`Brand-Owned check: receipts on these rows ${rs(rep.drift.unclassifiedReceiptsRs)}; Brand-Owned admissions ${rep.drift.boAdmissionsBefore} → ${rep.drift.boAdmissionsAfter}; Brand-Owned centres ${rep.drift.boCentresBefore} → ${rep.drift.boCentresAfter} — ${rep.drift.zero ? 'no change' : 'CHANGED'}.`, '');
  if (rep.partnerMasterRemoved) L.push(`Partner Master: ${rep.partnerMasterRemoved.length} Brand-Owned row removed (${rep.partnerMasterRemoved.map((x) => `${x.name}, sheet row ${x.sheetRow}`).join('; ') || 'none'}), kept in the audit.`, '');
  if (rep.twoWorld) L.push(`Brand-Owned rows inside Partner tables after the run: ${rep.twoWorld.total} (${(rep.twoWorld.tables || []).map((t) => `${t.label} ${t.rows == null ? '—' : t.rows}`).join(' · ')}).`, '');
  if (rep.masters) L.push(`Masters: ${rep.masters.expenseCategories} expense heads, ${rep.masters.bankAccounts} bank accounts; ${rep.leadSourceAliasesAdded} Franchise lead-source spellings added.`, '');
  if (rep.partnerTickets) L.push(`Partner Support: ${rep.partnerTickets.open} open tickets, ${rep.partnerTickets.routed} routed to Girish & Priyanka with a task each (${Object.entries(rep.partnerTickets.lanes).map(([k, v]) => `${k.replace('LANE_A_GUIDE', 'guide').replace('LANE_B_AUTOFIX', 'technical').replace('LANE_C_CMD', 'money / CMD')} ${v}`).join(', ')}).`, '');
  try { L.push('## Same-instant cross-screen check', '', require('./samyak_v12164_parity_gate').parityMarkdownV12164(rep.parity)); } catch (_e) { L.push('## Same-instant cross-screen check', '', rep.parity && rep.parity.error ? rep.parity.error : '—'); }
  return L.join('\n');
}
async function saveReportV12166(pool, rep, actor) {
  try {
    const r = await pool.query(`INSERT INTO portal_release_audit_reports (release_tag, kind, status, title, summary_json, markdown, created_by)
        VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7) RETURNING report_id`,
    [VER_V12166, rep.mode === 'APPLY' ? 'RELEASE_LIVE' : 'DRY_RUN',
      rep.ok && rep.parity && rep.parity.verdict && rep.parity.verdict.pass && (!rep.twoWorld || rep.twoWorld.pass) ? 'ALL_CLEAR' : 'ATTENTION',
      `${VER_V12166} ${rep.mode === 'APPLY' ? (rep.committed ? 'release applied' : 'release NOT applied') : 'dry-run'}`,
      JSON.stringify({ branches: rep.branches && Object.assign({}, rep.branches, { rows: undefined }), drift: rep.drift, partnerMasterRemoved: rep.partnerMasterRemoved, twoWorld: rep.twoWorld,
        partnerTickets: rep.partnerTickets && Object.assign({}, rep.partnerTickets, { items: undefined }), parity: rep.parity && rep.parity.verdict }),
      rep.markdown, cleanLow(actor) || 'system']);
    return r.rows[0] ? r.rows[0].report_id : null;
  } catch (_e) { return null; }
}

// ---------------------------------------------------------------------------
// Governance tick (called by the v12.1.65 15-minute watchdog on the active revision)
// ---------------------------------------------------------------------------
let HELD_CACHE_V12166 = { at: 0, set: new Set() };
async function heldBranchesV12166(pool) {
  if (Date.now() - HELD_CACHE_V12166.at < 60000) return HELD_CACHE_V12166.set;
  try {
    const r = await pool.query(`SELECT LOWER(g.branch_code) AS k, LOWER(COALESCE(b.branch_name, g.branch_code)) AS n FROM samyak_v12166_royalty_governance g
        LEFT JOIN branches b ON b.branch_code = g.branch_code WHERE g.stage = 'HELD'`);
    const s = new Set(); for (const x of r.rows) { s.add(x.k); s.add(x.n); }
    HELD_CACHE_V12166 = { at: Date.now(), set: s };
  } catch (_e) { HELD_CACHE_V12166 = { at: Date.now(), set: new Set() }; }
  return HELD_CACHE_V12166.set;
}
async function runGovernanceTickV12166(pool, opts = {}) {
  const out = { royalty: null, outbox: null };
  const nowMs = Number(opts.nowMs) || Date.now();
  const q = async (sql, p) => { try { return (await pool.query(sql, p || [])).rows; } catch (_e) { return null; } };
  const on = await q(`SELECT value FROM samyak_v12163_settings WHERE key = 'royalty_governance_v12166'`);
  if (on && on[0] && cleanStr(on[0].value).toUpperCase() === 'ON') {
    const today = istYmd(nowMs);
    const bills = await q(`SELECT branch_code, branch_name, billing_ym, total_payable_rs, payment_status FROM partner_royalty_ledger_v12130
        WHERE billing_ym >= to_char((NOW() AT TIME ZONE 'Asia/Kolkata') - INTERVAL '3 months', 'YYYY-MM')`) || [];
    const res = { flagged: 0, held: 0 };
    for (const b of bills) {
      const step = royaltyGovernanceStepV12166(today, { billingYm: b.billing_ym, payableRs: b.total_payable_rs, paymentStatus: b.payment_status });
      if (step === 'NONE') { await q(`UPDATE samyak_v12166_royalty_governance SET stage = 'CLEARED', updated_at = NOW() WHERE branch_code = $1 AND billing_ym = $2 AND stage IN ('FLAGGED','HELD')`, [b.branch_code, b.billing_ym]); continue; }
      if (opts.heal === false) continue;
      const r = await q(`INSERT INTO samyak_v12166_royalty_governance (branch_code, billing_ym, stage, payable_rs, flagged_at, held_at) VALUES ($1, $2, $3, $4, NOW(), CASE WHEN $3 = 'HELD' THEN NOW() END)
          ON CONFLICT (branch_code, billing_ym) DO UPDATE SET stage = CASE WHEN samyak_v12166_royalty_governance.stage = 'OVERRIDDEN' THEN 'OVERRIDDEN' WHEN EXCLUDED.stage = 'HELD' THEN 'HELD' ELSE samyak_v12166_royalty_governance.stage END,
            held_at = COALESCE(samyak_v12166_royalty_governance.held_at, EXCLUDED.held_at), payable_rs = EXCLUDED.payable_rs, updated_at = NOW()
          RETURNING stage, (xmax = 0) AS inserted`, [b.branch_code, b.billing_ym, step === 'HOLD' ? 'HELD' : 'FLAGGED', num(b.total_payable_rs)]);
      if (r && r[0]) {
        if (r[0].stage === 'HELD') res.held += 1; else if (r[0].stage === 'FLAGGED') res.flagged += 1;
        if (r[0].inserted || step === 'HOLD') {
          await queueGuidedEmailV12166(pool, { to: girishEmailsV12166().slice(0, 1).concat([cmdEmailV12166()]), eventKey: `RY-${step}-${b.branch_code}-${b.billing_ym}`,
            title: `${step === 'HOLD' ? 'Royalty HOLD' : 'Royalty unpaid'}: ${cleanStr(b.branch_name) || b.branch_code} (${b.billing_ym})`,
            what: `${cleanStr(b.branch_name) || b.branch_code} has not paid ${rs(b.total_payable_rs)} royalty for ${b.billing_ym}.`,
            why: step === 'HOLD' ? 'It is past the 15th: Certificates and Support are on hold for this centre until it pays or CMD lifts the hold.' : 'It is past the 10th: please call the partner today. On the 15th Certificates and Support go on hold.',
            how: 'Open Partner 360 → Royalty, call the partner, and record the payment when it comes in.', openHash: '#/franchise/partners', helpTopic: 'royalty' });
        }
      }
    }
    HELD_CACHE_V12166.at = 0;
    out.royalty = Object.assign(res, { bills: bills.length });
  }
  // v12.1.73r: certificates held only for unpaid royalty go back to the branch check queue once the centre's royalty is received.
  if (opts.heal !== false) {
    try { out.royaltyCertRelease = await require('./samyak_royalty_hold_v12173r').releasePaidRoyaltyHoldsV12173R(pool); } catch (e) { out.royaltyCertRelease = { error: cleanStr(e && e.message) }; }
  }
  // Outbox: send when a mail gateway is configured; otherwise mark NO_GATEWAY (shown in Settings, nothing lost).
  const pending = await q(`SELECT id, to_emails, subject, body FROM samyak_v12166_email_outbox WHERE status IN ('QUEUED','FAILED') AND attempts < 5 ORDER BY id LIMIT 20`) || [];
  const res2 = { sent: 0, noGateway: 0, failed: 0 };
  const gateway = require('./samyak_v12138_direct_google_mail_helper').mailGatewayConfiguredV12138(); // v12.1.68: + Zoho SMTP
  for (const m of pending) {
    if (opts.heal === false) break;
    if (!gateway) { await q(`UPDATE samyak_v12166_email_outbox SET status = 'NO_GATEWAY', attempts = attempts + 1 WHERE id = $1`, [m.id]); res2.noGateway += 1; continue; }
    let ok = false;
    try { ok = Boolean((await require('./samyak_v12138_direct_google_mail_helper').sendViaResendOrSendGridV12138({ toList: m.to_emails, subject: m.subject, textBody: m.body })).sent); } catch (_e) { ok = false; }
    await q(`UPDATE samyak_v12166_email_outbox SET status = $2, attempts = attempts + 1, sent_at = CASE WHEN $2 = 'SENT' THEN NOW() END WHERE id = $1`, [m.id, ok ? 'SENT' : 'FAILED']);
    if (ok) res2.sent += 1; else res2.failed += 1;
  }
  if (gateway && opts.heal !== false) await q(`UPDATE samyak_v12166_email_outbox SET status = 'QUEUED' WHERE status = 'NO_GATEWAY' AND attempts < 5`);
  out.outbox = res2;
  return out;
}

/** Daytime Blocker hook: with CMD Away Mode ON, every blocker becomes a 1-tap P0 e-mail to CMD. */
async function onDaytimeBlockerV12166(pool, info) {
  try {
    const r = await pool.query(`SELECT value FROM samyak_v12163_settings WHERE key = 'cmd_away_mode_v12166'`);
    if (!r.rows[0] || cleanStr(r.rows[0].value).toUpperCase() !== 'ON') return { sent: false, awayMode: false };
    const id = cleanStr(info && info.ticketId);
    const q = await queueGuidedEmailV12166(pool, { to: [cmdEmailV12166()], eventKey: `P0-${id}`, title: `P0 blocker: ${id}`,
      what: `${cleanStr(info && info.by) || 'A team lead'} marked ticket ${id} as a daytime blocker.`, why: 'You are in Away Mode, so urgent blockers come to you by e-mail.',
      how: 'Open the ticket and approve or reply in one tap.', openHash: `#/tickets/${encodeURIComponent(id)}`, helpTopic: 'tickets' });
    return { sent: q.queued, awayMode: true };
  } catch (_e) { return { sent: false, awayMode: false }; }
}

/** Task → Partner Support ticket (2-way): DONE resolves the ticket with the task note, OPEN re-opens it. */
async function syncPartnerTaskToTicketV12166(pool, args) {
  const tid = cleanStr(args && (args.linkedTicketId || (cleanStr(args.taskId).startsWith('TSK-') ? cleanStr(args.taskId).slice(4) : '')));
  if (!tid || !/^(PTK|REV)-/i.test(tid)) return null;
  const st = cleanStr(args.nextStatus).toUpperCase();
  const next = st === 'DONE' ? 'Resolved' : (st === 'IN_PROGRESS' ? 'In Progress' : (st === 'OPEN' ? 'Open' : null));
  if (!next || !pool) return null;
  const r = await pool.query(`UPDATE partner_support_tickets SET status = $2, resolution_note = CASE WHEN $2 = 'Resolved' THEN COALESCE(NULLIF($3, ''), resolution_note) ELSE resolution_note END,
        resolved_at = CASE WHEN $2 = 'Resolved' THEN NOW() WHEN $2 = 'Open' THEN NULL ELSE resolved_at END, updated_at = NOW() WHERE ticket_id = $1 RETURNING ticket_id, status`,
  [tid, next, cleanStr(args.resolutionNote).slice(0, 1000)]).catch(() => ({ rows: [] }));
  return r.rows[0] || null;
}

/** Royalty hold: a held partner cannot raise Support tickets or certificate forms (CMD lifts it). */
function createRoyaltyHoldGuardV12166(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const SUPPORT = new Set(['/api/v1047/partner-support/tickets', '/api/v12128/partners/tickets']);
  return async function royaltyHoldGuardV12166(req, res, next) {
    if (req.method !== 'POST') return next();
    const isSupport = SUPPORT.has(req.path);
    const isCertForm = req.path === '/api/v735/forms/submit' && /CERT/i.test(cleanStr((req.body || {}).formType || ((req.body || {}).payload || {}).formType));
    if (!isSupport && !isCertForm) return next();
    try {
      const id = branchMaster.identityV12163(req, deps.samyakV700);
      if (!id || !id.isPartner) return next();
      const pool = getPool(); if (!pool) return next();
      const held = await heldBranchesV12166(pool);
      if (!held.size) return next();
      const mine = (Array.isArray(id.allowedBranches) ? id.allowedBranches : []).concat([cleanStr((req.body || {}).branch || ((req.body || {}).payload || {}).branch)]).map(cleanLow).filter(Boolean);
      if (!mine.some((b) => held.has(b))) return next();
      res.setHeader('Cache-Control', 'no-store');
      return res.status(403).json({ ok: false, code: 'ROYALTY_HOLD_V12166', error: `Royalty is unpaid past the 15th, so ${isSupport ? 'Support' : 'Certificates'} are on hold for your centre. Please pay the royalty — the hold lifts as soon as Accounts records it.` });
    } catch (_e) { return next(); }
  };
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountV12166Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const v44 = require('./samyak_v12144_mega_release_engine');
  const viewerOf = (req) => {
    const id = branchMaster.identityV12163(req, deps.samyakV700);
    if (!id) return null;
    let named = '';
    try { const v = v44.resolveViewerV12144(req, deps); named = cleanStr(v && v.named).toUpperCase(); } catch (_e) { named = ''; }
    if (!named && girishEmailsV12166().includes(cleanLow(id.email))) named = 'GIRISH';
    return Object.assign(id, { named });
  };
  const gate = (req, res, allow, opts = {}) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req);
    if (!v) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', error: 'Sign in required.' }); return null; }
    if (v.isPartner && !opts.partnersOk) { res.status(403).json({ ok: false, code: 'NOT_FOR_PARTNERS', error: 'Not available for partner accounts.' }); return null; }
    if (allow && !allow(v)) { res.status(403).json({ ok: false, code: 'NOT_ALLOWED', error: 'You do not have access to this.' }); return null; }
    return v;
  };
  const db = (res) => { const p = getPool(); if (!p || typeof p.query !== 'function') { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; } return p; };
  const cmdOnly = (v) => v.isCmd;
  const admins = (v) => v.isCmd || v.isSubAdmin;
  const accountsOrAdmin = (v) => v.isCmd || v.isSubAdmin || v.isAccounts;
  const partnerSupport = (v) => isPartnerSupportLeadV12166(v) || v.isSubAdmin;
  const setting = async (pool, key) => { try { const r = await pool.query(`SELECT value, updated_by, updated_at FROM samyak_v12163_settings WHERE key = $1`, [key]); return r.rows[0] || null; } catch (_e) { return null; } };

  app.use('/api/v12166', (req, res, next) => {
    if (branchMaster.identityV12163(req, deps.samyakV700)) return next();
    res.setHeader('Cache-Control', 'no-store');
    return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED', error: 'Sign in required.' });
  });

  // ---- Masters ----
  app.get('/api/v12166/masters', (req, res) => {
    const v = gate(req, res, null, { partnersOk: true }); if (!v) return;
    return res.json({ ok: true, expenseCategories: EXPENSE_CATEGORIES_V12166.map((x) => x.name), bankAccounts: BANK_ACCOUNTS_V12166.map((x) => x.name),
      franchiseLeadSources: FRANCHISE_SOURCES_V12166.map((x) => x.name), franchiseOwners: FRANCHISE_OWNERS_V12166 });
  });
  app.post('/api/v12166/validate/:form', (req, res) => {
    const v = gate(req, res, null, { partnersOk: true }); if (!v) return;
    const r = validateMastersSubmitV12166(req.params.form, req.body || {});
    return res.json(r.ok ? { ok: true, normalized: r.normalized } : { ok: false, code: r.code, field: r.field, error: r.error });
  });

  // ---- Branch cleanup (Settings → Master Settings → Branches) ----
  app.get('/api/v12166/branches/cleanup', async (req, res) => {
    const v = gate(req, res, admins); if (!v) return;
    const pool = db(res); if (!pool) return;
    const audit = await pool.query(`SELECT a.audit_id, a.branch_code, b.branch_name, a.bucket, a.before_json, a.after_json, a.reason, a.actor, a.created_at, a.undone_at, a.undone_by,
          (SELECT canonical_code FROM branch_aliases x WHERE x.alias_code = a.branch_code) AS alias_of
        FROM branch_classification_audit a LEFT JOIN branches b ON b.branch_code = a.branch_code ORDER BY a.audit_id DESC LIMIT 300`).catch(() => ({ rows: [] }));
    const counts = await pool.query(`SELECT COALESCE(status,'—') AS status, COUNT(*)::int AS n FROM branches GROUP BY 1 ORDER BY 1`).catch(() => ({ rows: [] }));
    const unclassified = await pool.query(`SELECT COUNT(*)::int AS n FROM branches WHERE COALESCE(TRIM(ownership_type),'') = '' AND COALESCE(status,'ACTIVE') NOT IN ('CLOSED','ALIAS_MERGED')`).catch(() => ({ rows: [{ n: null }] }));
    return res.json({ ok: true, canUndo: v.isCmd, unclassified: unclassified.rows[0].n, byStatus: counts.rows,
      items: audit.rows.map((r) => ({ id: Number(r.audit_id), code: r.branch_code, name: r.branch_name || r.branch_code, bucket: r.bucket, before: r.before_json, after: r.after_json,
        aliasOf: r.alias_of, reason: r.reason, by: r.actor, at: r.created_at, undoneAt: r.undone_at, undoneBy: r.undone_by })) });
  });
  app.post('/api/v12166/branches/audit/:id/undo', async (req, res) => {
    const v = gate(req, res, cmdOnly); if (!v) return;
    const pool = db(res); if (!pool) return;
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL lock_timeout = '5s'`);
      const a = (await client.query(`SELECT * FROM branch_classification_audit WHERE audit_id = $1 FOR UPDATE`, [num(req.params.id)])).rows[0];
      if (!a) { await client.query('ROLLBACK'); return res.status(404).json({ ok: false, error: 'Change not found.' }); }
      if (a.undone_at) { await client.query('ROLLBACK'); return res.status(409).json({ ok: false, error: 'Already undone.' }); }
      if (!['ALIAS', 'ACTIVE_PARTNER_HO', 'CLOSED_NO_ACTIVITY', 'MANUAL_EDIT'].includes(a.bucket)) { await client.query('ROLLBACK'); return res.status(400).json({ ok: false, error: 'This change cannot be undone here (a Brand-Owned centre cannot go back into Partner Master).' }); }
      const b = a.before_json || {};
      await client.query(`UPDATE branches SET status = $2, ownership_type = $3, master_updated_by = $4, master_updated_at = NOW() WHERE branch_code = $1`,
        [a.branch_code, b.status || 'ACTIVE', b.ownership_type || null, `${VER_V12166} undo ${cleanLow(v.email)}`]);
      if (a.bucket === 'ALIAS') await client.query(`DELETE FROM branch_aliases WHERE alias_code = $1`, [a.branch_code]);
      await client.query(`UPDATE branch_classification_audit SET undone_at = NOW(), undone_by = $2 WHERE audit_id = $1`, [a.audit_id, cleanLow(v.email)]);
      await client.query(`INSERT INTO branch_classification_audit (branch_code, bucket, before_json, after_json, reason, actor) VALUES ($1, 'UNDO', $2::jsonb, $3::jsonb, $4, $5)`,
        [a.branch_code, JSON.stringify(a.after_json || {}), JSON.stringify(b), `Undo of change #${a.audit_id}`, cleanLow(v.email)]);
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      return res.status(500).json({ ok: false, error: `Undo failed — nothing changed (${cleanStr(e.message).slice(0, 120)}).` });
    } finally { client.release(); }
    try { await branchMaster.loadBranchMasterV12163(pool); } catch (_e) { /* 30 s refresh */ }
    return res.json({ ok: true, status: '↩ Undone' });
  });
  app.post('/api/v12166/branches/:code/classify', async (req, res) => {
    const v = gate(req, res, cmdOnly); if (!v) return;
    const pool = db(res); if (!pool) return;
    const b = req.body || {};
    const status = cleanStr(b.status).toUpperCase();
    const type = cleanStr(b.ownershipType).toUpperCase() || null;
    if (!['ACTIVE', 'HOLD', 'CLOSED'].includes(status)) return res.status(400).json({ ok: false, error: 'Status must be Active, Hold or Closed.' });
    if (type && !branchMaster.OWNERSHIP_TYPES_V12163.includes(type)) return res.status(400).json({ ok: false, error: 'Unknown centre type.' });
    const before = (await pool.query(`SELECT status, ownership_type, canonical_branch FROM branches WHERE branch_code = $1`, [cleanStr(req.params.code)]).catch(() => ({ rows: [] }))).rows[0];
    if (!before) return res.status(404).json({ ok: false, error: 'Branch not found.' });
    await pool.query(`UPDATE branches SET status = $2, ownership_type = $3, master_updated_by = $4, master_updated_at = NOW() WHERE branch_code = $1`, [cleanStr(req.params.code), status, type, cleanLow(v.email)]);
    await pool.query(`INSERT INTO branch_classification_audit (branch_code, bucket, before_json, after_json, reason, actor) VALUES ($1, 'MANUAL_EDIT', $2::jsonb, $3::jsonb, $4, $5)`,
      [cleanStr(req.params.code), JSON.stringify(before), JSON.stringify({ status, ownership_type: type }), cleanStr(b.note).slice(0, 300) || 'Edited by CMD', cleanLow(v.email)]).catch(() => {});
    try { await branchMaster.loadBranchMasterV12163(pool); } catch (_e) { /* 30 s refresh */ }
    return res.json({ ok: true, status: '✓ Saved' });
  });
  app.get('/api/v12166/two-world/check', async (req, res) => {
    const v = gate(req, res, admins); if (!v) return;
    const pool = db(res); if (!pool) return;
    return res.json(Object.assign({ ok: true }, await twoWorldCheckV12166(pool)));
  });

  // ---- Franchise conversion + SLA board ----
  app.get('/api/v12166/sales/conversion', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const pool = db(res); if (!pool) return;
    const kind = cleanLow(req.query.kind) === 'retail' ? 'retail' : 'franchise';
    const s146 = require('./samyak_v12146_sales_cockpit_engine');
    // v12.1.77 (Gate 195 W): an exception here used to leave the request hanging (async handler, no catch).
    const S = await s146.buildScopeV12146(kind, Object.assign({}, req, { query: {} }), Object.assign({ samyakV700: deps.samyakV700 }, deps), pool).catch(() => null);
    if (!S) return res.status(500).json({ ok: false, error: 'Could not count right now.' });
    if (S.deny) return res.status(S.deny.status).json({ ok: false, code: S.deny.code, error: S.deny.error });
    const days = Math.max(1, Math.min(365, parseInt(req.query.days || '30', 10) || 30));
    const conds = S.conds.slice(); const params = S.params.slice();
    params.push(days); conds.push(`${S.K.created} >= NOW() - ($${params.length}::int * INTERVAL '1 day')`);
    const t0 = Date.now();
    // v12.1.77: 18-Dec 500 ×5 (9–22 s) — the 30-day count is one Seq Scan (cost ~3.2k, 82 % of rows in the window, so no
    // index helps); it timed out waiting behind a busy pool. Now: cached 60 s per scope, identical counts in flight shared,
    // run in a READ ONLY transaction with a 6 s server-side statement timeout, and a busy database answers with the
    // last good count for this scope (≤ 30 min, stale: true). Same fields as before.
    const sql = `/*q:v12166-conv*/ /* samyak:heavy-read */ SELECT COUNT(*)::int AS leads, COUNT(*) FILTER (WHERE ${S.K.visited})::int AS visits,
        COUNT(*) FILTER (WHERE ${S.K.converted})::int AS admissions, COUNT(*) FILTER (WHERE ${S.K.visited} AND ${S.K.converted})::int AS visit_admissions
      FROM ${S.K.table} WHERE ${conds.join(' AND ')}`;
    const nowFn = typeof deps.now === 'function' ? deps.now : Date.now;
    const got = await s146.cachedReadV12177(pool, s146.cacheKeyV12177(['v12166-conv', kind, days, conds, params]),
      () => s146.withReadTxV12177(pool, s146.READ_TX_TIMEOUT_MS_V12177, (q) => q.query(sql, params)).then((r) => {
        const row = r && r.rows && r.rows[0];
        if (!row) throw new Error('no count row');
        return row;
      }), Object.assign({ tag: 'v12166-conv', now: nowFn }, s146.CONV_CACHE_V12177))
      .catch((e) => { console.warn('[v12.1.77] conversion count failed', (e && e.code) || (s146.isDbBusyErrorV12177(e) ? 'DB_BUSY' : 'n/a')); return null; }); // kind only
    if (!got || !got.value) return res.status(500).json({ ok: false, error: 'Could not count right now.' });
    const row = got.value;
    const m = conversionMetricsV12166({ leads: row.leads, visits: row.visits, admissions: row.admissions, visitAdmissions: row.visit_admissions });
    return res.json(Object.assign({ ok: true, kind, days, ms: Date.now() - t0 }, m, got.stale ? { stale: true, staleAgeS: Math.round(got.ageMs / 1000) } : {}));
  });
  app.get('/api/v12166/sales/sla-board', async (req, res) => {
    const v = gate(req, res, (x) => x.isCmd || x.isSubAdmin || x.isFranchiseTeam || /counsel|manager/i.test(cleanStr(x.role))); if (!v) return;
    const pool = db(res); if (!pool) return;
    const s146 = require('./samyak_v12146_sales_cockpit_engine');
    const S = await s146.buildScopeV12146('retail', Object.assign({}, req, { query: {} }), Object.assign({ samyakV700: deps.samyakV700 }, deps), pool);
    if (S.deny) return res.status(S.deny.status).json({ ok: false, code: S.deny.code, error: S.deny.error });
    const conds = S.conds.slice(); conds.push(`last_talked_at IS NULL AND ${S.K.zeroTouch} AND ${S.K.active} AND created_at >= NOW() - INTERVAL '3 days'`);
    const r = await pool.query(`/*q:v12166-sla*/ SELECT lead_id, branch_canon, counselor_name, created_at FROM ${S.K.table} WHERE ${conds.join(' AND ')} ORDER BY created_at ASC LIMIT 300`, S.params).catch(() => ({ rows: [] }));
    const nowMs = Date.now();
    const items = r.rows.map((x) => Object.assign({ leadId: x.lead_id, branch: x.branch_canon, counsellor: x.counselor_name }, slaPlanV12166({ createdAt: x.created_at, touched: false }, nowMs)))
      .filter((x) => x.state !== 'OK' && x.state !== 'WITHIN_SLA');
    const mode = await setting(pool, 'lead_sla_handover_v12166');
    return res.json({ ok: true, mode: cleanStr(mode && mode.value) || 'BOARD_ONLY', quietHoursNow: isQuietHoursOkV12166(nowMs), handover: items.filter((x) => x.state === 'HANDOVER').length, aiFollowUp: items.filter((x) => x.state === 'AI_FOLLOW_UP').length, items: items.slice(0, 100) });
  });

  // ---- Partner Support tickets ----
  app.get('/api/v12166/partner-tickets', async (req, res) => {
    const v = gate(req, res, partnerSupport); if (!v) return;
    const pool = db(res); if (!pool) return;
    const r = await pool.query(`SELECT ticket_id, partner_branch, category, subject, status, assigned_to, linked_task_id, triage_lane, triage_status, resolution_note, resolved_by, resolved_at, created_at, updated_at
        FROM partner_support_tickets ORDER BY (LOWER(COALESCE(status,'')) IN ('resolved','closed')), created_at DESC LIMIT 300`).catch(() => ({ rows: [] }));
    return res.json({ ok: true, items: r.rows.map((t) => Object.assign({ id: t.ticket_id, branch: t.partner_branch, subject: t.subject, status: t.status, lane: t.triage_lane, taskId: t.linked_task_id,
      note: t.resolution_note, resolvedBy: t.resolved_by, resolvedAt: t.resolved_at, createdAt: t.created_at }, partnerTicketRouteV12166(t))) });
  });
  app.post('/api/v12166/partner-tickets/:id/resolve', async (req, res) => {
    const v = gate(req, res, (x) => isPartnerSupportLeadV12166(x)); if (!v) return;
    const pool = db(res); if (!pool) return;
    const note = cleanStr((req.body || {}).note).slice(0, 1000);
    if (note.length < 5) return res.status(400).json({ ok: false, error: 'Write the decision in a short note (5+ characters).' });
    const t = (await pool.query(`SELECT * FROM partner_support_tickets WHERE ticket_id = $1`, [cleanStr(req.params.id)]).catch(() => ({ rows: [] }))).rows[0];
    if (!t) return res.status(404).json({ ok: false, error: 'Ticket not found.' });
    const rt = partnerTicketRouteV12166(t);
    if (rt.partnerFeeReduction && !v.isCmd) return res.status(403).json({ ok: false, code: 'CMD_DECIDES_MONEY_V12166', error: 'Waivers, refunds and fee reductions are decided by CMD. Add your recommendation as a task note.' });
    const u = await pool.query(`UPDATE partner_support_tickets SET status = 'Resolved', resolution_note = $2, resolved_by = $3, resolved_at = NOW(), triage_status = 'AUTO_GUIDED',
          mom_notes = left(COALESCE(mom_notes,'') || E'\n' || $4, 8000), updated_at = NOW() WHERE ticket_id = $1 AND LOWER(COALESCE(status,'')) NOT IN ('resolved','closed') RETURNING ticket_id`,
    [t.ticket_id, note, cleanLow(v.email), `[${istNow()}] Decided by ${cleanLow(v.email).split('@')[0]}: ${note}`]).catch(() => ({ rowCount: 0 }));
    if (!u.rowCount) return res.status(409).json({ ok: false, error: 'Already resolved.' });
    await pool.query(`UPDATE samyak_v1213_tasks SET status = 'DONE', completed_at = NOW(), notes = left(COALESCE(notes,'') || E'\nDecision: ' || $2, 4000), updated_at = NOW() WHERE task_id = $1`, [`TSK-${t.ticket_id}`, note]).catch(() => {});
    await pool.query(`INSERT INTO samyak_v12163_approval_events (item_key, category, owner_key, action, actor, note, snapshot_json) VALUES ($1, $2, 'PARTNER_SUPPORT', 'APPROVED', $3, $4, $5::jsonb)`,
      [`PST:${t.ticket_id}`, rt.category, cleanLow(v.email), note, JSON.stringify({ title: t.subject, branch: t.partner_branch })]).catch(() => {});
    return res.json({ ok: true, status: '✓ Decided and closed' });
  });

  // ---- Royalty governance ----
  app.get('/api/v12166/royalty/governance', async (req, res) => {
    const v = gate(req, res, (x) => x.isCmd || x.isAccounts || isPartnerSupportLeadV12166(x)); if (!v) return;
    const pool = db(res); if (!pool) return;
    const r = await pool.query(`SELECT g.*, b.branch_name FROM samyak_v12166_royalty_governance g LEFT JOIN branches b ON b.branch_code = g.branch_code ORDER BY g.updated_at DESC LIMIT 300`).catch(() => ({ rows: [] }));
    const st = await setting(pool, 'royalty_governance_v12166');
    const bills = await pool.query(`SELECT COUNT(*)::int AS n FROM partner_royalty_ledger_v12130`).catch(() => ({ rows: [{ n: null }] }));
    return res.json({ ok: true, mode: cleanStr(st && st.value) || 'ON', billsInLedger: bills.rows[0].n, items: r.rows });
  });
  app.post('/api/v12166/royalty/governance/:branch/:ym/override', async (req, res) => {
    const v = gate(req, res, cmdOnly); if (!v) return;
    const pool = db(res); if (!pool) return;
    const note = cleanStr((req.body || {}).note).slice(0, 300);
    if (note.length < 5) return res.status(400).json({ ok: false, error: 'Write a short reason (5+ characters).' });
    const r = await pool.query(`UPDATE samyak_v12166_royalty_governance SET stage = 'OVERRIDDEN', override_by = $3, override_note = $4, updated_at = NOW() WHERE branch_code = $1 AND billing_ym = $2 RETURNING branch_code`,
      [cleanStr(req.params.branch), cleanStr(req.params.ym), cleanLow(v.email), note]).catch(() => ({ rowCount: 0 }));
    if (!r.rowCount) return res.status(404).json({ ok: false, error: 'No hold found for that centre and month.' });
    HELD_CACHE_V12166.at = 0;
    return res.json({ ok: true, status: '✓ Hold lifted by CMD' });
  });

  // ---- CMD Away Mode + Due Desk ----
  app.get('/api/v12166/settings/away-mode', async (req, res) => {
    const v = gate(req, res, cmdOnly); if (!v) return;
    const pool = db(res); if (!pool) return;
    const s = await setting(pool, 'cmd_away_mode_v12166');
    const outbox = await pool.query(`SELECT status, COUNT(*)::int AS n FROM samyak_v12166_email_outbox GROUP BY 1`).catch(() => ({ rows: [] }));
    return res.json({ ok: true, awayMode: cleanStr(s && s.value).toUpperCase() === 'ON', outbox: outbox.rows, mailGateway: require('./samyak_v12138_direct_google_mail_helper').mailGatewayConfiguredV12138() });
  });
  app.post('/api/v12166/settings/away-mode', async (req, res) => {
    const v = gate(req, res, cmdOnly); if (!v) return;
    const pool = db(res); if (!pool) return;
    const on = (req.body || {}).on === true || cleanStr((req.body || {}).on).toUpperCase() === 'ON';
    await pool.query(`INSERT INTO samyak_v12163_settings (key, value, updated_by, updated_at) VALUES ('cmd_away_mode_v12166', $1, $2, NOW())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [on ? 'ON' : 'OFF', cleanLow(v.email)]);
    return res.json({ ok: true, awayMode: on, status: on ? '✓ Away Mode on — P0 blockers come to your e-mail' : '✓ Away Mode off' });
  });
  app.get('/api/v12166/desks/due/third-ptp', async (req, res) => {
    const v = gate(req, res, accountsOrAdmin); if (!v) return;
    const pool = db(res); if (!pool) return;
    const r = await pool.query(`/*q:v12166-ptp*/ SELECT enrollment_id, student_name, branch_name AS branch, ptp_total, broken_ptp, next_ptp_date FROM samyak_v12148_student_pulse WHERE COALESCE(ptp_total,0) >= 3 ORDER BY ptp_total DESC, broken_ptp DESC LIMIT 300`).catch(() => ({ rows: [], missing: true }));
    return res.json({ ok: true, rule: '2 promises to pay are free; the 3rd raises a flag', items: r.rows.map((x) => ({ enrolmentId: x.enrollment_id, student: x.student_name, branch: x.branch, promises: num(x.ptp_total), broken: num(x.broken_ptp), nextPromise: x.next_ptp_date, flag: thirdPtpFlagV12166(x.ptp_total) })) });
  });

  // ---- Release run ----
  app.post('/api/v12166/admin/release/run', async (req, res) => {
    const v = gate(req, res, cmdOnly); if (!v) return;
    const pool = db(res); if (!pool || typeof pool.connect !== 'function') return;
    const b = req.body || {};
    const mode = cleanStr(b.mode).toUpperCase() === 'APPLY' ? 'APPLY' : 'DRY_RUN';
    if (mode === 'APPLY' && cleanStr(b.confirm) !== 'COMMIT') return res.status(400).json({ ok: false, error: 'Type COMMIT to apply.' });
    const rep = await runReleaseV12166(pool, { mode, actor: v.email, deps });
    rep.reportId = await saveReportV12166(pool, rep, v.email);
    return res.json(rep);
  });
}

module.exports = {
  VER_V12166,
  EXPENSE_CATEGORIES_V12166,
  BANK_ACCOUNTS_V12166,
  FRANCHISE_SOURCES_V12166,
  FRANCHISE_OWNERS_V12166,
  BRANCH_ALIAS_MAP_V12166,
  RETIRED_STATUSES_V12166,
  PARTNER_LIST_PATHS_V12166,
  canonicalExpenseCategoryV12166,
  canonicalBankV12166,
  hasProofAttachmentV12166,
  validateMastersSubmitV12166,
  createMastersSubmitGuardV12166,
  franchiseSourceOfV12166,
  franchiseSourceSqlV12166,
  ownerFilterPolicyV12166,
  conversionMetricsV12166,
  isQuietHoursOkV12166,
  workingMinutesBetweenV12166,
  slaPlanV12166,
  planBranchCleanupV12166,
  isBrandOwnedWorldV12166,
  rowIsBrandOwnedV12166,
  twoWorldFilterV12166,
  createTwoWorldGuardV12166,
  partnerTicketRouteV12166,
  royaltyGovernanceStepV12166,
  thirdPtpFlagV12166,
  guidedEmailV12166,
  queueGuidedEmailV12166,
  isPartnerSupportLeadV12166,
  runReleaseV12166,
  twoWorldCheckV12166,
  releaseMarkdownV12166,
  saveReportV12166,
  runGovernanceTickV12166,
  onDaytimeBlockerV12166,
  syncPartnerTaskToTicketV12166,
  createRoyaltyHoldGuardV12166,
  mountV12166Routes
};
