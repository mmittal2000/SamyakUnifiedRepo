/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.76 (Gate 193) — client: "✅ Verify" tab
 *  One tab for everyone, filtered by the server to the viewer's own role and branch. Each row: one exact yes / no
 *  question, a one-line explanation on click ("Kyun?"), and — for a suspected duplicate — "Duplicate of" with an
 *  inline side-by-side compare. Answers are only recorded; nothing in the data changes on Yes / No.
 *  CMD also gets the Summary (answered / pending by branch, role and person + answers that disagree).
 *  Also: a same-day duplicate-admission warning on the NEW admission form (warns, never blocks).
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakV12176) return;
  var VER = 'v12.1.76';
  var CSS = [
    '.s176 { color:#0f172a; font-size:13px; } .s176 * { box-sizing:border-box; }',
    '.s176-pin { min-height:40px; min-width:44px; display:inline-flex; align-items:center; gap:5px; border:1px solid #86efac; background:linear-gradient(180deg,#f0fdf4,#dcfce7); color:#14532d; border-radius:12px; padding:0 10px; font-weight:700; cursor:pointer; margin-right:6px; }',
    '.s176-pin.is-on { background:#14532d; color:#fff; border-color:#14532d; }',
    '.s176-pin b { background:#dc2626; color:#fff; border-radius:999px; padding:1px 7px; font-size:11px; }',
    '.s176-pin--float { position:fixed; top:calc(8px + env(safe-area-inset-top,0px)); right:128px; z-index:2147481600; box-shadow:0 4px 14px rgba(20,83,45,.25); }',
    '[data-s176-hidden] { display:none !important; }',
    '.s176-tab { padding:4px 16px 24px; } .s176-tab--sheet { position:fixed; inset:0; z-index:2147482200; background:#f8fafc; overflow-y:auto; -webkit-overflow-scrolling:touch; padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(96px + env(safe-area-inset-bottom,0px)); }',
    '.s176-h { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:0 0 6px; padding:6px 0; position:sticky; top:var(--s176-sticky, 0px); z-index:5; background:#f8fafc; } .s176-h b { font-size:17px; } .s176-grow { flex:1; }',
    '.s176-muted { color:#64748b; } .s176-err { color:#b91c1c; } .s176-pad { padding:14px; }',
    '.s176-tabs { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px; } .s176-tabs button { min-height:40px; border:1px solid #cbd5e1; background:#fff; border-radius:10px; padding:0 12px; cursor:pointer; font-weight:600; } .s176-tabs button.is-on { background:#0f172a; color:#fff; border-color:#0f172a; }',
    '.s176-btn { min-height:40px; min-width:44px; border-radius:10px; border:1px solid #cbd5e1; background:#fff; padding:0 12px; font-weight:700; cursor:pointer; } .s176-btn:disabled { opacity:.6; cursor:wait; }',
    '.s176-yes { background:#16a34a; color:#fff; border-color:#16a34a; } .s176-no { background:#dc2626; color:#fff; border-color:#dc2626; } .s176-ghost { background:#fff; }',
    '.s176-in { min-height:40px; border:1px solid #cbd5e1; border-radius:10px; padding:0 10px; font-size:14px; min-width:0; }',
    '.s176-row { background:#fff; border:1px solid #e2e8f0; border-radius:14px; padding:12px; margin-bottom:10px; } .s176-row.is-yours { border-color:#86efac; } .s176-row.is-done { opacity:.85; background:#f8fafc; }',
    '.s176-meta { display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:6px; } .s176-chip { border-radius:999px; padding:2px 8px; font-size:11px; font-weight:700; background:#eef2ff; color:#3730a3; } .s176-chip--sus { background:#fee2e2; color:#991b1b; } .s176-chip--you { background:#dcfce7; color:#14532d; }',
    '.s176-q { font-size:15px; font-weight:700; margin:4px 0; } .s176-qhi { color:#334155; margin-bottom:4px; }',
    '.s176-why { background:#f1f5f9; border-radius:10px; padding:8px 10px; margin:6px 0; }',
    '.s176-act { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:8px; } .s176-act .s176-in { flex:1 1 180px; }',
    '.s176-cmp { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-top:8px; } .s176-cmp table { width:100%; border-collapse:collapse; font-size:12px; } .s176-cmp td { border-top:1px solid #e2e8f0; padding:4px 6px; vertical-align:top; } .s176-cmp td:first-child { color:#64748b; width:40%; } .s176-cmp .s176-diff td:last-child { background:#fef9c3; font-weight:700; }',
    '.s176-cmp h4 { margin:0 0 4px; font-size:13px; }',
    '.s176-done { color:#14532d; font-weight:700; } .s176-prior { font-size:12px; color:#334155; margin-top:4px; }',
    '.s176-sum { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:10px; } .s176-kpi { background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:10px; } .s176-kpi b { display:block; font-size:20px; }',
    '.s176-tbl { width:100%; border-collapse:collapse; background:#fff; border:1px solid #e2e8f0; border-radius:12px; margin-bottom:12px; font-size:12px; } .s176-tbl th, .s176-tbl td { text-align:left; padding:6px 8px; border-top:1px solid #e2e8f0; } .s176-tbl th { background:#f8fafc; }',
    '.s176-warn { background:#fff7ed; border:1px solid #fdba74; color:#7c2d12; border-radius:10px; padding:8px 10px; margin:8px 0; font-size:13px; }',
    '@media (max-width: 820px) { .s176-cmp { grid-template-columns:1fr; } .s176-sum { grid-template-columns:repeat(2,minmax(0,1fr)); } .s176-q { font-size:14px; } }'
  ].join('\n');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rs(n) { var v = Math.round(Number(n) || 0); return (v < 0 ? '−' : '') + '₹' + Math.abs(v).toLocaleString('en-IN'); }
  function signedIn() { return document.body && document.body.getAttribute('data-smyk-auth-state') === 'authenticated'; }
  function isMobile() { return window.matchMedia && window.matchMedia('(max-width: 820px)').matches; }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function () { return { ok: false, httpStatus: 0, error: 'Network problem — try again.' }; });
  }
  function injectCss() { if (document.getElementById('s176Css')) return; var st = document.createElement('style'); st.id = 's176Css'; st.textContent = CSS; document.head.appendChild(st); }

  var V = { on: false, known: false, pending: null, isCmd: false, tried: 0, view: 'pending', q: '', offset: 0, items: [], counts: {}, data: null };

  // ------------------------------------------------------------------ pin
  function refreshCount() {
    if (!signedIn() || Date.now() - V.tried < 60000) return;
    V.tried = Date.now();
    api('GET', '/api/v12176/verify/count').then(function (r) { if (r.ok) { V.known = true; V.pending = r.pending; V.isCmd = Boolean(r.isCmd); pin(); } });
  }
  function pin() {
    var existing = document.getElementById('s176Pin');
    if (!signedIn()) { if (existing) existing.remove(); return; }
    var nav = document.getElementById('smyk700TopNavBar');
    var label = '<span>✅</span><span>Verify</span>' + (V.pending ? '<b data-s176-badge>' + V.pending + '</b>' : '');
    if (existing && (isMobile() ? existing.parentNode === document.body : existing.parentNode === nav)) {
      existing.classList.toggle('is-on', V.on); if (existing.getAttribute('data-n') !== String(V.pending)) { existing.innerHTML = label; existing.setAttribute('data-n', String(V.pending)); } return;
    }
    if (existing) existing.remove();
    var b = document.createElement('button'); b.type = 'button'; b.id = 's176Pin'; b.className = 's176 s176-pin' + (V.on ? ' is-on' : '');
    b.setAttribute('aria-label', 'Verify tab'); b.setAttribute('data-n', String(V.pending)); b.innerHTML = label;
    b.onclick = function () { if (V.on) closeTab(); else openTab(); };
    if (!isMobile() && nav) { var cmd = document.getElementById('s173CmdPin'); nav.insertBefore(b, cmd && cmd.parentNode === nav ? cmd.nextSibling : nav.firstChild); }
    else { b.classList.add('s176-pin--float'); document.body.appendChild(b); }
  }

  // ------------------------------------------------------------------ tab
  function openTab() {
    injectCss();
    var stage = document.getElementById('smyk700AppleOsStage');
    var sheet = !stage || document.documentElement.classList.contains('smyk1214-mobile-mode') || !stage.offsetParent;
    V.on = true; pin();
    var box = document.getElementById('s176Tab'); if (box) box.remove();
    box = document.createElement('section'); box.id = 's176Tab'; box.className = 's176 s176-tab' + (sheet ? ' s176-tab--sheet' : '');
    if (sheet) document.body.appendChild(box);
    else {
      // beside the stage (survives a late re-render of the home screen), starting where the stage started and below the fixed top bar
      var navBottom = topChromeBottom();
      var stageTop = Math.round(stage.getBoundingClientRect().top + (window.scrollY || 0));
      box.style.paddingTop = Math.max(navBottom + 8, stageTop) + 'px';
      box.style.setProperty('--s176-sticky', navBottom + 'px');
      stage.setAttribute('data-s176-hidden', '1'); stage.parentNode.insertBefore(box, stage);
      window.scrollTo(0, 0);
    }
    V.offset = 0; paint(box);
    var unhook = function (ev) {
      if (ev.target.closest('#s176Tab') || ev.target.closest('#s176Pin')) return;
      if (ev.target.closest('#smyk700TopNavBar button, .smyk700-sidebar button, nav button, [onclick*="navV700"]')) closeTab();
    };
    document.addEventListener('click', unhook, true); V.unhook = unhook;
  }
  // Bottom edge of the fixed / sticky bars at the top of the screen (top nav, page title band…), measured, not assumed.
  function topChromeBottom() {
    var bottom = 0; var x = Math.round(window.innerWidth * 0.6);
    for (var y = 2; y < 260; y += 6) {
      var el = document.elementFromPoint(x, y); var fixed = null;
      for (var p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        var pos = getComputedStyle(p).position; if (pos === 'fixed' || pos === 'sticky') { fixed = p; break; }
      }
      if (!fixed) { if (y > bottom + 12) break; continue; }
      bottom = Math.max(bottom, Math.round(fixed.getBoundingClientRect().bottom));
    }
    return Math.min(bottom, 240);
  }
  function closeTab() {
    V.on = false;
    var box = document.getElementById('s176Tab'); if (box) box.remove();
    document.querySelectorAll('[data-s176-hidden]').forEach(function (c) { c.removeAttribute('data-s176-hidden'); });
    if (V.unhook) document.removeEventListener('click', V.unhook, true);
    pin();
  }
  function header(box, r) {
    var tabs = [['pending', '🕒 To answer', r && r.counts ? r.counts.pending : null], ['answered', '✔️ Answered', r && r.counts ? r.counts.answered : null]];
    if (V.isCmd || (r && r.isCmd)) tabs.push(['summary', '📊 Summary', null]);
    return '<div class="s176-h"><b>✅ Verify</b><span class="s176-muted">' + esc(r && r.role ? r.role + (r.name ? ' · ' + r.name : '') : '') + ' · answers are only recorded — nothing changes in the data</span><span class="s176-grow"></span>' +
      '<button type="button" class="s176-btn s176-ghost" data-s176-close>✕ Close</button></div>' +
      (r && r.viewAs ? '<div class="s176-warn">👀 View-As: you are seeing this person\'s list. Answers are disabled here.</div>' : '') +
      '<div class="s176-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" data-s176-view="' + t[0] + '" class="' + (V.view === t[0] ? 'is-on' : '') + '">' + t[1] + (t[2] != null ? ' (' + t[2] + ')' : '') + '</button>'; }).join('') +
      (V.view !== 'summary' ? '<input class="s176-in" type="search" placeholder="Search ID, student, branch…" data-s176-q value="' + esc(V.q) + '">' : '') + '</div>';
  }
  function wireHeader(box) {
    var c = box.querySelector('[data-s176-close]'); if (c) c.onclick = closeTab;
    box.querySelectorAll('[data-s176-view]').forEach(function (b) { b.onclick = function () { V.view = b.getAttribute('data-s176-view'); V.offset = 0; paint(box); }; });
    var q = box.querySelector('[data-s176-q]');
    if (q) { var t = null; q.oninput = function () { clearTimeout(t); t = setTimeout(function () { V.q = q.value; V.offset = 0; paint(box, true); }, 350); }; }
  }
  function paint(box, keepFocus) {
    if (V.view === 'summary') return paintSummary(box);
    if (!keepFocus) box.innerHTML = header(box, V.data) + '<div class="s176-muted s176-pad">Loading your list…</div>';
    api('GET', '/api/v12176/verify/list?view=' + V.view + '&offset=' + V.offset + '&limit=100&q=' + encodeURIComponent(V.q || '')).then(function (r) {
      if (!document.body.contains(box)) return;
      if (!r.ok) { box.innerHTML = header(box, V.data) + '<div class="s176-err s176-pad">' + esc(r.error || 'Verify could not load — try again.') + '</div>'; wireHeader(box); return; }
      V.data = r; V.isCmd = Boolean(r.isCmd); V.pending = r.counts.pending; pin();
      var list = r.items || [];
      var hadFocus = keepFocus && document.activeElement && document.activeElement.hasAttribute('data-s176-q');
      box.innerHTML = header(box, r) +
        (r.note ? '<div class="s176-muted s176-pad">' + esc(r.note) + '</div>' : '') +
        (!list.length && !r.note ? '<div class="s176-pad">' + (V.view === 'pending' ? '🎉 Nothing left to answer. Thank you!' : 'No answers yet.') + '</div>' : '') +
        '<div data-s176-list>' + list.map(rowHtml).join('') + '</div>' +
        (r.counts.matched > V.offset + list.length ? '<button type="button" class="s176-btn s176-ghost" data-s176-more>Show more (' + (r.counts.matched - V.offset - list.length) + ' more)</button>' : '');
      wireHeader(box);
      if (hadFocus) { var q = box.querySelector('[data-s176-q]'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
      var byId = {}; list.forEach(function (it) { byId[it.id] = it; });
      wireRows(box, byId);
      var more = box.querySelector('[data-s176-more]');
      if (more) more.onclick = function () {
        more.disabled = true; more.textContent = 'Loading…';
        api('GET', '/api/v12176/verify/list?view=' + V.view + '&offset=' + (V.offset + list.length) + '&limit=100&q=' + encodeURIComponent(V.q || '')).then(function (x) {
          if (!x.ok) { more.disabled = false; more.textContent = 'Show more'; return; }
          V.offset += list.length; list = x.items || [];
          var host = box.querySelector('[data-s176-list]');
          var tmp = document.createElement('div'); tmp.innerHTML = list.map(rowHtml).join('');
          var m2 = {}; list.forEach(function (it) { m2[it.id] = it; });
          while (tmp.firstChild) host.appendChild(tmp.firstChild);
          wireRows(box, m2);
          if (x.counts.matched > V.offset + list.length) { more.disabled = false; more.textContent = 'Show more (' + (x.counts.matched - V.offset - list.length) + ' more)'; } else more.remove();
        });
      };
    });
  }
  var STAGE = { ACCOUNTS: 'Accounts', BRANCH: 'Counselor', ARPITA: 'Arpita', CMD: 'CMD' };
  function rowHtml(it) {
    var meta = '<span class="s176-chip">' + esc(it.kind) + '</span>' + (it.yours ? '<span class="s176-chip s176-chip--you">Entered by you</span>' : '') + (it.suspicious ? '<span class="s176-chip s176-chip--sus">Suspicious</span>' : '') +
      '<span class="s176-muted">' + esc([it.branch, it.studentId ? it.studentId + (it.student ? ' · ' + it.student : '') : it.student, it.amountRs ? rs(it.amountRs) : '', it.date, it.enteredBy ? 'by ' + it.enteredBy : ''].filter(Boolean).join(' · ')) + '</span>';
    var refLine = '<div class="s176-muted">' + esc(it.refType === 'STUDENT' ? 'Student ID ' : 'Entry ') + '<b>' + esc(it.refId) + '</b>' +
      (it.dupOf ? ' · Duplicate of <b>' + esc(it.dupOf) + '</b> <button type="button" class="s176-btn s176-ghost" data-s176-cmp="' + esc(it.id) + '">🔍 Compare</button>' : '') + '</div>';
    var prior = Object.keys(it.prior || {}).map(function (s) { var p = it.prior[s]; return STAGE[s] + ' said <b>' + (p.answer === 'YES' ? 'Yes' : 'No') + '</b>' + (p.by ? ' (' + esc(p.by) + ')' : '') + (p.note ? ' — “' + esc(p.note) + '”' : ''); }).join(' · ');
    var rec = it.recommendation && it.recommendation !== 'UNSURE' ? '<span class="s176-muted">Claude suggests: <b>' + (it.recommendation === 'YES' ? 'Yes' : 'No') + '</b>' + (it.confidence ? ' (' + esc(it.confidence) + ')' : '') + '</span>' : '';
    var done = it.myAnswer ? '<div class="s176-done" data-s176-done>✓ You answered ' + (it.myAnswer.answer === 'YES' ? 'Yes' : 'No') + (it.myAnswer.note ? ' — “' + esc(it.myAnswer.note) + '”' : '') + (it.locked ? ' · 🔒 locked (the next person has answered)' : (it.canAnswer ? ' · you can still change it' : '')) + '</div>' : '<div class="s176-done" data-s176-done hidden></div>';
    var acts = it.canAnswer ? '<div class="s176-act"><button type="button" class="s176-btn s176-yes" data-s176-ans="YES">✓ Yes</button><button type="button" class="s176-btn s176-no" data-s176-ans="NO">✕ No</button>' +
      '<input class="s176-in" maxlength="500" placeholder="Note (optional)" data-s176-note value="' + esc(it.myAnswer ? it.myAnswer.note : '') + '">' + rec + '</div><div class="s176-err" data-s176-msg hidden></div>' : (rec ? '<div class="s176-act">' + rec + '</div>' : '');
    return '<div class="s176-row' + (it.yours ? ' is-yours' : '') + (it.myAnswer ? ' is-done' : '') + '" data-s176-item="' + esc(it.id) + '">' +
      '<div class="s176-meta">' + meta + '</div>' +
      '<div class="s176-q">' + esc(it.question) + '</div>' + (it.questionHi && it.myStage === 'BRANCH' ? '<div class="s176-qhi">' + esc(it.questionHi) + '</div>' : '') +
      refLine + (prior ? '<div class="s176-prior">' + prior + '</div>' : '') +
      '<button type="button" class="s176-btn s176-ghost" data-s176-why>❓ Why / Kyun?</button><div class="s176-why" data-s176-whytext hidden>' + esc(it.explain || '—') + '</div>' +
      '<div data-s176-cmpbox hidden></div>' + done + acts + '</div>';
  }
  function wireRows(box, byId) {
    box.querySelectorAll('[data-s176-item]').forEach(function (row) {
      if (row._wired) return; row._wired = true;
      var id = row.getAttribute('data-s176-item'); var it = byId[id];
      var why = row.querySelector('[data-s176-why]'); if (why) why.onclick = function () { var t = row.querySelector('[data-s176-whytext]'); t.hidden = !t.hidden; };
      var cmp = row.querySelector('[data-s176-cmp]'); if (cmp) cmp.onclick = function () { toggleCompare(row, id, cmp); };
      row.querySelectorAll('[data-s176-ans]').forEach(function (b) { b.onclick = function () { answer(row, it, b); }; });
    });
  }
  function toggleCompare(row, id, btn) {
    var host = row.querySelector('[data-s176-cmpbox]');
    if (!host.hidden) { host.hidden = true; btn.textContent = '🔍 Compare'; return; }
    host.hidden = false; host.innerHTML = '<div class="s176-muted">Loading both entries…</div>'; btn.textContent = '▲ Hide';
    api('GET', '/api/v12176/verify/compare?id=' + encodeURIComponent(id)).then(function (r) {
      if (!r.ok) { host.innerHTML = '<div class="s176-err">' + esc(r.error || 'Could not load.') + '</div>'; return; }
      var e = r.entries || []; var a = e[0] || { rows: [] }; var b = e[1] || { rows: [] };
      var bmap = {}; (b.rows || []).forEach(function (x) { bmap[x[0]] = x[1]; });
      var amap = {}; (a.rows || []).forEach(function (x) { amap[x[0]] = x[1]; });
      var fmt = function (k, v) { return typeof v === 'number' && /Amount|Fee|Paid/.test(k) ? rs(v) : esc(v); };
      var tbl = function (ent, other, title) {
        return '<div><h4>' + title + ' · ' + esc(ent.id || '') + '</h4><table>' + (ent.rows || []).map(function (x) {
          var diff = other[x[0]] !== undefined && String(other[x[0]]) !== String(x[1]) && !/Entered at|ID created/.test(x[0]);
          return '<tr class="' + (diff ? 's176-diff' : '') + '"><td>' + esc(x[0]) + '</td><td>' + fmt(x[0], x[1]) + '</td></tr>';
        }).join('') + '</table></div>';
      };
      host.innerHTML = '<div class="s176-cmp">' + tbl(a, bmap, 'This entry') + tbl(b, amap, 'Duplicate of') + '</div><div class="s176-muted">Yellow = different between the two.</div>';
    });
  }
  function answer(row, it, btn) {
    var ans = btn.getAttribute('data-s176-ans'); var note = (row.querySelector('[data-s176-note]') || {}).value || '';
    var msg = row.querySelector('[data-s176-msg]'); if (msg) msg.hidden = true;
    row.querySelectorAll('[data-s176-ans]').forEach(function (b) { b.disabled = true; }); var old = btn.textContent; btn.textContent = 'Saving…';
    api('POST', '/api/v12176/verify/answer', { id: it.id, answer: ans, note: note }).then(function (r) {
      row.querySelectorAll('[data-s176-ans]').forEach(function (b) { b.disabled = false; }); btn.textContent = old;
      if (!r.ok) { if (msg) { msg.hidden = false; msg.textContent = r.error || 'Could not save — try again.'; } return; }
      var d = row.querySelector('[data-s176-done]'); d.hidden = false; d.textContent = '✓ Saved: ' + (ans === 'YES' ? 'Yes' : 'No') + (note ? ' — “' + note + '”' : '') + ' (recorded only)';
      row.classList.add('is-done');
      if (V.view === 'pending' && !it.myAnswer) { V.pending = Math.max(0, (V.pending || 1) - 1); pin(); }
      it.myAnswer = { answer: ans, note: note };
    });
  }
  function paintSummary(box) {
    box.innerHTML = header(box, V.data) + '<div class="s176-muted s176-pad">Loading summary…</div>'; wireHeader(box);
    api('GET', '/api/v12176/verify/summary').then(function (r) {
      if (!document.body.contains(box)) return;
      if (!r.ok) { box.innerHTML = header(box, V.data) + '<div class="s176-err s176-pad">' + esc(r.error || 'Summary could not load.') + '</div>'; wireHeader(box); return; }
      var t = r.totals || {};
      var tbl = function (head, rows) { return '<table class="s176-tbl"><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>' + (rows.length ? rows.join('') : '<tr><td colspan="' + head.length + '" class="s176-muted">Nothing yet.</td></tr>') + '</table>'; };
      var wait = function (w) { return Object.keys(w || {}).map(function (k) { return STAGE[k] + ' ' + w[k]; }).join(', '); };
      box.innerHTML = header(box, V.data) +
        '<div class="s176-sum"><div class="s176-kpi"><b>' + t.items + '</b>items</div><div class="s176-kpi"><b>' + t.complete + '</b>fully answered</div><div class="s176-kpi"><b>' + t.waiting + '</b>waiting for an answer</div><div class="s176-kpi"><b>' + t.disagreements + '</b>answers disagree with Claude</div></div>' +
        '<h3>By branch</h3>' + tbl(['Branch', 'Group', 'Items', 'Done', 'Pending', 'Waiting on'], (r.byBranch || []).map(function (b) { return '<tr><td>' + esc(b.branch) + '</td><td>' + esc(b.group) + '</td><td>' + b.items + '</td><td>' + b.complete + '</td><td>' + b.pending + '</td><td>' + esc(wait(b.waitingOn)) + '</td></tr>'; })) +
        '<h3>By role</h3>' + tbl(['Role', 'Answered', 'Waiting'], (r.byRole || []).map(function (x) { return '<tr><td>' + esc(x.label) + '</td><td>' + x.answered + '</td><td>' + x.pending + '</td></tr>'; })) +
        '<h3>Answered by person</h3>' + tbl(['Person', 'Role', 'Answered', 'Yes', 'No', 'Disagree with Claude'], (r.byPerson || []).map(function (x) { return '<tr><td>' + esc(x.person) + '</td><td>' + esc(x.role) + '</td><td>' + x.answered + '</td><td>' + x.yes + '</td><td>' + x.no + '</td><td>' + x.disagree + '</td></tr>'; })) +
        '<h3>Still pending by the person who made the entry</h3>' + tbl(['Person', 'Branch', 'Pending'], (r.pendingByPerson || []).map(function (x) { return '<tr><td>' + esc(x.person) + '</td><td>' + esc(x.branch) + '</td><td>' + x.pending + '</td></tr>'; })) +
        '<h3>Answers that disagree with Claude</h3>' + tbl(['Item', 'Branch', 'Question', 'Claude', 'Answer', 'By', 'Note'], (r.disagreements || []).map(function (x) { return '<tr><td>' + esc(x.id) + '</td><td>' + esc(x.branch) + '</td><td>' + esc(x.question) + '</td><td>' + (x.recommendation === 'YES' ? 'Yes' : 'No') + '</td><td><b>' + (x.answer === 'YES' ? 'Yes' : 'No') + '</b></td><td>' + esc(x.by) + '</td><td>' + esc(x.note) + '</td></tr>'; }));
      wireHeader(box);
    });
  }

  // ------------------------------------------------------------------ NEW admission: same-day duplicate warning (never blocks)
  var DUP = { last: '' };
  function dupWatch() {
    var mob = document.querySelector('form input[name*="mobile" i]:not([type="hidden"]), form input[id*="mobile" i]:not([type="hidden"]), form input[name*="phone" i]:not([type="hidden"])');
    if (!mob || !mob.offsetParent) return;
    var form = mob.closest('form'); if (!form || !/admission|enrol|new/i.test((form.id || '') + ' ' + (form.className || '') + ' ' + (form.getAttribute('data-form-type') || '') + ' ' + (form.textContent || '').slice(0, 400))) return;
    var digits = String(mob.value || '').replace(/\D/g, '').slice(-10);
    var courseEl = form.querySelector('select[name*="course" i], input[name*="course" i], select[id*="course" i]');
    var course = courseEl ? String(courseEl.value || '') : '';
    var key = digits + '|' + course;
    if (digits.length < 10 || key === DUP.last) return;
    DUP.last = key;
    api('GET', '/api/v12176/admission-dup-check?mobile=' + digits + '&course=' + encodeURIComponent(course)).then(function (r) {
      var old = form.querySelector('[data-s176-dupwarn]'); if (old) old.remove();
      if (!r.ok || !r.matches || !r.matches.length) return;
      injectCss();
      var m = r.matches[0];
      var w = document.createElement('div'); w.className = 's176 s176-warn'; w.setAttribute('data-s176-dupwarn', '1');
      w.innerHTML = '⚠️ <b>Already admitted today?</b> ' + esc(m.student) + ' (' + esc(m.id) + ', ' + esc(m.course) + ', ' + rs(m.paidRs) + ' paid, created ' + esc(m.createdAt) + ') has the same mobile' + (course ? ' and course' : '') +
        '. Agar yeh wahi student hai, naya form mat bhariye — DUE form use kijiye. (This is only a warning; you can still submit.)';
      mob.parentNode.insertBefore(w, mob.nextSibling);
    });
  }

  // ------------------------------------------------------------------ loop
  var lastTick = 0;
  function tick() {
    if (!signedIn()) { var p = document.getElementById('s176Pin'); if (p) p.remove(); return; }
    var now = Date.now(); if (now - lastTick < 900) return; lastTick = now;
    injectCss(); refreshCount();
    try { pin(); } catch (_e) { /* ignore */ }
    if (V.on && !document.getElementById('s176Tab')) { V.on = false; document.querySelectorAll('[data-s176-hidden]').forEach(function (c) { c.removeAttribute('data-s176-hidden'); }); pin(); }
    try { dupWatch(); } catch (_e) { /* ignore */ }
  }
  setInterval(tick, 1000);
  window.SamyakV12176 = { VER: VER, openTab: openTab, closeTab: closeTab, _state: V };
})();
