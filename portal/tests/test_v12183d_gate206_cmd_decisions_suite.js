'use strict';
/**
 * Gate 206 — v12.1.83d 👑 CMD Decisions tab in the Tasks hub (pure checks, fake pg, no DB).
 *   CMD 19-Dec-2026: "Always in my tasks - separate tab. Always details and link to exact point of issue."
 *   A  Identity     real CMD only (verified cookie, exact match, no View-As); everyone else 403 on GET and POST
 *   B  Read model   items grouped into the plain-English groups with live ticket / wish / student details
 *   C  Links        ticket, Student 360, raised-on screen, Portal Issues — existing screens only
 *   D  Decide       records the decision only; no SQL touches any fee / receipt / cash / admission / ledger table
 *   E  Seed         off by default; on → ON CONFLICT DO NOTHING, idempotent, no personal names
 *   F  Hub          summary offers the tab to CMD only; the client renders it only when the server offers it
 *   G  UI           every rendered button has a handler (no dead buttons); confirm before group approve
 *   H  Safety       no gas/, receipt pause untouched, no money engine changed
 * Run: node portal/tests/test_v12183d_gate206_cmd_decisions_suite.js
 */
process.env.NODE_ENV = 'test';
process.env.SAMYAK_V12148_WORKER = '0';
const CMD = 'gate206-cmd@test.local';
const STAFF = 'gate206-staff@test.local';
const ADMIN = 'gate206-subadmin@test.local';
process.env.CMD_EMAIL = CMD;
delete process.env.SAMYAK_CMD_DECISIONS_SEED_V12183;
delete process.env.SAMYAK_V12183_CMD_DECISIONS;

const fs = require('fs');
const path = require('path');
const http = require('http');
const vm = require('vm');
const { execFileSync } = require('child_process');
const express = require('../node_modules/express');

const ROOT = path.join(__dirname, '..');
const REPO = path.join(ROOT, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const CD = require('../server/samyak_v12183d_cmd_decisions');
// Compare with where this branch left main (as Gate 193 does).
const BASE = (() => { for (const ref of ['origin/main', 'main']) { try { return execFileSync('git', ['merge-base', 'HEAD', ref], { cwd: REPO, encoding: 'utf8' }).trim(); } catch (_e) { /* next */ } } return 'HEAD'; })();

let pass = 0; let fail = 0; const failed = [];
function check(name, ok, info) { if (ok) { pass++; console.log('  ✅', name); } else { fail++; failed.push(name); console.log('  ❌', name, info ? '— ' + info : ''); } }

const MONEY_RE = /\b(fee_receipts|admissions|financial_ledger\w*|v_canonical_student_fee_ledger|samyak_v12132_\w+|\w*cash\w*|\w*custodian\w*|\w*hisab\w*|\w*ledger\w*|payments?\w*|refunds?\w*|mumbai_\w+)\b/i;

// ---------------------------------------------------------------------------- fake pg
function fakePool(opts = {}) {
  const st = { rows: new Map(), log: [] };
  (opts.rows || []).forEach((r) => st.rows.set(r.item_id, Object.assign({ status: 'PENDING', decided_by: null, decided_at: null, decision_note: null, created_at: new Date() }, r)));
  const query = async (sql, params = []) => {
    const s = String(sql); st.log.push({ sql: s, params });
    if (/^\s*CREATE TABLE IF NOT EXISTS samyak_cmd_decisions_v12183/.test(s)) { if (opts.failCreate) throw new Error('read-only copy'); return { rows: [], rowCount: 0 }; }
    if (/^\s*INSERT INTO samyak_cmd_decisions_v12183/.test(s)) {
      let n = 0;
      for (let i = 0; i < params.length; i += 6) {
        if (st.rows.has(params[i])) continue;
        st.rows.set(params[i], { item_id: params[i], ref: params[i + 1], group_no: params[i + 2], subtype: params[i + 3], amount_rs: params[i + 4], next_step: params[i + 5], status: 'PENDING', created_at: new Date() }); n++;
      }
      return { rows: [], rowCount: n };
    }
    if (/^\s*SELECT item_id, ref, group_no/.test(s) && /FROM samyak_cmd_decisions_v12183/.test(s)) return { rows: Array.from(st.rows.values()).sort((a, b) => a.group_no - b.group_no || String(a.ref).localeCompare(String(b.ref))) };
    if (/COUNT\(\*\)::int AS n FROM samyak_cmd_decisions_v12183/.test(s)) return { rows: [{ n: Array.from(st.rows.values()).filter((r) => ['PENDING', 'ON_HOLD'].includes(r.status)).length }] };
    if (/^\s*UPDATE samyak_cmd_decisions_v12183 SET/.test(s)) {
      const out = [];
      for (const r of st.rows.values()) {
        const hit = /item_id = ANY/.test(s) ? params[3].includes(r.item_id) && r.status !== 'DONE' : r.group_no === params[3] && ['PENDING', 'ON_HOLD'].includes(r.status);
        if (hit) { Object.assign(r, { status: params[0], decided_by: params[1], decision_note: params[2], decided_at: new Date() }); out.push({ item_id: r.item_id, status: r.status }); }
      }
      return { rows: out, rowCount: out.length };
    }
    if (/FROM samyak_v1219_tickets WHERE ticket_id = ANY/.test(s)) return { rows: (opts.tickets || []).filter((t) => params[0].includes(t.ticket_id)) };
    if (/FROM samyak_portal_wish_queue_v710 WHERE wish_id = ANY/.test(s)) return { rows: (opts.wishes || []).filter((w) => params[0].includes(w.wish_id)) };
    if (/FROM v_canonical_student_fee_ledger WHERE enrollment_id = ANY/.test(s)) return { rows: (opts.students || []).filter((x) => params[0].includes(x.enrollment_id)) };
    return { rows: [], rowCount: 0 };
  };
  return { st, log: st.log, query };
}
const row = (ref, g, extra) => Object.assign({ item_id: CD.itemIdForRefV12183(ref), ref, group_no: g, subtype: 's', amount_rs: '1000', next_step: '' }, extra || {});
const DATA = () => ({
  rows: [
    row('TKT-2026-9001', 5, { subtype: 'cancel admission', amount_rs: '1000 paid / 10063 due', next_step: 'Cancel 2610-21277 via proper cancel flow' }),
    row('TKT-2026-9002', 1, { subtype: 'cash entry missing', amount_rs: '9900' }),
    row('TKT-2026-9003', 1, { subtype: 'cash entry missing', amount_rs: '78800', status: 'APPROVED' }),
    row('TKT-2026-9004', 4, { subtype: 'paid amount', amount_rs: '15000' }),
    row('WISH-900001', 5, { subtype: 'delete/cancel student' })
  ],
  tickets: [
    { ticket_id: 'TKT-2026-9001', title: 'Cancel admission', description: 'Student 2610-21277 left the course', branch: 'MH - Dhule - Sakri', reporter_name: 'Branch Staff A', created_at: '2026-12-17T10:00:00Z', status: 'OPEN', page_url: 'https://portal.samyakinfotech.com/#/students/directory' },
    { ticket_id: 'TKT-2026-9002', title: 'Cash handover missing', description: 'Handover not showing', branch: 'RJ - Jaipur - Vaishali Nagar', reporter_name: 'Branch Staff B', created_at: '2026-12-18T10:00:00Z', status: 'OPEN', page_url: 'https://portal.samyakinfotech.com/#/students/cash_hisab' },
    { ticket_id: 'TKT-2026-9004', title: 'Paid amount wrong', description: 'Paid 5000 + 5000 for 2612-22496', branch: 'RJ - Kota - Borkheda', reporter_name: 'Branch Staff C', created_at: '2026-12-18T11:00:00Z', status: 'OPEN', page_url: 'https://samyak-website-115631417148.asia-south1.run.app/' }
  ],
  wishes: [{ wish_id: 'WISH-900001', submitted_by: 'Staff D', module: 'STUDENTS', request_text: 'Delete duplicate student', created_at: '2026-12-11T07:01:16Z', cmd_decision: 'REJECTED_POLICY', jump_tab: 'STUDENTS' }],
  students: [
    { enrollment_id: '2610-21277', student_name: 'Test Student One', course_name: 'Tally Prime', branch: 'MH - Dhule - Sakri', status: 'ACTIVE', total_fee: 11063, paid: 1000, due: 10063 },
    { enrollment_id: '2612-22496', student_name: 'Test Student Two', course_name: 'DCA', branch: 'RJ - Kota - Borkheda', status: 'ACTIVE', total_fee: 20000, paid: 10000, due: 10000 }
  ]
});

async function withApp(pool, fn) {
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-email'] || ''); next(); });
  CD.mountCmdDecisionsRoutesV12183(app, { getPool: () => pool });
  const srv = http.createServer(app).listen(0);
  const port = srv.address().port;
  const call = async (method, url, email, body, extraHeaders) => {
    const r = await fetch(`http://127.0.0.1:${port}${url}`, { method, headers: Object.assign({ 'content-type': 'application/json', 'x-test-email': email || '' }, extraHeaders || {}), body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    return Object.assign(j, { status: r.status });
  };
  try { return await fn(call); } finally { srv.close(); }
}

// ---------------------------------------------------------------------------- client harness (tiny fake DOM)
function parseAttrs(tag) { const a = {}; tag.replace(/([a-zA-Z0-9_-]+)(?:="([^"]*)")?/g, (_m, k, v) => { a[k] = v == null ? '' : v; return ''; }); return a; }
function fakeEl(name) {
  const el = { name, _html: '', nodes: [], children: {}, listeners: 0 };
  Object.defineProperty(el, 'innerHTML', {
    get() { return el._html; },
    set(h) {
      el._html = String(h);
      el.nodes = [];
      const re = /<(button|div|form)\b([^>]*)>/g; let m;
      while ((m = re.exec(el._html))) {
        const attrs = parseAttrs(m[2]);
        const n = { tag: m[1], attrs, handlers: [], disabled: false, style: {}, textContent: '',
          getAttribute: (k) => (k in attrs ? attrs[k] : null),
          addEventListener: (_t, fn) => { n.handlers.push(fn); },
          closest: () => n, querySelector: () => fakeEl('host'), appendChild() {}, remove() {}, parentNode: null };
        el.nodes.push(n);
      }
    }
  });
  const match = (n, sel) => {
    const m = sel.match(/^\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]$/);
    if (!m) return false;
    return m[1] in n.attrs && (m[2] == null || n.attrs[m[1]] === m[2]);
  };
  el.querySelectorAll = (sel) => el.nodes.filter((n) => match(n, sel));
  el.querySelector = (sel) => {
    if (sel.startsWith('#')) return el.children[sel] || (el.children[sel] = fakeEl(sel));
    return el.nodes.find((n) => match(n, sel)) || null;
  };
  return el;
}
function loadHub(fetchImpl, extraWindow) {
  const src = read('public/portal-cdn/v260/samyak-v12144b-tasks-hub.js');
  const toasts = [];
  const win = Object.assign({ localStorage: { getItem: () => 'WE', setItem() {} }, toastV700: (m) => toasts.push(m), CSS: { escape: (s) => s } }, extraWindow || {});
  const ctx = { window: win, document: { querySelectorAll: () => [], getElementById: () => null, createElement: () => fakeEl('x'), readyState: 'complete', addEventListener() {} }, fetch: fetchImpl, console, setTimeout, clearTimeout, Promise, CSS: win.CSS, Map, Set, JSON, Number, String, Object, Array, Date, encodeURIComponent };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { win, toasts };
}
const jsonRes = (status, body) => ({ status, json: async () => body });

(async () => {
  console.log('\n=== GATE 206 (v12.1.83d 👑 CMD DECISIONS) ===');

  // ---------------------------------------------------------------- A
  console.log('A. CMD only — verified cookie identity, exact match, no View-As');
  {
    const req = (em, h) => ({ samyakVerifiedEmail: em, headers: h || {} });
    check('A1 real CMD cookie → allowed', CD.isCmdDecisionsViewerV12183(req(CMD)) === true);
    check('A2 staff / sub-admin / empty → refused', !CD.isCmdDecisionsViewerV12183(req(STAFF)) && !CD.isCmdDecisionsViewerV12183(req(ADMIN)) && !CD.isCmdDecisionsViewerV12183(req('')) && !CD.isCmdDecisionsViewerV12183({ headers: {} }));
    check('A3 staff claiming CMD via X-Samyak-User → refused (no header fallback)', !CD.isCmdDecisionsViewerV12183(req(STAFF, { 'x-samyak-user': CMD })));
    check('A4 CMD while viewing as someone else → refused', !CD.isCmdDecisionsViewerV12183(req(CMD, { 'x-samyak-user': STAFF })));
    check('A4b CMD with a different actor identity (View-As) → refused', !CD.isCmdDecisionsViewerV12183(Object.assign(req(CMD), { samyakActorEmail: STAFF })));
    const bm = require('../server/samyak_v12163_branch_master').cmdEmailV12163();
    check('A4c without CMD_EMAIL the built-in CMD identity is used (works on the live service, where CMD_EMAIL is not set)', CD.cmdEmailV12183({}) === String(bm).toLowerCase() && CD.cmdEmailV12183({}).includes('@') && CD.cmdEmailV12183({ CMD_EMAIL: CMD }) === CMD);
    const pool = fakePool(DATA());
    await withApp(pool, async (call) => {
      const g1 = await call('GET', '/api/v12183/cmd-decisions', STAFF);
      const g2 = await call('GET', '/api/v12183/cmd-decisions', ADMIN);
      const p1 = await call('POST', '/api/v12183/cmd-decisions/decide', STAFF, { itemIds: [CD.itemIdForRefV12183('TKT-2026-9002')], decision: 'APPROVED' });
      const p2 = await call('POST', '/api/v12183/cmd-decisions/decide', STAFF, { groupNo: 1, decision: 'APPROVED' }, { 'x-samyak-user': CMD });
      const g3 = await call('GET', '/api/v12183/cmd-decisions', '');
      check('A5 non-CMD GET → 403 CMD only', g1.status === 403 && g2.status === 403 && g3.status === 403 && g1.code === 'CMD_ONLY_V12183');
      check('A6 non-CMD POST → 403 (also with a forged View-As header)', p1.status === 403 && p2.status === 403);
      check('A7 refused calls never reach the database', pool.log.length === 0, String(pool.log.length));
    });
  }

  // ---------------------------------------------------------------- B + C
  console.log('B/C. Grouped list with live details and links to the exact place');
  {
    const pool = fakePool(DATA());
    await withApp(pool, async (call) => {
      const r = await call('GET', '/api/v12183/cmd-decisions', CMD);
      check('B1 CMD GET → 200 with groups', r.status === 200 && r.ok === true && Array.isArray(r.groups), JSON.stringify(r).slice(0, 200));
      const gn = (r.groups || []).map((g) => g.groupNo);
      check('B2 groups in order, empty groups left out', JSON.stringify(gn) === '[1,4,5]', JSON.stringify(gn));
      const names = Object.fromEntries(CD.GROUPS_V12183.map((g) => [g.groupNo, g.name]));
      check('B3 plain group names from the brief', names[1] === 'Missing cash handovers — put back' && names[2] === 'Duplicate / wrong cash entries — remove the extra copy' && names[3] === 'Cash in hand ≠ cash counted' && names[4] === 'Student fee / paid / due corrections' && names[5] === 'Cancel admission & duplicate student IDs' && names[6] === 'Wrong course');
      check('B4 every group says what approving does and its ₹ effect', CD.GROUPS_V12183.every((g) => g.approveDoes.length > 10 && g.rupeeEffect.length > 10) && /custodian/.test(CD.GROUPS_V12183[0].approveDoes) && /revenue stay the same/.test(CD.GROUPS_V12183[0].rupeeEffect) && /refund/.test(CD.GROUPS_V12183[4].rupeeEffect));
      const g1 = r.groups.find((g) => g.groupNo === 1);
      check('B5 counts: total 5, waiting 4, group 1 waiting 1 of 2', r.total === 5 && r.waiting === 4 && g1.count === 2 && g1.waiting === 1, `${r.total}/${r.waiting}/${g1 && g1.count}/${g1 && g1.waiting}`);
      const all = r.groups.flatMap((g) => g.items);
      const t1 = all.find((x) => x.ref === 'TKT-2026-9001');
      check('B6 ticket details joined (title, description, branch, reporter, status, page)', t1.source && t1.source.title === 'Cancel admission' && /left the course/.test(t1.source.description) && t1.source.branch === 'MH - Dhule - Sakri' && t1.source.reporterName === 'Branch Staff A' && t1.source.status === 'OPEN');
      check('B7 student from the ticket text looked up read-only (name, course, fee / paid / due)', t1.students.length === 1 && t1.students[0].studentId === '2610-21277' && t1.students[0].name === 'Test Student One' && t1.students[0].dueRs === 10063 && t1.students[0].paidRs === 1000);
      const w = all.find((x) => x.ref === 'WISH-900001');
      check('B8 WISH ref joins the Portal Issues queue row', w.source && w.source.kind === 'WISH' && /duplicate student/.test(w.source.description));
      check('B9 apply note says money changes only after the team applies it', r.applyNote === "Approve = go-ahead to apply with proof. Money changes only after the team applies it; you'll get a report." && /report/i.test(r.applyNoteHi));
      check('B10 student lookup SQL is a SELECT only', pool.log.filter((l) => /v_canonical_student_fee_ledger/.test(l.sql)).every((l) => /^\s*SELECT/.test(l.sql)));
      // links
      const kinds = (x) => x.links.map((l) => l.kind).join(',');
      check('C1 ticket item → Open ticket + Student 360 + raised-on screen', kinds(t1) === 'TICKET,STUDENT,PAGE' && t1.links[0].id === 'TKT-2026-9001' && t1.links[1].id === '2610-21277', kinds(t1));
      const page = t1.links[2];
      check('C2 raised-on screen comes from the portal hash (#/students/directory → STUDENTS / DIRECTORY, with the student id)', page.module === 'STUDENTS' && page.sub === 'DIRECTORY' && page.id === '2610-21277' && page.hash === '#/students/directory');
      const t4 = all.find((x) => x.ref === 'TKT-2026-9004');
      check('C3 non-portal page_url (website) gives no screen link', kinds(t4) === 'TICKET,STUDENT', kinds(t4));
      check('C4 WISH → Portal Issues queue (ADMIN / WISHES_QUEUE)', kinds(w) === 'WISH' && w.links[0].module === 'ADMIN' && w.links[0].sub === 'WISHES_QUEUE');
      check('C5 student ids also read from the next step', CD.studentIdsInTextV12183('Tell branch the live ID is 2612-24912', 'x 2612-24912 y 2612-26657').join(',') === '2612-24912,2612-26657');
      check('C6 portal page parser: default sub → "", foreign host → null, relative hash ok', CD.portalPageFromUrlV12183('https://portal.samyakinfotech.com/#/home/default').sub === '' && CD.portalPageFromUrlV12183('https://evil.example/#/students/directory') === null && CD.portalPageFromUrlV12183('/#/students/courses_fees').sub === 'COURSES_FEES');
    });
    const ro = fakePool(Object.assign(DATA(), { failCreate: true }));
    const out = await CD.loadCmdDecisionsV12183(ro, {});
    check('B11 read-only copy (CREATE refused) still answers, flagged tableOk=false', out.ok === true && out.tableOk === false);
  }

  // ---------------------------------------------------------------- D
  console.log('D. Decide records only — no money table touched');
  {
    const pool = fakePool(DATA());
    await withApp(pool, async (call) => {
      const id2 = CD.itemIdForRefV12183('TKT-2026-9002');
      const n0 = pool.log.length;
      const a = await call('POST', '/api/v12183/cmd-decisions/decide', CMD, { itemIds: [id2], decision: 'APPROVED', note: 'proof seen' });
      check('D1 per-item approve → 200, recorded with the verified email', a.status === 200 && a.ok && a.count === 1 && pool.st.rows.get(id2).status === 'APPROVED' && pool.st.rows.get(id2).decided_by === CMD && pool.st.rows.get(id2).decision_note === 'proof seen');
      const b = await call('POST', '/api/v12183/cmd-decisions/decide', CMD, { groupNo: 5, decision: 'ON_HOLD', note: '' });
      check('D2 group decision touches only the waiting items in that group', b.status === 200 && b.count === 2 && pool.st.rows.get(CD.itemIdForRefV12183('TKT-2026-9001')).status === 'ON_HOLD' && pool.st.rows.get(CD.itemIdForRefV12183('TKT-2026-9004')).status === 'PENDING');
      pool.st.rows.get(CD.itemIdForRefV12183('TKT-2026-9004')).status = 'DONE';
      const c = await call('POST', '/api/v12183/cmd-decisions/decide', CMD, { itemIds: [CD.itemIdForRefV12183('TKT-2026-9004')], decision: 'REJECTED' });
      check('D3 an applied (DONE) item is never changed', c.status === 200 && c.count === 0 && pool.st.rows.get(CD.itemIdForRefV12183('TKT-2026-9004')).status === 'DONE');
      const bad1 = await call('POST', '/api/v12183/cmd-decisions/decide', CMD, { itemIds: [id2], decision: 'DONE' });
      const bad2 = await call('POST', '/api/v12183/cmd-decisions/decide', CMD, { decision: 'APPROVED' });
      const bad3 = await call('POST', '/api/v12183/cmd-decisions/decide', CMD, { groupNo: 9, decision: 'APPROVED' });
      check('D4 bad decision / no target / bad group → 400', bad1.status === 400 && bad2.status === 400 && bad3.status === 400);
      const decideSql = pool.log.slice(n0).map((l) => l.sql);
      const writes = decideSql.filter((s) => /\b(INSERT|UPDATE|DELETE|TRUNCATE|ALTER|DROP)\b/i.test(s));
      check('D5 every write during decide is to samyak_cmd_decisions_v12183 only', writes.length >= 3 && writes.every((s) => /^\s*UPDATE samyak_cmd_decisions_v12183 SET status = \$1, decided_by = \$2, decided_at = NOW\(\), decision_note = \$3, updated_at = NOW\(\)/.test(s)), writes.join(' | ').slice(0, 300));
      check('D6 no SQL during decide names a fee / receipt / cash / admission / ledger / custodian table', !decideSql.some((s) => MONEY_RE.test(s)), decideSql.filter((s) => MONEY_RE.test(s)).join(' | ').slice(0, 200));
    });
    const src = read('server/samyak_v12183d_cmd_decisions.js');
    const srcWrites = src.match(/\b(INSERT INTO|UPDATE|DELETE FROM)\s+[$`{}A-Za-z_0-9]+/g) || [];
    check('D7 module source writes only its own table (INSERT seed + UPDATE decision)', srcWrites.length === 3 && srcWrites.every((w) => /^(INSERT INTO|UPDATE) samyak_cmd_decisions_v12183$/.test(w)), srcWrites.join(', '));
    check('D8 decision text promises no money change until the team applies it', /never touches fee, receipt, cash, admission, ledger or custodian tables/.test(src));
  }

  // ---------------------------------------------------------------- E
  console.log('E. Seed — off by default, idempotent when on');
  {
    check('E1 seed switch off unless SAMYAK_CMD_DECISIONS_SEED_V12183 is "1"', !CD.seedEnabledV12183({}) && !CD.seedEnabledV12183({ SAMYAK_CMD_DECISIONS_SEED_V12183: 'true' }) && CD.seedEnabledV12183({ SAMYAK_CMD_DECISIONS_SEED_V12183: '1' }));
    const off = fakePool();
    await CD.ensureCmdDecisionsTableV12183(off, {});
    check('E2 default: table ensured, nothing inserted', off.log.some((l) => /CREATE TABLE IF NOT EXISTS samyak_cmd_decisions_v12183/.test(l.sql)) && !off.log.some((l) => /INSERT/.test(l.sql)) && off.st.rows.size === 0);
    const on = fakePool();
    const r1 = await CD.ensureCmdDecisionsTableV12183(on, { SAMYAK_CMD_DECISIONS_SEED_V12183: '1' });
    const ins = on.log.find((l) => /INSERT INTO samyak_cmd_decisions_v12183/.test(l.sql));
    check('E3 on: one INSERT … ON CONFLICT (item_id) DO NOTHING with 42 items', ins && /ON CONFLICT \(item_id\) DO NOTHING/.test(ins.sql) && r1.seeded === 42 && on.st.rows.size === 42 && CD.SEED_V12183.length === 42);
    on.st.rows.get(CD.itemIdForRefV12183('TKT-2026-1193')).status = 'APPROVED';
    const again = await CD.seedCmdDecisionsV12183(on);
    check('E4 second seed adds nothing and keeps the decision already recorded', again === 0 && on.st.rows.size === 42 && on.st.rows.get(CD.itemIdForRefV12183('TKT-2026-1193')).status === 'APPROVED');
    await CD.ensureCmdDecisionsTableV12183(on, { SAMYAK_CMD_DECISIONS_SEED_V12183: '1' });
    check('E5 ensure runs once per pool (cached)', on.log.filter((l) => /CREATE TABLE/.test(l.sql)).length === 1);
    const refs = CD.SEED_V12183.map((x) => x[0]);
    check('E6 seed refs unique, TKT / WISH only, groups 1–6, statuses valid', new Set(refs).size === refs.length && refs.every((x) => /^(TKT-2026-\d{4}|WISH-\d+)$/.test(x)) && CD.SEED_V12183.every((x) => x[1] >= 1 && x[1] <= 6));
    const counts = CD.SEED_V12183.reduce((o, x) => { o[x[1]] = (o[x[1]] || 0) + 1; return o; }, {});
    check('E7 seed per group matches the brief (G1 5, G2 3, G3 5, G4 16, G5 10, G6 3)', JSON.stringify(counts) === '{"1":5,"2":3,"3":5,"4":16,"5":10,"6":3}', JSON.stringify(counts));
    const seedText = JSON.stringify(CD.SEED_V12183);
    check('E8 seed carries no student / reporter names and no e-mail or phone', !/@/.test(seedText) && !/\b\d{10}\b/.test(seedText));
  }

  // ---------------------------------------------------------------- F
  console.log('F. Tasks hub summary offers the tab to the real CMD only');
  {
    const T = require('../server/samyak_v12144b_integrity_tasks_engine');
    const VIEWERS = {
      [CMD]: { email: CMD, isEffectiveCmd: true, allowedBranches: ['ALL'] },
      [ADMIN]: { email: ADMIN, isSubAdmin: true, allowedBranches: ['ALL'] },
      [STAFF]: { email: STAFF, allowedBranches: ['RJ - Jaipur - Gopalpura'] }
    };
    const samyakV700 = { classifyViewerAccessV700: (email) => VIEWERS[String(email).toLowerCase()] || null };
    const pool = fakePool(DATA());
    const app = express();
    app.use(express.json());
    app.use((req, _res, next) => { req.samyakVerifiedEmail = String(req.headers['x-test-email'] || ''); next(); });
    app.use(CD.createHubSummaryTabMiddlewareV12183({ getPool: () => pool }));
    app.use(require('../server/samyak_v12167_release_engine').createParityOverlayV12167({ getPool: () => pool, samyakV700 })); // same order as index.js
    T.mountV12144bIntegrityTasksRoutes(app, { getPool: () => pool, samyakV700, __named: {} });
    const srv = http.createServer(app).listen(0);
    const port = srv.address().port;
    const sum = async (em, h) => { const r = await fetch(`http://127.0.0.1:${port}/api/v12144b/tasks-hub/summary?scope=WE`, { headers: Object.assign({ 'x-test-email': em }, h || {}) }); return r.json().catch(() => ({})); };
    try {
      const c = await sum(CMD); const a2 = await sum(ADMIN); const s2 = await sum(STAFF);
      check('F1 CMD summary lists 👑 CMD_DECISIONS first with the waiting count (added to the badge)', Array.isArray(c.tabs) && c.tabs[0] === 'CMD_DECISIONS' && c.counts.CMD_DECISIONS === 4 && c.badge >= 4, JSON.stringify(c).slice(0, 200));
      check('F1b …and it survives the v12.1.67 overlay that trims the hub tabs (overlay ran: tabs trimmed, Approvals added)', Boolean(c.badgeSourceV12167) && c.tabs.includes('APPROVALS') && !c.tabs.includes('CORRECTIONS'), JSON.stringify(c.tabs));
      check('F2 Sub-Admin and staff summaries never list it', Array.isArray(a2.tabs) && Array.isArray(s2.tabs) && !a2.tabs.includes('CMD_DECISIONS') && !s2.tabs.includes('CMD_DECISIONS'), JSON.stringify([a2.tabs, s2.tabs]));
      const v = await sum(CMD, { 'x-samyak-user': STAFF });
      check('F3 CMD viewing as staff → tab not offered', !(v.tabs || []).includes('CMD_DECISIONS'), JSON.stringify(v.tabs));
    } finally { srv.close(); }
    const idx = read('server/index.js');
    const iMw = idx.indexOf("createHubSummaryTabMiddlewareV12183({ getPool: () => pool })"); const iHub = idx.indexOf('samyakV12144bTasks.mountV12144bIntegrityTasksRoutes(app');
    const iLock = idx.indexOf('createPostAuthIdentityLockMiddlewareV12138()'); const i167 = idx.indexOf('samyakV12167.createParityOverlayV12167(');
    check('F4 routes mounted; the tab hook sits after the post-auth lock and before the v12.1.67 overlay (whose tab filter would drop it) and the summary route',
      /require\('\.\/samyak_v12183d_cmd_decisions'\)\.mountCmdDecisionsRoutesV12183\(app, \{ getPool: \(\) => pool \}\)/.test(idx) && iLock > 0 && iMw > iLock && i167 > iMw && iHub > i167);
    let v44bDiff = 'x'; try { v44bDiff = execFileSync('git', ['diff', BASE, '--', 'portal/server/samyak_v12144b_integrity_tasks_engine.js'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { v44bDiff = 'x'; }
    check('F5 the v12.1.44b tasks engine (a guarded money-path file) is not edited', v44bDiff === '');
  }

  // ---------------------------------------------------------------- G
  console.log('G. Client — tab only when the server offers it, every button live');
  {
    const src = read('public/portal-cdn/v260/samyak-v12144b-tasks-hub.js');
    check('G1 the client never adds CMD_DECISIONS to the tabs itself', !/tabs\.concat\(\[['"]CMD_DECISIONS/.test(src) && !/tabs\.push\(['"]CMD_DECISIONS/.test(src) && /CMD_DECISIONS: renderCmdDecisions/.test(src));
    const run = async (summary, decisions, extraWindow) => {
      const calls = [];
      const fetchImpl = async (url, o) => {
        calls.push({ url, method: (o && o.method) || 'GET', body: o && o.body });
        if (url.startsWith('/api/v12144b/tasks-hub/summary')) return jsonRes(200, summary);
        if (url === '/api/v12183/cmd-decisions') return jsonRes(decisions ? 200 : 403, decisions || { ok: false, error: 'CMD only.' });
        if (url === '/api/v12183/cmd-decisions/decide') return jsonRes(200, { ok: true, count: 1 });
        return jsonRes(200, { ok: true, items: [], counts: {}, tickets: [] });
      };
      const h = loadHub(fetchImpl, extraWindow);
      h.win.setTasksHubTabV12153('CMD_DECISIONS');
      const stage = fakeEl('stage');
      await h.win.renderTasksHubV12144b(stage);
      return { h, stage, body: stage.children['#smyk12144bBody'], calls };
    };
    const pool = fakePool(DATA());
    const decisions = await CD.loadCmdDecisionsV12183(pool, {});
    const cmdSum = { ok: true, tabs: ['CMD_DECISIONS', 'MY_TASKS'], counts: { CMD_DECISIONS: 4 }, badge: 4 };
    const staffSum = { ok: true, tabs: ['MY_TASKS', 'CORRECTIONS'], counts: {}, badge: 0 };
    const nav = []; const s360 = [];
    const W = { navV700: (m, s) => { nav.push([m, s]); }, jumpAndResolveV760: async (m, s, id) => { nav.push([m, s, id]); }, openStudent360ModalV12144: (id) => { s360.push(id); } };
    const cmd = await run(cmdSum, decisions, W);
    check('G2 CMD: 👑 CMD Decisions pill rendered and its screen loaded', /data-tab="CMD_DECISIONS"/.test(cmd.stage.innerHTML) && /👑 CMD Decisions/.test(cmd.stage.innerHTML) && cmd.calls.some((c) => c.url === '/api/v12183/cmd-decisions'));
    const staff = await run(staffSum, null, W);
    check('G3 staff: no CMD Decisions pill and the decisions API is never called', !/CMD_DECISIONS/.test(staff.stage.innerHTML) && !staff.calls.some((c) => c.url.startsWith('/api/v12183/')));
    const html = cmd.body.innerHTML;
    check('G4 card shows ticket no., branch, student, ₹, what\'s wrong, what approving does, status chip', /TKT-2026-9001/.test(html) && /MH - Dhule - Sakri/.test(html) && /2610-21277 Test Student One/.test(html) && /10,063/.test(html) && /What&#39;s wrong:|What's wrong:/.test(html) && /If you approve:/.test(html) && /⏳ Waiting/.test(html));
    check('G5 the "Approve = go-ahead …" note and a Hinglish hint are shown', /Approve = go-ahead to apply with proof\. Money changes only after the team applies it; you&#39;ll get a report\./.test(html) && /Approve ka matlab/.test(html));
    const buttons = cmd.body.nodes.filter((n) => n.tag === 'button');
    const dead = buttons.filter((n) => n.handlers.length === 0).map((n) => JSON.stringify(n.attrs).slice(0, 80));
    check('G6 no dead buttons: every rendered button has a click handler', buttons.length >= 10 && dead.length === 0, `${buttons.length} buttons; dead: ${dead.join(' | ')}`);
    check('G7 "Approve all in this group" offered per group with waiting items, per-item Approve / Hold / Reject present', cmd.body.querySelectorAll('[data-cd-group-approve]').length === 3 && cmd.body.querySelectorAll('[data-cd-decide="APPROVED"]').length === 4 && cmd.body.querySelectorAll('[data-cd-decide="ON_HOLD"]').length === 4);
    // click: Student 360 link, raised-on screen link, ticket link
    const linkBtn = (label) => cmd.body.nodes.find((n) => n.tag === 'button' && 'data-cd-link' in n.attrs && n.attrs['data-cd-id'] === CD.itemIdForRefV12183('TKT-2026-9001') && n.attrs['data-cd-link'] === label);
    const ev = { stopPropagation() {}, preventDefault() {} };
    linkBtn('1').handlers[0](ev);
    check('G8 Student 360 link opens window.openStudent360ModalV12144(id)', s360[0] === '2610-21277');
    linkBtn('2').handlers[0](ev); await new Promise((r) => setTimeout(r, 5));
    check('G9 screen link opens the existing screen with the student filter (jumpAndResolveV760)', nav.some((x) => x[0] === 'STUDENTS' && x[1] === 'DIRECTORY' && x[2] === '2610-21277'));
    const before = cmd.calls.length;
    linkBtn('0').handlers[0](ev); await new Promise((r) => setTimeout(r, 20));
    check('G10 ticket link switches to 🎫 Tickets and loads the ticket list (opens that ticket)', cmd.calls.slice(before).some((c) => c.url === '/api/v1219/tickets'));
    check('G11 Tickets tab opens the exact ticket (S.openTicketId → expanded row, ALL filter when closed)', /if \(S\.openTicketId\) \{/.test(src) && /R\.expand\(row, 'ticket', want, \{\}\)/.test(src) && /S\.ticketFilter = 'ALL'; return renderTickets\(el, stage\);/.test(src));
    // no screen helpers on the page → link buttons hidden (not dead)
    const bare = await run(cmdSum, decisions, {});
    check('G12 without Student 360 / navigation helpers, those link buttons are hidden (ticket link stays)', !bare.body.nodes.some((n) => 'data-cd-link' in n.attrs && /Student 360|Screen where/.test(JSON.stringify(n.attrs))) && !/👤 Student 360 ·/.test(bare.body.innerHTML.replace(/👤 2610/g, '')) && /🎫 Open ticket/.test(bare.body.innerHTML));
    check('G13 group approve asks an inline confirm first ("Yes, approve all n") — no window.confirm', /Confirm: approve all \$\{n\} waiting items in group \$\{g\}\?/.test(src) && /okLabel: `Yes, approve all \$\{n\}`/.test(src) && /if \(note === null\) return;\s*decide\(b, \{ groupNo: g, decision: 'APPROVED'/.test(src) && !/window\.confirm\(/.test(src));
    check('G14 mobile-friendly: wrapping rows and ≥36 px buttons', /flex-wrap:wrap/.test(html) && /min-height:36px/.test(html));
    const cmd2 = await run(cmdSum, decisions, W);
    const ap = cmd2.body.nodes.find((n) => n.attrs['data-cd-decide'] === 'APPROVED' && n.attrs['data-cd-id'] === CD.itemIdForRefV12183('TKT-2026-9002'));
    const n1 = cmd2.calls.length;
    await ap.handlers[0](ev); await new Promise((r) => setTimeout(r, 20));
    const post = cmd2.calls.slice(n1).find((c) => c.url === '/api/v12183/cmd-decisions/decide');
    check('G15 per-item ✅ Approve posts only that item to /decide and tells CMD money moves only after the team applies it', post && post.method === 'POST' && JSON.parse(post.body).itemIds[0] === CD.itemIdForRefV12183('TKT-2026-9002') && JSON.parse(post.body).decision === 'APPROVED' && cmd2.h.toasts.some((t) => /Money changes only after the team applies it/.test(t)));
  }

  // ---------------------------------------------------------------- H
  console.log('H. Safety');
  {
    const names = (() => { try { return execFileSync('git', ['diff', '--name-only', BASE, '--', 'portal/server/samyak_v12183d_cmd_decisions.js', 'portal/public/portal-cdn/v260/samyak-v12144b-tasks-hub.js'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
    const src = read('server/samyak_v12183d_cmd_decisions.js');
    check('H1 no gas/ path, no receipt switch, no Sheets / Drive / mail call in the new module', !/gas\//.test(src) && !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(src) && !/googleapis|sheets\.|drive\.|sendMail|sendEscalation/i.test(src));
    check('H2 no hard delete / truncate / drop in the new module', !/\b(DELETE\s+FROM|TRUNCATE|DROP\s+(TABLE|VIEW|INDEX))\b/i.test(src));
    check('H3 no e-mail address literal in the new module', !/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]/.test(src));
    const moneyEng = /portal\/server\/(samyak_v800_|samyak_v12119_|samyak_v12143b_|samyak_v12163_|samyak_v12164_|samyak_v12157_approvals_parity_engine|samyak_v1218_canonical_ssot_sync|samyak_v12132_)/;
    const allNames = (() => { try { return execFileSync('git', ['diff', '--name-only', BASE, '--', 'portal/server'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { return ''; } })();
    check('H4 no money engine touched on this branch', !moneyEng.test(allNames) && !/^gas\//m.test(names), allNames);
  }

  console.log(`\nGate 206: ${pass} passed, ${fail} failed${fail ? ' — ' + failed.join(' | ') : ''}`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('Gate 206 crashed:', e && e.stack); process.exit(1); });
