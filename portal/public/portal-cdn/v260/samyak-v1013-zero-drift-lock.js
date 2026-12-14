(function () {
  'use strict';
  if (window.__SAMYAK_V1013_ZERO_DRIFT_LOCK_LOADED__) return;
  window.__SAMYAK_V1013_ZERO_DRIFT_LOCK_LOADED__ = true;
  window.__SAMYAK_KEEP_LEAD_PINNED_ON_COMMENT_V1030__ = true;

  window.smyk1013SwitchTransportMode = async function (mode) {
    try {
      var em = (window.CURRENT_USER_EMAIL || localStorage.getItem('samyak_user_email') || '').trim();
      var r = await fetch('/api/v1030/transport/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: em, realEmail: em, mode: mode })
      });
      var j = await r.json();
      if (j && j.ok) window.smyk1013OpenZeroDriftWatchdogModal();
      else alert((j && j.error) || 'Could not switch transport mode.');
    } catch (e) {
      alert('Transport switch error: ' + e.message);
    }
  };

  window.smyk1031Run10NovArchivePass = async function (previewOnly) {
    try {
      var em = (window.CURRENT_USER_EMAIL || localStorage.getItem('samyak_user_email') || '').trim();
      var r = await fetch('/api/v1032/fees-archive-10nov/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: em, realEmail: em, previewOnly: Boolean(previewOnly), tabFilter: 'ALL', maxRowsPerPass: 7500 })
      });
      var j = await r.json();
      if (j && j.ok) window.smyk1013OpenZeroDriftWatchdogModal();
      else alert((j && j.error) || 'Fees archive request blocked.');
    } catch (e) {
      alert('Fees archive split error: ' + e.message);
    }
  };

  window.smyk1032RunAdmissionsZeroDueArchivePass = async function (previewOnly) {
    try {
      var em = (window.CURRENT_USER_EMAIL || localStorage.getItem('samyak_user_email') || '').trim();
      var r = await fetch('/api/v1032/admissions-archive-10nov/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: em, realEmail: em, previewOnly: Boolean(previewOnly), tabFilter: 'ALL', maxRowsPerPass: 5000 })
      });
      var j = await r.json();
      if (j && j.ok) window.smyk1013OpenZeroDriftWatchdogModal();
      else alert((j && j.error) || 'Admissions archive request blocked.');
    } catch (e) {
      alert('Admissions archive split error: ' + e.message);
    }
  };

  window.smyk1032RunHisabBaseline = async function (previewOnly) {
    try {
      if (!previewOnly && !confirm('Freeze current Hisab Kitab into locked archive & reset active custodian tabs to verified ₹3,16,549.50 opening credits?')) return;
      var em = (window.CURRENT_USER_EMAIL || localStorage.getItem('samyak_user_email') || '').trim();
      var r = await fetch('/api/v1032/hisab-baseline/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: em, realEmail: em, previewOnly: Boolean(previewOnly) })
      });
      var j = await r.json();
      if (j && j.ok) window.smyk1013OpenZeroDriftWatchdogModal();
      else alert((j && j.error) || 'Hisab baseline request blocked.');
    } catch (e) {
      alert('Hisab baseline error: ' + e.message);
    }
  };

  window.smyk1013OpenZeroDriftWatchdogModal = async function () {
    var em = (window.CURRENT_USER_EMAIL || localStorage.getItem('samyak_user_email') || '').trim();
    var existing = document.getElementById('smyk1013WatchdogModal');
    if (existing) existing.remove();
    var wrap = document.createElement('div');
    wrap.id = 'smyk1013WatchdogModal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:119500;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:740px;width:100%;max-height:88vh;overflow-y:auto;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.24);font-family:system-ui,-apple-system,sans-serif;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
      '<h3 style="margin:0;font-size:17px;color:#0f172a;">🛡️ ₹0 Drift Lock & 3-Workbook Smart Slimming (v10.4.1 · GAS v32.2)</h3>' +
      '<button onclick="document.getElementById(\'smyk1013WatchdogModal\').remove()" style="border:none;background:#f1f5f9;border-radius:8px;padding:6px 10px;cursor:pointer;">✕</button></div>' +
      '<div id="smyk1013WatchdogBody" style="font-size:13.5px;color:#334155;line-height:1.55;">Checking live Portal <-> Google Sheets Rupee parity...</div></div>';
    document.body.appendChild(wrap);
    try {
      var res = await fetch('/api/v1013/rupee-parity/watchdog?email=' + encodeURIComponent(em));
      var d = await res.json();
      var trRes = await fetch('/api/v1030/transport/status?email=' + encodeURIComponent(em));
      var tr = trRes.ok ? await trRes.json() : null;
      var curMode = (tr && tr.transport && tr.transport.configuredMode) || 'GAS_V318_LOCKED';
      var slim = (tr && tr.threeSheetSlimming) || {};
      var feesUrl = (slim.feesReceivedPre10NovArchive && slim.feesReceivedPre10NovArchive.archiveSpreadsheetUrl) || '';
      var admUrl = (slim.admissionsZeroDuePre10NovArchive && slim.admissionsZeroDuePre10NovArchive.archiveSpreadsheetUrl) || '';
      var hkUrl = (slim.hisabKitabOpeningCreditBaseline && slim.hisabKitabOpeningCreditBaseline.frozenArchiveSpreadsheetUrl) || '';
      var bodyEl = document.getElementById('smyk1013WatchdogBody');
      if (!bodyEl) return;
      if (!d || !d.ok) {
        bodyEl.innerHTML = '<div style="color:#dc2626;">' + ((d && d.error) || 'Access restricted.') + '</div>';
        return;
      }
      bodyEl.innerHTML =
        '<div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:12px;margin-bottom:12px;color:#065f46;font-weight:600;">' +
        '✓ Verdict: ' + d.parityVerdict + ' · Variance: ₹' + d.rupeeVarianceRs + ' · Active Window: >= 11-Nov-2026 + Open Dues · Centers: ' + d.hisab34CentersMatched + '/34</div>' +
        '<div style="margin-bottom:12px;"><strong>2-Person Sheet Lock:</strong> ' + (d.lockedTabs || []).join(', ') + ' + All Archive Workbooks locked strictly to CMD + Shankar (0 external sharing).</div>' +
        (tr && tr.ok ? (
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:10px;">' +
          '<div style="font-weight:600;margin-bottom:6px;">1️⃣ Fees Received Form (NEW / DUE / Exp <= 10-Nov-2026 Settled Archive)</div>' +
          (feesUrl ? '<div style="margin-bottom:6px;"><a href="' + feesUrl + '" target="_blank" style="color:#2563eb;font-weight:600;">Open Fees Archive Sheet ↗</a></div>' : '') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button onclick="window.smyk1031Run10NovArchivePass(true)" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-size:12.5px;">Preview Fees <=10-Nov</button>' +
          '<button onclick="window.smyk1031Run10NovArchivePass(false)" style="padding:6px 10px;border-radius:8px;border:none;background:#2563eb;color:#fff;cursor:pointer;font-size:12.5px;">Archive Fees Batch Now</button>' +
          '</div></div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:10px;">' +
          '<div style="font-weight:600;margin-bottom:6px;">2️⃣ Admissions-2026 (DOJ <= 10-Nov-2026 & Due == ₹0 Archive · Keeps All Due > ₹0 Live)</div>' +
          (admUrl ? '<div style="margin-bottom:6px;"><a href="' + admUrl + '" target="_blank" style="color:#2563eb;font-weight:600;">Open Admissions Zero-Due Archive Sheet ↗</a></div>' : '') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button onclick="window.smyk1032RunAdmissionsZeroDueArchivePass(true)" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-size:12.5px;">Preview Zero-Due <=10-Nov</button>' +
          '<button onclick="window.smyk1032RunAdmissionsZeroDueArchivePass(false)" style="padding:6px 10px;border-radius:8px;border:none;background:#0f766e;color:#fff;cursor:pointer;font-size:12.5px;">Archive Zero-Due Admissions Batch</button>' +
          '</div></div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;margin-bottom:10px;">' +
          '<div style="font-weight:600;margin-bottom:6px;">3️⃣ Hisab Kitab (Freeze Historical Sheet + Start Clean ₹3,16,549.50 Opening Credits)</div>' +
          (hkUrl ? '<div style="margin-bottom:6px;"><a href="' + hkUrl + '" target="_blank" style="color:#2563eb;font-weight:600;">Open Frozen Hisab Kitab Archive ↗</a></div>' : '') +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button onclick="window.smyk1032RunHisabBaseline(true)" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-size:12.5px;">Preview 10-Custodian Baseline</button>' +
          '<button onclick="window.smyk1032RunHisabBaseline(false)" style="padding:6px 10px;border-radius:8px;border:none;background:#7c3aed;color:#fff;cursor:pointer;font-size:12.5px;">Freeze & Baseline Hisab Kitab</button>' +
          '</div></div>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px;">' +
          '<div style="font-weight:600;margin-bottom:8px;">🔀 Active Sync Transport: <code>' + curMode + '</code> (Auto-Fallback to GAS Armed ✓)</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button onclick="window.smyk1013SwitchTransportMode(\'GAS_V318_LOCKED\')" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:' + (curMode === 'GAS_V318_LOCKED' ? '#0f172a;color:#fff' : '#fff;color:#0f172a') + ';cursor:pointer;font-size:12.5px;">GAS v32.2 Locked (Default)</button>' +
          '<button onclick="window.smyk1013SwitchTransportMode(\'SHADOW_DUAL_COMPARE\')" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:' + (curMode === 'SHADOW_DUAL_COMPARE' ? '#0f172a;color:#fff' : '#fff;color:#0f172a') + ';cursor:pointer;font-size:12.5px;">Shadow Dual-Compare</button>' +
          '<button onclick="window.smyk1013SwitchTransportMode(\'DIRECT_SHEETS_V4_PRIMARY\')" style="padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:' + (curMode === 'DIRECT_SHEETS_V4_PRIMARY' ? '#0f172a;color:#fff' : '#fff;color:#0f172a') + ';cursor:pointer;font-size:12.5px;">Direct Sheets v4 (Auto-Fallback)</button>' +
          '</div></div>'
        ) : '');
    } catch (err) {
      var bEl = document.getElementById('smyk1013WatchdogBody');
      if (bEl) bEl.textContent = 'Error loading watchdog: ' + err.message;
    }
  };

  // --- v10.4.1 Saturday Stable Top Bar, Zero Vibration, Zero Overlap & Scroll-Position Lock ---
  (function injectV1040StableUxCssAndHooks() {
    if (document.getElementById('smyk1040StableSaturdayUxCss')) return;
    var st = document.createElement('style');
    st.id = 'smyk1040StableSaturdayUxCss';
    st.textContent =
      '.top-bar a, .top-bar button, #smyk510AppleDockWrap button, #smyk510AppleDockWrap .dock-item, .nav-tab, .sub-tab {' +
      '  transform: none !important; animation: none !important; transition: background-color 0.14s ease, color 0.14s ease !important;' +
      '}' +
      '.top-bar { z-index: 9900 !important; backdrop-filter: blur(12px); }' +
      '.smyk-floating-promo-banner, .smyk-redundant-layer { display: none !important; }';
    (document.head || document.documentElement).appendChild(st);

    // Preserve scrollY when clicking in-page status/filter pills (WISH-498046)
    document.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-filter],[data-pill],[data-status-filter],.filter-pill,.status-pill') : null;
      if (!el) return;
      var sy = window.scrollY;
      setTimeout(function () { if (Math.abs(window.scrollY - sy) > 140 && sy > 80) window.scrollTo(0, sy); }, 35);
    }, true);

    // Auto-close Report Issue / Wish modal right after successful submit (WISH-462446)
    var origFetch = window.fetch;
    if (typeof origFetch === 'function' && !window.__SMYK_V1040_WISH_AUTOCLOSE__) {
      window.__SMYK_V1040_WISH_AUTOCLOSE__ = true;
      window.fetch = async function () {
        var res = await origFetch.apply(this, arguments);
        try {
          var u = String(arguments[0] || '');
          var opts = arguments[1] || {};
          if (u.indexOf('/api/v71/portal-wishes') !== -1 && String(opts.method || 'GET').toUpperCase() === 'POST' && res.ok) {
            setTimeout(function () {
              var modals = document.querySelectorAll('[id*="WishModal"],[id*="wishModal"],[id*="IssueModal"],.smyk-wish-modal');
              for (var i = 0; i < modals.length; i++) {
                modals[i].style.display = 'none';
                if (modals[i].parentNode && modals[i].id && modals[i].id.indexOf('Overlay') !== -1) modals[i].remove();
              }
            }, 650);
          }
        } catch (_ew) {}
        return res;
      };
    }
  })();

  window.smyk1040OpenSamyakAndMmVaultModal = async function (defaultScope) {
    var em = (window.CURRENT_USER_EMAIL || localStorage.getItem('samyak_user_email') || '').trim();
    var ex = document.getElementById('smyk1040VaultModal');
    if (ex) ex.remove();
    var wrap = document.createElement('div');
    wrap.id = 'smyk1040VaultModal';
    wrap.style.cssText = 'position:fixed;inset:0;z-index:119600;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:16px;';
    wrap.innerHTML = '<div style="background:#fff;border-radius:16px;max-width:820px;width:100%;max-height:88vh;overflow-y:auto;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,0.26);font-family:system-ui,-apple-system,sans-serif;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
      '<h3 style="margin:0;font-size:17px;color:#0f172a;">🏢 SAMYAK Corporate & 👑 MM Personal Docs, 3-Yr ITR & Executive Overview</h3>' +
      '<button onclick="document.getElementById(\'smyk1040VaultModal\').remove()" style="border:none;background:#f1f5f9;border-radius:8px;padding:6px 10px;cursor:pointer;">✕</button></div>' +
      '<div id="smyk1040VaultBody" style="font-size:13.5px;color:#334155;">Loading CMD Dual Vaults & Live Figures...</div></div>';
    document.body.appendChild(wrap);
    try {
      var r = await fetch('/api/v1040/cmd/mm-and-samyak-vaults?email=' + encodeURIComponent(em));
      var d = await r.json();
      var bEl = document.getElementById('smyk1040VaultBody');
      if (!bEl) return;
      if (!d || !d.ok) { bEl.innerHTML = '<div style="color:#dc2626;">' + ((d && d.error) || 'CMD Only') + '</div>'; return; }
      var fig = (d.samyakCorporatePage && d.samyakCorporatePage.figuresThatMatter) || {};
      bEl.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;margin-bottom:14px;">' +
        '<div style="background:#f0fdf4;border:1px solid #bbf7d0;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:#166534;">Custodian Hisab Cash</div><div style="font-size:17px;font-weight:700;color:#14532d;">₹' + fig.hisabKitabVerifiedCustodianCashRs + '</div></div>' +
        '<div style="background:#eff6ff;border:1px solid #bfdbfe;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:#1e40af;">Franchise Net Surplus</div><div style="font-size:17px;font-weight:700;color:#1e3a8a;">₹' + fig.netMonthlyFranchiseSurplusRs + '/mo</div></div>' +
        '<div style="background:#fefce8;border:1px solid #fef08a;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:#854d0e;">Active Students</div><div style="font-size:17px;font-weight:700;color:#713f12;">' + fig.activeEnrolledStudents + '</div></div>' +
        '<div style="background:#ecfdf5;border:1px solid #a7f3d0;padding:10px;border-radius:10px;"><div style="font-size:11.5px;color:#065f46;">Portal-Sheet Drift</div><div style="font-size:17px;font-weight:700;color:#064e3b;">₹' + fig.sheetsPortalRupeeVarianceRs + ' (34/34)</div></div></div>' +
        '<div style="font-weight:700;margin-bottom:6px;">🏢 SAMYAK Corporate Statutory, GST & 3-Year Audited ITR Vault</div>' +
        '<ul style="margin:0 0 12px 18px;padding:0;">' + (d.samyakCorporatePage.documents || []).map(function(x){ return '<li><strong>' + x.title + '</strong> (' + x.status + ')</li>'; }).join('') + '</ul>' +
        '<div style="font-weight:700;margin-bottom:6px;">👑 MM Personal Car Docs, Bank/Loan KYC & 3-Year ITR Vault (Tally-Isolated)</div>' +
        '<ul style="margin:0 0 8px 18px;padding:0;">' + (d.mmPersonalPage.documents || []).map(function(x){ return '<li><strong>' + x.title + '</strong> (' + x.status + ')</li>'; }).join('') + '</ul>';
    } catch (e) {
      var bEl2 = document.getElementById('smyk1040VaultBody');
      if (bEl2) bEl2.textContent = 'Error: ' + e.message;
    }
  };

})();

  // Auto-load Unified All-Branches Guided Help, Guided DM #1 Rank & Verified UX Bundle (keeps SSR <script src> <= 3)
  try {
    if (typeof document !== 'undefined' && document.head && !document.getElementById('smyk-v1042-guided-ux-js')) {
      var lk1042 = document.createElement('link');
      lk1042.rel = 'stylesheet';
      lk1042.href = '/portal-cdn/v260/samyak-v1040-verified-ux-access.css?v=1042';
      document.head.appendChild(lk1042);
      var sc1042 = document.createElement('script');
      sc1042.id = 'smyk-v1042-guided-ux-js';
      sc1042.defer = true;
      sc1042.src = '/portal-cdn/v260/samyak-v1040-verified-ux-access.js?v=12124';
      document.head.appendChild(sc1042);
    }
  } catch (_eLoad1042) {}
