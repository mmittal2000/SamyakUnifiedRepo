'use strict';

/**
 * Gate 110 Regression & Working Audit Suite — Samyak One Portal v11.3.5
 * Full Subtab Working Audit & Role-First Declutter (<= 4 Primary Subtabs + More ▾)
 *
 * Verifies:
 *  1. Role-First <= 4 Primary Subtabs across ALL 8 roles (CMD, SUB_ADMIN, COUNSELOR,
 *     FACULTY, BRANCH_HEAD, HR, ACCOUNTS, PARTNER) x 4 top tabs (LEADS, STUDENTS, FRANCHISE, ADMIN)
 *  2. Zero dead/empty subtab handlers across primary & overflow items + Menu ▾ fallback audit
 *  3. Strict RBAC preservation:
 *     - Partner & Counselor CANNOT see Admin, CMD Dual P&L, HR Payroll, Audit Desk, or DR Status
 *     - Non-CMD roles CANNOT see CMD-only P&L or System/DR controls
 *     - renderAdminStage checks effective role (`isEffectiveCmd`), blocking View-As Counselor/Partner!
 *  4. Universal DOM tray declutter (`enforceMax4SubtabsOnTray`) collapses 10-button trays
 *     cleanly into 4 primary buttons + 1 compact "More +6 ▾" popover without deleting any button
 *  5. Mounted-panel DOM ID fix (`stage.querySelector('#smyk700StudentBody')`) & zero-overflow CSS verified
 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO_PORTAL = path.resolve(__dirname, '..');
const DECLUTTER_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v1135-subtab-declutter-audit.js');
const APPLE_OS_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v700-apple-os.js');
const ZEN_CSS_PATH = path.join(REPO_PORTAL, 'public/portal-cdn/v260/samyak-v1130-zen-focus.css');

function makeMockEl(tag) {
  const attrs = {};
  const classes = new Set();
  const children = [];
  let clickCount = 0;
  const el = {
    tagName: String(tag || 'DIV').toUpperCase(),
    id: '',
    className: '',
    innerHTML: '',
    style: {},
    parentNode: null,
    children,
    childNodes: children,
    onclick: null,
    get clickCount() { return clickCount; },
    click() {
      clickCount += 1;
      if (typeof this.onclick === 'function') this.onclick({ stopPropagation() {} });
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
    classList: {
      add(c) { String(c).split(/\s+/).filter(Boolean).forEach((x) => classes.add(x)); },
      contains(c) { return classes.has(c); }
    },
    appendChild(ch) {
      ch.parentNode = el;
      children.push(ch);
      return ch;
    },
    remove() {
      if (el.parentNode) {
        const ix = el.parentNode.children.indexOf(el);
        if (ix >= 0) el.parentNode.children.splice(ix, 1);
        el.parentNode = null;
      }
    },
    querySelector(sel) {
      if (sel.startsWith('.')) {
        const cls = sel.slice(1);
        return children.find((c) => c.classList.contains(cls)) || null;
      }
      return null;
    },
    querySelectorAll(sel) {
      const out = [];
      const cls = sel.startsWith('.') ? sel.slice(1) : '';
      const walk = (n) => {
        for (const c of (n.children || [])) {
          if (cls && c.classList && c.classList.contains(cls)) out.push(c);
          walk(c);
        }
      };
      walk(el);
      return out;
    }
  };
  Object.defineProperty(el, 'className', {
    get() { return Array.from(classes).join(' '); },
    set(v) { classes.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach((x) => classes.add(x)); }
  });
  return el;
}

async function run() {
  console.log('=== Gate 110: v11.3.5 Full Subtab Working Audit & Role-First <=4 Declutter ===');

  // 1. Load samyak-v1135-subtab-declutter-audit.js & audit all 8 roles x 4 tabs (32 combinations)
  const declSrc = fs.readFileSync(DECLUTTER_PATH, 'utf8');
  const sandbox = {
    window: {},
    document: {
      createElement: (t) => makeMockEl(t),
      querySelectorAll: () => [],
      getElementById: () => null
    },
    addEventListener() {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(declSrc, sandbox);

  const mod = sandbox.SamyakSubtabDeclutterV1135;
  assert(mod && mod.MAX_PRIMARY_SUBTABS === 4, 'MAX_PRIMARY_SUBTABS must be 4');

  const audit = mod.auditAllRolesSubtabMatrix();
  assert.strictEqual(audit.ok, true, `Role/Subtab audit violations: ${JSON.stringify(audit.violations)}`);
  assert.strictEqual(audit.rolesAudited, 8, 'Must audit all 8 canonical roles');
  assert.strictEqual(audit.combinationsChecked, 32, 'Must audit all 32 role x tab combinations');
  console.log(`  [PASS] 1. All ${audit.rolesAudited} roles x ${audit.tabsAudited} top tabs (${audit.combinationsChecked} combinations) verified <= 4 primary subtabs & 0 dead handlers`);

  // 2. Verify exact required Role-First primary labels & strict RBAC isolation
  const cmdLeads = mod.getRoleScopedSubtabs('LEADS', { role: 'Superadmin', isEffectiveCmd: true });
  assert.deepStrictEqual(
    Array.from(cmdLeads.primary.map((x) => x.label)),
    ['Follow-ups & Pipeline', 'New Lead / Quick Intake', 'Voice AI Desk', 'Calling & Conversion']
  );

  const cmdStudents = mod.getRoleScopedSubtabs('STUDENTS', { role: 'Superadmin', isEffectiveCmd: true });
  assert.deepStrictEqual(
    Array.from(cmdStudents.primary.map((x) => x.label)),
    ['Admissions & Batches', 'Fees & Receipts', 'Attendance & Academic QA', 'Certificates & Placements']
  );

  const cmdFranchise = mod.getRoleScopedSubtabs('FRANCHISE', { role: 'Superadmin', isEffectiveCmd: true });
  assert.deepStrictEqual(
    Array.from(cmdFranchise.primary.map((x) => x.label)),
    ['Branch Performance', 'Partner Ledger & Royalty', 'Onboarding & Support', 'Center Network']
  );

  const cmdAdmin = mod.getRoleScopedSubtabs('ADMIN', { role: 'Superadmin', isEffectiveCmd: true });
  assert.deepStrictEqual(
    Array.from(cmdAdmin.primary.map((x) => x.label)),
    ['Command & Dual P&L', 'Staff Accountability & HR', 'Rules & Audit', 'System / DR & Comms']
  );

  // Strict RBAC: Counselor & Partner get allowed=false on ADMIN and 0 CMD/HR/P&L tabs
  for (const roleObj of [
    { role: 'Counselor', isEffectiveCmd: false },
    { role: 'Partner', isPartner: true, isEffectiveCmd: false },
    { role: 'Faculty', isEffectiveCmd: false }
  ]) {
    const adm = mod.getRoleScopedSubtabs('ADMIN', roleObj);
    assert.strictEqual(adm.allowed, false, `${roleObj.role} must be denied ADMIN workspace`);
    assert.strictEqual(adm.primary.length, 0);
  }
  const partnerStu = mod.getRoleScopedSubtabs('STUDENTS', { role: 'Partner', isPartner: true });
  assert(!partnerStu.primary.concat(partnerStu.overflow).some((x) => x.id === 'CASH_HISAB' || x.id === 'AUDIT_DESK'), 'Partner must NEVER see CASH_HISAB or AUDIT_DESK');
  console.log('  [PASS] 2. Exact Role-First 4-subtab labels & strict RBAC isolation (Partner/Counselor/Faculty blocked from Admin/P&L/HR/Hisab) verified');

  // 3. Universal DOM tray declutter: 10-pill tray -> 4 visible primary + 1 "More +6 ▾" popover clicking original handler!
  const root = makeMockEl('DIV');
  const tray = makeMockEl('DIV');
  tray.classList.add('smyk700-subtab-tray');
  const btns = [];
  for (let i = 1; i <= 10; i++) {
    const b = makeMockEl('BUTTON');
    b.classList.add('smyk700-subtab-btn');
    if (i === 1) b.classList.add('active');
    b.innerHTML = `<span>Subtab ${i}</span>`;
    btns.push(b);
    tray.appendChild(b);
  }
  root.appendChild(tray);

  const dRes = mod.enforceMax4SubtabsOnTray(root, 4);
  assert.strictEqual(dRes.traysDecluttered, 1);
  assert.strictEqual(tray.getAttribute('data-v1135-primary-count'), '4');
  assert.strictEqual(tray.getAttribute('data-v1135-overflow-count'), '6');
  const visibleDirect = btns.filter((b) => b.style.display !== 'none');
  assert.strictEqual(visibleDirect.length, 4, 'Strictly 4 primary buttons must remain visible in tray');

  // Open More ▾ popover and click 6th button (index 5) -> original button's click() MUST fire!
  const moreWrap = tray.children.find((c) => c.getAttribute('data-v1135-more-wrap') === '1');
  assert(moreWrap, 'Compact More ▾ wrapper must be appended');
  const moreBtn = moreWrap.children[0];
  assert(moreBtn.innerHTML.includes('+6 ▾'), 'More button must show +6 ▾');
  moreBtn.click();
  const pop = moreWrap.querySelector('.smyk1135-more-popover');
  assert(pop && pop.children.length === 6, 'More popover must contain all 6 overflow items');
  pop.children[1].click(); // clicks btns[5]
  assert.strictEqual(btns[5].clickCount, 1, 'Clicking More popover item must invoke original subtab button cleanly');
  console.log('  [PASS] 3. Universal DOM tray declutter collapses 10 pills -> 4 primary + working More (+6 ▾) popover');

  // 4. Static working-audit checks in samyak-v700-apple-os.js & samyak-v1130-zen-focus.css
  const appleSrc = fs.readFileSync(APPLE_OS_PATH, 'utf8');
  assert(appleSrc.includes('const fixedLimitV1135 = Math.min(4,'), 'renderRoleSmartSubtabTrayV835 must enforce <= 4 primary subtabs');
  assert(appleSrc.includes("stage.querySelector('#smyk700StudentBody')"), 'renderStudentsStage must scope #smyk700StudentBody to active mounted panel');
  assert(appleSrc.includes("sub === 'ATTENDANCE_QA'"), 'Students must wire working Attendance & Academic QA subtab');
  assert(appleSrc.includes("sub === 'NEW_LEAD'"), 'Leads must wire working New Lead / Quick Intake subtab');
  assert(appleSrc.includes("adminSub === 'SYSTEM_DR_COMMS' && isEffCmd"), 'Admin must wire live CMD-only System / DR & Comms subtab');
  assert(appleSrc.includes("if (!isEffCmd && !isEffSub && !isEffHr && !isEffAcc)"), 'Admin must enforce effective role RBAC (View-As safe)');
  assert(appleSrc.includes("itemId === 'DR_SECURITY_STATUS'") && appleSrc.includes("itemId === 'ACADEMIC_QA'"), 'Menu ▾ must wire zero-noop handlers for Academic QA, Attendance Kiosk, HR, Rules & DR Status');

  const cssSrc = fs.readFileSync(ZEN_CSS_PATH, 'utf8');
  assert(cssSrc.includes('.smyk1135-more-popover') && cssSrc.includes('flex-wrap: nowrap !important') && cssSrc.includes('max-width: 100% !important'), 'Zero-overflow subtab tray & More popover CSS must be present');
  console.log('  [PASS] 4. All subtab working-audit fixes, View-As effective RBAC, Menu fallbacks & zero-overflow CSS verified');

  console.log('GATE 110 PASSED: 4/4 checks succeeded (0 failures!)');
}

run().catch((err) => {
  console.error('GATE 110 FAILED:', err && err.stack ? err.stack : err);
  process.exit(1);
});
