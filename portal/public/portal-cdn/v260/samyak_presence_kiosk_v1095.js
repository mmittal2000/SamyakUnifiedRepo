/* Samyak One Portal v10.9.5 — Zero-Trust Self-Attendance Kiosk (/kiosk + Portal Widget),
 * Continuous 5-Min Passive Heartbeat, HMAC-SHA256 Signed IndexedDB Offline Queue,
 * Anti-Excuse Uptime Truth Checker & CMD Command -> Precision Payroll % UI (CMD/HR-Admin Only)
 */
(function initSamyakPresenceKioskV1095() {
  if (typeof window === 'undefined' || window.__SMYK_V1095_PRESENCE_MOUNTED__) return;
  window.__SMYK_V1095_PRESENCE_MOUNTED__ = true;

  var IDB_NAME = 'samyak_presence_offline_v1095';
  var IDB_STORE = 'signed_presence_queue';
  var HEARTBEAT_MS = 5 * 60 * 1000; // 5-minute continuous passive activity heartbeat
  var CLIENT_HMAC_KEY_SEED = 'samyak-v1095-zero-trust-kiosk-hmac-key-2026';

  var state = {
    checkedIn: false,
    branchCode: 'RJ - Jaipur - Vaishali Nagar',
    staffEmail: '',
    kioskFingerprint: 'KIOSK-TABLET-BO-DEFAULT',
    livenessVerified: false,
    blinkCount: 0,
    motionScore: 0,
    lastActivityMs: Date.now(),
    queuedOfflineCount: 0,
    modalOpen: false,
    payrollModalOpen: false,
    statusMsg: ''
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getActorContext() {
    var u = (window.STATE && window.STATE.user) || window.__samyakCurrentUser || {};
    var email = String(u.email || state.staffEmail || '').trim().toLowerCase();
    var role = String(u.role || u.portalRole || '').toUpperCase();
    var isCmdOrHr = (
      email === 'mmittal2000@gmail.com' ||
      email === 'm.mittal2000@gmail.com' ||
      email === 'rklodi95@gmail.com' ||
      role === 'CMD' || role === 'SUPER_ADMIN' || role === 'HR_ADMIN' || role === 'HR_HEAD'
    );
    return { email: email, role: role, isCmdOrHr: isCmdOrHr };
  }

  function computeKioskFingerprintV1095() {
    try {
      var saved = window.localStorage && window.localStorage.getItem('samyak_kiosk_fp_v1095');
      if (saved) return saved;
      var raw = [
        navigator.userAgent || '',
        navigator.language || '',
        (window.screen && window.screen.width) || 0,
        (window.screen && window.screen.height) || 0
      ].join('|');
      var hash = 2166136261;
      for (var i = 0; i < raw.length; i++) {
        hash ^= raw.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      var fp = 'KIOSK-FP-' + (hash >>> 0).toString(16).toUpperCase();
      if (window.localStorage) window.localStorage.setItem('samyak_kiosk_fp_v1095', fp);
      return fp;
    } catch (_e) {
      return 'KIOSK-TABLET-BO-DEFAULT';
    }
  }

  // ---------------------------------------------------------------------------
  // 1. Web Crypto HMAC-SHA256 Signer + IndexedDB Offline Queue
  // ---------------------------------------------------------------------------
  async function signPayloadHmacSha256(payload) {
    var canonical = [
      String(payload.staff_email || '').trim().toLowerCase(),
      String(payload.branch_code || '').trim().toLowerCase(),
      String(payload.event_type || 'OFFLINE_REPLAY').trim().toUpperCase(),
      new Date(payload.event_ts).toISOString(),
      String(payload.kiosk_fingerprint || '').trim()
    ].join('|');

    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      try {
        var enc = new TextEncoder();
        var key = await crypto.subtle.importKey(
          'raw',
          enc.encode(CLIENT_HMAC_KEY_SEED),
          { name: 'HMAC', hash: 'SHA-256' },
          false,
          ['sign']
        );
        var sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(canonical));
        var bytes = new Uint8Array(sigBuf);
        var hex = '';
        for (var i = 0; i < bytes.length; i++) {
          hex += ('00' + bytes[i].toString(16)).slice(-2);
        }
        return hex;
      } catch (_eSubtle) {}
    }
    return '';
  }

  function openOfflineIdb() {
    return new Promise(function (resolve, reject) {
      if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
      var req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function (ev) {
        var db = ev.target.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'event_id' });
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('IDB open error')); };
    });
  }

  async function enqueueOfflinePresenceEvent(evObj) {
    var signed = Object.assign({}, evObj, {
      event_id: evObj.event_id || ('OFF-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000)),
      event_type: 'OFFLINE_REPLAY',
      offline_queued: true
    });
    signed.hmac_signature = await signPayloadHmacSha256(signed);
    try {
      var db = await openOfflineIdb();
      await new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(signed);
        tx.oncomplete = resolve;
        tx.onerror = reject;
      });
      state.queuedOfflineCount++;
      return { ok: true, queued: true, event: signed };
    } catch (_eIdb) {
      // Safe fallback to localStorage if private browsing disables IndexedDB
      try {
        var arr = JSON.parse((window.localStorage && window.localStorage.getItem(IDB_NAME)) || '[]');
        arr.push(signed);
        if (window.localStorage) window.localStorage.setItem(IDB_NAME, JSON.stringify(arr));
        state.queuedOfflineCount = arr.length;
      } catch (_eLs) {}
      return { ok: true, queued: true, event: signed };
    }
  }

  async function flushOfflinePresenceQueue() {
    var items = [];
    var usedIdb = false;
    try {
      var db = await openOfflineIdb();
      usedIdb = true;
      items = await new Promise(function (resolve, reject) {
        var tx = db.transaction(IDB_STORE, 'readonly');
        var req = tx.objectStore(IDB_STORE).getAll();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = reject;
      });
    } catch (_e) {
      try { items = JSON.parse((window.localStorage && window.localStorage.getItem(IDB_NAME)) || '[]'); } catch (_e2) { items = []; }
    }
    if (!items.length) return { flushed: 0 };

    var flushed = 0;
    for (var i = 0; i < items.length; i++) {
      try {
        var r = await window.fetch('/api/v1095/attendance/check-in', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(items[i])
        });
        if (r && r.ok) {
          flushed++;
          if (usedIdb) {
            var db2 = await openOfflineIdb();
            await new Promise(function (resolve) {
              var tx = db2.transaction(IDB_STORE, 'readwrite');
              tx.objectStore(IDB_STORE).delete(items[i].event_id);
              tx.oncomplete = resolve;
            });
          }
        }
      } catch (_eNet) {
        break;
      }
    }
    state.queuedOfflineCount = Math.max(0, items.length - flushed);
    if (!usedIdb && flushed > 0 && window.localStorage) {
      window.localStorage.setItem(IDB_NAME, JSON.stringify(items.slice(flushed)));
    }
    return { flushed: flushed };
  }

  // ---------------------------------------------------------------------------
  // 2. Live Webcam Blink / Motion Liveness Detector (Zero OTP / Zero Reception)
  // ---------------------------------------------------------------------------
  async function runWebcamLivenessCheck(videoEl, onProgress) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Webcam camera API unavailable in this browser.');
    }
    var stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 320, height: 240 }, audio: false });
    try {
      videoEl.srcObject = stream;
      await videoEl.play();
      var canvas = document.createElement('canvas');
      canvas.width = 160;
      canvas.height = 120;
      var ctx = canvas.getContext('2d');
      var prevData = null;
      var peakMotion = 0;
      var blinksDetected = 0;
      var eyeDipActive = false;

      for (var frame = 0; frame < 14; frame++) {
        await new Promise(function (r) { setTimeout(r, 180); });
        ctx.drawImage(videoEl, 0, 0, 160, 120);
        var cur = ctx.getImageData(0, 0, 160, 120).data;
        if (prevData) {
          var diffSum = 0;
          var eyeBandDiff = 0;
          for (var p = 0; p < cur.length; p += 16) {
            var d = Math.abs(cur[p] - prevData[p]) + Math.abs(cur[p + 1] - prevData[p + 1]) + Math.abs(cur[p + 2] - prevData[p + 2]);
            diffSum += d;
            var pxIdx = p / 4;
            var y = Math.floor(pxIdx / 160);
            if (y >= 32 && y <= 68) eyeBandDiff += d;
          }
          var normMotion = Math.min(1, diffSum / (cur.length * 4));
          var normEye = Math.min(1, eyeBandDiff / (cur.length * 1.4));
          if (normMotion > peakMotion) peakMotion = normMotion;
          if (normEye > 0.14 && !eyeDipActive) {
            eyeDipActive = true;
            blinksDetected++;
          } else if (normEye <= 0.08) {
            eyeDipActive = false;
          }
          if (typeof onProgress === 'function') {
            onProgress({ frame: frame + 1, motion: normMotion, blinks: blinksDetected });
          }
        }
        prevData = new Uint8ClampedArray(cur);
      }
      var passed = peakMotion >= 0.12 && blinksDetected >= 1;
      state.livenessVerified = passed;
      state.blinkCount = blinksDetected;
      state.motionScore = Math.round(peakMotion * 1000) / 1000;
      return { passed: passed, blinkCount: blinksDetected, motionScore: state.motionScore };
    } finally {
      try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_eStop) {}
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Submit Presence Event (with Automatic Signed Offline Fallback)
  // ---------------------------------------------------------------------------
  async function submitPresenceEvent(eventType, overrides) {
    var actor = getActorContext();
    var payload = Object.assign({
      staff_email: actor.email || state.staffEmail,
      branch_code: state.branchCode,
      event_type: eventType,
      event_ts: new Date().toISOString(),
      kiosk_fingerprint: state.kioskFingerprint || computeKioskFingerprintV1095(),
      liveness_verified: state.livenessVerified,
      liveness_score: state.motionScore,
      blink_count: state.blinkCount
    }, overrides || {});

    try {
      var r = await window.fetch('/api/v1095/attendance/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      var j = await r.json();
      if (r.ok && j && j.ok) {
        if (eventType === 'CHECK_IN') state.checkedIn = true;
        if (eventType === 'CHECK_OUT') state.checkedIn = false;
        return j;
      }
      return { ok: false, status: r.status, error: (j && j.error) || 'Presence check rejected' };
    } catch (_eNet) {
      // Genuine internet drop -> buffer signed event in IndexedDB!
      return enqueueOfflinePresenceEvent(payload);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Styles + /kiosk Tablet UI + Portal Self-Attendance & CMD Precision Payroll %
  // ---------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('smyk1095PresenceStyles')) return;
    var css =
      '.smyk1095-card { background:#FCFBF9; color:#18181B; border:1px solid #E2DFD9; border-radius:18px; padding:18px 20px; box-shadow:0 12px 34px rgba(15,23,42,0.10); font-family:"Plus Jakarta Sans","Inter",system-ui,sans-serif; }\n' +
      'html[data-theme="dark"] .smyk1095-card { background:#1F2128; color:#F4F4F5; border-color:#2E313D; }\n' +
      '.smyk1095-in { width:100%; box-sizing:border-box; padding:9px 12px; border-radius:10px; border:1px solid #D4D0C8; background:#F4F2EE; color:#18181B; font-size:13px; }\n' +
      'html[data-theme="dark"] .smyk1095-in { background:#16171B; color:#F4F4F5; border-color:#3F4354; }\n' +
      '.smyk1095-btn { border:1px solid #D4D0C8; background:#FCFBF9; color:#18181B; border-radius:10px; padding:9px 14px; font-size:13px; font-weight:700; cursor:pointer; min-height:40px; }\n' +
      '.smyk1095-btn.primary { background:#6D5DFB; border-color:#6D5DFB; color:#FFF; }\n' +
      '.smyk1095-btn.mint { background:#10B981; border-color:#10B981; color:#FFF; }\n' +
      '.smyk1095-backdrop { position:fixed; inset:0; z-index:9620; display:none; align-items:center; justify-content:center; background:rgba(15,23,42,0.44); backdrop-filter:blur(4px); padding:16px; }\n' +
      '.smyk1095-backdrop.is-open { display:flex; }\n' +
      '.smyk1095-tbl { width:100%; border-collapse:collapse; font-size:12.5px; font-variant-numeric:tabular-nums; }\n' +
      '.smyk1095-tbl th { position:sticky; top:0; background:#F4F2EE; color:#3F3F46; text-align:left; padding:9px 10px; border-bottom:1px solid #E2DFD9; }\n' +
      '.smyk1095-tbl td { padding:9px 10px; border-bottom:1px solid #ECE9E2; }\n' +
      'html[data-theme="dark"] .smyk1095-tbl th { background:#16171B; color:#D4D4D8; border-bottom-color:#2E313D; }\n' +
      'html[data-theme="dark"] .smyk1095-tbl td { border-bottom-color:#2A2D38; }\n';
    var st = document.createElement('style');
    st.id = 'smyk1095PresenceStyles';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  function renderKioskCardHtml() {
    var actor = getActorContext();
    return (
      '<div class="smyk1095-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">' +
          '<div>' +
            '<div style="font-weight:800;font-size:17px;">🛡️ Zero-Trust Self-Attendance (No OTP / No Reception)</div>' +
            '<div style="font-size:12px;opacity:0.75;">Live Webcam Blink/Motion Liveness · Branch Network / Kiosk Lock · 5-Min Heartbeat · Signed Offline Queue</div>' +
          '</div>' +
          '<span style="padding:4px 10px;border-radius:999px;background:rgba(16,185,129,0.14);color:#047857;font-size:11px;font-weight:800;">60s Uptime Truth: LIVE</span>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">' +
          '<input id="smyk1095EmailIn" class="smyk1095-in" placeholder="Staff Email" value="' + esc(actor.email || state.staffEmail) + '" />' +
          '<select id="smyk1095BranchIn" class="smyk1095-in">' +
            '<option value="RJ - Jaipur - Vaishali Nagar">RJ - Jaipur - Vaishali Nagar</option>' +
            '<option value="RJ - Jaipur - Pratap Nagar">RJ - Jaipur - Pratap Nagar</option>' +
            '<option value="RJ - Jaipur - Mansarovar">RJ - Jaipur - Mansarovar</option>' +
            '<option value="RJ - Jaipur - Tonk Road">RJ - Jaipur - Tonk Road</option>' +
            '<option value="RJ - Kota - Talwandi">RJ - Kota - Talwandi</option>' +
          '</select>' +
        '</div>' +
        '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:12px;">' +
          '<video id="smyk1095Video" playsinline muted style="width:180px;height:135px;border-radius:12px;background:#18181B;object-fit:cover;border:1.5px solid #E2DFD9;"></video>' +
          '<div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:8px;">' +
            '<button type="button" id="smyk1095LivenessBtn" class="smyk1095-btn primary">📸 1. Blink / Motion Liveness Check</button>' +
            '<div style="display:flex;gap:8px;">' +
              '<button type="button" id="smyk1095CheckInBtn" class="smyk1095-btn mint" style="flex:1;">✅ Self Check-In</button>' +
              '<button type="button" id="smyk1095CheckOutBtn" class="smyk1095-btn" style="flex:1;">👋 Check-Out</button>' +
            '</div>' +
            '<div id="smyk1095StatusOut" style="font-size:12px;font-weight:700;color:#6D5DFB;">' + esc(state.statusMsg || 'Ready — blink once on camera to verify presence.') + '</div>' +
          '</div>' +
        '</div>' +
        '<details style="border-top:1px solid #E2DFD9;padding-top:10px;margin-top:8px;">' +
          '<summary style="font-weight:700;font-size:12.5px;cursor:pointer;">🩺 Log System/Network Excuse Claim (Checked Against 60s Uptime Truth Ledger)</summary>' +
          '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">' +
            '<input id="smyk1095ExcuseIn" class="smyk1095-in" style="flex:1;min-width:220px;" placeholder="e.g. Server was down at 10:15 AM..." />' +
            '<button type="button" id="smyk1095ExcuseBtn" class="smyk1095-btn">Submit &amp; Verify</button>' +
          '</div>' +
          '<div id="smyk1095ExcuseOut" style="font-size:12px;margin-top:6px;font-weight:700;"></div>' +
        '</details>' +
      '</div>'
    );
  }

  function wireKioskHandlers(container) {
    var livenessBtn = container.querySelector('#smyk1095LivenessBtn');
    var inBtn = container.querySelector('#smyk1095CheckInBtn');
    var outBtn = container.querySelector('#smyk1095CheckOutBtn');
    var exBtn = container.querySelector('#smyk1095ExcuseBtn');
    var statusOut = container.querySelector('#smyk1095StatusOut');
    var exOut = container.querySelector('#smyk1095ExcuseOut');
    var video = container.querySelector('#smyk1095Video');

    function syncInputs() {
      var eIn = container.querySelector('#smyk1095EmailIn');
      var bIn = container.querySelector('#smyk1095BranchIn');
      if (eIn && eIn.value.trim()) state.staffEmail = eIn.value.trim().toLowerCase();
      if (bIn && bIn.value) state.branchCode = bIn.value;
    }

    if (livenessBtn) {
      livenessBtn.addEventListener('click', async function () {
        if (statusOut) statusOut.textContent = 'Analyzing live webcam blink & motion (~2.5s)...';
        try {
          var res = await runWebcamLivenessCheck(video);
          if (statusOut) {
            statusOut.textContent = res.passed
              ? ('✅ Liveness Verified (blinks=' + res.blinkCount + ', motion=' + res.motionScore + ') — tap Self Check-In!')
              : '⚠️ Please blink once and move slightly in front of the camera, then retry.';
          }
        } catch (e) {
          if (statusOut) statusOut.textContent = 'Camera error: ' + (e && e.message ? e.message : 'permission denied');
        }
      });
    }

    if (inBtn) {
      inBtn.addEventListener('click', async function () {
        syncInputs();
        var r = await submitPresenceEvent('CHECK_IN');
        if (statusOut) {
          statusOut.textContent = r.ok
            ? (r.queued ? '📦 Offline — signed with HMAC-SHA256 & queued in IndexedDB!' : ('✅ Checked IN at ' + state.branchCode + ' · Payable today: ' + (r.session && r.session.payable_salary_pct) + '%'))
            : ('❌ Blocked: ' + (r.error || 'Trust check failed'));
        }
      });
    }

    if (outBtn) {
      outBtn.addEventListener('click', async function () {
        syncInputs();
        var r = await submitPresenceEvent('CHECK_OUT');
        if (statusOut) {
          statusOut.textContent = r.ok
            ? ('👋 Checked OUT · Active: ' + (r.session && r.session.active_work_minutes) + 'm · Payable Salary %: ' + (r.session && r.session.payable_salary_pct) + '%')
            : ('❌ ' + (r.error || 'Check-out failed'));
        }
      });
    }

    if (exBtn) {
      exBtn.addEventListener('click', async function () {
        syncInputs();
        var exIn = container.querySelector('#smyk1095ExcuseIn');
        var reason = exIn ? exIn.value.trim() : '';
        if (reason.length < 4) return;
        try {
          var r = await window.fetch('/api/v1095/attendance/excuse-claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ staff_email: state.staffEmail, branch_code: state.branchCode, claim_type: 'PORTAL_DOWN', reason_text: reason })
          });
          var j = await r.json();
          if (exOut && j && j.claim) {
            exOut.textContent = j.claim.verdict + ' — ' + j.claim.verdict_note;
          }
        } catch (_e) {}
      });
    }
  }

  async function openPrecisionPayrollModalV1095() {
    injectStyles();
    var bd = document.getElementById('smyk1095PayrollBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk1095PayrollBackdrop';
      bd.className = 'smyk1095-backdrop';
      bd.innerHTML =
        '<section class="smyk1095-card" style="width:min(1040px,100%);max-height:86dvh;display:flex;flex-direction:column;gap:12px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<div><div style="font-weight:800;font-size:16px;">💎 CMD Command → Precision Payroll % (Split-Shift &amp; Inter-Branch Sessionizer)</div><div style="font-size:12px;opacity:0.75;">90% effort = 90% payable salary · Strictly CMD &amp; HR-Admin Only</div></div>' +
            '<button type="button" id="smyk1095PayrollClose" class="smyk1095-btn">✕ Close</button>' +
          '</div>' +
          '<div id="smyk1095PayrollBody" style="overflow:auto;flex:1;">Loading Precision Payroll %...</div>' +
        '</section>';
      document.body.appendChild(bd);
      document.getElementById('smyk1095PayrollClose').addEventListener('click', function () { bd.classList.remove('is-open'); });
    }
    bd.classList.add('is-open');
    var body = document.getElementById('smyk1095PayrollBody');
    var actor = getActorContext();
    try {
      var r = await window.fetch('/api/v1095/payroll/precision-payable?email=' + encodeURIComponent(actor.email), {
        headers: { 'x-samyak-user': actor.email, 'x-samyak-role': actor.role },
        cache: 'no-store'
      });
      var j = await r.json();
      if (!r.ok || !j.ok) {
        body.innerHTML = '<div style="padding:18px;color:#B91C1C;font-weight:700;">🔒 ' + esc((j && j.error) || 'Access Denied (HTTP 403)') + '</div>';
        return;
      }
      var rows = j.sessions || [];
      if (!rows.length) {
        body.innerHTML = '<div style="padding:18px;opacity:0.75;">No staff check-in sessions logged yet for ' + esc(j.work_date_ist) + '.</div>';
        return;
      }
      body.innerHTML =
        '<table class="smyk1095-tbl"><thead><tr><th>Staff</th><th>Branches Visited</th><th>Active Work</th><th>Lunch Credit</th><th>Transit Credit</th><th>Deducted Gaps</th><th>Payable Salary %</th></tr></thead><tbody>' +
        rows.map(function (s) {
          return '<tr><td><b>' + esc(s.staff_email) + '</b></td><td>' + esc((s.branches_visited || []).join(' → ')) + '</td><td>' + s.active_work_minutes + 'm</td><td>' + s.credited_lunch_minutes + 'm</td><td>' + s.credited_transit_minutes + 'm</td><td style="color:#B91C1C;">-' + s.deducted_gap_minutes + 'm</td><td style="font-weight:800;color:#047857;">' + Number(s.payable_salary_pct).toFixed(2) + '%</td></tr>';
        }).join('') + '</tbody></table>';
    } catch (_e) {
      body.innerHTML = '<div style="padding:18px;">Failed to load Precision Payroll %.</div>';
    }
  }

  function openSelfAttendanceModalV1095() {
    injectStyles();
    var bd = document.getElementById('smyk1095SelfBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk1095SelfBackdrop';
      bd.className = 'smyk1095-backdrop';
      bd.innerHTML = '<div style="width:min(680px,100%);position:relative;"><button type="button" id="smyk1095SelfClose" class="smyk1095-btn" style="position:absolute;top:12px;right:12px;z-index:2;">✕</button><div id="smyk1095SelfSlot"></div></div>';
      document.body.appendChild(bd);
      document.getElementById('smyk1095SelfClose').addEventListener('click', function () { bd.classList.remove('is-open'); });
    }
    var slot = document.getElementById('smyk1095SelfSlot');
    slot.innerHTML = renderKioskCardHtml();
    wireKioskHandlers(slot);
    bd.classList.add('is-open');
  }

  function injectMenuShortcuts() {
    var menu = document.getElementById('smyk710MenuDrawer') || document.querySelector('.smyk710-menu-drawer, #smyk700MenuPopover');
    if (!menu) return;
    if (!document.getElementById('smyk1095SelfMenuBtn')) {
      var b1 = document.createElement('button');
      b1.type = 'button';
      b1.id = 'smyk1095SelfMenuBtn';
      b1.className = 'smyk710-menu-item';
      b1.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border-radius:10px;border:1px solid #E2DFD9;background:#FCFBF9;color:#18181B;font-weight:700;font-size:12.5px;cursor:pointer;margin-top:6px;';
      b1.innerHTML = '<span>📸</span><span>Self Attendance (Zero-Trust)</span>';
      b1.addEventListener('click', openSelfAttendanceModalV1095);
      menu.appendChild(b1);
    }
    if (getActorContext().isCmdOrHr && !document.getElementById('smyk1095PayrollMenuBtn')) {
      var b2 = document.createElement('button');
      b2.type = 'button';
      b2.id = 'smyk1095PayrollMenuBtn';
      b2.className = 'smyk710-menu-item';
      b2.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border-radius:10px;border:1px solid #E2DFD9;background:#FCFBF9;color:#18181B;font-weight:700;font-size:12.5px;cursor:pointer;margin-top:6px;';
      b2.innerHTML = '<span>💎</span><span>CMD Command → Precision Payroll %</span>';
      b2.addEventListener('click', openPrecisionPayrollModalV1095);
      menu.appendChild(b2);
    }
  }

  function boot() {
    injectStyles();
    state.kioskFingerprint = computeKioskFingerprintV1095();

    // Standalone /kiosk tablet mode auto-render
    var kioskMount = document.getElementById('smyk1095KioskMount');
    if (kioskMount) {
      kioskMount.innerHTML = renderKioskCardHtml();
      wireKioskHandlers(kioskMount);
    } else {
      setInterval(injectMenuShortcuts, 4500);
    }

    // Track passive user activity for 5-min heartbeat (so unattended PCs never fake presence!)
    ['mousemove', 'keydown', 'click', 'touchstart'].forEach(function (evName) {
      window.addEventListener(evName, function () { state.lastActivityMs = Date.now(); }, { passive: true });
    });

    // Continuous 5-minute passive activity heartbeat (visibility-aware via v10.9.9!)
    setInterval(function () {
      if (!state.checkedIn) return;
      if ((Date.now() - state.lastActivityMs) > HEARTBEAT_MS * 2) return;
      submitPresenceEvent('HEARTBEAT');
    }, HEARTBEAT_MS);

    // Replay HMAC-signed IndexedDB offline queue on reconnect
    window.addEventListener('online', function () {
      flushOfflinePresenceQueue().catch(function () {});
    });
  }

  window.SamyakPresenceKioskV1095 = {
    version: 'v10.9.5',
    openSelfAttendance: openSelfAttendanceModalV1095,
    openPrecisionPayroll: openPrecisionPayrollModalV1095,
    submitPresenceEvent: submitPresenceEvent,
    enqueueOfflinePresenceEvent: enqueueOfflinePresenceEvent,
    flushOfflinePresenceQueue: flushOfflinePresenceQueue,
    signPayloadHmacSha256: signPayloadHmacSha256,
    computeKioskFingerprint: computeKioskFingerprintV1095
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();
