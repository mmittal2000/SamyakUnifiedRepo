/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.68 (Gate 187) — client
 *  1. Look switcher (profile menu): Executive Minimal (default) · Apple Glass · Insta Vibrant. Saved in this browser
 *     (localStorage smyk.uiTheme); the inline head script applies it before any stylesheet, so no flash on reload.
 *  2. Plain words everywhere, the moment a screen paints: system words, version tags and raw CODES_LIKE_THIS become
 *     everyday words (drawers and full pages too, not only the main stage).
 *  3. Browser Back / Forward move between modules (no more leaving the portal on Back).
 *  4. Popups: Esc closes Pulse HR and Audit Verdict; Ask Kanha audio stops the instant you click outside or press Esc.
 *  5. Layout: sub-tab bars wrap instead of running off the screen; wide tables scroll sideways with the Actions column
 *     pinned in view; readable KPI colours.
 *  6. Automation page: plain-words Auto-Fixer status strip (all leads) + CMD switches (CMD only).
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakV12168) return;
  var VER = 'v12.1.68';
  var THEMES = [['executive', 'Executive'], ['glass', 'Apple Glass'], ['vibrant', 'Vibrant']];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function signedIn() { return document.body && document.body.getAttribute('data-smyk-auth-state') === 'authenticated'; }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return { ok: false, status: r.status }; }).then(function (j) { j.__status = r.status; return j; }); })
      .catch(function () { return { ok: false, error: 'Network problem — try again.' }; });
  }

  // ------------------------------------------------------------------------------------------- 1. Look ----
  function getTheme() { var t = document.documentElement.getAttribute('data-ui-theme'); return t === 'glass' || t === 'vibrant' ? t : 'executive'; }
  function setTheme(t) {
    if (t !== 'glass' && t !== 'vibrant') t = 'executive';
    document.documentElement.setAttribute('data-ui-theme', t);
    try { localStorage.setItem('smyk.uiTheme', t); } catch (_e) { /* private mode: this tab only */ }
    paintLookRow();
    return t;
  }
  function paintLookRow() {
    var dd = document.getElementById('smyk1131ProfileDropdown');
    if (!dd) return;
    var row = dd.querySelector('[data-s168-look]');
    var cur = getTheme();
    var html = '<div class="smyk1131-pd-lbl">Look</div><div class="smyk1132-theme-seg" role="group" aria-label="Select Look">' +
      THEMES.map(function (t) { return '<button type="button" class="smyk1132-theme-choice-btn' + (cur === t[0] ? ' active' : '') + '" data-s168-theme="' + t[0] + '" aria-pressed="' + (cur === t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>';
    if (!row) {
      row = document.createElement('div');
      row.className = 'smyk1131-pd-section';
      row.setAttribute('data-s168-look', '1');
      var themeSeg = dd.querySelector('.smyk1132-theme-seg');
      var anchor = themeSeg ? themeSeg.closest('.smyk1131-pd-section') : null;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(row, anchor.nextSibling); else dd.appendChild(row);
      row.addEventListener('click', function (e) {
        var b = e.target.closest('[data-s168-theme]'); if (!b) return;
        e.preventDefault(); e.stopPropagation();
        setTheme(b.getAttribute('data-s168-theme'));
      });
    }
    if (row.getAttribute('data-s168-cur') !== cur) { row.innerHTML = html; row.setAttribute('data-s168-cur', cur); }
  }
  window.addEventListener('storage', function (e) { if (e.key === 'smyk.uiTheme' && e.newValue) setTheme(e.newValue); });

  // ------------------------------------------------------------------------------------- 2. Plain words ----
  var PHRASES = [
    ['Zero-Miss PostgreSQL -> Google Sheets Serialized FIFO Sync Watchdog', 'Sheet copy watchdog'],
    ['Durable Outbox', 'Sheet copy queue'],
    ['Saves atomically to PG + queues one-way mirror to', 'Saves to the portal and copies to'],
    ['Save User Atomically (PG + Sheet)', 'Save User'],
    ['Atomic PostgreSQL + Portal_Access Sheet Sync', 'Saved to the portal and the access sheet together'],
    ['Atomic PostgreSQL + Portal_Access Sheet', 'portal + access sheet'],
    ['PG-Only Reads + Async Write-Only Mirror', 'portal reads, sheet copy in the background'],
    ['Sheet↔PG Drift Alerts', 'Sheet ↔ Portal differences'],
    ['Financial (PG)', 'Financial'],
    ['Sync PG', 'Refresh'],
    ['50-row DOM cap', 'first 50 rows'],
    ['DOM cap', 'row limit'],
    ['Searching PostgreSQL', 'Searching']
  ];
  var RULES = [
    [/\s*\(\s*v\d{1,2}\.\d{1,3}(?:\.\d{1,3})?\s*\)/g, ''],
    [/(^|[\s(])v\d{1,2}\.\d{1,3}(?:\.\d{1,3})?\b\s*:?/g, '$1'],
    [/\bPostgreSQL\b|\bPostgres\b/g, 'database'],
    [/\bSSOT\b/g, 'single source'],
    [/\bCloud Run\b/g, 'server'],
    [/\bDOM cap\b/g, 'screen limit'],
    [/\bPG\b(?![\s-]*(?:DCA|Diploma|DGM|course))/g, 'portal']
  ];
  var ENUM_INLINE = /\b[A-Z]{2,}(?:_[A-Z0-9]{2,})+\b/g;
  var ENUM_KEEP = { UPI_QR: 1, CMD_ONLY: 1, N_A: 1 };
  var KEEP_UP = { CMD: 1, HO: 1, UTR: 1, GST: 1, NBFC: 1, ID: 1, KYC: 1, PAN: 1, OTP: 1, SLA: 1, MTD: 1, HR: 1, IT: 1, QR: 1, UPI: 1, JV: 1, BDM: 1, GMB: 1, AI: 1, WA: 1, PCT: 0 };
  var WORD = { PCT: '%', MISSING: 'missing', ZERO: 'zero' };
  var PRETTY = { RUCHITA_STAR: 'Star counsellor voice', LIVE_DESK_SHADOW_MIC: 'Live desk (listening)', PENDING_REVIEW: 'Pending review', PENDING_CMD_APPROVAL: 'Waiting for CMD', MISSING_IN_MAIN_DATA: 'Missing in main data', RATE_MISSING_ZERO: 'Rate missing', HOURS_MISMATCH: 'Hours do not match', HR_ROSTER_MISSING_SURNAME: 'Surname missing in HR roster' };
  // Branch codes (RJ_JAIPUR_…) show as the branch's real name (same list the v12.1.67 screens use).
  var names = { map: null, at: 0, busy: false };
  function loadNames() {
    // v12.1.70: back off after a refused call too (was `names.map && …` → retried on every pass while refused).
    if (names.busy || (names.at && Date.now() - names.at < (names.map ? 10 : 5) * 60000)) return;
    names.busy = true;
    api('GET', '/api/v12167/branch-names').then(function (j) { names.busy = false; names.at = Date.now(); if (j && j.ok && j.names) { names.map = j.names; queue(document.body); } }, function () { names.busy = false; names.at = Date.now(); });
  }
  function branchName(code) { if (!names.map) return ''; return names.map[String(code).toLowerCase().replace(/[^a-z0-9]+/g, '')] || ''; }
  function prettyEnum(t) {
    if (PRETTY[t]) return PRETTY[t];
    if (window.SamyakV12167 && typeof window.SamyakV12167.prettyEnum === 'function' && !/_PCT$/.test(t)) return window.SamyakV12167.prettyEnum(t);
    return t.split('_').map(function (w, i) { if (WORD[w]) return WORD[w]; if (KEEP_UP[w]) return w; var l = w.toLowerCase(); return i ? l : l.charAt(0).toUpperCase() + l.slice(1); }).join(' ').replace(/ %/g, ' %');
  }
  var SKIP_SEL = 'script,style,textarea,input,select,option,code,pre,[contenteditable="true"],[data-s167-raw],[data-s168-raw],.s163-md';
  function cleanString(v) {
    var out = v;
    for (var i = 0; i < PHRASES.length; i++) if (out.indexOf(PHRASES[i][0]) >= 0) out = out.split(PHRASES[i][0]).join(PHRASES[i][1]);
    if (/v\d|PG|Postgre|SSOT|Cloud Run|DOM cap/.test(out)) for (var j = 0; j < RULES.length; j++) out = out.replace(RULES[j][0], RULES[j][1]);
    if (/[A-Z]{2,}_[A-Z0-9]/.test(out)) out = out.replace(ENUM_INLINE, function (m) { if (ENUM_KEEP[m]) return m; return PRETTY[m] || branchName(m) || prettyEnum(m); });
    return out;
  }
  function cleanTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { var p0 = root.parentElement; if (p0 && !(p0.closest && p0.closest(SKIP_SEL))) { var nv = cleanString(root.nodeValue); if (nv !== root.nodeValue) root.nodeValue = nv; } return; }
    if (root.nodeType !== 1 || (root.closest && root.closest(SKIP_SEL))) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentElement; if (!p || (p.closest && p.closest(SKIP_SEL))) return NodeFilter.FILTER_REJECT; return n.nodeValue && n.nodeValue.length > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var n; var c = 0;
    while ((n = w.nextNode()) && c < 20000) { c++; var v = n.nodeValue; var o = cleanString(v); if (o !== v) n.nodeValue = o; }
    // Button / pill titles and placeholders read aloud too.
    if (root.querySelectorAll) root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(function (e) {
      ['title', 'placeholder', 'aria-label'].forEach(function (a) { var v = e.getAttribute(a); if (v && /v\d|PG|Postgre|SSOT|Cloud Run|DOM cap|[A-Z]{2,}_[A-Z0-9]/.test(v)) { var o = cleanString(v); if (o !== v) e.setAttribute(a, o); } });
    });
  }
  var pending = new Set(); var rafId = 0;
  function flush() {
    rafId = 0;
    var list = Array.from(pending); pending.clear();
    for (var i = 0; i < list.length; i++) { var r = list[i]; if (r.isConnected) cleanTree(r); }
  }
  function queue(node) { if (!node) return; pending.add(node); if (!rafId) rafId = requestAnimationFrame(flush); }
  var mo = new MutationObserver(function (muts) {
    if (!signedIn()) return;
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'characterData') queue(m.target);
      else for (var k = 0; k < m.addedNodes.length; k++) { var a = m.addedNodes[k]; if (a.id === 'smyk1049OverlayRoot') a.__s168Born = Date.now(); if (a.nodeType === 1 || a.nodeType === 3) queue(a); }
    }
  });
  function startObserver() { if (document.body && !startObserver.on) { startObserver.on = true; mo.observe(document.body, { childList: true, subtree: true, characterData: true }); queue(document.body); } }

  // ---------------------------------------------------------------------------------- 3. Back / Forward ----
  var popping = false, dupSkips = 0, dupAt = 0, lastIdx = 0;
  function curTab() { return String((window.STATE || {}).activeTab || '').toUpperCase(); }
  function tabOfUrl(u) { var m = /#\/([a-z0-9_]+)/i.exec(String(u == null ? '' : u)); return m ? m[1].toUpperCase() : ''; }
  // v700 rewrites the hash with history.replaceState on every module switch, so Back had nothing to go back to.
  // One patch of replaceState (never navV700: other modules keep re-wrapping that): a switch to another module
  // becomes a new history entry; sub-tab changes inside the same module still replace.
  function hookHistory() {
    var orig = history.replaceState;
    if (typeof orig !== 'function' || orig.__s168) return;
    var patched = function (state, title, url) {
      try {
        if (!popping && url != null && signedIn() && document.documentElement.hasAttribute('data-smyk-shell-ready')) {
          var next = tabOfUrl(url), cur = tabOfUrl(location.href) || '';
          // Only for the module now on screen: a late hash write from the module just left must not add an entry.
          if (next && next !== cur && next === curTab()) { closeHelpModal(true); var stamp = Date.now(); lastIdx = stamp; return history.pushState(Object.assign({}, state || {}, { s168i: stamp }), title, url); }
        }
      } catch (_e) { /* fall through to a plain replace */ }
      return orig.apply(history, arguments);
    };
    patched.__s168 = true;
    history.replaceState = patched;
  }
  window.addEventListener('popstate', function () {
    if (!signedIn() || typeof window.navV700 !== 'function') return;
    var m = /^#\/([a-z0-9_]+)/i.exec(location.hash || '');
    var tab = m ? m[1].toUpperCase() : 'HOME';
    var idx = (history.state && history.state.s168i) || 0; var back = idx <= lastIdx; lastIdx = idx;
    // A duplicate entry for the module already on screen: keep moving the same way (bounded) so Back / Forward always change module.
    if (tab === curTab()) {
      // Same module: a different sub-tab is a real previous screen (v890 steps back through sub-tabs); only the
      // exact same screen is skipped, so Back never seems to do nothing.
      var sub = (/^#\/[a-z0-9_]+\/([a-z0-9_-]+)/i.exec(location.hash || '') || [])[1] || '';
      var curSub = String(((window.STATE || {}).subTab || {})[curTab()] || '').toLowerCase();
      if (sub && curSub && sub.toLowerCase() !== curSub) return;
      var now = Date.now(); if (now - dupAt > 1500) dupSkips = 0; dupAt = now;
      if (dupSkips++ < 25) { if (back) history.back(); else history.forward(); }
      return;
    }
    popping = true;
    var done = function () { popping = false; };
    try { var r = window.navV700(tab); if (r && typeof r.then === 'function') r.then(done, done); else done(); } catch (_e) { done(); }
  });

  // ---------------------------------------------------------------------------------------- 4. Popups ----
  function visible(e) { if (!e) return false; var r = e.getBoundingClientRect(); var cs = getComputedStyle(e); return r.width > 40 && r.height > 40 && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.1 && e.getAttribute('aria-hidden') !== 'true' && !e.classList.contains('closed'); }
  function kanhaOpen() { return visible(document.getElementById('smykKanhaDrawerV2')); }
  function stopKanha() { try { if (typeof window.stopAllKanhaAudio === 'function') window.stopAllKanhaAudio(); } catch (_e) { /* never block the click */ } }
  document.addEventListener('pointerdown', function (e) {
    if (!kanhaOpen()) return;
    var t = e.target;
    if (t && t.closest && t.closest('#smykKanhaDrawerV2, #s137KanhaStage, [data-smyk-kanha-launch]')) return;
    stopKanha(); // 0 ms: same event turn as the outside click
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (kanhaOpen()) stopKanha();
    var p45 = Array.from(document.querySelectorAll('.p45-modal')).filter(visible).pop();
    if (p45) { p45.remove(); e.stopPropagation(); return; }
    var dm = document.getElementById('smyk860DiscrepancyModal');
    if (dm) { dm.remove(); e.stopPropagation(); return; }
    if (closeHelpModal(false)) e.stopPropagation();
  }, true);
  // Help / Automation full page (#smyk1049OverlayRoot) and the How-To modal: Esc closes the top one; opening another
  // module closes both (they used to stay on top of the module just opened). On a module switch an overlay younger
  // than 1.2 s is kept: a menu tile may open it and switch module in the same moment.
  function closeHelpModal(onSwitch) {
    var hm = document.getElementById('smyk1049ModalBackdrop');
    var root = document.getElementById('smyk1049OverlayRoot');
    var closed = false;
    if (hm && visible(hm)) { hm.style.display = 'none'; closed = true; if (!onSwitch) return true; }
    if (root && (!onSwitch || Date.now() - (root.__s168Born || 0) > 1200)) { root.remove(); closed = true; }
    return closed;
  }

  // ---------------------------------------------------------------------------------------- 5. Layout ----
  function css() {
    if (document.getElementById('s168Css')) return;
    var st = document.createElement('style'); st.id = 's168Css';
    st.textContent = [
      // Sub-tab bars wrap onto a second line instead of pushing pills (and "More") off the screen.
      '.smyk12111-subtab-bar{flex-wrap:wrap!important;row-gap:6px!important;max-width:100%!important}',
      // Wide tables: scroll sideways inside their card; the last (Actions) column stays pinned in view.
      '[data-s168-xs]{overflow-x:auto!important;max-width:100%!important}',
      '[data-s168-xs] table th:last-child[data-s168-act],[data-s168-xs] table td:last-child[data-s168-act]{position:sticky!important;right:0!important;z-index:1;background:var(--bg-elevated,#fff)!important;box-shadow:-6px 0 8px -6px rgba(15,23,42,.18)}',
      'html[data-theme=dark] [data-s168-xs] table td:last-child[data-s168-act],html[data-theme=dark] [data-s168-xs] table th:last-child[data-s168-act]{background:#0f172a!important}',
      // Certificate form: the "Fetch Student ID first" lock sits under the label, never on top of it.
      '#smyk12124CertCourseBadge{position:static!important;display:inline-flex!important;margin:4px 0 0!important;transform:none!important}',
      /* Voice AI controls: a select never spills into the next grid cell. */
      '.vai1134-controls-grid>*{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}.vai1134-controls-grid .smyk910-single-select-host>*{max-width:100%!important}',
      /* Classic top bar: the module row fits beside the quick icons at 1440 px ("Menu" was cut off and could sit over "Leads"). */
      'html[data-smyk-layout=classic] body #smyk700TopNavBar{gap:2px!important}html[data-smyk-layout=classic] body #smyk700TopNavBar>button,html[data-smyk-layout=classic] body #smyk700TopNavBar .smyk910-top-pill{padding-left:7px!important;padding-right:7px!important;font-size:12.5px!important}',
      // Long reference codes wrap instead of running under a status pill.
      '.card700 code{white-space:normal!important;word-break:break-all!important}',
      // Automation strip
      '.s168-strip{margin:0 0 14px;padding:12px 14px;border:1px solid #c7d2fe;background:#eef2ff;border-radius:12px;font-size:13px;color:#1e1b4b}',
      'html[data-theme=dark] .s168-strip{background:#1e1b4b;border-color:#4338ca;color:#e0e7ff}',
      '.s168-strip h4{margin:0 0 6px;font-size:13.5px}.s168-strip ul{margin:0;padding-left:18px}.s168-strip li{margin:2px 0}',
      '.s168-sw{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}.s168-sw label{font-weight:700}',
      '.s168-btn{border:1px solid #4338ca;background:#fff;color:#3730a3;border-radius:8px;padding:5px 10px;font-weight:800;cursor:pointer}.s168-btn.on{background:#4338ca;color:#fff}',
      '.s168-note{font-size:12px;color:#475569;margin-top:6px}html[data-theme=dark] .s168-note{color:#c7d2fe}'
    ].join('\n');
    document.head.appendChild(st);
  }
  function fitTables() {
    var roots = [document.getElementById('smyk700AppleOsStage')].concat(Array.from(document.querySelectorAll('.s167-fullpage')));
    var vw = document.documentElement.clientWidth;
    roots.forEach(function (root) {
      if (!root) return;
      root.querySelectorAll('table').forEach(function (t) {
        if (t.hasAttribute('data-s168-fit')) return;
        var r = t.getBoundingClientRect();
        if (!r.width || r.right <= Math.min(vw, root.getBoundingClientRect().right) + 1) return;
        t.setAttribute('data-s168-fit', '1');
        var box = t.parentElement;
        if (!box) return;
        if (box.tagName === 'TD' || box === root) { var wrap = document.createElement('div'); t.parentNode.insertBefore(wrap, t); wrap.appendChild(t); box = wrap; }
        box.setAttribute('data-s168-xs', '1');
        var head = t.querySelector('thead tr, tr');
        var last = head && head.lastElementChild;
        if (last && /action|⋯|▾/i.test(last.innerText || '') || (last && !String(last.innerText || '').trim())) {
          t.querySelectorAll('tr').forEach(function (tr) { if (tr.lastElementChild) tr.lastElementChild.setAttribute('data-s168-act', '1'); });
        }
      });
    });
  }

  // ------------------------------------------------------------------------------- 6. Automation strip ----
  var auto = { at: 0, data: null, settings: null, busy: false, msg: '' };
  function automationPage() {
    return Array.from(document.querySelectorAll('.s167-fullpage')).find(function (p) { return visible(p) && /Automation/.test((p.querySelector('h1,h2,h3,strong,div') || p).innerText.slice(0, 120)); }) || null;
  }
  function loadAuto(force) {
    if (auto.busy || (!force && Date.now() - auto.at < 60000)) return;
    auto.busy = true;
    Promise.all([api('GET', '/api/v12168/autofix/status'), api('GET', '/api/v12168/settings')]).then(function (r) {
      auto.busy = false; auto.at = Date.now();
      auto.data = r[0] && r[0].ok ? r[0] : null;
      auto.settings = r[1] && r[1].ok ? r[1] : null;
      paintAuto(true);
    });
  }
  function paintAuto(force) {
    var page = automationPage();
    if (!page) return;
    var strip = page.querySelector('.s168-strip');
    if (strip && !force) return;
    if (!auto.data && !auto.at) { loadAuto(); return; }
    if (!strip) {
      strip = document.createElement('div'); strip.className = 's168-strip'; strip.setAttribute('data-s168-raw', '1');
      var head = page.firstElementChild;
      if (head && head.nextSibling) page.insertBefore(strip, head.nextSibling); else page.insertBefore(strip, page.firstChild);
      strip.addEventListener('click', onSwitch);
    }
    var d = auto.data;
    var s = auto.settings;
    var st0 = window.STATE || {}; var v = (st0.bootstrap && st0.bootstrap.viewer) || st0.viewer || {};
    var isCmd = Boolean(v.isRealCmd || v.isCmd || v.isEffectiveCmd);
    var html = '<h4>🤖 Auto-Fixer — status</h4>' + (d ? '<ul>' + d.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '<div class="s168-note">Status is for CMD and Admins.</div>');
    if (s && isCmd) {
      var ho = s.leadHandover && s.leadHandover.mode === 'AUTO';
      var bm = s.breaker && String(s.breaker.mode).toUpperCase() === 'AUTO';
      html += '<div class="s168-sw"><label>Lead hand-over (Mon–Sat, 10:00–19:30)</label>' +
        '<button type="button" class="s168-btn' + (ho ? ' on' : '') + '" data-s168-sw="leadHandover" data-v="AUTO">Automatic</button>' +
        '<button type="button" class="s168-btn' + (!ho ? ' on' : '') + '" data-s168-sw="leadHandover" data-v="BOARD_ONLY">Board only</button></div>' +
        '<div class="s168-sw"><label>Circuit breaker</label>' +
        '<button type="button" class="s168-btn' + (bm ? ' on' : '') + '" data-s168-sw="breakerMode" data-v="AUTO">Roll back automatically</button>' +
        '<button type="button" class="s168-btn' + (!bm ? ' on' : '') + '" data-s168-sw="breakerMode" data-v="ALERT">Alert me only</button>' +
        (s.breaker && s.breaker.tripped ? '<button type="button" class="s168-btn" data-s168-sw="breakerMode" data-v="' + (bm ? 'AUTO' : 'ALERT') + '" data-reset="1">Re-arm</button>' : '') + '</div>' +
        '<div class="s168-note">Bolna: ' + (s.bolnaDesks || []).map(function (b) { return esc(({ franchise: 'Priya', student_lead: 'Riya', student_support: 'Ananya', student_alumni: 'Meera' })[b.desk] || b.desk) + ' ' + (b.autoPilot ? 'Auto-Pilot ' + b.dailyCap + '/day' : b.enabled ? 'answering' : 'manual'); }).join(' · ') +
        ' · Royalty reminders from ' + esc((s.royalty && s.royalty.ym) || '2026-12') + ' bills · WFH = half pay (Rakesh / CMD approve)</div>' +
        (s.mail && !s.mail.transport ? '<div class="s168-note">📧 E-mails are queued until a mail key is added (see the release e-mail for the one command).</div>' : '');
    }
    if (auto.msg) html += '<div class="s168-note">' + esc(auto.msg) + '</div>';
    strip.innerHTML = html;
  }
  function onSwitch(e) {
    var b = e.target.closest('[data-s168-sw]'); if (!b) return;
    var body = { key: b.getAttribute('data-s168-sw'), value: b.getAttribute('data-v') };
    if (b.hasAttribute('data-reset')) body.reset = true;
    b.disabled = true; b.textContent = 'Saving…';
    api('POST', '/api/v12168/settings', body).then(function (j) { auto.msg = j.ok ? '✅ Saved.' : '⚠️ ' + (j.error || 'Could not save.'); loadAuto(true); });
  }

  // ----------------------------------------------------------------------------------------- tick ----
  // Opening a module from the sidebar / top bar closes a Help or Automation full page left on top of it.
  var lastSeenTab = '';
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('#smyk12153Sidebar [data-sb-item], #smyk700AppleHeader [data-tab]');
    if (!t || t.getAttribute('data-sb-action') === 'tile') return;
    var root = document.getElementById('smyk1049OverlayRoot'); if (root) root.remove();
  }, true);
  function tick() {
    if (!signedIn()) return;
    try { css(); loadNames(); startObserver(); hookHistory(); paintLookRow(); } catch (_e0) { /* next tick */ }
    try { fitTables(); } catch (_e1) { /* next tick */ }
    try { var at = curTab(); if (lastSeenTab && at && at !== lastSeenTab) closeHelpModal(true); lastSeenTab = at; } catch (_e3) { /* next tick */ }
    try { paintAuto(false); if (automationPage()) loadAuto(false); } catch (_e2) { /* next tick */ }
  }
  setInterval(tick, 1000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();

  window.SamyakV12168 = { version: VER, setTheme: setTheme, getTheme: getTheme, cleanString: cleanString, cleanTree: cleanTree, prettyEnum: prettyEnum, THEMES: THEMES };
})();
