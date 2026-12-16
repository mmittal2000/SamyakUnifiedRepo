/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.58 (Gate 177) — universal action feedback · drafts · approvals status lock
 *  - window.SamyakActV12158.run(btn, fn)   3-state buttons: ⏳ Saving… → green ✓ + banner → red written error,
 *                                           button re-enabled (never a silent dead click).
 *  - window.SamyakActV12158.ask(anchor, o)  inline confirm / reason strip under the clicked control (ZERO popups —
 *                                           replaces window.confirm / window.prompt, which browsers can block).
 *  - window.SamyakActV12158.banner(msg, k)  non-blocking banner pinned under the top bar (no overlay, no modal).
 *  - window.SamyakDraftsV12158              per-user localStorage autosave keyed by record id (14-day TTL).
 *  - Approvals status lock                  an APPROVED row never shows an Approve button (green ✓ Approved badge);
 *                                           a REJECTED row shows red ✕ Rejected — on every approvals surface.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk12158Ux) return;
  window.__smyk12158Ux = true;

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function viewerEmail() { const b = window.STATE && window.STATE.bootstrap; return String((b && b.viewer && b.viewer.email) || 'me').toLowerCase(); }

  // ------------------------------------------------------------------ CSS ----
  const css = document.createElement('style');
  css.id = 'smyk12158UxCss';
  css.textContent = `
.smyk158-busy{opacity:.75;cursor:progress!important}
.smyk158-ok{background:#16a34a!important;border-color:#16a34a!important;color:#fff!important}
.smyk158-err{background:#fff!important;border-color:#dc2626!important;color:#b91c1c!important}
.smyk158-errtxt{display:block;color:#b91c1c;font-size:11.5px;font-weight:700;margin-top:4px;white-space:normal}
.smyk158-ask{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;white-space:normal}
.smyk158-ask input{flex:1 1 200px;padding:6px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:12.5px}
.smyk158-ask button{padding:5px 11px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-weight:800;font-size:12px;cursor:pointer}
.smyk158-ask button[data-ok]{background:#0f172a;color:#fff;border-color:#0f172a}
.smyk158-ask button[data-ok].danger{background:#dc2626;border-color:#dc2626}
#smyk158Banner{position:fixed;left:50%;transform:translateX(-50%);top:64px;z-index:99990;display:flex;flex-direction:column;gap:6px;pointer-events:none;max-width:min(560px,92vw)}
#smyk158Banner > div{pointer-events:auto;padding:9px 14px;border-radius:10px;font-size:13px;font-weight:800;box-shadow:0 6px 20px rgba(15,23,42,.18)}
#smyk158Banner .ok{background:#dcfce7;color:#166534;border:1px solid #86efac}
#smyk158Banner .err{background:#fee2e2;color:#991b1b;border:1px solid #fca5a5}
#smyk158Banner .info{background:#e0f2fe;color:#075985;border:1px solid #7dd3fc}
.smyk158-badge{display:inline-flex;gap:4px;align-items:center;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:900;white-space:nowrap}
.smyk158-badge.ok{background:#dcfce7;color:#166534}
.smyk158-badge.bad{background:#fee2e2;color:#991b1b}
.smyk158-locked{display:none!important}`;
  (document.head || document.documentElement).appendChild(css);

  // --------------------------------------------------------------- banner ----
  function banner(msg, kind) {
    let host = document.getElementById('smyk158Banner');
    if (!host) { host = document.createElement('div'); host.id = 'smyk158Banner'; host.setAttribute('role', 'status'); host.setAttribute('aria-live', 'polite'); document.body.appendChild(host); }
    const el = document.createElement('div');
    el.className = kind === 'error' ? 'err' : kind === 'info' ? 'info' : 'ok';
    el.textContent = String(msg || '');
    host.appendChild(el);
    while (host.children.length > 3) host.firstChild.remove();
    setTimeout(() => { el.remove(); }, kind === 'error' ? 7000 : 3500);
    return el;
  }

  // ------------------------------------------------------- 3-state button ----
  async function run(btn, fn, opts) {
    const o = opts || {};
    if (!btn || btn.disabled && btn.getAttribute('data-smyk158') === 'busy') return { ok: false, error: 'busy' };
    const label = btn.getAttribute('data-smyk158-label') || btn.innerHTML;
    btn.setAttribute('data-smyk158-label', label);
    const errOld = btn.parentNode && btn.parentNode.querySelector(':scope > .smyk158-errtxt'); if (errOld) errOld.remove();
    btn.classList.remove('smyk158-ok', 'smyk158-err');
    btn.classList.add('smyk158-busy'); btn.disabled = true; btn.setAttribute('data-smyk158', 'busy'); btn.setAttribute('aria-busy', 'true');
    btn.innerHTML = esc(o.busyText || '⏳ Saving…');
    let r;
    try { r = await fn(); } catch (e) { r = { ok: false, error: (e && e.message) || 'Something went wrong' }; }
    btn.classList.remove('smyk158-busy'); btn.removeAttribute('aria-busy');
    if (r && r.ok) {
      btn.classList.add('smyk158-ok'); btn.innerHTML = esc(o.okText || '✓ Done'); btn.setAttribute('data-smyk158', 'done');
      banner(o.okBanner || (r && r.message) || '✓ Saved', 'ok');
      if (!o.keepDone) setTimeout(() => { if (btn.isConnected) { btn.classList.remove('smyk158-ok'); btn.innerHTML = label; btn.disabled = false; btn.removeAttribute('data-smyk158'); } }, 2500);
    } else {
      const msg = (r && (r.error || r.message)) || 'Could not save — please try again.';
      btn.classList.add('smyk158-err'); btn.innerHTML = label; btn.disabled = false; btn.setAttribute('data-smyk158', 'error');
      const t = document.createElement('span'); t.className = 'smyk158-errtxt'; t.textContent = `✕ ${msg}`;
      if (btn.parentNode) btn.parentNode.insertBefore(t, btn.nextSibling);
      banner(`✕ ${msg}`, 'error');
    }
    return r || { ok: false };
  }

  // ------------------------------------------------------ inline confirm ----
  // Resolves { ok:true, note } on confirm, null on cancel. o.reason: 'required' | 'optional' | undefined (confirm only).
  function ask(anchor, o) {
    const opt = o || {};
    return new Promise((resolve) => {
      const host = (anchor && anchor.closest('td, [data-o157], .smyk156-lr, li, div')) || (anchor && anchor.parentNode) || document.body;
      const old = host.querySelector(':scope > .smyk158-ask'); if (old) old.remove();
      const box = document.createElement('div');
      box.className = 'smyk158-ask';
      box.innerHTML = `<span style="font-size:12px;font-weight:800;">${esc(opt.label || 'Confirm?')}</span>${opt.reason ? `<input type="text" maxlength="400" placeholder="${esc(opt.placeholder || (opt.reason === 'required' ? 'Reason (required)' : 'Note (optional)'))}">` : ''}<button type="button" data-ok class="${opt.danger ? 'danger' : ''}">${esc(opt.okLabel || 'Confirm')}</button><button type="button" data-no>Cancel</button><span class="smyk158-errtxt" data-er style="display:inline;margin:0"></span>`;
      host.appendChild(box);
      const inp = box.querySelector('input');
      const done = (v) => { box.remove(); resolve(v); };
      const ok = () => { const v = inp ? inp.value.trim() : ''; if (opt.reason === 'required' && !v) { box.querySelector('[data-er]').textContent = 'Please write a reason.'; return; } done({ ok: true, note: v }); };
      box.querySelector('[data-ok]').addEventListener('click', (ev) => { ev.stopPropagation(); ok(); });
      box.querySelector('[data-no]').addEventListener('click', (ev) => { ev.stopPropagation(); done(null); });
      box.addEventListener('click', (ev) => ev.stopPropagation());
      if (inp) inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') ok(); if (ev.key === 'Escape') done(null); });
      try { (inp || box.querySelector('[data-ok]')).focus({ preventScroll: true }); } catch (_e) { /* ignore */ }
    });
  }

  window.SamyakActV12158 = { run, ask, banner };

  // -------------------------------------------------------------- drafts ----
  const DRAFT_TTL = 14 * 86400 * 1000;
  const dKey = (k) => `smyk12158_draft:${viewerEmail()}:${k}`;
  const Drafts = {
    get(k) { try { const o = JSON.parse(localStorage.getItem(dKey(k)) || 'null'); if (!o || Date.now() - o.at > DRAFT_TTL) return ''; return String(o.v || ''); } catch (_e) { return ''; } },
    set(k, v) { try { if (!v) localStorage.removeItem(dKey(k)); else localStorage.setItem(dKey(k), JSON.stringify({ v: String(v).slice(0, 5000), at: Date.now() })); } catch (_e) { /* quota */ } },
    clear(k) { try { localStorage.removeItem(dKey(k)); } catch (_e) { /* ignore */ } },
    bind(field, k) {
      if (!field || field.__smyk158Draft === k) return;
      field.__smyk158Draft = k;
      const saved = Drafts.get(k);
      if (saved && !field.value) { field.value = saved; field.setAttribute('data-smyk158-restored', '1'); field.title = 'Draft restored — saved on this device'; }
      let t = null;
      field.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => Drafts.set(k, field.value), 300); });
    }
  };
  window.SamyakDraftsV12158 = Drafts;
  try { // prune expired drafts once per load
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith('smyk12158_draft:')) { try { const o = JSON.parse(localStorage.getItem(k)); if (!o || Date.now() - o.at > DRAFT_TTL) localStorage.removeItem(k); } catch (_e) { localStorage.removeItem(k); } }
    }
  } catch (_e) { /* ignore */ }

  // ---------------------------------------------------- approvals lock ----
  // Rows on approvals surfaces whose STATUS reads APPROVED / REJECTED lose their Approve (and Reject) controls and
  // show a decided badge instead. AI auto-approved rows (Reject / Reconsider by design) are left alone.
  const SURFACES = '[data-v12157-approvals], [data-smyk156-list="approvals"], [data-v12156-legacy-approvals], [data-smyk12143-item], #smyk12144bBody, #smyk12143OnbConsoleHost, [data-smyk12144-approvals]';
  const ROWS = 'tr, .smyk156-lr, [data-smyk156-row], [data-o157], [data-smyk12143-item]';
  const APPROVE_RE = /^\s*(✅\s*)?(approve|approve all|approve \(|gate\s*\d.*approve)/i;
  const REJECT_RE = /^\s*(✖|✕|❌)?\s*reject/i;
  function rowStatusText(row) {
    const parts = [];
    row.querySelectorAll('.smyk156-tag, .sev710-pill, [data-status], .w, td').forEach((n) => {
      if (n.closest('button')) return;
      if (n.querySelector && n.querySelector('button')) return;
      parts.push(n.getAttribute && n.getAttribute('data-status') ? n.getAttribute('data-status') : n.textContent);
    });
    return parts.join(' | ');
  }
  function lockRow(row) {
    if (!row || row.getAttribute('data-smyk158-lock') === '1') return;
    const kind = row.getAttribute('data-smyk156-kind') || '';
    if (/auto157/.test(kind) || row.closest('[data-auto157], [data-smyk156-list="auto157"]')) return;
    const txt = rowStatusText(row);
    const approved = /(^|[\s|(])(APPROVED(_ACTIVE)?|✓ Approved|AUTO-APPROVED BY HUMAN)(?=$|[\s|),.])/.test(txt) && !/PENDING/i.test(txt.replace(/APPROVED/g, ''));
    const rejected = /(^|[\s|(])(REJECTED|✕ Rejected)(?=$|[\s|),.])/.test(txt);
    if (!approved && !rejected) return;
    let hid = 0;
    row.querySelectorAll('button, [role="button"]').forEach((b) => {
      const t = (b.textContent || '').trim(); const ti = (b.getAttribute('title') || b.getAttribute('aria-label') || '').trim();
      const act = b.getAttribute('data-smyk156-act') || b.getAttribute('data-oact') || b.getAttribute('data-act') || '';
      if (APPROVE_RE.test(t) || /^approve/i.test(ti) || /^approve/i.test(act) || (rejected && (REJECT_RE.test(t) || /^reject/i.test(ti) || /^reject/i.test(act)))) { b.classList.add('smyk158-locked'); hid++; }
    });
    if (!hid) return;
    row.setAttribute('data-smyk158-lock', '1');
    const by = row.getAttribute('data-decided-by') || ''; const at = row.getAttribute('data-decided-at') || '';
    const badge = document.createElement('span');
    badge.className = `smyk158-badge ${approved ? 'ok' : 'bad'}`;
    badge.textContent = approved ? `✓ Approved${by ? ' · ' + by : ''}${at ? ' · ' + at : ''}` : `✕ Rejected${at ? ' · ' + at : ''}`;
    const actCell = row.querySelector('.smyk156-acts, td:last-child, span:last-child') || row;
    actCell.insertBefore(badge, actCell.firstChild);
  }
  let lockRaf = 0;
  function scan() {
    lockRaf = 0;
    document.querySelectorAll(SURFACES).forEach((s) => s.querySelectorAll(ROWS).forEach(lockRow));
  }
  const mo = new MutationObserver(() => { if (!lockRaf) lockRaf = requestAnimationFrame(scan); });
  function start() { try { mo.observe(document.body, { childList: true, subtree: true }); scan(); } catch (_e) { /* ignore */ } }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);

  // ------------------------------------------- approvals History (decided) ----
  // Rendered by the Tasks hub (Approvals & Flags → 📜 History). Pending stays pending-only.
  window.SamyakApprovalsHistoryV12158 = {
    async render(el) {
      el.innerHTML = '<div class="card700" style="padding:14px;color:#64748b;">Loading decided approvals…</div>';
      let d = null;
      try {
        const r = await fetch('/api/v12158/approvals/history', { credentials: 'include', cache: 'no-store', headers: window.__smykViewAsEmail ? { 'X-Samyak-User': window.__smykViewAsEmail } : {} });
        d = await r.json().catch(() => null);
      } catch (_e) { d = null; }
      if (!d || !d.ok) { el.innerHTML = `<div class="card700" style="padding:14px;color:#b91c1c;">${esc((d && d.error) || 'History unavailable.')}</div>`; return; }
      const inr = (n) => (n == null ? '—' : '₹' + Number(n || 0).toLocaleString('en-IN'));
      el.innerHTML = `<div class="card700" style="padding:10px 14px;">
        <div style="font-weight:900;margin-bottom:8px;">📜 Decided approvals <span style="font-size:12px;color:#64748b;font-weight:700;">${d.counts.APPROVED} approved · ${d.counts.REJECTED} rejected</span></div>
        ${d.items.length ? `<div style="overflow:auto;"><table class="tbl700" style="width:100%;font-size:12.5px;"><thead><tr><th>Decision</th><th>Request · ID</th><th>Branch</th><th>Queue</th><th>Amount</th><th>By · When</th><th>Reason</th></tr></thead><tbody>
          ${d.items.map((x) => `<tr data-smyk158-history="1"><td>${x.decision === 'APPROVED' ? '<span class="smyk158-badge ok">✓ Approved</span>' : x.decision === 'REJECTED' ? '<span class="smyk158-badge bad">✕ Rejected</span>' : `<span class="smyk158-badge">${esc(String(x.status || '').replace(/_/g, ' '))}</span>`}</td>
            <td><strong>${esc(x.title)}</strong><div style="font-size:11px;color:#64748b;">${esc(x.id)}</div></td><td>${esc(x.branch)}</td><td>${esc(x.queue)}</td><td>${x.compensationRedacted ? '🔒' : inr(x.amountRs)}</td>
            <td>${esc(x.decidedBy || '—')}<div style="font-size:11px;color:#64748b;">${esc(x.decidedAt || '')}</div></td><td style="white-space:normal;max-width:280px;">${esc(x.reason || '')}</td></tr>`).join('')}
        </tbody></table></div>` : '<div style="color:#64748b;font-size:12.5px;">Nothing decided yet.</div>'}</div>`;
    }
  };
})();
