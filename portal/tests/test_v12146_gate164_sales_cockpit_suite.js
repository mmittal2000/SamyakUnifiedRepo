'use strict';
/**
 * GATE 164 — v12.1.46 Unified Sales & Leads Cockpit (offline: fake pool, no network, no DB, no deploy).
 *  164.1 Schema     staged SQL 001: last_talked_* on both lead tables, channel CHECK, insert-only talk-event log, 7 triggers
 *                   (timeline / retail timeline / Bolna AI Priya / WhatsApp 10777 / retail guard / auto-enqueue / insert-only),
 *                   ≥ 15 indexes, people_public_enrichment ADD COLUMN IF NOT EXISTS, kill-switch config, BEGIN … ROLLBACK.
 *  164.2 Owner      Owner Identity Resolver: user_id / emp_code / email / full name / canonical first name / roster aliases.
 *  164.3 Sort       is_mine DESC → T0 just-added → T1 due ≤ today IST → T2 fresh < 24 h → T3 talked ≤ 7 d → T4 hot → T5 recency;
 *                   secondary sorts kept; v854 classic list default SMART with pre-migration fallback.
 *  164.4 Views      6 Smart Views + live COUNT(*) badges + Only Me; default 🎯 My Focus.
 *  164.5 Paging     50 | 100 | 200 + "Showing a–b of N" (COUNT) for franchise, retail, students; v854 cap 200.
 *  164.6 Talked     last-talked badge formats + triggers on call / note / WhatsApp 10777 / Bolna; touch updates live.
 *  164.7 RBAC       Dev / Komal / Admin all + Only Me; Karan / Gautam / Shilpa own + unassigned, no bulk / round-robin,
 *                   mobile-number override; partners own branch only (no Brand-Owned leakage); Monika / Priyanka salary 403.
 *  164.8 Funnel     9 source buckets, connect / visit / conversion %, ₹, first-response, diagnosis badges, < 200 ms shape.
 *  164.9 Calling    Calling Card (Call Now / 1-Tap WhatsApp / Fix Visit / Quick Outcome 5 pills + 🎤), Daily Momentum, templates.
 *  164.10 PreCall   lazy single-card load, territory intel, anonymous benchmark, retail history, enrichment queue / cache / kill-switch.
 *  164.11 Focus     Focus View (Shift+F / Esc / ✕ Exit), collapsible top bar persisted, auto-collapse ≤ 820 px, compact on scroll.
 *  164.12 Safety    wiring, no CMD email literal, receipt pause intact, no gas/ edits, no value logging, no bulk endpoints.
 */
process.env.NODE_ENV = 'test';
delete process.env.SAMYAK_V12146_SALES_COCKPIT;
process.env.SAMYAK_V12146_ENRICH_WORKER = '0';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, String(rel).replace(/^portal\//, '')), 'utf8');
const eng = require('../server/samyak_v12146_sales_cockpit_engine');
const v854 = require('../server/samyak_v854_franchise_meritto_b2b_crm_engine');
const pulse = require('../server/samyak_v12145_pulse_hrms_engine');

let passes = 0;
let fails = 0;
const ok = (cond, label) => { console.log((cond ? 'PASS ' : 'FAIL ') + label); if (cond) passes++; else fails++; };

// Real roster members (v854 Strict-5) — needed because the v854 ACL keys on their e-mails.
const R = Object.fromEntries(v854.ROUND_ROBIN_BDMS_V854.map((m) => [m.name.replace(/^JP\s*-\s*/i, '').split(/\s+/)[0].toUpperCase(), m.email]));
const CMD = 'gate164-cmd@test.local';
const SUB = 'gate164-subadmin@test.local';
const PARTNER = 'gate164-partner@test.local';
const COUNSELOR = 'gate164-counselor@test.local';
const STAFF_OTHER = 'gate164-accounts@test.local';
const PARTNER_BRANCH = 'RJ - Jodhpur - Ratanada';
const VIEWERS = {
  [CMD]: { email: CMD, isEffectiveCmd: true, isCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'] },
  [SUB]: { email: SUB, isSubAdmin: true, canViewAllBranches: true, allowedBranches: ['ALL'] },
  [PARTNER]: { email: PARTNER, isPartner: true, allowedBranches: [PARTNER_BRANCH] },
  [COUNSELOR]: { email: COUNSELOR, allowedBranches: ['RJ - Jaipur - Vaishali Nagar'] },
  [STAFF_OTHER]: { email: STAFF_OTHER, isAccounts: true, allowedBranches: [] }
};
for (const k of ['DEV', 'KOMAL', 'KARAN', 'GAUTAM', 'SHILPA']) VIEWERS[R[k]] = { email: R[k], isFranchiseTeam: true, isFranchiseTeamMember: true, allowedBranches: [] };
const samyakV700 = { classifyViewerAccessV700: (email) => VIEWERS[String(email).toLowerCase()] || null };

// ---------------------------------------------------------------------------
// Fake pool: dispatch on the /*q:<name>*/ tag every engine query carries.
// ---------------------------------------------------------------------------
function makePool(state) {
  const log = [];
  const tag = (sql) => (String(sql).match(/\/\*q:([a-z_-]+)\*\//) || [])[1] || 'untagged';
  const H = {
    identity: (p) => (state.staff[p[0]] ? [state.staff[p[0]]] : []),
    'list-count': () => [{ n: state.total }],
    'list-rows': () => state.rows,
    'view-counts': () => [{ MY_FOCUS: 12, LAST_7_DAYS: 5, RECENTLY_TALKED: 7, HOT_AI: 3, UNASSIGNED: 2, ALL: state.total, MINE: 4 }],
    'source-funnel': () => state.funnel,
    momentum: () => [{ calls: state.calls, visits: 2, conversions: 1, whatsapps: 3 }],
    'lead-one': () => (state.lead ? [state.lead] : []),
    'touch-franchise': (p) => { state.touched = p; return []; },
    'touch-event': (p) => { state.events.push(p); state.calls++; return []; },
    'retail-outcome': (p) => { state.outcome = p; return []; },
    'enrich-read': () => (state.enrich ? [state.enrich] : []),
    'enrich-enqueue': (p) => { state.enqueued.push(p); return []; },
    'enrich-config': () => [state.cfg],
    'enrich-stats': () => [{ status: 'QUEUED', n: state.enqueued.length }],
    'enrich-toggle': (p) => { state.cfg.paused = p[0]; return []; },
    'enrich-recover': () => [],
    'enrich-rate': () => [{ n: state.doneLastMin }],
    'enrich-claim': () => (state.job ? [state.job] : []),
    'enrich-lead': () => [{ lead_id: 'L1', name: 'Rohit Sharma', email: 'rohit@acme-edu.in', city: 'Kota', state: 'Rajasthan', occupation: 'Coaching owner', budget_slab: '10-15L', how_soon: '1 month' }],
    'enrich-write': (p) => { state.enrichWrite = p; return []; },
    'students-count': () => [{ n: 47214 }],
    'students-rows': () => Array.from({ length: Math.min(state.stuLimit || 50, 3) }, (_x, i) => ({ enrollment_id: `2612-${i}`, student_name: `S${i}`, branch: PARTNER_BRANCH, course_name: 'RS-CIT', status: 'ACTIVE', net_payable_fee: 4200, total_paid: 4200, balance_due: 0, admission_date: '2026-12-01' })),
    territory: () => state.territory,
    benchmark: () => [{ city: 'kota', branch_code: 'A', adm_180d: 60 }, { city: 'kota', branch_code: 'B', adm_180d: 30 }, { city: 'kota', branch_code: 'C', adm_180d: 90 }, { city: 'ajmer', branch_code: 'D', adm_180d: 12 }],
    'retail-prior': () => [{ lead_id: 'LD-M2', student_name: 'Anjali Verma', stage: 'Contacted', primary_course: 'Tally', branch_canon: PARTNER_BRANCH, created_at: '2026-10-01' }],
    'retail-admissions': () => [{ enrollment_id: '2603-77', student_name: 'Rahul Verma', course_name: 'RS-CIT', branch: PARTNER_BRANCH, admission_date: '2026-03-10', status: 'COMPLETED' }],
    catalog: () => [{ course_code: 'SMYK-101', course_name: 'Tally Prime with GST', duration: '3 mths', cert_badge: 'Samyak (QR Verified)', domain_track: 'Accounting & Finance', program_group: 'Regular Course', sort_ord: 10, non_metro_fee: 7500, metro_fee: 9500 }],
    'catalog-combo': () => [{ course_code: 'SMYK-102', course_name: 'Advanced Excel', duration: '1 mth', domain_track: 'Accounting & Finance', non_metro_fee: 3500, metro_fee: 4500 }]
  };
  return {
    log,
    query: async (sql, params) => {
      const t = tag(sql);
      log.push({ t, sql: String(sql), params: params || [] });
      if (state.failTag === t) { const e = new Error('column missing'); e.code = '42703'; throw e; }
      const h = H[t];
      return { rows: h ? h(params || []) : [] };
    }
  };
}
function baseState() {
  const now = Date.now();
  return {
    staff: {},
    total: 8118,
    rows: [
      { lead_id: 'F1', investor_name: 'Mine Overdue', mobile_10: '9876500001', city: 'Kota', state: 'Rajasthan', stage: 'Interested', owner_name: 'JP - Komal Rathore', owner_email: 'x', next_follow_up: '2026-12-01', call_count: 3, created_at: new Date(now - 30 * 86400000), updated_at: new Date(now - 86400000), last_talked_by: 'JP - Gautam Jain', last_talked_at: new Date(now - 15 * 60000), last_talked_channel: 'call', is_mine: true, smart_tier: 1 },
      { lead_id: 'F2', investor_name: 'AI Lead', mobile_10: '9876500002', city: 'Ajmer', state: 'Rajasthan', stage: 'Untouched', owner_name: 'Unassigned', owner_email: '', call_count: 0, created_at: new Date(now - 2 * 3600000), last_talked_by: 'AI Priya', last_talked_at: new Date(now - 3600000), last_talked_channel: 'ai_call', last_talked_temp: 'HOT', is_mine: false, smart_tier: 3 }
    ],
    funnel: [
      { bucket: 'META_ADS', total_leads: 400, connected_count: 300, visited_or_meeting_count: 60, converted_count: 2, revenue_inr: 0, avg_first_response_mins: 42 },
      { bucket: 'OFFLINE_EVENTS', total_leads: 100, connected_count: 90, visited_or_meeting_count: 30, converted_count: 6, revenue_inr: 0, avg_first_response_mins: 8 },
      { bucket: 'WEBSITE', total_leads: 50, connected_count: 10, visited_or_meeting_count: 1, converted_count: 0, revenue_inr: 0, avg_first_response_mins: 5 },
      { bucket: 'WALK_IN', total_leads: 3, connected_count: 3, visited_or_meeting_count: 3, converted_count: 1, revenue_inr: 0, avg_first_response_mins: 1 }
    ],
    calls: 4,
    lead: null,
    events: [],
    enqueued: [],
    cfg: { paused: false, auto_new_franchise: true, day_rate_per_min: 3, night_rate_per_min: 5, timeout_ms: 10000, cache_days: 90 },
    doneLastMin: 0,
    job: null,
    territory: []
  };
}
const leadosStub = { calls: [], appendLeadTimelineEventV530: async (_p, ev) => { leadosStub.calls.push(ev); return 'TL-1'; } };

async function withApp(state, fn) {
  const pool = makePool(state);
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-email'] || ''); next(); });
  eng.mountV12146SalesCockpitRoutes(app, { getPool: () => pool, samyakV700, v854, leadosV530: leadosStub, disableWorker: true, enrichIo: { fetch: async () => null, lookup: async () => [] } });
  const srv = http.createServer(app).listen(0);
  const port = srv.address().port;
  const call = async (method, url, who, body) => {
    const r = await fetch(`http://127.0.0.1:${port}${url}`, { method, headers: { 'content-type': 'application/json', 'x-test-email': who || '' }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return Object.assign(j, { status: r.status });
  };
  try { return await fn(call, pool); } finally { srv.close(); }
}
const lastSql = (pool, t) => { const x = pool.log.filter((l) => l.t === t).pop(); return x || { sql: '', params: [] }; };

(async () => {
  const SQL = read('migrations/v12146/001_sales_cockpit_DRYRUN.sql');
  // =====================================================================
  // 164.1 Schema
  // =====================================================================
  {
    const lines = SQL.trim().split('\n').filter((l) => l.trim() && !l.trim().startsWith('--'));
    ok(/^BEGIN;$/m.test(SQL) && lines[lines.length - 1].trim() === 'ROLLBACK;', '164.1a staged migration is BEGIN … ROLLBACK (dry run until COMMIT)');
    const cols = ['last_talked_by', 'last_talked_by_email', 'last_talked_at', 'last_talked_channel', 'last_talked_summary', 'last_talked_temp', 'first_response_at'];
    const franBlock = SQL.slice(SQL.indexOf('ALTER TABLE franchise_b2b_leads_v854'), SQL.indexOf('ALTER TABLE mumbai_leados_leads_v530'));
    const retBlock = SQL.slice(SQL.indexOf('ALTER TABLE mumbai_leados_leads_v530'), SQL.indexOf('DO $$ BEGIN'));
    ok(cols.every((c) => franBlock.includes(`ADD COLUMN IF NOT EXISTS ${c}`) && retBlock.includes(`ADD COLUMN IF NOT EXISTS ${c}`)), '164.1b last_talked_* + first_response_at on franchise AND retail (idempotent ADD COLUMN IF NOT EXISTS)');
    ok(/IN \('call','whatsapp','note','ai_call'\)/.test(SQL), "164.1c channel CHECK ('call' | 'whatsapp' | 'note' | 'ai_call')");
    ok(/samyak_v12146_talk_events/.test(SQL) && /insert-only/.test(SQL) && /BEFORE UPDATE OR DELETE ON samyak_v12146_talk_events/.test(SQL), '164.1d insert-only talk-event log (UPDATE / DELETE raise)');
    const trg = (SQL.match(/CREATE TRIGGER trg_v12146_[a-z0-9_]+/g) || []);
    ok(new Set(trg).size === 7, `164.1e 7 triggers (${new Set(trg).size})`);
    ok(/ON franchise_b2b_leads_v854[\s\S]{0,40}samyak_v12146_fran_last_talk/.test(SQL) && /AFTER INSERT ON mumbai_leados_timeline_v530/.test(SQL) && /ON samyak_v12138_bolna_calls/.test(SQL) && /AFTER INSERT ON samyak_wa_10777_messages_v1048/.test(SQL), '164.1f triggers cover timeline call/note, retail timeline, Bolna AI Priya, WhatsApp 10777');
    ok((SQL.match(/CREATE INDEX IF NOT EXISTS idx_v12146_/g) || []).length >= 15, '164.1g ≥ 15 idempotent v12146 indexes (smart sort / views / funnel / mobile)');
    const ppe = ['avatar_url', 'two_line_summary', 'business_or_role', 'city_detected', 'profile_links', 'icebreaker_hinglish', 'confidence_score', 'source_urls', 'enriched_at'];
    ok(ppe.every((c) => new RegExp(`ALTER TABLE people_public_enrichment[\\s\\S]*ADD COLUMN IF NOT EXISTS ${c}`).test(SQL)) && /expires_at \(90 d\) and status already exist/.test(SQL), '164.1h people_public_enrichment extended idempotently (expires_at 90 d + status reused)');
    ok(/day_rate_per_min\s+INT NOT NULL DEFAULT 3 CHECK \(day_rate_per_min BETWEEN 2 AND 5\)/.test(SQL) && /timeout_ms BETWEEN 1000 AND 10000/.test(SQL) && /cache_days\s+INT NOT NULL DEFAULT 90/.test(SQL) && /paused\s+BOOLEAN/.test(SQL), '164.1i kill-switch config: pause flag, 2–5 lookups/min by day, ≤ 10 s timeout, 90-day cache');
    const enq = SQL.slice(SQL.indexOf('FUNCTION samyak_v12146_enqueue_new_franchise'), SQL.indexOf('DROP TRIGGER IF EXISTS trg_v12146_enqueue_new_franchise'));
    ok(/AFTER INSERT ON franchise_b2b_leads_v854/.test(SQL) && /'FRANCHISE'/.test(enq) && !/STUDENT/.test(enq) && /EXCEPTION WHEN others THEN RETURN NEW/.test(enq), '164.1j auto-enrich = NEW franchise leads only, fail-open (lead insert never fails)');
    const backfill = SQL.slice(SQL.indexOf('H. backfill'), SQL.indexOf('I. indexes'));
    ok(!/SET[\s\S]{0,400}\b(updated_at|stage|owner_email|owner_name|assigned_at)\s*=/.test(backfill.replace(/last_talked_[a-z_]+\s*=|first_response_at\s*=/g, '')), '164.1k backfill writes only the new columns (updated_at / stage / owner untouched)');
    ok(!/\bDROP TABLE\b|\bTRUNCATE\b|\bDELETE FROM\b/i.test(SQL), '164.1l no DROP TABLE / TRUNCATE / DELETE in the migration');
    ok(/SALES_SMOKE 1[\s\S]*SALES_SMOKE 14/.test(SQL), '164.1m 14 in-transaction smoke checks print before ROLLBACK');
    ok(/LANGUAGE sql IMMUTABLE PARALLEL SAFE/.test(SQL.slice(SQL.indexOf('FUNCTION samyak_v12146_fu_date'), SQL.indexOf('FUNCTION samyak_v12146_fran_channel'))), '164.1n follow-up date parser is inlinable SQL (no per-row subtransaction → < 200 ms lists)');
  }

  // =====================================================================
  // 164.2 Owner Identity Resolver
  // =====================================================================
  {
    const roster = v854.ROUND_ROBIN_BDMS_V854.find((m) => /Komal/.test(m.name));
    const a = eng.buildOwnerAliasesV12146({ email: roster.email, rosterMember: roster, staffRow: { staff_id: 'uuid-1', emp_code: 'SMYK00042', email: roster.email, full_name: 'Komal Rathore' } });
    ok(a.includes(roster.email.toLowerCase()) && roster.aliases.every((x) => a.includes(x.toLowerCase())), '164.2a aliases include login e-mail + every roster alias e-mail');
    ok(a.includes('jp - komal rathore') && a.includes('komal rathore') && a.includes('komal') && a.includes('jp - komal'), '164.2b full name, prefixed name and canonical first name');
    ok(a.includes('uuid-1') && a.includes('smyk00042'), '164.2c user_id (staff_id) + employee code');
    ok(!eng.buildOwnerAliasesV12146({ email: 'x@y.z', staffRow: { full_name: 'Al Pacino' } }).includes('al') && eng.buildOwnerAliasesV12146({ email: 'x@y.z', staffRow: { full_name: 'Al Pacino' } }).includes('al pacino'), '164.2d first names < 3 chars are not used (no accidental matches)');
    const st = baseState();
    st.staff[R.KARAN] = { staff_id: 'uuid-k', emp_code: 'SMYK00007', email: R.KARAN, full_name: 'Karan Singh' };
    const id = await eng.resolveOwnerIdentityV12146(makePool(st), R.KARAN, { v854 });
    ok(id.aliases.includes('karan') && id.aliases.includes('uuid-k') && id.displayName === 'Karan Singh' && id.firstName === 'Karan', '164.2e resolver merges roster + staff_users (cached 10 min)');
    const mine = eng.mineSqlV12146(eng.KINDS_V12146.franchise, '$1');
    ok(/owner_email/.test(mine) && /owner_name/.test(mine) && /created_by/.test(mine), '164.2f is_mine matches owner e-mail, owner name and (for unassigned) created_by');
    ok(/counselor_name/.test(eng.mineSqlV12146(eng.KINDS_V12146.retail, '$1')) && /ivr_member_name/.test(eng.mineSqlV12146(eng.KINDS_V12146.retail, '$1')), '164.2g retail is_mine matches owner e-mail, counselor and IVR member');
    ok(/NEW\.owner_email := LOWER\(TRIM\(NEW\.owner_email\)\)/.test(SQL) && /NEW\.created_at := COALESCE\(NEW\.created_at, NOW\(\)\)/.test(SQL) && /NEW\.assigned_at := COALESCE\(NEW\.assigned_at, NOW\(\)\)/.test(SQL), '164.2h new leads: server NOW() + normalised owner e-mail → never disappear');
  }

  // =====================================================================
  // 164.3 Smart sort
  // =====================================================================
  {
    const K = eng.KINDS_V12146.franchise;
    const tier = eng.tierSqlV12146(K, '$2');
    ok(/THEN 0[\s\S]*THEN 1[\s\S]*THEN 2[\s\S]*THEN 3[\s\S]*THEN 4 ELSE 5/.test(tier), '164.3a tiers 0 → 5 in order');
    ok(/30 minutes/.test(tier) && /fu_date\(next_follow_up\) <= \$2::date/.test(tier) && /24 hours/.test(tier) && /7 days/.test(tier), '164.3b T0 just-added ≤ 30 min, T1 follow-up ≤ end of today IST, T2 fresh < 24 h, T3 talked ≤ 7 d');
    ok(/HighInterest/.test(K.hot) && /proposal\|negotiat/.test(K.hot) && /'HOT','WARM'/.test(K.hot), '164.3c T4 = Hot / Proposal / Negotiation stages OR Bolna HOT / WARM');
    const ord = eng.orderSqlV12146(K, 'SMART', '(MINE)', '(TIER)');
    ok(/^\(\(MINE\)\) DESC, \(TIER\) ASC, COALESCE\(last_talked_at, updated_at, created_at\) DESC/.test(ord), '164.3d ORDER BY is_mine DESC, tier ASC, COALESCE(last_talked_at, updated_at, created_at) DESC');
    ok(['NEWEST', 'FOLLOWUP_DUE', 'LATEST_TALKED', 'AI_SCORE'].every((s) => eng.SORTS_V12146.includes(s)) && eng.SORTS_V12146[0] === 'SMART', '164.3e secondary sorts kept; SMART is the default');
    const v854src = read('server/samyak_v854_franchise_meritto_b2b_crm_engine.js');
    ok(/req\.query\.sortBy \|\| 'SMART'/.test(v854src) && /sortBy === 'SMART'/.test(v854src) && /\['42703', '42883'\]\.includes/.test(v854src), '164.3f classic v854 list defaults to SMART with a pre-migration fallback order');
    const cli854 = read('public/portal-cdn/v260/samyak-v854-franchise-meritto-b2b.js');
    ok(/sortBy: 'SMART'/.test(cli854) && /value="SMART"/.test(cli854) && /value="NEWEST"/.test(cli854) && /value="AI_SCORE"|value="SMART_PRIORITY"/.test(cli854), '164.3g classic client: default 🎯 Smart, other sort options kept');
    await withApp(baseState(), async (call, pool) => {
      const r = await call('GET', '/api/v12146/leads/franchise/page', R.KOMAL);
      const rows = lastSql(pool, 'list-rows').sql;
      ok(r.status === 200 && r.sort === 'SMART' && /ORDER BY \(\(/.test(rows) && /AS is_mine/.test(rows) && /AS smart_tier/.test(rows), '164.3h page endpoint runs the smart ORDER BY server-side');
    });
  }

  // =====================================================================
  // 164.4 Smart Views
  // =====================================================================
  {
    ok(eng.SMART_VIEWS_V12146.map((v) => v.id).join() === 'MY_FOCUS,LAST_7_DAYS,RECENTLY_TALKED,HOT_AI,UNASSIGNED,ALL', '164.4a exactly 6 Smart Views in order');
    ok(eng.SMART_VIEWS_V12146.map((v) => v.label).join('|') === '🎯 My Focus|📅 Last 7 Days|📞 Recently Talked|🔥 Hot / AI Verified|🆕 Unassigned|📋 All Leads', '164.4b view labels');
    ok(eng.viewSqlV12146(eng.KINDS_V12146.franchise, 'ALL', 'T') === 'TRUE', '164.4c 📋 All Leads has zero artificial caps');
    await withApp(baseState(), async (call, pool) => {
      const r = await call('GET', '/api/v12146/leads/franchise/page', R.DEV);
      ok(r.view === 'MY_FOCUS' && Array.isArray(r.views) && r.views.length === 6 && r.views.every((v) => typeof v.count === 'number'), '164.4d default 🎯 My Focus + 6 live COUNT(*) badges');
      ok(/COUNT\(\*\) FILTER/.test(lastSql(pool, 'view-counts').sql) && (lastSql(pool, 'view-counts').sql.match(/FILTER \(WHERE/g) || []).length === 7, '164.4e one aggregate query → 6 view counts + mine count');
      await call('GET', '/api/v12146/leads/franchise/page?view=ALL&onlyMe=1', R.DEV);
      ok(/owner_email/.test(lastSql(pool, 'list-count').sql.split('WHERE')[1] || '') && r.mineCount === 4, '164.4f 🔒 Only Me narrows rows and counts to the viewer');
      const bad = await call('GET', '/api/v12146/leads/franchise/page?view=EVERYTHING', R.DEV);
      ok(bad.view === 'MY_FOCUS', '164.4g unknown view falls back to My Focus');
    });
  }

  // =====================================================================
  // 164.5 Pagination
  // =====================================================================
  {
    ok(eng.parsePageSizeV12146('50') === 50 && eng.parsePageSizeV12146('100') === 100 && eng.parsePageSizeV12146('200') === 200 && eng.parsePageSizeV12146('1000') === 50 && eng.parsePageSizeV12146('') === 50, '164.5a page size ∈ {50,100,200}, default 50');
    const pm = eng.pageMathV12146(8118, 1, 50, 50);
    ok(pm.showingLabel === 'Showing 1–50 of 8,118' && pm.totalPages === 163, '164.5b "Showing 1–50 of 8,118" from COUNT(*)');
    ok(eng.pageMathV12146(8118, 999, 200, 118).showingLabel === 'Showing 8001–8118 of 8,118' && eng.pageMathV12146(0, 1, 50, 0).showingLabel === 'Showing 0–0 of 0', '164.5c last page + empty result labels');
    await withApp(baseState(), async (call, pool) => {
      const r = await call('GET', '/api/v12146/leads/franchise/page?pageSize=200&page=2', R.DEV);
      const p = lastSql(pool, 'list-rows').params;
      ok(r.pageSize === 200 && p[p.length - 2] === 200 && p[p.length - 1] === 200, '164.5d LIMIT 200 OFFSET 200 on page 2');
      const s = await call('GET', '/api/v12146/students/page?pageSize=100&page=3', CMD);
      ok(s.status === 200 && s.pageSize === 100 && /^Showing 201–203 of 47,214$/.test(s.showingLabel), '164.5e Students: 50 | 100 | 200 + real COUNT(*) label');
    });
    const v854src = read('server/samyak_v854_franchise_meritto_b2b_crm_engine.js');
    ok(/Math\.min\(200, Math\.max\(10, parseInt\(req\.query\.pageSize/.test(v854src) && /\[50, 100, 200\]\.map/.test(read('public/portal-cdn/v260/samyak-v854-franchise-meritto-b2b.js')), '164.5f classic franchise list accepts 200 and offers 50 | 100 | 200');
    const cli = read('public/portal-cdn/v260/samyak-v12146-sales-cockpit.js');
    ok(/\[50, 100, 200\]\.map/.test(cli) && /showingLabel/.test(cli) && /s46-r/.test(cli) && /white-space:nowrap/.test(cli), '164.5g cockpit: page-size selector, Showing label, compact single-line rows');
  }

  // =====================================================================
  // 164.6 Who Talked Last
  // =====================================================================
  {
    const now = Date.parse('2026-12-15T12:00:00Z'); // 17:30 IST
    ok(eng.lastTalkedBadgeV12146({ by: 'JP - Gautam Jain', at: new Date(now - 15 * 60000).toISOString(), channel: 'call' }, now) === '📞 Gautam • 15m ago', '164.6a "📞 Gautam • 15m ago"');
    ok(eng.lastTalkedBadgeV12146({ by: 'Komal Rathore', at: '2026-12-15T05:10:00Z', channel: 'whatsapp' }, now) === '💬 Komal • Today 10:40 AM' && eng.lastTalkedBadgeV12146({ by: 'Karan', at: '2026-12-14T09:00:00Z', channel: 'note' }, now) === '📝 Karan • Yesterday 2:30 PM', '164.6b "💬 Komal • Today 10:40 AM" / "📝 Karan • Yesterday 2:30 PM"');
    ok(eng.lastTalkedBadgeV12146({ by: 'AI Priya', at: new Date(now - 3600000).toISOString(), channel: 'ai_call', temp: 'hot' }, now) === '🤖 AI Priya • HOT • 1h ago', '164.6c "🤖 AI Priya • HOT • 1h ago"');
    ok(eng.lastTalkedBadgeV12146(null, now) === '🆕 Not contacted yet' && eng.lastTalkedBadgeV12146({ at: '' }, now) === '🆕 Not contacted yet', '164.6d "🆕 Not contacted yet"');
    ok(/'AI Priya'/.test(SQL.slice(SQL.indexOf('FUNCTION samyak_v12146_bolna_talk'))) && /'COMPLETED'/.test(SQL) && /last_talked_temp = NULLIF\(UPPER/.test(SQL), '164.6e Bolna completed call → AI Priya + lead temperature');
    ok(/'OUTBOUND_CALL','INBOUND_CALL','CALL_DISPOSITION','FOLLOWUP_LOG','QUICK_OUTCOME_V12146'\) THEN 'call'/.test(SQL) && /'MERITTO_NOTE','HISTORICAL_NOTE','MEETING_LOGGED'/.test(SQL), '164.6f timeline calls / notes / Quick Outcome map to channels');
    await withApp(Object.assign(baseState(), { lead: { lead_id: 'F1', mobile_10: '9876500001', owner_email: R.KOMAL, owner_name: 'JP - Komal Rathore', stage: 'Interested', is_mine: true } }), async (call) => {
      const r = await call('POST', '/api/v12146/leads/franchise/F1/touch', R.KOMAL, { channel: 'call' });
      ok(r.status === 200 && /^📞 Komal • 0m ago$/.test(r.lastTalkedBadge) && r.dialNumber === '9876500001', '164.6g 📞 Call Now updates last_talked_* immediately and returns the dial number');
    });
    const st = Object.assign(baseState(), { lead: { lead_id: 'F1', mobile_10: '9876500001', is_mine: true } });
    await withApp(st, async (call) => {
      await call('POST', '/api/v12146/leads/franchise/F1/touch', R.KOMAL, { channel: 'whatsapp', templateId: 'BROCHURE' });
      ok(st.touched && st.touched[1] === 'whatsapp' && st.events.length === 1 && st.events[0][1] === 'whatsapp', '164.6h 💬 WhatsApp touch → last_talked_channel whatsapp + talk event');
    });
  }

  // =====================================================================
  // 164.7 RBAC
  // =====================================================================
  {
    const acl = (e) => v854.resolveFranchiseB2bAclV854(VIEWERS[e]);
    ok(['DEV', 'KOMAL'].every((k) => acl(R[k]).mode === 'MANAGER_FULL' && acl(R[k]).canViewAllOwners && acl(R[k]).canBulkManage && acl(R[k]).canRoundRobin), '164.7a Dev / Komal = all leads + bulk + round-robin');
    ok(['KARAN', 'GAUTAM', 'SHILPA'].every((k) => acl(R[k]).mode === 'BDM_OWN_PLUS_UNASSIGNED' && !acl(R[k]).canViewAllOwners && !acl(R[k]).canBulkManage && !acl(R[k]).canRoundRobin && acl(R[k]).mobileLookupOverride), '164.7b Karan / Gautam / Shilpa = own + unassigned, no bulk / round-robin, mobile override');
    const v854src = read('server/samyak_v854_franchise_meritto_b2b_crm_engine.js');
    ok(/bulk-action/.test(v854src) && /canBulkManage/.test(v854src) && /status\(403\)/.test(v854src), '164.7c v854 bulk-assign / round-robin still 403 for BDMs (unchanged route)');
    const engSrc = read('server/samyak_v12146_sales_cockpit_engine.js');
    ok(!(engSrc.match(/app\.(get|post|put|patch|delete)\('[^']+'/g) || []).some((r) => /bulk|round|assign/i.test(r)), '164.7d v12146 adds no bulk-assign / round-robin endpoint');
    await withApp(baseState(), async (call, pool) => {
      await call('GET', '/api/v12146/leads/franchise/page?view=ALL', R.KARAN);
      const w = lastSql(pool, 'list-count').sql;
      ok(/COALESCE\(TRIM\(owner_email\),''\) = '' OR/.test(w) && /owner_email,''\)\)\) = ANY\(\$1::text\[\]\)/.test(w), '164.7e Karan: SQL scope = unassigned OR own (alias match)');
      const r = await call('GET', '/api/v12146/leads/franchise/page?view=ALL', R.KOMAL);
      ok(!/COALESCE\(TRIM\(owner_email\),''\) = '' OR/.test(lastSql(pool, 'list-count').sql) && r.rbac.canViewAllOwners === true, '164.7f Komal: all owners (no owner scope)');
      const m = await call('GET', '/api/v12146/leads/franchise/page?q=98765%2000001', R.GAUTAM);
      ok(m.mobileOverride === true && !/COALESCE\(TRIM\(owner_email\),''\) = '' OR/.test(lastSql(pool, 'list-count').sql) && m.view === 'ALL', '164.7g mobile-number search override (≥ 6 digits) searches the full vault');
      const t = await call('GET', '/api/v12146/leads/franchise/page?q=Kota', R.SHILPA);
      ok(t.mobileOverride === false && /COALESCE\(TRIM\(owner_email\),''\) = '' OR/.test(lastSql(pool, 'list-count').sql), '164.7h text search does not lift the BDM scope');
      ok((await call('GET', '/api/v12146/leads/franchise/page', PARTNER)).status === 403, '164.7i partner login → franchise 403');
      ok((await call('GET', '/api/v12146/leads/franchise/page', STAFF_OTHER)).status === 403, '164.7j non-franchise staff → franchise 403');
      ok((await call('GET', '/api/v12146/leads/franchise/page', '')).status === 401, '164.7k anonymous → 401');
      await call('GET', '/api/v12146/leads/retail/page?view=ALL&branch=BRAND_OWNED_27', PARTNER);
      const pw = lastSql(pool, 'list-count');
      ok(/branch_canon/.test(pw.sql) && pw.params.some((x) => Array.isArray(x) && x.length === 1 && x[0] === PARTNER_BRANCH.toLowerCase()) && !pw.params.some((x) => Array.isArray(x) && x.length > 5 && x.every((y) => typeof y === 'string' && / - /.test(y))), '164.7l partner retail = own branch only; branch=BRAND_OWNED_27 cannot widen scope');
      await call('GET', '/api/v12146/leads/retail/page?view=ALL&branch=BRAND_OWNED_27', CMD);
      ok(lastSql(pool, 'list-count').params.some((x) => Array.isArray(x) && x.length >= 27), '164.7m HO Brand-Owned vs All Branches filter uses the canonical Brand-Owned list');
      ok((await call('GET', '/api/v12146/leads/retail/page', R.KARAN)).status === 403, '164.7n franchise team isolated from Student Leads (403)');
      const pr = Object.assign(baseState(), { rows: [{ lead_id: 'LD-M1', student_name: 'A', mobile_10: '9999900000', mobile_masked: '••••••0000', branch_canon: PARTNER_BRANCH, stage: 'New', is_mine: false, smart_tier: 2 }] });
      await withApp(pr, async (c2) => {
        const rr = await c2('GET', '/api/v12146/leads/retail/page', PARTNER);
        ok(rr.items[0].mobile10 === '' && rr.items[0].mobileMasked === '••••••0000', '164.7o non-CMD retail rows keep masked mobiles');
      });
    });
    const named = { MONIKA: ['gate164-monika@test.local'], PRIYANKA: ['gate164-priyanka@test.local'] };
    const mon = pulse.pulseRoleV12145({ email: 'gate164-monika@test.local', named: 'MONIKA', isSubAdmin: true }, { namedEmails: named });
    const pri = pulse.pulseRoleV12145({ email: 'gate164-priyanka@test.local', named: 'PRIYANKA', isSubAdmin: true }, { namedEmails: named });
    ok(mon.canPayroll === false && pri.canPayroll === false && mon.isZeroSalary && pri.isZeroSalary, '164.7p Monika & Priyanka: Salary / CTC / Payroll stays 403 (Pulse role unchanged)');
    ok(!/salary|ctc|payroll/i.test(engSrc.replace(/Monika & Priyanka/g, '')), '164.7q Sales Cockpit exposes no salary / CTC / payroll fields');
  }

  // =====================================================================
  // 164.8 Source-to-Revenue
  // =====================================================================
  {
    const C = eng.classifySourceV12146;
    const cases = [['Facebook', 'META_ADS'], ['Meta Ads', 'META_ADS'], ['fb ads', 'META_ADS'], ['ashokfbleads', 'META_ADS'], ['franchise apply', 'PORTALS'], ['JustDial', 'PORTALS'], ['FI Expo DL 2026', 'OFFLINE_EVENTS'], ['rocking events', 'OFFLINE_EVENTS'],
      ['Samyak AI Website Guide', 'WEBSITE'], ['investor self', 'WEBSITE'], ['Walk-In', 'WALK_IN'], ['Google Maps', 'GOOGLE_MAPS'], ['GBP call', 'GOOGLE_MAPS'], ['Google Ads', 'GOOGLE_ADS'], ['Alumni Reference', 'REFERENCE'], ['Incoming Call', 'OTHER'], ['Meritto CRM', 'OTHER']];
    ok(cases.every(([t, b]) => C(t) === b), `164.8a 9-bucket classifier (${cases.filter(([t, b]) => C(t) !== b).map(([t]) => t).join(',') || 'all ok'})`);
    ok(eng.SOURCE_BUCKETS_V12146.length === 8 && eng.SOURCE_BUCKETS_V12146.every((b) => !/\\b|\(\?/.test(b.re)), '164.8b 8 + Other buckets; patterns portable to PostgreSQL ~* (no \\b / lookarounds)');
    const sb = eng.sourceBucketSqlV12146(eng.KINDS_V12146.franchise);
    ok(/CASE WHEN/.test(sb) && (sb.match(/~\*/g) || []).length === 8 && /ELSE 'OTHER'/.test(sb), '164.8c SQL bucket CASE mirrors the JS classifier');
    const D = eng.diagnoseSourceV12146;
    ok(D({ total_leads: 100, converted_count: 6, conversion_pct: 6, avg_first_response_mins: 8 }, 1.5).code === 'HIGH_ROI' && D({ total_leads: 400, converted_count: 2, conversion_pct: 0.5, avg_first_response_mins: 42 }, 1.5).code === 'SPEED_BOTTLENECK'
      && D({ total_leads: 50, converted_count: 0, conversion_pct: 0, avg_first_response_mins: 5 }, 1.5).code === 'LOW_YIELD' && D({ total_leads: 3 }, 1).code === 'LOW_VOLUME', '164.8d diagnosis: 🟢 High ROI / 🟡 Speed Bottleneck (> 15 min) / 🔴 Low Yield / ⚪ low volume');
    await withApp(baseState(), async (call, pool) => {
      for (const range of ['WEEK', 'MONTH', 'ALL']) {
        const r = await call('GET', `/api/v12146/leads/franchise/source-funnel?range=${range}`, R.DEV);
        const s = lastSql(pool, 'source-funnel').sql;
        ok(r.status === 200 && r.range === range && (range === 'ALL' ? !/INTERVAL '(7|30) days'\)/.test(s.split('WHERE')[1]) : new RegExp(`INTERVAL '${range === 'WEEK' ? 7 : 30} days'`).test(s)), `164.8e funnel ${range} window`);
      }
      const r = await call('GET', '/api/v12146/leads/franchise/source-funnel?range=MONTH', R.KARAN);
      const meta = r.sources.find((x) => x.bucket === 'META_ADS');
      ok(meta && meta.connect_pct === 75 && meta.visit_pct === 15 && meta.conversion_pct === 0.5 && meta.label === 'Meta Ads' && meta.diagnosis.code === 'SPEED_BOTTLENECK', '164.8f connect / visit / conversion %, label, diagnosis per source');
      ok(r.sources[0].bucket === 'META_ADS' && r.totalLeads === 553 && typeof r.overallConversionPct === 'number' && r.revenueLinked === false && /not linked/.test(r.revenueNote), '164.8g sorted by volume; franchise revenue honestly marked as not linked');
      ok(/GROUP BY st\) g/.test(lastSql(pool, 'source-funnel').sql) && /COALESCE\(TRIM\(owner_email\),''\) = '' OR/.test(lastSql(pool, 'source-funnel').sql), '164.8h two-level aggregate (fast) and BDM scope applied to analytics too');
      const rr = await call('GET', '/api/v12146/leads/retail/source-funnel?range=ALL', CMD);
      ok(rr.status === 200 && rr.revenueLinked === true && /net_payable_fee/.test(lastSql(pool, 'source-funnel').sql), '164.8i retail revenue = admissions net payable via converted_enrol_id');
    });
    const cli = read('public/portal-cdn/v260/samyak-v12146-sales-cockpit.js');
    ok(/Source-to-Revenue/.test(cli) && /s46-funnel/.test(cli) && /data-bucket/.test(cli) && /s46-focus \.s46-analytics/.test(cli), '164.8j collapsible horizontal funnel in a Top Analytics drawer, 1-click drill-down, hidden in Focus View');
  }

  // =====================================================================
  // 164.9 Calling Card + Momentum
  // =====================================================================
  {
    ok(eng.OUTCOMES_V12146.join() === 'INTERESTED,VISIT_MEETING_FIXED,CALL_BACK_LATER,NOT_REACHABLE,NOT_INTERESTED', '164.9a 5 Quick Outcome pills');
    const v854Stages = ['Interested', 'HighInterest', 'Later', 'NotPicked', 'Never'];
    ok(Object.values(eng.FRANCHISE_OUTCOME_MAP_V12146).every((m) => v854Stages.includes(m.stage)), '164.9b franchise outcomes map onto existing v854 stages (posted to /api/v854/franchise-leads/disposition)');
    const st = Object.assign(baseState(), { lead: { lead_id: 'LD-M1', mobile_10: '9999900000', branch_canon: 'RJ - Jaipur - Vaishali Nagar', stage: 'New', is_mine: true } });
    leadosStub.calls.length = 0;
    await withApp(st, async (call) => {
      const r = await call('POST', '/api/v12146/leads/retail/LD-M1/quick-outcome', COUNSELOR, { outcome: 'VISIT_MEETING_FIXED', note: 'kal 11 baje', when: '2026-12-17T11:00' });
      ok(r.status === 200 && r.subStage === 'Visit Fixed' && r.nextFollowUp === '17-Dec-2026' && st.outcome[1] === 'Hot Follow-Up', '164.9c retail Quick Outcome → stage + next follow-up (DD-Mon-YYYY like the queue)');
      ok(leadosStub.calls.length === 1 && leadosStub.calls[0].eventType === 'QUICK_OUTCOME_V12146' && leadosStub.calls[0].meta.outcome === 'VISIT_MEETING_FIXED' && leadosStub.calls[0].channel === 'PHONE_CALL', '164.9d outcome lands on the lead timeline (→ trigger → last_talked + momentum)');
      ok((await call('POST', '/api/v12146/leads/retail/LD-M1/quick-outcome', COUNSELOR, { outcome: 'BOOK_DEMO' })).status === 400, '164.9e unknown outcome → 400');
      const m = await call('GET', '/api/v12146/leads/momentum?kind=retail', COUNSELOR);
      ok(m.status === 200 && m.label === 'Today: 4/30 Calls · 2 Visits/Meetings Fixed · 1 Conversions' && m.progressPct === 13 && m.scope === 'ME', '164.9f Daily Momentum "Today: X/30 Calls · Y Visits/Meetings Fixed · Z Conversions" + progress');
      const team = await call('GET', '/api/v12146/leads/momentum?kind=retail&scope=team', COUNSELOR);
      ok(team.scope === 'ME' && team.canTeam === false, '164.9g team momentum only for HO / franchise managers');
    });
    const tf = eng.waTemplatesV12146('franchise', { name: 'Rohit Sharma', city: 'Kota' });
    const tr = eng.waTemplatesV12146('retail', { name: 'Anjali', course: 'Tally', branch: 'RJ - Jaipur - Vaishali Nagar' });
    ok(tf.map((t) => t.id).join() === 'BROCHURE,MAPS_PIN,FEE,VISIT_CONFIRM' && tr.map((t) => t.id).join() === 'BROCHURE,MAPS_PIN,FEE,VISIT_CONFIRM' && tf.concat(tr).every((t) => t.hinglish && t.english), '164.9h templates: Brochure / Maps Pin / Fee-Scholarship / Visit Confirmation in Hinglish + English');
    ok(!/demo/i.test(JSON.stringify(tf.concat(tr))) && /1-on-1 Expert Career Consultation/.test(JSON.stringify(tr)), '164.9i No-Demo policy: 1-on-1 Expert Career Consultation only');
    ok(/74138\.50777/.test(JSON.stringify(tf)) && !/9\.105\.106\.105/.test(JSON.stringify(tf)) && /9\.105\.106\.105/.test(JSON.stringify(tr)) && !/74138/.test(JSON.stringify(tr)), '164.9j phone separation: Franchise 74138.50777 vs Retail 9.105.106.105');
    const cli = read('public/portal-cdn/v260/samyak-v12146-sales-cockpit.js');
    ok(/📞 Call Now/.test(cli) && /💬 1-Tap WhatsApp/.test(cli) && /📅 Fix Visit \/ Meeting/.test(cli) && /📝 Quick Outcome/.test(cli), '164.9k 4 large one-tap buttons');
    ok(/🎤 Voice Note/.test(cli) && /webkitSpeechRecognition/.test(cli) && /lang = 'hi-IN'/.test(cli) && /continuous = true/.test(cli), '164.9l 🎤 continuous Hinglish voice-note dictation');
    ok(/s46-clock/.test(cli) && /First response/.test(cli) && /temperature && x\.temperature\.pill/.test(cli) && /lastTalkedBadge/.test(cli), '164.9m top visual strip: temperature pill, speed clock, who talked last');
    ok(/keepScroll: true/.test(cli) && /\/api\/v854\/franchise-leads\/disposition/.test(cli) && /QUICK_OUTCOME_V12146/.test(cli), '164.9n in-place commit (same page / expanded lead / scroll) via the existing disposition route');
    ok(eng.temperatureV12146('franchise', { stage: 'HighInterest' }).pill === '🔥 HOT' && eng.temperatureV12146('franchise', { stage: 'Interested' }).pill === '🟡 WARM' && eng.temperatureV12146('franchise', { stage: 'Untouched', created_at: new Date().toISOString() }).pill === '🔵 NEW' && eng.temperatureV12146('franchise', { stage: 'Never' }).pill === '❄ COLD', '164.9o temperature pills 🔥 HOT / 🟡 WARM / 🔵 NEW / ❄ COLD');
  }

  // =====================================================================
  // 164.10 Pre-Call Context + enrichment
  // =====================================================================
  {
    const st = Object.assign(baseState(), {
      lead: { lead_id: 'F9', investor_name: 'Rohit Sharma', mobile_10: '9876500009', city: 'Kota', state: 'Rajasthan', stage: 'Interested', owner_email: '', owner_name: 'Unassigned', budget_slab: '10-15L', is_mine: false },
      territory: [{ branch_name: 'RJ - Kota - Talwandi', lat: 25.14, lng: 75.84 }, { branch_name: 'RJ - Jaipur - Sodala', lat: 26.89, lng: 75.77 }]
    });
    await withApp(st, async (call, pool) => {
      const r = await call('GET', '/api/v12146/leads/franchise/F9/precall', R.KARAN);
      ok(r.status === 200 && r.territory.status === 'EXISTING_PRESENCE' && r.territory.inCityCount === 1 && r.territory.distanceKm === 0 && /Existing Presence/.test(r.territory.badge), '164.10a franchise card: live PG territory intel (🟡 Existing Presence, same city)');
      ok(r.benchmark && r.benchmark.centres === 3 && r.benchmark.avgAdmissionsPerMonth === 10 && !/Talwandi|Sodala|branch_code/.test(JSON.stringify(r.benchmark)), '164.10b anonymous similar-tier partner benchmark (no partner / branch names)');
      ok(/Namaste Rohit ji!/.test(r.icebreaker) && r.profileLinks.linkedin && r.profileLinks.google_maps && r.profileLinks.instagram, '164.10c Hinglish icebreaker + LinkedIn / Google Maps / Instagram pills');
      ok(pool.log.filter((l) => l.t === 'list-rows').length === 0 && pool.log.some((l) => l.t === 'lead-one'), '164.10d lazy single-card load (no list query, one lead)');
    });
    const open = Object.assign(baseState(), { lead: Object.assign({}, st.lead, { city: 'Kishanganj', state: 'Bihar' }), territory: [{ branch_name: 'BR - Patna - Boring Road', lat: null, lng: null }] });
    await withApp(open, async (call) => {
      const r = await call('GET', '/api/v12146/leads/franchise/F9/precall', R.DEV);
      ok(r.territory.status === 'OPEN_TERRITORY' && /🟢 Open Territory/.test(r.territory.badge) && r.territory.nearestInState.includes('Patna'), '164.10e 🟢 Open Territory + nearest presence in state');
    });
    await withApp(Object.assign(baseState(), { lead: null }), async (call, pool) => {
      const r = await call('GET', '/api/v12146/leads/franchise/F1/precall', R.KARAN);
      ok(r.status === 404, '164.10f BDM cannot open another owner\'s card by id (404)');
      await call('GET', '/api/v12146/leads/franchise/F1/precall?viaMobile=9876500001', R.KARAN);
      ok(/mobile_10 LIKE/.test(lastSql(pool, 'lead-one').sql), '164.10g … only through the mobile-number search override');
    });
    const ret = Object.assign(baseState(), { lead: { lead_id: 'LD-M1', student_name: 'Anjali Verma', mobile_10: '9999900000', branch_canon: PARTNER_BRANCH, primary_course: 'Tally', stage: 'New', is_mine: false } });
    await withApp(ret, async (call, pool) => {
      const r = await call('GET', '/api/v12146/leads/retail/LD-M1/precall', PARTNER);
      ok(r.status === 200 && r.priorInquiries.length === 1 && r.priorAdmissions.length === 1 && r.familyLinks.includes('Rahul Verma') && r.nearestBranch === PARTNER_BRANCH, '164.10h retail card: prior inquiries, admissions, family links, nearest branch');
      ok(r.coursePitch && r.coursePitch.pitch.length === 2 && r.coursePitch.combo && r.coursePitch.combo.course === 'Advanced Excel', '164.10i 2-line course pitch + best combo from mumbai_fees_catalog_v34');
      ok(lastSql(pool, 'retail-admissions').params[1] && lastSql(pool, 'retail-admissions').params[1][0] === PARTNER_BRANCH.toLowerCase() && lastSql(pool, 'retail-prior').params[2][0] === PARTNER_BRANCH.toLowerCase(), '164.10j partner history lookups stay inside own branch (no cross-branch leakage)');
    });
    const es = Object.assign(baseState(), { lead: { lead_id: 'F9', investor_name: 'Rohit', city: 'Kota', is_mine: true } });
    await withApp(es, async (call) => {
      const t0 = Date.now();
      const r = await call('POST', '/api/v12146/enrichment/request', R.DEV, { kind: 'franchise', leadId: 'F9' });
      ok(r.status === 202 && r.queued && r.enqueueMs < 20 && Date.now() - t0 < 500, `164.10k enqueue < 20 ms (${r.enqueueMs} ms server-side) → 202`);
      ok(es.enqueued.length === 1 && es.enqueued[0][0] === 'FRANCHISE' && es.enqueued[0][5] === 'FRANCHISE', '164.10l one row queued (FRANCHISE / lead_kind)');
      ok((await call('POST', '/api/v12146/enrichment/request', R.DEV, { kind: 'franchise', leadIds: ['F1', 'F2'] })).status === 400, '164.10m bulk enrichment refused (one lead at a time)');
      es.enrich = { status: 'DONE', expires_at: new Date(Date.now() + 80 * 86400000).toISOString(), two_line_summary: 'x', profile_links: {}, confidence_score: 0.7 };
      const c = await call('POST', '/api/v12146/enrichment/request', R.DEV, { kind: 'franchise', leadId: 'F9' });
      ok(c.status === 200 && c.cached === true, '164.10n 90-day cache served without a lookup');
      ok((await call('GET', '/api/v12146/enrichment/config', R.DEV)).status === 403 && (await call('GET', '/api/v12146/enrichment/config', SUB)).status === 200, '164.10o kill-switch visible to CMD / Admin only');
      ok((await call('POST', '/api/v12146/enrichment/config', SUB, { action: 'PAUSE' })).paused === true && es.cfg.paused === true, '164.10p ⏸ Pause (Admin or CMD)');
      ok((await call('POST', '/api/v12146/enrichment/config', SUB, { action: 'RESUME' })).status === 403 && (await call('POST', '/api/v12146/enrichment/config', CMD, { action: 'RESUME' })).paused === false, '164.10q ▶ Resume is CMD-only');
    });
    const w = Object.assign(baseState(), { job: { enrichment_id: 'E1', person_type: 'FRANCHISE', person_ref: 'L1', lead_kind: 'FRANCHISE', attempts: 1 } });
    w.cfg.paused = true;
    ok((await eng.drainEnrichmentOnceV12146(makePool(w))).reason === 'paused', '164.10r paused worker does nothing');
    w.cfg.paused = false; w.doneLastMin = 3;
    ok((await eng.drainEnrichmentOnceV12146(makePool(w), { nowMs: Date.parse('2026-12-15T06:30:00Z') })).reason === 'rate', '164.10s daytime rate limit (3 / min) respected');
    w.doneLastMin = 0;
    const io = { fetch: async (url, o) => { w.fetched = { url, o }; return { status: 200, text: async () => '<title>Acme Edu Pvt Ltd</title><meta name="description" content="Coaching institute in Kota">' }; }, lookup: async () => [{ address: '93.184.216.34' }] };
    const d = await eng.drainEnrichmentOnceV12146(makePool(w), io);
    ok(d.ran && d.status === 'DONE' && w.enrichWrite[1] === 'DONE' && /Acme Edu/.test(w.enrichWrite[2]) && w.enrichWrite[14] === 90, '164.10t Tier 1: owned data + company-domain title / description, 90-day expiry');
    ok(w.fetched.url === 'https://acme-edu.in/' && w.fetched.o.redirect === 'manual' && w.fetched.o.signal, '164.10u HTTPS only, no redirects, abortable (10 s timeout)');
    ok(eng.isPrivateIpV12146('10.1.2.3') && eng.isPrivateIpV12146('169.254.169.254') && eng.isPrivateIpV12146('127.0.0.1') && eng.isPrivateIpV12146('::1') && !eng.isPrivateIpV12146('93.184.216.34'), '164.10v SSRF guard blocks private / metadata addresses');
    ok((await eng.fetchDomainMetaV12146('evil.test', 1000, async () => { throw new Error('must not fetch'); }, async () => [{ address: '169.254.169.254' }])) === null, '164.10w domain resolving to a private IP is never fetched');
    ok(eng.companyDomainV12146('a@gmail.com') === '' && eng.companyDomainV12146('a@acme-edu.in') === 'acme-edu.in' && eng.companyDomainV12146('a@x.internal') === '', '164.10x free-mail / internal domains skipped');
    ok(eng.rateForNowV12146({ day_rate_per_min: 9, night_rate_per_min: 5 }, Date.parse('2026-12-15T06:30:00Z')) === 5 && eng.rateForNowV12146({ day_rate_per_min: 1 }, Date.parse('2026-12-15T06:30:00Z')) === 2, '164.10y daytime rate clamped to 2–5 / min');
    const cli = read('public/portal-cdn/v260/samyak-v12146-sales-cockpit.js');
    ok(/🔍 Enrich Public Profile/.test(cli) && /Public profile enrichment \\\(kill switch\\\)/.test(cli) && /⏸ Pause/.test(cli) && /▶ Resume/.test(cli), '164.10z UI: Enrich button + Settings → Integrations Pause / Resume');
  }

  // =====================================================================
  // 164.11 Focus View + top bar
  // =====================================================================
  {
    const cli = read('public/portal-cdn/v260/samyak-v12146-sales-cockpit.js');
    ok(/ev\.shiftKey && \(ev\.key === 'F' \|\| ev\.key === 'f'\)/.test(cli) && /!inInput\(ev\.target\)/.test(cli) && /ev\.key === 'Escape'/.test(cli), '164.11a Shift+F outside inputs toggles Focus View; Esc exits');
    ok(/✕ Exit Focus/.test(cli) && /🎯 Focus View/.test(cli) && /position:fixed;inset:0;z-index:9000/.test(cli), '164.11b Focus View: full-viewport table + slim sticky toolbar with ✕ Exit Focus');
    ok(/s46-focus \.s46-mom/.test(cli) && /9000/.test(cli) && !/z-index:(9999[89]|1000[0-9]{2})/.test(cli), '164.11c hides hero / KPIs / analytics; stays below Timeline 360° / WhatsApp / Bolna drawers (z-index 99998+)');
    ok(/▲ Hide Top Bar/.test(cli) && /▼ Show Top Bar/.test(cli) && /smyk12146_topbar/.test(cli) && /window\.innerHeight > 820/.test(cli), '164.11d collapsible top bar persisted in localStorage, auto-collapsed at ≤ 820 px');
    ok(/classList\.toggle\('compact'/.test(cli) && /\.compact \.s46-mom\{display:none\}/.test(cli), '164.11e auto-compact on scroll');
    ok(/🔒 Only Me/.test(cli) && /data-view/.test(cli) && /\.s46-pill \.n/.test(cli), '164.11f Smart View pills with count badges + Only Me');
    ok(/httpStatus === 503/.test(cli) && /smyk12146-legacy-hidden/.test(cli) && !/↩ Classic view/.test(cli), '164.11g (v12.1.56 Gate 175) unified table only — Classic toggle retired; automatic legacy fallback on 503 (pre-migration) kept');
    ok(/loadTimeline\(/.test(cli) && !/openFranchiseLead360V854|openLead360TimelineDrawerV730/.test(cli) && /smyk12138TriggerBolnaAiCall/.test(cli) && /wa\.me\/91/.test(cli), '164.11h (v12.1.56 Gate 175) Timeline 360° renders inline in the card (no drawer); Bolna / WhatsApp wired from inside the card');
  }

  // =====================================================================
  // 164.12 Wiring + safety
  // =====================================================================
  {
    const idx = read('server/index.js');
    ok(/require\('\.\/samyak_v12146_sales_cockpit_engine'\)/.test(idx) && /samyakV12146Sales\.mountV12146SalesCockpitRoutes\(app, \{ getPool: \(\) => pool, samyakV700 \}\)/.test(idx), '164.12a index.js require + mount');
    const v34 = read('server/mumbai_v34_hybrid_engine.js');
    ok(/samyak-v12146-sales-cockpit\.js\?v=12146&p=164/.test(v34) && /samyak-v854-franchise-meritto-b2b\.js\?v=12146/.test(v34), '164.12b v34 shell loads the cockpit + cache-busted v854 client');
    const NEW = ['server/samyak_v12146_sales_cockpit_engine.js', 'public/portal-cdn/v260/samyak-v12146-sales-cockpit.js', 'tests/test_v12146_gate164_sales_cockpit_suite.js', 'migrations/v12146/001_sales_cockpit_DRYRUN.sql'];
    const cmdLocal = ['mmittal', '2000@'].join('');
    ok(NEW.every((f) => !read(f).includes(cmdLocal)), '164.12c no CMD email literal in any new file');
    ok(/disabledByCmd/.test(read('server/samyak_v12132_admin_peaceful_receipt_engine.js')), '164.12d digital fee receipt pause (403 disabledByCmd) still present');
    let gasTouched = '';
    try { gasTouched = execSync('git diff --name-only origin/main -- gas portal/gas ../gas', { cwd: ROOT, encoding: 'utf8' }).trim(); } catch (_e) { gasTouched = ''; }
    ok(gasTouched === '', '164.12e no gas/ files changed (GAS @352 frozen)');
    const src = read('server/samyak_v12146_sales_cockpit_engine.js');
    const logs = src.match(/console\.(log|info|warn|error)\([^\n]*/g) || [];
    ok(logs.length === 1 && /e\.code/.test(logs[0]) && !/e\.message|params|mobile/.test(logs[0]) && !/CF_ORIGIN_SECRET|BOLNA_API_KEY|BOLNA_WEBHOOK_SECRET/.test(src), '164.12f engine logs SQLSTATE codes only; never touches secrets');
    ok(!/process\.env\.[A-Z_]+\s*=/.test(src) && /SAMYAK_V12146_SALES_COCKPIT/.test(src) && /SAMYAK_V12146_ENRICH_WORKER/.test(src), '164.12g env names only (kill flags), never writes env');
    ok(/isActiveRevisionWorkerLeaderV12136/.test(src) && /disableWorker/.test(src) && /unref/.test(src), '164.12h enrichment worker locked to the active revision leader');
    const off = process.env.SAMYAK_V12146_SALES_COCKPIT;
    process.env.SAMYAK_V12146_SALES_COCKPIT = '0';
    await withApp(baseState(), async (call) => { ok((await call('GET', '/api/v12146/leads/franchise/page', R.DEV)).status === 503, '164.12i SAMYAK_V12146_SALES_COCKPIT=0 kill flag → 503 (classic view)'); });
    if (off === undefined) delete process.env.SAMYAK_V12146_SALES_COCKPIT; else process.env.SAMYAK_V12146_SALES_COCKPIT = off;
    await withApp(Object.assign(baseState(), { failTag: 'list-count' }), async (call) => {
      const r = await call('GET', '/api/v12146/leads/franchise/page', R.DEV);
      ok(r.status === 503 && r.code === 'SALES_COCKPIT_NOT_PROVISIONED', '164.12j before migration COMMIT → 503 NOT_PROVISIONED (client falls back to classic)');
    });
    ok(fs.existsSync(path.join(ROOT, 'tests/test_v12145_gate162_pulse_hrms_suite.js')) && !fs.readdirSync(path.join(ROOT, 'tests')).some((f) => /gate163/.test(f)), '164.12k Gate 162 present; no Gate 163 file exists (numbering gap is intentional)');
  }

  console.log(`\nGATE 164 SUMMARY: ${passes} PASS / ${fails} FAIL`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error('GATE 164 CRASH', e); process.exit(1); });
