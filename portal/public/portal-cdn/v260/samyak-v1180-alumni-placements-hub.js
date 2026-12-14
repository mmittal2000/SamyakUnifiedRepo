/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.8.0 — MOBILE-FIRST ALUMNI, CAREER HEALTH CHECK,
 * AI VIRTUAL MOCK INTERVIEWS & PLACEMENTS HUB (jobs.samyakinfotech.com + Portal)
 * ============================================================================
 * - 44px+ mobile tap targets, zero horizontal overflow
 * - Full Day / Night / Eye-Care Shield theme support (CSS variables + toggle)
 * - Verified Samyak Student ID / Certificate UID linking + 1-tap cert link
 * - Career Health Check + 1-Tap Placement Drive Apply (explicit DPDP consent)
 * - Live Interview & Shortlist Tracker
 * - Alumni Career Buddy: Voice/Text Technical & HR Mock Interviews + Resume/LinkedIn Coach
 * - Referral & Alumni Spotlight submission (zero trial/guarantee claims)
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== 'undefined' && window.__samyakAlumniHubV1180Loaded) return;
  if (typeof window !== 'undefined') window.__samyakAlumniHubV1180Loaded = true;

  const STATE_V1180 = {
    activeSection: 'HEALTH', // HEALTH | DRIVES | BUDDY | TRACKER | SPOTLIGHT
    theme: (typeof localStorage !== 'undefined' && localStorage.getItem('smyk_theme_mode')) || 'day',
    profile: null,
    careerHealth: null,
    drives: [],
    tracker: [],
    mockSession: null,
    mockQuestionIdx: 0,
    resumeCoach: null,
    dpdpConsent: false
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function ensureStylesV1180() {
    if (document.getElementById('smyk1180Styles')) return;
    const st = document.createElement('style');
    st.id = 'smyk1180Styles';
    st.textContent = `
      .smyk1180-shell {
        --v1180-bg: var(--bg-canvas, #F6F4F0);
        --v1180-card: var(--bg-card, #FFFFFF);
        --v1180-elev: var(--bg-elevated, #FAF8F5);
        --v1180-ink: var(--text-primary, #18181B);
        --v1180-muted: var(--text-secondary, #4B5563);
        --v1180-bdr: var(--border-subtle, rgba(24, 24, 27, 0.12));
        background: var(--v1180-bg);
        color: var(--v1180-ink);
        border: 1px solid var(--v1180-bdr);
        border-radius: 18px;
        padding: 16px;
        margin: 14px auto;
        max-width: 1120px;
        box-sizing: border-box;
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
      }
      .smyk1180-shell[data-v1180-theme="night"], html[data-theme-mode="night"] .smyk1180-shell {
        --v1180-bg: #111318; --v1180-card: #1A1D26; --v1180-elev: #232734;
        --v1180-ink: #F3F4F6; --v1180-muted: #CBD5E1; --v1180-bdr: rgba(255,255,255,0.12);
      }
      .smyk1180-shell[data-v1180-theme="eyecare"], html[data-theme-mode="eyecare"] .smyk1180-shell {
        --v1180-bg: #EFE6D2; --v1180-card: #FAF3E3; --v1180-elev: #F3E9D4;
        --v1180-ink: #2C2218; --v1180-muted: #5C4B3B; --v1180-bdr: rgba(92,75,59,0.18);
      }
      .smyk1180-hdr {
        display: flex; align-items: center; justify-content: space-between;
        flex-wrap: wrap; gap: 10px; margin-bottom: 14px;
      }
      .smyk1180-nav {
        display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px;
      }
      .smyk1180-btn {
        min-height: 44px; padding: 9px 14px; border-radius: 12px;
        border: 1px solid var(--v1180-bdr); background: var(--v1180-card);
        color: var(--v1180-ink); font-size: 13px; font-weight: 800;
        cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
        touch-action: manipulation;
      }
      .smyk1180-btn.primary {
        background: linear-gradient(135deg, #6D5DFB, #E0569C);
        color: #FFFFFF; border-color: transparent;
      }
      .smyk1180-btn.emerald {
        background: linear-gradient(135deg, #10B981, #059669);
        color: #FFFFFF; border-color: transparent;
      }
      .smyk1180-card {
        background: var(--v1180-card); border: 1px solid var(--v1180-bdr);
        border-radius: 15px; padding: 14px 16px; margin-bottom: 12px;
      }
      .smyk1180-grid {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px;
      }
      .smyk1180-input, .smyk1180-select, .smyk1180-textarea {
        width: 100%; min-height: 44px; padding: 10px 12px; box-sizing: border-box;
        border-radius: 12px; border: 1px solid var(--v1180-bdr);
        background: var(--v1180-elev); color: var(--v1180-ink); font-size: 13.5px;
      }
      .smyk1180-pill {
        display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px;
        border-radius: 999px; font-size: 11px; font-weight: 800;
        background: rgba(16, 185, 129, 0.15); color: #059669;
      }
      .smyk1180-modal-ov {
        position: fixed; inset: 0; z-index: 10085; background: rgba(15, 23, 42, 0.62);
        backdrop-filter: blur(4px); overflow: auto; padding: 14px;
      }
      .smyk1180-dpdp {
        display: flex; align-items: flex-start; gap: 10px; padding: 11px 12px;
        border-radius: 12px; background: var(--v1180-elev); border: 1px solid var(--v1180-bdr);
        font-size: 12.2px; color: var(--v1180-muted); cursor: pointer; margin: 10px 0;
      }
      .smyk1180-dpdp input { width: 20px; height: 20px; margin-top: 2px; flex-shrink: 0; accent-color: #6D5DFB; }
      .smyk1180-badge-row { display: flex; flex-wrap: wrap; gap: 7px; margin: 10px 0; }
      .smyk1180-badge-chip { display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; border-radius: 999px; font-size: 11.5px; font-weight: 800; border: 1px solid var(--v1180-bdr); background: var(--v1180-elev); color: var(--v1180-muted); }
      .smyk1180-badge-chip.earned { background: rgba(16,185,129,0.14); border-color: rgba(16,185,129,0.38); color: #047857; }
      .smyk1180-vault-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 8px; margin-top: 10px; }
      .smyk1180-vault-link { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 9px 12px; border-radius: 12px; border: 1px solid var(--v1180-bdr); background: var(--v1180-elev); color: var(--v1180-ink); text-decoration: none; font-size: 12.5px; font-weight: 800; }
      .smyk1180-vault-link:hover { border-color: #6D5DFB; color: #6D5DFB; }
      @media (max-width: 520px) {
        .smyk1180-shell { padding: 12px; margin: 8px auto; border-radius: 14px; }
        .smyk1180-grid { grid-template-columns: 1fr; }
        .smyk1180-nav { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 4px; -webkit-overflow-scrolling: touch; }
        .smyk1180-nav .smyk1180-btn { white-space: nowrap; flex-shrink: 0; }
      }
    `;
    (document.head || document.documentElement).appendChild(st);
  }

  function cycleThemeV1180() {
    const order = ['day', 'night', 'eyecare'];
    const cur = STATE_V1180.theme || 'day';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    STATE_V1180.theme = next;
    try { localStorage.setItem('smyk_theme_mode', next); } catch (_e) {}
    if (document.documentElement) document.documentElement.setAttribute('data-theme-mode', next);
    renderIntoHost();
  }

  async function verifyAlumniV1180() {
    const eEl = document.getElementById('smyk1180EnrolIn');
    const cEl = document.getElementById('smyk1180CertIn');
    const stEl = document.getElementById('smyk1180VerifyMsg');
    const eId = (eEl && eEl.value || '').trim();
    const cUid = (cEl && cEl.value || '').trim();
    if (!eId && !cUid) {
      if (stEl) stEl.textContent = 'Enter your Samyak Student Enrolment ID (e.g. 2604-21674) or Certificate UID.';
      return;
    }
    if (stEl) stEl.textContent = '⏳ Verifying Samyak Certificate & Student ID...';
    try {
      const r = await fetch(`/api/v1180/alumni/verify?enrolment_id=${encodeURIComponent(eId)}&cert_uid=${encodeURIComponent(cUid)}`);
      const j = await r.json();
      if (!r.ok || !j.ok) {
        if (stEl) stEl.textContent = '⚠️ ' + ((j && j.error) || 'Could not verify ID.');
        return;
      }
      STATE_V1180.profile = j.profile;
      STATE_V1180.careerHealth = j.career_health;
      await Promise.all([loadDrivesV1180(), loadTrackerV1180()]);
      renderIntoHost();
    } catch (err) {
      if (stEl) stEl.textContent = '⚠️ ' + err.message;
    }
  }

  async function loadDrivesV1180() {
    const scope = (STATE_V1180.profile && STATE_V1180.profile.ownership_scope) || 'BRAND_OWNED';
    try {
      const r = await fetch(`/api/v1180/alumni/drives?ownership_scope=${encodeURIComponent(scope)}`);
      const j = await r.json();
      if (j && j.ok) STATE_V1180.drives = j.drives || [];
    } catch (_e) {}
  }

  async function loadTrackerV1180() {
    const eId = (STATE_V1180.profile && STATE_V1180.profile.enrolment_id) || '';
    if (!eId) return;
    try {
      const r = await fetch(`/api/v1180/alumni/tracker?enrolment_id=${encodeURIComponent(eId)}`);
      const j = await r.json();
      if (j && j.ok) STATE_V1180.tracker = j.applications || [];
    } catch (_e) {}
  }

  async function applyDriveV1180(driveId) {
    const msgEl = document.getElementById('smyk1180DriveMsg');
    if (!STATE_V1180.profile) {
      if (msgEl) msgEl.textContent = '🔒 Please verify your Samyak Student ID / Certificate above first.';
      return;
    }
    if (!STATE_V1180.dpdpConsent) {
      if (msgEl) msgEl.textContent = '🔒 Please tick the DPDP Employer Profile Sharing Consent box first.';
      return;
    }
    try {
      const r = await fetch('/api/v1180/alumni/drives/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drive_id: driveId,
          enrolment_id: STATE_V1180.profile.enrolment_id,
          cert_uid: STATE_V1180.profile.cert_uid,
          dpdp_consent: true
        })
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        if (msgEl) msgEl.textContent = '⚠️ ' + ((j && j.error) || 'Could not submit application.');
        return;
      }
      await loadTrackerV1180();
      STATE_V1180.activeSection = 'TRACKER';
      renderIntoHost();
    } catch (err) {
      if (msgEl) msgEl.textContent = '⚠️ ' + err.message;
    }
  }

  async function runMockInterviewV1180(withAnswer) {
    const modeEl = document.getElementById('smyk1180MockMode');
    const ansEl = document.getElementById('smyk1180MockAns');
    const course = (STATE_V1180.profile && STATE_V1180.profile.course_completed) || 'Full Stack Web Development';
    const r = await fetch('/api/v1180/alumni/buddy/mock-interview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enrolment_id: (STATE_V1180.profile && STATE_V1180.profile.enrolment_id) || '',
        course_completed: course,
        interview_mode: (modeEl && modeEl.value) || 'MIXED',
        question_index: STATE_V1180.mockQuestionIdx,
        candidate_answer: withAnswer ? ((ansEl && ansEl.value) || '') : ''
      })
    });
    const j = await r.json();
    if (j && j.ok) {
      STATE_V1180.mockSession = j.mock;
      if (withAnswer) STATE_V1180.mockQuestionIdx = (STATE_V1180.mockQuestionIdx + 1) % (j.mock.questions.length || 1);
      renderIntoHost();
    }
  }

  async function runResumeCoachV1180() {
    const expEl = document.getElementById('smyk1180ExpIn');
    const roleEl = document.getElementById('smyk1180TargetRoleIn');
    const p = STATE_V1180.profile || {};
    const r = await fetch('/api/v1180/alumni/buddy/ats-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enrolment_id: p.enrolment_id || '',
        student_name: p.student_name || 'Samyak Alumnus',
        course_completed: p.course_completed || 'Full Stack Web Development',
        cert_uid: p.cert_uid || 'VERIFIED',
        verify_url: p.verify_url || '',
        raw_experience: (expEl && expEl.value) || '',
        target_role: (roleEl && roleEl.value) || ''
      })
    });
    const j = await r.json();
    if (j && j.ok) {
      STATE_V1180.resumeCoach = j.coach || j.ats;
      renderIntoHost();
    }
  }

  async function submitSpotlightV1180() {
    const kind = (document.getElementById('smyk1180SpotKind') || {}).value || 'SPOTLIGHT';
    const head = (document.getElementById('smyk1180SpotHead') || {}).value || '';
    const story = (document.getElementById('smyk1180SpotBody') || {}).value || '';
    const msg = document.getElementById('smyk1180SpotMsg');
    if (!STATE_V1180.dpdpConsent) {
      if (msg) msg.textContent = '🔒 Please tick the DPDP Consent checkbox above before submitting.';
      return;
    }
    const r = await fetch('/api/v1180/alumni/spotlight-referral', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enrolment_id: (STATE_V1180.profile && STATE_V1180.profile.enrolment_id) || '',
        branch_code: (STATE_V1180.profile && STATE_V1180.profile.branch_code) || 'RJ - Jaipur - Gopalpura',
        kind,
        headline: head,
        story_or_referee: story,
        dpdp_consent: true
      })
    });
    const j = await r.json();
    if (msg) msg.textContent = (r.ok && j.ok) ? `✅ Submitted (${j.submission.submission_id}) for review! Helpline: 9.105.106.105` : ('⚠️ ' + (j.error || 'Error'));
  }

  let voiceRecV1180 = null;
  let isUserRecordingV1180 = false;
  let userStoppedV1180 = false;
  let voiceRestartTimerV1180 = null;
  let voiceCommittedV1180 = '';
  let voiceSessionFinalV1180 = '';

  function stopVoiceMicV1180() {
    userStoppedV1180 = true;
    isUserRecordingV1180 = false;
    if (voiceRestartTimerV1180) { clearTimeout(voiceRestartTimerV1180); voiceRestartTimerV1180 = null; }
    if (voiceSessionFinalV1180) {
      voiceCommittedV1180 = [voiceCommittedV1180, voiceSessionFinalV1180].filter(Boolean).join(' ').trim();
      voiceSessionFinalV1180 = '';
    }
    const r = voiceRecV1180;
    voiceRecV1180 = null;
    if (r) { try { r.onresult = null; r.onerror = null; r.onend = null; r.stop(); } catch (_e) {} }
  }

  function startVoiceMicSessionV1180() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const ansEl = document.getElementById('smyk1180MockAns');
    if (!SR || !isUserRecordingV1180 || userStoppedV1180 || !ansEl || !ansEl.isConnected) {
      stopVoiceMicV1180();
      return;
    }
    const rec = new SR();
    voiceRecV1180 = rec;
    voiceSessionFinalV1180 = '';
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      if (voiceRecV1180 !== rec || !isUserRecordingV1180 || userStoppedV1180) return;
      let sf = '';
      let si = '';
      for (let i = 0; i < (ev.results || []).length; i++) {
        const res = ev.results[i];
        const piece = String((res && res[0] && res[0].transcript) || '').trim();
        if (!piece) continue;
        if (res.isFinal) sf = sf ? (sf + ' ' + piece) : piece;
        else si = si ? (si + ' ' + piece) : piece;
      }
      voiceSessionFinalV1180 = sf;
      const liveAns = document.getElementById('smyk1180MockAns');
      const combined = [voiceCommittedV1180, sf, si].filter(Boolean).join(' ').trim();
      if (liveAns && combined) liveAns.value = combined;
    };
    rec.onerror = (ev) => {
      if (voiceRecV1180 !== rec) return;
      const code = String((ev && ev.error) || '').toLowerCase();
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
        stopVoiceMicV1180();
        return;
      }
      if (voiceSessionFinalV1180) {
        voiceCommittedV1180 = [voiceCommittedV1180, voiceSessionFinalV1180].filter(Boolean).join(' ').trim();
        voiceSessionFinalV1180 = '';
      }
      voiceRecV1180 = null;
      if (isUserRecordingV1180 && !userStoppedV1180 && !voiceRestartTimerV1180) {
        voiceRestartTimerV1180 = setTimeout(() => { voiceRestartTimerV1180 = null; startVoiceMicSessionV1180(); }, 150);
      }
    };
    rec.onend = () => {
      if (voiceRecV1180 && voiceRecV1180 !== rec) return;
      if (voiceSessionFinalV1180) {
        voiceCommittedV1180 = [voiceCommittedV1180, voiceSessionFinalV1180].filter(Boolean).join(' ').trim();
        voiceSessionFinalV1180 = '';
      }
      const liveAns = document.getElementById('smyk1180MockAns');
      if (liveAns && voiceCommittedV1180) liveAns.value = voiceCommittedV1180;
      voiceRecV1180 = null;
      if (isUserRecordingV1180 && !userStoppedV1180 && liveAns && liveAns.isConnected) {
        if (!voiceRestartTimerV1180) {
          voiceRestartTimerV1180 = setTimeout(() => { voiceRestartTimerV1180 = null; startVoiceMicSessionV1180(); }, 150);
        }
        return;
      }
      stopVoiceMicV1180();
    };
    try { rec.start(); } catch (_e) { stopVoiceMicV1180(); }
  }

  function startVoiceMicV1180() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const ansEl = document.getElementById('smyk1180MockAns');
    if (!SR) {
      if (ansEl) ansEl.placeholder = 'Voice recognition unavailable in this browser — type your answer here.';
      return;
    }
    if (isUserRecordingV1180) {
      stopVoiceMicV1180();
      return;
    }
    userStoppedV1180 = false;
    isUserRecordingV1180 = true;
    voiceCommittedV1180 = String((ansEl && ansEl.value) || '').trim();
    voiceSessionFinalV1180 = '';
    startVoiceMicSessionV1180();
  }

  function renderIntoHost() {
    ensureStylesV1180();
    const host = document.getElementById('smyk1180AlumniHubHost');
    if (!host) return;
    const p = STATE_V1180.profile;
    const ch = STATE_V1180.careerHealth;
    const themeLbl = STATE_V1180.theme === 'night' ? '🌙 Night' : (STATE_V1180.theme === 'eyecare' ? '👁️ Eye-Care' : '☀️ Day');
    const sec = STATE_V1180.activeSection;

    let bodyHtml = '';
    if (sec === 'HEALTH') {
      const score = (ch && ch.score) || 0;
      const badges = (ch && Array.isArray(ch.badges)) ? ch.badges : [];
      const vault = (ch && Array.isArray(ch.study_vault_links)) ? ch.study_vault_links : [];
      bodyHtml = `
        <div class="smyk1180-card" data-v1180-career-health="1">
          <div style="font-size:15px;font-weight:900;margin-bottom:8px;">🩺 Career Health Score &amp; Milestone Badges</div>
          ${ch ? `
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:10px;">
              <div style="font-size:34px;font-weight:900;color:#6D5DFB;font-variant-numeric:tabular-nums;">${score}<span style="font-size:14px;color:var(--v1180-muted);">/100</span></div>
              <div style="flex:1;min-width:190px;">
                <span class="smyk1180-pill">${esc(ch.readiness_band)}</span>
                <div style="height:8px;border-radius:999px;background:var(--v1180-elev);overflow:hidden;margin:6px 0;"><div style="height:100%;width:${Math.min(100, Math.max(0, score))}%;background:linear-gradient(90deg,#6D5DFB,#10B981);border-radius:999px;"></div></div>
                <div style="font-size:12px;color:var(--v1180-muted);">${esc(ch.advisory_note)}</div>
              </div>
            </div>
            ${badges.length ? `
              <div style="font-size:12px;font-weight:800;margin-top:6px;">🏆 PRP · Mock · AI-Ready Badges:</div>
              <div class="smyk1180-badge-row" data-v1180-badges="1">
                ${badges.map((b) => `<span class="smyk1180-badge-chip ${b.earned ? 'earned' : ''}" title="${esc(b.criteria)}">${esc(b.icon)} ${esc(b.label)} ${b.earned ? '✓' : ''}</span>`).join('')}
              </div>
            ` : ''}
            <div class="smyk1180-grid">
              ${(ch.pillars || []).map((pl) => `<div class="smyk1180-card" style="margin:0;background:var(--v1180-elev);"><div style="font-size:12px;font-weight:800;">${esc(pl.label)}</div><div style="font-size:18px;font-weight:900;color:#10B981;margin-top:4px;font-variant-numeric:tabular-nums;">${pl.score} / ${pl.max}</div></div>`).join('')}
            </div>
            <div style="margin-top:10px;font-size:12.5px;"><strong>Next Career Steps:</strong><ul style="margin:6px 0 0 18px;">${(ch.next_steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>
            ${vault.length ? `
              <div style="margin-top:14px;" data-v1180-study-vault="1">
                <div style="font-size:13px;font-weight:900;">📚 Study Vault Quick Links</div>
                <div class="smyk1180-vault-grid">
                  ${vault.map((v) => `<a class="smyk1180-vault-link" href="${esc(v.url)}" target="_blank" rel="noopener"><span>${esc(v.icon)}</span><span>${esc(v.label)} ↗</span></a>`).join('')}
                </div>
              </div>
            ` : ''}
            <div style="margin-top:12px;">
              <button type="button" class="smyk1180-btn primary" style="width:100%;" onclick="window.__smyk1180Tab('BUDDY')">✨ Run Grounded AI Resume &amp; ATS Check →</button>
            </div>
          ` : `<div style="font-size:13px;color:var(--v1180-muted);">Verify your Samyak Student ID or Certificate above to calculate your deterministic Career Health Score (0–100), unlock PRP/Mock/AI-Ready Badges, Study Vault links &amp; 1-Tap Placement Drives.</div>`}
        </div>
      `;
    } else if (sec === 'DRIVES') {
      bodyHtml = `
        <div class="smyk1180-card">
          <div style="font-size:15px;font-weight:900;margin-bottom:6px;">🚀 1-Tap Samyak Placement Drives</div>
          <label class="smyk1180-dpdp">
            <input type="checkbox" ${STATE_V1180.dpdpConsent ? 'checked' : ''} onchange="window.__smyk1180ToggleDpdp(this.checked)" />
            <span><strong>DPDP Explicit Consent:</strong> I consent to share my verified Samyak Certificate, completed course track, and career profile with the recruiting employer for placement assistance.</span>
          </label>
          <div id="smyk1180DriveMsg" style="font-size:12.5px;font-weight:700;color:#D97706;margin-bottom:8px;"></div>
          <div class="smyk1180-grid">
            ${(STATE_V1180.drives || []).map(d => `
              <div class="smyk1180-card" style="margin:0;background:var(--v1180-elev);display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
                <div>
                  <span class="smyk1180-pill">${esc(d.drive_date)} · ${esc(d.city)}</span>
                  <div style="font-size:15px;font-weight:900;margin-top:6px;">${esc(d.role_title)}</div>
                  <div style="font-size:12.5px;color:var(--v1180-muted);margin-top:2px;">${esc(d.company_name)} · ${esc(d.mode)}</div>
                </div>
                <button type="button" class="smyk1180-btn primary" onclick="window.__smyk1180ApplyDrive('${esc(d.drive_id)}')">⚡ 1-Tap Register</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (sec === 'BUDDY') {
      const m = STATE_V1180.mockSession;
      const rc = STATE_V1180.resumeCoach;
      bodyHtml = `
        <div class="smyk1180-grid">
          <div class="smyk1180-card" style="margin:0;">
            <div style="font-size:15px;font-weight:900;margin-bottom:8px;">🎙️ AI Virtual Mock Interviewer (Technical &amp; HR)</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <select id="smyk1180MockMode" class="smyk1180-select" style="flex:1;min-width:140px;">
                <option value="MIXED">Mixed (Tech + HR)</option>
                <option value="TECHNICAL">Technical Deep-Dive</option>
                <option value="HR">HR &amp; Behavioral</option>
              </select>
              <button type="button" class="smyk1180-btn primary" onclick="window.__smyk1180RunMock(false)">▶ Start Mock Q</button>
              <button type="button" class="smyk1180-btn" onclick="window.__smyk1180VoiceMic()">🎤 Speak Answer</button>
            </div>
            ${m ? `
              <div style="padding:11px;border-radius:12px;background:var(--v1180-elev);margin-bottom:10px;">
                <div style="font-size:11px;font-weight:800;color:#6D5DFB;">${esc(m.track_label)} · Q${m.current_question_index + 1}</div>
                <div style="font-size:14px;font-weight:800;margin-top:4px;">${esc(m.current_question)}</div>
              </div>
              <textarea id="smyk1180MockAns" class="smyk1180-textarea" rows="3" placeholder="Speak with mic or type your structured STAR answer..."></textarea>
              <button type="button" class="smyk1180-btn emerald" style="margin-top:8px;width:100%;" onclick="window.__smyk1180RunMock(true)">✨ Evaluate My Answer &amp; Next Question</button>
              ${m.evaluation ? `<div style="margin-top:10px;padding:10px;border-radius:12px;background:rgba(16,185,129,0.12);font-size:12.5px;"><strong>Score: ${m.evaluation.score_pct}/100</strong><div style="margin-top:4px;">💡 ${esc(m.evaluation.coach_tip)}</div></div>` : ''}
            ` : `<div style="font-size:12.5px;color:var(--v1180-muted);">Tap <strong>Start Mock Q</strong> for course-aligned technical &amp; HR interview coaching.</div>`}
          </div>
          <div class="smyk1180-card" style="margin:0;" data-v1180-ats-coach="1">
            <div style="font-size:15px;font-weight:900;margin-bottom:6px;">📄 Grounded AI Resume &amp; ATS Check + LinkedIn Optimizer</div>
            <div style="font-size:11.5px;color:var(--v1180-muted);margin-bottom:8px;">Strictly grounded in your actual Samyak completed course &amp; projects — zero fabricated credentials.</div>
            <input id="smyk1180TargetRoleIn" class="smyk1180-input" style="margin-bottom:8px;" placeholder="Target Role (e.g. Junior Python / React / Accounts Executive)" />
            <textarea id="smyk1180ExpIn" class="smyk1180-textarea" rows="3" placeholder="Paste your resume summary or describe your actual Samyak capstone projects..."></textarea>
            <button type="button" class="smyk1180-btn primary" style="margin-top:8px;width:100%;" onclick="window.__smyk1180ResumeCoach()">✨ Run AI ATS Check &amp; LinkedIn Optimizer</button>
            ${rc ? `
              <div style="margin-top:10px;font-size:12.5px;" data-v1180-ats-result="1">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                  <strong style="font-size:14px;color:#6D5DFB;">ATS Score: ${rc.ats_score_0_100 || 0}/100</strong>
                  <span class="smyk1180-pill">🛡️ Grounded: ${esc(rc.grounded_course || rc.track_label)}</span>
                </div>
                <div style="padding:9px;border-radius:10px;background:var(--v1180-elev);margin-bottom:6px;">
                  <div><strong>LinkedIn Headline:</strong> ${esc(rc.linkedin_headline)}</div>
                  ${rc.linkedin_about ? `<div style="margin-top:5px;"><strong>LinkedIn About:</strong> ${esc(rc.linkedin_about)}</div>` : ''}
                  <button type="button" class="smyk1180-btn" style="min-height:36px;margin-top:6px;font-size:11.5px;" onclick="navigator.clipboard&&navigator.clipboard.writeText(${JSON.stringify((rc.linkedin_headline || '') + '\\n\\n' + (rc.linkedin_about || ''))})">📋 Copy LinkedIn Headline &amp; About</button>
                </div>
                <ul style="margin:6px 0 6px 18px;">${(rc.polished_resume_bullets || []).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
                ${(rc.missing_keywords && rc.missing_keywords.length) ? `<div style="font-size:11.8px;color:#D97706;margin-bottom:6px;"><strong>Add honest evidence for:</strong> ${esc(rc.missing_keywords.join(', '))}</div>` : ''}
                <a class="smyk1180-btn emerald" style="text-decoration:none;width:100%;box-sizing:border-box;" href="${esc(rc.verify_certificate_link)}" target="_blank" rel="noopener">🏅 1-Tap Verified Certificate Link ↗</a>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    } else if (sec === 'TRACKER') {
      bodyHtml = `
        <div class="smyk1180-card">
          <div style="font-size:15px;font-weight:900;margin-bottom:8px;">📋 Live Interview &amp; Shortlist Tracker</div>
          ${(STATE_V1180.tracker && STATE_V1180.tracker.length) ? STATE_V1180.tracker.map(a => `
            <div class="smyk1180-card" style="background:var(--v1180-elev);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div>
                <div style="font-weight:900;">${esc(a.role_title)} — ${esc(a.company_name)}</div>
                <div style="font-size:12px;color:var(--v1180-muted);">App ID: ${esc(a.app_id)} · ${esc(a.interview_slot)}</div>
              </div>
              <span class="smyk1180-pill">${esc(a.stage)}</span>
            </div>
          `).join('') : `<div style="font-size:13px;color:var(--v1180-muted);">No drive applications yet. Register with 1-tap DPDP consent in the Placement Drives tab!</div>`}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="smyk1180-card">
          <div style="font-size:15px;font-weight:900;margin-bottom:8px;">🌟 Alumni Spotlight &amp; Peer Career Referral</div>
          <label class="smyk1180-dpdp">
            <input type="checkbox" ${STATE_V1180.dpdpConsent ? 'checked' : ''} onchange="window.__smyk1180ToggleDpdp(this.checked)" />
            <span><strong>DPDP Consent:</strong> I consent to Samyak reviewing and showcasing my milestone or contacting my referred friend for Expert Career Counselling (9.105.106.105).</span>
          </label>
          <div class="smyk1180-grid" style="margin-bottom:8px;">
            <select id="smyk1180SpotKind" class="smyk1180-select"><option value="SPOTLIGHT">🌟 Alumni Spotlight Story</option><option value="REFERRAL">🤝 Refer a Friend (Expert Career Counselling)</option></select>
            <input id="smyk1180SpotHead" class="smyk1180-input" placeholder="Headline (e.g., Joined as React Developer in Jaipur)" />
          </div>
          <textarea id="smyk1180SpotBody" class="smyk1180-textarea" rows="3" placeholder="Share your learning journey or friend's course interest..."></textarea>
          <button type="button" class="smyk1180-btn primary" style="margin-top:8px;" onclick="window.__smyk1180SubmitSpotlight()">🚀 Submit Spotlight / Referral</button>
          <div id="smyk1180SpotMsg" style="font-size:12.5px;font-weight:700;margin-top:6px;"></div>
        </div>
      `;
    }

    host.innerHTML = `
      <div class="smyk1180-shell" data-v1180-theme="${esc(STATE_V1180.theme)}" data-v1180-mobile-first="1">
        <div class="smyk1180-hdr">
          <div>
            <div style="font-size:11px;font-weight:800;color:#6D5DFB;text-transform:uppercase;">jobs.samyakinfotech.com · Samyak Alumni &amp; Placements v11.8.0</div>
            <h2 style="margin:2px 0 0;font-size:19px;font-weight:900;">🎓 Alumni Career Buddy, Health Check &amp; Placement Drives</h2>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="smyk1180-btn" onclick="window.__smyk1180CycleTheme()">${themeLbl}</button>
            ${host.getAttribute('data-modal') === '1' ? `<button type="button" class="smyk1180-btn" onclick="document.getElementById('smyk1180ModalOv').remove()">✕ Close</button>` : ''}
          </div>
        </div>

        <div class="smyk1180-card">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input id="smyk1180EnrolIn" class="smyk1180-input" style="flex:1;min-width:170px;" placeholder="Samyak Student ID (e.g. 2604-21674)" value="${esc((p && p.enrolment_id) || '')}" />
            <input id="smyk1180CertIn" class="smyk1180-input" style="flex:1;min-width:170px;" placeholder="Or Certificate UID (optional)" value="${esc((p && p.cert_uid) || '')}" />
            <button type="button" class="smyk1180-btn emerald" onclick="window.__smyk1180Verify()">✓ Verify Student / Cert</button>
          </div>
          <div id="smyk1180VerifyMsg" style="font-size:12px;color:var(--v1180-muted);margin-top:6px;">
            ${p ? `✅ Verified: <strong>${esc(p.student_name)}</strong> · ${esc(p.course_completed)} · ${esc(p.branch_code)} · <a href="${esc(p.verify_url)}" target="_blank" style="color:#6D5DFB;font-weight:800;">Verify Cert ↗</a>` : 'Link your verified Samyak Certificate or Student ID for personalized AI Mock Interviews & 1-Tap Placement Drives.'}
          </div>
        </div>

        <div class="smyk1180-nav">
          <button type="button" class="smyk1180-btn ${sec === 'HEALTH' ? 'primary' : ''}" onclick="window.__smyk1180Tab('HEALTH')">🩺 Career Health</button>
          <button type="button" class="smyk1180-btn ${sec === 'DRIVES' ? 'primary' : ''}" onclick="window.__smyk1180Tab('DRIVES')">🚀 Placement Drives (${STATE_V1180.drives.length})</button>
          <button type="button" class="smyk1180-btn ${sec === 'BUDDY' ? 'primary' : ''}" onclick="window.__smyk1180Tab('BUDDY')">🎙️ AI Career Buddy</button>
          <button type="button" class="smyk1180-btn ${sec === 'TRACKER' ? 'primary' : ''}" onclick="window.__smyk1180Tab('TRACKER')">📋 Tracker (${STATE_V1180.tracker.length})</button>
          <button type="button" class="smyk1180-btn ${sec === 'SPOTLIGHT' ? 'primary' : ''}" onclick="window.__smyk1180Tab('SPOTLIGHT')">🌟 Spotlight &amp; Refer</button>
        </div>

        ${bodyHtml}
      </div>
    `;
  }

  window.__smyk1180CycleTheme = cycleThemeV1180;
  window.__smyk1180Verify = verifyAlumniV1180;
  window.__smyk1180ToggleDpdp = (v) => { STATE_V1180.dpdpConsent = Boolean(v); };
  window.__smyk1180ApplyDrive = applyDriveV1180;
  window.__smyk1180RunMock = runMockInterviewV1180;
  window.__smyk1180VoiceMic = startVoiceMicV1180;
  window.__smyk1180ResumeCoach = runResumeCoachV1180;
  window.__smyk1180SubmitSpotlight = submitSpotlightV1180;
  window.__smyk1180Tab = (t) => { STATE_V1180.activeSection = t; renderIntoHost(); };

  window.openAlumniPlacementsHubV1180 = async function () {
    ensureStylesV1180();
    let ov = document.getElementById('smyk1180ModalOv');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk1180ModalOv';
      ov.className = 'smyk1180-modal-ov';
      ov.onclick = (e) => { if (e.target === ov) ov.remove(); };
      ov.innerHTML = '<div id="smyk1180AlumniHubHost" data-modal="1"></div>';
      document.body.appendChild(ov);
    }
    await loadDrivesV1180();
    renderIntoHost();
  };

  // Auto-mount inline on jobs.samyakinfotech.com (/jobs, /placements, /alumni)
  function autoMountOnJobsDomain() {
    const p = (window.location && window.location.pathname) || '';
    const h = (window.location && window.location.hostname) || '';
    if (/jobs\.|placements\./i.test(h) || /^\/(jobs|placements|alumni|careers)/i.test(p)) {
      let host = document.getElementById('smyk1180AlumniHubHost');
      if (!host && document.body) {
        host = document.createElement('div');
        host.id = 'smyk1180AlumniHubHost';
        const anchor = document.getElementById('smyk1050CareerOsMount') || document.querySelector('main') || document.body;
        anchor.prepend(host);
      }
      loadDrivesV1180().then(renderIntoHost);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMountOnJobsDomain);
  else setTimeout(autoMountOnJobsDomain, 250);
})();
