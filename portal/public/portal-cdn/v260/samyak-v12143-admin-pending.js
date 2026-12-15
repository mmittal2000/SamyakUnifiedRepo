/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.43 — Tasks → 🛎️ Admin Pending · Onboarding Gates ·
 * Closed-Branch Certificate HO Validation · Students-table Kanha clearance
 * ----------------------------------------------------------------------------
 * - Adds a [📋 Board | 🛎️ Admin Pending (N)] tray to the Tasks tab for viewers the
 *   server allows (/api/v12143/admin-pending: CMD, Sub-Admin Monika, Priyanka
 *   Partner L1, Rakesh BO Gate 2). Everything is scoped and salary-free server-side.
 * - 1-click actions: onboarding gates (/api/v12143/onboarding/act) and website
 *   certificate HO validation (/api/v12143/certs/intake-act); other items jump to
 *   the module that owns them.
 * - Students tab: shrinks the Ask Kanha stage and slides it aside whenever it
 *   would sit on top of a button / pager link in the table.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk12143AdminPendingLoaded) return;
  window.__smyk12143AdminPendingLoaded = true;

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const S = () => (window.STATE = window.STATE || {});
  const inr = (n) => (n == null || !Number.isFinite(Number(n)) ? '' : '₹' + Math.round(Number(n)).toLocaleString('en-IN'));
  const toast = (m) => { try { (window.toastV700 || window.toast || console.log)(m); } catch (_e) {} };
  let cache = { at: 0, data: null, inflight: null };

  async function fetchAdminPending(force) {
    if (!force && cache.data && Date.now() - cache.at < 60000) return cache.data;
    if (cache.inflight) return cache.inflight;
    cache.inflight = fetch('/api/v12143/admin-pending', { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { ok: false, status: r.status }))
      .catch(() => ({ ok: false }))
      .then((d) => { cache = { at: Date.now(), data: d, inflight: null }; return d; });
    return cache.inflight;
  }

  async function postJson(url, body) {
    const r = await fetch(url, {
      method: 'POST', credentials: 'same-origin', cache: 'no-store',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {})
    }).catch(() => null);
    if (!r) return { ok: false, error: 'Network error' };
    return r.json().catch(() => ({ ok: false, error: `HTTP ${r.status}` }));
  }

  function trayHtml(active, count) {
    const badge = count > 0 ? `<span style="margin-left:6px;background:#dc2626;color:#fff;border-radius:999px;padding:0 7px;font-size:11px;font-weight:900;">${count}</span>` : '';
    return `<div class="smyk700-subtab-tray" data-smyk12143-tasks-tray="1" style="margin-bottom:10px;">
      <button type="button" class="smyk700-subtab-btn ${active === 'BOARD' ? 'active' : ''}" onclick="window.navV700('TASKS','DEFAULT')">📋 Tasks Board</button>
      <button type="button" class="smyk700-subtab-btn ${active === 'ADMIN_PENDING' ? 'active' : ''}" onclick="window.navV700('TASKS','ADMIN_PENDING')">🛎️ Admin Pending${badge}</button>
    </div>`;
  }

  function itemRow(it) {
    const cls = it.branchClass ? `<span style="font-size:10.5px;padding:1px 6px;border-radius:6px;background:${it.branchClass === 'BRAND_OWNED' ? '#ecfdf5' : '#eff6ff'};color:${it.branchClass === 'BRAND_OWNED' ? '#047857' : '#1d4ed8'};font-weight:800;">${it.branchClass === 'BRAND_OWNED' ? 'Brand-Owned' : it.branchClass === 'ARPITA_JV' ? 'Arpita JV' : 'Partner'}</span>` : '';
    const badge = it.badge ? `<span style="font-size:10.5px;padding:1px 7px;border-radius:6px;background:${/Closed Branch/.test(it.badge) ? '#fef2f2' : '#fffbeb'};color:${/Closed Branch/.test(it.badge) ? '#b91c1c' : '#b45309'};font-weight:900;">${esc(it.badge)}</span>` : '';
    let actions = '';
    if (it.group === 'ONBOARDING') {
      const g = esc(it.kind === 'GATE1' || it.kind === 'GATE2' || it.kind === 'L1' ? it.kind : 'OVERRIDE');
      actions = `<button type="button" class="btn700 btn700-blue" style="padding:3px 9px;font-size:11.5px;" onclick="window.actOnboardingV12143('${esc(it.id)}','${g}','APPROVE')">✅ Approve ${g}</button>
        <button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;color:#b91c1c;" onclick="window.actOnboardingV12143('${esc(it.id)}','${g}','REJECT')">✖ Reject</button>`;
    } else if (it.group === 'CERTIFICATES' && /^SCERT-/.test(String(it.id))) {
      actions = `<button type="button" class="btn700 btn700-blue" style="padding:3px 9px;font-size:11.5px;" onclick="window.actCertIntakeV12143('${esc(it.id)}','VALIDATE')">✅ HO Validate</button>
        <button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;" onclick="window.actCertIntakeV12143('${esc(it.id)}','HOLD')">⏸ Hold</button>
        <button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;color:#b91c1c;" onclick="window.actCertIntakeV12143('${esc(it.id)}','REJECT')">✖ Reject</button>`;
    }
    const j = it.jump || {};
    const jumpBtn = j.tab ? `<button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;" onclick="window.navV700('${esc(j.tab)}','${esc(j.subTab || '')}')">↗ Open</button>` : '';
    return `<tr data-smyk12143-item="${esc(it.id)}">
      <td style="font-size:11.5px;font-weight:800;white-space:nowrap;">${esc(String(it.kind || '').replace(/_/g, ' '))}</td>
      <td><div style="font-weight:800;font-size:12.5px;">${esc(it.title)}</div><div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:3px;">${cls}${badge}</div></td>
      <td style="font-size:12px;white-space:nowrap;">${inr(it.amount)}</td>
      <td style="font-size:11px;color:#64748b;white-space:nowrap;">${esc(String(it.createdAt || '').slice(0, 16))}</td>
      <td style="white-space:nowrap;"><div style="display:flex;gap:5px;flex-wrap:wrap;">${actions}${jumpBtn}</div></td>
    </tr>`;
  }

  function section(title, items, emptyMsg) {
    return `<div class="card700" style="padding:12px 14px;margin-bottom:12px;">
      <h3 style="margin:0 0 8px;font-size:15px;font-weight:900;">${esc(title)} <span style="color:#64748b;font-weight:700;">(${items.length})</span></h3>
      ${items.length ? `<div style="overflow-x:auto;"><table class="table700" style="width:100%;"><thead><tr><th>Type</th><th>Item</th><th>Amount</th><th>Raised</th><th>Action</th></tr></thead>
      <tbody>${items.map(itemRow).join('')}</tbody></table></div>` : `<div style="font-size:12.5px;color:#64748b;">${esc(emptyMsg)}</div>`}
    </div>`;
  }

  window.renderTasksAdminPendingV12143 = async function (stage) {
    const sub = (S().subTab && S().subTab.TASKS) || 'DEFAULT';
    const d = await fetchAdminPending(false);
    const allowed = Boolean(d && d.ok);
    if (!allowed) return false; // board renders normally, no tray
    const total = (d.counts && d.counts.total) || 0;
    if (sub !== 'ADMIN_PENDING') {
      // Board view: inject the tray once the board has rendered.
      setTimeout(() => {
        if (!stage || stage.querySelector('[data-smyk12143-tasks-tray]')) return;
        stage.insertAdjacentHTML('afterbegin', trayHtml('BOARD', total));
      }, 0);
      return false;
    }
    const g = d.groups || {};
    stage.innerHTML = `${trayHtml('ADMIN_PENDING', total)}
      <div class="card700" style="padding:12px 15px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div><h2 style="margin:0;font-size:18px;font-weight:900;">🛎️ Admin Pending — ${total} waiting</h2>
          <div style="font-size:12px;color:#475569;">Approvals, staff onboarding gates and certificate HO validations waiting on you. Salary / CTC never appears here.</div></div>
          <button type="button" class="btn700 btn700-soft" onclick="window.refreshAdminPendingV12143()">↻ Refresh</button>
        </div>
      </div>
      ${section('👥 Staff Onboarding Gates', g.onboarding || [], 'No onboarding submissions waiting on you.')}
      ${section('🎓 Certificates — HO Validation', g.certificates || [], 'No certificate validations waiting on you.')}
      ${(g.approvals || []).length || (d.viewer && (d.viewer.isCmd || d.viewer.isMonika)) ? section('✅ Approvals & Corrections', g.approvals || [], 'No approvals or correction requests pending.') : ''}`;
    return true;
  };

  window.refreshAdminPendingV12143 = async function () {
    await fetchAdminPending(true);
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage({ forceFresh: true });
  };

  window.actOnboardingV12143 = async function (onboardingId, gate, decision) {
    let note = '';
    if (decision === 'REJECT') {
      note = window.prompt('Reason for rejection (required):', '') || '';
      if (!note.trim()) return;
    } else if (!window.confirm(`Approve ${gate} for this staff onboarding?`)) return;
    const r = await postJson('/api/v12143/onboarding/act', { onboardingId, gate, decision, note });
    toast(r && r.ok ? `✅ ${gate} ${decision === 'APPROVE' ? 'approved' : 'rejected'}` : `⚠️ ${(r && r.error) || 'Action failed'}`);
    await window.refreshAdminPendingV12143();
  };

  window.actCertIntakeV12143 = async function (appId, decision) {
    const note = decision === 'VALIDATE' ? '' : (window.prompt(`Note for ${decision}:`, '') || '');
    if (decision === 'REJECT' && !note.trim()) return;
    const r = await postJson('/api/v12143/certs/intake-act', { appId, decision, note });
    toast(r && r.ok ? `✅ ${appId} → ${r.status}` : `⚠️ ${(r && r.error) || 'Action failed'}`);
    await window.refreshAdminPendingV12143();
  };

  // ---------------------------------------------------------------------------
  // Students table: keep the Ask Kanha stage off the ACTIONS column and pager.
  // ---------------------------------------------------------------------------
  const KANHA_SEL = '#s137KanhaStage';
  function syncStudentsBodyClass() {
    const on = (S().activeTab === 'STUDENTS');
    document.body.classList.toggle('smyk12143-students-view', on);
    if (!on) document.body.classList.remove('smyk12143-kanha-dodge');
  }
  let dodgeRaf = 0;
  function checkKanhaOverlap() {
    dodgeRaf = 0;
    if (!document.body.classList.contains('smyk12143-students-view')) return;
    const k = document.querySelector(KANHA_SEL);
    if (!k) return;
    const wasDodging = document.body.classList.contains('smyk12143-kanha-dodge');
    // Measure the widget's home rect (dodge transform excluded).
    const r = k.getBoundingClientRect();
    const home = wasDodging ? { left: window.innerWidth - 10 - r.width, right: window.innerWidth - 10, top: r.top, bottom: r.bottom } : r;
    const pts = [[0.2, 0.2], [0.8, 0.2], [0.5, 0.5], [0.2, 0.8], [0.8, 0.8]];
    let hit = false;
    const prevPe = k.style.pointerEvents;
    k.style.setProperty('pointer-events', 'none', 'important');
    for (const [fx, fy] of pts) {
      const x = home.left + (home.right - home.left) * fx;
      const y = home.top + (home.bottom - home.top) * fy;
      const el = document.elementFromPoint(x, y);
      if (el && el.closest && el.closest('#smyk700AppleOsStage') && el.closest('button, a, input, select, [role="button"], [data-smyk12128-stu-pager]')) { hit = true; break; }
    }
    k.style.pointerEvents = prevPe;
    document.body.classList.toggle('smyk12143-kanha-dodge', hit);
  }
  function scheduleCheck() { if (!dodgeRaf) dodgeRaf = requestAnimationFrame(checkKanhaOverlap); }
  window.addEventListener('scroll', scheduleCheck, { passive: true });
  window.addEventListener('resize', scheduleCheck, { passive: true });
  window.addEventListener('samyak:stage-rendered', () => { syncStudentsBodyClass(); scheduleCheck(); });
  document.addEventListener('DOMContentLoaded', () => { syncStudentsBodyClass(); scheduleCheck(); });

  const css = document.createElement('style');
  css.id = 'smyk12143-css';
  css.textContent = `
    body.smyk12143-students-view ${KANHA_SEL} { width: 72px !important; height: 72px !important; right: 10px !important; bottom: 10px !important; }
    body.smyk12143-students-view ${KANHA_SEL} .s137-cap { display: none !important; }
    body.smyk12143-students-view #smyk700AppleOsStage { padding-bottom: 92px !important; }
    body.smyk12143-students-view.smyk12143-kanha-dodge ${KANHA_SEL} {
      transform: translate3d(calc(100% - 14px), 0, 0) scale(0.9) !important; opacity: 0.55 !important;
    }
    body.smyk12143-students-view.smyk12143-kanha-dodge ${KANHA_SEL}:hover { transform: translate3d(0, 0, 0) scale(1) !important; opacity: 1 !important; }
  `;
  (document.head || document.documentElement).appendChild(css);
})();
