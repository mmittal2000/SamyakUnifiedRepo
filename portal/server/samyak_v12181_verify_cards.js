'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.81 (Gate 200) — Verify cards say what differs + open the entry
 * ============================================================================
 * Staff (CMD forwarded, 19-Dec-2026): "in the Verify tab, it is not clearly mentioned what the actual discrepancy is.
 * Additionally, when clicking on a displayed discrepancy, the corresponding entry should open directly so that it can
 * be reviewed and corrected."
 *
 * Pure functions only — no database access, no writes. The Verify engine (samyak_v12176_verify_engine.js) passes the
 * rows its evidence read already loaded (ctx.forms / ctx.liveById / ctx.students / ctx.receiptNos) and adds the result
 * to each card of GET /api/v12176/verify/decisions (cards a person decides) and GET /api/v12176/verify/list:
 *   compare.a / compare.b   both entries: id, type, plain fields, read-only full details, where to open it
 *   compare.rows            one row per field: amount, payment date, student, student ID, receipt no., UTR, Hisab no.,
 *                           branch, entered by — both values side by side, same: true | false | null (one side blank)
 *   compare.differ / match  the labels that differ / match; summaryEn + summaryHi say it in one line
 *   compare.effect          ₹ effect of "same money" vs "two real payments" (the list cards' question)
 * "Open" uses screens that already exist and keep their own permissions (the client never calls a new data route):
 *   FORM     a live form  → Students → Submitted Forms, searched by its ID and expanded (window.jumpAndResolveV760)
 *   RECEIPT  a fee form with a receipt → the same Submitted Forms row (its 🧾 Receipt button is there). The digital fee
 *            receipt routes (/api/v12132/receipts/*, paused HTTP 403) are never called.
 *   STUDENT  a student ID → Student 360 (window.openStudent360ModalV12144, else Students → Directory search)
 *   DETAILS  a held form (Submitted Forms lists live entries only) or an entry that no longer exists → its full details
 *            are shown in the card, read-only, and the card says so.
 * Emails and phone numbers are never shown: an email becomes its name part, a mobile number in free text is masked to
 * its last 4, and an admission's mobile is only compared (same / different), never shown.
 * ============================================================================
 */

const VER_V12181 = 'v12.1.81';
const GATE_V12181 = 200;

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function alnumUp(v) { return cleanStr(v).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function nameKey(v) { return cleanLow(v).replace(/^[a-z]{2,4}\s*-\s*/, '').replace(/[^a-z]/g, ''); }
function brKey(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function ymd(v) { const m = /(\d{4}-\d{2}-\d{2})/.exec(cleanStr(v)); return m ? m[1] : ''; }
function inr(n) { const v = Math.round(num(n)); return (v < 0 ? '−' : '') + '₹' + Math.abs(v).toLocaleString('en-IN'); }
function isDeadStatus(st) { return /(VOID|QUARANTIN|CANCEL|REJECT|DELETED)/.test(cleanStr(st).toUpperCase()); }
function payloadOf(row) { return (row && row.payload_json && typeof row.payload_json === 'object') ? row.payload_json : {}; }
function istStamp(v) {
  const t = v ? new Date(v).getTime() : NaN;
  if (!Number.isFinite(t)) return '';
  const d = new Date(t + 19800000);
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()];
  return `${String(d.getUTCDate()).padStart(2, '0')}-${mon}-${d.getUTCFullYear()} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} IST`;
}

/** Free text safe to show: an email becomes its name part, a mobile number (10 digits from 6-9, optional +91) → ••••last 4. */
function safeTextV12181(v, max) {
  const s = safeIdV12181(v).replace(/(?<!\d)(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g, (m) => '••••' + m.replace(/\D/g, '').slice(-4));
  return max ? s.slice(0, max) : s;
}
/** Reference numbers (UTR, receipt no., student ID): only an email is reduced to its name part; digits stay. */
function safeIdV12181(v, max) {
  const s = cleanStr(v).replace(/([A-Za-z0-9._%+-]+)@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '$1');
  return max ? s.slice(0, max) : s;
}

// ---------------------------------------------------------------------------
// Fields compared on every card (English label + short Hindi)
// ---------------------------------------------------------------------------
const FORM_FIELDS_V12181 = Object.freeze([
  { key: 'amount', en: 'Amount', hi: 'राशि' },
  { key: 'date', en: 'Payment date', hi: 'तारीख' },
  { key: 'student', en: 'Student / title', hi: 'छात्र / विवरण' },
  { key: 'studentId', en: 'Student ID', hi: 'छात्र ID' },
  { key: 'receiptNo', en: 'Receipt no.', hi: 'रसीद नं.' },
  { key: 'utr', en: 'UTR', hi: 'UTR' },
  { key: 'hisabNo', en: 'Hisab no.', hi: 'हिसाब नं.' },
  { key: 'branch', en: 'Branch', hi: 'शाखा' },
  { key: 'enteredBy', en: 'Entered by', hi: 'किसने भरा' }
]);
const STUDENT_FIELDS_V12181 = Object.freeze([
  { key: 'student', en: 'Student', hi: 'छात्र' },
  { key: 'mobile', en: 'Mobile', hi: 'मोबाइल' },
  { key: 'course', en: 'Course', hi: 'कोर्स' },
  { key: 'branch', en: 'Branch', hi: 'शाखा' },
  { key: 'paid', en: 'Paid on this ID', hi: 'इस ID पर जमा' },
  { key: 'createdDate', en: 'ID created on', hi: 'ID बनी' },
  { key: 'enteredBy', en: 'Created by', hi: 'किसने बनाई' }
]);
/** How two values of a field are compared (normalised); '' on either side → null (cannot compare). */
const SAME_BY_V12181 = Object.freeze({
  amount: (a, b) => Math.round(num(a)) === Math.round(num(b)),
  paid: (a, b) => Math.round(num(a)) === Math.round(num(b)),
  date: (a, b) => ymd(a) === ymd(b),
  createdDate: (a, b) => ymd(a) === ymd(b),
  student: (a, b) => nameKey(a) === nameKey(b),
  enteredBy: (a, b) => nameKey(a) === nameKey(b),
  studentId: (a, b) => alnumUp(a) === alnumUp(b),
  receiptNo: (a, b) => alnumUp(a) === alnumUp(b),
  utr: (a, b) => alnumUp(a) === alnumUp(b),
  hisabNo: (a, b) => alnumUp(a) === alnumUp(b),
  branch: (a, b) => brKey(a) === brKey(b),
  course: (a, b) => brKey(a) === brKey(b),
  mobile: (a, b) => a === b
});
const TYPE_WORD_V12181 = Object.freeze({ NEW: 'New admission', DUE: 'Due fee', EXPENSE: 'Expense', CUSTODIAN: 'Cash handover (Hisab)', OTHER: 'Entry' });
function kindOfFormV12181(formType) {
  const t = cleanStr(formType).toUpperCase();
  if (/^(NEW_ADMISSION|NEW)$/.test(t)) return 'NEW';
  if (/^(DUE_RECEIPT|DUE|FEE_RECEIPT)$/.test(t)) return 'DUE';
  if (/EXPENSE/.test(t)) return 'EXPENSE';
  if (/SETTLEMENT|HANDOVER|CUSTODIAN|CASH_TO_HO/.test(t)) return 'CUSTODIAN';
  return 'OTHER';
}
function hisabRefOf(...texts) { for (const t of texts) { const m = /HK-\d{6}-\d{4}/i.exec(cleanStr(t)); if (m) return m[0].toUpperCase(); } return ''; }

// ---------------------------------------------------------------------------
// One entry (a submitted form or an admission) → plain fields, read-only details, where to open it
// ---------------------------------------------------------------------------
/** Where tapping an entry's ID takes the person — existing screens only; held entries open their details in the card. */
function openTargetsV12181(e) {
  if (!e || !e.id) return { primary: null, more: [] };
  if (e.source === 'STUDENT') {
    if (!e.found) return { primary: { kind: 'DETAILS', id: e.id, label: 'Not found — details below', note: 'This student ID is no longer in the student list. What the Verify list knows is shown here, read-only.' }, more: [] };
    return { primary: { kind: 'STUDENT', id: e.id, label: 'Open student record (Student 360)' }, more: [] };
  }
  const more = [];
  const sid = cleanStr(e.fields && e.fields.studentId);
  if (sid && sid !== '—') more.push({ kind: 'STUDENT', id: sid, label: 'Student record' });
  if (!e.found) return { primary: { kind: 'DETAILS', id: e.id, label: 'Not found — details below', note: 'This entry is no longer in the portal. Only what the Verify list knows is shown, read-only.' }, more };
  if (!e.live) {
    return { primary: { kind: 'DETAILS', id: e.id, label: 'Full details (read-only)', note: 'Held entries are not listed in Submitted Forms (it shows counted entries only), so the full entry is shown here, read-only.' }, more };
  }
  if ((e.kind === 'NEW' || e.kind === 'DUE') && (e.receiptOnFile || cleanStr(e.fields && e.fields.receiptNo))) {
    more.push({ kind: 'RECEIPT', id: e.id, label: 'Receipt (its row in Submitted Forms)' });
  }
  return { primary: { kind: 'FORM', id: e.id, label: 'Open in Students → Submitted Forms' }, more };
}

/** A submitted form row (as the evidence read loaded it) → plain entry. Missing row → found:false with the id only. */
function formEntryV12181(id, row, ctx) {
  const c = ctx || {};
  const fid = cleanStr(id || (row && row.form_id));
  if (!row) {
    const e = { id: fid, source: 'FORM', found: false, live: false, kind: 'OTHER', type: 'Entry', fields: {}, details: [['Status', 'not found in the portal']] };
    e.open = openTargetsV12181(e);
    return e;
  }
  const p = payloadOf(row);
  const receipt = (c.receiptsByForm && c.receiptsByForm.get(fid)) || null;
  const kind = kindOfFormV12181(row.form_type);
  const live = !isDeadStatus(row.settlement_status) && !(p.voided === true || cleanLow(p.voided) === 'true');
  const utr = cleanStr(p.utrNo) || cleanStr(p.utrOrReceiptNo) || ((/UTR\/Ref:\s*(\w+)/i.exec(cleanStr(row.remarks)) || [])[1] || '') || cleanStr(receipt && receipt.utr_number);
  const fields = {
    amount: Math.round(num(row.amount_rs)),
    date: ymd(p.paymentAtIst) || ymd(p.feeReceivingDate) || ymd(row.submitted_date) || ymd(p.date) || cleanStr(row.submitted_date).slice(0, 10),
    student: safeTextV12181(p.studentName || row.student_or_title, 80),
    studentId: safeIdV12181(row.enrolment_id || p.enrolmentId, 40),
    receiptNo: safeIdV12181(p.receiptNo, 40),
    utr: safeIdV12181(utr, 40),
    hisabNo: hisabRefOf(row.remarks, row.student_or_title, p.remarks),
    branch: safeTextV12181(row.branch || p.branch, 80),
    enteredBy: safeTextV12181(row.submitted_by || p.addedBy, 60)
  };
  const receiptOnFile = Boolean(receipt || (c.receiptNos && c.receiptNos.has(fid)));
  const e = {
    id: fid, source: 'FORM', found: true, live, kind, type: TYPE_WORD_V12181[kind] || cleanStr(row.form_type) || 'Entry', formType: cleanStr(row.form_type),
    status: live ? 'Counted now' : 'Held — not counted now', receiptOnFile, fields,
    details: [
      ['Entry ID', fid], ['Type', TYPE_WORD_V12181[kind] || cleanStr(row.form_type)], ['Student / title', fields.student || '—'], ['Student ID', fields.studentId || '—'],
      ['Branch', fields.branch || '—'], ['Amount', inr(fields.amount)], ['Mode', safeTextV12181(row.mode || p.mode, 30) || '—'], ['Payment date', fields.date || '—'],
      ['Entered by', fields.enteredBy || '—'], ['Entered at', istStamp(row.created_at) || '—'], ['Receipt no.', fields.receiptNo || '—'],
      ['Receipt on file', receiptOnFile ? 'Yes' : 'No'], ['UTR', fields.utr || '—'], ['Hisab no.', fields.hisabNo || '—'],
      ['Remarks', safeTextV12181(row.remarks || p.remarks, 200) || '—'], ['Status', safeTextV12181(row.settlement_status, 40) || '—'],
      ['Counted in totals now?', live ? 'Yes' : 'No (held / removed)']
    ]
  };
  e.open = openTargetsV12181(e);
  return e;
}

/** An admission row (student ID) → plain entry. The mobile number is never shown, only whether it matches. */
function studentEntryV12181(id, row) {
  const sid = cleanStr(id || (row && row.enrollment_id));
  if (!row) {
    const e = { id: sid, source: 'STUDENT', found: false, live: false, kind: 'NEW', type: 'Student ID', fields: {}, details: [['Status', 'not found in the student list']] };
    e.open = openTargetsV12181(e);
    return e;
  }
  const mob = cleanStr(row.mobile_raw).replace(/\D/g, '').slice(-10);
  const status = cleanStr(row.status).toUpperCase() || 'ACTIVE';
  const live = !/CANCEL|INACTIVE|DELETED|MERGED/.test(status);
  const fields = {
    student: safeTextV12181(row.student_name, 80), mobile: mob.length === 10 ? mob : '', course: safeTextV12181(row.course_name, 80),
    branch: safeTextV12181(row.branch_code, 80), paid: Math.round(num(row.total_paid)), createdDate: ymd(row.created_at ? new Date(new Date(row.created_at).getTime() + 19800000).toISOString() : ''),
    enteredBy: safeTextV12181(row.created_by, 60)
  };
  const e = {
    id: sid, source: 'STUDENT', found: true, live, kind: 'NEW', type: 'Student ID', status: live ? 'Active' : status, fields,
    details: [['Student ID', sid], ['Student', fields.student || '—'], ['Mobile', fields.mobile ? 'on file (hidden)' : '—'], ['Course', fields.course || '—'],
      ['Branch', fields.branch || '—'], ['Paid on this ID', inr(fields.paid)], ['ID created', istStamp(row.created_at) || '—'], ['Created by', fields.enteredBy || '—'], ['Status', status]]
  };
  e.open = openTargetsV12181(e);
  return e;
}

function shownValue(key, v) {
  if (v === '' || v == null) return '—';
  if (key === 'amount' || key === 'paid') return inr(v);
  if (key === 'mobile') return 'hidden';
  return String(v);
}

/** Both entries side by side, field by field (pure). b may be null (the other entry is missing / not named). */
function compareRowsV12181(a, b) {
  const fields = (a && a.source === 'STUDENT') ? STUDENT_FIELDS_V12181 : FORM_FIELDS_V12181;
  const rows = [];
  for (const f of fields) {
    const va = a && a.fields ? a.fields[f.key] : '';
    const vb = b && b.fields ? b.fields[f.key] : '';
    const blankA = va === '' || va == null || (f.key === 'amount' && !num(va));
    const blankB = vb === '' || vb == null || (f.key === 'amount' && !num(vb));
    if (blankA && blankB) continue;   // neither entry carries this field: nothing to show
    const same = (blankA || blankB || !b) ? null : Boolean(SAME_BY_V12181[f.key](va, vb));
    rows.push({ key: f.key, label: f.en, labelHi: f.hi, a: shownValue(f.key, va), b: b ? shownValue(f.key, vb) : '—', same });
  }
  return rows;
}

/** ₹ effect of "same money" vs "two real payments" (the list cards' question), from what is counted now. */
function moneyEffectV12181(a, b) {
  if (!a || !a.found) return { sameMoney: 'Cannot tell: this entry is no longer in the portal.', twoPayments: 'Cannot tell: this entry is no longer in the portal.' };
  if (a.source === 'STUDENT') {
    const paid = inr((a.fields && a.fields.paid) || 0);
    return {
      sameMoney: `One student, two IDs: one ID is extra. Its payments (${paid} shown on ${a.id}) belong on the kept ID. No new money.`,
      twoPayments: 'Nothing changes: two real admissions, both IDs stay.'
    };
  }
  const amt = (a.fields && a.fields.amount) || 0;
  const word = a.kind === 'EXPENSE' ? 'expenses' : (a.kind === 'CUSTODIAN' ? 'cash handed over' : 'fees / revenue');
  if (!b || !b.found) {
    return a.live
      ? { sameMoney: `Cannot cancel against a missing entry: ${inr(amt)} stays counted in ${word}.`, twoPayments: `Nothing changes: ${inr(amt)} stays counted in ${word}.` }
      : { sameMoney: `Nothing changes: ${inr(amt)} stays out of ${word}.`, twoPayments: `${inr(amt)} more is counted in ${word} (the held entry goes live).` };
  }
  if (a.live && b.live) return { sameMoney: `${word[0].toUpperCase() + word.slice(1)} drop by ${inr(amt)}: one copy is cancelled.`, twoPayments: `Nothing changes: both stay counted (${inr(amt + ((b.fields && b.fields.amount) || 0))} in total).` };
  if (a.live !== b.live) {
    const held = a.live ? b : a;
    const hAmt = (held.fields && held.fields.amount) || 0;
    return { sameMoney: `Nothing changes: the held entry ${held.id} stays out of ${word}.`, twoPayments: `${inr(hAmt)} more is counted in ${word} (${held.id} goes live).` };
  }
  return { sameMoney: `${inr(amt)} is counted once (one of the two goes live).`, twoPayments: `${inr(amt + ((b.fields && b.fields.amount) || 0))} is counted (both go live).` };
}

function joinWords(list) { return list.length <= 1 ? (list[0] || '') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`; }

/** One-line summaries: what differs (with both values), what matches — English and short Hindi. */
function summaryV12181(rows, a, b) {
  const differ = rows.filter((r) => r.same === false);
  const match = rows.filter((r) => r.same === true);
  let en; let hi;
  if (!b) {
    en = a && a.found ? 'No second entry to compare with — only this entry\'s details are shown.' : 'This entry is no longer in the portal.';
    hi = 'तुलना के लिए दूसरी एंट्री नहीं मिली।';
  } else if (!b.found) {
    en = `The other entry (${b.id}) is no longer in the portal — only this entry's details are shown.`;
    hi = `दूसरी एंट्री (${b.id}) पोर्टल में नहीं मिली।`;
  } else {
    const d = differ.map((r) => `${r.label.toLowerCase()} (${r.a} vs ${r.b})`);
    en = (differ.length ? `What differs: ${joinWords(d)}.` : 'Nothing differs in the fields we compare.') +
      (match.length ? ` Same: ${joinWords(match.map((r) => r.label.toLowerCase()))}.` : '');
    hi = (differ.length ? `अलग: ${differ.map((r) => r.labelHi).join(', ')}` : 'कोई फ़र्क नहीं') + (match.length ? ` · एक जैसा: ${match.map((r) => r.labelHi).join(', ')}` : '');
  }
  return { differ: differ.map((r) => r.label), match: match.map((r) => r.label), summaryEn: en, summaryHi: hi };
}

function rowById(ctx, id) {
  const c = ctx || {}; const k = cleanStr(id);
  if (!k) return null;
  return (c.forms && c.forms.get(k)) || (c.liveById && c.liveById.get(k)) || null;
}

/**
 * The comparison for one Verify card (pure). aId / bId: the two entries the card is about (the decision card's
 * "this entry" and "clashes with"; the list card's ref_id and dup_of). Student items compare two admissions.
 */
function verifyCompareV12181(item, ctx, ids) {
  const it = item || {}; const c = ctx || {};
  const o = ids || {};
  const student = it.ref_type === 'STUDENT';
  const aId = cleanStr(o.aId || it.ref_id);
  const bId = cleanStr(o.bId !== undefined ? o.bId : it.dup_of);
  const a = student ? studentEntryV12181(aId, c.students && c.students.get(aId)) : formEntryV12181(aId, rowById(c, aId), c);
  const b = !bId ? null : (student ? studentEntryV12181(bId, c.students && c.students.get(bId)) : formEntryV12181(bId, rowById(c, bId), c));
  const rows = compareRowsV12181(a, b && b.found ? b : null);
  const s = summaryV12181(rows, a, b);
  return Object.assign({ version: VER_V12181, a: publicEntryV12181(a), b: publicEntryV12181(b), rows, effect: moneyEffectV12181(a, b) }, s);
}
/** What leaves the server: an admission's mobile was only needed for the same / different check — it is dropped. */
function publicEntryV12181(e) {
  if (!e || !e.fields || !('mobile' in e.fields)) return e;
  return Object.assign({}, e, { fields: Object.assign({}, e.fields, { mobile: e.fields.mobile ? 'hidden' : '' }) });
}

module.exports = {
  VER_V12181, GATE_V12181, FORM_FIELDS_V12181, STUDENT_FIELDS_V12181,
  safeTextV12181, safeIdV12181, kindOfFormV12181, formEntryV12181, studentEntryV12181, openTargetsV12181,
  compareRowsV12181, moneyEffectV12181, summaryV12181, verifyCompareV12181, publicEntryV12181
};
