/**
 * ============================================================================
 * SAMYAK ONE PORTAL v9.7.0 — UNIFIED FRONTEND MASTER BUNDLE
 * ----------------------------------------------------------------------------
 * 1. Stylized 3D Soft-Plushie MUSE (Meta) — Warm Studio-Lit 3D Plushie +
 *    Floating Glowing 3D Calendar, Hop Left->Right + Calendar Tap + Thumbs-Up,
 *    Playful WebAudio Pop & Upbeat Acoustic Chime (via SamyakAudioBusV950),
 *    Natural Hinglish Voice AI Replies, Task Reminders / To-Do, & Joy Studio!
 * 2. Separate Inline Meritto-Style `New Lead / Walk-In Enquiry` Bar & Modal
 *    with Student Gmail ID (`Students R45`) + `+ Lead` Quick-Add FAB (`R48`).
 * 3. Role Updater Modal Upgrade (`23:40 IST`): Modules Multi-Select +
 *    Multi-Select Branch Groups (`Brand Owned`, `Arpita's`, `Partner Branches`
 *    = All - Brand Owned - Arpita's) + Individual Multi-Select Branches.
 * 4. Visible Interactive Frontend Views for All Previously Backend-Only
 *    "Deployed" v9.5.0 Items (`HO Settlements`, `Batches`, `Pictorial Journeys`,
 *    `Self-Branch Physical Assets 4,387`, `Partner Google Meet`, `36-Scenario
 *    Voice AI Master Q&A & FAQ Trainer`).
 * 5. Branch-Count Visibility Mask (`Students R49`: visible ONLY to CMD,
 *    Sub-Admins, and Dev, Rakesh, Mahip).
 * ============================================================================
 */
(function () {
  'use strict';
  if (window.__SAMYAK_V970_UNIFIED_ACTIVE) return;
  window.__SAMYAK_V970_UNIFIED_ACTIVE = true;
  window.__SMYK970_BOOT_TS = window.__SMYK970_BOOT_TS || Date.now();

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getViewer970() {
    const st = window.STATE || {};
    return (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
  }

  function getAuthHeaders970() {
    const st = window.STATE || {};
    const eff = st.previewEmail || st.realEmail || st.email || '';
    const real = st.realEmail || st.email || '';
    return {
      'Content-Type': 'application/json',
      'x-samyak-user': eff,
      'x-samyak-real-user': real,
      'x-samyak-session-token': st.sessionToken || ''
    };
  }

  async function apiGet970(url) {
    const st = window.STATE || {};
    const eff = st.previewEmail || st.realEmail || st.email || '';
    const real = st.realEmail || st.email || '';
    const sep = url.includes('?') ? '&' : '?';
    const full = `${url}${sep}email=${encodeURIComponent(eff)}&realEmail=${encodeURIComponent(real)}&viewAsRole=${encodeURIComponent(st.viewAsRole || '')}`;
    const r = await fetch(full, { headers: getAuthHeaders970() });
    return r.json();
  }

  async function apiPost970(url, body) {
    const st = window.STATE || {};
    const eff = st.previewEmail || st.realEmail || st.email || '';
    const real = st.realEmail || st.email || '';
    const payload = Object.assign({ email: eff, realEmail: real, viewAsRole: st.viewAsRole || '' }, body || {});
    const r = await fetch(url, {
      method: 'POST',
      headers: getAuthHeaders970(),
      body: JSON.stringify(payload)
    });
    return r.json();
  }

  function notify970(msg) {
    if (typeof window.toast === 'function') return window.toast(msg);
    let t = document.getElementById('smyk970Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'smyk970Toast';
      t.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:100200;background:#0f172a;color:#fff;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:800;box-shadow:0 12px 28px rgba(15,23,42,0.28);';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(t.__tm);
    t.__tm = setTimeout(() => { t.style.display = 'none'; }, 3500);
  }

  // ==========================================================================
  // 1. STYLIZED 3D SOFT-PLUSHIE MUSE (META) — CHOREOGRAPHY, SOUND & HINGLISH AI
  // ==========================================================================
  const MUSE_STATE = {
    open: false,
    tab: 'ASK', // ASK | TODOS | JOY
    soundMuted: localStorage.getItem('smyk970_muse_sound_muted') === '1',
    chatLog: [
      {
        who: 'BUDDY',
        text: 'Namaste! Main Buddy hoon — aapka joyful Hinglish companion! Course, 6-digit PIN nearest branch, task reminder, ya kisi bhi portal kaam mein help chahiye toh bas pooch lijiye! 👍'
      }
    ],
    todos: []
  };

  // Playful Pop Sound Effect + Gentle Upbeat Acoustic Guitar Pluck Chime (Non-disturbing WebAudio!)
  function playMusePopAndUpbeatAcousticChimeV970() {
    if (MUSE_STATE.soundMuted) return;
    try {
      if (window.SamyakAudioBusV950 && typeof window.SamyakAudioBusV950.stopAll === 'function') {
        window.SamyakAudioBusV950.stopAll();
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = window.__smyk970MuseAudioCtx || (window.__smyk970MuseAudioCtx = new AC());
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const now = ctx.currentTime;

      // 1) Playful Soft Bubble Pop at calendar tap (+0.48s)
      const popOsc = ctx.createOscillator();
      const popGain = ctx.createGain();
      popOsc.type = 'sine';
      popOsc.frequency.setValueAtTime(340, now + 0.45);
      popOsc.frequency.exponentialRampToValueAtTime(780, now + 0.53);
      popGain.gain.setValueAtTime(0.001, now + 0.45);
      popGain.gain.linearRampToValueAtTime(0.11, now + 0.47);
      popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
      popOsc.connect(popGain);
      popGain.connect(ctx.destination);
      popOsc.start(now + 0.45);
      popOsc.stop(now + 0.57);

      // 2) Warm Upbeat Acoustic Strum Arpeggio (C5 - E5 - G5 - C6 soft warm triangle harmonics)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const t0 = now + 0.08 + idx * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.055, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      });
    } catch (_eAu) {}
  }

  window.playMuse3dHopCalendarThumbsUpV970 = function (withSound) {
    const dock = document.getElementById('smyk970Muse3dDock');
    if (!dock) return;
    dock.classList.remove('smyk970-hopping');
    void dock.offsetWidth;
    dock.classList.add('smyk970-hopping');
    if (withSound) playMusePopAndUpbeatAcousticChimeV970();
    clearTimeout(dock.__hopTm);
    dock.__hopTm = setTimeout(() => dock.classList.remove('smyk970-hopping'), 1650);
  };

  window.speakMuseHinglishVoiceV970 = async function (text) {
    if (!text) return;
    try {
      if (window.SamyakAudioBusV950 && typeof window.SamyakAudioBusV950.stopAll === 'function') {
        window.SamyakAudioBusV950.stopAll();
      }
      const r = await apiPost970('/api/v51/voice/synthesize', {
        text: String(text).replace(/[✨👍🎉🌿📅]/g, ''),
        lang: 'HI',
        voicePersona: 'PRIYA_WARM'
      });
      if (r && r.audioBase64) {
        const bin = atob(r.audioBase64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], { type: r.mimeType || 'audio/mpeg' }));
        if (window.SamyakAudioBusV950 && typeof window.SamyakAudioBusV950.playUrl === 'function') {
          window.SamyakAudioBusV950.playUrl(url);
        } else {
          const au = new Audio(url);
          window.__smyk970ActiveMuseAudio = au;
          au.play().catch(() => {});
        }
        return;
      }
    } catch (_eTts) {}
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'hi-IN';
      u.rate = 1.03;
      window.speechSynthesis.speak(u);
    }
  };

  async function refreshMuseTodosV970() {
    try {
      const r = await apiGet970('/api/v970/muse/todos');
      if (r && Array.isArray(r.items)) {
        MUSE_STATE.todos = r.items;
        const openCnt = r.items.filter(x => !x.done).length;
        const b = document.getElementById('smyk970MuseTodoBadge');
        if (b) {
          b.textContent = String(openCnt);
          b.style.display = openCnt > 0 ? 'inline-flex' : 'none';
        }
      }
    } catch (_e) {}
  }

  function mountMuse3dDockAndQuickLeadFabV970() {
    // Remove all legacy Buddy / Muse launchers immediately (Shell v2 owns Kanha Stage exclusively)
    ['smyk900BuddyLauncher', 'smyk910MuseBuddyLauncher', 'smyk970Muse3dDock'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });

    // 1. Stylized 3D Plushie Muse Stage permanently unplugged when Shell v2 is active (zero Buddy · Lv widgets)
    if (!window.__SMYK_SHELL_V2_ACTIVE && false && !document.getElementById('smyk970Muse3dDock')) {
      const dock = document.createElement('div');
      dock.id = 'smyk970Muse3dDock';
      dock.title = 'Buddy — Joyful Hinglish Companion, Reminders & Well-Being';
      dock.innerHTML = `
        <div id="smyk970Muse3dStudioStage">
          <div class="smyk970-muse-shadow"></div>
          <img id="smyk970MusePlushImg" src="/portal-cdn/v260/muse-3d-plushie-v970.webp?v=9700" alt="Buddy" />
          <img id="smyk970MuseCalImg" src="/portal-cdn/v260/muse-3d-calendar-v970.webp?v=9700" alt="Reminders Calendar" />
          <div id="smyk970MuseCalTapBurst"></div>
          <span id="smyk970MuseTodoBadge" style="display:none;">0</span>
          <span class="smyk970-muse-pill-lbl">Buddy ✨</span>
        </div>
      `;
      dock.onclick = function () {
        window.playMuse3dHopCalendarThumbsUpV970(true);
        window.toggleMuse3dStudioPanelV970();
      };
      document.body.appendChild(dock);
      refreshMuseTodosV970();
      // Gentle silent hop greeting once after load (zero unprompted noise!)
      setTimeout(() => window.playMuse3dHopCalendarThumbsUpV970(false), 1100);
    }

    // 2. Mount Prominent `+` Quick-Add Lead Pill directly in Top Header / Nav beside Leads (`Students R48` — Zero Bottom-Right Overlap!)
    let plusBtn = document.getElementById('smyk970QuickLeadPlusBtn');
    const topNav = document.getElementById('smyk700TopNavBar');
    const leadsNavBtn = topNav && topNav.querySelector('[data-tab="LEADS"]');
    if (!plusBtn) {
      plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.id = 'smyk970QuickLeadPlusBtn';
      plusBtn.title = 'Quickly add a new Student Lead / Enquiry (with Gmail ID) from anywhere';
      plusBtn.innerHTML = `<span class="plus-circle">+</span><span>Lead</span>`;
      plusBtn.onclick = function (ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        window.openInlineNewLeadEnquiryV970(true);
      };
      if (leadsNavBtn && leadsNavBtn.parentNode) {
        leadsNavBtn.insertAdjacentElement('afterend', plusBtn);
      } else if (topNav) {
        topNav.appendChild(plusBtn);
      } else {
        document.body.appendChild(plusBtn);
      }
    } else if (topNav && plusBtn.parentNode === document.body) {
      if (leadsNavBtn && leadsNavBtn.parentNode) leadsNavBtn.insertAdjacentElement('afterend', plusBtn);
      else topNav.appendChild(plusBtn);
    }
    syncQuickLeadPlusVisibilityV970();
  }

  function syncQuickLeadPlusVisibilityV970() {
    const plusBtn = document.getElementById('smyk970QuickLeadPlusBtn');
    if (!plusBtn) return;
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    // Hide the floating `+ Lead` button once the user reaches the Leads area (`Students R48`) or if Muse panel is open!
    if (activeTab === 'LEADS' || MUSE_STATE.open) {
      plusBtn.style.display = 'none';
    } else {
      plusBtn.style.display = 'inline-flex';
    }
  }

  window.toggleMuse3dStudioPanelV970 = async function (forceTab) {
    if (forceTab) {
      MUSE_STATE.tab = forceTab;
      MUSE_STATE.open = true;
    } else {
      MUSE_STATE.open = !MUSE_STATE.open;
    }
    syncQuickLeadPlusVisibilityV970();
    const existing = document.getElementById('smyk970MusePanel');
    if (!MUSE_STATE.open) {
      if (existing) existing.remove();
      return;
    }
    await refreshMuseTodosV970();
    renderMuse3dStudioPanelV970();
  };

  function renderMuse3dStudioPanelV970() {
    let p = document.getElementById('smyk970MusePanel');
    if (!p) {
      p = document.createElement('div');
      p.id = 'smyk970MusePanel';
      document.body.appendChild(p);
    }
    const ymd = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    const autoMutedToday = localStorage.getItem('smyk970_energy_muted_ymd') === ymd;

    p.innerHTML = `
      <div style="padding:12px 14px;background:linear-gradient(135deg,#f0f9ff 0%,#fef3c7 100%);border-bottom:1px solid #bae6fd;display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <img src="/portal-cdn/v260/muse-3d-plushie-v970.webp?v=9700" alt="Buddy" style="width:44px;height:44px;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(15,23,42,0.16));" />
          <div>
            <div style="font-size:14.5px;font-weight:900;color:#0f172a;">Buddy — Joyful Hinglish Companion</div>
            <div style="font-size:11px;color:#0369a1;font-weight:700;">Joyful Help · Reminders &amp; To-Do · Well-Being</div>
          </div>
        </div>
        <div style="display:flex;gap:5px;align-items:center;">
          <button type="button" title="${MUSE_STATE.soundMuted ? 'Unmute Buddy chime' : 'Mute Buddy chime'}" onclick="window.toggleMuseSoundMuteV970()" style="border:1px solid #cbd5e1;background:#fff;border-radius:9px;padding:5px 8px;font-size:12px;cursor:pointer;">${MUSE_STATE.soundMuted ? '🔇' : '🔊'}</button>
          <button type="button" onclick="window.toggleMuse3dStudioPanelV970()" style="border:none;background:#0f172a;color:#fff;border-radius:9px;padding:5px 10px;font-size:12px;font-weight:900;cursor:pointer;">✕</button>
        </div>
      </div>

      <div style="display:flex;gap:5px;padding:8px 12px;background:#f8fafc;border-bottom:1px solid #e2e8f0;">
        ${[
          ['ASK', '🎙️ Hinglish AI'],
          ['TODOS', `📅 Reminders (${MUSE_STATE.todos.filter(x => !x.done).length})`],
          ['JOY', '🌿 Well-Being']
        ].map(([k, lbl]) => `
          <button type="button" onclick="window.switchMuseTabV970('${k}')" style="flex:1;padding:6px 8px;border-radius:999px;border:1.5px solid ${MUSE_STATE.tab === k ? '#0284c7' : '#cbd5e1'};background:${MUSE_STATE.tab === k ? '#0284c7' : '#fff'};color:${MUSE_STATE.tab === k ? '#fff' : '#0f172a'};font-size:11.5px;font-weight:800;cursor:pointer;">${lbl}</button>
        `).join('')}
      </div>

      <div style="padding:12px 14px;overflow-y:auto;max-height:48vh;flex:1;">
        ${MUSE_STATE.tab === 'ASK' ? `
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">
            ${MUSE_STATE.chatLog.slice(-6).map((m, idx) => `
              <div style="align-self:${m.who === 'YOU' ? 'flex-end' : 'flex-start'};max-width:88%;padding:9px 12px;border-radius:14px;font-size:12.4px;line-height:1.45;background:${m.who === 'YOU' ? '#0284c7' : '#f1f5f9'};color:${m.who === 'YOU' ? '#fff' : '#0f172a'};">
                <div>${esc(m.text)}</div>
                ${(m.who === 'BUDDY' || m.who === 'MUSE') ? `<button type="button" onclick="window.speakMuseHinglishVoiceV970(${JSON.stringify(m.text).replace(/"/g, '&quot;')})" style="margin-top:5px;border:none;background:#e0f2fe;color:#0369a1;border-radius:999px;padding:2px 9px;font-size:10.5px;font-weight:800;cursor:pointer;">🔊 Suniye (Hinglish Voice)</button>` : ''}
              </div>
            `).join('')}
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">
            <button type="button" onclick="window.askMuseQuickV970('PIN 302021 ke paas nearest Samyak branch kaunsi hai?')" style="border:1px solid #bae6fd;background:#f0f9ff;color:#0369a1;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">📍 6-Digit PIN Nearest Branch</button>
            <button type="button" onclick="window.askMuseQuickV970('Course counselling aur placement drive ka rule batao')" style="border:1px solid #bae6fd;background:#f0f9ff;color:#0369a1;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">🎓 Counselling Tip</button>
          </div>
          <div style="display:flex;gap:6px;">
            <input id="smyk970MuseAskIn" placeholder="Ask Buddy in Hinglish or enter 6-digit PIN..." onkeydown="if(event.key==='Enter')window.submitMuseAskV970()" style="flex:1;padding:8px 11px;border-radius:11px;border:1.5px solid #cbd5e1;font-size:12.5px;" />
            <button type="button" onclick="window.startMuseMicDictationV970()" title="Speak to Buddy" style="padding:8px 10px;border-radius:11px;border:1px solid #cbd5e1;background:#f8fafc;cursor:pointer;">🎙️</button>
            <button type="button" onclick="window.submitMuseAskV970()" style="padding:8px 13px;border-radius:11px;border:none;background:#0284c7;color:#fff;font-size:12.5px;font-weight:900;cursor:pointer;">Ask</button>
          </div>
        ` : MUSE_STATE.tab === 'TODOS' ? `
          <div style="display:flex;gap:6px;margin-bottom:10px;">
            <input id="smyk970MuseTodoIn" placeholder="Add task reminder or to-do..." onkeydown="if(event.key==='Enter')window.addMuseTodoV970()" style="flex:1;padding:7px 10px;border-radius:10px;border:1.5px solid #cbd5e1;font-size:12.3px;" />
            <input id="smyk970MuseTodoTime" placeholder="5:00 PM" style="width:76px;padding:7px 8px;border-radius:10px;border:1.5px solid #cbd5e1;font-size:11.8px;" />
            <button type="button" onclick="window.addMuseTodoV970()" style="padding:7px 11px;border-radius:10px;border:none;background:#059669;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">+ Add</button>
          </div>
          <div style="display:grid;gap:7px;">
            ${MUSE_STATE.todos.map(td => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:11px;background:${td.done ? '#f0fdf4' : '#f8fafc'};border:1px solid ${td.done ? '#bbf7d0' : '#e2e8f0'};">
                <label style="display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;font-size:12.3px;${td.done ? 'text-decoration:line-through;color:#64748b;' : 'color:#0f172a;font-weight:700;'}">
                  <input type="checkbox" ${td.done ? 'checked' : ''} onchange="window.toggleMuseTodoItemV970('${esc(td.todoId)}')" />
                  <span>${esc(td.text)}</span>
                </label>
                <span style="font-size:10.5px;font-weight:800;color:#0369a1;background:#e0f2fe;padding:2px 7px;border-radius:999px;">${esc(td.dueLabel || 'Today')}</span>
                <button type="button" onclick="window.deleteMuseTodoItemV970('${esc(td.todoId)}')" style="border:none;background:transparent;color:#94a3b8;cursor:pointer;font-weight:900;">✕</button>
              </div>
            `).join('')}
          </div>
        ` : `
          <div style="background:linear-gradient(135deg,#ecfdf5 0%,#eff6ff 100%);border:1px solid #a7f3d0;border-radius:16px;padding:14px;text-align:center;">
            <div style="font-size:14px;font-weight:900;color:#065f46;">🌿 Keep Happy, Positive &amp; Peaceful!</div>
            <div style="font-size:12px;color:#334155;margin-top:5px;line-height:1.45;">Blink softly 10 times, relax your shoulders, take a deep 4-second breath, and sip water. Buddy never interrupts your work—reminders stay strictly 1h+ apart!</div>
            <div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;margin-top:12px;">
              <button type="button" onclick="window.playMuse3dHopCalendarThumbsUpV970(true);window.speakMuseHinglishVoiceV970('Shabaash dost! Aap bahut achha kaam kar rahe ho. Do ghoot paani pijiye aur muskurate rahiye!')" style="padding:7px 12px;border-radius:999px;border:none;background:#059669;color:#fff;font-size:11.8px;font-weight:800;cursor:pointer;">👍 Play Buddy Cheer &amp; Hinglish Boost</button>
              <button type="button" onclick="window.toggleAutoEnergyMuteTodayV970()" style="padding:7px 12px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:11.5px;font-weight:800;cursor:pointer;">${autoMutedToday ? '🔔 Auto-Refresh Muted Today (Click to Enable 1h+)' : '🔇 Mute All Auto-Popups Today'}</button>
            </div>
          </div>
        `}
      </div>
    `;
  }

  window.switchMuseTabV970 = function (t) {
    MUSE_STATE.tab = t;
    renderMuse3dStudioPanelV970();
  };

  window.toggleMuseSoundMuteV970 = function () {
    MUSE_STATE.soundMuted = !MUSE_STATE.soundMuted;
    localStorage.setItem('smyk970_muse_sound_muted', MUSE_STATE.soundMuted ? '1' : '0');
    renderMuse3dStudioPanelV970();
  };

  window.toggleAutoEnergyMuteTodayV970 = function () {
    const ymd = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    if (localStorage.getItem('smyk970_energy_muted_ymd') === ymd) {
      localStorage.removeItem('smyk970_energy_muted_ymd');
      localStorage.setItem('smyk970_energy_last_ts', String(Date.now()));
      notify970('🔔 Peaceful 1h+ Well-Being reminder enabled');
    } else {
      localStorage.setItem('smyk970_energy_muted_ymd', ymd);
      notify970('🔇 Auto-popups muted for the rest of today');
    }
    renderMuse3dStudioPanelV970();
  };

  window.askMuseQuickV970 = function (q) {
    const el = document.getElementById('smyk970MuseAskIn');
    if (el) el.value = q;
    window.submitMuseAskV970();
  };

  window.submitMuseAskV970 = async function () {
    const el = document.getElementById('smyk970MuseAskIn');
    const q = ((el && el.value) || '').trim();
    if (!q) return;
    el.value = '';
    MUSE_STATE.chatLog.push({ who: 'YOU', text: q });
    renderMuse3dStudioPanelV970();
    const r = await apiPost970('/api/v970/muse/ask', { question: q });
    const reply = (r && r.replyHinglish) || 'Main aapki madad ke liye bilkul ready hoon! 👍';
    MUSE_STATE.chatLog.push({ who: 'BUDDY', text: reply });
    window.playMuse3dHopCalendarThumbsUpV970(true);
    renderMuse3dStudioPanelV970();
    window.speakMuseHinglishVoiceV970(reply);
  };

  window.startMuseMicDictationV970 = function () {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return notify970('Type your question in Hinglish below — browser mic speech recognition unavailable.');
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.onresult = function (ev) {
      const txt = ev.results && ev.results[0] && ev.results[0][0] && ev.results[0][0].transcript;
      if (txt) {
        const el = document.getElementById('smyk970MuseAskIn');
        if (el) el.value = txt;
        window.submitMuseAskV970();
      }
    };
    rec.start();
    notify970('🎙️ Listening... बोलिए!');
  };

  window.addMuseTodoV970 = async function () {
    const tEl = document.getElementById('smyk970MuseTodoIn');
    const dEl = document.getElementById('smyk970MuseTodoTime');
    const text = ((tEl && tEl.value) || '').trim();
    const dueLabel = ((dEl && dEl.value) || '').trim() || 'Today';
    if (!text) return;
    const r = await apiPost970('/api/v970/muse/todos', { text, dueLabel });
    if (r && r.ok) {
      await refreshMuseTodosV970();
      window.playMuse3dHopCalendarThumbsUpV970(true);
      renderMuse3dStudioPanelV970();
    }
  };

  window.toggleMuseTodoItemV970 = async function (todoId) {
    await apiPost970('/api/v970/muse/todos', { action: 'TOGGLE', todoId });
    await refreshMuseTodosV970();
    window.playMuse3dHopCalendarThumbsUpV970(true);
    renderMuse3dStudioPanelV970();
  };

  window.deleteMuseTodoItemV970 = async function (todoId) {
    await apiPost970('/api/v970/muse/todos', { action: 'DELETE', todoId });
    await refreshMuseTodosV970();
    renderMuse3dStudioPanelV970();
  };

  // ==========================================================================
  // 2. SEPARATE INLINE MERITTO-STYLE NEW LEAD / WALK-IN ENQUIRY (Students R45 & R48)
  //    - Never opens New Admission Form! Includes Student Gmail ID!
  // ==========================================================================
  function buildBranchOptionsHtmlV970(selectedBranch) {
    const st = window.STATE || {};
    const viewer = getViewer970();
    const list = (viewer.allowedBranches && viewer.allowedBranches.length && !viewer.canViewAllBranches)
      ? viewer.allowedBranches
      : ((st.bootstrap && st.bootstrap.allBranchesList) || ['RJ - Jaipur - Vaishali Nagar', 'RJ - Jaipur - Raja Park', 'HR - Gurugram - Sector-14', 'DL - Delhi - Dwarka']);
    return list.map(b => `<option value="${esc(b)}" ${b === selectedBranch ? 'selected' : ''}>${esc(b)}</option>`).join('');
  }

  function injectInlineLeadBarInsideLeadsStageV970() {
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    if (activeTab !== 'LEADS') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage || document.getElementById('smyk970InlineLeadEnquiryBar')) return;
    // v12.1.60 (Gate 179): look ONLY inside the active (Leads) panel. The stage caches one panel per visited tab, so a bare
    // stage.querySelector() could hit the Franchise panel's tray and leak this Student walk-in bar onto Franchise Leads.
    const activePanel = stage.querySelector(':scope > .smyk1137-view-panel[data-v12111-active="1"]') || stage;
    const subTray = activePanel.querySelector('.smyk700-subtab-tray');
    if (!subTray) return;

    const bar = document.createElement('div');
    bar.id = 'smyk970InlineLeadEnquiryBar';
    bar.style.cssText = 'background:#ffffff;border:1.5px solid #10b981;border-radius:16px;padding:12px 14px;margin:8px 0 12px;box-shadow:0 6px 18px rgba(5,150,105,0.08);';
    bar.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="background:#ecfdf5;color:#047857;font-size:11px;font-weight:900;padding:3px 9px;border-radius:999px;border:1px solid #a7f3d0;">➕ INLINE NEW LEAD / WALK-IN ENQUIRY (MERITTO STYLE)</span>
          <span style="font-size:12px;color:#475569;font-weight:700;">Separate from Admission Form · Captures Student Gmail ID for communication</span>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:8px;align-items:end;">
        <input id="smyk970IlName" class="filter700-input" placeholder="Student Name *" style="width:100%;min-width:0;" />
        <input id="smyk970IlMob" class="filter700-input" placeholder="10-Digit Mobile *" maxlength="10" style="width:100%;min-width:0;" />
        <input id="smyk970IlGmail" class="filter700-input" type="email" placeholder="Student Gmail ID (@gmail.com)" style="width:100%;min-width:0;" />
        <input id="smyk970IlCourse" class="filter700-input" placeholder="Course Interest (e.g. TallyPrime, Python)" style="width:100%;min-width:0;" />
        <select id="smyk970IlBranch" class="filter700-select" style="width:100%;min-width:0;">${buildBranchOptionsHtmlV970('')}</select>
        <select id="smyk970IlSource" class="filter700-select" style="width:100%;min-width:0;">
          <option value="Walk-In">Walk-In Enquiry</option>
          <option value="Incoming Call">Phone Enquiry</option>
          <option value="Reference">Student Reference</option>
          <option value="Google GMB">Google Search / GMB</option>
          <option value="Instagram / Meta">Instagram / Meta</option>
        </select>
        <button type="button" class="btn700 btn700-emerald" onclick="window.submitInlineNewLeadEnquiryV970('INLINE')" style="justify-content:center;padding:8px 14px;font-weight:900;">+ Save Lead</button>
      </div>
    `;
    subTray.insertAdjacentElement('afterend', bar);
  }

  window.openInlineNewLeadEnquiryV970 = function (fromFloatingPlus) {
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    if (activeTab === 'LEADS' && !fromFloatingPlus) {
      injectInlineLeadBarInsideLeadsStageV970();
      const inp = document.getElementById('smyk970IlName');
      if (inp) { inp.scrollIntoView({ behavior: 'smooth', block: 'center' }); inp.focus(); return; }
    }
    const old = document.getElementById('smyk970QuickLeadModal');
    if (old) old.remove();
    document.body.classList.add('smyk970-modal-open');
    const m = document.createElement('div');
    m.id = 'smyk970QuickLeadModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100090;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:14px;';
    m.onclick = (e) => { if (e.target === m) { m.remove(); document.body.classList.remove('smyk970-modal-open'); } };
    m.innerHTML = `
      <div style="background:#fff;color:#0f172a;border-radius:20px;max-width:560px;width:100%;padding:20px;box-shadow:0 26px 65px rgba(15,23,42,0.28);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#059669;background:#ecfdf5;padding:3px 9px;border-radius:999px;">➕ QUICK ADD STUDENT LEAD / ENQUIRY</span>
            <h3 style="margin:5px 0 0;font-size:18px;font-weight:900;">New Lead / Walk-In Enquiry (Separate from Admission)</h3>
          </div>
          <button type="button" onclick="document.getElementById('smyk970QuickLeadModal').remove();document.body.classList.remove('smyk970-modal-open');" style="border:none;background:#f1f5f9;border-radius:9px;padding:6px 10px;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <label style="font-size:12px;font-weight:800;">Student Full Name *<input id="smyk970MlName" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Aarav Sharma" /></label>
          <label style="font-size:12px;font-weight:800;">10-Digit Mobile *<input id="smyk970MlMob" class="filter700-input" maxlength="10" style="width:100%;margin-top:3px;" placeholder="98XXXXXXXX" /></label>
          <label style="font-size:12px;font-weight:800;">Student Gmail ID (For Communication)<input id="smyk970MlGmail" type="email" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="student@gmail.com" /></label>
          <label style="font-size:12px;font-weight:800;">Course Interest *<input id="smyk970MlCourse" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Select from Standard Course Dropdown" /></label>
          <label style="font-size:12px;font-weight:800;">Preferred Branch<select id="smyk970MlBranch" class="filter700-select" style="width:100%;margin-top:3px;">${buildBranchOptionsHtmlV970('')}</select></label>
          <label style="font-size:12px;font-weight:800;">Enquiry Source
            <select id="smyk970MlSource" class="filter700-select" style="width:100%;margin-top:3px;">
              <option value="Walk-In">Walk-In Enquiry</option>
              <option value="Incoming Call">Phone Enquiry</option>
              <option value="Reference">Student Reference</option>
              <option value="Google GMB">Google Search / GMB</option>
              <option value="Instagram / Meta">Instagram / Meta</option>
            </select>
          </label>
        </div>
        <label style="display:block;font-size:12px;font-weight:800;margin-top:10px;">Counselling / Follow-Up Note
          <input id="smyk970MlNotes" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Batch timing preference, background, next follow-up..." />
        </label>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk970QuickLeadModal').remove();document.body.classList.remove('smyk970-modal-open');">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.submitInlineNewLeadEnquiryV970('MODAL')">+ Save Lead in LeadOS</button>
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  window.submitInlineNewLeadEnquiryV970 = async function (surface) {
    const pfx = surface === 'MODAL' ? 'smyk970Ml' : 'smyk970Il';
    const val = (s) => ((document.getElementById(pfx + s) || {}).value || '').trim();
    const payload = {
      studentName: val('Name'),
      mobile: val('Mob'),
      gmailId: val('Gmail'),
      course: val('Course') || 'Career Track',
      branch: val('Branch'),
      source: val('Source') || 'Walk-In',
      notes: val('Notes') || 'Captured via Separate Lead Enquiry'
    };
    const r = await apiPost970('/api/v970/leads/inline-create', payload);
    if (!r || !r.ok) return notify970('⚠️ ' + ((r && r.error) || 'Please enter valid Name & 10-digit Mobile.'));
    const m = document.getElementById('smyk970QuickLeadModal');
    if (m) { m.remove(); document.body.classList.remove('smyk970-modal-open'); }
    if (surface === 'INLINE') {
      ['Name', 'Mob', 'Gmail', 'Course'].forEach(k => { const e = document.getElementById('smyk970Il' + k); if (e) e.value = ''; });
    }
    notify970(`✅ Added Lead ${r.lead.studentName} (${r.lead.leadId})${r.lead.gmailId ? ' · ' + r.lead.gmailId : ''}`);
    window.playMuse3dHopCalendarThumbsUpV970(true);
    if (window.STATE && window.STATE.cache) {
      Object.keys(window.STATE.cache).forEach(k => { if (k.indexOf('leads') !== -1) delete window.STATE.cache[k]; });
    }
    if (window.STATE && window.STATE.activeTab === 'LEADS' && typeof window.renderActiveStage === 'function') {
      window.renderActiveStage();
    }
  };

  // ==========================================================================
  // 3. ROLE UPDATER MODAL WITH MODULES MULTI-SELECT + MULTI-SELECT BRANCH
  //    GROUPS (`Brand Owned`, `Arpita's`, `Partner Branches` = All - BO - Arpita)
  //    + INDIVIDUAL MULTI-SELECT BRANCHES (`23:40 IST` Request!)
  // ==========================================================================
  let __ROLE_OPTS_CACHE_970 = null;

  window.openUnifiedRoleModulesBranchesModalV970 = async function (email) {
    if (!__ROLE_OPTS_CACHE_970) {
      try { __ROLE_OPTS_CACHE_970 = await apiGet970('/api/v970/admin/role-module-branch-options'); } catch (_e) {}
    }
    const opts = __ROLE_OPTS_CACHE_970 || { modules: [], branchGroups: [], allIndividualBranches: [] };
    const dir = window.__smyk760DirCache || {};
    const hit = ((dir.users || []).find(u => String(u.email || '').toLowerCase() === String(email || '').toLowerCase())) || {
      email: email || '',
      staffName: '',
      role: 'Counselor',
      active: true,
      allowedModules: ['MY_ACTIONS', 'LEADS', 'STUDENTS', 'ACCOUNTS', 'DM', 'VOICE_AI'],
      branchGroups: [],
      customBranches: [],
      allowedBranches: [],
      canViewAllBranches: false
    };

    const rolesList = (dir.assignableRoles && dir.assignableRoles.length) ? dir.assignableRoles : [
      { code: 'Counselor', label: 'Counselor' },
      { code: 'Faculty', label: 'Faculty' },
      { code: 'Counselor, Faculty', label: 'Counselor + Faculty' },
      { code: 'Branch Manager', label: 'Branch Manager' },
      { code: 'Sub-Admin', label: 'Sub-Admin' },
      { code: 'Franchise Team', label: 'Franchise Team' },
      { code: 'Hiring Team', label: 'Hiring Team' },
      // v12.1.42 (TKT-2026-1034): fallback list now carries every server canonical role (CANONICAL_14_ROLES_V760)
      { code: 'IVR-Leads', label: 'New Leads / IVR Counseling Team' },
      { code: 'Due', label: 'HQ Due Recovery Desk' },
      { code: 'Exams-Desk', label: 'Certificates & Govt/Brand Exams Desk' },
      { code: 'Accounts', label: 'Accounts' },
      { code: 'Audit', label: 'Audit' },
      { code: 'Operations', label: 'Operations & Inventory' },
      { code: 'DM-Lead', label: 'Marketing & GBP' },
      { code: 'Equal-Partner', label: 'Equal-Partner (JV)' },
      { code: 'Partner', label: 'Franchise Partner' }
    ];

    const curMods = new Set((hit.allowedModules && hit.allowedModules.length) ? hit.allowedModules : ['MY_ACTIONS', 'LEADS', 'STUDENTS']);
    const curGroups = new Set((hit.branchGroups || []).map(g => String(g).toUpperCase()));
    if (hit.canViewAllBranches && curGroups.size === 0) {
      curGroups.add('BRAND_OWNED');
      curGroups.add('ARPITA');
      curGroups.add('PARTNER_BRANCHES');
    }
    const curIndiv = new Set((hit.customBranches && hit.customBranches.length ? hit.customBranches : (hit.allowedBranches || [])).map(b => String(b)));

    const old = document.getElementById('smyk760UserEditModal');
    if (old) old.remove();
    document.body.classList.add('smyk970-modal-open');

    const m = document.createElement('div');
    m.id = 'smyk760UserEditModal';
    m.setAttribute('data-original-email', String(hit.email || email || '').trim().toLowerCase());
    m.setAttribute('data-emp-code', String(hit.empCode || '').trim());
    m.style.cssText = 'position:fixed;inset:0;z-index:100095;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:12px;';
    m.onclick = (e) => { if (e.target === m) { m.remove(); document.body.classList.remove('smyk970-modal-open'); } };

    m.innerHTML = `
      <div class="smyk760-modal-card" style="background:#fff;color:#0f172a;border-radius:20px;max-width:760px;width:100%;max-height:92vh;overflow-y:auto;padding:20px;box-shadow:0 28px 70px rgba(15,23,42,0.30);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#1d4ed8;background:#eff6ff;padding:3px 9px;border-radius:999px;">🔐 UNIFIED ROLE, MODULES &amp; MULTI-SELECT BRANCH ACCESS</span>
            <h3 style="margin:5px 0 0;font-size:18px;font-weight:900;">✏️ Update User Role, Allowed Modules &amp; Branch Groups</h3>
          </div>
          <button type="button" class="btn700 btn700-soft" style="padding:5px 10px;" onclick="document.getElementById('smyk760UserEditModal').remove();document.body.classList.remove('smyk970-modal-open');">✕</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:14px;">
          <label style="font-size:12px;font-weight:800;">Staff Gmail / SSO Email *
            <input id="smyk760UeEmail" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc(hit.email)}" placeholder="staff@gmail.com" />
          </label>
          <label style="font-size:12px;font-weight:800;">Staff / Partner Display Name *
            <input id="smyk760UeName" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc(hit.staffName)}" placeholder="CITY - First Last" />
          </label>
          <label style="font-size:12px;font-weight:800;">Primary / Compound Role *
            <input id="smyk760UeRole" list="smyk760RolesDl" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc(hit.role)}" onchange="window.autoSuggestModulesForRoleV970(this.value)" placeholder="e.g. Counselor, Faculty" />
          </label>
          <label style="font-size:12px;font-weight:800;">Login Status
            <select id="smyk760UeActive" class="filter700-select" style="width:100%;margin-top:3px;">
              <option value="true" ${hit.active !== false ? 'selected' : ''}>✓ Active (Google SSO + OTP)</option>
              <option value="false" ${hit.active === false ? 'selected' : ''}>✕ Deactivated</option>
            </select>
          </label>
        </div>
        <datalist id="smyk760RolesDl">${rolesList.map(r => `<option value="${esc(r.code)}">${esc(r.label)}</option>`).join('')}</datalist>

        <!-- SECTION A: MODULES MULTI-SELECT -->
        <div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            <div style="font-size:12.5px;font-weight:900;color:#0f172a;">🧩 1. Allowed Modules (Multi-Select Which Portal Tabs This User Can Access)</div>
            <div style="display:flex;gap:6px;">
              <button type="button" onclick="document.querySelectorAll('.smyk970-mod-cb:not([disabled])').forEach(c=>c.checked=true)" style="border:1px solid #cbd5e1;background:#fff;border-radius:7px;padding:3px 8px;font-size:11px;font-weight:800;cursor:pointer;">Select All</button>
              <button type="button" onclick="window.autoSuggestModulesForRoleV970((document.getElementById('smyk760UeRole')||{}).value)" style="border:1px solid #bae6fd;background:#f0f9ff;color:#0369a1;border-radius:7px;padding:3px 8px;font-size:11px;font-weight:800;cursor:pointer;">Reset to Role Default</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:7px;">
            ${(opts.modules || []).map(md => `
              <label style="display:flex;align-items:center;gap:7px;padding:6px 9px;border-radius:9px;background:#fff;border:1px solid #dbe5f2;font-size:11.8px;font-weight:700;cursor:pointer;">
                <input type="checkbox" class="smyk970-mod-cb" value="${esc(md.id)}" ${curMods.has(md.id) ? 'checked' : ''} />
                <span>${esc(md.icon)} ${esc(md.label)}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <!-- SECTION B: MULTI-SELECT BRANCH MACRO GROUPS + INDIVIDUAL BRANCHES -->
        <div style="background:#f0fdf4;border:1.5px solid #a7f3d0;border-radius:14px;padding:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
            <div>
              <div style="font-size:12.5px;font-weight:900;color:#065f46;">🏢 2. Multi-Select Branch Groups &amp; Individual Branches</div>
              <div style="font-size:11.2px;color:#047857;">Combine Brand Owned, Arpita's, Partner Branches (All − Brand Owned − Arpita's), and/or any individual branches below!</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" onclick="document.querySelectorAll('.smyk970-brgrp-cb').forEach(c=>c.checked=true);window.updateBranchPreviewCountV970()" style="border:1px solid #059669;background:#059669;color:#fff;border-radius:7px;padding:3px 9px;font-size:11px;font-weight:800;cursor:pointer;">✓ All Network</button>
              <button type="button" onclick="document.querySelectorAll('.smyk970-brgrp-cb,.smyk970-brind-cb').forEach(c=>c.checked=false);window.updateBranchPreviewCountV970()" style="border:1px solid #cbd5e1;background:#fff;border-radius:7px;padding:3px 9px;font-size:11px;font-weight:800;cursor:pointer;">Clear</button>
            </div>
          </div>

          <!-- 3 Macro Group Multi-Select Cards: Brand Owned | Arpita's | Partner Branches (All - BO - Arpita's) -->
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-bottom:10px;">
            ${(opts.branchGroups || [
              { id: 'BRAND_OWNED', label: 'Brand Owned', formula: 'All Brand-Owned Centers' },
              { id: 'ARPITA', label: "Arpita's", formula: "Arpita's 4 Centers (NCR & Dehradun)" },
              { id: 'PARTNER_BRANCHES', label: 'Partner Branches', formula: "All − Brand Owned − Arpita's" }
            ]).map(g => `
              <label style="display:flex;align-items:flex-start;gap:8px;padding:9px 11px;border-radius:11px;background:#ffffff;border:1.5px solid #6ee7b7;cursor:pointer;">
                <input type="checkbox" class="smyk970-brgrp-cb" value="${esc(g.id)}" ${curGroups.has(g.id) ? 'checked' : ''} onchange="window.updateBranchPreviewCountV970()" style="margin-top:3px;" />
                <div>
                  <div style="font-size:12.8px;font-weight:900;color:#0f172a;">${esc(g.label)}${g.count != null ? ` <span style="font-size:11px;color:#059669;">(${g.count})</span>` : ''}</div>
                  <div style="font-size:10.8px;color:#475569;line-height:1.3;">${esc(g.formula || '')}</div>
                </div>
              </label>
            `).join('')}
          </div>

          <!-- Individual Multi-Select Branches Search & Checklist -->
          <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:11px;padding:9px 11px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:7px;flex-wrap:wrap;">
              <input id="smyk970BrSearchIn" class="filter700-input" placeholder="🔍 Filter individual branches to add/select (e.g. Raja Park, Sector-56, Baran)..." oninput="window.filterIndividualBranchesModalV970(this.value)" style="flex:1;min-width:220px;padding:6px 10px;font-size:12px;" />
              <span id="smyk970BrResolvedSummary" style="font-size:11.5px;font-weight:900;color:#047857;"></span>
            </div>
            <div id="smyk970IndivBranchGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:5px;max-height:165px;overflow-y:auto;padding-right:4px;">
              ${(opts.allIndividualBranches || []).map(b => `
                <label class="smyk970-brind-lbl" data-br-low="${esc(String(b).toLowerCase())}" style="display:flex;align-items:center;gap:6px;padding:4px 7px;border-radius:7px;border:1px solid #f1f5f9;font-size:11.4px;font-weight:700;cursor:pointer;">
                  <input type="checkbox" class="smyk970-brind-cb" value="${esc(b)}" ${curIndiv.has(b) ? 'checked' : ''} onchange="window.updateBranchPreviewCountV970()" />
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(b)}</span>
                </label>
              `).join('')}
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk760UserEditModal').remove();document.body.classList.remove('smyk970-modal-open');">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.saveUnifiedRoleModulesBranchesV970()">💾 Save Role, Modules &amp; Branches</button>
        </div>
      </div>
    `;
    document.body.appendChild(m);
    window.updateBranchPreviewCountV970();
  };

  window.filterIndividualBranchesModalV970 = function (q) {
    const low = String(q || '').trim().toLowerCase();
    document.querySelectorAll('.smyk970-brind-lbl').forEach(el => {
      const hay = el.getAttribute('data-br-low') || '';
      el.style.display = (!low || hay.includes(low)) ? 'flex' : 'none';
    });
  };

  window.updateBranchPreviewCountV970 = function () {
    const grps = Array.from(document.querySelectorAll('.smyk970-brgrp-cb:checked')).map(c => c.value);
    const inds = Array.from(document.querySelectorAll('.smyk970-brind-cb:checked')).map(c => c.value);
    const el = document.getElementById('smyk970BrResolvedSummary');
    if (!el) return;
    const parts = [];
    if (grps.includes('BRAND_OWNED')) parts.push('Brand Owned');
    if (grps.includes('ARPITA')) parts.push("Arpita's");
    if (grps.includes('PARTNER_BRANCHES')) parts.push('Partner Branches');
    if (inds.length) parts.push(`+${inds.length} Selected`);
    el.textContent = parts.length ? ('Selected: ' + parts.join(' + ')) : 'Select group(s) or individual branch(es)';
  };

  window.autoSuggestModulesForRoleV970 = function (roleStr) {
    const r = String(roleStr || '').toLowerCase();
    document.querySelectorAll('.smyk970-mod-cb').forEach(cb => {
      const id = cb.value;
      if (id === 'MY_ACTIONS') { cb.checked = true; return; }
      if (r.includes('sub-admin') || r.includes('superadmin')) {
        cb.checked = id !== 'HR';
      } else if (r.includes('counselor')) {
        cb.checked = ['LEADS', 'STUDENTS', 'ACCOUNTS', 'DM', 'VOICE_AI'].includes(id);
      } else if (r.includes('faculty')) {
        cb.checked = ['STUDENTS'].includes(id);
      } else if (r.includes('franchise')) {
        cb.checked = ['LEADS', 'FRANCHISE', 'PROJECTS', 'ANALYTICS', 'VOICE_AI'].includes(id);
      } else if (r.includes('hiring')) {
        cb.checked = ['HIRING', 'PROJECTS', 'STUDENTS'].includes(id);
      } else if (r.includes('accounts') || r.includes('audit')) {
        cb.checked = ['ACCOUNTS', 'STUDENTS', 'ANALYTICS'].includes(id);
      } else if (r.includes('partner')) {
        cb.checked = ['LEADS', 'STUDENTS', 'FRANCHISE', 'HIRING'].includes(id);
      }
    });
  };

  window.saveUnifiedRoleModulesBranchesV970 = async function () {
    const targetEmail = ((document.getElementById('smyk760UeEmail') || {}).value || '').trim().toLowerCase();
    const staffName = ((document.getElementById('smyk760UeName') || {}).value || '').trim();
    const role = ((document.getElementById('smyk760UeRole') || {}).value || '').trim();
    const active = ((document.getElementById('smyk760UeActive') || {}).value) !== 'false';
    const allowedModules = Array.from(document.querySelectorAll('.smyk970-mod-cb:checked')).map(c => c.value);
    const branchGroups = Array.from(document.querySelectorAll('.smyk970-brgrp-cb:checked')).map(c => c.value);
    const customBranches = Array.from(document.querySelectorAll('.smyk970-brind-cb:checked')).map(c => c.value);
    const canViewAllBranches = branchGroups.includes('BRAND_OWNED') && branchGroups.includes('ARPITA') && branchGroups.includes('PARTNER_BRANCHES');

    const modalEl = document.getElementById('smyk760UserEditModal');
    const originalEmail = (modalEl && modalEl.getAttribute('data-original-email')) || '';
    const empCode = (modalEl && modalEl.getAttribute('data-emp-code')) || '';
    const r = await apiPost970('/api/v970/admin/save-user-role-modules-branches', {
      targetEmail,
      originalEmail,
      empCode,
      staffName,
      role,
      active,
      allowedModules,
      branchGroups,
      customBranches,
      canViewAllBranches
    });
    if (!r || !r.ok) return notify970('⚠️ ' + ((r && r.error) || 'Could not save user permissions.'));
    const m = document.getElementById('smyk760UserEditModal');
    if (m) { m.remove(); document.body.classList.remove('smyk970-modal-open'); }
    notify970(`✅ Saved Role, ${allowedModules.length} Modules & Branch Access for ${targetEmail}`);
    window.__smyk760DirCache = null;
    if (window.STATE && window.STATE.cache) {
      Object.keys(window.STATE.cache).forEach(k => { delete window.STATE.cache[k]; });
    }
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  // ==========================================================================
  // 4. VISIBLE UI VIEWS FOR PREVIOUSLY BACKEND-ONLY "DEPLOYED" v9.5.0 ITEMS!
  //    (HO Settlements, Batches, Pictorial Journeys, 4,387 Self-Branch Assets,
  //     Partner Google Meet, 36-Scenario Master Q&A & FAQ Trainer)
  // ==========================================================================
  window.openV970FeatureModalDrawer = async function (featureKey) {
    // v12.1.80: "🗓️ Batches" opens the real Batch Management tab (PostgreSQL); the old in-memory list stays only as a fallback.
    if (featureKey === 'BATCHES' && window.SamyakV12180 && window.SamyakV12180._state && window.SamyakV12180._state.has) { window.SamyakV12180.openTab(); return; }
    const old = document.getElementById('smyk970FeatureDrawer');
    if (old) old.remove();
    document.body.classList.add('smyk970-modal-open');
    const m = document.createElement('div');
    m.id = 'smyk970FeatureDrawer';
    m.style.cssText = 'position:fixed;inset:0;z-index:100092;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:14px;';
    m.onclick = (e) => { if (e.target === m) { m.remove(); document.body.classList.remove('smyk970-modal-open'); } };
    m.innerHTML = `<div style="background:#fff;border-radius:20px;max-width:960px;width:100%;max-height:88vh;overflow-y:auto;padding:20px;box-shadow:0 28px 70px rgba(15,23,42,0.28);" id="smyk970FeatureDrawerBody"><div style="font-weight:800;color:#475569;">Loading live workspace...</div></div>`;
    document.body.appendChild(m);
    const body = document.getElementById('smyk970FeatureDrawerBody');

    const closeBtnHtml = `<button type="button" onclick="document.getElementById('smyk970FeatureDrawer').remove();document.body.classList.remove('smyk970-modal-open');" style="border:none;background:#0f172a;color:#fff;border-radius:9px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>`;

    if (featureKey === 'HO_SETTLEMENTS') {
      const d = await apiGet970('/api/v950/ho-settlements').catch(() => ({}));
      const custs = d.custodians || [];
      const rows = d.recentSettlements || [];
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#047857;background:#ecfdf5;padding:3px 9px;border-radius:999px;">🏦 ACCOUNTS R21 · HO CUSTODIAN SETTLEMENTS &amp; EXPENSES</span>
            <h3 style="margin:5px 0 0;font-size:19px;font-weight:900;">HO Settlements &amp; Locked Branch Cash Settlement Custodian Ledger</h3>
          </div>
          ${closeBtnHtml}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:14px;">
          ${custs.map(c => `
            <div style="padding:10px 12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;">
              <div style="font-size:11.5px;font-weight:900;color:#334155;">${esc(c.custodian || c.name)}</div>
              <div style="font-size:17px;font-weight:900;color:#0f172a;margin-top:3px;">₹${Number(c.balanceRs || 0).toLocaleString('en-IN')}</div>
            </div>
          `).join('')}
        </div>
        <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:14px;padding:12px;margin-bottom:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;align-items:end;">
          <input id="ho970Amt" type="number" class="filter700-input" placeholder="Amount ₹ *" />
          <input id="ho970To" class="filter700-input" placeholder="Handed To / Expense Head *" />
          <input id="ho970Rem" class="filter700-input" placeholder="UTR / Voucher Remark *" />
          <button type="button" class="btn700 btn700-emerald" onclick="window.submitHoSettlementV970()">+ Submit HO Entry</button>
        </div>
        <table class="tbl700" style="width:100%;">
          <thead><tr><th>ID</th><th>Custodian</th><th>Type</th><th>Amount ₹</th><th>Status</th><th>Remark</th></tr></thead>
          <tbody>${rows.slice(0, 20).map(r => `<tr><td><code>${esc(r.settlementId || r.id)}</code></td><td><strong>${esc(r.custodian || r.submittedBy)}</strong></td><td>${esc(r.entryType || 'SETTLEMENT')}</td><td><strong>₹${Number(r.amountRs || 0).toLocaleString('en-IN')}</strong></td><td>${esc(r.status || 'RECORDED')}</td><td>${esc(r.remarks || r.note || '')}</td></tr>`).join('')}</tbody>
        </table>
      `;
    } else if (featureKey === 'BATCHES') {
      const d = await apiGet970('/api/v950/batches').catch(() => ({}));
      const list = d.batches || [];
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#1d4ed8;background:#eff6ff;padding:3px 9px;border-radius:999px;">🗓️ STUDENTS R33 · BATCH MANAGEMENT &amp; CREATION OS</span>
            <h3 style="margin:5px 0 0;font-size:19px;font-weight:900;">Active Batches, Slots, Labs &amp; Faculty Allocation (${list.length})</h3>
          </div>
          ${closeBtnHtml}
        </div>
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;padding:12px;margin-bottom:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
          <input id="bt970Course" class="filter700-input" placeholder="Course Name *" />
          <select id="bt970Branch" class="filter700-select">${buildBranchOptionsHtmlV970('')}</select>
          <input id="bt970Slot" class="filter700-input" value="10:00 AM - 11:30 AM" placeholder="Time Slot *" />
          <input id="bt970Fac" class="filter700-input" placeholder="Faculty Name *" />
          <button type="button" class="btn700 btn700-blue" onclick="window.createNewBatchUiV970()">+ Create Batch</button>
        </div>
        <table class="tbl700" style="width:100%;">
          <thead><tr><th>Batch Code</th><th>Branch</th><th>Course</th><th>Slot</th><th>Faculty</th><th>Strength</th></tr></thead>
          <tbody>${list.slice(0, 30).map(b => `<tr><td><code>${esc(b.batchId || b.code)}</code></td><td>${esc(b.branch)}</td><td><strong>${esc(b.course)}</strong></td><td>${esc(b.slot || b.timing)}</td><td>${esc(b.faculty)}</td><td>${esc(b.studentCount || b.enrolledCount || 0)}</td></tr>`).join('')}</tbody>
        </table>
      `;
    } else if (featureKey === 'JOURNEYS') {
      const d = await apiGet970('/api/v950/journeys/pictorial').catch(() => ({}));
      const sj = (d.studentJourney && d.studentJourney.stages) || d.studentStages || [];
      const pj = (d.partnerJourney && d.partnerJourney.stages) || d.partnerStages || [];
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#7c3aed;background:#f5f3ff;padding:3px 9px;border-radius:999px;">🗺️ STUDENTS R37 · PICTORIAL JOURNEY MAPS</span>
            <h3 style="margin:5px 0 0;font-size:19px;font-weight:900;">Student 7-Stage &amp; Franchise Partner 6-Stage Pictorial Journeys</h3>
          </div>
          ${closeBtnHtml}
        </div>
        <h4 style="margin:8px 0;color:#0f172a;">🎓 Student Journey (Enquiry → Counselling → Batch → Projects → Exam → Certificate → Placement)</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:16px;">
          ${sj.map((s, i) => `<div style="padding:11px;border-radius:14px;background:#f0f9ff;border:1.5px solid #bae6fd;text-align:center;"><div style="font-size:22px;">${esc(s.icon || '✨')}</div><div style="font-size:11.5px;font-weight:900;color:#0369a1;margin-top:4px;">Step ${s.step || (i+1)}: ${esc(s.title)}</div><div style="font-size:10.8px;color:#475569;margin-top:3px;">${esc(s.caption || s.sla || '')}</div></div>`).join('')}
        </div>
        <h4 style="margin:8px 0;color:#0f172a;">🤝 Franchise Partner Pre-Inauguration Journey (Onboarding → Site &amp; Infra → Branding → Hiring → Training → Grand Launch)</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
          ${pj.map((s, i) => `<div style="padding:11px;border-radius:14px;background:#ecfdf5;border:1.5px solid #a7f3d0;text-align:center;"><div style="font-size:22px;">${esc(s.icon || '🚀')}</div><div style="font-size:11.5px;font-weight:900;color:#047857;margin-top:4px;">Stage ${s.step || (i+1)}: ${esc(s.title)}</div><div style="font-size:10.8px;color:#475569;margin-top:3px;">${esc(s.caption || s.sla || '')}</div></div>`).join('')}
        </div>
      `;
    } else if (featureKey === 'SELF_ASSETS') {
      const d = await apiGet970('/api/v950/inventory/self-branches-assets').catch(() => ({}));
      const items = d.items || d.rows || [];
      const sum = d.summary || {};
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#b45309;background:#fffbeb;padding:3px 9px;border-radius:999px;">🖥️ INVENTORY R2 &amp; R4 · SELF-BRANCH PHYSICAL STOCK</span>
            <h3 style="margin:5px 0 0;font-size:19px;font-weight:900;">Stock Report — Self Branches (${sum.totalPhysicalUnits || 4387} Physical Units)</h3>
          </div>
          ${closeBtnHtml}
        </div>
        <table class="tbl700" style="width:100%;">
          <thead><tr><th>Branch</th><th>Category</th><th>Asset / Item</th><th>Qty</th><th>Condition / Note</th></tr></thead>
          <tbody>${items.slice(0, 45).map(r => `<tr><td><strong>${esc(r.branch)}</strong></td><td>${esc(r.category)}</td><td>${esc(r.itemName || r.assetName || r.item)}</td><td><strong>${esc(r.qty ?? r.quantity ?? 1)}</strong></td><td>${esc(r.status || r.remarks || 'Active')}</td></tr>`).join('')}</tbody>
        </table>
      `;
    } else if (featureKey === 'PARTNER_MEET') {
      const d = await apiGet970('/api/v950/franchise/partner-google-meet').catch(() => ({}));
      const meets = d.meetings || [];
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#059669;background:#ecfdf5;padding:3px 9px;border-radius:999px;">📅 FRANCHISE R66 · SCHEDULE PARTNER GOOGLE MEET</span>
            <h3 style="margin:5px 0 0;font-size:19px;font-weight:900;">Partner Master Database — 1-Click Google Meet Scheduler</h3>
          </div>
          ${closeBtnHtml}
        </div>
        <div style="background:#f0fdf4;border:1px solid #a7f3d0;border-radius:14px;padding:12px;margin-bottom:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;">
          <select id="pm970Br" class="filter700-select">${buildBranchOptionsHtmlV970('')}</select>
          <input id="pm970Agenda" class="filter700-input" placeholder="Review / Onboarding Agenda *" />
          <input id="pm970Dt" type="datetime-local" class="filter700-input" />
          <button type="button" class="btn700 btn700-emerald" onclick="window.schedulePartnerMeetUiV970()">📅 Generate Google Meet</button>
        </div>
        <table class="tbl700" style="width:100%;">
          <thead><tr><th>Partner Branch</th><th>Agenda</th><th>When</th><th>Google Meet Link</th></tr></thead>
          <tbody>${meets.slice(0, 20).map(x => `<tr><td><strong>${esc(x.branch)}</strong></td><td>${esc(x.agenda || x.topic)}</td><td>${esc(x.scheduledAt || x.dateTime)}</td><td><a href="${esc(x.meetUrl || 'https://meet.google.com/new')}" target="_blank" rel="noopener" style="font-weight:800;color:#0284c7;">Join Google Meet ↗</a></td></tr>`).join('')}</tbody>
        </table>
      `;
    } else if (featureKey === 'MASTER_QA') {
      const d = await apiGet970('/api/v970/voice-ai/master-qa-playbook').catch(() => ({}));
      const cList = d.coursesB2cQa || [];
      const fList = d.franchiseExpansionQa || [];
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#0369a1;background:#e0f2fe;padding:3px 9px;border-radius:999px;">🧠 AI R2–R6 &amp; VOICE PLAYBOOK (${cList.length + fList.length} SCENARIOS)</span>
            <h3 style="margin:5px 0 0;font-size:19px;font-weight:900;">Master Q&amp;A, Counselor Training &amp; Category FAQ Playbook</h3>
          </div>
          <div style="display:flex;gap:8px;">
            ${d.sheetUrl ? `<a class="btn700 btn700-soft" href="${esc(d.sheetUrl)}" target="_blank" rel="noopener">📗 Open Live Master Q&amp;A Sheet ↗</a>` : ''}
            ${closeBtnHtml}
          </div>
        </div>
        <table class="tbl700" style="width:100%;">
          <thead><tr><th>ID</th><th>Stage</th><th>Caller / Investor Question</th><th>Approved AI Spoken Response</th><th>Guardrail</th></tr></thead>
          <tbody>${[...cList, ...fList].map(r => `<tr><td><code>${esc(r.qaId)}</code></td><td><strong>${esc(r.stage)}</strong></td><td>${esc(r.question)}</td><td>${esc(r.cmdApprovedOverride || r.responseHi || r.responseEn)}</td><td style="font-size:11.5px;color:#047857;font-weight:700;">${esc(r.ruleEnforced)}</td></tr>`).join('')}</tbody>
        </table>
      `;
    } else if (featureKey === 'JOBS_LAUNCHPAD') {
      const v970 = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
      const canJobsAdmin = Boolean(v970.isEffectiveCmd || v970.isCmd || v970.isSubAdmin || v970.isHiringTeam || v970.isHrHead || v970.isFranchiseTeam || /hiring|placement|hr|sub-?admin|superadmin|cmd/i.test(String(v970.role || '')));
      const d = canJobsAdmin ? await apiGet970('/api/v990/jobs/admin/workspace').catch(() => ({})) : { kpis: { activePublishedJobs: 219, applicationsReceived: 0 } };
      const k = d.kpis || {};
      const apps = d.recentApplications || [];
      const leads = d.recentCareerLeads || [];
      const emps = d.employerModerationQueue || [];
      const conns = d.externalFeedConnectors || [];
      body.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <div>
            <span style="font-size:10.5px;font-weight:900;color:#047857;background:#ecfdf5;padding:3px 9px;border-radius:999px;">💼 PLACEMENT &amp; JOBSITE COMMAND CENTER · v9.9.0</span>
            <h3 style="margin:5px 0 0;font-size:19px;font-weight:900;">Samyak Jobs &amp; Placement Launchpad (/jobs &amp; jobs.samyakinfotech.com)</h3>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn700 btn700-blue" href="/jobs" target="_blank" rel="noopener">🌐 Open Public Jobsite (/jobs) ↗</a>
            ${d.companionSheetUrl ? `<a class="btn700 btn700-soft" href="${esc(d.companionSheetUrl)}" target="_blank" rel="noopener">📗 Open Jobs &amp; Leads Sheet ↗</a>` : ''}
            <button type="button" class="btn700 btn700-emerald" onclick="window.triggerAiJobHarvestUiV990()">🤖 AI Harvest External Jobs</button>
            ${closeBtnHtml}
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px;">
          <div style="padding:11px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe;"><div style="font-size:11px;font-weight:800;color:#1e40af;">ACTIVE PUBLISHED JOBS</div><div style="font-size:21px;font-weight:900;color:#0f172a;margin-top:3px;">${Number(k.activePublishedJobs || 219).toLocaleString('en-IN')}</div></div>
          <div style="padding:11px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;"><div style="font-size:11px;font-weight:800;color:#047857;">STUDENT APPLICATIONS</div><div style="font-size:21px;font-weight:900;color:#0f172a;margin-top:3px;">${Number(k.applicationsReceived || 0).toLocaleString('en-IN')}</div></div>
          <div style="padding:11px;border-radius:12px;background:#fef3c7;border:1px solid #fde68a;"><div style="font-size:11px;font-weight:800;color:#92400e;">CAREER &amp; COURSE LEADS</div><div style="font-size:21px;font-weight:900;color:#0f172a;margin-top:3px;">${Number(k.careerLeadsCaptured || 0).toLocaleString('en-IN')}</div></div>
          <div style="padding:11px;border-radius:12px;background:#f5f3ff;border:1px solid #ddd6fe;"><div style="font-size:11px;font-weight:800;color:#6d28d9;">PENDING EMPLOYER POSTS</div><div style="font-size:21px;font-weight:900;color:#0f172a;margin-top:3px;">${Number(k.pendingEmployerPosts || 0).toLocaleString('en-IN')}</div></div>
        </div>
        ${emps.length ? `
          <h4 style="margin:10px 0 6px;font-size:13.5px;">🏢 Employer "Hire From Samyak" Moderation Queue (${emps.length})</h4>
          <table class="tbl700" style="width:100%;margin-bottom:14px;">
            <thead><tr><th>Post ID</th><th>Company</th><th>Role &amp; City</th><th>Openings / CTC</th><th>HR Contact</th><th>Status / Action</th></tr></thead>
            <tbody>${emps.slice(0, 15).map(e => `<tr><td><code>${esc(e.employer_post_id)}</code></td><td><strong>${esc(e.company_name)}</strong></td><td>${esc(e.role_title)} · ${esc(e.city)}</td><td>${esc(e.openings)} · ${esc(e.salary_band)}</td><td>${esc(e.hr_name)} (${esc(e.hr_mobile)})</td><td>${e.moderation_status === 'PENDING_MODERATION' ? `<button type="button" class="btn700 btn700-emerald" style="padding:4px 9px;font-size:11.5px;" onclick="window.moderateEmployerJobUiV990('${esc(e.employer_post_id)}','APPROVE')">✓ Approve</button> <button type="button" class="btn700 btn700-soft" style="padding:4px 9px;font-size:11.5px;" onclick="window.moderateEmployerJobUiV990('${esc(e.employer_post_id)}','REJECT')">✕ Reject</button>` : `<span style="font-weight:800;color:#047857;">${esc(e.moderation_status)}</span>`}</td></tr>`).join('')}</tbody>
          </table>
        ` : ''}
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(390px,1fr));gap:12px;margin-bottom:12px;">
          <div>
            <h4 style="margin:6px 0;font-size:13.5px;">🎓 Recent Student Applications (${apps.length})</h4>
            <table class="tbl700" style="width:100%;">
              <thead><tr><th>Applicant</th><th>Role &amp; Company</th><th>Channel</th><th>AI Match</th></tr></thead>
              <tbody>${apps.length ? apps.slice(0, 12).map(a => `<tr><td><strong>${esc(a.applicant_name)}</strong><div style="font-size:11px;color:#475569;">${esc(a.enrolment_id || 'External')} · ${esc(a.mobile_10)}</div></td><td>${esc(a.job_title)}<div style="font-size:11px;color:#475569;">${esc(a.company)} (${esc(a.city)})</div></td><td><code>${esc(a.apply_channel)}</code></td><td><strong>${esc(a.ai_match_pct)}%</strong></td></tr>`).join('') : '<tr><td colspan="4" style="color:#64748b;">Ready — applications from /jobs appear here &amp; sync to Google Sheets.</td></tr>'}</tbody>
            </table>
          </div>
          <div>
            <h4 style="margin:6px 0;font-size:13.5px;">🎯 Prospective Career &amp; Saturday Drive Leads (${leads.length})</h4>
            <table class="tbl700" style="width:100%;">
              <thead><tr><th>Visitor</th><th>City &amp; Target Role</th><th>AI Recommended Course</th></tr></thead>
              <tbody>${leads.length ? leads.slice(0, 12).map(l => `<tr><td><strong>${esc(l.visitor_name)}</strong><div style="font-size:11px;color:#475569;">${esc(l.mobile_10)} · ${esc(l.lead_type)}</div></td><td>${esc(l.city)}<div style="font-size:11px;color:#475569;">${esc(l.target_role)}</div></td><td><strong>${esc(l.recommended_course)}</strong></td></tr>`).join('') : '<tr><td colspan="3" style="color:#64748b;">Ready — leads from /jobs route into Leads CRM &amp; Google Sheets.</td></tr>'}</tbody>
            </table>
          </div>
        </div>
        <h4 style="margin:10px 0 6px;font-size:13.5px;">🔌 External AI Job Data Connectors (${conns.length})</h4>
        <table class="tbl700" style="width:100%;">
          <thead><tr><th>Provider</th><th>Coverage</th><th>Pricing Tier</th><th>Integration Status</th></tr></thead>
          <tbody>${conns.map(c => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.coverage || c.bestFor || '')}</td><td>${esc(c.costEst || c.pricing || '')}</td><td><code>${esc(c.status || 'READY')}</code></td></tr>`).join('')}</tbody>
        </table>
      `;
    }
  };


  window.moderateEmployerJobUiV990 = async function (employerPostId, decision) {
    const r = await apiPost970('/api/v990/jobs/admin/moderate', { employerPostId, decision });
    if (r && r.ok) {
      notify970(decision === 'APPROVE' ? '✅ Employer Vacancy Approved & Published on /jobs!' : 'Updated moderation status');
      window.openV970FeatureModalDrawer('JOBS_LAUNCHPAD');
    } else {
      notify970('⚠️ ' + ((r && r.error) || 'Could not update moderation status'));
    }
  };

  window.triggerAiJobHarvestUiV990 = async function () {
    notify970('🤖 Harvesting & AI-matching live external India/Remote jobs...');
    const r = await apiPost970('/api/v990/jobs/ai-harvest', {});
    if (r && r.ok) {
      notify970(`✅ AI Harvester synced (${r.addedCount || 0} new roles · ${r.totalActiveJobs || 219} active jobs)`);
      window.openV970FeatureModalDrawer('JOBS_LAUNCHPAD');
    } else {
      notify970('⚠️ ' + ((r && r.error) || 'Could not trigger AI harvest'));
    }
  };

  window.submitHoSettlementV970 = async function () {
    const amountRs = Number(((document.getElementById('ho970Amt') || {}).value) || 0);
    const handedTo = ((document.getElementById('ho970To') || {}).value || '').trim();
    const remarks = ((document.getElementById('ho970Rem') || {}).value || '').trim();
    if (!amountRs || !handedTo) return notify970('Enter Amount ₹ and Handed To / Head.');
    const r = await apiPost970('/api/v950/ho-settlements/submit', { amountRs, handedTo, remarks });
    if (r && r.ok) { notify970('✅ Recorded HO Settlement Entry'); window.openV970FeatureModalDrawer('HO_SETTLEMENTS'); }
    else notify970('⚠️ ' + ((r && r.error) || 'Could not submit'));
  };

  window.createNewBatchUiV970 = async function () {
    const course = ((document.getElementById('bt970Course') || {}).value || '').trim();
    const branch = ((document.getElementById('bt970Branch') || {}).value || '').trim();
    const slot = ((document.getElementById('bt970Slot') || {}).value || '').trim();
    const faculty = ((document.getElementById('bt970Fac') || {}).value || '').trim();
    if (!course || !faculty) return notify970('Enter Course and Faculty.');
    const r = await apiPost970('/api/v950/batches', { course, branch, slot, faculty });
    if (r && r.ok) { notify970('✅ Batch Created'); window.openV970FeatureModalDrawer('BATCHES'); }
  };

  window.schedulePartnerMeetUiV970 = async function () {
    const branch = ((document.getElementById('pm970Br') || {}).value || '').trim();
    const agenda = ((document.getElementById('pm970Agenda') || {}).value || '').trim() || 'Monthly Partner Growth Review';
    const scheduledAt = ((document.getElementById('pm970Dt') || {}).value || '').trim() || 'Tomorrow 11:30 AM';
    const r = await apiPost970('/api/v950/franchise/partner-google-meet', { branch, agenda, scheduledAt });
    if (r && r.ok) { notify970('📅 Partner Google Meet Scheduled!'); window.openV970FeatureModalDrawer('PARTNER_MEET'); }
  };

  // Inject clean visible Subtab Pills into Accounts, Students, Franchise, Operations/Admin & Leads!
  function injectDeployedFeatureSubtabPillsV970() {
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    const tray = stage.querySelector('.smyk700-subtab-tray');
    if (!tray) return;
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();

    const addPill = (id, label, onClickFn) => {
      if (tray.querySelector('#' + id) || document.getElementById(id)) return;
      // v12.1.8 (Gate 127): NEVER render a second duplicate "More (N) ▾" button!
      // If the tray already has the canonical #smyk835SubtabMorePopover / [data-v1135-more-btn], merge directly into its registry.
      const existingMoreBtn = tray.querySelector('[data-v1135-more-btn="1"], .smyk1135-more-btn');
      if (existingMoreBtn) {
        const mId = existingMoreBtn.id || '';
        const trayKey = mId.replace(/^smyk835MoreBtn_/, '');
        const reg = window.__smyk835TrayRegistry && trayKey ? window.__smyk835TrayRegistry[trayKey] : null;
        if (reg && Array.isArray(reg.overflow)) {
          if (!reg.overflow.some(o => o && o.id === id)) {
            reg.overflow.push({ id, label: String(label || '').replace(/<[^>]+>/g, ''), icon: '', _customClickV970: onClickFn });
            const origOnSel = reg.onSelect;
            if (!reg._v1218Wrapped) {
              reg._v1218Wrapped = true;
              reg.onSelect = function (pickedId) {
                const hit = reg.overflow.find(o => o && o.id === pickedId && typeof o._customClickV970 === 'function');
                if (hit) return hit._customClickV970();
                return origOnSel ? origOnSel(pickedId) : undefined;
              };
            }
            const cntSpan = existingMoreBtn.querySelector('.smyk700-subtab-cnt');
            if (cntSpan) cntSpan.textContent = '+' + reg.overflow.length + ' ▾';
          }
          return;
        }
        return; // Already has canonical More menu — never spawn a 2nd More button!
      }
      const morePopover = tray.querySelector('.smyk1135-more-popover') || tray.querySelector('.smyk835-more-pop');
      const primaryCount = tray.querySelectorAll(':scope > .smyk700-subtab-btn:not(.smyk835-more-btn)').length;
      const b = document.createElement('button');
      b.type = 'button';
      b.id = id;
      b.innerHTML = label;
      b.onclick = onClickFn;
      // v11.1.0: Keep main subtab bar strictly <= 4 primary pills; route secondary items into More ▾ popover
      if (morePopover || primaryCount >= 4) {
        b.className = 'smyk835-more-item';
        b.setAttribute('data-v1110-in-more', '1');
        if (morePopover) {
          morePopover.appendChild(b);
          const moreBtn = tray.querySelector('.smyk835-more-btn');
          if (moreBtn) {
            const cnt = morePopover.querySelectorAll('button').length;
            moreBtn.innerHTML = 'More (' + cnt + ') ▾';
          }
          return;
        }
        // Build a compact More ▾ wrap cleanly if this tray didn't have one yet
        const wrap = document.createElement('div');
        wrap.className = 'smyk835-more-wrap smyk1135-more-wrap';
        wrap.style.position = 'relative';
        const mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.className = 'smyk700-subtab-btn smyk835-more-btn';
        mBtn.innerHTML = 'More (1) ▾';
        const pop = document.createElement('div');
        pop.className = 'smyk835-more-pop smyk1135-more-popover';
        pop.style.display = 'none';
        mBtn.onclick = (ev) => {
          ev.stopPropagation();
          pop.style.display = pop.style.display === 'none' ? 'flex' : 'none';
        };
        pop.appendChild(b);
        wrap.appendChild(mBtn);
        wrap.appendChild(pop);
        tray.appendChild(wrap);
        return;
      }
      b.className = 'smyk700-subtab-btn';
      tray.appendChild(b);
    };

    if (activeTab === 'ACCOUNTS') {
      addPill('smyk970SubHoSettle', '🧾 HO Settlements', () => window.openV970FeatureModalDrawer('HO_SETTLEMENTS'));
    } else if (activeTab === 'STUDENTS') {
      addPill('smyk970SubBatches', '🗓️ Batches', () => window.openV970FeatureModalDrawer('BATCHES'));
      addPill('smyk970SubJourneys', '🗺️ Student & Partner Journeys', () => window.openV970FeatureModalDrawer('JOURNEYS'));
      addPill('smyk990SubJobsStudents', '💼 Jobs & Placements (/jobs)', () => window.openV970FeatureModalDrawer('JOBS_LAUNCHPAD'));
    } else if (activeTab === 'FRANCHISE') {
      addPill('smyk970SubPartnerMeet', '📅 Schedule Partner Meet', () => window.openV970FeatureModalDrawer('PARTNER_MEET'));
      addPill('smyk970SubPartnerJourney', '🗺️ Onboarding Journey', () => window.openV970FeatureModalDrawer('JOURNEYS'));
    } else if (activeTab === 'OPERATIONS' || activeTab === 'ADMIN' || activeTab === 'INFRA') {
      addPill('smyk970SubSelfAssets', '🖥️ Self-Branch Assets', () => window.openV970FeatureModalDrawer('SELF_ASSETS'));
      addPill('smyk990SubJobsAdmin', '💼 Jobs & Placements Hub', () => window.openV970FeatureModalDrawer('JOBS_LAUNCHPAD'));
    } else if (activeTab === 'LEADS' || activeTab === 'VOICE_AI') {
      addPill('smyk970SubMasterQa', '🧠 Master Q&A & FAQ Trainer', () => window.openV970FeatureModalDrawer('MASTER_QA'));
      addPill('smyk990SubJobsLeads', '💼 Jobsite Career Leads', () => window.openV970FeatureModalDrawer('JOBS_LAUNCHPAD'));
    } else if (activeTab === 'HIRING') {
      addPill('smyk990SubJobsHiring', '💼 Student Jobs & Placements (/jobs)', () => window.openV970FeatureModalDrawer('JOBS_LAUNCHPAD'));
    }
  }

  // ==========================================================================
  // 5. STUDENTS R49: STRICT BRANCH-COUNT VISIBILITY MASK IN DOM
  //    (Hidden from everyone except CMD, Sub-Admins, Dev, Rakesh & Mahip!)
  // ==========================================================================
  const R49_ALLOWED_EMAILS = new Set([
    'mmittal2000@gmail.com',
    'monikasain223@gmail.com',
    'meghnaagarwal0909@gmail.com',
    'slsharma365@gmail.com',
    'girishgoyal.samyak@gmail.com',
    'girishgoyal1985@gmail.com',
    'priyankajoshi.samyak@gmail.com',
    'afrojk200@gmail.com',
    'rathoredev136@gmail.com',
    'rklodi95@gmail.com',
    'mahiprathore444@gmail.com'
  ]);

  function canCurrentViewerSeeBranchCountsV970() {
    const v = getViewer970();
    if (v && v.canSeeBranchCounts === false) return false;
    if (v && v.canSeeBranchCounts === true) return true;
    const st = window.STATE || {};
    const effEm = String(st.previewEmail || v.email || st.email || '').trim().toLowerCase();
    if (v && v.isPartner) return false;
    if (R49_ALLOWED_EMAILS.has(effEm)) return true;
    if (v && (v.isEffectiveCmd || v.isSubAdmin)) return true;
    return false;
  }

  function scrubBranchCountsInDomIfRestrictedV970() {
    if (canCurrentViewerSeeBranchCountsV970()) return;
    // Strip explicit branch-count tokens like "(164 Branches)", "129 Centers", "(27 Brand-Owned)", "(124 Partner)"
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;
    stage.querySelectorAll('option, button, span, div').forEach(el => {
      if (el.children && el.children.length > 0) return;
      const txt = el.textContent || '';
      if (/\b\d{2,3}\s+(?:Active\s+)?(?:Branches|Centers|Centres|Brand-Owned|Partner\s+Branches)\b/i.test(txt)) {
        el.textContent = txt
          .replace(/\(\s*\d{2,3}\s+(?:Active\s+)?(?:Branches|Centers|Centres|Brand-Owned|Partner\s+Branches)\s*\)/gi, '')
          .replace(/\b\d{2,3}\s+(Active\s+)?(Branches|Centers|Centres)\b/gi, '$1$2')
          .trim();
      }
    });
  }

  // Enforce Allowed Modules on Top Nav if user has a custom module set
  function enforceAllowedModulesNavV970() {
    const v = getViewer970();
    if (!v || v.isEffectiveCmd || !Array.isArray(v.allowedModules) || !v.allowedModules.length) return;
    const allowed = new Set(v.allowedModules.map(x => String(x).toUpperCase()));
    document.querySelectorAll('#smyk700TopNavBar [data-tab]').forEach(btn => {
      const tab = String(btn.getAttribute('data-tab') || '').toUpperCase();
      if (tab && tab !== 'MENU' && tab !== 'HOME' && tab !== 'MY_ACTIONS' && tab !== 'FORMS' && !allowed.has(tab)) {
        btn.style.display = 'none';
      }
    });
  }

  function tickUnifiedUiV970() {
    mountMuse3dDockAndQuickLeadFabV970();
    syncQuickLeadPlusVisibilityV970();
    injectInlineLeadBarInsideLeadsStageV970();
    injectDeployedFeatureSubtabPillsV970();
    scrubBranchCountsInDomIfRestrictedV970();
    enforceAllowedModulesNavV970();
  }

  // Wrap renderActiveStage & navV700 for instant 0ms polish after every navigation
  function hookPortalLifecycleV970() {
    if (typeof window.renderActiveStage === 'function' && !window.renderActiveStage.__v970Wrapped) {
      const orig = window.renderActiveStage;
      const wrapped = async function () {
        const out = await orig.apply(this, arguments);
        tickUnifiedUiV970();
        setTimeout(tickUnifiedUiV970, 60);
        return out;
      };
      wrapped.__v970Wrapped = true;
      window.renderActiveStage = wrapped;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      hookPortalLifecycleV970();
      tickUnifiedUiV970();
    });
  } else {
    hookPortalLifecycleV970();
    tickUnifiedUiV970();
  }
  setInterval(() => {
    hookPortalLifecycleV970();
    tickUnifiedUiV970();
  }, 1100);
})();
