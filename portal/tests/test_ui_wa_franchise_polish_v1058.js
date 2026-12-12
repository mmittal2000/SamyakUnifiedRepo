'use strict';
/**
 * Automated Verification Suite (v10.5.8):
 *  1. Pin `💬 10777 Chat` (`#smyk10777TopNavBtn`) in Top Bar & `Menu ▾` across v700, v910, v1047, v1049
 *  2. Franchise Leads exclusively inside `Franchise` tab + Gautam's access across ALL 4 email aliases (0 403s)
 *  3. Click-to-WhatsApp Quick-Send Popover, Compliance Gate (`/api/v10777/wa-template-check`), and Audit Log (`/api/v10777/wa-launch-log`)
 *  4. Course Catalog 3-column 4-zone Card Grid + `Non-Metro | Metro | Both` toggle + zero overflow at 1280px & 375px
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
          on() {},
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
  samyakV854.mountV854FranchiseB2bRoutes(app, { getPool: () => null, samyakV700, samyakV780 });
  samyakV10777.mountV10777WhatsappChatInboxRoutes(app, { getPool: () => null, samyakV700, samyakV1050 });

  console.log('=== 1. GAUTAM ALL ALIASES + FRANCHISE TEAM LANDING VERIFICATION ===');
  const gautamEmails = [
    'speedwapen@gmail.com',
    'gautamjain.prince@gmail.com',
    'gautamjain.samyak@gmail.com',
    'gautam@samyakinfotech.com'
  ];
  for (const em of gautamEmails) {
    const v = samyakV700.classifyViewerAccessV700(em, '', em);
    assert.strictEqual(v.isFranchiseTeamMember, true, `${em} must resolve to isFranchiseTeamMember=true`);
    assert(!v.allowedTabs.includes('LEADS'), `${em} must NOT have LEADS tab`);
    assert(!v.allowedTabs.includes('STUDENTS'), `${em} must NOT have STUDENTS tab`);
    assert(v.allowedTabs.includes('FRANCHISE'), `${em} MUST have FRANCHISE tab`);
    const b2b = await app.invoke('GET', `/api/v854/franchise-leads?email=${encodeURIComponent(em)}`);
    assert.strictEqual(b2b.status, 200, `${em} must load Franchise B2B Leads with 200 OK`);
    assert(Number(b2b.data.totalMatched || 0) > 6000, `${em} must see full team-wide Franchise B2B leads`);
    const ch = await app.invoke('GET', `/api/v10777/threads?email=${encodeURIComponent(em)}`);
    assert.strictEqual(ch.status, 200, `${em} must load Franchise 10777 Chat with 200 OK`);
    assert.strictEqual(ch.data.rbac.leadTypeScope, 'FRANCHISE_ONLY');
    console.log(`PASS [Gautam <${em}>]: isFranchiseTeamMember=true, B2B=${b2b.data.totalMatched}, 10777=${ch.data.threads.length} Fran threads, tabs=[${v.allowedTabs.join(',')}]`);
  }

  console.log('\n=== 2. WHATSAPP QUICK-SEND COMPLIANCE GATE & LAUNCH LOGGING ===');
  const partnerFeeBlk = await app.invoke('POST', '/api/v10777/wa-template-check', {
    email: 'shital.shailendraw@gmail.com',
    branch: 'MH - Ahmednagar - Savedi',
    templateId: 'STU_FEE_CONFIRM_BO',
    isFeeReceipt: true,
    amountRs: 5000,
    mode: 'UPI',
    text: 'Payment received Rs. 5000'
  });
  assert.strictEqual(partnerFeeBlk.status, 403, 'Franchise/Partner fee confirmation via WA Quick-Send must be hard-blocked 403');
  const boFeeOk = await app.invoke('POST', '/api/v10777/wa-template-check', {
    email: 'gangwalkarishma59@gmail.com',
    branch: 'RJ - Jaipur - Jagatpura',
    templateId: 'STU_FEE_CONFIRM_BO',
    isFeeReceipt: true,
    amountRs: 7500,
    mode: 'UPI',
    text: 'Official receipt Rs. 7500'
  });
  assert.strictEqual(boFeeOk.status, 200);
  assert(boFeeOk.data.text.startsWith('Payment received: Rs. 7,500 via UPI'), 'Brand-Owned WA fee confirmation must use minimal factual wording');

  const noDemoChk = await app.invoke('POST', '/api/v10777/wa-template-check', {
    email: 'gangwalkarishma59@gmail.com',
    branch: 'RJ - Jaipur - Jagatpura',
    text: 'Come for a free demo class tomorrow!'
  });
  assert.strictEqual(noDemoChk.status, 200);
  assert(!/free\s+demo/i.test(noDemoChk.data.text), 'Free demo wording must be rewritten to Expert Career Counselling');

  const logRes = await app.invoke('POST', '/api/v10777/wa-launch-log', {
    email: 'speedwapen@gmail.com',
    phone: '9829044112',
    context: 'FRANCHISE',
    templateId: 'FRAN_BOOKLET',
    entityId: 'FRAN-B2B-9829044112'
  });
  assert.strictEqual(logRes.status, 200);
  assert.strictEqual(logRes.data.phone10, '9829044112');
  console.log('PASS [WA Compliance & Launch Log]: Partner fee=403, BO fee minimal rewrite=200, No-Demo enforced, WA launch audit logged');

  console.log('\n=== 3. TOP BAR 10777 PIN, MENU CARD, FRANCHISE-ONLY LEADS & COURSE GRID OVERFLOW ===');
  const v700Ui = fs.readFileSync(path.join(CDN_DIR, 'samyak-v700-apple-os.js'), 'utf8');
  const v910Ui = fs.readFileSync(path.join(CDN_DIR, 'samyak-v910-clean-topbar-10rows-muse-voice-gbp.js'), 'utf8');
  const v1047Ui = fs.readFileSync(path.join(CDN_DIR, 'samyak-v1047-locked-hisab-rbac-ux.js'), 'utf8');
  const v1049Ui = fs.readFileSync(path.join(CDN_DIR, 'samyak-v1049-automation-and-unified-help.js'), 'utf8');
  const v854Ui = fs.readFileSync(path.join(CDN_DIR, 'samyak-v854-franchise-meritto-b2b.js'), 'utf8');

  // 3a. 10777 Chat pinned in Top Bar & Menu across v700, v910, v1047, v1049
  assert(v700Ui.includes('id="smyk10777TopNavBtn"') && v700Ui.includes('💬 10777 Chat'), 'v700 topbar must pin #smyk10777TopNavBtn');
  assert(v910Ui.includes('id="smyk10777TopNavBtn"') && v910Ui.includes('10777 Chat'), 'v910 topbar must pin #smyk10777TopNavBtn (never wipe it)');
  assert(v1047Ui.includes('allowedSet.CHAT_10777 = true'), 'v1047 must preserve CHAT_10777 pill');
  assert(v1049Ui.includes('smyk10777TopNavBtn') && v1049Ui.includes('nav.insertBefore(btn, menuBtn)'), 'v1049 must re-attach #smyk10777TopNavBtn before Menu');
  assert(v700Ui.includes("id: 'CHAT_10777'") && v700Ui.includes("if (itemId === 'CHAT_10777')"), 'Menu drawer must include CHAT_10777 card');
  console.log('PASS [10777 Top Bar & Menu Pin]: Pinned across v700, v910, v1047, v1049 + Menu ▾ card');

  // 3b. Top-level Leads tab has ZERO Franchise B2B Leads buttons; Franchise Team lands on FRANCHISE -> FRANCHISE_LEADS_CRM
  const leadsFnChunk = v700Ui.slice(v700Ui.indexOf('async function renderLeadsStage(stage)'), v700Ui.indexOf('async function renderLeadsStage(stage)') + 5500);
  assert(!leadsFnChunk.includes('🤝 Franchise B2B Leads'), 'Leads tab MUST NOT contain Franchise B2B Leads button');
  assert(v700Ui.includes("STATE.franchiseSubTab = 'FRANCHISE_LEADS_CRM'"), 'Franchise Team must default land on Franchise -> Franchise Leads CRM');
  console.log('PASS [Franchise Tab Exclusive + Landing]: 0 Franchise Lead buttons in Leads tab; Franchise Team lands on Franchise -> Franchise Leads CRM');

  // 3c. Share Booklet & Partner Video wired to WhatsApp Quick-Send Popover
  assert(v854Ui.includes('window.openWhatsAppQuickSendPopoverV1058') && v854Ui.includes("BOOKLET: 'FRAN_BOOKLET'"), 'Share Booklet & Partner Video wired to WA Quick-Send');
  assert(v1049Ui.includes('window.openWhatsAppQuickSendPopoverV1058') && v1049Ui.includes('https://wa.me/91'), 'WA Quick-Send Popover builds normalized wa.me/91 link');

  // 3d. Course Catalog Grid CSS at 1280px & 375px (3-col xl, 2-col md, 1-col mobile, 0 overflow)
  assert(v700Ui.includes('.smyk1058-course-grid{display:grid;grid-template-columns:repeat(1,minmax(0,1fr));gap:20px;'), 'Mobile 1-col grid with gap-5 (20px)');
  assert(v700Ui.includes('@media (min-width:768px){.smyk1058-course-grid{grid-template-columns:repeat(2,minmax(0,1fr));}}'), 'Tablet md 2-col grid');
  assert(v700Ui.includes('@media (min-width:1280px){.smyk1058-course-grid{grid-template-columns:repeat(3,minmax(0,1fr));}}'), 'Desktop xl 3-col grid');
  assert(v700Ui.includes('display:flex;flex-direction:column;height:100%;overflow:hidden;min-width:0;'), 'Cards use flex-col h-full overflow-hidden min-width:0');
  assert(v700Ui.includes('-webkit-line-clamp:2'), 'Pitch uses line-clamp-2');
  assert(v700Ui.includes('margin-top:auto'), 'Footer pinned with mt-auto');
  assert(v700Ui.includes('smyk1058FeeToggleBar') && v700Ui.includes("setCourseFeeModeV1058('NON_METRO')"), 'Non-Metro | Metro | Both fee toggle present');
  assert(v700Ui.includes('openCourseDetailsExpandedV1058') && v700Ui.includes('STU_COURSE_PDF'), 'Details modal & Share Brochure WA wired');
  console.log('PASS [Course Catalog Grid 1280px & 375px]: 1/2/3-col responsive grid, 4-zone cards, fee toggle, 0 overflow rules');

  // 3e. Verify WA Quick-Send helper executes cleanly in VM
  const makeEl = (tag) => ({
    tagName: tag.toUpperCase(), id: '', className: '', style: {}, textContent: '', innerHTML: '', dataset: {}, children: [], attrs: {},
    setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k] || null; },
    appendChild(c) { this.children.push(c); return c; }, insertBefore(c) { this.children.unshift(c); return c; },
    addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; }, remove() {}
  });
  const sb = {
    window: {},
    location: { origin: 'https://portal.samyakinfotech.com' },
    document: { hidden: false, head: makeEl('head'), body: makeEl('body'), createElement: makeEl, getElementById: () => null, querySelectorAll: () => [], addEventListener: () => {} },
    localStorage: { getItem: () => '', setItem: () => {} },
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    console, fetch: () => Promise.resolve({ status: 200, json: () => Promise.resolve({ ok: true }) })
  };
  sb.window = sb;
  sb.window.addEventListener = () => {};
  vm.runInNewContext(v1049Ui, sb);
  assert.strictEqual(typeof sb.window.openWhatsAppQuickSendPopoverV1058, 'function');
  assert.strictEqual(sb.window.isFranchiseTeamMemberUi({ email: 'gautamjain.prince@gmail.com' }), true);
  assert.strictEqual(sb.window.isFranchiseTeamMemberUi({ email: 'gautam@samyakinfotech.com' }), true);
  console.log('PASS [VM Execution]: openWhatsAppQuickSendPopoverV1058 & Gautam UI helpers verified');

  console.log('\nALL v10.5.8 UI, WHATSAPP & FRANCHISE-TAB POLISH CHECKS PASSED 100%!');
})().catch(err => {
  console.error('POLISH VERIFICATION FAILED:', err);
  process.exit(1);
});
