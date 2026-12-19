/*
 * Samyak One Portal — team helpers (Ask Kanha ticket, Voice AI → practice desks, form hints, help cards, daytime blocker).
 * Inline cards only (no popups), plain Hinglish, nothing here ever blocks a form: hints flag, the server decides.
 */
(function () {
  'use strict';
  if (window.SamyakV12165) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var nativeFetch = window.fetch.bind(window);
  function api(method, url, body) {
    return nativeFetch(url, { method: method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function (e) { return { ok: false, httpStatus: 0, error: (e && e.message) || 'Network error' }; });
  }
  var ST = { scope: null, desks: null, strikeShown: {} };
  function loadScope() {
    if (ST.scope) return Promise.resolve(ST.scope);
    return api('GET', '/api/v12165/kanha/scope').then(function (j) { if (j.ok) ST.scope = j; return ST.scope; });
  }
  function loadDesks() {
    if (ST.desks) return Promise.resolve(ST.desks);
    return api('GET', '/api/v12165/voice/desks').then(function (j) { if (j.ok) ST.desks = j; return ST.desks; });
  }

  // ------------------------------------------------------------- Style (Jaipur warmth, small) ----
  (function css() {
    if (document.getElementById('s165Style')) return;
    var st = document.createElement('style'); st.id = 's165Style';
    st.textContent = [
      '.s165-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0;padding:6px 8px;border:1px dashed #E8C99A;border-radius:12px;background:#FDFBF5}',
      '.s165-btn{border:1px solid #E8C99A;background:#FFF7E8;color:#7A3E12;border-radius:999px;padding:5px 12px;font-weight:800;font-size:12.5px;cursor:pointer}',
      '.s165-btn:hover{background:#FDEBC8}.s165-btn[disabled]{opacity:.6;cursor:wait}',
      '.s165-btn--red{border-color:#F5B5A8;background:#FFF1EE;color:#9A2B16}',
      '.s165-muted{font-size:12px;color:#7C6A55}',
      '.s165-hint{display:block;margin-top:3px;font-size:11.5px;font-weight:700;color:#9A5B12}',
      '.s165-hint.is-ok{color:#2F7A4C}',
      '#s165Help{position:fixed;right:16px;bottom:16px;z-index:2147480000;max-width:340px;background:#FDFBF5;border:1.5px solid #E8C99A;border-radius:16px;box-shadow:0 10px 30px rgba(122,62,18,.18);padding:12px 14px;font-size:13px;color:#3B2A1A}',
      '#s165Help b{display:block;font-size:14px;margin-bottom:4px;color:#7A3E12}',
      '.s165-legacy{margin-top:16px;border:1px dashed #CBD5E1;border-radius:14px;padding:8px 10px;background:#F8FAFC}',
      '.s165-legacy>summary{cursor:pointer;font-weight:800;color:#475569}',
      '.s165-studio{margin-bottom:12px;padding:12px 14px;border-radius:14px;background:#FDFBF5;border:1.5px solid #E8C99A}',
      '[data-theme=dark] .s165-bar,[data-theme=dark] #s165Help,[data-theme=dark] .s165-studio{background:#1A1D26;border-color:#5B4A35;color:#F3F4F6}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  })();

  // ------------------------------------------------------------- 1. Ask Kanha → Log Ticket ----
  function chatOf(log) {
    return Array.prototype.slice.call(log.querySelectorAll('.smyk-k2-msg')).map(function (m) {
      return { who: m.classList.contains('is-user') ? 'user' : 'kanha', text: (m.textContent || '').trim() };
    }).filter(function (m) { return m.text; });
  }
  function attachKanhaTicket() {
    var log = document.getElementById('smykK2ChatLog');
    if (!log || !log.parentNode) return;
    var has = log.querySelector('.smyk-k2-msg.is-user');
    var bar = document.getElementById('s165KanhaBar');
    if (!has) { if (bar) bar.remove(); return; }
    if (bar) return;
    bar = document.createElement('div'); bar.id = 's165KanhaBar'; bar.className = 's165-bar';
    bar.innerHTML = '<button type="button" class="s165-btn" data-s165-tk>📝 Log Ticket with This Chat</button><span class="s165-muted" data-s165-tkmsg>Kanha sirf padhta aur raasta dikhata hai — kuch badalna ho to ticket banaiye.</span>';
    log.parentNode.insertBefore(bar, log.nextSibling);
    var b = bar.querySelector('[data-s165-tk]'); var msg = bar.querySelector('[data-s165-tkmsg]');
    b.onclick = function () {
      if (b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = '✓ Dobara dabaiye — ticket bhejein'; msg.textContent = 'Poori chat ticket mein jaayegi.'; return; }
      b.disabled = true; msg.textContent = '⏳ Ticket ban raha hai…';
      api('POST', '/api/v12165/kanha/log-ticket', { chat: chatOf(log), pageUrl: location.pathname + location.hash }).then(function (r) {
        b.disabled = false; b.removeAttribute('data-armed'); b.textContent = '📝 Log Ticket with This Chat';
        msg.textContent = r.ok ? ('✓ ' + (r.message || 'Ticket ban gaya.')) : (r.error || 'Ticket nahi ban paaya — dobara koshish kariye.');
      });
    };
  }

  // ------------------------------------------------------------- 2. Voice AI chip → Bolna practice desks ----
  document.addEventListener('click', function (ev) {
    var chip = ev.target && ev.target.closest && ev.target.closest('#smyk510VoiceChip');
    if (!chip || chip.getAttribute('data-s165-legacy') === '1') return;
    var V = window.SamyakV12162;
    if (!ST.desks || !ST.desks.visible || !V || typeof V.openPractice !== 'function') return; // falls through to the old studio
    ev.preventDefault(); ev.stopImmediatePropagation();
    V.openPractice(ST.desks.desks[0].key);
  }, true);
  function tuneVoiceChip() {
    var chip = document.getElementById('smyk510VoiceChip');
    if (!chip || chip.getAttribute('data-s165') === '1' || !ST.desks) return;
    chip.setAttribute('data-s165', '1');
    if (ST.desks.visible) chip.title = 'AI Practice Studio — ' + ST.desks.desks.map(function (d) { return d.persona || d.label; }).join(', ');
  }
  function foldLegacySimulator() {
    var md = document.getElementById('smyk510VoiceModal');
    var body = md && md.querySelector('.smyk510-body');
    if (!body || body.querySelector('[data-s165-fold]')) return;
    var grids = Array.prototype.slice.call(body.querySelectorAll(':scope > .smyk510-grid2'));
    if (!grids.length || !md.querySelector('[data-smyk510-tab="sim"].active')) return;
    var det = document.createElement('details'); det.className = 's165-legacy'; det.setAttribute('data-s165-fold', '1');
    det.innerHTML = '<summary>Legacy Internal Simulator — Not linked to Bolna Phone AI or Ask Kanha</summary>';
    grids.forEach(function (g) { det.appendChild(g); });
    body.appendChild(det);
    if (ST.desks && ST.desks.visible) {
      var card = document.createElement('div'); card.className = 's165-studio'; card.setAttribute('data-s165-fold', '1');
      card.innerHTML = '<div style="font-weight:900;color:#7A3E12">🎙️ AI Practice Studio</div><div class="s165-muted" style="margin:4px 0 8px">Asli phone AI se 5 minute practice call, phir feedback. Aapke desks:</div>' +
        ST.desks.desks.map(function (d) { return '<button type="button" class="s165-btn" data-s165-desk="' + esc(d.key) + '">' + esc(d.persona ? d.persona + ' · ' + d.label : d.label) + '</button> '; }).join('');
      body.insertBefore(card, body.firstChild);
      card.querySelectorAll('[data-s165-desk]').forEach(function (b) { b.onclick = function () { if (window.SamyakV12162) window.SamyakV12162.openPractice(b.getAttribute('data-s165-desk')); }; });
    }
  }

  // ------------------------------------------------------------- 3. Live form hints (flag, never hold) ----
  var RULES = [
    { re: /(mobile|phone|whatsapp|contact.?no)/i, test: function (v) { var d = v.replace(/\D/g, ''); if (d.length > 10 && d.indexOf('91') === 0) d = d.slice(-10); return /^[6-9]\d{9}$/.test(d) ? '' : 'Mobile 10 digit ka hona chahiye (6, 7, 8 ya 9 se shuru).'; } },
    { re: /(e-?mail|gmail)/i, test: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v) ? '' : 'Email sahi nahi lag raha — jaise naam@gmail.com'; } },
    { re: /(utr|transaction.?id|txn)/i, test: function (v) { return /^[A-Za-z0-9]{8,30}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'UTR / Transaction ID 8–30 akshar ka hota hai (sirf number aur letters).'; } },
    { re: /(amount|fee|paid|price)/i, test: function (v) { var n = Number(String(v).replace(/[₹,\s]/g, '')); return n > 0 ? '' : 'Rakam ₹0 se zyada honi chahiye.'; } },
    { re: /(enrol+ment|enrol.?id|student.?id)/i, test: function (v) { return /^[A-Za-z0-9-]{6,20}$/.test(v.trim()) ? '' : 'Student ID poora likhiye — jaise 2604-21015.'; } }
  ];
  var ID_OR_MOBILE_V12177 = { test: function (v) {
    var t = String(v || '').trim();
    if (/^[A-Za-z0-9-]{6,20}$/.test(t) && /[-A-Za-z]/.test(t)) return '';
    var d = t.replace(/\D/g, ''); if (d.length > 10 && d.indexOf('91') === 0) d = d.slice(-10);
    return /^[6-9]\d{9}$/.test(d) ? '' : 'Student ID (jaise 2604-21015) ya 10 digit mobile likhiye.';
  } };
  // v12.1.77: in a row (input + Auto Fetch button) the hint goes UNDER the row, never squeezing the input.
  function hintAnchorV12177(el) {
    var p = el.parentNode;
    try { var cs = p && p.children.length > 1 ? getComputedStyle(p) : null; if (cs && /flex/.test(cs.display) && !/column/.test(cs.flexDirection)) return p; } catch (_e) { /* old browser */ }
    return el;
  }
  function ruleFor(el) {
    if (!el || el.type === 'password' || el.type === 'hidden' || el.type === 'checkbox' || el.type === 'radio' || el.readOnly) return null;
    var key = [el.name, el.id, el.getAttribute('placeholder'), el.getAttribute('aria-label')].join(' ');
    if (/search|filter|otp|captcha/i.test(key)) return null;
    // v12.1.77 (TKT-2026-1104): a box that takes "Student ID OR mobile" (placeholder "2612-21005 or 10-digit Mobile")
    // matched the mobile rule first, so a correct Student ID was flagged. Either value is fine there.
    if (RULES[0].re.test(key) && /(enrol|student.?id|\d{4}-\d{4,6})/i.test(key)) return ID_OR_MOBILE_V12177;
    for (var i = 0; i < RULES.length; i++) if (RULES[i].re.test(key)) return RULES[i];
    return null;
  }
  document.addEventListener('focusout', function (ev) {
    var el = ev.target;
    if (!el || !/^(INPUT|TEXTAREA)$/.test(el.tagName) || !el.closest('form, #smyk700AppleOsStage, .s163-card, [role="dialog"], [data-form]')) return;
    var r = ruleFor(el); if (!r) return;
    var v = String(el.value || '').trim();
    var anchor = hintAnchorV12177(el); var forKey = el.name || el.id || '';
    var hint = anchor.nextElementSibling && anchor.nextElementSibling.classList && anchor.nextElementSibling.classList.contains('s165-hint') && anchor.nextElementSibling.getAttribute('data-for') === forKey ? anchor.nextElementSibling : null;
    var problem = v ? r.test(v) : '';
    if (!problem) { if (hint) hint.remove(); return; }
    if (!hint) { hint = document.createElement('span'); hint.className = 's165-hint'; hint.setAttribute('data-for', forKey); if (anchor !== el) hint.style.display = 'block'; anchor.insertAdjacentElement('afterend', hint); }
    hint.textContent = '⚠️ ' + problem;
  }, true);

  // ------------------------------------------------------------- 4. 2-strike help card ----
  var FORM_URL_RE = /\/api\/(v735\/forms\/submit|v1215\/forms\/|v12163\/batches|v12144\/staff-payments|v12165\/hr\/advances|v12143\/onboarding)/;
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    var p = nativeFetch(input, init);
    if (method !== 'POST' || !FORM_URL_RE.test(url)) return p;
    return p.then(function (res) {
      if (res.status === 400) {
        res.clone().json().then(function (j) {
          var field = (j && (j.code || (j.issues && j.issues[0] && j.issues[0].field))) || 'form';
          var message = (j && (j.whatFailed || j.error || (j.issues && j.issues[0] && j.issues[0].message))) || '';
          api('POST', '/api/v12165/friction', { screen: location.hash || location.pathname, formKey: url.split('/api/')[1] || '', field: String(field).slice(0, 80), message: message, howToFix: j && j.howToFix }).then(function (r) {
            if (r.ok && r.showHelp) showHelp(r.help, j && j.howToFix);
          });
        }).catch(function () {});
      }
      return res;
    });
  };
  function showHelp(h, how) {
    if (!h) return;
    var box = document.getElementById('s165Help');
    if (!box) { box = document.createElement('div'); box.id = 's165Help'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    box.innerHTML = '<b>🙏 ' + esc(h.title) + '</b><div>' + esc(h.body) + '</div>' + (how ? '<div style="margin-top:6px"><b style="display:inline;font-size:12.5px">Kaise theek karein:</b> ' + esc(how) + '</div>' : '') +
      '<div class="s165-muted" style="margin-top:6px">' + esc(h.tip) + '</div><div style="margin-top:8px;display:flex;gap:6px"><button type="button" class="s165-btn" data-s165-hticket>📝 Ticket banayein</button><button type="button" class="s165-btn" data-s165-hclose>Theek hai</button></div>';
    box.querySelector('[data-s165-hclose]').onclick = function () { box.remove(); };
    box.querySelector('[data-s165-hticket]').onclick = function () {
      var b = this; b.disabled = true;
      api('POST', '/api/v12165/kanha/log-ticket', { title: 'Form par atak gaye: ' + (h.body || '').slice(0, 90), chat: [{ who: 'user', text: h.body + (how ? ' — ' + how : '') }], pageUrl: location.pathname + location.hash }).then(function (r) {
        b.textContent = r.ok ? '✓ ' + r.ticketId : 'Nahi ban paaya'; setTimeout(function () { box.remove(); }, 2600);
      });
    };
  }

  // ------------------------------------------------------------- 5. 🚨 Daytime Blocker on tickets ----
  function attachBlockers() {
    if (!ST.scope || !ST.scope.canEscalateBlocker) return;
    var stage = document.getElementById('smyk700AppleOsStage') || document.body;
    var leaves = stage.querySelectorAll('b, strong, span, td, code, div');
    for (var i = 0; i < leaves.length && i < 4000; i++) {
      var el = leaves[i];
      if (el.children.length || el.getAttribute('data-s165-tkt')) continue;
      var t = (el.textContent || '').trim();
      if (!/^TKT-[A-Z0-9-]{4,30}$/.test(t)) continue;
      el.setAttribute('data-s165-tkt', '1');
      var b = document.createElement('button'); b.type = 'button'; b.className = 's165-btn s165-btn--red'; b.style.marginLeft = '6px'; b.textContent = '🚨 Daytime Blocker';
      b.title = 'Kaam ruka hua hai? CMD ko turant bhejiye (4 ghante).';
      b.setAttribute('data-s165-esc', t);
      el.insertAdjacentElement('afterend', b);
    }
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('[data-s165-esc]');
    if (!b) return;
    ev.preventDefault(); ev.stopPropagation();
    if (b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = '✓ Dobara dabaiye — CMD ko bhejein'; return; }
    b.disabled = true; b.textContent = '⏳';
    api('POST', '/api/v12165/tickets/' + encodeURIComponent(b.getAttribute('data-s165-esc')) + '/escalate', {}).then(function (r) {
      b.textContent = r.ok ? '🚨 CMD ko bhej diya' : (r.error || 'Nahi bhej paaye'); b.disabled = r.ok;
    });
  }, true);

  // ------------------------------------------------------------- Loop ----
  var booted = false;
  function tick() {
    var auth = document.body && document.body.getAttribute('data-smyk-auth-state');
    if (auth === 'checking' || auth === 'unauthenticated') return;
    if (!booted) { booted = true; loadScope(); loadDesks(); }
    try { attachKanhaTicket(); } catch (_e1) {}
    try { tuneVoiceChip(); foldLegacySimulator(); } catch (_e2) {}
    try { if (/ticket|helpdesk|issue|task/i.test(location.hash)) attachBlockers(); } catch (_e3) {}
  }
  setInterval(tick, 1500);
  setTimeout(tick, 600);

  window.SamyakV12165 = { showHelp: showHelp, attachBlockers: attachBlockers, foldLegacySimulator: foldLegacySimulator, version: 'v12.1.65' };
})();
