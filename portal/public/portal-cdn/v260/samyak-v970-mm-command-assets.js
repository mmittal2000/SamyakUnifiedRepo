/* ============================================================================
 * SAMYAK ONE PORTAL v9.7.0 — "MM" PRIVATE EXECUTIVE TAB & ROLE-SCOPED ASSETS
 * - Injects `MM` Topbar Pill ONLY for authorized emails (MM full; Shankar /
 *   Zahid / Rakesh role-scoped to `MM -> Assets`; 100% hidden for all others)
 * - Extensible `MM` Sub-Tabs (`MM Command Hub`, `Assets`, `Access & Audit`,
 *   plus `+ Add MM Sub-Tab` for future personal modules)
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SAMYAK_V970_MM_BOOTED__) return;
  window.__SAMYAK_V970_MM_BOOTED__ = true;

  const MM_OWNER_SET = new Set([
    'mmittal2000@gmail.com',
    'm.mittal2000@gmail.com',
    'manish.mittal@samyakinfotech.com',
    'vault.admin@samyakinfotech.com',
    'vault.admin@samyakportal.com'
  ]);
  const MM_DEFAULT_ALLOWED_SET = new Set([
    ...MM_OWNER_SET,
    'slsharma365@gmail.com',
    'khanmdzahid@gmail.com',
    'rklodi95@gmail.com'
  ]);

  const UI970 = {
    mmSubTab: 'ASSETS',
    assetsView: 'GRID',
    statusFilter: 'ALL',
    gapFilter: 'ALL',
    searchQ: '',
    data: null,
    accessCacheByKey: {},
    editingAssetId: '',
    healthView: 'POLICIES',
    policyCatFilter: 'ALL',
    healthSearchQ: '',
    paSubView: 'TODAY_BRIEF',
    taskBucketFilter: 'ALL',
    acctSubView: 'SHOWCASE',
    billScopeFilter: 'ALL',
    billAssetFilter: 'ALL',
    billSearchQ: ''
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr(n) {
    if (n == null || n === '' || Number.isNaN(Number(n))) return '—';
    return '₹' + Math.round(Number(n)).toLocaleString('en-IN');
  }

  function inrCrLakh(n) {
    if (n == null || Number.isNaN(Number(n))) return '—';
    const v = Number(n);
    if (v >= 10000000) return '₹' + (v / 10000000).toFixed(2) + ' Cr';
    if (v >= 100000) return '₹' + (v / 100000).toFixed(2) + ' L';
    return inr(v);
  }

  function getAuthContext970() {
    const S = window.STATE || {};
    const v = (S.bootstrap && S.bootstrap.viewer) || S.viewer || {};
    const realEmail = String(S.realEmail || v.realEmail || S.email || v.email || '').trim().toLowerCase();
    const effectiveEmail = String(S.previewEmail || v.email || S.email || realEmail || '').trim().toLowerCase();
    const viewAsRole = String(S.viewAsRole || '').trim();
    const sessionToken = String(S.sessionToken || '').trim();
    return { realEmail, effectiveEmail, viewAsRole, sessionToken, viewer: v };
  }

  window.canViewerSeeMmTabV970 = function () {
    const a = getAuthContext970();
    if (!a.effectiveEmail) return false;
    if (MM_OWNER_SET.has(a.realEmail) && a.effectiveEmail === a.realEmail && a.viewAsRole && !/\b(cmd|owner|super|mm)\b/i.test(a.viewAsRole)) {
      const rl = a.viewAsRole.toLowerCase();
      if (rl.includes('partner') || rl.includes('counselor') || rl.includes('faculty') || rl.includes('hiring')) return false;
    }
    const key = `${a.realEmail}|${a.effectiveEmail}|${a.viewAsRole}`;
    if (UI970.accessCacheByKey[key] !== undefined) return Boolean(UI970.accessCacheByKey[key]);
    return MM_DEFAULT_ALLOWED_SET.has(a.effectiveEmail);
  };

  window.isViewerMmOwnerV970 = function () {
    const a = getAuthContext970();
    if (!window.canViewerSeeMmTabV970()) return false;
    return MM_OWNER_SET.has(a.effectiveEmail);
  };

  async function apiMmGet(pathUrl) {
    const a = getAuthContext970();
    const sep = pathUrl.includes('?') ? '&' : '?';
    const url = `${pathUrl}${sep}email=${encodeURIComponent(a.effectiveEmail)}&realEmail=${encodeURIComponent(a.realEmail)}&viewAsRole=${encodeURIComponent(a.viewAsRole)}`;
    const r = await fetch(url, {
      credentials: 'same-origin',
      headers: {
        'x-samyak-user': a.effectiveEmail,
        'x-samyak-real-user': a.realEmail,
        'x-samyak-session-token': a.sessionToken
      }
    });
    return r.json();
  }

  async function apiMmPost(pathUrl, bodyObj) {
    const a = getAuthContext970();
    const r = await fetch(pathUrl, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'x-samyak-user': a.effectiveEmail,
        'x-samyak-real-user': a.realEmail,
        'x-samyak-session-token': a.sessionToken
      },
      body: JSON.stringify(Object.assign({
        email: a.effectiveEmail,
        realEmail: a.realEmail,
        viewAsRole: a.viewAsRole
      }, bodyObj || {}))
    });
    return r.json();
  }

  function toast970(msg) {
    if (typeof window.toast === 'function') return window.toast(msg);
    alert(msg);
  }

  // Inject or remove `MM` pill cleanly inside #smyk700TopNavBar right before `Menu ▾`
  function syncMmTopBarPillV970() {
    const nav = document.getElementById('smyk700TopNavBar');
    if (!nav) return;
    const allowed = window.canViewerSeeMmTabV970();
    const existing = nav.querySelector('[data-tab="MM"]');
    if (!allowed) {
      if (existing) existing.remove();
      if (window.STATE && window.STATE.activeTab === 'MM') {
        window.STATE.activeTab = 'HOME';
        if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
      }
      return;
    }
    const isActive = String((window.STATE && window.STATE.activeTab) || '').toUpperCase() === 'MM';
    const label = window.isViewerMmOwnerV970() ? '👑 MM' : 'MM';
    if (existing) {
      existing.classList.toggle('active', isActive);
      if (existing.textContent !== label) existing.textContent = label;
      return;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-tab', 'MM');
    btn.setAttribute('data-tab-id', 'MM');
    btn.className = 'smyk700-dock-item smyk910-top-pill smyk970-mm-top-pill' + (isActive ? ' active' : '');
    btn.textContent = label;
    btn.title = window.isViewerMmOwnerV970()
      ? 'MM — Private Owner Command & Estate/Assets Vault'
      : 'MM -> Assets (Role-Scoped Assignment Queue)';
    btn.onclick = function () {
      if (window.navV700) window.navV700('MM', UI970.mmSubTab || 'ASSETS');
    };
    const menuBtn = document.getElementById('smyk710MenuBtn') || nav.lastElementChild;
    if (menuBtn) nav.insertBefore(btn, menuBtn);
    else nav.appendChild(btn);
  }

  function statusBadgeHtml(st) {
    const map = {
      'Rented': 'background:#dcfce7;color:#166534;border:1px solid #86efac;',
      'Self-Occupied': 'background:#dbeafe;color:#1e40af;border:1px solid #93c5fd;',
      'Guest House': 'background:#f3e8ff;color:#6b21a8;border:1px solid #d8b4fe;',
      'Airbnb': 'background:#ffe4e6;color:#9f1239;border:1px solid #fda4af;',
      'Vacant / Unconfirmed': 'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;'
    };
    return `<span class="mm970-badge" style="${map[st] || 'background:#f1f5f9;color:#334155;'}">${esc(st)}</span>`;
  }

  window.renderMmStageV970 = async function (stage) {
    if (!stage) return;
    if (!window.canViewerSeeMmTabV970()) {
      stage.innerHTML = `<div class="card700" style="border-left:5px solid #e11d48;padding:20px;">
        <h3 style="margin:0 0 6px;color:#be123c;">🔒 MM Workspace Restricted (403)</h3>
        <p style="margin:0;font-size:13px;color:#475569;">This tab is strictly private to MM and role-assigned custodians.</p>
      </div>`;
      return;
    }

    const S = window.STATE || {};
    if (S.subTab && S.subTab.MM) UI970.mmSubTab = S.subTab.MM;

    const d = await apiMmGet('/api/v970/mm/bootstrap');
    if (!d || !d.ok) {
      stage.innerHTML = `<div class="card700" style="border-left:5px solid #e11d48;padding:20px;">
        <h3 style="margin:0 0 6px;color:#be123c;">🔒 Access Denied</h3>
        <p style="margin:0;font-size:13px;color:#475569;">${esc((d && d.error) || 'You do not have permission to access MM.')}</p>
      </div>`;
      return;
    }
    UI970.data = d;
    const v = d.viewer || {};
    const perms = v.permissions || {};
    const allowedSubs = (d.subModules || []).map(m => m.id);
    if (!allowedSubs.includes(UI970.mmSubTab)) {
      UI970.mmSubTab = allowedSubs.includes('ASSETS') ? 'ASSETS' : (allowedSubs[0] || 'ASSETS');
    }

    const tierBadge = v.tier === 'MM_OWNER'
      ? '👑 MM Owner — Full Private Control'
      : (v.tier === 'SHANKAR_DOCS_RECON'
        ? '🧾 Shankar Scope — Docs, Rent & Loan Recon Only'
        : '📸 Zahid & Rakesh Scope — Photos, Videos & Site Meters Only');

    const subTabsHtml = `
      <div class="mm970-subbar">
        ${(d.subModules || []).map(m => `
          <button type="button" class="mm970-subpill ${UI970.mmSubTab === m.id ? 'active' : ''}" onclick="window.switchMmSubTabV970('${esc(m.id)}')">
            <span>${esc(m.icon || '📌')}</span>
            <span>${esc(m.label)}</span>
            ${m.id === 'ASSETS' ? `<span style="background:rgba(148,163,184,0.25);padding:1px 7px;border-radius:999px;font-size:11px;">${(d.assets || []).length}</span>` : ''}
            ${m.id === 'HEALTH' && d.healthVault ? `<span style="background:rgba(244,63,94,0.22);color:#fda4af;padding:1px 7px;border-radius:999px;font-size:11px;">${((d.healthVault.policies || []).length)}</span>` : ''}
          </button>
        `).join('')}
        ${perms.canManageSubTabs ? `
          <button type="button" class="mm970-subpill" style="border-style:dashed;color:#4f46e5;border-color:#a5b4fc;" onclick="window.openAddMmSubTabModalV970()">
            ➕ Add MM Sub-Tab
          </button>
        ` : ''}
      </div>
    `;

    let bodyHtml = '';
    if (UI970.mmSubTab === 'PA_DESK' && v.tier === 'MM_OWNER') {
      bodyHtml = renderMmExecutivePaDeskHtmlV1002(d);
    } else if (UI970.mmSubTab === 'COMMAND_HUB' && perms.canSeeCommandHub) {
      bodyHtml = renderMmCommandHubHtml(d);
    } else if (UI970.mmSubTab === 'BANKING_READONLY' && v.tier === 'MM_OWNER') {
      bodyHtml = renderMmAccountsEmisRentsHtmlV1002(d);
    } else if (UI970.mmSubTab === 'BILLS_HUB' && v.tier === 'MM_OWNER') {
      bodyHtml = renderMmUniversalBillsHtmlV1002(d, false);
    } else if (UI970.mmSubTab === 'DOCS_VAULT' && v.tier === 'MM_OWNER') {
      bodyHtml = renderMmDocsDigiLockerHtmlV1002(d);
    } else if (UI970.mmSubTab === 'WEALTH_TAX_NOMINEES' && v.tier === 'MM_OWNER') {
      bodyHtml = renderMmWealthTaxNomineesHtmlV1002(d);
    } else if (UI970.mmSubTab === 'LIFESTYLE_TRAVEL_AMC' && v.tier === 'MM_OWNER') {
      bodyHtml = renderMmTravelHomeAmcHtmlV1002(d);
    } else if (UI970.mmSubTab === 'ROLE_ACCESS_ACL' && perms.canManageAcl) {
      bodyHtml = renderMmAclAndAuditHtml(d);
    } else if (UI970.mmSubTab === 'ASSETS') {
      bodyHtml = renderMmAssetsSubModuleHtml(d);
    } else if (UI970.mmSubTab === 'HEALTH' && v.tier === 'MM_OWNER') {
      bodyHtml = renderMmHealthSubModuleHtml(d);
    } else {
      const customMod = (d.subModules || []).find(m => m.id === UI970.mmSubTab);
      bodyHtml = renderCustomMmSubModuleHtml(customMod, d);
    }

    stage.innerHTML = `
      <div class="mm970-wrap">
        <div class="mm970-banner">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font-size:18px;font-weight:900;letter-spacing:-0.01em;">MM Executive &amp; Personal Command</span>
              <span style="background:rgba(251,191,36,0.18);color:#fde68a;border:1px solid rgba(251,191,36,0.4);padding:2px 10px;border-radius:999px;font-size:11px;font-weight:800;">${esc(tierBadge)}</span>
              <span style="background:rgba(16,185,129,0.18);color:#a7f3d0;border:1px solid rgba(16,185,129,0.35);padding:2px 9px;border-radius:999px;font-size:10.5px;font-weight:800;">Ring-Fenced (0 Tally Pvt Ltd Leakage)</span>
            </div>
            <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">
              Signed in as <strong>${esc(v.displayName || v.email)}</strong> · Sub-tabs visible to you: <strong>${(d.subModules || []).map(x => x.label).join(' · ')}</strong>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${perms.canAddDeleteAsset && UI970.mmSubTab === 'ASSETS' ? `
              <button type="button" class="btn700 btn700-amber" onclick="window.openAddMmAssetModalV970()">➕ Add Property / Asset</button>
            ` : ''}
            ${v.tier === 'MM_OWNER' && UI970.mmSubTab === 'HEALTH' ? `
              <button type="button" class="btn700 btn700-amber" onclick="window.openMmPolicyUpsertModalV999('')">➕ Add / Upgrade Policy</button>
              <button type="button" class="btn700 btn700-soft" onclick="window.openMmBiomarkerModalV999('')">🧬 Log Lab Result</button>
            ` : ''}
            <button type="button" class="btn700 btn700-emerald" onclick="window.syncMmRespectiveDriveFoldersV1001()">🔄 Sync Drive Folders</button>
            ${d.masterFolders && d.masterFolders.propertyScansUrl ? `
              <a class="btn700 btn700-soft" href="${esc(d.masterFolders.propertyScansUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">📂 PropertyScans ↗</a>
            ` : ''}
            ${d.masterFolders && d.masterFolders.photosVideosUrl ? `
              <a class="btn700 btn700-soft" href="${esc(d.masterFolders.photosVideosUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">📸 Photos Drive ↗</a>
            ` : ''}
          </div>
        </div>
        ${subTabsHtml}
        ${bodyHtml}
      </div>
    `;
  };

  function renderMmCommandHubHtml(d) {
    const k = d.kpis || {};
    const hubMod = (d.subModules || []).find(m => m.id === 'COMMAND_HUB') || { items: [] };
    return `
      <div class="mm970-kpi-grid">
        <div class="mm970-kpi" style="cursor:pointer;border-top:3px solid #2563eb;" onclick="window.switchMmSubTabV970('ASSETS')">
          <div class="mm970-kpi-lbl">🏢 MM -> ASSETS VAULT</div>
          <div class="mm970-kpi-val">${k.totalAssets || 20} Units</div>
          <div class="mm970-kpi-sub">${k.propertiesCount || 18} Properties · ${k.vehiclesCount || 2} Vehicles →</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #059669;">
          <div class="mm970-kpi-lbl">💰 MONTHLY RENT vs EMI</div>
          <div class="mm970-kpi-val" style="color:#059669;">${inr(k.monthlyRentRollRs)}</div>
          <div class="mm970-kpi-sub">EMI Outflow: ${inr(k.monthlyEmiOutflowRs)}/mo</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #7c3aed;">
          <div class="mm970-kpi-lbl">🏦 LOAN PRINCIPAL O/S</div>
          <div class="mm970-kpi-val">${inrCrLakh(k.totalLoanPrincipalOsRs)}</div>
          <div class="mm970-kpi-sub">Known Valuations (${k.knownValuationCount}/20): ${inrCrLakh(k.knownValuationTotalRs)}</div>
        </div>
        ${d.healthVault && d.healthVault.kpis ? `
        <div class="mm970-kpi" style="cursor:pointer;border-top:3px solid #e11d48;" onclick="window.switchMmSubTabV970('HEALTH')">
          <div class="mm970-kpi-lbl">❤️ MM -> HEALTH &amp; INSURANCE</div>
          <div class="mm970-kpi-val" style="color:#be123c;">${inrCrLakh(d.healthVault.kpis.combinedProtectionCoverRs)}</div>
          <div class="mm970-kpi-sub">${d.healthVault.kpis.activePoliciesCount} Active Policies · ${d.healthVault.kpis.dailyMedicationsCount} Daily Meds · ${d.healthVault.kpis.watchdogAlertsCount} Alerts →</div>
        </div>
        ` : ''}
                <div class="mm970-kpi" style="cursor:pointer;border-top:3px solid #d97706;" onclick="UI970.assetsView='QUEUES';window.switchMmSubTabV970('ASSETS')">
          <div class="mm970-kpi-lbl">📋 TEAM FOLLOW-UPS</div>
          <div class="mm970-kpi-val" style="color:#b45309;">${(k.pendingShankarTasksCount || 0) + (k.pendingZahidTasksCount || 0)} Open</div>
          <div class="mm970-kpi-sub">Shankar: ${k.pendingShankarTasksCount || 0} · Zahid/Rakesh: ${k.pendingZahidTasksCount || 0}</div>
        </div>
      </div>

      <div class="card700" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:900;">🧩 MM Workspace Modules (Extensible Architecture)</h3>
            <div style="font-size:12px;color:#64748b;">Every new module added to MM defaults to <strong>MM Only (100% Private)</strong> unless you explicitly grant role-scoped access.</div>
          </div>
          <button type="button" class="btn700 btn700-blue" onclick="window.openAddMmSubTabModalV970()">➕ Add New Sub-Tab to MM</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
          ${(d.subModules || []).map(m => `
            <div style="border:1.5px solid #e2e8f0;border-radius:13px;padding:13px;background:#f8fafc;cursor:pointer;" onclick="window.switchMmSubTabV970('${esc(m.id)}')">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:14px;">${esc(m.icon)} ${esc(m.label)}</strong>
                <span class="mm970-badge" style="${m.visibility === 'MM_OWNER_ONLY' ? 'background:#ede9fe;color:#5b21b6;' : 'background:#fef3c7;color:#92400e;'}">${m.visibility === 'MM_OWNER_ONLY' ? '🔒 MM Only' : '👥 Role-Scoped'}</span>
              </div>
              <div style="font-size:12px;color:#475569;margin-top:6px;">${esc(m.description || '')}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card700">
        <h3 style="margin:0 0 8px;font-size:15px;font-weight:900;">📝 MM Private Executive Notes &amp; Quick Log</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <input id="mm970HubNoteTitle" class="filter700-input" style="flex:1;min-width:200px;" placeholder="Private note or directive title..." />
          <input id="mm970HubNoteBody" class="filter700-input" style="flex:2;min-width:240px;" placeholder="Details / amount / link (visible only to MM)..." />
          <button type="button" class="btn700 btn700-emerald" onclick="window.saveMmCustomItemV970('COMMAND_HUB','mm970HubNoteTitle','mm970HubNoteBody')">Save Private Note</button>
        </div>
        ${(hubMod.items || []).map(it => `
          <div style="padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:7px;background:#fff;">
            <div style="display:flex;justify-content:space-between;font-size:12.5px;"><strong>${esc(it.title)}</strong><span style="color:#64748b;font-size:11px;">${esc(it.updatedAtIst)}</span></div>
            <div style="font-size:12px;color:#475569;margin-top:3px;">${esc(it.note || '')}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderCustomMmSubModuleHtml(mod, _d) {
    if (!mod) return '<div class="card700">Sub-tab not found.</div>';
    return `
      <div class="card700">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:17px;font-weight:900;">${esc(mod.icon)} ${esc(mod.label)}</h3>
            <div style="font-size:12px;color:#64748b;">${esc(mod.description)} · Visibility: <strong>${mod.visibility === 'MM_OWNER_ONLY' ? '🔒 MM Only' : mod.allowedTiers.join(', ')}</strong></div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-bottom:14px;background:#f8fafc;padding:12px;border-radius:12px;border:1px solid #e2e8f0;">
          <input id="mm970CustTitle" class="filter700-input" placeholder="Item / Record Title *" />
          <input id="mm970CustRef" class="filter700-input" placeholder="Amount / Reference / Date" />
          <input id="mm970CustUrl" class="filter700-input" placeholder="Google Drive / Doc URL (optional)" />
          <input id="mm970CustNote" class="filter700-input" placeholder="Notes / Next Step" />
          <button type="button" class="btn700 btn700-blue" onclick="window.saveMmCustomItemFullV970('${esc(mod.id)}')">➕ Add Entry</button>
        </div>
        <div class="tbl700-wrap">
          <table class="tbl700">
            <thead><tr><th>Title</th><th>Amount / Ref</th><th>Notes</th><th>Link</th><th>Updated</th></tr></thead>
            <tbody>
              ${(mod.items || []).length ? (mod.items || []).map(it => `
                <tr>
                  <td><strong>${esc(it.title)}</strong></td>
                  <td>${esc(it.amountOrRef || '—')}</td>
                  <td>${esc(it.note || '—')}</td>
                  <td>${it.docUrl ? `<a href="${esc(it.docUrl)}" target="_blank" rel="noopener">Open ↗</a>` : '—'}</td>
                  <td style="font-size:11px;color:#64748b;">${esc(it.updatedAtIst || '')}</td>
                </tr>
              `).join('') : `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:18px;">No records added to ${esc(mod.label)} yet. Use the bar above to add your first record.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMmAclAndAuditHtml(d) {
    const acl = d.aclDirectory || [];
    const logs = d.auditLog || [];
    return `
      <div class="card700" style="margin-bottom:14px;">
        <h3 style="margin:0 0 6px;font-size:16px;font-weight:900;">🔐 MM Tab Role-Based Access Control (Strict Zero-Leakage)</h3>
        <div style="font-size:12px;color:#475569;margin-bottom:12px;">Everyone outside this table receives <strong>0 topbar visibility</strong> and hard <strong>HTTP 403</strong> on every <code>/api/v970/mm/*</code> endpoint.</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-bottom:12px;padding:12px;background:#f8fafc;border-radius:12px;border:1px solid #e2e8f0;">
          <input id="mm970AclEmail" class="filter700-input" placeholder="staff@gmail.com" />
          <input id="mm970AclName" class="filter700-input" placeholder="Staff Name" />
          <select id="mm970AclTier" class="filter700-select">
            <option value="SHANKAR_DOCS_RECON">Docs, Rent &amp; Loan Recon (Shankar Scope)</option>
            <option value="SITE_MEDIA_OPS">Photos, Videos &amp; Site Meters (Zahid/Rakesh Scope)</option>
            <option value="DENIED">Revoke Access (403 Blocked)</option>
          </select>
          <button type="button" class="btn700 btn700-blue" onclick="window.saveMmAclEntryV970()">Save Role Permission</button>
        </div>
        <div class="tbl700-wrap">
          <table class="tbl700">
            <thead><tr><th>Person</th><th>Email</th><th>Role Tier</th><th>Allowed MM Sub-Tabs</th><th>Scope &amp; Redaction Rule</th><th>Status</th></tr></thead>
            <tbody>
              ${acl.map(r => `
                <tr>
                  <td><strong>${esc(r.name)}</strong></td>
                  <td><code>${esc(r.email)}</code></td>
                  <td><span class="mm970-badge" style="background:#eff6ff;color:#1d4ed8;">${esc(r.tier)}</span></td>
                  <td><strong>${esc((r.allowedSubTabs || []).join(', '))}</strong></td>
                  <td style="font-size:11.5px;color:#475569;">${esc(r.scopeSummary)}</td>
                  <td>${r.active !== false ? '<span style="color:#059669;font-weight:800;">✓ Active</span>' : '<span style="color:#be123c;font-weight:800;">Blocked</span>'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card700">
        <h3 style="margin:0 0 8px;font-size:15.5px;font-weight:900;">🕒 Immutable MM Activity &amp; Reconciliation Log</h3>
        <div class="tbl700-wrap">
          <table class="tbl700">
            <thead><tr><th>Timestamp (IST)</th><th>Actor</th><th>Role Tier</th><th>Target</th><th>Summary</th></tr></thead>
            <tbody>
              ${logs.map(l => `
                <tr>
                  <td style="font-size:11.5px;color:#64748b;">${esc(l.atIst)}</td>
                  <td><code>${esc(l.actorEmail)}</code></td>
                  <td>${esc(l.actorTier)}</td>
                  <td><strong>${esc(l.assetId)}</strong></td>
                  <td>${esc(l.summary)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMmAssetsSubModuleHtml(d) {
    const v = d.viewer || {};
    const perms = v.permissions || {};
    const k = d.kpis || {};
    const allAssets = d.assets || [];

    // Available internal views inside MM -> Assets depend on role!
    const views = [
      ['GRID', `🏢 Portfolio Grid (${allAssets.length})`],
      ...(perms.canViewLoans ? [['LOANS', `🏦 Loans & EMI Banking`]] : []),
      ...(perms.canViewRentFinancials ? [['TENANTS', `👥 Tenants, Rent & Police Verif`]] : []),
      ['UNIVERSAL_BILLS', `🧾 All Property Bills & Placeholders (${((d.universalBills || []).length)})`],
      ['BILLS_SS', `🧾 Bills, Maint & Payment SS`],
      ['UTILITIES', `⚡ Maintenance, Elec & Gas`],
      ['QUEUES', `✅ ${v.tier === 'SHANKAR_DOCS_RECON' ? 'Shankar Action Queue' : (v.tier === 'SITE_MEDIA_OPS' ? 'Zahid & Rakesh Action Queue' : 'Shankar / Zahid / Rakesh Queue')}`],
      ['DRIVE_FOLDERS', `📂 Drive Folders Sync (${(d.driveFolders || []).length})`],
      ...(perms.canViewReadOnlyAuditApi ? [['AUDIT_API', `🛡️ Read-Only Gemini Audit API (${(d.auditFlags || []).length})`]] : [])
    ];
    if (!views.some(vw => vw[0] === UI970.assetsView)) UI970.assetsView = 'GRID';

    const kpiHtml = v.tier === 'SITE_MEDIA_OPS'
      ? `
        <div class="mm970-kpi-grid">
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">ASSIGNED ASSETS</div><div class="mm970-kpi-val">${k.totalAssets} Units</div><div class="mm970-kpi-sub">${k.propertiesCount} Properties · ${k.vehiclesCount} Vehicles</div></div>
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">STILL PHOTOS IN VAULT</div><div class="mm970-kpi-val" style="color:#059669;">${k.withRealPhotosCount} / ${k.totalAssets}</div><div class="mm970-kpi-sub">${k.missingPhotosCount} units need site photos</div></div>
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">PENDING SITE / PHOTO TASKS</div><div class="mm970-kpi-val" style="color:#d97706;">${k.pendingZahidTasksCount}</div><div class="mm970-kpi-sub">Photos, walkthrough videos &amp; meter IDs</div></div>
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">FINANCIAL PRIVACY</div><div class="mm970-kpi-val" style="font-size:15px;color:#475569;">🔒 Loans &amp; Rents Hidden</div><div class="mm970-kpi-sub">Scoped to Photos, Videos &amp; Utilities</div></div>
        </div>
      `
      : `
        <div class="mm970-kpi-grid">
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">TOTAL ASSETS</div><div class="mm970-kpi-val">${k.totalAssets} Units</div><div class="mm970-kpi-sub">${k.propertiesCount} Properties · ${k.vehiclesCount} Vehicles</div></div>
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">MONTHLY RENT ROLL</div><div class="mm970-kpi-val" style="color:#059669;">${inr(k.monthlyRentRollRs)}</div><div class="mm970-kpi-sub">${k.rentedCount} active leases (${inrCrLakh(k.annualRentRollRs)}/yr)</div></div>
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">RENT VERIFIED PAID</div><div class="mm970-kpi-val" style="color:#b45309;">Nov: ${inr(k.novVerifiedRentRs)}</div><div class="mm970-kpi-sub">Dec Verified: ${inr(k.decVerifiedRentRs)}</div></div>
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">MONTHLY EMI OUTFLOW</div><div class="mm970-kpi-val" style="color:#4f46e5;">${inr(k.monthlyEmiOutflowRs)}</div><div class="mm970-kpi-sub">${k.loanedCount} loans (Prop ${inr(k.propertyEmiRs)} + Veh ${inr(k.vehicleEmiRs)})</div></div>
          <div class="mm970-kpi"><div class="mm970-kpi-lbl">LOAN PRINCIPAL O/S</div><div class="mm970-kpi-val">${inrCrLakh(k.totalLoanPrincipalOsRs)}</div><div class="mm970-kpi-sub">${perms.canViewValuations ? `Known Value (${k.knownValuationCount}/20): ${inrCrLakh(k.knownValuationTotalRs)}` : '🔒 Asset Valuations MM-Only'}</div></div>
        </div>
      `;

    const viewBarHtml = `
      <div class="mm970-viewbar">
        ${views.map(([vid, vlbl]) => `
          <button type="button" class="mm970-viewbtn ${UI970.assetsView === vid ? 'active' : ''}" onclick="window.switchMmAssetsViewV970('${vid}')">${esc(vlbl)}</button>
        `).join('')}
      </div>
    `;

    if (UI970.assetsView === 'LOANS' && perms.canViewLoans) {
      const loaned = allAssets.filter(a => a.loan && a.loan.hasLoan);
      return kpiHtml + viewBarHtml + `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;">🏦 Active Property &amp; Vehicle Loans (${loaned.length})</h3>
              <div style="font-size:12px;color:#64748b;">Click Update on any loan to record its exact EMI Debit Date and Source Debit Bank Account.</div>
            </div>
            ${d.masterFolders.tenantLoansSheetUrl ? `<a class="btn700 btn700-soft" href="${esc(d.masterFolders.tenantLoansSheetUrl)}" target="_blank" rel="noopener">📗 Open Loans Sheet ↗</a>` : ''}
          </div>
          <div class="tbl700-wrap">
            <table class="tbl700">
              <thead><tr><th>Asset</th><th>Bank / Lender &amp; LAN</th><th>Sanctioned</th><th>Monthly EMI</th><th>EMI Debit Day</th><th>Debit Bank A/C</th><th>Principal O/S</th><th>ROI / Tenure</th><th>Sanction PDF</th><th>Action</th></tr></thead>
              <tbody>
                ${loaned.map(a => `
                  <tr>
                    <td><strong>${esc(a.name)}</strong><div style="font-size:11px;color:#64748b;">${esc(a.unit)}</div></td>
                    <td><strong>${esc(a.loan.lender)}</strong><div style="font-size:11px;color:#64748b;">LAN: <code>${esc(a.loan.lan)}</code></div></td>
                    <td>${inr(a.loan.sanctioned)}</td>
                    <td><strong style="color:#4f46e5;">${inr(a.loan.emi)}/mo</strong></td>
                    <td>${a.loan.debitDay ? `<span class="mm970-badge" style="background:#dcfce7;color:#166534;">${a.loan.debitDay}th of month</span>` : '<span class="mm970-badge" style="background:#fee2e2;color:#991b1b;">Missing</span>'}</td>
                    <td>${a.loan.debitBank ? `<strong>${esc(a.loan.debitBank)}</strong>` : '<span class="mm970-badge" style="background:#fee2e2;color:#991b1b;">Ask Shankar</span>'}</td>
                    <td><strong>${inr(a.loan.principalOs)}</strong></td>
                    <td>${esc(a.loan.roi)}% · ${esc(a.loan.tenure)}</td>
                    <td>${a.loan.sanctionDocUrl ? `<a href="${esc(a.loan.sanctionDocUrl)}" target="_blank" rel="noopener">PDF ↗</a>` : '<span style="color:#be123c;font-weight:700;">Missing</span>'}</td>
                    <td><button type="button" class="btn700 btn700-blue" style="padding:4px 10px;font-size:11.5px;" onclick="window.openMmAssetEditorV970('${esc(a.id)}')">Update</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (UI970.assetsView === 'TENANTS' && perms.canViewRentFinancials) {
      const rented = allAssets.filter(a => a.status === 'Rented');
      return kpiHtml + viewBarHtml + `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;">👥 Active Leases, Police Verification &amp; Rent Reconciliation (${rented.length})</h3>
              <div style="font-size:12px;color:#64748b;">Verify monthly rent receipts (with UTR/Date) and ensure 100% Police Verification &amp; signed Agreement PDFs.</div>
            </div>
            ${d.masterFolders.tenantsVaultUrl ? `<a class="btn700 btn700-soft" href="${esc(d.masterFolders.tenantsVaultUrl)}" target="_blank" rel="noopener">📂 Open TENANTS Vault ↗</a>` : ''}
          </div>
          <div class="tbl700-wrap">
            <table class="tbl700">
              <thead><tr><th>Property</th><th>Tenant &amp; Phone</th><th>Monthly Rent</th><th>Deposit</th><th>Lease Period</th><th>Police Verif</th><th>Agreement</th><th>Nov 2026 Rent</th><th>Dec 2026 Rent</th><th>Action</th></tr></thead>
              <tbody>
                ${rented.map(a => {
                  const t = a.tenant || {};
                  return `<tr>
                    <td><strong>${esc(a.name)}</strong></td>
                    <td>${t.name ? `<strong>${esc(t.name)}</strong><div style="font-size:11px;color:#64748b;">${esc(t.phone)}</div>` : '<span style="color:#be123c;font-weight:800;">Missing Tenant Info</span>'}</td>
                    <td><strong>${inr(t.monthlyRent)}</strong></td>
                    <td>${t.deposit != null ? inr(t.deposit) : '<span style="color:#b45309;">Missing</span>'}</td>
                    <td style="font-size:11.5px;">${t.startDate ? `${esc(t.startDate)} → ${esc(t.endDate)}` : '<span style="color:#be123c;">Missing</span>'}</td>
                    <td>${t.policeVerification === 'Verified' ? (t.policeDocUrl ? `<a href="${esc(t.policeDocUrl)}" target="_blank" rel="noopener" style="color:#059669;font-weight:800;">✓ Verified ↗</a>` : '<span style="color:#059669;font-weight:800;">✓ Verified</span>') : '<span class="mm970-badge" style="background:#fee2e2;color:#991b1b;">Missing</span>'}</td>
                    <td>${t.agreementDocUrl ? `<a href="${esc(t.agreementDocUrl)}" target="_blank" rel="noopener">PDF ↗</a>` : '<span style="color:#be123c;font-weight:700;">Missing</span>'}</td>
                    <td><button type="button" class="btn700 ${t.nov2026 && t.nov2026.status === 'Verified' ? 'btn700-emerald' : 'btn700-amber'}" style="padding:3px 8px;font-size:11px;" onclick="window.quickVerifyMmRentV970('${esc(a.id)}','nov2026')">${t.nov2026 && t.nov2026.status === 'Verified' ? '✓ Paid' : 'Verify Nov'}</button></td>
                    <td><button type="button" class="btn700 ${t.dec2026 && t.dec2026.status === 'Verified' ? 'btn700-emerald' : 'btn700-amber'}" style="padding:3px 8px;font-size:11px;" onclick="window.quickVerifyMmRentV970('${esc(a.id)}','dec2026')">${t.dec2026 && t.dec2026.status === 'Verified' ? '✓ Paid' : 'Verify Dec'}</button></td>
                    <td><button type="button" class="btn700 btn700-soft" style="padding:4px 9px;font-size:11.5px;" onclick="window.openMmAssetEditorV970('${esc(a.id)}')">Edit</button></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (UI970.assetsView === 'UNIVERSAL_BILLS') {
      return kpiHtml + viewBarHtml + renderMmUniversalBillsHtmlV1002(d, true);
    }
    if (UI970.assetsView === 'BILLS_SS') {
      return kpiHtml + viewBarHtml + (window.renderMmBillsAndSsLedgerV999 ? window.renderMmBillsAndSsLedgerV999(d) : '<div class="card700">Loading Bills &amp; Payment SS Ledger...</div>');
    }

    if (UI970.assetsView === 'UTILITIES') {
      const props = allAssets.filter(a => a.category !== 'Vehicle');
      return kpiHtml + viewBarHtml + `
        <div class="card700">
          <h3 style="margin:0 0 6px;font-size:16px;font-weight:900;">⚡ Society Maintenance (CAM), Electricity (JVVNL), Gas &amp; Property Tax (${props.length})</h3>
          <div style="font-size:12px;color:#64748b;margin-bottom:12px;">Track meter consumer numbers and verify monthly bill clearance across occupied and vacant properties.</div>
          <div class="tbl700-wrap">
            <table class="tbl700">
              <thead><tr><th>Property</th><th>Status</th><th>Electricity (JVVNL K-No.)</th><th>Piped / Cylinder Gas</th><th>Society CAM / Maint.</th><th>UD / Property Tax</th><th>Paid By</th><th>Dec 2026 Check</th><th>Action</th></tr></thead>
              <tbody>
                ${props.map(a => {
                  const u = a.utilities || {};
                  return `<tr>
                    <td><strong>${esc(a.name)}</strong></td>
                    <td>${statusBadgeHtml(a.status)}</td>
                    <td>${u.elecId ? `<strong>${esc(u.elecId)}</strong>` : '<span style="color:#b45309;">Pending K-No.</span>'}</td>
                    <td>${esc(u.gasId || 'Pending')}</td>
                    <td>${u.maintenanceAmt != null ? `<strong>${inr(u.maintenanceAmt)}/mo</strong>` : '<span style="color:#64748b;">Pending Rate</span>'}<div style="font-size:10.5px;color:#64748b;">${esc(u.maintenanceNote || '')}</div></td>
                    <td>${esc(u.propertyTaxStatus || 'Pending')}</td>
                    <td>${esc(u.paidBy || 'Owner')}</td>
                    <td>${u.dec2026Verified ? '<span style="color:#059669;font-weight:800;">✓ Cleared</span>' : '<span style="color:#b45309;font-weight:700;">Pending</span>'}</td>
                    <td>${perms.canEditPhotosAndUtilities ? `<button type="button" class="btn700 btn700-blue" style="padding:4px 9px;font-size:11px;" onclick="window.openMmAssetEditorV970('${esc(a.id)}')">Update</button>` : '<span style="font-size:11px;color:#64748b;">Site Team</span>'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (UI970.assetsView === 'QUEUES') {
      const shk = (d.queues && d.queues.shankarTasks) || [];
      const zhd = (d.queues && d.queues.zahidTasks) || [];
      return kpiHtml + viewBarHtml + `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:14px;">
          ${v.tier !== 'SITE_MEDIA_OPS' ? `
            <div class="card700">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                <div>
                  <h3 style="margin:0;font-size:15px;font-weight:900;">🧾 Shankar — Docs, Agreements, Loans &amp; Rent Recon (${shk.filter(x => !x.done).length})</h3>
                  <div style="font-size:11.5px;color:#64748b;">slsharma365@gmail.com</div>
                </div>
                <button type="button" class="btn700 btn700-blue" style="font-size:11.5px;" onclick="window.copyMmRoleWhatsAppV970('shankar')">📲 Copy WhatsApp Brief</button>
              </div>
              <div style="max-height:460px;overflow-y:auto;display:flex;flex-direction:column;gap:7px;">
                ${shk.map(t => `
                  <label style="display:flex;align-items:flex-start;gap:8px;padding:9px 11px;border-radius:10px;border:1px solid #e2e8f0;background:${t.done ? '#f0fdf4' : '#f8fafc'};cursor:pointer;">
                    <input type="checkbox" ${t.done ? 'checked' : ''} onchange="window.toggleMmQueueTaskV970('${esc(t.id)}', this.checked)" style="margin-top:3px;" />
                    <div style="font-size:12px;">
                      <strong>${esc(t.assetName)}</strong> · <span style="color:#4f46e5;font-weight:700;">${esc(t.category)}</span>
                      <div style="color:#334155;margin-top:2px;${t.done ? 'text-decoration:line-through;opacity:0.65;' : ''}">${esc(t.task)}</div>
                    </div>
                  </label>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${v.tier !== 'SHANKAR_DOCS_RECON' ? `
            <div class="card700">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                <div>
                  <h3 style="margin:0;font-size:15px;font-weight:900;">📸 Zahid &amp; Rakesh — Photos, Videos &amp; Site Meters (${zhd.filter(x => !x.done).length})</h3>
                  <div style="font-size:11.5px;color:#64748b;">khanmdzahid@gmail.com · rklodi95@gmail.com</div>
                </div>
                <button type="button" class="btn700 btn700-amber" style="font-size:11.5px;" onclick="window.copyMmRoleWhatsAppV970('zahid')">📲 Copy WhatsApp Brief</button>
              </div>
              <div style="max-height:460px;overflow-y:auto;display:flex;flex-direction:column;gap:7px;">
                ${zhd.map(t => `
                  <label style="display:flex;align-items:flex-start;gap:8px;padding:9px 11px;border-radius:10px;border:1px solid #e2e8f0;background:${t.done ? '#f0fdf4' : '#f8fafc'};cursor:pointer;">
                    <input type="checkbox" ${t.done ? 'checked' : ''} onchange="window.toggleMmQueueTaskV970('${esc(t.id)}', this.checked)" style="margin-top:3px;" />
                    <div style="font-size:12px;">
                      <strong>${esc(t.assetName)}</strong> · <span style="color:#b45309;font-weight:700;">${esc(t.category)}</span>
                      <div style="color:#334155;margin-top:2px;${t.done ? 'text-decoration:line-through;opacity:0.65;' : ''}">${esc(t.task)}</div>
                    </div>
                  </label>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    if (UI970.assetsView === 'DRIVE_FOLDERS') {
      return kpiHtml + viewBarHtml + renderMmDriveFoldersPanelHtmlV1001(d, false);
    }

    if (UI970.assetsView === 'AUDIT_API' && perms.canViewReadOnlyAuditApi) {
      const flags = d.auditFlags || [];
      return kpiHtml + viewBarHtml + `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;">🛡️ Gemini Read-Only Watchdog Endpoint: <code>GET /api/v970/mm/readonly-audit</code></h3>
              <div style="font-size:12px;color:#64748b;">Zero write capability · Protected by MM Owner session or <code>X-MM-Audit-Token</code> · ${flags.length} active compliance alerts.</div>
            </div>
            <button type="button" class="btn700 btn700-blue" onclick="window.open('/api/v970/mm/readonly-audit?email=' + encodeURIComponent('${esc(v.email)}'), '_blank')">Open Live Read-Only JSON ↗</button>
          </div>
          <div style="display:grid;gap:7px;max-height:460px;overflow-y:auto;">
            ${flags.map(f => `
              <div style="padding:10px 12px;border-radius:11px;border-left:4px solid ${f.severity === 'CRITICAL' ? '#e11d48' : (f.severity === 'HIGH' ? '#d97706' : '#2563eb')};background:#f8fafc;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div style="font-size:12px;">
                  <strong>[${esc(f.severity)}] ${esc(f.assetName)}</strong> — ${esc(f.detail)}
                  <span style="color:#64748b;">(Owner: ${esc(f.owner)})</span>
                </div>
                <button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11px;" onclick="window.openMmAssetEditorV970('${esc(f.assetId)}')">Inspect →</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Default: PORTFOLIO GRID
    const qLow = UI970.searchQ.trim().toLowerCase();
    const filtered = allAssets.filter(a => {
      if (UI970.statusFilter === 'VEHICLES' && a.category !== 'Vehicle') return false;
      if (UI970.statusFilter !== 'ALL' && UI970.statusFilter !== 'VEHICLES' && a.status !== UI970.statusFilter) return false;
      if (UI970.gapFilter === 'MISSING_PHOTOS' && a.photoKind === 'real_photo') return false;
      if (UI970.gapFilter === 'MISSING_POLICE' && !(a.status === 'Rented' && (!a.tenant || a.tenant.policeVerification !== 'Verified'))) return false;
      if (UI970.gapFilter === 'LOANED' && !(a.loan && a.loan.hasLoan)) return false;
      if (qLow) {
        const hay = `${a.id} ${a.name} ${a.unit} ${a.address} ${(a.tenant && a.tenant.name) || ''} ${(a.loan && a.loan.lender) || ''} ${(a.loan && a.loan.lan) || ''}`.toLowerCase();
        if (!hay.includes(qLow)) return false;
      }
      return true;
    });

    return kpiHtml + viewBarHtml + `
      <div class="card700" style="padding:11px 14px;margin-bottom:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${[
            ['ALL', 'All (20)'],
            ['Rented', 'Rented'],
            ['Self-Occupied', 'Self-Occupied'],
            ['Guest House', 'Guest House'],
            ['Airbnb', 'Airbnb'],
            ['Vacant / Unconfirmed', 'Vacant / Unconfirmed'],
            ['VEHICLES', 'Vehicles']
          ].map(([sid, slbl]) => `
            <button type="button" class="preset700-pill ${UI970.statusFilter === sid ? 'active' : ''}" onclick="window.setMmAssetStatusFilterV970('${sid}')">${esc(slbl)}</button>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <select class="filter700-select" onchange="window.setMmAssetGapFilterV970(this.value)">
            <option value="ALL" ${UI970.gapFilter === 'ALL' ? 'selected' : ''}>All Records</option>
            <option value="MISSING_PHOTOS" ${UI970.gapFilter === 'MISSING_PHOTOS' ? 'selected' : ''}>Missing Still Photos</option>
            ${perms.canViewRentFinancials ? `<option value="MISSING_POLICE" ${UI970.gapFilter === 'MISSING_POLICE' ? 'selected' : ''}>Rented: Missing Police Verif</option>` : ''}
            ${perms.canViewLoans ? `<option value="LOANED" ${UI970.gapFilter === 'LOANED' ? 'selected' : ''}>Loaned / Financed Only</option>` : ''}
          </select>
          <input class="filter700-input" style="min-width:210px;" placeholder="Search flat, tenant, bank..." value="${esc(UI970.searchQ)}" oninput="window.setMmAssetSearchV970(this.value)" />
        </div>
      </div>

      <div class="mm970-cards">
        ${filtered.map(a => {
          const thumbHtml = a.photoUrl
            ? `<img src="${esc(a.photoUrl)}" alt="${esc(a.name)}" loading="lazy" />
               <span class="mm970-badge" style="position:absolute;top:10px;left:10px;background:rgba(15,23,42,0.82);color:#fff;">${a.photoKind === 'floor_map' ? '🗺️ Floor Plan Only' : `📸 ${a.drivePhotoCount} Drive Photos`}</span>`
            : `<div style="text-align:center;padding:14px;">
                 <div class="mm970-badge" style="background:${a.photoKind === 'video_only' ? '#dbeafe;color:#1e40af;' : '#fee2e2;color:#991b1b;'}">
                   ${a.photoKind === 'video_only' ? `🎥 ${a.driveVideoCount} Video in Drive · 0 Stills` : '📸 No Photos · Ask Zahid & Rakesh'}
                 </div>
                 <div style="font-size:11px;color:#64748b;margin-top:6px;">${esc(a.id)}</div>
               </div>`;

          return `
            <div class="mm970-card">
              <div>
                <div class="mm970-thumb">${thumbHtml}</div>
                <div style="padding:14px;">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
                    <div>
                      <div style="font-size:14.5px;font-weight:900;color:#0f172a;">${esc(a.name)}</div>
                      <div style="font-size:11.5px;color:#64748b;">${esc(a.bhkOrSpec || a.unit)}</div>
                    </div>
                    ${statusBadgeHtml(a.status)}
                  </div>

                  <div style="margin-top:10px;padding-top:10px;border-top:1px solid #f1f5f9;font-size:12px;display:grid;gap:5px;">
                    ${perms.canViewValuations ? `
                      <div style="display:flex;justify-content:space-between;"><span style="color:#64748b;">Current / Purchase Value:</span><strong>${a.currentValue ? inrCrLakh(a.currentValue) : (a.purchasePrice ? inrCrLakh(a.purchasePrice) + ' (Deed)' : 'Not Set')}</strong></div>
                    ` : ''}
                    ${perms.canViewLoans ? `
                      <div style="display:flex;justify-content:space-between;"><span style="color:#64748b;">Loan / EMI:</span><strong>${a.loan && a.loan.hasLoan ? `${esc(a.loan.lender)} · ${inr(a.loan.emi)}/mo` : 'Debt-Free'}</strong></div>
                    ` : ''}
                    ${perms.canViewRentFinancials && a.status === 'Rented' ? `
                      <div style="display:flex;justify-content:space-between;"><span style="color:#64748b;">Tenant &amp; Rent:</span><strong style="color:#059669;">${esc((a.tenant && a.tenant.name) || 'Missing')} · ${inr(a.tenant && a.tenant.monthlyRent)}</strong></div>
                      <div style="display:flex;justify-content:space-between;"><span style="color:#64748b;">Police Verif / Nov Rent:</span><span><strong>${esc(a.tenant && a.tenant.policeVerification)}</strong> · Nov: <strong>${esc(a.tenant && a.tenant.nov2026 && a.tenant.nov2026.status)}</strong></span></div>
                    ` : ''}
                    <div style="display:flex;justify-content:space-between;"><span style="color:#64748b;">Elec / CAM:</span><span>${esc((a.utilities && a.utilities.elecId) || 'K-No. Pending')} · ${a.utilities && a.utilities.maintenanceAmt != null ? inr(a.utilities.maintenanceAmt) + '/mo' : 'CAM Pending'}</span></div>
                  </div>
                </div>
              </div>
              <div style="padding:10px 14px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                ${a.driveFolderUrl ? `<a href="${esc(a.driveFolderUrl)}" target="_blank" rel="noopener" style="font-size:11.3px;font-weight:700;color:#2563eb;text-decoration:none;">Drive ↗</a>` : '<span></span>'}
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="btn700 btn700-emerald" style="padding:5px 9px;font-size:11.2px;" onclick="window.openMmQuickPhotoDetailModalV999 ? window.openMmQuickPhotoDetailModalV999('${esc(a.id)}','${esc(a.name)}') : window.openMmAssetEditorV970('${esc(a.id)}')">📷 Add Photo / Update Detail</button>
                  <button type="button" class="btn700 btn700-blue" style="padding:5px 9px;font-size:11.2px;" onclick="window.openMmAssetEditorV970('${esc(a.id)}')">Manage →</button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // Interactive Handlers
  window.switchMmSubTabV970 = function (subId) {
    UI970.mmSubTab = subId;
    if (window.STATE) {
      window.STATE.subTab = window.STATE.subTab || {};
      window.STATE.subTab.MM = subId;
    }
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.switchMmAssetsViewV970 = function (v) {
    UI970.assetsView = v;
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.setMmAssetStatusFilterV970 = function (st) {
    UI970.statusFilter = st;
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.setMmAssetGapFilterV970 = function (gf) {
    UI970.gapFilter = gf;
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.setMmAssetSearchV970 = function (q) {
    UI970.searchQ = q || '';
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.toggleMmQueueTaskV970 = async function (taskId, done) {
    const r = await apiMmPost('/api/v970/mm/tasks/toggle', { taskId, done });
    if (!r || !r.ok) return toast970((r && r.error) || 'Not permitted for your role');
    toast970(done ? '✅ Task marked completed!' : 'Task reopened');
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.quickVerifyMmRentV970 = async function (assetId, monthKey) {
    const d = UI970.data;
    const hit = ((d && d.assets) || []).find(x => x.id === assetId);
    if (!hit) return;
    const cur = (hit.tenant && hit.tenant[monthKey]) || {};
    const nextStatus = cur.status === 'Verified' ? 'Pending' : 'Verified';
    const tenantPatch = Object.assign({}, hit.tenant || {});
    tenantPatch[monthKey] = {
      status: nextStatus,
      date: nextStatus === 'Verified' ? new Date().toISOString().slice(0, 10) : '',
      mode: nextStatus === 'Verified' ? 'Bank / UPI Verified' : '',
      ref: nextStatus === 'Verified' ? 'Portal Verified' : ''
    };
    const r = await apiMmPost('/api/v970/mm/assets/save', { assetId, patch: { tenant: tenantPatch } });
    if (r && r.ok) {
      toast970(`✅ ${assetId} ${monthKey.toUpperCase()} rent marked ${nextStatus}`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Update denied');
    }
  };

  window.copyMmRoleWhatsAppV970 = function (who) {
    const d = UI970.data || {};
    const list = who === 'shankar'
      ? ((d.queues && d.queues.shankarTasks) || []).filter(t => !t.done)
      : ((d.queues && d.queues.zahidTasks) || []).filter(t => !t.done);
    const hdr = who === 'shankar'
      ? `*MM Assets — Pending Docs, Rent & Loan Reconciliation for Shankar (${list.length} items)*`
      : `*MM Assets — Pending Property Photos, Videos & Meter Details for Zahid & Rakesh (${list.length} items)*`;
    const lines = [hdr, ''];
    list.forEach((t, idx) => {
      lines.push(`${idx + 1}. *${t.assetName}* (${t.category}): ${t.task}`);
    });
    const text = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    toast970(`📋 Copied ${list.length}-item WhatsApp checklist!`);
  };

  window.openMmAssetEditorV970 = function (assetId) {
    const d = UI970.data || {};
    const perms = (d.viewer && d.viewer.permissions) || {};
    const a = (d.assets || []).find(x => x.id === assetId);
    if (!a) return;
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };

    bg.innerHTML = `
      <div class="mm970-modal">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div>
            <div style="font-size:17px;font-weight:900;">${esc(a.name)} <span style="font-size:12px;color:#64748b;">(${esc(a.id)})</span></div>
            <div style="font-size:12px;color:#64748b;">Only fields permitted for your role (<strong>${esc(d.viewer.tier)}</strong>) are shown &amp; editable.</div>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">✕</button>
        </div>

        <div style="display:grid;gap:14px;font-size:12px;">
          ${perms.canEditStatusAndGeneral || perms.canEditValuations ? `
            <div style="padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;">
              <strong style="display:block;margin-bottom:8px;">👑 Owner Controls — Status &amp; Market Valuation</strong>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">
                <label>Usage Status
                  <select id="mmEdStatus" class="filter700-select" style="width:100%;margin-top:3px;">
                    ${['Rented', 'Self-Occupied', 'Guest House', 'Airbnb', 'Vacant / Unconfirmed'].map(s => `<option value="${s}" ${a.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </label>
                <label>Purchase Price (₹)
                  <input id="mmEdPurchase" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${a.purchasePrice || ''}" />
                </label>
                <label>Current Market Value (₹)
                  <input id="mmEdCurVal" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${a.currentValue || ''}" />
                </label>
              </div>
            </div>
          ` : ''}

          ${perms.canEditLoans ? `
            <div style="padding:12px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe;">
              <strong style="display:block;margin-bottom:8px;">🏦 Loan, EMI Debit Date &amp; Source Bank Reconciliation</strong>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;">
                <label>Lender / Bank
                  <input id="mmEdLender" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc((a.loan && a.loan.lender) || '')}" />
                </label>
                <label>Monthly EMI (₹)
                  <input id="mmEdEmi" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${(a.loan && a.loan.emi) || 0}" />
                </label>
                <label>EMI Debit Day (1–31)
                  <input id="mmEdDebitDay" type="number" min="1" max="31" class="filter700-input" style="width:100%;margin-top:3px;" value="${(a.loan && a.loan.debitDay) || ''}" placeholder="e.g. 5 or 10" />
                </label>
                <label>Debit From Bank A/C
                  <input id="mmEdDebitBank" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc((a.loan && a.loan.debitBank) || '')}" placeholder="e.g. HDFC / Axis / ICICI A/c" />
                </label>
                <label>Principal O/S (₹)
                  <input id="mmEdPrinOs" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${(a.loan && a.loan.principalOs) || 0}" />
                </label>
                <label>Sanction PDF Drive URL
                  <input id="mmEdSancUrl" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc((a.loan && a.loan.sanctionDocUrl) || '')}" />
                </label>
              </div>
            </div>
          ` : ''}

          ${perms.canEditDocsAndRent ? `
            <div style="padding:12px;border-radius:12px;background:#f0fdf4;border:1px solid #bbf7d0;">
              <strong style="display:block;margin-bottom:8px;">👥 Tenant, Agreement PDF &amp; Police Verification</strong>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;">
                <label>Tenant Name
                  <input id="mmEdTenName" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc((a.tenant && a.tenant.name) || '')}" />
                </label>
                <label>Tenant Phone
                  <input id="mmEdTenPhone" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc((a.tenant && a.tenant.phone) || '')}" />
                </label>
                <label>Monthly Rent (₹)
                  <input id="mmEdRent" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${(a.tenant && a.tenant.monthlyRent) || 0}" />
                </label>
                <label>Security Deposit (₹)
                  <input id="mmEdDeposit" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${(a.tenant && a.tenant.deposit) || ''}" />
                </label>
                <label>Police Verification
                  <select id="mmEdPolice" class="filter700-select" style="width:100%;margin-top:3px;">
                    ${['Verified', 'Pending', 'Missing', 'N/A'].map(p => `<option value="${p}" ${(a.tenant && a.tenant.policeVerification) === p ? 'selected' : ''}>${p}</option>`).join('')}
                  </select>
                </label>
                <label>Agreement PDF Drive URL
                  <input id="mmEdAgrUrl" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc((a.tenant && a.tenant.agreementDocUrl) || '')}" />
                </label>
              </div>
            </div>
          ` : ''}

          ${perms.canEditPhotosAndUtilities ? `
            <div style="padding:12px;border-radius:12px;background:#fffbeb;border:1px solid #fde68a;">
              <strong style="display:block;margin-bottom:8px;">📸 Photos, Videos &amp; Utility Meters (Zahid / Rakesh / MM)</strong>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;">
                <label>Drive Photos Folder URL
                  <input id="mmEdPhotoFolder" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc(a.driveFolderUrl || '')}" />
                </label>
                <label>Cover Photo URL
                  <input id="mmEdPhotoUrl" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc(a.photoUrl || '')}" />
                </label>
                <label>Drive Still Photo Count
                  <input id="mmEdPhotoCnt" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${a.drivePhotoCount || 0}" />
                </label>
                <label>Electricity (JVVNL K-No.)
                  <input id="mmEdElecId" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc((a.utilities && a.utilities.elecId) || '')}" />
                </label>
                <label>Gas Consumer ID
                  <input id="mmEdGasId" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc((a.utilities && a.utilities.gasId) || '')}" />
                </label>
                <label>Monthly Society CAM (₹)
                  <input id="mmEdCamAmt" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${a.utilities && a.utilities.maintenanceAmt != null ? a.utilities.maintenanceAmt : ''}" />
                </label>
              </div>
            </div>
          ` : ''}
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.saveMmAssetModalV970('${esc(a.id)}')">💾 Save Authorized Fields</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.saveMmAssetModalV970 = async function (assetId) {
    const d = UI970.data || {};
    const perms = (d.viewer && d.viewer.permissions) || {};
    const a = (d.assets || []).find(x => x.id === assetId);
    if (!a) return;
    const g = (id) => { const el = document.getElementById(id); return el ? el.value : undefined; };
    const patch = {};

    if (perms.canEditStatusAndGeneral && g('mmEdStatus') !== undefined) patch.status = g('mmEdStatus');
    if (perms.canEditValuations) {
      patch.purchasePrice = g('mmEdPurchase');
      patch.currentValue = g('mmEdCurVal');
    }
    if (perms.canEditLoans) {
      patch.loan = Object.assign({}, a.loan || {}, {
        hasLoan: Boolean(g('mmEdLender') || Number(g('mmEdEmi') || 0) > 0),
        lender: g('mmEdLender'),
        emi: Number(g('mmEdEmi') || 0),
        debitDay: g('mmEdDebitDay') ? Number(g('mmEdDebitDay')) : null,
        debitBank: g('mmEdDebitBank') || '',
        principalOs: Number(g('mmEdPrinOs') || 0),
        sanctionDocUrl: g('mmEdSancUrl') || ''
      });
    }
    if (perms.canEditDocsAndRent) {
      patch.tenant = Object.assign({}, a.tenant || {}, {
        name: g('mmEdTenName') || '',
        phone: g('mmEdTenPhone') || '',
        monthlyRent: Number(g('mmEdRent') || 0),
        deposit: g('mmEdDeposit') !== '' ? Number(g('mmEdDeposit')) : null,
        policeVerification: g('mmEdPolice') || 'N/A',
        agreementDocUrl: g('mmEdAgrUrl') || ''
      });
    }
    if (perms.canEditPhotosAndUtilities) {
      patch.driveFolderUrl = g('mmEdPhotoFolder') || '';
      patch.photoUrl = g('mmEdPhotoUrl') || '';
      patch.drivePhotoCount = Number(g('mmEdPhotoCnt') || 0);
      if (patch.photoUrl || patch.drivePhotoCount > 0) patch.photoKind = 'real_photo';
      patch.utilities = Object.assign({}, a.utilities || {}, {
        elecId: g('mmEdElecId') || '',
        gasId: g('mmEdGasId') || '',
        maintenanceAmt: g('mmEdCamAmt') !== '' ? Number(g('mmEdCamAmt')) : null
      });
    }

    const r = await apiMmPost('/api/v970/mm/assets/save', { assetId, patch });
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      toast970(`✅ Saved ${assetId}!`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Could not save');
    }
  };

  window.openAddMmAssetModalV970 = function () {
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    bg.innerHTML = `
      <div class="mm970-modal" style="max-width:520px;">
        <h3 style="margin:0 0 12px;font-size:16px;font-weight:900;">➕ Add New Property or Asset to MM -> Assets</h3>
        <div style="display:grid;gap:10px;font-size:12px;">
          <input id="mmNewName" class="filter700-input" placeholder="Asset / Project Name (e.g. Farmhouse — Ajmer Road) *" />
          <input id="mmNewUnit" class="filter700-input" placeholder="Unit / Reg Number (e.g. Plot 14 / RJ14XX0001) *" />
          <select id="mmNewCat" class="filter700-select">
            <option value="Residential">Residential Property</option>
            <option value="Commercial">Commercial Office / Retail</option>
            <option value="Hospitality">Guest House / Airbnb</option>
            <option value="Land">Plot / Land</option>
            <option value="Vehicle">Vehicle</option>
          </select>
          <select id="mmNewStatus" class="filter700-select">
            <option value="Self-Occupied">Self-Occupied</option>
            <option value="Rented">Rented</option>
            <option value="Guest House">Guest House</option>
            <option value="Airbnb">Airbnb</option>
            <option value="Vacant / Unconfirmed">Vacant / Unconfirmed</option>
          </select>
          <input id="mmNewVal" type="number" class="filter700-input" placeholder="Estimated Current Market Value (₹)" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.submitNewMmAssetV970()">Add to MM -> Assets</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.submitNewMmAssetV970 = async function () {
    const name = (document.getElementById('mmNewName') || {}).value || '';
    const unit = (document.getElementById('mmNewUnit') || {}).value || '';
    const category = (document.getElementById('mmNewCat') || {}).value || 'Residential';
    const status = (document.getElementById('mmNewStatus') || {}).value || 'Self-Occupied';
    const currentValue = (document.getElementById('mmNewVal') || {}).value || '';
    const r = await apiMmPost('/api/v970/mm/assets/add', { name, unit, category, status, currentValue });
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      toast970(`✅ Added ${r.asset.name}!`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Failed to add asset');
    }
  };

  window.openAddMmSubTabModalV970 = function () {
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    bg.innerHTML = `
      <div class="mm970-modal" style="max-width:520px;">
        <h3 style="margin:0 0 8px;font-size:16px;font-weight:900;">➕ Add New Sub-Tab Inside MM</h3>
        <div style="font-size:12px;color:#64748b;margin-bottom:12px;">Create additional personal/executive workspaces inside your <strong>MM</strong> tab (e.g. Investments &amp; FDs, Family Legal Vault, Personal Tax/CA, Private Goals).</div>
        <div style="display:grid;gap:10px;font-size:12px;">
          <input id="mmSubLbl" class="filter700-input" placeholder="Sub-Tab Name (e.g. Investments & FDs) *" />
          <input id="mmSubIco" class="filter700-input" placeholder="Emoji Icon (e.g. 📈, 🏦, 🗂️)" value="📈" />
          <input id="mmSubDesc" class="filter700-input" placeholder="Short description..." />
          <select id="mmSubVis" class="filter700-select">
            <option value="MM_OWNER_ONLY">🔒 Strictly MM Only (100% Private to Manish Mittal)</option>
            <option value="SHANKAR_SHARED">👥 MM + Shankar (Accounts Reconciliation Scope)</option>
          </select>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-blue" onclick="window.submitNewMmSubTabV970()">Create MM Sub-Tab</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.submitNewMmSubTabV970 = async function () {
    const label = (document.getElementById('mmSubLbl') || {}).value || '';
    const icon = (document.getElementById('mmSubIco') || {}).value || '📌';
    const description = (document.getElementById('mmSubDesc') || {}).value || '';
    const visSel = (document.getElementById('mmSubVis') || {}).value || 'MM_OWNER_ONLY';
    const payload = {
      label,
      icon,
      description,
      visibility: visSel === 'SHANKAR_SHARED' ? 'ROLE_SCOPED' : 'MM_OWNER_ONLY',
      allowedTiers: visSel === 'SHANKAR_SHARED' ? ['MM_OWNER', 'SHANKAR_DOCS_RECON'] : ['MM_OWNER']
    };
    const r = await apiMmPost('/api/v970/mm/submodules/add', payload);
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      UI970.mmSubTab = r.subModule.id;
      toast970(`✅ Created "${r.subModule.label}" inside MM!`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Could not create sub-tab');
    }
  };

  window.saveMmCustomItemV970 = async function (subModuleId, titleId, noteId) {
    const title = ((document.getElementById(titleId) || {}).value || '').trim();
    const note = ((document.getElementById(noteId) || {}).value || '').trim();
    if (!title) return toast970('Enter a title first');
    const r = await apiMmPost('/api/v970/mm/submodules/item', { subModuleId, title, note });
    if (r && r.ok) {
      toast970('✅ Saved to MM!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.saveMmCustomItemFullV970 = async function (subModuleId) {
    const title = ((document.getElementById('mm970CustTitle') || {}).value || '').trim();
    const amountOrRef = ((document.getElementById('mm970CustRef') || {}).value || '').trim();
    const docUrl = ((document.getElementById('mm970CustUrl') || {}).value || '').trim();
    const note = ((document.getElementById('mm970CustNote') || {}).value || '').trim();
    if (!title) return toast970('Enter an item title first');
    const r = await apiMmPost('/api/v970/mm/submodules/item', { subModuleId, title, amountOrRef, docUrl, note });
    if (r && r.ok) {
      toast970('✅ Entry added!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.saveMmAclEntryV970 = async function () {
    const targetEmail = ((document.getElementById('mm970AclEmail') || {}).value || '').trim();
    const name = ((document.getElementById('mm970AclName') || {}).value || '').trim();
    const tier = ((document.getElementById('mm970AclTier') || {}).value || 'SITE_MEDIA_OPS');
    const r = await apiMmPost('/api/v970/mm/acl/save', { targetEmail, name, tier });
    if (r && r.ok) {
      toast970(`✅ Updated MM access for ${targetEmail}`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Failed to update access');
    }
  };


  // ==========================================================================
  // v9.9.9: MM -> HEALTH & MULTI-CATEGORY INSURANCE VAULT UI (MM_OWNER ONLY)
  // ==========================================================================
  function renderMmHealthSubModuleHtml(d) {
    const hv = d.healthVault || {};
    const hk = hv.kpis || {};
    const prof = hv.patientProfile || {};
    const links = hv.masterVaultLinks || {};
    const policies = hv.policies || [];
    const biomarkers = hv.biomarkers || [];
    const meds = hv.medications || [];
    const doseLog = hv.todayDoseLog || {};
    const consults = hv.consultations || [];
    const alerts = hv.watchdogAlerts || [];
    const shankarDocs = hv.shankarInsuranceDocChecklist || [];

    const views = [
      ['POLICIES', `🛡️ All Insurance (${policies.length})`],
      ['BIOMARKERS', `🧬 Biomarkers & Lab Trends (${biomarkers.length})`],
      ['MEDICATIONS', `💊 5-Window Meds & Thorne (${Object.keys(doseLog).length}/${meds.length})`],
      ['CONSULTATIONS', `🩺 Consultations & Rx (${consults.length})`],
      ['DRIVE_SYNC', `📂 Drive Folders Sync (${(hv.driveFolders || d.driveFolders || []).length})`],
      ['WATCHDOG', `🚨 Renewal & Lab Watchdog (${alerts.length})`]
    ];
    if (!views.some(v => v[0] === UI970.healthView)) UI970.healthView = 'POLICIES';

    const heroAndKpis = `
      <div class="mm999-health-hero">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="background:rgba(244,63,94,0.22);color:#fecdd3;border:1px solid rgba(251,113,133,0.45);padding:2px 10px;border-radius:999px;font-size:11px;font-weight:800;">🔒 STRICTLY MM ONLY · ZERO STAFF OR TALLY LEAKAGE</span>
            <span style="font-size:12px;color:#cbd5e1;">DOB: <strong>16-Jun-1976 (Age 50)</strong> · Height 169.5 cm · Weight 75 kg (BMI 26.1)</span>
          </div>
          <div style="font-size:16px;font-weight:900;margin-top:6px;">Unified Health, Biomarkers, 5-Window Rx/Thorne &amp; All-Category Insurance Vault</div>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          ${links.medicalReportsFolderUrl ? `<a class="btn700 btn700-soft" href="${esc(links.medicalReportsFolderUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">📂 Medical Reports ↗</a>` : ''}
          ${links.policiesFolderUrl ? `<a class="btn700 btn700-soft" href="${esc(links.policiesFolderUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">📂 Policies Drive ↗</a>` : ''}
          ${links.legacyInsuranceFolderUrl ? `<a class="btn700 btn700-soft" href="${esc(links.legacyInsuranceFolderUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">📂 LIC Vault ↗</a>` : ''}
          <button type="button" class="btn700 btn700-emerald" onclick="window.exportMmHealthVaultJsonV999()">⬇ Export JSON</button>
        </div>
      </div>

      <div class="mm970-kpi-grid">
        <div class="mm970-kpi" style="border-top:3px solid #059669;">
          <div class="mm970-kpi-lbl">HEALTH + PA PROTECTION</div>
          <div class="mm970-kpi-val" style="color:#059669;">${inrCrLakh(hk.totalHealthAndPaCoverRs)}</div>
          <div class="mm970-kpi-sub">Optima Secure ₹65L (+₹10L CI) · PA ₹1Cr · GHI ₹1.5L</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #2563eb;">
          <div class="mm970-kpi-lbl">TERM + CANCER LIFE COVER</div>
          <div class="mm970-kpi-val" style="color:#1d4ed8;">${inrCrLakh(hk.totalLifeAndCancerCoverRs)}</div>
          <div class="mm970-kpi-sub">Tata AIA Term ₹1Cr + LIC Plan 905 Cancer ₹50L</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #7c3aed;">
          <div class="mm970-kpi-lbl">MOTOR &amp; DEVICE COVER</div>
          <div class="mm970-kpi-val">${inrCrLakh(hk.totalMotorAndAssetCoverRs)}</div>
          <div class="mm970-kpi-sub">GLC 220d IDV ₹71.49L + AppleCare+ (2 Motor PDFs Due)</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #4f46e5;">
          <div class="mm970-kpi-lbl">ANNUAL PREMIUM OUTFLOW</div>
          <div class="mm970-kpi-val">${inr(hk.totalAnnualPremiumOutflowRs)}</div>
          <div class="mm970-kpi-sub">Free Unused Check-up Credit: <strong style="color:#059669;">₹10,000</strong></div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #e11d48;cursor:pointer;" onclick="window.switchMmHealthViewV999('WATCHDOG')">
          <div class="mm970-kpi-lbl">RENEWAL &amp; LAB WATCHDOG</div>
          <div class="mm970-kpi-val" style="color:#be123c;">${hk.watchdogAlertsCount || 0} Alerts</div>
          <div class="mm970-kpi-sub">1 Expired Office Policy · Latest Lab PDF: ${esc(hk.latestLabReportDate || '2023-07-24')}</div>
        </div>
      </div>

      <div class="mm970-viewbar">
        ${views.map(([vid, vlbl]) => `
          <button type="button" class="mm970-viewbtn ${UI970.healthView === vid ? 'active' : ''}" onclick="window.switchMmHealthViewV999('${vid}')">${esc(vlbl)}</button>
        `).join('')}
      </div>
    `;

    if (UI970.healthView === 'POLICIES') {
      const cats = ['ALL', 'Health', 'Personal Accident', 'Corporate GHI', 'Term & Life', 'Motor & Fleet', 'Property & Office', 'Device & Travel'];
      const qLow = (UI970.healthSearchQ || '').trim().toLowerCase();
      const filtered = policies.filter(p => {
        if (UI970.policyCatFilter !== 'ALL' && p.category !== UI970.policyCatFilter) return false;
        if (!qLow) return true;
        const hay = `${p.insurer} ${p.planName} ${p.policyNumber} ${p.coverageBreakdown} ${p.status} ${p.notes}`.toLowerCase();
        return hay.includes(qLow);
      });

      return heroAndKpis + `
        <div class="card700" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${cats.map(c => `
                <button type="button" class="btn700 ${UI970.policyCatFilter === c ? 'btn700-blue' : 'btn700-soft'}" style="padding:4px 10px;font-size:11.5px;" onclick="window.setMmPolicyCatFilterV999('${esc(c)}')">${esc(c)}</button>
              `).join('')}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input class="filter700-input" style="min-width:210px;" placeholder="Search insurer, policy #, vehicle..." value="${esc(UI970.healthSearchQ)}" oninput="window.setMmHealthSearchV999(this.value)" />
              <button type="button" class="btn700 btn700-emerald" onclick="window.openMmPolicyUpsertModalV999('')">➕ Add / Upgrade Policy</button>
            </div>
          </div>

          <div class="mm999-pol-grid">
            ${filtered.map(p => {
              const stLow = String(p.status || '').toLowerCase();
              const cls = stLow.includes('expired') ? 'expired' : ((stLow.includes('pending') || stLow.includes('verify')) ? 'pending' : '');
              const badgeStyle = stLow.includes('expired')
                ? 'background:#fee2e2;color:#991b1b;'
                : (stLow.includes('pending') || stLow.includes('verify')
                  ? 'background:#fef3c7;color:#92400e;'
                  : (stLow.includes('matured') || stLow.includes('archived')
                    ? 'background:#e2e8f0;color:#334155;'
                    : 'background:#dcfce7;color:#166534;'));
              return `
                <div class="mm999-pol-card ${cls}">
                  <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                      <span class="mm999-pill-cat">${esc(p.category)}</span>
                      <span class="mm970-badge" style="${badgeStyle}">${esc(p.status)}${typeof p.daysToRenewal === 'number' && p.daysToRenewal >= 0 ? ` · ${p.daysToRenewal}d` : ''}</span>
                    </div>
                    <div style="font-size:14px;font-weight:900;color:#0f172a;">${esc(p.planName)}</div>
                    <div style="font-size:12px;color:#475569;margin-top:2px;"><strong>${esc(p.insurer)}</strong> · Policy/Ref: <code>${esc(p.policyNumber)}</code></div>
                    ${p.customerOrCardId ? `<div style="font-size:11px;color:#64748b;margin-top:2px;">${esc(p.customerOrCardId)}</div>` : ''}
                    <div style="display:flex;justify-content:space-between;gap:8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin:8px 0;font-size:12px;">
                      <div><div style="font-size:10px;color:#64748b;font-weight:700;">COVER / IDV</div><strong style="color:#0f172a;">${p.sumInsuredRs > 0 ? inrCrLakh(p.sumInsuredRs) : 'Verify / Warranty'}</strong></div>
                      <div><div style="font-size:10px;color:#64748b;font-weight:700;">PREMIUM</div><strong style="color:#4f46e5;">${p.annualPremiumRs > 0 ? inr(p.annualPremiumRs) + '/yr' : esc(p.premiumFrequency || '—')}</strong></div>
                      <div><div style="font-size:10px;color:#64748b;font-weight:700;">VALID TILL</div><strong>${esc(p.endDate || 'Verify')}</strong></div>
                    </div>
                    <div style="font-size:11.5px;color:#334155;line-height:1.45;">${esc(p.coverageBreakdown)}</div>
                    <div style="font-size:11px;color:#64748b;margin-top:5px;"><strong>Insured:</strong> ${esc(p.insuredMembers || '—')}${p.nominee ? ` · <strong>Nominee:</strong> ${esc(p.nominee)}` : ''}</div>
                    ${p.notes ? `<div style="font-size:11px;color:#0f172a;background:rgba(241,245,249,0.85);padding:6px 8px;border-radius:8px;margin-top:6px;">💡 ${esc(p.notes)}</div>` : ''}
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:8px;border-top:1px solid #e2e8f0;">
                    <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:11.5px;font-weight:700;">
                      ${p.sourceUrl ? `<a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener" style="color:#2563eb;">📄 ${esc(p.sourceLabel || 'Source Doc')} ↗</a>` : '<span style="color:#b45309;">Pending Upload</span>'}
                      ${p.secondaryUrl ? `<a href="${esc(p.secondaryUrl)}" target="_blank" rel="noopener" style="color:#475569;">Prior/Vault ↗</a>` : ''}
                    </div>
                    <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;font-size:11.5px;" onclick="window.openMmPolicyUpsertModalV999('${esc(p.id)}')">Edit / Renew</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (UI970.healthView === 'DRIVE_SYNC') {
      return heroAndKpis + renderMmDriveFoldersPanelHtmlV1001(d, true);
    }

    if (UI970.healthView === 'BIOMARKERS') {
      const rpts = hv.biomarkerReports || [];
      return heroAndKpis + `
        <div class="card700" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;">🧬 ${rpts.length}-Report Longitudinal Blood Biomarkers (Dr. B. Lal Clinical Laboratory, Jaipur — Incl. 02-Nov-2025 MRC3472)</h3>
              <div style="font-size:12px;color:#64748b;">Verified across ${rpts.map(r => `<a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener" style="font-weight:700;">${esc(r.label)} (#${esc(r.labRefNo)}) ↗</a>${r.smartReportUrl ? ` <a href="${esc(r.smartReportUrl)}" target="_blank" rel="noopener" style="font-size:11px;color:#059669;font-weight:700;">[SmartReport ↗]</a>` : ''}`).join(' · ')}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn700 btn700-emerald" onclick="window.syncMmRespectiveDriveFoldersV1001()">🔄 Sync Medical Reports Folder</button>
              <button type="button" class="btn700 btn700-blue" onclick="window.openMmBiomarkerModalV999('')">➕ Log New Lab Reading</button>
            </div>
          </div>
          <div class="tbl700-wrap">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>System</th>
                  <th>Biomarker</th>
                  <th>25-Feb-2022</th>
                  <th>21-Aug-2022</th>
                  <th>24-Jul-2023</th>
                  <th>02-Nov-2025 (MRC3472 / Latest)</th>
                  <th>Reference Range</th>
                  <th>Status</th>
                  <th>Clinical Context &amp; Action</th>
                </tr>
              </thead>
              <tbody>
                ${biomarkers.map(b => {
                  const fl = String(b.flag || '').toLowerCase();
                  const bStyle = (fl.includes('optimal') || fl.includes('normal'))
                    ? 'background:#dcfce7;color:#166534;'
                    : ((fl.includes('deficient') || fl.includes('elevated') || fl.includes('insufficient') || fl === 'low') ? 'background:#fee2e2;color:#991b1b;' : 'background:#fef3c7;color:#92400e;');
                  const novDisp = b.nov2025 != null ? b.nov2025 : b.latest;
                  return `<tr>
                    <td><span class="mm999-pill-cat">${esc(b.group)}</span></td>
                    <td><strong>${esc(b.name)}</strong> <span style="font-size:11px;color:#64748b;">(${esc(b.unit)})</span></td>
                    <td>${b.feb2022 != null ? esc(b.feb2022) : '—'}</td>
                    <td>${b.aug2022 != null ? esc(b.aug2022) : '—'}</td>
                    <td>${b.jul2023 != null ? esc(b.jul2023) : '—'}</td>
                    <td><strong style="font-size:13px;">${esc(b.latest != null ? b.latest : novDisp)} ${esc(b.unit)}</strong><div style="font-size:10.5px;color:#64748b;">${esc(b.latestDate)}</div></td>
                    <td style="font-size:11.5px;color:#475569;">${esc(b.refRange)}</td>
                    <td><span class="mm970-badge" style="${bStyle}">${esc(b.flag)}</span></td>
                    <td style="font-size:11.5px;color:#334155;">
                      ${esc(b.note)}
                      ${b.sourceUrl ? `<a href="${esc(b.sourceUrl)}" target="_blank" rel="noopener" style="margin-left:5px;font-weight:700;color:#2563eb;">PDF ↗</a>` : ''}
                      <button type="button" class="btn700 btn700-soft" style="padding:2px 7px;font-size:10.5px;margin-left:6px;" onclick="window.openMmBiomarkerModalV999('${esc(b.id)}')">Update</button>
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (UI970.healthView === 'MEDICATIONS') {
      return heroAndKpis + `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;">💊 Active 5-Window Daily Prescription &amp; Thorne / MacuGuard Schedule</h3>
              <div style="font-size:12px;color:#64748b;">Synced from your Nov 22–28, 2026 regimen (oral Retinol retired -> MacuGuard 9 AM; Thorne Basic Nutrients 1 cap/day; 2-hr mineral-free buffer around 1 PM Concor COR 2.5).</div>
            </div>
            <button type="button" class="btn700 btn700-blue" onclick="window.openMmMedicationModalV999('')">➕ Add / Edit Medication</button>
          </div>
          ${meds.map(m => {
            const takenAt = doseLog[m.id];
            return `
              <div class="mm999-med-win" style="${takenAt ? 'border-color:#86efac;background:#f0fdf4;' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                  <div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <span class="mm970-badge" style="background:#0f172a;color:#fde68a;">⏰ ${esc(m.windowTime)}</span>
                      <span style="font-size:11.5px;font-weight:800;color:#475569;">${esc(m.windowLabel)}</span>
                      <span class="mm970-badge" style="${m.kind.includes('Rx') ? 'background:#fee2e2;color:#991b1b;' : 'background:#eff6ff;color:#1d4ed8;'}">${esc(m.kind)}</span>
                      <span class="mm970-badge" style="background:#f1f5f9;color:#334155;">${esc(m.dose)} · ${esc(m.frequency)}</span>
                    </div>
                    <div style="font-size:14.5px;font-weight:900;margin-top:5px;color:#0f172a;">${esc(m.name)}</div>
                    <div style="font-size:12px;color:#475569;">${esc(m.composition)}</div>
                    <div style="font-size:11.5px;color:#334155;margin-top:4px;">🛡️ ${esc(m.clinicalGuardrail)}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <button type="button" class="btn700 ${takenAt ? 'btn700-emerald' : 'btn700-amber'}" onclick="window.toggleMmDoseTodayV999('${esc(m.id)}')">
                      ${takenAt ? `✓ Taken (${esc(takenAt.slice(11, 16))})` : 'Mark Taken Today'}
                    </button>
                    <button type="button" class="btn700 btn700-soft" onclick="window.openMmMedicationModalV999('${esc(m.id)}')">Edit</button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    if (UI970.healthView === 'CONSULTATIONS') {
      const conds = prof.managedConditions || [];
      return heroAndKpis + `
        <div class="card700" style="margin-bottom:14px;">
          <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">📋 Active Clinical Summary &amp; Managed Conditions</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">
            ${conds.map(c => `
              <div style="padding:11px 13px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;">
                <div style="font-size:13px;font-weight:900;color:#0f172a;">${esc(c.condition)} <span style="font-size:11px;color:#64748b;">(${esc(c.since)})</span></div>
                <div style="font-size:11.5px;color:#334155;margin-top:4px;">${esc(c.status)}</div>
                ${c.sourceUrl ? `<div style="margin-top:5px;font-size:11px;"><a href="${esc(c.sourceUrl)}" target="_blank" rel="noopener" style="color:#2563eb;font-weight:700;">${esc(c.sourceLabel)} ↗</a></div>` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <h3 style="margin:0;font-size:16px;font-weight:900;">🩺 Doctor Consultations &amp; Prescription Vault (${consults.length})</h3>
            <button type="button" class="btn700 btn700-blue" onclick="window.openMmConsultationModalV999()">➕ Log Consultation / Rx</button>
          </div>
          ${consults.map(c => `
            <div style="padding:13px 15px;border:1px solid #e2e8f0;border-radius:13px;margin-bottom:10px;background:#ffffff;">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
                <strong style="font-size:14px;color:#0f172a;">${esc(c.date)} — ${esc(c.doctorOrClinic)}</strong>
                <span class="mm999-pill-cat">${esc(c.specialty)}</span>
              </div>
              <div style="font-size:12.5px;font-weight:700;color:#be123c;margin-top:4px;">Focus / Diagnosis: ${esc(c.diagnosisOrFocus)}</div>
              <div style="font-size:12px;color:#334155;margin-top:4px;line-height:1.45;">${esc(c.rxSummary)}</div>
              ${c.sourceUrl ? `<div style="margin-top:6px;font-size:11.5px;"><a href="${esc(c.sourceUrl)}" target="_blank" rel="noopener" style="color:#2563eb;font-weight:700;">📄 ${esc(c.sourceLabel || 'Open Prescription')} ↗</a></div>` : ''}
            </div>
          `).join('')}
        </div>
      `;
    }

    // WATCHDOG VIEW
    return heroAndKpis + `
      <div class="card700" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:900;">🚨 Live Health, Lab &amp; Multi-Category Insurance Watchdog (${alerts.length})</h3>
            <div style="font-size:12px;color:#64748b;">Also exposed strictly read-only on <code>/api/v970/mm/readonly-audit</code> so Gemini can audit renewals, missing motor/property PDFs &amp; overdue check-ups anytime.</div>
          </div>
          <button type="button" class="btn700 btn700-blue" onclick="window.copyShankarInsuranceChecklistV999()">📋 Copy Shankar Policy-Doc Checklist (${shankarDocs.length})</button>
        </div>
        ${alerts.map(a => {
          const sevBg = a.severity === 'CRITICAL' ? '#fff1f2' : (a.severity === 'HIGH' ? '#fffbeb' : '#f8fafc');
          const sevBd = a.severity === 'CRITICAL' ? '#fda4af' : (a.severity === 'HIGH' ? '#fcd34d' : '#cbd5e1');
          return `
            <div style="padding:12px 15px;border:1.5px solid ${sevBd};background:${sevBg};border-radius:13px;margin-bottom:9px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                <strong style="font-size:13.5px;color:#0f172a;">[${esc(a.severity)}] ${esc(a.title)}</strong>
                <span class="mm970-badge" style="background:#ffffff;color:#334155;border:1px solid #cbd5e1;">${esc(a.category)} · ${esc(a.owner)}</span>
              </div>
              <div style="font-size:12px;color:#334155;margin-top:5px;line-height:1.45;">${esc(a.detail)}</div>
              ${a.sourceUrl ? `<div style="margin-top:6px;font-size:11.5px;"><a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener" style="color:#2563eb;font-weight:700;">Verify Source Document ↗</a></div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  window.switchMmHealthViewV999 = function (vid) {
    UI970.healthView = vid;
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.setMmPolicyCatFilterV999 = function (cat) {
    UI970.policyCatFilter = cat;
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.setMmHealthSearchV999 = function (val) {
    UI970.healthSearchQ = val || '';
    window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.toggleMmDoseTodayV999 = async function (medId) {
    const r = await apiMmPost('/api/v970/mm/health/medication/toggle-dose', { medId });
    if (r && r.ok) {
      toast970('✅ Updated daily medication log');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.copyShankarInsuranceChecklistV999 = function () {
    const hv = (UI970.data && UI970.data.healthVault) || {};
    const list = hv.shankarInsuranceDocChecklist || [];
    const lines = ['Shankar — Pending Insurance Policy Docs & Renewal Verification (Zero Clinical Info):']
      .concat(list.map((it, idx) => `${idx + 1}. ${it.title}`));
    const txt = lines.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => toast970('📋 Copied Shankar Insurance Doc Checklist!'));
    } else {
      toast970(txt);
    }
  };

  window.exportMmHealthVaultJsonV999 = function () {
    const hv = (UI970.data && UI970.data.healthVault) || {};
    const blob = new Blob([JSON.stringify(hv, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'MM_Health_And_Insurance_Vault_v999.json';
    a.click();
  };

  window.openMmPolicyUpsertModalV999 = function (policyId) {
    const hv = (UI970.data && UI970.data.healthVault) || {};
    const ex = (hv.policies || []).find(x => x.id === policyId) || {};
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    const cats = ['Health', 'Personal Accident', 'Corporate GHI', 'Term & Life', 'Motor & Fleet', 'Property & Office', 'Device & Travel'];
    const statuses = ['Active', 'Verify Autopay', 'Pending PDF Upload', 'Verify Status', 'Expired — Action Required', 'Matured (2026)', 'Archived / Trip Completed'];
    bg.innerHTML = `
      <div class="mm970-modal" style="max-width:680px;">
        <h3 style="margin:0 0 8px;font-size:16px;font-weight:900;">${ex.id ? '🛡️ Edit / Upgrade Insurance Policy' : '➕ Add Insurance Policy to MM -> Health'}</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;font-size:12px;">
          <select id="mmPolCat" class="filter700-select">${cats.map(c => `<option value="${esc(c)}" ${ex.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
          <select id="mmPolStatus" class="filter700-select">${statuses.map(s => `<option value="${esc(s)}" ${ex.status === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
          <input id="mmPolInsurer" class="filter700-input" placeholder="Insurer (e.g. HDFC ERGO, Tata AIG, LIC) *" value="${esc(ex.insurer || '')}" />
          <input id="mmPolNo" class="filter700-input" placeholder="Policy / Proposal / Agreement No. *" value="${esc(ex.policyNumber || '')}" />
          <input id="mmPolPlan" class="filter700-input" style="grid-column:span 2;" placeholder="Plan & Asset/Member Title *" value="${esc(ex.planName || '')}" />
          <input id="mmPolSi" class="filter700-input" type="number" placeholder="Sum Insured / IDV (₹)" value="${esc(ex.sumInsuredRs != null ? ex.sumInsuredRs : '')}" />
          <input id="mmPolPrem" class="filter700-input" type="number" placeholder="Annual Premium (₹)" value="${esc(ex.annualPremiumRs != null ? ex.annualPremiumRs : '')}" />
          <input id="mmPolStart" class="filter700-input" type="date" value="${esc(ex.startDate || '')}" />
          <input id="mmPolEnd" class="filter700-input" type="date" value="${esc(ex.endDate || '')}" />
          <input id="mmPolMembers" class="filter700-input" placeholder="Insured Members / Vehicle Reg" value="${esc(ex.insuredMembers || 'Manish Mittal')}" />
          <input id="mmPolNominee" class="filter700-input" placeholder="Nominee / Hypothecation" value="${esc(ex.nominee || '')}" />
          <input id="mmPolBreak" class="filter700-input" style="grid-column:span 2;" placeholder="Coverage Breakdown (Base, Restore, Add-Ons, Deductible...)" value="${esc(ex.coverageBreakdown || '')}" />
          <input id="mmPolUrl" class="filter700-input" style="grid-column:span 2;" placeholder="Drive / Gmail Policy PDF Link" value="${esc(ex.sourceUrl || '')}" />
          <input id="mmPolNotes" class="filter700-input" style="grid-column:span 2;" placeholder="Renewal / Claim / Advisor Notes" value="${esc(ex.notes || '')}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.submitMmPolicyUpsertV999('${esc(ex.id || '')}')">Save Policy</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.submitMmPolicyUpsertV999 = async function (existingId) {
    const payload = {
      id: existingId || undefined,
      category: (document.getElementById('mmPolCat') || {}).value,
      status: (document.getElementById('mmPolStatus') || {}).value,
      insurer: (document.getElementById('mmPolInsurer') || {}).value,
      policyNumber: (document.getElementById('mmPolNo') || {}).value,
      planName: (document.getElementById('mmPolPlan') || {}).value,
      sumInsuredRs: (document.getElementById('mmPolSi') || {}).value,
      annualPremiumRs: (document.getElementById('mmPolPrem') || {}).value,
      startDate: (document.getElementById('mmPolStart') || {}).value,
      endDate: (document.getElementById('mmPolEnd') || {}).value,
      insuredMembers: (document.getElementById('mmPolMembers') || {}).value,
      nominee: (document.getElementById('mmPolNominee') || {}).value,
      coverageBreakdown: (document.getElementById('mmPolBreak') || {}).value,
      sourceUrl: (document.getElementById('mmPolUrl') || {}).value,
      notes: (document.getElementById('mmPolNotes') || {}).value
    };
    const r = await apiMmPost('/api/v970/mm/health/policy/upsert', payload);
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      toast970('✅ Saved policy to MM -> Health!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Failed to save policy');
    }
  };

  window.openMmBiomarkerModalV999 = function (bmId) {
    const hv = (UI970.data && UI970.data.healthVault) || {};
    const ex = (hv.biomarkers || []).find(x => x.id === bmId) || {};
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    bg.innerHTML = `
      <div class="mm970-modal" style="max-width:540px;">
        <h3 style="margin:0 0 8px;font-size:16px;font-weight:900;">🧬 ${ex.id ? 'Update Biomarker Reading' : 'Log New Biomarker Result'}</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;font-size:12px;">
          <input id="mmBmGroup" class="filter700-input" placeholder="System (e.g. Glycemic, Lipids)" value="${esc(ex.group || 'Glycemic')}" />
          <input id="mmBmDate" class="filter700-input" type="date" value="${esc(ex.latestDate || '2026-12-10')}" />
          <input id="mmBmName" class="filter700-input" style="grid-column:span 2;" placeholder="Biomarker Name (e.g. HbA1c) *" value="${esc(ex.name || '')}" />
          <input id="mmBmVal" class="filter700-input" placeholder="Latest Value *" value="${esc(ex.latest != null ? ex.latest : '')}" />
          <input id="mmBmUnit" class="filter700-input" placeholder="Unit (%, mg/dL, ng/mL)" value="${esc(ex.unit || '')}" />
          <input id="mmBmRef" class="filter700-input" placeholder="Reference Range" value="${esc(ex.refRange || '')}" />
          <input id="mmBmFlag" class="filter700-input" placeholder="Status (Optimal, Elevated...)" value="${esc(ex.flag || 'Normal')}" />
          <input id="mmBmNote" class="filter700-input" style="grid-column:span 2;" placeholder="Lab / Doctor Notes & Drive Link" value="${esc(ex.note || '')}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-blue" onclick="window.submitMmBiomarkerV999('${esc(ex.id || '')}')">Save Lab Result</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.submitMmBiomarkerV999 = async function (existingId) {
    const r = await apiMmPost('/api/v970/mm/health/biomarker/upsert', {
      id: existingId || undefined,
      group: (document.getElementById('mmBmGroup') || {}).value,
      latestDate: (document.getElementById('mmBmDate') || {}).value,
      name: (document.getElementById('mmBmName') || {}).value,
      latest: (document.getElementById('mmBmVal') || {}).value,
      unit: (document.getElementById('mmBmUnit') || {}).value,
      refRange: (document.getElementById('mmBmRef') || {}).value,
      flag: (document.getElementById('mmBmFlag') || {}).value,
      note: (document.getElementById('mmBmNote') || {}).value
    });
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      toast970('✅ Saved lab reading!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Failed to save lab reading');
    }
  };

  window.openMmMedicationModalV999 = function (medId) {
    const hv = (UI970.data && UI970.data.healthVault) || {};
    const ex = (hv.medications || []).find(x => x.id === medId) || {};
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    bg.innerHTML = `
      <div class="mm970-modal" style="max-width:540px;">
        <h3 style="margin:0 0 8px;font-size:16px;font-weight:900;">💊 ${ex.id ? 'Edit Medication / Supplement' : 'Add Medication / Supplement'}</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;font-size:12px;">
          <input id="mmMedTime" class="filter700-input" placeholder="Window Time (e.g. 08:30 AM)" value="${esc(ex.windowTime || '09:00 AM')}" />
          <input id="mmMedKind" class="filter700-input" placeholder="Prescription Rx or Targeted Supplement" value="${esc(ex.kind || 'Prescription Rx')}" />
          <input id="mmMedWinLbl" class="filter700-input" style="grid-column:span 2;" placeholder="Meal / Window Rule" value="${esc(ex.windowLabel || 'After Breakfast')}" />
          <input id="mmMedName" class="filter700-input" style="grid-column:span 2;" placeholder="Medicine / Supplement Name *" value="${esc(ex.name || '')}" />
          <input id="mmMedComp" class="filter700-input" style="grid-column:span 2;" placeholder="Active Composition / Strength" value="${esc(ex.composition || '')}" />
          <input id="mmMedDose" class="filter700-input" placeholder="Dose (e.g. 1 Tablet)" value="${esc(ex.dose || '1 Tablet')}" />
          <input id="mmMedFreq" class="filter700-input" placeholder="Frequency (Daily, Mon/Wed/Fri)" value="${esc(ex.frequency || 'Daily')}" />
          <input id="mmMedGuard" class="filter700-input" style="grid-column:span 2;" placeholder="Clinical Guardrail / Spacing Note" value="${esc(ex.clinicalGuardrail || '')}" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.submitMmMedicationV999('${esc(ex.id || '')}')">Save Regimen Item</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.submitMmMedicationV999 = async function (existingId) {
    const r = await apiMmPost('/api/v970/mm/health/medication/upsert', {
      id: existingId || undefined,
      windowTime: (document.getElementById('mmMedTime') || {}).value,
      kind: (document.getElementById('mmMedKind') || {}).value,
      windowLabel: (document.getElementById('mmMedWinLbl') || {}).value,
      name: (document.getElementById('mmMedName') || {}).value,
      composition: (document.getElementById('mmMedComp') || {}).value,
      dose: (document.getElementById('mmMedDose') || {}).value,
      frequency: (document.getElementById('mmMedFreq') || {}).value,
      clinicalGuardrail: (document.getElementById('mmMedGuard') || {}).value
    });
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      toast970('✅ Updated daily regimen!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Failed to save regimen');
    }
  };

  window.openMmConsultationModalV999 = function () {
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    bg.innerHTML = `
      <div class="mm970-modal" style="max-width:540px;">
        <h3 style="margin:0 0 8px;font-size:16px;font-weight:900;">🩺 Log Doctor Consultation / Prescription</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;font-size:12px;">
          <input id="mmConsDate" class="filter700-input" type="date" value="2026-12-10" />
          <input id="mmConsSpec" class="filter700-input" placeholder="Specialty (e.g. Endocrinology)" value="Endocrinology" />
          <input id="mmConsDoc" class="filter700-input" style="grid-column:span 2;" placeholder="Doctor & Hospital / Clinic *" />
          <input id="mmConsDiag" class="filter700-input" style="grid-column:span 2;" placeholder="Diagnosis / Focus" />
          <input id="mmConsRx" class="filter700-input" style="grid-column:span 2;" placeholder="Prescription & Advice Summary" />
          <input id="mmConsUrl" class="filter700-input" style="grid-column:span 2;" placeholder="Drive / Gmail Prescription Scan URL (optional)" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-blue" onclick="window.submitMmConsultationV999()">Save Consultation</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.submitMmConsultationV999 = async function () {
    const r = await apiMmPost('/api/v970/mm/health/consultation/upsert', {
      date: (document.getElementById('mmConsDate') || {}).value,
      specialty: (document.getElementById('mmConsSpec') || {}).value,
      doctorOrClinic: (document.getElementById('mmConsDoc') || {}).value,
      diagnosisOrFocus: (document.getElementById('mmConsDiag') || {}).value,
      rxSummary: (document.getElementById('mmConsRx') || {}).value,
      sourceUrl: (document.getElementById('mmConsUrl') || {}).value
    });
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      toast970('✅ Consultation logged!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Failed to save consultation');
    }
  };

  function renderMmDriveFoldersPanelHtmlV1001(d, isHealthContext) {
    const hv = d.healthVault || {};
    const folders = (isHealthContext && hv.driveFolders && hv.driveFolders.length) ? hv.driveFolders : (d.driveFolders || []);
    const syncSum = (isHealthContext && hv.driveFolderSyncSummary) ? hv.driveFolderSyncSummary : (d.driveFolderSyncSummary || {});
    return `
      <div class="card700" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:900;">📂 Respective Google Drive Folders — Continuous Auto-Sync (${folders.length} Authorized Folders)</h3>
            <div style="font-size:12px;color:#475569;margin-top:3px;">
              Drop new PDFs, agreements, policy certificates, or property photos into their respective Google Drive folder anytime — the portal scans &amp; indexes them automatically via <code>GAS v31.6</code> (Last Sync: <strong>${esc(syncSum.lastSyncedAtIst || 'Verified')}</strong> · Total Items: <strong>${syncSum.totalTrackedFolderItems || 0}</strong>).
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn700 btn700-emerald" onclick="window.syncMmRespectiveDriveFoldersV1001()">🔄 Sync Respective Folders Now</button>
            <button type="button" class="btn700 btn700-blue" onclick="window.openRegisterMmDriveFileModalV1001()">➕ Link Newly Uploaded Drive File</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;">
          ${folders.map(f => {
            const fls = f.files || [];
            const isOwnerOnly = (f.allowedTiers || []).length === 1 && f.allowedTiers[0] === 'MM_OWNER';
            return `
              <div style="border:1.5px solid #e2e8f0;border-radius:14px;padding:13px;background:#f8fafc;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                    <strong style="font-size:14px;color:#0f172a;">📂 ${esc(f.label)}</strong>
                    <span class="mm970-badge" style="${isOwnerOnly ? 'background:#ffe4e6;color:#9f1239;' : 'background:#e0f2fe;color:#075985;'}">${isOwnerOnly ? '🔒 MM Only' : esc(f.custodian || 'Role-Scoped')}</span>
                  </div>
                  <div style="font-size:11.5px;color:#475569;margin-top:3px;">Routes to: <strong>${esc(f.targetModule || '')}</strong> · <strong>${fls.length}</strong> synced items</div>
                  <div style="margin-top:9px;max-height:210px;overflow:auto;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:6px 8px;">
                    ${fls.slice(0, 12).map(it => {
                      const isNewDrop = it.ingestedStatus === 'NEW_DROP_READY_FOR_REVIEW' || it.ingestedStatus === 'INGESTED_V1001';
                      return `
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed #f1f5f9;font-size:11.5px;">
                          <div style="min-width:0;flex:1;">
                            <a href="${esc(it.viewUrl)}" target="_blank" rel="noopener" style="font-weight:700;color:#1d4ed8;text-decoration:none;word-break:break-word;">${it.mimeType && it.mimeType.includes('folder') ? '📁' : (it.mimeType && it.mimeType.includes('spreadsheet') ? '📊' : '📄')} ${esc(it.title)} ↗</a>
                            ${it.summaryNote ? `<div style="font-size:10.5px;color:#64748b;">${esc(it.summaryNote)}</div>` : ''}
                          </div>
                          <span class="mm970-badge" style="${isNewDrop ? 'background:#dcfce7;color:#166534;' : 'background:#f1f5f9;color:#475569;'}">${esc(it.ingestedStatus || 'SYNCED')}</span>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:11.5px;">
                  <span style="color:#64748b;">Synced: ${esc(f.lastSyncedAtIst || syncSum.lastSyncedAtIst || 'Today')}</span>
                  <a href="${esc(f.folderUrl)}" target="_blank" rel="noopener" style="font-weight:800;color:#2563eb;text-decoration:none;">Open Folder in Drive ↗</a>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  window.syncMmRespectiveDriveFoldersV1001 = async function () {
    toast970('🔄 Scanning respective Google Drive folders & master sheet...');
    const r = await apiMmPost('/api/v970/mm/sync-folders', { force: true });
    if (r && r.ok) {
      toast970(`✅ Synced ${(r.folders || []).length} authorized Drive folders (${(r.summary && r.summary.totalTrackedFolderItems) || 0} items)!`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Drive folder sync failed');
    }
  };

  window.openRegisterMmDriveFileModalV1001 = function () {
    const d = UI970.data || {};
    const folders = d.driveFolders || [];
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
    bg.innerHTML = `
      <div class="mm970-modal" style="max-width:520px;">
        <h3 style="margin:0 0 8px;font-size:16px;font-weight:900;">➕ Link Newly Uploaded Google Drive File</h3>
        <div style="display:grid;grid-template-columns:1fr;gap:9px;font-size:12px;">
          <select id="mmDrvFolderKey" class="filter700-select">
            ${folders.map(f => `<option value="${esc(f.folderKey)}">${esc(f.label)} (${esc(f.targetModule)})</option>`).join('')}
          </select>
          <input id="mmDrvTitle" class="filter700-input" placeholder="File Name (e.g. Lab_Report_2027.pdf / Thar_Roxx_Policy.pdf) *" />
          <input id="mmDrvUrl" class="filter700-input" placeholder="Google Drive File URL (https://drive.google.com/...) *" />
          <input id="mmDrvNote" class="filter700-input" placeholder="Summary / Action Note" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.submitRegisterMmDriveFileV1001()">Register File</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.submitRegisterMmDriveFileV1001 = async function () {
    const r = await apiMmPost('/api/v970/mm/drive-folders/register-file', {
      folderKey: (document.getElementById('mmDrvFolderKey') || {}).value,
      title: (document.getElementById('mmDrvTitle') || {}).value,
      viewUrl: (document.getElementById('mmDrvUrl') || {}).value,
      summaryNote: (document.getElementById('mmDrvNote') || {}).value
    });
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      toast970('✅ Linked Drive file into respective folder inbox!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Failed to register Drive file');
    }
  };


  // ==========================================================================
  // v10.0.2: EXECUTIVE PA, SIMPLE TASK MANAGER, ACHIEVEMENT PIPELINE, APPLE
  // HEALTH / REMINDERS / .ICS CONNECTORS, ACCOUNTS/EMI/RENT SHOWCASE &
  // 98-SLOT UNIVERSAL ALL-BILLS & PLACEHOLDERS ENGINE
  // ==========================================================================
  function renderMmExecutivePaDeskHtmlV1002(d) {
    const lv = d.lifeOsVault || {};
    const pa = lv.executivePaCockpit || {};
    const mails = pa.vipInboxThreads || [];
    const sugs = pa.paSmartSuggestions || [];
    const tasks = pa.simpleTasks || [];
    const pipe = pa.achievementPipeline || [];
    const pStats = pa.pipelineStats || {};
    const appConn = pa.appleAndAppConnectors || {};
    const ah = appConn.appleHealthLatestSnapshot || {};
    const keepNotes = appConn.pinnedKeepNotes || [];
    const openToday = tasks.filter(t => !t.done && t.bucket === 'TODAY').length;
    const openDelegated = tasks.filter(t => !t.done && t.bucket === 'DELEGATED').length;

    const subViews = [
      ['TODAY_BRIEF', '🧠 Secretary / PA One-View'],
      ['SIMPLE_TASKS', `✅ Simple Task Manager (${tasks.filter(t => !t.done).length} Open)`],
      ['PIPELINE', `🚀 Achievement Pipeline (${pStats.achievedCount || 5}/${pStats.totalMilestones || 13})`],
      ['APPLE_SYNC', '🍎 Apple Health, Reminders & App Connectors']
    ];

    const navHtml = `
      <div class="card700" style="background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#f8fafc;border:1px solid #312e81;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#a5b4fc;text-transform:uppercase;">🧠 Intelligent Chief-of-Staff · ${esc(pa.briefDateIst || 'Today')}</div>
            <div style="font-size:15px;font-weight:800;margin-top:4px;line-height:1.45;">${esc(pa.paHeadline || '')}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn700 btn700-amber" onclick="window.syncMmLifeOsAllV1002()">🔄 Refresh PA &amp; 10 Drive Vaults</button>
            <a class="btn700 btn700-soft" href="/api/v970/mm/pa/feeds/mm-executive-pa.ics?email=mmittal2000@gmail.com" target="_blank" rel="noopener" style="text-decoration:none;">📅 Apple Calendar .ics ↗</a>
          </div>
        </div>
      </div>
      <div class="mm970-kpi-grid">
        <div class="mm970-kpi" style="border-top:3px solid #ef4444;cursor:pointer;" onclick="UI970.paSubView='TODAY_BRIEF';window.renderActiveStage()">
          <div class="mm970-kpi-lbl">📧 VIP MAILS NEEDING EYE</div>
          <div class="mm970-kpi-val">${mails.length} Threads</div>
          <div class="mm970-kpi-sub">NSDC #646510 · Partner Unread · Avanse · Tax</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #2563eb;cursor:pointer;" onclick="UI970.paSubView='SIMPLE_TASKS';window.renderActiveStage()">
          <div class="mm970-kpi-lbl">✅ DO TODAY &amp; DELEGATED</div>
          <div class="mm970-kpi-val">${openToday} Today</div>
          <div class="mm970-kpi-sub">${openDelegated} Delegated (Shankar / Zahid / CA)</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #10b981;cursor:pointer;" onclick="UI970.paSubView='PIPELINE';window.renderActiveStage()">
          <div class="mm970-kpi-lbl">🏆 ACHIEVEMENT PIPELINE</div>
          <div class="mm970-kpi-val" style="color:#059669;">${pStats.achievedCount || 5} / ${pStats.totalMilestones || 13}</div>
          <div class="mm970-kpi-sub">${pStats.completionPct || 38}% Complete · ${pStats.inProgressCount || 4} In Progress</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #f43f5e;cursor:pointer;" onclick="UI970.paSubView='APPLE_SYNC';window.renderActiveStage()">
          <div class="mm970-kpi-lbl">🍎 APPLE HEALTH &amp; WATCH</div>
          <div class="mm970-kpi-val">${Number(ah.dailySteps || 0).toLocaleString('en-IN')} steps</div>
          <div class="mm970-kpi-sub">Sleep ${ah.sleepHours || '—'}h · RHR ${ah.restingHeartRateBpm || '—'} bpm · SpO2 ${ah.spo2Pct || '—'}%</div>
        </div>
      </div>
      <div class="mm970-viewbar">
        ${subViews.map(([id, lbl]) => `<button type="button" class="mm970-viewbtn ${UI970.paSubView === id ? 'active' : ''}" onclick="UI970.paSubView='${id}';window.renderActiveStage()">${esc(lbl)}</button>`).join('')}
      </div>
    `;

    if (UI970.paSubView === 'SIMPLE_TASKS') {
      const filteredTasks = tasks.filter(t => UI970.taskBucketFilter === 'ALL' ? true : (UI970.taskBucketFilter === 'DONE' ? t.done : (!t.done && t.bucket === UI970.taskBucketFilter)));
      return navHtml + `
        <div class="card700">
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <input id="mm1002QuickTaskTitle" placeholder="Type a task or reminder (e.g. Call CA before 15-Dec Advance Tax)..." style="flex:1;min-width:240px;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;" />
            <select id="mm1002QuickTaskBucket" style="padding:9px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;">
              <option value="TODAY">🔥 Do Today</option>
              <option value="DELEGATED">👥 Delegated (Team/CA)</option>
              <option value="UPCOMING">📅 Upcoming Reminder</option>
            </select>
            <select id="mm1002QuickTaskPrio" style="padding:9px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;">
              <option value="P0">P0 Urgent</option>
              <option value="P1" selected>P1 Important</option>
              <option value="P2">P2 Normal</option>
            </select>
            <input id="mm1002QuickTaskDue" type="date" value="2026-12-12" style="padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;" />
            <button type="button" class="btn700 btn700-emerald" onclick="window.addMmQuickTaskV1002()">➕ Add Task</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
            ${[['ALL','All'],['TODAY','🔥 Do Today'],['DELEGATED','👥 Delegated'],['UPCOMING','📅 Upcoming'],['DONE','✅ Completed']].map(([bk, bl]) =>
              `<button type="button" class="mm970-viewbtn ${UI970.taskBucketFilter === bk ? 'active' : ''}" onclick="UI970.taskBucketFilter='${bk}';window.renderActiveStage()">${bl}</button>`
            ).join('')}
          </div>
          <div style="display:grid;gap:8px;">
            ${filteredTasks.map(t => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;background:${t.done ? '#f8fafc' : '#ffffff'};">
                <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;flex:1;">
                  <input type="checkbox" ${t.done ? 'checked' : ''} onchange="window.toggleMmPaTaskV1002('${esc(t.taskId)}')" style="margin-top:3px;width:16px;height:16px;" />
                  <div>
                    <div style="font-size:13.5px;font-weight:800;${t.done ? 'text-decoration:line-through;color:#94a3b8;' : 'color:#0f172a;'}">
                      <span style="background:${t.priority === 'P0' ? '#fee2e2;color:#b91c1c' : '#eef2ff;color:#4338ca'};padding:1px 7px;border-radius:999px;font-size:10.5px;margin-right:6px;">${esc(t.priority)}</span>
                      ${esc(t.title)}
                    </div>
                    <div style="font-size:11.5px;color:#64748b;margin-top:2px;">Bucket: <strong>${esc(t.bucket)}</strong> · Assignee: <strong>${esc(t.assignee)}</strong> · Due: <strong>${esc(t.dueDate || '—')}</strong> · Source: ${esc(t.source)}</div>
                  </div>
                </label>
                ${t.linkUrl ? `<a href="${esc(t.linkUrl)}" target="_blank" rel="noopener" class="btn700 btn700-soft" style="text-decoration:none;font-size:11.5px;">Open ↗</a>` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    if (UI970.paSubView === 'PIPELINE') {
      const cols = [
        ['SUGGESTED', '💡 Suggested / Next Up', '#f59e0b'],
        ['IN_PROGRESS', '⚡ In Progress / Building', '#3b82f6'],
        ['ACHIEVED', '🏆 Achieved & Live', '#10b981']
      ];
      return navHtml + `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;">
          ${cols.map(([st, title, col]) => `
            <div class="card700" style="border-top:4px solid ${col};">
              <div style="font-size:14px;font-weight:900;margin-bottom:10px;">${title} (${pipe.filter(p => p.stage === st).length})</div>
              <div style="display:grid;gap:10px;">
                ${pipe.filter(p => p.stage === st).map(p => `
                  <div style="padding:11px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;">
                    <div style="font-size:10.5px;font-weight:800;color:#6366f1;text-transform:uppercase;">${esc(p.domain)}</div>
                    <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:3px;">${esc(p.title)}</div>
                    <div style="font-size:11.5px;color:#475569;margin-top:4px;">${esc(p.metric)}</div>
                    ${st !== 'ACHIEVED' ? `
                      <button type="button" class="btn700 btn700-emerald" style="margin-top:8px;font-size:11px;padding:4px 10px;" onclick="window.advanceMmPipelineV1002('${esc(p.pipeId)}','${st === 'SUGGESTED' ? 'IN_PROGRESS' : 'ACHIEVED'}')">
                        ${st === 'SUGGESTED' ? '▶ Start Milestone' : '🏆 Mark Achieved'}
                      </button>
                    ` : `<div style="font-size:11px;color:#059669;font-weight:800;margin-top:6px;">✅ Completed ${esc(p.completedOn || '')}</div>`}
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (UI970.paSubView === 'APPLE_SYNC') {
      return navHtml + `
        <div class="card700" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-size:15.5px;font-weight:900;">🍎 Apple Health, Apple Reminders, Apple Calendar &amp; Google Ecosystem Connectors</h3>
              <div style="font-size:12px;color:#64748b;">Real live webhooks &amp; RFC-5545 .ics feeds connecting your iPhone, Apple Watch &amp; Mac directly to MM Executive PA.</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn700 btn700-emerald" onclick="window.simulateAppleHealthPushV1002()">🍎 Test Apple Health Push</button>
              <button type="button" class="btn700 btn700-amber" onclick="window.simulateAppleReminderPushV1002()">🗣️ Test Siri / Apple Reminder Push</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">
            ${(appConn.connectors || []).map(c => `
              <div style="padding:12px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;">
                <div style="font-size:14px;font-weight:900;">${esc(c.icon)} ${esc(c.app)}</div>
                <div style="font-size:11px;font-weight:800;color:#059669;margin-top:3px;">${esc(c.status)} · ${esc(c.syncCadence)}</div>
                <div style="font-size:12px;color:#334155;margin-top:6px;"><strong>Syncs:</strong> ${esc(c.metricsSynced)}</div>
                <div style="font-size:11.5px;color:#475569;margin-top:6px;background:#fff;padding:8px;border-radius:8px;border:1px dashed #cbd5e1;"><strong>Setup:</strong> ${esc(c.setupSteps)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Default TODAY_BRIEF: One View of VIP Mails + Suggested Wins + Pinned Keep Notes
    return navHtml + `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px;">
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:15px;font-weight:900;">📧 VIP Mails &amp; Decisions Triaged for You (${mails.length})</h3>
          <div style="display:grid;gap:10px;">
            ${mails.map(m => `
              <div style="padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;border-left:4px solid ${m.priority === 'P0_URGENT' ? '#ef4444' : '#3b82f6'};">
                <div style="display:flex;justify-content:space-between;gap:8px;font-size:11px;color:#64748b;">
                  <strong>${esc(m.from)}</strong><span>${esc(m.dateIst)}</span>
                </div>
                <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:2px;">${esc(m.subject)}</div>
                <div style="font-size:12px;color:#334155;margin-top:4px;">${esc(m.paDigest)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;gap:8px;flex-wrap:wrap;">
                  <span style="font-size:11.5px;color:#4f46e5;font-weight:700;">👉 ${esc(m.suggestedAction)}</span>
                  <a href="${esc(m.viewUrl)}" target="_blank" rel="noopener" class="btn700 btn700-soft" style="text-decoration:none;font-size:11px;padding:3px 9px;">Open Mail ↗</a>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        <div style="display:grid;gap:14px;align-content:start;">
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:15px;font-weight:900;">💡 Intelligent PA Suggested Next Wins (${sugs.filter(x => !x.accepted).length})</h3>
            <div style="display:grid;gap:8px;">
              ${sugs.map(sg => `
                <div style="padding:10px 12px;border-radius:10px;border:1px solid #e2e8f0;background:${sg.accepted ? '#f0fdf4' : '#fffbeb'};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span style="font-size:10.5px;font-weight:800;background:#fde68a;color:#92400e;padding:2px 8px;border-radius:999px;">${esc(sg.effort)} · ${esc(sg.category)}</span>
                    ${sg.accepted ? `<span style="font-size:11px;font-weight:800;color:#059669;">✅ Added to Tasks</span>` : `<button type="button" class="btn700 btn700-emerald" style="font-size:11px;padding:3px 9px;" onclick="window.acceptMmPaSuggestionV1002('${esc(sg.sugId)}')">➕ Accept into Tasks</button>`}
                  </div>
                  <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:5px;">${esc(sg.title)}</div>
                  <div style="font-size:11.5px;color:#475569;margin-top:2px;">${esc(sg.why)}</div>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="card700">
            <h3 style="margin:0 0 8px;font-size:14.5px;font-weight:900;">📌 Pinned Google Keep Lists &amp; Harvested Notes</h3>
            <div style="display:grid;gap:8px;">
              ${keepNotes.map(kn => `
                <div style="padding:9px 11px;border-radius:10px;border:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <div>
                    <div style="font-size:12.5px;font-weight:800;">${esc(kn.title)}</div>
                    <div style="font-size:11.5px;color:#64748b;">${esc(kn.preview)}</div>
                  </div>
                  <a href="${esc(kn.url)}" target="_blank" rel="noopener" class="btn700 btn700-soft" style="text-decoration:none;font-size:11px;">Keep ↗</a>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderMmAccountsEmisRentsHtmlV1002(d) {
    const lv = d.lifeOsVault || {};
    const bnk = lv.bankingReadOnly || {};
    const banks = bnk.bankAccounts || [];
    const cards = bnk.creditCards || [];
    const emis = bnk.emiSchedule || [];
    const eSum = bnk.emiCalendarSummary || {};
    const rents = bnk.rentRollSchedule || [];
    const rSum = bnk.rentRollSummary || {};
    const recon = bnk.lastStatementReconReport;

    return `
      <div class="mm970-kpi-grid">
        <div class="mm970-kpi" style="border-top:3px solid #4f46e5;">
          <div class="mm970-kpi-lbl">🏦 8 BANK &amp; HUF ACCOUNTS</div>
          <div class="mm970-kpi-val">${banks.length} Accounts</div>
          <div class="mm970-kpi-sub">${cards.length} Credit Cards · 100% Read-Only</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #dc2626;">
          <div class="mm970-kpi-lbl">📅 MONTHLY EMIs (7 LOANS)</div>
          <div class="mm970-kpi-val" style="color:#dc2626;">${inr(eSum.totalMonthlyEmiRs || 338589)}</div>
          <div class="mm970-kpi-sub">10th: ${inr(eSum.day10ConfirmedEmiRs || 192352)} (+₹36K PNB) · 20th: ${inr(eSum.day20MercedesMbfsEmiRs || 110237)}</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #059669;">
          <div class="mm970-kpi-lbl">🏘️ MONTHLY RENTS (9 UNITS)</div>
          <div class="mm970-kpi-val" style="color:#059669;">${inr(rSum.totalMonthlyRentRs || 201190)}</div>
          <div class="mm970-kpi-sub">Nov Paid (R): ${inr(rSum.novVerifiedPaidRs || 68100)} · Recon Due: ${inr(rSum.novPendingBankVerificationRs || 133090)}</div>
        </div>
        <div class="mm970-kpi" style="border-top:3px solid #7c3aed;">
          <div class="mm970-kpi-lbl">🏛️ LOAN PRINCIPAL O/S</div>
          <div class="mm970-kpi-val">${inrCrLakh(eSum.totalPrincipalOutstandingRs || 29278709)}</div>
          <div class="mm970-kpi-sub">Deposits Held: ${inr(rSum.totalSecurityDepositHeldRs || 285000)} · 2 Leases Exp 31-Jan</div>
        </div>
      </div>

      <div class="mm970-viewbar">
        ${[['SHOWCASE','🏦 All Accounts & Cards Showcase'],['EMIS','📅 All 7 Loan EMIs (Dates & Amounts)'],['RENTS','🏘️ All 9 Rents (Dates & Recon)'],['RECON_PARSER','🔍 Read-Only Statement Auto-Reconciler']].map(([id, lbl]) =>
          `<button type="button" class="mm970-viewbtn ${UI970.acctSubView === id ? 'active' : ''}" onclick="UI970.acctSubView='${id}';window.renderActiveStage()">${lbl}</button>`
        ).join('')}
      </div>

      ${UI970.acctSubView === 'EMIS' ? `
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">📅 Complete 7-Loan EMI Calendar, Amounts, Banks &amp; Outstanding Principal</h3>
          <div style="overflow-x:auto;">
            <table class="tbl700">
              <thead><tr><th>Asset / Vehicle</th><th>Bank &amp; Masked LAN</th><th>EMI Date</th><th>Monthly EMI</th><th>Principal O/S</th><th>ROI &amp; Tenure</th><th>Source Bank &amp; Status</th></tr></thead>
              <tbody>
                ${emis.map(e => `
                  <tr>
                    <td><strong>${esc(e.assetTitle)}</strong></td>
                    <td>${esc(e.lender)}<br><span style="font-size:11px;color:#64748b;">${esc(e.maskedLan)}</span></td>
                    <td><span style="background:${e.emiDay === 20 ? '#fef3c7;color:#92400e' : '#e0e7ff;color:#3730a3'};padding:3px 8px;border-radius:999px;font-weight:800;font-size:11.5px;">${esc(e.emiDateLabel)}</span></td>
                    <td style="font-weight:900;color:#dc2626;">${inr(e.emiRs)}</td>
                    <td style="font-weight:800;">${inr(e.principalOsRs)}</td>
                    <td>${esc(e.roiPct)}% · ${esc(e.tenure)}</td>
                    <td style="font-size:11.5px;"><strong>${esc(e.sourceBank)}</strong><br><span style="color:#64748b;">${esc(e.dec2026Status)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : UI970.acctSubView === 'RENTS' ? `
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">🏘️ Complete 9-Property Rental Roll, Cycle Dates, Deposits &amp; Verification Status</h3>
          <div style="overflow-x:auto;">
            <table class="tbl700">
              <thead><tr><th>Property</th><th>Tenant &amp; Phone</th><th>Monthly Rent</th><th>Deposit</th><th>Due Cycle &amp; Lease End</th><th>Nov Status</th><th>Action / Watchdog Note</th></tr></thead>
              <tbody>
                ${rents.map(r => `
                  <tr>
                    <td><strong>${esc(r.propertyTitle)}</strong></td>
                    <td><strong>${esc(r.tenantName)}</strong><br><span style="font-size:11px;color:#64748b;">${esc(r.contact)}</span></td>
                    <td style="font-weight:900;color:#059669;">${inr(r.monthlyRentRs)}</td>
                    <td>${r.depositRs ? inr(r.depositRs) : '—'}</td>
                    <td><strong>${esc(r.dueCycleLabel)}</strong><br><span style="font-size:11px;color:#64748b;">Ends: ${esc(r.leaseEnd)}</span></td>
                    <td><span style="background:${r.nov2026Status === 'VERIFIED_PAID_R' ? '#dcfce7;color:#166534' : '#fef3c7;color:#92400e'};padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;">${esc(r.nov2026Status)}</span></td>
                    <td style="font-size:11.5px;color:#334155;">${esc(r.alertNote)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : UI970.acctSubView === 'RECON_PARSER' ? `
        <div class="card700">
          <h3 style="margin:0 0 6px;font-size:15.5px;font-weight:900;">🔍 100% Read-Only Bank Statement CSV / Text Auto-Reconciler</h3>
          <div style="font-size:12px;color:#64748b;margin-bottom:10px;">Zero net-banking credentials or write access. Paste CSV lines (<code>Date, Narration, Amount, CR/DR</code>) to auto-match all 9 tenant rents &amp; 7 loan EMIs.</div>
          <textarea id="mm1002BankCsvInput" rows="5" style="width:100%;padding:10px;border-radius:10px;border:1px solid #cbd5e1;font-family:monospace;font-size:12px;">2026-12-03,NEFT AJAY AGARWAL RENT B805,48000,CR
2026-12-04,UPI ALOK CHAPRE VK A1301,23100,CR
2026-12-10,ACH DR AXIS HOME LOAN TRC604,53683,DR
2026-12-10,EMI BOB LOAN TRB805,44770,DR
2026-12-20,MBFS MERCEDES GLC220 EMI,110237,DR</textarea>
          <div style="margin-top:8px;">
            <button type="button" class="btn700 btn700-emerald" onclick="window.runMmReadOnlyBankReconV1002()">⚡ Reconcile Rents &amp; EMIs (Read-Only)</button>
          </div>
          ${recon ? `
            <div style="margin-top:12px;padding:12px;border-radius:10px;background:#f0fdf4;border:1px solid #86efac;font-size:12.5px;">
              <strong>✅ Matched ${recon.matchedRentCreditsCount} Tenant Rent Credits &amp; ${recon.matchedLoanEmisCount} Loan EMIs</strong> across ${recon.parsedTransactionsCount} rows (Credits: ${inr(recon.totalCreditsRs)} · Debits: ${inr(recon.totalDebitsRs)}).
            </div>
          ` : ''}
        </div>
      ` : `
        <div class="card700" style="margin-bottom:14px;">
          <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">🏦 Personal, HUF &amp; Loan-Servicing Bank Accounts Showcase (${banks.length})</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(285px,1fr));gap:12px;">
            ${banks.map(b => `
              <div style="padding:13px;border-radius:12px;border:1px solid #e2e8f0;background:linear-gradient(180deg,#ffffff,#f8fafc);">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div style="font-size:14px;font-weight:900;color:#0f172a;">${esc(b.bankName)}</div>
                  <span style="font-size:10.5px;font-weight:800;background:#dcfce7;color:#166534;padding:2px 8px;border-radius:999px;">${esc(b.status)}</span>
                </div>
                <div style="font-size:12px;color:#475569;margin-top:3px;"><strong>${esc(b.holder)}</strong> · ${esc(b.maskedAccount)}</div>
                <div style="font-size:11.5px;color:#334155;margin-top:6px;"><strong>Latest Sync:</strong> ${esc(b.latestStatementMonth)}</div>
                <div style="font-size:11.5px;color:#4f46e5;margin-top:4px;"><strong>Mapped EMIs / Role:</strong> ${esc(b.mappedLoansSummary)}</div>
                <div style="margin-top:8px;"><a href="${esc(b.sourceUrl)}" target="_blank" rel="noopener" class="btn700 btn700-soft" style="text-decoration:none;font-size:11px;padding:3px 9px;">Open Statement / Note ↗</a></div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">💳 Credit Cards, Mandates &amp; Nominee Watchlist (${cards.length})</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:12px;">
            ${cards.map(c => `
              <div style="padding:12px;border-radius:12px;border:1px solid ${c.status === 'NOMINEE_ACTION_REQUIRED' ? '#fca5a5;background:#fef2f2' : '#e2e8f0;background:#f8fafc'};">
                <div style="font-size:13.5px;font-weight:900;">${esc(c.cardName)} (${esc(c.maskedCard)})</div>
                <div style="font-size:12px;margin-top:4px;">Cycle Due: <strong>${inr(c.latestStatementDueRs)}</strong> · ${esc(c.dueDate)}</div>
                <div style="font-size:11.5px;color:#475569;margin-top:4px;">${esc(c.activeMandates)}</div>
                <div style="font-size:11.5px;font-weight:800;color:${c.status === 'NOMINEE_ACTION_REQUIRED' ? '#b91c1c' : '#059669'};margin-top:5px;">${esc(c.nomineeOrAlert)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `}
    `;
  }

  function renderMmUniversalBillsHtmlV1002(d, isAssetsScoped) {
    const bills = d.universalBills || ((d.lifeOsVault && d.lifeOsVault.universalBills) || []);
    const bk = d.universalBillsSummary || ((d.lifeOsVault && d.lifeOsVault.universalBillsKpis) || {});
    const q = (UI970.billSearchQ || '').toLowerCase();
    const filtered = bills.filter(b => {
      if (UI970.billScopeFilter !== 'ALL' && b.scopeType !== UI970.billScopeFilter) return false;
      if (UI970.billAssetFilter !== 'ALL' && b.assetId !== UI970.billAssetFilter) return false;
      if (q && !`${b.assetId} ${b.assetTitle} ${b.title} ${b.provider} ${b.consumerOrAccountNo}`.toLowerCase().includes(q)) return false;
      return true;
    });

    return `
      <div class="card700">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:900;">🧾 Universal All-Bills &amp; Property / Anywhere Placeholders (${filtered.length} / ${bills.length})</h3>
            <div style="font-size:12px;color:#64748b;">Pre-mapped across all 18 Properties (Electricity JVVNL, Society CAM/MyGate, Water/Gas, UD Tax), 3 Vehicles, Broadband, Subscriptions &amp; Anywhere slots.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn700 btn700-amber" onclick="window.openUpsertUniversalBillModalV1002('')">➕ Add Any Bill / Placeholder</button>
            <a class="btn700 btn700-soft" href="https://drive.google.com/drive/folders/1_kzH_kBAxQ9m1CclJ98sG9_ETR8Y7Spx" target="_blank" rel="noopener" style="text-decoration:none;">📂 Bills Vault Folder ↗</a>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <select onchange="UI970.billScopeFilter=this.value;window.renderActiveStage()" style="padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;">
            ${[['ALL','All Scopes'],['PROPERTY',`🏢 Property Bills (${bk.propertyMappedSlots || 73})`],['VEHICLE',`🚗 Vehicle FASTag/Service (${bk.vehicleMappedSlots || 6})`],...(!isAssetsScoped ? [['HOME_TELECOM','🌐 Home Broadband & Telecom'],['DIGITAL_SUBSCRIPTION','💳 Digital & Card Subscriptions'],['OTHER','📌 Anywhere / General Slots']] : [])].map(([val, lbl]) =>
              `<option value="${val}" ${UI970.billScopeFilter === val ? 'selected' : ''}>${lbl}</option>`
            ).join('')}
          </select>
          <input value="${esc(UI970.billSearchQ)}" oninput="UI970.billSearchQ=this.value;window.renderActiveStage()" placeholder="Search property, JVVNL K-No., MyGate, subscription..." style="flex:1;min-width:220px;padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;" />
        </div>
        <div style="overflow-x:auto;max-height:540px;">
          <table class="tbl700">
            <thead><tr><th>Mapped To</th><th>Bill Head &amp; Provider</th><th>Consumer / Account ID</th><th>Paid By &amp; Cycle</th><th>Amount / Credit</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${filtered.map(b => `
                <tr>
                  <td><strong>${esc(b.assetTitle)}</strong><br><span style="font-size:10.5px;color:#64748b;">${esc(b.scopeType)} · ${esc(b.assetId)}</span></td>
                  <td><strong>${esc(b.title)}</strong><br><span style="font-size:11px;color:#64748b;">${esc(b.provider)}</span></td>
                  <td style="font-size:11.5px;font-family:monospace;">${esc(b.consumerOrAccountNo)}</td>
                  <td style="font-size:11.5px;">${esc(b.paidBy)}<br><span style="color:#64748b;">${esc(b.billingCycle)} · ${esc(b.dueDayOrDate)}</span></td>
                  <td style="font-weight:800;">${b.latestBillAmountRs ? inr(b.latestBillAmountRs) : '—'}${b.creditOrAdvanceBalanceRs ? `<br><span style="color:#059669;font-size:11px;">Credit: +${inr(b.creditOrAdvanceBalanceRs)}</span>` : ''}</td>
                  <td><span style="background:${String(b.status).includes('PLACEHOLDER') ? '#fef3c7;color:#92400e' : (String(b.status).includes('ACTION') ? '#fee2e2;color:#b91c1c' : '#dcfce7;color:#166534')};padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:800;">${esc(b.status)}</span></td>
                  <td><button type="button" class="btn700 btn700-soft" style="font-size:11px;padding:3px 9px;" onclick="window.openUpsertUniversalBillModalV1002('${esc(b.billSlotId)}')">✏️ Fill / Update</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderMmDocsDigiLockerHtmlV1002(d) {
    const docs = ((d.lifeOsVault || {}).docsVault) || [];
    return `
      <div class="card700">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:900;">🪪 Personal, Family &amp; HUF Identity, Passport, Visa, Deeds &amp; DigiLocker Vault (${docs.length})</h3>
            <div style="font-size:12px;color:#64748b;">All government ID digits masked; drop DigiLocker exports (DL, 3 Vehicle RCs, HUF Deed) into MM_DigiLocker_And_Identity_Vault.</div>
          </div>
          <a class="btn700 btn700-amber" href="https://drive.google.com/drive/folders/1TVJZE2flRQ5XKb_8idBBU62HiNOTTpTQ" target="_blank" rel="noopener" style="text-decoration:none;">📂 Open DigiLocker Drive Vault ↗</a>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:12px;">
          ${docs.map(doc => `
            <div style="padding:12px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;">
              <div style="display:flex;justify-content:space-between;gap:8px;">
                <span style="font-size:10.5px;font-weight:800;color:#4f46e5;">${esc(doc.category)}</span>
                <span style="font-size:10.5px;font-weight:800;color:${doc.status === 'VERIFIED_DRIVE' ? '#059669' : '#d97706'};">${esc(doc.status)}</span>
              </div>
              <div style="font-size:13.5px;font-weight:900;margin-top:4px;">${esc(doc.title)}</div>
              <div style="font-size:12px;color:#334155;margin-top:3px;"><strong>${esc(doc.holder)}</strong> · ${esc(doc.maskedNumber)}</div>
              <div style="font-size:11.5px;color:#64748b;margin-top:4px;">${esc(doc.storageLocation)} · ${esc(doc.notes)}</div>
              <div style="margin-top:8px;"><a href="${esc(doc.sourceUrl)}" target="_blank" rel="noopener" class="btn700 btn700-soft" style="text-decoration:none;font-size:11px;padding:3px 9px;">Open Vault / Scan ↗</a></div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderMmWealthTaxNomineesHtmlV1002(d) {
    const wtn = ((d.lifeOsVault || {}).wealthTaxNominees) || {};
    const nw = wtn.netWorthSnapshot || {};
    const folios = wtn.investmentFolios || [];
    const taxes = wtn.taxFilings || [];
    const noms = wtn.nomineeAudit || [];
    return `
      <div class="mm970-kpi-grid">
        <div class="mm970-kpi" style="border-top:3px solid #059669;"><div class="mm970-kpi-lbl">KNOWN ESTATE + FOLIOS</div><div class="mm970-kpi-val">${inrCrLakh((nw.realEstateAndVehiclesKnownValueRs || 0) + (nw.trackedLiquidFoliosReportedValueRs || 0))}</div><div class="mm970-kpi-sub">Drop monthly CAS PDF to add equity/MF value</div></div>
        <div class="mm970-kpi" style="border-top:3px solid #dc2626;"><div class="mm970-kpi-lbl">Q3 ADVANCE TAX ALERT</div><div class="mm970-kpi-val" style="color:#dc2626;">15-Dec-2026</div><div class="mm970-kpi-sub">Due in 4 Days · AY 26-27 Processed ₹0 Due</div></div>
        <div class="mm970-kpi" style="border-top:3px solid #f59e0b;"><div class="mm970-kpi-lbl">100% NOMINEE AUDIT</div><div class="mm970-kpi-val" style="color:#b45309;">1 Missing!</div><div class="mm970-kpi-sub">IndusInd Credit Card Insurance Nominee</div></div>
      </div>
      <div class="card700" style="margin-bottom:14px;">
        <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">📈 Equity, Demat &amp; Mutual Fund Folios (${folios.length})</h3>
        <table class="tbl700"><thead><tr><th>Institution</th><th>Folio / Client Code</th><th>Latest Sync</th><th>Notes</th><th>Link</th></tr></thead>
          <tbody>${folios.map(f => `<tr><td><strong>${esc(f.institution)}</strong><br><span style="font-size:11px;color:#64748b;">${esc(f.assetType)}</span></td><td>${esc(f.maskedFolioOrCode)}</td><td>${esc(f.latestValuationDate)}</td><td style="font-size:11.5px;">${esc(f.valuationNote)}</td><td><a href="${esc(f.sourceUrl)}" target="_blank" rel="noopener">Open ↗</a></td></tr>`).join('')}</tbody>
        </table>
      </div>
      <div class="card700" style="margin-bottom:14px;">
        <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">🧾 Individual &amp; Manish Mittal HUF Income Tax Vault (${taxes.length})</h3>
        <table class="tbl700"><thead><tr><th>Entity</th><th>AY</th><th>Document / Status</th><th>Ack / DIN</th><th>Owner</th><th>Link</th></tr></thead>
          <tbody>${taxes.map(t => `<tr><td><strong>${esc(t.entity)}</strong></td><td>${esc(t.assessmentYear)}</td><td>${esc(t.docType)}</td><td style="font-size:11.5px;">${esc(t.ackOrDin)}</td><td>${esc(t.assignedTo)}</td><td><a href="${esc(t.sourceUrl)}" target="_blank" rel="noopener">Open ↗</a></td></tr>`).join('')}</tbody>
        </table>
      </div>
      <div class="card700">
        <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">🛡️ 100% Nominee &amp; Family Succession Cross-Audit (${noms.length})</h3>
        <table class="tbl700"><thead><tr><th>Asset Group</th><th>Item</th><th>Registered Nominee</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>${noms.map(n => `<tr><td><strong>${esc(n.assetGroup)}</strong></td><td>${esc(n.itemTitle)}</td><td style="font-weight:800;color:${n.status === 'ACTION_REQUIRED' ? '#b91c1c' : '#0f172a'};">${esc(n.registeredNominee)}</td><td>${esc(n.status)}</td><td style="font-size:11.5px;">${esc(n.actionNote)} <a href="${esc(n.sourceUrl)}" target="_blank" rel="noopener">↗</a></td></tr>`).join('')}</tbody>
        </table>
      </div>
    `;
  }

  function renderMmTravelHomeAmcHtmlV1002(d) {
    const lta = ((d.lifeOsVault || {}).lifestyleTravelAmc) || {};
    const amcs = lta.homeSetupAndAmcs || [];
    const trv = lta.travelAndLoyalty || [];
    return `
      <div class="card700" style="margin-bottom:14px;">
        <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">🏠 Home Automation, Appliances, Extended AMCs, Lockers &amp; Interior Quotes (${amcs.length})</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">
          ${amcs.map(a => `
            <div style="padding:12px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;">
              <div style="font-size:11px;font-weight:800;color:#4f46e5;">${esc(a.propertyTitle)}</div>
              <div style="font-size:13.5px;font-weight:900;margin-top:3px;">${esc(a.itemTitle)}</div>
              <div style="font-size:12px;color:#059669;font-weight:800;margin-top:4px;">${a.costInr ? inr(a.costInr) + ' · ' : ''}${esc(a.warrantyOrAmc)}</div>
              <div style="font-size:11.5px;color:#64748b;margin-top:4px;">${esc(a.vendorOrContact)}</div>
              <div style="margin-top:7px;"><a href="${esc(a.sourceUrl)}" target="_blank" rel="noopener" class="btn700 btn700-soft" style="text-decoration:none;font-size:11px;">Source ↗</a></div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card700">
        <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">✈️ Travel Bookings, Airline Loyalty &amp; Lounge Privileges (${trv.length})</h3>
        <table class="tbl700"><thead><tr><th>Type</th><th>Title</th><th>Date / Validity</th><th>Reference</th><th>Notes</th></tr></thead>
          <tbody>${trv.map(t => `<tr><td><strong>${esc(t.type)}</strong></td><td><a href="${esc(t.sourceUrl)}" target="_blank" rel="noopener"><strong>${esc(t.title)}</strong> ↗</a></td><td>${esc(t.dateOrValidity)}</td><td>${esc(t.refOrId)}</td><td style="font-size:11.5px;">${esc(t.notes)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    `;
  }

  window.syncMmLifeOsAllV1002 = async function () {
    const r = await apiMmPost('/api/v970/mm/life/sync-all', {});
    if (r && r.ok) {
      toast970(`✅ Synced ${r.foldersCount || 10} Respective Drive Vaults & Gmail PA Signals!`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.addMmQuickTaskV1002 = async function () {
    const title = ((document.getElementById('mm1002QuickTaskTitle') || {}).value || '').trim();
    if (!title) return toast970('Enter a task title first');
    const r = await apiMmPost('/api/v970/mm/pa/tasks/upsert', {
      title,
      bucket: (document.getElementById('mm1002QuickTaskBucket') || {}).value || 'TODAY',
      priority: (document.getElementById('mm1002QuickTaskPrio') || {}).value || 'P1',
      dueDate: (document.getElementById('mm1002QuickTaskDue') || {}).value || '2026-12-12'
    });
    if (r && r.ok) {
      toast970('✅ Task added to MM Executive PA!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.toggleMmPaTaskV1002 = async function (taskId) {
    const r = await apiMmPost('/api/v970/mm/pa/tasks/toggle', { taskId });
    if (r && r.ok) window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.acceptMmPaSuggestionV1002 = async function (sugId) {
    const r = await apiMmPost('/api/v970/mm/pa/suggestions/accept', { sugId });
    if (r && r.ok) {
      toast970('🎯 Added PA Suggestion into your Simple Task Manager!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.advanceMmPipelineV1002 = async function (pipeId, stage) {
    const r = await apiMmPost('/api/v970/mm/pa/pipeline/advance', { pipeId, stage });
    if (r && r.ok) {
      toast970(`🏆 Milestone moved to ${stage}!`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.simulateAppleHealthPushV1002 = async function () {
    const r = await apiMmPost('/api/v970/mm/pa/webhooks/apple-health', {
      sourceDevice: 'iPhone 16 Pro / Apple Watch Shortcut',
      dailySteps: 8920,
      sleepHours: 7.3,
      restingHeartRateBpm: 69,
      hrvMs: 42,
      spo2Pct: 98,
      activeEnergyKcal: 520
    });
    if (r && r.ok) {
      toast970('🍎 Apple Health telemetry synced into MM Executive PA!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.simulateAppleReminderPushV1002 = async function () {
    const r = await apiMmPost('/api/v970/mm/pa/webhooks/apple-reminders', {
      title: 'Siri Voice Note: Review Mahima Sansar T7-102 3D layout on weekend',
      bucket: 'TODAY',
      priority: 'P1'
    });
    if (r && r.ok) {
      toast970('🗣️ Apple Reminder synced directly into Simple Task Manager!');
      UI970.paSubView = 'SIMPLE_TASKS';
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.runMmReadOnlyBankReconV1002 = async function () {
    const csvText = ((document.getElementById('mm1002BankCsvInput') || {}).value || '').trim();
    const r = await apiMmPost('/api/v970/mm/life/bank-statement/parse-readonly', { csvText });
    if (r && r.ok) {
      toast970(`✅ Read-Only Recon matched ${r.matchedRentCreditsCount} Rents & ${r.matchedLoanEmisCount} EMIs!`);
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    }
  };

  window.openUpsertUniversalBillModalV1002 = function (billSlotId) {
    const d = UI970.data || {};
    const bills = d.universalBills || ((d.lifeOsVault && d.lifeOsVault.universalBills) || []);
    const b = bills.find(x => x.billSlotId === billSlotId) || {};
    const old = document.getElementById('mm970ModalBg');
    if (old) old.remove();
    const bg = document.createElement('div');
    bg.id = 'mm970ModalBg';
    bg.className = 'mm970-modal-bg';
    bg.innerHTML = `
      <div class="mm970-modal">
        <h3 style="margin:0 0 10px;font-size:16px;font-weight:900;">🧾 ${billSlotId ? 'Update Bill / Fill Consumer ID' : 'Add Any Bill or Placeholder'}</h3>
        <div style="display:grid;gap:8px;">
          <input id="mmUbSlotId" type="hidden" value="${esc(b.billSlotId || '')}" />
          <input id="mmUbTitle" placeholder="Bill Title (e.g. Times C-604 Electricity / Club Fee)" value="${esc(b.title || '')}" style="padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;" />
          <input id="mmUbAssetId" placeholder="Property / Vehicle ID (e.g. TR-C604) or ANYWHERE_UNMAPPED" value="${esc(b.assetId || 'ANYWHERE_UNMAPPED')}" style="padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;" />
          <input id="mmUbProvider" placeholder="Provider (e.g. JVVNL / MyGate / Tata Play)" value="${esc(b.provider || '')}" style="padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;" />
          <input id="mmUbAcct" placeholder="12-Digit JVVNL K-No. / Consumer ID / Account" value="${esc(b.consumerOrAccountNo || '')}" style="padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;" />
          <input id="mmUbAmt" type="number" placeholder="Latest Bill Amount (₹)" value="${esc(b.latestBillAmountRs || 0)}" style="padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;" />
          <select id="mmUbStatus" style="padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;">
            ${['VERIFIED_PAID','ACTIVE_TRACKED','ACTION_DUE_SOON','PLACEHOLDER_AWAITING_ID'].map(st => `<option value="${st}" ${b.status === st ? 'selected' : ''}>${st}</option>`).join('')}
          </select>
          <input id="mmUbUrl" placeholder="Drive / Gmail Bill Proof URL" value="${esc(b.proofOrThreadUrl || '')}" style="padding:8px 10px;border-radius:8px;border:1px solid #cbd5e1;" />
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('mm970ModalBg').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.saveUniversalBillV1002()">💾 Save Bill Slot</button>
        </div>
      </div>
    `;
    document.body.appendChild(bg);
  };

  window.saveUniversalBillV1002 = async function () {
    const r = await apiMmPost('/api/v970/mm/bills/universal/upsert', {
      billSlotId: (document.getElementById('mmUbSlotId') || {}).value,
      title: (document.getElementById('mmUbTitle') || {}).value,
      assetId: (document.getElementById('mmUbAssetId') || {}).value,
      provider: (document.getElementById('mmUbProvider') || {}).value,
      consumerOrAccountNo: (document.getElementById('mmUbAcct') || {}).value,
      latestBillAmountRs: Number((document.getElementById('mmUbAmt') || {}).value || 0),
      status: (document.getElementById('mmUbStatus') || {}).value,
      proofOrThreadUrl: (document.getElementById('mmUbUrl') || {}).value
    });
    if (r && r.ok) {
      const m = document.getElementById('mm970ModalBg');
      if (m) m.remove();
      toast970('✅ Universal Bill Slot saved!');
      window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
    } else {
      toast970((r && r.error) || 'Failed to save bill');
    }
  };

  // Hook into renderActiveStage and keep Topbar MM pill strictly synced with viewer auth
  function installMmPortalHooksV970() {
    syncMmTopBarPillV970();
    if (typeof window.renderActiveStage === 'function' && !window.renderActiveStage.__v970MmWrapped) {
      const prev = window.renderActiveStage;
      const wrapped = async function () {
        syncMmTopBarPillV970();
        const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
        if (activeTab === 'MM') {
          const stage = document.getElementById('smyk700AppleOsStage');
          return await window.renderMmStageV970(stage);
        }
        const out = await prev.apply(this, arguments);
        syncMmTopBarPillV970();
        return out;
      };
      wrapped.__v970MmWrapped = true;
      wrapped.__v860Wrapped = prev.__v860Wrapped;
      wrapped.__v840Wrapped = prev.__v840Wrapped;
      window.renderActiveStage = wrapped;
    }
  }

  function refreshServerMmAccessFlagV970() {
    const a = getAuthContext970();
    if (!a.effectiveEmail) return;
    const key = `${a.realEmail}|${a.effectiveEmail}|${a.viewAsRole}`;
    apiMmGet('/api/v970/mm/access-check')
      .then((d) => {
        if (d && typeof d.canSeeMmTab === 'boolean') {
          UI970.accessCacheByKey[key] = d.canSeeMmTab;
          syncMmTopBarPillV970();
        }
      })
      .catch(() => {});
  }

  installMmPortalHooksV970();
  refreshServerMmAccessFlagV970();
  setInterval(() => {
    installMmPortalHooksV970();
  }, 900);
})();
