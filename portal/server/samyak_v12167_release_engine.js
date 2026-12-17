'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.67 (Gate 186) — One number everywhere, plain words, full-page Performance, deferred finish
 * ============================================================================
 *  Track 2  Same-instant parity. ONE snapshot (computeSnapshotV12167) feeds Executive Pulse, Ask Kanha, Benchmarks,
 *           Tasks, the bell and the HR cockpits:
 *             • Pending approvals = Unified Approvals Hub "Dependent on Me" (/api/v12163/approvals/unified).
 *             • Brand-Owned MTD revenue = canonical metrics (computeCanonicalMetricsV12163, same SQL as Benchmarks / P&L).
 *             • Dec-26 target = ONE primary target (Capped, from BENCHMARK_TARGETS_V12157); Full shown only as "Stretch".
 *             • Custodians = live custodian ledger, people holding cash (balance ≠ ₹0), exact rupee total.
 *             • HR = Active Roster (Samyak Pulse employees, ACTIVE, Brand-Owned / Head Office) vs Punched In Today.
 *           A response overlay (mounted first, so it runs last) rewrites the legacy fields of /api/v70/bootstrap,
 *           /api/v12144b/tasks-hub/summary, /api/v12128/partners/hub, /api/v12130/partners/:key/360,
 *           /api/v70/accounts-audit, /api/v12137/progress/me and /api/v12163/approvals/unified onto these numbers.
 *  Track 3  Performance Command Center data (YoY / MoM, 5 horizons, funnel, lead SLA, leaderboards, staff ROI),
 *           Student Pulse 0–100 (35 + 30 + 20 + 15) with Star / Healthy / Watchlist / At-Risk, Feedback (< 3/5) and
 *           GMB (< 4★) desks with Afroz → CMD 48 h escalation.
 *  Track 4  REV-P08 locked Brand-Owned, junk Partner Support row "15" soft-archived, helpdesk ticket tasks get a named
 *           owner (Accounts → Shankar, Portal / Certificates → Monika + Meghna) so CMD's bar holds only CMD's work.
 *  Every /api/v12167/* route is 401 signed out; Partner / JV accounts get 403 on money and team data.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

const VER_V12167 = 'v12.1.67';
const MIG_DIR_V12167 = path.join(__dirname, '..', 'migrations', 'v12167');
const MIG_FILE_V12167 = '001_parity_desks_archive.sql';
const RELEASE_LOCK_KEY_V12167 = 912167001;
const SNAPSHOT_TTL_MS_V12167 = 30000;
const OWNER_SYNC_MS_V12167 = 15 * 60 * 1000;

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function normKey(v) { return cleanLow(v).replace(/[^a-z0-9]+/g, ''); }
function istYmd(ms) { return new Date(Number(ms == null ? Date.now() : ms) + 19800000).toISOString().slice(0, 10); }
function istNow() { return `${new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19)} IST`; }
function rs(n) { return `₹${Math.round(num(n)).toLocaleString('en-IN')}`; }
function lakh(n) { return `₹${(num(n) / 100000).toFixed(2)}L`; }
function readSqlV12167() { return fs.readFileSync(path.join(MIG_DIR_V12167, MIG_FILE_V12167), 'utf8'); }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
async function safeRows(pool, sql, params) { try { return (await pool.query(sql, params || [])).rows || []; } catch (_e) { return []; } }

// ---------------------------------------------------------------------------
// Pure helpers (Gate 186 tests these)
// ---------------------------------------------------------------------------
/** "PENDING_REVIEW" → "Pending Review", "ON_TRACK" → "On Track". Non-enum text is returned unchanged. */
function prettyEnumV12167(v) {
  const s = cleanStr(v);
  if (!/^[A-Z0-9]+(?:[_-][A-Z0-9]+)+$/.test(s) && !/^[A-Z]{4,}$/.test(s)) return s;
  const keepUpper = new Set(['CMD', 'HO', 'PG', 'UTR', 'GST', 'SAP', 'NBFC', 'ID', 'KYC', 'PAN', 'OTP', 'SLA', 'MTD', 'YOY', 'MOM', 'HR', 'IT', 'CCTV', 'QR', 'UPI', 'NEW', 'DUE', 'EXP', 'JV', 'FOCO', 'COCO', 'BDM', 'GMB']);
  return s.split(/[_-]+/).map((w) => (keepUpper.has(w) ? w : w.charAt(0) + w.slice(1).toLowerCase())).join(' ');
}

/** Visible-text replacements (exact phrases first, longest first). Client applies the same list. */
const JARGON_V12167 = Object.freeze([
  ['Filters run in PostgreSQL across every row you may see', 'Filters cover every row you can see'],
  ['Atomic PostgreSQL + Portal_Access Sheet Sync', 'Saved to the portal and the access sheet together'],
  ['Save User Atomically (PG + Sheet)', 'Save User'],
  ['LIVE POSTGRESQL ACADEMIC QUALITY STUDIO', 'ACADEMIC QUALITY STUDIO'],
  ['v8.9.0 Governance & Continuity', 'Governance & Continuity'],
  ['Courses & Fees v23.0', 'Courses & Fees'],
  ['PG Master Ledger: LIVE', 'Live Ledger'],
  ['Sync Sheets ↔ SQL', 'Sync Sheet'],
  ['LIVE PG LEDGER', 'LIVE LEDGER'],
  ['50-row DOM cap', 'first 50 rows'],
  ['Sync PG', 'Refresh']
]);
function dejargonV12167(text) {
  let out = String(text == null ? '' : text);
  for (const [a, b] of JARGON_V12167) out = out.split(a).join(b);
  return out;
}

/**
 * Branch codes / slugs → Branch Master display names. `rows` = [{ branch_code, branch_name }].
 * "AS_GUWAHATI_PALTAN_BAZAAR" / "jksrinagarchinarbagh" / "hrgurugramsector31" → "AS - Guwahati - Paltan Bazaar" …
 */
function buildBranchNameIndexV12167(rows) {
  const idx = new Map();
  for (const r of rows || []) {
    const name = cleanStr(r.branch_name || r.name);
    if (!name || name.includes('@')) continue;
    for (const k of [r.branch_code, r.code, name]) { const nk = normKey(k); if (nk && !idx.has(nk)) idx.set(nk, name); }
  }
  return idx;
}
function branchDisplayNameV12167(raw, idx) {
  const s = cleanStr(raw);
  if (!s || !idx) return s;
  if (/ - /.test(s) && !/^[A-Z0-9_]+$/.test(s)) return s; // already a display name
  return idx.get(normKey(s)) || s;
}
function looksLikeBranchSlugV12167(s) {
  const t = cleanStr(s);
  return /^[A-Z]{2,3}_[A-Z0-9_]{3,}$/.test(t) || /^[a-z]{2}[a-z0-9]{6,}$/.test(t);
}

/** Student Pulse: Feedback 35 + Fee Regularity 30 + Attendance / Batch 20 + Support / Friction 15 = 0–100. */
const PULSE_WEIGHTS_V12167 = Object.freeze({ feedback: 35, fee: 30, attendance: 20, support: 15 });
const PERSONA_LABELS_V12167 = Object.freeze({ STAR: 'Star', HEALTHY: 'Healthy', WATCH: 'Watchlist', WATCHLIST: 'Watchlist', RISK: 'At-Risk', AT_RISK: 'At-Risk' });
function clamp01(x) { return Math.max(0, Math.min(1, num(x))); }
function studentPulseScoreV12167(input = {}) {
  const fb = input.feedbackRating == null ? 0.8 : clamp01((num(input.feedbackRating) - 1) / 4); // 1–5 stars; unrated = neutral 80 %
  const fee = input.paidPct == null ? 1 : clamp01(num(input.paidPct) / 100) * (num(input.overdueDays) > 30 ? 0.5 : (num(input.overdueDays) > 7 ? 0.8 : 1));
  const att = input.attendancePct == null ? 0.8 : clamp01(num(input.attendancePct) / 100) * (input.trainerAssigned === false ? 0.7 : 1);
  const sup = clamp01(1 - 0.34 * num(input.openIssues) - (input.negativeFlag ? 0.5 : 0));
  const parts = {
    feedback: Math.round(fb * PULSE_WEIGHTS_V12167.feedback),
    fee: Math.round(fee * PULSE_WEIGHTS_V12167.fee),
    attendance: Math.round(att * PULSE_WEIGHTS_V12167.attendance),
    support: Math.round(sup * PULSE_WEIGHTS_V12167.support)
  };
  const score = Math.max(0, Math.min(100, parts.feedback + parts.fee + parts.attendance + parts.support));
  return { score, parts, persona: personaForScoreV12167(score, input) };
}
function personaForScoreV12167(score, flags = {}) {
  if (flags.negativeFlag || num(flags.overdueDays) > 45) return 'At-Risk';
  if (score >= 90) return 'Star';
  if (score >= 70) return 'Healthy';
  if (score >= 50) return 'Watchlist';
  return 'At-Risk';
}
function personaLabelV12167(raw) { return PERSONA_LABELS_V12167[cleanStr(raw).toUpperCase()] || cleanStr(raw) || 'Healthy'; }

/** ONE primary Dec-26 target. key = CAPPED (default) | FULL | SHEET (sum of hub benchmarks). */
function primaryTargetV12167(targets, monthPrefix, opts = {}) {
  const t = targets && targets[monthPrefix];
  const key = ['CAPPED', 'FULL', 'SHEET'].includes(cleanStr(opts.key).toUpperCase()) ? cleanStr(opts.key).toUpperCase() : 'CAPPED';
  const mon = monthLabelV12167(monthPrefix);
  if (key === 'SHEET' || !t) {
    const v = num(opts.sheetRs);
    return { key: 'SHEET', label: `${mon} Target`, rs: v, short: lakh(v), stretchRs: t ? num(t.fullRs) : null, stretchLabel: t ? `${mon} Stretch` : null };
  }
  const rsV = key === 'FULL' ? num(t.fullRs) : num(t.cappedRs);
  return { key, label: `${mon} Target`, rs: rsV, short: lakh(rsV), stretchRs: key === 'CAPPED' ? num(t.fullRs) : null, stretchLabel: key === 'CAPPED' ? `${mon} Stretch` : null };
}
function monthLabelV12167(monthPrefix) {
  const m = /^(\d{4})-(\d{2})$/.exec(cleanStr(monthPrefix));
  if (!m) return 'Month';
  return `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(m[2]) - 1]}-${m[1].slice(2)}`;
}

/** Custodians = ledger people holding cash (balance ≠ ₹0). Same list, count and total on every screen. */
function canonicalCustodiansV12167(balances) {
  const list = (balances || []).map((b) => ({ key: cleanStr(b.key), name: cleanStr(b.name || b.key), balanceRs: Math.round(num(b.balanceRs != null ? b.balanceRs : b.bal) * 100) / 100 }))
    .filter((b) => Math.abs(b.balanceRs) >= 0.5)
    .sort((a, b) => b.balanceRs - a.balanceRs);
  const totalRs = Math.round(list.reduce((s, b) => s + b.balanceRs, 0) * 100) / 100;
  return { count: list.length, totalRs, ofTotal: (balances || []).length, list, definition: 'Custodian ledger: people holding cash (balance not ₹0)' };
}

/** Ticket owner by the ticket's current roles. ACCOUNTS → Shankar; portal / certificates / audit / tech → Monika (+ Meghna). */
function ticketOwnerKeyV12167(roles, category) {
  const r = (Array.isArray(roles) ? roles : [roles]).map((x) => cleanStr(x).toUpperCase());
  if (r.includes('ACCOUNTS')) return 'SHANKAR';
  if (r.some((x) => ['AUDIT', 'TECH', 'CERT', 'CERTIFICATES', 'PORTAL'].includes(x))) return 'MONIKA';
  if (cleanLow(category) === 'portal' && !r.includes('CMD')) return 'MONIKA';
  return '';
}

/** Partner 360 money: All-Time Gross (fees booked), All-Time Collected, Dues, % = Collected / Gross; month shown apart. */
function partnerFeeMathV12167({ allTimeGrossRs, allTimeCollectedRs, thisMonthCollectedRs }) {
  const g = Math.max(0, Math.round(num(allTimeGrossRs)));
  const c = Math.max(0, Math.round(num(allTimeCollectedRs)));
  return {
    allTimeGrossRs: g, allTimeCollectedRs: c, allTimeDuesRs: Math.max(0, g - c),
    pctCollected: g > 0 ? Math.round((c / g) * 1000) / 10 : 0,
    thisMonthCollectedRs: Math.max(0, Math.round(num(thisMonthCollectedRs)))
  };
}

/** My Progress for CMD: only CMD-owned tasks; branch / accounts / sub-admin ticket tasks never count. */
function isCmdOwnTaskV12167(task, ticketRolesById) {
  const tid = cleanStr(task && (task.linked_ticket_id || task.linkedTicketId));
  if (!tid) return true;
  const roles = (ticketRolesById && ticketRolesById.get(tid)) || [];
  return roles.map((x) => cleanStr(x).toUpperCase()).includes('CMD') && !ticketOwnerKeyV12167(roles, '');
}
function pluralV12167(n, one, many) { return `${num(n).toLocaleString('en-IN')} ${num(n) === 1 ? one : (many || `${one}s`)}`; }

function paginateV12167(list, page, size) {
  const sz = [25, 50, 100].includes(Number(size)) ? Number(size) : 25;
  const total = (list || []).length;
  const pages = Math.max(1, Math.ceil(total / sz));
  const p = Math.min(pages, Math.max(1, Number(page) || 1));
  return { page: p, pages, size: sz, total, items: (list || []).slice((p - 1) * sz, p * sz) };
}

// ---------------------------------------------------------------------------
// Identity
// ---------------------------------------------------------------------------
function viewerV12167(req, deps) {
  try { return require('./samyak_v12144_mega_release_engine').resolveViewerV12144(req, deps); } catch (_e) { return null; }
}
function namedEmailsV12167(deps) {
  try { return require('./samyak_v12144_mega_release_engine').loadNamedEmailsV12144(deps || {}); } catch (_e) { return {}; }
}
function cmdEmailV12167() {
  const env = cleanLow(process.env.CMD_EMAIL);
  if (env.includes('@')) return env;
  try { const bm = require('./samyak_v12163_branch_master'); return cleanLow(typeof bm.cmdEmailV12163 === 'function' ? bm.cmdEmailV12163() : bm.cmdEmailV12163); } catch (_e) { return ''; }
}
function canSeeMoneyV12167(v) { return Boolean(v && (v.isCmd || v.isSubAdmin || v.isAccounts)); }
function isPartnerViewerV12167(v) { return Boolean(v && (v.isPartner || v.isArpita || v.isMamta)); }

// ---------------------------------------------------------------------------
// Snapshot (cached 30 s, refreshed in the background so overlays never wait)
// ---------------------------------------------------------------------------
const SNAP_V12167 = { at: 0, data: null, inflight: null, appr: { at: 0, data: null, inflight: null } };
const BRANCH_IDX_V12167 = { at: 0, idx: null, emailToBranch: new Map() };

async function settingV12167(pool, key, fallback) {
  const r = await safeRows(pool, `SELECT value_json FROM samyak_v12167_settings WHERE setting_key = $1`, [key]);
  return r[0] ? r[0].value_json : fallback;
}

async function branchIndexV12167(pool) {
  if (BRANCH_IDX_V12167.idx && Date.now() - BRANCH_IDX_V12167.at < 10 * 60000) return BRANCH_IDX_V12167.idx;
  const rows = await safeRows(pool, `SELECT branch_code, branch_name FROM branches
      UNION ALL SELECT branch_code, branch_name FROM samyak_partner_master_ssot_v12135`);
  BRANCH_IDX_V12167.idx = buildBranchNameIndexV12167(rows);
  const staff = await safeRows(pool, `SELECT LOWER(s.email) AS email, COALESCE(NULLIF(b.branch_name, ''), s.branch_code) AS branch
      FROM staff_users s LEFT JOIN branches b ON b.branch_code = s.branch_code WHERE s.email ~ '@'`);
  BRANCH_IDX_V12167.emailToBranch = new Map(staff.map((r) => [r.email, r.branch === 'ALL' ? 'Head Office' : cleanStr(r.branch)]));
  BRANCH_IDX_V12167.at = Date.now();
  return BRANCH_IDX_V12167.idx;
}

async function approvalsPendingV12167(pool, deps) {
  const A = SNAP_V12167.appr;
  if (A.data && Date.now() - A.at < 15000) return A.data;
  if (A.inflight) return A.inflight;
  A.inflight = (async () => {
    const hub = require('./samyak_v12163_approvals_hub');
    const d = await hub.loadPendingV12163(pool, deps);
    A.data = d; A.at = Date.now();
    return d;
  })().finally(() => { A.inflight = null; });
  return A.inflight;
}

/** Unified counts for one viewer — the ONE approvals number (badge = Dependent on Me). */
async function unifiedApprovalCountsV12167(pool, deps, v) {
  if (!v || isPartnerViewerV12167(v)) return { mine: 0, team: 0, red: 0 };
  const hub = require('./samyak_v12163_approvals_hub');
  const d = await approvalsPendingV12167(pool, deps);
  const all = (d && d.items) || [];
  const mine = hub.filterForViewerV12163(all, v, 'mine');
  const team = hub.filterForViewerV12163(all, v, 'team');
  return { mine: mine.length, team: team.length, red: mine.filter((i) => i.risk === 'RED').length, source: '/api/v12163/approvals/unified' };
}

async function hrRosterV12167(pool) {
  const bm = require('./samyak_v12163_branch_master');
  const rows = await safeRows(pool, `SELECT employee_code, branch FROM pulse_employees WHERE UPPER(COALESCE(status, '')) = 'ACTIVE'`);
  const today = istYmd();
  const punched = await safeRows(pool, `SELECT DISTINCT employee_code FROM pulse_attendance_punches
      WHERE work_date = $1::date AND UPPER(COALESCE(punch_type, '')) IN ('IN', 'PUNCH_IN', 'CHECK_IN') AND COALESCE(void_reason, '') = ''`, [today]);
  const punchedSet = new Set(punched.map((r) => cleanStr(r.employee_code)));
  const bo = rows.filter((r) => bm.isBrandOwnedOrHoV12163(r.branch) || /corporate office|head office/i.test(cleanStr(r.branch)));
  return {
    activeRoster: bo.length, punchedInToday: bo.filter((r) => punchedSet.has(cleanStr(r.employee_code))).length,
    excludedNonBrandOwned: rows.length - bo.length, date: today,
    definition: 'Samyak Pulse employees, status Active, Brand-Owned centres + Head Office (Partners excluded)'
  };
}

async function computeSnapshotCoreV12167(pool, deps) {
  const cm = require('./samyak_v12163_canonical_metrics');
  const v57 = require('./samyak_v12157_approvals_parity_engine');
  const cl = require('./samyak_v12163_custodian_ledger');
  const [canon, balances, hr, targetKey] = await Promise.all([
    cm.computeCanonicalMetricsV12163(pool, {}),
    cl.balancesV12163(pool).catch(() => []),
    hrRosterV12167(pool).catch(() => null),
    settingV12167(pool, 'primary_target', { key: 'CAPPED' })
  ]);
  if (!canon || !canon.ok) return { ok: false, error: (canon && canon.error) || 'Revenue unavailable' };
  const sheetRs = (canon.brandOwned.hubs || []).reduce((s, h) => s + num(h.benchmarkRs), 0);
  const target = primaryTargetV12167(v57.BENCHMARK_TARGETS_V12157, canon.monthPrefix, { key: targetKey && targetKey.key, sheetRs });
  const d = new Date(Date.now() + 19800000);
  const day = d.getUTCDate();
  const daysInMonth = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  const actual = num(canon.brandOwned.grossRs);
  return {
    ok: true, version: VER_V12167, computedAt: new Date().toISOString(), asOfIst: istNow(), monthPrefix: canon.monthPrefix,
    revenue: { brandOwnedMtdRs: actual, netRs: num(canon.brandOwned.netRs), refundsRs: num(canon.brandOwned.refundsRs), admissions: num(canon.brandOwned.admissions), centres: num(canon.brandOwned.centres), source: 'canonical metrics (same as Benchmarks and P&L)' },
    target: Object.assign(target, {
      pctAchieved: target.rs > 0 ? Math.round((actual / target.rs) * 1000) / 10 : 0,
      proRataRs: Math.round(target.rs * (day / daysInMonth)), day, daysInMonth, gapRs: Math.max(0, target.rs - actual)
    }),
    custodians: canonicalCustodiansV12167(balances),
    hr,
    students: { activeUnique: num(canon.network.activeStudentsUnique), duesRs: num(canon.network.duesRs) - num(canon.network.cancelledDuesRs) }
  };
}

async function snapshotCoreCachedV12167(pool, deps, opts = {}) {
  if (!opts.fresh && SNAP_V12167.data && Date.now() - SNAP_V12167.at < SNAPSHOT_TTL_MS_V12167) return SNAP_V12167.data;
  if (SNAP_V12167.inflight) return opts.peek && SNAP_V12167.data ? SNAP_V12167.data : SNAP_V12167.inflight;
  SNAP_V12167.inflight = computeSnapshotCoreV12167(pool, deps)
    .then((d) => { if (d && d.ok) { SNAP_V12167.data = d; SNAP_V12167.at = Date.now(); } return d && d.ok ? d : (SNAP_V12167.data || d); })
    .catch(() => SNAP_V12167.data)
    .finally(() => { SNAP_V12167.inflight = null; });
  if (opts.peek && SNAP_V12167.data) return SNAP_V12167.data; // stale-while-revalidate
  return SNAP_V12167.inflight;
}

/** Full snapshot for one viewer (money parts only for CMD / Admins / Accounts). */
async function computeSnapshotV12167(pool, deps, v, opts = {}) {
  const [core, appr] = await Promise.all([snapshotCoreCachedV12167(pool, deps, opts), unifiedApprovalCountsV12167(pool, deps, v).catch(() => ({ mine: 0, team: 0, red: 0 }))]);
  const out = { ok: true, version: VER_V12167, approvals: appr };
  if (!core || !core.ok) return Object.assign(out, { partial: true, error: core && core.error });
  if (canSeeMoneyV12167(v)) Object.assign(out, { revenue: core.revenue, target: core.target, custodians: core.custodians, students: core.students });
  if (v && (v.isCmd || v.isSubAdmin || v.isHr)) out.hr = core.hr;
  out.asOfIst = core.asOfIst; out.monthPrefix = core.monthPrefix;
  return out;
}

// ---------------------------------------------------------------------------
// Response overlay (mounted FIRST in index.js → wraps res.json outermost → runs LAST)
// ---------------------------------------------------------------------------
const OVERLAY_ROUTES_V12167 = [
  { id: 'bootstrap', re: /^\/api\/v70\/bootstrap$/ },
  { id: 'tasksSummary', re: /^\/api\/v12144b\/tasks-hub\/summary$/ },
  { id: 'partnersHub', re: /^\/api\/v12128\/partners\/hub$/ },
  { id: 'partner360', re: /^\/api\/v12130\/partners\/[^/]+\/360$/ },
  { id: 'accountsAudit', re: /^\/api\/v7[01]\/accounts-audit(-rich)?$/ },
  { id: 'progress', re: /^\/api\/v12137\/progress\/me$/ },
  { id: 'approvals', re: /^\/api\/v12163\/approvals\/unified$/ },
  { id: 'hrMaster', re: /^\/api\/v820\/hr\/(master|centralized|payroll|dashboard)/ }
];
const OVERLAY_STATS_V12167 = { applied: 0, timeouts: 0, errors: 0 };

function createParityOverlayV12167(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  return function parityOverlayV12167(req, res, next) {
    if (req.method !== 'GET' || process.env.SAMYAK_V12167_OVERLAY === '0') return next();
    const p = cleanStr(req.path);
    const route = OVERLAY_ROUTES_V12167.find((r) => r.re.test(p));
    if (!route) return next();
    const origJson = res.json.bind(res);
    let sent = false;
    res.json = function (payload) {
      if (sent) return res;
      sent = true;
      const pool = getPool();
      if (!hasPool(pool) || res.statusCode >= 400 || !payload || typeof payload !== 'object' || payload.ok === false) return origJson(payload);
      const v = viewerV12167(req, deps);
      if (!v) return origJson(payload);
      const budget = route.id === 'bootstrap' ? 1800 : 2500;
      const timeout = new Promise((resolve) => { const t = setTimeout(() => resolve('__TIMEOUT__'), budget); if (t.unref) t.unref(); });
      Promise.race([overlayV12167(pool, deps, route.id, payload, v, req), timeout])
        .then((out) => {
          if (out === '__TIMEOUT__') { OVERLAY_STATS_V12167.timeouts += 1; return origJson(payload); }
          OVERLAY_STATS_V12167.applied += 1;
          return origJson(out || payload);
        })
        .catch(() => { OVERLAY_STATS_V12167.errors += 1; origJson(payload); });
      return res;
    };
    return next();
  };
}

async function overlayV12167(pool, deps, id, body, v, req) {
  if (id === 'bootstrap') return overlayBootstrapV12167(pool, deps, body, v);
  if (id === 'tasksSummary') return overlayTasksSummaryV12167(pool, deps, body, v, req);
  if (id === 'partnersHub') return overlayPartnersHubV12167(pool, body, v);
  if (id === 'partner360') return overlayPartner360V12167(pool, body);
  if (id === 'accountsAudit') return overlayAccountsAuditV12167(pool, body);
  if (id === 'progress') return overlayProgressV12167(pool, deps, body, v);
  if (id === 'approvals') return overlayApprovalsV12167(pool, body);
  if (id === 'hrMaster') return overlayHrMasterV12167(body);
  return body;
}

async function overlayBootstrapV12167(pool, deps, body, v) {
  const snap = await computeSnapshotV12167(pool, deps, v, { peek: true });
  const hb = body.homeBento;
  const appr = snap.approvals || {};
  if (hb && typeof hb === 'object') {
    hb.pendingCmdApprovals = appr.mine;
    hb.approvalsUnifiedV12167 = appr;
    if (snap.revenue && snap.target && hb.boWidget1) {
      const w = hb.boWidget1;
      w.collectedRs = snap.revenue.brandOwnedMtdRs;
      w.monthlyBenchmarkRs = snap.target.rs;
      w.proRataBenchmarkRs = snap.target.proRataRs;
      w.targetLabelV12167 = snap.target.label;
      w.badge = `${snap.target.pctAchieved}% of ${snap.target.label} (Day ${snap.target.day}/${snap.target.daysInMonth})`;
    }
    if (snap.custodians) hb.custodiansV12167 = snap.custodians;
    if (snap.hr) hb.hrRosterV12167 = snap.hr;
  }
  const bm = body.benchmarksV1020 || body.benchmarks || null;
  const sd = (bm && bm.subAdminDashboardV1053) || body.subAdminDashboardV1053;
  if (sd && typeof sd === 'object') {
    sd.pendingModificationsCount = appr.mine;
    if (snap.revenue) sd.brandOwnedMtdRs = snap.revenue.brandOwnedMtdRs;
  }
  body.snapshotV12167 = snap;
  return body;
}

async function overlayTasksSummaryV12167(pool, deps, body, v, req) {
  const appr = await unifiedApprovalCountsV12167(pool, deps, v);
  const isWe = cleanStr(req && req.query && req.query.scope).toUpperCase() === 'WE';
  const counts = body.counts || (body.counts = {});
  counts.APPROVALS = isWe ? appr.team : appr.mine;
  counts.APPROVALS_DETAIL = Object.assign({}, counts.APPROVALS_DETAIL || {}, { unified: appr });
  // Corrections / onboarding / audit flags live inside the one Approvals tab now; Discrepancies stays only for the
  // Accounts / Audit desks (it is a ledger tool, not an approval).
  const keepDisc = Boolean(v && !v.isCmd && !v.isSubAdmin && (v.isAccounts || v.isAudit));
  body.tabs = (Array.isArray(body.tabs) ? body.tabs : ['MY_TASKS']).filter((t) => t === 'MY_TASKS' || (t === 'DISCREPANCIES' && keepDisc));
  if (!isPartnerViewerV12167(v)) body.tabs.splice(1, 0, 'APPROVALS');
  for (const k of ['CORRECTIONS', 'ONBOARDING']) delete counts[k];
  if (!keepDisc) delete counts.DISCREPANCIES;
  body.badge = isWe ? appr.team : appr.mine; // the bell = "Dependent on Me"
  body.badgeSourceV12167 = 'unified approvals (Dependent on Me)';
  return body;
}

async function partnerOpenTicketsV12167(pool) {
  const rows = await safeRows(pool, `SELECT 'PST' AS src, ticket_id, partner_branch AS branch, created_at FROM partner_support_tickets
       WHERE status !~* '^(closed|resolved|done|archived)' AND COALESCE(triage_status, '') <> 'ARCHIVED'
     UNION ALL SELECT 'T128', ticket_id, branch, created_at FROM samyak_v12128_partner_tickets WHERE UPPER(COALESCE(status, '')) NOT IN ('RESOLVED', 'CLOSED', 'DONE')`);
  const cut = Date.now() - 48 * 3600000;
  return { open: rows.length, over48h: rows.filter((r) => new Date(r.created_at).getTime() < cut).length, rows };
}

async function overlayPartnersHubV12167(pool, body, v) {
  if (!body.counts || (v && v.isPartner)) return body;
  const t = await partnerOpenTicketsV12167(pool);
  body.counts.openTicketsCount = t.open;
  body.counts.escalationsOver48hCount = t.over48h;
  body.counts.openTicketsSourceV12167 = 'Partner Support + partner tickets (same list as Early Warning)';
  return body;
}

async function overlayPartner360V12167(pool, body) {
  const p = body.partner || {};
  const code = cleanStr(p.branchCode || p.branch_code);
  const name = cleanStr(p.branchName || p.branch_name || p.name);
  if (!code && !name) return body;
  const keys = [cleanLow(code), cleanLow(name)].filter(Boolean);
  const monthStart = `${istYmd().slice(0, 7)}-01`;
  const [fee, month, leads] = await Promise.all([
    safeRows(pool, `/* samyak:heavy-read */ SELECT COALESCE(SUM(canonical_total_fee), 0)::bigint AS gross, COALESCE(SUM(canonical_fees_paid), 0)::bigint AS paid
        FROM v_canonical_student_fee_ledger WHERE (LOWER(branch_code) = ANY($1::text[]) OR LOWER(branch_name) = ANY($1::text[]))
          AND UPPER(COALESCE(status, 'ACTIVE')) !~ '(CANCEL|VOID|DROP)'`, [keys]),
    safeRows(pool, `SELECT COALESCE(SUM(r.amount), 0)::bigint AS rs FROM fee_receipts r LEFT JOIN branches b ON b.branch_code = r.branch_code
        WHERE (LOWER(r.branch_code) = ANY($1::text[]) OR LOWER(COALESCE(b.branch_name, r.branch_label, '')) = ANY($1::text[]))
          AND r.receipt_date >= $2::date AND r.receipt_type IN ('NEW', 'DUE')`, [keys, monthStart]),
    safeRows(pool, `SELECT COUNT(*)::int AS leads, COUNT(*) FILTER (WHERE visited_date IS NOT NULL AND visited_date::text <> '')::int AS visits,
          COUNT(*) FILTER (WHERE COALESCE(converted_enrol_id, '') <> '')::int AS adm
        FROM mumbai_leados_leads_v530 WHERE LOWER(TRIM(COALESCE(branch_canon, ''))) = ANY($1::text[])`, [keys])
  ]);
  const f = fee[0] || {};
  const m = partnerFeeMathV12167({ allTimeGrossRs: f.gross, allTimeCollectedRs: f.paid, thisMonthCollectedRs: (month[0] || {}).rs });
  const bh = body.businessHealthLedger && body.businessHealthLedger.summary;
  if (bh) {
    bh.grossRevenueRs = m.allTimeGrossRs;
    bh.duesCollectedRs = m.allTimeCollectedRs;
    bh.pendingDuesRs = m.allTimeDuesRs;
    bh.pctCollected = m.pctCollected;
    Object.assign(bh, { allTimeGrossRs: m.allTimeGrossRs, allTimeCollectedRs: m.allTimeCollectedRs, allTimeDuesRs: m.allTimeDuesRs, thisMonthCollectedRs: m.thisMonthCollectedRs, labelsV12167: { gross: 'All-Time Gross (fees booked)', collected: 'All-Time Collected', dues: 'All-Time Dues', month: 'This Month Collected' } });
  }
  // Leads / visits come only from tracked CRM rows — never copied from admissions.
  const l = leads[0] || { leads: 0, visits: 0, adm: 0 };
  const tracked = num(l.leads);
  if (body.conversionFunnel) {
    const cf = body.conversionFunnel;
    cf.leads = tracked; cf.visits = num(l.visits);
    cf.leadsTrackedV12167 = tracked > 0;
    cf.leadToVisitPct = tracked > 0 ? Math.round((num(l.visits) / tracked) * 1000) / 10 : null;
    cf.visitToAdmissionPct = num(l.visits) > 0 ? Math.round((num(l.adm) / num(l.visits)) * 1000) / 10 : null;
    cf.leadToAdmissionPct = tracked > 0 ? Math.round((num(l.adm) / tracked) * 1000) / 10 : null;
    cf.noteV12167 = tracked > 0 ? `${tracked} leads tracked in the CRM` : '0 tracked — no CRM lead rows for this centre (N/A)';
    if (Array.isArray(cf.counselorWise)) cf.counselorWise = cf.counselorWise.map((c) => Object.assign({}, c, { leads: tracked > 0 ? c.leads : null, visits: tracked > 0 ? c.visits : null, conversionPct: tracked > 0 ? c.conversionPct : null }));
  }
  if (Array.isArray(body.leadSourceBreakdown) && tracked === 0) {
    body.leadSourceBreakdown = body.leadSourceBreakdown.map((s) => Object.assign({}, s, { count: 0, converted: 0, sharePct: 0, conversionPct: null, noteV12167: 'not tracked' }));
  }
  return body;
}

async function overlayAccountsAuditV12167(pool, body) {
  const vd = await safeRows(pool, `SELECT DISTINCT ON (case_key) case_key, verdict, decided_by, decided_at FROM samyak_audit_verdicts_v710 ORDER BY case_key, decided_at DESC`);
  if (!vd.length) return body;
  const map = new Map(vd.map((r) => [cleanStr(r.case_key), r]));
  const fix = (rows) => {
    if (!Array.isArray(rows)) return 0;
    let n = 0;
    for (const r of rows) {
      const hit = map.get(cleanStr(r && r.caseKey)) || map.get(cleanStr(r && r.Legacy_Case_Key));
      if (!hit) continue;
      if (!/VERIFIED|HOLD|APPROVED|REJECT|GENUINE/i.test(cleanStr(r.liveVerdict))) n += 1;
      r.liveVerdict = cleanStr(hit.verdict);
      r.decidedBy = cleanStr(hit.decided_by);
      r.decidedAtIst = hit.decided_at ? istYmd(new Date(hit.decided_at).getTime()) : '';
      r.resolvedV12167 = true;
    }
    return n;
  };
  let synced = 0;
  const visit = (o, depth) => {
    if (!o || typeof o !== 'object' || depth > 4) return;
    for (const k of Object.keys(o)) {
      const val = o[k];
      if (Array.isArray(val) && val.length && val[0] && typeof val[0] === 'object' && 'caseKey' in val[0]) synced += fix(val);
      else if (val && typeof val === 'object' && !Array.isArray(val)) visit(val, depth + 1);
    }
  };
  visit(body, 0);
  body.verdictSyncV12167 = { synced, source: 'samyak_audit_verdicts_v710 (latest per case)' };
  return body;
}

async function ticketRolesMapV12167(pool, ids) {
  if (!ids.length) return new Map();
  const r = await safeRows(pool, `SELECT ticket_id, assigned_to_roles FROM samyak_v1219_tickets WHERE ticket_id = ANY($1::text[])`, [ids]);
  return new Map(r.map((x) => [x.ticket_id, Array.isArray(x.assigned_to_roles) ? x.assigned_to_roles : []]));
}

async function overlayProgressV12167(pool, deps, body, v) {
  if (!body.today) return body;
  // One SQL source for CMD's bar = the same task rows as Tasks → My Tasks, minus other teams' ticket tasks.
  if (v && v.isCmd) {
    const em = cleanLow(v.realEmail || v.email);
    const today = istYmd();
    const tasks = await safeRows(pool, `SELECT task_id, title, status, priority, due_date, linked_ticket_id FROM samyak_v1213_tasks
        WHERE (LOWER(owner_email) = $1 OR $1 = ANY(COALESCE(co_owner_emails, '{}'::text[])))
          AND (due_date = $2 OR (UPPER(status) <> 'DONE' AND due_date < $2) OR (UPPER(status) = 'DONE' AND (completed_at AT TIME ZONE 'Asia/Kolkata')::date::text = $2))
        ORDER BY (UPPER(status) = 'DONE'), due_date LIMIT 400`, [em, today]);
    const roles = await ticketRolesMapV12167(pool, tasks.map((t) => cleanStr(t.linked_ticket_id)).filter(Boolean));
    const own = tasks.filter((t) => isCmdOwnTaskV12167(t, roles));
    const done = own.filter((t) => cleanStr(t.status).toUpperCase() === 'DONE').length;
    const appr = await unifiedApprovalCountsV12167(pool, deps, v).catch(() => ({ mine: 0 }));
    body.today = Object.assign({}, body.today, {
      total: own.length, done, pct: own.length ? Math.round((done / own.length) * 100) : 0,
      pending: own.filter((t) => cleanStr(t.status).toUpperCase() !== 'DONE').slice(0, 8).map((t) => ({ id: t.task_id, title: t.title, priority: t.priority, due: t.due_date, overdue: cleanStr(t.due_date) < today })),
      perTaskContributionPct: own.length ? Math.round(1000 / own.length) / 10 : 0,
      excludedTeamTicketsV12167: tasks.length - own.length,
      cmdApprovalsV12167: appr.mine
    });
  }
  body.today.summaryV12167 = `${pluralV12167(body.today.done, 'task')} done of ${num(body.today.total)}`;
  body.log7 = (body.log7 || []).map((d) => Object.assign({}, d, { tasksLabelV12167: pluralV12167(d.tasksDone, 'task'), formsLabelV12167: pluralV12167(d.formsSubmitted, 'form') }));
  return body;
}

async function overlayApprovalsV12167(pool, body) {
  if (!Array.isArray(body.items)) return body;
  await branchIndexV12167(pool);
  const idx = BRANCH_IDX_V12167.idx;
  const needNow = body.items.filter((i) => i.category === 'CORRECTION' && /^—\s*→\s*—/.test(cleanStr(i.why)) && i.enrolmentId);
  let current = new Map();
  if (needNow.length) {
    const rows = await safeRows(pool, `SELECT enrollment_id, student_name, course_name, net_payable_fee, total_paid FROM admissions WHERE enrollment_id = ANY($1::text[])`, [needNow.map((i) => i.enrolmentId)]);
    current = new Map(rows.map((r) => [r.enrollment_id, r]));
  }
  for (const i of body.items) {
    if (cleanStr(i.branch).includes('@')) i.branch = BRANCH_IDX_V12167.emailToBranch.get(cleanLow(i.branch)) || 'Branch not set';
    else if (looksLikeBranchSlugV12167(i.branch)) i.branch = branchDisplayNameV12167(i.branch, idx);
    if (i.category === 'CORRECTION' && /^—\s*→\s*—/.test(cleanStr(i.why))) {
      const a = current.get(i.enrolmentId);
      const t = cleanLow(i.title);
      let now = '';
      if (a) now = /course|batch/.test(t) ? cleanStr(a.course_name) : (/fee|scholar/.test(t) ? `Fee ${rs(a.net_payable_fee)} · Paid ${rs(a.total_paid)}` : (/name|email|mobile/.test(t) ? cleanStr(a.student_name) : ''));
      const asked = cleanStr(i.why).replace(/^—\s*→\s*—\s*·?\s*/, '');
      i.why = `Now: ${now || 'see student record'} → Asked: ${asked || 'see the request'}`;
    }
  }
  return body;
}

/** HR payroll rows: Brand-Owned by default (NCR Partner Pool behind its own filter), codes normalised, missing rates flagged. */
function normalisePayrollRowV12167(r) {
  if (!r || typeof r !== 'object') return r;
  const code = cleanStr(r.empCode);
  const disp = cleanStr(r.displayEmpCode);
  if (/^SMYK\d+$/i.test(code)) r.displayEmpCode = code.toUpperCase();
  else if (!/^SMYK\d+$/i.test(disp)) { r.roleTagV12167 = /^\d+$/.test(disp) || disp === 'ASSIGN_SMYK' ? '' : prettyEnumV12167(disp.replace(/\s+/g, '_').toUpperCase()); r.displayEmpCode = 'Code pending'; r.codePendingV12167 = true; }
  if (r.payStatus === 'RATE_MISSING' || num(r.baseSalaryRs) <= 0) { r.rateMissingV12167 = true; r.payStatusLabelV12167 = 'Rate missing — add in Salary Master'; }
  r.brandOwnedV12167 = cleanStr(r.payrollPool) !== 'NCR Partner Pool';
  return r;
}
function overlayHrMasterV12167(body) {
  for (const k of ['payrollDec26', 'payrollNov26', 'attendanceDec26', 'attendanceNov26']) {
    if (Array.isArray(body[k])) body[k] = body[k].map(normalisePayrollRowV12167);
  }
  body.defaultPoolV12167 = 'SAMYAK_MAIN';
  return body;
}

// ---------------------------------------------------------------------------
// Performance Command Center data
// ---------------------------------------------------------------------------
const PERF_CACHE_V12167 = { at: 0, data: null, inflight: null };
async function computePerformanceV12167(pool, deps) {
  if (PERF_CACHE_V12167.data && Date.now() - PERF_CACHE_V12167.at < 5 * 60000) return PERF_CACHE_V12167.data;
  if (PERF_CACHE_V12167.inflight) return PERF_CACHE_V12167.inflight;
  PERF_CACHE_V12167.inflight = (async () => {
    const bm = require('./samyak_v12163_branch_master');
    const truthH = require('./samyak_v1212_brand_owned_truth_helper');
    await bm.whenLoadedV12163(4000);
    const boKeys = bm.brandOwnedKeysArrayV12163();
    const today = istYmd();
    const curYm = today.slice(0, 7);
    const addM = (ym, k) => { const [y, m] = ym.split('-').map(Number); const d = new Date(Date.UTC(y, m - 1 + k, 1)); return d.toISOString().slice(0, 7); };
    const fromYm = addM(curYm, -12);
    // Same deduplicated receipts SQL as Benchmarks / Executive Pulse / P&L (canonical_dedup), Brand-Owned by Branch Master.
    const rows = await safeRows(pool, `/* samyak:heavy-read */ ${truthH.CANONICAL_V751_RECEIPTS_CTE_SQL}
        SELECT SUBSTRING(d.ymd_ist, 1, 7) AS ym, d.branch, d.kind, d.enrolment_id, d.amount_rs, d.ymd_ist,
               COALESCE(NULLIF(TRIM(a.counselor_name), ''), '') AS counselor
          FROM canonical_dedup d LEFT JOIN admissions a ON UPPER(a.enrollment_id) = d.enrolment_id AND d.enrolment_id <> ''
         WHERE d.ymd_ist >= $3`, ['%', today, `${fromYm}-01`]);
    const bo = rows.filter((r) => bm.isBrandOwnedV12163(r.branch));
    const byYm = new Map();
    for (const r of bo) {
      const o = byYm.get(r.ym) || { rs: 0, adm: 0 };
      o.rs += num(r.amount_rs); if (r.kind === 'NEW') o.adm += 1;
      byYm.set(r.ym, o);
    }
    const months = [];
    for (let k = -12; k <= 0; k += 1) { const ym = addM(curYm, k); const o = byYm.get(ym) || { rs: 0, adm: 0 }; months.push({ ym, label: monthLabelV12167(ym), rs: o.rs, admissions: o.adm }); }
    const sumLast = (n) => months.slice(-n).reduce((a, m) => ({ rs: a.rs + m.rs, admissions: a.admissions + m.admissions }), { rs: 0, admissions: 0 });
    const prev = months[months.length - 2]; const cur = months[months.length - 1]; const ly = months[0];
    const horizons = [
      Object.assign({ key: 'MTD', label: 'This Month' }, sumLast(1)),
      Object.assign({ key: 'LAST_MONTH', label: 'Last Month' }, { rs: prev.rs, admissions: prev.admissions }),
      Object.assign({ key: '3M', label: 'Last 3 Months' }, sumLast(3)),
      Object.assign({ key: '6M', label: 'Last 6 Months' }, sumLast(6)),
      Object.assign({ key: '12M', label: 'Last 12 Months' }, sumLast(12))
    ];
    const historyFrom = (months.find((m) => m.rs > 0) || cur).ym;
    const funnel = (await safeRows(pool, `/* samyak:heavy-read */ SELECT COUNT(*)::int AS leads,
          COUNT(*) FILTER (WHERE COALESCE(visited_date, '') <> '')::int AS visits,
          COUNT(*) FILTER (WHERE COALESCE(converted_enrol_id, '') <> '')::int AS adm,
          COUNT(*) FILTER (WHERE (CASE WHEN COALESCE(next_followup_date, '') ~ '^\\d{4}-\\d{2}-\\d{2}' THEN SUBSTRING(next_followup_date, 1, 10)::date
              WHEN COALESCE(next_followup_date, '') ~ '^\\d{2}-[A-Za-z]{3}-\\d{4}$' THEN to_date(next_followup_date, 'DD-Mon-YYYY') END) < $1::date AND COALESCE(converted_enrol_id, '') = '' AND COALESCE(stage, '') !~* '(lost|junk|closed|not interested)')::int AS sla_overdue,
          COUNT(*) FILTER (WHERE first_response_at IS NULL AND created_at < NOW() - INTERVAL '15 minutes')::int AS no_first_response
        FROM mumbai_leados_leads_v530 WHERE created_at > NOW() - INTERVAL '30 days' AND COALESCE(is_canary, FALSE) = FALSE AND COALESCE(is_brand_owned, TRUE)`, [today]))[0] || {};
    // Counselor leaderboard: this month's canonical receipts credited to the admission's counselor.
    const cMap = new Map();
    for (const r of bo) {
      if (r.ym !== curYm) continue;
      const name = cleanStr(r.counselor) || 'Not linked';
      const o = cMap.get(name) || { name, admissionsMtd: 0, collectedMtdRs: 0 };
      o.collectedMtdRs += num(r.amount_rs); if (r.kind === 'NEW') o.admissionsMtd += 1;
      cMap.set(name, o);
    }
    const leadByCounselor = await safeRows(pool, `SELECT COALESCE(NULLIF(TRIM(counselor_name), ''), 'Not set') AS name, COUNT(*)::int AS leads, COUNT(*) FILTER (WHERE COALESCE(converted_enrol_id, '') <> '')::int AS adm
        FROM mumbai_leados_leads_v530 WHERE created_at >= date_trunc('month', NOW() AT TIME ZONE 'Asia/Kolkata') AND COALESCE(is_canary, FALSE) = FALSE GROUP BY 1`);
    const lbc = new Map(leadByCounselor.map((r) => [normKey(r.name), r]));
    const counselors = Array.from(cMap.values()).sort((a, b) => (b.collectedMtdRs - a.collectedMtdRs) || (b.admissionsMtd - a.admissionsMtd)).slice(0, 15)
      .map((c) => { const l = lbc.get(normKey(c.name)); return Object.assign(c, { leadsMtd: l ? num(l.leads) : null, conversionPct: l && num(l.leads) ? Math.round((num(l.adm) / num(l.leads)) * 1000) / 10 : null }); });
    const faculty = await safeRows(pool, `/* samyak:heavy-read */ SELECT TRIM(a.faculty_name) AS name, COUNT(DISTINCT a.enrollment_id)::int AS students,
          COALESCE(SUM(GREATEST(a.balance_due, 0)), 0)::bigint AS dues_open, COUNT(*) FILTER (WHERE COALESCE(a.balance_due, 0) <= 0)::int AS zero_due
        FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
       WHERE (LOWER(COALESCE(b.branch_name, '')) = ANY($1::text[]) OR LOWER(COALESCE(b.canonical_branch, '')) = ANY($1::text[]))
         AND UPPER(COALESCE(a.status, 'ACTIVE')) !~ '(CANCEL|VOID|DROP|REFUND|ALUMNI|COMPLETE)'
         AND COALESCE(TRIM(a.faculty_name), '') <> '' AND a.faculty_name !~* '(pending|unassigned|tbd|not set|^-$)'
       GROUP BY 1 ORDER BY 2 DESC LIMIT 15`, [boKeys]);
    const pct = (a, b) => (num(b) > 0 ? Math.round(((num(a) - num(b)) / num(b)) * 1000) / 10 : null);
    const data = {
      ok: true, version: VER_V12167, asOfIst: istNow(), scope: 'Brand-Owned (Branch Master)', source: 'canonical receipts (same as Benchmarks)',
      trend: {
        months, historyFrom,
        mom: { current: cur.rs, previous: prev.rs, pct: pct(cur.rs, prev.rs), note: 'Month to date vs the full previous month' },
        yoy: { current: cur.rs, lastYear: ly.rs, pct: ly.rs > 0 ? pct(cur.rs, ly.rs) : null, available: ly.rs > 0, note: ly.rs > 0 ? '' : `No receipts on the portal for ${ly.label} yet (history starts ${monthLabelV12167(historyFrom)})` },
        horizons
      },
      funnel: {
        leads: num(funnel.leads), visits: num(funnel.visits), admissions: num(funnel.adm),
        leadToVisitPct: num(funnel.leads) ? Math.round((num(funnel.visits) / num(funnel.leads)) * 1000) / 10 : 0,
        visitToAdmissionPct: num(funnel.visits) ? Math.round((num(funnel.adm) / num(funnel.visits)) * 1000) / 10 : 0,
        leadToAdmissionPct: num(funnel.leads) ? Math.round((num(funnel.adm) / num(funnel.leads)) * 1000) / 10 : 0,
        slaOverdue: num(funnel.sla_overdue), noFirstResponse15m: num(funnel.no_first_response), window: 'Last 30 days, Brand-Owned leads'
      },
      counselors,
      faculty: faculty.map((f) => ({ name: f.name, students: num(f.students), duesOpenRs: num(f.dues_open), zeroDueStudents: num(f.zero_due), duesRecoveryPct: num(f.students) ? Math.round((num(f.zero_due) / num(f.students)) * 1000) / 10 : 0 }))
    };
    PERF_CACHE_V12167.data = data; PERF_CACHE_V12167.at = Date.now();
    return data;
  })().finally(() => { PERF_CACHE_V12167.inflight = null; });
  return PERF_CACHE_V12167.inflight;
}

/** CMD-only Staff ROI: collection credited to a counselor ÷ their monthly salary (Salary Master); never shown to others. */
async function staffRoiV12167(pool) {
  const perf = await computePerformanceV12167(pool);
  const sal = await safeRows(pool, `SELECT e.full_name, s.* FROM pulse_salary_master s JOIN pulse_employees e ON e.employee_code = s.employee_code WHERE UPPER(COALESCE(e.status, '')) = 'ACTIVE'`);
  const salaryOf = new Map();
  for (const r of sal) {
    const n = normKey(cleanStr(r.full_name).replace(/^[A-Z]{2,4}\s*-\s*/i, ''));
    const v = num(r.monthly_gross_rs || r.gross_rs || r.monthly_salary_rs || r.base_salary_rs || r.ctc_monthly_rs);
    if (n && v > 0) salaryOf.set(n, v);
  }
  return perf.counselors.map((c) => {
    const s = salaryOf.get(normKey(cleanStr(c.name).replace(/^[A-Z]{2,4}\s*-\s*/i, ''))) || null;
    return { name: c.name, collectedMtdRs: c.collectedMtdRs, salaryRs: s, roiMultiple: s ? Math.round((c.collectedMtdRs / s) * 10) / 10 : null };
  });
}

// ---------------------------------------------------------------------------
// Student Pulse surface + Feedback / GMB desks
// ---------------------------------------------------------------------------
async function studentPulseV12167(pool, enrollmentId) {
  const r = (await safeRows(pool, `SELECT * FROM samyak_v12148_student_pulse WHERE enrollment_id = $1 OR UPPER(enrollment_id) = UPPER($1) LIMIT 1`, [cleanStr(enrollmentId)]))[0];
  if (!r) return null;
  const parts = { feedback: num(r.fb_pts), fee: num(r.fee_pts), attendance: num(r.att_pts), support: num(r.sup_pts) };
  return {
    enrollmentId: r.enrollment_id, student: cleanStr(r.student_name), branch: cleanStr(r.branch_name), score: num(r.score),
    persona: personaLabelV12167(r.persona), parts, weights: PULSE_WEIGHTS_V12167,
    reasons: Array.isArray(r.reasons) ? r.reasons : (cleanStr(r.reasons) ? [cleanStr(r.reasons)] : []), computedAt: r.computed_at
  };
}
async function studentPulseSummaryV12167(pool, v) {
  const bm = require('./samyak_v12163_branch_master');
  const scope = v && (v.isCmd || v.isSubAdmin) ? null : (v && v.allowedBranches ? v.allowedBranches.map(cleanLow) : []);
  const rows = await safeRows(pool, `SELECT persona, COUNT(*)::int AS n, ROUND(AVG(score))::int AS avg FROM samyak_v12148_student_pulse
      WHERE ($1::text[] IS NULL OR LOWER(branch_name) = ANY($1::text[])) GROUP BY 1`, [scope]);
  const order = ['Star', 'Healthy', 'Watchlist', 'At-Risk'];
  const by = {};
  for (const r of rows) { const k = personaLabelV12167(r.persona); by[k] = (by[k] || 0) + num(r.n); }
  void bm;
  return { personas: order.map((k) => ({ persona: k, count: by[k] || 0 })), total: rows.reduce((s, r) => s + num(r.n), 0), weights: PULSE_WEIGHTS_V12167 };
}

async function deskStateV12167(pool, desk) {
  const r = await safeRows(pool, `SELECT item_key, first_seen_at, status, escalated_to, escalated_at, resolved_by, resolved_at, note FROM samyak_v12167_desk_items WHERE desk = $1`, [desk]);
  return new Map(r.map((x) => [x.item_key, x]));
}
async function touchDeskItemsV12167(pool, desk, keys) {
  if (!keys.length) return;
  await pool.query(`INSERT INTO samyak_v12167_desk_items (desk, item_key) SELECT $1, k FROM unnest($2::text[]) k ON CONFLICT (desk, item_key) DO NOTHING`, [desk, keys]).catch(() => {});
}
function escalationV12167(firstSeenMs, status) {
  if (/RESOLVED/i.test(cleanStr(status))) return { level: 'RESOLVED', owner: '—' };
  const h = (Date.now() - num(firstSeenMs)) / 3600000;
  return h >= 48 ? { level: 'ESCALATED', owner: 'CMD', hoursOpen: Math.floor(h) } : { level: 'OPEN', owner: 'Afroz', hoursOpen: Math.floor(h), hoursLeft: Math.ceil(48 - h) };
}
async function feedbackDeskV12167(pool, v) {
  const scope = v && (v.isCmd || v.isSubAdmin) ? null : (v && v.allowedBranches ? v.allowedBranches.map(cleanLow) : []);
  const pulse = await safeRows(pool, `SELECT enrollment_id, student_name, branch_name, last_rating, last_fb_quote, last_fb_at FROM samyak_v12148_student_pulse
      WHERE last_rating IS NOT NULL AND last_rating < 3 AND ($1::text[] IS NULL OR LOWER(branch_name) = ANY($1::text[])) ORDER BY last_fb_at DESC NULLS LAST LIMIT 200`, [scope]);
  const voc = await safeRows(pool, `SELECT response_id, enrolment_id, student_name, branch_code, score_1_to_10, comment_text, created_at FROM student_voc_responses_v1190
      WHERE score_1_to_10 IS NOT NULL AND score_1_to_10 < 6 ORDER BY created_at DESC LIMIT 200`);
  const items = pulse.map((r) => ({ key: `PULSE:${r.enrollment_id}`, student: cleanStr(r.student_name), enrollmentId: r.enrollment_id, branch: cleanStr(r.branch_name), rating: `${num(r.last_rating)}/5`, quote: cleanStr(r.last_fb_quote), at: r.last_fb_at }))
    .concat(voc.map((r) => ({ key: `VOC:${r.response_id}`, student: cleanStr(r.student_name), enrollmentId: r.enrolment_id, branch: cleanStr(r.branch_code), rating: `${(num(r.score_1_to_10) / 2).toFixed(1)}/5`, quote: cleanStr(r.comment_text), at: r.created_at })));
  await touchDeskItemsV12167(pool, 'FEEDBACK', items.map((i) => i.key));
  const st = await deskStateV12167(pool, 'FEEDBACK');
  return items.map((i) => { const s = st.get(i.key) || {}; return Object.assign(i, { status: cleanStr(s.status) || 'OPEN', escalation: escalationV12167(s.first_seen_at ? new Date(s.first_seen_at).getTime() : Date.now(), s.status) }); });
}
async function gmbDeskV12167(pool) {
  let reviews = [];
  try { reviews = require('./samyak_v812_gbp_reputation_engine').getLiveReviewsV812() || []; } catch (_e) { reviews = []; }
  let profiles = [];
  try { profiles = require('./samyak_v812_gbp_reputation_engine').GBP_PROFILES_V812 || []; } catch (_e) { profiles = []; }
  const pName = new Map((Array.isArray(profiles) ? profiles : Object.values(profiles)).map((p) => [cleanStr(p.key || p.pKey || p.id), cleanStr(p.name || p.title || p.branch)]));
  const low = reviews.filter((r) => num(r.stars) > 0 && num(r.stars) < 4 && !/RESOLVED/i.test(cleanStr(r.status)));
  const items = low.map((r) => ({ key: `GMB:${cleanStr(r.id)}`, reviewer: cleanStr(r.reviewer), stars: num(r.stars), profile: pName.get(cleanStr(r.pKey)) || cleanStr(r.pKey), date: cleanStr(r.date), comment: cleanStr(r.comment), replied: Boolean(cleanStr(r.currentReply)) }));
  await touchDeskItemsV12167(pool, 'GMB', items.map((i) => i.key));
  const st = await deskStateV12167(pool, 'GMB');
  return items.map((i) => { const s = st.get(i.key) || {}; return Object.assign(i, { status: cleanStr(s.status) || 'OPEN', escalation: escalationV12167(s.first_seen_at ? new Date(s.first_seen_at).getTime() : Date.now(), s.status) }); });
}

// ---------------------------------------------------------------------------
// Live counts (Branch Master) for hard-coded banners
// ---------------------------------------------------------------------------
async function liveCountsV12167(pool) {
  const bm = require('./samyak_v12163_branch_master');
  await bm.whenLoadedV12163(3000);
  const r = (await safeRows(pool, `SELECT COUNT(*) FILTER (WHERE COALESCE(status, 'ACTIVE') NOT IN ('CLOSED', 'ALIAS_MERGED', 'INACTIVE') AND COALESCE(is_active, TRUE))::int AS live,
        COUNT(*) FILTER (WHERE UPPER(COALESCE(ownership_type, '')) IN ('BRAND_OWNED', 'FOCO') AND COALESCE(status, 'ACTIVE') NOT IN ('CLOSED', 'ALIAS_MERGED', 'INACTIVE'))::int AS bo
      FROM branches`))[0] || {};
  const partners = (await safeRows(pool, `SELECT COUNT(*)::int AS n FROM samyak_partner_master_ssot_v12135 WHERE current_status ~* '^active'`))[0] || {};
  return { liveCentres: num(r.live), brandOwned: bm.brandOwnedCountV12163() || num(r.bo), activePartners: num(partners.n), source: 'Branch Master' };
}

// ---------------------------------------------------------------------------
// Hiring horizons (backfilled Sheet rows use their request date, not the import time)
// ---------------------------------------------------------------------------
async function hiringHorizonsV12167(pool) {
  // Backfilled Sheet rows keep their real request date in raised_at; created_at is the import time.
  const rows = await safeRows(pool, `SELECT (COALESCE(raised_at, created_at) AT TIME ZONE 'Asia/Kolkata')::date AS d, status, COALESCE(recruiter_name, '') AS rec FROM hiring_tickets`);
  const today = new Date(`${istYmd()}T00:00:00Z`).getTime();
  const DAY = 86400000;
  const mStart = new Date(`${istYmd().slice(0, 7)}-01T00:00:00Z`).getTime();
  const lmStart = (() => { const d = new Date(mStart); d.setUTCMonth(d.getUTCMonth() - 1); return d.getTime(); })();
  const h = { today: 0, week: 0, thisMonth: 0, lastMonth: 0, d180: 0 };
  for (const r of rows) {
    const t = r.d ? new Date(r.d).getTime() : NaN;
    if (!Number.isFinite(t)) continue;
    if (t >= today) h.today += 1;
    if (t > today - 7 * DAY) h.week += 1;
    if (t >= mStart) h.thisMonth += 1;
    if (t >= lmStart && t < mStart) h.lastMonth += 1;
    if (t > today - 180 * DAY) h.d180 += 1;
  }
  return { ok: true, horizons: h, total: rows.length };
}
function isRegionCodeV12167(name) { return /^[A-Z]{2}(-[A-Z]{2})+$/.test(cleanStr(name)); }

// ---------------------------------------------------------------------------
// Helpdesk ticket tasks → named owner (runs in the release step and every 15 min on the active revision)
// ---------------------------------------------------------------------------
async function syncTicketTaskOwnersV12167(pool, deps, opts = {}) {
  const named = namedEmailsV12167(deps);
  const staff = await safeRows(pool, `SELECT LOWER(email) AS email, full_name FROM staff_users WHERE is_active AND email ~ '@' AND full_name ~* '(shankar sharma|monika sain|meghna agarwal)'`);
  const pick = (re, list) => cleanLow((staff.find((s) => re.test(cleanStr(s.full_name))) || {}).email) || cleanLow((list || [])[0]);
  const owners = { SHANKAR: pick(/shankar sharma/i, named.SHANKAR), MONIKA: pick(/monika sain/i, named.MONIKA), MEGHNA: pick(/meghna agarwal/i, named.MEGHNA) };
  const cmd = cmdEmailV12167();
  const q = opts.client || pool;
  const rows = (await q.query(`SELECT t.task_id, t.owner_email, k.ticket_id, k.category, k.assigned_to_roles
      FROM samyak_v1213_tasks t JOIN samyak_v1219_tickets k ON k.ticket_id = t.linked_ticket_id
     WHERE UPPER(COALESCE(t.status, '')) <> 'DONE' AND UPPER(COALESCE(k.status, '')) NOT IN ('RESOLVED', 'CLOSED')
       AND LOWER(COALESCE(t.owner_email, '')) = $1`, [cmd]).catch(() => ({ rows: [] }))).rows || [];
  const moved = [];
  for (const r of rows) {
    const key = ticketOwnerKeyV12167(r.assigned_to_roles, r.category);
    const owner = owners[key];
    if (!key || !owner) continue;
    const co = key === 'MONIKA' && owners.MEGHNA ? [owner, owners.MEGHNA] : [owner];
    await q.query(`UPDATE samyak_v1213_tasks SET owner_email = $2, co_owner_emails = $3::text[], updated_at = NOW() WHERE task_id = $1 AND LOWER(COALESCE(owner_email, '')) = $4`, [r.task_id, owner, co, cmd]);
    await q.query(`UPDATE portal_tasks SET assignee_email = $2, updated_at = NOW() WHERE source_ref = $1 AND COALESCE(assignee_email, '') = ''`, [r.ticket_id, owner]).catch(() => {});
    moved.push({ taskId: r.task_id, ticketId: r.ticket_id, to: key });
  }
  return { checked: rows.length, moved };
}

// ---------------------------------------------------------------------------
// Release run (DRY_RUN rolls back; APPLY commits schema first, then data)
// ---------------------------------------------------------------------------
async function runReleaseV12167(pool, deps, opts = {}) {
  const mode = opts.mode === 'APPLY' ? 'APPLY' : 'DRY_RUN';
  const actor = cleanLow(opts.actor) || 'release';
  const rep = { ok: false, version: VER_V12167, mode, startedAtIst: istNow(), actor, committed: false, steps: [] };
  const client = await pool.connect();
  try {
    if (mode === 'APPLY') {
      const s0 = Date.now();
      try {
        await client.query('BEGIN');
        await client.query(`SET LOCAL lock_timeout = '5s'`);
        await client.query(readSqlV12167());
        await client.query('COMMIT');
        rep.schemaMs = Date.now() - s0;
      } catch (e) {
        await client.query('ROLLBACK').catch(() => {});
        rep.error = `Schema step not applied (${cleanStr(e && e.message).slice(0, 200)}). Nothing changed.`;
        return rep;
      }
    }
    const t0 = Date.now();
    await client.query('BEGIN');
    await client.query(`SET LOCAL lock_timeout = '5s'`);
    await client.query(`SET LOCAL statement_timeout = '90s'`);
    const lk = await client.query(`SELECT pg_try_advisory_xact_lock($1) AS ok`, [RELEASE_LOCK_KEY_V12167]);
    if (!lk.rows[0].ok) throw new Error('Another release run is in progress.');
    if (mode === 'DRY_RUN') await client.query(readSqlV12167());
    const q = (sql, p) => client.query(sql, p || []);

    // 1. REV-P08 — MH - Pune - Lohegaon is Brand-Owned (CMD decision): close the ticket + its task, keep it out of Partner Master.
    const p08 = await q(`UPDATE partner_support_tickets SET status = 'Closed', triage_status = 'RESOLVED',
        resolution_note = 'Confirmed Brand-Owned by CMD — kept in Branch Master only', resolved_by = 'CMD', resolved_at = NOW(), updated_at = NOW()
      WHERE ticket_id = 'REV-P08' AND status !~* '^(closed|resolved|done)' RETURNING ticket_id, linked_task_id`);
    for (const r of p08.rows) if (cleanStr(r.linked_task_id)) await q(`UPDATE samyak_v1213_tasks SET status = 'DONE', completed_at = NOW(), notes = COALESCE(notes, '') || E'\nv12.1.67: Confirmed Brand-Owned by CMD — kept in Branch Master only', updated_at = NOW() WHERE task_id = $1 AND UPPER(COALESCE(status, '')) <> 'DONE'`, [r.linked_task_id]);
    const lohe = await q(`SELECT branch_code, ownership_type, status FROM branches WHERE branch_name = 'MH - Pune - Lohegaon'`);
    const lohePm = await q(`SELECT COUNT(*)::int AS n FROM samyak_partner_master_ssot_v12135 WHERE LOWER(branch_name) = 'mh - pune - lohegaon' OR LOWER(branch_code) = 'mh - pune - lohegaon'`);
    rep.steps.push({ step: 'REV-P08 Brand-Owned lock', closed: p08.rowCount, branchMaster: lohe.rows[0] || null, partnerMasterRows: lohePm.rows[0].n });

    // 2. Junk Partner Support row "15" → audit copy + closed / archived (never deleted).
    const junk = await q(`SELECT * FROM partner_support_tickets WHERE ticket_id = '15' AND status = '15' AND raised_by = 'COO Review'`);
    for (const r of junk.rows) {
      await q(`INSERT INTO samyak_v12167_archive_audit (source_table, source_key, row_json, reason, archived_by) VALUES ('partner_support_tickets', $1, $2::jsonb, $3, $4) ON CONFLICT (source_table, source_key) DO NOTHING`,
        [r.ticket_id, JSON.stringify(r), 'Junk row (status "15", raised by "COO Review", subject "Ticket") — CMD: remove from the active queue', actor]);
      await q(`UPDATE partner_support_tickets SET status = 'Closed', triage_status = 'ARCHIVED', resolution_note = 'Archived by v12.1.67 (junk row) — copy kept in samyak_v12167_archive_audit', resolved_by = 'CMD', resolved_at = NOW(), updated_at = NOW() WHERE ticket_id = '15' AND status = '15'`);
    }
    rep.steps.push({ step: 'Junk row "15" archived', archived: junk.rowCount });

    // 3. Ticket tasks off CMD's bar (Accounts → Shankar, Portal / Certificates → Monika + Meghna).
    const own = await syncTicketTaskOwnersV12167(pool, deps, { client });
    rep.steps.push({ step: 'Ticket tasks given a named owner', checked: own.checked, moved: own.moved });

    // 4. Primary target setting (one Dec-26 target everywhere; CMD can switch with POST /api/v12167/settings/primary-target).
    await q(`INSERT INTO samyak_v12167_settings (setting_key, value_json, updated_by) VALUES ('primary_target', '{"key":"CAPPED"}'::jsonb, $1) ON CONFLICT (setting_key) DO NOTHING`, [actor]);

    // 5. Read-only parity proof inside the same transaction.
    const vd = await q(`SELECT COUNT(DISTINCT case_key)::int AS n FROM samyak_audit_verdicts_v710`);
    const openPt = await q(`SELECT COUNT(*)::int AS n FROM partner_support_tickets WHERE status !~* '^(closed|resolved|done)'`);
    rep.steps.push({ step: 'Checks', auditVerdictsOnRecord: vd.rows[0].n, partnerSupportOpenAfter: openPt.rows[0].n });

    if (mode === 'APPLY') { await client.query('COMMIT'); rep.committed = true; } else await client.query('ROLLBACK');
    rep.transactionMs = Date.now() - t0;
    rep.ok = true;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    rep.error = cleanStr(e && e.message).slice(0, 300);
  } finally {
    client.release();
  }
  if (rep.committed) { SNAP_V12167.at = 0; try { await require('./samyak_v12112_speed_hot_cache_engine').bumpPgMutationEpochV12127(pool, '/api/v12167/admin/release/run', actor); } catch (_e) { /* best effort */ } }
  return rep;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountV12167Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const need = (req, res, opts = {}) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerV12167(req, deps);
    if (!v) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12167', error: 'Sign in required.' }); return null; }
    if (opts.noPartner && isPartnerViewerV12167(v)) { res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN_V12167', error: 'Not available for partner accounts.' }); return null; }
    if (opts.allow && !opts.allow(v)) { res.status(403).json({ ok: false, code: 'FORBIDDEN_V12167', error: opts.msg || 'Not available for your role.' }); return null; }
    const pool = getPool();
    if (!hasPool(pool)) { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; }
    return { v, pool };
  };
  const guard = (fn, opts) => async (req, res) => {
    const c = need(req, res, opts);
    if (!c) return undefined;
    try { return await fn(req, res, c.v, c.pool); } catch (e) { return res.status(500).json({ ok: false, error: `v12.1.67: ${cleanStr(e && e.message).slice(0, 200)}` }); }
  };
  const lead = (v) => Boolean(v.isCmd || v.isSubAdmin);

  app.get('/api/v12167/snapshot', guard(async (req, res, v, pool) => res.json(await computeSnapshotV12167(pool, deps, v, { fresh: req.query.fresh === '1' && v.isCmd })), { noPartner: true }));
  app.get('/api/v12167/branch-names', guard(async (req, res, v, pool) => {
    await branchIndexV12167(pool);
    return res.json({ ok: true, names: Object.fromEntries(BRANCH_IDX_V12167.idx || []) });
  }, { noPartner: true }));
  app.get('/api/v12167/live-counts', guard(async (req, res, v, pool) => res.json(Object.assign({ ok: true }, await liveCountsV12167(pool)))));
  app.get('/api/v12167/performance', guard(async (req, res, v, pool) => {
    const d = await computePerformanceV12167(pool, deps);
    const out = Object.assign({}, d);
    if (v.isCmd) out.staffRoi = await staffRoiV12167(pool).catch(() => []);
    return res.json(out);
  }, { noPartner: true, allow: lead, msg: 'The Performance Command Center is for CMD and Admins.' }));
  app.get('/api/v12167/student-pulse/summary', guard(async (req, res, v, pool) => res.json(Object.assign({ ok: true }, await studentPulseSummaryV12167(pool, v))), { noPartner: true }));
  app.get('/api/v12167/student-pulse/:id', guard(async (req, res, v, pool) => {
    const p = await studentPulseV12167(pool, req.params.id);
    return p ? res.json(Object.assign({ ok: true }, p)) : res.status(404).json({ ok: false, error: 'No pulse yet for this student.' });
  }, { noPartner: true }));
  const deskAllow = (v) => Boolean(v.isCmd || v.isSubAdmin || v.named === 'AFROZ' || /afro[zj]/i.test(cleanStr(v.email)));
  app.get('/api/v12167/desks/feedback', guard(async (req, res, v, pool) => {
    const items = await feedbackDeskV12167(pool, v);
    return res.json({ ok: true, desk: 'FEEDBACK', rule: 'Rating below 3 / 5 → Afroz; not resolved in 48 h → CMD', ...paginateV12167(items, req.query.page, req.query.size) });
  }, { noPartner: true }));
  app.get('/api/v12167/desks/gmb', guard(async (req, res, v, pool) => {
    const items = await gmbDeskV12167(pool);
    return res.json({ ok: true, desk: 'GMB', rule: 'Google review below 4★ → Afroz; not resolved in 48 h → CMD', ...paginateV12167(items, req.query.page, req.query.size) });
  }, { noPartner: true, allow: deskAllow, msg: 'For Afroz (DM), Admins and CMD.' }));
  app.post('/api/v12167/desks/:desk/:key/resolve', guard(async (req, res, v, pool) => {
    const desk = cleanStr(req.params.desk).toUpperCase();
    if (!['FEEDBACK', 'GMB'].includes(desk)) return res.status(400).json({ ok: false, error: 'Unknown desk.' });
    const note = cleanStr((req.body || {}).note).slice(0, 500);
    if (note.length < 3) return res.status(400).json({ ok: false, error: 'Write what was done (3+ letters).' });
    await pool.query(`INSERT INTO samyak_v12167_desk_items (desk, item_key, status, resolved_by, resolved_at, note) VALUES ($1, $2, 'RESOLVED', $3, NOW(), $4)
      ON CONFLICT (desk, item_key) DO UPDATE SET status = 'RESOLVED', resolved_by = EXCLUDED.resolved_by, resolved_at = NOW(), note = EXCLUDED.note`, [desk, cleanStr(req.params.key), v.email, note]);
    return res.json({ ok: true });
  }, { noPartner: true, allow: deskAllow, msg: 'For Afroz (DM), Admins and CMD.' }));
  app.get('/api/v12167/hiring/horizons', guard(async (req, res, v, pool) => res.json(await hiringHorizonsV12167(pool)), { noPartner: true }));
  app.get('/api/v12167/settings/primary-target', guard(async (req, res, v, pool) => res.json({ ok: true, value: await settingV12167(pool, 'primary_target', { key: 'CAPPED' }) }), { noPartner: true, allow: lead }));
  app.post('/api/v12167/settings/primary-target', guard(async (req, res, v, pool) => {
    if (!v.isCmd) return res.status(403).json({ ok: false, error: 'Only CMD can change the primary target.' });
    const key = cleanStr((req.body || {}).key).toUpperCase();
    if (!['CAPPED', 'FULL', 'SHEET'].includes(key)) return res.status(400).json({ ok: false, error: 'key must be CAPPED, FULL or SHEET.' });
    await pool.query(`INSERT INTO samyak_v12167_settings (setting_key, value_json, updated_by) VALUES ('primary_target', $1::jsonb, $2)
      ON CONFLICT (setting_key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [JSON.stringify({ key }), v.email]);
    SNAP_V12167.at = 0;
    return res.json({ ok: true, key });
  }, { noPartner: true }));
  app.get('/api/v12167/health', guard(async (req, res) => res.json({ ok: true, version: VER_V12167, overlay: OVERLAY_STATS_V12167, snapshotAgeMs: SNAP_V12167.at ? Date.now() - SNAP_V12167.at : null }), { noPartner: true, allow: lead }));
  app.post('/api/v12167/admin/release/run', guard(async (req, res, v, pool) => {
    if (!v.isCmd) return res.status(403).json({ ok: false, error: 'CMD only.' });
    const b = req.body || {};
    const mode = cleanStr(b.mode).toUpperCase() === 'APPLY' ? 'APPLY' : 'DRY_RUN';
    if (mode === 'APPLY' && cleanStr(b.confirm) !== 'COMMIT') return res.status(400).json({ ok: false, error: 'Type COMMIT to apply.' });
    return res.json(await runReleaseV12167(pool, deps, { mode, actor: v.email }));
  }, { noPartner: true }));

  // 15-minute ticket-owner sync, single-flight, active revision only (never on a 0 % preview).
  let inflight = false;
  const timer = setInterval(async () => {
    const p = getPool();
    if (!hasPool(p) || inflight || process.env.SAMYAK_V12167_OWNER_SYNC === 'OFF') return;
    inflight = true;
    try {
      const lock = require('./samyak_v12136_global_truth_lock_engine');
      if (lock && typeof lock.isActiveRevisionWorkerLeaderV12136 === 'function' && !(await lock.isActiveRevisionWorkerLeaderV12136(p))) return;
      const exists = await safeRows(p, `SELECT to_regclass('samyak_v12167_settings') IS NOT NULL AS ok`);
      if (!exists[0] || !exists[0].ok) return; // before the release APPLY: do nothing
      const got = await p.query(`SELECT pg_try_advisory_lock($1) AS ok`, [RELEASE_LOCK_KEY_V12167 + 1]).catch(() => ({ rows: [{ ok: false }] }));
      if (!got.rows[0].ok) return;
      try { await syncTicketTaskOwnersV12167(p, deps); } finally { await p.query(`SELECT pg_advisory_unlock($1)`, [RELEASE_LOCK_KEY_V12167 + 1]).catch(() => {}); }
    } catch (_e) { /* next tick */ } finally { inflight = false; }
  }, OWNER_SYNC_MS_V12167);
  if (timer && typeof timer.unref === 'function') timer.unref();
}

module.exports = {
  VER_V12167,
  JARGON_V12167,
  PULSE_WEIGHTS_V12167,
  OVERLAY_ROUTES_V12167,
  prettyEnumV12167,
  dejargonV12167,
  buildBranchNameIndexV12167,
  branchDisplayNameV12167,
  looksLikeBranchSlugV12167,
  studentPulseScoreV12167,
  personaForScoreV12167,
  personaLabelV12167,
  primaryTargetV12167,
  monthLabelV12167,
  canonicalCustodiansV12167,
  ticketOwnerKeyV12167,
  partnerFeeMathV12167,
  isCmdOwnTaskV12167,
  pluralV12167,
  paginateV12167,
  isRegionCodeV12167,
  normalisePayrollRowV12167,
  escalationV12167,
  computeSnapshotV12167,
  computeSnapshotCoreV12167,
  unifiedApprovalCountsV12167,
  computePerformanceV12167,
  hiringHorizonsV12167,
  liveCountsV12167,
  syncTicketTaskOwnersV12167,
  createParityOverlayV12167,
  runReleaseV12167,
  mountV12167Routes
};
