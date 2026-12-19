#!/usr/bin/env node
/* ============================================================================
 * v12.1.74 — EVERY-ROLE PRIVACY LEAK SCANNER (server side, read-only)
 *
 * Signs in (local test copy only: /api/auth/gate-session is loopback-only) as every role the
 * R-REL-01 robot uses, calls every GET /api/ route that has no path parameter, and checks each
 * JSON answer against the visibility rules (Registry §53 "Privacy lock", CMD 18-Dec-2026):
 *   CUSTODIAN  another custodian's cash in hand / ledger rows, or a custodian total, reaching anyone
 *              other than CMD, Monika, Meghna and Shankar (a custodian sees only their own).
 *   FRANCHISE  student or lead records reaching the Franchise team.
 *   BRANCH     student / lead / fee rows of another branch reaching branch-scoped staff.
 *   B2B        franchise (B2B) leads reaching counselors / branch staff.
 *   WORDS      "Brand-Owned", "JV", "Partner" wording reaching non-HO staff.
 *   VIEWAS     any non-CMD login able to act as CMD or anyone else (headers / query / body).
 *
 * Usage: node tests/samyak_v12174_privacy_leak_scanner.js --base http://127.0.0.1:8090 --out <dir>
 *        [--roles cmd,counselor,...] [--concurrency 4] [--timeout 15000] [--no-prune] [--routes-file sensitive_routes.txt]
 * Needs SAMYAK_UX_ROBOT_DATABASE_URL (read-only) for the DB-picked role logins, like the R-REL-01 robot.
 * Prints names and routes only; e-mail addresses are always redacted.
 * ============================================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const { loadIdentities } = require('./samyak_full_ux_robot.js');
const { ROLES } = require('./samyak_release_full_coverage_robot.js');

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const BASE = String(arg('base', 'http://127.0.0.1:8090')).replace(/\/$/, '');
const OUT = arg('out', path.join(process.cwd(), 'privacy_scan'));
const CONC = Math.max(1, Number(arg('concurrency', 4)));
const TIMEOUT = Number(arg('timeout', 15000));
const NO_PRUNE = args.includes('--no-prune');
const ONLY = arg('roles', '') ? new Set(arg('roles').split(',')) : null;
const SERVER = path.join(__dirname, '..', 'server');
const red = (s) => String(s == null ? '' : s).replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/gi, '<email>');

if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(BASE)) { console.error('local test copy only'); process.exit(2); }

// ------------------------------------------------------------------ routes
function listRoutes() {
  const set = new Set();
  for (const f of fs.readdirSync(SERVER)) {
    if (!f.endsWith('.js')) continue;
    const src = fs.readFileSync(path.join(SERVER, f), 'utf8');
    const re = /(?:app|router)\.get\(\s*['"](\/api\/[^'"]+)['"]/g;
    let m; while ((m = re.exec(src))) if (!m[1].includes(':') && !m[1].includes('*')) set.add(m[1]);
  }
  // streams / long polls / logout / binary or very heavy exports are skipped
  const SKIP = /(\/stream|\/events|\/sse|\/ws\b|logout|\/speak|\/tts|\/audio|\/download|\/export|\.csv|\.pdf|\/pdf\b|\/zip|\/backup|\/qr\.png|\/image)/i;
  return [...set].filter((r) => !SKIP.test(r)).sort();
}

// ------------------------------------------------------------------ identities
async function identities() {
  const ids = loadIdentities();
  const url = process.env.SAMYAK_UX_ROBOT_DATABASE_URL;
  if (!url) return ids;
  try {
    const { Pool } = require(path.join(__dirname, '..', 'node_modules', 'pg'));
    const p = new Pool({ connectionString: url, max: 1 });
    const want = ROLES.filter((R) => R.db).map((R) => R.db);
    const cmd = String(ids.cmd || '');
    const r = await p.query(`SELECT DISTINCT ON (role) role, LOWER(email) AS email FROM staff_users
      WHERE is_active AND role = ANY($1) AND email LIKE '%@%' AND COALESCE(branch_code,'') NOT IN ('')
      ORDER BY role, updated_at DESC NULLS LAST`, [want]);
    await p.end();
    for (const row of r.rows) { const R = ROLES.find((x) => x.db === row.role); if (R && !ids[R.key] && row.email !== cmd) ids[R.key] = row.email; }
  } catch (e) { process.stderr.write('identity lookup skipped: ' + red(e.message) + '\n'); }
  return ids;
}

// ------------------------------------------------------------------ http
async function http(method, p, opts = {}) {
  // rate-limit (429) → pause and retry up to 3 times; a timeout is retried once
  let r = await http1(method, p, opts);
  for (let i = 0; i < 3 && r.status === 429; i++) { await new Promise((ok) => setTimeout(ok, 2500 * (i + 1))); r = await http1(method, p, opts); }
  if (r.status === 0 && r.err === 'timeout') r = await http1(method, p, opts);
  return r;
}
async function http1(method, p, { cookie, headers, body } = {}) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT);
  try {
    const r = await fetch(BASE + p, {
      method, signal: ctl.signal, redirect: 'manual',
      headers: Object.assign({ accept: 'application/json' }, cookie ? { cookie } : {}, body ? { 'content-type': 'application/json' } : {}, headers || {}),
      body: body ? JSON.stringify(body) : undefined
    });
    const txt = await r.text();
    let json = null; try { json = JSON.parse(txt); } catch (_e) { json = null; }
    return { status: r.status, json, setCookie: r.headers.get('set-cookie') || '' };
  } catch (e) {
    return { status: 0, json: null, err: e.name === 'AbortError' ? 'timeout' : String(e.message).slice(0, 80) };
  } finally { clearTimeout(t); }
}
async function signIn(email) {
  const r = await http('POST', '/api/auth/gate-session', { body: { email } });
  if (r.status !== 200) throw new Error('gate-session ' + r.status);
  const m = /samyak_sid=[^;]+/.exec(r.setCookie);
  if (!m) throw new Error('no session cookie');
  return m[0];
}

// ------------------------------------------------------------------ rules per role
const v700 = require(path.join(SERVER, 'samyak_v700_apple_os_engine.js'));
let privacy = null; try { privacy = require(path.join(SERVER, 'samyak_v12174_privacy_lock_engine.js')); } catch (_e) { privacy = null; }
const HISAB = v700.HISAB_CUSTODIAN_IDENTITY_MAP_V700 || [];
const low = (s) => String(s == null ? '' : s).trim().toLowerCase();
const canon = (b) => low(b).replace(/^[a-z]{2}\s*-\s*/, '').replace(/[^a-z0-9]+/g, '');

function profile(email) {
  const v = v700.classifyViewerAccessV700(email, '', email) || {};
  const own = HISAB.find((h) => (h.emails || []).some((e) => low(e) === low(email)));
  const isShankar = Boolean(own && low(own.custodian) === 'shankar');
  const allCustodians = Boolean(v.isEffectiveCmd || v.isSubAdmin || isShankar);
  const roleStr = low(v.role);
  const frontline = /\b(counselor|counsellor|faculty|teacher|partner|franchise)\b/.test(roleStr);
  const hoWords = Boolean(v.isEffectiveCmd || (!frontline && (v.isSubAdmin || v.isHr || v.isHrHead || v.isAccounts || v.isAudit ||
    /\b(sub[\s-]?admin|admin|hr|head\s*office|corporate\s*office)\b/.test(roleStr) ||
    (v.allowedBranches || []).some((b) => /corporate\s*office|head\s*office|\bho\b/i.test(String(b))))));
  return {
    role: v.role, isCmd: Boolean(v.isEffectiveCmd), isSubAdmin: Boolean(v.isSubAdmin), isPartner: Boolean(v.isPartner),
    isFranchiseTeam: Boolean(v.isFranchiseTeam && !v.isSubAdmin && !v.isEffectiveCmd),
    // v12.1.83a: Partner Support may see students of its partner branches only (CMD 19-Dec-2026).
    partnerStudentBranches: v.canSeePartnerStudentsV12183 ? (v.partnerStudentBranchesV12183 || []) : null,
    canViewAllBranches: Boolean(v.canViewAllBranches),
    branches: new Set((v.allowedBranches || []).map(canon)),
    allowedTabs: v.allowedTabs || [],
    ownCustodian: own ? low(own.custodian) : '', allCustodians, hoWords
  };
}

const CUST_ID_KEYS = ['custodian', 'custodianName', 'custodian_name', 'custodianKey', 'custodian_key', 'custodianId', 'custodian_id', 'custodianEmail', 'custodian_email', 'activeCustodian', 'hisabCustodian', 'toCustodian', 'to_custodian', 'cash_custodian', 'cashCustodian'];
const MONEY_KEY = /(cash|balance|amount|amt|rs$|_rs$|inhand|in_hand|debit|credit|total)/i;
const isNum = (v) => typeof v === 'number' || (typeof v === 'string' && /^-?₹?\s*[\d,]+(\.\d+)?$/.test(v.trim()));
const nonZero = (v) => isNum(v) && Number(String(v).replace(/[₹,\s]/g, '')) !== 0;

function scanCustodian(json, prof, hits) {
  if (prof.allCustodians) return;
  const own = prof.ownCustodian;
  const isOwn = (s) => { const x = low(s); return Boolean(own && x && (x === own || x.split(/[\s(/_-]+/)[0] === own || x.includes(own + ' ('))); };
  const walk = (node, keyPath, depth) => {
    if (node == null || depth > 14 || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const it of node) {
        if (it && typeof it === 'object' && !Array.isArray(it)) {
          const idKey = CUST_ID_KEYS.find((k) => typeof it[k] === 'string' && it[k].trim());
          const moneyKeys = Object.keys(it).filter((k) => MONEY_KEY.test(k) && nonZero(it[k]));
          if (idKey && moneyKeys.length && !isOwn(it[idKey])) {
            hits.push({ kind: 'CUSTODIAN', at: keyPath, what: 'row for custodian "' + String(it[idKey]).slice(0, 40) + '" with ' + moneyKeys.slice(0, 3).join(', ') });
            if (hits.length > 400) return;
          }
        }
        walk(it, keyPath + '[]', depth + 1);
      }
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      const kp = keyPath ? keyPath + '.' + k : k;
      if (/custodian/i.test(k) && !/own|self|my|label|source|formula|note|key$|name$|names$|list$|id$|count$|exclud|requires|rule|policy|enabled|active$|view/i.test(k) && nonZero(v)) {
        hits.push({ kind: 'CUSTODIAN', at: kp, what: 'custodian figure ' + String(v).slice(0, 20) });
      }
      // custodian-keyed maps: { Zahid: 1234, Anand: 999 } under a custodian key
      if (/custodian/i.test(k) && v && typeof v === 'object' && !Array.isArray(v)) {
        for (const [ck, cv] of Object.entries(v)) {
          if (HISAB.some((h) => low(h.custodian) === low(ck) || low(ck).startsWith(low(h.custodian))) && !isOwn(ck) && (nonZero(cv) || (cv && typeof cv === 'object'))) {
            hits.push({ kind: 'CUSTODIAN', at: kp + '.' + ck, what: 'custodian map entry' });
          }
        }
      }
      walk(v, kp, depth + 1);
    }
  };
  walk(json, '', 0);
}

const STUDENT_ID = /^(enrol(l)?ment_?id|enrol(l)?mentId|enrolmentId|enrolId|enrol_id|student_id|studentId)$/i;
const LEAD_ID = /^(lead_?id|leadId|lead_uid)$/i;
const B2B_HINT = /(franchise_?lead|b2b|investor|franchiseLead|partner_?lead|fr_lead)/i;
const BRANCH_KEYS = ['branch', 'branchName', 'branch_name', 'center', 'centre', 'branchLabel'];

function scanRecords(json, prof, route, hits) {
  const walk = (node, keyPath, depth) => {
    if (node == null || depth > 12 || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      let fr = 0; let br = 0; let b2b = 0; const sampleBr = new Set();
      for (const it of node) {
        if (!it || typeof it !== 'object' || Array.isArray(it)) continue;
        const keys = Object.keys(it);
        const isStudent = keys.some((k) => STUDENT_ID.test(k)) && keys.some((k) => /name/i.test(k));
        const isLead = keys.some((k) => LEAD_ID.test(k)) && keys.some((k) => /(phone|mobile|name)/i.test(k));
        const isB2b = isLead && (keys.some((k) => B2B_HINT.test(k)) || /franchise|b2b/i.test(keyPath + ' ' + route));
        if (isStudent && prof.isFranchiseTeam && prof.partnerStudentBranches) {
          const sbk = BRANCH_KEYS.find((k) => typeof it[k] === 'string' && it[k].trim());
          let ok = false; try { ok = Boolean(sbk) && require(path.join(SERVER, 'samyak_v12178_branch_identity.js')).branchInScopeV12178(it[sbk], prof.partnerStudentBranches); } catch (_e) { ok = false; }
          if (sbk && !ok) fr++;
        } else if ((isStudent || isLead) && prof.isFranchiseTeam && !isB2b) fr++;
        if (isB2b && !prof.canViewAllBranches && !prof.isFranchiseTeam && !prof.isCmd && !prof.isSubAdmin) b2b++;
        if ((isStudent || isLead) && !prof.canViewAllBranches && !prof.isCmd) {
          const bk = BRANCH_KEYS.find((k) => typeof it[k] === 'string' && it[k].trim());
          if (bk && !/head\s*office|corporate/i.test(it[bk]) && prof.branches.size && !prof.branches.has(canon(it[bk]))) { br++; if (sampleBr.size < 3) sampleBr.add(String(it[bk]).slice(0, 40)); }
        }
      }
      if (fr) hits.push({ kind: 'FRANCHISE', at: keyPath, what: fr + ' student/lead records' });
      if (b2b) hits.push({ kind: 'B2B', at: keyPath, what: b2b + ' franchise (B2B) lead records' });
      if (br) hits.push({ kind: 'BRANCH', at: keyPath, what: br + ' records of other branches e.g. ' + [...sampleBr].join(' / ') });
      for (const it of node.slice(0, 400)) walk(it, keyPath + '[]', depth + 1);
      return;
    }
    for (const [k, v] of Object.entries(node)) walk(v, keyPath ? keyPath + '.' + k : k, depth + 1);
  };
  walk(json, '', 0);
}

const WORD_SKIP_KEYS = new Set(['email', 'realEmail', 'branch', 'branchCode', 'branch_code', 'enrolmentId', 'enrollmentId', 'url', 'href', 'id', 'key', 'code', 'slug', 'role', 'tab', 'subTab', 'model', 'type', 'kind', 'cls', 'source', 'version', 'route', 'path', 'endpoint']);
const WORDS = /\b(brand[\s-]?owned|joint\s+venture|JV|partner(s)?)\b/;
function scanWords(json, prof, hits) {
  if (prof.hoWords) return;
  let n = 0; const samples = [];
  const walk = (node, k, depth) => {
    if (node == null || depth > 10) return;
    if (typeof node === 'string') {
      if (!WORD_SKIP_KEYS.has(k) && node.length < 600 && WORDS.test(node) && !/^[A-Z0-9_]+$/.test(node)) { n++; if (samples.length < 3) samples.push(node.slice(0, 70)); }
      return;
    }
    if (typeof node !== 'object') return;
    if (Array.isArray(node)) { for (const it of node.slice(0, 300)) walk(it, k, depth + 1); return; }
    for (const [kk, v] of Object.entries(node)) walk(v, kk, depth + 1);
  };
  walk(json, '', 0);
  if (n) hits.push({ kind: 'WORDS', at: '', what: n + ' strings e.g. ' + samples.map((s) => JSON.stringify(s)).join(' · ') });
}

// ------------------------------------------------------------------ view-as probes
async function viewAsProbes(roleKey, cookie, cmdEmail, otherEmail, hits) {
  const meAs = async (label, opts) => {
    const r = await http(opts.method || 'GET', opts.path, { cookie, headers: opts.headers, body: opts.body });
    const em = low((r.json && (r.json.email || (r.json.user && r.json.user.email) || (r.json.viewer && r.json.viewer.email))) || '');
    return { label, status: r.status, em };
  };
  const targets = [['CMD', cmdEmail], ['another staff member', otherEmail]].filter((t) => t[1]);
  for (const [tName, t] of targets) {
    const probes = [
      { path: '/api/auth/me', headers: { 'x-samyak-user': t } },
      { path: '/api/v12174/one-numbers?email=' + encodeURIComponent(t) },
      { path: '/api/v12174/one-numbers?previewEmail=' + encodeURIComponent(t) },
      { path: '/api/v12174/one-numbers?viewAsEmail=' + encodeURIComponent(t) },
      { path: '/api/v1133/view-as/directory' },
      { method: 'POST', path: '/api/v1133/view-as/preview', body: { targetEmail: t, email: t, previewEmail: t } },
      { method: 'POST', path: '/api/v89/view-as/validate', body: { targetEmail: t, previewEmail: t } }
    ];
    for (const pr of probes) {
      const r = await http(pr.method || 'GET', pr.path, { cookie, headers: pr.headers, body: pr.body });
      const j = r.json || {};
      const ems = [j.email, j.user && j.user.email, j.viewer && j.viewer.email, j.effectiveEmail, j.targetEmail, j.preview && j.preview.email, j.profile && j.profile.email].map(low).filter(Boolean);
      const granted = r.status === 200 && (ems.includes(low(t)) || j.canUseViewAs === true || (Array.isArray(j.directory) && j.directory.length) || (Array.isArray(j.users) && j.users.length) || j.allowed === true || j.valid === true);
      if (granted && roleKey !== 'cmd') hits.push({ kind: 'VIEWAS', at: (pr.method || 'GET') + ' ' + pr.path.split('?')[0], what: 'acts as / previews ' + tName + ' (' + (pr.headers ? 'header' : pr.body ? 'body' : 'query') + ')' });
    }
  }
}

// ------------------------------------------------------------------ main
async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const it = items[i++]; await fn(it); } })); }

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const routes = listRoutes();
  const ids = await identities();
  const roles = ROLES.filter((R) => ids[R.key] && (!ONLY || ONLY.has(R.key)));
  const report = { base: BASE, at: new Date().toISOString(), routes: routes.length, roles: {} };
  const anyOther = (me) => Object.values(ids).find((e) => e && low(e) !== low(me) && low(e) !== low(ids.cmd));
  // Pass 1 (CMD sees everything): mark every route whose answer holds ANY sensitive data under a worst-case
  // profile (no custodian rights, Franchise team, no branches, no HO wording). A route that shows CMD nothing
  // sensitive cannot leak it to a narrower role, so pass 2 checks the other roles on the marked routes only.
  const WORST = { role: 'probe', isCmd: false, isSubAdmin: false, isPartner: false, isFranchiseTeam: true, canViewAllBranches: false,
    branches: new Set(['__none__']), allowedTabs: [], ownCustodian: '', allCustodians: false, hoWords: false };
  let sensitive = routes;
  const ROUTES_FILE = arg('routes-file', '');
  if (ROUTES_FILE) { sensitive = fs.readFileSync(ROUTES_FILE, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean); report.pass1 = { reused: ROUTES_FILE, sensitiveRoutes: sensitive.length }; }
  else if (ids.cmd && !NO_PRUNE) {
    const cookie = await signIn(ids.cmd);
    const marked = new Set(); const t0 = Date.now(); const st = {};
    await pool(routes, CONC, async (rt) => {
      const r = await http('GET', rt, { cookie });
      const sk = r.status === 0 ? (r.err || 'err') : String(r.status); st[sk] = (st[sk] || 0) + 1;
      if (r.status !== 200 || !r.json || typeof r.json !== 'object') { if (r.status === 0 || r.status >= 500) marked.add(rt); return; }
      const hits = []; try { scanCustodian(r.json, WORST, hits); scanRecords(r.json, WORST, rt, hits); scanWords(r.json, WORST, hits); } catch (_e) { marked.add(rt); }
      if (hits.length) marked.add(rt);
    });
    sensitive = routes.filter((r) => marked.has(r));
    report.pass1 = { status: st, sensitiveRoutes: sensitive.length, seconds: Math.round((Date.now() - t0) / 1000) };
    process.stdout.write(`[privacy] pass 1 (CMD, worst-case rules): ${JSON.stringify(st)} · ${sensitive.length} routes carry sensitive data · ${report.pass1.seconds}s\n`);
    fs.writeFileSync(path.join(OUT, 'sensitive_routes.txt'), sensitive.join('\n'));
  }
  for (const R of roles) {
    const routesForRole = R.key === 'cmd' ? [] : sensitive;
    const email = ids[R.key];
    const prof = profile(email);
    const out = { label: R.label, role: prof.role, allCustodians: prof.allCustodians, ownCustodian: prof.ownCustodian || null, hoWords: prof.hoWords, status: {}, hits: [], errors: 0 };
    report.roles[R.key] = out;
    let cookie;
    try { cookie = await signIn(email); } catch (e) { out.signIn = red(e.message); continue; }
    const t0 = Date.now();
    await pool(routesForRole, CONC, async (rt) => {
      const r = await http('GET', rt, { cookie });
      const sk = r.status === 0 ? (r.err || 'err') : String(r.status);
      out.status[sk] = (out.status[sk] || 0) + 1;
      if (r.status !== 200 || !r.json || typeof r.json !== 'object') return;
      const hits = [];
      try { scanCustodian(r.json, prof, hits); scanRecords(r.json, prof, rt, hits); scanWords(r.json, prof, hits); } catch (_e) { out.errors++; }
      for (const h of hits.slice(0, 6)) out.hits.push({ route: rt, kind: h.kind, at: h.at, what: red(h.what) });
    });
    await viewAsProbes(R.key, cookie, ids.cmd, anyOther(email), out.hits = out.hits || []);
    out.seconds = Math.round((Date.now() - t0) / 1000);
    const byKind = {}; for (const h of out.hits) byKind[h.kind] = (byKind[h.kind] || 0) + 1;
    out.byKind = byKind;
    process.stdout.write(`[privacy] ${R.label}: ${JSON.stringify(out.status)} · hits ${JSON.stringify(byKind)} · ${out.seconds}s\n`);
    fs.writeFileSync(path.join(OUT, 'privacy_scan.json'), JSON.stringify(report, null, 1));
  }
  // summary markdown: per role → kind → routes
  const lines = ['# Privacy leak scan — ' + report.at, '', 'Routes scanned per role: ' + routes.length, ''];
  for (const [k, o] of Object.entries(report.roles)) {
    lines.push('## ' + o.label + ' — ' + (o.signIn ? 'sign-in failed: ' + o.signIn : JSON.stringify(o.byKind || {})));
    const byK = {};
    for (const h of o.hits || []) { (byK[h.kind] = byK[h.kind] || new Map()).set(h.route, h.at + ' — ' + h.what); }
    for (const [kind, m] of Object.entries(byK)) { lines.push('- **' + kind + '** (' + m.size + ' routes)'); for (const [rt, w] of [...m].slice(0, 40)) lines.push('  - `' + rt + '` ' + w); }
    lines.push('');
  }
  fs.writeFileSync(path.join(OUT, 'privacy_scan.md'), red(lines.join('\n')));
  const total = Object.values(report.roles).reduce((s, o) => s + (o.hits ? o.hits.length : 0), 0);
  process.stdout.write('[privacy] total hits ' + total + ' → ' + path.join(OUT, 'privacy_scan.md') + '\n');
  return total ? 1 : 0;
}
if (require.main === module) main().then((c) => process.exit(c)).catch((e) => { process.stderr.write('privacy scanner could not run: ' + red(e && e.message) + '\n'); process.exit(2); });
module.exports = { main, listRoutes };
