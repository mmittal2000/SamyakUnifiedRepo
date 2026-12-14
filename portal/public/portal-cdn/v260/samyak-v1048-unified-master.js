(function () {
  'use strict';
  if (window.__SAMYAK_V1048_UNIFIED_LOADED__) return;
  window.__SAMYAK_V1048_UNIFIED_LOADED__ = true;

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getActiveViewerEmail() {
    try {
      const b = window.__SAMYAK_BOOT_V700__ || window.BOOT_DATA || {};
      return String((b.viewer && b.viewer.email) || b.userEmail || localStorage.getItem('smyk_user_email') || '').trim().toLowerCase();
    } catch (_e) {
      return '';
    }
  }

  function getActiveViewerRole() {
    try {
      const b = window.__SAMYAK_BOOT_V700__ || window.BOOT_DATA || {};
      return String((b.viewer && b.viewer.role) || b.userRole || '').trim();
    } catch (_e) {
      return '';
    }
  }

  // 1. Enforce 10%-Peek Hover-Slide Original Vibrant Right-Edge Dock + Rakesh Partner Onboarding UI Hide (diff-checked, zero dock shake!)
  function enforceRightDockPeekAndRoleHygieneV1048() {
    if (typeof document !== 'undefined' && document.hidden) return;
    const dock = document.getElementById('smyk700RightEdgeDock');
    if (dock) {
      if (dock.classList.contains('smyk982-dock-tucked')) dock.classList.remove('smyk982-dock-tucked');
      if (dock.getAttribute('data-smyk1048-peek-10pct') !== '1') dock.setAttribute('data-smyk1048-peek-10pct', '1');
    }
    const em = getActiveViewerEmail();
    if (em === 'rklodi95@gmail.com' || em === 'hr@samyakinfotech.com') {
      document.querySelectorAll('[data-tab*="PARTNER_ONBOARD"], [data-subtab*="PARTNER_ONBOARD"]').forEach(function (el) {
        if (el.style.display !== 'none') el.style.display = 'none';
      });
    }
    // v12.1.27: Ensure Samyak Pulse stays 100% visible for Rakesh (rklodi95@gmail.com / hr@samyakinfotech.com), HR, Admin & eligible Internal Staff (hidden only for Partners)
    if (!window.isSamyakPulseAuthorizedUiV1057()) {
      document.querySelectorAll('[data-tab*="PULSE"], [data-subtab*="PULSE"], [onclick*="openSamyakPulse"]').forEach(function (el) {
        if (el.style.display !== 'none') el.style.display = 'none';
      });
    } else {
      document.querySelectorAll('[data-menu-tile="SAMYAK_PULSE_ADMIN"], [data-menu-tile="PRESENCE_KIOSK"], [data-pulse-launcher="1"]').forEach(function (el) {
        if (el.style.display === 'none') el.style.display = '';
      });
    }
  }

  // 2. Franchise!R79: Hydrate 812-City All-India Datalist / Dropdown on New Franchise B2B Lead Inputs
  let cachedCities812 = null;
  function bindAllIndia812CitiesDropdownV1048() {
    const cityInputs = document.querySelectorAll('input[name="city"], input[id*="franCity"], input[placeholder*="City" i]');
    if (!cityInputs.length) return;
    if (!document.getElementById('smyk1048AllIndiaCities812List')) {
      const dl = document.createElement('datalist');
      dl.id = 'smyk1048AllIndiaCities812List';
      document.body.appendChild(dl);
      fetch('/api/v1010/franchise/all-india-cities')
        .then(function (r) { return r.json(); })
        .then(function (d) {
          cachedCities812 = (d && (d.cities || d.items)) || [];
          dl.innerHTML = cachedCities812.map(function (c) {
            const label = typeof c === 'string' ? c : (c.city ? (c.city + (c.state ? ' (' + c.state + ')' : '')) : '');
            const val = typeof c === 'string' ? c : (c.city || label);
            return '<option value="' + esc(val) + '">' + esc(label) + '</option>';
          }).join('');
        }).catch(function () {});
    }
    cityInputs.forEach(function (inp) {
      if (!inp.getAttribute('list')) inp.setAttribute('list', 'smyk1048AllIndiaCities812List');
    });
  }

  // 3. Modal Launcher Helper
  function openModalV1048(title, innerHtml) {
    const old = document.getElementById('smyk1048ModalBackdrop');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'smyk1048ModalBackdrop';
    wrap.className = 'smyk1048-modal-backdrop';
    wrap.innerHTML =
      '<div class="smyk1048-modal-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:14px;">' +
          '<div style="font-size:16px;font-weight:900;">' + esc(title) + '</div>' +
          '<button type="button" onclick="document.getElementById(\'smyk1048ModalBackdrop\').remove()" style="border:1px solid #cbd5e1;background:transparent;border-radius:8px;padding:5px 11px;font-weight:800;cursor:pointer;">Close &times;</button>' +
        '</div>' +
        '<div id="smyk1048ModalBody">' + innerHtml + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
  }

  // v12.1.27: Samyak-Pulse enabled for Rakesh Kumar Bairwa (rklodi95@gmail.com / hr@samyakinfotech.com, SMYK00288),
  // HR, Sub-Admin, CMD, and all eligible Internal Staff roles (non-Partner).
  window.isSamyakPulseAuthorizedUiV1057 = function (optViewer) {
    try {
      const b = (window.STATE && window.STATE.bootstrap) || window.__SAMYAK_BOOT_V700__ || window.BOOT_DATA || {};
      const v = (optViewer && typeof optViewer === 'object') ? optViewer : ((b && b.viewer) || {});
      const em = String((v && v.email) || getActiveViewerEmail() || '').trim().toLowerCase();
      if (!em || v.isPartner) return false;
      if (v.isEffectiveCmd || v.isCmd || v.isSubAdmin || v.isHiringTeam || v.isHr) return true;
      if (['mmittal2000@gmail.com', 'm.mittal2000@gmail.com', 'manish.mittal@samyakinfotech.com', 'rklodi95@gmail.com', 'hr@samyakinfotech.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'].includes(em)) {
        return true;
      }
      const rLow = String((v && v.role) || getActiveViewerRole() || '').toLowerCase();
      if (!rLow || /\b(hr|human[\s_-]*resource|hiring|sub[\s_-]*admin|superadmin|cmd|admin|accounts|audit|manager|head|counselor|counsellor|faculty|trainer|staff|coordinator|executive|operations|franchise[\s_-]*team)\b/.test(rLow)) {
        return true;
      }
      return false;
    } catch (_e) {
      return false;
    }
  };

  window.isSamyakPulseHrAdminUiV12127 = function (optViewer) {
    try {
      const b = (window.STATE && window.STATE.bootstrap) || window.__SAMYAK_BOOT_V700__ || window.BOOT_DATA || {};
      const v = (optViewer && typeof optViewer === 'object') ? optViewer : ((b && b.viewer) || {});
      const em = String((v && v.email) || getActiveViewerEmail() || '').trim().toLowerCase();
      if (!em || v.isPartner) return false;
      if (['mmittal2000@gmail.com', 'm.mittal2000@gmail.com', 'manish.mittal@samyakinfotech.com', 'rklodi95@gmail.com', 'hr@samyakinfotech.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'].includes(em)) return true;
      const rLow = String((v && v.role) || getActiveViewerRole() || '').toLowerCase();
      return Boolean(v.isEffectiveCmd || v.isCmd || v.isSubAdmin || v.isHr || /\b(hr|human[\s_-]*resource|sub[\s_-]*admin|superadmin|cmd)\b/.test(rLow));
    } catch (_e) { return false; }
  };

  // 4. Samyak Pulse Selfie + GPS Geofencing + Monthly Calendar + Shift Modal + Direct ?form=punch / ?form=kiosk / ?form=punch_admin Launchers (v12.1.27)
  window.openSamyakPulseAttendanceV1048 = function () {
    if (!window.isSamyakPulseAuthorizedUiV1057()) {
      alert('Samyak-Pulse is available to eligible Samyak HR & Internal Staff.');
      return;
    }
    const em = getActiveViewerEmail();
    const isHrAdmin = window.isSamyakPulseHrAdminUiV12127();
    const launcherStrip =
      '<div data-pulse-launcher="1" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;padding:10px 12px;border-radius:12px;background:#f0fdf4;border:1px solid #bbf7d0;">' +
        '<a href="/?form=punch" target="_blank" rel="noopener" class="smyk1048-pill-btn primary" style="text-decoration:none;">📍 Staff Daily Punch (?form=punch)</a>' +
        '<a href="/?form=kiosk" target="_blank" rel="noopener" class="smyk1048-pill-btn" style="text-decoration:none;">🖥️ Branch Reception Kiosk (?form=kiosk)</a>' +
        (isHrAdmin ? '<a href="/?form=punch_admin" target="_blank" rel="noopener" class="smyk1048-pill-btn" style="text-decoration:none;background:#4338ca;color:#fff;border-color:#4338ca;">🛡️ HR Pulse Admin Desk (?form=punch_admin)</a>' : '') +
        '<a href="/api/v12116/role-guide-pdf?email=' + encodeURIComponent(em) + '" target="_blank" rel="noopener" class="smyk1048-pill-btn" style="text-decoration:none;">📄 Role PDF + Pulse How-To</a>' +
      '</div>' +
      '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;margin-bottom:12px;font-size:12px;color:#334155;line-height:1.45;">' +
        '<div style="font-weight:900;color:#0f172a;margin-bottom:4px;">📘 Samyak Pulse — Quick How-To Guide (Rakesh / HR &amp; Staff)</div>' +
        '<div><strong>1. Staff Daily Punch (/?form=punch):</strong> Mobile/Desktop 1-tap Selfie + GPS Punch-In/Out — <strong>Branch Wi-Fi is NOT mandatory</strong> (works on 4G/5G mobile data).</div>' +
        '<div><strong>2. Branch Reception Kiosk (/?form=kiosk):</strong> Shared desk kiosk using Employee Code (e.g. SMYK00288) or last-4 mobile passcode.</div>' +
        '<div><strong>3. HR Pulse Admin Desk (/?form=punch_admin):</strong> Live daily branch attendance summary, 1-click Missing-Out Regularization approval, and manual payroll sync trigger to Dec-26 Payroll.</div>' +
        '<div><strong>4. Multi-Branch Slots &amp; Troubleshooting:</strong> Visiting faculty/multi-branch staff punch per slot; if GPS drifts, refresh location outside elevator/basement or use Kiosk fallback.</div>' +
      '</div>';
    openModalV1048('Samyak Pulse HRMS — Attendance, Kiosk & HR Admin Cockpit', '<div id="smyk12127PulseModalHost">' + launcherStrip + '<div>Loading full Samyak Pulse HRMS Cockpit...</div></div>');
    if (typeof window.loadPulseHrmsModuleV12127 === 'function') {
      window.loadPulseHrmsModuleV12127().then(function () {
        if (typeof window.mountSamyakPulseCockpitV12127 === 'function') {
          window.mountSamyakPulseCockpitV12127('smyk12127PulseModalHost', { initialTab: isHrAdmin ? 'dashboard' : 'punch' });
        }
      });
      return;
    }
    fetch('/api/v1048/pulse/my-attendance?email=' + encodeURIComponent(em))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        const body = document.getElementById('smyk1048ModalBody');
        if (!body) return;
        if (!d || !d.ok) {
          body.innerHTML = launcherStrip + '<div style="color:#dc2626;font-weight:700;">' + esc((d && d.error) || 'Unable to load Pulse attendance.') + '</div>';
          return;
        }
        const sh = d.assignedShift || {};
        const calHtml = (d.calendarDays || []).map(function (c) {
          const cls = c.status === 'Present' ? 'st-present' : (c.status === 'Missing Punch' ? 'st-missing' : 'st-off');
          return '<div class="smyk1048-cal-day ' + cls + '" title="' + esc(c.dateYmd + ' • ' + c.status + ' (' + c.totalWorkingHours + 'h)') + '">' +
            '<div style="font-weight:900;">' + esc(c.dateYmd.slice(-2)) + '</div>' +
            '<div style="font-size:10px;">' + esc(c.status) + '</div>' +
          '</div>';
        }).join('');
        body.innerHTML =
          launcherStrip +
          '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;background:#eff6ff;border:1px solid #bfdbfe;padding:10px 14px;border-radius:12px;margin-bottom:12px;color:#1e3a8a;font-size:12.5px;">' +
            '<div><strong>Assigned Shift:</strong> ' + esc(sh.shiftName || '09:30 – 18:30') + ' (Break: ' + esc(sh.breakDurationMins || 45) + ' mins)</div>' +
            '<div><strong>Verification:</strong> Live Selfie + Branch GPS (Branch Wi-Fi NOT mandatory)</div>' +
          '</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px;">' +
            '<input type="file" id="smyk1048SelfieIn" accept="image/*" capture="user" style="max-width:260px;font-size:12px;">' +
            '<button type="button" class="smyk1048-pill-btn primary" onclick="window.submitPulsePunchV1048(\'PUNCH_IN\')">&#128248; Selfie Punch In</button>' +
            '<button type="button" class="smyk1048-pill-btn" onclick="window.submitPulsePunchV1048(\'PUNCH_OUT\')">&#128248; Selfie Punch Out</button>' +
          '</div>' +
          '<div id="smyk1048PunchMsg" style="margin-bottom:10px;font-size:13px;font-weight:800;"></div>' +
          '<div style="font-size:13px;font-weight:900;">Attendance Calendar (' + esc(d.month) + ')</div>' +
          '<div class="smyk1048-cal-grid">' + calHtml + '</div>';
      });
  };

  window.submitPulsePunchV1048 = function (punchType) {
    const fileIn = document.getElementById('smyk1048SelfieIn');
    const msgEl = document.getElementById('smyk1048PunchMsg');
    const f = fileIn && fileIn.files && fileIn.files[0];
    if (!f) {
      if (msgEl) msgEl.innerHTML = '<span style="color:#dc2626;">Please capture/select your live selfie before punching.</span>';
      return;
    }
    const reader = new FileReader();
    reader.onload = function (ev) {
      const selfieDataUrl = String(ev.target.result || '');
      if (!navigator.geolocation) {
        if (msgEl) msgEl.innerHTML = '<span style="color:#dc2626;">GPS location permission is required for branch geofencing.</span>';
        return;
      }
      navigator.geolocation.getCurrentPosition(function (pos) {
        fetch('/api/v1048/pulse/punch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: getActiveViewerEmail(),
            punchType: punchType,
            selfieDataUrl: selfieDataUrl,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          })
        }).then(function (r) { return r.json(); }).then(function (res) {
          if (!res || !res.ok) {
            if (msgEl) msgEl.innerHTML = '<span style="color:#dc2626;">' + esc((res && res.error) || 'Punch failed.') + '</span>';
            return;
          }
          alert(res.confirmationPopupMessage);
          window.openSamyakPulseAttendanceV1048();
        });
      }, function () {
        if (msgEl) msgEl.innerHTML = '<span style="color:#dc2626;">Unable to read GPS location. Enable location access and retry.</span>';
      });
    };
    reader.readAsDataURL(f);
  };

  // 5. Audit Team Daily Dashboard & Form Modal (Students!R106)
  window.openAuditTeamDailyDashboardV1048 = function () {
    const em = getActiveViewerEmail();
    openModalV1048('Daily Audit Team Cockpit — Work Log, Health Check & Next Steps', '<div>Loading Audit Team Dashboard...</div>');
    fetch('/api/v1048/audit-team/dashboard?email=' + encodeURIComponent(em))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        const body = document.getElementById('smyk1048ModalBody');
        if (!body) return;
        if (!d || !d.ok) {
          body.innerHTML = '<div style="color:#dc2626;font-weight:700;">' + esc((d && d.error) || 'Restricted.') + '</div>';
          return;
        }
        const rosterHtml = (d.rosterStatus || []).map(function (r) {
          return '<span style="display:inline-block;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;margin:2px;background:' + (r.submittedToday ? '#dcfce7;color:#166534;' : '#fef3c7;color:#92400e;') + '">' +
            esc(r.name) + ': ' + (r.submittedToday ? 'Submitted Today' : 'Pending Today') +
          '</span>';
        }).join('');
        body.innerHTML =
          '<div style="margin-bottom:10px;">' + rosterHtml + '</div>' +
          '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:12px;margin-bottom:14px;">' +
            '<div style="font-weight:900;font-size:13.5px;margin-bottom:8px;">Submit Today\'s Mandatory Audit Work, Health Check &amp; Next Steps (' + esc(d.todayYmd) + ')</div>' +
            '<textarea id="smyk1048AudWorked" rows="2" placeholder="How &amp; what you audited today (branches, receipts, calls, 57-point checklist findings)..." style="width:100%;padding:8px;border-radius:8px;border:1px solid #cbd5e1;margin-bottom:8px;"></textarea>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
              '<input type="number" id="smyk1048AudRcpts" placeholder="Receipts Verified" value="25" style="padding:7px;border-radius:8px;border:1px solid #cbd5e1;width:150px;">' +
              '<input type="number" id="smyk1048AudFlags" placeholder="Issues Flagged" value="0" style="padding:7px;border-radius:8px;border:1px solid #cbd5e1;width:140px;">' +
              '<input type="number" id="smyk1048AudScore" placeholder="Health Score %" value="94" style="padding:7px;border-radius:8px;border:1px solid #cbd5e1;width:140px;">' +
            '</div>' +
            '<textarea id="smyk1048AudNext" rows="2" placeholder="Actionable Next Steps &amp; owner assignments..." style="width:100%;padding:8px;border-radius:8px;border:1px solid #cbd5e1;margin-bottom:8px;"></textarea>' +
            '<button type="button" class="smyk1048-pill-btn primary" onclick="window.submitAuditDailyReportV1048()">Submit Daily Audit Report</button>' +
          '</div>' +
          '<div style="font-weight:900;font-size:13px;margin-bottom:6px;">Recent Audit Team Daily Submissions</div>' +
          (d.recentReports || []).map(function (rep) {
            return '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:9px 12px;margin-bottom:6px;font-size:12.5px;">' +
              '<strong>' + esc(rep.dateYmd) + ' &bull; ' + esc(rep.auditorName) + '</strong> — Health: <strong>' + esc(rep.healthCheckScorePct) + '%</strong> (Receipts: ' + esc(rep.receiptsVerifiedCount) + ', Flagged: ' + esc(rep.discrepanciesFlaggedCount) + ')<br>' +
              '<em>Worked:</em> ' + esc(rep.howAndWhatWorked) + '<br><em>Next Steps:</em> ' + esc(rep.nextSteps) +
            '</div>';
          }).join('');
      });
  };

  window.submitAuditDailyReportV1048 = function () {
    const worked = (document.getElementById('smyk1048AudWorked') || {}).value || '';
    const nextS = (document.getElementById('smyk1048AudNext') || {}).value || '';
    const rcpts = (document.getElementById('smyk1048AudRcpts') || {}).value || '0';
    const flags = (document.getElementById('smyk1048AudFlags') || {}).value || '0';
    const score = (document.getElementById('smyk1048AudScore') || {}).value || '92';
    fetch('/api/v1048/audit-team/daily-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: getActiveViewerEmail(),
        howAndWhatWorked: worked,
        nextSteps: nextS,
        receiptsVerifiedCount: rcpts,
        discrepanciesFlaggedCount: flags,
        healthCheckScorePct: score
      })
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) { alert((res && res.error) || 'Please fill both mandatory fields.'); return; }
      window.openAuditTeamDailyDashboardV1048();
    });
  };

  // 6. Share External Student CCF Link Helper (Students!R102 & R103)
  window.copyExternalStudentCcfLinkV1048 = function (eid) {
    const url = window.location.origin + '/ccf' + (eid ? ('?eid=' + encodeURIComponent(eid)) : '');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        alert('Copied External Student CCF Link (for student direct fill): ' + url);
      });
    } else {
      prompt('Copy External Student CCF Link:', url);
    }
  };

  // WISH-903263 & WISH-990220 (Krishnna Singh): Hide retired 'Online @ 9772271081' & 'Online @ 7413895777' from live UI <select> dropdowns so counselors pick official 'PayTM QR Code'!
  function cleanRetiredOnlineAtDropdownOptionsV1048() {
    document.querySelectorAll('select').forEach(function (sel) {
      let hasPaytmQr = false;
      Array.from(sel.options || []).forEach(function (opt) {
        if (/^paytm\s*qr\s*code$/i.test(String(opt.value || opt.text || '').trim())) hasPaytmQr = true;
      });
      if (!hasPaytmQr) return;
      Array.from(sel.options || []).forEach(function (opt) {
        const v = String(opt.value || opt.text || '').trim();
        if (/^online\s*@\s*(9772271081|7413895777)$/i.test(v)) {
          if (sel.value === opt.value) sel.value = 'PayTM QR Code';
          opt.remove();
        }
      });
    });
  }

  function runHygieneV1048() {
    if (typeof document !== 'undefined' && document.hidden) return;
    enforceRightDockPeekAndRoleHygieneV1048();
    bindAllIndia812CitiesDropdownV1048();
    cleanRetiredOnlineAtDropdownOptionsV1048();
  }

  function bootV1048() {
    runHygieneV1048();
    window.addEventListener('samyak:stage-rendered', function () { setTimeout(runHygieneV1048, 80); });
    setInterval(runHygieneV1048, 8000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV1048);
  } else {
    bootV1048();
  }
})();
