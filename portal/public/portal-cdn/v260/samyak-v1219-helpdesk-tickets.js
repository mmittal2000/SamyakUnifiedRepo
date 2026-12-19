(function (window, document) {
  'use strict';
  if (window.__SMYK_V1219_HELPDESK_LOADED__) return;
  window.__SMYK_V1219_HELPDESK_LOADED__ = true;

  function cleanStr(v) { return String(v == null ? '' : v).trim(); }
  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getAuthCtxV1219() {
    const st = window.STATE || {};
    const bs = st.bootstrap || {};
    const v = bs.viewer || st.viewer || {};
    const email = cleanStr(v.email || st.email || localStorage.getItem('smyk733_real_auth_email') || localStorage.getItem('smyk_user_email') || '').toLowerCase();
    const realEmail = cleanStr(v.realEmail || st.realEmail || localStorage.getItem('smyk733_real_auth_email') || email).toLowerCase();
    const isAdmin = Boolean(v.isCmd || v.isEffectiveCmd || v.isSubAdmin || email === 'mmittal2000@gmail.com');
    const canViewAll = Boolean(v.canViewAllBranches || isAdmin);
    const name = cleanStr(v.displayName || v.staffName || (email ? email.split('@')[0] : 'Staff'));

    // Build user-scoped canonical branch dropdown options (strictly RBAC-scoped)
    const branchSet = new Set();
    const addBr = (b) => {
      const s = cleanStr(b);
      if (s && !/^(all|brand_owned|brand_owned_27|partner|partner_148|--|select)$/i.test(s)) branchSet.add(s);
    };
    if (canViewAll) {
      branchSet.add('Head Office');
      const allList = Array.isArray(bs.allBranchesList) ? bs.allBranchesList : [];
      const detList = Array.isArray(bs.allBranchesDetailed) ? bs.allBranchesDetailed.map((x) => x && x.branch) : [];
      allList.forEach(addBr);
      detList.forEach(addBr);
      if (Array.isArray(v.allowedBranches)) v.allowedBranches.forEach(addBr);
    } else {
      if (Array.isArray(v.allowedBranches) && v.allowedBranches.length) {
        v.allowedBranches.forEach(addBr);
      } else {
        addBr(st.selectedBranch || 'Head Office');
      }
    }
    if (branchSet.size === 0) branchSet.add('Head Office');

    const sortedOthers = Array.from(branchSet).filter((b) => b !== 'Head Office').sort((a, b) => a.localeCompare(b));
    const branches = branchSet.has('Head Office') ? ['Head Office', ...sortedOthers] : sortedOthers;
    const defaultBranch = canViewAll
      ? 'Head Office'
      : cleanStr((Array.isArray(v.allowedBranches) && v.allowedBranches[0]) || branches[0] || 'Head Office');

    return { email, realEmail, branch: defaultBranch, name, canViewAll, branches, isAdmin };
  }

  function buildAuthQsV1219(extra) {
    const ctx = getAuthCtxV1219();
    const p = new URLSearchParams();
    if (ctx.email) p.set('email', ctx.email);
    if (ctx.realEmail) p.set('realEmail', ctx.realEmail);
    Object.keys(extra || {}).forEach((k) => {
      if (extra[k] !== undefined && extra[k] !== null && extra[k] !== '') p.set(k, String(extra[k]));
    });
    return p.toString();
  }

  const CATEGORIES_UI = [
    { key: 'portal', icon: '🖥️', label: 'Portal', hint: 'Samyak One Portal bugs, forms, dashboards, login, or UI issues', route: 'CMD + Tech' },
    { key: 'website', icon: '🌐', label: 'Website', hint: 'samyakinfotech.com, jobs.samyakinfotech.com, or placements. page/content issue', route: 'Afroz + CMD' },
    { key: 'infra_bills', icon: '🏢', label: 'Infra & Bills', hint: 'Fan, AC, Light, Plumbing, Rent, Electricity/Internet Bills', route: 'Zahid + Admins' },
    { key: 'it_pc_cctv', icon: '💻', label: 'IT / PC / CCTV', hint: 'PC, Laptop, CCTV, Projector, Printer, Biometric, Router', route: 'Ankit (IT)' },
    { key: 'books_material', icon: '📚', label: 'Books & Material', hint: 'Books, Study Kits, Certificates/Stationery Supplies', route: 'Admins' },
    { key: 'other', icon: '📌', label: 'Other / General', hint: 'Anything else / General / Beyond Hiring', route: 'Admins' }
  ];

  const URGENCIES_UI = [
    { key: 'urgent_4h', label: '🔴 Urgent (4h)', bg: '#FEE2E2', fg: '#B91C1C', bd: '#FCA5A5' },
    { key: 'normal_48h', label: '🟠 Normal (48h)', bg: '#FFEDD5', fg: '#C2410C', bd: '#FDBA74' },
    { key: 'low_7d', label: '🟢 Low (7d)', bg: '#DCFCE7', fg: '#15803D', bd: '#86EFAC' }
  ];

  // On-device HTML5 Canvas compression (<= 350 KB JPEG)
  function compressPhotoTo350KbV1219(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve('');
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read photo file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Unsupported image format.'));
        img.onload = () => {
          const maxDim = 1280;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, w);
          canvas.height = Math.max(1, h);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          let q = 0.78;
          let dataUrl = canvas.toDataURL('image/jpeg', q);
          while (dataUrl.length > 460000 && q > 0.35) {
            q -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', q);
          }
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function showToastV1219(title, detail, isError) {
    if (window.SamyakV1213FormGuard && typeof window.SamyakV1213FormGuard.showCrispToast === 'function') {
      window.SamyakV1213FormGuard.showCrispToast({ title, detail, isError: Boolean(isError) });
      return;
    }
    const t = document.createElement('div');
    t.style.cssText = 'position:fixed;bottom:86px;left:50%;transform:translateX(-50%);z-index:100250;background:' + (isError ? '#DC2626' : '#0F172A') + ';color:#fff;padding:10px 16px;border-radius:12px;font-size:12.5px;font-weight:700;box-shadow:0 12px 28px rgba(0,0,0,0.28);max-width:90vw;';
    t.textContent = title + (detail ? ' — ' + detail : '');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  function injectHelpdeskStylesV1219() {
    if (document.getElementById('smyk1219HelpdeskCss')) return;
    const st = document.createElement('style');
    st.id = 'smyk1219HelpdeskCss';
    st.textContent = `
      #smyk1219HelpdeskBackdrop {
        position: fixed; inset: 0; z-index: 100220;
        background: rgba(15, 23, 42, 0.52); backdrop-filter: blur(5px);
        display: flex; align-items: center; justify-content: center; padding: 14px;
      }
      #smyk1219HelpdeskSheet {
        width: min(760px, 100%); max-height: calc(100dvh - 28px);
        background: var(--bg-card, #FFFFFF); color: var(--text-primary, #18181B);
        border: 1px solid var(--border-subtle, rgba(15,23,42,0.12));
        border-radius: 18px; box-shadow: 0 24px 60px rgba(15,23,42,0.32);
        display: flex; flex-direction: column; overflow: hidden;
      }
      .smyk1219-hdr {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 14px 18px; border-bottom: 1px solid var(--border-subtle, rgba(15,23,42,0.08));
        background: var(--bg-elevated, #FAF8F5);
      }
      .smyk1219-tabs {
        display: flex; gap: 8px; padding: 10px 18px;
        border-bottom: 1px solid var(--border-subtle, rgba(15,23,42,0.08));
      }
      .smyk1219-tab-btn {
        min-height: 40px; padding: 8px 14px; border-radius: 999px; font-size: 13px; font-weight: 800;
        border: 1px solid var(--border-subtle, rgba(15,23,42,0.14));
        background: var(--bg-card, #fff); color: var(--text-primary, #18181B); cursor: pointer;
      }
      .smyk1219-tab-btn.active {
        background: linear-gradient(135deg, #6D5DFB, #E0569C); color: #fff; border-color: transparent;
      }
      .smyk1219-body { padding: 13px 16px; overflow-y: auto; flex: 1; }
      .smyk1219-cat-grid {
        display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-bottom: 6px;
      }
      @media (max-width: 600px) {
        .smyk1219-cat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
      .smyk1219-cat-pill {
        min-height: 44px; padding: 7px 9px; border-radius: 11px; text-align: left; cursor: pointer;
        border: 1.5px solid var(--border-subtle, rgba(15,23,42,0.14));
        background: var(--bg-elevated, #FAF8F5); color: var(--text-primary, #18181B);
      }
      .smyk1219-cat-pill.active {
        border-color: #6D5DFB; background: rgba(109,93,251,0.12); box-shadow: 0 0 0 2px rgba(109,93,251,0.18);
      }
      .smyk1219-urg-row { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 4px; }
      .smyk1219-urg-pill {
        min-height: 36px; padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 800;
        border: 1.5px solid var(--border-subtle, #CBD5E1); background: var(--bg-card, #fff);
        color: var(--text-primary, #18181B); cursor: pointer;
      }
      .smyk1219-urg-pill.active { outline: 2px solid #6D5DFB; outline-offset: 1px; }
      .smyk1219-inp, .smyk1219-sel, .smyk1219-ta {
        width: 100%; box-sizing: border-box; padding: 8px 11px; border-radius: 10px; font-size: 13px;
        border: 1.5px solid var(--border-subtle, #CBD5E1);
        background: var(--bg-input, #fff); color: var(--text-primary, #18181B);
      }
      .smyk1219-tkt-card {
        border: 1px solid var(--border-subtle, rgba(15,23,42,0.12)); border-radius: 14px;
        padding: 12px 14px; margin-bottom: 10px; background: var(--bg-elevated, #FAF8F5);
      }
      .smyk1219-tkt-card.is-overdue { border-left: 4px solid #DC2626; }
      .smyk1219-btn {
        min-height: 38px; padding: 7px 12px; border-radius: 10px; font-size: 12.5px; font-weight: 800;
        cursor: pointer; border: 1px solid transparent;
      }
      .smyk1219-btn-pri { background: linear-gradient(135deg, #6D5DFB, #4F46E5); color: #fff; }
      .smyk1219-btn-ok { background: #10B981; color: #fff; }
      .smyk1219-btn-warn { background: #EF4444; color: #fff; }
      .smyk1219-btn-ghost { background: var(--bg-card, #fff); color: var(--text-primary, #18181B); border-color: var(--border-subtle, #CBD5E1); }
      @media (max-width: 768px) {
        #smyk1219HelpdeskBackdrop { padding: 0; align-items: flex-end; }
        #smyk1219HelpdeskSheet { border-radius: 18px 18px 0 0; max-height: 94dvh; }
      }
    `;
    document.head.appendChild(st);
  }

  function openHelpdeskTicketsDrawerV1219(initialTab, prefill) {
    injectHelpdeskStylesV1219();
    const existing = document.getElementById('smyk1219HelpdeskBackdrop');
    if (existing) existing.remove();

    const ctx = getAuthCtxV1219();
    const pf = (prefill && typeof prefill === 'object') ? prefill : {};
    let activeTab = initialTab === 'list' ? 'list' : 'raise';
    let selectedCategory = cleanStr(pf.category).toLowerCase() || 'portal';
    if (!CATEGORIES_UI.some((c) => c.key === selectedCategory)) selectedCategory = 'portal';
    let selectedUrgency = cleanStr(pf.urgency) || 'normal_48h';
    let draftTitle = cleanStr(pf.title || '');
    let draftDesc = cleanStr(pf.description || '');
    let draftBranch = cleanStr(pf.branch || ctx.branch || 'Head Office');
    // v12.1.55 (Gate 174): the + Quick-Create "हिं" button opens the ticket with Hindi dictation (hi-IN); default stays en-IN.
    const voiceLang = cleanStr(pf.voiceLang) === 'hi-IN' ? 'hi-IN' : 'en-IN';
    let voiceRec = null;
    let isUserRecording = false;
    let userStopped = false;
    let voiceRestartTimer = null;
    let voiceCommittedBase = '';
    let voiceSessionFinal = '';
    let compressedPhotoDataUrl = '';
    let activeStatusFilter = 'ALL';

    function joinSpeechChunksV1219() {
      const parts = [];
      for (let i = 0; i < arguments.length; i++) {
        const s = cleanStr(arguments[i]);
        if (s) parts.push(s);
      }
      return parts.join(' ').replace(/\s{2,}/g, ' ').trim();
    }

    function updateMicUiV1219(statusText) {
      const micBtn = document.getElementById('smyk1219VoiceMicBtn');
      const hintEl = document.getElementById('smyk1219MicHint');
      if (micBtn) {
        micBtn.textContent = isUserRecording ? '⏹ Stop Recording' : '🎤 Speak Issue';
        micBtn.className = isUserRecording ? 'smyk1219-btn smyk1219-btn-warn' : 'smyk1219-btn smyk1219-btn-pri';
      }
      if (hintEl && statusText != null) {
        hintEl.textContent = statusText;
      }
    }

    function stopDictationV1219(explicitStop, statusText) {
      if (explicitStop !== false) userStopped = true;
      isUserRecording = false;
      if (voiceRestartTimer) {
        clearTimeout(voiceRestartTimer);
        voiceRestartTimer = null;
      }
      if (voiceSessionFinal) {
        voiceCommittedBase = joinSpeechChunksV1219(voiceCommittedBase, voiceSessionFinal);
        voiceSessionFinal = '';
      }
      const descEl = document.getElementById('smyk1219Desc');
      if (descEl && voiceCommittedBase && !cleanStr(descEl.value)) {
        descEl.value = voiceCommittedBase;
      }
      if (descEl) draftDesc = cleanStr(descEl.value);
      const titleEl = document.getElementById('smyk1219Title');
      if (titleEl) draftTitle = cleanStr(titleEl.value);
      const recToStop = voiceRec;
      voiceRec = null;
      if (recToStop) {
        try { recToStop.onresult = null; recToStop.onerror = null; recToStop.onend = null; } catch (_eClr) {}
        try { recToStop.stop(); } catch (_eSt) {}
      }
      updateMicUiV1219(
        statusText !== undefined
          ? statusText
          : '✅ Voice transcribed into Description — attach a photo or tap Raise Ticket!'
      );
    }

    function scheduleDictationRestartV1219() {
      if (!isUserRecording || userStopped || !bd.isConnected || activeTab !== 'raise') return;
      if (voiceRestartTimer) return;
      voiceRestartTimer = setTimeout(() => {
        voiceRestartTimer = null;
        if (!isUserRecording || userStopped || !bd.isConnected || activeTab !== 'raise') return;
        startDictationSessionV1219();
      }, 150);
    }

    function startDictationSessionV1219() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR || !isUserRecording || userStopped || !bd.isConnected || activeTab !== 'raise') return;
      if (voiceRec) {
        try { voiceRec.onresult = null; voiceRec.onerror = null; voiceRec.onend = null; voiceRec.stop(); } catch (_ePre) {}
        voiceRec = null;
      }
      try {
        const rec = new SR();
        voiceRec = rec;
        voiceSessionFinal = '';
        rec.lang = voiceLang;
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (ev) => {
          if (voiceRec !== rec || !isUserRecording || userStopped) return;
          let sessionFinal = '';
          let sessionInterim = '';
          for (let i = 0; i < ev.results.length; i++) {
            const res = ev.results[i];
            const piece = cleanStr(res && res[0] && res[0].transcript);
            if (!piece) continue;
            if (res.isFinal) sessionFinal = joinSpeechChunksV1219(sessionFinal, piece);
            else sessionInterim = joinSpeechChunksV1219(sessionInterim, piece);
          }
          voiceSessionFinal = sessionFinal;
          const combined = joinSpeechChunksV1219(voiceCommittedBase, sessionFinal, sessionInterim);
          const descEl = document.getElementById('smyk1219Desc');
          const titleEl = document.getElementById('smyk1219Title');
          if (descEl && combined) {
            descEl.value = combined;
            draftDesc = combined;
          }
          const titleSource = joinSpeechChunksV1219(sessionFinal, sessionInterim);
          if (titleEl && !cleanStr(titleEl.value) && titleSource) {
            titleEl.value = titleSource.slice(0, 80);
            draftTitle = titleEl.value;
          }
        };
        rec.onerror = (ev) => {
          if (voiceRec !== rec) return;
          const code = cleanStr(ev && ev.error).toLowerCase();
          if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
            stopDictationV1219(true, '⚠️ Mic permission blocked — allow microphone access in browser and tap 🎤 Speak Issue.');
            return;
          }
          // Transient error (no-speech / aborted / network): commit finalized text & seamlessly auto-restart
          if (voiceSessionFinal) {
            voiceCommittedBase = joinSpeechChunksV1219(voiceCommittedBase, voiceSessionFinal);
            voiceSessionFinal = '';
          }
          voiceRec = null;
          if (isUserRecording && !userStopped && bd.isConnected && activeTab === 'raise') {
            scheduleDictationRestartV1219();
          }
        };
        rec.onend = () => {
          if (voiceRec && voiceRec !== rec) return;
          if (voiceSessionFinal) {
            voiceCommittedBase = joinSpeechChunksV1219(voiceCommittedBase, voiceSessionFinal);
            voiceSessionFinal = '';
          }
          const descEl = document.getElementById('smyk1219Desc');
          if (descEl && voiceCommittedBase) {
            descEl.value = voiceCommittedBase;
            draftDesc = voiceCommittedBase;
          }
          voiceRec = null;
          if (isUserRecording && !userStopped && bd.isConnected && activeTab === 'raise') {
            scheduleDictationRestartV1219();
            return;
          }
          isUserRecording = false;
          updateMicUiV1219('✅ Voice transcribed into Description — attach a photo or tap Raise Ticket!');
        };
        rec.start();
      } catch (_eStart) {
        voiceRec = null;
        if (isUserRecording && !userStopped && bd.isConnected && activeTab === 'raise') {
          scheduleDictationRestartV1219();
        } else {
          stopDictationV1219(true, '⚠️ Could not start microphone — tap 🎤 Speak Issue to retry.');
        }
      }
    }

    function compressCanvasTo350KbV1219(srcCanvas) {
      const maxDim = 1280;
      let w = srcCanvas.width || 1280;
      let h = srcCanvas.height || 720;
      if (w > maxDim || h > maxDim) {
        if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
        else { w = Math.round((w * maxDim) / h); h = maxDim; }
      }
      const out = document.createElement('canvas');
      out.width = Math.max(1, w);
      out.height = Math.max(1, h);
      const octx = out.getContext('2d');
      octx.drawImage(srcCanvas, 0, 0, out.width, out.height);
      let q = 0.78;
      let dataUrl = out.toDataURL('image/jpeg', q);
      while (dataUrl.length > 460000 && q > 0.35) {
        q -= 0.1;
        dataUrl = out.toDataURL('image/jpeg', q);
      }
      return dataUrl;
    }

    async function captureCurrentScreenV1219() {
      syncDraftInputs();
      let captured = '';
      const isHeadless = Boolean(navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent || ''));
      const stageEl = document.getElementById('smyk700AppleOsStage') || document.querySelector('main');
      const snapTitle = cleanStr(document.title || 'Samyak One Portal');
      const stageTxtSnapshot = cleanStr((stageEl && stageEl.innerText) || '').replace(/\s+/g, ' ').slice(0, 900);
      bd.style.visibility = 'hidden';
      bd.style.opacity = '0';
      bd.style.pointerEvents = 'none';
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      try {
        // Primary: Native display/tab frame capture via getDisplayMedia (preferCurrentTab)
        if (!isHeadless && navigator.mediaDevices && typeof navigator.mediaDevices.getDisplayMedia === 'function') {
          let stream = null;
          try {
            stream = await navigator.mediaDevices.getDisplayMedia({
              video: { cursor: 'never', preferCurrentTab: true },
              audio: false,
              preferCurrentTab: true
            });
            await new Promise((r) => setTimeout(r, 120));
            const vid = document.createElement('video');
            vid.srcObject = stream;
            vid.muted = true;
            await vid.play();
            await new Promise((r) => setTimeout(r, 150));
            const c = document.createElement('canvas');
            c.width = vid.videoWidth || window.innerWidth || 1280;
            c.height = vid.videoHeight || window.innerHeight || 720;
            c.getContext('2d').drawImage(vid, 0, 0, c.width, c.height);
            captured = compressCanvasTo350KbV1219(c);
          } catch (_eDisp) {
            // User cancelled or browser lacks getDisplayMedia -> fall back to clean underlying workspace snapshot
          } finally {
            if (stream && typeof stream.getTracks === 'function') {
              stream.getTracks().forEach((tr) => { try { tr.stop(); } catch (_e) {} });
            }
          }
        }
        // Fallback: Render underlying background stage content cleanly (excluding Helpdesk modal)
        if (!captured) {
          const vw = Math.min(1280, window.innerWidth || 1280);
          const vh = Math.min(720, window.innerHeight || 720);
          const c = document.createElement('canvas');
          c.width = vw;
          c.height = vh;
          const g = c.getContext('2d');
          g.fillStyle = '#F8FAFC';
          g.fillRect(0, 0, vw, vh);
          g.fillStyle = '#0F766E';
          g.fillRect(0, 0, vw, 52);
          g.fillStyle = '#FFFFFF';
          g.font = 'bold 18px system-ui, -apple-system, sans-serif';
          g.fillText(snapTitle + ' · Underlying Screen Snapshot (' + (new Date().toLocaleString()) + ')', 20, 32);
          g.fillStyle = '#334155';
          g.font = '13px monospace';
          g.fillText('URL: ' + window.location.href.slice(0, 110), 20, 78);
          const pageTxt = stageTxtSnapshot || cleanStr((document.body && document.body.innerText) || '').replace(/\s+/g, ' ').slice(0, 900);
          g.fillStyle = '#0F172A';
          g.font = '14px system-ui, -apple-system, sans-serif';
          for (let li = 0; li < 14; li++) {
            const line = pageTxt.slice(li * 82, (li + 1) * 82);
            if (!line) break;
            g.fillText(line, 20, 114 + li * 26);
          }
          captured = compressCanvasTo350KbV1219(c);
        }
      } finally {
        bd.style.visibility = '';
        bd.style.opacity = '';
        bd.style.pointerEvents = '';
      }
      if (captured) {
        compressedPhotoDataUrl = captured;
        showToastV1219('Screen Captured!', 'Compressed screenshot attached (<= 350 KB).');
        renderRaiseForm();
      }
    }

    function syncDraftInputs() {
      const tEl = document.getElementById('smyk1219Title');
      const dEl = document.getElementById('smyk1219Desc');
      const bEl = document.getElementById('smyk1219Branch');
      if (tEl) draftTitle = cleanStr(tEl.value);
      if (dEl) draftDesc = cleanStr(dEl.value);
      if (bEl) draftBranch = cleanStr(bEl.value) || draftBranch;
    }

    async function handlePasteScreenshotV1219(ev) {
      if (!document.getElementById('smyk1219HelpdeskBackdrop')) {
        window.removeEventListener('paste', handlePasteScreenshotV1219);
        return;
      }
      const items = (ev.clipboardData && ev.clipboardData.items) || [];
      for (let i = 0; i < items.length; i++) {
        if (items[i] && items[i].type && items[i].type.indexOf('image/') === 0) {
          ev.preventDefault();
          const blob = items[i].getAsFile();
          if (!blob) return;
          syncDraftInputs();
          const stEl = document.getElementById('smyk1219PhotoStatus');
          if (stEl) stEl.textContent = 'Compressing pasted screenshot...';
          try {
            compressedPhotoDataUrl = await compressPhotoTo350KbV1219(blob);
            showToastV1219('Screenshot Pasted!', 'Clipboard image compressed & attached.');
            renderRaiseForm();
          } catch (err) {
            showToastV1219('Paste Error', err.message, true);
          }
          return;
        }
      }
    }

    function closeHelpdeskModalV1219() {
      window.removeEventListener('paste', handlePasteScreenshotV1219);
      stopDictationV1219(true);
      bd.remove();
    }
    window.addEventListener('paste', handlePasteScreenshotV1219);

    const bd = document.createElement('div');
    bd.id = 'smyk1219HelpdeskBackdrop';
    bd.innerHTML = `
      <div id="smyk1219HelpdeskSheet" role="dialog" aria-label="Samyak Tickets & Helpdesk">
        <div class="smyk1219-hdr">
          <div>
            <div style="font-size:16px;font-weight:900;">🎫 Tickets &amp; Helpdesk</div>
            <div style="font-size:11.5px;color:var(--text-secondary,#4B5563);">PostgreSQL-Only · Auto-Routes &amp; 2-Way Syncs Live with Tasks</div>
          </div>
          <button type="button" id="smyk1219CloseBtn" class="smyk1219-btn smyk1219-btn-ghost" aria-label="Close">✕</button>
        </div>
        <div class="smyk1219-tabs">
          <button type="button" class="smyk1219-tab-btn" data-htab="raise">➕ Raise Ticket (4-Tap)</button>
          <button type="button" class="smyk1219-tab-btn" data-htab="list">📋 My / Assigned Tickets</button>
        </div>
        <div id="smyk1219Body" class="smyk1219-body"></div>
      </div>
    `;
    document.body.appendChild(bd);

    bd.querySelector('#smyk1219CloseBtn').addEventListener('click', closeHelpdeskModalV1219);
    bd.addEventListener('click', (e) => { if (e.target === bd) closeHelpdeskModalV1219(); });

    function syncTabs() {
      bd.querySelectorAll('.smyk1219-tab-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-htab') === activeTab);
      });
      if (activeTab === 'raise') renderRaiseForm();
      else {
        stopDictationV1219(true);
        renderTicketsList();
      }
    }

    bd.querySelectorAll('.smyk1219-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        activeTab = b.getAttribute('data-htab');
        syncTabs();
      });
    });

    function renderRaiseForm() {
      const body = document.getElementById('smyk1219Body');
      const catMeta = CATEGORIES_UI.find((c) => c.key === selectedCategory) || CATEGORIES_UI[0];
      const branchOpts = ctx.branches.includes(draftBranch) ? ctx.branches : [draftBranch, ...ctx.branches];
      body.innerHTML = `
        <form id="smyk1219RaiseForm" style="display:flex;flex-direction:column;gap:10px;">
          <div>
            <div style="font-size:12px;font-weight:800;margin-bottom:5px;">1. Pick Category · <span style="color:#6D5DFB;">Auto-routes to: ${escHtml(catMeta.route)}</span></div>
            <div class="smyk1219-cat-grid">
              ${CATEGORIES_UI.map((c) => `
                <button type="button" class="smyk1219-cat-pill ${c.key === selectedCategory ? 'active' : ''}" data-cat="${c.key}">
                  <div style="font-size:12.5px;font-weight:800;">${c.icon} ${escHtml(c.label)}</div>
                  <div style="font-size:10.5px;color:var(--text-secondary,#4B5563);margin-top:1px;">→ ${escHtml(c.route)}</div>
                </button>
              `).join('')}
            </div>
            <div style="font-size:11px;color:var(--text-secondary,#4B5563);">${escHtml(catMeta.hint)}</div>
          </div>

          <div>
            <div style="font-size:12px;font-weight:800;margin-bottom:5px;">2. Urgency &amp; SLA</div>
            <div class="smyk1219-urg-row">
              ${URGENCIES_UI.map((u) => `
                <button type="button" class="smyk1219-urg-pill ${u.key === selectedUrgency ? 'active' : ''}" data-urg="${u.key}" style="background:${u.bg};color:${u.fg};border-color:${u.bd};">${u.label}</button>
              `).join('')}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px;">
            <div>
              <label style="font-size:12px;font-weight:800;display:block;margin-bottom:4px;">3. Issue Headline *</label>
              <input id="smyk1219Title" class="smyk1219-inp" required minlength="3" maxlength="180" value="${escHtml(draftTitle)}" placeholder="e.g. Due form button not responding / Website link error" />
            </div>
            <div>
              <label for="smyk1219Branch" style="font-size:12px;font-weight:800;display:block;margin-bottom:4px;">Branch</label>
              <select id="smyk1219Branch" class="smyk1219-sel" aria-label="Branch">
                ${branchOpts.map((b) => `<option value="${escHtml(b)}" ${b === draftBranch ? 'selected' : ''}>${escHtml(b)}</option>`).join('')}
              </select>
            </div>
          </div>

          ${selectedCategory === 'infra_bills' ? `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:9px;">
              <div>
                <label style="font-size:12px;font-weight:800;display:block;margin-bottom:4px;">Bill Amount (₹, optional)</label>
                <input id="smyk1219BillAmt" type="number" min="0" step="1" class="smyk1219-inp" placeholder="e.g. 4850" />
              </div>
              <div>
                <label style="font-size:12px;font-weight:800;display:block;margin-bottom:4px;">Bill Due Date (optional)</label>
                <input id="smyk1219BillDue" type="date" class="smyk1219-inp" />
              </div>
            </div>
          ` : ''}

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
              <label style="font-size:12px;font-weight:800;">Details / Room / Asset / Website URL</label>
              <div style="display:flex;gap:6px;align-items:center;">
                <button type="button" id="smyk1219VoiceMicBtn" class="smyk1219-btn ${isUserRecording ? 'smyk1219-btn-warn' : 'smyk1219-btn-pri'}" style="min-height:32px;padding:4px 10px;font-size:11.5px;" data-ticket-mic="1">${isUserRecording ? '⏹ Stop Recording' : '🎤 Speak Issue'}</button>
              </div>
            </div>
            <textarea id="smyk1219Desc" class="smyk1219-ta" rows="2" placeholder="Speak with 🎤 mic or type exact page, room, PC #, bill number, or error message...">${escHtml(draftDesc)}</textarea>
            <div id="smyk1219MicHint" style="font-size:10.5px;color:var(--text-secondary,#4B5563);margin-top:2px;">${isUserRecording ? '🎙️ Listening continuously in Hinglish — tap ⏹ Stop Recording when done.' : 'Tip: Tap 🎤 Speak Issue to dictate continuously in Hinglish, or press Cmd+V / Ctrl+V to paste a screenshot.'}</div>
          </div>

          <div>
            <div style="font-size:12px;font-weight:800;margin-bottom:5px;">4. Attach Screenshot / Photo · Auto-compressed ≤ 350 KB</div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
              <button type="button" id="smyk1219CaptureScreenBtn" class="smyk1219-btn smyk1219-btn-pri" style="min-height:36px;padding:6px 11px;font-size:12px;">📸 Capture Current Screen</button>
              <button type="button" id="smyk1219PasteBtn" class="smyk1219-btn smyk1219-btn-ghost" style="min-height:36px;padding:6px 11px;font-size:12px;">📋 Paste Screenshot (Cmd+V)</button>
              <label class="smyk1219-btn smyk1219-btn-ghost" style="min-height:36px;padding:6px 11px;font-size:12px;display:inline-flex;align-items:center;gap:5px;box-sizing:border-box;">
                🖼️ Upload / Camera
                <input id="smyk1219UploadInput" type="file" accept="image/*" data-smyk1214-cam-wired="1" style="display:none;" />
              </label>
              <span id="smyk1219PhotoStatus" style="font-size:11.5px;color:var(--text-secondary,#4B5563);">${compressedPhotoDataUrl ? '✅ Screenshot ready' : 'Optional'}</span>
            </div>
            ${compressedPhotoDataUrl ? `
              <div style="margin-top:8px;display:inline-flex;align-items:flex-start;gap:8px;position:relative;">
                <img src="${compressedPhotoDataUrl}" alt="Ticket preview" style="max-height:96px;border-radius:10px;border:1px solid var(--border-subtle,#CBD5E1);" />
                <button type="button" id="smyk1219RemovePhotoBtn" class="smyk1219-btn smyk1219-btn-warn" style="min-height:28px;padding:2px 8px;font-size:11.5px;" aria-label="Remove screenshot">× Remove</button>
              </div>
            ` : ''}
          </div>

          <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:2px;">
            <button type="submit" id="smyk1219SubmitBtn" class="smyk1219-btn smyk1219-btn-pri" style="min-height:42px;padding:9px 20px;font-size:13.5px;">🚀 Raise Ticket &amp; Sync Task</button>
          </div>
        </form>
      `;

      body.querySelectorAll('.smyk1219-cat-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncDraftInputs();
          selectedCategory = btn.getAttribute('data-cat');
          renderRaiseForm();
        });
      });
      body.querySelectorAll('.smyk1219-urg-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncDraftInputs();
          selectedUrgency = btn.getAttribute('data-urg');
          renderRaiseForm();
        });
      });

      const branchSel = document.getElementById('smyk1219Branch');
      if (branchSel) branchSel.addEventListener('change', () => { draftBranch = cleanStr(branchSel.value); });

      const micBtn = document.getElementById('smyk1219VoiceMicBtn');
      if (micBtn) {
        micBtn.addEventListener('click', () => {
          const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
          const hintEl = document.getElementById('smyk1219MicHint');
          if (!SR) {
            if (hintEl) hintEl.textContent = '⚠️ Voice dictation requires Chrome, Edge, or Safari with microphone permission.';
            showToastV1219('Mic Unavailable', 'Use Chrome/Edge/Safari for 🎤 hands-free dictation.', true);
            return;
          }
          if (isUserRecording) {
            stopDictationV1219(true);
            return;
          }
          userStopped = false;
          isUserRecording = true;
          voiceCommittedBase = cleanStr((document.getElementById('smyk1219Desc') || {}).value);
          voiceSessionFinal = '';
          updateMicUiV1219('🎙️ Listening continuously in Hinglish — tap ⏹ Stop Recording when done.');
          startDictationSessionV1219();
        });
      }

      async function handleFilePick(ev) {
        const f = ev.target && ev.target.files && ev.target.files[0];
        if (!f) return;
        syncDraftInputs();
        const stEl = document.getElementById('smyk1219PhotoStatus');
        if (stEl) stEl.textContent = 'Compressing photo...';
        try {
          compressedPhotoDataUrl = await compressPhotoTo350KbV1219(f);
          renderRaiseForm();
        } catch (err) {
          showToastV1219('Photo Error', err.message, true);
        }
      }
      const uploadIn = document.getElementById('smyk1219UploadInput');
      if (uploadIn) uploadIn.addEventListener('change', handleFilePick);
      const capBtn = document.getElementById('smyk1219CaptureScreenBtn');
      if (capBtn) capBtn.addEventListener('click', captureCurrentScreenV1219);
      const pasteBtn = document.getElementById('smyk1219PasteBtn');
      if (pasteBtn) {
        pasteBtn.addEventListener('click', async () => {
          try {
            if (navigator.clipboard && typeof navigator.clipboard.read === 'function') {
              const clipItems = await navigator.clipboard.read();
              for (const ci of clipItems) {
                const imgType = (ci.types || []).find((t) => t.startsWith('image/'));
                if (imgType) {
                  syncDraftInputs();
                  const blob = await ci.getType(imgType);
                  compressedPhotoDataUrl = await compressPhotoTo350KbV1219(blob);
                  showToastV1219('Screenshot Pasted!', 'Clipboard image compressed & attached.');
                  renderRaiseForm();
                  return;
                }
              }
            }
          } catch (_eClip) {}
          showToastV1219('Paste Ready (Cmd+V / Ctrl+V)', 'Press Cmd+V or Ctrl+V anywhere in this window to attach a copied screenshot.');
        });
      }
      const rmPhotoBtn = document.getElementById('smyk1219RemovePhotoBtn');
      if (rmPhotoBtn) {
        rmPhotoBtn.addEventListener('click', () => {
          syncDraftInputs();
          compressedPhotoDataUrl = '';
          renderRaiseForm();
        });
      }

      const form = document.getElementById('smyk1219RaiseForm');
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        stopDictationV1219(true);
        const btn = document.getElementById('smyk1219SubmitBtn');
        if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
        try {
          const payload = {
            sourceSurface: 'portal',
            pageUrl: window.location.href,
            category: selectedCategory,
            urgency: selectedUrgency,
            branch: cleanStr((document.getElementById('smyk1219Branch') || {}).value),
            title: cleanStr((document.getElementById('smyk1219Title') || {}).value),
            description: cleanStr((document.getElementById('smyk1219Desc') || {}).value),
            billAmount: (document.getElementById('smyk1219BillAmt') || {}).value || null,
            billDueDate: (document.getElementById('smyk1219BillDue') || {}).value || null,
            photoUrl: compressedPhotoDataUrl
          };
          const r = await fetch(`/api/v1219/tickets?${buildAuthQsV1219()}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          const d = await r.json();
          if (!r.ok || !d.ok) {
            showToastV1219('Could not raise ticket', d.error || 'Please check fields.', true);
            if (btn) { btn.disabled = false; btn.textContent = '🚀 Raise Ticket & Sync Task'; }
            return;
          }
          compressedPhotoDataUrl = '';
          showToastV1219(`Ticket ${d.ticketId} Created!`, `Linked Task ${d.linkedTaskId} synced.`);
          activeTab = 'list';
          syncTabs();
        } catch (err) {
          showToastV1219('Network Error', err.message, true);
          if (btn) { btn.disabled = false; btn.textContent = '🚀 Raise Ticket & Sync Task'; }
        }
      });
    }

    async function renderTicketsList() {
      const body = document.getElementById('smyk1219Body');
      body.innerHTML = '<div style="padding:18px;text-align:center;font-size:13px;color:var(--text-secondary,#4B5563);">Loading tickets...</div>';
      try {
        const r = await fetch(`/api/v1219/tickets?${buildAuthQsV1219({ status: activeStatusFilter })}`, { cache: 'no-store' });
        const d = await r.json();
        if (!r.ok || !d.ok) {
          body.innerHTML = `<div style="color:#DC2626;font-weight:700;">${escHtml(d.error || 'Failed to load tickets')}</div>`;
          return;
        }
        const tickets = d.tickets || [];
        const filters = ['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'OVERDUE', 'CLOSED'];
        body.innerHTML = `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;align-items:center;justify-content:space-between;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${filters.map((f) => `
                <button type="button" class="smyk1219-btn ${activeStatusFilter === f ? 'smyk1219-btn-pri' : 'smyk1219-btn-ghost'}" data-stf="${f}" style="min-height:32px;padding:4px 10px;font-size:11.5px;">${f === 'ALL' ? 'All' : f.replace('_', ' ')}</button>
              `).join('')}
            </div>
            ${d.overdueCount > 0 ? `<span style="background:#FEE2E2;color:#B91C1C;border:1px solid #FCA5A5;border-radius:999px;padding:3px 10px;font-size:11.5px;font-weight:800;">🚨 ${d.overdueCount} OVERDUE</span>` : ''}
          </div>
          ${tickets.length === 0 ? `<div style="padding:24px;text-align:center;color:var(--text-secondary,#4B5563);">No tickets match this filter. Tap <strong>Raise Ticket</strong> to log an issue.</div>` : tickets.map((t) => {
            const isReporter = t.reporterEmail === ctx.email;
            const isAssignee = (t.assignedToEmails || []).includes(ctx.email) || ctx.isAdmin;
            return `
              <div class="smyk1219-tkt-card ${t.isOverdue ? 'is-overdue' : ''}" data-tid="${escHtml(t.ticketId)}">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
                  <div style="font-size:13.5px;font-weight:800;">
                    <span style="color:#6D5DFB;">${escHtml(t.ticketId)}</span> · ${escHtml(t.title)}
                  </div>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                    <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(109,93,251,0.12);color:#4F46E5;">${escHtml(t.status)}</span>
                    <span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:${t.isOverdue ? '#FEE2E2' : 'rgba(15,23,42,0.06)'};color:${t.isOverdue ? '#B91C1C' : 'var(--text-secondary,#4B5563)'};">${escHtml(t.urgencyBadge)} · ${escHtml(t.slaCountdown)}</span>
                  </div>
                </div>
                <div style="font-size:11.5px;color:var(--text-secondary,#4B5563);margin-top:4px;">
                  ${escHtml(t.categoryLabel)} · ${escHtml(t.branch || t.sourceSurface)} · Task: <code>${escHtml(t.linkedTaskId)}</code> · Assigned: ${escHtml((t.assignedToRoles || []).join(' + '))}
                  ${t.billAmount != null ? ` · Bill: <strong>₹${Number(t.billAmount).toLocaleString('en-IN')}</strong>` : ''}
                </div>
                ${t.description ? `<div style="font-size:12px;margin-top:6px;">${escHtml(t.description)}</div>` : ''}
                ${t.resolutionNote ? `<div style="font-size:12px;margin-top:6px;padding:6px 9px;border-radius:8px;background:rgba(16,185,129,0.10);color:#065F46;"><strong>Resolution:</strong> ${escHtml(t.resolutionNote)}</div>` : ''}
                ${t.photoUrl ? `<div style="margin-top:6px;"><img src="${escHtml(t.photoUrl)}" alt="Attachment" style="max-height:84px;border-radius:8px;border:1px solid var(--border-subtle,#CBD5E1);" /></div>` : ''}
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
                  ${isAssignee && ['OPEN', 'REOPENED'].includes(t.status) ? `<button type="button" class="smyk1219-btn smyk1219-btn-ghost smyk1219-act" data-act="start" data-tid="${escHtml(t.ticketId)}">▶ Start Work</button>` : ''}
                  ${isAssignee && ['OPEN', 'IN_PROGRESS', 'REOPENED'].includes(t.status) ? `<button type="button" class="smyk1219-btn smyk1219-btn-pri smyk1219-act" data-act="resolve" data-tid="${escHtml(t.ticketId)}">✅ Mark Resolved</button>` : ''}
                  ${isReporter && !isAssignee && ['OPEN', 'IN_PROGRESS', 'REOPENED'].includes(t.status) ? `<button type="button" class="smyk1219-btn smyk1219-btn-ghost smyk1219-act" data-act="withdraw" data-tid="${escHtml(t.ticketId)}" title="v12.1.82 (TKT-2026-1105): close your own ticket when it is no longer needed">✖ Close (no longer needed)</button>` : ''}
                  ${(isReporter || ctx.isAdmin) && t.status === 'RESOLVED' ? `
                    <button type="button" class="smyk1219-btn smyk1219-btn-ok smyk1219-act" data-act="confirm_close" data-tid="${escHtml(t.ticketId)}">✅ Confirm Closed</button>
                    <button type="button" class="smyk1219-btn smyk1219-btn-warn smyk1219-act" data-act="reopen" data-tid="${escHtml(t.ticketId)}">🔁 Re-open (Not Fixed)</button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        `;

        body.querySelectorAll('button[data-stf]').forEach((b) => {
          b.addEventListener('click', () => { activeStatusFilter = b.getAttribute('data-stf'); renderTicketsList(); });
        });

        body.querySelectorAll('.smyk1219-act').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const tid = btn.getAttribute('data-tid');
            const act = btn.getAttribute('data-act');
            let payload = {};
            if (act === 'start') payload = { status: 'IN_PROGRESS' };
            else if (act === 'resolve') {
              const note = window.prompt('Enter short resolution note (optional):', 'Fixed & verified') || 'Resolved';
              payload = { status: 'RESOLVED', resolutionNote: note };
            } else if (act === 'confirm_close') {
              payload = { action: 'confirm_close' };
            } else if (act === 'withdraw') {
              // v12.1.82 (TKT-2026-1105): the reporter could only close after someone marked it Resolved — a closing comment left it open.
              const why = window.prompt('Close this ticket? Short reason (optional):', 'No longer needed');
              if (why === null) return;
              payload = { action: 'confirm_close', resolutionNote: 'Closed by reporter: ' + (String(why).trim() || 'No longer needed') };
            } else if (act === 'reopen') {
              const reason = window.prompt('Why is this issue still not fixed?', 'Issue persists') || 'Not fixed';
              payload = { action: 'reopen', reopenReason: reason };
            }
            btn.disabled = true;
            const pr = await fetch(`/api/v1219/tickets/${encodeURIComponent(tid)}?${buildAuthQsV1219()}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            });
            const pd = await pr.json();
            if (!pr.ok || !pd.ok) {
              showToastV1219('Update Failed', pd.error || 'Try again', true);
              btn.disabled = false;
              return;
            }
            showToastV1219(`Ticket ${tid} Updated`, `Status: ${pd.ticket && pd.ticket.status}`);
            renderTicketsList();
          });
        });
      } catch (err) {
        body.innerHTML = `<div style="color:#DC2626;font-weight:700;">${escHtml(err.message)}</div>`;
      }
    }

    syncTabs();
  }

  window.openHelpdeskTicketsDrawerV1219 = openHelpdeskTicketsDrawerV1219;
})(window, document);
