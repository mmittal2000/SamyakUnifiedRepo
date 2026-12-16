'use strict';
/**
 * v12.1.25c Verification Suite — Always Hinglish (en-IN) Everywhere & Continuous Auto-Restarting Dictation
 * Verifies:
 *  1. Zero 🇬🇧 EN / HI language toggles in Log Issues, Wish Drawer, Ask Kanha, and Voice Studio assets.
 *  2. Log Issues mic button label is clean "🎤 Speak Issue" -> "⏹ Stop Recording".
 *  3. Behavioral DOM simulation of samyak-v1219-helpdesk-tickets.js AND samyak-v1045-unified-issues.js:
 *     - continuous=true, interimResults=true, lang='en-IN'
 *     - Existing typed text is preserved (append-only, never wiped)
 *     - Premature browser onend & transient onerror('no-speech') seamlessly auto-restart after ~150ms without duplicating text
 *     - Explicit Stop click, form submit, and modal close set userStopped=true and prevent any further restarts
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const CDN_DIR = path.resolve(__dirname, '..', 'public', 'portal-cdn', 'v260');

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function createFakeDomEnv() {
  const byId = new Map();
  const winListeners = {};
  const docListeners = {};

  function makeEl(tag, id) {
    const listeners = {};
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: id || '',
      className: '',
      textContent: '',
      value: '',
      disabled: false,
      style: {},
      children: [],
      parentNode: null,
      isConnected: true,
      _innerHTML: '',
      attrs: {},
      classList: {
        _set: new Set(),
        toggle(c, f) { if (f === false) this._set.delete(c); else this._set.add(c); },
        add(c) { this._set.add(c); },
        remove(c) { this._set.delete(c); },
        contains(c) { return this._set.has(c); }
      },
      setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') { this.id = String(v); byId.set(this.id, this); } },
      getAttribute(k) { return this.attrs[k] || null; },
      addEventListener(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
      removeEventListener(ev, fn) { listeners[ev] = (listeners[ev] || []).filter((x) => x !== fn); },
      dispatchEvent(ev) {
        const type = typeof ev === 'string' ? ev : ev.type;
        (listeners[type] || []).slice().forEach((fn) => fn(ev));
        if (type === 'click' && typeof this.onclick === 'function') this.onclick(ev);
      },
      click() { this.dispatchEvent({ type: 'click', target: this, preventDefault() {}, stopPropagation() {} }); },
      focus() {},
      appendChild(child) {
        child.parentNode = this;
        child.isConnected = this.isConnected;
        this.children.push(child);
        if (child.id) byId.set(child.id, child);
        return child;
      },
      insertBefore(child) { return this.appendChild(child); },
      remove() {
        this.isConnected = false;
        if (this.id && byId.get(this.id) === this) byId.delete(this.id);
        this.children.forEach((c) => c.remove && c.remove());
      },
      querySelector(sel) {
        if (sel.startsWith('#')) return byId.get(sel.slice(1)) || null;
        return null;
      },
      querySelectorAll(sel) {
        const out = [];
        if (sel === '.smyk1219-tab-btn') {
          if (byId.get('_tabRaise')) out.push(byId.get('_tabRaise'));
          if (byId.get('_tabList')) out.push(byId.get('_tabList'));
        }
        return out;
      }
    };
    Object.defineProperty(el, 'innerHTML', {
      get() { return el._innerHTML; },
      set(html) {
        el._innerHTML = String(html || '');
        // Register key elements present in innerHTML for our behavioral tests
        if (el.id === 'smyk1219HelpdeskBackdrop') {
          const closeBtn = makeEl('button', 'smyk1219CloseBtn');
          const body = makeEl('div', 'smyk1219Body');
          const tRaise = makeEl('button', '_tabRaise'); tRaise.setAttribute('data-htab', 'raise');
          const tList = makeEl('button', '_tabList'); tList.setAttribute('data-htab', 'list');
          el.appendChild(closeBtn);
          el.appendChild(body);
          el.appendChild(tRaise);
          el.appendChild(tList);
        }
        if (el.id === 'smyk1219Body' && el._innerHTML.includes('smyk1219RaiseForm')) {
          const form = makeEl('form', 'smyk1219RaiseForm');
          const title = makeEl('input', 'smyk1219Title');
          const desc = makeEl('textarea', 'smyk1219Desc');
          const mDesc = el._innerHTML.match(/<textarea[^>]*id="smyk1219Desc"[^>]*>([\s\S]*?)<\/textarea>/);
          if (mDesc) desc.value = mDesc[1];
          const micBtn = makeEl('button', 'smyk1219VoiceMicBtn');
          const mBtn = el._innerHTML.match(/<button[^>]*id="smyk1219VoiceMicBtn"[^>]*>([\s\S]*?)<\/button>/);
          if (mBtn) micBtn.textContent = mBtn[1];
          const hint = makeEl('div', 'smyk1219MicHint');
          const submitBtn = makeEl('button', 'smyk1219SubmitBtn');
          const branch = makeEl('select', 'smyk1219Branch'); branch.value = 'Head Office';
          el.children = [];
          [form, title, desc, micBtn, hint, submitBtn, branch].forEach((c) => el.appendChild(c));
        }
      }
    });
    if (id) byId.set(id, el);
    return el;
  }

  const head = makeEl('head', '_head');
  const body = makeEl('body', '_body');
  const document = {
    head,
    body,
    readyState: 'complete',
    createElement(tag) { return makeEl(tag, ''); },
    getElementById(id) { return byId.get(id) || null; },
    querySelector(sel) { return sel.startsWith('#') ? (byId.get(sel.slice(1)) || null) : null; },
    querySelectorAll() { return []; },
    addEventListener(ev, fn) { (docListeners[ev] = docListeners[ev] || []).push(fn); },
    removeEventListener(ev, fn) { docListeners[ev] = (docListeners[ev] || []).filter((x) => x !== fn); }
  };

  const instances = [];
  class MockSpeechRecognition {
    constructor() {
      this.lang = '';
      this.continuous = false;
      this.interimResults = false;
      this.started = false;
      this.stopped = false;
      this.onresult = null;
      this.onerror = null;
      this.onend = null;
      instances.push(this);
    }
    start() { this.started = true; }
    stop() {
      this.stopped = true;
      if (typeof this.onend === 'function') this.onend();
    }
    emitResult(items) {
      const results = items.map((it) => {
        const arr = [{ transcript: it.text }];
        arr.isFinal = Boolean(it.isFinal);
        return arr;
      });
      if (typeof this.onresult === 'function') this.onresult({ resultIndex: 0, results });
    }
    emitError(code) {
      if (typeof this.onerror === 'function') this.onerror({ error: code });
    }
    emitEnd() {
      if (typeof this.onend === 'function') this.onend();
    }
  }

  const windowObj = {
    document,
    location: { href: 'https://portal.samyakinfotech.com/', search: '', pathname: '/' },
    navigator: { userAgent: 'Chrome/130', webdriver: false },
    localStorage: { getItem: () => '', setItem: () => {}, removeItem: () => {} },
    sessionStorage: { getItem: () => '', setItem: () => {}, removeItem: () => {} },
    STATE: { email: 'mmittal2000@gmail.com', realEmail: 'mmittal2000@gmail.com', branch: 'Head Office' },
    SpeechRecognition: MockSpeechRecognition,
    Event: function Event(type) { this.type = type; },
    setTimeout,
    clearTimeout,
    addEventListener(ev, fn) { (winListeners[ev] = winListeners[ev] || []).push(fn); },
    removeEventListener(ev, fn) { winListeners[ev] = (winListeners[ev] || []).filter((x) => x !== fn); },
    fetch: async () => ({ ok: true, json: async () => ({ ok: true, ticketId: 'TKT-TEST-1', linkedTaskId: 'TSK-1', tickets: [] }) })
  };
  windowObj.window = windowObj;
  return { windowObj, document, instances, byId, makeEl };
}

(async function main() {
  console.log('=== v12.1.25c Always-Hinglish & Continuous Auto-Restarting Dictation Suite ===');

  // 1. Static audit across all core voice/dictation CDN files
  const filesToAudit = [
    'samyak-v1219-helpdesk-tickets.js',
    'samyak-v1045-unified-issues.js',
    'samyak-v700-apple-os.js',
    'samyak-v1040-verified-ux-access.js',
    'samyak_muse_companion_v1080.js',
    'samyak-apple-erp-v660.js'
  ];
  for (const fname of filesToAudit) {
    const src = fs.readFileSync(path.join(CDN_DIR, fname), 'utf8');
    assert(!src.includes('🇬🇧'), `${fname} must NOT contain 🇬🇧 language toggle`);
    assert(!src.includes('Speak Issue (EN/HI)'), `${fname} must NOT contain "Speak Issue (EN/HI)"`);
    assert(!src.includes('smyk1219VoiceLangBtn'), `${fname} must NOT contain smyk1219VoiceLangBtn`);
    assert(!src.includes('smyk1045WishLangSel'), `${fname} must NOT contain smyk1045WishLangSel`);
  }
  const tktSrc = fs.readFileSync(path.join(CDN_DIR, 'samyak-v1219-helpdesk-tickets.js'), 'utf8');
  assert(tktSrc.includes('🎤 Speak Issue') && tktSrc.includes('⏹ Stop Recording'), 'Helpdesk must use clean 🎤 Speak Issue / ⏹ Stop Recording labels');
  assert(tktSrc.includes("const voiceLang = 'en-IN'") || tktSrc.includes("const voiceLang = cleanStr(pf.voiceLang) === 'hi-IN' ? 'hi-IN' : 'en-IN';"), 'Helpdesk voiceLang defaults to en-IN Hinglish (v12.1.55: explicit हिं opt-in from + Quick-Create only)');
  assert(tktSrc.includes('rec.continuous = true') && tktSrc.includes('rec.interimResults = true'), 'Helpdesk must enable continuous + interimResults');
  console.log('  [PASS] 1. Zero 🇬🇧 EN/HI toggles across all 6 core voice/issue CDN assets');

  // 2. Behavioral test: Log Issues (samyak-v1219-helpdesk-tickets.js)
  {
    const { windowObj, document, instances } = createFakeDomEnv();
    const ctx = vm.createContext({
      window: windowObj,
      document,
      navigator: windowObj.navigator,
      localStorage: windowObj.localStorage,
      sessionStorage: windowObj.sessionStorage,
      Event: windowObj.Event,
      fetch: windowObj.fetch,
      setTimeout,
      clearTimeout,
      console
    });
    vm.runInContext(tktSrc, ctx);
    assert(typeof windowObj.openHelpdeskTicketsDrawerV1219 === 'function', 'openHelpdeskTicketsDrawerV1219 must be registered');

    windowObj.openHelpdeskTicketsDrawerV1219('raise', { description: 'Fee receipt error:' });
    const bodyHtml = document.getElementById('smyk1219Body').innerHTML;
    assert(!bodyHtml.includes('🇬🇧'), 'Rendered Log Issues modal must have zero 🇬🇧 toggle');
    assert(!bodyHtml.includes('smyk1219VoiceLangBtn'), 'Rendered Log Issues modal must not render lang switcher button');

    const micBtn = document.getElementById('smyk1219VoiceMicBtn');
    const descEl = document.getElementById('smyk1219Desc');
    assert.strictEqual(micBtn.textContent, '🎤 Speak Issue', 'Initial mic button label must be 🎤 Speak Issue');
    assert.strictEqual(descEl.value, 'Fee receipt error:', 'Existing description must be loaded');

    // Start recording
    micBtn.click();
    assert.strictEqual(instances.length, 1, 'First recognition session must start');
    const r1 = instances[0];
    assert.strictEqual(r1.lang, 'en-IN', 'Recognition lang must be en-IN');
    assert.strictEqual(r1.continuous, true, 'continuous must be true');
    assert.strictEqual(r1.interimResults, true, 'interimResults must be true');
    assert.strictEqual(micBtn.textContent, '⏹ Stop Recording', 'Active mic label must be ⏹ Stop Recording');

    // Interim + final chunk 1
    r1.emitResult([{ text: 'student Rahul ka', isFinal: false }]);
    assert.strictEqual(descEl.value, 'Fee receipt error: student Rahul ka', 'Live interim must append without wiping existing text');
    r1.emitResult([{ text: 'student Rahul ka receipt pending hai', isFinal: true }]);
    assert.strictEqual(descEl.value, 'Fee receipt error: student Rahul ka receipt pending hai', 'Final chunk 1 must append cleanly');

    // Browser premature onend -> must auto-restart after ~150ms without duplicating or wiping text
    r1.emitEnd();
    assert.strictEqual(micBtn.textContent, '⏹ Stop Recording', 'Button must remain ⏹ Stop Recording on premature onend');
    assert.strictEqual(descEl.value, 'Fee receipt error: student Rahul ka receipt pending hai', 'Committed text must persist across restart');
    await wait(220);
    assert.strictEqual(instances.length, 2, 'Recognition must automatically restart after premature onend');

    // Transient onerror('no-speech') + onend -> must auto-restart seamlessly
    const r2 = instances[1];
    r2.emitError('no-speech');
    r2.emitEnd();
    await wait(220);
    assert.strictEqual(instances.length, 3, 'Recognition must automatically restart after transient no-speech error');

    // Final chunk 2 on restarted session -> appends cleanly, ZERO duplication
    const r3 = instances[2];
    r3.emitResult([{ text: 'Jagatpura branch se', isFinal: true }]);
    assert.strictEqual(
      descEl.value,
      'Fee receipt error: student Rahul ka receipt pending hai Jagatpura branch se',
      'Restarted session must append new sentence without duplicating prior sentences'
    );

    // Explicit user Stop click -> stops permanently
    micBtn.click();
    assert.strictEqual(micBtn.textContent, '🎤 Speak Issue', 'Explicit Stop must reset button to 🎤 Speak Issue');
    assert.strictEqual(r3.stopped, true, 'Active recognition must be stopped');
    await wait(220);
    assert.strictEqual(instances.length, 3, 'No auto-restart allowed after explicit user Stop');

    // Start again, then close modal -> must clean up permanently
    micBtn.click();
    assert.strictEqual(instances.length, 4, 'Restarting manually must create session 4');
    document.getElementById('smyk1219CloseBtn').click();
    await wait(220);
    assert.strictEqual(instances.length, 4, 'Modal close must clean up recording with zero restarts');
    console.log('  [PASS] 2. Log Issues continuous Hinglish dictation survived onend + no-speech restarts & explicit Stop/Close');
  }

  // 3. Behavioral test: Integrated Wish Drawer (samyak-v1045-unified-issues.js)
  {
    const { windowObj, document, instances, makeEl } = createFakeDomEnv();
    const ta = makeEl('textarea', 'wishTxtIn');
    ta.value = 'Portal dashboard:';
    const btn = makeEl('button', 'smyk1045WishMicBtn');
    btn.innerHTML = '🎤 Speak Issue';
    const stEl = makeEl('span', 'smyk1045WishMicStatus');
    document.body.appendChild(ta);
    document.body.appendChild(btn);
    document.body.appendChild(stEl);

    const v1045Src = fs.readFileSync(path.join(CDN_DIR, 'samyak-v1045-unified-issues.js'), 'utf8');
    const ctx = vm.createContext({
      window: windowObj,
      document,
      navigator: windowObj.navigator,
      localStorage: windowObj.localStorage,
      sessionStorage: windowObj.sessionStorage,
      Event: windowObj.Event,
      fetch: windowObj.fetch,
      setTimeout,
      clearTimeout,
      console
    });
    vm.runInContext(v1045Src, ctx);

    windowObj.toggleIntegratedWishVoiceMicV1045();
    assert.strictEqual(instances.length, 1, 'Wish mic session 1 must start');
    assert.strictEqual(instances[0].lang, 'en-IN');
    assert.strictEqual(instances[0].continuous, true);
    assert.strictEqual(instances[0].interimResults, true);
    assert.strictEqual(btn.innerHTML, '⏹ Stop Recording');

    instances[0].emitResult([{ text: 'slow load ho raha hai', isFinal: true }]);
    assert.strictEqual(ta.value, 'Portal dashboard: slow load ho raha hai');
    instances[0].emitEnd();
    await wait(220);
    assert.strictEqual(instances.length, 2, 'Wish mic must auto-restart after premature onend');

    instances[1].emitResult([{ text: 'please check', isFinal: true }]);
    assert.strictEqual(ta.value, 'Portal dashboard: slow load ho raha hai please check');

    // Stop on submit helper
    windowObj.stopIntegratedWishVoiceMicV1045();
    assert.strictEqual(btn.innerHTML, '🎤 Speak Issue');
    await wait(220);
    assert.strictEqual(instances.length, 2, 'Wish mic must stay stopped after stopIntegratedWishVoiceMicV1045()');
    console.log('  [PASS] 3. Integrated Wish Drawer continuous Hinglish dictation & cleanup verified');
  }

  console.log('\nALL v12.1.25c HINGLISH & CONTINUOUS DICTATION CHECKS PASSED (3/3)!');
})().catch((err) => {
  console.error('v12.1.25c Suite FAILED:', err);
  process.exit(1);
});
