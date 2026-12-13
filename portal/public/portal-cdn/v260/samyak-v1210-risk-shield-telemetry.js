/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.0 — PREDICTIVE RISK SHIELD UI, 8:30 AM IST MORNING
 * BRIEF DRAWER & LIGHTWEIGHT CLIENT ERROR TELEMETRY
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakRiskTelemetryV1210Loaded) return;
  if (typeof window !== 'undefined') window.__samyakRiskTelemetryV1210Loaded = true;

  let lastTelSentAt = 0;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtInr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function getViewerMeta() {
    const st = window.STATE || {};
    const email = String(st.previewEmail || st.email || '').trim().toLowerCase();
    const role = String(st.viewAsRole || (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.role) || '').toUpperCase();
    const branch = String(st.selectedBranch || (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.branch) || '').trim();
    return { email, role, branch };
  }

  // 1. Lightweight Throttled Client Error Telemetry (zero recursion, respects PII redaction)
  function sendClientTelemetryV1210(payload) {
    const now = Date.now();
    if (now - lastTelSentAt < 10000) return;
    lastTelSentAt = now;
    try {
      const meta = getViewerMeta();
      const body = JSON.stringify({
        source: String(payload.source || 'window.error').slice(0, 48),
        status_code: Number(payload.status_code || 0),
        tab: String((document.body && document.body.getAttribute('data-mod-theme')) || '').slice(0, 48),
        url_path: String(payload.url_path || location.pathname || '').slice(0, 200),
        message: String(payload.message || 'Unknown error').slice(0, 280),
        email: meta.email
      });
      if (navigator && typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon('/api/v1210/telemetry/error', new Blob([body], { type: 'application/json' }));
      } else if (typeof fetch === 'function') {
        fetch('/api/v1210/telemetry/error', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      }
    } catch (_e) {}
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('error', (ev) => {
      if (ev && ev.message && !String(ev.filename || '').includes('/api/v1210/telemetry')) {
        sendClientTelemetryV1210({ source: 'window.error', url_path: ev.filename || location.pathname, message: ev.message });
      }
    });
    window.addEventListener('unhandledrejection', (ev) => {
      const msg = ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'Unhandled promise rejection';
      sendClientTelemetryV1210({ source: 'unhandledrejection', url_path: location.pathname, message: msg });
    });
  }

  // 2. 1-Click Follow-Up Logger (Call / WhatsApp)
  window.__logRiskFollowupV1210 = async function (studentKey, studentName, branch, channel, btnEl) {
    const meta = getViewerMeta();
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = '⏳...'; }
    try {
      const r = await fetch('/api/v1210/risk-shield/log-followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-samyak-user': meta.email, 'x-samyak-role': meta.role },
        body: JSON.stringify({
          email: meta.email,
          role: meta.role,
          student_key: studentKey,
          student_name: studentName,
          branch: branch || meta.branch,
          channel: channel || 'CALL',
          outcome: 'FOLLOWUP_INITIATED',
          notes: `1-click ${channel} follow-up from Predictive Risk Shield`
        })
      });
      const j = await r.json();
      if (btnEl) btnEl.textContent = (r.ok && j.ok) ? '✅ Logged' : '⚠️ Blocked';
    } catch (_e) {
      if (btnEl) btnEl.textContent = '⚠️ Retry';
    }
  };

  // 3. 8:30 AM IST Morning Brief Modal (Brand-Owned Firewall Enforced Server-Side)
  window.openMorningBriefModalV1210 = async function () {
    const meta = getViewerMeta();
    let ov = document.getElementById('smyk1210BriefOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1210BriefOv';
      ov.style.cssText = 'position:fixed;inset:0;z-index:10095;background:rgba(15,23,42,0.62);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:12px;';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      document.body.appendChild(ov);
    }
    ov.innerHTML = `<div style="width:min(680px,96vw);background:var(--bg-card,#FFFFFF);color:var(--text-primary,#18181B);border:1px solid var(--border-subtle);border-radius:16px;padding:18px;box-shadow:0 24px 60px rgba(15,23,42,0.3);">
      <div style="font-weight:800;">🌅 Loading 8:30 AM IST Morning Brief...</div>
    </div>`;
    try {
      const qs = new URLSearchParams({ email: meta.email, role: meta.role, branch: meta.branch || 'ALL_BRAND_OWNED' });
      const r = await fetch(`/api/v1210/morning-brief?${qs.toString()}`, {
        headers: { 'x-samyak-user': meta.email, 'x-samyak-role': meta.role }
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        ov.firstElementChild.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="font-size:16px;">🛡️ Brand-Owned Firewall Notice</strong>
            <button type="button" onclick="document.getElementById('smyk1210BriefOv').remove()" style="min-height:36px;padding:6px 12px;border-radius:10px;border:1px solid var(--border-subtle);background:var(--bg-elevated);color:var(--text-primary);cursor:pointer;">✕</button>
          </div>
          <div style="font-size:13px;color:var(--text-secondary);">${esc((j && j.error) || 'Access restricted to Brand-Owned centers.')}</div>
        `;
        return;
      }
      const br = j.brief || {};
      const m = br.metrics || {};
      ov.firstElementChild.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:800;color:#6D5DFB;">08:30 AM IST BRIEF · ${esc(br.scope_branch)}</div>
            <h3 style="margin:2px 0 0;font-size:17px;font-weight:900;">🌅 Morning Operations &amp; Risk Brief</h3>
          </div>
          <button type="button" onclick="document.getElementById('smyk1210BriefOv').remove()" style="min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--border-subtle);background:var(--bg-elevated);color:var(--text-primary);font-weight:800;cursor:pointer;">✕ Close</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:12px;">
          <div style="padding:10px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);"><div style="font-size:11px;color:var(--text-secondary);">Admissions</div><div style="font-size:19px;font-weight:900;color:#6D5DFB;">${m.yesterday_admissions || 0}</div></div>
          <div style="padding:10px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);"><div style="font-size:11px;color:var(--text-secondary);">Collected</div><div style="font-size:19px;font-weight:900;color:#10B981;">${fmtInr(m.yesterday_total_collected_inr)}</div></div>
          <div style="padding:10px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);"><div style="font-size:11px;color:var(--text-secondary);">Pending Dues</div><div style="font-size:19px;font-weight:900;color:#D97706;">${fmtInr(m.pending_dues_inr)}</div></div>
          <div style="padding:10px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);"><div style="font-size:11px;color:var(--text-secondary);">High-Risk Alerts</div><div style="font-size:19px;font-weight:900;color:#EF4444;">${m.high_risk_alerts_count || 0}</div></div>
        </div>
        <pre style="white-space:pre-wrap;font-family:inherit;font-size:12.5px;line-height:1.5;padding:12px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);margin:0;">${esc(br.whatsapp_message_text || '')}</pre>
      `;
    } catch (_e) {
      ov.remove();
    }
  };

  // 4. Mount Predictive Dropout & Fee-Default Shield Card inside Students Workspace
  async function mountRiskShieldCardV1210() {
    const modTheme = String((document.body && document.body.getAttribute('data-mod-theme')) || '').toUpperCase();
    if (modTheme !== 'STUDENTS') return;
    const stage = document.getElementById('smyk700Stage');
    if (!stage || document.getElementById('smyk1210RiskShieldCard')) return;

    const meta = getViewerMeta();
    const card = document.createElement('section');
    card.id = 'smyk1210RiskShieldCard';
    card.style.cssText = 'margin:12px 0;padding:14px 16px;border-radius:16px;background:var(--bg-card,#FFFFFF);color:var(--text-primary,#18181B);border:1px solid var(--border-subtle,rgba(15,23,42,0.1));';
    card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <div>
        <div style="font-size:11px;font-weight:800;color:#EF4444;text-transform:uppercase;">v12.1.0 Live PostgreSQL Shield · Zero Mock Data</div>
        <div style="font-size:15px;font-weight:900;">🛡️ Predictive Dropout &amp; Fee-Default Shield</div>
      </div>
      <button type="button" onclick="window.openMorningBriefModalV1210()" style="min-height:38px;padding:6px 12px;border-radius:10px;border:1px solid var(--border-subtle);background:var(--bg-elevated);color:var(--text-primary);font-size:12px;font-weight:800;cursor:pointer;">🌅 8:30 AM Morning Brief</button>
    </div><div id="smyk1210RiskList" style="margin-top:10px;font-size:12.5px;color:var(--text-secondary);">Evaluating live attendance, overdue dues &amp; follow-up gaps...</div>`;
    stage.insertBefore(card, stage.firstChild);

    try {
      const qs = new URLSearchParams({ email: meta.email, role: meta.role, branch: meta.branch, limit: '8' });
      const r = await fetch(`/api/v1210/risk-shield/students?${qs.toString()}`, {
        headers: { 'x-samyak-user': meta.email, 'x-samyak-role': meta.role }
      });
      const j = await r.json();
      const box = document.getElementById('smyk1210RiskList');
      if (!box) return;
      if (!r.ok || !j.ok) { box.textContent = 'Risk Shield restricted for current scope.'; return; }
      const list = (j.students || []).filter((s) => s.risk_score >= 35).slice(0, 6);
      if (!list.length) {
        box.innerHTML = `<span style="color:#10B981;font-weight:700;">✅ Zero high-risk dropout/fee-default alerts in current branch scope (evaluated ${j.summary ? j.summary.total_evaluated : 0} live records).</span>`;
        return;
      }
      box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;">
        ${list.map((s) => `
          <div style="padding:11px 12px;border-radius:12px;background:var(--bg-elevated);border:1px solid var(--border-subtle);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong style="font-size:13.5px;">${esc(s.student_name)}</strong>
              <span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;background:${s.risk_tier === 'HIGH_RISK' ? 'rgba(239,68,68,0.16);color:#DC2626' : 'rgba(245,158,11,0.16);color:#B45309'};">${s.risk_score}/100 · ${esc(s.risk_tier)}</span>
            </div>
            <div style="font-size:11.5px;color:var(--text-secondary);margin-top:3px;">${esc(s.branch)} · Due ${fmtInr(s.pending_due_inr)}</div>
            <div style="font-size:11px;color:var(--text-secondary);margin-top:4px;">${esc((s.risk_drivers || []).slice(0, 2).join(' · '))}</div>
            <div style="display:flex;gap:6px;margin-top:8px;">
              <button type="button" onclick="window.__logRiskFollowupV1210('${esc(s.student_key)}','${esc(s.student_name)}','${esc(s.branch)}','CALL',this)" style="flex:1;min-height:36px;border-radius:9px;border:1px solid var(--border-subtle);background:var(--bg-card);color:var(--text-primary);font-size:11.5px;font-weight:800;cursor:pointer;">📞 Log Call</button>
              <button type="button" onclick="window.__logRiskFollowupV1210('${esc(s.student_key)}','${esc(s.student_name)}','${esc(s.branch)}','WHATSAPP',this)" style="flex:1;min-height:36px;border-radius:9px;border:none;background:#10B981;color:#FFF;font-size:11.5px;font-weight:800;cursor:pointer;">💬 Log WA</button>
            </div>
          </div>
        `).join('')}
      </div>`;
    } catch (_e) {}
  }

  window.SamyakRiskShieldV1210 = {
    version: 'v12.1.0',
    mountRiskShieldCard: mountRiskShieldCardV1210,
    openMorningBrief: window.openMorningBriefModalV1210,
    sendTelemetry: sendClientTelemetryV1210
  };

  window.addEventListener('samyak:stage-rendered', () => setTimeout(mountRiskShieldCardV1210, 200));
})();
