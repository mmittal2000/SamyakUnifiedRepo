/**
 * Samyak One Portal v12.1.62 (Gate 181) — client UX.
 *
 *  1. Plain-language guard: a few server-sent labels still carried release numbers or internal words
 *     ("(v11.7.0)", "SSOT", "truth-parity", query function names). They are rewritten in visible text only
 *     (never inside inputs, code, or the text a user typed).
 *  2. 🎙️ AI Practice & Feedback: an inline, non-blocking side drawer (no modal) where a team member talks to its own
 *     AI agent in the browser (Bolna web call), up to 5 minutes, then leaves structured feedback.
 *       Support (Ananya) ............ Monika, Meghna, CMD
 *       Franchise (Priya) ........... Dev, Komal, Karan, Gautam, Shilpa, CMD
 *       Student Leads (Riya) / Alumni (Meera) ... Counselors, New Leads Team, CMD
 *     The server decides the desks (/api/v12162/status) and resolves the agent; Partners see nothing (403).
 *  3. CMD-only "📝 Practice Feedback Queue" sub-tab beside 📞 AI Call Logs (Settings): filters + status / notes.
 */
(function () {
  'use strict';
  if (window.SamyakV12162) return;

  var SDK_URL = 'https://cdn.jsdelivr.net/gh/bolna-ai/web-call@v3.1.0/dist/bolna-web-call.min.js';
  var ST = { status: null, call: null, desk: '', practiceCallId: '', runId: '', t0: 0, timer: null, state: 'idle', muted: false, fb: { page: 1, f: { status: 'open' } } };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function (e) { return { ok: false, httpStatus: 0, error: (e && e.message) || 'Network error' }; });
  }

  // ------------------------------------------------------------------ 1. plain-language guard ----
  var RULES = [
    [/\s*\(v1[0-2]\.\d+(?:\.\d+)?[a-z]?(?:-[A-Za-z0-9-]+)?\)/g, ''],
    [/\bv1[0-2]\.\d+\.\d+[a-z]?\s*[·:—-]\s*/g, ''],
    [/\bqueryDirectPostgresDashboardTruthV\d+\b/g, 'live data'],
    [/\btruth-parity\b/gi, 'live check'],
    [/\s*\breceipts CTE\b/g, ' receipts'],
    [/\s*\((?:PG |PostgreSQL )?SSOT\)/g, ''],
    [/\b(?:PG|PostgreSQL) SSOT\b/g, 'live data'],
    [/\bSSOT\b/g, 'Live']
  ];
  var SKIP = { INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, NOSCRIPT: 1 };
  var TEST = /v1[0-2]\.\d|SSOT|truth-parity|queryDirectPostgres|receipts CTE/;
  function clean(s) { for (var i = 0; i < RULES.length; i++) s = s.replace(RULES[i][0], RULES[i][1]); return s; }
  function scrub(root) {
    if (!root || root.nodeType !== 1 || SKIP[root.tagName] || root.isContentEditable) return;
    if (root.closest && root.closest('[contenteditable="true"], code, pre, .s162-raw')) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var n; var hits = [];
    while ((n = w.nextNode())) { if (TEST.test(n.nodeValue) && !(n.parentNode && SKIP[n.parentNode.tagName])) hits.push(n); }
    hits.forEach(function (t) { var v = clean(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; });
    var titled = root.querySelectorAll ? root.querySelectorAll('[title]') : [];
    for (var i = 0; i < titled.length && i < 400; i++) { var tt = titled[i].getAttribute('title'); if (TEST.test(tt)) titled[i].setAttribute('title', clean(tt)); }
  }

  // ------------------------------------------------------------------ 2. AI Practice drawer ----
  function loadStatus() {
    return api('GET', '/api/v12162/status').then(function (j) { if (j && j.ok) ST.status = j; return ST.status; });
  }
  function desks() { return (ST.status && ST.status.practice && ST.status.practice.desks) || []; }
  function deskOf(k) { return desks().filter(function (d) { return d.key === k; })[0] || null; }
  function loadSdk() {
    var ctor = function () { return window.BolnaWebCall || (window.Bolna && (window.Bolna.BolnaWebCall || window.Bolna.WebCall)) || (window.BolnaWebCallSDK && window.BolnaWebCallSDK.BolnaWebCall) || null; };
    if (ctor()) return Promise.resolve(ctor());
    if (ST.sdkP) return ST.sdkP;
    ST.sdkP = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = SDK_URL; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = function () { var c = ctor(); if (c) resolve(c); else reject(new Error('sdk_missing')); };
      s.onerror = function () { ST.sdkP = null; reject(new Error('sdk_load_failed')); };
      document.head.appendChild(s);
    });
    return ST.sdkP;
  }
  function drawer() {
    var d = document.getElementById('s162Practice');
    if (d) return d;
    d = document.createElement('aside');
    d.id = 's162Practice'; d.className = 's162-drawer'; d.setAttribute('aria-label', 'AI Practice & Feedback');
    document.body.appendChild(d);
    return d;
  }
  function fmt(sec) { sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
  function friendly(err, http) {
    var code = String((err && (err.code || err.name || err.message)) || err || '').toLowerCase();
    if (http === 429 || /capacity|429|busy/.test(code)) return 'All AI lines are busy right now (at capacity). Please try again in a minute.';
    if (/microphone|notallowed|permission|denied/.test(code)) return 'Microphone access is blocked. Allow the microphone for this site in your browser, then press Start again.';
    if (/sdk_load|sdk_missing/.test(code)) return 'The voice module could not load (network or firewall). Refresh and try again.';
    if (http === 403) return (err && err.message) || 'This practice desk is not part of your role.';
    return (err && err.message) || 'The practice call could not start. Try again.';
  }
  function setState(s) {
    ST.state = s;
    var d = document.getElementById('s162Practice'); if (!d) return;
    var p = d.querySelector('[data-s162-state]'); if (p) { p.textContent = { idle: 'Idle', connecting: 'Connecting…', ringing: 'Ringing…', active: 'Live', ended: 'Ended' }[s] || s; p.className = 's162-state s162-state--' + s; }
    var st = d.querySelector('[data-s162-start]'); var en = d.querySelector('[data-s162-end]'); var mu = d.querySelector('[data-s162-mute]');
    var live = s === 'connecting' || s === 'ringing' || s === 'active';
    if (st) st.disabled = live; if (en) en.disabled = !live; if (mu) mu.disabled = s !== 'active';
    if (s === 'ended') showFeedback(true);
  }
  function msg(t, bad) { var m = document.querySelector('#s162Practice [data-s162-msg]'); if (m) { m.textContent = t || ''; m.classList.toggle('err', !!bad); } }
  function stopTimer() { if (ST.timer) clearInterval(ST.timer); ST.timer = null; }
  function endCall(reason) {
    stopTimer();
    var c = ST.call; ST.call = null;
    try { if (c && typeof c.stop === 'function') c.stop(); else if (c && typeof c.end === 'function') c.end(); } catch (_e) { /* already closed */ }
    if (reason) msg(reason);
    setState('ended');
  }
  function startTimer(max) {
    ST.t0 = Date.now(); stopTimer();
    ST.timer = setInterval(function () {
      var el = (Date.now() - ST.t0) / 1000;
      var t = document.querySelector('#s162Practice [data-s162-timer]'); if (t) t.textContent = fmt(el) + ' / ' + fmt(max);
      if (el >= max - 30 && el < max - 29) msg('⏳ 30 seconds left — the practice call ends automatically at 5:00.');
      if (el >= max) endCall('⏹ 5-minute practice limit reached — the call was ended.');
    }, 500);
  }
  function scenario() {
    var d = document.getElementById('s162Practice'); var g = function (k) { var x = d && d.querySelector('[data-s162-sc="' + k + '"]'); return x ? (x.type === 'checkbox' ? x.checked : String(x.value || '').trim()) : ''; };
    var o = {};
    if (g('name')) o.caller_name = g('name');
    if (g('city')) o.city = g('city');
    if (g('unreg')) o.unregistered_number = true;
    if (g('sid')) o.student_id = g('sid');
    return o;
  }
  function start() {
    if (ST.call) return;
    var desk = ST.desk; var max = (ST.status && ST.status.practice && ST.status.practice.maxSeconds) || 300;
    msg(''); showFeedback(false); ST.runId = ''; ST.practiceCallId = '';
    setState('connecting');
    loadSdk().then(function (Ctor) {
      var getSession = function () {
        return fetch('/api/v12138/bolna/web-call/session', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ desk: desk, user_data: scenario() }) })
          .then(function (r) {
            ST.practiceCallId = r.headers.get('X-Samyak-Practice-Call-Id') || '';
            return r.json().catch(function () { return {}; }).then(function (j) {
              if (!r.ok) { var e = new Error((j && (j.error || j.message)) || ('HTTP ' + r.status)); e.http = r.status; e.code = r.status === 429 ? 'at_capacity' : (j && j.code) || ''; throw e; }
              ST.runId = String((j && (j.execution_id || j.run_id || j.id)) || '');
              return j;
            });
          });
      };
      var call = new Ctor({ getSession: getSession });
      ST.call = call;
      var on = function (ev, fn) { try { if (typeof call.on === 'function') call.on(ev, fn); } catch (_e) { /* event not supported */ } };
      on('state', function (s) { var v = String((s && (s.state || s.status)) || s || '').toLowerCase(); if (/ring/.test(v)) setState('ringing'); else if (/active|connected|live|in[-_ ]?call/.test(v)) { if (ST.state !== 'active') { setState('active'); startTimer(max); } } else if (/end|closed|disconnect|hangup/.test(v)) endCall(); });
      on('ringing', function () { setState('ringing'); });
      ['connected', 'call-start', 'active'].forEach(function (ev) { on(ev, function () { if (ST.state !== 'active') { setState('active'); startTimer(max); } }); });
      ['ended', 'call-end', 'disconnected', 'end'].forEach(function (ev) { on(ev, function () { if (ST.call) endCall(); }); });
      on('error', function (e) { msg(friendly(e, e && e.http), true); if (ST.call) endCall(); });
      on('volume-level', function (v) { var bar = document.querySelector('#s162Practice [data-s162-vol]'); if (bar) bar.style.width = Math.max(0, Math.min(100, Math.round(Number(v) * 100 || 0))) + '%'; });
      var p = typeof call.start === 'function' ? call.start() : (typeof call.connect === 'function' ? call.connect() : null);
      return Promise.resolve(p).then(function () { if (ST.call === call && ST.state === 'connecting') setState('ringing'); });
    }).catch(function (e) {
      ST.call = null; stopTimer();
      msg(friendly(e, e && e.http), true);
      setState('idle');
    });
  }
  function toggleMute() {
    if (!ST.call) return;
    ST.muted = !ST.muted;
    try { if (typeof ST.call.setMuted === 'function') ST.call.setMuted(ST.muted); } catch (_e) { ST.muted = !ST.muted; }
    var b = document.querySelector('#s162Practice [data-s162-mute]'); if (b) { b.textContent = ST.muted ? '🔇 Unmute' : '🎙️ Mute'; b.setAttribute('aria-pressed', ST.muted ? 'true' : 'false'); }
  }
  function showFeedback(on) { var f = document.querySelector('#s162Practice [data-s162-fb]'); if (f) f.hidden = !on; }
  function feedbackHtml() {
    var tags = (ST.status && ST.status.practice && ST.status.practice.issueTags) || [];
    return '<form class="s162-fb" data-s162-fb="1" hidden>' +
      '<b>📝 How did the AI do?</b>' +
      '<div class="s162-stars" role="radiogroup" aria-label="Rating">' + [1, 2, 3, 4, 5].map(function (n) { return '<label><input type="radio" name="rating" value="' + n + '"><span>' + '★'.repeat(n) + '</span></label>'; }).join('') + '</div>' +
      '<div class="s162-tags">' + tags.map(function (t) { return '<label class="s162-tag"><input type="checkbox" name="tag" value="' + esc(t) + '"> ' + esc(t) + '</label>'; }).join('') + '</div>' +
      '<label class="s162-lbl">What the AI said<textarea name="said" rows="2" maxlength="2000" placeholder="e.g. Quoted the wrong course fee"></textarea></label>' +
      '<label class="s162-lbl">What it should say<textarea name="should" rows="2" maxlength="2000" placeholder="e.g. Tally Prime is ₹6,500 at Jagatpura"></textarea></label>' +
      '<div class="s162-row"><button type="submit" class="s162-btn s162-btn--go">Send feedback</button><span class="s162-fbmsg" data-s162-fbmsg="1" role="status"></span></div>' +
      '</form>';
  }
  function openPractice(preferred) {
    var list = desks();
    if (!list.length) return;
    ST.desk = (preferred && deskOf(preferred)) ? preferred : (ST.desk && deskOf(ST.desk) ? ST.desk : list[0].key);
    var d = drawer();
    var sw = list.length > 1 ? '<div class="s162-seg" role="tablist" aria-label="Practice desk">' + list.map(function (x) { return '<button type="button" role="tab" data-s162-desk="' + esc(x.key) + '" aria-selected="' + (x.key === ST.desk ? 'true' : 'false') + '" class="' + (x.key === ST.desk ? 'on' : '') + '">' + esc(x.persona) + ' · ' + esc(x.label) + '</button>'; }).join('') + '</div>' : '';
    var cur = deskOf(ST.desk);
    d.innerHTML = '<div class="s162-hdr"><b>🎙️ AI Practice &amp; Feedback</b><button type="button" class="s162-btn s162-btn--sm" data-s162-close="1" aria-label="Close">✕</button></div>' +
      sw +
      '<div class="s162-body">' +
        '<div class="s162-who">Talk to <b>' + esc(cur.persona) + '</b> (' + esc(cur.label) + ') exactly like a caller would. Practice calls are logged and capped at 5 minutes.</div>' +
        '<div class="s162-row"><span class="s162-state s162-state--idle" data-s162-state="1">Idle</span><span class="s162-timer" data-s162-timer="1">0:00 / 5:00</span><span class="s162-vol"><i data-s162-vol="1"></i></span></div>' +
        '<div class="s162-row"><button type="button" class="s162-btn s162-btn--go" data-s162-start="1">▶ Start practice call</button><button type="button" class="s162-btn s162-btn--end" data-s162-end="1" disabled>⏹ End</button><button type="button" class="s162-btn" data-s162-mute="1" aria-pressed="false" disabled>🎙️ Mute</button></div>' +
        '<div class="s162-msg" data-s162-msg="1" role="status"></div>' +
        '<details class="s162-sim"><summary>Simulate caller data</summary>' +
          '<label class="s162-lbl">Test caller name<input data-s162-sc="name" maxlength="60" placeholder="e.g. Rahul Sharma"></label>' +
          '<label class="s162-lbl">City<input data-s162-sc="city" maxlength="60" placeholder="e.g. Jaipur"></label>' +
          (ST.desk === 'support' ? '<label class="s162-lbl">Student ID (optional)<input data-s162-sc="sid" maxlength="24" placeholder="e.g. 2612-27531"></label>' : '') +
          '<label class="s162-chkl"><input type="checkbox" data-s162-sc="unreg"> Unregistered number (caller not in the portal)</label>' +
        '</details>' +
        feedbackHtml() +
      '</div>';
    d.classList.add('s162-drawer--open');
    d.querySelector('[data-s162-close]').onclick = function () { if (ST.call) endCall(); d.classList.remove('s162-drawer--open'); };
    d.querySelectorAll('[data-s162-desk]').forEach(function (b) { b.onclick = function () { if (ST.call) return msg('End the current call before switching desks.', true); openPractice(b.getAttribute('data-s162-desk')); }; });
    d.querySelector('[data-s162-start]').onclick = start;
    d.querySelector('[data-s162-end]').onclick = function () { endCall('Call ended.'); };
    d.querySelector('[data-s162-mute]').onclick = toggleMute;
    var fb = d.querySelector('[data-s162-fb]');
    fb.onsubmit = function (ev) {
      ev.preventDefault();
      var r = fb.querySelector('[name="rating"]:checked');
      var out = fb.querySelector('[data-s162-fbmsg]');
      if (!r) { out.textContent = 'Pick a rating (1–5 stars).'; out.className = 's162-fbmsg err'; return; }
      var btn = fb.querySelector('button[type="submit"]'); btn.disabled = true; btn.textContent = '⏳ Sending…';
      api('POST', '/api/v12138/bolna/practice-feedback', {
        desk: ST.desk, rating: Number(r.value), issueTags: Array.prototype.map.call(fb.querySelectorAll('[name="tag"]:checked'), function (x) { return x.value; }),
        whatAiSaid: fb.querySelector('[name="said"]').value, whatItShouldSay: fb.querySelector('[name="should"]').value,
        bolnaExecutionId: ST.runId, practiceCallId: ST.practiceCallId
      }).then(function (j) {
        btn.disabled = false; btn.textContent = 'Send feedback';
        if (j.ok) { out.textContent = '✓ Thanks — CMD will review it.'; out.className = 's162-fbmsg'; fb.reset(); }
        else { out.textContent = j.error || ('Could not send (HTTP ' + j.httpStatus + ')'); out.className = 's162-fbmsg err'; }
      });
    };
    setState(ST.call ? ST.state : 'idle');
  }
  function launcherHtml(deskKeys) {
    var ok = deskKeys.filter(function (k) { return deskOf(k); });
    if (!ok.length) return '';
    return '<button type="button" class="s162-launch" data-s162-open="' + esc(ok[0]) + '" title="Practise a call with your team\'s AI agent">🎙️ AI Practice &amp; Feedback</button>';
  }
  function attachLauncher(host, deskKeys, where) {
    if (!host || host.querySelector('[data-s162-open]')) return;
    var h = launcherHtml(deskKeys); if (!h) return;
    var wrap = document.createElement('span'); wrap.className = 's162-lwrap'; wrap.innerHTML = h;
    if (where === 'prepend') host.insertBefore(wrap, host.firstChild); else host.appendChild(wrap);
    wrap.querySelector('[data-s162-open]').onclick = function (ev) { ev.stopPropagation(); openPractice(ev.currentTarget.getAttribute('data-s162-open')); };
  }

  // ------------------------------------------------------------------ 3. CMD Practice Feedback Queue ----
  function renderQueue(host) {
    var f = ST.fb.f;
    var tags = (ST.status && ST.status.practice && ST.status.practice.issueTags) || [];
    host.innerHTML = '<section class="s161-card s162-q" data-s162-queue="1">' +
      '<div class="s161-hdr"><b>📝 Practice Feedback Queue</b><span class="s161-chip" data-s162-qtotal="1">…</span></div>' +
      '<div class="s161-filters">' +
        '<select class="s161-in" data-qf="desk"><option value="">All desks</option>' + [['support', 'Ananya · Support'], ['franchise', 'Priya · Franchise'], ['student_leads', 'Riya · Student Leads'], ['alumni', 'Meera · Alumni']].map(function (x) { return '<option value="' + x[0] + '"' + (f.desk === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
        '<select class="s161-in" data-qf="status"><option value="">Any status</option>' + [['open', 'Open'], ['fixed_in_prompt', 'Fixed in prompt'], ['dismissed', 'Dismissed']].map(function (x) { return '<option value="' + x[0] + '"' + (f.status === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
        '<select class="s161-in" data-qf="tag"><option value="">Any issue</option>' + tags.map(function (t) { return '<option' + (f.tag === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
        '<input class="s161-in" data-qf="staff" placeholder="Staff name" value="' + esc(f.staff || '') + '">' +
      '</div>' +
      '<div class="s162-qlist" data-s162-qrows="1"><div class="s162-muted">Loading…</div></div>' +
      '<div class="s161-pager"><button type="button" class="s161-btn s161-btn--sm" data-s162-qprev="1">← Prev</button><span data-s162-qpage="1"></span><button type="button" class="s161-btn s161-btn--sm" data-s162-qnext="1">Next →</button></div>' +
      '</section>';
    var load = function () {
      var p = new URLSearchParams({ page: String(ST.fb.page), pageSize: '25' });
      Object.keys(f).forEach(function (k) { if (f[k]) p.set(k, f[k]); });
      api('GET', '/api/v12138/bolna/practice-feedback?' + p).then(function (j) {
        var box = host.querySelector('[data-s162-qrows]'); if (!box) return;
        if (!j.ok) { box.innerHTML = '<div class="s162-muted err">' + esc(j.error || ('HTTP ' + j.httpStatus)) + '</div>'; return; }
        host.querySelector('[data-s162-qtotal]').textContent = j.total + ' total · ' + j.open + ' open';
        var pages = Math.max(1, Math.ceil(j.total / j.pageSize));
        host.querySelector('[data-s162-qpage]').textContent = 'Page ' + j.page + ' / ' + pages;
        host.querySelector('[data-s162-qprev]').disabled = j.page <= 1;
        host.querySelector('[data-s162-qnext]').disabled = j.page >= pages;
        if (!j.rows.length) { box.innerHTML = '<div class="s162-muted">No feedback matches these filters.</div>'; return; }
        box.innerHTML = j.rows.map(function (r) {
          return '<div class="s162-qr" data-fid="' + r.id + '">' +
            '<div class="s162-qh"><b>' + esc(r.persona) + '</b><span class="s162-stars-ro">' + '★'.repeat(r.rating) + '<i>' + '★'.repeat(5 - r.rating) + '</i></span><span>' + esc(r.testerName) + '</span><span class="s162-muted">' + esc(new Date(r.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</span>' +
              (r.issueTags || []).map(function (t) { return '<span class="s162-tagro">' + esc(t) + '</span>'; }).join('') + '</div>' +
            (r.whatAiSaid ? '<div><span class="s162-muted">AI said:</span> ' + esc(r.whatAiSaid) + '</div>' : '') +
            (r.whatItShouldSay ? '<div><span class="s162-muted">Should say:</span> ' + esc(r.whatItShouldSay) + '</div>' : '') +
            (r.recordingUrl ? '<audio controls preload="none" src="' + esc(r.recordingUrl) + '"></audio>' : '') +
            '<div class="s162-row"><select class="s161-in" data-fst="1">' + [['open', 'Open'], ['fixed_in_prompt', 'Fixed in prompt'], ['dismissed', 'Dismissed']].map(function (x) { return '<option value="' + x[0] + '"' + (r.status === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>' +
            '<input class="s161-in s162-notes" data-fnote="1" maxlength="2000" placeholder="CMD notes" value="' + esc(r.cmdNotes || '') + '"><button type="button" class="s161-btn s161-btn--sm" data-fsave="1">Save</button><span class="s162-fbmsg" data-fmsg="1"></span></div>' +
            '</div>';
        }).join('');
        box.querySelectorAll('[data-fsave]').forEach(function (b) {
          b.onclick = function () {
            var row = b.closest('[data-fid]'); var out = row.querySelector('[data-fmsg]');
            b.disabled = true; out.textContent = '⏳';
            api('PATCH', '/api/v12138/bolna/practice-feedback/' + row.getAttribute('data-fid'), { status: row.querySelector('[data-fst]').value, cmdNotes: row.querySelector('[data-fnote]').value }).then(function (r2) {
              b.disabled = false; out.textContent = r2.ok ? '✓ Saved' : (r2.error || 'Failed'); out.className = 's162-fbmsg' + (r2.ok ? '' : ' err');
            });
          };
        });
      });
    };
    host.querySelectorAll('[data-qf]').forEach(function (el) {
      var ev = el.tagName === 'INPUT' ? 'change' : 'change';
      el.addEventListener(ev, function () { f[el.getAttribute('data-qf')] = el.value.trim(); ST.fb.page = 1; load(); });
    });
    host.querySelector('[data-s162-qprev]').onclick = function () { ST.fb.page = Math.max(1, ST.fb.page - 1); load(); };
    host.querySelector('[data-s162-qnext]').onclick = function () { ST.fb.page += 1; load(); };
    load();
  }
  function decorateCallLogs(sec) {
    if (!ST.status || !ST.status.feedbackQueue) return;
    var host = sec.parentNode;
    if (!host || host.id !== 'smyk12111AdminDynamicHost' || host.querySelector('[data-s162-qtabs]')) return;
    var bar = document.createElement('div');
    bar.className = 's162-seg s162-qtabs'; bar.setAttribute('data-s162-qtabs', '1'); bar.setAttribute('role', 'tablist');
    bar.innerHTML = '<button type="button" role="tab" class="on" aria-selected="true" data-s162-qt="logs">📞 AI Call Logs</button><button type="button" role="tab" aria-selected="false" data-s162-qt="queue">📝 Practice Feedback Queue</button>';
    var qhost = document.createElement('div'); qhost.setAttribute('data-s162-qhost', '1'); qhost.hidden = true;
    host.insertBefore(bar, sec); host.appendChild(qhost);
    bar.querySelectorAll('[data-s162-qt]').forEach(function (b) {
      b.onclick = function () {
        var q = b.getAttribute('data-s162-qt') === 'queue';
        bar.querySelectorAll('[data-s162-qt]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
        var logs = host.querySelector('[data-s161-logs]'); if (logs) logs.hidden = q;
        qhost.hidden = !q; if (q) renderQueue(qhost);
      };
    });
  }

  // ------------------------------------------------------------------ DOM wiring ----
  var queue = [];
  function scan() {
    var roots = queue.splice(0, queue.length);
    roots.forEach(function (r) { try { scrub(r); } catch (_e) { /* never break the page */ } });
    if (!ST.status) return;
    if (desks().length) {
      var fb = document.querySelector('#smyk12146Cockpit[data-kind="franchise"] .s46-bar > .s46-row');
      if (fb) attachLauncher(fb, ['franchise'], 'append');
      var rb = document.querySelector('#smyk12146Cockpit[data-kind="retail"] .s46-bar > .s46-row');
      if (rb) attachLauncher(rb, ['student_leads', 'alumni'], 'append');
      var hd = document.getElementById('smyk1219Body');
      if (hd && !hd.querySelector('[data-s162-open]')) { var strip = document.createElement('div'); strip.className = 's162-hstrip'; hd.insertBefore(strip, hd.firstChild); attachLauncher(strip, ['support'], 'append'); if (!strip.firstChild) strip.remove(); }
      document.querySelectorAll('[data-v12161-control-center][data-s161-done]').forEach(function (cc) { if (!cc.querySelector('[data-s162-open]')) { var s = document.createElement('div'); s.className = 's162-hstrip'; cc.insertBefore(s, cc.firstChild); attachLauncher(s, desks().map(function (d) { return d.key; }), 'append'); if (!s.firstChild) s.remove(); } });
    }
    document.querySelectorAll('#smyk12111AdminDynamicHost > [data-s161-logs]').forEach(decorateCallLogs);
  }
  var pending = false;
  function schedule(root) { if (root) queue.push(root); if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; scan(); }); }
  function boot() {
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'characterData') { var p = m.target.parentNode; if (p && TEST.test(m.target.nodeValue)) queue.push(p); continue; }
        for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType === 1) queue.push(n); else if (n.nodeType === 3 && n.parentNode && TEST.test(n.nodeValue)) queue.push(n.parentNode); }
      }
      schedule();
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    schedule(document.body);
    (function tryStatus(n) { loadStatus().then(function (j) { if (j) schedule(); else if (n < 30) setTimeout(function () { tryStatus(n + 1); }, 4000); }); })(0);
  }

  window.SamyakV12162 = { openPractice: openPractice, renderQueue: renderQueue, loadStatus: loadStatus, cleanText: clean, version: 'v12.1.62' };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
