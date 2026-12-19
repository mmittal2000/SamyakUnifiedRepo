'use strict';
/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.46 — Unified Sales & Leads Cockpit (Gate 164)
 * ----------------------------------------------------------------------------
 * Track A  Bulletproof Owner Identity Resolver (user_id / email / full name / canonical first
 *          name + roster aliases) → "My Leads First" 5-tier Smart Sort (is_mine DESC → T1 due/overdue
 *          follow-up ≤ end of today IST → T2 fresh untouched < 24 h → T3 talked in last 7 d → T4 Hot /
 *          Proposal / AI HOT-WARM → T5 COALESCE(last_talked_at, updated_at, created_at) DESC).
 *          "Who Talked Last" columns are maintained by PG triggers (migration v12146/001) on every
 *          timeline call / note, WhatsApp 10777 message and Bolna AI Priya call.
 * Track B  6 role-aware Smart Views with live COUNT(*) badges, "Only Me", 50 | 100 | 200 pages with a
 *          real "Showing a–b of N" (COUNT(*)), Students pagination with the same contract.
 * Track C  Source-to-Revenue funnel (Week / Month / All-Time, 9 source buckets, diagnosis badge),
 *          Daily Momentum (calls / visits fixed / conversions today), Retail Quick Outcome + Call Now.
 *          Franchise Quick Outcome reuses POST /api/v854/franchise-leads/disposition (RAM + PG + timeline
 *          stay consistent; eventType QUICK_OUTCOME_V12146 feeds the talk-event log).
 * Track D  Lazy single-card Pre-Call Context (franchise territory intel from live PG branches, anonymous
 *          similar-tier partner benchmark, Hinglish icebreaker; retail prior inquiries / admissions /
 *          family links by mobile, nearest branch, course pitch + combo from mumbai_fees_catalog_v34).
 *          Enrichment queue on people_public_enrichment (enqueue < 20 ms, 2–5 lookups / min by day,
 *          10 s timeout, 90-day cache, PG kill-switch). Tier 1 = owned data + HTTPS company-domain
 *          title/description + search-link pills (no scraping of people-search sites, DPDP-aligned).
 * RBAC (server-side, fail-closed): Franchise → resolveFranchiseB2bAclV854 (Dev / Komal / Admins all +
 *   Only Me; Karan / Gautam / Shilpa own + unassigned, mobile-number override; partners blocked).
 *   Retail / Students → own allowed branches unless CMD / Sub-Admin / canViewAllBranches; partner logins
 *   never see Brand-Owned or other branches. No bulk-assign / round-robin endpoints here.
 * Env names (values never logged): SAMYAK_V12146_SALES_COCKPIT (0 = off), SAMYAK_V12146_ENRICH_WORKER (0 = off).
 * ============================================================================ */
const crypto = require('crypto');
const dns = require('dns');
const net = require('net');
const path = require('path');
const fs = require('fs');

const VER_V12146 = 'v12.1.46-SALES-COCKPIT';
// v12.1.50: legacy certificate-PDF import rows in admissions (13,835 on 16-Dec-2026; never in the active cohort).
// v12.1.64: an active student row (alias a = admissions): not cancelled, not a test row (legacy imports are split separately).
const ACTIVE_STUDENT_ROW_SQL_V12164 = "UPPER(COALESCE(a.status, 'ACTIVE')) !~ '(CANCEL|VOID|DROP|REFUND)' AND COALESCE(a.student_name, '') !~* '(sanity|probe|dry check|dry run|auto probe)'";
const LEGACY_CERT_IMPORT_SQL_V12150 = "COALESCE(a.student_name, '') ILIKE '%.pdf%' OR (a.enrollment_id ~ '^Z' AND COALESCE(a.net_payable_fee, 0) = 0 AND COALESCE(a.total_paid, 0) = 0)";
const IST_MS = 19800000;
const PAGE_SIZES_V12146 = [50, 100, 200];
const DEFAULT_PAGE_SIZE_V12146 = 50;
const SMART_VIEWS_V12146 = [
  { id: 'MY_FOCUS', label: '🎯 My Focus' },
  { id: 'LAST_7_DAYS', label: '📅 Last 7 Days' },
  { id: 'RECENTLY_TALKED', label: '📞 Recently Talked' },
  { id: 'HOT_AI', label: '🔥 Hot / AI Verified' },
  { id: 'UNASSIGNED', label: '🆕 Unassigned' },
  { id: 'ALL', label: '📋 All Leads' }
];
const SORTS_V12146 = ['SMART', 'NEWEST', 'FOLLOWUP_DUE', 'LATEST_TALKED', 'AI_SCORE', 'OLDEST', 'NAME_AZ', 'NAME_ZA', 'STAGE', 'OWNER', 'CITY']; // v12.1.58: + header-click sorts
const DAILY_CALL_TARGET_V12146 = 30;
const SPEED_BOTTLENECK_MINS_V12146 = 15;
const OUTCOMES_V12146 = ['INTERESTED', 'VISIT_MEETING_FIXED', 'CALL_BACK_LATER', 'NOT_REACHABLE', 'NOT_INTERESTED'];
// Franchise outcomes → existing v854 stage vocabulary (client posts these to /api/v854/franchise-leads/disposition).
const FRANCHISE_OUTCOME_MAP_V12146 = Object.freeze({
  INTERESTED: { stage: 'Interested', subStage: 'Interested' },
  VISIT_MEETING_FIXED: { stage: 'HighInterest', subStage: 'Visit/Meeting Fixed' },
  CALL_BACK_LATER: { stage: 'Later', subStage: 'Call Back Later' },
  NOT_REACHABLE: { stage: 'NotPicked', subStage: 'Not Reachable' },
  NOT_INTERESTED: { stage: 'Never', subStage: 'Not Interested' }
});
// Retail outcomes → mumbai_leados_leads_v530 stage vocabulary (stage NULL = keep current stage).
const RETAIL_OUTCOME_MAP_V12146 = Object.freeze({
  INTERESTED: { stage: 'Hot Follow-Up', subStage: 'Interested' },
  VISIT_MEETING_FIXED: { stage: 'Hot Follow-Up', subStage: 'Visit Fixed' },
  CALL_BACK_LATER: { stage: 'Contacted', subStage: 'Call Back Later' },
  NOT_REACHABLE: { stage: null, subStage: 'Not Reachable' },
  NOT_INTERESTED: { stage: 'Not Interested', subStage: 'Not Interested' }
});
const RETAIL_PHONE_V12146 = '9.105.106.105';
const FRANCHISE_PHONE_V12146 = '74138.50777';
const ENRICH_TIMEOUT_MAX_MS = 10000;
const FREE_MAIL_DOMAINS_V12146 = new Set(['gmail.com', 'yahoo.com', 'yahoo.co.in', 'hotmail.com', 'outlook.com', 'live.com', 'rediffmail.com', 'icloud.com', 'ymail.com', 'protonmail.com', 'proton.me', 'aol.com', 'msn.com', 'me.com', 'googlemail.com', 'zoho.com', 'mail.com']);

// Source buckets — patterns are valid in both JS RegExp and PostgreSQL ARE (~*). Order matters.
const SOURCE_BUCKETS_V12146 = [
  { id: 'WALK_IN', label: 'Walk-In', re: 'walk[ -]?in' },
  { id: 'REFERENCE', label: 'Reference / Alumni', re: 'refer|alumni|friend|word of mouth|existing partner' },
  { id: 'GOOGLE_MAPS', label: 'Google Maps / GBP', re: 'google ?maps|gbp|gmb|google my business|business profile' },
  { id: 'GOOGLE_ADS', label: 'Google Ads', re: 'google ?ads|adwords|ppc|gclid|google search|youtube' },
  { id: 'META_ADS', label: 'Meta Ads', re: 'meta|facebook|instagram|insta|(^|[^a-z])fb|fbleads' },
  { id: 'PORTALS', label: 'Justdial / Portals', re: 'justdial|just dial|sulekha|indiamart|franchise ?india|franchise ?apply|fa data|(^|[^a-z])fse([^a-z]|$)|shiksha|collegedunia|portal' },
  { id: 'OFFLINE_EVENTS', label: 'Offline / Events', re: 'expo|event|rocking|seminar|offline|camp|fair|newspaper|hoarding|pamphlet|exhibition' },
  { id: 'WEBSITE', label: 'Website / Organic', re: 'website|organic|seo|landing|web ?form|samyakinfotech|chatbot|investor self|(^|[^a-z])self([^a-z]|$)' }
];
const OTHER_BUCKET_V12146 = { id: 'OTHER', label: 'Telecalling / Other' };

const IN_STATE_CODES_V12146 = {
  'andhra pradesh': 'AP', 'arunachal pradesh': 'AR', assam: 'AS', bihar: 'BR', chhattisgarh: 'CG', goa: 'GA', gujarat: 'GJ',
  haryana: 'HR', 'himachal pradesh': 'HP', jharkhand: 'JH', karnataka: 'KA', kerala: 'KL', 'madhya pradesh': 'MP', maharashtra: 'MH',
  manipur: 'MN', meghalaya: 'ML', mizoram: 'MZ', nagaland: 'NL', odisha: 'OD', orissa: 'OD', punjab: 'PB', rajasthan: 'RJ', sikkim: 'SK',
  'tamil nadu': 'TN', telangana: 'TG', tripura: 'TR', 'uttar pradesh': 'UP', uttarakhand: 'UK', 'west bengal': 'WB', delhi: 'DL',
  'new delhi': 'DL', 'jammu and kashmir': 'JK', 'jammu & kashmir': 'JK', ladakh: 'LA', chandigarh: 'CH', puducherry: 'PY'
};

function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function digits(v) { return cleanStr(v).replace(/\D/g, ''); }
function mob10(v) { const d = digits(v); return d.length >= 10 ? d.slice(-10) : ''; }
function stripPrefix(name) { return cleanStr(name).replace(/^[A-Za-z]{1,4}\s*-\s*/, '').trim(); }
function istYmd(ms = Date.now()) { return new Date(Number(ms) + IST_MS).toISOString().slice(0, 10); }
function istMidnightIso(ms = Date.now()) { const ymd = istYmd(ms); const [y, m, d] = ymd.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d) - IST_MS).toISOString(); }
function maskMobile(m) { const d = mob10(m); return d ? `••••••${d.slice(-4)}` : ''; }
function isEnabled(env = process.env) { return cleanStr(env.SAMYAK_V12146_SALES_COCKPIT) !== '0'; }

// ============================================================================
// Track A — Owner Identity Resolver
// ============================================================================
/** Builds the lowercase alias set that identifies one person across owner_email / owner_name / created_by. */
function buildOwnerAliasesV12146({ email, rosterMember, staffRow } = {}) {
  const out = new Set();
  const add = (v) => { const s = cleanLow(v); if (s && s !== 'unassigned' && s.length >= 2) out.add(s); };
  const addName = (full) => {
    const f = cleanStr(full);
    if (!f) return;
    add(f);
    const short = stripPrefix(f);
    add(short);
    const first = cleanLow(short).split(/\s+/)[0];
    if (first && first.length >= 3) { add(first); add(`jp - ${first}`); }
  };
  add(email);
  if (rosterMember) {
    add(rosterMember.email);
    (rosterMember.aliases || []).forEach(add);
    addName(rosterMember.name);
  }
  if (staffRow) {
    add(staffRow.email);
    add(staffRow.staff_id);
    add(staffRow.emp_code);
    addName(staffRow.full_name);
  }
  return Array.from(out);
}

const IDENTITY_CACHE_V12146 = new Map();
async function resolveOwnerIdentityV12146(pool, email, deps = {}) {
  const em = cleanLow(email);
  if (!em) return { email: '', aliases: [], displayName: '' };
  const hit = IDENTITY_CACHE_V12146.get(em);
  if (hit && Date.now() - hit.at < (hit.ttl || 10 * 60 * 1000)) return hit.v;
  let roster = null;
  try {
    const v854 = deps.v854 || require('./samyak_v854_franchise_meritto_b2b_crm_engine');
    if (v854 && typeof v854.resolveStrictFiveRosterMemberV12126 === 'function') roster = v854.resolveStrictFiveRosterMemberV12126(em);
  } catch (_e) { roster = null; }
  let staffRow = null;
  let staffErrV12177 = false;
  if (hasPool(pool)) {
    try {
      const r = await pool.query(`/*q:identity*/ SELECT staff_id::text AS staff_id, emp_code, LOWER(email) AS email, full_name FROM staff_users WHERE LOWER(TRIM(email)) = $1 ORDER BY COALESCE(is_active, TRUE) DESC LIMIT 1`, [em]);
      staffRow = (r.rows && r.rows[0]) || null;
    } catch (_e) { staffRow = null; staffErrV12177 = true; }
  }
  const aliases = buildOwnerAliasesV12146({ email: em, rosterMember: roster, staffRow });
  const displayName = stripPrefix((roster && roster.name) || (staffRow && staffRow.full_name) || em.split('@')[0]);
  const v = { email: em, aliases, displayName, firstName: cleanStr(displayName).split(/\s+/)[0] || displayName };
  // v12.1.77: a staff lookup that failed under load is retried after 30 s, not pinned for 10 min (aliases stay complete).
  IDENTITY_CACHE_V12146.set(em, { at: Date.now(), ttl: staffErrV12177 ? 30 * 1000 : 10 * 60 * 1000, v });
  return v;
}

// ============================================================================
// Kind descriptors (SQL fragments are constants; every value is a bind parameter)
// ============================================================================
function franMerittoSql() {
  try { return require('./samyak_v12140_cross_view_ssot_engine').FRAN_MERITTO_SQL; } catch (_e) { return `COALESCE(is_canary,false) = false`; }
}
function stuMerittoSql() {
  try { return require('./samyak_v12140_cross_view_ssot_engine').STU_MERITTO_SQL; } catch (_e) { return `COALESCE(is_canary,false) = false`; }
}
const KINDS_V12146 = {
  franchise: {
    id: 'FRANCHISE',
    table: 'franchise_b2b_leads_v854',
    base: () => franMerittoSql(),
    active: `stage NOT IN ('Never','NumberIssue','Misrouted','DealDone')`,
    fuDate: `samyak_v12146_fu_date(next_follow_up)`,
    created: `COALESCE(assigned_at, created_at)`,
    createdSort: `created_at`, // v12.1.58: franchise lists order by the lead's own created_at (re-assignment never reshuffles)
    nameCol: `investor_name`, ownerCol: `owner_name`, cityCol: `city`,
    zeroTouch: `COALESCE(call_count,0) = 0`,
    hot: `(stage = 'HighInterest' OR COALESCE(proposal_sent_count,0) > 0 OR COALESCE(sub_stage,'') ~* '(proposal|negotiat|zoom|loi|visit|meeting)' OR UPPER(COALESCE(last_talked_temp,'')) IN ('HOT','WARM'))`,
    unassigned: `(COALESCE(TRIM(owner_email),'') = '' OR LOWER(TRIM(COALESCE(owner_name,''))) IN ('','unassigned'))`,
    // Aliases already carry both 'jp - komal rathore' and 'komal rathore' / 'komal' forms → no per-row regexp needed.
    ownerMatch: (p) => `(LOWER(TRIM(COALESCE(owner_email,''))) = ANY(${p}::text[]) OR LOWER(TRIM(COALESCE(owner_name,''))) = ANY(${p}::text[]))`,
    creatorMatch: (p) => `LOWER(TRIM(COALESCE(created_by,''))) = ANY(${p}::text[])`,
    sourceText: `LOWER(CONCAT_WS(' ', NULLIF(source,''), NULLIF(medium,''), CASE WHEN COALESCE(source,'') = '' THEN source_tabs END))`,
    connected: `(last_talked_at IS NOT NULL OR COALESCE(call_count,0) > 0)`,
    visited: `(COALESCE(zoom_scheduled_at::text,'') <> '' OR COALESCE(sub_stage,'') ~* '(zoom|visit|meeting|loi)' OR COALESCE(proposal_sent_count,0) > 0)`,
    converted: `(stage = 'DealDone' OR COALESCE(converted_deal_id,'') <> '')`,
    search: (pDig, pTxt) => `(mobile_10 LIKE ${pDig} OR COALESCE(alt_mobile,'') LIKE ${pDig} OR COALESCE(investor_name,'') ILIKE ${pTxt} OR COALESCE(lead_id,'') ILIKE ${pTxt} OR COALESCE(city,'') ILIKE ${pTxt} OR COALESCE(email,'') ILIKE ${pTxt} OR COALESCE(state,'') ILIKE ${pTxt} OR COALESCE(meritto_lead_id,'') ILIKE ${pTxt})`, // v12.1.58: + state + Meritto MID
    cols: `lead_id, investor_name, mobile_10, city, state, stage, sub_stage, source, owner_name, owner_email, next_follow_up, call_count, ai_score,
           created_at, assigned_at, updated_at, lead_date, proposal_sent_count, zoom_scheduled_at, budget_slab, occupation, how_soon, franchise_model,
           notes_summary, last_talked_by, last_talked_by_email, last_talked_at, last_talked_channel, last_talked_summary, last_talked_temp, first_response_at`
  },
  retail: {
    id: 'RETAIL',
    table: 'mumbai_leados_leads_v530',
    base: () => stuMerittoSql(),
    active: `COALESCE(stage,'') !~* '(convert|admission done|lost|not interested)' AND COALESCE(converted_enrol_id,'') = ''`,
    fuDate: `samyak_v12146_fu_date(next_followup_date)`,
    created: `created_at`,
    zeroTouch: `COALESCE(followup_count,0) = 0`,
    hot: `(COALESCE(stage,'') ~* '(hot|visit)' OR COALESCE(ai_score,0) >= 75 OR UPPER(COALESCE(last_talked_temp,'')) IN ('HOT','WARM'))`,
    unassigned: `(COALESCE(TRIM(owner_email),'') = '' AND LOWER(TRIM(COALESCE(counselor_name,''))) IN ('','branch counselor','unassigned'))`,
    ownerMatch: (p) => `(LOWER(TRIM(COALESCE(owner_email,''))) = ANY(${p}::text[]) OR LOWER(TRIM(COALESCE(counselor_name,''))) = ANY(${p}::text[]) OR LOWER(TRIM(regexp_replace(COALESCE(counselor_name,''), '^[A-Za-z]{1,4}\\s*-\\s*', ''))) = ANY(${p}::text[]) OR LOWER(TRIM(COALESCE(ivr_member_name,''))) = ANY(${p}::text[]))`,
    creatorMatch: () => `FALSE`,
    sourceText: `LOWER(CONCAT_WS(' ', NULLIF(primary_source,''), NULLIF(secondary_source,'')))`,
    connected: `(last_talked_at IS NOT NULL OR COALESCE(followup_count,0) > 0)`,
    visited: `(COALESCE(visited_date,'') <> '' OR COALESCE(stage,'') ~* 'visit' OR COALESCE(sub_stage,'') ~* 'visit')`,
    converted: `(COALESCE(converted_enrol_id,'') <> '' OR COALESCE(stage,'') ~* '(convert|admission done)')`,
    search: (pDig, pTxt) => `(mobile_10 LIKE ${pDig} OR COALESCE(student_name,'') ILIKE ${pTxt} OR COALESCE(lead_id,'') ILIKE ${pTxt} OR COALESCE(primary_course,'') ILIKE ${pTxt} OR COALESCE(branch_canon,'') ILIKE ${pTxt})`,
    cols: `lead_id, student_name, mobile_10, mobile_masked, branch_canon, is_brand_owned, stage, sub_stage, primary_source, primary_course, counselor_name,
           owner_email, next_followup_date, followup_count, ai_score, created_at, updated_at, created_at_ist, quoted_fee, visited_date, converted_enrol_id,
           city_or_pin, last_talked_by, last_talked_by_email, last_talked_at, last_talked_channel, last_talked_summary, last_talked_temp, first_response_at`
  }
};

function tierSqlV12146(K, pToday) {
  // Tier 0 = just added / assigned ≤ 30 min and untouched → never buried under overdue follow-ups ("appear on top immediately").
  return `(CASE WHEN last_talked_at IS NULL AND ${K.zeroTouch} AND ${K.created} >= NOW() - INTERVAL '30 minutes' THEN 0
     WHEN ${K.active} AND ${K.fuDate} <= ${pToday}::date THEN 1
     WHEN last_talked_at IS NULL AND ${K.zeroTouch} AND ${K.created} >= NOW() - INTERVAL '24 hours' THEN 2
     WHEN last_talked_at >= NOW() - INTERVAL '7 days' THEN 3
     WHEN ${K.hot} THEN 4 ELSE 5 END)`;
}
function mineSqlV12146(K, pAl) {
  return `(${K.ownerMatch(pAl)} OR (${K.unassigned} AND ${K.creatorMatch(pAl)}))`;
}
function viewSqlV12146(K, view, tierSql) {
  switch (view) {
    case 'MY_FOCUS': return `(${K.active} AND ${tierSql} <= 4)`;
    case 'LAST_7_DAYS': return `(${K.created} >= NOW() - INTERVAL '7 days')`;
    case 'RECENTLY_TALKED': return `(last_talked_at >= NOW() - INTERVAL '7 days')`;
    case 'HOT_AI': return `(${K.active} AND ${K.hot})`;
    case 'UNASSIGNED': return `(${K.active} AND ${K.unassigned})`;
    default: return 'TRUE';
  }
}
function orderSqlV12146(K, sort, mineSql, tierSql) {
  const recency = `COALESCE(last_talked_at, updated_at, created_at) DESC NULLS LAST, lead_id DESC`;
  switch (sort) {
    case 'NEWEST': return `${K.createdSort || K.created} DESC NULLS LAST, lead_id DESC`;
    case 'OLDEST': return `${K.createdSort || K.created} ASC NULLS LAST, lead_id ASC`;
    case 'NAME_AZ': return K.nameCol ? `LOWER(COALESCE(${K.nameCol},'')) ASC, lead_id DESC` : recency;
    case 'NAME_ZA': return K.nameCol ? `LOWER(COALESCE(${K.nameCol},'')) DESC, lead_id DESC` : recency;
    case 'STAGE': return `COALESCE(stage,'') ASC, ${K.createdSort || K.created} DESC NULLS LAST, lead_id DESC`;
    case 'OWNER': return K.ownerCol ? `LOWER(COALESCE(${K.ownerCol},'')) ASC, ${K.createdSort || K.created} DESC NULLS LAST, lead_id DESC` : recency;
    case 'CITY': return K.cityCol ? `LOWER(COALESCE(${K.cityCol},'')) ASC, ${K.createdSort || K.created} DESC NULLS LAST, lead_id DESC` : recency;
    case 'FOLLOWUP_DUE': return `${K.fuDate} ASC NULLS LAST, ${recency}`;
    case 'LATEST_TALKED': return `last_talked_at DESC NULLS LAST, ${recency}`;
    case 'AI_SCORE': return `COALESCE(ai_score,0) DESC, ${recency}`;
    default: return `(${mineSql}) DESC, ${tierSql} ASC, ${recency}`;
  }
}
function sourceBucketSqlV12146(K) {
  const whens = SOURCE_BUCKETS_V12146.map((b) => `WHEN ${K.sourceText} ~* '${b.re.replace(/'/g, "''")}' THEN '${b.id}'`).join(' ');
  return `(CASE ${whens} ELSE '${OTHER_BUCKET_V12146.id}' END)`;
}
function classifySourceV12146(text) {
  const t = cleanLow(text);
  for (const b of SOURCE_BUCKETS_V12146) if (new RegExp(b.re, 'i').test(t)) return b.id;
  return OTHER_BUCKET_V12146.id;
}
function sourceLabelV12146(id) {
  const b = SOURCE_BUCKETS_V12146.find((x) => x.id === id);
  return b ? b.label : OTHER_BUCKET_V12146.label;
}
function diagnoseSourceV12146(row, overallConvPct) {
  const total = num(row.total_leads);
  const conv = num(row.conversion_pct);
  const frt = row.avg_first_response_mins == null ? null : num(row.avg_first_response_mins);
  if (total < 5) return { code: 'LOW_VOLUME', badge: '⚪ Low Volume — Keep Watching' };
  if (num(row.converted_count) > 0 && conv >= Math.max(num(overallConvPct), 0.5)) return { code: 'HIGH_ROI', badge: '🟢 High ROI — Scale' };
  if (frt != null && frt > SPEED_BOTTLENECK_MINS_V12146) return { code: 'SPEED_BOTTLENECK', badge: `🟡 Speed Bottleneck (${Math.round(frt)} min first call)` };
  return { code: 'LOW_YIELD', badge: '🔴 Low Yield — Review Targeting' };
}

// ============================================================================
// Row presentation helpers (pure)
// ============================================================================
function fmtIstClock(ms) {
  const d = new Date(Number(ms) + IST_MS);
  let h = d.getUTCHours(); const m = d.getUTCMinutes();
  const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}
function lastTalkedBadgeV12146(lt, nowMs = Date.now()) {
  const atMs = lt && lt.at ? Date.parse(lt.at) : NaN;
  if (!lt || !Number.isFinite(atMs)) return '🆕 Not contacted yet';
  const ch = cleanLow(lt.channel);
  const icon = ch === 'ai_call' ? '🤖' : ch === 'whatsapp' ? '💬' : ch === 'note' ? '📝' : '📞';
  const who = ch === 'ai_call' ? 'AI Priya' : (cleanStr(stripPrefix(lt.by)).split(/\s+/)[0] || 'Team');
  const diffMin = Math.max(0, Math.round((nowMs - atMs) / 60000));
  let when;
  if (diffMin < 60) when = `${diffMin}m ago`;
  else if (diffMin < 180) when = `${Math.floor(diffMin / 60)}h ago`;
  else if (istYmd(atMs) === istYmd(nowMs)) when = `Today ${fmtIstClock(atMs)}`;
  else if (istYmd(atMs + 86400000) === istYmd(nowMs)) when = `Yesterday ${fmtIstClock(atMs)}`;
  else { const d = new Date(atMs + IST_MS); when = `${d.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]}`; }
  const temp = ch === 'ai_call' && cleanStr(lt.temp) ? ` • ${cleanStr(lt.temp).toUpperCase()}` : '';
  return `${icon} ${who}${temp} • ${when}`;
}
function temperatureV12146(kind, r, nowMs = Date.now()) {
  const st = cleanStr(r.stage);
  const t = cleanStr(r.last_talked_temp || r.lastTalkedTemp).toUpperCase();
  const created = Date.parse(r.assigned_at || r.created_at || '') || 0;
  if (kind === 'franchise') {
    if (t === 'HOT' || st === 'HighInterest') return { code: 'HOT', pill: '🔥 HOT' };
    if (t === 'WARM' || st === 'Interested' || st === 'Good Lead') return { code: 'WARM', pill: '🟡 WARM' };
    if (t === 'COLD' || ['Never', 'NumberIssue', 'Later', 'Average', 'NotPicked', 'Misrouted'].includes(st)) return { code: 'COLD', pill: '❄ COLD' };
  } else {
    if (t === 'HOT' || /hot|visit/i.test(st) || num(r.ai_score) >= 75) return { code: 'HOT', pill: '🔥 HOT' };
    if (t === 'WARM' || /contacted|fee/i.test(st)) return { code: 'WARM', pill: '🟡 WARM' };
    if (t === 'COLD' || /lost|not interested|cold|future/i.test(st)) return { code: 'COLD', pill: '❄ COLD' };
  }
  if (!created || nowMs - created < 7 * 86400000) return { code: 'NEW', pill: '🔵 NEW' };
  return { code: 'COLD', pill: '❄ COLD' };
}
function toIso(v) { if (!v) return ''; const d = new Date(v); return Number.isNaN(d.getTime()) ? '' : d.toISOString(); }
function presentRowV12146(kind, r, ctx = {}) {
  const lt = { by: r.last_talked_by, at: toIso(r.last_talked_at), channel: r.last_talked_channel, temp: r.last_talked_temp };
  const base = {
    leadId: r.lead_id,
    isMine: Boolean(r.is_mine),
    smartTier: r.smart_tier == null ? 5 : num(r.smart_tier),
    stage: r.stage || '',
    subStage: r.sub_stage || '',
    aiScore: num(r.ai_score),
    createdAt: toIso(r.created_at),
    updatedAt: toIso(r.updated_at),
    firstResponseAt: toIso(r.first_response_at),
    lastTalked: Object.assign({}, lt, { summary: r.last_talked_summary || '', email: r.last_talked_by_email || '' }),
    lastTalkedBadge: lastTalkedBadgeV12146(lt, ctx.nowMs),
    temperature: temperatureV12146(kind, r, ctx.nowMs)
  };
  if (kind === 'franchise') {
    return Object.assign(base, {
      name: r.investor_name || 'Franchise Prospect',
      mobile10: mob10(r.mobile_10),
      city: r.city || '', state: r.state || '', source: r.source || '',
      sourceBucket: classifySourceV12146(r.source),
      ownerName: r.owner_name || 'Unassigned', ownerEmail: r.owner_email || '',
      nextFollowUp: r.next_follow_up || '', callCount: num(r.call_count), fuStatus: r.fu_status_v12160 || '',
      assignedAt: toIso(r.assigned_at), budgetSlab: r.budget_slab || '', occupation: r.occupation || '',
      howSoon: r.how_soon || '', franchiseModel: r.franchise_model || '', notesSummary: cleanStr(r.notes_summary).slice(0, 200)
    });
  }
  return Object.assign(base, {
    name: r.student_name || 'Prospect',
    mobileMasked: r.mobile_masked || maskMobile(r.mobile_10),
    mobile10: ctx.revealMobile ? mob10(r.mobile_10) : '',
    branch: r.branch_canon || '', isBrandOwned: Boolean(r.is_brand_owned),
    source: r.primary_source || '', sourceBucket: classifySourceV12146(r.primary_source),
    course: r.primary_course || '', counselor: r.counselor_name || '', ownerEmail: r.owner_email || '',
    nextFollowUp: r.next_followup_date || '', followupCount: num(r.followup_count), quotedFeeRs: num(r.quoted_fee),
    visitedDate: r.visited_date || '', cityOrPin: r.city_or_pin || ''
  });
}
function pageMathV12146(total, page, pageSize, shown) {
  const t = Math.max(0, num(total));
  const totalPages = Math.max(1, Math.ceil(t / pageSize));
  const p = Math.min(Math.max(1, page), totalPages);
  const from = t === 0 ? 0 : (p - 1) * pageSize + 1;
  const to = t === 0 ? 0 : Math.min(t, (p - 1) * pageSize + (shown == null ? pageSize : shown));
  return { page: p, pageSize, totalPages, totalMatched: t, showingFrom: from, showingTo: to, showingLabel: `Showing ${from}–${to} of ${t.toLocaleString('en-IN')}` };
}
function parsePageSizeV12146(v) { const n = parseInt(v, 10); return PAGE_SIZES_V12146.includes(n) ? n : DEFAULT_PAGE_SIZE_V12146; }

// ============================================================================
// Viewer + scope (fail-closed)
// ============================================================================
function classifyViewerV12146(req, deps) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const asEmail = cleanLow(req.headers && req.headers['x-samyak-user']) || real;
  try {
    const v = deps.samyakV700 && deps.samyakV700.classifyViewerAccessV700(asEmail, '', real);
    return v && cleanLow(v.email || asEmail) ? Object.assign({}, v, { email: cleanLow(v.email || asEmail), realEmail: real }) : null;
  } catch (_e) { return null; }
}
function franchiseAclV12146(viewer, deps) {
  try {
    const v854 = deps.v854 || require('./samyak_v854_franchise_meritto_b2b_crm_engine');
    return v854.resolveFranchiseB2bAclV854(viewer) || { allowed: false };
  } catch (_e) { return { allowed: false }; }
}
/** Retail / Students branch scope: null = all branches (HO), [] = nothing, [..] = allowed branch names (lowercase). */
function retailScopeV12146(viewer) {
  if (!viewer) return { ok: false };
  const isCmd = Boolean(viewer.isEffectiveCmd);
  const isHo = Boolean(isCmd || viewer.isSubAdmin || viewer.isRealAuthSubAdmin);
  const canSeeAll = Boolean(isHo || (viewer.canViewAllBranches && !viewer.isPartner));
  const allowed = (Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : []).map(cleanLow).filter((b) => b && b !== 'all');
  if (canSeeAll) return { ok: true, isCmd, isHo, canSeeAll: true, isPartner: false, allowed: null };
  if (viewer.isFranchiseTeam && !allowed.length) return { ok: false, code: 'FRANCHISE_TEAM_RETAIL_ISOLATED' };
  if (!allowed.length) return { ok: false, code: 'NO_BRANCH_SCOPE' };
  return { ok: true, isCmd: false, isHo: false, canSeeAll: false, isPartner: Boolean(viewer.isPartner), allowed };
}
function brandOwnedListV12146() {
  try { return require('./samyak_v12129_leads_partners_onboarding_letters_engine').CANONICAL_BRAND_OWNED_27_LIST.map(cleanLow); } catch (_e) { return []; }
}

/**
 * Builds base scope conditions (RBAC) + identity for a leads kind. Returns { deny } on refusal.
 * Franchise: BDM (Karan / Gautam / Shilpa) → own + unassigned unless a ≥ 6-digit mobile search (override).
 * Retail: allowed branches only unless HO; HO may pick BRAND_OWNED_27 / PARTNER_148 / one branch.
 */
async function buildScopeV12146(kindKey, req, deps, pool) {
  const viewer = classifyViewerV12146(req, deps);
  if (!viewer) return { deny: { status: 401, code: 'AUTH_REQUIRED_V12146', error: 'Sign in required.' } };
  const K = KINDS_V12146[kindKey];
  if (!K) return { deny: { status: 404, code: 'UNKNOWN_KIND_V12146', error: 'Unknown leads kind.' } };
  const identity = await resolveOwnerIdentityV12146(pool, viewer.email, deps);
  const conds = [K.base()];
  const params = [];
  const add = (v) => { params.push(v); return `$${params.length}`; };
  const pAl = add(identity.aliases.length ? identity.aliases : [viewer.email]);
  conds.push(`cardinality(${pAl}::text[]) >= 0`); // keeps $1 typed in COUNT / funnel queries that never reference it
  const qRaw = cleanLow(req.query && req.query.q).slice(0, 80);
  const qDig = digits(qRaw).replace(/^91(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, '');
  const mobileOverride = qDig.length >= 6;
  let acl = null; let scope = null;
  if (kindKey === 'franchise') {
    acl = franchiseAclV12146(viewer, deps);
    if (!acl.allowed) return { deny: { status: 403, code: 'NON_FRANCHISE_TEAM_B2B_ISOLATED', error: 'Franchise B2B Leads are restricted to the Franchise Team (Dev, Komal, Karan, Gautam, Shilpa) and CMD.' } };
    if (!acl.canViewAllOwners && !mobileOverride) conds.push(`(${K.unassigned} OR ${K.ownerMatch(pAl)})`);
  } else {
    scope = retailScopeV12146(viewer);
    if (!scope.ok) return { deny: { status: 403, code: scope.code || 'RETAIL_SCOPE_DENIED_V12146', error: 'Student Leads are limited to your own branch scope.' } };
    if (!scope.canSeeAll) {
      conds.push(`LOWER(TRIM(COALESCE(branch_canon,''))) = ANY(${add(scope.allowed)}::text[])`);
    } else {
      const br = cleanStr(req.query && req.query.branch) || 'ALL';
      const bo = brandOwnedListV12146();
      if (br === 'BRAND_OWNED_27' && bo.length) conds.push(`LOWER(TRIM(COALESCE(branch_canon,''))) = ANY(${add(bo)}::text[])`);
      else if (br === 'PARTNER_148' && bo.length) conds.push(`NOT (LOWER(TRIM(COALESCE(branch_canon,''))) = ANY(${add(bo)}::text[]))`);
      else if (br !== 'ALL') conds.push(`LOWER(TRIM(COALESCE(branch_canon,''))) = ${add(cleanLow(br))}`);
    }
  }
  return { viewer, identity, K, conds, params, add, pAl, acl, scope, qRaw, qDig, mobileOverride };
}

/** v12.1.59: ?stages=New,Interested → ['New','Interested'] (max 20, 48 chars each). */
function parseStagesV12159(raw) {
  const list = Array.isArray(raw) ? raw : cleanStr(raw).split(',');
  return Array.from(new Set(list.map((x) => cleanStr(x).slice(0, 48)).filter((x) => x.length > 0))).slice(0, 20);
}
function notProvisioned(e) { return e && ['42703', '42P01', '42883'].includes(e.code); }
function wrap(fn) {
  return async (req, res) => {
    res.setHeader('Cache-Control', 'private, no-store');
    if (!isEnabled()) return res.status(503).json({ ok: false, code: 'SALES_COCKPIT_DISABLED_V12146', error: 'Sales Cockpit is switched off.' });
    try { return await fn(req, res); } catch (e) {
      if (notProvisioned(e)) return res.status(503).json({ ok: false, code: 'SALES_COCKPIT_NOT_PROVISIONED', error: 'v12.1.46 migration not applied yet — classic view stays active.' });
      // v12.1.68: pool timeouts carry no SQLSTATE — name the kind (never values) so a busy pool shows in the logs.
      // v12.1.69: the index.js pool guard (PG_POOL_FAST_GUARD_V983_<ms>MS) was logged as 'n/a' — it is a query timeout too.
      const msgV12169 = String(e && e.message);
      const guardMsV12169 = (msgV12169.match(/PG_POOL_FAST_GUARD_V983_(\d+)MS/) || [])[1];
      const kindV12168 = (e && e.code)
        || (/timeout exceeded when trying to connect/i.test(msgV12169) ? 'POOL_CONNECT_TIMEOUT'
          : guardMsV12169 ? `QUERY_TIMEOUT_${guardMsV12169}MS`
            : /Query read timeout|statement timeout/i.test(msgV12169) ? 'QUERY_TIMEOUT' : 'n/a');
      console.error('[v12146] route error code:', kindV12168, req.method, req.route && req.route.path); // SQLSTATE / kind only — never values
      return res.status(500).json({ ok: false, error: 'Sales Cockpit error.' });
    }
  };
}
function deny(res, d) { return res.status(d.status).json({ ok: false, code: d.code, error: d.error }); }

// ============================================================================
// v12.1.72 (Gate 191): cold-start hardening for the CRM list pages
// 17-Dec-2026 19:00:51 IST (00411-5tc): the first /api/v12146/leads/franchise/page on a fresh instance answered 500
// (QUERY_TIMEOUT_5000MS) 18 s after listen while boot jobs (revenue parity cycle 22.6 s, franchise hydration) held the
// pool. Warm, the same queries take 0.2–0.4 s on 8.3k rows — an index would not help; contention does.
// ============================================================================
const COLD_START_WINDOW_S_V12172 = 180;
/** Pure — true for the pool guard / connect timeouts that a fresh instance hits under boot contention (never SQL errors). */
function isColdStartTimeoutV12172(e) {
  const m = String(e && e.message);
  return !(e && e.code) && (/PG_POOL_FAST_GUARD_V983_\d+MS/.test(m) || /timeout exceeded when trying to connect/i.test(m));
}
/** Idempotent reads only: one retry after 400 ms when a guard timeout hits inside the cold-start window. */
async function readWithColdStartRetryV12172(fn, opts = {}) {
  const uptimeS = typeof opts.uptimeS === 'number' ? opts.uptimeS : process.uptime();
  try { return await fn(); } catch (e) {
    if (!isColdStartTimeoutV12172(e) || uptimeS > COLD_START_WINDOW_S_V12172) throw e;
    await new Promise((r) => setTimeout(r, typeof opts.delayMs === 'number' ? opts.delayMs : 400));
    console.warn('[v12.1.72] cold-start retry', opts.tag || 'read'); // kind only — never values
    return fn();
  }
}
/** Pre-open a few pool connections and touch the franchise list path once, so the first user hit is warm. */
async function warmSalesCockpitPoolV12172(p, opts = {}) {
  if (!hasPool(p)) return { ok: false, skipped: 'no-pool' };
  const t0 = Date.now();
  const n = Math.max(1, Math.min(6, opts.connections || 4));
  const clients = [];
  try {
    if (typeof p.connect === 'function') {
      for (const c of await Promise.allSettled(Array.from({ length: n }, () => p.connect()))) if (c.status === 'fulfilled') clients.push(c.value);
    }
    await p.query(`/*q:warm-v12172*/ /* samyak:heavy-read */ SELECT COUNT(*)::int AS n FROM franchise_b2b_leads_v854`);
    await p.query(`/*q:warm-v12172*/ /* samyak:heavy-read */ SELECT lead_id FROM franchise_b2b_leads_v854 ORDER BY created_at DESC NULLS LAST LIMIT 25`);
    return { ok: true, connections: clients.length, ms: Date.now() - t0 };
  } catch (e) {
    return { ok: false, kind: (e && e.code) || 'n/a', ms: Date.now() - t0 };
  } finally {
    for (const c of clients) { try { c.release(); } catch (_e) {} }
  }
}

// ============================================================================
// v12.1.77 S-perf (Gate 195 W): CRM list + conversion reads stay up when the database is busy.
// 18-Dec-2026: /api/v12146/leads/franchise/page answered 500 ×9 (QUERY_TIMEOUT / POOL_CONNECT_TIMEOUT /
// PG_POOL_FAST_GUARD) and /api/v12166/sales/conversion 500 ×5 (9–22 s). EXPLAIN (plans only): every one of these
// reads is a single Seq Scan of franchise_b2b_leads_v854 (2 840 pages, 8.3k rows; the base filter keeps 99 % of rows,
// the 30-day window 82 %), cost 3.0k–4.7k — tens of ms when the database is free. No index changes that plan. The time
// went on waiting: four identical page loads inside 2 s each ran count + rows + view counts (3 full scans on 2 pooled
// connections), and a read the pool guard had given up on (6.5 s) kept running on the server until statement_timeout
// (10 s), holding its connection while the next requests queued for one (POOL_CONNECT_TIMEOUT).
//  1. Identical reads already in flight are shared (same SQL scope + params → same rows; RBAC is inside the key).
//  2. Badge counts (6 smart views + mine) are cached 15 s; conversion counts 60 s. Lists are never served from cache
//     while the database answers — only…
//  3. …when a read fails with a busy / timeout error: the last good answer for exactly that key (≤ 10 min list /
//     counts, ≤ 30 min conversion) is returned with stale: true instead of a 500. SQL errors still surface.
//  4. Each read runs in a READ ONLY transaction with SET LOCAL statement_timeout 6 s (under the 6.5 s guard), so the
//     server cancels a slow read and frees the connection. Kill switch SAMYAK_V12177_READ_TX=0 → plain pool.query.
// ============================================================================
const READ_TX_TIMEOUT_MS_V12177 = 6000;
const LIST_CACHE_V12177 = Object.freeze({ freshMs: 0, joinMs: 2500, staleMs: 10 * 60 * 1000, max: 40 });
const VIEWS_CACHE_V12177 = Object.freeze({ freshMs: 15 * 1000, joinMs: 2500, staleMs: 10 * 60 * 1000, max: 200 });
const CONV_CACHE_V12177 = Object.freeze({ freshMs: 60 * 1000, joinMs: 2500, staleMs: 30 * 60 * 1000, max: 100 });
function readTxEnabledV12177(env = process.env) { return cleanStr(env.SAMYAK_V12177_READ_TX) !== '0'; }
/** Pure — busy / timeout errors only (pool guard, pool connect, pg query_timeout, statement timeout 57014). Never SQL errors. */
function isDbBusyErrorV12177(e) {
  if (!e) return false;
  if (e.code === '57014') return true;
  if (e.code) return false;
  return /PG_POOL_FAST_GUARD_V983_\d+MS|timeout exceeded when trying to connect|Query read timeout|statement timeout|Connection terminated due to connection timeout/i.test(String(e.message));
}
/** Runs fn(db) on one pooled client inside BEGIN READ ONLY + SET LOCAL statement_timeout; plain pool when no connect(). */
async function withReadTxV12177(pool, timeoutMs, fn) {
  if (!hasPool(pool) || typeof pool.connect !== 'function' || !readTxEnabledV12177()) return fn(pool);
  const ms = Math.max(500, Math.min(20000, Math.round(Number(timeoutMs) || READ_TX_TIMEOUT_MS_V12177)));
  const client = await pool.connect();
  let discard = false;
  try {
    await client.query('BEGIN READ ONLY');
    await client.query(`SET LOCAL statement_timeout = ${ms}`);
    const out = await fn({ query: (text, values) => client.query(text, values) });
    await client.query('COMMIT');
    return out;
  } catch (e) {
    try { await client.query('ROLLBACK'); } catch (_e) { discard = true; }
    throw e;
  } finally {
    try { client.release(discard ? true : undefined); } catch (_e) { /* already released */ }
  }
}
const READ_CACHE_V12177 = new WeakMap(); // pool → tag → { inflight, good } (one pool in production; tests get their own)
const READ_CACHE_NOPOOL_V12177 = new Map();
function readCacheOfV12177(pool, tag) {
  let byTag = READ_CACHE_NOPOOL_V12177;
  if (pool && typeof pool === 'object') {
    byTag = READ_CACHE_V12177.get(pool);
    if (!byTag) { byTag = new Map(); READ_CACHE_V12177.set(pool, byTag); }
  }
  const ns = cleanStr(tag) || 'read';
  let c = byTag.get(ns);
  if (!c) { c = { inflight: new Map(), good: new Map() }; byTag.set(ns, c); } // each tag keeps its own size cap
  return c;
}
/** Stable key for a read: the SQL scope + bound params (+ options) — so two viewers share only identical answers. */
function cacheKeyV12177(parts) { return crypto.createHash('sha1').update(JSON.stringify(parts)).digest('hex'); }
/**
 * Shared read: fresh cache (freshMs) → join an identical in-flight read (≤ joinMs old) → run fn().
 * Busy / timeout failure → last good answer for the same key (≤ staleMs) as { stale: true, ageMs }. Otherwise throws.
 */
async function cachedReadV12177(pool, key, fn, opts = {}) {
  const now = typeof opts.now === 'function' ? opts.now : Date.now;
  const C = readCacheOfV12177(pool, opts.tag);
  const freshMs = Number(opts.freshMs) || 0;
  const joinMs = opts.joinMs == null ? 2500 : Number(opts.joinMs);
  const staleMs = opts.staleMs == null ? 10 * 60 * 1000 : Number(opts.staleMs);
  const max = Math.max(1, Number(opts.max) || 50);
  const t = now();
  const good = C.good.get(key);
  if (freshMs > 0 && good && t - good.at >= 0 && t - good.at < freshMs) return { value: good.value, stale: false, cached: true, ageMs: t - good.at };
  const fl = C.inflight.get(key);
  let rec = fl && t - fl.at >= 0 && t - fl.at < joinMs ? fl : null;
  const shared = Boolean(rec);
  if (!rec) {
    rec = { at: t, p: Promise.resolve().then(fn) };
    const mine = rec;
    C.inflight.set(key, rec);
    rec.p.then((value) => {
      C.good.delete(key);
      C.good.set(key, { at: now(), value });
      while (C.good.size > max) C.good.delete(C.good.keys().next().value);
    }, () => {}).then(() => { if (C.inflight.get(key) === mine) C.inflight.delete(key); });
  }
  try {
    return { value: await rec.p, stale: false, shared };
  } catch (e) {
    const g = C.good.get(key);
    const age = g ? now() - g.at : Infinity;
    if (isDbBusyErrorV12177(e) && g && age >= 0 && age <= staleMs) {
      console.warn('[v12.1.77] busy database — served the last good answer', opts.tag || 'read', Math.round(age / 1000) + 's'); // kind only — never values
      return { value: g.value, stale: true, shared, ageMs: age };
    }
    throw e;
  }
}

// ============================================================================
// Core list query (shared by franchise + retail)
// ============================================================================
/** v12.1.77: count + rows share one READ ONLY transaction (one pooled connection, server-side 6 s statement timeout). */
async function listLeadsV12146(pool, kindKey, S, opts) {
  return withReadTxV12177(pool, READ_TX_TIMEOUT_MS_V12177, (db) => listLeadsOnceV12146(db, kindKey, S, opts));
}
async function listLeadsOnceV12146(pool, kindKey, S, opts) {
  const { K } = S;
  const conds = S.conds.slice();
  const params = S.params.slice();
  const add = (v) => { params.push(v); return `$${params.length}`; };
  const pToday = add(istYmd(opts.nowMs));
  conds.push(`${pToday}::date IS NOT NULL`);
  const tier = tierSqlV12146(K, pToday);
  const mine = mineSqlV12146(K, S.pAl);
  if (opts.onlyMe) conds.push(mine);
  // v12.1.58 (Gate 177): ANY franchise search scans 100% of the table (never capped to the active smart view / loaded page).
  const v60Active = Boolean(kindKey === 'franchise' && opts.v60 && opts.v60.active); // v12.1.60: the 4-filter strip scans 100% of the scope
  const view = (S.mobileOverride || v60Active || (kindKey === 'franchise' && S.qRaw)) ? 'ALL' : opts.view;
  conds.push(viewSqlV12146(K, view, tier));
  if (opts.sourceBucket) conds.push(`${sourceBucketSqlV12146(K)} = ${add(opts.sourceBucket)}`);
  // v12.1.59 (Gate 178, Franchise R93): multi-stage filter — 2+ stages at once, same RBAC scope and full-DB search.
  if (kindKey === 'franchise' && Array.isArray(opts.stages) && opts.stages.length) conds.push(`COALESCE(stage,'') = ANY(${add(opts.stages)}::text[])`);
  // v12.1.59 (Franchise R90): registration-date range (IST calendar days, inclusive) on the lead's own created_at.
  if (kindKey === 'franchise' && opts.createdFrom) conds.push(`(created_at AT TIME ZONE 'Asia/Kolkata')::date >= ${add(opts.createdFrom)}::date`);
  if (kindKey === 'franchise' && opts.createdTo) conds.push(`(created_at AT TIME ZONE 'Asia/Kolkata')::date <= ${add(opts.createdTo)}::date`);
  // v12.1.60 (Gate 179): mandatory 4 filters + Smart Filter facets — owners / temps / sources / follow-up / Bolna / city / state /
  // last talked by / call count. Applied INSIDE the RBAC scope above (BDMs still see own + unassigned only).
  if (kindKey === 'franchise' && opts.v60 && opts.v60.active) {
    try { for (const c of require('./samyak_v12160_release_engine').franchiseFilterSqlV12160(K, add, opts.v60)) conds.push(c); } catch (_e) { /* v12160 unavailable → unfiltered */ }
  }
  if (S.qRaw) {
    // v12.1.60 (Gate 179): a short / digit-less query binds SQL NULL (LIKE NULL never matches). The old '\u0000' sentinel made
    // PostgreSQL reject the whole query with SQLSTATE 22021 (NUL byte in text) → 500 on q=7 / q=70 (live 00729-geb, 16-Dec-2026).
    const pDig = add(S.qDig.length >= 4 ? `%${S.qDig}%` : null);
    const pTxt = add(`%${S.qRaw}%`);
    conds.push(K.search(pDig, pTxt));
  }
  const where = conds.join(' AND ');
  const t0 = Date.now();
  const cnt = await pool.query(`/*q:list-count*/ /* samyak:heavy-read */ SELECT COUNT(*)::int AS n FROM ${K.table} WHERE ${where}`, params);
  const total = num(cnt.rows && cnt.rows[0] && cnt.rows[0].n);
  const pm = pageMathV12146(total, opts.page, opts.pageSize);
  const pLim = add(opts.pageSize);
  const pOff = add((pm.page - 1) * opts.pageSize);
  // v12.1.60: franchise rows carry the server-computed follow-up status (OVERDUE / TODAY / UPCOMING / NOT_CONTACTED / NONE) for the colour pill.
  let fuCol = '';
  if (kindKey === 'franchise') { try { fuCol = `, ${require('./samyak_v12160_release_engine').FR_FU_SQL_V12160} AS fu_status_v12160`; } catch (_e) { fuCol = ''; } }
  const rows = await pool.query(`/*q:list-rows*/ /* samyak:heavy-read */ SELECT ${K.cols}, ${mine} AS is_mine, ${tier} AS smart_tier${fuCol} FROM ${K.table} WHERE ${where}
     ORDER BY ${orderSqlV12146(K, opts.sort, mine, tier)} LIMIT ${pLim} OFFSET ${pOff}`, params);
  const items = (rows.rows || []).map((r) => presentRowV12146(kindKey, r, { nowMs: opts.nowMs, revealMobile: opts.revealMobile }));
  return { items, pagination: pageMathV12146(total, pm.page, opts.pageSize, items.length), view, queryMs: Date.now() - t0 };
}

async function viewCountsV12146(pool, S, opts) {
  return withReadTxV12177(pool, READ_TX_TIMEOUT_MS_V12177, (db) => viewCountsOnceV12146(db, S, opts));
}
async function viewCountsOnceV12146(pool, S, opts) {
  const { K } = S;
  const conds = S.conds.slice();
  const params = S.params.slice();
  const add = (v) => { params.push(v); return `$${params.length}`; };
  const pToday = add(istYmd(opts.nowMs));
  const tier = tierSqlV12146(K, pToday);
  const mine = mineSqlV12146(K, S.pAl);
  if (opts.onlyMe) conds.push(mine);
  const sel = SMART_VIEWS_V12146.map((v) => `COUNT(*) FILTER (WHERE ${viewSqlV12146(K, v.id, tier)})::int AS "${v.id}"`).join(', ');
  const r = await pool.query(`/*q:view-counts*/ /* samyak:heavy-read */ SELECT ${sel}, COUNT(*) FILTER (WHERE ${mine})::int AS "MINE" FROM ${K.table} WHERE ${conds.join(' AND ')}`, params);
  const row = (r.rows && r.rows[0]) || {};
  return { views: SMART_VIEWS_V12146.map((v) => ({ id: v.id, label: v.label, count: num(row[v.id]) })), mineCount: num(row.MINE) };
}

// ============================================================================
// Track D — territory intel, benchmark, course pitch, enrichment (Tier 1)
// ============================================================================
let CITY_CAP_V12146 = null;
function cityCapacityV12146() {
  if (CITY_CAP_V12146) return CITY_CAP_V12146;
  CITY_CAP_V12146 = new Map();
  try {
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_franchise_meritto_b2b_v854.json'), 'utf8'));
    for (const c of (d.cityCapacity || [])) CITY_CAP_V12146.set(cleanLow(c.city), c);
  } catch (_e) { /* seed optional */ }
  return CITY_CAP_V12146;
}
function populationTierV12146(pop) {
  const p = num(pop);
  if (!p) return 'UNKNOWN';
  if (p >= 4000000) return 'METRO';
  if (p >= 1000000) return 'TIER_1';
  if (p >= 300000) return 'TIER_2';
  return 'TIER_3';
}
function haversineKmV12146(a, b) {
  if (!a || !b || !Number.isFinite(+a.lat) || !Number.isFinite(+b.lat)) return null;
  const R = 6371; const toR = (x) => (Number(x) * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat); const dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}

async function territoryIntelV12146(pool, city, state) {
  const c = cleanLow(city);
  const stCode = IN_STATE_CODES_V12146[cleanLow(state)] || '';
  const cap = cityCapacityV12146().get(c) || null;
  const out = { city: cleanStr(city), state: cleanStr(state), status: 'UNKNOWN', badge: '⚪ City not captured yet', inCityCount: 0, inCityAreas: [], nearestInState: [], distanceKm: null, distanceNote: '', capacity: cap ? { population: cap.population, possibleBranches: cap.possibleBranches, openSlots: cap.openSlots } : null, populationTier: populationTierV12146(cap && cap.population) };
  if (!c || c.length < 3 || /not available|n\/a/.test(c)) return out;
  const r = await pool.query(`/*q:territory*/ SELECT b.branch_name, g.lat, g.lng
       FROM branches b
       LEFT JOIN LATERAL (SELECT lat, lng FROM pulse_geofences g WHERE COALESCE(g.active, TRUE) AND LOWER(TRIM(g.branch)) = LOWER(TRIM(b.branch_name)) LIMIT 1) g ON TRUE
      WHERE COALESCE(b.is_active, TRUE) AND (position($1 IN LOWER(b.branch_name)) > 0 OR ($2 <> '' AND split_part(b.branch_name, ' - ', 1) = $2))
      LIMIT 60`, [c, stCode]).catch(() => ({ rows: [] }));
  const inCity = []; const inState = [];
  for (const row of (r.rows || [])) {
    const parts = cleanStr(row.branch_name).split(' - ');
    const area = parts.length >= 3 ? parts.slice(2).join(' - ') : cleanStr(row.branch_name);
    const rec = { area, cityPart: cleanStr(parts[1] || ''), lat: row.lat == null ? null : Number(row.lat), lng: row.lng == null ? null : Number(row.lng) };
    if (cleanLow(row.branch_name).includes(c)) inCity.push(rec); else inState.push(rec);
  }
  out.inCityCount = inCity.length;
  out.inCityAreas = inCity.map((x) => x.area).slice(0, 8);
  if (inCity.length > 0) {
    out.status = 'EXISTING_PRESENCE';
    out.distanceKm = 0;
    out.distanceNote = 'Same city';
    out.badge = `🟡 Existing Presence — ${inCity.length} Samyak centre${inCity.length > 1 ? 's' : ''} in ${cleanStr(city)} (0 km, same city)`;
  } else {
    out.status = 'OPEN_TERRITORY';
    const near = inState.slice(0, 5).map((x) => x.cityPart || x.area);
    out.nearestInState = Array.from(new Set(near));
    out.distanceNote = 'Lead has no geo-coordinates — nearest presence shown by state';
    out.badge = `🟢 Open Territory — no Samyak centre in ${cleanStr(city)}${out.nearestInState.length ? ` (nearest in state: ${out.nearestInState.slice(0, 3).join(', ')})` : ''}`;
  }
  return out;
}

const BENCH_CACHE_V12146 = { at: 0, byTier: null };
async function partnerBenchmarkV12146(pool, tier) {
  if (!BENCH_CACHE_V12146.byTier || Date.now() - BENCH_CACHE_V12146.at > 6 * 3600 * 1000) {
    const r = await pool.query(`/*q:benchmark*/ SELECT LOWER(TRIM(split_part(b.branch_name, ' - ', 2))) AS city, b.branch_code,
         COUNT(a.enrollment_id) FILTER (WHERE a.admission_date >= CURRENT_DATE - INTERVAL '180 days')::int AS adm_180d
       FROM branches b LEFT JOIN admissions a ON a.branch_code = b.branch_code
      WHERE b.ownership_group = 'Partner' AND COALESCE(b.is_active, TRUE)
      GROUP BY 1, 2`).catch(() => ({ rows: [] }));
    const caps = cityCapacityV12146();
    const byTier = {};
    for (const row of (r.rows || [])) {
      const t = populationTierV12146(caps.get(row.city) && caps.get(row.city).population);
      if (t === 'UNKNOWN') continue;
      (byTier[t] = byTier[t] || []).push(num(row.adm_180d) / 6);
    }
    BENCH_CACHE_V12146.byTier = byTier; BENCH_CACHE_V12146.at = Date.now();
  }
  const arr = (BENCH_CACHE_V12146.byTier[tier] || []).slice().sort((a, b) => a - b);
  if (arr.length < 3) return { tier, centres: arr.length, note: 'Not enough similar-tier partner centres for an anonymous benchmark (min 3).' };
  const avg = arr.reduce((s, x) => s + x, 0) / arr.length;
  const med = arr[Math.floor(arr.length / 2)];
  return { tier, centres: arr.length, avgAdmissionsPerMonth: Math.round(avg * 10) / 10, medianAdmissionsPerMonth: Math.round(med * 10) / 10, note: 'Anonymous: no partner or branch names are disclosed.' };
}

function icebreakerFranchiseV12146(lead, terr) {
  const first = cleanStr(lead.investor_name).split(/\s+/)[0] || 'Sir/Ma\'am';
  const city = cleanStr(lead.city) || 'aapke sheher';
  const terrLine = terr && terr.status === 'OPEN_TERRITORY'
    ? `${city} mein abhi Samyak ka koi centre nahi hai — aap wahan pehle partner ban sakte hain`
    : terr && terr.inCityCount > 0 ? `${city} mein ${terr.inCityCount} Samyak centre already chal rahe hain, brand demand proven hai` : `${city} ke liye territory check ready hai`;
  const budget = cleanStr(lead.budget_slab) ? ` Aapka ${cleanStr(lead.budget_slab)} budget dekh ke best model suggest karta/karti hoon.` : '';
  return `Namaste ${first} ji! ${terrLine}.${budget}`;
}
function waTemplatesV12146(kind, ctx) {
  const first = cleanStr(ctx.name).split(/\s+/)[0] || 'ji';
  const mapQ = encodeURIComponent(`Samyak ${ctx.branch || ctx.city || 'Computer Classes'}`);
  const maps = `https://www.google.com/maps/search/?api=1&query=${mapQ}`;
  if (kind === 'franchise') {
    return [
      { id: 'BROCHURE', label: '📄 Brochure', hinglish: `Namaste ${first} ji, Samyak franchise ka brochure share kar rahe hain — models, investment aur support details isme hain. Koi bhi sawaal ho to ${FRANCHISE_PHONE_V12146} par call karein.`, english: `Hello ${first}, sharing the Samyak franchise brochure with models, investment and support details. Call ${FRANCHISE_PHONE_V12146} for any questions.` },
      { id: 'MAPS_PIN', label: '📍 Branch Maps Pin', hinglish: `${first} ji, hamare nearest running centre ka location: ${maps}`, english: `${first}, here is the location of our nearest running centre: ${maps}` },
      { id: 'FEE', label: '💰 Investment & Model', hinglish: `${first} ji, aapke budget ke hisaab se franchise model aur investment breakup bhej rahe hain. Detail discussion ke liye ${FRANCHISE_PHONE_V12146}.`, english: `${first}, sending the franchise model and investment breakup for your budget. For a detailed discussion call ${FRANCHISE_PHONE_V12146}.` },
      { id: 'VISIT_CONFIRM', label: '✅ Meeting Confirmation', hinglish: `${first} ji, aapki Samyak franchise meeting confirm hai${ctx.when ? ` — ${ctx.when}` : ''}. Milte hain!`, english: `${first}, your Samyak franchise meeting is confirmed${ctx.when ? ` for ${ctx.when}` : ''}. See you!` }
    ];
  }
  return [
    { id: 'BROCHURE', label: '📄 Brochure', hinglish: `Namaste ${first}! ${ctx.course || 'Course'} ka brochure share kar rahe hain. 1-on-1 Expert Career Consultation ke liye ${RETAIL_PHONE_V12146} par call karein.`, english: `Hello ${first}! Sharing the ${ctx.course || 'course'} brochure. Call ${RETAIL_PHONE_V12146} to book your 1-on-1 Expert Career Consultation.` },
    { id: 'MAPS_PIN', label: '📍 Branch Maps Pin', hinglish: `${first}, Samyak ${ctx.branch || ''} branch ka location: ${maps}`, english: `${first}, location of Samyak ${ctx.branch || ''}: ${maps}` },
    { id: 'FEE', label: '💰 Fee / Scholarship', hinglish: `${first}, ${ctx.course || 'course'} ki fee aur scholarship options ki detail ${RETAIL_PHONE_V12146} par ya branch visit par milegi.`, english: `${first}, fee and scholarship options for ${ctx.course || 'the course'} are available on ${RETAIL_PHONE_V12146} or at the branch.` },
    { id: 'VISIT_CONFIRM', label: '✅ Visit Confirmation', hinglish: `${first}, aapki 1-on-1 Expert Career Consultation visit confirm hai${ctx.when ? ` — ${ctx.when}` : ''}. Branch: ${ctx.branch || 'Samyak'}.`, english: `${first}, your 1-on-1 Expert Career Consultation visit is confirmed${ctx.when ? ` for ${ctx.when}` : ''} at ${ctx.branch || 'Samyak'}.` }
  ];
}
function coursePitchV12146(course, combo) {
  if (!course) return null;
  const fee = (c) => {
    const a = num(c.non_metro_fee); const b = num(c.metro_fee);
    if (!a && !b) return '';
    return a === b || !b ? `₹${a.toLocaleString('en-IN')}` : `₹${Math.min(a, b).toLocaleString('en-IN')}–₹${Math.max(a, b).toLocaleString('en-IN')}`;
  };
  const line1 = `${course.course_name}${course.duration ? ` (${cleanStr(course.duration)})` : ''}${course.cert_badge ? ` · ${cleanStr(course.cert_badge)} certificate` : ''} — job-ready skills for ${cleanStr(course.domain_track) || 'career'} roles.`;
  const line2 = `1-on-1 Expert Career Consultation se roadmap fix karein${fee(course) ? ` · Fee ${fee(course)}` : ''}.`;
  return {
    courseCode: course.course_code, course: course.course_name, pitch: [line1, line2],
    combo: combo ? { courseCode: combo.course_code, course: combo.course_name, duration: cleanStr(combo.duration), fee: fee(combo), why: `Pair with ${combo.course_name} for a stronger ${cleanStr(combo.domain_track) || 'career'} profile.` } : null
  };
}

// ---- Enrichment (Tier 1, near-₹0, DPDP-aligned) ----
function isPrivateIpV12146(ip) {
  if (!net.isIP(ip)) return true;
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const l = ip.toLowerCase();
  return l === '::1' || l === '::' || l.startsWith('fc') || l.startsWith('fd') || l.startsWith('fe80') || l.startsWith('::ffff:');
}
function companyDomainV12146(email) {
  const d = cleanLow(email).split('@')[1] || '';
  if (!d || FREE_MAIL_DOMAINS_V12146.has(d) || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d) || d.endsWith('.local') || d.endsWith('.internal')) return '';
  return d;
}
function searchLinksV12146(name, city) {
  const q = encodeURIComponent(`${cleanStr(name)} ${cleanStr(city)}`.trim());
  return {
    linkedin: `https://www.linkedin.com/search/results/all/?keywords=${q}`,
    google_maps: `https://www.google.com/maps/search/?api=1&query=${q}`,
    instagram: `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(cleanStr(name))}`
  };
}
async function fetchDomainMetaV12146(domain, timeoutMs, fetchImpl = globalThis.fetch, lookup = dns.promises.lookup) {
  if (!domain || typeof fetchImpl !== 'function') return null;
  const addrs = await lookup(domain, { all: true }).catch(() => []);
  if (!addrs.length || addrs.some((a) => isPrivateIpV12146(a.address))) return null;
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), Math.min(ENRICH_TIMEOUT_MAX_MS, timeoutMs || ENRICH_TIMEOUT_MAX_MS));
  try {
    const resp = await fetchImpl(`https://${domain}/`, { redirect: 'manual', signal: ctl.signal, headers: { 'user-agent': 'SamyakPortal-PreCall/1.0', accept: 'text/html' } });
    if (!resp || resp.status !== 200) return null;
    const text = String(await resp.text()).slice(0, 200000);
    const title = (text.match(/<title[^>]*>([^<]{1,200})<\/title>/i) || [])[1] || '';
    const desc = (text.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']{1,300})["']/i) || [])[1] || '';
    const clean = (s) => cleanStr(s).replace(/\s+/g, ' ').replace(/&amp;/g, '&');
    return { url: `https://${domain}/`, title: clean(title), description: clean(desc) };
  } catch (_e) { return null; } finally { clearTimeout(timer); }
}
async function enrichOneV12146(pool, job, cfg, io = {}) {
  const kind = job.lead_kind === 'RETAIL' ? 'retail' : 'franchise';
  const K = KINDS_V12146[kind];
  const lr = await pool.query(kind === 'franchise'
    ? `/*q:enrich-lead*/ SELECT lead_id, investor_name AS name, email, city, state, occupation, budget_slab, how_soon FROM ${K.table} WHERE lead_id = $1`
    : `/*q:enrich-lead*/ SELECT lead_id, student_name AS name, email, city_or_pin AS city, '' AS state, primary_course AS occupation, '' AS budget_slab, '' AS how_soon FROM ${K.table} WHERE lead_id = $1`, [job.person_ref]);
  const lead = lr.rows && lr.rows[0];
  if (!lead) return { status: 'NO_MATCH', error: 'lead not found' };
  const domain = companyDomainV12146(lead.email);
  const meta = domain ? await fetchDomainMetaV12146(domain, cfg.timeout_ms, io.fetch, io.lookup) : null;
  const links = searchLinksV12146(lead.name, lead.city);
  let conf = 0.2;
  if (meta && (meta.title || meta.description)) conf += 0.45;
  if (cleanStr(lead.occupation)) conf += 0.15;
  if (cleanStr(lead.city)) conf += 0.1;
  const city = [cleanStr(lead.city), cleanStr(lead.state)].filter(Boolean).join(', ');
  const role = cleanStr(lead.occupation) || (meta && meta.title) || '';
  const summary = [
    meta && meta.title ? `${meta.title}${meta.description ? ` — ${meta.description}` : ''}` : (role ? `${role}${city ? ` · ${city}` : ''}` : (city || 'No public business footprint found from owned data.')),
    kind === 'franchise' ? [cleanStr(lead.budget_slab) && `Budget ${cleanStr(lead.budget_slab)}`, cleanStr(lead.how_soon) && `Timeline ${cleanStr(lead.how_soon)}`].filter(Boolean).join(' · ') : ''
  ].filter(Boolean).slice(0, 2).join('\n');
  const first = cleanStr(lead.name).split(/\s+/)[0] || 'ji';
  const ice = kind === 'franchise'
    ? `Namaste ${first} ji! ${role ? `${role} background ke saath ` : ''}${cleanStr(lead.city) ? `${cleanStr(lead.city)} mein ` : ''}education business ek strong next step ho sakta hai.`
    : `Hi ${first}! ${cleanStr(lead.occupation) ? `${cleanStr(lead.occupation)} ` : ''}ke baare mein 1-on-1 Expert Career Consultation se clear roadmap milega.`;
  return {
    status: meta || role || city ? 'DONE' : 'NO_MATCH',
    two_line_summary: summary.slice(0, 400), business_or_role: role.slice(0, 160), city_detected: city.slice(0, 120),
    profile_links: links, icebreaker_hinglish: ice.slice(0, 300), confidence_score: Math.min(1, Math.round(conf * 1000) / 1000),
    source_urls: meta ? [meta.url] : [], headline: role.slice(0, 160), current_org: meta && meta.title ? meta.title.slice(0, 160) : '', summary: summary.slice(0, 400), model: 'tier1-owned-data+domain-meta'
  };
}
async function enrichmentConfigV12146(pool) {
  const r = await pool.query(`/*q:enrich-config*/ SELECT paused, auto_new_franchise, day_rate_per_min, night_rate_per_min, timeout_ms, cache_days, updated_by, updated_at FROM samyak_v12146_enrichment_config WHERE config_key = 'DEFAULT'`);
  return (r.rows && r.rows[0]) || { paused: true, auto_new_franchise: false, day_rate_per_min: 2, night_rate_per_min: 2, timeout_ms: 10000, cache_days: 90 };
}
function rateForNowV12146(cfg, nowMs = Date.now()) {
  const h = new Date(nowMs + IST_MS).getUTCHours();
  const day = h >= 9 && h < 21;
  const r = day ? num(cfg.day_rate_per_min) : num(cfg.night_rate_per_min);
  return Math.max(day ? 2 : 1, Math.min(5, r || 2));
}
const DRAIN_V12146 = { inflight: false, last: null };
async function drainEnrichmentOnceV12146(pool, io = {}) {
  if (!hasPool(pool) || DRAIN_V12146.inflight) return { ran: false, reason: 'busy' };
  DRAIN_V12146.inflight = true;
  try {
    const cfg = await enrichmentConfigV12146(pool);
    if (cfg.paused) return { ran: false, reason: 'paused' };
    await pool.query(`/*q:enrich-recover*/ UPDATE people_public_enrichment SET status = CASE WHEN attempts >= 3 THEN 'FAILED' ELSE 'QUEUED' END, error = 'stale RUNNING recovered'
       WHERE status = 'RUNNING' AND lead_kind IN ('FRANCHISE','RETAIL') AND requested_at < NOW() - INTERVAL '5 minutes'`).catch(() => {});
    const done = await pool.query(`/*q:enrich-rate*/ SELECT COUNT(*)::int AS n FROM people_public_enrichment WHERE lead_kind IN ('FRANCHISE','RETAIL') AND completed_at >= NOW() - INTERVAL '60 seconds'`);
    if (num(done.rows[0] && done.rows[0].n) >= rateForNowV12146(cfg, io.nowMs)) return { ran: false, reason: 'rate' };
    const claim = await pool.query(`/*q:enrich-claim*/ UPDATE people_public_enrichment SET status = 'RUNNING', attempts = attempts + 1, requested_at = NOW()
       WHERE enrichment_id = (SELECT enrichment_id FROM people_public_enrichment WHERE status = 'QUEUED' AND lead_kind IN ('FRANCHISE','RETAIL')
                               ORDER BY requested_at LIMIT 1 FOR UPDATE SKIP LOCKED)
       RETURNING enrichment_id, person_type, person_ref, lead_kind, attempts`);
    const job = claim.rows && claim.rows[0];
    if (!job) return { ran: false, reason: 'empty' };
    let out;
    try { out = await enrichOneV12146(pool, job, cfg, io); } catch (e) { out = { status: 'FAILED', error: cleanStr(e && e.message).slice(0, 200) }; }
    await pool.query(`/*q:enrich-write*/ UPDATE people_public_enrichment SET status = $2, two_line_summary = COALESCE($3, two_line_summary), business_or_role = COALESCE($4, business_or_role),
         city_detected = COALESCE($5, city_detected), profile_links = COALESCE($6::jsonb, profile_links), icebreaker_hinglish = COALESCE($7, icebreaker_hinglish),
         confidence_score = COALESCE($8, confidence_score), source_urls = COALESCE($9::jsonb, source_urls), headline = COALESCE($10, headline),
         current_org = COALESCE($11, current_org), summary = COALESCE($12, summary), model = COALESCE($13, model), error = COALESCE($14, ''),
         confidence = COALESCE($8, confidence), enriched_at = NOW(), completed_at = NOW(), expires_at = NOW() + make_interval(days => $15::int)
       WHERE enrichment_id = $1`, [job.enrichment_id, out.status, out.two_line_summary ?? null, out.business_or_role ?? null, out.city_detected ?? null,
      out.profile_links ? JSON.stringify(out.profile_links) : null, out.icebreaker_hinglish ?? null, out.confidence_score ?? null,
      out.source_urls ? JSON.stringify(out.source_urls) : null, out.headline ?? null, out.current_org ?? null, out.summary ?? null, out.model ?? null, out.error ?? null, num(cfg.cache_days) || 90]);
    DRAIN_V12146.last = { at: new Date().toISOString(), status: out.status };
    return { ran: true, status: out.status, enrichmentId: job.enrichment_id };
  } catch (e) {
    return { ran: false, reason: notProvisioned(e) ? 'not_provisioned' : 'error' };
  } finally { DRAIN_V12146.inflight = false; }
}
function projectEnrichmentV12146(r) {
  if (!r) return null;
  return {
    status: r.status, twoLineSummary: r.two_line_summary || '', businessOrRole: r.business_or_role || '', cityDetected: r.city_detected || '',
    profileLinks: r.profile_links || {}, icebreakerHinglish: r.icebreaker_hinglish || '', confidenceScore: num(r.confidence_score),
    sourceUrls: r.source_urls || [], enrichedAt: toIso(r.enriched_at), expiresAt: toIso(r.expires_at), avatarUrl: r.avatar_url || ''
  };
}

// ============================================================================
// Routes
// ============================================================================
function mountV12146SalesCockpitRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => deps.pool || null;
  const nowMs = () => (typeof deps.now === 'function' ? deps.now() : Date.now());
  const pool = () => { const p = getPool(); if (!hasPool(p)) { const e = new Error('DB unavailable'); e.code = '42P01'; throw e; } return p; };

  // v12.1.72: warm the CRM list path 2 s after mount (never in tests: deps.skipWarmV12172 or no pool).
  if (!deps.skipWarmV12172 && process.env.NODE_ENV !== 'test') {
    const tWarm = setTimeout(() => {
      warmSalesCockpitPoolV12172(getPool()).then((r) => console.log('[v12.1.72] sales cockpit warm', JSON.stringify(r))).catch(() => {});
    }, 2000);
    if (tWarm && typeof tWarm.unref === 'function') tWarm.unref();
  }

  app.get('/api/v12146/sales-cockpit/meta', wrap(async (req, res) => {
    const viewer = classifyViewerV12146(req, deps);
    if (!viewer) return deny(res, { status: 401, code: 'AUTH_REQUIRED_V12146', error: 'Sign in required.' });
    const acl = franchiseAclV12146(viewer, deps);
    return res.json({
      ok: true, version: VER_V12146, smartViews: SMART_VIEWS_V12146, sorts: SORTS_V12146, pageSizes: PAGE_SIZES_V12146,
      defaultPageSize: DEFAULT_PAGE_SIZE_V12146, outcomes: OUTCOMES_V12146, franchiseOutcomeMap: FRANCHISE_OUTCOME_MAP_V12146,
      retailOutcomeMap: RETAIL_OUTCOME_MAP_V12146, dailyCallTarget: DAILY_CALL_TARGET_V12146,
      franchise: { allowed: Boolean(acl.allowed), canViewAllOwners: Boolean(acl.canViewAllOwners), canBulkManage: Boolean(acl.canBulkManage), canRoundRobin: Boolean(acl.canRoundRobin), mode: acl.mode || '' },
      retail: { allowed: retailScopeV12146(viewer).ok, canPickBrandScope: Boolean(retailScopeV12146(viewer).canSeeAll) }
    });
  }));

  // ---- Track A + B: smart page ----
  app.get('/api/v12146/leads/:kind/page', wrap(async (req, res) => {
    const p = pool();
    const S = await buildScopeV12146(cleanLow(req.params.kind), req, deps, p);
    if (S.deny) return deny(res, S.deny);
    const view = SMART_VIEWS_V12146.some((v) => v.id === cleanStr(req.query.view).toUpperCase()) ? cleanStr(req.query.view).toUpperCase() : 'MY_FOCUS';
    // v12.1.58: Franchise default = latest leads on top (created_at DESC); Retail keeps 🎯 Smart.
    const sort = SORTS_V12146.includes(cleanStr(req.query.sort).toUpperCase()) ? cleanStr(req.query.sort).toUpperCase() : (cleanLow(req.params.kind) === 'franchise' ? 'NEWEST' : 'SMART');
    const onlyMe = ['1', 'true', 'yes'].includes(cleanLow(req.query.onlyMe));
    const pageSize = parsePageSizeV12146(req.query.pageSize);
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const t0 = Date.now();
    const kindKey = cleanLow(req.params.kind);
    const sbq = cleanStr(req.query.sourceBucket).toUpperCase();
    const sourceBucket = SOURCE_BUCKETS_V12146.concat([OTHER_BUCKET_V12146]).some((b) => b.id === sbq) ? sbq : '';
    const stages = parseStagesV12159(req.query.stages);
    const ymdOk = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(cleanStr(v)) ? cleanStr(v) : '');
    const createdFrom = ymdOk(req.query.createdFrom); const createdTo = ymdOk(req.query.createdTo);
    let v60 = null; try { v60 = kindKey === 'franchise' ? require('./samyak_v12160_release_engine').parseFranchiseFiltersV12160(req.query) : null; } catch (_e) { v60 = null; }
    // v12.1.72: each read retries once inside the cold-start window (idempotent SELECTs only).
    // v12.1.77 (Gate 195 W): identical reads in flight are shared; badge counts cached 15 s; a busy database answers
    // with the last good list / counts for exactly this scope (stale: true) instead of a 500.
    const listOpts = { view, sort, onlyMe, pageSize, page, sourceBucket, stages, createdFrom, createdTo, v60, nowMs: nowMs(), revealMobile: kindKey === 'retail' && S.scope && S.scope.isCmd };
    const ymdV12177 = istYmd(listOpts.nowMs);
    const listKeyV12177 = cacheKeyV12177(['leads-page', kindKey, S.conds, S.params, S.qRaw, S.qDig, S.mobileOverride, Object.assign({}, listOpts, { nowMs: ymdV12177 })]);
    const [listR, countsR] = await Promise.all([
      cachedReadV12177(p, listKeyV12177, () => readWithColdStartRetryV12172(() => listLeadsV12146(p, kindKey, S, listOpts), { tag: 'leads-page' }), Object.assign({ tag: 'leads-page', now: nowMs }, LIST_CACHE_V12177)),
      String(req.query.counts || '1') === '0' ? Promise.resolve(null)
        : cachedReadV12177(p, cacheKeyV12177(['view-counts', kindKey, S.conds, S.params, onlyMe, ymdV12177]), () => readWithColdStartRetryV12172(() => viewCountsV12146(p, S, { onlyMe, nowMs: nowMs() }), { tag: 'view-counts' }), Object.assign({ tag: 'view-counts', now: nowMs }, VIEWS_CACHE_V12177))
          .catch((e) => { if (!isDbBusyErrorV12177(e)) throw e; console.warn('[v12.1.77] view counts skipped — busy database'); return { value: null, unavailable: true }; })
    ]);
    const list = listR.value; const counts = countsR ? countsR.value : null;
    return res.json({
      ok: true, version: VER_V12146, kind: kindKey, view: list.view, requestedView: view, sort, onlyMe, sourceBucket, stages: kindKey === 'franchise' ? stages : [], createdFrom, createdTo,
      filtersV12160: v60 && v60.active ? v60 : null,
      mobileOverride: S.mobileOverride, identity: { displayName: S.identity.displayName, aliasCount: S.identity.aliases.length },
      rbac: kindKey === 'franchise' ? { mode: S.acl.mode, canViewAllOwners: Boolean(S.acl.canViewAllOwners), canBulkManage: Boolean(S.acl.canBulkManage) } : { canSeeAll: S.scope.canSeeAll, isPartner: S.scope.isPartner },
      ...list.pagination, items: list.items, views: counts ? counts.views : null, mineCount: counts ? counts.mineCount : null,
      queryMs: Date.now() - t0,
      ...(listR.stale ? { stale: true, staleAgeS: Math.round(listR.ageMs / 1000) } : {}),
      ...(countsR && (countsR.stale || countsR.unavailable) ? { countsStale: true } : {})
    });
  }));

  // v12.1.59 (TKT-2026-1080): branch picker for Students → Directory — only branches this viewer may already see.
  app.get('/api/v12159/students/branches', wrap(async (req, res) => {
    const viewer = classifyViewerV12146(req, deps);
    if (!viewer) return deny(res, { status: 401, code: 'AUTH_REQUIRED_V12146', error: 'Sign in required.' });
    const scope = retailScopeV12146(viewer);
    if (!scope.ok) return deny(res, { status: 403, code: scope.code || 'STUDENTS_SCOPE_DENIED_V12146', error: 'Students are limited to your own branch scope.' });
    const r = await pool().query(`/*q:v12159-branches*/ SELECT DISTINCT TRIM(branch_name) AS b FROM branches WHERE COALESCE(TRIM(branch_name),'') <> '' ORDER BY 1`);
    let list = (r.rows || []).map((x) => x.b);
    if (!scope.canSeeAll) { const allow = new Set((scope.allowed || []).map(cleanLow)); list = list.filter((b) => allow.has(cleanLow(b))); }
    return res.json({ ok: true, branches: list.slice(0, 400) });
  }));

  // v12.1.59 (Gate 178): live per-stage counts for the Franchise multi-stage pills (same RBAC scope as the list).
  app.get('/api/v12159/franchise/stage-facets', wrap(async (req, res) => {
    const p = pool();
    const S = await buildScopeV12146('franchise', req, deps, p);
    if (S.deny) return deny(res, S.deny);
    const conds = S.conds.slice(); const params = S.params.slice();
    if (['1', 'true', 'yes'].includes(cleanLow(req.query.onlyMe))) conds.push(mineSqlV12146(S.K, S.pAl));
    const r = await p.query(`/*q:v12159-stage-facets*/ SELECT COALESCE(NULLIF(TRIM(stage),''),'(blank)') AS stage, COUNT(*)::int AS n FROM ${S.K.table} WHERE ${conds.join(' AND ')} GROUP BY 1 ORDER BY 2 DESC LIMIT 60`, params);
    return res.json({ ok: true, version: 'v12.1.59', facets: (r.rows || []).map((x) => ({ stage: x.stage === '(blank)' ? '' : x.stage, label: x.stage, count: num(x.n) })) });
  }));

  app.get('/api/v12146/leads/:kind/views', wrap(async (req, res) => {
    const p = pool();
    const S = await buildScopeV12146(cleanLow(req.params.kind), req, deps, p);
    if (S.deny) return deny(res, S.deny);
    const onlyMe = ['1', 'true', 'yes'].includes(cleanLow(req.query.onlyMe));
    const t0 = Date.now();
    // v12.1.77: same 15 s badge cache + last-good fallback as the page route (same key → shared).
    const cR = await cachedReadV12177(p, cacheKeyV12177(['view-counts', cleanLow(req.params.kind), S.conds, S.params, onlyMe, istYmd(nowMs())]), () => viewCountsV12146(p, S, { onlyMe, nowMs: nowMs() }), Object.assign({ tag: 'view-counts', now: nowMs }, VIEWS_CACHE_V12177));
    const c = cR.value;
    return res.json({ ok: true, version: VER_V12146, onlyMe, ...c, queryMs: Date.now() - t0, ...(cR.stale ? { stale: true, staleAgeS: Math.round(cR.ageMs / 1000) } : {}) });
  }));

  // ---- Track C: Source-to-Revenue ----
  app.get('/api/v12146/leads/:kind/source-funnel', wrap(async (req, res) => {
    const p = pool();
    const kindKey = cleanLow(req.params.kind);
    const S = await buildScopeV12146(kindKey, req, deps, p);
    if (S.deny) return deny(res, S.deny);
    const range = ['WEEK', 'MONTH', 'ALL'].includes(cleanStr(req.query.range).toUpperCase()) ? cleanStr(req.query.range).toUpperCase() : 'MONTH';
    const { K } = S;
    const conds = S.conds.slice();
    if (range === 'WEEK') conds.push(`${K.created} >= NOW() - INTERVAL '7 days'`);
    else if (range === 'MONTH') conds.push(`${K.created} >= NOW() - INTERVAL '30 days'`);
    const revenueExpr = kindKey === 'retail'
      ? `CASE WHEN ${K.converted} THEN (SELECT a.net_payable_fee FROM admissions a WHERE a.enrollment_id = NULLIF(${K.table}.converted_enrol_id, '') LIMIT 1) END`
      : `NULL::numeric`;
    const t0 = Date.now();
    // Two-level aggregate: per distinct source text (cheap), then classify only those few hundred texts into 9 buckets.
    const bucketOfSt = sourceBucketSqlV12146(Object.assign({}, K, { sourceText: 'g.st' }));
    const r = await p.query(`/*q:source-funnel*/ SELECT ${bucketOfSt} AS bucket, SUM(g.n)::int AS total_leads, SUM(g.conn)::int AS connected_count,
         SUM(g.visit)::int AS visited_or_meeting_count, SUM(g.conv)::int AS converted_count, COALESCE(SUM(g.rev), 0)::numeric AS revenue_inr,
         ROUND((SUM(g.frt_sum) / NULLIF(SUM(g.frt_n), 0))::numeric, 1) AS avg_first_response_mins
       FROM (SELECT st, COUNT(*) AS n, COUNT(*) FILTER (WHERE is_conn) AS conn, COUNT(*) FILTER (WHERE is_visit) AS visit,
                    COUNT(*) FILTER (WHERE is_conv) AS conv, SUM(rev) AS rev,
                    SUM(EXTRACT(EPOCH FROM (fr - cr)) / 60.0) FILTER (WHERE fr >= cr AND fr < cr + INTERVAL '30 days') AS frt_sum,
                    COUNT(*) FILTER (WHERE fr >= cr AND fr < cr + INTERVAL '30 days') AS frt_n
               FROM (SELECT ${K.sourceText} AS st, ${K.connected} AS is_conn, ${K.visited} AS is_visit, ${K.converted} AS is_conv,
                            first_response_at AS fr, ${K.created} AS cr, ${revenueExpr} AS rev
                       FROM ${K.table} WHERE ${conds.join(' AND ')}) x
              GROUP BY st) g
      GROUP BY 1`, S.params);
    const rows = (r.rows || []).map((x) => {
      const total = num(x.total_leads);
      const pct = (n) => (total ? Math.round((num(n) / total) * 1000) / 10 : 0);
      return { bucket: x.bucket, label: sourceLabelV12146(x.bucket), total_leads: total, connected_count: num(x.connected_count), connect_pct: pct(x.connected_count),
        visited_or_meeting_count: num(x.visited_or_meeting_count), visit_pct: pct(x.visited_or_meeting_count), converted_count: num(x.converted_count),
        conversion_pct: pct(x.converted_count), revenue_inr: num(x.revenue_inr), avg_first_response_mins: x.avg_first_response_mins == null ? null : num(x.avg_first_response_mins) };
    });
    const T = rows.reduce((s, x) => ({ total: s.total + x.total_leads, conv: s.conv + x.converted_count }), { total: 0, conv: 0 });
    const overall = T.total ? Math.round((T.conv / T.total) * 1000) / 10 : 0;
    const order = SOURCE_BUCKETS_V12146.map((b) => b.id).concat([OTHER_BUCKET_V12146.id]);
    rows.forEach((x) => { x.diagnosis = diagnoseSourceV12146(x, overall); });
    rows.sort((a, b) => b.total_leads - a.total_leads || order.indexOf(a.bucket) - order.indexOf(b.bucket));
    return res.json({ ok: true, version: VER_V12146, kind: kindKey, range, overallConversionPct: overall, totalLeads: T.total, sources: rows,
      revenueLinked: kindKey === 'retail', revenueNote: kindKey === 'retail' ? 'Revenue = net payable of admissions linked via converted_enrol_id.' : 'Franchise deal values are not linked to leads in PG yet (converted_deal_id has no onboarding match) — revenue shown as ₹0.',
      queryMs: Date.now() - t0 });
  }));

  // ---- Track C: Daily Momentum ----
  app.get('/api/v12146/leads/momentum', wrap(async (req, res) => {
    const p = pool();
    const viewer = classifyViewerV12146(req, deps);
    if (!viewer) return deny(res, { status: 401, code: 'AUTH_REQUIRED_V12146', error: 'Sign in required.' });
    const acl = franchiseAclV12146(viewer, deps);
    const rs = retailScopeV12146(viewer);
    const kinds = [];
    const want = cleanLow(req.query.kind || 'all');
    if ((want === 'all' || want === 'franchise') && acl.allowed) kinds.push('FRANCHISE');
    if ((want === 'all' || want === 'retail') && rs.ok) kinds.push('RETAIL');
    if (!kinds.length) return deny(res, { status: 403, code: 'MOMENTUM_SCOPE_DENIED_V12146', error: 'No leads scope for this login.' });
    const canTeam = Boolean((acl.allowed && acl.canViewAllOwners) || (rs.ok && rs.canSeeAll));
    const team = canTeam && cleanLow(req.query.scope) === 'team';
    const identity = await resolveOwnerIdentityV12146(p, viewer.email, deps);
    const params = [istMidnightIso(nowMs()), kinds, identity.aliases.length ? identity.aliases : [viewer.email]];
    const who = team ? 'TRUE' : `(LOWER(actor_email) = ANY($3::text[]) OR LOWER(TRIM(actor_name)) = ANY($3::text[]) OR LOWER(TRIM(regexp_replace(actor_name, '^[A-Za-z]{1,4}\\s*-\\s*', ''))) = ANY($3::text[]))`;
    const r = await p.query(`/*q:momentum*/ SELECT COUNT(*) FILTER (WHERE channel = 'call')::int AS calls,
         COUNT(*) FILTER (WHERE outcome = 'VISIT_MEETING_FIXED')::int AS visits,
         COUNT(*) FILTER (WHERE outcome = 'CONVERTED')::int AS conversions,
         COUNT(*) FILTER (WHERE channel = 'whatsapp')::int AS whatsapps
       FROM samyak_v12146_talk_events WHERE occurred_at >= $1::timestamptz AND lead_kind = ANY($2::text[]) AND ${who}`, params);
    const m = (r.rows && r.rows[0]) || {};
    const calls = num(m.calls);
    return res.json({ ok: true, version: VER_V12146, scope: team ? 'TEAM' : 'ME', canTeam, kinds, dateIst: istYmd(nowMs()), target: DAILY_CALL_TARGET_V12146,
      calls, visitsFixed: num(m.visits), conversions: num(m.conversions), whatsapps: num(m.whatsapps),
      progressPct: Math.min(100, Math.round((calls / DAILY_CALL_TARGET_V12146) * 100)),
      label: `Today: ${calls}/${DAILY_CALL_TARGET_V12146} Calls · ${num(m.visits)} Visits/Meetings Fixed · ${num(m.conversions)} Conversions` });
  }));

  // Lead-level access check shared by touch / precall / enrich.
  async function loadLeadForViewer(p, kindKey, req) {
    const S = await buildScopeV12146(kindKey, req, deps, p);
    if (S.deny) return { deny: S.deny };
    const leadId = cleanStr(req.params.leadId || (req.body && req.body.leadId)).slice(0, 80);
    if (!leadId) return { deny: { status: 400, code: 'LEAD_ID_REQUIRED', error: 'leadId required.' } };
    const { K } = S;
    const params = S.params.slice();
    params.push(leadId);
    const viaMobile = digits((req.query && req.query.viaMobile) || (req.body && req.body.viaMobile));
    const conds = S.conds.slice();
    // A BDM may open another owner's lead card only through the mobile-number search override.
    if (kindKey === 'franchise' && !S.acl.canViewAllOwners && S.mobileOverride === false && viaMobile.length >= 6) {
      params.push(`%${viaMobile.slice(-10)}%`);
      const idx = conds.findIndex((c) => c.startsWith(`(${K.unassigned} OR`));
      if (idx >= 0) conds[idx] = `(${conds[idx]} OR mobile_10 LIKE $${params.length})`;
    }
    const r = await p.query(`/*q:lead-one*/ SELECT ${K.cols}, ${kindKey === 'franchise' ? 'email, alt_mobile' : 'email, guardian_name, alt_mobile_10'}, ${mineSqlV12146(K, S.pAl)} AS is_mine
       FROM ${K.table} WHERE lead_id = $${S.params.length + 1} AND ${conds.join(' AND ')} LIMIT 1`, params);
    const lead = r.rows && r.rows[0];
    if (!lead) return { deny: { status: 404, code: 'LEAD_NOT_IN_SCOPE_V12146', error: 'Lead not found in your scope.' } };
    return { S, lead };
  }

  // ---- Track A: "Who Talked Last" touch (Call Now / 1-Tap WhatsApp) ----
  app.post('/api/v12146/leads/:kind/:leadId/touch', wrap(async (req, res) => {
    const p = pool();
    const kindKey = cleanLow(req.params.kind);
    const L = await loadLeadForViewer(p, kindKey, req);
    if (L.deny) return deny(res, L.deny);
    const channel = ['call', 'whatsapp'].includes(cleanLow(req.body && req.body.channel)) ? cleanLow(req.body.channel) : 'call';
    const note = cleanStr(req.body && req.body.note).slice(0, 200) || (channel === 'call' ? 'Call started from Calling Card' : `WhatsApp template sent: ${cleanStr(req.body && req.body.templateId).slice(0, 40) || 'custom'}`);
    const who = cleanStr(L.S.identity.displayName) || L.S.viewer.email;
    if (kindKey === 'franchise') {
      await p.query(`/*q:touch-franchise*/ UPDATE franchise_b2b_leads_v854 SET last_talked_at = clock_timestamp(), last_talked_channel = $2, last_talked_by = $3, last_talked_by_email = $4,
           last_talked_summary = $5, first_response_at = COALESCE(first_response_at, CASE WHEN $2 IN ('call','whatsapp') THEN clock_timestamp() END) WHERE lead_id = $1`,
      [L.lead.lead_id, channel, who, L.S.viewer.email, note]);
      await p.query(`/*q:touch-event*/ INSERT INTO samyak_v12146_talk_events (lead_kind, lead_id, channel, actor_name, actor_email, source, occurred_at) VALUES ('FRANCHISE', $1, $2, $3, $4, 'calling-card', clock_timestamp())`,
        [L.lead.lead_id, channel, who, L.S.viewer.email]);
    } else {
      const v530 = deps.leadosV530 || require('./leados_meritto_v530');
      await v530.appendLeadTimelineEventV530(p, { leadId: L.lead.lead_id, mobile10: L.lead.mobile_10, eventType: channel === 'call' ? 'CALL_DIALED' : 'WHATSAPP_TEMPLATE_SENT',
        channel: channel === 'call' ? 'PHONE_CALL' : 'WHATSAPP', title: channel === 'call' ? '📞 Call Now (Calling Card)' : '💬 1-Tap WhatsApp', detail: note,
        meta: { source: 'v12146-calling-card' }, actorName: who, actorEmail: L.S.viewer.email });
    }
    const dial = kindKey === 'franchise' || (L.S.scope && L.S.scope.ok) ? mob10(L.lead.mobile_10) : '';
    return res.json({ ok: true, version: VER_V12146, channel, lastTalkedBadge: lastTalkedBadgeV12146({ by: who, at: new Date(nowMs()).toISOString(), channel }, nowMs()), dialNumber: dial });
  }));

  // ---- Track C: Retail Quick Outcome (franchise uses /api/v854/franchise-leads/disposition) ----
  app.post('/api/v12146/leads/retail/:leadId/quick-outcome', wrap(async (req, res) => {
    const p = pool();
    const L = await loadLeadForViewer(p, 'retail', req);
    if (L.deny) return deny(res, L.deny);
    const outcome = cleanStr(req.body && req.body.outcome).toUpperCase();
    if (!OUTCOMES_V12146.includes(outcome)) return res.status(400).json({ ok: false, code: 'BAD_OUTCOME_V12146', error: `outcome must be one of ${OUTCOMES_V12146.join(', ')}` });
    const map = RETAIL_OUTCOME_MAP_V12146[outcome];
    const when = cleanStr(req.body && req.body.when).slice(0, 16);
    const whenYmd = /^\d{4}-\d{2}-\d{2}/.test(when) ? when.slice(0, 10) : '';
    const tomorrow = istYmd(nowMs() + 86400000);
    const nextFu = outcome === 'NOT_INTERESTED' ? '' : (whenYmd || (outcome === 'INTERESTED' ? istYmd(nowMs() + 2 * 86400000) : tomorrow));
    const fuText = nextFu ? new Date(`${nextFu}T00:00:00Z`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(/ /g, '-') : '';
    const note = cleanStr(req.body && req.body.note).slice(0, 1000);
    await p.query(`/*q:retail-outcome*/ UPDATE mumbai_leados_leads_v530 SET stage = COALESCE($2, stage), sub_stage = $3, next_followup_date = $4,
         followup_count = COALESCE(followup_count, 0) + 1, notes = CASE WHEN $5 = '' THEN notes ELSE LEFT(CONCAT_WS(E'\n', NULLIF(notes,''), $5), 8000) END, updated_at = NOW()
       WHERE lead_id = $1`, [L.lead.lead_id, map.stage, map.subStage, fuText, note]);
    const v530 = deps.leadosV530 || require('./leados_meritto_v530');
    const who = cleanStr(L.S.identity.displayName) || L.S.viewer.email;
    await v530.appendLeadTimelineEventV530(p, { leadId: L.lead.lead_id, mobile10: L.lead.mobile_10, eventType: 'QUICK_OUTCOME_V12146', channel: 'PHONE_CALL',
      title: `Quick Outcome: ${map.subStage}`, detail: [note, nextFu ? `Next: ${fuText}` : ''].filter(Boolean).join(' · ') || map.subStage,
      meta: { outcome, when: when || null, source: 'v12146-calling-card' }, actorName: who, actorEmail: L.S.viewer.email });
    return res.json({ ok: true, version: VER_V12146, leadId: L.lead.lead_id, outcome, stage: map.stage || L.lead.stage, subStage: map.subStage, nextFollowUp: fuText });
  }));

  // ---- Track D: Pre-Call Context Card (lazy, one lead) ----
  app.get('/api/v12146/leads/:kind/:leadId/precall', wrap(async (req, res) => {
    const p = pool();
    const kindKey = cleanLow(req.params.kind);
    const L = await loadLeadForViewer(p, kindKey, req);
    if (L.deny) return deny(res, L.deny);
    const t0 = Date.now();
    const lead = L.lead;
    const enr = await p.query(`/*q:enrich-read*/ SELECT * FROM people_public_enrichment WHERE person_type = $1 AND person_ref = $2`, [kindKey === 'franchise' ? 'FRANCHISE' : 'STUDENT', lead.lead_id]).catch(() => ({ rows: [] }));
    const enrichment = projectEnrichmentV12146(enr.rows && enr.rows[0]);
    const row = presentRowV12146(kindKey, Object.assign({}, lead), { nowMs: nowMs(), revealMobile: false });
    if (kindKey === 'franchise') {
      const terr = await territoryIntelV12146(p, lead.city, lead.state);
      const bench = await partnerBenchmarkV12146(p, terr.populationTier);
      return res.json({ ok: true, version: VER_V12146, kind: kindKey, lead: row, enrichment,
        snapshot: { name: lead.investor_name, city: lead.city, state: lead.state, occupation: lead.occupation || '', budget: lead.budget_slab || '', howSoon: lead.how_soon || '', model: lead.franchise_model || '' },
        profileLinks: (enrichment && enrichment.profileLinks && Object.keys(enrichment.profileLinks).length) ? enrichment.profileLinks : searchLinksV12146(lead.investor_name, lead.city),
        territory: terr, benchmark: bench,
        icebreaker: (enrichment && enrichment.icebreakerHinglish) || icebreakerFranchiseV12146(lead, terr),
        waTemplates: waTemplatesV12146('franchise', { name: lead.investor_name, city: lead.city }),
        queryMs: Date.now() - t0 });
    }
    // Retail: prior inquiries + admissions by mobile, branch-scoped for non-HO viewers (no cross-branch leakage).
    const m = mob10(lead.mobile_10);
    const scopeAllowed = L.S.scope.canSeeAll ? null : L.S.scope.allowed;
    const prior = m ? await p.query(`/*q:retail-prior*/ SELECT lead_id, student_name, stage, primary_course, branch_canon, created_at FROM mumbai_leados_leads_v530
        WHERE mobile_10 = $1 AND lead_id <> $2 AND ($3::text[] IS NULL OR LOWER(TRIM(COALESCE(branch_canon,''))) = ANY($3::text[])) ORDER BY created_at DESC NULLS LAST LIMIT 10`, [m, lead.lead_id, scopeAllowed]) : { rows: [] };
    const adm = m ? await p.query(`/*q:retail-admissions*/ SELECT a.enrollment_id, a.student_name, a.course_name, COALESCE(NULLIF(b.branch_name,''), a.branch_code) AS branch, a.admission_date, a.status
        FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code
       WHERE RIGHT(regexp_replace(COALESCE(a.mobile_raw,''), '\\D', '', 'g'), 10) = $1
         AND ($2::text[] IS NULL OR LOWER(TRIM(COALESCE(b.branch_name, a.branch_code))) = ANY($2::text[]))
       ORDER BY a.admission_date DESC NULLS LAST LIMIT 10`, [m, scopeAllowed]) : { rows: [] };
    const leadNameLow = cleanLow(lead.student_name);
    const family = Array.from(new Set([...(prior.rows || []).map((x) => cleanStr(x.student_name)), ...(adm.rows || []).map((x) => cleanStr(x.student_name))]
      .filter((n) => n && cleanLow(n) !== leadNameLow))).slice(0, 6);
    const cat = cleanStr(lead.primary_course)
      ? await p.query(`/*q:catalog*/ SELECT course_code, course_name, duration, cert_badge, domain_track, program_group, sort_ord, non_metro_fee, metro_fee FROM mumbai_fees_catalog_v34
          WHERE LOWER(course_name) = LOWER($1) OR search_hay ILIKE '%' || LOWER($1) || '%' ORDER BY (LOWER(course_name) = LOWER($1)) DESC, sort_ord LIMIT 1`, [cleanStr(lead.primary_course).slice(0, 80)]).catch(() => ({ rows: [] }))
      : { rows: [] };
    const course = cat.rows && cat.rows[0];
    let combo = null;
    if (course) {
      const cr = await p.query(`/*q:catalog-combo*/ SELECT course_code, course_name, duration, domain_track, non_metro_fee, metro_fee FROM mumbai_fees_catalog_v34
          WHERE course_code <> $1 AND (domain_track = $2 OR program_group = $3) ORDER BY (domain_track = $2) DESC, ABS(sort_ord - $4) LIMIT 1`, [course.course_code, course.domain_track, course.program_group, num(course.sort_ord)]).catch(() => ({ rows: [] }));
      combo = cr.rows && cr.rows[0];
    }
    return res.json({ ok: true, version: VER_V12146, kind: kindKey, lead: row, enrichment,
      priorInquiries: (prior.rows || []).map((x) => ({ leadId: x.lead_id, name: x.student_name, stage: x.stage, course: x.primary_course, branch: x.branch_canon, createdAt: toIso(x.created_at) })),
      priorAdmissions: (adm.rows || []).map((x) => ({ enrolmentId: x.enrollment_id, name: x.student_name, course: x.course_name, branch: x.branch, admissionDate: toIso(x.admission_date).slice(0, 10), status: x.status })),
      familyLinks: family,
      nearestBranch: lead.branch_canon || '',
      coursePitch: coursePitchV12146(course, combo),
      waTemplates: waTemplatesV12146('retail', { name: lead.student_name, course: lead.primary_course, branch: lead.branch_canon }),
      queryMs: Date.now() - t0 });
  }));

  // ---- Track D: on-demand enrichment (one lead; never bulk) ----
  app.post('/api/v12146/enrichment/request', wrap(async (req, res) => {
    const t0 = Date.now();
    const p = pool();
    const kindKey = cleanLow(req.body && req.body.kind);
    if (!KINDS_V12146[kindKey]) return res.status(400).json({ ok: false, code: 'BAD_KIND_V12146', error: 'kind must be franchise or retail.' });
    if (Array.isArray(req.body && req.body.leadIds)) return res.status(400).json({ ok: false, code: 'BULK_ENRICH_FORBIDDEN_V12146', error: 'Enrichment is one lead at a time — bulk enrichment is not allowed.' });
    const L = await loadLeadForViewer(p, kindKey, req);
    if (L.deny) return deny(res, L.deny);
    const type = kindKey === 'franchise' ? 'FRANCHISE' : 'STUDENT';
    const cur = await p.query(`/*q:enrich-read*/ SELECT * FROM people_public_enrichment WHERE person_type = $1 AND person_ref = $2`, [type, L.lead.lead_id]);
    const row = cur.rows && cur.rows[0];
    if (row && ['DONE', 'NO_MATCH'].includes(row.status) && row.expires_at && Date.parse(row.expires_at) > nowMs() && !(req.body && req.body.refresh === true)) {
      return res.json({ ok: true, cached: true, enrichment: projectEnrichmentV12146(row), enqueueMs: Date.now() - t0 });
    }
    if (row && ['QUEUED', 'RUNNING'].includes(row.status)) return res.status(202).json({ ok: true, queued: true, status: row.status, enqueueMs: Date.now() - t0 });
    await p.query(`/*q:enrich-enqueue*/ INSERT INTO people_public_enrichment (enrichment_id, person_type, person_ref, display_name, query_hint, status, requested_by, lead_kind, requested_at)
       VALUES ('ENR-' || md5(random()::text || clock_timestamp()::text), $1, $2, $3, $4, 'QUEUED', $5, $6, NOW())
       ON CONFLICT (person_type, person_ref) DO UPDATE SET status = 'QUEUED', requested_by = EXCLUDED.requested_by, requested_at = NOW(), lead_kind = EXCLUDED.lead_kind, error = ''`,
    [type, L.lead.lead_id, cleanStr(L.lead.investor_name || L.lead.student_name).slice(0, 120), cleanStr(L.lead.city || L.lead.city_or_pin).slice(0, 120), L.S.viewer.email, kindKey === 'franchise' ? 'FRANCHISE' : 'RETAIL']);
    const enqueueMs = Date.now() - t0;
    setImmediate(() => { drainEnrichmentOnceV12146(getPool(), deps.enrichIo).catch(() => {}); });
    return res.status(202).json({ ok: true, queued: true, status: 'QUEUED', enqueueMs });
  }));

  app.get('/api/v12146/enrichment/config', wrap(async (req, res) => {
    const viewer = classifyViewerV12146(req, deps);
    if (!viewer) return deny(res, { status: 401, code: 'AUTH_REQUIRED_V12146', error: 'Sign in required.' });
    if (!(viewer.isEffectiveCmd || viewer.isSubAdmin)) return deny(res, { status: 403, code: 'ENRICH_CONFIG_ADMIN_ONLY_V12146', error: 'Integrations & Automations is for CMD and Admins.' });
    const p = pool();
    const cfg = await enrichmentConfigV12146(p);
    const q = await p.query(`/*q:enrich-stats*/ SELECT status, COUNT(*)::int AS n FROM people_public_enrichment WHERE lead_kind IN ('FRANCHISE','RETAIL') GROUP BY 1`);
    return res.json({ ok: true, version: VER_V12146, config: cfg, canResume: Boolean(viewer.isEffectiveCmd), canPause: true, queue: Object.fromEntries((q.rows || []).map((x) => [x.status, num(x.n)])), lastDrain: DRAIN_V12146.last, currentRatePerMin: rateForNowV12146(cfg, nowMs()) });
  }));

  app.post('/api/v12146/enrichment/config', wrap(async (req, res) => {
    const viewer = classifyViewerV12146(req, deps);
    if (!viewer) return deny(res, { status: 401, code: 'AUTH_REQUIRED_V12146', error: 'Sign in required.' });
    if (!(viewer.isEffectiveCmd || viewer.isSubAdmin)) return deny(res, { status: 403, code: 'ENRICH_CONFIG_ADMIN_ONLY_V12146', error: 'Integrations & Automations is for CMD and Admins.' });
    const action = cleanStr(req.body && req.body.action).toUpperCase();
    if (!['PAUSE', 'RESUME'].includes(action)) return res.status(400).json({ ok: false, code: 'BAD_ACTION_V12146', error: 'action must be PAUSE or RESUME.' });
    if (action === 'RESUME' && !viewer.isEffectiveCmd) return deny(res, { status: 403, code: 'ENRICH_RESUME_CMD_ONLY_V12146', error: 'Only CMD can resume enrichment (Admins may pause).' });
    const p = pool();
    await p.query(`/*q:enrich-toggle*/ UPDATE samyak_v12146_enrichment_config SET paused = $1, updated_by = $2, updated_at = NOW(),
         audit_log = (CASE WHEN jsonb_array_length(audit_log) >= 200 THEN audit_log - 0 ELSE audit_log END) || jsonb_build_array(jsonb_build_object('at', NOW(), 'by', $2::text, 'action', $3::text))
       WHERE config_key = 'DEFAULT'`, [action === 'PAUSE', viewer.email, action]);
    return res.json({ ok: true, version: VER_V12146, paused: action === 'PAUSE' });
  }));

  // ---- Track B: Students pagination (50 | 100 | 200 + COUNT(*)) ----
  app.get('/api/v12146/students/page', wrap(async (req, res) => {
    const viewer = classifyViewerV12146(req, deps);
    if (!viewer) return deny(res, { status: 401, code: 'AUTH_REQUIRED_V12146', error: 'Sign in required.' });
    const scope = retailScopeV12146(viewer);
    if (!scope.ok) return deny(res, { status: 403, code: scope.code || 'STUDENTS_SCOPE_DENIED_V12146', error: 'Students are limited to your own branch scope.' });
    const p = pool();
    const params = []; const add = (v) => { params.push(v); return `$${params.length}`; };
    const conds = [];
    // v12.1.69: branch-scoped viewers (counsellors, branch leads): the OR across branches.branch_name and
    // admissions.branch_code forced 3 sequential scans (376 / 481 / 681 ms for a 2,499-row branch). The allowed branch
    // codes are resolved first, so the (branch_code, …) indexes are used (25 / 7 / 11 ms); identical rows (all codes are
    // upper-case and every admission's branch exists — the UPPER() arm keeps an un-mapped code working anyway).
    if (!scope.canSeeAll) { const sp = add(scope.allowed); conds.push(`a.branch_code = ANY(ARRAY(SELECT b2.branch_code FROM branches b2 WHERE LOWER(TRIM(COALESCE(b2.branch_name,''))) = ANY(${sp}::text[]) OR LOWER(b2.branch_code) = ANY(${sp}::text[]) UNION SELECT UPPER(x) FROM unnest(${sp}::text[]) x))`); }
    else {
      const br = cleanStr(req.query.branch) || 'ALL';
      const bo = brandOwnedListV12146();
      if (br === 'BRAND_OWNED_27' && bo.length) conds.push(`LOWER(TRIM(COALESCE(b.branch_name,''))) = ANY(${add(bo)}::text[])`);
      else if (br === 'PARTNER_148' && bo.length) conds.push(`NOT (LOWER(TRIM(COALESCE(b.branch_name,''))) = ANY(${add(bo)}::text[]))`);
      else if (br !== 'ALL') conds.push(`(LOWER(TRIM(COALESCE(b.branch_name,''))) = ${add(cleanLow(br))} OR LOWER(a.branch_code) = $${params.length})`);
    }
    const pill = cleanStr(req.query.pill || 'ALL').toUpperCase();
    // v12.1.69: cancelled / dropped / refunded admissions owe ₹0 in the canonical ledger (Student 360°); the list and the
    // Dues pill use the same rule (16 cancelled rows were listed with ₹1,34,500 "due" that 360° showed as ₹0).
    if (pill === 'DUES') conds.push(`COALESCE(a.balance_due, 0) > 0 AND UPPER(COALESCE(a.status, '')) !~ '(CANCEL|DROP|REFUND)'`);
    // v12.1.60 (Gate 179): Smart Filter — status / course / fee-due range / admission date (server-side, same scope).
    let sfV12160 = null;
    try { const e60 = require('./samyak_v12160_release_engine'); sfV12160 = e60.parseStudentFiltersV12160(req.query); for (const c of e60.studentFilterSqlV12160(add, sfV12160)) conds.push(c); } catch (_e) { sfV12160 = null; }
    // v12.1.50: legacy certificate-PDF imports (student_name = "<date>-<n>.pdf", Z* ids, ₹0 / ₹0) stay behind an explicit
    // "Archive / Legacy Cert Imports" toggle — never on Students page 1.
    const legacyOnly = cleanStr(req.query.legacy) === '1';
    // v12.1.53 (TKT-2026-1023): the scope + pill conditions WITHOUT the legacy split, so the page can also report the
    // other bucket's count (e.g. Kudi-Bhagtasni partner: 256 students + 145 older certificate records = all 401 ACTIVE).
    const scopeCondsV12153 = conds.slice();
    const scopeParamsV12153 = params.slice();
    conds.push(legacyOnly ? `(${LEGACY_CERT_IMPORT_SQL_V12150})` : `NOT (${LEGACY_CERT_IMPORT_SQL_V12150})`);
    const q = cleanLow(req.query.q).slice(0, 80);
    if (q) {
      const d = digits(q);
      const pT = add(`%${q}%`);
      conds.push(d.length >= 6 ? `(RIGHT(regexp_replace(COALESCE(a.mobile_raw,''), '\\D', '', 'g'), 10) LIKE ${add(`%${d.slice(-10)}%`)} OR a.enrollment_id ILIKE ${pT})` : `(a.student_name ILIKE ${pT} OR a.enrollment_id ILIKE ${pT} OR a.course_name ILIKE ${pT})`);
    }
    const where = conds.length ? `WHERE ${conds.join(' AND ')}` : '';
    const pageSize = parsePageSizeV12146(req.query.pageSize);
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    const t0 = Date.now();
    // v12.1.62: these three admissions scans take 0.4–1.3 s each when the 2-vCPU database is busy; with the 2.2 s read
    // cap any one of them turned the whole Students page into a 500, so they use the existing 6.5 s heavy-read cap.
    // v12.1.64: the same scan also returns unique active enrolments (the number Home and the reports use).
    // v12.1.69: the two count scans (≈0.4–1.0 s each, idle) ran one after another and again for every click of a burst
    // (9 requests in 7 s at 06:16Z on 17-Dec) until the pool guard answered 500. Now: counts are shared by identical
    // in-flight requests and kept 60 s per scope / filter, run in parallel with the page rows, and a count failure
    // falls back to the last good count (or a page-based estimate, `countApprox`) instead of failing the page.
    const otherConds = scopeCondsV12153.concat([legacyOnly ? `NOT (${LEGACY_CERT_IMPORT_SQL_V12150})` : `(${LEGACY_CERT_IMPORT_SQL_V12150})`]);
    const countKey = `v12146-students|${where}|${JSON.stringify(params)}|${q ? 'q' : 'nq'}`;
    const rel = require('./samyak_v12169_release_engine');
    const countsP = rel.memoV12169(countKey, 60000, async () => {
      const [cnt, oc] = await Promise.all([
        p.query(`/*q:students-count samyak:heavy-read*/ SELECT COUNT(*)::int AS n,
           COUNT(DISTINCT UPPER(TRIM(a.enrollment_id))) FILTER (WHERE ${ACTIVE_STUDENT_ROW_SQL_V12164})::int AS active_unique
         FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code ${where}`, params),
        q ? Promise.resolve(null) : p.query(`/*q:students-count-other samyak:heavy-read*/ SELECT COUNT(*)::int AS n FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code WHERE ${otherConds.join(' AND ')}`, scopeParamsV12153)
      ]);
      return { n: num(cnt.rows[0] && cnt.rows[0].n), activeUnique: num(cnt.rows[0] && cnt.rows[0].active_unique), other: oc ? num(oc.rows[0] && oc.rows[0].n) : 0 };
    }).catch(() => null);
    const rowsSql = (rp) => p.query(`/*q:students-rows samyak:heavy-read*/ SELECT a.enrollment_id, a.student_name, COALESCE(NULLIF(b.branch_name,''), a.branch_code) AS branch, a.course_name, a.status,
         a.net_payable_fee, a.total_paid,
         CASE WHEN UPPER(COALESCE(a.status, '')) ~ '(CANCEL|DROP|REFUND)' THEN 0 ELSE GREATEST(0, COALESCE(a.balance_due, 0)) END AS balance_due, a.admission_date
       FROM admissions a LEFT JOIN branches b ON b.branch_code = a.branch_code ${where}
       ORDER BY a.admission_date DESC NULLS LAST, a.enrollment_id DESC LIMIT $${rp.length - 1} OFFSET $${rp.length}`, rp);
    const [countsR, firstRows] = await Promise.all([countsP, rowsSql(params.concat([pageSize, (page - 1) * pageSize]))]);
    const countApprox = !countsR;
    const counts = countsR ? countsR.value : { n: (page - 1) * pageSize + (firstRows.rows || []).length + ((firstRows.rows || []).length === pageSize ? 1 : 0), activeUnique: 0, other: 0 };
    const pm = pageMathV12146(counts.n, page, pageSize);
    const otherBucketCount = q ? 0 : counts.other;
    const cnt = { rows: [{ active_unique: counts.activeUnique }] };
    const studentsCount = legacyOnly ? otherBucketCount : pm.totalMatched;
    const legacyCount = legacyOnly ? pm.totalMatched : otherBucketCount;
    // The page number is clamped to the last page by pageMath; only then do the rows need a second read.
    const r = pm.page === page ? firstRows : await rowsSql(params.concat([pageSize, (pm.page - 1) * pageSize]));
    const items = (r.rows || []).map((x) => ({ enrolmentId: x.enrollment_id, studentName: x.student_name, branch: x.branch, course: x.course_name, status: x.status,
      totalFeeRs: num(x.net_payable_fee), paidFeeRs: num(x.total_paid), balanceDueRs: num(x.balance_due), admissionDate: toIso(x.admission_date).slice(0, 10) }));
    const bucketsV12153 = q ? null : { students: studentsCount, olderCertificateRecords: legacyCount, total: studentsCount + legacyCount,
      activeUniqueStudents: legacyOnly ? null : num(cnt.rows[0] && cnt.rows[0].active_unique) };
    return res.json({ ok: true, version: VER_V12146, pill, legacyOnly, sort: 'ADMISSION_DATE_DESC', filtersV12160: sfV12160 && sfV12160.active ? sfV12160 : null, ...pageMathV12146(pm.totalMatched, pm.page, pageSize, items.length), buckets: bucketsV12153, items,
      countApprox, countCached: Boolean(countsR && (countsR.cached || countsR.shared || countsR.stale)), queryMs: Date.now() - t0 });
  }));

  // ---- Background enrichment worker: active-revision leader only, single-flight, rate-limited in PG ----
  if (!deps.disableWorker && cleanStr(process.env.SAMYAK_V12146_ENRICH_WORKER) !== '0') {
    const timer = setInterval(async () => {
      const p = getPool();
      if (!hasPool(p) || !isEnabled()) return;
      try {
        const lock = require('./samyak_v12136_global_truth_lock_engine');
        if (lock && typeof lock.isActiveRevisionWorkerLeaderV12136 === 'function' && !(await lock.isActiveRevisionWorkerLeaderV12136(p))) return;
      } catch (_eLease) { /* lease module unavailable → single revision */ }
      await drainEnrichmentOnceV12146(p).catch(() => {});
    }, 20000);
    if (timer && typeof timer.unref === 'function') timer.unref();
  }
}

module.exports = {
  VER_V12146,
  LEGACY_CERT_IMPORT_SQL_V12150,
  ACTIVE_STUDENT_ROW_SQL_V12164,
  PAGE_SIZES_V12146,
  SMART_VIEWS_V12146,
  SORTS_V12146,
  OUTCOMES_V12146,
  FRANCHISE_OUTCOME_MAP_V12146,
  RETAIL_OUTCOME_MAP_V12146,
  SOURCE_BUCKETS_V12146,
  KINDS_V12146,
  DAILY_CALL_TARGET_V12146,
  RETAIL_PHONE_V12146,
  FRANCHISE_PHONE_V12146,
  buildOwnerAliasesV12146,
  resolveOwnerIdentityV12146,
  tierSqlV12146,
  mineSqlV12146,
  viewSqlV12146,
  orderSqlV12146,
  sourceBucketSqlV12146,
  parseStagesV12159,
  buildScopeV12146,
  listLeadsV12146,
  classifySourceV12146,
  diagnoseSourceV12146,
  lastTalkedBadgeV12146,
  temperatureV12146,
  presentRowV12146,
  pageMathV12146,
  parsePageSizeV12146,
  retailScopeV12146,
  populationTierV12146,
  haversineKmV12146,
  territoryIntelV12146,
  partnerBenchmarkV12146,
  icebreakerFranchiseV12146,
  waTemplatesV12146,
  coursePitchV12146,
  isPrivateIpV12146,
  companyDomainV12146,
  searchLinksV12146,
  fetchDomainMetaV12146,
  enrichOneV12146,
  rateForNowV12146,
  drainEnrichmentOnceV12146,
  mountV12146SalesCockpitRoutes,
  // v12.1.72 (Gate 191)
  COLD_START_WINDOW_S_V12172,
  isColdStartTimeoutV12172,
  readWithColdStartRetryV12172,
  warmSalesCockpitPoolV12172,
  // v12.1.77 S-perf (Gate 195 W)
  READ_TX_TIMEOUT_MS_V12177,
  LIST_CACHE_V12177,
  VIEWS_CACHE_V12177,
  CONV_CACHE_V12177,
  isDbBusyErrorV12177,
  withReadTxV12177,
  cacheKeyV12177,
  cachedReadV12177,
  viewCountsV12146
};
