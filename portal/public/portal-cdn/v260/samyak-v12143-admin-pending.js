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

  // v12.1.58 (Gate 177): ZERO popups + 3-state feedback. window.confirm / window.prompt are blocked in many browsers and
  // in installed-app windows — that is what made Approve (GATE1) / (L1) / Reject look dead. Ask inline, show
  // ⏳ Saving… → ✓ / ✕ written error on the clicked button itself.
  async function decideInlineV12158(btn, opts, send) {
    const A = window.SamyakActV12158;
    if (!A || !btn) { // ultra-fallback: still no browser dialog
      const r = await send(''); toast(r && r.ok ? '✅ Saved' : `⚠️ ${(r && r.error) || 'Action failed'}`); return r;
    }
    const a = await A.ask(btn, opts);
    if (!a) return null;
    return A.run(btn, () => send(a.note || ''), { okText: opts.okText || '✓ Done', okBanner: opts.okBanner, keepDone: true });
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
      actions = `<button type="button" class="btn700 btn700-blue" style="padding:3px 9px;font-size:11.5px;" onclick="window.actOnboardingV12143('${esc(it.id)}','${g}','APPROVE',this)">✅ Approve ${g}</button>
        <button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;color:#b91c1c;" onclick="window.actOnboardingV12143('${esc(it.id)}','${g}','REJECT',this)">✖ Reject</button>`;
    } else if (it.group === 'CERTIFICATES' && /^SCERT-/.test(String(it.id))) {
      actions = `<button type="button" class="btn700 btn700-blue" style="padding:3px 9px;font-size:11.5px;" onclick="window.actCertIntakeV12143('${esc(it.id)}','VALIDATE',this)">✅ HO Validate</button>
        <button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;" onclick="window.actCertIntakeV12143('${esc(it.id)}','HOLD',this)">⏸ Hold</button>
        <button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;color:#b91c1c;" onclick="window.actCertIntakeV12143('${esc(it.id)}','REJECT',this)">✖ Reject</button>`;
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

  window.actOnboardingV12143 = async function (onboardingId, gate, decision, btn) {
    const isRej = decision === 'REJECT';
    const r = await decideInlineV12158(btn || (window.event && window.event.currentTarget), {
      label: isRej ? `Reject ${gate}?` : `Approve ${gate} for this staff onboarding?`, reason: isRej ? 'required' : 'optional',
      okLabel: isRej ? 'Reject' : 'Approve', danger: isRej, okText: isRej ? '✕ Rejected' : '✓ Approved',
      okBanner: `✓ ${gate} ${isRej ? 'rejected' : 'approved'} — ${onboardingId}`
    }, (note) => postJson('/api/v12143/onboarding/act', { onboardingId, gate, decision, note }));
    if (r && r.ok) setTimeout(() => window.refreshAdminPendingV12143(), 900);
  };

  window.actCertIntakeV12143 = async function (appId, decision, btn) {
    const r = await decideInlineV12158(btn || (window.event && window.event.currentTarget), {
      label: decision === 'VALIDATE' ? `HO-validate ${appId}?` : `${decision === 'HOLD' ? 'Hold' : 'Reject'} ${appId}?`,
      reason: decision === 'REJECT' ? 'required' : (decision === 'HOLD' ? 'optional' : undefined),
      okLabel: decision === 'VALIDATE' ? 'Validate' : decision === 'HOLD' ? 'Hold' : 'Reject', danger: decision === 'REJECT',
      okText: decision === 'VALIDATE' ? '✓ Validated' : decision === 'HOLD' ? '⏸ On hold' : '✕ Rejected', okBanner: `✓ ${appId} updated`
    }, (note) => postJson('/api/v12143/certs/intake-act', { appId, decision, note }));
    if (r && r.ok) setTimeout(() => window.refreshAdminPendingV12143(), 900);
  };

  // ---------------------------------------------------------------------------
  // Gate 158: Monika & Priyanka Zero-Salary Onboarding Approval Console
  //   Live PG samyak_staff_onboarding_v710 via GET /api/v12143/onboarding/queue?scope=all
  //   (server-scoped: Priyanka = Partner rows only; salary / CTC / sheet-match keys stripped server-side).
  //   Monika → HR → Onboarding tab (inline). Priyanka → My Actions → modal.
  //   No salary column, no "Salary Sheet: YES/NO" text — by construction.
  // ---------------------------------------------------------------------------
  const ONB_CONSOLE_EMAILS_V12143 = { 'monikasain223@gmail.com': 'MONIKA', 'pkg70431@gmail.com': 'PRIYANKA' };
  const ONB = { filter: 'PENDING', q: '', data: null, at: 0, host: null };
  const BANNER_V12143 = {
    SUB_ADMIN_ALL: 'Sub-Admin Onboarding Queue — Monika (Brand-Owned Gate 1 Portal Access + Partner Approve/Override · Zero Salary View)',
    PARTNER_L1: 'Partner Onboarding Queue — Priyanka (Partner L1 Approve · Partner rows only · Zero Salary View)'
  };

  function consoleViewerKeyV12143() {
    const v = (S().bootstrap && S().bootstrap.viewer) || {};
    if (v.isEffectiveCmd) return '';
    return ONB_CONSOLE_EMAILS_V12143[String(v.email || '').trim().toLowerCase()] || '';
  }
  window.isOnboardingConsoleViewerV12143 = function () { return consoleViewerKeyV12143() !== ''; };

  const onbIsApproved = (x) => x.nextGate === 'DONE' || /APPROVED/i.test(String(x.approvalStatus || ''));
  const onbIsRejected = (x) => x.nextGate === 'REJECTED' || /REJECT/i.test(String(x.approvalStatus || ''));
  const onbIsPending = (x) => !onbIsApproved(x) && !onbIsRejected(x);
  function onbDate(v) {
    if (!v) return '';
    try { if (typeof window.smykDdMmmYyyyV12143 === 'function') return window.smykDdMmmYyyyV12143(v); } catch (_e) {}
    return String(v).slice(0, 10);
  }

  function filterOnbRowsV12143(items, filter, q) {
    const qq = String(q || '').trim().toLowerCase();
    return (items || []).filter((x) => {
      if (filter === 'PENDING' && !onbIsPending(x)) return false;
      if (filter === 'APPROVED' && !onbIsApproved(x)) return false;
      if (!qq) return true;
      return [x.onboardingId, x.fullName, x.email, x.homeBranch, x.role, x.mobile].some((f) => String(f || '').toLowerCase().includes(qq));
    });
  }

  function onbActionsHtmlV12143(x, scope) {
    if (!onbIsPending(x)) return '';
    const gates = Array.isArray(x.actionableGates) ? x.actionableGates : [];
    const id = esc(x.onboardingId);
    const btn = (gate, label, cls) => `<button type="button" class="btn700 ${cls}" data-smyk12143-onb-act="${gate}" style="padding:3px 9px;font-size:11.5px;" onclick="window.actOnbConsoleV12143('${id}','${gate}','APPROVE',this)">${label}</button>`;
    const rej = (gate) => `<button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;color:#b91c1c;" onclick="window.actOnbConsoleV12143('${id}','${gate}','REJECT',this)">✖ Reject</button>`;
    if (x.branchClass === 'BRAND_OWNED') {
      if (x.nextGate === 'GATE1' && gates.includes('GATE1')) return btn('GATE1', '✅ Gate 1 Approve (Portal Access)', 'btn700-emerald') + rej('GATE1');
      if (x.nextGate === 'GATE2' && gates.includes('GATE2')) return btn('GATE2', '✅ Gate 2 Approve (HR)', 'btn700-emerald') + rej('GATE2');
      if (x.nextGate === 'GATE2') return '<span style="font-size:11px;color:#475569;font-weight:700;">⏳ Gate 1 done — awaiting HR Gate 2 (Rakesh)</span>';
      return '';
    }
    let out = '';
    if (gates.includes('L1')) out += btn('L1', scope === 'PARTNER_L1' ? '✅ Partner L1 Approve' : '✅ Approve (Partner)', 'btn700-emerald');
    if (gates.includes('OVERRIDE')) out += btn('OVERRIDE', '⚡ Override Approve', 'btn700-blue');
    if (gates.includes('L1')) out += rej('L1');
    else if (gates.includes('OVERRIDE')) out += rej('OVERRIDE');
    return out;
  }

  function onbConsoleHtmlV12143(d) {
    const items = (d && d.items) || [];
    const scope = (d && d.viewerScope) || '';
    const rows = filterOnbRowsV12143(items, ONB.filter, ONB.q);
    const cnt = { ALL: items.length, PENDING: items.filter(onbIsPending).length, APPROVED: items.filter(onbIsApproved).length };
    const pill = (id, lbl) => `<button type="button" class="btn700 ${ONB.filter === id ? 'btn700-blue' : 'btn700-soft'}" data-smyk12143-onb-pill="${id}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setOnbConsoleFilterV12143('filter','${id}')">${lbl} (${cnt[id]})</button>`;
    const clsPill = (c) => `<span style="font-size:10.5px;padding:1px 6px;border-radius:6px;font-weight:800;background:${c === 'BRAND_OWNED' ? '#ecfdf5' : c === 'ARPITA_JV' ? '#faf5ff' : '#eff6ff'};color:${c === 'BRAND_OWNED' ? '#047857' : c === 'ARPITA_JV' ? '#7e22ce' : '#1d4ed8'};">${c === 'BRAND_OWNED' ? 'Brand-Owned' : c === 'ARPITA_JV' ? 'Arpita JV' : 'Partner'}</span>`;
    const trail = (g) => ['GATE1', 'GATE2', 'L1', 'OVERRIDE'].filter((k) => g && g[k]).map((k) => `<div style="font-size:10.5px;color:${g[k].decision === 'APPROVE' ? '#047857' : '#b91c1c'};">${k} ${esc(g[k].decision)} · ${esc(String(g[k].by || '').split('@')[0])}</div>`).join('');
    return `<div data-smyk12143-onb-console="1" class="smyk12143-onb-console">
      <div class="card700" style="margin-bottom:12px;padding:12px 15px;">
        <div data-smyk12143-onb-banner="1" style="font-size:14px;font-weight:900;color:#0f172a;">🪪 ${esc(BANNER_V12143[scope] || 'Staff Onboarding Queue · Zero Salary View')}</div>
        <div style="font-size:12px;color:#475569;margin-top:3px;">Live PostgreSQL <code>samyak_staff_onboarding_v710</code> · Salary, CTC &amp; payroll sheet checks are hidden for this role (server-side).</div>
      </div>
      <div class="card700">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">${pill('ALL', 'All Submitted Forms')}${pill('PENDING', '⏳ Pending Verification')}${pill('APPROVED', '✅ Approved')}</div>
          <div style="display:flex;gap:6px;align-items:center;">
            <input class="filter700-input" id="smyk12143OnbSearch" style="min-width:240px;" placeholder="🔍 Search name, email, branch, ID..." value="${esc(ONB.q)}" oninput="window.setOnbConsoleFilterV12143('q', this.value)" />
            <button type="button" class="btn700 btn700-soft" onclick="window.reloadOnbConsoleV12143(true)">↻</button>
          </div>
        </div>
        <div class="tbl700-wrap smyk12143-onb-wrap" style="max-height:580px;overflow:auto;">
          <table class="tbl700">
            <thead><tr><th>Form ID &amp; Date</th><th>Submitted Employee Details</th><th>Branch, Role &amp; Shift</th><th>Network &amp; Gates</th><th class="smyk12143-onb-status-col">Status &amp; Approval</th></tr></thead>
            <tbody>
              ${rows.length ? rows.map((x) => `<tr data-smyk12143-onb-row="${esc(x.onboardingId)}" style="${onbIsPending(x) ? 'background:#eff6ff;' : ''}">
                <td><code>${esc(x.onboardingId)}</code><div style="font-size:11px;color:#64748b;">${esc(onbDate(x.submittedAt))}</div></td>
                <td><strong>${esc(x.fullName)}</strong><div style="font-size:11px;color:#475569;">${esc(x.email)}${x.mobile ? ' · ••••' + esc(String(x.mobile).replace(/\D/g, '').slice(-4)) : ''}</div></td>
                <td><strong>${esc(x.homeBranch)}</strong><div style="font-size:11px;color:#059669;font-weight:700;">${esc(x.role)}${x.employmentType ? ' · ' + esc(x.employmentType) : ''}${x.weeklyOff ? ' · Off: ' + esc(x.weeklyOff) : ''}</div></td>
                <td>${clsPill(x.branchClass)}${trail(x.gates)}</td>
                <td class="smyk12143-onb-status-col"><span class="sev710-pill ${onbIsApproved(x) ? 'sev710-ok' : onbIsRejected(x) ? 'sev710-bad' : 'sev710-warn'}">${esc(x.approvalStatus || x.nextGate)}</span>
                  <div style="margin-top:5px;display:flex;gap:4px;flex-wrap:wrap;align-items:center;">${onbActionsHtmlV12143(x, scope)}</div></td>
              </tr>`).join('') : `<tr><td colspan="5" style="text-align:center;padding:22px;color:#64748b;font-weight:700;">No onboarding forms match this filter.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>`;
  }

  async function fetchOnbConsoleV12143(force) {
    if (!force && ONB.data && Date.now() - ONB.at < 30000) return ONB.data;
    const r = await fetch('/api/v12143/onboarding/queue?scope=all', { credentials: 'same-origin', cache: 'no-store' }).catch(() => null);
    const d = r ? await r.json().catch(() => ({ ok: false })) : { ok: false, error: 'Network error' };
    if (d && d.ok) { ONB.data = d; ONB.at = Date.now(); }
    return d;
  }

  function paintOnbConsoleV12143() {
    if (!ONB.host || !document.body.contains(ONB.host)) return;
    const d = ONB.data;
    if (!d || !d.ok) {
      ONB.host.innerHTML = `<div class="card700"><h3>Onboarding Console</h3><p>${esc((d && d.error) || 'Onboarding queue is not available for your role.')}</p></div>`;
      return;
    }
    const hadFocus = document.activeElement && document.activeElement.id === 'smyk12143OnbSearch';
    ONB.host.innerHTML = onbConsoleHtmlV12143(d);
    if (hadFocus) { const i = document.getElementById('smyk12143OnbSearch'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  }

  window.renderOnboardingConsoleV12143 = async function (host) {
    if (!host) return false;
    ONB.host = host;
    host.innerHTML = '<div class="card700" style="padding:14px;">⏳ Loading live onboarding forms…</div>';
    await fetchOnbConsoleV12143(false);
    paintOnbConsoleV12143();
    return true;
  };

  window.reloadOnbConsoleV12143 = async function (force) {
    await fetchOnbConsoleV12143(Boolean(force));
    paintOnbConsoleV12143();
  };

  window.setOnbConsoleFilterV12143 = function (key, val) {
    ONB[key] = val;
    paintOnbConsoleV12143();
  };

  window.openOnboardingConsoleV12143 = function () {
    let m = document.getElementById('smyk12143OnbConsoleModal');
    if (m) m.remove();
    m = document.createElement('div');
    m.id = 'smyk12143OnbConsoleModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:2147480000;background:rgba(15,23,42,0.55);display:flex;align-items:flex-start;justify-content:center;padding:24px 12px;overflow:auto;';
    m.innerHTML = `<div style="background:#f8fafc;border-radius:16px;max-width:1180px;width:100%;padding:14px;box-shadow:0 24px 60px rgba(15,23,42,0.35);">
      <div style="display:flex;justify-content:flex-end;margin-bottom:6px;"><button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk12143OnbConsoleModal').remove()">✕ Close</button></div>
      <div id="smyk12143OnbConsoleModalHost"></div></div>`;
    document.body.appendChild(m);
    return window.renderOnboardingConsoleV12143(document.getElementById('smyk12143OnbConsoleModalHost'));
  };

  window.actOnbConsoleV12143 = async function (onboardingId, gate, decision, btn) {
    const isRej = decision === 'REJECT';
    const r = await decideInlineV12158(btn || (window.event && window.event.currentTarget), {
      label: isRej ? `Reject ${gate} for ${onboardingId}?` : `${gate === 'OVERRIDE' ? 'Override-approve' : 'Approve ' + gate} for ${onboardingId}?`,
      reason: isRej ? 'required' : 'optional', okLabel: isRej ? 'Reject' : 'Approve', danger: isRej,
      okText: isRej ? '✕ Rejected' : '✓ Approved', okBanner: `✓ ${gate} ${isRej ? 'rejected' : 'approved'} — ${onboardingId}`
    }, (note) => postJson('/api/v12143/onboarding/act', { onboardingId, gate, decision, note }));
    if (r && r.ok) { cache.at = 0; setTimeout(() => window.reloadOnbConsoleV12143(true), 900); }
  };

  // ---------------------------------------------------------------------------
  // Students table + HR tab: keep the Ask Kanha stage off the ACTIONS / STATUS & APPROVAL column and pager.
  // ---------------------------------------------------------------------------
  const KANHA_SEL = '#s137KanhaStage';
  const KANHA_CLEAR_TABS_V12143 = ['STUDENTS', 'HR'];
  function syncStudentsBodyClass() {
    const on = KANHA_CLEAR_TABS_V12143.includes(S().activeTab);
    document.body.classList.toggle('smyk12143-students-view', on);
    document.body.classList.toggle('smyk12143-hr-view', S().activeTab === 'HR');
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
    /* Gate 158: HR tab — keep the STATUS & APPROVAL column (last column) clear of the Ask Kanha stage. */
    @media (min-width: 900px) {
      body.smyk12143-hr-view #smyk700AppleOsStage { padding-right: 92px !important; }
    }
    .smyk12143-onb-console .smyk12143-onb-status-col { min-width: 210px; padding-right: 14px !important; }
  `;
  (document.head || document.documentElement).appendChild(css);
})();
