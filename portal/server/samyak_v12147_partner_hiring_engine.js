'use strict';
/* ============================================================================
 * v12.1.47 — Partner Support 360° · Partner Self-View · Guided Hiring Copilot ·
 *            Repeat-Vacancy Retention Guard (Gate 165)
 *
 *  Track A  Partner No-Reduction lock (see samyak_v12147_partner_fee_lock.js) + Fraud & Anomaly
 *           Behavior Radar (CMD / Girish / Priyanka / Admins only — Partners get 403).
 *  Track B  Net Royalty Base: Gross (NEW + DUE receipts, 1st–31st) − paid pass-through
 *           (Certificates / Books / exam) = Net Base × slab + 18 % GST; Day 1–3 "Save 4 %" banner.
 *  Track C  Partner Self-View: DM & Lead-Source panel, 4-step funnel vs anonymous network benchmark,
 *           course mix, collection health, top-5 overdue, "What to Do This Week" coach card.
 *           Partner Support 360°: Early-Warning Health Score, Claimed-vs-Portal-Actuals diff,
 *           48-hour ticket escalation badge.
 *  Track D  hiring_tickets + Prior Vacancy History + 3-level Retention Gate (NORMAL / WARNING /
 *           FROZEN_PENDING_CMD) — unlock strictly CMD (real identity) or an authorised HR Head.
 *  Track E  Guided Hiring Copilot: internal pool auto-match, posting kit, sourcing directory,
 *           X-Ray links, CSV importer (dedupe by phone / email), traffic-light alarms, screening card,
 *           WhatsApp anti-no-show templates, Tasks for RED / FROZEN tickets.
 *
 *  RBAC is server-side and fail-closed: verified cookie identity (req.samyakVerifiedEmail) only.
 *  Partners see strictly their own branch; zero Brand-Owned names, zero other-partner names,
 *  zero fraud-radar fields. Env names only: SAMYAK_V12147_HR_HEAD_EMAILS, SAMYAK_V12147_GIRISH_EMAILS,
 *  SAMYAK_V12147_WORKER (0 = off).
 * ============================================================================ */

const crypto = require('crypto');

const VER_V12147 = 'v12.1.47';
const IST_OFFSET_MS = 19800000;
const DAY_MS = 86400000;

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function compactKey(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function num(v) { const n = Number(String(v == null ? '' : v).replace(/[₹,\s]/g, '')); return Number.isFinite(n) ? n : 0; }
function round2(n) { return Math.round(Number(n || 0) * 100) / 100; }
function istParts(ms) { const d = new Date((ms == null ? Date.now() : ms) + IST_OFFSET_MS); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), iso: d.toISOString().slice(0, 10), ym: d.toISOString().slice(0, 7) }; }
function ymShift(ym, delta) { const [y, m] = ym.split('-').map(Number); const t = (y * 12 + (m - 1)) + delta; return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, '0')}`; }
function ymBounds(ym) { return { from: `${ym}-01`, to: `${ymShift(ym, 1)}-01` }; }
function maskPhone(p) { const d = cleanStr(p).replace(/\D/g, '').slice(-10); return d.length === 10 ? `${d.slice(0, 2)}xxxxxx${d.slice(-2)}` : ''; }
function phone10(p) { const d = cleanStr(p).replace(/\D/g, '').slice(-10); return /^[6-9]\d{9}$/.test(d) ? d : ''; }
function newId(prefix) { const p = istParts(); return `${prefix}-${p.iso.slice(2).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`; }
const SALARY_KEY_RE_V12147 = /(salary|ctc|payroll|wage|net_?pay|base_?pay|incentive|expected_?pay|current_?pay|lpa)/i;

// ============================================================================
// People + viewer (fail-closed)
// ============================================================================
function envList(name) { return cleanStr(process.env[name]).split(/[,;\s]+/).map(cleanLow).filter(e => e.includes('@')); }
function namedPeopleV12147(deps = {}) {
  if (deps.namedPeople) return deps.namedPeople;
  const out = { GIRISH: [], PRIYANKA: [], MONIKA: [], RAKESH: [], HR_HEAD: [] };
  try { const v35 = require('./samyak_v12135_night_build_master_engine'); if (v35.GIRISH_EMAILS_V12135) out.GIRISH = Array.from(v35.GIRISH_EMAILS_V12135); } catch (_e) { /* ignore */ }
  try {
    const v43 = require('./samyak_v12143_admin_pending_onboarding_certs_engine');
    if (v43.PRIYANKA_EMAIL_V12143) out.PRIYANKA = [v43.PRIYANKA_EMAIL_V12143];
    if (v43.MONIKA_EMAIL_V12143) out.MONIKA = [v43.MONIKA_EMAIL_V12143];
    if (v43.RAKESH_EMAIL_V12143) out.RAKESH = [v43.RAKESH_EMAIL_V12143];
  } catch (_e) { /* ignore */ }
  out.GIRISH = out.GIRISH.concat(envList('SAMYAK_V12147_GIRISH_EMAILS'));
  // HR Head = Rakesh (designated HR custodian) + any explicitly authorised HR Head emails.
  out.HR_HEAD = out.RAKESH.concat(envList('SAMYAK_V12147_HR_HEAD_EMAILS'));
  for (const k of Object.keys(out)) out[k] = Array.from(new Set(out[k].map(cleanLow)));
  return out;
}

function classifyViewerV12147(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  try {
    const v = deps.samyakV700 && deps.samyakV700.classifyViewerAccessV700(asEmail, '', real);
    return v ? Object.assign({}, v, { email: cleanLow(v.email || asEmail), realEmail: real }) : null;
  } catch (_e) { return null; }
}

/** Role flags for every v12.1.47 surface. View-as never inherits unlock rights (real identity only). */
function rolesV12147(viewer, named) {
  if (!viewer) return null;
  const em = cleanLow(viewer.email);
  const real = cleanLow(viewer.realEmail || em);
  const notViewingAs = em === real;
  const isCmd = Boolean(viewer.isEffectiveCmd);
  const isGirish = (named.GIRISH || []).includes(em);
  const isPriyanka = (named.PRIYANKA || []).includes(em);
  const isMonika = (named.MONIKA || []).includes(em);
  const isRakesh = (named.RAKESH || []).includes(em);
  const isAdmin = Boolean(viewer.isSubAdmin || viewer.isRealAuthSubAdmin);
  const isHrHead = notViewingAs && (named.HR_HEAD || []).includes(real);
  const isHr = Boolean(viewer.isHr || isRakesh || isHrHead);
  const isSupport = Boolean(isCmd || isGirish || isPriyanka || isAdmin);
  const isPartnerLogin = Boolean(viewer.isPartner && !isSupport && !isHr);
  const allowed = (Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : []).map(cleanLow).filter(b => b && b !== 'all');
  const isHo = Boolean(isCmd || isAdmin || (viewer.canViewAllBranches && !viewer.isPartner && !viewer.isFranchiseTeam));
  return {
    email: em, realEmail: real, notViewingAs, isCmd, isCmdReal: isCmd && notViewingAs, isGirish, isPriyanka, isMonika, isRakesh, isAdmin,
    isHrHead, isHr, isSupport, isPartnerLogin, isHo, allowed,
    canRadar: isSupport && !isPartnerLogin,
    canUnlockRetention: Boolean((isCmd && notViewingAs) || isHrHead),
    isFranchiseTeam: Boolean(viewer.isFranchiseTeam)
  };
}

// ============================================================================
// Partner master: slab + hiring eligibility from the STATUS TEXT (slab column is unreliable)
// ============================================================================
function slabFromStatusV12147(status) {
  const s = cleanLow(status);
  if (/brand/.test(s)) return { kind: 'BRAND_OWNED', slabPct: null, active: true };
  if (/jv|always eligible|50:50/.test(s)) return { kind: 'JV', slabPct: null, active: true };
  if (/^closed/.test(s)) return { kind: 'CLOSED', slabPct: null, active: false };
  if (/^hold/.test(s)) return { kind: 'HOLD', slabPct: null, active: false };
  if (/7\.5/.test(s)) return { kind: 'SLAB_7_5', slabPct: 7.5, active: /^active/.test(s) };
  if (/15/.test(s)) return { kind: 'SLAB_15', slabPct: 15, active: /^active/.test(s) };
  return { kind: 'UNKNOWN', slabPct: null, active: false };
}
function hiringEligibilityFromStatusV12147(status) {
  const sl = slabFromStatusV12147(status);
  if (sl.kind === 'SLAB_15' && sl.active) return { eligible: true, kind: sl.kind };
  if (sl.kind === 'JV' || sl.kind === 'BRAND_OWNED') return { eligible: true, kind: sl.kind };
  const why = sl.kind === 'SLAB_7_5' ? '7.5% slab partners are not eligible for HO hiring support.'
    : (sl.kind === 'HOLD' ? 'Branch is on Hold — hiring support is paused.' : (sl.kind === 'CLOSED' ? 'Branch is Closed.' : 'Branch status is not eligible for hiring support.'));
  return { eligible: false, kind: sl.kind, code: 'HIRING_NOT_ELIGIBLE_V12147', error: why };
}

async function partnerMasterRowV12147(pool, branch) {
  if (!pool || !branch) return null;
  try {
    const r = await pool.query(`/*q:pm-row*/ SELECT branch_code, current_status, city, state, center_class, dues_as_on_dec14, sim_blocked, last_royalty_paid_date, hiring_enabled
      FROM samyak_partner_master_ssot_v12135 WHERE LOWER(branch_code) = LOWER($1) LIMIT 1`, [branch]);
    return r.rows[0] || null;
  } catch (_e) { return null; }
}

// ============================================================================
// Track B — Net Royalty Base (pure)
// ============================================================================
/**
 * Net Base = MAX(0, Gross − paid pass-through). Slab: 15 % (11 % when paid on/before Day 3 23:59:59 IST of the
 * next month — current month only, never arrears) or 7.5 % (+ 10 %/week up to 30 days, then 10 % MoM).
 * Slab + penalty maths delegate to v12.1.35 computePartnerRoyaltyAndGstV12135 (one source of truth); arrears
 * are non-deductible and billed at full value. GST 18 %: CGST 9 + SGST 9 in Rajasthan, else IGST 18.
 */
function computeNetRoyaltyV12147({ grossRs = 0, deductionsRs = 0, slabPct = 15, billingYm, payDateIso = '', state = '', arrearsRs = 0, nowMs } = {}) {
  const ym = /^\d{4}-\d{2}$/.test(cleanStr(billingYm)) ? billingYm : istParts(nowMs).ym;
  const gross = Math.max(0, Math.round(num(grossRs)));
  const ded = Math.max(0, Math.round(num(deductionsRs)));
  const netBase = Math.max(0, gross - ded);
  const slab = Number(slabPct) === 7.5 ? 7.5 : 15;
  const payIso = cleanStr(payDateIso) || new Date((nowMs == null ? Date.now() : nowMs) + IST_OFFSET_MS).toISOString().slice(0, 19);
  let calc;
  try {
    calc = require('./samyak_v12135_night_build_master_engine').computePartnerRoyaltyAndGstV12135({
      slabPct: slab, grossFeeCollectionRs: netBase, arrearsUnpaidRs: Math.max(0, num(arrearsRs)), paymentDateIst: payIso, billingMonth: ym, state: state || 'Rajasthan', category: 'ROYALTY'
    });
  } catch (_e) { calc = null; }
  if (!calc) {
    const cutoff = new Date(`${ymShift(ym, 1)}-03T23:59:59+05:30`).getTime();
    const early = new Date(payIso.includes('T') ? payIso + (payIso.includes('+') ? '' : '+05:30') : payIso + 'T12:00:00+05:30').getTime() <= cutoff;
    const rate = slab === 15 ? (early ? 11 : 15) : 7.5;
    const roy = Math.round(netBase * rate / 100);
    const base = roy + Math.round(num(arrearsRs));
    const isRj = /rajasthan|^rj\b/i.test(state || 'Rajasthan');
    const gst = Math.round(base * 0.18);
    calc = { effectiveRatePct: rate, currentMonthRoyaltyRs: roy, penaltyRs: 0, baseAmountRs: base, cgstRs: isRj ? Math.round(base * 0.09) : 0, sgstRs: isRj ? gst - Math.round(base * 0.09) : 0, igstRs: isRj ? 0 : gst, gstTotalRs: gst, totalPayableRs: base + gst, isOnOrBefore3rd: early, ruleNote: '' };
  }
  const gstTotal = num(calc.gstTotalRs != null ? calc.gstTotalRs : (num(calc.cgstRs) + num(calc.sgstRs) + num(calc.igstRs)));
  const royaltyRs = num(calc.currentMonthRoyaltyRs != null ? calc.currentMonthRoyaltyRs : Math.round(netBase * calc.effectiveRatePct / 100));
  const isRj = /rajasthan|^rj\b/i.test(cleanStr(state || 'Rajasthan'));
  return {
    billingYm: ym, slabPct: slab, effectiveRatePct: num(calc.effectiveRatePct), earlyPayApplied: slab === 15 && num(calc.effectiveRatePct) === 11,
    grossRevenueRs: gross, passThroughDeductionsRs: ded, netBaseRs: netBase, royaltyRs,
    arrearsRs: Math.max(0, Math.round(num(arrearsRs))), penaltyRs: num(calc.penaltyRs),
    gstRegime: isRj ? 'CGST 9% + SGST 9% (Rajasthan)' : 'IGST 18%',
    cgstRs: num(calc.cgstRs), sgstRs: num(calc.sgstRs), igstRs: num(calc.igstRs), gstTotalRs: gstTotal,
    totalPayableRs: num(calc.totalPayableRs),
    nonDeductible: ['Royalty', 'SIM', 'Previous Dues / Arrears', 'GST'],
    lines: [
      { n: 1, label: 'Total Revenue (NEW + DUE receipts, 1st–31st)', rs: gross },
      { n: 2, label: '− Paid Certificate / Book / Pass-Through charges', rs: -ded },
      { n: 3, label: `= Net Base × ${num(calc.effectiveRatePct)}%`, rs: royaltyRs, base: netBase },
      { n: 4, label: `+ 18% GST (${isRj ? 'CGST 9 + SGST 9' : 'IGST 18'})${num(arrearsRs) || num(calc.penaltyRs) ? ' on royalty + arrears + penalty' : ''}`, rs: gstTotal },
      { n: 5, label: '= Total Payable', rs: num(calc.totalPayableRs) }
    ],
    ruleNote: cleanStr(calc.ruleNote)
  };
}

/** Day 1–3 IST banner for 15 % partners: pay the previous month's royalty before Day 3 23:59:59 IST and save 4 %. */
function day3BannerV12147({ nowMs, slabPct, netBaseRs }) {
  const p = istParts(nowMs);
  const billingYm = ymShift(p.ym, -1);
  const deadlineIso = `${p.ym}-03T23:59:59+05:30`;
  const msLeft = new Date(deadlineIso).getTime() - (nowMs == null ? Date.now() : nowMs);
  const show = Number(slabPct) === 15 && p.d >= 1 && p.d <= 3 && msLeft > 0;
  const saveRs = Math.round(Math.max(0, num(netBaseRs)) * 0.04);
  return { show, billingYm, deadlineIso, msLeft: Math.max(0, msLeft), saveRs, text: show ? `Save 4% (₹${saveRs.toLocaleString('en-IN')}) — Pay before 3rd 11:59 PM IST` : '' };
}

// ============================================================================
// Track C — DM / funnel / health / claimed-vs-actuals / coach (pure)
// ============================================================================
const LEAD_CHANNELS_V12147 = [
  { key: 'META', label: 'Meta Ads (FB / IG)', re: /meta|facebook|\bfb\b|instagram|\big\b|fbleads/i },
  { key: 'GOOGLE_ADS', label: 'Google Ads', re: /google\s*ads|adwords|\bppc\b|\bsem\b|gclid/i },
  { key: 'GBP', label: 'Google Maps / GBP', re: /maps|gbp|google\s*(my\s*)?business|business\s*profile|justdial|sulekha/i },
  { key: 'WEBSITE', label: 'Website / Organic', re: /website|web\s*guide|organic|seo|ai\s*website|chatbot/i },
  { key: 'WALKIN', label: 'Walk-ins', re: /walk[\s-]*in/i },
  { key: 'REFERENCE', label: 'References', re: /refer|friend|alumni|word of mouth/i },
  { key: 'OFFLINE', label: 'Offline / Events', re: /event|seminar|school|college|camp|pamphlet|banner|newspaper|offline|hoarding/i },
  { key: 'TELECALLING', label: 'Telecalling', re: /tele|incoming\s*call|voice|ivr|call/i }
];
function classifyLeadChannelV12147(...sources) {
  const t = sources.map(cleanStr).join(' ');
  for (const c of LEAD_CHANNELS_V12147) if (c.re.test(t)) return c.key;
  return /meritto|crm/i.test(t) ? 'WEBSITE' : 'OTHER';
}
function periodWindowV12147(period, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  const p = istParts(now);
  const P = cleanStr(period).toUpperCase();
  if (P === 'WEEK') {
    const to = now; const from = now - 7 * DAY_MS;
    return { period: 'WEEK', label: 'Last 7 days', fromMs: from, toMs: to, prevFromMs: from - 7 * DAY_MS, prevToMs: from };
  }
  if (P === 'ALL') return { period: 'ALL', label: 'All-Time', fromMs: 0, toMs: now, prevFromMs: null, prevToMs: null };
  const from = new Date(`${p.ym}-01T00:00:00+05:30`).getTime();
  const prevFrom = new Date(`${ymShift(p.ym, -1)}-01T00:00:00+05:30`).getTime();
  return { period: 'MONTH', label: `This month (${p.ym})`, fromMs: from, toMs: now, prevFromMs: prevFrom, prevToMs: from };
}
/** leads: [{createdMs, channel, visited, admitted}] → per-channel rows with share, conversion and ▲/▼ vs previous window. */
function buildDmPanelV12147(leads, win) {
  const inWin = (l, a, b) => l.createdMs >= a && l.createdMs < b;
  const cur = leads.filter(l => inWin(l, win.fromMs, win.toMs + 1));
  const prev = win.prevFromMs == null ? null : leads.filter(l => inWin(l, win.prevFromMs, win.prevToMs));
  const total = cur.length;
  const rows = LEAD_CHANNELS_V12147.concat([{ key: 'OTHER', label: 'Other / Unattributed' }]).map(c => {
    const mine = cur.filter(l => l.channel === c.key);
    const leadsN = mine.length; const visits = mine.filter(l => l.visited).length; const adm = mine.filter(l => l.admitted).length;
    const prevN = prev ? prev.filter(l => l.channel === c.key).length : null;
    const mom = prev == null ? null : (prevN === 0 ? (leadsN > 0 ? 100 : 0) : Math.round(((leadsN - prevN) / prevN) * 100));
    return { channel: c.key, label: c.label, leads: leadsN, sharePct: total ? Math.round((leadsN / total) * 1000) / 10 : 0, visits, admissions: adm,
      conversionPct: leadsN ? Math.round((adm / leadsN) * 1000) / 10 : 0, momPct: mom, trend: mom == null ? '' : (mom > 0 ? '▲' : (mom < 0 ? '▼' : '•')) };
  });
  return { period: win.period, label: win.label, totalLeads: total, rows };
}
function funnelRatesV12147(f) {
  const leads = num(f.leads), visits = num(f.visits), adm = num(f.admissions), fee = num(f.feeCollectedRs);
  return { leadToVisitPct: leads ? Math.round((visits / leads) * 1000) / 10 : null, visitToAdmissionPct: visits ? Math.round((adm / visits) * 1000) / 10 : null,
    leadToAdmissionPct: leads ? Math.round((adm / leads) * 1000) / 10 : null, feePerAdmissionRs: adm ? Math.round(fee / adm) : null };
}
function median(arr) { const a = arr.filter(x => x != null && Number.isFinite(x)).sort((x, y) => x - y); if (!a.length) return null; const m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
/** Anonymous benchmark: median of the top half (by lead→admission) of Partner branches with ≥ 5 leads. Returns numbers only — never branch names. */
function networkBenchmarkV12147(branchFunnels) {
  const ok = (branchFunnels || []).filter(f => num(f.leads) >= 5).map(funnelRatesV12147);
  if (ok.length < 3) return { available: false, sampleSize: ok.length, note: 'Not enough network lead data yet for a fair benchmark (needs ≥ 3 partner branches with ≥ 5 leads).' };
  const sorted = ok.slice().sort((a, b) => (b.leadToAdmissionPct || 0) - (a.leadToAdmissionPct || 0));
  const top = sorted.slice(0, Math.max(2, Math.ceil(sorted.length / 2)));
  return { available: true, sampleSize: ok.length, label: 'Healthy partner network (anonymous)',
    leadToVisitPct: median(top.map(t => t.leadToVisitPct)), visitToAdmissionPct: median(top.map(t => t.visitToAdmissionPct)),
    leadToAdmissionPct: median(top.map(t => t.leadToAdmissionPct)), feePerAdmissionRs: median(top.map(t => t.feePerAdmissionRs)) };
}
/** Early-Warning Partner Health Score (0–100) → GREEN ≥ 75, AMBER (🟡 Yellow) 55–74, RED < 55.
 * v12.1.50 (Gate 168): thresholds re-weighted so a real warning sign is never scored GREEN:
 *  - collections down ≥ 100 % → −50 (RED on its own); down ≥ 50 % → −30 (Yellow on its own); down ≥ 30 % → −15.
 *    Month-to-date is compared with the SAME days of last month when that figure is passed (no false alarm on the 2nd of a month).
 *  - royalty dues ≥ ₹50,000, or any dues unpaid > 30 days → −30; smaller dues → −10.
 *  - any support ticket open > 48 h → −30, −5 per extra ticket (max −40).
 *  - zero admissions −15, > 35 % student fees overdue −15, SIM blocked −10, fee-reduction attempts −5 each (max −15). */
const HEALTH_BANDS_V12150 = Object.freeze({ GREEN_MIN: 75, AMBER_MIN: 55 });
function healthBandV12150(score) { return score >= HEALTH_BANDS_V12150.GREEN_MIN ? 'GREEN' : (score >= HEALTH_BANDS_V12150.AMBER_MIN ? 'AMBER' : 'RED'); }
function healthScoreV12147(m = {}) {
  let score = 100; const reasons = [];
  const collNow = num(m.collectedThisMonthRs);
  const samePeriod = m.collectedLastMonthSamePeriodRs != null && num(m.collectedLastMonthSamePeriodRs) > 0;
  const collPrev = samePeriod ? num(m.collectedLastMonthSamePeriodRs) : num(m.collectedLastMonthRs);
  if (collPrev > 0) {
    const down = 1 - collNow / collPrev;
    const pct = Math.round(down * 100);
    const label = `Collections down ${pct}% vs ${samePeriod ? 'same days last month' : 'last month'}`;
    if (down >= 0.999) { score -= 50; reasons.push(label); }
    else if (down >= 0.5) { score -= 30; reasons.push(label); }
    else if (down >= 0.3) { score -= 15; reasons.push(label); }
  }
  if (num(m.admissionsThisMonth) === 0) { score -= 15; reasons.push('Zero admissions this month'); }
  if (num(m.overdueRs) > 0 && num(m.totalPayableRs) > 0 && num(m.overdueRs) / num(m.totalPayableRs) > 0.35) { score -= 15; reasons.push('More than 35% of student fees overdue'); }
  const roy = num(m.royaltyDuesRs); const royDays = num(m.royaltyOverdueDays);
  if (roy > 0) {
    const heavy = roy >= 50000 || royDays > 30;
    score -= heavy ? 30 : 10;
    reasons.push(`Royalty dues ₹${Math.round(roy).toLocaleString('en-IN')}${royDays > 30 ? ` (unpaid ${Math.round(royDays)} days)` : ''}`);
  }
  if (/yes|blocked|true/i.test(cleanStr(m.simBlocked))) { score -= 10; reasons.push('SIM blocked'); }
  if (num(m.tickets48h) > 0) { score -= Math.min(40, 30 + 5 * (num(m.tickets48h) - 1)); reasons.push(`${num(m.tickets48h)} support ticket(s) open > 48 h`); }
  if (num(m.feeLockAttempts30d) > 0) { score -= Math.min(15, 5 * num(m.feeLockAttempts30d)); reasons.push(`${num(m.feeLockAttempts30d)} post-submit fee reduction attempt(s)`); }
  score = Math.max(0, Math.min(100, score));
  return { score, band: healthBandV12150(score), reasons };
}
/** Claimed (Pre-Meeting Intake) vs Portal actuals. A claim > actual by ≥ 20 % (and ≥ 2 units / ₹5,000) is flagged. */
function claimedVsActualsV12147(claimed = {}, actual = {}) {
  const fields = [
    ['totalLeads', 'Total leads', 1], ['visits', 'Visits', 1], ['admissions', 'Admissions', 1], ['duesCollectedRs', 'Dues collected (₹)', 5000]
  ];
  const rows = fields.map(([k, label, minAbs]) => {
    const c = claimed[k] == null || claimed[k] === '' ? null : num(claimed[k]);
    const a = num(actual[k]);
    const gap = c == null ? null : c - a;
    const gapPct = c == null ? null : (a ? Math.round((gap / a) * 100) : (c ? 100 : 0));
    const flag = c != null && gap >= minAbs && (a === 0 || gap / a >= 0.2);
    return { field: k, label, claimed: c, actual: a, gap, gapPct, flag };
  });
  return { rows, flagged: rows.filter(r => r.flag).length };
}
/** Fraud & Leakage Watch band (support-only). */
function fraudRadarBandV12147(s = {}) {
  const flags = [];
  if (num(s.reductionAttempts30d) >= 3) flags.push({ sev: 'RED', text: `${s.reductionAttempts30d} post-submit fee reduction / cancel attempts in 30 days` });
  else if (num(s.reductionAttempts90d) > 0) flags.push({ sev: 'AMBER', text: `${s.reductionAttempts90d} post-submit fee reduction / cancel attempt(s) in 90 days` });
  if (num(s.duplicateUtr) + num(s.duplicateProof) > 0) flags.push({ sev: 'RED', text: `${num(s.duplicateUtr)} duplicate UTR / ${num(s.duplicateProof)} duplicate proof hash` });
  if (s.avgDiscountPct30d != null && s.networkMedianDiscountPct != null && num(s.avgDiscountPct30d) > num(s.networkMedianDiscountPct) + 15) flags.push({ sev: 'RED', text: `Avg discount ${s.avgDiscountPct30d}% vs network median ${s.networkMedianDiscountPct}%` });
  if (num(s.highDiscountCount90d) >= 3) flags.push({ sev: 'AMBER', text: `${s.highDiscountCount90d} admissions with > 15% discount in 90 days` });
  if (num(s.backdatedPct) > 20 && num(s.receipts30d) >= 5) flags.push({ sev: 'AMBER', text: `${s.backdatedPct}% receipts back-dated > 3 days` });
  if (num(s.claimedGapFlags) > 0) flags.push({ sev: 'AMBER', text: `${s.claimedGapFlags} claimed-vs-actual gap(s) in Pre-Meeting Intake` });
  const band = flags.some(f => f.sev === 'RED') ? 'RED' : (flags.length ? 'AMBER' : 'GREEN');
  return { band, flags };
}
/** "What to Do This Week" — top 3 clickable actions. */
function coachCardV12147(ctx = {}) {
  const acts = [];
  if (ctx.banner && ctx.banner.show) acts.push({ key: 'PAY_ROYALTY', priority: 1, title: `Pay royalty before the 3rd — save ₹${num(ctx.banner.saveRs).toLocaleString('en-IN')}`, action: 'openPay' });
  if (num(ctx.overdueCount) > 0) acts.push({ key: 'CALL_OVERDUE', priority: 2, title: `Call your top ${Math.min(5, ctx.overdueCount)} overdue students (₹${Math.round(num(ctx.overdueTopRs)).toLocaleString('en-IN')} pending)`, action: 'openOverdue' });
  if (ctx.funnel && ctx.benchmark && ctx.benchmark.available && ctx.funnel.visitToAdmissionPct != null && ctx.funnel.visitToAdmissionPct < num(ctx.benchmark.visitToAdmissionPct)) {
    acts.push({ key: 'VISIT_FOLLOWUP', priority: 3, title: `Follow up visited-not-admitted students (your visit→admission ${ctx.funnel.visitToAdmissionPct}% vs healthy ${ctx.benchmark.visitToAdmissionPct}%)`, action: 'openFunnel' });
  }
  if (num(ctx.gbpLeads) === 0) acts.push({ key: 'GBP', priority: 4, title: 'Google Maps: ask 5 happy students for a review + post 3 classroom photos', action: 'openDmChecklist' });
  if (num(ctx.totalLeads) < 20) acts.push({ key: 'LEADS', priority: 5, title: 'Lead flow is thin — run one local Meta ad + 1 college / school visit this week', action: 'openDmChecklist' });
  acts.push({ key: 'ONE_ON_ONE', priority: 6, title: 'Book 1-on-1 Expert Career Consultations for every new enquiry (no demo classes)', action: 'openDmChecklist' });
  return acts.sort((a, b) => a.priority - b.priority).slice(0, 3);
}
const GBP_CHECKLIST_V12147 = [
  'Google Business Profile verified, correct category "Computer training school"',
  '50+ reviews; reply to every review within 24 h',
  'Calls button on; missed GBP calls returned same day',
  'Fresh classroom / lab / certificate-day photos every week',
  'One GBP post per week (batch start, placement, result)',
  'Opening hours + Q&A updated; WhatsApp link on profile'
];
const DM_GROWTH_CHECKLIST_V12147 = [
  'Run one ₹300/day local Meta lead ad (10 km radius) with a Career Consultation CTA',
  'WhatsApp status + Instagram reel from the classroom, 3× a week',
  'Visit 2 schools / colleges a month (career talk, no demo classes)',
  'Reference reward reminder to every current student this month',
  'Call every enquiry within 5 minutes; log the call in the portal'
];

// ============================================================================
// Track D — Retention gate (pure; mirrors samyak_v12147_role_family / role_key in SQL)
// ============================================================================
function roleFamilyV12147(t) {
  const s = cleanStr(t);
  if (/(tele ?call|telecall|calling|caller|ivr|bpo)/i.test(s)) return 'TELECALLER';
  if (/(couns|cons[eo]l|counc|admission|sales)/i.test(s)) return 'COUNSELOR';
  if (/(manager|centre head|center head|branch head|incharge|in-charge)/i.test(s)) return 'CENTER_MANAGER';
  if (/(admin|reception|front ?desk|office exec|back ?office|accountant|data entry)/i.test(s)) return 'ADMIN';
  return 'FACULTY';
}
function roleKeyV12147(t) {
  const fam = roleFamilyV12147(t);
  if (fam !== 'FACULTY') return fam;
  const k = cleanLow(t).replace(/(trainer|faculty|teacher|tutor|instructor|required|need|for|and|with|&|\(.*\))/g, ' ').replace(/[^a-z0-9]/g, '').slice(0, 24);
  return `FACULTY:${k || 'general'}`;
}
function branchCityV12147(b) { const parts = cleanStr(b).split(' - '); return cleanStr(parts[1]) || null; }
const EXCLUDED_STATUS_RE_V12147 = /^(wrong form|duplicate)/i;
/**
 * priors: earlier tickets for the same branch + role key (any status). Returns the gate level + the reason.
 *  🔴 FROZEN_PENDING_CMD: ≥ 2 earlier requests in 12 months (this is the 3rd+) or ≥ 2 earlier hires exited in < 60 days
 *  🟡 WARNING: ≥ 1 earlier request in 6 months (this is the 2nd) or the last hire left within 90 days
 *  🟢 NORMAL: first request, or the last hire stayed > 180 days
 */
function evaluateRetentionGateV12147(priors, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  const valid = (priors || []).filter(p => !EXCLUDED_STATUS_RE_V12147.test(cleanStr(p.status)));
  const ms = p => new Date(p.raised_at || p.raisedAt).getTime();
  const c6 = valid.filter(p => now - ms(p) <= 180 * DAY_MS).length;
  const c12 = valid.filter(p => now - ms(p) <= 365 * DAY_MS).length;
  const tenure = p => (p.joined_at && p.exited_at) ? Math.round((new Date(p.exited_at) - new Date(p.joined_at)) / DAY_MS) : (p.tenure_days != null ? num(p.tenure_days) : null);
  const hires = valid.filter(p => p.joined_at || p.joinedAt).sort((a, b) => new Date(b.joined_at || b.joinedAt) - new Date(a.joined_at || a.joinedAt));
  const shortExits60 = hires.filter(h => h.exited_at && tenure(h) != null && tenure(h) < 60).length;
  const last = hires[0] || null;
  const lastTenure = last ? tenure(last) : null;
  const lastLeftFast = Boolean(last && last.exited_at && lastTenure != null && lastTenure < 90);
  const lastStayedLong = Boolean(last && ((lastTenure != null && lastTenure > 180) || (!last.exited_at && now - new Date(last.joined_at).getTime() > 180 * DAY_MS)));
  let level = 'NORMAL'; let reason = valid.length ? 'Earlier vacancy is more than 6 months old' : 'First request for this branch + role';
  if (c12 >= 2 || shortExits60 >= 2) {
    level = 'FROZEN_PENDING_CMD';
    reason = c12 >= 2 ? `This is request #${c12 + 1} for the same role in 12 months` : `${shortExits60} earlier hires left within 60 days`;
  } else if ((c6 >= 1 && !lastStayedLong) || lastLeftFast) {
    level = 'WARNING';
    reason = lastLeftFast ? `Previous hire left after ${lastTenure} days` : 'Second request for the same role within 6 months';
  } else if (lastStayedLong) {
    reason = 'Previous hire stayed more than 180 days';
  }
  return { level, reason, count6m: c6, count12m: c12, shortExits60, lastTenureDays: lastTenure };
}
function priorHistoryRowsV12147(priors) {
  return (priors || []).map(p => ({
    ticketId: p.ticket_id, dateRaised: p.raised_at ? new Date(p.raised_at).toISOString().slice(0, 10) : '', finalStatus: cleanStr(p.status),
    personHired: cleanStr(p.hired_candidate_name) || '', joiningDate: p.joined_at ? String(p.joined_at).slice(0, 10) : '',
    exitDate: p.exited_at ? String(p.exited_at).slice(0, 10) : '', tenureDays: p.tenure_days == null ? null : num(p.tenure_days), exitReason: cleanStr(p.exit_reason)
  }));
}
/** Branch Retention Risk badge from a branch's tickets (last 12 months). */
function branchRetentionRiskV12147(tickets, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  const byKey = new Map();
  for (const t of tickets || []) {
    if (EXCLUDED_STATUS_RE_V12147.test(cleanStr(t.status))) continue;
    const age = now - new Date(t.raised_at).getTime();
    if (age > 365 * DAY_MS) continue;
    const k = t.role_key || roleKeyV12147(t.role_title);
    const e = byKey.get(k) || { c6: 0, c12: 0, frozen: 0 };
    e.c12 += 1; if (age <= 180 * DAY_MS) e.c6 += 1; if (t.retention_gate_level === 'FROZEN_PENDING_CMD') e.frozen += 1;
    byKey.set(k, e);
  }
  let band = 'GREEN'; const reasons = [];
  for (const [k, e] of byKey) {
    const label = k.replace(/^FACULTY:/, 'Faculty · ');
    if (e.frozen || e.c12 >= 3) { band = 'RED'; reasons.push(`${label}: ${e.c12} requests in 12 months${e.frozen ? ' (frozen)' : ''}`); }
    else if (e.c6 >= 2) { if (band !== 'RED') band = 'AMBER'; reasons.push(`${label}: ${e.c6} requests in 6 months`); }
  }
  return { band, reasons: reasons.slice(0, 5) };
}

// ============================================================================
// Track E — Copilot (pure)
// ============================================================================
function trafficLightV12147(t, acts = [], postsCount = 0, nowMs) {
  const now = nowMs == null ? Date.now() : nowMs;
  if (t.closed_at || /^(closed|hired|wrong form|duplicate)/i.test(cleanStr(t.status))) return { light: 'CLOSED', reasons: [] };
  const red = []; const yellow = [];
  const ageMs = now - new Date(t.raised_at).getTime();
  const since = (a, h) => acts.filter(x => x.activity === a && now - new Date(x.created_at).getTime() <= h * 3600000).length;
  if (t.retention_gate_level === 'FROZEN_PENDING_CMD') red.push('Frozen — waiting for CMD / HR Head decision');
  if (ageMs > 7 * DAY_MS) red.push(`Open ${Math.floor(ageMs / DAY_MS)} days (> 7)`);
  const sched = acts.filter(x => x.activity === 'INTERVIEW_SCHEDULED').length; const noShow = acts.filter(x => x.activity === 'NO_SHOW').length;
  if (sched >= 2 && noShow / sched > 0.4) red.push(`No-show ${Math.round((noShow / sched) * 100)}% (> 40%)`);
  if (t.offer_status === 'AT_RISK') red.push('Offer / joining at risk');
  else if (t.offer_status === 'OFFERED' && t.joining_date_planned && new Date(t.joining_date_planned).getTime() - now < 2 * DAY_MS) red.push('Joining in < 2 days without acceptance');
  if (ageMs >= DAY_MS && since('CALL', 24) === 0) yellow.push('0 calls in the last 24 h');
  if (ageMs >= 3 * DAY_MS && since('INTERVIEW_SCHEDULED', 72) + since('INTERVIEW_DONE', 72) === 0) yellow.push('0 interviews in the last 72 h');
  if (postsCount < 2) yellow.push(`Posted on ${postsCount} channel(s) (< 2)`);
  if (red.length) return { light: 'RED', reasons: red.concat(yellow) };
  if (yellow.length) return { light: 'YELLOW', reasons: yellow };
  return { light: 'GREEN', reasons: ['On track'] };
}
function whatToDoNowV12147(t, light, postsCount, poolMatches) {
  const out = [];
  if (t.retention_gate_level === 'FROZEN_PENDING_CMD') return [{ key: 'WAIT_UNLOCK', title: 'Ticket is frozen — CMD / HR Head must Unlock & Approve or Reject / Hold first.' }];
  if (num(poolMatches) > 0) out.push({ key: 'CALL_POOL', title: `Call the top ${Math.min(5, poolMatches)} internal-pool matches now (Step 1)` });
  if (postsCount < 2) out.push({ key: 'POST', title: 'Post the job on at least 2 channels (Step 2) and tick ✓ Mark Posted' });
  if ((light.reasons || []).some(r => /interviews/.test(r))) out.push({ key: 'SCHEDULE', title: 'Schedule 2 interviews today and send the "Interview Scheduled" WhatsApp' });
  if ((light.reasons || []).some(r => /No-show/.test(r))) out.push({ key: 'ANTI_NOSHOW', title: 'Send Day-Before + 2-Hours-Before reminders with the Maps pin' });
  out.push({ key: 'XRAY', title: 'Run the Google X-Ray links and import portal CSVs (Step 3)' });
  return out.slice(0, 3);
}
const SCREENING_V12147 = {
  COUNSELOR: ['Walk me through how you counsel a confused 12th-pass student — first 3 questions you ask?', 'Last month: how many walk-ins did you convert, out of how many?', 'A parent says "fees are too high" — what do you say?', 'Can you work Sundays / evenings in peak admission season?', 'How soon can you join and what notice period do you have?'],
  FACULTY: ['Which software / topics can you teach hands-on today (no slides only)?', 'Show me a mini 5-minute explanation of one topic (on call or video).', 'How many batches / students have you taught; any certification?', 'Which batch timings can you take (morning / evening / weekend)?', 'Joining date and per-batch or monthly expectation range?'],
  TELECALLER: ['How many outbound calls a day have you done before?', 'Read this 2-line script aloud in Hindi and English.', 'How do you handle "call me later" and "not interested"?', 'Comfortable with a CRM / call logging on a phone?', 'Joining date and preferred shift?'],
  CENTER_MANAGER: ['How many staff have you managed and what was your monthly target?', 'Your playbook for a month when admissions drop 30%?', 'How do you track fee collections and overdue students?', 'Experience with local marketing (GBP, events, schools)?', 'Notice period and expected joining date?'],
  ADMIN: ['Comfort with Excel / Google Sheets and data entry speed?', 'Have you handled cash / receipts and daily reconciliation?', 'How do you greet and log a walk-in enquiry?', 'Available timings and weekly off preference?', 'Joining date?']
};
function screeningCardV12147(family) { return { family, questions: SCREENING_V12147[family] || SCREENING_V12147.FACULTY }; }
function waTemplatesV12147(t) {
  const role = cleanStr(t.role_title) || 'the role';
  const place = cleanStr(t.branch_name).split(' - ').slice(1).join(', ') || cleanStr(t.branch_name);
  return [
    { key: 'INTERVIEW_SCHEDULED', label: 'Interview Scheduled', text: `Namaste {name} 🙏 Samyak ${place} mein ${role} ke liye aapka interview {date} ko {time} baje fix hai. Please confirm karne ke liye "YES" reply karein.` },
    { key: 'DAY_BEFORE', label: 'Day-Before reminder', text: `Hi {name}, kal {time} baje Samyak ${place} mein aapka interview hai (${role}). Resume + 1 ID proof saath laayein. Aa rahe hain na? 👍` },
    { key: 'TWO_HOURS', label: '2-Hours-Before + Maps pin', text: `Hi {name}, 2 ghante mein milte hain! 📍 Location: {mapsLink} — pahunch kar reception par apna naam batayein.` },
    { key: 'DAY_BEFORE_JOINING', label: 'Day-Before Joining', text: `Congratulations {name} 🎉 Kal aapka joining hai — Samyak ${place}, {time} baje. Documents: ID, photo, certificates. Koi sawaal ho to isi number par message karein.` }
  ];
}
function postingKitV12147(t) {
  const role = cleanStr(t.role_title) || 'Trainer';
  const city = cleanStr(t.city) || branchCityV12147(t.branch_name) || 'your city';
  const area = cleanStr(t.branch_name).split(' - ').slice(2).join(' - ');
  const where = area ? `${area}, ${city}` : city;
  return {
    whatsappEnglish: `📢 Hiring: ${role} — Samyak, ${where}\n✅ Full-time / batch-wise\n✅ Freshers with strong skills welcome\n✅ Friendly team, growth, fixed timings\n📲 WhatsApp your resume to this number today.`,
    whatsappHinglish: `📢 Job Alert: ${role} chahiye — Samyak, ${where}\n✅ Full-time / batch-wise\n✅ Skill strong hai to fresher bhi chalega\n✅ Achha mahaul, growth, fixed timing\n📲 Aaj hi apna resume is number par WhatsApp karein.`,
    linkedinJd: `Samyak (${where}) is hiring a ${role}.\n\nResponsibilities:\n• Deliver hands-on, practical sessions / counselling as per the role\n• Track student progress and outcomes\n• Coordinate with the centre team on batches and timings\n\nRequirements:\n• Strong practical skills for ${role}\n• Clear communication in Hindi and English\n• Availability for the centre's batch timings\n\nApply with your resume and joining date.`,
    newspaperClassified: `WANTED ${role.toUpperCase()} for Samyak ${where}. Practical skills, good communication, immediate joining preferred. Freshers with strong skills may apply. Send resume on WhatsApp to the centre number.`
  };
}
function xrayLinksV12147(role, city) {
  const r = cleanStr(role) || 'trainer'; const c = cleanStr(city) || 'India';
  const q = s => `https://www.google.com/search?q=${encodeURIComponent(s)}`;
  return [
    { label: 'LinkedIn profiles', url: q(`site:linkedin.com/in "${r}" "${c}"`) },
    { label: 'Naukri / resumes (PDF)', url: q(`"${r}" "${c}" (resume OR CV) filetype:pdf`) },
    { label: 'Facebook job posts', url: q(`site:facebook.com "${r}" "${c}" job`) },
    { label: 'Indeed resumes', url: q(`site:indeed.com "${r}" "${c}"`) }
  ];
}
function fillChannelUrlV12147(tpl, role, city) {
  return cleanStr(tpl).replace(/\{role\}/g, encodeURIComponent(cleanStr(role) || 'trainer')).replace(/\{city\}/g, encodeURIComponent(cleanStr(city) || 'India'));
}
function regionForStateV12147(stateCode, city) {
  const sc = cleanStr(stateCode).toUpperCase(); const c = cleanLow(city);
  const out = ['PAN_INDIA'];
  if (sc === 'RJ') { out.push('RAJASTHAN'); if (c === 'jaipur') out.push('JAIPUR'); }
  if (sc === 'GJ') out.push('GUJARAT');
  if (['DL', 'HR', 'UP'].includes(sc) && /delhi|gurgaon|gurugram|noida|faridabad|ghaziabad|ggn/.test(c)) out.push('NCR');
  if (sc === 'DL') out.push('NCR');
  return Array.from(new Set(out));
}
function matchScoreV12147(c, t) {
  let s = 0; const why = [];
  const fam = t.role_family || roleFamilyV12147(t.role_title);
  const tags = cleanLow(`${c.role_tags} ${c.skills}`);
  const roleWords = cleanLow(t.role_title).split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !/trainer|faculty|teacher|required/.test(w));
  if (roleWords.some(w => tags.includes(w))) { s += 45; why.push('skill match'); }
  if (roleFamilyV12147(c.role_tags) === fam) { s += 20; why.push('role family'); }
  const tc = cleanLow(t.city); const cc = cleanLow(c.city);
  if (tc && cc && (cc.includes(tc) || tc.includes(cc))) { s += 25; why.push('same city'); }
  if (/ready|bench|new|information/i.test(cleanStr(c.status))) { s += 10; why.push('available'); }
  if (/denied|rejected|not interested|hired/i.test(cleanStr(c.status))) s -= 30;
  return { score: Math.max(0, Math.min(100, s)), why };
}

// CSV import (Apna / WorkIndia / Naukri Resdex / Indeed / LinkedIn exports)
function parseCsvV12147(text) {
  const rows = []; let row = []; let f = ''; let q = false; const s = String(text || '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; continue; }
    if (ch === '"') q = true; else if (ch === ',' || ch === '\t') { row.push(f); f = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += ch;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => cleanStr(x)));
}
const HEADER_MAP_V12147 = [
  ['full_name', /^(full\s*name|name|candidate(\s*name)?|applicant(\s*name)?|first\s*name)$/i],
  ['phone', /(mobile|phone|contact(\s*(no|number))?|whatsapp)/i],
  ['email', /e-?mail/i],
  ['city', /(city|location|current\s*location|preferred\s*location)/i],
  ['role_tags', /(job\s*title|title|designation|role|applied\s*for|current\s*designation|headline|profile)/i],
  ['skills', /(skill|key\s*skills|technolog)/i],
  ['experience_text', /(experience|exp\b|total\s*exp)/i]
];
function mapCandidateHeadersV12147(headers) {
  const map = {};
  (headers || []).forEach((h, i) => {
    const hs = cleanStr(h);
    if (SALARY_KEY_RE_V12147.test(hs)) return; // never import pay / CTC columns
    for (const [k, re] of HEADER_MAP_V12147) { if (map[k] == null && re.test(hs)) { map[k] = i; break; } }
  });
  return map;
}
function normalizeCandidateRowsV12147(rows) {
  if (!rows || rows.length < 2) return { mapped: {}, items: [], invalid: 0 };
  const mapped = mapCandidateHeadersV12147(rows[0]);
  const items = []; let invalid = 0; const seen = new Set();
  for (const r of rows.slice(1)) {
    const g = k => (mapped[k] == null ? '' : cleanStr(r[mapped[k]]));
    const name = g('full_name').replace(/\s+/g, ' ').slice(0, 120);
    const ph = phone10(g('phone'));
    const em = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g('email')) ? cleanLow(g('email')) : '';
    if (!name || (!ph && !em)) { invalid++; continue; }
    const key = ph || em; if (seen.has(key)) continue; seen.add(key);
    items.push({ full_name: name, phone_10: ph || null, email: em || null, city: g('city').slice(0, 80) || null, role_tags: g('role_tags').slice(0, 160), skills: g('skills').slice(0, 300), experience_text: g('experience_text').slice(0, 80) });
  }
  return { mapped, items, invalid };
}
const IMPORT_SOURCES_V12147 = { APNA: 'IMPORT_APNA', WORKINDIA: 'IMPORT_WORKINDIA', NAUKRI: 'IMPORT_NAUKRI', INDEED: 'IMPORT_INDEED', LINKEDIN: 'IMPORT_LINKEDIN', OTHER: 'IMPORT_OTHER' };

// ============================================================================
// Data loaders (all parameterised; /*q:tag*/ kept inside SQL for the Gate 165 fake pool)
// ============================================================================
async function q(pool, sql, params) { const r = await pool.query(sql, params || []); return r.rows || []; }
async function safeQ(pool, sql, params) { try { return await q(pool, sql, params); } catch (_e) { return []; } }

async function loadBranchActualsV12147(pool, branch, nowMs) {
  const p = istParts(nowMs); const cur = ymBounds(p.ym); const prev = ymBounds(ymShift(p.ym, -1));
  const [rc] = await safeQ(pool, `/*q:actuals-receipts*/ SELECT
      COALESCE(SUM(r.amount) FILTER (WHERE r.receipt_date >= $2::date AND r.receipt_date < $3::date), 0) AS cur_rs,
      COALESCE(SUM(r.amount) FILTER (WHERE r.receipt_date >= $4::date AND r.receipt_date < $2::date), 0) AS prev_rs,
      COALESCE(SUM(r.amount) FILTER (WHERE r.receipt_type = 'DUE' AND r.receipt_date >= $2::date AND r.receipt_date < $3::date), 0) AS due_cur_rs,
      COUNT(*) FILTER (WHERE r.receipt_date >= $2::date AND r.receipt_date < $3::date) AS cur_n
    FROM fee_receipts r JOIN branches b ON b.branch_code = r.branch_code
    WHERE LOWER(b.branch_name) = LOWER($1) AND r.receipt_type IN ('NEW','DUE') AND COALESCE(r.payload_json->>'voided','') <> 'true'`, [branch, cur.from, cur.to, prev.from]);
  const [ad] = await safeQ(pool, `/*q:actuals-admissions*/ SELECT
      COUNT(*) FILTER (WHERE a.admission_date >= $2::date AND a.admission_date < $3::date) AS adm_cur,
      COUNT(*) FILTER (WHERE a.admission_date >= $4::date AND a.admission_date < $2::date) AS adm_prev,
      COALESCE(SUM(a.net_payable_fee), 0) AS payable_rs, COALESCE(SUM(a.total_paid), 0) AS paid_rs, COALESCE(SUM(a.balance_due), 0) AS balance_rs,
      COALESCE(SUM(a.balance_due) FILTER (WHERE a.next_due_date < (NOW() AT TIME ZONE 'Asia/Kolkata')::date AND a.balance_due > 0), 0) AS overdue_rs,
      COUNT(*) FILTER (WHERE a.next_due_date < (NOW() AT TIME ZONE 'Asia/Kolkata')::date AND a.balance_due > 0) AS overdue_n,
      COUNT(*) AS adm_all
    FROM admissions a JOIN branches b ON b.branch_code = a.branch_code WHERE LOWER(b.branch_name) = LOWER($1)`, [branch, cur.from, cur.to, prev.from]);
  return {
    ym: p.ym, collectedThisMonthRs: num(rc && rc.cur_rs), collectedLastMonthRs: num(rc && rc.prev_rs), duesCollectedRs: num(rc && rc.due_cur_rs), receiptsThisMonth: num(rc && rc.cur_n),
    admissionsThisMonth: num(ad && ad.adm_cur), admissionsLastMonth: num(ad && ad.adm_prev), admissionsAll: num(ad && ad.adm_all),
    totalPayableRs: num(ad && ad.payable_rs), totalPaidRs: num(ad && ad.paid_rs), balanceRs: num(ad && ad.balance_rs), overdueRs: num(ad && ad.overdue_rs), overdueCount: num(ad && ad.overdue_n)
  };
}
async function loadBranchLeadsV12147(pool, branch) {
  const rows = await safeQ(pool, `/*q:branch-leads*/ SELECT created_at, primary_source, secondary_source, publisher_name, campaign_name, stage, visited_date, converted_enrol_id
    FROM mumbai_leados_leads_v530 WHERE LOWER(branch_canon) = LOWER($1) AND NOT COALESCE(is_canary, false) LIMIT 20000`, [branch]);
  return rows.map(r => ({
    createdMs: new Date(r.created_at).getTime(), channel: classifyLeadChannelV12147(r.primary_source, r.secondary_source, r.publisher_name, r.campaign_name),
    visited: Boolean(cleanStr(r.visited_date)) || /visit/i.test(cleanStr(r.stage)), admitted: Boolean(cleanStr(r.converted_enrol_id)) || /admit|enrol|won/i.test(cleanStr(r.stage))
  }));
}
async function loadNetworkFunnelsV12147(pool) {
  // Partner branches only (never Brand-Owned); names are dropped before anything leaves this function.
  const rows = await safeQ(pool, `/*q:network-funnels*/ SELECT LOWER(l.branch_canon) AS b, COUNT(*) AS leads,
      COUNT(*) FILTER (WHERE COALESCE(l.visited_date,'') <> '' OR l.stage ILIKE '%visit%') AS visits,
      COUNT(*) FILTER (WHERE COALESCE(l.converted_enrol_id,'') <> '') AS admissions
    FROM mumbai_leados_leads_v530 l JOIN samyak_partner_master_ssot_v12135 m ON LOWER(m.branch_code) = LOWER(l.branch_canon)
    WHERE NOT COALESCE(l.is_brand_owned, false) AND m.current_status ILIKE 'active%' AND m.current_status NOT ILIKE '%brand%'
    GROUP BY 1`, []);
  return rows.map(r => ({ leads: num(r.leads), visits: num(r.visits), admissions: num(r.admissions), feeCollectedRs: 0 }));
}
async function loadCourseMixV12147(pool, branch) {
  return (await safeQ(pool, `/*q:course-mix*/ SELECT COALESCE(NULLIF(TRIM(a.course_name),''),'(not recorded)') AS course, COUNT(*) AS n, ROUND(AVG(NULLIF(a.net_payable_fee,0))) AS avg_ticket
    FROM admissions a JOIN branches b ON b.branch_code = a.branch_code WHERE LOWER(b.branch_name) = LOWER($1) GROUP BY 1 ORDER BY 2 DESC LIMIT 8`, [branch]))
    .map(r => ({ course: r.course, admissions: num(r.n), avgTicketRs: num(r.avg_ticket) }));
}
async function loadTopOverdueV12147(pool, branch) {
  return (await safeQ(pool, `/*q:top-overdue*/ SELECT a.enrollment_id, a.student_name, a.mobile_raw, a.course_name, a.balance_due, a.next_due_date,
      ((NOW() AT TIME ZONE 'Asia/Kolkata')::date - a.next_due_date) AS days_overdue
    FROM admissions a JOIN branches b ON b.branch_code = a.branch_code
    WHERE LOWER(b.branch_name) = LOWER($1) AND a.balance_due > 0 AND a.next_due_date < (NOW() AT TIME ZONE 'Asia/Kolkata')::date
    ORDER BY a.balance_due DESC LIMIT 5`, [branch]))
    .map(r => {
      const ph = phone10(r.mobile_raw);
      const first = cleanStr(r.student_name).split(/\s+/)[0] || 'there';
      const msg = `Namaste ${first} 🙏 Samyak se — aapki ${cleanStr(r.course_name) || 'course'} fee ka ₹${num(r.balance_due).toLocaleString('en-IN')} due hai. Aaj pay kar dein ya koi help chahiye to bataiye.`;
      return { enrolmentId: r.enrollment_id, studentName: r.student_name, course: r.course_name, balanceRs: num(r.balance_due), nextDueDate: r.next_due_date ? String(r.next_due_date).slice(0, 10) : '', daysOverdue: num(r.days_overdue),
        mobileMasked: maskPhone(ph), callUrl: ph ? `tel:+91${ph}` : '', whatsappUrl: ph ? `https://wa.me/91${ph}?text=${encodeURIComponent(msg)}` : '' };
    });
}
async function loadRoyaltyInputsV12147(pool, branch, ym) {
  const b = ymBounds(ym);
  const [g] = await safeQ(pool, `/*q:roy-gross*/ SELECT COALESCE(SUM(r.amount),0) AS gross, COUNT(*) AS n FROM fee_receipts r JOIN branches b ON b.branch_code = r.branch_code
    WHERE LOWER(b.branch_name) = LOWER($1) AND r.receipt_type IN ('NEW','DUE') AND r.receipt_date >= $2::date AND r.receipt_date < $3::date AND COALESCE(r.payload_json->>'voided','') <> 'true'`, [branch, b.from, b.to]);
  const [pay] = await safeQ(pool, `/*q:roy-passthrough*/ SELECT COALESCE(SUM(base_amount_rs),0) AS paid, COUNT(*) AS n
    FROM samyak_partner_charges_payments_v12135 WHERE LOWER(branch_code) = LOWER($1) AND billing_month = $2 AND payment_category IN ('CERTIFICATE_CHARGES','BOOK_CHARGES')
      AND UPPER(status) IN ('PAID','VERIFIED','APPROVED')`, [branch, ym]);
  const [pend] = await safeQ(pool, `/*q:roy-passthrough-pending*/ SELECT COUNT(*) AS n, COALESCE(SUM(base_amount_rs),0) AS rs FROM samyak_partner_charges_payments_v12135
    WHERE LOWER(branch_code) = LOWER($1) AND billing_month = $2 AND payment_category IN ('CERTIFICATE_CHARGES','BOOK_CHARGES') AND UPPER(status) NOT IN ('PAID','VERIFIED','APPROVED')`, [branch, ym]);
  const [ex] = await safeQ(pool, `/*q:roy-exam-deductions*/ SELECT COALESCE(SUM(exam_fee_rs),0) AS rs, COUNT(*) AS n FROM samyak_v12129_partner_exam_royalty_deductions
    WHERE LOWER(partner_branch) = LOWER($1) AND month_ym = $2 AND status = 'AUTO_DEDUCTED_FROM_ROYALTY'`, [branch, ym]);
  return { grossRs: num(g && g.gross), receipts: num(g && g.n), paidPassThroughRs: num(pay && pay.paid), paidPassThroughCount: num(pay && pay.n),
    examDeductionsRs: num(ex && ex.rs), examDeductionsCount: num(ex && ex.n), pendingPassThroughCount: num(pend && pend.n), pendingPassThroughRs: num(pend && pend.rs) };
}
async function loadTickets48hV12147(pool, branch) {
  const rows = await safeQ(pool, `/*q:tickets-48h*/ SELECT 'PST' AS src, ticket_id, subject, status, created_at FROM partner_support_tickets
      WHERE LOWER(partner_branch) = LOWER($1) AND status !~* '^(closed|resolved|done)' AND created_at < NOW() - INTERVAL '48 hours'
    UNION ALL SELECT 'T128', ticket_id, subject, status, created_at FROM samyak_v12128_partner_tickets
      WHERE LOWER(branch) = LOWER($1) AND status !~* '^(closed|resolved|done)' AND created_at < NOW() - INTERVAL '48 hours'
    ORDER BY created_at ASC LIMIT 20`, [branch]);
  return rows.map(r => ({ source: r.src, ticketId: r.ticket_id, subject: cleanStr(r.subject).slice(0, 140), status: r.status, ageHours: Math.floor((Date.now() - new Date(r.created_at).getTime()) / 3600000), escalateTo: 'Girish / CMD' }));
}
async function loadLatestPrecheckV12147(pool, branch) {
  const rows = await safeQ(pool, `/*q:precheck-latest*/ SELECT branch_code, total_leads, walk_ins, digital_marketing_leads, visited_this_month, total_admissions_month, dues_collection_month, submitted_at
    FROM partner_meeting_precheck ORDER BY submitted_at DESC LIMIT 200`, []);
  const k = compactKey(branch);
  return rows.find(r => compactKey(r.branch_code) === k) || null;
}
async function loadFraudStatsV12147(pool, branch) {
  const [fl] = await safeQ(pool, `/*q:radar-lock-events*/ SELECT COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') AS a30, COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '90 days') AS a90
    FROM samyak_v12147_partner_fee_lock_events WHERE LOWER(branch) = LOWER($1)`, [branch]);
  const [cx] = await safeQ(pool, `/*q:radar-cancellations*/ SELECT COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days') AS c30, COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '90 days') AS c90
    FROM samyak_student_cancellations_v1047 WHERE LOWER(branch) = LOWER($1)`, [branch]);
  const [dc] = await safeQ(pool, `/*q:radar-discounts*/ SELECT
      ROUND(AVG(CASE WHEN a.gross_booked_fee > 0 THEN a.discount_amount * 100.0 / a.gross_booked_fee END) FILTER (WHERE a.admission_date > (NOW() - INTERVAL '30 days')::date), 1) AS d30,
      ROUND(AVG(CASE WHEN a.gross_booked_fee > 0 THEN a.discount_amount * 100.0 / a.gross_booked_fee END) FILTER (WHERE a.admission_date > (NOW() - INTERVAL '90 days')::date), 1) AS d90,
      COUNT(*) FILTER (WHERE a.gross_booked_fee > 0 AND a.discount_amount * 100.0 / a.gross_booked_fee > 15 AND a.admission_date > (NOW() - INTERVAL '90 days')::date) AS hi90
    FROM admissions a JOIN branches b ON b.branch_code = a.branch_code WHERE LOWER(b.branch_name) = LOWER($1)`, [branch]);
  const [net] = await safeQ(pool, `/*q:radar-network-median*/ SELECT ROUND((PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY d))::numeric, 1) AS med FROM (
      SELECT AVG(CASE WHEN a.gross_booked_fee > 0 THEN a.discount_amount * 100.0 / a.gross_booked_fee END) AS d
      FROM admissions a WHERE a.ownership_group = 'Partner' AND a.admission_date > (NOW() - INTERVAL '30 days')::date GROUP BY a.branch_code) x WHERE d IS NOT NULL`, []);
  const [rc] = await safeQ(pool, `/*q:radar-receipts*/ SELECT COUNT(*) AS n30,
      COUNT(*) FILTER (WHERE r.submitted_date_ist ~ '^\\d{4}-\\d{2}-\\d{2}' AND r.receipt_date < (LEFT(r.submitted_date_ist,10))::date - 3) AS backdated,
      COUNT(*) FILTER (WHERE COALESCE(r.utr_number,'') <> '' AND EXISTS (SELECT 1 FROM fee_receipts o WHERE o.utr_number = r.utr_number AND o.receipt_id <> r.receipt_id)) AS dup_utr,
      COUNT(*) FILTER (WHERE COALESCE(r.proof_sha256,'') <> '' AND EXISTS (SELECT 1 FROM fee_receipts o WHERE o.proof_sha256 = r.proof_sha256 AND o.receipt_id <> r.receipt_id)) AS dup_proof
    FROM fee_receipts r JOIN branches b ON b.branch_code = r.branch_code
    WHERE LOWER(b.branch_name) = LOWER($1) AND r.receipt_date > (NOW() - INTERVAL '30 days')::date`, [branch]);
  const n30 = num(rc && rc.n30);
  return {
    reductionAttempts30d: num(fl && fl.a30) + num(cx && cx.c30), reductionAttempts90d: num(fl && fl.a90) + num(cx && cx.c90),
    feeLockEvents30d: num(fl && fl.a30), cancellations90d: num(cx && cx.c90),
    avgDiscountPct30d: dc && dc.d30 != null ? num(dc.d30) : null, avgDiscountPct90d: dc && dc.d90 != null ? num(dc.d90) : null, highDiscountCount90d: num(dc && dc.hi90),
    networkMedianDiscountPct: net && net.med != null ? num(net.med) : null,
    receipts30d: n30, backdatedCount: num(rc && rc.backdated), backdatedPct: n30 ? Math.round((num(rc && rc.backdated) / n30) * 100) : 0,
    duplicateUtr: num(rc && rc.dup_utr), duplicateProof: num(rc && rc.dup_proof)
  };
}
async function loadListedFeeV12147(pool, course, city) {
  const rows = await safeQ(pool, `/*q:listed-fee*/ SELECT course_name, metro_fee, non_metro_fee FROM mumbai_fees_catalog_v34 WHERE LOWER(TRIM(course_name)) = LOWER(TRIM($1)) LIMIT 1`, [course]);
  if (!rows[0]) return null;
  const metro = /^(mumbai|delhi|new delhi|bengaluru|bangalore|chennai|kolkata|hyderabad|pune|ahmedabad|jaipur|gurgaon|gurugram|noida)$/i.test(cleanStr(city));
  const fee = num(metro ? rows[0].metro_fee : rows[0].non_metro_fee) || num(rows[0].metro_fee) || num(rows[0].non_metro_fee);
  return fee > 0 ? { listedFeeRs: fee, tier: metro ? 'METRO' : 'NON_METRO', course: rows[0].course_name } : null;
}

// Hiring loaders
async function loadPriorTicketsV12147(pool, branch, roleKey, excludeId, beforeIso) {
  return safeQ(pool, `/*q:prior-tickets*/ SELECT ticket_id, raised_at, status, hired_candidate_name, joined_at, exited_at, tenure_days, exit_reason, retention_gate_level
    FROM hiring_tickets WHERE LOWER(branch_name) = LOWER($1) AND role_key = $2 AND ticket_id <> $3 AND raised_at < $4::timestamptz AND raised_at > $4::timestamptz - INTERVAL '730 days'
    ORDER BY raised_at DESC LIMIT 50`, [branch, roleKey, excludeId || '', beforeIso || new Date().toISOString()]);
}
async function loadTicketV12147(pool, id) {
  const r = await safeQ(pool, `/*q:ticket-one*/ SELECT * FROM hiring_tickets WHERE ticket_id = $1`, [id]);
  return r[0] || null;
}

// ============================================================================
// Scope helpers
// ============================================================================
function canSeeBranchV12147(roles, branch) {
  if (!roles || !branch) return false;
  if (roles.isSupport || roles.isHo || roles.isHr) return true;
  return roles.allowed.includes(cleanLow(branch));
}
function deny(res, status, code, error) { return res.status(status).json({ ok: false, code, error }); }

/** Partner-facing payloads: strip anything radar / cross-branch before it leaves the server. */
const PARTNER_FORBIDDEN_KEYS_V12147 = ['fraudRadar', 'fraudWatch', 'radar', 'networkBranches', 'brandOwned', 'otherBranches', 'cmdWaiver', 'girishWaiver', 'feeLockEvents', 'claimedVsActuals', 'healthScore'];
function stripForPartnerV12147(obj) {
  if (Array.isArray(obj)) return obj.map(stripForPartnerV12147);
  if (!obj || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (PARTNER_FORBIDDEN_KEYS_V12147.includes(k) || SALARY_KEY_RE_V12147.test(k)) continue;
    out[k] = stripForPartnerV12147(v);
  }
  return out;
}

// ============================================================================
// Routes
// ============================================================================
function mountV12147PartnerHiringRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const ctxOf = (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = classifyViewerV12147(req, deps);
    if (!viewer) { deny(res, 401, 'AUTH_REQUIRED_V12147', 'Please sign in.'); return null; }
    const roles = rolesV12147(viewer, namedPeopleV12147(deps));
    const pool = getPool();
    if (!pool) { deny(res, 503, 'PG_UNAVAILABLE_V12147', 'Database unavailable.'); return null; }
    return { viewer, roles, pool };
  };
  const wrap = fn => async (req, res) => {
    try { await fn(req, res); } catch (e) {
      if (!res.headersSent) res.status(e && e.http ? e.http : 500).json({ ok: false, code: (e && e.code && /^[A-Z0-9_]+$/.test(e.code)) ? e.code : 'V12147_ERROR', error: e && e.http ? e.message : 'Request failed.' });
    }
  };
  /** Resolve the partner branch a request refers to + enforce own-branch scope. */
  const resolvePartnerBranch = async (ctx, req, res, raw) => {
    const r = ctx.roles;
    let branch = cleanStr(raw || req.query.branch || (req.body && req.body.branch));
    if (!branch && r.isPartnerLogin) branch = r.allowed[0] || '';
    if (!branch) { deny(res, 400, 'BRANCH_REQUIRED_V12147', 'Choose a branch.'); return null; }
    if (r.isPartnerLogin) {
      if (!r.allowed.includes(cleanLow(branch))) { deny(res, 403, 'PARTNER_OWN_BRANCH_ONLY_V12147', 'Partners can only open their own branch.'); return null; }
    } else if (!r.isSupport) { deny(res, 403, 'PARTNER_VIEW_403_V12147', 'Partner views are for the partner and Partner Support (Girish / Priyanka / Admin / CMD) only.'); return null; }
    const pm = await partnerMasterRowV12147(ctx.pool, branch);
    if (!pm) { deny(res, 404, 'PARTNER_NOT_FOUND_V12147', 'Branch is not in the Partner master.'); return null; }
    if (slabFromStatusV12147(pm.current_status).kind === 'BRAND_OWNED') { deny(res, 403, 'BRAND_OWNED_NOT_PARTNER_V12147', 'Brand-Owned branches are not partner branches.'); return null; }
    return { branch: pm.branch_code, pm };
  };

  async function buildRoyaltyCard(pool, branch, pm, ymIn, payDateIn) {
    const now = Date.now();
    const p = istParts(now);
    const ym = /^\d{4}-\d{2}$/.test(cleanStr(ymIn)) ? ymIn : (p.d <= 3 ? ymShift(p.ym, -1) : p.ym);
    const sl = slabFromStatusV12147(pm.current_status);
    const inputs = await loadRoyaltyInputsV12147(pool, branch, ym);
    if (sl.slabPct == null) {
      return { applicable: false, billingYm: ym, statusKind: sl.kind, note: sl.kind === 'JV' ? '50:50 JV partner — royalty card does not apply (profit share).' : 'Branch is not on an active royalty slab.', grossRevenueRs: inputs.grossRs };
    }
    const card = computeNetRoyaltyV12147({ grossRs: inputs.grossRs, deductionsRs: inputs.paidPassThroughRs + inputs.examDeductionsRs, slabPct: sl.slabPct, billingYm: ym, payDateIso: cleanStr(payDateIn), state: pm.state, nowMs: now });
    const banner = day3BannerV12147({ nowMs: now, slabPct: sl.slabPct, netBaseRs: card.netBaseRs });
    return Object.assign({ applicable: true, statusKind: sl.kind, receipts: inputs.receipts, banner,
      deductionSources: { paidCertBookRs: inputs.paidPassThroughRs, paidCertBookCount: inputs.paidPassThroughCount, examDeductionsRs: inputs.examDeductionsRs, examDeductionsCount: inputs.examDeductionsCount,
        pendingNotDeductedCount: inputs.pendingPassThroughCount, pendingNotDeductedRs: inputs.pendingPassThroughRs,
        rule: 'Only Certificate / Book / exam pass-through charges actually PAID by the partner in this month are deducted. Submitted-but-unverified payments are not deducted yet.' },
      simNote: 'SIM charges are billed separately and are never deducted.' }, card);
  }

  // ---------------- Capabilities for the client (server still enforces every route) ----------------
  app.get('/api/v12147/me', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const r = ctx.roles;
    let partnerBranches = [];
    let hiringEligible = Boolean(r.isCmd || r.isHo || r.isHr || r.isGirish || r.isPriyanka);
    if (r.isPartnerLogin) {
      for (const b of r.allowed.slice(0, 10)) {
        const pm = await partnerMasterRowV12147(ctx.pool, b);
        if (pm) {
          const el = hiringEligibilityFromStatusV12147(pm.current_status);
          if (el.eligible) hiringEligible = true;
          partnerBranches.push({ branch: pm.branch_code, statusKind: slabFromStatusV12147(pm.current_status).kind, hiringEligible: el.eligible });
        }
      }
    } else if (!hiringEligible && r.allowed.length && !r.isFranchiseTeam) {
      hiringEligible = r.allowed.some(b => BRAND_LIST().includes(b));
    }
    res.json({ ok: true, version: VER_V12147, isPartnerLogin: r.isPartnerLogin, canSelfView: r.isPartnerLogin && partnerBranches.length > 0, partnerBranches,
      canSupport: r.isSupport && !r.isPartnerLogin, canRadar: r.canRadar, canHiring: hiringEligible, canUnlockRetention: r.canUnlockRetention,
      canImportCandidates: Boolean(r.isCmd || r.isHo || r.isHr), canRecordOutcome: Boolean(r.isCmd || r.isHo || r.isHr) });
  }));

  // ---------------- Track B/C: Partner Self-View ----------------
  app.get('/api/v12147/partner/self', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const pb = await resolvePartnerBranch(ctx, req, res); if (!pb) return;
    const now = Date.now();
    const win = periodWindowV12147(req.query.period || 'MONTH', now);
    const [actuals, leads, network, mix, overdue, royalty] = await Promise.all([
      loadBranchActualsV12147(ctx.pool, pb.branch, now), loadBranchLeadsV12147(ctx.pool, pb.branch), loadNetworkFunnelsV12147(ctx.pool),
      loadCourseMixV12147(ctx.pool, pb.branch), loadTopOverdueV12147(ctx.pool, pb.branch), buildRoyaltyCard(ctx.pool, pb.branch, pb.pm, req.query.ym, '')
    ]);
    const dm = buildDmPanelV12147(leads, win);
    const winLeads = leads.filter(l => l.createdMs >= win.fromMs);
    const funnel = { leads: winLeads.length, visits: winLeads.filter(l => l.visited).length, admissions: win.period === 'ALL' ? actuals.admissionsAll : actuals.admissionsThisMonth,
      feeCollectedRs: win.period === 'ALL' ? actuals.totalPaidRs : actuals.collectedThisMonthRs };
    const rates = funnelRatesV12147(funnel);
    const benchmark = networkBenchmarkV12147(network);
    const gbpLeads = dm.rows.find(r => r.channel === 'GBP');
    const out = {
      ok: true, version: VER_V12147, branch: pb.branch, status: pb.pm.current_status, statusKind: slabFromStatusV12147(pb.pm.current_status).kind, period: win.period, periodLabel: win.label,
      royalty, dmPanel: dm, funnel: Object.assign({}, funnel, rates), benchmark,
      courseMix: mix, avgTicketRs: actuals.admissionsAll ? Math.round(actuals.totalPayableRs / actuals.admissionsAll) : 0,
      collectionHealth: { totalPayableRs: actuals.totalPayableRs, totalPaidRs: actuals.totalPaidRs, balanceRs: actuals.balanceRs, overdueRs: actuals.overdueRs, overdueCount: actuals.overdueCount,
        collectedPct: actuals.totalPayableRs ? Math.round((actuals.totalPaidRs / actuals.totalPayableRs) * 100) : 0, collectedThisMonthRs: actuals.collectedThisMonthRs, collectedLastMonthRs: actuals.collectedLastMonthRs },
      topOverdue: overdue,
      coachCard: coachCardV12147({ banner: royalty.banner, overdueCount: overdue.length, overdueTopRs: overdue.reduce((a, o) => a + o.balanceRs, 0), funnel: rates, benchmark, gbpLeads: gbpLeads ? gbpLeads.leads : 0, totalLeads: dm.totalLeads }),
      gbpChecklist: GBP_CHECKLIST_V12147, dmGrowthChecklist: DM_GROWTH_CHECKLIST_V12147,
      feeLockNotice: 'Fee amounts lock after submission. Any later reduction, discount or cancellation is a Tier 3 royalty-impact request decided by Girish / CMD only.',
      dataNotes: [
        `Lead-source data for this branch: ${leads.length} lead(s) in LeadOS. Admissions without a recorded source are counted in the funnel but not in channel rows.`,
        'Admissions were imported on 3 Dec 2026, so month-on-month admission trends start from December 2026.'
      ]
    };
    res.json(ctx.roles.isPartnerLogin ? stripForPartnerV12147(out) : out);
  }));

  app.get('/api/v12147/partner/royalty', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const pb = await resolvePartnerBranch(ctx, req, res); if (!pb) return;
    const card = await buildRoyaltyCard(ctx.pool, pb.branch, pb.pm, req.query.ym, req.query.payDate);
    res.json({ ok: true, version: VER_V12147, branch: pb.branch, royalty: card });
  }));

  // Other-mode royalty payment: store the screenshot (≥ 8 KB) and return a proof URL for /api/v12135/partners/payments
  app.post('/api/v12147/partner/royalty-proof', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const pb = await resolvePartnerBranch(ctx, req, res); if (!pb) return;
    const dataUrl = cleanStr(req.body && req.body.dataUrl);
    const m = dataUrl.match(/^data:(image\/(png|jpe?g|webp)|application\/pdf);base64,/i);
    if (!m) return deny(res, 400, 'PROOF_TYPE_V12147', 'Attach a PNG / JPG / WEBP screenshot or a PDF.');
    const bytes = Math.floor((dataUrl.length - dataUrl.indexOf(',') - 1) * 3 / 4);
    if (bytes < 8 * 1024) return deny(res, 400, 'PROOF_TOO_SMALL_V12147', 'Screenshot is smaller than 8 KB — attach a clear, full screenshot.');
    if (bytes > 6 * 1024 * 1024) return deny(res, 413, 'PROOF_TOO_LARGE_V12147', 'Screenshot is larger than 6 MB.');
    const v760 = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
    const formId = `ROY${compactKey(pb.branch).slice(0, 12).toUpperCase()}${Date.now().toString().slice(-7)}`;
    const url = await v760.saveAttachmentDataUrlV760(ctx.pool, { formId, formType: 'PARTNER_ROYALTY', enrolmentId: '', branch: pb.branch, fileLabel: 'ROYALTY_PROOF', dataUrl, uploadedBy: ctx.roles.email });
    if (!url) return deny(res, 500, 'PROOF_SAVE_FAILED_V12147', 'Could not save the screenshot.');
    res.json({ ok: true, proofUrl: url, bytes });
  }));

  // Pre-submit discount warning (Listed vs Agreed) + acknowledgement
  app.post('/api/v12147/partner/discount-check', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const b = req.body || {};
    const branch = cleanStr(b.branch || ctx.roles.allowed[0]);
    if (!canSeeBranchV12147(ctx.roles, branch)) return deny(res, 403, 'PARTNER_OWN_BRANCH_ONLY_V12147', 'Own branch only.');
    const agreed = Math.round(num(b.agreedFeeRs));
    if (!(agreed > 0)) return deny(res, 400, 'AGREED_FEE_REQUIRED_V12147', 'Enter the agreed fee.');
    const city = branchCityV12147(branch);
    const listed = await loadListedFeeV12147(ctx.pool, cleanStr(b.course), city);
    const listedFee = listed ? listed.listedFeeRs : null;
    const discountPct = listedFee ? Math.max(0, Math.round(((listedFee - agreed) / listedFee) * 1000) / 10) : null;
    const out = { ok: true, branch, course: cleanStr(b.course), listedFeeRs: listedFee, listedTier: listed ? listed.tier : null, agreedFeeRs: agreed, discountPct,
      listedFeeFound: Boolean(listed), lockNotice: 'After you submit, this fee is LOCKED. Any later reduction, extra discount or cancellation needs Girish / CMD approval and is flagged as a royalty-impact alert.',
      severity: discountPct == null ? 'UNKNOWN' : (discountPct > 15 ? 'HIGH' : (discountPct > 0 ? 'INFO' : 'NONE')) };
    if (b.ack === true || b.ack === 'true') {
      try {
        await ctx.pool.query(`/*q:discount-ack*/ INSERT INTO samyak_v12147_partner_discount_acks (branch, form_type, enrolment_id, course_name, listed_fee_rs, agreed_fee_rs, discount_pct, actor_email)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, [branch, cleanStr(b.formType).slice(0, 40), cleanStr(b.enrolmentId).slice(0, 40), cleanStr(b.course).slice(0, 160), listedFee, agreed, discountPct, ctx.roles.email]);
        out.acknowledged = true;
      } catch (_e) { out.acknowledged = false; }
    }
    res.json(out);
  }));

  // ---------------- Track C: Partner Support 360° ----------------
  const requireSupport = (ctx, res) => {
    if (!ctx.roles.isSupport || ctx.roles.isPartnerLogin) { deny(res, 403, 'PARTNER_SUPPORT_ONLY_V12147', 'Partner Support 360° is for CMD, Girish, Priyanka and Admins only.'); return false; }
    return true;
  };
  app.get('/api/v12147/partners/health', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return; if (!requireSupport(ctx, res)) return;
    const now = istParts(); const cur = ymBounds(now.ym); const prev = ymBounds(ymShift(now.ym, -1));
    // v12.1.50: same days of last month (1st .. today's day-of-month, capped at last month's end) for a fair month-to-date comparison
    const prevSameTo = (() => { const t = new Date(`${prev.from}T00:00:00Z`); t.setUTCDate(t.getUTCDate() + now.d); const iso = t.toISOString().slice(0, 10); return iso > prev.to ? prev.to : (iso > cur.from ? cur.from : iso); })();
    const rows = await q(ctx.pool, `/*q:health-all*/ WITH pm AS (
        SELECT branch_code, current_status, state, dues_as_on_dec14, sim_blocked FROM samyak_partner_master_ssot_v12135
        WHERE current_status ILIKE 'active%' AND current_status NOT ILIKE '%brand%'),
      rc AS (SELECT LOWER(b.branch_name) AS k,
          SUM(r.amount) FILTER (WHERE r.receipt_date >= $1::date AND r.receipt_date < $2::date) AS cur_rs,
          SUM(r.amount) FILTER (WHERE r.receipt_date >= $3::date AND r.receipt_date < $1::date) AS prev_rs,
          SUM(r.amount) FILTER (WHERE r.receipt_date >= $3::date AND r.receipt_date < $4::date) AS prev_same_rs
        FROM fee_receipts r JOIN branches b ON b.branch_code = r.branch_code WHERE r.receipt_type IN ('NEW','DUE') AND r.receipt_date >= $3::date GROUP BY 1),
      ad AS (SELECT LOWER(b.branch_name) AS k, COUNT(*) FILTER (WHERE a.admission_date >= $1::date) AS adm_cur, SUM(a.net_payable_fee) AS payable,
          SUM(a.balance_due) FILTER (WHERE a.next_due_date < (NOW() AT TIME ZONE 'Asia/Kolkata')::date AND a.balance_due > 0) AS overdue
        FROM admissions a JOIN branches b ON b.branch_code = a.branch_code GROUP BY 1),
      tk AS (SELECT LOWER(x.b) AS k, COUNT(*) AS n FROM (
          SELECT partner_branch AS b FROM partner_support_tickets WHERE status !~* '^(closed|resolved|done)' AND created_at < NOW() - INTERVAL '48 hours'
          UNION ALL SELECT branch FROM samyak_v12128_partner_tickets WHERE status !~* '^(closed|resolved|done)' AND created_at < NOW() - INTERVAL '48 hours') x GROUP BY 1),
      fl AS (SELECT LOWER(branch) AS k, COUNT(*) AS n FROM samyak_v12147_partner_fee_lock_events WHERE created_at > NOW() - INTERVAL '30 days' GROUP BY 1)
      SELECT pm.*, rc.cur_rs, rc.prev_rs, ad.adm_cur, ad.payable, ad.overdue, tk.n AS tickets48h, fl.n AS lock30
      FROM pm LEFT JOIN rc ON rc.k = LOWER(pm.branch_code) LEFT JOIN ad ON ad.k = LOWER(pm.branch_code)
      LEFT JOIN tk ON tk.k = LOWER(pm.branch_code) LEFT JOIN fl ON fl.k = LOWER(pm.branch_code)`, [cur.from, cur.to, prev.from, prevSameTo]).catch(async (e) => {
      if (e && e.code === '42P01') { // fee-lock table not created yet (before COMMIT) → same query without it
        return q(ctx.pool, `/*q:health-all-nolock*/ SELECT branch_code, current_status, state, dues_as_on_dec14, sim_blocked, 0 AS cur_rs, 0 AS prev_rs, 0 AS prev_same_rs, 0 AS adm_cur, 0 AS payable, 0 AS overdue, 0 AS tickets48h, 0 AS lock30
          FROM samyak_partner_master_ssot_v12135 WHERE current_status ILIKE 'active%' AND current_status NOT ILIKE '%brand%'`, []);
      }
      throw e;
    });
    const list = rows.map(r => {
      const h = healthScoreV12147({ collectedThisMonthRs: r.cur_rs, collectedLastMonthRs: r.prev_rs, collectedLastMonthSamePeriodRs: r.prev_same_rs, admissionsThisMonth: r.adm_cur, overdueRs: r.overdue, totalPayableRs: r.payable,
        royaltyDuesRs: r.dues_as_on_dec14, simBlocked: r.sim_blocked, tickets48h: r.tickets48h, feeLockAttempts30d: r.lock30 });
      return { branch: r.branch_code, status: r.current_status, healthScore: h.score, band: h.band, reasons: h.reasons, collectedThisMonthRs: num(r.cur_rs), collectedLastMonthRs: num(r.prev_rs),
        admissionsThisMonth: num(r.adm_cur), tickets48h: num(r.tickets48h), escalate48h: num(r.tickets48h) > 0 };
    });
    const rank = { RED: 0, AMBER: 1, GREEN: 2 };
    list.sort((a, b) => rank[a.band] - rank[b.band] || a.healthScore - b.healthScore);
    const amberN = list.filter(x => x.band === 'AMBER').length;
    res.json({ ok: true, version: VER_V12147, total: list.length, red: list.filter(x => x.band === 'RED').length, amber: amberN, yellow: amberN, green: list.filter(x => x.band === 'GREEN').length, bands: HEALTH_BANDS_V12150, partners: list });
  }));

  app.get('/api/v12147/partners/:branch/360x', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return; if (!requireSupport(ctx, res)) return;
    const pb = await resolvePartnerBranch(ctx, req, res, req.params.branch); if (!pb) return;
    const now = Date.now();
    const [actuals, leads, royalty, tickets, precheck, fraud, hiring] = await Promise.all([
      loadBranchActualsV12147(ctx.pool, pb.branch, now), loadBranchLeadsV12147(ctx.pool, pb.branch), buildRoyaltyCard(ctx.pool, pb.branch, pb.pm, req.query.ym, ''),
      loadTickets48hV12147(ctx.pool, pb.branch), loadLatestPrecheckV12147(ctx.pool, pb.branch), loadFraudStatsV12147(ctx.pool, pb.branch),
      safeQ(ctx.pool, `/*q:branch-tickets-12m*/ SELECT ticket_id, role_title, role_key, status, raised_at, retention_gate_level FROM hiring_tickets WHERE LOWER(branch_name) = LOWER($1) AND raised_at > NOW() - INTERVAL '365 days'`, [pb.branch])
    ]);
    const win = periodWindowV12147('MONTH', now);
    const monthLeads = leads.filter(l => l.createdMs >= win.fromMs);
    const actualForDiff = { totalLeads: monthLeads.length, visits: monthLeads.filter(l => l.visited).length, admissions: actuals.admissionsThisMonth, duesCollectedRs: actuals.duesCollectedRs };
    const claimed = precheck ? { totalLeads: precheck.total_leads, visits: precheck.visited_this_month, admissions: precheck.total_admissions_month, duesCollectedRs: precheck.dues_collection_month } : null;
    const diff = claimed ? claimedVsActualsV12147(claimed, actualForDiff) : null;
    const health = healthScoreV12147({ collectedThisMonthRs: actuals.collectedThisMonthRs, collectedLastMonthRs: actuals.collectedLastMonthRs, admissionsThisMonth: actuals.admissionsThisMonth,
      overdueRs: actuals.overdueRs, totalPayableRs: actuals.totalPayableRs, royaltyDuesRs: pb.pm.dues_as_on_dec14, simBlocked: pb.pm.sim_blocked, tickets48h: tickets.length, feeLockAttempts30d: fraud.feeLockEvents30d });
    const out = { ok: true, version: VER_V12147, branch: pb.branch, status: pb.pm.current_status, healthScore: health, actuals, royalty,
      dmPanel: buildDmPanelV12147(leads, win), tickets48h: tickets, escalationBadge: tickets.length ? `${tickets.length} ticket(s) > 48 h → Girish / CMD` : '',
      claimedVsActuals: diff ? Object.assign({ submittedAt: precheck.submitted_at }, diff) : { rows: [], flagged: 0, note: 'No Pre-Meeting Intake matched to this branch yet. Use “Check claims” to compare live.' },
      retentionRisk: branchRetentionRiskV12147(hiring, now) };
    if (ctx.roles.canRadar) out.fraudWatch = Object.assign({ stats: fraud }, fraudRadarBandV12147(Object.assign({ claimedGapFlags: diff ? diff.flagged : 0 }, fraud)));
    res.json(out);
  }));

  // Live claimed-vs-actuals during a meeting (no write)
  app.post('/api/v12147/partners/:branch/claimed-diff', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return; if (!requireSupport(ctx, res)) return;
    const pb = await resolvePartnerBranch(ctx, req, res, req.params.branch); if (!pb) return;
    const now = Date.now();
    const [actuals, leads] = await Promise.all([loadBranchActualsV12147(ctx.pool, pb.branch, now), loadBranchLeadsV12147(ctx.pool, pb.branch)]);
    const win = periodWindowV12147('MONTH', now); const ml = leads.filter(l => l.createdMs >= win.fromMs);
    res.json(Object.assign({ ok: true, branch: pb.branch }, claimedVsActualsV12147(req.body || {}, { totalLeads: ml.length, visits: ml.filter(l => l.visited).length, admissions: actuals.admissionsThisMonth, duesCollectedRs: actuals.duesCollectedRs })));
  }));

  app.get('/api/v12147/partners/:branch/fraud-radar', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canRadar) return deny(res, 403, 'FRAUD_RADAR_403_V12147', 'Fraud & Anomaly Radar is restricted to CMD, Girish, Priyanka and Admins.');
    const pb = await resolvePartnerBranch(ctx, req, res, req.params.branch); if (!pb) return;
    const stats = await loadFraudStatsV12147(ctx.pool, pb.branch);
    const events = await safeQ(ctx.pool, `/*q:radar-events-list*/ SELECT event_id, enrolment_id, source_route, field_label, old_value, new_value, reduction_kind, delta_rs, decision, actor_email, status, created_at
      FROM samyak_v12147_partner_fee_lock_events WHERE LOWER(branch) = LOWER($1) ORDER BY created_at DESC LIMIT 50`, [pb.branch]);
    res.json(Object.assign({ ok: true, version: VER_V12147, branch: pb.branch, stats, events }, fraudRadarBandV12147(stats)));
  }));

  app.get('/api/v12147/partner-fee-lock/alerts', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canRadar) return deny(res, 403, 'FRAUD_RADAR_403_V12147', 'Royalty-impact alerts are restricted to CMD, Girish, Priyanka and Admins.');
    const rows = await safeQ(ctx.pool, `/*q:lock-alerts*/ SELECT event_id, branch, enrolment_id, source_route, field_label, old_value, new_value, reduction_kind, delta_rs, decision, routed_to, actor_email, status, created_at
      FROM samyak_v12147_partner_fee_lock_events ORDER BY created_at DESC LIMIT 200`, []);
    res.json({ ok: true, version: VER_V12147, tier: 3, label: 'Tier 3 High-Risk Royalty-Impact Alerts', routeTo: 'Girish → CMD', open: rows.filter(r => r.status === 'OPEN').length, alerts: rows });
  }));

  // ---------------- Track D/E: Hiring ----------------
  /** Hiring access: CMD / HO / HR / Brand-Owned staff, or Partners on an eligible slab (own branch). */
  const hiringAccess = async (ctx, res, branch, write) => {
    const r = ctx.roles;
    if (r.isCmd || r.isHo || r.isHr || r.isGirish || r.isPriyanka) return { ok: true, scope: 'ALL' };
    if (r.isFranchiseTeam && !r.isPartnerLogin) { deny(res, 403, 'HIRING_403_V12147', 'Hiring is not available for this login.'); return null; }
    const own = branch ? cleanLow(branch) : r.allowed[0];
    if (!own || !r.allowed.includes(own)) { deny(res, 403, 'HIRING_OWN_BRANCH_ONLY_V12147', 'You can only see hiring for your own branch.'); return null; }
    if (r.isPartnerLogin || !(await isBrandOwnedV12147(own))) {
      const pm = await partnerMasterRowV12147(ctx.pool, own);
      const el = hiringEligibilityFromStatusV12147(pm && pm.current_status);
      if (!el.eligible) { deny(res, 403, el.code || 'HIRING_NOT_ELIGIBLE_V12147', `${el.error || 'Not eligible.'} Hiring support is for Brand-Owned / HO / HR / CMD and Active 15% partners only.`); return null; }
    }
    return { ok: true, scope: 'OWN', branch: own, write };
  };
  const BRAND_LIST = () => { try { return require('./samyak_v12129_leads_partners_onboarding_letters_engine').CANONICAL_BRAND_OWNED_27_LIST.map(cleanLow); } catch (_e) { return []; } };
  async function isBrandOwnedV12147(branchLow) { return BRAND_LIST().includes(cleanLow(branchLow)); }

  async function decorateTickets(pool, tickets, now) {
    if (!tickets.length) return [];
    const ids = tickets.map(t => t.ticket_id);
    const acts = await safeQ(pool, `/*q:ticket-acts*/ SELECT ticket_id, activity, created_at FROM hiring_ticket_activity WHERE ticket_id = ANY($1::text[]) AND created_at > NOW() - INTERVAL '60 days'`, [ids]);
    const posts = await safeQ(pool, `/*q:ticket-posts-count*/ SELECT ticket_id, COUNT(*) AS n FROM hiring_ticket_channel_posts WHERE ticket_id = ANY($1::text[]) GROUP BY 1`, [ids]);
    const pc = new Map(posts.map(p => [p.ticket_id, num(p.n)]));
    return tickets.map(t => {
      const a = acts.filter(x => x.ticket_id === t.ticket_id);
      const tl = trafficLightV12147(t, a, pc.get(t.ticket_id) || 0, now);
      return { ticketId: t.ticket_id, branch: t.branch_name, roleTitle: t.role_title, roleFamily: t.role_family, city: t.city, status: t.status, urgency: t.urgency, raisedAt: t.raised_at,
        retentionGateLevel: t.retention_gate_level, prior6m: num(t.prior_6m_count), prior12m: num(t.prior_12m_count), channelsPosted: pc.get(t.ticket_id) || 0, trafficLight: tl.light, alarms: tl.reasons, source: t.source };
    });
  }

  app.get('/api/v12147/hiring/tickets', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const acc = await hiringAccess(ctx, res, req.query.branch, false); if (!acc) return;
    const params = []; const where = [];
    if (acc.scope === 'OWN') { params.push(acc.branch); where.push(`LOWER(branch_name) = $${params.length}`); }
    else if (cleanStr(req.query.branch)) { params.push(cleanLow(req.query.branch)); where.push(`LOWER(branch_name) = $${params.length}`); }
    if (cleanStr(req.query.open) !== '0') where.push(`closed_at IS NULL`);
    const rows = await q(ctx.pool, `/*q:tickets-list*/ SELECT * FROM hiring_tickets ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY (retention_gate_level = 'FROZEN_PENDING_CMD') DESC, raised_at DESC LIMIT 300`, params)
      .catch(e => { if (e && e.code === '42P01') return []; throw e; });
    const list = await decorateTickets(ctx.pool, rows, Date.now());
    const order = { RED: 0, YELLOW: 1, GREEN: 2, CLOSED: 3 };
    list.sort((a, b) => order[a.trafficLight] - order[b.trafficLight]);
    res.json({ ok: true, version: VER_V12147, scope: acc.scope, total: list.length, red: list.filter(x => x.trafficLight === 'RED').length, yellow: list.filter(x => x.trafficLight === 'YELLOW').length,
      green: list.filter(x => x.trafficLight === 'GREEN').length, frozen: list.filter(x => x.retentionGateLevel === 'FROZEN_PENDING_CMD').length, canUnlock: ctx.roles.canUnlockRetention, tickets: list });
  }));

  // Gate preview (before the form is submitted): which level would a new ticket get?
  app.get('/api/v12147/hiring/gate-preview', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const branch = cleanStr(req.query.branch); const role = cleanStr(req.query.role);
    if (!branch || !role) return deny(res, 400, 'BRANCH_ROLE_REQUIRED_V12147', 'Branch and role are required.');
    const acc = await hiringAccess(ctx, res, branch, false); if (!acc) return;
    const priors = await loadPriorTicketsV12147(ctx.pool, branch, roleKeyV12147(role), '', new Date().toISOString());
    const gate = evaluateRetentionGateV12147(priors, Date.now());
    res.json({ ok: true, branch, role, roleKey: roleKeyV12147(role), gate, history: priorHistoryRowsV12147(priors).slice(0, 12) });
  }));

  app.post('/api/v12147/hiring/tickets', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const b = req.body || {};
    const branch = cleanStr(b.branch || ctx.roles.allowed[0]);
    const roleTitle = cleanStr(b.roleTitle || b.role).slice(0, 120);
    if (!branch || roleTitle.length < 3) return deny(res, 400, 'BRANCH_ROLE_REQUIRED_V12147', 'Branch and role (≥ 3 characters) are required.');
    const acc = await hiringAccess(ctx, res, branch, true); if (!acc) return;
    const now = Date.now();
    const roleKey = roleKeyV12147(roleTitle);
    const priors = await loadPriorTicketsV12147(ctx.pool, branch, roleKey, '', new Date(now).toISOString());
    const gate = evaluateRetentionGateV12147(priors, now);
    const why = cleanStr(b.previousExitReason || b.whyPreviousLeft);
    if (gate.level === 'WARNING' && why.length < 5) {
      return res.status(400).json({ ok: false, code: 'PREVIOUS_EXIT_REASON_REQUIRED_V12147', gate, error: 'Repeat vacancy: please answer “Why did the previous person leave?” (at least 5 characters).' });
    }
    const id = newId('HT');
    const client = await ctx.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`/*q:ticket-insert*/ INSERT INTO hiring_tickets (ticket_id, source, branch_name, role_title, role_family, role_key, status, urgency, hiring_mode, raised_by, raised_by_email, notes,
          retention_gate_level, retention_reason, prior_6m_count, prior_12m_count, exit_reason)
        VALUES ($1,'COPILOT_V12147',$2,$3,$4,$5,'Open',$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [id, branch, roleTitle, roleFamilyV12147(roleTitle), roleKey, cleanStr(b.urgency).slice(0, 60), cleanStr(b.hiringMode).slice(0, 60), cleanStr(b.raisedBy || ctx.viewer.displayName || ctx.roles.email).slice(0, 120), ctx.roles.email,
          cleanStr(b.notes).slice(0, 1000), gate.level, gate.reason, gate.count6m, gate.count12m, gate.level === 'WARNING' ? why.slice(0, 500) : null]);
      await client.query(`/*q:retention-event*/ INSERT INTO hiring_retention_events (ticket_id, branch_name, role_family, event_type, gate_level, actor_email, note) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [id, branch, roleFamilyV12147(roleTitle), gate.level === 'FROZEN_PENDING_CMD' ? 'FROZEN' : (gate.level === 'WARNING' ? 'WARNING_EXPLAINED' : 'GATE_EVALUATED'), gate.level, ctx.roles.email, gate.level === 'WARNING' ? why.slice(0, 500) : gate.reason]);
      if (gate.level !== 'NORMAL') {
        const frozen = gate.level === 'FROZEN_PENDING_CMD';
        const title = `${frozen ? '🔴 FROZEN' : '🟡 Repeat vacancy'}: ${roleTitle} — ${branch}`.slice(0, 200);
        const desc = `${gate.reason}. ${frozen ? 'Sourcing is blocked until CMD / HR Head clicks Unlock & Approve or Reject / Hold.' : `Why the previous person left: ${why}`} (Hiring ticket ${id})`;
        const owners = frozen ? [['CMD', 'URGENT'], ['HR', 'HIGH']] : [['HR', 'HIGH'], ['ADMIN', 'MEDIUM']];
        for (const [role, pr] of owners) {
          await client.query(`/*q:task-insert*/ INSERT INTO portal_tasks (task_id, title, description, priority, assignee_role, branch, created_by, source_type, source_ref, audit_log)
            VALUES ($1,$2,$3,$4,$5,$6,$7,'HIRING_V12147',$8,$9::jsonb) ON CONFLICT DO NOTHING`, [newId('PT'), title, desc.slice(0, 1500), pr, role, branch, ctx.roles.email, `${id}#${role}`, JSON.stringify([{ at: new Date().toISOString(), by: ctx.roles.email, action: 'CREATED_BY_RETENTION_GATE_V12147' }])]);
        }
        // Partner Support (Priyanka / Girish) hear about partner-branch repeat vacancies.
        if (!(await isBrandOwnedV12147(branch))) {
          const ps = namedPeopleV12147(deps); const psEmails = [].concat(ps.PRIYANKA || [], ps.GIRISH || []).slice(0, 3);
          for (const [i, em] of psEmails.entries()) {
            await client.query(`/*q:task-insert-ps*/ INSERT INTO portal_tasks (task_id, title, description, priority, assignee_email, branch, created_by, source_type, source_ref, audit_log)
              VALUES ($1,$2,$3,'MEDIUM',$4,$5,$6,'HIRING_V12147',$7,'[]'::jsonb) ON CONFLICT DO NOTHING`, [newId('PT'), title, desc.slice(0, 1500), em, branch, ctx.roles.email, `${id}#PS${i + 1}`]);
          }
        }
      }
      await client.query('COMMIT');
    } catch (e) { try { await client.query('ROLLBACK'); } catch (_r) { /* ignore */ } throw e; } finally { client.release(); }
    // Mirror into the legacy Hiring Cockpit (v9.70 store) so existing screens keep showing every request.
    try { if (typeof global.__SAMYAK_V873_REGISTER_HIRING_FORM_OPENING === 'function') global.__SAMYAK_V873_REGISTER_HIRING_FORM_OPENING({ reqId: id, branch, courseOrRole: roleTitle, urgency: b.urgency, hiringMode: b.hiringMode, requestedByEmail: ctx.roles.email }, ctx.viewer); } catch (_m) { /* ignore */ }
    res.status(201).json({ ok: true, ticketId: id, gate, frozen: gate.level === 'FROZEN_PENDING_CMD', message: gate.level === 'FROZEN_PENDING_CMD' ? 'Ticket created but FROZEN — CMD / HR Head must approve before sourcing starts.' : 'Ticket created.' });
  }));

  app.get('/api/v12147/hiring/tickets/:id', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const t = await loadTicketV12147(ctx.pool, cleanStr(req.params.id));
    if (!t) return deny(res, 404, 'TICKET_NOT_FOUND_V12147', 'Ticket not found.');
    const acc = await hiringAccess(ctx, res, t.branch_name, false); if (!acc) return;
    const now = Date.now();
    const roleKey = t.role_key || roleKeyV12147(t.role_title);
    const [priors, acts, posts, channels] = await Promise.all([
      loadPriorTicketsV12147(ctx.pool, t.branch_name, roleKey, t.ticket_id, new Date(t.raised_at).toISOString()),
      safeQ(ctx.pool, `/*q:ticket-acts-one*/ SELECT activity_id, activity, candidate_id, note, actor_email, created_at FROM hiring_ticket_activity WHERE ticket_id = $1 ORDER BY created_at DESC LIMIT 200`, [t.ticket_id]),
      safeQ(ctx.pool, `/*q:ticket-posts*/ SELECT channel_id, posted_at, posted_by FROM hiring_ticket_channel_posts WHERE ticket_id = $1`, [t.ticket_id]),
      safeQ(ctx.pool, `/*q:channels*/ SELECT channel_id, region, channel_type, label, url_template, cost_hint, sort_ord FROM hiring_sourcing_channels WHERE is_active ORDER BY sort_ord`, [])
    ]);
    const frozen = t.retention_gate_level === 'FROZEN_PENDING_CMD';
    const tl = trafficLightV12147(t, acts, posts.length, now);
    const p6 = priors.filter(p => now - new Date(p.raised_at).getTime() <= 180 * DAY_MS && !EXCLUDED_STATUS_RE_V12147.test(cleanStr(p.status))).length;
    const p12 = priors.filter(p => now - new Date(p.raised_at).getTime() <= 365 * DAY_MS && !EXCLUDED_STATUS_RE_V12147.test(cleanStr(p.status))).length;
    const city = t.city || branchCityV12147(t.branch_name);
    let poolMatches = [];
    if (!frozen) {
      const cands = await safeQ(ctx.pool, `/*q:pool-candidates*/ SELECT candidate_id, full_name, phone_10, city, role_tags, skills, status, last_contacted_at, last_contacted_by, source
        FROM hiring_candidate_pool WHERE (LOWER(city) LIKE '%' || LOWER($1) || '%' OR LOWER(role_tags || ' ' || skills) LIKE '%' || LOWER($2) || '%') LIMIT 400`, [cleanStr(city).slice(0, 40) || '~', cleanStr(t.role_title).split(/\s+/)[0] || '~']);
      poolMatches = cands.map(c => Object.assign(c, matchScoreV12147(c, Object.assign({}, t, { city })))).filter(c => c.score >= 30).sort((a, b) => b.score - a.score).slice(0, 15)
        .map(c => {
          const ph = c.phone_10 || '';
          const first = cleanStr(c.full_name).split(/\s+/)[0] || 'ji';
          const msg = `Namaste ${first} 🙏 Samyak ${cleanStr(t.branch_name).split(' - ').slice(1).join(', ')} mein ${t.role_title} ki opening hai. Aap interested hain? Interview ke liye time batayein.`;
          const partner = ctx.roles.isPartnerLogin;
          return { candidateId: c.candidate_id, name: c.full_name, city: c.city, roleTags: c.role_tags, status: c.status, source: c.source, matchScore: c.score, matchWhy: c.why,
            phone: partner ? maskPhone(ph) : ph, lastContactedAt: c.last_contacted_at, lastContactedBy: partner ? '' : c.last_contacted_by,
            callUrl: ph ? `tel:+91${ph}` : '', whatsappUrl: ph ? `https://wa.me/91${ph}?text=${encodeURIComponent(msg)}` : '' };
        });
    }
    const regions = regionForStateV12147(t.state_code, city);
    const postedSet = new Map(posts.map(p => [p.channel_id, p]));
    const channelList = channels.filter(c => regions.includes(c.region)).map(c => ({ channelId: c.channel_id, region: c.region, type: c.channel_type, label: c.label.replace(/\{role\}/g, t.role_title).replace(/\{city\}/g, city || ''),
      url: fillChannelUrlV12147(c.url_template, t.role_title, city), costHint: c.cost_hint, postedAt: postedSet.has(c.channel_id) ? postedSet.get(c.channel_id).posted_at : null }));
    const out = {
      ok: true, version: VER_V12147,
      ticket: { ticketId: t.ticket_id, branch: t.branch_name, roleTitle: t.role_title, roleFamily: t.role_family, city, status: t.status, urgency: t.urgency, raisedAt: t.raised_at, notes: t.notes,
        hiredCandidateName: t.hired_candidate_name, joinedAt: t.joined_at, exitedAt: t.exited_at, tenureDays: t.tenure_days, exitReason: t.exit_reason, offerStatus: t.offer_status, joiningDatePlanned: t.joining_date_planned },
      retention: { level: t.retention_gate_level, reason: t.retention_reason, decision: t.retention_decision, unlockedBy: t.retention_unlocked_by, unlockedAt: t.retention_unlocked_at, unlockNote: t.retention_unlock_note, canUnlock: ctx.roles.canUnlockRetention },
      priorHistory: { count6m: p6, count12m: p12, rows: priorHistoryRowsV12147(priors) },
      trafficLight: tl.light, alarms: tl.reasons, whatToDoNow: whatToDoNowV12147(t, tl, posts.length, poolMatches.length),
      sourcingKit: frozen ? { locked: true, reason: 'Retention freeze — sourcing, posting and outreach are blocked until CMD / HR Head approves.' } : {
        locked: false, step1PoolMatches: poolMatches, step2PostingKit: postingKitV12147(Object.assign({}, t, { city })), step2Channels: channelList,
        step3XRay: xrayLinksV12147(t.role_title, city), step3ImportSources: Object.keys(IMPORT_SOURCES_V12147)
      },
      screeningCard: screeningCardV12147(t.role_family || roleFamilyV12147(t.role_title)), whatsappTemplates: waTemplatesV12147(t),
      activity: acts.slice(0, 50).map(a => ({ activity: a.activity, note: a.note, by: ctx.roles.isPartnerLogin ? '' : a.actor_email, at: a.created_at }))
    };
    res.json(ctx.roles.isPartnerLogin ? stripForPartnerV12147(out) : out);
  }));

  app.post('/api/v12147/hiring/tickets/:id/retention-decision', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!ctx.roles.canUnlockRetention) return deny(res, 403, 'RETENTION_UNLOCK_403_V12147', 'Only CMD or an authorised HR Head can unlock, reject or hold a frozen hiring ticket.');
    const b = req.body || {};
    const decision = cleanStr(b.decision).toUpperCase();
    const map = { UNLOCK: 'UNLOCKED', APPROVE: 'UNLOCKED', UNLOCKED: 'UNLOCKED', REJECT: 'REJECTED', REJECTED: 'REJECTED', HOLD: 'HOLD' };
    if (!map[decision]) return deny(res, 400, 'DECISION_INVALID_V12147', 'Decision must be UNLOCK, REJECT or HOLD.');
    const note = cleanStr(b.note);
    if (note.length < 5) return deny(res, 400, 'UNLOCK_NOTE_REQUIRED_V12147', 'A note of at least 5 characters is mandatory.');
    const t = await loadTicketV12147(ctx.pool, cleanStr(req.params.id));
    if (!t) return deny(res, 404, 'TICKET_NOT_FOUND_V12147', 'Ticket not found.');
    if (t.retention_gate_level !== 'FROZEN_PENDING_CMD' && map[decision] === 'UNLOCKED') return deny(res, 409, 'NOT_FROZEN_V12147', 'Ticket is not frozen.');
    const d = map[decision];
    const client = await ctx.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`/*q:retention-decide*/ UPDATE hiring_tickets SET retention_decision = $2, retention_unlocked_by = $3, retention_unlock_note = $4,
          retention_gate_level = CASE WHEN $2 = 'UNLOCKED' THEN 'NORMAL' ELSE retention_gate_level END,
          status = CASE WHEN $2 = 'REJECTED' THEN 'Closed' WHEN $2 = 'HOLD' THEN 'Hold by CMD' ELSE status END,
          closed_at = CASE WHEN $2 = 'REJECTED' THEN NOW() ELSE closed_at END
        WHERE ticket_id = $1`, [t.ticket_id, d, ctx.roles.realEmail, note.slice(0, 1000)]);
      await client.query(`/*q:retention-event*/ INSERT INTO hiring_retention_events (ticket_id, branch_name, role_family, event_type, gate_level, actor_email, note) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [t.ticket_id, t.branch_name, t.role_family, d === 'UNLOCKED' ? 'UNLOCKED' : (d === 'REJECTED' ? 'REJECTED' : 'HOLD'), d === 'UNLOCKED' ? 'NORMAL' : t.retention_gate_level, ctx.roles.realEmail, note.slice(0, 1000)]);
      await client.query(`/*q:tasks-close-frozen*/ UPDATE portal_tasks SET status = 'DONE', completed_at = NOW(), completed_by = $2, updated_at = NOW()
        WHERE source_type = 'HIRING_V12147' AND source_ref IN ($1 || '#CMD', $1 || '#HR') AND status IN ('OPEN','IN_PROGRESS')`, [t.ticket_id, ctx.roles.realEmail]);
      await client.query('COMMIT');
    } catch (e) { try { await client.query('ROLLBACK'); } catch (_r) { /* ignore */ } throw e; } finally { client.release(); }
    res.json({ ok: true, ticketId: t.ticket_id, decision: d });
  }));

  const ticketWriteCtx = async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return null;
    const t = await loadTicketV12147(ctx.pool, cleanStr(req.params.id));
    if (!t) { deny(res, 404, 'TICKET_NOT_FOUND_V12147', 'Ticket not found.'); return null; }
    const acc = await hiringAccess(ctx, res, t.branch_name, true); if (!acc) return null;
    return { ctx, t };
  };
  const freezeError = (res, e) => {
    if (e && (e.code === '42501' || /RETENTION_FREEZE/.test(String(e.message)))) { deny(res, 403, 'RETENTION_FREEZE_V12147', 'Ticket is frozen pending CMD / HR Head — sourcing and outreach are blocked.'); return true; }
    return false;
  };

  app.post('/api/v12147/hiring/tickets/:id/channel-posts', wrap(async (req, res) => {
    const w = await ticketWriteCtx(req, res); if (!w) return;
    if (w.t.retention_gate_level === 'FROZEN_PENDING_CMD') return deny(res, 403, 'RETENTION_FREEZE_V12147', 'Ticket is frozen pending CMD / HR Head — posting is blocked.');
    const b = req.body || {}; const ch = cleanStr(b.channelId);
    if (!ch) return deny(res, 400, 'CHANNEL_REQUIRED_V12147', 'Channel is required.');
    try {
      if (b.posted === false || b.posted === 'false') {
        await w.ctx.pool.query(`/*q:post-delete*/ DELETE FROM hiring_ticket_channel_posts WHERE ticket_id = $1 AND channel_id = $2`, [w.t.ticket_id, ch]);
      } else {
        await w.ctx.pool.query(`/*q:post-insert*/ INSERT INTO hiring_ticket_channel_posts (ticket_id, channel_id, posted_by) VALUES ($1,$2,$3) ON CONFLICT (ticket_id, channel_id) DO NOTHING`, [w.t.ticket_id, ch, w.ctx.roles.email]);
      }
    } catch (e) { if (freezeError(res, e)) return; if (e && e.code === '23503') return deny(res, 400, 'CHANNEL_UNKNOWN_V12147', 'Unknown channel.'); throw e; }
    res.json({ ok: true, ticketId: w.t.ticket_id, channelId: ch, posted: !(b.posted === false || b.posted === 'false') });
  }));

  app.post('/api/v12147/hiring/tickets/:id/activity', wrap(async (req, res) => {
    const w = await ticketWriteCtx(req, res); if (!w) return;
    const b = req.body || {}; const act = cleanStr(b.activity).toUpperCase();
    if (!['CALL', 'WHATSAPP', 'INTERVIEW_SCHEDULED', 'INTERVIEW_DONE', 'NO_SHOW', 'OFFER', 'JOINED', 'NOTE'].includes(act)) return deny(res, 400, 'ACTIVITY_INVALID_V12147', 'Unknown activity.');
    if (w.t.retention_gate_level === 'FROZEN_PENDING_CMD' && ['CALL', 'WHATSAPP', 'INTERVIEW_SCHEDULED', 'OFFER'].includes(act)) return deny(res, 403, 'RETENTION_FREEZE_V12147', 'Ticket is frozen pending CMD / HR Head — outreach is blocked.');
    try {
      await w.ctx.pool.query(`/*q:activity-insert*/ INSERT INTO hiring_ticket_activity (ticket_id, activity, candidate_id, note, actor_email) VALUES ($1,$2,$3,$4,$5)`,
        [w.t.ticket_id, act, cleanStr(b.candidateId).slice(0, 60) || null, cleanStr(b.note).slice(0, 500), w.ctx.roles.email]);
      if (cleanStr(b.candidateId) && ['CALL', 'WHATSAPP'].includes(act)) {
        await w.ctx.pool.query(`/*q:pool-touch*/ UPDATE hiring_candidate_pool SET last_contacted_at = NOW(), last_contacted_by = $2, updated_at = NOW() WHERE candidate_id = $1`, [cleanStr(b.candidateId), w.ctx.roles.email]);
      }
    } catch (e) { if (freezeError(res, e)) return; throw e; }
    res.json({ ok: true, ticketId: w.t.ticket_id, activity: act });
  }));

  app.post('/api/v12147/hiring/tickets/:id/hire-outcome', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!(ctx.roles.isCmd || ctx.roles.isHo || ctx.roles.isHr)) return deny(res, 403, 'HIRE_OUTCOME_403_V12147', 'Only CMD / HO / HR can record joining and exit details.');
    const t = await loadTicketV12147(ctx.pool, cleanStr(req.params.id));
    if (!t) return deny(res, 404, 'TICKET_NOT_FOUND_V12147', 'Ticket not found.');
    const b = req.body || {};
    const d = v => (/^\d{4}-\d{2}-\d{2}$/.test(cleanStr(v)) ? cleanStr(v) : null);
    const joined = d(b.joinedAt) || (t.joined_at ? String(t.joined_at).slice(0, 10) : null);
    const exited = d(b.exitedAt);
    if (exited && !joined) return deny(res, 400, 'JOIN_DATE_REQUIRED_V12147', 'Record the joining date before the exit date.');
    if (exited && joined && exited < joined) return deny(res, 400, 'EXIT_BEFORE_JOIN_V12147', 'Exit date cannot be before the joining date.');
    if (exited && cleanStr(b.exitReason).length < 3) return deny(res, 400, 'EXIT_REASON_REQUIRED_V12147', 'Exit reason is required when recording an exit.');
    const offer = cleanStr(b.offerStatus).toUpperCase();
    if (offer && !['OFFERED', 'ACCEPTED', 'AT_RISK', 'DECLINED', 'JOINED'].includes(offer)) return deny(res, 400, 'OFFER_STATUS_INVALID_V12147', 'Bad offer status.');
    await ctx.pool.query(`/*q:hire-outcome*/ UPDATE hiring_tickets SET hired_candidate_name = COALESCE(NULLIF($2,''), hired_candidate_name), joined_at = COALESCE($3::date, joined_at),
        exited_at = COALESCE($4::date, exited_at), exit_reason = COALESCE(NULLIF($5,''), exit_reason), offer_status = COALESCE(NULLIF($6,''), offer_status),
        joining_date_planned = COALESCE($7::date, joining_date_planned),
        status = CASE WHEN $3::date IS NOT NULL AND status !~* '^hired' THEN 'Hired' ELSE status END,
        closed_at = CASE WHEN $3::date IS NOT NULL THEN COALESCE(closed_at, NOW()) ELSE closed_at END
      WHERE ticket_id = $1`, [t.ticket_id, cleanStr(b.hiredCandidateName).slice(0, 120), d(b.joinedAt), exited, cleanStr(b.exitReason).slice(0, 500), offer, d(b.joiningDatePlanned)]);
    if (d(b.joinedAt) || exited) {
      await safeQ(ctx.pool, `/*q:retention-event*/ INSERT INTO hiring_retention_events (ticket_id, branch_name, role_family, event_type, gate_level, actor_email, note) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [t.ticket_id, t.branch_name, t.role_family, exited ? 'HIRE_EXITED' : 'HIRE_JOINED', t.retention_gate_level, ctx.roles.email, cleanStr(exited ? b.exitReason : b.hiredCandidateName).slice(0, 500)]);
    }
    res.json({ ok: true, ticketId: t.ticket_id });
  }));

  app.post('/api/v12147/hiring/candidates/import', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    if (!(ctx.roles.isCmd || ctx.roles.isHo || ctx.roles.isHr)) return deny(res, 403, 'CANDIDATE_IMPORT_403_V12147', 'Candidate import is for CMD / HO / HR only.');
    const b = req.body || {};
    const src = IMPORT_SOURCES_V12147[cleanStr(b.source).toUpperCase()] || 'IMPORT_OTHER';
    const text = cleanStr(b.csvText);
    if (!text) return deny(res, 400, 'CSV_REQUIRED_V12147', 'Paste or upload the CSV export.');
    if (text.length > 3 * 1024 * 1024) return deny(res, 413, 'CSV_TOO_LARGE_V12147', 'CSV is larger than 3 MB — split it.');
    const parsed = normalizeCandidateRowsV12147(parseCsvV12147(text));
    if (parsed.mapped.full_name == null || (parsed.mapped.phone == null && parsed.mapped.email == null)) return deny(res, 400, 'CSV_HEADERS_UNMAPPED_V12147', 'Could not find Name and Phone / Email columns in the header row.');
    let inserted = 0; let duplicates = 0;
    const dryRun = b.dryRun === true || b.dryRun === 'true';
    for (const it of parsed.items.slice(0, 5000)) {
      const dup = await q(ctx.pool, `/*q:pool-dupe*/ SELECT candidate_id FROM hiring_candidate_pool WHERE ($1::text IS NOT NULL AND phone_10 = $1::text) OR ($2::text IS NOT NULL AND LOWER(email) = $2::text) LIMIT 1`, [it.phone_10, it.email]);
      if (dup.length) { duplicates++; continue; }
      if (!dryRun) {
        await q(ctx.pool, `/*q:pool-insert*/ INSERT INTO hiring_candidate_pool (candidate_id, full_name, phone_10, email, city, role_tags, skills, experience_text, source, imported_by)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT DO NOTHING`, [newId('HCP'), it.full_name, it.phone_10, it.email, it.city, it.role_tags, it.skills, it.experience_text, src, ctx.roles.email]);
      }
      inserted++;
    }
    res.json({ ok: true, source: src, dryRun, mappedColumns: Object.keys(parsed.mapped), parsed: parsed.items.length, inserted, duplicates, invalid: parsed.invalid, salaryColumnsIgnored: true });
  }));

  app.get('/api/v12147/hiring/retention-risk', wrap(async (req, res) => {
    const ctx = ctxOf(req, res); if (!ctx) return;
    const r = ctx.roles;
    if (!(r.isCmd || r.isHr || r.isSupport || r.isHo) || r.isPartnerLogin) return deny(res, 403, 'RETENTION_RISK_403_V12147', 'Retention risk badges are for CMD, HR and Partner Support only.');
    const rows = await safeQ(ctx.pool, `/*q:risk-tickets*/ SELECT branch_name, role_title, role_key, status, raised_at, retention_gate_level FROM hiring_tickets WHERE raised_at > NOW() - INTERVAL '365 days'`, []);
    const byBranch = new Map();
    for (const t of rows) { const k = t.branch_name; if (!byBranch.has(k)) byBranch.set(k, []); byBranch.get(k).push(t); }
    const now = Date.now();
    const list = Array.from(byBranch.entries()).map(([branch, ts]) => Object.assign({ branch, tickets12m: ts.length }, branchRetentionRiskV12147(ts, now)));
    const rank = { RED: 0, AMBER: 1, GREEN: 2 };
    list.sort((a, b) => rank[a.band] - rank[b.band] || b.tickets12m - a.tickets12m);
    res.json({ ok: true, version: VER_V12147, branches: list });
  }));
}

// ============================================================================
// Legacy REQUEST_TRAINER form guard (v7.35 forms) — eligibility 403 + retention gate
// ============================================================================
function createLegacyHiringFormGuardV12147(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  return async function legacyHiringFormGuardV12147(req, res, next) {
    try {
      if (req.method !== 'POST') return next();
      const p = (req.path || '').split('?')[0];
      if (p !== '/api/v735/forms/submit') return next();
      const b = req.body || {};
      const ft = cleanStr(b.formType || (b.payload && b.payload.formType)).toUpperCase();
      if (ft !== 'REQUEST_TRAINER') return next();
      const viewer = classifyViewerV12147(req, deps); if (!viewer) return next();
      const roles = rolesV12147(viewer, namedPeopleV12147(deps));
      const pay = (b.payload && typeof b.payload === 'object') ? b.payload : b;
      const branch = cleanStr(pay.branch || b.branch || roles.allowed[0]);
      const pool = getPool();
      if (roles.isPartnerLogin && pool) {
        const pm = await partnerMasterRowV12147(pool, branch);
        const el = hiringEligibilityFromStatusV12147(pm && pm.current_status);
        if (!el.eligible) return res.status(403).json({ ok: false, code: el.code, error: `${el.error} Hiring support is for Brand-Owned / HO / HR / CMD and Active 15% partners only.` });
      }
      if (!pool || !branch) return next();
      const role = cleanStr(pay.course || pay.roleTitle || pay.courseOrRole);
      if (!role) return next();
      const priors = await loadPriorTicketsV12147(pool, branch, roleKeyV12147(role), '', new Date().toISOString());
      const gate = evaluateRetentionGateV12147(priors, Date.now());
      if (gate.level === 'FROZEN_PENDING_CMD') {
        return res.status(403).json({ ok: false, code: 'RETENTION_FREEZE_V12147', gate, error: `Repeat vacancy freeze: ${gate.reason}. Raise it from Hiring Copilot so CMD / HR Head can Unlock & Approve.` });
      }
      if (gate.level === 'WARNING' && cleanStr(pay.previousExitReason || b.previousExitReason).length < 5) {
        return res.status(400).json({ ok: false, code: 'PREVIOUS_EXIT_REASON_REQUIRED_V12147', gate, error: 'Repeat vacancy: please answer “Why did the previous person leave?”.' });
      }
      return next();
    } catch (_e) { return next(); }
  };
}

// ============================================================================
// Worker — sync legacy requests, status overlay, Tasks for RED / FROZEN (leader only)
// ============================================================================
async function runHiringSyncOnceV12147(pool) {
  const out = { synced: 0, overlaid: 0, tasks: 0 };
  if (!pool) return out;
  const a = await pool.query(`/*q:sync-v970*/ INSERT INTO hiring_tickets (ticket_id, source, branch_name, role_title, role_family, status, urgency, hiring_mode, raised_by, raised_by_email, raised_at, notes)
    SELECT c.req_id, 'PORTAL_V970', c.req_json->>'branch', COALESCE(NULLIF(c.req_json->>'courseOrRole',''),'Unspecified role'), samyak_v12147_role_family(c.req_json->>'courseOrRole'),
      COALESCE(NULLIF(c.req_json->>'status',''),'Open'), COALESCE(c.req_json->>'urgency',''), COALESCE(c.req_json->>'hiringMode',''), COALESCE(c.req_json->>'autoOwner',''),
      LOWER(COALESCE(c.req_json->>'requestedByEmail','')), c.created_at, 'Portal Request Trainer Form (v9.70)'
    FROM portal_custom_hiring_reqs_v970 c WHERE COALESCE(c.req_json->>'branch','') <> '' AND c.created_at > NOW() - INTERVAL '30 days'
    ON CONFLICT (ticket_id) DO NOTHING`);
  out.synced = a.rowCount || 0;
  const b = await pool.query(`/*q:sync-overlay*/ UPDATE hiring_tickets t SET status = u.status,
      closed_at = CASE WHEN u.status ~* '^(closed|hired|wrong form|duplicate)' THEN COALESCE(t.closed_at, u.updated_at) ELSE t.closed_at END
    FROM (SELECT DISTINCT ON (req_id) req_id, status, updated_at FROM portal_hiring_updates_v970 WHERE COALESCE(status,'') <> '' AND updated_at > NOW() - INTERVAL '30 days' ORDER BY req_id, updated_at DESC) u
    WHERE u.req_id = t.ticket_id AND t.status IS DISTINCT FROM u.status AND t.retention_gate_level <> 'FROZEN_PENDING_CMD'`);
  out.overlaid = b.rowCount || 0;
  // RED alarms (open > 7 days) → one HR task per ticket (idempotent by source_ref + title prefix)
  const red = await pool.query(`/*q:red-tickets*/ SELECT t.ticket_id, t.branch_name, t.role_title, t.raised_at FROM hiring_tickets t
    WHERE t.closed_at IS NULL AND t.source <> 'SEED_V690' AND t.raised_at < NOW() - INTERVAL '7 days' AND t.raised_at > NOW() - INTERVAL '60 days'
      AND NOT EXISTS (SELECT 1 FROM portal_tasks p WHERE p.source_type = 'HIRING_V12147' AND p.source_ref = t.ticket_id || '#OVERDUE')
    LIMIT 10`);
  for (const t of red.rows || []) {
    await pool.query(`/*q:task-insert-red*/ INSERT INTO portal_tasks (task_id, title, description, priority, assignee_role, branch, created_by, source_type, source_ref, audit_log)
      VALUES ($1,$2,$3,'HIGH','HR',$4,'system:v12147','HIRING_V12147',$5,'[]'::jsonb) ON CONFLICT DO NOTHING`,
      [newId('PT'), `🔴 Overdue hiring: ${t.role_title} — ${t.branch_name}`.slice(0, 200), `Hiring ticket ${t.ticket_id} has been open more than 7 days. Open Hiring Copilot → What to Do Right Now.`, t.branch_name, `${t.ticket_id}#OVERDUE`]);
    out.tasks++;
  }
  return out;
}
function startV12147BackgroundWorkers(deps = {}) {
  if (cleanStr(process.env.SAMYAK_V12147_WORKER) === '0') return null;
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const isLeader = typeof deps.isLeader === 'function' ? deps.isLeader : async () => false;
  let busy = false;
  const tick = async () => {
    if (busy) return; busy = true;
    try {
      const pool = getPool();
      if (pool && await isLeader()) {
        const ok = await pool.query(`/*q:worker-ready*/ SELECT to_regclass('public.hiring_tickets') IS NOT NULL AS ok`).then(r => r.rows[0] && r.rows[0].ok).catch(() => false);
        if (ok) await runHiringSyncOnceV12147(pool);
      }
    } catch (e) { console.warn('[v12147] hiring worker:', e && e.code ? e.code : 'error'); } finally { busy = false; }
  };
  const t1 = setTimeout(tick, 90 * 1000); const t2 = setInterval(tick, 10 * 60 * 1000);
  if (t1.unref) t1.unref(); if (t2.unref) t2.unref();
  return { tick };
}

module.exports = {
  VER_V12147,
  namedPeopleV12147,
  rolesV12147,
  slabFromStatusV12147,
  hiringEligibilityFromStatusV12147,
  computeNetRoyaltyV12147,
  day3BannerV12147,
  classifyLeadChannelV12147,
  periodWindowV12147,
  buildDmPanelV12147,
  funnelRatesV12147,
  networkBenchmarkV12147,
  healthScoreV12147,
  healthBandV12150,
  HEALTH_BANDS_V12150,
  claimedVsActualsV12147,
  fraudRadarBandV12147,
  coachCardV12147,
  roleFamilyV12147,
  roleKeyV12147,
  evaluateRetentionGateV12147,
  priorHistoryRowsV12147,
  branchRetentionRiskV12147,
  trafficLightV12147,
  whatToDoNowV12147,
  screeningCardV12147,
  waTemplatesV12147,
  postingKitV12147,
  xrayLinksV12147,
  regionForStateV12147,
  matchScoreV12147,
  parseCsvV12147,
  mapCandidateHeadersV12147,
  normalizeCandidateRowsV12147,
  stripForPartnerV12147,
  PARTNER_FORBIDDEN_KEYS_V12147,
  mountV12147PartnerHiringRoutes,
  createLegacyHiringFormGuardV12147,
  runHiringSyncOnceV12147,
  startV12147BackgroundWorkers
};
