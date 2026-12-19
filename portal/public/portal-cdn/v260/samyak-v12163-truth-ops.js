/**
 * Samyak One Portal v12.1.63 (Gate 182) — Truth & Ops client.
 *   1. Tasks → Approvals: one Unified Approvals Hub (🟢🟡🔴 rows: Why · Where · How, ⏳ → ✓ in place).
 *   2. Settings → 🏢 Branch Master (CMD edits type / status inline; Admins read) and 📑 Audit & Release Reports
 *      (run a self-audit, read, Copy, Export Markdown).
 *   3. Students → Attendance & Batches: batch list with filters + row actions and a right-side "+ Create Batch" drawer.
 *   4. Every "Brand-Owned (N)" label shows the live Branch Master count (no fixed numbers).
 * No modal anywhere: inline bars, inline expansions and a right-side drawer only.
 */
(function () {
  'use strict';
  if (window.SamyakV12163) return;

  var ST = { master: null, appr: { scope: 'mine', cat: '' }, batches: { status: 'ACTIVE', q: '', branch: '' } };
  // v12.1.77 (CMD 18-Dec-2026): Mamta's centres are pure franchise, not JV — shown under Franchise.
  var TYPE_LABEL = { BRAND_OWNED: 'Brand-Owned', FOCO: 'FOCO (franchise-operated, company-owned)', JV_ARPITA: 'Arpita’s JV', FRANCHISE: 'Franchise', HO: 'Head Office' };
  var STATUS_LABEL = { ACTIVE: 'Active', HOLD: 'On hold', CLOSED: 'Closed', ALIAS_MERGED: 'Merged into main centre' };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rs(n) { var v = Math.round(Number(n) || 0); return (v < 0 ? '−' : '') + '₹' + Math.abs(v).toLocaleString('en-IN'); }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', redirect: 'follow', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function (e) { return { ok: false, httpStatus: 0, error: (e && e.message) || 'Network error' }; });
  }
  function go(where) {
    if (!where) return;
    // v12.1.69: Tasks Hub tabs (e.g. ONBOARDING = Gate-1) are chosen inside the hub, not by the v700 sub-tab.
    if (where.hub === 'TASKS' && typeof window.setTasksHubTabV12153 === 'function') { try { window.setTasksHubTabV12153(where.sub); } catch (_e) { /* hub default */ } }
    if (window.navV700 && where.hub && where.sub) { try { window.navV700(where.hub, where.sub); } catch (_e) { location.hash = where.hash; } }
    else if (where.hash) location.hash = where.hash;
    if (where.q) setTimeout(function () {
      var box = document.querySelector('#smyk700AppleOsStage input[type="search"], #smyk700AppleOsStage input[placeholder*="earch"]');
      if (box) { box.value = where.q; box.dispatchEvent(new Event('input', { bubbles: true })); }
    }, 600);
  }
  function note(host, kind, text) {
    var bar = host.querySelector('[data-s163-note]');
    if (!bar) { bar = document.createElement('div'); bar.setAttribute('data-s163-note', '1'); host.insertBefore(bar, host.firstChild); }
    bar.className = 's163-note s163-note--' + kind; bar.textContent = text;
    clearTimeout(bar._t); bar._t = setTimeout(function () { if (bar.parentNode) bar.parentNode.removeChild(bar); }, 6000);
  }

  // ------------------------------------------------------------------ Branch Master (shared) ----
  function loadMaster(force) {
    if (ST.master && !force && Date.now() - ST.master._at < 60000) return Promise.resolve(ST.master);
    return api('GET', '/api/v12163/branches/master').then(function (j) { if (j && j.ok && typeof j.brandOwnedCount === 'number' && Array.isArray(j.brandOwned)) { j._at = Date.now(); ST.master = j; relabel(); } return ST.master; });
  }
  // "🏢 Brand-Owned (33)" / "(27)" / "(34)" anywhere → the live count.
  function relabel(root) {
    if (!ST.master || !ST.master.brandOwnedCount) return;
    var n = ST.master.brandOwnedCount;
    var re = /(Brand[- ]Owned(?: Hubs?| Centres?| Centers?)?\s*)\((?:2[0-9]|3[0-9])\)/g;
    var scope = root || document.body;
    if (!scope) return;
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null); var t; var hits = [];
    while ((t = w.nextNode())) { if (re.test(t.nodeValue)) hits.push(t); re.lastIndex = 0; }
    hits.forEach(function (x) { var v = x.nodeValue.replace(re, '$1(' + n + ')'); if (v !== x.nodeValue) x.nodeValue = v; });
  }

  function renderBranchMaster(host) {
    host.innerHTML = '<div class="s163-card"><div class="s163-h">🏢 Branch Master</div><div class="s163-muted">Loading centres…</div></div>';
    return api('GET', '/api/v12163/branches/master').then(function (j) {
      if (!j.ok || typeof j.brandOwnedCount !== 'number') { host.innerHTML = '<div class="s163-card s163-err">' + esc(j.error || 'Not available for your login.') + '</div>'; return; }
      ST.master = j; j._at = Date.now(); relabel();
      var f = host._s163f || { q: '', type: '' };
      host._s163f = f;
      var rows = (j.centres || []).filter(function (c) {
        if (f.type && (c.ownershipType || 'NONE') !== f.type) return false;
        return !f.q || String(c.canonical).toLowerCase().indexOf(f.q.toLowerCase()) >= 0;
      });
      var counts = j.counts || {};
      var chips = Object.keys(TYPE_LABEL).map(function (t) {
        var n = Object.keys(counts).filter(function (k) { return k.indexOf(t + ':') === 0; }).reduce(function (s, k) { return s + counts[k]; }, 0);
        return '<button type="button" class="s163-chip' + (f.type === t ? ' is-on' : '') + '" data-s163-type="' + t + '">' + esc(TYPE_LABEL[t].split(' (')[0]) + ' <b>' + n + '</b></button>';
      }).join('') + (j.unclassifiedCount ? '<button type="button" class="s163-chip s163-chip--warn' + (f.type === 'NONE' ? ' is-on' : '') + '" data-s163-type="NONE">Needs a type <b>' + j.unclassifiedCount + '</b></button>' : '');
      var canEdit = Boolean(j.canEdit);
      var sel = function (name, cur, opts, lab) {
        return '<select class="s163-in" data-s163-edit="' + name + '"' + (canEdit ? '' : ' disabled') + '>' + (cur ? '' : '<option value="">—</option>') +
          opts.map(function (o) { return '<option value="' + o + '"' + (o === cur ? ' selected' : '') + '>' + esc(lab[o]) + '</option>'; }).join('') + '</select>';
      };
      host.innerHTML = '<div class="s163-card">' +
        '<div class="s163-row s163-between"><div><div class="s163-h">🏢 Branch Master</div><div class="s163-muted">Brand-Owned = Brand-Owned or FOCO centres that are Active. Every screen counts from this list.</div></div>' +
        '<div class="s163-kpi s163-kpi--emerald"><div class="s163-kpi-v">' + j.brandOwnedCount + '</div><div class="s163-kpi-l">Brand-Owned centres</div></div></div>' +
        '<div class="s163-row s163-wrap" style="margin-top:8px">' + chips + '<input class="s163-in s163-search" type="search" placeholder="Search a centre" value="' + esc(f.q) + '" data-s163-q></div>' +
        (canEdit ? '' : '<div class="s163-muted" style="margin-top:6px">' + (j.editable ? 'Only CMD can change a type or status.' : 'Editing turns on after the release data step.') + '</div>') +
        '<div class="s163-table"><div class="s163-tr s163-th"><span>Centre</span><span>Type</span><span>Status</span><span>Other names</span></div>' +
        rows.map(function (c) {
          return '<div class="s163-tr" data-s163-canon="' + esc(c.canonical) + '"><span class="s163-strong">' + esc(c.canonical) + '</span><span>' + sel('ownershipType', c.ownershipType, Object.keys(TYPE_LABEL), TYPE_LABEL) +
            '</span><span>' + sel('status', c.status, ['ACTIVE', 'HOLD', 'CLOSED', 'ALIAS_MERGED'], STATUS_LABEL) + '</span><span class="s163-muted">' + esc((c.aliases || []).map(function (a) { return a.name; }).slice(0, 3).join(' · ')) + '</span></div>';
        }).join('') + '</div></div>';
      host.querySelectorAll('[data-s163-type]').forEach(function (b) { b.onclick = function () { f.type = f.type === b.getAttribute('data-s163-type') ? '' : b.getAttribute('data-s163-type'); renderBranchMaster(host); }; });
      var qi = host.querySelector('[data-s163-q]');
      if (qi) qi.onchange = function () { f.q = qi.value; renderBranchMaster(host); };
      host.querySelectorAll('[data-s163-edit]').forEach(function (s) {
        s.onchange = function () {
          var tr = s.closest('[data-s163-canon]'); var canon = tr.getAttribute('data-s163-canon');
          var body = {}; body[s.getAttribute('data-s163-edit')] = s.value;
          tr.classList.add('is-busy');
          api('PATCH', '/api/v12163/branches/master/' + encodeURIComponent(canon), body).then(function (r) {
            tr.classList.remove('is-busy');
            if (r.ok) { ST.master = r; r._at = Date.now(); relabel(); note(host, 'ok', '✓ Saved ' + canon + ' — every screen now uses it.'); setTimeout(function () { renderBranchMaster(host); }, 400); }
            else note(host, 'err', r.error || 'Could not save.');
          });
        };
      });
    });
  }

  // ------------------------------------------------------------------ Reports ----
  function renderReports(host) {
    host.innerHTML = '<div class="s163-card"><div class="s163-h">📑 Audit & Release Reports</div><div class="s163-muted">Loading…</div></div>';
    return api('GET', '/api/v12163/reports').then(function (j) {
      if (!j.ok || !Array.isArray(j.reports)) { host.innerHTML = '<div class="s163-card s163-err">' + esc(j.error || 'Not available for your login.') + '</div>'; return; }
      var kindLabel = { SELF_AUDIT_AM: '🌅 Morning check', SELF_AUDIT_PM: '🌙 Evening check', SELF_AUDIT_MANUAL: '🔎 On-demand check', DRY_RUN: '🧪 Release rehearsal', RELEASE_LIVE: '🚀 Release' };
      host.innerHTML = '<div class="s163-card"><div class="s163-row s163-between"><div><div class="s163-h">📑 Audit & Release Reports</div>' +
        '<div class="s163-muted">Checks run by themselves at 9:00 AM and 8:00 PM. CMD gets an e-mail when anything needs a look.</div></div>' +
        '<div class="s163-row" style="gap:6px">' + (j.canReconcile ? '<button type="button" class="s163-btn s163-btn--marigold" data-s163-recon>🔄 Reconcile cash with Hisab Kitab</button>' : '') +
        '<button type="button" class="s163-btn s163-btn--royal" data-s163-run>▶ Run a check now</button></div></div>' +
        '<div class="s163-table">' + ((j.reports || []).map(function (r) {
          return '<details class="s163-rep" data-s163-rep="' + r.report_id + '"><summary><span class="s163-badge ' + (r.status === 'ALL_CLEAR' ? 's163-badge--ok' : 's163-badge--warn') + '">' + (r.status === 'ALL_CLEAR' ? '✅ All clear' : '⚠️ Look at') + '</span> ' +
            '<span class="s163-strong">' + esc(kindLabel[r.kind] || r.kind) + '</span> · ' + esc(r.title) + ' <span class="s163-muted">· ' + esc(new Date(r.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })) +
            (r.emailed_at ? ' · ✉️ e-mailed' : '') + '</span></summary><div class="s163-rep-body" data-s163-body>Opening…</div></details>';
        }).join('') || '<div class="s163-muted" style="padding:10px">No reports yet — run a check.</div>') + '</div></div>';
      var rec = host.querySelector('[data-s163-recon]');
      if (rec) rec.onclick = function () {
        rec.disabled = true; rec.textContent = '⏳ Reading the Hisab Kitab…';
        api('POST', '/api/v12163/admin/custodians/sheet-reconcile', {}).then(function (r) {
          rec.disabled = false; rec.textContent = '🔄 Reconcile cash with Hisab Kitab';
          if (!r.ok) { note(host, 'err', r.error || 'Reconcile failed — nothing changed.'); return; }
          if (r.kind === 'SHEET_COMPARE') { note(host, r.status === 'MATCH' ? 'ok' : 'warn', r.status === 'MATCH' ? '✓ The Sheet and the portal match.' : (r.message || '⚠️ The Sheet differs — the portal stays the master. Accounts should check the Sheet.')); return; }
          note(host, r.ledgerLive ? 'ok' : 'warn', r.ledgerLive ? '✓ All custodians match — cash cards now read the live ledger.' : '⚠️ Not switched yet: a custodian does not match the Sheet. Open the newest report.');
          renderReports(host);
        });
      };
      var run = host.querySelector('[data-s163-run]');
      run.onclick = function () {
        run.disabled = true; run.textContent = '⏳ Checking…';
        api('GET', '/api/v12163/admin/self-audit').then(function (r) {
          run.disabled = false; run.textContent = '▶ Run a check now';
          if (!r.ok) { note(host, 'err', r.error || 'Check failed.'); return; }
          note(host, r.status === 'ALL_CLEAR' ? 'ok' : 'warn', r.status === 'ALL_CLEAR' ? '✓ All clear.' : '⚠️ ' + r.title);
          renderReports(host);
        });
      };
      host.querySelectorAll('[data-s163-rep]').forEach(function (d) {
        d.addEventListener('toggle', function () {
          if (!d.open || d._filled) return; d._filled = true;
          var body = d.querySelector('[data-s163-body]');
          api('GET', '/api/v12163/reports/' + d.getAttribute('data-s163-rep')).then(function (x) {
            if (!x.ok) { body.textContent = x.error || 'Could not open.'; return; }
            var md = x.report.markdown || '';
            body.innerHTML = '<div class="s163-row" style="gap:6px;margin-bottom:6px"><button type="button" class="s163-btn" data-s163-copy>📋 Copy</button><button type="button" class="s163-btn" data-s163-export>⬇️ Export Markdown</button>' +
              (x.report.email_note ? '<span class="s163-muted">✉️ ' + esc(x.report.email_note) + '</span>' : '') + '</div><pre class="s163-md">' + esc(md) + '</pre>';
            body.querySelector('[data-s163-copy]').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(md) : Promise.reject()).then(function () { note(host, 'ok', '✓ Copied.'); }, function () { note(host, 'err', 'Copy blocked by the browser.'); }); };
            body.querySelector('[data-s163-export]').onclick = function () {
              var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
              a.download = 'samyak-report-' + x.report.report_id + '.md'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
            };
          });
        });
      });
    });
  }

  // ------------------------------------------------------------------ Unified Approvals ----
  function renderApprovals(el) {
    var s = ST.appr;
    var url = '/api/v12163/approvals/unified?source=other&scope=' + s.scope + (s.cat ? '&category=' + s.cat : '');
    return api('GET', url).then(function (j) {
      if (!j.ok || !Array.isArray(j.items)) return false;
      j.counts = j.counts || {}; j.categories = Array.isArray(j.categories) ? j.categories : [];
      var scopes = [['mine', '🙋 Dependent on me', j.counts && j.counts.mine], ['team', '👥 Team · all pending', j.canSeeTeam ? j.counts && j.counts.team : null], ['history', '📜 History & auto-approved', null]]
        .filter(function (x) { return x[0] !== 'team' || j.canSeeTeam; });
      var head = '<div class="s163-row s163-wrap s163-appr-head">' + scopes.map(function (x) {
        return '<button type="button" class="s163-seg' + (s.scope === x[0] ? ' is-on' : '') + '" data-s163-scope="' + x[0] + '">' + x[1] + (x[2] != null ? ' <b>' + x[2] + '</b>' : '') + '</button>';
      }).join('') + '</div>';
      if (s.scope !== 'history') {
        head += '<div class="s163-row s163-wrap" style="margin:6px 0">' + (j.categories || []).map(function (c) {
          var n = (j.counts && j.counts.byCategory && j.counts.byCategory[c.id]) || 0;
          return '<button type="button" class="s163-chip' + (s.cat === c.id ? ' is-on' : '') + '" data-s163-cat="' + c.id + '">' + esc(c.label) + ' <b>' + n + '</b></button>';
        }).join('') + (j.counts && j.counts.red ? '<span class="s163-badge s163-badge--red">🔴 ' + j.counts.red + ' need a careful look</span>' : '') + '</div>';
      }
      var items = j.items || [];
      var body = items.length ? items.map(function (i) { return s.scope === 'history' ? histRow(i) : apprRow(i); }).join('') :
        '<div class="s163-empty">🎉 Nothing waiting' + (s.scope === 'mine' ? ' on you' : '') + '.</div>';
      var dept = s.scope !== 'history' && j.counts.department ? '<div class="s163-muted s163-dept">💰 ' + j.counts.department + ' fee and money approvals are in the 🟢 🟡 🔴 queue just below.</div>' : '';
      el.innerHTML = '<details class="s163-card s163-appr"' + (s.closed ? '' : ' open') + '><summary class="s163-h">✅ Approvals in one place' + (j.counts.red ? ' · <span class="s163-badge s163-badge--red">🔴 ' + j.counts.red + '</span>' : '') + '</summary>' +
        head + dept + '<div class="s163-list">' + body + '</div>' + (j.truncated ? '<div class="s163-muted">Showing the first 400.</div>' : '') + '</details>';
      var det = el.querySelector('details.s163-appr'); if (det) det.addEventListener('toggle', function () { s.closed = !det.open; });
      el.querySelectorAll('[data-s163-scope]').forEach(function (b) { b.onclick = function () { s.scope = b.getAttribute('data-s163-scope'); s.cat = ''; renderApprovals(el); }; });
      el.querySelectorAll('[data-s163-cat]').forEach(function (b) { b.onclick = function () { s.cat = s.cat === b.getAttribute('data-s163-cat') ? '' : b.getAttribute('data-s163-cat'); renderApprovals(el); }; });
      var byKey = {}; items.forEach(function (i) { byKey[i.key] = i; });
      el.querySelectorAll('[data-s163-where]').forEach(function (b) { b.onclick = function () { go(byKey[b.getAttribute('data-s163-where')].where); }; });
      el.querySelectorAll('[data-s163-act]').forEach(function (b) { b.onclick = function () { act(el, byKey[b.getAttribute('data-s163-key')], b.getAttribute('data-s163-act'), b); }; });
      return true;
    });
  }
  function apprRow(i) {
    var acts = ((i.how && i.how.actions) || []).map(function (a) {
      return '<button type="button" class="s163-btn ' + (a.decision === 'REJECT' ? 's163-btn--ghost' : 's163-btn--emerald') + '" data-s163-act="' + a.decision + '" data-s163-key="' + esc(i.key) + '">' + esc(a.label) + '</button>';
    }).join('');
    return '<div class="s163-item s163-item--' + String(i.risk || 'GREEN').toLowerCase() + '" data-s163-item="' + esc(i.key) + '">' +
      '<div class="s163-item-top"><span class="s163-dotb">' + esc(i.badge) + (i.riskLabel ? ' ' + esc(i.riskLabel) : '') + '</span><span class="s163-strong">' + esc(i.title) + '</span>' +
      '<span class="s163-tag">' + esc(i.categoryLabel) + '</span>' + (i.amountRs ? '<span class="s163-amt">' + rs(i.amountRs) + '</span>' : '') +
      '<span class="s163-muted">' + esc([i.branch, i.student, i.enrolmentId].filter(Boolean).join(' · ')) + '</span><span class="s163-grow"></span><span class="s163-muted">' + esc(i.ownerLabel) + ' · ' + esc(i.createdAtIst) + '</span></div>' +
      '<div class="s163-why"><b>Why:</b> ' + esc(i.why) + (i.autoLabel ? ' <span class="s163-muted">· ' + esc(i.autoLabel) + '</span>' : '') + (i.how && i.how.hint ? ' <span class="s163-muted">· ' + esc(i.how.hint) + '</span>' : '') + '</div>' +
      '<div class="s163-how"><button type="button" class="s163-link" data-s163-where="' + esc(i.key) + '">↗ ' + esc((i.where && i.where.label) || 'Open') + '</button>' + acts +
      '<input class="s163-in s163-reason" placeholder="Reason (needed to reject)" data-s163-reason></div></div>';
  }
  function histRow(i) {
    var kind = { AUTO_APPROVED: '🤖 Auto-approved', APPROVED: '✓ Approved', REJECTED: '✕ Rejected', DONE: '✓ Done', REVERSED: '↩ Reversed', FLAGGED: '🚩 Flagged' }[i.kind] || i.kind;
    return '<div class="s163-item s163-item--hist" data-s163-item="' + esc(i.key) + '"><div class="s163-item-top"><span class="s163-tag">' + esc(kind) + '</span><span class="s163-strong">' + esc(i.title) + '</span>' +
      '<span class="s163-tag">' + esc(i.categoryLabel || '') + '</span>' + (i.amountRs ? '<span class="s163-amt">' + rs(i.amountRs) + '</span>' : '') + '<span class="s163-muted">' + esc([i.branch, i.enrolmentId, i.by].filter(Boolean).join(' · ')) +
      '</span><span class="s163-grow"></span><span class="s163-muted">' + esc(i.at) + '</span></div>' + (i.why ? '<div class="s163-why">' + esc(i.why) + '</div>' : '') +
      '<div class="s163-how">' + (i.canReverse ? '<button type="button" class="s163-btn s163-btn--ghost" data-s163-act="REVERSE" data-s163-key="' + esc(i.key) + '">↩ Reverse</button>' : '') +
      '<button type="button" class="s163-btn s163-btn--ghost" data-s163-act="FLAG" data-s163-key="' + esc(i.key) + '">🚩 Flag for CMD</button><input class="s163-in s163-reason" placeholder="Note" data-s163-reason></div></div>';
  }
  function act(el, item, decision, btn) {
    if (!item) return;
    var row = btn.closest('[data-s163-item]');
    var reason = (row.querySelector('[data-s163-reason]') || {}).value || '';
    if ((decision === 'REJECT' || decision === 'REVERSE') && reason.trim().length < 5) { note(el, 'warn', 'Write a short reason first (5+ characters).'); return; }
    var a = ((item.how && item.how.actions) || []).filter(function (x) { return x.decision === decision; })[0] || {};
    var body = { key: item.key, decision: decision, reason: reason, category: item.category };
    if (a.needsAck) { if (reason.trim().length < 10) { note(el, 'warn', 'This one needs a written reason (10+ characters).'); return; } body.acknowledgeTier3 = true; }
    if (item.key.indexOf('CORR:') === 0 && item.nativeAction) { body.requestId = item.key.slice(5); body.action = item.nativeAction[decision] || decision; body.remarks = reason; }
    if (item.nativeBody) { Object.keys(item.nativeBody).forEach(function (k) { body[k] = item.nativeBody[k]; }); body.note = reason; }
    if (item.key.indexOf('SPR:') === 0) { body.action = decision; body.note = reason; }
    var old = btn.textContent; btn.disabled = true; btn.textContent = '⏳';
    api('POST', '/api/v12163/approvals/decide', body).then(function (r) {
      if (r.ok) { btn.textContent = '✓'; row.classList.add('is-done'); setTimeout(function () { row.style.display = 'none'; }, 700); }
      else { btn.disabled = false; btn.textContent = old; note(el, 'err', r.error || 'Could not save.'); }
    });
  }

  // Tasks → Approvals: a host placed just before the stage (survives the stage's own re-render), filled when ready.
  function mountApprovalsHub(stageEl) {
    if (!stageEl || !stageEl.parentNode) return;
    var host = document.getElementById('s163ApprHub');
    if (!host || host.nextElementSibling !== stageEl) {
      if (host) host.remove();
      host = document.createElement('div'); host.id = 's163ApprHub';
      stageEl.parentNode.insertBefore(host, stageEl);
    }
    // v12.1.73: the 3-tab hub (Act Now · Waiting on Others · Done & Auto-Approved) replaces this list when loaded.
    if (window.SamyakV12173 && typeof window.SamyakV12173.renderHub === 'function') { window.SamyakV12173.renderHub(host); return; }
    renderApprovals(host).then(function (ok) { if (!ok) host.innerHTML = ''; }, function () { host.innerHTML = ''; });
  }
  // ------------------------------------------------------------------ Batches ----
  function renderBatches(host) {
    var f = ST.batches;
    var qs = '?status=' + encodeURIComponent(f.status) + (f.q ? '&q=' + encodeURIComponent(f.q) : '') + (f.branch ? '&branch=' + encodeURIComponent(f.branch) : '');
    return api('GET', '/api/v12163/batches' + qs).then(function (j) {
      if (!j.ok || !Array.isArray(j.batches)) { host.innerHTML = (j.httpStatus === 409 || (j.ok && !Array.isArray(j.batches))) ? '' : '<div class="s163-card s163-muted">' + esc(j.error || 'Batches are not available for your login.') + '</div>'; return; }
      if (!Array.isArray(j.branches)) j.branches = [];
      ST.batchMeta = j;
      host.innerHTML = '<div class="s163-card"><div class="s163-row s163-between"><div><div class="s163-h">👥 Student Batches</div><div class="s163-muted">' + j.batches.length + ' shown</div></div>' +
        (j.canCreate ? '<button type="button" class="s163-btn s163-btn--marigold" data-s163-new>+ Create Batch</button>' : '') + '</div>' +
        '<div class="s163-row s163-wrap" style="margin:8px 0">' + ['ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED', ''].map(function (x) {
          return '<button type="button" class="s163-chip' + (f.status === x ? ' is-on' : '') + '" data-s163-bst="' + x + '">' + ({ ACTIVE: '🟢 Active', PAUSED: '⏸ Paused', COMPLETED: '🏁 Completed', CANCELLED: '✕ Cancelled', '': 'All' })[x] + '</button>';
        }).join('') + '<select class="s163-in" data-s163-bbr><option value="">All my branches</option>' + (j.branches || []).map(function (b) { return '<option' + (b === f.branch ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select>' +
        '<input class="s163-in s163-search" type="search" placeholder="Search course, faculty, student ID" value="' + esc(f.q) + '" data-s163-bq></div>' +
        '<div class="s163-table"><div class="s163-tr s163-th s163-tr--b"><span>Batch</span><span>Branch</span><span>Course · Faculty</span><span>Slot</span><span>Students</span><span>Status</span><span></span></div>' +
        (j.batches.map(function (b) {
          return '<div class="s163-tr s163-tr--b" data-s163-bid="' + esc(b.batchId) + '"><span class="s163-strong">' + esc(b.batchId) + '</span><span>' + esc(b.branch) + '</span><span>' + esc(b.courseName) + (b.facultyName ? ' · ' + esc(b.facultyName) : '') +
            '</span><span>' + esc(b.slotLabel) + ' <span class="s163-muted">' + esc(({ CLASSROOM: 'Classroom', ONLINE: 'Online', HYBRID: 'Hybrid' })[b.mode] || '') + '</span></span><span>' + b.studentCount + (b.capacity ? ' / ' + b.capacity : '') + '</span><span>' + esc(({ ACTIVE: '🟢 Active', PAUSED: '⏸ Paused', COMPLETED: '🏁 Done', CANCELLED: '✕ Cancelled' })[b.status] || b.status) +
            '</span><span class="s163-acts"><button type="button" class="s163-btn s163-btn--ghost" data-s163-bedit>✏️ Edit</button>' + (b.status === 'ACTIVE' ? '<button type="button" class="s163-btn s163-btn--ghost" data-s163-bset="PAUSED">⏸</button><button type="button" class="s163-btn s163-btn--ghost" data-s163-bset="COMPLETED">🏁</button>' : '<button type="button" class="s163-btn s163-btn--ghost" data-s163-bset="ACTIVE">▶</button>') + '</span></div>';
        }).join('') || '<div class="s163-empty">No batches here yet.</div>') + '</div></div>';
      host.querySelectorAll('[data-s163-bst]').forEach(function (b) { b.onclick = function () { f.status = b.getAttribute('data-s163-bst'); renderBatches(host); }; });
      var br = host.querySelector('[data-s163-bbr]'); if (br) br.onchange = function () { f.branch = br.value; renderBatches(host); };
      var q = host.querySelector('[data-s163-bq]'); if (q) q.onchange = function () { f.q = q.value; renderBatches(host); };
      var nb = host.querySelector('[data-s163-new]'); if (nb) nb.onclick = function () { batchDrawer(host, null); };
      host.querySelectorAll('[data-s163-bid]').forEach(function (tr) {
        var b = j.batches.filter(function (x) { return x.batchId === tr.getAttribute('data-s163-bid'); })[0];
        var e = tr.querySelector('[data-s163-bedit]'); if (e) e.onclick = function () { batchDrawer(host, b); };
        tr.querySelectorAll('[data-s163-bset]').forEach(function (x) {
          x.onclick = function () {
            x.disabled = true; x.textContent = '⏳';
            api('PATCH', '/api/v12163/batches/' + encodeURIComponent(b.batchId), { status: x.getAttribute('data-s163-bset') }).then(function (r) { if (r.ok) renderBatches(host); else { note(host, 'err', r.error || 'Could not save.'); x.disabled = false; } });
          };
        });
      });
    });
  }
  function batchDrawer(host, b) {
    var meta = ST.batchMeta || { branches: [] };
    var d = document.getElementById('s163Drawer');
    if (!d) { d = document.createElement('aside'); d.id = 's163Drawer'; d.className = 's163-drawer'; document.body.appendChild(d); }
    var v = b || { branch: meta.branches[0] || '', courseName: '', facultyName: '', slotLabel: '', mode: 'CLASSROOM', startDate: '', endDate: '', capacity: '', students: [], notes: '' };
    d.innerHTML = '<div class="s163-drawer-head"><div class="s163-h">' + (b ? '✏️ Edit batch ' + esc(b.batchId) : '+ Create Batch') + '</div><button type="button" class="s163-btn s163-btn--ghost" data-s163-close>✕</button></div>' +
      '<div class="s163-form">' +
      '<label>Branch<select class="s163-in" name="branch">' + meta.branches.map(function (x) { return '<option' + (x === v.branch ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label>' +
      '<label>Course<input class="s163-in" name="courseName" value="' + esc(v.courseName) + '" placeholder="e.g. Tally Prime with GST"></label>' +
      '<label>Faculty<input class="s163-in" name="facultyName" value="' + esc(v.facultyName) + '"></label>' +
      '<label>Time slot<input class="s163-in" name="slotLabel" value="' + esc(v.slotLabel) + '" placeholder="10:00–11:30"></label>' +
      '<label>Mode<select class="s163-in" name="mode">' + [['CLASSROOM', 'Classroom'], ['ONLINE', 'Online'], ['HYBRID', 'Hybrid']].map(function (m) { return '<option value="' + m[0] + '"' + (m[0] === v.mode ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></label>' +
      '<div class="s163-row" style="gap:8px"><label>Starts<input class="s163-in" type="date" name="startDate" value="' + esc(v.startDate) + '"></label><label>Ends<input class="s163-in" type="date" name="endDate" value="' + esc(v.endDate) + '"></label><label>Seats<input class="s163-in" type="number" min="1" max="200" name="capacity" value="' + esc(v.capacity || '') + '"></label></div>' +
      '<label>Student IDs (comma or new line)<textarea class="s163-in" name="students" rows="4">' + esc((v.students || []).join(', ')) + '</textarea></label>' +
      '<label>Notes<textarea class="s163-in" name="notes" rows="2">' + esc(v.notes) + '</textarea></label>' +
      '<div class="s163-row" style="gap:8px"><button type="button" class="s163-btn s163-btn--emerald" data-s163-save>✓ Save</button><span class="s163-muted" data-s163-msg></span></div></div>';
    d.classList.add('is-open');
    d.querySelector('[data-s163-close]').onclick = function () { d.classList.remove('is-open'); };
    d.querySelector('[data-s163-save]').onclick = function () {
      var get = function (n) { var x = d.querySelector('[name="' + n + '"]'); return x ? x.value : ''; };
      var body = { branch: get('branch'), courseName: get('courseName'), facultyName: get('facultyName'), slotLabel: get('slotLabel'), mode: get('mode'), startDate: get('startDate'), endDate: get('endDate'),
        capacity: get('capacity'), notes: get('notes'), students: get('students').split(/[\s,]+/).filter(Boolean) };
      var msg = d.querySelector('[data-s163-msg]'); msg.textContent = '⏳ Saving…';
      api(b ? 'PATCH' : 'POST', '/api/v12163/batches' + (b ? '/' + encodeURIComponent(b.batchId) : ''), body).then(function (r) {
        if (r.ok) { msg.textContent = '✓ Saved'; setTimeout(function () { d.classList.remove('is-open'); }, 500); renderBatches(host); }
        else msg.textContent = r.error || 'Could not save.';
      });
    };
  }

  // Students → Attendance & Batches: put the batch list on top of the panel.
  function scanBatches() {
    var st = window.STATE || {};
    var sub = String((st.subTab && st.subTab.STUDENTS) || st.studentSubTab || '').toUpperCase();
    var active = String(st.activeTab || st.tab || st.hub || '').toUpperCase();
    var here = (sub === 'ATTENDANCE_QA' || sub === 'ATTENDANCE' || sub === 'BATCHES') && (!active || active === 'STUDENTS');
    var old = document.getElementById('s163Batches');
    if (!here) { if (old) old.remove(); return; }
    var bar = document.querySelector('#smyk700AppleOsStage #smyk12111SubTabBar');
    if (!bar || old) return;
    var host = document.createElement('div'); host.id = 's163Batches';
    bar.insertAdjacentElement('afterend', host);
    renderBatches(host);
  }

  var pending = false;
  function tick() {
    pending = false;
    try { scanBatches(); } catch (_e) {}
    try { relabel(document.getElementById('smyk700AppleOsStage') || document.body); } catch (_e) {}
  }
  function boot() {
    loadMaster(false);
    var mo = new MutationObserver(function () { if (!pending) { pending = true; setTimeout(tick, 250); } });
    mo.observe(document.body, { childList: true, subtree: true });
    tick();
  }

  function brandOwnedList() { return ST.master && Array.isArray(ST.master.brandOwned) ? ST.master.brandOwned.map(function (h) { return h.branch; }) : null; }
  window.SamyakV12163 = { brandOwnedList: brandOwnedList, brandOwnedCount: function () { return ST.master ? ST.master.brandOwnedCount : null; }, renderApprovals: renderApprovals, mountApprovalsHub: mountApprovalsHub, renderBranchMaster: renderBranchMaster, renderReports: renderReports, renderBatches: renderBatches, relabel: relabel };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
