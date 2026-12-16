/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.49 (Gate 167) — Bolna AI 4-Desk UI
 *  - Admin → Rules: 🤖 Bolna AI 4-Desk Engine control table (ON/PAUSE, autopilot, caller, cap, window, today)
 *  - 🤖 AI Call buttons: Franchise Lead (Priya), Brand-Owned Student Lead (Riya), Student 360° (Meera + purpose),
 *    Support Ticket (Ananya) + 📞 recorded human call-back (Option 1)
 *  - Inline call panel: HTML5 <audio controls> streamed from the provider URL (never stored on Drive),
 *    summary, temperature / mood badge, 5 extracted fields, transcript.
 * ============================================================================ */
(function (window, document) {
  'use strict';
  if (window.__SMYK_V12149_BOLNA_DESKS__) return;
  window.__SMYK_V12149_BOLNA_DESKS__ = true;

  var META = null;
  var metaAt = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function api(path, opts) {
    var o = opts || {};
    return fetch(path, { method: o.method || 'GET', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: o.body ? JSON.stringify(o.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.__status = r.status; return j; }); })
      .catch(function () { return { ok: false, error: 'Network error', __status: 0 }; });
  }
  function toast(msg, bad) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.setAttribute('role', 'status');
    t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483000;max-width:92vw;padding:10px 16px;border-radius:12px;font:600 13px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);color:#fff;background:' + (bad ? '#b91c1c' : '#0f766e');
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 4200);
  }
  function loadMeta(force) {
    if (!force && META && Date.now() - metaAt < 60000) return Promise.resolve(META);
    return api('/api/v12138/bolna/desks-meta').then(function (j) { if (j && j.ok) { META = j; metaAt = Date.now(); } return META; });
  }

  var TAG_COLORS = {
    HOT: '#dc2626', HOT_VISIT_BOOKED: '#dc2626', ANGRY_URGENT: '#dc2626', CALLBACK_NOW: '#ea580c',
    WARM: '#ea580c', WARM_INTERESTED: '#ea580c', UPSET: '#ea580c', PTP_FEE_PROMISED: '#7c3aed', NEEDS_SUPPORT_CALLBACK: '#ea580c',
    COLD: '#2563eb', COLD_LATER: '#2563eb', CALM_INFO: '#0f766e', HAPPY_FEEDBACK: '#16a34a', ALREADY_JOINED: '#475569',
    NOT_INTERESTED_WRONG_NUMBER: '#475569', STUDENT_WRONG_NUMBER: '#475569'
  };
  function badge(txt, color) {
    if (!txt) return '';
    return '<span style="display:inline-block;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;color:#fff;background:' + (color || '#4f46e5') + '">' + esc(String(txt).replace(/_/g, ' ')) + '</span>';
  }
  function fmtWhen(s) { return s ? String(s).slice(0, 16).replace('T', ' ') : ''; }

  // ------------------------------------------------------------------ calls panel
  function renderCallsInto(host, type, id) {
    if (!host || !type || !id) return;
    host.innerHTML = '<div style="font-size:12px;color:#64748b;padding:6px 0">Loading AI call history…</div>';
    api('/api/v12138/bolna/entity-calls?type=' + encodeURIComponent(type) + '&id=' + encodeURIComponent(id)).then(function (j) {
      if (!j || !j.ok) { host.innerHTML = j && j.__status === 403 ? '' : '<div style="font-size:12px;color:#b91c1c">' + esc((j && j.error) || 'Could not load calls') + '</div>'; return; }
      var calls = (j.calls || []).filter(function (c) { return c.direction === 'RESULT' || c.recordingUrl || c.summary; });
      var human = j.humanCalls || [];
      if (!calls.length && !human.length) { host.innerHTML = '<div style="font-size:12px;color:#64748b;padding:4px 0">No AI or recorded calls yet.</div>'; return; }
      var html = '<div data-v12149-calls="1" style="display:grid;gap:8px;margin-top:6px">';
      calls.slice(0, 8).forEach(function (c) {
        var fields = (c.fields || []).filter(function (f) { return f && f.value; }).slice(0, 5);
        html += '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px;background:#fff">' +
          '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px">' +
            '<b>🤖 AI ' + esc(c.persona) + '</b>' + badge(c.tag, TAG_COLORS[c.tag]) + (c.mood && c.mood !== c.tag ? badge(c.mood, TAG_COLORS[c.mood]) : '') +
            (c.purpose ? badge(c.purpose, '#64748b') : '') +
            '<span style="color:#64748b">' + esc(fmtWhen(c.createdAt)) + (c.durationSec ? ' · ' + esc(c.durationSec) + 's' : '') + ' · ' + esc(c.status) + '</span>' +
            (c.triggeredBy ? '<span style="color:#475569;font-weight:700" data-v12161-triggered="1">Triggered by: ' + esc(c.triggeredBy) + '</span>' : '') +
          '</div>' +
          (c.recordingUrl ? '<audio controls preload="none" src="' + esc(c.recordingUrl) + '" style="width:100%;margin-top:6px;height:36px"></audio>' : '') +
          (c.summary ? '<div style="font-size:12.5px;margin-top:6px;line-height:1.45">' + esc(c.summary) + '</div>' : '') +
          (fields.length ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 10px;margin-top:6px;font-size:11.5px">' + fields.map(function (f) { return '<div><span style="color:#64748b">' + esc(f.label) + ':</span> <b>' + esc(f.value) + '</b></div>'; }).join('') + '</div>' : '') +
          (c.transcript ? '<details style="margin-top:6px;font-size:11.5px"><summary style="cursor:pointer;color:#4f46e5">Transcript</summary><div style="white-space:pre-wrap;max-height:220px;overflow:auto;margin-top:4px">' + esc(c.transcript) + '</div></details>' : '') +
        '</div>';
      });
      human.slice(0, 8).forEach(function (h) {
        html += '<div style="border:1px solid #d1fae5;border-radius:12px;padding:10px;background:#f0fdf4">' +
          '<div style="font-size:12px"><b>📞 Recorded call-back</b> · ' + esc(h.agent) + ' · ' + esc(fmtWhen(h.createdAt)) + (h.durationSec ? ' · ' + esc(h.durationSec) + 's' : '') + ' · ' + esc(h.status) + '</div>' +
          (h.recordingUrl ? '<audio controls preload="none" src="' + esc(h.recordingUrl) + '" style="width:100%;margin-top:6px;height:36px"></audio>' : '<div style="font-size:11.5px;color:#64748b;margin-top:4px">Recording appears here when the provider sends it.</div>') +
        '</div>';
      });
      host.innerHTML = html + '</div>';
    });
  }

  // ------------------------------------------------------------------ 1-click AI call
  function callEntity(desk, ids, btn, extra) {
    var body = Object.assign({ desk: desk }, ids || {}, extra || {});
    var orig = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Calling…'; }
    var done = function () { if (btn) { btn.disabled = false; btn.textContent = orig; } };
    return api('/api/v12138/bolna/call-lead', { method: 'POST', body: body }).then(function (r) {
      if (r && r.ok) { toast('🤖 ' + (r.summary || ('AI ' + (r.persona || '') + ' call ' + (r.status || 'queued')))); done(); return r; }
      if (r && r.code === 'OUTSIDE_CALLING_WINDOW_V12149') {
        return loadMeta().then(function (m) {
          if (m && m.canOverrideHours && !body.override_hours && btn) {
            // v12.1.61: inline confirmation bar (zero modal popups).
            done();
            inlineConfirm(btn, (r.error || 'Outside the calling window.') + ' Admin override for this single test call?', 'Call anyway', function () {
              callEntity(desk, ids, btn, Object.assign({}, extra || {}, { override_hours: true }));
            });
            return r;
          }
          toast(r.error || 'Outside calling hours', true); done(); return r;
        });
      }
      toast((r && r.error) || 'AI call could not start', true); done(); return r;
    });
  }

  // v12.1.61 (Gate 180): inline confirmation / input bars replace window.confirm / window.prompt (zero modal popups).
  function inlineBar(anchor, html) {
    var host = anchor && anchor.parentNode;
    if (!host) return null;
    var old = host.querySelector('[data-v12161-inline]'); if (old) old.remove();
    var bar = document.createElement('div');
    bar.setAttribute('data-v12161-inline', '1');
    bar.setAttribute('role', 'group');
    bar.style.cssText = 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;width:100%;margin:6px 0;padding:8px 10px;border-radius:10px;border:1px solid #fcd34d;background:#fffbeb;font-size:12px';
    bar.innerHTML = html;
    host.insertBefore(bar, anchor.nextSibling);
    var cancel = bar.querySelector('[data-v12161-cancel]'); if (cancel) cancel.onclick = function (ev) { ev.stopPropagation(); bar.remove(); };
    return bar;
  }
  function inlineConfirm(anchor, msg, okLabel, onOk) {
    var bar = inlineBar(anchor, '<span style="flex:1;min-width:180px">' + esc(msg) + '</span><button type="button" data-v12161-ok="1" ' + BTN + '>' + esc(okLabel || 'Confirm') + '</button><button type="button" data-v12161-cancel="1" ' + BTN + '>Cancel</button>');
    if (!bar) return;
    bar.querySelector('[data-v12161-ok]').onclick = function (ev) { ev.stopPropagation(); bar.remove(); onOk(); };
  }
  function recordedCallback(ticketId, btn, mobOverride) {
    var key = 'smyk12149_agent_mobile';
    var mob = mobOverride || '';
    try { if (!mob) mob = localStorage.getItem(key) || ''; } catch (_e) {}
    if (!/^[6-9]\d{9}$/.test(mob)) {
      var bar = inlineBar(btn, '<label style="flex:1;min-width:200px">Your 10-digit mobile (the provider rings you first, then the student): <input data-v12161-mob="1" inputmode="tel" maxlength="10" style="width:120px;padding:4px 6px;border-radius:6px;border:1px solid #cbd5e1"></label><button type="button" data-v12161-ok="1" ' + BTN + '>📞 Call me first</button><button type="button" data-v12161-cancel="1" ' + BTN + '>Cancel</button>');
      if (!bar) return Promise.resolve(null);
      return new Promise(function (resolve) {
        bar.querySelector('[data-v12161-ok]').onclick = function (ev) {
          ev.stopPropagation();
          var m = String(bar.querySelector('[data-v12161-mob]').value || '').replace(/\D/g, '').slice(-10);
          if (!/^[6-9]\d{9}$/.test(m)) { toast('Enter a valid 10-digit mobile', true); return; }
          try { localStorage.setItem(key, m); } catch (_e) {}
          bar.remove();
          resolve(recordedCallback(ticketId, btn, m));
        };
      });
    }
    if (btn) btn.disabled = true;
    return api('/api/v12138/telephony/call-student', { method: 'POST', body: { ticketId: ticketId, agentMobile: mob } }).then(function (r) {
      if (btn) btn.disabled = false;
      toast((r && (r.toast || r.error)) || 'Call-back request sent', !(r && r.ok));
      return r;
    });
  }

  // ------------------------------------------------------------------ Admin: 4-desk control table
  function renderAdminTable(host) {
    host.innerHTML = '<div style="font-size:12px;color:#64748b">Loading Bolna AI 4-Desk Engine…</div>';
    api('/api/v12138/bolna/config').then(function (j) {
      if (!j || !j.ok || !Array.isArray(j.desks)) { host.innerHTML = ''; return; }
      var rows = j.desks.map(function (d) {
        return '<tr data-desk="' + esc(d.desk) + '">' +
          '<td style="padding:6px"><b>' + esc(d.persona) + '</b><div style="font-size:11px;color:#64748b">' + esc(d.label) + ' · ' + esc(d.scope === 'BRAND_OWNED' ? '33 Brand-Owned only' : (d.scope === 'FRANCHISE' ? 'Franchise only' : 'All callers')) + '</div></td>' +
          '<td style="padding:6px"><label style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-k="enabled" ' + (d.enabled ? 'checked' : '') + '> ' + (d.enabled ? 'ON' : 'PAUSED') + '</label></td>' +
          '<td style="padding:6px">' + (d.autopilotSupported ? '<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-k="autopilotEnabled" ' + (d.autopilotEnabled ? 'checked' : '') + '> Auto</label>' : '<span style="font-size:11px;color:#94a3b8">Manual</span>') + '</td>' +
          '<td style="padding:6px"><input data-k="callerNumber" value="' + esc(d.callerNumber) + '" placeholder="Bolna default" style="width:130px"' + (d.desk === 'franchise' ? '' : ' title="Never the Franchise number"') + '></td>' +
          '<td style="padding:6px"><input data-k="dailyCap" type="number" min="1" max="2000" value="' + esc(d.dailyCap) + '" style="width:70px"></td>' +
          '<td style="padding:6px;white-space:nowrap"><input data-k="windowStartIst" value="' + esc(d.windowStartIst) + '" style="width:56px"> – <input data-k="windowEndIst" value="' + esc(d.windowEndIst) + '" style="width:56px"></td>' +
          '<td style="padding:6px;text-align:center"><b>' + esc(d.todayCallsCount) + '</b> / ' + esc(d.dailyCap) + '</td></tr>';
      }).join('');
      host.innerHTML = '<div style="border:1px solid #c7d2fe;border-radius:12px;padding:12px;margin-top:10px" data-v12149-desks="1">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px"><b>🤖 Bolna AI 4-Desk Engine</b>' +
        (j.desksTableReady ? '' : '<span style="font-size:11px;font-weight:800;color:#92400e">⚠️ Desk table not migrated yet (v12149/001)</span>') + '</div>' +
        '<div style="overflow:auto"><table style="width:100%;font-size:12px;border-collapse:collapse"><thead><tr style="text-align:left;color:#475569"><th style="padding:6px">Desk</th><th style="padding:6px">ON / PAUSE</th><th style="padding:6px">Autopilot</th><th style="padding:6px">Caller number</th><th style="padding:6px">Daily cap</th><th style="padding:6px">Window IST</th><th style="padding:6px">Today</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div style="display:flex;justify-content:flex-end;margin-top:8px"><button type="button" class="s137-btn pri" data-v12149-save="1">Save 4-Desk Config</button></div></div>';
      var save = host.querySelector('[data-v12149-save]');
      if (save) save.onclick = function () {
        var desks = Array.prototype.map.call(host.querySelectorAll('tr[data-desk]'), function (tr) {
          var g = function (k) { return tr.querySelector('[data-k="' + k + '"]'); };
          var out = { desk: tr.getAttribute('data-desk'), enabled: g('enabled').checked, callerNumber: g('callerNumber').value.trim(), dailyCap: Number(g('dailyCap').value), windowStartIst: g('windowStartIst').value.trim(), windowEndIst: g('windowEndIst').value.trim() };
          if (g('autopilotEnabled')) out.autopilotEnabled = g('autopilotEnabled').checked;
          return out;
        });
        save.disabled = true;
        api('/api/v12138/bolna/config', { method: 'POST', body: { desks: desks } }).then(function (r) {
          save.disabled = false;
          toast(r && r.ok ? '✅ Bolna 4-desk config saved' : ((r && r.error) || 'Save failed'), !(r && r.ok));
          if (r && r.ok) renderAdminTable(host);
        });
      };
    });
  }

  // ------------------------------------------------------------------ DOM wiring (one debounced observer)
  function aiBar(inner) {
    var d = document.createElement('div');
    d.setAttribute('data-v12149-bar', '1');
    d.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0';
    d.innerHTML = inner;
    return d;
  }
  var BTN = 'style="padding:6px 12px;border-radius:10px;border:1px solid #c7d2fe;background:#eef2ff;color:#3730a3;font-weight:800;font-size:12px;cursor:pointer"';

  function scan() {
    // Admin rules: attach after the classic Priya card.
    var legacy = document.querySelector('[data-v12138-bolna-config]');
    if (legacy && !legacy.parentNode.querySelector('[data-v12149-admin-host]')) {
      var h = document.createElement('div'); h.setAttribute('data-v12149-admin-host', '1');
      legacy.parentNode.insertBefore(h, legacy.nextSibling);
      renderAdminTable(h);
    }
    // v12.1.61 (Gate 180): paid AI features render only after /api/v12161/status says this viewer may use them.
    if (window.__SMYK_V12161_PAID__ !== 'OK') return;
    // Sales cockpit cards (franchise + retail) — host rendered by the cockpit.
    document.querySelectorAll('[data-ai-host12149]:not([data-v12149-done])').forEach(function (el) {
      el.setAttribute('data-v12149-done', '1');
      var parts = el.getAttribute('data-ai-host12149').split(':');
      renderCallsInto(el, parts[0], parts.slice(1).join(':'));
    });
    // Classic Franchise 360 drawer (v854): panel after the 🤖 AI Call button row.
    document.querySelectorAll('.smyk854-drawer button[onclick*="smyk12138TriggerBolnaAiCall"]:not([data-v12149-done])').forEach(function (b) {
      b.setAttribute('data-v12149-done', '1');
      var m = /smyk12138TriggerBolnaAiCall\('([^']+)'/.exec(b.getAttribute('onclick') || '');
      if (!m) return;
      var drawer = b.closest('.smyk854-drawer');
      if (!drawer || drawer.querySelector('[data-v12149-fran-panel="' + m[1] + '"]')) return;
      var host = document.createElement('div'); host.setAttribute('data-v12149-fran-panel', m[1]);
      var row = b.parentNode; row.parentNode.insertBefore(host, row.nextSibling);
      renderCallsInto(host, 'FRANCHISE_LEAD', m[1]);
    });
    // Student 360° modal: Meera with a purpose picker.
    document.querySelectorAll('#smyk12144LinkedHost[data-enrolment]:not([data-v12149-done])').forEach(function (el) {
      el.setAttribute('data-v12149-done', '1');
      var eid = el.getAttribute('data-enrolment');
      var purposes = ['FEE_REMINDER', 'FEEDBACK', 'CERTIFICATE_UPDATE', 'ALUMNI_JOBS', 'GENERAL_CHECKIN'];
      var bar = aiBar('<select data-v12149-purpose="1" style="padding:6px;border-radius:8px;font-size:12px">' + purposes.map(function (p) { return '<option value="' + p + '">' + p.replace(/_/g, ' ').toLowerCase() + '</option>'; }).join('') + '</select>' +
        '<button type="button" data-v12149-meera="1" ' + BTN + '>🤖 AI Call (Meera)</button><span style="font-size:11px;color:#64748b">Brand-Owned students only</span>');
      var panel = document.createElement('div');
      el.parentNode.insertBefore(bar, el); el.parentNode.insertBefore(panel, el);
      bar.querySelector('[data-v12149-meera]').onclick = function (ev) {
        callEntity('student_alumni', { enrollmentId: eid }, ev.currentTarget, { purpose: bar.querySelector('[data-v12149-purpose]').value }).then(function () { renderCallsInto(panel, 'STUDENT', eid); });
      };
      renderCallsInto(panel, 'STUDENT', eid);
    });
    // Helpdesk ticket cards: Ananya call, recorded human call-back, calls panel on demand.
    document.querySelectorAll('.smyk1219-tkt-card[data-tid]:not([data-v12149-done])').forEach(function (card) {
      card.setAttribute('data-v12149-done', '1');
      var tid = card.getAttribute('data-tid');
      var bar = aiBar('<button type="button" data-v12149-calls-btn="1" ' + BTN + '>🎧 Calls</button>' +
        '<button type="button" data-v12149-ananya="1" ' + BTN + '>🤖 AI Call (Ananya)</button>' +
        '<button type="button" data-v12149-human="1" ' + BTN + '>📞 Recorded call-back</button>');
      var panel = document.createElement('div');
      card.appendChild(bar); card.appendChild(panel);
      bar.querySelector('[data-v12149-calls-btn]').onclick = function (ev) { ev.stopPropagation(); renderCallsInto(panel, 'TICKET', tid); };
      bar.querySelector('[data-v12149-ananya]').onclick = function (ev) { ev.stopPropagation(); callEntity('student_support', { ticketId: tid }, ev.currentTarget); };
      bar.querySelector('[data-v12149-human]').onclick = function (ev) { ev.stopPropagation(); recordedCallback(tid, ev.currentTarget).then(function () { renderCallsInto(panel, 'TICKET', tid); }); };
    });
  }

  var pending = false;
  function schedule() { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; try { scan(); } catch (_e) {} }); }
  function boot() {
    scan();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.SamyakBolnaDesksV12149 = { callEntity: callEntity, renderCallsInto: renderCallsInto, recordedCallback: recordedCallback, renderAdminTable: renderAdminTable, loadMeta: loadMeta, rescan: schedule, inlineConfirm: inlineConfirm };
})(window, document);
