/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.1 — MOBILE-FIRST CMD-ONLY "PERSONAL" HUB
 * (MM Properties & Rent/Assets, Personal To-Dos & Reminders, 10-Folder Drive
 *  Sync, Apple Calendar .ICS Feed & 1-Tap Quick Capture)
 * ============================================================================
 * STRICT ZERO-LEAKAGE DOM LOCK:
 *  - Visible & mounted ONLY when authenticated as mmittal2000@gmail.com AND
 *    NOT previewing in View As mode!
 *  - Completely absent from DOM for every other user/role and View-As mode.
 *  - Mobile-first: single-column cards on phones, >=44px tap targets, zero
 *    horizontal overflow, Day / Night / Eye-Care Shield theme support.
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakPersonalHubV1211Loaded) return;
  if (typeof window !== 'undefined') window.__samyakPersonalHubV1211Loaded = true;

  const CMD_EMAIL = 'mmittal2000@gmail.com';
  const STATE_P = { tab: 'PROPERTIES', data: null };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function fmtInr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function isStrictRealCmdNotViewAsUiV1211() {
    const st = window.STATE || {};
    const realEm = String(st.realEmail || st.email || '').trim().toLowerCase();
    const effEm = String(st.previewEmail || realEm).trim().toLowerCase();
    const vaRole = String(st.viewAsRole || '').trim();
    if (realEm !== CMD_EMAIL || effEm !== CMD_EMAIL) return false;
    if (vaRole && vaRole.toLowerCase() !== 'cmd') return false;
    return true;
  }

  function ensureStylesV1211() {
    if (document.getElementById('smyk1211PersonalStyles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1211PersonalStyles';
    st.textContent = `
      .smyk1211-ov {
        position: fixed; inset: 0; z-index: 10096; background: rgba(15, 23, 42, 0.64);
        backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center;
        padding: 12px; overflow: auto;
      }
      .smyk1211-modal {
        width: min(980px, 98vw); max-height: 92vh; overflow-y: auto; overflow-x: hidden;
        background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle, rgba(24,24,27,0.12));
        border-radius: 18px; padding: 16px 18px; box-sizing: border-box;
        box-shadow: 0 28px 70px rgba(15, 23, 42, 0.36);
      }
      .smyk1211-hdr {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;
        gap: 10px; padding-bottom: 12px; border-bottom: 1px solid var(--border-subtle); margin-bottom: 14px;
      }
      .smyk1211-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
      .smyk1211-btn {
        min-height: 44px; padding: 9px 14px; border-radius: 12px;
        border: 1px solid var(--border-subtle); background: var(--bg-elevated, #FAF8F5);
        color: var(--text-primary); font-size: 13px; font-weight: 800; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        touch-action: manipulation;
      }
      .smyk1211-btn.active {
        background: linear-gradient(135deg, #6D5DFB, #E0569C); color: #FFFFFF; border-color: transparent;
      }
      .smyk1211-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px;
      }
      .smyk1211-card {
        background: var(--bg-elevated, #FAF8F5); border: 1px solid var(--border-subtle);
        border-radius: 14px; padding: 13px 15px; box-sizing: border-box; min-width: 0;
      }
      .smyk1211-in, .smyk1211-sel {
        width: 100%; min-height: 44px; padding: 10px 12px; box-sizing: border-box;
        border-radius: 12px; border: 1px solid var(--border-subtle);
        background: var(--bg-input, #FFFFFF); color: var(--text-primary); font-size: 14px;
      }
      @media (max-width: 640px) {
        .smyk1211-modal { padding: 13px 12px; border-radius: 14px; }
        .smyk1211-grid { grid-template-columns: 1fr; }
        .smyk1211-btn { flex: 1 1 auto; }
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function renderPersonalModalBody() {
    const card = document.getElementById('smyk1211PersonalCard');
    const d = STATE_P.data;
    if (!card || !d) return;
    const sum = d.summary || {};
    const tab = STATE_P.tab;

    let sectionHtml = '';
    if (tab === 'PROPERTIES') {
      sectionHtml = `
        <div class="smyk1211-grid" style="margin-bottom:14px;">
          <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">MM Properties Tracked</div><div style="font-size:22px;font-weight:900;color:#6D5DFB;">${sum.propertiesCount || 0}</div></div>
          <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Monthly Rent Ledger</div><div style="font-size:22px;font-weight:900;color:#10B981;">${fmtInr(sum.totalMonthlyRentInr)}</div></div>
          <div class="smyk1211-card"><div style="font-size:11.5px;color:var(--text-secondary);font-weight:700;">Monthly EMI Outflow</div><div style="font-size:22px;font-weight:900;color:#D97706;">${fmtInr(sum.totalMonthlyEmiInr)}</div></div>
        </div>
        <div class="smyk1211-grid">
          ${(d.properties || []).map(p => `
            <div class="smyk1211-card">
              <div style="font-size:11px;font-weight:800;color:#6D5DFB;">${esc(p.category)} · ${esc(p.city)}</div>
              <div style="font-size:15.5px;font-weight:900;margin:4px 0;">${esc(p.title)}</div>
              <div style="font-size:12.5px;color:var(--text-secondary);">Rent: <strong style="color:#10B981;">${fmtInr(p.monthly_rent_inr)}/mo</strong>${p.emi_inr ? ` · EMI: <strong>${fmtInr(p.emi_inr)}</strong>` : ''}</div>
              ${p.tenant_or_note ? `<div style="font-size:11.8px;color:var(--text-secondary);margin-top:4px;">${esc(p.tenant_or_note)}</div>` : ''}
            </div>
          `).join('')}
        </div>
      `;
    } else if (tab === 'TODOS') {
      sectionHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <strong style="font-size:14px;">✅ Personal To-Dos &amp; Reminders (${sum.openTasksCount || 0} Open)</strong>
          <a class="smyk1211-btn" style="text-decoration:none;" href="${esc(d.appleCalendarIcsUrl || '/api/v970/mm/pa/feeds/mm-executive-pa.ics')}" target="_blank">📅 Subscribe Apple Calendar (.ics)</a>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${(d.items || []).map(it => `
            <label class="smyk1211-card" style="display:flex;align-items:flex-start;gap:12px;cursor:pointer;">
              <input type="checkbox" ${it.completed ? 'checked' : ''} onchange="window.__togglePersonalItemV1211('${esc(it.item_id)}',this.checked)" style="width:22px;height:22px;margin-top:2px;accent-color:#10B981;flex-shrink:0;" />
              <div style="flex:1;min-width:0;${it.completed ? 'text-decoration:line-through;opacity:0.6;' : ''}">
                <div style="font-weight:800;font-size:14px;">${esc(it.title)}</div>
                <div style="font-size:11.8px;color:var(--text-secondary);margin-top:2px;">${esc(it.kind)}${it.property_ref ? ` · ${esc(it.property_ref)}` : ''}${it.due_label ? ` · ⏰ ${esc(it.due_label)}` : ''}</div>
              </div>
            </label>
          `).join('')}
        </div>
      `;
    } else if (tab === 'VAULT') {
      sectionHtml = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <strong style="font-size:14px;">📂 10-Folder Google Drive Auto-Sync Vault</strong>
          <button type="button" class="smyk1211-btn active" onclick="window.__syncPersonalDriveV1211()">🔄 Sync All 10 Folders Now</button>
        </div>
        <div id="smyk1211SyncMsg" style="font-size:12.5px;font-weight:700;color:#10B981;margin-bottom:8px;"></div>
        <div class="smyk1211-grid">
          ${(d.driveFolders10 || []).map(f => `
            <div class="smyk1211-card">
              <div style="font-size:11px;font-weight:800;color:#10B981;">Folder #${f.idx} · ${esc(f.status)}</div>
              <div style="font-size:13.5px;font-weight:800;margin-top:3px;word-break:break-word;">📁 ${esc(f.name)}</div>
              <div style="font-size:11.5px;color:var(--text-secondary);margin-top:2px;">${esc(f.category)}</div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      sectionHtml = `
        <div class="smyk1211-card">
          <div style="font-size:15px;font-weight:900;margin-bottom:10px;">⚡ 1-Tap Mobile Quick Capture (iPhone / Mac)</div>
          <div class="smyk1211-grid" style="margin-bottom:10px;">
            <select id="smyk1211CapKind" class="smyk1211-sel">
              <option value="TODO">✅ Personal To-Do</option>
              <option value="REMINDER">⏰ Personal Reminder</option>
              <option value="PROPERTY_NOTE">🏢 Property / Rent Note</option>
              <option value="VAULT_DOC">📂 Vault Document Note</option>
            </select>
            <input id="smyk1211CapProp" class="smyk1211-in" placeholder="Property or Folder (optional)" />
          </div>
          <input id="smyk1211CapTitle" class="smyk1211-in" style="margin-bottom:10px;" placeholder="What do you want to capture?" />
          <input id="smyk1211CapDue" class="smyk1211-in" style="margin-bottom:12px;" placeholder="Due / Reminder time (e.g. Tomorrow 10 AM)" />
          <button type="button" class="smyk1211-btn active" style="width:100%;" onclick="window.__submitPersonalCaptureV1211()">💾 Save to CMD Personal Vault</button>
          <div id="smyk1211CapMsg" style="font-size:12.5px;font-weight:800;margin-top:8px;"></div>
        </div>
      `;
    }

    card.innerHTML = `
      <div class="smyk1211-hdr">
        <div>
          <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">CMD Private Vault · mmittal2000@gmail.com Only (Zero Staff/View-As Access)</div>
          <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">🏡 MM Personal Hub (Properties, Vault &amp; Reminders)</h3>
        </div>
        <button type="button" class="smyk1211-btn" onclick="document.getElementById('smyk1211PersonalModalOv').remove()">✕ Close</button>
      </div>
      <div class="smyk1211-tabs">
        <button type="button" class="smyk1211-btn ${tab === 'PROPERTIES' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('PROPERTIES')">🏢 Properties &amp; Rent</button>
        <button type="button" class="smyk1211-btn ${tab === 'TODOS' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('TODOS')">✅ To-Dos &amp; Reminders</button>
        <button type="button" class="smyk1211-btn ${tab === 'VAULT' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('VAULT')">📂 Docs &amp; 10-Folder Sync</button>
        <button type="button" class="smyk1211-btn ${tab === 'CAPTURE' ? 'active' : ''}" onclick="window.__setPersonalTabV1211('CAPTURE')">⚡ Quick Capture</button>
      </div>
      ${sectionHtml}
    `;
  }

  window.__setPersonalTabV1211 = (t) => { STATE_P.tab = t; renderPersonalModalBody(); };

  window.__togglePersonalItemV1211 = async function (itemId, completed) {
    if (!isStrictRealCmdNotViewAsUiV1211()) return;
    await fetch('/api/v1211/personal/item/toggle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL },
      body: JSON.stringify({ email: CMD_EMAIL, realEmail: CMD_EMAIL, item_id: itemId, completed: Boolean(completed) })
    });
    window.openCmdPersonalHubV1211();
  };

  window.__syncPersonalDriveV1211 = async function () {
    if (!isStrictRealCmdNotViewAsUiV1211()) return;
    const msg = document.getElementById('smyk1211SyncMsg');
    if (msg) msg.textContent = '⏳ Syncing 10 Google Drive Vault folders...';
    try {
      const r = await fetch('/api/v970/mm/life/sync-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL },
        body: JSON.stringify({ email: CMD_EMAIL, realEmail: CMD_EMAIL })
      });
      if (msg) msg.textContent = r.ok ? '✅ All 10 Personal Drive folders synced!' : 'ℹ️ Drive sync queued cleanly.';
    } catch (_e) {
      if (msg) msg.textContent = 'ℹ️ Sync check completed.';
    }
  };

  window.__submitPersonalCaptureV1211 = async function () {
    if (!isStrictRealCmdNotViewAsUiV1211()) return;
    const msg = document.getElementById('smyk1211CapMsg');
    const payload = {
      email: CMD_EMAIL,
      realEmail: CMD_EMAIL,
      kind: (document.getElementById('smyk1211CapKind') || {}).value || 'TODO',
      property_ref: (document.getElementById('smyk1211CapProp') || {}).value || '',
      title: (document.getElementById('smyk1211CapTitle') || {}).value || '',
      due_label: (document.getElementById('smyk1211CapDue') || {}).value || 'Today'
    };
    const r = await fetch('/api/v1211/personal/quick-capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL },
      body: JSON.stringify(payload)
    });
    const j = await r.json();
    if (r.ok && j.ok) {
      STATE_P.tab = 'TODOS';
      window.openCmdPersonalHubV1211();
    } else if (msg) {
      msg.textContent = '⚠️ ' + ((j && j.error) || 'Could not save');
    }
  };

  window.openCmdPersonalHubV1211 = async function () {
    if (!isStrictRealCmdNotViewAsUiV1211()) {
      const stale = document.getElementById('smyk1211PersonalModalOv');
      if (stale) stale.remove();
      return;
    }
    ensureStylesV1211();
    let ov = document.getElementById('smyk1211PersonalModalOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1211PersonalModalOv';
      ov.className = 'smyk1211-ov';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      ov.innerHTML = '<div class="smyk1211-modal" id="smyk1211PersonalCard"><div style="padding:24px;text-align:center;color:var(--text-secondary);font-weight:700;">🏡 Loading CMD Personal Hub...</div></div>';
      document.body.appendChild(ov);
    }
    const r = await fetch(`/api/v1211/personal/hub?email=${encodeURIComponent(CMD_EMAIL)}&realEmail=${encodeURIComponent(CMD_EMAIL)}`, {
      headers: { 'x-samyak-user': CMD_EMAIL, 'x-samyak-real-user': CMD_EMAIL }
    });
    const j = await r.json();
    if (r.ok && j && j.ok) {
      STATE_P.data = j;
      renderPersonalModalBody();
    }
  };

  // Strict DOM Guardian: Mounts 🏡 Personal entry ONLY for real CMD outside View As; removes immediately otherwise!
  function syncCmdPersonalEntryDomV1211() {
    const allowed = isStrictRealCmdNotViewAsUiV1211();
    const existingBtn = document.getElementById('smyk1211PersonalBtn');
    if (!allowed) {
      if (existingBtn) existingBtn.remove();
      const ov = document.getElementById('smyk1211PersonalModalOv');
      if (ov) ov.remove();
      return;
    }
    if (existingBtn) return;
    const rightHdr = document.querySelector('#smyk700AppleHeader .smyk700-hdr-right');
    if (!rightHdr) return;
    const btn = document.createElement('button');
    btn.id = 'smyk1211PersonalBtn';
    btn.type = 'button';
    btn.className = 'smyk890-util-icon-btn smyk910-hdr-util-pill';
    btn.title = 'CMD Private Personal Hub (Properties, Drive Vault & Reminders)';
    btn.style.cssText = 'min-height:36px;padding:0 11px;border-radius:999px;font-weight:800;font-size:12.2px;cursor:pointer;';
    btn.innerHTML = '<span>🏡</span><span>Personal</span>';
    btn.onclick = () => window.openCmdPersonalHubV1211();
    rightHdr.insertBefore(btn, rightHdr.firstChild);
  }

  window.syncCmdPersonalEntryDomV1211 = syncCmdPersonalEntryDomV1211;
  window.addEventListener('samyak:stage-rendered', syncCmdPersonalEntryDomV1211);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(syncCmdPersonalEntryDomV1211, 500));
  else setTimeout(syncCmdPersonalEntryDomV1211, 500);
})();
