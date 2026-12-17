/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.61 (Gate 180) — Bolna fleet client UX
 *  1. Settings → Rules: ONE 🤖 Bolna AI 4-Desk Control Center (Priya · Riya · Meera · Ananya) — ON / PAUSE,
 *     Auto-Pilot (CMD-only; Priya Nurture-only 🔒), Caller Number, LLM Tier, Daily Cap, Window IST, Today +
 *     Save 4-Desk Config · ⚡ Sync & Tune All 4 Agents · 🩺 Live Health Check + Recorded Support Callback row.
 *  2. Settings → 📞 AI Call Logs master table (50 / page, server-side PG, Desk / Mood / Triggered By / Date / Search,
 *     inline ▶ Play <audio>).
 *  3. Franchise Leads CRM: 🤖 AI Nurture Pool pill (live PG count) + slide-in drawer, CMD-only 🤖 AI Call Top 25 with an
 *     inline confirmation bar.
 *  4. Paid-feature gate: Bolna AI buttons render only for viewers the server allows (Partners / non-Brand-Owned → none).
 * Zero window.prompt / confirm / alert. Zero modal backdrops.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk161Ux) return;
  window.__smyk161Ux = true;

  var ST = { status: null, nurture: null, nurtureAt: 0, logs: { page: 1, f: {} } };
  var PERSONA = { franchise: 'Priya', student_lead: 'Riya', student_alumni: 'Meera', student_support: 'Ananya' };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(method, url, body) {
    var h = { 'Content-Type': 'application/json' };
    if (window.__smykViewAsEmail) h['X-Samyak-User'] = window.__smykViewAsEmail;
    return fetch(url, { method: method, credentials: 'include', cache: 'no-store', headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return Object.assign({ httpStatus: r.status }, d || { ok: false, error: 'HTTP ' + r.status }); }); })
      .catch(function () { return { ok: false, httpStatus: 0, error: 'Network error' }; });
  }
  function istTime(s) {
    if (!s) return '';
    var d = new Date(new Date(s).getTime() + 19800000);
    return isNaN(d.getTime()) ? '' : d.toISOString().slice(5, 16).replace('T', ' ');
  }
  function dur(s) { s = Number(s) || 0; return s >= 60 ? Math.floor(s / 60) + 'm ' + (s % 60) + 's' : s + 's'; }
  function msg(host, text, bad) {
    var el = host && host.querySelector('[data-s161-msg]');
    if (!el) return;
    el.textContent = text || '';
    el.className = 's161-msg' + (bad ? ' s161-msg--bad' : (text ? ' s161-msg--ok' : ''));
  }
  function isCmd() { return Boolean(ST.status && ST.status.viewer && ST.status.viewer.isCmd); }

  // ------------------------------------------------------------------ status + paid gate ----
  function loadStatus() {
    return api('GET', '/api/v12161/status').then(function (j) {
      if (!j || !j.ok) return null;
      ST.status = j;
      window.__SMYK_V12161_STATUS__ = j;
      window.__SMYK_V12161_PAID__ = j.paidFeatures && j.paidFeatures.allowed ? 'OK' : 'BLOCKED';
      if (window.SamyakBolnaDesksV12149 && typeof window.SamyakBolnaDesksV12149.rescan === 'function') window.SamyakBolnaDesksV12149.rescan();
      schedule();
      return j;
    });
  }

  // ------------------------------------------------------------------ 1. Control Center ----
  var TIER_LABEL = { STANDARD: 'Standard $0.06/min', VALUE: 'Value $0.04/min · Gemma 4 26B' };
  function renderControlCenter(host) {
    if (!host) return;
    host.setAttribute('data-v12161-control-center', '1');
    host.setAttribute('data-s161-done', '1');
    host.innerHTML = '<div class="s161-card"><div class="s161-muted">Loading 🤖 Bolna AI 4-Desk Control Center…</div></div>';
    api('GET', '/api/v12138/bolna/config').then(function (j) {
      if (!j || !j.ok || !Array.isArray(j.desks)) { host.innerHTML = j && j.httpStatus === 403 ? '' : '<div class="s161-card s161-msg--bad">' + esc((j && j.error) || 'Bolna config unavailable') + '</div>'; return; }
      var cmd = Boolean(j.viewerIsCmd);
      var rows = j.desks.map(function (d) {
        var tier = d.llmTier || 'STANDARD';
        var auto = d.autopilotSupported
          ? '<label class="s161-sw" title="' + (cmd ? 'CMD-only toggle' : 'Only CMD can switch Auto-Pilot') + '"><input type="checkbox" data-k="autopilotEnabled" ' + (d.autopilotEnabled ? 'checked' : '') + (cmd ? '' : ' disabled') + '> ' + (d.autopilotEnabled ? 'Auto' : 'Off') + (d.desk === 'franchise' ? ' <span class="s161-lock">🔒 Nurture-only</span>' : '') + '</label>'
          : '<span class="s161-muted">Manual / inbound</span>';
        return '<tr data-desk="' + esc(d.desk) + '">' +
          '<td><b>' + esc(d.persona) + '</b><div class="s161-muted">' + esc(d.label) + ' · ' + esc(d.scope === 'BRAND_OWNED' ? 'Brand-Owned only' : (d.scope === 'FRANCHISE' ? 'Franchise only' : 'All callers')) + '</div></td>' +
          '<td><label class="s161-sw"><input type="checkbox" data-k="enabled" ' + (d.enabled ? 'checked' : '') + '> ' + (d.enabled ? 'ON' : 'PAUSED') + '</label></td>' +
          '<td>' + auto + '</td>' +
          '<td><input data-k="callerNumber" value="' + esc(d.callerNumber || '') + '" placeholder="' + esc(d.fleetNumber || 'Bolna default') + '" inputmode="tel" class="s161-in s161-in--num"></td>' +
          '<td><select data-k="llmTier" class="s161-in">' + ['STANDARD', 'VALUE'].map(function (t) { return '<option value="' + t + '"' + (t === tier ? ' selected' : '') + '>' + esc(TIER_LABEL[t]) + '</option>'; }).join('') + '</select></td>' +
          '<td><input data-k="dailyCap" type="number" min="1" max="2000" value="' + esc(d.dailyCap) + '" class="s161-in s161-in--cap"></td>' +
          '<td class="s161-nowrap"><input data-k="windowStartIst" value="' + esc(d.windowStartIst) + '" class="s161-in s161-in--t"> – <input data-k="windowEndIst" value="' + esc(d.windowEndIst) + '" class="s161-in s161-in--t"></td>' +
          '<td class="s161-c"><b>' + esc(d.todayCallsCount) + '</b> / ' + esc(d.dailyCap) + '</td></tr>';
      }).join('');
      var st = ST.status || {};
      var rc = st.recordedCallback || null;
      host.innerHTML = '<section class="s161-card" data-s161-cc="1">' +
        '<div class="s161-hdr"><b>🤖 Bolna AI 4-Desk Control Center</b><span class="s161-chip">' + (j.config && j.config.bolnaApiKeyConfigured ? '✅ BOLNA_API_KEY active' : '⚠️ BOLNA_API_KEY missing') + '</span>' +
          (j.desksTableReady ? '' : '<span class="s161-chip s161-chip--warn">Desk table not migrated (v12149/001)</span>') + '</div>' +
        '<div class="s161-scroll"><table class="s161-tbl"><thead><tr><th>Desk</th><th>ON / PAUSE</th><th>Auto-Pilot</th><th>Caller Number</th><th>LLM Tier</th><th>Daily Cap</th><th>Window IST</th><th>Today</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div class="s161-actions">' +
          '<button type="button" class="s161-btn s161-btn--pri" data-s161-save="1">Save 4-Desk Config</button>' +
          (st.canSync ? '<button type="button" class="s161-btn" data-s161-sync="1">⚡ Sync &amp; Tune All 4 Agents</button>' : '') +
          '<button type="button" class="s161-btn" data-s161-health="1">🩺 Live Health Check</button>' +
          '<span class="s161-msg" data-s161-msg="1" role="status"></span></div>' +
        '<div data-s161-result="1"></div>' +
        '<div class="s161-slim" data-s161-c2c="1"><b>📞 Recorded Support Callback (Option 1)</b> · Exotel / Tata Tele / Vobiz · ' +
          (rc ? (rc.configured ? '<span class="s161-ok">✅ Ready (' + esc(rc.provider) + ')</span>' : '<span class="s161-muted">Ready when keys are added (' + esc((rc.missing || []).join(', ')) + ')</span>') : '<span class="s161-muted">status loads with the health check</span>') + '</div>' +
        '</section>';
      bindControlCenter(host, cmd);
    });
  }
  function bindControlCenter(host, cmd) {
    var save = host.querySelector('[data-s161-save]');
    save.onclick = function () {
      var desks = Array.prototype.map.call(host.querySelectorAll('tr[data-desk]'), function (tr) {
        var g = function (k) { return tr.querySelector('[data-k="' + k + '"]'); };
        var out = { desk: tr.getAttribute('data-desk'), enabled: g('enabled').checked, callerNumber: g('callerNumber').value.trim(), llmTier: g('llmTier').value,
          dailyCap: Number(g('dailyCap').value), windowStartIst: g('windowStartIst').value.trim(), windowEndIst: g('windowEndIst').value.trim() };
        if (g('autopilotEnabled') && cmd) out.autopilotEnabled = g('autopilotEnabled').checked;
        return out;
      });
      save.disabled = true; msg(host, '⏳ Saving…');
      api('POST', '/api/v12138/bolna/config', { desks: desks }).then(function (r) {
        save.disabled = false;
        if (r && r.ok) { msg(host, '✓ Saved'); setTimeout(function () { renderControlCenter(host); }, 700); }
        else msg(host, (r && r.error) || 'Save failed', true);
      });
    };
    var sync = host.querySelector('[data-s161-sync]');
    if (sync) sync.onclick = function () {
      if (sync.getAttribute('data-armed') !== '1') {
        sync.setAttribute('data-armed', '1'); sync.textContent = '✓ Confirm: tune all 4 live agents';
        setTimeout(function () { if (sync.getAttribute('data-armed') === '1') { sync.removeAttribute('data-armed'); sync.innerHTML = '⚡ Sync &amp; Tune All 4 Agents'; } }, 6000);
        return;
      }
      sync.removeAttribute('data-armed'); sync.disabled = true; sync.textContent = '⏳ Tuning 4 agents…'; msg(host, '');
      api('POST', '/api/v12138/bolna/sync-all-agents', {}).then(function (r) {
        sync.disabled = false; sync.innerHTML = '⚡ Sync &amp; Tune All 4 Agents';
        var box = host.querySelector('[data-s161-result]');
        if (!r || !Array.isArray(r.results)) { msg(host, (r && r.error) || 'Sync failed', true); return; }
        msg(host, r.ok ? '✓ All 4 agents tuned' : 'Some agents need attention', !r.ok);
        box.innerHTML = '<table class="s161-tbl s161-tbl--res"><thead><tr><th>Agent</th><th>HTTP</th><th>Latency</th><th>Endpointing</th><th>Task-level</th><th>LLM tier</th><th>Notes</th></tr></thead><tbody>' +
          r.results.map(function (x) {
            var s = x.steps || {};
            var put = s.put ? (s.put.http ? 'HTTP ' + s.put.http + (s.verify ? (s.verify.promptsUnchanged ? ' · prompts unchanged' : ' · rolled back') : '') : esc(s.put.skipped || '')) : '—';
            return '<tr><td><b>' + esc(x.persona) + '</b></td><td class="' + (x.ok ? 's161-ok' : 's161-bad') + '">' + esc(x.httpStatus) + '</td><td>' + esc(x.latencyMs) + ' ms</td><td>' + esc((s.verify && s.verify.endpointingMs) || x.endpointingMs) + ' ms</td><td>' + put + '</td><td>' + esc((s.llm && (s.llm.tier + (s.llm.http ? ' · HTTP ' + s.llm.http : ''))) || '') + '</td><td class="s161-muted">' + esc((x.notes || []).concat(s.llm && s.llm.note ? [s.llm.note] : []).join(' · ')) + '</td></tr>';
          }).join('') + '</tbody></table>';
      });
    };
    host.querySelector('[data-s161-health]').onclick = function (ev) {
      var b = ev.currentTarget; b.disabled = true; msg(host, '⏳ Checking…');
      api('GET', '/api/v12138/bolna/health-check').then(function (r) {
        b.disabled = false;
        var box = host.querySelector('[data-s161-result]');
        if (!r || !Array.isArray(r.agents)) { msg(host, (r && r.error) || 'Health check failed', true); return; }
        msg(host, r.ok ? '✓ Fleet healthy' : 'Attention needed', !r.ok);
        var wa = r.whatsapp10777 || {};
        box.innerHTML = '<div class="s161-health">' +
          r.agents.map(function (a) { return '<span class="s161-hpill ' + (a.ok ? 's161-hpill--ok' : 's161-hpill--bad') + '">' + esc(a.persona) + ' · HTTP ' + esc(a.http) + (a.ms != null ? ' · ' + esc(a.ms) + ' ms' : '') + (a.endpointingMs ? ' · ' + esc(a.endpointingMs) + ' ms endpointing' : '') + '</span>'; }).join('') +
          (r.numbers || []).map(function (n) { return '<span class="s161-hpill ' + (n.inAccount ? 's161-hpill--ok' : 's161-hpill--bad') + '">' + esc(n.number) + ' · ' + esc(n.desks.join(' / ')) + ' · ' + (n.inAccount ? 'linked: ' + esc(n.linkedAgent || 'none') : 'not in Bolna account') + '</span>'; }).join('') +
          '<span class="s161-hpill ' + (r.inboundLookup && r.inboundLookup.ok && r.inboundLookup.ms <= 150 ? 's161-hpill--ok' : 's161-hpill--bad') + '">inbound-lookup · ' + esc(r.inboundLookup && r.inboundLookup.ms) + ' ms (budget 150)</span>' +
          '<span class="s161-hpill ' + (wa.approved ? 's161-hpill--ok' : 's161-hpill--bad') + '">WhatsApp 74138.10777 · ' + esc(wa.template || '') + ' · ' + esc(wa.status || 'UNKNOWN') + '</span>' +
          '<span class="s161-hpill ' + (r.migration && r.migration.remainingVarchar && r.migration.remainingVarchar.length === 0 ? 's161-hpill--ok' : 's161-hpill--bad') + '">VARCHAR columns left: ' + esc(r.migration && r.migration.remainingVarchar ? r.migration.remainingVarchar.length : '?') + '</span>' +
          '</div>';
        var rc = r.recordedCallback || {};
        var slim = host.querySelector('[data-s161-c2c]');
        if (slim) slim.innerHTML = '<b>📞 Recorded Support Callback (Option 1)</b> · Exotel / Tata Tele / Vobiz · ' + (rc.configured ? '<span class="s161-ok">✅ Ready (' + esc(rc.provider) + ')</span>' : '<span class="s161-muted">Ready when keys are added (' + esc((rc.missing || []).join(', ')) + ')</span>');
      });
    };
  }

  // ------------------------------------------------------------------ 2. AI Call Logs ----
  function renderCallLogs(host, opts) {
    if (!host) return;
    var o = opts || {};
    var f = ST.logs.f;
    if (o.franchiseOnly) f.desk = 'priya';
    host.innerHTML = '<section class="s161-card" data-s161-logs="1">' +
      '<div class="s161-hdr"><b>📞 AI Call Logs</b><span class="s161-chip" data-s161-total="1">…</span></div>' +
      '<div class="s161-filters">' +
        (o.franchiseOnly ? '' : '<select data-f="desk" class="s161-in"><option value="">All desks</option>' + ['priya', 'riya', 'meera', 'ananya'].map(function (d) { return '<option value="' + d + '"' + (f.desk === d ? ' selected' : '') + '>' + d.charAt(0).toUpperCase() + d.slice(1) + '</option>'; }).join('') + '</select>') +
        '<select data-f="mood" class="s161-in"><option value="">Mood / Temp</option>' + ['HOT', 'WARM', 'COLD', 'STUDENT_WRONG_NUMBER', 'HOT_VISIT_BOOKED', 'WARM_INTERESTED', 'ANGRY_URGENT', 'UPSET', 'CALM_INFO', 'PTP_FEE_PROMISED'].map(function (m) { return '<option value="' + m + '"' + (f.mood === m ? ' selected' : '') + '>' + m.replace(/_/g, ' ') + '</option>'; }).join('') + '</select>' +
        '<select data-f="triggeredBy" class="s161-in"><option value="">Triggered by</option></select>' +
        '<input data-f="from" type="date" class="s161-in" value="' + esc(f.from || '') + '" aria-label="From (IST)">' +
        '<input data-f="to" type="date" class="s161-in" value="' + esc(f.to || '') + '" aria-label="To (IST)">' +
        '<input data-f="q" class="s161-in s161-in--q" placeholder="Search name / mobile / summary" value="' + esc(f.q || '') + '">' +
        '<button type="button" class="s161-btn" data-s161-clear="1">✕ Clear</button>' +
      '</div>' +
      '<div class="s161-scroll"><table class="s161-tbl s161-tbl--logs"><thead><tr><th>Time IST</th><th>Desk</th><th>Caller</th><th>Triggered By</th><th>Duration</th><th>Mood / Temp</th><th>Summary</th><th>WA Kit</th><th></th></tr></thead><tbody data-s161-rows="1"><tr><td colspan="9" class="s161-muted">Loading…</td></tr></tbody></table></div>' +
      '<div class="s161-pager"><button type="button" class="s161-btn" data-s161-prev="1">‹ Prev</button><span data-s161-page="1"></span><button type="button" class="s161-btn" data-s161-next="1">Next ›</button></div>' +
      '</section>';
    var load = function () {
      var qs = Object.keys(f).filter(function (k) { return f[k]; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(f[k]); });
      qs.push('page=' + ST.logs.page);
      var tb = host.querySelector('[data-s161-rows]');
      api('GET', '/api/v12138/bolna/call-logs?' + qs.join('&')).then(function (r) {
        // v12.1.69: the person may have moved to another sub-tab while this loaded — nothing left to paint.
        if (!tb || !tb.isConnected || !host.querySelector('[data-s161-total]')) return;
        if (!r || !r.ok) { tb.innerHTML = '<tr><td colspan="9" class="s161-bad">' + esc((r && r.error) || 'Could not load AI call logs') + '</td></tr>'; return; }
        host.querySelector('[data-s161-total]').textContent = Number(r.total).toLocaleString('en-IN') + ' calls' + (r.scope === 'FRANCHISE' ? ' · Franchise scope' : '');
        host.querySelector('[data-s161-page]').textContent = 'Page ' + r.page + ' / ' + r.pages;
        host.querySelector('[data-s161-prev]').disabled = r.page <= 1;
        host.querySelector('[data-s161-next]').disabled = r.page >= r.pages;
        var by = host.querySelector('[data-f="triggeredBy"]');
        if (by && by.options.length <= 1) (r.triggeredByOptions || []).forEach(function (x) { var op = document.createElement('option'); op.value = x.name; op.textContent = x.name + ' (' + x.count + ')'; if (f.triggeredBy === x.name) op.selected = true; by.appendChild(op); });
        tb.innerHTML = (r.rows || []).length ? r.rows.map(function (c) {
          var kit = c.waKitStatus ? '<span class="s161-kit ' + (/^SENT/.test(c.waKitStatus) ? 's161-kit--ok' : 's161-kit--bad') + '" title="' + esc(c.waKitWamid || c.waKitStatus) + '">' + (/^SENT/.test(c.waKitStatus) ? '✅ Kit' : '⚠️ Kit') + '</span>' : '';
          var tag = c.temp || c.mood;
          return '<tr data-call="' + esc(c.callId) + '"><td class="s161-nowrap">' + esc(istTime(c.createdAt)) + '</td><td>' + esc(c.persona) + '</td>' +
            '<td><b>' + esc(c.callerName || '—') + '</b> <span class="s161-muted">' + esc(c.mobile) + '</span></td>' +
            '<td>' + esc(c.triggeredBy || '—') + '</td><td>' + esc(dur(c.durationSec)) + '</td>' +
            '<td>' + (tag ? '<span class="s161-tag s161-tag--' + esc(String(tag).toLowerCase()) + '">' + esc(String(tag).replace(/_/g, ' ')) + '</span>' : '') + '</td>' +
            '<td class="s161-sum" title="' + esc(c.summaryFull) + '">' + esc(c.summary) + '</td><td>' + kit + '</td>' +
            '<td>' + (c.recordingUrl ? '<button type="button" class="s161-btn s161-btn--sm" data-play="' + esc(c.recordingUrl) + '">▶ Play</button>' : '') + '</td></tr>';
        }).join('') : '<tr><td colspan="9" class="s161-muted">No AI calls match these filters.</td></tr>';
        tb.querySelectorAll('[data-play]').forEach(function (b) {
          b.onclick = function () {
            var cell = b.parentNode;
            var a = cell.querySelector('audio');
            if (a) { a.remove(); b.textContent = '▶ Play'; return; }
            a = document.createElement('audio'); a.controls = true; a.preload = 'none'; a.src = b.getAttribute('data-play'); a.className = 's161-audio';
            cell.appendChild(a); b.textContent = '■ Hide'; a.play().catch(function () {});
          };
        });
      });
    };
    host.querySelectorAll('[data-f]').forEach(function (el) {
      el.addEventListener(el.tagName === 'INPUT' && el.type !== 'date' ? 'input' : 'change', function () {
        f[el.getAttribute('data-f')] = el.value.trim(); ST.logs.page = 1;
        clearTimeout(el.__t); el.__t = setTimeout(load, el.type === 'date' || el.tagName === 'SELECT' ? 0 : 350);
      });
    });
    host.querySelector('[data-s161-clear]').onclick = function () { ST.logs.f = o.franchiseOnly ? { desk: 'priya' } : {}; ST.logs.page = 1; renderCallLogs(host, o); };
    host.querySelector('[data-s161-prev]').onclick = function () { ST.logs.page = Math.max(1, ST.logs.page - 1); load(); };
    host.querySelector('[data-s161-next]').onclick = function () { ST.logs.page += 1; load(); };
    load();
  }

  // ------------------------------------------------------------------ 3. AI Nurture Pool ----
  function nurtureCount(force) {
    if (!force && ST.nurture && Date.now() - ST.nurtureAt < 60000) return Promise.resolve(ST.nurture);
    return api('GET', '/api/v12161/franchise/nurture-pool?countOnly=1').then(function (r) { if (r && r.ok) { ST.nurture = r; ST.nurtureAt = Date.now(); } return ST.nurture; });
  }
  function decorateStrip(strip) {
    if (!ST.status || !ST.status.canNurture || strip.querySelector('[data-v12161-nurture]')) return;
    var wrap = document.createElement('span');
    wrap.setAttribute('data-v12161-nurture', '1');
    wrap.className = 's161-nwrap';
    wrap.innerHTML = '<button type="button" class="s161-npill" data-s161-npill="1" title="Cold / stale franchise leads eligible for AI Priya (never fresh < 48 h, hot stages, human-touched in 7 days, AI-called in 48 h or ≥ 3 AI attempts)">🤖 AI Nurture Pool <b data-s161-ncount="1">…</b></button>' +
      (ST.status.canBatch ? '<button type="button" class="s161-btn s161-btn--ai" data-s161-top="1">🤖 AI Call Top 25</button>' : '');
    var sp = strip.querySelector('.s60-sp');
    strip.insertBefore(wrap, sp || null);
    nurtureCount(false).then(function (r) { var b = wrap.querySelector('[data-s161-ncount]'); if (b) b.textContent = (r && r.count != null) ? Number(r.count).toLocaleString('en-IN') : '—'; });
    wrap.querySelector('[data-s161-npill]').onclick = openNurtureDrawer;
    var top = wrap.querySelector('[data-s161-top]');
    if (top) top.onclick = function () { confirmTop25(strip, top); };
  }
  function confirmTop25(strip, btn) {
    var host = strip.parentNode;
    var old = host.querySelector('[data-s161-confirm]'); if (old) old.remove();
    var bar = document.createElement('div');
    bar.setAttribute('data-s161-confirm', '1'); bar.setAttribute('role', 'group'); bar.className = 's161-confirm';
    bar.innerHTML = '<span>Start AI Priya on the top ' + 25 + ' AI Nurture Pool leads? Calling window, daily cap and the 48 h / 3-attempt rules are enforced by the server.</span>' +
      '<button type="button" class="s161-btn s161-btn--pri" data-ok="1">✓ Start 25 AI calls</button><button type="button" class="s161-btn" data-cancel="1">Cancel</button><span class="s161-msg" data-s161-msg="1" role="status"></span>';
    host.insertBefore(bar, strip.nextSibling);
    bar.querySelector('[data-cancel]').onclick = function () { bar.remove(); };
    bar.querySelector('[data-ok]').onclick = function (ev) {
      var ok = ev.currentTarget; ok.disabled = true; btn.disabled = true; msg(bar, '⏳ Starting…');
      api('POST', '/api/v12138/bolna/call-batch', { desk: 'franchise', source: 'AI_NURTURE_POOL' }).then(function (r) {
        btn.disabled = false;
        if (r && r.ok) { msg(bar, '✓ Batch ' + (r.batchId || '') + ' started · ' + (r.total || 0) + ' calls queued'); nurtureCount(true); setTimeout(function () { bar.remove(); }, 6000); }
        else { ok.disabled = false; msg(bar, (r && r.error) || 'Batch could not start', true); }
      });
    };
  }
  function drawer() {
    var d = document.getElementById('s161Drawer');
    if (d) return d;
    d = document.createElement('aside');
    d.id = 's161Drawer'; d.className = 's161-drawer'; d.setAttribute('aria-label', 'AI Nurture Pool');
    document.body.appendChild(d);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') d.classList.remove('s161-drawer--open'); });
    return d;
  }
  function openNurtureDrawer() {
    var d = drawer();
    d.classList.add('s161-drawer--open');
    d.innerHTML = '<div class="s161-dhdr"><b>🤖 AI Nurture Pool</b><span><button type="button" class="s161-btn s161-btn--sm" data-s161-dlogs="1">📞 AI Call Logs</button> <button type="button" class="s161-btn s161-btn--sm" data-s161-dclose="1" aria-label="Close">✕</button></span></div><div class="s161-dbody" data-s161-dbody="1"><div class="s161-muted">Loading…</div></div>';
    d.querySelector('[data-s161-dclose]').onclick = function () { d.classList.remove('s161-drawer--open'); };
    d.querySelector('[data-s161-dlogs]').onclick = function () { renderCallLogs(d.querySelector('[data-s161-dbody]'), { franchiseOnly: !(ST.status && ST.status.callLogsScope === 'ALL') }); };
    api('GET', '/api/v12161/franchise/nurture-pool?limit=50').then(function (r) {
      var body = d.querySelector('[data-s161-dbody]');
      if (!r || !r.ok) { body.innerHTML = '<div class="s161-bad">' + esc((r && r.error) || 'Could not load the pool') + '</div>'; return; }
      body.innerHTML = '<div class="s161-muted">' + Number(r.count).toLocaleString('en-IN') + ' eligible · cold / stale only · top 50 shown</div>' +
        '<table class="s161-tbl"><thead><tr><th>Lead</th><th>Stage</th><th>Owner</th><th>AI tries</th><th></th></tr></thead><tbody>' +
        (r.rows || []).map(function (x) {
          return '<tr><td><b>' + esc(x.name || x.leadId) + '</b><div class="s161-muted">' + esc(x.city) + ' · ' + esc(x.mobile) + (x.revivedAt ? ' · 🔥 AI Revived' : '') + '</div></td><td>' + esc(x.stage) + (x.temp ? ' · ' + esc(x.temp) : '') + '</td><td>' + esc(x.owner || 'Unassigned') + '</td><td class="s161-c">' + esc(x.aiAttempts) + '</td>' +
            '<td><button type="button" class="s161-btn s161-btn--sm s161-btn--ai" data-s161-call="' + esc(x.leadId) + '">🤖 AI Call</button></td></tr>';
        }).join('') + '</tbody></table>';
      body.querySelectorAll('[data-s161-call]').forEach(function (b) {
        b.onclick = function () {
          if (window.SamyakBolnaDesksV12149 && window.SamyakBolnaDesksV12149.callEntity) window.SamyakBolnaDesksV12149.callEntity('franchise', { leadId: b.getAttribute('data-s161-call') }, b);
        };
      });
    });
  }

  // ------------------------------------------------------------------ DOM wiring ----
  function scan() {
    document.querySelectorAll('[data-v12161-control-center]:not([data-s161-done])').forEach(function (h) { renderControlCenter(h); });
    if (ST.status && ST.status.canNurture) document.querySelectorAll('[data-s60-strip]').forEach(decorateStrip);
  }
  var pending = false;
  function schedule() { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; try { scan(); } catch (_e) { /* never break the page */ } }); }
  function boot() {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    // The session cookie is HttpOnly: just ask the server, retrying while signed out (login screen) for ~2 minutes.
    (function tryStatus(n) {
      loadStatus().then(function (j) { if (!j && n < 30) setTimeout(function () { tryStatus(n + 1); }, 4000); });
    })(0);
    schedule();
  }

  window.SamyakV12161 = { renderControlCenter: renderControlCenter, renderCallLogs: renderCallLogs, openNurtureDrawer: openNurtureDrawer, loadStatus: loadStatus, personas: PERSONA };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
