/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.45 — Samyak Pulse ESS (Employee Self-Service), served at /pulse/ess (Gate 162)
 * First login: Employee Code + DOB → mandatory new password (DOB is never a password).
 * Punch In / Out: live front-camera selfie + GPS; the server decides the time, the geofence and the sequence.
 * Own record only: attendance, calendar (P / A / WO / H / L / HD / PND), leave, regularization,
 * published salary slips (hidden for accounts the server marks salary-restricted), HR help desk.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk12145Ess) return;
  window.__smyk12145Ess = true;

  const API = '/api/v12145/pulse/ess';
  const S = { me: null, tab: 'home', month: '', authView: 'login' };
  const root = () => document.getElementById('pulseEssRoot');
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
  const BADGE = { P: ['#16a34a', 'Present'], A: ['#dc2626', 'Absent'], WO: ['#64748b', 'Weekly off'], H: ['#7c3aed', 'Holiday'], L: ['#2563eb', 'Leave'], HD: ['#d97706', 'Half day'], WFH: ['#0891b2', 'Work from home'], PND: ['#ea580c', 'Pending'] };

  async function api(method, path, body) {
    try {
      const r = await fetch(API + path, { method, credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'pulse-ess' }, body: body ? JSON.stringify(body) : undefined });
      let d = null;
      try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: 'HTTP ' + r.status });
    } catch (_e) { return { ok: false, httpStatus: 0, error: 'Network error — check your internet and retry.' }; }
  }

  function css() {
    if (document.getElementById('pulseEssCss')) return;
    const st = document.createElement('style');
    st.id = 'pulseEssCss';
    st.textContent = `
      body{margin:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#0f172a}
      #pulseEssRoot{max-width:560px;margin:0 auto;padding:12px 12px 90px}
      .pe-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px;margin-bottom:12px;box-shadow:0 1px 2px rgba(15,23,42,.04)}
      .pe-h{font-weight:900;font-size:18px;margin:0 0 6px}.pe-sub{color:#475569;font-size:13px;line-height:1.45}
      .pe-in{width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:12px;font-size:16px;margin:6px 0 10px;background:#fff}
      .pe-btn{width:100%;padding:13px;border-radius:12px;border:0;background:#0f172a;color:#fff;font-weight:800;font-size:15px;cursor:pointer}
      .pe-btn.alt{background:#fff;color:#0f172a;border:1px solid #cbd5e1}.pe-btn.green{background:#16a34a}.pe-btn.red{background:#dc2626}
      .pe-btn:disabled{opacity:.55}
      .pe-link{background:none;border:0;color:#2563eb;font-weight:700;padding:8px 0;cursor:pointer;font-size:14px}
      .pe-err{color:#b91c1c;font-weight:700;font-size:13px;min-height:18px}.pe-ok{color:#15803d;font-weight:700;font-size:13px}
      .pe-nav{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #e2e8f0;display:flex;overflow-x:auto;padding:6px 4px calc(6px + env(safe-area-inset-bottom))}
      .pe-nav button{flex:1 0 auto;min-width:64px;border:0;background:none;font-size:11px;font-weight:700;color:#64748b;padding:6px 4px;cursor:pointer}
      .pe-nav button.on{color:#0f172a}.pe-nav span{display:block;font-size:19px}
      .pe-row{display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #f1f5f9;font-size:14px}
      .pe-badge{display:inline-block;min-width:30px;text-align:center;border-radius:8px;color:#fff;font-weight:800;font-size:11px;padding:2px 6px}
      .pe-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.pe-cal div{border-radius:8px;text-align:center;padding:6px 0;font-size:12px;background:#f8fafc}
      .pe-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .pe-cam{position:fixed;inset:0;background:#000;z-index:50;display:flex;flex-direction:column}
      .pe-cam video{flex:1;object-fit:cover;width:100%;transform:scaleX(-1)}.pe-cam .bar{padding:14px;display:flex;gap:10px;background:#0f172a}
      .pe-side{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px}.pe-side>div{background:#f8fafc;border-radius:10px;padding:8px}
      label{font-size:13px;font-weight:700;color:#334155}`;
    document.head.appendChild(st);
  }

  // ---------------- Auth screens ----------------
  function renderAuth(msg) {
    const v = S.authView;
    const title = { login: 'Log in', first: 'First-time login', reset: 'Reset with HR code', forgot: 'Forgot password' }[v];
    const fields = {
      login: '<label>Employee Code</label><input class="pe-in" id="peCode" autocomplete="username" placeholder="SMYK00123" autocapitalize="characters"><label>Password</label><input class="pe-in" id="pePw" type="password" autocomplete="current-password">',
      first: '<label>Employee Code</label><input class="pe-in" id="peCode" placeholder="SMYK00123" autocapitalize="characters"><label>Date of birth</label><input class="pe-in" id="peDob" type="date"><div class="pe-sub">Your date of birth is used only once to verify you. You will set your own password next.</div>',
      reset: '<label>Employee Code</label><input class="pe-in" id="peCode" placeholder="SMYK00123" autocapitalize="characters"><label>Reset code from HR</label><input class="pe-in" id="peReset" autocapitalize="characters" placeholder="8 characters">',
      forgot: '<label>Employee Code</label><input class="pe-in" id="peCode" placeholder="SMYK00123" autocapitalize="characters"><div class="pe-sub">HR (Rakesh) gets a request and gives you a one-time reset code.</div>'
    }[v];
    root().innerHTML = `
      <div class="pe-card" style="margin-top:24px;text-align:center"><div style="font-size:34px">📍</div><div class="pe-h">Samyak Pulse</div><div class="pe-sub">Employee Self-Service — attendance, leave, slips &amp; HR help</div></div>
      <div class="pe-card"><div class="pe-h">${esc(title)}</div>${fields}
        <div class="pe-err" id="peErr">${esc(msg || '')}</div>
        <button class="pe-btn" id="peGo">${v === 'forgot' ? 'Send request to HR' : 'Continue'}</button>
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;margin-top:8px">
          ${v !== 'login' ? '<button class="pe-link" data-av="login">Log in with password</button>' : '<button class="pe-link" data-av="first">First-time login</button>'}
          ${v !== 'forgot' ? '<button class="pe-link" data-av="forgot">Forgot password?</button>' : ''}
          ${v !== 'reset' ? '<button class="pe-link" data-av="reset">I have a reset code</button>' : ''}
        </div></div>`;
    root().querySelectorAll('[data-av]').forEach((b) => b.addEventListener('click', () => { S.authView = b.getAttribute('data-av'); renderAuth(''); }));
    document.getElementById('peGo').addEventListener('click', submitAuth);
  }
  async function submitAuth() {
    const btn = document.getElementById('peGo');
    const err = document.getElementById('peErr');
    const code = (document.getElementById('peCode').value || '').trim().toUpperCase();
    btn.disabled = true; err.textContent = '';
    let r;
    if (S.authView === 'login') r = await api('POST', '/login', { employeeCode: code, password: document.getElementById('pePw').value });
    else if (S.authView === 'first') r = await api('POST', '/first-login', { employeeCode: code, dob: document.getElementById('peDob').value });
    else if (S.authView === 'reset') r = await api('POST', '/reset', { employeeCode: code, resetCode: document.getElementById('peReset').value });
    else r = await api('POST', '/forgot', { employeeCode: code });
    btn.disabled = false;
    if (S.authView === 'forgot') { err.className = 'pe-ok'; err.textContent = r.message || r.error || ''; return; }
    if (!r.ok) { err.textContent = r.error || 'Could not continue.'; return; }
    if (r.mustChangePassword) return renderChangePassword(true, r.fullName);
    return boot();
  }
  function renderChangePassword(mandatory, name) {
    root().innerHTML = `<div class="pe-card" style="margin-top:24px"><div class="pe-h">${mandatory ? 'Set your password' : 'Change password'}</div>
      <div class="pe-sub">${name ? 'Welcome, ' + esc(name) + '. ' : ''}${mandatory ? 'This is required before you can use Samyak Pulse.' : ''} Use 8+ characters with letters and numbers. Not your date of birth or employee code.</div>
      ${mandatory ? '' : '<label>Current password</label><input class="pe-in" id="peCur" type="password" autocomplete="current-password">'}
      <label>New password</label><input class="pe-in" id="peNew" type="password" autocomplete="new-password">
      <label>Repeat new password</label><input class="pe-in" id="peNew2" type="password" autocomplete="new-password">
      <div class="pe-err" id="peErr"></div><button class="pe-btn" id="peSave">Save password</button>
      ${mandatory ? '<button class="pe-link" id="peOut">Log out</button>' : '<button class="pe-link" id="peBack">Back</button>'}</div>`;
    document.getElementById('peSave').addEventListener('click', async () => {
      const a = document.getElementById('peNew').value; const b = document.getElementById('peNew2').value;
      const err = document.getElementById('peErr');
      if (a !== b) { err.textContent = 'The two passwords do not match.'; return; }
      const cur = document.getElementById('peCur');
      const r = await api('POST', '/change-password', { newPassword: a, currentPassword: cur ? cur.value : undefined });
      if (!r.ok) { err.textContent = r.error || 'Could not save.'; return; }
      boot();
    });
    const out = document.getElementById('peOut'); if (out) out.addEventListener('click', logout);
    const back = document.getElementById('peBack'); if (back) back.addEventListener('click', () => render());
  }
  async function logout() { await api('POST', '/logout', {}); S.me = null; S.authView = 'login'; renderAuth(''); }

  // ---------------- Shell ----------------
  function tabs() {
    const t = [['home', '🏠', 'Home'], ['attendance', '🗓', 'History'], ['calendar', '📅', 'Calendar'], ['leave', '🌴', 'Leave'], ['reg', '✏️', 'Regularize']];
    if (S.me && S.me.features && S.me.features.slips) t.push(['slips', '💰', 'Slips']);
    if (S.duty && S.duty.any) t.splice(1, 0, ['duty', '🧭', 'Duty']); // v12.1.71: only for multi-branch employees
    t.push(['help', '💬', 'HR Help']);
    return t;
  }
  function nav() { return `<div class="pe-nav">${tabs().map(([k, ic, l]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}"><span>${ic}</span>${l}</button>`).join('')}</div>`; }
  function frame(body) {
    root().innerHTML = body + nav();
    root().querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { S.tab = b.getAttribute('data-tab'); render(); }));
  }
  async function boot() {
    const r = await api('GET', '/me');
    if (r.httpStatus === 401) { renderAuth(''); return; }
    if (r.code === 'PASSWORD_CHANGE_REQUIRED') { renderChangePassword(true); return; }
    if (!r.ok) { renderAuth(r.error || ''); return; }
    S.me = r;
    await loadDutyV12171();
    render();
  }
  // v12.1.71 (Gate 190): multi-branch duty slots — today's slots on Home + a Duty tab; silent for single-shift staff
  async function loadDutyV12171() {
    try {
      const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
      const r = await fetch('/api/v12171/pulse/ess/my-slots?from=' + today.slice(0, 8) + '01&to=' + today, { credentials: 'same-origin', cache: 'no-store', headers: { 'X-Requested-With': 'pulse-ess' } });
      const d = r.ok ? await r.json() : null;
      S.duty = d && d.ok ? { any: Boolean((d.slots || []).length || (d.upcoming || []).length), today, data: d } : { any: false };
    } catch (_e) { S.duty = { any: false }; }
  }
  const hmV12171 = (m) => (m == null || !isFinite(m)) ? '—' : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m) % 60).padStart(2, '0');
  const DUTY_BADGE_V12171 = { PRESENT: '#16a34a', LATE: '#f59e0b', EARLY_EXIT: '#0ea5e9', SHORT_HOURS: '#d97706', MISSING_IN: '#ea580c', MISSING_OUT: '#ea580c', ABSENT: '#dc2626', PENDING: '#64748b', IN_PROGRESS: '#2563eb' };
  function dutySlotLineV12171(x) {
    return `<div class="pe-row"><span>🏢 ${esc(x.branch)} · ${hmV12171(x.startMin)}–${hmV12171(x.endMin)}</span><span class="pe-sub">${hmV12171(x.firstInMin)} → ${hmV12171(x.lastOutMin)} <span class="pe-badge" style="background:${DUTY_BADGE_V12171[x.status] || '#64748b'}">${esc(x.status)}</span></span></div>`;
  }
  function dutyTodayCardV12171() {
    if (!S.duty || !S.duty.any) return '';
    const rows = (S.duty.data.slots || []).filter((x) => x.date === S.duty.today);
    if (!rows.length) return '';
    const done = rows.filter((x) => /^(PRESENT|LATE|EARLY_EXIT|SHORT_HOURS)$/.test(x.status)).length;
    return `<div class="pe-card"><div class="pe-h" style="font-size:15px">🧭 Today's duty slots · ${done}/${rows.length} completed</div>${rows.map(dutySlotLineV12171).join('')}
      <div class="pe-sub" style="margin-top:6px">Punch IN when you reach each branch and OUT when you leave it. Travel between branches is not work time unless HR approves it.</div></div>`;
  }
  async function renderDutyV12171() {
    await loadDutyV12171();
    const d = (S.duty && S.duty.data) || {};
    const byDate = {};
    (d.slots || []).forEach((x) => { (byDate[x.date] = byDate[x.date] || []).push(x); });
    const days = (d.days || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    const m = d.monthly;
    frame(`<div class="pe-card"><div class="pe-h">My multi-branch duty</div><div class="pe-sub">${esc(d.from || '')} → ${esc(d.to || '')}</div>
      ${m ? `<div class="pe-grid2" style="margin-top:8px"><div class="pe-sub">Worked<br><b>${(m.actualMinutes / 60).toFixed(1)} h</b> of ${(m.scheduledMinutes / 60).toFixed(1)} h</div><div class="pe-sub">Late / OT<br><b>${m.lateMinutes} min · ${(m.overtimeMinutes / 60).toFixed(1)} h</b></div></div>` : ''}</div>
      ${(d.upcoming || []).length ? `<div class="pe-card"><div class="pe-h" style="font-size:15px">Upcoming (next 14 days)</div>${d.upcoming.map((x) => `<div class="pe-row"><span>${esc(x.dutyDate)}</span><span class="pe-sub">🏢 ${esc(x.branch)} · ${hmV12171(x.startMin)}–${hmV12171(x.endMin)}</span></div>`).join('')}</div>` : ''}
      ${days.map((day) => `<div class="pe-card"><div class="pe-row"><b>${esc(day.date)}</b><span class="pe-sub">${(day.actualMinutes / 60).toFixed(2)} h / ${(day.scheduledMinutes / 60).toFixed(2)} h${day.missingPunches ? ' · ⚠ ' + day.missingPunches + ' missing' : ''}</span></div>${(byDate[day.date] || []).map(dutySlotLineV12171).join('')}</div>`).join('') || '<div class="pe-card pe-sub">No duty slots this month.</div>'}`);
  }
  function render() {
    if (!S.me) return boot();
    const fn = { home: renderHome, attendance: renderAttendance, calendar: renderCalendar, leave: renderLeave, reg: renderReg, duty: renderDutyV12171, slips: renderSlips, help: renderHelp }[S.tab] || renderHome;
    fn();
  }

  // ---------------- Home + punch ----------------
  function renderHome() {
    const m = S.me; const p = m.profile; const t = m.today || {};
    const next = t.nextPunch || 'IN';
    const badge = t.code && BADGE[t.code] ? `<span class="pe-badge" style="background:${BADGE[t.code][0]}">${t.code}</span>` : '<span class="pe-sub">—</span>';
    frame(`
      <div class="pe-card"><div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div><div class="pe-h">${esc(p.fullName)}</div><div class="pe-sub">${esc(p.employeeCode)} · ${esc(p.role || '')}<br>🏢 ${esc(p.branch || 'Branch not set')}${m.shift ? `<br>⏰ ${esc(m.shift.start)}–${esc(m.shift.end)}${m.shift.overnight ? ' (overnight)' : ''}` : '<br>⏰ Shift not assigned'}</div></div>
        <button class="pe-link" id="peMenu">⚙️</button></div></div>
      <div class="pe-card" style="text-align:center"><div class="pe-sub">Server time ${esc(m.serverTimeIst)} · Work date ${esc(t.workDate || '')}</div>
        <button class="pe-btn ${next === 'IN' ? 'green' : 'red'}" id="pePunch" style="margin-top:10px;font-size:18px;padding:18px">${next === 'IN' ? '📸 Punch IN' : '📸 Punch OUT'}</button>
        <div class="pe-sub" style="margin-top:8px">Needs a live selfie and your location inside ${m.geofences.length ? esc(m.geofences.map((g) => g.branch + ' (' + g.radiusM + ' m)').join(', ')) : 'your branch geofence (not configured yet — tell HR)'}.</div>
        <div class="pe-err" id="pePunchMsg"></div></div>
      ${dutyTodayCardV12171()}
      <div class="pe-card"><div class="pe-h" style="font-size:15px">Today's attendance ${badge}</div>
        <div class="pe-grid2"><div class="pe-sub">First IN<br><b>${esc(t.firstIn || '—')}</b></div><div class="pe-sub">Last OUT<br><b>${esc(t.lastOut || '—')}</b></div></div>
        ${(t.punches || []).map((x) => `<div class="pe-row"><span>${x.type === 'IN' ? '🟢' : '🔴'} ${esc(x.type)}</span><span>${esc(x.at)}${x.source !== 'ESS' ? ' · ' + esc(x.source) : ''}</span></div>`).join('') || '<div class="pe-sub">No punches yet today.</div>'}
        ${t.late ? '<div class="pe-err">Marked late today.</div>' : ''}</div>
      <div class="pe-card"><div class="pe-h" style="font-size:15px">Quick actions</div><div class="pe-grid2">
        <button class="pe-btn alt" data-go="leave">🌴 Apply leave</button><button class="pe-btn alt" data-go="reg">✏️ Fix a punch</button>
        <button class="pe-btn alt" data-go="calendar">📅 My month</button><button class="pe-btn alt" data-go="help">💬 Ask HR${m.pending && m.pending.tickets ? ' (' + m.pending.tickets + ')' : ''}</button></div>
        <div class="pe-sub" style="margin-top:8px">Pending: ${Number((m.pending || {}).leaves || 0)} leave · ${Number((m.pending || {}).regs || 0)} regularization</div></div>`);
    document.getElementById('pePunch').addEventListener('click', () => startPunch(next));
    root().querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { S.tab = b.getAttribute('data-go'); render(); }));
    document.getElementById('peMenu').addEventListener('click', () => {
      const c = window.prompt('Type 1 to change password, 2 to log out');
      if (c === '1') renderChangePassword(false); else if (c === '2') logout();
    });
  }
  function getGps() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) return resolve({ error: 'This browser has no location support.' });
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracyM: Math.round(pos.coords.accuracy || 9999), mockLocation: Boolean(pos.coords && pos.coords.mocked) }),
        (e) => resolve({ error: e && e.code === 1 ? 'Location permission denied. Allow location for this site and retry.' : 'Could not get your location. Move near a window and retry.' }),
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
    });
  }
  async function startPunch(type) {
    const msg = document.getElementById('pePunchMsg');
    msg.className = 'pe-err'; msg.textContent = 'Getting your location…';
    const gpsP = getGps();
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 960 } }, audio: false }); } catch (_e) {
      msg.textContent = 'Camera permission is needed for the selfie. Allow camera access and retry.'; return;
    }
    const cam = document.createElement('div');
    cam.className = 'pe-cam';
    cam.innerHTML = `<video autoplay playsinline muted></video><div class="bar"><button class="pe-btn alt" id="peCamX">Cancel</button><button class="pe-btn ${type === 'IN' ? 'green' : 'red'}" id="peCamGo">Capture &amp; Punch ${type}</button></div>`;
    document.body.appendChild(cam);
    const video = cam.querySelector('video');
    video.srcObject = stream;
    const stop = () => { stream.getTracks().forEach((t) => t.stop()); cam.remove(); };
    cam.querySelector('#peCamX').addEventListener('click', () => { stop(); msg.textContent = ''; });
    cam.querySelector('#peCamGo').addEventListener('click', async () => {
      const w = video.videoWidth || 720; const h = video.videoHeight || 960;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(video, 0, 0, w, h);
      const selfie = c.toDataURL('image/jpeg', 0.82);
      stop();
      msg.textContent = 'Checking location…';
      const gps = await gpsP;
      if (gps.error) { msg.textContent = gps.error; }
      msg.textContent = 'Sending punch…';
      const r = await api('POST', '/punch', Object.assign({ type, selfie, clientTs: new Date().toISOString(), platform: navigator.platform || '' }, gps.error ? {} : gps));
      if (r.ok) { msg.className = 'pe-ok'; msg.textContent = r.message; setTimeout(boot, 1200); } else { msg.className = 'pe-err'; msg.textContent = r.error || 'Punch failed.'; }
    });
  }

  // ---------------- History / calendar ----------------
  async function renderAttendance() {
    frame('<div class="pe-card">Loading…</div>');
    const r = await api('GET', '/attendance');
    if (!r.ok) return frame(`<div class="pe-card pe-err">${esc(r.error)}</div>`);
    frame(`<div class="pe-card"><div class="pe-h">Attendance history</div><div class="pe-sub">${esc(r.from)} → ${esc(r.to)}</div>
      ${r.days.map((d) => `<div class="pe-row"><span>${esc(d.date)} ${d.code && BADGE[d.code] ? `<span class="pe-badge" style="background:${BADGE[d.code][0]}">${d.code}</span>` : ''}${d.late ? ' <span class="pe-badge" style="background:#f59e0b">LATE</span>' : ''}${d.missingPunch ? ' <span class="pe-badge" style="background:#ea580c">MISSING OUT</span>' : ''}</span>
        <span class="pe-sub">${esc(d.firstIn || '—')} → ${esc(d.lastOut || '—')} · ${(d.workedMin / 60).toFixed(1)} h</span></div>`).join('')}</div>`);
  }
  async function renderCalendar() {
    frame('<div class="pe-card">Loading…</div>');
    const r = await api('GET', '/calendar' + (S.month ? '?month=' + S.month : ''));
    if (!r.ok) return frame(`<div class="pe-card pe-err">${esc(r.error)}</div>`);
    const first = new Date(r.days[0].date + 'T00:00:00Z').getUTCDay();
    const [yy, mm] = r.month.split('-').map(Number);
    const prev = new Date(Date.UTC(yy, mm - 2, 1)).toISOString().slice(0, 7); const nxt = new Date(Date.UTC(yy, mm, 1)).toISOString().slice(0, 7);
    frame(`<div class="pe-card"><div style="display:flex;justify-content:space-between;align-items:center"><button class="pe-link" data-m="${prev}">◀</button><div class="pe-h">${esc(r.month)}${r.locked ? ' 🔒' : ''}</div><button class="pe-link" data-m="${nxt}">▶</button></div>
      <div class="pe-cal">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<div style="background:none;font-weight:800">${d}</div>`).join('')}${'<div style="background:none"></div>'.repeat(first)}
      ${r.days.map((d) => `<div style="${d.code && BADGE[d.code] ? `background:${BADGE[d.code][0]};color:#fff;font-weight:800` : ''}">${Number(d.date.slice(8))}<br><small>${esc(d.code || '')}</small></div>`).join('')}</div>
      <div class="pe-sub" style="margin-top:10px">${Object.entries(r.legend).map(([k, v]) => `<span class="pe-badge" style="background:${BADGE[k][0]}">${k}</span> ${esc(v)} (${r.summary[k] || 0})`).join(' &nbsp; ')}</div></div>`);
    root().querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { S.month = b.getAttribute('data-m'); renderCalendar(); }));
  }

  // ---------------- Leave ----------------
  function readFiles(input) {
    return Promise.all(Array.from(input.files || []).slice(0, 3).map((f) => new Promise((resolve) => {
      const fr = new FileReader(); fr.onload = () => resolve({ name: f.name, b64: fr.result }); fr.onerror = () => resolve(null); fr.readAsDataURL(f);
    }))).then((x) => x.filter(Boolean));
  }
  async function renderLeave() {
    frame('<div class="pe-card">Loading…</div>');
    const r = await api('GET', '/leaves');
    if (!r.ok) return frame(`<div class="pe-card pe-err">${esc(r.error)}</div>`);
    frame(`<div class="pe-card"><div class="pe-h">Leave balance ${esc(r.year)}</div><div class="pe-grid2">
      ${r.balances.map((b) => `<div class="pe-sub" style="background:#f8fafc;border-radius:10px;padding:8px"><b>${esc(b.type)}</b><br>${b.available == null ? esc(b.note) : `${b.available} available<br><small>${b.used} used · ${b.pending} pending of ${b.entitled}</small>`}</div>`).join('')}</div></div>
      <div class="pe-card"><div class="pe-h">Apply for leave</div>
        <label>Type</label><select class="pe-in" id="plType"><option value="CL">Casual (CL)</option><option value="SL">Sick (SL)</option><option value="EL">Earned (EL)</option><option value="CO">Comp-off (CO)</option><option value="LWP">Leave without pay (LWP)</option><option value="WFH">Work from home (half pay, Rakesh / CMD approve)</option></select>
        <div class="pe-grid2"><div><label>From</label><input class="pe-in" id="plFrom" type="date"></div><div><label>To</label><input class="pe-in" id="plTo" type="date"></div></div>
        <label><input type="checkbox" id="plHalf"> Half day (single date)</label>
        <label style="display:block;margin-top:8px">Reason</label><textarea class="pe-in" id="plReason" rows="2"></textarea>
        <label>Attachments (optional, up to 3 — JPG / PNG / PDF, 8 KB–3 MB)</label><input class="pe-in" id="plFiles" type="file" accept="image/jpeg,image/png,application/pdf" multiple>
        <div class="pe-err" id="plErr"></div><button class="pe-btn" id="plGo">Submit leave</button></div>
      <div class="pe-card"><div class="pe-h">My leave requests</div>${r.leaves.map((l) => `<div class="pe-row"><span><b>${esc(l.type)}</b> ${esc(l.from)}${l.to !== l.from ? ' → ' + esc(l.to) : ''} · ${l.days}d${l.attachments ? ' · 📎' + l.attachments : ''}<br><small class="pe-sub">${esc(l.reason)}${l.note ? ' — HR: ' + esc(l.note) : ''}</small></span>
        <span>${esc(l.status)}${l.status === 'PENDING' ? `<br><button class="pe-link" data-cancel="${esc(l.leaveId)}">Cancel</button>` : ''}</span></div>`).join('') || '<div class="pe-sub">No leave requests yet.</div>'}</div>`);
    document.getElementById('plGo').addEventListener('click', async () => {
      const files = await readFiles(document.getElementById('plFiles'));
      const res = await api('POST', '/leaves', { leaveType: document.getElementById('plType').value, fromDate: document.getElementById('plFrom').value, toDate: document.getElementById('plTo').value || document.getElementById('plFrom').value, halfDay: document.getElementById('plHalf').checked, reason: document.getElementById('plReason').value, attachments: files });
      if (!res.ok) { document.getElementById('plErr').textContent = res.error; return; }
      renderLeave();
    });
    root().querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', async () => { if (!window.confirm('Cancel this leave request?')) return; await api('POST', '/leaves/' + encodeURIComponent(b.getAttribute('data-cancel')) + '/cancel', {}); renderLeave(); }));
  }

  // ---------------- Regularization ----------------
  async function renderReg() {
    frame('<div class="pe-card">Loading…</div>');
    const r = await api('GET', '/regularizations');
    if (!r.ok) return frame(`<div class="pe-card pe-err">${esc(r.error)}</div>`);
    frame(`<div class="pe-card"><div class="pe-h">Fix a punch (regularization)</div><div class="pe-sub">Your original punches are never deleted — HR sees original and requested times side by side.</div>
        <label>Date</label><input class="pe-in" id="prDate" type="date">
        <div class="pe-grid2"><div><label>Correct IN</label><input class="pe-in" id="prIn" type="time"></div><div><label>Correct OUT</label><input class="pe-in" id="prOut" type="time"></div></div>
        <label>Reason</label><textarea class="pe-in" id="prReason" rows="2"></textarea>
        <div class="pe-err" id="prErr"></div><button class="pe-btn" id="prGo">Send to HR</button></div>
      <div class="pe-card"><div class="pe-h">My requests</div>${r.items.map((g) => `<div style="border-bottom:1px solid #f1f5f9;padding:8px 0"><div class="pe-row" style="border:0;padding:0"><b>${esc(g.workDate)}</b><span>${esc(g.status)}</span></div>
        <div class="pe-side"><div><b>Original</b><br>${g.original.length ? g.original.map((p) => esc(p.type + ' ' + p.at)).join('<br>') : 'No punches'}</div><div><b>Requested</b><br>IN ${esc(g.requestedIn || '—')}<br>OUT ${esc(g.requestedOut || '—')}</div></div>
        <div class="pe-sub">${esc(g.reason)}${g.note ? ' — HR: ' + esc(g.note) : ''}</div></div>`).join('') || '<div class="pe-sub">No requests yet.</div>'}</div>`);
    document.getElementById('prGo').addEventListener('click', async () => {
      const res = await api('POST', '/regularizations', { workDate: document.getElementById('prDate').value, requestedIn: document.getElementById('prIn').value, requestedOut: document.getElementById('prOut').value, reason: document.getElementById('prReason').value });
      if (!res.ok) { document.getElementById('prErr').textContent = res.error; return; }
      renderReg();
    });
  }

  // ---------------- Slips ----------------
  async function renderSlips() {
    if (!(S.me.features && S.me.features.slips)) { S.tab = 'home'; return render(); }
    frame('<div class="pe-card">Loading…</div>');
    const r = await api('GET', '/slips');
    if (!r.ok) return frame(`<div class="pe-card pe-err">${esc(r.error)}</div>`);
    frame(`<div class="pe-card"><div class="pe-h">Salary slips</div><div class="pe-sub">Only slips published by HR appear here.</div>
      ${r.slips.map((s) => `<div class="pe-row"><span><b>${esc(s.yearMonth)}</b><br><small class="pe-sub">Published ${esc(s.publishedAtIst)}</small></span><span>${inr(s.netPayableRs)}<br><a class="pe-link" href="${API}/slips/${encodeURIComponent(s.slipId)}/pdf" target="_blank" rel="noopener">PDF</a></span></div>`).join('') || '<div class="pe-sub">No published slips yet.</div>'}</div>`);
  }

  // ---------------- HR Help desk ----------------
  async function renderHelp() {
    frame('<div class="pe-card">Loading…</div>');
    const r = await api('GET', '/tickets');
    if (!r.ok) return frame(`<div class="pe-card pe-err">${esc(r.error)}</div>`);
    const cats = ['ATTENDANCE', 'LEAVE', 'DOCUMENTS', 'OTHER'].concat(S.me.features && S.me.features.slips ? ['SALARY'] : []);
    frame(`<div class="pe-card"><div class="pe-h">Ask HR</div>
        <label>Topic</label><select class="pe-in" id="ptCat">${cats.map((c) => `<option>${c}</option>`).join('')}</select>
        <label>Subject</label><input class="pe-in" id="ptSub"><label>Details</label><textarea class="pe-in" id="ptDesc" rows="3"></textarea>
        <div class="pe-err" id="ptErr"></div><button class="pe-btn" id="ptGo">Create ticket</button></div>
      <div class="pe-card"><div class="pe-h">My tickets</div>${r.items.map((t) => `<details style="border-bottom:1px solid #f1f5f9;padding:8px 0"><summary><b>${esc(t.subject)}</b> · ${esc(t.status)} <small class="pe-sub">${esc(t.ticketId)}</small></summary>
        <div class="pe-sub">${esc(t.description)}</div>${t.replies.map((x) => `<div class="pe-sub" style="margin-top:6px"><b>${x.role === 'HR' ? 'HR' : 'You'}:</b> ${esc(x.text)}</div>`).join('')}
        ${t.status !== 'CLOSED' ? `<input class="pe-in" data-reply-in="${esc(t.ticketId)}" placeholder="Reply…"><button class="pe-btn alt" data-reply="${esc(t.ticketId)}">Send</button>` : ''}</details>`).join('') || '<div class="pe-sub">No tickets yet.</div>'}</div>`);
    document.getElementById('ptGo').addEventListener('click', async () => {
      const res = await api('POST', '/tickets', { category: document.getElementById('ptCat').value, subject: document.getElementById('ptSub').value, description: document.getElementById('ptDesc').value });
      if (!res.ok) { document.getElementById('ptErr').textContent = res.error; return; }
      renderHelp();
    });
    root().querySelectorAll('[data-reply]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.getAttribute('data-reply');
      const inp = root().querySelector(`[data-reply-in="${CSS.escape(id)}"]`);
      await api('POST', '/tickets/' + encodeURIComponent(id) + '/reply', { text: inp.value }); renderHelp();
    }));
  }

  function start() { css(); boot(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
