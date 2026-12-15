/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.44 — MEGA RELEASE UI
 *  Track 3  Single ✅ Tasks top tab (default 🔒 Only Me) with counted sub-tabs, 🎓 Certificates
 *           lifecycle pills, ⚙️ Settings & Config hub (4 sub-tabs), Admin branch benchmarks.
 *  Track 2  Restores the orphaned 🕵️ Audit Team Daily Report entry point (Tasks → Assigned).
 *  Track 4  💸 Staff payment request form + requester tracking + Shankar / CMD actions.
 *  Track 5  ✅ Approvals: Tier 1 live countdown · Tier 2 Approve All · Tier 3 blocked ·
 *           2-step Reject / Reconsider (Before → After) · CMD dry-run toggle.
 *  Track 7  Student 360° as a POPUP MODAL (table scroll preserved, Esc / outside click
 *           closes) + journey stepper, timeline, phone-linked courses, upsell + Pitch on WA.
 *  Track 8  🔍 Enrich Public Profile button + badge (kill switch respected server-side).
 * All access control is enforced by the server (403 / stripped payloads); this file
 * only renders what the API returns.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smykV12144Loaded) return;
  window.__smykV12144Loaded = true;

  const S = { hubTab: 'APPROVALS', hubView: 'ONLY_ME', certStage: 'ALL', settingsTab: 'BRANCHES', countdownTimer: null };
  window.__smykV12144State = S;

  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = (n) => (n == null || n === '' ? '—' : '₹' + Number(n).toLocaleString('en-IN'));
  const toast = (m, t) => { if (typeof window.showToast === 'function') window.showToast(m, t || 'info'); else console.log('[v12144]', m); };

  async function api(method, url, body) {
    try {
      const r = await fetch(url, {
        method,
        credentials: 'include',
        headers: Object.assign({ 'Content-Type': 'application/json' }, window.__smykViewAsEmail ? { 'X-Samyak-User': window.__smykViewAsEmail } : {}),
        body: body ? JSON.stringify(body) : undefined
      });
      let d = null;
      try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: `HTTP ${r.status}` });
    } catch (e) {
      return { ok: false, httpStatus: 0, error: 'Network error' };
    }
  }

  // --------------------------------------------------------------------------
  // Generic modal (Esc / outside click / ✕ close)
  // --------------------------------------------------------------------------
  function openModal(id, title, html, opts) {
    closeModal(id);
    const wrap = document.createElement('div');
    wrap.id = id;
    wrap.className = 'smyk12144-modal-wrap';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,.55);display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto;';
    wrap.innerHTML = `<div class="smyk12144-modal" style="background:#fff;border-radius:16px;max-width:${(opts && opts.width) || 980}px;width:100%;box-shadow:0 24px 60px rgba(0,0,0,.3);">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #e2e8f0;position:sticky;top:0;background:#fff;border-radius:16px 16px 0 0;z-index:2;">
        <div style="font-weight:900;font-size:16px;">${title}</div>
        <button type="button" data-close="1" aria-label="Close" style="border:none;background:#f1f5f9;border-radius:9px;padding:6px 11px;font-weight:900;cursor:pointer;">✕</button>
      </div>
      <div class="smyk12144-modal-body" style="padding:14px 16px;">${html}</div>
    </div>`;
    wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) closeModal(id); });
    wrap.querySelector('[data-close]').addEventListener('click', () => closeModal(id));
    document.body.appendChild(wrap);
    return wrap.querySelector('.smyk12144-modal-body');
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) { el.remove(); if (id === 'smyk12144Stu360' && typeof S.onClose360 === 'function') S.onClose360(); }
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const all = document.querySelectorAll('.smyk12144-modal-wrap');
    if (all.length) closeModal(all[all.length - 1].id);
  });
  window.closeModalV12144 = closeModal;

  // ==========================================================================
  // TRACK 7 — Student 360° popup modal
  // ==========================================================================
  function saveScroll() {
    const nodes = [document.scrollingElement || document.documentElement];
    document.querySelectorAll('#smyk700StudentBody, #smyk700AppleOsStage, .table700-wrap, [data-scroll-keep]').forEach((n) => nodes.push(n));
    return nodes.map((n) => [n, n.scrollTop, n.scrollLeft]);
  }
  function restoreScroll(saved) { (saved || []).forEach(([n, t, l]) => { try { n.scrollTop = t; n.scrollLeft = l; } catch (_e) {} }); }

  function stepperHtml(j) {
    if (!j || !j.steps) return '';
    return `<div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0 12px;">${j.steps.map((s, i) => `
      <div style="flex:1;min-width:110px;padding:7px 8px;border-radius:10px;font-size:11.5px;font-weight:800;text-align:center;
        background:${s.done ? '#dcfce7' : (i === j.currentIndex ? '#fef3c7' : '#f1f5f9')};color:${s.done ? '#166534' : (i === j.currentIndex ? '#92400e' : '#64748b')};">
        ${s.done ? '✓' : (i === j.currentIndex ? '●' : '○')} ${esc(s.label)}</div>`).join('')}</div>`;
  }

  async function renderLinked360(id, host) {
    const d = await api('GET', `/api/v12144/student360/${encodeURIComponent(id)}/linked`);
    if (!host.isConnected) return;
    if (!d.ok) { host.innerHTML = `<div style="color:#b91c1c;font-weight:700;">${esc(d.error || 'Linked profile unavailable.')}</div>`; return; }
    const st = d.student || {};
    const pl = d.phoneLinked || {};
    host.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:8px;">
        <div class="card700" style="padding:9px;"><div style="font-size:11px;color:#64748b;">Course</div><strong>${esc(st.course)}</strong></div>
        <div class="card700" style="padding:9px;"><div style="font-size:11px;color:#64748b;">Branch</div><strong>${esc(st.branch)}</strong></div>
        <div class="card700" style="padding:9px;"><div style="font-size:11px;color:#64748b;">Paid / Net</div><strong>${inr(st.totalPaidRs)} / ${inr(st.netFeeRs)}</strong></div>
        <div class="card700" style="padding:9px;"><div style="font-size:11px;color:#64748b;">Balance Due</div><strong style="color:${st.balanceDueRs > 0 ? '#b45309' : '#166534'};">${inr(st.balanceDueRs)}</strong></div>
        <div class="card700" style="padding:9px;"><div style="font-size:11px;color:#64748b;">Mobile</div><strong>${esc(st.mobile || '—')}</strong></div>
      </div>
      ${stepperHtml(d.journey)}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
        <button type="button" class="btn700 btn700-soft" onclick="window.closeModalV12144('smyk12144Stu360');window.navV700 && window.navV700('STUDENTS','DIRECTORY')">📋 Back to Table</button>
        <button type="button" class="btn700 btn700-soft" data-act="due">💳 Collect Due</button>
        <button type="button" class="btn700 btn700-soft" data-act="corr">✏️ Correction</button>
        <button type="button" class="btn700 btn700-soft" data-act="cert">🎓 Certificate</button>
        <button type="button" class="btn700 btn700-soft" data-act="enrich">🔍 Enrich Public Profile</button>
        <span id="smyk12144EnrichBadge" style="font-size:11.5px;font-weight:800;color:#64748b;align-self:center;"></span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">
        <div>
          <div style="font-weight:900;margin-bottom:6px;">📱 Phone-linked courses <span style="font-size:11px;color:#64748b;">(${esc(pl.matchKey)})</span></div>
          ${(pl.admissions || []).map((a) => `<div style="border:1px solid #e2e8f0;border-radius:10px;padding:7px 9px;margin-bottom:5px;font-size:12.5px;">
            <strong>${esc(a.course)}</strong> · ${esc(a.enrollmentId)} · ${esc(a.branch)}<br><span style="color:#64748b;">${esc(a.status)} · Paid ${inr(a.paidRs)} · Due ${inr(a.dueRs)}</span></div>`).join('') || '<div style="color:#64748b;font-size:12.5px;">No other admissions on this mobile.</div>'}
          ${(pl.leads || []).length ? `<div style="font-weight:800;margin:8px 0 4px;font-size:12.5px;">Enquiries (LeadOS)</div>${pl.leads.map((l) => `<div style="font-size:12px;color:#334155;">• ${esc(l.course)}${l.secondCourse ? ' + ' + esc(l.secondCourse) : ''} — ${esc(l.stage)} (${esc(l.bucket)})</div>`).join('')}` : ''}
          ${(pl.certificates || []).length ? `<div style="font-weight:800;margin:8px 0 4px;font-size:12.5px;">Certificates</div>${pl.certificates.map((c) => `<div style="font-size:12px;color:#334155;">• ${esc(c.course)} — ${esc(c.stage)}</div>`).join('')}` : ''}
          <div style="font-weight:900;margin:12px 0 6px;">💡 Next-course suggestions</div>
          ${(d.upsell || []).map((u, i) => `<div style="border:1px solid #c7d2fe;background:#eef2ff;border-radius:10px;padding:7px 9px;margin-bottom:5px;font-size:12.5px;display:flex;justify-content:space-between;gap:8px;align-items:center;">
            <span><strong>${esc(u.course)}</strong><br><span style="color:#475569;font-size:11.5px;">${u.liveFeeRs ? 'Live fee ' + inr(u.liveFeeRs) : 'No recent fee data'}</span></span>
            <button type="button" class="btn700 btn700-soft" data-pitch="${i}">💬 Pitch on WA</button></div>`).join('')}
        </div>
        <div>
          <div style="font-weight:900;margin-bottom:6px;">🕒 Timeline</div>
          ${(d.timeline || []).map((t) => `<div style="display:flex;gap:8px;font-size:12px;padding:4px 0;border-bottom:1px dashed #e2e8f0;"><span style="min-width:84px;color:#64748b;">${esc(String(t.at || '').slice(0, 10))}</span><span><strong>${esc(t.kind)}</strong> · ${esc(t.label)}</span></div>`).join('') || '<div style="color:#64748b;font-size:12.5px;">No events yet.</div>'}
        </div>
      </div>`;
    host.querySelectorAll('[data-pitch]').forEach((b) => b.addEventListener('click', () => {
      const u = (d.upsell || [])[Number(b.getAttribute('data-pitch'))];
      if (!u) return;
      if (d.waDirectAllowed && d.waNumber) window.open(`https://wa.me/${d.waNumber}?text=${encodeURIComponent(u.waPitchText)}`, '_blank', 'noopener');
      else { try { navigator.clipboard.writeText(u.waPitchText); toast('Pitch copied — send it from the branch WhatsApp.', 'success'); } catch (_e) { toast(u.waPitchText); } }
    }));
    const act = (k, fn) => { const b = host.querySelector(`[data-act="${k}"]`); if (b) b.addEventListener('click', fn); };
    act('due', () => { closeModal('smyk12144Stu360'); if (window.openQuickFormV751) window.openQuickFormV751('DUE_RECEIPT', id); else if (window.navV700) window.navV700('STUDENTS', 'FORMS'); });
    act('corr', () => { closeModal('smyk12144Stu360'); if (window.openQuickFormV751) window.openQuickFormV751('DATA_FEE_CORRECTION', id); else if (window.navV700) window.navV700('STUDENTS', 'FORMS'); });
    act('cert', () => { closeModal('smyk12144Stu360'); window.openCertificatesLifecycleV12144(id); });
    act('enrich', async () => {
      const badge = document.getElementById('smyk12144EnrichBadge');
      const r = await api('POST', '/api/v12144/enrichment/request', { personType: /COMPLETED|ALUMNI/i.test(st.status) ? 'ALUMNI' : 'STUDENT', personRef: st.enrollmentId, displayName: st.name, queryHint: `${st.course || ''} ${st.branch || ''}`.trim() });
      if (badge) badge.textContent = r.ok ? (r.enabled === false ? 'Enrichment is switched off' : (r.cached ? `Public profile: ${r.item && r.item.status}` : 'Queued — check back in a minute')) : (r.error || 'Not allowed');
    });
  }

  function install360Modal() {
    const cur = window.openStudent360DrawerV830;
    if (typeof cur !== 'function' || cur.__v12144Modal) return false;
    const wrapped = async function (enrolmentId) {
      const saved = saveScroll();
      const body = openModal('smyk12144Stu360', `🎓 Student 360° — ${esc(enrolmentId)}`, `
        <div id="smyk12144LinkedHost" data-enrolment="${esc(enrolmentId)}" style="margin-bottom:12px;">Loading linked profile…</div>
        <div id="smyk830InlineStudent360Host"></div>`, { width: 1100 });
      S.onClose360 = () => restoreScroll(saved);
      const host = body.querySelector('#smyk830InlineStudent360Host');
      const origScroll = host.scrollIntoView;
      host.scrollIntoView = function () {}; // never scroll the table underneath
      renderLinked360(enrolmentId, body.querySelector('#smyk12144LinkedHost'));
      let out;
      try { out = await cur.apply(this, arguments); } finally { host.scrollIntoView = origScroll; restoreScroll(saved); }
      return out;
    };
    wrapped.__v12144Modal = true;
    wrapped.__v852Wrapped = true; // the v852 wrapper already ran inside `cur`
    window.openStudent360DrawerV830 = wrapped;
    const origClose = window.closeStudent360DrawerV830;
    window.closeStudent360DrawerV830 = function () { closeModal('smyk12144Stu360'); if (typeof origClose === 'function') try { origClose(); } catch (_e) {} };
    return true;
  }
  let tries360 = 0;
  const t360 = setInterval(() => { install360Modal(); if (++tries360 > 40) clearInterval(t360); }, 500);
  window.openStudent360ModalV12144 = (id) => { install360Modal(); return window.openStudent360DrawerV830(id); };

  // ==========================================================================
  // TRACK 3 — Tasks hub (rendered into the existing ✅ Tasks top tab)
  // ==========================================================================
  window.renderTasksHubV12144 = async function (stage) {
    if (S.hubTab === 'LEGACY') return false; // Projects board & Admin Pending keep their renderers
    const hub = await api('GET', `/api/v12144/tasks/hub?view=${S.hubView}`);
    if (!hub.ok) return false; // fail-open to the legacy Tasks stage
    const tabs = hub.subTabs || [];
    stage.innerHTML = `
      <div class="card700" style="padding:12px 15px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h2 style="margin:0;font-size:18px;font-weight:900;">✅ Tasks</h2>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn700 ${S.hubView === 'ONLY_ME' ? 'btn700-amber' : 'btn700-soft'}" data-view="ONLY_ME">🔒 Only Me</button>
            ${hub.canSeeTeam ? `<button type="button" class="btn700 ${S.hubView === 'TEAM' ? 'btn700-amber' : 'btn700-soft'}" data-view="TEAM">📋 Team / All Pending</button>` : ''}
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
          ${tabs.map((t) => `<button type="button" data-hubtab="${esc(t.id)}" style="padding:6px 12px;border-radius:999px;border:1px solid ${S.hubTab === t.id ? '#0f172a' : '#cbd5e1'};background:${S.hubTab === t.id ? '#0f172a' : '#fff'};color:${S.hubTab === t.id ? '#fff' : '#0f172a'};font-weight:800;font-size:12.5px;cursor:pointer;">${esc(t.label)} <span style="opacity:.8;">${Number(t.count || 0)}</span></button>`).join('')}
          <button type="button" data-hubtab="ASSIGNED" style="padding:6px 12px;border-radius:999px;border:1px dashed #94a3b8;background:${S.hubTab === 'ASSIGNED' ? '#e2e8f0' : '#fff'};font-weight:800;font-size:12.5px;cursor:pointer;">📌 Assigned Tasks</button>
          <button type="button" data-hubtab="LEGACY" style="padding:6px 12px;border-radius:999px;border:1px dashed #cbd5e1;background:#fff;font-weight:700;font-size:12px;cursor:pointer;color:#475569;">🚀 Projects &amp; Admin Pending</button>
        </div>
        ${(hub.unavailable || []).length ? `<div style="font-size:11px;color:#b45309;margin-top:6px;">Counts unavailable: ${esc(hub.unavailable.join(', '))}</div>` : ''}
      </div>
      <div id="smyk12144HubBody"></div>`;
    stage.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { S.hubView = b.getAttribute('data-view'); window.renderTasksHubV12144(stage); }));
    stage.querySelectorAll('[data-hubtab]').forEach((b) => b.addEventListener('click', () => {
      S.hubTab = b.getAttribute('data-hubtab');
      if (S.hubTab === 'LEGACY') { if (typeof window.renderActiveStage === 'function') window.renderActiveStage(); else if (window.navV700) window.navV700('TASKS'); return; }
      window.renderTasksHubV12144(stage);
    }));
    const body = stage.querySelector('#smyk12144HubBody');
    const renderers = {
      APPROVALS: renderApprovals,
      CERTIFICATES: (el) => renderCertLifecycle(el, ''),
      STAFF_PAYMENTS: renderStaffPayments,
      CORRECTIONS: (el) => deepLink(el, '✏ Corrections', 'Corrections are worked in Students → Corrections & Approvals.', () => window.navV700 && window.navV700('STUDENTS', 'CORRECTIONS')),
      ONBOARDING: (el) => deepLink(el, '🧑‍💼 Onboarding', hub.zeroSalaryOnboarding ? 'Salary figures are never sent to your login (server-side redaction).' : 'Pending staff onboarding requests.', () => window.navV700 && window.navV700('HR', 'STAFF_ONBOARDING')),
      TICKETS: (el) => deepLink(el, '🎫 Tickets & Issues', 'Open tickets you raised or that are assigned to you.', () => { if (window.openHelpdeskV1219) window.openHelpdeskV1219(); else if (window.navV700) window.navV700('OPERATIONS'); }),
      ASSIGNED: (el) => renderAssigned(el, hub)
    };
    (renderers[S.hubTab] || renderers.APPROVALS)(body);
    return true;
  };

  function deepLink(el, title, note, go) {
    el.innerHTML = `<div class="card700" style="padding:14px;"><div style="font-weight:900;margin-bottom:4px;">${esc(title)}</div><div style="font-size:12.5px;color:#475569;margin-bottom:10px;">${esc(note)}</div><button type="button" class="btn700 btn700-amber">Open →</button></div>`;
    el.querySelector('button').addEventListener('click', go);
  }

  function renderAssigned(el, hub) {
    el.innerHTML = `<div class="card700" style="padding:14px;">
      <div style="font-weight:900;margin-bottom:6px;">📌 Assigned Tasks</div>
      <div style="font-size:12.5px;color:#475569;margin-bottom:10px;">Tasks assigned to you, with What → Why → How steps.</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn700 btn700-amber" data-a="mine">Open my assigned tasks</button>
        ${hub.isAuditTeam ? '<button type="button" class="btn700 btn700-soft" data-a="audit">🕵️ Audit Team Daily Report</button>' : ''}
      </div></div>`;
    const m = el.querySelector('[data-a="mine"]');
    if (m) m.addEventListener('click', () => { if (window.openUnifiedMyActionsV890) window.openUnifiedMyActionsV890(); else { S.hubTab = 'LEGACY'; if (window.navV700) window.navV700('TASKS'); } });
    const a = el.querySelector('[data-a="audit"]');
    if (a) a.addEventListener('click', () => { if (typeof window.openAuditTeamDailyDashboardV1048 === 'function') window.openAuditTeamDailyDashboardV1048(); else toast('Audit Team form is loading — try again in a moment.'); });
  }

  // ---------------- Approvals (Track 5) ----------------
  function fmtRemaining(ms) {
    if (!(ms > 0)) return 'due now';
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}h ${String(m).padStart(2, '0')}m working time`;
  }

  async function renderApprovals(el) {
    el.innerHTML = 'Loading approvals…';
    const d = await api('GET', '/api/v12144/approvals/queue');
    if (!d.ok) { el.innerHTML = `<div class="card700" style="padding:14px;color:#475569;">${esc(d.error || 'No approval queue for your role.')}</div>`; return; }
    const t = d.tiers || {};
    const row = (i, extra) => `<div style="border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin-bottom:6px;font-size:12.5px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <span><strong>${esc(i.id)}</strong> · ${esc(i.formType)} · ${esc(i.branch)} · ${esc(i.enrolmentId)}<br>
      <span style="color:#475569;">${inr(i.amountRs)} · ${esc(i.policyViolated)} · by ${esc(i.submitter)} · ${esc(i.createdAtIst)}</span>${extra || ''}</span>
      <span style="display:flex;gap:6px;align-items:center;">
        ${i.tier === 2 && Number(i.amountRs || 0) <= 2000 ? `<input type="checkbox" data-t2="${esc(i.id)}" checked title="Included in Approve All (≤ ₹2,000)">` : ''}
        <button type="button" class="btn700 btn700-soft" data-recon="${esc(i.id)}">↩ Reject / Reconsider</button></span></div>`;
    el.innerHTML = `
      <div style="font-size:12px;color:#475569;margin-bottom:8px;">Runner: <strong>${esc(d.runnerMode)}</strong> · Working hours Mon–Sat 10:00–19:00 IST (clock pauses overnight &amp; Sundays) · ${esc(d.nowIst)}</div>
      <div class="card700" style="padding:12px;margin-bottom:10px;border-left:4px solid #059669;">
        <div style="font-weight:900;margin-bottom:6px;">Tier 1 · Auto-approve after 6 working hours untouched (${(t.tier1 || []).length})</div>
        ${(t.tier1 || []).map((i) => row(i, `<br><span style="color:#047857;font-weight:800;" data-countdown="${Number(i.sla && i.sla.workingMsRemaining) || 0}" data-running="${i.sla && i.sla.clockRunning ? 1 : 0}" data-suffix="${i.sla && i.sla.autoApproveAtIst ? esc(' · auto at ' + i.sla.autoApproveAtIst) : ''}">⏱ ${esc(fmtRemaining(i.sla && i.sla.workingMsRemaining))}${i.sla && i.sla.autoApproveAtIst ? ' · auto at ' + esc(i.sla.autoApproveAtIst) : ''}</span>`)).join('') || '<div style="color:#64748b;font-size:12.5px;">Nothing waiting.</div>'}
      </div>
      <div class="card700" style="padding:12px;margin-bottom:10px;border-left:4px solid #d97706;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><span style="font-weight:700;">Tier 2 · Batch review (${(t.tier2 || []).length}) — never automatic · Approve All covers items ≤ ₹2,000</span>
        ${(t.tier2 || []).length ? '<button type="button" class="btn700 btn700-amber" data-approveall="1">✅ Approve All Selected</button>' : ''}</div>
        ${(t.tier2 || []).map((i) => row(i)).join('') || '<div style="color:#64748b;font-size:12.5px;">Nothing waiting.</div>'}
      </div>
      <div class="card700" style="padding:12px;border-left:4px solid #dc2626;">
        <div style="font-weight:900;margin-bottom:6px;">Tier 3 · Blocked — needs your decision (${(t.tier3 || []).length})</div>
        ${(t.tier3 || []).map((i) => row(i, `<br><span style="color:#b91c1c;">🤖 ${esc(i.recommendation)}</span>`)).join('') || '<div style="color:#64748b;font-size:12.5px;">Nothing blocked.</div>'}
      </div>`;
    const all = el.querySelector('[data-approveall]');
    if (all) all.addEventListener('click', async () => {
      const ids = Array.from(el.querySelectorAll('[data-t2]')).filter((c) => c.checked).map((c) => c.getAttribute('data-t2'));
      if (!ids.length) return toast('Select at least one item.');
      // v12.1.50: in-app two-tap confirm instead of a browser confirm() popup
      if (all.getAttribute('data-armed') !== '1') { all.setAttribute('data-armed', '1'); all.textContent = `Tap again to approve ${ids.length} item(s)`; setTimeout(() => { if (all.isConnected) { all.removeAttribute('data-armed'); all.textContent = '✅ Approve All Selected'; } }, 5000); return; }
      const r = await api('POST', '/api/v12144/approvals/batch-approve', { ids });
      toast(r.ok ? `Approved ${r.approved.length}, refused ${r.refused.length}` : (r.error || 'Failed'), r.ok ? 'success' : 'error');
      renderApprovals(el);
    });
    el.querySelectorAll('[data-recon]').forEach((b) => b.addEventListener('click', () => reconsiderFlow(b.getAttribute('data-recon'), () => renderApprovals(el))));
    if (S.countdownTimer) clearInterval(S.countdownTimer);
    S.countdownTimer = setInterval(() => {
      const nodes = el.querySelectorAll('[data-countdown]');
      if (!el.isConnected || !nodes.length) { clearInterval(S.countdownTimer); return; }
      nodes.forEach((n) => {
        if (n.getAttribute('data-running') !== '1') return; // clock paused outside working hours
        const left = Math.max(0, Number(n.getAttribute('data-countdown')) - 1000);
        n.setAttribute('data-countdown', String(left));
        n.textContent = `⏱ ${fmtRemaining(left)}${n.getAttribute('data-suffix') || ''}`;
      });
    }, 1000);
  }

  async function reconsiderFlow(id, done) {
    const p = await api('POST', `/api/v12144/approvals/${encodeURIComponent(id)}/reconsider`, { step: 'preview' });
    if (!p.ok) return toast(p.error || 'Not allowed', 'error');
    const pv = p.preview;
    const body = openModal('smyk12144Recon', '↩ Reject / Reconsider — Step 1 of 2', `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12.5px;">
        <div class="card700" style="padding:10px;"><div style="font-weight:900;margin-bottom:4px;">Before</div><pre style="white-space:pre-wrap;margin:0;">${esc(JSON.stringify(pv.before, null, 2))}</pre></div>
        <div class="card700" style="padding:10px;"><div style="font-weight:900;margin-bottom:4px;">After</div><pre style="white-space:pre-wrap;margin:0;">${esc(JSON.stringify(pv.after, null, 2))}</pre></div>
      </div>
      <div style="margin:10px 0;font-size:12.5px;">Mode: <strong>${esc(pv.mode === 'ATOMIC_ROLLBACK' ? 'Atomic rollback (fully reversible)' : 'Compensating cure (original action is not reversible)')}</strong></div>
      <textarea id="smyk12144ReconReason" rows="2" placeholder="Reason (required)" style="width:100%;padding:8px;border-radius:8px;border:1px solid #cbd5e1;"></textarea>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;">
        <button type="button" class="btn700 btn700-soft" data-x="cancel">Cancel</button>
        <button type="button" class="btn700 btn700-amber" data-x="next">Step 2: Confirm →</button></div>`, { width: 760 });
    body.querySelector('[data-x="cancel"]').addEventListener('click', () => closeModal('smyk12144Recon'));
    body.querySelector('[data-x="next"]').addEventListener('click', async () => {
      const reason = body.querySelector('#smyk12144ReconReason').value.trim();
      if (reason.length < 5) return toast('Please enter a reason.');
      if (!window.confirm('Step 2 of 2: apply this change now?')) return;
      const r = await api('POST', `/api/v12144/approvals/${encodeURIComponent(id)}/reconsider`, { step: 'confirm', reason });
      toast(r.ok ? 'Done.' : (r.error || 'Failed'), r.ok ? 'success' : 'error');
      if (r.ok) { closeModal('smyk12144Recon'); if (done) done(); }
    });
  }

  // ---------------- Certificates lifecycle (Track 3) ----------------
  async function renderCertLifecycle(el, q) {
    el.innerHTML = 'Loading certificates…';
    const d = await api('GET', `/api/v12144/certificates/lifecycle?stage=${encodeURIComponent(S.certStage)}&q=${encodeURIComponent(q || '')}`);
    if (!d.ok) { el.innerHTML = `<div class="card700" style="padding:14px;">${esc(d.error || 'Unavailable')}</div>`; return; }
    el.innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${(d.pills || []).map((p) => `<button type="button" data-stage="${esc(p.id)}" title="${esc(p.note || '')}" style="padding:5px 11px;border-radius:999px;border:1px solid ${S.certStage === p.id ? '#0d9488' : '#cbd5e1'};background:${S.certStage === p.id ? '#ccfbf1' : '#fff'};font-weight:800;font-size:12px;cursor:pointer;">${esc(p.label)} ${Number(p.count || 0)}</button>`).join('')}</div>
      ${(d.items || []).map((c) => `<div style="border:1px solid #e2e8f0;border-radius:10px;padding:7px 10px;margin-bottom:5px;font-size:12.5px;"><strong>${esc(c.name)}</strong> · ${esc(c.enrollmentId)} · ${esc(c.course)} · ${esc(c.branch)} <span style="float:right;color:#0f766e;font-weight:800;">${esc(c.pill)}${c.closedBranchRoute ? ' → ' + esc(c.closedBranchRoute) : ''}</span></div>`).join('') || '<div style="color:#64748b;">No certificates in this stage.</div>'}`;
    el.querySelectorAll('[data-stage]').forEach((b) => b.addEventListener('click', () => { S.certStage = b.getAttribute('data-stage'); renderCertLifecycle(el, q); }));
  }
  window.openCertificatesLifecycleV12144 = function (q) {
    const body = openModal('smyk12144Certs', '🎓 Certificates', '<div></div>', { width: 1000 });
    renderCertLifecycle(body.firstElementChild, q || '');
  };

  // ---------------- Staff payment requests (Track 4) ----------------
  const SPR_LABEL = {
    PENDING_SHANKAR_SCRUTINY: 'Stage 2 · Shankar scrutiny', RETURNED_TO_STAFF: 'Returned to you', PENDING_CMD_APPROVAL: 'Stage 3 · CMD approval',
    CMD_REJECTED: 'Rejected by CMD', APPROVED_PENDING_PAYMENT: 'Stage 4 · Approved, awaiting payment', PAID: 'Paid', SHANKAR_REJECTED: 'Rejected by Accounts'
  };
  async function renderStaffPayments(el) {
    const [mine, queue] = await Promise.all([api('GET', '/api/v12144/staff-payments?scope=mine'), api('GET', '/api/v12144/staff-payments?scope=queue')]);
    const card = (r) => `<div style="border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin-bottom:6px;font-size:12.5px;">
      <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;"><span><strong>${esc(r.requestId)}</strong> · ${inr(r.amountRs)} · ${esc(r.branch)} · ${esc(r.purpose)}</span>
      <span style="font-weight:800;color:#1d4ed8;">${esc(SPR_LABEL[r.status] || r.status)}</span></div>
      ${r.rejectReason ? `<div style="color:#b91c1c;">Reason: ${esc(r.rejectReason)}</div>` : ''}${r.shankarNote ? `<div style="color:#475569;">Accounts: ${esc(r.shankarNote)}</div>` : ''}
      ${r.paymentUtr ? `<div style="color:#166534;">Paid · ${esc(r.paymentMode)} · UTR ${esc(r.paymentUtr)}</div>` : ''}
      ${r.canAct ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">${actionButtons(r)}</div>` : ''}</div>`;
    el.innerHTML = `
      <div class="card700" style="padding:12px;margin-bottom:10px;">
        <div style="font-weight:900;margin-bottom:6px;">💸 New staff payment request</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:6px;">
          <input id="spr12144Branch" class="filter700-input" placeholder="Branch *">
          <input id="spr12144Amt" class="filter700-input" type="number" min="1" placeholder="Amount ₹ *">
          <select id="spr12144Cat" class="filter700-input"><option>BRANCH_EXPENSE</option><option>REIMBURSEMENT</option><option>ADVANCE</option><option>VENDOR</option><option>OTHER</option></select>
          <input id="spr12144Payee" class="filter700-input" placeholder="Payee name">
          <input id="spr12144Upi" class="filter700-input" placeholder="Payee UPI / bank">
          <input id="spr12144Bill" class="filter700-input" placeholder="Bill / proof link">
        </div>
        <textarea id="spr12144Purpose" rows="2" placeholder="Purpose * (what and why)" style="width:100%;margin-top:6px;padding:8px;border-radius:8px;border:1px solid #cbd5e1;"></textarea>
        <button type="button" class="btn700 btn700-amber" id="spr12144Submit" style="margin-top:6px;">Submit to Accounts →</button>
      </div>
      <div class="card700" style="padding:12px;margin-bottom:10px;"><div style="font-weight:900;margin-bottom:6px;">My requests</div>${(mine.items || []).map(card).join('') || '<div style="color:#64748b;">None yet.</div>'}</div>
      ${queue.ok ? `<div class="card700" style="padding:12px;"><div style="font-weight:900;margin-bottom:6px;">Payment queue</div>${(queue.items || []).map(card).join('') || '<div style="color:#64748b;">Queue is empty.</div>'}</div>` : ''}`;
    el.querySelector('#spr12144Submit').addEventListener('click', async () => {
      const v = (id) => (el.querySelector(id) || {}).value || '';
      const r = await api('POST', '/api/v12144/staff-payments', { branch: v('#spr12144Branch'), amountRs: Number(v('#spr12144Amt')), category: v('#spr12144Cat'), payeeName: v('#spr12144Payee'), payeeUpiOrBank: v('#spr12144Upi'), billUrl: v('#spr12144Bill'), purpose: v('#spr12144Purpose') });
      toast(r.ok ? `Submitted ${r.requestId}` : (r.error || 'Failed'), r.ok ? 'success' : 'error');
      if (r.ok) renderStaffPayments(el);
    });
    el.querySelectorAll('[data-spr]').forEach((b) => b.addEventListener('click', async () => {
      const [id, action] = b.getAttribute('data-spr').split('|');
      const payload = { action };
      if (['RETURN', 'REJECT'].includes(action)) { payload.reason = window.prompt('Reason / note (required)') || ''; if (!payload.reason) return; }
      if (action === 'PAY') {
        payload.paymentMode = window.prompt('Payment mode (UPI / NEFT / IMPS / CASH)') || '';
        payload.paymentUtr = window.prompt('UTR / reference') || '';
        payload.paymentProofUrl = window.prompt('Proof link') || '';
      }
      if (action === 'APPROVE' && !window.confirm('Approve this payment request?')) return;
      const r = await api('POST', `/api/v12144/staff-payments/${encodeURIComponent(id)}/action`, payload);
      toast(r.ok ? `Now: ${SPR_LABEL[r.status] || r.status}` : (r.error || 'Failed'), r.ok ? 'success' : 'error');
      renderStaffPayments(el);
    }));
  }
  function actionButtons(r) {
    const b = (a, l) => `<button type="button" class="btn700 btn700-soft" data-spr="${esc(r.requestId)}|${a}">${l}</button>`;
    if (r.status === 'PENDING_SHANKAR_SCRUTINY') return b('FORWARD', '➡ Forward to CMD') + b('RETURN', '↩ Return to staff') + b('REJECT', '✕ Reject');
    if (r.status === 'PENDING_CMD_APPROVAL') return b('APPROVE', '✅ Approve') + b('REJECT', '✕ Reject');
    if (r.status === 'APPROVED_PENDING_PAYMENT') return b('PAY', '💳 Mark Paid') + b('REJECT', '✕ Reject');
    if (r.status === 'RETURNED_TO_STAFF') return b('RESUBMIT', '🔁 Resubmit');
    return '';
  }

  // ==========================================================================
  // TRACK 3 — Settings & Config hub + branch benchmarks
  // ==========================================================================
  window.openSettingsHubV12144 = async function () {
    const d = await api('GET', '/api/v12144/settings/hub');
    if (!d.ok) return toast(d.error || 'Settings are for CMD and Admins.', 'error');
    const body = openModal('smyk12144Settings', '⚙️ Settings & Config', '<div id="smyk12144SetTabs"></div><div id="smyk12144SetBody"></div>', { width: 1000 });
    const draw = async () => {
      body.querySelector('#smyk12144SetTabs').innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">${d.subTabs.map((t) => `<button type="button" data-st="${esc(t.id)}" style="padding:6px 12px;border-radius:999px;border:1px solid ${S.settingsTab === t.id ? '#0f172a' : '#cbd5e1'};background:${S.settingsTab === t.id ? '#0f172a' : '#fff'};color:${S.settingsTab === t.id ? '#fff' : '#0f172a'};font-weight:800;font-size:12.5px;cursor:pointer;">${esc(t.label)}</button>`).join('')}</div>`;
      body.querySelectorAll('[data-st]').forEach((b) => b.addEventListener('click', () => { S.settingsTab = b.getAttribute('data-st'); draw(); }));
      const tab = d.subTabs.find((t) => t.id === S.settingsTab) || d.subTabs[0];
      const el = body.querySelector('#smyk12144SetBody');
      if (tab.id === 'BRANCHES') {
        const bm = await api('GET', '/api/v12144/admin/branch-benchmarks');
        el.innerHTML = `<div style="font-size:12px;color:#475569;margin-bottom:6px;">Ownership groups: ${(tab.ownershipGroups || []).map((g) => `${esc(g.g)} ${Number(g.n)}`).join(' · ') || '—'}</div>
          <div style="font-weight:900;margin:8px 0 4px;">Branch benchmarks (MTD) <span style="font-size:11px;color:#64748b;">${esc(bm.source || '')}</span></div>
          <table style="width:100%;font-size:12.5px;border-collapse:collapse;"><tr style="text-align:left;"><th>Branch</th><th>Collected</th><th>% of target</th><th>₹ gap</th></tr>
          ${(bm.items || []).map((x) => `<tr style="border-top:1px solid #e2e8f0;"><td>${esc(x.branch)}</td><td>${inr(x.collectedRs)}</td><td>${x.pctOfTarget == null ? '—' : esc(x.pctOfTarget) + '%'}</td><td>${x.gapRs == null ? '—' : inr(x.gapRs)}</td></tr>`).join('')}</table>
          ${bm.targetSource === 'NONE_CONFIGURED' ? '<div style="font-size:11.5px;color:#b45309;margin-top:6px;">No monthly targets configured yet — % and gap show “—”.</div>' : ''}`;
      } else if (tab.id === 'RULES') {
        const s = await api('GET', '/api/v12144/approvals/settings');
        const p = tab.autoApprover || {};
        el.innerHTML = `<div class="card700" style="padding:12px;font-size:12.5px;">
          <div style="font-weight:900;margin-bottom:6px;">🤖 AI auto-approver</div>
          Mode: <strong>${esc(s.runnerMode || p.mode)}</strong> · Tier 1 ≤ ${inr(p.tier1MaxRs)} · Tier 3 ≥ ${inr(p.tier3MinRs)} · ${esc(p.workingHours)} · auto after ${esc(p.autoAfterWorkingHours)} working hours
          ${s.canToggle ? `<div style="margin-top:8px;"><button type="button" class="btn700 btn700-soft" data-mode="DRY_RUN">Dry-run</button> <button type="button" class="btn700 btn700-amber" data-mode="LIVE">Live</button></div>` : ''}
          ${s.lastRun ? `<div style="margin-top:6px;color:#475569;">Last run ${esc(s.lastRun.atIst)}: ${Number(s.lastRun.eligible)} eligible, ${Number(s.lastRun.approved)} approved (${esc(s.lastRun.mode)})</div>` : ''}</div>`;
        el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', async () => {
          const m = b.getAttribute('data-mode');
          if (m === 'LIVE' && !window.confirm('Switch the auto-approver to LIVE? Tier-1 items will be approved automatically after 6 working hours.')) return;
          const r = await api('POST', '/api/v12144/approvals/settings', { runnerMode: m });
          toast(r.ok ? `Auto-approver: ${r.runnerMode}` : (r.error || 'Failed'), r.ok ? 'success' : 'error');
          draw();
        }));
      } else if (tab.id === 'INTEGRATIONS') {
        el.innerHTML = `<ul style="font-size:12.5px;">${(tab.items || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
      } else {
        el.innerHTML = '<div style="font-size:12.5px;">People & Access is managed in Admin → Users.</div><button type="button" class="btn700 btn700-amber" style="margin-top:8px;">Open →</button>';
        el.querySelector('button').addEventListener('click', () => { closeModal('smyk12144Settings'); if (window.navV700) window.navV700('ADMIN', 'USERS'); });
      }
    };
    draw();
  };

  // ==========================================================================
  // Hash routes
  // ==========================================================================
  function onHash() {
    const h = String(location.hash || '').toLowerCase();
    if (/^#\/tasks/.test(h)) {
      if (/by_me|only_me/.test(h)) S.hubView = 'ONLY_ME';
      if (S.hubTab === 'LEGACY') S.hubTab = 'APPROVALS';
      if (window.navV700) window.navV700('TASKS');
    } else if (/^#\/settings/.test(h)) window.openSettingsHubV12144();
    else if (/^#\/certificates/.test(h)) window.openCertificatesLifecycleV12144('');
  }
  window.addEventListener('hashchange', onHash);
  if (document.readyState === 'complete') setTimeout(onHash, 800); else window.addEventListener('load', () => setTimeout(onHash, 800));
})();
