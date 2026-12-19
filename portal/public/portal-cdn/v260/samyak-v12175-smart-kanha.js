/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.75 (Gate 194) — Smart Kanha Ji (client)
 *  1. Remembers the signed-in person's LAST FAILED portal call (status, code, message, which action — never the
 *     request body, never query strings) for 20 minutes, so "yeh error kyun aaya?" explains that exact failure.
 *  2. Adds { lastFailureV12175, screenV12175 } to the person's own Ask Kanha questions (same-origin only).
 *  3. Under a Kanha answer it could not give for sure (or a reportable error) shows "📸 Report to team", which opens
 *     the existing 📸 Issue drawer (voice + screenshot) pre-filled — the PERSON submits it; Kanha never writes.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakV12175) return;
  var VER = 'v12.1.75';
  var KEY = 'smyk175LastFailure';
  var TTL = 20 * 60 * 1000;
  var SKIP_RE = /\/api\/(kanha\/|v12115\/kanha|v12115\/companion|v12175\/|v12173\/kanha|v12137\/platform\/(heartbeat|curfew-status)|v71\/portal-wishes|telemetry|health|v1062\/security\/heartbeat)/i;
  var last = null;
  try { var s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s && Date.now() - s.at < TTL) last = s; } catch (_e) { /* private mode */ }

  function setLast(rec) {
    last = rec;
    try { sessionStorage.setItem(KEY, JSON.stringify(rec)); } catch (_e) { /* ignore */ }
  }
  function cur() { return last && Date.now() - last.at < TTL ? last : null; }
  function pathOf(input) {
    try { var u = new URL(typeof input === 'string' ? input : (input && input.url) || '', location.href); return u.origin === location.origin ? u.pathname : ''; } catch (_e) { return ''; }
  }
  function screenNow() {
    var st = window.STATE || {};
    var tab = String(st.activeTab || '').toUpperCase().slice(0, 40);
    var sub = st.subTab && typeof st.subTab === 'object' ? String(st.subTab[st.activeTab] || '').toUpperCase().slice(0, 60) : '';
    return { tab: tab, sub: sub };
  }

  var origFetch = window.fetch;
  if (typeof origFetch === 'function') {
    window.fetch = function (input, init) {
      var path = pathOf(input);
      var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      // (2) enrich the person's own Ask Kanha question
      if (path === '/api/kanha/chat' && method === 'POST' && init && typeof init.body === 'string') {
        try {
          var b = JSON.parse(init.body);
          if (b && typeof b === 'object' && !b.lastFailureV12175) {
            var lf = cur();
            if (lf) b.lastFailureV12175 = lf;
            b.screenV12175 = screenNow();
            init = Object.assign({}, init, { body: JSON.stringify(b) });
          }
        } catch (_e) { /* not JSON: leave as is */ }
      }
      var p = origFetch.call(this, input, init);
      // (1) remember the last failed portal call
      if (path && path.indexOf('/api/') === 0 && !SKIP_RE.test(path)) {
        p.then(function (res) {
          if (!res || res.status < 400) return;
          var rec = { status: res.status, code: '', error: '', what: path.slice(0, 120), method: method, at: Date.now() };
          var ct = String(res.headers && res.headers.get && res.headers.get('content-type') || '');
          if (ct.indexOf('json') < 0) { setLast(rec); return; }
          res.clone().json().then(function (j) {
            j = j || {};
            rec.code = String(j.code || '').slice(0, 80);
            rec.error = String(j.error || j.message || '').slice(0, 300);
            setLast(rec);
          }, function () { setLast(rec); });
        }, function () { /* network errors are not portal rule failures */ });
      }
      return p;
    };
  }

  // (3) 📸 Report to team → existing Issue drawer, pre-filled
  function reportText(question, data) {
    var s = (data && data.smartV12175) || {};
    var bits = ['Ask Kanha could not answer for sure: "' + String(question || '').slice(0, 300) + '"'];
    if (s.family) bits.push('Error family: ' + s.family);
    var lf = cur();
    if (lf && s.lastFailureUsed) bits.push('Last failed action: ' + lf.what + ' (HTTP ' + lf.status + (lf.code ? ', ' + lf.code : '') + ')');
    bits.push('Screen: ' + screenNow().tab + (screenNow().sub ? ' → ' + screenNow().sub : ''));
    return bits.join('\n');
  }
  function openIssueDrawer(text) {
    var fill = function () {
      var ta = document.getElementById('wishTxtIn');
      if (!ta) return false;
      ta.value = text; ta.dispatchEvent(new Event('input', { bubbles: true }));
      var mod = document.getElementById('wishModIn');
      if (mod && mod.tagName === 'SELECT') { for (var i = 0; i < mod.options.length; i++) if (/kanha/i.test(mod.options[i].value + mod.options[i].text)) { mod.selectedIndex = i; break; } }
      try { ta.focus(); } catch (_e) { /* ignore */ }
      return true;
    };
    if (typeof window.openRightDrawerV710 === 'function') {
      Promise.resolve(window.openRightDrawerV710('WISH')).then(function () {
        if (fill()) return;
        Promise.resolve(window.openRightDrawerV710('WISH')).then(function () { setTimeout(fill, 300); });
      });
      return true;
    }
    return false;
  }
  function decorate(msgEl, data, question) {
    var s = data && data.smartV12175;
    if (!msgEl || !s || msgEl.querySelector('.s175-rep')) return;
    if (s.via === 'PULSE_ESS' && !msgEl.querySelector('.s175-ess')) {
      // Leave / attendance self-service lives in Samyak Pulse ESS (fixed path; never a link from the answer text).
      var er = document.createElement('div'); er.className = 's175-rep s175-ess';
      er.innerHTML = '<button type="button" class="s175-btn">🌴 Open Samyak Pulse ESS</button>';
      er.querySelector('button').onclick = function () { window.open('/pulse/ess', '_blank', 'noopener'); };
      msgEl.appendChild(er);
    }
    if (!(s.canReport || s.reportable)) return;
    var row = document.createElement('div'); row.className = 's175-rep';
    row.innerHTML = '<button type="button" class="s175-btn">📸 Report to team</button><span class="s175-note"></span>';
    msgEl.appendChild(row);
    var btn = row.querySelector('button'); var note = row.querySelector('.s175-note');
    btn.onclick = function () {
      var text = reportText(question, data);
      if (openIssueDrawer(text)) { note.textContent = 'Issue box khul gaya — voice / screenshot jodkar Submit dabaiye.'; return; }
      btn.disabled = true; btn.textContent = 'Sending…';
      origFetch('/api/v71/portal-wishes', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestText: text, module: 'ASK_KANHA', urgency: 'Normal', clientTelemetry: { source: 'kanha-v12175', screen: screenNow() } }) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) { btn.textContent = j && j.ok ? '✓ Reported' : '📸 Report to team'; btn.disabled = Boolean(j && j.ok); note.textContent = j && j.ok ? 'Dhanyavaad! Team ise dekhegi. 🙏' : 'Report nahi ja paaya — 📸 Issue button se bhejiye.'; },
          function () { btn.disabled = false; btn.textContent = '📸 Report to team'; note.textContent = 'Network problem — dobara try kariye.'; });
    };
  }
  // Chain after the v12.1.73 answer bar (Open Screen · Show Me How · 👍 / 🤷).
  function hook() {
    var k = window.SamyakV12173;
    if (!k || typeof k.decorateKanhaAnswer !== 'function' || k.decorateKanhaAnswer.__v12175) return Boolean(k && k.decorateKanhaAnswer && k.decorateKanhaAnswer.__v12175);
    var orig = k.decorateKanhaAnswer;
    var wrapped = function (msgEl, data, question) {
      try { orig.apply(this, arguments); } catch (_e) { /* keep going */ }
      try { decorate(msgEl, data, question); } catch (_e2) { /* ignore */ }
    };
    wrapped.__v12175 = true;
    k.decorateKanhaAnswer = wrapped;
    return true;
  }
  if (!hook()) { var tries = 0; var iv = setInterval(function () { tries += 1; if (hook() || tries > 60) clearInterval(iv); }, 500); }

  if (!document.getElementById('s175Css')) {
    var css = document.createElement('style'); css.id = 's175Css';
    css.textContent = '.s175-rep{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px}.s175-btn{font:600 12px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;padding:6px 10px;border-radius:999px;border:1px solid #f59e0b;background:#fffbeb;color:#92400e;cursor:pointer;min-height:32px}.s175-btn:disabled{opacity:.7;cursor:default}.s175-note{font-size:11.5px;color:#64748b}';
    document.head.appendChild(css);
  }
  window.SamyakV12175 = { VER: VER, lastFailure: cur, clearLastFailure: function () { last = null; try { sessionStorage.removeItem(KEY); } catch (_e) { /* ignore */ } }, decorate: decorate, _openIssueDrawer: openIssueDrawer };
})();
