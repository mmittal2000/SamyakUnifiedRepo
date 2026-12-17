/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.45 — Samyak Pulse HR Admin Cockpit (Gate 162)
 * window.mountSamyakPulseCockpitV12145(hostId) — every tab is driven by /api/v12145/pulse/admin/*.
 * The server decides access: view (CMD / Rakesh / Sub-Admin / HR), edit + approve (CMD / Rakesh / HR admins),
 * salary + payroll (CMD / Rakesh / authorised Payroll). For everyone else — Monika and Priyanka included —
 * the Salary tab and Payroll Export are not rendered at all (and the server answers 403 regardless).
 * The legacy launcher window.openSamyakPulseAttendanceV1048 is routed here; the v12.1.27 cockpit stays as fallback.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk12145PulseCockpit) return;
  window.__smyk12145PulseCockpit = true;

  const API = '/api/v12145/pulse/admin';
  const S = { host: null, tab: 'dashboard', me: null, date: '', branch: '', branches: [] };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
  const todayIst = () => new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  const BADGE = { P: '#16a34a', A: '#dc2626', WO: '#64748b', H: '#7c3aed', L: '#2563eb', HD: '#d97706', WFH: '#0891b2', PND: '#ea580c' };
  function toast(msg) { if (typeof window.toastV700 === 'function') window.toastV700(msg); else if (typeof window.showToast === 'function') window.showToast(msg); else window.alert(msg); }

  async function api(method, path, body) {
    try {
      const r = await fetch(API + path, { method, credentials: 'include', cache: 'no-store', headers: Object.assign({ 'Content-Type': 'application/json' }, window.__smykViewAsEmail ? { 'X-Samyak-User': window.__smykViewAsEmail } : {}), body: body ? JSON.stringify(body) : undefined });
      let d = null;
      try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: 'HTTP ' + r.status });
    } catch (_e) { return { ok: false, httpStatus: 0, error: 'Network error' }; }
  }
  function q(params) { const u = new URLSearchParams(); Object.entries(params).forEach(([k, v]) => { if (v !== '' && v != null) u.set(k, v); }); const s = u.toString(); return s ? '?' + s : ''; }

  function css() {
    if (document.getElementById('pulse12145Css')) return;
    const st = document.createElement('style');
    st.id = 'pulse12145Css';
    st.textContent = `
      .p45{font-family:inherit;color:#0f172a}.p45 *{box-sizing:border-box}
      .p45-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}
      .p45-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
      .p45-tab{padding:7px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;font-weight:800;font-size:12.5px;cursor:pointer}
      .p45-tab.on{background:#0f172a;color:#fff;border-color:#0f172a}
      .p45-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;margin-bottom:12px}
      .p45-kpi{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px}.p45-kpi b{display:block;font-size:22px}.p45-kpi span{font-size:12px;color:#475569;font-weight:700}
      .p45-card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:12px}
      .p45-t{width:100%;border-collapse:collapse;font-size:12.5px}.p45-t th{text-align:left;background:#f8fafc;padding:6px;border-bottom:1px solid #e2e8f0;position:sticky;top:0}
      .p45-t td{padding:6px;border-bottom:1px solid #f1f5f9;vertical-align:top}
      .p45-b{display:inline-block;border-radius:7px;color:#fff;font-weight:800;font-size:11px;padding:1px 6px}
      .p45-btn{padding:6px 11px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;font-weight:800;font-size:12px;cursor:pointer}
      .p45-btn.pri{background:#0f172a;color:#fff;border-color:#0f172a}.p45-btn.ok{background:#16a34a;color:#fff;border-color:#16a34a}.p45-btn.no{background:#dc2626;color:#fff;border-color:#dc2626}
      .p45-in{padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px}
      .p45-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}
      .p45-side{display:grid;grid-template-columns:1fr 1fr;gap:6px}.p45-side>div{background:#f8fafc;border-radius:8px;padding:6px}
      .p45-scroll{max-height:62vh;overflow:auto}
      .p45-modal{position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:99990;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px 10px}
      .p45-modal>div{background:#f1f5f9;border-radius:16px;max-width:1180px;width:100%;padding:14px}`;
    document.head.appendChild(st);
  }

  function shell(body) {
    const role = (S.me && S.me.role) || {};
    const tabs = [['dashboard', '📊 Dashboard'], ['approvals', '✅ Approvals'], ['employees', '👥 Employees'], ['shifts', '⏰ Shifts'], ['geofences', '📍 Geofences'], ['monthlock', '🔒 Month Lock'], ['helpdesk', '💬 Help Desk'], ['reports', '📑 Reports']];
    if (role.canPayroll) tabs.splice(6, 0, ['salary', '💰 Salary']);
    if (role.canUnlock) tabs.splice(4, 0, ['duty', '🗓️ Multi-Branch Duty']); // v12.1.71: CMD / Rakesh only (server-enforced)
    S.host.innerHTML = `<div class="p45">
      <div class="p45-top"><div><div style="font-weight:900;font-size:18px">Samyak Pulse — HR Admin Cockpit</div><div style="font-size:12px;color:#475569">${esc((S.me && S.me.version) || '')} · ESS for staff: <a href="/pulse/ess" target="_blank" rel="noopener">/pulse/ess</a>${role.canEdit ? '' : ' · view only'}</div></div>
        <button class="p45-btn pri" id="p45Guide">🎬 Guide &amp; How-To</button></div>
      <div class="p45-tabs">${tabs.map(([k, l]) => `<button class="p45-tab ${S.tab === k ? 'on' : ''}" data-p45tab="${k}">${l}</button>`).join('')}</div>
      <div id="p45Body">${body || 'Loading…'}</div></div>`;
    S.host.querySelectorAll('[data-p45tab]').forEach((b) => b.addEventListener('click', () => { S.tab = b.getAttribute('data-p45tab'); render(); }));
    S.host.querySelector('#p45Guide').addEventListener('click', openGuide);
  }
  const body = () => S.host.querySelector('#p45Body');
  const canEdit = () => Boolean(S.me && S.me.role && S.me.role.canEdit);

  function render() {
    shell();
    const fn = { dashboard: renderDashboard, approvals: renderApprovals, employees: renderEmployees, shifts: renderShifts, duty: renderDutyV12171, geofences: renderGeofences, monthlock: renderMonthLock, salary: renderSalary, helpdesk: renderHelpdesk, reports: renderReports }[S.tab] || renderDashboard;
    if (S.tab === 'salary' && !(S.me.role && S.me.role.canPayroll)) { S.tab = 'dashboard'; return render(); }
    fn();
  }

  // ---------------- Dashboard ----------------
  async function renderDashboard() {
    const d = S.date || todayIst();
    const r = await api('GET', '/kpis' + q({ date: d, branch: S.branch }));
    if (!r.ok) { body().innerHTML = `<div class="p45-card">${esc(r.error)}</div>`; return; }
    const k = r.kpis || {};
    if (!Array.isArray(r.rows)) r.rows = [];
    const branches = Array.from(new Set(r.rows.map((x) => x.branch).filter(Boolean))).sort();
    if (!S.branches.length) S.branches = branches;
    const tiles = [['Total', k.total], ['Present', k.present], ['Absent', k.absent], ['Leave', k.leave], ['Late', k.late], ['Early', k.early], ['Missing Punch', k.missingPunch], ['Pending Approvals', k.pendingApprovals], ['Geofence Exceptions', k.geofenceExceptions], ['Not yet due', k.notYet]];
    body().innerHTML = `<div class="p45-row"><input type="date" class="p45-in" id="p45Date" value="${esc(d)}"><select class="p45-in" id="p45Branch"><option value="">All branches</option>${S.branches.map((b) => `<option ${b === S.branch ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>${r.monthLocked ? '<span class="p45-b" style="background:#334155">🔒 month locked</span>' : ''}</div>
      <div class="p45-kpis">${tiles.map(([l, n]) => `<div class="p45-kpi"><b>${Number(n || 0)}</b><span>${l}</span></div>`).join('')}</div>
      <div class="p45-card p45-scroll"><table class="p45-t"><thead><tr><th>Employee</th><th>Branch</th><th>Shift</th><th>Status</th><th>IN</th><th>OUT</th><th>Hours</th><th>Flags</th><th>Evidence</th></tr></thead><tbody>
      ${r.rows.map((x) => `<tr><td><b>${esc(x.fullName)}</b><br><small>${esc(x.employeeCode)}</small></td><td>${esc(x.branch)}</td><td>${esc(x.shift)}</td>
        <td>${x.code ? `<span class="p45-b" style="background:${BADGE[x.code] || '#64748b'}">${esc(x.code)}</span>` : '—'}</td><td>${esc(x.firstIn || '—')}</td><td>${esc(x.lastOut || '—')}</td><td>${(x.workedMin / 60).toFixed(1)}</td>
        <td>${x.late ? '<span class="p45-b" style="background:#f59e0b">LATE</span> ' : ''}${x.early ? '<span class="p45-b" style="background:#0ea5e9">EARLY</span> ' : ''}${x.missingPunch ? '<span class="p45-b" style="background:#ea580c">MISSING</span>' : ''}</td>
        <td>${x.punches.length ? `<button class="p45-btn" data-ev="${esc(x.employeeCode)}">${x.punches.length} punch${x.punches.length > 1 ? 'es' : ''}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    body().querySelector('#p45Date').addEventListener('change', (e) => { S.date = e.target.value; renderDashboard(); });
    body().querySelector('#p45Branch').addEventListener('change', (e) => { S.branch = e.target.value; renderDashboard(); });
    body().querySelectorAll('[data-ev]').forEach((b) => b.addEventListener('click', () => openEvidence(b.getAttribute('data-ev'), d)));
  }
  async function openEvidence(code, date) {
    const r = await api('GET', '/punches' + q({ date, employeeCode: code }));
    const m = modal(`<div style="font-weight:900;font-size:16px;margin-bottom:8px">Selfie + GPS evidence — ${esc(code)} · ${esc(date)}</div>
      ${(r.items || []).map((p) => `<div class="p45-card" style="display:flex;gap:12px;flex-wrap:wrap">
        ${p.hasSelfie ? `<img src="${API}/punches/${p.punchId}/selfie" alt="selfie" style="width:150px;height:200px;object-fit:cover;border-radius:10px;background:#e2e8f0">` : '<div style="width:150px;height:200px;border-radius:10px;background:#e2e8f0;display:flex;align-items:center;justify-content:center;font-size:12px">no selfie</div>'}
        <div style="font-size:13px;line-height:1.6"><b>${esc(p.type)}</b> #${esc(p.seq || '-')} · <span class="p45-b" style="background:${p.status === 'ACCEPTED' ? '#16a34a' : p.status === 'VOIDED' ? '#64748b' : '#dc2626'}">${esc(p.status)}</span> · ${esc(p.source)}<br>
          Server time: <b>${esc(p.serverTimeIst)}</b>${p.effectiveIst !== p.serverTimeIst ? ` · effective ${esc(p.effectiveIst)}` : ''}${p.clientTimeIst ? ` · phone clock ${esc(p.clientTimeIst)}` : ''}<br>
          ${p.lat != null ? `GPS ${p.lat.toFixed(5)}, ${p.lng.toFixed(5)} ±${esc(p.accuracyM)} m · <a href="https://www.google.com/maps?q=${p.lat},${p.lng}" target="_blank" rel="noopener">map</a><br>` : ''}
          ${p.geofence ? `Geofence ${esc(p.geofence)} · distance ${esc(p.distanceM)} m<br>` : ''}${p.exceptionReason ? `<b style="color:#b91c1c">${esc(p.exceptionReason)}</b><br>` : ''}${p.voidReason ? `Voided: ${esc(p.voidReason)}<br>` : ''}${p.createdBy ? `By ${esc(p.createdBy)}` : ''}</div></div>`).join('') || 'No punches.'}`);
    void m;
  }

  // ---------------- Approvals ----------------
  async function renderApprovals() {
    const [l, g] = await Promise.all([api('GET', '/leaves?status=PENDING'), api('GET', '/regularizations?status=PENDING')]);
    const dis = canEdit() ? '' : 'disabled';
    body().innerHTML = `<div class="p45-card"><div style="font-weight:900;margin-bottom:6px">🌴 Leave requests (${(l.items || []).length})</div>
      ${(l.items || []).map((x) => `<div style="border-bottom:1px solid #f1f5f9;padding:8px 0"><b>${esc(x.fullName)}</b> <small>${esc(x.employeeCode)} · ${esc(x.branch)}</small><br>
        ${esc(x.type)} · ${esc(x.from)}${x.to !== x.from ? ' → ' + esc(x.to) : ''} · ${x.days} day(s) — ${esc(x.reason)} ${x.attachments.map((a) => `<a href="${API}/leaves/${encodeURIComponent(x.leaveId)}/attachments/${a.index}" target="_blank" rel="noopener">📎${esc(a.name)}</a>`).join(' ')}
        <div class="p45-row" style="margin-top:6px"><input class="p45-in" placeholder="Note (required to reject)" data-lnote="${esc(x.leaveId)}"><button class="p45-btn ok" ${dis} data-lact="APPROVE" data-id="${esc(x.leaveId)}">Approve</button><button class="p45-btn no" ${dis} data-lact="REJECT" data-id="${esc(x.leaveId)}">Reject</button></div></div>`).join('') || '<div style="font-size:13px;color:#475569">Nothing pending.</div>'}</div>
      <div class="p45-card"><div style="font-weight:900;margin-bottom:6px">✏️ Regularization requests (${(g.items || []).length})</div>
      ${(g.items || []).map((x) => `<div style="border-bottom:1px solid #f1f5f9;padding:8px 0"><b>${esc(x.fullName)}</b> <small>${esc(x.employeeCode)} · ${esc(x.branch)} · ${esc(x.workDate)}</small>
        <div class="p45-side" style="margin-top:6px;font-size:12.5px"><div><b>Original</b><br>${x.original.length ? x.original.map((p) => esc(`${p.type} ${p.at} (${p.source})`)).join('<br>') : 'No punches'}</div><div><b>Requested</b><br>IN ${esc(x.requestedIn || '— keep')}<br>OUT ${esc(x.requestedOut || '— keep')}</div></div>
        <div style="font-size:12.5px;color:#475569;margin-top:4px">${esc(x.reason)}</div>
        <div class="p45-row" style="margin-top:6px"><input class="p45-in" placeholder="Note (required to reject)" data-rnote="${esc(x.regularizationId)}"><button class="p45-btn ok" ${dis} data-ract="APPROVE" data-id="${esc(x.regularizationId)}">Approve</button><button class="p45-btn no" ${dis} data-ract="REJECT" data-id="${esc(x.regularizationId)}">Reject</button></div></div>`).join('') || '<div style="font-size:13px;color:#475569">Nothing pending.</div>'}</div>
      <div style="font-size:12px;color:#475569">These requests also appear in ✅ Tasks → My Tasks for Rakesh and close automatically when decided here.</div>`;
    body().querySelectorAll('[data-lact]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.getAttribute('data-id'); const note = body().querySelector(`[data-lnote="${CSS.escape(id)}"]`).value;
      const r = await api('POST', `/leaves/${encodeURIComponent(id)}/decide`, { decision: b.getAttribute('data-lact'), note }); if (!r.ok) toast(r.error); renderApprovals();
    }));
    body().querySelectorAll('[data-ract]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.getAttribute('data-id'); const note = body().querySelector(`[data-rnote="${CSS.escape(id)}"]`).value;
      const r = await api('POST', `/regularizations/${encodeURIComponent(id)}/decide`, { decision: b.getAttribute('data-ract'), note }); if (!r.ok) toast(r.error); renderApprovals();
    }));
  }

  // ---------------- Employees ----------------
  async function renderEmployees(search) {
    const r = await api('GET', '/employees' + q({ q: search || '' }));
    if (!r.ok) { body().innerHTML = `<div class="p45-card">${esc(r.error)}</div>`; return; }
    S.branches = r.branches || S.branches;
    const e = canEdit();
    body().innerHTML = `<div class="p45-row"><input class="p45-in" id="p45Q" placeholder="Search name / code / email" value="${esc(search || '')}">
        <a class="p45-btn" href="${API}/employees/export" target="_blank" rel="noopener">⬇️ Export .xlsx</a>
        ${e ? '<label class="p45-btn">⬆️ Import .xlsx / .csv<input type="file" id="p45Imp" accept=".xlsx,.csv" hidden></label><button class="p45-btn pri" id="p45Add">+ Add employee</button><button class="p45-btn" id="p45Manual">Manual attendance</button>' : ''}</div>
      <div id="p45ImpRes"></div>
      <div class="p45-card p45-scroll"><table class="p45-t"><thead><tr><th>Code</th><th>Name</th><th>Branch</th><th>Role</th><th>Shift</th><th>Status</th><th>DOB</th><th>ESS</th><th></th></tr></thead><tbody>
      ${r.items.map((x) => `<tr><td>${esc(x.employeeCode)}</td><td><b>${esc(x.fullName)}</b><br><small>${esc(x.email)}</small></td><td>${esc(x.branch)}</td><td>${esc(x.role)}</td><td>${esc(x.shiftId)}</td><td>${esc(x.status)}</td>
        <td>${x.hasDob ? '✅' : '<span style="color:#b91c1c;font-weight:800">missing</span>'}</td><td>${x.registered ? '✅' : '—'}${x.lockedUntil ? ' 🔒' : ''}</td>
        <td>${e ? `<button class="p45-btn" data-edit="${esc(x.employeeCode)}">Edit</button> <button class="p45-btn" data-reset="${esc(x.employeeCode)}">Reset code</button>${x.lockedUntil ? ` <button class="p45-btn" data-unlock="${esc(x.employeeCode)}">Unlock</button>` : ''}` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    body().querySelector('#p45Q').addEventListener('change', (ev) => renderEmployees(ev.target.value));
    if (!e) return;
    body().querySelector('#p45Add').addEventListener('click', () => employeeForm(null));
    body().querySelector('#p45Manual').addEventListener('click', manualForm);
    body().querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => employeeForm(r.items.find((x) => x.employeeCode === b.getAttribute('data-edit')))));
    body().querySelectorAll('[data-reset]').forEach((b) => b.addEventListener('click', async () => {
      if (!window.confirm('Issue a one-time reset code for ' + b.getAttribute('data-reset') + '? Their current sessions will be logged out.')) return;
      const x = await api('POST', `/employees/${encodeURIComponent(b.getAttribute('data-reset'))}/reset-code`, {});
      if (x.ok) window.alert(`Reset code for ${x.employeeCode}: ${x.resetCode}\nValid 24 hours, single use. It is shown only once — give it to the employee directly.`); else toast(x.error);
    }));
    body().querySelectorAll('[data-unlock]').forEach((b) => b.addEventListener('click', async () => { await api('POST', `/employees/${encodeURIComponent(b.getAttribute('data-unlock'))}/unlock`, {}); renderEmployees(search); }));
    body().querySelector('#p45Imp').addEventListener('change', async (ev) => {
      const f = ev.target.files[0]; if (!f) return;
      const b64 = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(f); });
      const pre = await api('POST', '/employees/import', { fileB64: b64 });
      const box = body().querySelector('#p45ImpRes');
      if (!pre.ok) { box.innerHTML = `<div class="p45-card" style="color:#b91c1c">${esc(pre.error)}</div>`; return; }
      box.innerHTML = `<div class="p45-card"><b>Import preview (nothing saved yet):</b> ${pre.summary.insert} new · ${pre.summary.update} updates · ${pre.summary.dobSet} DOBs · <span style="color:#b91c1c">${pre.summary.errors} errors</span>
        ${pre.errors.map((x) => `<div style="font-size:12px;color:#b91c1c">Line ${x.line}: ${esc(x.error)}</div>`).join('')}
        ${pre.summary.errors ? '<div style="font-size:12px">Fix the errors in the file and import again.</div>' : '<button class="p45-btn pri" id="p45ImpGo">Apply import</button>'}</div>`;
      const go = box.querySelector('#p45ImpGo');
      if (go) go.addEventListener('click', async () => { const a = await api('POST', '/employees/import', { fileB64: b64, apply: true }); toast(a.ok ? 'Import applied.' : a.error); renderEmployees(search); });
    });
  }
  function employeeForm(x) {
    const isNew = !x; x = x || {};
    const m = modal(`<div style="font-weight:900;font-size:16px;margin-bottom:8px">${isNew ? 'Add employee' : 'Edit ' + esc(x.employeeCode)}</div>
      <div class="p45-card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px">
        ${isNew ? '<label>Employee code<input class="p45-in" style="width:100%" name="employeeCode" placeholder="SMYK00123"></label>' : ''}
        <label>Full name<input class="p45-in" style="width:100%" name="fullName" value="${esc(x.fullName || '')}"></label>
        <label>Email<input class="p45-in" style="width:100%" name="email" value="${esc(x.email || '')}"></label>
        <label>Mobile (masked)<input class="p45-in" style="width:100%" name="mobileMasked" value="${esc(x.mobileMasked || '')}"></label>
        <label>Role<input class="p45-in" style="width:100%" name="role" value="${esc(x.role || '')}"></label>
        <label>Department<input class="p45-in" style="width:100%" name="department" value="${esc(x.department || '')}"></label>
        <label>Branch<input class="p45-in" style="width:100%" name="branch" list="p45BrList" value="${esc(x.branch || '')}"></label>
        <label>Status<select class="p45-in" style="width:100%" name="status">${['ACTIVE', 'HOLD', 'INACTIVE', 'RESIGNED'].map((s) => `<option ${s === (x.status || 'ACTIVE') ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        <label>Separation date<input class="p45-in" style="width:100%" type="date" name="separationDate" value="${esc(x.separationDate || '')}"></label>
        <label>Date of birth ${x.hasDob ? '(on file — leave blank to keep)' : '(needed for first ESS login)'}<input class="p45-in" style="width:100%" type="date" name="dob"></label>
      </div><datalist id="p45BrList">${S.branches.map((b) => `<option>${esc(b)}</option>`).join('')}</datalist>
      <div class="p45-row"><button class="p45-btn pri" id="p45Save">Save</button><span id="p45Err" style="color:#b91c1c;font-weight:700"></span></div>
      <div style="font-size:12px;color:#475569">Shift changes go through ⏰ Shifts → Assign (keeps effective-date history). DOB is stored only as a salted hash and is never exported.</div>`);
    m.querySelector('#p45Save').addEventListener('click', async () => {
      const data = {}; m.querySelectorAll('[name]').forEach((i) => { if (i.value !== '' || i.name === 'separationDate') data[i.name] = i.value; });
      const r = isNew ? await api('POST', '/employees', data) : await api('PATCH', `/employees/${encodeURIComponent(x.employeeCode)}`, data);
      if (!r.ok) { m.querySelector('#p45Err').textContent = r.error; return; }
      m.remove(); renderEmployees();
    });
  }
  function manualForm() {
    const m = modal(`<div style="font-weight:900;font-size:16px;margin-bottom:8px">Manual attendance entry</div>
      <div class="p45-card p45-row"><input class="p45-in" name="employeeCode" placeholder="SMYK00123"><input class="p45-in" type="date" name="workDate"><label>IN <input class="p45-in" type="time" name="inTime"></label><label>OUT <input class="p45-in" type="time" name="outTime"></label><input class="p45-in" name="reason" placeholder="Reason (required)" style="min-width:240px"></div>
      <div class="p45-row"><button class="p45-btn pri" id="p45Save">Save</button><span id="p45Err" style="color:#b91c1c;font-weight:700"></span></div>
      <div style="font-size:12px;color:#475569">Recorded as an approved regularization: existing punches are voided (kept for audit), never deleted. Locked months are refused.</div>`);
    m.querySelector('#p45Save').addEventListener('click', async () => {
      const data = {}; m.querySelectorAll('[name]').forEach((i) => { data[i.name] = i.value; });
      const r = await api('POST', '/attendance/manual', data);
      if (!r.ok) { m.querySelector('#p45Err').textContent = r.error; return; }
      m.remove(); toast('Saved.');
    });
  }

  // ---------------- Shifts ----------------
  // ---------------- v12.1.71 Multi-Branch Duty Schedule (Gate 190) ----------------
  const DAPI = '/api/v12171/pulse/admin';
  const D = { from: '', to: '', emp: '', branch: '', geoBranches: null };
  async function dapi(method, path, body) {
    try {
      const r = await fetch(DAPI + path, { method, credentials: 'include', cache: 'no-store', headers: Object.assign({ 'Content-Type': 'application/json' }, window.__smykViewAsEmail ? { 'X-Samyak-User': window.__smykViewAsEmail } : {}), body: body ? JSON.stringify(body) : undefined });
      let d = null; try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: 'HTTP ' + r.status });
    } catch (_e) { return { ok: false, httpStatus: 0, error: 'Network error' }; }
  }
  const hm = (m) => (m == null || !isFinite(m)) ? '—' : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m) % 60).padStart(2, '0');
  const hrs = (m) => ((Number(m) || 0) / 60).toFixed(2);
  const DST = { PRESENT: '#16a34a', LATE: '#f59e0b', EARLY_EXIT: '#0ea5e9', SHORT_HOURS: '#d97706', MISSING_IN: '#ea580c', MISSING_OUT: '#ea580c', ABSENT: '#dc2626', PENDING: '#64748b', IN_PROGRESS: '#2563eb' };
  function slotRowHtml(i) {
    const opts = (D.geoBranches || []).map((b) => `<option>${esc(b)}</option>`).join('');
    return `<div class="p45-row" data-slotrow="${i}" style="background:#f8fafc;border-radius:10px;padding:6px">
      <b style="min-width:52px">Slot ${i + 1}</b>
      <select class="p45-in" data-f="branch"><option value="">Branch…</option>${opts}</select>
      <label style="font-size:12px">Start <input class="p45-in" type="time" data-f="startTime"></label>
      <label style="font-size:12px">End <input class="p45-in" type="time" data-f="endTime"></label>
      <label style="font-size:12px">Break (min) <input class="p45-in" type="number" min="0" max="240" value="0" style="width:70px" data-f="breakMinutes"></label>
      <input class="p45-in" placeholder="Shift ID (optional)" style="width:130px" data-f="shiftId">
      ${i ? '<button class="p45-btn no" data-delslot>✕</button>' : ''}</div>`;
  }
  async function renderDutyV12171() {
    D.from = D.from || todayIst(); D.to = D.to || D.from;
    if (!D.geoBranches) { const g = await api('GET', '/geofences'); D.geoBranches = Array.from(new Set(((g && g.items) || []).filter((x) => x.active).map((x) => x.branch))).sort(); }
    const r = await dapi('GET', '/duty-report' + q({ from: D.from, to: D.to, employee: D.emp, branch: D.branch }));
    if (!r.ok) { body().innerHTML = `<div class="p45-card">${esc(r.error || 'Not available.')}</div>`; return; }
    const rows = r.rows || []; const days = r.days || [];
    body().innerHTML = `<div class="p45-card"><div style="font-weight:900;margin-bottom:6px">➕ Assign duty — one employee, one date, one or more branches</div>
        <div class="p45-row"><input class="p45-in" id="dEmp" placeholder="Employee Code"><input class="p45-in" type="date" id="dDate" value="${esc(D.from)}"></div>
        <div id="dSlots">${slotRowHtml(0)}</div>
        <div class="p45-row"><button class="p45-btn" id="dAddSlot">+ Add Another Branch / Time Slot</button>
          <input class="p45-in" id="dOverride" placeholder="Overlap approval reason (CMD / Rakesh only, if timings overlap)" style="flex:1;min-width:240px">
          <button class="p45-btn pri" id="dSave">Save duty schedule</button></div><div id="dMsg" style="font-size:12.5px"></div></div>
      <div class="p45-card p45-row"><label>From <input class="p45-in" type="date" id="dFrom" value="${esc(D.from)}"></label><label>To <input class="p45-in" type="date" id="dTo" value="${esc(D.to)}"></label>
        <input class="p45-in" id="dFEmp" placeholder="Employee Code" value="${esc(D.emp)}"><select class="p45-in" id="dFBranch"><option value="">All branches</option>${(D.geoBranches || []).map((b) => `<option ${b === D.branch ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>
        <button class="p45-btn pri" id="dLoad">Load</button><a class="p45-btn" id="dCsv" href="${DAPI}/duty-slots/export${q({ from: D.from, to: D.to, employee: D.emp, branch: D.branch })}">⬇️ Export (Excel / CSV)</a></div>
      <div class="p45-kpis">${[['Slots', rows.length], ['Completed', days.reduce((t, d) => t + d.completed, 0)], ['Pending', days.reduce((t, d) => t + d.pending, 0)], ['Missing punch', days.reduce((t, d) => t + d.missingPunches, 0)], ['Late (min)', rows.reduce((t, x) => t + x.lateMinutes, 0)], ['OT (h)', hrs(days.reduce((t, d) => t + d.overtimeMinutes, 0))], ['Unassigned-branch', (r.unassignedBranchExceptions || []).length]].map(([l, n]) => `<div class="p45-kpi"><b>${esc(n)}</b><span>${l}</span></div>`).join('')}</div>
      <div class="p45-card p45-scroll"><div style="font-weight:900;margin-bottom:6px">Slot-wise attendance (one row per slot)</div><table class="p45-t"><thead><tr><th>Employee</th><th>Date</th><th>Branch</th><th>Shift</th><th>Slot</th><th>Punch In</th><th>Punch Out</th><th>Sched h</th><th>Actual h</th><th>Late</th><th>Early</th><th>OT h</th><th>Status</th><th></th></tr></thead><tbody>
        ${rows.map((x) => `<tr><td><b>${esc(x.employeeName)}</b><br><small>${esc(x.employeeCode)}</small></td><td>${esc(x.date)}</td><td>${esc(x.branch)}${x.overlapOverride ? ' <span class="p45-b" style="background:#7c3aed" title="Overlap approved">OVR</span>' : ''}</td><td>${esc(x.shift)}</td>
          <td>${hm(x.startMin)}–${hm(x.endMin)}${x.breakMinutes ? `<br><small>break ${x.breakMinutes}m</small>` : ''}</td><td>${hm(x.firstInMin)}</td><td>${hm(x.lastOutMin)}</td><td>${hrs(x.scheduledMinutes)}</td><td>${hrs(x.actualMinutes)}</td><td>${x.lateMinutes}</td><td>${x.earlyMinutes}</td><td>${hrs(x.overtimeMinutes)}</td>
          <td><span class="p45-b" style="background:${DST[x.status] || '#64748b'}">${esc(x.status)}</span></td>
          <td style="white-space:nowrap"><button class="p45-btn" data-dh="${esc(x.slotId)}">History</button> <button class="p45-btn" data-dr="${esc(x.slotId)}" data-dd="${esc(x.date)}" data-db="${esc(x.branch)}" data-ds="${hm(x.startMin)}" data-de="${hm(x.endMin)}">Reschedule</button> <button class="p45-btn" data-dt="${esc(x.slotId)}">Travel</button> <button class="p45-btn no" data-dc="${esc(x.slotId)}">Cancel</button></td></tr>`).join('') || '<tr><td colspan="14">No duty slots in this range. Employees without slots keep their normal single shift.</td></tr>'}</tbody></table></div>
      <div class="p45-card p45-scroll"><div style="font-weight:900;margin-bottom:6px">Daily totals (overlap counted once · travel excluded unless approved)</div><table class="p45-t"><thead><tr><th>Employee</th><th>Date</th><th>Slots</th><th>Sched h</th><th>Actual h</th><th>Overlap not double-counted (min)</th><th>Travel excluded (min)</th><th>Short h</th><th>OT h</th><th>Missing</th></tr></thead><tbody>
        ${days.map((d) => `<tr><td>${esc(d.employeeName)} <small>${esc(d.employeeCode)}</small></td><td>${esc(d.date)}</td><td>${d.slots}</td><td>${hrs(d.scheduledMinutes)}</td><td>${hrs(d.actualMinutes)}</td><td>${d.overlapMinutesNotDoubleCounted}</td><td>${d.travelMinutesExcluded}</td><td>${hrs(d.shortMinutes)}</td><td>${hrs(d.overtimeMinutes)}</td><td>${d.missingPunches}</td></tr>`).join('')}</tbody></table></div>
      <div class="p45-side"><div class="p45-card"><b>Employee-wise summary</b><table class="p45-t"><tbody>${(r.monthly || []).map((m) => `<tr><td>${esc(m.employeeName)}</td><td>${m.days} d</td><td>${hrs(m.actualMinutes)} / ${hrs(m.scheduledMinutes)} h</td><td>late ${m.lateMinutes}m</td><td>OT ${hrs(m.overtimeMinutes)}h</td></tr>`).join('')}</tbody></table></div>
        <div class="p45-card"><b>Branch-wise actual vs scheduled</b><table class="p45-t"><tbody>${(r.branches || []).map((b) => `<tr><td>${esc(b.branch)}</td><td>${b.slots} slots</td><td>${hrs(b.actualMinutes)} / ${hrs(b.scheduledMinutes)} h</td><td>late ${b.lateMinutes}m</td></tr>`).join('')}</tbody></table></div></div>
      <div class="p45-card"><b>⚠ Exceptions queue — punches at an unassigned branch</b><table class="p45-t"><tbody>${(r.unassignedBranchExceptions || []).map((e) => `<tr><td>${esc(e.employee_code)}</td><td>${esc(new Date(e.attempted_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }))}</td><td>${esc(e.punch_type)}</td><td>${esc((e.details && e.details.message) || '')}</td></tr>`).join('') || '<tr><td>None 🎉 (review / close them in 📍 Geofences → exceptions)</td></tr>'}</tbody></table></div>`;
    const B = body();
    let n = 1;
    B.querySelector('#dAddSlot').addEventListener('click', () => { if (n >= 8) return toast('At most 8 slots per day.'); B.querySelector('#dSlots').insertAdjacentHTML('beforeend', slotRowHtml(n++)); });
    B.querySelector('#dSlots').addEventListener('click', (e) => { if (e.target.hasAttribute('data-delslot')) e.target.closest('[data-slotrow]').remove(); });
    B.querySelector('#dSave').addEventListener('click', async (e) => {
      const slots = Array.from(B.querySelectorAll('[data-slotrow]')).map((row) => { const o = {}; row.querySelectorAll('[data-f]').forEach((f) => { o[f.getAttribute('data-f')] = f.value; }); return o; });
      e.target.disabled = true;
      const res = await dapi('POST', '/duty-slots', { employeeCode: B.querySelector('#dEmp').value.trim(), dutyDate: B.querySelector('#dDate').value, slots, overrideReason: B.querySelector('#dOverride').value.trim() });
      e.target.disabled = false;
      const msg = B.querySelector('#dMsg');
      if (!res.ok) { msg.innerHTML = `<b style="color:#b91c1c">${esc(res.error)}</b>${(res.overlaps || []).map((o) => `<br>• ${esc(o.text)}`).join('')}`; return; }
      toast(`✅ ${res.created.length} duty slot(s) saved for ${res.employeeCode} on ${res.dutyDate}`);
      msg.innerHTML = (res.warnings || []).map((w) => `<b style="color:#b45309">${esc(w)}</b>`).join('<br>');
      D.from = res.dutyDate; D.to = res.dutyDate; renderDutyV12171();
    });
    B.querySelector('#dLoad').addEventListener('click', () => { D.from = B.querySelector('#dFrom').value; D.to = B.querySelector('#dTo').value; D.emp = B.querySelector('#dFEmp').value.trim(); D.branch = B.querySelector('#dFBranch').value; renderDutyV12171(); });
    B.querySelectorAll('[data-dh]').forEach((b) => b.addEventListener('click', async () => {
      const h = await dapi('GET', '/duty-slots/' + encodeURIComponent(b.getAttribute('data-dh')) + '/history');
      modal(`<div class="p45-card"><b>Assignment / reschedule history — ${esc(b.getAttribute('data-dh'))}</b><table class="p45-t"><thead><tr><th>When</th><th>Action</th><th>Before</th><th>After</th><th>Reason</th><th>By</th></tr></thead><tbody>${(h.history || []).map((x) => `<tr><td>${esc(new Date(x.at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }))}</td><td>${esc(x.action)}</td><td><small>${esc(x.before_json ? JSON.stringify(x.before_json) : '')}</small></td><td><small>${esc(x.after_json ? JSON.stringify(x.after_json) : '')}</small></td><td>${esc(x.reason || '')}</td><td>${esc(x.actor)}</td></tr>`).join('')}</tbody></table></div>`);
    }));
    B.querySelectorAll('[data-dr]').forEach((b) => b.addEventListener('click', async () => {
      const date = window.prompt('New duty date (YYYY-MM-DD)', b.getAttribute('data-dd')); if (!date) return;
      const startTime = window.prompt('New start time (HH:MM)', b.getAttribute('data-ds')); if (!startTime) return;
      const endTime = window.prompt('New end time (HH:MM)', b.getAttribute('data-de')); if (!endTime) return;
      const reason = window.prompt('Reason for rescheduling') || '';
      let res = await dapi('POST', '/duty-slots/' + encodeURIComponent(b.getAttribute('data-dr')) + '/reschedule', { dutyDate: date, startTime, endTime, reason });
      if (!res.ok && res.code === 'SLOT_OVERLAP') {
        const ov = window.prompt(`${res.error}\n${(res.overlaps || []).map((o) => o.text).join('\n')}\n\nType an approval reason to override (CMD / Rakesh), or Cancel:`);
        if (ov) res = await dapi('POST', '/duty-slots/' + encodeURIComponent(b.getAttribute('data-dr')) + '/reschedule', { dutyDate: date, startTime, endTime, reason, overrideReason: ov });
      }
      toast(res.ok ? '✅ Slot rescheduled (history kept)' : (res.error || 'Failed')); if (res.ok) renderDutyV12171();
    }));
    B.querySelectorAll('[data-dt]').forEach((b) => b.addEventListener('click', async () => {
      const minutes = window.prompt('HR-approved travel minutes to count as work for this slot (0–240)', '0'); if (minutes == null) return;
      const reason = window.prompt('Approval reason'); if (!reason) return;
      const res = await dapi('POST', '/duty-slots/' + encodeURIComponent(b.getAttribute('data-dt')) + '/travel', { minutes: Number(minutes), reason });
      toast(res.ok ? '✅ Travel time approved' : (res.error || 'Failed')); if (res.ok) renderDutyV12171();
    }));
    B.querySelectorAll('[data-dc]').forEach((b) => b.addEventListener('click', async () => {
      const reason = window.prompt('Reason for cancelling this slot (kept in history)'); if (!reason) return;
      const res = await dapi('POST', '/duty-slots/' + encodeURIComponent(b.getAttribute('data-dc')) + '/cancel', { reason });
      toast(res.ok ? '✅ Slot cancelled (history kept)' : (res.error || 'Failed')); if (res.ok) renderDutyV12171();
    }));
  }

  async function renderShifts() {
    const r = await api('GET', '/shifts');
    if (!r.ok) { body().innerHTML = `<div class="p45-card">${esc(r.error)}</div>`; return; }
    const e = canEdit();
    body().innerHTML = `${e ? `<div class="p45-card"><div style="font-weight:900;margin-bottom:6px">New shift</div><div class="p45-row" id="p45ShiftF">
        <input class="p45-in" name="name" placeholder="Name"><label>Start <input class="p45-in" type="time" name="start"></label><label>End <input class="p45-in" type="time" name="end"></label>
        <label>Break min <input class="p45-in" type="number" name="breakMin" value="0" style="width:70px"></label><label>Late grace <input class="p45-in" type="number" name="lateGrace" value="10" style="width:60px"></label>
        <label>Early grace <input class="p45-in" type="number" name="earlyGrace" value="10" style="width:60px"></label><label>Half-day below (min) <input class="p45-in" type="number" name="halfDayMin" placeholder="auto" style="width:70px"></label>
        <label>Short-hours tolerance <input class="p45-in" type="number" name="shortHoursMin" value="0" style="width:60px"></label><label>OT after (min) <input class="p45-in" type="number" name="otAfter" value="60" style="width:60px"></label>
        <label>Weekly off <input class="p45-in" name="weeklyOff" value="SUN" style="width:90px"></label><button class="p45-btn pri" id="p45ShiftSave">Create</button></div>
        <div style="font-size:12px;color:#475569">End earlier than start = overnight shift (e.g. 22:00 → 06:00); early-morning punches count for the previous day.</div></div>
      <div class="p45-card"><div style="font-weight:900;margin-bottom:6px">Assign shift (effective date — history kept)</div><div class="p45-row"><input class="p45-in" id="p45AsCode" placeholder="SMYK00123"><select class="p45-in" id="p45AsShift">${r.items.filter((s) => s.active).map((s) => `<option value="${esc(s.shiftId)}">${esc(s.shiftId)} · ${esc(s.name)}</option>`).join('')}</select><input class="p45-in" type="date" id="p45AsFrom"><button class="p45-btn pri" id="p45AsGo">Assign</button><button class="p45-btn" id="p45AsHist">History</button></div><div id="p45AsOut"></div></div>` : ''}
      <div class="p45-card p45-scroll"><table class="p45-t"><thead><tr><th>Shift</th><th>Time</th><th>Work / break</th><th>Late / early grace</th><th>Half-day / OT after</th><th>Weekly off</th><th>Staff</th></tr></thead><tbody>
      ${r.items.map((s) => `<tr style="${s.active ? '' : 'opacity:.5'}"><td><b>${esc(s.shiftId)}</b><br><small>${esc(s.name)}</small></td><td>${esc(s.start)}–${esc(s.end)}${s.isOvernight ? ' 🌙' : ''}</td><td>${s.workingMin} / ${s.breakMin} min</td><td>${s.lateGrace} / ${s.earlyGrace} min</td><td>${s.halfDayMin} / ${s.otAfter} min</td><td>${esc((s.weeklyOff || []).join(', '))}</td><td>${s.employees}</td></tr>`).join('')}</tbody></table></div>`;
    if (!e) return;
    body().querySelector('#p45ShiftSave').addEventListener('click', async () => {
      const d = {}; body().querySelectorAll('#p45ShiftF [name]').forEach((i) => { d[i.name] = i.value; });
      d.weeklyOff = String(d.weeklyOff || '').split(/[ ,]+/).filter(Boolean).map((x) => x.toUpperCase());
      ['breakMin', 'lateGrace', 'earlyGrace', 'halfDayMin', 'shortHoursMin', 'otAfter'].forEach((k) => { d[k] = d[k] === '' ? '' : Number(d[k]); });
      const x = await api('POST', '/shifts', d); if (!x.ok) toast(x.error); renderShifts();
    });
    body().querySelector('#p45AsGo').addEventListener('click', async () => {
      const x = await api('POST', '/shift-assignments', { employeeCode: body().querySelector('#p45AsCode').value, shiftId: body().querySelector('#p45AsShift').value, effectiveFrom: body().querySelector('#p45AsFrom').value });
      toast(x.ok ? 'Assigned.' : x.error);
    });
    body().querySelector('#p45AsHist').addEventListener('click', async () => {
      const x = await api('GET', '/shift-assignments' + q({ employeeCode: body().querySelector('#p45AsCode').value }));
      body().querySelector('#p45AsOut').innerHTML = (x.items || []).map((a) => `<div style="font-size:12.5px">${esc(a.from)} → ${esc(a.to || 'open')}: <b>${esc(a.shiftId)}</b> ${esc(a.name)} <small>${esc(a.by)}</small></div>`).join('') || 'No history.';
    });
  }

  // ---------------- Geofences ----------------
  async function renderGeofences() {
    const [r, x] = await Promise.all([api('GET', '/geofences'), api('GET', '/geofence-exceptions')]);
    if (!r.ok) { body().innerHTML = `<div class="p45-card">${esc(r.error)}</div>`; return; }
    const e = canEdit();
    body().innerHTML = `${(r.branchesWithoutGeofence || []).length ? `<div class="p45-card" style="border-color:#fdba74;background:#fff7ed"><b>Branches with staff but no active geofence</b> (their punches are rejected until one is added): ${r.branchesWithoutGeofence.map((b) => `${esc(b.branch)} (${b.employees})`).join(', ')}</div>` : ''}
      ${e ? `<div class="p45-card"><div style="font-weight:900;margin-bottom:6px">Add geofence</div><div class="p45-row" id="p45GeoF"><input class="p45-in" name="branch" list="p45GBr" placeholder="Branch"><input class="p45-in" name="label" placeholder="Label (MAIN / ANNEX)"><input class="p45-in" name="lat" placeholder="Latitude" style="width:110px"><input class="p45-in" name="lng" placeholder="Longitude" style="width:110px"><input class="p45-in" name="radiusM" type="number" value="100" style="width:80px"> m<input class="p45-in" name="address" placeholder="Address"><button class="p45-btn" id="p45Here">📍 Use my location</button><button class="p45-btn pri" id="p45GeoSave">Add</button></div><datalist id="p45GBr">${S.branches.map((b) => `<option>${esc(b)}</option>`).join('')}</datalist></div>` : ''}
      <div class="p45-card p45-scroll" style="max-height:36vh"><table class="p45-t"><thead><tr><th>Branch</th><th>Label</th><th>Pin</th><th>Radius</th><th>Active</th><th></th></tr></thead><tbody>
      ${r.items.map((g) => `<tr><td>${esc(g.branch)}</td><td>${esc(g.label)}</td><td><a href="https://www.google.com/maps?q=${g.lat},${g.lng}" target="_blank" rel="noopener">${g.lat.toFixed(5)}, ${g.lng.toFixed(5)}</a></td><td>${g.radiusM} m</td><td>${g.active ? '✅' : '—'}</td><td>${e ? `<button class="p45-btn" data-gtoggle="${g.geofenceId}">${g.active ? 'Disable' : 'Enable'}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
      <div class="p45-card p45-scroll" style="max-height:40vh"><div style="font-weight:900;margin-bottom:6px">Exception / spoof log (last 7 days)</div><table class="p45-t"><thead><tr><th>When</th><th>Employee</th><th>Reason</th><th>Distance</th><th>Accuracy</th><th>Where</th><th>Review</th></tr></thead><tbody>
      ${(x.items || []).map((v) => `<tr><td>${esc(v.attemptedAtIst)}</td><td>${esc(v.fullName)}<br><small>${esc(v.employeeCode)} · ${esc(v.branch)}</small></td><td><b>${esc(v.reason)}</b> ${esc(v.punchType)}</td><td>${esc(v.distanceM)}</td><td>${esc(v.accuracyM)}</td>
        <td>${v.latLng ? `<a href="https://www.google.com/maps?q=${encodeURIComponent(v.latLng)}" target="_blank" rel="noopener">${esc(v.latLng)}</a>` : ''}</td><td>${v.reviewed ? '✅ ' + esc(v.reviewed) : e ? `<button class="p45-btn" data-rev="${v.exceptionId}">Mark reviewed</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
    if (!e) return;
    body().querySelector('#p45Here').addEventListener('click', () => navigator.geolocation && navigator.geolocation.getCurrentPosition((p) => {
      body().querySelector('#p45GeoF [name=lat]').value = p.coords.latitude.toFixed(6); body().querySelector('#p45GeoF [name=lng]').value = p.coords.longitude.toFixed(6);
      toast(`Location ±${Math.round(p.coords.accuracy)} m`);
    }, () => toast('Location not available.'), { enableHighAccuracy: true, timeout: 20000 }));
    body().querySelector('#p45GeoSave').addEventListener('click', async () => {
      const d = {}; body().querySelectorAll('#p45GeoF [name]').forEach((i) => { d[i.name] = i.value; });
      d.radiusM = Number(d.radiusM);
      const y = await api('POST', '/geofences', d); if (!y.ok) toast(y.error); renderGeofences();
    });
    body().querySelectorAll('[data-gtoggle]').forEach((b) => b.addEventListener('click', async () => {
      const g = r.items.find((z) => String(z.geofenceId) === b.getAttribute('data-gtoggle'));
      const y = await api('PATCH', `/geofences/${g.geofenceId}`, Object.assign({}, g, { active: !g.active })); if (!y.ok) toast(y.error); renderGeofences();
    }));
    body().querySelectorAll('[data-rev]').forEach((b) => b.addEventListener('click', async () => {
      const note = window.prompt('Review note'); if (!note) return;
      const y = await api('POST', `/geofence-exceptions/${b.getAttribute('data-rev')}/review`, { note }); if (!y.ok) toast(y.error); renderGeofences();
    }));
  }

  // ---------------- Month lock ----------------
  async function renderMonthLock() {
    const r = await api('GET', '/month-locks');
    const cur = todayIst().slice(0, 7);
    const e = canEdit(); const canUnlock = Boolean(S.me.role && S.me.role.canUnlock);
    body().innerHTML = `${e ? `<div class="p45-card p45-row"><input class="p45-in" type="month" id="p45Ym" value="${esc(cur)}"><button class="p45-btn pri" id="p45Lock">🔒 Lock month</button>${canUnlock ? '<button class="p45-btn" id="p45Unlock">🔓 Unlock (reason required)</button>' : ''}</div>` : ''}
      <div class="p45-card"><div style="font-size:12.5px;color:#475569;margin-bottom:6px">A locked month blocks punches, regularizations, leave decisions, holiday and shift changes for that month. Every lock / unlock is kept permanently.</div>
      ${(r.items || []).map((m) => `<div style="border-bottom:1px solid #f1f5f9;padding:6px 0"><b>${esc(m.yearMonth)}</b> ${m.locked ? '🔒 locked' : '🔓 open'} · last lock ${esc(m.lockedBy)} ${esc(m.lockedAtIst)}
        <div style="font-size:12px;color:#475569">${(m.auditLog || []).map((a) => `${esc(a.action)} by ${esc(a.by)} ${esc(String(a.at || '').slice(0, 16).replace('T', ' '))}${a.reason ? ' — “' + esc(a.reason) + '”' : ''}`).join('<br>')}</div></div>`).join('') || 'No months locked yet.'}</div>`;
    if (!e) return;
    body().querySelector('#p45Lock').addEventListener('click', async () => {
      const ym = body().querySelector('#p45Ym').value;
      let x = await api('POST', `/month-locks/${ym}/lock`, {});
      if (!x.ok && x.code === 'PENDING_APPROVALS' && window.confirm(x.error + '\n\nLock anyway?')) x = await api('POST', `/month-locks/${ym}/lock`, { force: true });
      if (!x.ok) toast(x.error); renderMonthLock();
    });
    const u = body().querySelector('#p45Unlock');
    if (u) u.addEventListener('click', async () => {
      const reason = window.prompt('Reason for unlocking (stored permanently):'); if (!reason) return;
      const x = await api('POST', `/month-locks/${body().querySelector('#p45Ym').value}/unlock`, { reason }); if (!x.ok) toast(x.error); renderMonthLock();
    });
  }

  // ---------------- Salary (payroll only) ----------------
  async function renderSalary(ym) {
    const month = ym || new Date(Date.now() + 19800000 - 28 * 86400000).toISOString().slice(0, 7);
    const [m, s] = await Promise.all([api('GET', '/salary/master'), api('GET', '/salary/slips' + q({ yearMonth: month }))]);
    if (!m.ok) { body().innerHTML = `<div class="p45-card">${esc(m.error)}</div>`; return; }
    body().innerHTML = `<div class="p45-card"><div class="p45-row"><b>Slips for</b><input class="p45-in" type="month" id="p45SYm" value="${esc(month)}">${s.locked ? '🔒 locked' : '<span style="color:#b91c1c;font-weight:700">month not locked — lock it before generating</span>'}
        <button class="p45-btn pri" id="p45Gen">Generate / refresh DRAFT slips</button><button class="p45-btn ok" id="p45Pub">Publish all DRAFT</button>
        <a class="p45-btn" href="${API}/reports/payroll-export?month=${esc(month)}&format=xlsx" target="_blank" rel="noopener">⬇️ Payroll export</a></div>
        <div style="font-size:12.5px">${s.totals ? `${s.totals.slips} slips · ${s.totals.published} published · net ${inr(s.totals.netRs)}` : ''}</div>
        <div class="p45-scroll" style="max-height:40vh"><table class="p45-t"><thead><tr><th>Employee</th><th>Status</th><th>Present / paid offs / late pen.</th><th>Payable</th><th>Base</th><th>Incentive</th><th>Advance</th><th>Net</th><th></th></tr></thead><tbody>
        ${(s.items || []).map((x) => `<tr><td>${esc(x.fullName)}<br><small>${esc(x.employeeCode)}</small></td><td>${esc(x.status)}</td><td>${x.presentDays} / ${x.paidOffs} / ${x.latePenaltyDays}</td><td>${x.payableDays}/${x.monthDays}</td><td>${inr(x.baseSalaryRs)}</td>
          <td>${x.status === 'DRAFT' ? `<input class="p45-in" style="width:80px" data-inc="${esc(x.slipId)}" value="${x.incentiveRs}">` : inr(x.incentiveRs)}</td><td>${x.status === 'DRAFT' ? `<input class="p45-in" style="width:80px" data-adv="${esc(x.slipId)}" value="${x.advanceDedRs}">` : inr(x.advanceDedRs)}</td>
          <td><b>${inr(x.netPayableRs)}</b></td><td>${x.status === 'DRAFT' ? `<button class="p45-btn" data-adj="${esc(x.slipId)}">Save</button> ` : ''}<a class="p45-btn" href="${API}/salary/slips/${encodeURIComponent(x.slipId)}/pdf" target="_blank" rel="noopener">PDF</a></td></tr>`).join('')}</tbody></table></div></div>
      <div class="p45-card p45-scroll" style="max-height:40vh"><div style="font-weight:900;margin-bottom:6px">Salary master</div><table class="p45-t"><thead><tr><th>Employee</th><th>Base</th><th>Petrol</th><th>PF/ESI</th><th>Mode</th><th>Effective</th><th></th></tr></thead><tbody>
        ${m.items.map((x) => `<tr><td>${esc(x.fullName)}<br><small>${esc(x.employeeCode)} · ${esc(x.branch)}</small></td><td>${inr(x.baseSalaryRs)}</td><td>${inr(x.petrolAllowanceRs)}</td><td>${inr(x.pfEsiDedRs)}</td><td>${esc(x.payMode)}</td><td>${esc(x.effectiveFrom)}</td>
          <td><button class="p45-btn" data-rev="${esc(x.employeeCode)}">Revise</button> <button class="p45-btn" data-hist="${esc(x.employeeCode)}">History</button></td></tr>`).join('')}</tbody></table></div>`;
    body().querySelector('#p45SYm').addEventListener('change', (e) => renderSalary(e.target.value));
    body().querySelector('#p45Gen').addEventListener('click', async () => { const x = await api('POST', '/salary/slips/generate', { yearMonth: month }); toast(x.ok ? `${x.drafted} draft slips ready (${x.skippedPublished} already published).` : x.error); renderSalary(month); });
    body().querySelector('#p45Pub').addEventListener('click', async () => { if (!window.confirm('Publish every DRAFT slip for ' + month + '? Published slips cannot be changed and become visible to staff.')) return; const x = await api('POST', '/salary/slips/publish', { yearMonth: month }); toast(x.ok ? `${x.published} published.` : x.error); renderSalary(month); });
    body().querySelectorAll('[data-adj]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.getAttribute('data-adj');
      const x = await api('PATCH', `/salary/slips/${encodeURIComponent(id)}`, { incentiveRs: Number(body().querySelector(`[data-inc="${CSS.escape(id)}"]`).value), advanceDedRs: Number(body().querySelector(`[data-adv="${CSS.escape(id)}"]`).value) });
      toast(x.ok ? 'Net ' + inr(x.netPayableRs) : x.error); renderSalary(month);
    }));
    body().querySelectorAll('[data-rev]').forEach((b) => b.addEventListener('click', async () => {
      const code = b.getAttribute('data-rev'); const cur = m.items.find((x) => x.employeeCode === code);
      const base = window.prompt(`New monthly base for ${cur.fullName} (current ${cur.baseSalaryRs})`, String(cur.baseSalaryRs)); if (base == null) return;
      const reason = window.prompt('Reason for the revision'); if (!reason) return;
      const x = await api('PUT', `/salary/master/${encodeURIComponent(code)}`, { baseSalaryRs: Number(base), petrolAllowanceRs: cur.petrolAllowanceRs, pfEsiDedRs: cur.pfEsiDedRs, payMode: cur.payMode, mediclaim: cur.mediclaim, effectiveFrom: todayIst(), reason });
      toast(x.ok ? 'Revised.' : x.error); renderSalary(month);
    }));
    body().querySelectorAll('[data-hist]').forEach((b) => b.addEventListener('click', async () => {
      const x = await api('GET', `/salary/revisions/${encodeURIComponent(b.getAttribute('data-hist'))}`);
      modal(`<div style="font-weight:900;margin-bottom:8px">Revision history — ${esc(b.getAttribute('data-hist'))}</div><div class="p45-card">${(x.items || []).map((r) => `<div style="font-size:13px;border-bottom:1px solid #f1f5f9;padding:4px 0">${esc(r.revisedAtIst)} · ${r.oldBaseSalaryRs == null ? '—' : inr(r.oldBaseSalaryRs)} → <b>${inr(r.newBaseSalaryRs)}</b> from ${esc(r.effectiveFrom)} · ${esc(r.reason)} <small>${esc(r.revisedBy)}</small></div>`).join('') || 'No revisions yet.'}</div>`);
    }));
  }

  // ---------------- Help desk ----------------
  async function renderHelpdesk(status) {
    const st = status || 'OPEN';
    const r = await api('GET', '/tickets' + q({ status: st }));
    const e = canEdit();
    body().innerHTML = `<div class="p45-row">${['OPEN', 'RESOLVED', 'CLOSED', 'ALL'].map((s) => `<button class="p45-tab ${s === st ? 'on' : ''}" data-hst="${s}">${s}</button>`).join('')}</div>
      <div class="p45-card">${(r.items || []).map((t) => `<details style="border-bottom:1px solid #f1f5f9;padding:6px 0"><summary><b>${esc(t.subject)}</b> · ${esc(t.category)} · ${esc(t.status)} — ${esc(t.fullName)} <small>${esc(t.employeeCode)} · ${esc(t.createdAtIst)}</small></summary>
        <div style="font-size:13px;margin:6px 0">${esc(t.description)}</div>${t.replies.map((x) => `<div style="font-size:12.5px"><b>${esc(x.role)}</b> ${esc(x.by)}: ${esc(x.text)}</div>`).join('')}
        ${t.category === 'PASSWORD_RESET' ? '<div style="font-size:12px;color:#475569">Issue a reset code from 👥 Employees → Reset code; this ticket resolves automatically.</div>' : ''}
        ${e ? `<div class="p45-row" style="margin-top:6px"><input class="p45-in" style="flex:1" data-rt="${esc(t.ticketId)}" placeholder="Reply"><select class="p45-in" data-rs="${esc(t.ticketId)}"><option value="">keep status</option><option>IN_PROGRESS</option><option>RESOLVED</option><option>CLOSED</option></select><button class="p45-btn pri" data-rgo="${esc(t.ticketId)}">Send</button></div>` : ''}</details>`).join('') || 'No tickets.'}</div>`;
    body().querySelectorAll('[data-hst]').forEach((b) => b.addEventListener('click', () => renderHelpdesk(b.getAttribute('data-hst'))));
    body().querySelectorAll('[data-rgo]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.getAttribute('data-rgo');
      const x = await api('POST', `/tickets/${encodeURIComponent(id)}/reply`, { text: body().querySelector(`[data-rt="${CSS.escape(id)}"]`).value, status: body().querySelector(`[data-rs="${CSS.escape(id)}"]`).value });
      if (!x.ok) toast(x.error); renderHelpdesk(st);
    }));
  }

  // ---------------- Reports ----------------
  function renderReports() {
    const t = todayIst();
    const reports = (S.me && S.me.reports) || [];
    body().innerHTML = `<div class="p45-card p45-row"><label>From <input class="p45-in" type="date" id="p45RFrom" value="${esc(t.slice(0, 8))}01"></label><label>To <input class="p45-in" type="date" id="p45RTo" value="${esc(t)}"></label>
        <select class="p45-in" id="p45RBr"><option value="">All branches</option>${S.branches.map((b) => `<option>${esc(b)}</option>`).join('')}</select>
        <span style="font-size:12px;color:#475569">Daily uses the From date · Payroll uses the From month</span></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px">${reports.map((r) => `<div class="p45-card"><div style="font-weight:900;margin-bottom:8px">${esc(r.title)}</div>
        <div class="p45-row">${['xlsx', 'csv', 'pdf'].map((f) => `<button class="p45-btn" data-rk="${esc(r.key)}" data-rf="${f}">${f === 'xlsx' ? 'Excel' : f.toUpperCase()}</button>`).join('')}<button class="p45-btn" data-rk="${esc(r.key)}" data-rf="json">Preview</button></div></div>`).join('')}</div>
      <div id="p45RPrev"></div>`;
    body().querySelectorAll('[data-rk]').forEach((b) => b.addEventListener('click', async () => {
      const key = b.getAttribute('data-rk'); const fmt = b.getAttribute('data-rf');
      const from = body().querySelector('#p45RFrom').value; const to = body().querySelector('#p45RTo').value;
      const params = key === 'payroll-export' ? { month: from.slice(0, 7), branch: body().querySelector('#p45RBr').value } : { from, to: key === 'daily-attendance' ? from : to, branch: body().querySelector('#p45RBr').value };
      const url = `${API}/reports/${key}${q(Object.assign(params, { format: fmt }))}`;
      if (fmt !== 'json') { window.open(url, '_blank', 'noopener'); return; }
      const x = await api('GET', `/reports/${key}${q(Object.assign(params, { format: 'json' }))}`);
      body().querySelector('#p45RPrev').innerHTML = x.ok ? `<div class="p45-card p45-scroll"><b>${esc(x.title)}</b> · ${esc(x.subtitle)} · ${x.total} rows<table class="p45-t"><thead><tr>${x.columns.map((c) => `<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>${x.rows.slice(0, 300).map((r) => `<tr>${x.columns.map((c) => `<td>${esc(r[c.key])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<div class="p45-card">${esc(x.error)}</div>`;
    }));
  }

  // ---------------- Guide ----------------
  async function openGuide() {
    const g = await api('GET', '/guide');
    if (!g.ok) { toast(g.error); return; }
    const m = modal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><div style="font-weight:900;font-size:16px">🎬 Samyak Pulse — Guided Walkthrough</div><a class="p45-btn pri" href="${g.rolePdfUrl}" target="_blank" rel="noopener">📄 1-page Role PDF</a></div>
      <div class="p45-card"><video src="${esc(g.videoUrl)}" controls playsinline style="width:100%;max-height:46vh;border-radius:10px;background:#000"></video><div style="font-size:12px;color:#475569;margin-top:4px">${esc(g.videoNote)}</div></div>
      <div class="p45-card">${g.walkthrough.map((s, i) => `<div style="display:flex;gap:10px;padding:6px 0;border-bottom:1px solid #f1f5f9"><b style="min-width:22px">${i + 1}.</b><div><b>${esc(s.title)}</b> <button class="p45-btn" data-gtab="${esc(s.tab)}">Open</button><div style="font-size:13px;color:#334155">${esc(s.text)}</div></div></div>`).join('')}</div>`);
    m.querySelectorAll('[data-gtab]').forEach((b) => b.addEventListener('click', () => { S.tab = b.getAttribute('data-gtab'); m.remove(); render(); }));
  }

  function modal(inner) {
    const wrap = document.createElement('div');
    wrap.className = 'p45-modal';
    wrap.innerHTML = `<div class="p45"><div style="text-align:right"><button class="p45-btn" data-x>✕ Close</button></div>${inner}</div>`;
    wrap.addEventListener('click', (e) => { if (e.target === wrap || e.target.hasAttribute('data-x')) wrap.remove(); });
    document.body.appendChild(wrap);
    return wrap;
  }

  // ---------------- Mount + legacy launcher routing ----------------
  window.mountSamyakPulseCockpitV12145 = async function (hostId, opts) {
    css();
    S.host = typeof hostId === 'string' ? document.getElementById(hostId) : hostId;
    if (!S.host) return false;
    S.host.innerHTML = '<div class="p45">Loading Samyak Pulse…</div>';
    const me = await api('GET', '/me');
    if (!me.ok) {
      S.host.innerHTML = `<div class="p45"><div class="p45-card"><b>Samyak Pulse</b><div style="font-size:13px;margin:6px 0">${me.httpStatus === 403 ? 'The HR cockpit is for HR / Admin roles.' : esc(me.error || 'Not available.')} Your own attendance, leave and slips are in the Employee Self-Service app.</div>
        <a class="p45-btn pri" href="/pulse/ess" target="_blank" rel="noopener">Open Samyak Pulse ESS</a>${opts && opts.legacy ? ' <button class="p45-btn" id="p45Legacy">Older Pulse screen</button>' : ''}</div></div>`;
      const lg = S.host.querySelector('#p45Legacy'); if (lg) lg.addEventListener('click', () => opts.legacy());
      return false;
    }
    S.me = me;
    S.tab = (opts && opts.initialTab) || 'dashboard';
    render();
    return true;
  };

  let legacyOpener = typeof window.openSamyakPulseAttendanceV1048 === 'function' ? window.openSamyakPulseAttendanceV1048 : null;
  function openV12145() {
    css();
    const m = modal('<div id="smyk12145PulseHost"></div>');
    window.mountSamyakPulseCockpitV12145(m.querySelector('#smyk12145PulseHost'), { legacy: legacyOpener ? () => { m.remove(); legacyOpener(); } : null });
  }
  try {
    Object.defineProperty(window, 'openSamyakPulseAttendanceV1048', { configurable: true, get() { return openV12145; }, set(fn) { if (typeof fn === 'function' && fn !== openV12145) legacyOpener = fn; } });
  } catch (_e) { window.openSamyakPulseAttendanceV1048 = openV12145; }
  window.openSamyakPulseCockpitV12145 = openV12145;
})();
