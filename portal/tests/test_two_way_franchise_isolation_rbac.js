'use strict';
/**
 * Automated Two-Way Hard Isolation RBAC Verification Suite
 * Covers:
 *  - Direction A: Dev, Komal, Karan, Gautam, Shilpa (all primary + alias emails)
 *    -> 100% team-wide Franchise B2B leads & Franchise 10777 chats, ZERO Student leads/chats (HTTP 403)
 *  - Direction B: Branch Counselors (Karishma, Deepshikha), Partners (Shital), HR (Rakesh),
 *    Accounts (Shankar), Sub-Admins (Monika, Meghna)
 *    -> ZERO Franchise B2B leads & ZERO Franchise 10777 chats (HTTP 403)
 *  - CMD (Manish Mittal) -> Executive oversight on BOTH
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const Module = require('module');

const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'express') {
    const fn = () => ({});
    fn.json = () => (_req, _res, next) => next && next();
    return fn;
  }
  return origLoad.apply(this, arguments);
};

const SERVER_DIR = path.join(__dirname, '..', 'server');
const CDN_DIR = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');

const samyakV700 = require(path.join(SERVER_DIR, 'samyak_v700_apple_os_engine'));
const samyakV780 = require(path.join(SERVER_DIR, 'samyak_v780_restored_franchise_hr_faculty_lms_engine'));
const samyakV854 = require(path.join(SERVER_DIR, 'samyak_v854_franchise_meritto_b2b_crm_engine'));
const samyakV890 = require(path.join(SERVER_DIR, 'samyak_v890_complete_parallel_addons_ux_engine'));
const samyakV970 = require(path.join(SERVER_DIR, 'samyak_v970_unified_master_engine'));
const samyakV982 = require(path.join(SERVER_DIR, 'samyak_v982_buddy_dropdowns_declutter_engine'));
const samyakV999 = require(path.join(SERVER_DIR, 'samyak_v999_portal_issues_access_and_24h_healer_engine'));
const samyakV1040 = require(path.join(SERVER_DIR, 'samyak_v1040_all_in_one_intel_vault_ux_engine'));
const samyakV1050 = require(path.join(SERVER_DIR, 'samyak_v1050_3pm_trust_loan_formula_and_alumni_career_os'));
const samyakV10777 = require(path.join(SERVER_DIR, 'samyak_v10777_whatsapp_chat_inbox_engine'));

function createMockExpressApp() {
  const routes = [];
  function reg(method, pattern, ...handlers) {
    const handler = handlers[handlers.length - 1];
    if (typeof pattern !== 'string' || typeof handler !== 'function') return;
    const paramNames = [];
    const regexStr = '^' + pattern.replace(/:([A-Za-z0-9_]+)/g, (_, p) => {
      paramNames.push(p);
      return '([^/]+)';
    }) + '$';
    routes.push({ method, pattern, regex: new RegExp(regexStr), paramNames, handler });
  }
  return {
    use() {},
    get: (p, ...h) => reg('GET', p, ...h),
    post: (p, ...h) => reg('POST', p, ...h),
    async invoke(method, url, body = {}) {
      const [pathname, qs] = url.split('?');
      const query = {};
      if (qs) {
        for (const kv of qs.split('&')) {
          const [k, v] = kv.split('=');
          if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || '');
        }
      }
      for (const r of routes) {
        if (r.method !== method) continue;
        const m = pathname.match(r.regex);
        if (!m) continue;
        const params = {};
        r.paramNames.forEach((n, idx) => { params[n] = decodeURIComponent(m[idx + 1]); });
        let statusCode = 200;
        let payload = null;
        const req = { method, path: pathname, query, params, body, headers: {} };
        const res = {
          setHeader() {},
          status(c) { statusCode = c; return this; },
          json(obj) { payload = obj; return this; },
          send(obj) { payload = obj; return this; }
        };
        await r.handler(req, res);
        return { status: statusCode, data: payload };
      }
      return { status: 404, data: { ok: false, error: 'Route not found: ' + method + ' ' + pathname } };
    }
  };
}

(async () => {
  const app = createMockExpressApp();
  samyakV700.mountV700Routes(app, () => null);
  samyakV854.mountV854FranchiseB2bRoutes(app, { getPool: () => null, samyakV700, samyakV780 });
  samyakV890.registerSamyakV890Routes(app, { getPool: () => null, v700Engine: samyakV700 });
  if (typeof samyakV970.mountSamyakV970UnifiedRoutes === 'function') {
    samyakV970.mountSamyakV970UnifiedRoutes(app, { getPool: () => null, samyakV700 });
  }
  samyakV982.mountSamyakV982Engine(app, { getPool: () => null, samyakV700, samyakV854 });
  if (typeof samyakV999.mountSamyakV999HealerRoutes === 'function') {
    samyakV999.mountSamyakV999HealerRoutes(app, { getPool: () => null, samyakV700 });
  }
  if (typeof samyakV1040.mountSamyakV1040AllInOneRoutes === 'function') {
    samyakV1040.mountSamyakV1040AllInOneRoutes(app, { getPool: () => null, samyakV700 });
  }
  if (typeof samyakV1050.mountSamyakV1050Routes === 'function') {
    samyakV1050.mountSamyakV1050Routes(app, { getPool: () => null, samyakV700 });
  }
  samyakV10777.mountV10777WhatsappChatInboxRoutes(app, { getPool: () => null, samyakV700, samyakV1050 });

  const CMD = 'mmittal2000@gmail.com';
  const FRANCHISE_TEAM_5 = [
    { label: 'Dev (Dev Rathore)', email: 'rathoredev136@gmail.com' },
    { label: 'Komal (Komal Rathore)', email: 'kanishkakanwar1122@gmail.com' },
    { label: 'Karan (Karan Singh)', email: 'karansin6563@gmail.com' },
    { label: 'Gautam (Primary)', email: 'speedwapen@gmail.com' },
    { label: 'Gautam (HQ Alias)', email: 'gautamjain.prince@gmail.com' },
    { label: 'Shilpa (Primary)', email: 'shilpagoyal511@gmail.com' },
    { label: 'Shilpa (Alias)', email: 'goyalshilpa859@gmail.com' }
  ];

  const NON_FRANCHISE_OUTSIDERS = [
    { label: 'Counselor Karishma (Multi-Branch)', email: 'gangwalkarishma59@gmail.com', chatPermitted: true },
    { label: 'Counselor Deepshikha (Single-Branch)', email: 'deepshikhakataria80@gmail.com', chatPermitted: true },
    { label: 'Partner Shital (Ahmednagar)', email: 'shital.shailendraw@gmail.com', chatPermitted: true },
    { label: 'Sub-Admin Monika', email: 'monikasain223@gmail.com', chatPermitted: true },
    { label: 'Sub-Admin Meghna', email: 'smilewithmahak@gmail.com', chatPermitted: true },
    { label: 'HR Head Rakesh', email: 'rklodi95@gmail.com', chatPermitted: false },
    { label: 'Accounts Shankar', email: 'slsharma365@gmail.com', chatPermitted: false }
  ];

  // Baseline CMD counts
  const cmdB2b = await app.invoke('GET', `/api/v854/franchise-leads?email=${encodeURIComponent(CMD)}`);
  assert.strictEqual(cmdB2b.status, 200, 'CMD must access Franchise B2B Leads');
  const cmdB2bTotal = Number(cmdB2b.data.totalMatched || (cmdB2b.data.bucketCounts && cmdB2b.data.bucketCounts.ALL_ACTIVE) || 0);
  assert(cmdB2bTotal > 0, 'Franchise B2B Leads dataset must be non-empty');

  const cmdStuLeads = await app.invoke('GET', `/api/v70/leads?email=${encodeURIComponent(CMD)}`);
  assert.strictEqual(cmdStuLeads.status, 200, 'CMD must access Student Leads');

  const cmdChat = await app.invoke('GET', `/api/v10777/threads?email=${encodeURIComponent(CMD)}&limit=50`);
  assert.strictEqual(cmdChat.status, 200);
  assert.strictEqual(cmdChat.data.rbac.leadTypeScope, 'ALL');
  const allFranThreads = cmdChat.data.threads.filter(t => t.leadType === 'FRANCHISE');
  const allStuThreads = cmdChat.data.threads.filter(t => t.leadType === 'STUDENT');
  assert(allFranThreads.length >= 3, 'Must have >= 3 Franchise 10777 threads');
  assert(allStuThreads.length >= 5, 'Must have >= 5 Student 10777 threads');
  const sampleFranThread = allFranThreads[0];
  const sampleStuThread = allStuThreads[0];
  console.log(`PASS [CMD Executive Oversight]: B2B Active=${cmdB2bTotal}, StudentLeads=200, 10777 Chat=${allFranThreads.length} Franchise + ${allStuThreads.length} Student`);

  // =========================================================================
  // DIRECTION A — FRANCHISE TEAM (Dev, Komal, Karan, Gautam, Shilpa)
  // =========================================================================
  console.log('\n=== DIRECTION A: FRANCHISE TEAM (100% Team-Wide Franchise, 0 Student) ===');
  for (const m of FRANCHISE_TEAM_5) {
    const v = samyakV700.classifyViewerAccessV700(m.email, '', m.email);
    assert.strictEqual(v.isFranchiseTeamMember, true, `${m.label} must be isFranchiseTeamMember=true`);
    assert(!v.allowedTabs.includes('LEADS'), `${m.label} must NOT have Student LEADS tab`);

    // 1. Full team-wide Franchise B2B Leads (never restricted to own leads!)
    const b2b = await app.invoke('GET', `/api/v854/franchise-leads?email=${encodeURIComponent(m.email)}`);
    assert.strictEqual(b2b.status, 200, `${m.label} must get 200 on Franchise B2B Leads`);
    const b2bMatched = Number(b2b.data.totalMatched || 0);
    assert.strictEqual(b2bMatched, cmdB2bTotal, `${m.label} must see 100% team-wide Franchise B2B leads (${b2bMatched} === ${cmdB2bTotal})`);

    // 2. Full team-wide Franchise 10777 Chat (and 0 Student chats!)
    const ch = await app.invoke('GET', `/api/v10777/threads?email=${encodeURIComponent(m.email)}&limit=50`);
    assert.strictEqual(ch.status, 200, `${m.label} must get 200 on /api/v10777/threads`);
    assert.strictEqual(ch.data.rbac.leadTypeScope, 'FRANCHISE_ONLY');
    assert.strictEqual(ch.data.threads.length, allFranThreads.length, `${m.label} must see 100% of ALL Franchise 10777 threads`);
    assert(ch.data.threads.every(t => t.leadType === 'FRANCHISE'), `${m.label} must see 0 Student 10777 threads`);

    // 3. Direct access to Student 10777 thread -> 403!
    const stuMsgBlk = await app.invoke('GET', `/api/v10777/threads/${encodeURIComponent(sampleStuThread.threadId)}/messages?email=${encodeURIComponent(m.email)}`);
    assert.strictEqual(stuMsgBlk.status, 403, `${m.label} reading Student 10777 chat must 403`);
    const stuRepBlk = await app.invoke('POST', `/api/v10777/threads/${encodeURIComponent(sampleStuThread.threadId)}/reply`, { email: m.email, text: 'Hi' });
    assert.strictEqual(stuRepBlk.status, 403, `${m.label} replying to Student 10777 chat must 403`);
    const stuEnsBlk = await app.invoke('POST', '/api/v10777/threads/ensure', { email: m.email, studentId: '2612-21801', branch: 'RJ - Jaipur - Jagatpura' });
    assert.strictEqual(stuEnsBlk.status, 403, `${m.label} ensuring Student 10777 chat must 403`);

    // 4. Direct access to Student Leads CRM -> 403!
    const stuLd = await app.invoke('GET', `/api/v70/leads?email=${encodeURIComponent(m.email)}`);
    assert.strictEqual(stuLd.status, 403, `${m.label} GET /api/v70/leads must 403`);
    const stuUpd = await app.invoke('POST', '/api/v70/leads/quick-update', { email: m.email, leadId: 'LD-1', stage: 'Hot' });
    assert.strictEqual(stuUpd.status, 403, `${m.label} POST /api/v70/leads/quick-update must 403`);
    const stuSlim = await app.invoke('GET', `/api/v89/leads/active-slim?email=${encodeURIComponent(m.email)}`);
    assert.strictEqual(stuSlim.status, 403, `${m.label} GET /api/v89/leads/active-slim must 403`);
    const stuCreate = await app.invoke('POST', '/api/v982/leads/create-unified', { email: m.email, leadMechanism: 'STUDENT_COURSE', mobile: '9829012345', studentName: 'Test' });
    assert.strictEqual(stuCreate.status, 403, `${m.label} creating STUDENT_COURSE lead must 403`);

    console.log(`PASS [${m.label} <${m.email}>]: FranchiseB2B=${b2bMatched}/${cmdB2bTotal}, FranChat=${ch.data.threads.length}/${allFranThreads.length}, StudentLeads=403, StudentChat=403`);
  }

  // =========================================================================
  // DIRECTION B — EVERYONE OUTSIDE FRANCHISE TEAM (0 Franchise Leads/Chats!)
  // =========================================================================
  console.log('\n=== DIRECTION B: NON-FRANCHISE ROLES (0 Franchise B2B Leads, 0 Franchise 10777 Chats) ===');
  for (const u of NON_FRANCHISE_OUTSIDERS) {
    // 1. Franchise B2B Leads -> HTTP 403!
    const b2b = await app.invoke('GET', `/api/v854/franchise-leads?email=${encodeURIComponent(u.email)}`);
    assert.strictEqual(b2b.status, 403, `${u.label} GET /api/v854/franchise-leads MUST be 403`);

    // 2. Franchise B2B Lead creation -> HTTP 403!
    const b2bCr = await app.invoke('POST', '/api/v982/leads/create-unified', { email: u.email, leadMechanism: 'FRANCHISE_B2B', mobile: '9829012345', applicantName: 'Test', city: 'Jaipur' });
    assert.strictEqual(b2bCr.status, 403, `${u.label} creating FRANCHISE_B2B lead MUST be 403`);

    // 3. 10777 Chat -> 0 Franchise threads & direct Franchise thread read/reply/ensure = HTTP 403!
    const ch = await app.invoke('GET', `/api/v10777/threads?email=${encodeURIComponent(u.email)}&limit=50`);
    if (u.chatPermitted) {
      assert.strictEqual(ch.status, 200, `${u.label} should access Student 10777 Chat`);
      assert.strictEqual(ch.data.rbac.leadTypeScope, 'STUDENT_ONLY');
      const franInList = ch.data.threads.filter(t => t.leadType === 'FRANCHISE');
      assert.strictEqual(franInList.length, 0, `${u.label} MUST see 0 Franchise 10777 threads`);
    } else {
      assert.strictEqual(ch.status, 403, `${u.label} MUST get 403 on /api/v10777/threads`);
    }
    const franMsgBlk = await app.invoke('GET', `/api/v10777/threads/${encodeURIComponent(sampleFranThread.threadId)}/messages?email=${encodeURIComponent(u.email)}`);
    assert.strictEqual(franMsgBlk.status, 403, `${u.label} reading Franchise 10777 chat MUST be 403`);
    const franRepBlk = await app.invoke('POST', `/api/v10777/threads/${encodeURIComponent(sampleFranThread.threadId)}/reply`, { email: u.email, text: 'Test' });
    assert.strictEqual(franRepBlk.status, 403, `${u.label} replying to Franchise 10777 chat MUST be 403`);
    const franEnsBlk = await app.invoke('POST', '/api/v10777/threads/ensure', { email: u.email, leadType: 'FRANCHISE', leadId: 'FRAN-B2B-123' });
    assert.strictEqual(franEnsBlk.status, 403, `${u.label} ensuring Franchise 10777 chat MUST be 403`);

    console.log(`PASS [${u.label} <${u.email}>]: FranchiseB2B=403, Franchise10777Chat=0 & direct=403`);
  }

  // =========================================================================
  // FRONTEND UI RBAC GATES CHECK
  // =========================================================================
  console.log('\n=== FRONTEND UI RBAC GATES (Tabs, Ctrl+K, B2B CRM) ===');
  const makeEl = (tag) => ({
    tagName: tag.toUpperCase(), id: '', className: '', style: {}, textContent: '', innerHTML: '', dataset: {}, children: [], attrs: {},
    setAttribute(k, v) { this.attrs[k] = String(v); },
    getAttribute(k) { return this.attrs[k] || null; },
    appendChild(c) { this.children.push(c); return c; },
    insertBefore(c) { this.children.unshift(c); return c; },
    addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, remove() {}
  });
  const sb = {
    window: {},
    document: { hidden: false, head: makeEl('head'), body: makeEl('body'), createElement: makeEl, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} },
    localStorage: { getItem: () => '', setItem: () => {} },
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    console, URLSearchParams, fetch: () => Promise.resolve({ status: 200, json: () => Promise.resolve({ ok: true }) })
  };
  sb.window = sb;
  sb.window.addEventListener = () => {};
  vm.runInNewContext(fs.readFileSync(path.join(CDN_DIR, 'samyak-v854-franchise-meritto-b2b.js'), 'utf8'), sb);
  vm.runInNewContext(fs.readFileSync(path.join(CDN_DIR, 'samyak-v1049-automation-and-unified-help.js'), 'utf8'), sb);

  for (const m of FRANCHISE_TEAM_5) {
    assert.strictEqual(sb.window.canViewerSeeFranchiseB2bLeadsV854({ email: m.email, role: 'Franchise Team' }), true, `UI B2B visible for ${m.label}`);
    assert.strictEqual(sb.window.isFranchiseTeamMemberUi({ email: m.email, role: 'Franchise Team' }), true, `UI hides Student Leads for ${m.label}`);
  }
  for (const u of NON_FRANCHISE_OUTSIDERS) {
    const v = samyakV700.classifyViewerAccessV700(u.email, '', u.email);
    assert.strictEqual(sb.window.canViewerSeeFranchiseB2bLeadsV854(v), false, `UI MUST HIDE Franchise B2B Leads for ${u.label}`);
    assert.strictEqual(sb.window.isFranchiseTeamMemberUi(v), false, `UI non-franchise for ${u.label}`);
  }
  assert.strictEqual(sb.window.canViewerSeeFranchiseB2bLeadsV854({ email: CMD, isEffectiveCmd: true, isCmd: true }), true, 'UI B2B visible for CMD');
  console.log('PASS [Frontend UI Gates]: 5/5 Franchise Team isolated from Student Leads; 7/7 Non-Franchise roles isolated from Franchise B2B Leads!');
  console.log('\nALL TWO-WAY HARD ISOLATION RBAC TESTS PASSED 100%!');
})().catch(err => {
  console.error('TWO-WAY ISOLATION TEST FAILED:', err);
  process.exit(1);
});
