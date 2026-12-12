(function() {
  'use strict';
  if (window.__SMYK_COMP_SS_V455__) return;
  window.__SMYK_COMP_SS_V455__ = true;

  function readUrlParams() {
    var out = { openWorkbench: false, fixFlag: '', filter: '', enrolId: '' };
    try {
      var sp = new URLSearchParams(window.location.search || '');
      out.fixFlag = String(sp.get('fix_flag') || sp.get('flag') || '').trim();
      out.filter = String(sp.get('filter') || '').trim().toUpperCase();
      out.enrolId = String(sp.get('enrol_id') || '').trim();
      out.openWorkbench = Boolean(out.fixFlag || sp.get('open_workbench') === '1' || sp.get('compliance') === '1');
    } catch (_e) {}
    return out;
  }

  var urlBoot = readUrlParams();

  var STATE = {
    loading: false,
    loadedOnce: false,
    autoOpenedFromUrl: false,
    pinFlagKey: urlBoot.fixFlag || '',
    viewerMode: 'ACCOUNTABLE_USER',
    counts: { total: 0, high: 0, newToday: 0, carriedForward: 0 },
    hubUrl: 'https://docs.google.com/spreadsheets/d/1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY/edit',
    flags: [],
    filter: urlBoot.filter || 'ALL',
    search: ''
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function notifyToast(msg, kind) {
    if (typeof window.showToast === 'function') {
      try { window.showToast(msg, kind || 'success'); return; } catch (_e) {}
    }
    var t = document.getElementById('smyk455MiniToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'smyk455MiniToast';
      t.style.cssText = 'position:fixed;top:16px;right:16px;z-index:2147483647;padding:11px 16px;border-radius:10px;background:#0f172a;color:#fff;font:800 13px/1.4 Inter,system-ui,sans-serif;box-shadow:0 12px 30px rgba(15,23,42,0.3);';
      document.body.appendChild(t);
    }
    t.style.background = kind === 'error' ? '#be123c' : '#059669';
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(window.__smyk455ToastT);
    window.__smyk455ToastT = setTimeout(function() { t.style.display = 'none'; }, 3200);
  }

  function copyClip(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function() { notifyToast(label || 'Link copied!', 'success'); });
      return;
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      notifyToast(label || 'Link copied!', 'success');
    } catch (_e) {}
  }

  function getCreds() {
    try {
      if (window.state && window.state.creds && window.state.creds.sessionToken) {
        return {
          email: window.state.creds.email || (window.state.user && window.state.user.email) || '',
          sessionToken: window.state.creds.sessionToken,
          impersonateEmail: window.state.creds.impersonateEmail || window.state.creds.viewAsEmail || ''
        };
      }
      var sources = [window.SMYK_SESSION, window.CUR_USER, window.PORTAL_SESSION, window.__SMYK_AUTH__];
      for (var i = 0; i < sources.length; i++) {
        var s = sources[i];
        if (s && (s.sessionToken || s.token) && (s.email || s.userEmail)) {
          return { email: s.email || s.userEmail, sessionToken: s.sessionToken || s.token };
        }
      }
      var rawV1 = localStorage.getItem('samyak_portal_session_v1') || sessionStorage.getItem('samyak_portal_session_v1') || localStorage.getItem('smyk_session') || localStorage.getItem('SAMYAK_PORTAL_SESSION');
      if (rawV1 && rawV1.charAt(0) === '{') {
        var parsed = JSON.parse(rawV1);
        if (parsed && (parsed.sessionToken || parsed.token)) {
          return { email: parsed.email || parsed.userEmail || '', sessionToken: parsed.sessionToken || parsed.token };
        }
      } else if (rawV1 && rawV1.length >= 10) {
        var emV1 = (window.state && window.state.user && window.state.user.email) || localStorage.getItem('samyak_portal_email_v1') || '';
        return { email: emV1, sessionToken: rawV1 };
      }
    } catch (_e) {}
    return null;
  }

  function callRpc(fnName, args, onOk, onErr) {
    var rpcBase = '/api/v34/' + 'rpc/' + encodeURIComponent(fnName);
    fetch(rpcBase, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args })
    })
      .then(function(r) { return r.json(); })
      .then(function(j) {
        if (j && j.ok === false && (j.rpcError || j.error)) {
          if (onErr) onErr(new Error(j.rpcError || j.error));
          return;
        }
        onOk(j && typeof j.rpcResult !== 'undefined' ? j.rpcResult : (j && typeof j.result !== 'undefined' ? j.result : j));
      })
      .catch(function(e) { if (onErr) onErr(e); });
  }

  function jumpToPortalDestination(mod, enrolId) {
    closeModal();
    if (mod === 'STUDENTS_SEARCH') {
      if (typeof window.switchWorkspace === 'function') window.switchWorkspace('ops');
      setTimeout(function() {
        if (typeof window.switchSubTab === 'function') window.switchSubTab('students');
        setTimeout(function() {
          var sIn = document.getElementById('searchInput') || document.querySelector('input[placeholder*="Search"]');
          if (sIn && enrolId) {
            sIn.value = enrolId;
            if (typeof window.runStudentSearch === 'function') window.runStudentSearch(1);
          }
        }, 120);
      }, 60);
      return;
    }
    if (mod === 'CORRECTIONS_HQ') {
      if (typeof window.switchWorkspace === 'function') window.switchWorkspace('hq');
      setTimeout(function() { if (typeof window.switchSubTab === 'function') window.switchSubTab('CORRECTIONS_HQ'); }, 80);
      return;
    }
    if (mod === 'PAYMENT_AUDIT') {
      if (typeof window.switchWorkspace === 'function') window.switchWorkspace('hq');
      setTimeout(function() { if (typeof window.switchSubTab === 'function') window.switchSubTab('PAYMENT_AUDIT'); }, 80);
      return;
    }
    if (mod === 'FEES_MASTER') {
      if (typeof window.switchWorkspace === 'function') window.switchWorkspace('ops');
      setTimeout(function() { if (typeof window.switchSubTab === 'function') window.switchSubTab('FEES_STRUCT'); }, 80);
    }
  }

  function ensureDom() {
    if (!document.getElementById('smykCompFab277')) {
      var fab = document.createElement('button');
      fab.id = 'smykCompFab277';
      fab.type = 'button';
      fab.style.display = 'none';
      fab.innerHTML = '<span id="smykCompFabLbl277">⚡ My Action Flags</span><span class="smyk-c-badge" id="smykCompFabCnt277">0</span>';
      fab.addEventListener('click', function() { openModal(''); });
      document.body.appendChild(fab);
    }
    if (!document.getElementById('smykCompOverlay277')) {
      var ov = document.createElement('div');
      ov.id = 'smykCompOverlay277';
      ov.innerHTML =
        '<div class="smyk-c-modal" role="dialog" aria-modal="true">' +
          '<div class="smyk-c-head">' +
            '<div><h3 id="smykCompTitle277">Solution Workbench <span class="smyk-c-role-pill" id="smykCompRole277">Loading</span></h3></div>' +
            '<div class="smyk-c-actions">' +
              '<a class="smyk-c-btn" id="smykCompHubLink277" target="_blank" rel="noopener">Master Hub ↗</a>' +
              '<button type="button" class="smyk-c-btn" id="smykCompRef277">↻ Refresh</button>' +
              '<button type="button" class="smyk-c-btn" id="smykCompClose277">✕ Close</button>' +
            '</div>' +
          '</div>' +
          '<div class="smyk-c-kpis" id="smykCompKpis277"></div>' +
          '<div class="smyk-c-filters" id="smykCompFilters277"></div>' +
          '<div class="smyk-c-body" id="smykCompBody277"></div>' +
        '</div>';
      ov.addEventListener('click', function(e) { if (e.target === ov) closeModal(); });
      document.body.appendChild(ov);
      document.getElementById('smykCompClose277').addEventListener('click', closeModal);
      document.getElementById('smykCompRef277').addEventListener('click', function() { fetchFeed(true); });
    }
  }

  function updateFab() {
    var fab = document.getElementById('smykCompFab277');
    if (!fab) return;
    var isCore = STATE.viewerMode === 'CORE_MANAGEMENT';
    var total = (STATE.counts && STATE.counts.total) || 0;
    var high = (STATE.counts && STATE.counts.high) || 0;
    fab.style.display = 'inline-flex';
    fab.classList.toggle('has-high', high > 0);
    fab.classList.toggle('is-clear', total === 0);
    document.getElementById('smykCompFabLbl277').textContent = isCore ? '⚡ Solution Workbench' : '⚡ My Action Flags';
    document.getElementById('smykCompFabCnt277').textContent = String(total);
  }

  function filteredFlags() {
    var list = STATE.flags || [];
    var q = String(STATE.search || '').trim().toLowerCase();
    return list.filter(function(f) {
      if (f.pinnedFromLink && STATE.filter === 'ALL' && !q) return true;
      if (STATE.filter === 'NEW' && !f.isNew) return false;
      if (STATE.filter === 'CF' && f.isNew) return false;
      if (STATE.filter === 'UPI' && !/upi|personal|foundation/i.test(String(f.issueType || '') + ' ' + String(f.issueSummary || ''))) return false;
      if (STATE.filter === 'UTR' && !/utr|duplicate|receipt/i.test(String(f.issueType || '') + ' ' + String(f.issueSummary || '') + ' ' + String(f.flagKey || ''))) return false;
      if (STATE.filter === 'CORR' && String(f.sourceTab || '') !== 'Portal_Correction_Queue') return false;
      if (STATE.filter === 'DISC' && String(f.sourceTab || '') !== '_High_Discount_Audit_Log') return false;
      if (q) {
        var hay = [f.flagKey, f.branch, f.studentName, f.enrolId, f.refNo, f.issueSummary, f.whatIsRight, f.owner].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderModal() {
    var isCore = STATE.viewerMode === 'CORE_MANAGEMENT';
    document.getElementById('smykCompTitle277').innerHTML =
      (isCore ? '⚡ Solution-Oriented Compliance &amp; Task Workbench' : '⚡ My Actionable Flags — See, Fix &amp; Resolve') +
      ' <span class="smyk-c-role-pill">' + (isCore ? 'Core Reviewer • 1-Click Resolve' : 'Accountable User • 1-Click Fix') + '</span>';
    var hubLink = document.getElementById('smykCompHubLink277');
    hubLink.href = STATE.hubUrl || '#';
    hubLink.style.display = isCore ? 'inline-block' : 'none';

    var c = STATE.counts || { total: 0, high: 0, newToday: 0, carriedForward: 0 };
    document.getElementById('smykCompKpis277').innerHTML =
      '<div class="smyk-c-kpi"><div class="smyk-c-kpi-lbl">Actionable Open</div><div class="smyk-c-kpi-val">' + c.total + '</div></div>' +
      '<div class="smyk-c-kpi"><div class="smyk-c-kpi-lbl">High Priority</div><div class="smyk-c-kpi-val" style="color:#dc2626">' + c.high + '</div></div>' +
      '<div class="smyk-c-kpi"><div class="smyk-c-kpi-lbl">New Today</div><div class="smyk-c-kpi-val" style="color:#1d4ed8">' + c.newToday + '</div></div>' +
      '<div class="smyk-c-kpi"><div class="smyk-c-kpi-lbl">Carried Forward</div><div class="smyk-c-kpi-val" style="color:#7e22ce">' + c.carriedForward + '</div></div>';

    var filters = [
      { id: 'ALL', lbl: 'All (' + (STATE.flags || []).length + ')' },
      { id: 'CORR', lbl: 'Corrections Queue' },
      { id: 'DISC', lbl: 'High Discounts' },
      { id: 'UTR', lbl: 'Receipts & UTRs' },
      { id: 'UPI', lbl: 'Personal UPI' },
      { id: 'NEW', lbl: 'New Today' },
      { id: 'CF', lbl: 'Carried Fwd' }
    ];
    var fBox = document.getElementById('smykCompFilters277');
    fBox.innerHTML = filters.map(function(f) {
      return '<button type="button" class="smyk-c-pill' + (STATE.filter === f.id ? ' active' : '') + '" data-flt="' + f.id + '">' + esc(f.lbl) + '</button>';
    }).join('') +
      '<input type="search" class="smyk-c-search" id="smykCompSearch277" placeholder="Search Branch, ID, Name, UTR..." value="' + esc(STATE.search) + '">';

    Array.prototype.forEach.call(fBox.querySelectorAll('.smyk-c-pill'), function(btn) {
      btn.addEventListener('click', function() {
        STATE.filter = btn.getAttribute('data-flt');
        renderModal();
      });
    });
    var sInput = document.getElementById('smykCompSearch277');
    if (sInput) {
      sInput.addEventListener('input', function() {
        STATE.search = sInput.value;
        renderBodyList();
      });
    }
    renderBodyList();
  }

  function renderBodyList() {
    var isCore = STATE.viewerMode === 'CORE_MANAGEMENT';
    var body = document.getElementById('smykCompBody277');
    if (!body) return;
    if (STATE.loading) {
      body.innerHTML = '<div style="padding:32px;text-align:center;color:#475569;font-weight:800;">Loading solution cards from Mumbai SQL...</div>';
      return;
    }
    var list = filteredFlags();
    if (!list.length) {
      body.innerHTML = '<div style="padding:36px;text-align:center;background:#fff;border-radius:12px;border:1px solid #e2e8f0;color:#047857;font-weight:800;">✅ Zero open items in this view!</div>';
      return;
    }

    body.innerHTML = list.map(function(fl, idx) {
      var sol = fl.solution || {};
      var isHigh = String(fl.severity || '').toUpperCase() === 'HIGH';
      var isFiled = fl.status === 'CORRECTION_FILED';
      var isDone = fl.status === 'RESOLVED' || fl.status === 'REJECTED';
      var ageTag = fl.isNew
        ? '<span class="smyk-c-tag new">New Today</span>'
        : '<span class="smyk-c-tag cf">Carried Fwd • ' + esc(fl.ageDays || 1) + 'd</span>';
      var statusTag = isFiled ? '<span class="smyk-c-tag filed">Fix Submitted • Awaiting Verify</span>' : '';
      var pinHtml = fl.pinnedFromLink
        ? '<div class="smyk-c-pin-banner">🎯 Opened Directly from Email Link — Resolve Below in 1 Click</div>'
        : '';
      var proofBtn = fl.proofUrl
        ? '<a class="smyk-c-cta proof" href="' + esc(fl.proofUrl) + '" target="_blank" rel="noopener">📎 View Proof</a>'
        : '';
      var jumpBtn = sol.jumpModule
        ? '<button type="button" class="smyk-c-jump" data-jump-mod="' + esc(sol.jumpModule) + '" data-jump-eid="' + esc(fl.enrolId || '') + '">↗ ' + esc(sol.jumpLabel || 'Open in Portal') + '</button>'
        : '';
      var presets = Array.isArray(sol.presets) ? sol.presets : [];
      var presetsHtml = presets.length
        ? '<div class="smyk-c-presets">' + presets.map(function(pr) {
            return '<button type="button" class="smyk-c-preset" data-preset-for="' + idx + '" data-preset-val="' + esc(pr) + '">+ ' + esc(pr) + '</button>';
          }).join('') + '</div>'
        : '';

      var howLine = isCore
        ? (sol.howCore || 'Inspect proof and click 1-Click Verify & Resolve (or Reject).')
        : (sol.howBranch || 'Enter the verified detail below and click Submit My Fix.');

      var controlsHtml = '';
      if (isDone) {
        controlsHtml = '<div style="font-size:12.5px;font-weight:800;color:#059669;padding-top:6px;">✅ Closed (' + esc(fl.status) + ')</div>';
      } else if (isCore) {
        controlsHtml =
          presetsHtml +
          '<div class="smyk-c-solve-bar">' +
            '<input type="text" class="smyk-c-input" id="smykFixIn_' + idx + '" placeholder="' + esc(sol.inputPlaceholder || 'Optional note or corrected value (UTR / Receipt #)...') + '">' +
            proofBtn +
            '<button type="button" class="smyk-c-cta resolve" data-act="RESOLVE" data-idx="' + idx + '">' +
              (sol.kind === 'CORRECTION_DECISION' ? '✓ 1-Click Approve &amp; Apply' : '✓ 1-Click Verify &amp; Resolve') +
            '</button>' +
            '<button type="button" class="smyk-c-cta reject" data-act="REJECT" data-idx="' + idx + '">✕ Reject</button>' +
            '<button type="button" class="smyk-c-cta ghost" data-share-idx="' + idx + '" title="Copy direct Portal link for accountable staff">🔗 Link</button>' +
          '</div>';
      } else {
        controlsHtml =
          presetsHtml +
          '<div class="smyk-c-solve-bar">' +
            '<input type="text" class="smyk-c-input" id="smykFixIn_' + idx + '" placeholder="' + esc(sol.inputPlaceholder || 'Enter corrected UTR / Receipt # / proof link...') + '">' +
            proofBtn +
            '<button type="button" class="smyk-c-cta primary" data-act="SUBMIT_FIX" data-idx="' + idx + '">⚡ Submit My Fix →</button>' +
          '</div>';
      }

      return (
        '<div class="smyk-c-card ' + (isHigh ? 'sev-high' : 'sev-medium') + (fl.pinnedFromLink ? ' is-pinned' : '') + '" id="smykCard_' + idx + '">' +
          pinHtml +
          '<div class="smyk-c-card-top">' +
            '<div class="smyk-c-tags">' +
              '<span class="smyk-c-tag ' + (isHigh ? 'high' : 'med') + '">' + esc(fl.severity || 'HIGH') + '</span>' +
              ageTag + statusTag +
              '<span style="font-size:12.5px;font-weight:800;color:#0f172a;">' + esc(fl.branch || 'HQ') + '</span>' +
              '<span style="font-size:11.5px;color:#64748b;">' + esc(fl.flagKey || '') + '</span>' +
            '</div>' +
            '<div style="font-size:14px;font-weight:900;color:#0f172a;">' + (fl.amountRs ? ('₹' + Number(fl.amountRs).toLocaleString('en-IN')) : '') + '</div>' +
          '</div>' +
          '<div class="smyk-c-title">' + esc(fl.studentName || 'Record') + (fl.enrolId ? (' (' + esc(fl.enrolId) + ')') : '') + ' — ' + esc(fl.issueSummary || fl.issueType || 'Discrepancy') + '</div>' +
          '<div class="smyk-c-meta">Ref: <strong>' + esc(fl.refNo || '-') + '</strong> • Accountable: <strong>' + esc(fl.accountableStaff || 'Branch Team') + '</strong> • Reviewer: ' + esc(fl.owner || 'Accounts/HQ') + '</div>' +

          '<div class="smyk-c-wwh">' +
            '<div class="smyk-c-wwh-row"><strong style="color:#0f172a;">📍 WHERE:</strong> <span>' + esc(sol.whereLabel || fl.sourceTab) + '</span> ' + jumpBtn + '</div>' +
            '<div class="smyk-c-wwh-row"><strong style="color:#065f46;">🎯 WHAT IS RIGHT:</strong> <span style="color:#065f46;font-weight:700;">' + esc(fl.whatIsRight || 'Verify and update.') + '</span></div>' +
            '<div class="smyk-c-wwh-row"><strong style="color:#1e3a8a;">🛠️ HOW TO RESOLVE:</strong> <span style="color:#1e3a8a;">' + esc(howLine) + '</span></div>' +
          '</div>' +

          controlsHtml +
          '<div class="smyk-c-inline-msg" id="smykFixMsg_' + idx + '"></div>' +
        '</div>'
      );
    }).join('');

    // Wire preset chips
    Array.prototype.forEach.call(body.querySelectorAll('[data-preset-for]'), function(chip) {
      chip.addEventListener('click', function() {
        var tIdx = chip.getAttribute('data-preset-for');
        var inp = document.getElementById('smykFixIn_' + tIdx);
        if (inp) {
          inp.value = chip.getAttribute('data-preset-val') || '';
          inp.focus();
        }
      });
    });

    // Wire module jump buttons
    Array.prototype.forEach.call(body.querySelectorAll('[data-jump-mod]'), function(jb) {
      jb.addEventListener('click', function() {
        jumpToPortalDestination(jb.getAttribute('data-jump-mod'), jb.getAttribute('data-jump-eid'));
      });
    });

    // Wire copy direct deep-link buttons
    Array.prototype.forEach.call(body.querySelectorAll('[data-share-idx]'), function(sb) {
      sb.addEventListener('click', function() {
        var fl = list[Number(sb.getAttribute('data-share-idx'))];
        if (!fl) return;
        var link = fl.portalDeepUrl || (window.location.origin + '/?open_workbench=1&fix_flag=' + encodeURIComponent(fl.flagKey));
        copyClip(link, 'Copied direct Portal fix link for ' + (fl.enrolId || fl.flagKey) + '!');
      });
    });

    // Wire 1-click SUBMIT_FIX / RESOLVE / REJECT buttons
    Array.prototype.forEach.call(body.querySelectorAll('[data-act]'), function(ab) {
      ab.addEventListener('click', function() {
        var idx = Number(ab.getAttribute('data-idx'));
        var act = ab.getAttribute('data-act');
        var fl = list[idx];
        if (!fl) return;
        var inp = document.getElementById('smykFixIn_' + idx);
        var msgBox = document.getElementById('smykFixMsg_' + idx);
        var typedVal = inp ? String(inp.value || '').trim() : '';

        if (act === 'SUBMIT_FIX' && !typedVal) {
          if (msgBox) {
            msgBox.style.display = 'block';
            msgBox.style.color = '#be123c';
            msgBox.textContent = '⚠️ Please type the corrected value (12-digit UTR, receipt #, or proof link) or click a preset above first.';
          }
          if (inp) inp.focus();
          return;
        }

        var origTxt = ab.textContent;
        ab.disabled = true;
        ab.textContent = 'Saving...';
        if (msgBox) {
          msgBox.style.display = 'block';
          msgBox.style.color = '#1d4ed8';
          msgBox.textContent = '⏳ Saving in Mumbai SQL & syncing...';
        }

        callRpc('submitComplianceSolutionActionV455', [getCreds(), {
          flagKey: fl.flagKey,
          actionMode: act,
          fixValue: typedVal,
          resolutionNote: typedVal || (act === 'REJECT' ? 'Rejected in Solution Workbench' : 'Verified & resolved in 1 click'),
          branch: fl.branch,
          enrolId: fl.enrolId,
          studentName: fl.studentName,
          sourceTab: fl.sourceTab,
          oldValue: fl.issueSummary
        }], function(res) {
          notifyToast((res && res.message) || 'Saved Successfully!', 'success');
          fetchFeed(true);
        }, function(err) {
          ab.disabled = false;
          ab.textContent = origTxt;
          if (msgBox) {
            msgBox.style.display = 'block';
            msgBox.style.color = '#be123c';
            msgBox.textContent = '❌ ' + ((err && err.message) || 'Could not save right now.');
          }
        });
      });
    });

    // Auto-focus inline input on pinned email deep-linked card
    if (STATE.pinFlagKey && list[0] && list[0].pinnedFromLink) {
      var pinIn = document.getElementById('smykFixIn_0');
      if (pinIn) setTimeout(function() { try { pinIn.focus(); } catch (_e) {} }, 80);
    }
  }

  function openModal(optPinFlagKey) {
    ensureDom();
    if (typeof optPinFlagKey === 'string' && optPinFlagKey) {
      STATE.pinFlagKey = optPinFlagKey;
      STATE.filter = 'ALL';
    }
    document.getElementById('smykCompOverlay277').classList.add('open');
    renderModal();
    fetchFeed(Boolean(optPinFlagKey));
  }

  function closeModal() {
    var ov = document.getElementById('smykCompOverlay277');
    if (ov) ov.classList.remove('open');
    if (STATE.pinFlagKey) {
      STATE.pinFlagKey = '';
      try {
        var url = new URL(window.location.href);
        url.searchParams.delete('fix_flag');
        url.searchParams.delete('open_workbench');
        window.history.replaceState({}, '', url.pathname + (url.searchParams.toString() ? ('?' + url.searchParams.toString()) : '') + url.hash);
      } catch (_e) {}
    }
  }

  function fetchFeed(force) {
    var creds = getCreds();
    if (!creds) return;
    STATE.loading = true;
    if (document.getElementById('smykCompOverlay277') && document.getElementById('smykCompOverlay277').classList.contains('open')) {
      renderBodyList();
    }
    callRpc('getComplianceSelfServiceFeedV277', [creds, { forceRefresh: Boolean(force), pinFlagKey: STATE.pinFlagKey }], function(res) {
      STATE.loading = false;
      STATE.loadedOnce = true;
      if (res && res.ok) {
        STATE.viewerMode = res.viewerMode || 'ACCOUNTABLE_USER';
        STATE.counts = res.counts || { total: 0, high: 0, newToday: 0, carriedForward: 0 };
        STATE.hubUrl = res.hubUrl || STATE.hubUrl;
        STATE.flags = Array.isArray(res.flags) ? res.flags : [];
        updateFab();
        if (document.getElementById('smykCompOverlay277') && document.getElementById('smykCompOverlay277').classList.contains('open')) {
          renderModal();
        }
      }
    }, function() {
      STATE.loading = false;
      renderBodyList();
    });
  }

  // Upgrade header "✏️ My Actions & Fixes" prompt() handlers so ALL portal tasks use 1-Click Solution Cards!
  function upgradeLegacyPromptTasksToSolutionWorkbench() {
    if (typeof window.raiseSimpleFlagFixV45 === 'function' && !window.__smyk455UpgradedDrawer) {
      window.__smyk455UpgradedDrawer = true;
      window.raiseSimpleFlagFixV45 = function(idx) {
        try {
          var dr = document.getElementById('smyk44ComplianceDrawer');
          if (dr) dr.classList.remove('open');
        } catch (_e) {}
        openModal('');
      };
      window.reviewerMarkDoneV45 = function(flagId, act) {
        callRpc('submitComplianceSolutionActionV455', [getCreds(), {
          flagKey: flagId,
          actionMode: act === 'REJECT' ? 'REJECT' : 'RESOLVE',
          resolutionNote: act === 'REJECT' ? 'Rejected in My Actions' : 'Approved in 1 click via My Actions'
        }], function(res) {
          notifyToast((res && res.message) || 'Saved Successfully!', 'success');
          if (typeof window.openActionsAndFixesDrawerV45 === 'function') window.openActionsAndFixesDrawerV45('FLAGS');
          fetchFeed(true);
        });
      };
    }
  }

  function boot() {
    ensureDom();
    var tries = 0;
    var timer = setInterval(function() {
      tries++;
      upgradeLegacyPromptTasksToSolutionWorkbench();
      if (getCreds()) {
        clearInterval(timer);
        if (urlBoot.openWorkbench && !STATE.autoOpenedFromUrl) {
          STATE.autoOpenedFromUrl = true;
          openModal(urlBoot.fixFlag || '');
        } else {
          fetchFeed(false);
        }
      } else if (tries > 600) {
        clearInterval(timer);
      }
    }, 600);
    setInterval(upgradeLegacyPromptTasksToSolutionWorkbench, 2000);
  }

  window.openSamyakComplianceWorkbench277 = openModal;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
