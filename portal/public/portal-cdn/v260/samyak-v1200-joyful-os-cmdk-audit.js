/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.0.0 — JOYFUL STAFF OS FRONTEND SUITE
 *   1. Universal ⌘K / Ctrl+K "Do Anything" RBAC Action & Fuzzy Search Launcher
 *   2. Joyful "My Day" Home Cockpit (Streak, Kudos, Celebrations, Buried Gems,
 *      1-Click Data-Completeness Fix Pills) mounted cleanly beside v11.1.0 Brief
 *   3. 30-Second 6:30 PM IST Shift-End Wrap-Up Modal
 *   4. 56-Point Mobile-First Branch Audit Studio (5 Sections: 11+6+19+14+6,
 *      1-Tap Pass/Fail, Camera Photo Proof & Auto-SLA Tasks on Every Fail)
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakJoyfulOsV1200Loaded) return;
  if (typeof window !== 'undefined') window.__samyakJoyfulOsV1200Loaded = true;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getAuthV1200() {
    const st = window.STATE || {};
    const email = st.previewEmail || st.realEmail || st.email || '';
    const realEmail = st.realEmail || st.email || email;
    const viewAsRole = st.viewAsRole || '';
    return {
      email,
      realEmail,
      viewAsRole,
      qs: `email=${encodeURIComponent(email)}&realEmail=${encodeURIComponent(realEmail)}&viewAsRole=${encodeURIComponent(viewAsRole)}`,
      headers: {
        'Content-Type': 'application/json',
        'x-samyak-user': email,
        'x-samyak-real-user': realEmail
      }
    };
  }

  function ensureStylesV1200() {
    if (document.getElementById('smyk1200Styles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1200Styles';
    st.textContent = `
      .smyk1200-ov {
        position: fixed; inset: 0; z-index: 10095; background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(5px); display: flex; align-items: flex-start; justify-content: center;
        padding: 48px 14px 18px; overflow: auto;
      }
      .smyk1200-cmdk {
        width: min(680px, 96vw); background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle, rgba(24,24,27,0.14)); border-radius: 18px;
        box-shadow: 0 28px 72px rgba(15, 23, 42, 0.36); overflow: hidden;
      }
      .smyk1200-cmdk-in {
        width: 100%; padding: 15px 18px; font-size: 15.5px; font-weight: 700; border: none;
        border-bottom: 1px solid var(--border-subtle); background: var(--bg-elevated, #FAF8F5);
        color: var(--text-primary, #18181B); outline: none; box-sizing: border-box;
      }
      .smyk1200-cmdk-list { max-height: 62vh; overflow: auto; padding: 8px; }
      .smyk1200-cmdk-item {
        width: 100%; text-align: left; display: flex; align-items: center; justify-content: space-between;
        gap: 10px; padding: 10px 12px; border-radius: 11px; border: none; background: transparent;
        color: var(--text-primary); cursor: pointer; font-size: 13.5px; font-weight: 700;
      }
      .smyk1200-cmdk-item:hover, .smyk1200-cmdk-item.active {
        background: rgba(109, 93, 251, 0.12); color: #6D5DFB;
      }
      html[data-theme-mode="night"] .smyk1200-cmdk-item:hover,
      html[data-theme-mode="night"] .smyk1200-cmdk-item.active { color: #A5B4FC; }
      #smyk1200MyDayStrip {
        background: var(--bg-card, #FFFFFF); border: 1px solid var(--border-subtle);
        border-radius: 16px; padding: 12px 15px; margin-bottom: 14px; color: var(--text-primary);
      }
      .smyk1200-chip-row { display: flex; gap: 7px; flex-wrap: wrap; align-items: center; }
      .smyk1200-chip {
        min-height: 36px; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 800;
        border: 1px solid var(--border-subtle); background: var(--bg-elevated, #FAF8F5);
        color: var(--text-primary); cursor: pointer; display: inline-flex; align-items: center; gap: 5px;
      }
      .smyk1200-chip.celebrate { background: rgba(16, 185, 129, 0.14); color: #059669; border-color: rgba(16,185,129,0.28); }
      .smyk1200-chip.primary { background: linear-gradient(135deg, #6D5DFB, #E0569C); color: #FFFFFF; border-color: transparent; }
      .smyk1200-audit-modal {
        width: min(980px, 96vw); max-height: 90vh; overflow: auto;
        background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle); border-radius: 18px; padding: 18px;
      }
      .smyk1200-pt-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        padding: 10px 12px; border-bottom: 1px solid var(--border-subtle);
      }
      .smyk1200-pf-btn {
        min-width: 68px; min-height: 44px; border-radius: 11px; font-size: 12.5px; font-weight: 800;
        border: 1px solid var(--border-subtle); background: var(--bg-elevated); color: var(--text-primary); cursor: pointer;
      }
      .smyk1200-pf-btn.pass-on { background: #10B981; color: #FFFFFF; border-color: transparent; }
      .smyk1200-pf-btn.fail-on { background: #EF4444; color: #FFFFFF; border-color: transparent; }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  // ---------------------------------------------------------------------------
  // 1. UNIVERSAL ⌘K / Ctrl+K "DO ANYTHING" ACTION & FUZZY SEARCH LAUNCHER
  // ---------------------------------------------------------------------------
  let _cmdkItems = [];
  let _cmdkSelIdx = 0;

  function executeCmdkItemV1200(idx) {
    const item = _cmdkItems[idx];
    const ov = document.getElementById('smyk1200CmdkOv');
    if (ov) ov.remove();
    if (!item) return;
    if (item.kind === 'STUDENT') {
      if (window.STATE && window.STATE.studentFilters) window.STATE.studentFilters.q = item.id || item.label;
      if (typeof window.navV700 === 'function') window.navV700('STUDENTS', 'DIRECTORY');
      return;
    }
    if (item.actionType === 'FORM' && typeof window.openOperationalFormV751 === 'function') {
      return window.openOperationalFormV751(item.formKey);
    }
    if (item.actionType === 'FN' && item.fn && typeof window[item.fn] === 'function') {
      return item.fnArg ? window[item.fn](item.fnArg) : window[item.fn]();
    }
    if (item.tab && typeof window.navV700 === 'function') {
      return window.navV700(item.tab, item.subTab || undefined);
    }
  }

  async function refreshCmdkResults(q) {
    const listEl = document.getElementById('smyk1200CmdkList');
    if (!listEl) return;
    const auth = getAuthV1200();
    try {
      const r = await fetch(`/api/v1200/cmdk/catalog?${auth.qs}&q=${encodeURIComponent(q || '')}`, { headers: auth.headers });
      const j = await r.json();
      const acts = (j && j.actions) || [];
      const ents = (j && j.entityMatches) || [];
      _cmdkItems = acts.concat(ents);
      _cmdkSelIdx = 0;
      if (!_cmdkItems.length) {
        listEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-secondary);font-size:13px;">No authorized actions or records matched "${esc(q)}".</div>`;
        return;
      }
      listEl.innerHTML = _cmdkItems.map((it, idx) => `
        <button type="button" class="smyk1200-cmdk-item ${idx === 0 ? 'active' : ''}" data-idx="${idx}" onclick="window.__execCmdkV1200(${idx})">
          <span>${esc(it.icon || (it.kind === 'STUDENT' ? '🎓' : '⚡'))} ${esc(it.label)}${it.sub ? ` <small style="opacity:0.7;font-weight:600;">· ${esc(it.sub)}</small>` : ''}</span>
          <span style="font-size:11px;opacity:0.65;">↵ Enter</span>
        </button>
      `).join('');
    } catch (_e) {}
  }

  window.__execCmdkV1200 = executeCmdkItemV1200;

  window.openUniversalCmdkLauncherV1200 = function (initialQ) {
    ensureStylesV1200();
    const old = document.getElementById('smyk1200CmdkOv');
    if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'smyk1200CmdkOv';
    ov.className = 'smyk1200-ov';
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.innerHTML = `
      <div class="smyk1200-cmdk" role="dialog" aria-label="Universal Command Palette">
        <input id="smyk1200CmdkIn" class="smyk1200-cmdk-in" placeholder="⌘K Do anything: create batch, collect due, branch audit, voucher stock, student name..." value="${esc(initialQ || '')}" autocomplete="off" />
        <div id="smyk1200CmdkList" class="smyk1200-cmdk-list"><div style="padding:14px;color:var(--text-secondary);">Loading authorized actions...</div></div>
      </div>
    `;
    document.body.appendChild(ov);
    const inp = document.getElementById('smyk1200CmdkIn');
    if (inp) {
      inp.focus();
      let tm = null;
      inp.oninput = () => {
        clearTimeout(tm);
        tm = setTimeout(() => refreshCmdkResults(inp.value), 90);
      };
      inp.onkeydown = (ev) => {
        if (ev.key === 'Escape') { ov.remove(); return; }
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          _cmdkSelIdx = Math.min(Math.max(0, _cmdkItems.length - 1), _cmdkSelIdx + 1);
          ov.querySelectorAll('.smyk1200-cmdk-item').forEach((el, i) => el.classList.toggle('active', i === _cmdkSelIdx));
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          _cmdkSelIdx = Math.max(0, _cmdkSelIdx - 1);
          ov.querySelectorAll('.smyk1200-cmdk-item').forEach((el, i) => el.classList.toggle('active', i === _cmdkSelIdx));
        } else if (ev.key === 'Enter') {
          ev.preventDefault();
          executeCmdkItemV1200(_cmdkSelIdx);
        }
      };
    }
    refreshCmdkResults(initialQ || '');
  };

  // Upgrade global Spotlight / Ctrl+K / ⌘K cleanly
  window.openSpotlightV760 = window.openUniversalCmdkLauncherV1200;
  document.addEventListener('keydown', function (ev) {
    if ((ev.metaKey || ev.ctrlKey) && String(ev.key || '').toLowerCase() === 'k') {
      ev.preventDefault();
      window.openUniversalCmdkLauncherV1200('');
    }
  });

  // ---------------------------------------------------------------------------
  // 2. 30-SECOND 6:30 PM IST SHIFT-END WRAP-UP MODAL
  // ---------------------------------------------------------------------------
  window.openShiftWrapUpModalV1200 = function () {
    ensureStylesV1200();
    const old = document.getElementById('smyk1200WrapOv');
    if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'smyk1200WrapOv';
    ov.className = 'smyk1200-ov';
    ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
    ov.innerHTML = `
      <div class="smyk1200-cmdk" style="padding:18px;max-width:520px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:17px;font-weight:900;">🌇 6:30 PM Shift-End Wrap-Up (30s)</h3>
          <button type="button" class="smyk1200-chip" onclick="document.getElementById('smyk1200WrapOv').remove()">✕</button>
        </div>
        <div style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px;">Zero manual EOD friction — confirm your numbers &amp; close day cleanly in 1 click!</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
          <div><label style="font-size:11.5px;font-weight:800;">Calls Done Today</label><input id="smyk1200WrpCalls" type="number" min="0" value="18" class="smyk1150-input" style="margin-top:4px;min-height:40px;" /></div>
          <div><label style="font-size:11.5px;font-weight:800;">Follow-Ups Left</label><input id="smyk1200WrpLeft" type="number" min="0" value="0" class="smyk1150-input" style="margin-top:4px;min-height:40px;" /></div>
        </div>
        <div style="margin-bottom:10px;"><label style="font-size:11.5px;font-weight:800;">Collections Today (₹)</label><input id="smyk1200WrpColl" type="number" min="0" value="0" class="smyk1150-input" style="margin-top:4px;min-height:40px;" /></div>
        <div style="margin-bottom:12px;"><label style="font-size:11.5px;font-weight:800;">Quick Note (Optional)</label><input id="smyk1200WrpNote" type="text" placeholder="Any handover note for tomorrow morning..." class="smyk1150-input" style="margin-top:4px;min-height:40px;" /></div>
        <button type="button" class="smyk1200-chip primary" style="width:100%;justify-content:center;min-height:44px;" onclick="window.__submitShiftWrapUpV1200()">✨ 1-Click Close Day</button>
        <div id="smyk1200WrpMsg" style="font-size:12.5px;font-weight:800;margin-top:8px;"></div>
      </div>
    `;
    document.body.appendChild(ov);
  };

  window.__submitShiftWrapUpV1200 = async function () {
    const auth = getAuthV1200();
    const msg = document.getElementById('smyk1200WrpMsg');
    const payload = {
      email: auth.email,
      realEmail: auth.realEmail,
      calls_done: Number((document.getElementById('smyk1200WrpCalls') || {}).value || 0),
      followups_left: Number((document.getElementById('smyk1200WrpLeft') || {}).value || 0),
      collections_today_inr: Number((document.getElementById('smyk1200WrpColl') || {}).value || 0),
      notes: (document.getElementById('smyk1200WrpNote') || {}).value || ''
    };
    const r = await fetch('/api/v1200/my-day/wrap-up', { method: 'POST', headers: auth.headers, body: JSON.stringify(payload) });
    const j = await r.json();
    if (msg) msg.textContent = (r.ok && j.ok) ? `✅ ${j.celebration_badge} Saved cleanly!` : ('⚠️ ' + (j.error || 'Error'));
    if (r.ok && j.ok) hydrateMyDayStripV1200(true);
  };

  // ---------------------------------------------------------------------------
  // 3. 56-POINT MOBILE-FIRST BRANCH AUDIT STUDIO (11+6+19+14+6 = 56)
  // ---------------------------------------------------------------------------
  const AUDIT_STATE = { sections: [], activeSecIdx: 0, verdicts: {}, photos: {}, branch: 'RJ - Jaipur - Gopalpura' };

  function renderAuditStudioBody() {
    const card = document.getElementById('smyk1200AuditCard');
    if (!card || !AUDIT_STATE.sections.length) return;
    const sec = AUDIT_STATE.sections[AUDIT_STATE.activeSecIdx] || AUDIT_STATE.sections[0];
    let passTot = 0; let failTot = 0;
    AUDIT_STATE.sections.forEach(s => s.points.forEach(p => {
      if (AUDIT_STATE.verdicts[p.code] === 'FAIL') failTot++; else passTot++;
    }));

    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;border-bottom:1px solid var(--border-subtle);padding-bottom:10px;">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">v12.0.0 · 2-Minute Mobile Branch Audit (Auto-SLA on Every Fail)</div>
          <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">📋 56-Point Branch Audit Studio (${passTot}/56 Pass · ${failTot} Fail → Auto-SLA)</h3>
        </div>
        <button type="button" class="smyk1200-chip" onclick="document.getElementById('smyk1200AuditOv').remove()">✕ Close</button>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
        <input id="smyk1200AuditBranchIn" class="smyk1150-input" style="max-width:300px;min-height:44px;" value="${esc(AUDIT_STATE.branch)}" onchange="window.__setAuditBranchV1200(this.value)" placeholder="Branch Name (e.g. RJ - Jaipur - Gopalpura)" />
        <button type="button" class="smyk1200-chip primary" style="min-height:44px;" onclick="window.__submitAudit56V1200()">🚀 Submit 56-Point Audit &amp; Auto-Create SLA Tasks</button>
        <span id="smyk1200AuditMsg" style="font-size:12.5px;font-weight:800;"></span>
      </div>

      <div class="smyk1200-chip-row" style="margin-bottom:12px;">
        ${AUDIT_STATE.sections.map((s, idx) => `
          <button type="button" class="smyk1200-chip ${idx === AUDIT_STATE.activeSecIdx ? 'primary' : ''}" onclick="window.__setAuditSecV1200(${idx})">${esc(s.label)} (${s.points.length})</button>
        `).join('')}
      </div>

      <div style="border:1px solid var(--border-subtle);border-radius:14px;overflow:hidden;">
        ${sec.points.map(pt => {
          const st = AUDIT_STATE.verdicts[pt.code] || 'PASS';
          return `
            <div class="smyk1200-pt-row">
              <div style="flex:1;min-width:200px;">
                <div style="font-size:11px;font-weight:800;color:var(--text-secondary);">${esc(pt.code)} · ${esc(sec.label)}</div>
                <div style="font-size:13.5px;font-weight:800;">${esc(pt.title)}</div>
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <button type="button" class="smyk1200-pf-btn ${st === 'PASS' ? 'pass-on' : ''}" onclick="window.__setAuditPtV1200('${pt.code}','PASS')">✓ Pass</button>
                <button type="button" class="smyk1200-pf-btn ${st === 'FAIL' ? 'fail-on' : ''}" onclick="window.__setAuditPtV1200('${pt.code}','FAIL')">✕ Fail</button>
                <label class="smyk1200-chip" style="min-height:44px;cursor:pointer;" title="Optional Camera Photo Proof">📷<input type="file" accept="image/*" capture="environment" style="display:none;" onchange="window.__setAuditPhotoV1200('${pt.code}',this.files&&this.files[0]?this.files[0].name:'photo.jpg')" /></label>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  window.__setAuditSecV1200 = (i) => { AUDIT_STATE.activeSecIdx = i; renderAuditStudioBody(); };
  window.__setAuditBranchV1200 = (b) => { AUDIT_STATE.branch = b; };
  window.__setAuditPtV1200 = (code, st) => { AUDIT_STATE.verdicts[code] = st; renderAuditStudioBody(); };
  window.__setAuditPhotoV1200 = (code, fn) => { AUDIT_STATE.photos[code] = fn; };

  window.__submitAudit56V1200 = async function () {
    const auth = getAuthV1200();
    const msg = document.getElementById('smyk1200AuditMsg');
    const items = [];
    AUDIT_STATE.sections.forEach(s => s.points.forEach(p => {
      items.push({ code: p.code, status: AUDIT_STATE.verdicts[p.code] || 'PASS', photo_proof_ref: AUDIT_STATE.photos[p.code] || '' });
    }));
    const r = await fetch('/api/v1200/branch-audit/submit', {
      method: 'POST',
      headers: auth.headers,
      body: JSON.stringify({ email: auth.email, realEmail: auth.realEmail, branch_code: AUDIT_STATE.branch, items })
    });
    const j = await r.json();
    if (msg) msg.textContent = (r.ok && j.ok) ? `✅ Saved ${j.audit.audit_id} (${j.audit.score_pct}%) · ${j.audit.auto_sla_tasks_created} Auto-SLA task(s) created!` : ('⚠️ ' + (j.error || 'Error'));
  };

  window.openBranchAudit56StudioV1200 = async function (branchOverride) {
    ensureStylesV1200();
    if (branchOverride) AUDIT_STATE.branch = branchOverride;
    let ov = document.getElementById('smyk1200AuditOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1200AuditOv';
      ov.className = 'smyk1200-ov';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      ov.innerHTML = '<div class="smyk1200-audit-modal" id="smyk1200AuditCard"><div style="padding:24px;text-align:center;">⏳ Loading 56-Point Mobile Branch Audit...</div></div>';
      document.body.appendChild(ov);
    }
    if (!AUDIT_STATE.sections.length) {
      const r = await fetch('/api/v1200/branch-audit/checklist');
      const j = await r.json();
      if (j && j.sections) AUDIT_STATE.sections = j.sections;
    }
    renderAuditStudioBody();
  };

  // ---------------------------------------------------------------------------
  // 4. JOYFUL "MY DAY" COCKPIT + BURIED-GEMS SURFACER BESIDE v11.1.0 BRIEF
  // ---------------------------------------------------------------------------
  let _cachedMyDay = null;
  let _lastMyDayScope = '';

  function paintMyDayStrip(d) {
    ensureStylesV1200();
    const st = window.STATE || {};
    if (String(st.activeTab || 'HOME').toUpperCase() !== 'HOME') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    const activePanel = stage.querySelector('.smyk1137-view-panel[style*="block"]') || stage;
    let host = activePanel.querySelector('#smyk1200MyDayStrip');
    if (!host) {
      host = document.createElement('section');
      host.id = 'smyk1200MyDayStrip';
      const briefEl = activePanel.querySelector('#smyk1110BrainBriefStrip');
      if (briefEl && briefEl.nextSibling) activePanel.insertBefore(host, briefEl.nextSibling);
      else activePanel.prepend(host);
    }
    const gems = d.buried_gems || [];
    const fixes = d.data_completeness_pills || [];
    const celebs = d.celebrations || [];
    const topKudo = (d.kudos || [])[0];
    host.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <div class="smyk1200-chip-row">
          <strong style="font-size:12.8px;">☀️ Joyful My Day · ${esc(d.role)}</strong>
          ${celebs.map(c => `<span class="smyk1200-chip celebrate">${esc(c)}</span>`).join('')}
        </div>
        <div class="smyk1200-chip-row">
          <button type="button" class="smyk1200-chip" onclick="window.openUniversalCmdkLauncherV1200('')">⌘K Do Anything</button>
          <button type="button" class="smyk1200-chip primary" onclick="window.openShiftWrapUpModalV1200()">${d.shift_wrapup && d.shift_wrapup.completed_today ? '✅ Day Closed' : '🌇 6:30 PM Wrap-Up'}</button>
        </div>
      </div>
      <div class="smyk1200-chip-row" style="margin-bottom:${topKudo ? '8px' : '0'};">
        ${gems.map(g => `<button type="button" class="smyk1200-chip" onclick="${g.fn ? `window.${g.fn}('${esc(g.fnArg || '')}')` : `window.navV700('${esc(g.tab)}','${esc(g.subTab || '')}')`}">${g.icon} ${esc(g.label)}</button>`).join('')}
        ${fixes.map(fx => `<button type="button" class="smyk1200-chip" onclick="window.navV700('${esc(fx.tab)}','${esc(fx.subTab)}')">${esc(fx.label)} (${fx.count})</button>`).join('')}
      </div>
      ${topKudo ? `<div style="font-size:11.8px;color:var(--text-secondary);">👏 <strong>Peer Kudos:</strong> ${esc(topKudo.badge_label)} to <strong>${esc(topKudo.to_name)}</strong> — “${esc(topKudo.message)}”</div>` : ''}
    `;
  }

  async function hydrateMyDayStripV1200(force) {
    const st = window.STATE || {};
    if (String(st.activeTab || 'HOME').toUpperCase() !== 'HOME') return;
    const auth = getAuthV1200();
    if (!auth.email) return;
    const sk = `${auth.realEmail}||${auth.email}||${auth.viewAsRole}`;
    if (!force && _cachedMyDay && _lastMyDayScope === sk) {
      paintMyDayStrip(_cachedMyDay);
      return;
    }
    try {
      const r = await fetch(`/api/v1200/my-day?${auth.qs}`, { headers: auth.headers });
      if (!r.ok) return;
      const j = await r.json();
      if (j && j.ok) {
        _lastMyDayScope = sk;
        _cachedMyDay = j;
        paintMyDayStrip(j);
      }
    } catch (_e) {}
  }

  window.hydrateMyDayStripV1200 = hydrateMyDayStripV1200;
  window.addEventListener('samyak:stage-rendered', function (ev) {
    const tab = (ev && ev.detail && ev.detail.tab) || (window.STATE && window.STATE.activeTab) || 'HOME';
    if (String(tab).toUpperCase() === 'HOME') hydrateMyDayStripV1200(false);
  });
  setTimeout(() => hydrateMyDayStripV1200(false), 1400);
})();
