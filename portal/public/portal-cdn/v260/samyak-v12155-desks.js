/* v12.1.55 (Gate 174) — lazy "desks" module (loaded on demand via <meta name="samyak-lazy-module" data-module="desks-v12155">).
 * Zero boot-time side effects: no load listeners, no observers, no timers, no fetch wrapping. Every function runs only when called.
 *  - renderCertPlacementPhasesV12155(hostId)   live Certificate + Placement phases (GET /api/v12155/cert-placement/phases)
 *  - openQuickTaskV12155({context})            TickTick-style ✅ New Task (POST /api/v12144b/tasks + /subtasks)
 *  - openAiCallPanelV12155({tab, anchor})      🤖 AI Call · Bulk / Auto-Pilot for Franchise (Priya), Leads (Riya), Students (Meera)
 *  - renderFlowCenterV12155(hostId)            Voice AI Studio → 4-Desk Auto-Pilot Flow Center (Priya · Riya · Meera · Ananya)
 *  - renderWaAccessMatrixV12155(hostId)        Settings → WhatsApp Access (multi-number matrix, Admin/CMD)
 *  - renderCoursesResyncV12155(hostId)         Courses → 🔄 Resync from Sheet + parity counter (CMD/Admin)
 *  - openSampleCertPreviewV12155({...})        🏅 Sample Certificate Preview
 * RBAC stays on the server: every endpoint re-checks the verified cookie identity (33 Brand-Owned firewall for Riya/Meera). */
(function (window, document) {
  'use strict';
  if (window.__smykDesksV12155) return;
  window.__smykDesksV12155 = true;

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const num = (n) => Number(n || 0).toLocaleString('en-IN');
  function api(path, opts) {
    const o = opts || {};
    return fetch(path, { method: o.method || 'GET', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: o.body ? JSON.stringify(o.body) : undefined })
      .then((r) => r.json().catch(() => ({})).then((j) => Object.assign({ __status: r.status }, j || {})))
      .catch(() => ({ ok: false, error: 'Network error — please retry.', __status: 0 }));
  }
  function toast(msg, bad) {
    if (typeof window.showToastV700 === 'function') { try { window.showToastV700(msg, bad ? 'error' : 'success'); return; } catch (_e) {} }
    const t = document.createElement('div');
    t.className = 'smyk12155-toast' + (bad ? ' bad' : '');
    t.setAttribute('role', 'status');
    t.textContent = msg;
    document.body.appendChild(t);
    t.addEventListener('animationend', () => t.remove());
  }
  const hostOf = (h) => (typeof h === 'string' ? document.getElementById(h) : h);
  const viewer = () => { const S = window.STATE || {}; return (S.bootstrap && S.bootstrap.viewer) || S.viewer || {}; };
  const isAdmin = () => { const v = viewer(); return Boolean(v.isAdmin || v.isCmd || v.isSuperAdmin); };

  // ------------------------------------------------------------------ Modal shell (body-level, Esc / ✕ / backdrop close)
  function modal(id, title, bodyHtml, opts) {
    closeModal(id);
    const o = opts || {};
    const wrap = document.createElement('div');
    wrap.id = id;
    wrap.className = 'smyk12155-modal';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', title.replace(/<[^>]+>/g, ''));
    wrap.innerHTML = `<div class="smyk12155-modal-card" style="max-width:${o.width || 560}px">
      <div class="smyk12155-modal-hdr"><b>${title}</b><button type="button" class="smyk12155-x" data-close="1" aria-label="Close">✕</button></div>
      <div class="smyk12155-modal-body">${bodyHtml}</div></div>`;
    wrap.addEventListener('click', (e) => { if (e.target === wrap || (e.target.closest && e.target.closest('[data-close]'))) closeModal(id); });
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeModal(id); } });
    document.body.appendChild(wrap);
    const first = wrap.querySelector('input, textarea, select, button:not([data-close])');
    if (first) first.focus();
    return wrap;
  }
  function closeModal(id) { const m = document.getElementById(id); if (m) m.remove(); }

  // ------------------------------------------------------------------ 1. Certificates & Placements live phases
  const CERT_ICON = { APPLIED: '📝', BRANCH_VERIFICATION: '🏢', ON_HOLD: '⏸️', REJECTED: '⛔', APPROVED: '✅', ISSUED: '🏅' };
  const PLC_ICON = { OPTED_IN: '🙋', PORTFOLIO_READY: '📁', MOCK_INTERVIEW: '🎤', DRIVE_SHORTLISTED: '📋', PLACED_VERIFIED: '💼', AMBASSADOR: '🌟' };
  function phaseRow(list, icons, tone) {
    return `<div class="smyk12155-phases" data-tone="${tone}">${(list || []).map((p, i) => `
      <button type="button" class="smyk12155-phase" data-phase="${esc(p.phase)}" aria-label="${esc(p.label)}: ${esc(p.count)}">
        <span class="smyk12155-phase-step">${i + 1}</span>
        <span class="smyk12155-phase-ico" aria-hidden="true">${icons[p.phase] || '•'}</span>
        <span class="smyk12155-phase-n">${num(p.count)}</span>
        <span class="smyk12155-phase-lbl">${esc(p.label)}</span>
      </button>`).join('<span class="smyk12155-phase-arrow" aria-hidden="true">→</span>')}</div>`;
  }
  function queueTable(p, kind) {
    if (!p) return '';
    const rows = p.queue || [];
    if (!rows.length) return `<div class="smyk12155-empty">${Number(p.count) > 0 ? `${num(p.count)} in <b>${esc(p.label)}</b> — open the desk to see them.` : `No open items in <b>${esc(p.label)}</b>.`}</div>`;
    const more = Number(p.count) > rows.length ? `<div class="smyk12155-empty">Showing ${rows.length} of ${num(p.count)}.</div>` : '';
    return more + `<table class="smyk12155-tbl"><thead><tr><th>${kind === 'cert' ? 'Student' : 'Candidate'}</th><th>${kind === 'cert' ? 'Course' : 'Company / Drive'}</th><th>Branch</th><th>${kind === 'cert' ? 'Since' : ''}</th></tr></thead><tbody>${rows.map((r) => `
      <tr><td>${esc(r.name || r.id)}</td><td>${esc(kind === 'cert' ? r.course : (r.company || r.drive))}</td><td>${esc(r.branch)}</td><td>${esc(kind === 'cert' ? String(r.since || '').slice(0, 10) : '')}</td></tr>`).join('')}</tbody></table>`;
  }
  window.renderCertPlacementPhasesV12155 = async function renderCertPlacementPhasesV12155(hostId) {
    const host = hostOf(hostId);
    if (!host) return;
    host.innerHTML = '<div class="smyk12155-loading">Loading live Certificate & Placement phases…</div>';
    const j = await api('/api/v12155/cert-placement/phases');
    if (!j || !j.ok) { host.innerHTML = `<div class="smyk12155-empty">${esc((j && j.error) || 'Could not load phases.')}</div>`; return; }
    const drives = j.activeDrives || [];
    host.innerHTML = `
      <section class="smyk12155-card" data-smyk12155-phases="cert">
        <div class="smyk12155-card-hdr"><b>🏅 Certificate Phases</b><span class="smyk12155-chip">${j.scope === 'NETWORK' ? 'All branches' : 'My branches'} · live</span></div>
        ${phaseRow(j.certificate, CERT_ICON, 'cert')}
        <div class="smyk12155-queue" data-queue="cert"></div>
      </section>
      <section class="smyk12155-card" data-smyk12155-phases="placement">
        <div class="smyk12155-card-hdr"><b>💼 Placement Phases</b><span class="smyk12155-chip">${num(drives.length)} active drive${drives.length === 1 ? '' : 's'}</span></div>
        ${phaseRow(j.placement, PLC_ICON, 'placement')}
        <div class="smyk12155-queue" data-queue="placement"></div>
        ${drives.length ? `<div class="smyk12155-drives">${drives.map((d) => `<div class="smyk12155-drive"><b>${esc(d.company)}</b><span>${esc(d.role)}</span><small>${esc(d.city)}${d.date ? ' · ' + esc(String(d.date).slice(0, 10)) : ''} · ${esc(d.status)}</small></div>`).join('')}</div>` : ''}
      </section>`;
    const pick = (kind, list, phase) => {
      const sec = host.querySelector(`[data-smyk12155-phases="${kind === 'cert' ? 'cert' : 'placement'}"]`);
      sec.querySelectorAll('.smyk12155-phase').forEach((b) => b.classList.toggle('active', b.getAttribute('data-phase') === phase));
      sec.querySelector('.smyk12155-queue').innerHTML = queueTable((list || []).find((p) => p.phase === phase), kind);
    };
    host.querySelectorAll('[data-smyk12155-phases="cert"] .smyk12155-phase').forEach((b) => { b.onclick = () => pick('cert', j.certificate, b.getAttribute('data-phase')); });
    host.querySelectorAll('[data-smyk12155-phases="placement"] .smyk12155-phase').forEach((b) => { b.onclick = () => pick('placement', j.placement, b.getAttribute('data-phase')); });
    const firstOpen = (list) => ((list || []).find((p) => p.count > 0 && p.phase !== 'ISSUED' && p.phase !== 'AMBASSADOR') || (list || [])[0] || {}).phase;
    pick('cert', j.certificate, firstOpen(j.certificate));
    pick('placement', j.placement, firstOpen(j.placement));
  };

  // ------------------------------------------------------------------ 2. ✅ New Task (TickTick-style)
  window.openQuickTaskV12155 = function openQuickTaskV12155(opts) {
    const ctx = (opts && opts.context) || '';
    const today = new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
    const m = modal('smyk12155TaskModal', '✅ New Task', `
      <form class="smyk12155-form" data-task-form="1" autocomplete="off">
        <label>Title<input name="title" required minlength="3" maxlength="240" placeholder="What needs to be done?"></label>
        <div class="smyk12155-row">
          <label>Assignee<input name="assignee" list="smyk12155AssigneeList" placeholder="Me (leave blank) or type a name / role"><datalist id="smyk12155AssigneeList"></datalist></label>
          <label>Due date<input name="dueDate" type="date" value="${today}"></label>
          <label>Priority<select name="priority"><option value="LOW">Low</option><option value="MEDIUM" selected>Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label>
        </div>
        <label>Notes<textarea name="description" rows="3" maxlength="2000">${esc(ctx)}</textarea></label>
        <div class="smyk12155-subtasks"><div class="smyk12155-sub-hdr">Subtasks</div><div data-subs="1"></div>
          <button type="button" class="smyk12155-link" data-add-sub="1">+ Add subtask</button></div>
        <div class="smyk12155-actions"><button type="button" class="smyk12155-btn ghost" data-close="1">Cancel</button><button type="submit" class="smyk12155-btn pri">Create Task</button></div>
      </form>`, { width: 600 });
    const form = m.querySelector('[data-task-form]');
    const subs = m.querySelector('[data-subs]');
    const addSub = () => { const d = document.createElement('div'); d.className = 'smyk12155-sub'; d.innerHTML = '<span aria-hidden="true">☐</span><input maxlength="240" placeholder="Subtask"><button type="button" class="smyk12155-x" aria-label="Remove subtask">✕</button>'; d.querySelector('button').onclick = () => d.remove(); subs.appendChild(d); d.querySelector('input').focus(); };
    m.querySelector('[data-add-sub]').onclick = addSub;
    const people = new Map();
    const dl = m.querySelector('#smyk12155AssigneeList');
    let lastQ = null;
    form.assignee.addEventListener('input', async () => {
      const q = form.assignee.value.trim();
      if (q.length < 2 || q === lastQ) return;
      lastQ = q;
      const j = await api('/api/v12144b/tasks/assignees?q=' + encodeURIComponent(q));
      if (!j || !j.ok || form.assignee.value.trim() !== q) return;
      const list = [].concat((j.people || []).map((p) => ({ email: p.email, label: `${p.name || p.email}${p.role ? ' · ' + p.role : ''}` })),
        (j.roles || []).filter((r) => String(r).toLowerCase().includes(q.toLowerCase())).map((r) => ({ role: r, label: `Team: ${r}` })));
      dl.innerHTML = list.slice(0, 20).map((a) => {
        const label = a.label || '';
        people.set(label, a);
        return `<option value="${esc(label)}"></option>`;
      }).join('');
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type=submit]');
      const pick = people.get(form.assignee.value.trim());
      const body = { title: form.title.value.trim(), description: form.description.value.trim(), priority: form.priority.value, dueDate: form.dueDate.value };
      if (pick && pick.email) body.assigneeEmail = pick.email;
      else if (pick && pick.role) body.assigneeRole = pick.role;
      btn.disabled = true; btn.textContent = 'Creating…';
      const r = await api('/api/v12144b/tasks', { method: 'POST', body });
      if (!r || !r.ok) { btn.disabled = false; btn.textContent = 'Create Task'; toast((r && r.error) || 'Task could not be created.', true); return; }
      const id = (r.task && r.task.taskId) || r.taskId;
      const titles = Array.prototype.map.call(subs.querySelectorAll('input'), (i) => i.value.trim()).filter((t) => t.length >= 2);
      for (const t of titles) { if (id) await api('/api/v12144b/tasks/' + encodeURIComponent(id) + '/subtasks', { method: 'POST', body: { title: t } }); }
      closeModal('smyk12155TaskModal');
      toast('✅ Task created' + (titles.length ? ` with ${titles.length} subtask${titles.length === 1 ? '' : 's'}` : ''));
      if (window.STATE && window.STATE.activeTab === 'TASKS' && typeof window.renderActiveStage === 'function') window.renderActiveStage({ forceFresh: true });
    });
  };

  // ------------------------------------------------------------------ 3. 🤖 AI Call · Bulk / Auto-Pilot (toolbar panel)
  const DESKS = {
    franchise: { persona: 'Priya', label: 'Franchise Sales', icon: '🏢', trigger: 'New / warm franchise enquiry (B2B leads)', firewall: 'Franchise leads only · never student numbers', retry: '2 retries · 3h apart · no-answer only', post: 'WhatsApp brochure + BDM follow-up task' },
    student_lead: { persona: 'Riya', label: 'Student Leads', icon: '🎯', trigger: 'New retail enquiry not called in 15 min', firewall: '33 Brand-Owned hubs only (SQL-enforced)', retry: '2 retries · next day · no-answer only', post: 'WhatsApp course card + counsellor task' },
    student_alumni: { persona: 'Meera', label: 'Students · Dues · Alumni', icon: '🎓', trigger: 'Fee due / feedback / certificate / alumni jobs', firewall: '33 Brand-Owned students only (SQL-enforced)', retry: '1 retry · next working day', post: 'WhatsApp receipt-safe summary + desk task' },
    student_support: { persona: 'Ananya', label: 'Student Support', icon: '🎧', trigger: 'Inbound calls & ticket call-backs', firewall: 'Inbound only · no bulk dialling', retry: 'Call-back on ticket request', post: 'Helpdesk ticket auto-created + WhatsApp ack' }
  };
  const TAB_DESK = { FRANCHISE: 'franchise', LEADS: 'student_lead', STUDENTS: 'student_alumni' };
  function visibleIds(desk) {
    const stage = document.getElementById('smyk700AppleOsStage') || document;
    if (desk === 'student_lead') return Array.from(new Set(Array.prototype.map.call(stage.querySelectorAll('[data-ai-host12149^="STUDENT_LEAD:"]'), (el) => el.getAttribute('data-ai-host12149').split(':').slice(1).join(':')).filter(Boolean)));
    if (desk === 'student_alumni') return Array.from(new Set(Array.prototype.map.call(stage.querySelectorAll('.s46-r[data-stu], [data-enrolment]'), (el) => el.getAttribute('data-stu') || el.getAttribute('data-enrolment')).filter(Boolean)));
    return [];
  }
  function isCmdV12161() { const st = window.__SMYK_V12161_STATUS__; return Boolean(st && st.viewer && st.viewer.isCmd); }
  async function runBatch(desk, btn) {
    const body = { desk };
    if (desk === 'franchise') { body.useCurrentFilter = true; body.filter = {}; }
    else {
      const ids = visibleIds(desk);
      if (!ids.length) { toast('Open the list first — no visible records to call on this screen.', true); return null; }
      if (desk === 'student_lead') body.leadIds = ids.slice(0, 1000); else { body.enrollmentIds = ids.slice(0, 1000); body.purpose = 'FEE_REMINDER'; }
    }
    // v12.1.61 (Gate 180): CMD-only + inline two-step confirmation on the button itself (zero modal popups).
    if (!isCmdV12161()) { toast('Bulk AI calling is restricted to CMD. Use the single 🤖 AI Call button on a lead.', true); return null; }
    if (btn && btn.getAttribute('data-armed') !== '1') {
      const n = body.leadIds || body.enrollmentIds ? (body.leadIds || body.enrollmentIds).length : 0;
      btn.setAttribute('data-armed', '1');
      btn.textContent = `✓ Confirm: start ${DESKS[desk].persona}${n ? ` for ${n}` : ''}`;
      setTimeout(() => { if (btn.getAttribute('data-armed') === '1') { btn.removeAttribute('data-armed'); btn.textContent = '▶ Run Batch'; } }, 6000);
      return null;
    }
    if (btn) btn.removeAttribute('data-armed');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Starting…'; }
    const r = await api('/api/v12138/bolna/call-batch', { method: 'POST', body });
    if (btn) { btn.disabled = false; btn.textContent = '▶ Run Batch'; }
    toast(r && r.ok ? `🤖 Batch ${r.batchId || ''} started · ${num(r.total)} calls queued` : ((r && r.error) || 'Batch could not start.'), !(r && r.ok));
    if (r && r.ok && r.batchId) { try { window.sessionStorage.setItem('smyk12155_batch_' + desk, r.batchId); } catch (_e) {} }
    return r;
  }
  async function stopBatch(desk, btn) {
    let id = '';
    try { id = window.sessionStorage.getItem('smyk12155_batch_' + desk) || ''; } catch (_e) {}
    if (!id) { toast('No batch started from this browser session.', true); return; }
    if (btn) btn.disabled = true;
    const r = await api('/api/v12138/bolna/batch-stop/' + encodeURIComponent(id), { method: 'POST', body: {} });
    if (btn) btn.disabled = false;
    toast(r && r.ok ? `⏹ Batch ${id} stopped` : ((r && r.error) || 'Could not stop the batch.'), !(r && r.ok));
  }
  window.openAiCallPanelV12155 = async function openAiCallPanelV12155(opts) {
    const tab = String((opts && opts.tab) || (window.STATE && window.STATE.activeTab) || '').toUpperCase();
    const desk = TAB_DESK[tab] || 'franchise';
    const d = DESKS[desk];
    const m = modal('smyk12155AiCallModal', `🤖 AI Call · ${esc(d.persona)} <small>(${esc(d.label)})</small>`, `
      <div class="smyk12155-flow" data-desk="${desk}">${flowSteps(d, null)}</div>
      <div class="smyk12155-cfg" data-cfg="1"><div class="smyk12155-loading">Loading desk status…</div></div>
      <div class="smyk12155-actions">
        <button type="button" class="smyk12155-btn" data-act="studio">🎙️ Open Voice AI Studio</button>
        <button type="button" class="smyk12155-btn ghost" data-act="stop">⏹ Stop</button>
        ${isCmdV12161() ? '<button type="button" class="smyk12155-btn pri" data-act="run">▶ Run Batch</button>' : ''}
      </div>
      <div class="smyk12155-hint">Single calls: use the 🤖 AI Call button on any lead / student card. Bulk runs respect the calling window, daily cap and the Brand-Owned firewall.</div>`, { width: 640 });
    m.querySelector('[data-act=studio]').onclick = () => { closeModal('smyk12155AiCallModal'); if (typeof window.selectMenuTileV732 === 'function') window.selectMenuTileV732('VOICE_AI'); else if (typeof window.navV700 === 'function') window.navV700('VOICE_AI'); };
    const runBtn = m.querySelector('[data-act=run]'); if (runBtn) runBtn.onclick = (e) => runBatch(desk, e.currentTarget);
    m.querySelector('[data-act=stop]').onclick = (e) => stopBatch(desk, e.currentTarget);
    const meta = await api('/api/v12138/bolna/desks-meta');
    const info = meta && meta.ok && Array.isArray(meta.desks) ? meta.desks.find((x) => x.desk === desk) : null;
    const cfg = m.querySelector('[data-cfg]');
    if (!cfg) return;
    cfg.innerHTML = info
      ? `<div class="smyk12155-kv"><span>Status</span><b class="${info.enabled ? 'on' : 'off'}">${info.enabled ? 'ON' : 'PAUSED'}</b><span>Window</span><b>${esc(info.windowStartIst || '')}–${esc(info.windowEndIst || '')} IST ${info.withinHours ? '· open now' : '· closed now'}</b><span>Left today</span><b>${num(info.remainingToday)} calls</b></div>`
      : `<div class="smyk12155-hint">${esc((meta && meta.error) || 'Desk status is visible to the desk team and Admins.')}</div>`;
    if (meta && meta.__status === 403) { const run = m.querySelector('[data-act=run]'); if (run) run.disabled = true; }
  };

  // ------------------------------------------------------------------ 4. Voice AI Studio → 4-Desk Auto-Pilot Flow Center
  function flowSteps(d, info) {
    const win = info ? `${esc(info.windowStartIst)}–${esc(info.windowEndIst)} IST` : 'Calling window (IST)';
    const steps = [['⚡', 'Trigger', d.trigger], ['🛡️', 'Firewall / Filter', d.firewall], ['🕘', 'Calling Window', win], ['🔁', 'Retry Rules', d.retry], ['💬', 'Post-Call', d.post]];
    return steps.map(([i, t, s]) => `<div class="smyk12155-step"><span class="smyk12155-step-ico" aria-hidden="true">${i}</span><b>${esc(t)}</b><small>${s}</small></div>`).join('<span class="smyk12155-step-arrow" aria-hidden="true">→</span>');
  }
  function fmtDur(s) { s = Number(s) || 0; return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`; }
  async function loadCallLog(box, desk) {
    box.innerHTML = '<div class="smyk12155-loading">Loading calls…</div>';
    const j = await api('/api/v12155/bolna/desk-calls?desk=' + encodeURIComponent(desk) + '&limit=12');
    if (!j || !j.ok) { box.innerHTML = `<div class="smyk12155-hint">${esc((j && j.error) || 'Call log unavailable.')}</div>`; return; }
    if (!j.calls.length) { box.innerHTML = '<div class="smyk12155-empty">No calls on this desk yet.</div>'; return; }
    box.innerHTML = `<table class="smyk12155-tbl"><thead><tr><th>When</th><th>Who</th><th>Status</th><th>Summary</th><th>Recording</th></tr></thead><tbody>${j.calls.map((c) => `
      <tr><td>${esc(String(c.at).slice(0, 16).replace('T', ' '))}</td><td>${esc(c.name || c.mobile)}</td><td>${esc(c.status)} · ${fmtDur(c.durationSec)}</td><td>${esc(c.summary)}</td>
      <td>${c.recordingUrl ? `<audio controls preload="none" src="${esc(c.recordingUrl)}"></audio>` : '—'}</td></tr>`).join('')}</tbody></table>`;
  }
  window.renderFlowCenterV12155 = async function renderFlowCenterV12155(hostId) {
    const host = hostOf(hostId);
    if (!host) return;
    host.innerHTML = '<div class="smyk12155-loading">Loading 4-Desk Auto-Pilot Flow Center…</div>';
    const [meta, cfg] = await Promise.all([api('/api/v12138/bolna/desks-meta'), isAdmin() ? api('/api/v12138/bolna/config') : Promise.resolve(null)]);
    const byDesk = {};
    [].concat((cfg && cfg.ok && cfg.desks) || [], (meta && meta.ok && meta.desks) || []).forEach((d) => { if (d && d.desk && !byDesk[d.desk]) byDesk[d.desk] = d; });
    const admin = Boolean(cfg && cfg.ok);
    host.innerHTML = `<section class="smyk12155-card" data-smyk12155-flowcenter="1">
      <div class="smyk12155-card-hdr"><b>🤖 4-Desk Auto-Pilot Flow Center</b><span class="smyk12155-chip">${admin ? 'Admin controls' : 'View'} · Bolna AI</span></div>
      <div class="smyk12155-desks">${Object.keys(DESKS).map((k) => {
        const d = DESKS[k]; const i = byDesk[k] || null;
        return `<article class="smyk12155-desk" data-desk="${k}">
          <div class="smyk12155-desk-hdr"><span class="smyk12155-desk-ico" aria-hidden="true">${d.icon}</span><div><b>${esc(d.persona)}</b><small>${esc(d.label)}</small></div>
            <span class="smyk12155-pill ${i && i.enabled ? 'on' : 'off'}">${i ? (i.enabled ? 'ON' : 'PAUSED') : '—'}</span></div>
          <div class="smyk12155-flow">${flowSteps(d, i)}</div>
          ${admin && i ? `<div class="smyk12155-desk-cfg">
            <label class="smyk12155-switch"><input type="checkbox" data-k="enabled" ${i.enabled ? 'checked' : ''}> Desk ON</label>
            ${i.autopilotSupported ? `<label class="smyk12155-switch" title="${isCmdV12161() ? 'CMD-only toggle' : 'Only CMD can switch Auto-Pilot'}"><input type="checkbox" data-k="autopilotEnabled" ${i.autopilotEnabled ? 'checked' : ''} ${isCmdV12161() ? '' : 'disabled'}> Auto-Pilot${k === 'franchise' ? ' 🔒 Nurture-only' : ''}</label>` : '<span class="smyk12155-hint">Manual / inbound</span>'}
            <label>Caller<input data-k="callerNumber" value="${esc(i.callerNumber)}" placeholder="Bolna default" inputmode="tel"></label>
            <label>Daily cap<input data-k="dailyCap" type="number" min="1" max="2000" value="${esc(i.dailyCap)}"></label>
            <label>Window<span class="smyk12155-win"><input data-k="windowStartIst" value="${esc(i.windowStartIst)}" aria-label="Window start"> – <input data-k="windowEndIst" value="${esc(i.windowEndIst)}" aria-label="Window end"></span></label>
          </div>` : ''}
          <div class="smyk12155-desk-foot"><span>${i && i.dailyCap != null ? `Today <b>${num(i.todayCallsCount)}</b> / ${num(i.dailyCap)}` : (i ? `Left today <b>${num(i.remainingToday)}</b>` : '—')}</span>
            ${k !== 'student_support' && isCmdV12161() ? `<button type="button" class="smyk12155-btn sm pri" data-run="${k}">▶ Run Batch</button><button type="button" class="smyk12155-btn sm ghost" data-stop="${k}">⏹ Stop</button>` : ''}
            <button type="button" class="smyk12155-btn sm" data-log="${k}">🎧 Call log</button></div>
          <div class="smyk12155-log" data-logbox="${k}" hidden></div>
        </article>`;
      }).join('')}</div>
      ${admin ? '<div class="smyk12155-actions"><button type="button" class="smyk12155-btn pri" data-save-desks="1">Save 4-Desk Config</button></div>' : ''}
    </section>`;
    host.querySelectorAll('[data-run]').forEach((b) => { b.onclick = () => runBatch(b.getAttribute('data-run'), b); });
    host.querySelectorAll('[data-stop]').forEach((b) => { b.onclick = () => stopBatch(b.getAttribute('data-stop'), b); });
    host.querySelectorAll('[data-log]').forEach((b) => {
      b.onclick = () => { const k = b.getAttribute('data-log'); const box = host.querySelector(`[data-logbox="${k}"]`); box.hidden = !box.hidden; if (!box.hidden) loadCallLog(box, k); };
    });
    const save = host.querySelector('[data-save-desks]');
    if (save) save.onclick = async () => {
      const desks = Array.prototype.map.call(host.querySelectorAll('.smyk12155-desk'), (card) => {
        const g = (k) => card.querySelector(`[data-k="${k}"]`);
        if (!g('enabled')) return null;
        const out = { desk: card.getAttribute('data-desk'), enabled: g('enabled').checked, callerNumber: g('callerNumber').value.trim(), dailyCap: Number(g('dailyCap').value), windowStartIst: g('windowStartIst').value.trim(), windowEndIst: g('windowEndIst').value.trim() };
        if (g('autopilotEnabled') && isCmdV12161()) out.autopilotEnabled = g('autopilotEnabled').checked;
        return out;
      }).filter(Boolean);
      save.disabled = true;
      const r = await api('/api/v12138/bolna/config', { method: 'POST', body: { desks } });
      save.disabled = false;
      toast(r && r.ok ? '✅ 4-Desk config saved' : ((r && r.error) || 'Save failed.'), !(r && r.ok));
      if (r && r.ok) window.renderFlowCenterV12155(host);
    };
  };

  // ------------------------------------------------------------------ 5. Settings → WhatsApp Access (multi-number matrix)
  window.renderWaAccessMatrixV12155 = async function renderWaAccessMatrixV12155(hostId) {
    const host = hostOf(hostId);
    if (!host) return;
    host.innerHTML = '<div class="smyk12155-loading">Loading WhatsApp Access…</div>';
    const j = await api('/api/v12155/wa-access');
    if (!j || !j.ok) { host.innerHTML = `<div class="smyk12155-hint">${esc((j && j.error) || 'WhatsApp Access unavailable.')}</div>`; return; }
    const nums = j.numbers || [];
    const mineTxt = (j.mine || []).map((k) => (nums.find((n) => n.key === k) || {}).label || k).join(', ') || 'none';
    if (!Array.isArray(j.matrix)) { host.innerHTML = `<section class="smyk12155-card"><div class="smyk12155-card-hdr"><b>💬 WhatsApp Access</b></div><div class="smyk12155-hint">Your WhatsApp numbers: <b>${esc(mineTxt)}</b>. Ask an Admin to change access.</div></section>`; return; }
    const row = (email, set) => `<tr data-email="${esc(email)}"><td>${esc(email)}</td>${nums.map((n) => `<td style="text-align:center"><input type="checkbox" data-num="${esc(n.key)}" ${set.has(n.key) ? 'checked' : ''} aria-label="${esc(email)} ${esc(n.label)}"></td>`).join('')}<td><button type="button" class="smyk12155-btn sm" data-save-row="1">Save</button></td></tr>`;
    host.innerHTML = `<section class="smyk12155-card" data-smyk12155-wa-matrix="1">
      <div class="smyk12155-card-hdr"><b>💬 WhatsApp Access Matrix</b><span class="smyk12155-chip">Admin · CMD</span></div>
      <div class="smyk12155-hint">Only staff with at least one number see the WhatsApp Chat icon. Numbers: ${nums.map((n) => `<b>${esc(n.label)}</b>`).join(' · ')}</div>
      <div style="overflow:auto"><table class="smyk12155-tbl"><thead><tr><th>Staff email</th>${nums.map((n) => `<th>${esc(n.label)}</th>`).join('')}<th></th></tr></thead>
      <tbody>${j.matrix.map((r) => row(r.user_email, new Set(r.numbers || []))).join('')}</tbody></table></div>
      <form class="smyk12155-inline" data-add-wa="1"><input name="email" type="email" required placeholder="staff email"><button type="submit" class="smyk12155-btn">+ Add staff</button></form>
    </section>`;
    const tbody = host.querySelector('tbody');
    const bindRow = (tr) => {
      tr.querySelector('[data-save-row]').onclick = async (e) => {
        const numbers = Array.prototype.filter.call(tr.querySelectorAll('[data-num]'), (c) => c.checked).map((c) => c.getAttribute('data-num'));
        e.currentTarget.disabled = true;
        const r = await api('/api/v12155/wa-access', { method: 'PUT', body: { email: tr.getAttribute('data-email'), numbers } });
        e.currentTarget.disabled = false;
        toast(r && r.ok ? '✅ WhatsApp access saved' : ((r && r.error) || 'Save failed.'), !(r && r.ok));
      };
    };
    tbody.querySelectorAll('tr').forEach(bindRow);
    host.querySelector('[data-add-wa]').addEventListener('submit', (e) => {
      e.preventDefault();
      const em = e.currentTarget.email.value.trim().toLowerCase();
      if (!em || tbody.querySelector(`tr[data-email="${CSS.escape(em)}"]`)) return;
      tbody.insertAdjacentHTML('beforeend', row(em, new Set()));
      bindRow(tbody.lastElementChild);
      e.currentTarget.reset();
    });
  };

  // ------------------------------------------------------------------ 6. Courses → 🔄 Resync from Sheet (CMD/Admin)
  window.renderCoursesResyncV12155 = async function renderCoursesResyncV12155(hostId) {
    const host = hostOf(hostId);
    if (!host) return;
    host.innerHTML = `<div class="smyk12155-resync" data-smyk12155-resync="1"><button type="button" class="smyk12155-btn" data-diff="1">🔄 Resync from Sheet</button><span class="smyk12155-parity" data-parity="1">Sheet ↔ Portal parity: check</span></div>`;
    const btn = host.querySelector('[data-diff]');
    const par = host.querySelector('[data-parity]');
    btn.onclick = async () => {
      btn.disabled = true; btn.textContent = '⏳ Comparing…';
      const d = await api('/api/v12155/courses/sheet-diff');
      btn.disabled = false; btn.textContent = '🔄 Resync from Sheet';
      if (!d || !d.ok) { par.textContent = d && d.needsShare ? 'Sheet not shared with the portal service account.' : ((d && d.error) || 'Could not read the Fees sheet.'); return; }
      par.innerHTML = `Sheet <b>${num(d.sheetCount)}</b> · Portal <b>${num(d.pgCount)}</b> · Matched <b>${num(d.matched)}</b> (${esc(d.parityPct)}%) · Changes <b>${num(d.changed)}</b> · New <b>${num(d.added)}</b>`;
      const preview = (d.changes || []).slice(0, 40).map((c) => `<tr><td>${esc(c.code)}</td><td>${esc((c.fields || []).map((f) => f.field || f).join(', '))}</td></tr>`).join('');
      const m = modal('smyk12155ResyncModal', '🔄 Resync Courses from Sheet', `
        <div class="smyk12155-kv"><span>Sheet courses</span><b>${num(d.sheetCount)}</b><span>Portal courses</span><b>${num(d.pgCount)}</b><span>Changed</span><b>${num(d.changed)}</b><span>New</span><b>${num(d.added)}</b><span>Portal-only (kept)</span><b>${num(d.pgOnly)}</b></div>
        ${preview ? `<div style="max-height:260px;overflow:auto"><table class="smyk12155-tbl"><thead><tr><th>Course</th><th>Fields that change</th></tr></thead><tbody>${preview}</tbody></table></div>` : '<div class="smyk12155-empty">Everything already matches the sheet.</div>'}
        <div class="smyk12155-hint">Upsert only: nothing is deleted, empty sheet cells never blank a field, and the live website link is kept.</div>
        <div class="smyk12155-actions"><button type="button" class="smyk12155-btn ghost" data-close="1">Cancel</button><button type="button" class="smyk12155-btn pri" data-apply="1" ${d.changed + d.added ? '' : 'disabled'}>Apply ${num(d.changed + d.added)} updates</button></div>`, { width: 680 });
      m.querySelector('[data-apply]').onclick = async (e) => {
        e.currentTarget.disabled = true; e.currentTarget.textContent = 'Applying…';
        const r = await api('/api/v12155/courses/resync', { method: 'POST', body: {} });
        closeModal('smyk12155ResyncModal');
        toast(r && r.ok ? `✅ ${num(r.written)} courses synced from the sheet` : ((r && r.error) || 'Resync failed.'), !(r && r.ok));
        if (r && r.ok && typeof window.renderActiveStage === 'function') window.renderActiveStage({ forceFresh: true });
      };
    };
  };

  // ------------------------------------------------------------------ 7. 🏅 Sample Certificate Preview
  const SPECIMEN = [
    [/microsoft|mos\b|azure/i, 'https://learn.microsoft.com/en-us/credentials/'],
    [/adobe/i, 'https://certifiedprofessional.adobe.com/'],
    [/autodesk/i, 'https://www.autodesk.com/certification/overview'],
    [/tally/i, 'https://tallyeducation.com/'],
    [/nielit|o[- ]?level|ccc\b/i, 'https://www.nielit.gov.in/'],
    [/rs-?cit|rkcl/i, 'https://www.rkcl.in/']
  ];
  window.openSampleCertPreviewV12155 = function openSampleCertPreviewV12155(opts) {
    const o = opts || {};
    const url = /^https:\/\//i.test(String(o.url || '')) ? String(o.url) : '';
    const drive = /drive\.google\.com\/file\/d\/([\w-]+)/.exec(url);
    const embed = drive ? `https://drive.google.com/file/d/${drive[1]}/preview` : (/\.(png|jpe?g|webp)(\?|$)/i.test(url) ? url : '');
    const spec = (SPECIMEN.find(([re]) => re.test(String(o.badge || ''))) || [])[1] || '';
    modal('smyk12155CertModal', `🏅 Sample Certificate · ${esc(o.name || o.code || '')}`, `
      <div class="smyk12155-cert-badge">${esc(o.badge || 'Samyak Certificate')}</div>
      ${embed ? (drive ? `<iframe class="smyk12155-cert-frame" src="${esc(embed)}" title="Sample certificate" loading="lazy" allow="autoplay"></iframe>` : `<img class="smyk12155-cert-img" src="${esc(embed)}" alt="Sample certificate for ${esc(o.name || '')}">`)
        : `<div class="smyk12155-cert-paper"><div class="smyk12155-cert-seal" aria-hidden="true">🏅</div><b>Certificate of Completion</b><span>${esc(o.name || '')}</span><small>${esc(o.badge || '')}</small><em>Specimen — the sample image for this course is not linked in the Fees sheet yet.</em></div>`}
      <div class="smyk12155-actions">
        ${url ? `<a class="smyk12155-btn" href="${esc(url)}" target="_blank" rel="noopener">Open full size ↗</a>` : ''}
        ${spec ? `<a class="smyk12155-btn ghost" href="${esc(spec)}" target="_blank" rel="noopener">Certification body ↗</a>` : ''}
        <button type="button" class="smyk12155-btn pri" data-close="1">Close</button></div>`, { width: 720 });
  };
})(window, document);
