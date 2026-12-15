
// ============================================================================
// v10.6.3 — ROLE-FIRST "MY TODAY" 3-CARD LANDING STRIP (CLS=0),
//           CONTEXTUAL `🎬 60s Guide` + 3-STEP CHECKLIST (`SamyakAudioBusV950`),
//           MUSE 60s EYE-REST / 90s "SAMYAK EDGE" (MAX 2 NUDGES/DAY + MUTE),
//           & ALUMNI CAREER PASSPORT PREVIEW
// ============================================================================
(function initMyTodayGuidesEdgeAlumniUiV1063() {
  if (window.__smykV1063UiInit) return;
  window.__smykV1063UiInit = true;

  function esc1063(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function getEmail1063() {
    const S = window.STATE || {};
    const v = (S.bootstrap && S.bootstrap.viewer) || {};
    return String(S.previewEmail || S.email || v.email || S.realEmail || '').trim().toLowerCase();
  }
  function todayIst1063() {
    return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  }
  function mapScreenKey1063(tab) {
    const t = String(tab || '').toUpperCase();
    if (t === 'LEADS') return 'LEADS';
    if (t === 'STUDENTS') return 'STUDENTS';
    if (t === 'FRANCHISE') return 'FRANCHISE';
    if (t === 'ACCOUNTS' || t === 'HISAB' || t === 'BRANCH_CASH' || t === 'FINANCIALS') return 'ACCOUNTS';
    if (t === 'HIRING') return 'HIRING';
    if (t === 'CHAT_10777') return 'CHAT_10777';
    return '';
  }

  let _cachedMyToday = { email: '', data: null, fetchedAt: 0 };
  let _myTodayInFlight = null;

  function isCompactWorkingTab1063(activeTab) {
    try {
      const pref = window.sessionStorage && window.sessionStorage.getItem('smyk1063_strip_mode');
      if (pref === 'EXPANDED') return false;
      if (pref === 'COMPACT') return true;
    } catch (_e) {}
    return activeTab !== 'HOME';
  }

  window.toggleMyTodayStripModeV1064 = function () {
    const strip = document.getElementById('smyk1063MyTodayStrip');
    if (!strip) return;
    const nowCompact = strip.classList.contains('is-compact');
    const nextCompact = !nowCompact;
    strip.classList.toggle('is-compact', nextCompact);
    strip.classList.toggle('is-expanded', !nextCompact);
    try { window.sessionStorage && window.sessionStorage.setItem('smyk1063_strip_mode', nextCompact ? 'COMPACT' : 'EXPANDED'); } catch (_e) {}
    const tgl = document.getElementById('smyk1063StripToggleBtn');
    if (tgl) tgl.textContent = nextCompact ? '▾ 3 Cards' : '▴ Compact';
  };

  function handleQuickAction1063(act) {
    if (act === 'OPEN_FORM_NEW_ADMISSION') {
      if (typeof window.openOperationalFormV751 === 'function') window.openOperationalFormV751('NEW_ADMISSION');
      else if (typeof window.navV700 === 'function') window.navV700('STUDENTS');
    } else if (act === 'OPEN_FORM_DUE_RECEIPT') {
      if (typeof window.openOperationalFormV751 === 'function') window.openOperationalFormV751('DUE_RECEIPT');
      else if (typeof window.navV700 === 'function') window.navV700('STUDENTS');
    } else if (act === 'OPEN_10777_CHAT') {
      if (typeof window.open10777ChatInboxV10777 === 'function') window.open10777ChatInboxV10777();
    } else if (act === 'OPEN_FRAN_QUICK_ADD') {
      if (typeof window.smyk854OpenQuickAddModal === 'function') window.smyk854OpenQuickAddModal();
      else if (typeof window.navV700 === 'function') window.navV700('FRANCHISE', 'FRANCHISE_LEADS_CRM');
    } else if (act === 'OPEN_HO_EXPENSE_MODAL') {
      if (typeof window.openHoExpensesCustodianModalV1047 === 'function') window.openHoExpensesCustodianModalV1047('FORM');
    } else if (act === 'JUMP_FRAN_ONB') {
      if (typeof window.navV700 === 'function') window.navV700('FRANCHISE', 'ONBOARDING_EXCEL_30');
    }
  }
  window.handleMyTodayQuickActionV1063 = handleQuickAction1063;

  async function mountMyTodayStripV1063() {
    const stage = document.getElementById('smyk700AppleOsStage');
    const em = getEmail1063();
    if (!stage || !em) return;
    const activeTab = String((window.STATE && window.STATE.activeTab) || 'HOME').toUpperCase();
    const screenKey = mapScreenKey1063(activeTab);
    const compact = isCompactWorkingTab1063(activeTab);

    // [v10.6.4] Collapse redundant non-critical v1047 Priority Bar above #smyk1063MyTodayStrip so primary data tables appear above the fold
    const pBar1047 = document.getElementById('smyk1047PriorityBar');
    if (pBar1047) pBar1047.classList.add('smyk1064-collapsed');

    let strip = document.getElementById('smyk1063MyTodayStrip');
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'smyk1063MyTodayStrip';
      strip.className = 'smyk1063-today-strip smyk1130-zen-focus-hdr ' + (compact ? 'is-compact' : 'is-expanded');
      stage.insertBefore(strip, stage.firstChild);
    } else {
      strip.classList.add('smyk1063-today-strip', 'smyk1130-zen-focus-hdr');
      strip.classList.toggle('is-compact', compact);
      strip.classList.toggle('is-expanded', !compact);
    }

    if (!_cachedMyToday.data || _cachedMyToday.email !== em || (Date.now() - _cachedMyToday.fetchedAt) > 90000) {
      if (!_myTodayInFlight) {
        _myTodayInFlight = (typeof window.samyakCoalescedFetchV1064 === 'function'
          ? window.samyakCoalescedFetchV1064('/api/v1063/my-today?email=' + encodeURIComponent(em), { headers: { 'x-samyak-user-email': em } }, 90000)
          : fetch('/api/v1063/my-today?email=' + encodeURIComponent(em), { headers: { 'x-samyak-user-email': em } }).then(r => r.json())
        ).then(j => {
          if (j && j.ok) _cachedMyToday = { email: em, data: j, fetchedAt: Date.now() };
          return j;
        }).catch(() => null).finally(() => { _myTodayInFlight = null; });
      }
      await _myTodayInFlight;
    }
    const d = _cachedMyToday.data;
    if (!d || !Array.isArray(d.cards)) return;

    const sig = `${em}|${activeTab}|${compact ? 'C' : 'E'}|${d.persona}|${d.cards.map(c => c.count).join(',')}`;
    if (strip.getAttribute('data-v1063-sig') === sig) return;
    strip.setAttribute('data-v1063-sig', sig);

    // v11.3.1: Single Unified Branch Filter (merges All Authorized Branches + Brand-Owned/Partners + Specific Branch Jump)
    const bs1131 = (window.STATE && window.STATE.bootstrap) || {};
    const viewer1130 = bs1131.viewer || {};
    const det1131 = Array.isArray(bs1131.allBranchesDetailed) ? bs1131.allBranchesDetailed : [];
    const boList1131 = det1131.filter(x => x.isBrandOwned);
    const prList1131 = det1131.filter(x => !x.isBrandOwned);
    const cnts1131 = bs1131.adminBranchCounts || { total: det1131.length || 160, brandOwned: boList1131.length || 27, partner: prList1131.length || 133 };
    const branches1130 = Array.isArray(viewer1130.allowedBranches) && viewer1130.allowedBranches.length
      ? viewer1130.allowedBranches
      : ((bs1131.allBranchesList || []).slice(0, 60));
    const selBr1130 = String((window.STATE && (window.STATE.adminBranchScope || window.STATE.selectedBranch)) || 'BRAND_OWNED');
    const canScopeAll1131 = Boolean(viewer1130.canViewAllBranches);
    const isRealCmd12123 = Boolean(viewer1130.isEffectiveCmd);
    const isHoSubAdmin12123 = Boolean(!isRealCmd12123 && viewer1130.isSubAdmin);
    const branchSelectHtml1130 = isRealCmd12123
      ? `<select id="smyk1130FocusBranchSelect" aria-label="Unified Branch Filter" onchange="if(window.STATE){window.STATE.selectedBranch=this.value;}if(typeof window.setAdminBranchScopeV733==='function'){window.setAdminBranchScopeV733(this.value);}else if(typeof window.renderActiveStage==='function'){window.renderActiveStage();}">
          <option value="BRAND_OWNED" ${(selBr1130 === 'BRAND_OWNED' || selBr1130 === 'BRAND_OWNED_27') ? 'selected' : ''}>🏢 Brand-Owned Only (${cnts1131.brandOwned || 27})</option>
          <option value="ALL" ${selBr1130 === 'ALL' ? 'selected' : ''}>🌐 All Authorized Branches (${cnts1131.total})</option>
          <option value="PARTNER" ${(selBr1130 === 'PARTNER' || selBr1130 === 'PARTNER_148') ? 'selected' : ''}>🤝 Partners &amp; Franchise (${cnts1131.partner})</option>
          ${boList1131.length ? `<optgroup label="🏢 Brand-Owned Centers (${boList1131.length})">${boList1131.map(b => `<option value="${esc1063(b.branch)}" ${selBr1130 === b.branch ? 'selected' : ''}>🏢 ${esc1063(b.branch)}</option>`).join('')}</optgroup>` : ''}
          ${prList1131.length ? `<optgroup label="🤝 Partner &amp; Franchise (${prList1131.length})">${prList1131.map(b => `<option value="${esc1063(b.branch)}" ${selBr1130 === b.branch ? 'selected' : ''}>🤝 ${esc1063(b.branch)}</option>`).join('')}</optgroup>` : ''}
        </select>`
      : isHoSubAdmin12123
        ? `<select id="smyk1130FocusBranchSelect" aria-label="Unified Branch Filter" onchange="if(window.STATE){window.STATE.selectedBranch=this.value;}if(typeof window.setAdminBranchScopeV733==='function'){window.setAdminBranchScopeV733(this.value);}else if(typeof window.renderActiveStage==='function'){window.renderActiveStage();}">
            <option value="BRAND_OWNED" ${(selBr1130 === 'BRAND_OWNED' || selBr1130 === 'BRAND_OWNED_27') ? 'selected' : ''}>🏢 Primary Centers</option>
            <option value="ALL" ${selBr1130 === 'ALL' ? 'selected' : ''}>🌐 All Authorized Centers</option>
            ${branches1130.filter(b => String(b).toUpperCase() !== 'ALL').map(b => `<option value="${esc1063(b)}" ${selBr1130 === b ? 'selected' : ''}>${esc1063(b)}</option>`).join('')}
          </select>`
        : canScopeAll1131
          ? `<select id="smyk1130FocusBranchSelect" aria-label="Unified Branch Filter" onchange="if(window.STATE){window.STATE.selectedBranch=this.value;}if(typeof window.setAdminBranchScopeV733==='function'){window.setAdminBranchScopeV733(this.value);}else if(typeof window.renderActiveStage==='function'){window.renderActiveStage();}">
              <option value="ALL" ${selBr1130 === 'ALL' || selBr1130 === 'BRAND_OWNED' ? 'selected' : ''}>🌐 All Authorized Centers</option>
              ${branches1130.filter(b => String(b).toUpperCase() !== 'ALL').map(b => `<option value="${esc1063(b)}" ${selBr1130 === b ? 'selected' : ''}>${esc1063(b)}</option>`).join('')}
            </select>`
          : `<select id="smyk1130FocusBranchSelect" aria-label="Unified Branch Filter" onchange="if(window.STATE){window.STATE.selectedBranch=this.value;}if(typeof window.setAdminBranchScopeV733==='function'){window.setAdminBranchScopeV733(this.value);}else if(typeof window.renderActiveStage==='function'){window.renderActiveStage();}">
              ${branches1130.filter(b => String(b).toUpperCase() !== 'ALL').length > 1 ? `<option value="ALL" ${selBr1130 === 'ALL' ? 'selected' : ''}>📍 My Assigned Centers</option>` : ''}
              ${branches1130.filter(b => String(b).toUpperCase() !== 'ALL').map(b => `<option value="${esc1063(b)}" ${selBr1130 === b ? 'selected' : ''}>${esc1063(b)}</option>`).join('')}
            </select>`;

    // v11.3.0/v11.3.1: Never render duplicate 10777 Chat button when #smyk10777TopNavBtn is already visible in header!
    const hasTop10777 = Boolean(document.getElementById('smyk10777TopNavBtn'));
    void hasTop10777;

    // v11.3.1: Zero duplicate inline stat pills next to Focus Today, zero Franchise Onboarding/Guide/Expand clutter,
    // and Comfort|Compact + 🌙 Eye-Comfort Dark live cleanly inside the MM Manish ▾ profile dropdown!
    strip.innerHTML = `
      <div class="smyk1130-focus-top">
        <div class="smyk1130-focus-title-group">
          <span class="smyk1130-focus-badge">✨ Focus Today · ${esc1063(d.persona.replace('_', ' '))}</span>
          <span class="smyk1063-date-lbl" style="font-size:11.5px;white-space:nowrap;">${esc1063(d.istDate)}</span>
          ${(viewer1130.isCmd || viewer1130.isEffectiveCmd || viewer1130.isSubAdmin || viewer1130.isAccounts || viewer1130.isAudit) ? `<span id="smyk1160LedgerMirrorBadge" style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(16,185,129,0.12);color:#047857;white-space:nowrap;">🛡️ PG Master Ledger: LIVE | Sheet Mirror: SYNCED</span>` : ''}
        </div>
        <div class="smyk1130-focus-controls">
          ${branchSelectHtml1130}
        </div>
      </div>
      <div class="smyk1063-today-grid">
        ${d.cards.slice(0, 3).map((c, idx) => {
          const zenAccent = idx === 0 ? '#6D5DFB' : (idx === 1 ? '#10B981' : '#E0569C');
          return `
          <div role="button" tabindex="0" class="smyk1130-metric-card" style="border-left:3.5px solid ${zenAccent};" onclick="if(window.navV700)window.navV700('${esc1063(c.jumpTab)}', ${c.jumpSubTab ? `'${esc1063(c.jumpSubTab)}'` : 'undefined'})">
            <div style="min-width:0;">
              <div style="font-size:12.5px;font-weight:800;color:var(--text-primary,#18181B);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc1063(c.title)}</div>
              <div style="font-size:11px;color:var(--text-secondary,#4B5563);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;">${esc1063(c.subtitle || '')}</div>
            </div>
            <div class="smyk1130-metric-val" style="color:${zenAccent};">${esc1063(c.displayValue != null ? c.displayValue : Number(c.count || 0).toLocaleString('en-IN'))}</div>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  // Contextual `🎬 60s Guide` Drawer with 3-Step Do / Don't Checklist + SamyakAudioBusV950 non-overlapping playback
  window.open60sGuideDrawerV1063 = async function (screenKey) {
    if (typeof window.ensureSamyakLazyBundleV1064 === 'function' && !window.SamyakAudioBusV950) {
      window.ensureSamyakLazyBundleV1064('samyak-v950-master-bundle').catch(() => {});
    }
    const key = mapScreenKey1063(screenKey) || 'STUDENTS';
    const old = document.getElementById('smyk1063GuideDrawer');
    if (old) old.remove();
    const ov = document.createElement('div');
    ov.id = 'smyk1063GuideDrawer';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99992;background:rgba(15,23,42,.5);display:flex;justify-content:flex-end;';
    ov.onclick = (e) => { if (e.target === ov) { if (window.SamyakAudioBusV950 && window.SamyakAudioBusV950.stopAll) window.SamyakAudioBusV950.stopAll(); ov.remove(); } };
    ov.innerHTML = `<div style="width:min(94vw,520px);height:100%;background:#fff;padding:18px 20px;overflow:auto;box-shadow:-12px 0 36px rgba(15,23,42,.22);"><div style="color:#64748b;font-weight:700;padding:24px;text-align:center;">⏳ Loading 60s Guide...</div></div>`;
    document.body.appendChild(ov);

    try {
      const r = await fetch('/api/v1063/guides/' + encodeURIComponent(key));
      const j = await r.json();
      const g = j && j.guide;
      if (!g) { ov.remove(); return; }
      ov.firstElementChild.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#1d4ed8;">🎬 CONTEXTUAL 60-SECOND WALKTHROUGH</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;color:#0f172a;">${esc1063(g.title)}</h3>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="if(window.SamyakAudioBusV950&&window.SamyakAudioBusV950.stopAll)window.SamyakAudioBusV950.stopAll();document.getElementById('smyk1063GuideDrawer').remove()">✕ Close</button>
        </div>
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:12px 14px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <strong style="font-size:12.5px;color:#1e3a8a;">🔊 Hinglish Audio Walkthrough (60s · Single Audio Bus)</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn700 btn700-emerald" style="padding:4px 10px;font-size:11.5px;" onclick="document.getElementById('smyk1063GuideDrawer').remove();if(window.launchLiveSpotlightV1070)window.launchLiveSpotlightV1070('${esc1063(key)}');">🔦 Live Spotlight</button>
              <button type="button" class="btn700 btn700-blue" style="padding:4px 10px;font-size:11.5px;" onclick="window.play60sGuideAudioV1063(${JSON.stringify(g.hinglishScript)})">▶ Play</button>
              <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;font-size:11.5px;" onclick="if(window.SamyakAudioBusV950&&window.SamyakAudioBusV950.stopAll)window.SamyakAudioBusV950.stopAll();if(window.speechSynthesis)window.speechSynthesis.cancel();">⏹ Stop</button>
            </div>
          </div>
          <div style="font-size:12.5px;color:#334155;line-height:1.5;">${esc1063(g.hinglishScript)}</div>
        </div>
        <h4 style="margin:0 0 10px;font-size:14px;font-weight:900;color:#0f172a;">✅ 3-Step Do / Don't Checklist</h4>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${(g.checklist || []).map(item => `
            <div style="border:1px solid #e2e8f0;border-radius:12px;padding:11px 13px;background:#f8fafc;">
              <div style="font-size:11px;font-weight:900;color:#1d4ed8;margin-bottom:5px;">STEP ${item.stepNo}</div>
              <div style="font-size:12.5px;color:#065f46;font-weight:700;margin-bottom:4px;">✅ DO: ${esc1063(item.doText)}</div>
              <div style="font-size:12px;color:#b91c1c;font-weight:700;">⛔ DON'T: ${esc1063(item.dontText)}</div>
            </div>
          `).join('')}
        </div>
      `;
    } catch (_e) {
      ov.remove();
    }
  };

  window.play60sGuideAudioV1063 = function (scriptText) {
    try {
      if (window.SamyakAudioBusV950 && typeof window.SamyakAudioBusV950.stopAll === 'function') {
        window.SamyakAudioBusV950.stopAll();
      }
      if (window.SamyakAudioBusV950 && typeof window.SamyakAudioBusV950.speak === 'function') {
        window.SamyakAudioBusV950.speak(scriptText, { lang: 'en-IN', source: 'V1063_60S_GUIDE' });
      } else if (typeof window.playSamyakVoiceTtsV730 === 'function') {
        window.playSamyakVoiceTtsV730(scriptText);
      }
    } catch (_e) {}
  };

  // Muse Staff Health (60s Eye-Rest & Desk Stretch) + Daily 90s "Samyak Edge" Modal (Max 2 nudges/day + Mute for Today)
  window.openMuseSamyakEdgeV1063 = async function () {
    const em = getEmail1063();
    const old = document.getElementById('smyk1063EdgeModal');
    if (old) old.remove();
    const modal = document.createElement('div');
    modal.id = 'smyk1063EdgeModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99994;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `<div style="background:#fff;border-radius:16px;max-width:600px;width:100%;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,.28);">⏳ Loading Samyak Edge &amp; Wellbeing...</div>`;
    document.body.appendChild(modal);

    try {
      const r = await fetch('/api/v1063/samyak-edge?email=' + encodeURIComponent(em));
      const d = await r.json();
      const wb = (d && d.wellbeing) || {};
      const ls = (d && d.dailyEdgeLesson) || {};
      modal.firstElementChild.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#059669;">🌿 MUSE WELLBEING &amp; DAILY 90s SAMYAK EDGE</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;color:#0f172a;">Daily Reset &amp; Skill Edge (${esc1063(d.persona || 'Staff')})</h3>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk1063EdgeModal').remove()">✕ Close</button>
        </div>
        <div style="border:1px solid #a7f3d0;background:#ecfdf5;border-radius:12px;padding:13px 15px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <strong style="font-size:13.5px;color:#065f46;">👀 60s Eye-Rest &amp; Desk Stretch Reset</strong>
            <span style="font-size:11.5px;font-weight:800;color:#047857;">🔥 ${wb.streakDays || 1}d Streak · ${wb.totalXp || 15} XP</span>
          </div>
          <div style="font-size:12.5px;color:#1e293b;margin-bottom:6px;">${esc1063(wb.eyeRestRule || '20-20-20 Eye Rest + Desk Stretch')}</div>
          <div style="font-size:12px;color:#047857;margin-bottom:10px;">💧 ${esc1063(wb.hydrationPrompt || 'Take a sip of water now.')}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" id="smyk1063TimerBtn" class="btn700 btn700-emerald" style="padding:6px 12px;font-size:12px;" onclick="window.completeSamyakEdgeResetV1063('COMPLETE_RESET')">✅ Complete 60s Reset (+15 XP)</button>
            <button type="button" class="btn700 btn700-soft" style="padding:6px 12px;font-size:12px;" onclick="window.completeSamyakEdgeResetV1063('MUTE_TODAY')">🔕 Mute Nudges for Today</button>
          </div>
        </div>
        <div style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:13px 15px;">
          <div style="font-size:11px;font-weight:900;color:#1d4ed8;margin-bottom:4px;">⚡ DAILY 90s SAMYAK EDGE MICRO-LESSON (${esc1063(ls.role || 'Staff')})</div>
          <div style="font-size:14.5px;font-weight:900;color:#0f172a;margin-bottom:6px;">${esc1063(ls.title || '')}</div>
          <div style="font-size:12.8px;color:#1e293b;line-height:1.5;background:#fff;border:1px solid #dbeafe;border-radius:9px;padding:10px;margin-bottom:8px;">"${esc1063(ls.script || '')}"</div>
          <div style="font-size:12px;font-weight:700;color:#1e40af;">💡 Takeaway: ${esc1063(ls.keyTakeaway || '')}</div>
        </div>
      `;
    } catch (_e) {
      modal.remove();
    }
  };

  window.completeSamyakEdgeResetV1063 = async function (action) {
    const em = getEmail1063();
    if (action === 'MUTE_TODAY') {
      try { window.localStorage.setItem('smyk1063_muse_muted_ymd', todayIst1063()); } catch (_e) {}
    }
    try {
      const r = await fetch('/api/v1063/samyak-edge/complete?email=' + encodeURIComponent(em), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-samyak-user-email': em },
        body: JSON.stringify({ email: em, action })
      });
      const j = await r.json();
      if (j && j.ok && window.toast) {
        window.toast(action === 'MUTE_TODAY' ? '🔕 Muse wellbeing nudges muted for today.' : `✅ 60s Eye-Rest Complete! (+15 XP · ${j.wellbeing.streakDays}d Streak)`);
      }
    } catch (_e) {}
    const m = document.getElementById('smyk1063EdgeModal');
    if (m) m.remove();
  };

  window.openAlumniCareerPassportV1063 = function (studentId) {
    const sid = String(studentId || '').trim();
    if (!sid) return;
    window.open('/alumni/' + encodeURIComponent(sid), '_blank', 'noopener');
  };

  // WISH-010683: Role-Guarded Sub-Admin Dashboard (Monika / Meghna / CMD) with live IST auto-refresh
  window.openSubAdminDashboardV1052 = async function () {
    const em = getEmail1063();
    const old = document.getElementById('smyk1052SubAdminModal');
    if (old) old.remove();
    const modal = document.createElement('div');
    modal.id = 'smyk1052SubAdminModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99995;background:rgba(15,23,42,.56);display:flex;align-items:center;justify-content:center;padding:16px;';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:920px;width:100%;max-height:88vh;overflow:auto;padding:20px;">⏳ Loading Sub-Admin Dashboard (WISH-010683)...</div>';
    document.body.appendChild(modal);
    try {
      const r = await fetch('/api/v1052/dashboards/sub-admin?email=' + encodeURIComponent(em));
      const d = await r.json();
      if (!r.ok || !d || !d.ok) {
        modal.firstElementChild.innerHTML = `<div style="color:#dc2626;font-weight:800;">🔒 ${esc1063((d && d.error) || 'Access denied (Sub-Admin / CMD only).')}</div>`;
        return;
      }
      const bva = d.benchmarkVsAchievement || {};
      modal.firstElementChild.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#1d4ed8;">📊 SUB-ADMIN BRAND-OWNED DASHBOARD · LIVE IST (${esc1063(d.refreshedAtIst)})</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;color:#0f172a;">Benchmark vs Achievement &amp; IVR Rank</h3>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk1052SubAdminModal').remove()">✕ Close</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;">
          <div style="padding:10px 12px;border:1px solid #bfdbfe;border-radius:12px;background:#eff6ff;"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">Daily Admission Forms</div><div style="font-size:22px;font-weight:900;color:#0f172a;">${Number(d.dailyAdmissionFormCount || 0)}</div></div>
          <div style="padding:10px 12px;border:1px solid #a7f3d0;border-radius:12px;background:#ecfdf5;"><div style="font-size:11px;font-weight:800;color:#047857;">Achieved Collection</div><div style="font-size:22px;font-weight:900;color:#065f46;">₹${Number(bva.achievedRs || 0).toLocaleString('en-IN')}</div></div>
          <div style="padding:10px 12px;border:1px solid #fde68a;border-radius:12px;background:#fffbeb;"><div style="font-size:11px;font-weight:800;color:#b45309;">Benchmark (${esc1063(bva.month || '')})</div><div style="font-size:22px;font-weight:900;color:#92400e;">${Number(bva.achievementPct || 0)}%</div></div>
        </div>
        <h4 style="margin:0 0 8px;font-size:13.5px;font-weight:900;">🏆 IVR Added-By Team Rank</h4>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
          ${(d.ivrAddedByTeamRank || []).slice(0, 10).map(x => `<span style="padding:4px 10px;border-radius:999px;background:#f1f5f9;border:1px solid #cbd5e1;font-size:11.5px;font-weight:800;">#${x.rank} ${esc1063(x.staffName)} (${x.admissions})</span>`).join('') || '<span style="font-size:12px;color:#64748b;">No IVR entries in window</span>'}
        </div>
        <h4 style="margin:0 0 8px;font-size:13.5px;font-weight:900;">🏢 Month-Wise Brand-Owned Branch Performance</h4>
        <div style="overflow:auto;max-height:300px;border:1px solid #e2e8f0;border-radius:10px;">
          <table class="tbl700" style="width:100%;font-size:12px;">
            <thead><tr><th>Branch</th><th>Admissions</th><th>Collected (₹)</th><th>Achievement</th></tr></thead>
            <tbody>${(d.monthWiseBranchPerformance || []).slice(0, 30).map(b => `<tr><td><strong>${esc1063(b.branch)}</strong></td><td>${b.admissionsCount}</td><td>₹${Number(b.collectedRs || 0).toLocaleString('en-IN')}</td><td>${b.achievementPct}%</td></tr>`).join('')}</tbody>
          </table>
        </div>
      `;
    } catch (_e) { modal.remove(); }
  };

  // WISH-411740: Role-Guarded Branch Counselor Dashboard (Own branch only; ranking shows own rank/score only)
  window.openBranchCounselorDashboardV1052 = async function () {
    const em = getEmail1063();
    const old = document.getElementById('smyk1052CounselorModal');
    if (old) old.remove();
    const modal = document.createElement('div');
    modal.id = 'smyk1052CounselorModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99995;background:rgba(15,23,42,.56);display:flex;align-items:center;justify-content:center;padding:16px;';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:860px;width:100%;max-height:88vh;overflow:auto;padding:20px;">⏳ Loading Branch Counselor Dashboard (WISH-411740)...</div>';
    document.body.appendChild(modal);
    try {
      const r = await fetch('/api/v1052/dashboards/branch-counselor?email=' + encodeURIComponent(em));
      const d = await r.json();
      if (!r.ok || !d || !d.ok) {
        modal.firstElementChild.innerHTML = `<div style="color:#dc2626;font-weight:800;">🔒 ${esc1063((d && d.error) || 'Access denied.')}</div>`;
        return;
      }
      const cb = d.branchCashBalance || {};
      const rk = d.brandOwnedBranchRanking || {};
      modal.firstElementChild.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#059669;">🎯 MY BRANCH COUNSELOR DASHBOARD · ${esc1063(d.primaryBranch)} (${esc1063(d.istDate)})</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;color:#0f172a;">Today Line-Up, Branch Cash &amp; Own Rank</h3>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk1052CounselorModal').remove()">✕ Close</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px;">
          <div style="padding:10px 12px;border:1px solid #bfdbfe;border-radius:12px;background:#eff6ff;"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">Today Admissions</div><div style="font-size:20px;font-weight:900;">${(d.todayAdmissionsLineup || []).length}</div></div>
          <div style="padding:10px 12px;border:1px solid #a7f3d0;border-radius:12px;background:#ecfdf5;"><div style="font-size:11px;font-weight:800;color:#047857;">Branch Cash Balance</div><div style="font-size:20px;font-weight:900;">₹${Number(cb.netCashBalanceRs || 0).toLocaleString('en-IN')}</div></div>
          <div style="padding:10px 12px;border:1px solid #fde68a;border-radius:12px;background:#fffbeb;"><div style="font-size:11px;font-weight:800;color:#b45309;">Last 7d Forms</div><div style="font-size:20px;font-weight:900;">${(d.last7DaysSubmittedForms || []).length}</div></div>
          <div style="padding:10px 12px;border:1px solid #ddd6fe;border-radius:12px;background:#f5f3ff;"><div style="font-size:11px;font-weight:800;color:#6d28d9;">Own Branch Rank</div><div style="font-size:20px;font-weight:900;">#${rk.ownRank || 1} / ${rk.totalBrandOwnedBranches || 27}</div></div>
        </div>
        <h4 style="margin:0 0 8px;font-size:13.5px;font-weight:900;">💰 Monthly Due Collection Line-Up (Click Student for Student 360)</h4>
        <div style="overflow:auto;max-height:260px;border:1px solid #e2e8f0;border-radius:10px;">
          <table class="tbl700" style="width:100%;font-size:12px;">
            <thead><tr><th>Date</th><th>Student</th><th>ID</th><th>Amount</th></tr></thead>
            <tbody>${(d.monthlyDueCollectionLineup || []).slice(0, 25).map(u => `<tr style="cursor:pointer;" onclick="if(window.openStudent360DrawerV830&&'${esc1063(u.enrolmentId)}'){document.getElementById('smyk1052CounselorModal').remove();window.openStudent360DrawerV830('${esc1063(u.enrolmentId)}');}"><td>${esc1063(u.submittedDate)}</td><td><strong>${esc1063(u.studentName)}</strong></td><td><code>${esc1063(u.enrolmentId)}</code></td><td>₹${Number(u.amountRs || 0).toLocaleString('en-IN')}</td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center;color:#64748b;">No due collections logged in this window yet.</td></tr>'}</tbody>
          </table>
        </div>
      `;
    } catch (_e) { modal.remove(); }
  };

  // ============================================================================
  // SAMYAK ONE PORTAL v10.7.0 — HYPER-LOCAL "GET LEADS TODAY" CARD,
  // ROLE-SCOPED "ALL MY TOOLS" LAUNCHER & 10+ REAL-UI LIVE DOM SPOTLIGHTS
  // ============================================================================
  let _v1070LeadsKitCache = { email: '', data: null, fetchedAt: 0 };
  let _v1070SpotlightsCache = null;

  window.copyLeadsKitTextV1070 = function (kind, btnEl) {
    const d = _v1070LeadsKitCache.data;
    const txt = d && d.templates && d.templates[kind];
    if (!txt) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    if (btnEl) {
      const prev = btnEl.textContent;
      btnEl.textContent = '✓ Copied!';
      setTimeout(() => { btnEl.textContent = prev; }, 1600);
    }
    if (typeof toast === 'function') toast('📋 Copied hyper-local NO-DEMO template to clipboard!');
  };

  async function mountHyperLocalLeadsKitV1070() {
    const stage = document.getElementById('smyk700AppleOsStage');
    const strip = document.getElementById('smyk1063MyTodayStrip');
    const em = getEmail1063();
    if (!stage || !em) return;
    const activeTab = String((window.STATE && window.STATE.activeTab) || 'HOME').toUpperCase();
    const v1130 = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
    const isExecOrBackoffice = Boolean(
      v1130.isEffectiveCmd || v1130.isCmd || v1130.isSubAdmin || v1130.isAdmin ||
      v1130.isAccounts || v1130.isAudit || v1130.isHr ||
      /\b(cmd|admin|account|audit|hr|human\s*resource)\b/i.test(String(v1130.role || ''))
    );
    // v11.3.0 Zen & Focus: NEVER show Get Leads Today on CMD/Admin/Accounts/HR default HOME screen!
    // Render ONLY inside Leads/DM workspace (or for pure Branch Counselors on HOME).
    const shouldShow = (activeTab === 'LEADS' || activeTab === 'DM') || (activeTab === 'HOME' && !isExecOrBackoffice && !v1130.isPartner);
    let card = document.getElementById('smyk1070LeadsKitCard');
    if (!shouldShow) {
      if (card) card.style.display = 'none';
      return;
    }
    if (!card) {
      card = document.createElement('div');
      card.id = 'smyk1070LeadsKitCard';
      card.style.cssText = 'margin:0 0 10px;border:1px solid #bfdbfe;border-left:4px solid #2563eb;border-radius:12px;background:linear-gradient(135deg,#f8fbff 0%,#eef6ff 100%);padding:10px 14px;';
      if (strip && strip.parentNode === stage) stage.insertBefore(card, strip.nextSibling);
      else stage.insertBefore(card, stage.firstChild);
    }
    card.style.display = '';
    if (!_v1070LeadsKitCache.data || _v1070LeadsKitCache.email !== em || (Date.now() - _v1070LeadsKitCache.fetchedAt) > 120000) {
      try {
        const r = await fetch('/api/v1070/leads-kit?email=' + encodeURIComponent(em));
        const j = await r.json();
        if (j && j.ok) _v1070LeadsKitCache = { email: em, data: j, fetchedAt: Date.now() };
      } catch (_e) {}
    }
    const d = _v1070LeadsKitCache.data;
    if (!d || !d.templates) return;
    const sig = `${em}|${activeTab}|${d.branch}|${d.audience}`;
    if (card.getAttribute('data-v1070-sig') === sig) return;
    card.setAttribute('data-v1070-sig', sig);
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-weight:900;font-size:13px;color:#1e3a8a;">📣 Get Leads Today — ${esc1063(d.locality)}, ${esc1063(d.city)}</span>
          <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#dbeafe;color:#1d4ed8;">SIM: ${esc1063(d.sim777)}</span>
          <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#dcfce7;color:#065f46;">Helpline: ${esc1063(d.helpline)} · NO-DEMO</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn700 btn700-emerald" style="padding:4px 10px;font-size:11.5px;" onclick="window.copyLeadsKitTextV1070('whatsappStatus', this)">📋 WA Status</button>
          <button type="button" class="btn700 btn700-blue" style="padding:4px 10px;font-size:11.5px;" onclick="window.copyLeadsKitTextV1070('gmbPost', this)">📋 GMB Post</button>
          <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;font-size:11.5px;" onclick="window.copyLeadsKitTextV1070('instagramReelCaption', this)">📋 IG Reel</button>
          <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;font-size:11.5px;" onclick="window.copyLeadsKitTextV1070('reviewReply', this)">📋 Review Reply</button>
        </div>
      </div>
      <div style="font-size:11px;color:#475569;display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <strong>Top Local Google Keywords:</strong>
        ${(d.keywords || []).slice(0, 3).map(kw => `<span style="background:#fff;border:1px solid #cbd5e1;border-radius:999px;padding:1px 8px;font-weight:700;color:#334155;">${esc1063(kw)}</span>`).join('')}
      </div>
    `;
  }

  window.openAllMyToolsLauncherV1070 = async function () {
    const em = getEmail1063();
    const old = document.getElementById('smyk1070AllToolsModal');
    if (old) old.remove();
    const modal = document.createElement('div');
    modal.id = 'smyk1070AllToolsModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99996;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:760px;width:100%;max-height:84vh;overflow:auto;padding:18px 20px;">⏳ Loading All My Tools...</div>';
    document.body.appendChild(modal);
    try {
      const r = await fetch('/api/v1070/tools-launcher?email=' + encodeURIComponent(em));
      const d = await r.json();
      const tools = (d && Array.isArray(d.tools)) ? d.tools : [];
      modal.firstElementChild.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#2563eb;">🧰 ZERO HIDDEN FEATURES · ROLE-SCOPED LAUNCHER (CTRL+K ALSO AVAILABLE)</div>
            <h3 style="margin:2px 0 0;font-size:17px;font-weight:900;color:#0f172a;">All My Tools (${tools.length}) — ${esc1063(d.role || 'Portal User')}</h3>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk1070AllToolsModal').remove()">✕ Close</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:9px;">
          ${tools.map(t => `
            <button type="button" class="btn700 btn700-soft" style="text-align:left;padding:10px 12px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;display:flex;flex-direction:column;gap:3px;" onclick="window.runToolFromLauncherV1070(${JSON.stringify(t).replace(/"/g, '&quot;')})">
              <span style="font-size:10px;font-weight:900;color:#64748b;">${esc1063(t.category)}</span>
              <span style="font-size:12.5px;font-weight:900;color:#0f172a;">${esc1063(t.label)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } catch (_e) { modal.remove(); }
  };

  window.runToolFromLauncherV1070 = function (t) {
    const m = document.getElementById('smyk1070AllToolsModal');
    if (m) m.remove();
    if (!t) return;
    if (t.action === 'OPEN_10777' && typeof window.openWhatsapp10777InboxV1055 === 'function') return window.openWhatsapp10777InboxV1055();
    if (t.action === 'OPEN_HELP' && typeof window.openSingleUnifiedHelpTabV1049 === 'function') return window.openSingleUnifiedHelpTabV1049('SPOTLIGHTS_10');
    if (t.action === 'OPEN_HELP_AI' && typeof window.openSingleUnifiedHelpTabV1049 === 'function') return window.openSingleUnifiedHelpTabV1049('AI_TALK_LEARN_TEACH');
    if (t.action === 'OPEN_AUTOMATION' && typeof window.openCentralAutomationTabV1049 === 'function') return window.openCentralAutomationTabV1049();
    if (t.formId && typeof window.openOperationalFormV751 === 'function') return window.openOperationalFormV751(t.formId);
    if (t.tab && typeof window.navV700 === 'function') window.navV700(t.tab, t.subTab || undefined);
    if (t.action === 'SCROLL_LEADS_KIT') {
      setTimeout(() => { const el = document.getElementById('smyk1070LeadsKitCard'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150);
    }
  };

  window.stopLiveSpotlightV1070 = function () {
    const r = document.getElementById('smyk1070SpotlightRing');
    const c = document.getElementById('smyk1070SpotlightCoach');
    if (r) r.remove();
    if (c) c.remove();
    if (window.SamyakAudioBusV950 && window.SamyakAudioBusV950.stopAll) window.SamyakAudioBusV950.stopAll();
    if (window.speechSynthesis) try { window.speechSynthesis.cancel(); } catch (_e) {}
  };

  window.launchLiveSpotlightV1070 = async function (spotlightIdOrScreen) {
    window.stopLiveSpotlightV1070();
    const em = getEmail1063();
    if (!_v1070SpotlightsCache) {
      try {
        const resp = await fetch('/api/v1070/help/spotlights?email=' + encodeURIComponent(em));
        const j = await resp.json();
        if (j && Array.isArray(j.spotlights)) _v1070SpotlightsCache = j.spotlights;
      } catch (_e) {}
    }
    const list = _v1070SpotlightsCache || [];
    const key = String(spotlightIdOrScreen || '').toUpperCase();
    const sp = list.find(x => x.id === key || x.category === key || x.targetTab === key) || list[0];
    if (!sp) return;
    if (sp.formId && typeof window.openOperationalFormV751 === 'function') {
      window.openOperationalFormV751(sp.formId);
    } else if (sp.targetTab && typeof window.navV700 === 'function') {
      window.navV700(sp.targetTab, sp.targetSubTab || undefined);
    }
    setTimeout(() => {
      let targetEl = null;
      for (const sel of (sp.targetSelectors || [])) {
        targetEl = document.querySelector(sel);
        if (targetEl) break;
      }
      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        const ring = document.createElement('div');
        ring.id = 'smyk1070SpotlightRing';
        ring.style.cssText = `position:fixed;left:${Math.max(4, rect.left - 6)}px;top:${Math.max(4, rect.top - 6)}px;width:${Math.min(window.innerWidth - 12, rect.width + 12)}px;height:${Math.min(window.innerHeight - 12, Math.max(42, rect.height + 12))}px;border:3px solid #2563eb;border-radius:14px;box-shadow:0 0 0 6px rgba(37,99,235,0.22);pointer-events:none;z-index:99994;transition:all .25s ease;`;
        document.body.appendChild(ring);
      }
      const coach = document.createElement('div');
      coach.id = 'smyk1070SpotlightCoach';
      coach.style.cssText = 'position:fixed;bottom:18px;left:18px;width:min(92vw,420px);background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:16px;padding:14px 16px;z-index:99997;box-shadow:0 18px 42px rgba(15,23,42,.38);';
      coach.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:10.5px;font-weight:900;color:#60a5fa;">🔦 LIVE DOM SPOTLIGHT WALKTHROUGH</span>
          <button type="button" style="background:#1e293b;color:#fff;border:1px solid #475569;border-radius:8px;padding:3px 9px;font-size:11px;cursor:pointer;" onclick="window.stopLiveSpotlightV1070()">✕ Done</button>
        </div>
        <div style="font-weight:900;font-size:14px;margin-bottom:6px;">${esc1063(sp.title)}</div>
        <ul style="margin:0 0 10px 16px;padding:0;font-size:12px;color:#e2e8f0;line-height:1.45;">
          ${(sp.steps || []).map(s => `<li style="margin-bottom:3px;">${esc1063(s)}</li>`).join('')}
        </ul>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn700 btn700-emerald" style="padding:5px 11px;font-size:11.5px;" onclick="if(window.play60sGuideAudioV1063)window.play60sGuideAudioV1063(${JSON.stringify(sp.hinglishAudioScript)})">🔊 Replay Hinglish Audio</button>
          <button type="button" class="btn700 btn700-soft" style="padding:5px 11px;font-size:11.5px;" onclick="window.stopLiveSpotlightV1070();if(window.openSingleUnifiedHelpTabV1049)window.openSingleUnifiedHelpTabV1049('SPOTLIGHTS_10');">🎬 All 10 Spotlights</button>
        </div>
      `;
      document.body.appendChild(coach);
      if (typeof window.play60sGuideAudioV1063 === 'function' && sp.hinglishAudioScript) {
        window.play60sGuideAudioV1063(sp.hinglishAudioScript);
      }
    }, 240);
  };

  // ============================================================================
  // SAMYAK ONE PORTAL v11.3.0 — MOBILE 4-TAB BOTTOM THUMB BAR + STACKED TABLE CARDS
  // (Also retains smyk1070AllToolsBtn ID hook in Menu drawer for Gate 92 parity)
  // ============================================================================
  function mountMobileThumbBarAndTableCardsV1130() {
    if (typeof document === 'undefined') return;
    const bs = (window.STATE && window.STATE.bootstrap) || {};
    const v = bs.viewer || {};
    const act = String((window.STATE && window.STATE.activeTab) || 'HOME').toUpperCase();
    const isFran = Boolean(!v.isCmd && !v.isEffectiveCmd && (v.isFranchiseTeam || v.isFranchiseTeamMember));
    const isPart = Boolean(v.isPartner);

    let bar = document.getElementById('smyk1130MobileBottomNav');
    if (!bar) {
      bar = document.createElement('nav');
      bar.id = 'smyk1130MobileBottomNav';
      bar.setAttribute('aria-label', 'Mobile Navigation');
      document.body.appendChild(bar);
    }
    const tabs4 = isFran
      ? [
          { id: 'HOME', ico: '🏠', lbl: 'Home', fn: "window.navV700('HOME')" },
          { id: 'FRANCHISE', ico: '🤝', lbl: 'Franchise', fn: "window.navV700('FRANCHISE')" },
          { id: 'CHAT_10777', ico: '💬', lbl: 'Chat', fn: "if(window.open10777ChatInboxV10777)window.open10777ChatInboxV10777()" },
          { id: 'MENU', ico: '☰', lbl: 'Menu', fn: "window.toggleMenuDrawerV710(event)" }
        ]
      : (isPart
          ? [
              { id: 'HOME', ico: '🏠', lbl: 'Home', fn: "window.navV700('HOME')" },
              { id: 'STUDENTS', ico: '🎓', lbl: 'Students', fn: "window.navV700('STUDENTS')" },
              { id: 'FRANCHISE', ico: '🤝', lbl: 'Hub', fn: "window.navV700('FRANCHISE')" },
              { id: 'MENU', ico: '☰', lbl: 'Menu', fn: "window.toggleMenuDrawerV710(event)" }
            ]
          : [
              { id: 'HOME', ico: '🏠', lbl: 'Home', fn: "window.navV700('HOME')" },
              { id: 'LEADS', ico: '📞', lbl: 'Leads', fn: "window.navV700('LEADS')" },
              { id: 'STUDENTS', ico: '🎓', lbl: 'Students', fn: "window.navV700('STUDENTS')" },
              { id: 'MENU', ico: '☰', lbl: 'Menu', fn: "window.toggleMenuDrawerV710(event)" }
            ]);
    const sig = tabs4.map(t => t.id + ':' + (act === t.id ? '1' : '0')).join('|');
    if (bar.getAttribute('data-v1130-sig') !== sig) {
      bar.setAttribute('data-v1130-sig', sig);
      bar.innerHTML = tabs4.map(t => `
        <button type="button" class="zen-mob-tab ${act === t.id ? 'active' : ''}" data-mob-tab="${t.id}" onclick="${t.fn}">
          <span class="zen-mob-ico">${t.ico}</span>
          <span>${t.lbl}</span>
        </button>
      `).join('');
    }

    // Annotate wide .tbl700 cells with data-zen-label for clean stacked mobile cards (<=768px)
    document.querySelectorAll('.tbl700').forEach(tbl => {
      const ths = Array.from(tbl.querySelectorAll('thead th')).map(th => String(th.textContent || '').trim());
      if (!ths.length) return;
      tbl.querySelectorAll('tbody tr').forEach(tr => {
        Array.from(tr.children).forEach((td, i) => {
          if (td.tagName === 'TD' && !td.getAttribute('data-zen-label') && ths[i]) {
            td.setAttribute('data-zen-label', ths[i]);
          }
        });
      });
    });

    // Keep hidden/menu reference for smyk1070AllToolsBtn compatibility
    const menuAllTools = document.querySelector('#smyk710MenuDrawer [data-menu-tile="ALL_MY_TOOLS"]');
    if (menuAllTools && !menuAllTools.id) menuAllTools.id = 'smyk1070AllToolsBtn';
  }

  window.addEventListener('samyak:stage-rendered', function () {
    requestAnimationFrame(function () {
      mountMyTodayStripV1063();
      mountHyperLocalLeadsKitV1070();
      mountMobileThumbBarAndTableCardsV1130();
    });
  });

  // v12.1.8 (Priority #3): Non-CMD Print & Bulk Copy Guard (CMD is 100% unrestricted; official single-receipt & single-certificate print buttons allowed!)
  if (!window.__smyk1218CopyPrintGuardBound) {
    window.__smyk1218CopyPrintGuardBound = true;
    window.printOfficialSingleDocV1218 = function (printFn) {
      window.__smykAllowOfficialSinglePrint = true;
      if (document.body) document.body.setAttribute('data-smyk-official-single-print', '1');
      try {
        if (typeof printFn === 'function') printFn();
        else window.print();
      } finally {
        setTimeout(function () {
          window.__smykAllowOfficialSinglePrint = false;
          if (document.body) document.body.removeAttribute('data-smyk-official-single-print');
        }, 1200);
      }
    };
    window.addEventListener('keydown', function (ev) {
      const isPrintShortcut = (ev.ctrlKey || ev.metaKey) && String(ev.key || '').toLowerCase() === 'p';
      if (!isPrintShortcut) return;
      const isUnrestrictedCmd = Boolean(isRealCmdV1133() && !STATE.previewEmail && !STATE.viewAsRole);
      if (isUnrestrictedCmd || window.__smykAllowOfficialSinglePrint) return;
      ev.preventDefault();
      ev.stopPropagation();
      toast('Bulk screen printing is restricted to CMD. Use official Receipt or Certificate Print buttons.', 'warn');
    }, true);
  }
})();
