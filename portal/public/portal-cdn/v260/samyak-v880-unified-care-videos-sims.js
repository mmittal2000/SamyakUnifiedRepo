/* ============================================================================
 * SAMYAK UNIFIED MASTER v8.8.0 — UNIFIED CLIENT MODULE
 * 1. Top-Menu Project-Wise Animated Hinglish Onboarding Video Player (.mp3)
 * 2. Revived Care & Smile Hinglish Health Module (Animation + Audio + Jokes)
 * 3. Admin -> 777 SIM Management (192 Official SIMs, Edit/View/Sort RBAC)
 * 4. Saturday Cutoff HISAB Settlement Intel & Tally/SAP Exam Voucher Ledger
 * 5. Franchise Royalty Review-and-Send Queue (A3) & Counselor GMB Review QR
 * 6. Live Form Policy Enforcer (A1 Cash Locks SS, No CashGivenTo) & CMD Bulk Lock (A2)
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SMYK_V880_UNIFIED_BOOTED__) return;
  window.__SMYK_V880_UNIFIED_BOOTED__ = true;

  const ST880 = {
    videosCatalog: null,
    activeVideoProject: 'LEADS',
    audioEl: null,
    animTimer: null,
    careData: null,
    careJokeIdx: 0,
    simsData: null,
    simFilter: { q: '', provider: 'ALL', working: 'ALL', sortBy: 'sheetRow', sortDir: 'asc' }
  };

  function esc880(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr880(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function getViewer880() {
    const S = window.STATE || {};
    return (S.bootstrap && S.bootstrap.viewer) || S.viewer || {};
  }

  function getAuthParams880() {
    const S = window.STATE || {};
    const v = getViewer880();
    const email = S.email || v.email || '';
    const realEmail = S.realEmail || v.realEmail || email;
    const overrideRole = S.viewAsRole || '';
    return { email, realEmail, overrideRole };
  }

  async function apiGet880(urlPath) {
    const a = getAuthParams880();
    const sep = urlPath.includes('?') ? '&' : '?';
    const full = `${urlPath}${sep}email=${encodeURIComponent(a.email)}${a.overrideRole ? '&overrideRole=' + encodeURIComponent(a.overrideRole) : ''}`;
    const r = await fetch(full, {
      headers: {
        'x-samyak-user-email': a.email,
        'x-samyak-real-email': a.realEmail
      }
    });
    const j = await r.json().catch(() => ({ ok: false }));
    j._httpStatus = r.status;
    return j;
  }

  async function apiPost880(urlPath, bodyObj) {
    const a = getAuthParams880();
    const payload = Object.assign({ email: a.email, realAuthEmail: a.realEmail }, a.overrideRole ? { overrideRole: a.overrideRole } : {}, bodyObj || {});
    const r = await fetch(urlPath, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-samyak-user-email': a.email,
        'x-samyak-real-email': a.realEmail
      },
      body: JSON.stringify(payload)
    });
    const j = await r.json().catch(() => ({ ok: false }));
    j._httpStatus = r.status;
    return j;
  }

  function stopActiveAudio880() {
    if (ST880.animTimer) {
      clearInterval(ST880.animTimer);
      ST880.animTimer = null;
    }
    if (ST880.audioEl) {
      try {
        ST880.audioEl.pause();
      } catch (_e) {}
      ST880.audioEl = null;
    }
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_e2) {}
  }

  function closeModal880() {
    stopActiveAudio880();
    const el = document.getElementById('smyk880ModalBackdrop');
    if (el) el.remove();
  }
  window.closeModalV880 = closeModal880;

  function openModalShell880(innerHtml) {
    closeModal880();
    const bd = document.createElement('div');
    bd.id = 'smyk880ModalBackdrop';
    bd.className = 'smyk880-modal-backdrop';
    bd.addEventListener('click', (ev) => {
      if (ev.target === bd) closeModal880();
    });
    bd.innerHTML = `<div class="smyk880-modal-card">${innerHtml}</div>`;
    document.body.appendChild(bd);
    return bd;
  }

  // ==========================================================================
  // 1. PROJECT-WISE TOP-MENU ANIMATED HINGLISH ONBOARDING VIDEO PLAYER
  // ==========================================================================
  window.openProjectHinglishVideoV880 = async function (preferredProject) {
    if (!ST880.videosCatalog) {
      const res = await apiGet880('/api/v88/onboarding-videos/catalog');
      ST880.videosCatalog = (res && Array.isArray(res.guides) && res.guides.length) ? res.guides : [];
    }
    const guides = ST880.videosCatalog;
    if (!guides.length) return;
    const curTab = String(preferredProject || (window.STATE && window.STATE.activeTab) || 'LEADS').toUpperCase();
    const hit = guides.find(g => g.projectId === curTab || g.tabId === curTab) || guides[0];
    ST880.activeVideoProject = hit.projectId;
    renderVideoGuideModal880(hit, guides);
  };

  function renderVideoGuideModal880(guide, allGuides) {
    stopActiveAudio880();
    const scenes = Array.isArray(guide.scenes) ? guide.scenes : [];
    openModalShell880(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <div style="font-size:11.5px;font-weight:900;color:#2563eb;text-transform:uppercase;letter-spacing:0.04em;">🎬 Project-Wise Hinglish Onboarding Studio</div>
          <h3 style="margin:3px 0 0;font-size:18px;font-weight:900;">${esc880(guide.title)}</h3>
        </div>
        <button type="button" class="btn700 btn700-soft" onclick="window.closeModalV880()">✕ Close</button>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;">
        ${allGuides.map(g => `
          <button type="button" class="btn700 ${g.projectId === guide.projectId ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 10px;font-size:11.5px;" onclick="window.openProjectHinglishVideoV880('${esc880(g.projectId)}')">
            ${esc880(g.projectId.replace('_', ' '))}
          </button>
        `).join('')}
      </div>

      <div class="smyk880-video-stage">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div style="font-size:13.5px;font-weight:700;line-height:1.45;max-width:740px;" id="smyk880VideoSubtitle">
            🗣️ "${esc880(guide.summaryHinglish)}"
          </div>
          <div style="display:flex;gap:7px;align-items:center;">
            <button type="button" id="smyk880PlayGuideBtn" class="btn700 btn700-emerald" style="padding:7px 14px;font-size:12.5px;font-weight:900;" onclick="window.playHinglishGuideAudioV880()">
              ▶ Play Hinglish Audio
            </button>
            <button type="button" class="btn700 btn700-soft" style="padding:7px 11px;font-size:12px;" onclick="window.navV700 && window.navV700('${esc880(guide.tabId)}');window.closeModalV880();">
              Open Tab →
            </button>
          </div>
        </div>

        <div class="smyk880-scene-grid" id="smyk880ScenesWrap">
          ${scenes.map((sc, idx) => `
            <div class="smyk880-scene-box ${idx === 0 ? 'active-scene' : ''}" data-scene-idx="${idx}">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
                <span style="font-size:22px;">${esc880(sc.visualIcon || '✨')}</span>
                <span style="font-size:11.5px;font-weight:900;background:rgba(255,255,255,0.16);padding:2px 8px;border-radius:999px;">Step ${esc880(sc.step)}</span>
              </div>
              <div style="font-weight:800;font-size:13.5px;margin-bottom:4px;">${esc880(sc.heading)}</div>
              <div style="font-size:12px;color:#cbd5e1;line-height:1.42;">${esc880(sc.caption)}</div>
            </div>
          `).join('')}
        </div>

        <div class="smyk880-progress-track">
          <div class="smyk880-progress-fill" id="smyk880VideoProgFill"></div>
        </div>
      </div>
    `);

    window.playHinglishGuideAudioV880 = function () {
      stopActiveAudio880();
      const btn = document.getElementById('smyk880PlayGuideBtn');
      const fill = document.getElementById('smyk880VideoProgFill');
      const boxes = Array.from(document.querySelectorAll('#smyk880ScenesWrap .smyk880-scene-box'));
      const startSec = Number(guide.startSec || 0);
      const endSec = Number(guide.endSec || (startSec + 14));
      const dur = Math.max(4, endSec - startSec);

      const audio = new Audio(guide.audioUrl + '?v=8800');
      ST880.audioEl = audio;
      audio.addEventListener('loadedmetadata', () => {
        try { audio.currentTime = startSec; } catch (_e) {}
      });
      audio.play().then(() => {
        if (btn) btn.textContent = '🔊 Playing Hinglish...';
      }).catch(() => {
        // Fallback to browser hi-IN voice if autoplay blocked
        try {
          const u = new SpeechSynthesisUtterance(guide.summaryHinglish);
          u.lang = 'hi-IN';
          window.speechSynthesis.speak(u);
        } catch (_e2) {}
      });

      const t0 = Date.now();
      ST880.animTimer = setInterval(() => {
        const elapsed = audio.currentTime > startSec ? (audio.currentTime - startSec) : ((Date.now() - t0) / 1000);
        const pct = Math.min(100, Math.max(0, (elapsed / dur) * 100));
        if (fill) fill.style.width = pct.toFixed(1) + '%';
        if (boxes.length) {
          const activeIdx = Math.min(boxes.length - 1, Math.floor((pct / 100) * boxes.length));
          boxes.forEach((b, bi) => b.classList.toggle('active-scene', bi === activeIdx));
        }
        if (elapsed >= dur) {
          stopActiveAudio880();
          if (fill) fill.style.width = '100%';
          if (btn) btn.textContent = '↺ Replay Hinglish Guide';
        }
      }, 220);
    };
  }

  // ==========================================================================
  // 2. REVIVED CARE & SMILE HINGLISH HEALTH MODULE (ANIMATION + AUDIO + JOKE)
  // ==========================================================================
  window.openCareSmileModuleV880 = async function () {
    const res = await apiGet880('/api/v88/care-smile/hub');
    ST880.careData = res && res.ok ? res : {
      audioUrl: '/portal-cdn/v260/audio/care_smile_hinglish.mp3',
      teamSmileCountToday: 148,
      allJokes: [{ setup: 'Student ne poocha: "Sir, Excel mein sabse thandi jagah kaunsi hoti hai?"', punchline: 'Faculty bole: "Freeze Panes! Jacket pehen ke click karna!" 😄' }],
      steps: [
        { title: '5x Soft Eye Blink', hinglishCue: 'Screen se nazar hataiye aur aankhon ko 5 baar dheere se blink kijiye.' },
        { title: 'Shoulder Lift & Roll', hinglishCue: 'Shoulders ko upar uthaiye, peeche ghumaiye aur relax chhod dijiye.' },
        { title: 'Deep Breath & Smile', hinglishCue: 'Ek lambi gehri saans andar lijiye... aur muskurate hue bahar chhodiye!' }
      ]
    };
    renderCareSmileModal880();
  };

  function renderCareSmileModal880() {
    const d = ST880.careData;
    const jokes = d.allJokes || [];
    const jk = jokes[ST880.careJokeIdx % Math.max(1, jokes.length)] || { setup: '', punchline: '' };

    openModalShell880(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div style="font-size:11.5px;font-weight:900;color:#059669;text-transform:uppercase;">🌿 Samyak Care &amp; Smile Health Break</div>
          <h3 style="margin:3px 0 0;font-size:18.5px;font-weight:900;">2-Minute Seated Refresh + Hinglish Audio &amp; Daily Smile</h3>
        </div>
        <button type="button" class="btn700 btn700-soft" onclick="window.closeModalV880()">✕</button>
      </div>

      <div style="display:grid;grid-template-columns:210px 1fr;gap:18px;align-items:center;margin-top:14px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:16px;padding:16px;">
        <div style="text-align:center;">
          <div class="smyk880-care-avatar">
            <svg class="smyk880-care-svg" width="68" height="68" viewBox="0 0 68 68" fill="none">
              <circle cx="34" cy="34" r="30" fill="#10b981"/>
              <circle cx="24" cy="27" r="3.5" fill="#ffffff"/>
              <circle cx="44" cy="27" r="3.5" fill="#ffffff"/>
              <path d="M21 40 C26 49, 42 49, 47 40" stroke="#ffffff" stroke-width="4" stroke-linecap="round" fill="none"/>
            </svg>
          </div>
          <button type="button" id="smyk880CarePlayBtn" class="btn700 btn700-emerald" style="margin-top:12px;width:100%;font-weight:900;" onclick="window.playCareHinglishAudioV880()">
            ▶ Start Hinglish Coach
          </button>
        </div>

        <div>
          <div style="display:grid;gap:8px;" id="smyk880CareStepsList">
            ${(d.steps || []).map((st, idx) => `
              <div style="background:#ffffff;border:1px solid #d1fae5;border-radius:10px;padding:9px 12px;">
                <div style="font-weight:900;font-size:12.8px;color:#065f46;">Step ${idx + 1}: ${esc880(st.title)}</div>
                <div style="font-size:12px;color:#334155;margin-top:2px;">${esc880(st.hinglishCue)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <div class="smyk880-joke-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <span style="font-size:11.5px;font-weight:900;color:#b45309;">😄 AAJ KA SAMYAK OFFICE SMILE JOKE</span>
          <div style="display:flex;gap:7px;">
            <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;font-size:11.5px;" onclick="window.nextCareJokeV880()">🔄 Another Joke</button>
            <button type="button" class="btn700 btn700-amber" style="padding:4px 11px;font-size:11.5px;font-weight:900;" onclick="window.logCareSmileClickV880()">
              😊 Made Me Smile! (<span id="smyk880SmileCnt">${Number(d.teamSmileCountToday || 148)}</span>)
            </button>
          </div>
        </div>
        <div style="font-size:13.5px;font-weight:700;color:#1e293b;margin-top:7px;">${esc880(jk.setup)}</div>
        <div style="font-size:14px;font-weight:900;color:#047857;margin-top:4px;">${esc880(jk.punchline)}</div>
      </div>
    `);
  }

  window.playCareHinglishAudioV880 = function () {
    stopActiveAudio880();
    const d = ST880.careData || {};
    const btn = document.getElementById('smyk880CarePlayBtn');
    const audio = new Audio((d.audioUrl || '/portal-cdn/v260/audio/care_smile_hinglish.mp3') + '?v=8800');
    ST880.audioEl = audio;
    audio.play().then(() => {
      if (btn) btn.textContent = '🔊 Coach Speaking...';
    }).catch(() => {});
    audio.addEventListener('ended', () => {
      if (btn) btn.textContent = '↺ Replay Hinglish Coach';
    });
  };

  window.nextCareJokeV880 = function () {
    ST880.careJokeIdx += 1;
    renderCareSmileModal880();
  };

  window.logCareSmileClickV880 = async function () {
    const r = await apiPost880('/api/v88/care-smile/log-smile', {});
    if (r && r.ok) {
      if (ST880.careData) ST880.careData.teamSmileCountToday = r.teamSmileCountToday;
      const el = document.getElementById('smyk880SmileCnt');
      if (el) el.textContent = String(r.teamSmileCountToday);
    }
  };

  // ==========================================================================
  // 3. ADMIN -> 777 SIM MANAGEMENT WORKSPACE (192 OFFICIAL SIMs)
  // ==========================================================================
  window.openAdmin777SimsModalV880 = async function () {
    const f = ST880.simFilter;
    const qs = `q=${encodeURIComponent(f.q)}&provider=${encodeURIComponent(f.provider)}&working=${encodeURIComponent(f.working)}&sortBy=${encodeURIComponent(f.sortBy)}&sortDir=${encodeURIComponent(f.sortDir)}`;
    const res = await apiGet880(`/api/v88/admin/sims-777?${qs}`);
    if (!res || !res.ok) {
      alert((res && res.error) || '777 SIM Management is restricted to authorized Managers & leadership.');
      return;
    }
    ST880.simsData = res;
    const canEdit = Boolean(res.permissions && res.permissions.canEdit);
    const kp = res.kpis || {};

    openModalShell880(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <div style="font-size:11.5px;font-weight:900;color:#1d4ed8;text-transform:uppercase;">📱 Admin · 2026 Fees Received Form!777 Live 2-Way Sync</div>
          <h3 style="margin:3px 0 0;font-size:18px;font-weight:900;">
            777 &amp; 666 Official SIM Management (${kp.totalSims || 192} SIMs)
            <span style="margin-left:8px;font-size:11.5px;padding:3px 9px;border-radius:999px;background:${canEdit ? '#dcfce7;color:#166534' : '#eff6ff;color:#1d4ed8'};">
              ${canEdit ? '✏️ Edit + Sort Enabled (CMD / Rakesh / Meghna)' : '👁️ View & Sort Access (Manager+)'}
            </span>
          </h3>
        </div>
        <button type="button" class="btn700 btn700-soft" onclick="window.closeModalV880()">✕ Close</button>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin-top:12px;">
        <div class="card700" style="padding:9px 12px;"><div style="font-size:11px;color:#64748b;font-weight:700;">Total Official SIMs</div><div style="font-size:18px;font-weight:900;">${kp.totalSims || 192}</div></div>
        <div class="card700" style="padding:9px 12px;"><div style="font-size:11px;color:#64748b;font-weight:700;">Active Working</div><div style="font-size:18px;font-weight:900;color:#059669;">${kp.workingCount || 0}</div></div>
        <div class="card700" style="padding:9px 12px;"><div style="font-size:11px;color:#64748b;font-weight:700;">At CO / Available</div><div style="font-size:18px;font-weight:900;color:#2563eb;">${kp.atCoOrAvailableCount || 0}</div></div>
        <div class="card700" style="padding:9px 12px;"><div style="font-size:11px;color:#64748b;font-weight:700;">Vodafone-Idea / Jio</div><div style="font-size:18px;font-weight:900;">${kp.vodaCount || 0} / ${kp.jioCount || 0}</div></div>
        <div class="card700" style="padding:9px 12px;"><div style="font-size:11px;color:#64748b;font-weight:700;">666-Series Pool</div><div style="font-size:18px;font-weight:900;color:#7c3aed;">${kp.series666Count || 0}</div></div>
      </div>

      <div class="smyk880-strip" style="margin-top:12px;">
        <input id="smyk880SimQ" class="filter700-input" style="max-width:260px;padding:6px 10px;" placeholder="Search SIM number, Branch or Person..." value="${esc880(f.q)}" onkeydown="if(event.key==='Enter')window.applySim777FilterV880()" />
        <select id="smyk880SimProv" class="filter700-select" style="padding:6px 9px;" onchange="window.applySim777FilterV880()">
          <option value="ALL" ${f.provider === 'ALL' ? 'selected' : ''}>All Providers</option>
          <option value="voda" ${f.provider === 'voda' ? 'selected' : ''}>Voda / Vi</option>
          <option value="jio" ${f.provider === 'jio' ? 'selected' : ''}>Jio</option>
        </select>
        <select id="smyk880SimWork" class="filter700-select" style="padding:6px 9px;" onchange="window.applySim777FilterV880()">
          <option value="ALL" ${f.working === 'ALL' ? 'selected' : ''}>All Working States</option>
          <option value="working" ${f.working === 'working' ? 'selected' : ''}>Working</option>
          <option value="at co" ${f.working === 'at co' ? 'selected' : ''}>At CO</option>
          <option value="available" ${f.working === 'available' ? 'selected' : ''}>Available / Free</option>
        </select>
        <button type="button" class="btn700 btn700-blue" style="padding:6px 12px;" onclick="window.applySim777FilterV880()">🔍 Filter</button>
        <span style="font-size:11.5px;color:#64748b;margin-left:auto;">Click any column header to sort ↑↓ (${res.totalMatched} shown)</span>
      </div>

      <div style="max-height:52vh;overflow-y:auto;border:1px solid #e2e8f0;border-radius:12px;">
        <table class="smyk880-tbl">
          <thead>
            <tr>
              <th onclick="window.sortSim777V880('sheetRow')">#</th>
              <th onclick="window.sortSim777V880('number')">SIM Number ⇅</th>
              <th onclick="window.sortSim777V880('assignedTo')">Assigned To (WHO / Branch) ⇅</th>
              <th onclick="window.sortSim777V880('fixOrFlexible')">Fix / Flex ⇅</th>
              <th onclick="window.sortSim777V880('provider')">Provider ⇅</th>
              <th onclick="window.sortSim777V880('working')">Working ? ⇅</th>
              <th onclick="window.sortSim777V880('status')">Status / Notes ⇅</th>
              ${canEdit ? '<th>Save</th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${(res.items || []).map(s => `
              <tr>
                <td style="color:#64748b;font-weight:700;">${s.sheetRow}</td>
                <td><strong style="font-family:monospace;font-size:12.6px;color:#0f172a;">${esc880(s.displayNumber || s.number)}</strong></td>
                <td>${canEdit ? `<input class="smyk880-in" id="simWho_${esc880(s.simId)}" value="${esc880(s.assignedTo)}" />` : `<strong>${esc880(s.assignedTo || '—')}</strong>`}</td>
                <td>${canEdit ? `<input class="smyk880-in" style="max-width:78px;" id="simFix_${esc880(s.simId)}" value="${esc880(s.fixOrFlexible)}" />` : esc880(s.fixOrFlexible || '—')}</td>
                <td>${canEdit ? `<input class="smyk880-in" style="max-width:72px;" id="simProv_${esc880(s.simId)}" value="${esc880(s.provider)}" />` : esc880(s.provider || '—')}</td>
                <td>${canEdit ? `<input class="smyk880-in" style="max-width:96px;" id="simWrk_${esc880(s.simId)}" value="${esc880(s.working)}" />` : `<span style="font-weight:800;color:${/working/i.test(s.working) ? '#059669' : '#d97706'};">${esc880(s.working || '—')}</span>`}</td>
                <td>${canEdit ? `<input class="smyk880-in" id="simSt_${esc880(s.simId)}" value="${esc880(s.status)}" />` : esc880(s.status || '—')}</td>
                ${canEdit ? `<td><button type="button" class="btn700 btn700-emerald" style="padding:4px 9px;font-size:11px;" onclick="window.saveSim777RowV880('${esc880(s.simId)}')">Save</button></td>` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `);
  };

  window.applySim777FilterV880 = function () {
    const qEl = document.getElementById('smyk880SimQ');
    const pEl = document.getElementById('smyk880SimProv');
    const wEl = document.getElementById('smyk880SimWork');
    if (qEl) ST880.simFilter.q = qEl.value.trim();
    if (pEl) ST880.simFilter.provider = pEl.value;
    if (wEl) ST880.simFilter.working = wEl.value;
    window.openAdmin777SimsModalV880();
  };

  window.sortSim777V880 = function (col) {
    if (ST880.simFilter.sortBy === col) {
      ST880.simFilter.sortDir = ST880.simFilter.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      ST880.simFilter.sortBy = col;
      ST880.simFilter.sortDir = 'asc';
    }
    window.openAdmin777SimsModalV880();
  };

  window.saveSim777RowV880 = async function (simId) {
    const assignedTo = (document.getElementById('simWho_' + simId) || {}).value || '';
    const fixOrFlexible = (document.getElementById('simFix_' + simId) || {}).value || '';
    const provider = (document.getElementById('simProv_' + simId) || {}).value || '';
    const working = (document.getElementById('simWrk_' + simId) || {}).value || '';
    const status = (document.getElementById('simSt_' + simId) || {}).value || '';
    const r = await apiPost880('/api/v88/admin/sims-777/update', { simId, assignedTo, fixOrFlexible, provider, working, status });
    if (r && r.ok) {
      if (window.showToastV700) window.showToastV700(`Saved ${simId} & queued sync to Fees Recd!777`);
    } else {
      alert((r && r.error) || 'Failed to update SIM');
    }
  };

  // ==========================================================================
  // 4. SATURDAY CUTOFF HISAB SETTLEMENT INTEL & TALLY/SAP EXAM VOUCHERS
  // ==========================================================================
  window.openSaturdayHisabModalV880 = async function () {
    const res = await apiGet880('/api/v88/branch-cash/saturday-hisab-intel');
    if (!res || !res.ok) return;
    openModalShell880(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div>
          <div style="font-size:11.5px;font-weight:900;color:#d97706;text-transform:uppercase;">📅 Saturday Cutoff Settlement Intelligence · Fees Recd!HISAB</div>
          <h3 style="margin:3px 0 0;font-size:18px;font-weight:900;">Weekly Saturday Anchor (${esc880(res.saturdayAnchorDdMmm)}) &amp; Live Settlement Date/Amount Sync</h3>
        </div>
        <button type="button" class="btn700 btn700-soft" onclick="window.closeModalV880()">✕</button>
      </div>
      <div style="font-size:12px;color:#065f46;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:8px 12px;margin-top:10px;">
        ✓ <strong>HISAB Column J (ZeroOn)</strong> strictly preserves <code>DD-MMM</code> format · ✓ <strong>Exp!R5064</strong> Laxmi Rathore ₹5,000 fixed to <code>${esc880(res.expR5064Fixed)}</code> · ✓ Unsettled Cash sorted Chronologically (Up-to-Saturday first).
      </div>
      <div style="max-height:56vh;overflow-y:auto;border:1px solid #e2e8f0;border-radius:12px;margin-top:12px;">
        <table class="smyk880-tbl">
          <thead>
            <tr>
              <th>Branch</th>
              <th>NEW Cash</th>
              <th>DUE Cash</th>
              <th>Expenses / Handover</th>
              <th>Live Cash Balance</th>
              <th>ZeroOn (DD-MMM)</th>
              <th>Last Settled Date &amp; ₹</th>
              <th>Quick Settle</th>
            </tr>
          </thead>
          <tbody>
            ${(res.branches || []).map(b => `
              <tr>
                <td><strong>${esc880(b.branch)}</strong></td>
                <td>${inr880(b.newCashRs)}</td>
                <td>${inr880(b.dueCashRs)}</td>
                <td>${inr880(b.expensesSettledRs)}</td>
                <td style="font-weight:900;color:${b.liveBalanceRs > 5 ? '#d97706' : '#059669'};">${inr880(b.liveBalanceRs)}</td>
                <td><code>${esc880(b.zeroOnDdMmm || '05-Dec')}</code></td>
                <td>${esc880(b.lastSettlementDate || '—')} · <strong>${inr880(b.lastSettlementAmountRs || 0)}</strong></td>
                <td>
                  ${b.liveBalanceRs > 0 ? `<button type="button" class="btn700 btn700-emerald" style="padding:4px 9px;font-size:11px;" onclick="window.quickSettleSaturdayHisabV880('${esc880(b.branch)}', ${Math.round(b.liveBalanceRs)})">Settle ${inr880(b.liveBalanceRs)}</button>` : '<span style="color:#059669;font-weight:800;">✓ Zeroed</span>'}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `);
  };

  window.quickSettleSaturdayHisabV880 = async function (branch, amountRs) {
    const r = await apiPost880('/api/v88/branch-cash/settle-saturday', {
      branch,
      settledAmountRs: amountRs,
      settlementDateYmd: new Date().toISOString().slice(0, 10),
      settledVia: 'Saturday Verified Bank / Custodian Settlement'
    });
    if (r && r.ok) {
      if (window.showToastV700) window.showToastV700(`HISAB updated for ${branch} (${r.stampedSheetColumns.colJ_ZeroOn} · ${inr880(amountRs)})`);
      window.openSaturdayHisabModalV880();
    }
  };

  window.openExamVouchersModalV880 = async function () {
    const res = await apiGet880('/api/v88/accounts/exam-vouchers');
    if (!res || !res.ok) return;
    const s = res.summary || {};
    openModalShell880(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:11.5px;font-weight:900;color:#7c3aed;text-transform:uppercase;">🎟️ Accounts &amp; Exams · Fees Recd!SAP + Tally Stock</div>
          <h3 style="margin:3px 0 0;font-size:18px;font-weight:900;">Tally &amp; SAP Exam Voucher Inventory &amp; Student Consumption Ledger</h3>
        </div>
        <button type="button" class="btn700 btn700-soft" onclick="window.closeModalV880()">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:12px;">
        <div class="card700" style="padding:10px 12px;"><div style="font-size:11px;color:#64748b;">Available In Stock</div><div style="font-size:18px;font-weight:900;color:#059669;">${s.availableInStock || 0} (SAP ${s.sapAvailable || 0} · Tally ${s.tallyAvailable || 0})</div></div>
        <div class="card700" style="padding:10px 12px;"><div style="font-size:11px;color:#64748b;">Consumed By Students</div><div style="font-size:18px;font-weight:900;color:#1d4ed8;">${s.consumedByStudents || 0}</div></div>
        <div class="card700" style="padding:10px 12px;"><div style="font-size:11px;color:#64748b;">Open Student Requests</div><div style="font-size:18px;font-weight:900;color:#d97706;">${s.pendingStudentRequests || 0}</div></div>
      </div>
      <div style="max-height:52vh;overflow-y:auto;border:1px solid #e2e8f0;border-radius:12px;margin-top:12px;">
        <table class="smyk880-tbl">
          <thead><tr><th>Voucher Code</th><th>Exam</th><th>Status</th><th>Student &amp; Enrolment ID</th><th>Branch</th><th>Consumed On</th></tr></thead>
          <tbody>
            ${(res.vouchers || []).map(v => `
              <tr>
                <td><code>${esc880(v.voucherCode)}</code></td>
                <td><strong>${esc880(v.examType)}</strong></td>
                <td><span style="font-weight:800;color:${v.status === 'AVAILABLE' ? '#059669' : '#475569'};">${esc880(v.status)}</span></td>
                <td>${v.studentName ? `<strong>${esc880(v.studentName)}</strong> (${esc880(v.enrolmentId)})` : '— In Stock —'}</td>
                <td>${esc880(v.branch || '—')}</td>
                <td>${esc880(v.consumedOn || '—')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `);
  };

  window.openRoyaltyReviewQueueModalV880 = async function () {
    const res = await apiGet880('/api/v88/franchise/royalty-queue');
    if (!res || !res.ok) {
      alert((res && res.error) || 'Restricted to Accounts, Girish & CMD.');
      return;
    }
    const v = getViewer880();
    const cfg = res.config || {};
    openModalShell880(`
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <div style="font-size:11.5px;font-weight:900;color:#0f766e;text-transform:uppercase;">💎 Franchise Royalty Schedule (25th · 1st · 3rd · Every +3 Days)</div>
          <h3 style="margin:3px 0 0;font-size:18px;font-weight:900;">Accounts &amp; Girish 1-Click Royalty Review &amp; Send Queue (${res.totalDemands} Pure Franchise Centers)</h3>
        </div>
        <div style="display:flex;gap:7px;align-items:center;">
          ${(v.isCmd && !v.isPreviewingRole) ? `<button type="button" class="btn700 btn700-blue" style="padding:5px 10px;font-size:11.5px;" onclick="window.toggleCmdRoyaltyModeV880('${cfg.dispatchMode === 'AUTO_BACKEND' ? 'REVIEW_AND_SEND' : 'AUTO_BACKEND'}')">⚙️ Mode: ${esc880(cfg.dispatchMode)}</button>` : `<span style="font-size:11.5px;font-weight:800;color:#0f766e;">Mode: ${esc880(cfg.dispatchMode)}</span>`}
          <button type="button" class="btn700 btn700-soft" onclick="window.closeModalV880()">✕</button>
        </div>
      </div>
      <div style="max-height:56vh;overflow-y:auto;border:1px solid #e2e8f0;border-radius:12px;margin-top:12px;">
        <table class="smyk880-tbl">
          <thead><tr><th>Branch (Pure Franchise)</th><th>Partner</th><th>Rate</th><th>Live Revenue Base</th><th>Royalty + GST</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${(res.items || []).slice(0, 80).map(it => `
              <tr>
                <td><strong>${esc880(it.branchCode)}</strong></td>
                <td>${esc880(it.partnerName)}</td>
                <td>${it.royaltyRatePct}%</td>
                <td>${inr880(it.grossRevenueLinkedRs)}</td>
                <td><strong>${inr880(it.totalPayableRs)}</strong></td>
                <td><span style="font-size:11px;font-weight:800;color:${it.reviewStatus === 'PAID_THANK_YOU_SENT' ? '#059669' : '#1d4ed8'};">${esc880(it.reviewStatus)}</span></td>
                <td style="display:flex;gap:5px;">
                  <button type="button" class="btn700 btn700-blue" style="padding:4px 8px;font-size:11px;" onclick="window.actRoyaltyDemandV880('${esc880(it.demandId)}','APPROVE_AND_SEND')">Send Demand</button>
                  <button type="button" class="btn700 btn700-emerald" style="padding:4px 8px;font-size:11px;" onclick="window.actRoyaltyDemandV880('${esc880(it.demandId)}','MARK_PAID')">Paid + Thank You</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `);
  };

  window.toggleCmdRoyaltyModeV880 = async function (nextMode) {
    await apiPost880('/api/v88/franchise/royalty-config', { dispatchMode: nextMode });
    window.openRoyaltyReviewQueueModalV880();
  };

  window.actRoyaltyDemandV880 = async function (demandId, action) {
    const r = await apiPost880('/api/v88/franchise/royalty-action', { demandId, action });
    if (r && r.ok && window.showToastV700) {
      window.showToastV700(action === 'MARK_PAID' ? 'Payment verified & Instant Thank-You sent!' : 'Royalty demand reviewed & dispatched!');
    }
    window.openRoyaltyReviewQueueModalV880();
  };

  window.openCounselorDmQrModalV880 = async function () {
    const res = await apiGet880('/api/v88/dm/counselor-branch-card');
    if (!res || !res.ok) return;
    openModalShell880(`
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <div>
          <div style="font-size:11.5px;font-weight:900;color:#2563eb;text-transform:uppercase;">📍 Branch Google Business Profile &amp; Printable Review QR</div>
          <h3 style="margin:3px 0 0;font-size:18px;font-weight:900;">${esc880(res.branch)} · ${res.rating}★ (${res.reviewCount} Reviews)</h3>
        </div>
        <button type="button" class="btn700 btn700-soft" onclick="window.closeModalV880()">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:190px 1fr;gap:16px;margin-top:14px;align-items:center;">
        <div style="text-align:center;background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:12px;">
          <img src="${res.printableQrSvgDataUri}" alt="Branch Review QR" style="width:150px;height:150px;" />
          <div style="margin-top:6px;"><a href="${esc880(res.googleMapsReviewUrl)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:800;color:#1d4ed8;">Open Branch GMB ↗</a></div>
        </div>
        <div>
          <div style="font-weight:800;font-size:13px;margin-bottom:6px;">Afroz Weekly Local SEO Tasks for Your Center:</div>
          ${(res.afrozWeeklyTasks || []).map(t => `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:7px 10px;font-size:12px;margin-bottom:6px;">✓ ${esc880(t.title)}</div>`).join('')}
          <div style="font-weight:800;font-size:12.5px;margin-top:8px;">No-Demo Official Reply Draft:</div>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px 10px;font-size:11.8px;color:#334155;margin-top:4px;">${esc880(res.noDemoAiReplyDraft)}</div>
        </div>
      </div>
    `);
  };

  // ==========================================================================
  // 5. LIVE HEADER PILLS, CONTEXTUAL SUB-TOOLBARS & FORM / BULK POLICY ENFORCER
  // ==========================================================================
  function injectHeaderAndStageControls880() {
    // 1. Header Top-Menu Hinglish Video Pill + Care & Smile Pill
    const hdrRight = document.querySelector('#smyk700AppleHeader .smyk700-hdr-right');
    if (false && hdrRight && !document.getElementById('smyk880HinglishVideoBtn')) {
      const vidBtn = document.createElement('button');
      vidBtn.type = 'button';
      vidBtn.id = 'smyk880HinglishVideoBtn';
      vidBtn.className = 'smyk880-top-pill';
      vidBtn.title = 'Watch Short Animated Hinglish Guide for Current Project Tab';
      vidBtn.innerHTML = '🎬 Hinglish Guide';
      vidBtn.onclick = () => window.openProjectHinglishVideoV880();

      const careBtn = document.createElement('button');
      careBtn.type = 'button';
      careBtn.id = 'smyk880CareTopBtn';
      careBtn.className = 'smyk880-top-pill care';
      careBtn.title = '2-Minute Animated Health, Breathing & Hinglish Smile Break';
      careBtn.innerHTML = '🌿 Care & Smile';
      careBtn.onclick = () => window.openCareSmileModuleV880();

      hdrRight.insertBefore(careBtn, hdrRight.firstChild);
      hdrRight.insertBefore(vidBtn, hdrRight.firstChild);
    }

    // Intercept right-edge wellness button to open our upgraded Hinglish audio + joke coach!
    const edgeWellness = document.getElementById('smyk710WellnessBtn');
    if (edgeWellness && !edgeWellness.__v880Bound) {
      edgeWellness.__v880Bound = true;
      edgeWellness.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.openCareSmileModuleV880();
      };
    }

    // 2. Contextual Action Strip inside Active Stage (Admin 777 SIMs, Accounts HISAB/Vouchers, Franchise Royalty, DM Review QR)
    const stage = document.getElementById('smyk700AppleOsStage');
    const activeTab = String((window.STATE && window.STATE.activeTab) || '').toUpperCase();
    const v = getViewer880();
    if (stage && activeTab && !stage.querySelector('#smyk880ContextStrip')) {
      const simAcl = v.sim777AccessV880 || {};
      let buttonsHtml = '';
      if (activeTab === 'ADMIN' && (simAcl.canView || v.isCmd || v.isSubAdmin)) {
        buttonsHtml += `<button type="button" class="btn700 btn700-blue" style="padding:6px 12px;font-size:12px;font-weight:800;" onclick="window.openAdmin777SimsModalV880()">📱 777 SIM Management (192 SIMs)</button>`;
      }
      if (activeTab === 'ACCOUNTS' && !v.isPartner) {
        buttonsHtml += `
          <button type="button" class="btn700 btn700-amber" style="padding:6px 12px;font-size:12px;font-weight:800;" onclick="window.openSaturdayHisabModalV880()">📅 Saturday HISAB Settlement Intel</button>
          <button type="button" class="btn700 btn700-violet" style="padding:6px 12px;font-size:12px;font-weight:800;" onclick="window.openExamVouchersModalV880()">🎟️ Tally &amp; SAP Exam Vouchers</button>
        `;
      }
      if (activeTab === 'FRANCHISE' && !v.isPartner) {
        buttonsHtml += `<button type="button" class="btn700 btn700-emerald" style="padding:6px 12px;font-size:12px;font-weight:800;" onclick="window.openRoyaltyReviewQueueModalV880()">💎 Royalty Review &amp; Send Queue</button>`;
      }
      if (activeTab === 'DM' || activeTab === 'STUDENTS') {
        buttonsHtml += `<button type="button" class="btn700 btn700-soft" style="padding:6px 11px;font-size:11.8px;font-weight:800;" onclick="window.openCounselorDmQrModalV880()">📍 Branch Google Review QR</button>`;
      }
      if (buttonsHtml) {
        const strip = document.createElement('div');
        strip.id = 'smyk880ContextStrip';
        strip.className = 'smyk880-strip';
        strip.innerHTML = `<span style="font-size:11.5px;font-weight:900;color:#475569;">⚡ Quick Workspaces:</span>${buttonsHtml}<button type="button" class="btn700 btn700-soft" style="margin-left:auto;padding:5px 10px;font-size:11.5px;" onclick="window.openProjectHinglishVideoV880('${esc880(activeTab)}')">🎬 Watch ${esc880(activeTab)} Hinglish Guide</button>`;
        stage.insertBefore(strip, stage.firstChild);
      }
    }

    // 3. Enforce A1 Form Rules in DOM (hide cashGivenTo; disable Payment Screenshot when Mode === Cash)
    const cashGivenWrap = document.querySelector('[data-field-wrap="cashGivenTo"], #smyk751Wrap_cashGivenTo');
    if (cashGivenWrap) cashGivenWrap.style.display = 'none';

    const modeSelect = document.querySelector('#smyk751Field_mode, select[name="mode"]');
    if (modeSelect) {
      const syncCashSsLock = () => {
        const isCash = /^cash$/i.test(String(modeSelect.value || '').trim());
        const ssInputs = document.querySelectorAll('input[type="file"][data-att-key="paymentScreenshotDataUrl"], #smyk751Att_paymentScreenshotDataUrl');
        ssInputs.forEach(inp => {
          inp.disabled = isCash;
          if (isCash) inp.value = '';
          const p = inp.parentElement;
          if (p) {
            p.style.opacity = isCash ? '0.48' : '1';
            p.title = isCash ? 'Disabled on Cash Mode — Attach Scanned Coloured Receipt Copy only' : '';
          }
        });
      };
      if (!modeSelect.__v880CashBound) {
        modeSelect.__v880CashBound = true;
        modeSelect.addEventListener('change', syncCashSsLock);
      }
      syncCashSsLock();
    }

    // 4. Enforce A2 Non-CMD Bulk Export / Bulk Upload Button Hide in DOM
    const isRealCmd = Boolean(v.isCmd && !v.isPreviewingRole && String(v.email || '').toLowerCase() === 'mmittal2000@gmail.com');
    if (!isRealCmd) {
      document.querySelectorAll('button, a').forEach(btn => {
        const oc = String(btn.getAttribute('onclick') || '');
        const txt = String(btn.textContent || '');
        if (/exportModuleCsv|export\.csv|smyk854OpenUploadModal|Bulk Upload|Export CSV|Export Excel/i.test(oc + ' ' + txt)) {
          btn.style.display = 'none';
        }
      });
    }
  }

  function bootV880() {
    let t880 = null;
    let applying880 = false;
    const run880 = () => {
      if (applying880 || (typeof document !== 'undefined' && document.hidden)) return;
      applying880 = true;
      try { injectHeaderAndStageControls880(); } finally { setTimeout(() => { applying880 = false; }, 80); }
    };
    run880();
    const obs = new MutationObserver(() => {
      if (applying880 || (typeof document !== 'undefined' && document.hidden)) return;
      clearTimeout(t880);
      t880 = setTimeout(run880, 350);
    });
    const stageRoot880 = document.getElementById('smyk700AppleOsStage') || document.body;
    if (stageRoot880) obs.observe(stageRoot880, { childList: true, subtree: false });
    window.addEventListener('samyak:stage-rendered', () => {
      clearTimeout(t880);
      t880 = setTimeout(run880, 80);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV880);
  } else {
    bootV880();
  }
})();
