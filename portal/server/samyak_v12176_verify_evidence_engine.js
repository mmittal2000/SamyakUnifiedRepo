'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.76 (Gate 196) — Verify evidence engine
 * ============================================================================
 * CMD rules (18-Dec-2026): close most Verify items ourselves, from evidence; leave only real double-liability
 * conflicts (target < ~20) for one person (Shankar), grouped in a FEW categories, each with a one-line summary,
 * a count, ₹ and ONE approve-all. Partner / JV branch entries (Arpita JV included) are off every Head Office queue.
 *
 * Categories (in this order of precedence):
 *   PROVEN_DUPLICATE — the same entry twice, proven (definitions below). Keep one live, cancel the copy.
 *   PARTNER_JV       — the entry belongs to a Partner / JV branch (Franchise, Arpita JV, Mamta JV). Off HO queues;
 *                      shown live; the partner runs its own money.
 *   RELEASE          — held, but nothing wrong was found (or the two entries are proven different). Show live.
 *   REAL_CONFLICT    — looks like the same money twice, but nothing proves it either way. One Yes / No for Shankar,
 *                      in tabs New · Due · Expense · Hisab · Custodian · Bank.
 *
 * PROVEN DUPLICATE (conservative; every rule needs the BASE MATCH first):
 *   BASE MATCH = same kind of entry (New / Due / Expense / Handover), the same amount (> ₹0), and the same person —
 *     the same student ID (or the same student name at the same branch) for fees; the same branch for expenses.
 *   … plus ONE of:
 *   P1 SAME_SCREENSHOT  — both entries carry the identical payment screenshot (byte-identical upload ≥ 8 KB, or the
 *                         same stored proof file).
 *   P2 SAME_UTR         — the same bank reference (UTR, ≥ 6 letters/digits incl. ≥ 4 digits, not a placeholder),
 *                         payment dates within 3 days.
 *   P3 SAME_RECEIPT_NO  — the same real receipt number (≥ 3 characters, not a year) on the same date
 *                         (CMD v12.1.73c rule).
 *   P4 SAME_HISAB_REF   — expenses / handovers: the same Hisab entry number (HK-YYMMDD-NNNN), on the same date or with
 *                         the date written inside the number matching one of the two entries (CMD v12.1.73c rule).
 *   P5 SAME_MOBILE_COURSE_MINUTES — new admissions / registrations: the same 10-digit mobile and the same course,
 *                         created within 30 minutes of each other.
 *   P6 SAME_SUBMITTER_MINUTES — the same person submitted both within 10 minutes (a double submit).
 *                         P5 / P6 use creation times, so for forms they apply only when BOTH are portal entries (a
 *                         Sheet import's creation time is the import run, not the submit).
 *   P7 SAME_REQUEST_KEY — both carry the same request (idempotency) key.
 *   P8 SAME_SHEET_ROW   — the same Sheet row imported twice by two importers ("SH1046-EXP-21" and "EXP-21").
 *   P9 SHEET_ECHO_OF_PORTAL_ENTRY — one is a portal entry, the other a Sheet re-import of it: the same person entered
 *                         both, the same payment date, and the Sheet copy arrived after the portal entry (within 7 days).
 *                         This is the echo the v12.1.73 guard was built for; it is never applied to an ADM- lump.
 *   P10 SAME_PERSON_SAME_DAY — student IDs only: the same 10-digit mobile, name, course and branch, both IDs created
 *                         the same IST day.
 *   Never proof on its own: the same amount + date (monthly instalments look like that), an earlier automatic
 *   "possible duplicate" link, a sheet echo marker. An admissions-sheet lump (ADM-…) is never cancelled
 *   automatically (CMD v12.1.73c). Contradicting evidence (two different UTRs / receipt numbers / Hisab numbers, or
 *   payment dates 20+ days apart) turns a "proven" pair into a REAL_CONFLICT.
 * PROVEN DIFFERENT (→ RELEASE): the BASE MATCH fails (different amount, person or kind), two different valid UTRs,
 *   two different real receipt numbers, two different Hisab entry numbers, or payment dates ≥ 20 days apart.
 *
 * MONEY WRITES ARE PREPARED, NEVER RUN BY DEFAULT. settlePlanV12176 lists exactly what settling would change
 * (cancel a live copy · show a held entry live · move a payment off a cancelled duplicate ID). applySettlementV12176
 * refuses unless ALL hold: env SAMYAK_V12176_SETTLE_WRITES=1 (default OFF), the CMD's own verified identity, the
 * backup table from migration v12176/002 exists, and the body carries the exact confirm phrase. It writes a full-row
 * backup + an audit row (samyak_data_fix_audit_v12173) before each change, in one transaction.
 * ============================================================================
 */

const VER_V12176E = 'v12.1.76-evidence';
const CATEGORIES_V12176 = Object.freeze(['PROVEN_DUPLICATE', 'PARTNER_JV', 'RELEASE', 'REAL_CONFLICT']);
const TABS_V12176 = Object.freeze(['NEW', 'DUE', 'EXPENSE', 'HISAB', 'CUSTODIAN', 'BANK']);
const TAB_LABEL_V12176 = Object.freeze({ NEW: 'New', DUE: 'Due', EXPENSE: 'Expense', HISAB: 'Hisab', CUSTODIAN: 'Custodian', BANK: 'Bank' });
const CATEGORY_TEXT_V12176 = Object.freeze({
  PROVEN_DUPLICATE: { title: 'Same entry twice — proven', line: 'Each pair has the same screenshot, UTR, receipt / Hisab number, or was sent twice within minutes. We keep one and cancel the copy.', approve: 'Keep one, cancel the copies' },
  PARTNER_JV: { title: 'Partner / JV branches', line: 'These branches run their own money. Their entries come off Head Office approvals and show live.', approve: 'Show all live' },
  RELEASE: { title: 'Held, nothing wrong found', line: 'Checked against the other entry: different payment, amount or person. They show live everywhere.', approve: 'Show all live' },
  REAL_CONFLICT: { title: 'Needs Shankar — possible double money', line: 'Looks like the same money twice, but nothing proves it either way. One Yes / No each.', approve: 'Accept all our recommendations' }
});
const GROUP_TEXT_V12176 = Object.freeze({
  SHEET_LUMP: { title: 'Admissions-sheet total = one portal payment', line: 'Same student, same amount, same day. Your 17-Dec rule keeps sheet totals from being cancelled automatically, so one Yes settles them all.', recommend: 'YES' },
  TWO_SHEET_ROWS: { title: 'Two Sheet rows for one payment?', line: 'Two different Sheet rows: same student or branch, same amount, same day, same person. No screenshot or UTR to tell them apart.', recommend: 'YES' },
  ONE_BY_ONE: { title: 'Check one by one', line: 'Mixed or contradicting evidence. Each needs your Yes / No.', recommend: '' }
});
const PROOF_TEXT_V12176 = Object.freeze({
  SAME_SCREENSHOT: 'the same payment screenshot is attached to both',
  SAME_UTR: 'the same bank UTR',
  SAME_RECEIPT_NO: 'the same receipt number on the same date',
  SAME_HISAB_REF: 'the same Hisab entry number on the same date',
  SAME_MOBILE_COURSE_MINUTES: 'the same mobile and course, created minutes apart',
  SAME_SUBMITTER_MINUTES: 'sent twice by the same person within minutes',
  SAME_REQUEST_KEY: 'the same request key (one submit saved twice)',
  SAME_SHEET_ROW: 'the same Sheet row was imported twice',
  SHEET_ECHO_OF_PORTAL_ENTRY: 'the Sheet copy of a portal entry by the same person, same day',
  SAME_PERSON_SAME_DAY: 'the same mobile, name, course and branch, both IDs made the same day'
});
const DISTINCT_TEXT_V12176 = Object.freeze({
  DIFF_AMOUNT: 'different amounts', DIFF_PERSON: 'different students or branches', DIFF_KIND: 'different kinds of entry',
  DIFF_UTR: 'two different bank UTRs', DIFF_RECEIPT_NO: 'two different receipt numbers', DIFF_HISAB_REF: 'two different Hisab entry numbers',
  FAR_APART: 'payment dates 20+ days apart', TWIN_MISSING: 'the other entry no longer exists'
});
const SETTLE_SWITCH_ENV_V12176 = 'SAMYAK_V12176_SETTLE_WRITES';
const SETTLE_CONFIRM_V12176 = 'SETTLE VERIFY v12176';
const MIN_SHOT_CHARS_V12176 = 11000; // ≈ 8 KB of image as base64 (the ≥ 8 KB upload guard)

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function alnumUp(v) { return cleanStr(v).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function nameKey(v) { return cleanLow(v).replace(/^[a-z]{2,4}\s*-\s*/, '').replace(/[^a-z]/g, ''); }
function brKey(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function ymd(v) { const m = /(\d{4}-\d{2}-\d{2})/.exec(cleanStr(v)); return m ? m[1] : ''; }
function dayNo(s) { const t = Date.parse(`${s}T00:00:00Z`); return Number.isFinite(t) ? Math.round(t / 86400000) : null; }
function inr(n) { return '₹' + Math.round(num(n)).toLocaleString('en-IN'); }
function isDeadStatus(st) { return /(VOID|QUARANTIN|CANCEL|REJECT|DELETED)/.test(cleanStr(st).toUpperCase()); }

// ---------------------------------------------------------------------------
// Normalisers (pure)
// ---------------------------------------------------------------------------
const UTR_JUNK_V12176 = /^(NA|NIL|NONE|CASH|PAID|ONLINE|UPI|GPAY|PHONEPE|PAYTM|BANK|NEFT|IMPS|RTGS|TRANSFER|CHECKED|OK|YES|NO|TEST)$/;
function normUtrV12176(v) {
  const s = alnumUp(v);
  if (s.length < 6 || UTR_JUNK_V12176.test(s)) return '';
  if ((s.match(/\d/g) || []).length < 4) return '';
  if (/^(\d)\1+$/.test(s)) return '';
  return s;
}
function normReceiptV12176(v) {
  const s = alnumUp(v);
  if (s.length < 3 || /^20\d\d$/.test(s) || /^0+$/.test(s)) return '';
  return s;
}
function hisabRefV12176(...texts) {
  for (const t of texts) { const m = /HK-\d{6}-\d{4}/i.exec(cleanStr(t)); if (m) return m[0].toUpperCase(); }
  return '';
}
function hisabDateV12176(ref) { const m = /^HK-(\d{2})(\d{2})(\d{2})-/.exec(cleanStr(ref)); return m ? `20${m[1]}-${m[2]}-${m[3]}` : ''; }
/** "SH1046-EXP-21" and "EXP-21" are the same Sheet row: strip the importer prefix. Only plain sheet-row ids qualify. */
function sheetRowKeyV12176(id) { const s = cleanStr(id).toUpperCase().replace(/^SH\d+-/, ''); return /^(DUE|NEW|EXP)-\d+$/.test(s) ? s : ''; }
function mobile10V12176(v) {
  const d = cleanStr(v).replace(/\D/g, '');
  const m = d.length >= 10 ? d.slice(-10) : '';
  return /^[6-9]\d{9}$/.test(m) ? m : '';
}
function kindOfFormV12176(formType) {
  const t = cleanStr(formType).toUpperCase();
  if (/^(NEW_ADMISSION|NEW)$/.test(t)) return 'NEW';
  if (/^(DUE_RECEIPT|DUE)$/.test(t)) return 'DUE';
  if (/EXPENSE/.test(t)) return 'EXPENSE';
  if (/SETTLEMENT|HANDOVER|CUSTODIAN/.test(t)) return 'CUSTODIAN';
  return 'OTHER';
}
/** Sheet re-imports and admissions-sheet lumps (the v12.1.73 echo-guard patterns). */
function isSheetImportIdV12176(id) { return /^(SH\d+-|ADM-|(DUE|NEW|EXP)-\d+($|-))/i.test(cleanStr(id)); }
function isAdmLumpIdV12176(id) { return /^ADM-/i.test(cleanStr(id)); }

/** Facts about one submitted form (no names leave this object except keys). */
function formFactsV12176(row, ctx) {
  if (!row) return null;
  const p = (row.payload_json && typeof row.payload_json === 'object') ? row.payload_json : {};
  const c = ctx || {};
  const id = cleanStr(row.form_id);
  const receipt = (c.receiptsByForm && c.receiptsByForm.get(id)) || null;
  const utrRaw = cleanStr(p.utrNo) || cleanStr(p.utrOrReceiptNo) || ((/UTR\/Ref:\s*(\w+)/i.exec(cleanStr(row.remarks)) || [])[1] || '') || cleanStr(receipt && receipt.utr_number);
  const pay = ymd(p.paymentAtIst) || ymd(p.feeReceivingDate) || ymd(row.submitted_date) || ymd(p.date);
  const proofIds = new Set();
  const pm = /\/forms\/proof\/([A-Za-z0-9_-]{6,})/.exec(cleanStr(row.proof_url || p.proofUrl));
  if (pm) proofIds.add(pm[1]);
  return {
    id,
    kind: kindOfFormV12176(row.form_type),
    formType: cleanStr(row.form_type),
    eid: alnumUp(row.enrolment_id || p.enrolmentId),
    who: nameKey(p.studentName || row.student_or_title),
    branch: brKey(row.branch || p.branch),
    amountRs: Math.round(num(row.amount_rs)),
    mode: cleanLow(row.mode || p.mode),
    payDate: pay,
    createdMs: row.created_at ? new Date(row.created_at).getTime() : 0,
    submitter: nameKey(row.submitted_by || p.addedBy),
    utr: normUtrV12176(utrRaw),
    receiptNo: normReceiptV12176(p.receiptNo),
    hisabRef: hisabRefV12176(row.remarks, row.student_or_title, p.remarks),
    mobile: mobile10V12176(p.mobile),
    course: brKey(p.course),
    requestKey: cleanStr(row.idempotency_key || p.idempotencyKey),
    shots: (c.shotsByForm && c.shotsByForm.get(id)) || new Set(),
    proofIds,
    live: !isDeadStatus(row.settlement_status),
    status: cleanStr(row.settlement_status),
    sheetImport: isSheetImportIdV12176(id),
    sheetRowKey: sheetRowKeyV12176(id),
    admLump: isAdmLumpIdV12176(id)
  };
}

/** Facts about one admission (student ID). */
function studentFactsV12176(row, ctx) {
  if (!row) return null;
  const c = ctx || {};
  const id = cleanStr(row.enrollment_id);
  const forms = (c.liveFormsByEid && c.liveFormsByEid.get(alnumUp(id))) || { n: 0, rs: 0 };
  return {
    id, kind: 'NEW', eid: alnumUp(id), who: nameKey(row.student_name), branch: brKey(row.branch_code),
    mobile: mobile10V12176(row.mobile_raw), course: brKey(row.course_name), createdMs: row.created_at ? new Date(row.created_at).getTime() : 0,
    status: cleanStr(row.status).toUpperCase() || 'ACTIVE', live: !/CANCEL|INACTIVE|DELETED|MERGED/.test(cleanStr(row.status).toUpperCase()),
    paidRs: Math.round(num(row.total_paid)), liveForms: forms.n, liveFormsRs: Math.round(forms.rs), submitter: nameKey(row.created_by)
  };
}

// ---------------------------------------------------------------------------
// Pair evidence (pure)
// ---------------------------------------------------------------------------
function sharesAny(a, b) { for (const x of a || []) if (b && b.has(x)) return true; return false; }
function istDayV12176(ms) { return new Date(ms + 19800000).toISOString().slice(0, 10); }
function minutesApart(a, b) { return a.createdMs && b.createdMs ? Math.abs(a.createdMs - b.createdMs) / 60000 : Infinity; }
function daysApart(a, b) { const x = dayNo(a.payDate); const y = dayNo(b.payDate); return x == null || y == null ? null : Math.abs(x - y); }

function formPairEvidenceV12176(a, b) {
  const proof = []; const distinct = [];
  if (!a || !b) return { base: false, proof, distinct: ['TWIN_MISSING'] };
  const sameKind = a.kind === b.kind;
  const sameAmount = a.amountRs > 0 && a.amountRs === b.amountRs;
  const fee = a.kind === 'NEW' || a.kind === 'DUE';
  const samePerson = fee
    ? Boolean((a.eid && a.eid === b.eid) || (!(a.eid && b.eid) && a.who && a.who === b.who && a.branch === b.branch))
    : Boolean(a.branch && a.branch === b.branch);
  if (!sameKind) distinct.push('DIFF_KIND');
  if (!sameAmount) distinct.push('DIFF_AMOUNT');
  if (!samePerson) distinct.push('DIFF_PERSON');
  const base = sameKind && sameAmount && samePerson;
  const dd = daysApart(a, b);
  const sameDay = dd === 0;
  if (a.utr && b.utr && a.utr !== b.utr) distinct.push('DIFF_UTR');
  if (a.receiptNo && b.receiptNo && a.receiptNo !== b.receiptNo && a.receiptNo !== alnumUp(b.id) && b.receiptNo !== alnumUp(a.id)) distinct.push('DIFF_RECEIPT_NO');
  if (a.hisabRef && b.hisabRef && a.hisabRef !== b.hisabRef) distinct.push('DIFF_HISAB_REF');
  if (dd != null && dd >= 20) distinct.push('FAR_APART');
  if (base) {
    if (sharesAny(a.shots, b.shots) || sharesAny(a.proofIds, b.proofIds)) proof.push('SAME_SCREENSHOT');
    if (a.utr && a.utr === b.utr && dd != null && dd <= 3) proof.push('SAME_UTR');
    if (a.receiptNo && a.receiptNo === b.receiptNo && sameDay) proof.push('SAME_RECEIPT_NO');
    // the Hisab number is one ledger entry; its own date (HK-YYMMDD-…) must match one of the two entries' dates
    if (a.hisabRef && a.hisabRef === b.hisabRef && (sameDay || [a.payDate, b.payDate].includes(hisabDateV12176(a.hisabRef)))) proof.push('SAME_HISAB_REF');
    // the same Sheet row imported twice (SH1046-EXP-21 and EXP-21)
    if (a.sheetImport && b.sheetImport && a.sheetRowKey && a.sheetRowKey === b.sheetRowKey && a.id !== b.id) proof.push('SAME_SHEET_ROW');
    // a portal entry and its Sheet re-import: same person entered it, same payment date, the copy came in after the original
    if (sameDay && a.submitter && a.submitter === b.submitter && a.sheetImport !== b.sheetImport && !a.admLump && !b.admLump) {
      const orig = a.sheetImport ? b : a; const echo = a.sheetImport ? a : b;
      if (orig.createdMs && echo.createdMs && echo.createdMs >= orig.createdMs - 60000 && echo.createdMs - orig.createdMs <= 7 * 86400000) proof.push('SHEET_ECHO_OF_PORTAL_ENTRY');
    }
    // creation times are real submit times only for portal entries (a Sheet import's time is the import run)
    const portalBoth = !a.sheetImport && !b.sheetImport;
    if (portalBoth && a.kind === 'NEW' && a.mobile && a.mobile === b.mobile && a.course && a.course === b.course && minutesApart(a, b) <= 30) proof.push('SAME_MOBILE_COURSE_MINUTES');
    if (portalBoth && a.submitter && a.submitter === b.submitter && minutesApart(a, b) <= 10) proof.push('SAME_SUBMITTER_MINUTES');
    if (a.requestKey && a.requestKey === b.requestKey) proof.push('SAME_REQUEST_KEY');
  }
  return { base, proof, distinct };
}

function studentPairEvidenceV12176(a, b) {
  const proof = []; const distinct = [];
  if (!a || !b) return { base: false, proof, distinct: ['TWIN_MISSING'] };
  const sameMobile = Boolean(a.mobile && a.mobile === b.mobile);
  const sameCourse = Boolean(a.course && a.course === b.course);
  const sameName = Boolean(a.who && a.who === b.who);
  if (!sameMobile && !sameName) distinct.push('DIFF_PERSON');
  if (a.course && b.course && !sameCourse) distinct.push('DIFF_KIND');
  const base = (sameMobile || sameName) && sameCourse;
  if (base) {
    if (sameMobile && minutesApart(a, b) <= 30) proof.push('SAME_MOBILE_COURSE_MINUTES');
    if (a.submitter && a.submitter === b.submitter && minutesApart(a, b) <= 10) proof.push('SAME_SUBMITTER_MINUTES');
    // all four the same (mobile, name, course, branch) and both IDs created the same day
    if (sameMobile && sameName && a.branch && a.branch === b.branch && a.createdMs && b.createdMs && istDayV12176(a.createdMs) === istDayV12176(b.createdMs)) proof.push('SAME_PERSON_SAME_DAY');
  }
  return { base, proof, distinct };
}

// ---------------------------------------------------------------------------
// Ownership (Partner / JV)
// ---------------------------------------------------------------------------
/** 'BRAND_OWNED' | 'ARPITA_JV' | 'MAMTA_JV' | 'FRANCHISE' | 'HO' | 'UNKNOWN' from the canonical branch master; the item's
 *  own group label is the fallback when the master does not know the branch. */
function ownershipV12176(branch, groupHint, bm) {
  const o = require('./samyak_v12176_partner_scope').branchOwnershipV12176(branch, bm);
  if (o !== 'UNKNOWN') return o;
  const g = cleanLow(groupHint);
  if (/arpita/.test(g)) return 'ARPITA_JV';
  if (/mamta/.test(g)) return 'FRANCHISE'; // CMD 18-Dec: Mamta = pure franchise, not JV
  if (/franchise|partner/.test(g)) return 'FRANCHISE';
  if (/company|brand/.test(g)) return 'BRAND_OWNED';
  return 'UNKNOWN';
}
function isPartnerJvOwnershipV12176(o) { return ['ARPITA_JV', 'MAMTA_JV', 'FRANCHISE', 'PARTNER'].includes(cleanStr(o).toUpperCase()); }

// ---------------------------------------------------------------------------
// One item → category, tab, plain-English card, planned changes
// ---------------------------------------------------------------------------
function tabForV12176(item, a, ev) {
  const kind = cleanLow(item.kind);
  if (/handover|custodian/.test(kind) || (a && a.kind === 'CUSTODIAN')) return 'CUSTODIAN';
  if (ev && ev.distinct.includes('DIFF_UTR') && ev.proof.length) return 'BANK';
  if (/hisab/.test(kind)) return 'HISAB';
  if (a && a.kind === 'EXPENSE') return 'EXPENSE';
  if (a && a.kind === 'DUE') return 'DUE';
  if (item.ref_type === 'STUDENT' || (a && a.kind === 'NEW')) return 'NEW';
  return 'DUE';
}
function kindWordV12176(k) { return { NEW: 'admission payment', DUE: 'due payment', EXPENSE: 'expense', CUSTODIAN: 'cash handover' }[k] || 'entry'; }

/** Which of two proven-duplicate forms stays: the live one; both live → the portal-native one, then the earlier. */
function keeperOfV12176(a, b) {
  if (a.live !== b.live) return a.live ? a : b;
  if (a.admLump !== b.admLump) return a.admLump ? b : a;
  if (a.sheetImport !== b.sheetImport) return a.sheetImport ? b : a;
  const ta = a.createdMs || Infinity; const tb = b.createdMs || Infinity;
  if (ta !== tb) return ta < tb ? a : b;
  return a.id <= b.id ? a : b;   // same time: the same answer whichever way round the pair is listed
}

function classifyItemV12176(item, ctx) {
  const c = ctx || {};
  const amountRs = Math.round(num(item.amount_rs));
  const ownership = ownershipV12176(item.branch, item.branch_group, c.branchMaster);
  const partner = isPartnerJvOwnershipV12176(ownership) || item.source === 'ARPITA_JV';
  const out = {
    id: item.item_id, source: item.source, branch: item.branch, ownership, partner, amountRs,
    category: '', tab: '', group: '', proof: [], distinct: [], changes: [], impactRs: 0, settled: false, card: null
  };
  let a = null; let b = null; let ev = { base: false, proof: [], distinct: [] };
  if (item.ref_type === 'STUDENT') {
    a = studentFactsV12176(c.students && c.students.get(cleanStr(item.ref_id)), c);
    b = item.dup_of ? studentFactsV12176(c.students && c.students.get(cleanStr(item.dup_of)), c) : null;
    if (a && b) ev = studentPairEvidenceV12176(a, b);
    else if (!item.dup_of) ev = { base: false, proof: [], distinct: [] };
    else ev = { base: false, proof: [], distinct: ['TWIN_MISSING'] };
  } else {
    a = formFactsV12176(c.forms && c.forms.get(cleanStr(item.ref_id)), c);
    b = item.dup_of ? formFactsV12176(c.forms && c.forms.get(cleanStr(item.dup_of)), c) : null;
    if (a && b) ev = formPairEvidenceV12176(a, b);
    else if (!item.dup_of) ev = { base: false, proof: [], distinct: [] };
    else ev = { base: false, proof: [], distinct: ['TWIN_MISSING'] };
  }
  out.proof = ev.proof; out.distinct = ev.distinct;
  out.tab = tabForV12176(item, a, ev);
  const contradicted = ev.proof.length > 0 && ev.distinct.some((d) => ['DIFF_UTR', 'DIFF_RECEIPT_NO', 'DIFF_HISAB_REF', 'FAR_APART'].includes(d));
  const lumpInvolved = Boolean((a && a.admLump) || (b && b.admLump));

  if (ev.proof.length && !contradicted && !lumpInvolved && a && b) {
    out.category = 'PROVEN_DUPLICATE';
    if (item.ref_type === 'STUDENT') {
      // keeper = the live ID (item.dup_of); the copy ID should be cancelled and carry no live payment
      const keep = b.live || !a.live ? b : a; const copy = keep === a ? b : a;
      if (copy.live) out.changes.push({ action: 'CANCEL_STUDENT_COPY', table: 'admissions', id: copy.id, keepId: keep.id, amountRs: 0 });
      if (copy.liveForms > 0) out.changes.push({ action: 'MOVE_PAYMENTS_TO_KEEPER', table: 'samyak_submitted_forms_v751', id: copy.id, keepId: keep.id, amountRs: copy.liveFormsRs });
      out.impactRs = copy.liveFormsRs;
    } else {
      const keep = keeperOfV12176(a, b); const copy = keep === a ? b : a;
      if (copy.live) out.changes.push({ action: 'VOID_COPY', table: 'samyak_submitted_forms_v751', id: copy.id, keepId: keep.id, amountRs: copy.amountRs });
      if (!keep.live) out.changes.push({ action: 'RESTORE_KEEPER', table: 'samyak_submitted_forms_v751', id: keep.id, amountRs: keep.amountRs });
      out.impactRs = copy.live ? -copy.amountRs : (keep.live ? 0 : keep.amountRs);
    }
  } else if (partner) {
    out.category = 'PARTNER_JV';
    if (item.ref_type === 'FORM' && a && !a.live) out.changes.push({ action: 'RESTORE_HELD', table: 'samyak_submitted_forms_v751', id: a.id, amountRs: a.amountRs });
    out.impactRs = out.changes.reduce((s, x) => s + x.amountRs, 0);
  } else if (ev.base && !ev.proof.length && !ev.distinct.some((d) => ['DIFF_UTR', 'DIFF_RECEIPT_NO', 'DIFF_HISAB_REF', 'FAR_APART'].includes(d))) {
    out.category = 'REAL_CONFLICT';
  } else if (contradicted || lumpInvolved) {
    out.category = ev.base ? 'REAL_CONFLICT' : 'RELEASE';
  } else {
    out.category = 'RELEASE';
  }
  if (out.category === 'RELEASE') {
    if (item.ref_type === 'FORM' && a && !a.live) out.changes.push({ action: 'RESTORE_HELD', table: 'samyak_submitted_forms_v751', id: a.id, amountRs: a.amountRs });
    if (item.ref_type === 'FORM' && b && !b.live && ev.distinct.length && !ev.distinct.includes('TWIN_MISSING')) out.changes.push({ action: 'RESTORE_HELD', table: 'samyak_submitted_forms_v751', id: b.id, amountRs: b.amountRs });
    out.impactRs = out.changes.reduce((s, x) => s + x.amountRs, 0);
  }
  if (out.category === 'REAL_CONFLICT') {
    out.impactRs = amountRs;
    out.group = lumpInvolved && ev.base ? 'SHEET_LUMP' : (a && b && a.sheetImport && b.sheetImport && ev.base && !ev.proof.length ? 'TWO_SHEET_ROWS' : 'ONE_BY_ONE');
  }
  out.settled = out.changes.length === 0 && out.category !== 'REAL_CONFLICT';
  out.card = cardV12176(item, out, a, b);
  return out;
}

/** Plain-English card: issue · why it matters · ₹ impact · our recommendation (Yes / No). No codes or IDs. */
function cardV12176(item, r, a, b) {
  const k = kindWordV12176(a && a.kind);
  const rs = inr(r.amountRs);
  const proofWords = r.proof.map((p) => PROOF_TEXT_V12176[p]).filter(Boolean);
  const distinctWords = r.distinct.map((d) => DISTINCT_TEXT_V12176[d]).filter(Boolean);
  if (item.ref_type === 'STUDENT') {
    const issue = 'The same student seems to be registered twice.';
    if (r.category === 'PROVEN_DUPLICATE') return { issue, why: `Proof: ${proofWords.join(', ')}. Two IDs split the fee and the dues.`, impact: r.impactRs ? `${inr(r.impactRs)} of payments sit on the extra ID.` : 'No payment sits on the extra ID.', recommendation: 'Keep one ID; cancel the extra one.', recommend: 'YES' };
    if (r.category === 'PARTNER_JV') return { issue, why: 'Partner / JV branch — the partner keeps its own student records.', impact: `${rs} shown on the student.`, recommendation: 'Leave it to the partner; nothing for Head Office.', recommend: 'YES' };
    if (r.category === 'RELEASE') return { issue: 'Two student IDs were flagged as one person.', why: `They differ: ${distinctWords.join(', ') || 'no match found'}.`, impact: 'Both stay as they are.', recommendation: 'Treat them as two different admissions.', recommend: 'NO' };
    return { issue, why: 'Same name or mobile and course, but they were not created minutes apart.', impact: `${rs} may be counted twice.`, recommendation: 'Yes if it is one student; No if two real admissions.', recommend: cleanStr(item.recommendation) === 'NO' ? 'NO' : 'YES' };
  }
  if (r.category === 'PROVEN_DUPLICATE') return { issue: `The same ${k} of ${rs} was entered twice.`, why: `Proof: ${proofWords.join(', ')}. Counting both would add ${rs} that never came in.`, impact: r.impactRs < 0 ? `Totals drop by ${inr(-r.impactRs)} once the copy is cancelled.` : 'Totals already count it once.', recommendation: 'Keep one; cancel the copy.', recommend: 'YES' };
  if (r.category === 'PARTNER_JV') return { issue: `A partner / JV ${k} of ${rs} was waiting for a Head Office check.`, why: 'Partner and JV branches run their own money; royalty is worked out on all money received.', impact: r.impactRs ? `${inr(r.impactRs)} will show live.` : 'Already shows live.', recommendation: 'Show it live; no Head Office approval.', recommend: 'YES' };
  if (r.category === 'RELEASE') return { issue: `A ${k} of ${rs} was held as a possible copy.`, why: `It is a separate entry: ${distinctWords.join(', ') || 'nothing matches another entry'}.`, impact: r.impactRs ? `${inr(r.impactRs)} will show live again.` : 'Already shows live.', recommendation: 'Show it live.', recommend: 'NO' };
  if (r.group === 'SHEET_LUMP') return { issue: `The admissions sheet shows ${rs} for this student, and the portal has one payment of ${rs} the same day.`, why: `If they are the same money, ${rs} is counted twice in fees and revenue.`, impact: `${rs} at stake.`, recommendation: 'Same money — keep the portal payment (it has the screenshot).', recommend: 'YES' };
  if (r.group === 'TWO_SHEET_ROWS') return { issue: `Two Sheet rows of ${rs}, same ${a && a.kind === 'EXPENSE' ? 'branch' : 'student'}, same day, entered by the same person.`, why: `Nothing on the rows tells them apart. If they are the same money, ${rs} is counted twice.`, impact: `${rs} at stake.`, recommendation: 'Same money — keep one row.', recommend: 'YES' };
  const ask = item.in_totals === false ? 'Is the held entry a real, separate payment?' : 'Are these two entries the same money?';
  return { issue: `Two ${k}s of ${rs} for the same ${a && (a.kind === 'NEW' || a.kind === 'DUE') ? 'student' : 'branch'}${a && a.payDate && b && b.payDate === a.payDate ? ' on the same day' : ''}.`, why: `Nothing proves it either way (no shared screenshot, UTR or receipt number). If it is the same money, ${rs} is counted twice.`, impact: `${rs} at stake.`, recommendation: `${ask} ${cleanStr(item.recommendation) === 'YES' ? 'We think: Yes, same money.' : (cleanStr(item.recommendation) === 'NO' ? 'We think: No, two real entries.' : 'We cannot tell.')}`, recommend: ['YES', 'NO'].includes(cleanStr(item.recommendation)) ? cleanStr(item.recommendation) : '' };
}

function classifyAllV12176(items, ctx) { return (items || []).map((it) => classifyItemV12176(it, ctx)); }

/** Per-category summary: count, ₹, one line, tabs (REAL_CONFLICT), planned changes and their ₹. */
function summarizeV12176(classified) {
  const cats = {};
  for (const k of CATEGORIES_V12176) cats[k] = Object.assign({ key: k, count: 0, amountRs: 0, settledAlready: 0, changes: {}, tabs: {}, groups: {} }, CATEGORY_TEXT_V12176[k]);
  for (const r of classified || []) {
    const c = cats[r.category]; if (!c) continue;
    c.count += 1; c.amountRs += r.amountRs; if (r.settled) c.settledAlready += 1;
    for (const ch of r.changes) { const x = c.changes[ch.action] || (c.changes[ch.action] = { count: 0, amountRs: 0 }); x.count += 1; x.amountRs += ch.amountRs; }
    if (r.category === 'REAL_CONFLICT') {
      const t = c.tabs[r.tab] || (c.tabs[r.tab] = { tab: r.tab, label: TAB_LABEL_V12176[r.tab], count: 0, amountRs: 0 }); t.count += 1; t.amountRs += r.amountRs;
      const g = c.groups[r.group] || (c.groups[r.group] = Object.assign({ group: r.group, count: 0, amountRs: 0 }, GROUP_TEXT_V12176[r.group])); g.count += 1; g.amountRs += r.amountRs;
    }
  }
  const total = (classified || []).length;
  return { total, forAPerson: cats.REAL_CONFLICT.count, categories: CATEGORIES_V12176.map((k) => cats[k]) };
}

// ---------------------------------------------------------------------------
// Read-only loader (one short query per source; never writes)
// ---------------------------------------------------------------------------
async function loadEvidenceContextV12176(pool, items) {
  const formIds = new Set(); const eids = new Set();
  for (const it of items || []) {
    if (it.ref_type === 'STUDENT') { if (it.ref_id) eids.add(cleanStr(it.ref_id)); if (it.dup_of) eids.add(cleanStr(it.dup_of)); }
    else { if (it.ref_id) formIds.add(cleanStr(it.ref_id)); if (it.dup_of) formIds.add(cleanStr(it.dup_of)); }
  }
  const ids = Array.from(formIds); const sids = Array.from(eids);
  const ctx = { forms: new Map(), students: new Map(), shotsByForm: new Map(), receiptsByForm: new Map(), liveFormsByEid: new Map() };
  if (ids.length) {
    const f = await pool.query(`/*q:v12176-ev-forms samyak:heavy-read*/ SELECT form_id, form_type, enrolment_id, student_or_title, branch, amount_rs, mode, submitted_by,
        submitted_date, settlement_status, proof_url, remarks, payload_json, created_at, idempotency_key
        FROM samyak_submitted_forms_v751 WHERE form_id = ANY($1::text[])`, [ids]);
    for (const r of f.rows || []) ctx.forms.set(cleanStr(r.form_id), r);
    const s = await pool.query(`/*q:v12176-ev-shots samyak:heavy-read*/ SELECT form_id, proof_id, md5(data_url) AS h FROM samyak_form_attachments_v760
        WHERE form_id = ANY($1::text[]) AND length(data_url) >= $2`, [ids, MIN_SHOT_CHARS_V12176]);
    for (const r of s.rows || []) {
      const k = cleanStr(r.form_id);
      if (!ctx.shotsByForm.has(k)) ctx.shotsByForm.set(k, new Set());
      ctx.shotsByForm.get(k).add(cleanStr(r.h));
    }
    const rc = await pool.query(`/*q:v12176-ev-rcpt samyak:heavy-read*/ SELECT receipt_no, utr_number FROM fee_receipts WHERE receipt_no = ANY($1::text[]) AND COALESCE(utr_number, '') <> ''`, [ids]);
    for (const r of rc.rows || []) ctx.receiptsByForm.set(cleanStr(r.receipt_no), r);
  }
  if (sids.length) {
    const a = await pool.query(`/*q:v12176-ev-adm samyak:heavy-read*/ SELECT enrollment_id, student_name, mobile_raw, course_name, branch_code, status, total_paid, created_at, created_by
        FROM admissions WHERE enrollment_id = ANY($1::text[])`, [sids]);
    for (const r of a.rows || []) ctx.students.set(cleanStr(r.enrollment_id), r);
    const keys = sids.map(alnumUp);
    const lf = await pool.query(`/*q:v12176-ev-lf samyak:heavy-read*/ SELECT upper(regexp_replace(coalesce(enrolment_id, ''), '[^A-Za-z0-9]', '', 'g')) AS k, count(*)::int AS n, COALESCE(sum(amount_rs), 0) AS rs
        FROM samyak_submitted_forms_v751
       WHERE upper(regexp_replace(coalesce(enrolment_id, ''), '[^A-Za-z0-9]', '', 'g')) = ANY($1::text[])
         AND form_type IN ('NEW_ADMISSION', 'DUE_RECEIPT') AND NOT samyak_v751_is_dead_v12173(settlement_status, payload_json)
       GROUP BY 1`, [keys]).catch(() => ({ rows: [] }));
    for (const r of lf.rows || []) ctx.liveFormsByEid.set(cleanStr(r.k), { n: Number(r.n) || 0, rs: num(r.rs) });
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Settlement: plan (pure) + guarded writer (OFF by default; never run by this release)
// ---------------------------------------------------------------------------
function settleSwitchOnV12176() { return process.env[SETTLE_SWITCH_ENV_V12176] === '1'; }

/** Everything settling would change, grouped by action, for the given categories (default: the three we close ourselves). */
function settlePlanV12176(classified, categories) {
  const want = new Set(categories && categories.length ? categories : ['PROVEN_DUPLICATE', 'RELEASE', 'PARTNER_JV']);
  const changes = []; const seen = new Set();
  for (const r of classified || []) {
    if (!want.has(r.category)) continue;
    for (const ch of r.changes) {
      const key = `${ch.action}|${ch.table}|${ch.id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      changes.push(Object.assign({ itemId: r.id, category: r.category }, ch));
    }
  }
  // Safety: a form kept by one change is never voided by another (both copies of a pair can never go), and a form that
  // is voided is never restored by another item (never revive a proven copy).
  const kept = new Set(changes.filter((c) => c.keepId).map((c) => c.keepId));
  const voidSafe = changes.filter((c) => !(c.action === 'VOID_COPY' && kept.has(c.id)));
  const voided = new Set(voidSafe.filter((c) => c.action === 'VOID_COPY').map((c) => c.id));
  const final = voidSafe.filter((c) => !(['RESTORE_HELD', 'RESTORE_KEEPER'].includes(c.action) && voided.has(c.id)));
  const byAction = {};
  for (const c of final) { const x = byAction[c.action] || (byAction[c.action] = { count: 0, amountRs: 0 }); x.count += 1; x.amountRs += c.amountRs; }
  return { changes: final, byAction, dropped: changes.length - final.length };
}

const SETTLE_BACKUP_TABLE_V12176 = 'samyak_verify_settle_backup_v12176';
/**
 * Apply a settlement plan. REFUSES unless every lock is open. Returns { ok:false, code } on refusal — never throws for a lock.
 * opts: { viewer: { isCmd, realEmail, viewAs }, confirm, batch, dryRun }  (dryRun default TRUE: runs inside BEGIN … ROLLBACK)
 */
async function applySettlementV12176(pool, plan, opts = {}) {
  if (!settleSwitchOnV12176()) return { ok: false, code: 'SETTLE_SWITCH_OFF_V12176', error: `Money changes are switched off (${SETTLE_SWITCH_ENV_V12176} is not 1). They need the CMD's explicit yes.` };
  const v = opts.viewer || {};
  if (!v.isCmd || v.viewAs) return { ok: false, code: 'CMD_ONLY_V12176', error: 'Only the CMD, signed in as himself, can apply money changes.' };
  if (cleanStr(opts.confirm) !== SETTLE_CONFIRM_V12176) return { ok: false, code: 'CONFIRM_PHRASE_V12176', error: `Type the confirm phrase exactly: ${SETTLE_CONFIRM_V12176}` };
  if (!pool || typeof pool.connect !== 'function') return { ok: false, code: 'NO_POOL', error: 'Database unavailable.' };
  const dryRun = opts.dryRun !== false;
  const batch = cleanStr(opts.batch) || `v12176-settle-${new Date().toISOString().slice(0, 10)}`;
  const client = await pool.connect();
  const done = [];
  try {
    await client.query('BEGIN');
    const t = await client.query(`SELECT to_regclass($1) IS NOT NULL AS b, to_regclass('public.samyak_data_fix_audit_v12173') IS NOT NULL AS a`, [`public.${SETTLE_BACKUP_TABLE_V12176}`]);
    if (!t.rows[0] || !t.rows[0].b || !t.rows[0].a) { await client.query('ROLLBACK'); return { ok: false, code: 'BACKUP_TABLE_MISSING_V12176', error: 'Apply migration v12176/002 (backup table) first.' }; }
    await client.query(`SELECT pg_advisory_xact_lock(hashtext('samyak_verify_settle_v12176'))`);
    await client.query(`SET LOCAL samyak.integrity_override = 'on'`);
    for (const ch of (plan && plan.changes) || []) {
      if (ch.table !== 'samyak_submitted_forms_v751') { done.push(Object.assign({ result: 'SKIPPED_NEEDS_OWN_STEP' }, ch)); continue; }
      const cur = await client.query(`SELECT * FROM samyak_submitted_forms_v751 WHERE form_id = $1 FOR UPDATE`, [ch.id]);
      const row = cur.rows && cur.rows[0];
      if (!row) { done.push(Object.assign({ result: 'NOT_FOUND' }, ch)); continue; }
      const dead = isDeadStatus(row.settlement_status);
      let next = null; let audit = '';
      if (ch.action === 'VOID_COPY' && !dead) { next = 'VOID_DUPLICATE'; audit = 'VOID_DUPLICATE'; }
      if ((ch.action === 'RESTORE_HELD' || ch.action === 'RESTORE_KEEPER') && dead) {
        const before = cleanStr(row.payload_json && row.payload_json.statusBeforeV12173);
        next = before && !isDeadStatus(before) ? before : 'UNSETTLED'; audit = 'RESTORE_FORM';
      }
      if (!next) { done.push(Object.assign({ result: 'ALREADY_SO' }, ch)); continue; }
      await client.query(`INSERT INTO ${SETTLE_BACKUP_TABLE_V12176} (batch, table_name, record_id, action, row_json, decided_by) VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
        [batch, ch.table, ch.id, ch.action, JSON.stringify(row), cleanLow(v.realEmail)]);
      await client.query(`INSERT INTO samyak_data_fix_audit_v12173 (fix_batch, table_name, record_id, action, before_json, change_json, reason, decided_by) VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8)`,
        [batch, ch.table, ch.id, audit, JSON.stringify({ settlement_status: row.settlement_status, settled: row.settled }), JSON.stringify({ settlement_status: next, keepId: ch.keepId || null, category: ch.category, item: ch.itemId }), `v12.1.76 Verify ${ch.category}: ${ch.action}`, cleanLow(v.realEmail)]);
      await client.query(`UPDATE samyak_submitted_forms_v751 SET settlement_status = $2, payload_json = COALESCE(payload_json, '{}'::jsonb) || jsonb_build_object('verifyV12176', $3::text), updated_at = NOW() WHERE form_id = $1`,
        [ch.id, next, `${ch.action} ${batch}`]);
      done.push(Object.assign({ result: dryRun ? 'WOULD_CHANGE' : 'CHANGED', to: next }, ch));
    }
    await client.query(dryRun ? 'ROLLBACK' : 'COMMIT');
    return { ok: true, dryRun, batch, results: done };
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch (_r) { /* ignore */ }
    return { ok: false, code: 'SETTLE_FAILED_V12176', error: cleanStr(e && e.message).slice(0, 200) };
  } finally { client.release(); }
}

module.exports = {
  VER_V12176E, GROUP_TEXT_V12176, CATEGORIES_V12176, TABS_V12176, TAB_LABEL_V12176, CATEGORY_TEXT_V12176, PROOF_TEXT_V12176, DISTINCT_TEXT_V12176,
  SETTLE_SWITCH_ENV_V12176, SETTLE_CONFIRM_V12176, SETTLE_BACKUP_TABLE_V12176, MIN_SHOT_CHARS_V12176,
  normUtrV12176, normReceiptV12176, hisabRefV12176, mobile10V12176, kindOfFormV12176, isSheetImportIdV12176, isAdmLumpIdV12176,
  formFactsV12176, studentFactsV12176, formPairEvidenceV12176, studentPairEvidenceV12176,
  ownershipV12176, isPartnerJvOwnershipV12176, keeperOfV12176, classifyItemV12176, classifyAllV12176, summarizeV12176, cardV12176,
  loadEvidenceContextV12176, settleSwitchOnV12176, settlePlanV12176, applySettlementV12176
};
