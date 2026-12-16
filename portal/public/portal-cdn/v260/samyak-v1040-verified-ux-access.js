/* ============================================================================
 * SAMYAK ONE PORTAL v10.4.0 — UNIFIED CLIENT UX, ACCESS, LEADS CONVERSION INTEL,
 * GUIDED DIGITAL MARKETING #1 RANK WORKSPACE & CMD "SAMYAK" CORPORATE VAULT
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SAMYAK_V1040_VERIFIED_UX_ACTIVE__) return;
  window.__SAMYAK_V1040_VERIFIED_UX_ACTIVE__ = true;

  const ST1040 = {
    moreToolsOpen: { LEADS: false, STUDENTS: false },
    actionsMeOnly: true,
    adminPillar: 'USERS',
    hiringBucket: 'THIS_MONTH',
    dmBranch: '',
    dmSubView: 'MISSION_AND_PACK', // MISSION_AND_PACK | KEYWORDS_30 | BACKLINKS_25
    leadsIntelCache: null,
    dmCacheByBranch: {},
    wishRecog: null,
    wishListening: false,
    voiceCallActive: false,
    samyakVaultCache: null,
    studentPreviewCourse: 'APDS — Advanced Programme in Data Science & AI'
  };

  function esc1040(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getViewer1040() {
    const S = window.STATE || {};
    const v = (S.bootstrap && S.bootstrap.viewer) || {};
    const realEm = String(S.realEmail || v.realEmail || v.email || S.email || '').trim().toLowerCase();
    const effEm = String(S.previewEmail || S.email || v.email || realEm).trim().toLowerCase();
    const isRealCmd = (realEm === 'mmittal2000@gmail.com' || realEm === 'm.mittal2000@gmail.com') && !S.viewAsRole;
    const isSubAdmin = ['monikasain223@gmail.com', 'smilewithmahak@gmail.com'].includes(effEm) || Boolean(v.isSubAdmin);
    const isPartner = Boolean(v.isPartner) || (/\bpartner\b/i.test(String(S.viewAsRole || v.role || '')) && !isRealCmd && !isSubAdmin);
    return {
      email: effEm,
      realEmail: realEm,
      isRealCmd,
      isEffectiveCmd: Boolean(v.isEffectiveCmd) || isRealCmd,
      isSubAdmin,
      isPartner,
      primaryBranch: String((v.allowedBranches && v.allowedBranches[0]) || v.branch || 'RJ - Jaipur - Vaishali Nagar')
    };
  }

  async function apiGet1040(url) {
    const v = getViewer1040();
    const sep = url.includes('?') ? '&' : '?';
    const full = `${url}${sep}email=${encodeURIComponent(v.email)}&realEmail=${encodeURIComponent(v.realEmail)}`;
    const r = await fetch(full, { headers: { 'x-samyak-user': v.email, 'x-samyak-real-user': v.realEmail } });
    return r.json();
  }

  async function apiPost1040(url, body) {
    const v = getViewer1040();
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-samyak-user': v.email, 'x-samyak-real-user': v.realEmail },
      body: JSON.stringify(Object.assign({ email: v.email, realEmail: v.realEmail }, body || {}))
    });
    return r.json();
  }

  function toast1040(msg, tone) {
    if (typeof window.toast === 'function') return window.toast(msg, tone);
  }

  // ==========================================================================
  // 1. SPEAK ISSUE VOICE MIC IN REPORT ISSUE DRAWER (Always Hinglish en-IN Continuous)
  // ==========================================================================
  function joinSpeechPartsV1040() {
    const out = [];
    for (let i = 0; i < arguments.length; i++) {
      const s = String(arguments[i] || '').trim();
      if (s) out.push(s);
    }
    return out.join(' ').replace(/\s{2,}/g, ' ').trim();
  }

  window.stopWishVoiceDictationV1040 = function () {
    ST1040.wishUserStopped = true;
    ST1040.wishListening = false;
    if (ST1040.wishRestartTimer) {
      clearTimeout(ST1040.wishRestartTimer);
      ST1040.wishRestartTimer = null;
    }
    if (ST1040.wishSessionFinal) {
      ST1040.wishCommittedBase = joinSpeechPartsV1040(ST1040.wishCommittedBase, ST1040.wishSessionFinal);
      ST1040.wishSessionFinal = '';
    }
    const recToStop = ST1040.wishRecog;
    ST1040.wishRecog = null;
    if (recToStop) {
      try { recToStop.onresult = null; recToStop.onerror = null; recToStop.onend = null; } catch (_eC) {}
      try { recToStop.stop(); } catch (_e) {}
    }
    const btn = document.getElementById('smyk1040WishMicBtn') || document.getElementById('smyk1045WishMicBtn');
    if (btn) btn.innerHTML = '🎤 Speak Issue';
  };

  function startWishSessionV1040() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const ta = document.getElementById('wishTxtIn');
    if (!SR || !ST1040.wishListening || ST1040.wishUserStopped || !ta || !ta.isConnected) {
      window.stopWishVoiceDictationV1040();
      return;
    }
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    ST1040.wishRecog = rec;
    ST1040.wishSessionFinal = '';
    rec.onresult = function (ev) {
      if (ST1040.wishRecog !== rec || !ST1040.wishListening || ST1040.wishUserStopped) return;
      let sessionFinal = '';
      let sessionInterim = '';
      for (let i = 0; i < (ev.results || []).length; i++) {
        const r = ev.results[i];
        const piece = String((r && r[0] && r[0].transcript) || '').trim();
        if (!piece) continue;
        if (r.isFinal) sessionFinal = joinSpeechPartsV1040(sessionFinal, piece);
        else sessionInterim = joinSpeechPartsV1040(sessionInterim, piece);
      }
      ST1040.wishSessionFinal = sessionFinal;
      const combined = joinSpeechPartsV1040(ST1040.wishCommittedBase, sessionFinal, sessionInterim);
      const liveTa = document.getElementById('wishTxtIn');
      if (liveTa && combined) {
        liveTa.value = combined;
        liveTa.dispatchEvent(new Event('input', { bubbles: true }));
      }
    };
    rec.onerror = function (ev) {
      if (ST1040.wishRecog !== rec) return;
      const code = String((ev && ev.error) || '').toLowerCase();
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
        window.stopWishVoiceDictationV1040();
        return;
      }
      if (ST1040.wishSessionFinal) {
        ST1040.wishCommittedBase = joinSpeechPartsV1040(ST1040.wishCommittedBase, ST1040.wishSessionFinal);
        ST1040.wishSessionFinal = '';
      }
      ST1040.wishRecog = null;
      if (ST1040.wishListening && !ST1040.wishUserStopped && !ST1040.wishRestartTimer) {
        ST1040.wishRestartTimer = setTimeout(() => { ST1040.wishRestartTimer = null; startWishSessionV1040(); }, 150);
      }
    };
    rec.onend = function () {
      if (ST1040.wishRecog && ST1040.wishRecog !== rec) return;
      if (ST1040.wishSessionFinal) {
        ST1040.wishCommittedBase = joinSpeechPartsV1040(ST1040.wishCommittedBase, ST1040.wishSessionFinal);
        ST1040.wishSessionFinal = '';
      }
      const liveTa = document.getElementById('wishTxtIn');
      if (liveTa && ST1040.wishCommittedBase) {
        liveTa.value = ST1040.wishCommittedBase;
        liveTa.dispatchEvent(new Event('input', { bubbles: true }));
      }
      ST1040.wishRecog = null;
      if (ST1040.wishListening && !ST1040.wishUserStopped && liveTa && liveTa.isConnected) {
        if (!ST1040.wishRestartTimer) {
          ST1040.wishRestartTimer = setTimeout(() => { ST1040.wishRestartTimer = null; startWishSessionV1040(); }, 150);
        }
        return;
      }
      window.stopWishVoiceDictationV1040();
    };
    try { rec.start(); } catch (_e) { window.stopWishVoiceDictationV1040(); }
  }

  window.toggleWishVoiceDictationV1040 = function () {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const btn = document.getElementById('smyk1040WishMicBtn') || document.getElementById('smyk1045WishMicBtn');
    const ta = document.getElementById('wishTxtIn');
    if (!SR) {
      toast1040('Voice dictation requires Chrome/Edge microphone support. Please type or allow mic access.', 'warn');
      if (ta) ta.focus();
      return;
    }
    if (ST1040.wishListening) {
      window.stopWishVoiceDictationV1040();
      return;
    }
    ST1040.wishUserStopped = false;
    ST1040.wishListening = true;
    ST1040.wishCommittedBase = String((ta && ta.value) || '').trim();
    ST1040.wishSessionFinal = '';
    if (btn) btn.innerHTML = '⏹ Stop Recording';
    startWishSessionV1040();
  };

  // ==========================================================================
  // 2. PRESERVE SCROLL POSITION ON IN-PAGE FILTER / RED-ITEM CLICKS (WISH-498046)
  // ==========================================================================
  function installScrollLockWrapperV1040() {
    if (typeof window.renderActiveStage === 'function' && !window.renderActiveStage.__v1040ScrollWrapped) {
      const orig = window.renderActiveStage;
      let lastTabRendered = (window.STATE && window.STATE.activeTab) || 'HOME';
      const wrapped = async function () {
        const curTab = (window.STATE && window.STATE.activeTab) || 'HOME';
        const sameTab = (curTab === lastTabRendered);
        const savedY = sameTab ? (window.scrollY || 0) : 0;
        const out = await orig.apply(this, arguments);
        lastTabRendered = curTab;
        if (sameTab && savedY > 20) {
          requestAnimationFrame(() => window.scrollTo({ top: savedY, behavior: 'instant' }));
        }
        setTimeout(applyAllDomEnhancementsV1040, 45);
        return out;
      };
      wrapped.__v1040ScrollWrapped = true;
      window.renderActiveStage = wrapped;
    }
  }

  // ==========================================================================
  // 3. PARTNER ZERO-"BRAND OWNED" DOM SANITIZER (WISH-703548)
  // ==========================================================================
  function scrubPartnerDomBrandOwnedV1040() {
    const v = getViewer1040();
    if (!v.isPartner) return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    const walker = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      if (/brand[-\s]*owned|\bcoco\b/i.test(node.nodeValue || '')) {
        node.nodeValue = node.nodeValue
          .replace(/Brand[-\s]*Owned/gi, 'Samyak Network')
          .replace(/\bCOCO\s*HUBS?\b/gi, 'Network Centers');
      }
    }
  }

  // ==========================================================================
  // 4. VOICE AI START <-> END CALL TOGGLE & RUCHITA VOICE BINDING (WISH-320110)
  // ==========================================================================
  function enhanceVoiceCallAndRuchitaV1040() {
    document.querySelectorAll('button').forEach(btn => {
      const txt = (btn.textContent || '').trim();
      if (/start\s*(ai\s*)?call|test\s*live\s*call/i.test(txt) && !btn.dataset.v1040CallBound) {
        btn.dataset.v1040CallBound = '1';
        const origClick = btn.onclick;
        btn.onclick = function (ev) {
          if (ST1040.voiceCallActive) {
            ST1040.voiceCallActive = false;
            try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_e) {}
            if (typeof window.stopAllPortalVoiceAudioV982 === 'function') window.stopAllPortalVoiceAudioV982();
            btn.innerHTML = '📞 Start Call';
            btn.style.background = '#059669';
            btn.style.color = '#ffffff';
            toast1040('⏹ Call Ended Cleanly');
            return;
          }
          ST1040.voiceCallActive = true;
          btn.innerHTML = '⏹ End Call';
          btn.style.background = '#dc2626';
          btn.style.color = '#ffffff';
          if (origClick) origClick.call(this, ev);
        };
      }
    });

    // Ensure Ruchita dropdown maps distinctly to Ruchita Star Counselor Hinglish persona (never "Priya")
    const sel = document.getElementById('vai730VoicePersonaSelect');
    if (sel && !sel.dataset.v1040RuchitaFixed) {
      sel.dataset.v1040RuchitaFixed = '1';
      sel.addEventListener('change', function () {
        if (window.VOICE_AI_STATE_V730) {
          window.VOICE_AI_STATE_V730.voice = sel.value;
          window.VOICE_AI_STATE_V730.counselorDisplayName = sel.value === 'RUCHITA_STAR' ? 'Ruchita (Star Counselor)' : sel.options[sel.selectedIndex].text;
        }
      });
    }
  }

  // ==========================================================================
  // 5. ABOVE-THE-FOLD DECLUTTER + LEADS CONVERSION & NURTURE INTEL (WISH-543665, WISH-436464, Request #2)
  // ==========================================================================
  window.toggleMoreToolsV1040 = function (tab) {
    ST1040.moreToolsOpen[tab] = !ST1040.moreToolsOpen[tab];
    document.querySelectorAll(`[data-v1040-secondary="${tab}"]`).forEach(el => {
      el.classList.toggle('smyk1040-collapsed-more', !ST1040.moreToolsOpen[tab]);
    });
    const btn = document.getElementById(`smyk1040MoreBtn_${tab}`);
    if (btn) btn.textContent = ST1040.moreToolsOpen[tab] ? '▴ Hide Extra Studio Tools' : '⋯ More Tools (Voice Studio, AI Clone & Bulk)';
  };

  window.triggerLeadNurtureCohortV1040 = async function (track, cohortId) {
    const r = await apiPost1040('/api/v1040/leads-intel/nurture-trigger', { track, cohortId });
    if (r && r.ok) {
      toast1040(`🚀 Nurture Wave Triggered (${r.campaign.helplineUsed} · ${r.campaign.ctaUsed})`);
    }
  };

  async function injectLeadsAndFranchiseIntelV1040(activeTab, stage) {
    if (activeTab !== 'LEADS' && activeTab !== 'FRANCHISE' && activeTab !== 'STUDENTS') return;

    // Declutter oversized secondary cards on LEADS & STUDENTS so data table sits above the fold!
    if (activeTab === 'LEADS' || activeTab === 'STUDENTS') {
      const cards = Array.from(stage.querySelectorAll('.card700'));
      let collapsedAny = false;
      cards.forEach((c, idx) => {
        const txt = (c.textContent || '').slice(0, 260);
        const isHeavySecondary = /Voice Clone|Live Q&A AI Learning Mode|Voice AI Studio|Combo Fee Calculator|Shadow-Learn/i.test(txt);
        if (isHeavySecondary) {
          c.setAttribute('data-v1040-secondary', activeTab);
          if (!ST1040.moreToolsOpen[activeTab]) c.classList.add('smyk1040-collapsed-more');
          collapsedAny = true;
        }
      });
      if (collapsedAny && !document.getElementById(`smyk1040MoreBar_${activeTab}`)) {
        const bar = document.createElement('div');
        bar.id = `smyk1040MoreBar_${activeTab}`;
        bar.className = 'smyk1040-more-tools-bar';
        bar.innerHTML = `
          <div style="font-size:12px;font-weight:800;color:#0f172a;">
            ⚡ <strong>Priority Queue First:</strong> ${activeTab === 'LEADS' ? 'Hot Leads & Conversion Nurture shown immediately above the fold' : 'Active Students Directory & 360° row icons shown immediately above the fold'}
          </div>
          <button type="button" id="smyk1040MoreBtn_${activeTab}" class="btn700 btn700-soft" style="padding:5px 11px;font-size:11.8px;" onclick="window.toggleMoreToolsV1040('${activeTab}')">
            ${ST1040.moreToolsOpen[activeTab] ? '▴ Hide Extra Studio Tools' : '⋯ More Tools (Voice Studio, AI Clone & Bulk)'}
          </button>`;
        stage.insertBefore(bar, stage.firstChild);
      }
    }

    if ((activeTab === 'LEADS' || activeTab === 'FRANCHISE') && !document.getElementById(`smyk1040IntelStrip_${activeTab}`)) {
      const box = document.createElement('div');
      box.id = `smyk1040IntelStrip_${activeTab}`;
      box.className = 'smyk1040-intel-strip';
      box.innerHTML = `<div style="font-size:12px;font-weight:800;color:#1e40af;">📊 Loading Live Conversion &amp; Nurture Intelligence...</div>`;
      stage.insertBefore(box, stage.firstChild);

      try {
        if (!ST1040.leadsIntelCache) {
          ST1040.leadsIntelCache = await apiGet1040('/api/v1040/leads-intel/student-and-franchise');
        }
        const d = ST1040.leadsIntelCache;
        if (!d || !d.ok) return;

        if (!document.getElementById('smyk1040IntelBentoStylesV12124')) {
          const stI = document.createElement('style');
          stI.id = 'smyk1040IntelBentoStylesV12124';
          stI.textContent = `
            .smyk1040-intel-strip {
              background: var(--bg-card, #ffffff);
              border: 1px solid var(--border-subtle, #e2e8f0);
              border-radius: 14px;
              padding: 8px 14px;
              margin-bottom: 10px;
              box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
            }
            .smyk1040-intel-summary {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 10px;
              flex-wrap: nowrap;
              cursor: pointer;
              user-select: none;
              min-height: 32px;
            }
            .smyk1040-intel-summary-left {
              display: flex;
              align-items: center;
              gap: 8px;
              min-width: 0;
              flex: 1;
              overflow: hidden;
              white-space: nowrap;
              text-overflow: ellipsis;
              font-size: 12.6px;
              font-weight: 800;
              color: var(--text-primary, #0f172a);
            }
            .smyk1040-intel-pill {
              font-size: 10.8px;
              font-weight: 800;
              padding: 2px 8px;
              border-radius: 999px;
              flex-shrink: 0;
            }
            .smyk1040-intel-toggle-btn {
              border: 1px solid var(--border-subtle, #cbd5e1);
              background: var(--bg-elevated, #f8fafc);
              color: var(--text-primary, #1e293b);
              border-radius: 999px;
              padding: 4px 11px;
              font-size: 11.2px;
              font-weight: 800;
              cursor: pointer;
              flex-shrink: 0;
              white-space: nowrap;
            }
            .smyk1040-intel-body {
              margin-top: 10px;
              padding-top: 10px;
              border-top: 1px solid var(--border-subtle, #e2e8f0);
            }
            .smyk1040-kpi-grid {
              display: grid;
              grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
              gap: 10px;
              margin-top: 8px;
            }
            .smyk1040-kpi-tile {
              background: var(--bg-elevated, #f8fafc);
              border: 1px solid var(--border-subtle, #e2e8f0);
              border-radius: 12px;
              padding: 11px 12px;
              display: flex;
              flex-direction: column;
              gap: 4px;
            }
            .smyk1040-kpi-lbl { font-size: 11.5px; font-weight: 800; color: var(--text-secondary, #475569); }
            .smyk1040-kpi-val { font-size: 20px; font-weight: 900; color: var(--text-primary, #0f172a); font-variant-numeric: tabular-nums; }
            @media (max-width: 768px) {
              .smyk1040-intel-summary { flex-wrap: wrap; }
              .smyk1040-intel-summary-left { white-space: normal; }
            }
          `;
          document.head.appendChild(stI);
        }
        window.toggleIntelStripV12124 = function (tabKey) {
          const bd = document.getElementById('smyk1040IntelBody_' + tabKey);
          const btn = document.getElementById('smyk1040IntelToggle_' + tabKey);
          if (!bd) return;
          const willOpen = bd.style.display === 'none';
          bd.style.display = willOpen ? '' : 'none';
          if (btn) btn.textContent = willOpen ? '▴ Hide Intel' : '▾ Expand Intel';
        };

        if (activeTab === 'LEADS') {
          const s = d.studentIntel;
          const totalCohortLeads = (s.nurtureCohorts || []).reduce((acc, c) => acc + Number(c.leadsCount || 0), 0);
          box.setAttribute('data-collapsed-default', '1');
          box.innerHTML = `
            <div class="smyk1040-intel-summary" onclick="window.toggleIntelStripV12124('LEADS')" role="button" tabindex="0" aria-expanded="false">
              <div class="smyk1040-intel-summary-left">
                <span>🎯 Student Leads Conversion &amp; Smart Nurture Intelligence</span>
                <span class="smyk1040-intel-pill" style="color:#047857;background:#dcfce7;">📞 9.105.106.105</span>
                <span style="font-size:11.5px;font-weight:700;color:var(--text-secondary,#475569);overflow:hidden;text-overflow:ellipsis;">${totalCohortLeads.toLocaleString('en-IN')} nurture targets · 1-on-1 Tech Consultation = 39.6%</span>
              </div>
              <button type="button" id="smyk1040IntelToggle_LEADS" class="smyk1040-intel-toggle-btn" onclick="event.stopPropagation();window.toggleIntelStripV12124('LEADS')">▾ Expand Intel</button>
            </div>
            <div id="smyk1040IntelBody_LEADS" class="smyk1040-intel-body" style="display:none;">
              <div style="font-size:11.8px;color:var(--text-secondary,#475569);margin-bottom:6px;">1,32,481-Lead Proven Multipliers: <strong>1st Follow-Up = 38.5%</strong> · <strong>Fee Quoted = 35.5%</strong> · <strong>1-on-1 Tech Consultation = 39.6%</strong> (vs 5.2% untouched)</div>
              <div class="smyk1040-kpi-grid">
                ${(s.nurtureCohorts || []).map(c => `
                  <div class="smyk1040-kpi-tile">
                    <div class="smyk1040-kpi-lbl">${esc1040(c.title)}</div>
                    <div class="smyk1040-kpi-val">${Number(c.leadsCount || 0).toLocaleString('en-IN')}</div>
                    <div style="font-size:10.8px;color:#047857;font-weight:700;margin:2px 0 6px;">${esc1040(c.conversionMultiplier)}</div>
                    <button type="button" class="btn700 btn700-blue" style="padding:4px 9px;font-size:11px;width:100%;margin-top:auto;" onclick="window.triggerLeadNurtureCohortV1040('STUDENT','${esc1040(c.cohortId)}')">⚡ Nurture Cohort →</button>
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        } else if (activeTab === 'FRANCHISE' && d.franchiseIntel) {
          const f = d.franchiseIntel;
          const cleanCities = (f.topExpansionCities || []).filter(c => c && c.city && !/^(unknown|test|city\s*not\s*available|not\s*available|n\/?a|none|null|nil|unspecified|-|—)$/i.test(String(c.city).trim())).slice(0, 5);
          box.setAttribute('data-collapsed-default', '1');
          box.innerHTML = `
            <div class="smyk1040-intel-summary" onclick="window.toggleIntelStripV12124('FRANCHISE')" role="button" tabindex="0" aria-expanded="false">
              <div class="smyk1040-intel-summary-left">
                <span>🤝 Franchise B2B Investor Conversion &amp; Territory Expansion Intel</span>
                <span class="smyk1040-intel-pill" style="color:#1e40af;background:#dbeafe;">📞 ${esc1040(f.helplinesLocked)}</span>
                <span style="font-size:11.5px;font-weight:700;color:var(--text-secondary,#475569);overflow:hidden;text-overflow:ellipsis;">${Number(f.totalB2bLeads || 0).toLocaleString('en-IN')} B2B leads · ${cleanCities.slice(0, 3).map(c => esc1040(c.city)).join(', ') || 'Expansion Pipeline'}</span>
              </div>
              <button type="button" id="smyk1040IntelToggle_FRANCHISE" class="smyk1040-intel-toggle-btn" onclick="event.stopPropagation();window.toggleIntelStripV12124('FRANCHISE')">▾ Expand Intel</button>
            </div>
            <div id="smyk1040IntelBody_FRANCHISE" class="smyk1040-intel-body" style="display:none;">
              <div style="font-size:11.8px;color:var(--text-secondary,#475569);margin-bottom:6px;">Top High-Intent Cities: <strong>${cleanCities.map(c => `${esc1040(c.city)} (${c.highIntent} hot)`).join(' · ') || 'Evaluating Expansion Cities'}</strong></div>
              <div class="smyk1040-kpi-grid">
                <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">Total B2B Investor Leads</div><div class="smyk1040-kpi-val">${Number(f.totalB2bLeads || 0).toLocaleString('en-IN')}</div><div style="font-size:11px;color:var(--text-secondary,#64748b);">${Number(f.stitchedTimelineLeads || 0).toLocaleString('en-IN')} with call timeline</div></div>
                ${(f.b2bNurturePlaybooks || []).map(pb => `
                  <div class="smyk1040-kpi-tile">
                    <div class="smyk1040-kpi-lbl">${esc1040(pb.title)}</div>
                    <div class="smyk1040-kpi-val">${Number(pb.targetCount || 0).toLocaleString('en-IN')}</div>
                    <button type="button" class="btn700 btn700-emerald" style="padding:4px 9px;font-size:11px;width:100%;margin-top:auto;" onclick="window.triggerLeadNurtureCohortV1040('FRANCHISE','${esc1040(pb.playbookId)}')">🚀 Run Investor Playbook</button>
                  </div>
                `).join('')}
              </div>
            </div>
          `;
        } else {
          box.remove();
        }
      } catch (_e) {}
    }
  }

  // ==========================================================================
  // 6. GUIDED DIGITAL MARKETING #1 RANK ENGINE ON "DM" TAB (Request #3)
  // ==========================================================================
  window.setDmGuidedSubViewV1040 = function (sub) {
    ST1040.dmSubView = sub;
    const host = document.getElementById('smyk1040GuidedDmHost');
    if (host) renderGuidedDmHostContentsV1040(host);
  };

  window.changeDmGuidedBranchV1040 = async function (br) {
    ST1040.dmBranch = br;
    const host = document.getElementById('smyk1040GuidedDmHost');
    if (host) await renderGuidedDmHostContentsV1040(host, true);
  };

  window.copyText1040 = function (encText, label) {
    try {
      const txt = decodeURIComponent(encText);
      navigator.clipboard.writeText(txt);
      toast1040(`✓ Copied ${label || 'Caption'} (9.105.106.105)!`);
    } catch (_e) {
      toast1040('Copied to clipboard!');
    }
  };

  window.logDmGuidedActionV1040 = async function (actionType, portalId) {
    const v = getViewer1040();
    const br = ST1040.dmBranch || v.primaryBranch;
    const r = await apiPost1040('/api/v1040/dm-guided/log-action', { branch: br, actionType, portalId: portalId || '' });
    if (r && r.ok) {
      delete ST1040.dmCacheByBranch[br];
      toast1040(`🏆 Progress Updated! #1 Keyword Readiness is now ${r.updatedSummary.numberOneReadinessPct}%`);
      const host = document.getElementById('smyk1040GuidedDmHost');
      if (host) await renderGuidedDmHostContentsV1040(host, true);
    }
  };

  async function renderGuidedDmHostContentsV1040(host, forceRefresh) {
    const v = getViewer1040();
    const br = ST1040.dmBranch || v.primaryBranch;
    ST1040.dmBranch = br;
    if (forceRefresh || !ST1040.dmCacheByBranch[br]) {
      ST1040.dmCacheByBranch[br] = await apiGet1040(`/api/v1040/dm-guided/rank-and-mission?branch=${encodeURIComponent(br)}`);
    }
    const d = ST1040.dmCacheByBranch[br];
    if (!d || !d.ok || !d.rankMatrix) return;
    const sum = d.rankMatrix.summary;
    const allBranches = ((window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.allBranchesDetailed) || []).map(x => x.branch);

    host.innerHTML = `
      <div class="card700" style="border:2px solid #2563eb;background:linear-gradient(180deg,#ffffff 0%,#f8fafc 100%);margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#2563eb;text-transform:uppercase;letter-spacing:0.05em;">🚀 GUIDED DIGITAL MARKETING #1 RANK ENGINE (FRESHER-FRIENDLY DAILY COACH)</div>
            <h2 style="margin:2px 0 0;font-size:19px;font-weight:900;color:#0f172a;">Win #1 Local Rank Across Top 20 Courses &amp; 30 Search Keywords</h2>
            <div style="font-size:12px;color:#475569;margin-top:2px;">Universal Student Helpline Locked: <strong style="color:#047857;">9.105.106.105</strong> · Website: <strong>www.samyakinfotech.com</strong> · CTA: <strong>1-on-1 Expert Career Counselling &amp; Technical Team Consultation</strong></div>
          </div>
          ${(v.isEffectiveCmd || v.isSubAdmin) && allBranches.length ? `
            <select class="filter700-select" style="min-width:230px;font-weight:800;" onchange="window.changeDmGuidedBranchV1040(this.value)">
              ${allBranches.map(bName => `<option value="${esc1040(bName)}" ${bName === br ? 'selected' : ''}>📍 ${esc1040(bName)}</option>`).join('')}
            </select>
          ` : `<span class="sev710-pill sev710-info">📍 ${esc1040(br)}</span>`}
        </div>

        <div class="smyk1040-kpi-grid" style="margin-bottom:12px;">
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">#1 Rank Readiness</div><div class="smyk1040-kpi-val" style="color:#1d4ed8;">${sum.numberOneReadinessPct}%</div><div style="font-size:11px;color:#475569;">Avg Rank: #${sum.averageRank} across 30 keywords</div></div>
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">Top-3 Google Map Pack</div><div class="smyk1040-kpi-val" style="color:#059669;">${sum.top3MapPackCount} / 30</div><div style="font-size:11px;color:#047857;">🏆 ${sum.rank1KeywordsCount} Keywords at #1</div></div>
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">Invisible (>Rank 7) Gap</div><div class="smyk1040-kpi-val" style="color:#be123c;">${sum.invisibleNeedsRescueCount} Keywords</div><div style="font-size:11px;color:#be123c;">Competitor outranking — act below!</div></div>
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">Portals &amp; Backlinks Live</div><div class="smyk1040-kpi-val">${sum.backlinksCompleted} / ${sum.backlinksTotal}</div><div style="font-size:11px;color:#475569;">Shiksha, Sulekha, JustDial, Classifieds</div></div>
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">Keyword Reviews &amp; Posts</div><div class="smyk1040-kpi-val">${sum.keywordReviewsCount} ⭐ · ${sum.postsThisWeek} 📲</div><div style="font-size:11px;color:#475569;">${sum.classroomPhotosCount} live lab photos</div></div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <button type="button" class="smyk1040-pillar-btn ${ST1040.dmSubView === 'MISSION_AND_PACK' ? 'active' : ''}" onclick="window.setDmGuidedSubViewV1040('MISSION_AND_PACK')">🎯 1. Today's 15-Min Fresher Guide + Ready Images &amp; Reel (9.105.106.105)</button>
          <button type="button" class="smyk1040-pillar-btn ${ST1040.dmSubView === 'KEYWORDS_30' ? 'active' : ''}" onclick="window.setDmGuidedSubViewV1040('KEYWORDS_30')">📈 2. Top 20 Courses &amp; 30 Keywords Live Rank vs Competitor</button>
          <button type="button" class="smyk1040-pillar-btn ${ST1040.dmSubView === 'BACKLINKS_25' ? 'active' : ''}" onclick="window.setDmGuidedSubViewV1040('BACKLINKS_25')">🔗 3. 25 Education Portals, Directories &amp; Classified Backlinks</button>
        </div>

        ${ST1040.dmSubView === 'MISSION_AND_PACK' ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:12px;">
            ${d.fresherDaily15MinSteps.map(st => `
              <div style="background:${st.doneToday ? '#f0fdf4' : '#ffffff'};border:1.5px solid ${st.doneToday ? '#86efac' : '#cbd5e1'};border-radius:12px;padding:10px 12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <span style="font-size:10.5px;font-weight:900;color:#2563eb;">STEP ${st.stepNo} · ${esc1040(st.duration)}</span>
                  <span style="font-size:11px;font-weight:900;color:${st.doneToday ? '#166534' : '#b45309'};">${st.doneToday ? '✓ Done' : '⏳ Do Today'}</span>
                </div>
                <div style="font-size:12.8px;font-weight:900;color:#0f172a;margin-bottom:4px;">${esc1040(st.title)}</div>
                <div style="font-size:11.5px;color:#475569;">${esc1040(st.detail)}</div>
              </div>
            `).join('')}
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button type="button" class="btn700 btn700-emerald" onclick="window.logDmGuidedActionV1040('CLASSROOM_PHOTO_CAPTURED')">📸 Mark Live Classroom Lab Photo Taken (+XP)</button>
            <button type="button" class="btn700 btn700-blue" onclick="window.logDmGuidedActionV1040('POST_PUBLISHED')">📲 Mark Today's 9.105.106.105 Creative Posted on GBP + Socials</button>
            <button type="button" class="btn700 btn700-violet" onclick="window.logDmGuidedActionV1040('KEYWORD_REVIEW_EARNED')">⭐ Log +1 Keyword-Rich Student Google Review</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:12px;">
            ${d.dailyUniversalPack.map(pk => `
              <div style="background:#ffffff;border:1.5px solid #e2e8f0;border-radius:14px;padding:12px;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div style="font-size:11px;font-weight:900;color:#047857;margin-bottom:4px;">${esc1040(pk.badge)}</div>
                  <div style="font-size:13.2px;font-weight:900;color:#0f172a;margin-bottom:6px;">${esc1040(pk.title)}</div>
                  ${pk.previewUrl ? `<a href="${esc1040(pk.previewUrl)}" target="_blank" rel="noopener"><img src="${esc1040(pk.previewUrl)}" width="${pk.width || 880}" height="${pk.height || 1100}" loading="lazy" decoding="async" alt="${esc1040(pk.title)}" style="width:100%;max-height:190px;object-fit:cover;border-radius:10px;border:1px solid #cbd5e1;margin-bottom:8px;" onerror="this.style.display='none'" /></a>` : ''}
                  ${pk.reelShotPlan ? `<ul style="margin:0 0 8px 16px;padding:0;font-size:11.4px;color:#334155;">${pk.reelShotPlan.map(s => `<li style="margin-bottom:3px;">${esc1040(s)}</li>`).join('')}</ul>` : ''}
                  <div style="font-size:11.2px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:7px;color:#334155;white-space:pre-line;max-height:88px;overflow-y:auto;">${esc1040(pk.readyCaption)}\n${esc1040(pk.localizedHashtags)}</div>
                </div>
                <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
                  <button type="button" class="btn700 btn700-blue" style="flex:1;padding:6px 10px;font-size:11.5px;" onclick="window.copyText1040('${encodeURIComponent(pk.readyCaption + '\n\n' + pk.localizedHashtags)}','Ready Caption & Hashtags')">📋 Copy Caption + 9.105.106.105</button>
                  ${pk.previewUrl ? `<a href="${esc1040(pk.previewUrl)}" download class="btn700 btn700-soft" style="padding:6px 10px;font-size:11.5px;text-decoration:none;">⬇️ Download</a>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${ST1040.dmSubView === 'KEYWORDS_30' ? `
          <div class="tbl700-wrap" style="max-height:440px;overflow-y:auto;">
            <table class="tbl700">
              <thead><tr><th>#</th><th>Course (Top 20)</th><th>Target Search Keyword (30)</th><th>Our Rank</th><th>Nearby Branch</th><th>Competitor</th><th>Exact Guided Step to Hit #1</th></tr></thead>
              <tbody>
                ${d.rankMatrix.keywords30.map(k => `
                  <tr style="${k.isOutrankedByCompetitor ? 'background:#fff1f2;' : ''}">
                    <td><strong>${k.kwNo}</strong></td>
                    <td><strong>${esc1040(k.course)}</strong></td>
                    <td><code>${esc1040(k.keyword)}</code></td>
                    <td><strong>#${k.currentRank}</strong> <span style="font-size:10.5px;">${esc1040(k.statusBadge)}</span></td>
                    <td>#${k.nearbySamyakBranchRank}</td>
                    <td>#${k.topLocalCompetitorRank} ${k.isOutrankedByCompetitor ? '<span style="color:#be123c;font-weight:900;">⚠️ Ahead</span>' : '<span style="color:#059669;font-weight:800;">✓ Beaten</span>'}</td>
                    <td style="font-size:11.5px;color:#1e293b;">${esc1040(k.exactActionToReachNo1)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        ${ST1040.dmSubView === 'BACKLINKS_25' ? `
          <div style="background:#eff6ff;border:1px solid #93c5fd;border-radius:12px;padding:10px 12px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div style="font-size:11.8px;color:#1e3a8a;"><strong>Official Branch NAP Card:</strong> ${esc1040(d.napCopyCard.businessName)} · Phone: <strong>9.105.106.105</strong> · Web: <strong>${esc1040(d.napCopyCard.website)}</strong></div>
            <button type="button" class="btn700 btn700-blue" style="padding:5px 11px;font-size:11.5px;" onclick="window.copyText1040('${encodeURIComponent(d.napCopyCard.businessName + '\nPhone: 9.105.106.105\nWebsite: ' + d.napCopyCard.website + '\n\n' + d.napCopyCard.standardBio)}','Official NAP & Description')">📋 Copy Exact NAP + Institute Bio</button>
          </div>
          <div class="tbl700-wrap" style="max-height:420px;overflow-y:auto;">
            <table class="tbl700">
              <thead><tr><th>Category</th><th>Portal / Directory / Classified</th><th>Fresher Step-by-Step Guide</th><th>Impact</th><th>Status / Action</th></tr></thead>
              <tbody>
                ${d.backlinksChecklist.map(bl => `
                  <tr>
                    <td><span class="sev710-pill sev710-info">${esc1040(bl.category)}</span></td>
                    <td><a href="${esc1040(bl.url)}" target="_blank" rel="noopener" style="font-weight:900;color:#1d4ed8;">${esc1040(bl.name)} ↗</a></td>
                    <td style="font-size:11.5px;">${esc1040(bl.guide)}</td>
                    <td><strong>+${bl.impactPts} pts</strong></td>
                    <td>
                      ${bl.completed
                        ? '<span class="sev710-pill sev710-ok">✓ Backlink Live</span>'
                        : `<button type="button" class="btn700 btn700-emerald" style="padding:4px 9px;font-size:11px;" onclick="window.logDmGuidedActionV1040('BACKLINK_COMPLETED','${esc1040(bl.id)}')">✓ Mark Listed</button>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}
      </div>
    `;
  }

  // ==========================================================================
  // 7. ACTIONS TAB: EXCLUSIVE "ME ONLY" + CLEAR HEADLINE, TRAJECTORY & RISK (WISH-571058, WISH-631092)
  // ==========================================================================
  window.toggleActionsMeOnlyV1040 = async function (val) {
    ST1040.actionsMeOnly = Boolean(val);
    const host = document.getElementById('smyk1040MeOnlyActionsHost');
    if (host) await renderMeOnlyActionsHostV1040(host);
  };

  async function renderMeOnlyActionsHostV1040(host) {
    const d = await apiGet1040(`/api/v1040/actions/enriched-queue?meOnly=${ST1040.actionsMeOnly ? '1' : '0'}`);
    if (!d || !d.ok) return;
    host.innerHTML = `
      <div class="card700" style="border:1.5px solid #2563eb;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <div style="font-size:16px;font-weight:900;color:#0f172a;">🎯 High-Priority Decisions Queue (Clear Headline · Full Trajectory · Risk Advice)</div>
            <div style="font-size:11.8px;color:#475569;">Every item shows exact context, who submitted &amp; when, who approves, and Safe / Moderate / Risky forensic recommendation.</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="smyk1040-pillar-btn ${ST1040.actionsMeOnly ? 'active' : ''}" onclick="window.toggleActionsMeOnlyV1040(true)">🎯 Me Only (${d.items.length})</button>
            <button type="button" class="smyk1040-pillar-btn ${!ST1040.actionsMeOnly ? 'active' : ''}" onclick="window.toggleActionsMeOnlyV1040(false)">👥 All Role Items</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          ${d.items.map(it => `
            <div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:12px;padding:11px 13px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
              <div style="flex:1;min-width:260px;">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                  <span class="smyk1040-risk-pill smyk1040-risk-${esc1040(it.riskTier)}">${it.riskTier === 'SAFE' ? '🟢' : (it.riskTier === 'MODERATE' ? '🟡' : '🔴')} ${esc1040(it.recommendation)}</span>
                </div>
                <div style="font-size:13.8px;font-weight:900;color:#0f172a;margin-bottom:3px;">${esc1040(it.headline)}</div>
                <div style="font-size:12px;color:#334155;margin-bottom:5px;">${esc1040(it.whatItSays)}</div>
                <div style="font-size:11.3px;font-weight:800;color:#1e40af;background:#eff6ff;display:inline-block;padding:3px 9px;border-radius:7px;">🧭 Trajectory: ${esc1040(it.trajectoryText)}</div>
              </div>
              <button type="button" class="btn700 btn700-blue" style="padding:7px 12px;font-size:12px;" onclick="window.navV700('${esc1040(it.jumpTab)}','${esc1040(it.jumpSubTab || '')}')">Open &amp; Act →</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ==========================================================================
  // 8. 6-PILLAR CLEAN ADMIN WORKSPACE + STUDENT-BY-COURSE VIEW-AS (WISH-858611, WISH-980950, WISH-086860)
  // ==========================================================================
  window.selectAdminPillarV1040 = function (pillar) {
    ST1040.adminPillar = pillar;
    if (window.STATE) {
      if (pillar === 'BRAND_OWNED_BRANCHES') window.STATE.adminBranchScope = 'BRAND_OWNED';
      else if (pillar === 'PARTNER_BRANCHES') window.STATE.adminBranchScope = 'PARTNER';
    }
    const bar = document.getElementById('smyk1040AdminPillarBar');
    if (bar) renderAdmin6PillarBarV1040(bar);
  };

  window.openStudentCourseViewAsV1040 = async function (optCourse) {
    const crs = optCourse || ST1040.studentPreviewCourse;
    ST1040.studentPreviewCourse = crs;
    const d = await apiGet1040(`/api/v1040/view-as/student-preview?course=${encodeURIComponent(crs)}`);
    if (!d || !d.ok) return toast1040((d && d.error) || 'Preview restricted', 'err');
    const old = document.getElementById('smyk1040StudentViewModal');
    if (old) old.remove();
    const m = document.createElement('div');
    m.id = 'smyk1040StudentViewModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100120;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `
      <div style="background:#ffffff;border-radius:18px;max-width:740px;width:100%;padding:20px;box-shadow:0 25px 60px rgba(0,0,0,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#059669;">🔒 READ-ONLY STUDENT ROLE IMPERSONATION (ZERO SUPERADMIN / SUB-ADMIN ESCALATION)</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">${esc1040(d.studentExperienceView.welcomeBanner)}</h3>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk1040StudentViewModal').remove()">✕ Close</button>
        </div>
        <div style="margin-bottom:12px;">
          <label style="font-size:11.5px;font-weight:800;color:#334155;">Switch Course to Inspect Student View:</label>
          <select class="filter700-select" style="width:100%;margin-top:4px;" onchange="window.openStudentCourseViewAsV1040(this.value)">
            ${d.availableSampleCourses.map(c => `<option value="${esc1040(c)}" ${c === d.selectedCourse ? 'selected' : ''}>${esc1040(c)}</option>`).join('')}
          </select>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:12px;padding:12px;">
            <div style="font-size:12px;font-weight:900;color:#166534;margin-bottom:6px;">✅ What This Student Sees</div>
            <ul style="margin:0;padding-left:16px;font-size:12px;color:#0f172a;">
              ${d.studentExperienceView.visibleTabsForStudent.map(t => `<li style="margin-bottom:4px;">${esc1040(t)}</li>`).join('')}
            </ul>
          </div>
          <div style="background:#fff1f2;border:1px solid #fda4af;border-radius:12px;padding:12px;">
            <div style="font-size:12px;font-weight:900;color:#9f1239;margin-bottom:6px;">🛡️ Strictly Hidden From Student</div>
            <ul style="margin:0;padding-left:16px;font-size:12px;color:#0f172a;">
              ${d.studentExperienceView.hiddenFromStudent.map(t => `<li style="margin-bottom:4px;">${esc1040(t)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  function renderAdmin6PillarBarV1040(host) {
    const pillars = [
      ['BRAND_OWNED_BRANCHES', '🏢 1. Brand-Owned Branches'],
      ['PARTNER_BRANCHES', '🤝 2. Partner Branches'],
      ['USERS', '👥 3. Users'],
      ['ROLES_VIEW_AS', '🛡️ 4. Roles & View As'],
      ['SETTINGS_CONFIG', '⚙️ 5. Settings & Configurations'],
      ['RULES_PROCESSES', '📜 6. Rules & Processes']
    ];
    host.innerHTML = `
      <div class="smyk1040-6pillar-bar" style="align-items:center;justify-content:space-between;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${pillars.map(([k, lbl]) => `
            <button type="button" class="smyk1040-pillar-btn ${ST1040.adminPillar === k ? 'active' : ''}" onclick="window.selectAdminPillarV1040('${k}')">${lbl}</button>
          `).join('')}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn700 btn700-emerald" style="padding:6px 11px;font-size:11.8px;" onclick="window.openStudentCourseViewAsV1040()">🎓 Test Student View (By Course)</button>
          <button type="button" class="btn700 btn700-soft" style="padding:6px 11px;font-size:11.8px;" onclick="window.navV700('TASKS')">📸 Team Issues (Moved to Tasks →)</button>
        </div>
      </div>
    `;
    // Hide Team Issues clutter card from Admin stage (WISH-858611)
    const stage = document.getElementById('smyk700AppleOsStage');
    if (stage) {
      stage.querySelectorAll('.card700').forEach(c => {
        if (/Team Issues & Feature Escalations/i.test((c.textContent || '').slice(0, 120))) {
          c.style.display = 'none';
        }
      });
    }
  }

  // ==========================================================================
  // 9. ASK BUDDY AI Q&A + HOW-TO FAQ MODAL & CTRL+K INTEGRATION (Students!R83, R90, WISH-914949, WISH-935853)
  // ==========================================================================
  window.openAskBuddyFaqModalV1040 = async function (initialQ) {
    const old = document.getElementById('smyk1040AskBuddyModal');
    if (old) old.remove();
    const d = await apiGet1040(`/api/v1040/buddy/ask-faq?q=${encodeURIComponent(initialQ || '')}`);
    const m = document.createElement('div');
    m.id = 'smyk1040AskBuddyModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100125;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `
      <div style="background:#ffffff;border-radius:20px;max-width:780px;width:100%;max-height:88vh;overflow-y:auto;padding:20px;box-shadow:0 28px 70px rgba(0,0,0,0.4);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#2563eb;">🤖 ASK BUDDY AI · HOW-TO &amp; WHERE-IS PORTAL FAQ (Ctrl+K)</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:900;">How To Do Anything &amp; Where Every Deployed Feature Lives</h3>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk1040AskBuddyModal').remove()">✕</button>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <input id="smyk1040BuddyQIn" class="filter700-input" style="flex:1;" value="${esc1040(initialQ || '')}" placeholder="Ask anything e.g. How to post daily DM keywords? Where is Book NA? How to run 1-click payroll?" onkeydown="if(event.key==='Enter')window.openAskBuddyFaqModalV1040(this.value)" />
          <button type="button" class="btn700 btn700-blue" onclick="window.openAskBuddyFaqModalV1040(document.getElementById('smyk1040BuddyQIn').value)">🤖 Ask Buddy</button>
        </div>
        ${initialQ && d && d.aiReply ? `
          <div style="background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:12px;padding:11px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div style="font-size:12.8px;color:#065f46;font-weight:700;flex:1;">🤖 <strong>Buddy Answer:</strong> ${esc1040(d.aiReply)}</div>
            ${d.recommendedJump ? `<button type="button" class="btn700 btn700-emerald" onclick="document.getElementById('smyk1040AskBuddyModal').remove();window.navV700('${esc1040(d.recommendedJump.tab)}','${esc1040(d.recommendedJump.subTab || '')}')">Jump There Now →</button>` : ''}
          </div>
        ` : ''}
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${((d && d.faqs) || []).map(f => `
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <div style="flex:1;min-width:240px;">
                <div style="font-size:13px;font-weight:900;color:#0f172a;">❓ ${esc1040(f.q)}</div>
                <div style="font-size:11.8px;color:#475569;margin-top:2px;">${esc1040(f.how)}</div>
              </div>
              <button type="button" class="btn700 btn700-soft" style="padding:5px 10px;font-size:11.5px;" onclick="document.getElementById('smyk1040AskBuddyModal').remove();if('${esc1040(f.tab)}'==='SAMYAK_CORP'){window.openSamyakCorporateVaultModalV1040();}else{window.navV700('${esc1040(f.tab)}','${esc1040(f.subTab || '')}');}">Go →</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(m);
    const inp = document.getElementById('smyk1040BuddyQIn');
    if (inp) inp.focus();
  };

  // Bind Ctrl+K / Cmd+K shortcut + Header Ask Buddy FAQ button
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 'k') {
      if (!document.getElementById('smyk1040AskBuddyModal')) {
        setTimeout(() => {
          const spot = document.querySelector('[id*="Spotlight"]');
          if (!spot) window.openAskBuddyFaqModalV1040('');
        }, 60);
      }
    }
  });

  // ==========================================================================
  // 10. CMD-ONLY "🏛️ SAMYAK" CORPORATE COMMAND VAULT & DUAL INSIGHTS (Students!R85, R86, R87)
  // ==========================================================================
  window.uploadSamyakOrMmDocSlotV1040 = async function (slotId) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.pdf,.jpg,.jpeg,.png,.xlsx,.docx';
    inp.onchange = async function () {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const r = await apiPost1040('/api/v1040/samyak-vault/upload-doc', { slotId, fileName: f.name });
      if (r && r.ok) {
        toast1040(`✅ Uploaded & Indexed "${f.name}" into Vault`);
        window.openSamyakCorporateVaultModalV1040();
      }
    };
    inp.click();
  };

  window.openSamyakCorporateVaultModalV1040 = async function () {
    const d = await apiGet1040('/api/v1040/samyak-vault/overview');
    if (!d || !d.ok) return toast1040((d && d.error) || 'CMD-Only Access', 'err');
    const old = document.getElementById('smyk1040SamyakCorpModal');
    if (old) old.remove();
    const f = d.figuresThatMatter;
    const m = document.createElement('div');
    m.id = 'smyk1040SamyakCorpModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100130;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `
      <div style="background:#ffffff;border-radius:20px;max-width:980px;width:100%;max-height:90vh;overflow-y:auto;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,0.45);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#1d4ed8;">🏛️ CMD-ONLY EXECUTIVE COMMAND · ${esc1040(d.entityName)} + 👑 MM PERSONAL VAULT</div>
            <h2 style="margin:2px 0 0;font-size:20px;font-weight:900;">SAMYAK Corporate Vault, Loan/3-Yr ITR Ready-Kit, Account Overviews &amp; Insights</h2>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk1040SamyakCorpModal').remove()">✕ Close</button>
        </div>

        <div class="smyk1040-kpi-grid" style="margin-bottom:14px;">
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">Verified Hisab Custodian Cash</div><div class="smyk1040-kpi-val" style="color:#059669;">₹${Number(f.verifiedHisabCustodianBalanceRs).toLocaleString('en-IN')}</div></div>
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">Open Recoverable Student Dues</div><div class="smyk1040-kpi-val" style="color:#1d4ed8;">₹${(Number(f.openRecoverableStudentDuesRs)/10000000).toFixed(2)} Cr</div></div>
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">Active Students &amp; Network</div><div class="smyk1040-kpi-val">${f.activeStudentsTracked.toLocaleString('en-IN')} · ${f.activeNetworkBranches} Br</div></div>
          <div class="smyk1040-kpi-tile"><div class="smyk1040-kpi-lbl">MM Gross Monthly Rent Roll</div><div class="smyk1040-kpi-val">₹${Number(d.accountOverviews.mmPersonalPortfolioSummary.monthlyGrossRentRollRs).toLocaleString('en-IN')}/mo</div></div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-bottom:14px;">
          <div style="background:#eff6ff;border:1px solid #93c5fd;border-radius:14px;padding:12px;">
            <div style="font-size:13px;font-weight:900;color:#1e3a8a;margin-bottom:6px;">🏛️ SAMYAK Helpful Insights &amp; Bank Overviews</div>
            <ul style="margin:0;padding-left:16px;font-size:11.8px;color:#0f172a;">
              ${d.helpfulInsights.samyakInsights.map(x => `<li style="margin-bottom:5px;">${esc1040(x)}</li>`).join('')}
            </ul>
          </div>
          <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:14px;padding:12px;">
            <div style="font-size:13px;font-weight:900;color:#166534;margin-bottom:6px;">👑 MM Assets, Lease Renewal &amp; Loan Rate Insights</div>
            <ul style="margin:0;padding-left:16px;font-size:11.8px;color:#0f172a;">
              ${d.helpfulInsights.mmInsights.map(x => `<li style="margin-bottom:5px;">${esc1040(x)}</li>`).join('')}
            </ul>
          </div>
        </div>

        <h3 style="margin:0 0 8px;font-size:14.5px;font-weight:900;">🏛️ SAMYAK Corporate KYC, 3-Year ITR, Bank &amp; Affiliation Vault</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:9px;margin-bottom:14px;">
          ${d.samyakCorporateDocs.map(sl => `
            <div style="border:1.5px solid ${sl.fileName ? '#86efac' : '#cbd5e1'};background:${sl.fileName ? '#f0fdf4' : '#f8fafc'};border-radius:12px;padding:10px;">
              <div style="font-size:10.5px;font-weight:900;color:#2563eb;">${esc1040(sl.category)}</div>
              <div style="font-size:12.5px;font-weight:900;color:#0f172a;margin:2px 0 4px;">${esc1040(sl.title)}</div>
              <div style="font-size:11px;color:#475569;margin-bottom:6px;">${sl.fileName ? '✅ ' + esc1040(sl.fileName) : 'For: ' + esc1040(sl.requiredFor)}</div>
              <button type="button" class="btn700 btn700-blue" style="padding:4px 9px;font-size:11px;" onclick="window.uploadSamyakOrMmDocSlotV1040('${esc1040(sl.slotId)}')">⬆️ Upload / Update PDF</button>
            </div>
          `).join('')}
        </div>

        <h3 style="margin:0 0 8px;font-size:14.5px;font-weight:900;">🚗👑 MM Personal Car Documents (GLC &amp; Thar Roxx) + 3-Year ITR &amp; Loan KYC Kit</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:9px;">
          ${d.mmPersonalKycAndCars.map(sl => `
            <div style="border:1.5px solid ${sl.fileName ? '#86efac' : '#cbd5e1'};background:${sl.fileName ? '#f0fdf4' : '#f8fafc'};border-radius:12px;padding:10px;">
              <div style="font-size:10.5px;font-weight:900;color:#047857;">${esc1040(sl.category)}</div>
              <div style="font-size:12.5px;font-weight:900;color:#0f172a;margin:2px 0 4px;">${esc1040(sl.title)}</div>
              <div style="font-size:11px;color:#475569;margin-bottom:6px;">${sl.fileName ? '✅ ' + esc1040(sl.fileName) : 'For: ' + esc1040(sl.requiredFor)}</div>
              <button type="button" class="btn700 btn700-emerald" style="padding:4px 9px;font-size:11px;" onclick="window.uploadSamyakOrMmDocSlotV1040('${esc1040(sl.slotId)}')">⬆️ Upload RC / Insurance / ITR</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  // ==========================================================================
  // 11. HIRING 5 TIME BUCKETS, OPERATIONS ASSET TICKETS, LMS AUDIT & HR 1-CLICK PAYROLL BANNERS
  // ==========================================================================
  async function injectModuleUpgradesV1040(activeTab, stage) {
    // HIRING: 5 Clean Time Buckets (Today / 1 Week / This Month / Last Month / 100 Days) + Auto-Escalation (WISH-293191)
    if (activeTab === 'HIRING' && !document.getElementById('smyk1040HiringBucketsHost')) {
      const hBox = document.createElement('div');
      hBox.id = 'smyk1040HiringBucketsHost';
      stage.insertBefore(hBox, stage.firstChild);
      const d = await apiGet1040(`/api/v1040/hiring/buckets-and-escalate?bucket=${encodeURIComponent(ST1040.hiringBucket)}`);
      if (d && d.ok && Array.isArray(d.cleanTimeBuckets)) {
        hBox.innerHTML = `
          <div class="smyk1040-intel-strip">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <div style="font-size:13.5px;font-weight:900;color:#0f172a;">⏱️ Clean Hiring Horizon Buckets &amp; Stale-Work Auto-Escalation</div>
                <div style="font-size:11.5px;color:#475569;">${d.autoEscalatedOpenItemsCount} open items >48h auto-unassigned from individual recruiters &amp; escalated to Higher-Role Hiring Lead.</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${d.cleanTimeBuckets.map(b => `
                  <button type="button" class="smyk1040-pillar-btn ${ST1040.hiringBucket === b.key ? 'active' : ''}" onclick="window.__setHiringBucket1040('${esc1040(b.key)}')">${esc1040(b.label)} (${b.count})</button>
                `).join('')}
              </div>
            </div>
          </div>`;
      }
    }

    // OPERATIONS: Branch Assets Self-View & Ankit (Tech) / Zahid (Infra) Ticket Button (WISH-392102)
    if (activeTab === 'OPERATIONS' && !document.getElementById('smyk1040BranchAssetsHost')) {
      const aBox = document.createElement('div');
      aBox.id = 'smyk1040BranchAssetsHost';
      stage.insertBefore(aBox, stage.firstChild);
      const d = await apiGet1040('/api/v1040/operations/branch-assets');
      if (d && d.ok) {
        aBox.innerHTML = `
          <div class="card700" style="border:1.5px solid #0284c7;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <div>
                <div style="font-size:14.5px;font-weight:900;color:#0f172a;">🖥️ My Branch Assets &amp; Automated Support Routing (${esc1040(d.branch)})</div>
                <div style="font-size:11.5px;color:#475569;">Technical issues (PC/RAM/CCTV/WiFi) auto-route to <strong>Ankit</strong> · Infra issues (AC/Chairs/Tables/Civil) auto-route to <strong>Zahid</strong></div>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="btn700 btn700-blue" style="padding:6px 11px;font-size:11.8px;" onclick="window.__raiseBranchAssetTicket1040('TECHNICAL')">🔧 + Tech Ticket (Ankit)</button>
                <button type="button" class="btn700 btn700-emerald" style="padding:6px 11px;font-size:11.8px;" onclick="window.__raiseBranchAssetTicket1040('INFRA')">🪑 + Infra Ticket (Zahid)</button>
              </div>
            </div>
            <div class="smyk1040-kpi-grid">
              ${(d.assets || []).map(a => `
                <div class="smyk1040-kpi-tile">
                  <div class="smyk1040-kpi-lbl">${esc1040(a.category)} · ${esc1040(a.condition)}</div>
                  <div style="font-size:13px;font-weight:900;color:#0f172a;margin-top:2px;">${esc1040(a.itemName)} (Qty: ${a.qty})</div>
                  <div style="font-size:11px;color:#64748b;">${esc1040(a.spec)}</div>
                </div>
              `).join('')}
            </div>
          </div>`;
      }
    }

    // HR: Brand-Owned / Arpita JV Domain + 1-Click Payroll Readiness & Rakesh/Shankar Actions (WISH-459028, WISH-524546)
    if (activeTab === 'HR' && !document.getElementById('smyk1040HrPayrollHost')) {
      const hrBox = document.createElement('div');
      hrBox.id = 'smyk1040HrPayrollHost';
      stage.insertBefore(hrBox, stage.firstChild);
      const d = await apiGet1040('/api/v1040/hr/one-click-payroll-check');
      if (d && d.ok && d.domain && d.autoCreatedActionItems) {
        hrBox.innerHTML = `
          <div class="smyk1040-intel-strip">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <div style="font-size:14px;font-weight:900;color:#0f172a;">⚡ Portal Time-Attendance &amp; 1-Click Payroll Readiness (${esc1040(d.domain.replace(/_/g, ' '))})</div>
                <div style="font-size:11.5px;color:#475569;">Strictly Brand-Owned (Partners Excluded) · Auto-assigned missing info: <strong>${d.autoCreatedActionItems.forRakeshCount} Action(s) for Rakesh</strong> &amp; <strong>${d.autoCreatedActionItems.forShankarCount} Action(s) for Shankar</strong></div>
              </div>
              <span class="sev710-pill sev710-ok">✓ ${d.oneClickPayrollReadyCount}/${d.totalDomainStaffEvaluated} Ready for 1-Click Disbursement</span>
            </div>
          </div>`;
      }
    }
  }

  window.__setHiringBucket1040 = function (bKey) {
    ST1040.hiringBucket = bKey;
    const h = document.getElementById('smyk1040HiringBucketsHost');
    if (h) h.remove();
    const stage = document.getElementById('smyk700AppleOsStage');
    if (stage) injectModuleUpgradesV1040('HIRING', stage);
  };

  window.__raiseBranchAssetTicket1040 = async function (cat) {
    const desc = window.prompt(cat === 'TECHNICAL'
      ? 'Describe Technical Asset Request / Issue (PC, RAM/SSD, CCTV, WiFi -> Assigned to Ankit):'
      : 'Describe Infra Asset Request / Issue (AC, Chairs, Tables, Board -> Assigned to Zahid):');
    if (!desc) return;
    const r = await apiPost1040('/api/v1040/operations/branch-assets/ticket', { category: cat, itemType: desc });
    if (r && r.ok) {
      toast1040(`✅ Ticket ${r.ticket.ticketId} routed to ${r.ticket.assignedToName}`);
      const h = document.getElementById('smyk1040BranchAssetsHost');
      if (h) h.remove();
      const stage = document.getElementById('smyk700AppleOsStage');
      if (stage) injectModuleUpgradesV1040('OPERATIONS', stage);
    }
  };

  // ==========================================================================
  // 12. STAFF FORM UNBLOCKERS: COUNSELLING BY, TRANSFER BRANCHES & BOOK NA (WISH-304787, WISH-552508, WISH-077634)
  // ==========================================================================
  function fixOperationalFormsDomV1040() {
    const S = window.STATE || {};
    const activeFormId = String((S.v751 && S.v751.activeFormId) || '').toUpperCase();
    const hasFormOpen = Boolean(document.getElementById('smyk751SubmitFormBtn'));
    document.body.setAttribute('data-form-open-v1040', hasFormOpen ? '1' : '0');

    // 1. Guarantee Counselling By is visible on NEW_ADMISSION (WISH-304787 / 508107 / 918900)
    const cnsEl = document.getElementById('smyk751Field_counselingBy');
    if (cnsEl && activeFormId !== 'DUE_RECEIPT') {
      const wrap = cnsEl.closest('.form751-field, .field-wrap, div');
      if (wrap && wrap.style.display === 'none') wrap.style.display = '';
    }

    // 2. Populate full active target branch list on Transfer Form (WISH-552508 / 325408)
    ['smyk751Field_toBranch', 'smyk751Field_targetBranch', 'smyk751Field_newBranch'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.tagName === 'SELECT' && el.options.length <= 2) {
        // v12.1.42 (TKT-2026-1028): prefer the scoped transfer-destination list; fall back to allBranchesDetailed.
        const xferDest = (S.bootstrap && Array.isArray(S.bootstrap.transferDestinationBranchesV12142)) ? S.bootstrap.transferDestinationBranchesV12142 : [];
        const det = xferDest.length ? xferDest.map(b => ({ branch: b })) : ((S.bootstrap && S.bootstrap.allBranchesDetailed) || []);
        const have = new Set(Array.from(el.options || []).map(o => o.value));
        det.forEach(b => {
          if (b && b.branch && !have.has(b.branch)) {
            have.add(b.branch);
            const opt = document.createElement('option');
            opt.value = b.branch;
            opt.textContent = b.branch;
            el.appendChild(opt);
          }
        });
      }
    });

    // 3. Ensure "Book NA" option exists in any Book Status select (WISH-077634)
    document.querySelectorAll('select').forEach(sel => {
      const txt = Array.from(sel.options || []).map(o => o.textContent || '').join(' | ');
      if (/Book Issued|Books Pending/i.test(txt) && !/Book NA/i.test(txt)) {
        const opt = document.createElement('option');
        opt.value = 'BOOK_NA_DIGITAL_ONLY';
        opt.textContent = '📵 Book NA (Digital Only)';
        sel.appendChild(opt);
      }
    });
  }

  // ==========================================================================
  // MASTER DOM ORCHESTRATOR
  // ==========================================================================
  function injectTopHeaderButtonsV1040() {
    const v = getViewer1040();
    const right = document.querySelector('#smyk700AppleHeader .smyk700-hdr-right');
    if (!right) return;

    // v12.1.11 (Gate 129): Remove duplicate Ask Buddy header pill — Ask Muse is the single AI assistant
    const oldBuddyBtn = document.getElementById('smyk1040AskBuddyHdrBtn');
    if (oldBuddyBtn) oldBuddyBtn.remove();

    // CMD-Only "🏛️ SAMYAK" Corporate Vault button right beside MM (Students!R87)
    const existingSamyakBtn = document.getElementById('smyk1040SamyakCorpHdrBtn');
    if (v.isRealCmd && !existingSamyakBtn) {
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.id = 'smyk1040SamyakCorpHdrBtn';
      sb.className = 'btn700 btn700-blue';
      sb.style.cssText = 'padding:5px 10px;font-size:11.8px;font-weight:900;';
      sb.title = 'CMD-Only SAMYAK Corporate Vault, 3-Yr ITR Kit & Account Insights';
      sb.innerHTML = '🏛️ SAMYAK';
      sb.onclick = () => window.openSamyakCorporateVaultModalV1040();
      right.insertBefore(sb, right.firstChild);
    } else if (!v.isRealCmd && existingSamyakBtn) {
      existingSamyakBtn.remove();
    }
  }

  function applyAllDomEnhancementsV1040() {
    try {
      installScrollLockWrapperV1040();
      injectTopHeaderButtonsV1040();
      scrubPartnerDomBrandOwnedV1040();
      enhanceVoiceCallAndRuchitaV1040();
      fixOperationalFormsDomV1040();

      const S = window.STATE || {};
      const activeTab = String(S.activeTab || 'HOME').toUpperCase();
      const stage = document.getElementById('smyk700AppleOsStage');
      if (!stage) return;

      if (activeTab === 'DM') {
        let host = document.getElementById('smyk1040GuidedDmHost');
        if (!host) {
          host = document.createElement('div');
          host.id = 'smyk1040GuidedDmHost';
          stage.insertBefore(host, stage.firstChild);
          renderGuidedDmHostContentsV1040(host, false);
        }
      }

      if (activeTab === 'MY_ACTIONS' || activeTab === 'TASKS') {
        let host = document.getElementById('smyk1040MeOnlyActionsHost');
        if (!host) {
          host = document.createElement('div');
          host.id = 'smyk1040MeOnlyActionsHost';
          stage.insertBefore(host, stage.firstChild);
          renderMeOnlyActionsHostV1040(host);
        }
      }

      // v12.1.11 (Gate 129): Suppress legacy redundant #smyk1040AdminPillarBar stacked above Admin sub-tabs
      const stalePillar1040 = document.getElementById('smyk1040AdminPillarBar');
      if (stalePillar1040) stalePillar1040.remove();

      injectLeadsAndFranchiseIntelV1040(activeTab, stage);
      injectModuleUpgradesV1040(activeTab, stage);
    } catch (_e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(applyAllDomEnhancementsV1040, 120));
  } else {
    setTimeout(applyAllDomEnhancementsV1040, 120);
  }
  setInterval(() => {
    installScrollLockWrapperV1040();
    injectTopHeaderButtonsV1040();
    fixOperationalFormsDomV1040();
    scrubPartnerDomBrandOwnedV1040();
  }, 1500);
})();

// ============================================================================
// v10.4.2 ALL-164-BRANCHES GUIDED HELP & DAILY WINNING COACH MODAL + LAUNCHER
// ============================================================================
(function () {
  if (window.__SAMYAK_V1042_GUIDED_COACH_LOADED__) return;
  window.__SAMYAK_V1042_GUIDED_COACH_LOADED__ = true;

  function currentUserEmailV1042() {
    try {
      var u = window.__SAMYAK_USER__ || window.CURRENT_USER || {};
      return String(u.email || localStorage.getItem('samyak_user_email') || '');
    } catch (_e) { return ''; }
  }

  window.smyk1042ToggleGuidedStep = async function (branch, trackId, stepId, btnEl) {
    try {
      var r = await fetch('/api/v1042/guided-help/complete-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: currentUserEmailV1042(), branch: branch, trackId: trackId, stepId: stepId })
      });
      var j = await r.json();
      if (j && j.ok && btnEl) {
        btnEl.textContent = '✓ Done Today';
        btnEl.style.background = '#059669';
        btnEl.style.color = '#ffffff';
      }
    } catch (_e) {}
  };

  window.smyk1042OpenAllBranchesGuidedHelpModal = async function (optBranch) {
    try {
      var em = currentUserEmailV1042();
      var q = '?email=' + encodeURIComponent(em) + (optBranch ? ('&branch=' + encodeURIComponent(optBranch)) : '');
      var r = await fetch('/api/v1042/guided-help/all-branches' + q);
      var d = await r.json();
      if (!d || !d.ok) return;

      var old = document.getElementById('smyk1042-guided-help-modal');
      if (old) old.remove();

      var doneSet = {};
      (d.completedStepsToday || []).forEach(function (s) { doneSet[s] = true; });

      var tracksHtml = (d.tracks || []).map(function (t) {
        var stepsHtml = (t.steps || []).map(function (s) {
          var isDone = Boolean(doneSet[s.stepId]);
          return '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px dashed #e2e8f0;">' +
            '<div style="font-size:12.5px;color:#1e293b;line-height:1.45;">• ' + s.label + '</div>' +
            '<button onclick="window.smyk1042ToggleGuidedStep(\'' + String(d.branch).replace(/'/g, '') + '\',\'' + t.trackId + '\',\'' + s.stepId + '\',this)" ' +
            'style="flex-shrink:0;padding:4px 9px;border-radius:7px;border:1px solid #10b981;font-size:11px;font-weight:600;cursor:pointer;background:' + (isDone ? '#059669' : '#ecfdf5') + ';color:' + (isDone ? '#fff' : '#047857') + ';">' +
            (isDone ? '✓ Done Today' : 'Mark Done') + '</button></div>';
        }).join('');

        var scriptBox = t.fresherPhoneScriptEnHi
          ? '<div style="margin:8px 0;padding:9px 11px;border-radius:8px;background:#eff6ff;border:1px solid #bfdbfe;font-size:12px;color:#1e3a8a;"><strong>📞 Ready Fresher Call Script (Zero-Demo Rule):</strong><br>' + t.fresherPhoneScriptEnHi + '</div>'
          : '';

        return '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:13px 15px;margin-bottom:11px;box-shadow:0 1px 2px rgba(15,23,42,0.04);">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">' +
          '<div style="font-weight:700;font-size:14px;color:#0f172a;">' + t.title + '</div>' +
          '<span style="padding:3px 9px;border-radius:999px;background:#eef2ff;color:#4338ca;font-size:11px;font-weight:700;">' + t.badge + '</span></div>' +
          '<div style="font-size:12px;color:#475569;margin-bottom:8px;">' + t.fresherWhyItMatters + '</div>' +
          scriptBox + stepsHtml + '</div>';
      }).join('');

      var creativesHtml = (d.dailyReadyCreativesAndReels || []).slice(0, 5).map(function (c) {
        return '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:9px;background:#f8fafc;">' +
          '<div style="font-weight:700;font-size:12px;color:#0f172a;margin-bottom:4px;">' + c.title + '</div>' +
          '<div style="font-size:11px;color:#0369a1;margin-bottom:6px;">Helpline: <strong>' + c.universalHelpline + '</strong> · ' + c.ctaLabel + '</div>' +
          (c.previewUrl ? '<a href="' + c.previewUrl + '" target="_blank" download style="display:inline-block;padding:4px 9px;border-radius:6px;background:#0284c7;color:#fff;font-size:11px;font-weight:600;text-decoration:none;">⬇ Download Ready Creative</a>' : '') +
          '</div>';
      }).join('');

  if (typeof window.smyk1040OpenGuidedDmModal !== 'function') {
    window.smyk1040OpenGuidedDmModal = function () {
      var m = document.getElementById('smyk1042-guided-help-modal');
      if (m) m.remove();
      if (typeof window.navV700 === 'function') {
        window.navV700('DM', 'STEPS');
      } else if (typeof window.openSingleUnifiedHelpTabV1049 === 'function') {
        window.openSingleUnifiedHelpTabV1049('QUICK_AND_24DAY');
      }
    };
  }

      var wrap = document.createElement('div');
      wrap.id = 'smyk1042-guided-help-modal';
      wrap.style.cssText = 'position:fixed;inset:0;z-index:100250;background:rgba(15,23,42,0.52);display:flex;align-items:center;justify-content:center;padding:16px;';
      wrap.innerHTML =
        '<div style="background:#f8fafc;border-radius:16px;max-width:940px;width:100%;max-height:88vh;overflow:auto;padding:20px 22px;box-shadow:0 24px 48px rgba(15,23,42,0.28);font-family:system-ui,-apple-system,sans-serif;">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px;">' +
            '<div>' +
              '<div style="font-size:18px;font-weight:800;color:#0f172a;">🧭 All-Branches Guided Help & Daily Winning Coach (' + d.branch + ')</div>' +
              '<div style="font-size:12.5px;color:#475569;margin-top:3px;">Step-by-step daily guide for every Counselor, Faculty & Manager · Universal Helpline <strong>9.105.106.105</strong> · Progress Today: <strong>' + d.completionPct + '%</strong></div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
              '<button onclick="if(window.smyk1040OpenGuidedDmModal)window.smyk1040OpenGuidedDmModal()" style="padding:7px 12px;border-radius:9px;border:none;background:#4f46e5;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">🚀 Open 30-Keyword Rank Studio</button>' +
              '<button onclick="document.getElementById(\'smyk1042-guided-help-modal\').remove()" style="padding:7px 11px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:12px;font-weight:700;cursor:pointer;">✕ Close</button>' +
            '</div>' +
          '</div>' +
          tracksHtml +
          '<div style="margin-top:12px;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:13px 15px;">' +
            '<div style="font-weight:700;font-size:13.5px;color:#0f172a;margin-bottom:8px;">🎨 Ready Daily Universal 9.105.106.105 Creatives (Post Directly — Zero Edits Needed)</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px;">' + creativesHtml + '</div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(wrap);
    } catch (_err) {}
  };

  function injectGuidedHelpLauncherPillV1042() {
    // v11.1.0: Removed fixed bottom-left floating pill so it never overlaps Franchise
    // "Network Branch Status Studio" or other workspace cards.
    // Guided Help remains 1-click accessible via window.smyk1042OpenAllBranchesGuidedHelpModal() inside Help / Menu ▾.
    var stale = document.getElementById('smyk1042-guided-coach-pill');
    if (stale) stale.remove();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectGuidedHelpLauncherPillV1042);
  } else {
    setTimeout(injectGuidedHelpLauncherPillV1042, 600);
  }
})();
