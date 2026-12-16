/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.59 (Gate 178) — universal click-to-edit + legacy archive UI
 *
 *  1. window.SamyakInlineEditV12159 — ONE click-to-edit standard for every list view:
 *       click cell → input / select in place (zero popups) · Enter or 💾 saves · Esc cancels
 *       ⏳ Saving… → ✓ Saved (green flash) or a red error that KEEPS the typed text
 *       after save the cell returns to read-only in the SAME row, SAME order, SAME scroll / page.
 *     Declarative opt-in for any table: <td data-smyk-edit='{"url":"/api/..","id":"X","idKey":"recordId","field":"name","type":"text"}'>
 *  2. Franchise → Shows & Inauguration: every cell is click-to-edit (R95), Esc cancels the row editor.
 *  3. Ctrl+K (CMD / Meghna / Monika only): "🗄 Legacy Archive (Read-Only)" group, parallel and non-blocking.
 *     Everyone else: the legacy endpoint is never called (0 ms).
 *  4. Admin → 🗄 Legacy Student Search (same endpoint, same 3 people).
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__smyk12159Ux) return;
  window.__smyk12159Ux = true;

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function viewer() { return (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || (window.STATE && window.STATE.viewer) || {}; }
  async function api(method, url, body) {
    try {
      const r = await fetch(url, { method, credentials: 'include', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      let d = null; try { d = await r.json(); } catch (_e) { d = null; }
      return Object.assign({ httpStatus: r.status }, d || { ok: false, error: `HTTP ${r.status}` });
    } catch (_e) { return { ok: false, httpStatus: 0, error: 'Network error' }; }
  }

  function injectCss() {
    if (document.getElementById('smyk12159Css')) return;
    const st = document.createElement('style');
    st.id = 'smyk12159Css';
    st.textContent = `
.smyk159-ie{display:flex;gap:4px;align-items:center;min-width:0;width:100%}
.smyk159-ie input,.smyk159-ie select,.smyk159-ie textarea{flex:1;min-width:70px;border:1px solid #93c5fd;border-radius:6px;padding:3px 6px;font:inherit;font-size:12.5px;background:#fff;color:#0f172a}
.smyk159-ie button{border:1px solid #cbd5e1;background:#fff;border-radius:6px;padding:2px 7px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
.smyk159-ie button[data-ie-save]{background:#1d4ed8;color:#fff;border-color:#1d4ed8}
.smyk159-ie .smyk159-err{color:#b91c1c;font-size:11.5px;font-weight:700;white-space:normal}
.smyk159-saved{animation:smyk159flash 1.4s ease-out}
@keyframes smyk159flash{0%{background:#bbf7d0}100%{background:transparent}}
[data-ie],[data-smyk-edit],[data-s59-k]{cursor:text}
[data-ie]:hover,[data-smyk-edit]:hover,[data-s59-k]:hover{outline:1px dashed #93c5fd;outline-offset:-2px}
.smyk159-lg{border-top:1px solid #e2e8f0;margin-top:4px;padding-top:4px}
.smyk159-lg h4{margin:4px 10px;font-size:11.5px;font-weight:800;color:#475569;letter-spacing:.02em}
.smyk159-lg .it{display:block;width:100%;text-align:left;border:0;background:transparent;padding:7px 10px;font-size:13px;cursor:pointer;border-radius:8px;color:inherit}
.smyk159-lg .it:hover{background:#f1f5f9}
.smyk159-lv{margin:2px 10px 8px;padding:8px 10px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;font-size:12.5px;display:grid;grid-template-columns:130px 1fr;gap:3px 10px}
.smyk159-lv b{color:#475569;font-weight:700}
.smyk159-ro{display:inline-block;font-size:10.5px;font-weight:800;background:#fef3c7;color:#92400e;border-radius:999px;padding:1px 7px;margin-left:6px}
#smyk12159LegacyPanel table{width:100%;border-collapse:collapse;font-size:12.5px}
#smyk12159LegacyPanel th,#smyk12159LegacyPanel td{border-bottom:1px solid #eef2f7;padding:6px 8px;text-align:left;vertical-align:top}
#smyk12159LegacyPanel tr.r{cursor:pointer}#smyk12159LegacyPanel tr.r:hover{background:#f8fafc}`;
    document.head.appendChild(st);
  }

  // --------------------------------------------------------------------------------------------------
  // 1. Universal click-to-edit
  // --------------------------------------------------------------------------------------------------
  function flashSaved(el) {
    if (!el) return;
    el.classList.remove('smyk159-saved'); void el.offsetWidth; el.classList.add('smyk159-saved');
    const t = document.createElement('span'); t.textContent = ' ✓ Saved'; t.style.cssText = 'color:#15803d;font-weight:800;font-size:11.5px;';
    el.appendChild(t); setTimeout(() => t.remove(), 1400);
  }
  /**
   * open(cell, { type: text|number|date|datetime-local|select|textarea, value, options, minLength, save(v) → {ok,error}, done() })
   * The cell keeps its box (no reflow of the row order); scroll offset is held during the save.
   */
  function open(cell, spec) {
    injectCss();
    if (!cell || cell.querySelector('.smyk159-ie')) return;
    const original = cell.innerHTML;
    const val = spec.value == null ? '' : String(spec.value);
    let field;
    if (spec.type === 'select') field = `<select data-ie-in>${(spec.options || []).map((o) => { const v = typeof o === 'object' ? o.value : o; const l = typeof o === 'object' ? o.label : o; return `<option value="${esc(v)}" ${String(v) === val ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
    else if (spec.type === 'textarea') field = `<textarea data-ie-in rows="2">${esc(val)}</textarea>`;
    else field = `<input data-ie-in type="${esc(spec.type || 'text')}" value="${esc(val)}" />`;
    cell.innerHTML = `<span class="smyk159-ie">${field}<button type="button" data-ie-save>💾 Save</button><button type="button" data-ie-cancel title="Esc">✕</button></span>`;
    const box = cell.querySelector('.smyk159-ie');
    const inp = cell.querySelector('[data-ie-in]');
    const saveBtn = cell.querySelector('[data-ie-save]');
    box.addEventListener('click', (ev) => ev.stopPropagation());
    let busy = false;
    const restore = () => { cell.innerHTML = original; };
    const commit = async () => {
      if (busy) return;
      const v = inp.value;
      const err = box.querySelector('.smyk159-err'); if (err) err.remove();
      if (spec.minLength && String(v).trim().length < spec.minLength) { box.insertAdjacentHTML('beforeend', `<span class="smyk159-err">At least ${spec.minLength} characters</span>`); inp.focus(); return; }
      if (String(v) === val) { restore(); return; }
      busy = true; saveBtn.disabled = true; saveBtn.textContent = '⏳ Saving…'; inp.disabled = true;
      const y = window.scrollY;
      let r;
      try { r = await spec.save(v); } catch (e) { r = { ok: false, error: (e && e.message) || 'Could not save' }; }
      busy = false;
      if (!r || !r.ok) {
        // Red error, typed text kept, still editable.
        saveBtn.disabled = false; saveBtn.textContent = '💾 Retry'; inp.disabled = false; inp.focus();
        box.insertAdjacentHTML('beforeend', `<span class="smyk159-err">✕ ${esc((r && r.error) || 'Could not save')}</span>`);
        return;
      }
      if (typeof spec.done === 'function') spec.done(v);
      else { cell.textContent = spec.display ? spec.display(v) : v; flashSaved(cell); }
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    };
    saveBtn.addEventListener('click', commit);
    cell.querySelector('[data-ie-cancel]').addEventListener('click', restore);
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); restore(); }
      else if (ev.key === 'Enter' && spec.type !== 'textarea') { ev.preventDefault(); commit(); }
      else if (ev.key === 'Enter' && spec.type === 'textarea' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); commit(); }
    });
    inp.focus();
    if (inp.select && spec.type !== 'select') try { inp.select(); } catch (_e) { /* date inputs */ }
  }
  function replaceRowInPlace(row, html, after) {
    const y = window.scrollY;
    const t = document.createElement('div'); t.innerHTML = html.trim();
    const nr = t.firstElementChild; if (!nr) return;
    row.replaceWith(nr); if (after) after(nr);
    window.scrollTo(0, y);
  }
  window.SamyakInlineEditV12159 = { open, flashSaved, replaceRowInPlace, version: 'v12.1.59' };

  // Declarative opt-in: data-smyk-edit='{"url":..,"id":..,"idKey":"recordId","field":"x","type":"text","options":[..]}'
  document.addEventListener('click', (ev) => {
    const cell = ev.target.closest && ev.target.closest('[data-smyk-edit]');
    if (!cell || ev.target.closest('.smyk159-ie, a, button:not([data-smyk-edit])')) return;
    let spec; try { spec = JSON.parse(cell.getAttribute('data-smyk-edit')); } catch (_e) { return; }
    if (!spec || !spec.url || !spec.field) return;
    ev.stopPropagation(); ev.preventDefault();
    open(cell, {
      type: spec.type || 'text', options: spec.options, minLength: spec.minLength,
      value: spec.value != null ? spec.value : cell.textContent.trim(),
      save: async (v) => { const body = Object.assign({}, spec.extra || {}, { [spec.idKey || 'id']: spec.id, [spec.field]: v }); const r = await api(spec.method || 'POST', spec.url, body); return r.ok ? { ok: true } : { ok: false, error: r.error }; },
      done: (v) => { cell.textContent = v; spec.value = v; cell.setAttribute('data-smyk-edit', JSON.stringify(spec)); flashSaved(cell); }
    });
  }, true);

  // --------------------------------------------------------------------------------------------------
  // 2. Shows & Inauguration (R95): click any cell → inline edit → save → same row, same place.
  // --------------------------------------------------------------------------------------------------
  const SHOW_COLS = { 1: ['eventType', 'select'], 2: ['eventName', 'text'], 3: ['eventDate', 'date'], 4: ['salesTeamAssigned', 'text'], 5: ['partnerInteractions', 'textarea'] };
  document.addEventListener('click', (ev) => {
    const td = ev.target.closest && ev.target.closest('tr[data-smyk930-show] > td');
    if (!td || ev.target.closest('button, a, input, select, textarea, .smyk159-ie')) return;
    const tr = td.parentElement;
    if (tr.querySelector('[data-save]')) return; // full-row editor already open
    const idx = Array.prototype.indexOf.call(tr.children, td);
    const col = SHOW_COLS[idx]; if (!col) return;
    const id = tr.getAttribute('data-smyk930-show');
    const cache = window.__smyk930ShowsCache || [];
    const rec = cache.find((x) => x.recordId === id); if (!rec) return;
    const [k, type] = col;
    open(td, {
      type, value: k === 'eventDate' ? String(rec[k] || '').slice(0, 10) : rec[k],
      options: ['Franchise Show / Exhibition', 'Branch Inauguration'].concat(['Franchise Show / Exhibition', 'Branch Inauguration'].includes(rec.eventType) ? [] : [rec.eventType]),
      minLength: k === 'eventName' ? 1 : 0,
      save: async (v) => {
        const r = await api('POST', '/api/v93/franchise/shows-inaugurations', { recordId: id, [k]: v });
        if (!r.ok) return { ok: false, error: r.error };
        Object.assign(rec, r.record || { [k]: v });
        return { ok: true };
      },
      done: () => { td.innerHTML = k === 'eventName' ? `<strong>${esc(rec[k])}</strong>` : esc(rec[k]); if (k === 'partnerInteractions') td.style.fontSize = '11.5px'; flashSaved(td); }
    });
  });
  // Esc cancels the v12.1.58 full-row Shows editor too.
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    const tr = ev.target && ev.target.closest && ev.target.closest('tr[data-smyk930-show]');
    const c = tr && tr.querySelector('[data-cancel]');
    if (c) { ev.preventDefault(); c.click(); }
  });

  // --------------------------------------------------------------------------------------------------
  // 3 + 4. Legacy archive (CMD / Meghna / Monika)
  // --------------------------------------------------------------------------------------------------
  const LEGACY = { allowed: null, pending: null };
  function maybeEligible() { const v = viewer(); return Boolean(v.isCmd || v.isEffectiveCmd || v.isSubAdmin || /sub-?admin/i.test(String(v.role || ''))); }
  function legacyAllowed() {
    if (LEGACY.allowed !== null) return Promise.resolve(LEGACY.allowed);
    if (!maybeEligible()) { LEGACY.allowed = false; return Promise.resolve(false); }
    if (!LEGACY.pending) LEGACY.pending = api('GET', '/api/v12159/status').then((r) => { LEGACY.allowed = Boolean(r && r.ok && r.legacyArchive); return LEGACY.allowed; });
    return LEGACY.pending;
  }
  function legacyQueryOk(q) {
    const s = String(q || '').trim();
    const d = s.replace(/\D/g, '');
    if (d.length >= 10) return true;                                   // 10-digit mobile
    if (/\d/.test(s) && d.length >= 3 && s.length >= 4) return true;   // enrolment id
    return s.replace(/[^A-Za-z]/g, '').length >= 3;                     // 3+ char name
  }
  function rs(n) { return n == null ? '—' : '₹' + Number(n).toLocaleString('en-IN'); }
  function legacyViewHtml(x) {
    return `<div class="smyk159-lv" data-s59-lv="${esc(x.archiveId)}"><b>Student</b><span>${esc(x.studentName)} <span class="smyk159-ro">READ-ONLY · LEGACY</span></span>
      <b>Enrolment ID</b><span>${esc(x.enrolmentId || '—')}</span><b>Mobile</b><span>${esc(x.mobile10 || '—')}</span>
      <b>Branch</b><span>${esc(x.branch || '—')}</span><b>Course</b><span>${esc(x.courseName || '—')}</span>
      <b>Admission date</b><span>${esc(x.admissionDate || '—')}</span><b>Fee / Paid / Balance</b><span>${rs(x.totalFee)} / ${rs(x.feePaid)} / ${rs(x.balance)}</span>
      <b>Status</b><span>${esc(x.status || '—')}</span><b>Source</b><span>Dashboard Sheet · ${esc(x.sourceTab)} row ${esc(x.sourceRow)}</span></div>`;
  }
  let legacySeq = 0;
  async function paintCmdkLegacy(q) {
    const box = document.querySelector('#smyk1200CmdkOv .smyk1200-cmdk');
    if (!box) return;
    let g = document.getElementById('smyk12159LegacyGroup');
    if (!legacyQueryOk(q)) { if (g) g.remove(); return; }
    if (!(await legacyAllowed())) return; // never calls the legacy endpoint for anyone else
    const seq = ++legacySeq;
    const r = await api('GET', `/api/v12159/legacy-students/search?q=${encodeURIComponent(q)}&limit=8`);
    if (seq !== legacySeq) return;
    g = document.getElementById('smyk12159LegacyGroup');
    if (!g) { g = document.createElement('div'); g.id = 'smyk12159LegacyGroup'; g.className = 'smyk159-lg'; box.appendChild(g); }
    const items = (r && r.ok && r.items) || [];
    if (!items.length) { g.innerHTML = '<h4>🗄 Legacy Archive (Read-Only)</h4><div style="padding:4px 10px 8px;font-size:12px;color:#64748b;">No legacy record.</div>'; return; }
    g.innerHTML = `<h4>🗄 Legacy Archive (Read-Only) · ${items.length}</h4>${items.map((x, i) => `<button type="button" class="it" data-s59-li="${i}">🗄 ${esc(x.studentName)} <small style="opacity:.7">· ${esc(x.enrolmentId || x.mobileMasked)} · ${esc(x.branch)} · ${esc(x.courseName)}</small></button>`).join('')}`;
    g.querySelectorAll('[data-s59-li]').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const x = items[Number(b.getAttribute('data-s59-li'))];
      const openEl = g.querySelector(`[data-s59-lv="${CSS.escape(x.archiveId)}"]`);
      if (openEl) { openEl.remove(); return; }
      b.insertAdjacentHTML('afterend', legacyViewHtml(x));
    }));
  }
  // Hook the v12.0.0 Ctrl+K palette without touching it: listen to its input, render our own group below the list.
  document.addEventListener('input', (ev) => {
    if (!ev.target || ev.target.id !== 'smyk1200CmdkIn') return;
    if (LEGACY.allowed === false) return;
    const q = ev.target.value;
    clearTimeout(paintCmdkLegacy.t);
    paintCmdkLegacy.t = setTimeout(() => { paintCmdkLegacy(q); }, 120);
  }, true);

  // Admin → 🗄 Legacy Student Search (full-page lookup, inline read-only view)
  function legacyPanelHtml() {
    return `<div id="smyk12159LegacyPanel" class="card700" style="border-top:4px solid #92400e;margin-bottom:12px;">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;"><h3 style="margin:0;font-size:16px;font-weight:900;">🗄 Legacy Student Search <span class="smyk159-ro">READ-ONLY</span></h3>
      <span style="font-size:12px;color:#64748b;">Historical students from the Dashboard Sheet. Kept apart from live students, revenue, dues, attendance and reports.</span></div>
      <div style="display:flex;gap:8px;margin:10px 0;"><input data-s59-lq type="search" placeholder="10-digit mobile, enrolment ID or name (3+ letters)" style="flex:1;max-width:460px;border:1px solid #cbd5e1;border-radius:8px;padding:7px 10px;font-size:13px;" /></div>
      <div data-s59-lres style="font-size:12.5px;color:#64748b;">Type to search.</div></div>`;
  }
  function bindLegacyPanel(panel) {
    const inp = panel.querySelector('[data-s59-lq]'); const out = panel.querySelector('[data-s59-lres]');
    let t = null; let seq = 0;
    inp.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(async () => {
        const q = inp.value.trim();
        if (!legacyQueryOk(q)) { out.innerHTML = 'Type a 10-digit mobile, an enrolment ID or 3+ letters of a name.'; return; }
        const my = ++seq; out.textContent = '⏳ Searching…';
        const r = await api('GET', `/api/v12159/legacy-students/search?q=${encodeURIComponent(q)}&limit=50`);
        if (my !== seq) return;
        if (!r.ok) { out.innerHTML = `<span style="color:#b91c1c;">✕ ${esc(r.error || 'Search failed')}</span>`; return; }
        const items = r.items || [];
        if (!items.length) { out.textContent = `No legacy record (${r.queryMs} ms).`; return; }
        out.innerHTML = `<div style="margin-bottom:6px;">${items.length} record(s) · ${esc(r.queryMs)} ms</div><table><thead><tr><th>Student</th><th>Enrolment</th><th>Mobile</th><th>Branch</th><th>Course</th><th>Admission</th><th>Balance</th></tr></thead><tbody>${items.map((x, i) => `<tr class="r" data-s59-lr="${i}"><td><strong>${esc(x.studentName)}</strong></td><td>${esc(x.enrolmentId)}</td><td>${esc(x.mobile10)}</td><td>${esc(x.branch)}</td><td>${esc(x.courseName)}</td><td>${esc(x.admissionDate)}</td><td>${rs(x.balance)}</td></tr>`).join('')}</tbody></table>`;
        out.querySelectorAll('[data-s59-lr]').forEach((tr) => tr.addEventListener('click', () => {
          const nx = tr.nextElementSibling;
          if (nx && nx.hasAttribute('data-s59-lx')) { nx.remove(); return; }
          tr.insertAdjacentHTML('afterend', `<tr data-s59-lx="1"><td colspan="7">${legacyViewHtml(items[Number(tr.getAttribute('data-s59-lr'))])}</td></tr>`);
        }));
      }, 220);
    });
    inp.focus();
  }
  function mountLegacyAdmin(stage, sub) {
    if (!stage || stage.querySelector('#smyk12159LegacyPanel') || stage.querySelector('#smyk12159LegacyBtn')) return;
    injectCss();
    const wantPanel = String(sub || '').toUpperCase() === 'LEGACY_STUDENTS';
    const host = document.createElement('div');
    if (wantPanel) { host.innerHTML = legacyPanelHtml(); stage.insertBefore(host, stage.firstChild); bindLegacyPanel(host.querySelector('#smyk12159LegacyPanel')); return; }
    host.innerHTML = '<div style="display:flex;justify-content:flex-end;margin:0 0 8px;"><button type="button" id="smyk12159LegacyBtn" class="btn700 btn700-soft">🗄 Legacy Student Search</button></div>';
    stage.insertBefore(host, stage.firstChild);
    host.querySelector('#smyk12159LegacyBtn').addEventListener('click', () => {
      host.innerHTML = legacyPanelHtml();
      bindLegacyPanel(host.querySelector('#smyk12159LegacyPanel'));
    });
  }
  window.addEventListener('samyak:stage-rendered', (ev) => {
    const d = (ev && ev.detail) || {};
    if (String(d.tab || '').toUpperCase() !== 'ADMIN' || !maybeEligible()) return;
    legacyAllowed().then((ok) => {
      if (!ok) return;
      const stage = document.querySelector('#smyk700AppleOsStage .smyk1137-view-panel[data-v12111-active="1"]') || document.getElementById('smyk700AppleOsStage');
      mountLegacyAdmin(stage, d.subTab);
    });
  });
  window.SamyakLegacyArchiveV12159 = { legacyQueryOk, legacyAllowed, mountLegacyAdmin, version: 'v12.1.59' };
})();
