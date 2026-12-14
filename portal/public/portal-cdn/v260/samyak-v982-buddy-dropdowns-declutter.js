/* ============================================================================
 * SAMYAK ONE PORTAL v9.8.2 — PROACTIVE HINGLISH AI CO-PILOT & LIVING DESKTOP
 * COMPANION `BUDDY` + UNIVERSAL AUDIO STOP + STANDARD DROPDOWNS & ADMIN STUDIO
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SAMYAK_V982_BOOTED__) return;
  window.__SAMYAK_V982_BOOTED__ = true;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getViewer982() {
    const st = window.STATE || {};
    return (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
  }

  function getAuthParams982() {
    const st = window.STATE || {};
    const v = getViewer982();
    const email = String(st.email || v.email || 'mmittal2000@gmail.com').trim().toLowerCase();
    const realEmail = String(st.realEmail || v.realEmail || email).trim().toLowerCase();
    const viewAsRole = String(st.viewAsRole || '').trim();
    return { email, realEmail, viewAsRole };
  }

  async function apiGet982(urlPath) {
    const a = getAuthParams982();
    const sep = urlPath.includes('?') ? '&' : '?';
    const full = `${urlPath}${sep}email=${encodeURIComponent(a.email)}&realEmail=${encodeURIComponent(a.realEmail)}${a.viewAsRole ? '&viewAsRole=' + encodeURIComponent(a.viewAsRole) : ''}`;
    const r = await fetch(full, {
      credentials: 'same-origin',
      headers: { 'x-samyak-user': a.email, 'x-samyak-real-user': a.realEmail }
    });
    return r.json();
  }

  async function apiPost982(urlPath, bodyObj) {
    const a = getAuthParams982();
    const payload = Object.assign({ email: a.email, realEmail: a.realEmail, viewAsRole: a.viewAsRole }, bodyObj || {});
    const r = await fetch(urlPath, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'x-samyak-user': a.email,
        'x-samyak-real-user': a.realEmail
      },
      body: JSON.stringify(payload)
    });
    return r.json();
  }

  function toast982(msg, isErr) {
    if (typeof window.showToastV700 === 'function') return window.showToastV700(msg, isErr ? 'warn' : 'ok');
    let el = document.getElementById('smyk982Toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'smyk982Toast';
      el.style.cssText = 'position:fixed;bottom:58px;left:50%;transform:translateX(-50%);z-index:2147483646;padding:9px 18px;border-radius:999px;font-size:12.5px;font-weight:800;color:#fff;box-shadow:0 10px 26px rgba(15,23,42,0.28);transition:opacity 0.2s;pointer-events:none;';
      document.body.appendChild(el);
    }
    el.style.background = isErr ? '#dc2626' : '#059669';
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el.__t);
    el.__t = setTimeout(() => { el.style.opacity = '0'; }, 3400);
  }

  // ==========================================================================
  // 1 & 2. 100% NATURAL HINGLISH AUDIO ENGINE + UNIVERSAL `⏹ STOP` EVERYWHERE
  // ==========================================================================
  const AUDIO_BUS_982 = {
    activeMediaSet: new Set(),
    activeBtn: null,
    activeBtnOrigHtml: '',
    speaking: false,
    lastClickedTriggerBtn: null
  };

  // v12.1.26 P0: Strictly Click-Only Audio/TTS Gate (event.isTrusted === true) & ZERO Floating Voice Pill!
  if (!window.__smykTrustedGestureTrackerV12126) {
    window.__smykTrustedGestureTrackerV12126 = true;
    window.__smykLastTrustedGestureTsV12126 = 0;
    const markTrustedV12126 = (ev) => {
      if (ev && ev.isTrusted === true) {
        window.__smykLastTrustedGestureTsV12126 = Date.now();
      }
    };
    document.addEventListener('click', markTrustedV12126, true);
    document.addEventListener('pointerdown', markTrustedV12126, true);
    document.addEventListener('keydown', (ev) => {
      if (ev && ev.isTrusted === true && (ev.key === 'Enter' || ev.key === ' ')) {
        window.__smykLastTrustedGestureTsV12126 = Date.now();
      }
    }, true);
  }
  function isExplicitTrustedAudioGestureV12126(explicitEvt) {
    if (explicitEvt && explicitEvt.isTrusted === true) return true;
    const ts = Number(window.__smykLastTrustedGestureTsV12126 || 0);
    return ts > 0 && (Date.now() - ts) <= 15000;
  }
  window.isTrustedAudioGestureV12126 = isExplicitTrustedAudioGestureV12126;

  document.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!btn || btn.id === 'smyk982GlobalStopBtn' || btn.getAttribute('data-smyk982-stop-btn') === '1') return;
    if (btn.classList.contains('smyk982-btn-is-playing')) {
      ev.preventDefault();
      ev.stopPropagation();
      stopAllPortalAudioV982();
      return;
    }
    if (ev && ev.isTrusted === true) {
      AUDIO_BUS_982.lastClickedTriggerBtn = btn;
    }
  }, true);

  function ensureGlobalAudioStopBarV982() {
    // v12.1.26 P0: Never render floating "Natural Hinglish Voice Playing [■ Stop]" pill anywhere on screen!
    const existing = document.getElementById('smyk982GlobalAudioStopBar');
    if (existing) existing.remove();
    return null;
  }

  function restoreActiveTriggerBtnV982() {
    const b = AUDIO_BUS_982.activeBtn;
    if (b) {
      b.classList.remove('smyk982-btn-is-playing');
      if (AUDIO_BUS_982.activeBtnOrigHtml) b.innerHTML = AUDIO_BUS_982.activeBtnOrigHtml;
    }
    AUDIO_BUS_982.activeBtn = null;
    AUDIO_BUS_982.activeBtnOrigHtml = '';
  }

  function setAudioPlayingUiStateV982(isPlaying, _labelText, explicitBtn) {
    AUDIO_BUS_982.speaking = Boolean(isPlaying);
    ensureGlobalAudioStopBarV982();
    const buddyHdrStop = document.getElementById('smyk982BuddyHdrStopBtn');
    if (buddyHdrStop) buddyHdrStop.style.display = isPlaying ? 'inline-flex' : 'none';

    if (isPlaying) {
      const targetBtn = explicitBtn || AUDIO_BUS_982.lastClickedTriggerBtn;
      if (targetBtn && document.body.contains(targetBtn) && /play|listen|speak|cheer|watch|guide|hear|🔊|👍|🎬|▶/i.test(targetBtn.textContent || '')) {
        restoreActiveTriggerBtnV982();
        AUDIO_BUS_982.activeBtn = targetBtn;
        AUDIO_BUS_982.activeBtnOrigHtml = targetBtn.innerHTML;
        targetBtn.classList.add('smyk982-btn-is-playing');
        targetBtn.innerHTML = '⏹ Stop Audio';
      }
    } else {
      restoreActiveTriggerBtnV982();
    }
  }

  function stopAllPortalAudioV982() {
    AUDIO_BUS_982.activeMediaSet.forEach((m) => {
      try { m.pause(); m.currentTime = 0; } catch (_e) {}
    });
    AUDIO_BUS_982.activeMediaSet.clear();
    document.querySelectorAll('audio, video').forEach((el) => {
      try { el.pause(); } catch (_e) {}
    });
    if (window.__smyk970ActiveMuseAudio) {
      try { window.__smyk970ActiveMuseAudio.pause(); } catch (_e) {}
      window.__smyk970ActiveMuseAudio = null;
    }
    if (window.SamyakAudioBusV950 && typeof window.SamyakAudioBusV950.stopAll === 'function') {
      try { window.SamyakAudioBusV950.stopAll(); } catch (_e) {}
    }
    if (origSpeechCancel982) {
      try { origSpeechCancel982(); } catch (_e) {}
    }
    setAudioPlayingUiStateV982(false);
  }
  window.stopAllPortalAudioV982 = stopAllPortalAudioV982;

  const origMediaPlay982 = (typeof HTMLMediaElement !== 'undefined' && HTMLMediaElement.prototype)
    ? HTMLMediaElement.prototype.play
    : null;
  if (origMediaPlay982 && !HTMLMediaElement.prototype.play.__v982Hooked) {
    const wrappedPlay = function () {
      // v12.1.26 P0: Never intercept silent ambient <video> loops (e.g. 3D Bal Krishna) and NEVER show any floating pill!
      const isVideoEl = String(this && this.tagName || '').toUpperCase() === 'VIDEO';
      if (isVideoEl) {
        return origMediaPlay982.apply(this, arguments);
      }
      AUDIO_BUS_982.activeMediaSet.forEach((other) => {
        if (other !== this) { try { other.pause(); } catch (_e) {} }
      });
      AUDIO_BUS_982.activeMediaSet.clear();
      AUDIO_BUS_982.activeMediaSet.add(this);

      const onDone = () => {
        AUDIO_BUS_982.activeMediaSet.delete(this);
        if (AUDIO_BUS_982.activeMediaSet.size === 0) setAudioPlayingUiStateV982(false);
      };
      this.addEventListener('ended', onDone, { once: true });
      this.addEventListener('pause', () => { if (this.paused) onDone(); }, { once: true });

      setAudioPlayingUiStateV982(true, '');
      const p = origMediaPlay982.apply(this, arguments);
      if (p && typeof p.catch === 'function') p.catch(() => onDone());
      return p;
    };
    wrappedPlay.__v982Hooked = true;
    HTMLMediaElement.prototype.play = wrappedPlay;
  }

  async function speakNaturalHinglishV982(rawText, opts) {
    const options = opts || {};
    // v12.1.26 P0: Strictly Click-Only Audio/TTS — block all page-load, refresh, tab-switch, polling & idle auto-TTS!
    if (!isExplicitTrustedAudioGestureV12126(options.event)) {
      return false;
    }
    const triggerBtn = options.button || AUDIO_BUS_982.lastClickedTriggerBtn;
    stopAllPortalAudioV982();

    const text = String(rawText == null ? '' : rawText)
      .replace(/\bMUSE\b/g, 'Buddy')
      .replace(/\bMuse\b/gi, 'Buddy')
      .replace(/\bSakhi\b/gi, 'Buddy')
      .replace(/Admissions-2026/gi, 'Student Master')
      .replace(/Hisab\s*Kitab/gi, 'Branch Cash Settlement')
      .replace(/•/g, ', ')
      .trim() || 'Namaste dost! Main aapka Buddy co-pilot hoon — chaliye aaj ke goals ko easy steps mein complete karte hain!';

    triggerBuddyCheerEmotionV982();
    setAudioPlayingUiStateV982(true, options.label || 'Buddy Speaking Natural Hinglish', triggerBtn);

    if (options.preferStudioCheerMp3 || /shabaash dost|bahut achha kaam|do ghoot paani/i.test(text)) {
      const au = new Audio('/portal-cdn/v260/audio/buddy_cheer_hinglish_v982.mp3?v=9820');
      window.__smyk970ActiveMuseAudio = au;
      au.play().catch(() => setAudioPlayingUiStateV982(false));
      return;
    }

    try {
      const res = await apiPost982('/api/v51/voice/synthesize', {
        text,
        lang: 'HI',
        voicePersona: options.voicePersona || 'RUCHITA_STAR',
        department: options.department || 'COURSE_B2C'
      });
      if (!AUDIO_BUS_982.speaking) return;
      if (res && res.ok && res.audioBase64) {
        const mime = res.mimeType || 'audio/wav';
        const bin = atob(res.audioBase64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
        const au = new Audio(url);
        window.__smyk970ActiveMuseAudio = au;
        au.addEventListener('ended', () => URL.revokeObjectURL(url), { once: true });
        await au.play();
        return;
      }
    } catch (_e) {}

    if (!AUDIO_BUS_982.speaking) return;
    const fallbackAu = new Audio('/portal-cdn/v260/audio/buddy_cheer_hinglish_v982.mp3?v=9820');
    window.__smyk970ActiveMuseAudio = fallbackAu;
    fallbackAu.play().catch(() => setAudioPlayingUiStateV982(false));
  }

  const origSpeechCancel982 = (window.speechSynthesis && window.speechSynthesis.cancel)
    ? window.speechSynthesis.cancel.bind(window.speechSynthesis)
    : null;
  if (window.speechSynthesis) {
    try {
      window.speechSynthesis.speak = function (utterance) {
        if (window.__SMYK_SHELL_V2_ACTIVE) return;
        if (!isExplicitTrustedAudioGestureV12126()) return;
        speakNaturalHinglishV982((utterance && utterance.text) || '');
      };
    } catch (_eSs) {}
  }

  window.SamyakNaturalHinglishAudioV982 = {
    speak: speakNaturalHinglishV982,
    stop: stopAllPortalAudioV982,
    isPlaying: () => AUDIO_BUS_982.speaking
  };
  window.speakMuseHinglishVoiceV970 = function (txt, btnEl) {
    return speakNaturalHinglishV982(txt, { preferStudioCheerMp3: /shabaash|paani|cheer|boost/i.test(String(txt || '')), button: btnEl });
  };
  window.speakTextHinglish900 = speakNaturalHinglishV982;
  window.speakBuddyReplyV911 = speakNaturalHinglishV982;

  // ==========================================================================
  // 3. LIVING DESKTOP PET & PROACTIVE HINGLISH CO-PILOT `BUDDY`
  //    - 8 Characters: Creamy Fluff (#1), Berry-Pink Fluff, Sky Fluff,
  //      Ginger Kitty, Golden Puppy, Chibi Panda, Cloud Bunny, Plush Bear
  //    - Activities: Laptop Desk + Keyboard Typing Sync (image_06e4aa),
  //      Focus Power Orb + 25m Timer (image_06e544), Full Weather Wardrobe
  //      incl. Straw Hat + Checkered Shirt + Overalls (image_06e561),
  //      Screen Bottom Walking, Window Border Peeking, Sit, Lie Down, Just Face
  //    - Grows With Time & Completed Work (`🌱 Lv.1` -> `👑 Lv.15`)
  // ==========================================================================
  const CHARACTERS_982 = {
    FLUFF_CREAM: { id: 'FLUFF_CREAM', label: '☁️ Creamy Fluff', kind: 'FLUFF_RIG', fur1: '#fff9ed', fur2: '#f3e5cb', furStroke: '#dcc7a6', face: '#fff4e6', cheek: '#fda4af' },
    FLUFF_BERRY: { id: 'FLUFF_BERRY', label: '🌸 Berry Fluff',  kind: 'FLUFF_RIG', fur1: '#ff8fab', fur2: '#fb6f92', furStroke: '#e11d48', face: '#ffe5ec', cheek: '#fb7185' },
    FLUFF_SKY:   { id: 'FLUFF_SKY',   label: '🩵 Sky Fluff',    kind: 'FLUFF_RIG', fur1: '#bae6fd', fur2: '#7dd3fc', furStroke: '#38bdf8', face: '#f0f9ff', cheek: '#fda4af' },
    KITTY:       { id: 'KITTY',       label: '🐱 Ginger Kitty', kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-kitty-v982.webp?v=9820', eyes: { lx: 35.38, ly: 36.48, rx: 58.81, ry: 36.32, r: 4.55 } },
    PUPPY:       { id: 'PUPPY',       label: '🐶 Golden Puppy', kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-puppy-v982.webp?v=9820', eyes: { lx: 38.04, ly: 31.83, rx: 62.58, ry: 32.30, r: 4.55 } },
    PANDA:       { id: 'PANDA',       label: '🐼 Chibi Panda',  kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-panda-v982.webp?v=9820', eyes: { lx: 36.07, ly: 33.44, rx: 58.82, ry: 33.75, r: 3.65 } },
    BUNNY:       { id: 'BUNNY',       label: '🐰 Cloud Bunny',  kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-bunny-v982.webp?v=9820', eyes: { lx: 42.75, ly: 43.64, rx: 62.72, ry: 43.93, r: 3.65 } },
    BEAR:        { id: 'BEAR',        label: '🧸 Plush Bear',   kind: 'PLUSH_3D',  sprite: '/portal-cdn/v260/buddy-3d-sit-v982.webp?v=9820',   eyes: { lx: 35.74, ly: 33.77, rx: 59.02, ry: 33.93, r: 3.95 },
                   altPoses: {
                     SIT:   { sprite: '/portal-cdn/v260/buddy-3d-sit-v982.webp?v=9820',   eyes: { lx: 35.74, ly: 33.77, rx: 59.02, ry: 33.93, r: 3.95 } },
                     LIE:   { sprite: '/portal-cdn/v260/buddy-3d-lie-v982.webp?v=9820',   eyes: { lx: 37.66, ly: 42.97, rx: 63.12, ry: 42.97, r: 3.95 } },
                     FACE:  { sprite: '/portal-cdn/v260/buddy-3d-face-v982.webp?v=9820',  eyes: { lx: 32.78, ly: 46.04, rx: 61.13, ry: 46.23, r: 4.75 } },
                     STAND: { sprite: '/portal-cdn/v260/buddy-3d-stand-v982.webp?v=9820', eyes: { lx: 37.50, ly: 37.66, rx: 62.66, ry: 37.97, r: 3.95 } }
                   }
                 }
  };

  const _savedAct997 = localStorage.getItem('smyk982_activity') || 'DESK';
  const BUDDY_LIVE = {
    characterId: localStorage.getItem('smyk982_char_id') || 'BEAR',
    activity: (_savedAct997 === 'EDGE_PEEK' || _savedAct997 === 'WALK') ? 'DESK' : _savedAct997,
    roamEnabled: localStorage.getItem('smyk982_roam_enabled_v997') === '1',
    outfitOverride: localStorage.getItem('smyk982_outfit_ovr') || 'AUTO_WEATHER',
    weather: { city: 'Jaipur', tempC: 18, outfitKey: 'WINTER_COZY', outfitLabel: '🧣 Jaipur · 18°C' },
    growth: { level: 3, joyXp: 220, xpInLevel: 20, ageDays: 5, stageTitle: '🌼 Desk Explorer', scaleFactor: 0.96 },
    goalsAndRoutines: localStorage.getItem('smyk982_goals_mem') || '',
    copilotLog: [
      {
        who: 'BUDDY',
        text: 'Namaste dost! Main Buddy hoon — aapka joyful Hinglish AI Co-Pilot!\n• Goal -> Action: Apna aaj ka goal bataiye, main usko easy bullet steps aur To-Dos mein set kar dunga.\n• Live Focus: Jab aap type karoge, main apni mini laptop desk par aapke saath kaam karunga!',
        suggestedTodos: ['Plan top 3 priorities for today'],
        quickNav: null
      }
    ],
    copilotTab: 'COPILOT', // COPILOT | CHARACTERS | TODOS
    focusSecondsLeft: 0,
    focusTimerId: null,
    // Physics & Screen Roaming state
    screenRightPx: 12,
    walkDir: 1, // 1 = moving left across bottom, -1 = moving right back to corner
    typingPawToggle: false,
    typingHoldUntilMs: 0,
    keystrokesBurst: 0,
    targetGazeX: 0,
    targetGazeY: 0,
    curGazeX: 0,
    curGazeY: 0,
    lastMouseMs: Date.now(),
    rafStarted: false
  };

  function effectiveOutfitKeyV982() {
    if (BUDDY_LIVE.outfitOverride && BUDDY_LIVE.outfitOverride !== 'AUTO_WEATHER') {
      return BUDDY_LIVE.outfitOverride;
    }
    return (BUDDY_LIVE.weather && BUDDY_LIVE.weather.outfitKey) || 'STRAW_HAT_OVERALLS';
  }

  // Render the iconic Fluffy Hooded Buddy SVG Rig (`image_06e4aa` Laptop Desk, `image_06e544` Focus Orb, `image_06e561` Straw-Hat + Overalls + Poses!)
  function buildFluffyHoodedBuddySvgV982(ch, act, outfit) {
    const isLie = act === 'LIE';
    const isFace = act === 'FACE';
    const isDesk = act === 'DESK';
    const isOrb = act === 'FOCUS_ORB' || BUDDY_LIVE.focusSecondsLeft > 0;
    const isSit = act === 'SIT';
    const showCrown = (BUDDY_LIVE.growth && BUDDY_LIVE.growth.level >= 10);

    // Hat SVG (Straw Sun Hat from image_06e561, Winter Beanie, Rain Hood/Umbrella, or Champion Crown)
    let hatSvg = '';
    if (outfit === 'STRAW_HAT_OVERALLS' || outfit === 'SUNNY_SHADES') {
      hatSvg = `
        <g>
          <ellipse cx="50" cy="18" rx="34" ry="8.5" fill="#eab676" stroke="#c68b59" stroke-width="1.2"/>
          <path d="M 28 17 Q 50 1 72 17 Z" fill="#f3c98b" stroke="#c68b59" stroke-width="1.1"/>
          <path d="M 29 15.5 Q 50 18.5 71 15.5" fill="none" stroke="#b91c1c" stroke-width="2.4"/>
        </g>`;
    } else if (outfit === 'WINTER_COZY') {
      hatSvg = `
        <g>
          <circle cx="50" cy="5.5" r="5.2" fill="#fff7ed" stroke="#fdba74" stroke-width="1"/>
          <path d="M 25 20 Q 50 2 75 20 Z" fill="#fb7185"/>
          <rect x="23" y="17.5" width="54" height="5.5" rx="2.8" fill="#fff1f2" stroke="#fda4af" stroke-width="0.9"/>
        </g>`;
    } else if (outfit === 'RAIN_UMBRELLA') {
      hatSvg = `
        <g>
          <line x1="75" y1="7" x2="71" y2="42" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>
          <path d="M 48 15 Q 75 -3 98 17 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1.1"/>
        </g>`;
    } else if (showCrown) {
      hatSvg = `<path d="M 38 14 L 42 5 L 50 11 L 58 5 L 62 14 Z" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>`;
    }

    // Body Clothing SVG (Checkered Shirt + Blue Denim Overalls from image_06e561, or Winter Scarf, or Yellow Raincoat)
    let clothesSvg = '';
    if (!isFace && !isLie) {
      if (outfit === 'STRAW_HAT_OVERALLS') {
        clothesSvg = `
          <g>
            <!-- Red-checkered shirt collar/shoulders + Blue Denim Overalls -->
            <path d="M 25 56 Q 50 52 75 56 L 78 82 Q 50 86 22 82 Z" fill="#2563eb"/>
            <rect x="27" y="54" width="10" height="15" rx="2" fill="#ef4444" opacity="0.88"/>
            <rect x="63" y="54" width="10" height="15" rx="2" fill="#ef4444" opacity="0.88"/>
            <rect x="33" y="53" width="6" height="16" rx="2" fill="#1d4ed8"/>
            <rect x="61" y="53" width="6" height="16" rx="2" fill="#1d4ed8"/>
            <circle cx="36" cy="65" r="1.8" fill="#facc15"/>
            <circle cx="64" cy="65" r="1.8" fill="#facc15"/>
            <rect x="42" y="67" width="16" height="10" rx="3" fill="#1e40af"/>
          </g>`;
      } else if (outfit === 'WINTER_COZY') {
        clothesSvg = `
          <g>
            <rect x="28" y="52" width="44" height="7" rx="3.5" fill="#f43f5e"/>
            <rect x="55" y="56" width="8" height="15" rx="3.5" fill="#e11d48"/>
          </g>`;
      } else if (outfit === 'RAIN_UMBRELLA') {
        clothesSvg = `<path d="M 24 56 Q 50 53 76 56 L 79 82 Q 50 85 21 82 Z" fill="#fde047" stroke="#eab308" stroke-width="1"/>`;
      }
    }

    if (isFace) {
      // Compact Just-Face Peeking Hooded Fluff
      return `
        <svg id="smyk982FluffSvg" viewBox="0 0 100 100">
          <defs>
            <radialGradient id="fluffGrad982" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stop-color="${ch.fur1}"/>
              <stop offset="100%" stop-color="${ch.fur2}"/>
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="54" rx="40" ry="36" fill="url(#fluffGrad982)" stroke="${ch.furStroke}" stroke-width="1.6" stroke-dasharray="6 2"/>
          <rect x="22" y="30" width="56" height="44" rx="22" fill="${ch.face}" stroke="${ch.furStroke}" stroke-width="1.1"/>
          <ellipse cx="30" cy="57" rx="6.5" ry="4" fill="${ch.cheek}" opacity="0.55"/>
          <ellipse cx="70" cy="57" rx="6.5" ry="4" fill="${ch.cheek}" opacity="0.55"/>
          <g class="smyk982-svg-eye" style="transform-origin:37px 49px;">
            <circle class="smyk982-fluff-pupil" cx="37" cy="49" r="4.8" fill="#1e110a"/>
            <circle class="smyk982-fluff-spark" cx="35.3" cy="47.2" r="1.7" fill="#ffffff"/>
          </g>
          <g class="smyk982-svg-eye" style="transform-origin:63px 49px;">
            <circle class="smyk982-fluff-pupil" cx="63" cy="49" r="4.8" fill="#1e110a"/>
            <circle class="smyk982-fluff-spark" cx="61.3" cy="47.2" r="1.7" fill="#ffffff"/>
          </g>
          <path d="M 45.5 55 Q 50 59.5 54.5 55" fill="none" stroke="#3b2316" stroke-width="2.1" stroke-linecap="round"/>
          ${hatSvg}
        </svg>`;
    }

    if (isLie) {
      // Cozy Lying-Down Tummy Pose resting chin on chubby paws!
      return `
        <svg id="smyk982FluffSvg" viewBox="0 0 100 100">
          <defs>
            <radialGradient id="fluffGrad982" cx="45%" cy="35%" r="65%">
              <stop offset="0%" stop-color="${ch.fur1}"/>
              <stop offset="100%" stop-color="${ch.fur2}"/>
            </radialGradient>
          </defs>
          <ellipse cx="50" cy="66" rx="43" ry="23" fill="url(#fluffGrad982)" stroke="${ch.furStroke}" stroke-width="1.5"/>
          <ellipse cx="50" cy="54" rx="34" ry="27" fill="url(#fluffGrad982)" stroke="${ch.furStroke}" stroke-width="1.5" stroke-dasharray="5 2"/>
          <rect x="24" y="34" width="52" height="36" rx="18" fill="${ch.face}" stroke="${ch.furStroke}" stroke-width="1.1"/>
          <ellipse cx="32" cy="57" rx="6" ry="3.6" fill="${ch.cheek}" opacity="0.55"/>
          <ellipse cx="68" cy="57" rx="6" ry="3.6" fill="${ch.cheek}" opacity="0.55"/>
          <g class="smyk982-svg-eye" style="transform-origin:38px 50px;">
            <circle class="smyk982-fluff-pupil" cx="38" cy="50" r="4.4" fill="#1e110a"/>
            <circle class="smyk982-fluff-spark" cx="36.5" cy="48.4" r="1.6" fill="#ffffff"/>
          </g>
          <g class="smyk982-svg-eye" style="transform-origin:62px 50px;">
            <circle class="smyk982-fluff-pupil" cx="62" cy="50" r="4.4" fill="#1e110a"/>
            <circle class="smyk982-fluff-spark" cx="60.5" cy="48.4" r="1.6" fill="#ffffff"/>
          </g>
          <path d="M 46 56 Q 50 60 54 56" fill="none" stroke="#3b2316" stroke-width="2" stroke-linecap="round"/>
          <!-- Chubby front paws tucked under chin -->
          <ellipse cx="34" cy="77" rx="11" ry="7.5" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3"/>
          <ellipse cx="66" cy="77" rx="11" ry="7.5" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3"/>
          ${hatSvg}
        </svg>`;
    }

    // Full Hooded Fluffy Body (Supports Cozy Laptop Desk [image_06e4aa], Focus Power Orb [image_06e544], Sit, & Walk!)
    return `
      <svg id="smyk982FluffSvg" viewBox="0 0 100 100">
        <defs>
          <radialGradient id="fluffGrad982" cx="45%" cy="32%" r="68%">
            <stop offset="0%" stop-color="${ch.fur1}"/>
            <stop offset="100%" stop-color="${ch.fur2}"/>
          </radialGradient>
          <radialGradient id="orbGrad982" cx="50%" cy="45%" r="52%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="38%" stop-color="#f0abfc"/>
            <stop offset="75%" stop-color="#c026d3"/>
            <stop offset="100%" stop-color="#7c3aed" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Stubby Feet (Sitting forward paw-pads OR standing waddle feet) -->
        ${!isDesk ? (isSit ? `
          <ellipse cx="33" cy="88" rx="10.5" ry="7" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3"/>
          <ellipse cx="67" cy="88" rx="10.5" ry="7" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3"/>
        ` : `
          <rect x="30" y="79" width="13" height="13" rx="6.5" fill="${ch.fur2}" stroke="${ch.furStroke}" stroke-width="1.2"/>
          <rect x="57" y="79" width="13" height="13" rx="6.5" fill="${ch.fur2}" stroke="${ch.furStroke}" stroke-width="1.2"/>
        `) : ''}

        <!-- Fluffy Round Hooded Body -->
        <path d="M 20 52 C 18 22, 30 12, 50 12 C 70 12, 82 22, 80 52 C 82 72, 76 84, 50 84 C 24 84, 18 72, 20 52 Z"
              fill="url(#fluffGrad982)" stroke="${ch.furStroke}" stroke-width="1.5" stroke-dasharray="6 1.8"/>

        ${clothesSvg}

        <!-- Smooth Wide Peachy-Cream Oval Face Framed Inside Fluffy Hood -->
        <rect x="26" y="24" width="48" height="33" rx="16.5" fill="${ch.face}" stroke="${ch.furStroke}" stroke-width="1.1"/>
        <ellipse cx="33" cy="45.5" rx="5.5" ry="3.4" fill="${ch.cheek}" opacity="0.6"/>
        <ellipse cx="67" cy="45.5" rx="5.5" ry="3.4" fill="${ch.cheek}" opacity="0.6"/>

        <!-- Dynamic Expressive Eyebrows (Determined Focus Brows in Orb Mode [image_06e544], Soft Happy Brows otherwise!) -->
        ${isOrb ? `
          <line x1="33" y1="31.5" x2="43" y2="35" stroke="#be185d" stroke-width="2.1" stroke-linecap="round"/>
          <line x1="67" y1="31.5" x2="57" y2="35" stroke="#be185d" stroke-width="2.1" stroke-linecap="round"/>
        ` : `
          <path d="M 34 33 Q 39 30.5 43 33" fill="none" stroke="#9a7b5c" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
          <path d="M 57 33 Q 61 30.5 66 33" fill="none" stroke="#9a7b5c" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
        `}

        <!-- Rolling 60fps Glossy Eyes -->
        <g class="smyk982-svg-eye" style="transform-origin:39px 40px;">
          <circle class="smyk982-fluff-pupil" cx="39" cy="40" r="4.1" fill="#1e110a"/>
          <circle class="smyk982-fluff-spark" cx="37.6" cy="38.5" r="1.5" fill="#ffffff"/>
        </g>
        <g class="smyk982-svg-eye" style="transform-origin:61px 40px;">
          <circle class="smyk982-fluff-pupil" cx="61" cy="40" r="4.1" fill="#1e110a"/>
          <circle class="smyk982-fluff-spark" cx="59.6" cy="38.5" r="1.5" fill="#ffffff"/>
        </g>

        <!-- Sweet Cheerful Mouth -->
        <path d="M 46.2 45.5 Q 50 49.5 53.8 45.5" fill="none" stroke="#3b2316" stroke-width="2" stroke-linecap="round"/>

        ${isOrb ? `
          <!-- Glowing Focus Power Orb Cradled Between Chubby Paws (image_06e544!) -->
          <g class="smyk982-focus-orb-anim">
            <circle cx="50" cy="66" r="14.5" fill="url(#orbGrad982)"/>
            <circle cx="50" cy="66" r="9.2" fill="#f5d0fe" stroke="#ffffff" stroke-width="1.3"/>
            <path d="M 44 65 Q 50 59 56 67" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/>
          </g>
          <ellipse class="smyk982-paw-left" cx="32" cy="67" rx="10" ry="8" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3"/>
          <ellipse class="smyk982-paw-right" cx="68" cy="67" rx="10" ry="8" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3"/>
        ` : isDesk ? `
          <!-- Cozy Wooden Mini-Desk + Waving/Typing Chubby Paws + Inward Laptop + Plant + Warm Chai Mug (image_06e4aa!) -->
          <ellipse class="smyk982-paw-left" cx="25" cy="63" rx="9" ry="11" transform="rotate(-18 25 63)" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3" style="transition:transform 0.06s ease;"/>
          <ellipse class="smyk982-paw-right" cx="72" cy="70" rx="8.5" ry="9" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3" style="transition:transform 0.06s ease;"/>
          <!-- Warm Wooden Desk Tabletop -->
          <ellipse cx="50" cy="84" rx="46" ry="9.5" fill="#e6ccb2" stroke="#b08968" stroke-width="1.2"/>
          <!-- Mini Succulent Plant Pot (Left) -->
          <polygon points="13,78 21,78 19.5,85 14.5,85" fill="#c26d4a" stroke="#7f4f24" stroke-width="0.8"/>
          <path d="M 17 78 C 13 73, 14 70, 17 74 C 17 69, 19 69, 18 74 C 21 71, 21 74, 17 78 Z" fill="#15803d"/>
          <!-- Inward-Facing Silver Mini Laptop (Center) -->
          <polygon points="36,83 62,83 66,86 33,86" fill="#cbd5e1" stroke="#64748b" stroke-width="0.9"/>
          <rect x="40" y="68" width="24" height="16" rx="2.2" transform="skewX(-7)" fill="#f1f5f9" stroke="#64748b" stroke-width="1"/>
          <circle cx="48" cy="76" r="1.8" fill="#ffffff"/>
          <!-- Warm Chai / Coffee Mug (Right) -->
          <rect x="76" y="76" width="8.5" height="9" rx="2" fill="#fffbeb" stroke="#92400e" stroke-width="0.9"/>
          <rect x="77" y="78.5" width="6.5" height="5.5" rx="1" fill="#d97706"/>
          <path d="M 84.5 78 Q 87.5 78 87.5 80.5 Q 87.5 83 84.5 83" fill="none" stroke="#92400e" stroke-width="0.9"/>
        ` : `
          <!-- Waving & Playful Chubby Paws -->
          <ellipse class="smyk982-paw-left" cx="19" cy="56" rx="8.5" ry="11" transform="rotate(-28 19 56)" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3"/>
          <ellipse class="smyk982-paw-right" cx="80" cy="63" rx="8.5" ry="10" transform="rotate(18 80 63)" fill="${ch.fur1}" stroke="${ch.furStroke}" stroke-width="1.3"/>
        `}

        ${hatSvg}
      </svg>`;
  }

  function showBuddyMicroBubbleV982(msgText, ms) {
    const b = document.getElementById('smyk982BuddyMicroBubble');
    if (!b) return;
    b.textContent = msgText;
    b.classList.add('is-shown');
    clearTimeout(b.__t);
    b.__t = setTimeout(() => b.classList.remove('is-shown'), ms || 3800);
  }

  function renderLivingBuddyDesktopPetV982() {
    let dock = document.getElementById('smyk970Muse3dDock');
    if (!dock && document.body) {
      dock = document.createElement('div');
      dock.id = 'smyk970Muse3dDock';
      dock.innerHTML = '<div id="smyk970Muse3dStudioStage"><div class="smyk970-muse-shadow"></div><span id="smyk970MuseTodoBadge" style="display:none;">0</span><span class="smyk970-muse-pill-lbl">Buddy ✨</span></div>';
      dock.onclick = function () {
        if (typeof window.toggleMuse3dStudioPanelV970 === 'function') window.toggleMuse3dStudioPanelV970();
      };
      document.body.appendChild(dock);
    }
    if (!dock) return;
    dock.style.setProperty('display', 'block', 'important');
    dock.style.setProperty('visibility', 'visible', 'important');
    dock.style.setProperty('opacity', '1', 'important');

    const ch = CHARACTERS_982[BUDDY_LIVE.characterId] || CHARACTERS_982.FLUFF_CREAM;
    const act = BUDDY_LIVE.activity || 'DESK';
    const outfit = effectiveOutfitKeyV982();
    const scale = (BUDDY_LIVE.growth && BUDDY_LIVE.growth.scaleFactor) || 1.0;

    dock.setAttribute('data-buddy-pose', act === 'FACE' ? 'FACE' : act);
    dock.classList.toggle('is-edge-peeking', act === 'EDGE_PEEK');
    dock.title = `Buddy (${BUDDY_LIVE.growth.stageTitle} · ${BUDDY_LIVE.weather.outfitLabel}) — Click to open Proactive Hinglish Co-Pilot`;

    const oldPlush = document.getElementById('smyk970MusePlushImg');
    const oldCal = document.getElementById('smyk970MuseCalImg');
    if (oldPlush) oldPlush.style.display = 'none';
    if (oldCal) oldCal.style.display = 'none';

    let stage = document.getElementById('smyk970Muse3dStudioStage') || dock;
    let rig = document.getElementById('smyk982BuddyRig');
    if (!rig) {
      rig = document.createElement('div');
      rig.id = 'smyk982BuddyRig';
      stage.insertBefore(rig, stage.firstChild);

      const bubble = document.createElement('div');
      bubble.id = 'smyk982BuddyMicroBubble';
      dock.appendChild(bubble);

      const qRing = document.createElement('div');
      qRing.id = 'smyk982BuddyQuickHoverActions';
      qRing.innerHTML = `
        <button type="button" title="Pet Buddy (+Joy)" onclick="event.stopPropagation();window.interactWithBuddyV982('PET_HEAD')">🤚</button>
        <button type="button" title="Give Treat (+15 XP)" onclick="event.stopPropagation();window.interactWithBuddyV982('GIVE_TREAT')">🍪</button>
        <button type="button" title="Switch Activity / Pose" onclick="event.stopPropagation();window.cycleBuddyActivityQuickV982()">💻</button>
        <button type="button" title="Toggle Screen Roam vs Corner" onclick="event.stopPropagation();window.toggleBuddyScreenRoamV982()">🏃</button>
      `;
      dock.appendChild(qRing);
    }

    rig.style.transform = `scale(${scale.toFixed(2)})`;
    rig.classList.toggle('is-walking', act === 'WALK');

    if (ch.kind === 'FLUFF_RIG') {
      rig.innerHTML = buildFluffyHoodedBuddySvgV982(ch, act, outfit);
    } else {
      // 3D Studio Plush Pet (`KITTY`, `PUPPY`, `PANDA`, `BUNNY`, `BEAR`)
      const poseInfo = (ch.altPoses && ch.altPoses[act]) ? ch.altPoses[act] : { sprite: ch.sprite, eyes: ch.eyes };
      const dPct = (poseInfo.eyes.r * 2).toFixed(2) + '%';
      rig.innerHTML = `
        <div style="position:relative;width:88px;height:88px;margin:0 auto;">
          <img id="smyk982BuddyBaseSprite" src="${poseInfo.sprite}" alt="Buddy" />
          <div id="smyk982EyeLeft" class="smyk982-eye-socket" style="left:${poseInfo.eyes.lx}%;top:${poseInfo.eyes.ly}%;width:${dPct};height:${dPct};">
            <div class="smyk982-eye-iris"><span class="smyk982-eye-spark1"></span><span class="smyk982-eye-spark2"></span></div>
          </div>
          <div id="smyk982EyeRight" class="smyk982-eye-socket" style="left:${poseInfo.eyes.rx}%;top:${poseInfo.eyes.ry}%;width:${dPct};height:${dPct};">
            <div class="smyk982-eye-iris"><span class="smyk982-eye-spark1"></span><span class="smyk982-eye-spark2"></span></div>
          </div>
          ${act === 'DESK' ? `
            <svg viewBox="0 0 100 32" style="position:absolute;bottom:-5px;left:0;width:100%;height:26px;pointer-events:none;">
              <ellipse cx="50" cy="22" rx="46" ry="8" fill="#e6ccb2" stroke="#b08968" stroke-width="1.2"/>
              <rect x="38" y="8" width="24" height="14" rx="2" fill="#f1f5f9" stroke="#64748b" stroke-width="1"/>
              <rect x="74" y="13" width="8" height="9" rx="2" fill="#d97706" stroke="#92400e" stroke-width="0.9"/>
            </svg>
          ` : ''}
        </div>
      `;
    }

    const pillLbl = dock.querySelector('.smyk970-muse-pill-lbl');
    if (pillLbl) {
      if (BUDDY_LIVE.focusSecondsLeft > 0) {
        const mm = String(Math.floor(BUDDY_LIVE.focusSecondsLeft / 60)).padStart(2, '0');
        const ss = String(BUDDY_LIVE.focusSecondsLeft % 60).padStart(2, '0');
        pillLbl.textContent = `🔮 Buddy ${mm}:${ss}`;
      } else {
        pillLbl.textContent = `Buddy · Lv.${BUDDY_LIVE.growth.level || 3}`;
      }
    }

    startBuddyDesktopPetPhysicsLoopV982();
  }

  function triggerBuddyCheerEmotionV982() {
    const dock = document.getElementById('smyk970Muse3dDock');
    const rig = document.getElementById('smyk982BuddyRig');
    if (dock) {
      dock.classList.remove('smyk982-buddy-cheer');
      void dock.offsetWidth;
      dock.classList.add('smyk982-buddy-cheer');
      setTimeout(() => dock.classList.remove('smyk982-buddy-cheer'), 1300);
    }
    if (rig) {
      rig.classList.add('is-happy-crescent');
      setTimeout(() => rig.classList.remove('is-happy-crescent'), 950);
    }
  }

  function startBuddyDesktopPetPhysicsLoopV982() {
    if (BUDDY_LIVE.rafStarted) return;
    BUDDY_LIVE.rafStarted = true;

    // 1. Track mouse cursor for 60fps rolling eyes & playful gaze
    window.addEventListener('mousemove', (ev) => {
      const dock = document.getElementById('smyk970Muse3dDock');
      if (!dock) return;
      const rect = dock.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.42;
      const dx = ev.clientX - cx;
      const dy = ev.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const strength = Math.min(1, dist / 200);
      BUDDY_LIVE.targetGazeX = (dx / dist) * 2.5 * strength;
      BUDDY_LIVE.targetGazeY = (dy / dist) * 2.0 * strength;
      BUDDY_LIVE.lastMouseMs = Date.now();
    }, { passive: true });

    // 2. DesktopCat / BongoCat Real-Time Keyboard Typing-Paw Sync!
    document.addEventListener('keydown', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      BUDDY_LIVE.lastMouseMs = Date.now();
      BUDDY_LIVE.typingHoldUntilMs = Date.now() + 2600;
      if (BUDDY_LIVE.activity !== 'DESK' && BUDDY_LIVE.activity !== 'FOCUS_ORB') {
        BUDDY_LIVE.activity = 'DESK';
        const dock = document.getElementById('smyk970Muse3dDock');
        if (dock) { dock.style.bottom = '4px'; }
        renderLivingBuddyDesktopPetV982();
      }
      const rig = document.getElementById('smyk982BuddyRig');
      if (rig) {
        BUDDY_LIVE.typingPawToggle = !BUDDY_LIVE.typingPawToggle;
        rig.classList.toggle('is-typing-left', BUDDY_LIVE.typingPawToggle);
        rig.classList.toggle('is-typing-right', !BUDDY_LIVE.typingPawToggle);
        clearTimeout(rig.__typeReset);
        rig.__typeReset = setTimeout(() => {
          rig.classList.remove('is-typing-left', 'is-typing-right');
        }, 160);
      }
      BUDDY_LIVE.keystrokesBurst += 1;
      if (BUDDY_LIVE.keystrokesBurst >= 45) {
        BUDDY_LIVE.keystrokesBurst = 0;
        apiPost982('/api/v982/buddy/interact', { action: 'WORK_XP', xp: 6 }).then((r) => {
          if (r && r.ok && r.profile) BUDDY_LIVE.growth = r.profile.growth;
        }).catch(() => {});
        showBuddyMicroBubbleV982('⌨️ Kya mast flow hai! +6 Focus XP ✨', 2400);
      }
    }, { passive: true });

    // 3. 60fps Rolling Eyes + Screen Walking Physics Loop
    function tickFrame() {
      const now = Date.now();
      const idleSec = (now - BUDDY_LIVE.lastMouseMs) / 1000;
      if (idleSec > 2.5) {
        const t = now / 1000;
        BUDDY_LIVE.targetGazeX = Math.sin(t * 1.4) * 2.2;
        BUDDY_LIVE.targetGazeY = Math.cos(t * 1.1) * 1.3;
      }
      BUDDY_LIVE.curGazeX += (BUDDY_LIVE.targetGazeX - BUDDY_LIVE.curGazeX) * 0.16;
      BUDDY_LIVE.curGazeY += (BUDDY_LIVE.targetGazeY - BUDDY_LIVE.curGazeY) * 0.16;

      // Apply to 3D plush eye sockets
      const gx = BUDDY_LIVE.curGazeX.toFixed(2);
      const gy = BUDDY_LIVE.curGazeY.toFixed(2);
      document.querySelectorAll('#smyk982BuddyRig .smyk982-eye-iris').forEach((el) => {
        el.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      });
      // Apply to SVG Fluffy Hooded Buddy pupils & catchlights!
      document.querySelectorAll('#smyk982FluffSvg .smyk982-fluff-pupil, #smyk982FluffSvg .smyk982-fluff-spark').forEach((el) => {
        el.style.transform = `translate(${gx}px, ${gy}px)`;
      });

      // Gentle Bottom-of-Screen Walking (`Shimeji` roam!) when activity === 'WALK' and panel is closed
      const dock = document.getElementById('smyk970Muse3dDock');
      const panelOpen = Boolean(document.getElementById('smyk970MusePanel'));
      if (dock && BUDDY_LIVE.activity === 'WALK' && BUDDY_LIVE.roamEnabled && !panelOpen && now > BUDDY_LIVE.typingHoldUntilMs) {
        const maxRight = Math.min(window.innerWidth - 150, Math.round(window.innerWidth * 0.72));
        BUDDY_LIVE.screenRightPx += BUDDY_LIVE.walkDir * 0.55;
        if (BUDDY_LIVE.screenRightPx >= maxRight) {
          BUDDY_LIVE.screenRightPx = maxRight;
          BUDDY_LIVE.walkDir = -1;
        } else if (BUDDY_LIVE.screenRightPx <= 12) {
          BUDDY_LIVE.screenRightPx = 12;
          BUDDY_LIVE.walkDir = 1;
        }
        dock.style.setProperty('right', Math.round(BUDDY_LIVE.screenRightPx) + 'px', 'important');
      } else if (dock && BUDDY_LIVE.activity !== 'WALK' && BUDDY_LIVE.activity !== 'EDGE_PEEK') {
        BUDDY_LIVE.screenRightPx = 12;
        dock.style.setProperty('right', '12px', 'important');
      }

      requestAnimationFrame(tickFrame);
    }
    requestAnimationFrame(tickFrame);

    // 4. Organic Double-Blinks
    function scheduleBlink() {
      setTimeout(() => {
        const rig = document.getElementById('smyk982BuddyRig');
        if (rig) {
          rig.classList.add('is-blinking');
          setTimeout(() => rig.classList.remove('is-blinking'), 125);
        }
        scheduleBlink();
      }, 2800 + Math.random() * 2600);
    }
    scheduleBlink();

    // 5. Autonomous Living Activity Scheduler (Walks, Climbs/Peeks Edge, Sits at Laptop Desk, Lies Down)
    const ROAM_SEQUENCE = ['DESK', 'WALK', 'SIT', 'EDGE_PEEK', 'DESK', 'LIE'];
    let seqIdx = 0;
    if (!window.__SMYK_SHELL_V2_ACTIVE) setInterval(() => {
      if (!BUDDY_LIVE.roamEnabled || BUDDY_LIVE.focusSecondsLeft > 0) return;
      if (Date.now() < BUDDY_LIVE.typingHoldUntilMs) return;
      if (document.getElementById('smyk970MusePanel')) return;
      seqIdx = (seqIdx + 1) % ROAM_SEQUENCE.length;
      const nextAct = ROAM_SEQUENCE[seqIdx];
      BUDDY_LIVE.activity = nextAct;
      const dock = document.getElementById('smyk970Muse3dDock');
      if (dock) {
        dock.style.setProperty('bottom', nextAct === 'EDGE_PEEK' ? '26%' : '4px', 'important');
      }
      renderLivingBuddyDesktopPetV982();
      if (nextAct === 'EDGE_PEEK') showBuddyMicroBubbleV982('👀 Peek-a-boo! Sab badhiya chal raha hai! ✨', 3000);
      else if (nextAct === 'LIE') showBuddyMicroBubbleV982('🐾 Thoda cozy stretch... main yahin hoon!', 2800);
    }, 19000);

    // 6. Hydrate Buddy Profile, Growth & Live Outside Weather from Server
    apiGet982('/api/v982/buddy/profile').then((res) => {
      if (res && res.ok) {
        if (res.weather) BUDDY_LIVE.weather = res.weather;
        if (res.profile) {
          if (!localStorage.getItem('smyk982_char_id') && res.profile.characterId) {
            BUDDY_LIVE.characterId = res.profile.characterId;
          }
          if (res.profile.growth) BUDDY_LIVE.growth = res.profile.growth;
          if (res.profile.goalsAndRoutines) BUDDY_LIVE.goalsAndRoutines = res.profile.goalsAndRoutines;
        }
        renderLivingBuddyDesktopPetV982();
      }
    }).catch(() => {});
  }

  // Interactive Desktop Pet Actions
  window.interactWithBuddyV982 = async function (action, extraPayload) {
    const body = Object.assign({ action }, extraPayload || {});
    triggerBuddyCheerEmotionV982();
    try {
      const r = await apiPost982('/api/v982/buddy/interact', body);
      if (r && r.ok && r.profile) {
        BUDDY_LIVE.growth = r.profile.growth || BUDDY_LIVE.growth;
        if (r.profile.characterId) {
          BUDDY_LIVE.characterId = r.profile.characterId;
          localStorage.setItem('smyk982_char_id', BUDDY_LIVE.characterId);
        }
        renderLivingBuddyDesktopPetV982();
        renderProactiveBuddyCopilotPanelV982();
        if (r.cheerHinglish) {
          showBuddyMicroBubbleV982(`💛 ${r.cheerHinglish.slice(0, 58)} (+${r.xpDelta || 5} XP)`, 3600);
        }
      }
    } catch (_e) {}
  };

  window.selectBuddyCharacterV982 = function (charId) {
    if (!CHARACTERS_982[charId]) return;
    BUDDY_LIVE.characterId = charId;
    localStorage.setItem('smyk982_char_id', charId);
    renderLivingBuddyDesktopPetV982();
    renderProactiveBuddyCopilotPanelV982();
    window.interactWithBuddyV982('SELECT_CHARACTER', { characterId: charId });
  };

  window.setBuddyActivityV982 = function (actId) {
    BUDDY_LIVE.activity = actId;
    localStorage.setItem('smyk982_activity', actId);
    const dock = document.getElementById('smyk970Muse3dDock');
    if (dock) {
      dock.style.setProperty('bottom', actId === 'EDGE_PEEK' ? '26%' : '4px', 'important');
    }
    renderLivingBuddyDesktopPetV982();
    triggerBuddyCheerEmotionV982();
    renderProactiveBuddyCopilotPanelV982();
  };

  window.cycleBuddyActivityQuickV982 = function () {
    const order = ['DESK', 'FOCUS_ORB', 'WALK', 'SIT', 'LIE', 'FACE'];
    const next = order[(order.indexOf(BUDDY_LIVE.activity) + 1) % order.length];
    window.setBuddyActivityV982(next);
  };

  window.toggleBuddyScreenRoamV982 = function () {
    BUDDY_LIVE.roamEnabled = !BUDDY_LIVE.roamEnabled;
    localStorage.setItem('smyk982_roam_enabled_v997', BUDDY_LIVE.roamEnabled ? '1' : '0');
    if (BUDDY_LIVE.roamEnabled) {
      BUDDY_LIVE.activity = 'WALK';
      showBuddyMicroBubbleV982('🏃 Screen Roam ON — main screen par ghoomunga!', 3000);
    } else {
      BUDDY_LIVE.activity = 'DESK';
      showBuddyMicroBubbleV982('📌 Corner Co-Pilot ON — main yahin desk par baitha hoon!', 3000);
    }
    renderLivingBuddyDesktopPetV982();
    renderProactiveBuddyCopilotPanelV982();
  };

  window.setBuddyOutfitOverrideV982 = function (outfitKey) {
    BUDDY_LIVE.outfitOverride = outfitKey;
    localStorage.setItem('smyk982_outfit_ovr', outfitKey);
    renderLivingBuddyDesktopPetV982();
    renderProactiveBuddyCopilotPanelV982();
  };

  window.toggleBuddyFocusSprint25mV982 = function () {
    if (BUDDY_LIVE.focusTimerId) {
      clearInterval(BUDDY_LIVE.focusTimerId);
      BUDDY_LIVE.focusTimerId = null;
      BUDDY_LIVE.focusSecondsLeft = 0;
      BUDDY_LIVE.activity = 'DESK';
      renderLivingBuddyDesktopPetV982();
      renderProactiveBuddyCopilotPanelV982();
      return;
    }
    BUDDY_LIVE.focusSecondsLeft = 25 * 60;
    BUDDY_LIVE.activity = 'FOCUS_ORB';
    renderLivingBuddyDesktopPetV982();
    renderProactiveBuddyCopilotPanelV982();
    showBuddyMicroBubbleV982('🔮 25m Focus Sprint Started! Chaliye milkar focus karte hain!', 3800);
    BUDDY_LIVE.focusTimerId = setInterval(() => {
      BUDDY_LIVE.focusSecondsLeft = Math.max(0, BUDDY_LIVE.focusSecondsLeft - 1);
      renderLivingBuddyDesktopPetV982();
      if (BUDDY_LIVE.focusSecondsLeft <= 0) {
        clearInterval(BUDDY_LIVE.focusTimerId);
        BUDDY_LIVE.focusTimerId = null;
        BUDDY_LIVE.activity = 'DESK';
        window.interactWithBuddyV982('COMPLETE_FOCUS_SPRINT');
        speakNaturalHinglishV982('Shabaash dost! Aapka pachees minute ka focus sprint poora ho gaya! Ab do ghoot paani pee lijiye aur muskura dijiye!');
      }
    }, 1000);
  };

  // ==========================================================================
  // PROACTIVE HINGLISH CO-PILOT PANEL (Replaces legacy Muse panel 100%)
  // ==========================================================================
  let buddyTodosCache982 = [];
  async function refreshBuddyTodos982() {
    try {
      const r = await apiGet982('/api/v970/muse/todos');
      if (r && r.ok && Array.isArray(r.items)) buddyTodosCache982 = r.items;
    } catch (_e) {}
  }

  window.toggleMuse3dStudioPanelV970 = async function (forceTab) {
    const existing = document.getElementById('smyk970MusePanel');
    if (existing && !forceTab) {
      existing.remove();
      return;
    }
    if (forceTab) {
      BUDDY_LIVE.copilotTab = forceTab === 'HOW_WHERE' ? 'HOW_WHERE' : (forceTab === 'TODOS' ? 'TODOS' : (forceTab === 'WELL' ? 'CHARACTERS' : 'COPILOT'));
    }
    await refreshBuddyTodos982();
    renderProactiveBuddyCopilotPanelV982(true);
  };

  window.switchBuddyPanelTabV982 = function (t) {
    BUDDY_LIVE.copilotTab = t;
    renderProactiveBuddyCopilotPanelV982(true);
  };

  window.saveBuddyMemoryGoalsV982 = async function () {
    const inp = document.getElementById('smyk982BuddyGoalMemIn');
    const val = inp ? inp.value.trim() : '';
    BUDDY_LIVE.goalsAndRoutines = val;
    localStorage.setItem('smyk982_goals_mem', val);
    await apiPost982('/api/v982/buddy/memory', { goalsAndRoutines: val });
    toast982('🧠 Buddy saved your goals & routine!');
  };

  window.askBuddyProactiveV982 = async function (optPrompt) {
    const inp = document.getElementById('smyk982BuddyPromptIn');
    const q = String(optPrompt || (inp ? inp.value : '') || '').trim();
    if (!q) return;
    if (inp) inp.value = '';
    BUDDY_LIVE.copilotLog.push({ who: 'YOU', text: q });
    renderProactiveBuddyCopilotPanelV982(true);

    const r = await apiPost982('/api/v982/buddy/agent-chat', { query: q }).catch(() => null);
    const reply = (r && (r.replyHinglish || r.reply)) ||
      'Main aapke saath hoon dost!\n• Step 1: Apna exact goal ya Student ID bataiye.\n• Step 2: Main turant usko action steps aur To-Do mein organize kar dunga!';
    if (r && r.growth) BUDDY_LIVE.growth = r.growth;
    BUDDY_LIVE.copilotLog.push({
      who: 'BUDDY',
      text: reply,
      suggestedTodos: (r && r.suggestedTodos) || [],
      needsConfirmation: Boolean(r && r.needsConfirmation),
      quickNav: (r && r.quickNav) || null
    });
    renderLivingBuddyDesktopPetV982();
    renderProactiveBuddyCopilotPanelV982(true);
    speakNaturalHinglishV982(reply);
  };

  window.addSuggestedStepsToTodosV982 = async function (idx) {
    const entry = BUDDY_LIVE.copilotLog[idx];
    const steps = (entry && entry.suggestedTodos) || [];
    for (const s of steps) {
      await apiPost982('/api/v970/muse/todos', { action: 'ADD', title: s, dueTime: 'Today' });
    }
    await refreshBuddyTodos982();
    window.interactWithBuddyV982('WORK_XP', { xp: 10 });
    toast982(`✅ Added ${steps.length} action step(s) to your Reminders!`);
    BUDDY_LIVE.copilotTab = 'TODOS';
    renderProactiveBuddyCopilotPanelV982(true);
  };

  window.addBuddyManualTodoV982 = async function () {
    const tEl = document.getElementById('smyk982TodoTitleIn');
    const dEl = document.getElementById('smyk982TodoTimeIn');
    const title = tEl ? tEl.value.trim() : '';
    if (!title) return;
    await apiPost982('/api/v970/muse/todos', { action: 'ADD', title, dueTime: (dEl && dEl.value.trim()) || '5:00 PM' });
    if (tEl) tEl.value = '';
    await refreshBuddyTodos982();
    window.interactWithBuddyV982('WORK_XP', { xp: 8 });
    renderProactiveBuddyCopilotPanelV982(true);
  };

  window.toggleBuddyTodoDoneV982 = async function (todoId) {
    await apiPost982('/api/v970/muse/todos', { action: 'TOGGLE', todoId });
    await refreshBuddyTodos982();
    window.interactWithBuddyV982('WORK_XP', { xp: 12 });
    renderProactiveBuddyCopilotPanelV982(true);
  };

  window.deleteBuddyTodoV982 = async function (todoId) {
    await apiPost982('/api/v970/muse/todos', { action: 'DELETE', todoId });
    await refreshBuddyTodos982();
    renderProactiveBuddyCopilotPanelV982(true);
  };

  function formatBuddyStructuredTextHtml(raw) {
    return esc(raw).split('\n').map((ln) => {
      const t = ln.trim();
      if (t.startsWith('•')) {
        return `<div style="margin-top:4px;padding-left:4px;font-weight:700;color:#0f172a;">${t}</div>`;
      }
      return `<div>${t}</div>`;
    }).join('');
  }

  function renderProactiveBuddyCopilotPanelV982(allowCreate) {
    let p = document.getElementById('smyk970MusePanel');
    if (!p) {
      if (!allowCreate) return;
      p = document.createElement('div');
      p.id = 'smyk970MusePanel';
      p.style.cssText = 'position:fixed;background:#ffffff;border-radius:20px;border:1.5px solid #7dd3fc;box-shadow:0 22px 54px rgba(15,23,42,0.24);overflow:hidden;';
      document.body.appendChild(p);
    }

    const g = BUDDY_LIVE.growth || { level: 3, xpInLevel: 20, ageDays: 5, stageTitle: '🌼 Desk Explorer' };
    const openTodosCnt = buddyTodosCache982.filter((x) => !x.done).length;
    const tab = BUDDY_LIVE.copilotTab || 'COPILOT';

    p.innerHTML = `
      <!-- Header: Buddy Proactive Hinglish Co-Pilot + Live Growth Level + Stop Audio -->
      <div style="padding:11px 14px;background:linear-gradient(135deg,#fffbeb 0%,#e0f2fe 100%);border-bottom:1px solid #bae6fd;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="display:flex;align-items:center;gap:6px;">
            <strong style="font-size:14.5px;font-weight:900;color:#0f172a;">Buddy — Proactive Hinglish Co-Pilot</strong>
            <span style="font-size:10.5px;font-weight:900;padding:1.5px 7px;border-radius:999px;background:#0284c7;color:#fff;">Lv.${g.level}</span>
          </div>
          <div style="font-size:11px;color:#0369a1;font-weight:800;margin-top:2px;">
            ${esc(g.stageTitle)} · Day ${g.ageDays || 1} · ${esc(BUDDY_LIVE.weather.outfitLabel || '☀️ Cozy')}
          </div>
        </div>
        <div style="display:flex;gap:5px;align-items:center;">
          <button type="button" id="smyk982BuddyHdrStopBtn" data-smyk982-stop-btn="1" onclick="window.stopAllPortalAudioV982()"
            style="display:${AUDIO_BUS_982.speaking ? 'inline-flex' : 'none'};border:none;background:#ef4444;color:#fff;border-radius:9px;padding:5px 9px;font-size:11.2px;font-weight:900;cursor:pointer;">
            ⏹ Stop
          </button>
          <button type="button" onclick="document.getElementById('smyk970MusePanel').remove()"
            style="border:none;background:#0f172a;color:#fff;border-radius:9px;padding:5px 9px;font-size:11.5px;font-weight:900;cursor:pointer;">✕</button>
        </div>
      </div>

      <!-- Living Growth Progress Bar + Quick Pet / Treat / Focus Sprint Strip -->
      <div style="padding:7px 12px;background:#f8fafc;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div style="flex:1;">
          <div style="display:flex;justify-content:space-between;font-size:10px;font-weight:800;color:#475569;margin-bottom:2px;">
            <span>🌱 Living Growth XP</span>
            <span>${g.xpInLevel || 20}/100 XP → Lv.${(g.level || 3) + 1}</span>
          </div>
          <div style="height:6px;border-radius:999px;background:#e2e8f0;overflow:hidden;">
            <div style="height:100%;width:${Math.max(8, g.xpInLevel || 20)}%;background:linear-gradient(90deg,#10b981,#0284c7,#8b5cf6);"></div>
          </div>
        </div>
        <div style="display:flex;gap:4px;">
          <button type="button" onclick="window.interactWithBuddyV982('PET_HEAD')" title="Pet Buddy" style="padding:4px 8px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-size:11px;font-weight:800;cursor:pointer;">🤚 Pet</button>
          <button type="button" onclick="window.interactWithBuddyV982('GIVE_TREAT')" title="Give Treat (+15 XP)" style="padding:4px 8px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-size:11px;font-weight:800;cursor:pointer;">🍪 Treat</button>
          <button type="button" onclick="window.toggleBuddyFocusSprint25mV982()" style="padding:4px 9px;border-radius:8px;border:none;background:${BUDDY_LIVE.focusSecondsLeft > 0 ? '#dc2626' : '#7c3aed'};color:#fff;font-size:11px;font-weight:900;cursor:pointer;">
            ${BUDDY_LIVE.focusSecondsLeft > 0 ? '⏹ End Focus' : '🔮 25m Focus'}
          </button>
        </div>
      </div>

      <!-- 3 Clean Co-Pilot Tabs -->
      <div style="display:flex;gap:5px;padding:8px 12px;border-bottom:1px solid #f1f5f9;">
        ${[
          ['COPILOT', '🚀 Co-Pilot'],
          ['HOW_WHERE', '🧭 How & Where (64)'],
          ['TODOS', `✅ To-Dos (${openTodosCnt})`],
          ['CHARACTERS', '🐾 Pet & Poses']
        ].map(([k, lbl]) => `
          <button type="button" onclick="window.switchBuddyPanelTabV982('${k}')"
            style="flex:1;padding:6px 6px;border-radius:999px;border:1.5px solid ${tab === k ? '#0284c7' : '#cbd5e1'};background:${tab === k ? '#0284c7' : '#fff'};color:${tab === k ? '#fff' : '#334155'};font-size:11.2px;font-weight:900;cursor:pointer;">
            ${lbl}
          </button>
        `).join('')}
      </div>

      <div style="padding:11px 13px;max-height:385px;overflow-y:auto;">
        ${tab === 'COPILOT' ? `
          <!-- Personal Memory Context Bar -->
          <div style="display:flex;gap:5px;margin-bottom:8px;align-items:center;">
            <input id="smyk982BuddyGoalMemIn" value="${esc(BUDDY_LIVE.goalsAndRoutines || '')}" placeholder="🧠 My Goal / Routine (e.g. Close 5 hot leads & zero overdue dues)..."
              onkeydown="if(event.key==='Enter')window.saveBuddyMemoryGoalsV982()"
              style="flex:1;padding:6px 9px;border-radius:9px;border:1px solid #cbd5e1;font-size:11.2px;background:#f8fafc;" />
            <button type="button" onclick="window.saveBuddyMemoryGoalsV982()" style="padding:6px 9px;border-radius:9px;border:none;background:#0f766e;color:#fff;font-size:11px;font-weight:800;cursor:pointer;">Save</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;max-height:215px;overflow-y:auto;margin-bottom:8px;padding-right:2px;">
            ${BUDDY_LIVE.copilotLog.slice(-6).map((m, idx, arr) => {
              const realIdx = BUDDY_LIVE.copilotLog.length - arr.length + idx;
              const isBuddy = m.who === 'BUDDY';
              return `
                <div style="align-self:${isBuddy ? 'flex-start' : 'flex-end'};max-width:94%;padding:8px 11px;border-radius:13px;background:${isBuddy ? '#f0f9ff' : '#0284c7'};color:${isBuddy ? '#0f172a' : '#fff'};border:${isBuddy ? '1px solid #bae6fd' : 'none'};font-size:11.8px;line-height:1.42;">
                  ${isBuddy ? formatBuddyStructuredTextHtml(m.text) : esc(m.text)}
                  ${isBuddy ? `
                    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">
                      <button type="button" onclick="window.speakMuseHinglishVoiceV970(${JSON.stringify(m.text).replace(/"/g, '&quot;')}, this)"
                        style="padding:3px 8px;border-radius:999px;border:1px solid #7dd3fc;background:#fff;color:#0369a1;font-size:10.5px;font-weight:800;cursor:pointer;">🔊 Hinglish Voice</button>
                      ${(m.suggestedTodos && m.suggestedTodos.length) ? `
                        <button type="button" onclick="window.addSuggestedStepsToTodosV982(${realIdx})"
                          style="padding:3px 8px;border-radius:999px;border:none;background:#059669;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">+ Add to To-Dos</button>
                      ` : ''}
                      ${m.needsConfirmation ? `
                        <button type="button" onclick="window.askBuddyProactiveV982('Confirmed — please open the screen so I can review carefully')"
                          style="padding:3px 8px;border-radius:999px;border:none;background:#d97706;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">✓ Confirm Action</button>
                      ` : ''}
                      ${m.quickNav ? `
                        <button type="button" onclick="if(window.navV700)window.navV700('${esc(m.quickNav.tab)}', ${m.quickNav.subTab ? "'" + esc(m.quickNav.subTab) + "'" : 'undefined'})"
                          style="padding:3px 8px;border-radius:999px;border:none;background:#2563eb;color:#fff;font-size:10.5px;font-weight:800;cursor:pointer;">${esc(m.quickNav.label)} →</button>
                      ` : ''}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>

          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:7px;">
            <button type="button" onclick="window.askBuddyProactiveV982('Mera aaj ka 3-step focus action plan banao')" style="padding:3px 8px;border-radius:999px;border:1px solid #bae6fd;background:#f0f9ff;color:#0369a1;font-size:10.6px;font-weight:800;cursor:pointer;">🎯 Aaj Ka Action Plan</button>
            <button type="button" onclick="window.askBuddyProactiveV982('Due Desk aur Audit Desk fast inline kaise update karein?')" style="padding:3px 8px;border-radius:999px;border:1px solid #bae6fd;background:#f0f9ff;color:#0369a1;font-size:10.6px;font-weight:800;cursor:pointer;">⚡ Fast Inline Desk</button>
            <button type="button" onclick="window.speakMuseHinglishVoiceV970('Shabaash dost! Aap bahut achha kaam kar rahe ho!', this)" style="padding:3px 8px;border-radius:999px;border:none;background:#059669;color:#fff;font-size:10.6px;font-weight:800;cursor:pointer;">👍 Play Buddy Hinglish Boost</button>
          </div>

          <div style="display:flex;gap:6px;">
            <input id="smyk982BuddyPromptIn" placeholder="Tell Buddy your goal in Hinglish (e.g. Aaj ke tasks organize karo)..."
              onkeydown="if(event.key==='Enter')window.askBuddyProactiveV982()"
              style="flex:1;padding:8px 10px;border-radius:10px;border:1.5px solid #cbd5e1;font-size:12px;" />
            <button type="button" onclick="window.askBuddyProactiveV982()"
              style="padding:8px 13px;border-radius:10px;border:none;background:#0284c7;color:#fff;font-size:12px;font-weight:900;cursor:pointer;">Go</button>
          </div>
        ` : tab === 'HOW_WHERE' ? `
          ${typeof window.renderAskBuddyHowAndWhereTabV1045 === 'function' ? window.renderAskBuddyHowAndWhereTabV1045() : '<div style="padding:12px;font-size:12px;">Loading 64 How &amp; Where Guides...</div>'}
        ` : tab === 'TODOS' ? `
          <div style="display:flex;gap:6px;margin-bottom:9px;">
            <input id="smyk982TodoTitleIn" placeholder="Add action step or reminder..." onkeydown="if(event.key==='Enter')window.addBuddyManualTodoV982()" style="flex:1;padding:7px 9px;border-radius:9px;border:1.5px solid #cbd5e1;font-size:12px;" />
            <input id="smyk982TodoTimeIn" placeholder="5:00 PM" style="width:74px;padding:7px 7px;border-radius:9px;border:1.5px solid #cbd5e1;font-size:11.5px;" />
            <button type="button" onclick="window.addBuddyManualTodoV982()" style="padding:7px 11px;border-radius:9px;border:none;background:#059669;color:#fff;font-weight:900;font-size:12px;cursor:pointer;">+ Add</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${buddyTodosCache982.map((td) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:7px 10px;border-radius:10px;border:1px solid #e2e8f0;background:${td.done ? '#f8fafc' : '#fff'};">
                <label style="display:flex;align-items:center;gap:7px;font-size:12px;font-weight:700;cursor:pointer;text-decoration:${td.done ? 'line-through' : 'none'};color:${td.done ? '#94a3b8' : '#0f172a'};">
                  <input type="checkbox" ${td.done ? 'checked' : ''} onchange="window.toggleBuddyTodoDoneV982('${esc(td.todoId)}')" />
                  <span>${esc(td.title)} <span style="font-size:10.5px;color:#0284c7;">(${esc(td.dueTime || 'Today')})</span></span>
                </label>
                <button type="button" onclick="window.deleteBuddyTodoV982('${esc(td.todoId)}')" style="border:none;background:transparent;color:#94a3b8;font-weight:900;cursor:pointer;">✕</button>
              </div>
            `).join('') || '<div style="font-size:12px;color:#64748b;text-align:center;padding:14px;">All clear! Ask Buddy on the Co-Pilot tab to turn any goal into action steps.</div>'}
          </div>
        ` : `
          <!-- Character Picker (8 Companions!) + Screen Activities + Weather Wardrobe -->
          <div style="font-size:11.5px;font-weight:900;color:#0f172a;margin-bottom:6px;">🐾 Choose Your Favorite Companion Character:</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:11px;">
            ${Object.values(CHARACTERS_982).map((c) => `
              <button type="button" onclick="window.selectBuddyCharacterV982('${c.id}')"
                style="padding:7px 9px;border-radius:10px;border:1.5px solid ${BUDDY_LIVE.characterId === c.id ? '#0284c7' : '#e2e8f0'};background:${BUDDY_LIVE.characterId === c.id ? '#e0f2fe' : '#fff'};font-size:11.6px;font-weight:800;color:#0f172a;text-align:left;cursor:pointer;">
                ${c.label}
              </button>
            `).join('')}
          </div>

          <div style="font-size:11.5px;font-weight:900;color:#0f172a;margin-bottom:6px;">🎬 Desktop Pet Activity &amp; Screen Roaming:</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:11px;">
            ${[
              ['DESK', '💻 Laptop Desk (Typing Sync)'],
              ['FOCUS_ORB', '🔮 Focus Power Orb'],
              ['WALK', '🏃 Walk Screen'],
              ['EDGE_PEEK', '👀 Border Peek'],
              ['SIT', '🧸 Sit'],
              ['LIE', '🐾 Lie Down'],
              ['FACE', '😊 Just Face']
            ].map(([aid, albl]) => `
              <button type="button" onclick="window.setBuddyActivityV982('${aid}')"
                style="padding:4px 9px;border-radius:999px;border:1px solid ${BUDDY_LIVE.activity === aid ? '#7c3aed' : '#cbd5e1'};background:${BUDDY_LIVE.activity === aid ? '#7c3aed' : '#fff'};color:${BUDDY_LIVE.activity === aid ? '#fff' : '#334155'};font-size:11px;font-weight:800;cursor:pointer;">
                ${albl}
              </button>
            `).join('')}
            <button type="button" onclick="window.toggleBuddyScreenRoamV982()"
              style="padding:4px 9px;border-radius:999px;border:1px solid #059669;background:${BUDDY_LIVE.roamEnabled ? '#dcfce7' : '#fff'};color:#065f46;font-size:11px;font-weight:900;cursor:pointer;">
              ${BUDDY_LIVE.roamEnabled ? '↻ Auto-Roam: ON' : '📌 Auto-Roam: Paused'}
            </button>
          </div>

          <div style="font-size:11.5px;font-weight:900;color:#0f172a;margin-bottom:6px;">👕 Weather &amp; Seasonal Wardrobe:</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            ${[
              ['AUTO_WEATHER', `🌤️ Live Outside (${BUDDY_LIVE.weather.tempC || 18}°C)`],
              ['STRAW_HAT_OVERALLS', '👒 Straw Hat & Overalls'],
              ['WINTER_COZY', '🧣 Cozy Winter Beanie'],
              ['RAIN_UMBRELLA', '☔ Yellow Rain Umbrella'],
              ['NONE', '✨ Natural Fluffy']
            ].map(([ok, olbl]) => `
              <button type="button" onclick="window.setBuddyOutfitOverrideV982('${ok}')"
                style="padding:4px 9px;border-radius:999px;border:1px solid ${BUDDY_LIVE.outfitOverride === ok ? '#0284c7' : '#cbd5e1'};background:${BUDDY_LIVE.outfitOverride === ok ? '#0284c7' : '#fff'};color:${BUDDY_LIVE.outfitOverride === ok ? '#fff' : '#334155'};font-size:11px;font-weight:800;cursor:pointer;">
                ${olbl}
              </button>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  // ==========================================================================
  // 6. ORIGINAL VIBRANT RIGHT-EDGE DOCK — 90% HIDDEN (10% PEEK) & HOVER SLIDE-OUT
  // ==========================================================================
  function compactRightEdgeDockV982() {
    const strayCourses = document.getElementById('smyk960RightEdgeCoursesBtn');
    if (strayCourses) strayCourses.remove();

    const oldTuckBtn = document.getElementById('smyk982DockTuckToggle');
    if (oldTuckBtn) oldTuckBtn.remove();

    const dock = document.getElementById('smyk700RightEdgeDock');
    if (!dock) return;
    if (dock.classList.contains('smyk982-dock-tucked')) dock.classList.remove('smyk982-dock-tucked');
    if (dock.getAttribute('data-smyk994-peek-dock') !== '1') dock.setAttribute('data-smyk994-peek-dock', '1');
  }

  // ==========================================================================
  // 7. ZERO SHEET NAMES, SUBSHEET NAMES, OR COLUMN COORDINATES IN VISIBLE UI
  // ==========================================================================
  const SHEET_JARGON_REPLACEMENTS_982 = [
    [/ADMISSIONS-2026\s*SINGLE\s*ACTIVE\s*MASTER\s*[·•-]*\s*ZERO\s*RETIRED\s*SHEET\s*READS\/WRITES/gi, 'LIVE UNIFIED STUDENT ENROLLMENT LEDGER'],
    [/Admissions-2026\s*Master\s*Intelligence\s*&\s*4-Stream\s*Command/gi, 'Student Enrollment Overview & Program Streams'],
    [/ACTIVE\s*ENROLLED\s*\(ADMISSIONS-2026\)/gi, 'ACTIVE ENROLLED STUDENTS'],
    [/Top\s*Courses\s*Across\s*4\s*Admissions-2026\s*Tabs/gi, 'Top Courses Across Program Streams'],
    [/Across\s*4\s*Active\s*Stream\s*Tabs/gi, 'Across All Program Streams'],
    [/Reconciled\s*NEW\s*\+\s*DUE\s*Ledgers/gi, 'Verified Admission & Installment Receipts'],
    [/Counselor\s*\(Col\s*Y\)/gi, 'Counselor'],
    [/Course\s*&\s*Tab\b/gi, 'Course & Stream'],
    [/📑\s*Tab:\s*Samyak\b/gi, '🎓 Stream: IT, Coding & Accounts'],
    [/📑\s*Tab:\s*Distance\b/gi, '🎓 Stream: University & Distance'],
    [/📑\s*Tab:\s*English\b/gi, '🎓 Stream: Spoken English & PD'],
    [/📑\s*Tab:\s*RS-CIT\b/gi, '🎓 Stream: Govt. Digital Literacy'],
    [/Cols?\s*A:AL[^<\n]*/gi, 'Unified Student Records, Fee Attribution & Working Desks'],
    [/Synced\s*(?:Directly\s*)?with\s*Admissions-2026\s*\([^)]*\)/gi, 'Live Multi-Row Working Queue'],
    [/queued\s*Admissions-2026\s*sync/gi, 'saved to live student records'],
    [/\bAdmissions-2026\b/gi, 'Student Master'],
    [/\bBookings_Dropout_2026\b/gi, 'Enrollment & Retention Summary'],
    [/\b2026\s*Fees\s*Received\s*Form(?:\s*\(Responses\))?/gi, 'Fee Receipts Ledger'],
    [/\bSamyak\s*Fees\s*Inevestment\s*Structure\b/gi, 'Official Course Fee Catalog'],
    [/\bHisab\s*Kitab\b/gi, 'Branch Cash Settlement'],
    [/\b_Master_Cycle\b/gi, 'Settlement Summary'],
    [/\b_Portal_Access\b/gi, 'User Permissions'],
    [/\b_Unique_UTR_Ledger\b/gi, 'Verified Payment References'],
    [/\bPortal_Correction_Queue\b/gi, 'Corrections Queue'],
    [/\(\s*Cols?\s*[A-Z]{1,2}\s*(?::|\.\.)\s*[A-Z]{1,2}[^)]*\)/gi, '']
  ];

  function humanizePortalLabelsZeroSheetNamesV982(rootEl) {
    const root = rootEl || document.getElementById('smyk700AppleOsStage') || document.body;
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const v = node.nodeValue;
        if (!v || v.length < 4) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA' || tag === 'CODE' || tag === 'OPTION') return NodeFilter.FILTER_REJECT;
        if (p.closest('#smyk982AdminDropdownStudio')) return NodeFilter.FILTER_REJECT;
        if (/Admissions-2026|Hisab\s*Kitab|Cols?\s+[A-Z]|Tab:\s*(?:Samyak|Distance|English|RS-CIT)|Bookings_Dropout|_Master_Cycle|_Portal_Access|_Unique_UTR|Inevestment|\bMUSE\b|\bMuse\b|\bSakhi\b/i.test(v)) {
          return NodeFilter.FILTER_ACCEPT;
        }
        return NodeFilter.FILTER_REJECT;
      }
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (let i = 0; i < nodes.length; i++) {
      let txt = nodes[i].nodeValue;
      for (const [rx, rep] of SHEET_JARGON_REPLACEMENTS_982) txt = txt.replace(rx, rep);
      txt = txt
        .replace(/\bMUSE\s*✨/g, 'Buddy ✨')
        .replace(/\bMUSE\b/g, 'Buddy')
        .replace(/\bMuse\b/gi, 'Buddy')
        .replace(/\bSakhi\b/g, 'Buddy');
      if (txt !== nodes[i].nodeValue) nodes[i].nodeValue = txt;
    }
  }

  // ==========================================================================
  // 8 & 9. LIVE MASTER DROPDOWNS & CONSTRAINTS + SEPARATE STUDENT vs FRANCHISE
  //        B2B LEAD MECHANISMS + ADMIN TAB CONFIGURATOR STUDIO
  // ==========================================================================
  window.SAMYAK_MASTER_DROPDOWNS_V982 = {
    loaded: false,
    catalogs: {},
    constraints: {},
    selectedAdminCatalog: 'STUDENT_COURSES',
    adminOptionFilterQ: ''
  };

  async function ensureMasterDropdownsLoadedV982(force) {
    const reg = window.SAMYAK_MASTER_DROPDOWNS_V982;
    if (reg.loaded && !force) return reg;
    try {
      const r = await apiGet982('/api/v982/dropdowns-constraints');
      if (r && r.ok && r.catalogs) {
        reg.catalogs = r.catalogs;
        reg.constraints = r.constraints || {};
        reg.updatedAtIst = r.updatedAtIst;
        reg.updatedBy = r.updatedBy;
        reg.loaded = true;
      }
    } catch (_e) {}
    return reg;
  }

  window.getMasterCatalogOptionsV982 = function (catalogKey, fallbackList) {
    const cat = window.SAMYAK_MASTER_DROPDOWNS_V982.catalogs[catalogKey];
    if (cat && Array.isArray(cat.options) && cat.options.length) return cat.options;
    return fallbackList || [];
  };

  window.buildStandardDropdownOptionsHtmlV982 = function (catalogKey, selectedVal, placeholderText) {
    const cat = window.SAMYAK_MASTER_DROPDOWNS_V982.catalogs[catalogKey];
    const opts = (cat && Array.isArray(cat.options)) ? cat.options : [];
    const defVal = selectedVal !== undefined && selectedVal !== null && selectedVal !== ''
      ? selectedVal
      : ((cat && cat.defaultOption) || '');
    const ph = placeholderText ? `<option value="">${esc(placeholderText)}</option>` : '';
    return ph + opts.map((o) => `<option value="${esc(o)}" ${String(defVal).toLowerCase() === String(o).toLowerCase() ? 'selected' : ''}>${esc(o)}</option>`).join('');
  };

  function canCreateFranchiseB2bLeadV982() {
    const v = getViewer982();
    if (!v || v.isPartner) return false;
    if (v.isEffectiveCmd || v.isCmd || v.isRealAuthCmd) return true;
    if (typeof window.canViewerSeeFranchiseB2bLeadsV854 === 'function') {
      return Boolean(window.canViewerSeeFranchiseB2bLeadsV854(v));
    }
    return Boolean(v.isFranchiseTeamMember || v.isFranchiseTeam);
  }

  function canCreateStudentLeadV982() {
    const v = getViewer982();
    if (!v) return false;
    if (v.isEffectiveCmd || v.isCmd || v.isRealAuthCmd) return true;
    if (v.isFranchiseTeamMember || v.isFranchiseTeam || (typeof window.isFranchiseTeamMemberUi === 'function' && window.isFranchiseTeamMemberUi(v))) {
      return false;
    }
    return true;
  }

  function buildScopedBranchesHtmlV982(selectedBranch) {
    const v = getViewer982();
    const allowed = (!v.canViewAllBranches && Array.isArray(v.allowedBranches) && v.allowedBranches.length)
      ? v.allowedBranches
      : window.getMasterCatalogOptionsV982('ACTIVE_BRANCHES', ((window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.allBranchesList) || ['RJ - Jaipur - Vaishali Nagar']));
    const sel = selectedBranch || allowed[0] || '';
    return allowed.map((b) => `<option value="${esc(b)}" ${b === sel ? 'selected' : ''}>${esc(b)}</option>`).join('');
  }

  function upgradeInlineLeadsBarToStandardDropdownsV982() {
    const bar = document.getElementById('smyk970InlineLeadEnquiryBar');
    if (!bar || !window.SAMYAK_MASTER_DROPDOWNS_V982.loaded) return;
    const courseEl = document.getElementById('smyk970IlCourse');
    if (courseEl && courseEl.tagName === 'INPUT') {
      const sel = document.createElement('select');
      sel.id = 'smyk970IlCourse';
      sel.className = 'filter700-select';
      sel.style.cssText = 'width:100%;min-width:0;';
      sel.innerHTML = window.buildStandardDropdownOptionsHtmlV982('STUDENT_COURSES', '', 'Select Standard Course *');
      courseEl.replaceWith(sel);
    }
    const srcEl = document.getElementById('smyk970IlSource');
    if (srcEl && srcEl.tagName === 'SELECT' && !srcEl.__v982StdSynced) {
      srcEl.innerHTML = window.buildStandardDropdownOptionsHtmlV982('STUDENT_ENQUIRY_SOURCES', 'Walk-In');
      srcEl.__v982StdSynced = true;
    }
  }

  let activeLeadMechanismModal982 = 'STUDENT_COURSE';

  window.openUnifiedStandardLeadModalV982 = async function (preferredMechanism) {
    await ensureMasterDropdownsLoadedV982(false);
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    const canFran = canCreateFranchiseB2bLeadV982();
    const canStu = canCreateStudentLeadV982();

    if (canFran && !canStu) activeLeadMechanismModal982 = 'FRANCHISE_B2B';
    else if (canStu && !canFran) activeLeadMechanismModal982 = 'STUDENT_COURSE';
    else if (preferredMechanism === 'FRANCHISE_B2B' && canFran) activeLeadMechanismModal982 = 'FRANCHISE_B2B';
    else if (preferredMechanism === 'STUDENT_COURSE' && canStu) activeLeadMechanismModal982 = 'STUDENT_COURSE';
    else activeLeadMechanismModal982 = (activeTab === 'FRANCHISE' && canFran) ? 'FRANCHISE_B2B' : 'STUDENT_COURSE';

    renderUnifiedStandardLeadModalDomV982();
  };

  window.openInlineNewLeadEnquiryV970 = function () { return window.openUnifiedStandardLeadModalV982(); };
  window.smyk854OpenQuickAddModal = function () { return window.openUnifiedStandardLeadModalV982('FRANCHISE_B2B'); };
  window.switchLeadMechanismModalV982 = function (mech) {
    if (mech === 'FRANCHISE_B2B' && !canCreateFranchiseB2bLeadV982()) return;
    if (mech !== 'FRANCHISE_B2B' && !canCreateStudentLeadV982()) return;
    activeLeadMechanismModal982 = mech;
    renderUnifiedStandardLeadModalDomV982();
  };

  window.checkModalFranchiseTerritoryV982 = async function () {
    const city = ((document.getElementById('smyk982FlCity') || {}).value || '').trim();
    const state = ((document.getElementById('smyk982FlState') || {}).value || '').trim();
    const badgeEl = document.getElementById('smyk982FlTerritoryBadge');
    if (!badgeEl || !city) return;
    try {
      const r = await apiGet982(`/api/v982/franchise/territory-check?city=${encodeURIComponent(city)}&state=${encodeURIComponent(state)}`);
      if (r && r.ok) {
        badgeEl.textContent = r.badge;
        badgeEl.style.background = r.status === 'ZONE_REVIEW_REQUIRED' ? '#fef3c7' : '#ecfdf5';
        badgeEl.style.color = r.status === 'ZONE_REVIEW_REQUIRED' ? '#92400e' : '#065f46';
      }
    } catch (_e) {}
  };

  function renderUnifiedStandardLeadModalDomV982() {
    let m = document.getElementById('smyk970InlineLeadModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'smyk970InlineLeadModal';
      m.style.cssText = 'position:fixed;inset:0;z-index:10050;background:rgba(15,23,42,0.56);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:14px;';
      m.onclick = (e) => { if (e.target === m) m.remove(); };
      document.body.appendChild(m);
    }

    const canFran = canCreateFranchiseB2bLeadV982();
    const isFran = activeLeadMechanismModal982 === 'FRANCHISE_B2B' && canFran;
    const todayYmd = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    const reqDigits = Number(((window.SAMYAK_MASTER_DROPDOWNS_V982.constraints.mobileDigitsExact) || {}).value || 10);

    m.innerHTML = `
      <div style="background:#ffffff;border-radius:18px;max-width:720px;width:100%;max-height:90vh;overflow-y:auto;padding:18px 20px;box-shadow:0 24px 60px rgba(15,23,42,0.32);border:1.5px solid ${isFran ? '#7c3aed' : '#10b981'};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
          <div>
            ${canFran ? `
              <div style="display:inline-flex;gap:4px;padding:3px;border-radius:999px;background:#f1f5f9;border:1px solid #cbd5e1;margin-bottom:8px;">
                <button type="button" onclick="window.switchLeadMechanismModalV982('STUDENT_COURSE')"
                  style="padding:5px 12px;border-radius:999px;border:none;font-size:11.8px;font-weight:900;cursor:pointer;background:${!isFran ? '#059669' : 'transparent'};color:${!isFran ? '#fff' : '#334155'};">
                  🎓 Student Course Lead
                </button>
                <button type="button" onclick="window.switchLeadMechanismModalV982('FRANCHISE_B2B')"
                  style="padding:5px 12px;border-radius:999px;border:none;font-size:11.8px;font-weight:900;cursor:pointer;background:${isFran ? '#7c3aed' : 'transparent'};color:${isFran ? '#fff' : '#334155'};">
                  🤝 Franchise Partner B2B Lead
                </button>
              </div>
            ` : `<span style="background:#ecfdf5;color:#047857;font-size:11px;font-weight:900;padding:3px 9px;border-radius:999px;border:1px solid #a7f3d0;">🎓 STANDARD STUDENT LEAD ENQUIRY</span>`}
            <h3 style="margin:2px 0 0;font-size:17.5px;font-weight:900;color:#0f172a;">
              ${isFran ? '🤝 New Franchise Partner B2B Expansion Lead' : '🎓 New Student Course Enquiry (Standard Dropdowns)'}
            </h3>
            <div style="font-size:11.6px;color:#475569;margin-top:2px;">
              ${isFran
                ? 'Dedicated B2B Investor Qualification, Territory Exclusivity Check & Franchise CRM Pipeline (74138.50777)'
                : 'Uses official Standard Dropdowns & Constraints configured under Admin Tab (Separate from Admission Form)'}
            </div>
          </div>
          <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;" onclick="document.getElementById('smyk970InlineLeadModal').remove()">✕</button>
        </div>

        ${!isFran ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Student Full Name *
              <input id="smyk982SlName" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Aarav Verma" />
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">${reqDigits}-Digit Mobile *
              <input id="smyk982SlMob" class="filter700-input" maxlength="${reqDigits}" style="width:100%;margin-top:3px;" placeholder="${reqDigits}-digit Indian mobile" />
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Course Interest * (Standard Dropdown)
              <select id="smyk982SlCourse" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('STUDENT_COURSES', '', '— Select Official Course —')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Enquiry Source * (Standard Dropdown)
              <select id="smyk982SlSource" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('STUDENT_ENQUIRY_SOURCES')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Branch / Center *
              <select id="smyk982SlBranch" class="filter700-select" style="width:100%;margin-top:3px;">
                ${buildScopedBranchesHtmlV982()}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Preferred Batch Slot / Mode
              <select id="smyk982SlSlot" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('STUDENT_BATCH_SLOTS')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Initial Lead Stage
              <select id="smyk982SlStage" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('STUDENT_LEAD_STAGES')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Next Follow-Up Date
              <input id="smyk982SlFup" type="date" class="filter700-input" value="${todayYmd}" style="width:100%;margin-top:3px;" />
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Student Email (Optional)
              <input id="smyk982SlEmail" type="email" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="student@gmail.com" />
            </label>
          </div>
          <label style="display:block;font-size:12px;font-weight:800;color:#0f172a;margin-top:10px;">Counselling & Career Goal Notes
            <input id="smyk982SlNotes" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Career goal, parent visit slot, scholarship / No-Cost EMI interest..." />
          </label>
        ` : `
          <div id="smyk982FlTerritoryBadge" style="padding:7px 11px;border-radius:10px;background:#ecfdf5;color:#065f46;border:1px solid #a7f3d0;font-size:11.8px;font-weight:800;margin-bottom:10px;">
            🗺️ Enter Target City below to auto-check 302-City Franchise Territory Capacity & Exclusivity
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Applicant / Investor Name *
              <input id="smyk982FlName" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Rajesh Khandelwal" />
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">${reqDigits}-Digit Mobile *
              <input id="smyk982FlMob" class="filter700-input" maxlength="${reqDigits}" style="width:100%;margin-top:3px;" placeholder="${reqDigits}-digit investor mobile" />
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Target State *
              <select id="smyk982FlState" class="filter700-select" style="width:100%;margin-top:3px;" onchange="if(window.syncFranchiseCitiesByStateV999)window.syncFranchiseCitiesByStateV999();window.checkModalFranchiseTerritoryV982()">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_STATES')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Target City / District *
              <select id="smyk982FlCity" class="filter700-select" style="width:100%;margin-top:3px;" onchange="window.checkModalFranchiseTerritoryV982()">
                ${window.buildFranchiseCityDropdownOptionsHtmlV999 ? window.buildFranchiseCityDropdownOptionsHtmlV999('') : window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_CITIES')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Franchise Model *
              <select id="smyk982FlModel" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_MODELS')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Investment Budget Band *
              <select id="smyk982FlBudget" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_BUDGET_BANDS')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Commercial Premises / Space Status *
              <select id="smyk982FlSpace" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_SPACE_STATUS')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Applicant / Investor Background
              <select id="smyk982FlProfile" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_APPLICANT_PROFILES')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">B2B Lead Source *
              <select id="smyk982FlSource" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_B2B_SOURCES')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">B2B Qualification Stage
              <select id="smyk982FlStage" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_B2B_STAGES')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Pipeline Sub-Stage
              <select id="smyk982FlSubStage" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_B2B_SUBSTAGES')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Assigned Franchise BDM Closer
              <select id="smyk982FlOwner" class="filter700-select" style="width:100%;margin-top:3px;">
                ${window.buildStandardDropdownOptionsHtmlV982('FRANCHISE_BDM_CLOSERS')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Proposed Area / Locality & Email
              <input id="smyk982FlLocality" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Main Road locality / email" />
            </label>
            <label style="font-size:12px;font-weight:800;color:#0f172a;">Next BDM Call / Zoom Date
              <input id="smyk982FlFup" type="date" class="filter700-input" value="${todayYmd}" style="width:100%;margin-top:3px;" />
            </label>
          </div>
          <label style="display:block;font-size:12px;font-weight:800;color:#0f172a;margin-top:10px;">BD Qualification, Running-Center Details & ROI Notes
            <input id="smyk982FlNotes" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Existing student strength, sq.ft. frontage, expected launch month, founder call slot..." />
          </label>
        `}

        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;flex-wrap:wrap;">
          <span style="font-size:11px;color:#64748b;">
            ${(getViewer982().isEffectiveCmd || getViewer982().isSubAdmin)
              ? `<a href="javascript:void(0)" onclick="document.getElementById('smyk970InlineLeadModal').remove();window.openAdminDropdownsAndConstraintsTabV982('${isFran ? 'FRANCHISE_MODELS' : 'STUDENT_COURSES'}')" style="color:#2563eb;font-weight:800;text-decoration:none;">🎛️ Configure Dropdowns & Constraints in Admin →</a>`
              : ''}
          </span>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk970InlineLeadModal').remove()">Cancel</button>
            <button type="button" class="btn700 ${isFran ? 'btn700-violet' : 'btn700-emerald'}" onclick="window.submitUnifiedStandardLeadV982('${isFran ? 'FRANCHISE_B2B' : 'STUDENT_COURSE'}')">
              ${isFran ? '🤝 Save Franchise Partner B2B Lead' : '🎓 Save Student Course Lead'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  window.submitUnifiedStandardLeadV982 = async function (mech) {
    const val = (id) => String(((document.getElementById(id) || {}).value) || '').trim();
    const payload = mech === 'FRANCHISE_B2B'
      ? {
          leadMechanism: 'FRANCHISE_B2B',
          applicantName: val('smyk982FlName'), mobile10: val('smyk982FlMob'),
          state: val('smyk982FlState'), city: val('smyk982FlCity'),
          franchiseModel: val('smyk982FlModel'), investmentBudget: val('smyk982FlBudget'),
          premisesStatus: val('smyk982FlSpace'), applicantProfile: val('smyk982FlProfile'),
          source: val('smyk982FlSource'), stage: val('smyk982FlStage'),
          subStage: val('smyk982FlSubStage'), ownerName: val('smyk982FlOwner'),
          locality: val('smyk982FlLocality'), nextFollowUp: val('smyk982FlFup'),
          notes: val('smyk982FlNotes')
        }
      : {
          leadMechanism: 'STUDENT_COURSE',
          studentName: val('smyk982SlName'), mobile10: val('smyk982SlMob'),
          courseInterest: val('smyk982SlCourse'), source: val('smyk982SlSource'),
          branch: val('smyk982SlBranch'), batchSlot: val('smyk982SlSlot'),
          stage: val('smyk982SlStage'), followUpDate: val('smyk982SlFup'),
          gmailId: val('smyk982SlEmail'), notes: val('smyk982SlNotes')
        };

    const r = await apiPost982('/api/v982/leads/create-unified', payload);
    if (!r || !r.ok) return toast982((r && r.error) || 'Please check required standard fields.', true);
    const md = document.getElementById('smyk970InlineLeadModal');
    if (md) md.remove();
    window.interactWithBuddyV982('WORK_XP', { xp: 12 });

    if (mech === 'FRANCHISE_B2B') {
      toast982(`🤝 Saved Franchise B2B Lead ${r.lead.leadId} (${r.lead.city} · ${r.lead.franchiseModel})!`);
      if (window.STATE && window.STATE.activeTab === 'FRANCHISE' && typeof window.renderActiveStage === 'function') window.renderActiveStage();
    } else {
      toast982(`🎓 Saved Student Lead ${r.lead.leadId} (${r.lead.courseInterest})!`);
      if (window.STATE && window.STATE.activeTab === 'LEADS' && typeof window.renderActiveStage === 'function') window.renderActiveStage();
    }
  };

  // ==========================================================================
  // 9. ADMIN TAB -> `🎛️ DROPDOWNS & CONSTRAINTS` LIVE CONFIGURATOR STUDIO
  // ==========================================================================
  window.openAdminDropdownsAndConstraintsTabV982 = async function (optCatalogKey) {
    if (optCatalogKey) window.SAMYAK_MASTER_DROPDOWNS_V982.selectedAdminCatalog = optCatalogKey;
    if (window.STATE) window.STATE.adminSubViewV982 = 'DROPDOWNS_CONSTRAINTS';
    if (typeof window.navV700 === 'function') await window.navV700('ADMIN');
    setTimeout(() => mountAdminDropdownsAndConstraintsStudioV982(true), 60);
  };

  window.switchAdminSubViewV982 = function (viewId) {
    if (window.STATE) window.STATE.adminSubViewV982 = viewId;
    mountAdminDropdownsAndConstraintsStudioV982(true);
  };

  async function mountAdminDropdownsAndConstraintsStudioV982(forceRedraw) {
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    if (activeTab !== 'ADMIN') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage) return;

    await ensureMasterDropdownsLoadedV982(false);
    const reg = window.SAMYAK_MASTER_DROPDOWNS_V982;
    const subView = (window.STATE && window.STATE.adminSubViewV982) || 'USERS_AND_ROLES';

    let navHost = document.getElementById('smyk982AdminTopSwitchBar');
    let freshlyCreatedNav = false;
    if (!navHost) {
      navHost = document.createElement('div');
      navHost.id = 'smyk982AdminTopSwitchBar';
      stage.insertBefore(navHost, stage.firstChild);
      freshlyCreatedNav = true;
    }

    const catCount = Object.keys(reg.catalogs || {}).length;
    const ruleCount = Object.keys(reg.constraints || {}).length;
    const adminSig = `${subView}|${catCount}|${ruleCount}|${reg.selectedAdminCatalog || ''}`;
    if (!forceRedraw && !freshlyCreatedNav && navHost.getAttribute('data-v982-admin-sig') === adminSig) {
      return;
    }
    navHost.setAttribute('data-v982-admin-sig', adminSig);
    navHost.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 14px;margin-bottom:12px;background:linear-gradient(90deg,#f8fafc 0%,#eff6ff 55%,#f5f3ff 100%);border:1.5px solid #93c5fd;border-radius:14px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <button type="button" onclick="window.switchAdminSubViewV982('USERS_AND_ROLES')"
            class="btn700 ${subView === 'USERS_AND_ROLES' ? 'btn700-blue' : 'btn700-soft'}" style="padding:7px 14px;font-size:12.5px;font-weight:900;">
            👥 Users, Role Preview &amp; Module Access
          </button>
          <button type="button" onclick="window.switchAdminSubViewV982('USERS_AND_ROLES');if(window.setCpTabV770){window.setCpTabV770('VARIABLES','smyk770AdminControlPlaneHost','ADMIN');const el=document.getElementById('smyk770AdminControlPlaneHost');if(el)el.scrollIntoView({behavior:'smooth'});}"
            class="btn700 btn700-soft" style="padding:7px 14px;font-size:12.5px;font-weight:900;">
            ⚙️ System Settings &amp; Variables (50)
          </button>
          <button type="button" id="smyk982AdminDropdownsTabBtn" onclick="window.switchAdminSubViewV982('DROPDOWNS_CONSTRAINTS')"
            class="btn700 ${subView === 'DROPDOWNS_CONSTRAINTS' ? 'btn700-violet' : 'btn700-soft'}" style="padding:7px 14px;font-size:12.5px;font-weight:900;">
            🎛️ Dropdowns &amp; Constraints (${catCount} Lists · ${ruleCount} Rules)
          </button>
          <button type="button" onclick="window.STATE.subTab=window.STATE.subTab||{};window.STATE.subTab.FRANCHISE='PARTNER_360';window.STATE.franchiseSubTab='PARTNER_360';window.navV700('FRANCHISE')"
            class="btn700 btn700-emerald" style="padding:7px 14px;font-size:12.5px;font-weight:900;">
            🏢 All Branch Statuses (Edit 144)
          </button>
        </div>
        <div style="font-size:11.5px;color:#334155;font-weight:700;">
          Live Master Registry · Updated: <strong>${esc(reg.updatedAtIst || 'Synced')}</strong>
        </div>
      </div>
      <div id="smyk982AdminDropdownStudio" style="display:${subView === 'DROPDOWNS_CONSTRAINTS' ? 'block' : 'none'};margin-bottom:18px;"></div>
    `;

    // v12.1.11 (Gate 129): NEVER un-hide inactive .smyk1137-view-panel workspaces!
    // Only toggle the single currently active panel when switching to DROPDOWNS_CONSTRAINTS.
    Array.from(stage.children).forEach((ch) => {
      if (ch.id === 'smyk982AdminTopSwitchBar') return;
      if (ch.classList && ch.classList.contains('smyk1137-view-panel')) {
        const isActivePanel = ch.getAttribute('data-v12111-active') === '1' && ch.getAttribute('aria-hidden') !== 'true';
        if (!isActivePanel) {
          ch.style.display = 'none';
          return;
        }
        ch.style.display = subView === 'DROPDOWNS_CONSTRAINTS' ? 'none' : 'block';
        return;
      }
      if (subView === 'DROPDOWNS_CONSTRAINTS') ch.style.display = 'none';
    });

    if (subView === 'DROPDOWNS_CONSTRAINTS' || forceRedraw) renderAdminDropdownStudioBodyV982();
  }

  function renderAdminDropdownStudioBodyV982() {
    const studio = document.getElementById('smyk982AdminDropdownStudio');
    if (!studio) return;
    const reg = window.SAMYAK_MASTER_DROPDOWNS_V982;
    const cats = Object.values(reg.catalogs || {});
    if (!cats.length) {
      studio.innerHTML = `<div class="card700">Loading standard dropdown catalogs...</div>`;
      return;
    }

    const activeKey = reg.catalogs[reg.selectedAdminCatalog] ? reg.selectedAdminCatalog : cats[0].key;
    reg.selectedAdminCatalog = activeKey;
    const curCat = reg.catalogs[activeKey];
    const qLow = String(reg.adminOptionFilterQ || '').trim().toLowerCase();
    const filteredOpts = qLow ? (curCat.options || []).filter((o) => o.toLowerCase().includes(qLow)) : (curCat.options || []);

    const groups = {};
    cats.forEach((c) => {
      const g = c.group || 'General';
      if (!groups[g]) groups[g] = [];
      groups[g].push(c);
    });

    studio.innerHTML = `
      <div style="display:grid;grid-template-columns:minmax(250px, 295px) 1fr;gap:14px;align-items:start;">
        <div class="card700" style="padding:12px;max-height:76vh;overflow-y:auto;">
          <div style="font-size:13.5px;font-weight:900;color:#0f172a;margin-bottom:8px;">📋 Standard Dropdown Catalogs</div>
          ${Object.entries(groups).map(([gName, list]) => `
            <div style="margin-bottom:10px;">
              <div style="font-size:10.5px;font-weight:900;color:#64748b;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;">${esc(gName)}</div>
              <div style="display:flex;flex-direction:column;gap:4px;">
                ${list.map((c) => `
                  <button type="button" onclick="window.selectAdminDropdownCatalogV982('${esc(c.key)}')"
                    style="text-align:left;padding:7px 10px;border-radius:10px;border:1.5px solid ${c.key === activeKey ? '#7c3aed' : '#e2e8f0'};background:${c.key === activeKey ? '#f5f3ff' : '#ffffff'};cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span style="font-size:12px;font-weight:800;color:${c.key === activeKey ? '#5b21b6' : '#0f172a'};">${esc(c.label)}</span>
                    <span style="font-size:10.5px;font-weight:900;padding:1px 7px;border-radius:999px;background:${c.key === activeKey ? '#7c3aed' : '#f1f5f9'};color:${c.key === activeKey ? '#fff' : '#475569'};">${(c.options || []).length}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        <div style="display:flex;flex-direction:column;gap:14px;">
          <div class="card700" style="border-top:4px solid #7c3aed;padding:15px 18px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
              <div>
                <h3 style="margin:0;font-size:17.5px;font-weight:900;color:#0f172a;">✏️ ${esc(curCat.label)} <span style="font-size:12px;color:#6d28d9;">(${(curCat.options || []).length} options)</span></h3>
                <div style="font-size:12px;color:#475569;margin-top:2px;">Used in: <strong>${esc(curCat.usedIn || 'All Portal Forms')}</strong></div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <label style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:${curCat.strictStandardOnly ? '#ecfdf5' : '#fef3c7'};border:1px solid ${curCat.strictStandardOnly ? '#86efac' : '#fcd34d'};font-size:11.5px;font-weight:800;cursor:pointer;">
                  <input id="smyk982AdmStrictCb" type="checkbox" ${curCat.strictStandardOnly ? 'checked' : ''} />
                  <span>🔒 Strict Standard Dropdown Only</span>
                </label>
                <button type="button" class="btn700 btn700-soft" style="font-size:11.5px;padding:6px 10px;" onclick="window.resetAdminDropdownCatalogV982('${esc(curCat.key)}')">↺ Reset Defaults</button>
                <button type="button" class="btn700 btn700-emerald" style="font-size:12px;padding:6px 14px;font-weight:900;" onclick="window.saveAdminDropdownCatalogV982('${esc(curCat.key)}')">💾 Save &amp; Apply Live</button>
              </div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 220px auto;gap:8px;margin-bottom:10px;">
              <input id="smyk982AdmNewOptIn" class="filter700-input" placeholder="+ Type a new dropdown option to add at top..." onkeydown="if(event.key==='Enter')window.quickAddAdminDropdownOptV982('${esc(curCat.key)}')" />
              <select id="smyk982AdmDefaultSel" class="filter700-select" title="Default pre-selected option">
                ${(curCat.options || []).slice(0, 250).map((o) => `<option value="${esc(o)}" ${o === curCat.defaultOption ? 'selected' : ''}>Default: ${esc(o)}</option>`).join('')}
              </select>
              <button type="button" class="btn700 btn700-blue" onclick="window.quickAddAdminDropdownOptV982('${esc(curCat.key)}')">+ Add Option</button>
            </div>

            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
              <span style="font-size:11.5px;font-weight:800;color:#334155;">Edit options directly below (one standard option per line — reorder, rename, or remove anytime):</span>
              <input class="filter700-input" style="max-width:220px;padding:4px 9px;font-size:11.5px;" value="${esc(reg.adminOptionFilterQ || '')}" placeholder="🔍 Filter visible chips..." oninput="window.filterAdminDropdownChipsV982(this.value)" />
            </div>

            <textarea id="smyk982AdmBulkTextarea" rows="8" class="filter700-input" style="width:100%;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;line-height:1.5;resize:vertical;">${esc((curCat.options || []).join('\n'))}</textarea>

            <div style="display:flex;flex-wrap:wrap;gap:5px;max-height:135px;overflow-y:auto;margin-top:9px;padding:6px;background:#f8fafc;border-radius:10px;border:1px solid #e2e8f0;">
              ${filteredOpts.slice(0, 100).map((o) => `
                <span style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;background:#ffffff;border:1px solid #cbd5e1;font-size:11.2px;font-weight:700;color:#0f172a;">
                  <span>${esc(o)}</span>
                  <button type="button" title="Remove option" onclick="window.removeSingleAdminDropdownOptV982('${esc(curCat.key)}', ${JSON.stringify(o).replace(/"/g, '&quot;')})"
                    style="border:none;background:transparent;color:#dc2626;font-weight:900;cursor:pointer;padding:0 2px;">✕</button>
                </span>
              `).join('')}
              ${filteredOpts.length > 100 ? `<span style="font-size:11px;color:#64748b;padding:4px 8px;">+${filteredOpts.length - 100} more in editor above</span>` : ''}
            </div>
          </div>

          <div class="card700" style="border-top:4px solid #059669;padding:15px 18px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
              <div>
                <h3 style="margin:0;font-size:16.5px;font-weight:900;color:#0f172a;">🛡️ Portal-Wide Field Constraints &amp; Validation Rules</h3>
                <div style="font-size:12px;color:#475569;">Enforced live across Student Leads, Franchise B2B Leads, Operational Forms &amp; Working Desks.</div>
              </div>
              <button type="button" class="btn700 btn700-emerald" style="font-weight:900;" onclick="window.saveAdminFieldConstraintsV982()">💾 Save All Constraints</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:10px;">
              ${Object.values(reg.constraints || {}).map((rule) => `
                <div style="padding:10px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                  <div style="flex:1;">
                    <div style="font-size:12.2px;font-weight:900;color:#0f172a;">${esc(rule.label)}</div>
                    <div style="font-size:11px;color:#64748b;margin-top:2px;line-height:1.35;">${esc(rule.desc || '')}</div>
                  </div>
                  <div>
                    ${rule.type === 'boolean' ? `
                      <input type="checkbox" data-smyk982-constraint="${esc(rule.key)}" data-ctype="boolean" ${rule.value ? 'checked' : ''} style="width:18px;height:18px;cursor:pointer;" />
                    ` : `
                      <input type="number" data-smyk982-constraint="${esc(rule.key)}" data-ctype="number" value="${esc(rule.value)}" min="${rule.min ?? 0}" max="${rule.max ?? 999999}" class="filter700-input" style="width:86px;text-align:right;font-weight:900;" />
                    `}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  window.selectAdminDropdownCatalogV982 = function (ck) {
    window.SAMYAK_MASTER_DROPDOWNS_V982.selectedAdminCatalog = ck;
    window.SAMYAK_MASTER_DROPDOWNS_V982.adminOptionFilterQ = '';
    renderAdminDropdownStudioBodyV982();
  };
  window.filterAdminDropdownChipsV982 = function (q) {
    window.SAMYAK_MASTER_DROPDOWNS_V982.adminOptionFilterQ = q || '';
    renderAdminDropdownStudioBodyV982();
  };
  window.quickAddAdminDropdownOptV982 = async function (ck) {
    const inp = document.getElementById('smyk982AdmNewOptIn');
    const addVal = inp ? inp.value.trim() : '';
    if (!addVal) return toast982('Enter an option name to add.', true);
    const r = await apiPost982('/api/v982/admin/dropdowns-constraints/save', { catalogKey: ck, addOption: addVal });
    if (!r || !r.ok) return toast982((r && r.error) || 'Could not add option.', true);
    window.SAMYAK_MASTER_DROPDOWNS_V982.catalogs = r.catalogs;
    window.SAMYAK_MASTER_DROPDOWNS_V982.updatedAtIst = r.updatedAtIst;
    toast982(`✅ Added "${addVal}" & applied live!`);
    renderAdminDropdownStudioBodyV982();
  };
  window.removeSingleAdminDropdownOptV982 = async function (ck, optVal) {
    const r = await apiPost982('/api/v982/admin/dropdowns-constraints/save', { catalogKey: ck, removeOption: optVal });
    if (!r || !r.ok) return toast982((r && r.error) || 'Could not remove option.', true);
    window.SAMYAK_MASTER_DROPDOWNS_V982.catalogs = r.catalogs;
    window.SAMYAK_MASTER_DROPDOWNS_V982.updatedAtIst = r.updatedAtIst;
    toast982(`✅ Removed "${optVal}" & updated dropdowns live!`);
    renderAdminDropdownStudioBodyV982();
  };
  window.saveAdminDropdownCatalogV982 = async function (ck) {
    const ta = document.getElementById('smyk982AdmBulkTextarea');
    const strictCb = document.getElementById('smyk982AdmStrictCb');
    const defSel = document.getElementById('smyk982AdmDefaultSel');
    const lines = (ta ? ta.value : '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (!lines.length) return toast982('Dropdown must have at least 1 option.', true);
    const r = await apiPost982('/api/v982/admin/dropdowns-constraints/save', {
      catalogKey: ck,
      options: lines,
      strictStandardOnly: strictCb ? Boolean(strictCb.checked) : true,
      defaultOption: defSel ? defSel.value : lines[0]
    });
    if (!r || !r.ok) return toast982((r && r.error) || 'Could not save dropdown list.', true);
    window.SAMYAK_MASTER_DROPDOWNS_V982.catalogs = r.catalogs;
    window.SAMYAK_MASTER_DROPDOWNS_V982.updatedAtIst = r.updatedAtIst;
    toast982(`✅ Saved ${lines.length} standard options — active immediately across all forms!`);
    renderAdminDropdownStudioBodyV982();
  };
  window.resetAdminDropdownCatalogV982 = async function (ck) {
    const r = await apiPost982('/api/v982/admin/dropdowns-constraints/reset', { catalogKey: ck });
    if (r && r.ok && r.catalog) {
      window.SAMYAK_MASTER_DROPDOWNS_V982.catalogs[ck] = r.catalog;
      toast982(`↺ Reset ${r.catalog.label} to canonical defaults.`);
      renderAdminDropdownStudioBodyV982();
    }
  };
  window.saveAdminFieldConstraintsV982 = async function () {
    const patch = {};
    document.querySelectorAll('[data-smyk982-constraint]').forEach((el) => {
      const k = el.getAttribute('data-smyk982-constraint');
      const tp = el.getAttribute('data-ctype');
      patch[k] = tp === 'boolean' ? Boolean(el.checked) : Number(el.value);
    });
    const r = await apiPost982('/api/v982/admin/dropdowns-constraints/save', { constraints: patch });
    if (!r || !r.ok) return toast982((r && r.error) || 'Could not save constraints.', true);
    window.SAMYAK_MASTER_DROPDOWNS_V982.constraints = r.constraints;
    window.SAMYAK_MASTER_DROPDOWNS_V982.updatedAtIst = r.updatedAtIst;
    toast982('✅ Saved & activated all field validation constraints across portal!');
    renderAdminDropdownStudioBodyV982();
  };

  // ==========================================================================
  // 5. MULTI-ROW INLINE DESK & INLINE WORK GUARD (ZERO 1-ROW TRAPS!)
  // ==========================================================================
  function installMultiRowDeskAndNavGuardsV982() {
    if (typeof window.navV700 === 'function' && !window.navV700.__v982DeskWrapped) {
      const prevNav = window.navV700;
      const wrappedNav982 = async function (tabId, optSubTab) {
        const S = window.STATE || {};
        if (String(tabId || '').toUpperCase() === 'STUDENTS' &&
            ['DUE_DESK', 'AUDIT_DESK', 'COUNSELOR_DESK', 'FEEDBACK_DESK'].includes(String(optSubTab || '').toUpperCase())) {
          if (S.v800 && !S.v800.__pinStudentOnce982) {
            S.v800.deskQ = '';
            S.v800.deskPage = 1;
            if (S.v800.deskBucketByTab) S.v800.deskBucketByTab[optSubTab] = 'ALL';
          }
          if (S.v800) S.v800.__pinStudentOnce982 = false;
        }
        return prevNav.apply(this, arguments);
      };
      wrappedNav982.__v982DeskWrapped = true;
      window.navV700 = wrappedNav982;
    }

    window.openStudentDeskForIdV800 = async function (enrolmentId) {
      const S = window.STATE || {};
      const viewer = getViewer982();
      const targetSub = viewer.isAudit ? 'AUDIT_DESK' : (viewer.isDueTeam ? 'DUE_DESK' : 'COUNSELOR_DESK');
      S.v800 = S.v800 || { deskBucketByTab: {}, deskPage: 1, deskQ: '', deskBranch: 'ALL' };
      S.v800.deskQ = '';
      S.v800.deskPage = 1;
      S.v800.deskBucketByTab[targetSub] = 'ALL';
      S.v800.__highlightEid982 = String(enrolmentId || '').trim().toUpperCase();
      await window.navV700('STUDENTS', targetSub);
      setTimeout(() => {
        const tr = document.getElementById('smyk920DeskRow_' + S.v800.__highlightEid982);
        if (tr) {
          tr.scrollIntoView({ behavior: 'smooth', block: 'center' });
          tr.style.outline = '2.5px solid #f59e0b';
        }
      }, 280);
    };
  }

  window.saveInlineDrawerRowV982 = async function (surface, rowId) {
    const tr = document.querySelector(`tr[data-smyk982-inline-row="${surface}:${rowId}"]`);
    if (!tr) return;
    const updates = {};
    tr.querySelectorAll('[data-field]').forEach((inp) => { updates[inp.getAttribute('data-field')] = inp.value; });
    const r = await apiPost982('/api/v982/inline-work/batch-update', { surface, items: [{ rowId, updates }] });
    if (r && r.ok) {
      tr.style.background = '#f0fdf4';
      window.interactWithBuddyV982('WORK_XP', { xp: 8 });
      toast982(`✅ Updated ${rowId} inline & saved!`);
    } else toast982((r && r.error) || 'Could not save inline update.', true);
  };

  window.saveAllInlineDrawerRowsV982 = async function (surface) {
    const items = [];
    document.querySelectorAll(`tr[data-smyk982-dirty="1"][data-smyk982-surface="${surface}"]`).forEach((tr) => {
      const rowId = tr.getAttribute('data-smyk982-rowid');
      const updates = {};
      tr.querySelectorAll('[data-field]').forEach((inp) => { updates[inp.getAttribute('data-field')] = inp.value; });
      items.push({ rowId, updates });
    });
    if (!items.length) return toast982('Edit any row inline first, then click Save All!');
    const r = await apiPost982('/api/v982/inline-work/batch-update', { surface, items });
    if (r && r.ok) {
      document.querySelectorAll(`tr[data-smyk982-dirty="1"][data-smyk982-surface="${surface}"]`).forEach((tr) => {
        tr.removeAttribute('data-smyk982-dirty');
        tr.style.background = '#f0fdf4';
      });
      window.interactWithBuddyV982('WORK_XP', { xp: 15 });
      toast982(`✅ Saved ${r.updatedCount} modified row(s) inline!`);
    }
  };

  function declutterStudentsBannersForRolesV982() {
    const st = window.STATE || {};
    const tab = String(st.activeTab || '').toUpperCase();
    const sub = String((st.subTab && st.subTab.STUDENTS) || 'DIRECTORY').toUpperCase();
    const gapHost = document.getElementById('smyk890StudentDataGapStripHost') ||
      Array.from(document.querySelectorAll('#smyk700AppleOsStage > div, #smyk700StudentBody > div')).find(el => /Data Completeness Filtered Views/i.test(el.textContent || ''));
    if (gapHost) {
      gapHost.style.display = (tab === 'STUDENTS' && (sub === 'DIRECTORY' || sub === 'COUNSELOR_DESK')) ? '' : 'none';
    }
    const qfBar = document.getElementById('smyk751StudentFormsQuickBar');
    if (qfBar && sub !== 'ALL_FORMS') qfBar.style.display = 'none';
  }

  function runAllV982Enhancements() {
    ensureGlobalAudioStopBarV982();
    compactRightEdgeDockV982();
    renderLivingBuddyDesktopPetV982();
    installMultiRowDeskAndNavGuardsV982();
    declutterStudentsBannersForRolesV982();
    upgradeInlineLeadsBarToStandardDropdownsV982();
    mountAdminDropdownsAndConstraintsStudioV982(false);
    humanizePortalLabelsZeroSheetNamesV982();
  }

  function installWhatsAppSingleSessionReuseV997() {
    if (window.__smyk997WaHookInstalled) return;
    window.__smyk997WaHookInstalled = true;
    const toExistingWaWebUrl = (rawUrl) => {
      const u = String(rawUrl || '').trim();
      if (!/(?:^https?:\/\/(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\/)/i.test(u)) return null;
      try {
        const parsed = new URL(u, window.location.origin);
        let phone = (parsed.searchParams.get('phone') || '').replace(/\D/g, '');
        if (!phone && /wa\.me/i.test(parsed.hostname)) {
          phone = parsed.pathname.replace(/\D/g, '');
        }
        const text = parsed.searchParams.get('text') || '';
        const qs = [];
        if (phone) qs.push('phone=' + encodeURIComponent(phone));
        if (text) qs.push('text=' + encodeURIComponent(text));
        return 'https://web.whatsapp.com/send' + (qs.length ? ('?' + qs.join('&')) : '');
      } catch (_e) {
        return u;
      }
    };
    const origOpen = window.open ? window.open.bind(window) : null;
    if (origOpen) {
      window.open = function (url, target, features) {
        const waUrl = toExistingWaWebUrl(url);
        if (waUrl) {
          const w = origOpen(waUrl, 'samyak_whatsapp_existing_tab', features || '');
          if (w && typeof w.focus === 'function') w.focus();
          return w;
        }
        return origOpen(url, target, features);
      };
    }
    document.addEventListener('click', (ev) => {
      const a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) return;
      const waUrl = toExistingWaWebUrl(a.getAttribute('href'));
      if (waUrl) {
        ev.preventDefault();
        a.setAttribute('href', waUrl);
        a.setAttribute('target', 'samyak_whatsapp_existing_tab');
        if (window.open) window.open(waUrl, 'samyak_whatsapp_existing_tab');
      }
    }, true);
  }

  function installSinglePhoneCleanCopyGuardV998() {
    if (window.__smyk998PhoneCopyGuardInstalled) return;
    window.__smyk998PhoneCopyGuardInstalled = true;
    document.addEventListener('copy', (ev) => {
      try {
        const sel = String((window.getSelection && window.getSelection().toString()) || '').trim();
        if (!sel) return;
        const digitsOnly = sel.replace(/\D/g, '');
        if (sel.length <= 36 || (digitsOnly.length >= 10 && digitsOnly.length <= 13 && sel.length <= 48)) {
          ev.stopImmediatePropagation();
        }
      } catch (_eCp) {}
    }, true);
  }

  async function bootV982() {
    installWhatsAppSingleSessionReuseV997();
    installSinglePhoneCleanCopyGuardV998();
    ensureMasterDropdownsLoadedV982(false).then(() => {
      upgradeInlineLeadsBarToStandardDropdownsV982();
      mountAdminDropdownsAndConstraintsStudioV982(false);
    });
    runAllV982Enhancements();
    setTimeout(runAllV982Enhancements, 250);
    setTimeout(runAllV982Enhancements, 900);

    let deb = null;
    let applying982 = false;
    const runGuarded982 = () => {
      if (applying982 || (typeof document !== 'undefined' && document.hidden)) return;
      applying982 = true;
      try { runAllV982Enhancements(); } finally { setTimeout(() => { applying982 = false; }, 80); }
    };
    const obs = new MutationObserver(() => {
      if (applying982 || (typeof document !== 'undefined' && document.hidden)) return;
      clearTimeout(deb);
      deb = setTimeout(runGuarded982, 350);
    });
    const stageRoot = document.getElementById('smyk700AppleOsStage') || document.body;
    if (stageRoot) obs.observe(stageRoot, { childList: true, subtree: false });
    window.addEventListener('samyak:stage-rendered', () => {
      clearTimeout(deb);
      deb = setTimeout(runGuarded982, 80);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootV982);
  else bootV982();
})();


  window.STATE_TO_FRANCHISE_CITIES_V999 = {
    'Rajasthan': ['Jaipur','Kota','Jodhpur','Udaipur','Ajmer','Bikaner','Sikar','Alwar','Bhilwara','Sri Ganganagar','Hanumangarh','Bharatpur','Pali','Chittorgarh','Jhunjhunu','Churu','Baran','Bundi','Tonk','Nagaur','Dausa','Sawai Madhopur','Banswara','Dungarpur','Jhalawar','Barmer','Jaisalmer','Sirohi','Rajsamand','Pratapgarh','Karauli','Dholpur','Beawar','Kishangarh','Makrana','Sujangarh','Neemrana','Behror'],
    'Madhya Pradesh': ['Bhopal','Indore','Jabalpur','Gwalior','Ujjain','Sagar','Ratlam','Rewa','Satna','Dewas','Mandsaur','Neemuch','Chhindwara','Khandwa','Khargone','Vidisha','Sehore','Narmadapuram','Katni','Morena','Bhind','Shivpuri','Guna','Chhatarpur','Damoh','Burhanpur'],
    'Gujarat': ['Ahmedabad','Surat','Vadodara','Rajkot','Gandhinagar','Bhavnagar','Jamnagar','Junagadh','Anand','Nadiad','Bharuch','Ankleshwar','Vapi','Valsad','Navsari','Mehsana','Palanpur','Himmatnagar','Morbi','Gandhidham','Bhuj','Surendranagar','Godhra','Dahod'],
    'Maharashtra': ['Pune','Mumbai','Nagpur','Nashik','Thane','Navi Mumbai','Chhatrapati Sambhajinagar','Solapur','Kolhapur','Amravati','Nanded','Sangli','Jalgaon','Akola','Latur','Dhule','Ahmednagar','Chandrapur','Parbhani','Satara','Wardha','Yavatmal','Panvel','Kalyan'],
    'Uttar Pradesh': ['Lucknow','Kanpur','Noida','Greater Noida','Ghaziabad','Agra','Varanasi','Prayagraj','Meerut','Bareilly','Aligarh','Moradabad','Saharanpur','Gorakhpur','Jhansi','Mathura','Firozabad','Muzaffarnagar','Ayodhya','Shahjahanpur','Rampur','Etawah'],
    'Delhi NCR': ['New Delhi','Dwarka','Rohini','Kalkaji','Uttam Nagar','Pitampura','Laxmi Nagar','Janakpuri','Noida','Gurugram','Faridabad','Ghaziabad'],
    'Haryana': ['Gurugram','Faridabad','Panipat','Karnal','Ambala','Hisar','Rohtak','Sonipat','Yamunanagar','Panchkula','Kurukshetra','Sirsa','Bhiwani','Rewari','Bahadurgarh'],
    'Uttarakhand': ['Dehradun','Haridwar','Roorkee','Haldwani','Rishikesh','Rudrapur','Kashipur'],
    'Punjab': ['Chandigarh','Ludhiana','Amritsar','Jalandhar','Patiala','Bathinda','Mohali','Pathankot','Hoshiarpur'],
    'Bihar': ['Patna','Gaya','Muzaffarpur','Bhagalpur','Darbhanga','Purnia','Begusarai','Ara'],
    'Jharkhand': ['Ranchi','Jamshedpur','Dhanbad','Bokaro','Hazaribagh','Deoghar'],
    'Chhattisgarh': ['Raipur','Bhilai','Durg','Bilaspur','Korba','Raigarh','Jagdalpur'],
    'Karnataka': ['Bengaluru','Mysuru','Hubballi','Mangaluru','Belagavi','Kalaburagi'],
    'Telangana': ['Hyderabad','Warangal','Nizamabad','Karimnagar'],
    'Andhra Pradesh': ['Visakhapatnam','Vijayawada','Guntur','Tirupati','Nellore'],
    'Tamil Nadu': ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem'],
    'West Bengal': ['Kolkata','Howrah','Siliguri','Durgapur','Asansol'],
    'Odisha': ['Bhubaneswar','Cuttack','Rourkela','Sambalpur']
  };
  window.buildFranchiseCityDropdownOptionsHtmlV999 = function (stateVal) {
    var st = String(stateVal || '').trim();
    var map = window.STATE_TO_FRANCHISE_CITIES_V999 || {};
    var stateCities = [];
    Object.keys(map).forEach(function (k) {
      if (st && (st.toLowerCase() === k.toLowerCase() || st.toLowerCase().indexOf(k.toLowerCase()) >= 0)) {
        stateCities = map[k];
      }
    });
    var allSet = [];
    var seen = {};
    (stateCities.length ? stateCities : ['Jaipur','Kota','Sikar','Bhopal','Indore','Jabalpur','Ahmedabad','Surat','Vadodara','Pune','Nagpur','Lucknow','Noida','New Delhi','Gurugram','Dehradun','Patna','Raipur']).forEach(function (c) {
      if (!seen[c]) { seen[c] = true; allSet.push(c); }
    });
    Object.keys(map).forEach(function (k) {
      (map[k] || []).forEach(function (c) {
        if (!seen[c]) { seen[c] = true; allSet.push(c); }
      });
    });
    return '<option value="">— Select Target City / District —</option>' + allSet.map(function (c) {
      return '<option value="' + c.replace(/"/g, '&quot;') + '">' + c + '</option>';
    }).join('');
  };
  window.syncFranchiseCitiesByStateV999 = function () {
    var stEl = document.getElementById('smyk982FlState');
    var ctEl = document.getElementById('smyk982FlCity');
    if (!ctEl || ctEl.tagName !== 'SELECT') return;
    var prev = ctEl.value;
    ctEl.innerHTML = window.buildFranchiseCityDropdownOptionsHtmlV999(stEl ? stEl.value : '');
    if (prev && Array.from(ctEl.options).some(function (o) { return o.value === prev; })) ctEl.value = prev;
    else if (ctEl.options.length > 1) ctEl.selectedIndex = 1;
  };
