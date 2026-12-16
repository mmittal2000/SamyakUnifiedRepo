/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.60 (Gate 179) — client UX
 *  1. Right-edge oval Smart Filter pill (royal-blue / indigo, active-count badge) — shown ONLY on screens with
 *     filterable data (Franchise Leads, Student Leads, Students, Tickets, Tasks, Partners, Fees, HR / Attendance,
 *     Activity & AI Pulse) and only for modules the server says this viewer may use (/api/v12160/status).
 *  2. Non-blocking right slide-in drawer (no backdrop, the page stays clickable) whose facets adapt to the module +
 *     RBAC: cockpit modules drive the v12.1.46 cockpit (100 % server-side PostgreSQL); Tickets / Tasks / Partners /
 *     Fees / HR list server-side results inside the drawer. Saved Functional Views: presets + Save / Delete (PG).
 *  3. Student walk-in strip can never leak onto Franchise (guard on top of the v970 active-panel fix).
 *  4. Semantic colour pills on Tickets / Tasks / Approvals rows (OVERDUE crimson · ON_TRACK emerald · OPEN amber …),
 *     fixed-column alignment for unified-row tables, edge-to-edge stage on data screens.
 *  5. 🛰 Activity & AI Pulse quick icon in the header (obeys the I / We lens).
 * Zero window.prompt / confirm / alert. Zero modal backdrops.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk160Ux) return;
  window.__smyk160Ux = true;

  var ST = { status: null, module: '', open: false, facets: null, draft: {}, rows: null, page: 1, views: null, msg: '', err: false, loading: false };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(method, url, body) {
    var h = { 'Content-Type': 'application/json' };
    if (window.__smykViewAsEmail) h['X-Samyak-User'] = window.__smykViewAsEmail;
    return fetch(url, { method: method, credentials: 'include', cache: 'no-store', headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return Object.assign({ httpStatus: r.status }, d || { ok: false, error: 'HTTP ' + r.status }); }); })
      .catch(function () { return { ok: false, httpStatus: 0, error: 'Network error' }; });
  }
  function cockpit() { return window.SamyakCockpitV12160 || null; }
  function pulse() { return window.SamyakPulseV12160 || null; }
  function tab() { return String((window.STATE && window.STATE.activeTab) || '').toUpperCase(); }

  // ------------------------------------------------------------------ module detection ----
  var LABELS = { franchise: '🏢 Franchise Leads', student_leads: '🔥 Student Leads', students: '🎓 Students', tickets: '🎫 Tickets', tasks: '✅ Tasks', partners: '🤝 Partners', fees: '💰 Fees / Receipts', attendance: '🕒 HR / Attendance', activity: '🛰 Activity & AI Pulse' };
  function detectModule() {
    if (pulse()) return 'activity';
    var host = document.getElementById('smyk12146Cockpit');
    var kind = host && host.getAttribute('data-kind');
    if (kind === 'franchise') return 'franchise';
    if (kind === 'retail') return 'student_leads';
    if (kind === 'students') return 'students';
    var t = tab();
    if (!t) return '';
    if (/TICKET|HELPDESK/.test(t)) return 'tickets';
    if (t === 'TASKS' || t === 'MY_ACTIONS' || t === 'PROJECTS') return 'tasks';
    if (/PARTNER/.test(t)) return 'partners';
    if (t === 'ACCOUNTS' || t === 'HISAB' || /FEE/.test(t)) return 'fees';
    if (t === 'HR' || t === 'PULSE' || /ATTEND/.test(t)) return 'attendance';
    return '';
  }
  function allowed(mod) {
    if (!mod) return false;
    var list = (ST.status && ST.status.smartFilter && ST.status.smartFilter.modules) || null;
    if (!list) return mod === 'activity';
    return list.some(function (m) { return m.id === mod; });
  }

  // ------------------------------------------------------------------ pill ----
  function pillEl() {
    var p = document.getElementById('smyk160FilterPill');
    if (p) return p;
    p = document.createElement('button');
    p.type = 'button'; p.id = 'smyk160FilterPill';
    p.setAttribute('aria-label', 'Smart Filter');
    p.innerHTML = '<span class="ico" aria-hidden="true">⚲</span><span class="t">Filter</span><span class="badge" hidden>0</span>';
    p.addEventListener('click', function () { if (ST.open) closeDrawer(); else openDrawer(); });
    document.body.appendChild(p);
    return p;
  }
  function activeCount() {
    if (ST.module === 'franchise' || ST.module === 'students' || ST.module === 'student_leads') { var c = cockpit(); return c ? Number(c.activeCount() || 0) : 0; }
    if (ST.module === 'activity') { var pp = pulse(); return pp && pp.activeCount ? Number(pp.activeCount() || 0) : 0; }
    var d = ST.applied || {}; var n = 0;
    Object.keys(d).forEach(function (k) { var v = d[k]; if (Array.isArray(v) ? v.length : (v != null && String(v) !== '')) n++; });
    return n;
  }
  function paintPill() {
    var p = pillEl();
    var show = Boolean(ST.module) && allowed(ST.module);
    p.classList.toggle('show', show);
    document.documentElement.setAttribute('data-smyk160-data', show ? '1' : '0');
    var n = activeCount();
    var b = p.querySelector('.badge');
    b.hidden = !n; b.textContent = String(n);
    p.title = show ? ('Smart Filter · ' + (LABELS[ST.module] || '') + (n ? ' · ' + n + ' active' : '')) : '';
    if (!show && ST.open) closeDrawer();
  }

  // ------------------------------------------------------------------ drawer ----
  function drawerEl() {
    var d = document.getElementById('smyk160Drawer');
    if (d) return d;
    d = document.createElement('aside');
    d.id = 'smyk160Drawer'; d.setAttribute('aria-label', 'Smart Filter'); d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div class="dh"><h3 data-dt>Smart Filter</h3><button type="button" class="x" data-dclose aria-label="Close">✕</button></div><div class="db" data-db></div><div class="df" data-df></div>';
    d.querySelector('[data-dclose]').addEventListener('click', closeDrawer);
    document.body.appendChild(d);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && ST.open) closeDrawer(); });
    return d;
  }
  function openDrawer() {
    ST.open = true; ST.msg = ''; ST.err = false;
    var d = drawerEl(); d.classList.add('open'); d.setAttribute('aria-hidden', 'false');
    ST.draft = currentFilters();
    ST.rows = null; ST.page = 1;
    paintDrawer();
    loadFacets();
    loadViews();
    if (MODULES_DRAWER[ST.module]) runRows();
  }
  function closeDrawer() {
    ST.open = false;
    var d = document.getElementById('smyk160Drawer');
    if (d) { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); }
  }
  function currentFilters() {
    var c = cockpit();
    if ((ST.module === 'franchise' || ST.module === 'students' || ST.module === 'student_leads') && c) return JSON.parse(JSON.stringify(c.getFilters() || {}));
    if (ST.module === 'activity' && pulse()) return JSON.parse(JSON.stringify(pulse().getFilters() || {}));
    return JSON.parse(JSON.stringify(ST.applied || {}));
  }

  var MODULES_DRAWER = { tickets: 1, tasks: 1, partners: 1, fees: 1, attendance: 1 };
  var FACET_LABEL = { status: 'Status', priority: 'Priority', sla: 'SLA', department: 'Department / Category', branch: 'Branch', reporter: 'Reporter', role: 'Team / Role', state: 'State', city: 'City', centerType: 'Center type', support: 'Support official', mode: 'Payment mode', type: 'Receipt type', audit: 'Audit status', month: 'Month', timing: 'Timing' };
  var FR_TEMP = [['HOT', '🔥 HOT'], ['WARM', '🟡 WARM'], ['NEW', '🔵 NEW'], ['COLD', '❄ COLD']];
  var FR_FU = [['OVERDUE', '⏰ Overdue'], ['TODAY', '📅 Today'], ['UPCOMING', '🗓 Upcoming'], ['NOT_CONTACTED', '🆕 Not contacted'], ['NONE', '— None']];
  var FR_BOLNA = [['AI_HOT', '🤖 AI qualified HOT'], ['AI_CALLED', '🤖 AI called'], ['NO_AI', 'No AI call yet']];
  var STU_STATUS = [['ACTIVE', 'ACTIVE'], ['CANCELLED', 'CANCELLED'], ['DROPOUT', 'DROPOUT'], ['COMPLETED', 'COMPLETED']];
  var LEAD_VIEWS = [['MY_FOCUS', '🎯 My Focus'], ['LAST_7_DAYS', '🆕 Last 7 days'], ['RECENTLY_TALKED', '📞 Recently talked'], ['HOT_AI', '🔥 Hot / AI'], ['UNASSIGNED', '🟧 Unassigned'], ['ALL', '📋 All']];
  var SRC = [['WALK_IN', 'Walk-In'], ['REFERENCE', 'Reference / Alumni'], ['GOOGLE_MAPS', 'Google Maps / GBP'], ['GOOGLE_ADS', 'Google Ads'], ['META_ADS', 'Meta Ads'], ['PORTALS', 'Justdial / Portals'], ['OFFLINE_EVENTS', 'Offline / Events'], ['WEBSITE', 'Website / Organic'], ['OTHER', 'Telecalling / Other']];
  var ACT_MODS = [['franchise', '🏢 Franchise'], ['student_leads', '🔥 Student Leads'], ['approvals', '✅ Approvals'], ['tickets', '🎫 Tickets'], ['tasks', '☑ Tasks'], ['fees', '💰 Fees']];

  function chipGroup(key, opts, multi) {
    var cur = ST.draft[key];
    var arr = Array.isArray(cur) ? cur : (cur != null && cur !== '' ? [cur] : []);
    return '<div class="chips">' + opts.map(function (o) {
      var on = arr.indexOf(o[0]) >= 0;
      return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-chip="' + esc(key) + '" data-val="' + esc(o[0]) + '" data-multi="' + (multi === false ? '0' : '1') + '">' + esc(o[1]) + (o[2] != null ? '<b>' + Number(o[2]).toLocaleString('en-IN') + '</b>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function sec(title, body) { return '<div class="sec"><h4>' + esc(title) + '</h4>' + body + '</div>'; }
  function txt(key, ph, type) { return '<input class="inp" data-txt="' + esc(key) + '" type="' + (type || 'text') + '" placeholder="' + esc(ph || '') + '" value="' + esc(ST.draft[key] == null ? '' : ST.draft[key]) + '">'; }
  function facetOpts(rows, labeller) { return (rows || []).filter(function (r) { return r.value !== ''; }).map(function (r) { return [r.value, labeller ? labeller(r) : (r.label || r.value), r.count]; }); }

  function facetsHtml() {
    var m = ST.module; var F = ST.facets || {};
    if (m === 'franchise') {
      var fc = (cockpit() && cockpit().facets()) || {};
      var tempCounts = {}; (fc.temps || []).forEach(function (r) { tempCounts[r.value] = r.count; });
      var fuCounts = {}; (fc.followups || []).forEach(function (r) { fuCounts[r.value] = r.count; });
      var boCounts = {}; (fc.bolna || []).forEach(function (r) { boCounts[r.value] = r.count; });
      return sec('Temperature', chipGroup('temps', FR_TEMP.map(function (o) { return [o[0], o[1], tempCounts[o[0]]]; }))) +
        sec('Lead Stage', chipGroup('stages', facetOpts(fc.stages, function (r) { return ({ HighInterest: 'High Intent', Never: 'Not Interested', DealDone: 'Deal Done' })[r.value] || r.value; }))) +
        sec('Lead Owner / Teams', chipGroup('owners', facetOpts(fc.owners))) +
        sec('Campaign Source', chipGroup('sourceBuckets', facetOpts(fc.sourceBuckets))) +
        sec('Follow-up status', chipGroup('followups', FR_FU.map(function (o) { return [o[0], o[1], fuCounts[o[0]]]; }))) +
        sec('Bolna AI status', chipGroup('bolna', FR_BOLNA.map(function (o) { return [o[0], o[1], boCounts[o[0]]]; }))) +
        sec('City / State', '<div class="row2">' + txt('city', 'City') + txt('state', 'State') + '</div>') +
        sec('Last talked by', txt('lastTalkedBy', 'Rep name')) +
        sec('Call count', '<div class="row2">' + txt('callMin', 'Min', 'number') + txt('callMax', 'Max', 'number') + '</div>') +
        sec('User registration date', '<div class="row2">' + txt('createdFrom', 'From', 'date') + txt('createdTo', 'To', 'date') + '</div>');
    }
    if (m === 'students') {
      return sec('Status', chipGroup('statuses', STU_STATUS)) +
        sec('Course', txt('course', 'e.g. Tally, Python')) +
        sec('Fee due range (₹)', '<div class="row2">' + txt('dueMin', 'Min', 'number') + txt('dueMax', 'Max', 'number') + '</div>') +
        sec('Admission date', '<div class="row2">' + txt('admFrom', 'From', 'date') + txt('admTo', 'To', 'date') + '</div>') +
        '<div class="muted">Branch: use the branch picker in the Students bar (only branches you may see).</div>';
    }
    if (m === 'student_leads') {
      return sec('Smart view', chipGroup('view', LEAD_VIEWS, false)) + sec('Source', chipGroup('sourceBucket', SRC, false)) +
        sec('Ownership', chipGroup('onlyMe', [[true, '🔒 Only my leads']], false));
    }
    if (m === 'activity') {
      return sec('Human vs AI', chipGroup('actor', [['ALL', 'All'], ['HUMAN', '🙋 Human'], ['AI', '🤖 AI']], false)) +
        sec('Module', chipGroup('modules', ACT_MODS)) +
        sec('Date range', '<div class="row2">' + txt('from', 'From', 'date') + txt('to', 'To', 'date') + '</div>') +
        (ST.status && ST.status.pulse && ST.status.pulse.we ? sec('Person / Team (We view)', txt('person', 'Name or e-mail')) : '');
    }
    if (MODULES_DRAWER[m]) {
      if (!ST.facets) return '<div class="muted">Loading filters…</div>';
      return sec('Search', txt('q', 'Search…')) + Object.keys(F).map(function (k) { return F[k] && F[k].length ? sec(FACET_LABEL[k] || k, chipGroup(k, facetOpts(F[k]))) : ''; }).join('') +
        sec('Date', '<div class="row2">' + txt('from', 'From', 'date') + txt('to', 'To', 'date') + '</div>');
    }
    return '<div class="muted">No filters on this screen.</div>';
  }
  function viewsHtml() {
    var v = ST.views;
    if (!v) return sec('Saved views', '<div class="muted">Loading…</div>');
    var items = (v.presets || []).map(function (x) { return '<div class="view"><button type="button" class="go" data-view-apply="' + esc(x.id) + '">' + esc(x.name) + '</button></div>'; }).concat((v.views || []).map(function (x) {
      return '<div class="view"><button type="button" class="go" data-view-apply="' + esc(x.id) + '">⭐ ' + esc(x.name) + '</button><button type="button" class="del" data-view-del="' + esc(x.id) + '" title="Delete this view" aria-label="Delete view">🗑</button></div>';
    }));
    return sec('Saved views', '<div class="views">' + (items.join('') || '<div class="muted">No views yet.</div>') + '</div>' +
      '<div class="row2" style="margin-top:6px;"><input class="inp" data-view-name maxlength="60" placeholder="Name this view"><button type="button" class="btn" data-view-save>💾 Save current</button></div>');
  }
  function rowsHtml() {
    if (!MODULES_DRAWER[ST.module]) return '';
    var r = ST.rows;
    if (!r) return sec('Results', '<div class="muted">' + (ST.loading ? '⏳ Searching PostgreSQL…' : 'Apply filters to see results.') + '</div>');
    if (!r.ok) return sec('Results', '<div class="msg err">' + esc(r.error || 'Not available') + '</div>');
    var pages = Math.max(1, Math.ceil(r.total / r.pageSize));
    return sec('Results · ' + Number(r.total).toLocaleString('en-IN') + ' match' + (r.total === 1 ? '' : 'es') + ' · ' + r.queryMs + ' ms', '<div class="res">' + (r.items || []).map(function (x) {
      var pills = [x.status, x.priority, x.sla].filter(Boolean).map(function (p) { return '<span class="smyk160-pill smyk160-pill--' + esc(String(p).toLowerCase().replace(/[^a-z]/g, '')) + '">' + esc(p) + '</span>'; }).join(' ');
      return '<a class="ri" href="' + esc(x.link) + '"><span class="t">' + esc(x.id) + ' · ' + esc(x.title || '') + '</span><span>' + pills + '</span><span class="m">' + esc([x.department, x.branch, x.person, x.due_at].filter(Boolean).join(' · ')) + '</span></a>';
    }).join('') + '</div>' + (pages > 1 ? '<div class="row2" style="margin-top:6px;"><button type="button" class="btn" data-pg="' + (r.page - 1) + '" ' + (r.page <= 1 ? 'disabled' : '') + '>← Prev</button><button type="button" class="btn" data-pg="' + (r.page + 1) + '" ' + (r.page >= pages ? 'disabled' : '') + '>Next →</button></div>' : ''));
  }
  function paintDrawer() {
    var d = drawerEl();
    d.querySelector('[data-dt]').textContent = 'Smart Filter · ' + (LABELS[ST.module] || '');
    var total = (cockpit() && (ST.module === 'franchise' || ST.module === 'students' || ST.module === 'student_leads')) ? cockpit().total() : null;
    d.querySelector('[data-db]').innerHTML = viewsHtml() + facetsHtml() + rowsHtml() +
      (total != null ? '<div class="muted">Showing ' + Number(total).toLocaleString('en-IN') + ' matching rows in the list (server-side, your scope only).</div>' : '') +
      (ST.msg ? '<div class="msg ' + (ST.err ? 'err' : 'ok') + '" role="status">' + esc(ST.msg) + '</div>' : '');
    d.querySelector('[data-df]').innerHTML = '<button type="button" class="btn pri" data-apply>✓ Apply</button><button type="button" class="btn warn" data-clear>✕ Clear All</button><span class="muted" style="align-self:center;">Filters run in PostgreSQL across every row you may see.</span>';
    bindDrawer(d);
  }
  function setDraft(key, val, multi) {
    if (multi) {
      var cur = Array.isArray(ST.draft[key]) ? ST.draft[key].slice() : [];
      var i = cur.indexOf(val); if (i >= 0) cur.splice(i, 1); else cur.push(val);
      ST.draft[key] = cur;
    } else {
      ST.draft[key] = (String(ST.draft[key]) === String(val)) ? (key === 'view' ? 'MY_FOCUS' : (key === 'actor' ? 'ALL' : '')) : val;
    }
  }
  function bindDrawer(d) {
    d.querySelectorAll('[data-chip]').forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-chip'); var raw = b.getAttribute('data-val');
        var val = raw === 'true' ? true : raw;
        setDraft(key, val, b.getAttribute('data-multi') === '1');
        if (key === 'onlyMe') ST.draft.onlyMe = Boolean(ST.draft.onlyMe);
        b.classList.toggle('on');
      });
    });
    d.querySelectorAll('[data-txt]').forEach(function (i) {
      i.addEventListener('input', function () { ST.draft[i.getAttribute('data-txt')] = i.value; });
      i.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); applyDraft(); } });
    });
    var ap = d.querySelector('[data-apply]'); if (ap) ap.addEventListener('click', applyDraft);
    var cl = d.querySelector('[data-clear]'); if (cl) cl.addEventListener('click', clearAll);
    d.querySelectorAll('[data-pg]').forEach(function (b) { b.addEventListener('click', function () { ST.page = Math.max(1, Number(b.getAttribute('data-pg')) || 1); runRows(); }); });
    d.querySelectorAll('[data-view-apply]').forEach(function (b) { b.addEventListener('click', function () { applyView(b.getAttribute('data-view-apply')); }); });
    d.querySelectorAll('[data-view-del]').forEach(function (b) { b.addEventListener('click', function () { delView(b.getAttribute('data-view-del'), b); }); });
    var sv = d.querySelector('[data-view-save]'); if (sv) sv.addEventListener('click', saveView);
  }
  function cleanDraft(src) {
    var o = {};
    Object.keys(src || {}).forEach(function (k) {
      var v = src[k];
      if (Array.isArray(v)) { if (v.length) o[k] = v; } else if (typeof v === 'boolean') { if (v) o[k] = v; } else if (v != null && String(v).trim() !== '') o[k] = String(v).trim();
    });
    return o;
  }
  function applyDraft() {
    ST.msg = ''; ST.err = false;
    var m = ST.module;
    if (m === 'franchise' || m === 'students' || m === 'student_leads') {
      var c = cockpit(); if (!c) return;
      var keys = m === 'franchise' ? ['stages', 'createdFrom', 'createdTo', 'owners', 'sourceBuckets', 'temps', 'followups', 'bolna', 'city', 'state', 'lastTalkedBy', 'callMin', 'callMax']
        : m === 'students' ? ['statuses', 'course', 'dueMin', 'dueMax', 'admFrom', 'admTo'] : ['view', 'sourceBucket', 'onlyMe'];
      var patch = {};
      keys.forEach(function (k) { var v = ST.draft[k]; patch[k] = Array.isArray(v) ? v : (v == null ? '' : v); });
      if (m === 'student_leads') { patch.onlyMe = Boolean(ST.draft.onlyMe); patch.view = ST.draft.view || 'MY_FOCUS'; }
      c.apply(patch);
      ST.msg = '✓ Applied — list refreshed from PostgreSQL';
    } else if (m === 'activity') {
      if (pulse()) pulse().apply(cleanDraft(ST.draft));
      ST.msg = '✓ Applied';
    } else if (MODULES_DRAWER[m]) {
      ST.applied = cleanDraft(ST.draft); ST.page = 1; runRows();
    }
    paintDrawer(); paintPill();
  }
  function clearAll() {
    ST.draft = {}; ST.applied = {}; ST.msg = '✓ Cleared'; ST.err = false;
    var c = cockpit();
    if ((ST.module === 'franchise' || ST.module === 'students' || ST.module === 'student_leads') && c) c.clear();
    else if (ST.module === 'activity' && pulse()) pulse().apply({});
    else if (MODULES_DRAWER[ST.module]) { ST.page = 1; runRows(); }
    paintDrawer(); paintPill();
  }
  function qs(obj) {
    var p = new URLSearchParams();
    Object.keys(obj || {}).forEach(function (k) { var v = obj[k]; if (Array.isArray(v)) { if (v.length) p.set(k, v.join(',')); } else if (v != null && String(v) !== '') p.set(k, String(v)); });
    return p.toString();
  }
  function loadFacets() {
    if (!MODULES_DRAWER[ST.module]) return;
    var mod = ST.module;
    api('GET', '/api/v12160/smart-filter/' + mod + '/facets?' + qs(ST.applied || {})).then(function (r) {
      if (mod !== ST.module || !ST.open) return;
      ST.facets = r.ok ? r.facets : {};
      if (!r.ok) { ST.msg = r.error || 'Filters unavailable'; ST.err = true; }
      paintDrawer();
    });
  }
  function runRows() {
    var mod = ST.module;
    ST.loading = true; paintDrawer();
    api('GET', '/api/v12160/smart-filter/' + mod + '/rows?' + qs(Object.assign({}, ST.applied || {}, { page: ST.page, pageSize: 25 }))).then(function (r) {
      if (mod !== ST.module) return;
      ST.loading = false; ST.rows = r;
      if (ST.open) { paintDrawer(); loadFacets(); }
      paintPill();
    });
  }
  function loadViews() {
    var mod = ST.module;
    api('GET', '/api/v12160/saved-views?module=' + encodeURIComponent(mod)).then(function (r) {
      if (mod !== ST.module || !ST.open) return;
      ST.views = r.ok ? r : { presets: [], views: [] };
      paintDrawer();
    });
  }
  function applyView(id) {
    var v = ST.views || {};
    var all = (v.presets || []).concat(v.views || []);
    var hit = all.filter(function (x) { return x.id === id; })[0];
    if (!hit) return;
    ST.draft = JSON.parse(JSON.stringify(hit.filters || {}));
    applyDraft();
    ST.msg = '✓ View "' + hit.name + '" applied'; paintDrawer();
  }
  function saveView() {
    var d = drawerEl();
    var name = (d.querySelector('[data-view-name]') || {}).value || '';
    if (name.trim().length < 2) { ST.msg = 'Give the view a name (2–60 characters).'; ST.err = true; paintDrawer(); return; }
    api('POST', '/api/v12160/saved-views', { module: ST.module, name: name.trim(), filters: cleanDraft(ST.draft) }).then(function (r) {
      ST.msg = r.ok ? '✓ Saved "' + name.trim() + '"' : (r.error || 'Could not save'); ST.err = !r.ok;
      loadViews(); paintDrawer();
    });
  }
  function delView(id, btn) {
    btn.disabled = true;
    api('DELETE', '/api/v12160/saved-views/' + encodeURIComponent(id)).then(function (r) {
      ST.msg = r.ok ? '✓ View deleted' : (r.error || 'Could not delete'); ST.err = !r.ok;
      loadViews(); paintDrawer();
    });
  }

  // ------------------------------------------------------------------ leak guard + decorators ----
  function guardWalkInBar() {
    var bar = document.getElementById('smyk970InlineLeadEnquiryBar');
    if (!bar) return;
    var panel = bar.closest('.smyk1137-view-panel');
    var wrongPanel = panel && panel.getAttribute('data-v12111-active') !== '1';
    var leak = tab() === 'FRANCHISE' || Boolean(bar.closest('.smyk854-wrap')) || (panel && /franchise/i.test(panel.getAttribute('data-tab') || panel.id || ''));
    if (leak || (wrongPanel && tab() !== 'LEADS')) bar.remove(); // v970 re-injects it into the Leads panel on the next Leads visit
  }
  var PILL_RE = /^(OVERDUE|ON[_ ]TRACK|OPEN|IN[_ ]PROGRESS|RESOLVED|CLOSED|REOPENED|DONE|URGENT|HIGH|MEDIUM|LOW|PENDING|APPROVED|REJECTED|CANCELLED)$/;
  function decorate() {
    var stage = document.getElementById('smyk700AppleOsStage');
    if (!stage || !ST.module || ST.module === 'franchise' || ST.module === 'students' || ST.module === 'student_leads') return;
    var nodes = stage.querySelectorAll('.smyk156-lr > span, .smyk156-lr > span > span, table td, .smyk156-tag');
    for (var i = 0; i < nodes.length && i < 4000; i++) {
      var n = nodes[i];
      if (n.children.length || n.classList.contains('smyk160-pill') || n.closest('#smyk12146Cockpit, #smyk160Drawer, input, select, textarea, button')) continue;
      var t = (n.textContent || '').trim().toUpperCase();
      if (t.length > 14 || !PILL_RE.test(t)) continue;
      var span = document.createElement('span');
      span.className = 'smyk160-pill smyk160-pill--' + t.toLowerCase().replace(/[^a-z]/g, '');
      span.textContent = n.textContent.trim();
      n.textContent = ''; n.appendChild(span);
    }
    stage.querySelectorAll('table').forEach(function (tb) { if (!tb.classList.contains('smyk160-fixed') && tb.querySelector('td.smyk156-acttd')) tb.classList.add('smyk160-fixed'); });
  }
  function injectPulseIcon() {
    if (document.getElementById('smyk160PulseBtn')) return;
    var hdr = document.getElementById('smyk700AppleHeader');
    if (!hdr) return;
    var anchor = hdr.querySelector('.smyk700-iwe-pill');
    var a = document.createElement('a');
    a.id = 'smyk160PulseBtn'; a.className = 'smyk160-pulse-btn'; a.target = '_blank'; a.rel = 'noopener';
    a.title = 'Activity & AI Pulse — what AI did on your data and what to do next';
    a.innerHTML = '<span aria-hidden="true">🛰</span><span class="t">Pulse</span>';
    a.addEventListener('click', function () { var lens = String((window.STATE && window.STATE.lens) || 'I').toUpperCase(); a.href = '/activity-pulse?scope=' + (lens === 'WE' ? 'WE' : 'I'); });
    a.href = '/activity-pulse?scope=I';
    if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(a, anchor.nextSibling); else hdr.appendChild(a);
  }

  // ------------------------------------------------------------------ tick ----
  var tickT = null;
  function tick() {
    clearTimeout(tickT);
    tickT = setTimeout(function () {
      var mod = detectModule();
      if (mod !== ST.module) {
        ST.module = mod; ST.facets = null; ST.rows = null; ST.applied = {}; ST.views = null; ST.draft = {};
        if (ST.open) { if (mod && allowed(mod)) openDrawer(); else closeDrawer(); }
      }
      guardWalkInBar();
      paintPill();
      decorate();
      injectPulseIcon();
    }, 160);
  }
  function boot() {
    api('GET', '/api/v12160/status').then(function (r) { if (r && r.ok) ST.status = r; tick(); });
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) { var t = muts[i].target; if (t && t.closest && t.closest('#smyk160Drawer, #smyk160FilterPill')) continue; tick(); return; }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('smyk:v12160:list', function () { paintPill(); if (ST.open && !MODULES_DRAWER[ST.module]) paintDrawer(); });
    window.addEventListener('hashchange', tick);
    tick();
  }
  window.SamyakSmartFilterV12160 = { open: openDrawer, close: closeDrawer, module: function () { return ST.module; }, refresh: tick };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
