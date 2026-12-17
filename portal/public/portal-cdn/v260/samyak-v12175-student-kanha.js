/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.75 (Gate 193) — Student Ask Kanha (standalone student portal, /?student=1)
 * Student ID + last 4 mobile digits → 2-hour signed token (kept in sessionStorage only) → questions about the
 * student's OWN fees, receipts, course, batch, exam and certificate. Read-only. Hinglish by default.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakStudentKanhaV12175) return;
  var TK = 'smyk175StudentTok';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tok() { try { var t = JSON.parse(sessionStorage.getItem(TK) || 'null'); return t && t.exp > Date.now() ? t : null; } catch (_e) { return null; } }
  function post(url, body) {
    return fetch(url, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; return j; }); })
      .catch(function () { return { ok: false, error: 'Network problem — dobara try kariye.' }; });
  }
  var css = document.createElement('style');
  css.textContent = '#s175sBtn{position:fixed;right:16px;bottom:16px;z-index:9999;border:0;border-radius:999px;padding:12px 16px;background:#4f46e5;color:#fff;font:700 14px system-ui,-apple-system,Segoe UI,sans-serif;box-shadow:0 8px 24px rgba(79,70,229,.35);cursor:pointer;min-height:44px}' +
    '#s175sBox{position:fixed;right:16px;bottom:72px;z-index:9999;width:min(360px,calc(100vw - 32px));max-height:min(70vh,560px);display:none;flex-direction:column;background:#fff;border-radius:16px;box-shadow:0 18px 48px rgba(15,23,42,.25);overflow:hidden;font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#0f172a}' +
    '#s175sBox.is-open{display:flex}#s175sBox header{padding:12px 14px;background:#eef2ff;font-weight:800;display:flex;align-items:center;gap:8px}#s175sBox header button{margin-left:auto;border:0;background:transparent;font-size:18px;cursor:pointer;min-width:32px;min-height:32px}' +
    '#s175sLog{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px}.s175s-m{padding:8px 10px;border-radius:12px;white-space:pre-wrap;max-width:90%}.s175s-k{background:#f1f5f9;align-self:flex-start}.s175s-u{background:#4f46e5;color:#fff;align-self:flex-end}' +
    '#s175sForm{display:flex;gap:6px;padding:10px;border-top:1px solid #e2e8f0}#s175sForm input{flex:1;min-width:0;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px}#s175sForm button,.s175s-go{border:0;border-radius:10px;padding:10px 12px;background:#4f46e5;color:#fff;font-weight:700;cursor:pointer;min-height:40px}' +
    '.s175s-login{display:flex;flex-direction:column;gap:8px;padding:12px}.s175s-login input{padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px}.s175s-err{color:#dc2626;font-size:12.5px;font-weight:700}.s175s-chips{display:flex;flex-wrap:wrap;gap:6px}.s175s-chip{border:1px solid #c7d2fe;background:#eef2ff;color:#3730a3;border-radius:999px;padding:6px 10px;font-size:12.5px;cursor:pointer;min-height:32px}';
  document.head.appendChild(css);
  var btn = document.createElement('button'); btn.id = 's175sBtn'; btn.type = 'button'; btn.textContent = '🦚 Ask Kanha';
  var box = document.createElement('section'); box.id = 's175sBox'; box.setAttribute('aria-label', 'Ask Kanha');
  box.innerHTML = '<header>🦚 Kanha Ji · Student Help<button type="button" aria-label="Close" data-x>×</button></header><div id="s175sBody"></div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  box.querySelector('[data-x]').onclick = function () { box.classList.remove('is-open'); };
  btn.onclick = function () { box.classList.toggle('is-open'); paint(); };

  function paint() {
    var body = document.getElementById('s175sBody');
    if (!tok()) {
      var eid = (document.getElementById('stuLoginEid') || {}).value || '';
      body.innerHTML = '<div class="s175s-login"><div>Apni fees, receipts, course, batch aur certificate ke baare mein poochiye — sirf aapka apna record.</div>' +
        '<input id="s175sEid" placeholder="Student ID (e.g. 2609-22195)" value="' + esc(eid) + '" autocomplete="off">' +
        '<input id="s175sM4" placeholder="Mobile ke last 4 digit" maxlength="4" inputmode="numeric" autocomplete="off">' +
        '<div class="s175s-err" id="s175sErr"></div><button type="button" class="s175s-go" id="s175sIn">Start</button></div>';
      var go = function () {
        var e = document.getElementById('s175sErr'); e.textContent = '';
        post('/api/public/v12175/student-kanha/session', { enrolmentId: document.getElementById('s175sEid').value, mobileLast4: document.getElementById('s175sM4').value }).then(function (j) {
          if (!j.ok) { e.textContent = j.error || 'Sign in nahi ho paaya.'; return; }
          try { sessionStorage.setItem(TK, JSON.stringify({ t: j.token, exp: Date.now() + (Number(j.expiresInSec) || 7200) * 1000 - 60000, name: j.firstName || '' })); } catch (_e) { /* ignore */ }
          paint();
        });
      };
      document.getElementById('s175sIn').onclick = go;
      document.getElementById('s175sM4').onkeydown = function (ev) { if (ev.key === 'Enter') go(); };
      return;
    }
    var t = tok();
    body.innerHTML = '<div id="s175sLog"><div class="s175s-m s175s-k">Namaste' + (t.name ? ' ' + esc(t.name) : '') + '! 🙏 Kya jaanna hai?</div><div class="s175s-chips">' +
      ['Meri kitni fees baaki hai?', 'Meri receipts dikhao', 'Mera certificate kab milega?', 'Mera batch kab shuru hua?'].map(function (c) { return '<button type="button" class="s175s-chip">' + esc(c) + '</button>'; }).join('') + '</div></div>' +
      '<form id="s175sForm"><input id="s175sQ" placeholder="Sawaal likhiye…" autocomplete="off"><button type="submit">Ask</button></form>';
    var log = document.getElementById('s175sLog');
    var add = function (who, text) { var d = document.createElement('div'); d.className = 's175s-m ' + (who === 'u' ? 's175s-u' : 's175s-k'); d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; };
    var ask = function (q) {
      if (!q) return; add('u', q);
      post('/api/public/v12175/student-kanha/ask', { token: (tok() || {}).t, question: q }).then(function (j) {
        if (j.httpStatus === 401) { try { sessionStorage.removeItem(TK); } catch (_e) { /* ignore */ } add('k', 'Session khatam ho gaya — dobara sign in kariye.'); setTimeout(paint, 1200); return; }
        add('k', j.reply || j.error || 'Abhi jawab nahi aa paaya — dobara try kariye.');
      });
    };
    log.querySelectorAll('.s175s-chip').forEach(function (c) { c.onclick = function () { ask(c.textContent); }; });
    document.getElementById('s175sForm').onsubmit = function (ev) { ev.preventDefault(); var i = document.getElementById('s175sQ'); var q = i.value.trim(); i.value = ''; ask(q); };
  }
  window.SamyakStudentKanhaV12175 = { paint: paint };
})();
