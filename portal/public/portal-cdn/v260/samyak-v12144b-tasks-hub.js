/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.44b — Unified Role-Based ✅ Tasks Hub + TickTick-style My Tasks (Gate 161)
 * Sub-tabs come from the server (role-scoped); the client never decides visibility.
 * I / We follows the top-left lens toggle (localStorage smyk710_lens) — I = needing me, We = org/team.
 *  • My Tasks: quick-add (title, assignee, due, priority, depends-on), filter pills, side panel
 *    (subtasks, reassign, due/priority, Blocked-by / Blocks, mark done).
 *  • Corrections: /api/v76/corrections (+ /act, maker-checker preserved server-side).
 *  • Onboarding Approvals: /api/v12143/onboarding/queue (+ /act; zero salary for HR).
 *  • Approvals & Flags: embeds the v12.1.44 approvals / staff payments hub.
 *  • Discrepancies: /api/v12144b/discrepancies (Accounts / Shankar, Audit, Admins, CMD only).
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk12144bTasksHub) return;
  window.__smyk12144bTasksHub = true;

  const S = { tab: 'MY_TASKS', filter: 'ASSIGNED_TO_ME', legacy: false, openTaskId: '', assignees: null, lastSummary: null };
  // v12.1.53 (Gate 172): Kanha live-count cards open the hub directly on Approvals / Corrections / Discrepancies.
  window.setTasksHubTabV12153 = function (tab) { if (Object.prototype.hasOwnProperty.call(TAB_LABELS_V12153, tab)) S.tab = tab; };
  const TAB_LABELS = {
    MY_TASKS: '🗂 My Tasks',
    CORRECTIONS: '✏️ Corrections',
    ONBOARDING: '🧑‍💼 Onboarding Approvals',
    APPROVALS: '🛎 Approvals & Flags',
    DISCREPANCIES: '⚖️ Discrepancies',
    TICKETS: '🎫 Tickets',
    CMD_DECISIONS: '👑 CMD Decisions' // v12.1.83d: offered by the server to the real CMD only
  };
  const TAB_LABELS_V12153 = TAB_LABELS;
  const FILTERS = [
    ['ASSIGNED_TO_ME', 'Assigned to Me'],
    ['ASSIGNED_BY_ME', 'Assigned by Me'],
    ['BLOCKED', 'Blocked / Dependent'],
    ['COMPLETED', 'Completed'],
    ['TEAM', 'Team Tasks']
  ];
  const PRIO_COLOR = { URGENT: '#dc2626', HIGH: '#ea580c', MEDIUM: '#2563eb', LOW: '#64748b' };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function lens() { try { return window.localStorage.getItem('smyk710_lens') === 'I' ? 'I' : 'WE'; } catch (_e) { return 'WE'; } }
  function toast(msg) { if (typeof window.toastV700 === 'function') window.toastV700(msg); else if (typeof window.showToast === 'function') window.showToast(msg); else console.info(msg); }
  // v12.1.57 (Gate 176): zero popups — a reason / note is asked INLINE right under the clicked control (no window.prompt).
  // Resolves the trimmed text, '' when optional and left empty, or null when cancelled.
  function inlineAsk(anchor, label, opts) {
    const o = opts || {};
    return new Promise((resolve) => {
      const host = (anchor && (anchor.closest('td, [data-o157], div'))) || anchor.parentNode;
      const old = host.querySelector(':scope > [data-ask157]'); if (old) old.remove();
      const box = document.createElement('div');
      box.setAttribute('data-ask157', '1');
      box.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px;white-space:normal;';
      box.innerHTML = `<input type="text" class="smyk156-in" style="flex:1 1 220px;" maxlength="400" placeholder="${esc(label)}" value="${esc(o.value || '')}"><button type="button" class="smyk156-btn pri" data-ok>${esc(o.okLabel || 'Submit')}</button><button type="button" class="smyk156-btn" data-no>Cancel</button><span class="smyk156-err" data-er></span>`;
      host.appendChild(box);
      const inp = box.querySelector('input');
      const done = (v) => { box.remove(); resolve(v); };
      const ok = () => { const v = inp.value.trim(); if (o.required && !v) { box.querySelector('[data-er]').textContent = 'Required'; return; } done(v); };
      box.querySelector('[data-ok]').addEventListener('click', (ev) => { ev.stopPropagation(); ok(); });
      box.querySelector('[data-no]').addEventListener('click', (ev) => { ev.stopPropagation(); done(null); });
      inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ok(); if (ev.key === 'Escape') done(null); });
      try { inp.focus({ preventScroll: true }); } catch (_e) { /* ignore */ }
    });
  }

  async function api(method, url, body) {
    try {
      const r = await fetch(url, {
        method,
        credentials: 'include',
        cache: 'no-store',
        headers: Object.assign({ 'Content-Type': 'application/json' }, window.__smykViewAsEmail ? { 'X-Samyak-User': window.__smykViewAsEmail } : {}),
        body: body ? JSON.stringify(body) : undefined
      });
      let d = null;
      try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: `HTTP ${r.status}` });
    } catch (_e) { return { ok: false, httpStatus: 0, error: 'Network error' }; }
  }

  function pill(id, label, count, active, attr) {
    const c = typeof count === 'number' ? ` <span style="background:${active ? '#fff' : '#0f172a'};color:${active ? '#0f172a' : '#fff'};border-radius:999px;padding:0 7px;font-size:11px;margin-left:4px;">${count}</span>` : '';
    return `<button type="button" ${attr}="${esc(id)}" style="padding:6px 12px;border-radius:999px;border:1px solid ${active ? '#0f172a' : '#cbd5e1'};background:${active ? '#0f172a' : '#fff'};color:${active ? '#fff' : '#0f172a'};font-weight:800;font-size:12.5px;cursor:pointer;">${esc(label)}${c}</button>`;
  }

  function setTopBadge(n) {
    try {
      document.querySelectorAll('[data-smyk-tasks-badge], #smykTasksBadgeV700').forEach((el) => { el.textContent = n > 99 ? '99+' : String(n); el.style.display = n > 0 ? '' : 'none'; });
    } catch (_e) {}
    window.__smykTasksBadgeV12144b = n;
  }

  // ==========================================================================
  // Hub shell
  // ==========================================================================
  window.renderTasksHubV12144b = async function (stage) {
    if (S.legacy) return false;
    const scope = lens();
    const sum = await api('GET', `/api/v12144b/tasks-hub/summary?scope=${scope}`);
    if (!sum.ok || !Array.isArray(sum.tabs) || !sum.tabs.length) return false; // fail-open to v12.1.44 hub
    // v12.1.56 (Gate 175): 🎫 Tickets queue joins the hub for every signed-in staff member (the tickets API scopes
    // rows to reporter / assignee / admin visibility server-side).
    if (!sum.tabs.includes('TICKETS')) sum.tabs = sum.tabs.concat(['TICKETS']);
    S.lastSummary = sum;
    if (!sum.tabs.includes(S.tab)) S.tab = sum.tabs[0];
    setTopBadge(Number(sum.badge || 0));
    stage.innerHTML = `
      <div class="card700" style="padding:12px 15px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h2 style="margin:0;font-size:18px;font-weight:900;">✅ Tasks <span style="font-size:12px;font-weight:700;color:#64748b;">${scope === 'I' ? '👤 I — needing me' : '👥 We — team / org-wide'}</span></h2>
          <button type="button" data-legacy="1" style="padding:5px 10px;border-radius:999px;border:1px dashed #cbd5e1;background:#fff;font-size:11.5px;color:#475569;cursor:pointer;">🚀 Projects &amp; legacy view</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
          ${sum.tabs.map((t) => pill(t, TAB_LABELS[t] || t, sum.counts ? sum.counts[t] : undefined, S.tab === t, 'data-tab')).join('')}
        </div>
        ${(sum.unavailable || []).length ? `<div style="font-size:11px;color:#b45309;margin-top:6px;">Counts unavailable: ${esc(sum.unavailable.join(', '))}</div>` : ''}
      </div>
      <div id="smyk12144bBody"></div>`;
    stage.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { S.tab = b.getAttribute('data-tab'); window.renderTasksHubV12144b(stage); }));
    stage.querySelector('[data-legacy]').addEventListener('click', () => {
      S.legacy = true;
      const done = () => { S.legacy = false; };
      Promise.resolve(typeof window.renderActiveStage === 'function' ? window.renderActiveStage() : null).finally(() => setTimeout(done, 300));
    });
    const body = stage.querySelector('#smyk12144bBody');
    const r = { MY_TASKS: renderMyTasks, CORRECTIONS: renderCorrections, ONBOARDING: renderOnboarding, APPROVALS: renderApprovals, DISCREPANCIES: renderDiscrepancies, TICKETS: renderTickets, CMD_DECISIONS: renderCmdDecisions }[S.tab];
    await (r || renderMyTasks)(body, stage, scope, sum);
    return true;
  };

  function refresh(stage) { return window.renderTasksHubV12144b(stage); }

  // ==========================================================================
  // My Tasks (TickTick-style)
  // ==========================================================================
  async function loadAssignees(q) {
    const r = await api('GET', `/api/v12144b/tasks/assignees?q=${encodeURIComponent(q || '')}`);
    return r.ok ? r : { roles: [], people: [] };
  }

  async function renderMyTasks(el, stage, scope) {
    if (scope !== 'WE' && S.filter === 'TEAM') S.filter = 'ASSIGNED_TO_ME';
    const data = await api('GET', `/api/v12144b/tasks?filter=${S.filter}&scope=${scope}`);
    if (!data.ok) { el.innerHTML = `<div class="card700" style="padding:14px;color:#b91c1c;">${esc(data.error || 'Could not load tasks.')}</div>`; return; }
    if (!S.assignees) S.assignees = await loadAssignees('');
    const items = data.items || [];
    const pills = FILTERS.filter(([k]) => k !== 'TEAM' || scope === 'WE').map(([k, label]) => pill(k, label, (data.counts || {})[k], S.filter === k, 'data-filter')).join('');
    const opts = (S.assignees.people || []).map((p) => `<option value="${esc(p.email)}">${esc(p.name || p.email)} · ${esc(p.role)}${p.branch ? ' · ' + esc(p.branch) : ''}</option>`).join('');
    const roleOpts = (S.assignees.roles || []).map((r) => `<option value="role:${esc(r)}">Role: ${esc(r)}</option>`).join('');
    const depOpts = items.filter((t) => t.status !== 'DONE').map((t) => `<option value="${esc(t.taskId)}">${esc(t.title.slice(0, 60))}</option>`).join('');
    el.innerHTML = `
      <div class="card700" style="padding:12px 14px;margin-bottom:10px;">
        <form data-quickadd style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <input name="title" required minlength="3" maxlength="240" placeholder="➕ Add a task… (e.g. Call Kudi branch about 3 pending receipts)" style="flex:2 1 260px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;">
          <select name="assignee" style="flex:1 1 170px;padding:8px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px;">
            <option value="">👤 Assign to me</option>${roleOpts}${opts}
          </select>
          <input name="dueDate" type="date" style="padding:7px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px;">
          <select name="priority" style="padding:8px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px;">
            <option value="MEDIUM">● Medium</option><option value="HIGH">● High</option><option value="URGENT">● Urgent</option><option value="LOW">● Low</option>
          </select>
          ${depOpts ? `<select name="dependsOn" style="flex:1 1 150px;padding:8px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px;">
            <option value="">⛓ Depends on (optional)</option>${depOpts}
          </select>` : '' /* v12.1.68: no open task to depend on → no empty dropdown */}
          <button type="submit" class="btn700 btn700-amber">Add</button>
        </form>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">${pills}</div>
        ${data.persisted === 'memory' ? '<div style="font-size:11px;color:#b45309;margin-top:6px;">Tasks are held in memory until the tasks database migration is applied.</div>' : ''}
      </div>
      <div data-list style="min-width:0;">
          ${items.length ? groupedTasksHtml(items) : `<div class="card700" style="padding:18px;text-align:center;color:#64748b;">Nothing here. ${S.filter === 'ASSIGNED_TO_ME' ? 'You are all caught up ✨' : ''}</div>`}
      </div>`;
    el.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => { S.filter = b.getAttribute('data-filter'); refresh(stage); }));
    el.querySelector('[data-quickadd]').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const f = ev.target;
      const a = f.assignee.value;
      const body = { title: f.title.value, dueDate: f.dueDate.value, priority: f.priority.value, dependsOnTaskId: f.dependsOn ? f.dependsOn.value : '' };
      if (a.startsWith('role:')) body.assigneeRole = a.slice(5); else if (a) body.assigneeEmail = a;
      const r = await api('POST', '/api/v12144b/tasks', body);
      if (!r.ok) return toast(`❌ ${r.error || 'Could not add task'}`);
      toast('✅ Task added');
      S.openTaskId = r.taskId;
      refresh(stage);
    });
    el.querySelectorAll('[data-done]').forEach((b) => b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      const id = b.getAttribute('data-done');
      const isDone = b.getAttribute('data-isdone') === '1';
      const r = await api('PATCH', `/api/v12144b/tasks/${encodeURIComponent(id)}`, { status: isDone ? 'OPEN' : 'DONE' });
      if (!r.ok) return toast(`⛔ ${r.error || 'Could not update'}`);
      refresh(stage);
    }));
    el.querySelectorAll('[data-next158]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const a = b.getAttribute('data-next158');
      if (a === 'OPEN_TICKET') { S.tab = 'TICKETS'; S.openTicketId = b.getAttribute('data-ref'); refresh(stage); }
      else if (a === 'OPEN_ACCOUNTS' && typeof window.navV700 === 'function') window.navV700('ACCOUNTS', '');
      else if (a === 'OPEN_HIRING' && typeof window.navV700 === 'function') window.navV700('HR', 'HIRING');
    }));
    // v12.1.56 (Gate 175): row click / ▾ grows the SAME task card with the full detail + inline actions (the old
    // right-hand side panel is gone). The shared router in samyak-v12156-inline-rows.js owns the click.
    const R = window.SamyakRowsV12156;
    items.forEach((t) => {
      if (!R) return;
      R.setItem('task', t.taskId, Object.assign({}, t, {
        __renderTask: (host, close) => { S.openTaskId = t.taskId; renderPanel(host, items, stage, close); },
        __toggleDone: async (btn) => {
          if (btn) btn.disabled = true;
          const r = await api('PATCH', `/api/v12144b/tasks/${encodeURIComponent(t.taskId)}`, { status: t.status === 'DONE' ? 'OPEN' : 'DONE' });
          if (!r.ok) { if (btn) btn.disabled = false; return toast(`⛔ ${r.error || 'Could not update'}`); }
          toast(t.status === 'DONE' ? '↺ Reopened' : '✅ Done'); refresh(stage);
        }
      }));
    });
    if (S.openTaskId && R) {
      const row = el.querySelector(`[data-open="${CSS.escape(S.openTaskId)}"]`);
      if (row) R.expand(row, 'task', S.openTaskId, {});
    }
  }

  // v12.1.58 (Gate 177): group by P0 / P1 / P2, then Department — plain-English titles, why it's mine, 1-click next step.
  const BUCKETS_V12158 = [['P0', '🔴 P0 — Urgent / overdue', '#dc2626'], ['P1', '🟠 P1 — Today / high', '#ea580c'], ['P2', '🔵 P2 — Normal', '#2563eb']];
  function groupedTasksHtml(items) {
    if (!items.some((t) => t.priorityBucket)) return items.map(taskRow).join('');
    const open = items.filter((t) => t.status !== 'DONE'); const done = items.filter((t) => t.status === 'DONE');
    let html = '';
    for (const [b, label, color] of BUCKETS_V12158) {
      const inB = open.filter((t) => (t.priorityBucket || 'P2') === b);
      if (!inB.length) continue;
      const depts = Array.from(new Set(inB.map((t) => t.department || 'Ops'))).sort();
      html += `<div style="margin-top:10px;"><div style="font-weight:900;font-size:13px;color:${color};padding:2px 4px;">${label} <span style="color:#64748b;font-weight:700;">(${inB.length})</span></div>`;
      for (const dp of depts) {
        const rows = inB.filter((t) => (t.department || 'Ops') === dp);
        html += `<div style="font-size:11.5px;font-weight:800;color:#475569;margin:6px 0 0 4px;">🏷 ${esc(dp)} · ${rows.length}</div>${rows.map(taskRow).join('')}`;
      }
      html += '</div>';
    }
    if (done.length) html += `<div style="margin-top:10px;"><div style="font-weight:900;font-size:13px;color:#16a34a;padding:2px 4px;">✅ Done (${done.length})</div>${done.map(taskRow).join('')}</div>`;
    return html;
  }
  function nextActionHtml(t) {
    const n = t.nextAction; if (!n || t.status === 'DONE') return '';
    if (n.action === 'DONE') return '';
    return `<button type="button" class="btn700 btn700-soft" data-next158="${esc(n.action)}" data-ref="${esc(n.ref || '')}" style="padding:2px 9px;font-size:11.5px;">${esc(n.label)}</button>`;
  }
  function taskRow(t) {
    const sub = t.subtasks && t.subtasks.length ? `<span style="color:#475569;">☑ ${t.subtaskDone}/${t.subtasks.length}</span>` : '';
    const badges = [
      t.isBlocked ? `<span style="background:#fee2e2;color:#991b1b;border-radius:6px;padding:1px 6px;">⛔ Blocked by ${t.blockedBy.filter((b) => !b.done).length}</span>` : '',
      t.blocks && t.blocks.length ? `<span style="background:#fef3c7;color:#92400e;border-radius:6px;padding:1px 6px;">⛓ Blocks ${t.blocks.length}</span>` : '',
      t.isOverdue ? '<span style="background:#fee2e2;color:#b91c1c;border-radius:6px;padding:1px 6px;">Overdue</span>' : ''
    ].join(' ');
    const who = t.assigneeEmail || (t.assigneeRole ? `Role: ${t.assigneeRole}` : '');
    const R = window.SamyakRowsV12156;
    return `<div class="card700" data-open="${esc(t.taskId)}" data-smyk156-row="1" data-smyk156-kind="task" data-smyk156-id="${esc(t.taskId)}" style="padding:10px 12px;margin-bottom:0;margin-top:6px;cursor:pointer;border-left:4px solid ${PRIO_COLOR[t.priority] || '#94a3b8'};">
      <div style="display:flex;gap:10px;align-items:flex-start;">
        <button type="button" data-done="${esc(t.taskId)}" data-isdone="${t.status === 'DONE' ? 1 : 0}" title="${t.status === 'DONE' ? 'Reopen' : 'Mark done'}" style="width:20px;height:20px;border-radius:50%;border:2px solid ${PRIO_COLOR[t.priority] || '#94a3b8'};background:${t.status === 'DONE' ? (PRIO_COLOR[t.priority] || '#94a3b8') : '#fff'};color:#fff;font-size:11px;cursor:pointer;flex:none;">${t.status === 'DONE' ? '✓' : ''}</button>
        <div style="flex:1;min-width:0;">
          <div style="font-weight:800;font-size:13.5px;${t.status === 'DONE' ? 'text-decoration:line-through;color:#94a3b8;' : ''}">${esc(t.displayTitle || t.title)}</div>
          ${t.whyAssigned ? `<div style="font-size:11.5px;color:#475569;margin-top:2px;">💡 Why you: ${esc(t.whyAssigned)}${t.priorityLabel ? ` · <b>${esc(t.priorityLabel)}</b>` : ''} ${nextActionHtml(t)}</div>` : ''}
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:11.5px;color:#64748b;margin-top:3px;">
            ${t.dueDate ? `<span>📅 ${esc(t.dueDate)}</span>` : ''}<span>👤 ${esc(who)}</span>${sub}${badges}
            ${t.sourceType && t.sourceType !== 'MANUAL' ? `<span>🔗 ${esc(t.sourceLabel || t.sourceType)}${t.sourceRef ? ' ' + esc(t.sourceRef) : ''}</span>` : ''}
          </div>
        </div>
        ${R ? R.actionsHtml('task', t.taskId) : ''}
      </div>
    </div>`;
  }

  function renderPanel(panel, items, stage, onClose) {
    const t = items.find((x) => x.taskId === S.openTaskId);
    if (!panel) return;
    if (!t) { panel.innerHTML = '<div class="card700" style="padding:16px;color:#64748b;font-size:12.5px;">Select a task to see subtasks, dependencies and details.</div>'; return; }
    const ro = !t.canEdit;
    const otherOpts = items.filter((x) => x.taskId !== t.taskId && !(t.blockedBy || []).some((b) => b.taskId === x.taskId)).map((x) => `<option value="${esc(x.taskId)}">${esc(x.title.slice(0, 60))}</option>`).join('');
    const people = (S.assignees && S.assignees.people) || [];
    const roles = (S.assignees && S.assignees.roles) || [];
    panel.innerHTML = `<div class="card700" style="padding:14px;position:sticky;top:8px;">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
        <div style="font-weight:900;font-size:15px;">${esc(t.title)}</div>
        <button type="button" data-close style="border:none;background:none;font-size:16px;cursor:pointer;">✕</button>
      </div>
      ${t.description ? `<div style="font-size:12.5px;color:#475569;margin:6px 0;white-space:pre-wrap;">${esc(t.description)}</div>` : ''}
      <div style="font-size:11.5px;color:#64748b;margin:4px 0 10px;">Created by ${esc(t.createdBy || '—')} · ${esc(t.taskId)}</div>
      <div style="display:grid;grid-template-columns:auto 1fr;gap:6px 8px;align-items:center;font-size:12.5px;">
        <label>Assignee</label>
        <select data-f="assignee" ${ro ? 'disabled' : ''} style="padding:6px;border:1px solid #cbd5e1;border-radius:8px;">
          <option value="">—</option>
          ${roles.map((r) => `<option value="role:${esc(r)}" ${t.assigneeRole === r && !t.assigneeEmail ? 'selected' : ''}>Role: ${esc(r)}</option>`).join('')}
          ${t.assigneeEmail && !people.some((p) => p.email === t.assigneeEmail) ? `<option value="${esc(t.assigneeEmail)}" selected>${esc(t.assigneeEmail)}</option>` : ''}
          ${people.map((p) => `<option value="${esc(p.email)}" ${t.assigneeEmail === p.email ? 'selected' : ''}>${esc(p.name || p.email)}</option>`).join('')}
        </select>
        <label>Due</label><input data-f="dueDate" type="date" value="${esc(t.dueDate)}" ${ro ? 'disabled' : ''} style="padding:5px;border:1px solid #cbd5e1;border-radius:8px;">
        <label>Priority</label>
        <select data-f="priority" ${ro ? 'disabled' : ''} style="padding:6px;border:1px solid #cbd5e1;border-radius:8px;">
          ${['URGENT', 'HIGH', 'MEDIUM', 'LOW'].map((p) => `<option ${t.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
        </select>
      </div>
      <div style="margin-top:12px;font-weight:800;font-size:12.5px;">☑ Subtasks</div>
      <div data-subs>${(t.subtasks || []).map((s) => `<div style="display:flex;gap:6px;align-items:center;font-size:12.5px;margin-top:4px;">
          <input type="checkbox" data-subtoggle="${esc(s.subtaskId)}" ${s.isDone ? 'checked' : ''} ${ro ? 'disabled' : ''}>
          <span style="flex:1;${s.isDone ? 'text-decoration:line-through;color:#94a3b8;' : ''}">${esc(s.title)}${s.assigneeEmail ? ` <span style="color:#64748b;">· ${esc(s.assigneeEmail)}</span>` : ''}${s.dueDate ? ` <span style="color:#64748b;">· ${esc(s.dueDate)}</span>` : ''}</span>
          ${ro ? '' : `<button type="button" data-subdel="${esc(s.subtaskId)}" title="Delete" style="border:none;background:none;cursor:pointer;color:#b91c1c;">🗑</button>`}
        </div>`).join('') || '<div style="font-size:12px;color:#94a3b8;">No subtasks yet.</div>'}</div>
      ${ro ? '' : `<form data-subadd style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;">
          <input name="title" placeholder="Add subtask" style="flex:2 1 120px;padding:6px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
          <select name="assignee" style="flex:1 1 90px;padding:6px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;"><option value="">Anyone</option>${people.map((p) => `<option value="${esc(p.email)}">${esc(p.name || p.email)}</option>`).join('')}</select>
          <input name="dueDate" type="date" style="padding:5px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
          <button class="btn700 btn700-soft" type="submit">＋</button></form>`}
      <div style="margin-top:12px;font-weight:800;font-size:12.5px;">⛓ Dependencies</div>
      <div style="font-size:12px;margin-top:4px;">${(t.blockedBy || []).map((b) => `<div style="display:flex;gap:6px;align-items:center;margin-top:3px;"><span style="background:${b.done ? '#dcfce7' : '#fee2e2'};border-radius:6px;padding:1px 6px;">${b.done ? '✓' : '⛔'} Blocked by</span><span style="flex:1;">${esc(b.title)}</span>${ro ? '' : `<button type="button" data-depdel="${esc(b.taskId)}" style="border:none;background:none;cursor:pointer;color:#b91c1c;">✕</button>`}</div>`).join('')}
        ${(t.blocks || []).map((b) => `<div style="margin-top:3px;"><span style="background:#fef3c7;border-radius:6px;padding:1px 6px;">⛓ Blocks</span> ${esc(b.title)}</div>`).join('')}
        ${!(t.blockedBy || []).length && !(t.blocks || []).length ? '<span style="color:#94a3b8;">None.</span>' : ''}</div>
      ${ro || !otherOpts ? '' : `<div style="display:flex;gap:4px;margin-top:6px;"><select data-depadd style="flex:1;padding:6px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;"><option value="">Link: blocked by…</option>${otherOpts}</select></div>`}
      <div style="font-size:11.5px;color:#64748b;margin-top:10px;">🕒 ${t.createdAt ? 'Created ' + esc(String(t.createdAt).slice(0, 16).replace('T', ' ')) + ' · ' : ''}${t.dueDate ? 'Due ' + esc(t.dueDate) : 'No due date'}${t.isOverdue ? ' · <b style="color:#b91c1c;">Overdue</b>' : ''}${t.completedAt ? ' · Done ' + esc(String(t.completedAt).slice(0, 16).replace('T', ' ')) : ''}</div>
      ${ro ? '<div style="font-size:11.5px;color:#64748b;margin-top:12px;">View only — only the assignee, the creator or an admin can change this task.</div>' : `<div data-smyk156-panel="note" style="margin-top:12px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;"><input data-note-in data-smyk156-focus="1" maxlength="200" placeholder="💬 Note / remark (saved to this task's checklist)" style="flex:1 1 240px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px;"><button type="button" class="btn700 btn700-soft" data-note-save>💬 Save note</button></div>
        <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;">
        <button type="button" class="btn700 btn700-amber" data-markdone>${t.status === 'DONE' ? '↺ Reopen' : '✅ Mark done'}</button>
        <button type="button" class="btn700 btn700-soft" data-cancel style="color:#b91c1c;">Cancel task</button></div></div>`}
    </div>`;
    const base = `/api/v12144b/tasks/${encodeURIComponent(t.taskId)}`;
    const after = async (r, okMsg) => { if (!r.ok) { toast(`⛔ ${r.error || 'Failed'}`); return; } if (okMsg) toast(okMsg); await refresh(stage); };
    panel.querySelector('[data-close]').addEventListener('click', (ev) => { ev.stopPropagation(); S.openTaskId = ''; if (typeof onClose === 'function') onClose(); else renderPanel(panel, items, stage); });
    if (ro) return;
    panel.querySelector('[data-f="assignee"]').addEventListener('change', async (ev) => {
      const v = ev.target.value;
      if (!v) return;
      await after(await api('PATCH', base, v.startsWith('role:') ? { assigneeRole: v.slice(5), assigneeEmail: '' } : { assigneeEmail: v, assigneeRole: '' }), '👤 Reassigned');
    });
    panel.querySelector('[data-f="dueDate"]').addEventListener('change', async (ev) => after(await api('PATCH', base, { dueDate: ev.target.value }), '📅 Due date updated'));
    panel.querySelector('[data-f="priority"]').addEventListener('change', async (ev) => after(await api('PATCH', base, { priority: ev.target.value }), '● Priority updated'));
    panel.querySelectorAll('[data-subtoggle]').forEach((c) => c.addEventListener('change', async () => after(await api('PATCH', `${base}/subtasks/${encodeURIComponent(c.getAttribute('data-subtoggle'))}`, { isDone: c.checked }))));
    panel.querySelectorAll('[data-subdel]').forEach((b) => b.addEventListener('click', async () => after(await api('DELETE', `${base}/subtasks/${encodeURIComponent(b.getAttribute('data-subdel'))}`), '🗑 Subtask deleted')));
    const sf = panel.querySelector('[data-subadd]');
    if (sf) sf.addEventListener('submit', async (ev) => { ev.preventDefault(); if (!sf.title.value.trim()) return; await after(await api('POST', `${base}/subtasks`, { title: sf.title.value, assigneeEmail: sf.assignee.value, dueDate: sf.dueDate.value })); });
    panel.querySelectorAll('[data-depdel]').forEach((b) => b.addEventListener('click', async () => after(await api('DELETE', `${base}/dependencies/${encodeURIComponent(b.getAttribute('data-depdel'))}`), '⛓ Link cleared')));
    const da = panel.querySelector('[data-depadd]');
    if (da) da.addEventListener('change', async () => { if (da.value) await after(await api('POST', `${base}/dependencies`, { dependsOnTaskId: da.value }), '⛓ Linked'); });
    panel.querySelector('[data-markdone]').addEventListener('click', async () => after(await api('PATCH', base, { status: t.status === 'DONE' ? 'OPEN' : 'DONE' }), t.status === 'DONE' ? '↺ Reopened' : '✅ Done'));
    // v12.1.56: inline 2-step cancel (no native confirm dialog).
    const cbtn = panel.querySelector('[data-cancel]');
    cbtn.addEventListener('click', async () => {
      if (cbtn.getAttribute('data-armed') !== '1') { cbtn.setAttribute('data-armed', '1'); cbtn.textContent = '⚠️ Confirm cancel'; return; }
      S.openTaskId = ''; await after(await api('PATCH', base, { status: 'CANCELLED' }), 'Task cancelled');
    });
    const nbtn = panel.querySelector('[data-note-save]');
    if (nbtn) nbtn.addEventListener('click', async () => {
      const v = (panel.querySelector('[data-note-in]') || {}).value || '';
      if (v.trim().length < 2) return;
      await after(await api('POST', `${base}/subtasks`, { title: `💬 ${v.trim()}` }), '💬 Note saved');
    });
  }

  // ==========================================================================
  // Corrections (reuses /api/v76/corrections + /act — maker-checker stays server-side)
  // ==========================================================================
  function rupeeDelta(c) {
    const a = Number(String(c.oldValue || '').replace(/[₹,\s]/g, ''));
    const b = Number(String(c.newValue || '').replace(/[₹,\s]/g, ''));
    return c.isMoneyMutation && Number.isFinite(a) && Number.isFinite(b) && (a || b) ? b - a : null;
  }
  async function renderCorrections(el, stage, scope) {
    el.innerHTML = '<div class="card700" style="padding:14px;color:#64748b;">Loading corrections…</div>';
    const r = await api('GET', `/api/v76/corrections?status=${scope === 'I' ? 'PENDING' : 'ALL'}`);
    if (!r.ok) { el.innerHTML = `<div class="card700" style="padding:14px;color:#b91c1c;">${esc(r.error || 'Could not load corrections.')}</div>`; return; }
    // v12.1.77 (TKT-2026-1115/1116): decided corrections stay visible (status shows APPROVED / REJECTED) but sit below
    // the open ones and carry no Approve button — "done" no longer looks like pending work.
    const openV12177 = (c) => String(c.status || '').includes('PENDING') || c.status === 'ACCOUNTS_VERIFIED';
    const items = (r.items || []).filter((c) => scope === 'WE' || c.canApproveDataNow || c.canApproveCmdMoneyNow || c.canVerifyAccountsMoney)
      .sort((x, y) => Number(openV12177(y)) - Number(openV12177(x)));
    el.innerHTML = `<div class="card700" style="padding:12px 14px;">
      <div style="font-weight:900;margin-bottom:8px;">✏️ Corrections <span style="font-size:12px;color:#64748b;font-weight:700;">${items.length} shown · money items need Accounts verify → CMD approve</span></div>
      ${items.length ? `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:12.5px;">
        <thead><tr style="text-align:left;color:#475569;border-bottom:1px solid #e2e8f0;"><th style="padding:6px;">Request</th><th>Branch</th><th>Student</th><th>Field</th><th>Δ ₹</th><th>Status</th><th></th></tr></thead>
        <tbody>${items.map((c) => {
          const d = rupeeDelta(c);
          return `<tr style="border-bottom:1px solid #f1f5f9;vertical-align:top;">
            <td style="padding:6px;"><b>${esc(c.requestId)}</b><div style="color:#64748b;font-size:11px;">${esc(c.requesterName || c.requesterEmail || '')} · ${esc(c.timestampIst || '')}</div></td>
            <td>${esc(c.branch)}</td><td>${esc(c.enrolmentId)}<div style="color:#64748b;">${esc(c.studentName)}</div></td>
            <td>${esc(c.fieldLabel || c.category)}<div style="color:#64748b;font-size:11px;">${esc(c.oldValue)} → <b>${esc(c.newValue)}</b></div></td>
            <td style="font-weight:800;color:${d == null ? '#94a3b8' : d < 0 ? '#b91c1c' : '#15803d'};">${d == null ? '—' : (d > 0 ? '+' : '') + inr(d)}</td>
            <td>${esc(c.status)}</td>
            <td style="white-space:nowrap;">
              ${(c.canApproveDataNow || c.canApproveCmdMoneyNow) && (String(c.status).includes('PENDING') || c.status === 'ACCOUNTS_VERIFIED') ? `<button type="button" class="btn700 btn700-amber" data-cact="APPROVE_APPLY" data-id="${esc(c.requestId)}">Approve</button>` : ''}
              ${c.canVerifyAccountsMoney && String(c.status).includes('PENDING') && c.status !== 'PENDING_CMD_APPROVAL' ? `<button type="button" class="btn700 btn700-soft" data-cact="ACCOUNTS_VERIFY" data-id="${esc(c.requestId)}">Resolve → CMD</button>` : ''}
              ${String(c.status).includes('PENDING') || c.status === 'ACCOUNTS_VERIFIED' ? `<button type="button" class="btn700 btn700-soft" style="color:#b91c1c;" data-cact="REJECT" data-id="${esc(c.requestId)}">Reject</button>` : ''}
            </td></tr>`;
        }).join('')}</tbody></table></div>` : '<div style="color:#64748b;font-size:12.5px;">No corrections need you right now.</div>'}
    </div>`;
    el.querySelectorAll('[data-cact]').forEach((b) => b.addEventListener('click', async () => {
      const action = b.getAttribute('data-cact');
      const remarks = action === 'REJECT' ? await inlineAsk(b, 'Reason for rejecting (sent to the requester)', { required: true, okLabel: 'Reject' }) : '';
      if (action === 'REJECT' && remarks === null) return;
      const res = await api('POST', '/api/v76/corrections/act', { requestId: b.getAttribute('data-id'), action, remarks: remarks || undefined });
      toast(res.ok ? `✅ ${action.replace('_', ' ')} done` : `⛔ ${res.error || 'Failed'}`);
      if (res.ok || res.alreadyDecided) refresh(stage); // v12.1.77: decided on another screen → reload, not a dead row
    }));
  }

  // ==========================================================================
  // Onboarding Approvals (reuses /api/v12143/onboarding/* — zero salary for HR is server-side)
  // ==========================================================================
  async function renderOnboarding(el, stage, scope) {
    el.innerHTML = '<div class="card700" style="padding:14px;color:#64748b;">Loading onboarding approvals…</div>';
    const r = await api('GET', '/api/v12143/onboarding/queue');
    if (!r.ok) { el.innerHTML = `<div class="card700" style="padding:14px;color:#b91c1c;">${esc(r.error || 'Could not load onboarding approvals.')}</div>`; return; }
    const all = r.items || [];
    // v12.1.57: "mine" = the NEXT gate is mine. Offering a later gate (e.g. Gate 2 while Gate 1 is still open) only produced 409s.
    const items = scope === 'I' ? all.filter((x) => (x.actionableGates || []).includes(x.nextGate)) : all;
    el.innerHTML = `<div class="card700" style="padding:12px 14px;">
      <div id="smyk169Gate1" style="font-weight:900;margin-bottom:8px;">🧑‍💼 Onboarding Approvals <span style="font-size:12px;color:#64748b;font-weight:700;">${items.length} pending${r.redactedView ? ' · Gate-1 · Portal Access' : ''}</span></div>
      ${items.length ? items.map((o) => {
        const gate = (o.actionableGates || []).includes(o.nextGate) ? o.nextGate : '';
        const waitOn = o.nextGate === 'GATE1' ? 'Waiting on Gate 1 (Monika / Meghna)' : o.nextGate === 'GATE2' ? 'Waiting on Gate 2 (Rakesh — HR)' : 'Waiting on another approver';
        // v12.1.69: Gate-1 = Portal Access only — the five non-salary fields render inline (no payroll notice; the
        // salary / payroll APIs stay 403 for Monika & Priyanka server-side).
        const g1 = o.gate1V12169 || {};
        const g1f = [['Branch', g1.branch || o.homeBranch], ['Role', g1.role || o.role], ['Portal Access', g1.portalAccess], ['Reporting Manager', g1.reportingManager], ['Joining Date', g1.joiningDate || o.effectiveDate]];
        return `<div data-o157="1" style="border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div style="min-width:0;"><b>${esc(o.fullName)}</b> <span style="color:#64748b;font-size:12px;">${esc(o.role)} · ${esc(o.homeBranch)} · ${esc(o.branchClass)}</span>
              <div style="font-size:11.5px;color:#64748b;">${esc(o.email)} · effective ${esc(o.effectiveDate || '—')} · next gate ${esc(o.nextGate || '—')}</div>
              <div class="smyk169-g1" style="display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:6px;font-size:11.5px;">${g1f.map(([k, val]) => `<span><span style="color:#64748b;">${esc(k)}:</span> <b>${esc(val || '—')}</b></span>`).join('')}</div></div>
            <div style="white-space:nowrap;">${gate ? `
              <button type="button" class="btn700 btn700-amber" data-oact="APPROVE" data-gate="${esc(gate)}" data-id="${esc(o.onboardingId)}">Approve (${esc(gate)})</button>
              <button type="button" class="btn700 btn700-soft" data-oact="INFO" data-id="${esc(o.onboardingId)}">Request info</button>
              <button type="button" class="btn700 btn700-soft" style="color:#b91c1c;" data-oact="REJECT" data-gate="${esc(gate)}" data-id="${esc(o.onboardingId)}">Reject</button>` : `<span style="font-size:11.5px;color:#94a3b8;">${esc(waitOn)}</span>`}</div>
          </div></div>`;
      }).join('') : '<div style="color:#64748b;font-size:12.5px;">No onboarding approvals waiting — every new joiner has been decided.</div><div data-onb-recent-v12177="1"></div>'}
    </div>`;
    // v12.1.77 (TKT-2026-1171 / 1109): an empty queue read as "the onboarding tab is gone". Show the last 14 days'
    // decided joiners read-only (same server-side redaction: no salary for HR / Sub-Admin) so staff can cross-check.
    if (!items.length) {
      const host = el.querySelector('[data-onb-recent-v12177]');
      api('GET', '/api/v12143/onboarding/queue?scope=all').then((ra) => {
        if (!host || !ra || !ra.ok) return;
        const cutoff = Date.now() - 14 * 86400000;
        const recent = (ra.items || []).filter((o) => !/^PENDING/i.test(String(o.approvalStatus || '')) && Date.parse(o.submittedAt || o.effectiveDate || '') >= cutoff).slice(0, 20);
        if (!recent.length) return;
        host.innerHTML = `<div style="font-weight:800;font-size:12.5px;margin:10px 0 6px;">Decided in the last 14 days (${recent.length}) — read-only</div>
          ${recent.map((o) => `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:1px solid #f1f5f9;padding:5px 0;font-size:12px;">
            <span><b>${esc(o.fullName)}</b> <span style="color:#64748b;">${esc(o.role)} · ${esc(o.homeBranch)}</span></span>
            <span style="color:${/APPROVED/i.test(o.approvalStatus) ? '#15803d' : '#64748b'};font-weight:700;">${esc(String(o.approvalStatus || '').replace(/_/g, ' '))} · joined ${esc(o.effectiveDate || '—')}</span></div>`).join('')}`;
      }).catch(() => {});
    }
    // v12.1.58 (Gate 177): every click answers — ⏳ Saving… → green ✓ + banner → red written error (button re-enabled).
    const A = window.SamyakActV12158;
    const run3 = (b, fn, o) => (A ? A.run(b, fn, o) : fn().then((r) => { toast(r.ok ? '✅ Done' : `⛔ ${r.error || 'Failed'}`); return r; }));
    el.querySelectorAll('[data-oact]').forEach((b) => b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (b.getAttribute('data-smyk158') === 'busy' || b.getAttribute('data-smyk158') === 'done') return;
      const act = b.getAttribute('data-oact');
      const id = b.getAttribute('data-id');
      const gate = b.getAttribute('data-gate');
      const row = items.find((x) => x.onboardingId === id) || {};
      if (act === 'INFO') {
        const note = await inlineAsk(b, 'What information is missing? (creates a task for the branch / requester)', { required: true, okLabel: 'Send' });
        if (!note) return;
        await run3(b, () => api('POST', '/api/v12144b/tasks', { title: `Onboarding info needed: ${row.fullName || id} — ${note}`.slice(0, 240), description: `Onboarding ${id} (${row.homeBranch || ''}). ${note}`, priority: 'HIGH', assigneeRole: row.homeBranch ? `BRANCH:${row.homeBranch}` : 'HR', branch: row.homeBranch || '' }), { okText: '📨 Sent', okBanner: `📨 Info request sent to ${row.homeBranch || 'HR'}` });
        return;
      }
      let note = '';
      if (act === 'REJECT') { note = await inlineAsk(b, 'Reason for rejecting', { required: true, okLabel: 'Reject' }); if (note === null) return; }
      const res = await run3(b, () => api('POST', '/api/v12143/onboarding/act', { onboardingId: id, gate, decision: act, note: note || '' }), {
        busyText: act === 'APPROVE' ? '⏳ Approving…' : '⏳ Saving…', okText: act === 'APPROVE' ? `✓ ${gate} approved` : '✕ Rejected', keepDone: true,
        okBanner: `✓ ${row.fullName || id}: ${gate} ${act === 'APPROVE' ? 'approved' : 'rejected'}`
      });
      if (res && res.ok) {
        const card = b.closest('[data-o157]');
        if (card) card.querySelectorAll('[data-oact]').forEach((x) => { if (x !== b) x.disabled = true; });
        setTimeout(() => refresh(stage), 1200);
      }
    }));
  }

  // ==========================================================================
  // Approvals & Flags (embeds the v12.1.44 approvals / staff payments / settlement hub)
  // ==========================================================================
  // v12.1.56 (Gate 175): Approvals render as unified 2-level rows (Tier · request · branch · amount · status ·
  // Actions). Approve / Reject happen inline in the expanded row; the v12.1.44 digest & settings stay one click
  // away in a collapsed section, and remain the full fallback when the queue API is unavailable.
  // v12.1.58 (Gate 177): ⏳ Pending (default; the badge counts pending only) | 📜 History (APPROVED / REJECTED, read-only).
  // The Pending DOM is exactly the v12.1.57 one; the switch is prepended after it renders.
  async function renderApprovals(el, stage, scope, sum) {
    // v12.1.63 (Gate 182): Unified Approvals strip (6 categories · Dependent on Me / Team / History & Auto-Approved)
    // mounted just above this stage; the department tier queue below keeps fee / money items. Never blocks this render.
    if (window.SamyakV12163 && typeof window.SamyakV12163.mountApprovalsHub === 'function') {
      try { window.SamyakV12163.mountApprovalsHub(el); } catch (_e163) { /* the tier queue still renders */ }
    }
    const H = window.SamyakApprovalsHistoryV12158;
    const segOf = () => {
      const seg = document.createElement('div');
      seg.setAttribute('data-apprseg', '1');
      seg.style.cssText = 'display:flex;gap:6px;margin-bottom:8px;';
      seg.innerHTML = `${pill('PENDING', '⏳ Pending', undefined, S.apprView !== 'HISTORY', 'data-apprview')}${pill('HISTORY', '📜 History', undefined, S.apprView === 'HISTORY', 'data-apprview')}`;
      seg.querySelectorAll('[data-apprview]').forEach((b) => b.addEventListener('click', () => { S.apprView = b.getAttribute('data-apprview'); refresh(stage); }));
      return seg;
    };
    if (H && S.apprView === 'HISTORY') {
      const inner = document.createElement('div');
      el.innerHTML = ''; el.appendChild(segOf()); el.appendChild(inner);
      return H.render(inner);
    }
    await renderApprovalsPending(el, stage, scope, sum);
    if (H && el.isConnected && !el.querySelector(':scope > [data-apprseg]')) el.insertBefore(segOf(), el.firstChild);
  }
  async function renderApprovalsPending(el, stage, scope, sum) {
    const d = (sum && sum.counts && sum.counts.APPROVALS_DETAIL) || {};
    const R = window.SamyakRowsV12156;
    // v12.1.57 (Gate 176): 🟢 Tier 1 (6h human-first SLA countdown) · 🟡 Tier 2 batch (Approve All) · 🔴 Tier 3 (₹ impact +
    // policy) · 🤖 AI Auto-Approved (inline Reject / Reconsider) · 📬 11 AM digest. The v12.1.56 list below is the fallback.
    if (window.SamyakApprovalsV12157 && R && typeof R.register === 'function') {
      // The previous content stays on screen until the v12.1.57 queue has answered (no blank flash, no stale-row race).
      const box7 = document.createElement('div'); box7.setAttribute('data-v12157-approvals', '1');
      const ok = await window.SamyakApprovalsV12157.render(box7, {
        beforeMount: () => {
          el.innerHTML = '<details data-v12156-legacy-approvals style="margin-top:10px;"><summary style="cursor:pointer;font-size:12.5px;font-weight:800;color:#475569;">⚙️ Staff payments, settlement &amp; approval settings</summary><div data-embed style="margin-top:8px;"></div></details>';
          el.insertBefore(box7, el.firstChild);
        },
        onChange: () => { if (typeof S.onApprovalChange === 'function') S.onApprovalChange(); }
      }).catch(() => false);
      if (ok) {
        const host7 = el.querySelector('[data-embed]'); const det7 = el.querySelector('[data-v12156-legacy-approvals]');
        det7.addEventListener('toggle', async () => {
          if (!det7.open || host7.getAttribute('data-filled') === '1') return;
          host7.setAttribute('data-filled', '1');
          if (typeof window.renderTasksHubV12144 === 'function') { try { if (await window.renderTasksHubV12144(host7)) return; } catch (_e) { /* fall through */ } }
          host7.innerHTML = '<div class="card700" style="padding:14px;color:#64748b;">Not available for your login.</div>';
        });
        S.onApprovalChange = () => {};
        return;
      }
    }
    const q = R ? await api('GET', '/api/v12144/approvals/queue') : { ok: false };
    const all = q.ok && q.tiers ? [].concat(q.tiers.tier3 || [], q.tiers.tier2 || [], q.tiers.tier1 || []) : [];
    el.innerHTML = `<div class="card700" style="padding:10px 14px;margin-bottom:10px;font-size:12.5px;display:flex;gap:14px;flex-wrap:wrap;">
        <span>🛎 Department approvals: <b>${Number(d.deptIssues || 0)}</b></span>
        <span>💸 Staff payment requests: <b>${Number(d.staffPayments || 0)}</b></span>
        ${d.liveFlaggedForms ? `<span>🚩 Live-flagged forms: <b>${Number(d.liveFlaggedForms)}</b></span>` : ''}
      </div>
      ${q.ok ? `<div class="smyk156-list" data-smyk156-list="approvals">
        <div class="smyk156-lr hdr"><span>Tier</span><span>Request · ID</span><span class="w">Branch</span><span class="w">Queue</span><span>Amount</span><span class="w">Status</span><span style="text-align:right">Actions</span></div>
        ${all.length ? all.map((a) => `<div class="smyk156-lr" data-smyk156-row="1" data-smyk156-kind="approval" data-smyk156-id="${esc(a.id)}">
          <span><span class="smyk156-tag ${a.tier === 3 ? 'bad' : a.tier === 2 ? 'warn' : 'ok'}">Tier ${esc(a.tier)}</span></span>
          <span><strong>${esc(a.title || a.summary || a.category || 'Approval')}</strong> · ${esc(a.id)}</span>
          <span class="w">${esc(a.branch || '')}</span><span class="w">${esc(a.queue || '')}</span><span>${inr(a.amountRs)}</span><span class="w">${esc(a.status || '')}</span>
          <span>${R.actionsHtml('approval', a.id)}</span></div>`).join('') : '<div style="padding:14px;color:#64748b;font-size:12.5px;">No pending approvals in your queues ✨</div>'}
      </div>` : ''}
      <details data-v12156-legacy-approvals ${q.ok ? '' : 'open'} style="margin-top:10px;"><summary style="cursor:pointer;font-size:12.5px;font-weight:800;color:#475569;">⚙️ Approval digest, tiers &amp; settings</summary><div data-embed style="margin-top:8px;"></div></details>`;
    if (q.ok && R) all.forEach((a) => R.setItem('approval', a.id, Object.assign({}, a, {})));
    const host = el.querySelector('[data-embed]');
    const fill = async () => {
      if (host.getAttribute('data-filled') === '1') return;
      host.setAttribute('data-filled', '1');
      if (typeof window.renderTasksHubV12144 === 'function') {
        try { if (await window.renderTasksHubV12144(host)) return; } catch (_e) {}
      }
      host.innerHTML = '<div class="card700" style="padding:14px;color:#64748b;">The approvals queue is not available for your login.</div>';
    };
    const det = el.querySelector('[data-v12156-legacy-approvals]');
    if (det.open) await fill(); else det.addEventListener('toggle', () => { if (det.open) fill(); });
    S.onApprovalChange = () => refresh(stage);
  }

  // ==========================================================================
  // 🎫 Tickets (v12.1.56 Gate 175) — helpdesk tickets as unified 2-level rows; Resolve / note / reopen inline.
  // ==========================================================================
  async function renderTickets(el, stage) {
    const R = window.SamyakRowsV12156;
    S.ticketFilter = S.ticketFilter || 'OPEN';
    const r = await api('GET', '/api/v1219/tickets');
    if (!r.ok) { el.innerHTML = `<div class="card700" style="padding:14px;color:#b91c1c;">${esc(r.error || 'Could not load tickets.')}</div>`; return; }
    const all = Array.isArray(r.tickets) ? r.tickets : [];
    const isOpen = (t) => !/RESOLVED|CLOSED/i.test(String(t.status || ''));
    const list = S.ticketFilter === 'OPEN' ? all.filter(isOpen) : all;
    const fpill = (k, label, n) => `<button type="button" data-tkf="${k}" style="padding:5px 11px;border-radius:999px;font-size:12px;font-weight:800;cursor:pointer;border:1px solid #cbd5e1;background:${S.ticketFilter === k ? '#0f172a' : '#fff'};color:${S.ticketFilter === k ? '#fff' : '#0f172a'};">${label} <span style="opacity:.75">${n}</span></button>`;
    el.innerHTML = `<div class="card700" style="padding:10px 14px;margin-bottom:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        ${fpill('OPEN', '🟠 Open', all.filter(isOpen).length)}${fpill('ALL', '📋 All', all.length)}
        <span style="font-size:12px;color:#64748b;">${Number(r.overdueCount || 0)} past SLA</span>
        <span style="flex:1"></span>
        ${typeof window.openHelpdeskTicketsDrawerV1219 === 'function' ? '<button type="button" class="btn700 btn700-amber" data-tk-raise>🎫 Raise ticket</button>' : ''}
      </div>
      <div class="smyk156-list" data-smyk156-list="tickets">
        <div class="smyk156-lr hdr"><span>Status</span><span>Ticket · Title</span><span class="w">Branch</span><span class="w">Category</span><span>SLA</span><span class="w">Reporter</span><span style="text-align:right">Actions</span></div>
        ${list.length ? list.map((t) => `<div class="smyk156-lr" data-smyk156-row="1" data-smyk156-kind="ticket" data-smyk156-id="${esc(t.ticketId)}">
          <span><span class="smyk156-tag ${t.isOverdue ? 'bad' : isOpen(t) ? 'warn' : 'ok'}">${esc(t.status || '')}</span></span>
          <span><strong>${esc(t.ticketId)}</strong> · ${esc(t.title || '')}</span>
          <span class="w">${esc(t.branch || '')}</span><span class="w">${esc(t.categoryLabel || t.category || '')}</span>
          <span>${esc(t.slaBadge || t.slaCountdown || (t.slaDueAt ? String(t.slaDueAt).slice(0, 10) : ''))}</span><span class="w">${esc(t.reporterName || '')}</span>
          <span>${R ? R.actionsHtml('ticket', t.ticketId) : ''}</span></div>`).join('') : '<div style="padding:14px;color:#64748b;font-size:12.5px;">No tickets here ✨</div>'}
      </div>`;
    if (R) list.forEach((t) => R.setItem('ticket', t.ticketId, t));
    // v12.1.83d: a link to one ticket (CMD Decisions, My Tasks "Open ticket") opens that exact ticket expanded.
    if (S.openTicketId) {
      const want = S.openTicketId;
      if (S.ticketFilter === 'OPEN' && !list.some((t) => t.ticketId === want) && all.some((t) => t.ticketId === want)) { S.ticketFilter = 'ALL'; return renderTickets(el, stage); }
      S.openTicketId = '';
      const row = el.querySelector(`[data-smyk156-row][data-smyk156-id="${CSS.escape(want)}"]`);
      if (row && R) { R.expand(row, 'ticket', want, {}); try { row.style.scrollMarginTop = '96px'; row.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (_e) { /* ignore */ } } else if (!row) toast(`Ticket ${want} is not in your list.`);
    }
    el.querySelectorAll('[data-tkf]').forEach((b) => b.addEventListener('click', () => { S.ticketFilter = b.getAttribute('data-tkf'); renderTickets(el, stage); }));
    const raise = el.querySelector('[data-tk-raise]');
    if (raise) raise.addEventListener('click', () => window.openHelpdeskTicketsDrawerV1219('raise'));
  }

  // ==========================================================================
  // v12.1.83d 👑 CMD Decisions (CMD only — the server offers the tab and answers 403 to everyone else).
  // Deciding only RECORDS the decision; money changes only after the team applies it with proof.
  // ==========================================================================
  const CD_CHIP = { PENDING: ['⏳ Waiting', '#92400e', '#fef3c7'], ON_HOLD: ['⏸ On hold', '#475569', '#e2e8f0'], APPROVED: ['✅ Approved', '#166534', '#dcfce7'], REJECTED: ['✖ Rejected', '#991b1b', '#fee2e2'], DONE: ['🏁 Applied', '#1e3a8a', '#dbeafe'] };
  function cdCanOpen(l) {
    if (!l) return false;
    if (l.kind === 'TICKET') return true; // opens inside this hub (🎫 Tickets tab)
    if (l.kind === 'STUDENT') return typeof window.openStudent360ModalV12144 === 'function' || typeof window.jumpAndResolveV760 === 'function';
    if (l.kind === 'PAGE' || l.kind === 'WISH') return typeof window.jumpAndResolveV760 === 'function' || typeof window.navV700 === 'function';
    return false;
  }
  function cdOpen(l, stage) {
    if (l.kind === 'TICKET') { S.tab = 'TICKETS'; S.openTicketId = l.id; S.ticketFilter = 'OPEN'; return refresh(stage); }
    if (l.kind === 'STUDENT') {
      if (typeof window.openStudent360ModalV12144 === 'function') return window.openStudent360ModalV12144(l.id);
      return window.jumpAndResolveV760('STUDENTS', 'DIRECTORY', l.id);
    }
    if (l.kind === 'PAGE' || l.kind === 'WISH') {
      if (typeof window.jumpAndResolveV760 === 'function') return window.jumpAndResolveV760(l.module, l.sub || undefined, l.id || '');
      return window.navV700(l.module, l.sub || undefined);
    }
    return null;
  }
  function cdChip(st) { const c = CD_CHIP[st] || CD_CHIP.PENDING; return `<span style="background:${c[2]};color:${c[1]};border-radius:999px;padding:2px 9px;font-size:11.5px;font-weight:800;white-space:nowrap;">${c[0]}</span>`; }
  function cdRupee(x) { const a = String(x.amountRs || '').trim(); return a ? (/^\d+$/.test(a) ? inr(a) : (/^\d/.test(a) ? '₹' : '') + esc(a.replace(/\b(\d{4,})\b/g, (m) => Number(m).toLocaleString('en-IN')))) : '—'; }
  function cdItemHtml(x, g) {
    const s = x.source || {};
    const who = [s.reporterName ? `Raised by ${esc(s.reporterName)}` : '', ...(x.students || []).map((st) => st.notFound ? `${esc(st.studentId)} (not found)` : `${esc(st.studentId)} ${esc(st.name)}${st.course ? ' · ' + esc(st.course) : ''}${st.branch ? ' · ' + esc(st.branch) : ''} · fee ${inr(st.totalRs)} · paid ${inr(st.paidRs)} · due ${inr(st.dueRs)}${st.status && !/^active$/i.test(st.status) ? ' · ' + esc(st.status) : ''}`)].filter(Boolean);
    const wrong = [s.title, s.description && s.description !== s.title ? s.description : ''].filter(Boolean).join(' — ');
    const links = (x.links || []).filter(cdCanOpen);
    const btn = (d, label, cls) => (x.status === d || x.status === 'DONE') ? '' : `<button type="button" class="smyk156-btn ${cls || ''}" data-cd-decide="${d}" data-cd-id="${esc(x.itemId)}" style="min-height:36px;">${label}</button>`;
    return `<div class="card700" data-cd-item="${esc(x.itemId)}" style="padding:10px 12px;margin-top:8px;border-left:4px solid ${x.status === 'PENDING' ? '#f59e0b' : x.status === 'APPROVED' ? '#16a34a' : x.status === 'REJECTED' ? '#dc2626' : '#94a3b8'};">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
        <div style="font-weight:900;font-size:13.5px;">${esc(x.ref)} <span style="font-weight:700;color:#475569;">· ${esc(x.subtype || '')}</span></div>
        <div style="display:flex;gap:6px;align-items:center;"><span style="font-weight:900;">${cdRupee(x)}</span>${cdChip(x.status)}</div>
      </div>
      <div style="font-size:12px;color:#475569;margin-top:3px;">🏢 ${esc(s.branch || '—')}${s.createdAt ? ' · ' + esc(String(s.createdAt).slice(0, 10)) : ''}${s.status ? ' · ticket ' + esc(s.status) : ''}</div>
      ${who.length ? `<div style="font-size:12.5px;margin-top:4px;">👤 ${who.join('<br>👤 ')}</div>` : ''}
      <div style="font-size:12.5px;margin-top:6px;"><b>What's wrong:</b> ${wrong ? esc(wrong.slice(0, 600)) : '<span style="color:#64748b;">Ticket text not found.</span>'}</div>
      ${x.nextStep ? `<div style="font-size:12.5px;margin-top:4px;"><b>Next step:</b> ${esc(x.nextStep)}</div>` : ''}
      <div style="font-size:12px;margin-top:4px;color:#334155;"><b>If you approve:</b> ${esc(g.approveDoes)} <span style="color:#64748b;">${esc(g.rupeeEffect)}</span></div>
      ${x.decidedAt ? `<div style="font-size:11.5px;color:#64748b;margin-top:4px;">Decided ${esc(String(x.decidedAt).slice(0, 16).replace('T', ' '))}${x.decisionNote ? ' — “' + esc(x.decisionNote) + '”' : ''}</div>` : ''}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center;">
        ${links.map((l, i) => `<button type="button" class="smyk156-btn" data-cd-link="${i}" data-cd-id="${esc(x.itemId)}" style="min-height:36px;">${esc(l.label)}</button>`).join('')}
        <span style="flex:1"></span>
        ${btn('APPROVED', '✅ Approve', 'go')}${btn('ON_HOLD', '⏸ Hold')}${btn('REJECTED', '✖ Reject')}
      </div>
    </div>`;
  }
  async function renderCmdDecisions(el, stage) {
    el.innerHTML = '<div class="card700" style="padding:14px;color:#64748b;">Loading CMD decisions…</div>';
    const r = await api('GET', '/api/v12183/cmd-decisions');
    if (!r.ok) { el.innerHTML = `<div class="card700" style="padding:14px;color:#b91c1c;">${esc(r.error || 'Not available.')}</div>`; return; }
    S.cdFilter = S.cdFilter || 'WAITING';
    const groups = (r.groups || []).map((g) => Object.assign({}, g, { shown: (g.items || []).filter((x) => S.cdFilter === 'ALL' || x.status === 'PENDING' || x.status === 'ON_HOLD') })).filter((g) => g.shown.length);
    const byId = new Map(); (r.groups || []).forEach((g) => (g.items || []).forEach((x) => byId.set(x.itemId, { x, g })));
    const fp = (k, label, n) => `<button type="button" data-cdf="${k}" style="padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:800;cursor:pointer;border:1px solid #cbd5e1;background:${S.cdFilter === k ? '#0f172a' : '#fff'};color:${S.cdFilter === k ? '#fff' : '#0f172a'};min-height:34px;">${label} <span style="opacity:.75">${n}</span></button>`;
    el.innerHTML = `
      <div class="card700" style="padding:12px 14px;margin-bottom:10px;">
        <div style="font-weight:900;font-size:15px;">👑 Waiting for your decision — ${Number(r.waiting || 0)}</div>
        <div style="font-size:12.5px;color:#334155;margin-top:4px;">${esc(r.applyNote || '')}</div>
        <div style="font-size:12px;color:#64748b;margin-top:2px;">${esc(r.applyNoteHi || '')}</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">${fp('WAITING', '⏳ Waiting / on hold', Number(r.waiting || 0))}${fp('ALL', '📋 All', Number(r.total || 0))}</div>
        ${r.tableOk === false ? '<div style="font-size:11.5px;color:#b45309;margin-top:6px;">The decisions list is not set up on this copy yet.</div>' : ''}
      </div>
      ${groups.length ? groups.map((g) => `<div class="card700" data-cd-group="${g.groupNo}" style="padding:12px 14px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
          <div style="font-weight:900;font-size:14px;">${g.groupNo}. ${esc(g.name)} <span style="color:#64748b;font-weight:700;">(${g.shown.length})</span></div>
          ${g.waiting ? `<button type="button" class="smyk156-btn go" data-cd-group-approve="${g.groupNo}" data-cd-n="${g.waiting}" style="min-height:36px;">✅ Approve all in this group (${g.waiting})</button>` : ''}
        </div>
        <div style="font-size:12px;color:#334155;margin-top:4px;"><b>What approving does:</b> ${esc(g.approveDoes)}</div>
        <div style="font-size:12px;color:#64748b;">₹ effect: ${esc(g.rupeeEffect)}</div>
        <div data-cd-ask-host></div>
        ${g.shown.map((x) => cdItemHtml(x, g)).join('')}
      </div>`).join('') : `<div class="card700" style="padding:18px;text-align:center;color:#64748b;">${S.cdFilter === 'ALL' ? 'No decisions on the list yet.' : 'Nothing waiting for you ✨'}</div>`}`;
    el.querySelectorAll('[data-cdf]').forEach((b) => b.addEventListener('click', () => { S.cdFilter = b.getAttribute('data-cdf'); renderCmdDecisions(el, stage); }));
    el.querySelectorAll('[data-cd-link]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const hit = byId.get(b.getAttribute('data-cd-id')); if (!hit) return;
      const l = (hit.x.links || []).filter(cdCanOpen)[Number(b.getAttribute('data-cd-link'))];
      if (l) { try { Promise.resolve(cdOpen(l, stage)).catch(() => toast('Could not open that screen.')); } catch (_e) { toast('Could not open that screen.'); } }
    }));
    const decide = async (btn, body, okMsg) => {
      btn.disabled = true;
      const out = await api('POST', '/api/v12183/cmd-decisions/decide', body);
      if (!out.ok) { btn.disabled = false; return toast(`⛔ ${out.error || 'Could not record the decision'}`); }
      toast(`${okMsg} (${Number(out.count || 0)}) — recorded. Money changes only after the team applies it; you'll get a report.`);
      refresh(stage);
    };
    el.querySelectorAll('[data-cd-decide]').forEach((b) => b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      const d = b.getAttribute('data-cd-decide'); const id = b.getAttribute('data-cd-id');
      let note = '';
      if (d !== 'APPROVED') { note = await inlineAsk(b, d === 'ON_HOLD' ? 'Why on hold? (optional)' : 'Why reject? (optional)', { okLabel: d === 'ON_HOLD' ? '⏸ Hold' : '✖ Reject' }); if (note === null) return; }
      decide(b, { itemIds: [id], decision: d, note }, d === 'APPROVED' ? '✅ Approved' : d === 'ON_HOLD' ? '⏸ On hold' : '✖ Rejected');
    }));
    el.querySelectorAll('[data-cd-group-approve]').forEach((b) => b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      const g = Number(b.getAttribute('data-cd-group-approve')); const n = b.getAttribute('data-cd-n');
      const host = b.closest('[data-cd-group]').querySelector('[data-cd-ask-host]');
      const note = await inlineAsk(host, `Confirm: approve all ${n} waiting items in group ${g}? Add a note (optional)`, { okLabel: `Yes, approve all ${n}` });
      if (note === null) return;
      decide(b, { groupNo: g, decision: 'APPROVED', note }, '✅ Group approved');
    }));
  }

  // ==========================================================================
  // Discrepancies (Accounts / Shankar, Audit, Admins, CMD — server returns 403 to everyone else)
  // ==========================================================================
  async function renderDiscrepancies(el, stage) {
    el.innerHTML = '<div class="card700" style="padding:14px;color:#64748b;">Loading discrepancies…</div>';
    const r = await api('GET', '/api/v12144b/discrepancies');
    if (!r.ok) { el.innerHTML = `<div class="card700" style="padding:14px;color:#b91c1c;">${esc(r.error || 'Not available for your role.')}</div>`; return; }
    const sd = (r.sheetsDiff && r.sheetsDiff.summary) || {};
    el.innerHTML = `
      <div class="card700" style="padding:12px 14px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center;">
          <div style="font-weight:900;">⚖️ Paid &gt; Net Fee — ${r.totalCases} cases · ${inr(r.totalExcessRs)} across ${(r.branches || []).length} branches</div>
          <button type="button" class="btn700 btn700-amber" data-recon>✉️ Shankar Reconciliation Email (CC CMD)</button>
        </div>
        <div style="font-size:12px;color:#475569;margin-top:6px;">PG vs Sheets: ${sd.computed ? (sd.blocked ? 'blocked — service account cannot read the Sheets yet' : `${sd.mismatchedStudents == null ? '—' : sd.mismatchedStudents} students off by &gt; ₹1 · total ${inr(sd.studentAbsDeltaRs || 0)} · ${esc(sd.computedAtIst || '')}`) : 'not computed yet (runs hourly)'}</div>
      </div>
      <div class="card700" style="padding:12px 14px;overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
          <thead><tr style="text-align:left;color:#475569;border-bottom:1px solid #e2e8f0;"><th style="padding:6px;">Student</th><th>Branch</th><th>Net fee</th><th>Paid</th><th>Excess</th><th>Receipts</th><th>Category</th><th></th></tr></thead>
          <tbody>${(r.items || []).map((x) => `<tr style="border-bottom:1px solid #f1f5f9;">
            <td style="padding:6px;"><b>${esc(x.enrollmentId)}</b><div style="color:#64748b;">${esc(x.studentName)}</div></td>
            <td>${esc(x.branch)}</td><td>${inr(x.netFeeRs)}</td><td>${inr(x.paidRs)}</td>
            <td style="font-weight:800;color:#b91c1c;">${inr(x.excessRs)}</td><td>${inr(x.receiptsRs)}</td>
            <td style="font-size:11.5px;">${esc(x.categoryLabel)}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn700 btn700-soft" data-dact="RESOLVE" data-id="${esc(x.enrollmentId)}">Resolve</button>
              <button type="button" class="btn700 btn700-soft" data-dact="REASSIGN" data-id="${esc(x.enrollmentId)}">Reassign</button>
              <button type="button" class="btn700 btn700-soft" data-dact="BRANCH_QUERY" data-id="${esc(x.enrollmentId)}">Branch query</button>
            </td></tr>`).join('')}</tbody>
        </table>
        ${(r.sheetsDiff && r.sheetsDiff.topStudents || []).length ? `<div style="font-weight:900;margin:14px 0 6px;">PG vs Admissions-2026 — students off by more than ₹1</div>
          <table style="width:100%;border-collapse:collapse;font-size:12px;"><thead><tr style="text-align:left;color:#475569;"><th>Student</th><th>Branch</th><th>PG paid</th><th>Sheet paid</th><th>Δ</th></tr></thead>
          <tbody>${r.sheetsDiff.topStudents.map((s) => `<tr><td>${esc(s.enrollmentId)} ${esc(s.studentName)}</td><td>${esc(s.branch)}</td><td>${inr(s.pgPaidRs)}</td><td>${inr(s.sheetPaidRs)}</td><td style="font-weight:800;">${inr(s.deltaRs)}</td></tr>`).join('')}</tbody></table>` : ''}
      </div>`;
    el.querySelectorAll('[data-dact]').forEach((b) => b.addEventListener('click', async () => {
      const action = b.getAttribute('data-dact');
      const body = { action, note: '' };
      if (action === 'REASSIGN') {
        const who = await inlineAsk(b, 'Reassign to (staff email, or a role: ACCOUNTS / AUDIT / CMD)', { value: 'ACCOUNTS', required: true, okLabel: 'Reassign' });
        if (!who) return;
        if (who.includes('@')) body.assigneeEmail = who.trim(); else body.assigneeRole = who.trim().toUpperCase();
      } else {
        const note = await inlineAsk(b, action === 'RESOLVE' ? 'Resolution note (what was confirmed)' : 'Question for the branch (optional)', { okLabel: 'Save' });
        if (note === null) return;
        body.note = note;
      }
      const res = await api('POST', `/api/v12144b/discrepancies/${encodeURIComponent(b.getAttribute('data-id'))}/action`, body);
      toast(res.ok ? `✅ ${action.replace('_', ' ')} recorded (task ${res.taskId})` : `⛔ ${res.error || 'Failed'}`);
    }));
    el.querySelector('[data-recon]').addEventListener('click', async () => {
      const p = await api('POST', '/api/v12144b/discrepancies/reconciliation-email', { send: false });
      if (!p.ok) return toast(`⛔ ${p.error || 'Not available for your role'}`);
      // v12.1.58 (Gate 177): ZERO popups — the reconciliation preview opens INLINE at the top of this tab (no overlay).
      const prevBox = el.querySelector('[data-recon-inline]'); if (prevBox) prevBox.remove();
      const box = document.createElement('div');
      box.setAttribute('data-recon-inline', '1');
      box.style.cssText = 'margin:0 0 10px;';
      box.innerHTML = `<div style="background:#fff;border:1px solid #cbd5e1;border-radius:16px;width:100%;max-height:70vh;display:flex;flex-direction:column;">
        <div style="padding:14px 16px;border-bottom:1px solid #e2e8f0;font-weight:900;">${esc(p.preview.subject)}</div>
        <pre style="margin:0;padding:14px 16px;overflow:auto;white-space:pre-wrap;font-size:12.5px;font-family:inherit;flex:1;">${esc(p.preview.body)}</pre>
        <div style="padding:12px 16px;border-top:1px solid #e2e8f0;display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap;">
          <span style="font-size:11.5px;color:#64748b;">${esc(p.note || '')}</span>
          <span><button type="button" class="btn700 btn700-soft" data-x>Close</button>
          ${p.mode === 'LIVE' ? '<button type="button" class="btn700 btn700-amber" data-send>Send to Shankar (CC CMD)</button>' : ''}</span>
        </div></div>`;
      el.insertBefore(box, el.firstChild);
      try { box.scrollIntoView({ block: 'nearest' }); } catch (_e) { /* ignore */ }
      box.querySelector('[data-x]').addEventListener('click', () => box.remove());
      const s = box.querySelector('[data-send]');
      if (s) s.addEventListener('click', async () => {
        // v12.1.58 (Gate 177): inline confirm + 3-state (no window.confirm).
        const A = window.SamyakActV12158;
        if (A) {
          const ok = await A.ask(s, { label: 'Send this reconciliation email to Shankar with CMD in CC?', okLabel: 'Send' });
          if (!ok) return;
          const res = await A.run(s, () => api('POST', '/api/v12144b/discrepancies/reconciliation-email', { send: true }).then((r) => (r.ok && !r.sent ? Object.assign({}, r, { ok: false, error: r.error || 'Not sent' }) : r)), { okText: '📨 Sent', okBanner: '📨 Sent to Shankar (CC CMD)', keepDone: true });
          if (res && res.ok) setTimeout(() => box.remove(), 900);
          return;
        }
        const res = await api('POST', '/api/v12144b/discrepancies/reconciliation-email', { send: true });
        toast(res.ok && res.sent ? '📨 Sent to Shankar (CC CMD)' : `⛔ ${res.error || 'Not sent'}`);
        box.remove();
      });
    });
  }
})();
