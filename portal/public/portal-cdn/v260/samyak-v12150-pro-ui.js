/* v12.1.50 (Gate 168) — Pages-Not-Popups registry · pixel-stable single-line tab bars · zero floating pills.
 * Rendering only: every workspace keeps its own server-side RBAC (/api/v12147/*, /api/v12148/*).
 *  - 🎓 Students → Student Pulse · Desk Team Scores · My Coach · Legacy Forms & Certificate Intake
 *  - 🏦 Accounts → Hub Expenses Matrix
 *  - 🤝 Partners → My Branch (Partner self-view) · Partner 360° · Hiring Copilot
 * Sub-tab visibility comes from the server's /me answers (role-scoped tabs); unknown → hidden. */
(function () {
  'use strict';
  if (window.SamyakPagesV12150) return;

  const PAGES = {
    STUDENTS: [
      { id: 'PULSE_V12150', label: 'Student Pulse', icon: '💗', src: 'desk', tab: 'PULSE' },
      { id: 'TEAM_SCORES_V12150', label: 'Desk Team Scores', icon: '📈', src: 'desk', tab: 'TEAM' },
      { id: 'COACH_V12150', label: 'My Coach', icon: '🎯', src: 'desk', tab: 'MY_DESK' },
      { id: 'LEGACY_FORMS_V12150', label: 'Legacy Forms & Cert Intake', icon: '🏅', src: 'desk', tab: 'FORMS' }
    ],
    ACCOUNTS: [
      { id: 'EXPENSES_MATRIX_V12150', label: 'Hub Expenses Matrix', icon: '🧾', src: 'desk', tab: 'EXPENSES' }
    ],
    PARTNERS: [
      { id: 'MY_BRANCH_V12150', label: 'My Branch', icon: '🏠', src: 'partner', tab: 'self' },
      { id: 'P360_V12150', label: 'Partner 360°', icon: '🤝', src: 'partner', tab: 'health' },
      { id: 'HIRING_V12150', label: 'Hiring Copilot', icon: '🧲', src: 'partner', tab: 'hiring' }
    ]
  };
  const allowed = { desk: null, partner: null };
  let loading = null;

  function loadAllowed() {
    if (loading) return loading;
    loading = (async () => {
      const wait = async (name) => { for (let i = 0; i < 40 && typeof window[name] !== 'function'; i++) await new Promise((r) => setTimeout(r, 250)); return typeof window[name] === 'function'; };
      const [d, p] = await Promise.all([
        wait('deskIntelTabsV12148').then((ok) => (ok ? window.deskIntelTabsV12148() : [])).catch(() => []),
        wait('partnerHiringTabsV12147').then((ok) => (ok ? window.partnerHiringTabsV12147() : [])).catch(() => [])
      ]);
      allowed.desk = new Set(d || []);
      allowed.partner = new Set(p || []);
      const S = window.STATE || {};
      if (['STUDENTS', 'ACCOUNTS', 'PARTNERS'].includes(S.activeTab) && (allowed.desk.size || allowed.partner.size) && typeof window.renderActiveStage === 'function') {
        try { window.renderActiveStage({ forceFresh: true }); } catch (_e) {}
      }
    })();
    return loading;
  }

  function tabsFor(vertical) {
    const list = PAGES[vertical] || [];
    if (allowed.desk === null) { loadAllowed(); return []; }
    return list.filter((p) => allowed[p.src] && allowed[p.src].has(p.tab)).map((p) => ({ id: p.id, label: p.label, icon: p.icon, cnt: '', iconHtml: `<span>${p.icon}</span>` }));
  }
  function has(vertical, sub) { return (PAGES[vertical] || []).some((p) => p.id === sub); }
  async function render(vertical, sub, host) {
    const p = (PAGES[vertical] || []).find((x) => x.id === sub);
    if (!p || !host) return false;
    host.setAttribute('data-v12150-page-host', sub);
    host.innerHTML = '<div class="card700" style="padding:14px;color:#475569">Loading…</div>';
    const fnName = p.src === 'desk' ? 'renderDeskIntelPageV12148' : 'renderPartnerHiringPageV12147';
    for (let i = 0; i < 40 && typeof window[fnName] !== 'function'; i++) await new Promise((r) => setTimeout(r, 250));
    if (typeof window[fnName] !== 'function') { host.innerHTML = '<div class="card700" style="padding:14px">This workspace could not load. Refresh the page.</div>'; return true; }
    await window[fnName](host, p.tab);
    return true;
  }
  window.SamyakPagesV12150 = { PAGES, tabsFor, has, render, loadAllowed };
  // Resolve the role-scoped page tabs as soon as the session bootstrap exists, so every sub-tab bar is complete on its
  // first paint (a bar that grows after first paint would move tabs).
  (function eagerAllowed() {
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      if (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) { clearInterval(t); loadAllowed(); }
      else if (n > 240) clearInterval(t);
    }, 250);
  })();

  // ---------------------------------------------------------------- single-line tab bars with More ▾
  // Any .smyk12128-tabs bar (Partners) stays on ONE line: buttons that do not fit move into a More ▾ menu.
  // The active tab is never moved (the order never changes on click).
  function collapseBar(bar) {
    if (!bar || bar.getAttribute('data-v12150-single') === '1') return;
    const btns = Array.from(bar.children).filter((b) => b.tagName === 'BUTTON');
    if (btns.length < 3) return;
    bar.setAttribute('data-v12150-single', '1');
    const more = document.createElement('span');
    more.className = 'smyk12150-more';
    more.innerHTML = '<button type="button" class="smyk12128-tab smyk12150-more-btn" aria-haspopup="true">More ▾</button><div class="smyk12150-more-pop" hidden></div>';
    bar.appendChild(more);
    const pop = more.querySelector('.smyk12150-more-pop');
    const avail = bar.clientWidth - 110;
    let used = 0; const overflow = [];
    // The split depends only on the bar's own buttons, never on which tab is active, so the visible row is identical on every click.
    btns.forEach((b) => { used += b.offsetWidth + 6; if (used > avail) overflow.push(b); });
    if (!overflow.length) { more.remove(); return; }
    overflow.forEach((b) => pop.appendChild(b));
    const activeInPop = overflow.find((b) => b.classList.contains('active'));
    const mb = more.querySelector('button');
    if (activeInPop) { mb.classList.add('active'); mb.textContent = (activeInPop.textContent || 'More').trim().slice(0, 28) + ' ▾'; }
    mb.addEventListener('click', (e) => { e.stopPropagation(); pop.hidden = !pop.hidden; });
    document.addEventListener('click', () => { pop.hidden = true; });
  }

  // ---------------------------------------------------------------- zero floating pills
  const FLOATING_IDS = ['s47Fab', 's48Fab'];
  function sweep() {
    FLOATING_IDS.forEach((id) => { const n = document.getElementById(id); if (n) n.remove(); });
    document.querySelectorAll('.smyk12128-tabs:not([data-v12150-single])').forEach(collapseBar);
  }

  const css = `
.smyk12128-tabs{flex-wrap:nowrap!important;overflow:visible;white-space:nowrap;position:relative}
.smyk12128-tabs>button{flex:0 0 auto}
.smyk12150-more{position:relative;display:inline-flex;flex:0 0 auto}
.smyk12150-more-pop{position:absolute;top:calc(100% + 4px);right:0;z-index:50;background:#fff;border:1px solid #e2e8f0;border-radius:10px;box-shadow:0 10px 24px rgba(15,23,42,.12);padding:6px;display:flex;flex-direction:column;gap:4px;min-width:220px}
.smyk12150-more-pop[hidden]{display:none}
.smyk12150-more-pop>button{text-align:left;width:100%}
.smyk700-subtab-tray{flex-wrap:nowrap!important}
[data-v12150-page-host]{min-width:0;max-width:100%}
`;
  const st = document.createElement('style'); st.id = 'smyk12150ProUiCss'; st.textContent = css; document.head.appendChild(st);

  let t = null;
  const mo = new MutationObserver(() => { if (t) return; t = setTimeout(() => { t = null; sweep(); }, 120); });
  function start() { sweep(); mo.observe(document.body, { childList: true, subtree: true }); loadAllowed(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
