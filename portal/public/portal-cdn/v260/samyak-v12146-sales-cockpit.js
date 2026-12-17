/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.46 — Unified Sales & Leads Cockpit (Gate 164)
 * Smart Workspace overlay for 🏢 Franchise Leads, 🔥 Student Leads and 🎓 Students:
 *  - 6 Smart View pills with live COUNT(*) badges + 🔒 Only Me (default view 🎯 My Focus, sort 🎯 Smart)
 *  - 50 | 100 | 200 pages with a real "Showing a–b of N", compact 1-line rows, click to expand in place
 *  - collapsible top bar (persisted; auto-collapsed at viewport height ≤ 820 px; auto-compact on scroll)
 *  - 🎯 Focus View (button or Shift+F outside inputs; Esc exits) — Timeline 360° / WhatsApp / Bolna drawers
 *    keep working because they render above the overlay (z-index 99998+)
 *  - Calling Card: temperature pill, speed clock, who talked last, 📞 Call Now, 💬 1-Tap WhatsApp templates,
 *    📅 Fix Visit / Meeting, 📝 Quick Outcome (5 pills + 🎤 Hinglish voice note), Daily Momentum strip
 *  - Pre-Call Context Card (lazy, one lead at a time) + 🔍 Enrich Public Profile (never bulk)
 *  - Source-to-Revenue funnel in a collapsible Top Analytics drawer (never steals Focus View space)
 *  - Settings & Config → Integrations & Automations: enrichment Pause / Resume kill-switch
 * v12.1.56 (Gate 175): the fast 50/page table IS the unified rich table — the separate "Classic view" toggle is
 * gone. Rows follow the universal 2-level standard (window.SamyakRowsV12156): basics + trailing Actions column,
 * row click grows the same box with the 360° view + inline actions (Students included — no Student 360° modal).
 * The classic list remains only as the automatic fallback whenever the v12.1.46 APIs answer 503 or fail.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk12146Sales) return;
  window.__smyk12146Sales = true;

  const LS = { smart: 'smyk12146_smart_on', top: 'smyk12146_topbar', pageSize: 'smyk12146_page_size', onlyMe: 'smyk12146_only_me', lang: 'smyk12146_wa_lang' };
  const KIND_LABEL = { franchise: '🏢 Franchise Leads', retail: '🔥 Student Leads', students: '🎓 Students' };
  const OUTCOME_PILLS = [
    ['INTERESTED', '👍 Interested'],
    ['VISIT_MEETING_FIXED', '📅 Visit / Meeting Fixed'],
    ['CALL_BACK_LATER', '⏰ Call Back Later'],
    ['NOT_REACHABLE', '📵 Not Reachable'],
    ['NOT_INTERESTED', '🚫 Not Interested']
  ];
  const S = {
    meta: null,
    kind: '',
    view: 'MY_FOCUS',
    sort: 'SMART',
    q: '',
    page: 1,
    pageSize: Number(lsGet(LS.pageSize)) || 50,
    onlyMe: lsGet(LS.onlyMe) === '1',
    branch: 'ALL',
    sourceBucket: '',
    data: null,
    expanded: '',
    precall: {},
    analyticsOpen: false,
    range: 'MONTH',
    funnel: null,
    momentum: null,
    focus: false,
    unavailable: {},
    loading: false,
    clockTimer: null
  };

  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (_e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (_e) { /* ignore */ } }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }
  function toast(msg, kind) { if (typeof window.toastV700 === 'function') window.toastV700(msg, kind); else if (typeof window.showToast === 'function') window.showToast(msg); else console.info(msg); }
  async function api(method, url, body) {
    try {
      const r = await fetch(url, {
        method,
        credentials: 'include',
        cache: 'no-store',
        headers: Object.assign({ 'Content-Type': 'application/json' }, window.__smykViewAsEmail ? { 'X-Samyak-User': window.__smykViewAsEmail } : {}),
        body: body ? JSON.stringify(body) : undefined
      });
      let d = null;
      try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: `HTTP ${r.status}` });
    } catch (_e) { return { ok: false, httpStatus: 0, error: 'Network error' }; }
  }
  // v12.1.56: no user-facing classic toggle any more — the smart table is always on (503 fallback stays automatic).
  function smartOn() { return true; }
  if (lsGet(LS.smart) === '0') lsSet(LS.smart, '1');
  function topBarOpen() {
    const v = lsGet(LS.top);
    if (v === 'open') return true;
    if (v === 'closed') return false;
    return window.innerHeight > 820;
  }
  function inInput(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }

  // ------------------------------------------------------------------ CSS ----
  function injectCss() {
    if (document.getElementById('smyk12146Css')) return;
    const st = document.createElement('style');
    st.id = 'smyk12146Css';
    st.textContent = `
#smyk12146Cockpit{font-family:inherit;margin:0 0 12px;border:1px solid #e2e8f0;border-radius:14px;background:var(--card-bg,#fff);box-shadow:0 1px 3px rgba(15,23,42,.06)}
#smyk12146Cockpit .s46-bar{position:sticky;top:0;z-index:5;background:inherit;border-bottom:1px solid #eef2f7;padding:8px 10px;border-radius:14px 14px 0 0}
#smyk12146Cockpit .s46-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#smyk12146Cockpit .s46-pill{border:1px solid #cbd5e1;background:#f8fafc;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
#smyk12146Cockpit .s46-pill.on{background:#0f172a;color:#fff;border-color:#0f172a}
#smyk12146Cockpit .s46-pill .n{display:inline-block;margin-left:5px;background:#e2e8f0;color:#0f172a;border-radius:999px;padding:0 6px;font-size:11px}
#smyk12146Cockpit .s46-pill.on .n{background:#38bdf8;color:#0f172a}
#smyk12146Cockpit .s46-btn{border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:4px 9px;font-size:12px;font-weight:700;cursor:pointer}
#smyk12146Cockpit .s46-btn.big{font-size:14px;padding:10px 12px;border-radius:12px;flex:1 1 150px}
#smyk12146Cockpit .s46-in{border:1px solid #cbd5e1;border-radius:8px;padding:4px 8px;font-size:12.5px;min-width:180px}
#smyk12146Cockpit .s46-sel{border:1px solid #cbd5e1;border-radius:8px;padding:4px 6px;font-size:12px}
#smyk12146Cockpit .s46-mom{display:flex;gap:10px;align-items:center;padding:6px 10px;font-size:12.5px;font-weight:800;background:#f0fdf4;border-bottom:1px solid #dcfce7}
#smyk12146Cockpit .s46-prog{flex:1;height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;min-width:80px}
#smyk12146Cockpit .s46-prog>i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#16a34a)}
#smyk12146Cockpit .s46-list{padding:2px 4px}
#smyk12146Cockpit .s46-r{display:grid;grid-template-columns:70px minmax(140px,1.4fr) minmax(90px,1fr) minmax(90px,.9fr) minmax(90px,.9fr) minmax(130px,1.2fr) 90px 136px;gap:8px;align-items:center;padding:6px 8px;border-bottom:1px solid #f1f5f9;font-size:12.5px;cursor:pointer;white-space:nowrap;overflow:hidden}
#smyk12146Cockpit .s46-r>span{overflow:hidden;text-overflow:ellipsis;min-width:0}
#smyk12146Cockpit .s46-hdr{font-size:11px;font-weight:600;color:#475569;text-transform:none;background:#f8fafc;border-bottom:1px solid #e2e8f0;position:sticky;top:0;z-index:1;cursor:default}
#smyk12146Cockpit .s46-hdr:hover{background:#f8fafc}
#smyk12146Cockpit .s46-qa{display:flex;gap:4px;justify-content:flex-end}
#smyk12146Cockpit .s46-qa>button{padding:3px 7px;font-size:12px;border:1px solid #e2e8f0;border-radius:6px;background:#fff;cursor:pointer}
#smyk12146Cockpit .s46-qa>button:hover{border-color:#1d4ed8;color:#1d4ed8}
#smyk12146Cockpit .s46-r:hover{background:#f8fafc}
#smyk12146Cockpit[data-kind="students"] .s46-r{grid-template-columns:76px minmax(150px,1.4fr) minmax(90px,1fr) minmax(90px,.9fr) minmax(110px,.9fr) minmax(96px,.9fr) 90px 172px}
#smyk12146Cockpit .s46-r.open{box-shadow:inset 0 2px 0 #93c5fd,inset 2px 0 0 #93c5fd,inset -2px 0 0 #93c5fd;border-radius:10px 10px 0 0}
#smyk12146Cockpit .s46-x.smyk156-x{border-bottom:none;margin:0 0 6px}
#smyk12146Cockpit .s46-r.mine{box-shadow:inset 3px 0 0 #2563eb}
#smyk12146Cockpit .s46-r.open{background:#eff6ff}
#smyk12146Cockpit .s46-x{padding:10px 12px;background:#f8fbff;box-shadow:inset 2px 0 0 #93c5fd,inset -2px 0 0 #93c5fd,inset 0 -2px 0 #93c5fd;border-radius:0 0 12px 12px;margin:0 0 6px}
#smyk12146Cockpit .s46-tag{display:inline-block;border-radius:999px;padding:1px 7px;font-size:11px;font-weight:800;background:#f1f5f9}
#smyk12146Cockpit .s46-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px;margin-top:8px}
#smyk12146Cockpit .s46-funnel{display:flex;gap:8px;overflow-x:auto;padding:8px 10px}
#smyk12146Cockpit .s46-fc{min-width:190px;border:1px solid #e2e8f0;border-radius:12px;padding:8px;font-size:12px;cursor:pointer;background:#fff}
#smyk12146Cockpit .s46-fc .bar{height:6px;border-radius:99px;background:#e2e8f0;margin:3px 0;overflow:hidden}
#smyk12146Cockpit .s46-fc .bar>i{display:block;height:100%;background:#6366f1}
#smyk12146Cockpit.compact .s46-mom{display:none}
#smyk12146Cockpit.compact .s46-bar{padding:4px 8px}
#smyk12146Cockpit.s46-focus{position:fixed;inset:0;z-index:9000;margin:0;border-radius:0;overflow:auto;background:#fff}
#smyk12146Cockpit.s46-focus .s46-mom,#smyk12146Cockpit.s46-focus .s46-analytics,#smyk12146Cockpit.s46-focus .s46-hideinfocus{display:none!important}
#smyk12146Cockpit.s46-focus .s46-bar{border-radius:0;padding:4px 8px}
.smyk12146-legacy-hidden{display:none!important}
@media (max-width:760px){#smyk12146Cockpit .s46-r{grid-template-columns:60px 1fr 1fr;}#smyk12146Cockpit .s46-r .s46-wide{display:none}#smyk12146Cockpit .s46-hdr{display:none}}
`;
    document.head.appendChild(st);
  }

  // ------------------------------------------------------------- mounting ----
  // v12.1.53 (Gate 171): the stage keeps one cached .smyk1137-view-panel per visited tab. Look ONLY inside the
  // active panel (never a hidden Leads panel while Students / Partners is open) and let the active tab decide which
  // workspace mounts — so 🎓 Students can never render 🔥 Student Leads, and Partners never shows a leads cockpit.
  function activeRoot(stage) {
    return stage.querySelector(':scope > .smyk1137-view-panel[data-v12111-active="1"]') || stage;
  }
  function findMount() {
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return null;
    const root = activeRoot(stage);
    const tab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    // v12.1.55 (Gate 174): the Franchise Leads Smart Workspace belongs to the "Franchise Leads CRM" sub-tab ONLY.
    // .smyk854-wrap is present on every Franchise sub-tab, so without this guard the cockpit hid Onboarding / Sales
    // Performance / every More ▾ item behind the leads view. On any other sub-tab it unmounts (host.remove()).
    const franSub = () => { const st = window.STATE || {}; return String((st.subTab && st.subTab.FRANCHISE) || st.franchiseSubTab || 'FRANCHISE_LEADS_CRM').toUpperCase(); };
    const fran = () => { if (franSub() !== 'FRANCHISE_LEADS_CRM') return null; const f = root.querySelector('.smyk854-wrap'); return (f && f.parentElement) ? { kind: 'franchise', anchor: f.parentElement, legacy: [f.parentElement] } : null; };
    const retail = () => { const r = root.querySelector('[onclick*="setLeadsFilterV833(\'queue\'"]'); return r ? climb(root, r, 'retail') : null; };
    const students = () => { const s = root.querySelector('#stuSearchQ'); return s ? climb(root, s, 'students') : null; };
    if (tab === 'STUDENTS') return students();
    if (tab === 'LEADS') return retail();
    if (tab === 'FRANCHISE') return fran();
    if (tab) return null; // any other tab: no sales cockpit at all
    return fran() || retail() || students();
  }
  function climb(stage, marker, kind) {
    let a = marker;
    while (a.parentElement && a.parentElement !== stage && a.parentElement.id !== 'smyk700StudentBody') a = a.parentElement;
    if (!a.parentElement) return null;
    const legacy = [];
    for (let n = a; n; n = n.nextElementSibling) if (n.id !== 'smyk12146Cockpit') legacy.push(n);
    return { kind, anchor: a, legacy };
  }
  let mountTimer = null;
  // v12.1.69: the first mount on a list screen runs at once (it used to wait the 180 ms debounce before the list fetch even
  // started); later DOM churn keeps the debounce. mount() is idempotent (same host + data are reused).
  function scheduleMount() {
    clearTimeout(mountTimer);
    let first = false;
    try { first = !document.getElementById('smyk12146Cockpit') && Boolean(findMount()); } catch (_e) { first = false; }
    mountTimer = setTimeout(mount, first ? 0 : 180);
  }
  function mount() {
    injectCss();
    augmentSettingsKillSwitch();
    const m = findMount();
    let host = document.getElementById('smyk12146Cockpit');
    if (!m) {
      if (S.focus) toggleFocus(false);
      if (host) host.remove();
      // v12.1.55: never leave a sub-tab body hidden behind a cockpit that is no longer mounted.
      document.querySelectorAll('#smyk700AppleOsStage .smyk12146-legacy-hidden').forEach((n) => n.classList.remove('smyk12146-legacy-hidden'));
      return;
    }
    if (S.unavailable[m.kind]) return; // 503 → classic view only for this kind
    if (host && host.nextElementSibling === m.anchor && host.getAttribute('data-kind') === m.kind) { applyLegacy(m); return; }
    if (host) host.remove();
    host = document.createElement('div');
    host.id = 'smyk12146Cockpit';
    host.setAttribute('data-kind', m.kind);
    m.anchor.parentElement.insertBefore(host, m.anchor);
    if (S.kind !== m.kind) {
      S.kind = m.kind; S.page = 1; S.expanded = ''; S.data = null; S.view = 'MY_FOCUS'; S.sourceBucket = ''; S.q = ''; S.funnel = null; S.momentum = null;
      S.pendingPanel = ''; S.precall = {}; S.stageFacets = null; S.regQuick = ''; S.regFrom = ''; S.regTo = ''; // v12.1.58: never carry a selected lead / panel across lists
      S.f60 = {}; S.sf60 = {}; S.f60Facets = null; S.f60Open = ''; S.bulk = false; S.bulkSel = {}; S.bulkTo = []; // v12.1.60
      // v12.1.58 (Gate 177): Franchise opens newest-first (created_at DESC) unless this user picked another sort.
      S.sort = m.kind === 'franchise' ? (frPrefs().sort || 'NEWEST') : 'SMART';
      // Same default as the classic queue: HO starts on Brand-Owned for Student Leads; everyone else on their own scope.
      S.branch = (m.kind === 'retail' && S.meta && S.meta.retail && S.meta.retail.canPickBrandScope) ? 'BRAND_OWNED_27' : 'ALL';
    }
    applyLegacy(m);
    render();
    if (!S.data) load();
  }
  function applyLegacy(m) {
    const on = smartOn();
    (m.legacy || []).forEach((n) => n.classList.toggle('smyk12146-legacy-hidden', on));
  }

  // --------------------------------------------------------------- loading ----
  function listUrl() {
    const p = new URLSearchParams({ page: String(S.page), pageSize: String(S.pageSize) });
    if (S.kind === 'students') {
      if (S.q) p.set('q', S.q);
      if (S.branch !== 'ALL') p.set('branch', S.branch);
      if (S.legacyImports) p.set('legacy', '1');
      stuParamsV12160(p);
      return `/api/v12146/students/page?${p}`;
    }
    p.set('view', S.view); p.set('sort', S.sort); p.set('onlyMe', S.onlyMe ? '1' : '0');
    if (S.q) p.set('q', S.q);
    if (S.kind === 'retail' && S.branch !== 'ALL') p.set('branch', S.branch);
    if (S.sourceBucket) p.set('sourceBucket', S.sourceBucket);
    if (S.kind === 'franchise' && frStages().length) p.set('stages', frStages().join(','));
    if (S.kind === 'franchise' && S.regFrom) p.set('createdFrom', S.regFrom);
    if (S.kind === 'franchise' && S.regTo) p.set('createdTo', S.regTo);
    if (S.kind === 'franchise') f60Params(p); // v12.1.60: owners / sources / temps / follow-up / Bolna / city / state / talked-by / calls
    return `/api/v12146/leads/${S.kind}/page?${p}`;
  }
  let loadSeq = 0;
  async function load(opts) {
    const keepScroll = opts && opts.keepScroll ? window.scrollY : null;
    S.loading = true; renderStatus();
    const seq = ++loadSeq;
    const kindAtStart = S.kind;
    const r = await api('GET', listUrl());
    // v12.1.53: a slow Student Leads response must never paint into the Students (or any newer) view.
    if (seq !== loadSeq || kindAtStart !== S.kind) return;
    S.loading = false;
    if (r.httpStatus === 503 || r.httpStatus === 0 || (!r.ok && r.httpStatus >= 500)) {
      S.unavailable[S.kind] = true;
      const host = document.getElementById('smyk12146Cockpit');
      if (host) host.remove();
      document.querySelectorAll('.smyk12146-legacy-hidden').forEach((n) => n.classList.remove('smyk12146-legacy-hidden'));
      return;
    }
    if (!r.ok) { S.data = { error: r.error || `HTTP ${r.httpStatus}` }; render(); return; }
    S.data = r;
    publishNavV12159();
    render();
    try { document.dispatchEvent(new CustomEvent('smyk:v12160:list', { detail: { kind: S.kind, total: Number(r.totalMatched || 0) } })); } catch (_e) { /* old browsers */ }
    if (keepScroll != null) window.scrollTo(0, keepScroll);
    if (opts && opts.expandAt) { const it = (S.data.items || [])[opts.expandAt === 'last' ? (S.data.items.length - 1) : 0]; if (it) { S.expanded = it.leadId; render(); scrollToLead(it.leadId); } }
    if (S.kind === 'franchise' && !S.stageFacets) loadStageFacets();
    if (S.kind !== 'students') loadMomentum();
    if (S.kind === 'franchise' && S.bulk62 === undefined) {
      S.bulk62 = null;
      api('GET', '/api/v12162/status').then((st) => { S.bulk62 = Boolean(st && st.ok && st.bulkReassign && st.bulkReassign.allowed); if (S.bulk62 && S.kind === 'franchise') render(); });
    }
  }
  async function loadMomentum() {
    const r = await api('GET', `/api/v12146/leads/momentum?kind=${S.kind}`);
    if (r.ok) { S.momentum = r; const el = document.querySelector('#smyk12146Cockpit .s46-mom'); if (el) el.outerHTML = momentumHtml(); }
  }
  async function loadFunnel() {
    const r = await api('GET', `/api/v12146/leads/${S.kind}/source-funnel?range=${S.range}${S.kind === 'retail' && S.branch !== 'ALL' ? `&branch=${encodeURIComponent(S.branch)}` : ''}`);
    S.funnel = r.ok ? r : { error: r.error };
    const el = document.querySelector('#smyk12146Cockpit .s46-analytics');
    if (el) el.outerHTML = analyticsHtml();
    bindAnalytics();
  }

  // ---------------------------------------------------------------- render ----
  function momentumHtml() {
    if (S.kind === 'students') return '';
    const m = S.momentum;
    if (!m) return '<div class="s46-mom">⏳ Today’s momentum…</div>';
    return `<div class="s46-mom s62-mom"><span class="s62-mom-t">🚀 ${esc(m.label)}</span><span class="s46-prog" title="${m.calls}/${m.target} calls"><i style="width:${Number(m.progressPct) || 0}%"></i></span><span>${Number(m.progressPct) || 0}%</span></div>`;
  }
  function analyticsHtml() {
    if (S.kind === 'students' || !S.analyticsOpen) return '<div class="s46-analytics" style="display:none"></div>';
    const f = S.funnel;
    const tabs = ['WEEK', 'MONTH', 'ALL'].map((r) => `<button type="button" class="s46-pill ${S.range === r ? 'on' : ''}" data-range="${r}">${r === 'WEEK' ? 'Weekly' : r === 'MONTH' ? 'Monthly' : 'All-Time'}</button>`).join('');
    let body = '<div style="padding:10px;font-size:12px;">Loading Source-to-Revenue…</div>';
    if (f && f.error) body = `<div style="padding:10px;font-size:12px;color:#b91c1c;">${esc(f.error)}</div>`;
    else if (f && f.sources) {
      body = `<div class="s46-funnel">${f.sources.map((s) => `
        <div class="s46-fc" data-bucket="${esc(s.bucket)}" title="Click to drill down into ${esc(s.label)} leads">
          <div style="font-weight:900;">${esc(s.label)} <span style="float:right">${Number(s.total_leads).toLocaleString('en-IN')}</span></div>
          <div>📞 Connected ${s.connect_pct}%</div><div class="bar"><i style="width:${s.connect_pct}%"></i></div>
          <div>🤝 Visit / Meeting ${s.visit_pct}%</div><div class="bar"><i style="width:${s.visit_pct}%;background:#f59e0b"></i></div>
          <div>✅ Converted ${s.conversion_pct}% (${s.converted_count})</div><div class="bar"><i style="width:${Math.min(100, s.conversion_pct * 5)}%;background:#16a34a"></i></div>
          <div>💰 ${f.revenueLinked ? inr(s.revenue_inr) : '—'} · ⚡ ${s.avg_first_response_mins == null ? '—' : `${s.avg_first_response_mins} min`}</div>
          <div style="margin-top:4px;font-weight:800;">${esc(s.diagnosis && s.diagnosis.badge)}</div>
        </div>`).join('')}</div>
        <div style="padding:0 10px 8px;font-size:11px;color:#64748b;">${esc(f.totalLeads)} leads · overall conversion ${esc(f.overallConversionPct)}% · ${esc(f.queryMs)} ms${f.revenueNote ? ` · ${esc(f.revenueNote)}` : ''}</div>`;
    }
    return `<div class="s46-analytics" style="border-bottom:1px solid #eef2f7;"><div class="s46-row" style="padding:6px 10px;"><strong style="font-size:12.5px;">📊 Source-to-Revenue</strong>${tabs}${S.sourceBucket ? `<button type="button" class="s46-btn" data-clear-bucket="1">✕ ${esc(S.sourceBucket)}</button>` : ''}</div>${body}</div>`;
  }
  function viewsHtml() {
    if (S.kind === 'students') return '';
    const views = (S.data && S.data.views) || (S.meta && S.meta.smartViews) || [];
    return views.map((v) => `<button type="button" class="s46-pill ${S.view === v.id ? 'on' : ''}" data-view="${v.id}">${esc(v.label)}${v.count != null ? `<span class="n">${Number(v.count).toLocaleString('en-IN')}</span>` : ''}</button>`).join('')
      + `<button type="button" class="s46-pill ${S.onlyMe ? 'on' : ''}" data-onlyme="1" title="Only leads owned by me">🔒 Only Me</button>`;
  }
  function barHtml() {
    const d = S.data || {};
    const open = topBarOpen() || S.focus;
    const sizes = [50, 100, 200].map((n) => `<option value="${n}" ${S.pageSize === n ? 'selected' : ''}>${n} / page</option>`).join('');
    const sortSel = S.kind === 'students' ? '' : `<select class="s46-sel" data-sort="1" title="Secondary sort (default 🎯 Smart)">${(S.kind === 'franchise' ? [['NEWEST', '🆕 Newest first'], ['SMART', '🎯 Smart — My Leads First'], ['OLDEST', 'Oldest first'], ['NAME_AZ', 'Name A–Z'], ['NAME_ZA', 'Name Z–A'], ['CITY', 'City'], ['STAGE', 'Stage'], ['OWNER', 'Owner'], ['FOLLOWUP_DUE', 'Follow-up due'], ['LATEST_TALKED', 'Recently talked'], ['AI_SCORE', 'AI score']] : [['SMART', '🎯 Smart — My Leads First'], ['NEWEST', 'Newest'], ['FOLLOWUP_DUE', 'Follow-up due'], ['LATEST_TALKED', 'Recently talked'], ['AI_SCORE', 'AI score']]).map(([k, l]) => `<option value="${k}" ${S.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    const canBrand = (S.kind === 'retail' && S.meta && S.meta.retail && S.meta.retail.canPickBrandScope) || (S.kind === 'students' && d.ok && S.meta && S.meta.retail && S.meta.retail.canPickBrandScope);
    // v12.1.59 (TKT-2026-1080): Students → Directory also offers a single-branch filter (scoped server-side).
    const oneBranch = S.kind === 'students' && Array.isArray(S.branchList) && S.branchList.length ? `<optgroup label="Single branch">${S.branchList.map((b) => `<option value="${esc(b)}" ${S.branch === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}</optgroup>` : '';
    if (S.kind === 'students' && !S.branchList && !S.branchListLoading) loadBranchList();
    const brandSel = (canBrand || (S.kind === 'students' && oneBranch)) ? `<select class="s46-sel" data-branch="1" title="Filter by branch">${(canBrand ? [['ALL', '🌐 All Branches'], ['BRAND_OWNED_27', '🏛 Brand-Owned'], ['PARTNER_148', '🤝 Partner Branches']] : [['ALL', '🌐 All my branches']]).map(([k, l]) => `<option value="${k}" ${S.branch === k ? 'selected' : ''}>${l}</option>`).join('')}${oneBranch}</select>` : '';
    const showing = d.showingLabel ? `<span style="font-size:12px;font-weight:800;color:#334155;">${esc(d.showingLabel)}</span>` : '';
    // v12.1.53 (TKT-2026-1023): every ACTIVE record is accounted for — students + older certificate records = total.
    const bk = (S.kind === 'students' && d.buckets && Number(d.buckets.olderCertificateRecords) > 0) ? d.buckets : null;
    const nfmt = (n) => Number(n || 0).toLocaleString('en-IN');
    const bucketNote = bk ? `<span data-v12153-buckets="1" style="font-size:12px;color:#64748B;">${nfmt(bk.students)} students · ${nfmt(bk.olderCertificateRecords)} older certificate records · <strong style="color:#0F172A">${nfmt(bk.total)} total</strong>${bk.activeUniqueStudents != null ? ` · <span title="Unique, not cancelled — the same number Home uses">${nfmt(bk.activeUniqueStudents)} active students</span>` : ''}</span>` : '';
    const line1 = `<div class="s46-row">
        <strong style="font-size:13px;">${KIND_LABEL[S.kind] || ''}</strong>
        ${open ? viewsHtml() : ''}
        <span style="flex:1"></span>
        ${showing}${bucketNote}
        ${S.kind === 'franchise' ? `<button type="button" class="s46-btn s62-addbtn s46-hideinfocus" data-s62-qaopen="1" aria-expanded="${S.qaOpen62 ? 'true' : 'false'}">${S.qaOpen62 ? '✕ Close Add Lead' : '+ Add Franchise Lead'}</button>` : ''}
        <button type="button" class="s46-btn s46-hideinfocus" data-toggle-top="1">${open ? '▲ Hide Top Bar' : '▼ Show Top Bar'}</button>
        <button type="button" class="s46-btn" data-focus="1" title="Shift+F">${S.focus ? '✕ Exit Focus' : '🎯 Focus View'}</button>
      </div>`;
    const line2 = open ? `<div class="s46-row" style="margin-top:6px;">
        ${S.kind === 'franchise' ? '' : `<input class="s46-in" data-q="1" type="search" placeholder="${S.kind === 'students' ? 'Search name / enrolment / mobile' : 'Search name / mobile / city'}" value="${esc(S.q)}" />`}
        ${sortSel}${brandSel}
        <select class="s46-sel" data-pagesize="1">${sizes}</select>
        ${S.kind === 'students' ? `<button type="button" class="s46-btn" data-legacyimports="1" title="Older certificate records imported from PDFs are listed separately">${S.legacyImports ? '✕ Back to Students' : `🗄 Older certificate records${bk ? ' (' + nfmt(bk.olderCertificateRecords) + ')' : ''}`}</button>` : ''}
        ${S.kind !== 'students' ? `<button type="button" class="s46-btn s46-hideinfocus" data-analytics="1">${S.analyticsOpen ? '📊 Hide Analytics' : '📊 Source-to-Revenue'}</button>` : ''}
        ${d.mobileOverride ? '<span class="s46-tag" style="background:#fef3c7">📱 Mobile search: full vault</span>' : ''}
        ${S.kind === 'franchise' && !bulkOn62() && S.data && S.data.rbac && S.data.rbac.canBulkManage ? `<button type="button" class="s46-btn s60-bulkbtn" data-s60-bulk="1" aria-pressed="${S.bulk ? 'true' : 'false'}" title="Tick leads, pick 1–5 BDMs, deal them round-robin (TKT-2026-1084)">☑ Bulk allocate${S.bulk ? ' ✓' : ''}</button>` : ''}
        ${S.kind === 'franchise' ? `<button type="button" class="s46-btn" data-s59-classic="1" aria-pressed="${frPrefs().classic ? 'true' : 'false'}" title="Spacious multi-column classic table (saved for you)" style="${frPrefs().classic ? 'background:#0f172a;color:#fff;border-color:#0f172a;' : ''}">🗂 Classic View${frPrefs().classic ? ' ✓' : ''}</button>` : ''}
      </div>` : '';
    if (S.kind === 'franchise') return `<div class="s46-bar">${line1}${line2}${f60StripHtml()}${quickAddHtmlV12160()}${bulkBarHtmlV12160()}${bulkBar62Html()}</div>`;
    return `<div class="s46-bar">${line1}${line2}${open ? stagePillsHtml() : ''}</div>`;
  }
  // --------------------------------------------------------------------------------------------------------
  // v12.1.58 (Gate 177): Franchise table controls — header-click sort, ⚙ Columns, drag-resize, density.
  // Saved per user in localStorage (key carries the signed-in email). Zero popups: the column picker is an
  // inline strip under the bar.
  // --------------------------------------------------------------------------------------------------------
  // v12.1.62 (Gate 181): 36 px select column (Dev / Komal / Sub-Admins / CMD only) + 156 px uniform 5-slot Actions.
  const FR_COLS = [
    { k: 'sel', label: '', w: 36, fixed: true },
    { k: 'temp', label: 'Temp', w: 64 },
    { k: 'name', label: 'Name', w: 150, sort: ['NAME_AZ', 'NAME_ZA'] },
    { k: 'code', label: 'Lead ID', w: 104, hidden: true },
    { k: 'mobile', label: 'Mobile', w: 104, hidden: true }, // v12.1.60: the number now sits under the Lead Name (copy + call); column optional
    { k: 'city', label: 'City', w: 110, sort: ['CITY'] },
    { k: 'stage', label: 'Stage', w: 120, sort: ['STAGE'] },
    { k: 'owner', label: 'Owner', w: 96, sort: ['OWNER'] },
    { k: 'talked', label: 'Who talked last', w: 130, sort: ['LATEST_TALKED'] },
    { k: 'next', label: 'Next follow-up', w: 104, sort: ['FOLLOWUP_DUE'] },
    { k: 'added', label: 'Added', w: 84, sort: ['NEWEST', 'OLDEST'] },
    { k: 'source', label: 'Source', w: 120, hidden: true },
    { k: 'actions', label: 'Actions', w: 156, fixed: true }
  ];
  function bulkOn62() { return S.kind === 'franchise' && S.bulk62 === true; }
  function sel62() { if (!S.sel62) S.sel62 = {}; return S.sel62; }
  function selIds62() { const m = sel62(); return Object.keys(m).filter((k) => m[k]); }
  function frKey() { const v = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {}; return `smyk12158_fr_table_v1:${String(v.email || 'me').toLowerCase()}`; }
  function frPrefs() { try { return JSON.parse(lsGet(frKey()) || '{}') || {}; } catch (_e) { return {}; } }
  function frSave(patch) { lsSet(frKey(), JSON.stringify(Object.assign(frPrefs(), patch))); }
  function frVisible() {
    const p = frPrefs(); const hid = Array.isArray(p.hidden) ? p.hidden : null; const shown = Array.isArray(p.shown) ? p.shown : [];
    const cols = FR_COLS.filter((c) => c.k !== 'sel' || bulkOn62());
    if (p.classic) return cols; // v12.1.59: Classic View = every column, spacious rows
    return cols.filter((c) => c.fixed || (hid ? !hid.includes(c.k) : !c.hidden) || shown.includes(c.k));
  }
  function frStyle() {
    const p = frPrefs(); const w = p.widths || {};
    // min = saved / default width, then a share of the spare space so the Actions column always ends flush right.
    // v12.1.62: rows used width:max-content, so each row sized itself from its own content and columns zig-zagged.
    // Now every row is exactly the list width (min-width = sum of column minimums), so the fr shares are identical.
    const vis = frVisible();
    const minOf = (c) => (c.fixed ? c.w : Math.max(56, Number(w[c.k]) || c.w));
    const tpl = vis.map((c) => c.fixed ? `${c.w}px` : `minmax(${minOf(c)}px, ${c.k === 'name' ? 1.6 : 1}fr)`).join(' ');
    const minW = vis.reduce((n, c) => n + minOf(c), 0) + 8 * (vis.length - 1) + 16;
    const dens = (p.classic || p.density === 'classic') ? 'padding:9px 10px;font-size:13px;white-space:normal;line-height:1.45;' : p.density === 'compact' ? 'padding:3px 8px;font-size:12px;' : '';
    let el = document.getElementById('smyk12158FrStyle');
    if (!el) { el = document.createElement('style'); el.id = 'smyk12158FrStyle'; document.head.appendChild(el); }
    el.textContent = `#smyk12146Cockpit[data-kind="franchise"] .s46-r{grid-template-columns:${tpl};${dens}width:auto;min-width:${minW}px;box-sizing:border-box}
#smyk12146Cockpit[data-kind="franchise"] .s46-list{overflow-x:auto}
#smyk12146Cockpit[data-kind="franchise"] .s46-r>[data-c]{min-width:0;overflow:hidden;text-overflow:ellipsis;${(p.classic || p.density === 'classic') ? '' : 'white-space:nowrap;'}}
#smyk12146Cockpit[data-kind="franchise"] .s46-r>[data-c="actions"]{overflow:visible}
#smyk12146Cockpit[data-kind="franchise"] .s46-hdr span{position:relative;user-select:none}
#smyk12146Cockpit[data-kind="franchise"] .s46-hdr [data-hsort]{cursor:pointer}
#smyk12146Cockpit[data-kind="franchise"] .s46-hdr [data-hsort]:hover{color:#1d4ed8}
#smyk12146Cockpit .s58-rz{position:absolute;right:-5px;top:-4px;bottom:-4px;width:9px;cursor:col-resize;z-index:2}
#smyk12146Cockpit .s58-rz:hover{background:rgba(37,99,235,.25)}
#smyk12146Cockpit .s58-cols{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:6px 10px;margin:4px 0;border:1px dashed #cbd5e1;border-radius:10px;font-size:12px;background:#f8fafc}
#smyk12146Cockpit .s58-cols label{display:flex;gap:4px;align-items:center;cursor:pointer}
@media (max-width:760px){#smyk12146Cockpit[data-kind="franchise"] .s46-r{grid-template-columns:60px 1fr 1fr 156px;min-width:0}#smyk12146Cockpit[data-kind="franchise"] .s46-r>[data-c]:not([data-c="temp"]):not([data-c="name"]):not([data-c="city"]):not([data-c="actions"]){display:none}}`;
  }
  function frHeaderHtml() {
    frStyle();
    return `<div class="s46-r s46-hdr">${frVisible().map((c) => {
      const active = c.sort && c.sort.includes(S.sort);
      const arrow = active ? (S.sort === c.sort[0] && c.sort.length > 1 ? (c.k === 'added' ? ' ↓' : ' ↑') : (c.sort.length > 1 ? (c.k === 'added' ? ' ↑' : ' ↓') : ' ↓')) : '';
      if (c.k === 'sel') { const items = (S.data && S.data.items) || []; const all = items.length > 0 && items.every((x) => sel62()[x.leadId]); return `<span data-c="sel" class="s62-selc"><input type="checkbox" class="s62-chk" data-s62-selall="1" ${all ? 'checked' : ''} aria-label="Select all leads on this page" title="Select all on this page"></span>`; }
      return `<span data-c="${c.k}" ${c.sort ? `data-hsort="${c.k}" title="Sort by ${esc(c.label)}"` : ''} ${c.k === 'actions' ? 'style="text-align:right"' : ''}>${esc(c.label)}${arrow ? `<b style="color:#1d4ed8">${arrow}</b>` : ''}${c.fixed ? '' : `<i class="s58-rz" data-rz="${c.k}" title="Drag to resize"></i>`}</span>`;
    }).join('')}</div>`;
  }
  function frDate(iso) { if (!iso) return ''; const d = new Date(iso); if (Number.isNaN(d.getTime())) return ''; return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'Asia/Kolkata' }); }
  function frRowHtml(x, who, where, open) {
    const hasMob = /^[6-9]\d{9}$/.test(String(x.mobile10 || ''));
    const cell = {
      sel: `<span class="s62-selc"><input type="checkbox" class="s62-chk" data-s62-sel="${esc(x.leadId)}" ${sel62()[x.leadId] ? 'checked' : ''} aria-label="Select ${esc(x.name)}"></span>`,
      temp: `<span>${S.bulk && !bulkOn62() ? `<input type="checkbox" class="s60-chk" data-s60-sel="${esc(x.leadId)}" ${S.bulkSel && S.bulkSel[x.leadId] ? 'checked' : ''} aria-label="Select lead">` : ''}<span class="s60-temp s60-temp--${esc(String((x.temperature && x.temperature.code) || 'NEW').toLowerCase())}">${esc(x.temperature && x.temperature.pill)}</span></span>`,
      name: `<span class="s60-namecell"><span data-ie="name" title="Click to edit"><strong>${esc(x.name)}</strong></span>${mobLineV12160(x.mobile10)}</span>`,
      mobile: `<span>${x.mobile10 ? `<a href="tel:${esc(x.mobile10)}" data-qa-tel="1" style="color:inherit;text-decoration:none;">${esc(x.mobile10)}</a>` : ''}</span>`,
      code: `<span><code style="font-size:11px">${esc(x.leadId)}</code></span>`,
      city: `<span data-ie="city" title="Click to edit">${esc(where)}</span>`,
      stage: `<span data-ie="stage" class="s62-stagecell" title="${esc(stageLabelV12160(x.stage))}${x.subStage ? ` · ${esc(x.subStage)}` : ''} — click to edit"><span class="s60-stage s60-stage--${stageToneV12160(x.stage, x.subStage)}">${esc(stageLabelV12160(x.stage))}</span>${x.subStage ? `<span class="s62-sub">${esc(x.subStage)}</span>` : ''}</span>`,
      owner: `<span>${ownerChipV12160(who, x.isMine)}</span>`,
      talked: `<span>${esc(x.lastTalkedBadge)}</span>`,
      next: `<span data-ie="next" title="Click to edit">${fuPillV12160(x)}</span>`,
      added: `<span title="${esc(x.createdAt || '')}">${esc(frDate(x.createdAt))}</span>`,
      source: `<span>${esc(x.source || '')}</span>`,
      // v12.1.62: the SAME 5 slots on every row (📞 💬 🤖 ↗ ▾); an unavailable action is dimmed, never omitted.
      actions: `<span class="s46-qa s62-acts"><button type="button" class="s60-act s60-act--call" data-qa-call="${esc(x.leadId)}" ${hasMob ? '' : 'disabled aria-disabled="true"'} title="${hasMob ? 'Call (logged)' : 'No valid mobile'}" aria-label="Call">📞</button><button type="button" class="s60-act s60-act--wa" data-qa-wa="${esc(x.leadId)}" ${hasMob ? '' : 'disabled aria-disabled="true"'} title="${hasMob ? 'WhatsApp template' : 'No valid mobile'}" aria-label="WhatsApp">💬</button><button type="button" class="s60-act s60-act--ai" data-s62-ai="${esc(x.leadId)}" ${hasMob && S.aiOk62 !== false ? '' : 'disabled aria-disabled="true"'} title="${hasMob ? (S.aiOk62 === false ? 'AI calling is not available for your account' : 'AI call (Priya)') : 'No valid mobile'}" aria-label="AI call">🤖</button><a href="/franchise-workspace?lead=${encodeURIComponent(x.leadId)}" target="_blank" rel="noopener" class="s60-act s60-act--tab" data-qa-newtab="1" title="Open full workspace in a new tab" aria-label="Open in new tab">↗</a><button type="button" data-qa-open="${esc(x.leadId)}" class="smyk156-chev s60-act" aria-expanded="${open ? 'true' : 'false'}" title="${open ? 'Collapse' : 'Expand 360° (outcome, follow-up, timeline)'}">${open ? '▴' : '▾'}</button></span>`
    };
    return `<div class="s46-r ${x.isMine ? 'mine' : ''} ${open ? 'open' : ''} ${sel62()[x.leadId] ? 's62-picked' : ''}" data-lead="${esc(x.leadId)}" title="Tier ${x.smartTier}${x.isMine ? ' · mine' : ''}">${frVisible().map((c) => (cell[c.k] || '<span></span>').replace(/^<(span|a)/, `<$1 data-c="${c.k}"`)).join('')}</div>${open ? `<div class="s46-x" data-x="${esc(x.leadId)}">${callingCardHtml(x)}</div>` : ''}`;
  }
  function frToolsHtml() {
    const p = frPrefs(); const vis = frVisible().map((c) => c.k);
    return `<div class="s58-cols" data-s58-cols="1" style="display:${S.frColsOpen ? 'flex' : 'none'}"><b>⚙ Columns:</b>${FR_COLS.filter((c) => !c.fixed).map((c) => `<label><input type="checkbox" data-colk="${c.k}" ${vis.includes(c.k) ? 'checked' : ''}> ${esc(c.label)}</label>`).join('')}
      <span style="margin-left:8px;"><b>Density:</b> ${[['comfortable', 'Comfortable'], ['compact', 'Compact'], ['classic', 'Classic (wrap)']].map(([k, l]) => `<label><input type="radio" name="s58dens" data-dens="${k}" ${(p.density || 'comfortable') === k ? 'checked' : ''}> ${l}</label>`).join(' ')}</span>
      <button type="button" class="s46-btn" data-s58-reset="1">↺ Reset table</button>
      <span data-s58-msync="1" style="margin-left:auto;font-size:12px;"><b>Meritto sync:</b></span></div>`;
  }
  function bindFrTable(host) {
    const bar = host.querySelector('.s46-bar');
    if (bar && !host.querySelector('[data-s58-colbtn]')) {
      const row2 = bar.querySelectorAll('.s46-row')[1] || bar.querySelector('.s46-row');
      if (row2) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 's46-btn'; b.setAttribute('data-s58-colbtn', '1'); b.textContent = '⚙ Columns';
        row2.appendChild(b);
        bar.insertAdjacentHTML('beforeend', frToolsHtml());
        b.addEventListener('click', () => { S.frColsOpen = !S.frColsOpen; const c = host.querySelector('[data-s58-cols]'); if (c) c.style.display = S.frColsOpen ? 'flex' : 'none'; });
        const ms = host.querySelector('[data-s58-msync]'); if (ms) drawMerittoToggleV12158(ms);
      }
    }
    host.querySelectorAll('[data-colk]').forEach((cb) => cb.addEventListener('change', () => {
      const all = FR_COLS.filter((c) => !c.fixed).map((c) => c.k);
      const on = Array.from(host.querySelectorAll('[data-colk]')).filter((i) => i.checked).map((i) => i.getAttribute('data-colk'));
      frSave({ hidden: all.filter((k) => !on.includes(k)), shown: on }); render();
    }));
    host.querySelectorAll('[data-dens]').forEach((r) => r.addEventListener('change', () => { frSave({ density: r.getAttribute('data-dens') }); render(); }));
    host.querySelectorAll('[data-s58-reset]').forEach((b) => b.addEventListener('click', () => { lsSet(frKey(), JSON.stringify({ sort: 'NEWEST' })); S.sort = 'NEWEST'; S.page = 1; load(); }));
    host.querySelectorAll('[data-hsort]').forEach((h) => h.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-rz]')) return;
      const c = FR_COLS.find((z) => z.k === h.getAttribute('data-hsort')); if (!c || !c.sort) return;
      S.sort = c.sort.length > 1 && S.sort === c.sort[0] ? c.sort[1] : c.sort[0];
      S.page = 1; S.expanded = ''; frSave({ sort: S.sort }); load();
    }));
    host.querySelectorAll('[data-rz]').forEach((g) => g.addEventListener('mousedown', (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      const k = g.getAttribute('data-rz'); const cell = g.parentElement; const x0 = ev.clientX; const w0 = cell.getBoundingClientRect().width;
      const move = (e) => { const widths = Object.assign({}, frPrefs().widths || {}); widths[k] = Math.round(Math.max(56, Math.min(600, w0 + e.clientX - x0))); frSave({ widths }); frStyle(); };
      const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
    }));
    host.querySelectorAll('[data-qa-newtab]').forEach((a) => a.addEventListener('click', (ev) => { ev.stopPropagation(); publishNavV12159(); }));
    host.querySelectorAll('[data-qa-tel]').forEach((a) => a.addEventListener('click', (ev) => ev.stopPropagation()));
    host.querySelectorAll('[data-s59-classic]').forEach((b) => b.addEventListener('click', () => { const on = !frPrefs().classic; frSave({ classic: on }); render(); toast(on ? '🗂 Classic View on (saved)' : 'Classic View off', 'success'); }));
    bindStagePills(host);
    bindRegDate(host);
    bindF60(host);
    bindBulk62(host);
    bindRowExtras62(host);
    host.querySelectorAll('[data-ie]').forEach((c) => c.addEventListener('click', (ev) => {
      const row = c.closest('[data-lead]'); if (!row) return;
      ev.stopPropagation();
      const x = ((S.data && S.data.items) || []).find((i) => i.leadId === row.getAttribute('data-lead'));
      if (x) inlineEditCellV12159(c, x);
    }));
  }

  // ------------------------------------------------------------------------------------------------------
  // v12.1.59 (Gate 178): multi-stage filter (R93), Prev/Next (R94), click-to-edit with zero order jump.
  // ------------------------------------------------------------------------------------------------------
  function bindStagePills(root) {
    const box = root.querySelector('[data-s59-stages]');
    if (!box) return;
    box.querySelectorAll('[data-stagepill]').forEach((b) => b.addEventListener('click', () => {
      const st = b.getAttribute('data-stagepill'); const cur = frStages();
      frSave({ stages: cur.includes(st) ? cur.filter((z) => z !== st) : cur.concat([st]) });
      S.page = 1; S.expanded = ''; load();
    }));
    box.querySelectorAll('[data-stageclear]').forEach((b) => b.addEventListener('click', () => { frSave({ stages: [] }); S.page = 1; S.expanded = ''; load(); }));
  }
  async function loadBranchList() {
    S.branchListLoading = true;
    const r = await api('GET', '/api/v12159/students/branches');
    S.branchListLoading = false;
    S.branchList = r.ok ? (r.branches || []) : [];
    if (S.kind === 'students' && S.branchList.length) { const y = window.scrollY; render(); window.scrollTo(0, y); }
  }

  // ------------------------------------------------------------------------------------------------------
  // v12.1.60 (Gate 179): mandatory 4-filter strip (User Registration Date · Lead Stage · Lead Owner / Teams ·
  // Campaign Source) + Smart Filter state (temps / follow-up / Bolna / city / state / talked-by / calls), Franchise
  // B2B Quick-Add, multi-BDM round-robin bulk allocation (TKT-2026-1084), semantic colour pills. All filtering is
  // server-side PostgreSQL inside the same RBAC scope (BDMs: own + unassigned). Zero modals: dropdown panels are
  // inline and never block the page.
  // ------------------------------------------------------------------------------------------------------
  const F60_LIST = ['owners', 'sources', 'sourceBuckets', 'temps', 'followups', 'bolna']; // v12.1.66 R98: sources = 12 named lead sources
  const F60_TEXT = ['city', 'state', 'lastTalkedBy', 'callMin', 'callMax'];
  const STU_LIST = ['statuses'];
  const STU_TEXT = ['course', 'dueMin', 'dueMax', 'admFrom', 'admTo'];
  function f60() { if (!S.f60) S.f60 = {}; return S.f60; }
  function filled(v) { return v !== undefined && v !== null && String(v) !== ''; }
  function f60Params(p) {
    const f = f60();
    F60_LIST.forEach((k) => { if (Array.isArray(f[k]) && f[k].length) p.set(k, f[k].join(',')); });
    F60_TEXT.forEach((k) => { if (filled(f[k])) p.set(k, String(f[k])); });
  }
  function stuParamsV12160(p) {
    const f = S.sf60 || {};
    STU_LIST.forEach((k) => { if (Array.isArray(f[k]) && f[k].length) p.set(k, f[k].join(',')); });
    STU_TEXT.forEach((k) => { if (filled(f[k])) p.set(k, String(f[k])); });
  }
  function f60ActiveCount() {
    const f = f60(); let n = 0;
    if (frStages().length) n++;
    if (S.regFrom || S.regTo) n++;
    F60_LIST.forEach((k) => { if (Array.isArray(f[k]) && f[k].length) n++; });
    F60_TEXT.forEach((k) => { if (filled(f[k])) n++; });
    return n;
  }
  const STAGE_LABEL_V12160 = { HighInterest: 'High Intent', Never: 'Not Interested', DealDone: 'Deal Done', NumberIssue: 'Number Issue', NotPicked: 'Not Picked' };
  function stageLabelV12160(st) { return STAGE_LABEL_V12160[st] || st || '—'; }
  function stageToneV12160(st, sub) {
    const s = String(st || ''); const z = String(sub || '');
    if (/^highinterest$|high ?intent/i.test(s)) return 'high';
    if (/deal ?done|convert/i.test(s)) return 'won';
    if (/^never$|not ?interest|numberissue|misrout|junk|lost/i.test(s)) return 'no';
    if (/interest|good lead|zoom|visit|meeting/i.test(s) || /zoom|visit|meeting/i.test(z)) return 'warm';
    if (/untouch|^new$/i.test(s)) return 'new';
    if (/average|later|callback|notpicked/i.test(s)) return 'later';
    return 'neutral';
  }
  function stuToneV12160(st) {
    const s = String(st || '').toUpperCase();
    if (s === 'ACTIVE') return 'active';
    if (/CANCEL|DROP|LEFT|REFUND/.test(s)) return 'cancel';
    if (/COMPLET|PASS|CERT/.test(s)) return 'done';
    return 'neutral';
  }
  function ownerToneV12160(name) { let h = 0; const s = String(name || ''); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 8; }
  function initialsV12160(name) { const p = String(name || '').replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/).filter(Boolean); return ((p[0] || '?')[0] + ((p[1] || '')[0] || '')).toUpperCase(); }
  function ownerChipV12160(who, mine) {
    const nm = String(who || '').trim();
    if (!nm || /^unassigned$/i.test(nm)) return '<span class="s60-own s60-own--un" title="No owner yet">🟧 Unassigned</span>';
    return `<span class="s60-own s60-own--c${ownerToneV12160(nm)}" title="${esc(nm)}${mine ? ' (you)' : ''}"><i>${esc(initialsV12160(nm))}</i>${mine ? '⭐ ' : ''}${esc(nm)}</span>`;
  }
  function fmtMobV12160(m) { const d = String(m || '').replace(/\D/g, ''); return d.length === 10 ? `${d.slice(0, 5)} ${d.slice(5)}` : String(m || ''); }
  function mobLineV12160(m) {
    const d = String(m || '').replace(/\D/g, '');
    if (d.length !== 10) return '';
    return `<span class="s60-mob"><a href="tel:+91${d}" data-qa-tel="1" title="Call ${fmtMobV12160(d)}">📞 ${fmtMobV12160(d)}</a><button type="button" class="s60-copy" data-s60-copy="${d}" title="Copy mobile number" aria-label="Copy mobile number">⧉</button></span>`;
  }
  function fuPillV12160(x) {
    const st = String(x.fuStatus || '').toUpperCase();
    const when = x.nextFollowUp ? esc(String(x.nextFollowUp).slice(0, 16)) : '';
    if (st === 'OVERDUE') return `<span class="s60-fu s60-fu--over" title="Follow-up overdue">⏰ Overdue · ${when}</span>`;
    if (st === 'TODAY') return `<span class="s60-fu s60-fu--today" title="Follow-up due today">📅 Today${when.length > 10 ? ` · ${when.slice(11)}` : ''}</span>`;
    if (st === 'UPCOMING') return `<span class="s60-fu s60-fu--next">📅 ${when}</span>`;
    if (st === 'NOT_CONTACTED' || (!x.nextFollowUp && /^🆕/.test(String(x.lastTalkedBadge || '')))) return '<span class="s60-fu s60-fu--nc">🆕 Not contacted</span>';
    return x.nextFollowUp ? `<span class="s60-fu s60-fu--next">📅 ${when}</span>` : '<span style="color:#94a3b8">＋</span>';
  }
  function paidBarV12160(paid, total) {
    const p = Number(paid || 0); const t = Number(total || 0);
    const pct = t > 0 ? Math.max(0, Math.min(100, Math.round((p / t) * 100))) : (p > 0 ? 100 : 0);
    return `<span class="s60-paid" title="${pct}% paid"><span class="s60-paid-t">${inr(p)} / ${inr(t)}</span><span class="s60-bar"><i style="width:${pct}%"></i></span></span>`;
  }
  function dueBadgeV12160(due, admYmd) {
    const d = Number(due || 0);
    if (!(d > 0)) return '<span class="s60-due s60-due--ok">Due ₹0</span>';
    const ageDays = admYmd ? Math.floor((Date.now() - Date.parse(`${admYmd}T00:00:00+05:30`)) / 86400000) : 0;
    return `<span class="s60-due ${ageDays > 60 ? 's60-due--old' : 's60-due--new'}" title="${ageDays > 60 ? 'Due for over 60 days' : 'Recent due'}">Due ${inr(d)}</span>`;
  }
  const FU_LABEL_V12160 = { OVERDUE: '⏰ Overdue', TODAY: '📅 Today', UPCOMING: '🗓 Upcoming', NOT_CONTACTED: '🆕 Not contacted', NONE: '— No follow-up' };
  function ddHtmlV12160(key, label, valueLabel, n, body) {
    const open = S.f60Open === key;
    return `<div class="s60-fl s60-dd ${n ? 'on' : ''}" data-s60-dd="${key}"><span class="s60-lbl">${esc(label)}</span>
      <button type="button" class="s60-ddbtn" data-s60-ddbtn="${key}" aria-expanded="${open ? 'true' : 'false'}">${esc(valueLabel)}${n ? ` <b class="s60-n">${n}</b>` : ''} <span aria-hidden="true">▾</span></button>
      <div class="s60-panel" data-s60-panel="${key}" ${open ? '' : 'hidden'}><div class="s66-ph"><b>${esc(label)}</b><button type="button" class="s66-x" data-s60-x="1" aria-label="Close ${esc(label)}">✕</button></div>${body}</div></div>`;
  }
  function chkListV12160(key, rows, labelOf, single) {
    const cur = (f60()[key] || []);
    if (!rows || !rows.length) return '<div class="s60-empty">Loading…</div>';
    return rows.filter((r) => r.value).map((r) => `<label class="s60-opt"><input type="${single ? 'radio' : 'checkbox'}" name="s60-${key}" data-s60-chk="${key}" value="${esc(r.value)}" ${cur.includes(r.value) ? 'checked' : ''}> <span>${esc(labelOf ? labelOf(r) : (r.label || r.value))}</span><b>${Number(r.count || 0).toLocaleString('en-IN')}</b></label>`).join('')
      + (cur.length ? `<button type="button" class="s46-btn" data-s60-clr="${key}">✕ Clear</button>` : '');
  }
  function f60StripHtml() {
    if (S.kind !== 'franchise') return '';
    const F = S.f60Facets || {};
    const f = f60();
    const sel = frStages();
    const stageVal = sel.length ? (sel.length === 1 ? stageLabelV12160(sel[0]) : `${sel.length} stages`) : 'All stages';
    const own = f.owners || []; const named66 = Array.isArray(F.sources) && F.sources.length > 0; const src = (named66 ? f.sources : f.sourceBuckets) || [];
    const ownLabel = (r) => r.label || (r.value === '__UNASSIGNED__' ? '🟧 Unassigned' : r.value);
    const ownVal = own.length ? (own.length === 1 ? ownLabel({ value: own[0] }) : `${own.length} owners`) : (S.data && S.data.rbac && S.data.rbac.canViewAllOwners === false ? 'Mine + Unassigned' : 'All owners');
    const srcRows = named66 ? F.sources : (F.sourceBuckets || []);
    const srcVal = src.length ? (src.length === 1 ? ((srcRows.find((r) => r.value === src[0]) || {}).label || src[0]) : `${src.length} sources`) : 'All sources';
    const n = f60ActiveCount();
    return `<div class="s60-strip" data-s60-strip="1" role="group" aria-label="Franchise filters">
      ${regDateHtml()}
      ${ddHtmlV12160('stage', 'Lead Stage', stageVal, sel.length, stagePillsHtml())}
      ${ddHtmlV12160('owner', 'Lead Owner / Teams', ownVal, own.length, chkListV12160('owners', F.owners, ownLabel, !(S.f60Rbac && S.f60Rbac.canMultiOwner)))}
      ${ddHtmlV12160('source', named66 ? 'Lead Source' : 'Campaign Source', srcVal, src.length, chkListV12160(named66 ? 'sources' : 'sourceBuckets', srcRows))}
      <span class="s62-search"><input class="s46-in" data-q="1" type="search" aria-label="Search franchise leads" placeholder="🔍 Search name / mobile / email / city / FB2B / Meritto ID" value="${esc(S.q)}" /></span>
      ${n ? `<span class="s60-count" title="Active filters">${n} filter${n === 1 ? '' : 's'}</span><button type="button" class="s60-clearall" data-s60-clearall="1">✕ Clear</button>` : ''}
      <span class="s60-sp"></span>
    </div>`;
  }
  function applyF60() { S.page = 1; S.expanded = ''; load(); }
  function bindF60(host) {
    const strip = host.querySelector('[data-s60-strip]');
    if (strip) {
      strip.querySelectorAll('[data-s60-ddbtn]').forEach((b) => b.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const k = b.getAttribute('data-s60-ddbtn');
        S.f60Open = S.f60Open === k ? '' : k;
        strip.querySelectorAll('[data-s60-panel]').forEach((p) => { p.hidden = p.getAttribute('data-s60-panel') !== S.f60Open; });
        strip.querySelectorAll('[data-s60-ddbtn]').forEach((x) => x.setAttribute('aria-expanded', x.getAttribute('data-s60-ddbtn') === S.f60Open ? 'true' : 'false'));
      }));
      strip.querySelectorAll('[data-s60-panel]').forEach((p) => p.addEventListener('click', (ev) => ev.stopPropagation()));
      strip.querySelectorAll('[data-s60-x]').forEach((x) => x.addEventListener('click', (ev) => {
        ev.stopPropagation(); S.f60Open = '';
        strip.querySelectorAll('[data-s60-panel]').forEach((p) => { p.hidden = true; });
        strip.querySelectorAll('[data-s60-ddbtn]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
      }));
      strip.querySelectorAll('[data-s60-chk]').forEach((c) => c.addEventListener('change', () => {
        const k = c.getAttribute('data-s60-chk');
        const vals = Array.from(strip.querySelectorAll(`[data-s60-chk="${k}"]`)).filter((i) => i.checked).map((i) => i.value);
        f60()[k] = vals; applyF60();
      }));
      strip.querySelectorAll('[data-s60-clr]').forEach((b) => b.addEventListener('click', () => { f60()[b.getAttribute('data-s60-clr')] = []; applyF60(); }));
      strip.querySelectorAll('[data-s60-clearall]').forEach((b) => b.addEventListener('click', () => {
        S.f60 = {}; S.regQuick = ''; S.regFrom = ''; S.regTo = ''; S.f60Open = ''; frSave({ stages: [] }); applyF60();
        document.dispatchEvent(new CustomEvent('smyk:v12160:filters', { detail: { module: 'franchise', cleared: true } }));
      }));
    }
    if (!window.__smyk160DocClose) {
      window.__smyk160DocClose = true;
      document.addEventListener('click', () => {
        if (!S.f60Open) return;
        S.f60Open = '';
        document.querySelectorAll('#smyk12146Cockpit [data-s60-panel]').forEach((p) => { p.hidden = true; });
      });
    }
    host.querySelectorAll('[data-s60-copy]').forEach((b) => b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      const v = b.getAttribute('data-s60-copy');
      try { await navigator.clipboard.writeText(v); b.textContent = '✓'; } catch (_e) { b.textContent = '!'; }
      setTimeout(() => { b.textContent = '⧉'; }, 1400);
    }));
    bindQuickAddV12160(host);
    bindBulkV12160(host);
  }

  // Franchise B2B Quick-Add (replaces the Student walk-in strip on Franchise; hidden in Focus View).
  // v12.1.62 (TKT-2026-1092): Dev's source list first, then the general channels.
  const QA_SOURCES_V12160 = [['AshokFBLeads', 'AshokFBLeads'], ['FB Ads', 'FB Ads'], ['FI Expo', 'FI Expo'], ['FI Expo DL 2026', 'FI Expo DL 2026'], ['FSE', 'FSE'], ['FA Data', 'FA Data'], ['Franchise Apply', 'Franchise Apply'], ['Rocking Events', 'Rocking Events'], ['Investor Self', 'Investor Self'], ['LinkedIn', 'LinkedIn'], ['Self Generate', 'Self Generate'], ['Franchise Circle', 'Franchise Circle'], ['Franchise Discovery', 'Franchise Discovery'],
    ['Meta Ads', 'Meta Ads'], ['Google Ads', 'Google Ads'], ['Website', 'Website'], ['Reference', 'Reference'], ['Walk-In', 'Walk-In'], ['Justdial / Portals', 'Justdial / Portals'], ['Telecalling', 'Telecalling']];
  const QA_STAGES_V12162 = [['Untouched', 'New'], ['HighInterest', 'High Interest'], ['Interested', 'Interested'], ['Good Lead', 'Good Lead'], ['Average', 'Average'], ['Later', 'Later'], ['DealDone', 'Deal Done'], ['Never', 'Never']];
  const QA_OWNERS_V12162 = [['', 'Me'], ['Unassigned', 'Unassigned'], ['Dev Rathore', 'Dev Rathore'], ['Gautam Jain', 'Gautam Jain'], ['Komal Rathore', 'Komal Kanwar'], ['Shilpa Goyal', 'Shilpa Goyal'], ['Karan Singh', 'Karan Singh']];
  function quickAddHtmlV12160() {
    if (S.kind !== 'franchise') return '';
    const st = S.qa60 || {};
    if (!S.qaOpen62) return '';
    const canOwner = Boolean(S.data && S.data.rbac && S.data.rbac.canBulkManage);
    return `<form class="s60-qa s46-hideinfocus" data-s60-qa="1" autocomplete="off" novalidate>
      <span class="s60-qa-t">➕ New lead</span>
      <input class="s60-in" name="name" placeholder="Prospect Name *" maxlength="80" value="${esc(st.name || '')}" aria-label="Prospect name">
      <input class="s60-in s60-in--mob" name="mobile" placeholder="10-Digit Mobile *" inputmode="numeric" maxlength="10" value="${esc(st.mobile || '')}" aria-label="10-digit mobile">
      <input class="s60-in" name="where" placeholder="City, State" maxlength="80" value="${esc(st.where || '')}" aria-label="City, State">
      <select class="s60-in s60-in--src" name="source" aria-label="Source">${QA_SOURCES_V12160.map(([v, l]) => `<option value="${esc(v)}" ${st.source === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      <select class="s60-in s60-in--src" name="stage" aria-label="Stage">${QA_STAGES_V12162.map(([v, l]) => `<option value="${esc(v)}" ${st.stage === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
      ${canOwner ? `<select class="s60-in s60-in--src" name="owner" aria-label="Lead owner">${QA_OWNERS_V12162.map(([v, l]) => `<option value="${esc(v)}" ${st.owner === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : ''}
      <button type="submit" class="s60-qa-go" ${st.saving ? 'disabled' : ''}>${st.saving ? '⏳ Saving…' : 'Save lead'}</button>
      <button type="button" class="s46-btn" data-s62-qaclose="1" title="Close">✕</button>
      <span class="s60-qa-msg ${st.err ? 'err' : ''}" data-s60-qamsg="1" role="status">${esc(st.msg || '')}</span>
    </form>`;
  }
  function bindQuickAddV12160(host) {
    const fm = host.querySelector('[data-s60-qa]');
    if (!fm) return;
    const fld = (n) => fm.querySelector(`[name="${n}"]`); // never fm.name — that is the <form>'s own name attribute
    fm.addEventListener('input', () => { S.qa60 = Object.assign(S.qa60 || {}, { name: fld('name').value, mobile: fld('mobile').value, where: fld('where').value, source: fld('source').value, stage: fld('stage') ? fld('stage').value : '', owner: fld('owner') ? fld('owner').value : '' }); });
    fm.addEventListener('change', () => fm.dispatchEvent(new Event('input')));
    const qc = fm.querySelector('[data-s62-qaclose]'); if (qc) qc.addEventListener('click', () => { S.qaOpen62 = false; render(); });
    fm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const name = fld('name').value.trim(); const mob = fld('mobile').value.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
      const [city, state] = fld('where').value.split(',').map((z) => z.trim());
      const msg = fm.querySelector('[data-s60-qamsg]');
      const fail = (t) => { S.qa60 = Object.assign(S.qa60 || {}, { msg: t, err: true }); msg.textContent = t; msg.classList.add('err'); };
      if (name.length < 2) return fail('Enter the prospect name.');
      if (!/^[6-9]\d{9}$/.test(mob)) return fail('Enter a valid 10-digit Indian mobile.');
      S.qa60 = { name, mobile: mob, where: fld('where').value, source: fld('source').value, saving: true, msg: '' };
      const btn = fm.querySelector('.s60-qa-go'); btn.disabled = true; btn.textContent = '⏳ Saving…'; msg.textContent = ''; msg.classList.remove('err');
      const ownerSel = fld('owner') ? fld('owner').value : '';
      const r = await api('POST', '/api/v854/franchise-leads/create', Object.assign({ investorName: name, mobile: mob, city: city || '', state: state || '', source: fld('source').value, stage: fld('stage') ? fld('stage').value : 'Untouched' }, ownerSel ? { ownerName: ownerSel } : {}));
      if (!r.ok) { S.qa60.saving = false; btn.disabled = false; btn.textContent = 'Save lead'; return fail(r.error || `Could not add (HTTP ${r.httpStatus}).`); }
      const id = (r.lead && r.lead.leadId) || '';
      S.qa60 = { source: fld('source').value, stage: fld('stage') ? fld('stage').value : '', owner: ownerSel, msg: r.deduplicated ? `✓ Already in CRM — re-enquiry merged into ${id}` : `✓ Added ${id}`, err: false };
      S.q = ''; S.page = 1; S.stageFacets = null; load();
    });
  }

  // TKT-2026-1084: tick leads → pick 1–5 BDMs → round-robin across exactly those BDMs (managers only).
  function bulkBarHtmlV12160() {
    if (S.kind !== 'franchise' || !S.bulk) return '';
    const sel = Object.keys(S.bulkSel || {}).filter((k) => S.bulkSel[k]);
    const roster = (S.f60Roster && S.f60Roster.length) ? S.f60Roster : ['Dev', 'Komal', 'Karan', 'Gautam', 'Shilpa'];
    const to = S.bulkTo || [];
    return `<div class="s60-bulk" data-s60-bulkbar="1">
      <b>${sel.length} lead${sel.length === 1 ? '' : 's'} selected</b>
      <button type="button" class="s46-btn" data-s60-selpage="1">☑ Select this page</button>
      ${sel.length ? '<button type="button" class="s46-btn" data-s60-selnone="1">✕ Clear selection</button>' : ''}
      <span class="s60-bulk-l">Deal round-robin to:</span>
      ${roster.map((nm) => `<button type="button" class="s60-own s60-own--c${ownerToneV12160(nm)} s60-pick ${to.includes(nm) ? 'on' : ''}" data-s60-to="${esc(nm)}" aria-pressed="${to.includes(nm) ? 'true' : 'false'}"><i>${esc(initialsV12160(nm))}</i>${esc(nm)}${to.includes(nm) ? ' ✓' : ''}</button>`).join('')}
      <button type="button" class="s60-qa-go" data-s60-rr="1" ${sel.length && to.length ? '' : 'disabled'}>⚖ Assign ${sel.length || 0} across ${to.length || 0} BDM${to.length === 1 ? '' : 's'}</button>
      <span class="s60-qa-msg ${S.bulkErr ? 'err' : ''}" role="status">${esc(S.bulkMsg || '')}</span>
    </div>`;
  }
  function bindBulkV12160(host) {
    host.querySelectorAll('[data-s60-bulk]').forEach((b) => b.addEventListener('click', () => { S.bulk = !S.bulk; S.bulkMsg = ''; if (!S.bulk) S.bulkSel = {}; render(); }));
    if (!S.bulk) return;
    host.querySelectorAll('[data-s60-sel]').forEach((c) => {
      c.addEventListener('click', (ev) => ev.stopPropagation());
      c.addEventListener('change', () => { S.bulkSel = S.bulkSel || {}; S.bulkSel[c.getAttribute('data-s60-sel')] = c.checked; const y = window.scrollY; render(); window.scrollTo(0, y); });
    });
    host.querySelectorAll('[data-s60-selpage]').forEach((b) => b.addEventListener('click', () => { S.bulkSel = S.bulkSel || {}; ((S.data && S.data.items) || []).forEach((x) => { S.bulkSel[x.leadId] = true; }); render(); }));
    host.querySelectorAll('[data-s60-selnone]').forEach((b) => b.addEventListener('click', () => { S.bulkSel = {}; render(); }));
    host.querySelectorAll('[data-s60-to]').forEach((b) => b.addEventListener('click', () => {
      const nm = b.getAttribute('data-s60-to'); const to = S.bulkTo || [];
      S.bulkTo = to.includes(nm) ? to.filter((z) => z !== nm) : to.concat([nm]); render();
    }));
    host.querySelectorAll('[data-s60-rr]').forEach((b) => b.addEventListener('click', async () => {
      const ids = Object.keys(S.bulkSel || {}).filter((k) => S.bulkSel[k]);
      if (!ids.length || !(S.bulkTo || []).length) return;
      b.disabled = true; b.textContent = '⏳ Assigning…';
      const r = await api('POST', '/api/v854/franchise-leads/bulk-action', { action: 'BULK_REASSIGN_OWNER', leadIds: ids, toOwners: S.bulkTo });
      if (!r.ok) { S.bulkErr = true; S.bulkMsg = r.error || `Bulk assign failed (HTTP ${r.httpStatus}).`; render(); return; }
      const dist = Object.entries(r.distribution || {}).map(([k, v]) => `${k.replace(/^JP\s*-\s*/i, '')} ${v}`).join(' · ');
      S.bulkErr = false; S.bulkMsg = `✓ Assigned ${r.updatedCount} lead${r.updatedCount === 1 ? '' : 's'} — ${dist}`; S.bulkSel = {}; S.stageFacets = null; load({ keepScroll: true });
    }));
  }

  // ------------------------------------------------------------------------------------------------------
  // v12.1.62 (Gate 181): Franchise Bulk Select & Reassign — Dev, Komal, Sub-Admins & CMD (server: 403 for everyone
  // else). 36 px checkbox column + Select 25 / 50 / All matching filter; inline bar with two modes:
  //   • Assign all selected to 1 owner (Dev / Komal / Karan / Gautam / Shilpa / Unassigned)
  //   • Round-robin across 2–5 ticked BDMs.
  // Apply updates PostgreSQL atomically, the rows change in place (zero row jump), selection clears.
  // ------------------------------------------------------------------------------------------------------
  const OWNERS62 = ['Dev', 'Komal', 'Karan', 'Gautam', 'Shilpa'];
  function bulkBar62Html() {
    if (!bulkOn62()) return '';
    const ids = selIds62();
    const total = S.data && S.data.ok ? Number(S.data.totalMatched || 0) : 0;
    const helper = `<span class="s62-selhelp"><b>Select</b><button type="button" class="s62-chip" data-s62-pick="25">25</button><button type="button" class="s62-chip" data-s62-pick="50">50</button><button type="button" class="s62-chip" data-s62-pick="ALL" ${total ? '' : 'disabled'}>All matching filter (${Math.min(total, 1000).toLocaleString('en-IN')}${total > 1000 ? ' max' : ''})</button>${ids.length ? '<button type="button" class="s62-chip" data-s62-clear="1">✕ Clear</button>' : ''}</span>`;
    const msg = `<span class="s62-bulk-msg ${S.bulkErr62 ? 'err' : ''}" role="status">${esc(S.bulkMsg62 || '')}</span>`;
    if (!ids.length) return `<div class="s62-bulk s62-bulk--idle" data-s62-bulkbar="1">${helper}${msg}</div>`;
    const mode = S.mode62 === 'RR' ? 'RR' : 'ONE';
    const rr = S.rr62 || [];
    const one = S.one62 || '';
    const ready = mode === 'ONE' ? Boolean(one) : (rr.length >= 2 && rr.length <= 5);
    const picker = mode === 'ONE'
      ? `<select class="s60-sel s62-owner" data-s62-one="1" aria-label="New owner"><option value="">Choose owner…</option>${OWNERS62.concat(['Unassigned']).map((nm) => `<option value="${esc(nm)}" ${one === nm ? 'selected' : ''}>${esc(nm)}</option>`).join('')}</select>`
      : OWNERS62.map((nm) => `<button type="button" class="s60-own s60-own--c${ownerToneV12160(nm)} s60-pick ${rr.includes(nm) ? 'on' : ''}" data-s62-rr="${esc(nm)}" aria-pressed="${rr.includes(nm) ? 'true' : 'false'}"><i>${esc(initialsV12160(nm))}</i>${esc(nm)}${rr.includes(nm) ? ' ✓' : ''}</button>`).join('');
    return `<div class="s62-bulk" data-s62-bulkbar="1">
      <b class="s62-bulk-n">${ids.length.toLocaleString('en-IN')} selected</b>
      <span class="s62-seg" role="group" aria-label="Reassign mode"><button type="button" class="${mode === 'ONE' ? 'on' : ''}" data-s62-mode="ONE">Assign all to 1 owner</button><button type="button" class="${mode === 'RR' ? 'on' : ''}" data-s62-mode="RR">Round-robin across BDMs</button></span>
      ${picker}
      <button type="button" class="s60-qa-go${S.confirm62 ? ' s66-confirm' : ''}" data-s62-apply="1" ${ready && !S.busy62 ? '' : 'disabled'}>${S.busy62 ? '⏳ Reassigning…' : S.confirm62 ? `✓ Yes, move ${ids.length} lead${ids.length === 1 ? '' : 's'} to ${mode === 'ONE' ? esc(one) : `${rr.length} owners`}` : (mode === 'ONE' ? `Apply to ${ids.length}` : `Deal ${ids.length} across ${rr.length || 0}`)}</button>
      ${helper}${msg}
    </div>`;
  }
  async function pickAllMatching62() {
    const want = 1000; const per = 200; const got = [];
    for (let page = 1; got.length < want && page <= Math.ceil(want / per); page++) {
      const u = new URL(listUrl(), window.location.origin);
      u.searchParams.set('page', String(page)); u.searchParams.set('pageSize', String(per));
      const r = await api('GET', u.pathname + u.search);
      if (!r.ok || !Array.isArray(r.items) || !r.items.length) break;
      r.items.forEach((x) => { if (got.length < want) got.push(x.leadId); });
      if (page >= Number(r.totalPages || 1)) break;
    }
    return got;
  }
  function bindBulk62(host) {
    if (!bulkOn62()) return;
    const repaint = () => { const y = window.scrollY; const l = host.querySelector('.s46-list'); const sx = l ? l.scrollLeft : 0; render(); window.scrollTo(0, y); const l2 = document.querySelector('#smyk12146Cockpit .s46-list'); if (l2) l2.scrollLeft = sx; };
    host.querySelectorAll('[data-s62-sel]').forEach((c) => {
      c.addEventListener('click', (ev) => ev.stopPropagation());
      c.addEventListener('change', () => { sel62()[c.getAttribute('data-s62-sel')] = c.checked; S.bulkMsg62 = ''; repaint(); });
    });
    host.querySelectorAll('.s62-selc').forEach((c) => c.addEventListener('click', (ev) => ev.stopPropagation()));
    host.querySelectorAll('[data-s62-selall]').forEach((c) => c.addEventListener('change', () => { ((S.data && S.data.items) || []).forEach((x) => { sel62()[x.leadId] = c.checked; }); repaint(); }));
    host.querySelectorAll('[data-s62-pick]').forEach((b) => b.addEventListener('click', async () => {
      const k = b.getAttribute('data-s62-pick');
      S.sel62 = {}; S.bulkMsg62 = ''; S.bulkErr62 = false;
      if (k === 'ALL') { b.disabled = true; b.textContent = '⏳ Selecting…'; (await pickAllMatching62()).forEach((id) => { S.sel62[id] = true; }); }
      else ((S.data && S.data.items) || []).slice(0, Number(k)).forEach((x) => { S.sel62[x.leadId] = true; });
      repaint();
    }));
    host.querySelectorAll('[data-s62-clear]').forEach((b) => b.addEventListener('click', () => { S.sel62 = {}; repaint(); }));
    host.querySelectorAll('[data-s62-mode]').forEach((b) => b.addEventListener('click', () => { S.mode62 = b.getAttribute('data-s62-mode'); repaint(); }));
    host.querySelectorAll('[data-s62-one]').forEach((x) => x.addEventListener('change', () => { S.one62 = x.value; repaint(); }));
    host.querySelectorAll('[data-s62-rr]').forEach((b) => b.addEventListener('click', () => {
      const nm = b.getAttribute('data-s62-rr'); const cur = S.rr62 || [];
      S.rr62 = cur.includes(nm) ? cur.filter((z) => z !== nm) : (cur.length >= 5 ? cur : cur.concat([nm])); repaint();
    }));
    host.querySelectorAll('[data-s62-apply]').forEach((b) => b.addEventListener('click', async () => {
      const ids = selIds62(); if (!ids.length || S.busy62) return;
      // v12.1.66 R102: first tap asks, second tap (within 8 s) moves the leads — inline, never a popup.
      if (!S.confirm62) { S.confirm62 = true; S.bulkErr62 = false; S.bulkMsg62 = 'Check the owner, then tap the green button again to confirm.'; repaint(); setTimeout(() => { if (S.confirm62 && !S.busy62) { S.confirm62 = false; S.bulkMsg62 = ''; repaint(); } }, 8000); return; }
      S.confirm62 = false;
      const mode = S.mode62 === 'RR' ? 'ROUND_ROBIN' : 'ONE_OWNER';
      S.busy62 = true; S.bulkMsg62 = ''; repaint();
      const r = await api('POST', '/api/v12162/franchise/bulk-reassign', mode === 'ONE_OWNER' ? { mode, leadIds: ids, toOwner: S.one62 } : { mode, leadIds: ids, toOwners: S.rr62 });
      S.busy62 = false;
      if (!r.ok) { S.bulkErr62 = true; S.bulkMsg62 = r.error || `Reassign failed (HTTP ${r.httpStatus}) — nothing was changed.`; repaint(); return; }
      // In place: same rows, same order, same page — only the owner cells change.
      const byId = new Map((r.items || []).map((it) => [it.leadId, it.to]));
      ((S.data && S.data.items) || []).forEach((x) => { if (byId.has(x.leadId)) { x.ownerName = byId.get(x.leadId); x.isMine = false; } });
      const dist = Object.entries(r.distribution || {}).map(([k, v]) => `${k} ${v}`).join(' · ');
      S.bulkErr62 = false; S.bulkMsg62 = `✓ Reassigned ${Number(r.updatedCount || 0).toLocaleString('en-IN')} lead${r.updatedCount === 1 ? '' : 's'} — ${dist}`;
      S.sel62 = {}; S.stageFacets = null; repaint();
      setTimeout(() => { if (/^✓/.test(S.bulkMsg62 || '')) { S.bulkMsg62 = ''; const bar = document.querySelector('#smyk12146Cockpit .s62-bulk-msg'); if (bar) bar.textContent = ''; } }, 9000);
    }));
  }
  function bindRowExtras62(host) {
    host.querySelectorAll('[data-s62-qaopen]').forEach((b) => b.addEventListener('click', () => { S.qaOpen62 = !S.qaOpen62; render(); if (S.qaOpen62) { const n = document.querySelector('#smyk12146Cockpit [data-s60-qa] [name="name"]'); if (n) n.focus(); } }));
    host.querySelectorAll('[data-s62-ai]').forEach((b) => b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (b.disabled) return;
      b.disabled = true; b.textContent = '⏳';
      const r = await api('POST', '/api/v12138/bolna/call-lead', { leadId: b.getAttribute('data-s62-ai') });
      if (r.ok) { b.textContent = '✓'; b.title = r.summary || 'AI call started'; toast('🤖 ' + (r.summary || 'AI call started — Priya is dialling'), 'success'); }
      else { b.textContent = '✕'; b.title = r.error || `AI call blocked (HTTP ${r.httpStatus})`; toast(r.error || 'AI call blocked', 'error'); if (r.httpStatus === 403) S.aiOk62 = false; }
      setTimeout(() => { b.textContent = '🤖'; b.disabled = S.aiOk62 === false; }, 4000);
    }));
  }

  // Public hooks for the right-edge Smart Filter drawer (samyak-v12160-ux.js): read / apply the cockpit's server-side filters.
  window.SamyakCockpitV12160 = {
    kind: () => S.kind,
    facets: () => S.f60Facets || null,
    getFilters: () => (S.kind === 'franchise' ? Object.assign({ stages: frStages(), createdFrom: S.regFrom || '', createdTo: S.regTo || '' }, f60()) : S.kind === 'students' ? Object.assign({}, S.sf60 || {}) : { view: S.view, sourceBucket: S.sourceBucket, onlyMe: S.onlyMe }),
    activeCount: () => (S.kind === 'franchise' ? f60ActiveCount() : S.kind === 'students' ? Object.keys(S.sf60 || {}).filter((k) => filled(S.sf60[k]) && !(Array.isArray(S.sf60[k]) && !S.sf60[k].length)).length : ((S.view !== 'MY_FOCUS' ? 1 : 0) + (S.sourceBucket ? 1 : 0) + (S.onlyMe ? 1 : 0))),
    total: () => (S.data && S.data.ok ? Number(S.data.totalMatched || 0) : null),
    apply: (patch) => {
      patch = patch || {};
      if (S.kind === 'franchise') {
        if ('stages' in patch) frSave({ stages: Array.isArray(patch.stages) ? patch.stages : [] });
        if ('createdFrom' in patch) { S.regFrom = patch.createdFrom || ''; S.regQuick = S.regFrom ? 'CUSTOM' : ''; }
        if ('createdTo' in patch) { S.regTo = patch.createdTo || ''; if (S.regTo) S.regQuick = 'CUSTOM'; }
        const f = f60();
        F60_LIST.concat(F60_TEXT).forEach((k) => { if (k in patch) f[k] = patch[k]; });
      } else if (S.kind === 'students') {
        S.sf60 = Object.assign({}, S.sf60 || {}, patch);
      } else {
        if ('view' in patch) S.view = patch.view || 'MY_FOCUS';
        if ('sourceBucket' in patch) S.sourceBucket = patch.sourceBucket || '';
        if ('onlyMe' in patch) { S.onlyMe = Boolean(patch.onlyMe); lsSet(LS.onlyMe, S.onlyMe ? '1' : '0'); }
      }
      S.page = 1; S.expanded = ''; load();
    },
    clear: () => {
      if (S.kind === 'franchise') { S.f60 = {}; S.regFrom = ''; S.regTo = ''; S.regQuick = ''; frSave({ stages: [] }); }
      else if (S.kind === 'students') S.sf60 = {};
      else { S.view = 'MY_FOCUS'; S.sourceBucket = ''; }
      S.page = 1; S.expanded = ''; load();
    }
  };
  function frStages() { const v = frPrefs().stages; return Array.isArray(v) ? v.filter((z) => typeof z === 'string' && z) : []; }
  async function loadStageFacets() {
    S.stageFacets = { loading: true, facets: [] };
    // v12.1.60: one call returns every facet of the 4-filter strip + Smart Filter (same RBAC scope as the list);
    // falls back to the v12.1.59 stage-only facets on an older revision.
    let r = await api('GET', `/api/v12160/franchise/facets?onlyMe=${S.onlyMe ? '1' : '0'}`);
    if (r.ok && r.facets) {
      S.f60Facets = r.facets; S.f60Roster = r.roster || []; S.f60Rbac = r.rbac || {};
      S.stageFacets = { facets: (r.facets.stages || []).filter((f) => f.value).map((f) => ({ stage: f.value, label: stageLabelV12160(f.value), count: f.count })) };
    } else {
      r = await api('GET', `/api/v12159/franchise/stage-facets?onlyMe=${S.onlyMe ? '1' : '0'}`);
      S.stageFacets = r.ok ? { facets: r.facets || [] } : { facets: [], error: r.error };
    }
    repaintStripV12160();
  }
  function repaintStripV12160() {
    const host = document.getElementById('smyk12146Cockpit');
    const el = host && host.querySelector('[data-s60-strip]');
    if (!el || S.kind !== 'franchise') return;
    el.outerHTML = f60StripHtml();
    bindStagePills(host); bindRegDate(host); bindF60(host);
  }
  function stagePillsHtml() {
    if (S.kind !== 'franchise') return '';
    const sel = frStages();
    const facets = (S.stageFacets && S.stageFacets.facets) || [];
    const known = new Set(facets.map((f) => f.stage));
    const list = facets.filter((f) => f.stage).concat(sel.filter((z) => !known.has(z)).map((z) => ({ stage: z, label: z, count: null })));
    const pills = list.map((f) => `<button type="button" class="s46-pill s60-stage s60-stage--${stageToneV12160(f.stage)} ${sel.includes(f.stage) ? 'on' : ''}" data-stagepill="${esc(f.stage)}" aria-pressed="${sel.includes(f.stage) ? 'true' : 'false'}">${sel.includes(f.stage) ? '☑' : '☐'} ${esc(f.label)}${f.count != null ? `<span class="n">${Number(f.count).toLocaleString('en-IN')}</span>` : ''}</button>`).join('');
    const total = S.data && S.data.ok ? Number(S.data.totalMatched || 0) : null;
    return `<div class="s46-row" data-s59-stages="1" style="gap:5px;"><strong style="font-size:12px;">Stage${sel.length ? ` <span class="s46-tag" style="background:#dbeafe">${sel.length} selected${total != null && !Number.isNaN(total) ? ` · ${total.toLocaleString('en-IN')} leads` : ''}</span>` : ''}:</strong>${pills || '<span style="font-size:12px;color:#64748b;">Loading stages…</span>'}${sel.length ? '<button type="button" class="s46-btn" data-stageclear="1">✕ Clear All</button>' : ''}</div>`;
  }
  // v12.1.59 (Franchise R90): Registration Date filter — From / To + quick ranges + Clear (IST calendar days).
  const REG_QUICK = [['', '📅 All dates'], ['TODAY', 'Today'], ['YESTERDAY', 'Yesterday'], ['LAST7', 'Last 7 Days'], ['LAST30', 'Last 30 Days'], ['THIS_MONTH', 'This Month'], ['LAST_MONTH', 'Last Month'], ['CUSTOM', 'Custom range']];
  function istYmdOf(ms) { return new Date(ms + 19800000).toISOString().slice(0, 10); }
  function regRange(k) {
    const now = Date.now(); const today = istYmdOf(now); const d = 86400000;
    const [y, m] = today.split('-').map(Number);
    if (k === 'TODAY') return [today, today];
    if (k === 'YESTERDAY') return [istYmdOf(now - d), istYmdOf(now - d)];
    if (k === 'LAST7') return [istYmdOf(now - 6 * d), today];
    if (k === 'LAST30') return [istYmdOf(now - 29 * d), today];
    if (k === 'THIS_MONTH') return [`${today.slice(0, 7)}-01`, today];
    if (k === 'LAST_MONTH') { const py = m === 1 ? y - 1 : y; const pm = m === 1 ? 12 : m - 1; const last = new Date(Date.UTC(py, pm, 0)).getUTCDate(); const mm = String(pm).padStart(2, '0'); return [`${py}-${mm}-01`, `${py}-${mm}-${String(last).padStart(2, '0')}`]; }
    return [S.regFrom || '', S.regTo || ''];
  }
  function regDateHtml() {
    if (S.kind !== 'franchise') return '';
    const k = S.regQuick || '';
    const custom = k === 'CUSTOM' || ((S.regFrom || S.regTo) && !k);
    return `<div class="s60-fl ${S.regFrom || S.regTo ? 'on' : ''}" data-s59-reg="1"><span class="s60-lbl">User Registration Date</span>
      <select class="s60-sel" data-reg-quick="1" aria-label="User registration date">${REG_QUICK.map(([v, l]) => `<option value="${v}" ${k === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      ${custom ? `<label class="s60-dt">From <input type="date" data-reg-from="1" value="${esc(S.regFrom || '')}"></label><label class="s60-dt">To <input type="date" data-reg-to="1" value="${esc(S.regTo || '')}"></label>` : ''}
      ${S.regFrom || S.regTo ? '<button type="button" class="s60-x" data-reg-clear="1" title="Clear Filter" aria-label="Clear registration date">✕</button>' : ''}</div>`;
  }
  function bindRegDate(root) {
    const box = root.querySelector('[data-s59-reg]'); if (!box) return;
    const apply = () => { S.page = 1; S.expanded = ''; load(); };
    const q = box.querySelector('[data-reg-quick]');
    if (q) q.addEventListener('change', () => { S.regQuick = q.value; if (q.value === 'CUSTOM') { render(); return; } const [f, t] = q.value ? regRange(q.value) : ['', '']; S.regFrom = f; S.regTo = t; apply(); });
    const f = box.querySelector('[data-reg-from]'); const t = box.querySelector('[data-reg-to]');
    if (f) f.addEventListener('change', () => { S.regQuick = 'CUSTOM'; S.regFrom = f.value; if (S.regTo && S.regFrom > S.regTo) S.regTo = S.regFrom; apply(); });
    if (t) t.addEventListener('change', () => { S.regQuick = 'CUSTOM'; S.regTo = t.value; if (S.regFrom && S.regTo < S.regFrom) S.regFrom = S.regTo; apply(); });
    const c = box.querySelector('[data-reg-clear]'); if (c) c.addEventListener('click', () => { S.regQuick = ''; S.regFrom = ''; S.regTo = ''; apply(); });
  }
  /** Ordered list the user is looking at → localStorage, so ↗ New Tab Prev/Next walks the exact same sequence. */
  function publishNavV12159() {
    if (S.kind !== 'franchise' || !S.data || !S.data.ok) return;
    const ids = (S.data.items || []).map((i) => i.leadId);
    const p = new URLSearchParams(listUrl().split('?')[1] || '');
    lsSet('smyk12159_fr_nav', JSON.stringify({ ids, page: Number(S.data.page) || S.page, totalPages: Number(S.data.totalPages) || 1, query: p.toString(), at: Date.now() }));
  }
  function scrollToLead(id) {
    const row = document.querySelector(`#smyk12146Cockpit [data-lead="${CSS.escape(id)}"]`);
    if (!row) return;
    const r = row.getBoundingClientRect();
    if (r.top < 60 || r.top > window.innerHeight - 120) window.scrollTo(0, window.scrollY + r.top - 90);
  }
  /** Prev / Next inside the inline 360°: same filtered + sorted list, crosses page boundaries (row 50 → row 51). */
  function stepLead(dir) {
    const items = (S.data && S.data.items) || [];
    const i = items.findIndex((z) => z.leadId === S.expanded);
    if (i < 0) return;
    const j = i + dir;
    if (j >= 0 && j < items.length) { S.expanded = items[j].leadId; S.pendingPanel = ''; render(); scrollToLead(items[j].leadId); return; }
    const pg = Number(S.data.page) || S.page;
    if (dir > 0 && pg < Number(S.data.totalPages || 1)) { S.page = pg + 1; S.expanded = ''; load({ expandAt: 'first' }); return; }
    if (dir < 0 && pg > 1) { S.page = pg - 1; S.expanded = ''; load({ expandAt: 'last' }); return; }
    toast(dir > 0 ? 'This is the last lead in this list' : 'This is the first lead in this list');
  }
  function navBarHtml(x) {
    const items = (S.data && S.data.items) || [];
    const i = items.findIndex((z) => z.leadId === x.leadId);
    const pg = Number((S.data && S.data.page) || 1); const tp = Number((S.data && S.data.totalPages) || 1);
    const abs = (pg - 1) * (Number(S.data && S.data.pageSize) || S.pageSize) + i + 1;
    const tot = Number(S.data && S.data.totalMatched) || 0;
    const atStart = i <= 0 && pg <= 1; const atEnd = i >= items.length - 1 && pg >= tp;
    return `<div class="s46-row" data-s59-nav="1" style="justify-content:flex-end;gap:6px;margin-bottom:6px;"><span style="font-size:12px;color:#475569;">Lead ${abs.toLocaleString('en-IN')}${tot ? ` of ${tot.toLocaleString('en-IN')}` : ''}</span><button type="button" class="s46-btn" data-s59-step="-1" ${atStart ? 'disabled' : ''}>← Prev</button><button type="button" class="s46-btn" data-s59-step="1" ${atEnd ? 'disabled' : ''}>Next →</button></div>`;
  }
  /** Click-to-edit: inline input in the cell, Enter / Save commits, Esc cancels; row patched in place (zero jump). */
  function inlineEditCellV12159(cell, x) {
    const IE = window.SamyakInlineEditV12159;
    if (!IE || cell.querySelector('.smyk159-ie')) return;
    const k = cell.getAttribute('data-ie');
    const stages = Array.from(new Set(QA_STAGES_V12162.map(([v]) => v).concat(((S.stageFacets && S.stageFacets.facets) || []).map((f) => f.stage).filter(Boolean))));
    const spec = {
      name: { type: 'text', value: x.name, minLength: 2 },
      city: { type: 'text', value: x.city },
      stage: { type: 'select', value: x.stage, options: stages.includes(x.stage) ? stages : [x.stage].concat(stages) },
      next: { type: 'datetime-local', value: String(x.nextFollowUp || '').replace(' ', 'T').slice(0, 16) }
    }[k];
    if (!spec) return;
    IE.open(cell, Object.assign(spec, {
      save: async (v) => {
        let r;
        if (k === 'name') r = await api('POST', '/api/v854/franchise-leads/edit-contact', { leadId: x.leadId, investorName: v });
        else if (k === 'city') r = await api('POST', '/api/v854/franchise-leads/disposition', { leadId: x.leadId, city: v, logCall: false, note: `City updated inline: ${v}`, eventType: 'INLINE_EDIT_V12159' });
        else if (k === 'stage') r = await api('POST', '/api/v854/franchise-leads/disposition', { leadId: x.leadId, stage: v, logCall: false, note: `Stage changed inline → ${v}`, eventType: 'INLINE_EDIT_V12159' });
        else r = await api('POST', '/api/v854/franchise-leads/disposition', { leadId: x.leadId, nextFollowUp: String(v || '').replace('T', ' ').slice(0, 16), logCall: false, note: 'Next follow-up updated inline', eventType: 'INLINE_EDIT_V12159' });
        if (!r.ok) return { ok: false, error: r.error || `HTTP ${r.httpStatus}` };
        const ld = r.lead || r.item || {};
        if (k === 'name') x.name = v;
        else if (k === 'city') x.city = v;
        else if (k === 'stage') { x.stage = ld.stage || v; x.subStage = ld.subStage != null ? ld.subStage : x.subStage; }
        else x.nextFollowUp = String(v || '').replace('T', ' ').slice(0, 16);
        return { ok: true };
      },
      // Zero jump: repaint from the SAME in-memory list (no re-query, no re-sort, same page), then restore the
      // window scroll and the table's horizontal scroll exactly.
      done: () => { const host = document.getElementById('smyk12146Cockpit'); const lst = host && host.querySelector('.s46-list'); const y = window.scrollY; const sx = lst ? lst.scrollLeft : 0; render(); window.scrollTo(0, y); const l2 = document.querySelector('#smyk12146Cockpit .s46-list'); if (l2) l2.scrollLeft = sx; IE.flashSaved(document.querySelector(`#smyk12146Cockpit [data-lead="${CSS.escape(x.leadId)}"] [data-ie="${k}"]`)); }
    }));
  }

  // v12.1.50 (Gate 168): clear column headers above the list
  function headerHtml() {
    if (S.kind === 'students') return '<div class="s46-r s46-hdr"><span>Status</span><span>Student · Enrolment</span><span class="s46-wide">Branch</span><span class="s46-wide">Course</span><span>Paid / Total</span><span>Balance due</span><span>Admission date</span><span style="text-align:right">Actions</span></div>';
    if (S.kind === 'franchise') return frHeaderHtml();
    return `<div class="s46-r s46-hdr"><span>Temp</span><span>Name</span><span class="s46-wide">${S.kind === 'franchise' ? 'City' : 'Branch'}</span><span class="s46-wide">Stage</span><span>${S.kind === 'franchise' ? 'Owner' : 'Counselor'}</span><span>Who talked last</span><span>Next follow-up</span><span style="text-align:right">Actions</span></div>`;
  }
  // v12.1.62 (TKT-2026-1064): one admission-date format on every row ("2026-12-15" and "15-Dec-2026" were mixed).
  const MON62 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function admDate62(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v || ''));
    return m && Number(m[2]) >= 1 && Number(m[2]) <= 12 ? `${m[3]}-${MON62[Number(m[2]) - 1]}-${m[1]}` : String(v || '');
  }
  function rowHtml(x) {
    if (S.kind === 'students') {
      // v12.1.56 (Gate 175): basics + trailing Actions; row click grows THIS box with the inline Student 360°.
      const sOpen = S.expanded === x.enrolmentId;
      const R = window.SamyakRowsV12156;
      const acts = R ? R.actionsHtml('student', x.enrolmentId, { attr: 'data-sqa', chevAttr: 'data-qa-open', open: sOpen }) : '';
      return `<div class="s46-r ${sOpen ? 'open' : ''}" data-stu="${esc(x.enrolmentId)}"><span><span class="s60-st s60-st--${stuToneV12160(x.status)}">${esc(x.status || '—')}</span></span><span><strong>${esc(x.studentName)}</strong> · ${esc(x.enrolmentId)}</span><span class="s46-wide">${esc(x.branch)}</span><span class="s46-wide">${esc(x.course)}</span><span>${paidBarV12160(x.paidFeeRs, x.totalFeeRs)}</span><span>${dueBadgeV12160(x.balanceDueRs, x.admissionDate)}</span><span>${esc(admDate62(x.admissionDate))}</span><span class="s46-qa">${acts}</span></div>${sOpen ? `<div class="s46-x smyk156-x" data-sx="${esc(x.enrolmentId)}"></div>` : ''}`;
    }
    const who = S.kind === 'franchise' ? (x.ownerName || 'Unassigned').replace(/^JP\s*-\s*/i, '') : (x.counselor || x.branch || '');
    const where = S.kind === 'franchise' ? [x.city, x.state].filter(Boolean).join(', ') : x.branch;
    const open = S.expanded === x.leadId;
    if (S.kind === 'franchise') return frRowHtml(x, who, where, open);
    return `<div class="s46-r ${x.isMine ? 'mine' : ''} ${open ? 'open' : ''}" data-lead="${esc(x.leadId)}" title="Tier ${x.smartTier}${x.isMine ? ' · mine' : ''}">
        <span class="s46-tag">${esc(x.temperature && x.temperature.pill)}</span>
        <span><strong>${esc(x.name)}</strong>${S.kind === 'retail' && x.course ? ` · ${esc(x.course)}` : ''}</span>
        <span class="s46-wide">${esc(where)}</span>
        <span class="s46-wide">${esc(x.stage)}${x.subStage ? ` · ${esc(x.subStage)}` : ''}</span>
        <span>${x.isMine ? '⭐ ' : ''}${esc(who)}</span>
        <span>${esc(x.lastTalkedBadge)}</span>
        <span>${x.nextFollowUp ? `📅 ${esc(x.nextFollowUp)}` : ''}</span>
        <span class="s46-qa"><button type="button" data-qa-call="${esc(x.leadId)}" title="Call / AI (logged)" aria-label="Call / AI">📞</button><button type="button" data-qa-wa="${esc(x.leadId)}" title="WhatsApp template" aria-label="WhatsApp">💬</button><button type="button" data-qa-outcome="${esc(x.leadId)}" title="Quick outcome + next follow-up" aria-label="Outcome">📅</button><button type="button" data-qa-open="${esc(x.leadId)}" class="smyk156-chev" aria-expanded="${open ? 'true' : 'false'}" title="${open ? 'Collapse' : 'Expand 360°'}">${open ? '▴' : '▾'}</button></span>
      </div>${open ? `<div class="s46-x" data-x="${esc(x.leadId)}">${callingCardHtml(x)}</div>` : ''}`;
  }
  function speedClock(x) {
    const start = Date.parse(x.assignedAt || x.createdAt || '');
    if (!start) return '';
    const fr = Date.parse(x.firstResponseAt || '');
    if (fr && fr >= start) { const m = Math.round((fr - start) / 60000); return `<span class="s46-tag" style="background:${m <= 15 ? '#dcfce7' : '#fef3c7'}">⚡ First response ${m < 120 ? `${m} min` : `${Math.round(m / 60)} h`}</span>`; }
    const m = Math.max(0, Math.round((Date.now() - start) / 60000));
    return `<span class="s46-tag s46-clock" data-start="${start}" style="background:${m <= 15 ? '#e0f2fe' : '#fee2e2'}">⏱ ${m < 120 ? `${m} min` : `${Math.round(m / 60)} h`} waiting — no response yet</span>`;
  }
  function callingCardHtml(x) {
    const pc = S.precall[x.leadId];
    const lt = x.lastTalked || {};
    const pills = OUTCOME_PILLS.map(([k, l]) => `<button type="button" class="s46-btn" data-outcome="${k}" style="font-size:13px;padding:8px 10px;">${l}</button>`).join('');
    const lang = lsGet(LS.lang) === 'en' ? 'english' : 'hinglish';
    const tpls = pc && pc.waTemplates ? pc.waTemplates.map((t) => `<button type="button" class="s46-btn" data-wa="${esc(t.id)}" title="${esc(t[lang])}">${esc(t.label)}</button>`).join('') : '<span style="font-size:12px;color:#64748b;">Loading templates…</span>';
    // v12.1.49: Desk 1 (Priya) for Franchise, Desk 2 (Riya, Brand-Owned only) for Retail + inline AI call recordings.
    // v12.1.56: 🕘 Timeline opens INLINE in this box (no drawer).
    const drawers = (S.kind === 'franchise'
      ? `<button type="button" class="s46-btn" data-tl="1">🕘 Timeline</button><button type="button" class="s46-btn" data-bolna="1">🤖 AI Call (Priya)</button>`
      : `<button type="button" class="s46-btn" data-tl="1">🕘 Timeline</button><button type="button" class="s46-btn" data-ai12149="student_lead">🤖 AI Call (Riya)</button>`) +
      `<div class="s49-ai-host" data-ai-host12149="${S.kind === 'franchise' ? 'FRANCHISE_LEAD' : 'STUDENT_LEAD'}:${esc(x.leadId)}" style="flex-basis:100%;"></div>`;
    const R = window.SamyakRowsV12156;
    const linkCtx = { taskTitle: `Follow up ${x.name || ''} (${x.leadId})`, ticketTitle: `${S.kind === 'franchise' ? 'Franchise lead' : 'Lead'} ${x.leadId} — ` };
    const linkPanel = R ? R.inlineLinkPanelHtml(linkCtx).replace(' data-smyk156-panel="link" hidden', ' data-panel="link" style="display:none;"').replace('class="smyk156-panel"', 'class="s46-card smyk156-x-lite"') : '';
    return `
      ${S.kind !== 'students' ? navBarHtml(x) : ''}
      ${R ? R.leadStepperHtml(S.kind, x) : ''}
      <div class="s46-row" style="gap:8px;">
        <span class="s46-tag" style="font-size:13px;">${esc(x.temperature && x.temperature.pill)}</span>
        ${speedClock(x)}
        <span class="s46-tag" style="background:#ede9fe">${esc(x.lastTalkedBadge)}</span>
        ${lt.summary ? `<span style="font-size:12px;color:#475569;max-width:520px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">“${esc(lt.summary)}”</span>` : ''}
        <span style="flex:1"></span>${drawers}
      </div>
      <div class="s46-row" style="margin-top:8px;gap:8px;">
        <button type="button" class="s46-btn big" data-call="1" style="background:#16a34a;color:#fff;border-color:#15803d;">📞 Call Now</button>
        <button type="button" class="s46-btn big" data-wa-open="1" style="background:#059669;color:#fff;border-color:#047857;">💬 1-Tap WhatsApp</button>
        <button type="button" class="s46-btn big" data-visit-open="1" style="background:#2563eb;color:#fff;border-color:#1d4ed8;">📅 Fix Visit / Meeting</button>
        <button type="button" class="s46-btn big" data-outcome-open="1" style="background:#7c3aed;color:#fff;border-color:#6d28d9;">📝 Quick Outcome</button>
      </div>
      <div class="s46-row" style="margin-top:8px;gap:8px;">
        ${S.kind === 'retail' ? '<button type="button" class="s46-btn" data-convert="1">🎓 Convert / Enrol</button>' : ''}
        <button type="button" class="s46-btn" data-link-open="1">➕ Linked Task / Ticket</button>
      </div>
      <div class="s46-card" data-panel="timeline" style="display:none;"><strong style="font-size:12.5px;">🕘 Chronological timeline</strong><div data-tl-body="1" style="margin-top:6px;font-size:12px;">Loading…</div></div>
      ${linkPanel}
      <div class="s46-card" data-panel="wa" style="display:none;"><div class="s46-row"><strong style="font-size:12.5px;">💬 Templates</strong>
        <button type="button" class="s46-pill ${lang === 'hinglish' ? 'on' : ''}" data-lang="hi">Hinglish</button><button type="button" class="s46-pill ${lang === 'english' ? 'on' : ''}" data-lang="en">English</button>${tpls}</div></div>
      <div class="s46-card" data-panel="visit" style="display:none;"><div class="s46-row"><strong style="font-size:12.5px;">📅 Visit / Meeting</strong>
        <input type="datetime-local" class="s46-in" data-visit-when="1" /><button type="button" class="s46-btn" data-visit-save="1" style="background:#2563eb;color:#fff;">Save Visit / Meeting</button></div></div>
      <div class="s46-card" data-panel="outcome" style="display:none;">
        <div class="s46-row">${pills}</div>
        <div class="s46-row" style="margin-top:8px;"><textarea class="s46-in" data-note="1" rows="2" style="flex:1;min-width:240px;" placeholder="Note (Hinglish ok) — or tap 🎤 to dictate"></textarea>
          <button type="button" class="s46-btn" data-mic="1" title="Continuous Hinglish dictation">🎤 Voice Note</button>
          <input type="date" class="s46-in" data-next="1" title="Next follow-up (optional)" style="min-width:140px;" /></div>
      </div>
      <div class="s46-card" data-precall="1">${precallHtml(x, pc)}</div>`;
  }
  function precallHtml(x, pc) {
    if (!pc) return '<div style="font-size:12px;color:#64748b;">🔎 Loading Pre-Call Context…</div>';
    if (pc.error) return `<div style="font-size:12px;color:#b91c1c;">${esc(pc.error)}</div>`;
    const e = pc.enrichment;
    const enrichBtn = `<button type="button" class="s46-btn" data-enrich="1">${e && e.status === 'DONE' ? '↻ Refresh Public Profile' : '🔍 Enrich Public Profile'}</button>${e ? ` <span class="s46-tag">${esc(e.status)}${e.confidenceScore ? ` · ${Math.round(e.confidenceScore * 100)}%` : ''}</span>` : ''}`;
    const enrichBlock = e && (e.twoLineSummary || e.businessOrRole) ? `<div style="font-size:12px;margin-top:4px;white-space:pre-line;">${esc(e.twoLineSummary || e.businessOrRole)}</div>` : '';
    if (pc.kind === 'franchise') {
      const t = pc.territory || {};
      const b = pc.benchmark || {};
      const links = pc.profileLinks || {};
      pc.snapshot = pc.snapshot || {};
      return `<div class="s46-row"><strong style="font-size:13px;">🧭 Know Who You’re Talking To</strong><span style="flex:1"></span>${enrichBtn}</div>
        <div style="font-size:12.5px;margin-top:4px;"><strong>${esc(pc.snapshot.name)}</strong> · ${esc([pc.snapshot.city, pc.snapshot.state].filter(Boolean).join(', '))}${pc.snapshot.occupation ? ` · ${esc(pc.snapshot.occupation)}` : ''}${pc.snapshot.budget ? ` · Budget ${esc(pc.snapshot.budget)}` : ''}${pc.snapshot.howSoon ? ` · ${esc(pc.snapshot.howSoon)}` : ''}</div>
        ${enrichBlock}
        <div class="s46-row" style="margin-top:6px;">${links.linkedin ? `<a class="s46-pill" target="_blank" rel="noopener noreferrer" href="${esc(links.linkedin)}">in LinkedIn</a>` : ''}${links.google_maps ? `<a class="s46-pill" target="_blank" rel="noopener noreferrer" href="${esc(links.google_maps)}">📍 Google Maps</a>` : ''}${links.instagram ? `<a class="s46-pill" target="_blank" rel="noopener noreferrer" href="${esc(links.instagram)}">📸 Instagram</a>` : ''}</div>
        <div style="font-size:12.5px;margin-top:6px;font-weight:800;">${esc(t.badge || '')}</div>
        ${t.capacity ? `<div style="font-size:11.5px;color:#475569;">City capacity: ${esc(t.capacity.possibleBranches)} possible · ${esc(t.capacity.openSlots)} open slots · ${esc(t.populationTier)}</div>` : ''}
        <div style="font-size:12px;margin-top:4px;">📈 ${b.avgAdmissionsPerMonth != null ? `Similar-tier partners (${esc(b.tier)}, ${esc(b.centres)} centres) average <strong>${esc(b.avgAdmissionsPerMonth)}</strong> admissions / month (median ${esc(b.medianAdmissionsPerMonth)}).` : esc(b.note || 'Benchmark unavailable')}</div>
        <div style="font-size:12.5px;margin-top:6px;background:#fef9c3;border-radius:8px;padding:6px;">💡 ${esc(pc.icebreaker)}</div>`;
    }
    const cp = pc.coursePitch && Array.isArray(pc.coursePitch.pitch) ? pc.coursePitch : null;
    // v12.1.56: null-guard partial pre-call payloads (never throw inside the expanded card).
    pc.priorInquiries = Array.isArray(pc.priorInquiries) ? pc.priorInquiries : [];
    pc.priorAdmissions = Array.isArray(pc.priorAdmissions) ? pc.priorAdmissions : [];
    pc.familyLinks = Array.isArray(pc.familyLinks) ? pc.familyLinks : [];
    return `<div class="s46-row"><strong style="font-size:13px;">🧭 Know Who You’re Talking To</strong><span style="flex:1"></span>${enrichBtn}</div>
      ${enrichBlock}
      <div style="font-size:12.5px;margin-top:4px;">🏫 Nearest Samyak branch: <strong>${esc(pc.nearestBranch || '—')}</strong></div>
      <div style="font-size:12px;margin-top:4px;">🗂 Prior inquiries: ${pc.priorInquiries.length ? pc.priorInquiries.map((p) => `${esc(p.name)} (${esc(p.course || p.stage)})`).join(', ') : 'none'}</div>
      <div style="font-size:12px;">🎓 Prior admissions: ${pc.priorAdmissions.length ? pc.priorAdmissions.map((a) => `${esc(a.name)} — ${esc(a.course)} (${esc(a.admissionDate)})`).join(', ') : 'none'}</div>
      ${pc.familyLinks.length ? `<div style="font-size:12px;">👨‍👩‍👧 Family links (same mobile): ${pc.familyLinks.map(esc).join(', ')}</div>` : ''}
      ${cp ? `<div style="font-size:12.5px;margin-top:6px;background:#eef2ff;border-radius:8px;padding:6px;">🎯 ${esc(cp.pitch[0])}<br/>${esc(cp.pitch[1])}${cp.combo ? `<br/>➕ Best combo: <strong>${esc(cp.combo.course)}</strong>${cp.combo.fee ? ` (${esc(cp.combo.fee)})` : ''} — ${esc(cp.combo.why)}` : ''}</div>` : ''}`;
  }
  function render() {
    const host = document.getElementById('smyk12146Cockpit');
    if (!host) return;
    host.classList.toggle('s46-focus', S.focus);
    const d = S.data;
    let list;
    if (!d) list = '<div style="padding:14px;font-size:12.5px;">⏳ Loading Smart Workspace…</div>';
    else if (d.error) list = `<div style="padding:14px;font-size:12.5px;color:#b91c1c;">${esc(d.error)}</div>`;
    else if (!d.items || !d.items.length) list = `<div style="padding:14px;font-size:12.5px;">${S.kind === 'students' ? 'No students match this view.' : `Nothing here${S.view !== 'ALL' ? ' — try 📋 All Leads' : ''}.`}</div>`;
    else list = headerHtml() + d.items.map(rowHtml).join('');
    const pager = d && d.ok && Number(d.totalPages) > 0 ? `<div class="s46-row" style="padding:8px 10px;justify-content:flex-end;">
        <span style="font-size:12px;">${esc(d.showingLabel)}${d.queryMs != null ? ` · ${esc(d.queryMs)} ms` : ''}</span>
        <button type="button" class="s46-btn" data-page="${d.page - 1}" ${d.page <= 1 ? 'disabled' : ''}>← Prev</button>
        <span style="font-size:12px;font-weight:800;">Page ${d.page} / ${d.totalPages}</span>
        <button type="button" class="s46-btn" data-page="${d.page + 1}" ${d.page >= d.totalPages ? 'disabled' : ''}>Next →</button></div>` : '';
    const ae = document.activeElement;
    const qPos = ae && ae.matches && ae.matches('#smyk12146Cockpit [data-q]') ? (ae.selectionStart || String(ae.value || '').length) : null;
    host.innerHTML = `${S.focus ? '' : momentumHtml()}${barHtml()}${analyticsHtml()}<div class="s46-list">${list}</div>${pager}`;
    bind(host);
    if (qPos != null) { const qi = host.querySelector('[data-q]'); if (qi) { qi.focus(); try { qi.setSelectionRange(qPos, qPos); } catch (_e) { /* type=search */ } } }
    if (S.expanded && S.kind === 'students') {
      const sx = host.querySelector('[data-sx]');
      const it = ((d && d.items) || []).find((i) => i.enrolmentId === S.expanded);
      if (sx && window.SamyakRowsV12156) {
        sx.__smyk156OnCollapse = () => { S.expanded = ''; render(); };
        window.SamyakRowsV12156.mountInto(sx, 'student', S.expanded, { item: it, focus: S.pendingPanel || '' });
        S.pendingPanel = '';
      }
    } else if (S.expanded) {
      const x = (d && d.items || []).find((i) => i.leadId === S.expanded);
      if (x && !S.precall[x.leadId]) loadPrecall(x);
    }
  }
  function renderStatus() { /* row-level spinners are implicit; keep the list stable while loading (sticky view) */ }

  // ------------------------------------------------------------------ bind ----
  function bind(host) {
    host.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { S.view = b.getAttribute('data-view'); S.page = 1; S.expanded = ''; load(); }));
    host.querySelectorAll('[data-onlyme]').forEach((b) => b.addEventListener('click', () => { S.onlyMe = !S.onlyMe; lsSet(LS.onlyMe, S.onlyMe ? '1' : '0'); S.page = 1; S.stageFacets = null; load(); }));
    host.querySelectorAll('[data-page]').forEach((b) => b.addEventListener('click', () => { S.page = Math.max(1, Number(b.getAttribute('data-page')) || 1); S.expanded = ''; load(); }));
    host.querySelectorAll('[data-legacyimports]').forEach((b) => b.addEventListener('click', () => { S.legacyImports = !S.legacyImports; S.page = 1; S.expanded = null; S.pendingPanel = null; load(); }));
    const ps = host.querySelector('[data-pagesize]');
    if (ps) ps.addEventListener('change', () => { S.pageSize = Number(ps.value) || 50; lsSet(LS.pageSize, String(S.pageSize)); S.page = 1; load(); });
    const so = host.querySelector('[data-sort]');
    if (so) so.addEventListener('change', () => { S.sort = so.value; S.page = 1; S.expanded = ''; if (S.kind === 'franchise') frSave({ sort: S.sort }); load(); });
    if (S.kind === 'franchise') bindFrTable(host);
    const br = host.querySelector('[data-branch]');
    if (br) br.addEventListener('change', () => { S.branch = br.value; S.page = 1; S.funnel = null; load(); if (S.analyticsOpen) loadFunnel(); });
    const q = host.querySelector('[data-q]');
    if (q) {
      let t = null;
      q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { S.q = q.value.trim(); S.page = 1; S.expanded = ''; S.pendingPanel = ''; load(); }, 350); });
    }
    host.querySelectorAll('[data-toggle-top]').forEach((b) => b.addEventListener('click', () => { lsSet(LS.top, topBarOpen() ? 'closed' : 'open'); render(); }));
    host.querySelectorAll('[data-focus]').forEach((b) => b.addEventListener('click', () => toggleFocus()));
    host.querySelectorAll('[data-analytics]').forEach((b) => b.addEventListener('click', () => { S.analyticsOpen = !S.analyticsOpen; render(); if (S.analyticsOpen) loadFunnel(); }));
    bindAnalytics();
    const itemOf = (id) => ((S.data && S.data.items) || []).find((i) => i.leadId === id);
    host.querySelectorAll('[data-qa-call]').forEach((b) => b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      const x = itemOf(b.getAttribute('data-qa-call')); if (!x) return;
      const r = await touch(x, 'call');
      if (!r.ok) return toast(r.error || 'Call not allowed', 'error');
      if (r.dialNumber) window.location.href = `tel:+91${r.dialNumber}`;
      if (r.lastTalkedBadge) x.lastTalkedBadge = r.lastTalkedBadge;
      S.expanded = x.leadId; S.pendingPanel = 'outcome'; render();
    }));
    host.querySelectorAll('[data-qa-wa]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const x = itemOf(b.getAttribute('data-qa-wa')); if (!x) return;
      S.expanded = x.leadId; S.pendingPanel = 'wa'; render();
    }));
    // v12.1.56: ▾ / ▴ expands or collapses the SAME row box in place (no drawer, no modal).
    host.querySelectorAll('[data-qa-open]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const id = b.getAttribute('data-qa-open');
      S.expanded = S.expanded === id ? '' : id; S.pendingPanel = '';
      render();
    }));
    host.querySelectorAll('[data-qa-outcome]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const x = itemOf(b.getAttribute('data-qa-outcome')); if (!x) return;
      S.expanded = x.leadId; S.pendingPanel = 'outcome'; render();
    }));
    host.querySelectorAll('[data-lead]').forEach((row) => row.addEventListener('click', () => {
      const id = row.getAttribute('data-lead');
      S.expanded = S.expanded === id ? '' : id;
      render();
    }));
    host.querySelectorAll('[data-sqa]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      S.expanded = b.getAttribute('data-id'); S.pendingPanel = b.getAttribute('data-sqa'); render();
    }));
    host.querySelectorAll('[data-stu]').forEach((row) => row.addEventListener('click', (ev) => {
      if (ev.target.closest('button, a, input, select, textarea')) return;
      const id = row.getAttribute('data-stu');
      S.expanded = S.expanded === id ? '' : id; S.pendingPanel = '';
      render();
    }));
    const x = host.querySelector('[data-x]');
    if (x) bindCard(x, (S.data.items || []).find((i) => i.leadId === x.getAttribute('data-x')));
  }
  function bindAnalytics() {
    const host = document.getElementById('smyk12146Cockpit');
    if (!host) return;
    host.querySelectorAll('[data-range]').forEach((b) => b.addEventListener('click', () => { S.range = b.getAttribute('data-range'); S.funnel = null; loadFunnel(); }));
    host.querySelectorAll('[data-bucket]').forEach((c) => c.addEventListener('click', () => { S.sourceBucket = c.getAttribute('data-bucket'); S.view = 'ALL'; S.page = 1; S.expanded = ''; load(); toast(`Drill-down: ${S.sourceBucket}`); }));
    host.querySelectorAll('[data-clear-bucket]').forEach((b) => b.addEventListener('click', () => { S.sourceBucket = ''; S.page = 1; load(); }));
  }
  function toggleFocus(force) {
    S.focus = typeof force === 'boolean' ? force : !S.focus;
    document.body.style.overflow = S.focus ? 'hidden' : '';
    render();
  }

  // ----------------------------------------------------------- calling card ----
  async function loadPrecall(x) {
    S.precall[x.leadId] = null;
    const via = /^\d{6,}$/.test(S.q.replace(/\D/g, '')) ? `?viaMobile=${encodeURIComponent(S.q.replace(/\D/g, ''))}` : '';
    const r = await api('GET', `/api/v12146/leads/${S.kind}/${encodeURIComponent(x.leadId)}/precall${via}`);
    S.precall[x.leadId] = r.ok ? r : { error: r.error || `HTTP ${r.httpStatus}` };
    const el = document.querySelector(`#smyk12146Cockpit [data-x="${CSS.escape(x.leadId)}"]`);
    if (el) {
      el.innerHTML = callingCardHtml(x); bindCard(el, x);
      if (S.pendingPanel && S.expanded === x.leadId) { panel(el, S.pendingPanel); S.pendingPanel = ''; }
    }
  }
  function panel(el, name) {
    el.querySelectorAll('[data-panel]').forEach((p) => { p.style.display = p.getAttribute('data-panel') === name && p.style.display === 'none' ? '' : 'none'; });
  }
  async function touch(x, channel, templateId) {
    const via = /^\d{6,}$/.test(S.q.replace(/\D/g, '')) ? S.q.replace(/\D/g, '') : '';
    return api('POST', `/api/v12146/leads/${S.kind}/${encodeURIComponent(x.leadId)}/touch`, { channel, templateId, viaMobile: via });
  }
  async function commitOutcome(x, outcome, extra) {
    const el = document.querySelector(`#smyk12146Cockpit [data-x="${CSS.escape(x.leadId)}"]`);
    const note = ((el && el.querySelector('[data-note]')) || {}).value || '';
    const next = ((el && el.querySelector('[data-next]')) || {}).value || '';
    const when = (extra && extra.when) || next;
    let r;
    if (S.kind === 'franchise') {
      const map = (S.meta && S.meta.franchiseOutcomeMap && S.meta.franchiseOutcomeMap[outcome]) || null;
      if (!map) return toast('Outcome map unavailable', 'error');
      const body = { leadId: x.leadId, stage: map.stage, subStage: map.subStage, note: note || map.subStage, eventType: 'QUICK_OUTCOME_V12146', logCall: true };
      if (when) body.nextFollowUp = when.replace('T', ' ').slice(0, 16);
      if (outcome === 'VISIT_MEETING_FIXED' && when) body.zoomScheduledAt = when.replace('T', ' ').slice(0, 16);
      r = await api('POST', '/api/v854/franchise-leads/disposition', body);
    } else {
      r = await api('POST', `/api/v12146/leads/retail/${encodeURIComponent(x.leadId)}/quick-outcome`, { outcome, note, when });
    }
    if (!r.ok) return toast(r.error || 'Could not save outcome', 'error');
    toast(`✅ ${outcome.replace(/_/g, ' ').toLowerCase()} saved`, 'success');
    delete S.precall[x.leadId];
    if (S.kind === 'franchise') {
      // v12.1.58 (Gate 177): frozen list — patch THIS row in place; never re-query (rows no longer jump after a save).
      const map = (S.meta && S.meta.franchiseOutcomeMap && S.meta.franchiseOutcomeMap[outcome]) || {};
      if (map.stage) x.stage = map.stage;
      if (map.subStage) x.subStage = map.subStage;
      if (when) x.nextFollowUp = when.replace('T', ' ').slice(0, 16);
      x.lastTalkedBadge = '🟢 You · just now';
      try { if (window.SamyakDraftsV12158) { window.SamyakDraftsV12158.clear(`franchise:${x.leadId}:note`); window.SamyakDraftsV12158.clear(`franchise:${x.leadId}:next`); } } catch (_e) { /* ignore */ }
      const y = window.scrollY; render(); window.scrollTo(0, y);
      return;
    }
    await load({ keepScroll: true }); // in-place commit: same page, same expanded lead, same scroll
  }
  function bindCard(el, x) {
    if (!x) return;
    el.querySelectorAll('[data-s59-step]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); stepLead(Number(b.getAttribute('data-s59-step')) || 1); }));
    const R = window.SamyakRowsV12156;
    // v12.1.58 (Gate 177): note drafts autosave per lead (localStorage) and come back after a refresh / tab switch.
    if (S.kind === 'franchise' && window.SamyakDraftsV12158) {
      el.querySelectorAll('[data-note], [data-next]').forEach((f) => window.SamyakDraftsV12158.bind(f, `franchise:${x.leadId}:${f.hasAttribute('data-note') ? 'note' : 'next'}`));
    }
    el.querySelectorAll('[data-tl]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      panel(el, 'timeline');
      const tb = el.querySelector('[data-tl-body]');
      if (!R || !tb) return;
      R.loadTimeline(S.kind, x.leadId).then((d) => { tb.innerHTML = d && d.events ? R.timelineHtml(d.events, 'No calls, WhatsApps or follow-ups logged yet.') : `<span style="color:#b91c1c;">${esc((d && d.error) || 'Timeline unavailable')}</span>`; });
    }));
    el.querySelectorAll('[data-convert]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); if (typeof window.openOperationalFormV751 === 'function') window.openOperationalFormV751('NEW_ADMISSION'); }));
    el.querySelectorAll('[data-link-open]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); panel(el, 'link'); }));
    if (R) R.bindLinkPanel(el, { description: `${S.kind === 'franchise' ? 'Franchise lead' : 'Student lead'} ${x.leadId} · ${x.name || ''} · ${x.branch || x.city || ''}`, branch: x.branch || '' });
    el.querySelectorAll('[data-ai12149]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); if (window.SamyakBolnaDesksV12149) window.SamyakBolnaDesksV12149.callEntity('student_lead', { leadId: x.leadId }, b); else toast('AI calling is loading — try again in a moment'); }));
    el.querySelectorAll('[data-bolna]').forEach((b) => b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (typeof window.smyk12138TriggerBolnaAiCall === 'function') { window.smyk12138TriggerBolnaAiCall(x.leadId, b); return; }
      const t = b.textContent; b.disabled = true; b.textContent = '⏳ Calling…';
      const r = await api('POST', '/api/v12138/bolna/call-lead', { leadId: x.leadId });
      b.textContent = r.ok ? '✓ AI call started' : '✕ Blocked'; toast(r.ok ? '🤖 ' + (r.summary || 'AI call started') : (r.error || 'AI call blocked'), r.ok ? 'success' : 'error');
      setTimeout(() => { b.disabled = false; b.textContent = t; }, 4000);
    }));
    el.querySelectorAll('[data-call]').forEach((b) => b.addEventListener('click', async () => {
      const r = await touch(x, 'call');
      if (!r.ok) return toast(r.error || 'Call not allowed', 'error');
      if (r.dialNumber) window.location.href = `tel:+91${r.dialNumber}`;
      x.lastTalkedBadge = r.lastTalkedBadge;
      const tag = el.querySelector('.s46-tag[style*="ede9fe"]'); if (tag) tag.textContent = r.lastTalkedBadge;
      panel(el, 'outcome');
    }));
    el.querySelectorAll('[data-wa-open]').forEach((b) => b.addEventListener('click', () => panel(el, 'wa')));
    el.querySelectorAll('[data-visit-open]').forEach((b) => b.addEventListener('click', () => panel(el, 'visit')));
    el.querySelectorAll('[data-outcome-open]').forEach((b) => b.addEventListener('click', () => panel(el, 'outcome')));
    el.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { lsSet(LS.lang, b.getAttribute('data-lang') === 'en' ? 'en' : 'hi'); el.innerHTML = callingCardHtml(x); bindCard(el, x); panel(el, 'wa'); }));
    el.querySelectorAll('[data-wa]').forEach((b) => b.addEventListener('click', async () => {
      const pc = S.precall[x.leadId];
      const t = pc && (pc.waTemplates || []).find((w) => w.id === b.getAttribute('data-wa'));
      if (!t) return;
      const r = await touch(x, 'whatsapp', t.id);
      if (!r.ok || !r.dialNumber) return toast(r.error || 'WhatsApp not allowed for this lead', 'error');
      const text = lsGet(LS.lang) === 'en' ? t.english : t.hinglish;
      window.open(`https://wa.me/91${r.dialNumber}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    }));
    el.querySelectorAll('[data-visit-save]').forEach((b) => b.addEventListener('click', () => {
      const w = (el.querySelector('[data-visit-when]') || {}).value || '';
      if (!w) return toast('Pick a date & time first', 'error');
      commitOutcome(x, 'VISIT_MEETING_FIXED', { when: w });
    }));
    el.querySelectorAll('[data-outcome]').forEach((b) => b.addEventListener('click', () => commitOutcome(x, b.getAttribute('data-outcome'))));
    el.querySelectorAll('[data-mic]').forEach((b) => b.addEventListener('click', () => toggleMic(el, b)));
    el.querySelectorAll('[data-enrich]').forEach((b) => b.addEventListener('click', async () => {
      b.disabled = true;
      const r = await api('POST', '/api/v12146/enrichment/request', { kind: S.kind, leadId: x.leadId, refresh: /Refresh/.test(b.textContent), viaMobile: S.q.replace(/\D/g, '') });
      if (!r.ok) { b.disabled = false; return toast(r.error || 'Enrichment unavailable', 'error'); }
      toast(r.cached ? 'Profile is fresh (90-day cache)' : '🔍 Queued — the card refreshes in a few seconds');
      setTimeout(() => { delete S.precall[x.leadId]; loadPrecall(x); }, r.cached ? 0 : 6000);
    }));
  }
  let REC = null;
  function toggleMic(el, btn) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return toast('Voice dictation needs Chrome / Edge', 'error');
    if (REC) { REC.stop(); REC = null; btn.textContent = '🎤 Voice Note'; return; }
    const ta = el.querySelector('[data-note]');
    REC = new SR();
    REC.lang = 'hi-IN'; REC.continuous = true; REC.interimResults = false;
    REC.onresult = (ev) => { for (let i = ev.resultIndex; i < ev.results.length; i++) if (ev.results[i].isFinal) ta.value = `${ta.value ? `${ta.value} ` : ''}${ev.results[i][0].transcript.trim()}`; };
    REC.onend = () => { if (REC) { try { REC.start(); } catch (_e) { REC = null; btn.textContent = '🎤 Voice Note'; } } };
    try { REC.start(); btn.textContent = '⏹ Stop dictation'; } catch (_e) { REC = null; }
  }

  // v12.1.58 (Gate 177): Meritto Franchise Sync ON / OFF (GET / PUT /api/v12158/franchise/meritto-sync). 3-state button.
  async function drawMerittoToggleV12158(host, force) {
    let span = host.querySelector('[data-s58-ms]');
    if (!span) { span = document.createElement('span'); span.setAttribute('data-s58-ms', '1'); span.style.cssText = 'margin-left:6px;'; host.appendChild(span); }
    span.textContent = '…';
    const cached = S.msync && Date.now() - S.msync.at < 60000 && !force ? S.msync.r : null;
    const r = cached || await api('GET', '/api/v12158/franchise/meritto-sync');
    if (!cached && r && (r.ok || r.httpStatus === 403)) S.msync = { r, at: Date.now() };
    if (!r.ok) { span.textContent = r.httpStatus === 403 ? '' : ' (unavailable)'; if (r.httpStatus === 403) host.style.display = 'none'; return; }
    span.innerHTML = `<strong style="color:${r.enabled ? '#166534' : '#92400e'}">${r.enabled ? '🔌 ON' : '⏸ OFF — standalone'}</strong>${r.updatedBy ? ` <span style="font-size:11px;color:#64748b;">· ${esc(r.updatedBy.split('@')[0])}</span>` : ''} `
      + (r.canToggle && !r.forcedOffByEnv ? `<button type="button" class="btn700 ${r.enabled ? 'btn700-amber' : 'btn700-emerald'}" data-ms="${r.enabled ? '0' : '1'}" style="font-size:11px;padding:2px 8px;">${r.enabled ? '⏸ Turn OFF' : '🔌 Turn ON'}</button>` : (r.forcedOffByEnv ? '<em style="font-size:11px;">(locked OFF by server setting)</em>' : ''));
    const b = span.querySelector('[data-ms]');
    if (b) b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      const go = () => api('PUT', '/api/v12158/franchise/meritto-sync', { enabled: b.getAttribute('data-ms') === '1' });
      const rr = window.SamyakActV12158 ? await window.SamyakActV12158.run(b, go, { okText: '✓ Saved', keepDone: true }) : await go();
      if (rr && rr.ok) setTimeout(() => drawMerittoToggleV12158(host, true), 700);
    });
  }

  // ------------------------------------------- Settings → Integrations kill-switch ----
  function augmentSettingsKillSwitch() {
    const li = Array.from(document.querySelectorAll('li')).find((n) => /Public profile enrichment \(kill switch\)/.test(n.textContent) && !n.querySelector('[data-s46-kill]'));
    if (!li) return;
    // v12.1.58 (Gate 177): Meritto Franchise Sync toggle sits right under the enrichment kill switch.
    if (!li.parentNode.querySelector('[data-s58-meritto]')) {
      const mli = document.createElement('li'); mli.setAttribute('data-s58-meritto', '1');
      mli.innerHTML = '<strong>Meritto Franchise Sync</strong> — pull / push franchise leads with Meritto (OFF = portal runs standalone: Website, Meta, Bolna / WhatsApp, Manual, CSV intake keep working) ';
      li.parentNode.insertBefore(mli, li.nextSibling);
      drawMerittoToggleV12158(mli);
    }
    const span = document.createElement('span');
    span.setAttribute('data-s46-kill', '1');
    span.style.cssText = 'margin-left:8px;';
    span.textContent = '…';
    li.appendChild(span);
    const draw = async () => {
      const r = await api('GET', '/api/v12146/enrichment/config');
      if (!r.ok) { span.textContent = r.httpStatus === 503 ? ' (setup pending)' : ''; return; }
      const paused = r.config && r.config.paused;
      const q = r.queue || {};
      span.innerHTML = `<strong>${paused ? '⏸ PAUSED' : '▶ RUNNING'}</strong> · ${r.currentRatePerMin}/min · queue ${Number(q.QUEUED || 0)} · done ${Number(q.DONE || 0)} `
        + (paused ? (r.canResume ? '<button type="button" class="btn700 btn700-emerald" data-k="RESUME" style="font-size:11px;padding:2px 8px;">▶ Resume</button>' : '<em>(CMD resumes)</em>')
          : '<button type="button" class="btn700 btn700-amber" data-k="PAUSE" style="font-size:11px;padding:2px 8px;">⏸ Pause</button>');
      span.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', async () => {
        const rr = await api('POST', '/api/v12146/enrichment/config', { action: b.getAttribute('data-k') });
        toast(rr.ok ? (rr.paused ? 'Enrichment paused' : 'Enrichment resumed') : (rr.error || 'Failed'), rr.ok ? 'success' : 'error');
        draw();
      }));
    };
    draw();
  }

  // ------------------------------------------------------------------- boot ----
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && S.focus) { toggleFocus(false); return; }
    if (ev.shiftKey && (ev.key === 'F' || ev.key === 'f') && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !inInput(ev.target) && document.getElementById('smyk12146Cockpit')) {
      ev.preventDefault();
      toggleFocus();
    }
  });
  window.addEventListener('scroll', () => {
    const host = document.getElementById('smyk12146Cockpit');
    if (!host || S.focus) return;
    host.classList.toggle('compact', host.getBoundingClientRect().top < -60);
  }, { passive: true });
  setInterval(() => {
    document.querySelectorAll('#smyk12146Cockpit .s46-clock').forEach((c) => {
      const m = Math.max(0, Math.round((Date.now() - Number(c.getAttribute('data-start'))) / 60000));
      c.textContent = `⏱ ${m < 120 ? `${m} min` : `${Math.round(m / 60)} h`} waiting — no response yet`;
    });
  }, 30000);
  async function boot() {
    const meta = await api('GET', '/api/v12146/sales-cockpit/meta');
    if (meta.ok) S.meta = meta;
    const obs = new MutationObserver(() => scheduleMount());
    obs.observe(document.body, { childList: true, subtree: true });
    scheduleMount();
  }
  window.smyk12146SalesCockpit = { state: S, mount, toggleFocus, reload: () => load() };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
