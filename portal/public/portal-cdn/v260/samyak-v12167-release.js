/*
 * Samyak One Portal v12.1.67 (Gate 186) — one number on every screen, plain words, full-page views, tidy edges.
 *  • Click outside or press Esc closes any open drawer / popover (Ask Kanha stops talking at once).
 *  • Ask Kanha's Live Snapshot shows the same numbers as Executive Pulse (one server snapshot).
 *  • Performance Command Center, Automation and Help & Training open as full pages.
 *  • Long approval lists come in pages of 25 / 50; tables get column, density and "newest first" controls.
 *  • Plain words instead of system terms; raw codes shown as names.
 * Every number comes from the server (/api/v12167/*); this file only paints it.
 */
(function () {
  'use strict';
  if (window.SamyakV12167) return;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var nativeFetch = window.fetch.bind(window);
  function api(method, url, body) {
    return nativeFetch(url, { method: method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function (e) { return { ok: false, httpStatus: 0, error: (e && e.message) || 'Network error' }; });
  }
  function inr(n) { return '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN'); }
  function lakh(n) { return '₹' + ((Number(n) || 0) / 100000).toFixed(2) + 'L'; }
  function num(n) { return (Number(n) || 0).toLocaleString('en-IN'); }
  function S() { return window.STATE || {}; }
  function viewer() { var st = S(); return (st.bootstrap && st.bootstrap.viewer) || st.viewer || {}; }
  function isLead() { var v = viewer(); return Boolean(v.isEffectiveCmd || v.isCmd || v.isSubAdmin || v.isRealCmd); }
  function curTab() { return String(S().activeTab || S().tab || 'HOME').toUpperCase(); }
  function signedIn() { var a = document.body && document.body.getAttribute('data-smyk-auth-state'); return a !== 'checking' && a !== 'unauthenticated'; }

  // ------------------------------------------------------------- Style ----
  (function css() {
    if (document.getElementById('s167Style')) return;
    var st = document.createElement('style'); st.id = 's167Style';
    st.textContent = [
      '.s167-card{background:linear-gradient(180deg,#FFFFFF,#FFF8EE);border:1px solid #EADCC3;border-radius:14px;padding:12px 14px;margin:8px 0;color:#1E293B;min-width:0;max-width:100%;box-sizing:border-box}',
      '.s167-h{font-weight:900;font-size:15px;color:#7A3E12}.s167-h2{font-weight:900;font-size:13.5px;color:#7A3E12;margin:10px 0 4px}',
      '.s167-muted{font-size:12px;color:#57534E}',
      '.s167-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:6px 0}',
      '.s167-kpi{border:1px solid #EADCC3;border-radius:12px;padding:8px 12px;background:#FFFDF8;min-width:0}',
      '.s167-kpi b{display:block;font-size:20px;line-height:1.15;color:#7A3E12;white-space:nowrap}.s167-kpi span{font-size:12px;color:#57534E;font-weight:700}',
      '.s167-btn{border:1px solid #D6B98C;background:#FFF7E8;color:#7A3E12;border-radius:999px;padding:4px 12px;font-weight:800;font-size:12.5px;cursor:pointer}',
      '.s167-btn:hover{background:#FDEBC8}.s167-btn--on{background:#7A3E12;color:#FFFFFF;border-color:#7A3E12}.s167-btn[disabled]{opacity:.55;cursor:default}',
      '.s167-tbl{width:100%;border-collapse:collapse;font-size:12.5px}.s167-tbl th,.s167-tbl td{padding:5px 8px;border-bottom:1px dashed #EADCC3;text-align:left;white-space:nowrap}',
      '.s167-tbl th{color:#7A3E12;font-weight:900}.s167-tbl td.n,.s167-tbl th.n{text-align:right}',
      '.s167-scroll{overflow-x:auto;max-width:100%}',
      '.s167-bar{height:10px;border-radius:999px;background:#F3E8D6;overflow:hidden}.s167-bar i{display:block;height:100%;background:linear-gradient(90deg,#B45309,#F59E0B)}',
      '.s167-pill{display:inline-block;border-radius:999px;padding:1px 9px;font-size:11.5px;font-weight:800;white-space:nowrap}',
      '.s167-pill--star{background:#FEF3C7;color:#78350F}.s167-pill--ok{background:#DCFCE7;color:#14532D}.s167-pill--warn{background:#FFEDD5;color:#7C2D12}.s167-pill--red{background:#FFE4E6;color:#881337}',
      '.s167-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}',
      '.s167-pager{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0;font-size:12px;color:#57534E}',
      '.s167-tblbar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px 0 6px;font-size:12px}',
      '.s167-colpop{position:absolute;z-index:9000;background:#FFFFFF;border:1px solid #EADCC3;border-radius:12px;padding:8px 10px;box-shadow:0 10px 30px rgba(0,0,0,.12);max-height:320px;overflow:auto}',
      '.s167-colpop label{display:flex;gap:6px;align-items:center;font-size:12.5px;padding:2px 0;white-space:nowrap}',
      'table[data-s167-density="compact"] td,table[data-s167-density="compact"] th{padding-top:2px!important;padding-bottom:2px!important;font-size:12px!important}',
      'table[data-s167-tc] th{position:relative}table[data-s167-tc] th .s167-rz{position:absolute;right:0;top:0;bottom:0;width:6px;cursor:col-resize}',
      // Ask Kanha: KPI cards never clip at the bottom.
      '#smykKanhaDrawerV2{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 88px)!important;box-sizing:border-box}',
      '#smykK2Snapshot{margin-bottom:20px!important}#smykK2Snapshot .smyk12153-snap-value{white-space:nowrap}',
      // Full-page modules (sit inside the content area, under the header, beside the sidebar).
      '.s167-fullpage{position:fixed!important;transform:none!important;margin:0!important;max-width:none!important;max-height:none!important;border-radius:0!important;box-shadow:none!important;overflow:auto!important;z-index:9400!important}',
      '.s167-fullpage-bd{display:none!important}',
      '.s167-backbar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:8px 12px;background:#FFF8EE;border-bottom:1px solid #EADCC3}',
      // MM Vault owns its screen: no sub-tab bar running across it.
      'body.s167-mm-open #smyk12111SubTabBar,body.s167-mm-open .smyk12111-subtab-bar{display:none!important}',
      // Daytime Blocker: compact icon.
      '[data-s165-esc].s167-ico{padding:2px 7px!important;font-size:13px!important;line-height:1.2!important;min-width:0!important}',
      // Tickets queue rows / right-edge content: wrap instead of clipping.
      '#smyk700AppleOsStage .card700{min-width:0;max-width:100%;box-sizing:border-box}',
      '#smyk700AppleOsStage [data-s167-wrap]{flex-wrap:wrap!important}',
      '#smyk700AppleOsStage [data-s167-xscroll]{overflow-x:auto!important;max-width:100%!important}',
      '[data-theme=dark] .s167-card,[data-theme=dark] .s167-kpi{background:#1A1D26;border-color:#5B4A35;color:#F3F4F6}',
      '[data-theme=dark] .s167-h,[data-theme=dark] .s167-h2,[data-theme=dark] .s167-kpi b{color:#FBD38D}[data-theme=dark] .s167-muted,[data-theme=dark] .s167-kpi span{color:#D6D3D1}',
      '[data-theme=dark] .s167-backbar{background:#1A1D26;border-color:#5B4A35}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  })();

  // ------------------------------------------------------------- 1. Click outside / Esc closes ----
  // Shell parts that are never "popups".
  var NEVER = /^(smyk12153Sidebar|smyk700AppleHeader|smyk700TopNavBar|smyk700AppleOsStage|smyk1110BansuriBar|smyk700RightEdgeDock|smyk12114BackToTop|s167Page)$/;
  var KNOWN = ['#smykKanhaDrawerV2', '#s137ProgressDrawer', '#smyk710MenuDrawer', '.smyk12116-more-pop', '.smyk835-more-pop', '.smyk1135-more-popover', '.s167-colpop',
    '[id*="10777"][id*="Drawer"]', '[id*="10777"][id*="Hub"]', '[id*="FilterDrawer"]', '[id*="filterDrawer"]', '[id*="QuickAdd"]', '[id*="quickAdd"]', '[id*="Verdict"][id*="Modal"]',
    '[id*="PulseHr"]', '[id*="pulseHr"]', '[role="dialog"]', '[aria-modal="true"]'];
  function visible(el) {
    if (!el || !el.isConnected) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) return false;
    var r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 30;
  }
  function floating(el) {
    var cs = getComputedStyle(el);
    return (cs.position === 'fixed' || cs.position === 'absolute') && (Number(cs.zIndex) || 0) >= 50;
  }
  function openLayers() {
    var out = [];
    var seen = new Set();
    function push(el) { if (!el || seen.has(el) || NEVER.test(el.id || '') || el.classList.contains('s167-fullpage')) return; if (visible(el) && floating(el)) { seen.add(el); out.push(el); } }
    KNOWN.forEach(function (sel) { try { document.querySelectorAll(sel).forEach(push); } catch (_e) { /* bad selector in old browsers */ } });
    // Plain overlay drawers/modals added straight to <body>.
    Array.prototype.forEach.call(document.body ? document.body.children : [], function (el) {
      if (/drawer|modal|popover|sheet|overlay|panel|hub/i.test((el.id || '') + ' ' + String(el.className || ''))) push(el);
    });
    return out.sort(function (a, b) { return (Number(getComputedStyle(b).zIndex) || 0) - (Number(getComputedStyle(a).zIndex) || 0); });
  }
  function closeLayer(el) {
    if (el.id === 'smykKanhaDrawerV2' || /kanha/i.test(el.id || '')) { try { if (typeof window.stopAllKanhaAudio === 'function') window.stopAllKanhaAudio(); } catch (_e) { /* audio already stopped */ } }
    var btns = el.querySelectorAll('button, [role="button"], a');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var t = (b.textContent || '').trim();
      var lab = (b.getAttribute('aria-label') || b.getAttribute('title') || '').trim();
      var idc = (b.id || '') + ' ' + String(b.className || '');
      // Only a real dismiss control: never an action such as "Close ticket".
      var isX = /^(✕|×|✖|x|X|✕ Close|× Close|✖ Close|Close|Band karein)$/.test(t);
      var isLab = /^(close|dismiss|band karein)( (drawer|panel|dialog|window|popup|menu))?$/i.test(lab);
      var isIdc = /close|dismiss/i.test(idc) && t.length <= 2;
      if ((isX || isLab || isIdc || b.hasAttribute('data-close')) && visible(b)) { b.click(); return true; }
    }
    if (/more-pop|colpop|more-popover/.test(String(el.className || ''))) { el.style.display = 'none'; return true; }
    if (el.parentNode === document.body && /drawer|popover|overlay/i.test((el.id || '') + ' ' + String(el.className || ''))) { el.remove(); return true; }
    return false;
  }
  function launcherOf(target) {
    return target.closest && target.closest('#s137KanhaStage, [data-smyk-kanha-launch], #smyk910HdrActionsPill, #smyk1131ProfileBtn, .smyk12116-more-btn, .smyk835-more-btn, [data-s167-colbtn], #smyk12153Sidebar, #smyk700AppleHeader');
  }
  document.addEventListener('pointerdown', function (ev) {
    var t = ev.target;
    if (!t || !t.closest || launcherOf(t)) return;
    var layers = openLayers();
    if (!layers.length) return;
    // A click straight on a full-screen backdrop closes that modal.
    var top = layers[0];
    if (t === top && top.children.length && top.getBoundingClientRect().width > window.innerWidth * 0.8) { closeLayer(top); return; }
    // Only the top layer closes; a click inside any open layer closes nothing.
    if (layers.some(function (l) { return l.contains(t); })) return;
    closeLayer(top);
  }, true);
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var layers = openLayers();
    if (layers.length) { closeLayer(layers[0]); return; }
    var page = document.getElementById('s167Page');
    if (page) closeFullPage();
  });

  // ------------------------------------------------------------- 2. One snapshot: Kanha = Executive Pulse ----
  var snap = { at: 0, data: null, busy: false };
  function loadSnap(force) {
    // v12.1.70: back off 5 min after a refused / failed snapshot (was: retried on every call).
    if (snap.busy || (!force && snap.at && Date.now() - snap.at < (snap.data ? 30000 : 300000))) return Promise.resolve(snap.data);
    snap.busy = true;
    return api('GET', '/api/v12167/snapshot').then(function (j) { snap.busy = false; snap.at = Date.now(); if (j && j.ok) { snap.data = j; window.__SMYK_SNAPSHOT_V12167 = j; } return snap.data; }, function () { snap.busy = false; snap.at = Date.now(); return snap.data; });
  }
  function paintKanhaSnapshot() {
    var box = document.getElementById('smykK2Snapshot');
    if (!box || !visible(box)) return;
    loadSnap(false).then(function (d) {
      if (!d) return;
      var set = function (key, val, sub) {
        var card = box.querySelector('[data-snap-metric="' + key + '"]');
        if (!card) return;
        var v = card.querySelector('.smyk12153-snap-value');
        if (v && val != null) v.textContent = val;
        if (sub) card.setAttribute('title', sub);
        card.setAttribute('data-s167', '1');
      };
      if (d.revenue) set('mtd', inr(d.revenue.brandOwnedMtdRs), d.target ? (d.target.pctAchieved + '% of ' + d.target.label + ' ' + d.target.short) : '');
      if (d.custodians) set('custodian', inr(d.custodians.totalRs), d.custodians.count + ' people holding cash');
      if (d.approvals) set('approvals', num(d.approvals.mine), 'Approvals waiting on you (same as Tasks → Approvals)');
      if (d.target && !box.querySelector('[data-snap-metric="target"]')) {
        var any = box.querySelector('[data-snap-metric]');
        if (any) {
          var c = any.cloneNode(true);
          c.setAttribute('data-snap-metric', 'target');
          var lab = c.querySelector('.smyk12153-snap-label') || c.querySelector('span, small, div:not(.smyk12153-snap-value)');
          if (lab) lab.textContent = d.target.label;
          var vv = c.querySelector('.smyk12153-snap-value'); if (vv) vv.textContent = d.target.short;
          c.onclick = null;
          any.parentNode.appendChild(c);
        }
      }
    });
  }
  // Executive Pulse target line names the one primary target (and the stretch).
  function paintPulse() {
    if (curTab() !== 'HOME') return;
    var d = snap.data; if (!d) { loadSnap(false); return; }
    // Pending approvals / revenue / target values arrive already unified in /api/v70/bootstrap (server overlay).
    var w = document.getElementById('smyk733CmdBoWidget1');
    if (w && d.target) {
      w.querySelectorAll('div, span').forEach(function (el) {
        if (el.children.length) return;
        var t = el.textContent || '';
        if (/^\s*Target:/i.test(t)) el.textContent = d.target.label + ': ' + d.target.short + (d.target.stretchRs ? ' · Stretch ' + lakh(d.target.stretchRs) : '');
      });
    }
  }

  // ------------------------------------------------------------- 3. Full-page modules ----
  function contentBox() {
    var hdr = document.getElementById('smyk700AppleHeader');
    var nav = document.getElementById('smyk700TopNavBar');
    var sb = document.getElementById('smyk12153Sidebar');
    var top = 0;
    [hdr, nav].forEach(function (el) { if (el && visible(el)) top = Math.max(top, el.getBoundingClientRect().bottom); });
    var left = sb && visible(sb) ? sb.getBoundingClientRect().right : 0;
    return { top: Math.round(top), left: Math.round(left) };
  }
  function pin(el) {
    var b = contentBox();
    el.classList.add('s167-fullpage');
    el.style.top = b.top + 'px'; el.style.left = b.left + 'px'; el.style.right = '0px'; el.style.bottom = '0px';
    el.style.width = 'auto'; el.style.height = 'auto';
  }
  var fullIds = { SHEET_SUNSET: 1, HELP_UNIFIED: 1 };
  function pinNewModal(before) {
    var kids = Array.prototype.slice.call(document.body.children).filter(function (k) { return before.indexOf(k) < 0 && visible(k) && getComputedStyle(k).position === 'fixed' && !NEVER.test(k.id || ''); });
    if (!kids.length) return false;
    var ov = kids[kids.length - 1];
    // A backdrop holding a card: the card becomes the page, the backdrop steps aside.
    var card = ov.children.length === 1 && visible(ov.children[0]) ? ov.children[0] : null;
    if (card && getComputedStyle(ov).backgroundColor !== 'rgba(0, 0, 0, 0)') {
      ov.style.background = 'transparent'; ov.style.backdropFilter = 'none'; ov.style.pointerEvents = 'none';
      card.style.pointerEvents = 'auto';
      pin(card);
    } else pin(ov);
    return true;
  }
  function hookTiles() {
    var orig = window.selectMenuTileV732;
    if (typeof orig !== 'function' || orig.__s167) return;
    var wrapped = function (id) {
      var key = String(id || '').toUpperCase();
      if (key === 'GROWTH_COACH' && isLead()) { openPerformancePage(); return Promise.resolve(); }
      if (key === 'PERFORMANCE_V12167') { openPerformancePage(); return Promise.resolve(); }
      closeFullPage();
      if (!fullIds[key]) return orig.apply(this, arguments);
      var before = Array.prototype.slice.call(document.body.children);
      var out = orig.apply(this, arguments);
      Promise.resolve(out).then(function () {
        var tries = 0;
        (function again() { if (!pinNewModal(before) && tries++ < 12) setTimeout(again, 150); })();
      });
      return out;
    };
    wrapped.__s167 = true;
    window.selectMenuTileV732 = wrapped;
  }
  // Any other navigation closes our page.
  function hookNav() {
    var orig = window.navV700;
    if (typeof orig !== 'function' || orig.__s167) return;
    var w = function () { closeFullPage(); return orig.apply(this, arguments); };
    w.__s167 = true; window.navV700 = w;
  }
  // CMD / Admins get "Performance" in the sidebar menu list (same role list as Menu ▾).
  function ensureMenuEntry() {
    if (!isLead()) return;
    var list = window.__SMYK_MENU_ITEMS_V12153;
    if (!Array.isArray(list) || list.some(function (x) { return x.id === 'GROWTH_COACH'; })) return;
    list.push({ id: 'GROWTH_COACH', title: 'Performance' });
  }
  function relabelSidebar() {
    if (!isLead()) return;
    var it = document.querySelector('#smyk12153Sidebar [data-sb-item="GROWTH_COACH"] .smyk12153-sb-label');
    if (it && it.textContent !== 'Performance') { it.textContent = 'Performance'; it.parentNode.setAttribute('title', 'Performance Command Center'); it.parentNode.setAttribute('aria-label', 'Performance Command Center'); }
  }

  // ------------------------------------------------------------- 4. Performance Command Center (full page) ----
  var perf = { tab: 'TRENDS', data: null, pulse: null, fb: null, gmb: null };
  function closeFullPage() {
    var p = document.getElementById('s167Page');
    if (p) p.remove();
  }
  function openPerformancePage() {
    closeFullPage();
    var page = document.createElement('section');
    page.id = 's167Page';
    page.style.cssText = 'background:var(--bg-app,#FBF7F0);';
    document.body.appendChild(page);
    pin(page);
    page.innerHTML = '<div class="s167-backbar"><button type="button" class="s167-btn" data-s167-back>← Back</button><span class="s167-h">📈 Performance Command Center</span><span class="s167-muted" data-s167-asof></span></div><div style="padding:12px 16px" data-s167-body><div class="s167-muted">Loading…</div></div>';
    page.querySelector('[data-s167-back]').onclick = closeFullPage;
    renderPerf(page);
  }
  function renderPerf(page) {
    var body = page.querySelector('[data-s167-body]');
    var tabs = [['TRENDS', '📈 Revenue trend'], ['FUNNEL', '🎯 Funnel & lead SLA'], ['PEOPLE', '🏆 Leaderboards'], ['PULSE', '💗 Student Pulse'], ['FEEDBACK', '🗣️ Feedback desk'], ['GMB', '⭐ Google reviews desk']];
    if (viewer().isEffectiveCmd || viewer().isCmd) tabs.splice(3, 0, ['ROI', '💼 Staff ROI (CMD)']);
    var bar = '<div class="s167-tabs">' + tabs.map(function (t) { return '<button type="button" class="s167-btn' + (perf.tab === t[0] ? ' s167-btn--on' : '') + '" data-s167-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
    body.innerHTML = bar + '<div data-s167-pane><div class="s167-muted">Loading…</div></div>';
    body.querySelectorAll('[data-s167-tab]').forEach(function (b) { b.onclick = function () { perf.tab = b.getAttribute('data-s167-tab'); renderPerf(page); }; });
    var pane = body.querySelector('[data-s167-pane]');
    var need = { TRENDS: 'perf', FUNNEL: 'perf', PEOPLE: 'perf', ROI: 'perf', PULSE: 'pulse', FEEDBACK: 'fb', GMB: 'gmb' }[perf.tab];
    var load = need === 'perf' ? (perf.data ? Promise.resolve(perf.data) : api('GET', '/api/v12167/performance').then(function (j) { if (j.ok) perf.data = j; return j; }))
      : need === 'pulse' ? api('GET', '/api/v12167/student-pulse/summary')
      : need === 'fb' ? api('GET', '/api/v12167/desks/feedback?size=50')
      : api('GET', '/api/v12167/desks/gmb?size=50');
    load.then(function (j) {
      if (!j || !j.ok) { pane.innerHTML = '<div class="s167-card s167-muted">' + esc((j && j.error) || 'Could not load right now.') + '</div>'; return; }
      var asof = page.querySelector('[data-s167-asof]'); if (asof && j.asOfIst) asof.textContent = 'As of ' + j.asOfIst;
      pane.innerHTML = ({ TRENDS: paneTrends, FUNNEL: paneFunnel, PEOPLE: panePeople, ROI: paneRoi, PULSE: panePulse, FEEDBACK: paneDesk, GMB: paneDesk }[perf.tab])(j);
      pane.querySelectorAll('[data-s167-resolve]').forEach(function (b) {
        b.onclick = function () {
          var row = b.closest('tr'); var inp = row && row.querySelector('input');
          var note = inp ? inp.value.trim() : '';
          if (note.length < 3) { if (inp) inp.focus(); return; }
          b.disabled = true; b.textContent = '⏳';
          api('POST', '/api/v12167/desks/' + perf.tab.toLowerCase() + '/' + encodeURIComponent(b.getAttribute('data-s167-resolve')) + '/resolve', { note: note }).then(function (r) {
            b.textContent = r.ok ? '✓ Resolved' : (r.error || 'Not saved'); if (!r.ok) b.disabled = false;
          });
        };
      });
    });
  }
  function kpi(v, l, sub) { return '<div class="s167-kpi"><b>' + v + '</b><span>' + esc(l) + '</span>' + (sub ? '<div class="s167-muted">' + esc(sub) + '</div>' : '') + '</div>'; }
  function pctTxt(p) { return p == null ? '—' : (p > 0 ? '▲ ' : (p < 0 ? '▼ ' : '')) + Math.abs(p) + '%'; }
  function paneTrends(d) {
    var t = d.trend;
    var max = Math.max.apply(null, t.months.map(function (m) { return m.rs; }).concat([1]));
    var bars = '<div class="s167-scroll"><table class="s167-tbl"><tr><th>Month</th><th class="n">Collected</th><th class="n">Admissions</th><th style="width:45%"></th></tr>' +
      t.months.map(function (m) { return '<tr><td>' + esc(m.label) + '</td><td class="n">' + inr(m.rs) + '</td><td class="n">' + num(m.admissions) + '</td><td><div class="s167-bar"><i style="width:' + Math.round((m.rs / max) * 100) + '%"></i></div></td></tr>'; }).join('') + '</table></div>';
    return '<div class="s167-card"><div class="s167-h">Brand-Owned revenue</div><div class="s167-muted">' + esc(d.source) + ' · ' + esc(d.scope) + '</div>' +
      '<div class="s167-grid">' + kpi(inr(t.mom.current), 'This month so far') + kpi(pctTxt(t.mom.pct), 'vs last month', inr(t.mom.previous) + ' last month') +
      kpi(t.yoy.available ? pctTxt(t.yoy.pct) : 'N/A', 'vs same month last year', t.yoy.available ? inr(t.yoy.lastYear) : t.yoy.note) + '</div>' +
      '<div class="s167-h2">5 horizons</div><div class="s167-grid">' + t.horizons.map(function (h) { return kpi(inr(h.rs), h.label, num(h.admissions) + ' admissions'); }).join('') + '</div>' +
      '<div class="s167-h2">Month by month</div>' + bars + '</div>';
  }
  function paneFunnel(d) {
    var f = d.funnel;
    return '<div class="s167-card"><div class="s167-h">Conversion funnel</div><div class="s167-muted">' + esc(f.window) + '</div><div class="s167-grid">' +
      kpi(num(f.leads), 'Leads') + kpi(num(f.visits), 'Visits', f.leadToVisitPct + '% of leads') + kpi(num(f.admissions), 'Admissions', f.visitToAdmissionPct + '% of visits') + kpi(f.leadToAdmissionPct + '%', 'Lead → Admission') + '</div>' +
      '<div class="s167-card" style="border-color:#FCA5A5;background:#FFF5F5"><div class="s167-h" style="color:#991B1B">⏰ Lead SLA</div><div class="s167-grid">' +
      kpi(num(f.slaOverdue), 'Follow-ups overdue', 'next follow-up date has passed') + kpi(num(f.noFirstResponse15m), 'No first reply in 15 min') + '</div></div></div>';
  }
  function panePeople(d) {
    var c = d.counselors || []; var fa = d.faculty || [];
    return '<div class="s167-card"><div class="s167-h">🏆 Counselors — this month</div><div class="s167-muted">Collection credited to the counselor on the admission.</div><div class="s167-scroll"><table class="s167-tbl"><tr><th>#</th><th>Counselor</th><th class="n">Admissions</th><th class="n">Collected</th><th class="n">Leads</th><th class="n">Lead → Admission</th></tr>' +
      c.map(function (r, i) { return '<tr><td>' + (i + 1) + '</td><td>' + esc(r.name) + '</td><td class="n">' + num(r.admissionsMtd) + '</td><td class="n">' + inr(r.collectedMtdRs) + '</td><td class="n">' + (r.leadsMtd == null ? '—' : num(r.leadsMtd)) + '</td><td class="n">' + (r.conversionPct == null ? '—' : r.conversionPct + '%') + '</td></tr>'; }).join('') +
      '</table></div></div><div class="s167-card"><div class="s167-h">🎓 Faculty</div><div class="s167-muted">Active students and fee recovery on their batches.</div><div class="s167-scroll"><table class="s167-tbl"><tr><th>Faculty</th><th class="n">Students</th><th class="n">Fully paid</th><th class="n">Dues open</th></tr>' +
      fa.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td class="n">' + num(r.students) + '</td><td class="n">' + r.duesRecoveryPct + '%</td><td class="n">' + inr(r.duesOpenRs) + '</td></tr>'; }).join('') + '</table></div></div>';
  }
  function paneRoi(d) {
    var r = d.staffRoi || [];
    return '<div class="s167-card"><div class="s167-h">💼 Staff ROI Matrix</div><div class="s167-muted">CMD only. Collection this month ÷ monthly salary (Salary Master). Blank = salary not in Salary Master.</div><div class="s167-scroll"><table class="s167-tbl"><tr><th>Name</th><th class="n">Collected</th><th class="n">Salary</th><th class="n">ROI</th></tr>' +
      r.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td class="n">' + inr(x.collectedMtdRs) + '</td><td class="n">' + (x.salaryRs ? inr(x.salaryRs) : '—') + '</td><td class="n">' + (x.roiMultiple == null ? '—' : x.roiMultiple + '×') + '</td></tr>'; }).join('') + '</table></div></div>';
  }
  var PERSONA_CLASS = { 'Star': 's167-pill--star', 'Healthy': 's167-pill--ok', 'Watchlist': 's167-pill--warn', 'At-Risk': 's167-pill--red' };
  function panePulse(d) {
    var w = d.weights || {};
    return '<div class="s167-card"><div class="s167-h">💗 Student Pulse (0–100)</div><div class="s167-muted">Feedback ' + w.feedback + ' + Fee regularity ' + w.fee + ' + Attendance ' + w.attendance + ' + Support ' + w.support + ' = 100 · ' + num(d.total) + ' students scored</div><div class="s167-grid">' +
      d.personas.map(function (p) { return kpi(num(p.count), '', '') .replace('<span></span>', '<span><span class="s167-pill ' + PERSONA_CLASS[p.persona] + '">' + esc(p.persona) + '</span></span>'); }).join('') + '</div>' +
      '<div class="s167-muted">Star 90+ · Healthy 70–89 · Watchlist 50–69 · At-Risk below 50 (or a complaint / 45+ days overdue).</div></div>';
  }
  function paneDesk(d) {
    var items = d.items || [];
    var gmb = d.desk === 'GMB';
    var esc48 = function (e) { return e.level === 'ESCALATED' ? '<span class="s167-pill s167-pill--red">CMD · open ' + e.hoursOpen + ' h</span>' : (e.level === 'RESOLVED' ? '<span class="s167-pill s167-pill--ok">Resolved</span>' : '<span class="s167-pill s167-pill--warn">Afroz · ' + e.hoursLeft + ' h left</span>'); };
    return '<div class="s167-card"><div class="s167-h">' + (gmb ? '⭐ Google reviews below 4★' : '🗣️ Feedback below 3 / 5') + ' · ' + num(d.total) + '</div><div class="s167-muted">' + esc(d.rule) + '</div>' +
      (items.length ? '<div class="s167-scroll"><table class="s167-tbl"><tr><th>' + (gmb ? 'Reviewer' : 'Student') + '</th><th>' + (gmb ? 'Centre' : 'Branch') + '</th><th>' + (gmb ? 'Stars' : 'Rating') + '</th><th>Comment</th><th>Owner</th><th></th></tr>' +
        items.map(function (i) {
          var done = i.escalation && i.escalation.level === 'RESOLVED';
          return '<tr><td>' + esc(gmb ? i.reviewer : i.student) + '</td><td>' + esc(gmb ? i.profile : i.branch) + '</td><td>' + esc(gmb ? i.stars + '★' : i.rating) + '</td><td style="white-space:normal;max-width:340px">' + esc(i.comment || i.quote || '') + '</td><td>' + esc48(i.escalation || {}) + '</td><td>' +
            (done ? '' : '<input class="s167-in" placeholder="What was done" style="width:150px"> <button type="button" class="s167-btn" data-s167-resolve="' + esc(i.key) + '">Resolve</button>') + '</td></tr>';
        }).join('') + '</table></div>' : '<div class="s167-muted" style="margin-top:6px">🎉 Nothing open.</div>') +
      (d.pages > 1 ? '<div class="s167-muted">Showing ' + items.length + ' of ' + num(d.total) + '.</div>' : '') + '</div>';
  }

  // ------------------------------------------------------------- 5. Approvals list: pages of 25 / 50 ----
  var pageState = new WeakMap();
  function paginateLists() {
    document.querySelectorAll('.s163-appr .s163-list, [data-s167-paginate]').forEach(function (list) {
      var rows = Array.prototype.filter.call(list.children, function (c) { return c.classList.contains('s163-item') || c.hasAttribute('data-s167-row'); });
      var pager = list.nextElementSibling && list.nextElementSibling.classList.contains('s167-pager') ? list.nextElementSibling : null;
      var st = pageState.get(list) || { page: 1, size: 25, n: -1 };
      if (rows.length <= 25) { if (pager) pager.remove(); rows.forEach(function (r) { if (r.getAttribute('data-s167-hid')) { r.style.display = ''; r.removeAttribute('data-s167-hid'); } }); return; }
      if (st.n === rows.length && pager) return;
      st.n = rows.length;
      var pages = Math.max(1, Math.ceil(rows.length / st.size));
      if (st.page > pages) st.page = pages;
      rows.forEach(function (r, i) {
        var show = i >= (st.page - 1) * st.size && i < st.page * st.size;
        if (r.classList.contains('is-done')) return;
        r.style.display = show ? '' : 'none';
        if (!show) r.setAttribute('data-s167-hid', '1'); else r.removeAttribute('data-s167-hid');
      });
      pageState.set(list, st);
      if (!pager) { pager = document.createElement('div'); pager.className = 's167-pager'; list.parentNode.insertBefore(pager, list.nextSibling); }
      pager.innerHTML = '<button type="button" class="s167-btn" data-pg="-1"' + (st.page <= 1 ? ' disabled' : '') + '>‹ Prev</button><span>Page <b>' + st.page + '</b> of ' + pages + ' · ' + num(rows.length) + ' items</span>' +
        '<button type="button" class="s167-btn" data-pg="1"' + (st.page >= pages ? ' disabled' : '') + '>Next ›</button><span style="margin-left:8px">Per page</span>' +
        [25, 50].map(function (n) { return '<button type="button" class="s167-btn' + (st.size === n ? ' s167-btn--on' : '') + '" data-sz="' + n + '">' + n + '</button>'; }).join('');
      pager.querySelectorAll('[data-pg]').forEach(function (b) { b.onclick = function () { st.page += Number(b.getAttribute('data-pg')); st.n = -1; paginateLists(); list.scrollIntoView({ block: 'start', behavior: 'smooth' }); }; });
      pager.querySelectorAll('[data-sz]').forEach(function (b) { b.onclick = function () { st.size = Number(b.getAttribute('data-sz')); st.page = 1; st.n = -1; paginateLists(); }; });
    });
  }

  // ------------------------------------------------------------- 6. Plain words, Title Case, branch names ----
  var JARGON = [
    ['Filters run in PostgreSQL across every row you may see', 'Filters cover every row you can see'],
    ['Atomic PostgreSQL + Portal_Access Sheet Sync', 'Saved to the portal and the access sheet together'],
    ['Save User Atomically (PG + Sheet)', 'Save User'],
    ['LIVE POSTGRESQL ACADEMIC QUALITY STUDIO', 'ACADEMIC QUALITY STUDIO'],
    ['v8.9.0 Governance & Continuity', 'Governance & Continuity'],
    ['Courses & Fees v23.0', 'Courses & Fees'],
    ['PG Master Ledger: LIVE', 'Live Ledger'],
    ['Sync Sheets ↔ SQL', 'Sync Sheet'],
    ['LIVE PG LEDGER', 'LIVE LEDGER'],
    ['50-row DOM cap', 'first 50 rows'],
    ['Sync PG', 'Refresh']
  ];
  var KEEP_UP = { CMD: 1, HO: 1, UTR: 1, GST: 1, SAP: 1, NBFC: 1, ID: 1, KYC: 1, PAN: 1, OTP: 1, SLA: 1, MTD: 1, HR: 1, IT: 1, CCTV: 1, QR: 1, UPI: 1, NEW: 1, DUE: 1, JV: 1, FOCO: 1, COCO: 1, BDM: 1, GMB: 1, TKT: 1 };
  var PERSONA = { STAR: 'Star', HEALTHY: 'Healthy', WATCH: 'Watchlist', WATCHLIST: 'Watchlist', RISK: 'At-Risk', AT_RISK: 'At-Risk' };
  function prettyEnum(s) {
    if (PERSONA[s]) return PERSONA[s];
    return s.split(/[_]+/).map(function (w) { return KEEP_UP[w] ? w : w.charAt(0) + w.slice(1).toLowerCase(); }).join(' ');
  }
  var names = { map: null, at: 0, busy: false };
  function loadNames() {
    // v12.1.70: a refused / failed call is remembered too (was: retried on every screen pass → hundreds of 403 for Partners).
    if (names.busy || (names.at && Date.now() - names.at < (names.map ? 10 : 5) * 60000)) return;
    names.busy = true;
    api('GET', '/api/v12167/branch-names').then(function (j) { names.busy = false; names.at = Date.now(); if (j && j.ok && j.names) names.map = j.names; }, function () { names.busy = false; names.at = Date.now(); });
  }
  function nameOf(slug) { if (!names.map) return ''; return names.map[String(slug).toLowerCase().replace(/[^a-z0-9]+/g, '')] || ''; }
  var ENUM_RE = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+$/;
  var SLUG_RE = /^(?:[A-Z]{2,3}_[A-Z0-9_]{3,}|[a-z]{2}[a-z0-9]{6,})$/;
  function cleanText(root) {
    if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT|CODE|PRE|OPTION)$/.test(p.nodeName) || p.isContentEditable || (p.closest && p.closest('[data-s167-raw], .s163-md, pre'))) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.trim().length > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var n, count = 0;
    while ((n = w.nextNode()) && count < 6000) {
      count++;
      var v = n.nodeValue; var t = v.trim(); var out = v;
      for (var i = 0; i < JARGON.length; i++) if (out.indexOf(JARGON[i][0]) >= 0) out = out.split(JARGON[i][0]).join(JARGON[i][1]);
      if (t === out.trim()) {
        // Whole-cell codes only (a pill, badge or table cell holding just the code).
        var p = n.parentNode;
        var whole = p && p.childNodes.length === 1 && /^(TD|SPAN|B|STRONG|SMALL|DIV|LABEL|EM)$/.test(p.nodeName);
        if (whole && ENUM_RE.test(t) && t.length <= 40) {
          var nm = SLUG_RE.test(t) ? nameOf(t) : '';
          out = v.replace(t, nm || prettyEnum(t));
        } else if (whole && /^[a-z]{2}[a-z0-9]{6,}$/.test(t)) {
          var nm2 = nameOf(t); if (nm2) out = v.replace(t, nm2);
        } else if (whole && PERSONA[t]) out = v.replace(t, PERSONA[t]);
      }
      if (out !== v) n.nodeValue = out;
    }
  }

  // ------------------------------------------------------------- 7. Edges: wrap / scroll instead of clipping ----
  function fixClipping() {
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    var els = stage.querySelectorAll('.card700, .s163-card, .s166-card, .s165-card, [class*="-card"], [style*="display:flex"], [style*="display: flex"]');
    var sw = stage.getBoundingClientRect().right;
    for (var i = 0; i < els.length && i < 2500; i++) {
      var el = els[i];
      if (el.hasAttribute('data-s167-wrap') || el.hasAttribute('data-s167-xscroll')) continue;
      if (el.scrollWidth <= el.clientWidth + 2 && el.getBoundingClientRect().right <= sw + 1) continue;
      var cs = getComputedStyle(el);
      if (cs.display.indexOf('flex') >= 0 && cs.flexWrap === 'nowrap' && cs.flexDirection.indexOf('row') === 0 && !el.closest('#smyk700TopNavBar, .smyk12111-subtab-bar, .smyk12114-l2-bar')) el.setAttribute('data-s167-wrap', '1');
      else if (el.querySelector('table') || cs.overflowX === 'hidden' || cs.overflowX === 'visible') el.setAttribute('data-s167-xscroll', '1');
    }
  }

  // ------------------------------------------------------------- 8. Top bar: no duplicate icon-only buttons ----
  function dedupeTopNav() {
    var sb = document.getElementById('smyk12153Sidebar');
    if (!sb || !visible(sb)) return;
    var hdr = document.getElementById('smyk700AppleHeader') || document.querySelector('header');
    if (!hdr) return;
    hdr.querySelectorAll('button, a').forEach(function (b) {
      var t = (b.textContent || '').replace(/\s+/g, '');
      if (/^(🔥|🎓|🏢)$/.test(t) && b.id !== 'smyk12124StreakHdrBtn' && !b.hasAttribute('data-s167-hidden')) { b.style.display = 'none'; b.setAttribute('data-s167-hidden', '1'); }
    });
    var nav = document.getElementById('smyk700TopNavBar');
    if (nav) nav.querySelectorAll('.smyk910-top-pill[data-tab]').forEach(function (b) {
      var id = String(b.getAttribute('data-tab') || '').toUpperCase();
      var t = (b.textContent || '').replace(/\s+/g, '');
      if (/^(LEADS|STUDENTS|FRANCHISE)$/.test(id) && /^(🔥|🎓|🏢)$/.test(t)) { b.style.display = 'none'; b.setAttribute('data-s167-hidden', '1'); }
    });
  }

  // ------------------------------------------------------------- 9. "More (1) ▾" and duplicate More menus ----
  function fixMoreMenus() {
    document.querySelectorAll('.smyk835-more-wrap, .smyk1135-more-wrap').forEach(function (wrap) {
      var pop = wrap.querySelector('.smyk835-more-pop, .smyk1135-more-popover');
      var items = pop ? pop.querySelectorAll(':scope > button') : [];
      if (items.length === 1 && wrap.parentNode) {
        var b = items[0]; b.className = 'smyk700-subtab-btn'; b.removeAttribute('data-v1110-in-more'); b.style.width = ''; b.style.justifyContent = '';
        wrap.parentNode.insertBefore(b, wrap); wrap.remove();
      }
    });
    var seen = new Map();
    document.querySelectorAll('.smyk12116-more-wrap, .smyk835-more-wrap, .smyk1135-more-wrap').forEach(function (w) {
      var host = w.parentNode; if (!host) return;
      if (!seen.has(host)) { seen.set(host, w); return; }
      var keep = seen.get(host);
      var kp = keep.querySelector('.smyk12116-more-pop, .smyk835-more-pop, .smyk1135-more-popover');
      var wp = w.querySelector('.smyk12116-more-pop, .smyk835-more-pop, .smyk1135-more-popover');
      if (kp && wp) Array.prototype.slice.call(wp.children).forEach(function (c) { kp.appendChild(c); });
      w.remove();
      var kb = keep.querySelector('button'); if (kb && kp) kb.textContent = 'More (' + kp.children.length + ') ▾';
    });
  }

  // ------------------------------------------------------------- 10. Small screen fixes ----
  function mmVault() {
    var open = ['smyk1211PersonalModalOv', 'smyk1211PersonalCard'].some(function (id) { var e = document.getElementById(id); return e && visible(e); });
    document.body.classList.toggle('s167-mm-open', open);
  }
  function compactBlockers() {
    document.querySelectorAll('[data-s165-esc]:not(.s167-ico)').forEach(function (b) {
      if (b.getAttribute('data-armed') === '1' || b.disabled) return;
      b.classList.add('s167-ico'); b.textContent = '🚨'; b.title = 'Daytime Blocker — kaam ruka hua hai? CMD ko turant bhejiye (4 ghante).'; b.setAttribute('aria-label', 'Daytime Blocker');
    });
    // Back to the icon after the escalation result is shown? No — keep the result text visible once pressed.
  }
  var live = { at: 0, data: null };
  function liveCounts() {
    if (!live.data || Date.now() - live.at > 10 * 60000) { live.at = Date.now(); api('GET', '/api/v12167/live-counts').then(function (j) { if (j.ok) live.data = j; }); }
    var d = live.data; if (!d) return;
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    var tab = curTab();
    if (tab !== 'OPERATIONS' && tab !== 'VOICE_AI' && tab !== 'DM') return;
    var w = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT, null);
    var n, c = 0;
    while ((n = w.nextNode()) && c < 4000) {
      c++;
      var v = n.nodeValue, out = v;
      if (/\b27 Brand-Owned/.test(out)) out = out.replace(/\b27 Brand-Owned/g, d.brandOwned + ' Brand-Owned');
      if (/\b11[67](?=\s*(centres|centers|branches|Centres|Centers|Branches))/.test(out)) out = out.replace(/\b11[67](?=\s*(centres|centers|branches|Centres|Centers|Branches))/g, String(d.liveCentres));
      if (out !== v) n.nodeValue = out;
    }
  }
  // Voice AI Studio: the old practice simulators fold into one closed section.
  function voiceStudio() {
    if (curTab() !== 'VOICE_AI') return;
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage || stage.querySelector('[data-s167-legacy]')) return;
    var cards = Array.prototype.filter.call(stage.querySelectorAll(':scope > div, :scope > section, :scope > .card700'), function (el) {
      return /simulator|legacy|scenario practice|mock call/i.test((el.textContent || '').slice(0, 200)) && !/4-Desk|Post-Call/i.test((el.textContent || '').slice(0, 200));
    });
    if (!cards.length) return;
    var det = document.createElement('details'); det.setAttribute('data-s167-legacy', '1'); det.className = 's167-card';
    det.innerHTML = '<summary class="s167-h" style="cursor:pointer">🧪 Practice simulators (' + cards.length + ')</summary>';
    cards[0].parentNode.insertBefore(det, cards[0]);
    cards.forEach(function (c) { det.appendChild(c); });
  }
  // Hiring: recruiter table opens on people with open work; one tap shows everyone.
  var hiringAll = false;
  function hiringOpenOnly() {
    if (curTab() !== 'HIRING') return;
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    var tables = stage.querySelectorAll('table');
    tables.forEach(function (tb) {
      var ths = Array.prototype.map.call(tb.querySelectorAll('thead th, tr:first-child th'), function (th) { return (th.textContent || '').trim().toLowerCase(); });
      var openIdx = ths.findIndex(function (h) { return /^open\b/.test(h); });
      var nameIdx = ths.findIndex(function (h) { return /recruiter|name|team member/.test(h); });
      if (openIdx < 0 || nameIdx < 0) return;
      var rows = Array.prototype.slice.call(tb.querySelectorAll('tbody tr')).filter(function (r) { return r.children.length > openIdx && !/total/i.test(r.children[nameIdx].textContent || ''); });
      if (rows.length < 6) return;
      var bar = tb.previousElementSibling && tb.previousElementSibling.hasAttribute('data-s167-hire') ? tb.previousElementSibling : null;
      var openN = 0;
      rows.forEach(function (r) {
        var nm = (r.children[nameIdx].textContent || '').trim();
        var isRegion = /^[A-Z]{2}(-[A-Z]{2})+$/.test(nm);
        var open = Number(String(r.children[openIdx].textContent || '').replace(/[^\d]/g, '')) || 0;
        if (open > 0 && !isRegion) openN++;
        r.style.display = isRegion || (!hiringAll && open <= 0) ? 'none' : '';
      });
      if (!bar) { bar = document.createElement('div'); bar.setAttribute('data-s167-hire', '1'); bar.className = 's167-tblbar'; tb.parentNode.insertBefore(bar, tb); }
      var sig = hiringAll + '|' + openN + '|' + rows.length;
      if (bar.getAttribute('data-sig') === sig) return;
      bar.setAttribute('data-sig', sig);
      bar.innerHTML = '<button type="button" class="s167-btn' + (!hiringAll ? ' s167-btn--on' : '') + '" data-h="0">With open work (' + openN + ')</button><button type="button" class="s167-btn' + (hiringAll ? ' s167-btn--on' : '') + '" data-h="1">All ' + rows.length + ' (history)</button>';
      bar.querySelectorAll('[data-h]').forEach(function (b) { b.onclick = function () { hiringAll = b.getAttribute('data-h') === '1'; hiringOpenOnly(); }; });
    });
  }

  // ------------------------------------------------------------- 11. Table controls (Leads / Students / Franchise / Tickets) ----
  var TC_TABS = { LEADS: 1, STUDENTS: 1, FRANCHISE: 1, TICKETS: 1, TASKS: 1 };
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_e) { /* private mode */ } }
  function tableControls() {
    var tab = curTab();
    if (!TC_TABS[tab]) return;
    var stage = document.getElementById('smyk700AppleOsStage'); if (!stage) return;
    stage.querySelectorAll('table').forEach(function (tb) {
      if (tb.hasAttribute('data-s167-tc') || tb.classList.contains('s167-tbl')) return;
      var head = tb.querySelector('thead tr') || tb.querySelector('tr');
      var ths = head ? Array.prototype.slice.call(head.children).filter(function (c) { return c.nodeName === 'TH'; }) : [];
      if (ths.length < 4 || tb.querySelectorAll('tbody tr').length < 3) return;
      tb.setAttribute('data-s167-tc', '1');
      var labels = ths.map(function (th) { return (th.textContent || '').trim().slice(0, 40); });
      var key = 's167tc:' + tab + ':' + labels.join('|').slice(0, 160);
      var pref = lsGet(key, { hidden: [], density: 'comfortable', widths: {} });
      var apply = function () {
        tb.setAttribute('data-s167-density', pref.density);
        var rows = tb.querySelectorAll('tr');
        labels.forEach(function (l, i) {
          var hide = pref.hidden.indexOf(l) >= 0;
          rows.forEach(function (r) { var c = r.children[i]; if (c) c.style.display = hide ? 'none' : ''; });
          if (pref.widths[l]) { ths[i].style.width = pref.widths[l] + 'px'; ths[i].style.minWidth = pref.widths[l] + 'px'; }
        });
      };
      // Resize handles.
      ths.forEach(function (th, i) {
        var h = document.createElement('span'); h.className = 's167-rz';
        h.addEventListener('mousedown', function (ev) {
          ev.preventDefault(); ev.stopPropagation();
          var x0 = ev.clientX, w0 = th.getBoundingClientRect().width;
          var mv = function (e) { var w = Math.max(48, Math.round(w0 + e.clientX - x0)); th.style.width = w + 'px'; th.style.minWidth = w + 'px'; pref.widths[labels[i]] = w; };
          var up = function () { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); lsSet(key, pref); };
          document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
        });
        th.appendChild(h);
      });
      var bar = document.createElement('div'); bar.className = 's167-tblbar'; bar.style.position = 'relative';
      bar.innerHTML = '<button type="button" class="s167-btn" data-s167-colbtn>☰ Columns</button><button type="button" class="s167-btn" data-s167-dens>' + (pref.density === 'compact' ? '↕ Comfortable' : '↕ Compact') + '</button>';
      tb.parentNode.insertBefore(bar, tb);
      bar.querySelector('[data-s167-dens]').onclick = function () { pref.density = pref.density === 'compact' ? 'comfortable' : 'compact'; this.textContent = pref.density === 'compact' ? '↕ Comfortable' : '↕ Compact'; lsSet(key, pref); apply(); };
      bar.querySelector('[data-s167-colbtn]').onclick = function (ev) {
        ev.stopPropagation();
        var old = bar.querySelector('.s167-colpop'); if (old) { old.remove(); return; }
        var pop = document.createElement('div'); pop.className = 's167-colpop'; pop.style.top = '30px'; pop.style.left = '0';
        pop.innerHTML = labels.map(function (l, i) { return l ? '<label><input type="checkbox" data-i="' + i + '"' + (pref.hidden.indexOf(l) < 0 ? ' checked' : '') + '> ' + esc(l) + '</label>' : ''; }).join('');
        pop.addEventListener('change', function (e) {
          var l = labels[Number(e.target.getAttribute('data-i'))];
          pref.hidden = pref.hidden.filter(function (x) { return x !== l; }); if (!e.target.checked) pref.hidden.push(l);
          lsSet(key, pref); apply();
        });
        bar.appendChild(pop);
      };
      // Newest first by Added Date, once, when the table has one and nothing else chose an order.
      var di = labels.findIndex(function (l) { return /^(added|added on|added date|created|created on|date added)/i.test(l); });
      var body = tb.tBodies && tb.tBodies[0];
      if (di >= 0 && body && !tb.hasAttribute('data-sorted') && !pref.noAutoSort) {
        var rows = Array.prototype.slice.call(body.rows);
        var val = function (r) { var t = (r.cells[di] && r.cells[di].textContent || '').trim(); var d = Date.parse(t.replace(/(\d{1,2})[-/ ]([A-Za-z]{3})[-/ ](\d{2,4})/, '$2 $1 $3')); return Number.isFinite(d) ? d : 0; };
        if (rows.some(function (r) { return val(r) > 0; })) { rows.sort(function (a, b) { return val(b) - val(a); }); rows.forEach(function (r) { body.appendChild(r); }); ths[di].setAttribute('title', 'Newest first'); }
      }
      apply();
    });
  }

  // ------------------------------------------------------------- Loop ----
  var tickN = 0;
  function tick() {
    if (!signedIn()) return;
    tickN++;
    try { hookTiles(); hookNav(); ensureMenuEntry(); relabelSidebar(); } catch (_e0) { /* next tick */ }
    try { paintKanhaSnapshot(); paintPulse(); } catch (_e1) { /* next tick */ }
    try { paginateLists(); fixMoreMenus(); mmVault(); compactBlockers(); } catch (_e2) { /* next tick */ }
    try { dedupeTopNav(); fixClipping(); } catch (_e3) { /* next tick */ }
    try { voiceStudio(); hiringOpenOnly(); tableControls(); liveCounts(); } catch (_e4) { /* next tick */ }
    if (tickN % 2 === 0) { try { loadNames(); cleanText(document.getElementById('smyk700AppleOsStage')); cleanText(document.getElementById('smykKanhaDrawerV2')); } catch (_e5) { /* next tick */ } }
    var page = document.getElementById('s167Page'); if (page) pin(page);
  }
  setInterval(tick, 1500);
  setTimeout(tick, 700);
  window.addEventListener('resize', function () { document.querySelectorAll('.s167-fullpage').forEach(pin); });

  window.SamyakV12167 = { openPerformancePage: openPerformancePage, closeFullPage: closeFullPage, prettyEnum: prettyEnum, cleanText: cleanText, paginateLists: paginateLists, loadSnap: loadSnap, JARGON: JARGON };
})();
