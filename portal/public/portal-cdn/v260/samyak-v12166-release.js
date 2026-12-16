/*
 * Samyak One Portal — Branch clean-up with 1-tap undo, CMD Away Mode, royalty reminders, Due Desk 3rd promise,
 * Lead → Visit % / Visit → Admission % on the sales screens, readable chips and badges.
 * Inline cards only (no popups), plain words; every rule is decided by the server.
 */
(function () {
  'use strict';
  if (window.SamyakV12166) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var nativeFetch = window.fetch.bind(window);
  function api(method, url, body) {
    return nativeFetch(url, { method: method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function (e) { return { ok: false, httpStatus: 0, error: (e && e.message) || 'Network error' }; });
  }
  function inr(n) { return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }
  function when(t) { if (!t) return ''; try { return new Date(t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (_e) { return ''; } }

  // ------------------------------------------------------------- Style: Jaipur warmth + WCAG AA contrast ----
  (function css() {
    if (document.getElementById('s166Style')) return;
    var st = document.createElement('style'); st.id = 's166Style';
    st.textContent = [
      '.s166-card{background:linear-gradient(180deg,#FFFFFF,#FFF8EE);border:1px solid #EADCC3;border-radius:14px;padding:12px 14px;margin:8px 0;color:#1E293B}',
      '.s166-h{font-weight:900;font-size:15px;color:#7A3E12}',
      '.s166-muted{font-size:12px;color:#57534E}',
      '.s166-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:4px 0;border-bottom:1px dashed #EADCC3}',
      '.s166-row:last-child{border-bottom:0}',
      '.s166-btn{border:1px solid #D6B98C;background:#FFF7E8;color:#7A3E12;border-radius:999px;padding:4px 12px;font-weight:800;font-size:12.5px;cursor:pointer}',
      '.s166-btn:hover{background:#FDEBC8}.s166-btn[disabled]{opacity:.6;cursor:wait}',
      '.s166-btn--on{background:#7A3E12;color:#FFFFFF;border-color:#7A3E12}',
      '.s166-pill{display:inline-block;border-radius:999px;padding:1px 9px;font-size:11.5px;font-weight:800}',
      '.s166-pill--ok{background:#DCFCE7;color:#14532D}.s166-pill--warn{background:#FEF3C7;color:#78350F}.s166-pill--red{background:#FFE4E6;color:#881337}.s166-pill--info{background:#E0E7FF;color:#1E3A8A}',
      '.s166-conv{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 8px}',
      '.s166-kpi{flex:1 1 150px;border:1px solid #EADCC3;border-radius:12px;padding:8px 12px;background:#FFFDF8}',
      '.s166-kpi b{display:block;font-size:22px;line-height:1.1;color:#7A3E12}.s166-kpi span{font-size:12px;color:#57534E;font-weight:700}',
      '.s166-undone{opacity:.55;text-decoration:line-through}',
      // Readable chips / badges across the portal (WCAG AA ≥ 4.5:1 on light backgrounds).
      '.s163-muted{color:#57534E!important}.s163-chip--warn{color:#991B1B!important}.s163-badge--warn{color:#78350F!important}.s163-badge--ok{color:#14532D!important}.s163-badge--red{color:#881337!important}',
      '.s60-n{color:#FFFFFF}.s66-ph{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:-2px 0 6px;padding-bottom:4px;border-bottom:1px solid #EADCC3}',
      '.s66-x{border:1px solid #D6B98C;background:#FFF7E8;color:#7A3E12;border-radius:999px;width:26px;height:26px;font-weight:900;cursor:pointer;line-height:1}',
      '.s66-confirm{background:#047857!important;border-color:#047857!important;color:#FFFFFF!important}',
      '[data-theme=dark] .s166-card,[data-theme=dark] .s166-kpi{background:#1A1D26;border-color:#5B4A35;color:#F3F4F6}',
      '[data-theme=dark] .s166-h,[data-theme=dark] .s166-kpi b{color:#FBD38D}[data-theme=dark] .s166-muted,[data-theme=dark] .s166-kpi span{color:#D6D3D1}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  })();

  var BUCKET = { ALIAS: 'Merged into main centre', CLOSED_NO_ACTIVITY: 'Closed (no activity in 90 days)', ACTIVE_PARTNER_HO: 'Set as Partner / Head Office', PARTNER_MASTER_REMOVED: 'Removed from Partner list (Brand-Owned centre)', MANUAL_EDIT: 'Changed by CMD', UNDO: 'Undone' };

  // ------------------------------------------------------------- 1. Branch clean-up with undo (Settings → Branch Master) ----
  function renderCleanup(card) {
    card.innerHTML = '<div class="s166-h">🧹 Branch clean-up</div><div class="s166-muted">Loading…</div>';
    return api('GET', '/api/v12166/branches/cleanup').then(function (j) {
      if (!j.ok) { card.remove(); return; }
      var items = (j.items || []).filter(function (x) { return x.bucket !== 'UNDO'; });
      card.innerHTML = '<div class="s166-h">🧹 Branch clean-up</div>' +
        '<div class="s166-muted">Nothing was deleted. Duplicate codes now point to their main centre; centres with no activity for 90 days are marked Closed and keep their history. ' +
        (j.unclassified ? '<b>' + j.unclassified + '</b> rows still need a type.' : '<span class="s166-pill s166-pill--ok">✓ Every branch row has a type</span>') + '</div>' +
        (items.length ? '<details style="margin-top:6px"><summary class="s166-muted" style="cursor:pointer;font-weight:800">' + items.length + ' changes — see or undo</summary>' +
          items.map(function (x) {
            var done = Boolean(x.undoneAt);
            return '<div class="s166-row' + (done ? ' s166-undone' : '') + '"><b>' + esc(x.name) + '</b><span class="s166-pill s166-pill--info">' + esc(BUCKET[x.bucket] || 'Changed') + '</span>' +
              (x.aliasOf ? '<span class="s166-muted">→ ' + esc(x.aliasOf) + '</span>' : '') + '<span class="s166-muted">' + esc(when(x.at)) + '</span>' +
              (j.canUndo && !done && x.bucket !== 'PARTNER_MASTER_REMOVED' ? '<button type="button" class="s166-btn" data-s166-undo="' + x.id + '">↩ Undo</button>' : '') +
              (done ? '<span class="s166-muted">undone ' + esc(when(x.undoneAt)) + '</span>' : '') + '</div>';
          }).join('') + '</details>' : '');
      card.querySelectorAll('[data-s166-undo]').forEach(function (b) {
        b.onclick = function () {
          if (b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = '✓ Tap again to undo'; return; }
          b.disabled = true; b.textContent = '⏳';
          api('POST', '/api/v12166/branches/audit/' + encodeURIComponent(b.getAttribute('data-s166-undo')) + '/undo', {}).then(function (r) {
            if (r.ok) renderCleanup(card); else { b.disabled = false; b.textContent = r.error || 'Could not undo'; }
          });
        };
      });
    });
  }
  var bmHost = null;
  function hookBranchMaster() {
    var V = window.SamyakV12163;
    if (!V || !V.renderBranchMaster) return false;
    if (V.renderBranchMaster.__s166) return true;
    var orig = V.renderBranchMaster;
    V.renderBranchMaster = function (host) { bmHost = host; return orig.apply(this, arguments); };
    V.renderBranchMaster.__s166 = true;
    return true;
  }
  function ensureCleanupCard() {
    var card = document.getElementById('s166Cleanup');
    // The Settings sub-tabs share one host: show the card only while that host is showing Branch Master.
    var h = bmHost && bmHost.isConnected && bmHost.style.display !== 'none' && bmHost.querySelector('.s163-h');
    if (!h || !/Branch Master/.test(h.textContent || '')) { if (card) card.remove(); return; }
    if (card && card.previousElementSibling === bmHost) return;
    if (card) card.remove();
    card = document.createElement('div'); card.id = 's166Cleanup'; card.className = 's166-card';
    bmHost.parentNode.insertBefore(card, bmHost.nextSibling);
    renderCleanup(card);
  }

  // ------------------------------------------------------------- 2. Reports area: Away Mode, royalty, Due Desk ----
  function renderAway(card) {
    return api('GET', '/api/v12166/settings/away-mode').then(function (j) {
      if (!j.ok) { card.remove(); return; }
      var waiting = (j.outbox || []).filter(function (o) { return o.status !== 'SENT'; }).reduce(function (s, o) { return s + (o.n || 0); }, 0);
      card.innerHTML = '<div class="s166-h">🧳 Away Mode</div><div class="s166-muted">When on, every daytime blocker also comes to your e-mail as a 1-tap alert.</div>' +
        '<div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button type="button" class="s166-btn' + (j.awayMode ? ' s166-btn--on' : '') + '" data-s166-away>' + (j.awayMode ? '✓ On — tap to turn off' : 'Turn on') + '</button>' +
        (j.mailGateway ? '' : '<span class="s166-pill s166-pill--warn">E-mails are saved but not sent yet — a mail sender still has to be connected</span>') +
        (waiting ? '<span class="s166-muted">' + waiting + ' e-mails waiting</span>' : '') + '</div>';
      card.querySelector('[data-s166-away]').onclick = function () {
        var b = this; b.disabled = true;
        api('POST', '/api/v12166/settings/away-mode', { on: !j.awayMode }).then(function () { renderAway(card); });
      };
    });
  }
  function renderRoyalty(card) {
    return api('GET', '/api/v12166/royalty/governance').then(function (j) {
      if (!j.ok) { card.remove(); return; }
      var items = j.items || [];
      var STAGE = { FLAGGED: ['Reminder sent (10th)', 'warn'], HELD: ['Certificates & Support on hold (15th)', 'red'], OVERRIDDEN: ['Hold lifted by CMD', 'info'], CLEARED: ['Paid', 'ok'] };
      card.innerHTML = '<div class="s166-h">👑 Royalty reminders</div><div class="s166-muted">On the 10th Girish and CMD get a reminder for unpaid royalty; on the 15th that partner\'s certificates and support requests pause until paid or CMD lifts it.</div>' +
        (items.length ? items.map(function (x) {
          var s = STAGE[x.stage] || ['—', 'info'];
          return '<div class="s166-row"><b>' + esc(x.branch_name || x.branch_code) + '</b><span class="s166-muted">' + esc(x.billing_ym) + '</span><span>' + inr(x.payable_rs) + '</span><span class="s166-pill s166-pill--' + s[1] + '">' + esc(s[0]) + '</span>' +
            (x.stage === 'HELD' ? '<button type="button" class="s166-btn" data-s166-lift="' + esc(x.branch_code) + '|' + esc(x.billing_ym) + '">Lift hold</button>' : '') + '</div>';
        }).join('') : '<div class="s166-muted" style="margin-top:6px">✓ Nothing pending. ' + (j.billsInLedger != null ? j.billsInLedger + ' royalty bills on record.' : '') + '</div>');
      card.querySelectorAll('[data-s166-lift]').forEach(function (b) {
        b.onclick = function () {
          if (b.getAttribute('data-armed') !== '1') { b.setAttribute('data-armed', '1'); b.textContent = '✓ Tap again to lift'; return; }
          var p = b.getAttribute('data-s166-lift').split('|'); b.disabled = true;
          api('POST', '/api/v12166/royalty/governance/' + encodeURIComponent(p[0]) + '/' + encodeURIComponent(p[1]) + '/override', { note: 'Lifted from Reports' }).then(function (r) {
            if (r.ok) renderRoyalty(card); else { b.disabled = false; b.textContent = r.error || 'Could not lift'; }
          });
        };
      });
    });
  }
  function renderThirdPtp(card) {
    return api('GET', '/api/v12166/desks/due/third-ptp').then(function (j) {
      if (!j.ok) { card.remove(); return; }
      var items = j.items || [];
      card.innerHTML = '<div class="s166-h">📅 Due Desk — 3rd promise</div><div class="s166-muted">2 promises to pay are fine; the 3rd raises a flag for the branch.</div>' +
        (items.length ? items.slice(0, 40).map(function (x) {
          return '<div class="s166-row"><b>' + esc(x.student) + '</b><span class="s166-muted">' + esc(x.enrolmentId) + ' · ' + esc(x.branch) + '</span><span class="s166-pill s166-pill--warn">' + x.promises + ' promises' + (x.broken ? ', ' + x.broken + ' missed' : '') + '</span></div>';
        }).join('') : '<div class="s166-muted" style="margin-top:6px">✓ No student is on a 3rd promise.</div>');
    });
  }
  function attachReports(host) {
    if (!host || host.querySelector('[data-s166-wrap]')) return;
    var wrap = document.createElement('div'); wrap.setAttribute('data-s166-wrap', '1');
    var a = document.createElement('div'); a.className = 's166-card';
    var r = document.createElement('div'); r.className = 's166-card';
    var d = document.createElement('div'); d.className = 's166-card';
    wrap.appendChild(a); wrap.appendChild(r); wrap.appendChild(d);
    host.insertBefore(wrap, host.firstChild);
    renderAway(a); renderRoyalty(r); renderThirdPtp(d);
  }
  function hookReports() {
    var V = window.SamyakV12163;
    if (!V || !V.renderReports) return false;
    if (V.renderReports.__s166) return true;
    var orig = V.renderReports;
    V.renderReports = function (host) {
      var out = orig.apply(this, arguments);
      Promise.resolve(out).then(function () { attachReports(host); });
      return out;
    };
    V.renderReports.__s166 = true;
    return true;
  }

  // ------------------------------------------------------------- 3. Lead → Visit % / Visit → Admission % ----
  var conv = { kind: '', at: 0, data: null, busy: false };
  function ensureConversion() {
    var host = document.getElementById('smyk12146Cockpit');
    var strip = document.getElementById('s166Conv');
    var kind = host && host.getAttribute('data-kind');
    if (!host || (kind !== 'franchise' && kind !== 'retail')) { if (strip) strip.remove(); return; }
    // Never touch the page before the list itself has drawn (keeps first paint fast), and never add an empty strip.
    if (!host.querySelector('.s46-r')) return;
    if (conv.kind === kind && conv.data && (!strip || strip.nextElementSibling !== host)) {
      if (strip) strip.remove();
      strip = document.createElement('div'); strip.id = 's166Conv'; strip.className = 's166-conv'; strip.innerHTML = paintConv(conv.data);
      host.parentNode.insertBefore(strip, host);
    }
    if (conv.busy || (conv.kind === kind && Date.now() - conv.at < 5 * 60000)) return;
    conv.kind = kind; conv.at = Date.now(); conv.data = null; conv.busy = true;
    if (strip) strip.remove();
    api('GET', '/api/v12166/sales/conversion?kind=' + kind + '&days=30').then(function (j) {
      conv.busy = false;
      conv.data = (j.ok && typeof j.leads === 'number' && j.leads > 0) ? j : null;
    });
  }
  function paintConv(j) {
    var n = function (x) { return (Number(x) || 0).toLocaleString('en-IN'); };
    var k = function (v, l, sub) { return '<div class="s166-kpi"><b>' + v + '</b><span>' + esc(l) + '</span>' + (sub ? '<div class="s166-muted">' + esc(sub) + '</div>' : '') + '</div>'; };
    return k((Number(j.leadToVisitPct) || 0) + '%', 'Lead → Visit', n(j.visits) + ' of ' + n(j.leads) + ' leads visited (30 days)') +
      k((Number(j.visitToAdmissionPct) || 0) + '%', 'Visit → Admission', 'of the visits') +
      k((Number(j.leadToAdmissionPct) || 0) + '%', 'Lead → Admission', n(j.admissions) + ' admissions');
  }

  // ------------------------------------------------------------- Loop ----
  function tick() {
    var auth = document.body && document.body.getAttribute('data-smyk-auth-state');
    if (auth === 'checking' || auth === 'unauthenticated') return;
    try { hookBranchMaster(); hookReports(); ensureCleanupCard(); } catch (_e1) {}
    try { ensureConversion(); } catch (_e2) {}
  }
  setInterval(tick, 1500);
  setTimeout(tick, 600);

  window.SamyakV12166 = { renderCleanup: renderCleanup, renderAway: renderAway, renderRoyalty: renderRoyalty, renderThirdPtp: renderThirdPtp, paintConv: paintConv };
})();
