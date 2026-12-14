(function (window, document) {
  'use strict';
  if (window.__SAMYAK_V1213_LOADED__) return;
  window.__SAMYAK_V1213_LOADED__ = true;

  function cleanStr(v) { return String(v == null ? '' : v).trim(); }
  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getActiveAuthContextV1213() {
    const boot = window.__SAMYAK_BOOT__ || window.__samyakBoot || {};
    const user = boot.user || window.__SAMYAK_USER__ || {};
    const viewAs = window.__SAMYAK_VIEW_AS__ || {};
    const realEmail = cleanStr(user.realEmail || user.email || localStorage.getItem('smyk_user_email') || '');
    const activeEmail = cleanStr(viewAs.email || user.email || realEmail || '');
    const viewAsRole = cleanStr(viewAs.role || user.viewAsRole || '');
    return { email: activeEmail, realEmail: realEmail || activeEmail, viewAsRole, role: cleanStr(viewAsRole || user.role || '') };
  }

  function buildAuthQueryV1213(extra = {}) {
    const ctx = getActiveAuthContextV1213();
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
  // 0C. ZERO-DILEMMA FORM GUARD, PLAIN-ENGLISH FEEDBACK & HONEST EMPTY STATES
  // ===========================================================================
  function sanitizeUserFeedbackV1213(rawErr, fallbackAction) {
    if (rawErr && typeof rawErr === 'object' && rawErr.whatFailed) {
      return {
        whatFailed: cleanStr(rawErr.whatFailed),
        why: cleanStr(rawErr.why || 'The request could not be completed.'),
        howToFix: cleanStr(rawErr.howToFix || 'Please check the highlighted fields and try again.')
      };
    }
    let msg = '';
    if (typeof rawErr === 'string') msg = rawErr;
    else if (rawErr && typeof rawErr.error === 'string') msg = rawErr.error;
    else if (rawErr && typeof rawErr.message === 'string') msg = rawErr.message;
    msg = cleanStr(msg);
    if (!msg || /\[object Object\]|undefined|Cannot read propert|TypeError:|ReferenceError:|SyntaxError:/i.test(msg)) {
      return {
        whatFailed: fallbackAction || 'Action could not be completed.',
        why: 'A temporary connection or form data issue occurred.',
        howToFix: 'Please review required fields and click Save once more.'
      };
    }
    if (/403|forbidden|not permitted|unauthorized/i.test(msg)) {
      return {
        whatFailed: fallbackAction || 'Access restricted for your current role.',
        why: msg,
        howToFix: 'Switch to an authorized account or contact your Branch Manager / Admin.'
      };
    }
    if (/401|expired|sign in/i.test(msg)) {
      return {
        whatFailed: 'Your session has expired.',
        why: 'Google Sign-In sessions refresh periodically for security.',
        howToFix: 'Click "Sign in with Google" to continue seamlessly.'
      };
    }
    return {
      whatFailed: fallbackAction || 'Could not save changes.',
      why: msg,
      howToFix: 'Verify the input details and try again.'
    };
  }

  function showCrispToastV1213(opts) {
    const isErr = Boolean(opts && opts.isError);
    let host = document.getElementById('smyk1213ToastHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'smyk1213ToastHost';
      host.className = 'smyk1213-toast-host';
      document.body.appendChild(host);
    }
    const card = document.createElement('div');
    card.className = `smyk1213-toast ${isErr ? 'is-error' : 'is-success'}`;
    if (isErr) {
      const fb = sanitizeUserFeedbackV1213(opts);
      card.innerHTML = `
        <div class="smyk1213-toast-title">⚠️ ${escHtml(fb.whatFailed)}</div>
        <div class="smyk1213-toast-sub"><strong>Why:</strong> ${escHtml(fb.why)}</div>
        <div class="smyk1213-toast-fix"><strong>How to fix:</strong> ${escHtml(fb.howToFix)}</div>
      `;
    } else {
      card.innerHTML = `
        <div class="smyk1213-toast-title">✅ ${escHtml((opts && opts.title) || 'Saved Successfully')}</div>
        ${opts && opts.detail ? `<div class="smyk1213-toast-sub">${escHtml(opts.detail)}</div>` : ''}
      `;
    }
    host.appendChild(card);
    setTimeout(() => { try { card.remove(); } catch (_e) {} }, isErr ? 6500 : 4200);
  }

  function renderHonestEmptyStateV1213(container, opts = {}) {
    if (!container) return;
    const title = cleanStr(opts.title || 'No matching records found');
    const hint = cleanStr(opts.hint || 'Try clearing your search query or switching branch/date filters.');
    container.innerHTML = `
      <div class="smyk1213-empty-state">
        <div class="smyk1213-empty-icon">🔍</div>
        <div class="smyk1213-empty-title">${escHtml(title)}</div>
        <div class="smyk1213-empty-hint">${escHtml(hint)}</div>
        <button type="button" class="smyk1213-btn-primary smyk1213-reset-filters-btn">↺ Reset Filters</button>
      </div>
    `;
    const btn = container.querySelector('.smyk1213-reset-filters-btn');
    if (btn) {
      btn.addEventListener('click', () => {
        if (typeof opts.onReset === 'function') {
          opts.onReset();
          return;
        }
        document.querySelectorAll('.filter700-input, input[type="search"]').forEach((inp) => {
          if (inp.value) {
            inp.value = '';
            inp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        });
        showCrispToastV1213({ title: 'Filters Reset', detail: 'Showing all authorized records for your view.' });
      });
    }
  }

  // Global Double-Submit Guard ("Saving..." button lock on every <form>)
  document.addEventListener('submit', function (ev) {
    const form = ev.target;
    if (!form || form.tagName !== 'FORM') return;
    if (form.getAttribute('data-smyk1213-submitting') === '1') {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      return;
    }
    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
    if (submitBtn && !submitBtn.disabled) {
      form.setAttribute('data-smyk1213-submitting', '1');
      const origTxt = submitBtn.tagName === 'INPUT' ? submitBtn.value : submitBtn.textContent;
      submitBtn.setAttribute('data-smyk1213-orig-label', origTxt || 'Save');
      if (submitBtn.tagName === 'INPUT') submitBtn.value = 'Saving...';
      else submitBtn.textContent = 'Saving...';
      submitBtn.disabled = true;
      setTimeout(() => {
        form.removeAttribute('data-smyk1213-submitting');
        submitBtn.disabled = false;
        const restore = submitBtn.getAttribute('data-smyk1213-orig-label');
        if (restore) {
          if (submitBtn.tagName === 'INPUT') submitBtn.value = restore;
          else submitBtn.textContent = restore;
        }
      }, 4500);
    }
  }, true);

  // ===========================================================================
  // 1. 1-TAP "SEND BRANCH LOCATION & KIT" DRAWER (ROLE & CONTEXT-SCOPED)
  // ===========================================================================
  function detectScreenCommsContextV1213() {
    const activeTab = cleanStr((document.querySelector('#smyk700TopNavBar .active') || {}).textContent || '').toLowerCase();
    const activeSub = cleanStr((document.querySelector('.smyk700-subtab-btn.active') || {}).textContent || '').toLowerCase();
    if (activeTab.includes('franchise')) return 'FRANCHISE_B2B';
    if (activeSub.includes('due') || activeSub.includes('fee')) return 'FEE_DUE';
    if (activeTab.includes('lead')) return 'NEW_LEAD';
    return 'VISIT_LOCATION';
  }

  async function openBranchLocationKitDrawerV1213(opts = {}) {
    const initialCtx = cleanStr(opts.context || detectScreenCommsContextV1213() || 'VISIT_LOCATION').toUpperCase();
    let overlay = document.getElementById('smyk1213LocationKitModal');
    if (overlay) overlay.remove();
    overlay = document.createElement('div');
    overlay.id = 'smyk1213LocationKitModal';
    overlay.className = 'smyk1213-modal-backdrop';
    overlay.innerHTML = `
      <div class="smyk1213-modal-sheet smyk1213-bento-3d" role="dialog" aria-label="Send Branch Location & Kit">
        <div class="smyk1213-modal-hdr">
          <div>
            <div class="smyk1213-modal-title">📍 Send Branch Location & Kit</div>
            <div class="smyk1213-modal-sub">Crisp 3–5 line WhatsApp & Copy messages · Role & Context-Scoped</div>
          </div>
          <button type="button" class="smyk1213-close-btn" aria-label="Close">✕</button>
        </div>
        <div class="smyk1213-kit-controls">
          <div id="smyk1213KitBranchWrap"></div>
          <div class="smyk1213-ctx-pills" id="smyk1213KitCtxPills">
            <button type="button" data-ctx="NEW_LEAD" class="${initialCtx === 'NEW_LEAD' ? 'active' : ''}">New Lead Call</button>
            <button type="button" data-ctx="VISIT_LOCATION" class="${initialCtx === 'VISIT_LOCATION' ? 'active' : ''}">Visit / Maps Pin</button>
            <button type="button" data-ctx="SYLLABUS_SHARE" class="${initialCtx === 'SYLLABUS_SHARE' ? 'active' : ''}">Syllabus Share</button>
            <button type="button" data-ctx="FEE_DUE" class="${initialCtx === 'FEE_DUE' ? 'active' : ''}">Fee Due</button>
            <button type="button" data-ctx="FRANCHISE_B2B" class="${initialCtx === 'FRANCHISE_B2B' ? 'active' : ''}">Franchise B2B</button>
          </div>
          <div class="smyk1213-kit-inputs">
            <input id="smyk1213KitStudentName" type="text" placeholder="Student / Lead Name (optional)" value="${escHtml(opts.studentName || '')}" />
            <input id="smyk1213KitMobile" type="tel" placeholder="10-digit WhatsApp Mobile (optional)" value="${escHtml(opts.mobile || '')}" />
          </div>
        </div>
        <div id="smyk1213KitBody" class="smyk1213-kit-body">Loading branch location & templates...</div>
      </div>
    `;
    document.body.appendChild(overlay);

    let currentCtx = initialCtx;
    let currentBranch = cleanStr(opts.branch || '');

    overlay.querySelector('.smyk1213-close-btn').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

    async function loadKit() {
      const bodyEl = document.getElementById('smyk1213KitBody');
      const brWrap = document.getElementById('smyk1213KitBranchWrap');
      const studentName = cleanStr((document.getElementById('smyk1213KitStudentName') || {}).value);
      try {
        const qs = buildAuthQueryV1213({
          context: currentCtx,
          branch: currentBranch,
          studentName,
          courseName: cleanStr(opts.courseName || ''),
          dueAmountRs: opts.dueAmountRs || ''
        });
        const r = await fetch(`/api/v1213/comms/location-kit?${qs}`, { cache: 'no-store' });
        const d = await r.json();
        if (!r.ok || !d.ok) {
          const fb = sanitizeUserFeedbackV1213(d, 'Could not load Branch Location Kit.');
          bodyEl.innerHTML = `<div class="smyk1213-inline-err"><strong>${escHtml(fb.whatFailed)}</strong><br/>${escHtml(fb.why)} · ${escHtml(fb.howToFix)}</div>`;
          return;
        }
        currentBranch = d.selectedBranch || currentBranch;
        if (d.canSelectOtherBranches && Array.isArray(d.availableBranches) && d.availableBranches.length > 1) {
          brWrap.innerHTML = `
            <label class="smyk1213-field-lbl">1-Tap Branch Selector (${d.availableBranches.length} centers)</label>
            <select id="smyk1213KitBranchSelect" class="smyk1213-select">
              ${d.availableBranches.map((b) => `<option value="${escHtml(b)}" ${b === currentBranch ? 'selected' : ''}>${escHtml(b)}</option>`).join('')}
            </select>
          `;
          const sel = document.getElementById('smyk1213KitBranchSelect');
          if (sel) sel.addEventListener('change', () => { currentBranch = sel.value; loadKit(); });
        } else {
          brWrap.innerHTML = `<div class="smyk1213-locked-branch-pill">🔒 Your Assigned Branch: <strong>${escHtml(d.selectedBranch)}</strong></div>`;
        }

        const bm = d.branchMeta || {};
        bodyEl.innerHTML = `
          <div class="smyk1213-branch-card">
            <div><strong>${escHtml(bm.branch)}</strong> · <span class="smyk1213-helpline-tag">Helpline: ${escHtml(d.helpline)}</span></div>
            <div class="smyk1213-branch-addr">📍 ${escHtml(bm.address)}</div>
            <div class="smyk1213-branch-links">
              <a href="${escHtml(bm.mapsUrl)}" target="_blank" rel="noopener">🗺️ Open Google Maps Pin</a>
              ${bm.buildingPhotoUrl ? `<a href="${escHtml(bm.buildingPhotoUrl)}" target="_blank" rel="noopener">🏢 Center Info / Photos</a>` : ''}
            </div>
          </div>
          <div class="smyk1213-tpl-list">
            ${(d.templates || []).map((t) => `
              <div class="smyk1213-tpl-card">
                <div class="smyk1213-tpl-hdr">
                  <strong>${escHtml(t.label)}</strong>
                  <span class="smyk1213-tpl-badge">${escHtml(t.channel || 'WhatsApp')} · ${String(t.body || '').split('\n').filter(Boolean).length} lines</span>
                </div>
                <pre class="smyk1213-tpl-pre">${escHtml(t.body)}</pre>
                <div class="smyk1213-tpl-actions">
                  <button type="button" class="smyk1213-btn-ghost smyk1213-copy-tpl" data-body="${escHtml(t.body)}">📋 Copy</button>
                  <button type="button" class="smyk1213-btn-wa smyk1213-wa-tpl" data-body="${escHtml(t.body)}">💬 Send on WhatsApp</button>
                </div>
              </div>
            `).join('')}
          </div>
        `;

        bodyEl.querySelectorAll('.smyk1213-copy-tpl').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const text = btn.getAttribute('data-body') || '';
            try { await navigator.clipboard.writeText(text); } catch (_e) {}
            showCrispToastV1213({ title: 'Copied to Clipboard', detail: 'Ready to paste into WhatsApp or SMS.' });
          });
        });
        bodyEl.querySelectorAll('.smyk1213-wa-tpl').forEach((btn) => {
          btn.addEventListener('click', () => {
            const text = btn.getAttribute('data-body') || '';
            const rawMob = cleanStr((document.getElementById('smyk1213KitMobile') || {}).value).replace(/\D/g, '');
            const mob10 = rawMob.length >= 10 ? rawMob.slice(-10) : '';
            const url = mob10
              ? `https://wa.me/91${mob10}?text=${encodeURIComponent(text)}`
              : `https://wa.me/?text=${encodeURIComponent(text)}`;
            window.open(url, '_blank', 'noopener');
          });
        });
      } catch (err) {
        const fb = sanitizeUserFeedbackV1213(err, 'Could not load Branch Location Kit.');
        bodyEl.innerHTML = `<div class="smyk1213-inline-err">${escHtml(fb.whatFailed)} — ${escHtml(fb.howToFix)}</div>`;
      }
    }

    overlay.querySelectorAll('#smyk1213KitCtxPills button').forEach((b) => {
      b.addEventListener('click', () => {
        overlay.querySelectorAll('#smyk1213KitCtxPills button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        currentCtx = b.getAttribute('data-ctx') || 'VISIT_LOCATION';
        loadKit();
      });
    });
    const nameInp = document.getElementById('smyk1213KitStudentName');
    if (nameInp) nameInp.addEventListener('change', loadKit);
    loadKit();
  }

  // ===========================================================================
  // 2. 2-IN-1 PROJECTS & TASKS HUB (TICKTICK-SIMPLE DEFAULT + PRO ORG CHARTS)
  // ===========================================================================
  function renderTasksDonutSvgV1213(donut) {
    const pct = Math.max(0, Math.min(100, Number((donut && donut.completionPct) || 0)));
    const r = 34, c = 2 * Math.PI * r;
    const dash = ((pct / 100) * c).toFixed(1);
    return `
      <svg viewBox="0 0 96 96" width="96" height="96" class="smyk1213-svg-chart" aria-label="Task Completion ${pct}%">
        <circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--border-subtle, rgba(148,163,184,0.28))" stroke-width="10"/>
        <circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--zen-mint, #10B981)" stroke-width="10"
          stroke-dasharray="${dash} ${c.toFixed(1)}" stroke-linecap="round" transform="rotate(-90 48 48)"/>
        <text x="48" y="52" text-anchor="middle" font-size="17" font-weight="800" fill="var(--text-primary, #18181B)">${pct}%</text>
      </svg>
    `;
  }

  function renderOverdueSparklineSvgV1213(points) {
    const pts = Array.isArray(points) && points.length ? points : [{ ymd: 'Today', overdueCount: 0, completedCount: 0 }];
    const maxVal = Math.max(1, ...pts.map((p) => Math.max(p.overdueCount || 0, p.completedCount || 0)));
    const W = 220, H = 64, pad = 8;
    const stepX = pts.length > 1 ? (W - pad * 2) / (pts.length - 1) : 0;
    const lineOverdue = pts.map((p, i) => `${(pad + i * stepX).toFixed(1)},${(H - pad - ((p.overdueCount || 0) / maxVal) * (H - pad * 2)).toFixed(1)}`).join(' ');
    const lineDone = pts.map((p, i) => `${(pad + i * stepX).toFixed(1)},${(H - pad - ((p.completedCount || 0) / maxVal) * (H - pad * 2)).toFixed(1)}`).join(' ');
    return `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="64" class="smyk1213-svg-chart" aria-label="7-Day Task Sparkline">
        <polyline fill="none" stroke="#EF4444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${lineOverdue}" />
        <polyline fill="none" stroke="#10B981" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${lineDone}" />
      </svg>
    `;
  }

  async function openTasksHubV1213(defaultMode) {
    let mode = defaultMode === 'pro' ? 'pro' : 'simple';
    let activeFilter = 'today';
    let duePreset = 'today';
    let selectedProject = 'ALL';

    let overlay = document.getElementById('smyk1213TasksHubModal');
    if (overlay) overlay.remove();
    overlay = document.createElement('div');
    overlay.id = 'smyk1213TasksHubModal';
    overlay.className = 'smyk1213-modal-backdrop';
    overlay.innerHTML = `
      <div class="smyk1213-modal-sheet smyk1213-tasks-sheet smyk1213-bento-3d" role="dialog" aria-label="Projects & Tasks Hub">
        <div class="smyk1213-modal-hdr">
          <div>
            <div class="smyk1213-modal-title">✅ Projects & Tasks Hub</div>
            <div class="smyk1213-modal-sub">TickTick-Simple Reminders by default · 1-Tap Pro Org & SVG Charts</div>
          </div>
          <div class="smyk1213-mode-toggle">
            <button type="button" data-mode="simple" class="${mode === 'simple' ? 'active' : ''}">⚡ Simple Reminders</button>
            <button type="button" data-mode="pro" class="${mode === 'pro' ? 'active' : ''}">📊 Pro Org & Charts</button>
            <button type="button" class="smyk1213-close-btn" aria-label="Close">✕</button>
          </div>
        </div>

        <form id="smyk1213QuickTaskForm" class="smyk1213-quick-add">
          <input id="smyk1213TaskTitle" type="text" required placeholder="Add a reminder or task... (press Enter to save)" autocomplete="off" />
          <div class="smyk1213-due-chips">
            <button type="button" data-preset="today" class="active">Today</button>
            <button type="button" data-preset="tomorrow">Tomorrow</button>
            <input id="smyk1213TaskCustomDate" type="date" aria-label="Custom due date" />
            <input id="smyk1213TaskProject" type="text" placeholder="Project (General)" class="smyk1213-pro-only" style="display:none" />
            <select id="smyk1213TaskPriority" class="smyk1213-pro-only" style="display:none">
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
              <option value="LOW">Low</option>
            </select>
            <button type="submit" class="smyk1213-btn-primary">Save</button>
          </div>
        </form>

        <div class="smyk1213-task-filters">
          <button type="button" data-filter="today" class="active">Today</button>
          <button type="button" data-filter="upcoming">Upcoming</button>
          <button type="button" data-filter="assigned">Assigned to Me</button>
          <button type="button" data-filter="all">All</button>
        </div>

        <div id="smyk1213TasksProCharts" style="display:none"></div>
        <div id="smyk1213TasksList" class="smyk1213-tasks-list">Loading tasks...</div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('.smyk1213-close-btn').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

    function syncModeUi() {
      overlay.querySelectorAll('.smyk1213-mode-toggle button[data-mode]').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-mode') === mode);
      });
      overlay.querySelectorAll('.smyk1213-pro-only').forEach((el) => {
        el.style.display = mode === 'pro' ? '' : 'none';
      });
      const chartsEl = document.getElementById('smyk1213TasksProCharts');
      if (chartsEl) chartsEl.style.display = mode === 'pro' ? 'grid' : 'none';
    }

    async function loadTasks() {
      const listEl = document.getElementById('smyk1213TasksList');
      const chartsEl = document.getElementById('smyk1213TasksProCharts');
      try {
        const qs = buildAuthQueryV1213({ filter: activeFilter, mode, project: selectedProject });
        const r = await fetch(`/api/v1213/tasks?${qs}`, { cache: 'no-store' });
        const d = await r.json();
        if (!r.ok || !d.ok) {
          const fb = sanitizeUserFeedbackV1213(d, 'Could not load tasks.');
          listEl.innerHTML = `<div class="smyk1213-inline-err">${escHtml(fb.whatFailed)} — ${escHtml(fb.howToFix)}</div>`;
          return;
        }
        const a = d.analytics || {};
        if (chartsEl) {
          const bars = (a.teamWorkloadBars || []).slice(0, 5);
          const maxBar = Math.max(1, ...bars.map((x) => (x.openCount || 0) + (x.doneCount || 0)));
          chartsEl.className = 'smyk1213-pro-charts-grid';
          chartsEl.innerHTML = `
            <div class="smyk1213-chart-tile">
              <div class="smyk1213-chart-lbl">Completion Ring</div>
              <div style="display:flex;align-items:center;gap:12px">
                ${renderTasksDonutSvgV1213(a.completionDonut)}
                <div class="smyk1213-chart-meta">
                  <div><strong>${(a.completionDonut && a.completionDonut.done) || 0}</strong> Done</div>
                  <div><strong>${(a.completionDonut && a.completionDonut.open) || 0}</strong> Open</div>
                  <div style="color:#EF4444"><strong>${(a.completionDonut && a.completionDonut.overdue) || 0}</strong> Overdue</div>
                </div>
              </div>
            </div>
            <div class="smyk1213-chart-tile">
              <div class="smyk1213-chart-lbl">Team Workload</div>
              ${bars.length ? bars.map((w) => `
                <div class="smyk1213-bar-row">
                  <span>${escHtml(String(w.owner || '').split('@')[0])}</span>
                  <div class="smyk1213-bar-track"><div class="smyk1213-bar-fill" style="width:${Math.round(((w.openCount + w.doneCount) / maxBar) * 100)}%"></div></div>
                  <strong>${w.openCount}/${w.doneCount}</strong>
                </div>
              `).join('') : '<div class="smyk1213-muted">No team workload yet</div>'}
            </div>
            <div class="smyk1213-chart-tile">
              <div class="smyk1213-chart-lbl">7-Day Trend (Done vs Overdue)</div>
              ${renderOverdueSparklineSvgV1213(a.overdueSparkline7d)}
            </div>
          `;
        }

        const tasks = d.tasks || [];
        if (!tasks.length) {
          renderHonestEmptyStateV1213(listEl, {
            title: activeFilter === 'today' ? 'All caught up for Today!' : 'No tasks in this filter',
            hint: 'Add a quick reminder above or click Reset Filters to see all tasks.',
            onReset: () => { activeFilter = 'all'; selectedProject = 'ALL'; loadTasks(); }
          });
          return;
        }
        listEl.innerHTML = tasks.map((t) => {
          const cadence = String(t.cadence || '').toUpperCase();
          const cadenceBadge = t.isRecurring
            ? (cadence === 'DAILY'
                ? '<span class="smyk1218-cadence-pill is-daily" style="background:#FEE2E2;color:#B91C1C;border:1px solid #FCA5A5;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800;">🔴 DAILY</span>'
                : (cadence === 'WEEKLY'
                    ? '<span class="smyk1218-cadence-pill is-weekly" style="background:#FFEDD5;color:#C2410C;border:1px solid #FDBA74;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800;">🟠 WEEKLY</span>'
                    : '<span class="smyk1218-cadence-pill is-monthly" style="background:#DCFCE7;color:#15803D;border:1px solid #86EFAC;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:800;">🟢 MONTHLY</span>'))
            : '';
          const stepsHtml = t.notes
            ? `<div class="smyk1218-task-steps" style="margin:6px 0 0 26px;font-size:12px;line-height:1.45;white-space:pre-line;color:var(--text-secondary,#475569);">${escHtml(t.notes)}</div>`
            : '';
          const howtoHtml = t.howtoGuide
            ? `<details class="smyk1218-task-howto" style="margin:6px 0 0 26px;font-size:12px;"><summary style="cursor:pointer;font-weight:700;color:#4F46E5;">📖 How To (30s EN + हिन्दी)</summary><div style="margin-top:6px;padding:8px 10px;border-radius:10px;background:var(--bg-elevated,#F8FAFC);border:1px solid var(--border-subtle,#E2E8F0);white-space:pre-line;line-height:1.5;color:var(--text-primary,#1E293B);">${escHtml(t.howtoGuide)}</div></details>`
            : '';
          return `
          <div class="smyk1213-task-row ${t.status === 'DONE' ? 'is-done' : ''}" data-id="${escHtml(t.taskId)}" style="flex-direction:column;align-items:stretch;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <label class="smyk1213-task-check-wrap" style="flex:1;min-width:220px;">
                <input type="checkbox" class="smyk1213-task-done-cb" ${t.status === 'DONE' ? 'checked' : ''} />
                <span class="smyk1213-task-title" style="font-weight:700;">${escHtml(t.title)}</span>
              </label>
              <div class="smyk1213-task-meta">
                ${cadenceBadge}
                <span class="smyk1213-tag">${escHtml(t.projectName)}</span>
                <span class="smyk1213-tag prio-${escHtml(t.priority).toLowerCase()}">${escHtml(t.priority)}</span>
                <span class="smyk1213-due-lbl">📅 ${escHtml(t.dueDate)}</span>
                ${t.status !== 'DONE' ? `<button type="button" class="smyk1213-snooze-btn" data-id="${escHtml(t.taskId)}">💤 Snooze</button>` : ''}
              </div>
            </div>
            ${stepsHtml}
            ${howtoHtml}
          </div>
        `;
        }).join('');

        listEl.querySelectorAll('.smyk1213-task-done-cb').forEach((cb) => {
          cb.addEventListener('change', async () => {
            const row = cb.closest('.smyk1213-task-row');
            const tid = row && row.getAttribute('data-id');
            const nextStatus = cb.checked ? 'DONE' : 'OPEN';
            await fetch(`/api/v1213/tasks/${encodeURIComponent(tid)}?${buildAuthQueryV1213()}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: nextStatus })
            });
            showCrispToastV1213({ title: cb.checked ? 'Task Completed!' : 'Task Reopened', detail: tid });
            if (cb.checked) {
              try { window.dispatchEvent(new CustomEvent('samyak:task-done', { detail: { taskId: tid } })); } catch (_e) {}
            }
            loadTasks();
          });
        });
        listEl.querySelectorAll('.smyk1213-snooze-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const tid = btn.getAttribute('data-id');
            await fetch(`/api/v1213/tasks/${encodeURIComponent(tid)}?${buildAuthQueryV1213()}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ snoozePreset: 'tomorrow' })
            });
            showCrispToastV1213({ title: 'Snoozed to Tomorrow', detail: tid });
            loadTasks();
          });
        });
      } catch (err) {
        const fb = sanitizeUserFeedbackV1213(err, 'Could not load tasks.');
        listEl.innerHTML = `<div class="smyk1213-inline-err">${escHtml(fb.whatFailed)}</div>`;
      }
    }

    overlay.querySelectorAll('.smyk1213-mode-toggle button[data-mode]').forEach((b) => {
      b.addEventListener('click', () => { mode = b.getAttribute('data-mode'); syncModeUi(); loadTasks(); });
    });
    overlay.querySelectorAll('.smyk1213-due-chips button[data-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        overlay.querySelectorAll('.smyk1213-due-chips button[data-preset]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        duePreset = b.getAttribute('data-preset');
        const cd = document.getElementById('smyk1213TaskCustomDate');
        if (cd) cd.value = '';
      });
    });
    overlay.querySelectorAll('.smyk1213-task-filters button').forEach((b) => {
      b.addEventListener('click', () => {
        overlay.querySelectorAll('.smyk1213-task-filters button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        activeFilter = b.getAttribute('data-filter');
        loadTasks();
      });
    });

    const form = document.getElementById('smyk1213QuickTaskForm');
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const titleInp = document.getElementById('smyk1213TaskTitle');
      const customDate = cleanStr((document.getElementById('smyk1213TaskCustomDate') || {}).value);
      const projectName = cleanStr((document.getElementById('smyk1213TaskProject') || {}).value) || 'General';
      const priority = cleanStr((document.getElementById('smyk1213TaskPriority') || {}).value) || 'MEDIUM';
      const payload = { title: cleanStr(titleInp.value), duePreset, dueDate: customDate || undefined, projectName, priority };
      try {
        const r = await fetch(`/api/v1213/tasks?${buildAuthQueryV1213()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const d = await r.json();
        if (!r.ok || !d.ok) {
          showCrispToastV1213(Object.assign({ isError: true }, d));
          return;
        }
        titleInp.value = '';
        showCrispToastV1213({ title: 'Reminder Saved', detail: `${d.taskId} · Due ${d.task && d.task.dueDate}` });
        loadTasks();
      } catch (err) {
        showCrispToastV1213({ isError: true, error: err.message });
      }
    });

    syncModeUi();
    loadTasks();
  }

  // ===========================================================================
  // 3. "? GUIDE ME" DYNAMIC LIVE-DOM SPOTLIGHT TOUR + MUSE "TAKE ME THERE ->"
  // ===========================================================================
  function collectLiveTourStepsV1213() {
    const candidates = [
      { sel: '#smyk700TopNavBar', fallback: 'Main Navigation', desc: 'Switch instantaneously between your role-authorized workspaces.' },
      { sel: '#smyk760SpotlightBtn', fallback: 'Universal Search ⌘K', desc: 'Press ⌘K / Ctrl+K anytime to jump straight to any student, form, or action.' },
      { sel: '#smyk1130FocusBranchSelect', fallback: 'Branch Filter', desc: 'Filter live KPIs, admissions, and collections for your branch.' },
      { sel: '.smyk700-subtab-tray', fallback: 'Workspace Subtabs', desc: 'Top 4 daily workflows right upfront, with secondary tools tucked inside More ▾.' },
      { sel: '#smyk1132ThemeOrbBtn', fallback: '3-Mode Theme Orb', desc: '1 click cycles Day, Night, and warm Eye-Care Shield for 12-hour comfort.' }
    ];
    const steps = [];
    for (const c of candidates) {
      const el = document.querySelector(c.sel);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) continue;
      const liveText = cleanStr(el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').replace(/\s+/g, ' ').slice(0, 46);
      steps.push({ el, selector: c.sel, label: liveText || c.fallback, desc: c.desc });
    }
    return steps;
  }

  function startSamyakGuideMeTourV1213() {
    const existing = document.getElementById('smyk1213TourTooltip');
    if (existing) existing.remove();
    document.querySelectorAll('.smyk1213-spotlight-ring').forEach((n) => n.classList.remove('smyk1213-spotlight-ring'));

    const steps = collectLiveTourStepsV1213();
    if (!steps.length) {
      showCrispToastV1213({ title: 'Guide Me Ready', detail: 'Open any workspace tab to start the interactive live spotlight tour.' });
      return { ok: true, stepCount: 0 };
    }
    let idx = 0;
    const tip = document.createElement('div');
    tip.id = 'smyk1213TourTooltip';
    tip.className = 'smyk1213-tour-tip smyk1213-bento-3d';
    document.body.appendChild(tip);

    function renderStep() {
      document.querySelectorAll('.smyk1213-spotlight-ring').forEach((n) => n.classList.remove('smyk1213-spotlight-ring'));
      const st = steps[idx];
      st.el.classList.add('smyk1213-spotlight-ring');
      try { st.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) {}
      const r = st.el.getBoundingClientRect();
      const top = Math.min(window.innerHeight - 170, Math.max(70, r.bottom + 12));
      const left = Math.min(window.innerWidth - 330, Math.max(14, r.left));
      tip.style.top = `${top}px`;
      tip.style.left = `${left}px`;
      tip.innerHTML = `
        <div class="smyk1213-tour-step">✨ Live Guide · Step ${idx + 1} of ${steps.length}</div>
        <div class="smyk1213-tour-title">${escHtml(st.label)}</div>
        <div class="smyk1213-tour-desc">${escHtml(st.desc)}</div>
        <div class="smyk1213-tour-actions">
          <button type="button" class="smyk1213-btn-ghost" id="smyk1213TourSkip">Close</button>
          <button type="button" class="smyk1213-btn-primary" id="smyk1213TourNext">${idx === steps.length - 1 ? 'Done ✓' : 'Next →'}</button>
        </div>
      `;
      document.getElementById('smyk1213TourSkip').onclick = () => {
        document.querySelectorAll('.smyk1213-spotlight-ring').forEach((n) => n.classList.remove('smyk1213-spotlight-ring'));
        tip.remove();
      };
      document.getElementById('smyk1213TourNext').onclick = () => {
        if (idx >= steps.length - 1) {
          document.querySelectorAll('.smyk1213-spotlight-ring').forEach((n) => n.classList.remove('smyk1213-spotlight-ring'));
          tip.remove();
        } else {
          idx += 1;
          renderStep();
        }
      };
    }
    renderStep();
    return { ok: true, stepCount: steps.length };
  }

  function samyakMuseTakeMeThereV1213(keywordOrSelector) {
    const q = cleanStr(keywordOrSelector).toLowerCase();
    if (!q) return false;
    if (q.includes('task') || q.includes('reminder') || q.includes('ticktick')) {
      openTasksHubV1213('simple');
      return true;
    }
    if (q.includes('location') || q.includes('maps') || q.includes('kit')) {
      openBranchLocationKitDrawerV1213({});
      return true;
    }
    if (q.includes('guide') || q.includes('tour')) {
      startSamyakGuideMeTourV1213();
      return true;
    }
    let target = null;
    try { target = document.querySelector(keywordOrSelector); } catch (_e) {}
    if (!target) {
      const btns = Array.from(document.querySelectorAll('button, a, [role="tab"]'));
      target = btns.find((b) => cleanStr(b.textContent).toLowerCase().includes(q) && b.getBoundingClientRect().width > 10);
    }
    if (target) {
      target.classList.add('smyk1213-spotlight-ring');
      try { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) {}
      setTimeout(() => target.classList.remove('smyk1213-spotlight-ring'), 3500);
      return true;
    }
    return false;
  }

  // ===========================================================================
  // 4. NON-INTRUSIVE TOOLBAR INTEGRATION (ZERO TOP-BAR OVERFLOW) + 3D BENTO
  // ===========================================================================
  function mountV1213WorkspacePills() {
    // 1. Upgrade KPI/Leaderboard/Student/Alumni cards to 3D Tactile Bento
    document.querySelectorAll('.card700, .bento700-card, .smyk1130-metric-card, #smyk1063MyTodayStrip').forEach((el) => {
      if (!el.classList.contains('smyk1213-bento-3d')) el.classList.add('smyk1213-bento-3d');
    });

    // 2. Mount compact "? Guide Me", "✅ Tasks", & "📍 Location Kit" inside Focus Today utility row (NOT top header!)
    const focusTop = document.querySelector('#smyk1063MyTodayStrip .smyk1130-focus-top');
    if (focusTop && !document.getElementById('smyk1213QuickToolsRow')) {
      const row = document.createElement('div');
      row.id = 'smyk1213QuickToolsRow';
      row.className = 'smyk1213-quick-tools-row';
      row.innerHTML = `
        <button type="button" class="smyk1213-chip-btn" id="smyk1213OpenLocationKitBtn">📍 Location Kit</button>
        <button type="button" class="smyk1213-chip-btn" id="smyk1213OpenTasksHubBtn">✅ Tasks</button>
        <button type="button" class="smyk1213-chip-btn" id="smyk1213GuideMeBtn">? Guide Me</button>
      `;
      focusTop.appendChild(row);
      row.querySelector('#smyk1213OpenLocationKitBtn').addEventListener('click', () => openBranchLocationKitDrawerV1213({}));
      row.querySelector('#smyk1213OpenTasksHubBtn').addEventListener('click', () => openTasksHubV1213('simple'));
      row.querySelector('#smyk1213GuideMeBtn').addEventListener('click', () => startSamyakGuideMeTourV1213());
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      mountV1213WorkspacePills();
      if (!window.__SMYK_SHELL_V2_ACTIVE) setInterval(mountV1213WorkspacePills, 2500);
    });
  } else {
    mountV1213WorkspacePills();
    if (!window.__SMYK_SHELL_V2_ACTIVE) setInterval(mountV1213WorkspacePills, 2500);
  }

  window.SamyakV1213FormGuard = {
    sanitizeUserFeedback: sanitizeUserFeedbackV1213,
    showCrispToast: showCrispToastV1213,
    renderHonestEmptyState: renderHonestEmptyStateV1213
  };
  window.openBranchLocationKitDrawerV1213 = openBranchLocationKitDrawerV1213;
  window.openTasksHubV1213 = openTasksHubV1213;
  window.startSamyakGuideMeTourV1213 = startSamyakGuideMeTourV1213;
  window.samyakMuseTakeMeThereV1213 = samyakMuseTakeMeThereV1213;
})(window, document);
