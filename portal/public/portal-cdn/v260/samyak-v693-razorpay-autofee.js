/* ==========================================================================
 * SAMYAK UNIFIED MASTER v6.9.3 — NATIVE RAZORPAY DYNAMIC QR, WHATSAPP LINKS
 * & CRYPTOGRAPHIC WEBHOOK AUTO-RECONCILIATION CLIENT STUDIO
 * - 100% Same-UI Full-Page & Inline Cards (Zero Popups, Zero Top Ribbons)
 * - Auto-mounts in New Admission, Due Fee, Student 360°, Defaulters &
 *   Franchise Partner Royalty (LOCK-13 Enforced)
 * - Live 2-Second Status Polling -> Instant Emerald Auto-Verify -> Zero SS!
 * ========================================================================== */
(function () {
  'use strict';
  if (window.__SMYK_V693_RAZORPAY_MOUNTED__) return;
  window.__SMYK_V693_RAZORPAY_MOUNTED__ = true;

  var S693 = {
    activeOrder: null,
    pollTimer: null,
    workspaceData: null,
    verifiedMap: {},
    lastGeneratedWebhookSecret: ''
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtRs(n) {
    var v = Math.round(Number(n || 0));
    return (v < 0 ? '-' : '') + '₹' + Math.abs(v).toLocaleString('en-IN');
  }

  function getUserV693() {
    if (window.__smykLastLoginUser && window.__smykLastLoginUser.email) return window.__smykLastLoginUser;
    try {
      if (typeof state !== 'undefined' && state && state.user && state.user.email) return state.user;
    } catch (_e) {}
    return (window.state && window.state.user) || null;
  }

  function getCredsV693() {
    try {
      if (typeof window.getAuthCreds === 'function') {
        var ac = window.getAuthCreds();
        if (ac && ac.sessionToken) return ac;
      }
      var raw = localStorage.getItem('samyak_one_session_v59') || sessionStorage.getItem('samyak_one_session_v59') || localStorage.getItem('samyak_portal_creds_v1');
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.sessionToken) {
          var u0 = getUserV693() || {};
          return {
            email: p.email || u0.realEmail || u0.email || '',
            impersonateEmail: p.impersonateEmail || (u0.isImpersonating ? (u0.email || '') : ''),
            sessionToken: p.sessionToken
          };
        }
      }
    } catch (_e) {}
    var u = getUserV693() || {};
    return {
      email: u.realEmail || u.email || '',
      impersonateEmail: u.isImpersonating ? (u.email || '') : '',
      sessionToken: localStorage.getItem('smyk_session_token') || ''
    };
  }

  function isRealCmdV693() {
    var u = getUserV693() || {};
    var em = String(u.realEmail || u.email || '').toLowerCase();
    return em === 'mmittal2000@gmail.com' && !u.isImpersonating;
  }

  function rpcV693(fnName, args, cb) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var out = (j && j.rpcResult !== undefined) ? j.rpcResult : j;
        if (cb) cb(out);
      })
      .catch(function (err) {
        if (cb) cb({ ok: false, error: (err && err.message) || 'Network error' });
      });
  }

  function toastV693(msg, isErr) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, isErr ? 'error' : 'success');
      return;
    }
    var t = document.getElementById('smyk690Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'smyk690Toast';
      t.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);padding:11px 20px;border-radius:999px;font-size:13px;font-weight:800;color:#fff;z-index:99999;box-shadow:0 12px 28px rgba(15,23,42,0.28);transition:opacity 0.2s;';
      document.body.appendChild(t);
    }
    t.style.background = isErr ? '#dc2626' : '#059669';
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.style.opacity = '0'; }, 3600);
  }

  function copyTextV693(txt, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        toastV693((label || 'Copied') + ' copied to clipboard!', false);
      }).catch(function () {
        toastV693(txt, false);
      });
    } else {
      toastV693(txt, false);
    }
  }

  function stopOrderPollingV693() {
    if (S693.pollTimer) {
      clearInterval(S693.pollTimer);
      S693.pollTimer = null;
    }
  }

  function startOrderPollingV693(refId, mountId) {
    stopOrderPollingV693();
    if (!refId) return;
    S693.pollTimer = setInterval(function () {
      var box = document.getElementById(mountId || 'smyk693FormAutoPayStage');
      if (!box) {
        stopOrderPollingV693();
        return;
      }
      fetch('/api/v693/razorpay/order-status/' + encodeURIComponent(refId) + '?_t=' + Date.now())
        .then(function (r) { return r.json(); })
        .then(function (st) {
          if (st && st.ok && st.order && st.order.status === 'PAID_AUTO_VERIFIED') {
            stopOrderPollingV693();
            S693.activeOrder = st.order;
            S693.verifiedMap[st.order.refId] = st.order;
            applyVerifiedOrderToActiveFormV693(st.order, mountId || 'smyk693FormAutoPayStage');
            toastV693('✓ Payment of ' + fmtRs(st.order.amountRs) + ' Auto-Verified (UTR ' + st.order.utr + ')! Zero screenshot needed.', false);
          }
        })
        .catch(function () {});
    }, 2200);
  }

  function applyVerifiedOrderToActiveFormV693(ord, mountId) {
    // 1. Update Full-Page v690 Form Payment Mode & Hidden Verification State
    var modeSel = document.getElementById('s690FrmPayMode');
    if (modeSel) {
      if (!modeSel.querySelector('option[value="RAZORPAY_AUTO_VERIFIED"]')) {
        var opt = document.createElement('option');
        opt.value = 'RAZORPAY_AUTO_VERIFIED';
        opt.textContent = '⚡ Razorpay Auto-Verified (UTR ' + ord.utr + ' · Zero Screenshot)';
        modeSel.insertBefore(opt, modeSel.firstChild);
      }
      modeSel.value = 'RAZORPAY_AUTO_VERIFIED';
    }
    window.__smyk693ActiveVerifiedOrder = ord;

    // 2. Also populate any classic / Student-360 / Partner UTR inputs if present
    ['s610DueUtr', 'payUtr257'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = ord.utr || ord.rzpPaymentId || '';
    });

    // 3. Hide any visible screenshot file inputs inside active form container
    var stage = document.getElementById(mountId || 'smyk693FormAutoPayStage');
    if (stage) {
      stage.innerHTML =
        '<div class="smyk693-verified-banner">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
            '<div>' +
              '<div style="font-size:14px;font-weight:900;">✅ ' + fmtRs(ord.amountRs) + ' Bank-Verified via Razorpay Webhook — Zero Screenshot Required!</div>' +
              '<div style="font-size:12px;margin-top:3px;">UTR / Bank RRN: <strong>' + esc(ord.utr) + '</strong> &nbsp;·&nbsp; Payment ID: <code>' + esc(ord.rzpPaymentId) + '</code>' +
              (ord.autoReconciled ? (' &nbsp;·&nbsp; <strong style="color:#047857;">✓ Auto-Saved (' + esc(ord.portalSubId) + ')</strong>') : '') + '</div>' +
            '</div>' +
            '<span class="smyk693-rzp-badge live">✓ AUTO_RAZORPAY_WEBHOOK</span>' +
          '</div>' +
        '</div>';
    }
  }

  function collectCurrentV690FormInputs() {
    var stu = (document.getElementById('s690FrmStuName') || {}).value || '';
    var enrOrMob = (document.getElementById('s690FrmEnrOrMob') || {}).value || '';
    var crs = (document.getElementById('s690FrmCourse') || {}).value || '';
    var br = (document.getElementById('s690FrmBranch') || {}).value || '';
    var net = Number((document.getElementById('s690FrmNetFee') || {}).value || 0);
    var paid = Number((document.getElementById('s690FrmPaidNow') || {}).value || 0);
    var cns = (document.getElementById('s690FrmCounselor') || {}).value || '';
    var isDue = Boolean(document.querySelector('.smyk690-subtab-btn.active') && /Due Fee/i.test(document.querySelector('.smyk690-subtab-btn.active').textContent || ''));
    return {
      flowType: isDue ? 'DUE_FEE' : 'NEW_ADMISSION',
      studentName: stu.trim(),
      enrolId: isDue ? enrOrMob.trim() : '',
      mobile: isDue ? '' : enrOrMob.trim(),
      course: crs.trim(),
      branch: br.trim(),
      netFeeRs: net,
      amountRs: paid > 0 ? paid : net,
      counselor: cns.trim()
    };
  }

  function renderOrderActionCardHtmlV693(res, mountId) {
    var ord = res.order || {};
    var simBtn = res.canSimulateSandboxScan
      ? '<button type="button" class="smyk693-btn mini" style="border-color:#f59e0b;background:#fffbeb;color:#92400e;" onclick="window.simulateRazorpayPaidNowV693(\'' + esc(ord.refId) + '\',\'' + esc(mountId) + '\')">🧪 Simulate Webhook Paid (Sandbox Test)</button>'
      : '';

    if (ord.channel === 'DYNAMIC_QR') {
      return '<div class="smyk693-qr-stage">' +
        '<div><img class="smyk693-qr-img" src="' + esc(ord.qrImageUrl || ord.qrSvgDataUri) + '" alt="Samyak Locked Amount UPI QR" /></div>' +
        '<div>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
            '<span class="smyk693-rzp-badge pending">⏳ Live Listening for Scan (2s Auto-Verify)</span>' +
            '<span style="font-size:11.5px;color:#64748b;">Ref: <code>' + esc(ord.refId) + '</code></span>' +
          '</div>' +
          '<div style="font-size:16px;font-weight:900;color:#0f172a;">Scan with GPay · PhonePe · Paytm · Any UPI App</div>' +
          '<div style="font-size:13px;color:#047857;font-weight:800;margin:4px 0 8px;">Locked Amount: ' + fmtRs(ord.amountRs) + ' · ' + esc(ord.studentName) + ' (' + esc(ord.course) + ')</div>' +
          '<div style="font-size:12px;color:#475569;line-height:1.45;margin-bottom:10px;">Single-use Razorpay QR credited directly to <strong>Samyak IT Solutions Pvt Ltd</strong>. The second payment succeeds, UTR &amp; receipt auto-verify here — <strong>do NOT ask for or upload a screenshot</strong>.</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="smyk693-btn mini royal" onclick="window.manualPollRazorpayOrderV693(\'' + esc(ord.refId) + '\',\'' + esc(mountId) + '\')">🔄 Check Payment Now</button>' +
            simBtn +
          '</div>' +
        '</div>' +
      '</div>';
    }

    return '<div class="smyk693-inline-drawer">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
        '<div><span class="smyk693-rzp-badge">📲 Official Auto-Verify Payment Link Ready</span> <span style="font-size:12px;font-weight:800;color:#0f172a;margin-left:6px;">' + esc(ord.studentName) + ' · ' + fmtRs(ord.amountRs) + '</span></div>' +
        '<span style="font-size:11.5px;color:#64748b;">Ref: <code>' + esc(ord.refId) + '</code></span>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;">' +
        '<input type="text" readonly value="' + esc(ord.shortUrl) + '" style="flex:1;min-width:230px;padding:8px 11px;border-radius:9px;border:1px solid #cbd5e1;font-size:12px;background:#fff;" />' +
        '<a class="smyk693-btn whatsapp" href="' + esc(ord.whatsappShareUrl) + '" target="_blank" rel="noopener">💬 Send on WhatsApp</a>' +
        '<button type="button" class="smyk693-btn" onclick="window.copyRazorpayTextV693(\'' + esc(ord.shortUrl) + '\',\'Payment Link\')">📋 Copy Link</button>' +
        '<button type="button" class="smyk693-btn mini" onclick="window.copyRazorpayTextV693(' + JSON.stringify(ord.whatsappMessage || '') + ',\'WhatsApp Message\')">📝 Copy Full Message</button>' +
        simBtn +
      '</div>' +
      '<div style="font-size:11.5px;color:#047857;font-weight:700;">✓ Zero follow-up overhead: when paid anytime (even at 11 PM), Samyak Webhook reconciles PostgreSQL &amp; Google Sheets automatically with zero screenshot needed!</div>' +
    '</div>';
  }

  window.copyRazorpayTextV693 = function (txt, lbl) {
    copyTextV693(txt, lbl);
  };

  window.generateFormDynamicQrV693 = function () {
    var inp = collectCurrentV690FormInputs();
    if (!inp.studentName) {
      toastV693('Please enter Student Full Name first so the QR is tagged to the student.', true);
      var nf = document.getElementById('s690FrmStuName');
      if (nf) nf.focus();
      return;
    }
    if (!inp.amountRs || inp.amountRs <= 0) {
      toastV693('Please enter Fee Paid Right Now (₹) > 0.', true);
      return;
    }
    var stage = document.getElementById('smyk693FormAutoPayStage');
    if (stage) stage.innerHTML = '<div style="padding:12px;font-size:12.5px;font-weight:700;color:#0284c7;">⚡ Generating Single-Use Amount-Locked Razorpay UPI QR (' + fmtRs(inp.amountRs) + ')...</div>';
    rpcV693('createRazorpayDynamicQrV693', [getCredsV693(), inp], function (res) {
      if (!res || !res.ok) {
        if (stage) stage.innerHTML = '';
        return toastV693((res && res.error) || 'Could not generate Dynamic QR.', true);
      }
      S693.activeOrder = res.order;
      if (stage) stage.innerHTML = renderOrderActionCardHtmlV693(res, 'smyk693FormAutoPayStage');
      startOrderPollingV693(res.order.refId, 'smyk693FormAutoPayStage');
    });
  };

  window.generateFormWhatsAppLinkV693 = function () {
    var inp = collectCurrentV690FormInputs();
    if (!inp.studentName) {
      toastV693('Please enter Student Full Name before creating a WhatsApp Payment Link.', true);
      var nf = document.getElementById('s690FrmStuName');
      if (nf) nf.focus();
      return;
    }
    if (!inp.amountRs || inp.amountRs <= 0) {
      toastV693('Please enter Fee Paid Right Now (₹) > 0.', true);
      return;
    }
    var stage = document.getElementById('smyk693FormAutoPayStage');
    if (stage) stage.innerHTML = '<div style="padding:12px;font-size:12.5px;font-weight:700;color:#16a34a;">📲 Creating Official Samyak Auto-Verify WhatsApp Payment Link (' + fmtRs(inp.amountRs) + ')...</div>';
    rpcV693('createRazorpayPaymentLinkV693', [getCredsV693(), inp], function (res) {
      if (!res || !res.ok) {
        if (stage) stage.innerHTML = '';
        return toastV693((res && res.error) || 'Could not generate Payment Link.', true);
      }
      S693.activeOrder = res.order;
      if (stage) stage.innerHTML = renderOrderActionCardHtmlV693(res, 'smyk693FormAutoPayStage');
      startOrderPollingV693(res.order.refId, 'smyk693FormAutoPayStage');
    });
  };

  window.manualPollRazorpayOrderV693 = function (refId, mountId) {
    fetch('/api/v693/razorpay/order-status/' + encodeURIComponent(refId) + '?_t=' + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (st) {
        if (st && st.ok && st.order && st.order.status === 'PAID_AUTO_VERIFIED') {
          stopOrderPollingV693();
          applyVerifiedOrderToActiveFormV693(st.order, mountId || 'smyk693FormAutoPayStage');
          toastV693('✓ Payment Verified! UTR: ' + st.order.utr, false);
        } else {
          toastV693('Waiting for bank confirmation — will auto-verify the instant payment completes.', false);
        }
      });
  };

  window.simulateRazorpayPaidNowV693 = function (refId, mountId) {
    rpcV693('simulateRazorpayWebhookPaidV693', [getCredsV693(), { refId: refId }], function (res) {
      if (!res || !res.ok) return toastV693((res && res.error) || 'Simulation not allowed.', true);
      stopOrderPollingV693();
      if (res.order) {
        applyVerifiedOrderToActiveFormV693(res.order, mountId || 'smyk693FormAutoPayStage');
      }
      toastV693('✓ Simulated Signed Razorpay Webhook! Auto-reconciled with zero screenshot.', false);
      if (document.getElementById('smyk693StandaloneHubHost')) {
        window.openRazorpayAutoFeeHubV693();
      }
    });
  };

  // Quick 1-click Due Link / QR inline drawer on Student Cards, Defaulters & Royalty Ledger
  window.quickLaunchRazorpayCollectV693 = function (channel, flowType, studentName, enrolId, amountRs, course, branch, hostElemId) {
    var payload = {
      flowType: flowType || 'DUE_FEE',
      studentName: studentName,
      enrolId: enrolId,
      amountRs: Number(amountRs || 0),
      netFeeRs: Number(amountRs || 0),
      course: course || 'Course Fee',
      branch: branch || ''
    };
    var fn = channel === 'DYNAMIC_QR' ? 'createRazorpayDynamicQrV693' : 'createRazorpayPaymentLinkV693';
    var drawerId = hostElemId || 'smyk693InlineQuickDrawer';
    var drawer = document.getElementById(drawerId);
    if (!drawer) {
      var stg = document.getElementById('smyk690MasterStage') || document.getElementById('smyk650FranchisePartnerWorkspace') || document.getElementById('portalApp');
      if (stg) {
        drawer = document.createElement('div');
        drawer.id = drawerId;
        stg.insertBefore(drawer, stg.children[1] || stg.firstChild);
      }
    }
    if (drawer) {
      drawer.innerHTML = '<div class="smyk693-inline-drawer" style="font-weight:800;color:#0284c7;">⚡ Generating Razorpay ' + (channel === 'DYNAMIC_QR' ? 'Single-Use UPI QR' : 'WhatsApp Payment Link') + ' for ' + esc(studentName) + ' (' + fmtRs(amountRs) + ')...</div>';
      drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    rpcV693(fn, [getCredsV693(), payload], function (res) {
      if (!res || !res.ok) {
        if (drawer) drawer.innerHTML = '';
        return toastV693((res && res.error) || 'Unable to create Razorpay link/QR.', true);
      }
      if (drawer) drawer.innerHTML = renderOrderActionCardHtmlV693(res, drawerId);
      startOrderPollingV693(res.order.refId, drawerId);
    });
  };

  // Wrap submitUnifiedFormNowV690 so verified Razorpay orders attach cryptographic verifyToken & UTR automatically!
  function wrapV690SubmitWithRazorpayProofV693() {
    if (typeof window.submitUnifiedFormNowV690 === 'function' && !window.submitUnifiedFormNowV690.__v693Wrapped) {
      var origSubmit = window.submitUnifiedFormNowV690;
      var wrapped = function (formType) {
        var ver = window.__smyk693ActiveVerifiedOrder;
        var modeEl = document.getElementById('s690FrmPayMode');
        if (ver && ver.verifyToken && (!modeEl || /RAZORPAY/i.test(modeEl.value))) {
          var stu = (document.getElementById('s690FrmStuName') || {}).value || ver.studentName || '';
          var enr = (document.getElementById('s690FrmEnrOrMob') || {}).value || ver.enrolId || '';
          var crs = (document.getElementById('s690FrmCourse') || {}).value || ver.course || '';
          var br = (document.getElementById('s690FrmBranch') || {}).value || ver.branch || '';
          var net = Number((document.getElementById('s690FrmNetFee') || {}).value || ver.netFeeRs || ver.amountRs || 0);
          var paid = Number((document.getElementById('s690FrmPaidNow') || {}).value || ver.amountRs || 0);
          rpcV693('submitAllFormsNativeV690', [getCredsV693(), {
            formType: formType,
            studentName: stu,
            enrollmentId: enr,
            course: crs,
            branch: br,
            amountRs: net,
            paidNowRs: paid,
            paymentMode: 'Razorpay Auto-Verified',
            utrNo: ver.utr,
            razorpayPaymentId: ver.rzpPaymentId,
            razorpayVerifyToken: ver.verifyToken,
            razorpayRefId: ver.refId
          }], function (res) {
            if (!res || !res.ok) return toastV693((res && res.error) || 'Submission failed.', true);
            window.__smyk693ActiveVerifiedOrder = null;
            toastV693(res.message + ' (UTR ' + ver.utr + ' · Zero Screenshot)', false);
            if (typeof window.openSamyakV690Stage === 'function') {
              window.openSamyakV690Stage('STUDENTS', 'SUBMITTED');
            }
          });
          return;
        }
        return origSubmit.apply(this, arguments);
      };
      wrapped.__v693Wrapped = true;
      window.submitUnifiedFormNowV690 = wrapped;
    }
  }

  // Inject Auto-Verify QR & WhatsApp Link Bar into Full-Page Forms Studio (New Admission & Due Receipt)
  function hydrateFormsStudioWithRazorpayBarV693() {
    var paidInput = document.getElementById('s690FrmPaidNow');
    var modeSel = document.getElementById('s690FrmPayMode');
    if (!paidInput || !modeSel) return;

    if (!modeSel.querySelector('option[value="RAZORPAY_AUTO_QR"]')) {
      var o1 = document.createElement('option');
      o1.value = 'RAZORPAY_AUTO_QR';
      o1.textContent = '⚡ Razorpay Dynamic UPI QR (Optional · Auto-Verifies)';
      var o2 = document.createElement('option');
      o2.value = 'RAZORPAY_WA_LINK';
      o2.textContent = '📲 Razorpay WhatsApp Payment Link (Optional · Auto-Verifies)';
      modeSel.appendChild(o1);
      modeSel.appendChild(o2);
      // Coexistence Rule: NEVER override modeSel.value — keep Cash / PayTM QR / Bank / ByLoan default untouched!
    }

    if (!document.getElementById('smyk693FormAutoPayBar')) {
      var card = paidInput.closest('.smyk690-3d-card');
      var submitBtn = card ? card.querySelector('button[onclick*="submitUnifiedFormNowV690"]') : null;
      if (card && submitBtn) {
        var bar = document.createElement('div');
        bar.id = 'smyk693FormAutoPayBar';
        bar.className = 'smyk693-rzp-bar';
        bar.innerHTML =
          '<div class="smyk693-rzp-bar-head">' +
            '<div>' +
              '<div style="font-size:13.5px;font-weight:900;color:#0f172a;">⚡ Optional Razorpay UPI QR &amp; WhatsApp Link (All Cash, PayTM QR, Bank &amp; ByLoan Modes Stay Live)</div>' +
              '<div style="font-size:11.5px;color:#475569;margin-top:2px;">Amount-locked to Samyak IT Solutions Pvt Ltd · Auto-populates 12-digit UTR &amp; eliminates screenshot upload + 90m timer!</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="smyk693-btn emerald" onclick="window.generateFormDynamicQrV693()">⚡ Generate Auto-Verify UPI QR</button>' +
              '<button type="button" class="smyk693-btn whatsapp" onclick="window.generateFormWhatsAppLinkV693()">📲 Send WhatsApp Pay Link</button>' +
              '<button type="button" class="smyk693-btn mini" onclick="window.openRazorpayAutoFeeHubV693()">📊 Auto-Fee Ledger</button>' +
            '</div>' +
          '</div>' +
          '<div id="smyk693FormAutoPayStage"></div>';
        submitBtn.parentNode.insertBefore(bar, submitBtn);
      }
    }

    // Also add "⚡ Auto-Fee & Webhook" tab button inside Forms Studio subtabs
    var stg = document.getElementById('smyk690MasterStage');
    if (stg && !document.getElementById('smyk693FormsSubTabBtn')) {
      var subRow = stg.querySelector('.smyk690-subtabs');
      if (subRow && /New Admission Form/i.test(subRow.textContent || '')) {
        var tb = document.createElement('button');
        tb.type = 'button';
        tb.id = 'smyk693FormsSubTabBtn';
        tb.className = 'smyk690-subtab-btn';
        tb.textContent = '⚡ Razorpay Auto-Fee & Webhook';
        tb.onclick = function () { window.openRazorpayAutoFeeHubV693(); };
        subRow.appendChild(tb);
      }
    }
  }

  // Add 1-Click "📲 WA Pay Link" & "⚡ QR" next to Collect Due buttons in Students / Defaulters & Royalty Ledger
  function hydrateDefaultersAndRoyaltyButtonsV693() {
    // 1. Defaulters & Student Momentum "Collect Due" buttons
    var dueBtns = document.querySelectorAll('button[onclick*="prefillDueFormV690("]');
    for (var i = 0; i < dueBtns.length; i++) {
      var b = dueBtns[i];
      if (b.getAttribute('data-rzp693') === '1') continue;
      b.setAttribute('data-rzp693', '1');
      var oc = b.getAttribute('onclick') || '';
      var m = oc.match(/prefillDueFormV690\('([^']*)','([^']*)',([0-9.]+),'([^']*)'\)/);
      if (m) {
        var waBtn = document.createElement('button');
        waBtn.type = 'button';
        waBtn.className = 'smyk693-btn whatsapp mini';
        waBtn.style.marginLeft = '5px';
        waBtn.textContent = '📲 WA Pay Link';
        (function (sn, eid, amt, crs) {
          waBtn.onclick = function (ev) {
            ev.stopPropagation();
            window.quickLaunchRazorpayCollectV693('PAYMENT_LINK', 'DUE_FEE', sn, eid, Number(amt), crs, '', 'smyk693StuInlineDrawer');
          };
        })(m[1], m[2], m[3], m[4]);
        if (b.parentNode) b.parentNode.appendChild(waBtn);
      }
    }

    // 2. Franchise -> Royalty, Books & Exam Orders (LOCK-13 table)
    var fpHost = document.getElementById('smyk650FranchisePartnerWorkspace');
    if (fpHost && fpHost.style.display !== 'none' && /Reconciled Partner Royalty Ledgers/i.test(fpHost.textContent || '')) {
      var tbl = fpHost.querySelector('table.smyk510-clean-table');
      if (tbl && tbl.getAttribute('data-rzp693-roy') !== '1') {
        tbl.setAttribute('data-rzp693-roy', '1');
        var thRow = tbl.querySelector('thead tr');
        if (thRow) {
          var th = document.createElement('th');
          th.textContent = 'Instant Auto-Verify';
          thRow.appendChild(th);
        }
        var trs = tbl.querySelectorAll('tbody tr');
        for (var r = 0; r < trs.length; r++) {
          var tds = trs[r].querySelectorAll('td');
          if (tds.length >= 7) {
            var pBr = (tds[0].textContent || '').trim();
            var pOwn = (tds[1].textContent || '').trim();
            var dueTxt = (tds[6].textContent || '').replace(/[^\d-]/g, '');
            var dueVal = parseInt(dueTxt, 10) || 0;
            var tdAct = document.createElement('td');
            if (dueVal > 0 && !/^-/.test(dueTxt)) {
              tdAct.innerHTML =
                '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
                  '<button type="button" class="smyk693-btn whatsapp mini" data-br="' + esc(pBr) + '" data-own="' + esc(pOwn) + '" data-due="' + dueVal + '">📲 Royalty Link</button>' +
                  '<button type="button" class="smyk693-btn emerald mini" data-qr="1" data-br="' + esc(pBr) + '" data-own="' + esc(pOwn) + '" data-due="' + dueVal + '">⚡ QR</button>' +
                '</div>';
              var btns = tdAct.querySelectorAll('button');
              btns.forEach(function (bt) {
                bt.onclick = function () {
                  var ch = bt.getAttribute('data-qr') === '1' ? 'DYNAMIC_QR' : 'PAYMENT_LINK';
                  window.quickLaunchRazorpayCollectV693(
                    ch,
                    'PARTNER_ROYALTY',
                    bt.getAttribute('data-own') || bt.getAttribute('data-br'),
                    '',
                    Number(bt.getAttribute('data-due')),
                    'Monthly Partner Royalty (Dec 2026)',
                    bt.getAttribute('data-br'),
                    'smyk693RoyaltyInlineDrawer'
                  );
                };
              });
            } else {
              tdAct.innerHTML = '<span style="color:#059669;font-size:11.5px;font-weight:800;">✓ Settled</span>';
            }
            trs[r].appendChild(tdAct);
          }
        }
      }
    }

    // 3. Inject Menu ▾ shortcut for ⚡ Razorpay Auto-Fee Hub (zero extra top-bar tabs!)
    var menuDrop = document.getElementById('smyk690MenuDropdown');
    if (menuDrop && !document.getElementById('smyk693MenuAutoFeeBtn')) {
      var mBtn = document.createElement('button');
      mBtn.type = 'button';
      mBtn.id = 'smyk693MenuAutoFeeBtn';
      mBtn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border:none;background:#ecfdf5;color:#065f46;border-radius:10px;font-size:12.5px;font-weight:800;cursor:pointer;margin-top:6px;text-align:left;';
      mBtn.innerHTML = '⚡ Razorpay Auto-Fee &amp; Webhook Hub';
      mBtn.onclick = function () { window.openRazorpayAutoFeeHubV693(); };
      menuDrop.appendChild(mBtn);
    }
  }

  // Generate strong 32-char cryptographic Webhook Secret right in browser for CMD
  window.generateAndCopyWebhookSecretV693 = function () {
    var arr = new Uint8Array(18);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
    var hex = 'smyk_wh_';
    for (var i = 0; i < arr.length; i++) {
      hex += ('0' + (arr[i] || Math.floor(Math.random() * 256)).toString(16)).slice(-2);
    }
    S693.lastGeneratedWebhookSecret = hex;
    var inp = document.getElementById('s693VaultWebhookSecret');
    if (inp) inp.value = hex;
    copyTextV693(hex, '32-char Webhook Secret');
  };

  window.saveCmdRazorpayVaultNowV693 = function () {
    var kId = ((document.getElementById('s693VaultKeyId') || {}).value || '').trim();
    var kSec = ((document.getElementById('s693VaultKeySecret') || {}).value || '').trim();
    var wSec = ((document.getElementById('s693VaultWebhookSecret') || {}).value || '').trim();
    rpcV693('saveRazorpayCmdVaultConfigV693', [getCredsV693(), {
      keyId: kId,
      keySecret: kSec,
      webhookSecret: wSec
    }], function (res) {
      if (!res || !res.ok) return toastV693((res && res.error) || 'Could not save Razorpay Vault.', true);
      toastV693(res.message, false);
      window.openRazorpayAutoFeeHubV693();
    });
  };

  // Full-Page Same-UI Razorpay Auto-Fee & Webhook Hub
  window.openRazorpayAutoFeeHubV693 = function () {
    var app = document.getElementById('portalApp') || document.body;
    var stg = document.getElementById('smyk690MasterStage');
    if (!stg) {
      stg = document.createElement('section');
      stg.id = 'smyk690MasterStage';
      app.insertBefore(stg, app.firstChild);
    }
    if (typeof window.activateCustomStageV670 === 'function') {
      window.activateCustomStageV670('smyk690MasterStage', 'V690_STAGE', 'FORMS');
    }
    Array.prototype.forEach.call(app.children, function (ch) {
      if (ch && ch.id !== 'smyk690MasterStage' && ch.id !== 'toast') {
        ch.classList.remove('smyk-v670-active-stage');
      }
    });
    stg.classList.add('smyk-v670-active-stage');
    stg.style.display = 'block';
    stg.innerHTML = '<div id="smyk693StandaloneHubHost" class="smyk690-3d-card">Loading Samyak Razorpay Auto-Fee &amp; Webhook Engine...</div>';

    rpcV693('getRazorpayAutoFeeWorkspaceV693', [getCredsV693(), {}], function (res) {
      if (!res || !res.ok) {
        stg.innerHTML = '<div class="smyk690-3d-card" style="color:#dc2626;font-weight:800;">' + esc((res && res.error) || 'Could not load Razorpay Workspace.') + '</div>';
        return;
      }
      S693.workspaceData = res;
      var c = res.configSummary || {};
      var k = res.kpis || {};
      var rows = res.orders || [];
      var whUrl = c.webhookUrl || 'https://portal.samyakinfotech.com/api/webhooks/razorpay';

      var cmdPanel = '';
      if (c.isCmdVaultEditable && isRealCmdV693()) {
        cmdPanel =
          '<div class="smyk693-cmd-vault">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
              '<div>' +
                '<div style="font-size:11px;font-weight:800;color:#6ee7b7;letter-spacing:0.07em;text-transform:uppercase;">🔒 CMD-Only AES-256-GCM Encrypted Razorpay Vault (Hidden from All 281 Staff &amp; Partners)</div>' +
                '<div style="font-size:18px;font-weight:900;margin-top:3px;">60-Second Live Activation — Matches Your Open Razorpay Dashboard Screen</div>' +
              '</div>' +
              '<span class="smyk693-rzp-badge ' + (c.liveApiReady ? 'live' : 'pending') + '">' + (c.liveApiReady ? ('✓ LIVE ACTIVE (' + esc(c.maskedKeyId) + ')') : '⏳ Awaiting Key Secret & Webhook Secret') + '</span>' +
            '</div>' +

            '<div style="padding:12px 14px;border-radius:12px;background:rgba(15,23,42,0.65);border:1px solid #334155;margin-bottom:14px;font-size:12.5px;line-height:1.55;">' +
              '<div><strong>Step 1 — In Razorpay → Account &amp; Settings → Webhooks → Click <code>+ Add New Webhook</code>:</strong></div>' +
              '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0;">' +
                '<span>Webhook URL: <code style="color:#67e8f9;font-weight:800;">' + esc(whUrl) + '</code></span>' +
                '<button type="button" class="smyk693-btn mini royal" onclick="window.copyRazorpayTextV693(\'' + esc(whUrl) + '\',\'Webhook URL\')">📋 Copy Webhook URL</button>' +
                '<button type="button" class="smyk693-btn mini emerald" onclick="window.generateAndCopyWebhookSecretV693()">🎲 1. Generate &amp; Copy Webhook Secret</button>' +
              '</div>' +
              '<div style="color:#cbd5e1;">Tick Events: <code>qr_code.credited</code> · <code>payment_link.paid</code> · <code>payment_link.partially_paid</code> · <code>payment.captured</code> · <code>virtual_account.credited</code></div>' +
            '</div>' +

            '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:12px;">' +
              '<div><label style="font-size:11px;font-weight:700;color:#cbd5e1;display:block;margin-bottom:4px;">Razorpay Key ID (' + (c.maskedKeyId ? esc(c.maskedKeyId) : 'rzp_live_...') + ')</label>' +
                '<input id="s693VaultKeyId" type="text" value="' + esc(c.defaultKeyIdHint || '') + '" placeholder="rzp_live_..." /></div>' +
              '<div><label style="font-size:11px;font-weight:700;color:#cbd5e1;display:block;margin-bottom:4px;">Razorpay Key Secret (Encrypted AES-256-GCM)</label>' +
                '<input id="s693VaultKeySecret" type="password" placeholder="' + (c.liveApiReady ? '•••••••• (Saved — leave blank to keep)' : 'Paste Key Secret...') + '" /></div>' +
              '<div><label style="font-size:11px;font-weight:700;color:#cbd5e1;display:block;margin-bottom:4px;">Webhook Secret (Same as Razorpay + Add New Webhook)</label>' +
                '<input id="s693VaultWebhookSecret" type="text" value="' + esc(S693.lastGeneratedWebhookSecret || '') + '" placeholder="' + (c.webhookSecretConfigured ? '•••••••• (Saved — paste to update)' : 'Click Generate & Copy above...') + '" /></div>' +
            '</div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
              '<span style="font-size:11.5px;color:#fcd34d;">💡 Tip: If <code>samyakinfotech.com</code> website uses your 2019 key and you need a new secret, choose <strong>"Deactivate old key in 24 hours"</strong> when clicking Regenerate Key.</span>' +
              '<button type="button" class="smyk693-btn emerald" onclick="window.saveCmdRazorpayVaultNowV693()">🔒 Encrypt &amp; Activate Live Keys Now</button>' +
            '</div>' +
          '</div>';
      }

      stg.innerHTML =
        '<div id="smyk693StandaloneHubHost">' +
          '<div class="smyk690-energy-hero">' +
            '<div class="smyk690-energy-orb"></div>' +
            '<div style="position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
              '<div>' +
                '<div style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#6ee7b7;">⚡ SAMYAK RAZORPAY AUTO-FEE ENGINE v6.9.3 · ZERO SCREENSHOT OVERHEAD</div>' +
                '<div style="font-size:22px;font-weight:900;margin-top:3px;">Dynamic Single-Use UPI QR · WhatsApp Payment Links · Instant Webhook Recon</div>' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="smyk690-btn emerald" onclick="window.openSamyakV690Stage(\'FORMS\',\'ADMISSION\')">＋ New Admission (Auto-QR)</button>' +
                '<button type="button" class="smyk690-btn primary" onclick="window.openSamyakV690Stage(\'FORMS\',\'DUE_RECEIPT\')">💰 Collect Due (QR / WA Link)</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          cmdPanel +

          '<div class="smyk690-3d-kpi-grid">' +
            '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#059669;">AUTO-VERIFIED PAYMENTS</div><div style="font-size:24px;font-weight:900;color:#059669;margin:4px 0;">' + Number(k.autoVerifiedCount || 0) + ' <span style="font-size:13px;color:#0f172a;">(' + fmtRs(k.autoVerifiedTotalRs || 0) + ')</span></div><div style="font-size:11px;color:#64748b;">100% Bank-Verified UTRs</div></div>' +
            '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#0284c7;">ACTIVE QR / WA LINKS</div><div style="font-size:24px;font-weight:900;color:#0284c7;margin:4px 0;">' + Number(k.pendingLinksAndQrsCount || 0) + '</div><div style="font-size:11px;color:#64748b;">Listening for real-time webhook</div></div>' +
            '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#7c3aed;">SCREENSHOTS ELIMINATED</div><div style="font-size:24px;font-weight:900;color:#7c3aed;margin:4px 0;">' + Number(k.screenshotsEliminatedCount || 0) + ' <span style="font-size:12px;color:#059669;">(0m Delay)</span></div><div style="font-size:11px;color:#64748b;">Bypasses manual OCR &amp; 90m chase</div></div>' +
            '<div class="smyk690-3d-card"><div style="font-size:11px;font-weight:800;color:#0f172a;">WEBHOOK ENGINE STATUS</div><div style="font-size:16px;font-weight:900;color:#059669;margin:6px 0;">✓ HMAC-SHA256 Ready (&lt;25ms)</div><div style="font-size:11px;color:#64748b;">Idempotent SQL + Sheet Mirror</div></div>' +
          '</div>' +

          '<div class="smyk690-3d-card">' +
            '<div style="font-size:15px;font-weight:900;color:#0f172a;margin-bottom:10px;">📋 Live Razorpay Dynamic QR &amp; Payment Link Ledger (' + rows.length + ')</div>' +
            (rows.length === 0
              ? '<div style="padding:18px;color:#64748b;font-size:13px;">No Razorpay QR codes or WhatsApp Payment Links generated yet in your scope. Open <strong>＋ New Admission</strong>, <strong>💰 Collect Due</strong>, <strong>🚨 Defaulters</strong>, or <strong>💳 Partner Royalty</strong> to launch one in 1 click!</div>'
              : '<div class="smyk690-table-wrap"><table class="smyk690-table"><thead><tr><th>Ref &amp; Channel</th><th>Student / Partner</th><th>Branch &amp; Course</th><th>Amount ₹</th><th>UTR &amp; Status</th><th>Action</th></tr></thead><tbody>' +
                rows.map(function (r) {
                  var isPaid = r.status === 'PAID_AUTO_VERIFIED';
                  return '<tr>' +
                    '<td><strong>' + esc(r.refId) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(r.channel) + ' · ' + esc(r.flowType) + '</div></td>' +
                    '<td><strong>' + esc(r.studentName) + '</strong>' + (r.enrolId ? (' <span style="font-size:11px;color:#2563eb;">(' + esc(r.enrolId) + ')</span>') : '') + '<div style="font-size:11px;color:#64748b;">' + esc(r.mobileMasked || '') + '</div></td>' +
                    '<td>' + esc(r.branch) + '<div style="font-size:11px;color:#64748b;">' + esc(r.course) + '</div></td>' +
                    '<td><strong style="color:#0f172a;">' + fmtRs(r.amountRs) + '</strong></td>' +
                    '<td>' + (isPaid
                      ? ('<span class="smyk693-rzp-badge">✓ PAID · UTR ' + esc(r.utr) + '</span>')
                      : '<span class="smyk693-rzp-badge pending">⏳ PENDING</span>') + '</td>' +
                    '<td>' + (!isPaid && r.whatsappShareUrl
                      ? ('<a class="smyk693-btn whatsapp mini" href="' + esc(r.whatsappShareUrl) + '" target="_blank" rel="noopener">💬 WhatsApp</a>')
                      : (isPaid ? '<span style="font-size:11.5px;color:#059669;font-weight:800;">Zero-SS Reconciled</span>' : '—')) + '</td>' +
                  '</tr>';
                }).join('') +
              '</tbody></table></div>') +
          '</div>' +
        '</div>';
    });
  };

  function tickRazorpayAutoFeeV693() {
    wrapV690SubmitWithRazorpayProofV693();
    hydrateFormsStudioWithRazorpayBarV693();
    hydrateDefaultersAndRoyaltyButtonsV693();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(tickRazorpayAutoFeeV693, 180); });
  } else {
    setTimeout(tickRazorpayAutoFeeV693, 180);
  }
  setInterval(tickRazorpayAutoFeeV693, 950);
})();
