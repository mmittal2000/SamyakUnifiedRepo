/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.73 (Gate 192) — client
 *  A. Zero-Wait Approvals: 3 tabs (Act Now · Waiting on Others · Done & Auto-Approved), single owner per item,
 *     every button shows Working… → Done ✓ and moves the item at once; errors stay on the item (no silent no-ops);
 *     structured Old Value → New Value correction form (money fields only QUEUE a correction).
 *  B. Ask Kanha SOP answers: 📂 Open Screen · 👀 Show Me How (step coach) · 👍 Helpful · 🤷 Didn't Answer.
 *  C. Samyak Pulse on the portal login: consent → 3-second face enrollment → random blink / head-turn liveness →
 *     punch (GPS on mobile, office IP on laptop); Quick Punch bar, Travel mode, weak-signal retry queue, PWA shortcut;
 *     HR / Admin policy panel (HR & Payroll tab).
 *  D. 👑 CMD tab (CMD only, server-verified): Pulse Practice / Strict, Cloud Auto-Fixer ON/OFF + cadence, Red approvals.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakV12173) return;
  var VER = 'v12.1.73';
  var FACE_BASE = '/portal-cdn/vendor/face-api-1.7.15';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rs(n) { var v = Math.round(Number(n) || 0); return (v < 0 ? '−' : '') + '₹' + Math.abs(v).toLocaleString('en-IN'); }
  function signedIn() { return document.body && document.body.getAttribute('data-smyk-auth-state') === 'authenticated'; }
  function curTab() { return String((window.STATE || {}).activeTab || '').toUpperCase(); }
  function isMobile() { return window.matchMedia && window.matchMedia('(max-width: 820px)').matches; }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', redirect: 'follow', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function (e) { return { ok: false, httpStatus: 0, network: true, error: 'Network problem — try again.' }; });
  }
  function toast(text, kind) {
    var t = document.createElement('div');
    t.className = 's173-toast s173-toast--' + (kind || 'ok'); t.setAttribute('role', 'status'); t.textContent = text;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('is-out'); }, 3200); setTimeout(function () { t.remove(); }, 3800);
  }
  function go(where) {
    if (!where) return;
    if (where.hub === 'TASKS' && typeof window.setTasksHubTabV12153 === 'function') { try { window.setTasksHubTabV12153(where.sub); } catch (_e) { /* default */ } }
    if (typeof window.navV700 === 'function' && where.hub) { try { window.navV700(where.hub, where.sub || ''); } catch (_e) { if (where.hash) location.hash = where.hash; } }
    else if (where.hash) location.hash = where.hash;
    if (where.q) setTimeout(function () {
      var box = document.querySelector('#smyk700AppleOsStage input[type="search"], #smyk700AppleOsStage input[placeholder*="earch"]');
      if (box) { box.value = where.q; box.dispatchEvent(new Event('input', { bubbles: true })); }
    }, 700);
  }
  function modal(html, cls) {
    closeModal();
    var wrap = document.createElement('div');
    wrap.id = 's173Modal'; wrap.className = 's173-modal-wrap';
    wrap.innerHTML = '<div class="s173-modal ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeModal(); });
    document.body.appendChild(wrap);
    return wrap.querySelector('.s173-modal');
  }
  function closeModal() { var m = document.getElementById('s173Modal'); if (m) { if (m._onClose) try { m._onClose(); } catch (_e) { /* ignore */ } m.remove(); } }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  // ======================================================================= A. Approvals hub (3 tabs)
  var HUB = { tab: 'act', counts: {}, host: null, busy: {} };
  var TAB_DEF = [['act', '🙋 Act Now'], ['waiting', '⏳ Waiting on Others'], ['done', '✅ Done & Auto-Approved']];
  function renderHub(host) {
    if (!host) return;
    HUB.host = host;
    host.innerHTML = '<div class="s173-card s173-hub"><div class="s173-hub-h"><b>✅ Approvals</b><span class="s173-muted">One owner per item · decide in one click</span><span class="s173-grow"></span>' +
      '<button type="button" class="s173-btn s173-btn--ghost" data-s173-raise>✏️ Raise a correction</button></div>' +
      '<div class="s173-tabs" role="tablist">' + TAB_DEF.map(function (t) { return '<button type="button" role="tab" class="s173-tab' + (HUB.tab === t[0] ? ' is-on' : '') + '" data-s173-tab="' + t[0] + '">' + t[1] + ' <b data-s173-cnt="' + t[0] + '">' + (HUB.counts[t[0]] != null ? HUB.counts[t[0]] : '…') + '</b></button>'; }).join('') + '</div>' +
      '<div class="s173-hub-note s173-muted" data-s173-note></div><div class="s173-list" data-s173-list><div class="s173-muted s173-pad">Loading…</div></div></div>';
    host.querySelectorAll('[data-s173-tab]').forEach(function (b) { b.onclick = function () { HUB.tab = b.getAttribute('data-s173-tab'); renderHub(host); }; });
    host.querySelector('[data-s173-raise]').onclick = function () { openCorrectionForm(); };
    loadHubTab(host, HUB.tab, false);
  }
  function setCount(tab, n) {
    HUB.counts[tab] = n;
    if (!HUB.host) return;
    var el = HUB.host.querySelector('[data-s173-cnt="' + tab + '"]'); if (el) el.textContent = n == null ? '…' : String(n);
  }
  function loadHubTab(host, tab, fresh) {
    return api('GET', '/api/v12173/approvals/hub?tab=' + tab + (fresh ? '&fresh=1' : '')).then(function (j) {
      var list = host.querySelector('[data-s173-list]'); if (!list) return null;
      if (!j.ok) { list.innerHTML = '<div class="s173-err s173-pad">' + esc(j.error || 'Approvals could not load.') + '</div>'; return null; }
      var c = j.counts || {};
      setCount('act', c.act != null ? c.act : null); setCount('waiting', c.waiting != null ? c.waiting : null); if (c.done != null) setCount('done', c.done);
      var note = host.querySelector('[data-s173-note]'); if (note) note.textContent = j.note || '';
      var items = j.items || [];
      HUB.items = {}; items.forEach(function (i) { HUB.items[i.key] = i; });
      list.innerHTML = items.length ? items.map(function (i) { return tab === 'done' ? doneRow(i) : hubRow(i, tab); }).join('') :
        '<div class="s173-empty">' + (tab === 'act' ? '🎉 Nothing waiting on you.' : (tab === 'waiting' ? 'Nothing waiting on others.' : 'No decisions in the last 7 days.')) + '</div>';
      list.querySelectorAll('[data-s173-where]').forEach(function (b) { b.onclick = function () { var it = HUB.items[b.getAttribute('data-s173-where')]; b.textContent = 'Opening…'; go(it && it.where); }; });
      list.querySelectorAll('[data-s173-act]').forEach(function (b) { b.onclick = function () { decide(b); }; });
      return j;
    });
  }
  function hubRow(i, tab) {
    var acts = tab === 'act' ? ((i.how && i.how.actions) || []).map(function (a) {
      return '<button type="button" class="s173-btn ' + (a.decision === 'REJECT' ? 's173-btn--ghost' : 's173-btn--go') + '" data-s173-act="' + esc(a.decision) + '" data-s173-key="' + esc(i.key) + '">' + esc(a.label) + '</button>';
    }).join('') : '';
    var needsReason = tab === 'act' && ((i.how && i.how.actions) || []).length;
    return '<div class="s173-item s173-item--' + esc(String(i.risk || 'GREEN').toLowerCase()) + '" data-s173-item="' + esc(i.key) + '">' +
      '<div class="s173-item-top"><span>' + esc(i.badge || '') + '</span><b>' + esc(i.title) + '</b><span class="s173-tag">' + esc(i.categoryLabel || i.category || '') + '</span>' +
      (i.amountRs ? '<span class="s173-amt">' + rs(i.amountRs) + '</span>' : '') + '<span class="s173-muted">' + esc([i.branch, i.student, i.enrolmentId].filter(Boolean).join(' · ')) + '</span>' +
      '<span class="s173-grow"></span><span class="s173-owner">' + (tab === 'waiting' ? '⏳ Waiting on ' : '👤 ') + esc(i.waitingOn || i.ownerLabel || '') + ' · ' + esc(i.createdAtIst || '') + '</span></div>' +
      '<div class="s173-why">' + esc(i.why || '') + (i.autoLabel ? ' <span class="s173-muted">· ' + esc(i.autoLabel) + '</span>' : '') + (i.how && i.how.hint ? ' <span class="s173-muted">· ' + esc(i.how.hint) + '</span>' : '') + '</div>' +
      '<div class="s173-how"><button type="button" class="s173-link" data-s173-where="' + esc(i.key) + '">↗ ' + esc((i.where && i.where.label) || 'Open') + '</button>' + acts +
      (needsReason ? '<input class="s173-in" data-s173-reason placeholder="Reason (needed to reject)">' : '') + '</div><div class="s173-msg" data-s173-msg hidden></div></div>';
  }
  function doneRow(i) {
    var kind = { AUTO_APPROVED: '🤖 Auto-approved', APPROVED: '✓ Approved', REJECTED: '✕ Rejected', DONE: '✓ Done', REVERSED: '↩ Reversed', FLAGGED: '🚩 Flagged' }[i.kind] || i.kind;
    return '<div class="s173-item s173-item--hist" data-s173-item="' + esc(i.key) + '"><div class="s173-item-top"><span class="s173-tag">' + esc(kind) + '</span><b>' + esc(i.title) + '</b>' +
      (i.amountRs ? '<span class="s173-amt">' + rs(i.amountRs) + '</span>' : '') + '<span class="s173-muted">' + esc([i.branch, i.enrolmentId, i.by].filter(Boolean).join(' · ')) + '</span><span class="s173-grow"></span><span class="s173-muted">' + esc(i.at || '') + '</span></div>' +
      (i.why ? '<div class="s173-why">' + esc(i.why) + '</div>' : '') +
      '<div class="s173-how">' + (i.canReverse ? '<button type="button" class="s173-btn s173-btn--ghost" data-s173-act="REVERSE" data-s173-key="' + esc(i.key) + '">↩ Reverse</button>' : '') +
      '<button type="button" class="s173-btn s173-btn--ghost" data-s173-act="FLAG" data-s173-key="' + esc(i.key) + '">🚩 Flag for CMD</button><input class="s173-in" data-s173-reason placeholder="Note"></div><div class="s173-msg" data-s173-msg hidden></div></div>';
  }
  /** Shared decide: the hub, CMD cards and History all go through /api/v12163/approvals/decide (owning engines decide). */
  function decideBody(item, decision, reason) {
    var a = ((item.how && item.how.actions) || []).filter(function (x) { return x.decision === decision; })[0] || {};
    var body = { key: item.key, decision: decision, reason: reason, category: item.category };
    if (a.needsAck) body.acknowledgeTier3 = true;
    if (item.key.indexOf('CORR:') === 0 && item.nativeAction) { body.requestId = item.key.slice(5); body.action = item.nativeAction[decision] || decision; body.remarks = reason; }
    if (item.nativeBody) { Object.keys(item.nativeBody).forEach(function (k) { body[k] = item.nativeBody[k]; }); body.note = reason; }
    if (item.key.indexOf('SPR:') === 0) { body.action = decision; body.note = reason; }
    return { body: body, needsReason: Boolean(a.needsReason) || decision === 'REJECT' || decision === 'REVERSE', needsAck: Boolean(a.needsAck) };
  }
  function rowMsg(row, kind, text) { var m = row && row.querySelector('[data-s173-msg]'); if (!m) return; m.hidden = !text; m.className = 's173-msg s173-msg--' + kind; m.textContent = text || ''; }
  function decide(btn) {
    var key = btn.getAttribute('data-s173-key'); var decision = btn.getAttribute('data-s173-act');
    var row = btn.closest('[data-s173-item]'); var item = HUB.items && HUB.items[key];
    if (!item || HUB.busy[key]) return;
    var reason = ((row.querySelector('[data-s173-reason]') || {}).value || '').trim();
    var d = decideBody(item, decision, reason);
    if (d.needsReason && reason.length < 5) { rowMsg(row, 'warn', 'Write a short reason first (5+ characters) in the box on the right.'); var inp = row.querySelector('[data-s173-reason]'); if (inp) inp.focus(); return; }
    if (d.needsAck && reason.length < 10) { rowMsg(row, 'warn', 'This one needs a written reason (10+ characters).'); return; }
    HUB.busy[key] = true;
    var btns = row.querySelectorAll('button'); btns.forEach(function (b) { b.disabled = true; });
    var old = btn.textContent; btn.textContent = 'Working…'; btn.classList.add('is-working'); rowMsg(row, 'info', '');
    api('POST', '/api/v12163/approvals/decide', d.body).then(function (r) {
      HUB.busy[key] = false;
      if (!r.ok) {
        btns.forEach(function (b) { b.disabled = false; }); btn.textContent = old; btn.classList.remove('is-working');
        rowMsg(row, 'err', (r.error || ('Could not save (HTTP ' + r.httpStatus + ').')) + (r.httpStatus === 403 ? ' — this item belongs to its owner shown on the right.' : ''));
        return;
      }
      btn.textContent = 'Done ✓'; btn.classList.remove('is-working'); btn.classList.add('is-done');
      row.classList.add('is-done');
      setTimeout(function () { row.classList.add('is-gone'); }, 450);
      setTimeout(function () { row.remove(); }, 800);
      if (HUB.tab === 'act' && HUB.counts.act != null) setCount('act', Math.max(0, HUB.counts.act - 1));
      HUB.counts.done = null; setCount('done', null);
      toast('Done ✓ — moved to "Done & Auto-Approved".', 'ok');
      // Verify — never a silent no-op: if the owning desk did not move it, say so.
      api('POST', '/api/v12173/approvals/invalidate', {}).then(function () {
        return api('GET', '/api/v12173/approvals/hub?tab=act&fresh=1');
      }).then(function (j) {
        if (!j || !j.ok || !j.counts) return;
        setCount('act', j.counts.act); setCount('waiting', j.counts.waiting);
        var still = (j.items || []).some(function (x) { return x.key === key; });
        if (still && (decision === 'APPROVE' || decision === 'REJECT' || decision === 'DONE' || decision === 'RESOLVE')) toast('Saved, but "' + (item.title || key) + '" is still pending on its desk — open it to finish.', 'warn');
        if (window.SamyakV12173CmdRefresh) window.SamyakV12173CmdRefresh();
      });
    });
  }

  // ---------------------------------------------------------------- structured correction form
  var FIELDS = null;
  function openCorrectionForm(pre) {
    var p = pre || {};
    var m = modal('<div class="s173-mh"><b>✏️ Raise a correction</b><button type="button" class="s173-x" data-s173-close aria-label="Close">×</button></div>' +
      '<div class="s173-mb"><label>Student ID<div class="s173-row"><input class="s173-in" data-c="enrolmentId" placeholder="e.g. 2612-26761" value="' + esc(p.enrolmentId || '') + '"><button type="button" class="s173-btn s173-btn--ghost" data-c-fetch>Fetch</button></div></label>' +
      '<div class="s173-muted" data-c-student></div>' +
      '<label>What is wrong?<select class="s173-in" data-c="fieldId"><option value="">Loading fields…</option></select></label>' +
      '<div class="s173-ov"><label>Old Value (now)<input class="s173-in" data-c="oldValue"></label><span class="s173-arrow">→</span><label>New Value (correct)<input class="s173-in" data-c="newValue"></label></div>' +
      '<label>Reason<textarea class="s173-in" data-c="reason" rows="2" placeholder="Why is it wrong? (10+ characters)"></textarea></label>' +
      '<label>Proof <span class="s173-muted" data-c-proofhint>(optional for profile fields)</span><input type="file" accept="image/*,application/pdf" class="s173-in" data-c-proof></label>' +
      '<div class="s173-moneynote" data-c-money hidden>💰 Money field: this form only <b>queues</b> the correction. Accounts (Shankar) verifies it; nothing changes until then.</div>' +
      '<div class="s173-msg" data-c-msg hidden></div></div>' +
      '<div class="s173-mf"><button type="button" class="s173-btn s173-btn--ghost" data-s173-close>Cancel</button><button type="button" class="s173-btn s173-btn--go" data-c-submit>Submit correction</button></div>', 's173-modal--form');
    m.querySelectorAll('[data-s173-close]').forEach(function (b) { b.onclick = closeModal; });
    var q = function (k) { return m.querySelector('[data-c="' + k + '"]'); };
    var msg = function (kind, t) { var x = m.querySelector('[data-c-msg]'); x.hidden = !t; x.className = 's173-msg s173-msg--' + kind; x.textContent = t || ''; };
    var current = { values: {} };
    var fill = function () {
      var f = (FIELDS || []).filter(function (x) { return x.id === q('fieldId').value; })[0];
      m.querySelector('[data-c-money]').hidden = !(f && f.money);
      m.querySelector('[data-c-proofhint]').textContent = f && f.money ? '(required — receipt / slip scan, 8 KB+)' : '(optional for profile fields)';
      if (f && current.values[f.id] != null && !q('oldValue').value) q('oldValue').value = current.values[f.id];
    };
    (FIELDS ? Promise.resolve({ ok: true, fields: FIELDS }) : api('GET', '/api/v12173/corrections/fields')).then(function (j) {
      FIELDS = j.ok ? j.fields : [];
      q('fieldId').innerHTML = '<option value="">Choose a field…</option>' + FIELDS.map(function (f) { return '<option value="' + esc(f.id) + '">' + (f.money ? '💰 ' : '') + esc(f.label) + '</option>'; }).join('');
      if (p.fieldId) { q('fieldId').value = p.fieldId; fill(); }
    });
    q('fieldId').onchange = function () { q('oldValue').value = ''; fill(); };
    var fetchCur = function () {
      var id = q('enrolmentId').value.trim(); if (!id) return;
      m.querySelector('[data-c-student]').textContent = 'Fetching…';
      api('GET', '/api/v12173/corrections/current?enrolmentId=' + encodeURIComponent(id)).then(function (j) {
        if (!j.ok) { m.querySelector('[data-c-student]').textContent = j.error || 'Not found.'; current = { values: {} }; return; }
        current = j; m.querySelector('[data-c-student]').textContent = '👤 ' + j.studentName + ' · ' + j.branch; fill();
      });
    };
    m.querySelector('[data-c-fetch]').onclick = fetchCur;
    q('enrolmentId').onchange = fetchCur;
    if (p.enrolmentId) fetchCur();
    m.querySelector('[data-c-submit]').onclick = function () {
      var btn = this;
      var f = (FIELDS || []).filter(function (x) { return x.id === q('fieldId').value; })[0];
      if (!f) return msg('warn', 'Choose which field is wrong.');
      var file = m.querySelector('[data-c-proof]').files[0];
      if (file && file.size < 8192) return msg('warn', 'Proof file is too small (needs 8 KB+). Take a clear photo of the full page.');
      if (f.money && !file) return msg('warn', 'Money corrections need a proof (receipt / slip scan).');
      var send = function (dataUrl) {
        var body = { action: 'RAISE_NEW', fieldId: f.id, fieldLabel: f.label, category: f.money ? 'Fee / Financial Adjustment' : 'Profile / Batch / UTR Fix',
          enrolmentId: q('enrolmentId').value.trim(), studentName: current.studentName || '', branch: current.branch || '',
          oldValue: q('oldValue').value.trim(), newValue: q('newValue').value.trim(), reason: q('reason').value.trim() };
        if (dataUrl) body.proofDataUrl = dataUrl;
        btn.disabled = true; btn.textContent = 'Working…';
        api('POST', '/api/v12173/corrections/raise', body).then(function (r) {
          btn.disabled = false; btn.textContent = 'Submit correction';
          if (!r.ok) return msg('err', r.error || 'Could not submit.');
          var it = r.item || {};
          btn.textContent = 'Done ✓'; btn.disabled = true;
          msg('ok', (it.status === 'APPROVED' ? 'Applied ✓ ' : 'Queued ✓ ') + (it.requestId || '') + (f.money ? ' — waiting on Accounts (Shankar). Nothing changed yet.' : (it.status === 'APPROVED' ? '' : ' — waiting on Operations (Monika / Meghna).')));
          if (HUB.host) setTimeout(function () { HUB.tab = 'waiting'; renderHub(HUB.host); }, 900);
        });
      };
      if (!file) return send('');
      var fr = new FileReader(); fr.onload = function () { send(String(fr.result || '')); }; fr.onerror = function () { msg('err', 'Could not read the file.'); }; fr.readAsDataURL(file);
    };
  }

  // ======================================================================= B. Ask Kanha SOP buttons
  function decorateKanhaAnswer(msgEl, data, question) {
    if (!msgEl || msgEl.querySelector('.s173-kbar')) return;
    var sop = data && data.sopV12173;
    var bar = document.createElement('div'); bar.className = 's173-kbar';
    var html = '';
    if (sop && sop.screen && sop.screen.tab) html += '<button type="button" class="s173-kbtn" data-k="open">📂 Open Screen</button><button type="button" class="s173-kbtn" data-k="show">👀 Show Me How</button>';
    html += '<button type="button" class="s173-kbtn s173-kbtn--fb" data-k="yes">👍 Helpful</button><button type="button" class="s173-kbtn s173-kbtn--fb" data-k="no">🤷 Didn\'t Answer</button>';
    bar.innerHTML = html;
    msgEl.appendChild(bar);
    var fb = function (verdict) {
      bar.querySelectorAll('[data-k="yes"],[data-k="no"]').forEach(function (b) { b.disabled = true; });
      api('POST', '/api/v12173/kanha/feedback', { question: question, sopId: sop ? sop.id : '', verdict: verdict }).then(function (r) {
        var s = document.createElement('span'); s.className = 's173-muted'; s.textContent = r.ok ? (r.thanks || 'Thanks!') : 'Could not save feedback.'; bar.appendChild(s);
      });
    };
    bar.querySelectorAll('[data-k]').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-k');
        if (k === 'yes') return fb('HELPFUL');
        if (k === 'no') return fb('MISSED');
        if (k === 'open') return openScreen(sop);
        if (k === 'show') return showMeHow(sop);
      };
    });
  }
  function openScreen(sop) {
    if (!sop || !sop.screen) return;
    if (sop.screen.tab === 'FRANCHISE' && sop.screen.sub) { window.STATE = window.STATE || {}; window.STATE.subTab = window.STATE.subTab || {}; window.STATE.subTab.FRANCHISE = sop.screen.sub; window.STATE.franchiseSubTab = sop.screen.sub; }
    go({ hub: sop.screen.tab, sub: sop.screen.sub });
    if (sop.form && typeof window.openOperationalFormV751 === 'function') setTimeout(function () { try { window.openOperationalFormV751(sop.form, ''); } catch (_e) { /* form desk */ } }, 900);
    if (sop.domain === 'Pulse') setTimeout(openPulse, 300);
  }
  function showMeHow(sop) {
    if (!sop) return;
    if (sop.screen && sop.screen.tab) openScreen(Object.assign({}, sop, { form: '' }));
    var old = document.getElementById('s173Coach'); if (old) old.remove();
    var c = document.createElement('aside'); c.id = 's173Coach'; c.className = 's173-coach'; c.setAttribute('role', 'dialog');
    var i = 0;
    var paint = function () {
      c.innerHTML = '<div class="s173-coach-h"><b>👀 ' + esc(sop.title) + '</b><button type="button" class="s173-x" data-q aria-label="Close">×</button></div>' +
        '<div class="s173-coach-step"><span class="s173-coach-n">' + (i + 1) + '/' + sop.steps.length + '</span> ' + esc(sop.steps[i]) + '</div>' +
        '<div class="s173-row"><button type="button" class="s173-btn s173-btn--ghost" data-p' + (i === 0 ? ' disabled' : '') + '>← Back</button><span class="s173-grow"></span>' +
        (i < sop.steps.length - 1 ? '<button type="button" class="s173-btn s173-btn--go" data-n>Next →</button>' : '<button type="button" class="s173-btn s173-btn--go" data-q>Done ✓</button>') + '</div>';
      c.querySelectorAll('[data-q]').forEach(function (b) { b.onclick = function () { c.remove(); }; });
      var p = c.querySelector('[data-p]'); if (p) p.onclick = function () { i = Math.max(0, i - 1); paint(); };
      var n = c.querySelector('[data-n]'); if (n) n.onclick = function () { i = Math.min(sop.steps.length - 1, i + 1); paint(); spotlight(sop); };
    };
    document.body.appendChild(c); paint();
    setTimeout(function () { spotlight(sop); }, 900);
  }
  function spotlight(sop) {
    var label = sop && sop.screen && sop.screen.label; if (!label) return;
    var cands = document.querySelectorAll('#smyk700AppleOsStage .smyk700-subtab-btn, #smyk700AppleOsStage button, #smyk700TopNavBar button');
    for (var k = 0; k < cands.length; k++) {
      if (String(cands[k].textContent || '').toLowerCase().indexOf(String(label).toLowerCase()) >= 0) {
        try { cands[k].scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_e) { /* ignore */ }
        cands[k].classList.add('s173-spot'); (function (el) { setTimeout(function () { el.classList.remove('s173-spot'); }, 2600); })(cands[k]);
        return;
      }
    }
  }

  // ======================================================================= C. Samyak Pulse
  var PULSE = { me: null, at: 0, travel: false, purpose: '', busy: false };
  var QKEY = 'smyk173PunchQueue';
  function queue() { try { return JSON.parse(localStorage.getItem(QKEY) || '[]'); } catch (_e) { return []; } }
  function setQueue(q) { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-5))); } catch (_e) { /* storage full */ } paintBar(); }
  function loadMe(force) {
    if (!force && PULSE.me && Date.now() - PULSE.at < 60000) return Promise.resolve(PULSE.me);
    if (!force && Date.now() - (PULSE.tried || 0) < 60000) return Promise.resolve(PULSE.me);
    PULSE.tried = Date.now();
    return api('GET', '/api/v12173/pulse/me').then(function (j) { if (j && (j.ok || j.httpStatus === 403)) { PULSE.me = j; PULSE.at = Date.now(); } return PULSE.me; });
  }
  function fingerprint() {
    var parts = [navigator.userAgent, navigator.language, screen.width + 'x' + screen.height + 'x' + screen.colorDepth, new Date().getTimezoneOffset(), navigator.hardwareConcurrency || '', navigator.deviceMemory || '', navigator.platform || ''];
    try { var cv = document.createElement('canvas'); var cx = cv.getContext('2d'); cx.textBaseline = 'top'; cx.font = '14px Arial'; cx.fillText('Samyak Pulse ✓ 173', 2, 2); parts.push(cv.toDataURL().slice(-64)); } catch (_e) { /* no canvas */ }
    var s = parts.join('|');
    if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }).catch(function () { return s.slice(0, 120); });
    return Promise.resolve(s.slice(0, 120));
  }
  // ---- face-api (loaded only when the camera opens)
  var FACE = { loading: null };
  function loadFace() {
    if (FACE.loading) return FACE.loading;
    FACE.loading = new Promise(function (resolve, reject) {
      if (window.faceapi) return resolve(window.faceapi);
      var s = document.createElement('script'); s.src = FACE_BASE + '/face-api.js'; s.async = true;
      s.onload = function () { resolve(window.faceapi); }; s.onerror = function () { FACE.loading = null; reject(new Error('Face engine could not load.')); };
      document.head.appendChild(s);
    }).then(function (fa) {
      return Promise.all([fa.nets.tinyFaceDetector.loadFromUri(FACE_BASE + '/model'), fa.nets.faceLandmark68TinyNet.loadFromUri(FACE_BASE + '/model'), fa.nets.faceRecognitionNet.loadFromUri(FACE_BASE + '/model')]).then(function () { return fa; });
    });
    return FACE.loading;
  }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function ear(eye) { return (dist(eye[1], eye[5]) + dist(eye[2], eye[4])) / (2 * dist(eye[0], eye[3]) || 1); }
  function center(pts) { var x = 0, y = 0; pts.forEach(function (p) { x += p.x; y += p.y; }); return { x: x / pts.length, y: y / pts.length }; }
  function startCamera(video) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error('This browser has no camera access. Use Chrome.'));
    return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } }, audio: false }).then(function (stream) {
      video.srcObject = stream; video.setAttribute('playsinline', ''); video.muted = true;
      return video.play().then(function () {
        var tr = stream.getVideoTracks()[0]; var label = tr ? String(tr.label || '') : '';
        return { stream: stream, label: label, virtual: /(virtual|obs|manycam|snap ?camera|xsplit|droidcam|epoccam|iriun|camtwist|vcam|ndi|mmhmm|chromacam|splitcam|youcam|fake)/i.test(label) };
      });
    });
  }
  function stopCamera(cam) { try { cam && cam.stream && cam.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_e) { /* ignore */ } }
  // ---- "Look good" touch-up (v12.1.73p) — DISPLAY ONLY, on the device.
  // The live preview gets a CSS look (.s173-look) plus a soft-focus twin video; CSS never changes the frames the face
  // engine reads from [data-v]. The confirmation / own-history thumbnail is a small canvas copy, touched up here, kept
  // only in this browser (localStorage 's173LookV1'), never uploaded, never used for face matching or audits.
  // No geometry: colour, light, gentle skin smoothing and mild sharpening only — face shape never changes.
  function lookTouchUpPixels(img) {
    var w = img.width, h = img.height, d = img.data, n = w * h, i, x, y;
    var r = 2, tmp = new Float32Array(n * 3), blur = new Float32Array(n * 3);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { // horizontal box blur
      var s0 = 0, s1 = 0, s2 = 0, c = 0;
      for (var k = -r; k <= r; k++) { var xx = Math.min(w - 1, Math.max(0, x + k)), p = (y * w + xx) * 4; s0 += d[p]; s1 += d[p + 1]; s2 += d[p + 2]; c++; }
      i = (y * w + x) * 3; tmp[i] = s0 / c; tmp[i + 1] = s1 / c; tmp[i + 2] = s2 / c;
    }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { // vertical box blur
      var t0 = 0, t1 = 0, t2 = 0, cc = 0;
      for (var kk = -r; kk <= r; kk++) { var yy = Math.min(h - 1, Math.max(0, y + kk)), q = (yy * w + x) * 3; t0 += tmp[q]; t1 += tmp[q + 1]; t2 += tmp[q + 2]; cc++; }
      i = (y * w + x) * 3; blur[i] = t0 / cc; blur[i + 1] = t1 / cc; blur[i + 2] = t2 / cc;
    }
    var mean = 0; for (i = 0; i < n; i++) mean += 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]; mean /= (n || 1);
    var gamma = mean < 110 ? 0.88 : (mean > 170 ? 1 : 0.94); // even out a dim selfie, leave a bright one alone
    var lut = new Uint8ClampedArray(256); for (i = 0; i < 256; i++) lut[i] = Math.round(255 * Math.pow(i / 255, gamma));
    for (i = 0; i < n; i++) {
      var p4 = i * 4, p3 = i * 3, R = d[p4], G = d[p4 + 1], B = d[p4 + 2];
      var cb = 128 - 0.168736 * R - 0.331264 * G + 0.5 * B, cr = 128 + 0.5 * R - 0.418688 * G - 0.081312 * B;
      var skin = (cb >= 77 && cb <= 127 && cr >= 133 && cr <= 173) ? 1 : 0; // classic YCbCr skin range
      var amt = skin ? -0.45 : 0.22; // skin: soften toward the blur; elsewhere: mild unsharp mask
      var o = [R + (R - blur[p3]) * amt, G + (G - blur[p3 + 1]) * amt, B + (B - blur[p3 + 2]) * amt];
      o[0] = lut[Math.max(0, Math.min(255, Math.round(o[0])))] * 1.03; // slight warmth
      o[1] = lut[Math.max(0, Math.min(255, Math.round(o[1])))];
      o[2] = lut[Math.max(0, Math.min(255, Math.round(o[2])))] * 0.97;
      d[p4] = Math.max(0, Math.min(255, Math.round(o[0]))); d[p4 + 1] = Math.max(0, Math.min(255, Math.round(o[1]))); d[p4 + 2] = Math.max(0, Math.min(255, Math.round(o[2])));
    }
    return img;
  }
  /** Small touched-up display copy of the current camera frame (≤ 160 px, mirrored like the preview). Never sent anywhere. */
  function lookSnapshot(video) {
    try {
      var vw = video.videoWidth, vh = video.videoHeight; if (!vw || !vh) return '';
      var side = Math.min(vw, vh), out = 160, cv = document.createElement('canvas'); cv.width = out; cv.height = out;
      var cx = cv.getContext('2d', { willReadFrequently: true });
      cx.translate(out, 0); cx.scale(-1, 1);
      cx.drawImage(video, (vw - side) / 2, (vh - side) / 2, side, side, 0, 0, out, out);
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.putImageData(lookTouchUpPixels(cx.getImageData(0, 0, out, out)), 0, 0);
      return cv.toDataURL('image/jpeg', 0.8);
    } catch (_e) { return ''; }
  }
  var LOOK_KEY = 's173LookV1';
  function lookHistory() { try { var a = JSON.parse(localStorage.getItem(LOOK_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (_e) { return []; } }
  function lookRemember(entry) { try { var a = lookHistory(); a.push(entry); localStorage.setItem(LOOK_KEY, JSON.stringify(a.slice(-8))); } catch (_e) { /* storage full / private mode: display only */ } }
  function lookToday() { var t = new Date().toDateString(); return lookHistory().filter(function (e) { return e && e.day === t && /^data:image\/jpeg;base64,/.test(String(e.img || '')); }); }
  /** Runs the server-issued challenge on live frames. Resolves { passed, challenge, staticFrames, descriptors[] }. */
  function runLiveness(fa, video, challenge, wantDescriptors, onStatus) {
    var opts = new fa.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.45 });
    var t0 = Date.now(); var baseEar = []; var baseYaw = []; var closed = false; var passed = false;
    var cv = document.createElement('canvas'); cv.width = 32; cv.height = 32; var cx = cv.getContext('2d', { willReadFrequently: true }); var prev = null; var motion = 0; var frames = 0;
    var descs = [];
    var say = { BLINK: '👁️ Do baar palak jhapkaiye (blink twice)', TURN_LEFT: '↩️ Sir dheere se apni LEFT taraf ghumaiye', TURN_RIGHT: '↪️ Sir dheere se apni RIGHT taraf ghumaiye' }[challenge] || 'Camera ki taraf dekhiye';
    var blinks = 0;
    onStatus(say);
    return new Promise(function (resolve) {
      var step = function () {
        if (Date.now() - t0 > 14000) return finish();
        fa.detectSingleFace(video, opts).withFaceLandmarks(true).then(function (r) {
          try { cx.drawImage(video, 0, 0, 32, 32); var d = cx.getImageData(0, 0, 32, 32).data; if (prev) { var s = 0; for (var k = 0; k < d.length; k += 4) s += Math.abs(d[k] - prev[k]); motion += s / 1024; frames += 1; } prev = d; } catch (_e) { /* tainted */ }
          if (!r) { onStatus('🙂 Chehra frame ke beech mein laaiye'); return setTimeout(step, 120); }
          var lm = r.landmarks; var le = lm.getLeftEye(); var re = lm.getRightEye();
          var e = (ear(le) + ear(re)) / 2;
          var ec = center(le.concat(re)); var nose = lm.getNose()[3]; var iod = dist(center(le), center(re)) || 1;
          var yaw = (nose.x - ec.x) / iod;
          if (baseEar.length < 5) { baseEar.push(e); baseYaw.push(yaw); onStatus(say); return setTimeout(step, 90); }
          var be = baseEar.reduce(function (a, b) { return a + b; }, 0) / baseEar.length; var by = baseYaw.reduce(function (a, b) { return a + b; }, 0) / baseYaw.length;
          if (challenge === 'BLINK') {
            if (!closed && e < be * 0.72) closed = true;
            else if (closed && e > be * 0.85) { closed = false; blinks += 1; onStatus('👁️ Blink ' + blinks + '/2'); }
            if (blinks >= 2) passed = true;
          } else if (challenge === 'TURN_LEFT') { if (yaw - by > 0.22) passed = true; } else if (challenge === 'TURN_RIGHT') { if (yaw - by < -0.22) passed = true; }
          if (passed) return finish();
          setTimeout(step, 70);
        }).catch(function () { setTimeout(step, 200); });
      };
      var finish = function () {
        if (!passed) return resolve({ passed: false, challenge: challenge, staticFrames: frames > 4 && motion / frames < 0.6, descriptors: [] });
        onStatus('✓ Liveness ok — seedha camera ki taraf dekhiye…');
        var n = wantDescriptors || 1; var tries = 0;
        var grab = function () {
          tries += 1;
          fa.detectSingleFace(video, opts).withFaceLandmarks(true).withFaceDescriptor().then(function (r) {
            if (r && r.descriptor) descs.push(Array.from(r.descriptor));
            if (descs.length >= n || tries > n * 4) return resolve({ passed: true, challenge: challenge, staticFrames: frames > 4 && motion / frames < 0.6, descriptors: descs });
            setTimeout(grab, n > 1 ? Math.round(3000 / n) : 60);
          }).catch(function () { if (tries > n * 4) resolve({ passed: true, challenge: challenge, descriptors: descs }); else setTimeout(grab, 150); });
        };
        grab();
      };
      step();
    });
  }
  function getGps(onStatus, maxAcc) {
    return new Promise(function (resolve) {
      if (!navigator.geolocation) return resolve(null);
      var best = null; var done = false; var t0 = Date.now(); var samples = [];
      var fin = function () { if (done) return; done = true; try { navigator.geolocation.clearWatch(id); } catch (_e) { /* ignore */ } resolve(best); };
      var id = navigator.geolocation.watchPosition(function (p) {
        var c = p.coords;
        samples.push(c.latitude.toFixed(7) + ',' + c.longitude.toFixed(7) + ',' + c.accuracy);
        // Browsers do not expose Android's mock flag; spoofing apps give away a zero accuracy or frozen, jitter-free fixes.
        var frozen = samples.length >= 4 && samples.every(function (x) { return x === samples[0]; }) && c.accuracy < 10;
        if (!best || c.accuracy < best.accuracyM) best = { lat: c.latitude, lng: c.longitude, accuracyM: Math.round(c.accuracy * 10) / 10, mockLocation: false };
        if (c.accuracy === 0 || frozen) best.mockLocation = true;
        onStatus('📍 GPS ±' + Math.round(c.accuracy) + ' m' + (c.accuracy > maxAcc ? ' — thoda rukiye…' : ' ✓'));
        if (c.accuracy <= maxAcc || Date.now() - t0 > 10000) fin();
      }, function () { fin(); }, { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 });
      setTimeout(fin, 12500);
    });
  }
  function openPulse(opts) {
    opts = opts || {};
    loadMe(true).then(function (me) {
      if (!me || !me.ok) return toast((me && me.error) || 'Samyak Pulse could not load.', 'err');
      if (!me.linked) return modal('<div class="s173-mh"><b>🟢 Samyak Pulse</b><button type="button" class="s173-x" data-s173-close>×</button></div><div class="s173-mb"><p>' + esc(me.message) + '</p></div>').querySelector('[data-s173-close]').onclick = closeModal;
      if (!me.face || !me.today || !me.policy || !me.employee) return toast('Samyak Pulse could not load — try again.', 'err');
      if (!me.face.consented) return consentScreen(me);
      pulseSheet(me, opts);
    });
  }
  function consentScreen(me) {
    var m = modal('<div class="s173-mh"><b>🟢 Samyak Pulse — Face attendance</b><button type="button" class="s173-x" data-s173-close>×</button></div>' +
      '<div class="s173-mb"><p class="s173-consent">' + esc(me.face.consentText.hinglish) + '</p><p class="s173-consent s173-muted">' + esc(me.face.consentText.english) + '</p>' +
      '<div class="s173-msg" data-msg hidden></div></div><div class="s173-mf"><button type="button" class="s173-btn s173-btn--ghost" data-s173-close>Not now</button><button type="button" class="s173-btn s173-btn--go" data-agree>✓ Main sahmat hoon · I agree</button></div>', 's173-modal--pulse');
    m.querySelectorAll('[data-s173-close]').forEach(function (b) { b.onclick = closeModal; });
    m.querySelector('[data-agree]').onclick = function () {
      var b = this; b.disabled = true; b.textContent = 'Working…';
      api('POST', '/api/v12173/pulse/consent', { accepted: true, language: 'hinglish' }).then(function (r) {
        if (!r.ok) { b.disabled = false; b.textContent = '✓ Main sahmat hoon · I agree'; var x = m.querySelector('[data-msg]'); x.hidden = false; x.className = 's173-msg s173-msg--err'; x.textContent = r.error || 'Could not save consent.'; return; }
        me.face.consented = true; pulseSheet(me, {});
      });
    };
  }
  function pulseSheet(me, opts) {
    var next = me.today.next;
    var m = modal('<div class="s173-mh"><b>🟢 Samyak Pulse · ' + esc(me.employee.name) + '</b><span class="s173-pill s173-pill--' + (me.policy.mode === 'STRICT' ? 'strict' : 'practice') + '">' + (me.policy.mode === 'STRICT' ? 'Strict' : 'Practice') + ' mode</span><button type="button" class="s173-x" data-s173-close>×</button></div>' +
      '<div class="s173-mb"><div class="s173-cam s173-look"><video data-v autoplay muted playsinline></video><video class="s173-look-soft" data-look-soft autoplay muted playsinline aria-hidden="true"></video><div class="s173-cam-status" data-st>Camera khul raha hai…</div></div>' +
      '<div class="s173-row s173-wrap"><button type="button" class="s173-btn ' + (PULSE.travel ? 's173-btn--warn' : 's173-btn--ghost') + '" data-travel>🚗 Travel ' + (PULSE.travel ? 'ON' : 'OFF') + '</button>' +
      '<select class="s173-in" data-purpose ' + (PULSE.travel ? '' : 'hidden') + '><option value="">Purpose…</option>' + me.policy.travelPurposes.map(function (p) { return '<option' + (PULSE.purpose === p ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select>' +
      '<span class="s173-grow"></span><span class="s173-muted">Server time · ' + esc(me.serverTimeIst) + '</span></div>' +
      '<div class="s173-muted">Aaj: ' + (me.today.punches.length ? me.today.punches.map(function (p) { return p.type + ' ' + p.at + (p.travel ? ' 🚗' : ''); }).join(' · ') : 'koi punch nahi') + '</div>' +
      (lookToday().length ? '<div class="s173-look-hist" data-look-hist>' + lookToday().map(function (e) { return '<figure><img alt="" src="' + esc(e.img) + '"><figcaption>' + esc(e.type + ' ' + e.at) + '</figcaption></figure>'; }).join('') + '</div>' : '') +
      '<div class="s173-msg" data-msg hidden></div></div>' +
      '<div class="s173-mf"><button type="button" class="s173-btn s173-btn--ghost" data-s173-close>Close</button>' + (me.policy.mode !== 'STRICT' ? '<button type="button" class="s173-btn s173-btn--ghost" data-noface title="Practice mode: punch records, HR sees a face-scan flag">⏩ Punch without face scan</button>' : '') + '<button type="button" class="s173-btn s173-btn--go s173-btn--big" data-go disabled>' + (me.face.enrolled ? (next === 'IN' ? '🟢 Punch In' : '🔴 Punch Out') : '📸 Enroll face (3 sec)') + '</button></div>', 's173-modal--pulse');
    var video = m.querySelector('[data-v]'); var st = function (t) { var s = m.querySelector('[data-st]'); if (s) s.textContent = t; };
    var msg = function (kind, t) { var x = m.querySelector('[data-msg]'); if (!x) return; x.hidden = !t; x.className = 's173-msg s173-msg--' + kind; x.innerHTML = t || ''; };
    var cam = null; var fa = null;
    m.parentNode._onClose = function () { stopCamera(cam); };
    m.querySelectorAll('[data-s173-close]').forEach(function (b) { b.onclick = closeModal; });
    var tv = m.querySelector('[data-travel]'); var pp = m.querySelector('[data-purpose]');
    tv.onclick = function () { PULSE.travel = !PULSE.travel; tv.textContent = '🚗 Travel ' + (PULSE.travel ? 'ON' : 'OFF'); tv.className = 's173-btn ' + (PULSE.travel ? 's173-btn--warn' : 's173-btn--ghost'); pp.hidden = !PULSE.travel; paintBar(); };
    pp.onchange = function () { PULSE.purpose = pp.value; };
    var goBtn = m.querySelector('[data-go]');
    Promise.all([loadFace(), startCamera(video)]).then(function (r) {
      fa = r[0]; cam = r[1];
      var soft = m.querySelector('[data-look-soft]'); if (soft) { try { soft.srcObject = cam.stream; soft.play().catch(function () { /* preview only */ }); } catch (_e) { /* preview only */ } }
      if (cam.virtual) { st('⚠️ Virtual / software camera — asli camera use kariye.'); }
      else st('✓ Camera ready'); goBtn.disabled = false;
      if (opts.autoStart) goBtn.click();
    }).catch(function (e) { st('⚠️ ' + (e && e.message ? e.message : 'Camera / face engine not available.')); msg('err', 'Camera allow kariye (browser permission) aur dobara kholiye. Gallery / photo upload allowed nahi hai.' + (me.policy.mode !== 'STRICT' ? ' Abhi ke liye "Punch without face scan" dabaiye — HR ko flag dikhega.' : '')); });
    var goLabel = function () { return me.face.enrolled ? (next === 'IN' ? '🟢 Punch In' : '🔴 Punch Out') : '📸 Enroll face (3 sec)'; };
    // One punch path for the face flow and the Practice-mode "no face scan" fallback (server records + flags it for HR).
    var punchWith = function (face) {
      var mobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
      return (mobile && !PULSE.travel ? getGps(st, me.policy.gpsAccuracyM) : (PULSE.travel ? getGps(st, 200) : Promise.resolve(null))).then(function (gps) {
        return fingerprint().then(function (fp) {
          var body = { type: next, deviceKind: mobile ? 'MOBILE' : 'LAPTOP', clientTs: new Date().toISOString(), fingerprint: fp,
            travel: PULSE.travel ? { on: true, purpose: PULSE.purpose } : { on: false }, face: face || {} };
          if (gps) { body.lat = gps.lat; body.lng = gps.lng; body.accuracyM = gps.accuracyM; body.mockLocation = gps.mockLocation; }
          return sendPunch(body);
        });
      }).then(function (r) {
        PULSE.busy = false;
        if (r.queued) { goBtn.textContent = '⏳ Queued'; msg('warn', '📶 Network weak — punch phone mein queue hai, network aate hi apne aap bhej diya jaayega.'); return; }
        if (!r.ok) { if (r.next) next = r.next; goBtn.disabled = false; goBtn.textContent = goLabel(); if (nf) nf.disabled = false; msg(r.alreadyRecorded ? 'ok' : 'err', esc(r.error || 'Punch failed.')); return; }
        goBtn.textContent = 'Done ✓'; goBtn.disabled = true; if (nf) nf.disabled = true;
        var look = lookSnapshot(video); // display-only copy, taken after the server accepted the punch
        if (look) lookRemember({ day: new Date().toDateString(), type: String(r.type || ''), at: String(r.serverTimeIst || '').slice(-8), img: look });
        msg('ok', (look ? '<img class="s173-look-thumb" alt="" src="' + look + '">' : '') + '✓ Punched ' + esc(r.type) + ' · ' + esc(r.serverTimeIst) + (r.travel ? ' · 🚗 ' + esc(r.travel) : '') + (r.practiceNotes && r.practiceNotes.length ? '<div class="s173-muted">Practice mode note (HR ko dikhega): ' + esc(r.practiceNotes.join(' ')) + '</div>' : ''));
        PULSE.at = 0; loadMe(true).then(paintBar);
        setTimeout(closeModal, r.practiceNotes && r.practiceNotes.length ? 4500 : 1800);
      });
    };
    var nf = m.querySelector('[data-noface]');
    if (nf) nf.onclick = function () {
      if (PULSE.busy) return;
      if (PULSE.travel && !PULSE.purpose) return msg('warn', 'Travel ka purpose chuniye.');
      PULSE.busy = true; nf.disabled = true; goBtn.disabled = true; nf.textContent = 'Working…'; msg('info', '');
      punchWith({ camera: cam ? { label: cam.label, virtual: cam.virtual } : undefined }).catch(function (e) {
        PULSE.busy = false; nf.disabled = false; goBtn.disabled = !fa; msg('err', esc((e && e.message) || 'Something went wrong — try again.'));
      }).then(function () { nf.textContent = '⏩ Punch without face scan'; });
    };
    goBtn.onclick = function () {
      if (PULSE.busy) return;
      if (PULSE.travel && !PULSE.purpose) return msg('warn', 'Travel ka purpose chuniye.');
      PULSE.busy = true; goBtn.disabled = true; goBtn.textContent = 'Working…'; msg('info', '');
      var enrolled = me.face.enrolled;
      api('GET', '/api/v12173/pulse/challenge').then(function (ch) {
        if (!ch.ok) throw new Error(ch.error || 'Liveness check could not start.');
        return runLiveness(fa, video, ch.challenge, enrolled ? 1 : 6, st).then(function (live) { return { ch: ch, live: live }; });
      }).then(function (x) {
        if (!enrolled) {
          if (!x.live.passed) throw new Error('Bataya gaya action pakda nahi gaya — dobara try kariye.');
          return api('POST', '/api/v12173/pulse/enroll', { challengeToken: x.ch.token, liveness: { passed: true, challenge: x.live.challenge, staticFrames: x.live.staticFrames }, descriptors: x.live.descriptors, camera: { label: cam.label, virtual: cam.virtual } }).then(function (r) {
            if (!r.ok) throw new Error(r.error || 'Enrollment failed.');
            me.face.enrolled = true; msg('ok', r.message || 'Face enrolled ✓');
            PULSE.busy = false; goBtn.disabled = false; goBtn.textContent = next === 'IN' ? '🟢 Punch In' : '🔴 Punch Out';
            return null;
          });
        }
        return punchWith({ descriptor: x.live.descriptors[0] || null, challengeToken: x.ch.token, liveness: { passed: x.live.passed, challenge: x.live.challenge, staticFrames: x.live.staticFrames }, camera: { label: cam.label, virtual: cam.virtual } });
      }).catch(function (e) {
        PULSE.busy = false; goBtn.disabled = false; goBtn.textContent = goLabel();
        msg('err', esc((e && e.message) || 'Something went wrong — try again.'));
      });
    };
  }
  function sendPunch(body) {
    return api('POST', '/api/v12173/pulse/punch', body).then(function (r) {
      if (r.network || r.httpStatus === 0 || r.httpStatus === 502 || r.httpStatus === 503 || r.httpStatus === 504) {
        var q = queue(); q.push({ body: body, queuedAt: Date.now() }); setQueue(q); return { ok: false, queued: true };
      }
      return r;
    });
  }
  function flushQueue() {
    var q = queue(); if (!q.length || !navigator.onLine || PULSE.flushing) return;
    PULSE.flushing = true;
    var item = q[0];
    var body = Object.assign({}, item.body, { queued: true, queuedMs: Date.now() - item.queuedAt });
    api('POST', '/api/v12173/pulse/punch', body).then(function (r) {
      PULSE.flushing = false;
      if (r.network || r.httpStatus === 0 || r.httpStatus >= 502) return;
      setQueue(queue().slice(1));
      toast(r.ok ? '✓ Queued punch sent (' + r.type + ' · ' + r.serverTimeIst + ')' : ('Queued punch: ' + (r.error || 'not accepted')), r.ok ? 'ok' : 'warn');
      PULSE.at = 0; loadMe(true).then(paintBar);
    });
  }
  window.addEventListener('online', flushQueue);
  setInterval(flushQueue, 30000);
  // ---- Quick Punch bar (mobile) / pill (desktop)
  function paintBar() {
    var me = PULSE.me;
    var bar = document.getElementById('s173Quick');
    var show = signedIn() && me && me.ok && me.linked && me.today && Array.isArray(me.today.punches) && !(window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer && window.STATE.bootstrap.viewer.isPartner);
    if (!show) { if (bar) bar.remove(); document.documentElement.classList.remove('s173-has-quick'); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 's173Quick'; bar.className = 's173-quick'; document.body.appendChild(bar); placeBarV12177(bar); }
    var next = me.today.next; var q = queue().length;
    var last = me.today.punches.length ? me.today.punches[me.today.punches.length - 1] : null;
    // v12.1.77 (TKT-2026-1172): the bar sat on top of screen buttons. It can now be dragged anywhere (⠿) and
    // folded to a small round button (–); both are remembered on this device.
    var mini = lsGetV12177(QMIN_V12177) === '1';
    bar.classList.toggle('s173-quick--min', mini);
    if (mini) {
      bar.innerHTML = '<button type="button" class="s173-qbtn s173-qbtn--' + (next === 'IN' ? 'in' : 'out') + ' s173-qbtn--round" data-q="expand" title="Show Punch bar (drag to move)" aria-label="Show Punch bar">' + (next === 'IN' ? '🟢' : '🔴') + (q ? '⏳' : '') + '</button>';
      wireDragV12177(bar, bar.querySelector('[data-q="expand"]'), function () { lsSetV12177(QMIN_V12177, '0'); paintBar(); });
      document.documentElement.classList.add('s173-has-quick');
      return;
    }
    bar.innerHTML = '<span class="s173-qdrag" data-q="drag" title="Drag to move" aria-label="Drag to move">⠿</span>' +
      '<button type="button" class="s173-qbtn s173-qbtn--' + (next === 'IN' ? 'in' : 'out') + '" data-q="punch">' + (next === 'IN' ? '🟢 Punch In' : '🔴 Punch Out') + '</button>' +
      '<span class="s173-qinfo">' + (last ? esc(last.type + ' ' + last.at) : 'Aaj koi punch nahi') + (q ? ' · ⏳ ' + q + ' queued' : '') + '</span>' +
      (PULSE.travel ? '<span class="s173-badge-travel">🚗 Travel</span>' : '') + '<button type="button" class="s173-qbtn s173-qbtn--ghost" data-q="travel" title="Travel / Field mode">🚗</button>' +
      '<button type="button" class="s173-qbtn s173-qbtn--ghost" data-q="min" title="Make small" aria-label="Make the Punch bar small">–</button>';
    bar.querySelector('[data-q="punch"]').onclick = function () { openPulse({ autoStart: false }); };
    bar.querySelector('[data-q="travel"]').onclick = function () { PULSE.travel = !PULSE.travel; paintBar(); if (PULSE.travel) toast('🚗 Travel mode ON — punch karte waqt purpose chuniye.', 'ok'); };
    bar.querySelector('[data-q="min"]').onclick = function () { lsSetV12177(QMIN_V12177, '1'); paintBar(); };
    wireDragV12177(bar, bar.querySelector('[data-q="drag"]'), null);
    document.documentElement.classList.add('s173-has-quick');
  }
  var QPOS_V12177 = 's173_quick_pos_v12177'; var QMIN_V12177 = 's173_quick_min_v12177';
  function lsGetV12177(k) { try { return localStorage.getItem(k); } catch (_e) { return null; } }
  function lsSetV12177(k, v) { try { localStorage.setItem(k, v); } catch (_e) { /* private mode */ } }
  function clampBarV12177(bar, x, y) {
    var w = bar.offsetWidth || 60; var h = bar.offsetHeight || 48;
    return { x: Math.max(4, Math.min(window.innerWidth - w - 4, x)), y: Math.max(4, Math.min(window.innerHeight - h - 4, y)) };
  }
  function placeBarV12177(bar) {
    var p = null; try { p = JSON.parse(lsGetV12177(QPOS_V12177) || 'null'); } catch (_e) { p = null; }
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') return;
    requestAnimationFrame(function () {
      var c = clampBarV12177(bar, p.x, p.y);
      bar.style.left = c.x + 'px'; bar.style.top = c.y + 'px'; bar.style.right = 'auto'; bar.style.bottom = 'auto';
    });
  }
  // Pointer drag on the handle. A press that moves < 6 px is a click (onTap), so the folded button still opens.
  function wireDragV12177(bar, handle, onTap) {
    if (!handle) return;
    handle.style.touchAction = 'none';
    handle.addEventListener('pointerdown', function (ev) {
      if (ev.button != null && ev.button !== 0) return;
      var r = bar.getBoundingClientRect(); var sx = ev.clientX; var sy = ev.clientY; var moved = false;
      try { handle.setPointerCapture(ev.pointerId); } catch (_e) { /* old browser */ }
      function mv(e) {
        if (!moved && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) < 6) return;
        moved = true;
        var c = clampBarV12177(bar, r.left + e.clientX - sx, r.top + e.clientY - sy);
        bar.style.left = c.x + 'px'; bar.style.top = c.y + 'px'; bar.style.right = 'auto'; bar.style.bottom = 'auto';
      }
      function up() {
        handle.removeEventListener('pointermove', mv); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up);
        if (moved) {
          var b = bar.getBoundingClientRect(); lsSetV12177(QPOS_V12177, JSON.stringify({ x: Math.round(b.left), y: Math.round(b.top) }));
          // v12.1.74 C3b stacks Kanha / page room above the strip only while it sits in its own bottom place.
          if (typeof window.measureQuickStripV12174 === 'function') { try { window.measureQuickStripV12174(); } catch (_e) { /* layer absent */ } }
        }
        else if (typeof onTap === 'function') onTap();
      }
      handle.addEventListener('pointermove', mv); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
      ev.preventDefault();
    });
  }
  window.addEventListener('resize', function () { var b = document.getElementById('s173Quick'); if (b && b.style.left) { var c = clampBarV12177(b, parseFloat(b.style.left) || 0, parseFloat(b.style.top) || 0); b.style.left = c.x + 'px'; b.style.top = c.y + 'px'; } });
  // ---- HR / Admin policy panel (HR & Payroll tab)
  var POL = { on: false, denied: false };
  function hrPolicyTab() {
    if (curTab() !== 'HR' || POL.denied) { POL.on = false; return; }
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    var tray = stage.querySelector('.smyk700-subtab-tray'); if (!tray) return;
    if (!tray.querySelector('[data-s173-pol]')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'smyk700-subtab-btn'; b.setAttribute('data-s173-pol', '1'); b.hidden = true;
      b.innerHTML = '<span>🟢 Pulse Policy</span>';
      b.addEventListener('click', function () { POL.on = true; renderPolicy(stage, tray); });
      tray.appendChild(b);
      tray.addEventListener('click', function (ev) { if (!ev.target.closest('[data-s173-pol]')) POL.on = false; });
      // One access check per 5 min (60 s after an error) — never a request per tray repaint.
      var showIt = function () { if (POL.allowed) b.hidden = false; else b.remove(); };
      if (POL.allowed != null && Date.now() < POL.until) showIt();
      else if (!POL.checking) {
        POL.checking = true;
        api('GET', '/api/v12173/pulse/policy').then(function (r) {
          POL.checking = false;
          if (r.httpStatus === 403 || r.httpStatus === 401) { POL.denied = true; POL.allowed = false; }
          else { POL.allowed = Boolean(r.ok); POL.until = Date.now() + (r.ok ? 300000 : 60000); }
          showIt();
        });
      } else b.remove();
    }
    if (POL.on && !stage.querySelector('#s173Policy')) renderPolicy(stage, tray);
  }
  function renderPolicy(stage, tray) {
    Array.prototype.forEach.call(tray.querySelectorAll('.smyk700-subtab-btn'), function (x) { x.classList.toggle('active', x.hasAttribute('data-s173-pol')); });
    var sib = tray.nextElementSibling; while (sib) { var n = sib.nextElementSibling; if (sib.id !== 's173Policy') sib.style.display = 'none'; sib = n; }
    var box = stage.querySelector('#s173Policy');
    if (!box) { box = document.createElement('div'); box.id = 's173Policy'; box.className = 'card700 s173-card'; tray.insertAdjacentElement('afterend', box); }
    box.innerHTML = '<div class="s173-muted">Loading Pulse policy…</div>';
    Promise.all([api('GET', '/api/v12173/pulse/policy'), api('GET', '/api/v12173/pulse/flags')]).then(function (rr) {
      var r = rr[0]; var fl = rr[1];
      if (!r.ok) { box.innerHTML = '<div class="s173-err">' + esc(r.error || 'Could not load.') + '</div>'; return; }
      var p = r.policy;
      var modeOpts = function (cur) { return r.modes.map(function (m) { return '<option' + (m === cur ? ' selected' : '') + '>' + m + '</option>'; }).join(''); };
      box.innerHTML = '<div class="s173-hub-h"><b>🟢 Samyak Pulse policy</b><span class="s173-pill s173-pill--' + (p.mode === 'STRICT' ? 'strict' : 'practice') + '">' + (p.mode === 'STRICT' ? 'Strict Enforced' : 'Practice Mode') + '</span>' +
        '<span class="s173-muted">' + r.counts.linked + '/' + r.counts.active + ' staff linked to a portal login · ' + r.counts.faceEnrolled + ' face-enrolled · CMD & Superadmins exempt</span>' +
        (r.canFlipMode ? '<span class="s173-grow"></span><button type="button" class="s173-btn s173-btn--warn" data-flip>' + (p.mode === 'STRICT' ? 'Switch to Practice' : 'Switch to Strict (1-click)') + '</button>' : '') + '</div>' +
        '<div class="s173-grid3"><label>Double-tap shield (sec)<input class="s173-in" type="number" min="60" max="120" data-p="doubleTapSec" value="' + p.doubleTapSec + '"></label>' +
        '<label>GPS accuracy needed (m)<input class="s173-in" type="number" min="10" max="35" data-p="gpsAccuracyM" value="' + p.gpsAccuracyM + '"></label>' +
        '<label>Default branch radius (m)<input class="s173-in" type="number" min="25" max="30" data-p="geofenceRadiusM" value="' + p.geofenceRadiusM + '"></label></div>' +
        '<h4>Branches · radius & office internet (laptop punch)</h4><div class="s173-table">' + r.branches.map(function (b) {
          return '<div class="s173-tr" data-br="' + esc(b.branch) + '"><span>' + esc(b.branch) + '</span><input class="s173-in s173-in--s" type="number" min="25" max="30" data-b="radiusM" value="' + b.radiusM + '"><input class="s173-in" data-b="ips" placeholder="Office public IPs, e.g. 103.21.4.10, 49.36.0.0/24" value="' + esc(b.ips.join(', ')) + '"><label class="s173-chk"><input type="checkbox" data-b="laptopAllowed"' + (b.laptopAllowed ? ' checked' : '') + '> Laptop</label></div>';
        }).join('') + '</div>' +
        '<h4>Employees · mode</h4><div class="s173-muted">STANDARD = mobile geofence or office laptop · MOBILE_ONLY · FIELD = travel allowed · EXEMPT</div><div class="s173-table s173-table--scroll">' + r.employees.map(function (e) {
          return '<div class="s173-tr"><span>' + esc(e.name) + ' <span class="s173-muted">' + esc(e.code) + ' · ' + esc(e.branch) + (e.linked ? '' : ' · ⚠️ no portal email') + (e.faceEnrolled ? ' · 🙂 face' : '') + '</span></span><select class="s173-in s173-in--s" data-emp="' + esc(e.code) + '">' + modeOpts(e.mode) + '</select></div>';
        }).join('') + '</div>' +
        '<div class="s173-row"><span class="s173-grow"></span><span class="s173-msg" data-pm hidden></span><button type="button" class="s173-btn s173-btn--go" data-save>Save policy</button></div>' +
        '<h4>Pulse flags (last 14 days · HR review)</h4><div class="s173-table">' + ((fl.ok && fl.items) || []).slice(0, 80).map(function (f) {
          return '<div class="s173-tr"><span>' + esc(f.at) + ' · <b>' + esc(f.name || f.code) + '</b> · ' + esc(f.type || '') + ' · ' + esc(f.device || '') + '</span><span class="s173-tag">' + esc(f.result) + '</span><span class="s173-muted">' + esc((f.flags || []).concat((f.quietFlags || []).map(function (q) { return q + ' (quiet)'; })).join(', ')) + '</span>' +
            (f.reviewedBy ? '<span class="s173-muted">✓ ' + esc(f.reviewedBy) + '</span>' : '<button type="button" class="s173-btn s173-btn--ghost" data-rv="' + f.id + '">Reviewed</button>') + '</div>';
        }).join('') + '</div>';
      var pm = function (k, t) { var x = box.querySelector('[data-pm]'); x.hidden = !t; x.className = 's173-msg s173-msg--' + k; x.textContent = t || ''; };
      box.querySelector('[data-save]').onclick = function () {
        var btn = this; var body = { branches: {}, employees: {} };
        box.querySelectorAll('[data-p]').forEach(function (i) { body[i.getAttribute('data-p')] = Number(i.value); });
        box.querySelectorAll('[data-br]').forEach(function (row) { body.branches[row.getAttribute('data-br')] = { radiusM: Number(row.querySelector('[data-b="radiusM"]').value), ips: row.querySelector('[data-b="ips"]').value, laptopAllowed: row.querySelector('[data-b="laptopAllowed"]').checked }; });
        box.querySelectorAll('[data-emp]').forEach(function (s) { body.employees[s.getAttribute('data-emp')] = s.value; });
        btn.disabled = true; btn.textContent = 'Working…';
        api('POST', '/api/v12173/pulse/policy', body).then(function (x) { btn.disabled = false; btn.textContent = x.ok ? 'Done ✓' : 'Save policy'; pm(x.ok ? 'ok' : 'err', x.ok ? 'Saved ✓ — applies to the next punch on every device.' : (x.error || 'Could not save.')); setTimeout(function () { btn.textContent = 'Save policy'; }, 1500); });
      };
      var fb = box.querySelector('[data-flip]'); if (fb) fb.onclick = function () { flipPulseMode(p.mode === 'STRICT' ? 'PRACTICE' : 'STRICT', fb, function () { renderPolicy(stage, tray); }); };
      box.querySelectorAll('[data-rv]').forEach(function (b) { b.onclick = function () { b.disabled = true; b.textContent = 'Working…'; api('POST', '/api/v12173/pulse/flags/' + b.getAttribute('data-rv') + '/review', { note: 'Reviewed' }).then(function (x) { b.textContent = x.ok ? 'Done ✓' : (x.error || 'Failed'); }); }; });
    });
  }
  function flipPulseMode(mode, btn, after) {
    var txt = mode === 'STRICT' ? 'Switch Samyak Pulse to STRICT Enforced Mode? Failed face / location checks will BLOCK punches (CMD & Superadmins stay exempt).' : 'Switch Samyak Pulse back to Practice Mode? Failed checks will be logged and flagged to HR, but punches are recorded.';
    if (!window.confirm(txt)) return;
    var old = btn.textContent; btn.disabled = true; btn.textContent = 'Working…';
    api('POST', '/api/v12173/cmd/pulse-mode', { mode: mode }).then(function (r) {
      btn.disabled = false; btn.textContent = r.ok ? 'Done ✓' : old;
      toast(r.ok ? ('Samyak Pulse is now ' + (mode === 'STRICT' ? 'STRICT Enforced' : 'Practice') + ' ✓') : (r.error || 'Could not switch.'), r.ok ? 'ok' : 'err');
      PULSE.at = 0; if (after) setTimeout(after, 500);
    });
  }

  // ======================================================================= D. 👑 CMD tab
  var CMD = { known: false, isCmd: false, on: false };
  function cmdGate() {
    if (CMD.known || CMD.pending || !signedIn() || Date.now() - (CMD.tried || 0) < 30000) return;
    CMD.pending = true; CMD.tried = Date.now();
    api('GET', '/api/v12173/status').then(function (r) { CMD.pending = false; if (r.ok || r.httpStatus === 401 || r.httpStatus === 403) { CMD.known = true; CMD.isCmd = Boolean(r.ok && r.isCmd); } });
  }
  function cmdPin() {
    var existing = document.getElementById('s173CmdPin');
    if (!CMD.isCmd) { if (existing) existing.remove(); return; }
    var nav = document.getElementById('smyk700TopNavBar');
    if (existing && (isMobile() ? existing.parentNode === document.body : existing.parentNode === nav)) { existing.classList.toggle('is-on', CMD.on); return; }
    if (existing) existing.remove();
    var b = document.createElement('button'); b.type = 'button'; b.id = 's173CmdPin'; b.className = 's173-cmdpin' + (CMD.on ? ' is-on' : '');
    b.setAttribute('aria-label', 'CMD tab'); b.innerHTML = '<span>👑</span><span class="s173-cmdpin-l">CMD</span>';
    b.onclick = function () { openCmdTab(); };
    if (!isMobile() && nav) nav.insertBefore(b, nav.firstChild); else { b.classList.add('s173-cmdpin--float'); document.body.appendChild(b); }
  }
  function openCmdTab() {
    var stage = document.getElementById('smyk700AppleOsStage');
    // Mobile App Mode (≤768 px) hides the stage: the CMD tab opens as a full-screen sheet there.
    var sheet = !stage || document.documentElement.classList.contains('smyk1214-mobile-mode') || !stage.offsetParent;
    CMD.on = true; cmdPin();
    var box = document.getElementById('s173Cmd'); if (box) box.remove();
    box = document.createElement('section'); box.id = 's173Cmd'; box.className = 's173-cmdtab' + (sheet ? ' s173-cmdtab--sheet' : '');
    if (sheet) document.body.appendChild(box);
    else {
      Array.prototype.forEach.call(stage.children, function (c) { c.setAttribute('data-s173-hidden', '1'); });
      stage.insertBefore(box, stage.firstChild);
    }
    box.innerHTML = '<div class="s173-muted s173-pad">Loading CMD tab…</div>';
    paintCmd(box);
    var unhook = function (ev) {
      if (ev.target.closest('#s173Cmd') || ev.target.closest('#s173CmdPin') || ev.target.closest('#s173Modal')) return;
      if (ev.target.closest('#smyk700TopNavBar button, .smyk700-sidebar button, nav button, [onclick*="navV700"]')) closeCmdTab();
    };
    document.addEventListener('click', unhook, true);
    CMD.unhook = unhook;
  }
  function closeCmdTab() {
    CMD.on = false;
    var box = document.getElementById('s173Cmd'); if (box) box.remove();
    document.querySelectorAll('[data-s173-hidden]').forEach(function (c) { c.removeAttribute('data-s173-hidden'); });
    if (CMD.unhook) document.removeEventListener('click', CMD.unhook, true);
    cmdPin();
  }
  function paintCmd(box) {
    api('GET', '/api/v12173/cmd/overview?fresh=1').then(function (r) {
      if (!r.ok) { box.innerHTML = '<div class="s173-err s173-pad">' + esc(r.error || 'CMD tab is not available.') + '</div>'; return; }
      if (!r.pulse || !r.autofix || !r.mail || !Array.isArray(r.red)) { box.innerHTML = '<div class="s173-err s173-pad">CMD tab could not load — try again.</div>'; return; }
      var p = r.pulse; var a = r.autofix;
      box.innerHTML = '<div class="s173-cmd-h"><b>👑 CMD</b><span class="s173-muted">Only genuine Red items need you · everything else runs on its owner.</span><span class="s173-grow"></span><button type="button" class="s173-btn s173-btn--ghost" data-close>✕ Close</button></div>' +
        '<div class="s173-cmd-grid">' +
        '<div class="s173-card s173-cmd-card"><div class="s173-cmd-t">🟢 Samyak Pulse</div><div class="s173-cmd-big">' + (p.mode === 'STRICT' ? '🔒 Strict Enforced' : '🧪 Practice Mode') + '</div><div class="s173-muted">' + (p.mode === 'STRICT' ? 'Failed checks block punches.' : 'Failed checks are logged + flagged to HR; punches still record.') + (p.changedBy ? ' · last change ' + esc(p.changedBy) : '') + '</div>' +
        '<button type="button" class="s173-btn ' + (p.mode === 'STRICT' ? 's173-btn--ghost' : 's173-btn--warn') + '" data-pm>' + (p.mode === 'STRICT' ? 'Back to Practice' : 'Go Strict (1-click)') + '</button></div>' +
        '<div class="s173-card s173-cmd-card"><div class="s173-cmd-t">🛠️ Cloud Auto-Fixer</div><div class="s173-cmd-big">' + (a.enabled ? '✅ ON' : '⏸️ OFF') + '</div><div class="s173-row"><label class="s173-switch"><input type="checkbox" data-af' + (a.enabled ? ' checked' : '') + '><span></span></label>' +
        '<select class="s173-in s173-in--s" data-cad>' + a.cadences.map(function (c) { return '<option value="' + c + '"' + (c === a.cadenceMinutes ? ' selected' : '') + '>every ' + (c < 60 ? c + ' min' : (c / 60) + ' h') + '</option>'; }).join('') + '</select></div>' +
        '<div class="s173-muted">' + (a.lastRunAt ? 'Last batch ' + esc(new Date(a.lastRunAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })) : 'No batch yet') + '</div></div>' +
        '<div class="s173-card s173-cmd-card"><div class="s173-cmd-t">✉️ Alert emails</div><div class="s173-cmd-big">' + (r.mail.delivering ? '✅ ' + esc(r.mail.transport) : '⚠️ Queued only') + '</div><div class="s173-muted">' + (r.mail.delivering ? 'Outbound alerts deliver.' : 'Mail key missing: ' + esc(r.mail.missingKeyName) + ' — alerts wait in the queue.') + '</div></div>' +
        '</div><div class="s173-cmd-h"><b>🔴 Needs CMD · ' + r.counts.red + '</b><span class="s173-muted">' + r.counts.waitingOnTeam + ' other items are with their owners (Approvals → Waiting on Others)</span></div>' +
        '<div class="s173-cmd-cards" data-red>' + (r.red.length ? r.red.map(function (i) {
          return '<div class="s173-yn" data-s173-item="' + esc(i.key) + '"><div class="s173-yn-t"><b>' + esc(i.title) + '</b>' + (i.amountRs ? ' <span class="s173-amt">' + rs(i.amountRs) + '</span>' : '') + '</div><div class="s173-muted">' + esc([i.branch, i.student, i.createdAtIst].filter(Boolean).join(' · ')) + '</div>' +
            '<div class="s173-why">' + esc(i.why || '') + '</div><div class="s173-row"><input class="s173-in" data-s173-reason placeholder="Reason (needed for No / Tier-3)"><button type="button" class="s173-btn s173-btn--go" data-yn="yes" data-key="' + esc(i.key) + '">✓ Yes</button><button type="button" class="s173-btn s173-btn--no" data-yn="no" data-key="' + esc(i.key) + '">✕ No</button></div><div class="s173-msg" data-s173-msg hidden></div></div>';
        }).join('') : '<div class="s173-empty">🎉 Nothing needs CMD right now.</div>') + '</div>';
      box.querySelector('[data-close]').onclick = closeCmdTab;
      box.querySelector('[data-pm]').onclick = function () { flipPulseMode(p.mode === 'STRICT' ? 'PRACTICE' : 'STRICT', this, function () { paintCmd(box); }); };
      var saveAf = function () {
        var en = box.querySelector('[data-af]').checked; var cad = Number(box.querySelector('[data-cad]').value);
        api('POST', '/api/v12173/cmd/autofix', { enabled: en, cadenceMinutes: cad }).then(function (x) { toast(x.ok ? ('Cloud Auto-Fixer ' + (x.autofix.enabled ? 'ON' : 'OFF') + ' · every ' + (x.autofix.cadenceMinutes < 60 ? x.autofix.cadenceMinutes + ' min' : (x.autofix.cadenceMinutes / 60) + ' h') + ' ✓') : (x.error || 'Could not save.'), x.ok ? 'ok' : 'err'); if (x.ok) paintCmd(box); });
      };
      box.querySelector('[data-af]').onchange = saveAf; box.querySelector('[data-cad]').onchange = saveAf;
      var byKey = {}; r.red.forEach(function (i) { byKey[i.key] = i; });
      box.querySelectorAll('[data-yn]').forEach(function (b) {
        b.onclick = function () {
          var it = byKey[b.getAttribute('data-key')]; if (!it) return;
          var row = b.closest('[data-s173-item]');
          var acts = (it.how && it.how.actions) || [];
          var yes = acts.filter(function (x) { return x.decision !== 'REJECT' && x.decision !== 'HOLD'; })[0];
          var decision = b.getAttribute('data-yn') === 'yes' ? (yes ? yes.decision : 'APPROVE') : 'REJECT';
          if (!acts.length) { go(it.where); return; }
          HUB.items = HUB.items || {}; HUB.items[it.key] = it;
          var proxy = document.createElement('button'); proxy.setAttribute('data-s173-key', it.key); proxy.setAttribute('data-s173-act', decision);
          b.parentNode.appendChild(proxy); proxy.hidden = true;
          b.textContent = 'Working…';
          decide(proxy);
          setTimeout(function () { if (document.body.contains(row) && !row.classList.contains('is-done')) b.textContent = b.getAttribute('data-yn') === 'yes' ? '✓ Yes' : '✕ No'; }, 4000);
        };
      });
    });
  }
  window.SamyakV12173CmdRefresh = function () { var box = document.getElementById('s173Cmd'); if (box) paintCmd(box); };

  // ======================================================================= loop
  var last = 0; var bootPulse = false;
  function tick() {
    if (!signedIn()) return;
    var now = Date.now(); if (now - last < 800) return; last = now;
    cmdGate();
    try { cmdPin(); } catch (_e) { /* ignore */ }
    if (CMD.on && !document.getElementById('s173Cmd')) { CMD.on = false; document.querySelectorAll('[data-s173-hidden]').forEach(function (c) { c.removeAttribute('data-s173-hidden'); }); cmdPin(); }
    try { hrPolicyTab(); } catch (_e) { /* ignore */ }
    if (!PULSE.me || Date.now() - PULSE.at > 120000) loadMe(false).then(paintBar); else if (!document.getElementById('s173Quick')) paintBar();
    if (!bootPulse) {
      bootPulse = true;
      var qs = new URLSearchParams(location.search);
      if (qs.get('pulse')) setTimeout(function () { openPulse({ autoStart: false }); }, 1500);
    }
  }
  setInterval(tick, 1000);
  window.SamyakV12173 = { VER: VER, renderHub: renderHub, openCorrectionForm: openCorrectionForm, decorateKanhaAnswer: decorateKanhaAnswer, openPulse: openPulse, openCmdTab: openCmdTab, closeCmdTab: closeCmdTab, _hub: HUB, _pulse: PULSE };
})();
