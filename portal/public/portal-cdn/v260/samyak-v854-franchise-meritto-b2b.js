(function () {
  'use strict';

  /**
   * ==========================================================================
   * SAMYAK ONE PORTAL v8.5.6 — FRANCHISE LEADS CRM (1-TO-1 MERITTO MAPPER + 360° TIMELINE)
   * Works seamlessly inside BOTH `🤝 Franchise -> Franchise Leads CRM`
   * AND `🔥 Leads -> Franchise B2B Pipeline`!
   * - Native `.xlsx`, `.zip` (Meritto emailed export bundle), `.csv`, `.tsv` & Excel Paste
   * - Interactive 1-to-1 Column, `Source`, `Assigned To`, & `Lead Stage` Visual Mapper
   * - 100% Zero-Data-Loss Custom Meritto Fields (`customFields`) preserved in 360°
   * - Dedicated Multi-Row Meritto Follow-Ups / Activity Notes / Telephony Call Logs Timeline Stitcher
   * ==========================================================================
   */

  const ST854 = {
    viewMode: 'WORKDESK', // WORKDESK | SCORECARD | TERRITORY | MERITTO_SYNC
    syncTab: 'STEP1_LEADS', // STEP1_LEADS | STEP2_TIMELINE | STEP3_API_WEBHOOKS
    bucket: '',
    q: '',
    stage: 'ALL',
    stagesMultiV12143: [],
    owner: 'ALL',
    source: 'ALL',
    state: 'ALL',
    territoryStatus: 'ALL',
    model: 'ALL',
    sortBy: 'SMART', // v12.1.46 default: 🎯 Smart (My Leads First)
    page: 1,
    pageSize: 50,
    selectedIds: new Set(),
    unmaskedMap: {}, // leadId -> { mobile10, expiresAt }
    lastData: null,
    territoryData: null,
    territoryQuery: '',
    activeHostId: '',
    datePreset: 'ALL',
    dateBy: 'CREATED',
    dateFrom: '',
    dateTo: '',
    followUpFilter: 'ALL',
    drawerTab: 'TIMELINE', // TIMELINE | DETAILS | PITCH_COLLATERAL | TERRITORY
    drawerTimelineFilter: 'ALL',
    drawerShowEditContact: false,
    drawerShowPasteTimeline: false,
    drawerSelectedWaTpl: '',
    activeDrawerLeadRes: null,
    suite930Cache: null,
    leadsUpload: {
      fileName: '',
      base64Data: '',
      csvText: '',
      sheetName: '',
      preview: null,
      columnMap: {},
      ownerValueMap: {},
      sourceValueMap: {},
      stageValueMap: {},
      autoRoundRobinUnassigned: true,
      saveMappingsAsDefault: true,
      showUsefulColumnsOnly: true,
      onlyUsefulRows: false,
      lastCommitResult: null
    },
    timelineUpload: {
      fileName: '',
      base64Data: '',
      csvText: '',
      sheetName: '',
      preview: null,
      columnMap: {},
      createStubIfMissing: true,
      lastCommitResult: null
    }
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAuthParams854() {
    const st = window.SAMYAK_OS_STATE_V700 || window.STATE || {};
    const viewer = (st.bootstrap && st.bootstrap.viewer) || {};
    const email = st.viewAsEmail || viewer.email || window.__SMYK_AUTH_EMAIL || localStorage.getItem('smyk733_real_auth_email') || localStorage.getItem('smyk_user_email') || '';
    const realEmail = viewer.realEmail || localStorage.getItem('smyk733_real_auth_email') || localStorage.getItem('smyk_real_email') || email;
    const viewAsRole = st.viewAsRole || '';
    return { email, realEmail, viewAsRole, viewer };
  }

  function buildAuthQs854(extraObj) {
    const a = getAuthParams854();
    const p = new URLSearchParams();
    if (a.email) p.set('email', a.email);
    if (a.realEmail) p.set('realEmail', a.realEmail);
    if (a.viewAsRole) p.set('viewAsRole', a.viewAsRole);
    if (extraObj && typeof extraObj === 'object') {
      Object.keys(extraObj).forEach((k) => {
        if (extraObj[k] !== undefined && extraObj[k] !== null && extraObj[k] !== '') {
          p.set(k, String(extraObj[k]));
        }
      });
    }
    return p.toString();
  }

  async function apiGet854(pathUrl, params) {
    const a = getAuthParams854();
    const qs = buildAuthQs854(params);
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
    try {
      const hdrs = {};
      if (a.email) hdrs['x-samyak-user'] = a.email;
      if (a.realEmail) hdrs['x-samyak-real-user'] = a.realEmail;
      const r = await fetch(pathUrl + (qs ? '?' + qs : ''), { credentials: 'same-origin', headers: hdrs, signal: ctrl ? ctrl.signal : undefined });
      return await r.json();
    } catch (err) {
      return {
        ok: false,
        timedOut: Boolean(err && err.name === 'AbortError'),
        error: (err && err.name === 'AbortError')
          ? 'Franchise Leads CRM request timed out after 10s. Click Retry to load paginated PG records.'
          : ((err && err.message) || 'Network error loading Franchise Leads CRM.')
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function apiPost854(pathUrl, bodyObj) {
    const a = getAuthParams854();
    const payload = Object.assign({ email: a.email, realEmail: a.realEmail, viewAsRole: a.viewAsRole }, bodyObj || {});
    const r = await fetch(pathUrl, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return r.json();
  }

  function notify854(msg, isErr) {
    if (typeof window.showToastV700 === 'function') {
      window.showToastV700(msg, isErr ? 'error' : 'success');
      return;
    }
    let t = document.getElementById('smyk854Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'smyk854Toast';
      t.style.cssText = 'position:fixed;bottom:22px;right:22px;z-index:100005;padding:11px 16px;border-radius:11px;font-size:12.8px;font-weight:700;color:#fff;box-shadow:0 10px 28px rgba(15,23,42,0.28);max-width:460px;';
      document.body.appendChild(t);
    }
    t.style.background = isErr ? '#dc2626' : '#0f172a';
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.style.display = 'none'; }, 4500);
  }

  const FRANCHISE_TEAM_CORE_5_EMAILS_V1056 = new Set([
    'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com',
    'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com',
    'karansin6563@gmail.com', 'karan@samyakinfotech.com',
    'speedwapen@gmail.com', 'gautamjain.prince@gmail.com', 'gautamjain.samyak@gmail.com', 'gautam@samyakinfotech.com',
    'shilpagoyal511@gmail.com', 'shilpagoyal.samyak@gmail.com', 'goyalshilpa859@gmail.com', 'shilpa@samyakinfotech.com'
  ]);

  // Two-Way Hard Isolation (Direction B): Strictly CMD & Franchise Team (Dev, Komal, Karan, Gautam, Shilpa) ONLY!
  // Hidden from Counselors, Branch Managers, Sub-Admins outside Franchise Team, HR, Accounts, Faculty, Partners.
  window.canViewerSeeFranchiseB2bLeadsV854 = function (viewerObj) {
    const v = viewerObj || getAuthParams854().viewer || {};
    if (!v || v.isPartner) return false;
    const emLow = String(v.email || '').trim().toLowerCase();
    const rLow = String(v.role || '').toLowerCase();
    if (v.isEffectiveCmd || v.isCmd || v.isSubAdmin || ['mmittal2000@gmail.com', 'm.mittal2000@gmail.com', 'manish.mittal@samyakinfotech.com', 'cmd@samyakinfotech.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'meghnagupta@samyakinfotech.com', 'meghna@samyakinfotech.com'].includes(emLow)) {
      return true;
    }
    if (v.isFranchiseSupportOnly || ['pkg70431@gmail.com', 'priyankajoshi.samyak@gmail.com', 'priyanka.joshi@samyakinfotech.com', 'jpriyanka8561@gmail.com'].includes(emLow)) {
      return false;
    }
    if (FRANCHISE_TEAM_CORE_5_EMAILS_V1056.has(emLow) || v.isFranchiseTeamMember || v.isFranchiseTeam) return true;
    if (/\bfranchise[\s_-]*team\b/.test(rLow)) return true;
    return ['ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com'].includes(emLow);
  };

  function stageClass854(stg) {
    const clean = String(stg || 'Untouched').split(/\s+/)[0];
    return 'smyk854-stg-' + clean;
  }

  window.addDaysYmd854 = addDaysYmd854;
  function addDaysYmd854(days) {
    const d = new Date(Date.now() + 330 * 60 * 1000 + days * 86400000);
    return d.toISOString().slice(0, 10);
  }

  function activeUnmaskedPhone854(leadId) {
    const rec = ST854.unmaskedMap[leadId];
    if (rec && rec.expiresAt > Date.now()) return rec.mobile10;
    return '';
  }

  function timelineEventBadge855(evType) {
    const t = String(evType || '').toUpperCase();
    if (t.includes('WHATSAPP_INBOUND') || t.includes('WA_REPLY')) return { icon: '💬', label: 'Investor WhatsApp Reply', cls: 'smyk854-tl-prop', cat: 'PROPOSALS' };
    if (t.includes('WA_KIT')) return { icon: '📦', label: 'WhatsApp Franchise Kit (74138.10777)', cls: 'smyk854-tl-prop', cat: 'PROPOSALS' };
    if (t.includes('BOLNA_LIVE_TRANSFER')) return { icon: '🔥', label: 'Bolna AI Live Transfer', cls: 'smyk854-tl-call', cat: 'CALLS' };
    if (t.includes('BOLNA')) return { icon: '🤖', label: 'Bolna AI Call (74138.10777)', cls: 'smyk854-tl-call', cat: 'CALLS' };
    if (t.includes('INBOUND')) return { icon: '📲', label: 'Inbound Call', cls: 'smyk854-tl-inbound', cat: 'CALLS' };
    if (t.includes('OUTBOUND') || t.includes('TELEPHONY') || t.includes('CALL')) return { icon: '📞', label: t === 'CALL_DISPOSITION' ? 'Call Disposition' : 'Telephony Call', cls: 'smyk854-tl-call', cat: 'CALLS' };
    if (t.includes('REGISTERED')) return { icon: '🆕', label: 'Registered in Meritto', cls: 'smyk854-tl-origin', cat: 'STAGE' };
    if (t.includes('ASSIGN') || t.includes('ROUND_ROBIN')) return { icon: '👤', label: 'Assigned To', cls: 'smyk854-tl-assign', cat: 'STAGE' };
    if (t.includes('CONTACT_EDITED')) return { icon: '✏️', label: 'Contact Updated', cls: 'smyk854-tl-assign', cat: 'STAGE' };
    if (t.includes('AUTOMATION')) return { icon: '⚡', label: 'Lifecycle Automation', cls: 'smyk854-tl-prop', cat: 'PROPOSALS' };
    if (t.includes('PROPOSAL') || t.includes('COMMUNICATION') || t.includes('COLLATERAL')) return { icon: '💬', label: 'WhatsApp / Booklet / Video', cls: 'smyk854-tl-prop', cat: 'PROPOSALS' };
    if (t.includes('FOLLOW')) return { icon: '⏰', label: 'Follow-Up Log', cls: '', cat: 'NOTES' };
    if (t.includes('STAGE') || t.includes('CONVERT') || t.includes('LOI') || t.includes('REROUTE')) return { icon: '🔀', label: t.replace(/_/g, ' '), cls: 'smyk854-tl-assign', cat: 'STAGE' };
    return { icon: '📝', label: 'Meritto Note / Remark', cls: '', cat: 'NOTES' };
  }

  // --------------------------------------------------------------------------
  // MAIN WORKSPACE RENDERER
  // --------------------------------------------------------------------------
  window.renderFranchiseMerittoB2bWorkspaceV854 = async function (hostElOrId) {
    const host = typeof hostElOrId === 'string' ? document.getElementById(hostElOrId) : hostElOrId;
    if (!host) return;
    if (host.id) ST854.activeHostId = host.id;

    if (!host.innerHTML || !host.querySelector('.smyk854-wrap')) {
      host.innerHTML = `<div class="smyk854-wrap"><div class="smyk854-card">Loading Franchise Leads CRM (1-to-1 Meritto Field Mapper + Full 360° Timeline)...</div></div>`;
    }

    const pageParams = {
      q: ST854.q,
      bucket: ST854.bucket || '',
      stage: effStage854V12143(),
      owner: ST854.owner,
      source: ST854.source,
      state: ST854.state,
      territoryStatus: ST854.territoryStatus,
      model: ST854.model,
      datePreset: ST854.datePreset,
      dateFrom: ST854.dateFrom,
      dateTo: ST854.dateTo,
      followUpFilter: ST854.followUpFilter,
      sortBy: ST854.sortBy,
      page: ST854.page,
      pageSize: ST854.pageSize
    };

    // v12.1.30: Primary instant PostgreSQL paginated load with LIVE facets, bucketCounts & bulk-assign ACL (50 rows/page, lazy 360° timeline on click!)
    let data = null;
    if (ST854.viewMode === 'WORKDESK') {
      const pgRes = await apiGet854('/api/v854/franchise-leads/pg-page', {
        q: ST854.q,
        bucket: ST854.bucket || 'ALL_ACTIVE',
        stage: effStage854V12143(),
        owner: ST854.owner,
        source: ST854.source,
        state: ST854.state,
        datePreset: ST854.datePreset || 'ALL',
        dateBy: ST854.dateBy || 'CREATED',
        followUpFilter: ST854.followUpFilter || 'ALL',
        fromDate: ST854.dateFrom || ST854.fromDate || '',
        toDate: ST854.dateTo || ST854.toDate || '',
        sortBy: ST854.sortBy,
        page: ST854.page,
        pageSize: ST854.pageSize
      });
      if (pgRes && pgRes.ok && Array.isArray(pgRes.items)) {
        const tot = Number(pgRes.totalMatched || pgRes.items.length || 0);
        const pgAcl = pgRes.acl || { canBulkManage: true, canBulkAssign: true, canAutoRoundRobin: true, canReassign: true, canImportMeritto: false };
        const pgBc = pgRes.bucketCounts || { ALL_ACTIVE: tot, ALL_9429: tot };
        const pgFacets = pgRes.facets || { stages: [], owners: [], sources: [], states: [], activeTeam: [] };
        data = {
          ok: true,
          sourceEngine: 'PG_PAGINATED_V12130',
          bucket: pgRes.bucket || ST854.bucket || 'ALL_ACTIVE',
          bucketCounts: pgBc,
          acl: pgAcl,
          facets: pgFacets,
          merittoB2bSyncStatus: { mode: 'POSTGRESQL_INSTANT_PAGINATED', latencyMs: pgRes.latencyMs || 0 },
          page: Number(pgRes.page || ST854.page || 1),
          pageSize: Number(pgRes.pageSize || ST854.pageSize || 50),
          totalMatched: tot,
          totalPages: Number(pgRes.totalPages || Math.max(1, Math.ceil(tot / (pgRes.pageSize || 50)))),
          showingFrom: tot === 0 ? 0 : ((Number(pgRes.page || 1) - 1) * Number(pgRes.pageSize || 50) + 1),
          showingTo: Math.min(tot, (Number(pgRes.page || 1) - 1) * Number(pgRes.pageSize || 50) + pgRes.items.length),
          items: pgRes.items.map(it => ({
            leadId: it.leadId,
            merittoLeadId: it.merittoLeadId || '',
            leadDate: it.leadDate || '',
            investorName: it.investorName || 'Franchise Prospect',
            mobileMasked: it.mobileMasked || '••••••0000',
            city: it.city || '',
            state: it.state || '',
            stage: it.stage || 'Untouched',
            subStage: it.subStage || '',
            source: it.source || 'Meritto B2B',
            ownerName: it.ownerName || 'Unassigned',
            ownerEmail: it.ownerEmail || '',
            ownerActive: Boolean(it.ownerActive || it.ownerEmail),
            lastCalled: it.lastCalled || '',
            nextFollowUp: it.nextFollowUp || '',
            aiScore: Number(it.aiScore || 50),
            callCount: Number(it.callCount || 0),
            notesSummary: it.notesSummary || '',
            timelinePreview: [],
            timelineLazyLoadedOnClick: true
          }))
        };
      } else if (pgRes && pgRes.status === 403) {
        data = pgRes;
      }
    }
    if (!data) {
      data = await apiGet854('/api/v854/franchise-leads', pageParams);
    }

    if (!data || !data.ok) {
      const isErrRetry = Boolean(data && (data.timedOut || /timed out|network|error/i.test(String(data.error || ''))));
      host.innerHTML = `<div class="smyk854-card"><h3 style="margin:0 0 6px;">${isErrRetry ? '⚠️ Franchise Leads CRM Load Interrupted' : '🔒 Franchise B2B Leads Restricted'}</h3><p style="margin:0 0 10px;color:#475569;">${esc((data && data.error) || 'Access restricted to Franchise Sales Team, Sub-Admin & CMD.')}</p>${isErrRetry ? `<button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.renderFranchiseMerittoB2bWorkspaceV854('${esc(host.id || 'smyk854FranStageHost')}')">🔄 Retry Paginated PG Load</button>` : ''}</div>`;
      return;
    }

    // v12.1.43 P0-2: the lead just worked stays on Row 1 after refresh (default NEWEST = GREATEST(last_activity_at, updated_at, created_at) DESC)
    if (ST854.pinLeadIdV12143 && (ST854.sortBy === 'NEWEST' || ST854.sortBy === 'SMART') && Array.isArray(data.items)) {
      const pIdx = data.items.findIndex(it => it && String(it.leadId) === String(ST854.pinLeadIdV12143));
      if (pIdx > 0) data.items.unshift(data.items.splice(pIdx, 1)[0]);
    }
    ST854.lastData = data;
    if (!ST854.bucket) ST854.bucket = data.bucket || 'ALL_ACTIVE';
    const bc = data.bucketCounts || {};
    const acl = data.acl || {};
    const sync = data.merittoB2bSyncStatus || {};

    let bodyHtml = '';
    if (ST854.viewMode === 'SCORECARD') {
      bodyHtml = renderScorecardAndIncentiveView854(data);
    } else if (ST854.viewMode === 'TERRITORY') {
      if (!ST854.territoryData) {
        ST854.territoryData = await apiGet854('/api/v854/franchise-territory-catalog', { q: ST854.territoryQuery });
      }
      bodyHtml = renderTerritoryAndBattlecardView854(ST854.territoryData || {});
    } else if (ST854.viewMode === 'MERITTO_SYNC') {
      bodyHtml = renderMerittoCutoverAndImportView854(data);
    } else if (ST854.viewMode === 'AUTOMATIONS_WA') {
      bodyHtml = renderAutomationsAndWaTemplatesView930(data);
    } else {
      bodyHtml = renderDailyMerittoWorkdesk854(data);
    }

    host.innerHTML = `
      <div class="smyk854-wrap">
        <div class="smyk854-top-banner" style="padding:10px 14px;">
          <div class="smyk854-mode-strip" data-v12143-top-bar="1" style="width:100%;justify-content:flex-start;flex-wrap:nowrap;gap:6px;align-items:center;overflow-x:auto;">
            ${topActionBarHtmlV12143(acl, bc)}
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;
  };

  // v12.1.43 P0-2: every write action (Manual Add, Edit, Stage, Note / Call, Follow-up, WhatsApp, Owner change)
  // pins the lead to Row 1 in place (no scroll reset) — the server already stamped last_activity_at = NOW().
  function pinWorkedLeadRowV12143(leadId) {
    if (!leadId) return;
    ST854.pinLeadIdV12143 = String(leadId);
    if (ST854.sortBy !== 'NEWEST' && ST854.sortBy !== 'SMART') return;
    if (ST854.lastData && Array.isArray(ST854.lastData.items)) {
      const items = ST854.lastData.items;
      const idx = items.findIndex(it => it && String(it.leadId) === String(leadId));
      if (idx > 0) items.unshift(items.splice(idx, 1)[0]);
      if (items[0] && String(items[0].leadId) === String(leadId)) items[0].lastActivityAt = new Date().toISOString();
    }
    const sel = (window.CSS && typeof window.CSS.escape === 'function') ? window.CSS.escape(String(leadId)) : String(leadId).replace(/"/g, '');
    const rowEl = document.querySelector(`tr[data-lead-row-id="${sel}"]`);
    if (rowEl && rowEl.parentElement && rowEl.parentElement.firstElementChild !== rowEl) {
      rowEl.parentElement.insertBefore(rowEl, rowEl.parentElement.firstElementChild);
    }
  }
  window.smyk854PinWorkedLeadRowV12143 = pinWorkedLeadRowV12143;

  // --------------------------------------------------------------------------
  // v12.1.43 UI DECLUTTER — top action bar + bucket pills keep the essentials; the rest sits in `More ▾`
  // (every view, filter, count and click handler preserved; Workdesk stays the default view).
  // --------------------------------------------------------------------------
  const TOP_MORE_MODES_V12143 = ['WORKDESK', 'SCORECARD', 'TERRITORY', 'MERITTO_SYNC'];
  const BUCKET_MORE_IDS_V12143 = ['HOT', 'INTERESTED', 'NURTURE_LATER', 'DEAL_DONE', 'COLD_ARCHIVE'];

  function ddMenuHtmlV12143(ddId, items) {
    return `<div class="smyk854-dd-menu" id="${ddId}" role="menu" data-v12143-dd-menu="1" style="display:none;position:fixed;z-index:100008;min-width:250px;background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;box-shadow:0 16px 36px rgba(15,23,42,0.22);padding:6px;">
      ${items.map(it => `<button type="button" role="menuitem" class="smyk854-dd-item" data-v12143-dd-item="${esc(it.key)}" style="display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;text-align:left;border:0;background:${it.active ? '#eef2ff' : 'transparent'};color:#0f172a;font-weight:${it.active ? 900 : 700};font-size:12.6px;padding:8px 10px;border-radius:8px;cursor:pointer;" onclick="window.smyk854CloseDdV12143();${it.onclick}"><span>${it.label}</span>${it.count != null ? `<span class="smyk854-bucket-cnt">${Number(it.count || 0).toLocaleString('en-IN')}</span>` : ''}</button>`).join('')}
    </div>`;
  }

  function topActionBarHtmlV12143(acl, bc) {
    const mode = ST854.viewMode;
    const moreItems = [
      { key: 'WORKDESK', label: `📋 Workdesk · Meritto Active (${(bc.ALL_ACTIVE || 0).toLocaleString('en-IN')})`, active: mode === 'WORKDESK', onclick: "window.smyk854SetMode('WORKDESK')" },
      { key: 'SCORECARD', label: '📊 BDM &amp; Incentive Matrix', active: mode === 'SCORECARD', onclick: "window.smyk854SetMode('SCORECARD')" },
      { key: 'TERRITORY', label: '🗺️ Territory &amp; Battlecard', active: mode === 'TERRITORY', onclick: "window.smyk854SetMode('TERRITORY')" }
    ];
    if (acl.canImportMeritto) moreItems.push({ key: 'MERITTO_SYNC', label: '🔌 Import &amp; Map Meritto B2B', active: mode === 'MERITTO_SYNC', onclick: "window.smyk854SetMode('MERITTO_SYNC')" });
    moreItems.push({ key: 'ROYALTY_R85', label: '🏛️ Royalty Calc (R85)', active: false, onclick: "if(window.launchFranchiseRoyaltyCalcV12127){window.launchFranchiseRoyaltyCalcV12127();}else if(window.openFranchiseRoyaltyCalculatorV12127){window.openFranchiseRoyaltyCalculatorV12127();}" });
    const activeMore = mode !== 'WORKDESK' ? moreItems.find(it => it.active) : null;
    return `
      <button type="button" class="smyk854-mode-btn ${mode === 'AUTOMATIONS_WA' ? 'active' : ''}" style="white-space:nowrap;" onclick="window.smyk854SetMode('AUTOMATIONS_WA')">⚡ 5-Stage Automations &amp; WA Templates</button>
      <button type="button" id="smyk854FranchiseWaChatBtn" class="smyk854-btn" style="background:#059669;color:#ffffff;border-color:#047857;font-weight:800;white-space:nowrap;" title="Open 10777 Franchise WhatsApp Inbox (+91 74138 10777)" onclick="if(window.open10777ChatInboxV10777){window.open10777ChatInboxV10777();}else if(window.openLive10777WhatsappInboxV1050){window.openLive10777WhatsappInboxV1050();}">💬 10777 WA Chat</button>
      <button type="button" class="smyk854-btn smyk854-btn-primary" style="white-space:nowrap;" onclick="window.smyk854OpenQuickAddModal()">➕ Add Franchise Lead</button>
      <span style="position:relative;display:inline-flex;align-items:center;gap:4px;">
        <button type="button" class="smyk854-mode-btn ${activeMore ? 'active' : ''}" data-v12143-top-more="1" aria-haspopup="menu" style="white-space:nowrap;" onclick="window.smyk854ToggleDdV12143('smyk854TopMoreDdV12143', this, event)">${activeMore ? `${activeMore.label} ▾` : 'More ▾'}</button>
        ${activeMore ? `<button type="button" class="smyk854-btn" data-v12143-back-workdesk="1" title="Back to Workdesk" style="white-space:nowrap;padding:4px 9px;" onclick="window.smyk854SetMode('WORKDESK')">↩ Workdesk</button>` : ''}
      </span>
      ${ddMenuHtmlV12143('smyk854TopMoreDdV12143', moreItems)}`;
  }

  function bucketMoreHtmlV12143(buckets) {
    const moreList = buckets.filter(([id]) => BUCKET_MORE_IDS_V12143.includes(id));
    if (!moreList.length) return '';
    const act = moreList.find(([id]) => ST854.bucket === id);
    const items = moreList.map(([id, lbl, cnt]) => ({ key: id, label: lbl, count: cnt, active: ST854.bucket === id, onclick: `window.smyk854SetBucket('${id}')` }));
    return `
      <button type="button" class="smyk854-bucket-chip ${act ? 'active' : ''}" data-v12143-bucket-more="1" aria-haspopup="menu" onclick="window.smyk854ToggleDdV12143('smyk854BucketMoreDdV12143', this, event)">
        <span>${act ? `${act[1]} ▾` : 'More ▾'}</span>
        ${act ? `<span class="smyk854-bucket-cnt">${Number(act[2] || 0).toLocaleString('en-IN')}</span>` : ''}
      </button>
      ${ddMenuHtmlV12143('smyk854BucketMoreDdV12143', items)}`;
  }

  window.smyk854CloseDdV12143 = function () {
    document.querySelectorAll('[data-v12143-dd-menu]').forEach((m) => { m.style.display = 'none'; });
    document.querySelectorAll('[aria-haspopup="menu"][aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };

  window.smyk854ToggleDdV12143 = function (ddId, btn, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const m = document.getElementById(ddId);
    if (!m) return;
    const wasOpen = m.style.display !== 'none';
    window.smyk854CloseDdV12143();
    if (wasOpen) return;
    const r = btn.getBoundingClientRect();
    m.style.display = 'block';
    const w = m.offsetWidth || 260;
    m.style.top = Math.round(r.bottom + 6) + 'px';
    m.style.left = Math.round(Math.max(8, Math.min(r.left, window.innerWidth - w - 8))) + 'px';
    btn.setAttribute('aria-expanded', 'true');
  };

  if (!window.__smyk854DdListenersV12143) {
    window.__smyk854DdListenersV12143 = true;
    document.addEventListener('click', (e) => {
      if (e.target && e.target.closest && (e.target.closest('[data-v12143-dd-menu]') || e.target.closest('[aria-haspopup="menu"]'))) return;
      window.smyk854CloseDdV12143();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.smyk854CloseDdV12143(); });
    window.addEventListener('scroll', () => window.smyk854CloseDdV12143(), { passive: true, capture: true });
    window.addEventListener('resize', () => window.smyk854CloseDdV12143(), { passive: true });
  }

  // --------------------------------------------------------------------------
  // v12.1.43 BOLNA STEP 2 — Bulk AI Calling (CMD / Admins / Dev / Komal only; server-gated)
  // --------------------------------------------------------------------------
  const AI_BATCH_V12143 = { meta: null, probing: false, probedAt: 0, batchId: '', pollTimer: null, last: null };

  function probeAiBatchMetaV12143() {
    if (AI_BATCH_V12143.probing || (Date.now() - AI_BATCH_V12143.probedAt) < 5 * 60 * 1000) return;
    AI_BATCH_V12143.probing = true;
    apiGet854('/api/v12138/bolna/batch-meta').then((r) => {
      const was = Boolean(AI_BATCH_V12143.meta && AI_BATCH_V12143.meta.ok);
      AI_BATCH_V12143.meta = (r && r.ok) ? r : { ok: false };
      AI_BATCH_V12143.probedAt = Date.now();
      if (AI_BATCH_V12143.meta.ok) {
        if (!was) refreshHost854();
        if (!AI_BATCH_V12143.pollTimer) pollAiBatchV12143('latest', true);
      }
    }).catch(() => {}).finally(() => { AI_BATCH_V12143.probing = false; });
  }

  function aiBatchButtonsHtmlV12143(selCnt) {
    probeAiBatchMetaV12143();
    if (!(AI_BATCH_V12143.meta && AI_BATCH_V12143.meta.ok)) return '';
    return `
          <button type="button" class="smyk854-btn" data-v12143-ai-call-selected="1" style="background:#7c3aed;color:#fff;" ${selCnt > 0 ? '' : 'disabled title="Tick leads first"'} onclick="window.smyk12143OpenAiBatchModal('SELECTED')">🤖 AI Call Selected (${Number(selCnt || 0).toLocaleString('en-IN')})</button>
          <button type="button" class="smyk854-btn" data-v12143-ai-call-batch="1" style="background:#0f172a;color:#fff;" onclick="window.smyk12143OpenAiBatchModal('FILTER')">🚀 AI Call Batch (up to 1,000)</button>`;
  }

  function currentFilterForBatchV12143() {
    const multi = Array.isArray(ST854.stagesMultiV12143) ? ST854.stagesMultiV12143 : [];
    return {
      stage: multi.length ? multi.join(',') : ST854.stage,
      owner: ST854.owner,
      source: ST854.source,
      state: ST854.state,
      q: ST854.q
    };
  }

  window.smyk12143OpenAiBatchModal = function (mode) {
    const meta = AI_BATCH_V12143.meta || {};
    if (!meta.ok) return notify854('Bulk AI calling is restricted to CMD, Admins, Dev Rathore & Komal Rathore.', true);
    const isSel = mode === 'SELECTED';
    const selCnt = ST854.selectedIds.size;
    if (isSel && !selCnt) return notify854('Tick 1 or more leads first.', true);
    const total = (ST854.lastData && (ST854.lastData.totalMatched || ST854.lastData.total)) || 0;
    const prev = document.getElementById('smyk12143AiBatchModal');
    if (prev) prev.remove();
    const m = document.createElement('div');
    m.id = 'smyk12143AiBatchModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100010;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `
      <div style="background:#fff;border-radius:14px;max-width:460px;width:100%;padding:18px 20px;box-shadow:0 24px 60px rgba(15,23,42,0.35);font-size:13px;color:#0f172a;">
        <div style="font-weight:900;font-size:16px;margin-bottom:8px;">${isSel ? '🤖 AI Call Selected Leads' : '🚀 AI Call Batch (current filter)'}</div>
        <div style="display:grid;grid-template-columns:auto 1fr;gap:6px 12px;margin-bottom:12px;">
          <span style="color:#475569;font-weight:700;">Leads</span>
          <strong data-v12143-batch-count="1">${isSel ? Number(selCnt).toLocaleString('en-IN') + ' selected' : 'Up to ' + Math.min(1000, Number(total) || 1000).toLocaleString('en-IN') + ' (active stages, current Stage/Owner/Source/State/Search filter)'}</strong>
          <span style="color:#475569;font-weight:700;">Caller ID</span>
          <strong>${esc(meta.callerId || '+917965862944')}</strong>
          <span style="color:#475569;font-weight:700;">Cost</span>
          <strong>${esc(meta.costHint || '~$0.04 / ~₹3.70 per connected min')}</strong>
          <span style="color:#475569;font-weight:700;">Hours</span>
          <strong>${esc(meta.workingStartIst || '10:00')}–${esc(meta.workingEndIst || '19:30')} IST ${meta.withinHours ? '' : '<span style="color:#dc2626;">(outside hours now)</span>'}</strong>
        </div>
        ${isSel ? '' : `<label style="display:flex;align-items:center;gap:8px;margin-bottom:8px;font-weight:700;">Max leads
          <select id="smyk12143BatchMax" class="smyk854-sel" style="width:auto;">${[50, 100, 250, 500, 1000].map(n => `<option value="${n}" ${n === Math.min(1000, Math.max(50, Number(total) || 100)) || (n === 100 && !total) ? 'selected' : ''}>${n.toLocaleString('en-IN')}</option>`).join('')}</select></label>`}
        <label style="display:flex;align-items:center;gap:8px;margin-bottom:8px;font-weight:700;">Concurrency
          <select id="smyk12143BatchConc" class="smyk854-sel" style="width:auto;"><option value="3">3</option><option value="5" selected>5 (default)</option><option value="8">8</option></select></label>
        <label style="display:flex;align-items:center;gap:8px;margin-bottom:14px;font-weight:700;"><input type="checkbox" id="smyk12143BatchSkip24h" checked /> Skip leads already AI-called in last 24h</label>
        ${meta.configured ? '' : '<div style="background:#fef2f2;color:#991b1b;padding:8px 10px;border-radius:8px;margin-bottom:10px;font-weight:700;">Bolna is not fully configured/enabled — the server will refuse the batch.</div>'}
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="smyk854-btn" onclick="document.getElementById('smyk12143AiBatchModal').remove()">Cancel</button>
          <button type="button" class="smyk854-btn" style="background:#7c3aed;color:#fff;" id="smyk12143BatchGo" onclick="window.smyk12143StartAiBatch('${isSel ? 'SELECTED' : 'FILTER'}')">📞 Start AI Calls</button>
        </div>
      </div>`;
    document.body.appendChild(m);
  };

  window.smyk12143StartAiBatch = async function (mode) {
    const btn = document.getElementById('smyk12143BatchGo');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Queuing...'; }
    const conc = Number((document.getElementById('smyk12143BatchConc') || {}).value || 5);
    const skip = Boolean((document.getElementById('smyk12143BatchSkip24h') || { checked: true }).checked);
    const body = { concurrency: conc, skipCalledLast24h: skip };
    if (mode === 'SELECTED') {
      body.leadIds = Array.from(ST854.selectedIds);
      body.maxCount = Math.min(1000, body.leadIds.length);
    } else {
      body.useCurrentFilter = true;
      body.filter = currentFilterForBatchV12143();
      body.maxCount = Number((document.getElementById('smyk12143BatchMax') || {}).value || 100);
    }
    let r = null;
    try { r = await apiPost854('/api/v12138/bolna/call-batch', body); } catch (e) { r = { ok: false, error: e && e.message }; }
    const m = document.getElementById('smyk12143AiBatchModal');
    if (!r || !r.ok) {
      if (btn) { btn.disabled = false; btn.textContent = '📞 Start AI Calls'; }
      if (r && r.code === 'BATCH_ALREADY_RUNNING' && r.batchId) pollAiBatchV12143(r.batchId);
      return notify854((r && r.error) || 'AI call batch could not start.', true);
    }
    if (m) m.remove();
    if (mode === 'SELECTED') ST854.selectedIds.clear();
    notify854(`🤖 AI call batch queued: ${Number(r.total).toLocaleString('en-IN')} lead(s) · ${Number(r.skipped || 0).toLocaleString('en-IN')} skipped.`);
    pollAiBatchV12143(r.batchId);
  };

  function renderAiBatchBarV12143(b) {
    let bar = document.getElementById('smyk12143BatchBar');
    if (!b) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'smyk12143BatchBar';
      bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:18px;z-index:100006;background:#0f172a;color:#fff;border-radius:12px;padding:9px 14px;display:flex;align-items:center;gap:12px;font-size:12.8px;font-weight:800;box-shadow:0 12px 30px rgba(15,23,42,0.35);max-width:94vw;flex-wrap:wrap;';
      document.body.appendChild(bar);
    }
    const n = (v) => Number(v || 0).toLocaleString('en-IN');
    const label = b.running
      ? `📞 Batch Running: ${n(b.processed)} / ${n(b.total)} · Initiated ${n(b.initiated)} · Skipped ${n(b.skipped)} · Failed ${n(b.failed)}`
      : `📞 Batch ${esc(String(b.status || '').replace(/_/g, ' '))}: ${n(b.processed)} / ${n(b.total)} · Initiated ${n(b.initiated)} · Skipped ${n(b.skipped)} · Failed ${n(b.failed)}${b.lastError ? ' · ' + esc(b.lastError) : ''}`;
    bar.innerHTML = `<span data-v12143-batch-label="1">${label}</span>
      ${b.running && !b.stopRequested ? `<button type="button" style="background:#dc2626;color:#fff;border:0;border-radius:8px;padding:5px 10px;font-weight:900;cursor:pointer;" onclick="window.smyk12143StopAiBatch('${esc(b.batchId)}')">⏹ Stop Batch</button>` : ''}
      ${b.running && b.stopRequested ? '<span style="color:#fca5a5;">Stopping after current chunk…</span>' : ''}
      ${b.running ? '' : '<button type="button" style="background:transparent;color:#cbd5e1;border:1px solid #475569;border-radius:8px;padding:4px 9px;cursor:pointer;" onclick="document.getElementById(\'smyk12143BatchBar\').remove()">✕</button>'}`;
  }

  async function pollAiBatchV12143(batchId, silentIfNone) {
    if (AI_BATCH_V12143.pollTimer) { clearTimeout(AI_BATCH_V12143.pollTimer); AI_BATCH_V12143.pollTimer = null; }
    AI_BATCH_V12143.batchId = batchId;
    const r = await apiGet854('/api/v12138/bolna/batch-status/' + encodeURIComponent(batchId)).catch(() => null);
    if (!r || !r.ok || !r.batch) { if (!silentIfNone) notify854((r && r.error) || 'Batch status unavailable.', true); return; }
    const b = r.batch;
    if (silentIfNone && !b.running) return;
    renderAiBatchBarV12143(b);
    const wasRunning = AI_BATCH_V12143.last && AI_BATCH_V12143.last.running;
    AI_BATCH_V12143.last = b;
    AI_BATCH_V12143.batchId = b.batchId;
    if (b.running) {
      AI_BATCH_V12143.pollTimer = setTimeout(() => { pollAiBatchV12143(b.batchId); }, 3000);
    } else if (wasRunning) {
      ST854.page = 1;
      refreshHost854();
    }
  }

  window.smyk12143StopAiBatch = async function (batchId) {
    const r = await apiPost854('/api/v12138/bolna/batch-stop/' + encodeURIComponent(batchId), {});
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not stop batch.', true);
    notify854('⏹ Stop requested — no new AI calls will be dialed.');
    pollAiBatchV12143(batchId);
  };

  function bolnaTempBadgeV12143(t) {
    const v = String(t || '').toUpperCase();
    const map = {
      HOT: ['🔥 HOT', '#fee2e2', '#b91c1c'],
      WARM: ['🌤 WARM', '#fef3c7', '#92400e'],
      COLD: ['❄️ COLD', '#e0f2fe', '#075985'],
      STUDENT_WRONG_NUMBER: ['🎓 Student / Wrong No.', '#f1f5f9', '#475569']
    };
    const x = map[v];
    return x ? `<span class="smyk854-pill" data-v12143-temp="${esc(v)}" style="background:${x[1]};color:${x[2]};font-weight:900;">${x[0]}</span>` : '';
  }

  function bolnaCallDetailsHtmlV12143(ev) {
    if (!ev || !/BOLNA/i.test(String(ev.type || ''))) return '';
    const rows = [
      ['🌡 Lead Temperature', ev.leadTemperature],
      ['➡️ Next Action', ev.nextAction],
      ['📍 City & Area', ev.cityAndArea],
      ['🏢 Space & Budget', ev.spaceAndBudget],
      ['🗒 Background & Notes', ev.backgroundAndNotes]
    ];
    if (!rows.some(r => String(r[1] || '').trim()) && !ev.recordingUrl) return '';
    return `
      <div data-v12143-bolna-details="1" style="margin-top:6px;background:#faf5ff;border:1px solid #e9d5ff;border-radius:8px;padding:6px 9px;font-size:11.8px;">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">${bolnaTempBadgeV12143(ev.leadTemperature)}<span style="font-weight:900;color:#6b21a8;">Bolna AI extracted</span></div>
        ${rows.map(r => `<div><span style="color:#64748b;font-weight:800;">${r[0]}:</span> ${esc(r[1] || '—')}</div>`).join('')}
      </div>`;
  }
  window.smyk12143BolnaCallDetailsHtml = bolnaCallDetailsHtmlV12143;

  function refreshHost854() {
    if (ST854.activeHostId && document.getElementById(ST854.activeHostId)) {
      window.renderFranchiseMerittoB2bWorkspaceV854(ST854.activeHostId);
    } else if (typeof window.renderActiveStage === 'function') {
      window.renderActiveStage();
    }
  }

  // --------------------------------------------------------------------------
  // VIEW 1: MERITTO-FAMILIAR DAILY COUNSELOR CALLING & PIPELINE WORKDESK
  // --------------------------------------------------------------------------
  function renderDailyMerittoWorkdesk854(data) {
    const bc = data.bucketCounts || {};
    const acl = data.acl || {};
    const facets = data.facets || {};
    const items = data.items || [];

    const buckets = [
      ['ALL_ACTIVE', '⚡ Active Pipeline', bc.ALL_ACTIVE || 0],
      ['MINE', '👤 My Bucket', bc.MINE || 0],
      ['HOT', '🔥 Hot / High Interest', bc.HOT || 0],
      ['INTERESTED', '⭐ Interested', bc.INTERESTED || 0],
      ['UNTOUCHED', '🆕 Untouched in Active (0-Call)', bc.UNTOUCHED || 0],
      ['TODAY_OVERDUE', '⏰ Today & Overdue', bc.TODAY_OVERDUE || 0],
      ['NURTURE_LATER', '🌤️ Average & Later', bc.NURTURE_LATER || 0],
      ['DEAL_DONE', '✅ Deal Done / LOI', bc.DEAL_DONE || 0],
      ['COLD_ARCHIVE', '❄️ Cold / Never Archive', bc.COLD_ARCHIVE || 0],
      ['ALL_9429', '📚 All Meritto (Live)', bc.ALL_MERITTO != null ? bc.ALL_MERITTO : (bc.ALL_9429 || 0)]
    ].concat(Number(bc.QUARANTINE || 0) > 0 ? [['QUARANTINE', '⚠️ Non-Meritto Quarantine', bc.QUARANTINE]] : []);
    // v12.1.40: live archive + unique Meritto-ID chips (replaces hard-coded "9,629 linked")
    const merittoInfoChipsV12140 = (bc.MERITTO_ARCHIVED != null || bc.UNIQUE_MERITTO_LINKED != null)
      ? `<span data-v12140-meritto-chips="1" style="font-size:11px;font-weight:800;color:#475569;margin-left:6px;">🗄 Archived (6-mo) ${Number(bc.MERITTO_ARCHIVED || 0).toLocaleString('en-IN')} · 🔗 ${Number(bc.UNIQUE_MERITTO_LINKED || 0).toLocaleString('en-IN')} unique Meritto IDs linked · ♻️ ${Number(bc.RESTORED_HOT || 0).toLocaleString('en-IN')} hot restored</span>`
      : '';

    const selCnt = ST854.selectedIds.size;
    const rrPool = data.roundRobin11AmPool || {};
    const rrEligibleNames = Array.isArray(rrPool.eligible) ? rrPool.eligible.map(m => m.name.replace(/^JP\s*-\s*/i, '')) : [];
    const bulkHtml = acl.canBulkManage ? `
      <div class="smyk854-bulk-bar">
        <div>
          <strong>${selCnt > 0 ? `${selCnt} Lead(s) Selected` : '⚡ Manager Lead Allocation (11:00 AM IST Login-Gated Pool):'}</strong>
          <span style="color:#475569;margin-left:6px;">${rrEligibleNames.length ? `Eligible today (≤11 AM IST): ${rrEligibleNames.join(', ')}` : 'Unassigned-only · 11 AM IST login gate active'} · ${(bc.UNTOUCHED || 0).toLocaleString('en-IN')} 0-Call leads.</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <select id="smyk854BulkOwnerSel" class="smyk854-sel" style="width:auto;min-width:175px;">
            <option value="">Assign Selected To BDM...</option>
            ${(facets.activeTeam || []).map(t => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('')}
          </select>
          <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk854RunBulkReassign()">👤 Assign Selected</button>
          <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk854RunRoundRobin(${selCnt > 0 ? 'false' : 'true'})">⚖️ ${selCnt > 0 ? 'Round-Robin Selected Unassigned' : 'Auto Round-Robin Unassigned (11 AM IST Pool)'}</button>
          ${aiBatchButtonsHtmlV12143(selCnt)}
        </div>
      </div>
    ` : '';

    return `
      <div class="smyk854-buckets" data-v12143-bucket-bar="1">
        ${buckets.filter(([id]) => !BUCKET_MORE_IDS_V12143.includes(id)).map(([id, lbl, cnt]) => `
          <button type="button" class="smyk854-bucket-chip ${ST854.bucket === id ? 'active' : ''}" onclick="window.smyk854SetBucket('${id}')">
            <span>${lbl}</span>
            <span class="smyk854-bucket-cnt">${Number(cnt || 0).toLocaleString('en-IN')}</span>
          </button>
        `).join('')}
        ${bucketMoreHtmlV12143(buckets)}
        ${merittoInfoChipsV12140}
      </div>

      <div class="smyk854-filter-bar">
        <input id="smyk854SearchIn" name="smyk854_b2b_lookup_q" type="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" class="smyk854-inp" value="${esc(ST854.q)}" placeholder="🔍 Search Name, Mobile (All Vault), Lead ID, Source, Notes..." onkeydown="if(event.key==='Enter')window.smyk854ApplyFilters()" />
        <select id="smyk854StageSel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="ALL">Stage: All Meritto Stages</option>
          ${(facets.stages || []).map(s => `<option value="${esc(s.name)}" ${ST854.stage === s.name ? 'selected' : ''}>${esc(s.name)} (${s.count})</option>`).join('')}
        </select>
        <details class="smyk854-multistage-v12143" style="position:relative;">
          <summary class="smyk854-btn" style="list-style:none;cursor:pointer;">🎯 Multi-Stage${(ST854.stagesMultiV12143 || []).length ? ' (' + ST854.stagesMultiV12143.length + ')' : ''}</summary>
          <div style="position:absolute;z-index:50;top:110%;left:0;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;box-shadow:0 8px 24px rgba(15,23,42,.15);min-width:220px;max-height:280px;overflow:auto;">
            ${(facets.stages || []).map(s => `<label style="display:flex;gap:6px;align-items:center;font-size:12.5px;padding:3px 0;"><input type="checkbox" class="smyk854-stage-cb-v12143" value="${esc(s.name)}" ${(ST854.stagesMultiV12143 || []).includes(s.name) ? 'checked' : ''} /> ${esc(s.name)} (${s.count})</label>`).join('')}
            <div style="display:flex;gap:6px;margin-top:6px;"><button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk854ApplyFilters()">Apply</button><button type="button" class="smyk854-btn" onclick="window.smyk854ClearStagesV12143()">Clear</button></div>
          </div>
        </details>
        <select id="smyk854OwnerSel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="ALL">Assigned To: All BDMs</option>
          ${(facets.owners || []).map(o => `<option value="${esc(o.name)}" ${ST854.owner === o.name ? 'selected' : ''}>${esc(o.name)} (${o.count})</option>`).join('')}
        </select>
        <select id="smyk854SourceSel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="ALL">Source: All Meritto Sources</option>
          ${(facets.sources || []).map(s => `<option value="${esc(s.name)}" ${ST854.source === s.name ? 'selected' : ''}>${esc(s.name)} (${s.count})</option>`).join('')}
        </select>
        <select id="smyk854StateSel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="ALL">State: All India</option>
          ${(facets.states || []).map(s => `<option value="${esc(s.name)}" ${ST854.state === s.name ? 'selected' : ''}>${esc(s.name)} (${s.count})</option>`).join('')}
        </select>
        <select id="smyk854TerrSel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="ALL" ${ST854.territoryStatus === 'ALL' ? 'selected' : ''}>Territory: All</option>
          <option value="VIRGIN_OPEN" ${ST854.territoryStatus === 'VIRGIN_OPEN' ? 'selected' : ''}>🟢 Open Virgin City</option>
          <option value="EXPANSION_AVAILABLE" ${ST854.territoryStatus === 'EXPANSION_AVAILABLE' ? 'selected' : ''}>🟡 Multi-Zone Expansion</option>
          <option value="RUNNING_OR_EXPANSION" ${ST854.territoryStatus === 'RUNNING_OR_EXPANSION' ? 'selected' : ''}>🟠 Running + Takeover</option>
          <option value="CLOSED_REVIVAL_OPPORTUNITY" ${ST854.territoryStatus === 'CLOSED_REVIVAL_OPPORTUNITY' ? 'selected' : ''}>🔵 Closed Center Revival</option>
        </select>
        <select id="smyk854SortSel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="SMART" ${ST854.sortBy === 'SMART' ? 'selected' : ''}>Sort: 🎯 Smart — My Leads First (default)</option>
          <option value="NEWEST" ${ST854.sortBy === 'NEWEST' ? 'selected' : ''}>Sort: Newly Added / Recently Worked First</option>
          <option value="SMART_PRIORITY" ${ST854.sortBy === 'SMART_PRIORITY' ? 'selected' : ''}>Sort: AI Closing Priority</option>
          <option value="FOLLOWUP_DUE" ${ST854.sortBy === 'FOLLOWUP_DUE' ? 'selected' : ''}>Sort: Follow-Up Due First</option>
          <option value="LATEST_CALLED" ${ST854.sortBy === 'LATEST_CALLED' ? 'selected' : ''}>Sort: Recently Worked</option>
        </select>
        <select id="smyk854DatePresetSel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="ALL" ${ST854.datePreset === 'ALL' ? 'selected' : ''}>Registration Date: All Time</option>
          <option value="ASSIGNED_TODAY" ${ST854.datePreset === 'ASSIGNED_TODAY' ? 'selected' : ''}>⚡ Assigned Today (IST)</option>
          <option value="TODAY" ${ST854.datePreset === 'TODAY' ? 'selected' : ''}>📅 Today (IST)</option>
          <option value="YESTERDAY" ${ST854.datePreset === 'YESTERDAY' ? 'selected' : ''}>📅 Yesterday (IST)</option>
          <option value="LAST_7_DAYS" ${ST854.datePreset === 'LAST_7_DAYS' ? 'selected' : ''}>📅 Last 7 Days</option>
          <option value="LAST_30_DAYS" ${ST854.datePreset === 'LAST_30_DAYS' ? 'selected' : ''}>📅 Last 30 Days</option>
          <option value="THIS_MONTH" ${ST854.datePreset === 'THIS_MONTH' ? 'selected' : ''}>📅 This Month</option>
          <option value="LAST_MONTH" ${ST854.datePreset === 'LAST_MONTH' ? 'selected' : ''}>📅 Last Month</option>
        </select>
        <select id="smyk854DateBySel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="CREATED" ${ST854.dateBy === 'CREATED' ? 'selected' : ''}>Dates: Lead Created</option>
          <option value="ASSIGNED" ${ST854.dateBy === 'ASSIGNED' ? 'selected' : ''}>Dates: Assigned Date</option>
          <option value="FOLLOWUP" ${ST854.dateBy === 'FOLLOWUP' ? 'selected' : ''}>Dates: Follow-Up Date</option>
        </select>
        <input id="smyk854DateFromIn" type="date" class="smyk854-inp" style="width:136px;" title="Registration Date From" value="${esc(ST854.dateFrom)}" onchange="ST854.datePreset='ALL';window.smyk854ApplyFilters()" />
        <input id="smyk854DateToIn" type="date" class="smyk854-inp" style="width:136px;" title="Registration Date To" value="${esc(ST854.dateTo)}" onchange="ST854.datePreset='ALL';window.smyk854ApplyFilters()" />
        ${(ST854.datePreset !== 'ALL' || ST854.dateFrom || ST854.dateTo) ? '<button type="button" class="smyk854-btn" title="Clear Registration Date filter" onclick="window.smyk854ClearDatesV12143()">✕ Clear Dates</button>' : ''}
        <select id="smyk854FuFilterSel" class="smyk854-sel" onchange="window.smyk854ApplyFilters()">
          <option value="ALL" ${ST854.followUpFilter === 'ALL' ? 'selected' : ''}>Follow-Up: All</option>
          <option value="DUE_FOLLOWUP" ${ST854.followUpFilter === 'DUE_FOLLOWUP' ? 'selected' : ''}>⏰ Due Follow-Up (${bc.DUE_FOLLOWUP || 0})</option>
          <option value="NEXT_7_DAYS" ${ST854.followUpFilter === 'NEXT_7_DAYS' ? 'selected' : ''}>📆 Next 7 Days Follow-Up (${bc.NEXT_7_DAYS_FU || 0})</option>
          <option value="TODAY_ONLY" ${ST854.followUpFilter === 'TODAY_ONLY' ? 'selected' : ''}>🔔 Today Follow-Up Only</option>
          <option value="OVERDUE_ONLY" ${ST854.followUpFilter === 'OVERDUE_ONLY' ? 'selected' : ''}>🔴 Overdue Only</option>
        </select>
        <div style="display:flex;gap:5px;">
          <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk854ApplyFilters()">Search</button>
          <button type="button" class="smyk854-btn" onclick="window.smyk854ResetFilters()">Reset</button>
        </div>
      </div>

      ${bulkHtml}

      <div class="smyk854-table-card">
        <table class="smyk854-tbl">
          <thead>
            <tr>
              ${acl.canBulkManage ? '<th style="width:28px;"><input type="checkbox" onchange="window.smyk854ToggleSelectPage(this.checked)" /></th>' : ''}
              <th>Investor &amp; Contact</th>
              <th>Target City &amp; Territory Radar</th>
              <th>Meritto Stage &amp; Details</th>
              <th>Source / Medium / Campaign</th>
              <th>Assigned To &amp; SLA Dates</th>
              <th>Timeline &amp; Working Notes</th>
              <th>Quick Actions</th>
            </tr>
          </thead>
          <tbody>
            ${items.length === 0 ? `<tr><td colspan="${acl.canBulkManage ? 8 : 7}" style="text-align:center;padding:28px;color:#64748b;font-weight:700;">No Franchise B2B leads match current filters. Click Reset or switch Bucket above.</td></tr>` : items.map(ld => {
              const revealed = activeUnmaskedPhone854(ld.leadId);
              const tr = ld.territory || {};
              const checked = ST854.selectedIds.has(ld.leadId) ? 'checked' : '';
              const showRawOwner = ld.merittoRawOwner && ld.merittoRawOwner !== ld.ownerName && !String(ld.ownerName || '').includes(ld.merittoRawOwner);
              return `
                <tr data-lead-row-id="${esc(ld.leadId)}">
                  ${acl.canBulkManage ? `<td><input type="checkbox" ${checked} onchange="window.smyk854ToggleRow('${esc(ld.leadId)}', this.checked)" /></td>` : ''}
                  <td>
                    <div style="font-weight:800;color:#0f172a;cursor:pointer;" onclick="window.openFranchiseLead360V854('${esc(ld.leadId)}')">${esc(ld.investorName)}</div>
                    <div style="font-size:11px;color:#64748b;">
                      ${esc(ld.leadId)}${ld.merittoLeadId ? ` · <span style="color:#1d4ed8;font-weight:700;">MID: ${esc(ld.merittoLeadId)}</span>` : ''} · 📅 ${esc(ld.leadDate || '—')}
                    </div>
                    <div style="margin-top:3px;display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                      ${revealed
                        ? `<a href="tel:+91${esc(revealed)}" class="smyk854-pill" style="background:#dcfce7;color:#166534;text-decoration:none;">📞 +91 ${esc(revealed)} (45s)</a>`
                        : `<span style="font-family:monospace;font-weight:700;color:#334155;">${esc(ld.mobileMasked)}</span>
                           <button type="button" class="smyk854-btn" style="padding:2px 6px;font-size:10.5px;" onclick="window.smyk854RevealPhone('${esc(ld.leadId)}')">📞 Reveal</button>`
                      }
                      <button type="button" class="smyk854-btn" style="padding:2px 6px;font-size:10.5px;background:#eff6ff;color:#1d4ed8;border-color:#93c5fd;" title="Copy 10-digit Lead Phone Number" onclick="window.smyk854CopyLeadPhone('${esc(ld.leadId)}', false)">📋 Copy</button>
                    </div>
                    ${ld.email ? `<div style="font-size:10.8px;color:#2563eb;margin-top:2px;word-break:break-all;">${esc(ld.email)}</div>` : ''}
                  </td>
                  <td>
                    <div style="font-weight:800;color:#0f172a;">📍 ${esc(ld.city)}${ld.state ? `, ${esc(ld.state)}` : ''}</div>
                    ${ld.locality || ld.pinCode ? `<div style="font-size:10.6px;color:#64748b;">${esc([ld.locality, ld.pinCode].filter(Boolean).join(' · '))}</div>` : ''}
                    ${ld.targetBranch ? `<div style="font-size:10.8px;color:#475569;">Target: ${esc(ld.targetBranch)}</div>` : ''}
                    <div style="margin-top:4px;"><span class="smyk854-pill" style="background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;">${esc(tr.badgeLabel || '🟢 Check Territory')}</span></div>
                  </td>
                  <td>
                    <div>
                      <span class="smyk854-pill ${stageClass854(ld.stage)}">${esc(ld.stage)}</span>
                      <span class="smyk854-pill" style="background:#eff6ff;color:#1d4ed8;">AI ${ld.aiScore || 65}</span>
                    </div>
                    ${ld.merittoRawStage && ld.merittoRawStage !== ld.stage ? `<div style="font-size:10.5px;color:#7c3aed;font-weight:700;margin-top:2px;">Meritto: ${esc(ld.merittoRawStage)}</div>` : ''}
                    <div style="font-size:11px;color:#334155;font-weight:700;margin-top:3px;">${esc(ld.subStage || 'Active Qualification')}</div>
                    <div style="font-size:10.8px;color:#64748b;margin-top:2px;">
                      ${esc(ld.franchiseModel || 'UNIT_FOFO')}${ld.budgetSlab ? ` · 💰 ${esc(ld.budgetSlab)}` : ''}${ld.spaceReady ? ` · 🏢 ${esc(ld.spaceReady)}` : ''}
                    </div>
                  </td>
                  <td>
                    <div style="font-weight:700;color:#1e293b;">${esc(ld.source || 'Meritto B2B')}</div>
                    ${ld.secondarySource ? `<div style="font-size:10.6px;color:#0369a1;">2nd: ${esc(ld.secondarySource)}</div>` : ''}
                    ${ld.medium ? `<div style="font-size:10.8px;color:#475569;">${esc(ld.medium)}</div>` : ''}
                    ${ld.campaign ? `<div style="font-size:10.5px;color:#64748b;max-width:165px;overflow:hidden;text-overflow:ellipsis;">${esc(ld.campaign)}</div>` : ''}
                  </td>
                  <td>
                    <div style="font-weight:800;color:${ld.ownerActive ? '#0f172a' : '#b45309'};">${esc(ld.ownerName)}</div>
                    ${showRawOwner ? `<div style="font-size:10.5px;color:#64748b;">Meritto Owner: ${esc(ld.merittoRawOwner)}</div>` : ''}
                    <div style="font-size:10.8px;color:#475569;margin-top:2px;">📞 Last Call: <strong>${esc(ld.lastCalled || '0-Call')}</strong> (${ld.callCount || 0}x)</div>
                    <div style="font-size:10.8px;color:${ld.nextFollowUp ? '#1d4ed8' : '#64748b'};font-weight:700;">⏰ Next FU: ${esc(ld.nextFollowUp || 'Set Date')}</div>
                  </td>
                  <td style="max-width:285px;cursor:pointer;" onclick="window.openFranchiseLead360V854('${esc(ld.leadId)}')">
                    <div style="font-size:11.7px;color:#0f172a;font-weight:600;line-height:1.35;">💬 ${esc((ld.latestComment || ld.notesSummary || '').slice(0, 150))}${(ld.latestComment || ld.notesSummary || '').length > 150 ? '…' : ''}</div>
                    ${(Array.isArray(ld.timelinePreview) && ld.timelinePreview.length > 1) ? `<div style="font-size:10.4px;color:#475569;margin-top:3px;">🕒 ${esc((ld.timelinePreview[0].ts || '').slice(0, 16))} · ${esc(ld.timelinePreview[0].actor || '')}</div>` : ''}
                    <div style="font-size:10.5px;color:#64748b;margin-top:4px;display:flex;gap:5px;flex-wrap:wrap;">
                      <span class="smyk854-pill" style="background:#dbeafe;color:#1e40af;font-weight:800;">📜 ${ld.timelineCount || 1} Touchpoints</span>
                      ${ld.merittoScore ? `<span class="smyk854-pill" style="background:#fef3c7;color:#92400e;">Score ${esc(ld.merittoScore)}</span>` : ''}
                      ${ld.customFieldsCount > 0 ? `<span class="smyk854-pill" style="background:#f3e8ff;color:#6d28d9;">🗂️ +${ld.customFieldsCount} Fields</span>` : ''}
                    </div>
                  </td>
                  <td style="white-space:nowrap;">
                    <div style="display:flex;flex-direction:column;gap:4px;">
                      <div style="display:flex;gap:4px;">
                        <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.openFranchiseLead360V854('${esc(ld.leadId)}')">📜 Timeline &amp; 360°</button>
                        <button type="button" class="smyk854-btn smyk854-wa-row-btn" data-wa-row-btn="1" style="background:#16a34a;color:#ffffff;border-color:#15803d;font-weight:800;display:inline-flex !important;visibility:visible !important;opacity:1 !important;" title="WhatsApp Franchise Prospect (Open in WA Web/App or 10777)" onclick="window.smyk854OpenLeadWaQuickSend('${esc(ld.leadId)}', this)">💬 WA</button>
                      </div>
                      <div style="display:flex;gap:4px;">
                        <button type="button" class="smyk854-btn smyk854-btn-green" title="Share Official 24-Page Booklet" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','BOOKLET')">📘 Booklet</button>
                        <button type="button" class="smyk854-btn" title="Share Partner Review Video" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','PARTNER_VIDEO')">🎬 Video</button>
                        <button type="button" class="smyk854-btn" style="background:#eef2ff;color:#3730a3;border-color:#c7d2fe;font-weight:800;" title="Trigger 1-Click Bolna AI Call from 74138.10777" onclick="window.smyk12138TriggerBolnaAiCall('${esc(ld.leadId)}', this)">🤖 AI Call</button>
                      </div>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:10px 14px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;font-size:12.2px;">
        <div>Showing <strong>${data.showingFrom || 0}–${data.showingTo || 0}</strong> of <strong>${(data.totalMatched || 0).toLocaleString('en-IN')}</strong> Franchise Leads (Page ${data.page} of ${data.totalPages})</div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="smyk854-btn" ${data.page <= 1 ? 'disabled' : ''} onclick="window.smyk854GoPage(${data.page - 1})">← Prev</button>
          <span style="font-weight:800;padding:0 6px;">Page ${data.page} / ${data.totalPages}</span>
          <button type="button" class="smyk854-btn" ${data.page >= data.totalPages ? 'disabled' : ''} onclick="window.smyk854GoPage(${data.page + 1})">Next →</button>
          <select class="smyk854-sel" style="width:auto;" onchange="window.smyk854SetPageSize(this.value)">
            ${[50, 100, 200].map(sz => `<option value="${sz}" ${Number(ST854.pageSize) === sz ? 'selected' : ''}>${sz} / page</option>`).join('')}
          </select>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 2: BDM PRODUCTIVITY, SLA & 1-MAR-2026 INCENTIVE MATRIX
  // --------------------------------------------------------------------------
  function renderScorecardAndIncentiveView854(data) {
    const rows = data.bdmScorecard || [];
    const acl = data.acl || {};
    const handoffs = data.onboardingHandoffQueue || [];

    return `
      <div class="smyk854-card" style="background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15px;">🏆 Franchise BDM Calling, Follow-Up SLA &amp; Monthly Closure Incentive Matrix</h3>
            <div style="font-size:12px;color:#475569;margin-top:2px;">
              Official 1-Mar-2026 Incentive Policy: <strong>1 Deal = ₹7,500</strong> · <strong>2 Deals = ₹22,500</strong> · <strong>3 Deals = ₹37,500</strong> · <strong>4+ Deals = ₹51,000</strong> (Payable on 100% Franchise Fee &amp; Signed Agreement).
            </div>
          </div>
        </div>
        <div style="overflow-x:auto;">
          <table class="smyk854-tbl">
            <thead>
              <tr>
                <th>BDM / Lead Owner</th>
                <th>Status / Role</th>
                <th>Active Bucket</th>
                <th>🔥 Hot</th>
                <th>⭐ Interested</th>
                <th>🆕 0-Call Untouched</th>
                <th>🚨 Overdue FU</th>
                <th>📄 Proposals</th>
                <th>✅ Closures</th>
                <th>💰 Incentive Slab</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map(r => {
                const inc = r.incentiveCalc || {};
                return `
                  <tr>
                    <td><strong>${esc(r.ownerName)}</strong>${r.ownerEmail ? `<div style="font-size:10.5px;color:#64748b;">${esc(r.ownerEmail)}</div>` : ''}</td>
                    <td><span class="smyk854-pill" style="background:${r.isActiveStaff ? '#dcfce7;color:#166534' : '#fef3c7;color:#92400e'};">${r.isActiveStaff ? 'Active Franchise Desk' : 'Former Caller Pool'}</span></td>
                    <td><strong>${r.totalActive}</strong></td>
                    <td style="color:#b91c1c;font-weight:800;">${r.hotCount}</td>
                    <td style="color:#15803d;font-weight:800;">${r.interestedCount}</td>
                    <td style="color:#1d4ed8;font-weight:700;">${r.untouchedCount}</td>
                    <td style="color:${r.overdueFollowUps > 0 ? '#dc2626' : '#64748b'};font-weight:800;">${r.overdueFollowUps}</td>
                    <td>${r.proposalsSent}</td>
                    <td><span class="smyk854-pill smyk854-stg-DealDone">${r.dealsClosed}</span></td>
                    <td>
                      <div style="font-weight:800;color:#047857;">₹${Number(inc.incentiveRs || 0).toLocaleString('en-IN')}</div>
                      <div style="font-size:10.5px;color:#64748b;">${esc(inc.nextMilestoneNote || '')}</div>
                    </td>
                    <td>
                      <div style="display:flex;gap:4px;flex-wrap:wrap;">
                        <button type="button" class="smyk854-btn" onclick="window.smyk854FilterByOwner('${esc(r.ownerName)}')">📂 Open Bucket</button>
                        ${(!r.isActiveStaff && acl.canBulkManage && r.totalActive > 0)
                          ? `<button type="button" class="smyk854-btn smyk854-btn-amber" onclick="window.smyk854RedistributeFormerOwner('${esc(r.ownerName)}')">⚖️ Round-Robin ${r.totalActive}</button>`
                          : ''}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      ${handoffs.length > 0 ? `
        <div class="smyk854-card" style="background:#f0fdf4;border-color:#86efac;">
          <h4 style="margin:0 0 8px;">🚀 Queued Won Leads Ready for Phase-1 Franchise Onboarding (CMD / Dev / Komal Action)</h4>
          ${handoffs.map(h => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid #bbf7d0;font-size:12.2px;">
              <div><strong>${esc(h.branchCode)}</strong> · Partner: ${esc(h.partnerName)} · Token ₹${Number(h.paidAmt || 0).toLocaleString('en-IN')} / Contract ₹${Number(h.totalContracted || 0).toLocaleString('en-IN')} (Submitted by ${esc(h.submittedBy)})</div>
              <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk854ConvertLeadToOnboarding('${esc(h.leadId)}','${esc(h.branchCode)}',${Number(h.totalContracted || 750000)},${Number(h.paidAmt || 100000)})">✅ Activate Phase-1 Deal</button>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 3: 302-CITY TERRITORY RADAR, 4 FRANCHISE MODELS & BATTLECARD
  // --------------------------------------------------------------------------
  function renderTerritoryAndBattlecardView854(tdata) {
    const models = tdata.franchiseModels || [];
    const cities = tdata.cities || [];
    const takeovers = tdata.runningTakeoverQuotes || [];
    const battle = tdata.battlecard || [];
    const faqs = tdata.faqs || [];

    return `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;">
        ${models.map(m => `
          <div class="smyk854-card" style="background:#ffffff;border-top:3px solid #2563eb;">
            <div style="font-weight:900;font-size:13.5px;color:#0f172a;">${esc(m.title)}</div>
            <div style="font-size:12px;color:#1d4ed8;font-weight:800;margin-top:4px;">💰 ${esc(m.investment)}</div>
            <div style="font-size:11.5px;color:#334155;margin-top:4px;">🏢 Space: ${esc(m.spaceSqFt)}</div>
            <div style="font-size:11.5px;color:#334155;">💳 Sharing: ${esc(m.royalty)}</div>
            <div style="font-size:11.5px;color:#047857;font-weight:700;margin-top:4px;">📈 ${esc(m.expectedMonthlyProfit)}</div>
          </div>
        `).join('')}
      </div>

      <div class="smyk854-card" style="background:#ffffff;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h3 style="margin:0;font-size:14.5px;">🗺️ All-India 302-City Territory Capacity &amp; Existing Center Conflict Radar</h3>
          <div style="display:flex;gap:6px;">
            <input id="smyk854CityQ" class="smyk854-inp" style="width:240px;" value="${esc(ST854.territoryQuery)}" placeholder="Search City or State (e.g. Noida, Surat)..." onkeydown="if(event.key==='Enter')window.smyk854SearchTerritory()" />
            <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk854SearchTerritory()">Check City</button>
          </div>
        </div>
        <div style="max-height:290px;overflow-y:auto;">
          <table class="smyk854-tbl">
            <thead><tr><th>City</th><th>State</th><th>Population</th><th>Max Possible</th><th>Active Centers</th><th>Live Territory Verdict</th></tr></thead>
            <tbody>
              ${cities.slice(0, 60).map(c => `
                <tr>
                  <td><strong>${esc(c.city)}</strong></td>
                  <td>${esc(c.state)}</td>
                  <td>${Number(c.population || 0).toLocaleString('en-IN')}</td>
                  <td>${c.possibleBranches}</td>
                  <td><strong>${(c.liveRadar && c.liveRadar.existingActiveCount) || c.existingBranches || 0}</strong></td>
                  <td><span class="smyk854-pill" style="background:#eff6ff;color:#1e3a8a;">${esc((c.liveRadar && c.liveRadar.badgeLabel) || '🟢 Open')}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;">
        <div class="smyk854-card" style="background:#ffffff;">
          <h4 style="margin:0 0 8px;">⚔️ Competitor Fact-Check Battlecard (Samyak vs Other Brands)</h4>
          <div style="max-height:310px;overflow-y:auto;">
            <table class="smyk854-tbl">
              <thead><tr><th>Fact Check</th><th>Samyak IT Solutions (2013)</th><th>Typical Other Brand</th></tr></thead>
              <tbody>
                ${battle.map(b => `<tr><td><strong>${esc(b.checkPoint)}</strong></td><td style="color:#047857;font-weight:700;">${esc(b.samyakFact)}</td><td style="color:#64748b;">${esc(b.competitorReality)}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="smyk854-card" style="background:#ffffff;">
          <h4 style="margin:0 0 8px;">💬 Official Investor Objection Rebuttals &amp; 24 Running Takeover Quotes</h4>
          <div style="max-height:310px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
            ${faqs.map((f, idx) => `
              <div style="padding:7px 9px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;font-size:11.8px;">
                <div style="font-weight:800;color:#0f172a;">Q${idx + 1}. ${esc(f.q)}</div>
                <div style="color:#334155;margin-top:2px;">→ ${esc(f.a)}</div>
              </div>
            `).join('')}
            <div style="padding:8px;background:#eff6ff;border-radius:8px;font-size:11.5px;">
              <strong>🏢 24 Running-Branch Takeover Quotes (Without Infra):</strong>
              ${takeovers.map(t => `<div style="display:flex;justify-content:space-between;margin-top:3px;"><span>${esc(t.branch)}</span><strong>₹${(Number(t.feeWithoutInfraRs || 0) / 100000).toFixed(0)} Lacs</strong></div>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // VIEW 4: v8.5.5 1-TO-1 MERITTO MAPPER (.XLSX / .ZIP / .CSV) + TIMELINE STITCHER
  // --------------------------------------------------------------------------
  function renderMerittoCutoverAndImportView854(data) {
    const sync = data.merittoB2bSyncStatus || {};
    const acl = data.acl || {};
    const wh = sync.webhooks || {};

    let tabBody = '';
    if (ST854.syncTab === 'STEP2_TIMELINE') {
      tabBody = renderStep2TimelineStitcher855();
    } else if (ST854.syncTab === 'STEP3_API_WEBHOOKS') {
      tabBody = renderStep3ApiAndWebhooks855(sync, acl, wh);
    } else {
      tabBody = renderStep1LeadsVisualMapper855(sync);
    }

    return `
      <div class="smyk854-card" style="background:linear-gradient(135deg,#f8fafc 0%,#eff6ff 100%);border-color:#93c5fd;">
        <div style="font-weight:900;font-size:13.8px;color:#0f172a;">📋 Exact 2-Export Meritto B2B Checklist (Before Tomorrow's ${esc(sync.contractExpiryDate || '2026-12-09')} Contract Expiry)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;margin-top:8px;font-size:11.9px;color:#1e293b;">
          <div style="background:#ffffff;padding:9px 12px;border-radius:10px;border:1px solid #bfdbfe;">
            <strong style="color:#1d4ed8;">1️⃣ Export All Lead Details (For Step 1 Below):</strong>
            <div style="margin-top:3px;">Log into separate <strong>${esc(sync.entityName || 'Samyak IT Solutions Pvt Ltd (B2B)')}</strong> Meritto → <strong>Leads → Lead Manager</strong> → filter Date = <em>All Time</em> → Select All → <strong>Export → Select "All Columns / All Custom Fields"</strong>. Upload the downloaded <code>.xlsx</code>, <code>.zip</code>, or <code>.csv</code> directly in <strong>Step 1</strong>!</div>
          </div>
          <div style="background:#ffffff;padding:9px 12px;border-radius:10px;border:1px solid #86efac;">
            <strong style="color:#15803d;">2️⃣ Export Full Follow-Up &amp; Telephony Timeline (For Step 2 Below):</strong>
            <div style="margin-top:3px;">In Meritto → <strong>Reports / Campaign &amp; Logs → Follow-Up &amp; Notes Report</strong> (and <strong>Telephony → Call Logs → Export</strong>). Upload those multi-row <code>.xlsx</code> / <code>.zip</code> / <code>.csv</code> files in <strong>Step 2</strong> to stitch every historical remark, timestamp &amp; <code>.mp3</code> call recording into each lead's 360° Timeline!</div>
          </div>
        </div>
      </div>

      <div class="smyk854-subtabs">
        <button type="button" class="smyk854-subtab-btn ${ST854.syncTab === 'STEP1_LEADS' ? 'active' : ''}" onclick="window.smyk854SetSyncTab('STEP1_LEADS')">🗂️ Step 1: Map &amp; Import All Meritto Lead Details (.XLSX / .ZIP / .CSV)</button>
        <button type="button" class="smyk854-subtab-btn ${ST854.syncTab === 'STEP2_TIMELINE' ? 'active' : ''}" onclick="window.smyk854SetSyncTab('STEP2_TIMELINE')">📜 Step 2: Stitch Full Meritto Timeline (Follow-Ups / Notes / Call Logs)</button>
        <button type="button" class="smyk854-subtab-btn ${ST854.syncTab === 'STEP3_API_WEBHOOKS' ? 'active' : ''}" onclick="window.smyk854SetSyncTab('STEP3_API_WEBHOOKS')">🔌 Step 3: Live Meritto B2B API Puller, Webhooks &amp; Full Vault Backup</button>
      </div>

      ${tabBody}
    `;
  }

  function renderStep1LeadsVisualMapper855(sync) {
    const wiz = ST854.leadsUpload;
    const pv = wiz.preview;

    let mapperHtml = '';
    if (pv && pv.ok) {
      const staffOpts = pv.portalStaffOptions || [];
      const stgOpts = pv.portalStageOptions || [];
      const fieldOpts = pv.targetFieldCatalog || [];

      mapperHtml = `
        <div class="smyk854-card" style="background:#ffffff;border:2px solid #2563eb;margin-top:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;">
            <div>
              <div style="font-size:14.5px;font-weight:900;color:#0f172a;">
                ✅ Parsed ${Number(pv.totalRows || 0).toLocaleString('en-IN')} Meritto Lead Rows &amp; ${(pv.columns || []).length} Columns
                ${wiz.fileName ? `<span class="smyk854-pill" style="background:#dbeafe;color:#1e40af;margin-left:6px;">${esc(wiz.fileName)}</span>` : ''}
              </div>
              <div style="font-size:11.8px;color:#047857;font-weight:700;margin-top:2px;">
                Zero Data Loss Active: Every unmapped or custom Meritto column defaults to "Keep in Meritto Custom Fields (100% Preserved in 360°)"!
          ${pv.detectedMultiRowTimeline ? `<div style="margin-top:8px;padding:8px 10px;background:#dcfce7;border:1px solid #16a34a;border-radius:8px;color:#14532d;font-weight:800;">📜 Multi-Row Follow-Up / Activity / Call-Log File Detected! <button type="button" class="smyk854-btn smyk854-btn-green" style="margin-left:8px;" onclick="window.smyk930MoveFileToStep2Timeline()">Switch &amp; Stitch in Step 2 Timeline →</button></div>` : ''}
              </div>
            </div>
            ${(pv.sheets && pv.sheets.length > 1) ? `
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-size:11.8px;font-weight:800;">Workbook Sheet / File:</span>
                <select class="smyk854-sel" style="width:auto;min-width:190px;" onchange="window.smyk854ChangeUploadSheet('LEADS', this.value)">
                  ${pv.sheets.map(sh => `<option value="${esc(sh)}" ${pv.activeSheet === sh ? 'selected' : ''}>${esc(sh)}</option>`).join('')}
                </select>
              </div>
            ` : ''}
          </div>

          <!-- 1. ASSIGNED TO (MERITTO OWNER -> SAMYAK PORTAL STAFF) + SOURCE & STAGE MAPPERS -->
          <div class="smyk854-mapper-grid" style="margin-top:12px;">
            <div class="smyk854-card" style="background:#f8fafc;">
              <div style="font-weight:900;font-size:13px;color:#0f172a;margin-bottom:4px;">👤 1. Map Meritto "Assigned To / Lead Owner" → Portal Staff</div>
              <div style="font-size:11.3px;color:#475569;margin-bottom:8px;">Original Meritto owner name is ALSO preserved verbatim on every lead!</div>
              ${(pv.distinctOwners || []).length === 0
                ? `<div style="font-size:11.8px;color:#64748b;">No Assigned Owner column detected yet — select "Assigned To / Lead Owner" in the Column table below if named differently.</div>`
                : `<div style="max-height:250px;overflow-y:auto;">
                    <table class="smyk854-tbl">
                      <thead><tr><th>Meritto Assigned To</th><th>Leads</th><th>Map To Portal Staff</th></tr></thead>
                      <tbody>
                        ${(pv.distinctOwners || []).map((o, idx) => {
                          const curVal = wiz.ownerValueMap[o.rawOwner] || o.suggestedPortalOwner || 'KEEP_AS_IN_MERITTO';
                          return `
                            <tr>
                              <td><strong>${esc(o.rawOwner)}</strong></td>
                              <td><span class="smyk854-pill" style="background:#e2e8f0;color:#0f172a;">${o.count}</span></td>
                              <td>
                                <select class="smyk854-sel" data-raw-owner="${esc(o.rawOwner)}" onchange="window.smyk854UpdateOwnerMap(this.getAttribute('data-raw-owner'), this.value)">
                                  ${staffOpts.map(opt => `<option value="${esc(opt.value)}" ${curVal === opt.value ? 'selected' : ''}>${esc(opt.label)}</option>`).join('')}
                                </select>
                              </td>
                            </tr>
                          `;
                        }).join('')}
                      </tbody>
                    </table>
                  </div>`
              }
            </div>

            <div class="smyk854-card" style="background:#f8fafc;">
              <div style="font-weight:900;font-size:13px;color:#0f172a;margin-bottom:4px;">📣 2. Map Meritto "Source" &amp; "Lead Stage" (100% Verbatim Default)</div>
              <div style="font-size:11.3px;color:#475569;margin-bottom:8px;">Every Meritto Source is kept identically as in Meritto unless you edit/merge it here.</div>
              <div style="max-height:250px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;">
                ${(pv.distinctSources || []).length > 0 ? `
                  <table class="smyk854-tbl">
                    <thead><tr><th>Meritto Source</th><th>Leads</th><th>Portal Source Label (Editable)</th></tr></thead>
                    <tbody>
                      ${(pv.distinctSources || []).map(s => {
                        const curSrc = wiz.sourceValueMap[s.rawSource] !== undefined ? wiz.sourceValueMap[s.rawSource] : s.mappedSource;
                        return `
                          <tr>
                            <td><strong>${esc(s.rawSource)}</strong></td>
                            <td>${s.count}</td>
                            <td><input class="smyk854-inp" value="${esc(curSrc)}" data-raw-src="${esc(s.rawSource)}" oninput="window.smyk854UpdateSourceMap(this.getAttribute('data-raw-src'), this.value)" /></td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                ` : ''}

                ${(pv.distinctStages || []).length > 0 ? `
                  <table class="smyk854-tbl">
                    <thead><tr><th>Meritto Stage</th><th>Leads</th><th>Portal Pipeline Stage</th></tr></thead>
                    <tbody>
                      ${(pv.distinctStages || []).map(st => {
                        const curStg = wiz.stageValueMap[st.rawStage] || st.mappedPortalStage || 'Untouched';
                        return `
                          <tr>
                            <td><strong>${esc(st.rawStage)}</strong></td>
                            <td>${st.count}</td>
                            <td>
                              <select class="smyk854-sel" data-raw-stg="${esc(st.rawStage)}" onchange="window.smyk854UpdateStageMap(this.getAttribute('data-raw-stg'), this.value)">
                                ${stgOpts.map(opt => `<option value="${esc(opt)}" ${curStg === opt ? 'selected' : ''}>${esc(opt)}</option>`).join('')}
                              </select>
                            </td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                ` : ''}
              </div>
            </div>
          </div>

          <!-- 2. SMART USEFUL-ONLY COLUMN-BY-COLUMN MERITTO DETAIL MAPPER (v8.5.6) -->
          ${(() => {
            const csum = pv.columnSummary || {};
            const allCols = pv.columns || [];
            const visibleCols = wiz.showUsefulColumnsOnly
              ? allCols.filter(c => {
                  const tgt = wiz.columnMap[c.headerName] || c.suggestedTarget || 'CUSTOM_MERITTO_FIELD';
                  return tgt !== 'IGNORE_COLUMN';
                })
              : allCols;
            return `
          <div style="margin-top:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
              <div style="font-weight:900;font-size:13px;color:#0f172a;">
                🧬 3. Smart Useful-Only Meritto Column Mapper (Showing ${visibleCols.length} of ${allCols.length} Columns)
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                <span class="smyk854-pill" style="background:#dbeafe;color:#1e40af;">✅ ${csum.usefulMappedCount || 0} Core Mapped</span>
                <span class="smyk854-pill" style="background:#f3e8ff;color:#6d28d9;">🗂️ ${csum.customPopulatedCount || 0} Populated Custom</span>
                <span class="smyk854-pill" style="background:#f1f5f9;color:#475569;">🚫 ${csum.emptyAutoSkippedCount || 0} Empty (0-Row) Auto-Skipped</span>
                <span class="smyk854-pill" style="background:#fef3c7;color:#92400e;">🧹 ${csum.noiseAutoSkippedCount || 0} Ad-ID / B2C Noise Auto-Skipped</span>
                <label style="font-size:11.6px;font-weight:800;color:#1d4ed8;display:flex;align-items:center;gap:5px;cursor:pointer;margin-left:4px;">
                  <input type="checkbox" ${wiz.showUsefulColumnsOnly ? 'checked' : ''} onchange="window.smyk854ToggleUsefulColsOnly(this.checked)" />
                  ✨ Show Useful Populated Columns Only
                </label>
              </div>
            </div>
            <div style="max-height:330px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:10px;">
              <table class="smyk854-tbl">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Meritto Export Column Header</th>
                    <th>Filled Rows</th>
                    <th>Sample Values from Your File</th>
                    <th>Target Portal Field (Empty &amp; Ad-ID Noise Auto-Skipped)</th>
                  </tr>
                </thead>
                <tbody>
                  ${visibleCols.map((col, idx) => {
                    const curTgt = wiz.columnMap[col.headerName] || col.suggestedTarget || 'CUSTOM_MERITTO_FIELD';
                    const skipBadge = col.autoSkipReason === 'EMPTY_COLUMN'
                      ? '<span class="smyk854-pill" style="background:#f1f5f9;color:#64748b;margin-left:4px;">0% Empty</span>'
                      : (col.autoSkipReason === 'LOW_VALUE_TECH_OR_B2C_NOISE' ? '<span class="smyk854-pill" style="background:#fef3c7;color:#92400e;margin-left:4px;">Ad/B2C Noise</span>' : '');
                    return `
                      <tr style="${curTgt === 'IGNORE_COLUMN' ? 'opacity:0.65;background:#f8fafc;' : ''}">
                        <td style="color:#64748b;font-weight:700;">${col.index + 1}</td>
                        <td><strong>${esc(col.headerName)}</strong>${skipBadge}</td>
                        <td>${Number(col.nonEmptyCount || 0).toLocaleString('en-IN')} <span style="font-size:10.5px;color:#64748b;">(${col.fillPct || 0}%)</span></td>
                        <td style="font-size:11.2px;color:#475569;max-width:260px;">${esc((col.sampleValues || []).join(' · ') || '—')}</td>
                        <td>
                          <select class="smyk854-sel" style="border-color:${curTgt === 'CUSTOM_MERITTO_FIELD' ? '#a855f7' : (curTgt === 'IGNORE_COLUMN' ? '#cbd5e1' : '#2563eb')};" data-col-hdr="${esc(col.headerName)}" onchange="window.smyk854UpdateColumnMap('LEADS', this.getAttribute('data-col-hdr'), this.value)">
                            ${fieldOpts.map(fo => `<option value="${esc(fo.key)}" ${curTgt === fo.key ? 'selected' : ''}>${esc(fo.label)}</option>`).join('')}
                          </select>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>`;
          })()}

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;padding-top:10px;border-top:1px solid #e2e8f0;">
            <div style="display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;">
              <div style="display:flex;gap:14px;flex-wrap:wrap;">
                <label style="display:flex;align-items:center;gap:6px;">
                  <input type="checkbox" ${wiz.saveMappingsAsDefault ? 'checked' : ''} onchange="window.smyk854ToggleWizFlag('saveMappingsAsDefault', this.checked)" />
                  Save these Source, Assigned-To &amp; Column mappings as default
                </label>
                <label style="display:flex;align-items:center;gap:6px;">
                  <input type="checkbox" ${wiz.autoRoundRobinUnassigned ? 'checked' : ''} onchange="window.smyk854ToggleWizFlag('autoRoundRobinUnassigned', this.checked)" />
                  Auto Round-Robin blank/unassigned rows across active BDMs
                </label>
              </div>
              <label style="display:flex;align-items:center;gap:6px;color:#047857;">
                <input type="checkbox" ${wiz.onlyUsefulRows ? 'checked' : ''} onchange="window.smyk854ToggleWizFlag('onlyUsefulRows', this.checked)" />
                🎯 Import Only Leads With Real Data/Activity (Remarks, Follow-Ups, Calls, Meetings, Space or Non-Untouched Stage — ~${Number(pv.usefulRowsEstimate || 0).toLocaleString('en-IN')} of ${Number(pv.totalRows || 0).toLocaleString('en-IN')} rows)
              </label>
            </div>
            <button type="button" class="smyk854-btn smyk854-btn-green" style="padding:9px 16px;font-size:13px;" onclick="window.smyk854CommitMappedLeadsImport()">
              🚀 Commit Mapped Meritto Leads (${Number(wiz.onlyUsefulRows ? (pv.usefulRowsEstimate || pv.totalRows || 0) : (pv.totalRows || 0)).toLocaleString('en-IN')} Rows) + Timeline
            </button>
          </div>
        </div>
      `;
    }

    return `
      <div class="smyk854-card" style="background:#ffffff;">
        <h3 style="margin:0 0 6px;font-size:15px;">🗂️ Step 1: Upload Meritto B2B Leads Export (.XLSX Excel · .ZIP Meritto Bundle · .CSV · .TSV)</h3>
        <div style="font-size:12.1px;color:#334155;margin-bottom:10px;">
          Upload your raw Meritto export directly — no Excel-to-CSV conversion needed! Click <strong>Preview &amp; Map Every Detail</strong> to verify or customize <strong>Assigned To</strong>, <strong>Source</strong>, <strong>Lead Stage</strong>, and all <strong>Custom Meritto Form Fields</strong> before importing.
        </div>

        <div class="smyk854-dropzone" onclick="document.getElementById('smyk854LeadsFileIn').click()">
          <div style="font-size:14px;font-weight:900;color:#1d4ed8;">
            📂 ${wiz.fileName ? `Selected: ${esc(wiz.fileName)} (Click to choose another file)` : 'Click to Select Meritto Leads Export (.XLSX, .ZIP, .CSV, .TSV)'}
          </div>
          <div style="font-size:11.6px;color:#475569;margin-top:4px;">
            Supports native Multi-Tab Excel <code>.xlsx</code>, Meritto emailed <code>.zip</code>, <code>.csv</code>, &amp; <code>.tsv</code> (1 to 25,000 rows) · 10-Digit Mobile &amp; Meritto Lead ID Deduplication
          </div>
          <input id="smyk854LeadsFileIn" type="file" accept=".xlsx,.zip,.csv,.tsv,.txt" style="display:none;" onchange="window.smyk854HandleMerittoFile(this, 'LEADS')" />
        </div>

        <div style="margin-top:10px;">
          <textarea id="smyk854CsvPasteBox" class="smyk854-inp" rows="3" oninput="window.smyk854SyncPasteText('LEADS', this.value)" placeholder="Or paste copied Excel / CSV rows directly here (including Meritto header row: Lead ID, Name, Mobile, Primary Traffic Source, Lead Owner, Lead Stage, City, Budget, Notes, Custom Fields...)">${esc(wiz.csvText || '')}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:8px;">
            <div style="font-size:11.6px;color:#475569;">
              Saved Mapping Memory: <strong>Active</strong> (remembers your Owner, Source &amp; Custom Field choices in PostgreSQL)
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="smyk854-btn smyk854-btn-primary" style="padding:7px 13px;" onclick="window.smyk854RunPreviewMapper('LEADS')">🔍 Preview &amp; Map Columns, Source &amp; Assigned To</button>
              <button type="button" class="smyk854-btn" style="padding:7px 12px;" onclick="window.smyk854CommitMappedLeadsImport()">⚡ Quick Direct Import (Auto-Map)</button>
            </div>
          </div>
          ${wiz.lastCommitResult ? `
            <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:#f0fdf4;border:1px solid #86efac;font-size:12.3px;font-weight:800;color:#166534;">
              ✅ ${esc(wiz.lastCommitResult)} — Want to attach historical multi-row Follow-Ups, Notes &amp; Call Recordings too? Click <button type="button" class="smyk854-btn smyk854-btn-primary" style="margin-left:6px;" onclick="window.smyk854SetSyncTab('STEP2_TIMELINE')">📜 Go to Step 2: Stitch Full Timeline →</button>
            </div>
          ` : ''}
        </div>

        ${mapperHtml}
      </div>
    `;
  }

  function renderStep2TimelineStitcher855() {
    const wiz = ST854.timelineUpload;
    const pv = wiz.preview;
    const fieldOpts = (pv && pv.targetFieldCatalog) || [];

    let previewHtml = '';
    if (pv && pv.ok) {
      previewHtml = `
        <div class="smyk854-card" style="background:#ffffff;border:2px solid #059669;margin-top:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
            <div>
              <strong style="font-size:14px;color:#0f172a;">📜 Parsed ${Number(pv.totalRows || 0).toLocaleString('en-IN')} Historical Timeline / Follow-Up / Call Log Rows</strong>
              <div style="font-size:11.6px;color:#047857;font-weight:700;">Matches leads automatically by Meritto Lead ID OR 10-Digit Mobile, deduplicates &amp; sorts newest-to-oldest!</div>
            </div>
            ${(pv.sheets && pv.sheets.length > 1) ? `
              <div style="display:flex;align-items:center;gap:6px;">
                <span style="font-size:11.8px;font-weight:800;">Sheet / File:</span>
                <select class="smyk854-sel" style="width:auto;min-width:190px;" onchange="window.smyk854ChangeUploadSheet('TIMELINE', this.value)">
                  ${pv.sheets.map(sh => `<option value="${esc(sh)}" ${pv.activeSheet === sh ? 'selected' : ''}>${esc(sh)}</option>`).join('')}
                </select>
              </div>
            ` : ''}
          </div>

          <div style="max-height:300px;overflow-y:auto;margin-top:10px;border:1px solid #e2e8f0;border-radius:10px;">
            <table class="smyk854-tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Timeline / Call Log Column Header</th>
                  <th>Filled Rows</th>
                  <th>Sample Values</th>
                  <th>Map To 360° Timeline Attribute</th>
                </tr>
              </thead>
              <tbody>
                ${(pv.columns || []).map((col, idx) => {
                  const curTgt = wiz.columnMap[col.headerName] || col.suggestedTarget || 'CUSTOM_MERITTO_FIELD';
                  return `
                    <tr>
                      <td>${idx + 1}</td>
                      <td><strong>${esc(col.headerName)}</strong></td>
                      <td>${Number(col.nonEmptyCount || 0).toLocaleString('en-IN')}</td>
                      <td style="font-size:11.2px;color:#475569;max-width:260px;">${esc((col.sampleValues || []).join(' · ') || '—')}</td>
                      <td>
                        <select class="smyk854-sel" data-col-hdr="${esc(col.headerName)}" onchange="window.smyk854UpdateColumnMap('TIMELINE', this.getAttribute('data-col-hdr'), this.value)">
                          ${fieldOpts.map(fo => `<option value="${esc(fo.key)}" ${curTgt === fo.key ? 'selected' : ''}>${esc(fo.label)}</option>`).join('')}
                        </select>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;">
            <label style="font-size:12px;font-weight:700;display:flex;align-items:center;gap:6px;">
              <input type="checkbox" ${wiz.createStubIfMissing ? 'checked' : ''} onchange="window.smyk854ToggleTimelineStub(this.checked)" />
              Create lead record automatically if an activity row's 10-digit mobile is not yet in the vault
            </label>
            <button type="button" class="smyk854-btn smyk854-btn-green" style="padding:9px 16px;font-size:13px;" onclick="window.smyk854CommitTimelineImport()">
              📜 Stitch ${Number(pv.totalRows || 0).toLocaleString('en-IN')} Timeline Events &amp; Call Logs Into Leads Now
            </button>
          </div>
        </div>
      `;
    }

    return `
      <div class="smyk854-card" style="background:#ffffff;">
        <h3 style="margin:0 0 6px;font-size:15px;">📜 Step 2: Upload Multi-Row Meritto Timeline (Follow-Up Report · Activity Notes · Telephony Call Logs)</h3>
        <div style="font-size:12.1px;color:#334155;margin-bottom:10px;">
          Upload as many Meritto activity exports as you have (Follow-Up History <code>.xlsx</code>/<code>.csv</code>, Lead Notes Report, Inbound/Outbound Telephony Call Logs with <code>.mp3</code> recording URLs). Every row is matched by <strong>Meritto Lead ID</strong> or <strong>10-Digit Mobile</strong>, deduplicated, and sorted into the investor's chronological <strong>360° Timeline</strong>!
        </div>

        <div class="smyk854-dropzone" style="border-color:#059669;background:#f0fdf4;" onclick="document.getElementById('smyk854TimelineFileIn').click()">
          <div style="font-size:14px;font-weight:900;color:#047857;">
            📂 ${wiz.fileName ? `Selected Timeline File: ${esc(wiz.fileName)} (Click to upload another)` : 'Click to Select Meritto Follow-Up / Notes / Telephony Call Logs (.XLSX, .ZIP, .CSV, .TSV)'}
          </div>
          <div style="font-size:11.6px;color:#334155;margin-top:4px;">
            Captures exact Meritto Timestamp, Counselor/Agent Name, Stage Disposition, Next Follow-Up Date, Talktime Duration &amp; Playable Audio Recording URL
          </div>
          <input id="smyk854TimelineFileIn" type="file" accept=".xlsx,.zip,.csv,.tsv,.txt" style="display:none;" onchange="window.smyk854HandleMerittoFile(this, 'TIMELINE')" />
        </div>

        <div style="margin-top:10px;">
          <textarea id="smyk854TimelinePasteBox" class="smyk854-inp" rows="3" oninput="window.smyk854SyncPasteText('TIMELINE', this.value)" placeholder="Or paste multi-row Follow-Up / Call Log Excel rows here (including header row: Lead ID, Mobile, Activity Date, Activity Type, Followup By, Stage, Duration, Recording URL, Remark)...">${esc(wiz.csvText || '')}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:8px;">
            <button type="button" class="smyk854-btn smyk854-btn-primary" style="padding:7px 13px;" onclick="window.smyk854RunPreviewMapper('TIMELINE')">🔍 Preview &amp; Map Timeline Columns</button>
            <button type="button" class="smyk854-btn smyk854-btn-green" style="padding:7px 13px;" onclick="window.smyk854CommitTimelineImport()">📜 Stitch Directly Into 360° Timelines</button>
          </div>
          ${wiz.lastCommitResult ? `
            <div style="margin-top:10px;padding:10px 12px;border-radius:10px;background:#eff6ff;border:1px solid #93c5fd;font-size:12.3px;font-weight:800;color:#1e3a8a;">
              ✅ ${esc(wiz.lastCommitResult)}
            </div>
          ` : ''}
        </div>

        ${previewHtml}
      </div>
    `;
  }

  function renderStep3ApiAndWebhooks855(sync, acl, wh) {
    return `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;">
        <div class="smyk854-card" style="background:#ffffff;">
          <h4 style="margin:0 0 6px;">🔌 Separate Meritto B2B REST API Puller (Leads + Custom Fields + Telephony Call Logs)</h4>
          <div style="font-size:11.8px;color:#475569;margin-bottom:8px;">
            Last Sync: <strong>${esc(sync.lastSyncIst || '—')}</strong><br/>
            Status: ${esc(sync.lastSyncSummary || 'Ready')}
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;">
            <input id="smyk854ApiSubdomain" class="smyk854-inp" value="${esc(sync.merittoSubdomain || '')}" placeholder="Optional B2B Meritto Subdomain (e.g. b2b.in8.nopaperforms.io)" />
            <input id="smyk854ApiAccessKey" class="smyk854-inp" placeholder="${sync.hasApiKeys ? 'Saved: ' + esc(sync.maskedAccessKey) + ' (Enter new to replace)' : 'Meritto B2B Access Key (Settings -> API)'}" />
            <input id="smyk854ApiSecretKey" type="password" class="smyk854-inp" placeholder="Meritto B2B Secret Key" />
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk854RunApiPull(false)">⚡ Pull Live B2B Leads + Telephony Call Logs</button>
              <button type="button" class="smyk854-btn" onclick="window.smyk854RunApiPull(true)">💾 Save Config Only</button>
            </div>
          </div>
        </div>

        <div class="smyk854-card" style="background:#ffffff;">
          <h4 style="margin:0 0 6px;">📡 Direct Live Webhooks (Preserves 100% of Payload Fields &amp; Saved Mappings)</h4>
          <div style="font-size:11.6px;color:#334155;display:flex;flex-direction:column;gap:8px;">
            <div>
              <strong>1. Direct Franchise Ads / Website / MyOperator 74138.50777 Webhook (POST JSON):</strong>
              <input class="smyk854-inp" style="margin-top:3px;font-family:monospace;font-size:11px;" readonly value="${esc(wh.directAdsAndIvrUrl || '')}" onclick="this.select()" />
            </div>
            <div>
              <strong>2. Meritto B2B Live Coexistence Webhook (POST JSON):</strong>
              <input class="smyk854-inp" style="margin-top:3px;font-family:monospace;font-size:11px;" readonly value="${esc(wh.merittoB2bLiveUrl || '')}" onclick="this.select()" />
            </div>
            <div style="padding-top:4px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <span style="color:#64748b;">Cold FA Data Nurturing Vault Indexed: <strong>45,674</strong> records</span>
              ${acl.canExportCsv
                ? `<a class="smyk854-btn smyk854-btn-green" href="/api/v854/franchise-leads/export.csv?${buildAuthQs854()}" target="_blank">⬇️ Export Full Vault + Custom Meritto Fields CSV</a>`
                : `<span class="smyk854-pill" style="background:#f1f5f9;color:#64748b;">🔒 Bulk CSV Export Locked (CMD/Girish/Monika Only)</span>`
              }
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 360° INVESTOR DRAWER WITH COMPLETE MERITTO DETAILS & AUDIO-ENABLED TIMELINE
  // --------------------------------------------------------------------------
  window.openFranchiseLead360V854 = async function (leadId, keepTimelineFilter) {
    const res = await apiGet854(`/api/v854/franchise-leads/${encodeURIComponent(leadId)}/360`);
    if (!res || !res.ok) {
      notify854((res && res.error) || 'Could not load Franchise Lead 360° profile.', true);
      return;
    }
    if (!keepTimelineFilter) {
      ST854.drawerTimelineFilter = 'ALL';
      ST854.drawerTab = 'TIMELINE'; // Always open Timeline & Comment History ABOVE THE FOLD first!
      ST854.drawerShowEditContact = false;
      ST854.drawerShowPasteTimeline = false;
    }
    ST854.activeDrawerLeadRes = res;
    renderDrawerFromCachedRes855();
  };

  window.smyk854SetDrawerTab = function (tabId) {
    ST854.drawerTab = tabId;
    renderDrawerFromCachedRes855();
  };

  window.smyk930ToggleEditContact = function () {
    ST854.drawerShowEditContact = !ST854.drawerShowEditContact;
    renderDrawerFromCachedRes855();
  };

  window.smyk12138TriggerBolnaAiCall = async function (leadId, btnEl) {
    if (!leadId) return;
    if (btnEl) { btnEl.disabled = true; btnEl.dataset.origTxt = btnEl.textContent; btnEl.textContent = '⏳ Calling...'; }
    try {
      const r = await apiPost854('/api/v12138/bolna/call-lead', { leadId });
      if (r && r.ok) {
        notify854('🤖 ' + (r.summary || ('Bolna AI call logged (' + (r.status || 'OK') + ')')));
        if (ST854.activeDrawerLeadRes && ST854.activeDrawerLeadRes.lead && ST854.activeDrawerLeadRes.lead.leadId === leadId) {
          await window.openFranchiseLead360V854(leadId, true);
        }
      } else {
        notify854((r && r.error) || 'Bolna AI call blocked or failed.', true);
      }
    } catch (err) {
      notify854('Bolna AI call error: ' + (err && err.message ? err.message : err), true);
    } finally {
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = btnEl.dataset.origTxt || '🤖 AI Call'; }
    }
  };

  window.smyk9995SyncSingleLeadMerittoLive = async function (leadId) {
    if (!leadId) return;
    notify854('Syncing live timeline & custom fields directly from Meritto API...');
    try {
      const r = await apiPost854('/api/v854/franchise-leads/' + encodeURIComponent(leadId) + '/sync-meritto-live', {});
      if (r && r.ok) {
        notify854('Live Meritto timeline synced (' + (r.totalTimelineCount || 0) + ' touchpoints, +' + (r.addedEvents || 0) + ' new)!');
        await window.openFranchiseLead360V854(leadId, true);
      } else {
        notify854((r && r.error) || 'Could not sync live Meritto timeline.', true);
      }
    } catch (err) {
      notify854('Live Meritto sync error: ' + (err && err.message ? err.message : err), true);
    }
  };

  window.smyk930TogglePasteTimeline = function () {
    ST854.drawerShowPasteTimeline = !ST854.drawerShowPasteTimeline;
    renderDrawerFromCachedRes855();
  };

  function renderDrawerFromCachedRes855() {
    const res = ST854.activeDrawerLeadRes;
    if (!res || !res.lead) return;
    const ld = res.lead;
    const tf = res.territoryFull || {};
    const revealed = activeUnmaskedPhone854(ld.leadId);
    const activeTeam = (ST854.lastData && ST854.lastData.facets && ST854.lastData.facets.activeTeam) || [];
    const subStages = (ST854.lastData && ST854.lastData.facets && ST854.lastData.facets.subStages) || [];
    const waTemplates = res.waTemplates || (ST854.lastData && ST854.lastData.waTemplates) || [];
    const canonicalSources = res.canonicalSources || ['FA', 'FSE', 'RE', 'Offline: Investor self', 'FI Expo', 'FB Ads', 'Google Search', 'Samyak Website', 'IVR Inbound'];

    const customEntries = Object.entries(ld.customFields || {}).filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '');
    const coreMerittoFacts = [
      ['Meritto Lead ID', ld.merittoLeadId || '—'],
      ['Registration Date', ld.leadDate || '—'],
      ['Primary Source', ld.source || '—'],
      ['Original Meritto Source', ld.merittoRawSource && ld.merittoRawSource !== ld.source ? ld.merittoRawSource : (ld.source || '—')],
      ['Secondary / Tertiary Source', [ld.secondarySource, ld.tertiarySource].filter(Boolean).join(' / ') || '—'],
      ['Medium & Campaign', [ld.medium, ld.campaign].filter(Boolean).join(' · ') || '—'],
      ['Portal Assigned To', ld.ownerName || 'Unassigned'],
      ['Original Meritto Assigned To', ld.merittoRawOwner || ld.ownerName || '—'],
      ['Counselled / Created By', [ld.counselledBy, ld.createdBy].filter(Boolean).join(' / ') || '—'],
      ['Meritto Raw Stage & Score', [ld.merittoRawStage || ld.stage, ld.merittoScore ? `Score: ${ld.merittoScore}` : ''].filter(Boolean).join(' · ')],
      ['Verification & Follow-Up Status', [ld.verificationStatus || 'Unverified', ld.followUpStatus].filter(Boolean).join(' · ')],
      ['Calls (Total / Out / In)', `${ld.callCount || 0} Total (${ld.outboundCalls || 0} Out · ${ld.inboundCalls || 0} In)`],
      ['Occupation / Background', ld.occupation || '—'],
      ['Start Timeline (How Soon)', ld.howSoon || '—'],
      ['Locality & Pin Code', [ld.locality, ld.pinCode].filter(Boolean).join(' · ') || '—'],
      ['Source Sheet / Batch', ld.sourceTabs || '—']
    ];

    const allTl = ld.timeline || [];
    const filteredTl = allTl.filter(ev => {
      if (ST854.drawerTimelineFilter === 'ALL') return true;
      return timelineEventBadge855(ev.type).cat === ST854.drawerTimelineFilter;
    });

    const curTab = ST854.drawerTab || 'TIMELINE';
    const selTpl = waTemplates.find(t => t.templateId === ST854.drawerSelectedWaTpl) || waTemplates[0] || { templateId: 'WA-NEW-REG', name: 'Default Welcome & Booklet', body: '' };

    let modal = document.getElementById('smyk854ModalHost');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'smyk854ModalHost';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="smyk854-modal-backdrop" onclick="if(event.target===this)document.getElementById('smyk854ModalHost').innerHTML=''">
        <div class="smyk854-drawer" style="width:min(980px,96vw);">
          <!-- Meritto-Style Lead Summary Header -->
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <h2 style="margin:0;font-size:18.5px;font-weight:900;color:#0f172a;">${esc(ld.investorName)}</h2>
                <span class="smyk854-pill ${stageClass854(ld.stage)}">${esc(ld.stage)}</span>
                <span class="smyk854-pill" style="background:#fef3c7;color:#92400e;font-weight:800;">Lead Score: ${esc(ld.merittoScore || ld.aiScore || 16)}</span>
                <span class="smyk854-pill" style="background:${/verified/i.test(ld.verificationStatus || '') && !/unverified/i.test(ld.verificationStatus || '') ? '#dcfce7;color:#166534' : '#f1f5f9;color:#475569'};">${esc(ld.verificationStatus || 'Unverified')}</span>
                ${ld.merittoLeadId ? `<span class="smyk854-pill" style="background:#ede9fe;color:#5b21b6;">MID: ${esc(ld.merittoLeadId)}</span>` : ''}
                <button type="button" class="smyk854-btn" style="padding:3px 8px;font-size:11px;" onclick="window.smyk930ToggleEditContact()">✏️ Edit Name &amp; Phone</button>
              </div>
              <div style="font-size:12px;color:#475569;margin-top:4px;">
                <strong>${esc(ld.leadId)}</strong> · Reg Date: <strong>${esc(ld.leadDate || '—')}</strong> · Lead Source: <strong>${esc(ld.source)}</strong> · Assigned Owner: <strong>${esc(ld.ownerName)}</strong> · 📍 <strong>${esc(ld.city || 'Unspecified')}${ld.state ? `, ${esc(ld.state)}` : ''}</strong>
              </div>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:6px;">
                <span id="smyk854DrawerPhoneBox" style="display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  ${revealed
                    ? `<a href="tel:+91${esc(revealed)}" class="smyk854-btn smyk854-btn-green">📞 Call +91 ${esc(revealed)}</a>`
                    : `<button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk854RevealPhone('${esc(ld.leadId)}', true)">📞 Reveal &amp; Call (${esc(ld.mobileMasked)})</button>`
                  }
                  <button type="button" class="smyk854-btn" style="background:#eff6ff;color:#1d4ed8;border-color:#93c5fd;" onclick="window.smyk854CopyLeadPhone('${esc(ld.leadId)}', true)">📋 Copy Phone</button>
                  <button type="button" class="smyk854-btn" style="background:#eef2ff;color:#3730a3;border-color:#c7d2fe;font-weight:800;" onclick="window.smyk12138TriggerBolnaAiCall('${esc(ld.leadId)}', this)">🤖 AI Call (74138.10777)</button>
                </span>
                <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','BOOKLET')">📘 Share Booklet</button>
                <button type="button" class="smyk854-btn" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','PARTNER_VIDEO')">🎬 Partner Video</button>
                <button type="button" class="smyk854-btn" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','ONB_WORKFLOW')">📋 Onboarding Doc</button>
                ${ld.email ? `<span style="font-size:11.8px;color:#2563eb;font-weight:700;">✉️ ${esc(ld.email)}</span>` : ''}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <button type="button" class="smyk854-btn" onclick="window.smyk854StepLeadDrawer('${esc(ld.leadId)}', -1)">← Prev Lead</button>
              <button type="button" class="smyk854-btn" onclick="window.smyk854StepLeadDrawer('${esc(ld.leadId)}', 1)">Next Lead →</button>
              <button type="button" class="smyk854-btn" onclick="document.getElementById('smyk854ModalHost').innerHTML=''">✕ Close</button>
            </div>
          </div>

          <!-- Row 33: Inline Editable Investor Name & 10-Digit Mobile Form -->
          ${ST854.drawerShowEditContact ? `
            <div class="smyk854-card" style="background:#fffbeb;border-color:#fbbf24;">
              <div style="font-size:12.5px;font-weight:900;color:#92400e;margin-bottom:6px;">✏️ Edit Investor Name, Mobile Number &amp; Location (Audited in Timeline)</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;">
                <label style="font-size:11px;font-weight:700;">Investor Full Name *<input id="smyk930EditName" class="smyk854-inp" style="margin-top:3px;" value="${esc(ld.investorName)}" /></label>
                <label style="font-size:11px;font-weight:700;">10-Digit Mobile (${esc(ld.mobileMasked)})<input id="smyk930EditMob" class="smyk854-inp" style="margin-top:3px;" value="${esc(revealed || '')}" placeholder="Leave blank to keep or enter 10 digits" /></label>
                <label style="font-size:11px;font-weight:700;">Email<input id="smyk930EditEmail" class="smyk854-inp" style="margin-top:3px;" value="${esc(ld.email || '')}" /></label>
                <label style="font-size:11px;font-weight:700;">City<input id="smyk930EditCity" class="smyk854-inp" style="margin-top:3px;" value="${esc(ld.city || '')}" /></label>
                <label style="font-size:11px;font-weight:700;">State<input id="smyk930EditState" class="smyk854-inp" style="margin-top:3px;" value="${esc(ld.state || '')}" /></label>
              </div>
              <div style="display:flex;gap:6px;margin-top:8px;">
                <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930SaveEditedContact('${esc(ld.leadId)}')">💾 Save Name &amp; Mobile</button>
                <button type="button" class="smyk854-btn" onclick="window.smyk930ToggleEditContact()">Cancel</button>
              </div>
            </div>
          ` : ''}

          <!-- Meritto-Style Top Navigation Tabs (Timeline Default Open Above the Fold!) -->
          <div style="display:flex;gap:6px;flex-wrap:wrap;border-bottom:2px solid #e2e8f0;padding-bottom:8px;">
            ${[
              ['TIMELINE', `📜 Timeline & Comment History (${allTl.length})`],
              ['DETAILS', `👤 Lead Details & Meritto Fields (${coreMerittoFacts.length + customEntries.length})`],
              ['PITCH_COLLATERAL', '💬 Editable WA Pitch, Booklet & Videos'],
              ['TERRITORY', `🗺️ Territory Radar & FAQs (${esc(tf.badgeLabel || 'Open')})`]
            ].map(([tid, lbl]) => `
              <button type="button" class="smyk854-subtab-btn ${curTab === tid ? 'active' : ''}" style="${curTab === tid ? 'background:#1d4ed8;color:#fff;border-color:#1d4ed8;' : ''}" onclick="window.smyk854SetDrawerTab('${tid}')">${lbl}</button>
            `).join('')}
          </div>

          ${curTab === 'TIMELINE' ? `
            <!-- TAB 1 (DEFAULT ABOVE THE FOLD): MERITTO CHRONOLOGICAL TIMELINE + QUICK NOTE / PASTE -->
            <div class="smyk854-card" style="background:#ffffff;border-color:#cbd5e1;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <div style="font-size:14px;font-weight:900;color:#0f172a;">📜 Chronological Client Timeline &amp; Comment History (${allTl.length} Touchpoints)</div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                  ${[
                    ['ALL', `All (${allTl.length})`],
                    ['CALLS', '📞 Call Logs'],
                    ['NOTES', '📝 Notes & Follow-Ups'],
                    ['STAGE', '🔀 Stages & Origin'],
                    ['PROPOSALS', '💬 Comm & WA Logs']
                  ].map(([fid, lbl]) => `
                    <button type="button" class="smyk854-bucket-chip ${ST854.drawerTimelineFilter === fid ? 'active' : ''}" style="padding:3px 9px;font-size:11px;" onclick="window.smyk854SetDrawerTimelineFilter('${fid}')">${esc(lbl)}</button>
                  `).join('')}
                  <button type="button" class="smyk854-btn smyk854-btn-primary" style="padding:3px 9px;font-size:11px;" onclick="window.smyk9995SyncSingleLeadMerittoLive('${esc(ld.leadId)}')">🔄 Sync Live Meritto</button>
                  <button type="button" class="smyk854-btn smyk854-btn-green" style="padding:3px 9px;font-size:11px;" onclick="window.smyk930TogglePasteTimeline()">📋 Paste Meritto Timeline</button>
                </div>
              </div>

              ${ST854.drawerShowPasteTimeline ? `
                <div style="margin-bottom:12px;padding:10px;background:#f0fdf4;border:1px solid #86efac;border-radius:10px;">
                  <div style="font-size:12px;font-weight:800;color:#166534;margin-bottom:4px;">📋 Paste Raw Copied Meritto Lead Timeline / Notes Screen Text</div>
                  <div style="font-size:11px;color:#15803d;margin-bottom:6px;">Open the lead's Timeline tab in Meritto, copy the timeline lines (e.g. <code>04 Dec 2026 10:38 AM Mahesh bhai didn't pick... +10 +3</code>), and paste below:</div>
                  <textarea id="smyk930RawTimelinePaste" class="smyk854-inp" rows="4" placeholder="04 Dec 2026&#10;10:38 AM&#10;Mahesh bhai didn't pick the outbound call done by Dev Rathore...&#10;01 Dec 2026&#10;05:33 PM&#10;Dev Rathore has added an event (Follow up)... description: will check details and tell.&#10;+3"></textarea>
                  <div style="display:flex;gap:6px;margin-top:6px;">
                    <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930SubmitPastedTimeline('${esc(ld.leadId)}')">⚡ Parse &amp; Stitch Into Client Timeline</button>
                    <button type="button" class="smyk854-btn" onclick="window.smyk930TogglePasteTimeline()">Close</button>
                  </div>
                </div>
              ` : ''}

              <!-- Timeline Entries Immediately Visible Above the Fold! -->
              <div style="display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto;padding-right:4px;">
                ${filteredTl.length === 0
                  ? `<div style="padding:14px;text-align:center;color:#64748b;font-size:12px;">No timeline events in this category. Click "All" to view all ${allTl.length} touchpoints.</div>`
                  : filteredTl.map(ev => {
                    const b = timelineEventBadge855(ev.type);
                    const sd = String(ev.scoreDelta || '').trim();
                    const sdPos = sd.startsWith('+') && sd !== '+0';
                    return `
                      <div class="smyk854-tl-item ${b.cls}">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;color:#475569;font-size:11px;font-weight:700;">
                          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                            <span style="font-weight:900;color:#0f172a;">${b.icon} ${esc(b.label)}</span>
                            <span>by <strong>${esc(ev.actor || 'Franchise Desk')}</strong></span>
                            ${ev.stage ? `<span class="smyk854-pill ${stageClass854(ev.stage)}">${esc(ev.stage)}</span>` : ''}
                            ${ev.callDuration ? `<span class="smyk854-pill" style="background:#dcfce7;color:#166534;">⏱️ ${esc(ev.callDuration)}s</span>` : ''}
                            ${ev.nextFollowUp ? `<span class="smyk854-pill" style="background:#dbeafe;color:#1e40af;">⏰ Next FU: ${esc(ev.nextFollowUp)}</span>` : ''}
                          </div>
                          <div style="display:flex;align-items:center;gap:8px;">
                            ${sd ? `<span style="font-weight:900;font-size:12px;color:${sdPos ? '#16a34a' : '#475569'};">${esc(sd)}</span>` : ''}
                            <span style="font-family:monospace;color:#334155;">🕒 ${esc(ev.ts || '')}</span>
                          </div>
                        </div>
                        <div style="color:#0f172a;margin-top:5px;line-height:1.45;white-space:pre-line;font-size:12.4px;">${esc(ev.note || '')}</div>
                        ${bolnaCallDetailsHtmlV12143(ev)}
                        ${ev.recordingUrl ? `
                          <div style="margin-top:6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#ffffff;padding:5px 8px;border-radius:8px;border:1px solid #cbd5e1;">
                            <audio controls preload="none" src="${esc(ev.recordingUrl)}" style="height:28px;max-width:280px;"></audio>
                            <a href="${esc(ev.recordingUrl)}" target="_blank" rel="noopener" style="font-size:11.2px;font-weight:800;color:#2563eb;">🎧 Open ${/BOLNA/i.test(String(ev.type || '')) ? 'Bolna AI' : 'Meritto'} Call Recording</a>
                          </div>
                        ` : ''}
                      </div>
                    `;
                  }).join('')}
              </div>
            </div>

            <!-- Quick Call Disposition & Comment Logger Right Below Timeline -->
            <div class="smyk854-card" style="background:#f8fafc;">
              <div style="font-size:12.8px;font-weight:800;margin-bottom:7px;">📝 Add New Call Disposition, Follow-Up Date or Comment to Timeline</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:7px;">
                <label style="font-size:11px;font-weight:700;">Lead Stage
                  <select id="smyk854DispStage" class="smyk854-sel" style="margin-top:2px;">
                    ${['HighInterest', 'Interested', 'Good Lead', 'Average', 'Later', 'NotPicked', 'Untouched', 'DealDone', 'Misrouted', 'NumberIssue', 'Never'].map(s => `<option value="${s}" ${ld.stage === s ? 'selected' : ''}>${s}</option>`).join('')}
                  </select>
                </label>
                <label style="font-size:11px;font-weight:700;">Sub-Stage
                  <select id="smyk854DispSubStage" class="smyk854-sel" style="margin-top:2px;">
                    ${subStages.map(ss => `<option value="${esc(ss)}" ${ld.subStage === ss ? 'selected' : ''}>${esc(ss)}</option>`).join('')}
                  </select>
                </label>
                <label style="font-size:11px;font-weight:700;">Assigned Owner
                  <select id="smyk854DispOwner" class="smyk854-sel" style="margin-top:2px;">
                    <option value="${esc(ld.ownerName)}">${esc(ld.ownerName)}</option>
                    ${activeTeam.map(t => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('')}
                  </select>
                </label>
                <label style="font-size:11px;font-weight:700;">Lead Source (incl. FA/FSE/RE)
                  <input id="smyk854DispSource" name="smyk854_disp_src_token" autocomplete="off" class="smyk854-inp" style="margin-top:2px;" value="${esc(ld.source || '')}" />
                </label>
                <label style="font-size:11px;font-weight:700;">Next Follow-Up Date
                  <input id="smyk854DispNextFu" type="date" class="smyk854-inp" style="margin-top:2px;" value="${esc((ld.nextFollowUp || '').slice(0, 10))}" />
                </label>
                <label style="font-size:11px;font-weight:700;">Target Location
                  <input id="smyk854DispCity" name="smyk854_target_loc_token" autocomplete="off" class="smyk854-inp" style="margin-top:2px;" value="${esc(ld.city || '')}" />
                </label>
                <input id="smyk854DispBudget" type="hidden" value="${esc(ld.budgetSlab || '')}" />
                <input id="smyk854DispSpace" type="hidden" value="${esc(ld.spaceReady || '')}" />
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;align-items:center;">
                <span style="font-size:10.8px;color:#475569;font-weight:700;">Quick Follow-Up:</span>
                ${[['Tomorrow', 1], ['+2 Days', 2], ['+7 Days', 7], ['+15 Days', 15], ['+30 Days', 30]].map(([lbl, d]) => `<button type="button" class="smyk854-btn" style="padding:2px 7px;font-size:10.5px;" onclick="document.getElementById('smyk854DispNextFu').value='${addDaysYmd854(d)}'">${lbl}</button>`).join('')}
              </div>
              <textarea id="smyk854DispNote" class="smyk854-inp" rows="2" style="margin-top:7px;" placeholder="Enter call comment, investor response, budget/space notes..."></textarea>
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:7px;">
                <div style="display:flex;gap:6px;align-items:center;">
                  <button type="button" class="smyk854-btn" onclick="window.smyk854StepLeadDrawer('${esc(ld.leadId)}', -1)">← Prev Lead</button>
                  <button type="button" class="smyk854-btn" onclick="window.smyk854StepLeadDrawer('${esc(ld.leadId)}', 1)">Next Lead →</button>
                </div>
                <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk854SaveDisposition('${esc(ld.leadId)}')">💾 Save Comment &amp; Append to Timeline</button>
              </div>
            </div>
          ` : curTab === 'DETAILS' ? `
            <!-- TAB 2: COMPLETE MERITTO LEAD DETAILS & 100% PRESERVED CUSTOM FIELDS -->
            <div class="smyk854-card" style="background:#ffffff;border-color:#cbd5e1;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                <strong style="font-size:13px;color:#0f172a;">📋 All Mapped Meritto Attribution, Assigned-To &amp; Custom Fields (${coreMerittoFacts.length + customEntries.length} Attributes)</strong>
                <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930ToggleEditContact()">✏️ Edit Investor Name / Mobile</button>
              </div>
              <div class="smyk854-kv-grid">
                ${coreMerittoFacts.map(([k, v]) => `
                  <div class="smyk854-kv-item">
                    <div class="smyk854-kv-lbl">${esc(k)}</div>
                    <div class="smyk854-kv-val">${esc(v)}</div>
                  </div>
                `).join('')}
                ${customEntries.map(([k, v]) => `
                  <div class="smyk854-kv-item" style="background:#faf5ff;border-color:#e9d5ff;">
                    <div class="smyk854-kv-lbl" style="color:#6d28d9;">🗂️ ${esc(k)}</div>
                    <div class="smyk854-kv-val">${esc(v)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : curTab === 'PITCH_COLLATERAL' ? `
            <!-- TAB 3: EDITABLE WHATSAPP TEMPLATES + 1-CLICK BOOKLET, PARTNER VIDEO & WORKFLOW SHARE -->
            <div class="smyk854-card" style="background:#f0fdf4;border-color:#86efac;">
              <div style="font-size:13px;font-weight:900;color:#166534;margin-bottom:8px;">💬 Editable WhatsApp Message Template &amp; Direct Collateral Sharing (Rows 14–17 &amp; 39)</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
                <label style="font-size:11.2px;font-weight:700;">Choose WhatsApp Template
                  <select id="smyk930DrawerTplSel" class="smyk854-sel" style="margin-top:3px;" onchange="ST854.drawerSelectedWaTpl=this.value;window.smyk854SetDrawerTab('PITCH_COLLATERAL')">
                    ${waTemplates.map(t => `<option value="${esc(t.templateId)}" ${selTpl.templateId === t.templateId ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                  </select>
                </label>
                <label style="font-size:11.2px;font-weight:700;">Franchise Model
                  <select id="smyk854PropModelSel" class="smyk854-sel" style="margin-top:3px;">
                    <option value="UNIT_FOFO" ${ld.franchiseModel === 'UNIT_FOFO' ? 'selected' : ''}>Unit FOFO (₹13–15L · 11%/15% Royalty)</option>
                    <option value="FOCO_MANAGED" ${ld.franchiseModel === 'FOCO_MANAGED' ? 'selected' : ''}>FOCO Company-Run (₹31L · ₹35K/mo MG)</option>
                    <option value="MASTER_FRANCHISE" ${ld.franchiseModel === 'MASTER_FRANCHISE' ? 'selected' : ''}>Master Franchise (₹75L Regional Hub)</option>
                    <option value="RUNNING_TAKEOVER" ${ld.franchiseModel === 'RUNNING_TAKEOVER' ? 'selected' : ''}>Running Branch Takeover</option>
                  </select>
                </label>
              </div>
              <label style="font-size:11.2px;font-weight:700;">Editable Message Text (Customize freely before sending or save as default template):
                <textarea id="smyk930CustomWaBody" class="smyk854-inp" rows="4" style="margin-top:3px;">${esc((selTpl.body || '').replace(/\{\{name\}\}/gi, ld.investorName || 'Partner').replace(/\{\{city\}\}/gi, ld.city || 'your city').replace(/\{\{owner\}\}/gi, ld.ownerName || 'Samyak Franchise Desk'))}</textarea>
              </label>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
                <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930SendCustomWaProposal('${esc(ld.leadId)}','WHATSAPP')">📲 Send Custom WhatsApp Now</button>
                <button type="button" class="smyk854-btn" onclick="window.smyk930SaveCurrentWaTemplate('${esc(selTpl.templateId)}','${esc(selTpl.name)}')">💾 Save Template Changes</button>
                ${ld.email ? `<button type="button" class="smyk854-btn" onclick="window.smyk930SendCustomWaProposal('${esc(ld.leadId)}','EMAIL')">✉️ Send via Email</button>` : ''}
              </div>
              <div style="margin-top:12px;padding-top:10px;border-top:1px solid #bbf7d0;display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','BOOKLET')">📘 1-Click Share 24-Page Franchise Booklet</button>
                <button type="button" class="smyk854-btn" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','PARTNER_VIDEO')">🎬 Share Partner Video Review</button>
                <button type="button" class="smyk854-btn" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','ONB_WORKFLOW')">📋 Share Onboarding Workflow Doc</button>
                <button type="button" class="smyk854-btn" onclick="window.smyk930ShareLeadCollateral('${esc(ld.leadId)}','ADM_CHECKLIST')">✅ Share Admission Readiness Checklist</button>
              </div>
            </div>
          ` : `
            <!-- TAB 4: TERRITORY CONFLICT RADAR & OBJECTION BATTLECARD -->
            <div class="smyk854-card" style="background:#eff6ff;border-color:#bfdbfe;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
                <strong>🗺️ Live Territory &amp; Branch Conflict Radar: ${esc(tf.city || ld.city || 'Unspecified')} ${tf.state ? `(${esc(tf.state)})` : ''}</strong>
                <span class="smyk854-pill" style="background:#ffffff;color:#0f172a;border:1px solid #93c5fd;">${esc(tf.badgeLabel)}</span>
              </div>
              <div style="font-size:12px;color:#1e293b;margin-top:6px;">
                City Capacity: <strong>${tf.existingActiveCount || 0} Active</strong> / <strong>${tf.possibleBranches || 1} Possible Centers</strong>
                ${(tf.activeBranches && tf.activeBranches.length) ? `<div style="margin-top:4px;">🏢 Active Nearby: <strong>${esc(tf.activeBranches.join(' · '))}</strong></div>` : ''}
                ${(tf.closedRevivalBranches && tf.closedRevivalBranches.length) ? `<div style="margin-top:4px;color:#0369a1;">🔵 Closed Revival Markets: <strong>${esc(tf.closedRevivalBranches.join(' · '))}</strong></div>` : ''}
              </div>
            </div>
            <div class="smyk854-card" style="background:#ffffff;">
              <strong style="font-size:12.8px;">🛡️ Quick Sales Battlecard &amp; Investor Objection Rebuttals</strong>
              <div style="margin-top:8px;max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;font-size:11.6px;">
                ${(res.faqs || []).slice(0, 16).map(f => `<div style="padding:6px 8px;background:#f8fafc;border-radius:7px;"><strong>${esc(f.q)}</strong><div style="color:#334155;">→ ${esc(f.a)}</div></div>`).join('')}
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  window.smyk854SetDrawerTimelineFilter = function (fid) {
    ST854.drawerTimelineFilter = fid;
    renderDrawerFromCachedRes855();
  };

  // --------------------------------------------------------------------------
  // QUICK ADD NEW FRANCHISE B2B LEAD MODAL
  // --------------------------------------------------------------------------
  window.smyk854OpenQuickAddModal = function () {
    let modal = document.getElementById('smyk854ModalHost');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'smyk854ModalHost';
      document.body.appendChild(modal);
    }
    const activeTeam = (ST854.lastData && ST854.lastData.facets && ST854.lastData.facets.activeTeam) || [];
    modal.innerHTML = `
      <div class="smyk854-modal-backdrop" onclick="if(event.target===this)document.getElementById('smyk854ModalHost').innerHTML=''">
        <div class="smyk854-drawer" style="width:min(540px,95vw);">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin:0;">➕ Quick Add Franchise B2B Investor Lead</h3>
            <button type="button" class="smyk854-btn" onclick="document.getElementById('smyk854ModalHost').innerHTML=''">✕</button>
          </div>
          <div style="font-size:11.8px;color:#475569;">Duplicate-protected: if the 10-digit mobile already exists in the vault, your note is merged cleanly into their 360° timeline!</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <label style="font-size:11.5px;font-weight:700;">Investor Full Name *<input id="smyk854AddName" class="smyk854-inp" style="margin-top:3px;" placeholder="e.g. Rajesh Patel" /></label>
            <label style="font-size:11.5px;font-weight:700;">10-Digit Mobile *<input id="smyk854AddMob" class="smyk854-inp" style="margin-top:3px;" placeholder="98XXXXXXXX" /></label>
            <label style="font-size:11.5px;font-weight:700;">Email Address<input id="smyk854AddEmail" class="smyk854-inp" style="margin-top:3px;" placeholder="investor@gmail.com" /></label>
            <label style="font-size:11.5px;font-weight:700;">Target City *<input id="smyk854AddCity" class="smyk854-inp" style="margin-top:3px;" placeholder="e.g. Surat / Noida" /></label>
            <label style="font-size:11.5px;font-weight:700;">State<input id="smyk854AddState" class="smyk854-inp" style="margin-top:3px;" placeholder="e.g. Gujarat" /></label>
            <label style="font-size:11.5px;font-weight:700;">Lead Source
              <select id="smyk854AddSrc" class="smyk854-sel" style="margin-top:3px;">
                ${['FA', 'FSE', 'RE', 'Offline: Investor self', 'FI Expo', '74138.50777 Franchise IVR', 'Website Franchise Form', 'FB Ads', 'Google Search', 'Meritto B2B'].map(s => `<option value="${s}">${s}</option>`).join('')}
              </select>
            </label>
            <label style="font-size:11.5px;font-weight:700;">Budget Slab<input id="smyk854AddBudget" class="smyk854-inp" style="margin-top:3px;" placeholder="₹13L–15L / ₹31L FOCO" /></label>
            <label style="font-size:11.5px;font-weight:700;">Assign Owner
              <select id="smyk854AddOwner" class="smyk854-sel" style="margin-top:3px;">
                <option value="">Auto-Assign to Me / Round-Robin</option>
                ${activeTeam.map(t => `<option value="${esc(t.name)}">${esc(t.name)}</option>`).join('')}
              </select>
            </label>
          </div>
          <label style="font-size:11.5px;font-weight:700;">Initial Discussion / Remarks
            <textarea id="smyk854AddNote" class="smyk854-inp" rows="3" style="margin-top:3px;" placeholder="Has 850 sq.ft. commercial space on main road, wants Zoom ROI call..."></textarea>
          </label>
          <button type="button" class="smyk854-btn smyk854-btn-primary" style="justify-content:center;padding:9px;" onclick="window.smyk854SubmitQuickAdd()">🚀 Save Franchise B2B Lead</button>
        </div>
      </div>
    `;
  };

  // --------------------------------------------------------------------------
  // v8.5.5 INTERACTIVE MAPPER & TIMELINE STITCHER HANDLERS
  // --------------------------------------------------------------------------
  window.smyk854SetSyncTab = function (tabId) {
    ST854.syncTab = tabId;
    refreshHost854();
  };

  window.smyk854SyncPasteText = function (kind, val) {
    const target = kind === 'TIMELINE' ? ST854.timelineUpload : ST854.leadsUpload;
    target.csvText = val || '';
    if (val && val.trim()) {
      target.base64Data = '';
      target.fileName = 'Pasted_Meritto_Rows.tsv';
    }
  };

  window.smyk854HandleMerittoFile = function (inputEl, kind) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const target = kind === 'TIMELINE' ? ST854.timelineUpload : ST854.leadsUpload;
    target.fileName = file.name;
    target.sheetName = '';
    target.preview = null;

    const fLow = file.name.toLowerCase();
    const isBinary = fLow.endsWith('.xlsx') || fLow.endsWith('.zip') || fLow.endsWith('.xls');
    const reader = new FileReader();

    if (isBinary) {
      reader.onload = async function (ev) {
        const dataUrl = String(ev.target.result || '');
        const commaIdx = dataUrl.indexOf(',');
        target.base64Data = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
        target.csvText = '';
        notify854(`Loaded ${file.name} — inspecting all Meritto columns, Assigned To & Sources...`);
        await window.smyk854RunPreviewMapper(kind);
      };
      reader.readAsDataURL(file);
    } else {
      reader.onload = async function (ev) {
        target.csvText = String(ev.target.result || '');
        target.base64Data = '';
        notify854(`Loaded ${file.name} — inspecting all Meritto columns, Assigned To & Sources...`);
        await window.smyk854RunPreviewMapper(kind);
      };
      reader.readAsText(file);
    }
  };

  window.smyk854ChangeUploadSheet = async function (kind, newSheet) {
    const target = kind === 'TIMELINE' ? ST854.timelineUpload : ST854.leadsUpload;
    target.sheetName = newSheet;
    await window.smyk854RunPreviewMapper(kind);
  };

  window.smyk854RunPreviewMapper = async function (kind) {
    const isTl = kind === 'TIMELINE';
    const target = isTl ? ST854.timelineUpload : ST854.leadsUpload;
    const pasteEl = document.getElementById(isTl ? 'smyk854TimelinePasteBox' : 'smyk854CsvPasteBox');
    if (pasteEl && pasteEl.value.trim() && !target.base64Data) {
      target.csvText = pasteEl.value.trim();
      if (!target.fileName) target.fileName = 'Pasted_Meritto_Rows.tsv';
    }
    if (!target.base64Data && !target.csvText) {
      return notify854('Choose a Meritto .xlsx, .zip, .csv, or .tsv file (or paste rows) first.', true);
    }

    const r = await apiPost854('/api/v854/franchise-leads/preview-meritto-import', {
      importType: isTl ? 'TIMELINE' : 'LEADS',
      fileName: target.fileName,
      base64Data: target.base64Data,
      csvText: target.csvText,
      sheetName: target.sheetName
    });

    if (!r || !r.ok) {
      return notify854((r && r.error) || 'Could not parse Meritto file.', true);
    }

    target.preview = r;
    target.sheetName = r.activeSheet || target.sheetName;
    target.columnMap = {};
    (r.columns || []).forEach(c => {
      target.columnMap[c.headerName] = c.suggestedTarget;
    });

    if (!isTl) {
      target.ownerValueMap = {};
      (r.distinctOwners || []).forEach(o => {
        target.ownerValueMap[o.rawOwner] = o.suggestedPortalOwner;
      });
      target.sourceValueMap = {};
      (r.distinctSources || []).forEach(s => {
        target.sourceValueMap[s.rawSource] = s.mappedSource;
      });
      target.stageValueMap = {};
      (r.distinctStages || []).forEach(st => {
        target.stageValueMap[st.rawStage] = st.mappedPortalStage;
      });
    }

    notify854(`Ready to map! Detected ${r.totalRows} rows and ${(r.columns || []).length} columns.`);
    refreshHost854();
  };

  window.smyk854UpdateColumnMap = function (kind, hdr, val) {
    const target = kind === 'TIMELINE' ? ST854.timelineUpload : ST854.leadsUpload;
    target.columnMap[hdr] = val;
  };
  window.smyk854UpdateOwnerMap = function (rawOwner, val) {
    ST854.leadsUpload.ownerValueMap[rawOwner] = val;
  };
  window.smyk854UpdateSourceMap = function (rawSrc, val) {
    ST854.leadsUpload.sourceValueMap[rawSrc] = val;
  };
  window.smyk854UpdateStageMap = function (rawStg, val) {
    ST854.leadsUpload.stageValueMap[rawStg] = val;
  };
  window.smyk854ToggleWizFlag = function (flagKey, checked) {
    ST854.leadsUpload[flagKey] = Boolean(checked);
    refreshHost854();
  };
  window.smyk854ToggleUsefulColsOnly = function (checked) {
    ST854.leadsUpload.showUsefulColumnsOnly = Boolean(checked);
    refreshHost854();
  };
  window.smyk854ToggleTimelineStub = function (checked) {
    ST854.timelineUpload.createStubIfMissing = Boolean(checked);
  };

  window.smyk854CommitMappedLeadsImport = async function () {
    const wiz = ST854.leadsUpload;
    const pasteEl = document.getElementById('smyk854CsvPasteBox');
    if (pasteEl && pasteEl.value.trim() && !wiz.base64Data) {
      wiz.csvText = pasteEl.value.trim();
    }
    if (!wiz.base64Data && !wiz.csvText) {
      return notify854('Select a Meritto .xlsx / .zip / .csv file or paste Excel rows first.', true);
    }

    notify854('Importing & mapping Meritto B2B leads, custom fields & timeline...');
    const r = await apiPost854('/api/v854/franchise-leads/commit-meritto-import', {
      fileName: wiz.fileName || 'Meritto_B2B_Export',
      base64Data: wiz.base64Data,
      csvText: wiz.csvText,
      sheetName: wiz.sheetName,
      columnMap: Object.keys(wiz.columnMap).length ? wiz.columnMap : undefined,
      ownerValueMap: Object.keys(wiz.ownerValueMap).length ? wiz.ownerValueMap : undefined,
      sourceValueMap: Object.keys(wiz.sourceValueMap).length ? wiz.sourceValueMap : undefined,
      stageValueMap: Object.keys(wiz.stageValueMap).length ? wiz.stageValueMap : undefined,
      autoRoundRobinUnassigned: wiz.autoRoundRobinUnassigned,
      saveMappingsAsDefault: wiz.saveMappingsAsDefault,
      onlyUsefulRows: wiz.onlyUsefulRows,
      sourceLabel: wiz.fileName ? `Meritto B2B (${wiz.fileName})` : 'Meritto B2B Export'
    });

    if (!r || !r.ok) {
      return notify854((r && r.error) || 'Meritto import failed.', true);
    }

    wiz.lastCommitResult = r.summary;
    notify854(r.summary);
    refreshHost854();
  };

  window.smyk854CommitTimelineImport = async function () {
    const wiz = ST854.timelineUpload;
    const pasteEl = document.getElementById('smyk854TimelinePasteBox');
    if (pasteEl && pasteEl.value.trim() && !wiz.base64Data) {
      wiz.csvText = pasteEl.value.trim();
    }
    if (!wiz.base64Data && !wiz.csvText) {
      return notify854('Select a Meritto Follow-Up / Notes / Telephony Call Logs file (.xlsx, .zip, .csv) or paste rows first.', true);
    }

    notify854('Stitching chronological Meritto timeline events & call recordings...');
    const r = await apiPost854('/api/v854/franchise-leads/import-meritto-timeline', {
      fileName: wiz.fileName || 'Meritto_Timeline_Export',
      base64Data: wiz.base64Data,
      csvText: wiz.csvText,
      sheetName: wiz.sheetName,
      columnMap: Object.keys(wiz.columnMap).length ? wiz.columnMap : undefined,
      createStubIfMissing: wiz.createStubIfMissing
    });

    if (!r || !r.ok) {
      return notify854((r && r.error) || 'Timeline stitching failed.', true);
    }

    wiz.lastCommitResult = r.summary;
    notify854(r.summary);
    refreshHost854();
  };

  // --------------------------------------------------------------------------
  // GENERAL WORKDESK & 360° ACTION HANDLERS
  // --------------------------------------------------------------------------
  window.smyk854SetMode = function (m) {
    ST854.viewMode = m;
    refreshHost854();
  };
  window.smyk854SetBucket = function (b) {
    ST854.bucket = b;
    ST854.page = 1;
    ST854.selectedIds.clear();
    refreshHost854();
  };
  window.smyk854ApplyFilters = function () {
    const qEl = document.getElementById('smyk854SearchIn');
    const stEl = document.getElementById('smyk854StageSel');
    const owEl = document.getElementById('smyk854OwnerSel');
    const srEl = document.getElementById('smyk854SourceSel');
    const saEl = document.getElementById('smyk854StateSel');
    const trEl = document.getElementById('smyk854TerrSel');
    const soEl = document.getElementById('smyk854SortSel');
    if (qEl) ST854.q = qEl.value.trim();
    if (stEl) ST854.stage = stEl.value;
    const stCbs = Array.from(document.querySelectorAll('.smyk854-stage-cb-v12143'));
    if (stCbs.length) ST854.stagesMultiV12143 = stCbs.filter(cb => cb.checked).map(cb => cb.value);
    if (owEl) ST854.owner = owEl.value;
    if (srEl) ST854.source = srEl.value;
    if (saEl) ST854.state = saEl.value;
    if (trEl) ST854.territoryStatus = trEl.value;
    const dpEl = document.getElementById('smyk854DatePresetSel');
    const dbEl = document.getElementById('smyk854DateBySel');
    const dfEl = document.getElementById('smyk854DateFromIn');
    const dtEl = document.getElementById('smyk854DateToIn');
    const fuEl = document.getElementById('smyk854FuFilterSel');
    if (soEl) ST854.sortBy = soEl.value;
    if (dpEl) ST854.datePreset = dpEl.value;
    if (dbEl) ST854.dateBy = dbEl.value;
    if (dfEl) ST854.dateFrom = dfEl.value;
    if (dtEl) ST854.dateTo = dtEl.value;
    if (fuEl) ST854.followUpFilter = fuEl.value;
    ST854.page = 1;
    refreshHost854();
  };
  window.smyk854ResetFilters = function () {
    ST854.q = '';
    ST854.stage = 'ALL';
    ST854.stagesMultiV12143 = [];
    ST854.owner = 'ALL';
    ST854.source = 'ALL';
    ST854.state = 'ALL';
    ST854.territoryStatus = 'ALL';
    ST854.datePreset = 'ALL';
    ST854.dateFrom = '';
    ST854.dateTo = '';
    ST854.followUpFilter = 'ALL';
    ST854.sortBy = 'SMART';
    ST854.page = 1;
    ST854.selectedIds.clear();
    refreshHost854();
  };
  // v12.1.43 (Franchise/Dev): effective stage param (multi-stage A||B wins over single select), Clear helpers
  function effStage854V12143() {
    const m = Array.isArray(ST854.stagesMultiV12143) ? ST854.stagesMultiV12143.filter(Boolean) : [];
    return m.length ? m.join('||') : (ST854.stage || 'ALL');
  }
  window.smyk854EffStageV12143 = effStage854V12143;
  window.smyk854ClearStagesV12143 = function () {
    ST854.stagesMultiV12143 = [];
    ST854.stage = 'ALL';
    ST854.page = 1;
    refreshHost854();
  };
  window.smyk854ClearDatesV12143 = function () {
    ST854.datePreset = 'ALL';
    ST854.dateFrom = '';
    ST854.dateTo = '';
    ST854.page = 1;
    refreshHost854();
  };
  window.smyk854GoPage = function (p) {
    ST854.page = Math.max(1, p);
    refreshHost854();
  };
  window.smyk854SetPageSize = function (sz) {
    ST854.pageSize = Number(sz) || 50;
    ST854.page = 1;
    refreshHost854();
  };
  window.smyk854ToggleRow = function (id, checked) {
    if (checked) ST854.selectedIds.add(id);
    else ST854.selectedIds.delete(id);
    refreshHost854();
  };
  window.smyk854ToggleSelectPage = function (checked) {
    const items = (ST854.lastData && ST854.lastData.items) || [];
    items.forEach(it => {
      if (checked) ST854.selectedIds.add(it.leadId);
      else ST854.selectedIds.delete(it.leadId);
    });
    refreshHost854();
  };
  window.smyk854FilterByOwner = function (ownerName) {
    ST854.viewMode = 'WORKDESK';
    ST854.bucket = 'ALL_ACTIVE';
    ST854.owner = ownerName;
    ST854.page = 1;
    refreshHost854();
  };
  window.smyk854SearchTerritory = async function () {
    const el = document.getElementById('smyk854CityQ');
    ST854.territoryQuery = el ? el.value.trim() : '';
    ST854.territoryData = await apiGet854('/api/v854/franchise-territory-catalog', { q: ST854.territoryQuery });
    refreshHost854();
  };

  window.smyk854RevealPhone = async function (leadId, insideDrawer) {
    const r = await apiPost854('/api/v854/franchise-leads/unmask', { leadId, purpose: 'FRANCHISE_BDM_CALL_45S' });
    if (!r || !r.ok) {
      notify854((r && r.error) || 'Phone unmask denied.', true);
      return;
    }
    ST854.unmaskedMap[leadId] = { mobile10: r.mobile10, expiresAt: Date.now() + 45000 };
    notify854(`Audited 45s reveal: +91 ${r.mobile10}`);
    setTimeout(() => {
      if (ST854.unmaskedMap[leadId] && ST854.unmaskedMap[leadId].expiresAt <= Date.now()) {
        delete ST854.unmaskedMap[leadId];
        refreshHost854();
      }
    }, 46000);
    if (insideDrawer) {
      const box = document.getElementById('smyk854DrawerPhoneBox');
      if (box) box.innerHTML = `<a href="tel:+91${esc(r.mobile10)}" class="smyk854-btn smyk854-btn-green">📞 Call +91 ${esc(r.mobile10)} (45s Active)</a> <button type="button" class="smyk854-btn" style="background:#eff6ff;color:#1d4ed8;border-color:#93c5fd;" onclick="window.smyk854CopyLeadPhone('${esc(leadId)}', true)">📋 Copy Phone</button>`;
    }
    refreshHost854();
  };

  window.smyk854CopyLeadPhone = async function (leadId, insideDrawer) {
    let mob = ST854.unmaskedMap[leadId] && ST854.unmaskedMap[leadId].expiresAt > Date.now()
      ? ST854.unmaskedMap[leadId].mobile10
      : '';
    if (!mob) {
      const r = await apiPost854('/api/v854/franchise-leads/unmask', { leadId, purpose: 'FRANCHISE_BDM_COPY_PHONE' });
      if (!r || !r.ok || !r.mobile10) {
        notify854((r && r.error) || 'Could not reveal phone to copy.', true);
        return;
      }
      mob = String(r.mobile10).trim();
      ST854.unmaskedMap[leadId] = { mobile10: mob, expiresAt: Date.now() + 45000 };
    }
    let copiedOk = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(mob);
        copiedOk = true;
      }
    } catch (_eClip) {}
    if (!copiedOk) {
      try {
        const ta = document.createElement('textarea');
        ta.value = mob;
        ta.setAttribute('data-smyk-safe-phone-copy', '1');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        copiedOk = true;
      } catch (_eTa) {}
    }
    notify854(`📋 Copied lead phone number: ${mob}`);
    if (insideDrawer) {
      const box = document.getElementById('smyk854DrawerPhoneBox');
      if (box) box.innerHTML = `<a href="tel:+91${esc(mob)}" class="smyk854-btn smyk854-btn-green">📞 Call +91 ${esc(mob)}</a> <button type="button" class="smyk854-btn" style="background:#dcfce7;color:#166534;border-color:#86efac;" onclick="window.smyk854CopyLeadPhone('${esc(leadId)}', true)">✓ Copied ${esc(mob)}</button>`;
    } else {
      refreshHost854();
    }
  };

  window.smyk854OpenLeadWaQuickSend = async function (leadId, anchorEl) {
    let mob = ST854.unmaskedMap[leadId] && ST854.unmaskedMap[leadId].expiresAt > Date.now()
      ? ST854.unmaskedMap[leadId].mobile10
      : '';
    if (!mob) {
      const r = await apiPost854('/api/v854/franchise-leads/unmask', { leadId, purpose: 'FRANCHISE_BDM_WHATSAPP_SEND' });
      if (!r || !r.ok || !r.mobile10) {
        notify854((r && r.error) || 'Could not resolve lead phone for WhatsApp.', true);
        return;
      }
      mob = String(r.mobile10).replace(/\D/g, '').slice(-10);
      ST854.unmaskedMap[leadId] = { mobile10: mob, expiresAt: Date.now() + 45000 };
    } else {
      // cached phone: still record the WhatsApp action so last_activity_at is bumped server-side
      apiPost854('/api/v854/franchise-leads/unmask', { leadId, purpose: 'FRANCHISE_BDM_WHATSAPP_SEND' }).catch(() => {});
    }
    pinWorkedLeadRowV12143(leadId);
    const items = (ST854.lastData && Array.isArray(ST854.lastData.items)) ? ST854.lastData.items : [];
    const lead = items.find(x => x.leadId === leadId) || {};
    const name = lead.investorName || 'Franchise Partner';
    const city = lead.city || '';
    if (typeof window.openSamyakWaQuickSendV1058 === 'function') {
      window.openSamyakWaQuickSendV1058({
        phone: mob,
        name,
        city,
        leadId,
        context: 'FRANCHISE_LEAD',
        anchorEl: anchorEl || null
      });
    } else {
      const msg = encodeURIComponent(`Namaste ${name} Ji! Greetings from Samyak Computer Classes Franchise Desk (74138.50777 & 74138.10777) regarding Samyak Franchise opportunity${city ? ' in ' + city : ''}.`);
      window.open(`https://wa.me/91${mob}?text=${msg}`, '_blank', 'noopener');
    }
  };

  // v12.1.42 (TKT-2026-1031): Prev/Next works from every Franchise surface (CRM list, ONBOARDING_EXCEL_30, search / deep links).
  // Navigation list = visible CRM page if the lead is in it, else the last snapshot, else a lightweight list fetch
  // (no re-render). Re-entrancy guard + loading state so slow live-Meritto 360 loads never look like a dead button.
  function navLeadIdsV12142() {
    const items = (ST854.lastData && Array.isArray(ST854.lastData.items)) ? ST854.lastData.items : [];
    return items.map(x => x && x.leadId != null ? String(x.leadId) : '').filter(Boolean);
  }
  async function ensureNavListV12142(leadId) {
    const lid = String(leadId || '');
    const fromPage = navLeadIdsV12142();
    if (fromPage.length && fromPage.includes(lid)) { ST854.navLeadIdsV12142 = fromPage; ST854.navPageV12143 = Number((ST854.lastData && ST854.lastData.page) || ST854.page || 1); return fromPage; }
    const snap = Array.isArray(ST854.navLeadIdsV12142) ? ST854.navLeadIdsV12142 : [];
    if (snap.length && snap.includes(lid)) return snap;
    // v12.1.43: fallback list honours the active filters (was bucket-only, so Next jumped to unrelated leads)
    const r = await apiGet854(ST854.viewMode === 'WORKDESK' ? '/api/v854/franchise-leads/pg-page' : '/api/v854/franchise-leads', navFilterParamsV12143(1, 100));
    const ids = (r && r.ok && Array.isArray(r.items)) ? r.items.map(x => x && x.leadId != null ? String(x.leadId) : '').filter(Boolean) : [];
    if (ids.length) ST854.navLeadIdsV12142 = ids;
    return ids.length ? ids : (fromPage.length ? fromPage : snap);
  }
  // v12.1.43 (Franchise/Dev): Previous/Next crosses page boundaries (row 50 -> row 51 on page 2) with the same filters.
  function navFilterParamsV12143(page, pageSize) {
    return {
      q: ST854.q,
      bucket: ST854.bucket || 'ALL_ACTIVE',
      stage: effStage854V12143(),
      owner: ST854.owner,
      source: ST854.source,
      state: ST854.state,
      territoryStatus: ST854.territoryStatus,
      model: ST854.model,
      datePreset: ST854.datePreset || 'ALL',
      dateBy: ST854.dateBy || 'CREATED',
      dateFrom: ST854.dateFrom || '',
      dateTo: ST854.dateTo || '',
      fromDate: ST854.dateFrom || '',
      toDate: ST854.dateTo || '',
      followUpFilter: ST854.followUpFilter || 'ALL',
      sortBy: ST854.sortBy,
      page: page,
      pageSize: pageSize || ST854.pageSize || 50
    };
  }
  async function fetchAdjacentNavPageV12143(dir) {
    const ld = ST854.lastData || {};
    const cur = Number(ST854.navPageV12143 || ld.page || ST854.page || 1);
    const pageSize = Number(ld.pageSize || ST854.pageSize || 50);
    const totalPages = Number(ld.totalPages || Math.ceil(Number(ld.totalMatched || 0) / pageSize) || 1);
    const target = cur + (dir > 0 ? 1 : -1);
    if (target < 1 || target > totalPages) return null;
    const r = await apiGet854(ST854.viewMode === 'WORKDESK' ? '/api/v854/franchise-leads/pg-page' : '/api/v854/franchise-leads', navFilterParamsV12143(target, pageSize));
    const ids = (r && r.ok && Array.isArray(r.items)) ? r.items.map(x => x && x.leadId != null ? String(x.leadId) : '').filter(Boolean) : [];
    if (!ids.length) return null;
    ST854.navLeadIdsV12142 = ids;
    ST854.navPageV12143 = target;
    return ids;
  }
  window.smyk854StepLeadDrawer = async function (leadId, delta) {
    if (ST854.stepBusyV12142) return;
    ST854.stepBusyV12142 = true;
    const btns = Array.from(document.querySelectorAll('button[onclick*="smyk854StepLeadDrawer"]'));
    btns.forEach(b => { b.disabled = true; b.style.opacity = '0.6'; });
    try {
      const ids = await ensureNavListV12142(leadId);
      if (!ids.length) {
        notify854('No leads loaded in list to step through.', true);
        return;
      }
      const lid = String(leadId || '');
      const idx = ids.indexOf(lid);
      const step = Number(delta || 0) >= 0 ? 1 : -1;
      const nextIdx = idx < 0 ? (step > 0 ? 0 : ids.length - 1) : idx + step;
      if (nextIdx < 0 || nextIdx >= ids.length) {
        const adj = idx >= 0 ? await fetchAdjacentNavPageV12143(step) : null;
        if (adj && adj.length) {
          const tgt = step > 0 ? adj[0] : adj[adj.length - 1];
          notify854(`⏳ Opening lead from page ${ST854.navPageV12143}...`);
          if (typeof window.smyk854OpenLead360 === 'function') await window.smyk854OpenLead360(tgt);
          return;
        }
        notify854(step < 0 ? 'Already at the first lead in this list.' : 'Already at the last lead in this list.', false);
        return;
      }
      notify854(`⏳ Opening lead ${nextIdx + 1} of ${ids.length}...`);
      if (typeof window.smyk854OpenLead360 === 'function') {
        await window.smyk854OpenLead360(ids[nextIdx]);
      }
    } finally {
      ST854.stepBusyV12142 = false;
      Array.from(document.querySelectorAll('button[onclick*="smyk854StepLeadDrawer"]')).forEach(b => { b.disabled = false; b.style.opacity = ''; });
    }
  };

  window.smyk854SaveDisposition = async function (leadId) {
    const evType = (document.getElementById('smyk854DispEvType') || {}).value || 'CALL_DISPOSITION';
    const customTs = (document.getElementById('smyk854DispCustomTs') || {}).value || '';
    const callDur = (document.getElementById('smyk854DispDur') || {}).value || '';
    const recUrl = (document.getElementById('smyk854DispRecUrl') || {}).value || '';
    const payload = {
      leadId,
      stage: document.getElementById('smyk854DispStage').value,
      subStage: document.getElementById('smyk854DispSubStage').value,
      ownerName: document.getElementById('smyk854DispOwner').value,
      source: (document.getElementById('smyk854DispSource') || {}).value || undefined,
      budgetSlab: document.getElementById('smyk854DispBudget').value,
      spaceReady: document.getElementById('smyk854DispSpace').value,
      city: document.getElementById('smyk854DispCity').value,
      nextFollowUp: document.getElementById('smyk854DispNextFu').value,
      note: document.getElementById('smyk854DispNote').value,
      eventType: evType,
      customEventTimestamp: customTs,
      callDuration: callDur,
      recordingUrl: recUrl,
      logCall: /CALL/i.test(evType)
    };
    const savedScrollY = window.scrollY || 0;
    const r = await apiPost854('/api/v854/franchise-leads/disposition', payload);
    if (!r || !r.ok) {
      notify854((r && r.error) || 'Could not save disposition.', true);
      return;
    }
    notify854(`Saved in-place! Stage -> ${r.lead.stage} (${r.lead.subStage}) · Timeline updated`);
    // v12.1.26 Sticky View & In-Place Commit: update the row & drawer IN-PLACE without resetting sort/filters/search/scroll/drawer!
    if (ST854.lastData && Array.isArray(ST854.lastData.items)) {
      const idx = ST854.lastData.items.findIndex(it => it && it.leadId === leadId);
      if (idx !== -1 && r.lead) {
        ST854.lastData.items[idx] = Object.assign({}, ST854.lastData.items[idx], r.lead);
      }
    }
    const rowEl = document.querySelector(`tr[data-lead-row-id="${leadId}"]`);
    if (rowEl && r.lead) {
      const stagePill = rowEl.querySelector('.smyk854-pill');
      if (stagePill) stagePill.textContent = r.lead.stage || stagePill.textContent;
      rowEl.style.transition = 'background 0.25s';
      rowEl.style.background = '#ecfdf5';
      setTimeout(() => { rowEl.style.background = ''; }, 900);
    }
    pinWorkedLeadRowV12143(leadId);
    await window.openFranchiseLead360V854(leadId, true);
    try { window.scrollTo({ top: savedScrollY, behavior: 'instant' }); } catch (_eSc) {}
  };
  window.smyk854OpenLead360 = window.openFranchiseLead360V854;

  window.smyk854SendProposal = async function (leadId, channel, modelCode) {
    const r = await apiPost854('/api/v854/franchise-leads/send-proposal', {
      leadId,
      channel: channel || 'WHATSAPP',
      franchiseModel: modelCode || 'UNIT_FOFO'
    });
    if (!r || !r.ok) {
      notify854((r && r.error) || 'Could not prepare proposal.', true);
      return;
    }
    notify854(`Proposal logged in 360° Timeline (₹0 METs burned)! Opening ${channel}...`);
    const url = channel === 'EMAIL' ? r.mailtoLaunchUrl : r.whatsappLaunchUrl;
    if (url) window.open(url, '_blank', 'noopener');
    pinWorkedLeadRowV12143(leadId);
    refreshHost854();
  };

  window.smyk854SubmitQuickAdd = async function () {
    const r = await apiPost854('/api/v854/franchise-leads/create', {
      investorName: document.getElementById('smyk854AddName').value,
      mobile: document.getElementById('smyk854AddMob').value,
      email: document.getElementById('smyk854AddEmail').value,
      city: document.getElementById('smyk854AddCity').value,
      state: document.getElementById('smyk854AddState').value,
      source: document.getElementById('smyk854AddSrc').value,
      budgetSlab: document.getElementById('smyk854AddBudget').value,
      ownerName: document.getElementById('smyk854AddOwner').value,
      note: document.getElementById('smyk854AddNote').value
    });
    if (!r || !r.ok) {
      notify854((r && r.error) || 'Could not create lead.', true);
      return;
    }
    document.getElementById('smyk854ModalHost').innerHTML = '';
    notify854(r.deduplicated ? `Existing investor found (${r.lead.leadId}) — merged re-enquiry into 360° Timeline!` : `Added new Franchise Lead ${r.lead.leadId}!`);
    ST854.sortBy = 'SMART';
    ST854.page = 1;
    pinWorkedLeadRowV12143(r.lead && r.lead.leadId);
    refreshHost854();
  };

  window.smyk854RunBulkReassign = async function () {
    const toOwner = (document.getElementById('smyk854BulkOwnerSel') || {}).value;
    if (!toOwner) return notify854('Select a target Franchise BDM first.', true);
    if (ST854.selectedIds.size === 0) return notify854('Tick 1 or more leads in the table first.', true);
    const r = await apiPost854('/api/v854/franchise-leads/bulk-action', {
      action: 'BULK_REASSIGN_OWNER',
      leadIds: Array.from(ST854.selectedIds),
      toOwner
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Bulk assign failed.', true);
    ST854.selectedIds.clear();
    notify854(`Assigned ${r.updatedCount} lead(s) to ${toOwner}!`);
    if (ST854.sortBy === 'NEWEST' || ST854.sortBy === 'SMART') ST854.page = 1;
    refreshHost854();
  };

  window.smyk854RunRoundRobin = async function (autoPool) {
    const payload = autoPool
      ? { action: 'ROUND_ROBIN_UNASSIGNED', maxCount: 100 }
      : { action: 'ROUND_ROBIN_DISTRIBUTE', leadIds: Array.from(ST854.selectedIds) };
    const r = await apiPost854('/api/v854/franchise-leads/bulk-action', payload);
    if (!r || !r.ok) return notify854((r && r.error) || 'Round-Robin failed.', true);
    ST854.selectedIds.clear();
    notify854(`Round-Robin distributed ${r.updatedCount} leads across active Franchise BDMs!`);
    refreshHost854();
  };

  window.smyk854RedistributeFormerOwner = async function (fromOwner) {
    const r = await apiPost854('/api/v854/franchise-leads/bulk-action', {
      action: 'ROUND_ROBIN_DISTRIBUTE',
      fromOwner
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Redistribution failed.', true);
    notify854(`Redistributed ${r.updatedCount} active leads from ${fromOwner} evenly across active BDMs!`);
    refreshHost854();
  };

  window.smyk854PromptConvertOnboarding = async function (leadId, defaultCity) {
    const branchCode = window.prompt('Enter Canonical New Branch Code (STATE - City - Locality):', `IN - ${defaultCity || 'City'} - Main Center`);
    if (!branchCode) return;
    const tot = Number(window.prompt('Contracted Franchise Fee (₹):', '750000') || 750000);
    const paid = Number(window.prompt('LOI Token / Fee Received So Far (₹):', '100000') || 100000);
    await window.smyk854ConvertLeadToOnboarding(leadId, branchCode, tot, paid);
  };

  window.smyk854ConvertLeadToOnboarding = async function (leadId, branchCode, totalContracted, paidAmt) {
    const r = await apiPost854('/api/v854/franchise-leads/convert-onboarding', {
      leadId,
      branchCode,
      totalContracted,
      paidAmt
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not convert to onboarding.', true);
    notify854(r.mode === 'DIRECT_PHASE1_ONBOARDING_CREATED'
      ? `Created Phase-1 Onboarding Deal ${r.deal.id} (${branchCode})!`
      : r.message);
    const modal = document.getElementById('smyk854ModalHost');
    if (modal) modal.innerHTML = '';
    refreshHost854();
  };

  window.smyk854RerouteLead = async function (leadId, destination) {
    const r = await apiPost854('/api/v854/franchise-leads/reroute-misrouted', { leadId, destination });
    if (!r || !r.ok) return notify854((r && r.error) || 'Reroute failed.', true);
    notify854(`Rescued & routed to ${destination === 'TO_HIRING_TALENTOS' ? 'Smart Hiring Bench' : 'Student Admissions CRM'} (${r.targetRecordId})!`);
    const modal = document.getElementById('smyk854ModalHost');
    if (modal) modal.innerHTML = '';
    refreshHost854();
  };

  window.smyk854RunApiPull = async function (saveOnly) {
    const r = await apiPost854('/api/v854/franchise-leads/meritto-b2b-sync', {
      merittoSubdomain: (document.getElementById('smyk854ApiSubdomain') || {}).value || '',
      accessKey: (document.getElementById('smyk854ApiAccessKey') || {}).value || '',
      secretKey: (document.getElementById('smyk854ApiSecretKey') || {}).value || '',
      saveConfigOnly: Boolean(saveOnly)
    });
    if (!r) return notify854('Meritto B2B API sync error.', true);
    notify854(r.summary || r.message || 'Updated Meritto B2B configuration.', !r.ok);
    refreshHost854();
  };


  // ==========================================================================
  // SAMYAK v9.3.0 — COMPLETE FRANCHISE PORTAL ISSUES UI SUITE (ROWS 09–40 + ROW 06)
  // ==========================================================================
  // v12.1.50: never print an empty "()" when an installment has no UTR / date
  function cleanParen12150(v) { const t = String(v == null ? '' : v).trim(); return t ? ` (${esc(t)})` : ''; }
  function inr930(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function renderAutomationsAndWaTemplatesView930(data) {
    const templates = data.waTemplates || [];
    const rules = data.automations5Stage || [];
    return `
      <div class="smyk854-card" style="border-top:4px solid #7c3aed;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">⚡ 5-Stage Franchise Lead Lifecycle Automations (Row 40)</h3>
            <div style="font-size:11.8px;color:#475569;">Automated WhatsApp &amp; Timeline touchpoints on <strong>New Lead Registration (Day 0)</strong>, <strong>After 7 Days</strong>, <strong>After 15 Days</strong>, <strong>After 1 Month (30 Days)</strong>, and <strong>After Never Stage</strong>.</div>
          </div>
          <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930EvaluateAutomations()">▶ Evaluate &amp; Preview Due 7d / 15d / 30d Leads</button>
        </div>
        <div id="smyk930AutoEvalBox"></div>
        <div class="smyk854-table-card">
          <table class="smyk854-tbl">
            <thead><tr><th>Stage Trigger</th><th>Delay</th><th>Linked Editable WA Template</th><th>Status</th><th>Fired</th><th>Action</th></tr></thead>
            <tbody>
              ${rules.map(r => `
                <tr>
                  <td><strong>${esc(r.title)}</strong><div style="font-size:10.5px;color:#64748b;"><code>${esc(r.triggerKey)}</code></div></td>
                  <td><strong>${r.delayDays === 0 ? 'Instant' : `+${r.delayDays} Days`}</strong></td>
                  <td>
                    <select id="smyk930RuleTpl_${esc(r.ruleId)}" class="smyk854-sel">
                      ${templates.map(t => `<option value="${esc(t.templateId)}" ${t.templateId === r.templateId ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                    </select>
                  </td>
                  <td><span class="smyk854-pill" style="background:${r.enabled !== false ? '#dcfce7;color:#166534' : '#fee2e2;color:#991b1b'};">${r.enabled !== false ? '🟢 Active' : '⚪ Paused'}</span></td>
                  <td><strong>${r.firedCount || 0}</strong></td>
                  <td>
                    <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930UpdateAutomationRule('${esc(r.ruleId)}', ${r.enabled !== false ? 'true' : 'false'}, true)">💾 Save Template</button>
                    <button type="button" class="smyk854-btn" onclick="window.smyk930UpdateAutomationRule('${esc(r.ruleId)}', ${r.enabled !== false ? 'false' : 'true'}, false)">${r.enabled !== false ? 'Pause' : 'Enable'}</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="smyk854-card" style="border-top:4px solid #16a34a;">
        <h3 style="margin:0 0 6px;font-size:15.5px;">💬 Editable WhatsApp Message Templates (Row 39)</h3>
        <div style="font-size:11.8px;color:#475569;margin-bottom:10px;">Supports dynamic variables: <code>{{name}}</code>, <code>{{city}}</code>, <code>{{owner}}</code>, <code>{{booklet_link}}</code>, <code>{{video_link}}</code>, <code>{{workflow_link}}</code>.</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:10px;">
          ${templates.map(t => `
            <div style="border:1px solid #cbd5e1;border-radius:10px;padding:10px;background:#f8fafc;">
              <input id="smyk930TplName_${esc(t.templateId)}" class="smyk854-inp" style="font-weight:800;margin-bottom:6px;" value="${esc(t.name)}" />
              <textarea id="smyk930TplBody_${esc(t.templateId)}" class="smyk854-inp" rows="4">${esc(t.body)}</textarea>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
                <span style="font-size:10.5px;color:#64748b;">ID: <code>${esc(t.templateId)}</code></span>
                <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930SaveTemplateCard('${esc(t.templateId)}')">💾 Save WA Template</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  window.smyk930MoveFileToStep2Timeline = async function () {
    ST854.timelineUpload.fileName = ST854.leadsUpload.fileName;
    ST854.timelineUpload.base64Data = ST854.leadsUpload.base64Data;
    ST854.timelineUpload.csvText = ST854.leadsUpload.csvText;
    ST854.timelineUpload.sheetName = ST854.leadsUpload.sheetName;
    ST854.syncTab = 'STEP2_TIMELINE';
    await window.smyk854RunPreviewMapper('TIMELINE');
  };

  window.smyk930SaveEditedContact = async function (leadId) {
    const nm = (document.getElementById('smyk930EditName') || {}).value || '';
    const mb = (document.getElementById('smyk930EditMob') || {}).value || '';
    const em = (document.getElementById('smyk930EditEmail') || {}).value || '';
    const ct = (document.getElementById('smyk930EditCity') || {}).value || '';
    const st = (document.getElementById('smyk930EditState') || {}).value || '';
    const r = await apiPost854('/api/v854/franchise-leads/edit-contact', {
      leadId, investorName: nm, mobile10: mb, email: em, city: ct, state: st
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Failed to update contact.', true);
    if (r.unmaskedMobile) {
      ST854.unmaskedMap[leadId] = { mobile10: r.unmaskedMobile, expiresAt: Date.now() + 45000 };
    }
    ST854.drawerShowEditContact = false;
    notify854(`Updated contact for ${r.investorName} (${r.mobileMasked})!`);
    pinWorkedLeadRowV12143(leadId);
    await window.openFranchiseLead360V854(leadId, true);
    refreshHost854();
  };

  window.smyk930SubmitPastedTimeline = async function (leadId) {
    const raw = (document.getElementById('smyk930RawTimelinePaste') || {}).value || '';
    const r = await apiPost854('/api/v854/franchise-leads/paste-meritto-timeline', { leadId, rawTimelineText: raw });
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not parse pasted timeline.', true);
    ST854.drawerShowPasteTimeline = false;
    notify854(`Stitched ${r.addedCount} new timeline touchpoints (${r.totalTimelineCount} total)!`);
    pinWorkedLeadRowV12143(leadId);
    await window.openFranchiseLead360V854(leadId, true);
    refreshHost854();
  };

  window.smyk930ShareLeadCollateral = async function (leadId, collateralType) {
    const r = await apiPost854('/api/v93/franchise/share-collateral', { leadId, collateralType });
    if (!r || !r.ok) return notify854((r && r.error) || 'Share failed.', true);
    notify854(`Ready to send ${r.title} via WhatsApp!`);
    pinWorkedLeadRowV12143(leadId);
    const curLead = (ST854.activeDrawerLeadRes && ST854.activeDrawerLeadRes.lead && ST854.activeDrawerLeadRes.lead.leadId === leadId)
      ? ST854.activeDrawerLeadRes.lead
      : ((ST854.lastData && Array.isArray(ST854.lastData.items) ? ST854.lastData.items.find(x => x.leadId === leadId) : null) || {});
    const phoneRaw = r.mobile10 || r.phone || curLead.mobile10 || curLead.mobile || (ST854.unmaskedMap[leadId] && ST854.unmaskedMap[leadId].mobile10) || '';
    const tplMap = { BOOKLET: 'FRAN_BOOKLET', PARTNER_VIDEO: 'FRAN_PARTNER_VIDEO', ONB_WORKFLOW: 'FRAN_UNIT_VS_MASTER' };
    if (typeof window.openWhatsAppQuickSendPopoverV1058 === 'function') {
      window.openWhatsAppQuickSendPopoverV1058({
        phone: phoneRaw,
        name: curLead.name || r.leadName || 'Investor',
        city: curLead.city || curLead.state || '',
        leadId,
        context: 'FRANCHISE',
        templateId: tplMap[collateralType] || 'FRAN_BOOKLET',
        text: r.message || ''
      });
    } else if (r.waUrl) {
      window.open(r.waUrl, '_blank', 'noopener');
    }
    if (ST854.activeDrawerLeadRes && ST854.activeDrawerLeadRes.lead && ST854.activeDrawerLeadRes.lead.leadId === leadId) {
      await window.openFranchiseLead360V854(leadId, true);
    } else {
      refreshHost854();
    }
  };

  window.smyk930SendCustomWaProposal = async function (leadId, channel) {
    const bodyTxt = (document.getElementById('smyk930CustomWaBody') || {}).value || '';
    const tplId = (document.getElementById('smyk930DrawerTplSel') || {}).value || '';
    const modelCode = (document.getElementById('smyk854PropModelSel') || {}).value || 'UNIT_FOFO';
    const r = await apiPost854('/api/v854/franchise-leads/send-proposal', {
      leadId, channel, franchiseModel: modelCode, templateId: tplId, customMessage: bodyTxt
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not send message.', true);
    notify854(`Logged in 360° Timeline! Launching ${channel}...`);
    if (channel === 'EMAIL' && r.mailtoLaunchUrl) window.open(r.mailtoLaunchUrl, '_blank');
    else if (r.whatsappLaunchUrl) window.open(r.whatsappLaunchUrl, '_blank');
    await window.openFranchiseLead360V854(leadId, true);
  };

  window.smyk930SaveCurrentWaTemplate = async function (templateId, name) {
    const bodyTxt = (document.getElementById('smyk930CustomWaBody') || {}).value || '';
    const r = await apiPost854('/api/v93/franchise/wa-templates', { templateId, name, body: bodyTxt });
    if (!r || !r.ok) return notify854((r && r.error) || 'Failed to save template.', true);
    notify854(`Saved WhatsApp template "${name}"!`);
  };

  window.smyk930SaveTemplateCard = async function (templateId) {
    const name = (document.getElementById('smyk930TplName_' + templateId) || {}).value || templateId;
    const body = (document.getElementById('smyk930TplBody_' + templateId) || {}).value || '';
    const r = await apiPost854('/api/v93/franchise/wa-templates', { templateId, name, body });
    if (!r || !r.ok) return notify854((r && r.error) || 'Failed to save WA template.', true);
    notify854(`Updated WhatsApp template "${name}"!`);
    refreshHost854();
  };

  window.smyk930UpdateAutomationRule = async function (ruleId, enabled, keepEnabled) {
    const tplEl = document.getElementById('smyk930RuleTpl_' + ruleId);
    const payload = { ruleId, templateId: tplEl ? tplEl.value : undefined };
    if (!keepEnabled) payload.enabled = enabled;
    const r = await apiPost854('/api/v93/franchise/automations', payload);
    if (!r || !r.ok) return notify854((r && r.error) || 'Automation update failed.', true);
    notify854(`Updated automation rule ${ruleId}!`);
    refreshHost854();
  };

  window.smyk930EvaluateAutomations = async function () {
    const r = await apiPost854('/api/v93/franchise/automations/evaluate', {});
    if (!r || !r.ok) return notify854('Evaluation failed.', true);
    const ec = r.eligibleCountsByStage || {};
    const box = document.getElementById('smyk930AutoEvalBox');
    if (box) {
      box.innerHTML = `<div style="margin-bottom:10px;padding:10px;background:#eff6ff;border:1px solid #93c5fd;border-radius:8px;font-size:12px;">
        <strong>Evaluated Active Queue:</strong> Day-0 New: <strong>${ec.NEW_LEAD_DAY0 || 0}</strong> · +7 Days: <strong>${ec.AFTER_7_DAYS || 0}</strong> · +15 Days: <strong>${ec.AFTER_15_DAYS || 0}</strong> · +1 Month (30d): <strong>${ec.AFTER_30_DAYS || 0}</strong> · After Never Stage: <strong>${ec.AFTER_NEVER_STAGE || 0}</strong>
      </div>`;
    }
  };

  window.smyk930MarkCourseComplete = async function (enrolmentId) {
    const r = await apiPost854('/api/v93/franchise/cert-course-completion', { enrolmentId, status: 'COMPLETED' });
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not update course completion.', true);
    notify854(`Verified Course Completion for ${enrolmentId} — Dual Certificate Gate Unlocked!`);
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  // ==========================================================================
  // FRANCHISE TOP-TAB SUB-MODULES RENDERER (`window.renderFranchiseSuiteTabV930`)
  // ==========================================================================
  window.renderFranchiseSuiteTabV930 = async function (subTabId, hostId) {
    const host = typeof hostId === 'string' ? document.getElementById(hostId) : hostId;
    if (!host) return;
    host.innerHTML = `<div class="smyk854-wrap"><div class="smyk854-card">Loading Franchise Suite (${esc(subTabId)})...</div></div>`;

    if (subTabId === 'PARTNER_AI_CALLER') {
      const aiData = await apiGet854('/api/v93/franchise/partner-ai-caller', {});
      if (!aiData || !aiData.ok) {
        host.innerHTML = `<div class="smyk854-card"><h3>Restricted</h3><p>${esc((aiData && aiData.error) || 'Unable to load Partner AI Caller.')}</p></div>`;
        return;
      }
      const defBr = (aiData.oldDormantLeads && aiData.oldDormantLeads[0] && aiData.oldDormantLeads[0].branch) || 'HR - Gurugram - New Colony';
      host.innerHTML = `
        <div class="smyk854-wrap">
          <div class="smyk854-card" style="border-top:4px solid #7c3aed;">
            <h3 style="margin:0 0 6px;font-size:17px;">🤖 Partner-Distributed AI Calling Agent for Old &amp; Dormant Branch Leads (Row 11)</h3>
            <div style="font-size:12px;color:#475569;margin-bottom:12px;">${esc(aiData.voiceModel)} · Strictly branch-isolated so each Partner Owner revives only their own center's old student enquiries.</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;background:#faf5ff;padding:12px;border-radius:10px;margin-bottom:12px;">
              <input id="smyk930AiBr" class="smyk854-inp" value="${esc(defBr)}" placeholder="Partner Branch Code *" ${aiData.mode === 'PARTNER_SELF_BRANCH_AI_CALLER' ? 'readonly' : ''} />
              <input id="smyk930AiCnt" type="number" class="smyk854-inp" value="${Math.min(25, aiData.oldDormantLeadsCount || 25)}" placeholder="Leads to Call" />
              <select id="smyk930AiLang" class="smyk854-sel">
                <option value="Hinglish (Polite Counselor Voice)">Hinglish (Polite Counselor Voice)</option>
                <option value="Hindi (Devanagari Warm Pitch)">Hindi (Warm Career Pitch)</option>
                <option value="English (Professional Pitch)">English (Professional Pitch)</option>
              </select>
              <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930LaunchPartnerAiBatch()">🚀 Launch AI Old-Lead Revival Calls</button>
            </div>
            ${(aiData.recentBatches && aiData.recentBatches.length) ? `
              <div style="margin-bottom:10px;font-size:12px;color:#166534;background:#f0fdf4;padding:8px 10px;border-radius:8px;">
                <strong>Recent AI Calling Campaigns:</strong> ${aiData.recentBatches.map(b => `${esc(b.batchId)} (${esc(b.branchCode)} · ${b.queuedLeadsCount} leads · ${esc(b.status)})`).join(' | ')}
              </div>
            ` : ''}
            <div class="smyk854-table-card">
              <table class="smyk854-tbl">
                <thead><tr><th>Lead ID</th><th>Student Name</th><th>Phone</th><th>Partner Branch</th><th>Course Interest</th><th>Old Stage</th><th>Enquiry Date</th></tr></thead>
                <tbody>
                  ${(aiData.oldDormantLeads || []).map(l => `
                    <tr>
                      <td><code>${esc(l.leadId)}</code></td>
                      <td><strong>${esc(l.studentName)}</strong></td>
                      <td><code>${esc(l.mobileMasked)}</code></td>
                      <td>${esc(l.branch)}</td>
                      <td>${esc(l.course)}</td>
                      <td><span class="smyk854-pill" style="background:#fef3c7;color:#92400e;">${esc(l.stage)}</span></td>
                      <td>${esc(l.createdDate)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (subTabId === 'FASTTRACK_SPLIT_ADM') {
      const adData = await apiGet854('/api/v93/franchise/admissions-addons', {});
      const ftList = (adData && adData.fastTrackAdmissions) || [];
      const spList = (adData && adData.splitPaymentAdmissions) || [];
      host.innerHTML = `
        <div class="smyk854-wrap">
          <!-- Row 09: Fast-Track Course Completion (+Custom Additional Fee > 0) -->
          <div class="smyk854-card" style="border-top:4px solid #059669;">
            <h3 style="margin:0 0 6px;font-size:16.5px;">⚡ New Admission — Fast-Track Course Completion Mapping (Row 09 · Any Additional Fee &gt; ₹0)</h3>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">Map urgent / fast-track course completion at admission time with any custom additional fee strictly greater than ₹0, and auto-link with Certificate Course Completion gate.</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;background:#f0fdf4;padding:12px;border-radius:10px;margin-bottom:12px;">
              <input id="smyk930FtName" class="smyk854-inp" placeholder="Student Full Name *" />
              <input id="smyk930FtCourse" class="smyk854-inp" placeholder="Course Name (e.g. TallyPrime + GST) *" />
              <input id="smyk930FtBranch" class="smyk854-inp" placeholder="Branch Code" value="RJ - Jaipur - Vaishali Nagar" />
              <input id="smyk930FtBase" type="number" class="smyk854-inp" placeholder="Standard Course Fee ₹" value="12000" />
              <input id="smyk930FtExtra" type="number" class="smyk854-inp" placeholder="Fast-Track Additional Fee ₹ (> 0) *" value="2500" />
              <input id="smyk930FtDays" type="number" class="smyk854-inp" placeholder="Target Fast-Track Days" value="25" />
              <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930SubmitFastTrack()">➕ Map Fast-Track Admission</button>
            </div>
            <div class="smyk854-table-card">
              <table class="smyk854-tbl">
                <thead><tr><th>Fast-Track ID</th><th>Enrolment ID</th><th>Student &amp; Branch</th><th>Course</th><th>Target Days</th><th>Base Fee</th><th>Fast-Track Add-On</th><th>Total Mapped</th></tr></thead>
                <tbody>
                  ${ftList.length === 0 ? `<tr><td colspan="8" style="text-align:center;color:#64748b;padding:14px;">No Fast-Track admissions logged in this session yet — add one above.</td></tr>` : ftList.map(f => `
                    <tr>
                      <td><code>${esc(f.fastTrackId)}</code></td>
                      <td><code>${esc(f.enrolmentId)}</code></td>
                      <td><strong>${esc(f.studentName)}</strong><div style="font-size:11px;color:#64748b;">${esc(f.branchCode)}</div></td>
                      <td>${esc(f.courseName)}</td>
                      <td>${f.fastTrackTargetDays} Days</td>
                      <td>${inr930(f.baseCourseFeeRs)}</td>
                      <td style="color:#059669;font-weight:800;">+${inr930(f.fastTrackFeeRs)}</td>
                      <td><strong>${inr930(f.totalMappedFeeRs)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Row 10: 2-Student Combined Payment Split Facility -->
          <div class="smyk854-card" style="border-top:4px solid #2563eb;">
            <h3 style="margin:0 0 6px;font-size:16.5px;">💳 2-Student Combined Payment Split Facility (Row 10 · 1 Payment / UTR Split Across 2 Admissions)</h3>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">When a parent/payer makes a single combined UPI/NEFT payment for 2 students together, split the single UTR cleanly into 2 linked student receipts.</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;background:#eff6ff;padding:12px;border-radius:10px;margin-bottom:12px;">
              <input id="smyk930Sp1Name" class="smyk854-inp" placeholder="Student 1 Name *" />
              <input id="smyk930Sp1Course" class="smyk854-inp" placeholder="Student 1 Course" value="Python Full Stack" />
              <input id="smyk930Sp1Amt" type="number" class="smyk854-inp" placeholder="Student 1 Split ₹ *" value="8000" />
              <input id="smyk930Sp2Name" class="smyk854-inp" placeholder="Student 2 Name *" />
              <input id="smyk930Sp2Course" class="smyk854-inp" placeholder="Student 2 Course" value="Graphic Designing" />
              <input id="smyk930Sp2Amt" type="number" class="smyk854-inp" placeholder="Student 2 Split ₹ *" value="7000" />
              <input id="smyk930SpTot" type="number" class="smyk854-inp" placeholder="Total Combined Paid ₹ *" value="15000" />
              <input id="smyk930SpUtr" class="smyk854-inp" placeholder="Shared UTR / Txn Ref *" />
              <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930SubmitSplit2()">➗ Split Payment Across 2 Students</button>
            </div>
            <div class="smyk854-table-card">
              <table class="smyk854-tbl">
                <thead><tr><th>Split ID &amp; UTR</th><th>Combined Paid</th><th>Student 1 Allocation</th><th>Student 2 Allocation</th><th>Branch &amp; Timestamp</th></tr></thead>
                <tbody>
                  ${spList.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:14px;">No 2-student split payments logged yet — split a combined UTR above.</td></tr>` : spList.map(s => `
                    <tr>
                      <td><strong>${esc(s.splitId)}</strong><div style="font-size:11px;color:#1d4ed8;">UTR: <code>${esc(s.sharedUtrOrRef)}</code></div></td>
                      <td style="font-weight:900;">${inr930(s.totalCombinedPaidRs)}</td>
                      <td><strong>${esc(s.student1.studentName)}</strong> (${esc(s.student1.course)}) · <span style="color:#059669;font-weight:800;">${inr930(s.student1.allocatedAmountRs)}</span> [<code>${esc(s.student1.childReceiptNo)}</code>]</td>
                      <td><strong>${esc(s.student2.studentName)}</strong> (${esc(s.student2.course)}) · <span style="color:#059669;font-weight:800;">${inr930(s.student2.allocatedAmountRs)}</span> [<code>${esc(s.student2.childReceiptNo)}</code>]</td>
                      <td style="font-size:11px;">${esc(s.branchCode)}<div>${esc(s.createdAtIst)}</div></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (subTabId === 'SALES_TEAM_PERF') {
      const sp = await apiGet854('/api/v93/franchise/sales-performance', {});
      const execs = (sp && sp.executives) || [];
      host.innerHTML = `
        <div class="smyk854-wrap">
          <div class="smyk854-card" style="border-top:4px solid #2563eb;">
            <h3 style="margin:0 0 6px;font-size:17px;">📈 Franchise Sales Team Performance Dashboard (Row 21)</h3>
            <div style="font-size:12px;color:#475569;margin-bottom:12px;">Live individual Franchise Sales Executive tracking: Active Leads, HighInterest/Hot Pipeline, Calls Logged, Due Follow-Ups, Booklets/Proposals Shared, Onboarding Closures, Fee Booked/Collected &amp; March-2026 Incentives.</div>
            <div class="smyk854-table-card">
              <table class="smyk854-tbl">
                <thead><tr><th>Sales Executive</th><th>Status</th><th>Active Leads</th><th>Hot / HighInterest</th><th>Interested</th><th>Calls Logged</th><th>Due Follow-Ups</th><th>Booklets / Pitches</th><th>Deals Closed</th><th>Fee Booked</th><th>Fee Collected</th><th>Incentive</th></tr></thead>
                <tbody>
                  ${execs.map(e => `
                    <tr>
                      <td><strong>${esc(e.executiveName)}</strong><div style="font-size:10.5px;color:#64748b;">${esc(e.email)}</div></td>
                      <td><span class="smyk854-pill" style="background:${e.isActiveStaff ? '#dcfce7;color:#166534' : '#fef3c7;color:#92400e'};">${e.isActiveStaff ? 'Active BDM' : 'Legacy Pool'}</span></td>
                      <td><strong>${(e.activeLeads || 0).toLocaleString('en-IN')}</strong></td>
                      <td style="color:#dc2626;font-weight:800;">${e.hotHighInterest || 0}</td>
                      <td>${e.interestedLeads || 0}</td>
                      <td>${(e.totalCallsLogged || 0).toLocaleString('en-IN')}</td>
                      <td style="color:#b45309;font-weight:800;">${e.dueFollowUps || 0}</td>
                      <td>${e.proposalsAndBookletsSent || 0}</td>
                      <td style="color:#059669;font-weight:900;">${Math.max(e.dealsClosedCrm || 0, e.onboardingDealsClosed || 0)}</td>
                      <td><strong>${inr930(e.franchiseFeeBookedRs)}</strong></td>
                      <td style="color:#059669;font-weight:800;">${inr930(e.franchiseFeeCollectedRs)}</td>
                      <td style="color:#7c3aed;font-weight:900;">${inr930(e.projectedIncentiveRs)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (subTabId === 'ONBOARDING_EXCEL_30') {
      return window.renderFranchiseOnboardingLiveV2Dashboard(hostId, false);
    }

    const suite = await apiGet854('/api/v93/franchise/suite', {});
    if (!suite || !suite.ok) {
      host.innerHTML = `<div class="smyk854-card"><h3>Access Restricted</h3><p>${esc((suite && suite.error) || 'Could not load Franchise Suite.')}</p></div>`;
      return;
    }
    ST854.suite930Cache = suite;
    const kp = suite.kpis || {};

    if (subTabId === 'FEE_INSTALLMENTS_10') {
      const accs = suite.franchiseFeeAccounts || [];
      window.__smyk998FeeAccsCache = accs;
      host.innerHTML = `
        <div class="smyk854-wrap">
          <div class="smyk854-card" style="border-top:4px solid #059669;">
            <h3 style="margin:0 0 6px;font-size:17px;">💰 Franchise Fee &amp; Installment Payment Tracking System (Editable Existing Entries · Mandatory New Entry Fields)</h3>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">Agreed Fee: <strong>${inr930(kp.totalAgreedFranchiseFeeRs)}</strong> · Received: <strong style="color:#059669;">${inr930(kp.totalReceivedFranchiseFeeRs)}</strong> · Pending Balance: <strong style="color:#dc2626;">${inr930(kp.totalPendingFranchiseFeeRs)}</strong> across ${accs.length} Partner Accounts.</div>
            <div id="smyk998FeeFormCard" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:7px;background:#f0fdf4;padding:11px;border-radius:10px;margin-bottom:12px;border:1px solid #86efac;">
              <label class="smyk12150-fld"><span>Account ID (leave blank for a new entry)</span><input id="smyk930FeeId" class="smyk854-inp" placeholder="Account ID (blank = New Entry)" /></label>
              <label class="smyk12150-fld"><span>Partner name *</span><input id="smyk930FeePartner" class="smyk854-inp" required placeholder="Partner Name *" /></label>
              <label class="smyk12150-fld"><span>Branch / City *</span><input id="smyk930FeeBranch" class="smyk854-inp" required placeholder="Branch / City *" /></label>
              <label class="smyk12150-fld"><span>Agreed franchise fee (₹) *</span><input id="smyk930FeeAgreed" type="number" class="smyk854-inp" required placeholder="Agreed Fee ₹ *" value="500000" /></label>
              <label class="smyk12150-fld"><span>Token booking (₹) *</span><input id="smyk930FeeToken" type="number" class="smyk854-inp" required placeholder="Token Booking ₹ *" /></label>
              <label class="smyk12150-fld"><span>Royalty % *</span><input id="smyk930FeeRoyPct" type="number" class="smyk854-inp" required placeholder="Royalty % *" value="15" /></label>
              <label class="smyk12150-fld"><span>New installment (₹)</span><input id="smyk930FeeInstAmt" type="number" class="smyk854-inp" placeholder="New Installment ₹ *" /></label>
              <label class="smyk12150-fld"><span>UTR / receipt ref *</span><input id="smyk930FeeUtr" class="smyk854-inp" required placeholder="UTR / Receipt Ref *" /></label>
              <label class="smyk12150-fld"><span>Receipt proof (URL / ref) *</span><input id="smyk930FeeProof" class="smyk854-inp" required placeholder="Receipt Proof URL / Ref *" /></label>
              <label class="smyk12150-fld"><span>Next payment due date *</span><input id="smyk930FeeDue" type="date" class="smyk854-inp" required title="Next Payment Due Date *" /></label>
              <label class="smyk12150-fld"><span>18% GST status *</span><select id="smyk930FeeGstSt" class="smyk854-sel">
                <option value="Pending">18% GST: Pending *</option>
                <option value="Partial GST Received">18% GST: Partial Received</option>
                <option value="Paid (18% GST Settled)">18% GST: Paid &amp; Settled</option>
              </select></label>
              <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930SaveFeeInstallment()">💾 Save New / Edited Entry</button>
            </div>
            <div class="smyk854-table-card">
              <table class="smyk854-tbl">
                <thead><tr><th>ID &amp; Partner</th><th>Branch &amp; Royalty %</th><th>Agreed Fee</th><th>Token Booking</th><th>Total Received</th><th>Pending Fee</th><th>18% GST &amp; Status</th><th>Installments &amp; Proofs</th><th>Due Date &amp; Agreement Verify</th><th>Actions</th></tr></thead>
                <tbody>
                  ${accs.slice(0, 80).map(a => `
                    <tr>
                      <td><code>${esc(a.accountId)}</code><div><strong>${esc(a.partnerName)}</strong></div></td>
                      <td><strong>${esc(a.branchCode || a.city)}</strong><div style="font-size:10.5px;color:#1d4ed8;">Royalty: ${a.royaltyPct || 15}%</div></td>
                      <td><strong>${inr930(a.agreedFranchiseFeeRs)}</strong></td>
                      <td>${inr930(a.tokenAmountRs)}<div style="font-size:10px;color:#64748b;">${esc(a.tokenDate || '')}</div></td>
                      <td style="color:#059669;font-weight:800;">${inr930(a.totalReceivedRs)}</td>
                      <td style="color:${Number(a.pendingFeeRs) > 0 ? '#dc2626' : '#059669'};font-weight:900;">${inr930(a.pendingFeeRs)}</td>
                      <td>${inr930(a.gstAmountRs)}<div><span class="smyk854-pill" style="background:#eff6ff;color:#1e40af;">${esc(a.gstPaymentStatus)}</span></div></td>
                      <td style="font-size:11px;">
                        ${(a.installments || []).map(i => `<div>• <b>${esc(i.instNo)}:</b> ${inr930(i.amountRs)}${cleanParen12150(i.utrOrRef)} ${i.proofUrl ? `<a href="${esc(i.proofUrl)}" target="_blank">📎 Proof</a>` : ''}</div>`).join('')}
                      </td>
                      <td style="font-size:11px;">
                        Due: <strong>${esc(a.nextDueDate || 'Clear')}</strong>
                        <div style="margin-top:2px;"><span class="smyk854-pill" style="background:${/verified \(agreement/i.test(a.agreementVerificationStatus || '') ? '#dcfce7;color:#166534' : '#fef3c7;color:#92400e'};">${esc(a.agreementVerificationStatus)}</span></div>
                      </td>
                      <td style="white-space:nowrap;">
                        <div style="display:flex;flex-direction:column;gap:4px;">
                          <button type="button" class="smyk854-btn smyk854-btn-primary" style="padding:3px 7px;font-size:10.8px;" onclick="window.smyk998EditFeeAccount('${esc(a.accountId)}')">✏️ Edit Entry</button>
                          ${Number(a.pendingFeeRs) > 0 ? `<button type="button" class="smyk854-btn" style="padding:3px 7px;font-size:10.8px;" onclick="window.smyk930RemindFeeAccount('${esc(a.accountId)}')">🔔 Remind (${a.remindersSentCount || 0})</button>` : '<span style="font-size:10.5px;color:#059669;font-weight:800;">✓ Settled</span>'}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (subTabId === 'ROYALTY_STATUS_95') {
      const rows = suite.royaltyStatusLedger || [];
      window.__smyk998RoyaltyCache = rows;
      host.innerHTML = `
        <div class="smyk854-wrap">
          <div class="smyk854-card" style="border-top:4px solid #2563eb;">
            <h3 style="margin:0 0 6px;font-size:17px;">💳 Partner Royalty Status, Payment History &amp; Pending Dues Dashboard (${rows.length} Branches · Editable &amp; Mandatory New Entry)</h3>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">Total Outstanding Royalty Tracked: <strong style="color:#dc2626;">${inr930(kp.totalRoyaltyOutstandingRs)}</strong> · Early-Pay Policy: 11% Paid ≤ 3rd · 15% Paid ≥ 4th.</div>
            ${suite.mode !== 'PARTNER_ISOLATED' ? `
              <div id="smyk998RoyaltyFormCard" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:8px;background:#eff6ff;padding:11px;border-radius:10px;margin-bottom:12px;border:1px solid #93c5fd;">
                <input id="smyk930RoyIdSel" class="smyk854-inp" placeholder="Royalty ID (blank = New Entry)" />
                <input id="smyk930RoyBranch" class="smyk854-inp" required placeholder="Partner Branch *" />
                <input id="smyk930RoyCity" class="smyk854-inp" required placeholder="City *" />
                <input id="smyk930RoyState" class="smyk854-inp" required placeholder="State *" />
                <input id="smyk930RoyPct" type="number" class="smyk854-inp" required placeholder="Royalty Slab % *" value="15" />
                <input id="smyk930RoyBilled" type="number" class="smyk854-inp" required placeholder="Total Billed ₹ *" />
                <input id="smyk930RoyPayAmt" type="number" class="smyk854-inp" required placeholder="Payment Received ₹ *" />
                <input id="smyk930RoyDate" type="date" class="smyk854-inp" required title="Last Paid Date *" />
                <select id="smyk930RoyStatus" class="smyk854-sel">
                  <option value="Settled / Clear">Settled / Clear</option>
                  <option value="Overdue / Follow-Up">Overdue / Follow-Up</option>
                  <option value="Partial Paid">Partial Paid</option>
                </select>
                <input id="smyk930RoyRem" class="smyk854-inp" required placeholder="UTR / Follow-Up Remark *" />
                <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930RecordRoyaltyPayment()">💾 Save New / Edited Royalty</button>
              </div>
            ` : ''}
            <div class="smyk854-table-card">
              <table class="smyk854-tbl">
                <thead><tr><th>ID</th><th>Partner Branch</th><th>City / State</th><th>Slab %</th><th>Total Billed</th><th>Total Paid</th><th>Outstanding Due</th><th>Last Paid</th><th>Status &amp; Remarks</th>${suite.mode !== 'PARTNER_ISOLATED' ? '<th>Actions</th>' : ''}</tr></thead>
                <tbody>
                  ${rows.map(r => `
                    <tr>
                      <td><code>${esc(r.royaltyId)}</code></td>
                      <td><strong>${esc(r.branchCode)}</strong></td>
                      <td>${esc(r.city)} · ${esc(r.state)}</td>
                      <td><strong>${r.royaltyPct || 15}%</strong></td>
                      <td>${inr930(r.totalRoyaltyBilledRs)}</td>
                      <td style="color:#059669;font-weight:800;">${inr930(r.totalRoyaltyPaidRs)}</td>
                      <td style="color:${Number(r.outstandingBalanceRs) > 0 ? '#dc2626' : '#059669'};font-weight:900;">${inr930(r.outstandingBalanceRs)}</td>
                      <td>${esc(r.lastPaidDate || '—')}</td>
                      <td style="max-width:240px;font-size:11px;">
                        <span class="smyk854-pill" style="background:${Number(r.outstandingBalanceRs) <= 0 ? '#dcfce7;color:#166534' : '#fee2e2;color:#991b1b'};">${esc(r.status)}</span>
                        ${r.remarks ? `<div style="margin-top:3px;color:#475569;">${esc(r.remarks)}</div>` : ''}
                      </td>
                      ${suite.mode !== 'PARTNER_ISOLATED' ? `
                        <td>
                          <button type="button" class="smyk854-btn smyk854-btn-primary" style="padding:3px 8px;font-size:10.8px;" onclick="window.smyk998EditRoyaltyRow('${esc(r.royaltyId)}')">✏️ Edit Entry</button>
                        </td>
                      ` : ''}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (subTabId === 'PARTNER_INVENTORY_POD') {
      const cat = suite.inventoryCatalog || [];
      const disps = suite.inventoryDispatches || [];
      window.__smyk998DispatchesCache = disps;
      const dispStatuses = ['Dispatched', 'In Transit', 'Delivered', 'Pending', 'Returned'];
      host.innerHTML = `
        <div class="smyk854-wrap">
          <div class="smyk854-card" style="border-top:4px solid #d97706;">
            <h3 style="margin:0 0 6px;font-size:17px;">📦 Partner Inventory, Welcome Kits, Consumption &amp; Courier POD Tracker (Row 20 &amp; R71 Editable POD Log)</h3>
            ${suite.mode !== 'PARTNER_ISOLATED' ? `
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;background:#fffbeb;padding:11px;border-radius:10px;margin-bottom:12px;">
                <select id="smyk930InvSku" class="smyk854-sel">
                  ${cat.map(c => `<option value="${esc(c.sku)}">${esc(c.itemName)} (HQ Stock: ${c.availableHqStock})</option>`).join('')}
                </select>
                <select id="smyk930InvAct" class="smyk854-sel">
                  <option value="ISSUE_TO_PARTNER">📤 Issue HQ Stock to Partner</option>
                  <option value="STOCK_TRANSFER">🔁 Branch-to-Branch Stock Transfer</option>
                  <option value="RESTOCK_HQ">📥 Restock HQ Godown</option>
                  <option value="LOG_CONSUMPTION">📉 Log Partner Consumption</option>
                  <option value="REQUEST_REQUIREMENT">📝 Log Pending Partner Requirement</option>
                </select>
                <input id="smyk930InvBr" class="smyk854-inp" placeholder="Target Partner Branch / City *" />
                <input id="smyk930InvQty" type="number" class="smyk854-inp" value="5" placeholder="Qty *" />
                <input id="smyk930InvPod" class="smyk854-inp" placeholder="Courier POD / LR Tracking No" />
                <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930SubmitInventoryAction()">🚀 Record Inventory Movement</button>
              </div>
              <div class="smyk854-table-card" style="margin-bottom:14px;">
                <table class="smyk854-tbl">
                  <thead><tr><th>SKU</th><th>Item / Book / Kit Name</th><th>Partner Issue Rate</th><th>Available HQ Stock</th><th>Issued to Partners</th><th>Consumed</th><th>Pending Requirement</th></tr></thead>
                  <tbody>
                    ${cat.slice(0, 30).map(c => `
                      <tr>
                        <td><code>${esc(c.sku)}</code></td>
                        <td><strong>${esc(c.itemName)}</strong></td>
                        <td>${inr930(c.partnerIssuePriceRs)}</td>
                        <td style="font-weight:900;color:#059669;">${c.availableHqStock}</td>
                        <td>${c.issuedToPartnersQty}</td>
                        <td>${c.consumedQty}</td>
                        <td style="color:#b45309;font-weight:800;">${c.pendingRequirementQty}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}
            <h4 style="margin:8px 0;">🚚 Partner Dispatches, Stock Transfers &amp; Courier POD Log (${disps.length})</h4>
            ${suite.mode !== 'PARTNER_ISOLATED' ? `
              <div id="smyk998DispEditBar" style="display:none;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;background:#eff6ff;border:1.5px solid #60a5fa;padding:11px;border-radius:10px;margin-bottom:10px;">
                <input id="smyk998DispId" class="smyk854-inp" readonly style="background:#f1f5f9;font-weight:800;" />
                <input id="smyk998DispDate" type="date" class="smyk854-inp" title="Dispatch Date" />
                <input id="smyk998DispBranch" class="smyk854-inp" placeholder="Partner Branch / City *" />
                <input id="smyk998DispItem" class="smyk854-inp" placeholder="Item Description *" />
                <input id="smyk998DispQty" type="number" class="smyk854-inp" placeholder="Quantity *" />
                <input id="smyk998DispAmt" type="number" class="smyk854-inp" placeholder="Amount ₹" />
                <input id="smyk998DispMode" class="smyk854-inp" placeholder="Transfer / Courier Mode" />
                <input id="smyk998DispPod" class="smyk854-inp" placeholder="Courier POD Tracking No" />
                <select id="smyk998DispStatus" class="smyk854-sel">
                  ${dispStatuses.map(st => `<option value="${esc(st)}">${esc(st)}</option>`).join('')}
                </select>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk998SaveEditedDispatch()">💾 Save Dispatch</button>
                  <button type="button" class="smyk854-btn" onclick="document.getElementById('smyk998DispEditBar').style.display='none'">Cancel</button>
                </div>
              </div>
            ` : ''}
            <div class="smyk854-table-card">
              <table class="smyk854-tbl">
                <thead><tr><th>Dispatch ID</th><th>Date</th><th>Partner Branch / City</th><th>Item &amp; Qty</th><th>Amount</th><th>Transfer Mode</th><th>Courier POD No</th><th>Editable Status</th>${suite.mode !== 'PARTNER_ISOLATED' ? '<th>Edit</th>' : ''}</tr></thead>
                <tbody>
                  ${disps.slice(0, 65).map(d => `
                    <tr>
                      <td><code>${esc(d.dispatchId)}</code></td>
                      <td>${esc(d.dispatchDate)}</td>
                      <td><strong>${esc(d.branchOrCity)}</strong></td>
                      <td>${esc(d.itemDescription)} × <strong>${d.quantity}</strong></td>
                      <td>${inr930(d.amountRs)}</td>
                      <td>${esc(d.transferType || d.deliveryMode)}</td>
                      <td><code>${esc(d.podTrackingNo || '—')}</code></td>
                      <td>
                        ${suite.mode !== 'PARTNER_ISOLATED' ? `
                          <select class="smyk854-sel" style="padding:3px 6px;font-size:11px;font-weight:800;" onchange="window.smyk998QuickUpdateDispatchStatus('${esc(d.dispatchId)}', this.value)">
                            ${dispStatuses.map(st => `<option value="${esc(st)}" ${String(d.status || '').toLowerCase() === st.toLowerCase() ? 'selected' : ''}>${esc(st)}</option>`).join('')}
                          </select>
                        ` : `<span class="smyk854-pill" style="background:#dcfce7;color:#166534;">${esc(d.status)}</span>`}
                      </td>
                      ${suite.mode !== 'PARTNER_ISOLATED' ? `
                        <td><button type="button" class="smyk854-btn" style="padding:3px 8px;font-size:10.8px;" onclick="window.smyk998OpenEditDispatch('${esc(d.dispatchId)}')">✏️ Edit</button></td>
                      ` : ''}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (subTabId === 'SHOWS_INAUGURATIONS') {
      const shows = suite.showsAndInaugurations || [];
      window.__smyk930ShowsCache = shows;
      host.innerHTML = `
        <div class="smyk854-wrap">
          <div class="smyk854-card" style="border-top:4px solid #e11d48;">
            <h3 style="margin:0 0 6px;font-size:17px;">🎪 Franchise Shows, Exhibitions &amp; Branch Inaugurations Tracker (Row 18 · Auto-Closes on Follow-Up Completion)</h3>
            <div style="font-size:12px;color:#475569;margin-bottom:10px;">Record show/inauguration details &amp; partner interactions. <strong>Rule Active:</strong> As soon as follow-up is marked completed, status automatically becomes <code>Closed</code>.</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;background:#fff1f2;padding:11px;border-radius:10px;margin-bottom:12px;">
              <select id="smyk930ShwType" class="smyk854-sel">
                <option value="Franchise Show / Exhibition">🎪 Franchise Show / Exhibition</option>
                <option value="Branch Inauguration">🎀 Branch Inauguration</option>
              </select>
              <input id="smyk930ShwName" class="smyk854-inp" placeholder="City / Branch / Event Name *" />
              <input id="smyk930ShwDate" type="date" class="smyk854-inp" />
              <input id="smyk930ShwTeam" class="smyk854-inp" placeholder="Sales Team Assigned" value="Dev Rathore" />
              <input id="smyk930ShwNotes" class="smyk854-inp" placeholder="Partner Interactions &amp; Follow-Up Notes *" />
              <label style="display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;">
                <input id="smyk930ShwDone" type="checkbox" /> Follow-Up Completed (Auto-Close)
              </label>
              <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930SaveShowRecord()">➕ Save Show / Inauguration</button>
            </div>
            <div class="smyk854-table-card">
              <table class="smyk854-tbl">
                <thead><tr><th>ID</th><th>Type</th><th>City / Event</th><th>Date</th><th>Team Assigned</th><th>Partner Interactions</th><th>Follow-Up Status</th><th>Action</th></tr></thead>
                <tbody>
                  ${shows.map(s => `
                    <tr data-smyk930-show="${esc(s.recordId)}">
                      <td><code>${esc(s.recordId)}</code></td>
                      <td>${esc(s.eventType)}</td>
                      <td><strong>${esc(s.eventName)}</strong></td>
                      <td>${esc(s.eventDate)}</td>
                      <td>${esc(s.salesTeamAssigned)}</td>
                      <td style="font-size:11.5px;">${esc(s.partnerInteractions)}</td>
                      <td><span class="smyk854-pill" style="background:${s.followUpStatus === 'Closed' ? '#dcfce7;color:#166534' : '#fef3c7;color:#92400e'};font-weight:800;">${esc(s.followUpStatus)}</span></td>
                      <td>
                        <button type="button" class="smyk854-btn" style="padding:3px 8px;font-size:11px;" onclick="window.smyk930EditShowRow('${esc(s.recordId)}')">✏️ Edit</button>
                        ${s.followUpStatus !== 'Closed'
                          ? `<button type="button" class="smyk854-btn smyk854-btn-green" style="padding:3px 8px;font-size:11px;" onclick="window.smyk930CompleteShowFollowUp('${esc(s.recordId)}', this)">✓ Complete Follow-Up (Auto-Close)</button>`
                          : '✓ Closed'}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (subTabId === 'COLLATERAL_DOCS_VIDEOS') {
      const cd = suite.collateralDocs || {};
      const zeroBr = suite.zeroAdmissionBranches || [];
      host.innerHTML = `
        <div class="smyk854-wrap">
          <div class="smyk854-card" style="border-top:4px solid #059669;">
            <h3 style="margin:0 0 6px;font-size:17px;">📚 Direct Franchise Booklet, Partner Review Videos, Onboarding Workflow &amp; Readiness Checklists (Rows 14–17)</h3>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px;margin-top:10px;">
              <div style="border:1px solid #86efac;background:#f0fdf4;border-radius:12px;padding:12px;">
                <div style="font-weight:900;color:#166534;">📘 Row 14 · Official 24-Page Franchise Booklet</div>
                <div style="font-size:11.5px;color:#334155;margin:6px 0;">${esc((cd.booklet && cd.booklet.summary) || '')}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <a href="${esc((cd.booklet && cd.booklet.shareUrl) || '#')}" target="_blank" class="smyk854-btn">👁️ Open Booklet</a>
                  <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930QuickShareCollateralPrompt('BOOKLET')">📲 Share on WhatsApp</button>
                </div>
              </div>
              <div style="border:1px solid #93c5fd;background:#eff6ff;border-radius:12px;padding:12px;">
                <div style="font-weight:900;color:#1e40af;">📋 Row 16 · Partner Onboarding Workflow Document</div>
                <div style="font-size:11.5px;color:#334155;margin:6px 0;">${esc((cd.onboardingWorkflowDoc && cd.onboardingWorkflowDoc.summary) || '')}</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <a href="${esc((cd.onboardingWorkflowDoc && cd.onboardingWorkflowDoc.shareUrl) || '#')}" target="_blank" class="smyk854-btn">👁️ Open Workflow Doc</a>
                  <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930QuickShareCollateralPrompt('ONB_WORKFLOW')">📲 Share with Partner</button>
                </div>
              </div>
              <div style="border:1px solid #fcd34d;background:#fffbeb;border-radius:12px;padding:12px;">
                <div style="font-weight:900;color:#92400e;">✅ Row 17 · Zero-Admission Branch Readiness Checklist</div>
                <div style="font-size:11.5px;color:#334155;margin:6px 0;">Auto-triggered whenever a branch has 0 started admissions (${zeroBr.length} branches flagged below).</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <a href="${esc((cd.admissionChecklistDoc && cd.admissionChecklistDoc.shareUrl) || '#')}" target="_blank" class="smyk854-btn">👁️ Open Checklist</a>
                  <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930QuickShareCollateralPrompt('ADM_CHECKLIST')">📲 Share Checklist</button>
                </div>
              </div>
            </div>

            <!-- Row 15: Partner Video Reviews -->
            <h4 style="margin:14px 0 8px;">🎬 Row 15 · Partner Video Reviews (${(cd.partnerVideos || []).length})</h4>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:10px;">
              ${(cd.partnerVideos || []).map(v => `
                <div style="border:1px solid #cbd5e1;border-radius:10px;padding:10px;background:#ffffff;">
                  <div style="font-weight:800;font-size:12.5px;">🎬 ${esc(v.title)}</div>
                  <div style="font-size:11px;color:#64748b;margin:4px 0;">${esc(v.partnerName)} · ${esc(v.city)}</div>
                  <div style="display:flex;gap:6px;margin-top:6px;">
                    <a href="${esc(v.shareUrl)}" target="_blank" class="smyk854-btn">▶ Watch</a>
                    <button type="button" class="smyk854-btn smyk854-btn-green" onclick="window.smyk930QuickShareCollateralPrompt('PARTNER_VIDEO')">📲 Share Video</button>
                  </div>
                </div>
              `).join('')}
            </div>

            <!-- Upload / Update Official Workflow, Checklist or Video Link -->
            <div style="margin-top:14px;padding:11px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
              <div style="font-size:12.5px;font-weight:800;margin-bottom:6px;">⬆️ Upload / Update Official Booklet, Onboarding Workflow, Admission Checklist or Partner Video</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">
                <select id="smyk930DocSlot" class="smyk854-sel">
                  <option value="ONB_WORKFLOW">Onboarding Workflow Document (Row 16)</option>
                  <option value="ADM_CHECKLIST">Admission Readiness Checklist (Row 17)</option>
                  <option value="BOOKLET">24-Page Franchise Booklet (Row 14)</option>
                  <option value="PARTNER_VIDEO">Partner Video Review (Row 15)</option>
                </select>
                <input id="smyk930DocTitle" class="smyk854-inp" placeholder="Document / Video Title *" />
                <input id="smyk930DocUrl" class="smyk854-inp" placeholder="Google Drive / PDF / YouTube URL *" />
                <input id="smyk930DocSum" class="smyk854-inp" placeholder="Short Description" />
                <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930UploadCollateralDoc()">💾 Save &amp; Publish on Portal</button>
              </div>
            </div>

            <!-- Row 17: Auto-Triggered Zero-Admission Branches Table -->
            ${zeroBr.length ? `
              <h4 style="margin:14px 0 6px;color:#b45309;">🚨 Auto-Triggered Branches With 0 Started Admissions (${zeroBr.length})</h4>
              <div class="smyk854-table-card">
                <table class="smyk854-tbl">
                  <thead><tr><th>Branch / Onboarding Center</th><th>Partner</th><th>Support Official</th><th>2026 Admissions</th><th>Auto-Trigger Status</th><th>Action</th></tr></thead>
                  <tbody>
                    ${zeroBr.slice(0, 20).map(z => `
                      <tr>
                        <td><strong>${esc(z.branchCode)}</strong></td>
                        <td>${esc(z.partnerName)}</td>
                        <td>${esc(z.supportOfficial)}</td>
                        <td><strong>0</strong></td>
                        <td><span class="smyk854-pill" style="background:#fef3c7;color:#92400e;">⚡ Checklist Auto-Triggered</span></td>
                        <td><button type="button" class="smyk854-btn smyk854-btn-green" style="padding:3px 8px;font-size:11px;" onclick="window.smyk930QuickShareCollateralPrompt('ADM_CHECKLIST','${esc(z.partnerName)}')">📲 Send Readiness Checklist</button></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : ''}
          </div>
        </div>
      `;
      return;
    }
  };

  // Action handlers for v9.3.0 Franchise Suite sub-tabs
  window.smyk930SaveOnboardingDeal = async function () {
    const state = String((document.getElementById('smyk930OnbState') || {}).value || '').trim();
    const city = String((document.getElementById('smyk930OnbCity') || {}).value || '').trim();
    const locality = String((document.getElementById('smyk930OnbLoc') || {}).value || '').trim();
    const dealDoneBy = String((document.getElementById('smyk930OnbBy') || {}).value || '').trim();
    const feeRaw = String((document.getElementById('smyk930OnbFee') || {}).value || '').trim();
    const tokRaw = String((document.getElementById('smyk930OnbToken') || {}).value || '').trim();
    const recRaw = String((document.getElementById('smyk930OnbRec') || {}).value || '').trim();
    const leadSource = String((document.getElementById('smyk930OnbSrc') || {}).value || '').trim();
    const dueDate = String((document.getElementById('smyk930OnbDue') || {}).value || '').trim();
    if (!state || !city || !locality || !dealDoneBy || !feeRaw || !tokRaw || !recRaw || !leadSource || !dueDate) {
      return notify854('All fields marked with * are mandatory when adding a new Franchise Onboarding entry.', true);
    }
    const r = await apiPost854('/api/v93/franchise/onboarding-dashboard', {
      state,
      city,
      locality,
      dealDoneBy,
      totalFranchiseFeeRs: Number(feeRaw),
      tokenAmountRs: Number(tokRaw),
      totalReceivedRs: Number(recRaw),
      leadSource,
      dueDate
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not save onboarding deal.', true);
    notify854(`Saved Onboarding Deal ${r.deal.dealId} (${r.deal.city} · ${r.deal.completionPct}%)!`);
    window.renderFranchiseSuiteTabV930('ONBOARDING_EXCEL_30', 'smyk854FranStageHost');
  };

  window.smyk930OpenEditOnboardingModalV997 = function (dealId) {
    const list = window.__smyk930LastOnboardingDeals || [];
    const d = list.find(x => x && x.dealId === dealId);
    if (!d) return notify854('Deal record not found in current view.', true);
    const old = document.getElementById('smyk997OnbEditModal');
    if (old) old.remove();
    const ynOpts = (cur, arr) => arr.map(o => `<option value="${esc(o)}" ${String(cur || '') === o ? 'selected' : ''}>${esc(o)}</option>`).join('');
    const m = document.createElement('div');
    m.id = 'smyk997OnbEditModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100120;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:14px;';
    m.onclick = (ev) => { if (ev.target === m) m.remove(); };
    m.innerHTML = `
      <div style="background:#fff;color:#0f172a;border-radius:18px;max-width:860px;width:100%;max-height:90vh;overflow-y:auto;padding:20px;box-shadow:0 24px 64px rgba(0,0,0,0.32);border-top:5px solid #4f46e5;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;font-size:17.5px;font-weight:900;">✏️ Edit Franchise Onboarding Entry — <code>${esc(d.dealId)}</code> (${esc(d.city)})</h3>
          <button type="button" class="smyk854-btn" onclick="document.getElementById('smyk997OnbEditModal').remove()">✕ Close</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:10px;font-size:12px;font-weight:700;">
          <label>State<input id="e997State" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(d.state || '')}" /></label>
          <label>City<input id="e997City" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(d.city || '')}" /></label>
          <label>Locality<input id="e997Loc" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(d.locality || '')}" /></label>
          <label>Deal Done By<input id="e997By" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(d.dealDoneBy || '')}" /></label>
          <label>Lead Source<select id="e997Src" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.leadSource || 'FA', ['FA', 'FSE', 'RE', 'Offline: Investor self', 'FI Expo', 'FB Ads', 'Website'])}</select></label>
          <label>Total Franchise Fee ₹<input id="e997Fee" type="number" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${Number(d.totalFranchiseFeeRs || 0)}" /></label>
          <label>Advertise Amount ₹<input id="e997Adv" type="number" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${Number(d.advertiseAmountRs || 0)}" /></label>
          <label>Token Amount ₹<input id="e997Tok" type="number" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${Number(d.tokenAmountRs || 0)}" /></label>
          <label>Token Date<input id="e997TokDt" type="date" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(String(d.tokenDate || '').slice(0, 10))}" /></label>
          <label>Total Received ₹<input id="e997Rec" type="number" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${Number(d.totalReceivedRs || 0)}" /></label>
          <label>Royalty %<input id="e997Roy" type="number" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${Number(d.royaltyPct || 15)}" /></label>
          <label>Royalty Waiver<input id="e997Waiv" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(d.royaltyWaiver || 'No')}" /></label>
          <label>LOI Signed<select id="e997Loi" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.loiSigned || 'Yes', ['Yes', 'No', 'Pending'])}</select></label>
          <label>Location Finalized<select id="e997LocFin" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.locationFinalized || 'No', ['Yes', 'No', 'In Progress'])}</select></label>
          <label>Agreement Received<select id="e997Agr" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.agreementReceived || 'No', ['Yes', 'No', 'Pending'])}</select></label>
          <label>Social Media Ads<select id="e997Ads" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.socialMediaAds || 'Pending', ['Completed', 'Active', 'In Progress', 'Pending', 'Yes', 'No'])}</select></label>
          <label>Classified<select id="e997Cls" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.classified || 'Pending', ['Completed', 'In Progress', 'Pending', 'Yes', 'No'])}</select></label>
          <label>Designing<select id="e997Des" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.designing || 'Pending', ['Completed', 'In Progress', 'Pending', 'Yes', 'No'])}</select></label>
          <label>Welcome Kit<select id="e997Kit" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.welcomeKitStatus || 'Pending', ['Dispatched', 'Delivered', 'Completed', 'Pending', 'Yes', 'No'])}</select></label>
          <label>Hiring Status<select id="e997Hir" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.hiringStatus || 'Pending', ['Completed', 'In Progress', 'Pending', 'Yes', 'No'])}</select></label>
          <label>Onboarding Meeting<select id="e997Meet" class="smyk854-sel" style="width:100%;margin-top:3px;">${ynOpts(d.onboardingMeeting || 'Pending', ['Completed', 'Scheduled', 'Pending', 'Yes', 'No'])}</select></label>
          <label>Inauguration Date<input id="e997Inaug" type="date" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(String(d.inaugurationDate || '').slice(0, 10))}" /></label>
          <label>Due Date<input id="e997Due" type="date" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(String(d.dueDate || '').slice(0, 10))}" /></label>
        </div>
        <label style="display:block;margin-top:10px;font-size:12px;font-weight:700;">Remarks / Action Notes
          <input id="e997Rem" class="smyk854-inp" style="width:100%;margin-top:3px;" value="${esc(d.remarks || '')}" />
        </label>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="smyk854-btn" onclick="document.getElementById('smyk997OnbEditModal').remove()">Cancel</button>
          <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smyk930SubmitEditedOnboardingModalV997('${esc(d.dealId)}')">💾 Save Existing Entry</button>
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  window.smyk930SubmitEditedOnboardingModalV997 = async function (dealId) {
    const gv = (id) => String((document.getElementById(id) || {}).value || '').trim();
    const r = await apiPost854('/api/v93/franchise/onboarding-dashboard', {
      dealId,
      state: gv('e997State'),
      city: gv('e997City'),
      locality: gv('e997Loc'),
      dealDoneBy: gv('e997By'),
      leadSource: gv('e997Src'),
      totalFranchiseFeeRs: Number(gv('e997Fee') || 0),
      advertiseAmountRs: Number(gv('e997Adv') || 0),
      tokenAmountRs: Number(gv('e997Tok') || 0),
      tokenDate: gv('e997TokDt'),
      totalReceivedRs: Number(gv('e997Rec') || 0),
      royaltyPct: Number(gv('e997Roy') || 15),
      royaltyWaiver: gv('e997Waiv'),
      loiSigned: gv('e997Loi'),
      locationFinalized: gv('e997LocFin'),
      agreementReceived: gv('e997Agr'),
      socialMediaAds: gv('e997Ads'),
      classified: gv('e997Cls'),
      designing: gv('e997Des'),
      welcomeKitStatus: gv('e997Kit'),
      hiringStatus: gv('e997Hir'),
      onboardingMeeting: gv('e997Meet'),
      inaugurationDate: gv('e997Inaug'),
      dueDate: gv('e997Due'),
      remarks: gv('e997Rem')
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not update onboarding deal.', true);
    const m = document.getElementById('smyk997OnbEditModal');
    if (m) m.remove();
    notify854(`Updated ${r.deal.dealId} (${r.deal.city} · Completion ${r.deal.completionPct}%)!`);
    window.renderFranchiseSuiteTabV930('ONBOARDING_EXCEL_30', 'smyk854FranStageHost');
  };

  window.smyk998EditFeeAccount = function (accountId) {
    const hit = (window.__smyk998FeeAccsCache || []).find(x => x && x.accountId === accountId);
    if (!hit) return;
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v != null ? v : ''; };
    setV('smyk930FeeId', hit.accountId);
    setV('smyk930FeePartner', hit.partnerName || '');
    setV('smyk930FeeBranch', hit.branchCode || hit.city || '');
    setV('smyk930FeeAgreed', hit.agreedFranchiseFeeRs || 500000);
    setV('smyk930FeeToken', hit.tokenAmountRs || 51000);
    setV('smyk930FeeRoyPct', hit.royaltyPct || 15);
    setV('smyk930FeeDue', String(hit.nextDueDate || '').slice(0, 10));
    setV('smyk930FeeGstSt', hit.gstPaymentStatus || 'Pending');
    const card = document.getElementById('smyk998FeeFormCard');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    notify854(`Editing ${hit.accountId} (${hit.partnerName}) — modify any field and click Save!`);
  };

  window.smyk930SaveFeeInstallment = async function () {
    const accountId = ((document.getElementById('smyk930FeeId') || {}).value || '').trim();
    const partnerName = ((document.getElementById('smyk930FeePartner') || {}).value || '').trim();
    const branchCode = ((document.getElementById('smyk930FeeBranch') || {}).value || '').trim();
    const agreedVal = ((document.getElementById('smyk930FeeAgreed') || {}).value || '').trim();
    const tokenVal = ((document.getElementById('smyk930FeeToken') || {}).value || '').trim();
    const royPctVal = ((document.getElementById('smyk930FeeRoyPct') || {}).value || '').trim();
    const instVal = ((document.getElementById('smyk930FeeInstAmt') || {}).value || '').trim();
    const utrOrRef = ((document.getElementById('smyk930FeeUtr') || {}).value || '').trim();
    const proofUrl = ((document.getElementById('smyk930FeeProof') || {}).value || '').trim();
    const nextDueDate = ((document.getElementById('smyk930FeeDue') || {}).value || '').trim();
    const gstPaymentStatus = ((document.getElementById('smyk930FeeGstSt') || {}).value || '').trim();

    if (!accountId) {
      if (!partnerName || !branchCode || !agreedVal || !tokenVal || !royPctVal || !utrOrRef || !proofUrl || !nextDueDate) {
        return notify854('All fields marked with * are mandatory when adding a new Franchise Fee entry.', true);
      }
    }

    const payload = { accountId };
    if (partnerName) payload.partnerName = partnerName;
    if (branchCode) payload.branchCode = branchCode;
    if (agreedVal !== '') payload.agreedFranchiseFeeRs = Number(agreedVal);
    if (tokenVal !== '') payload.tokenAmountRs = Number(tokenVal);
    if (royPctVal !== '') payload.royaltyPct = Number(royPctVal);
    if (instVal !== '' && Number(instVal) > 0) payload.newInstallmentAmountRs = Number(instVal);
    if (utrOrRef) payload.utrOrRef = utrOrRef;
    if (proofUrl) payload.proofUrl = proofUrl;
    if (nextDueDate) payload.nextDueDate = nextDueDate;
    if (gstPaymentStatus) payload.gstPaymentStatus = gstPaymentStatus;

    const r = await apiPost854('/api/v93/franchise/fee-payments', payload);
    if (!r || !r.ok) return notify854((r && r.error) || 'Failed to save fee account.', true);
    if (r.makerCheckerQueued) {
      notify854(r.message || 'Financial edit queued for Shankar (Accounts) Maker-Checker approval!');
    } else {
      notify854(`Saved Franchise Fee Account ${(r.account && r.account.accountId) || accountId}!`);
    }
    window.renderFranchiseSuiteTabV930('FEE_INSTALLMENTS_10', 'smyk854FranStageHost');
  };

  window.smyk930RemindFeeAccount = async function (accountId) {
    const r = await apiPost854('/api/v93/franchise/fee-payments', { accountId, sendPaymentReminder: true });
    if (!r || !r.ok) return notify854('Could not log reminder.', true);
    notify854(`Payment reminder logged for ${(r.account && r.account.partnerName) || accountId}!`);
    window.renderFranchiseSuiteTabV930('FEE_INSTALLMENTS_10', 'smyk854FranStageHost');
  };

  window.smyk998EditRoyaltyRow = function (royaltyId) {
    const hit = (window.__smyk998RoyaltyCache || []).find(x => x && x.royaltyId === royaltyId);
    if (!hit) return;
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v != null ? v : ''; };
    setV('smyk930RoyIdSel', hit.royaltyId);
    setV('smyk930RoyBranch', hit.branchCode || '');
    setV('smyk930RoyCity', hit.city || '');
    setV('smyk930RoyState', hit.state || '');
    setV('smyk930RoyPct', hit.royaltyPct || 15);
    setV('smyk930RoyBilled', hit.totalRoyaltyBilledRs || 0);
    setV('smyk930RoyPayAmt', 0);
    setV('smyk930RoyDate', String(hit.lastPaidDate || '').slice(0, 10));
    setV('smyk930RoyStatus', hit.status || 'Overdue / Follow-Up');
    setV('smyk930RoyRem', hit.remarks || '');
    const card = document.getElementById('smyk998RoyaltyFormCard');
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    notify854(`Editing Royalty ${hit.royaltyId} (${hit.branchCode}) — update fields and click Save!`);
  };

  window.smyk930RecordRoyaltyPayment = async function () {
    const royaltyId = ((document.getElementById('smyk930RoyIdSel') || {}).value || '').trim();
    const branchCode = ((document.getElementById('smyk930RoyBranch') || {}).value || '').trim();
    const city = ((document.getElementById('smyk930RoyCity') || {}).value || '').trim();
    const state = ((document.getElementById('smyk930RoyState') || {}).value || '').trim();
    const royPctVal = ((document.getElementById('smyk930RoyPct') || {}).value || '').trim();
    const billedVal = ((document.getElementById('smyk930RoyBilled') || {}).value || '').trim();
    const payVal = ((document.getElementById('smyk930RoyPayAmt') || {}).value || '').trim();
    const lastPaidDate = ((document.getElementById('smyk930RoyDate') || {}).value || '').trim();
    const status = ((document.getElementById('smyk930RoyStatus') || {}).value || '').trim();
    const remarks = ((document.getElementById('smyk930RoyRem') || {}).value || '').trim();

    if (!royaltyId) {
      if (!branchCode || !city || !state || !royPctVal || !billedVal || payVal === '' || !lastPaidDate || !remarks) {
        return notify854('All fields marked with * are mandatory when adding a new Partner Royalty entry.', true);
      }
    }

    const payload = { royaltyId };
    if (branchCode) payload.branchCode = branchCode;
    if (city) payload.city = city;
    if (state) payload.state = state;
    if (royPctVal !== '') payload.royaltyPct = Number(royPctVal);
    if (billedVal !== '') payload.totalRoyaltyBilledRs = Number(billedVal);
    if (payVal !== '') payload.paymentReceivedRs = Number(payVal);
    if (lastPaidDate) payload.lastPaidDate = lastPaidDate;
    if (status) payload.status = status;
    if (remarks) payload.remarks = remarks;

    const r = await apiPost854('/api/v93/franchise/royalty-status', payload);
    if (!r || !r.ok) return notify854((r && r.error) || 'Royalty update failed.', true);
    if (r.makerCheckerQueued) {
      notify854(r.message || 'Royalty financial edit queued for Shankar (Accounts) Maker-Checker approval!');
    } else {
      notify854(`Saved Royalty ${(r.royalty && r.royalty.branchCode) || branchCode || royaltyId}!`);
    }
    window.renderFranchiseSuiteTabV930('ROYALTY_STATUS_95', 'smyk854FranStageHost');
  };

  window.smyk998QuickUpdateDispatchStatus = async function (dispatchId, newStatus) {
    const r = await apiPost854('/api/v93/franchise/inventory', {
      action: 'UPDATE_DISPATCH',
      dispatchId,
      status: newStatus
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not update dispatch status.', true);
    notify854(`Updated ${dispatchId} status to ${r.dispatch.status}!`);
    window.renderFranchiseSuiteTabV930('PARTNER_INVENTORY_POD', 'smyk854FranStageHost');
  };

  window.smyk998OpenEditDispatch = function (dispatchId) {
    const hit = (window.__smyk998DispatchesCache || []).find(x => x && x.dispatchId === dispatchId);
    if (!hit) return;
    const bar = document.getElementById('smyk998DispEditBar');
    if (!bar) return;
    bar.style.display = 'grid';
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v != null ? v : ''; };
    setV('smyk998DispId', hit.dispatchId);
    setV('smyk998DispDate', String(hit.dispatchDate || '').slice(0, 10));
    setV('smyk998DispBranch', hit.branchOrCity || '');
    setV('smyk998DispItem', hit.itemDescription || '');
    setV('smyk998DispQty', hit.quantity || 1);
    setV('smyk998DispAmt', hit.amountRs || 0);
    setV('smyk998DispMode', hit.transferType || hit.deliveryMode || '');
    setV('smyk998DispPod', hit.podTrackingNo || '');
    setV('smyk998DispStatus', hit.status || 'Dispatched');
    if (bar.scrollIntoView) bar.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  window.smyk998SaveEditedDispatch = async function () {
    const dispatchId = ((document.getElementById('smyk998DispId') || {}).value || '').trim();
    if (!dispatchId) return;
    const r = await apiPost854('/api/v93/franchise/inventory', {
      action: 'UPDATE_DISPATCH',
      dispatchId,
      dispatchDate: (document.getElementById('smyk998DispDate') || {}).value || '',
      branchOrCity: (document.getElementById('smyk998DispBranch') || {}).value || '',
      itemDescription: (document.getElementById('smyk998DispItem') || {}).value || '',
      quantity: Number((document.getElementById('smyk998DispQty') || {}).value || 1),
      amountRs: Number((document.getElementById('smyk998DispAmt') || {}).value || 0),
      transferType: (document.getElementById('smyk998DispMode') || {}).value || '',
      podTrackingNo: (document.getElementById('smyk998DispPod') || {}).value || '',
      status: (document.getElementById('smyk998DispStatus') || {}).value || 'Dispatched'
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Dispatch update failed.', true);
    notify854(`Updated Dispatch ${r.dispatch.dispatchId} (${r.dispatch.branchOrCity} · ${r.dispatch.status})!`);
    window.renderFranchiseSuiteTabV930('PARTNER_INVENTORY_POD', 'smyk854FranStageHost');
  };

  window.smyk930SubmitInventoryAction = async function () {
    const r = await apiPost854('/api/v93/franchise/inventory', {
      sku: (document.getElementById('smyk930InvSku') || {}).value || 'FINV-001',
      action: (document.getElementById('smyk930InvAct') || {}).value || 'ISSUE_TO_PARTNER',
      branchOrCity: (document.getElementById('smyk930InvBr') || {}).value || 'Partner Branch',
      quantity: Number((document.getElementById('smyk930InvQty') || {}).value || 1),
      podTrackingNo: (document.getElementById('smyk930InvPod') || {}).value || ''
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Inventory update failed.', true);
    notify854(`Recorded inventory movement (${r.item.itemName} · HQ Stock now ${r.item.availableHqStock})!`);
    window.renderFranchiseSuiteTabV930('PARTNER_INVENTORY_POD', 'smyk854FranStageHost');
  };

  window.smyk930SaveShowRecord = async function () {
    const r = await apiPost854('/api/v93/franchise/shows-inaugurations', {
      eventType: (document.getElementById('smyk930ShwType') || {}).value || '',
      eventName: (document.getElementById('smyk930ShwName') || {}).value || '',
      eventDate: (document.getElementById('smyk930ShwDate') || {}).value || '',
      salesTeamAssigned: (document.getElementById('smyk930ShwTeam') || {}).value || '',
      partnerInteractions: (document.getElementById('smyk930ShwNotes') || {}).value || '',
      followUpCompleted: Boolean((document.getElementById('smyk930ShwDone') || {}).checked)
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Failed to save event.', true);
    notify854(`Saved ${r.record.eventName} (Status: ${r.record.followUpStatus})!`);
    window.renderFranchiseSuiteTabV930('SHOWS_INAUGURATIONS', 'smyk854FranStageHost');
  };

  // v12.1.58 (Franchise R95): Shows & Inauguration entries are editable INLINE (same row, zero popups). Every field can be
  // changed or cleared; ticking / unticking "Follow-up completed" closes or re-opens the record.
  window.smyk930EditShowRow = function (recordId) {
    const tr = document.querySelector(`tr[data-smyk930-show="${CSS.escape(recordId)}"]`);
    const rec = ((window.__smyk930ShowsCache || []).find(x => x.recordId === recordId)) || null;
    if (!tr || !rec) return notify854('Refresh the tab and try again.', true);
    const inp = (k, v, type) => `<input data-k="${k}" class="smyk854-inp" ${type ? `type="${type}"` : ''} value="${esc(v || '')}" style="width:100%;min-width:90px;padding:4px 6px;font-size:12px;" />`;
    tr.innerHTML = `<td><code>${esc(rec.recordId)}</code></td>
      <td><select data-k="eventType" class="smyk854-sel" style="font-size:12px;">${['Franchise Show / Exhibition', 'Branch Inauguration'].map(o => `<option ${o === rec.eventType ? 'selected' : ''}>${o}</option>`).join('')}${['Franchise Show / Exhibition', 'Branch Inauguration'].includes(rec.eventType) ? '' : `<option selected>${esc(rec.eventType)}</option>`}</select></td>
      <td>${inp('eventName', rec.eventName)}</td><td>${inp('eventDate', String(rec.eventDate || '').slice(0, 10), 'date')}</td>
      <td>${inp('salesTeamAssigned', rec.salesTeamAssigned)}</td><td><textarea data-k="partnerInteractions" class="smyk854-inp" rows="2" style="width:100%;min-width:160px;font-size:12px;">${esc(rec.partnerInteractions || '')}</textarea></td>
      <td><label style="font-size:11.5px;font-weight:800;display:flex;gap:4px;align-items:center;"><input type="checkbox" data-k="followUpCompleted" ${rec.followUpStatus === 'Closed' ? 'checked' : ''}/> Completed</label>${inp('nextFollowUpDate', String(rec.nextFollowUpDate || '').slice(0, 10), 'date')}</td>
      <td style="white-space:nowrap;"><button type="button" class="smyk854-btn smyk854-btn-primary" style="padding:3px 8px;font-size:11px;" data-save>💾 Save</button> <button type="button" class="smyk854-btn" style="padding:3px 8px;font-size:11px;" data-cancel>Cancel</button></td>`;
    tr.querySelector('[data-cancel]').addEventListener('click', () => window.renderFranchiseSuiteTabV930('SHOWS_INAUGURATIONS', 'smyk854FranStageHost'));
    const saveBtn = tr.querySelector('[data-save]');
    saveBtn.addEventListener('click', async () => {
      const body = { recordId };
      tr.querySelectorAll('[data-k]').forEach(el => { const k = el.getAttribute('data-k'); body[k] = el.type === 'checkbox' ? Boolean(el.checked) : el.value; });
      if (!String(body.eventName || '').trim()) return notify854('City / Event name is required.', true);
      const go = () => apiPost854('/api/v93/franchise/shows-inaugurations', body).then(r => r || { ok: false, error: 'Network error' });
      const r = window.SamyakActV12158 ? await window.SamyakActV12158.run(saveBtn, go, { okText: '✓ Saved', okBanner: `✓ ${body.eventName} updated`, keepDone: true }) : await go();
      if (r && r.ok) setTimeout(() => window.renderFranchiseSuiteTabV930('SHOWS_INAUGURATIONS', 'smyk854FranStageHost'), 700);
      else if (!window.SamyakActV12158) notify854((r && r.error) || 'Could not save.', true);
    });
  };

  window.smyk930CompleteShowFollowUp = async function (recordId) {
    const r = await apiPost854('/api/v93/franchise/shows-inaugurations', { recordId, followUpCompleted: true });
    if (!r || !r.ok) return notify854('Could not close follow-up.', true);
    notify854(`Follow-up completed — ${r.record.eventName} automatically marked Closed!`);
    window.renderFranchiseSuiteTabV930('SHOWS_INAUGURATIONS', 'smyk854FranStageHost');
  };

  window.smyk930UploadCollateralDoc = async function () {
    const r = await apiPost854('/api/v93/franchise/collateral-docs', {
      docSlot: (document.getElementById('smyk930DocSlot') || {}).value || 'ONB_WORKFLOW',
      title: (document.getElementById('smyk930DocTitle') || {}).value || '',
      shareUrl: (document.getElementById('smyk930DocUrl') || {}).value || '',
      summary: (document.getElementById('smyk930DocSum') || {}).value || ''
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Upload failed.', true);
    notify854(`Published ${r.doc.title} on Franchise Portal!`);
    window.renderFranchiseSuiteTabV930('COLLATERAL_DOCS_VIDEOS', 'smyk854FranStageHost');
  };

  window.smyk930QuickShareCollateralPrompt = async function (collateralType, defaultName) {
    const mob = window.prompt('Enter 10-digit WhatsApp Mobile (or leave blank to open WhatsApp chooser):', '') || '';
    const r = await apiPost854('/api/v93/franchise/share-collateral', {
      collateralType,
      recipientName: defaultName || 'Partner',
      mobile: mob
    });
    if (!r || !r.ok) return notify854('Could not generate share link.', true);
    if (r.waUrl) window.open(r.waUrl, '_blank', 'noopener');
  };

  window.smyk930LaunchPartnerAiBatch = async function () {
    const r = await apiPost854('/api/v93/franchise/partner-ai-caller', {
      branchCode: (document.getElementById('smyk930AiBr') || {}).value || '',
      leadCount: Number((document.getElementById('smyk930AiCnt') || {}).value || 25),
      language: (document.getElementById('smyk930AiLang') || {}).value || 'Hinglish'
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Could not queue AI caller batch.', true);
    notify854(`Queued Partner AI Old-Lead Revival Campaign ${r.batch.batchId} (${r.batch.queuedLeadsCount} leads)!`);
    window.renderFranchiseSuiteTabV930('PARTNER_AI_CALLER', 'smyk854FranStageHost');
  };

  window.smyk930SubmitFastTrack = async function () {
    const r = await apiPost854('/api/v93/franchise/fast-track-admissions', {
      studentName: (document.getElementById('smyk930FtName') || {}).value || '',
      courseName: (document.getElementById('smyk930FtCourse') || {}).value || '',
      branchCode: (document.getElementById('smyk930FtBranch') || {}).value || '',
      baseCourseFeeRs: Number((document.getElementById('smyk930FtBase') || {}).value || 0),
      fastTrackFeeRs: Number((document.getElementById('smyk930FtExtra') || {}).value || 0),
      fastTrackTargetDays: Number((document.getElementById('smyk930FtDays') || {}).value || 30)
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Fast-Track validation failed.', true);
    notify854(`Mapped Fast-Track Admission ${r.record.fastTrackId} (+${inr930(r.record.fastTrackFeeRs)})!`);
    window.renderFranchiseSuiteTabV930('FASTTRACK_SPLIT_ADM', 'smyk854FranStageHost');
  };

  window.smyk930SubmitSplit2 = async function () {
    const r = await apiPost854('/api/v93/franchise/split-payment-admissions', {
      student1Name: (document.getElementById('smyk930Sp1Name') || {}).value || '',
      student1Course: (document.getElementById('smyk930Sp1Course') || {}).value || '',
      amountStudent1Rs: Number((document.getElementById('smyk930Sp1Amt') || {}).value || 0),
      student2Name: (document.getElementById('smyk930Sp2Name') || {}).value || '',
      student2Course: (document.getElementById('smyk930Sp2Course') || {}).value || '',
      amountStudent2Rs: Number((document.getElementById('smyk930Sp2Amt') || {}).value || 0),
      totalCombinedPaidRs: Number((document.getElementById('smyk930SpTot') || {}).value || 0),
      sharedUtrOrRef: (document.getElementById('smyk930SpUtr') || {}).value || ''
    });
    if (!r || !r.ok) return notify854((r && r.error) || 'Payment split validation failed.', true);
    notify854(`Split ${inr930(r.splitRecord.totalCombinedPaidRs)} across 2 student receipts (${r.splitRecord.student1.childReceiptNo} & ${r.splitRecord.student2.childReceiptNo})!`);
    window.renderFranchiseSuiteTabV930('FASTTRACK_SPLIT_ADM', 'smyk854FranStageHost');
  };

  // ==========================================================================
  // LIVE FRANCHISE ONBOARDING DASHBOARD v2 (Sheet 1aEF2S3GehvLHcVOFsOdxrJtY5xrWVr7H)
  // 3 Tabs: 1) Executive Overview  2) Master Tracker  3) Milestone Bottlenecks
  // Strictly scoped to Franchise Team, Sub-Admin & CMD
  // ==========================================================================
  const ONB_V2_UI_STATE = {
    hostId: 'smyk854FranStageHost',
    activeTab: 'OVERVIEW', // OVERVIEW | MASTER | BOTTLENECKS
    data: null,
    selectedMilestoneKey: '',
    filters: {
      search: '',
      state: 'ALL',
      salesExecutive: 'ALL',
      paymentStatus: 'ALL',
      onboardingStage: 'ALL',
      leadSource: 'ALL',
      milestoneKey: 'ALL',
      milestoneState: 'INCOMPLETE'
    }
  };

  function fmtLakhsOrInrV2(n) {
    const v = Number(n || 0);
    if (Math.abs(v) >= 10000000) return `₹${(v / 10000000).toFixed(2)} Cr`;
    if (Math.abs(v) >= 100000) return `₹${(v / 100000).toFixed(2)} L`;
    return inr930(v);
  }

  function payStatusBadgeStyleV2(status) {
    const s = String(status || '').toLowerCase();
    if (s.includes('full')) return 'background:#dcfce7;color:#166534;border:1px solid #86efac;';
    if (s.includes('partial')) return 'background:#dbeafe;color:#1e40af;border:1px solid #93c5fd;';
    if (s.includes('token')) return 'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;';
    if (s.includes('hold') || s.includes('refund')) return 'background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;';
    return 'background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;';
  }

  function stageBadgeStyleV2(stage) {
    const s = String(stage || '').toLowerCase();
    if (s.includes('launch') && !s.includes('ready')) return 'background:#dcfce7;color:#166534;border:1px solid #86efac;';
    if (s.includes('ready')) return 'background:#ccfbf1;color:#0f766e;border:1px solid #5eead4;';
    if (s.includes('setup') || s.includes('hiring')) return 'background:#dbeafe;color:#1e40af;border:1px solid #93c5fd;';
    if (s.includes('design') || s.includes('location')) return 'background:#e0e7ff;color:#3730a3;border:1px solid #a5b4fc;';
    if (s.includes('hold')) return 'background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;';
    return 'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;';
  }

  function msChipHtmlV2(msObj) {
    if (!msObj) return '<span style="font-size:10px;color:#94a3b8;">—</span>';
    const st = msObj.state || 'PENDING';
    const raw = msObj.raw || st;
    if (st === 'COMPLETED') {
      return `<span title="${esc(msObj.label + ': ' + raw)}" style="display:inline-block;padding:2px 6px;border-radius:6px;font-size:10px;font-weight:800;background:#dcfce7;color:#166534;border:1px solid #86efac;">✓ ${esc(msObj.label)}</span>`;
    }
    if (st === 'IN_PROGRESS') {
      return `<span title="${esc(msObj.label + ': ' + raw)}" style="display:inline-block;padding:2px 6px;border-radius:6px;font-size:10px;font-weight:800;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;">◐ ${esc(msObj.label)}</span>`;
    }
    if (st === 'NA') {
      return `<span title="${esc(msObj.label + ': ' + raw)}" style="display:inline-block;padding:2px 6px;border-radius:6px;font-size:10px;font-weight:700;background:#f1f5f9;color:#64748b;border:1px solid #e2e8f0;">— ${esc(msObj.label)}</span>`;
    }
    return `<span title="${esc(msObj.label + ': ' + raw)}" style="display:inline-block;padding:2px 6px;border-radius:6px;font-size:10px;font-weight:800;background:#fff1f2;color:#be123c;border:1px solid #fecdd3;">○ ${esc(msObj.label)}</span>`;
  }

  function getFilteredMasterRowsV2(data) {
    const rows = (data && Array.isArray(data.rows)) ? data.rows : [];
    const f = ONB_V2_UI_STATE.filters;
    const q = String(f.search || '').trim().toLowerCase();
    return rows.filter(r => {
      if (f.state !== 'ALL' && String(r.state || '') !== f.state) return false;
      if (f.salesExecutive !== 'ALL' && String(r.salesExecutive || '') !== f.salesExecutive) return false;
      if (f.paymentStatus !== 'ALL' && String(r.paymentStatus || '') !== f.paymentStatus) return false;
      if (f.onboardingStage !== 'ALL' && String(r.onboardingStage || '') !== f.onboardingStage) return false;
      if (f.leadSource !== 'ALL' && String(r.leadSource || '') !== f.leadSource) return false;
      if (f.milestoneKey !== 'ALL') {
        const m = r.milestones && r.milestones[f.milestoneKey];
        if (!m) return false;
        if (f.milestoneState === 'INCOMPLETE') {
          if (m.state === 'COMPLETED' || m.state === 'NA') return false;
        } else if (f.milestoneState !== 'ALL' && m.state !== f.milestoneState) {
          return false;
        }
      }
      if (q) {
        const hay = [
          r.dealId, r.srNo, r.state, r.city, r.locality, r.partnerName,
          r.salesExecutive, r.leadSource, r.paymentStatus, r.onboardingStage,
          r.comments, r.tokenDate, ...Object.values(r.rawColumns || {})
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderOnbV2ExecutiveOverviewHtml(d) {
    const k = d.kpis || {};
    const payList = d.paymentStatusSummary || [];
    const stageList = d.onboardingStageFunnel || [];
    const monthList = d.monthlyTokenIntake || [];
    const stateList = d.stateWiseFootprint || [];
    const execList = d.salesExecutiveLeaderboard || [];
    const srcList = d.leadSourceEffectiveness || [];

    const maxMonthDeals = Math.max(1, ...monthList.map(m => Number(m.dealsCount || 0)));
    const maxStageCount = Math.max(1, ...stageList.map(s => Number(s.count || 0)));
    const maxStateCount = Math.max(1, ...stateList.map(s => Number(s.count || 0)));

    return `
      <!-- Dynamic KPI Strip (Zero Hardcoded 47 — Live Across All Rows incl. Row 48+) -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;">
        <div class="smyk854-card" style="padding:12px 14px;border-top:4px solid #4f46e5;margin:0;">
          <div style="font-size:11px;font-weight:800;color:#4f46e5;text-transform:uppercase;">Total Franchises (Live)</div>
          <div style="font-size:26px;font-weight:900;color:#0f172a;margin:4px 0;">${k.totalFranchises || 0}</div>
          <div style="font-size:11px;color:#475569;font-weight:700;">Rows 2–${k.maxSheetRow || 0}${k.row48PlusCount > 0 ? ` · <span style="color:#059669;">+${k.row48PlusCount} Row 48+</span>` : ' · Dynamic Scan'}</div>
        </div>
        <div class="smyk854-card" style="padding:12px 14px;border-top:4px solid #0284c7;margin:0;">
          <div style="font-size:11px;font-weight:800;color:#0369a1;text-transform:uppercase;">Contracted Fee Booked</div>
          <div style="font-size:24px;font-weight:900;color:#0f172a;margin:4px 0;">${fmtLakhsOrInrV2(k.totalContractedFeeRs)}</div>
          <div style="font-size:11px;color:#475569;font-weight:700;">Token Booked: ${fmtLakhsOrInrV2(k.totalTokenRs)}</div>
        </div>
        <div class="smyk854-card" style="padding:12px 14px;border-top:4px solid #059669;margin:0;">
          <div style="font-size:11px;font-weight:800;color:#047857;text-transform:uppercase;">Total Collected</div>
          <div style="font-size:24px;font-weight:900;color:#059669;margin:4px 0;">${fmtLakhsOrInrV2(k.totalCollectedRs)}</div>
          <div style="font-size:11px;color:#047857;font-weight:800;">${k.collectionRatePct || 0}% Collection Rate · ${k.fullPaidCount || 0} Full Paid</div>
        </div>
        <div class="smyk854-card" style="padding:12px 14px;border-top:4px solid #dc2626;margin:0;">
          <div style="font-size:11px;font-weight:800;color:#b91c1c;text-transform:uppercase;">Pending Fee Balance</div>
          <div style="font-size:24px;font-weight:900;color:#dc2626;margin:4px 0;">${fmtLakhsOrInrV2(k.totalPendingRs)}</div>
          <div style="font-size:11px;color:#64748b;font-weight:700;">${k.overdueCount > 0 ? `⚠️ ${k.overdueCount} Overdue Target Dates` : 'Tracked Live from Sheet'}</div>
        </div>
        <div class="smyk854-card" style="padding:12px 14px;border-top:4px solid #0d9488;margin:0;">
          <div style="font-size:11px;font-weight:800;color:#0f766e;text-transform:uppercase;">Launched / Active</div>
          <div style="font-size:24px;font-weight:900;color:#0f172a;margin:4px 0;">${k.launchedCount || 0} <span style="font-size:14px;color:#0284c7;">/ ${k.inProgressCount || 0} WIP</span></div>
          <div style="font-size:11px;color:#475569;font-weight:700;">Avg 10-Step Completion: <strong>${k.avgMilestoneCompletionPct || 0}%</strong></div>
        </div>
        <div class="smyk854-card" style="padding:12px 14px;border-top:4px solid #d97706;margin:0;">
          <div style="font-size:11px;font-weight:800;color:#b45309;text-transform:uppercase;">Footprint &amp; Team</div>
          <div style="font-size:24px;font-weight:900;color:#0f172a;margin:4px 0;">${k.statesCovered || 0} <span style="font-size:13px;color:#64748b;">States</span></div>
          <div style="font-size:11px;color:#475569;font-weight:700;">${k.activeExecutives || 0} Sales Executives Active</div>
        </div>
      </div>

      <!-- Row 1: Payment Status Summary + Onboarding Stage Funnel -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;margin-bottom:12px;">
        <div class="smyk854-card" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h4 style="margin:0;font-size:14.5px;font-weight:900;color:#0f172a;">💳 Payment Status Summary</h4>
            <span style="font-size:11px;color:#64748b;">Click any row to filter Master Tracker</span>
          </div>
          <div style="display:flex;height:12px;border-radius:999px;overflow:hidden;background:#f1f5f9;margin-bottom:12px;">
            ${payList.map((p, idx) => {
              const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#64748b'];
              return `<div title="${esc(p.status)}: ${p.count} (${p.sharePct}%)" style="width:${Math.max(2, p.sharePct)}%;background:${colors[idx % colors.length]};"></div>`;
            }).join('')}
          </div>
          <table class="smyk854-tbl" style="font-size:12px;">
            <thead><tr><th>Payment Status</th><th>Count</th><th>Share</th><th>Collected</th><th>Pending</th></tr></thead>
            <tbody>
              ${payList.map(p => `
                <tr style="cursor:pointer;" onclick="window.smykOnbV2DrillFilter('paymentStatus','${esc(p.status).replace(/'/g, "\\'")}')">
                  <td><span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;${payStatusBadgeStyleV2(p.status)}">${esc(p.status)}</span></td>
                  <td><strong>${p.count}</strong></td>
                  <td>${p.sharePct}%</td>
                  <td style="color:#059669;font-weight:800;">${fmtLakhsOrInrV2(p.collectedRs)}</td>
                  <td style="color:${p.pendingRs > 0 ? '#dc2626' : '#059669'};font-weight:800;">${fmtLakhsOrInrV2(p.pendingRs)}</td>
                </tr>
              `).join('') || '<tr><td colspan="5" style="text-align:center;color:#64748b;">No rows synced yet.</td></tr>'}
            </tbody>
          </table>
        </div>

        <div class="smyk854-card" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h4 style="margin:0;font-size:14.5px;font-weight:900;color:#0f172a;">🧭 Onboarding Stage Funnel</h4>
            <span style="font-size:11px;color:#64748b;">Click stage to drill down</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:9px;">
            ${stageList.map(s => {
              const barW = Math.max(8, Math.round((s.count / maxStageCount) * 100));
              return `
                <div style="cursor:pointer;padding:7px 9px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;" onclick="window.smykOnbV2DrillFilter('onboardingStage','${esc(s.stage).replace(/'/g, "\\'")}')">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;font-size:12px;">
                    <span style="padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;${stageBadgeStyleV2(s.stage)}">${esc(s.stage)}</span>
                    <span style="font-weight:900;color:#0f172a;">${s.count} <span style="font-weight:700;color:#64748b;font-size:11px;">(${s.sharePct}% · Avg ${s.avgCompletionPct}% steps)</span></span>
                  </div>
                  <div style="height:8px;border-radius:999px;background:#e2e8f0;overflow:hidden;">
                    <div style="height:100%;width:${barW}%;background:linear-gradient(90deg,#4f46e5,#0ea5e9);border-radius:999px;"></div>
                  </div>
                </div>
              `;
            }).join('') || '<div style="color:#64748b;font-size:12px;">No stage records yet.</div>'}
          </div>
        </div>
      </div>

      <!-- Row 2: Monthly Token Intake + State-Wise Footprint -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;margin-bottom:12px;">
        <div class="smyk854-card" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h4 style="margin:0;font-size:14.5px;font-weight:900;color:#0f172a;">📅 Monthly Token Intake</h4>
            <span style="font-size:11px;color:#64748b;">${monthList.length} Months Tracked</span>
          </div>
          <div style="display:flex;align-items:flex-end;gap:8px;height:130px;padding:10px 6px 4px;border-bottom:1px solid #e2e8f0;overflow-x:auto;margin-bottom:10px;">
            ${monthList.map(m => {
              const hPct = Math.max(14, Math.round((m.dealsCount / maxMonthDeals) * 100));
              return `
                <div style="flex:1;min-width:46px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;">
                  <div style="font-size:11px;font-weight:900;color:#1e40af;margin-bottom:3px;">${m.dealsCount}</div>
                  <div title="${esc(m.monthLabel)}: ${m.dealsCount} deals · Token ${fmtLakhsOrInrV2(m.tokenAmountRs)}" style="width:100%;max-width:34px;height:${hPct}%;background:linear-gradient(180deg,#2563eb,#0d9488);border-radius:6px 6px 0 0;"></div>
                  <div style="font-size:10px;color:#475569;font-weight:700;margin-top:4px;white-space:nowrap;">${esc(m.monthLabel.replace(' 20', " '"))}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div style="max-height:210px;overflow-y:auto;">
            <table class="smyk854-tbl" style="font-size:11.5px;">
              <thead><tr><th>Month</th><th>Deals</th><th>Token Booked</th><th>Fee Booked</th><th>Collected</th></tr></thead>
              <tbody>
                ${monthList.map(m => `
                  <tr>
                    <td><strong>${esc(m.monthLabel)}</strong></td>
                    <td><strong>${m.dealsCount}</strong></td>
                    <td>${fmtLakhsOrInrV2(m.tokenAmountRs)}</td>
                    <td>${fmtLakhsOrInrV2(m.totalFeeRs)}</td>
                    <td style="color:#059669;font-weight:800;">${fmtLakhsOrInrV2(m.collectedRs)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="smyk854-card" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h4 style="margin:0;font-size:14.5px;font-weight:900;color:#0f172a;">🗺️ State-Wise Footprint (${stateList.length} States)</h4>
            <span style="font-size:11px;color:#64748b;">Click state to filter</span>
          </div>
          <div style="max-height:345px;overflow-y:auto;">
            <table class="smyk854-tbl" style="font-size:11.5px;">
              <thead><tr><th>State</th><th>Centers</th><th>Launched</th><th>Fee Booked</th><th>Pending</th></tr></thead>
              <tbody>
                ${stateList.map(s => {
                  const w = Math.max(8, Math.round((s.count / maxStateCount) * 100));
                  return `
                    <tr style="cursor:pointer;" onclick="window.smykOnbV2DrillFilter('state','${esc(s.state).replace(/'/g, "\\'")}')">
                      <td>
                        <strong>${esc(s.state)}</strong>
                        <div style="height:5px;background:#e2e8f0;border-radius:99px;margin-top:3px;width:110px;overflow:hidden;">
                          <div style="height:100%;width:${w}%;background:#0284c7;"></div>
                        </div>
                      </td>
                      <td><strong>${s.count}</strong> <span style="color:#64748b;font-size:10.5px;">(${s.sharePct}%)</span></td>
                      <td><span style="color:#059669;font-weight:800;">${s.launchedCount}</span> / ${s.count}</td>
                      <td>${fmtLakhsOrInrV2(s.totalFeeRs)}</td>
                      <td style="color:${s.pendingRs > 0 ? '#dc2626' : '#059669'};font-weight:800;">${fmtLakhsOrInrV2(s.pendingRs)}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Row 3: Sales Executive Leaderboard + Lead Source Effectiveness -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:12px;">
        <div class="smyk854-card" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h4 style="margin:0;font-size:14.5px;font-weight:900;color:#0f172a;">🏆 Sales Executive Leaderboard</h4>
            <span style="font-size:11px;color:#64748b;">Ranked by Deals &amp; Collections</span>
          </div>
          <div style="overflow-x:auto;">
            <table class="smyk854-tbl" style="font-size:11.5px;">
              <thead><tr><th>#</th><th>Sales Executive</th><th>Deals</th><th>Launched</th><th>Collected</th><th>Coll. %</th><th>Avg Steps</th></tr></thead>
              <tbody>
                ${execList.map((e, i) => `
                  <tr style="cursor:pointer;" onclick="window.smykOnbV2DrillFilter('salesExecutive','${esc(e.executive).replace(/'/g, "\\'")}')">
                    <td><strong>${i === 0 ? '🥇' : (i === 1 ? '🥈' : (i === 2 ? '🥉' : i + 1))}</strong></td>
                    <td><strong>${esc(e.executive)}</strong><div style="font-size:10px;color:#64748b;">Booked: ${fmtLakhsOrInrV2(e.totalFeeRs)}</div></td>
                    <td><strong>${e.dealsCount}</strong> <span style="color:#64748b;font-size:10px;">(${e.sharePct}%)</span></td>
                    <td><span style="color:#059669;font-weight:800;">${e.launchedCount}</span></td>
                    <td style="color:#059669;font-weight:800;">${fmtLakhsOrInrV2(e.collectedRs)}</td>
                    <td>
                      <div style="font-weight:800;color:#1e40af;">${e.collectionRatePct}%</div>
                      <div style="height:5px;width:54px;background:#e2e8f0;border-radius:99px;overflow:hidden;"><div style="height:100%;width:${Math.min(100, e.collectionRatePct)}%;background:#10b981;"></div></div>
                    </td>
                    <td><span class="smyk854-pill" style="background:#eef2ff;color:#3730a3;font-weight:800;">${e.avgCompletionPct}%</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="smyk854-card" style="margin:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h4 style="margin:0;font-size:14.5px;font-weight:900;color:#0f172a;">📣 Lead Source Effectiveness</h4>
            <span style="font-size:11px;color:#64748b;">Click source to filter Master Tracker</span>
          </div>
          <div style="overflow-x:auto;">
            <table class="smyk854-tbl" style="font-size:11.5px;">
              <thead><tr><th>Lead Source</th><th>Deals</th><th>Share</th><th>Launched</th><th>Avg Deal</th><th>Collected</th><th>Coll. %</th></tr></thead>
              <tbody>
                ${srcList.map(s => `
                  <tr style="cursor:pointer;" onclick="window.smykOnbV2DrillFilter('leadSource','${esc(s.leadSource).replace(/'/g, "\\'")}')">
                    <td><strong>${esc(s.leadSource)}</strong></td>
                    <td><strong>${s.dealsCount}</strong></td>
                    <td>${s.sharePct}%</td>
                    <td style="color:#059669;font-weight:800;">${s.launchedCount}</td>
                    <td>${fmtLakhsOrInrV2(s.avgDealValueRs)}</td>
                    <td style="color:#059669;font-weight:800;">${fmtLakhsOrInrV2(s.collectedRs)}</td>
                    <td><strong>${s.collectionRatePct}%</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function renderOnbV2MasterTrackerHtml(d) {
    const f = ONB_V2_UI_STATE.filters;
    const facets = d.filterFacets || {};
    const filtered = getFilteredMasterRowsV2(d);
    const msList = (d.milestoneBottlenecks || []).map(m => ({ key: m.key, label: m.label }));

    return `
      <div class="smyk854-card" style="margin:0;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#f8fafc;border:1px solid #e2e8f0;padding:11px;border-radius:10px;margin-bottom:12px;">
          <input id="smykOnbV2Search" class="smyk854-inp" style="flex:1;min-width:210px;" placeholder="🔍 Search State, City, Executive, Stage, Comments, any column..." value="${esc(f.search)}" oninput="window.smykOnbV2SetFilter('search', this.value)" />
          <select class="smyk854-sel" style="min-width:130px;" onchange="window.smykOnbV2SetFilter('state', this.value)">
            <option value="ALL">All States (${(facets.states || []).length})</option>
            ${(facets.states || []).map(st => `<option value="${esc(st)}" ${f.state === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}
          </select>
          <select class="smyk854-sel" style="min-width:135px;" onchange="window.smykOnbV2SetFilter('salesExecutive', this.value)">
            <option value="ALL">All Sales Execs</option>
            ${(facets.salesExecutives || []).map(ex => `<option value="${esc(ex)}" ${f.salesExecutive === ex ? 'selected' : ''}>${esc(ex)}</option>`).join('')}
          </select>
          <select class="smyk854-sel" style="min-width:135px;" onchange="window.smykOnbV2SetFilter('paymentStatus', this.value)">
            <option value="ALL">All Payment Status</option>
            ${(facets.paymentStatuses || []).map(ps => `<option value="${esc(ps)}" ${f.paymentStatus === ps ? 'selected' : ''}>${esc(ps)}</option>`).join('')}
          </select>
          <select class="smyk854-sel" style="min-width:140px;" onchange="window.smykOnbV2SetFilter('onboardingStage', this.value)">
            <option value="ALL">All Stages</option>
            ${(facets.onboardingStages || []).map(sg => `<option value="${esc(sg)}" ${f.onboardingStage === sg ? 'selected' : ''}>${esc(sg)}</option>`).join('')}
          </select>
          <select class="smyk854-sel" style="min-width:135px;" onchange="window.smykOnbV2SetFilter('leadSource', this.value)">
            <option value="ALL">All Sources</option>
            ${(facets.leadSources || []).map(sr => `<option value="${esc(sr)}" ${f.leadSource === sr ? 'selected' : ''}>${esc(sr)}</option>`).join('')}
          </select>
          <select class="smyk854-sel" style="min-width:145px;" onchange="window.smykOnbV2SetFilter('milestoneKey', this.value)">
            <option value="ALL">All 10 Milestones</option>
            ${msList.map(m => `<option value="${esc(m.key)}" ${f.milestoneKey === m.key ? 'selected' : ''}>Pending: ${esc(m.label)}</option>`).join('')}
          </select>
          <button type="button" class="smyk854-btn" onclick="window.smykOnbV2ResetFilters()">✕ Reset</button>
          <span class="smyk854-pill" style="background:#eef2ff;color:#3730a3;font-weight:900;">Showing ${filtered.length} of ${(d.rows || []).length}</span>
        </div>

        <div class="smyk854-table-card" style="overflow-x:auto;">
          <table class="smyk854-tbl" style="min-width:1480px;font-size:11.5px;">
            <thead>
              <tr>
                <th>Row / ID</th>
                <th>State &amp; City</th>
                <th>Sales Executive &amp; Source</th>
                <th>Token Date</th>
                <th>Fee / Received / Pending</th>
                <th>Payment Status</th>
                <th>Onboarding Stage</th>
                <th style="min-width:340px;">10 Onboarding Milestones (Live)</th>
                <th style="min-width:210px;">Comments / Remarks</th>
                <th>Raw Row</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(r => `
                <tr>
                  <td style="white-space:nowrap;">
                    <code>R${r.sheetRowNumber}</code>
                    ${r.isRow48Plus ? '<span style="margin-left:3px;padding:1px 5px;border-radius:4px;font-size:9.5px;font-weight:900;background:#dcfce7;color:#166534;">48+</span>' : ''}
                    <div style="font-size:10px;color:#64748b;">${esc(r.dealId)}</div>
                  </td>
                  <td>
                    <strong>${esc(r.city)}</strong>${r.locality ? ` <span style="color:#64748b;">(${esc(r.locality)})</span>` : ''}
                    <div style="font-size:10.5px;color:#1d4ed8;font-weight:700;">${esc(r.state)}</div>
                    ${r.partnerName ? `<div style="font-size:10px;color:#475569;">👤 ${esc(r.partnerName)}</div>` : ''}
                  </td>
                  <td>
                    <strong>${esc(r.salesExecutive)}</strong>
                    <div style="font-size:10.5px;color:#64748b;">Src: ${esc(r.leadSource)}</div>
                  </td>
                  <td style="white-space:nowrap;">
                    <strong>${esc(r.tokenDate || '—')}</strong>
                    ${r.inaugurationDate ? `<div style="font-size:10px;color:#059669;">Inaug: ${esc(r.inaugurationDate)}</div>` : ''}
                  </td>
                  <td style="white-space:nowrap;">
                    <div>Fee: <strong>${inr930(r.totalFranchiseFeeRs)}</strong></div>
                    <div style="color:#059669;">Rec: <strong>${inr930(r.totalReceivedRs)}</strong></div>
                    <div style="color:${r.pendingAmountRs > 0 ? '#dc2626' : '#059669'};font-weight:800;">Bal: ${inr930(r.pendingAmountRs)}</div>
                  </td>
                  <td>
                    <span style="display:inline-block;padding:3px 8px;border-radius:999px;font-size:10.5px;font-weight:800;white-space:nowrap;${payStatusBadgeStyleV2(r.paymentStatus)}">${esc(r.paymentStatus)}</span>
                  </td>
                  <td>
                    <span style="display:inline-block;padding:3px 8px;border-radius:999px;font-size:10.5px;font-weight:800;white-space:nowrap;${stageBadgeStyleV2(r.onboardingStage)}">${esc(r.onboardingStage)}</span>
                    <div style="margin-top:4px;font-size:10.5px;font-weight:900;color:#1e40af;">${r.completedMilestones}/${r.totalMilestonesCount} (${r.completionPct}%)</div>
                  </td>
                  <td>
                    <div style="display:flex;flex-wrap:wrap;gap:4px;">
                      ${msList.map(m => msChipHtmlV2(r.milestones && r.milestones[m.key])).join('')}
                    </div>
                  </td>
                  <td style="max-width:250px;white-space:normal;line-height:1.35;color:#334155;">
                    ${r.comments ? esc(r.comments) : '<span style="color:#94a3b8;">—</span>'}
                  </td>
                  <td>
                    <button type="button" class="smyk854-btn" style="padding:4px 8px;font-size:10.5px;" onclick="window.smykOnbV2InspectRow(${r.sheetRowNumber})">👁 All Cols</button>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="10" style="text-align:center;padding:24px;color:#64748b;">No franchises match the current filters.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderOnbV2MilestoneBottlenecksHtml(d) {
    const msList = d.milestoneBottlenecks || [];
    const topB = d.topBottlenecks || [];
    if (!ONB_V2_UI_STATE.selectedMilestoneKey && msList.length) {
      ONB_V2_UI_STATE.selectedMilestoneKey = (topB[0] && topB[0].key) || msList[0].key;
    }
    const selMs = msList.find(m => m.key === ONB_V2_UI_STATE.selectedMilestoneKey) || msList[0] || null;

    return `
      <!-- Top Bottlenecks Alert Strip -->
      <div class="smyk854-card" style="border-left:5px solid #dc2626;background:linear-gradient(90deg,#fff1f2,#ffffff);margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h4 style="margin:0;font-size:14.5px;font-weight:900;color:#991b1b;">🚨 Live 10-Milestone Pipeline Bottleneck Radar</h4>
          <span style="font-size:11.5px;color:#475569;font-weight:700;">LOI → Location → Designs → Kit → Setup → Hiring → Welcome Kit → Agreement → Launch Meeting → Inauguration</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px;">
          ${topB.map((tb, idx) => `
            <div style="cursor:pointer;background:#fff;border:1.5px solid #fecdd3;border-radius:10px;padding:10px 12px;" onclick="window.smykOnbV2SelectMilestone('${esc(tb.key)}')">
              <div style="font-size:10.5px;font-weight:900;color:#be123c;text-transform:uppercase;">Bottleneck #${idx + 1} · Step ${tb.stepNumber}</div>
              <div style="font-size:15px;font-weight:900;color:#0f172a;margin:2px 0;">${esc(tb.label)}</div>
              <div style="font-size:11.5px;color:#475569;"><strong>${tb.pendingCount} Pending</strong> · ${tb.inProgressCount} WIP · Completion: <strong style="color:#dc2626;">${tb.completionPct}%</strong></div>
            </div>
          `).join('') || '<div style="color:#059669;font-weight:800;font-size:12.5px;">✅ Zero pending bottlenecks across all 10 milestones!</div>'}
        </div>
      </div>

      <!-- 10-Milestone Visual Completion Grid -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px;">
        ${msList.map(m => {
          const isSel = selMs && selMs.key === m.key;
          return `
            <div style="cursor:pointer;background:#fff;border:${isSel ? '2px solid #4f46e5' : (m.isTopBottleneck ? '1.5px solid #fca5a5' : '1px solid #cbd5e1')};border-radius:12px;padding:12px;box-shadow:${isSel ? '0 6px 18px rgba(79,70,229,0.16)' : 'none'};" onclick="window.smykOnbV2SelectMilestone('${esc(m.key)}')">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:4px;">
                <span style="font-size:10.5px;font-weight:900;color:#4f46e5;">STEP ${m.stepNumber}</span>
                ${m.isTopBottleneck ? '<span style="padding:1px 6px;border-radius:999px;font-size:9.5px;font-weight:900;background:#fee2e2;color:#b91c1c;">BOTTLENECK</span>' : ''}
              </div>
              <div style="font-size:14px;font-weight:900;color:#0f172a;margin-bottom:6px;">${esc(m.label)}</div>
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:900;margin-bottom:5px;">
                <span style="color:#059669;">${m.completionPct}% Done</span>
                <span style="color:#dc2626;">${m.pendingCount} Pending</span>
              </div>
              <div style="display:flex;height:9px;border-radius:999px;overflow:hidden;background:#f1f5f9;margin-bottom:7px;">
                <div style="width:${m.completionPct}%;background:#10b981;"></div>
                <div style="width:${m.inProgressPct}%;background:#f59e0b;"></div>
                <div style="width:${m.pendingPct}%;background:#f43f5e;"></div>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:10.5px;color:#475569;font-weight:700;">
                <span>✓ ${m.completedCount} · ◐ ${m.inProgressCount} · ○ ${m.pendingCount}</span>
                ${m.dropOffFromPrevPct > 0 ? `<span style="color:#b45309;">↓${m.dropOffFromPrevPct}%</span>` : '<span style="color:#059669;">Steady</span>'}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Stuck / Pending Franchises Drill-Down for Selected Milestone -->
      ${selMs ? `
        <div class="smyk854-card" style="margin:0;border-top:4px solid #4f46e5;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div>
              <h4 style="margin:0;font-size:15px;font-weight:900;color:#0f172a;">Step ${selMs.stepNumber}: ${esc(selMs.label)} — Pending &amp; In-Progress Franchises (${selMs.stuckCount})</h4>
              <div style="font-size:11.5px;color:#475569;">Sheet Column: <code>${esc(selMs.headerName)}</code> · Completed: <strong>${selMs.completedCount}/${selMs.totalApplicable} (${selMs.completionPct}%)</strong></div>
            </div>
            <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smykOnbV2DrillFilter('milestoneKey','${esc(selMs.key)}')">Open Filtered in Master Tracker →</button>
          </div>
          <div class="smyk854-table-card" style="overflow-x:auto;">
            <table class="smyk854-tbl" style="font-size:11.5px;">
              <thead><tr><th>Row</th><th>State &amp; City</th><th>Sales Executive</th><th>Payment Status</th><th>Onboarding Stage</th><th>${esc(selMs.label)} Status</th><th>Comments</th></tr></thead>
              <tbody>
                ${(selMs.stuckFranchises || []).map(sf => `
                  <tr>
                    <td><code>R${sf.sheetRowNumber}</code></td>
                    <td><strong>${esc(sf.city)}</strong>${sf.locality ? ` (${esc(sf.locality)})` : ''}<div style="font-size:10px;color:#1d4ed8;">${esc(sf.state)}</div></td>
                    <td><strong>${esc(sf.salesExecutive)}</strong></td>
                    <td><span style="padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;${payStatusBadgeStyleV2(sf.paymentStatus)}">${esc(sf.paymentStatus)}</span></td>
                    <td><span style="padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;${stageBadgeStyleV2(sf.onboardingStage)}">${esc(sf.onboardingStage)}</span></td>
                    <td><span style="padding:2px 7px;border-radius:6px;font-size:10.5px;font-weight:800;${sf.milestoneState === 'IN_PROGRESS' ? 'background:#fef3c7;color:#92400e;' : 'background:#fee2e2;color:#991b1b;'}">${esc(sf.rawStatus || sf.milestoneState)}</span></td>
                    <td style="max-width:260px;white-space:normal;">${esc(sf.comments || '—')}</td>
                  </tr>
                `).join('') || '<tr><td colspan="7" style="text-align:center;padding:18px;color:#059669;font-weight:800;">🎉 All franchises have completed this milestone!</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  }

  function paintFranchiseOnboardingLiveV2Dom() {
    const host = document.getElementById(ONB_V2_UI_STATE.hostId);
    const d = ONB_V2_UI_STATE.data;
    if (!host || !d) return;
    const meta = d.meta || {};
    const k = d.kpis || {};
    const auth = getAuthParams854();
    const isLive = meta.syncSource === 'LIVE_GOOGLE_SHEET' || meta.syncSource === 'LOCAL_XLSX_LIVE';
    const tab = ONB_V2_UI_STATE.activeTab || 'OVERVIEW';

    const tabBtnStyle = (active) => active
      ? 'background:linear-gradient(135deg,#4f46e5,#2563eb);color:#fff;border:1px solid #4338ca;font-weight:900;padding:8px 14px;border-radius:10px;cursor:pointer;font-size:12.5px;'
      : 'background:#fff;color:#334155;border:1px solid #cbd5e1;font-weight:800;padding:8px 14px;border-radius:10px;cursor:pointer;font-size:12.5px;';

    let bodyHtml = '';
    if (tab === 'OVERVIEW') bodyHtml = renderOnbV2ExecutiveOverviewHtml(d);
    else if (tab === 'MASTER') bodyHtml = renderOnbV2MasterTrackerHtml(d);
    else bodyHtml = renderOnbV2MilestoneBottlenecksHtml(d);

    host.innerHTML = `
      <div class="smyk854-wrap">
        <div class="smyk854-card" style="border-top:4px solid #4f46e5;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <h3 style="margin:0;font-size:17.5px;font-weight:900;color:#0f172a;">📊 Live Franchise Onboarding Dashboard</h3>
                <span style="padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:900;${isLive ? 'background:#dcfce7;color:#166534;border:1px solid #86efac;' : 'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;'}">
                  ${isLive ? '● LIVE SHEET SYNCED' : '◐ CACHED / BASELINE'}
                </span>
                <span style="padding:3px 9px;border-radius:999px;font-size:10.5px;font-weight:800;background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;">
                  🔒 Scoped: Franchise Team · Sub-Admin · CMD
                </span>
              </div>
              <div style="font-size:11.5px;color:#475569;margin-top:4px;">
                Source: <code>${esc(meta.fileName || 'Franchise_Onboarding_Dashboard_v2.xlsx')}</code> · Tab: <strong>${esc(meta.activeSheetName || 'Franchise Master Data')}</strong> ·
                Live Rows: <strong>${k.totalFranchises || 0}</strong> (up to Row ${k.maxSheetRow || 0}${k.row48PlusCount > 0 ? `, incl. ${k.row48PlusCount} Row 48+` : ''}) ·
                Synced: <strong>${esc(meta.syncedAtIst || 'Now')}</strong>
              </div>
              ${meta.warning ? `<div style="font-size:11px;color:#b45309;font-weight:700;margin-top:3px;">ℹ️ ${esc(meta.warning)}</div>` : ''}
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
              <button type="button" class="smyk854-btn smyk854-btn-primary" onclick="window.smykOnbV2SyncLiveNow()">🔄 Sync Live Sheet</button>
              ${/mmittal2000|manish\.mittal|vault\.admin/i.test(String(auth.email || '')) ? `<a href="/api/v1052/franchise-onboarding-dashboard/export.csv?${buildAuthQs854()}" data-bulk-export="1" class="smyk854-btn">⬇️ Export CSV</a>` : ''}
              <a href="${esc(meta.sheetUrl || 'https://docs.google.com/spreadsheets/d/1aEF2S3GehvLHcVOFsOdxrJtY5xrWVr7H/edit')}" target="_blank" rel="noopener noreferrer" class="smyk854-btn">↗️ Open Google Sheet</a>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid #e2e8f0;">
            <button type="button" style="${tabBtnStyle(tab === 'OVERVIEW')}" onclick="window.smykOnbV2SwitchTab('OVERVIEW')">1. Executive Overview</button>
            <button type="button" style="${tabBtnStyle(tab === 'MASTER')}" onclick="window.smykOnbV2SwitchTab('MASTER')">2. Master Tracker (${(d.rows || []).length})</button>
            <button type="button" style="${tabBtnStyle(tab === 'BOTTLENECKS')}" onclick="window.smykOnbV2SwitchTab('BOTTLENECKS')">3. Milestone Bottlenecks (10 Steps)</button>
          </div>
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  window.renderFranchiseOnboardingLiveV2Dashboard = async function (hostId, forceRefresh) {
    ONB_V2_UI_STATE.hostId = hostId || 'smyk854FranStageHost';
    const host = document.getElementById(ONB_V2_UI_STATE.hostId);
    if (!host) return;
    host.innerHTML = '<div class="smyk854-card" style="padding:26px;text-align:center;color:#475569;font-weight:700;">⏳ Syncing Live Franchise Onboarding Dashboard (Franchise_Onboarding_Dashboard_v2.xlsx)...</div>';
    const d = await apiGet854('/api/v1052/franchise-onboarding-dashboard', forceRefresh ? { forceRefresh: '1' } : {});
    if (!d || !d.ok) {
      host.innerHTML = `<div class="smyk854-card" style="border-top:4px solid #dc2626;"><h3>🔒 Access Restricted</h3><p>${esc((d && d.error) || 'Franchise Onboarding Dashboard is scoped strictly to Franchise Team, Sub-Admin & CMD.')}</p></div>`;
      return;
    }
    ONB_V2_UI_STATE.data = d;
    paintFranchiseOnboardingLiveV2Dom();
  };

  window.smykOnbV2SwitchTab = function (tabName) {
    ONB_V2_UI_STATE.activeTab = tabName;
    paintFranchiseOnboardingLiveV2Dom();
  };

  window.smykOnbV2SetFilter = function (key, val) {
    ONB_V2_UI_STATE.filters[key] = val;
    paintFranchiseOnboardingLiveV2Dom();
    if (key === 'search') {
      const inp = document.getElementById('smykOnbV2Search');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  };

  window.smykOnbV2ResetFilters = function () {
    ONB_V2_UI_STATE.filters = {
      search: '', state: 'ALL', salesExecutive: 'ALL', paymentStatus: 'ALL',
      onboardingStage: 'ALL', leadSource: 'ALL', milestoneKey: 'ALL', milestoneState: 'INCOMPLETE'
    };
    paintFranchiseOnboardingLiveV2Dom();
  };

  window.smykOnbV2DrillFilter = function (key, val) {
    window.smykOnbV2ResetFilters();
    ONB_V2_UI_STATE.filters[key] = val;
    ONB_V2_UI_STATE.activeTab = 'MASTER';
    paintFranchiseOnboardingLiveV2Dom();
  };

  window.smykOnbV2SelectMilestone = function (msKey) {
    ONB_V2_UI_STATE.selectedMilestoneKey = msKey;
    paintFranchiseOnboardingLiveV2Dom();
  };

  window.smykOnbV2SyncLiveNow = async function () {
    notify854('Syncing live data from Franchise_Onboarding_Dashboard_v2.xlsx...');
    const r = await apiPost854('/api/v1052/franchise-onboarding-dashboard/sync', {});
    if (!r || !r.ok) {
      return notify854((r && r.error) || 'Live sheet sync failed.', true);
    }
    await window.renderFranchiseOnboardingLiveV2Dashboard(ONB_V2_UI_STATE.hostId, false);
    notify854(`Synced ${(r.kpis && r.kpis.totalFranchises) || 0} live franchise rows (up to Row ${(r.kpis && r.kpis.maxSheetRow) || 0})!`);
  };

  window.smykOnbV2InspectRow = function (sheetRowNumber) {
    const d = ONB_V2_UI_STATE.data;
    const row = d && Array.isArray(d.rows) ? d.rows.find(x => Number(x.sheetRowNumber) === Number(sheetRowNumber)) : null;
    if (!row) return;
    const existing = document.getElementById('smykOnbV2RowModal');
    if (existing) existing.remove();
    const rawEntries = Object.entries(row.rawColumns || {});
    const wrap = document.createElement('div');
    wrap.id = 'smykOnbV2RowModal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = `
      <div style="background:#fff;border-radius:14px;max-width:780px;width:100%;max-height:85vh;overflow:auto;padding:18px;box-shadow:0 24px 60px rgba(15,23,42,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">
          <div>
            <h3 style="margin:0;font-size:16px;font-weight:900;">📋 Sheet Row ${row.sheetRowNumber} — ${esc(row.city)} (${esc(row.state)})</h3>
            <div style="font-size:11.5px;color:#475569;">${esc(row.dealId)} · Executive: <strong>${esc(row.salesExecutive)}</strong> · Stage: <strong>${esc(row.onboardingStage)}</strong></div>
          </div>
          <button type="button" class="smyk854-btn" onclick="document.getElementById('smykOnbV2RowModal').remove()">✕ Close</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;">
          ${rawEntries.map(([k, v]) => `
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;">
              <div style="font-size:10px;font-weight:800;color:#64748b;text-transform:uppercase;">${esc(k)}</div>
              <div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-top:2px;word-break:break-word;">${esc(v || '—')}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(wrap);
  };

})();

;(function () { try { if (document.getElementById('smyk12150FldCss')) return; const st = document.createElement('style'); st.id = 'smyk12150FldCss'; st.textContent = '.smyk12150-fld{display:flex;flex-direction:column;gap:3px;min-width:0;font-size:11px;font-weight:600;color:#475569}.smyk12150-fld>input,.smyk12150-fld>select{width:100%;min-width:0;box-sizing:border-box}'; (document.head || document.documentElement).appendChild(st); } catch (_e) {} })();
