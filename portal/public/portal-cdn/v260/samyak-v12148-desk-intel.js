/* v12.1.48 (Gate 166) — Student Satisfaction Pulse · 4-Desk Team Quality · Personal Coach ·
 * Brand-Owned Hub Expenses Matrix · Portal-Native Forms #4–#9 & Certificate Intake.
 * Rendering only: every rule, scope and 403 is enforced by /api/v12148/* on the server. */
(function () {
  'use strict';
  if (window.__smykV12148Loaded) return;
  window.__smykV12148Loaded = true;
  const nativeFetch = window.fetch.bind(window);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
  async function api(method, url, body) {
    try {
      const r = await nativeFetch(url, { method, credentials: 'include', cache: 'no-store',
        headers: Object.assign({ 'Content-Type': 'application/json' }, window.__smykViewAsEmail ? { 'X-Samyak-User': window.__smykViewAsEmail } : {}),
        body: body ? JSON.stringify(body) : undefined });
      let d = null; try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: `HTTP ${r.status}` });
    } catch (_e) { return { ok: false, httpStatus: 0, error: 'Network error' }; }
  }
  const S = { me: null, tab: '', pulse: { persona: 'ALL', flag: '', page: 1, q: '' }, month: '', team: 'FEEDBACK', certStatus: 'ALL' };

  const css = `
#s48Drawer{position:fixed;top:0;right:0;bottom:0;width:min(1060px,100vw);z-index:99991;background:#f8fafc;box-shadow:-10px 0 30px rgba(0,0,0,.25);display:flex;flex-direction:column;font:13px system-ui;color:#0f172a}
#s48Drawer header{display:flex;align-items:center;gap:8px;padding:10px 14px;background:#fff;border-bottom:1px solid #e2e8f0;flex-wrap:wrap}
#s48Drawer .tabs button{border:1px solid #e2e8f0;background:#fff;border-radius:999px;padding:6px 11px;margin:2px;cursor:pointer;font-weight:600}
#s48Drawer .tabs button.on{background:#0f172a;color:#fff;border-color:#0f172a}
#s48Body{overflow:auto;padding:12px 14px;flex:1}
.s48card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:10px}
.s48pill{display:inline-flex;gap:5px;align-items:center;border:1px solid #e2e8f0;border-radius:999px;padding:5px 10px;margin:3px;background:#fff;cursor:pointer;font-weight:600}
.s48pill.on{outline:2px solid #0f172a}
.s48tbl{width:100%;border-collapse:collapse;font-size:12.5px}.s48tbl th,.s48tbl td{border-bottom:1px solid #eef2f7;padding:6px;text-align:left;vertical-align:top}
.s48btn{border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:600}
.s48btn.pri{background:#0f172a;color:#fff;border-color:#0f172a}
.s48muted{color:#64748b;font-size:12px}
.s48strip{display:grid;grid-template-columns:repeat(5,minmax(150px,1fr));gap:8px;margin:0 0 12px}
.s48strip>div{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px}
.s48bar{height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden}.s48bar>i{display:block;height:100%;background:#059669}
.s48badge{display:inline-block;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:700;color:#fff;cursor:pointer;margin-left:4px}
.s48ring{width:78px;height:78px;border-radius:50%;display:grid;place-items:center;font:800 20px system-ui}
.s48grid td.PAID{background:#ecfdf5}.s48grid td.OVERDUE{background:#fef2f2}.s48grid td.PENDING{background:#fffbeb}.s48grid td.NOT_SET{background:#f8fafc;color:#94a3b8}
.s48form label{display:block;font-weight:600;margin:6px 0 2px}.s48form input,.s48form select,.s48form textarea{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:6px}
@media (max-width:820px){.s48strip{grid-template-columns:1fr 1fr}}
#s48Drawer.s48page{position:static;inset:auto;width:100%;max-width:100%;z-index:auto;box-shadow:none;background:transparent;min-width:0}
#s48Drawer.s48page>header{display:none}
#s48Drawer.s48page #s48Body{overflow:visible;padding:0}
.s48ask{position:fixed;inset:0;z-index:99996;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;padding:12vh 12px}
.s48ask>div{background:#fff;border-radius:12px;max-width:440px;width:100%;padding:16px;border:1px solid #e2e8f0;font:13px system-ui;color:#0f172a}
.s48toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99997;background:#0f172a;color:#fff;border-radius:10px;padding:9px 14px;font:600 13px system-ui}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  // ------------------------------------------------------------ helpers
  function personaBadge(p) { return p ? `<span class="s48badge" style="background:${esc(p.color || '#334155')}" title="${esc(p.label || '')}">${esc(p.icon || '')} ${esc(p.score != null ? p.score : '')}</span>` : ''; }
  function stars(n) { return n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '—'; }
  function stripHtml(s) {
    if (!s) return '<div class="s48muted">Pulse not available.</div>';
    const fb = s.lastFeedback;
    const fee = s.fee || {}; const b = s.batch || {};
    const bd = (s.breakdown || []).map(x => `${esc(x.label)} ${x.pts}/${x.max}`).join(' · ');
    return `<div class="s48strip" data-s48strip="${esc(s.enrollmentId)}">
      <div style="border-left:5px solid ${esc(s.persona.color)}"><div style="font-weight:800">${esc(s.persona.icon)} ${esc(s.persona.label)}</div>
        <div style="font:800 22px system-ui">${s.score}<span class="s48muted">/100</span></div><div class="s48muted">${bd}</div></div>
      <div><div style="font-weight:700">Last feedback</div>${fb ? `<div>${stars(fb.rating)}</div><div style="font-style:italic">“${esc(fb.quote || 'no note')}”</div><div class="s48muted">${esc(fb.by || '—')} · ${esc(fb.desk)} · ${esc(String(fb.at).slice(0, 10))} (${fb.daysAgo} d ago)</div>` : '<div style="color:#b45309;font-weight:700">Never called</div>'}</div>
      <div><div style="font-weight:700">Fees</div><div class="s48bar"><i style="width:${Math.min(100, fee.paidPct || 0)}%"></i></div>
        <div>${inr(fee.paidRs)} of ${inr(fee.netFeeRs)} (${fee.paidPct || 0}%)</div><div class="s48muted">Pending ${inr(fee.balanceRs)}${fee.overdueDays ? ` · ${fee.overdueDays} d overdue` : ''}${fee.nextPtpDate ? ` · next promise ${esc(fee.nextPtpDate)}` : ''}${fee.brokenPtp ? ` · ${fee.brokenPtp} broken promise(s)` : ''}</div></div>
      <div><div style="font-weight:700">Batch</div><div>${b.trainerAssigned ? '👩‍🏫 ' + esc(b.trainer) : '<span style="color:#dc2626">No trainer assigned</span>'}</div>
        <div class="s48muted">${b.attendancePct == null ? 'Attendance: no feed yet' : `Attendance ${b.attendancePct}%`}${b.absentFlag ? ' · <b style="color:#dc2626">absence noted</b>' : ''}</div></div>
      <div><div style="font-weight:700">Open issues</div>${(s.issues || []).length ? s.issues.map(i => `<div><a href="#" data-s48jump='${esc(JSON.stringify(i.jump))}'>${esc(i.label)}</a></div>`).join('') : '<div class="s48muted">None</div>'}</div>
    </div>`;
  }
  function wireJumps(root) {
    root.querySelectorAll('[data-s48jump]').forEach(a => a.addEventListener('click', (e) => {
      e.preventDefault();
      let j = {}; try { j = JSON.parse(a.getAttribute('data-s48jump')); } catch (_e) { j = {}; }
      if (j.certificates && window.openCertificatesLifecycleV12144) return window.openCertificatesLifecycleV12144();
      if (j.desk && window.navV700) return window.navV700('STUDENTS', `${j.desk}_DESK`);
      if (window.navV700) window.navV700('ADMIN', 'APPROVALS');
    }));
  }
  async function popStrip(eid) {
    const d = await api('GET', `/api/v12148/pulse/student/${encodeURIComponent(eid)}`);
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99995;background:rgba(15,23,42,.45);display:flex;align-items:flex-start;justify-content:center;padding:8vh 10px;';
    wrap.innerHTML = `<div class="s48card" style="max-width:1000px;width:100%"><div style="display:flex;justify-content:space-between"><b>💗 ${esc(eid)} — 5-second cross-check</b><button class="s48btn" data-x>✕</button></div>
      ${d.ok && d.found ? stripHtml(d.strip) : `<div class="s48muted">${esc(d.error || d.note || 'Not available')}</div>`}
      <button class="s48btn" data-open360>🎓 Open Student 360°</button></div>`;
    wrap.addEventListener('mousedown', e => { if (e.target === wrap) wrap.remove(); });
    wrap.querySelector('[data-x]').onclick = () => wrap.remove();
    wrap.querySelector('[data-open360]').onclick = () => { wrap.remove(); (window.openStudent360ModalV12144 || window.openStudent360DrawerV830 || (() => {}))(eid); };
    wireJumps(wrap);
    document.body.appendChild(wrap);
  }
  window.openPulseStripV12148 = popStrip;
  // v12.1.56 (Gate 175): the inline Student 360° box (samyak-v12156-inline-rows.js) mounts the same pulse strip in place.
  window.renderPulseStripIntoV12148 = function (host, eid) {
    if (!host || !eid) return;
    host.innerHTML = '<div class="s48muted">Loading satisfaction pulse…</div>';
    api('GET', `/api/v12148/pulse/student/${encodeURIComponent(eid)}`).then(d => {
      if (d.ok && d.found) { host.innerHTML = stripHtml(d.strip); wireJumps(host); }
      else if (d.httpStatus === 403 || d.httpStatus === 401) host.innerHTML = '';
      else host.innerHTML = `<div class="s48muted">💗 ${esc(d.note || d.error || 'Pulse not available')}</div>`;
    });
  };

  // ---------------------------------------- Student 360° popup: inject strip
  const injected = new WeakSet();
  const mo = new MutationObserver(() => {
    const modal = document.getElementById('smyk12144Stu360');
    if (!modal) return;
    const linked = modal.querySelector('#smyk12144LinkedHost');
    if (!linked || injected.has(linked)) return;
    injected.add(linked);
    const title = (modal.querySelector('.smyk12144-modal div') || {}).textContent || '';
    const m = title.match(/Student 360°\s*—\s*(.+)$/);
    const eid = m ? m[1].trim() : '';
    if (!eid) return;
    const host = document.createElement('div');
    host.id = 'smyk12148StripHost';
    host.innerHTML = '<div class="s48muted">Loading satisfaction pulse…</div>';
    linked.parentNode.insertBefore(host, linked);
    api('GET', `/api/v12148/pulse/student/${encodeURIComponent(eid)}`).then(d => {
      if (d.ok && d.found) { host.innerHTML = stripHtml(d.strip); wireJumps(host); }
      else if (d.httpStatus === 403 || d.httpStatus === 401) host.remove();
      else host.innerHTML = `<div class="s48muted">💗 ${esc(d.note || d.error || 'Pulse not available')}</div>`;
    });
  });
  mo.observe(document.body, { childList: true, subtree: true });

  // ---------------------------------------- Desks: coach card + pills + row badges
  function coachHtml(c, matched) {
    if (!c) return '';
    const sc = c.score == null ? null : Number(c.score);
    const col = sc == null ? '#94a3b8' : sc >= 85 ? '#7c3aed' : sc >= 70 ? '#059669' : sc >= 50 ? '#d97706' : '#dc2626';
    return `<details class="s48card" open style="border-left:5px solid ${col}"><summary style="cursor:pointer;font-weight:800">🎯 Your ${esc(c.desk)} coach — ${esc(c.tier.icon)} ${esc(c.tier.label)} · ${sc == null ? '—' : sc}/100 (target 85)</summary>
      <div style="display:flex;gap:14px;align-items:center;margin-top:8px;flex-wrap:wrap">
        <div class="s48ring" style="background:conic-gradient(${col} ${(sc || 0) * 3.6}deg,#e2e8f0 0)"><div style="background:#fff;border-radius:50%;width:60px;height:60px;display:grid;place-items:center">${sc == null ? '—' : sc}</div></div>
        <div style="flex:1;min-width:240px"><div><b>Where you stand:</b> ${esc(c.diagnosis)}</div>${matched === false ? '<div class="s48muted">No logged desk activity matched your staff name in the last 30 days.</div>' : ''}
          <div style="margin-top:6px"><b>How to get to 85+:</b></div>
          ${(c.actions || []).map(a => `<button class="s48btn" style="margin:3px" data-s48act='${esc(JSON.stringify(a.target || {}))}'>${esc(a.label)}</button>`).join('')}</div></div></details>`;
  }
  function wireActs(root) {
    root.querySelectorAll('[data-s48act]').forEach(b => b.addEventListener('click', () => {
      let t = {}; try { t = JSON.parse(b.getAttribute('data-s48act')); } catch (_e) { t = {}; }
      if (t.spotCheck) { openDrawer('MY_DESK'); return; }
      if (t.backlog) { if (window.navV700) window.navV700('STUDENTS', 'AUDIT_DESK'); return; }
      S.pulse = { persona: t.persona || 'ALL', flag: t.flag || '', page: 1, q: '' };
      openDrawer('PULSE');
    }));
  }
  async function decorateDesk(container, subTab) {
    if (!container || container.querySelector('#s48DeskTop')) return;
    const desk = ({ COUNSELOR_DESK: 'COUNSELOR', DUE_DESK: 'DUE', AUDIT_DESK: 'AUDIT', FEEDBACK_DESK: 'FEEDBACK' })[subTab] || 'COUNSELOR';
    const top = document.createElement('div'); top.id = 's48DeskTop';
    container.prepend(top);
    const [coach, pills] = await Promise.all([api('GET', `/api/v12148/coach/me?desk=${desk}`), api('GET', '/api/v12148/pulse/pills')]);
    let html = '';
    if (coach.ok) html += coachHtml(coach.coach, coach.matched);
    if (pills.ok) html += `<div class="s48card"><b>💗 Student pulse</b> ${pills.pills.map(p => `<span class="s48pill" data-s48persona="${esc(p.id)}">${esc(p.icon || '')} ${esc(p.label)} <b>${p.count}</b></span>`).join('')}</div>`;
    top.innerHTML = html;
    wireActs(top);
    top.querySelectorAll('[data-s48persona]').forEach(el => el.addEventListener('click', () => { S.pulse = { persona: el.getAttribute('data-s48persona'), flag: '', page: 1, q: '' }; openDrawer('PULSE'); }));
    badgeRows(container);
  }
  async function badgeRows(root) {
    const rows = Array.from(root.querySelectorAll('table tr')).slice(0, 80);
    const map = new Map();
    for (const tr of rows) {
      if (tr.querySelector('.s48badge')) continue;
      const m = (tr.textContent || '').match(/\b(\d{4}-\d{4,6})\b/);
      if (m) map.set(tr, m[1]);
    }
    const ids = Array.from(new Set(map.values())).slice(0, 60);
    if (!ids.length) return;
    const d = await api('GET', `/api/v12148/pulse/batch?ids=${encodeURIComponent(ids.join(','))}`);
    if (!d.ok) return;
    for (const [tr, eid] of map) {
      const p = d.items[eid]; if (!p) continue;
      const cell = tr.querySelector('td'); if (!cell) continue;
      const span = document.createElement('span'); span.innerHTML = personaBadge(p);
      const b = span.firstChild; b.addEventListener('click', (e) => { e.stopPropagation(); popStrip(eid); });
      cell.appendChild(b);
    }
  }
  function installDeskWrap() {
    const cur = window.renderRestoredDepartmentDeskV800;
    if (typeof cur !== 'function' || cur.__v12148) return false;
    const wrapped = async function (container, subTab) {
      const out = await cur.apply(this, arguments);
      try { await decorateDesk(container, subTab); } catch (_e) { /* never break the desk */ }
      return out;
    };
    wrapped.__v12148 = true;
    window.renderRestoredDepartmentDeskV800 = wrapped;
    return true;
  }
  let triesDesk = 0;
  const tDesk = setInterval(() => { if (installDeskWrap() || ++triesDesk > 60) clearInterval(tDesk); }, 500);

  // ------------------------------------------------------------ v12.1.50 in-app dialogs (no browser prompt / alert)
  function toast48(msg) {
    const t = document.createElement('div'); t.className = 's48toast'; t.textContent = String(msg || ''); document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }
  function ask48(label, required) {
    return new Promise((resolve) => {
      const w = document.createElement('div'); w.className = 's48ask';
      w.innerHTML = `<div role="dialog" aria-modal="true"><div style="font-weight:700;margin-bottom:8px">${esc(label)}</div>
        <textarea style="width:100%;box-sizing:border-box;min-height:70px;border:1px solid #cbd5e1;border-radius:8px;padding:6px"></textarea>
        <div class="s48muted" data-err style="color:#b91c1c;min-height:16px"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end"><button class="s48btn" data-x>Cancel</button><button class="s48btn pri" data-ok>OK</button></div></div>`;
      document.body.appendChild(w);
      const ta = w.querySelector('textarea'); ta.focus();
      const done = (v) => { w.remove(); resolve(v); };
      w.querySelector('[data-x]').onclick = () => done(null);
      w.querySelector('[data-ok]').onclick = () => { const v = ta.value.trim(); if (required && !v) { w.querySelector('[data-err]').textContent = 'Required.'; return; } done(v); };
      w.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(null); });
    });
  }

  // ------------------------------------------------------------ page (v12.1.50: native sub-tab page, no floating pill)
  async function loadMe48() {
    if (S.me) return S.me;
    const me = await api('GET', '/api/v12148/me');
    if (me.ok) S.me = me;
    return me;
  }
  // Renders one Desk Intel workspace (PULSE / MY_DESK / TEAM / EXPENSES / FORMS) inline inside host.
  async function renderPage48(host, tab) {
    if (!host) return false;
    const me = await loadMe48();
    if (!me.ok) { host.innerHTML = `<div class="s48card">${esc(me.error || 'Sign in required')}</div>`; return true; }
    const tabs = S.me.tabs || [];
    if (!tabs.some(t => t.id === tab)) { host.innerHTML = '<div class="s48card s48muted">This workspace is not available for your role.</div>'; return true; }
    const stale = document.getElementById('s48Drawer'); if (stale && !host.contains(stale)) stale.remove();
    S.tab = tab;
    host.innerHTML = '<div id="s48Drawer" class="s48page" data-v12150-page="1"><div id="s48Body"><div class="s48muted">Loading…</div></div></div>';
    const body = host.querySelector('#s48Body');
    const fn = ({ PULSE: renderPulse, MY_DESK: renderMyDesk, TEAM: renderTeam, EXPENSES: renderExpenses, FORMS: renderForms })[tab];
    if (fn) await fn(body);
    return true;
  }
  window.renderDeskIntelPageV12148 = renderPage48;
  window.deskIntelTabsV12148 = async function () { const me = await loadMe48(); return me.ok ? (S.me.tabs || []).map(t => t.id) : []; };
  async function openDrawer(tab) {
    // v12.1.50: no slide-over — every entry point opens the matching native sub-tab page.
    const t = tab || S.tab || 'PULSE';
    const map = { PULSE: ['STUDENTS', 'PULSE_V12150'], MY_DESK: ['STUDENTS', 'COACH_V12150'], TEAM: ['STUDENTS', 'TEAM_SCORES_V12150'], EXPENSES: ['ACCOUNTS', 'EXPENSES_MATRIX_V12150'], FORMS: ['STUDENTS', 'LEGACY_FORMS_V12150'] };
    const dest = map[t] || map.PULSE;
    if (typeof window.navV700 === 'function') return window.navV700(dest[0], dest[1]);
  }
  window.openDeskIntelV12148 = openDrawer;

  async function renderPulse(body) {
    const p = S.pulse;
    const qs = new URLSearchParams({ persona: p.persona, page: String(p.page) }); if (p.flag) qs.set('flag', p.flag); if (p.q) qs.set('q', p.q);
    const [pills, list] = await Promise.all([api('GET', '/api/v12148/pulse/pills'), api('GET', `/api/v12148/pulse/students?${qs}`)]);
    if (!pills.ok) { body.innerHTML = `<div class="s48card">${esc(pills.error)}</div>`; return; }
    const flags = Object.entries(pills.flags || {});
    body.innerHTML = `<div class="s48card">${pills.pills.map(x => `<span class="s48pill ${x.id === p.persona && !p.flag ? 'on' : ''}" data-p="${esc(x.id)}">${esc(x.icon || '')} ${esc(x.label)} <b>${x.count}</b></span>`).join('')}
        <div style="margin-top:4px">${flags.map(([k, n]) => `<span class="s48pill ${k === p.flag ? 'on' : ''}" data-f="${esc(k)}" style="font-size:11.5px">${esc(k.replace(/_/g, ' ').toLowerCase())} <b>${n}</b></span>`).join('')}</div>
        <div class="s48muted">Scores refreshed ${esc(String(pills.computedAt || '').slice(0, 16).replace('T', ' '))} UTC · counts in ${pills.ms} ms</div></div>
      <div class="s48card"><input id="s48q" placeholder="Search name / enrollment ID" value="${esc(p.q)}" style="padding:6px;border:1px solid #cbd5e1;border-radius:8px;width:260px"> <button class="s48btn" id="s48go">🔍</button>
        <span class="s48muted">${list.ok ? `Showing ${esc(list.showing)} · ${list.ms} ms` : esc(list.error)}</span>
        <table class="s48tbl"><tr><th>Student</th><th>Persona</th><th>Fb/Fee/Att/Sup</th><th>Last contact</th><th>Fees</th><th>Why</th></tr>
        ${(list.items || []).map(r => `<tr><td><a href="#" data-e="${esc(r.enrollmentId)}">${esc(r.name)}</a><div class="s48muted">${esc(r.enrollmentId)} · ${esc(r.branch)}</div></td>
          <td>${esc(r.icon)} ${r.score}</td><td>${r.parts.join(' / ')}</td><td>${r.lastContactAt ? esc(String(r.lastContactAt).slice(0, 10)) + (r.lastRating ? ' · ' + stars(r.lastRating) : '') : '<span style="color:#b45309">Never</span>'}</td>
          <td>${r.paidPct}% · ${inr(r.balanceRs)}${r.overdueDays ? ` · ${r.overdueDays} d` : ''}</td><td class="s48muted">${esc((r.reasons || []).filter(x => x !== 'NEVER_RATED').join(', ').toLowerCase().replace(/_/g, ' '))}</td></tr>`).join('')}</table>
        <div style="margin-top:6px"><button class="s48btn" id="s48prev" ${p.page <= 1 ? 'disabled' : ''}>‹ Prev</button> <button class="s48btn" id="s48next" ${list.ok && p.page * 50 < list.total ? '' : 'disabled'}>Next ›</button></div></div>`;
    body.querySelectorAll('[data-p]').forEach(el => el.onclick = () => { S.pulse = { persona: el.getAttribute('data-p'), flag: '', page: 1, q: p.q }; renderPulse(body); });
    body.querySelectorAll('[data-f]').forEach(el => el.onclick = () => { S.pulse = { persona: 'ALL', flag: el.getAttribute('data-f'), page: 1, q: p.q }; renderPulse(body); });
    body.querySelectorAll('[data-e]').forEach(el => el.onclick = (e) => { e.preventDefault(); popStrip(el.getAttribute('data-e')); });
    body.querySelector('#s48go').onclick = () => { S.pulse.q = body.querySelector('#s48q').value.trim(); S.pulse.page = 1; renderPulse(body); };
    body.querySelector('#s48prev').onclick = () => { S.pulse.page = Math.max(1, p.page - 1); renderPulse(body); };
    body.querySelector('#s48next').onclick = () => { S.pulse.page = p.page + 1; renderPulse(body); };
  }

  function scoreTable(rows, extraCols) {
    return `<table class="s48tbl"><tr><th>Staff</th><th>Score</th>${(rows[0] && rows[0].parts || []).map(x => `<th>${esc(x.label)}</th>`).join('')}${extraCols ? extraCols.head : ''}</tr>
      ${rows.map(r => `<tr><td>${esc(r.staff)}</td><td><b>${r.score}</b> ${r.tier ? esc(r.tier.icon) : ''}</td>${r.parts.map(x => `<td>${x.pts}/${x.max}<div class="s48muted">${esc(x.value)}</div></td>`).join('')}${extraCols ? extraCols.row(r) : ''}</tr>`).join('')}</table>`;
  }
  async function renderMyDesk(body) {
    const d = await api('GET', '/api/v12148/desks/me');
    if (!d.ok) { body.innerHTML = `<div class="s48card">${esc(d.error)}</div>`; return; }
    const cards = Object.entries(d.scorecards || {});
    body.innerHTML = coachHtml(d.coach, cards.length > 0) +
      `<div class="s48card"><b>Your scorecards (last 30 days, ${esc(d.window.from)} → ${esc(d.window.to)})</b>${cards.length ? cards.map(([desk, sc]) => `<div style="margin-top:8px"><b>${esc(desk)}</b>${scoreTable([sc])}</div>`).join('') : `<div class="s48muted">No desk activity matched ${esc(d.matchedName || 'your staff name')} yet.</div>`}</div>
      <div class="s48card"><b>Your notes to improve</b>${(d.myFlaggedNotes || []).length ? `<table class="s48tbl">${d.myFlaggedNotes.map(n => `<tr><td>${esc(n.eid)}</td><td>“${esc(n.text)}”</td><td>${esc(n.flags.join(', '))}</td></tr>`).join('')}</table>` : '<div class="s48muted">No short, generic or copied notes. 👏</div>'}</div>`;
    wireActs(body);
  }
  async function renderTeam(body) {
    const desk = S.team;
    const [t, spot, push] = await Promise.all([api('GET', `/api/v12148/desks/team?desk=${desk}`), api('GET', `/api/v12148/desks/spot-check?desk=${desk}`), api('GET', '/api/v12148/desks/date-pushers')]);
    if (!t.ok) { body.innerHTML = `<div class="s48card">${esc(t.error)}</div>`; return; }
    const D = t.desks[desk] || { staff: [], team: {} };
    body.innerHTML = `<div class="s48card">${['FEEDBACK', 'DUE', 'AUDIT', 'COUNSELOR'].map(x => `<span class="s48pill ${x === desk ? 'on' : ''}" data-d="${x}">${x}</span>`).join('')}
        <div class="s48muted">Window ${esc(t.window.from)} → ${esc(t.window.to)} · team avg ${D.team.avgScore == null ? '—' : D.team.avgScore} · ${D.team.staff} staff${desk === 'AUDIT' && t.auditBacklog ? ` · ${t.auditBacklog.backlog48} admissions waiting > 48 h` : ''}</div>
        ${D.staff.length ? scoreTable(D.staff) : '<div class="s48muted">No activity logged on this desk in the window.</div>'}</div>
      <div class="s48card"><b>🔎 CMD spot-check — flagged notes</b>${spot.ok && spot.flagged.length ? `<table class="s48tbl">${spot.flagged.slice(0, 60).map(n => `<tr><td>${esc(n.staff)}</td><td><a href="#" data-e="${esc(n.enrollmentId)}">${esc(n.enrollmentId)}</a></td><td>“${esc(n.text)}”</td><td>${esc(n.flags.join(', '))}</td><td class="s48muted">${esc(String(n.at || '').slice(0, 10))}</td></tr>`).join('')}</table>` : '<div class="s48muted">Nothing flagged.</div>'}
        ${spot.ok && spot.lowRated.length ? `<div style="margin-top:6px"><b>≤ 3★ students</b> ${spot.lowRated.map(s => `<a href="#" data-e="${esc(s.enrollmentId)}">${esc(s.enrollmentId)} (${s.rating}★)</a>`).join(' · ')}</div>` : ''}</div>
      <div class="s48card"><b>📅 Date-Pushers</b> <span class="s48muted">${esc(push.rule || '')}</span>${push.ok && push.items.length ? `<table class="s48tbl">${push.items.map(p => `<tr><td>${esc(p.staff)}</td><td><a href="#" data-e="${esc(p.eid)}">${esc(p.eid)}</a></td><td>${p.pushes} dates: ${esc(p.dates.join(', '))}</td><td>₹0 collected</td></tr>`).join('')}</table>` : '<div class="s48muted">None right now.</div>'}</div>`;
    body.querySelectorAll('[data-d]').forEach(el => el.onclick = () => { S.team = el.getAttribute('data-d'); renderTeam(body); });
    body.querySelectorAll('[data-e]').forEach(el => el.onclick = (e) => { e.preventDefault(); popStrip(el.getAttribute('data-e')); });
  }

  function readFile(input) {
    return new Promise((resolve) => {
      const f = input && input.files && input.files[0]; if (!f) return resolve('');
      const r = new FileReader(); r.onload = () => resolve(String(r.result || '')); r.onerror = () => resolve(''); r.readAsDataURL(f);
    });
  }
  async function renderExpenses(body) {
    const month = S.month || new Date(Date.now() + 19800000).toISOString().slice(0, 7);
    const m = await api('GET', `/api/v12148/expenses/matrix?month=${month}`);
    if (!m.ok) { body.innerHTML = `<div class="s48card">${esc(m.error)}</div>`; return; }
    const sym = { PAID: '✅', PENDING: '⏳', OVERDUE: '🔴', NOT_SET: '·' };
    body.innerHTML = `<div class="s48card"><input type="month" id="s48m" value="${esc(month)}"> <span class="s48muted">✅ ${m.totals.PAID} paid · ⏳ ${m.totals.PENDING} pending · 🔴 ${m.totals.OVERDUE} overdue · ${m.totals.NOT_SET} not set · 📈 ${m.totals.alerts} variance alerts · expected ${inr(m.totals.expectedRs)} · paid ${inr(m.totals.paidRs)}</span></div>
      <div class="s48card" style="overflow:auto"><table class="s48tbl s48grid"><tr><th>#</th><th>Hub</th>${m.categories.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr>
      ${m.hubs.map(h => `<tr><td>${h.hubSeq}</td><td>${esc(h.branch)}</td>${m.categories.map(c => { const x = h.cells[c.id] || { state: 'NOT_SET' }; return `<td class="${esc(x.state)}" data-cell='${esc(JSON.stringify({ branch: h.branch, category: c.id }))}' style="cursor:pointer">${sym[x.state]} ${x.agreedRs ? inr(x.agreedRs) : ''}${x.paidRs ? `<div class="s48muted">paid ${inr(x.paidRs)}</div>` : ''}${x.variance && x.variance.alert ? `<div style="color:#dc2626">📈 ${x.variance.pct}%</div>` : ''}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
    body.querySelector('#s48m').onchange = (e) => { S.month = e.target.value; renderExpenses(body); };
    body.querySelectorAll('[data-cell]').forEach(td => td.onclick = () => {
      const c = JSON.parse(td.getAttribute('data-cell'));
      const box = document.createElement('div'); box.className = 's48card s48form';
      box.innerHTML = `<b>${esc(c.branch)} · ${esc(c.category)} · ${esc(month)}</b>
        <label>Expected / agreed ₹</label><input id="a" type="number" min="0"><label>Due date</label><input id="dd" type="date">
        <label>Paid ₹</label><input id="p" type="number" min="0"><label>Mode</label><select id="md"><option>Bank Transfer</option><option>UPI</option><option>Cash</option><option>Cheque</option></select>
        <label>UTR / reference</label><input id="u"><label>Proof (bill / screenshot, ≥ 8 KB)</label><input id="f" type="file" accept="image/*,application/pdf">
        <label>Note</label><input id="n"><div style="margin-top:8px"><button class="s48btn pri" id="sv">Save</button> <button class="s48btn" id="cx">Cancel</button> <span id="msg" class="s48muted"></span></div>`;
      body.prepend(box);
      box.querySelector('#cx').onclick = () => box.remove();
      box.querySelector('#sv').onclick = async () => {
        const payload = { month, branch: c.branch, category: c.category, agreedRs: box.querySelector('#a').value, dueDate: box.querySelector('#dd').value, paidRs: box.querySelector('#p').value, mode: box.querySelector('#md').value, utr: box.querySelector('#u').value, note: box.querySelector('#n').value, proofDataUrl: await readFile(box.querySelector('#f')) };
        const r = await api('POST', '/api/v12148/expenses/matrix/cell', payload);
        box.querySelector('#msg').textContent = r.ok ? `Saved (${r.state}${r.tasksCreated ? `, ${r.tasksCreated} task(s) raised` : ''})` : r.error;
        if (r.ok) setTimeout(() => renderExpenses(body), 600);
      };
    });
  }

  async function renderForms(body) {
    const [reg, certs] = await Promise.all([api('GET', '/api/v12148/forms/legacy'), api('GET', `/api/v12148/certificates/intake?status=${S.certStatus}`)]);
    if (!reg.ok) { body.innerHTML = `<div class="s48card">${esc(reg.error)}</div>`; return; }
    body.innerHTML = `<div class="s48card"><b>Legacy Google Forms → portal-native</b><table class="s48tbl"><tr><th>#</th><th>Legacy form</th><th>Portal form</th><th>Status</th><th></th></tr>
      ${reg.items.map(f => `<tr><td>${f.no}</td><td>${esc(f.legacyName)}</td><td>${esc(f.portalFormId)} <span class="s48muted">(${esc(f.engine)})</span></td><td>${f.portalNative ? '✅ portal-native' : '⚠️ missing'}${f.legacyStatus === 'LEGACY_CLOSED' ? ' · legacy closed' : ''}</td>
        <td>${f.canUse ? `<button class="s48btn" data-open="${esc(f.portalFormId)}">Open</button>` : '<span class="s48muted">no access</span>'}${S.me.roles.canCloseLegacy && f.legacyStatus !== 'LEGACY_CLOSED' ? ` <button class="s48btn" data-close="${f.no}">Mark legacy closed</button>` : ''}</td></tr>`).join('')}</table></div>
      <div id="s48formHost"></div>
      <div class="s48card"><b>🏅 Certificate applications</b> ${(certs.statuses || []).concat(['ALL']).map(s => `<span class="s48pill ${s === S.certStatus ? 'on' : ''}" data-cs="${esc(s)}">${esc(s.replace(/_/g, ' '))} <b>${s === 'ALL' ? Object.values(certs.counts || {}).reduce((a, b) => a + b, 0) : ((certs.counts || {})[s] || 0)}</b></span>`).join('')}
        ${certs.ok ? `<table class="s48tbl"><tr><th>ID</th><th>Student</th><th>Course</th><th>Branch</th><th>Status</th><th>Move to</th></tr>${certs.items.map(c => `<tr><td>${esc(c.intake_id)}</td><td>${esc(c.student_name)}<div class="s48muted">${esc(c.enrollment_id)}</div></td><td>${esc(c.course)}</td><td>${esc(c.branch)}</td><td>${esc(c.status)}${c.hold_reason ? `<div class="s48muted">${esc(c.hold_reason)}</div>` : ''}</td>
          <td><select data-tr="${esc(c.intake_id)}"><option value="">—</option>${['BRANCH_VERIFICATION', 'ON_HOLD', 'REJECTED', 'APPROVED', 'ISSUED', 'DELIVERED'].map(s => `<option>${s}</option>`).join('')}</select></td></tr>`).join('')}</table>` : `<div class="s48muted">${esc(certs.error)}</div>`}</div>`;
    body.querySelectorAll('[data-cs]').forEach(el => el.onclick = () => { S.certStatus = el.getAttribute('data-cs'); renderForms(body); });
    body.querySelectorAll('[data-tr]').forEach(sel => sel.onchange = async () => {
      const to = sel.value; if (!to) return;
      const needReason = ['ON_HOLD', 'REJECTED'].includes(to);
      const note = await ask48(needReason ? 'Reason (required)' : 'Note (optional)', needReason);
      if (note === null) { sel.value = ''; return; }
      const r = await api('POST', `/api/v12148/certificates/intake/${encodeURIComponent(sel.getAttribute('data-tr'))}/transition`, { to, note });
      toast48(r.ok ? `Moved to ${to}` : r.error); renderForms(body);
    });
    body.querySelectorAll('[data-close]').forEach(b => b.onclick = async () => {
      const note = await ask48('Note (e.g. "Google Form responses switched off on <date>")', false);
      if (note === null) return;
      const r = await api('POST', `/api/v12148/forms/legacy/${b.getAttribute('data-close')}/close`, { note });
      toast48(r.ok ? 'Recorded.' : r.error); renderForms(body);
    });
    body.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openForm(b.getAttribute('data-open'), body.querySelector('#s48formHost')));
  }
  const FORM_DEFS = {
    GST_RECEIPT_REQUEST: { title: '🧾 #5 GST Receipt Request', fields: [['enrolmentId', 'Enrollment ID'], ['billingName', 'Billing name on invoice'], ['gstin', 'GSTIN (optional)'], ['amountRs', 'Amount ₹', 'number'], ['invoiceFor', 'Invoice for', 'select', ['Course Fee', 'Exam / Certification Fee', 'Books / Study Kit', 'Registration Fee']], ['email', 'Email (optional)'], ['remarks', 'Remarks']] },
    CATALYSTS_INCENTIVE: { title: '🎯 #7 Catalysts Incentive', fields: [['branch', 'Branch'], ['incentiveMonth', 'Month', 'month'], ['totalIncentiveRs', 'Total incentive ₹', 'number'], ['facultyEarnedDeductionText', 'Faculty earned / deductions'], ['facultyProposedText', 'Faculty proposed'], ['studentReferenceText', 'Student references'], ['specialMarketingText', 'Special marketing'], ['engagementPartyText', 'Engagement / party']] },
    EXTERNAL_FACULTY_PAYMENT: { title: '👩‍🏫 #8 External Faculty Payment', fields: [['branch', 'Brand-Owned hub'], ['facultyName', 'Faculty name'], ['courseOrBatch', 'Course / batch'], ['sessions', 'Sessions', 'number'], ['ratePerSessionRs', 'Rate per session ₹', 'number'], ['amountRs', 'Amount ₹ (= sessions × rate)', 'number'], ['periodFrom', 'Period from', 'date'], ['periodTo', 'Period to', 'date'], ['payeeMode', 'Payment mode', 'select', ['Bank Transfer', 'UPI', 'Cash (HQ approved)']], ['invoiceDataUrl', 'Invoice / bill (≥ 8 KB)', 'file'], ['remarks', 'Remarks']] },
    CERTIFICATE_APPLICATION: { title: '🏅 #10 Certificate Application (replaces the Samyak Certificate Google Form)', fields: [['enrolmentId', 'Enrollment ID'], ['startDate', 'Course start date', 'date'], ['endDate', 'Course completion date', 'date'], ['experienceRating', 'Student feedback (1–5★)', 'select', ['5', '4', '3', '2', '1']], ['faculty', 'Trainer (optional)'], ['studentEmail', 'Student email (optional)'], ['proofDataUrl', 'CCF / project proof (optional, ≥ 8 KB)', 'file'], ['remarks', 'Remarks']] }
  };
  function openForm(id, host) {
    if (!FORM_DEFS[id]) { if (window.openOperationalFormV751) window.openOperationalFormV751(id); else if (window.navV700) window.navV700('STUDENTS', 'FORMS'); return; }
    const def = FORM_DEFS[id];
    host.innerHTML = `<div class="s48card s48form"><b>${esc(def.title)}</b>${def.fields.map(([k, label, type, opts]) => `<label>${esc(label)}</label>${type === 'select' ? `<select data-k="${k}">${opts.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : `<input data-k="${k}" type="${type === 'file' ? 'file' : (type || 'text')}" ${type === 'file' ? 'accept="image/*,application/pdf"' : ''}>`}`).join('')}
      <div style="margin-top:8px"><button class="s48btn pri" id="s48sub">Submit</button> <span id="s48fmsg" class="s48muted"></span></div></div>`;
    host.querySelector('#s48sub').onclick = async () => {
      const payload = {};
      for (const el of host.querySelectorAll('[data-k]')) payload[el.getAttribute('data-k')] = el.type === 'file' ? await readFile(el) : el.value;
      const url = id === 'CERTIFICATE_APPLICATION' ? '/api/v12148/certificates/intake' : `/api/v12148/forms/${id}`;
      const r = await api('POST', url, payload);
      host.querySelector('#s48fmsg').textContent = r.ok ? `✅ Submitted ${r.formId || r.intakeId || ''}${r.status ? ' · ' + r.status : ''}${r.holdReason ? ' · ' + r.holdReason : ''}` : `❌ ${r.error}`;
    };
  }

  // v12.1.50: no floating 💗 Desk Intel pill — the workspaces live as sub-tabs (Students / Accounts).
  try { const f = document.getElementById('s48Fab'); if (f) f.remove(); } catch (_e) {}
})();
