/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.47 — Partner Support 360° · Partner Self-View ·
 * Guided Hiring Copilot · Repeat-Vacancy Retention Guard (Gate 165)
 *
 * One launcher (🤝 bottom-left) opens a drawer whose tabs follow /api/v12147/me:
 *  - 🏠 My Branch (Partner logins): Net Royalty 5-line card + Day 1–3 "Save 4%" banner with live countdown,
 *    1-click Razorpay (PARTNER_ROYALTY) + Other Mode / UTR / screenshot fallback, DM & Lead Source panel
 *    (Weekly / Monthly / All-Time), 4-step funnel vs anonymous network benchmark, course mix, collection
 *    health, top-5 overdue with 1-click call / WhatsApp, "What to Do This Week" coach card, GBP checklist.
 *  - 🤝 Partner 360° (CMD / Girish / Priyanka / Admins): Health Score list (slipping first), per-branch 360,
 *    Claimed-vs-Actuals live diff, 48-h escalation badge, Fraud & Leakage Watch (radar roles only).
 *  - 🧲 Hiring Copilot: traffic-light ticket list, new ticket with live retention-gate preview,
 *    Prior Vacancy History, Unlock & Approve / Reject / Hold (CMD / HR Head), 1-2-3 Sourcing Kit,
 *    screening card, WhatsApp anti-no-show templates, CSV importer.
 *  - Pre-submit Discount Warning on Partner admission / fee forms (fetch wrapper) + legacy Request-Trainer
 *    "Why did the previous person leave?" retry.
 * Every rule is enforced on the server; this file only shows what the server returns.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk12147Partner) return;
  window.__smyk12147Partner = true;

  const S = { me: null, tab: '', period: 'MONTH', self: null, health: null, p360: null, hiring: null, ticket: null, timer: null, branch: '' };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function inr(n) { return (Number(n) < 0 ? '−' : '') + '₹' + Math.abs(Math.round(Number(n || 0))).toLocaleString('en-IN'); }
  function toast(msg) { if (typeof window.toastV700 === 'function') window.toastV700(msg); else if (typeof window.showToast === 'function') window.showToast(msg); else { const t = document.createElement('div'); t.textContent = String(msg || ''); t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99997;background:#0f172a;color:#fff;border-radius:10px;padding:9px 14px;font:600 13px system-ui'; document.body.appendChild(t); setTimeout(() => t.remove(), 3200); } }
  const nativeFetch = window.fetch.bind(window);
  async function api(method, url, body) {
    try {
      const r = await nativeFetch(url, { method, credentials: 'include', cache: 'no-store',
        headers: Object.assign({ 'Content-Type': 'application/json' }, window.__smykViewAsEmail ? { 'X-Samyak-User': window.__smykViewAsEmail } : {}),
        body: body ? JSON.stringify(body) : undefined });
      let d = null; try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: `HTTP ${r.status}` });
    } catch (_e) { return { ok: false, httpStatus: 0, error: 'Network error' }; }
  }
  const BAND = { GREEN: '🟢', AMBER: '🟡', YELLOW: '🟡', RED: '🔴', CLOSED: '⚪' };

  // ---------------------------------------------------------------- styles
  const css = `
#s47Drawer{position:fixed;top:0;right:0;bottom:0;width:min(980px,100vw);z-index:99991;background:#f8fafc;box-shadow:-10px 0 30px rgba(0,0,0,.25);display:flex;flex-direction:column;font:13px system-ui;color:#0f172a}
#s47Drawer header{display:flex;gap:8px;align-items:center;padding:10px 14px;background:#0f172a;color:#fff}
#s47Drawer header b{flex:1}
#s47Drawer .s47tabs button,#s47Drawer .s47pill{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:5px 10px;margin:2px;cursor:pointer;font:inherit}
#s47Drawer .s47tabs button.on,#s47Drawer .s47pill.on{background:#2563eb;color:#fff;border-color:#2563eb}
#s47Body{flex:1;overflow:auto;padding:12px 14px}
#s47Drawer.s47page{position:static;inset:auto;width:100%;max-width:100%;z-index:auto;box-shadow:none;background:transparent;min-width:0}
#s47Drawer.s47page>header{display:none}
#s47Drawer.s47page #s47Body{overflow:visible;padding:0}
.s47ask textarea{width:100%;box-sizing:border-box;min-height:70px;border:1px solid #cbd5e1;border-radius:8px;padding:6px;font:inherit}
.s47card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin:0 0 12px}
.s47card h4{margin:0 0 8px;font-size:14px}
.s47grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
.s47t{width:100%;border-collapse:collapse}.s47t th,.s47t td{padding:5px 6px;border-bottom:1px solid #f1f5f9;text-align:left;vertical-align:top}.s47t th{font-size:11px;color:#64748b;text-transform:uppercase}
.s47num{text-align:right!important;font-variant-numeric:tabular-nums}
.s47banner{background:linear-gradient(90deg,#16a34a,#15803d);color:#fff;border-radius:12px;padding:12px;margin-bottom:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.s47banner b{font-size:15px}
.s47btn{border:0;border-radius:8px;padding:7px 12px;background:#2563eb;color:#fff;cursor:pointer;font:600 12px system-ui}
.s47btn.alt{background:#e2e8f0;color:#0f172a}.s47btn.red{background:#dc2626}.s47btn.green{background:#16a34a}
.s47muted{color:#64748b;font-size:12px}
.s47badge{display:inline-block;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700}
.s47badge.RED{background:#fee2e2;color:#991b1b}.s47badge.AMBER,.s47badge.YELLOW,.s47badge.WARNING{background:#fef3c7;color:#92400e}.s47badge.GREEN,.s47badge.NORMAL{background:#dcfce7;color:#166534}.s47badge.FROZEN_PENDING_CMD{background:#fee2e2;color:#991b1b}
.s47row{cursor:pointer}.s47row:hover{background:#f1f5f9}
.s47in{border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;font:inherit;width:100%;box-sizing:border-box}
.s47modal{position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center}
.s47modal>div{background:#fff;border-radius:14px;max-width:520px;width:92vw;padding:16px;font:13px system-ui;color:#0f172a}
textarea.s47in{min-height:90px}
`;
  function injectCss() { if (document.getElementById('s47Css')) return; const st = document.createElement('style'); st.id = 's47Css'; st.textContent = css; document.head.appendChild(st); }

  // ---------------------------------------------------------------- launcher + drawer
  async function boot() {
    injectCss();
    const me = await api('GET', '/api/v12147/me');
    if (!me || !me.ok) return;
    S.me = me;
    if (!(me.canSelfView || me.canSupport || me.canHiring)) return;
    // v12.1.50: no floating corner pill — My Branch / Partner 360° / Hiring Copilot are 🤝 Partners sub-tabs.
    installFetchGuards();
  }
  function tabs() {
    const t = [];
    if (S.me.canSelfView) t.push(['self', '🏠 My Branch']);
    if (S.me.canSupport) t.push(['health', '🤝 Partner 360°']);
    if (S.me.canHiring) t.push(['hiring', '🧲 Hiring Copilot']);
    return t;
  }
  // v12.1.50: render one workspace ('self' | 'health' | 'hiring') inline as a native page inside host.
  async function renderPage47(host, tab) {
    if (!host) return false;
    injectCss();
    if (!S.me) { const me = await api('GET', '/api/v12147/me'); if (!me || !me.ok) { host.innerHTML = `<div class="s47card">${esc((me && me.error) || 'Sign in required')}</div>`; return true; } S.me = me; }
    if (!tabs().some(([k]) => k === tab)) { host.innerHTML = '<div class="s47card s47muted">This workspace is not available for your role.</div>'; return true; }
    const stale = document.getElementById('s47Drawer'); if (stale && !host.contains(stale)) stale.remove();
    if (S.tab !== tab) { S.ticket = null; S.p360 = null; }
    S.tab = tab;
    host.innerHTML = '<div id="s47Drawer" class="s47page" data-v12150-page="1"><span class="s47tabs" hidden></span><div id="s47Body"></div></div>';
    await load();
    return true;
  }
  window.renderPartnerHiringPageV12147 = renderPage47;
  window.partnerHiringTabsV12147 = async function () {
    if (!S.me) { const me = await api('GET', '/api/v12147/me'); if (!me || !me.ok) return []; S.me = me; }
    return tabs().map(([k]) => k);
  };
  function openDrawer() {
    // v12.1.50: no slide-over — open the matching 🤝 Partners sub-tab page.
    const t = S.tab || (tabs()[0] || [])[0] || 'health';
    const sub = ({ self: 'MY_BRANCH_V12150', health: 'P360_V12150', hiring: 'HIRING_V12150' })[t] || 'P360_V12150';
    if (typeof window.navV700 === 'function') return window.navV700('PARTNERS', sub);
  }
  function renderTabs() {
    const host = document.querySelector('#s47Drawer .s47tabs'); if (!host) return;
    host.innerHTML = tabs().map(([k, l]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${l}</button>`).join('');
    host.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { S.tab = b.getAttribute('data-tab'); S.ticket = null; S.p360 = null; renderTabs(); load(); }));
  }
  function body(html) { const b = document.getElementById('s47Body'); if (b) b.innerHTML = html; return b; }
  async function load() {
    if (S.timer) { clearInterval(S.timer); S.timer = null; }
    body('<div class="s47muted">Loading…</div>');
    if (S.tab === 'self') return loadSelf();
    if (S.tab === 'health') return S.p360 ? render360() : loadHealth();
    if (S.tab === 'hiring') return S.ticket ? renderTicket() : loadHiring();
  }

  // ---------------------------------------------------------------- royalty card (shared)
  function royaltyCard(r) {
    if (!r) return '';
    if (!r.applicable) return `<div class="s47card"><h4>💰 Royalty</h4><div class="s47muted">${esc(r.note)}</div></div>`;
    const lines = (r.lines || []).map(l => `<tr><td>${l.n}. ${esc(l.label)}</td><td class="s47num"><b>${inr(l.rs)}</b></td></tr>`).join('');
    const extra = (r.arrearsRs || r.penaltyRs) ? `<div class="s47muted">Includes non-deductible arrears ${inr(r.arrearsRs)} and late penalty ${inr(r.penaltyRs)}.</div>` : '';
    const ds = r.deductionSources || {};
    return `<div class="s47card"><h4>💰 Net Royalty — ${esc(r.billingYm)} · ${r.slabPct}% slab (${r.effectiveRatePct}% applied)</h4>
      <table class="s47t">${lines}</table>${extra}
      <div class="s47muted">GST: ${esc(r.gstRegime)} · Deducted: paid Certificate/Book ${inr(ds.paidCertBookRs)} + exam pass-through ${inr(ds.examDeductionsRs)}${ds.pendingNotDeductedCount ? ` · ${ds.pendingNotDeductedCount} submitted charge(s) (${inr(ds.pendingNotDeductedRs)}) will be deducted once verified as paid` : ''}.<br>Never deducted: ${esc((r.nonDeductible || []).join(', '))}. ${esc(r.simNote || '')}</div></div>`;
  }
  function bannerHtml(r) {
    if (!r || !r.banner || !r.banner.show) return '';
    return `<div class="s47banner"><b>⏰ ${esc(r.banner.text)}</b><span id="s47Count" data-deadline="${esc(r.banner.deadlineIso)}"></span>
      <button class="s47btn green" data-pay="rzp">Pay ${inr(r.totalPayableRs)} now (Razorpay)</button><button class="s47btn alt" data-pay="other">Other mode + UTR</button></div>`;
  }
  function startCountdown() {
    const el = document.getElementById('s47Count'); if (!el) return;
    const dl = new Date(el.getAttribute('data-deadline')).getTime();
    const tick = () => { const ms = Math.max(0, dl - Date.now()); const h = Math.floor(ms / 3600000); const m = Math.floor((ms % 3600000) / 60000); const s = Math.floor((ms % 60000) / 1000); el.textContent = ms ? `${h}h ${m}m ${s}s left` : 'Deadline passed'; };
    tick(); S.timer = setInterval(tick, 1000);
  }
  function wirePay(host, branch, r) {
    host.querySelectorAll('[data-pay]').forEach(b => b.addEventListener('click', async () => {
      if (b.getAttribute('data-pay') === 'rzp') {
        b.disabled = true;
        const out = await api('POST', '/api/v693/razorpay/create-qr-and-link', { payload: { flowType: 'PARTNER_ROYALTY', branch, amountRs: r.totalPayableRs, course: `Royalty ${r.billingYm}` } });
        b.disabled = false;
        const url = out && out.order && out.order.shortUrl;
        if (url) window.open(url, '_blank', 'noopener'); else toast((out && out.error) || 'Could not start Razorpay — use Other mode + UTR.');
      } else otherModeModal(branch, r);
    }));
  }
  function otherModeModal(branch, r) {
    const m = modal(`<h3 style="margin:0 0 8px">Royalty paid by another mode</h3>
      <div class="s47muted">Amount ${inr(r.totalPayableRs)} for ${esc(r.billingYm)}. Accounts verifies the UTR and screenshot.</div>
      <label>UTR / reference<input class="s47in" data-f="utr" maxlength="40"></label>
      <label>Payment screenshot<input class="s47in" type="file" accept="image/*,application/pdf" data-f="ss"></label>
      <div style="margin-top:10px;text-align:right"><button class="s47btn alt" data-x>Cancel</button> <button class="s47btn" data-ok>Submit</button></div>`);
    m.querySelector('[data-x]').addEventListener('click', () => m.remove());
    m.querySelector('[data-ok]').addEventListener('click', async () => {
      const utr = m.querySelector('[data-f="utr"]').value.trim();
      if (utr.length < 6) return toast('Enter the UTR / reference number.');
      const f = m.querySelector('[data-f="ss"]').files[0];
      if (!f || f.size < 8 * 1024) return toast('Attach a clear payment screenshot (at least 8 KB).');
      const dataUrl = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(f); });
      const pr = await api('POST', '/api/v12147/partner/royalty-proof', { branch, dataUrl });
      if (!pr.ok) return toast(pr.error || 'Could not upload the screenshot.');
      const out = await api('POST', '/api/v12135/partners/payments', { branchCode: branch, category: 'ROYALTY', billingMonth: r.billingYm, grossFeeCollectionRs: r.netBaseRs, slabPct: r.slabPct, utrOrRef: utr, proofUrl: pr.proofUrl });
      if (out.ok) { toast('Submitted — Accounts will verify.'); m.remove(); } else toast(out.error || 'Could not submit.');
    });
  }
  function ask47(label, minLen) {
    return new Promise((resolve) => {
      const m = modal(`<div class="s47ask"><div style="font-weight:700;margin-bottom:8px;white-space:pre-line">${esc(label)}</div><textarea></textarea>
        <div class="s47muted" data-err style="color:#b91c1c;min-height:16px"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px"><button class="s47btn alt" data-x>Cancel</button><button class="s47btn" data-ok>OK</button></div></div>`);
      const ta = m.querySelector('textarea'); if (ta) ta.focus();
      const done = (v) => { m.remove(); resolve(v); };
      m.querySelector('[data-x]').addEventListener('click', () => done(null));
      m.querySelector('[data-ok]').addEventListener('click', () => { const v = (ta.value || '').trim(); if (minLen && v.length < minLen) { m.querySelector('[data-err]').textContent = `At least ${minLen} characters.`; return; } done(v); });
    });
  }
  function modal(html) { const m = document.createElement('div'); m.className = 's47modal'; m.innerHTML = `<div>${html}</div>`; document.body.appendChild(m); return m; }

  // ---------------------------------------------------------------- 🏠 My Branch
  async function loadSelf() {
    const br = S.branch || (S.me.partnerBranches[0] && S.me.partnerBranches[0].branch) || '';
    const d = await api('GET', `/api/v12147/partner/self?branch=${encodeURIComponent(br)}&period=${S.period}`);
    if (!d.ok) return body(`<div class="s47card">${esc(d.error || 'Could not load.')}</div>`);
    S.self = d; S.branch = d.branch;
    const pills = ['WEEK', 'MONTH', 'ALL'].map(p => `<button class="s47pill ${S.period === p ? 'on' : ''}" data-period="${p}">${{ WEEK: 'Weekly', MONTH: 'Monthly', ALL: 'All-Time' }[p]}</button>`).join('');
    const brSel = S.me.partnerBranches.length > 1 ? `<select class="s47in" style="width:auto" data-branch>${S.me.partnerBranches.map(b => `<option ${b.branch === d.branch ? 'selected' : ''}>${esc(b.branch)}</option>`).join('')}</select>` : `<b>${esc(d.branch)}</b>`;
    const dm = d.dmPanel.rows.filter(r => r.leads || r.admissions).map(r => `<tr><td>${esc(r.label)}</td><td class="s47num">${r.leads}</td><td class="s47num">${r.sharePct}%</td><td class="s47num">${r.visits}</td><td class="s47num">${r.admissions}</td><td class="s47num">${r.conversionPct}%</td><td>${r.trend} ${r.momPct == null ? '' : r.momPct + '%'}</td></tr>`).join('') || '<tr><td colspan="7" class="s47muted">No leads with a recorded source in this period.</td></tr>';
    const f = d.funnel; const bm = d.benchmark || {};
    const step = (label, v, rate, bmRate) => `<div class="s47card" style="margin:0"><div class="s47muted">${label}</div><div style="font-size:20px;font-weight:700">${v}</div>${rate == null ? '' : `<div class="s47muted">${rate}%${bmRate != null ? ` · healthy ${bmRate}%` : ''}</div>`}</div>`;
    const coach = (d.coachCard || []).map((a, i) => `<div class="s47row" data-coach="${esc(a.action)}" style="padding:6px 0">${i + 1}. ${esc(a.title)} →</div>`).join('');
    const ch = d.collectionHealth;
    const overdue = (d.topOverdue || []).map(o => `<tr><td>${esc(o.studentName)}<div class="s47muted">${esc(o.enrolmentId)} · ${esc(o.course || '')}</div></td><td class="s47num">${inr(o.balanceRs)}</td><td class="s47num">${o.daysOverdue}d</td><td>${o.callUrl ? `<a class="s47btn alt" href="${esc(o.callUrl)}">📞</a>` : ''} ${o.whatsappUrl ? `<a class="s47btn green" target="_blank" rel="noopener" href="${esc(o.whatsappUrl)}">💬</a>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="s47muted">No overdue students 🎉</td></tr>';
    const mix = (d.courseMix || []).map(m => `<tr><td>${esc(m.course)}</td><td class="s47num">${m.admissions}</td><td class="s47num">${inr(m.avgTicketRs)}</td></tr>`).join('');
    const host = body(`${bannerHtml(d.royalty)}
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">${brSel}<span class="s47badge GREEN">${esc(d.status)}</span><span style="flex:1"></span>${pills}</div>
      <div class="s47card" style="background:#fff7ed;border-color:#fed7aa">🔒 ${esc(d.feeLockNotice)}</div>
      <div class="s47grid"><div class="s47card" id="s47Coach"><h4>✅ What to Do This Week</h4>${coach}</div>${royaltyCard(d.royalty)}</div>
      <div class="s47card"><h4>📣 DM & Lead Source Performance — ${esc(d.periodLabel)}</h4><table class="s47t"><tr><th>Channel</th><th class="s47num">Leads</th><th class="s47num">Share</th><th class="s47num">Visits</th><th class="s47num">Admissions</th><th class="s47num">Conv.</th><th>vs prev</th></tr>${dm}</table></div>
      <div class="s47card" id="s47Funnel"><h4>🔻 Funnel vs ${bm.available ? esc(bm.label) : 'network'}</h4><div class="s47grid">${step('Leads', f.leads)}${step('Visits', f.visits, f.leadToVisitPct, bm.leadToVisitPct)}${step('Admissions', f.admissions, f.visitToAdmissionPct, bm.visitToAdmissionPct)}${step('Fee collected', inr(f.feeCollectedRs))}</div>${bm.available ? '' : `<div class="s47muted">${esc(bm.note || '')}</div>`}</div>
      <div class="s47grid"><div class="s47card" id="s47Overdue"><h4>⏳ Top 5 overdue</h4><table class="s47t">${overdue}</table></div>
        <div class="s47card"><h4>💳 Collection health</h4>Collected ${ch.collectedPct}% (${inr(ch.totalPaidRs)} of ${inr(ch.totalPayableRs)})<br>Overdue ${inr(ch.overdueRs)} · ${ch.overdueCount} students<br>This month ${inr(ch.collectedThisMonthRs)} · last month ${inr(ch.collectedLastMonthRs)}<br>Avg ticket ${inr(d.avgTicketRs)}</div>
        <div class="s47card"><h4>📚 Course mix</h4><table class="s47t"><tr><th>Course</th><th class="s47num">Adm.</th><th class="s47num">Avg ticket</th></tr>${mix}</table></div></div>
      <div class="s47grid" id="s47Dm"><div class="s47card"><h4>📍 Google Maps / GBP checklist</h4>${checklist('gbp', d.gbpChecklist)}</div><div class="s47card"><h4>🚀 Local DM growth checklist</h4>${checklist('dm', d.dmGrowthChecklist)}</div></div>
      <div class="s47muted">${(d.dataNotes || []).map(esc).join('<br>')}</div>`);
    host.querySelectorAll('[data-period]').forEach(b => b.addEventListener('click', () => { S.period = b.getAttribute('data-period'); load(); }));
    const sel = host.querySelector('[data-branch]'); if (sel) sel.addEventListener('change', () => { S.branch = sel.value; load(); });
    host.querySelectorAll('[data-coach]').forEach(b => b.addEventListener('click', () => {
      const a = b.getAttribute('data-coach');
      const target = { openPay: '.s47banner', openOverdue: '#s47Overdue', openFunnel: '#s47Funnel', openDmChecklist: '#s47Dm' }[a];
      const el = target && host.querySelector(target); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    wireChecklist(host); wirePay(host, d.branch, d.royalty || {}); startCountdown();
  }
  function checklist(key, items) {
    let st = {}; try { st = JSON.parse(localStorage.getItem('s47_' + key + '_' + S.branch) || '{}'); } catch (_e) { st = {}; }
    return (items || []).map((t, i) => `<label style="display:block;padding:3px 0"><input type="checkbox" data-ck="${key}" data-i="${i}" ${st[i] ? 'checked' : ''}> ${esc(t)}</label>`).join('');
  }
  function wireChecklist(host) {
    host.querySelectorAll('[data-ck]').forEach(c => c.addEventListener('change', () => {
      const k = 's47_' + c.getAttribute('data-ck') + '_' + S.branch; let st = {}; try { st = JSON.parse(localStorage.getItem(k) || '{}'); } catch (_e) { st = {}; }
      st[c.getAttribute('data-i')] = c.checked; try { localStorage.setItem(k, JSON.stringify(st)); } catch (_e) { /* ignore */ }
    }));
  }

  // ---------------------------------------------------------------- 🤝 Partner 360°
  async function loadHealth() {
    const d = await api('GET', '/api/v12147/partners/health');
    if (!d.ok) return body(`<div class="s47card">${esc(d.error || 'Could not load.')}</div>`);
    S.health = d;
    const rows = (d.partners || []).map(p => `<tr class="s47row" data-b="${esc(p.branch)}"><td>${BAND[p.band]} <b>${p.healthScore}</b></td><td>${esc(p.branch)}${p.escalate48h ? ` <span class="s47badge RED">⏱ ${p.tickets48h} > 48h → Girish/CMD</span>` : ''}<div class="s47muted">${esc(p.reasons.join(' · '))}</div></td><td class="s47num">${inr(p.collectedThisMonthRs)}<div class="s47muted">prev ${inr(p.collectedLastMonthRs)}</div></td><td class="s47num">${p.admissionsThisMonth}</td></tr>`).join('');
    const extra = S.me.canRadar ? '<button class="s47btn red" data-alerts>🚨 Royalty-impact alerts</button>' : '';
    const host = body(`<div class="s47card"><h4>Early-Warning Partner Health — ${d.total} active partners · 🔴 ${d.red} · 🟡 ${d.amber} · 🟢 ${d.green}</h4>${extra}
      <table class="s47t"><tr><th>Score</th><th>Branch</th><th class="s47num">Collected (month)</th><th class="s47num">Adm.</th></tr>${rows}</table></div>`);
    host.querySelectorAll('[data-b]').forEach(r => r.addEventListener('click', () => open360(r.getAttribute('data-b'))));
    const al = host.querySelector('[data-alerts]'); if (al) al.addEventListener('click', showAlerts);
  }
  async function showAlerts() {
    const d = await api('GET', '/api/v12147/partner-fee-lock/alerts');
    if (!d.ok) return toast(d.error || 'Not allowed.');
    const rows = d.alerts.map(a => `<tr><td>${esc(String(a.created_at).slice(0, 16).replace('T', ' '))}</td><td>${esc(a.branch)}</td><td>${esc(a.reduction_kind)}<div class="s47muted">${esc(a.field_label)}: ${esc(a.old_value)} → ${esc(a.new_value)}</div></td><td>${esc(a.decision)}</td><td>${esc(a.status)}</td></tr>`).join('') || '<tr><td colspan="5" class="s47muted">No alerts.</td></tr>';
    body(`<div class="s47card"><h4>🚨 ${esc(d.label)} (route: ${esc(d.routeTo)})</h4><button class="s47btn alt" data-back>← Back</button><table class="s47t"><tr><th>When</th><th>Branch</th><th>What</th><th>Decision</th><th>Status</th></tr>${rows}</table></div>`)
      .querySelector('[data-back]').addEventListener('click', () => load());
  }
  async function open360(branch) {
    body('<div class="s47muted">Loading 360°…</div>');
    const d = await api('GET', `/api/v12147/partners/${encodeURIComponent(branch)}/360x`);
    if (!d.ok) return body(`<div class="s47card">${esc(d.error || 'Could not load.')}</div>`);
    S.p360 = d; render360();
  }
  function render360() {
    const d = S.p360; const h = d.healthScore;
    const cva = d.claimedVsActuals || { rows: [] };
    const cvaRows = cva.rows.map(r => `<tr><td>${esc(r.label)}</td><td class="s47num">${r.claimed == null ? '—' : r.claimed}</td><td class="s47num">${r.actual}</td><td class="s47num">${r.gap == null ? '' : r.gap}</td><td>${r.flag ? '<span class="s47badge RED">Gap</span>' : ''}</td></tr>`).join('');
    const fw = d.fraudWatch ? `<div class="s47card"><h4>🛡 Fraud & Leakage Watch <span class="s47badge ${d.fraudWatch.band}">${BAND[d.fraudWatch.band]} ${d.fraudWatch.band}</span></h4>
      ${(d.fraudWatch.flags || []).map(f => `<div>${BAND[f.sev]} ${esc(f.text)}</div>`).join('') || '<div class="s47muted">No anomalies.</div>'}
      <div class="s47muted">Discount 30d ${d.fraudWatch.stats.avgDiscountPct30d == null ? '—' : d.fraudWatch.stats.avgDiscountPct30d + '%'} vs network median ${d.fraudWatch.stats.networkMedianDiscountPct == null ? '—' : d.fraudWatch.stats.networkMedianDiscountPct + '%'} · high-discount 90d ${d.fraudWatch.stats.highDiscountCount90d} · reduction/cancel attempts 30d ${d.fraudWatch.stats.reductionAttempts30d} · back-dated ${d.fraudWatch.stats.backdatedPct}% · dup UTR ${d.fraudWatch.stats.duplicateUtr} · dup proof ${d.fraudWatch.stats.duplicateProof}</div>
      <button class="s47btn alt" data-radar>Drill down</button></div>` : '';
    const tk = (d.tickets48h || []).map(t => `<div>⏱ ${esc(t.ticketId)} · ${esc(t.subject)} · ${t.ageHours}h · → ${esc(t.escalateTo)}</div>`).join('') || '<div class="s47muted">No ticket older than 48 h.</div>';
    const rr = d.retentionRisk || { band: 'GREEN', reasons: [] };
    const host = body(`<button class="s47btn alt" data-back>← All partners</button>
      <h3 style="margin:8px 0">${esc(d.branch)} <span class="s47badge ${h.band}">${BAND[h.band]} Health ${h.score}</span> <span class="s47badge ${rr.band}">Retention ${BAND[rr.band]}</span>${d.escalationBadge ? ` <span class="s47badge RED">${esc(d.escalationBadge)}</span>` : ''}</h3>
      <div class="s47muted">${esc(h.reasons.join(' · '))}</div>
      <div class="s47grid">${royaltyCard(d.royalty)}${fw}</div>
      <div class="s47card"><h4>🧾 Claimed vs Portal Actuals (Pre-Meeting Intake)</h4>${cva.note ? `<div class="s47muted">${esc(cva.note)}</div>` : ''}<table class="s47t"><tr><th>Field</th><th class="s47num">Claimed</th><th class="s47num">Actual</th><th class="s47num">Gap</th><th></th></tr>${cvaRows}</table>
        <div class="s47grid" style="margin-top:8px">${['totalLeads', 'visits', 'admissions', 'duesCollectedRs'].map(k => `<label>${k}<input class="s47in" data-claim="${k}" type="number" min="0"></label>`).join('')}</div><button class="s47btn" data-check>Check claims</button><div id="s47Diff"></div></div>
      <div class="s47card"><h4>🎫 Support tickets > 48 h</h4>${tk}</div>
      ${rr.reasons.length ? `<div class="s47card"><h4>🧲 Repeat-vacancy risk</h4>${rr.reasons.map(esc).join('<br>')}</div>` : ''}`);
    host.querySelector('[data-back]').addEventListener('click', () => { S.p360 = null; load(); });
    host.querySelector('[data-check]').addEventListener('click', async () => {
      const claim = {}; host.querySelectorAll('[data-claim]').forEach(i => { if (i.value !== '') claim[i.getAttribute('data-claim')] = Number(i.value); });
      const out = await api('POST', `/api/v12147/partners/${encodeURIComponent(d.branch)}/claimed-diff`, claim);
      host.querySelector('#s47Diff').innerHTML = out.ok ? out.rows.map(r => `<div>${r.flag ? '🔴' : '🟢'} ${esc(r.label)}: claimed ${r.claimed == null ? '—' : r.claimed} vs actual ${r.actual}</div>`).join('') : esc(out.error);
    });
    const rd = host.querySelector('[data-radar]');
    if (rd) rd.addEventListener('click', async () => {
      const r = await api('GET', `/api/v12147/partners/${encodeURIComponent(d.branch)}/fraud-radar`);
      if (!r.ok) return toast(r.error || 'Not allowed.');
      modal(`<h3 style="margin:0 0 8px">Fee-lock events — ${esc(d.branch)}</h3>${(r.events || []).map(e => `<div>${esc(String(e.created_at).slice(0, 10))} · ${esc(e.reduction_kind)} · ${esc(e.field_label)} ${esc(e.old_value)} → ${esc(e.new_value)} · ${esc(e.decision)}</div>`).join('') || '<div class="s47muted">No events.</div>'}<div style="text-align:right;margin-top:10px"><button class="s47btn alt" data-x>Close</button></div>`)
        .querySelector('[data-x]').addEventListener('click', ev => ev.target.closest('.s47modal').remove());
    });
  }

  // ---------------------------------------------------------------- 🧲 Hiring Copilot
  async function loadHiring() {
    const d = await api('GET', '/api/v12147/hiring/tickets');
    if (!d.ok) return body(`<div class="s47card">${esc(d.error || 'Could not load.')}</div>`);
    S.hiring = d;
    const rows = (d.tickets || []).map(t => `<tr class="s47row" data-t="${esc(t.ticketId)}"><td>${BAND[t.trafficLight] || ''}</td><td><b>${esc(t.roleTitle)}</b><div class="s47muted">${esc(t.branch)}</div></td><td><span class="s47badge ${esc(t.retentionGateLevel)}">${esc(t.retentionGateLevel)}</span><div class="s47muted">6m ${t.prior6m} · 12m ${t.prior12m}</div></td><td>${esc(t.status)}<div class="s47muted">${esc((t.alarms || []).slice(0, 2).join(' · '))}</div></td><td class="s47num">${t.channelsPosted}</td></tr>`).join('') || '<tr><td colspan="5" class="s47muted">No open tickets.</td></tr>';
    const host = body(`<div class="s47grid"><div class="s47card"><h4>Open tickets — 🔴 ${d.red} · 🟡 ${d.yellow} · 🟢 ${d.green} · 🧊 frozen ${d.frozen}</h4>
        <button class="s47btn" data-new>＋ New hiring ticket</button> ${S.me.canImportCandidates ? '<button class="s47btn alt" data-import>⬆ Import candidates CSV</button>' : ''} ${S.me.canSupport || S.me.canUnlockRetention ? '<button class="s47btn alt" data-risk>Branch retention risk</button>' : ''}</div></div>
      <div class="s47card"><table class="s47t"><tr><th></th><th>Role / branch</th><th>Retention gate</th><th>Status / alarms</th><th class="s47num">Posted</th></tr>${rows}</table></div>`);
    host.querySelectorAll('[data-t]').forEach(r => r.addEventListener('click', () => openTicket(r.getAttribute('data-t'))));
    host.querySelector('[data-new]').addEventListener('click', newTicketModal);
    const im = host.querySelector('[data-import]'); if (im) im.addEventListener('click', importModal);
    const rk = host.querySelector('[data-risk]'); if (rk) rk.addEventListener('click', async () => {
      const r = await api('GET', '/api/v12147/hiring/retention-risk'); if (!r.ok) return toast(r.error || 'Not allowed.');
      modal(`<h3 style="margin:0 0 8px">Branch Retention Risk</h3><div style="max-height:60vh;overflow:auto">${r.branches.filter(b => b.band !== 'GREEN').map(b => `<div>${BAND[b.band]} <b>${esc(b.branch)}</b> — ${esc(b.reasons.join('; '))}</div>`).join('') || '<div class="s47muted">All branches green.</div>'}</div><div style="text-align:right;margin-top:10px"><button class="s47btn alt" data-x>Close</button></div>`)
        .querySelector('[data-x]').addEventListener('click', ev => ev.target.closest('.s47modal').remove());
    });
  }
  function newTicketModal() {
    const defBranch = (S.me.partnerBranches[0] && S.me.partnerBranches[0].branch) || '';
    const m = modal(`<h3 style="margin:0 0 8px">New hiring ticket</h3>
      <label>Branch<input class="s47in" data-f="branch" value="${esc(defBranch)}" placeholder="ST - City - Area"></label>
      <label>Role<input class="s47in" data-f="role" placeholder="e.g. AutoCAD Trainer, Counsellor, Telecaller"></label>
      <div id="s47Gate" class="s47muted" style="margin:6px 0"></div>
      <label id="s47WhyWrap" style="display:none">Why did the previous person leave? (required)<textarea class="s47in" data-f="why"></textarea></label>
      <label>Urgency<select class="s47in" data-f="urg"><option>Immediate</option><option>This Week</option><option>Upcoming Batch</option></select></label>
      <label>Notes<textarea class="s47in" data-f="notes"></textarea></label>
      <div style="text-align:right;margin-top:10px"><button class="s47btn alt" data-x>Cancel</button> <button class="s47btn" data-ok>Create</button></div>`);
    const g = k => m.querySelector(`[data-f="${k}"]`);
    let tmr = null;
    const preview = async () => {
      const b = g('branch').value.trim(); const r = g('role').value.trim(); if (!b || r.length < 3) return;
      const p = await api('GET', `/api/v12147/hiring/gate-preview?branch=${encodeURIComponent(b)}&role=${encodeURIComponent(r)}`);
      const el = m.querySelector('#s47Gate');
      if (!p.ok) { el.textContent = p.error || ''; return; }
      el.innerHTML = `<span class="s47badge ${p.gate.level}">${p.gate.level}</span> ${esc(p.gate.reason)} · 6m ${p.gate.count6m} · 12m ${p.gate.count12m}` + (p.history.length ? `<table class="s47t"><tr><th>Raised</th><th>Status</th><th>Hired</th><th>Joined</th><th>Exit</th><th>Tenure</th></tr>${p.history.map(h => `<tr><td>${esc(h.dateRaised)}</td><td>${esc(h.finalStatus)}</td><td>${esc(h.personHired)}</td><td>${esc(h.joiningDate)}</td><td>${esc(h.exitDate)}</td><td>${h.tenureDays == null ? '' : h.tenureDays + 'd'}</td></tr>`).join('')}</table>` : '');
      m.querySelector('#s47WhyWrap').style.display = p.gate.level === 'WARNING' ? 'block' : 'none';
    };
    ['branch', 'role'].forEach(k => g(k).addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(preview, 450); }));
    m.querySelector('[data-x]').addEventListener('click', () => m.remove());
    m.querySelector('[data-ok]').addEventListener('click', async () => {
      const out = await api('POST', '/api/v12147/hiring/tickets', { branch: g('branch').value.trim(), roleTitle: g('role').value.trim(), urgency: g('urg').value, notes: g('notes').value, previousExitReason: g('why').value });
      if (out.ok) { toast(out.message || 'Created.'); m.remove(); openTicket(out.ticketId); }
      else { if (out.code === 'PREVIOUS_EXIT_REASON_REQUIRED_V12147') m.querySelector('#s47WhyWrap').style.display = 'block'; toast(out.error || 'Could not create.'); }
    });
  }
  function importModal() {
    const m = modal(`<h3 style="margin:0 0 8px">Import candidates (CSV / Excel → Save as CSV)</h3>
      <label>Source<select class="s47in" data-f="src"><option>APNA</option><option>WORKINDIA</option><option>NAUKRI</option><option>INDEED</option><option>LINKEDIN</option><option>OTHER</option></select></label>
      <label>File<input class="s47in" type="file" accept=".csv,.txt,.tsv" data-f="file"></label>
      <div class="s47muted">Name + Phone/Email columns are auto-detected; duplicates (same phone / email) are skipped; salary / CTC columns are never imported.</div>
      <div id="s47Imp" style="margin:6px 0"></div>
      <div style="text-align:right"><button class="s47btn alt" data-x>Close</button> <button class="s47btn alt" data-dry>Preview</button> <button class="s47btn" data-ok>Import</button></div>`);
    const run = async (dry) => {
      const f = m.querySelector('[data-f="file"]').files[0]; if (!f) return toast('Choose a CSV file.');
      const text = await f.text();
      const out = await api('POST', '/api/v12147/hiring/candidates/import', { source: m.querySelector('[data-f="src"]').value, csvText: text, dryRun: dry });
      m.querySelector('#s47Imp').innerHTML = out.ok ? `${dry ? 'Preview' : 'Imported'}: ${out.parsed} rows · new ${out.inserted} · duplicates ${out.duplicates} · invalid ${out.invalid} · columns ${esc(out.mappedColumns.join(', '))}` : esc(out.error);
    };
    m.querySelector('[data-x]').addEventListener('click', () => m.remove());
    m.querySelector('[data-dry]').addEventListener('click', () => run(true));
    m.querySelector('[data-ok]').addEventListener('click', () => run(false));
  }
  async function openTicket(id) {
    body('<div class="s47muted">Loading ticket…</div>');
    const d = await api('GET', `/api/v12147/hiring/tickets/${encodeURIComponent(id)}`);
    if (!d.ok) return body(`<div class="s47card">${esc(d.error || 'Could not load.')}</div>`);
    S.ticket = d; renderTicket();
  }
  function renderTicket() {
    const d = S.ticket; const t = d.ticket; const r = d.retention; const k = d.sourcingKit || {};
    const hist = d.priorHistory.rows.map(h => `<tr><td>${esc(h.dateRaised)}</td><td>${esc(h.finalStatus)}</td><td>${esc(h.personHired)}</td><td>${esc(h.joiningDate)}</td><td>${esc(h.exitDate)}</td><td class="s47num">${h.tenureDays == null ? '' : h.tenureDays}</td></tr>`).join('') || '<tr><td colspan="6" class="s47muted">No earlier vacancy for this branch + role.</td></tr>';
    const unlock = r.level === 'FROZEN_PENDING_CMD' && r.canUnlock ? `<div style="margin-top:8px"><textarea class="s47in" data-note placeholder="Mandatory decision note (≥ 5 characters)"></textarea><button class="s47btn green" data-dec="UNLOCK">Unlock & Approve</button> <button class="s47btn red" data-dec="REJECT">Reject</button> <button class="s47btn alt" data-dec="HOLD">Hold</button></div>` : '';
    const pool = (k.step1PoolMatches || []).map(c => `<tr><td>${esc(c.name)}<div class="s47muted">${esc(c.roleTags || '')} · ${esc(c.city || '')} · ${esc(c.source)}</div></td><td class="s47num">${c.matchScore}</td><td>${esc(c.phone)}<div class="s47muted">${c.lastContactedAt ? 'last ' + esc(String(c.lastContactedAt).slice(0, 10)) : 'never contacted'}</div></td><td>${c.callUrl ? `<a class="s47btn alt" data-act="CALL" data-c="${esc(c.candidateId)}" href="${esc(c.callUrl)}">📞</a>` : ''} ${c.whatsappUrl ? `<a class="s47btn green" data-act="WHATSAPP" data-c="${esc(c.candidateId)}" target="_blank" rel="noopener" href="${esc(c.whatsappUrl)}">💬</a>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="s47muted">No internal match ≥ 30 — use Steps 2 and 3.</td></tr>';
    const kit = k.step2PostingKit || {};
    const chans = (k.step2Channels || []).map(c => `<tr><td>${esc(c.label)}<div class="s47muted">${esc(c.region)} · ${esc(c.costHint)}</div></td><td><a class="s47btn alt" target="_blank" rel="noopener" href="${esc(c.url)}">Open</a></td><td><label><input type="checkbox" data-post="${esc(c.channelId)}" ${c.postedAt ? 'checked' : ''}> ✓ Posted${c.postedAt ? ' ' + esc(String(c.postedAt).slice(0, 16).replace('T', ' ')) : ''}</label></td></tr>`).join('');
    const xr = (k.step3XRay || []).map(x => `<a class="s47btn alt" target="_blank" rel="noopener" href="${esc(x.url)}">${esc(x.label)}</a>`).join(' ');
    const sc = d.screeningCard.questions.map((q, i) => `<div>${i + 1}. ${esc(q)}</div>`).join('');
    const wa = d.whatsappTemplates.map(w => `<div style="margin:6px 0"><b>${esc(w.label)}</b><div class="s47muted" style="white-space:pre-wrap">${esc(w.text)}</div><button class="s47btn alt" data-copy="${esc(w.text)}">Copy</button></div>`).join('');
    const todo = d.whatToDoNow.map((a, i) => `<div>${i + 1}. ${esc(a.title)}</div>`).join('');
    const tabsKit = kit.whatsappEnglish ? `<div><button class="s47pill on" data-kit="whatsappEnglish">WA/FB/IG · English</button><button class="s47pill" data-kit="whatsappHinglish">Hinglish</button><button class="s47pill" data-kit="linkedinJd">LinkedIn / portal JD</button><button class="s47pill" data-kit="newspaperClassified">Newspaper</button></div><textarea class="s47in" data-kittext>${esc(kit.whatsappEnglish)}</textarea><button class="s47btn alt" data-copykit>Copy</button>` : '';
    const host = body(`<button class="s47btn alt" data-back>← Tickets</button>
      <h3 style="margin:8px 0">${BAND[d.trafficLight] || ''} ${esc(t.roleTitle)} — ${esc(t.branch)} <span class="s47badge ${esc(r.level)}">${esc(r.level)}</span></h3>
      <div class="s47muted">${esc(t.ticketId)} · ${esc(t.status)} · raised ${esc(String(t.raisedAt).slice(0, 10))} · ${esc((d.alarms || []).join(' · '))}</div>
      <div class="s47grid"><div class="s47card"><h4>⚡ What to Do Right Now</h4>${todo}</div>
        <div class="s47card"><h4>🔁 Prior Vacancy History — 6m ${d.priorHistory.count6m} · 12m ${d.priorHistory.count12m}</h4><div class="s47muted">${esc(r.reason || '')}${r.decision ? ` · ${esc(r.decision)} by ${esc(r.unlockedBy)}: ${esc(r.unlockNote)}` : ''}</div>${unlock}
          <table class="s47t"><tr><th>Raised</th><th>Status</th><th>Hired</th><th>Joined</th><th>Exit</th><th class="s47num">Days</th></tr>${hist}</table></div></div>
      ${k.locked ? `<div class="s47card" style="background:#fee2e2">🧊 ${esc(k.reason)}</div>` : `
      <div class="s47card"><h4>Step 1 · Internal pool auto-match</h4><table class="s47t"><tr><th>Candidate</th><th class="s47num">Match</th><th>Phone</th><th></th></tr>${pool}</table></div>
      <div class="s47card"><h4>Step 2 · Posting kit + local sourcing directory</h4>${tabsKit}<table class="s47t" style="margin-top:8px">${chans}</table></div>
      <div class="s47card"><h4>Step 3 · Google X-Ray + CSV import</h4>${xr} ${S.me.canImportCandidates ? '<button class="s47btn" data-import>⬆ Import CSV</button>' : ''}</div>`}
      <div class="s47grid"><div class="s47card"><h4>📋 5-question call screening (${esc(d.screeningCard.family)})</h4>${sc}</div><div class="s47card"><h4>💬 Anti-no-show WhatsApp</h4>${wa}</div></div>
      <div class="s47card"><h4>📝 Log activity</h4>${['CALL', 'INTERVIEW_SCHEDULED', 'INTERVIEW_DONE', 'NO_SHOW', 'OFFER', 'JOINED', 'NOTE'].map(a => `<button class="s47btn alt" data-log="${a}">${a.replace(/_/g, ' ')}</button>`).join(' ')}
        ${S.me.canRecordOutcome ? `<div class="s47grid" style="margin-top:8px"><label>Hired<input class="s47in" data-o="hiredCandidateName" value="${esc(t.hiredCandidateName || '')}"></label><label>Joined<input class="s47in" type="date" data-o="joinedAt"></label><label>Exited<input class="s47in" type="date" data-o="exitedAt"></label><label>Exit reason<input class="s47in" data-o="exitReason"></label><label>Offer<select class="s47in" data-o="offerStatus"><option></option><option>OFFERED</option><option>ACCEPTED</option><option>AT_RISK</option><option>DECLINED</option><option>JOINED</option></select></label><label>Planned joining<input class="s47in" type="date" data-o="joiningDatePlanned"></label></div><button class="s47btn" data-outcome>Save outcome</button>` : ''}</div>`);
    host.querySelector('[data-back]').addEventListener('click', () => { S.ticket = null; load(); });
    host.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', async () => {
      const note = host.querySelector('[data-note]').value.trim();
      const out = await api('POST', `/api/v12147/hiring/tickets/${encodeURIComponent(t.ticketId)}/retention-decision`, { decision: b.getAttribute('data-dec'), note });
      if (out.ok) { toast('Decision saved.'); openTicket(t.ticketId); } else toast(out.error || 'Not allowed.');
    }));
    host.querySelectorAll('[data-post]').forEach(c => c.addEventListener('change', async () => {
      const out = await api('POST', `/api/v12147/hiring/tickets/${encodeURIComponent(t.ticketId)}/channel-posts`, { channelId: c.getAttribute('data-post'), posted: c.checked });
      if (!out.ok) { c.checked = !c.checked; toast(out.error || 'Could not save.'); }
    }));
    host.querySelectorAll('[data-act]').forEach(a => a.addEventListener('click', () => { api('POST', `/api/v12147/hiring/tickets/${encodeURIComponent(t.ticketId)}/activity`, { activity: a.getAttribute('data-act'), candidateId: a.getAttribute('data-c') }); }));
    host.querySelectorAll('[data-log]').forEach(b => b.addEventListener('click', async () => {
      const note = await ask47('Note (optional)', 0);
      if (note === null) return;
      const out = await api('POST', `/api/v12147/hiring/tickets/${encodeURIComponent(t.ticketId)}/activity`, { activity: b.getAttribute('data-log'), note });
      if (out.ok) openTicket(t.ticketId); else toast(out.error || 'Could not save.');
    }));
    host.querySelectorAll('[data-kit]').forEach(b => b.addEventListener('click', () => { host.querySelectorAll('[data-kit]').forEach(x => x.classList.remove('on')); b.classList.add('on'); host.querySelector('[data-kittext]').value = kit[b.getAttribute('data-kit')] || ''; }));
    const ck = host.querySelector('[data-copykit]'); if (ck) ck.addEventListener('click', () => copy(host.querySelector('[data-kittext]').value));
    host.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => copy(b.getAttribute('data-copy'))));
    const im = host.querySelector('[data-import]'); if (im) im.addEventListener('click', importModal);
    const oc = host.querySelector('[data-outcome]'); if (oc) oc.addEventListener('click', async () => {
      const bodyO = {}; host.querySelectorAll('[data-o]').forEach(i => { if (i.value) bodyO[i.getAttribute('data-o')] = i.value; });
      const out = await api('POST', `/api/v12147/hiring/tickets/${encodeURIComponent(t.ticketId)}/hire-outcome`, bodyO);
      if (out.ok) { toast('Saved.'); openTicket(t.ticketId); } else toast(out.error || 'Could not save.');
    });
  }
  function copy(text) { try { navigator.clipboard.writeText(text).then(() => toast('Copied.'), () => toast('Copy blocked by the browser — select the text and copy.')); } catch (_e) { toast('Copy blocked by the browser — select the text and copy.'); } }

  // ---------------------------------------------------------------- fetch guards (discount warning + legacy hiring reason)
  const ADMISSION_RE = /\/api\/(v735\/forms\/submit|v1215\/forms\/(new-admission|due-fee))(\?|$)/;
  function installFetchGuards() {
    if (window.__s47FetchWrapped) return; window.__s47FetchWrapped = true;
    const prev = window.fetch;
    window.fetch = async function (input, init) {
      const url = typeof input === 'string' ? input : (input && input.url) || '';
      const method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (method !== 'POST' || !ADMISSION_RE.test(url) || !init || typeof init.body !== 'string') return prev.apply(this, arguments);
      let parsed = null; try { parsed = JSON.parse(init.body); } catch (_e) { parsed = null; }
      if (!parsed) return prev.apply(this, arguments);
      const p = parsed.payload && typeof parsed.payload === 'object' ? parsed.payload : parsed;
      const ft = String(parsed.formType || p.formType || (/new-admission/.test(url) ? 'NEW_ADMISSION' : '')).toUpperCase();
      // 1) Partner pre-submit discount warning (admission forms only)
      if (S.me && S.me.isPartnerLogin && ft === 'NEW_ADMISSION' && !parsed.__s47Ack) {
        const agreed = Number(String(p.netTotalFeeRs || p.totalFeeRs || p.agreedFeeRs || p.netFeeRs || '').replace(/[₹,\s]/g, '')) || 0;
        const course = p.course || p.courseName || p.course_name || '';
        const branch = p.branch || parsed.branch || '';
        if (agreed > 0) {
          const chk = await api('POST', '/api/v12147/partner/discount-check', { branch, course, agreedFeeRs: agreed, formType: ft });
          if (chk.ok) {
            const okGo = await confirmDiscount(chk);
            if (!okGo) return new Response(JSON.stringify({ ok: false, cancelled: true, error: 'Submission cancelled — please review the fee.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
            api('POST', '/api/v12147/partner/discount-check', { branch, course, agreedFeeRs: agreed, formType: ft, enrolmentId: p.enrolmentId || '', ack: true });
          }
        }
      }
      const res = await prev.apply(this, arguments);
      // 2) Legacy Request-Trainer: repeat vacancy needs a reason → ask once and resend
      if (ft === 'REQUEST_TRAINER' && res.status === 400) {
        let j = null; try { j = await res.clone().json(); } catch (_e) { j = null; }
        if (j && j.code === 'PREVIOUS_EXIT_REASON_REQUIRED_V12147') {
          const why = (await ask47(`${j.gate && j.gate.reason ? j.gate.reason + '\n' : ''}Why did the previous person leave?`, 5)) || '';
          if (why.trim().length >= 5) {
            if (parsed.payload && typeof parsed.payload === 'object') parsed.payload.previousExitReason = why.trim(); else parsed.previousExitReason = why.trim();
            return prev.call(this, input, Object.assign({}, init, { body: JSON.stringify(parsed) }));
          }
        }
      }
      return res;
    };
  }
  function confirmDiscount(chk) {
    return new Promise(resolve => {
      const listed = chk.listedFeeRs ? inr(chk.listedFeeRs) : 'not in catalogue';
      const m = modal(`<h3 style="margin:0 0 8px">⚠️ Check the fee before you submit</h3>
        <table class="s47t"><tr><td>Course</td><td><b>${esc(chk.course || '—')}</b></td></tr><tr><td>Listed fee${chk.listedTier ? ` (${esc(chk.listedTier.replace('_', '-').toLowerCase())})` : ''}</td><td><b>${listed}</b></td></tr>
        <tr><td>Agreed fee</td><td><b>${inr(chk.agreedFeeRs)}</b></td></tr><tr><td>Discount</td><td><b style="color:${chk.severity === 'HIGH' ? '#dc2626' : '#0f172a'}">${chk.discountPct == null ? '—' : chk.discountPct + '%'}</b></td></tr></table>
        <div class="s47card" style="background:#fff7ed;margin-top:8px">🔒 ${esc(chk.lockNotice)} <b>Royalty is calculated on this amount.</b></div>
        <div style="text-align:right"><button class="s47btn alt" data-x>Go back & edit</button> <button class="s47btn" data-ok>I confirm — submit</button></div>`);
      m.querySelector('[data-x]').addEventListener('click', () => { m.remove(); resolve(false); });
      m.querySelector('[data-ok]').addEventListener('click', () => { m.remove(); resolve(true); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 1200)); else setTimeout(boot, 1200);
})();
