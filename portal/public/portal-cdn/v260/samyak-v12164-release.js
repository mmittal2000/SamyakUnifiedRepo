/*
 * Samyak One Portal — Same-instant check, cash cutover and masters review (Settings → Audit & Release Reports).
 * Inline cards only (no popups); plain words; every number carries an "As of HH:MM:SS IST" stamp.
 */
(function () {
  'use strict';
  if (window.SamyakV12164) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rs(n) { if (n == null) return '—'; var v = Math.round(Number(n) || 0); return (v < 0 ? '−' : '') + '₹' + Math.abs(v).toLocaleString('en-IN'); }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function (e) { return { ok: false, httpStatus: 0, error: (e && e.message) || 'Network error' }; });
  }
  var LABEL = { REVENUE: 'Brand-Owned revenue — Home, Performance and P&L', STUDENTS: 'Active students — Home and Students tab', CUSTODIANS: 'Custodian cash — card and drawer', REFUNDS: 'Refunds taken off in the month paid' };

  function renderParity(card) {
    card.innerHTML = '<div class="s163-h">🪔 Same-moment check</div><div class="s163-muted">Reading every screen at the same moment…</div>';
    return api('GET', '/api/v12164/parity').then(function (j) {
      if (!j.ok || !j.verdict) { card.innerHTML = '<div class="s163-h">🪔 Same-moment check</div><div class="s163-muted">' + esc(j.error || 'Not available for your login.') + '</div>'; return; }
      var rows = j.verdict.checks.map(function (c) {
        var vals = '';
        if (c.id === 'CUSTODIANS') vals = (c.values || []).map(function (x) { return esc(x.key) + ' ' + rs(x.card) + (x.diff ? ' / drawer ' + rs(x.drawer) : ''); }).join(' · ');
        else if (c.id === 'STUDENTS') vals = Object.keys(c.values || {}).map(function (k) { return esc(k) + ' ' + Number(c.values[k] || 0).toLocaleString('en-IN'); }).join(' · ');
        else vals = Object.keys(c.values || {}).map(function (k) { return esc(k === 'gross' ? 'Collected' : k === 'refunds' ? 'Refunds' : k === 'net' ? 'Net' : k) + ' ' + rs(c.values[k]); }).join(' · ');
        return '<div class="s163-row" style="gap:8px;padding:6px 0;border-top:1px solid #F1E4CC"><span class="s163-badge ' + (c.pass ? 's163-badge--ok' : 's163-badge--warn') + '">' + (c.pass ? '✅ Same' : '⚠️ Different') + '</span>' +
          '<span class="s163-strong">' + esc(LABEL[c.id] || c.label) + '</span><span class="s163-muted">' + vals + '</span></div>';
      }).join('');
      card.innerHTML = '<div class="s163-row s163-between"><div class="s163-h">🪔 Same-moment check</div><span class="s163-muted">' + esc(j.asOfIst) + '</span></div>' +
        '<div class="s163-muted">' + (j.verdict.pass ? 'Every screen shows the same numbers.' : 'At least one screen shows a different number — open the newest report.') + '</div>' + rows +
        '<div style="margin-top:8px"><button type="button" class="s163-btn s163-btn--ghost" data-s164-again>↻ Check again</button></div>';
      card.querySelector('[data-s164-again]').onclick = function () { renderParity(card); };
    });
  }

  function renderCash(card) {
    card.innerHTML = '<div class="s163-h">💰 Custodian cash</div><div class="s163-muted">Loading…</div>';
    return api('GET', '/api/v12164/custodians/status').then(function (j) {
      if (!j.ok) { card.innerHTML = '<div class="s163-h">💰 Custodian cash</div><div class="s163-muted">' + esc(j.error || 'Not available for your login.') + '</div>'; return; }
      var bal = (j.balances || []).map(function (b) { return '<span class="s163-chip">' + esc(b.name || b.key) + ' <strong>' + rs(b.balanceRs) + '</strong></span>'; }).join(' ');
      var waiting = (j.pushLog || []).filter(function (p) { return p.status !== 'PUSHED'; });
      var pushRows = (j.pushLog || []).map(function (p) {
        var st = { PLANNED: '⏳ Waiting', CLAIMED: '⏳ Sending', PUSHED: '✅ In the Sheet', FAILED_CHECK_SHEET: '⚠️ Please check the Sheet' }[p.status] || p.status;
        return '<div class="s163-row" style="gap:8px;padding:4px 0"><span>' + esc(st) + '</span><span class="s163-strong">' + esc(p.custodian_key) + '</span><span>' + (p.direction === 'CREDIT' ? 'Received ' : 'Paid out ') + rs(p.amount_rs) + '</span><span class="s163-muted">' + esc(String(p.entry_date).slice(0, 10)) + ' · ' + esc(p.for_branch || '') + (p.sheet_row ? ' · Sheet row ' + p.sheet_row : '') + '</span></div>';
      }).join('');
      card.innerHTML = '<div class="s163-row s163-between"><div class="s163-h">💰 Custodian cash</div><span class="s163-muted">' + esc(j.asOfIst) + '</span></div>' +
        (j.cutover ? '<div class="s163-muted">The portal is the cash master from ' + esc(j.cutover.cutover) + '. New entries are added to the Hisab Kitab Sheet from here.</div>' : '<div class="s163-muted">The cash cards still show the old figures until this release is applied.</div>') +
        '<div class="s163-row s163-wrap" style="gap:6px;margin:8px 0">' + bal + '</div>' + (pushRows ? '<div class="s163-h" style="font-size:14px">Entries going into the Sheet</div>' + pushRows : '') +
        (waiting.length && j.canPush ? '<div style="margin-top:8px"><button type="button" class="s163-btn s163-btn--marigold" data-s164-push>📤 Add ' + waiting.length + ' waiting entries to the Sheet</button> <span class="s163-muted" data-s164-msg></span></div>' : '');
      var b = card.querySelector('[data-s164-push]');
      if (b) b.onclick = function () {
        var msg = card.querySelector('[data-s164-msg]');
        if (b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = '✓ Press again to add them now'; msg.textContent = 'Received entries go first, then paid-out entries.'; return; }
        b.disabled = true; msg.textContent = '⏳ Adding…';
        api('POST', '/api/v12164/admin/hisab/push-missing', { confirm: 'PUSH' }).then(function (r) {
          msg.textContent = r.ok ? ('✓ ' + (r.pushed || 0) + ' added' + (r.failed ? ', ' + r.failed + ' need a check in the Sheet' : '')) : (r.error || 'Could not add them.');
          setTimeout(function () { renderCash(card); }, 1200);
        });
      };
    });
  }

  function renderMasters(card) {
    card.innerHTML = '<div class="s163-h">🗂 Masters to review</div><div class="s163-muted">Loading…</div>';
    return api('GET', '/api/v12164/masters/review').then(function (j) {
      if (!j.ok) { card.remove(); return; }
      var br = Array.isArray(j.unclassifiedBranches) ? j.unclassifiedBranches : [];
      var c = j.courses;
      card.innerHTML = '<div class="s163-h">🗂 Masters to review</div>' +
        (br.length ? '<details><summary class="s163-strong">' + br.length + ' branch rows have no type yet — suggestions</summary>' +
        br.map(function (b) { return '<div class="s163-row" style="gap:8px;padding:3px 0"><span class="s163-strong">' + esc(b.name || b.code) + '</span><span>→ ' + esc(b.suggestion) + '</span><span class="s163-muted">' + esc(b.why) + '</span></div>'; }).join('') +
        '<div class="s163-muted" style="margin-top:4px">Set the type in Branch Master; nothing changes on its own.</div></details>' : '<div class="s163-badge s163-badge--ok">✓ Every branch row has a type</div>') +
        (c ? '<div class="s163-muted" style="margin-top:6px">Courses: ' + c.standardNames + ' standard names, all found in the course master (' + c.matchedExact + ' exact, ' + c.matchedByAlias + ' by another spelling); ' + c.inMasterOnly + ' more courses are only in the master.</div>' : '') +
        '<div class="s163-muted">Lead sources grouped: ' + (j.leadSources || []).map(function (s) { return esc(s.pipeline === 'FRANCHISE' ? 'Franchise' : 'Retail') + ' · ' + esc(s.canonical_source); }).join(', ') + '</div>';
    });
  }

  function attach(host) {
    if (!host || host.querySelector('[data-s164-wrap]')) return;
    var wrap = document.createElement('div'); wrap.setAttribute('data-s164-wrap', '1');
    var p = document.createElement('div'); p.className = 's163-card';
    var c = document.createElement('div'); c.className = 's163-card';
    var m = document.createElement('div'); m.className = 's163-card';
    wrap.appendChild(p); wrap.appendChild(c); wrap.appendChild(m);
    host.insertBefore(wrap, host.firstChild);
    renderParity(p); renderCash(c); renderMasters(m);
  }

  function hook() {
    var V = window.SamyakV12163;
    if (!V || !V.renderReports || V.renderReports.__s164) return Boolean(V && V.renderReports && V.renderReports.__s164);
    var orig = V.renderReports;
    V.renderReports = function (host) {
      var r = orig.apply(this, arguments);
      Promise.resolve(r).then(function () { attach(host); });
      return r;
    };
    V.renderReports.__s164 = true;
    return true;
  }
  var tries = 0;
  (function wait() { if (!hook() && ++tries < 40) setTimeout(wait, 250); })();

  window.SamyakV12164 = { renderParity: renderParity, renderCash: renderCash, renderMasters: renderMasters };
})();
