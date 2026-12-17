/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.69 (Gate 188) — client
 *  1. Right-Edge Dock 🎙️ AI Agent → Voice AI Studio in one click from any tab (right drawer; full-screen sheet ≤768px).
 *     4-agent switcher (Priya · Riya · Meera · Ananya — desk-scoped by the server), text + voice practice (browser mic /
 *     speech; never dials a phone), per-turn 👍 / 👎 + issue tag, ✏️ Teach Better Reply (active on the next turn), taught
 *     replies with author, 🔊 preview, delete / restore, Sync to Live Bolna Agent (CMD / desk lead).
 *  2. Calling policy strip: "1 AI call at a time · Bulk & Auto-Pilot paused by CMD"; bulk buttons show the pause.
 *  3. श्री कान्हा जी 🦚🪈 follow-up bubble: resolution summary, Open Fixed Screen, Got it.
 *  4. Hiring → ✅ Hiring Tasks tab (Hiring tasks only, server-filtered). 5. Partner Support L1 / L2 SLA card in Tasks.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakV12169) return;
  var VER = 'v12.1.69';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function signedIn() { return document.body && document.body.getAttribute('data-smyk-auth-state') === 'authenticated'; }
  function curTab() { return String((window.STATE || {}).activeTab || '').toUpperCase(); }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { j = j || {}; j.__status = r.status; return j; }); })
      .catch(function () { return { ok: false, error: 'Network problem — try again.' }; });
  }
  function istTime(iso) { try { return new Date(new Date(iso).getTime() + 19800000).toISOString().replace('T', ' ').slice(0, 16) + ' IST'; } catch (_e) { return ''; } }

  // ------------------------------------------------------------------ voice (browser; practice only) ----
  var synth = window.speechSynthesis || null;
  function speak(text, lang) {
    if (!synth || !text) return;
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(String(text).slice(0, 600));
      u.lang = lang || (/[ऀ-ॿ]/.test(text) ? 'hi-IN' : 'en-IN');
      u.rate = 1; u.pitch = 1;
      var vs = synth.getVoices ? synth.getVoices() : [];
      var v = vs.filter(function (x) { return x.lang === u.lang; })[0] || vs.filter(function (x) { return /^hi|^en-IN/.test(x.lang); })[0];
      if (v) u.voice = v;
      synth.speak(u);
    } catch (_e) { /* no voice */ }
  }
  function stopVoice() { try { if (synth) synth.cancel(); } catch (_e) { /* ignore */ } }
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  // ------------------------------------------------------------------ 1. Voice AI Studio ----
  var S = { open: false, agents: [], desk: '', history: [], sessionId: '', turn: 0, taught: [], policy: null, autoSpeak: true, busy: false, viewer: null };
  function sid() { return 'PS-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }
  function root() { return document.getElementById('s169Studio'); }
  function agentOf(desk) { return S.agents.filter(function (a) { return a.desk === desk; })[0] || null; }

  function openStudio() {
    if (!signedIn()) return;
    var el = root();
    if (!el) {
      el = document.createElement('aside');
      el.id = 's169Studio';
      el.className = 's169-studio';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Voice AI Studio');
      document.body.appendChild(el);
    }
    el.hidden = false;
    S.open = true;
    document.documentElement.classList.add('s169-studio-open');
    el.innerHTML = '<div class="s169-head"><div><b>🎙️ Voice AI Studio</b><div class="s169-sub">Practice · Feedback · Improvement</div></div>' +
      '<button type="button" class="s169-x" data-s169="close" aria-label="Close">×</button></div><div class="s169-body"><div class="s169-muted">Loading your agents…</div></div>';
    bindStudio(el);
    api('GET', '/api/v12169/studio/agents').then(function (r) {
      if (!r.ok) {
        el.querySelector('.s169-body').innerHTML = '<div class="s169-card s169-err">' + esc(r.error || 'Voice AI Studio is not available for your login.') + '</div>';
        return;
      }
      S.agents = r.agents || []; S.viewer = r.viewer || {}; S.tags = r.issueTags || [];
      S.policy = { paused: r.bulkAutopilotPaused !== false, canToggle: Boolean(S.viewer.isCmd) };
      if (!S.desk || !agentOf(S.desk)) S.desk = (S.agents[0] || {}).desk || '';
      newSession();
      render();
      loadTaught();
    });
  }
  function closeStudio() {
    var el = root(); if (el) el.hidden = true;
    S.open = false; stopVoice(); stopListening();
    document.documentElement.classList.remove('s169-studio-open');
  }
  function newSession() { S.sessionId = sid(); S.turn = 0; S.history = []; }

  function render() {
    var el = root(); if (!el) return;
    var a = agentOf(S.desk) || {};
    var body = el.querySelector('.s169-body');
    body.innerHTML =
      '<div class="s169-policy" data-s169-policy>📞 1 AI call at a time · ' + (S.policy && S.policy.paused ? '<b>Bulk &amp; Auto-Pilot paused by CMD</b>' : 'Bulk &amp; Auto-Pilot ON (CMD)') +
        (S.policy && S.policy.canToggle ? ' <button type="button" class="s169-link" data-s169="policy">' + (S.policy.paused ? 'Lift pause' : 'Pause again') + '</button>' : '') + '</div>' +
      '<div class="s169-agents" role="tablist">' + S.agents.map(function (x) {
        return '<button type="button" role="tab" class="s169-agent' + (x.desk === S.desk ? ' on' : '') + '" data-s169-desk="' + esc(x.desk) + '" aria-selected="' + (x.desk === S.desk) + '">' +
          '<b>' + esc(x.persona) + '</b><span>' + esc(x.role) + '</span><span class="s169-num">' + esc(x.deskNumber) + ' · ' + Number(x.taughtCount || 0) + ' taught</span></button>';
      }).join('') + '</div>' +
      '<div class="s169-card s169-prompt"><div class="s169-k">Active prompt</div><div>' + esc(a.promptSummary || '') + '</div>' +
        '<div class="s169-muted">Practice only — this never dials a real phone number. Taught replies apply from the next turn.</div></div>' +
      '<div class="s169-chat" data-s169-chat aria-live="polite">' + renderTurns() + '</div>' +
      '<form class="s169-say" data-s169-form><input type="text" maxlength="600" placeholder="Speak or type as the caller… (Hindi / English)" data-s169-input aria-label="Your line">' +
        (Rec ? '<button type="button" class="s169-btn" data-s169="mic" aria-label="Speak">🎤</button>' : '') +
        '<button type="submit" class="s169-btn pri">Send</button></form>' +
      '<div class="s169-row"><label class="s169-chk"><input type="checkbox" data-s169="autospeak"' + (S.autoSpeak ? ' checked' : '') + '> 🔊 Speak replies</label>' +
        '<button type="button" class="s169-link" data-s169="reset">↺ New practice</button></div>' +
      '<details class="s169-card" data-s169-taughtbox open><summary><b>✏️ Taught replies — ' + esc(a.persona || '') + '</b> <span class="s169-muted" data-s169-tcount></span></summary>' +
        (a.canSync ? '<div class="s169-row"><button type="button" class="s169-btn" data-s169="sync">⬆️ Sync to Live Bolna Agent</button><span class="s169-muted" data-s169-syncmsg></span></div>' : '') +
        '<div data-s169-taught><div class="s169-muted">Loading…</div></div></details>';
  }
  function renderTurns() {
    if (!S.history.length) return '<div class="s169-muted">Start the conversation as the caller — e.g. "Fees kitni hai Tally course ki?"</div>';
    return S.history.map(function (h, i) {
      if (h.role === 'user') return '<div class="s169-msg me"><span>' + esc(h.text) + '</span></div>';
      var fb = h.fb || '';
      return '<div class="s169-msg ai" data-s169-turn="' + i + '"><span>' + esc(h.text) + (h.source === 'TAUGHT' ? ' <em class="s169-tag">taught' + (h.taughtBy ? ' by ' + esc(h.taughtBy) : '') + '</em>' : '') + '</span>' +
        '<div class="s169-fb">' +
          '<button type="button" class="s169-mini' + (fb === 'GOOD' ? ' on' : '') + '" data-s169-good="' + i + '">👍 Good</button>' +
          '<button type="button" class="s169-mini' + (fb === 'NEEDS_FIX' ? ' on' : '') + '" data-s169-bad="' + i + '">👎 Needs Fix</button>' +
          '<button type="button" class="s169-mini" data-s169-teach="' + i + '">✏️ Teach Better Reply</button>' +
          '<button type="button" class="s169-mini" data-s169-say="' + i + '" aria-label="Play">🔊</button>' +
        '</div><div data-s169-fbbox="' + i + '"></div></div>';
    }).join('');
  }
  function refreshChat() { var c = root() && root().querySelector('[data-s169-chat]'); if (c) { c.innerHTML = renderTurns(); c.scrollTop = c.scrollHeight; } }

  function send(text) {
    text = String(text || '').trim();
    if (!text || S.busy || !S.desk) return;
    S.busy = true;
    S.history.push({ role: 'user', text: text });
    S.history.push({ role: 'agent', text: '…', pending: true });
    refreshChat();
    var hist = S.history.filter(function (h) { return !h.pending; }).slice(0, -1).map(function (h) { return { role: h.role, text: h.text }; });
    api('POST', '/api/v12169/studio/practice/turn', { desk: S.desk, text: text, history: hist, sessionId: S.sessionId }).then(function (r) {
      S.history.pop();
      S.busy = false;
      if (!r.ok) { S.history.push({ role: 'agent', text: '⚠️ ' + (r.error || 'No reply — try again.'), error: true }); refreshChat(); return; }
      S.turn += 1;
      S.history.push({ role: 'agent', text: r.reply, source: r.source, taughtBy: r.taughtBy, turnNo: S.turn, userText: text });
      refreshChat();
      if (S.autoSpeak) speak(r.reply);
    });
  }

  function feedbackBox(i, verdict) {
    var h = S.history[i]; if (!h) return;
    var box = root().querySelector('[data-s169-fbbox="' + i + '"]'); if (!box) return;
    if (verdict === 'GOOD') {
      h.fb = 'GOOD';
      api('POST', '/api/v12169/studio/feedback', { desk: S.desk, sessionId: S.sessionId, turnNo: h.turnNo, userText: h.userText, agentReply: h.text, verdict: 'GOOD' }).then(function (r) {
        box.innerHTML = r.ok ? '<span class="s169-ok">✓ Saved as good</span>' : '<span class="s169-err">' + esc(r.error || 'Not saved') + '</span>';
        var b = root().querySelector('[data-s169-good="' + i + '"]'); if (b) b.classList.add('on');
      });
      return;
    }
    box.innerHTML = '<div class="s169-fbform"><div class="s169-k">What was wrong?</div><div class="s169-tags">' + (S.tags || []).map(function (t) {
      return '<label class="s169-pill"><input type="radio" name="s169tag' + i + '" value="' + esc(t) + '"> ' + esc(t) + '</label>'; }).join('') + '</div>' +
      '<input type="text" maxlength="300" placeholder="Note (optional)" data-s169-note>' +
      '<div class="s169-row"><button type="button" class="s169-btn pri" data-s169-savebad="' + i + '">Save</button><button type="button" class="s169-btn" data-s169-teach="' + i + '">✏️ Teach Better Reply</button></div></div>';
  }
  function saveBad(i) {
    var h = S.history[i]; var box = root().querySelector('[data-s169-fbbox="' + i + '"]'); if (!h || !box) return;
    var tagEl = box.querySelector('input[type=radio]:checked');
    api('POST', '/api/v12169/studio/feedback', { desk: S.desk, sessionId: S.sessionId, turnNo: h.turnNo, userText: h.userText, agentReply: h.text, verdict: 'NEEDS_FIX', issueTag: tagEl ? tagEl.value : '', note: (box.querySelector('[data-s169-note]') || {}).value || '' }).then(function (r) {
      if (r.ok) { h.fb = 'NEEDS_FIX'; h.feedbackId = r.feedbackId; var b = root().querySelector('[data-s169-bad="' + i + '"]'); if (b) b.classList.add('on'); }
      box.insertAdjacentHTML('beforeend', r.ok ? '<div class="s169-ok">✓ Feedback saved — teach the better reply so the agent learns it.</div>' : '<div class="s169-err">' + esc(r.error || 'Not saved') + '</div>');
    });
  }
  function teachBox(i) {
    var h = S.history[i]; var box = root().querySelector('[data-s169-fbbox="' + i + '"]'); if (!h || !box) return;
    box.innerHTML = '<div class="s169-fbform"><div class="s169-k">Caller line</div><input type="text" maxlength="600" data-s169-q value="' + esc(h.userText || '') + '">' +
      '<div class="s169-k">Better reply (Devanagari Hindi or English)</div><textarea rows="3" maxlength="1500" data-s169-ideal placeholder="जैसे: जी बिल्कुल, Tally Prime with GST का कोर्स… / Sure, the Tally course…"></textarea>' +
      '<div class="s169-row"><button type="button" class="s169-btn" data-s169-preview="' + i + '">🔊 Preview</button><button type="button" class="s169-btn pri" data-s169-saveteach="' + i + '">Save — use from next turn</button></div></div>';
    var ta = box.querySelector('textarea'); if (ta) try { ta.focus({ preventScroll: true }); } catch (_e) { /* ignore */ }
  }
  function saveTeach(i) {
    var h = S.history[i]; var box = root().querySelector('[data-s169-fbbox="' + i + '"]'); if (!h || !box) return;
    var q = (box.querySelector('[data-s169-q]') || {}).value || ''; var ideal = (box.querySelector('[data-s169-ideal]') || {}).value || '';
    api('POST', '/api/v12169/studio/taught', { desk: S.desk, question: q, idealReply: ideal, feedbackId: h.feedbackId || null }).then(function (r) {
      box.innerHTML = r.ok ? '<div class="s169-ok">✓ Taught by ' + esc(r.taughtByName || 'you') + ' — active from the next turn.</div>' : '<div class="s169-err">' + esc(r.error || 'Not saved') + '</div>';
      if (r.ok) { var a = agentOf(S.desk); if (a) a.taughtCount = Number(a.taughtCount || 0) + 1; loadTaught(); }
    });
  }

  function loadTaught() {
    if (!S.desk) return;
    var desk = S.desk;
    api('GET', '/api/v12169/studio/taught?all=1&desk=' + encodeURIComponent(desk)).then(function (r) {
      if (desk !== S.desk) return;
      var box = root() && root().querySelector('[data-s169-taught]'); if (!box) return;
      S.taught = r.ok ? (r.items || []) : [];
      var active = S.taught.filter(function (x) { return x.active; }).length;
      var cnt = root().querySelector('[data-s169-tcount]'); if (cnt) cnt.textContent = '(' + active + ' active)';
      if (!r.ok) { box.innerHTML = '<div class="s169-err">' + esc(r.error || 'Could not load taught replies.') + '</div>'; return; }
      box.innerHTML = S.taught.length ? S.taught.map(function (x) {
        return '<div class="s169-taught' + (x.active ? '' : ' off') + '"><div><b>Q:</b> ' + esc(x.question) + '</div><div><b>Reply:</b> ' + esc(x.idealReply) + '</div>' +
          '<div class="s169-muted">✍️ ' + esc(x.taughtByName || '') + (x.taughtByEmail ? ' (' + esc(x.taughtByEmail) + ')' : '') + ' · ' + esc(istTime(x.createdAt)) + (x.syncedAt ? ' · ⬆️ live ' + esc(istTime(x.syncedAt)) : '') + (x.active ? '' : ' · removed') + '</div>' +
          '<div class="s169-row"><button type="button" class="s169-mini" data-s169-tplay="' + x.id + '">🔊 Preview</button>' +
          (x.canDelete ? (x.active ? '<button type="button" class="s169-mini" data-s169-tdel="' + x.id + '">🗑 Remove</button>' : '<button type="button" class="s169-mini" data-s169-trest="' + x.id + '">↩ Restore</button>') : '') + '</div></div>';
      }).join('') : '<div class="s169-muted">Nothing taught yet for this agent.</div>';
    });
  }

  var rec = null;
  function stopListening() { try { if (rec) rec.stop(); } catch (_e) { /* ignore */ } rec = null; }
  function listen(btn) {
    if (!Rec) return;
    if (rec) { stopListening(); return; }
    rec = new Rec();
    rec.lang = 'hi-IN'; rec.interimResults = false; rec.maxAlternatives = 1;
    btn.classList.add('on');
    rec.onresult = function (e) { var t = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : ''; if (t) send(t); };
    rec.onend = function () { btn.classList.remove('on'); rec = null; };
    rec.onerror = function () { btn.classList.remove('on'); rec = null; };
    try { stopVoice(); rec.start(); } catch (_e) { btn.classList.remove('on'); rec = null; }
  }

  function bindStudio(el) {
    if (el.__s169Bound) return;
    el.__s169Bound = true;
    el.addEventListener('click', function (ev) {
      var t = ev.target.closest('button, [data-s169-desk]'); if (!t || !el.contains(t)) return;
      var act = t.getAttribute('data-s169');
      if (act === 'close') return closeStudio();
      if (act === 'reset') { newSession(); stopVoice(); refreshChat(); return; }
      if (act === 'mic') return listen(t);
      if (act === 'policy') {
        api('POST', '/api/v12169/bolna/policy', { paused: !S.policy.paused }).then(function (r) { if (r.ok) { S.policy.paused = r.bulkAutopilotPaused; render(); loadTaught(); markPaused(); } });
        return;
      }
      if (act === 'sync') {
        var msg = el.querySelector('[data-s169-syncmsg]');
        if (t.getAttribute('data-armed') !== '1') { t.setAttribute('data-armed', '1'); t.textContent = '⚠️ Tap again to update the LIVE agent'; if (msg) msg.textContent = 'A snapshot of the live agent is saved first.'; return; }
        t.disabled = true; t.textContent = '⏳ Syncing…';
        api('POST', '/api/v12169/studio/sync-live', { desk: S.desk, confirm: 'SYNC' }).then(function (r) {
          t.disabled = false; t.removeAttribute('data-armed'); t.textContent = '⬆️ Sync to Live Bolna Agent';
          if (msg) msg.textContent = r.ok ? '✓ ' + r.taughtSynced + ' replies live' + (r.verified ? ' (verified)' : ' (sent; verify pending)') : (r.error || 'Sync failed');
          if (r.ok) loadTaught();
        });
        return;
      }
      var d = t.getAttribute('data-s169-desk');
      if (d) { if (d !== S.desk) { S.desk = d; newSession(); stopVoice(); render(); loadTaught(); } return; }
      var n;
      if ((n = t.getAttribute('data-s169-good')) !== null) return feedbackBox(Number(n), 'GOOD');
      if ((n = t.getAttribute('data-s169-bad')) !== null) return feedbackBox(Number(n), 'NEEDS_FIX');
      if ((n = t.getAttribute('data-s169-savebad')) !== null) return saveBad(Number(n));
      if ((n = t.getAttribute('data-s169-teach')) !== null) return teachBox(Number(n));
      if ((n = t.getAttribute('data-s169-saveteach')) !== null) return saveTeach(Number(n));
      if ((n = t.getAttribute('data-s169-say')) !== null) { var h = S.history[Number(n)]; if (h) speak(h.text); return; }
      if ((n = t.getAttribute('data-s169-preview')) !== null) { var bx = el.querySelector('[data-s169-fbbox="' + n + '"] [data-s169-ideal]'); if (bx) speak(bx.value); return; }
      if ((n = t.getAttribute('data-s169-tplay')) !== null) { var it = S.taught.filter(function (x) { return String(x.id) === n; })[0]; if (it) speak(it.idealReply); return; }
      if ((n = t.getAttribute('data-s169-tdel')) !== null) { api('DELETE', '/api/v12169/studio/taught/' + encodeURIComponent(n)).then(loadTaught); return; }
      if ((n = t.getAttribute('data-s169-trest')) !== null) { api('POST', '/api/v12169/studio/taught/' + encodeURIComponent(n) + '/restore').then(loadTaught); return; }
    });
    el.addEventListener('submit', function (ev) {
      if (!ev.target.matches('[data-s169-form]')) return;
      ev.preventDefault();
      var inp = ev.target.querySelector('[data-s169-input]'); var v = inp.value; inp.value = ''; send(v);
    });
    el.addEventListener('change', function (ev) { if (ev.target.getAttribute('data-s169') === 'autospeak') { S.autoSpeak = ev.target.checked; if (!S.autoSpeak) stopVoice(); } });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.open) closeStudio(); });

  // Dock button: one click opens the Studio from any tab (capture phase, before the old inline handler).
  var DOCK_SEL = '#smyk12127EdgeTalkingAgentBtn, [data-edge-btn="TALKING_AI_AGENT"]';
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest(DOCK_SEL) : null;
    if (!b || ev.isTrusted === false) return;
    if (isPartner()) return;
    ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    if (S.open) closeStudio(); else openStudio();
  }, true);
  // Phones (≤768 px): the Right-Edge Dock is hidden (one bottom bar only), so the Studio lives in the bottom dock's
  // "⋯ More" sheet — first row, ≥44 px tap target; never for Partner / JV logins (same server gate as the dock).
  function addStudioToMoreSheet(sheet) {
    if (!sheet || sheet.querySelector('#s169MoreStudioBtn') || isPartner()) return;
    var stack = sheet.querySelector('.smyk1214-action-stack'); if (!stack) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 's169MoreStudioBtn'; b.className = 'smyk1214-action-btn s169-more-studio';
    b.textContent = '🎙️ AI Agent — Voice AI Studio';
    b.addEventListener('click', function () { if (sheet.parentNode) sheet.parentNode.removeChild(sheet); openStudio(); });
    stack.insertBefore(b, stack.firstChild);
  }
  if (window.MutationObserver) {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) for (var j = 0; j < muts[i].addedNodes.length; j++) {
        var n = muts[i].addedNodes[j]; if (n && n.id === 'smyk1214MoreSheet') addStudioToMoreSheet(n);
      }
    }).observe(document.body || document.documentElement, { childList: true });
  }
  window.openTalkingHumanAiAgentV12127 = function (ev) { if (ev && ev.isTrusted === false) return; openStudio(); };
  window.openVoiceAiStudioV12169 = openStudio;

  // ------------------------------------------------------------------ 2. Bulk paused labels ----
  var POLICY = { paused: true, at: 0 };
  function refreshPolicy() {
    if (!signedIn() || Date.now() - POLICY.at < 60000) return;
    POLICY.at = Date.now();
    api('GET', '/api/v12169/bolna/policy').then(function (r) { if (r.ok) { POLICY.paused = r.bulkAutopilotPaused !== false; markPaused(); } });
  }
  function markPaused() {
    var btns = document.querySelectorAll('#smyk700AppleOsStage button, #smyk700AppleOsStage label');
    Array.prototype.forEach.call(btns, function (b) {
      var t = (b.textContent || '').trim();
      if (!/AI Call Top 25|Run Batch|Bulk AI|Start Batch|Auto-?Pilot/i.test(t) || b.closest('#s169Studio')) return;
      if (POLICY.paused) {
        if (b.getAttribute('data-s169-paused') === '1') return;
        b.setAttribute('data-s169-paused', '1');
        if (b.tagName === 'BUTTON') { b.disabled = true; b.title = 'Bulk & Auto-Pilot paused by CMD'; }
        b.insertAdjacentHTML('afterend', '<span class="s169-paused" data-s169-pausedlbl>Bulk &amp; Auto-Pilot paused by CMD</span>');
      } else if (b.getAttribute('data-s169-paused') === '1') {
        b.removeAttribute('data-s169-paused'); if (b.tagName === 'BUTTON') b.disabled = false;
        var l = b.nextElementSibling; if (l && l.hasAttribute('data-s169-pausedlbl')) l.remove();
      }
    });
  }

  // ------------------------------------------------------------------ 3. Kanha follow-up bubble ----
  var FU = { at: 0, shown: {} };
  function pollFollowups() {
    if (!signedIn() || Date.now() - FU.at < 5 * 60000) return;
    FU.at = Date.now();
    api('GET', '/api/v12169/followups/mine').then(function (r) {
      if (!r.ok || !(r.items || []).length) return;
      var it = r.items.filter(function (x) { return !FU.shown[x.id]; })[0] || r.items[0];
      showBubble(it);
    });
  }
  function showBubble(it) {
    if (!it || document.getElementById('s169Kanha')) return;
    FU.shown[it.id] = 1;
    var d = document.createElement('div');
    d.id = 's169Kanha'; d.className = 's169-kanha'; d.setAttribute('role', 'status');
    d.innerHTML = '<div class="s169-kanha-h">श्री कान्हा जी 🦚🪈</div><div class="s169-kanha-t">' + esc(it.title) + '</div><div class="s169-kanha-s">' + esc(it.summary) + '</div>' +
      '<div class="s169-row">' + (it.link ? '<a class="s169-btn pri" href="' + esc(it.link) + '" data-s169-open>Open Fixed Screen</a>' : '') + '<button type="button" class="s169-btn" data-s169-gotit>Got it</button></div>';
    document.body.appendChild(d);
    var dismiss = function () { api('POST', '/api/v12169/followups/' + encodeURIComponent(it.id) + '/dismiss'); d.remove(); };
    d.querySelector('[data-s169-gotit]').addEventListener('click', dismiss);
    var o = d.querySelector('[data-s169-open]'); if (o) o.addEventListener('click', function () { dismiss(); });
  }

  // ------------------------------------------------------------------ 4. Hiring → ✅ Hiring Tasks ----
  var HT = { on: false };
  function hiringTab() {
    if (curTab() !== 'HIRING') { HT.on = false; return; }
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    var tray = stage.querySelector('.smyk700-subtab-tray'); if (!tray) return;
    if (!tray.querySelector('[data-s169-ht]')) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'smyk700-subtab-btn'; b.setAttribute('data-s169-ht', '1');
      b.innerHTML = '<span>✅ Hiring Tasks</span><span class="smyk700-subtab-cnt" data-s169-htc>…</span>';
      b.addEventListener('click', function () { HT.on = true; renderHiringTasks(stage, tray); });
      tray.appendChild(b);
      api('GET', '/api/v12169/hiring/tasks').then(function (r) { var c = tray.querySelector('[data-s169-htc]'); if (!c) return; if (r.ok) c.textContent = String((r.items || []).length); else b.remove(); });
      tray.addEventListener('click', function (ev) { if (!ev.target.closest('[data-s169-ht]')) HT.on = false; });
    }
    if (HT.on && !stage.querySelector('#s169HiringTasks')) renderHiringTasks(stage, tray);
  }
  function renderHiringTasks(stage, tray) {
    Array.prototype.forEach.call(tray.querySelectorAll('.smyk700-subtab-btn'), function (x) { x.classList.toggle('active', x.hasAttribute('data-s169-ht')); });
    var sib = tray.nextElementSibling; while (sib) { var n = sib.nextElementSibling; if (sib.id !== 's169HiringTasks') sib.style.display = 'none'; sib = n; }
    var box = stage.querySelector('#s169HiringTasks');
    if (!box) { box = document.createElement('div'); box.id = 's169HiringTasks'; box.className = 'card700 s169-ht'; tray.insertAdjacentElement('afterend', box); }
    box.innerHTML = '<div class="s169-muted">Loading Hiring tasks…</div>';
    api('GET', '/api/v12169/hiring/tasks').then(function (r) {
      if (!r.ok) { box.innerHTML = '<div class="s169-err">' + esc(r.error || 'Could not load Hiring tasks.') + '</div>'; return; }
      var items = r.items || [];
      box.innerHTML = '<div class="s169-ht-h"><b>✅ Hiring Tasks</b> <span class="s169-muted">' + items.length + ' open · Hiring department only</span></div>' + (items.length ? '<div class="s169-ht-list">' + items.map(function (t) {
        return '<div class="s169-ht-row"><div class="s169-ht-main"><b>' + esc(t.displayTitle || t.title) + '</b><div class="s169-muted">' + esc(t.department || 'Hiring') + ' · ' + esc(t.assigneeEmail || t.assigneeRole || 'Unassigned') + (t.dueDate ? ' · due ' + esc(t.dueDate) : '') + (t.whyAssigned ? ' · ' + esc(t.whyAssigned) : '') + '</div></div>' +
          '<span class="s169-pri s169-' + esc(String(t.priorityBucket || 'P2').toLowerCase()) + '">' + esc(t.priorityLabel || t.priority || '') + '</span></div>';
      }).join('') + '</div>' : '<div class="s169-muted">No open Hiring tasks.</div>');
    });
  }

  // ------------------------------------------------------------------ 5. Partner Support L1 / L2 SLA ----
  var PS = { at: 0, data: null, denied: false };
  function partnerQueue() {
    if (curTab() !== 'TASKS' || PS.denied) return;
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage || stage.querySelector('#s169Ptk')) return;
    var paint = function () {
      if (!PS.data || stage.querySelector('#s169Ptk')) return;
      var it = PS.data.items || [];
      var d = document.createElement('details'); d.id = 's169Ptk'; d.className = 'card700 s169-ptk';
      d.innerHTML = '<summary><b>🤝 Partner Support Queue</b> <span class="s169-muted">L1 Priyanka (24 h) · L2 Girish (48 h) · ' + it.length + ' open</span></summary>' + it.map(function (t) {
        var s = t.sla || {};
        return '<div class="s169-ht-row"><div class="s169-ht-main"><b>' + esc(t.ticketId) + '</b> · ' + esc(t.category || t.subject || '') + '<div class="s169-muted">' + esc(t.branch || '') + ' · ' + esc(s.owner || '') + ' · ' + esc(String(s.ageHours)) + ' h old</div></div>' +
          '<span class="s169-sla s169-' + esc(String(s.state || '').toLowerCase()) + '">' + esc(s.state === 'BREACHED' ? 'SLA breached' : s.state === 'DUE_SOON' ? 'Due soon' : 'On track') + '</span></div>';
      }).join('');
      // Appended below the Tasks list (never on top): re-adding it after a sub-tab re-render must not move the list,
      // the Top-Bar or the sub-tab bar.
      stage.appendChild(d);
    };
    if (PS.data && Date.now() - PS.at < 120000) return paint();
    PS.at = Date.now();
    api('GET', '/api/v12169/partner-support/queue').then(function (r) { if (r.__status === 403 || r.__status === 401) { PS.denied = true; return; } if (r.ok) { PS.data = r; paint(); } });
  }

  // ------------------------------------------------------------------ loop ----
  var last = 0;
  // Partner / JV firewall: the server decides (Partner flags, JV logins, JV-only branches from the Branch Master).
  // Fail closed — the dock AI Agent button stays hidden until /api/v12169/status says this login is not Partner / JV.
  var GATE = { known: false, blocked: true, at: 0 };
  function refreshGate() {
    if (!signedIn() || (GATE.known && Date.now() - GATE.at < 300000) || GATE.pending) return;
    GATE.pending = true;
    api('GET', '/api/v12169/status').then(function (r) {
      GATE.pending = false; GATE.at = Date.now();
      if (r && r.ok) { GATE.known = true; GATE.blocked = Boolean(r.studioBlocked); }
      else if (r && (r.__status === 401 || r.__status === 403)) { GATE.known = true; GATE.blocked = true; }
      else { GATE.at = Date.now() - 240000; } // network / 5xx: stay hidden, retry in ~60 s
    });
  }
  function isPartner() {
    var st = window.STATE || {};
    if ((st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.isPartner) || (st.viewer && st.viewer.isPartner)) return true;
    return !GATE.known || GATE.blocked;
  }
  function tick() {
    if (!signedIn()) return;
    var now = Date.now(); if (now - last < 700) return; last = now;
    // Partner / Arpita: zero paid features — the dock AI Agent button never shows (the API answers 403 anyway).
    refreshGate();
    // A class on <html> (CSS hides the button) — the dock re-creates its buttons, so per-element hiding left gaps.
    document.documentElement.classList.toggle('s169-dock-off', isPartner());
    try { hiringTab(); } catch (_e) { /* ignore */ }
    try { partnerQueue(); } catch (_e) { /* ignore */ }
    try { markPaused(); } catch (_e) { /* ignore */ }
    refreshPolicy();
    pollFollowups();
  }
  document.documentElement.classList.add('s169-dock-off'); // fail closed until /api/v12169/status clears the login
  setInterval(tick, 1000);
  window.SamyakV12169 = { VER: VER, openStudio: openStudio, closeStudio: closeStudio, _state: S };
})();
