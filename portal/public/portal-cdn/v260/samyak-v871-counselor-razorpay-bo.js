/* ============================================================================
 * SAMYAK UNIFIED MASTER v8.7.1 — BRAND-OWNED-ONLY 1-CLICK COUNSELOR UPI QR &
 * WHATSAPP PAYMENT LINK INTEGRATION
 * - Strict Brand-Owned-Only UI & Form Mode Gating (Zero Partner Visibility)
 * - Zero window.prompt / Zero Tab-Jumping: 1-Click Pre-Filled Student QR Modal
 * - Direct Integration with Students, Defaulters, Counselor Desk, Due Desk,
 *   Student 360°, DUE_RECEIPT ("Pay Due"), NEW_ADMISSION & Razorpay Tab
 * - Live 4-Second Bank Webhook Polling -> Instant Auto-Verified Receipt Fill
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SMYK_V871_BO_RAZORPAY_BOOTED__) return;
  window.__SMYK_V871_BO_RAZORPAY_BOOTED__ = true;

  const FALLBACK_BRAND_OWNED_BRANCHES_V871 = [
    'RJ - Jaipur - Gopalpura',
    'RJ - Jaipur - Pratap Nagar',
    'RJ - Jaipur - Vidhyadhar Nagar',
    'RJ - Jaipur - Vaishali Nagar',
    'RJ - Kota - Talwandi',
    'RJ - Jaipur - Raja Park',
    'DL - Delhi - KalkaJi',
    'RJ - Jaipur - Jagatpura',
    'RJ - Jaipur - Jhotwara',
    'RJ - Jaipur - Mansarovar',
    'RJ - Jaipur - Brahmpuri',
    'RJ - Kota - Borkheda',
    'RJ - Kota - Gumanpura',
    'RJ - Jaipur - Niwaru Road',
    'RJ - Jaipur - Sodala',
    'GJ - Ahmedabad - South Bopal',
    'RJ - Jaipur - Muhana',
    'RJ - Jaipur - Malviya Nagar',
    'RJ - Jaipur - Murlipura',
    'RJ - Jaipur - Banipark',
    'RJ - Jaipur - Sirsi Road',
    'RJ - Jaipur - Hathoj',
    'MH - Pune - Lohegaon',
    'RJ - Kota - Station Road',
    'RJ - Jaipur - Sanganer',
    'RJ - Jaipur - Bhankrota',
    'RJ - Dausa - Agra Road',
    'RJ - Jaipur - Corporate Office',
    'RJ - Jaipur - Corporate Office (Sodala)',
    'Head Office',
    'RJ - Jaipur - C Scheme',
    'RJ - Jaipur - DCM Ajmer RD',
    'RJ - Jaipur - Patrakar',
    'RJ - Jaipur - Vatika',
    'RJ - Jaipur - Vatika Road',
    'RJ - Jaipur - Tonk Phatak',
    'RJ - Jaipur - Ambabari',
    'RJ - Jodhpur - Ratanada',
    'MH - Mumbai - Mira Road',
    'HR - Gurugram - Sector-14',
    'DL - Delhi - Dwarka',
    'HR - Gurugram - Badshahpur',
    'UK - Dehradun - Dharampur Chowk',
    'RJ - Sikar - Piprali Road',
    'RJ - Alwar - Manu Marg',
    'RJ - Alwar - Scheme 3'
  ];

  const NON_BO_JV_PARTNER_SET_V871 = new Set([
    'rj - udaipur - university road',
    'rj - udaipur - hm sec 4',
    'rj - ajmer - vaishali nagar'
  ]);

  function esc871(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr871(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function getState871() {
    return window.STATE || {};
  }

  function getViewer871(optViewer) {
    if (optViewer && optViewer.email) return optViewer;
    const S = getState871();
    return (S.bootstrap && S.bootstrap.viewer) || S.viewer || {};
  }

  function buildBoBranchSet871() {
    const S = getState871();
    const bs = S.bootstrap || {};
    const list = (Array.isArray(bs.brandOwnedAllWithXferList) && bs.brandOwnedAllWithXferList.length)
      ? bs.brandOwnedAllWithXferList
      : FALLBACK_BRAND_OWNED_BRANCHES_V871;
    return new Set([...list, ...FALLBACK_BRAND_OWNED_BRANCHES_V871].map(b => String(b || '').trim().toLowerCase()).filter(Boolean));
  }

  window.isBrandOwnedBranchV871 = function (branchName) {
    const raw = String(branchName || '').trim().toLowerCase();
    if (!raw) return false;
    if (NON_BO_JV_PARTNER_SET_V871.has(raw)) return false;
    const boSet = buildBoBranchSet871();
    if (boSet.has(raw)) return true;
    if (raw === 'rj - jaipur - corporate office' || raw.startsWith('rj - jaipur - corporate office (')) return true;
    const stripped = raw.replace(/\s*\([^)]*\)\s*$/g, '').trim();
    if (NON_BO_JV_PARTNER_SET_V871.has(stripped)) return false;
    return boSet.has(stripped);
  };

  window.canViewerUseBrandOwnedRazorpayV871 = function (optViewer) {
    const v = getViewer871(optViewer);
    if (!v || v.authorized === false) return false;
    if (typeof v.canUseBrandOwnedRazorpayV871 === 'boolean') return v.canUseBrandOwnedRazorpayV871;
    if (v.isPartner || v.isFranchisePartnerScoped) return false;
    const rl = String(v.role || v.roleDisplay || '').toLowerCase();
    if (/\bpartner\b/.test(rl) && !v.isCmd && !v.isEffectiveCmd && !v.isSubAdmin) return false;
    if (v.isCmd || v.isEffectiveCmd || v.isSubAdmin || v.isAccounts || v.isDueTeam || v.canViewAllBranches) return true;
    const allowed = Array.isArray(v.allowedBranches) ? v.allowedBranches : [];
    const xfer = Array.isArray(v.xferBranches) ? v.xferBranches : [];
    return [...allowed, ...xfer].some(b => window.isBrandOwnedBranchV871(b));
  };

  window.isBrandOwnedStudentV871 = function (s) {
    if (!s) return false;
    if (s.branch && NON_BO_JV_PARTNER_SET_V871.has(String(s.branch).trim().toLowerCase())) return false;
    if (s.isBrandOwnedV871 === true || s.isBrandOwned === true || s.isBrandOwnedXfer === true) return true;
    if (s.ownership === 'Brand-Owned') return true;
    return window.isBrandOwnedBranchV871(s.branch);
  };

  window.isBrandOwnedStudentVisibleForQrV871 = function (s, optViewer) {
    return window.canViewerUseBrandOwnedRazorpayV871(optViewer) && window.isBrandOwnedStudentV871(s);
  };

  function getAuthHeaders871() {
    const S = getState871();
    const v = getViewer871();
    const em = S.email || v.email || S.realEmail || 'mmittal2000@gmail.com';
    const realEm = S.realEmail || v.realEmail || em;
    const tok = v.portalSessionTokenV871 || (S.sessionToken !== 'v710_session' ? S.sessionToken : '') || '';
    const hdrs = {
      'Content-Type': 'application/json',
      'x-samyak-user': em,
      'x-samyak-real-user': realEm
    };
    if (S.viewAsRole) hdrs['x-samyak-view-role'] = S.viewAsRole;
    if (tok) hdrs['x-samyak-session'] = tok;
    return { em, realEm, viewAsRole: S.viewAsRole || '', sessionToken: tok, headers: hdrs };
  }

  function notify871(msg) {
    if (typeof window.showToastV700 === 'function') return window.showToastV700(msg);
    const t = document.getElementById('smyk700Toast');
    if (t) {
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 3600);
    }
  }

  // =========================================================================
  // 1. INLINE COUNSELOR 1-CLICK UPI QR & WHATSAPP MODAL (ZERO PROMPT!)
  // =========================================================================
  let activeQrPollTimer871 = null;
  let activeModalCtx871 = null;

  function stopQrPoll871() {
    if (activeQrPollTimer871) {
      clearInterval(activeQrPollTimer871);
      activeQrPollTimer871 = null;
    }
  }

  window.closeBrandOwnedInstantQrModalV871 = function () {
    stopQrPoll871();
    const m = document.getElementById('smyk871InstantQrModal');
    if (m) m.remove();
  };

  window.copyRazorpayLinkV871 = function (url) {
    if (!url) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => notify871('📋 Copied official Samyak payment link!'));
    }
  };

  function applyVerifiedOrderToOpenForm871(ord) {
    if (!ord) return;
    const modeEl = document.getElementById('smyk751Field_mode');
    const utrEl = document.getElementById('smyk751Field_utrNo');
    const paidEl = document.getElementById('smyk751Field_paidNowRs');
    const remEl = document.getElementById('smyk751Field_remarks');
    if (modeEl) {
      const hasQrOpt = Array.from(modeEl.options || []).some(o => o.value === 'Razorpay Dynamic UPI QR');
      if (hasQrOpt) modeEl.value = 'Razorpay Dynamic UPI QR';
      if (typeof window.syncClassicFeeFormModeFieldsV800 === 'function') {
        const S = getState871();
        window.syncClassicFeeFormModeFieldsV800((S.v751 && S.v751.activeFormId) || 'DUE_RECEIPT');
      }
    }
    if (paidEl && ord.amountRs > 0) paidEl.value = String(ord.amountRs);
    if (utrEl && (ord.utr || ord.paymentId || ord.refId)) utrEl.value = String(ord.utr || ord.paymentId || ord.refId);
    if (remEl && !String(remEl.value || '').includes(ord.refId)) {
      remEl.value = (`Auto-Verified Razorpay QR (${ord.refId}${ord.utr ? ' · UTR ' + ord.utr : ''}) ` + String(remEl.value || '')).trim();
    }
    const barStatus = document.getElementById('smyk871InlineFormQrStatus');
    if (barStatus) {
      barStatus.innerHTML = `<span style="color:#059669;font-weight:900;">✓ Paid &amp; Auto-Verified (${inr871(ord.amountRs)} · UTR: ${esc871(ord.utr || ord.refId)}) — Zero Screenshot Required!</span>`;
    }
  }

  function startQrLivePoll871(refId) {
    stopQrPoll871();
    if (!refId) return;
    activeQrPollTimer871 = setInterval(async () => {
      const m = document.getElementById('smyk871InstantQrModal');
      if (!m) return stopQrPoll871();
      try {
        const r = await fetch('/api/v693/razorpay/order-status/' + encodeURIComponent(refId)).then(x => x.json());
        if (r && r.ok && r.paid && r.order) {
          stopQrPoll871();
          if (typeof window.autoOpenAndFillDueFormOnQrPaidV999 === 'function') {
            window.autoOpenAndFillDueFormOnQrPaidV999(r.order, activeModalCtx871);
          } else {
            applyVerifiedOrderToOpenForm871(r.order);
          }
          const badge = document.getElementById('smyk871LivePayBadge');
          if (badge) {
            badge.style.background = '#dcfce7';
            badge.style.borderColor = '#22c55e';
            badge.style.color = '#14532d';
            badge.innerHTML = `✅ <strong>PAYMENT RECEIVED &amp; AUTO-VERIFIED!</strong> · ${inr871(r.order.amountRs)} · UTR: <code>${esc871(r.order.utr || r.order.paymentId || r.order.refId)}</code> (Auto-synced to Receipt &amp; Google Sheets!)`;
          }
          notify871(`✅ Payment of ${inr871(r.order.amountRs)} received & auto-verified!`);
        }
      } catch (_eP) {}
    }, 4000);
  }

  async function requestQrAndRenderInsideModal871(ctx) {
    const bodyBox = document.getElementById('smyk871QrResultHost');
    if (bodyBox) {
      bodyBox.innerHTML = `<div style="padding:24px;text-align:center;color:#1e40af;font-weight:800;font-size:13px;">⚡ Generating live single-use locked UPI QR &amp; official WhatsApp link...</div>`;
    }
    const auth = getAuthHeaders871();
    const res = await fetch('/api/v693/razorpay/create-qr-and-link', {
      method: 'POST',
      headers: auth.headers,
      body: JSON.stringify({
        email: auth.em,
        realEmail: auth.realEm,
        viewAsRole: auth.viewAsRole,
        sessionToken: auth.sessionToken,
        payload: {
          enrolId: ctx.enrolmentId || '',
          flowType: ctx.flowType || (ctx.enrolmentId ? 'DUE_FEE' : 'NEW_ADMISSION'),
          studentName: ctx.studentName || '',
          course: ctx.course || '',
          branch: ctx.branch || '',
          amountRs: Number(ctx.amountRs || 0),
          mobile: ctx.mobileOverride || ctx.mobile || ''
        }
      })
    }).then(x => x.json()).catch(err => ({ ok: false, error: String(err && err.message || 'Network error') }));

    if (!bodyBox) return;
    if (!res || !res.ok || !res.order) {
      bodyBox.innerHTML = `
        <div style="padding:14px;border-radius:12px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:12.5px;font-weight:700;">
          ⚠️ ${esc871((res && res.error) || 'Could not generate Dynamic UPI QR.')}
        </div>`;
      return;
    }

    const ord = res.order;
    const hyd = res.hydratedStudent || null;
    if (hyd) {
      ctx.studentName = hyd.studentName || ctx.studentName;
      ctx.branch = hyd.branch || ctx.branch;
      ctx.course = hyd.course || ctx.course;
      ctx.totalFeeRs = hyd.totalFeeRs;
      ctx.paidFeeRs = hyd.paidFeeRs;
      ctx.balanceDueRs = hyd.balanceDueRs;
      ctx.mobileMasked = hyd.mobileMasked || ord.mobileMasked;
      const hdrMeta = document.getElementById('smyk871StuMetaHdr');
      if (hdrMeta) {
        hdrMeta.innerHTML = `
          <div style="font-size:15.5px;font-weight:900;color:#0f172a;">${esc871(ctx.studentName)} ${ctx.enrolmentId ? `<code style="font-size:12px;background:#e0e7ff;color:#1e3a8a;padding:2px 7px;border-radius:6px;">${esc871(ctx.enrolmentId)}</code>` : ''}</div>
          <div style="font-size:12px;color:#334155;margin-top:2px;">🏢 <strong>${esc871(ctx.branch)}</strong> · 📘 ${esc871(ctx.course)} · 📱 WhatsApp: <strong>${esc871(ord.mobileMasked || ctx.mobileMasked || 'Auto-Linked')}</strong></div>
          ${ctx.totalFeeRs != null ? `<div style="font-size:11.8px;color:#475569;margin-top:3px;">Total Agreed: <strong>${inr871(ctx.totalFeeRs)}</strong> · Paid: <strong style="color:#059669;">${inr871(ctx.paidFeeRs || 0)}</strong> · Total Pending Due: <strong style="color:#d97706;">${inr871(ctx.balanceDueRs || 0)}</strong></div>` : ''}
        `;
      }
    }

    const S = getState871();
    S.rzpOrder = ord;
    const qrSrc = ord.qrImageUrl || ord.qrSvgDataUri || '';

    bodyBox.innerHTML = `
      <div id="smyk871LivePayBadge" style="padding:9px 12px;border-radius:11px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af;font-size:12px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <span>⏳ <strong>Waiting for UPI Scan / Payment</strong> · Auto-verifies bank UTR in real time (zero screenshot needed)</span>
        <span style="font-size:11px;font-weight:800;">Ref: <code>${esc871(ord.refId)}</code></span>
      </div>

      <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:15px;padding:14px;">
        ${qrSrc ? `
          <a href="${esc871(qrSrc)}" target="_blank" rel="noopener" title="Click to open full-size QR for desk scan" style="flex-shrink:0;margin:0 auto;">
            <img src="${esc871(qrSrc)}" alt="Samyak Amount-Locked UPI QR" style="width:190px;max-height:340px;height:auto;object-fit:contain;border-radius:12px;border:2px solid #059669;background:#fff;padding:6px;display:block;" />
          </a>
        ` : ''}
        <div style="flex:1;min-width:220px;">
          <div style="font-size:11px;font-weight:900;color:#047857;letter-spacing:0.04em;">AMOUNT-LOCKED SINGLE-USE UPI QR</div>
          <div style="font-size:28px;font-weight:900;color:#065f46;line-height:1.15;margin:3px 0 6px;">${inr871(ord.amountRs)}</div>
          <div style="font-size:12px;color:#1e293b;margin-bottom:10px;">
            Locked for <strong>${esc871(ord.studentName)}</strong> (${esc871(ord.mobileMasked || 'Verified Mobile')}). Student cannot edit the ₹ amount on GPay / PhonePe / Paytm.
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            ${ord.whatsappShareUrl ? `<a class="btn700 btn700-emerald" style="text-decoration:none;font-size:12.5px;padding:8px 13px;" href="${esc871(ord.whatsappShareUrl)}" target="_blank" rel="noopener">💬 Send on WhatsApp ↗</a>` : ''}
            ${ord.shortUrl ? `<button type="button" class="btn700 btn700-blue" style="font-size:12px;padding:8px 12px;" onclick="window.copyRazorpayLinkV871('${esc871(ord.shortUrl)}')">📋 Copy Pay Link</button>` : ''}
            ${qrSrc ? `<a class="btn700 btn700-soft" style="text-decoration:none;font-size:12px;padding:8px 11px;" href="${esc871(qrSrc)}" target="_blank" rel="noopener">🔍 Full QR ↗</a>` : ''}
          </div>
          ${ord.shortUrl ? `<div style="font-size:11px;color:#047857;word-break:break-all;">Pay Link: <a href="${esc871(ord.shortUrl)}" target="_blank" rel="noopener" style="color:#047857;font-weight:700;">${esc871(ord.shortUrl)}</a></div>` : ''}
        </div>
      </div>
    `;

    startQrLivePoll871(ord.refId);
  }

  window.regenerateModalQrAmountV871 = function (optPresetAmt) {
    if (!activeModalCtx871) return;
    const amtEl = document.getElementById('smyk871CustomAmtIn');
    const mobEl = document.getElementById('smyk871AltMobIn');
    if (optPresetAmt && amtEl) amtEl.value = String(Math.round(optPresetAmt));
    const nextAmt = Math.round(Number((amtEl && amtEl.value) || optPresetAmt || activeModalCtx871.amountRs || 0));
    if (nextAmt <= 0) return notify871('Please enter an installment amount greater than ₹0.');
    activeModalCtx871.amountRs = nextAmt;
    if (mobEl && String(mobEl.value || '').trim()) {
      const m10 = String(mobEl.value).replace(/\D/g, '').slice(-10);
      if (m10.length !== 10) return notify871('Alternate WhatsApp number must be 10 digits.');
      activeModalCtx871.mobileOverride = m10;
    } else {
      activeModalCtx871.mobileOverride = '';
    }
    requestQrAndRenderInsideModal871(activeModalCtx871);
  };

  window.openBrandOwnedInstantQrModalV871 = async function (opts) {
    const viewer = getViewer871();
    const ctx = Object.assign({}, opts || {});
    if (!window.canViewerUseBrandOwnedRazorpayV871(viewer)) {
      return notify871('⚠️ Razorpay online QR is available exclusively for Samyak Brand-Owned centers.');
    }
    if (ctx.branch && !window.isBrandOwnedBranchV871(ctx.branch)) {
      return notify871('⚠️ Razorpay online QR is enabled exclusively for Samyak Brand-Owned centers.');
    }

    activeModalCtx871 = ctx;
    window.closeBrandOwnedInstantQrModalV871();

    const fullDue = Math.max(0, Math.round(Number(ctx.balanceDueRs || ctx.amountRs || 0)));
    const halfDue = fullDue >= 1000 ? Math.round(fullDue / 2) : 0;
    const initAmt = Math.max(0, Math.round(Number(ctx.amountRs || fullDue || 0)));
    ctx.amountRs = initAmt;

    const modal = document.createElement('div');
    modal.id = 'smyk871InstantQrModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,0.56);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;';
    modal.onclick = function (ev) { if (ev.target === modal) window.closeBrandOwnedInstantQrModalV871(); };

    modal.innerHTML = `
      <div style="background:#ffffff;border-radius:20px;max-width:600px;width:100%;max-height:92vh;overflow-y:auto;box-shadow:0 24px 60px rgba(15,23,42,0.28);border:1px solid #cbd5e1;padding:18px 20px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#1d4ed8;letter-spacing:0.04em;">⚡ 1-CLICK COUNSELOR UPI QR &amp; WHATSAPP LINK · BRAND-OWNED EXCLUSIVE</div>
            <div id="smyk871StuMetaHdr" style="margin-top:4px;">
              <div style="font-size:15.5px;font-weight:900;color:#0f172a;">${esc871(ctx.studentName || 'Student Fee Collection')} ${ctx.enrolmentId ? `<code style="font-size:12px;background:#e0e7ff;color:#1e3a8a;padding:2px 7px;border-radius:6px;">${esc871(ctx.enrolmentId)}</code>` : ''}</div>
              <div style="font-size:12px;color:#334155;margin-top:2px;">🏢 <strong>${esc871(ctx.branch || 'Brand-Owned Hub')}</strong> ${ctx.course ? ('· 📘 ' + esc871(ctx.course)) : ''}</div>
            </div>
          </div>
          <button type="button" class="btn700 btn700-soft" style="padding:5px 10px;font-size:13px;" onclick="window.closeBrandOwnedInstantQrModalV871()">✕</button>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:13px;padding:10px 12px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label for="smyk871CustomAmtIn" style="font-size:12px;font-weight:800;color:#334155;">Collecting Installment (₹):</label>
            <input id="smyk871CustomAmtIn" type="number" min="1" class="filter700-input" style="width:130px;font-weight:900;font-size:13.5px;padding:6px 9px;background:#fff;" value="${initAmt > 0 ? initAmt : ''}" placeholder="Amount ₹" />
            ${fullDue > 0 ? `<button type="button" class="btn700 btn700-soft" style="padding:5px 9px;font-size:11.3px;" onclick="window.regenerateModalQrAmountV871(${fullDue})">Full Due ${inr871(fullDue)}</button>` : ''}
            ${halfDue > 0 ? `<button type="button" class="btn700 btn700-soft" style="padding:5px 9px;font-size:11.3px;" onclick="window.regenerateModalQrAmountV871(${halfDue})">50% (${inr871(halfDue)})</button>` : ''}
            <button type="button" class="btn700 btn700-blue" style="padding:6px 11px;font-size:11.8px;" onclick="window.regenerateModalQrAmountV871()">↻ Update QR</button>
          </div>
          <details style="margin-top:7px;font-size:11.5px;color:#475569;">
            <summary style="cursor:pointer;font-weight:700;color:#1e40af;">Optional: Send link to a parent / alternate WhatsApp number instead</summary>
            <div style="display:flex;gap:8px;align-items:center;margin-top:6px;">
              <input id="smyk871AltMobIn" class="filter700-input" style="flex:1;padding:5px 9px;font-size:12px;background:#fff;" placeholder="Leave blank to use student's registered WhatsApp number" value="${esc871(ctx.mobile || '')}" />
              <button type="button" class="btn700 btn700-soft" style="padding:5px 10px;font-size:11.5px;" onclick="window.regenerateModalQrAmountV871()">Apply #</button>
            </div>
          </details>
        </div>

        <div id="smyk871QrResultHost"></div>
      </div>
    `;
    document.body.appendChild(modal);

    if (initAmt > 0 || ctx.enrolmentId) {
      await requestQrAndRenderInsideModal871(ctx);
    } else {
      const host = document.getElementById('smyk871QrResultHost');
      if (host) host.innerHTML = `<div style="padding:14px;text-align:center;color:#475569;font-size:12.5px;">Enter the fee amount above and click <strong>↻ Update QR</strong>.</div>`;
    }
  };

  // =========================================================================
  // 2. STANDALONE RAZORPAY TAB — QUICK BRAND-OWNED STUDENT SEARCH & AUTO-FILL
  // =========================================================================
  let stuSearchTimer871 = null;
  let lastStuHits871 = [];

  window.searchBrandOwnedStudentsForRazorpayV871 = function (rawQ) {
    clearTimeout(stuSearchTimer871);
    const q = String(rawQ || '').trim();
    const box = document.getElementById('rzpQuickStuResultsV871');
    if (!box) return;
    if (!q) {
      box.innerHTML = '';
      return;
    }
    stuSearchTimer871 = setTimeout(async () => {
      const auth = getAuthHeaders871();
      const res = await fetch('/api/v693/razorpay/student-lookup?q=' + encodeURIComponent(q) + '&email=' + encodeURIComponent(auth.em), {
        headers: auth.headers
      }).then(x => x.json()).catch(() => ({ ok: false, items: [] }));
      const items = (res && Array.isArray(res.items)) ? res.items : [];
      lastStuHits871 = items;
      if (!items.length) {
        box.innerHTML = `<div style="margin-top:6px;padding:8px 10px;border-radius:9px;background:#fff;border:1px solid #cbd5e1;font-size:11.8px;color:#64748b;">No matching Brand-Owned student found for "${esc871(q)}". (Franchise Partner students are excluded.)</div>`;
        return;
      }
      box.innerHTML = `
        <div style="margin-top:6px;background:#ffffff;border:1.5px solid #93c5fd;border-radius:11px;max-height:220px;overflow-y:auto;box-shadow:0 10px 24px rgba(15,23,42,0.12);">
          ${items.map((it, idx) => `
            <button type="button" onclick="window.pickBrandOwnedStudentOnRazorpayTabV871(${idx})" style="width:100%;text-align:left;background:none;border:none;border-bottom:1px solid #f1f5f9;padding:8px 11px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div>
                <div style="font-size:12.5px;font-weight:900;color:#0f172a;">${esc871(it.studentName)} <code style="font-size:11px;color:#1d4ed8;">${esc871(it.enrolmentId)}</code></div>
                <div style="font-size:11px;color:#475569;">${esc871(it.branch)} · ${esc871(it.course)} · 📱 ${esc871(it.mobileMasked)}</div>
              </div>
              <span style="font-size:11.8px;font-weight:900;color:${it.balanceDueRs > 0 ? '#d97706' : '#059669'};white-space:nowrap;">
                ${it.balanceDueRs > 0 ? ('Due ' + inr871(it.balanceDueRs)) : '₹0 Due'}
              </span>
            </button>
          `).join('')}
        </div>`;
    }, 160);
  };

  window.pickBrandOwnedStudentOnRazorpayTabV871 = function (idx) {
    const s = lastStuHits871[idx];
    if (!s) return;
    const S = getState871();
    S.rzpSelectedStudentV871 = s;
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setV('rzpEnrolIdInV871', s.enrolmentId);
    setV('rzpFlowIn', 'DUE_FEE');
    const brSel = document.getElementById('rzpBranchIn');
    if (brSel && s.branch) {
      if (!Array.from(brSel.options).some(o => o.value === s.branch) && window.isBrandOwnedBranchV871(s.branch)) {
        const opt = document.createElement('option');
        opt.value = s.branch;
        opt.textContent = s.branch;
        brSel.appendChild(opt);
      }
      brSel.value = s.branch;
    }
    setV('rzpNameIn', s.studentName);
    setV('rzpCourseIn', s.course);
    setV('rzpAmtIn', s.balanceDueRs > 0 ? String(s.balanceDueRs) : '');
    const mobIn = document.getElementById('rzpMobIn');
    if (mobIn) {
      mobIn.value = '';
      mobIn.placeholder = `Auto-Linked (${s.mobileMasked || 'Verified'}) — leave blank or enter alternate #`;
    }
    const box = document.getElementById('rzpQuickStuResultsV871');
    if (box) box.innerHTML = '';
    const qIn = document.getElementById('rzpQuickStuSearchV871');
    if (qIn) qIn.value = `${s.studentName} (${s.enrolmentId})`;
    notify871(`✓ Auto-filled ${s.studentName} (${s.enrolmentId}) — click Generate Locked UPI QR!`);
  };

  window.clearRazorpayTabStudentV871 = function () {
    const S = getState871();
    S.rzpSelectedStudentV871 = null;
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  // =========================================================================
  // 3. DUE_RECEIPT & NEW_ADMISSION FORM — BRAND-OWNED MODE LOCK & 1-CLICK QR BAR
  // =========================================================================
  window.openFeeFormInstantQrV871 = function (formId) {
    const S = getState871();
    const stu = (S.v751 && S.v751.prefilledStudent) || window.__smyk760LastPrefilledStu || null;
    const eid = ((document.getElementById('smyk751Field_enrolmentId') || {}).value || (stu && stu.enrolmentId) || '').trim();
    const branch = ((document.getElementById('smyk751Field_branch') || {}).value || (stu && stu.branch) || '').trim();
    const studentName = ((document.getElementById('smyk751Field_studentName') || {}).value || (stu && stu.studentName) || '').trim();
    const course = ((document.getElementById('smyk751Field_course') || {}).value || (stu && stu.course) || '').trim();
    const mobile = ((document.getElementById('smyk751Field_mobile') || {}).value || '').replace(/\D/g, '').slice(-10);
    const paidNow = Math.round(Number(((document.getElementById('smyk751Field_paidNowRs') || {}).value) || (stu && stu.balanceDueRs) || 0));

    if (!window.isBrandOwnedBranchV871(branch)) {
      return notify871('⚠️ Razorpay UPI QR is enabled exclusively for Samyak Brand-Owned centers.');
    }
    if (formId === 'DUE_RECEIPT' && !eid && !studentName) {
      return notify871('Enter Student Enrolment ID and click Auto Fetch first.');
    }
    if (formId === 'NEW_ADMISSION' && (!studentName || mobile.length !== 10)) {
      return notify871('Enter Student Name & 10-digit WhatsApp Mobile on the form first.');
    }

    window.openBrandOwnedInstantQrModalV871({
      flowType: formId === 'NEW_ADMISSION' ? 'NEW_ADMISSION' : 'DUE_FEE',
      enrolmentId: eid,
      studentName,
      course,
      branch,
      amountRs: paidNow,
      balanceDueRs: stu ? stu.balanceDueRs : paidNow,
      totalFeeRs: stu ? stu.totalFeeRs : undefined,
      paidFeeRs: stu ? stu.paidFeeRs : undefined,
      mobile: mobile.length === 10 ? mobile : ''
    });
  };

  window.syncBrandOwnedRazorpayOnFeeFormV871 = function (formId) {
    if (formId !== 'NEW_ADMISSION' && formId !== 'DUE_RECEIPT') return;
    const viewer = getViewer871();
    const S = getState871();
    const stu = (S.v751 && S.v751.prefilledStudent) || window.__smyk760LastPrefilledStu || null;
    const brEl = document.getElementById('smyk751Field_branch');
    const activeBranch = (brEl && brEl.value) || (stu && stu.branch) || ((viewer.allowedBranches || [])[0]) || '';
    const isBoAllowed = window.canViewerUseBrandOwnedRazorpayV871(viewer) && window.isBrandOwnedBranchV871(activeBranch);

    // 1. Dynamically show/hide Razorpay options in #smyk751Field_mode based on Brand-Owned vs Partner branch!
    const modeEl = document.getElementById('smyk751Field_mode');
    if (modeEl) {
      if (!modeEl.__smyk871OrigOptions) {
        modeEl.__smyk871OrigOptions = Array.from(modeEl.options).map(o => ({ value: o.value, text: o.textContent }));
      }
      const curVal = modeEl.value;
      const desired = modeEl.__smyk871OrigOptions.filter(o => isBoAllowed || !/razorpay/i.test(o.value));
      const curKeys = Array.from(modeEl.options).map(o => o.value).join('|');
      const nextKeys = desired.map(o => o.value).join('|');
      if (curKeys !== nextKeys) {
        modeEl.innerHTML = desired.map(o => `<option value="${esc871(o.value)}">${esc871(o.text)}</option>`).join('');
        modeEl.value = desired.some(o => o.value === curVal) ? curVal : 'Cash';
      } else if (!isBoAllowed && /razorpay/i.test(curVal)) {
        modeEl.value = 'Cash';
      }
    }

    // 2. Mount or hide the 1-Click Brand-Owned Counselor QR Strip right above the form fields
    const hostAnchor = document.getElementById('smyk751StudentPrefillBanner');
    if (!hostAnchor) return;
    let qrBar = document.getElementById('smyk871InlineFormQrBar');
    if (!isBoAllowed) {
      if (qrBar) qrBar.remove();
      return;
    }
    if (!qrBar) {
      qrBar = document.createElement('div');
      qrBar.id = 'smyk871InlineFormQrBar';
      hostAnchor.insertAdjacentElement('afterend', qrBar);
    }
    const paidVal = Math.round(Number(((document.getElementById('smyk751Field_paidNowRs') || {}).value) || (stu && stu.balanceDueRs) || 0));
    qrBar.innerHTML = `
      <div style="margin-bottom:12px;padding:10px 14px;border-radius:12px;background:linear-gradient(90deg,#eff6ff,#ecfdf5);border:1.5px solid #93c5fd;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <div style="font-size:12px;font-weight:900;color:#1e3a8a;">⚡ Optional Brand-Owned Instant UPI QR &amp; WhatsApp Payment Link</div>
          <div id="smyk871InlineFormQrStatus" style="font-size:11.5px;color:#334155;">Auto-fills student data${paidVal > 0 ? (' for <strong>' + inr871(paidVal) + '</strong>') : ''} &amp; verifies UTR automatically with zero screenshot upload. (Cash &amp; all classic modes remain default.)</div>
        </div>
        <button type="button" class="btn700 btn700-blue" style="padding:7px 13px;font-size:12px;white-space:nowrap;" onclick="window.openFeeFormInstantQrV871('${esc871(formId)}')">
          ⚡ Show Instant UPI QR / Send on WhatsApp
        </button>
      </div>
    `;
  };

  // 4. v8.7.3 — 1-CLICK DUE / COUNSELOR / AUDIT / FEEDBACK REMARK & FOLLOW-UP
  //    EDITOR ACROSS DEFAULTERS, DIRECTORY (ROWS & TILES) & STUDENT 360°
  // =========================================================================
  window.closeQuickDeskRemarkModalV873 = function () {
    const el = document.getElementById('smyk873QuickDeskModal');
    if (el) el.remove();
  };

  window.openQuickDeskRemarkModalV873 = async function (enrolmentId, optDesk) {
    const eid = String(enrolmentId || '').trim().toUpperCase();
    if (!eid) return;
    window.closeQuickDeskRemarkModalV873();

    const viewer = getViewer871();
    const rLow = String(viewer.role || '').toLowerCase();
    const defDesk = optDesk || (viewer.isDueTeam || rLow.includes('due') ? 'DUE' : (viewer.isAudit ? 'AUDIT' : (rLow.includes('feedback') ? 'FEEDBACK' : 'COUNSELOR')));
    const defFup = new Date(Date.now() + 3 * 86400000 + 19800000).toISOString().slice(0, 10);
    const auth = getAuthHeaders871();

    const modal = document.createElement('div');
    modal.id = 'smyk873QuickDeskModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:99992;background:rgba(15,23,42,0.55);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:14px;';
    modal.onclick = function (ev) { if (ev.target === modal) window.closeQuickDeskRemarkModalV873(); };
    modal.innerHTML = `
      <div style="background:#ffffff;border-radius:18px;max-width:520px;width:100%;box-shadow:0 24px 60px rgba(15,23,42,0.28);border:1px solid #cbd5e1;padding:18px 20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#b45309;letter-spacing:0.04em;">✏️ UPDATE WORKING COMMENT, DISPOSITION &amp; FOLLOW-UP</div>
            <div id="smyk873StuTitle" style="font-size:15px;font-weight:900;color:#0f172a;margin-top:2px;">Student <code>${esc871(eid)}</code></div>
          </div>
          <button type="button" class="btn700 btn700-soft" style="padding:4px 9px;" onclick="window.closeQuickDeskRemarkModalV873()">✕</button>
        </div>
        <div id="smyk873ExistingNotes" style="font-size:11.5px;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin-bottom:10px;">Loading previous team comments...</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
          <div>
            <label style="font-size:11.5px;font-weight:800;color:#334155;">Working Desk</label>
            <select id="smyk873DeskSel" class="filter700-select" style="width:100%;margin-top:3px;">
              <option value="DUE" ${defDesk === 'DUE' ? 'selected' : ''}>📞 Due Team Desk</option>
              <option value="COUNSELOR" ${defDesk === 'COUNSELOR' ? 'selected' : ''}>👩‍💼 Counselor Desk</option>
              ${(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAudit || viewer.isAccounts) ? `<option value="AUDIT" ${defDesk === 'AUDIT' ? 'selected' : ''}>🔍 Audit Desk</option>` : ''}
              <option value="FEEDBACK" ${defDesk === 'FEEDBACK' ? 'selected' : ''}>⭐ Feedback Desk</option>
            </select>
          </div>
          <div>
            <label style="font-size:11.5px;font-weight:800;color:#334155;">Disposition / Status</label>
            <select id="smyk873DispSel" class="filter700-select" style="width:100%;margin-top:3px;">
              <option value="Date Given">Date Given (Promise to Pay)</option>
              <option value="SoonPay">SoonPay</option>
              <option value="PAID">PAID</option>
              <option value="DoubtFul">DoubtFul</option>
              <option value="Promise Broken">Promise Broken</option>
              <option value="Switch Off">Switch Off</option>
              <option value="Cancel Requested">Cancel Requested</option>
            </select>
          </div>
        </div>
        <div style="margin-bottom:10px;">
          <label style="font-size:11.5px;font-weight:800;color:#334155;">📅 Next Follow-Up / Promise Date</label>
          <input id="smyk873FupDate" type="date" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc871(defFup)}" />
        </div>
        <div style="margin-bottom:12px;">
          <label style="font-size:11.5px;font-weight:800;color:#334155;">💬 Working Remark / Call Note (Auto-stamped with IST time &amp; your name)</label>
          <textarea id="smyk873RemarkIn" rows="3" class="filter700-input" style="width:100%;margin-top:3px;resize:vertical;" placeholder="Type exact student conversation, promise amount/date, or verification note..."></textarea>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn700 btn700-soft" style="font-size:11.8px;" onclick="window.closeQuickDeskRemarkModalV873();if(window.openStudentDeskForIdV800)window.openStudentDeskForIdV800('${esc871(eid)}');">↗ Open Full Desk Row</button>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn700 btn700-soft" onclick="window.closeQuickDeskRemarkModalV873()">Cancel</button>
            <button type="button" id="smyk873SaveBtn" class="btn700 btn700-emerald" onclick="window.submitQuickDeskRemarkModalV873('${esc871(eid)}')">💾 Save Remark &amp; Follow-Up</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    try {
      const r = await fetch(`/api/v80/student-desks/working-logs?email=${encodeURIComponent(auth.em)}&enrolmentId=${encodeURIComponent(eid)}&limit=10`, { headers: auth.headers }).then(x => x.json());
      if (r && r.ok && r.studentSnapshot) {
        const sn = r.studentSnapshot;
        const titleEl = document.getElementById('smyk873StuTitle');
        if (titleEl) {
          titleEl.innerHTML = `${esc871(sn.studentName || eid)} <code style="font-size:12px;color:#1d4ed8;">${esc871(eid)}</code> · <span style="font-size:12px;color:#d97706;">Due ${inr871(sn.balanceDueRs || 0)}</span>`;
        }
        const cd = sn.counselorDesk || {}, dd = sn.dueDesk || {}, ad = sn.auditDesk || {};
        const notesEl = document.getElementById('smyk873ExistingNotes');
        if (notesEl) {
          notesEl.innerHTML = `
            <div><strong>📞 Current Due Remark:</strong> ${esc871(dd.dueComments || dd.expertConf || 'No Due remark yet')} ${dd.lastUpdatedAtIst ? `<span style="color:#64748b;">(${esc871(dd.lastUpdatedAtIst)})</span>` : ''}</div>
            <div style="margin-top:3px;"><strong>👩‍💼 Counselor:</strong> ${esc871(cd.dueComments || cd.comments || '—')} · <strong>🔍 Audit:</strong> ${esc871(ad.importantNotes || ad.auditStatus || '—')}</div>
          `;
        }
        const remEl = document.getElementById('smyk873RemarkIn');
        if (remEl && !remEl.value) {
          remEl.value = defDesk === 'DUE' ? (dd.dueComments || '') : (defDesk === 'AUDIT' ? (ad.importantNotes || '') : (cd.dueComments || cd.comments || ''));
        }
        const fupEl = document.getElementById('smyk873FupDate');
        const curFup = defDesk === 'DUE' ? dd.followUpDate : cd.followUpDate;
        if (fupEl && curFup) fupEl.value = curFup;
      }
    } catch (_eSnap) {}
  };

  window.submitQuickDeskRemarkModalV873 = async function (enrolmentId) {
    const eid = String(enrolmentId || '').trim().toUpperCase();
    const desk = ((document.getElementById('smyk873DeskSel') || {}).value || 'DUE').toUpperCase();
    const disp = ((document.getElementById('smyk873DispSel') || {}).value || 'Date Given').trim();
    const fup = ((document.getElementById('smyk873FupDate') || {}).value || '').trim();
    const cmt = ((document.getElementById('smyk873RemarkIn') || {}).value || '').trim();
    const auth = getAuthHeaders871();

    let updates = {};
    if (desk === 'DUE') {
      updates = { expertConf: disp, followUpDate: fup, dueComments: cmt };
    } else if (desk === 'AUDIT') {
      updates = { auditStatus: 'VERIFIED', importantNotes: cmt };
    } else if (desk === 'FEEDBACK') {
      updates = { followUpDate: fup, comments: cmt };
    } else {
      updates = { counselorConf: disp, followUpDate: fup, dueComments: cmt, comments: cmt };
    }

    const btn = document.getElementById('smyk873SaveBtn');
    if (btn) btn.disabled = true;

    const [deskRes] = await Promise.all([
      fetch('/api/v80/student-desks/update', {
        method: 'POST',
        headers: auth.headers,
        body: JSON.stringify({ email: auth.em, viewAsRole: auth.viewAsRole, enrolmentId: eid, desk, updates })
      }).then(x => x.json()).catch(e => ({ ok: false, error: e.message })),
      fup ? fetch('/api/v70/due/disposition', {
        method: 'POST',
        headers: auth.headers,
        body: JSON.stringify({ email: auth.em, enrolmentId: eid, followUpDate: fup, promiseDate: fup, status: disp, remarks: cmt })
      }).catch(() => null) : Promise.resolve(null)
    ]);

    if (btn) btn.disabled = false;
    if (!deskRes || !deskRes.ok) {
      return notify871('⚠️ ' + ((deskRes && deskRes.error) || 'Could not save working remark'));
    }
    window.closeQuickDeskRemarkModalV873();
    notify871(`✅ Saved ${desk} remark & follow-up for ${eid} (auto-timestamped in IST)!`);
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
    const s360Host = document.getElementById('smyk830InlineStudent360Host');
    if (s360Host && s360Host.innerHTML.trim() && typeof window.openStudent360DrawerV830 === 'function') {
      window.openStudent360DrawerV830(eid);
    }
  };
})();
