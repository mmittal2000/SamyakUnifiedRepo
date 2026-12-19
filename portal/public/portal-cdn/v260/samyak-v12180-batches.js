/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.80 (Gate 199) — client: "📚 Batch Management" tab (CMD 19-Dec-2026)
 *  One place for Rakesh, admins, branches, counselors and faculty, each in their own scope (the server decides):
 *  KPI strip · batch list with filters and search · My Batches for faculty · step-by-step Create wizard
 *  (Branch → Course → Faculty → Days & time → Students → Review) · roll-call drawer (P / A / L, Mark All Present,
 *  remark, topic, homework) · students (add, move, pause, complete) · attendance history with the who-changed-what
 *  list, and branch-manager corrections with a reason · Unbatched students → Assign to Batch.
 *  Opens as a full-screen sheet over the page (the page underneath stays as it was); × or Esc closes it.
 *  Never uses window.prompt / confirm. Works at 1440×900 and 390×844.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakV12180) return;
  var VER = 'v12.1.80';
  var CSS = [
    '.s180 { color:#0f172a; font-size:13px; } .s180 * { box-sizing:border-box; }',
    '.s180-pin { min-height:40px; min-width:44px; display:inline-flex; align-items:center; gap:5px; border:1px solid #c7d2fe; background:linear-gradient(180deg,#eef2ff,#e0e7ff); color:#312e81; border-radius:12px; padding:0 10px; font-weight:700; cursor:pointer; margin-right:6px; }',
    '.s180-pin.is-on { background:#312e81; color:#fff; border-color:#312e81; }',
    '.s180-pin b { background:#f59e0b; color:#111827; border-radius:999px; padding:1px 7px; font-size:11px; }',
    '.s180-pin--float { position:fixed; top:calc(8px + env(safe-area-inset-top,0px)); z-index:2147481600; box-shadow:0 4px 14px rgba(49,46,129,.25); padding:0 8px; }',
    '.s180-sheet { position:fixed; inset:0; z-index:2147482100; background:#f8fafc; overflow-y:auto; -webkit-overflow-scrolling:touch; padding:0; }',
    /* the inner layer fills the sheet, so a tap on empty space is never a tap on the "backdrop" (v12.1.67 closes those) */
    '.s180-fill { min-height:100%; width:100%; padding:calc(10px + env(safe-area-inset-top,0px)) 16px calc(96px + env(safe-area-inset-bottom,0px)); }',
    '.s180-wrap { max-width:1180px; margin:0 auto; }',
    '.s180-h { display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:6px 0 8px; position:sticky; top:0; z-index:5; background:#f8fafc; } .s180-h b { font-size:18px; } .s180-grow { flex:1; }',
    '.s180-x { min-height:40px; min-width:44px; border-radius:10px; border:1px solid #cbd5e1; background:#fff; font-size:18px; cursor:pointer; }',
    '.s180-muted { color:#64748b; } .s180-err { color:#b91c1c; font-weight:600; } .s180-ok { color:#166534; font-weight:600; } .s180-pad { padding:14px; }',
    '.s180-kpis { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:8px; margin-bottom:10px; } .s180-kpi { background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:10px; text-align:left; cursor:pointer; min-height:62px; } .s180-kpi b { display:block; font-size:20px; } .s180-kpi.is-on { border-color:#4f46e5; box-shadow:0 0 0 2px #c7d2fe; }',
    '.s180-tabs { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px; } .s180-tabs button { min-height:40px; border:1px solid #cbd5e1; background:#fff; border-radius:10px; padding:0 12px; cursor:pointer; font-weight:600; } .s180-tabs button.is-on { background:#312e81; color:#fff; border-color:#312e81; }',
    '.s180-btn { min-height:40px; min-width:44px; border-radius:10px; border:1px solid #cbd5e1; background:#fff; padding:0 12px; font-weight:700; cursor:pointer; color:#0f172a; } .s180-btn:disabled { opacity:.55; cursor:not-allowed; }',
    '.s180-pri { background:#4f46e5; color:#fff; border-color:#4f46e5; } .s180-go { background:#16a34a; color:#fff; border-color:#16a34a; } .s180-warnb { background:#fff7ed; border-color:#fdba74; color:#9a3412; }',
    '.s180-in { min-height:40px; border:1px solid #cbd5e1; border-radius:10px; padding:0 10px; font-size:14px; min-width:0; background:#fff; color:#0f172a; } textarea.s180-in { padding:8px 10px; min-height:60px; }',
    '.s180-filters { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; } .s180-filters .s180-in { flex:1 1 150px; }',
    '.s180-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(330px,1fr)); gap:10px; }',
    '.s180-card { background:#fff; border:1px solid #e2e8f0; border-radius:14px; padding:12px; } .s180-card.is-mine { border-color:#a5b4fc; }',
    '.s180-card h4 { margin:0 0 2px; font-size:15px; } .s180-line { margin:2px 0; color:#334155; }',
    '.s180-chips { display:flex; flex-wrap:wrap; gap:5px; margin:6px 0; } .s180-chip { border-radius:999px; padding:2px 8px; font-size:11px; font-weight:700; background:#eef2ff; color:#3730a3; }',
    '.s180-chip--g { background:#dcfce7; color:#14532d; } .s180-chip--a { background:#fef3c7; color:#92400e; } .s180-chip--r { background:#fee2e2; color:#991b1b; } .s180-chip--s { background:#f1f5f9; color:#334155; }',
    '.s180-acts { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }',
    '.s180-bar { height:6px; border-radius:6px; background:#e2e8f0; overflow:hidden; margin:6px 0 2px; } .s180-bar i { display:block; height:100%; background:#4f46e5; }',
    '.s180-steps { display:flex; gap:4px; flex-wrap:wrap; margin-bottom:12px; } .s180-steps span { flex:1 1 90px; text-align:center; padding:6px 4px; border-radius:10px; background:#e2e8f0; font-weight:600; font-size:12px; } .s180-steps span.is-on { background:#4f46e5; color:#fff; } .s180-steps span.is-done { background:#c7d2fe; color:#312e81; }',
    '.s180-form { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; } .s180-form label { display:flex; flex-direction:column; gap:4px; font-weight:600; font-size:12px; color:#334155; } .s180-form .s180-wide { grid-column:1 / -1; }',
    '.s180-pick { display:flex; flex-wrap:wrap; gap:6px; } .s180-pick button { min-height:40px; border:1px solid #cbd5e1; background:#fff; border-radius:10px; padding:0 12px; cursor:pointer; font-weight:600; } .s180-pick button.is-on { background:#312e81; color:#fff; border-color:#312e81; }',
    '.s180-list { background:#fff; border:1px solid #e2e8f0; border-radius:12px; max-height:46vh; overflow:auto; } .s180-li { display:flex; align-items:center; gap:8px; padding:8px 10px; border-top:1px solid #f1f5f9; min-height:44px; } .s180-li:first-child { border-top:0; } .s180-li input[type=checkbox] { width:20px; height:20px; }',
    '.s180-rc { display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:8px 10px; border-top:1px solid #f1f5f9; } .s180-rc .s180-name { flex:1 1 180px; min-width:0; } .s180-rc .s180-in { flex:1 1 140px; }',
    '.s180-seg { display:inline-flex; border:1px solid #cbd5e1; border-radius:10px; overflow:hidden; } .s180-seg button { min-height:40px; min-width:44px; border:0; border-left:1px solid #cbd5e1; background:#fff; font-weight:800; cursor:pointer; } .s180-seg button:first-child { border-left:0; }',
    '.s180-seg button.on-P { background:#16a34a; color:#fff; } .s180-seg button.on-A { background:#dc2626; color:#fff; } .s180-seg button.on-L { background:#f59e0b; color:#111827; }',
    '.s180-foot { position:sticky; bottom:0; background:#f8fafc; padding:10px 0; display:flex; flex-wrap:wrap; gap:8px; align-items:center; border-top:1px solid #e2e8f0; margin-top:10px; }',
    '.s180-tbl { width:100%; border-collapse:collapse; background:#fff; border:1px solid #e2e8f0; font-size:12px; } .s180-tbl th, .s180-tbl td { text-align:left; padding:6px 8px; border-top:1px solid #e2e8f0; vertical-align:top; } .s180-tbl th { background:#eef2ff; }',
    '.s180-scroll { overflow-x:auto; margin-bottom:12px; } .s180-sec { font-size:15px; margin:14px 0 6px; }',
    '.s180-note { background:#fff7ed; border:1px solid #fdba74; color:#7c2d12; border-radius:10px; padding:8px 10px; margin:8px 0; }',
    '.s180-info { background:#eef2ff; border:1px solid #c7d2fe; color:#312e81; border-radius:10px; padding:8px 10px; margin:8px 0; }',
    '.s180-link { display:flex; flex-wrap:wrap; align-items:center; gap:8px; background:#eef2ff; border:1px solid #c7d2fe; border-radius:14px; padding:10px 12px; margin:8px 0; }',
    '@media (max-width: 820px) { .s180-fill { padding-left:10px; padding-right:10px; } .s180-kpis { grid-template-columns:repeat(3,minmax(0,1fr)); } .s180-kpi b { font-size:17px; } .s180-form { grid-template-columns:1fr; } .s180-grid { grid-template-columns:1fr; } .s180-h b { font-size:16px; } }'
  ].join('\n');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function signedIn() { return document.body && document.body.getAttribute('data-smyk-auth-state') === 'authenticated'; }
  function isMobile() { return window.matchMedia && window.matchMedia('(max-width: 820px)').matches; }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function () { return { ok: false, httpStatus: 0, error: 'Network problem — try again.' }; });
  }
  function injectCss() { if (document.getElementById('s180Css')) return; var st = document.createElement('style'); st.id = 's180Css'; st.textContent = CSS; document.head.appendChild(st); }
  function todayIst() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }
  function q(sel) { var b = document.getElementById('s180Sheet'); return b ? b.querySelector(sel) : null; }
  function qa(sel) { var b = document.getElementById('s180Sheet'); return b ? Array.prototype.slice.call(b.querySelectorAll(sel)) : []; }
  var MODE_LABEL = { CLASSROOM: 'Offline', ONLINE: 'Online', HYBRID: 'Hybrid' };
  var ROLE_LABEL = { admin: 'All branches', rakesh: 'Brand-Owned + HO', manager: 'Branch manager', counselor: 'Counselor', faculty: 'Faculty — my batches', staff: 'My branches', audit: 'Audit — can edit' };

  var B = { known: false, has: false, tried: 0, on: false, meta: null, data: null, view: 'list', f: { q: '', status: 'ACTIVE', branch: '', pace: '', rollcall: '', mine: false }, wiz: null, batch: null, rc: null, msg: '', unb: null, unbSel: {} };

  // ------------------------------------------------------------------ pin (top bar on desktop, small float on phones)
  function refreshMeta() {
    if (!signedIn() || Date.now() - B.tried < (B.known ? 300000 : 60000)) return;
    B.tried = Date.now();
    api('GET', '/api/v12180/batches-meta').then(function (r) { B.known = true; B.has = Boolean(r.ok); B.meta = r.ok ? r : null; pin(); link(); });
  }
  function pin() {
    var existing = document.getElementById('s180Pin');
    if (!signedIn() || !B.has) { if (existing) existing.remove(); return; }
    var nav = document.getElementById('smyk700TopNavBar');
    var mobile = isMobile();
    if (existing && (mobile ? existing.parentNode === document.body : existing.parentNode === nav)) { existing.classList.toggle('is-on', B.on); return; }
    if (existing) existing.remove();
    var b = document.createElement('button'); b.type = 'button'; b.id = 's180Pin'; b.className = 's180 s180-pin' + (B.on ? ' is-on' : '');
    b.setAttribute('aria-label', 'Batch Management'); b.title = 'Batch Management';
    b.innerHTML = mobile ? '<span>📚</span>' : '<span>📚</span><span>Batches</span>';
    b.onclick = function () { if (B.on) closeTab(); else openTab(); };
    if (!mobile && nav) { var after = document.getElementById('s176Pin') || document.getElementById('s173CmdPin'); nav.insertBefore(b, after && after.parentNode === nav ? after.nextSibling : nav.firstChild); }
    else { b.classList.add('s180-pin--float'); b.style.right = (document.getElementById('s176Pin') ? 184 : 128) + 'px'; document.body.appendChild(b); }
  }
  // Students → "📅 Attendance & Batches": a clear way into the new tab (the older list stays as it was).
  function link() {
    var host = document.getElementById('s163Batches');
    var old = document.getElementById('s180Link');
    if (!host || !B.has) { if (old && !host) old.remove(); return; }
    if (old) return;
    injectCss();
    var d = document.createElement('div'); d.id = 's180Link'; d.className = 's180 s180-link';
    d.innerHTML = '<span style="font-size:20px">📚</span><div class="s180-grow"><b>Batch Management</b><div class="s180-muted">Create batches step by step, take the roll-call, see and correct attendance — all in one tab.</div></div>' +
      '<button type="button" class="s180-btn s180-pri" data-s180-open>Open Batch Management</button>';
    d.querySelector('[data-s180-open]').onclick = function () { openTab(); };
    host.parentNode.insertBefore(d, host);
  }

  // ------------------------------------------------------------------ sheet
  function openTab(view) {
    injectCss();
    B.on = true; pin();
    var box = document.getElementById('s180Sheet'); if (box) box.remove();
    box = document.createElement('section'); box.id = 's180Sheet'; box.className = 's180 s180-sheet';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Batch Management');
    document.body.appendChild(box);
    B.view = view || (B.meta && B.meta.role === 'faculty' ? 'mine' : 'list');
    load();
    window.addEventListener('keydown', onKey, true);
    var unhook = function (ev) {
      if (ev.target.closest('#s180Sheet') || ev.target.closest('#s180Pin')) return;
      if (ev.target.closest('#smyk700TopNavBar button, .smyk700-sidebar button, #smyk12153Sidebar [data-sb-item], nav button')) closeTab();
    };
    document.addEventListener('click', unhook, true); B.unhook = unhook;
  }
  function onKey(ev) { if (ev.key === 'Escape' && B.on) { ev.stopPropagation(); if (B.view === 'list' || B.view === 'mine') closeTab(); else { B.view = B.back || 'list'; paint(); } } }
  function closeTab() {
    B.on = false;
    var box = document.getElementById('s180Sheet'); if (box) box.remove();
    window.removeEventListener('keydown', onKey, true);
    if (B.unhook) document.removeEventListener('click', B.unhook, true);
    pin();
  }
  function shell(inner, title) {
    var box = document.getElementById('s180Sheet'); if (!box) return;
    var role = B.data ? B.data.role : (B.meta ? B.meta.role : '');
    box.innerHTML = '<div class="s180-fill"><div class="s180-wrap"><div class="s180-h">' + (title ? '<button type="button" class="s180-btn" data-s180-back aria-label="Back">←</button>' : '') +
      '<b>' + esc(title || '📚 Batch Management') + '</b>' + (role ? '<span class="s180-chip s180-chip--s">' + esc(ROLE_LABEL[role] || role) + '</span>' : '') +
      '<span class="s180-grow"></span><button type="button" class="s180-x" data-s180-close aria-label="Close">×</button></div>' + inner + '</div></div>';
    box.querySelector('[data-s180-close]').onclick = closeTab;
    var bk = box.querySelector('[data-s180-back]'); if (bk) bk.onclick = function () { B.view = B.back || 'list'; B.msg = ''; paint(); };
  }
  function load() {
    shell('<div class="s180-pad s180-muted">Loading batches…</div>');
    var f = B.f;
    var qs = '?status=' + encodeURIComponent(f.status) + (f.branch ? '&branch=' + encodeURIComponent(f.branch) : '') + (f.pace ? '&pace=' + encodeURIComponent(f.pace) : '') + (f.rollcall ? '&rollcall=' + f.rollcall : '');
    return api('GET', '/api/v12180/batches' + qs).then(function (j) {
      if (!j.ok) { shell('<div class="s180-pad s180-err">' + esc(j.error || 'Batches are not available for your login.') + '</div>'); return; }
      B.data = j; paint();
      if (!B.unb) api('GET', '/api/v12180/batches/unbatched').then(function (u) { if (u.ok) { B.unb = u; if (B.on && (B.view === 'list' || B.view === 'mine')) paint(); } });
    });
  }
  function paint() {
    if (!B.on) return;
    if (B.view === 'wizard') return paintWizard();
    if (B.view === 'edit') return paintEdit();
    if (B.view === 'rollcall') return paintRollcall();
    if (B.view === 'students') return paintStudents();
    if (B.view === 'history') return paintHistory();
    if (B.view === 'unbatched') return paintUnbatched();
    return paintList();
  }

  // ------------------------------------------------------------------ list + KPIs
  function paintList() {
    var j = B.data; if (!j) return load();
    var k = j.kpi || {}; var caps = j.caps || {};
    var unb = B.unb ? B.unb.count : '…';
    var kp = [['activeBatches', 'Active Batches', k.activeBatches, function () { B.f.status = 'ACTIVE'; B.f.rollcall = ''; load(); }],
      ['students', 'Students in Batches', k.studentsInBatches, null],
      ['unbatched', 'Unbatched', unb, function () { B.back = B.view; B.view = 'unbatched'; paint(); }],
      ['done', 'Roll-Calls Done today', k.rollCallsDone, function () { B.f.rollcall = 'done'; load(); }],
      ['pending', 'Roll-Calls Pending', k.rollCallsPending, function () { B.f.rollcall = 'pending'; load(); }],
      ['irregular', 'Irregular', k.irregular, function () { B.f.irregular = !B.f.irregular; paint(); }]];
    var list = (j.batches || []).filter(function (b) {
      if (B.view === 'mine' && !b.mine) return false;
      if (B.f.irregular && !(b.irregular || []).length) return false;
      if (B.f.q) { var t = (b.code + ' ' + b.courseName + ' ' + b.facultyName + ' ' + b.branch + ' ' + b.students.join(' ')).toLowerCase(); if (t.indexOf(B.f.q.toLowerCase()) < 0) return false; }
      return true;
    });
    var html = '<div class="s180-kpis">' + kp.map(function (x, i) {
      var on = (x[0] === 'pending' && B.f.rollcall === 'pending') || (x[0] === 'done' && B.f.rollcall === 'done') || (x[0] === 'irregular' && B.f.irregular);
      return '<button type="button" class="s180-kpi' + (on ? ' is-on' : '') + '" data-s180-kpi="' + i + '"><b>' + esc(x[2] == null ? 0 : x[2]) + '</b>' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
    html += '<div class="s180-tabs">' + (j.role === 'faculty' || j.batches.some(function (b) { return b.mine; }) ? '<button type="button" data-s180-view="mine" class="' + (B.view === 'mine' ? 'is-on' : '') + '">🧑‍🏫 My Batches</button>' : '') +
      '<button type="button" data-s180-view="list" class="' + (B.view === 'list' ? 'is-on' : '') + '">📋 ' + (j.role === 'faculty' ? 'My branch batches' : 'All batches') + '</button>' +
      '<button type="button" data-s180-view="unbatched">🧩 Unbatched students</button>' +
      (caps.create ? '<button type="button" data-s180-new class="s180-go" style="background:#16a34a;color:#fff;border-color:#16a34a">＋ New Batch</button>' : '') + '</div>';
    if (!caps.create && caps.createMode === 'counselor') html += '<div class="s180-info">Only branch counselors create batches now. You can still run the batches you have.</div>';
    html += '<div class="s180-filters"><input class="s180-in" data-s180-q placeholder="Search code, course, faculty, student ID" value="' + esc(B.f.q) + '">' +
      '<select class="s180-in" data-s180-f="status">' + [['ACTIVE', '🟢 Active'], ['PAUSED', '⏸ Paused'], ['COMPLETED', '🏁 Completed'], ['CANCELLED', '✕ Cancelled'], ['', 'All statuses']].map(function (o) { return '<option value="' + o[0] + '"' + (B.f.status === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
      (j.branches.length > 1 ? '<select class="s180-in" data-s180-f="branch"><option value="">All my branches</option>' + j.branches.map(function (b) { return '<option' + (B.f.branch === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select>' : '') +
      '<select class="s180-in" data-s180-f="pace"><option value="">Any pace</option>' + ['On Track', 'Lagging', 'Overdue', 'Not started', 'Done'].map(function (p) { return '<option' + (B.f.pace === p ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select>' +
      (B.f.rollcall || B.f.irregular ? '<button type="button" class="s180-btn" data-s180-clear>Clear filters</button>' : '') + '</div>';
    if (!list.length) html += '<div class="s180-card s180-muted">' + (B.view === 'mine' ? 'No batch is assigned to you yet.' : 'No batch matches.') + (caps.create ? ' Use ＋ New Batch to start one.' : '') + '</div>';
    else html += '<div class="s180-grid">' + list.map(card).join('') + '</div>';
    shell(html);
    qa('[data-s180-kpi]').forEach(function (el) { var fn = kp[Number(el.getAttribute('data-s180-kpi'))][3]; el.onclick = fn || function () {}; });
    qa('[data-s180-view]').forEach(function (el) { el.onclick = function () { var v = el.getAttribute('data-s180-view'); if (v === 'unbatched') B.back = B.view; B.view = v; paint(); }; });
    var nb = q('[data-s180-new]'); if (nb) nb.onclick = function () { startWizard(); };
    var qi = q('[data-s180-q]'); if (qi) { qi.oninput = function () { B.f.q = qi.value; clearTimeout(B.qt); B.qt = setTimeout(function () { paintList(); var n = q('[data-s180-q]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); }; }
    qa('[data-s180-f]').forEach(function (el) { el.onchange = function () { B.f[el.getAttribute('data-s180-f')] = el.value; load(); }; });
    var cl = q('[data-s180-clear]'); if (cl) cl.onclick = function () { B.f.rollcall = ''; B.f.irregular = false; load(); };
    qa('[data-s180-act]').forEach(function (el) { el.onclick = function () { act(el.getAttribute('data-s180-act'), el.getAttribute('data-s180-id'), el); }; });
  }
  function paceChip(p) { var c = { 'On Track': 'g', Done: 'g', Lagging: 'a', Overdue: 'r' }[p] || 's'; return p ? '<span class="s180-chip s180-chip--' + c + '">' + esc(p) + '</span>' : ''; }
  function card(b) {
    var caps = B.data.caps || {};
    var pct = Math.min(100, Math.round((b.sessionsDone / (b.sessionsTarget || 24)) * 100));
    var open = b.status === 'ACTIVE' || b.status === 'PAUSED';
    var id = esc(b.batchId);
    return '<div class="s180-card' + (b.mine ? ' is-mine' : '') + '"><h4>' + esc(b.courseName) + (b.moduleSubject ? ' · ' + esc(b.moduleSubject) : '') + '</h4>' +
      '<div class="s180-muted">' + esc(b.code) + ' · ' + esc(b.branch) + '</div>' +
      '<div class="s180-line">🧑‍🏫 ' + esc(b.facultyName || 'No faculty yet') + '</div>' +
      '<div class="s180-line">🗓 ' + esc(b.patternLabel || b.slotLabel || '') + (b.startTime ? ' · ' + esc(b.startTime) + (b.endTime ? '–' + esc(b.endTime) : '') : '') + ' · ' + esc(MODE_LABEL[b.mode] || b.mode) + '</div>' +
      '<div class="s180-bar" title="Sessions"><i style="width:' + pct + '%"></i></div><div class="s180-muted">' + b.sessionsDone + ' / ' + b.sessionsTarget + ' sessions' + (b.avgAttendancePct != null ? ' · ' + b.avgAttendancePct + '% attendance' : '') + '</div>' +
      '<div class="s180-chips"><span class="s180-chip">👥 ' + b.enrolledCount + (b.capacity ? ' / ' + b.capacity : '') + '</span>' + paceChip(b.paceStatus) +
      (b.status !== 'ACTIVE' ? '<span class="s180-chip s180-chip--s">' + esc(b.status) + '</span>' : (b.rollCallToday ? '<span class="s180-chip s180-chip--g">✓ Roll-call today</span>' : '<span class="s180-chip s180-chip--a">Roll-call pending</span>')) +
      ((b.irregular || []).length ? '<span class="s180-chip s180-chip--r">⚠ ' + b.irregular.length + ' irregular</span>' : '') +
      (b.avgAttendancePct != null && b.avgAttendancePct < (B.data.lowAttendancePct || 75) ? '<span class="s180-chip s180-chip--a">Below ' + (B.data.lowAttendancePct || 75) + '%</span>' : '') + '</div>' +
      '<div class="s180-acts">' + (caps.rollCall && open ? '<button type="button" class="s180-btn s180-go" data-s180-act="rollcall" data-s180-id="' + id + '">✅ Roll-call</button>' : '') +
      '<button type="button" class="s180-btn" data-s180-act="students" data-s180-id="' + id + '">👥 Students</button>' +
      (caps.edit && open ? '<button type="button" class="s180-btn" data-s180-act="edit" data-s180-id="' + id + '">✏️ Edit</button>' : '') +
      '<button type="button" class="s180-btn" data-s180-act="history" data-s180-id="' + id + '">📜 History</button>' +
      (b.meetUrl ? '<a class="s180-btn" style="display:inline-flex;align-items:center;text-decoration:none" href="' + esc(b.meetUrl) + '" target="_blank" rel="noopener">🔗 Class link</a>' : '') + '</div></div>';
  }
  function findBatch(id) { return ((B.data && B.data.batches) || []).filter(function (b) { return b.batchId === id; })[0] || null; }
  function act(what, id) {
    B.batch = findBatch(id); if (!B.batch) return;
    B.back = (B.view === 'mine' || B.view === 'list') ? B.view : (B.back || 'list'); B.msg = '';
    if (what === 'rollcall') { B.rc = { date: todayIst() }; B.view = 'rollcall'; return loadRollcall(); }
    if (what === 'history') { B.view = 'history'; B.hist = null; return paint(); }
    B.view = what; paint();
  }

  // ------------------------------------------------------------------ create wizard
  var STEPS = ['Branch', 'Course', 'Faculty', 'Days & time', 'Students', 'Review'];
  function startWizard() {
    var j = B.data || {};
    B.wiz = { step: 0, v: { branch: j.branches && j.branches.length === 1 ? j.branches[0] : '', courseName: '', moduleSubject: '', facultyEmail: '', pattern: 'DAILY', startTime: '', endTime: '', startDate: todayIst(), endDate: '', mode: 'CLASSROOM', meetUrl: '', sessionsTarget: 24, capacity: '', code: '', students: [] }, opt: null, err: '', busy: false };
    B.back = B.view === 'mine' ? 'mine' : 'list'; B.view = 'wizard'; paint();
  }
  function loadOptions(cb) {
    var w = B.wiz; if (!w.v.branch) return cb();
    if (w.opt && w.opt.branch === w.v.branch && w.opt.startDate === w.v.startDate) return cb();
    api('GET', '/api/v12180/batches/options?branch=' + encodeURIComponent(w.v.branch) + '&startDate=' + encodeURIComponent(w.v.startDate || '')).then(function (o) {
      if (!o.ok) { w.err = o.error || 'Could not load the lists.'; return cb(); }
      w.opt = o; o.branch = w.v.branch; o.startDate = w.v.startDate;
      if (!w.v.code || w.codeAuto) { w.v.code = o.suggestedCode; w.codeAuto = true; }
      api('GET', '/api/v12180/batches/unbatched?branch=' + encodeURIComponent(w.v.branch)).then(function (u) { w.unb = u.ok ? u.students : []; cb(); });
    });
  }
  function paintWizard() {
    var w = B.wiz; var v = w.v; var j = B.data || {};
    var steps = '<div class="s180-steps">' + STEPS.map(function (s, i) { return '<span class="' + (i === w.step ? 'is-on' : i < w.step ? 'is-done' : '') + '">' + (i + 1) + '. ' + s + '</span>'; }).join('') + '</div>';
    var body = '';
    if (w.step === 0) {
      body = '<div class="s180-form"><label class="s180-wide">Which branch is this batch for?<select class="s180-in" data-w="branch"><option value="">Choose a branch</option>' +
        (j.branches || []).map(function (b) { return '<option' + (v.branch === b ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select></label></div>';
    } else if (w.step === 1) {
      body = '<div class="s180-form"><label class="s180-wide">Course<input class="s180-in" data-w="courseName" list="s180Courses" value="' + esc(v.courseName) + '" placeholder="Type or choose a course"><datalist id="s180Courses">' +
        ((w.opt && w.opt.courses) || []).map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist></label>' +
        '<label class="s180-wide">Module / subject (optional — for combo or diploma students joining one subject)<input class="s180-in" data-w="moduleSubject" value="' + esc(v.moduleSubject) + '" placeholder="e.g. Tally Prime, Advanced Excel"></label></div>';
    } else if (w.step === 2) {
      var fac = (w.opt && w.opt.faculty) || [];
      body = '<div class="s180-form"><label class="s180-wide">Faculty (assigned faculty takes the roll-call)<select class="s180-in" data-w="facultyEmail"><option value="">No faculty yet</option>' +
        fac.map(function (f) { return '<option value="' + esc(f.email) + '"' + (v.facultyEmail === f.email ? ' selected' : '') + '>' + esc(f.name || f.email.split('@')[0]) + (f.here ? ' · this branch' : f.branch ? ' · ' + esc(f.branch) : '') + '</option>'; }).join('') + '</select></label>' +
        '<div class="s180-wide s180-muted">Faculty of this branch are listed first. Overlapping timings are allowed; you will only see a note if the faculty already teaches at that time.</div></div>';
    } else if (w.step === 3) {
      var pats = (w.opt && w.opt.patterns) || j.patterns || {};
      body = '<div class="s180-form"><div class="s180-wide"><div style="font-weight:600;font-size:12px;color:#334155;margin-bottom:4px">Days</div><div class="s180-pick">' +
        Object.keys(pats).map(function (p) { return '<button type="button" data-wp="' + p + '" class="' + (v.pattern === p ? 'is-on' : '') + '">' + esc(pats[p]) + '</button>'; }).join('') + '</div></div>' +
        '<label>Start time<input class="s180-in" type="time" data-w="startTime" value="' + esc(v.startTime) + '"></label><label>End time<input class="s180-in" type="time" data-w="endTime" value="' + esc(v.endTime) + '"></label>' +
        '<label>Start date<input class="s180-in" type="date" data-w="startDate" value="' + esc(v.startDate) + '"></label><label>End date (optional)<input class="s180-in" type="date" data-w="endDate" value="' + esc(v.endDate) + '"></label>' +
        '<div class="s180-wide"><div style="font-weight:600;font-size:12px;color:#334155;margin-bottom:4px">Mode</div><div class="s180-pick">' + ['CLASSROOM', 'ONLINE', 'HYBRID'].map(function (m) { return '<button type="button" data-wm="' + m + '" class="' + (v.mode === m ? 'is-on' : '') + '">' + MODE_LABEL[m] + '</button>'; }).join('') + '</div></div>' +
        (v.mode !== 'CLASSROOM' ? '<label class="s180-wide">Class link (https://…)<input class="s180-in" data-w="meetUrl" value="' + esc(v.meetUrl) + '" placeholder="https://meet.google.com/…"></label>' : '') +
        '<label>Sessions planned<input class="s180-in" type="number" min="1" max="500" data-w="sessionsTarget" value="' + esc(v.sessionsTarget) + '"></label><label>Seats (optional)<input class="s180-in" type="number" min="1" max="200" data-w="capacity" value="' + esc(v.capacity) + '"></label></div>';
    } else if (w.step === 4) {
      var list = (w.unb || []).filter(function (s) { return !w.sq || (s.enrollmentId + ' ' + s.name + ' ' + s.course).toLowerCase().indexOf(w.sq.toLowerCase()) >= 0; });
      body = '<div class="s180-filters"><input class="s180-in" data-ws placeholder="Search unbatched students of this branch" value="' + esc(w.sq || '') + '"><span class="s180-chip">' + v.students.length + ' chosen</span></div>' +
        '<div class="s180-list">' + (list.length ? list.slice(0, 300).map(function (s) {
          return '<label class="s180-li"><input type="checkbox" data-wst="' + esc(s.enrollmentId) + '"' + (v.students.indexOf(s.enrollmentId) >= 0 ? ' checked' : '') + '><span class="s180-grow"><b>' + esc(s.name) + '</b> · ' + esc(s.enrollmentId) + '<br><span class="s180-muted">' + esc(s.course || '') + (s.admissionDate ? ' · joined ' + esc(s.admissionDate) : '') + '</span></span>' +
            (s.fee && s.fee.amber ? '<span class="s180-chip s180-chip--a" title="Advisory only — never blocks">Fee low</span>' : '') + '</label>';
        }).join('') : '<div class="s180-pad s180-muted">No unbatched active student found for this branch. You can still create the batch and add students later.</div>') + '</div>' +
        '<label class="s180-form" style="margin-top:8px"><span class="s180-wide" style="font-weight:600;font-size:12px">Or paste student IDs (comma or new line)</span><textarea class="s180-in s180-wide" data-wpaste placeholder="e.g. 51234, 51235">' + esc(w.paste || '') + '</textarea></label>';
    } else {
      var facName = ''; ((w.opt && w.opt.faculty) || []).forEach(function (f) { if (f.email === v.facultyEmail) facName = f.name; });
      var pl = ((w.opt && w.opt.patterns) || j.patterns || {})[v.pattern] || v.pattern;
      body = '<table class="s180-tbl"><tr><th>Branch</th><td>' + esc(v.branch) + '</td></tr><tr><th>Course</th><td>' + esc(v.courseName) + (v.moduleSubject ? ' · ' + esc(v.moduleSubject) : '') + '</td></tr>' +
        '<tr><th>Faculty</th><td>' + esc(facName || 'No faculty yet') + '</td></tr><tr><th>Days & time</th><td>' + esc(pl) + ' · ' + esc(v.startTime) + (v.endTime ? '–' + esc(v.endTime) : '') + ' · from ' + esc(v.startDate) + (v.endDate ? ' to ' + esc(v.endDate) : '') + '</td></tr>' +
        '<tr><th>Mode</th><td>' + esc(MODE_LABEL[v.mode]) + (v.meetUrl ? ' · ' + esc(v.meetUrl) : '') + '</td></tr><tr><th>Sessions</th><td>' + esc(v.sessionsTarget) + (v.capacity ? ' · ' + esc(v.capacity) + ' seats' : '') + '</td></tr>' +
        '<tr><th>Students</th><td>' + allStudents().length + '</td></tr></table>' +
        '<div class="s180-form" style="margin-top:10px"><label class="s180-wide">Batch code (suggested; you can change it)<input class="s180-in" data-w="code" value="' + esc(v.code) + '"></label></div>' +
        (v.facultyEmail ? '<div class="s180-info">Students without a Main Faculty get this faculty, and their open “Assign Main Trainer” task closes.</div>' : '');
    }
    var foot = '<div class="s180-foot">' + (w.step > 0 ? '<button type="button" class="s180-btn" data-wb>← Back</button>' : '') + '<span class="s180-grow ' + (w.err ? 's180-err' : 's180-ok') + '">' + esc(w.err || w.done || '') + '</span>' +
      (w.step < 5 ? '<button type="button" class="s180-btn s180-pri" data-wn>Next →</button>' : '<button type="button" class="s180-btn s180-go" data-wc' + (w.busy ? ' disabled' : '') + '>✓ Create batch</button>') + '</div>';
    shell(steps + body + foot, '＋ New Batch');
    qa('[data-w]').forEach(function (el) { el.oninput = el.onchange = function () { v[el.getAttribute('data-w')] = el.value; if (el.getAttribute('data-w') === 'code') w.codeAuto = false; }; });
    qa('[data-wp]').forEach(function (el) { el.onclick = function () { v.pattern = el.getAttribute('data-wp'); paintWizard(); }; });
    qa('[data-wm]').forEach(function (el) { el.onclick = function () { v.mode = el.getAttribute('data-wm'); paintWizard(); }; });
    qa('[data-wst]').forEach(function (el) { el.onchange = function () { var id = el.getAttribute('data-wst'); var i = v.students.indexOf(id); if (el.checked && i < 0) v.students.push(id); if (!el.checked && i >= 0) v.students.splice(i, 1); var c = q('.s180-filters .s180-chip'); if (c) c.textContent = v.students.length + ' chosen'; }; });
    var ws = q('[data-ws]'); if (ws) ws.oninput = function () { w.sq = ws.value; clearTimeout(B.wt); B.wt = setTimeout(function () { paintWizard(); var n = q('[data-ws]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
    var wp = q('[data-wpaste]'); if (wp) wp.oninput = function () { w.paste = wp.value; };
    var wb = q('[data-wb]'); if (wb) wb.onclick = function () { w.err = ''; w.step--; paintWizard(); };
    var wn = q('[data-wn]'); if (wn) wn.onclick = function () { next(); };
    var wc = q('[data-wc]'); if (wc) wc.onclick = function () { create(); };
  }
  function allStudents() {
    var w = B.wiz; var ids = w.v.students.slice();
    String(w.paste || '').split(/[\s,;]+/).map(function (x) { return x.trim().toUpperCase(); }).filter(Boolean).forEach(function (x) { if (ids.indexOf(x) < 0) ids.push(x); });
    return ids;
  }
  function next() {
    var w = B.wiz; var v = w.v; w.err = '';
    if (w.step === 0 && !v.branch) w.err = 'Choose a branch.';
    if (w.step === 1 && !String(v.courseName).trim()) w.err = 'Choose or type the course.';
    if (w.step === 3) {
      if (!v.startTime) w.err = 'Add a start time.';
      else if (v.endTime && v.endTime <= v.startTime) w.err = 'End time is before the start time.';
      else if (!v.startDate) w.err = 'Add a start date.';
      else if (v.endDate && v.endDate < v.startDate) w.err = 'End date is before the start date.';
      else if (v.mode !== 'CLASSROOM' && v.meetUrl && !/^https:\/\//i.test(v.meetUrl)) w.err = 'The class link must start with https://';
    }
    if (w.err) return paintWizard();
    w.step++;
    if (w.step === 1 || w.step === 2 || w.step === 4 || w.step === 5) { shell('<div class="s180-pad s180-muted">Loading…</div>', '＋ New Batch'); return loadOptions(paintWizard); }
    paintWizard();
  }
  function create() {
    var w = B.wiz; var v = w.v; if (w.busy) return;
    w.busy = true; w.err = ''; paintWizard();
    var body = { branch: v.branch, courseName: v.courseName, moduleSubject: v.moduleSubject, facultyEmail: v.facultyEmail, pattern: v.pattern, startTime: v.startTime, endTime: v.endTime,
      startDate: v.startDate, endDate: v.endDate, mode: v.mode, meetUrl: v.mode === 'CLASSROOM' ? '' : v.meetUrl, sessionsTarget: v.sessionsTarget, capacity: v.capacity, code: v.code, students: allStudents() };
    api('POST', '/api/v12180/batches', body).then(function (r) {
      w.busy = false;
      if (!r.ok) { w.err = r.error || 'Could not create the batch.'; return paintWizard(); }
      B.msg = '✓ Batch ' + r.batch.code + ' created' + (r.mainFacultyFilled ? ' · Main Faculty filled for ' + r.mainFacultyFilled : '') + (r.tasksClosed ? ' · ' + r.tasksClosed + ' trainer task(s) closed' : '') + ((r.warnings || []).length ? ' · ' + r.warnings.join(' ') : '');
      B.unb = null; B.view = B.back || 'list'; B.f.status = 'ACTIVE'; load().then(function () { flash(B.msg); });
    });
  }
  function flash(t) { var box = document.getElementById('s180Sheet'); if (!box || !t) return; var d = document.createElement('div'); d.className = 's180-info'; d.textContent = t; var h = box.querySelector('.s180-h'); if (h) h.insertAdjacentElement('afterend', d); }

  // ------------------------------------------------------------------ edit details / timing
  function paintEdit() {
    var b = B.batch; var j = B.data || {}; var pats = j.patterns || {};
    if (!B.editOpt || B.editOpt.branch !== b.branch) {
      shell('<div class="s180-pad s180-muted">Loading…</div>', '✏️ Edit ' + b.code);
      return api('GET', '/api/v12180/batches/options?branch=' + encodeURIComponent(b.branch)).then(function (o) { B.editOpt = o.ok ? o : { faculty: [] }; B.editOpt.branch = b.branch; paintEdit(); });
    }
    var fac = B.editOpt.faculty || [];
    var html = '<div class="s180-form"><label class="s180-wide">Course<input class="s180-in" data-e="courseName" value="' + esc(b.courseName) + '"></label>' +
      '<label class="s180-wide">Module / subject<input class="s180-in" data-e="moduleSubject" value="' + esc(b.moduleSubject) + '"></label>' +
      '<label class="s180-wide">Faculty<select class="s180-in" data-e="facultyEmail"><option value="">' + esc(b.facultyEmail ? 'Keep current' : (b.facultyName || 'No faculty yet')) + '</option>' + fac.map(function (f) { return '<option value="' + esc(f.email) + '"' + (b.facultyEmail === f.email ? ' selected' : '') + '>' + esc(f.name || f.email.split('@')[0]) + (f.here ? ' · this branch' : '') + '</option>'; }).join('') + '</select></label>' +
      '<label>Days<select class="s180-in" data-e="pattern">' + Object.keys(pats).map(function (p) { return '<option value="' + p + '"' + (b.pattern === p ? ' selected' : '') + '>' + esc(pats[p]) + '</option>'; }).join('') + '</select></label>' +
      '<label>Mode<select class="s180-in" data-e="mode">' + ['CLASSROOM', 'ONLINE', 'HYBRID'].map(function (m) { return '<option value="' + m + '"' + (b.mode === m ? ' selected' : '') + '>' + MODE_LABEL[m] + '</option>'; }).join('') + '</select></label>' +
      '<label>Start time<input class="s180-in" type="time" data-e="startTime" value="' + esc(b.startTime) + '"></label><label>End time<input class="s180-in" type="time" data-e="endTime" value="' + esc(b.endTime) + '"></label>' +
      '<label>Start date<input class="s180-in" type="date" data-e="startDate" value="' + esc(b.startDate) + '"></label><label>End date<input class="s180-in" type="date" data-e="endDate" value="' + esc(b.endDate) + '"></label>' +
      '<label class="s180-wide">Class link<input class="s180-in" data-e="meetUrl" value="' + esc(b.meetUrl) + '" placeholder="https://…"></label>' +
      '<label>Sessions planned<input class="s180-in" type="number" min="1" max="500" data-e="sessionsTarget" value="' + esc(b.sessionsTarget) + '"></label><label>Seats<input class="s180-in" type="number" min="1" max="200" data-e="capacity" value="' + esc(b.capacity || '') + '"></label>' +
      '<label class="s180-wide">Notes<textarea class="s180-in" data-e="notes">' + esc(b.notes) + '</textarea></label></div>' +
      '<div class="s180-foot"><span class="s180-grow" data-e-msg>' + esc(B.msg) + '</span>' + (B.closeAsk ? '<span class="s180-err">Close this batch for good?</span><button type="button" class="s180-btn" data-e-noclose>No</button><button type="button" class="s180-btn s180-warnb" data-e-close2>Yes, close it</button>' : '<button type="button" class="s180-btn s180-warnb" data-e-close>🏁 Close batch</button>') +
      '<button type="button" class="s180-btn s180-go" data-e-save>✓ Save changes</button></div>';
    shell(html, '✏️ Edit ' + b.code);
    var changes = {};
    qa('[data-e]').forEach(function (el) { el.oninput = el.onchange = function () { changes[el.getAttribute('data-e')] = el.value; }; });
    q('[data-e-save]').onclick = function (ev) {
      var keys = Object.keys(changes); if (!keys.length) { setMsg('[data-e-msg]', 'Nothing changed.', true); return; }
      ev.target.disabled = true;
      api('PATCH', '/api/v12180/batches/' + encodeURIComponent(b.batchId), changes).then(function (r) {
        ev.target.disabled = false;
        if (!r.ok) return setMsg('[data-e-msg]', r.error || 'Could not save.', true);
        B.msg = '✓ Saved ' + r.batch.code + ((r.warnings || []).length ? ' · ' + r.warnings.join(' ') : ''); B.view = B.back || 'list'; load().then(function () { flash(B.msg); });
      });
    };
    var c1 = q('[data-e-close]'); if (c1) c1.onclick = function () { B.closeAsk = true; paintEdit(); };
    var c0 = q('[data-e-noclose]'); if (c0) c0.onclick = function () { B.closeAsk = false; paintEdit(); };
    var c2 = q('[data-e-close2]'); if (c2) c2.onclick = function () {
      c2.disabled = true; B.closeAsk = false;
      api('POST', '/api/v12180/batches/' + encodeURIComponent(b.batchId) + '/close', {}).then(function (r) {
        if (!r.ok) { c2.disabled = false; return setMsg('[data-e-msg]', r.error || 'Could not close.', true); }
        var cert = (r.certificates || []).map(function (c) { return c.enrollmentId + ': ' + c.certificate; }).join(' · ');
        B.msg = '✓ ' + r.batch.code + ' closed as ' + r.status + '. ' + (r.note || '') + (cert ? ' Certificates — ' + cert : ''); B.view = B.back || 'list'; load().then(function () { flash(B.msg); });
      });
    };
  }
  function setMsg(sel, t, bad) { var el = q(sel); if (el) { el.textContent = t; el.className = 's180-grow ' + (bad ? 's180-err' : 's180-ok'); } }

  // ------------------------------------------------------------------ roll-call
  function loadRollcall() {
    shell('<div class="s180-pad s180-muted">Loading roll-call…</div>', '✅ Roll-call · ' + B.batch.code);
    return api('GET', '/api/v12180/batches/' + encodeURIComponent(B.batch.batchId) + '/rollcall?date=' + encodeURIComponent(B.rc.date)).then(function (r) {
      if (!r.ok) { shell('<div class="s180-pad s180-err">' + esc(r.error || 'Could not open the roll-call.') + '</div>', '✅ Roll-call · ' + B.batch.code); return; }
      B.rc.data = r; B.rc.marks = {}; B.rc.remarks = {};
      r.students.forEach(function (s) { B.rc.marks[s.enrollmentId] = s.mark || ''; B.rc.remarks[s.enrollmentId] = s.remark || ''; });
      B.rc.topic = r.diary ? r.diary.topic : ''; B.rc.homework = r.diary ? (r.diary.homework_url || '') : ''; B.rc.reason = '';
      paintRollcall();
    });
  }
  function paintRollcall() {
    var rc = B.rc; var r = rc.data; if (!r) return loadRollcall();
    var low = (B.data && B.data.lowAttendancePct) || 75;
    var locked = !r.canMark;
    var html = '<div class="s180-filters"><input class="s180-in" type="date" data-rc-date max="' + esc(r.today) + '" value="' + esc(rc.date) + '" style="flex:0 1 180px">' +
      '<span class="s180-muted" style="align-self:center">' + esc(r.batch.courseName) + ' · ' + esc(r.batch.facultyName || '') + ' · ' + r.students.length + ' students</span><span class="s180-grow"></span>' +
      (!locked ? '<button type="button" class="s180-btn s180-go" data-rc-all>✓ Mark All Present</button>' : '') + '</div>';
    if (r.backdatedDays > 3) html += '<div class="s180-note">This roll-call is ' + r.backdatedDays + ' days old. It is allowed, and will show as late-entered to the sub-admins.</div>';
    if (locked) html += '<div class="s180-note">This day is already marked. Only the branch manager can correct older roll-calls (with a reason) — from 📜 History.</div>';
    html += '<div class="s180-card" style="padding:0">' + (r.students.length ? r.students.map(function (s) {
      var m = rc.marks[s.enrollmentId] || '';
      return '<div class="s180-rc"><div class="s180-name"><b>' + esc(s.name || s.enrollmentId) + '</b> <span class="s180-muted">' + esc(s.enrollmentId) + '</span>' +
        (s.state !== 'ACTIVE' ? ' <span class="s180-chip s180-chip--s">' + esc(s.state) + '</span>' : '') +
        '<div class="s180-muted">' + (s.attendancePct != null ? s.attendancePct + '% · ' : '') + (s.lastAttended ? 'last came ' + esc(s.lastAttended) : 'no class yet') +
        (s.irregular ? ' <span class="s180-chip s180-chip--r">Irregular Attendance</span>' : '') + (s.lowAttendance ? ' <span class="s180-chip s180-chip--a">Below ' + low + '%</span>' : '') +
        (s.whatsApp ? ' <a href="' + esc(s.whatsApp) + '" target="_blank" rel="noopener" class="s180-chip s180-chip--g" style="text-decoration:none">WhatsApp</a>' : '') + '</div></div>' +
        '<span class="s180-seg">' + ['P', 'A', 'L'].map(function (x) { return '<button type="button" data-rc-m="' + x + '" data-rc-id="' + esc(s.enrollmentId) + '" class="' + (m === x ? 'on-' + x : '') + '"' + (locked ? ' disabled' : '') + ' aria-label="' + ({ P: 'Present', A: 'Absent', L: 'Late' })[x] + '">' + x + '</button>'; }).join('') + '</span>' +
        '<input class="s180-in" data-rc-rem="' + esc(s.enrollmentId) + '" placeholder="Remark (optional)" value="' + esc(rc.remarks[s.enrollmentId] || '') + '"' + (locked ? ' disabled' : '') + '></div>';
    }).join('') : '<div class="s180-pad s180-muted">No student in this batch yet. Add students from 👥 Students.</div>') + '</div>';
    html += '<div class="s180-form" style="margin-top:10px"><label class="s180-wide">Topic covered today (required)<input class="s180-in" data-rc-topic value="' + esc(rc.topic) + '"' + (locked ? ' disabled' : '') + ' placeholder="e.g. VLOOKUP and pivot tables"></label>' +
      '<label class="s180-wide">Homework link (optional)<input class="s180-in" data-rc-hw value="' + esc(rc.homework) + '"' + (locked ? ' disabled' : '') + ' placeholder="https://…"></label>' +
      (r.needsReason && !locked ? '<label class="s180-wide">Why are you changing this day? (required for a change)<input class="s180-in" data-rc-reason value="' + esc(rc.reason) + '"></label>' : '') + '</div>';
    var n = r.students.length; var marked = r.students.filter(function (s) { return rc.marks[s.enrollmentId]; }).length;
    html += '<div class="s180-foot"><span class="s180-grow" data-rc-msg>' + marked + ' / ' + n + ' marked</span>' + (!locked && n ? '<button type="button" class="s180-btn s180-go" data-rc-save>✓ Save roll-call</button>' : '') + '</div>';
    shell(html, '✅ Roll-call · ' + r.batch.code);
    var d = q('[data-rc-date]'); if (d) d.onchange = function () { if (d.value) { rc.date = d.value; loadRollcall(); } };
    var all = q('[data-rc-all]'); if (all) all.onclick = function () { r.students.forEach(function (s) { if (s.state === 'ACTIVE') rc.marks[s.enrollmentId] = 'P'; }); paintRollcall(); };
    qa('[data-rc-m]').forEach(function (el) { el.onclick = function () { rc.marks[el.getAttribute('data-rc-id')] = el.getAttribute('data-rc-m'); paintRollcall(); }; });
    qa('[data-rc-rem]').forEach(function (el) { el.oninput = function () { rc.remarks[el.getAttribute('data-rc-rem')] = el.value; }; });
    var t = q('[data-rc-topic]'); if (t) t.oninput = function () { rc.topic = t.value; };
    var h = q('[data-rc-hw]'); if (h) h.oninput = function () { rc.homework = h.value; };
    var rs = q('[data-rc-reason]'); if (rs) rs.oninput = function () { rc.reason = rs.value; };
    var sv = q('[data-rc-save]'); if (sv) sv.onclick = function () {
      var marks = Object.keys(rc.marks).filter(function (k) { return rc.marks[k]; }).map(function (k) { return { enrollmentId: k, status: rc.marks[k], remark: rc.remarks[k] || '' }; });
      if (!marks.length) return setMsg('[data-rc-msg]', 'Mark at least one student.', true);
      if (!String(rc.topic || '').trim()) return setMsg('[data-rc-msg]', 'Write the topic covered today.', true);
      sv.disabled = true;
      api('PUT', '/api/v12180/batches/' + encodeURIComponent(r.batch.batchId) + '/rollcall', { date: rc.date, marks: marks, topic: rc.topic, homeworkUrl: rc.homework, reason: rc.reason }).then(function (x) {
        sv.disabled = false;
        if (!x.ok) return setMsg('[data-rc-msg]', x.error || 'Could not save.', true);
        B.msg = '✓ Roll-call saved for ' + x.date + ' (' + x.saved + ' students' + (x.changed ? ', ' + x.changed + ' changed' : '') + ')' + (x.irregularNew ? ' · ' + x.irregularNew + ' irregular student(s) sent to the counselor' : '') + (x.flaggedForSubAdmins ? ' · late entry noted' : '');
        B.view = B.back || 'list'; load().then(function () { flash(B.msg); });
      });
    };
  }

  // ------------------------------------------------------------------ students of a batch
  function paintStudents() {
    var b = B.batch; var caps = (B.data && B.data.caps) || {}; var open = b.status === 'ACTIVE' || b.status === 'PAUSED';
    var others = ((B.data && B.data.batches) || []).filter(function (x) { return x.batchId !== b.batchId && x.branch === b.branch && x.status === 'ACTIVE'; });
    var st = b.studentStatus || {};
    var html = '<div class="s180-muted" style="margin-bottom:8px">' + esc(b.courseName) + ' · ' + esc(b.branch) + ' · ' + b.enrolledCount + ' in class</div>';
    html += '<div class="s180-card" style="padding:0">' + (b.students.length ? b.students.map(function (e) {
      var s = (st[e] && st[e].status) || 'ACTIVE';
      return '<div class="s180-rc"><div class="s180-name"><b>' + esc(e) + '</b> <span class="s180-chip ' + (s === 'ACTIVE' ? 's180-chip--g' : 's180-chip--s') + '">' + esc(s) + '</span>' + (st[e] && st[e].to ? ' <span class="s180-muted">→ ' + esc(st[e].to) + '</span>' : '') + '</div>' +
        (caps.edit && open && s !== 'TRANSFERRED' ? (s === 'PAUSED' ? '<button type="button" class="s180-btn" data-st-a="RESUME" data-st-id="' + esc(e) + '">▶ Resume</button>' : s === 'ACTIVE' ? '<button type="button" class="s180-btn" data-st-a="PAUSE" data-st-id="' + esc(e) + '">⏸ Pause</button>' : '') +
          (s !== 'COMPLETED' ? '<button type="button" class="s180-btn" data-st-a="COMPLETE" data-st-id="' + esc(e) + '">🏁 Completed</button>' : '') +
          (others.length ? '<select class="s180-in" data-st-to="' + esc(e) + '" style="flex:0 1 200px"><option value="">Move to batch…</option>' + others.map(function (o) { return '<option value="' + esc(o.batchId) + '">' + esc(o.code) + ' · ' + esc(o.startTime) + '</option>'; }).join('') + '</select>' : '') : '') + '</div>';
    }).join('') : '<div class="s180-pad s180-muted">No student yet.</div>') + '</div>';
    if (caps.edit && open) html += '<div class="s180-sec">Add students</div><div class="s180-filters"><input class="s180-in" data-st-add placeholder="Student IDs, comma separated"><button type="button" class="s180-btn s180-pri" data-st-addgo>＋ Add</button></div>' +
      '<div class="s180-muted">Tip: 🧩 Unbatched students lists everyone of your branches who has no batch yet.</div>';
    html += '<div class="s180-foot"><span class="s180-grow" data-st-msg>' + esc(B.msg) + '</span></div>';
    shell(html, '👥 Students · ' + b.code);
    var send = function (body) {
      setMsg('[data-st-msg]', 'Saving…');
      return api('POST', '/api/v12180/batches/' + encodeURIComponent(b.batchId) + '/students', body).then(function (r) {
        if (!r.ok) return setMsg('[data-st-msg]', r.error || 'Could not save.', true);
        B.batch = r.batch; var i = (B.data.batches || []).map(function (x) { return x.batchId; }).indexOf(b.batchId); if (i >= 0) B.data.batches[i] = Object.assign(B.data.batches[i], r.batch);
        B.msg = '✓ Saved' + (r.mainFacultyFilled ? ' · Main Faculty filled for ' + r.mainFacultyFilled : '') + (r.tasksClosed ? ' · ' + r.tasksClosed + ' trainer task(s) closed' : ''); B.unb = null; paintStudents(); B.msg = '';
      });
    };
    qa('[data-st-a]').forEach(function (el) { el.onclick = function () { el.disabled = true; send({ action: el.getAttribute('data-st-a'), students: [el.getAttribute('data-st-id')] }); }; });
    qa('[data-st-to]').forEach(function (el) { el.onchange = function () { if (el.value) send({ action: 'TRANSFER', students: [el.getAttribute('data-st-to')], toBatchId: el.value }); }; });
    var ag = q('[data-st-addgo]'); if (ag) ag.onclick = function () { var ids = String(q('[data-st-add]').value || '').split(/[\s,;]+/).filter(Boolean); if (!ids.length) return setMsg('[data-st-msg]', 'Type at least one student ID.', true); send({ action: 'ADD', students: ids }); };
  }

  // ------------------------------------------------------------------ history + corrections + audit
  function paintHistory() {
    var b = B.batch;
    if (!B.hist || B.hist.batchId !== b.batchId) {
      shell('<div class="s180-pad s180-muted">Loading history…</div>', '📜 History · ' + b.code);
      return api('GET', '/api/v12180/batches/' + encodeURIComponent(b.batchId) + '/history').then(function (r) {
        if (!r.ok) { shell('<div class="s180-pad s180-err">' + esc(r.error || 'Could not load the history.') + '</div>', '📜 History · ' + b.code); return; }
        B.hist = r; B.hist.batchId = b.batchId; paintHistory();
      });
    }
    var h = B.hist;
    var dates = []; var byDate = {};
    h.attendance.forEach(function (a) { if (!byDate[a.date]) { byDate[a.date] = {}; dates.push(a.date); } byDate[a.date][a.enrollmentId] = a; });
    dates = dates.slice(0, 31);
    var studs = b.students;
    var html = '';
    if (h.canCorrect) html += '<div class="s180-card"><b>Correct a mark</b><div class="s180-muted">Any day. A reason is required; the change shows in the list below.</div><div class="s180-filters" style="margin-top:6px">' +
      '<select class="s180-in" data-hc="enrollmentId"><option value="">Student</option>' + studs.map(function (e) { return '<option>' + esc(e) + '</option>'; }).join('') + '</select>' +
      '<input class="s180-in" type="date" data-hc="date" max="' + esc(todayIst()) + '"><select class="s180-in" data-hc="status"><option value="">Mark</option><option value="P">P — Present</option><option value="A">A — Absent</option><option value="L">L — Late</option></select>' +
      '<input class="s180-in" data-hc="reason" placeholder="Reason (required)" style="flex:2 1 220px"><button type="button" class="s180-btn s180-pri" data-hc-go>Save correction</button></div><div data-hc-msg></div></div>';
    html += '<div class="s180-sec">Attendance (latest ' + dates.length + ' class days)</div>';
    html += dates.length ? '<div class="s180-scroll"><table class="s180-tbl"><tr><th>Student</th>' + dates.map(function (d) { return '<th>' + esc(d.slice(5)) + '</th>'; }).join('') + '</tr>' +
      studs.map(function (e) { return '<tr><td>' + esc(e) + '</td>' + dates.map(function (d) { var a = byDate[d][e]; return '<td title="' + esc(a ? (a.remark || '') + ' · by ' + a.changedBy : '') + '">' + (a ? '<b style="color:' + ({ P: '#166534', A: '#b91c1c', L: '#92400e' })[a.status] + '">' + a.status + '</b>' : '·') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' : '<div class="s180-card s180-muted">No roll-call yet.</div>';
    html += '<div class="s180-sec">Class diary</div>' + (h.diary.length ? '<div class="s180-scroll"><table class="s180-tbl"><tr><th>Day</th><th>Topic</th><th>P / A / L</th><th>Homework</th><th>By</th></tr>' +
      h.diary.map(function (d) { return '<tr><td>' + esc(d.date) + (d.flagged ? ' <span class="s180-chip s180-chip--a">late entry</span>' : '') + '</td><td>' + esc(d.topic) + '</td><td>' + d.present_count + ' / ' + d.absent_count + ' / ' + d.late_count + '</td><td>' + (d.homework_url ? '<a href="' + esc(d.homework_url) + '" target="_blank" rel="noopener">link</a>' : '') + '</td><td>' + esc(d.marked_by) + '</td></tr>'; }).join('') + '</table></div>' : '<div class="s180-card s180-muted">No diary yet.</div>');
    html += '<div class="s180-sec">Who changed what</div>' + (h.audit.length ? '<div class="s180-scroll"><table class="s180-tbl"><tr><th>When</th><th>What</th><th>Student / day</th><th>From → To</th><th>Reason</th><th>By</th></tr>' +
      h.audit.map(function (a) { return '<tr><td>' + esc(String(a.at).replace('T', ' ').slice(0, 16)) + '</td><td>' + esc(a.action.replace(/_/g, ' ').toLowerCase()) + '</td><td>' + esc(a.student) + (a.date ? ' · ' + esc(a.date) : '') + '</td><td>' + esc(String(a.from).slice(0, 60)) + (a.to ? ' → ' + esc(String(a.to).slice(0, 80)) : '') + '</td><td>' + esc(a.reason) + '</td><td>' + esc(a.by) + (a.role ? ' (' + esc(a.role) + ')' : '') + '</td></tr>'; }).join('') + '</table></div>' : '<div class="s180-card s180-muted">No change yet.</div>');
    shell(html, '📜 History · ' + b.code);
    var go = q('[data-hc-go]'); if (go) go.onclick = function () {
      var body = {}; qa('[data-hc]').forEach(function (el) { body[el.getAttribute('data-hc')] = el.value; });
      var m = q('[data-hc-msg]');
      if (!body.enrollmentId || !body.date || !body.status) { m.className = 's180-err'; m.textContent = 'Choose the student, the day and the mark.'; return; }
      if (!String(body.reason || '').trim()) { m.className = 's180-err'; m.textContent = 'Write the reason.'; return; }
      go.disabled = true;
      api('POST', '/api/v12180/batches/' + encodeURIComponent(b.batchId) + '/attendance/correct', body).then(function (r) {
        go.disabled = false;
        if (!r.ok) { m.className = 's180-err'; m.textContent = r.error || 'Could not save.'; return; }
        B.hist = null; paintHistory(); setTimeout(function () { flash('✓ Corrected ' + r.corrected.enrollmentId + ' on ' + r.corrected.date + ': ' + (r.corrected.from || 'not marked') + ' → ' + r.corrected.to); }, 400);
      });
    };
  }

  // ------------------------------------------------------------------ unbatched students → assign
  function paintUnbatched() {
    if (!B.unb) { shell('<div class="s180-pad s180-muted">Loading…</div>', '🧩 Unbatched students'); return api('GET', '/api/v12180/batches/unbatched').then(function (u) { B.unb = u.ok ? u : { count: 0, students: [], error: u.error }; paintUnbatched(); }); }
    var u = B.unb; var sel = B.unbSel;
    var list = (u.students || []).filter(function (s) { return !B.uq || (s.enrollmentId + ' ' + s.name + ' ' + s.course + ' ' + s.branch).toLowerCase().indexOf(B.uq.toLowerCase()) >= 0; });
    var chosen = Object.keys(sel).filter(function (k) { return sel[k]; });
    var br = chosen.length ? ((u.students || []).filter(function (s) { return s.enrollmentId === chosen[0]; })[0] || {}).branch : '';
    var batches = ((B.data && B.data.batches) || []).filter(function (b) { return b.status === 'ACTIVE' && (!br || b.branch === br); });
    var html = (u.error ? '<div class="s180-err">' + esc(u.error) + '</div>' : '') +
      '<div class="s180-muted" style="margin-bottom:6px">Active students of your branches, admitted in the last 12 months, not finished, with no batch.</div>' +
      '<div class="s180-filters"><input class="s180-in" data-u-q placeholder="Search name, ID, course, branch" value="' + esc(B.uq || '') + '"><span class="s180-chip">' + list.length + ' shown · ' + chosen.length + ' chosen</span></div>' +
      '<div class="s180-list">' + (list.length ? list.slice(0, 400).map(function (s) {
        return '<label class="s180-li"><input type="checkbox" data-u-id="' + esc(s.enrollmentId) + '"' + (sel[s.enrollmentId] ? ' checked' : '') + (br && s.branch !== br ? ' disabled' : '') + '><span class="s180-grow"><b>' + esc(s.name) + '</b> · ' + esc(s.enrollmentId) + '<br><span class="s180-muted">' + esc(s.course || '') + ' · ' + esc(s.branch || '') + (s.admissionDate ? ' · joined ' + esc(s.admissionDate) : '') + '</span></span>' +
          (s.fee && s.fee.amber ? '<span class="s180-chip s180-chip--a" title="Advisory only — never blocks">Fee low</span>' : '') + '</label>';
      }).join('') : '<div class="s180-pad s180-muted">Every active student of your branches is in a batch.</div>') + '</div>' +
      '<div class="s180-foot"><select class="s180-in" data-u-batch style="flex:1 1 220px"' + (chosen.length ? '' : ' disabled') + '><option value="">' + (chosen.length ? 'Choose the batch (' + esc(br) + ')' : 'Tick students first') + '</option>' + batches.map(function (b) { return '<option value="' + esc(b.batchId) + '">' + esc(b.code) + ' · ' + esc(b.courseName) + ' · ' + esc(b.startTime) + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="s180-btn s180-go" data-u-go' + (chosen.length ? '' : ' disabled') + '>Assign to Batch</button><span data-u-msg></span></div>';
    shell(html, '🧩 Unbatched students');
    var uq = q('[data-u-q]'); if (uq) uq.oninput = function () { B.uq = uq.value; clearTimeout(B.ut); B.ut = setTimeout(function () { paintUnbatched(); var n = q('[data-u-q]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
    qa('[data-u-id]').forEach(function (el) { el.onchange = function () { sel[el.getAttribute('data-u-id')] = el.checked; paintUnbatched(); }; });
    var go = q('[data-u-go]'); if (go) go.onclick = function () {
      var bid = q('[data-u-batch]').value; var m = q('[data-u-msg]');
      if (!bid) { m.className = 's180-err'; m.textContent = 'Choose the batch.'; return; }
      go.disabled = true;
      api('POST', '/api/v12180/batches/assign', { batchId: bid, students: chosen }).then(function (r) {
        go.disabled = false;
        if (!r.ok) { m.className = 's180-err'; m.textContent = r.error || 'Could not assign.'; return; }
        B.unbSel = {}; B.unb = null; B.msg = '✓ ' + chosen.length + ' student(s) added to ' + r.batch.code + (r.mainFacultyFilled ? ' · Main Faculty filled for ' + r.mainFacultyFilled : '') + (r.tasksClosed ? ' · ' + r.tasksClosed + ' trainer task(s) closed' : '');
        load().then(function () { B.view = 'unbatched'; paint(); setTimeout(function () { flash(B.msg); }, 300); });
      });
    };
  }

  // ------------------------------------------------------------------ loop
  var lastTick = 0;
  function tick() {
    if (!signedIn()) { var p = document.getElementById('s180Pin'); if (p) p.remove(); if (B.on) closeTab(); B.known = false; B.has = false; B.tried = 0; B.unb = null; return; }
    var now = Date.now(); if (now - lastTick < 900) return; lastTick = now;
    refreshMeta();
    try { pin(); link(); } catch (_e) { /* ignore */ }
    if (B.on && !document.getElementById('s180Sheet')) { B.on = false; window.removeEventListener('keydown', onKey, true); if (B.unhook) document.removeEventListener('click', B.unhook, true); pin(); }
  }
  setInterval(tick, 1000);
  window.SamyakV12180 = { VER: VER, openTab: openTab, closeTab: closeTab, _state: B };
})();
