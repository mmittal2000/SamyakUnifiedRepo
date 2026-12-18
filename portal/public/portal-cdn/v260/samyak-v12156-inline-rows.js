/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.56 — Universal 2-Level Rows (Gate 175)
 * ONE row standard for every Portal list (Leads · Students sub-tabs · Franchise · Partners · Tasks · Tickets ·
 * Approvals):
 *   Level 1 — one crisp row with the basics + a trailing, role-scoped Actions column (1-tap pills + ▾ / ▴).
 *   Level 2 — clicking the row grows THE SAME BOX downward in place with the full 360° view, the timeline and
 *             an inline action bar. Zero modals, zero slide-over drawers, zero scroll jumps.
 * Collapsed rows keep using the lightweight list payloads; the 360° payload is fetched lazily on first open
 * (hover prefetch) and cached per record for 2 minutes, so re-opening is instant.
 * Server-side rules are untouched: every write goes through the existing endpoints (branch firewalls, Hard
 * Financial Firewall, Zero-Due gates, ticket/approval ownership, Partner-support RBAC). Digital fee receipts stay
 * paused (HTTP 403) — the Fee panel never links to the digital receipt render / verify routes.
 * Public API: window.SamyakRowsV12156 = { actionsHtml, expand, collapse, toggle, mountInto, setItem, invalidate,
 *   leadStepperHtml, loadTimeline, timelineHtml, inlineLinkPanelHtml, bindLinkPanel, decorate, version }.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakRowsV12156) return;
  var VER = 'v12.1.56';
  var TTL_MS = 120000;
  var cache = new Map();
  var items = new Map();

  // ------------------------------------------------------------------ helpers ----
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN'); }
  function num(v) { var n = Number(String(v == null ? '' : v).replace(/[,₹\s]/g, '')); return isFinite(n) ? n : 0; }
  function day(v) { if (!v) return ''; var s = String(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : s.slice(0, 22); }
  function toast(msg, kind) { if (typeof window.toastV700 === 'function') window.toastV700(msg, kind); else if (typeof window.showToast === 'function') window.showToast(msg); }
  function viewer() { var b = window.STATE && window.STATE.bootstrap; return (b && b.viewer) || {}; }
  function digits(v) { return String(v || '').replace(/\D/g, ''); }
  function api(method, url, body) {
    var h = { 'Content-Type': 'application/json' };
    if (window.__smykViewAsEmail) h['X-Samyak-User'] = window.__smykViewAsEmail;
    return fetch(url, { method: method, credentials: 'include', cache: 'no-store', headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return Object.assign({ httpStatus: r.status }, d || { ok: false, error: 'HTTP ' + r.status }); }); })
      .catch(function () { return { ok: false, httpStatus: 0, error: 'Network error' }; });
  }
  function errText(r) { if (!r) return 'Request failed'; if (r.httpStatus === 403) return '🔒 ' + (r.error || 'Not allowed for your role (403).'); if (r.httpStatus === 401) return 'Sign in required.'; return r.error || ('HTTP ' + r.httpStatus); }
  function openWa(number, text) {
    if (typeof window.openSamyakWhatsAppSameSession === 'function') return window.openSamyakWhatsAppSameSession(number || '', text || '');
    var n = digits(number); if (n.length === 10) n = '91' + n;
    return window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(text || ''), '_blank', 'noopener');
  }
  function nav(tab, sub) { if (typeof window.navV700 === 'function') window.navV700(tab, sub); }
  // Retail signature only — franchise numbers are never used on student / lead messages.
  var RETAIL_SIGN = '— Samyak Computer Classes, 9.105.106.105';
  var EID_RE = /\b(\d{4}-\d{4,6})\b/;

  // ----------------------------------------------------- Level 1: Actions column ----
  var ACTIONS = {
    student: [['call', '📞', 'Call / AI'], ['wa', '💬', 'WhatsApp'], ['fee', '💳', 'Fee / Pay'], ['followup', '📅', 'Follow-up']],
    lead: [['call', '📞', 'Call / AI'], ['wa', '💬', 'WhatsApp'], ['outcome', '📅', 'Outcome']],
    franchise: [['call', '📞', 'Call / AI'], ['wa', '💬', 'WhatsApp'], ['outcome', '📅', 'Outcome']],
    partner: [['call', '📞', 'Call'], ['wa', '💬', 'WhatsApp'], ['royalty', '💰', 'Royalty'], ['mom', '🤝', 'MOM']],
    task: [['done', '✅', 'Done'], ['note', '💬', 'Note']],
    ticket: [['resolve', '🔧', 'Resolve'], ['note', '💬', 'Note']],
    approval: [['approve', '✅', 'Approve'], ['note', '💬', 'Note']],
    record: []
  };
  function scopedActions(kind) {
    var v = viewer();
    var list = (ACTIONS[kind] || []).slice();
    // Franchise B2B logins never get Student / Accounts items (2-way RBAC firewall).
    if (kind === 'student' && v.isFranchiseTeam && !v.isEffectiveCmd) list = list.filter(function (a) { return a[0] !== 'fee'; });
    return list;
  }
  function actionsHtml(kind, id, opts) {
    var o = opts || {};
    var attr = o.attr || 'data-smyk156-act';
    var pills = scopedActions(kind).map(function (a) {
      return '<button type="button" class="smyk156-pill" ' + attr + '="' + a[0] + '" data-id="' + esc(id) + '" title="' + esc(a[2]) + '" aria-label="' + esc(a[2]) + '">' + a[1] + '</button>';
    }).join('');
    return '<span class="smyk156-acts" data-smyk156-acts="' + esc(kind) + '">' + pills +
      '<button type="button" class="smyk156-chev" ' + (o.chevAttr || 'data-smyk156-chev') + '="' + esc(id) + '" aria-expanded="' + (o.open ? 'true' : 'false') + '" title="' + (o.open ? 'Collapse' : 'Expand 360°') + '">' + (o.open ? '▴' : '▾') + '</button></span>';
  }

  // ------------------------------------------------------ Level 2: expansion core ----
  function keyOf(kind, id) { return kind + ':' + id; }
  function setItem(kind, id, item) { items.set(keyOf(kind, id), item); }
  function nextX(row) { var n = row && row.nextElementSibling; return n && n.hasAttribute('data-smyk156-x') ? n : null; }
  function setChev(row, open) {
    var c = row.querySelector('[data-smyk156-chev], [data-qa-open]');
    if (c) { c.textContent = open ? '▴' : '▾'; c.setAttribute('aria-expanded', open ? 'true' : 'false'); c.title = open ? 'Collapse' : 'Expand 360°'; }
  }
  function collapse(row) {
    if (!row) return;
    var x = nextX(row); if (x) x.remove();
    row.classList.remove('smyk156-open'); setChev(row, false);
  }
  function expand(row, kind, id, opts) {
    var parent = row.parentElement;
    if (parent) Array.prototype.forEach.call(parent.children, function (r) { if (r !== row && r.classList && r.classList.contains('smyk156-open')) collapse(r); });
    var x = nextX(row);
    if (x && x.getAttribute('data-smyk156-x') !== keyOf(kind, id)) { x.remove(); x = null; }
    if (!x) {
      if (row.tagName === 'TR') {
        x = document.createElement('tr'); x.className = 'smyk156-xr';
        var td = document.createElement('td'); td.className = 'smyk156-xtd';
        td.colSpan = Math.max(1, Array.prototype.reduce.call(row.cells, function (a, c) { return a + (c.colSpan || 1); }, 0));
        td.innerHTML = '<div class="smyk156-x"></div>'; x.appendChild(td);
      } else { x = document.createElement('div'); x.className = 'smyk156-x smyk156-xdiv'; }
      x.setAttribute('data-smyk156-x', keyOf(kind, id));
      row.parentNode.insertBefore(x, row.nextSibling);
    }
    row.classList.add('smyk156-open'); setChev(row, true);
    var body = row.tagName === 'TR' ? x.querySelector('.smyk156-x') : x;
    body.__smyk156Row = row;
    mountInto(body, kind, id, opts);
    return body;
  }
  function toggle(row, kind, id, opts) {
    if (row.classList.contains('smyk156-open') && !(opts && opts.focus)) { collapse(row); return null; }
    if (row.classList.contains('smyk156-open') && opts && opts.focus) { var b = row.tagName === 'TR' ? nextX(row).querySelector('.smyk156-x') : nextX(row); if (b && b.__smyk156Ready) { openPanel(b, opts.focus); return b; } }
    return expand(row, kind, id, opts);
  }

  // --------------------------------------------------------------- data + cache ----
  function cached(key, loader) {
    var hit = cache.get(key);
    if (hit && Date.now() - hit.at < TTL_MS) return hit.p;
    var p = loader();
    cache.set(key, { at: Date.now(), p: p });
    p.then(function (d) { if (!d || d.__failed) cache.delete(key); });
    return p;
  }
  function invalidate(kind, id) { cache.delete(keyOf(kind, id)); }
  var LOAD = {
    student: function (id) {
      return Promise.all([
        api('GET', '/api/v12144/student360/' + encodeURIComponent(id) + '/linked'),
        api('GET', '/api/v83/student-360/' + encodeURIComponent(id))
      ]).then(function (r) { var d = { linked: r[0], s360: r[1] }; if (!r[0].ok && !r[1].ok) d.__failed = true; return d; });
    },
    partner: function (id) {
      return api('GET', '/api/v12130/partners/' + encodeURIComponent(id) + '/360?period=MONTHLY').then(function (r) { if (!r.ok) r.__failed = true; return r; });
    }
  };
  function load(kind, id) { return LOAD[kind] ? cached(keyOf(kind, id), function () { return LOAD[kind](id); }) : Promise.resolve(items.get(keyOf(kind, id)) || {}); }
  function prefetch(kind, id) { if (LOAD[kind] && id) load(kind, id); }

  // ------------------------------------------------------------------ mounting ----
  function mountInto(body, kind, id, opts) {
    var o = opts || {};
    var t0 = (window.performance && performance.now()) || Date.now();
    body.setAttribute('data-smyk156-kind', kind);
    body.setAttribute('data-smyk156-id', id);
    body.__smyk156Ready = false;
    body.__smyk156Opts = o;
    var item = o.item || items.get(keyOf(kind, id)) || {};
    var renderTask = o.renderTask || item.__renderTask;
    if (kind === 'task' && typeof renderTask === 'function') {
      body.innerHTML = '<div data-smyk156-box="task"></div>';
      renderTask(body.firstChild, function () { var r = body.__smyk156Row; if (r) collapse(r); });
      if (o.focus === 'note') { var ni = body.querySelector('[data-note-in]'); if (ni) try { ni.focus({ preventScroll: true }); } catch (_e) { /* ignore */ } }
      body.__smyk156Ready = true;
      body.setAttribute('data-smyk156-ms', String(Math.round(((window.performance && performance.now()) || Date.now()) - t0)));
      return;
    }
    var R = RENDER[kind] || RENDER.record;
    body.innerHTML = R.skeleton ? R.skeleton(id, item, o) : '<div class="smyk156-muted">⏳ Loading 360°…</div>';
    load(kind, id).then(function (data) {
      if (body.getAttribute('data-smyk156-id') !== String(id) || !body.isConnected) return;
      body.innerHTML = R.html(id, data, item, o);
      R.bind && R.bind(body, id, data, item, o);
      bindCommon(body);
      body.__smyk156Ready = true;
      body.setAttribute('data-smyk156-ms', String(Math.round(((window.performance && performance.now()) || Date.now()) - t0)));
      if (o.focus) openPanel(body, o.focus);
    });
  }
  function bindCommon(body) {
    body.querySelectorAll('[data-smyk156-collapse]').forEach(function (b) {
      b.addEventListener('click', function (ev) { ev.stopPropagation(); var r = body.__smyk156Row; if (r) collapse(r); else if (typeof body.__smyk156OnCollapse === 'function') body.__smyk156OnCollapse(); });
    });
    body.querySelectorAll('[data-smyk156-open]').forEach(function (b) {
      b.addEventListener('click', function (ev) { ev.stopPropagation(); openPanel(body, b.getAttribute('data-smyk156-open')); });
    });
  }
  function openPanel(body, name) {
    var map = { call: 'call', wa: 'wa', fee: 'fee', followup: 'followup', outcome: 'followup', note: 'note', done: 'note', resolve: 'note', approve: 'note', royalty: 'royalty', mom: 'mom' };
    var target = map[name] || name;
    var found = false;
    body.querySelectorAll('[data-smyk156-panel]').forEach(function (p) {
      var on = p.getAttribute('data-smyk156-panel') === target && (p.hidden || name !== body.__smyk156LastPanel);
      p.hidden = !on; if (on) found = true;
    });
    body.querySelectorAll('[data-smyk156-open]').forEach(function (b) { b.classList.toggle('on', found && b.getAttribute('data-smyk156-open') === target); });
    body.__smyk156LastPanel = found ? name : '';
    if (found) { var f = body.querySelector('[data-smyk156-panel="' + target + '"] [data-smyk156-focus], [data-smyk156-panel="' + target + '"] textarea, [data-smyk156-panel="' + target + '"] input'); if (f) try { f.focus({ preventScroll: true }); } catch (_e) { /* ignore */ } }
  }
  function hdr(title, sub, tags) {
    return '<div class="smyk156-hd"><span class="t">' + title + '</span>' + (sub ? '<span class="smyk156-muted">' + sub + '</span>' : '') + (tags || '') +
      '<span class="sp"></span><button type="button" class="smyk156-btn" data-smyk156-collapse="1" title="Collapse">▴ Collapse</button></div>';
  }
  function stepperHtml(steps) {
    var cur = steps.findIndex(function (s) { return !s.done && !s.na; });
    return '<div class="smyk156-stepper" data-smyk156-stepper="1">' + steps.map(function (s, i) {
      var cls = s.done ? 'done' : (s.na ? 'na' : (i === cur ? 'cur' : ''));
      return '<div class="smyk156-step ' + cls + '" data-step="' + esc(s.key) + '"><div class="smyk156-dot">' + (s.done ? '✓' : (i + 1)) + '</div><div class="l">' + esc(s.label) + '</div>' + (s.detail ? '<div class="d" title="' + esc(s.detail) + '">' + esc(s.detail) + '</div>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function timelineHtml(events, empty) {
    var ev = (events || []).filter(Boolean);
    if (!ev.length) return '<div class="smyk156-muted">' + esc(empty || 'No calls, messages or follow-ups logged yet.') + '</div>';
    return '<div class="smyk156-tl">' + ev.slice(0, 25).map(function (e) {
      return '<div class="smyk156-li"><b>' + esc(day(e.at)) + '</b><span class="smyk156-tag">' + esc(e.kind || 'NOTE') + '</span> ' + esc(e.label || '') + (e.by ? ' <span class="smyk156-muted">· ' + esc(e.by) + '</span>' : '') + '</div>';
    }).join('') + '</div>';
  }
  function normEvents(list) {
    return (list || []).map(function (e) {
      if (!e || typeof e !== 'object') return null;
      return {
        at: e.at || e.ts || e.date || e.createdAt || e.created_at || e.timestamp || e.loggedAtIst || e.atIst || '',
        kind: String(e.kind || e.type || e.eventType || e.event_type || e.channel || e.dept || 'NOTE').toUpperCase().slice(0, 18),
        label: e.label || e.summary || e.note || e.text || e.comments || e.detail || e.title || e.action || e.newValue || e.new_value || '',
        by: e.by || e.actor || e.actorName || e.staffName || e.staff_name || e.loggedBy || ''
      };
    }).filter(function (e) { return e && (e.label || e.kind); }).sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
  }

  // ---------------------------------------------- shared "Linked Task / Ticket" ----
  function inlineLinkPanelHtml(ctx) {
    var c = ctx || {};
    return '<div class="smyk156-panel" data-smyk156-panel="link" hidden>' +
      '<div style="font-weight:800;">➕ Linked Task</div><div class="smyk156-row2">' +
        '<input class="smyk156-in" data-l-task-title style="flex:1 1 240px;" maxlength="240" value="' + esc(c.taskTitle || '') + '" />' +
        '<input class="smyk156-in" type="date" data-l-task-due /><button type="button" class="smyk156-btn pri" data-l-task-save>Save task</button></div>' +
      '<div style="font-weight:800;margin-top:10px;">🎫 Linked Ticket</div><div class="smyk156-row2">' +
        '<select class="smyk156-in" data-l-tk-cat><option value="other">Other</option><option value="it_portal">Portal / IT</option><option value="accounts">Accounts</option><option value="academics">Academics</option></select>' +
        '<input class="smyk156-in" data-l-tk-title style="flex:1 1 240px;" maxlength="200" value="' + esc(c.ticketTitle || '') + '" />' +
        '<button type="button" class="smyk156-btn pri" data-l-tk-save>Raise ticket</button></div>' +
      '<div class="smyk156-muted" data-l-out style="margin-top:6px;"></div></div>';
  }
  function bindLinkPanel(body, ctx) {
    var c = ctx || {};
    var out = body.querySelector('[data-l-out]');
    var ts = body.querySelector('[data-l-task-save]');
    if (ts) ts.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var title = (body.querySelector('[data-l-task-title]') || {}).value || '';
      if (title.trim().length < 3) { out.textContent = 'Task title needs at least 3 characters.'; return; }
      ts.disabled = true;
      api('POST', '/api/v12144b/tasks', { title: title.trim(), description: c.description || '', dueDate: (body.querySelector('[data-l-task-due]') || {}).value || '', priority: 'MEDIUM', branch: c.branch || '' })
        .then(function (r) { ts.disabled = false; out.innerHTML = r.ok ? '✅ Task <b>' + esc(r.taskId || '') + '</b> created' : '<span class="smyk156-err">' + esc(errText(r)) + '</span>'; if (r.ok) toast('✅ Linked task created', 'success'); });
    });
    var tk = body.querySelector('[data-l-tk-save]');
    if (tk) tk.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var title = (body.querySelector('[data-l-tk-title]') || {}).value || '';
      if (title.trim().length < 5) { out.textContent = 'Ticket title needs at least 5 characters.'; return; }
      tk.disabled = true;
      api('POST', '/api/v1219/tickets', { title: title.trim(), description: c.description || '', category: (body.querySelector('[data-l-tk-cat]') || {}).value || 'other', branch: c.branch || '', sourceSurface: 'portal-inline-v12156', pageUrl: location.pathname })
        .then(function (r) { tk.disabled = false; out.innerHTML = r.ok ? '✅ Ticket <b>' + esc(r.ticketId || '') + '</b> raised' : '<span class="smyk156-err">' + esc(errText(r)) + '</span>'; if (r.ok) toast('✅ Linked ticket raised', 'success'); });
    });
  }

  // ============================================================== STUDENT 360° ====
  function studentModel(id, data, item) {
    var L = (data && data.linked && data.linked.ok) ? data.linked : null;
    var S = (data && data.s360 && data.s360.ok) ? data.s360 : null;
    var ls = (L && L.student) || {};
    var ss = (S && S.student) || {};
    var total = L ? num(ls.netFeeRs) : num(ss.totalFeeRs != null ? ss.totalFeeRs : item.totalFeeRs);
    var paid = L ? num(ls.totalPaidRs) : num(ss.paidFeeRs != null ? ss.paidFeeRs : item.paidFeeRs);
    var due = L ? num(ls.balanceDueRs) : num(ss.balanceDueRs != null ? ss.balanceDueRs : item.balanceDueRs);
    var linkedP = (L && L.phoneLinked) || { admissions: [], leads: [], certificates: [] };
    var desks = (S && S.fourDesks) || {};
    var certs = (linkedP.certificates || []);
    var myCerts = certs.filter(function (c) { return !c.enrollmentId || String(c.enrollmentId).replace(/-/g, '') === String(id).replace(/-/g, ''); });
    var certIssued = myCerts.some(function (c) { return /ISSUED|MAILED|DELIVERED|READY/i.test(String(c.stage || '')); }) || Boolean(ss.certUid);
    var status = String(ls.status || item.status || '').toUpperCase();
    var stages7 = (S && S.stages7) || [];
    var batchDone = stages7.some(function (s) { return s.key === 'BATCH_TRAINER' && s.done; });
    var audit = desks.auditDesk || {};
    var verified = /verif|ok|done|clear|pass/i.test(String(audit.auditStatus || '')) || (S && (S.receipts || []).some(function (r) { return /RECONCILED|VERIFIED/i.test(String(r.verifiedStatus || '')); }));
    var placed = /ALUMNI|PLACED|PLACEMENT/i.test(status);
    return {
      id: id, L: L, S: S,
      name: ls.name || ss.studentName || item.studentName || item.name || id,
      branch: ls.branch || ss.branch || item.branch || '', course: ls.course || ss.course || item.course || '',
      status: status || 'ACTIVE', admissionDate: day(ls.admissionDate || ss.admissionDate || item.admissionDate),
      mobile: ls.mobile || ss.mobileMasked || '', counselor: ss.counselor || item.counselor || '', faculty: ss.faculty || '', batch: ss.batchSlot || '',
      nextFollowUp: ss.nextFollowUpDate || '', total: total, paid: paid, due: due,
      paidPct: total > 0 ? Math.min(100, Math.round(paid / total * 100)) : (paid > 0 ? 100 : 0),
      receipts: (S && S.receipts) || [], linked: linkedP, upsell: (L && L.upsell) || [],
      waNumber: (L && L.waNumber) || '', certs: myCerts, certIssued: certIssued, desks: desks,
      pctCourse: (desks.counselorDesk && desks.counselorDesk.pctCourse) || '',
      steps: [
        { key: 'ENQUIRY', label: 'Enquiry', done: (linkedP.leads || []).length > 0, na: !(linkedP.leads || []).length, detail: (linkedP.leads || []).length ? (linkedP.leads.length + ' enquiry record(s)') : 'Direct admission' },
        { key: 'ADMISSION', label: 'Admission', done: true, detail: day(ls.admissionDate || ss.admissionDate || item.admissionDate) },
        { key: 'RECEIPTS', label: 'Receipts', done: paid > 0, detail: inr(paid) + ' / ' + inr(total) },
        { key: 'BATCH', label: 'Batch & Attendance', done: batchDone, detail: ss.faculty ? (ss.faculty + (ss.batchSlot ? ' · ' + ss.batchSlot : '')) : 'Needs trainer' },
        { key: 'VERIFIED', label: 'Branch Verified', done: Boolean(verified), detail: audit.auditStatus || (verified ? 'Ledger reconciled' : 'Pending audit') },
        { key: 'CERTIFICATE', label: 'Certificate', done: certIssued, detail: myCerts.length ? String(myCerts[0].stage || '') : (due <= 0 ? 'Eligible (₹0 due)' : 'Clears on ₹0 due') },
        { key: 'PLACEMENT', label: 'Placement / Alumni', done: placed, detail: placed ? status : (certIssued ? 'Ready for placement' : '—') }
      ],
      events: normEvents([].concat((S && S.actionHistory) || [], (desks.workingHistory) || [], (L && L.timeline) || []))
    };
  }
  function deskCtx(o) {
    if (o && o.ctx) return o.ctx;
    var st = window.STATE || {};
    var sub = String((st.subTab && st.subTab.STUDENTS) || '').toUpperCase();
    return sub === 'DUE_DESK' || sub === 'DEFAULTERS' ? 'DUE' : 'COUNSELOR';
  }
  var RENDER = {};
  RENDER.student = {
    skeleton: function (id, item) {
      return hdr('🎓 ' + esc(item.studentName || item.name || id), esc(id) + (item.branch ? ' · ' + esc(item.branch) : '')) + '<div class="smyk156-muted">⏳ Loading Student 360° (journey, ledger, linked records, timeline)…</div>';
    },
    html: function (id, data, item, o) {
      var m = studentModel(id, data, item);
      if (!m.L && !m.S) {
        var r = (data && (data.linked || {})) || {};
        return hdr('🎓 ' + esc(item.studentName || id), esc(id)) + '<div class="smyk156-err">' + esc(errText(r)) + '</div>';
      }
      var tags = '<span class="smyk156-tag ' + (m.due > 0 ? 'warn' : 'ok') + '">' + esc(m.status) + '</span>' + (m.due > 0 ? '<span class="smyk156-tag bad">Due ' + inr(m.due) + '</span>' : '<span class="smyk156-tag ok">₹0 due</span>');
      var receipts = m.receipts.length ? m.receipts.slice(0, 12).map(function (r, i) {
        return '<div class="smyk156-li smyk156-rcpt" data-rcpt="' + i + '">🧾 <b>' + esc(r.receiptNo || r.receiptRef || '') + '</b> · ' + esc(day(r.date)) + ' · ' + inr(r.amountRs) + ' <span class="smyk156-muted">' + esc(r.mode || '') + '</span>' +
          '<div class="smyk156-rcpt-d">Type: ' + esc(r.type || '—') + ' · Status: ' + esc(r.verifiedStatus || '—') + ' · Collected by: ' + esc(r.collectedBy || '—') + '</div></div>';
      }).join('') : '<div class="smyk156-muted">No receipts yet.</div>';
      var la = (m.linked.admissions || []).filter(function (a) { return String(a.enrollmentId).replace(/-/g, '') !== String(id).replace(/-/g, ''); });
      var linkedHtml =
        (la.length ? la.map(function (a) { return '<div class="smyk156-li">🎓 <b>' + esc(a.enrollmentId) + '</b> · ' + esc(a.course) + ' · ' + esc(a.status || '') + ' · Paid ' + inr(a.paidRs) + ' · Due ' + inr(a.dueRs) + '</div>'; }).join('') : '') +
        ((m.linked.leads || []).length ? m.linked.leads.slice(0, 6).map(function (l) { return '<div class="smyk156-li">🔥 Enquiry · ' + esc(l.course || '') + (l.secondCourse ? ' + ' + esc(l.secondCourse) : '') + ' · ' + esc(l.stage || l.bucket || '') + '</div>'; }).join('') : '') +
        ((m.linked.certificates || []).length ? m.linked.certificates.slice(0, 6).map(function (c) { return '<div class="smyk156-li">🏅 ' + esc(c.course || '') + ' · ' + esc(c.stage || '') + '</div>'; }).join('') : '');
      var upsell = m.upsell.length ? m.upsell.slice(0, 4).map(function (u, i) {
        return '<div class="smyk156-li">🚀 <b>' + esc(u.course) + '</b>' + (u.liveFeeRs ? ' · ' + inr(u.liveFeeRs) : '') + ' <button type="button" class="smyk156-btn" data-upsell="' + i + '" style="padding:2px 8px;">💬 WA pitch</button></div>';
      }).join('') : '<div class="smyk156-muted">No next-course suggestion yet.</div>';
      var desk = deskCtx(o);
      var waTpl = [
        ['fee', '💳 Fee reminder', 'Namaste ' + m.name.split(' ')[0] + ' ji, a gentle reminder: ₹' + Math.round(m.due).toLocaleString('en-IN') + ' is pending for ' + m.course + ' (' + id + '). Please clear it at your branch or reply here for help. ' + RETAIL_SIGN],
        ['class', '📅 Class reminder', 'Namaste ' + m.name.split(' ')[0] + ' ji, we missed you in class. Please join your ' + m.course + ' batch — reply if you need a timing change. ' + RETAIL_SIGN],
        ['cert', '🏅 Certificate update', 'Namaste ' + m.name.split(' ')[0] + ' ji, your ' + m.course + ' certificate status: ' + (m.certs[0] ? m.certs[0].stage : 'clears on ₹0 due') + '. ' + RETAIL_SIGN]
      ];
      return '<div data-smyk156-box="student">' +
        hdr('🎓 ' + esc(m.name), esc(id) + ' · ' + esc(m.branch) + ' · ' + esc(m.course), tags) +
        stepperHtml(m.steps) +
        '<div class="smyk156-grid">' +
          '<div class="smyk156-sec" data-smyk156-sec="details"><h4>Contact & Branch</h4><div class="smyk156-kv">' +
            '<span>Mobile</span><span>' + esc(m.mobile || '—') + '</span><span>Branch</span><span>' + esc(m.branch || '—') + '</span>' +
            '<span>Counselor</span><span>' + esc(m.counselor || '—') + '</span><span>Faculty</span><span>' + esc(m.faculty || '—') + '</span>' +
            '<span>Batch</span><span>' + esc(m.batch || '—') + '</span><span>Admission</span><span>' + esc(m.admissionDate || '—') + '</span>' +
            '<span>Next follow-up</span><span>' + esc(m.nextFollowUp || '—') + '</span></div></div>' +
          '<div class="smyk156-sec" data-smyk156-sec="ledger"><h4>Fee Ledger (canonical)</h4><div class="smyk156-ledger">' +
            '<div><small>Paid</small><b style="color:#15803d;">' + inr(m.paid) + '</b></div><div><small>Total</small><b>' + inr(m.total) + '</b></div>' +
            '<div><small>Balance Due</small><b style="color:' + (m.due > 0 ? '#b91c1c' : '#15803d') + ';">' + inr(m.due) + '</b></div></div>' + receipts + '</div>' +
          '<div class="smyk156-sec" data-smyk156-sec="progress"><h4>Progress · Certificate · Placement</h4><div class="smyk156-kv">' +
            '<span>Fee paid</span><span>' + m.paidPct + '%</span><span>Course %</span><span>' + esc(m.pctCourse || '—') + '</span>' +
            '<span>Certificate</span><span>' + esc(m.certs[0] ? (m.certs[0].course + ' · ' + m.certs[0].stage) : (m.due <= 0 ? 'Eligible — submit CCF' : 'Locked until ₹0 due')) + '</span>' +
            '<span>Placement</span><span>' + esc(m.steps[6].detail) + '</span></div><div data-smyk156-pulse="1" style="margin-top:6px;"></div></div>' +
          '<div class="smyk156-sec" data-smyk156-sec="linked"><h4>Same mobile · linked records</h4>' + (linkedHtml || '<div class="smyk156-muted">No other courses or enquiries on this mobile.</div>') +
            '<h4 style="margin-top:8px;">Smart next-course upsell</h4><div data-smyk156-upsell="1">' + upsell + '</div></div>' +
        '</div>' +
        '<div class="smyk156-bar" data-smyk156-bar="student">' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="fee">💳 Collect Fee / Pay Link / Receipt</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="wa">💬 Multi-WA WhatsApp</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="call">📞 Log Call / AI Call</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="followup">📅 Follow-Up / Promise-to-Pay</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="cert">🎓 Certificate / Placement</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="link">➕ Linked Task / Ticket</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="edit">✏️ Inline Edit</button>' +
        '</div>' +
        '<div class="smyk156-panel" data-smyk156-panel="fee" hidden><div style="font-weight:800;">💳 Fee — Paid ' + inr(m.paid) + ' / Total ' + inr(m.total) + ' · Balance ' + inr(m.due) + '</div>' +
          '<div class="smyk156-row2"><button type="button" class="smyk156-btn go" data-fee-form="1">🧾 Collect Due Fee (Due Receipt form, prefilled)</button>' +
          '<button type="button" class="smyk156-btn" data-fee-wa="1">⚡ Send pay request on WhatsApp</button></div>' +
          '<div class="smyk156-muted" style="margin-top:6px;">Digital fee receipts are paused by CMD (HTTP 403). The Due Receipt form records the payment (≥ 8 KB proof upload, Zero-Hold &amp; Accounts audit apply).</div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="wa" hidden><div style="font-weight:800;">💬 Multi-WA templates</div><div class="smyk156-row2">' +
          waTpl.map(function (t) { return '<button type="button" class="smyk156-btn" data-wa-tpl="' + t[0] + '" title="' + esc(t[2]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
          '<div class="smyk156-muted" style="margin-top:6px;">' + (m.waNumber ? 'Opens your WhatsApp session with the number.' : 'Number stays masked for your role — WhatsApp opens with the message; pick the contact in your Multi-WA session.') + '</div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="call" hidden><div class="smyk156-row2">' +
          (m.waNumber ? '<a class="smyk156-btn go" href="tel:+' + esc(m.waNumber) + '" data-call-tel="1">📞 Call now</a>' : '<span class="smyk156-muted">Mobile masked for your role.</span>') +
          '<button type="button" class="smyk156-btn" data-ai-call="1">🤖 AI Call (Meera)</button></div>' +
          '<div class="smyk156-row2"><select class="smyk156-in" data-call-out><option>Connected</option><option>Not reachable</option><option>Call back later</option><option>Switched off</option></select>' +
          '<input class="smyk156-in" data-call-note style="flex:1 1 220px;" placeholder="Call note (Hinglish ok)" /><button type="button" class="smyk156-btn pri" data-call-save="1">Log call</button></div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="followup" hidden><div style="font-weight:800;">📅 Save Follow-Up / Promise-to-Pay</div><div class="smyk156-row2">' +
          '<select class="smyk156-in" data-fu-desk><option value="COUNSELOR"' + (desk === 'COUNSELOR' ? ' selected' : '') + '>👩‍💼 Counselor desk</option><option value="DUE"' + (desk === 'DUE' ? ' selected' : '') + '>📞 Due desk</option></select>' +
          '<input type="date" class="smyk156-in" data-fu-date data-smyk156-focus="1" /><input class="smyk156-in" data-fu-ptp inputmode="numeric" placeholder="Promise ₹ (optional)" style="min-width:130px;" /></div>' +
          '<div class="smyk156-row2"><textarea class="smyk156-in" data-fu-note maxlength="600" placeholder="What was discussed / next step"></textarea><button type="button" class="smyk156-btn pri" data-fu-save="1">Save follow-up</button></div>' +
          '<div class="smyk156-muted" data-fu-out style="margin-top:4px;"></div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="cert" hidden><div class="smyk156-kv"><span>Certificate</span><span>' + esc(m.certs[0] ? (m.certs[0].course + ' · ' + m.certs[0].stage) : 'No certificate record yet') + '</span><span>Rule</span><span>Certificate unlocks at ₹0 due (5-gate audit)</span></div>' +
          '<div class="smyk156-row2"><button type="button" class="smyk156-btn" data-go-cert="1">🏅 Open Certificates & Placements</button><button type="button" class="smyk156-btn" data-go-alumni="1">🚀 Placement wall</button></div></div>' +
        inlineLinkPanelHtml({ taskTitle: 'Follow up ' + m.name + ' (' + id + ')', ticketTitle: 'Student ' + id + ' — ' }) +
        '<div class="smyk156-panel" data-smyk156-panel="edit" hidden><div style="font-weight:800;">✏️ Inline Edit (desk fields — fee fields stay locked by the Hard Financial Firewall)</div><div class="smyk156-row2">' +
          '<input class="smyk156-in" data-ed-pct placeholder="Course % (0-100)" value="' + esc(m.pctCourse) + '" style="min-width:120px;" />' +
          '<select class="smyk156-in" data-ed-book><option value="">Book given?</option><option>Yes</option><option>No</option></select>' +
          '<input class="smyk156-in" data-ed-note style="flex:1 1 220px;" placeholder="Working note" /><button type="button" class="smyk156-btn pri" data-ed-save="1">Save</button></div>' +
          '<div class="smyk156-muted" data-ed-out style="margin-top:4px;"></div></div>' +
        '<div class="smyk156-sec" data-smyk156-sec="timeline" style="margin-top:4px;"><h4>Call · WhatsApp · Follow-up timeline</h4><div data-smyk156-tl="1">' + timelineHtml(m.events) + '</div></div>' +
      '</div>';
    },
    bind: function (body, id, data, item, o) {
      var m = studentModel(id, data, item);
      var tl = body.querySelector('[data-smyk156-tl]');
      var addEvent = function (kind, label) { m.events.unshift({ at: new Date().toISOString().slice(0, 16).replace('T', ' '), kind: kind, label: label, by: 'You' }); if (tl) tl.innerHTML = timelineHtml(m.events); invalidate('student', id); };
      var deskSave = function (desk, updates, outEl, btn, evKind, evLabel) {
        if (btn) btn.disabled = true;
        return api('POST', '/api/v80/student-desks/update', { enrolmentId: id, desk: desk, updates: updates }).then(function (r) {
          if (btn) btn.disabled = false;
          if (outEl) outEl.innerHTML = r.ok ? '✅ Saved' : '<span class="smyk156-err">' + esc(errText(r)) + '</span>';
          if (r.ok) { addEvent(evKind, evLabel); toast('✅ Saved for ' + id, 'success'); body.setAttribute('data-smyk156-saved', evKind); }
          return r;
        });
      };
      body.querySelectorAll('.smyk156-rcpt').forEach(function (r) { r.addEventListener('click', function (ev) { ev.stopPropagation(); r.classList.toggle('open'); }); });
      body.querySelectorAll('[data-upsell]').forEach(function (b) { b.addEventListener('click', function (ev) { ev.stopPropagation(); var u = m.upsell[Number(b.getAttribute('data-upsell'))]; if (u) openWa(m.waNumber, u.waPitchText); }); });
      var ff = body.querySelector('[data-fee-form]');
      if (ff) ff.addEventListener('click', function (ev) { ev.stopPropagation(); if (typeof window.openOperationalFormV751 === 'function') window.openOperationalFormV751('DUE_RECEIPT', id); });
      var fw = body.querySelector('[data-fee-wa]');
      if (fw) fw.addEventListener('click', function (ev) { ev.stopPropagation(); openWa(m.waNumber, 'Namaste ' + m.name.split(' ')[0] + ' ji, ₹' + Math.round(m.due).toLocaleString('en-IN') + ' is pending for ' + m.course + ' (' + id + '). You can pay at your branch counter or by the official Samyak UPI shared by your counselor. ' + RETAIL_SIGN); });
      body.querySelectorAll('[data-wa-tpl]').forEach(function (b) { b.addEventListener('click', function (ev) { ev.stopPropagation(); openWa(m.waNumber, b.getAttribute('title')); addEvent('WHATSAPP', b.textContent); }); });
      var ai = body.querySelector('[data-ai-call]');
      if (ai) ai.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (window.SamyakBolnaDesksV12149 && typeof window.SamyakBolnaDesksV12149.callEntity === 'function') window.SamyakBolnaDesksV12149.callEntity('student_alumni', { enrollmentId: id }, ai);
        else toast('AI calling is loading — try again in a moment');
      });
      var cs = body.querySelector('[data-call-save]');
      if (cs) cs.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var outc = (body.querySelector('[data-call-out]') || {}).value || 'Connected';
        var note = ((body.querySelector('[data-call-note]') || {}).value || '').trim();
        var desk = deskCtx(o); var text = '📞 ' + outc + (note ? ' — ' + note : '');
        deskSave(desk, desk === 'DUE' ? { dueComments: text } : { comments: text }, null, cs, 'CALL', text);
      });
      var fs = body.querySelector('[data-fu-save]');
      if (fs) fs.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var out = body.querySelector('[data-fu-out]');
        var date = (body.querySelector('[data-fu-date]') || {}).value || '';
        var note = ((body.querySelector('[data-fu-note]') || {}).value || '').trim();
        var ptp = num((body.querySelector('[data-fu-ptp]') || {}).value);
        var desk = (body.querySelector('[data-fu-desk]') || {}).value || 'COUNSELOR';
        if (!date) { out.textContent = 'Pick the next follow-up date first.'; return; }
        if (!note && !ptp) { out.textContent = 'Add a short note or a promise amount.'; return; }
        var text = (ptp ? 'PTP ₹' + ptp.toLocaleString('en-IN') + ' by ' + date + (note ? ' — ' : '') : '') + note;
        var upd = { followUpDate: date }; if (desk === 'DUE') upd.dueComments = text; else upd.comments = text;
        deskSave(desk, upd, out, fs, 'FOLLOW-UP', '📅 ' + date + ' · ' + text);
      });
      var gc = body.querySelector('[data-go-cert]'); if (gc) gc.addEventListener('click', function (ev) { ev.stopPropagation(); nav('STUDENTS', 'CERTIFICATES'); });
      var ga = body.querySelector('[data-go-alumni]'); if (ga) ga.addEventListener('click', function (ev) { ev.stopPropagation(); nav('STUDENTS', 'ALUMNI'); });
      var es = body.querySelector('[data-ed-save]');
      if (es) es.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var upd = {}; var pct = ((body.querySelector('[data-ed-pct]') || {}).value || '').trim(); var book = (body.querySelector('[data-ed-book]') || {}).value || ''; var note = ((body.querySelector('[data-ed-note]') || {}).value || '').trim();
        if (pct) upd.pctCourse = /%$/.test(pct) ? pct : pct + '%'; if (book) upd.bookGiven = book; if (note) upd.comments = note;
        if (!Object.keys(upd).length) { body.querySelector('[data-ed-out]').textContent = 'Nothing to save.'; return; }
        deskSave('COUNSELOR', upd, body.querySelector('[data-ed-out]'), es, 'EDIT', Object.keys(upd).map(function (k) { return k + '=' + upd[k]; }).join(', '));
      });
      bindLinkPanel(body, { description: 'Linked student ' + id + ' · ' + m.name + ' · ' + m.branch + ' · ' + m.course, branch: m.branch });
      var ph = body.querySelector('[data-smyk156-pulse]');
      if (ph && typeof window.renderPulseStripIntoV12148 === 'function') { try { window.renderPulseStripIntoV12148(ph, id); } catch (_e) { /* optional */ } }
    }
  };

  // ============================================================== PARTNER 360° ====
  function partnerPhone(d, item) { return digits((d && d.partner && (d.partner.branchNumber || d.partner.phone)) || (item && item.branchNumber) || ''); }
  RENDER.partner = {
    skeleton: function (id) { return hdr('🤝 ' + esc(id), 'Partner 360°') + '<div class="smyk156-muted">⏳ Loading till-date branch snapshot…</div>'; },
    html: function (id, d) {
      if (!d || !d.ok) return hdr('🤝 ' + esc(id), 'Partner 360°') + '<div class="smyk156-err">' + esc(errText(d)) + '</div>';
      var p = d.partner || {};
      var st = String(p.status || 'Active');
      var live = /active/i.test(st);
      var steps = [
        { key: 'DEAL', label: 'Deal Done', done: true },
        { key: 'AGREEMENT', label: 'Agreement', done: live },
        { key: 'SETUP', label: 'Setup & Branding', done: live },
        { key: 'KIT', label: 'Welcome Kit & SIM', done: live },
        { key: 'LIVE', label: 'Centre Live', done: live, detail: st },
        { key: 'ROYALTY', label: 'Royalty Billing', done: live && Boolean(d.royalty && d.royalty.current) }
      ];
      var lt = d.leadInflowTrend || {};
      var lastOf = function (a) { a = Array.isArray(a) ? a : []; var x = a[a.length - 1] || {}; return num(x.leads != null ? x.leads : (x.count != null ? x.count : x.total)); };
      var src = (Array.isArray(d.leadSourceBreakdown) ? d.leadSourceBreakdown : []).slice().sort(function (a, b) { return num(b.count) - num(a.count); }).slice(0, 4);
      var f = d.conversionFunnel || {};
      var hs = (d.businessHealthLedger && d.businessHealthLedger.summary) || {};
      var rc = (d.royalty && d.royalty.current) || {};
      var rate = rc.ratePct != null ? rc.ratePct : (rc.slabPct != null ? rc.slabPct : rc.royaltyPct);
      var payable = rc.payableRs != null ? rc.payableRs : (rc.totalPayableRs != null ? rc.totalPayableRs : rc.netRoyaltyRs);
      var tl = d.supportTimeline || {};
      var openTk = (tl.tickets || []).filter(function (t) { return !/RESOLVED|CLOSED/i.test(String(t.status || '')); });
      var moms = (tl.meetings || []).slice(0, 3);
      return '<div data-smyk156-box="partner">' + hdr('🤝 ' + esc(p.branchCode || id), esc([p.city, p.state].filter(Boolean).join(', ')) + (p.contactPerson ? ' · ' + esc(p.contactPerson) : ''), '<span class="smyk156-tag ' + (live ? 'ok' : (/hold/i.test(st) ? 'warn' : 'bad')) + '">' + esc(st) + '</span>') +
        stepperHtml(steps) +
        '<div class="smyk156-grid">' +
          '<div class="smyk156-sec" data-smyk156-sec="snapshot"><h4>Branch snapshot</h4><div class="smyk156-kv">' +
            '<span>Staff</span><span>' + (d.staffRoster || []).length + '</span><span>Leads this month</span><span>' + lastOf(lt.monthly) + '</span><span>Leads this week</span><span>' + lastOf(lt.weekly) + '</span>' +
            '<span>Source mix</span><span>' + (src.length ? src.map(function (s) { return esc(s.source) + ' ' + num(s.count); }).join(' · ') : '—') + '</span></div></div>' +
          '<div class="smyk156-sec" data-smyk156-sec="funnel"><h4>Lead → Visit → Admission</h4><div class="smyk156-kv">' +
            '<span>Leads</span><span>' + num(f.leads) + '</span><span>Visits</span><span>' + num(f.visits) + ' (' + num(f.leadToVisitPct) + '%)</span>' +
            '<span>Admissions</span><span>' + num(f.admissions) + ' (' + num(f.visitToAdmissionPct) + '%)</span><span>Lead → Admission</span><span>' + num(f.leadToAdmissionPct) + '%</span></div></div>' +
          '<div class="smyk156-sec" data-smyk156-sec="health"><h4>Fee · Dues · Certificates</h4><div class="smyk156-kv">' +
            '<span>Gross revenue</span><span>' + inr(hs.grossRevenueRs) + '</span><span>Collected</span><span>' + inr(hs.duesCollectedRs) + ' (' + num(hs.pctCollected) + '%)</span>' +
            '<span>Pending dues</span><span>' + inr(hs.pendingDuesRs) + '</span><span>Certificates</span><span>' + num(hs.certsIssued) + ' issued · ' + num(hs.certsPending) + ' pending</span></div></div>' +
          '<div class="smyk156-sec" data-smyk156-sec="royalty"><h4>Royalty (7.5% / 11% / 15% slabs)</h4><div class="smyk156-kv">' +
            '<span>Current slab</span><span>' + (rate != null ? esc(rate) + '%' : '—') + '</span><span>Payable</span><span>' + (payable != null ? inr(payable) : '—') + '</span>' +
            '<span>Status</span><span>' + esc(rc.status || rc.paymentStatus || '—') + '</span><span>Open tickets</span><span>' + openTk.length + '</span></div>' +
            '<h4 style="margin-top:8px;">Latest MOMs</h4>' + (moms.length ? moms.map(function (mm) { return '<div class="smyk156-li">' + esc(day(mm.scheduledAt || mm.createdAt)) + ' · ' + esc(mm.title || '') + '</div>'; }).join('') : '<div class="smyk156-muted">No meetings logged.</div>') + '</div>' +
        '</div>' +
        '<div class="smyk156-bar" data-smyk156-bar="partner">' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="mom">🤝 Save Support Note / MOM</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="royalty">💰 Royalty ledger & pay</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="meet">📅 Schedule Meeting</button>' +
          '<button type="button" class="smyk156-btn" data-smyk156-open="ptk">🎫 Linked Ticket</button>' +
          '<button type="button" class="smyk156-btn pri" data-p-full="1">🔭 Open Full Partner 360° Tab</button>' +
        '</div>' +
        '<div class="smyk156-panel" data-smyk156-panel="mom" hidden><div class="smyk156-row2"><textarea class="smyk156-in" data-mom-note maxlength="1200" placeholder="Support note / MOM — one point per line"></textarea><button type="button" class="smyk156-btn pri" data-mom-save="1">Save MOM</button></div><div class="smyk156-muted" data-p-out></div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="royalty" hidden><div class="smyk156-kv"><span>Slab</span><span>' + (rate != null ? esc(rate) + '%' : '—') + '</span><span>Payable</span><span>' + (payable != null ? inr(payable) : '—') + '</span></div>' +
          ((d.royalty && d.royalty.history) || []).slice(0, 4).map(function (h) { return '<div class="smyk156-li">' + esc(h.month || h.period || '') + ' · ' + inr(h.payableRs != null ? h.payableRs : h.amountRs) + ' · ' + esc(h.status || '') + '</div>'; }).join('') +
          '<div class="smyk156-row2"><button type="button" class="smyk156-btn" data-p-full="1">💳 Pay / mark paid in Partner 360°</button></div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="meet" hidden><div class="smyk156-row2"><input type="datetime-local" class="smyk156-in" data-meet-at /><input class="smyk156-in" data-meet-topics style="flex:1 1 220px;" placeholder="Topics (comma separated)" /><button type="button" class="smyk156-btn pri" data-meet-save="1">Schedule</button></div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="ptk" hidden><div class="smyk156-row2"><select class="smyk156-in" data-ptk-cat><option>Meeting</option><option>Certificates</option><option>Hiring</option><option>Placement Support</option></select><input class="smyk156-in" data-ptk-subj style="flex:1 1 220px;" placeholder="Ticket subject" /><button type="button" class="smyk156-btn pri" data-ptk-save="1">Save ticket</button></div></div>' +
      '</div>';
    },
    bind: function (body, id, d) {
      if (!d || !d.ok) return;
      var p = d.partner || {};
      var out = function (html) { var o = body.querySelector('[data-p-out]'); if (o) o.innerHTML = html; toast(html.replace(/<[^>]+>/g, '')); };
      var code = p.branchCode || id;
      body.querySelectorAll('[data-p-full]').forEach(function (b) { b.addEventListener('click', function (ev) { ev.stopPropagation(); openFullPartner(code, p); }); });
      var ms = body.querySelector('[data-mom-save]');
      if (ms) ms.addEventListener('click', function (ev) {
        ev.stopPropagation(); var note = ((body.querySelector('[data-mom-note]') || {}).value || '').trim(); if (note.length < 3) return;
        ms.disabled = true;
        api('POST', '/api/v12130/partners/meetings', { branchCode: code, branchName: p.branchName || code, title: 'Support Note / MOM — ' + code, topics: note.split('\n') }).then(function (r) { ms.disabled = false; out(r.ok ? '✅ MOM saved' : '<span class="smyk156-err">' + esc(errText(r)) + '</span>'); if (r.ok) invalidate('partner', id); });
      });
      var mt = body.querySelector('[data-meet-save]');
      if (mt) mt.addEventListener('click', function (ev) {
        ev.stopPropagation(); var at = (body.querySelector('[data-meet-at]') || {}).value || ''; if (!at) return toast('Pick a date & time first', 'error');
        mt.disabled = true;
        api('POST', '/api/v12130/partners/meetings', { branchCode: code, branchName: p.branchName || code, scheduledAt: at.replace('T', ' '), topics: ((body.querySelector('[data-meet-topics]') || {}).value || '').split(',') }).then(function (r) { mt.disabled = false; toast(r.ok ? '📅 Meeting scheduled' : errText(r), r.ok ? 'success' : 'error'); if (r.ok) invalidate('partner', id); });
      });
      var pt = body.querySelector('[data-ptk-save]');
      if (pt) pt.addEventListener('click', function (ev) {
        ev.stopPropagation(); var subj = ((body.querySelector('[data-ptk-subj]') || {}).value || '').trim(); if (subj.length < 3) return;
        pt.disabled = true;
        api('POST', '/api/v12128/partners/tickets', { category: (body.querySelector('[data-ptk-cat]') || {}).value || 'Meeting', branch: p.branchName || code, subject: subj }).then(function (r) { pt.disabled = false; toast(r.ok ? '🎫 Ticket saved' : errText(r), r.ok ? 'success' : 'error'); });
      });
    }
  };
  function openFullPartner(code, p) {
    var pages = (window.SamyakPagesV12150 && window.SamyakPagesV12150.tabsFor('PARTNERS')) || [];
    if (pages.some(function (t) { return t.id === 'P360_V12150'; })) { try { window.__smyk156PartnerFocus = code; } catch (_e) { /* ignore */ } nav('PARTNERS', 'P360_V12150'); return; }
    var go = function () { if (typeof window.openPartner360PageV12130 === 'function') window.openPartner360PageV12130(Object.assign({ branchCode: code, branchName: code }, p || {})); };
    if (typeof window.openPartner360PageV12130 === 'function') return go();
    var s = document.createElement('script'); s.src = '/portal-cdn/v260/samyak-v12130-partner360-meetings-royalty.js?v=12131'; s.onload = go; document.head.appendChild(s);
  }

  // ============================================================== TICKETS ==========
  RENDER.ticket = {
    html: function (id, _d, t) {
      var open = !/RESOLVED|CLOSED/i.test(String(t.status || ''));
      var steps = [
        { key: 'RAISED', label: 'Raised', done: true, detail: day(t.createdAt) },
        { key: 'ASSIGNED', label: 'Assigned', done: Boolean((t.assignedToRoles || []).length || (t.assignedToEmails || []).length), detail: (t.assignedToRoles || []).join(' + ') },
        { key: 'WORKING', label: 'In progress', done: !/^OPEN$|^NEW$/i.test(String(t.status || 'OPEN')) },
        { key: 'RESOLVED', label: 'Resolved', done: /RESOLVED|CLOSED/i.test(String(t.status || '')) },
        { key: 'CLOSED', label: 'Closed', done: /CLOSED/i.test(String(t.status || '')) }
      ];
      return '<div data-smyk156-box="ticket">' + hdr('🎫 ' + esc(t.title || id), esc(id) + ' · ' + esc(t.categoryLabel || t.category || ''), '<span class="smyk156-tag ' + (t.isOverdue ? 'bad' : (open ? 'warn' : 'ok')) + '">' + esc(t.status || '') + '</span>') +
        stepperHtml(steps) +
        '<div class="smyk156-grid"><div class="smyk156-sec" data-smyk156-sec="details"><h4>Description</h4><div style="white-space:pre-wrap;">' + esc(t.description || '—') + '</div>' +
          (t.photoUrl ? '<div style="margin-top:6px;">📎 <a href="' + esc(t.photoUrl) + '" target="_blank" rel="noopener noreferrer">Attachment / screenshot</a></div>' : '') + '</div>' +
          '<div class="smyk156-sec" data-smyk156-sec="sla"><h4>SLA & history</h4><div class="smyk156-kv"><span>Branch</span><span>' + esc(t.branch || '—') + '</span><span>Reporter</span><span>' + esc(t.reporterName || '—') + '</span>' +
            '<span>Urgency</span><span>' + esc(t.urgencyLabel || t.urgency || '—') + '</span><span>SLA due</span><span>' + esc(day(t.slaDueAt) || '—') + ' ' + esc(t.slaBadge || '') + '</span>' +
            '<span>Created</span><span>' + esc(day(t.createdAt)) + '</span><span>Updated</span><span>' + esc(day(t.updatedAt)) + '</span>' +
            '<span>Linked task</span><span>' + esc(t.linkedTaskId || '—') + '</span><span>Resolution</span><span>' + esc(t.resolutionNote || '—') + '</span></div></div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="note"><div class="smyk156-row2"><textarea class="smyk156-in" data-tk-note maxlength="800" placeholder="Remark / resolution note"></textarea></div><div class="smyk156-row2">' +
          (open ? '<button type="button" class="smyk156-btn go" data-tk-act="RESOLVED">🔧 Resolve</button><button type="button" class="smyk156-btn" data-tk-act="IN_PROGRESS">💬 Save note (In progress)</button>' : '<button type="button" class="smyk156-btn" data-tk-act="confirm_close">✅ Confirm closed</button><button type="button" class="smyk156-btn" data-tk-act="reopen">↺ Reopen</button>') +
          '<button type="button" class="smyk156-btn" data-tk-ai="1">🤖 AI Call (Ananya)</button></div><div class="smyk156-muted" data-tk-out></div></div></div>';
    },
    bind: function (body, id, _d, t, o) {
      body.querySelectorAll('[data-tk-act]').forEach(function (b) {
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var a = b.getAttribute('data-tk-act'); var note = ((body.querySelector('[data-tk-note]') || {}).value || '').trim();
          var payload = a === 'reopen' || a === 'confirm_close' ? { action: a, reopenReason: note } : { status: a, resolutionNote: note };
          if (a === 'RESOLVED' && note.length < 3) { body.querySelector('[data-tk-out]').textContent = 'Add a short resolution remark first.'; return; }
          b.disabled = true;
          api('PATCH', '/api/v1219/tickets/' + encodeURIComponent(id), payload).then(function (r) {
            b.disabled = false;
            body.querySelector('[data-tk-out]').innerHTML = r.ok ? '✅ Saved' : '<span class="smyk156-err">' + esc(errText(r)) + '</span>';
            if (r.ok) {
              toast('✅ Ticket ' + id + ' updated', 'success');
              var st = (r.ticket && r.ticket.status) || (payload.status || (a === 'reopen' ? 'REOPENED' : 'CLOSED'));
              t.status = st; var row = body.__smyk156Row; var tag = row && row.querySelector('.smyk156-tag'); if (tag) tag.textContent = st;
              body.setAttribute('data-smyk156-saved', 'ticket');
              if (o && typeof o.onChange === 'function') o.onChange(r);
            }
          });
        });
      });
      var ai = body.querySelector('[data-tk-ai]');
      if (ai) ai.addEventListener('click', function (ev) { ev.stopPropagation(); if (window.SamyakBolnaDesksV12149) window.SamyakBolnaDesksV12149.callEntity('student_support', { ticketId: id }, ai); else toast('AI calling is loading — try again in a moment'); });
    }
  };

  // ============================================================== APPROVALS ========
  RENDER.approval = {
    html: function (id, _d, a) {
      var skip = { id: 1, tier: 1, queue: 1, amountRs: 1, branch: 1, status: 1 };
      var extra = Object.keys(a || {}).filter(function (k) { return !skip[k] && a[k] != null && typeof a[k] !== 'object' && String(a[k]).length; }).slice(0, 14);
      return '<div data-smyk156-box="approval">' + hdr('🛎 ' + esc(a.title || a.summary || id), esc(id) + ' · ' + esc(a.queue || ''), '<span class="smyk156-tag ' + (a.tier === 3 ? 'bad' : (a.tier === 2 ? 'warn' : 'ok')) + '">Tier ' + esc(a.tier || '—') + '</span>') +
        '<div class="smyk156-grid"><div class="smyk156-sec" data-smyk156-sec="details"><h4>Request</h4><div class="smyk156-kv"><span>Branch</span><span>' + esc(a.branch || '—') + '</span><span>Amount</span><span>' + inr(a.amountRs) + '</span><span>Status</span><span>' + esc(a.status || '—') + '</span>' +
          extra.map(function (k) { return '<span>' + esc(k) + '</span><span>' + esc(a[k]) + '</span>'; }).join('') + '</div></div></div>' +
        '<div class="smyk156-panel" data-smyk156-panel="note"><div class="smyk156-row2"><textarea class="smyk156-in" data-ap-note maxlength="600" placeholder="Remark (required to reject)"></textarea></div><div class="smyk156-row2">' +
          '<button type="button" class="smyk156-btn go" data-ap-approve="1">✅ Approve</button><button type="button" class="smyk156-btn" data-ap-reject="preview">✖ Reject (preview)</button></div><div class="smyk156-muted" data-ap-out></div></div></div>';
    },
    bind: function (body, id, _d, a, o) {
      var out = body.querySelector('[data-ap-out]');
      var ap = body.querySelector('[data-ap-approve]');
      if (ap) ap.addEventListener('click', function (ev) {
        ev.stopPropagation(); ap.disabled = true;
        // v12.1.57: a single approve goes through the per-item decide route (Tier 1 / 2 / 3 rules + Sub-Admin parity);
        // the v12.1.44 batch route stays the fallback when that route is not deployed.
        api('POST', '/api/v12157/approvals/' + encodeURIComponent(id) + '/decide', { decision: 'APPROVE', reason: '' }).then(function (r0) {
          return r0 && r0.httpStatus === 404 && !r0.code ? api('POST', '/api/v12144/approvals/batch-approve', { ids: [id] }) : r0;
        }).then(function (r) {
          ap.disabled = false;
          var refused = r.ok && (r.refused || []).find(function (x) { return x.id === id; });
          out.innerHTML = !r.ok ? '<span class="smyk156-err">' + esc(errText(r)) + '</span>' : (refused ? '<span class="smyk156-err">Not approved: ' + esc(refused.reason) + '</span>' : '✅ Approved');
          if (r.ok && !refused) { toast('✅ Approved ' + id, 'success'); var row = body.__smyk156Row; if (row) row.style.opacity = '.6'; if (o && typeof o.onChange === 'function') o.onChange(r); }
        });
      });
      var rj = body.querySelector('[data-ap-reject]');
      if (rj) rj.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var step = rj.getAttribute('data-ap-reject'); var reason = ((body.querySelector('[data-ap-note]') || {}).value || '').trim();
        if (reason.length < 3) { out.textContent = 'Add a reason first.'; return; }
        rj.disabled = true;
        api('POST', '/api/v12144/approvals/' + encodeURIComponent(id) + '/reconsider', { step: step, reason: reason }).then(function (r) {
          rj.disabled = false;
          if (!r.ok) { out.innerHTML = '<span class="smyk156-err">' + esc(errText(r)) + '</span>'; return; }
          if (step === 'preview') { out.innerHTML = 'Before → After: <code>' + esc(JSON.stringify(r.preview || {}).slice(0, 300)) + '</code>'; rj.setAttribute('data-ap-reject', 'confirm'); rj.textContent = '✖ Confirm reject'; return; }
          out.textContent = '✅ Rejected'; toast('Rejected ' + id); if (o && typeof o.onChange === 'function') o.onChange(r);
        });
      });
    }
  };

  // ============================================================== GENERIC RECORD ===
  RENDER.record = {
    html: function (id, _d, item, o) {
      var row = (o && o.row) || null;
      var pairs = (item && item.pairs) || [];
      var eid = (item && item.eid) || '';
      return '<div data-smyk156-box="record">' + hdr('📄 ' + esc(item.title || id), '') +
        '<div class="smyk156-sec"><div class="smyk156-kv">' + (pairs.length ? pairs.map(function (p) { return '<span>' + esc(p[0]) + '</span><span>' + esc(p[1]) + '</span>'; }).join('') : '<span>Record</span><span>' + esc(row ? row.innerText : id) + '</span>') + '</div></div>' +
        '<div class="smyk156-bar">' + (eid ? '<button type="button" class="smyk156-btn pri" data-rec-stu="' + esc(eid) + '">🎓 Student 360° (' + esc(eid) + ')</button>' : '') +
          '<button type="button" class="smyk156-btn" data-smyk156-open="link">➕ Linked Task / Ticket</button></div>' +
        inlineLinkPanelHtml({ taskTitle: 'Follow up: ' + String(item.title || id).slice(0, 120), ticketTitle: String(item.title || id).slice(0, 120) }) + '</div>';
    },
    bind: function (body, id, _d, item) {
      var b = body.querySelector('[data-rec-stu]');
      if (b) b.addEventListener('click', function (ev) { ev.stopPropagation(); mountInto(body, 'student', b.getAttribute('data-rec-stu'), {}); });
      bindLinkPanel(body, { description: 'From ' + (item.title || id), branch: '' });
    }
  };

  // ==================================================== LEADS / FRANCHISE extras ===
  // The Smart Workspace (v12146 cockpit) owns lead rows; it calls these to render the journey stepper, the inline
  // timeline (no drawer) and the linked task/ticket panel inside its own expanded box.
  function leadStepperHtml(kind, x) {
    var s = String((x && (x.stage + ' ' + (x.subStage || ''))) || '').toUpperCase();
    var has = function (re) { return re.test(s); };
    var talked = Boolean(x && (x.lastTalked && x.lastTalked.at || x.firstResponseAt)) || has(/CONTACT|CALL|INTEREST|VISIT|MEET|ZOOM|DEAL|CONVERT|ADMI|ENROL|WON/);
    var steps = kind === 'franchise' ? [
      { key: 'NEW', label: 'New', done: true },
      { key: 'CONTACTED', label: 'Contacted', done: talked },
      { key: 'MEETING', label: 'Zoom / Meeting', done: has(/ZOOM|MEET|VISIT|DEAL|ONBOARD|WON/) },
      { key: 'VISIT', label: 'Visit / Proposal', done: has(/VISIT|PROPOSAL|DEAL|ONBOARD|WON/) },
      { key: 'DEAL', label: 'Deal Done', done: has(/DEAL|ONBOARD|WON/) },
      { key: 'ONBOARD', label: 'Onboarding', done: has(/ONBOARD|LIVE/) }
    ] : [
      { key: 'NEW', label: 'Enquiry', done: true },
      { key: 'CONTACTED', label: 'Contacted', done: talked },
      { key: 'INTERESTED', label: 'Interested', done: has(/INTEREST|VISIT|MEET|CONVERT|ADMI|ENROL|WON/) },
      { key: 'VISIT', label: 'Visit / Consultation', done: has(/VISIT|MEET|CONVERT|ADMI|ENROL|WON/) },
      { key: 'ENROLLED', label: 'Admission', done: has(/CONVERT|ADMI|ENROL|WON/) }
    ];
    if (has(/NOT INTEREST|LOST|DEAD|JUNK/)) steps.forEach(function (st) { if (!st.done) st.na = true; });
    return stepperHtml(steps);
  }
  function loadTimeline(kind, leadId) {
    return cached('tl:' + kind + ':' + leadId, function () {
      var url = kind === 'franchise' ? '/api/v854/franchise-leads/' + encodeURIComponent(leadId) + '/360' : '/api/v73/leads/' + encodeURIComponent(leadId) + '/timeline';
      return api('GET', url).then(function (r) {
        if (!r.ok) return { __failed: true, error: errText(r) };
        return { events: normEvents((r.lead && r.lead.timeline) || r.timeline || r.events || []) };
      });
    });
  }

  // ==================================================== global row router ==========
  var lastRowCtx = { row: null, at: 0 };
  function rowItem(row) {
    var kind = row.getAttribute('data-smyk156-kind'); var id = row.getAttribute('data-smyk156-id');
    var it = items.get(keyOf(kind, id));
    if (!it && kind === 'record') { it = recordItem(row); setItem(kind, id, it); }
    return it;
  }
  document.addEventListener('pointerdown', function (ev) {
    var t = ev.target; if (!(t instanceof Element)) return;
    var row = t.closest('[data-smyk156-row], #smyk12146Cockpit .s46-r:not(.s46-hdr)');
    lastRowCtx = { row: row, at: Date.now() };
  }, true);
  document.addEventListener('click', function (ev) {
    var t = ev.target; if (!(t instanceof Element)) return;
    var row = t.closest('[data-smyk156-row]');
    if (!row || row.closest('#smyk12146Cockpit')) return;
    var kind = row.getAttribute('data-smyk156-kind'); var id = row.getAttribute('data-smyk156-id');
    var act = t.closest('[data-smyk156-act], [data-smyk156-chev]');
    if (act && row.contains(act)) {
      ev.stopPropagation(); ev.preventDefault();
      if (act.hasAttribute('data-smyk156-chev')) { toggle(row, kind, id, { item: rowItem(row), ctx: row.getAttribute('data-smyk156-ctx') || '' }); return; }
      quickAct(row, kind, id, act.getAttribute('data-smyk156-act'), act);
      return;
    }
    var inner = t.closest('input, select, textarea, label, a, button, summary, [contenteditable="true"], [onclick]');
    if (inner && inner !== row && row.contains(inner)) return; // the row's own controls keep working exactly as before
    ev.stopPropagation(); ev.preventDefault();
    toggle(row, kind, id, { item: rowItem(row), ctx: row.getAttribute('data-smyk156-ctx') || '' });
  }, true);
  document.addEventListener('pointerover', function (ev) {
    var t = ev.target; if (!(t instanceof Element)) return;
    var row = t.closest('[data-smyk156-row][data-smyk156-kind="student"], [data-smyk156-row][data-smyk156-kind="partner"]');
    if (row && !row.__smyk156Pre) { row.__smyk156Pre = true; setTimeout(function () { if (row.matches(':hover')) prefetch(row.getAttribute('data-smyk156-kind'), row.getAttribute('data-smyk156-id')); }, 120); }
  }, true);
  function quickAct(row, kind, id, a, btn) {
    var opts = { item: rowItem(row), ctx: row.getAttribute('data-smyk156-ctx') || '', focus: a };
    if (kind === 'partner' && (a === 'call' || a === 'wa')) {
      // v12.1.74j: a browser only opens the dialler / WhatsApp from inside the tap. After the 360 load (a network wait)
      // the tap has expired and tel: is refused ("user gesture is required"), so a known number is used at once and a
      // number that needed the load asks for one more tap (that tap then has the number and acts immediately).
      var goV12174j = function (ph) { if (a === 'call') window.location.href = 'tel:+91' + ph.slice(-10); else openWa(ph, 'Namaste! Samyak Partner Support here regarding ' + id + '.'); };
      var knownV12174j = row.__smyk174jPhone || partnerPhone(null, opts.item);
      if (knownV12174j) { goV12174j(knownV12174j); return; }
      load('partner', id).then(function (d) {
        var ph = partnerPhone(d, opts.item);
        if (!ph) { toggle(row, kind, id, { item: opts.item, focus: 'mom' }); return toast('No branch number on file — open the row for details'); }
        row.__smyk174jPhone = ph;
        var ua = navigator.userActivation;
        if (!ua || ua.isActive) { goV12174j(ph); return; }
        toast((a === 'call' ? '📞 Number ready — tap Call again' : '💬 Number ready — tap WhatsApp again'));
      });
      return;
    }
    if (kind === 'task' && a === 'done' && opts.item && typeof opts.item.__toggleDone === 'function') { opts.item.__toggleDone(btn); return; }
    toggle(row, kind, id, opts);
  }

  // ==================================================== decorator (legacy tables) ===
  function recordItem(row) {
    var table = row.closest('table');
    var heads = table ? Array.prototype.map.call(table.querySelectorAll('thead th'), function (th) { return (th.innerText || '').replace(/[⇅▼▲]/g, '').trim(); }) : [];
    var pairs = [];
    Array.prototype.forEach.call(row.cells || [], function (td, i) {
      if (td.classList.contains('smyk156-acttd')) return;
      var v = (td.innerText || '').replace(/\s+/g, ' ').trim(); if (!v) return;
      pairs.push([heads[i] || ('Column ' + (i + 1)), v.slice(0, 240)]);
    });
    var txt = row.innerText || ''; var m = txt.match(EID_RE);
    return { title: pairs.length ? pairs[0][1].slice(0, 80) : 'Record', pairs: pairs, eid: m ? m[1] : '' };
  }
  function studentIdOf(row) {
    var a = row.querySelector('[data-eid]') || (row.hasAttribute('data-eid') ? row : null);
    if (a) return a.getAttribute('data-eid');
    var b = row.querySelector('[data-enrolment],[data-enrolment-id],[data-stu]');
    if (b) return b.getAttribute('data-enrolment') || b.getAttribute('data-enrolment-id') || b.getAttribute('data-stu');
    var oc = row.querySelector('[onclick*="openStudent360DrawerV830"]');
    var mm = oc && String(oc.getAttribute('onclick')).match(/openStudent360DrawerV830\('([^']+)'\)/);
    if (mm) return mm[1];
    var m = (row.innerText || '').match(EID_RE);
    return m ? m[1] : '';
  }
  var STUDENT_SUBS = { DIRECTORY: 1, COUNSELOR_DESK: 1, DUE_DESK: 1, CASH_HISAB: 1, FEES_RECEIPTS: 1, DUE_FEES: 1, ATTENDANCE_QA: 1, ATTENDANCE: 1, BATCHES: 1, CERTIFICATES: 1, PLACEMENTS: 1 };
  var TARGETS = [
    { sel: '#smyk920DeskBulkTable > tbody > tr', kind: 'student', ctx: function () { return deskCtx(); }, skip: function (tr) { return tr.classList.contains('smyk920-ap-subrow'); } },
    { sel: '#smyk700StudentBody table > tbody > tr', kind: 'auto', when: function () { var st = window.STATE || {}; return st.activeTab === 'STUDENTS' && STUDENT_SUBS[String((st.subTab && st.subTab.STUDENTS) || 'DIRECTORY').toUpperCase()]; } },
    { sel: '#smyk700AppleOsStage table.smyk12128-tbl > tbody > tr[data-open-p360]', kind: 'partner', id: function (tr) { return tr.getAttribute('data-open-p360'); } },
    { sel: '#smyk700AppleOsStage table.smyk12128-tbl > tbody > tr', kind: 'record' },
    { sel: '#smyk12144bBody table > tbody > tr', kind: 'record' }
  ];
  var recSeq = 0;
  function decorateRow(tr, kind, id, ctx) {
    if (tr.hasAttribute('data-smyk156-row') || tr.hasAttribute('data-smyk156-x') || tr.classList.contains('smyk156-xr')) return false;
    if (!tr.cells || tr.cells.length <= 1) return false;
    if (tr.closest('[data-smyk156-x]')) return false;
    tr.setAttribute('data-smyk156-row', '1'); tr.setAttribute('data-smyk156-kind', kind); tr.setAttribute('data-smyk156-id', id);
    if (ctx) tr.setAttribute('data-smyk156-ctx', ctx);
    var td = document.createElement('td'); td.className = 'smyk156-acttd'; td.innerHTML = actionsHtml(kind, id);
    tr.appendChild(td);
    var table = tr.closest('table'); var htr = table && table.querySelector('thead > tr');
    if (htr && !htr.querySelector('.smyk156-actth')) { var th = document.createElement('th'); th.className = 'smyk156-actth'; th.textContent = 'Actions'; htr.appendChild(th); }
    return true;
  }
  function decorate() {
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return 0;
    var n = 0;
    TARGETS.forEach(function (tg) {
      if (tg.when && !tg.when()) return;
      stage.querySelectorAll(tg.sel).forEach(function (tr) {
        if (tr.hasAttribute('data-smyk156-row') || (tg.skip && tg.skip(tr))) return;
        var kind = tg.kind; var id = tg.id ? tg.id(tr) : '';
        if (kind === 'student' || kind === 'auto') { id = studentIdOf(tr); kind = id ? 'student' : 'record'; }
        if (kind === 'record' && !id) id = 'R' + (++recSeq);
        if (!id) return;
        if (decorateRow(tr, kind, id, tg.ctx ? tg.ctx() : '')) n++;
      });
    });
    return n;
  }
  var decoTimer = null;
  function scheduleDecorate() { clearTimeout(decoTimer); decoTimer = setTimeout(decorate, 90); }

  // ==================================================== Student 360° = inline only ===
  // Every Student 360° entry point (rows, Kanha, search, forms) renders INLINE: under the row that was just clicked,
  // otherwise as an inline card at the top of the active page — never the old modal.
  function inlineStudent360(enrolmentId) {
    var id = String(enrolmentId || '').trim(); if (!id) return;
    var ctx = lastRowCtx && Date.now() - lastRowCtx.at < 2000 ? lastRowCtx.row : null;
    // Only reuse the clicked row when it is still on screen in the active page (never a hidden, kept-alive panel).
    if (ctx && ctx.isConnected && ctx.getClientRects().length && !ctx.closest('#smyk12146Cockpit') && !ctx.closest('[hidden], .smyk1137-view-panel:not([data-v12111-active="1"])')) { expand(ctx, 'student', id, {}); return; }
    var stage = document.getElementById('smyk700AppleOsStage');
    var panel = (stage && (stage.querySelector(':scope > .smyk1137-view-panel[data-v12111-active="1"]') || stage)) || document.body;
    var host = document.getElementById('smyk156Stu360Inline');
    if (!host || !panel.contains(host)) { if (host) host.remove(); host = document.createElement('div'); host.id = 'smyk156Stu360Inline'; host.className = 'smyk156-x'; host.style.borderRadius = '12px'; host.style.boxShadow = 'inset 0 0 0 2px #93c5fd'; panel.insertBefore(host, panel.firstChild); }
    host.__smyk156OnCollapse = function () { host.remove(); };
    mountInto(host, 'student', id, {});
  }
  inlineStudent360.__v12156 = true; inlineStudent360.__v12144Modal = true; inlineStudent360.__v852Wrapped = true;
  function installStudentHook() {
    var cur = window.openStudent360DrawerV830;
    if (cur && cur.__v12156) return;
    window.openStudent360DrawerV830 = inlineStudent360;
    window.closeStudent360DrawerV830 = function () { var h = document.getElementById('smyk156Stu360Inline'); if (h) h.remove(); };
  }
  installStudentHook();
  var hookTries = 0;
  var hookTimer = setInterval(function () { installStudentHook(); if (++hookTries > 40) clearInterval(hookTimer); }, 500);

  function boot() {
    installStudentHook();
    var obs = new MutationObserver(scheduleDecorate);
    obs.observe(document.body, { childList: true, subtree: true });
    scheduleDecorate();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  // v12.1.57 (Gate 176): other modules register their own Level-2 renderer + Level-1 action pills for a new row kind,
  // so their rows use this exact router / same-box expansion (zero modals) instead of a second row system.
  function register(kind, renderer, actions) {
    if (!kind || !/^[a-z0-9]+$/i.test(kind)) return false;
    if (renderer && typeof renderer.html === 'function') RENDER[kind] = renderer;
    if (Array.isArray(actions)) ACTIONS[kind] = actions;
    return true;
  }

  window.SamyakRowsV12156 = {
    register: register, hdr: hdr,
    version: VER, actionsHtml: actionsHtml, expand: expand, collapse: collapse, toggle: toggle, mountInto: mountInto, openPanel: openPanel,
    setItem: setItem, invalidate: invalidate, prefetch: prefetch, leadStepperHtml: leadStepperHtml, loadTimeline: loadTimeline,
    timelineHtml: timelineHtml, inlineLinkPanelHtml: inlineLinkPanelHtml, bindLinkPanel: bindLinkPanel, decorate: decorate,
    openStudent360Inline: inlineStudent360, esc: esc, inr: inr, api: api
  };
})();
