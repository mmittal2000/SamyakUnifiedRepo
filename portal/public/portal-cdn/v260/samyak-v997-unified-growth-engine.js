/* ============================================================================
 * SAMYAK UNIFIED MASTER v9.9.7 — 4-PHASE OMNICHANNEL COMMUNICATION, LEAD GEN,
 * PERSONA NURTURING & CONVERSION MULTIPLIER STUDIO (STAGE-2 ADDITIVE CLIENT)
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SAMYAK_V997_GROWTH_BOOTED__) return;
  window.__SAMYAK_V997_GROWTH_BOOTED__ = true;

  var UI997 = {
    expanded: false,
    activePhaseTab: 'P1',
    statusCache: null,
    sequencesCache: null,
    threadsCache: null,
    fetching: false
  };

  function esc997(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getViewerContext997() {
    var st = window.STATE || {};
    var v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    var email = String(
      localStorage.getItem('smyk733_real_auth_email') ||
      localStorage.getItem('smyk_user_email') ||
      localStorage.getItem('samyak_user_email') ||
      st.email || v.email || ''
    ).trim().toLowerCase();
    var viewAsRole = String(st.viewAsRole || v.viewAsRole || '').trim();
    var roleLow = String(viewAsRole || v.role || st.role || '').trim().toLowerCase();
    var isPartner = Boolean(v.isPartner || /\bpartner\b/.test(roleLow));
    var isFranchiseOnly = Boolean(!v.isCmd && !v.isEffectiveCmd && (/franchise|mamta/.test(email + ' ' + roleLow)));
    var activeTab = String(st.activeTab || st.tab || document.body.getAttribute('data-mod-theme') || '').toUpperCase();
    return { email: email, viewAsRole: viewAsRole, roleLow: roleLow, isPartner: isPartner, isFranchiseOnly: isFranchiseOnly, activeTab: activeTab };
  }

  async function apiGet997(path) {
    var ctx = getViewerContext997();
    var sep = path.indexOf('?') >= 0 ? '&' : '?';
    var url = path + sep + 'email=' + encodeURIComponent(ctx.email) + '&viewAsRole=' + encodeURIComponent(ctx.viewAsRole);
    var r = await fetch(url, { credentials: 'same-origin' });
    return r.json();
  }

  async function apiPost997(path, body) {
    var ctx = getViewerContext997();
    var payload = Object.assign({ email: ctx.email, viewAsRole: ctx.viewAsRole }, body || {});
    var r = await fetch(path, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return r.json();
  }

  async function hydrateStudioData997() {
    if (UI997.fetching) return;
    UI997.fetching = true;
    try {
      var res = await Promise.all([
        apiGet997('/api/v997/growth/status'),
        apiGet997('/api/v997/omnichannel/threads'),
        apiGet997('/api/v997/nurturing/sequences')
      ]);
      if (res[0] && res[0].ok) UI997.statusCache = res[0];
      if (res[1] && res[1].ok) UI997.threadsCache = res[1].threads || [];
      if (res[2] && res[2].ok) UI997.sequencesCache = res[2].sequences || [];
    } catch (_e) {}
    UI997.fetching = false;
  }

  function renderPhaseTabBody997(ctx) {
    var defPipe = ctx.isFranchiseOnly ? 'FRANCHISE_B2B' : 'STUDENT_B2C';
    if (UI997.activePhaseTab === 'P1') {
      var threads = UI997.threadsCache || [];
      var thHtml = threads.slice(0, 4).map(function (t) {
        return '<div style="padding:7px 9px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:6px;font-size:11.5px">'
          + '<strong>' + esc997(t.leadName) + '</strong> · <span style="color:#1d4ed8;font-weight:700">' + esc997(t.pipeline) + '</span> · ' + esc997(t.maskedMobile)
          + '<div style="color:#475569;margin-top:2px">' + esc997(t.branch) + ' · Closer: <strong>' + esc997(t.assignedCloser) + '</strong> · Helpline: <strong>' + esc997(t.officialHelpline) + '</strong></div>'
          + '</div>';
      }).join('') || '<div class="smyk997-sub">Loading unified threads...</div>';

      return '<div class="smyk997-grid">'
        + '<div class="smyk997-box">'
        + '<h4>1A · Sub-90s Tri-Touch Speed-to-Lead</h4>'
        + '<div class="smyk997-sub">Fires T+0s Brochure/Booklet on WhatsApp, arms T+90s 24 kHz Voice AI overflow, and sets T+15m Top-Closer SLA shield.</div>'
        + '<input id="smyk997P1Name" class="smyk997-field" placeholder="Prospect Name (e.g.Vikram Singh)" />'
        + '<input id="smyk997P1Mob" class="smyk997-field" placeholder="10-Digit Mobile (e.g. 98290XXXXX)" maxlength="10" />'
        + '<select id="smyk997P1Pipe" class="smyk997-field">'
        + (ctx.isFranchiseOnly ? '' : '<option value="STUDENT_B2C">Student Admissions (9.105.106.105 · 4-Page Brochure)</option>')
        + '<option value="FRANCHISE_B2B"' + (defPipe === 'FRANCHISE_B2B' ? ' selected' : '') + '>Franchise Investor (74138.50777 & 74138.10777 · 24p Booklet)</option>'
        + '</select>'
        + '<input id="smyk997P1Branch" class="smyk997-field" value="RJ - Jaipur - Vaishali Nagar" placeholder="Branch" />'
        + '<button type="button" class="smyk997-toggle-btn" onclick="window.SamyakGrowthV997.runSpeedToLead()">⚡ Trigger Tri-Touch Speed-to-Lead</button>'
        + '<div id="smyk997P1Out" class="smyk997-out" style="display:none"></div>'
        + '</div>'
        + '<div class="smyk997-box">'
        + '<h4>1B · Live Unified 360° Threads (Zero-SIM Leakage)</h4>'
        + '<div class="smyk997-sub">Strict No-Demo &amp; Helpline Firewall active across WhatsApp, DLT SMS, Voice AI &amp; Email.</div>'
        + thHtml
        + '</div>'
        + '</div>';
    }

    if (UI997.activePhaseTab === 'P2') {
      return '<div class="smyk997-grid">'
        + '<div class="smyk997-box">'
        + '<h4>2A · Server-Side Meta CAPI &amp; Google Offline Sync</h4>'
        + '<div class="smyk997-sub">Protects Pixel ahead of Jan 8, 2027 Meta Automatic Events by sending SHA-256 hashed verified milestones only.</div>'
        + '<select id="smyk997CapiEvt" class="smyk997-field">'
        + '<option value="ConsultationBooked">ConsultationBooked (1-on-1 Tech Consultation)</option>'
        + '<option value="BranchWalkInVerified">BranchWalkInVerified (Center Walk-In)</option>'
        + '<option value="AdmissionFeePaid">AdmissionFeePaid (Enrolled in Admissions-2026)</option>'
        + '<option value="FranchiseInvestorQualified">FranchiseInvestorQualified (B2B Qualified)</option>'
        + '</select>'
        + '<input id="smyk997CapiRef" class="smyk997-field" placeholder="Student / Lead ID (e.g. 2612-22585)" />'
        + '<input id="smyk997CapiVal" class="smyk997-field" type="number" value="18500" placeholder="Verified Value (INR)" />'
        + '<button type="button" class="smyk997-toggle-btn" onclick="window.SamyakGrowthV997.fireCapi()">📡 Record Verified CAPI Milestone</button>'
        + '<div id="smyk997P2CapiOut" class="smyk997-out" style="display:none"></div>'
        + '</div>'
        + '<div class="smyk997-box">'
        + '<h4>2B · 60s Career Quiz QR &amp; 129-GBP Review Flywheel</h4>'
        + '<div class="smyk997-sub">Public Gateway: <a href="/career-roadmap" target="_blank" style="color:#1d4ed8;font-weight:700">/career-roadmap ↗</a> (Strict No-Demo · 9.105.106.105)</div>'
        + '<input id="smyk997QrBranch" class="smyk997-field" value="RJ - Kota - Talwandi" placeholder="Branch Name" />'
        + '<input id="smyk997QrCamp" class="smyk997-field" value="college_seminar_dec2026" placeholder="Seminar / Standee Campaign Tag" />'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
        + '<button type="button" class="smyk997-toggle-btn secondary" onclick="window.SamyakGrowthV997.genQrLink()">🔗 Generate Seminar QR Link</button>'
        + '<button type="button" class="smyk997-toggle-btn" onclick="window.SamyakGrowthV997.sendGbpReview()">⭐ Send GBP Review Invite</button>'
        + '</div>'
        + '<div id="smyk997P2QrOut" class="smyk997-out" style="display:none"></div>'
        + '</div>'
        + '</div>';
    }

    if (UI997.activePhaseTab === 'P3') {
      var seqs = UI997.sequencesCache || [];
      var opts = seqs.map(function (s) {
        return '<option value="' + esc997(s.sequenceId) + '">' + esc997(s.title) + ' (' + esc997(s.helpline) + ')</option>';
      }).join('');
      return '<div class="smyk997-grid">'
        + '<div class="smyk997-box">'
        + '<h4>3A · Enroll Lead in 14-Day Bilingual Objection Drip</h4>'
        + '<div class="smyk997-sub">100% Pure Devanagari Hindi + English copy across all 6 mined Meritto drop-off reasons.</div>'
        + '<select id="smyk997SeqId" class="smyk997-field">' + opts + '</select>'
        + '<input id="smyk997NurtName" class="smyk997-field" placeholder="Lead Name" />'
        + '<input id="smyk997NurtMob" class="smyk997-field" placeholder="10-Digit Mobile" maxlength="10" />'
        + '<input id="smyk997NurtBranch" class="smyk997-field" value="RJ - Jaipur - Vaishali Nagar" />'
        + '<button type="button" class="smyk997-toggle-btn" onclick="window.SamyakGrowthV997.enrollNurture()">🌱 Start 14-Day Bilingual Drip</button>'
        + '<div id="smyk997P3Out" class="smyk997-out" style="display:none"></div>'
        + '</div>'
        + '<div class="smyk997-box">'
        + '<h4>3B · Dormant Vault Green-Tier Reactivation Wave</h4>'
        + '<div class="smyk997-sub">Re-engages 34,878 historical lost / unverified leads via 1-tap opt-in without burning human counselor dial time (CMD / DM / Franchise HQ).</div>'
        + '<select id="smyk997WaveSeg" class="smyk997-field">'
        + (ctx.isFranchiseOnly ? '' : '<option value="MERITTO_34878_HISTORICAL_LOST_2025_26">34,878 Historical Lost Student Leads (9.105.106.105)</option>')
        + '<option value="MERITTO_B2B_DORMANT_INVESTORS">B2B Dormant Franchise Investors (74138.50777 & 74138.10777)</option>'
        + '</select>'
        + '<input id="smyk997WaveCnt" class="smyk997-field" type="number" value="500" max="1000" placeholder="Batch Wave Size (Max 1,000 Green Cap)" />'
        + '<button type="button" class="smyk997-toggle-btn secondary" onclick="window.SamyakGrowthV997.launchWave()">📣 Queue Safe Reactivation Wave</button>'
        + '<div id="smyk997P3WaveOut" class="smyk997-out" style="display:none"></div>'
        + '</div>'
        + '</div>';
    }

    return '<div class="smyk997-grid">'
      + '<div class="smyk997-box">'
      + '<h4>4A · Call Co-Pilot Scorer (6.7x Consultation + 4.4x Fee/EMI)</h4>'
      + '<div class="smyk997-sub">Checks call summary for dated 1-on-1 Consultation slot, stage-appropriate Fee/EMI clarity &amp; Zero-Demo rule.</div>'
      + '<input id="smyk997CallTxt" class="smyk997-field" placeholder="Paste call summary (e.g. Student asked about Python batch, invited tomorrow 5pm, ₹24000 No-Cost EMI)" />'
      + '<button type="button" class="smyk997-toggle-btn" onclick="window.SamyakGrowthV997.auditCall()">🎯 Score Call &amp; Prep Follow-Up Card</button>'
      + '<div id="smyk997P4CallOut" class="smyk997-out" style="display:none"></div>'
      + '</div>'
      + '<div class="smyk997-box">'
      + '<h4>4B · Instant Walk-In ByLoan EMI Sheet &amp; Day-15 +1 Pass</h4>'
      + '<div class="smyk997-sub">Remove upfront fee shock in 5 seconds or issue a trackable +1 Friend/Sibling VIP Consultation Pass.</div>'
      + '<input id="smyk997EmiFee" class="smyk997-field" type="number" value="24000" placeholder="Course Total Fee (INR)" />'
      + '<input id="smyk997RefStu" class="smyk997-field" value="2612-22585 · Monal" placeholder="Student ID & Name for +1 Pass" />'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + '<button type="button" class="smyk997-toggle-btn secondary" onclick="window.SamyakGrowthV997.genEmi()">💳 Generate No-Cost EMI Card</button>'
      + '<button type="button" class="smyk997-toggle-btn" onclick="window.SamyakGrowthV997.genPass()">🎟️ Issue +1 Referral Pass</button>'
      + '</div>'
      + '<div id="smyk997P4EmiOut" class="smyk997-out" style="display:none"></div>'
      + '</div>'
      + '</div>';
  }

  function renderStudioCardHtml997() {
    var ctx = getViewerContext997();
    var st = UI997.statusCache || {};
    var phases = st.phases || [
      { phaseId: 'PHASE_1_OMNICHANNEL_SPINE', order: 1, active: true },
      { phaseId: 'PHASE_2_SMART_LEADGEN', order: 2, active: true },
      { phaseId: 'PHASE_3_AUTO_NURTURING', order: 3, active: true },
      { phaseId: 'PHASE_4_CONVERSION_CLOSERS', order: 4, active: true }
    ];
    var canToggle = Boolean(st.canTogglePhases);
    var chips = phases.map(function (p) {
      var cls = 'smyk997-phase-chip' + (p.active ? '' : ' paused');
      var clickAttr = canToggle ? (' onclick="window.SamyakGrowthV997.togglePhase(\'' + esc997(p.phaseId) + '\')" title="Click to toggle Phase ' + p.order + '"') : '';
      return '<span class="' + cls + '"' + clickAttr + '>' + (p.active ? '🟢 ' : '⏸️ ') + 'P' + p.order + ' ' + (p.active ? 'Live' : 'Paused') + '</span>';
    }).join('');

    var html = '<div class="smyk997-bar">'
      + '<div class="smyk997-title-wrap">'
      + '<span class="smyk997-badge">v9.9.7 Phased Rollout</span>'
      + '<strong style="font-size:13.5px">Unified Omnichannel, CAPI Lead Gen, Bilingual Nurturing &amp; 6.7x Conversion Studio</strong>'
      + '</div>'
      + '<div class="smyk997-phase-pills">'
      + chips
      + '<a href="/career-roadmap" target="_blank" class="smyk997-toggle-btn secondary" style="text-decoration:none">🧭 60s Career Quiz ↗</a>'
      + '<button type="button" class="smyk997-toggle-btn" onclick="window.SamyakGrowthV997.toggleExpand()">' + (UI997.expanded ? 'Collapse ▲' : 'Open Phases 1–4 ▼') + '</button>'
      + '</div>'
      + '</div>';

    if (UI997.expanded) {
      var tabs = [
        ['P1', 'Phase 1 · Omnichannel & 90s SLA'],
        ['P2', 'Phase 2 · Meta CAPI, GBP & QR'],
        ['P3', 'Phase 3 · 6 Bilingual Nurture Flows'],
        ['P4', 'Phase 4 · Call Co-Pilot, EMI & +1 Pass']
      ];
      html += '<div class="smyk997-drawer"><div class="smyk997-tabs">';
      for (var i = 0; i < tabs.length; i++) {
        var act = UI997.activePhaseTab === tabs[i][0] ? ' active' : '';
        html += '<button type="button" class="smyk997-tab' + act + '" onclick="window.SamyakGrowthV997.setTab(\'' + tabs[i][0] + '\')">' + esc997(tabs[i][1]) + '</button>';
      }
      html += '</div>' + renderPhaseTabBody997(ctx) + '</div>';
    }
    return html;
  }

  function mountGrowthStudioIfEligible997(forceRefresh) {
    // Respect v9.4.0 Typing-Hold Render Shield
    if (!forceRefresh && (Date.now() - (window.__smyk940LastTypingTs || 0)) < 4000) return;
    var ctx = getViewerContext997();
    var existing = document.getElementById('smyk997GrowthStudioCard');
    // v11.3.1 Zen & Focus: Hide legacy v9.9.7 Phased Rollout banner from Leads, Franchise, Students & Home top views.
    // Only render when explicitly requested inside Admin -> Release Info (UI997.releaseInfoOpen === true).
    if (ctx.isPartner || !UI997.releaseInfoOpen || ctx.activeTab !== 'ADMIN') {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    var stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    if (!existing) {
      existing = document.createElement('section');
      existing.id = 'smyk997GrowthStudioCard';
      if (stage.firstChild) stage.insertBefore(existing, stage.firstChild);
      else stage.appendChild(existing);
      hydrateStudioData997().then(function () {
        var card = document.getElementById('smyk997GrowthStudioCard');
        if (card) card.innerHTML = renderStudioCardHtml997();
      });
    }
    if (forceRefresh || !existing.innerHTML) {
      existing.innerHTML = renderStudioCardHtml997();
    }
  }

  function showOut997(id, html) {
    var el = document.getElementById(id);
    if (!el) return;
    el.style.display = 'block';
    el.innerHTML = html;
  }

  window.SamyakGrowthV997 = {
    openReleaseInfo: async function () {
      UI997.releaseInfoOpen = true;
      UI997.expanded = true;
      if (!UI997.statusCache) await hydrateStudioData997();
      mountGrowthStudioIfEligible997(true);
    },
    toggleExpand: async function () {
      UI997.expanded = !UI997.expanded;
      if (UI997.expanded && !UI997.statusCache) await hydrateStudioData997();
      mountGrowthStudioIfEligible997(true);
    },
    setTab: function (t) {
      UI997.activePhaseTab = t;
      mountGrowthStudioIfEligible997(true);
    },
    togglePhase: async function (phaseId) {
      var r = await apiPost997('/api/v997/growth/phases/toggle', { phaseId: phaseId });
      if (r && r.ok && UI997.statusCache) {
        UI997.statusCache.phases = r.phases;
      }
      mountGrowthStudioIfEligible997(true);
    },
    runSpeedToLead: async function () {
      var name = (document.getElementById('smyk997P1Name') || {}).value || 'Career Prospect';
      var mob = (document.getElementById('smyk997P1Mob') || {}).value || '9829000011';
      var pipe = (document.getElementById('smyk997P1Pipe') || {}).value || 'STUDENT_B2C';
      var br = (document.getElementById('smyk997P1Branch') || {}).value || 'RJ - Jaipur - Vaishali Nagar';
      var r = await apiPost997('/api/v997/omnichannel/speed-to-lead', { leadName: name, mobile: mob, pipeline: pipe, branch: br });
      if (r && r.ok) {
        await hydrateStudioData997();
        showOut997('smyk997P1Out', '✅ <strong>Tri-Touch Active</strong> (' + esc997(r.maskedMobile) + ') · Closer: <strong>' + esc997(r.assignedCloser) + '</strong> · Helpline: <strong>' + esc997(r.officialHelpline) + '</strong> · <a href="' + esc997(r.waQuickBridgeUrl) + '" target="_blank" style="color:#059669;font-weight:800">Open Masked WhatsApp ↗</a>');
      }
    },
    fireCapi: async function () {
      var evt = (document.getElementById('smyk997CapiEvt') || {}).value || 'ConsultationBooked';
      var ref = (document.getElementById('smyk997CapiRef') || {}).value || ('LEAD-' + Date.now());
      var val = Number((document.getElementById('smyk997CapiVal') || {}).value || 1500);
      var r = await apiPost997('/api/v997/leadgen/capi-event', { eventName: evt, leadId: ref, valueInr: val });
      if (r && r.ok) {
        showOut997('smyk997P2CapiOut', '✅ <strong>' + esc997(r.event.eventName) + '</strong> logged (`' + esc997(r.event.eventId) + '`, ₹' + esc997(r.event.valueInr) + ') · SHA-256 Zero-Raw-PII · Status: <strong>' + esc997(r.event.dispatchStatus) + '</strong>');
      }
    },
    genQrLink: async function () {
      var br = (document.getElementById('smyk997QrBranch') || {}).value || 'RJ - Kota - Talwandi';
      var camp = (document.getElementById('smyk997QrCamp') || {}).value || 'college_seminar_dec2026';
      var r = await apiGet997('/api/v997/leadgen/qr-links?branch=' + encodeURIComponent(br) + '&campaign=' + encodeURIComponent(camp));
      if (r && r.ok) {
        showOut997('smyk997P2QrOut', '🔗 <strong>Seminar / Standee QR URL:</strong> <a href="' + esc997(r.qrLandingUrl) + '" target="_blank" style="color:#1d4ed8;font-weight:700">' + esc997(r.qrLandingUrl) + '</a>');
      }
    },
    sendGbpReview: async function () {
      var br = (document.getElementById('smyk997QrBranch') || {}).value || 'RJ - Kota - Talwandi';
      var r = await apiPost997('/api/v997/leadgen/gbp-review-invite', { branch: br, studentName: 'Verified Graduate' });
      if (r && r.ok) {
        showOut997('smyk997P2QrOut', '⭐ <strong>GBP Review Invite Ready (' + esc997(r.branch) + '):</strong> ' + esc997(r.message) + ' · <a href="' + esc997(r.waQuickBridgeUrl) + '" target="_blank" style="color:#059669;font-weight:800">Send on WhatsApp ↗</a>');
      }
    },
    enrollNurture: async function () {
      var seqId = (document.getElementById('smyk997SeqId') || {}).value || 'OBJ_PARENT_APPROVAL';
      var name = (document.getElementById('smyk997NurtName') || {}).value || 'Student';
      var mob = (document.getElementById('smyk997NurtMob') || {}).value || '9829000022';
      var br = (document.getElementById('smyk997NurtBranch') || {}).value || 'RJ - Jaipur - Vaishali Nagar';
      var r = await apiPost997('/api/v997/nurturing/enroll', { sequenceId: seqId, leadName: name, mobile: mob, branch: br });
      if (r && r.ok) {
        showOut997('smyk997P3Out', '🌱 <strong>Enrolled (' + esc997(r.enrollment.sequenceId) + '):</strong> ' + esc997(r.enrollment.day0DispatchedHi) + ' · <a href="' + esc997(r.enrollment.waQuickBridgeUrl) + '" target="_blank" style="color:#059669;font-weight:800">Send Day-0 Touch ↗</a>');
      }
    },
    launchWave: async function () {
      var seg = (document.getElementById('smyk997WaveSeg') || {}).value || 'MERITTO_34878_HISTORICAL_LOST_2025_26';
      var cnt = Number((document.getElementById('smyk997WaveCnt') || {}).value || 500);
      var r = await apiPost997('/api/v997/nurturing/reactivate-wave', { segment: seg, waveSize: cnt });
      if (r && r.ok) {
        showOut997('smyk997P3WaveOut', '📣 <strong>Wave ' + esc997(r.wave.waveId) + ' Queued:</strong> ' + esc997(r.wave.safeGreenTierDispatchedCount) + ' DND-filtered leads · Helpline: <strong>' + esc997(r.wave.officialHelpline) + '</strong>');
      } else {
        showOut997('smyk997P3WaveOut', '🔒 ' + esc997((r && r.error) || 'Restricted to CMD / DM Admin / Franchise HQ'));
      }
    },
    auditCall: async function () {
      var txt = (document.getElementById('smyk997CallTxt') || {}).value || '';
      var r = await apiPost997('/api/v997/conversions/audit-call', { transcript: txt });
      if (r && r.ok) {
        var a = r.audit;
        var flags = (a.coachingFlags || []).length ? ('<br/>Flags: ' + esc997(a.coachingFlags.join(' | '))) : ' · All 6.7x &amp; 4.4x levers hit!';
        showOut997('smyk997P4CallOut', '🎯 <strong>Call Score: ' + a.scorePct + '%</strong>' + flags + ' · <a href="' + esc997(a.correctiveWaBridgeUrl) + '" target="_blank" style="color:#059669;font-weight:800">1-Click WhatsApp Follow-Up Card ↗</a>');
      }
    },
    genEmi: async function () {
      var fee = Number((document.getElementById('smyk997EmiFee') || {}).value || 24000);
      var r = await apiPost997('/api/v997/conversions/byloan-quote', { totalFeeRs: fee });
      if (r && r.ok) {
        var labels = (r.plans || []).map(function (p) { return p.planLabel; }).join(' | ');
        showOut997('smyk997P4EmiOut', '💳 <strong>Walk-In No-Cost EMI Plans (Down ₹' + esc997(r.downPaymentRs) + '):</strong> ' + esc997(labels) + ' · <a href="' + esc997(r.waQuickBridgeUrl) + '" target="_blank" style="color:#059669;font-weight:800">Share on WhatsApp ↗</a>');
      }
    },
    genPass: async function () {
      var raw = String((document.getElementById('smyk997RefStu') || {}).value || '2612-22585 · Monal');
      var parts = raw.split('·');
      var r = await apiPost997('/api/v997/conversions/referral-pass', { studentId: (parts[0] || '').trim(), studentName: (parts[1] || 'Student').trim() });
      if (r && r.ok) {
        showOut997('smyk997P4EmiOut', '🎟️ <strong>VIP +1 Pass Issued (' + esc997(r.pass.passCode) + '):</strong> ' + esc997(r.pass.shareMessageHi) + ' · <a href="' + esc997(r.pass.waQuickBridgeUrl) + '" target="_blank" style="color:#059669;font-weight:800">Send Pass on WhatsApp ↗</a>');
      }
    }
  };

  document.addEventListener('click', function () {
    setTimeout(function () { mountGrowthStudioIfEligible997(false); }, 90);
  }, true);
  setInterval(function () { mountGrowthStudioIfEligible997(false); }, 2500);
  setTimeout(function () { mountGrowthStudioIfEligible997(false); }, 450);
})();
