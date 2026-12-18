


// ============================================================================
// SAMYAK UNIFIED MASTER v8.0.0 — CLIENT WORKSPACE MODULE
//   1. 4 Restored Department Working Desks (Counselor, Due Team, Audit Team +
//      AuditorPowersV228, Feedback Desk) with Action Items, Dropdowns & Comments
//   2. Classic Due / Admission Form Mode Toggler (Cash -> Cash Given To & ZERO UTR;
//      Digital -> Single Optional UTR & Single Optional Receipt; Multi-Course Sibling Pills)
//   3. Surplus Payment SS Multi-Student Allocation (Inline + Post-Submission Retroactive,
//      strictly enabled ONLY when Fees Received < Payment SS Value!)
//   4. Scheduled (Every 3m) & 1-Click Portal -> Google Sheets Outbox Propagation Bar
// ============================================================================
(function () {
  const S = window.STATE || {};
  S.v800 = S.v800 || {
    deskBucketByTab: { COUNSELOR_DESK: 'ALL', DUE_DESK: 'ALL', AUDIT_DESK: 'ALL', FEEDBACK_DESK: 'ALL' },
    deskBranch: 'ALL',
    deskQ: '',
    deskPage: 1,
    openAuditorPowerEid: '',
    inlineSsRows: [],
    retroPoolData: null,
    retroExtraRows: [{ enrolmentId: '', studentName: '', course: '', balanceDueRs: 0, amountRs: '' }],
    roleAutoRoutedOnce: false
  };

  const esc800 = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const inr800 = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');

  async function get800(url) {
    const ST = window.STATE || S;
    const viewerEm = (ST.bootstrap && ST.bootstrap.viewer && ST.bootstrap.viewer.email) || ST.realEmail || (window.localStorage.getItem('smyk733_real_auth_email') || window.localStorage.getItem('smyk_user_email') || window.localStorage.getItem('samyak_user_email') || window.localStorage.getItem('smyk700_user_email')) || window.localStorage.getItem('smyk_user_email') || '';
    const viewAs = ST.viewAsRole || '';
    let full = url;
    if (viewerEm && !full.includes('email=')) full += (full.includes('?') ? '&' : '?') + `email=${encodeURIComponent(viewerEm)}`;
    if (viewAs && !full.includes('viewAsRole=')) full += (full.includes('?') ? '&' : '?') + `viewAsRole=${encodeURIComponent(viewAs)}`;
    const res = await fetch(full, { headers: viewerEm ? { 'x-samyak-user': viewerEm } : {} });
    return res.json();
  }

  async function post800(url, body) {
    const viewerEm = (S.bootstrap && S.bootstrap.viewer && S.bootstrap.viewer.email) || S.realEmail || '';
    const viewAs = S.viewAsRole || '';
    const payload = Object.assign({ email: viewerEm, viewAsRole: viewAs }, body || {});
    const res = await fetch(url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, viewerEm ? { 'x-samyak-user': viewerEm } : {}),
      body: JSON.stringify(payload)
    });
    return res.json();
  }

  function toast800(msg, isWarn) {
    if (typeof window.showToast === 'function') return window.showToast(msg, isWarn ? 'error' : 'success');
    let box = document.getElementById('smyk700ToastHost');
    if (!box) {
      box = document.createElement('div');
      box.id = 'smyk700ToastHost';
      box.style.cssText = 'position:fixed;bottom:18px;right:132px;max-width:calc(100vw - 148px);z-index:99999;display:flex;flex-direction:column;gap:8px;';
      document.body.appendChild(box);
    }
    const el = document.createElement('div');
    el.style.cssText = `padding:10px 16px;border-radius:11px;font-size:12.5px;font-weight:800;color:#fff;background:${isWarn ? '#dc2626' : '#059669'};box-shadow:0 10px 24px rgba(15,23,42,0.22);`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }



  window.openStudentDeskForIdV800 = function (enrolmentId) {
    const viewer = (S.bootstrap && S.bootstrap.viewer) || {};
    const targetSub = viewer.isAudit ? 'AUDIT_DESK' : (viewer.isDueTeam ? 'DUE_DESK' : 'COUNSELOR_DESK');
    S.v800.deskQ = enrolmentId || '';
    S.v800.deskPage = 1;
    S.v800.deskBucketByTab[targetSub] = 'ALL';
    window.navV700('STUDENTS', targetSub);
  };

  // --------------------------------------------------------------------------
  // 1. CLASSIC FEE FORM MODE TOGGLER (v12.1.20 Scoped: Cash -> Cash Given To; Non-Cash -> UTR + Payment Proof!)
  // --------------------------------------------------------------------------
  window.syncClassicFeeFormModeFieldsV800 = function (formId, optScope) {
    if (formId !== 'DUE_RECEIPT' && formId !== 'NEW_ADMISSION') return;
    const scope = optScope || (typeof window.getActiveFormsScopeRootV12120 === 'function' ? window.getActiveFormsScopeRootV12120() : document) || document;
    const qEl = (sel) => scope.querySelector(sel) || document.querySelector(sel);
    const modeEl = qEl('#smyk751Field_mode');
    const modeVal = modeEl ? String(modeEl.value || '') : 'Cash';
    const isCash = /\bcash\b/i.test(modeVal);
    const isRazorpay = /razorpay/i.test(modeVal);

    const cashWrap = qEl('[data-field-wrap="cashGivenTo"]');
    const utrWrap = qEl('[data-field-wrap="utrNo"]');
    const ssWrap = qEl('[data-field-wrap="ssTotalValueRs"]');
    const payAtWrap = qEl('[data-field-wrap="paymentAtIst"]');
    const utrInput = qEl('#smyk751Field_utrNo');
    const payProofSlot = qEl('[data-att-wrap="paymentScreenshotDataUrl"]');
    const rcptScanSlot = qEl('[data-att-wrap="receiptScanDataUrl"]');
    const rzpWaiverBadge = qEl('[data-rzp-waiver-badge="1"]');

    if (cashWrap) cashWrap.style.display = isCash ? 'flex' : 'none';
    if (utrWrap) utrWrap.style.display = isCash ? 'none' : 'flex';
    if (ssWrap) ssWrap.style.display = isCash ? 'none' : 'flex';
    if (payAtWrap) payAtWrap.style.display = isCash ? 'none' : 'flex';
    if (payProofSlot) payProofSlot.style.display = isCash ? 'none' : 'flex';
    if (rcptScanSlot) rcptScanSlot.style.opacity = isRazorpay ? '0.68' : '1';
    if (rzpWaiverBadge) rzpWaiverBadge.style.display = isRazorpay ? 'inline' : 'none';
    if (isCash && utrInput) utrInput.value = '';

    // Dynamically indicate Next Due Date requirement when Balance > ₹0 on New Admission
    if (formId === 'NEW_ADMISSION') {
      const netVal = Number(((qEl('#smyk751Field_netTotalFeeRs') || {}).value) || 0);
      const paidVal = Number(((qEl('#smyk751Field_paidNowRs') || {}).value) || 0);
      const dueReqBadge = qEl('[data-next-due-req="1"]');
      if (dueReqBadge) dueReqBadge.style.display = (netVal > 0 && netVal - paidVal > 0) ? 'inline' : 'none';
    }
  };

  // Multi-Course / Secondary Mobile Sibling Banner on Student Lookup (e.g., 8290602473 -> 2611-21379 & 2611-21178!)
  const _prevLookupV800 = window.lookupStudentForFormV751;
  window.lookupStudentForFormV751 = async function (optEid) {
    const qRawV12174g = (optEid || ((document.getElementById('smyk751Field_enrolmentId') || {}).value) || '').trim();
    const qVal = typeof window.normalizeStudentIdBoxV12174g === 'function' ? window.normalizeStudentIdBoxV12174g(qRawV12174g) : qRawV12174g; // v12.1.74g
    if (!qVal) return _prevLookupV800 ? _prevLookupV800(optEid) : null;

    const r = await get800(`/api/v735/forms/prefill-student?enrolmentId=${encodeURIComponent(qVal)}`).catch(() => null);
    if (r && r.ok && r.student) {
      const s = r.student;
      window.__smyk760LastPrefilledStu = s;
      window.__smyk800RelatedEnrollments = Array.isArray(r.relatedEnrollments) ? r.relatedEnrollments : [s];
      const setField = (k, v) => { const el = document.getElementById('smyk751Field_' + k); if (el && v != null) el.value = v; };
      setField('enrolmentId', s.enrolmentId);
      setField('studentName', s.studentName);
      setField('branch', s.branch);
      setField('course', s.course);
      if (s.studentEmail) setField('studentEmail', s.studentEmail);
      if (s.faculty && s.faculty !== 'UNASSIGNED') setField('faculty', s.faculty);

      const banner = document.getElementById('smyk751StudentPrefillBanner');
      if (banner) {
        const rel = window.__smyk800RelatedEnrollments;
        banner.innerHTML = `
          <div style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:12px;padding:10px 13px;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div style="font-size:12.8px;color:#1e3a8a;">
                <strong>✅ ${esc800(s.studentName)}</strong> · <code>${esc800(s.enrolmentId)}</code> · <strong>${esc800(s.course)}</strong> (${esc800(s.branch)})
                · Paid: <strong style="color:#059669;">${inr800(s.paidFeeRs)}</strong> / ${inr800(s.totalFeeRs)}
                · Pending Due: <strong style="color:${s.balanceDueRs > 0 ? '#d97706' : '#059669'};">${inr800(s.balanceDueRs)}</strong>
              </div>
            </div>
            ${rel.length > 1 ? `
              <div style="margin-top:8px;padding-top:8px;border-top:1px dashed #93c5fd;display:flex;align-items:center;flex-wrap:wrap;gap:6px;">
                <span style="font-size:11.5px;font-weight:900;color:#1d4ed8;">🔗 ${rel.length} Linked Courses Found on This Mobile / Student:</span>
                ${rel.map( item => `
                  <button type="button" class="btn700 ${item.enrolmentId === s.enrolmentId ? 'btn700-blue' : 'btn700-soft'}" style="padding:3px 9px;font-size:11px;"
                    onclick="window.lookupStudentForFormV751('${esc800(item.enrolmentId)}')">
                    ${esc800(item.enrolmentId)} · ${esc800(item.course)} (Due ${inr800(item.balanceDueRs)})
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }
      if (window.refreshSurplusSsPoolPanelV800) window.refreshSurplusSsPoolPanelV800(S.v751 && S.v751.activeFormId);
      return;
    }
    if (_prevLookupV800) return _prevLookupV800(optEid);
  };

  // --------------------------------------------------------------------------
  // 2. SURPLUS PAYMENT SS MULTI-STUDENT ALLOCATION (INLINE + RETROACTIVE!)
  //    Strictly enabled ONLY when Fees Received < Payment SS Value!
  // --------------------------------------------------------------------------
  window.refreshSurplusSsPoolPanelV800 = function (formId) {
    const host = document.getElementById('smyk800SurplusSsHost');
    if (!host || (formId !== 'DUE_RECEIPT' && formId !== 'NEW_ADMISSION')) return;

    const paid1 = Math.max(0, Math.round(Number(((document.getElementById('smyk751Field_paidNowRs') || {}).value) || 0)));
    const ssVal = Math.max(0, Math.round(Number(((document.getElementById('smyk751Field_ssTotalValueRs') || {}).value) || 0)));

    if (ssVal <= 0 || ssVal <= paid1) {
      S.v800.inlineSsRows = [];
      host.innerHTML = `
        <div style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;padding:8px 12px;font-size:11.8px;color:#475569;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span>💳 <strong>Multi-Student Payment SS Split:</strong> Need to allot one Payment Screenshot across a 2nd / additional student? Enter a <strong>Payment SS Total Value (₹)</strong> higher than <strong>Fees Received Today (₹)</strong> above to unlock splitting.</span>
        </div>
      `;
      return;
    }

    const extraSum = (S.v800.inlineSsRows || []).reduce((acc, r) => acc + Math.max(0, Math.round(Number(r.amountRs || 0))), 0);
    const totalAllotted = paid1 + extraSum;
    const remaining = ssVal - totalAllotted;
    const canAddMore = remaining > 0;
    const rel = (window.__smyk800RelatedEnrollments || []).filter(x => {
      const curEid = ((document.getElementById('smyk751Field_enrolmentId') || {}).value || '').trim();
      return x.enrolmentId !== curEid && !S.v800.inlineSsRows.some(r => r.enrolmentId === x.enrolmentId);
    });

    host.innerHTML = `
      <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:12px 14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div style="font-size:12.5px;color:#14532d;">
            💳 <strong>Surplus Payment SS Pool: ${inr800(ssVal)}</strong>
            · Student 1: <strong>${inr800(paid1)}</strong>
            · Added Students: <strong>${inr800(extraSum)}</strong>
            · <strong style="color:${remaining < 0 ? '#dc2626' : (remaining > 0 ? '#1d4ed8' : '#15803d')};">
                ${remaining < 0 ? `Over-Allotted by ${inr800(Math.abs(remaining))}!` : (remaining > 0 ? `Remaining to Allot: ${inr800(remaining)}` : '✓ 100% SS Value Allotted')}
              </strong>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${rel.length > 0 && canAddMore ? rel.map(sib => `
              <button type="button" class="btn700 btn700-blue" style="padding:4px 10px;font-size:11.3px;"
                onclick="window.addInlineSurplusStudentRowV800('${esc800(sib.enrolmentId)}','${esc800(sib.studentName)}','${esc800(sib.course)}',${Number(sib.balanceDueRs||0)},${Math.min(Math.max(0, remaining), Number(sib.balanceDueRs||remaining))})">
                ⚡ Allot to ${esc800(sib.enrolmentId)} (${esc800(sib.course)})
              </button>
            `).join('') : ''}
            <button type="button" class="btn700 ${canAddMore ? 'btn700-emerald' : 'btn700-soft'}" ${canAddMore ? '' : 'disabled style="opacity:0.6;cursor:not-allowed;"'}
              style="padding:5px 11px;font-size:11.8px;"
              onclick="window.addInlineSurplusStudentRowV800('','','',0,${Math.max(0, remaining)})">
              ${canAddMore ? `➕ Add ${S.v800.inlineSsRows.length === 0 ? '2nd' : 'More'} Student (Up to ${inr800(remaining)})` : '✓ Full SS Amount Allotted'}
            </button>
          </div>
        </div>

        ${(S.v800.inlineSsRows || []).map((row, idx) => `
          <div style="display:grid;grid-template-columns:1.3fr 1.6fr 1fr auto;gap:8px;align-items:center;background:#ffffff;border:1px solid #bbf7d0;border-radius:9px;padding:8px 10px;margin-top:7px;">
            <div style="display:flex;gap:5px;">
              <input id="smyk800InlineEid_${idx}" class="filter700-input" style="min-width:0;flex:1;padding:6px 8px;font-size:12px;"
                placeholder="2nd Student ID / Mobile" value="${esc800(row.enrolmentId || '')}"
                onchange="window.updateInlineSurplusRowFieldV800(${idx},'enrolmentId',this.value)" />
              <button type="button" class="btn700 btn700-blue" style="padding:5px 8px;font-size:11px;" onclick="window.fetchInlineSurplusStudentV800(${idx})">🔍</button>
            </div>
            <div style="font-size:11.8px;color:#334155;">
              ${row.studentName ? `<strong>${esc800(row.studentName)}</strong> · ${esc800(row.course)} <span style="color:#d97706;font-weight:800;">(Due ${inr800(row.balanceDueRs)})</span>` : '<span style="color:#64748b;">Enter Student ID or 10-digit Mobile &amp; click 🔍</span>'}
            </div>
            <input id="smyk800InlineAmt_${idx}" type="number" min="1" class="filter700-input" style="min-width:0;padding:6px 8px;font-size:12px;font-weight:800;"
              placeholder="Allot ₹" value="${row.amountRs || ''}"
              oninput="window.updateInlineSurplusRowFieldV800(${idx},'amountRs',this.value)" />
            <button type="button" class="btn700 btn700-soft" style="padding:5px 8px;font-size:11px;color:#dc2626;" onclick="window.removeInlineSurplusRowV800(${idx})">✕</button>
          </div>
        `).join('')}
      </div>
    `;
  };

  window.addInlineSurplusStudentRowV800 = function (eid, nm, crs, due, suggestedAmt) {
    S.v800.inlineSsRows.push({
      enrolmentId: eid || '',
      studentName: nm || '',
      course: crs || '',
      balanceDueRs: Number(due || 0),
      amountRs: suggestedAmt > 0 ? suggestedAmt : ''
    });
    window.refreshSurplusSsPoolPanelV800(S.v751 && S.v751.activeFormId);
  };

  window.removeInlineSurplusRowV800 = function (idx) {
    S.v800.inlineSsRows.splice(idx, 1);
    window.refreshSurplusSsPoolPanelV800(S.v751 && S.v751.activeFormId);
  };

  window.updateInlineSurplusRowFieldV800 = function (idx, key, val) {
    if (!S.v800.inlineSsRows[idx]) return;
    S.v800.inlineSsRows[idx][key] = val;
    if (key === 'amountRs') window.refreshSurplusSsPoolPanelV800(S.v751 && S.v751.activeFormId);
  };

  window.fetchInlineSurplusStudentV800 = async function (idx) {
    const inp = document.getElementById('smyk800InlineEid_' + idx);
    const q = inp ? String(inp.value || '').trim() : '';
    if (!q) return toast800('Enter Student ID or 10-digit Mobile to fetch.', true);
    const r = await get800(`/api/v735/forms/prefill-student?enrolmentId=${encodeURIComponent(q)}`).catch(() => null);
    if (!r || !r.ok || !r.student) return toast800((r && r.error) || `No student found for ${q}`, true);
    const s = r.student;
    S.v800.inlineSsRows[idx].enrolmentId = s.enrolmentId;
    S.v800.inlineSsRows[idx].studentName = s.studentName;
    S.v800.inlineSsRows[idx].course = s.course;
    S.v800.inlineSsRows[idx].branch = s.branch;
    S.v800.inlineSsRows[idx].balanceDueRs = s.balanceDueRs;
    if (!S.v800.inlineSsRows[idx].amountRs && s.balanceDueRs > 0) {
      const paid1 = Math.max(0, Math.round(Number(((document.getElementById('smyk751Field_paidNowRs') || {}).value) || 0)));
      const ssVal = Math.max(0, Math.round(Number(((document.getElementById('smyk751Field_ssTotalValueRs') || {}).value) || 0)));
      const otherExtra = S.v800.inlineSsRows.reduce((acc, x, i) => i === idx ? acc : acc + Math.max(0, Math.round(Number(x.amountRs || 0))), 0);
      const rem = Math.max(0, ssVal - paid1 - otherExtra);
      if (rem > 0) S.v800.inlineSsRows[idx].amountRs = Math.min(rem, s.balanceDueRs);
    }
    window.refreshSurplusSsPoolPanelV800(S.v751 && S.v751.activeFormId);
  };

  window.collectInlineSurplusAllocationsV800 = function (payload) {
    const rows = (S.v800.inlineSsRows || []).filter(r => String(r.enrolmentId || '').trim() || Number(r.amountRs || 0) > 0);
    if (!rows.length) return { allocations: [] };
    const paid1 = Math.max(0, Math.round(Number(payload.paidNowRs || 0)));
    const ssVal = Math.max(0, Math.round(Number(payload.ssTotalValueRs || 0)));
    if (ssVal <= paid1) {
      return { error: 'Adding a 2nd student is only allowed when Student 1 Fee Received is less than the Payment SS Total Value.' };
    }
    let extraSum = 0;
    const clean = [];
    for (const r of rows) {
      const eid = String(r.enrolmentId || '').trim();
      const amt = Math.max(0, Math.round(Number(r.amountRs || 0)));
      if (!eid || amt <= 0) return { error: 'Please fill Student ID and Amount (> ₹0) for each added student row (or remove unused rows).' };
      extraSum += amt;
      clean.push({ enrolmentId: eid, studentName: r.studentName || '', course: r.course || '', branch: r.branch || '', amountRs: amt });
    }
    if (paid1 + extraSum > ssVal) {
      return { error: `Total allotted (₹${(paid1 + extraSum).toLocaleString('en-IN')}) exceeds Payment SS Value (₹${ssVal.toLocaleString('en-IN')}).` };
    }
    return { allocations: clean };
  };

  // Retroactive Drawer (Allot Remaining SS Balance EVEN AFTER Form Was Already Filled Earlier!)
  window.openRetroactiveSsPoolDrawerV800 = function (prefillRef, targetHostId) {
    const host = document.getElementById(targetHostId || 'smyk800RetroSsDrawerHost') || document.getElementById('smyk800SfRetroSsHost');
    if (!host) return;
    host.innerHTML = `
      <div class="card700" style="border:2px solid #2563eb;background:#f8fafc;padding:13px 15px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div>
            <strong style="font-size:14px;color:#1e3a8a;">🔗 Allot Remaining Balance from an Already-Filled Payment SS / UTR / Receipt</strong>
            <div style="font-size:11.8px;color:#475569;">Already submitted Student 1's form earlier, and the Payment Screenshot has remaining unallotted money? Look up that Form ID, 12-Digit UTR, or Receipt # below to allot to a 2nd / more student.</div>
          </div>
          <button type="button" class="btn700 btn700-soft" style="padding:4px 9px;font-size:11.5px;" onclick="this.closest('.card700').parentElement.innerHTML=''">✕ Close</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
          <input id="smyk800RetroRefInput" class="filter700-input" style="flex:1;min-width:220px;" value="${esc800(prefillRef || '')}" placeholder="Enter Existing Form ID (e.g. DUE-18135), 12-Digit UTR, or Receipt # (e.g. 6720)..." onkeydown="if(event.key==='Enter')window.lookupRetroSsPoolV800()" />
          <button type="button" class="btn700 btn700-blue" onclick="window.lookupRetroSsPoolV800()">🔍 Check Payment SS Pool</button>
        </div>
        <div id="smyk800RetroPoolBody"></div>
      </div>
    `;
    if (prefillRef) window.lookupRetroSsPoolV800();
  };

  window.openRetroactiveSsPoolForFormV800 = function (formId) {
    window.openRetroactiveSsPoolDrawerV800(formId, 'smyk800SfRetroSsHost');
    const el = document.getElementById('smyk800SfRetroSsHost');
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  window.lookupRetroSsPoolV800 = async function () {
    const q = (((document.getElementById('smyk800RetroRefInput') || {}).value) || '').trim();
    const body = document.getElementById('smyk800RetroPoolBody');
    if (!q || !body) return;
    body.innerHTML = '<div style="font-size:12px;color:#475569;">Checking Payment SS Pool...</div>';
    const r = await get800(`/api/v80/ss-pool/lookup?ref=${encodeURIComponent(q)}`);
    if (!r || !r.ok || !r.found) {
      body.innerHTML = `<div style="padding:9px 12px;background:#fef2f2;border:1px solid #fecaca;border-radius:9px;color:#991b1b;font-size:12px;font-weight:700;">${esc800((r && (r.message || r.error)) || 'No matching submitted payment form found.')}</div>`;
      return;
    }
    S.v800.retroPoolData = r;
    if (!S.v800.retroExtraRows || !S.v800.retroExtraRows.length) {
      S.v800.retroExtraRows = [{ enrolmentId: '', studentName: '', course: '', balanceDueRs: 0, amountRs: r.remainingPoolRs > 0 ? r.remainingPoolRs : '' }];
    }
    window.renderRetroPoolBodyV800();
  };

  window.renderRetroPoolBodyV800 = function () {
    const body = document.getElementById('smyk800RetroPoolBody');
    const r = S.v800.retroPoolData;
    if (!body || !r) return;
    const ssInputEl = document.getElementById('smyk800RetroSsTotalInput');
    const ssTotal = ssInputEl ? Math.max(0, Math.round(Number(ssInputEl.value || r.ssTotalValueRs))) : r.ssTotalValueRs;
    const newAllocSum = (S.v800.retroExtraRows || []).reduce((acc, x) => acc + Math.max(0, Math.round(Number(x.amountRs || 0))), 0);
    const remBeforeNew = Math.max(0, ssTotal - r.allottedTotalRs);
    const remAfterNew = ssTotal - r.allottedTotalRs - newAllocSum;
    const unlocked = ssTotal > r.allottedTotalRs;

    body.innerHTML = `
      <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:10px;padding:11px 13px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:9px;">
          <div style="font-size:12.3px;color:#0f172a;">
            <strong>Anchor Form:</strong> <code>${esc800(r.anchorFormId)}</code> · <strong>Mode:</strong> ${esc800(r.mode)}
            ${r.receiptNo ? ` · <strong>Rcpt #:</strong> <code>${esc800(r.receiptNo)}</code>` : ''}
            ${r.utrNo ? ` · <strong>UTR:</strong> <code>${esc800(r.utrNo)}</code>` : ''}
            · <strong>Earlier Allotted:</strong> <span style="color:#059669;font-weight:900;">${inr800(r.allottedTotalRs)}</span>
          </div>
          <label style="font-size:12px;font-weight:800;color:#1e3a8a;display:flex;align-items:center;gap:6px;">
            Verified Payment SS Total Value (₹):
            <input id="smyk800RetroSsTotalInput" type="number" class="filter700-input" style="width:125px;padding:5px 8px;font-weight:900;"
              value="${ssTotal}" oninput="window.STATE.v800.retroPoolData.ssTotalValueRs=Number(this.value||0);window.renderRetroPoolBodyV800()" />
          </label>
        </div>

        <div style="font-size:11.8px;color:#334155;margin-bottom:9px;">
          <strong>Earlier Student Allotment(s) on This SS:</strong>
          ${(r.allocations || []).map(a => `<span style="display:inline-block;background:#eff6ff;color:#1d4ed8;padding:2px 8px;border-radius:6px;margin:2px 4px;font-weight:700;">${esc800(a.enrolmentId || a.formId)} · ${esc800(a.studentOrTitle)} · ${inr800(a.amountRs)}</span>`).join('')}
        </div>

        ${!unlocked ? `
          <div style="padding:9px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:9px;color:#92400e;font-size:12px;font-weight:700;">
            🔒 All ${inr800(r.allottedTotalRs)} currently declared on this Payment SS is already allotted. Adding a 2nd/more student is only allowed when earlier Fees Received (${inr800(r.allottedTotalRs)}) is less than the Payment SS Total Value — if the screenshot actually shows a larger combined payment, enter that verified SS Total Value above.
          </div>
        ` : `
          <div style="padding:10px 12px;background:#f0fdf4;border:1px solid #86efac;border-radius:9px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <strong style="font-size:12.5px;color:#14532d;">✅ Remaining Unallotted Balance Available: ${inr800(remBeforeNew)} (Remaining after below: ${inr800(Math.max(0, remAfterNew))})</strong>
              <button type="button" class="btn700 btn700-soft" ${remAfterNew > 0 ? '' : 'disabled style="opacity:0.55;"'} style="padding:4px 10px;font-size:11.3px;"
                onclick="window.STATE.v800.retroExtraRows.push({enrolmentId:'',studentName:'',course:'',balanceDueRs:0,amountRs:${Math.max(0, remAfterNew)}});window.renderRetroPoolBodyV800()">
                ➕ Add Another Student
              </button>
            </div>
            ${(S.v800.retroExtraRows || []).map((er, idx) => `
              <div style="display:grid;grid-template-columns:1.3fr 1.6fr 1fr auto;gap:8px;align-items:center;background:#fff;padding:7px 9px;border-radius:8px;border:1px solid #bbf7d0;margin-bottom:6px;">
                <div style="display:flex;gap:5px;">
                  <input id="smyk800RetroEid_${idx}" class="filter700-input" style="min-width:0;flex:1;padding:5px 8px;font-size:12px;" placeholder="2nd Student ID / Mobile" value="${esc800(er.enrolmentId || '')}" onchange="window.STATE.v800.retroExtraRows[${idx}].enrolmentId=this.value" />
                  <button type="button" class="btn700 btn700-blue" style="padding:4px 8px;font-size:11px;" onclick="window.fetchRetroStudentV800(${idx})">🔍</button>
                </div>
                <div style="font-size:11.8px;">${er.studentName ? `<strong>${esc800(er.studentName)}</strong> · ${esc800(er.course)} (Due ${inr800(er.balanceDueRs)})` : '<span style="color:#64748b;">Lookup student</span>'}</div>
                <input type="number" min="1" class="filter700-input" style="min-width:0;padding:5px 8px;font-size:12px;font-weight:800;" placeholder="Allot ₹" value="${er.amountRs || ''}" oninput="window.STATE.v800.retroExtraRows[${idx}].amountRs=this.value" />
                ${S.v800.retroExtraRows.length > 1 ? `<button type="button" class="btn700 btn700-soft" style="padding:4px 7px;font-size:11px;" onclick="window.STATE.v800.retroExtraRows.splice(${idx},1);window.renderRetroPoolBodyV800()">✕</button>` : '<span></span>'}
              </div>
            `).join('')}
            <div style="display:flex;justify-content:flex-end;margin-top:8px;">
              <button type="button" class="btn700 btn700-emerald" onclick="window.submitRetroSsAllocationV800()">✅ Save Surplus SS Allotment &amp; Propagate to Ledger + Sheets</button>
            </div>
          </div>
        `}
      </div>
    `;
  };

  window.fetchRetroStudentV800 = async function (idx) {
    const el = document.getElementById('smyk800RetroEid_' + idx);
    const q = el ? String(el.value || '').trim() : '';
    if (!q) return;
    const r = await get800(`/api/v735/forms/prefill-student?enrolmentId=${encodeURIComponent(q)}`).catch(() => null);
    if (!r || !r.ok || !r.student) return toast800((r && r.error) || 'Student not found', true);
    const s = r.student;
    S.v800.retroExtraRows[idx] = Object.assign(S.v800.retroExtraRows[idx] || {}, {
      enrolmentId: s.enrolmentId,
      studentName: s.studentName,
      course: s.course,
      balanceDueRs: s.balanceDueRs,
      amountRs: S.v800.retroExtraRows[idx].amountRs || Math.min(s.balanceDueRs, Math.max(0, (S.v800.retroPoolData.ssTotalValueRs || 0) - (S.v800.retroPoolData.allottedTotalRs || 0)))
    });
    window.renderRetroPoolBodyV800();
  };

  window.submitRetroSsAllocationV800 = async function () {
    const r = S.v800.retroPoolData;
    if (!r) return;
    const ssVal = Math.max(0, Math.round(Number(((document.getElementById('smyk800RetroSsTotalInput') || {}).value) || r.ssTotalValueRs || 0)));
    const allocs = (S.v800.retroExtraRows || []).map(x => ({
      enrolmentId: String(x.enrolmentId || '').trim(),
      amountRs: Math.max(0, Math.round(Number(x.amountRs || 0)))
    })).filter(x => x.enrolmentId && x.amountRs > 0);
    if (!allocs.length) return toast800('Please select at least one student and enter an allotment amount (> ₹0).', true);

    const res = await post800('/api/v80/ss-pool/allocate', {
      ref: r.anchorFormId,
      ssTotalValueRs: ssVal,
      allocations: allocs
    });
    if (!res || !res.ok) return toast800((res && res.error) || 'Could not allot surplus SS balance', true);
    toast800(`✅ Allotted surplus Payment SS across ${allocs.length} additional student(s) & queued for Google Sheets sync!`);
    S.v800.retroPoolData = res;
    S.v800.retroExtraRows = [{ enrolmentId: '', studentName: '', course: '', balanceDueRs: 0, amountRs: res.remainingPoolRs || '' }];
    window.renderRetroPoolBodyV800();
    if (S.activeTab === 'STUDENTS' && S.subTab.STUDENTS === 'SUBMITTED_FORMS') {
      setTimeout(() => window.renderActiveStage(), 400);
    }
  };

  // --------------------------------------------------------------------------
  // 3. PORTAL -> GOOGLE SHEETS SCHEDULED OUTBOX PROPAGATION RIBBON
  // --------------------------------------------------------------------------
  const _origRenderSfV800 = window.renderSubmittedForms30dUnsettledV751;
  if (typeof _origRenderSfV800 === 'function') {
    window.renderSubmittedForms30dUnsettledV751 = async function () {
      const out = await _origRenderSfV800.apply(this, arguments);
      await window.mountSheetsSyncBannerV800('smyk800SheetsSyncBannerHost');
      return out;
    };
  }
  window.mountSheetsSyncBannerV800 = async function (hostId) {
    const host = document.getElementById(hostId);
    if (!host) return;
    const st = await get800('/api/v80/sheets-sync/status').catch(() => null);
    if (!st || !st.ok) return;
    const c = st.counts || {};
    const pend = (c.queuedPending || 0) + (c.retryBackoff || 0);
    const dead = (c.failedNeedsFn || 0) + (c.deadLetter || 0);
    const isAlert = dead > 0;
    host.innerHTML = `
      <div style="background:${isAlert ? '#fef2f2' : '#f0fdf4'};border:1.5px solid ${isAlert ? '#fca5a5' : '#86efac'};border-radius:12px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div style="font-size:12.2px;color:${isAlert ? '#991b1b' : '#14532d'};">
          ${isAlert ? '🚨 <strong>Sev-1 Sheets Outbox Attention Needed</strong>' : '📗 <strong>Sev-1 Protected Portal → Admissions-2026, 2026 Fees Received &amp; Hisab Kitab Live Mirror</strong>'}
          · Single Student Master: <strong>Admissions-2026</strong> (Retired Student Sheet Blocked ✓)
          · Outbox: <strong>${c.totalTracked || 0}</strong> (Synced: <strong>${c.synced || 0}</strong> · Micro-Batch Draining: <strong>${pend}</strong>)
          · Last Sweep: <strong>${esc800(st.lastSweepAtIst || 'Just now')}</strong>
        </div>
        <button type="button" class="btn700 ${isAlert ? 'btn700-rose' : 'btn700-emerald'}" style="padding:5px 12px;font-size:11.8px;" onclick="window.triggerSheetsOutboxSyncNowV800('${esc800(hostId)}')">
          🔄 Sync Pending to Admissions-2026 &amp; Fees Sheet Now
        </button>
      </div>
    `;
  };

  window.triggerSheetsOutboxSyncNowV800 = async function (hostId) {
    toast800('🔄 Propagating pending portal forms & desk updates to Google Sheets...');
    const r = await post800('/api/v80/sheets-sync/run-now', {});
    if (!r || !r.ok) return toast800((r && r.error) || 'Sync check failed', true);
    toast800(`✅ Google Sheets Outbox Sweep Complete (${(r.sweep && r.sweep.sweptAtIst) || 'Done'} · Tracked: ${r.totalTracked})!`);
    if (hostId) window.mountSheetsSyncBannerV800(hostId);
  };

  // --------------------------------------------------------------------------
  // 4. RESTORED 4 DEPARTMENT WORKING DESKS (COUNSELOR / DUE / AUDIT / FEEDBACK)
  // --------------------------------------------------------------------------
  window.renderRestoredDepartmentDeskV800 = async function (container, subTab, viewer, bs) {
    const deskMap = { COUNSELOR_DESK: 'COUNSELOR', DUE_DESK: 'DUE', AUDIT_DESK: 'AUDIT', FEEDBACK_DESK: 'FEEDBACK' };
    const desk = deskMap[subTab] || 'COUNSELOR';
    const bucket = S.v800.deskBucketByTab[subTab] || 'ALL';
    const br = S.v800.deskBranch || 'ALL';
    const q = S.v800.deskQ || '';
    const page = S.v800.deskPage || 1;

    const data = await get800(`/api/v80/student-desks?desk=${desk}&bucket=${encodeURIComponent(bucket)}&branch=${encodeURIComponent(br)}&q=${encodeURIComponent(q)}&page=${page}&pageSize=25`);
    if (!data || !data.ok) {
      container.innerHTML = `<div class="card700">Could not load ${desk} Desk.</div>`;
      return;
    }

    const dd = data.dropdowns || {};
    const rows = data.rows || [];
    const allowedBranches = (!viewer.canViewAllBranches && viewer.allowedBranches && viewer.allowedBranches.length)
      ? viewer.allowedBranches
      : ((bs && bs.allBranchesList) || []);

    const deskTitles = {
      COUNSELOR: ['👩‍💼 Counselor Action Desk — Per-Student Calls, Course %, Book, Dispositions & Comments', 'Live Multi-Row Working Queue · Zero-Due Gate enforced on Course Over · Inline Calls, Follow-Ups & Comments'],
      DUE: ['📞 Due Team Working Desk — Expert Confirmations, Follow-Up Calls, Dispositions & Comments', 'Live Multi-Row Working Queue · Inline Due Comments, Promise Dates & 2-Step Cancel Verification'],
      AUDIT: ['🔍 Audit Team Working Desk & AuditorPowersV228 — Status Dropdown, Comments, Send-Back SS & Faculty/Profile Healer', 'Live Multi-Row Working Queue · Hard Financial Firewall Active (Fee columns read-only for Audit)'],
      FEEDBACK: ['⭐ Student Feedback & Class Quality Desk — Ratings, Class Status & Academic Notes', 'Live Multi-Row Working Queue · Track batch quality, trainer feedback & academic escalations']
    };
    const [titleTxt, subTxt] = deskTitles[desk] || deskTitles.COUNSELOR;

    container.innerHTML = `
      <div class="card700" style="padding:14px 16px;margin-bottom:12px;border-top:4px solid ${desk === 'AUDIT' ? '#7c3aed' : (desk === 'DUE' ? '#d97706' : (desk === 'FEEDBACK' ? '#0284c7' : '#059669'))};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <h2 style="margin:0;font-size:18px;font-weight:900;">${esc800(titleTxt)}</h2>
            <div style="font-size:12px;color:#475569;margin-top:2px;">${esc800(subTxt)} · Showing <strong>${(data.totalMatched || 0).toLocaleString('en-IN')}</strong> students · Open Due in View: <strong style="color:#d97706;">${inr800(data.totalDueRs || 0)}</strong></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn700 btn700-blue" style="font-size:11.8px;" onclick="window.openWorkingLogsModalV852 && window.openWorkingLogsModalV852('','${desk}')">📜 ${desk} Working Logs &amp; Timestamps</button>
            <button type="button" class="btn700 btn700-emerald" style="font-size:11.8px;" onclick="window.openOperationalFormV751('DUE_RECEIPT')">💰 Classic Due Form</button>
            <button type="button" class="btn700 btn700-soft" style="font-size:11.8px;" onclick="window.navV700('STUDENTS','DIRECTORY')">🎓 360° Directory</button>
          </div>
        </div>

        <div class="preset700-strip" style="gap:6px;margin-bottom:10px;">
          ${(data.buckets || []).map(b => `
            <button type="button" class="preset700-pill ${bucket === b.id ? 'active' : ''}" style="padding:5px 11px;font-size:11.5px;"
              onclick="window.STATE.v800.deskBucketByTab['${subTab}']='${esc800(b.id)}';window.STATE.v800.deskPage=1;window.renderActiveStage()">
              ${esc800(b.label)} (${(b.count || 0).toLocaleString('en-IN')})
            </button>
          `).join('')}
        </div>

        <div class="filter700-bar" style="padding:8px 10px;gap:8px;">
          <input id="smyk800DeskQ" class="filter700-input" placeholder="Search Name, Enrolment ID, Primary or Secondary Mobile (e.g. 8290602473), Course, Comment..." value="${esc800(q)}"
            onkeydown="if(event.key==='Enter'){window.STATE.v800.deskQ=this.value;window.STATE.v800.deskPage=1;window.renderActiveStage();}" />
          <select class="filter700-select" onchange="window.STATE.v800.deskBranch=this.value;window.STATE.v800.deskPage=1;window.renderActiveStage()">
            <option value="ALL">${viewer.canViewAllBranches ? '🌐 All Network Branches' : '📍 All My Permitted Branches'}</option>
            ${viewer.canViewAllBranches ? `
              <option value="BRAND_OWNED_27" ${br === 'BRAND_OWNED_27' ? 'selected' : ''}>🏢 Brand-Owned Centers</option>
              <option value="PARTNER_148" ${br === 'PARTNER_148' ? 'selected' : ''}>🤝 Partner Centers</option>
            ` : ''}
            ${allowedBranches.map(bName => `<option value="${esc800(bName)}" ${br === bName ? 'selected' : ''}>${esc800(bName)}</option>`).join('')}
          </select>
          <button type="button" class="btn700 btn700-blue" onclick="window.STATE.v800.deskQ=(document.getElementById('smyk800DeskQ')||{}).value||'';window.STATE.v800.deskPage=1;window.renderActiveStage()">🔍 Search</button>
          ${(q || br !== 'ALL' || bucket !== 'ALL') ? `<button type="button" class="btn700 btn700-soft" onclick="window.STATE.v800.deskQ='';window.STATE.v800.deskBranch='ALL';window.STATE.v800.deskBucketByTab['${subTab}']='ALL';window.STATE.v800.deskPage=1;window.renderActiveStage()">↺ Reset</button>` : ''}
        </div>
      </div>

      <datalist id="smyk800CanonicalFacultyList">
        ${(data.canonicalFacultySample || []).map(f => `<option value="${esc800(f)}"></option>`).join('')}
      </datalist>

      <div id="smyk833DeskTimelineHost"></div>
      <div class="tbl700-wrap">
        <table class="tbl700">
          <thead>
            <tr>
              <th>Student &amp; Branch</th>
              <th>Course, Faculty &amp; Fee</th>
              <th>Phone</th>
              <th>${desk === 'COUNSELOR' ? 'Course %, Book &amp; Disposition' : (desk === 'DUE' ? '[DUE] Expert Conf &amp; Expert' : (desk === 'AUDIT' ? '[AUDIT] Status &amp; Auditor' : '[FEEDBACK] Class &amp; Rating'))}</th>
              <th>${desk === 'AUDIT' ? 'Faculty / Profile Check (V228)' : 'Next Follow-Up Date (Only)'}</th>
              <th>Inline Comments / Call Notes</th>
              <th>Save &amp; Quick Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(s => {
              const eid = s.enrolmentId;
              const unm = S.unmaskedPhones && S.unmaskedPhones[eid];
              const cd = s.counselorDesk || {};
              const dud = s.dueDesk || {};
              const ad = s.auditDesk || {};
              const fd = s.feedbackDesk || {};
              const isPowerOpen = S.v800.openAuditorPowerEid === eid;

              return `
                <tr>
                  <td style="min-width:175px;">
                    <strong>${esc800(s.studentName)}</strong>
                    <div style="font-size:11px;color:#1d4ed8;"><code>${esc800(eid)}</code> · ${esc800(s.admissionDate)}</div>
                    <div style="font-size:11px;color:#475569;">${esc800(s.branch)} ${s.isXferClosedBranch ? `<span class="smyk835-xfer-pill">⇄ X-FER</span>` : ''}</div>
                    <div style="font-size:10.5px;color:#0f766e;font-weight:700;">Counselor: ${esc800(s.counselor || 'Branch Desk')}</div>
                  </td>
                  <td style="min-width:170px;">
                    <strong>${esc800(s.course)}</strong>
                    <div style="font-size:11px;color:#475569;">Trainer: <strong>${esc800(s.faculty || 'UNASSIGNED')}</strong>${s.faculty2 ? ` · 2nd: ${esc800(s.faculty2)}` : ''}</div>
                    <div style="font-size:11.5px;margin-top:2px;">Paid <strong style="color:#059669;">${inr800(s.paidFeeRs)}</strong> / ${inr800(s.totalFeeRs)} · <strong style="color:${s.balanceDueRs > 0 ? '#d97706' : '#059669'};">${s.balanceDueRs > 0 ? 'Due ' + inr800(s.balanceDueRs) : '✓ ₹0 Due'}</strong></div>
                  </td>
                  <td style="min-width:120px;">
                    ${unm ? `<strong style="color:#059669;">📞 ${esc800(unm)}</strong>` : `<button type="button" class="btn700 btn700-soft" style="padding:4px 8px;font-size:11px;" onclick="window.unmaskStudentPhoneV700('${esc800(eid)}')">${esc800(s.mobileMasked)} 🔓</button>`}
                    ${s.secondaryMobileMasked ? `<div style="font-size:10.5px;color:#64748b;margin-top:3px;">2nd: ${esc800(s.secondaryMobileMasked)}</div>` : ''}
                  </td>
                  <td style="min-width:185px;">
                    ${desk === 'COUNSELOR' ? `
                      <div style="display:flex;gap:4px;margin-bottom:5px;">
                        <select id="smyk800Pct_${esc800(eid)}" class="filter700-select" style="padding:4px 6px;font-size:11.5px;flex:1;" title="% Course">
                          <option value="">% Course</option>
                          ${(dd.pctCourse || []).map(o => `<option value="${esc800(o)}" ${cd.pctCourse === o ? 'selected' : ''}>${esc800(o)}</option>`).join('')}
                        </select>
                        <select id="smyk800Book_${esc800(eid)}" class="filter700-select" style="padding:4px 6px;font-size:11.5px;flex:1;" title="Book Given?">
                          <option value="">Book?</option>
                          ${(dd.bookGiven || []).map(o => `<option value="${esc800(o)}" ${cd.bookGiven === o ? 'selected' : ''}>Book: ${esc800(o)}</option>`).join('')}
                        </select>
                      </div>
                      <select id="smyk800CConf_${esc800(eid)}" class="filter700-select" style="width:100%;padding:5px 7px;font-size:11.8px;font-weight:700;">
                        <option value="">— Counselor Confirmation —</option>
                        ${(dd.counselorConf || []).map(o => `<option value="${esc800(o)}" ${cd.counselorConf === o ? 'selected' : ''}>${esc800(o)}</option>`).join('')}
                      </select>
                    ` : desk === 'DUE' ? `
                      <select id="smyk800DConf_${esc800(eid)}" class="filter700-select" style="width:100%;padding:5px 7px;font-size:11.8px;font-weight:800;margin-bottom:5px;">
                        <option value="">— [DUE] Expert Confirmation —</option>
                        ${(dd.dueExpertConf || []).map(o => `<option value="${esc800(o)}" ${dud.expertConf === o ? 'selected' : ''}>${esc800(o)}</option>`).join('')}
                      </select>
                      <div style="font-size:10.8px;color:#475569;">Expert: <strong>${esc800(dud.expertName || viewer.displayName || 'Due Team')}</strong>${cd.counselorConf ? ` · Couns: <span style="color:#1d4ed8;">${esc800(cd.counselorConf)}</span>` : ''}</div>
                    ` : desk === 'AUDIT' ? `
                      <select id="smyk800AStat_${esc800(eid)}" class="filter700-select" style="width:100%;padding:5px 7px;font-size:11.8px;font-weight:800;margin-bottom:5px;">
                        ${(dd.auditStatus || []).map(o => `<option value="${esc800(o)}" ${ad.auditStatus === o ? 'selected' : ''}>${esc800(o)}</option>`).join('')}
                      </select>
                      <div style="font-size:10.8px;color:#475569;">Auditor: <strong>${esc800(ad.auditedBy || viewer.displayName || 'Audit Desk')}</strong></div>
                    ` : `
                      <select id="smyk800FbCls_${esc800(eid)}" class="filter700-select" style="width:100%;padding:4px 6px;font-size:11.5px;margin-bottom:5px;">
                        <option value="">— Class Status —</option>
                        ${(dd.feedbackClassStatus || []).map(o => `<option value="${esc800(o)}" ${fd.classStatus === o ? 'selected' : ''}>${esc800(o)}</option>`).join('')}
                      </select>
                      <select id="smyk800FbOvr_${esc800(eid)}" class="filter700-select" style="width:100%;padding:4px 6px;font-size:11.5px;font-weight:700;">
                        <option value="">— Overall Rating —</option>
                        ${(dd.feedbackOverall || []).map(o => `<option value="${esc800(o)}" ${fd.overallFb === o ? 'selected' : ''}>${esc800(o)}</option>`).join('')}
                      </select>
                    `}
                  </td>
                  <td style="min-width:150px;">
                    ${desk === 'AUDIT' ? `
                      <input id="smyk800AFac1_${esc800(eid)}" list="smyk800CanonicalFacultyList" class="filter700-input" style="width:100%;min-width:0;padding:5px 7px;font-size:11.5px;margin-bottom:4px;"
                        placeholder="Main Faculty (207+ IDs)" value="${esc800(s.faculty === 'UNASSIGNED' ? '' : s.faculty)}" />
                      <button type="button" class="btn700 btn700-soft" style="width:100%;padding:4px 7px;font-size:11px;justify-content:center;"
                        onclick="window.STATE.v800.openAuditorPowerEid=(window.STATE.v800.openAuditorPowerEid==='${esc800(eid)}'?'':'${esc800(eid)}');window.renderActiveStage()">
                        🛠️ ${isPowerOpen ? 'Close Profile Editor' : 'AuditorPowersV228 Profile'}
                      </button>
                      <div class="smyk835-autostamp-badge" title="Audit Verification Timestamp & Auditor Attribution">
                        🕒 ${esc800(ad.lastUpdatedAtIst || ad.dateAndNotes || 'Auto-stamps on save')}
                      </div>
                    ` : `
                      <label style="display:block;font-size:10.5px;font-weight:800;color:#1e40af;margin-bottom:2px;">📅 Next Follow-Up Date</label>
                      <input id="smyk800Fup_${esc800(eid)}" type="date" class="filter700-input" style="width:100%;min-width:0;padding:5px 7px;font-size:11.5px;"
                        value="${esc800((desk === 'DUE' ? dud.followUpDate : (desk === 'FEEDBACK' ? (fd.followUpDate || cd.followUpDate) : cd.followUpDate)) || '')}" title="Enter Next Follow-Up Date only" />
                      <div class="smyk835-autostamp-badge" title="Read-only automatic timestamp recorded whenever a fee/disposition dropdown or comment is saved">
                        🕒 ${esc800((desk === 'DUE' ? (dud.lastUpdatedAtIst || dud.lastCalledOn) : (desk === 'FEEDBACK' ? (fd.lastUpdatedAtIst || fd.calledOn) : (cd.lastUpdatedAtIst || cd.updatedOn || cd.lastCalledOn))) || 'Auto-stamps on save')}
                      </div>
                    `}
                  </td>
                  <td style="min-width:245px;">
                    <textarea id="smyk800Cmt_${esc800(eid)}" rows="2" class="filter700-input" style="width:100%;min-width:0;padding:6px 8px;font-size:11.8px;resize:vertical;"
                      placeholder="${desk === 'AUDIT' ? 'Enter Audit Verification / Sendback-for-SS comment...' : (desk === 'DUE' ? 'Enter Due call comment / promise note...' : 'Enter Counselor call update / student note...')}">${esc800(desk === 'AUDIT' ? (ad.importantNotes || '') : (desk === 'DUE' ? (dud.dueComments || '') : (desk === 'FEEDBACK' ? (fd.comments || '') : (cd.dueComments || cd.comments || ''))))}</textarea>
                    ${desk !== 'COUNSELOR' && (cd.dueComments || cd.comments) ? `<div style="font-size:10.4px;color:#047857;margin-top:2px;">👩‍💼 Couns${cd.dueCalledBy ? ' (' + esc800(cd.dueCalledBy) + ')' : ''}: ${esc800(cd.dueComments || cd.comments)}${cd.lastUpdatedAtIst ? ' · 🕒 ' + esc800(cd.lastUpdatedAtIst) : ''}</div>` : ''}
                    ${desk !== 'DUE' && (dud.dueComments || dud.expertConf) ? `<div style="font-size:10.4px;color:#b45309;margin-top:2px;">📞 Due${dud.expertName ? ' (' + esc800(dud.expertName) + ')' : ''}: ${esc800(dud.dueComments || dud.expertConf)}${dud.lastUpdatedAtIst ? ' · 🕒 ' + esc800(dud.lastUpdatedAtIst) : ''}</div>` : ''}
                    ${desk !== 'AUDIT' && (ad.importantNotes || ad.auditedBy) ? `<div style="font-size:10.4px;color:#6d28d9;margin-top:2px;">🔍 Audit${ad.auditedBy ? ' (' + esc800(ad.auditedBy) + ')' : ''}: ${esc800(ad.importantNotes || ad.auditStatus)}${ad.lastUpdatedAtIst ? ' · 🕒 ' + esc800(ad.lastUpdatedAtIst) : ''}</div>` : ''}
                    ${Array.isArray(s.workingHistory) && s.workingHistory.length ? `<div style="margin-top:3px;border-top:1px dashed #cbd5e1;padding-top:3px;">${s.workingHistory.slice(0, 2).map(h => `<div style="font-size:10.2px;color:#334155;line-height:1.3;">🕒 <strong>${esc800(h.tsIst || '')}</strong> · [${esc800(h.dept || '')}] ${esc800(h.staffName || '')}: ${esc800(h.newValue || '')}</div>`).join('')}${s.workingHistory.length > 2 ? `<button type="button" style="margin-top:2px;border:none;background:none;padding:0;color:#1d4ed8;font-size:10.3px;font-weight:800;cursor:pointer;text-decoration:underline;" onclick="window.openWorkingLogsModalV852 && window.openWorkingLogsModalV852('${esc800(eid)}','ALL')">📜 View all ${s.workingHistory.length} timestamped logs ↗</button>` : ''}</div>` : ''}
                  </td>
                  <td style="min-width:155px;">
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      <button type="button" class="btn700 btn700-emerald" style="padding:5px 10px;font-size:11.5px;"
                        onclick="window.saveDepartmentDeskRowV800('${desk}','${esc800(eid)}')">💾 Save</button>
                      <button type="button" class="btn700 btn700-soft" style="padding:5px 8px;font-size:11.2px;"
                        onclick="window.openUnifiedStudentTimelineV833('${esc800(eid)}','smyk833DeskTimelineHost')">🕒 Timeline</button>
                      ${s.balanceDueRs > 0 ? `<button type="button" class="btn700 btn700-blue" style="padding:5px 9px;font-size:11.3px;" onclick="window.handleSmartDuePayClickV999 ? window.handleSmartDuePayClickV999('${esc800(eid)}','${esc800(s.studentName)}','${esc800(s.course)}','${esc800(s.branch)}',${Number(s.balanceDueRs||0)}) : window.openOperationalFormV751('DUE_RECEIPT','${esc800(eid)}')">💰 Pay</button>${(window.isBrandOwnedStudentVisibleForQrV871 && window.isBrandOwnedStudentVisibleForQrV871(s, viewer)) ? `<button type="button" class="btn700 btn700-violet" style="padding:5px 9px;font-size:11.3px;" title="1-Click Pre-Filled UPI QR & WhatsApp Link" onclick="window.sendStudentRazorpayLinkV710('${esc800(eid)}','${esc800(s.studentName)}','${esc800(s.course)}','${esc800(s.branch)}',${Number(s.balanceDueRs||0)})">⚡ QR</button>` : ''}` : `<button type="button" class="btn700 btn700-soft" style="padding:5px 8px;font-size:11.3px;" onclick="window.openCertForStudentV751('${esc800(eid)}')">🏅 Cert</button>`}
                      ${desk === 'AUDIT' ? `<button type="button" class="btn700 btn700-amber" style="padding:4px 8px;font-size:11px;" onclick="document.getElementById('smyk800AStat_${esc800(eid)}').value='SENDBACK_FOR_SS';window.saveDepartmentDeskRowV800('AUDIT','${esc800(eid)}')">📤 Sendback SS</button>` : ''}
                    </div>
                  </td>
                </tr>
                ${desk === 'AUDIT' && isPowerOpen ? `
                  <tr style="background:#f5f3ff;">
                    <td colspan="7" style="padding:12px 15px;">
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <strong style="font-size:13px;color:#5b21b6;">🛠️ AuditorPowersV228 — Non-Fee Profile, 2nd Faculty &amp; @gmail.com Typo Auto-Healer (<code>${esc800(eid)}</code>)</strong>
                        <span class="sev710-pill sev710-info">🔒 Hard Financial Firewall: Total/Paid/Due Read-Only</span>
                      </div>
                      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-bottom:9px;">
                        <label style="font-size:11.3px;font-weight:800;">Student Name
                          <input id="smyk800ApName_${esc800(eid)}" class="filter700-input" style="width:100%;min-width:0;margin-top:2px;padding:5px 8px;" value="${esc800(s.studentName)}" />
                        </label>
                        <label style="font-size:11.3px;font-weight:800;">Student Email (Auto-Heals @gamil/@gmial)
                          <input id="smyk800ApEmail_${esc800(eid)}" class="filter700-input" style="width:100%;min-width:0;margin-top:2px;padding:5px 8px;" value="${esc800(s.studentEmail || '')}" placeholder="student@gmail.com" />
                        </label>
                        <label style="font-size:11.3px;font-weight:800;">2nd Faculty (Optional)
                          <input id="smyk800ApFac2_${esc800(eid)}" list="smyk800CanonicalFacultyList" class="filter700-input" style="width:100%;min-width:0;margin-top:2px;padding:5px 8px;" value="${esc800(s.faculty2 || '')}" placeholder="2nd Trainer ID" />
                        </label>
                        <label style="font-size:11.3px;font-weight:800;">Course Title
                          <input id="smyk800ApCourse_${esc800(eid)}" class="filter700-input" style="width:100%;min-width:0;margin-top:2px;padding:5px 8px;" value="${esc800(s.course)}" />
                        </label>
                        <label style="font-size:11.3px;font-weight:800;">Batch Slot
                          <input id="smyk800ApSlot_${esc800(eid)}" class="filter700-input" style="width:100%;min-width:0;margin-top:2px;padding:5px 8px;" value="${esc800(s.batchSlot || '')}" />
                        </label>
                      </div>
                      <div style="display:flex;justify-content:flex-end;gap:8px;">
                        <button type="button" class="btn700 btn700-violet" onclick="window.saveAuditorPowersProfileV800('${esc800(eid)}')">✅ Apply AuditorPowersV228 Profile &amp; Heal Email</button>
                      </div>
                    </td>
                  </tr>
                ` : ''}
              `;
            }).join('') || `<tr><td colspan="7" style="padding:20px;text-align:center;color:#64748b;">No students in this action bucket.</td></tr>`}
          </tbody>
        </table>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding:10px 14px;" class="card700">
        <button type="button" class="btn700 btn700-soft" ${data.page <= 1 ? 'disabled' : ''} onclick="window.STATE.v800.deskPage=${data.page - 1};window.renderActiveStage()">← Previous</button>
        <span style="font-size:12.5px;font-weight:800;">Page ${data.page} of ${data.totalPages} · ${(data.totalMatched || 0).toLocaleString('en-IN')} matched</span>
        <button type="button" class="btn700 btn700-soft" ${data.page >= data.totalPages ? 'disabled' : ''} onclick="window.STATE.v800.deskPage=${data.page + 1};window.renderActiveStage()">Next →</button>
      </div>
    `;
  };

  window.saveDepartmentDeskRowV800 = async function (desk, eid) {
    const val = (id) => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
    const cmt = val(`smyk800Cmt_${eid}`);
    const fup = val(`smyk800Fup_${eid}`);

    if (desk === 'AUDIT') {
      const aStat = val(`smyk800AStat_${eid}`) || 'VERIFIED';
      const fac1 = val(`smyk800AFac1_${eid}`);
      const r = await post800('/api/v80/student-desks/auditor-powers', {
        enrolmentId: eid,
        auditStatus: aStat,
        importantNotes: cmt,
        faculty: fac1 || undefined
      });
      if (!r || !r.ok) return toast800((r && r.error) || 'Could not save Audit update', true);
      toast800(`✅ Saved Audit Status (${aStat})${fac1 ? ' & Faculty' : ''} for ${eid}!`);
      return;
    }

    let updates = {};
    if (desk === 'COUNSELOR') {
      updates = {
        pctCourse: val(`smyk800Pct_${eid}`),
        bookGiven: val(`smyk800Book_${eid}`),
        counselorConf: val(`smyk800CConf_${eid}`),
        followUpDate: fup,
        dueComments: cmt,
        comments: cmt
      };
    } else if (desk === 'DUE') {
      updates = {
        expertConf: val(`smyk800DConf_${eid}`),
        followUpDate: fup,
        dueComments: cmt
      };
    } else if (desk === 'FEEDBACK') {
      updates = {
        classStatus: val(`smyk800FbCls_${eid}`),
        overallFb: val(`smyk800FbOvr_${eid}`),
        followUpDate: fup,
        comments: cmt
      };
    }

    const r = await post800('/api/v80/student-desks/update', { enrolmentId: eid, desk, updates });
    if (!r || !r.ok) return toast800((r && r.error) || 'Update blocked by policy gate', true);
    toast800(`✅ Saved ${desk} update for ${eid} (Timestamp auto-recorded · queued for Sheets sync)!`);
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  window.saveAuditorPowersProfileV800 = async function (eid) {
    const val = (id) => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
    const r = await post800('/api/v80/student-desks/auditor-powers', {
      enrolmentId: eid,
      studentName: val(`smyk800ApName_${eid}`),
      studentEmail: val(`smyk800ApEmail_${eid}`),
      faculty: val(`smyk800AFac1_${eid}`) || undefined,
      faculty2: val(`smyk800ApFac2_${eid}`),
      course: val(`smyk800ApCourse_${eid}`),
      batchSlot: val(`smyk800ApSlot_${eid}`),
      auditStatus: val(`smyk800AStat_${eid}`) || 'VERIFIED',
      importantNotes: val(`smyk800Cmt_${eid}`)
    });
    if (!r || !r.ok) return toast800((r && r.error) || 'Could not save AuditorPowersV228 update', true);
    S.v800.openAuditorPowerEid = '';
    toast800(`✅ AuditorPowersV228 applied for ${eid} (${(r.changes || []).join(', ')})!`);
    window.renderActiveStage();
  };
})();
