'use strict';
/**
 * v12.1.74 (Gate 193) — never show or say a placement-drive date that has already passed.
 *
 * Samyak's drives repeat on fixed Saturdays: the 2nd Saturday is the FREE Placement Readiness Drive (PRD) and the
 * 3rd Saturday is the Mega Corporate Placement Drive. Scripts, banners and AI prompts were written with fixed dates
 * ("12 Dec", "19 Dec 2026", "12 दिसंबर"). This helper rewrites a PAST date that falls on a 2nd or 3rd Saturday to the
 * NEXT 2nd / 3rd Saturday (same writing style), and softens "this Saturday" wording when it does so. Any other past
 * date (a one-off drive described as "recent") is left as written. Pure text in, text out — no I/O.
 */

const MON_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MON_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const DAY_MS = 86400000;
const DRIVE_CONTEXT_RE = /placement|drive|\bPRD\b|readiness|recruit|प्लेसमेंट|ड्राइव|रेडीनेस/i;

function istTodayUtcMs(nowMs) {
  const d = new Date((Number.isFinite(nowMs) ? nowMs : Date.now()) + 19800000);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}
function nthSaturdayOfMonth(y, m, n) {
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  const firstSat = 1 + ((6 - first + 7) % 7);
  return Date.UTC(y, m, firstSat + 7 * (n - 1));
}
function nthSaturdayIndex(ms) {
  const d = new Date(ms);
  if (d.getUTCDay() !== 6) return 0;
  return Math.floor((d.getUTCDate() - 1) / 7) + 1;
}
function nextNthSaturday(n, todayMs) {
  const t = new Date(todayMs);
  for (let i = 0; i < 14; i += 1) {
    const y = t.getUTCFullYear() + Math.floor((t.getUTCMonth() + i) / 12);
    const m = (t.getUTCMonth() + i) % 12;
    const ms = nthSaturdayOfMonth(y, m, n);
    if (ms >= todayMs) return ms;
  }
  return 0;
}
function monthIndex(word) {
  const w = String(word || '').toLowerCase();
  const hi = MON_HI.indexOf(word);
  if (hi >= 0) return hi;
  if (word === 'फरवरी') return 1;
  return MON_SHORT.findIndex((s) => w.startsWith(s.toLowerCase()));
}

const EN_MONTHS = '(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
const HI_MONTHS = '(जनवरी|फ़रवरी|फरवरी|मार्च|अप्रैल|मई|जून|जुलाई|अगस्त|सितंबर|अक्टूबर|नवंबर|दिसंबर)';
const PAIR_EN_RE = new RegExp(`\\b(\\d{1,2})\\s*(&|and)\\s*(\\d{1,2})(\\s+|-)${EN_MONTHS}\\b`, 'g');
const DATE_EN_RE = new RegExp(`\\b(\\d{1,2})(st|nd|rd|th)?([\\s-])${EN_MONTHS}\\b(?:([,\\s-]+)(20\\d\\d))?`, 'g');
const DATE_HI_RE = new RegExp(`(\\d{1,2})(\\s*)${HI_MONTHS}`, 'g');

function resolveYear(day, mon, yearText, todayMs) {
  if (yearText) return Number(yearText);
  const t = new Date(todayMs);
  let y = t.getUTCFullYear();
  const ms = Date.UTC(y, mon, day);
  if (ms - todayMs > 200 * DAY_MS) y -= 1; // "Dec" read in January means last December
  else if (todayMs - ms > 200 * DAY_MS) y += 1; // "Jan" read in December means next January
  return y;
}

/** Rewrites past 2nd / 3rd-Saturday drive dates in `text` to their next occurrence. */
function freshDriveDatesV12174(text, nowMs) {
  let s = String(text == null ? '' : text);
  if (!s || !/\d/.test(s)) return s;
  if (!DRIVE_CONTEXT_RE.test(s)) return s; // only text that talks about placements / drives
  const today = istTodayUtcMs(nowMs);
  let changed = false;
  // "12 & 19 Dec" → "12 Dec & 19 Dec" so each date is judged on its own.
  s = s.replace(PAIR_EN_RE, (m0, a, join, b, sep, mon) => `${a}${sep}${mon} ${join} ${b}${sep}${mon}`);
  const swap = (dayStr, mon, yearText) => {
    const day = Number(dayStr);
    if (!(day >= 1 && day <= 31) || mon < 0) return null;
    const y = resolveYear(day, mon, yearText, today);
    const ms = Date.UTC(y, mon, day);
    if (ms >= today) return null;
    const n = nthSaturdayIndex(ms);
    if (n !== 2 && n !== 3) return null;
    const next = nextNthSaturday(n, today);
    return next ? new Date(next) : null;
  };
  s = s.replace(DATE_EN_RE, (m0, d, ord, sep, monWord, ySep, yText) => {
    const nd = swap(d, monthIndex(monWord), yText);
    if (!nd) return m0;
    changed = true;
    const dd = String(nd.getUTCDate()).padStart(d.length === 2 && d.startsWith('0') ? 2 : 1, '0');
    const mi = nd.getUTCMonth();
    const monOut = monWord.length > 4 ? MON_LONG[mi] : MON_SHORT[mi];
    return `${dd}${ord ? '' : ''}${sep}${monOut}${yText ? `${ySep}${nd.getUTCFullYear()}` : ''}`;
  });
  s = s.replace(DATE_HI_RE, (m0, d, sp, monWord) => {
    const nd = swap(d, monthIndex(monWord), '');
    if (!nd) return m0;
    changed = true;
    return `${nd.getUTCDate()}${sp}${MON_HI[nd.getUTCMonth()]}`;
  });
  if (changed) {
    s = s
      .replace(/\bTHIS Saturday,?\s*/g, 'Saturday, ')
      .replace(/\bthis Saturday\b/gi, 'on Saturday')
      .replace(/इस शनिवार/g, 'शनिवार');
  }
  return s;
}

module.exports = { DRIVE_CONTEXT_RE, freshDriveDatesV12174, nextNthSaturday, nthSaturdayIndex, istTodayUtcMs };
