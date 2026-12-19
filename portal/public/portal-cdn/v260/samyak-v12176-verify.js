/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.76 (Gate 196) — client: "✅ Verify" (CMD rules 18-Dec-2026)
 *  Only Shankar (Accounts) and the CMD see Verify. A few categories, each with a one-line summary, count, ₹ and ONE
 *  approve-all: Same entry twice — proven · Partner / JV branches · Held, nothing wrong found (closed by us; their
 *  money changes stay switched off until the CMD says yes) · Needs Shankar (tabs New · Due · Expense · Hisab ·
 *  Custodian · Bank; plain cards: issue, why it matters, ₹ impact, our recommendation, Yes / No). Answers are only
 *  recorded. (Opened by itself once per session until v12.1.81; now only from the pin.)
 *  v12.1.76 (CMD 19-Dec-2026): "Needs your Yes / No" — one card per held / doubtful item (what it is, why doubtful,
 *  what it clashes with and how, ₹ of Yes and of No, our recommendation; Yes — count it / No — it's a duplicate,
 *  recorded only) — and "✅ Auto-verified / Action taken" (twins of a live entry the system settles, third live
 *  copies, the settle audit log; read-only).
 *  Also: a same-day duplicate-admission warning on the NEW admission form (warns, never blocks).
 *  v12.1.81 (Gate 200, staff via CMD 19-Dec-2026): every card says what the discrepancy is — both entry IDs, a two-column
 *  table of amount / date / student / receipt no. / UTR / Hisab no. / branch / entered by (yellow = differs), one line in
 *  English + short Hindi, and the ₹ effect of each answer. Tapping an entry ID opens it on an EXISTING screen with the
 *  person's usual access: a live form or its receipt → Students → Submitted Forms (searched + expanded, via
 *  jumpAndResolveV760); a student ID → Student 360 (openStudent360ModalV12144). A held entry (not listed there) shows its
 *  full details in the card, read-only. No new data route; the paused digital receipt routes are never called.
 *  v12.1.81 (TKT-2026-1218 / 1216): Verify never opens by itself (pin + badge stay); any route change (hashchange,
 *  popstate, window.navV700) closes it; non-CMD viewers no longer see the evidence groups only the CMD can act on, and
 *  empty tabs are not shown.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakV12176) return;
  var VER = 'v12.1.76';
  var CSS = [
    '.s176 { color:#0f172a; font-size:13px; } .s176 * { box-sizing:border-box; }',
    '.s176-pin { min-height:40px; min-width:44px; display:inline-flex; align-items:center; gap:5px; border:1px solid #86efac; background:linear-gradient(180deg,#f0fdf4,#dcfce7); color:#14532d; border-radius:12px; padding:0 10px; font-weight:700; cursor:pointer; margin-right:6px; }',
    '.s176-pin.is-on { background:#14532d; color:#fff; border-color:#14532d; }',
    '.s176-pin b { background:#dc2626; color:#fff; border-radius:999px; padding:1px 7px; font-size:11px; }',
    '.s176-pin--float { position:fixed; top:calc(8px + env(safe-area-inset-top,0px)); right:128px; z-index:2147481600; box-shadow:0 4px 14px rgba(20,83,45,.25); }',
    '[data-s176-hidden] { display:none !important; }',
    '.s176-tab { padding:4px 16px 24px; } .s176-tab--sheet { position:fixed; inset:0; z-index:2147482200; background:#f8fafc; overflow-y:auto; -webkit-overflow-scrolling:touch; padding:calc(12px + env(safe-area-inset-top,0px)) 12px calc(96px + env(safe-area-inset-bottom,0px)); }',
    '.s176-h { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:0 0 6px; padding:6px 0; position:sticky; top:var(--s176-sticky, 0px); z-index:5; background:#f8fafc; } .s176-h b { font-size:17px; } .s176-grow { flex:1; }',
    '.s176-muted { color:#64748b; } .s176-err { color:#b91c1c; } .s176-pad { padding:14px; }',
    '.s176-tabs { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:10px; } .s176-tabs button { min-height:40px; border:1px solid #cbd5e1; background:#fff; border-radius:10px; padding:0 12px; cursor:pointer; font-weight:600; } .s176-tabs button.is-on { background:#0f172a; color:#fff; border-color:#0f172a; }',
    '.s176-btn { min-height:40px; min-width:44px; border-radius:10px; border:1px solid #cbd5e1; background:#fff; padding:0 12px; font-weight:700; cursor:pointer; } .s176-btn:disabled { opacity:.6; cursor:wait; }',
    '.s176-yes { background:#16a34a; color:#fff; border-color:#16a34a; } .s176-no { background:#dc2626; color:#fff; border-color:#dc2626; } .s176-ghost { background:#fff; }',
    '.s176-in { min-height:40px; border:1px solid #cbd5e1; border-radius:10px; padding:0 10px; font-size:14px; min-width:0; }',
    '.s176-row { background:#fff; border:1px solid #e2e8f0; border-radius:14px; padding:12px; margin-bottom:10px; } .s176-row.is-yours { border-color:#86efac; } .s176-row.is-done { opacity:.85; background:#f8fafc; }',
    '.s176-meta { display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin-bottom:6px; } .s176-chip { border-radius:999px; padding:2px 8px; font-size:11px; font-weight:700; background:#eef2ff; color:#3730a3; } .s176-chip--sus { background:#fee2e2; color:#991b1b; } .s176-chip--you { background:#dcfce7; color:#14532d; }',
    '.s176-q { font-size:15px; font-weight:700; margin:4px 0; } .s176-qhi { color:#334155; margin-bottom:4px; }',
    '.s176-why { background:#f1f5f9; border-radius:10px; padding:8px 10px; margin:6px 0; }',
    '.s176-act { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:8px; } .s176-act .s176-in { flex:1 1 180px; }',
    '.s176-cmp { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-top:8px; } .s176-cmp table { width:100%; border-collapse:collapse; font-size:12px; } .s176-cmp td { border-top:1px solid #e2e8f0; padding:4px 6px; vertical-align:top; } .s176-cmp td:first-child { color:#64748b; width:40%; } .s176-cmp .s176-diff td:last-child { background:#fef9c3; font-weight:700; }',
    '.s176-cmp h4 { margin:0 0 4px; font-size:13px; }',
    '.s176-done { color:#14532d; font-weight:700; } .s176-prior { font-size:12px; color:#334155; margin-top:4px; }',
    '.s176-sum { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:10px; } .s176-kpi { background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:10px; } .s176-kpi b { display:block; font-size:20px; }',
    '.s176-tbl { width:100%; border-collapse:collapse; background:#fff; border:1px solid #e2e8f0; border-radius:12px; margin-bottom:12px; font-size:12px; } .s176-tbl th, .s176-tbl td { text-align:left; padding:6px 8px; border-top:1px solid #e2e8f0; } .s176-tbl th { background:#f8fafc; }',
    '.s176-warn { background:#fff7ed; border:1px solid #fdba74; color:#7c2d12; border-radius:10px; padding:8px 10px; margin:8px 0; font-size:13px; }',
    '.s176-cat { background:#fff; border:1px solid #e2e8f0; border-radius:14px; padding:12px; margin-bottom:10px; } .s176-cat-h { display:flex; align-items:center; gap:8px; font-size:15px; } .s176-amt { margin-left:auto; font-weight:800; }',
    '.s176-grp { background:#f8fafc; border:1px dashed #cbd5e1; border-radius:12px; padding:8px 10px; margin:6px 0; display:flex; flex-wrap:wrap; gap:6px; align-items:center; } .s176-grp > div { flex:1 1 260px; }',
    '.s176-lead { font-size:14px; margin:4px 0 2px; } .s176-small { font-size:12px; margin-bottom:8px; }',
    '.s176-sec { font-size:15px; margin:14px 0 6px; } .s176-dcard { background:#fff; border:1px solid #fde68a; border-left:4px solid #f59e0b; border-radius:14px; padding:12px; margin-bottom:10px; } .s176-dcard.is-done { border-color:#86efac; border-left-color:#16a34a; background:#f8fafc; }',
    '.s176-kv { display:grid; grid-template-columns:120px minmax(0,1fr); gap:2px 8px; font-size:12.5px; margin:6px 0; } .s176-kv span:nth-child(odd) { color:#64748b; }',
    '.s176-ch { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin:8px 0; } .s176-ch > div { border-radius:10px; padding:8px 10px; font-size:12.5px; } .s176-ch .y { background:#f0fdf4; border:1px solid #bbf7d0; } .s176-ch .n { background:#fef2f2; border:1px solid #fecaca; }',
    '.s176-auto { width:100%; border-collapse:collapse; background:#fff; border:1px solid #e2e8f0; font-size:12px; margin-bottom:10px; } .s176-auto th, .s176-auto td { text-align:left; padding:6px 8px; border-top:1px solid #e2e8f0; vertical-align:top; } .s176-auto th { background:#f0fdf4; }',
    '.s176-vs { border:1px solid #e2e8f0; border-radius:12px; padding:8px 10px; margin:8px 0; background:#fcfcfd; } .s176-vs-sum { margin-bottom:6px; font-size:13px; } .s176-vs-wrap { overflow-x:auto; -webkit-overflow-scrolling:touch; }',
    '.s176-vst { width:100%; border-collapse:collapse; font-size:12.5px; table-layout:fixed; } .s176-vst th, .s176-vst td { text-align:left; padding:5px 6px; border-top:1px solid #e2e8f0; vertical-align:top; overflow-wrap:anywhere; } .s176-vst th { background:#f8fafc; font-weight:700; }',
    '.s176-vst th:first-child, .s176-vst td:first-child { width:30%; color:#475569; } .s176-vst tr.is-diff td { background:#fef9c3; } .s176-vst tr.is-diff td:not(:first-child) { font-weight:700; } .s176-vst small { font-weight:700; } .s176-vst tr.is-same small { color:#15803d; } .s176-vst tr.is-diff small { color:#b45309; }',
    '.s176-hi { color:#64748b; font-size:11px; font-weight:400; } .s176-idlink { min-height:36px; min-width:44px; border:1px solid #93c5fd; background:#eff6ff; color:#1d4ed8; border-radius:8px; padding:2px 8px; font-weight:700; cursor:pointer; font-size:12px; margin:3px 0; overflow-wrap:anywhere; text-align:left; } .s176-open { font-size:12px; }',
    '.s176-det { margin-top:6px; } .s176-det table { width:100%; border-collapse:collapse; font-size:12px; background:#fff; } .s176-det td { border-top:1px solid #e2e8f0; padding:4px 6px; vertical-align:top; overflow-wrap:anywhere; } .s176-det td:first-child { color:#64748b; width:38%; }',
    '@media (max-width: 820px) { .s176-cmp, .s176-ch { grid-template-columns:1fr; } .s176-kv { grid-template-columns:96px minmax(0,1fr); } .s176-auto { display:block; overflow-x:auto; } .s176-sum { grid-template-columns:repeat(2,minmax(0,1fr)); } .s176-q { font-size:14px; } }'
  ].join('\n');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rs(n) { var v = Math.round(Number(n) || 0); return (v < 0 ? '−' : '') + '₹' + Math.abs(v).toLocaleString('en-IN'); }
  function signedIn() { return document.body && document.body.getAttribute('data-smyk-auth-state') === 'authenticated'; }
  function isMobile() { return window.matchMedia && window.matchMedia('(max-width: 820px)').matches; }
  function api(method, url, body) {
    return fetch(url, { method: method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j = j || {}; j.httpStatus = r.status; if (j.ok === undefined) j.ok = r.ok; return j; }); })
      .catch(function () { return { ok: false, httpStatus: 0, error: 'Network problem — try again.' }; });
  }
  function injectCss() { if (document.getElementById('s176Css')) return; var st = document.createElement('style'); st.id = 's176Css'; st.textContent = CSS; document.head.appendChild(st); }

  var V = { on: false, known: false, has: false, pending: null, isCmd: false, tried: 0, cat: 'REAL_CONFLICT', tab: '', group: '', offset: 0, data: null, cmp: {} };

  // ------------------------------------------------------------------ pin
  function refreshCount() {
    if (!signedIn() || Date.now() - V.tried < 60000) return;
    V.tried = Date.now();
    api('GET', '/api/v12176/verify/count').then(function (r) {
      if (!r.ok) return;
      V.known = true; V.has = Boolean(r.has); V.pending = r.pending; V.isCmd = Boolean(r.isCmd); pin();
      // v12.1.81 (TKT-2026-1218 / TKT-2026-1216): Verify no longer opens by itself. The count often arrived after the
      // person had already opened another screen, and the panel covered it (URL submitted_forms, screen = Verify, "can't
      // click any button"). The pin and its badge stay; Verify opens only when the pin is tapped.
    });
  }
  function pin() {
    var existing = document.getElementById('s176Pin');
    if (!signedIn() || !V.has) { if (existing) existing.remove(); return; }
    var nav = document.getElementById('smyk700TopNavBar');
    var label = '<span>✅</span><span>Verify</span>' + (V.pending ? '<b data-s176-badge>' + V.pending + '</b>' : '');
    if (existing && (isMobile() ? existing.parentNode === document.body : existing.parentNode === nav)) {
      existing.classList.toggle('is-on', V.on); if (existing.getAttribute('data-n') !== String(V.pending)) { existing.innerHTML = label; existing.setAttribute('data-n', String(V.pending)); } return;
    }
    if (existing) existing.remove();
    var b = document.createElement('button'); b.type = 'button'; b.id = 's176Pin'; b.className = 's176 s176-pin' + (V.on ? ' is-on' : '');
    b.setAttribute('aria-label', 'Verify tab'); b.setAttribute('data-n', String(V.pending)); b.innerHTML = label;
    b.onclick = function () { if (V.on) closeTab(); else openTab(); };
    if (!isMobile() && nav) { var cmd = document.getElementById('s173CmdPin'); nav.insertBefore(b, cmd && cmd.parentNode === nav ? cmd.nextSibling : nav.firstChild); }
    else { b.classList.add('s176-pin--float'); document.body.appendChild(b); }
  }

  // ------------------------------------------------------------------ tab
  function openTab() {
    injectCss();
    var stage = document.getElementById('smyk700AppleOsStage');
    var sheet = !stage || document.documentElement.classList.contains('smyk1214-mobile-mode') || !stage.offsetParent;
    V.on = true; pin();
    var box = document.getElementById('s176Tab'); if (box) box.remove();
    box = document.createElement('section'); box.id = 's176Tab'; box.className = 's176 s176-tab' + (sheet ? ' s176-tab--sheet' : '');
    if (sheet) document.body.appendChild(box);
    else {
      // beside the stage (survives a late re-render of the home screen), starting where the stage started and below the fixed top bar
      var navBottom = topChromeBottom();
      var stageTop = Math.round(stage.getBoundingClientRect().top + (window.scrollY || 0));
      box.style.paddingTop = Math.max(navBottom + 8, stageTop) + 'px';
      box.style.setProperty('--s176-sticky', navBottom + 'px');
      stage.setAttribute('data-s176-hidden', '1'); stage.parentNode.insertBefore(box, stage);
      window.scrollTo(0, 0);
    }
    V.offset = 0; V.cat = V.cat || 'REAL_CONFLICT'; V.cmp = {};
    box.addEventListener('click', onEntryClick);   // v12.1.81: entry IDs on the cards (delegated; cards re-render)
    paint(box);
    var unhook = function (ev) {
      if (ev.target.closest('#s176Tab') || ev.target.closest('#s176Pin')) return;
      if (ev.target.closest('#smyk700TopNavBar button, .smyk700-sidebar button, nav button, [onclick*="navV700"]')) closeTab();
    };
    document.addEventListener('click', unhook, true); V.unhook = unhook;
  }
  // Bottom edge of the fixed / sticky bars at the top of the screen (top nav, page title band…), measured, not assumed.
  function topChromeBottom() {
    var bottom = 0; var x = Math.round(window.innerWidth * 0.6);
    for (var y = 2; y < 260; y += 6) {
      var el = document.elementFromPoint(x, y); var fixed = null;
      for (var p = el; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
        var pos = getComputedStyle(p).position; if (pos === 'fixed' || pos === 'sticky') { fixed = p; break; }
      }
      if (!fixed) { if (y > bottom + 12) break; continue; }
      bottom = Math.max(bottom, Math.round(fixed.getBoundingClientRect().bottom));
    }
    return Math.min(bottom, 240);
  }
  function closeTab() {
    V.on = false;
    var box = document.getElementById('s176Tab'); if (box) box.remove();
    document.querySelectorAll('[data-s176-hidden]').forEach(function (c) { c.removeAttribute('data-s176-hidden'); });
    if (V.unhook) document.removeEventListener('click', V.unhook, true);
    pin();
  }
  // ------------------------------------------------------------------ screen: a few categories, one approve-all each
  var TABS = [['NEW', 'New'], ['DUE', 'Due'], ['EXPENSE', 'Expense'], ['HISAB', 'Hisab'], ['CUSTODIAN', 'Custodian'], ['BANK', 'Bank']];
  function header(r) {
    return '<div class="s176-h"><b>✅ Verify</b><span class="s176-muted">' + esc(r && r.role ? r.role + (r.name ? ' · ' + r.name : '') : '') + '</span><span class="s176-grow"></span>' +
      '<button type="button" class="s176-btn s176-ghost" data-s176-close>✕ Close</button></div>' +
      (r && r.viewAs ? '<div class="s176-warn">👀 View-As: read-only. Sign in as yourself to answer.</div>' : '');
  }
  function catCard(c, r) {
    var btn;
    if (c.weCloseIt) {
      var off = r.settleSwitch !== 'ON';
      btn = r.isCmd && !off ? '<button type="button" class="s176-btn s176-yes" data-s176-settle="' + esc(c.key) + '">✓ ' + esc(c.approveLabel) + '</button>'
        : '<button type="button" class="s176-btn" disabled title="Money changes need the CMD\'s yes">✓ ' + esc(c.approveLabel) + '</button><span class="s176-muted">' + (off ? 'Switched off — needs the CMD\'s yes' : 'CMD decides') + '</span>';
    } else {
      btn = r.viewAs ? '' : '<button type="button" class="s176-btn s176-yes" data-s176-all="" ' + (c.pending ? '' : 'disabled') + '>✓ ' + esc(c.approveLabel) + '</button>';
    }
    var plan = c.changes ? Object.keys(c.changes).map(function (k) { var x = c.changes[k]; return esc(PLAN[k] || k) + ': ' + x.count + ' · ' + rs(x.amountRs); }).join(' · ') : '';
    return '<div class="s176-cat" data-s176-cat="' + esc(c.key) + '">' +
      '<div class="s176-cat-h"><b>' + esc(c.title) + '</b><span class="s176-chip">' + c.count + '</span><span class="s176-amt">' + rs(c.amountRs) + '</span></div>' +
      '<div class="s176-muted">' + esc(c.line) + '</div>' +
      (c.weCloseIt ? '<div class="s176-muted">' + c.settledAlready + ' already in the right state' + (plan ? ' · would change — ' + plan : '') + '</div>' : '<div class="s176-muted">' + c.pending + ' waiting · ' + c.answered + ' answered</div>') +
      '<div class="s176-act">' + btn + '<button type="button" class="s176-btn s176-ghost" data-s176-open="' + esc(c.key) + '">' + (V.cat === c.key ? '▲ Hide' : '▼ Show') + '</button></div>' +
      (V.cat === c.key ? '<div data-s176-body></div>' : '') + '</div>';
  }
  // v12.1.81 (TKT-2026-1216 "don't show what I can't verify"): the groups we close from evidence can only be acted on by
  // the CMD (settle, switched off) — Shankar and the Sub-Admins no longer see those cards with disabled buttons.
  function visibleCats(r) { return ((r && r.categories) || []).filter(function (c) { return (r && r.isCmd) || !c.weCloseIt; }); }
  /** The New · Due · Expense · Hisab · Custodian · Bank tabs that have items (an empty tab is not shown). */
  function tabsHtml(c) {
    var on = TABS.map(function (t) { return [t[0], t[1], ((((c && c.tabs) || []).filter(function (x) { return x.tab === t[0]; })[0]) || {}).count || 0]; }).filter(function (t) { return t[2] > 0; });
    return '<div class="s176-tabs">' + on.map(function (t) {
      return '<button type="button" data-s176-tab="' + t[0] + '" class="' + (V.tab === t[0] ? 'is-on' : '') + '">' + t[1] + ' (' + t[2] + ')</button>';
    }).join('') + (V.tab ? '<button type="button" data-s176-tab="">All</button>' : '') + '</div>';
  }
  var PLAN = { VOID_COPY: 'cancel the copy', RESTORE_HELD: 'show live', RESTORE_KEEPER: 'show the kept one live', MOVE_PAYMENTS_TO_KEEPER: 'move payments to the kept ID', CANCEL_STUDENT_COPY: 'cancel the extra ID' };
  function paint(box) {
    box.innerHTML = header(V.data) + '<div class="s176-muted s176-pad">Loading…</div>'; wire(box);
    api('GET', '/api/v12176/verify/categories').then(function (r) {
      if (!document.body.contains(box)) return;
      if (!r.ok) { box.innerHTML = header(V.data) + '<div class="s176-err s176-pad">' + esc(r.error || 'Verify could not load — try again.') + '</div>'; wire(box); return; }
      V.data = r; V.isCmd = Boolean(r.isCmd);
      var conflict = (r.categories || []).filter(function (c) { return c.key === 'REAL_CONFLICT'; })[0] || { pending: 0 };
      V.pending = conflict.pending; pin();
      box.innerHTML = header(r) +
        '<div class="s176-lead"><b>' + r.total + '</b> items checked. We close <b>' + (r.total - r.forAPerson) + '</b> from evidence; <b>' + conflict.pending + '</b> wait for your Yes / No.</div>' +
        '<div class="s176-muted s176-small">' + esc(r.note || '') + '</div>' +
        '<div data-s176-dec><div class="s176-muted s176-pad">Loading the items that need you…</div></div>' +
        '<h3 class="s176-sec">' + (r.isCmd ? 'All checked items by group' : 'Items for your Yes / No, by tab') + '</h3>' +
        visibleCats(r).map(function (c) { return catCard(c, r); }).join('');
      wire(box);
      var dec = box.querySelector('[data-s176-dec]'); if (dec) paintDecisions(dec);
      var body = box.querySelector('[data-s176-body]'); if (body) paintList(body);
    });
  }
  function wire(box) {
    var c = box.querySelector('[data-s176-close]'); if (c) c.onclick = closeTab;
    box.querySelectorAll('[data-s176-open]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-s176-open'); V.cat = V.cat === k ? '' : k; V.tab = ''; V.group = ''; V.offset = 0; paint(box); }; });
    box.querySelectorAll('[data-s176-all]').forEach(function (b) { b.onclick = function () { approveAll(box, b, '', ''); }; });
    box.querySelectorAll('[data-s176-settle]').forEach(function (b) { b.onclick = function () { settle(box, b, b.getAttribute('data-s176-settle')); }; });
  }
  function paintList(host) {
    var cat = V.cat; var r = V.data || {}; var c = (r.categories || []).filter(function (x) { return x.key === cat; })[0] || {};
    var tabs = cat === 'REAL_CONFLICT' ? tabsHtml(c) : '';
    var groups = cat === 'REAL_CONFLICT' ? (c.groups || []).map(function (g) {
      return '<div class="s176-grp"><div><b>' + esc(g.title) + '</b> · ' + g.count + ' · ' + rs(g.amountRs) + '</div><div class="s176-muted">' + esc(g.line) + '</div>' +
        (g.recommend && !r.viewAs ? '<button type="button" class="s176-btn s176-yes" data-s176-grp="' + esc(g.group) + '">✓ Accept these</button>' : '') +
        '<button type="button" class="s176-btn s176-ghost" data-s176-grpshow="' + esc(g.group) + '">' + (V.group === g.group ? 'All groups' : 'Only these') + '</button></div>';
    }).join('') : '';
    host.innerHTML = tabs + groups + '<div class="s176-muted s176-pad">Loading…</div>';
    var url = '/api/v12176/verify/list?category=' + cat + '&tab=' + (V.tab || '') + '&group=' + (V.group || '') + '&view=' + (cat === 'REAL_CONFLICT' ? 'pending' : 'all') + '&offset=' + V.offset + '&limit=100';
    api('GET', url).then(function (x) {
      if (!x.ok) { host.innerHTML = tabs + groups + '<div class="s176-err s176-pad">' + esc(x.error || 'Could not load.') + '</div>'; return; }
      var list = x.items || [];
      host.innerHTML = tabs + groups + (list.length ? '' : '<div class="s176-pad">🎉 Nothing left here.</div>') + list.map(cardHtml).join('') +
        (x.counts.matched > V.offset + list.length ? '<div class="s176-muted s176-pad">Showing ' + (V.offset + list.length) + ' of ' + x.counts.matched + ' (largest ₹ first)</div>' : '');
      host.querySelectorAll('[data-s176-tab]').forEach(function (b) { b.onclick = function () { V.tab = b.getAttribute('data-s176-tab'); V.offset = 0; paintList(host); }; });
      host.querySelectorAll('[data-s176-grpshow]').forEach(function (b) { b.onclick = function () { var g = b.getAttribute('data-s176-grpshow'); V.group = V.group === g ? '' : g; paintList(host); }; });
      host.querySelectorAll('[data-s176-grp]').forEach(function (b) { b.onclick = function () { approveAll(host.closest('#s176Tab'), b, V.tab, b.getAttribute('data-s176-grp')); }; });
      var byId = {}; list.forEach(function (it) { byId[it.id] = it; });
      host.querySelectorAll('[data-s176-item]').forEach(function (row) {
        var it = byId[row.getAttribute('data-s176-item')];
        row.querySelectorAll('[data-s176-ans]').forEach(function (b) { b.onclick = function () { answer(row, it, b); }; });
        var cmp = row.querySelector('[data-s176-cmp]'); if (cmp) cmp.onclick = function () { toggleCompare(row, it.id, cmp); };
      });
    });
  }
  function cardHtml(it) {
    var yn = function (v) { return v === 'YES' ? 'Yes' : (v === 'NO' ? 'No' : ''); };
    var done = it.answer ? '<div class="s176-done" data-s176-done>✓ Answered ' + yn(it.answer.answer) + (it.answer.by ? ' by ' + esc(it.answer.by) : '') + (it.answer.note ? ' — “' + esc(it.answer.note) + '”' : '') + '</div>' : '<div class="s176-done" data-s176-done hidden></div>';
    var acts = it.canAnswer ? '<div class="s176-act"><button type="button" class="s176-btn s176-yes" data-s176-ans="YES">✓ Yes</button><button type="button" class="s176-btn s176-no" data-s176-ans="NO">✕ No</button>' +
      '<input class="s176-in" maxlength="500" placeholder="Note (optional)" data-s176-note></div><div class="s176-err" data-s176-msg hidden></div>' : '';
    return '<div class="s176-row' + (it.answer ? ' is-done' : '') + '" data-s176-item="' + esc(it.id) + '">' +
      '<div class="s176-meta">' + (it.tabLabel && it.category === 'REAL_CONFLICT' ? '<span class="s176-chip">' + esc(it.tabLabel) + '</span>' : '') + '<span class="s176-muted">' + esc([it.branch, it.student, it.date].filter(Boolean).join(' · ')) + '</span><span class="s176-grow"></span><b>' + rs(it.amountRs) + '</b></div>' +
      '<div class="s176-q">' + esc(it.issue) + '</div>' +
      '<div class="s176-why"><b>Why it matters:</b> ' + esc(it.why) + '<br><b>Impact:</b> ' + esc(it.impact) + '<br><b>We recommend:</b> ' + esc(it.recommendation) + '</div>' +
      compareHtml(it.compare, 'l:' + it.id, 'list') +
      (it.hasTwin ? '<button type="button" class="s176-btn s176-ghost" data-s176-cmp>🔍 See both entries</button><div data-s176-cmpbox hidden></div>' : '') +
      done + acts + '</div>';
  }
  function approveAll(box, btn, tab, group) {
    var c = (V.data && V.data.categories || []).filter(function (x) { return x.key === 'REAL_CONFLICT'; })[0] || {};
    if (!window.confirm('Record our recommended answer for ' + (group ? 'this group' : 'all ' + (c.pending || 0) + ' waiting items') + '? Answers are only recorded; no money changes.')) return;
    btn.disabled = true; var old = btn.textContent; btn.textContent = 'Saving…';
    api('POST', '/api/v12176/verify/approve-all', { category: 'REAL_CONFLICT', tab: tab || '', group: group || '' }).then(function (r) {
      btn.disabled = false; btn.textContent = old;
      if (!r.ok) { window.alert(r.error || 'Could not save — try again.'); return; }
      paint(box);
    });
  }
  function settle(box, btn, cat) {
    if (!window.confirm('Check (dry run) what this would change? Nothing is saved in a dry run.')) return;
    btn.disabled = true;
    api('POST', '/api/v12176/verify/settle', { category: cat, confirm: 'SETTLE VERIFY v12176', dryRun: true }).then(function (r) {
      btn.disabled = false;
      if (!r.ok) { window.alert(r.error || 'Not possible right now.'); return; }
      var n = (r.results || []).filter(function (x) { return x.result === 'WOULD_CHANGE'; }).length;
      window.alert('Dry run: ' + n + ' entries would change. Nothing was saved.');
    });
  }
  // ------------------------------------------------------------------ decisions: one card per item a person decides (CMD 19-Dec)
  var KIND_STATE = { ALREADY: 'Already settled', PREVIEW: 'Would settle (preview)', READY: 'Ready — CMD applies', THIRD_LIVE_COPY: 'Already counted by a third live copy', PLANNED: 'Planned' };
  function paintDecisions(host) {
    api('GET', '/api/v12176/verify/decisions').then(function (r) {
      if (!document.body.contains(host)) return;
      if (!r.ok) { host.innerHTML = '<div class="s176-err s176-pad">' + esc(r.error || 'Could not load the decisions — try again.') + '</div>'; return; }
      var w = r.writes || {};
      V.pending = r.counts.waiting; pin();
      var head = '<h3 class="s176-sec">❓ Needs your Yes / No <span class="s176-chip">' + r.counts.waiting + ' waiting</span></h3>' +
        '<div class="s176-muted s176-small">' + esc(r.note || '') + ' Writes: <b>' + esc(w.settleWrites || 'OFF') + '</b> · automatic twin settle: <b>' + esc(w.autoVerify || 'preview') + '</b></div>';
      var ask = (r.ask || []).map(decisionCard).join('') || '<div class="s176-pad">🎉 Nothing needs your decision.</div>';
      host.innerHTML = head + ask + autoSection(r);
      var byId = {}; (r.ask || []).forEach(function (it) { byId[it.id] = it; });
      host.querySelectorAll('[data-s176-ditem]').forEach(function (row) {
        var it = byId[row.getAttribute('data-s176-ditem')];
        row.querySelectorAll('[data-s176-dec-btn]').forEach(function (b) { b.onclick = function () { decide(row, it, b); }; });
      });
    });
  }
  function kv(rows) { return '<div class="s176-kv">' + rows.filter(function (x) { return x[1] !== '' && x[1] != null; }).map(function (x) { return '<span>' + esc(x[0]) + '</span><span>' + x[1] + '</span>'; }).join('') + '</div>'; }
  function decLabel(d) { return d === 'COUNT' ? 'Yes — count it' : (d === 'DUPLICATE' ? 'No — duplicate' : ''); }
  function decisionCard(it) {
    var w = it.what || {}; var c = it.clash;
    var a = it.answer;
    var done = a ? '<div class="s176-done" data-s176-ddone>✓ ' + (a.legacy ? 'Answered ' + (a.answer === 'YES' ? 'Yes' : 'No') + ' (earlier question)' : esc(decLabel(a.decision))) + (a.by ? ' by ' + esc(a.by) : '') + (a.note ? ' — “' + esc(a.note) + '”' : '') + '</div>' : '<div class="s176-done" data-s176-ddone hidden></div>';
    var acts = it.canDecide ? '<div class="s176-act"><button type="button" class="s176-btn s176-yes" data-s176-dec-btn="COUNT">✓ Yes — count it</button><button type="button" class="s176-btn s176-no" data-s176-dec-btn="DUPLICATE">✕ No — it\'s a duplicate</button>' +
      '<input class="s176-in" maxlength="400" placeholder="Note (optional)" data-s176-dnote></div><div class="s176-muted" data-s176-dmsg hidden></div>' : '';
    return '<div class="s176-dcard' + (a ? ' is-done' : '') + '" data-s176-ditem="' + esc(it.id) + '">' +
      '<div class="s176-meta"><b>' + esc(w.type || 'entry') + ' · ' + esc(w.formId) + '</b><span class="s176-grow"></span><b>' + rs(w.amountRs) + '</b></div>' +
      kv([['Branch', esc(w.branch)], ['Student / expense', esc(w.who)], ['Date', esc(w.date)], ['Now', esc(w.state)], ['Partner / JV', it.partnerJv ? 'Yes (Head Office view)' : '']]) +
      '<div class="s176-why"><b>Why it is doubtful:</b> ' + esc((it.why || []).join('; ') || 'nothing proves it either way') + '.' +
      (c ? '<br><b>Clashes with:</b> ' + esc(c.formId) + ' (' + esc(c.state) + (c.date ? ', ' + esc(c.date) : '') + ', ' + rs(c.amountRs) + ')' + (c.how && c.how.length ? ' — ' + esc(c.how.join('; ')) : '') : '<br><b>Clashes with:</b> no live entry found') + '</div>' +
      compareHtml(it.compare, 'd:' + it.id, 'decide') +
      '<div class="s176-ch"><div class="y"><b>Yes (count it):</b> ' + esc(it.yes) + '</div><div class="n"><b>No (duplicate):</b> ' + esc(it.no) + '</div></div>' +
      '<div><b>We recommend:</b> ' + esc(it.recommendText) + '</div>' + done + acts + '</div>';
  }
  function autoSection(r) {
    var rows = (r.autoVerified || []).map(function (it) {
      var c = it.clash || {};
      return '<tr><td>' + esc(it.what.formId) + '<br><span class="s176-muted">' + esc(it.what.type) + ' · ' + esc(it.what.branch) + '</span></td><td>' + rs(it.what.amountRs) + '<br><span class="s176-muted">' + esc(it.what.date) + '</span></td><td>' + esc(c.formId || '') + ' (' + esc(c.state || '') + ')</td><td>' + esc((c.how || []).join('; ')) + '</td><td>' + esc(KIND_STATE[it.state] || it.state) + '</td></tr>';
    }).concat((r.thirdCopy || []).map(function (it) {
      var c = it.clash || {};
      return '<tr><td>' + esc(it.what.formId) + '<br><span class="s176-muted">' + esc(it.what.type) + ' · ' + esc(it.what.branch) + '</span></td><td>' + rs(it.what.amountRs) + '<br><span class="s176-muted">' + esc(it.what.date) + '</span></td><td>' + esc(c.formId || '') + ' (' + esc(c.state || '') + ')</td><td>' + esc((c.how || []).join('; ')) + '</td><td>' + esc(KIND_STATE[it.state] || it.state) + ' — stays held</td></tr>';
    })).concat((r.settledByAction || []).map(function (it) {
      var au = it.audit || {}; var c = it.clash || {};
      return '<tr><td>' + esc(it.what.formId) + '<br><span class="s176-muted">' + esc(it.what.type) + ' · ' + esc(it.what.branch) + '</span></td><td>' + rs(it.what.amountRs) + '<br><span class="s176-muted">' + esc(it.what.date) + '</span></td><td>' + esc(au.twin || c.formId || '') + '</td><td>' + esc(au.proof || (c.how || []).join('; ')) + '</td><td>Settled — ' + esc(au.reason || 'approved clean-up') + '</td></tr>';
    }));
    var acts = (r.actionsTaken || []).map(function (x) {
      return '<tr><td>' + esc(x.formId) + '</td><td>' + (x.amountRs ? rs(x.amountRs) : '—') + '</td><td>' + esc(x.twin || '—') + '</td><td>' + esc(x.action + (x.to ? ' → ' + x.to : '')) + '<br><span class="s176-muted">' + esc(x.reason) + '</span></td><td>' + esc(String(x.at || '').slice(0, 16).replace('T', ' ')) + '</td></tr>';
    });
    var th = function (last) { return '<tr><th>Entry</th><th>₹ / date</th><th>Twin it matched</th><th>Proof</th><th>' + last + '</th></tr>'; };
    return '<h3 class="s176-sec">✅ Auto-verified / Action taken <span class="s176-chip">' + (r.counts.autoTwins + r.counts.thirdCopy + (r.counts.settledByAction || 0)) + ' + ' + r.counts.actionsTaken + '</span></h3>' +
      '<div class="s176-muted s176-small">Settled by the system from proof (a held copy of a live entry stays out of totals, status only, ₹0 moves). ' + r.counts.provenAlready + ' other proven copies were already out of totals. Read-only here.</div>' +
      (rows.length ? '<table class="s176-auto">' + th('Status') + rows.join('') + '</table>' : '<div class="s176-muted s176-pad">No twins to settle.</div>') +
      (acts.length ? '<div class="s176-muted s176-small"><b>Action taken (audit log):</b></div><table class="s176-auto">' + th('When') + acts.join('') + '</table>' : '<div class="s176-muted s176-small">No settle actions recorded yet.</div>');
  }
  function decide(row, it, btn) {
    var dec = btn.getAttribute('data-s176-dec-btn'); var note = (row.querySelector('[data-s176-dnote]') || {}).value || '';
    var msg = row.querySelector('[data-s176-dmsg]'); if (msg) msg.hidden = true;
    row.querySelectorAll('[data-s176-dec-btn]').forEach(function (b) { b.disabled = true; }); var old = btn.textContent; btn.textContent = 'Saving…';
    api('POST', '/api/v12176/verify/decide', { id: it.id, decision: dec, note: note }).then(function (r) {
      row.querySelectorAll('[data-s176-dec-btn]').forEach(function (b) { b.disabled = false; }); btn.textContent = old;
      if (msg) { msg.hidden = false; msg.className = r.ok ? 's176-muted' : 's176-err'; msg.textContent = r.ok ? (r.message || 'Saved.') : (r.error || 'Could not save — try again.'); }
      if (!r.ok || !r.saved) return;
      var d = row.querySelector('[data-s176-ddone]'); d.hidden = false; d.textContent = '✓ Saved: ' + decLabel(dec) + (note ? ' — “' + note + '”' : '');
      row.classList.add('is-done');
      if (!it.answer) { V.pending = Math.max(0, (V.pending || 1) - 1); pin(); }
      it.answer = { decision: dec, note: note };
    });
  }
  // ------------------------------------------------------------------ v12.1.81: what differs + open the entry
  function idButton(e) {
    if (!e || !e.id) return '';
    var p = (e.open && e.open.primary) || { kind: 'DETAILS', id: e.id, label: 'Full details (read-only)' };
    return '<button type="button" class="s176-idlink" data-s181-open="' + esc(p.kind) + '" data-s181-id="' + esc(p.id) + '" title="' + esc(p.label) + '" aria-label="' + esc(e.id + ': ' + p.label) + '">' + esc(e.id) + (p.kind === 'DETAILS' ? ' ▾' : ' ↗') + '</button>';
  }
  function entryHead(e, title) {
    if (!e) return esc(title) + '<br><span class="s176-muted">none named</span>';
    return esc(title) + '<br>' + idButton(e) + '<br><span class="s176-muted">' + esc(e.type || '') + (e.found === false ? ' · not found' : (e.status ? ' · ' + esc(e.status) : '')) + '</span>';
  }
  function compareHtml(cmp, key, mode) {
    if (!cmp || !cmp.a) return '';
    V.cmp[key] = cmp;
    var a = cmp.a; var b = cmp.b;
    var rows = (cmp.rows || []).map(function (r) {
      var mark = r.same === false ? '✕ differs' : (r.same === true ? '✓ same' : '');
      return '<tr class="' + (r.same === false ? 'is-diff' : (r.same === true ? 'is-same' : '')) + '"><td>' + esc(r.label) + ' <span class="s176-hi">' + esc(r.labelHi || '') + '</span>' + (mark ? '<br><small>' + mark + '</small>' : '') + '</td><td>' + esc(r.a) + '</td><td>' + esc(r.b) + '</td></tr>';
    }).join('');
    var seen = {}; var more = [];
    [a, b].forEach(function (e) {
      ((e && e.open && e.open.more) || []).forEach(function (m) {
        var k = m.kind + '|' + m.id; if (seen[k]) return; seen[k] = 1;
        more.push('<button type="button" class="s176-btn s176-ghost s176-open" data-s181-open="' + esc(m.kind) + '" data-s181-id="' + esc(m.id) + '">' + (m.kind === 'STUDENT' ? '👤 ' : '🧾 ') + esc(m.label) + ' · ' + esc(m.id) + '</button>');
      });
    });
    var eff = mode === 'list' && cmp.effect ? '<div class="s176-ch"><div class="n"><b>If they are the same money:</b> ' + esc(cmp.effect.sameMoney) + '</div><div class="y"><b>If they are two real payments:</b> ' + esc(cmp.effect.twoPayments) + '</div></div>' : '';
    return '<div class="s176-vs" data-s181-cmp="' + esc(key) + '">' +
      '<div class="s176-vs-sum"><b>' + esc(cmp.summaryEn) + '</b>' + (cmp.summaryHi ? '<div class="s176-qhi">' + esc(cmp.summaryHi) + '</div>' : '') + '</div>' +
      '<div class="s176-vs-wrap"><table class="s176-vst"><tr><th>Field</th><th>' + entryHead(a, 'This entry') + '</th><th>' + entryHead(b, 'Other entry') + '</th></tr>' + rows + '</table></div>' +
      eff + (more.length ? '<div class="s176-act">' + more.join('') + '</div>' : '') +
      '<div class="s176-muted s176-small">Tap an entry ID to open it: ↗ opens the portal screen (your usual access), ▾ shows the full entry here, read-only. Yellow = different.</div>' +
      '<div class="s176-det" data-s181-det hidden></div></div>';
  }
  function entryOf(wrap, id) {
    var cmp = wrap && V.cmp[wrap.getAttribute('data-s181-cmp')];
    return cmp ? [cmp.a, cmp.b].filter(function (e) { return e && e.id === id; })[0] : null;
  }
  function showDetails(wrap, id, why) {
    var host = wrap && wrap.querySelector('[data-s181-det]'); if (!host) return;
    if (!host.hidden && host.getAttribute('data-id') === id && !why) { host.hidden = true; return; }
    var e = entryOf(wrap, id);
    var note = why || (e && e.open && e.open.primary && e.open.primary.note) || 'The full entry, read-only.';
    host.innerHTML = '<div class="s176-warn">' + esc(note) + '</div>' + (e ? '<table>' + (e.details || []).map(function (d) { return '<tr><td>' + esc(d[0]) + '</td><td>' + esc(d[1]) + '</td></tr>'; }).join('') + '</table>' : '');
    host.hidden = false; host.setAttribute('data-id', id);
  }
  function toast(msg) {
    try { if (typeof window.showToastV700 === 'function') return window.showToastV700(msg, 'ok'); } catch (_e) { /* fall through */ }
    var t = document.createElement('div'); t.className = 's176 s176-warn'; t.setAttribute('role', 'status'); t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147482300;max-width:92vw;';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4000);
  }
  /** Opens an entry on an existing screen; the screen applies the person's own access. Nothing new is fetched here. */
  function openEntry(kind, id, wrap) {
    var S = window.STATE; var go = null;
    if (kind === 'FORM' || kind === 'RECEIPT') {
      if (typeof window.jumpAndResolveV760 === 'function' || typeof window.navV700 === 'function') {
        go = function () {
          if (S && S.v751) { S.v751.subFormsFilter = Object.assign({}, S.v751.subFormsFilter || {}, { window: 'ALL', formType: 'ALL', branch: 'ALL', q: id, page: 1, mineOnly: false, fromDate: '', toDate: '' }); S.v751.expandedFormId = id; }
          if (S && S.v760) S.v760.subFormsSubTag = 'ALL';
          return typeof window.jumpAndResolveV760 === 'function' ? window.jumpAndResolveV760('STUDENTS', 'SUBMITTED_FORMS', id) : window.navV700('STUDENTS', 'SUBMITTED_FORMS');
        };
      }
    } else if (kind === 'STUDENT') {
      if (typeof window.openStudent360ModalV12144 === 'function') go = function () { return window.openStudent360ModalV12144(id); };
      else if (typeof window.jumpAndResolveV760 === 'function') go = function () { return window.jumpAndResolveV760('STUDENTS', 'DIRECTORY', id); };
    }
    if (!go) return showDetails(wrap, id, 'This screen is not available here, so the entry is shown below, read-only.');
    closeTab();
    try { Promise.resolve(go()).catch(function () { /* the screen shows its own error */ }); } catch (_e) { /* ignore */ }
    toast('Opened ' + id + (kind === 'RECEIPT' ? ' (its 🧾 Receipt button is on the row)' : '') + '. Tap ✅ Verify to come back.');
  }
  function onEntryClick(ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('[data-s181-open]') : null; if (!b) return;
    ev.preventDefault();
    var kind = b.getAttribute('data-s181-open'); var id = b.getAttribute('data-s181-id'); var wrap = b.closest('[data-s181-cmp]');
    if (kind === 'DETAILS') return showDetails(wrap, id);
    openEntry(kind, id, wrap);
  }
  function toggleCompare(row, id, btn) {
    var host = row.querySelector('[data-s176-cmpbox]');
    if (!host.hidden) { host.hidden = true; btn.textContent = '🔍 See both entries'; return; }
    host.hidden = false; host.innerHTML = '<div class="s176-muted">Loading both entries…</div>'; btn.textContent = '▲ Hide';
    api('GET', '/api/v12176/verify/compare?id=' + encodeURIComponent(id)).then(function (r) {
      if (!r.ok) { host.innerHTML = '<div class="s176-err">' + esc(r.error || 'Could not load.') + '</div>'; return; }
      var e = r.entries || []; var a = e[0] || { rows: [] }; var b = e[1] || { rows: [] };
      var bmap = {}; (b.rows || []).forEach(function (x) { bmap[x[0]] = x[1]; });
      var amap = {}; (a.rows || []).forEach(function (x) { amap[x[0]] = x[1]; });
      var fmt = function (k, v) { return typeof v === 'number' && /Amount|Fee|Paid/.test(k) ? rs(v) : esc(v); };
      var tbl = function (ent, other, title) {
        return '<div><h4>' + title + ' · ' + esc(ent.id || '') + '</h4><table>' + (ent.rows || []).map(function (x) {
          var diff = other[x[0]] !== undefined && String(other[x[0]]) !== String(x[1]) && !/Entered at|ID created/.test(x[0]);
          return '<tr class="' + (diff ? 's176-diff' : '') + '"><td>' + esc(x[0]) + '</td><td>' + fmt(x[0], x[1]) + '</td></tr>';
        }).join('') + '</table></div>';
      };
      host.innerHTML = '<div class="s176-cmp">' + tbl(a, bmap, 'This entry') + tbl(b, amap, 'The other entry') + '</div><div class="s176-muted">Yellow = different between the two.</div>';
    });
  }
  function answer(row, it, btn) {
    var ans = btn.getAttribute('data-s176-ans'); var note = (row.querySelector('[data-s176-note]') || {}).value || '';
    var msg = row.querySelector('[data-s176-msg]'); if (msg) msg.hidden = true;
    row.querySelectorAll('[data-s176-ans]').forEach(function (b) { b.disabled = true; }); var old = btn.textContent; btn.textContent = 'Saving…';
    api('POST', '/api/v12176/verify/answer', { id: it.id, answer: ans, note: note }).then(function (r) {
      row.querySelectorAll('[data-s176-ans]').forEach(function (b) { b.disabled = false; }); btn.textContent = old;
      if (!r.ok) { if (msg) { msg.hidden = false; msg.textContent = r.error || 'Could not save — try again.'; } return; }
      var d = row.querySelector('[data-s176-done]'); d.hidden = false; d.textContent = '✓ Saved: ' + (ans === 'YES' ? 'Yes' : 'No') + (note ? ' — “' + note + '”' : '') + ' (recorded only)';
      row.classList.add('is-done');
      if (!it.answer) { V.pending = Math.max(0, (V.pending || 1) - 1); pin(); }
      it.answer = { answer: ans, note: note };
    });
  }

  // ------------------------------------------------------------------ NEW admission: same-day duplicate warning (never blocks)
  var DUP = { last: '' };
  function dupWatch() {
    var mob = document.querySelector('form input[name*="mobile" i]:not([type="hidden"]), form input[id*="mobile" i]:not([type="hidden"]), form input[name*="phone" i]:not([type="hidden"])');
    if (!mob || !mob.offsetParent) return;
    var form = mob.closest('form'); if (!form || !/admission|enrol|new/i.test((form.id || '') + ' ' + (form.className || '') + ' ' + (form.getAttribute('data-form-type') || '') + ' ' + (form.textContent || '').slice(0, 400))) return;
    var digits = String(mob.value || '').replace(/\D/g, '').slice(-10);
    var courseEl = form.querySelector('select[name*="course" i], input[name*="course" i], select[id*="course" i]');
    var course = courseEl ? String(courseEl.value || '') : '';
    var key = digits + '|' + course;
    if (digits.length < 10 || key === DUP.last) return;
    DUP.last = key;
    api('GET', '/api/v12176/admission-dup-check?mobile=' + digits + '&course=' + encodeURIComponent(course)).then(function (r) {
      var old = form.querySelector('[data-s176-dupwarn]'); if (old) old.remove();
      if (!r.ok || !r.matches || !r.matches.length) return;
      injectCss();
      var m = r.matches[0];
      var w = document.createElement('div'); w.className = 's176 s176-warn'; w.setAttribute('data-s176-dupwarn', '1');
      w.innerHTML = '⚠️ <b>Already admitted today?</b> ' + esc(m.student) + ' (' + esc(m.id) + ', ' + esc(m.course) + ', ' + rs(m.paidRs) + ' paid, created ' + esc(m.createdAt) + ') has the same mobile' + (course ? ' and course' : '') +
        '. Agar yeh wahi student hai, naya form mat bhariye — DUE form use kijiye. (This is only a warning; you can still submit.)';
      mob.parentNode.insertBefore(w, mob.nextSibling);
    });
  }

  // ------------------------------------------------------------------ v12.1.81: any route change closes the panel
  // (TKT-2026-1218: it used to close only on top-menu / sidebar clicks, so a route change elsewhere left it covering the
  // new screen). hashchange / popstate, and every window.navV700 call (re-wrapped if another module replaces it).
  function closeOnRoute() { if (V.on) closeTab(); }
  function hookRouteClose() {
    var nav = window.navV700;
    if (typeof nav !== 'function' || nav.__s181CloseVerify) return;
    var wrapped = function () { closeOnRoute(); return nav.apply(this, arguments); };
    // keep the other wrappers' markers (__s167, __v890Wrapped, …) so a module that re-hooks on a timer sees itself and
    // does not wrap again — no endless wrap ping-pong
    try { Object.keys(nav).forEach(function (k) { wrapped[k] = nav[k]; }); } catch (_e) { /* ignore */ }
    wrapped.__s181CloseVerify = true;
    window.navV700 = wrapped;
  }
  if (window.addEventListener) { window.addEventListener('hashchange', closeOnRoute); window.addEventListener('popstate', closeOnRoute); }

  // ------------------------------------------------------------------ loop
  var lastTick = 0;
  function tick() {
    if (!signedIn()) { var p = document.getElementById('s176Pin'); if (p) p.remove(); return; }
    var now = Date.now(); if (now - lastTick < 900) return; lastTick = now;
    injectCss(); refreshCount();
    try { pin(); } catch (_e) { /* ignore */ }
    hookRouteClose();
    if (V.on && !document.getElementById('s176Tab')) { V.on = false; document.querySelectorAll('[data-s176-hidden]').forEach(function (c) { c.removeAttribute('data-s176-hidden'); }); pin(); }
    try { dupWatch(); } catch (_e) { /* ignore */ }
  }
  setInterval(tick, 1000);
  window.SamyakV12176 = { VER: VER, VER181: 'v12.1.81', openTab: openTab, closeTab: closeTab, _state: V, _compareHtml: compareHtml, _onEntryClick: onEntryClick, _visibleCats: visibleCats, _tabsHtml: tabsHtml };
})();
