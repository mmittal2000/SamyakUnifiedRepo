(function (window, document) {
  'use strict';
  if (window.__SAMYAK_V1214_LOADED__) return;
  window.__SAMYAK_V1214_LOADED__ = true;

  const MAX_IMG_DIM_V1214 = 1280;
  const MAX_IMG_BYTES_V1214 = 350 * 1024; // 350 KB

  function cleanStr(v) { return String(v == null ? '' : v).trim(); }
  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function toastV1214(opts) {
    if (window.SamyakV1213FormGuard && typeof window.SamyakV1213FormGuard.showCrispToast === 'function') {
      window.SamyakV1213FormGuard.showCrispToast(opts);
      return;
    }
    try { console.log('[Samyak v12.1.4]', opts && (opts.title || opts.whatFailed || opts.message)); } catch (_e) {}
  }

  function getAuthCtxV1214() {
    const st = window.STATE || {};
    const bootViewer = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    const boot = window.__SAMYAK_BOOT__ || window.__samyakBoot || {};
    const user = boot.user || window.__SAMYAK_USER__ || {};
    const viewAs = window.__SAMYAK_VIEW_AS__ || {};
    const realEmail = cleanStr(st.realEmail || bootViewer.realEmail || user.realEmail || user.email || localStorage.getItem('smyk733_real_auth_email') || localStorage.getItem('smyk_user_email') || '');
    const email = cleanStr(st.previewEmail || viewAs.email || st.email || bootViewer.email || user.email || realEmail || '');
    const viewAsRole = cleanStr(st.viewAsRole || viewAs.role || bootViewer.viewAsRole || user.viewAsRole || '');
    const role = cleanStr(viewAsRole || bootViewer.roleDisplay || bootViewer.role || user.roleDisplay || user.role || '');
    return { email, realEmail: realEmail || email, viewAsRole, role };
  }

  function authQsV1214(extra = {}) {
    const ctx = getAuthCtxV1214();
    const qs = new URLSearchParams();
    if (ctx.email) qs.set('email', ctx.email);
    if (ctx.realEmail) qs.set('realEmail', ctx.realEmail);
    if (ctx.viewAsRole) qs.set('viewAsRole', ctx.viewAsRole);
    Object.keys(extra || {}).forEach((k) => {
      if (extra[k] != null && String(extra[k]).trim() !== '') qs.set(k, String(extra[k]));
    });
    return qs.toString();
  }

  // ===========================================================================
  // 1. DIRECT CAMERA CAPTURE + ON-DEVICE HTML5 CANVAS AUTO-COMPRESSION (<=350KB)
  // ===========================================================================
  function classifyCaptureModeV1214(inputEl) {
    const hint = [
      inputEl.name, inputEl.id, inputEl.className,
      inputEl.getAttribute('aria-label'),
      inputEl.getAttribute('data-field'),
      (inputEl.closest('label') || {}).textContent || '',
      (inputEl.previousElementSibling || {}).textContent || ''
    ].join(' ').toLowerCase();
    if (/(student\s*photo|selfie|passport\s*photo|profile\s*photo|avatar|face)/i.test(hint)) {
      return 'user';
    }
    return 'environment';
  }

  function compressImageFileV1214(file, opts = {}) {
    const maxDim = Number(opts.maxDim || MAX_IMG_DIM_V1214);
    const maxBytes = Number(opts.maxBytes || MAX_IMG_BYTES_V1214);

    return new Promise((resolve, reject) => {
      if (!file || !String(file.type || '').startsWith('image/')) {
        return resolve({ file, originalBytes: file ? file.size : 0, compressedBytes: file ? file.size : 0, skipped: true });
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read selected photo from device.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Unsupported or corrupted photo format.'));
        img.onload = () => {
          try {
            let w = img.naturalWidth || img.width || 1024;
            let h = img.naturalHeight || img.height || 768;
            if (w > maxDim || h > maxDim) {
              const scale = maxDim / Math.max(w, h);
              w = Math.max(1, Math.round(w * scale));
              h = Math.max(1, Math.round(h * scale));
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);

            const tryEncode = (quality) => {
              canvas.toBlob((blob) => {
                if (!blob) return reject(new Error('Device canvas compression failed.'));
                if (blob.size <= maxBytes || quality <= 0.42) {
                  const baseName = cleanStr(file.name || 'capture').replace(/\.[^.]+$/, '') || 'photo';
                  const outFile = new File([blob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
                  const previewUrl = URL.createObjectURL(blob);
                  return resolve({
                    file: outFile,
                    originalBytes: file.size,
                    compressedBytes: outFile.size,
                    width: w,
                    height: h,
                    quality,
                    previewUrl
                  });
                }
                tryEncode(Math.max(0.40, Number((quality - 0.12).toFixed(2))));
              }, 'image/jpeg', quality);
            };
            tryEncode(0.84);
          } catch (err) {
            reject(err);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function enhanceFileInputWithCameraV1214(inputEl) {
    if (!inputEl || inputEl.tagName !== 'INPUT' || inputEl.type !== 'file') return;
    if (inputEl.getAttribute('data-smyk1214-cam-wired') === '1') return;
    if (inputEl.getAttribute('data-smyk1214-hidden-cam') === '1') return;
    if (inputEl.getAttribute('data-no-camera') === '1') return;
    // v12.1.27: Never inject Camera/Gallery buttons onto non-image text/transcript/data file inputs or inside Academic QA!
    const accAttr = String(inputEl.getAttribute('accept') || '').toLowerCase();
    if ((accAttr && /\.(txt|vtt|srt|csv|json|xlsx|xls|doc|docx)\b/.test(accAttr) && !/image\//.test(accAttr)) || (inputEl.closest && inputEl.closest('#smyk1090FullPageWorkspace'))) {
      inputEl.setAttribute('data-smyk1214-cam-wired', '1');
      return;
    }
    inputEl.setAttribute('data-smyk1214-cam-wired', '1');

    const captureMode = classifyCaptureModeV1214(inputEl);
    if (!inputEl.getAttribute('accept')) {
      inputEl.setAttribute('accept', 'image/*');
    }
    inputEl.setAttribute('data-smyk1214-capture', captureMode);

    const wrap = document.createElement('div');
    wrap.className = 'smyk1214-cam-bar';
    wrap.innerHTML = `
      <div class="smyk1214-cam-btns">
        <button type="button" class="smyk1214-cam-btn is-camera">📷 ${captureMode === 'user' ? 'Take Student Photo' : 'Take Camera Photo'}</button>
        <button type="button" class="smyk1214-cam-btn is-gallery">🖼️ Gallery</button>
      </div>
      <div class="smyk1214-cam-progress" style="display:none"><div class="smyk1214-cam-progress-fill"></div></div>
      <div class="smyk1214-cam-preview" style="display:none"></div>
    `;

    // Hidden native camera input with exact capture="environment" or capture="user"
    const camInput = document.createElement('input');
    camInput.type = 'file';
    camInput.accept = 'image/*';
    camInput.setAttribute('capture', captureMode);
    camInput.setAttribute('data-smyk1214-hidden-cam', '1');
    camInput.style.display = 'none';
    wrap.appendChild(camInput);

    if (inputEl.parentNode) {
      inputEl.parentNode.insertBefore(wrap, inputEl.nextSibling);
    }

    const progEl = wrap.querySelector('.smyk1214-cam-progress');
    const progFill = wrap.querySelector('.smyk1214-cam-progress-fill');
    const prevEl = wrap.querySelector('.smyk1214-cam-preview');

    async function handleFileList(files) {
      const f = files && files[0];
      if (!f) return;
      progEl.style.display = 'block';
      progFill.style.width = '35%';
      try {
        const res = await compressImageFileV1214(f, { maxDim: MAX_IMG_DIM_V1214, maxBytes: MAX_IMG_BYTES_V1214 });
        progFill.style.width = '90%';

        // Assign compressed file back onto original form <input type="file">
        if (typeof DataTransfer !== 'undefined' && res.file) {
          const dt = new DataTransfer();
          dt.items.add(res.file);
          inputEl.files = dt.files;
          inputEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
        progFill.style.width = '100%';
        setTimeout(() => { progEl.style.display = 'none'; }, 350);

        const kb = Math.max(1, Math.round((res.compressedBytes || f.size) / 1024));
        const origKb = Math.max(1, Math.round((res.originalBytes || f.size) / 1024));
        prevEl.style.display = 'flex';
        prevEl.innerHTML = `
          ${res.previewUrl ? `<img src="${res.previewUrl}" alt="Captured preview" class="smyk1214-cam-thumb" />` : ''}
          <div class="smyk1214-cam-meta">
            <strong>✅ Photo Ready (${kb} KB)</strong>
            <span>${origKb > kb ? `Compressed from ${origKb} KB · ` : ''}${res.width || ''}×${res.height || ''}</span>
          </div>
          <button type="button" class="smyk1214-cam-retake">Retake</button>
        `;
        prevEl.querySelector('.smyk1214-cam-retake').addEventListener('click', () => camInput.click());
        toastV1214({ title: 'Photo Captured & Optimized', detail: `Compressed to ${kb} KB (<= 350 KB limit) and attached to form.` });
      } catch (err) {
        progEl.style.display = 'none';
        toastV1214({
          isError: true,
          whatFailed: 'Photo capture could not be processed.',
          why: err && err.message ? err.message : 'Unable to compress image on device.',
          howToFix: 'Tap Take Camera Photo or choose another JPG/PNG from Gallery.'
        });
      }
    }

    wrap.querySelector('.is-camera').addEventListener('click', () => camInput.click());
    wrap.querySelector('.is-gallery').addEventListener('click', () => inputEl.click());
    camInput.addEventListener('change', () => handleFileList(camInput.files));
    inputEl.addEventListener('change', () => {
      if (inputEl.getAttribute('data-smyk1214-internal-set') === '1') return;
      const f = inputEl.files && inputEl.files[0];
      if (f && String(f.type || '').startsWith('image/') && f.size > MAX_IMG_BYTES_V1214) {
        inputEl.setAttribute('data-smyk1214-internal-set', '1');
        handleFileList(inputEl.files).finally(() => inputEl.removeAttribute('data-smyk1214-internal-set'));
      }
    });
  }

  function enhanceAllFileInputsWithCameraV1214() {
    document.querySelectorAll('input[type="file"]').forEach(enhanceFileInputWithCameraV1214);
  }

  // ===========================================================================
  // 2. ROLE-WISE MOBILE APP MODE (<= 768px) + 1-TAP PUNCH + BATCH TICKS
  // ===========================================================================
  let mobileState = {
    dockConfig: null,
    activeTabId: '',
    punch: null,
    batches: [],
    selectedBatchId: '',
    marksByStudent: {}
  };

  function isMobileAppActiveV1214() {
    if (localStorage.getItem('smyk_force_desktop_view') === '1') return false;
    return window.innerWidth <= 768;
  }

  function setDesktopOverrideV1214(forceDesktop) {
    if (forceDesktop) {
      localStorage.setItem('smyk_force_desktop_view', '1');
      document.documentElement.classList.remove('smyk1214-mobile-mode');
      const shell = document.getElementById('smyk1214MobileShell');
      const dock = document.getElementById('smyk1214MobileDock');
      if (shell) shell.style.display = 'none';
      if (dock) dock.style.display = 'none';
      mountBackToMobilePillV1214();
      toastV1214({ title: 'Desktop / Full View Active', detail: 'Tap "Mobile App Mode" anytime to switch back.' });
    } else {
      localStorage.removeItem('smyk_force_desktop_view');
      const backBtn = document.getElementById('smyk1214BackToMobileBtn');
      if (backBtn) backBtn.remove();
      initMobileAppShellV1214();
    }
  }

  function mountBackToMobilePillV1214() {
    if (window.innerWidth > 768) return;
    if (document.getElementById('smyk1214BackToMobileBtn')) return;
    const btn = document.createElement('button');
    btn.id = 'smyk1214BackToMobileBtn';
    btn.type = 'button';
    btn.className = 'smyk1214-back-mobile-pill';
    btn.textContent = '📱 Mobile App Mode';
    btn.addEventListener('click', () => setDesktopOverrideV1214(false));
    document.body.appendChild(btn);
  }

  async function loadMobileDockConfigV1214() {
    const fallbackPersona = (() => {
      const ctx = getAuthCtxV1214();
      const r = cleanStr(ctx.viewAsRole || ctx.role).toLowerCase();
      if (ctx.realEmail === 'mmittal2000@gmail.com' && !ctx.viewAsRole && ctx.email === ctx.realEmail) return 'CMD';
      if (r.includes('partner') || r.includes('franchise')) return 'Partner';
      if (r.includes('faculty')) return 'Faculty';
      if (r.includes('account') || r.includes('sub-admin') || r.includes('admin')) return 'Accounts / Sub-Admin';
      return 'Counselor';
    })();

    try {
      const res = await fetch(`/api/v1214/mobile/dock-config?${authQsV1214()}`, { cache: 'no-store' });
      const d = await res.json();
      if (res.ok && d && d.ok) return d;
    } catch (_e) {}

    // Client fallback mirror matching server contract
    const DOCK = {
      CMD: [
        { id: 'pulse', label: 'Pulse', icon: '⚡' },
        { id: 'approvals_risk', label: 'Approvals & Risk', icon: '🛡️' },
        { id: 'mm_personal', label: 'MM', icon: '👑' },
        { id: 'reminders', label: 'Reminders', icon: '✅' }
      ],
      Counselor: [
        { id: 'home_punch', label: 'Home / Punch', icon: '🏠' },
        { id: 'leads', label: 'Leads', icon: '📞' },
        { id: 'quick_forms', label: 'Quick Forms', icon: '📝' },
        { id: 'reminders', label: 'Reminders', icon: '✅' }
      ],
      Faculty: [
        { id: 'home_punch', label: 'Home / Punch', icon: '🏠' },
        { id: 'batch_attendance', label: 'Attendance', icon: '✔️' },
        { id: 'syllabus_tick', label: 'Syllabus', icon: '📚' },
        { id: 'reminders', label: 'Reminders', icon: '✅' }
      ],
      Partner: [
        { id: 'pulse', label: 'Pulse', icon: '⚡' },
        { id: 'leads', label: 'Leads', icon: '📞' },
        { id: 'quick_forms', label: 'Quick Forms', icon: '📝' },
        { id: 'student_ticks', label: 'Student Ticks', icon: '🎓' }
      ],
      'Accounts / Sub-Admin': [
        { id: 'home_punch', label: 'Home / Punch', icon: '🏠' },
        { id: 'approvals', label: 'Approvals', icon: '✔️' },
        { id: 'dues', label: 'Dues', icon: '💰' },
        { id: 'reminders', label: 'Reminders', icon: '✅' }
      ]
    };
    return {
      ok: true,
      persona: fallbackPersona,
      allowPersonalHub: fallbackPersona === 'CMD',
      showSelfPunch: fallbackPersona !== 'Partner',
      dockItems: DOCK[fallbackPersona] || DOCK.Counselor,
      primaryBranch: 'RJ - Jaipur - Corporate Office'
    };
  }

  async function renderSelfPunchCardHtmlV1214() {
    let p = mobileState.punch;
    if (!p) {
      try {
        const r = await fetch(`/api/v1214/mobile/self-punch/today?${authQsV1214()}`, { cache: 'no-store' });
        const d = await r.json();
        if (r.ok && d.ok) { p = d; mobileState.punch = d; }
      } catch (_e) {}
    }
    const isIn = Boolean(p && p.status === 'PUNCHED_IN');
    const lastStr = p && p.lastEvent ? `Last: ${p.lastEvent.action === 'PUNCH_IN' ? 'In' : 'Out'} at ${p.lastEvent.timeIst}` : 'Not punched in yet today';
    return `
      <div class="smyk1214-card smyk1213-bento-3d smyk1214-punch-card">
        <div class="smyk1214-card-row">
          <div>
            <div class="smyk1214-eyebrow">⏱️ TODAY'S SELF ATTENDANCE</div>
            <div class="smyk1214-card-title">${isIn ? '🟢 Punched In' : '⚪ Ready to Punch In'}</div>
            <div class="smyk1214-card-sub">${escHtml(lastStr)}</div>
          </div>
          <button type="button" id="smyk1214SelfPunchBtn" class="smyk1214-punch-btn ${isIn ? 'is-out' : 'is-in'}" data-next="${isIn ? 'PUNCH_OUT' : 'PUNCH_IN'}">
            ${isIn ? '⏹️ Punch Out' : '▶️ Punch In'}
          </button>
        </div>
      </div>
    `;
  }

  function wireSelfPunchButtonV1214(container) {
    const btn = container.querySelector('#smyk1214SelfPunchBtn');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const action = btn.getAttribute('data-next') || 'PUNCH_IN';
      btn.disabled = true;
      btn.textContent = 'Saving...';
      try {
        const r = await fetch(`/api/v1214/mobile/self-punch?${authQsV1214()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, branch: (mobileState.dockConfig && mobileState.dockConfig.primaryBranch) || '' })
        });
        const d = await r.json();
        if (!r.ok || !d.ok) {
          toastV1214(Object.assign({ isError: true }, d));
        } else {
          mobileState.punch = {
            status: d.status,
            nextAction: d.nextAction,
            lastEvent: { action: d.action, timeIst: d.timeIst }
          };
          toastV1214({ title: d.message, detail: `${d.eventId} · ${d.branchCode}` });
          renderMobileActiveTabV1214();
        }
      } catch (err) {
        toastV1214({ isError: true, error: err.message });
      } finally {
        btn.disabled = false;
      }
    });
  }

  async function renderBatchAttendanceScreenV1214(stageEl) {
    stageEl.innerHTML = `<div class="smyk1214-card">Loading active batches...</div>`;
    try {
      const r = await fetch(`/api/v1214/mobile/batches?${authQsV1214()}`, { cache: 'no-store' });
      const d = await r.json();
      if (!r.ok || !d.ok) {
        stageEl.innerHTML = `<div class="smyk1214-card">Could not load batches. Please sign in and retry.</div>`;
        return;
      }
      mobileState.batches = d.batches || [];
      if (!mobileState.batches.length) {
        stageEl.innerHTML = `
          <div class="smyk1214-card">
            <div class="smyk1214-card-title">✔️ Batch Attendance</div>
            <div class="smyk1214-card-sub">No active batches found for your branch yet.</div>
          </div>
        `;
        return;
      }
      if (!mobileState.selectedBatchId || !mobileState.batches.some((b) => b.batchId === mobileState.selectedBatchId)) {
        mobileState.selectedBatchId = mobileState.batches[0].batchId;
      }
      const batch = mobileState.batches.find((b) => b.batchId === mobileState.selectedBatchId) || mobileState.batches[0];
      const roster = batch.roster || [];
      roster.forEach((s) => {
        if (!mobileState.marksByStudent[s.enrolmentId]) mobileState.marksByStudent[s.enrolmentId] = 'P';
      });

      stageEl.innerHTML = `
        <div class="smyk1214-card smyk1213-bento-3d">
          <div class="smyk1214-eyebrow">✔️ 1-TAP STUDENT BATCH ATTENDANCE</div>
          <select id="smyk1214BatchSelect" class="smyk1214-select">
            ${mobileState.batches.map((b) => `<option value="${escHtml(b.batchId)}" ${b.batchId === batch.batchId ? 'selected' : ''}>${escHtml(b.courseName)} · ${escHtml(b.slotLabel)} (${(b.roster || []).length})</option>`).join('')}
          </select>
          <div class="smyk1214-roster-list">
            ${roster.map((s) => {
              const st = mobileState.marksByStudent[s.enrolmentId] || 'P';
              return `
                <div class="smyk1214-stu-row" data-eid="${escHtml(s.enrolmentId)}">
                  <div class="smyk1214-stu-info">
                    <strong>${escHtml(s.studentName)}</strong>
                    <span>${escHtml(s.enrolmentId)}</span>
                  </div>
                  <div class="smyk1214-pa-group">
                    <button type="button" class="smyk1214-pa-pill is-p ${st === 'P' ? 'active' : ''}" data-mark="P">P</button>
                    <button type="button" class="smyk1214-pa-pill is-a ${st === 'A' ? 'active' : ''}" data-mark="A">A</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <button type="button" id="smyk1214SaveBatchAttBtn" class="smyk1214-primary-btn">💾 Save Attendance (${roster.length} Students)</button>
        </div>
      `;

      stageEl.querySelector('#smyk1214BatchSelect').addEventListener('change', (e) => {
        mobileState.selectedBatchId = e.target.value;
        renderBatchAttendanceScreenV1214(stageEl);
      });
      stageEl.querySelectorAll('.smyk1214-pa-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          const row = pill.closest('.smyk1214-stu-row');
          const eid = row && row.getAttribute('data-eid');
          const mark = pill.getAttribute('data-mark') || 'P';
          if (eid) mobileState.marksByStudent[eid] = mark;
          row.querySelectorAll('.smyk1214-pa-pill').forEach((p) => p.classList.toggle('active', p === pill));
        });
      });
      stageEl.querySelector('#smyk1214SaveBatchAttBtn').addEventListener('click', async (ev) => {
        const btn = ev.currentTarget;
        btn.disabled = true;
        btn.textContent = 'Saving...';
        try {
          const marks = roster.map((s) => ({
            enrolmentId: s.enrolmentId,
            studentName: s.studentName,
            status: mobileState.marksByStudent[s.enrolmentId] || 'P'
          }));
          const resp = await fetch(`/api/v1214/mobile/batch-attendance?${authQsV1214()}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ batchId: batch.batchId, marks })
          });
          const out = await resp.json();
          if (!resp.ok || !out.ok) {
            toastV1214(Object.assign({ isError: true }, out));
          } else {
            toastV1214({ title: out.summary, detail: `${batch.courseName} · ${out.sessionId}` });
          }
        } catch (err) {
          toastV1214({ isError: true, error: err.message });
        } finally {
          btn.disabled = false;
          btn.textContent = `💾 Save Attendance (${roster.length} Students)`;
        }
      });
    } catch (err) {
      stageEl.innerHTML = `<div class="smyk1214-card">Error loading batches: ${escHtml(err.message)}</div>`;
    }
  }

  function renderQuickCameraFormCardHtmlV1214() {
    return `
      <div class="smyk1214-card smyk1213-bento-3d">
        <div class="smyk1214-eyebrow">📷 QUICK CAMERA FORMS (AUTO <=350KB)</div>
        <div class="smyk1214-card-title">Fast Mobile Proof & Photo Capture</div>
        <div class="smyk1214-cam-form-grid">
          <label class="smyk1214-cam-field">
            <span>🧾 Fee Receipt Proof (Rear Camera)</span>
            <input type="file" name="fee_receipt_proof" accept="image/*" capture="environment" />
          </label>
          <label class="smyk1214-cam-field">
            <span>🪪 Student Admission Photo (Front Camera)</span>
            <input type="file" name="admission_student_photo" accept="image/*" capture="user" />
          </label>
          <label class="smyk1214-cam-field">
            <span>🏢 Branch Audit / Voucher Proof (Rear Camera)</span>
            <input type="file" name="branch_audit_voucher_photo" accept="image/*" capture="environment" />
          </label>
        </div>
      </div>
    `;
  }

  async function renderMobileActiveTabV1214() {
    const shell = document.getElementById('smyk1214MobileShell');
    if (!shell || !mobileState.dockConfig) return;
    const cfg = mobileState.dockConfig;
    const tab = mobileState.activeTabId || (cfg.dockItems[0] && cfg.dockItems[0].id) || 'home_punch';

    // Sync active dock highlight
    document.querySelectorAll('#smyk1214MobileDock button[data-tab]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });

    const punchHtml = cfg.showSelfPunch ? await renderSelfPunchCardHtmlV1214() : '';

    if (tab === 'batch_attendance' || tab === 'student_ticks') {
      await renderBatchAttendanceScreenV1214(shell);
      return;
    }

    if (tab === 'reminders') {
      shell.innerHTML = `
        <div class="smyk1214-card smyk1213-bento-3d">
          <div class="smyk1214-eyebrow">✅ TICKTICK-SIMPLE REMINDERS</div>
          <div class="smyk1214-card-title">Your Tasks & Daily Follow-Ups</div>
          <div class="smyk1214-card-sub">1-tap quick-add, Done checkbox, Snooze, and Pro Org charts.</div>
          <button type="button" class="smyk1214-primary-btn" id="smyk1214LaunchTasksBtn">✅ Open Projects & Tasks Hub</button>
        </div>
      `;
      shell.querySelector('#smyk1214LaunchTasksBtn').addEventListener('click', () => {
        if (typeof window.openTasksHubV1213 === 'function') window.openTasksHubV1213('simple');
      });
      return;
    }

    if (tab === 'quick_forms') {
      shell.innerHTML = `
        ${renderQuickCameraFormCardHtmlV1214()}
        <div class="smyk1214-card smyk1213-bento-3d">
          <div class="smyk1214-card-title">⚡ Open Full Portal Forms</div>
          <div class="smyk1214-action-stack">
            <button type="button" class="smyk1214-action-btn" data-jump="Students">🎓 Admission & Due Forms</button>
            <button type="button" class="smyk1214-action-btn" id="smyk1214FormsKitBtn">📍 Send Branch Location Kit</button>
          </div>
        </div>
      `;
      enhanceAllFileInputsWithCameraV1214();
      shell.querySelector('#smyk1214FormsKitBtn').addEventListener('click', () => {
        if (typeof window.openBranchLocationKitDrawerV1213 === 'function') window.openBranchLocationKitDrawerV1213({ context: 'VISIT_LOCATION' });
      });
      wireJumpButtonsV1214(shell);
      return;
    }

    if (tab === 'leads') {
      shell.innerHTML = `
        <div class="smyk1214-card smyk1213-bento-3d">
          <div class="smyk1214-eyebrow">📞 LEADS WORKSPACE</div>
          <div class="smyk1214-card-title">1-Tap Call & Branch Location Kit</div>
          <div class="smyk1214-action-stack">
            <button type="button" class="smyk1214-primary-btn" id="smyk1214LeadsKitBtn">📍 Send Branch Location & Maps Pin</button>
            <button type="button" class="smyk1214-action-btn" data-jump="Leads">📋 Open Leads Pipeline</button>
            <a class="smyk1214-action-btn" href="tel:9105106105">📞 Call Retail Helpline (9.105.106.105)</a>
          </div>
        </div>
      `;
      shell.querySelector('#smyk1214LeadsKitBtn').addEventListener('click', () => {
        if (typeof window.openBranchLocationKitDrawerV1213 === 'function') window.openBranchLocationKitDrawerV1213({ context: 'NEW_LEAD' });
      });
      wireJumpButtonsV1214(shell);
      return;
    }

    if (tab === 'mm_personal' && cfg.allowPersonalHub) {
      shell.innerHTML = `
        <div class="smyk1214-card smyk1213-bento-3d">
          <div class="smyk1214-eyebrow">👑 MM EXECUTIVE HUB</div>
          <div class="smyk1214-card-title">10-Subtab Executive Vault (Assets, Banking, Bills, Health, Docs &amp; ACL)</div>
          <div class="smyk1214-card-sub">Strictly visible only to CMD (and scoped Property/Bills for Zahid, Rakesh &amp; Shankar). Zero View-As access.</div>
          <button type="button" class="smyk1214-primary-btn" id="smyk1214OpenPersonalBtn">👑 Open MM Executive Hub</button>
        </div>
      `;
      shell.querySelector('#smyk1214OpenPersonalBtn').addEventListener('click', () => {
        if (typeof window.openCmdPersonalHubV1211 === 'function') window.openCmdPersonalHubV1211();
        else setDesktopOverrideV1214(true);
      });
      return;
    }

    // Default Role Home / Pulse / Approvals / Dues / Syllabus
    const roleActions = cfg.persona === 'CMD'
      ? [
          { lbl: '⚡ Open CMD Dashboard Pulse', jump: 'Admin' },
          { lbl: '🛡️ Approvals & Risk Shield', jump: 'Admin' },
          { lbl: '📍 Send Branch Location Kit', kit: true }
        ]
      : cfg.persona === 'Faculty'
        ? [
            { lbl: '✔️ Mark Batch Attendance [P]/[A]', tab: 'batch_attendance' },
            { lbl: '📚 Syllabus & Class Tick', jump: 'Students' },
            { lbl: '📷 Capture Class Proof Photo', tab: 'quick_forms' }
          ]
        : cfg.persona === 'Partner'
          ? [
              { lbl: '📞 Franchise Leads & Kit', tab: 'leads' },
              { lbl: '📝 Quick Forms & Camera Upload', tab: 'quick_forms' },
              { lbl: '🎓 Student Attendance Ticks', tab: 'student_ticks' }
            ]
          : cfg.persona === 'Accounts / Sub-Admin'
            ? [
                { lbl: '✔️ Approvals & Settlement Ticks', jump: 'Admin' },
                { lbl: '💰 Pending Dues & Receipts', jump: 'Students' },
                { lbl: '📷 Capture Receipt / Voucher Proof', tab: 'quick_forms' }
              ]
            : [
                { lbl: '📞 Leads & 1-Tap Location Kit', tab: 'leads' },
                { lbl: '📷 Fee Receipt / Student Photo Form', tab: 'quick_forms' },
                { lbl: '✅ Today Reminders', tab: 'reminders' }
              ];

    shell.innerHTML = `
      ${punchHtml}
      <div class="smyk1214-card smyk1213-bento-3d">
        <div class="smyk1214-eyebrow">📱 ${escHtml(cfg.persona.toUpperCase())} MOBILE HOME</div>
        <div class="smyk1214-card-title">${escHtml(cfg.primaryBranch)}</div>
        <div class="smyk1214-action-stack">
          ${roleActions.map((a, i) => `<button type="button" class="${i === 0 ? 'smyk1214-primary-btn' : 'smyk1214-action-btn'}" ${a.jump ? `data-jump="${escHtml(a.jump)}"` : ''} ${a.tab ? `data-mobtab="${escHtml(a.tab)}"` : ''} ${a.kit ? 'data-kit="1"' : ''}>${escHtml(a.lbl)}</button>`).join('')}
        </div>
      </div>
    `;
    wireSelfPunchButtonV1214(shell);
    wireJumpButtonsV1214(shell);
    shell.querySelectorAll('button[data-mobtab]').forEach((b) => {
      b.addEventListener('click', () => { mobileState.activeTabId = b.getAttribute('data-mobtab'); renderMobileActiveTabV1214(); });
    });
    shell.querySelectorAll('button[data-kit]').forEach((b) => {
      b.addEventListener('click', () => { if (typeof window.openBranchLocationKitDrawerV1213 === 'function') window.openBranchLocationKitDrawerV1213({}); });
    });
  }

  function wireJumpButtonsV1214(container) {
    container.querySelectorAll('button[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kw = cleanStr(btn.getAttribute('data-jump')).toLowerCase();
        setDesktopOverrideV1214(true);
        const topBtn = Array.from(document.querySelectorAll('#smyk700TopNavBar button')).find((b) => cleanStr(b.textContent).toLowerCase().includes(kw));
        if (topBtn) topBtn.click();
      });
    });
  }

  function openMobileMoreSheetV1214() {
    let sheet = document.getElementById('smyk1214MoreSheet');
    if (sheet) sheet.remove();
    sheet = document.createElement('div');
    sheet.id = 'smyk1214MoreSheet';
    sheet.className = 'smyk1213-modal-backdrop';
    sheet.innerHTML = `
      <div class="smyk1214-more-sheet smyk1213-bento-3d">
        <div class="smyk1214-card-title" style="margin-bottom:10px">⚙️ Mobile Tools &amp; Quick Actions</div>
        <div class="smyk1214-action-stack">
          <button type="button" class="smyk1214-primary-btn" id="smyk1214MoreTicketsBtn">🎫 Tickets &amp; Helpdesk (Issue)</button>
          <button type="button" class="smyk1214-action-btn" id="smyk1214MoreChatBtn">💬 Chat (10777 / Team)</button>
          <button type="button" class="smyk1214-action-btn" id="smyk1214MoreKitBtn">📍 Send Branch Location Kit</button>
          <button type="button" class="smyk1214-action-btn" id="smyk1214MoreCoursesBtn">📚 Courses &amp; Fees</button>
          <button type="button" class="smyk1214-action-btn" id="smyk1214MoreHelpBtn">❓ Help, Learn &amp; 60s Guide</button>
          <button type="button" class="smyk1214-action-btn" id="smyk1214MoreRelaxBtn">🧘 Relax &amp; Eye Break</button>
          <button type="button" class="smyk1214-action-btn" id="smyk1214SwitchDesktopBtn">🖥️ Desktop / Full View</button>
          <button type="button" class="smyk1214-action-btn" id="smyk1214MoreCloseBtn">✕ Close</button>
        </div>
      </div>
    `;
    document.body.appendChild(sheet);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
    sheet.querySelector('#smyk1214MoreCloseBtn').addEventListener('click', () => sheet.remove());
    sheet.querySelector('#smyk1214MoreTicketsBtn').addEventListener('click', () => { sheet.remove(); if (typeof window.openHelpdeskTicketsDrawerV1219 === 'function') window.openHelpdeskTicketsDrawerV1219('raise'); });
    sheet.querySelector('#smyk1214MoreChatBtn').addEventListener('click', () => { sheet.remove(); if (typeof window.openSamyak10777ChatDrawerV10777 === 'function') window.openSamyak10777ChatDrawerV10777(); else if (typeof window.openUnifiedChatDrawerV940 === 'function') window.openUnifiedChatDrawerV940(); });
    sheet.querySelector('#smyk1214MoreCoursesBtn').addEventListener('click', () => { sheet.remove(); setDesktopOverrideV1214(true); if (typeof window.openSmartCourseFinder234 === 'function') window.openSmartCourseFinder234(); });
    sheet.querySelector('#smyk1214MoreHelpBtn').addEventListener('click', () => { sheet.remove(); if (typeof window.openRightDrawerV710 === 'function') window.openRightDrawerV710('GUIDE'); else if (typeof window.startSamyakGuideMeTourV1213 === 'function') window.startSamyakGuideMeTourV1213(); });
    sheet.querySelector('#smyk1214MoreRelaxBtn').addEventListener('click', () => { sheet.remove(); if (typeof window.openRightDrawerV710 === 'function') window.openRightDrawerV710('RELAX'); });
    sheet.querySelector('#smyk1214SwitchDesktopBtn').addEventListener('click', () => { sheet.remove(); setDesktopOverrideV1214(true); });
    sheet.querySelector('#smyk1214MoreKitBtn').addEventListener('click', () => { sheet.remove(); if (typeof window.openBranchLocationKitDrawerV1213 === 'function') window.openBranchLocationKitDrawerV1213({}); });
  }

  async function initMobileAppShellV1214() {
    enhanceAllFileInputsWithCameraV1214();
    if (!isMobileAppActiveV1214()) {
      document.documentElement.classList.remove('smyk1214-mobile-mode');
      const existingShell = document.getElementById('smyk1214MobileShell');
      const existingDock = document.getElementById('smyk1214MobileDock');
      if (existingShell) existingShell.style.display = 'none';
      if (existingDock) existingDock.style.display = 'none';
      if (window.innerWidth <= 768) mountBackToMobilePillV1214();
      return;
    }

    document.documentElement.classList.add('smyk1214-mobile-mode');
    const cfg = await loadMobileDockConfigV1214();
    mobileState.dockConfig = cfg;
    if (!mobileState.activeTabId || !cfg.dockItems.some((d) => d.id === mobileState.activeTabId)) {
      mobileState.activeTabId = (cfg.dockItems[0] && cfg.dockItems[0].id) || 'home_punch';
    }

    let shell = document.getElementById('smyk1214MobileShell');
    if (!shell) {
      shell = document.createElement('section');
      shell.id = 'smyk1214MobileShell';
      shell.className = 'smyk1214-mobile-shell';
      const stage = document.getElementById('smyk700AppleOsStage');
      if (stage && stage.parentNode) stage.parentNode.insertBefore(shell, stage);
      else document.body.appendChild(shell);
    }
    shell.style.display = 'block';

    let dock = document.getElementById('smyk1214MobileDock');
    if (!dock) {
      dock = document.createElement('nav');
      dock.id = 'smyk1214MobileDock';
      dock.className = 'smyk1214-bottom-dock';
      dock.setAttribute('aria-label', 'Mobile Role Navigation');
      document.body.appendChild(dock);
    }
    dock.style.display = 'grid';
    dock.innerHTML = [
      ...cfg.dockItems.map((it) => `
        <button type="button" data-tab="${escHtml(it.id)}" class="${it.id === mobileState.activeTabId ? 'active' : ''}">
          <span class="smyk1214-dock-ico">${escHtml(it.icon)}</span>
          <span class="smyk1214-dock-lbl">${escHtml(it.label)}</span>
        </button>
      `),
      `<button type="button" id="smyk1214DockMoreBtn"><span class="smyk1214-dock-ico">⋯</span><span class="smyk1214-dock-lbl">More</span></button>`
    ].join('');

    dock.querySelectorAll('button[data-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        mobileState.activeTabId = b.getAttribute('data-tab');
        renderMobileActiveTabV1214();
      });
    });
    dock.querySelector('#smyk1214DockMoreBtn').addEventListener('click', openMobileMoreSheetV1214);

    await renderMobileActiveTabV1214();
  }

  // Observe dynamically rendered modals/forms for file inputs + resize transitions
  const mo = typeof MutationObserver !== 'undefined'
    ? new MutationObserver(() => enhanceAllFileInputsWithCameraV1214())
    : null;

  function bootV1214() {
    initMobileAppShellV1214();
    if (mo && document.body) mo.observe(document.body, { childList: true, subtree: true });
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initMobileAppShellV1214, 180);
    });
    // v12.1.23 (Gate 138E): Re-sync mobile dock & cards immediately when role / View As changes
    let _lastAuthSigV12123 = '';
    window.addEventListener('samyak:stage-rendered', () => {
      const c = getAuthCtxV1214();
      const sig = `${c.email}|${c.realEmail}|${c.viewAsRole}|${c.role}`;
      if (sig !== _lastAuthSigV12123) {
        _lastAuthSigV12123 = sig;
        if (isMobileAppActiveV1214()) initMobileAppShellV1214();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootV1214);
  else bootV1214();

  window.SamyakV1214Camera = {
    compressImageFile: compressImageFileV1214,
    classifyCaptureMode: classifyCaptureModeV1214,
    enhanceAllFileInputs: enhanceAllFileInputsWithCameraV1214,
    MAX_IMG_DIM: MAX_IMG_DIM_V1214,
    MAX_IMG_BYTES: MAX_IMG_BYTES_V1214
  };
  window.SamyakV1214MobileApp = {
    init: initMobileAppShellV1214,
    setDesktopOverride: setDesktopOverrideV1214,
    openBatchAttendance: () => {
      mobileState.activeTabId = 'batch_attendance';
      initMobileAppShellV1214();
    }
  };
})(window, document);
