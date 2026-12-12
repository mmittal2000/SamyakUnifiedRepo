/* ==========================================================================
 * Samyak Unified Master v6.8.0 — Self-Healing Recheck, Automatic Photo-Compress,
 * Mobile Card-View Hydrator, Offline-First Samyak Pulse & 177-Course AI LMS
 * ========================================================================== */
(function () {
  'use strict';
  if (window.__SMYK_V680_ENGINE__) return;

  var OUTBOX_LS_KEY = 'samyak_v680_offline_outbox';
  var PULSE_CACHE_KEY = 'samyak_v680_pulse_boot_cache';

  var V680 = {
    version: 'v6.8.0-PULSE-HEAL-MOBILE-LMS',
    activeTab: 'PULSE', // PULSE | BATCHES | INFRA | HIRING | CLASSROOM_LMS
    pulseBoot: null,
    ecosystemData: null,
    lmsData: null,
    selectedDomain: 'ALL',
    selectedCourseCode: '',
    selectedBatchId: '',
    batchRollDraft: {},
    selfHealStats: { retriedRpcCalls: 0, healedSuccesses: 0, photosCompressed: 0, bytesSaved: 0 }
  };
  window.__SMYK_V680_ENGINE__ = V680;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getCreds680() {
    try {
      if (typeof window.getAuthCreds === 'function') {
        var c = window.getAuthCreds();
        if (c && c.sessionToken) return c;
      }
      var raw = localStorage.getItem('samyak_one_session_v59') || localStorage.getItem('samyak_portal_creds_v1');
      if (raw) return JSON.parse(raw) || {};
    } catch (_e) {}
    return { email: '', sessionToken: '' };
  }

  // ==========================================================================
  // 1. SELF-HEALING RECHECK TRANSPORT (3-Try Jittered Backoff on 502/503/504/NetDrop)
  // ==========================================================================
  var origFetch680 = window.fetch ? window.fetch.bind(window) : null;
  if (origFetch680 && !window.__smyk680FetchHealerInstalled) {
    window.__smyk680FetchHealerInstalled = true;
    window.fetch = function (input, init) {
      var urlStr = typeof input === 'string' ? input : (input && input.url) || '';
      var isPortalApi = urlStr.indexOf('/api/v34/rpc/') !== -1 || urlStr.indexOf('/api/v6') !== -1 || urlStr.indexOf('/api/v5') !== -1;
      if (!isPortalApi) return origFetch680(input, init);

      var backoffs = [260, 820];
      function attempt(tryIdx) {
        return origFetch680(input, init).then(function (resp) {
          if ((resp.status === 502 || resp.status === 503 || resp.status === 504) && tryIdx < backoffs.length) {
            V680.selfHealStats.retriedRpcCalls++;
            return new Promise(function (resolve) {
              setTimeout(function () { resolve(attempt(tryIdx + 1)); }, backoffs[tryIdx]);
            }).then(function (r2) {
              if (r2 && r2.ok) V680.selfHealStats.healedSuccesses++;
              return r2;
            });
          }
          return resp;
        }).catch(function (netErr) {
          if (tryIdx < backoffs.length && navigator.onLine !== false) {
            V680.selfHealStats.retriedRpcCalls++;
            return new Promise(function (resolve) {
              setTimeout(function () { resolve(attempt(tryIdx + 1)); }, backoffs[tryIdx]);
            });
          }
          throw netErr;
        });
      }
      return attempt(0);
    };
  }

  function rpc680(fnName, args, cb) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fnName: fnName, args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var res = (j && Object.prototype.hasOwnProperty.call(j, 'rpcResult')) ? j.rpcResult : j;
        if (cb) cb(null, res);
      })
      .catch(function (err) {
        if (cb) cb(err, null);
      });
  }

  // ==========================================================================
  // 2. AUTOMATIC CLIENT-SIDE PHOTO-COMPRESS (<=160 KB Canvas Downscaler Before Upload!)
  // ==========================================================================
  window.compressImageFileV680 = function (file, maxEdgePx, quality, doneCb) {
    if (!file || !/^image\/(jpeg|jpg|png|webp|bmp)$/i.test(file.type || '') || file.size <= 165 * 1024) {
      if (doneCb) doneCb(file, null);
      return;
    }
    var limitPx = maxEdgePx || 1280;
    var q = quality || 0.78;
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = function () {
        var w = img.width || 1, h = img.height || 1;
        if (w > limitPx || h > limitPx) {
          if (w >= h) { h = Math.round((h * limitPx) / w); w = limitPx; }
          else { w = Math.round((w * limitPx) / h); h = limitPx; }
        }
        var cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        var ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        cv.toBlob(function (blob) {
          if (!blob || blob.size >= file.size) {
            if (doneCb) doneCb(file, null);
            return;
          }
          var cleanName = String(file.name || 'receipt.jpg').replace(/\.[^.]+$/, '') + '_compressed.jpg';
          var compFile = new File([blob], cleanName, { type: 'image/jpeg', lastModified: Date.now() });
          var saved = Math.max(0, file.size - compFile.size);
          V680.selfHealStats.photosCompressed++;
          V680.selfHealStats.bytesSaved += saved;
          if (doneCb) doneCb(compFile, { origKB: Math.round(file.size / 1024), newKB: Math.round(compFile.size / 1024), savedPct: Math.round((saved / file.size) * 100) });
        }, 'image/jpeg', q);
      };
      img.onerror = function () { if (doneCb) doneCb(file, null); };
      img.src = ev.target.result;
    };
    reader.onerror = function () { if (doneCb) doneCb(file, null); };
    reader.readAsDataURL(file);
  };

  // Global listener auto-compresses every file input image across Admission, Due, Expense, Onboarding & Pulse!
  document.addEventListener('change', function (ev) {
    var inp = ev.target;
    if (!inp || inp.tagName !== 'INPUT' || inp.type !== 'file' || inp.__v680CompressedLock) return;
    if (!inp.files || inp.files.length !== 1) return;
    var f0 = inp.files[0];
    if (!f0 || !/^image\//i.test(f0.type || '') || f0.size <= 165 * 1024) return;
    window.compressImageFileV680(f0, 1280, 0.78, function (compFile, stats) {
      if (!stats || !compFile || typeof DataTransfer === 'undefined') return;
      try {
        inp.__v680CompressedLock = true;
        var dt = new DataTransfer();
        dt.items.add(compFile);
        inp.files = dt.files;
        var badgeId = (inp.id || 'file') + '_v680_cbadge';
        var b = document.getElementById(badgeId);
        if (!b && inp.parentElement) {
          b = document.createElement('div');
          b.id = badgeId;
          b.className = 'smyk680-photo-pill';
          inp.parentElement.appendChild(b);
        }
        if (b) {
          b.textContent = '📷 Auto-Compressed: ' + stats.origKB + ' KB → ' + stats.newKB + ' KB (-' + stats.savedPct + '% · Instant 2G Upload)';
        }
        setTimeout(function () { inp.__v680CompressedLock = false; }, 120);
      } catch (_eDt) {
        inp.__v680CompressedLock = false;
      }
    });
  }, true);

  // ==========================================================================
  // 3. MOBILE CARD-VIEW AUTO-HYDRATOR (Stamps data-col-label on all tables!)
  // ==========================================================================
  window.hydrateMobileCardTablesV680 = function () {
    var tables = document.querySelectorAll('#portalApp table, #smyk660UnifiedPageStage table, #smyk680UnifiedStage table');
    for (var t = 0; t < tables.length; t++) {
      var tbl = tables[t];
      var ths = tbl.querySelectorAll('thead th');
      if (!ths.length) continue;
      var labels = [];
      for (var i = 0; i < ths.length; i++) {
        labels.push(String(ths[i].textContent || '').trim().slice(0, 26));
      }
      var rows = tbl.querySelectorAll('tbody tr');
      for (var r = 0; r < rows.length; r++) {
        var tds = rows[r].children;
        for (var c = 0; c < tds.length && c < labels.length; c++) {
          if (labels[c] && !tds[c].getAttribute('data-col-label')) {
            tds[c].setAttribute('data-col-label', labels[c]);
          }
        }
      }
    }
  };

  // ==========================================================================
  // 4. OFFLINE-FIRST SAMYAK PULSE QUEUE + SERVICE WORKER REGISTRATION
  // ==========================================================================
  if ('serviceWorker' in navigator && window.location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('/pulse-sw.js').catch(function () {});
  }

  function readOfflineOutbox680() {
    try { return JSON.parse(localStorage.getItem(OUTBOX_LS_KEY) || '[]') || []; } catch (_e) { return []; }
  }
  function writeOfflineOutbox680(arr) {
    try { localStorage.setItem(OUTBOX_LS_KEY, JSON.stringify(arr || [])); } catch (_e) {}
  }

  window.queueOrSyncPulseEventV680 = function (evObj, cb) {
    var q = readOfflineOutbox680();
    q.push(evObj);
    writeOfflineOutbox680(q);
    if (navigator.onLine === false) {
      if (cb) cb({ ok: true, queuedOffline: true, pendingCount: q.length });
      return;
    }
    window.flushPulseOfflineOutboxV680(cb);
  };

  window.flushPulseOfflineOutboxV680 = function (cb) {
    var q = readOfflineOutbox680();
    if (!q.length || navigator.onLine === false) {
      if (cb) cb({ ok: true, syncedCount: 0, pendingCount: q.length });
      return;
    }
    rpc680('syncPulseOfflineOutboxV680', [getCreds680(), { events: q }], function (err, res) {
      if (!err && res && res.ok) {
        writeOfflineOutbox680([]);
        if (cb) cb({ ok: true, syncedCount: res.syncedCount || q.length, pendingCount: 0 });
      } else {
        if (cb) cb({ ok: false, queuedOffline: true, pendingCount: q.length });
      }
    });
  };

  window.addEventListener('online', function () {
    window.flushPulseOfflineOutboxV680(function (r) {
      if (r && r.syncedCount > 0 && typeof window.showToast === 'function') {
        window.showToast('⚡ Samyak Pulse auto-synced ' + r.syncedCount + ' offline attendance record(s)!', 'success');
      }
      if (document.getElementById('smyk680UnifiedStage') && document.getElementById('smyk680UnifiedStage').style.display !== 'none') {
        renderV680Workspace();
      }
    });
  });

  // ==========================================================================
  // 5. UNIFIED STAGE LAUNCHER: PULSE · BATCHES · INFRA · HIRING · 177-COURSE AI LMS
  // ==========================================================================
  function isPulseAllowedV680() {
    if (typeof window.isSamyakPulseAuthorizedUiV1057 === 'function') {
      return window.isSamyakPulseAuthorizedUiV1057();
    }
    var b = (window.STATE && window.STATE.bootstrap) || window.__SAMYAK_BOOT_V700__ || {};
    var v = b.viewer || {};
    var em = String(v.email || '').toLowerCase();
    var r = String(v.role || '').toLowerCase();
    if (v.isPartner) return false;
    return Boolean(v.isEffectiveCmd || v.isCmd || v.isSubAdmin || v.isHiringTeam || ['mmittal2000@gmail.com', 'rklodi95@gmail.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'].indexOf(em) !== -1 || /\b(hr|hiring|sub[\s_-]*admin|cmd|superadmin)\b/.test(r));
  }

  window.openSamyakPulseAndLmsHubV680 = function (tabKey) {
    var requestedTab = tabKey || (isPulseAllowedV680() ? 'PULSE' : 'BATCHES');
    if (requestedTab === 'PULSE' && !isPulseAllowedV680()) {
      requestedTab = 'BATCHES';
    }
    V680.activeTab = requestedTab;
    if (window.V71_CHROME_BAR_IDS) window.V71_CHROME_BAR_IDS.smyk680UnifiedStage = 1;
    var stage = typeof window.activateCustomStageV670 === 'function'
      ? window.activateCustomStageV670('smyk680UnifiedStage', 'V680_STAGE', tabKey === 'CLASSROOM_LMS' ? 'CLASSROOM_LMS' : 'PULSE')
      : document.getElementById('smyk680UnifiedStage');
    if (!stage) return;

    // Load cached Pulse boot immediately so screen opens in 0ms even when offline!
    try {
      var cached = JSON.parse(localStorage.getItem(PULSE_CACHE_KEY) || 'null');
      if (cached && !V680.pulseBoot) V680.pulseBoot = cached;
    } catch (_eC) {}

    renderV680Workspace();

    rpc680('getPulseBootBundleV680', [getCreds680()], function (_e, res) {
      if (res && res.ok) {
        V680.pulseBoot = res;
        try { localStorage.setItem(PULSE_CACHE_KEY, JSON.stringify(res)); } catch (_eS) {}
        if (V680.activeTab === 'PULSE' || V680.activeTab === 'BATCHES') renderV680Workspace();
      }
    });
    rpc680('getUnifiedEcosystemModulesV680', [getCreds680()], function (_e, res) {
      if (res && res.ok) {
        V680.ecosystemData = res;
        if (V680.activeTab !== 'CLASSROOM_LMS') renderV680Workspace();
      }
    });
    rpc680('getClassroomLmsCatalogV680', [getCreds680(), { domain: V680.selectedDomain, query: '' }], function (_e, res) {
      if (res && res.ok) {
        V680.lmsData = res;
        if (!V680.selectedCourseCode && res.courses && res.courses[0]) V680.selectedCourseCode = res.courses[0].code;
        if (V680.activeTab === 'CLASSROOM_LMS') renderV680Workspace();
      }
    });
  };

  function renderV680Workspace() {
    var host = document.getElementById('smyk680UnifiedStage');
    if (!host) return;
    var outbox = readOfflineOutbox680();
    var isOnline = navigator.onLine !== false;
    var pb = V680.pulseBoot || { geofences: [], batches: [], punchesToday: [], staffCount: 307 };
    var eco = V680.ecosystemData || { infraTickets: [], batches: pb.batches || [], absenteeCareQueue: [], hiringBench: [] };

    var tabs = [];
    if (isPulseAllowedV680()) {
      tabs.push(['PULSE', '📍 Samyak Pulse (HR Only)']);
    }
    tabs.push(
      ['BATCHES', '🗓️ Batch Maker & Roll-Call'],
      ['INFRA', '🖥️ Infra, Lab PCs & Books'],
      ['HIRING', '💼 72h Hiring & Care Rescue'],
      ['CLASSROOM_LMS', '📚 177-Course AI Classroom / LMS']
    );
    if (V680.activeTab === 'PULSE' && !isPulseAllowedV680()) {
      V680.activeTab = 'BATCHES';
    }

    var bodyHtml = '';
    if (V680.activeTab === 'PULSE') {
      var geos = pb.geofences && pb.geofences.length ? pb.geofences : [{ branch: 'RJ - Jaipur - Corporate Office', radiusM: 100 }];
      bodyHtml =
        '<div class="smyk680-bento-grid">' +
          '<div class="smyk680-bento-item" style="background:#ffffff;border:1.5px solid #10b981;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<strong style="font-size:16px;color:#0f172a;">⚡ 1-Tap Staff &amp; Faculty Punch</strong>' +
              '<span class="smyk680-photo-pill">' + (isOnline ? '🌐 Online · 100m GPS' : '📴 Offline Vault Ready') + '</span>' +
            '</div>' +
            '<p style="font-size:12.5px;color:#475569;margin:6px 0 12px;">Works smoothly even when branch internet is down — queues locally &amp; auto-syncs to Mumbai SQL + Dec-26 Payroll.</p>' +
            '<div style="display:flex;flex-direction:column;gap:9px;">' +
              '<select id="v680PulseBranch" style="padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;font-weight:650;">' +
                geos.map(function (g) { return '<option value="' + esc(g.branch) + '">' + esc(g.branch) + ' (100m)</option>'; }).join('') +
              '</select>' +
              '<input id="v680PulseStaff" placeholder="Staff Name or Emp Code (e.g. SMYK00617)" style="padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;">' +
              '<input id="v680PulseSelfie" type="file" accept="image/*" style="font-size:12px;">' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">' +
                '<button type="button" onclick="window.submitPulsePunchUiV680(\'IN\')" style="padding:12px;border-radius:12px;border:none;background:#059669;color:#fff;font-weight:800;cursor:pointer;">🟢 Punch IN</button>' +
                '<button type="button" onclick="window.submitPulsePunchUiV680(\'OUT\')" style="padding:12px;border-radius:12px;border:none;background:#e11d48;color:#fff;font-weight:800;cursor:pointer;">🔴 Punch OUT</button>' +
              '</div>' +
              '<div id="v680PulseFeedback" style="font-size:12.5px;font-weight:750;color:#047857;"></div>' +
            '</div>' +
          '</div>' +

          '<div class="smyk680-bento-item">' +
            '<strong style="font-size:15px;color:#0f172a;">📦 Offline Resilience &amp; Kiosk Link</strong>' +
            '<p style="font-size:12.5px;color:#475569;margin:6px 0 10px;">Pending Offline Queue: <strong>' + outbox.length + ' item(s)</strong> · Photos Auto-Compressed: <strong>' + V680.selfHealStats.photosCompressed + '</strong></p>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">' +
              '<button type="button" onclick="window.flushPulseOfflineOutboxV680(function(){window.openSamyakPulseAndLmsHubV680(\'PULSE\');})" style="padding:8px 13px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-weight:750;cursor:pointer;">↻ Sync Offline Queue</button>' +
              '<a href="/pulse" target="_blank" style="padding:8px 13px;border-radius:10px;background:#0f172a;color:#fff;text-decoration:none;font-size:12.5px;font-weight:750;">📱 Open Standalone Offline Kiosk ↗</a>' +
            '</div>' +
            '<div style="font-size:12px;color:#334155;line-height:1.55;">' +
              '<strong>Recent Verified Punches Today:</strong><br>' +
              ((pb.punchesToday && pb.punchesToday.length)
                ? pb.punchesToday.slice(0, 5).map(function (p) {
                    return '• <strong>' + esc(p.punch_type) + '</strong> · ' + esc(p.staff_name) + ' (' + esc(p.branch_name) + ')';
                  }).join('<br>')
                : 'Ready — first punch today updates live across HR &amp; Dec-26 Payroll.') +
            '</div>' +
          '</div>' +
        '</div>';

    } else if (V680.activeTab === 'BATCHES') {
      var bList = eco.batches || [];
      var curB = bList.find(function (x) { return x.batchId === V680.selectedBatchId; }) || bList[0] || null;
      if (curB && !V680.selectedBatchId) V680.selectedBatchId = curB.batchId;
      bodyHtml =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;">' +
          '<div class="smyk680-bento-item" style="background:#fff;">' +
            '<strong style="font-size:15.5px;">🗓️ Active Batches &amp; 10-Second Roll-Call</strong>' +
            '<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">' +
              bList.map(function (b) {
                var act = curB && curB.batchId === b.batchId;
                return '<div onclick="window.__pickBatchV680(\'' + esc(b.batchId) + '\')" style="cursor:pointer;padding:11px 13px;border-radius:12px;border:1.5px solid ' + (act ? '#0071e3' : '#e2e8f0') + ';background:' + (act ? '#eff6ff' : '#f8fafc') + ';">' +
                  '<div style="font-size:13px;font-weight:800;color:#0f172a;">' + esc(b.courseName) + '</div>' +
                  '<div style="font-size:12px;color:#475569;margin-top:2px;">' + esc(b.branch) + ' · ' + esc(b.slot) + ' · ' + esc(b.facultyName) + '</div>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
          (curB ? (
            '<div class="smyk680-bento-item" style="background:#fff;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '<strong style="font-size:15.5px;">📋 Roll-Call: ' + esc(curB.slot) + '</strong>' +
                '<span class="smyk680-photo-pill">' + esc(curB.labRoom) + '</span>' +
              '</div>' +
              '<div style="font-size:12.5px;color:#475569;margin:4px 0 10px;">Tap any student to toggle Present (P) / Absent (A) — saves offline or online!</div>' +
              '<div style="display:flex;flex-direction:column;gap:7px;">' +
                (curB.students || []).map(function (st) {
                  var curSt = V680.batchRollDraft[st.enrolId] || st.status || 'P';
                  var isP = curSt !== 'A';
                  return '<div onclick="window.__toggleStudentRollV680(\'' + esc(st.enrolId) + '\',\'' + (isP ? 'A' : 'P') + '\')" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border-radius:10px;border:1px solid ' + (isP ? '#bbf7d0' : '#fecdd3') + ';background:' + (isP ? '#f0fdf4' : '#fff1f2') + ';">' +
                    '<div><strong style="font-size:13px;">' + esc(st.name) + '</strong> <span style="font-size:11.5px;color:#64748b;">(' + esc(st.enrolId) + ' · ' + esc(st.attendancePct) + '%)</span></div>' +
                    '<span style="padding:3px 10px;border-radius:999px;font-size:12px;font-weight:800;background:' + (isP ? '#059669' : '#e11d48') + ';color:#fff;">' + (isP ? 'P · Present' : 'A · Absent') + '</span>' +
                  '</div>';
                }).join('') +
              '</div>' +
              '<button type="button" onclick="window.saveBatchRollCallUiV680()" style="margin-top:12px;width:100%;padding:11px;border-radius:12px;border:none;background:#0071e3;color:#fff;font-weight:800;cursor:pointer;">✓ Save Today\'s Batch Attendance &amp; Module Progress</button>' +
              '<div id="v680BatchMsg" style="margin-top:8px;font-size:12.5px;font-weight:750;color:#047857;"></div>' +
            '</div>'
          ) : '') +
        '</div>';

    } else if (V680.activeTab === 'INFRA') {
      bodyHtml =
        '<div style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">' +
          '<div style="font-size:13.5px;color:#334155;"><strong>Guardrail #4 Hardware Floor:</strong> Core i5/i7 · 8GB–16GB RAM · 256GB SSD · Max 48-Hour Repair/Quarantine SLA + Godown Book Indents</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:16px;background:#f8fafc;padding:14px;border-radius:14px;border:1px solid #e2e8f0;">' +
          '<input id="v680InfBranch" placeholder="Branch (e.g. RJ - Jaipur - Vaishali Nagar)" style="padding:9px 11px;border-radius:10px;border:1px solid #cbd5e1;">' +
          '<select id="v680InfCat" style="padding:9px 11px;border-radius:10px;border:1px solid #cbd5e1;"><option value="LAB_PC_HARDWARE">🖥️ Faulty Lab PC Quarantine (48h SLA)</option><option value="BOOKS_INVENTORY">📚 Course Book Stock Indent</option></select>' +
          '<input id="v680InfTag" placeholder="PC Tag / Book Code (e.g. LAB2-PC04)" style="padding:9px 11px;border-radius:10px;border:1px solid #cbd5e1;">' +
          '<input id="v680InfSum" placeholder="Issue or qty needed..." style="padding:9px 11px;border-radius:10px;border:1px solid #cbd5e1;">' +
          '<button type="button" onclick="window.submitInfraTicketUiV680()" style="padding:10px 14px;border-radius:10px;border:none;background:#0f172a;color:#fff;font-weight:800;cursor:pointer;">+ Log 48h Ticket</button>' +
        '</div>' +
        '<table class="smyk-mobile-cards-v680" style="width:100%;border-collapse:collapse;font-size:13px;">' +
          '<thead><tr style="background:#f1f5f9;text-align:left;"><th style="padding:10px;">Ticket</th><th style="padding:10px;">Branch</th><th style="padding:10px;">Asset / Book</th><th style="padding:10px;">Spec / Stock</th><th style="padding:10px;">Status</th></tr></thead>' +
          '<tbody>' +
            (eco.infraTickets || []).map(function (tk) {
              return '<tr style="border-bottom:1px solid #e2e8f0;">' +
                '<td data-col-label="Ticket" style="padding:10px;font-weight:800;">' + esc(tk.ticketId) + '</td>' +
                '<td data-col-label="Branch" style="padding:10px;">' + esc(tk.branch) + '</td>' +
                '<td data-col-label="Asset / Book" style="padding:10px;font-weight:700;">' + esc(tk.assetTag) + '</td>' +
                '<td data-col-label="Spec / Stock" style="padding:10px;">' + esc(tk.specCheck) + ' — ' + esc(tk.summary) + '</td>' +
                '<td data-col-label="Status" style="padding:10px;"><span class="smyk680-photo-pill">' + esc(tk.status) + '</span></td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table>';

    } else if (V680.activeTab === 'HIRING') {
      bodyHtml =
        '<div class="smyk680-bento-grid">' +
          '<div class="smyk680-bento-item" style="background:#fff;">' +
            '<strong style="font-size:15.5px;">🎓 2:00 PM Absentee Care Rescue Queue (Service Before Collection)</strong>' +
            '<p style="font-size:12.5px;color:#475569;margin:4px 0 10px;">Students with 2+ missed classes flagged automatically from Batch Roll-Call:</p>' +
            ((eco.absenteeCareQueue && eco.absenteeCareQueue.length)
              ? eco.absenteeCareQueue.map(function (a) {
                  return '<div style="padding:10px 12px;border-radius:11px;border:1px solid #fde68a;background:#fffbeb;margin-bottom:8px;font-size:12.5px;">' +
                    '<strong>' + esc(a.studentName) + ' (' + esc(a.enrolId) + ')</strong> · ' + esc(a.branch) + '<br>' +
                    'Course: ' + esc(a.courseName) + ' · Attendance: <strong>' + esc(a.attendancePct) + '%</strong> · Day-4 Pulse: ' + esc(a.day4Pulse) +
                  '</div>';
                }).join('')
              : '<div style="font-size:13px;color:#059669;font-weight:700;">✅ Zero 2-day absentee alerts open!</div>') +
          '</div>' +
          '<div class="smyk680-bento-item" style="background:#fff;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<strong style="font-size:15.5px;">💼 Smart Hiring 72h Ready-Bench (20m Live-Tool Viva)</strong>' +
              '<a href="/?form=hiring" target="_blank" style="font-size:12px;font-weight:800;color:#0071e3;text-decoration:none;">+ Raise Requisition ↗</a>' +
            '</div>' +
            '<div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;max-height:300px;overflow-y:auto;">' +
              (eco.hiringBench || []).slice(0, 8).map(function (c) {
                return '<div style="padding:9px 12px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;font-size:12.5px;">' +
                  '<strong>' + esc(c.fullName) + '</strong> (' + esc(c.cityOrBranch) + ') · <span style="color:#0f766e;font-weight:750;">' + esc(c.expectedPay) + '</span><br>' +
                  '<span style="color:#475569;">Skills: ' + esc(c.skills) + '</span>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>';

    } else {
      // CLASSROOM_LMS (177 Courses Across 10 Domains + AI Enrich & Authorize)
      var lms = V680.lmsData || { courses: [], domainsCount: {}, totalCatalogCourses: 177 };
      var domKeys = ['ALL'].concat(Object.keys(lms.domainsCount || {}));
      var courses = lms.courses || [];
      var curC = courses.find(function (x) { return x.code === V680.selectedCourseCode; }) || courses[0] || null;
      bodyHtml =
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">' +
          domKeys.map(function (dk) {
            var cnt = dk === 'ALL' ? (lms.totalCatalogCourses || 177) : lms.domainsCount[dk];
            var act = V680.selectedDomain === dk;
            return '<button type="button" onclick="window.__filterLmsDomainV680(\'' + esc(dk) + '\')" style="padding:6px 11px;border-radius:999px;border:1px solid ' + (act ? '#0071e3' : '#cbd5e1') + ';background:' + (act ? '#0071e3' : '#fff') + ';color:' + (act ? '#fff' : '#334155') + ';font-size:12px;font-weight:750;cursor:pointer;">' +
              esc(dk) + ' (' + cnt + ')' +
            '</button>';
          }).join('') +
        '</div>' +
        '<div style="display:grid;grid-template-columns:minmax(250px,340px) 1fr;gap:16px;">' +
          '<div style="max-height:460px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:14px;padding:8px;background:#f8fafc;">' +
            courses.slice(0, 60).map(function (c) {
              var act = curC && curC.code === c.code;
              return '<div onclick="window.__pickLmsCourseV680(\'' + esc(c.code) + '\')" style="cursor:pointer;padding:9px 11px;border-radius:10px;margin-bottom:6px;background:' + (act ? '#ffffff' : 'transparent') + ';border:1px solid ' + (act ? '#0071e3' : 'transparent') + ';">' +
                '<div style="font-size:12.5px;font-weight:800;color:#0f172a;">' + esc(c.name) + '</div>' +
                '<div style="font-size:11px;color:#64748b;margin-top:2px;">' + esc(c.duration) + ' · ' + esc(c.cert) + (c.aiEnriched ? ' · ✨ AI Updated' : '') + '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
          (curC ? (
            '<div style="border:1px solid #e2e8f0;border-radius:16px;padding:18px;background:#fff;">' +
              '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px;">' +
                '<div>' +
                  '<span class="smyk680-photo-pill">✓ ' + esc(curC.authorityBadge) + '</span>' +
                  '<h3 style="margin:8px 0 4px;font-size:18px;font-weight:900;color:#0f172a;">' + esc(curC.name) + '</h3>' +
                  '<div style="font-size:12.5px;color:#0369a1;font-weight:700;">2026 Tool Stack: ' + esc(curC.latestStack2026) + '</div>' +
                '</div>' +
                '<button type="button" onclick="window.triggerAiCourseEnrichV680(\'' + esc(curC.code) + '\')" style="padding:9px 14px;border-radius:11px;border:none;background:linear-gradient(135deg,#0f172a,#1d4ed8);color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;">✨ AI Enrich &amp; Authorize 2026 Pack</button>' +
              '</div>' +
              '<div style="margin-top:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;">' +
                (curC.modules || []).map(function (m) {
                  return '<div style="padding:9px 11px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px;font-weight:650;color:#1e293b;">' + esc(m) + '</div>';
                }).join('') +
              '</div>' +
              '<div style="margin-top:12px;padding:11px 14px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe;font-size:12.5px;color:#1e3a8a;">' +
                '<strong>🛠️ Mandatory Practical Capstone Lab:</strong> ' + esc(curC.capstoneLab) +
              '</div>' +
              '<div id="v680LmsMsg" style="margin-top:8px;font-size:12.5px;font-weight:750;color:#047857;"></div>' +
            '</div>'
          ) : '<div>Loading 177-course curriculum...</div>') +
        '</div>';
    }

    host.innerHTML =
      '<div class="smyk680-shell-card">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;">' +
          '<div>' +
            '<div style="font-size:21px;font-weight:900;color:#0f172a;letter-spacing:-0.02em;">⚡ Samyak Pulse, Operations &amp; 177-Course AI Classroom (v6.8)</div>' +
            '<div style="font-size:13px;color:#475569;margin-top:2px;">Offline-Resilient Attendance · Self-Healing Recheck · Auto Photo-Compress · Mobile Card-View · Authorized 2026 LMS</div>' +
          '</div>' +
          '<button type="button" onclick="if(window.goSamyakHomeV670)window.goSamyakHomeV670();" style="padding:8px 14px;border-radius:11px;border:1px solid #cbd5e1;background:#f8fafc;font-weight:750;cursor:pointer;">← Home</button>' +
        '</div>' +
        '<div class="smyk680-seg-bar">' +
          tabs.map(function (t) {
            return '<button type="button" class="smyk680-seg-btn' + (V680.activeTab === t[0] ? ' active' : '') + '" onclick="window.openSamyakPulseAndLmsHubV680(\'' + t[0] + '\')">' + t[1] + '</button>';
          }).join('') +
        '</div>' +
        bodyHtml +
      '</div>';

    window.hydrateMobileCardTablesV680();
  }

  window.submitPulsePunchUiV680 = function (pType) {
    var stf = String((document.getElementById('v680PulseStaff') || {}).value || '').trim();
    var br = String((document.getElementById('v680PulseBranch') || {}).value || 'RJ - Jaipur - Corporate Office');
    var fb = document.getElementById('v680PulseFeedback');
    if (!stf) {
      if (fb) { fb.style.color = '#be123c'; fb.textContent = 'Please enter Staff Name or Employee Code first.'; }
      return;
    }
    var ev = {
      clientEventId: 'PLSE-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      kind: 'STAFF_PUNCH',
      punchType: pType,
      staffName: stf,
      empCode: stf.toUpperCase().indexOf('SMYK') === 0 ? stf.toUpperCase() : 'SMYK',
      staffEmail: getCreds680().email || (stf.toLowerCase().replace(/[^a-z0-9]/g, '') + '@samyak.pulse'),
      branch: br,
      authMode: 'GPS_100M',
      capturedOffline: navigator.onLine === false,
      capturedAtIst: new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19)
    };
    window.queueOrSyncPulseEventV680(ev, function (res) {
      if (fb) {
        fb.style.color = '#047857';
        fb.textContent = res && res.queuedOffline
          ? ('✅ Saved in Offline Vault (' + res.pendingCount + ' queued) — will auto-sync when internet returns!')
          : ('✅ Submitted Successfully! ' + pType + ' synced to Mumbai Cloud SQL.');
      }
    });
  };

  window.__pickBatchV680 = function (bid) {
    window.__SMYK_V680_ENGINE__.selectedBatchId = bid;
    window.__SMYK_V680_ENGINE__.batchRollDraft = {};
    window.openSamyakPulseAndLmsHubV680('BATCHES');
  };

  window.__toggleStudentRollV680 = function (eid, nextSt) {
    window.__SMYK_V680_ENGINE__.batchRollDraft[eid] = nextSt;
    var host = document.getElementById('smyk680UnifiedStage');
    if (host) window.openSamyakPulseAndLmsHubV680('BATCHES');
  };

  window.saveBatchRollCallUiV680 = function () {
    var eco = window.__SMYK_V680_ENGINE__.ecosystemData || {};
    var curB = (eco.batches || []).find(function (x) { return x.batchId === window.__SMYK_V680_ENGINE__.selectedBatchId; }) || (eco.batches || [])[0];
    if (!curB) return;
    var draft = window.__SMYK_V680_ENGINE__.batchRollDraft || {};
    var roll = (curB.students || []).map(function (s) {
      return { enrolId: s.enrolId, name: s.name, status: draft[s.enrolId] || s.status || 'P' };
    });
    window.queueOrSyncPulseEventV680({
      clientEventId: 'ROLL-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      kind: 'BATCH_ROLL_CALL',
      batchId: curB.batchId,
      branch: curB.branch,
      courseName: curB.courseName,
      moduleTaught: curB.currentModule || 'M01',
      roll: roll,
      capturedOffline: navigator.onLine === false
    }, function (r) {
      var m = document.getElementById('v680BatchMsg');
      if (m) m.textContent = r && r.queuedOffline ? '✅ Saved Offline — will auto-sync when online!' : '✅ Submitted Successfully! Batch attendance & 48h care queue updated.';
    });
  };

  window.submitInfraTicketUiV680 = function () {
    var br = String((document.getElementById('v680InfBranch') || {}).value || 'RJ - Jaipur - Vaishali Nagar');
    var cat = String((document.getElementById('v680InfCat') || {}).value || 'LAB_PC_HARDWARE');
    var tag = String((document.getElementById('v680InfTag') || {}).value || 'LAB-PC');
    var sum = String((document.getElementById('v680InfSum') || {}).value || '').trim();
    fetch('/api/v34/rpc/saveInfraOrBookTicketV680', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: [(typeof window.getAuthCreds === 'function' ? window.getAuthCreds() : {}), { branch: br, category: cat, assetTag: tag, summary: sum }] })
    }).then(function () { window.openSamyakPulseAndLmsHubV680('INFRA'); });
  };

  window.__filterLmsDomainV680 = function (dk) {
    window.__SMYK_V680_ENGINE__.selectedDomain = dk;
    window.__SMYK_V680_ENGINE__.selectedCourseCode = '';
    window.openSamyakPulseAndLmsHubV680('CLASSROOM_LMS');
  };

  window.__pickLmsCourseV680 = function (code) {
    window.__SMYK_V680_ENGINE__.selectedCourseCode = code;
    fetch('/api/v34/rpc/getClassroomLmsCatalogV680', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: [{}, { domain: window.__SMYK_V680_ENGINE__.selectedDomain, query: '' }] })
    }).then(function (r) { return r.json(); }).then(function (j) {
      window.__SMYK_V680_ENGINE__.lmsData = j.rpcResult || j;
      window.openSamyakPulseAndLmsHubV680('CLASSROOM_LMS');
    });
  };

  window.triggerAiCourseEnrichV680 = function (code) {
    var msg = document.getElementById('v680LmsMsg');
    if (msg) msg.textContent = '✨ Enriching 2026 authorized syllabus, live tools & MCQs via AI...';
    fetch('/api/v34/rpc/enrichCourseWithAiV680', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: [(typeof window.getAuthCreds === 'function' ? window.getAuthCreds() : {}), { courseCode: code }] })
    }).then(function (r) { return r.json(); }).then(function (j) {
      var res = (j && j.rpcResult) || j;
      if (msg) msg.textContent = res && res.ok ? '✅ AI-Enriched 2026 Syllabus Authorized & Saved!' : ((res && res.error) || 'Sign in as Academic/Admin to authorize.');
      if (res && res.ok) window.__pickLmsCourseV680(code);
    });
  };

  // Hook into handleMasterActionV670 so Dock / Menu items open Pulse, Batches, Infra & Classroom cleanly!
  function hookMasterRouter680() {
    if (typeof window.handleMasterActionV670 === 'function' && !window.handleMasterActionV670.__v680Hooked) {
      var origH = window.handleMasterActionV670;
      var wrapped = function (actionCode, itemKey) {
        if (actionCode === 'V680_PULSE_HUB') { window.openSamyakPulseAndLmsHubV680('PULSE'); return true; }
        if (actionCode === 'V680_BATCH_MAKER') { window.openSamyakPulseAndLmsHubV680('BATCHES'); return true; }
        if (actionCode === 'V680_INFRA_DESK') { window.openSamyakPulseAndLmsHubV680('INFRA'); return true; }
        if (actionCode === 'V680_CLASSROOM_LMS') { window.openSamyakPulseAndLmsHubV680('CLASSROOM_LMS'); return true; }
        return origH.apply(this, arguments);
      };
      wrapped.__v680Hooked = true;
      window.handleMasterActionV670 = wrapped;
    }
    window.hydrateMobileCardTablesV680();
  }

  setInterval(hookMasterRouter680, 1400);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookMasterRouter680);
  else hookMasterRouter680();

})();
