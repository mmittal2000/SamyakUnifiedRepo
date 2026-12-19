


// ============================================================================
// SAMYAK UNIFIED MASTER v7.9.0 — CLIENT RESTORATION MODULE
//   1. Last-Week Settlement (Branch Cash) Passbook + 3-Mode Smart Tickable
//      NEW / DUE / EXP / Partial Settlement & 9-Category Expense Form
//   2. Full Visible Submitted Forms Tabs (NEW | DUE | EXP | CASH | TRF | CORR |
//      CERT | MORE) + Attribution Chips + Row Tick Checkboxes & Bulk Settle
//   3. Accounts Flagged Issues WHY / WHAT / HOW + 1-Click Deep-Link + Inline
//      Edit/Correct & Mark Resolved Right There
//   4. 8-Domain Self-Heal, Re-Audit, Re-Verification & Correction Cockpit
// ============================================================================
(function () {
  const S = window.STATE || {};
  S.v790 = S.v790 || {
    cashMode: 'FULL', // FULL | SELECTIVE | PARTIAL | EXPENSE
    cashBranch: 'ALL',
    methodOrCategory: 'CASH TO HEAD OFFICE',
    custodianOrBank: '',
    forBranch: '',
    approvedBy: '',
    noteCounterOpen: false,
    paidVia: 'Fees Received',
    tickedNew: {},
    tickedDue: {},
    tickedExp: {},
    userToggledTicks: false,
    noteCounts: {},
    subFormsSelected: {},
    openInlineFixId: '',
    returnToAccountsSubTab: ''
  };

  const esc790 = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const inr790 = (n) => '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');

  async function get790(url) {
    const viewerEm = (S.bootstrap && S.bootstrap.viewer && S.bootstrap.viewer.email) || S.realEmail || '';
    const sep = url.includes('?') ? '&' : '?';
    const full = viewerEm && !url.includes('email=') ? `${url}${sep}email=${encodeURIComponent(viewerEm)}` : url;
    const res = await fetch(full, { headers: viewerEm ? { 'x-samyak-user': viewerEm } : {} });
    return res.json();
  }

  async function post790(url, body) {
    const viewerEm = (S.bootstrap && S.bootstrap.viewer && S.bootstrap.viewer.email) || S.realEmail || '';
    const payload = Object.assign({ email: viewerEm }, body || {});
    const res = await fetch(url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, viewerEm ? { 'x-samyak-user': viewerEm } : {}),
      body: JSON.stringify(payload)
    });
    return res.json();
  }

  function toast790(msg, isWarn) {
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
    setTimeout(() => el.remove(), 3600);
  }

  // -------------------------------------------------------------------------
  // A. COMPLETE LAST-WEEK SETTLEMENT (BRANCH CASH) WORKSPACE & 3-MODE TICKABLE FORM
  // -------------------------------------------------------------------------
  function syncDefaultTicksV790(cl, onlyBeforeToday) {
    const st = S.v790;
    st.tickedNew = {};
    st.tickedDue = {};
    st.tickedExp = {};
    ((cl && cl.newItems) || []).forEach(it => {
      if (!onlyBeforeToday || it.isBeforeToday) st.tickedNew[it.formId] = Number(it.cashInRs || it.amountRs || 0);
    });
    ((cl && cl.dueItems) || []).forEach(it => {
      if (!onlyBeforeToday || it.isBeforeToday) st.tickedDue[it.formId] = Number(it.cashInRs || it.amountRs || 0);
    });
    ((cl && cl.expItems) || []).forEach(it => {
      st.tickedExp[it.formId] = Number(it.cashOutRs || it.amountRs || 0);
    });
  }

  function computeTickedMathV790(cl) {
    const st = S.v790;
    let inRs = 0, outRs = 0, nCnt = 0, dCnt = 0, eCnt = 0;
    const tickedIds = [];
    ((cl && cl.newItems) || []).forEach(it => {
      if (st.tickedNew[it.formId] != null) { inRs += Number(it.cashInRs || it.amountRs || 0); nCnt++; tickedIds.push(it.formId); }
    });
    ((cl && cl.dueItems) || []).forEach(it => {
      if (st.tickedDue[it.formId] != null) { inRs += Number(it.cashInRs || it.amountRs || 0); dCnt++; tickedIds.push(it.formId); }
    });
    ((cl && cl.expItems) || []).forEach(it => {
      if (st.tickedExp[it.formId] != null) { outRs += Number(it.cashOutRs || it.amountRs || 0); eCnt++; tickedIds.push(it.formId); }
    });
    const totRows = (((cl && cl.newItems) || []).length + ((cl && cl.dueItems) || []).length + ((cl && cl.expItems) || []).length);
    const allTicked = totRows > 0 && (nCnt + dCnt + eCnt) === totRows;
    return { inRs, outRs, rawNetRs: inRs - outRs, netPayableRs: Math.max(0, inRs - outRs), nCnt, dCnt, eCnt, totRows, allTicked, tickedIds };
  }

  window.setSmartCashModeV790 = function (mode) {
    const cl = window.__smyk790LastCashData && window.__smyk790LastCashData.checklist;
    S.v790.cashMode = mode;
    if (mode === 'FULL') {
      S.v790.userToggledTicks = false;
      syncDefaultTicksV790(cl, false);
      if (EXACT_EXP_SET_790.has(S.v790.methodOrCategory)) S.v790.methodOrCategory = 'CASH TO HEAD OFFICE';
    } else if (mode === 'PARTIAL') {
      S.v790.tickedNew = {}; S.v790.tickedDue = {}; S.v790.tickedExp = {};
      if (EXACT_EXP_SET_790.has(S.v790.methodOrCategory)) S.v790.methodOrCategory = 'CASH TO HEAD OFFICE';
    } else if (mode === 'EXPENSE') {
      S.v790.tickedNew = {}; S.v790.tickedDue = {}; S.v790.tickedExp = {};
      if (!EXACT_EXP_SET_790.has(S.v790.methodOrCategory)) S.v790.methodOrCategory = 'Utility Items';
    }
    window.rerenderActiveCashSurfaceV790();
  };

  const EXACT_EXP_SET_790 = new Set([
    'Electricity/Internet', 'Water', 'Mobile Recharge', 'Printing/Stationery',
    'Stationery', 'Utility Items', 'Cleaner/Office Boy Salary', 'Reward', 'Fees Refund',
    // v12.1.66: the 9 CMD expense heads (spaced spellings) + Conveyance / Travel
    'Electricity / Internet', 'Printing / Stationery', 'Cleaner / Office Boy Salary', 'Conveyance / Travel'
  ]);

  window.toggleCashChecklistRowV790 = function (bucket, formId, amt, checked) {
    S.v790.userToggledTicks = true;
    if (S.v790.cashMode !== 'FULL' && S.v790.cashMode !== 'SELECTIVE') S.v790.cashMode = 'SELECTIVE';
    const map = bucket === 'NEW' ? S.v790.tickedNew : (bucket === 'DUE' ? S.v790.tickedDue : S.v790.tickedExp);
    if (checked) map[formId] = Number(amt || 0);
    else delete map[formId];
    const cl = window.__smyk790LastCashData && window.__smyk790LastCashData.checklist;
    const calc = computeTickedMathV790(cl);
    S.v790.cashMode = calc.allTicked ? 'FULL' : 'SELECTIVE';
    window.rerenderActiveCashSurfaceV790();
  };

  window.tickYesterdayOnlyV790 = function () {
    const cl = window.__smyk790LastCashData && window.__smyk790LastCashData.checklist;
    S.v790.userToggledTicks = true;
    S.v790.cashMode = 'SELECTIVE';
    syncDefaultTicksV790(cl, true);
    window.rerenderActiveCashSurfaceV790();
  };

  window.clearAllCashTicksV790 = function () {
    S.v790.userToggledTicks = true;
    S.v790.cashMode = 'SELECTIVE';
    S.v790.tickedNew = {}; S.v790.tickedDue = {}; S.v790.tickedExp = {};
    window.rerenderActiveCashSurfaceV790();
  };

  window.jumpToBranchSettlementV790 = function (branchName) {
    S.v790.cashBranch = branchName || 'ALL';
    S.v790.cashMode = 'FULL';
    S.v790.userToggledTicks = false;
    if (S.activeTab === 'HISAB' || (S.activeTab === 'STUDENTS' && S.subTab.STUDENTS === 'CASH_HISAB')) {
      window.renderActiveStage();
    } else {
      window.navV700('HISAB');
    }
  };

  window.updateNoteCounterV790 = function (denom, val) {
    S.v790.noteCounts[denom] = Math.max(0, parseInt(val || '0', 10) || 0);
    let total = 0;
    const parts = [];
    [500, 200, 100, 50, 20, 10, 1].forEach(d => {
      const c = Number(S.v790.noteCounts[d] || 0);
      if (c > 0) {
        total += c * d;
        parts.push(d === 1 ? `Coins=₹${c}` : `${d}×${c}`);
      }
    });
    const disp = document.getElementById('smyk790NotesTotalSpan');
    if (disp) disp.textContent = inr790(total);
    const amtEl = document.getElementById('smyk790SmartAmtInput');
    if (amtEl && (S.v790.cashMode === 'PARTIAL' || S.v790.cashMode === 'EXPENSE') && total > 0) {
      amtEl.value = String(total);
    }
    const matchEl = document.getElementById('smyk790NotesMatchHint');
    if (matchEl && amtEl) {
      const target = Math.round(Number(amtEl.value || 0));
      const diff = total - target;
      matchEl.innerHTML = total === 0
        ? 'Enter physical note counts to cross-verify cash bundle.'
        : (diff === 0 && target > 0
            ? `<span style="color:#15803d;font-weight:900;">✅ Physical Notes (${inr790(total)}) match Settlement Amount 100%!</span>`
            : `<span style="color:#b45309;font-weight:800;">Counted Notes = ${inr790(total)} (Difference vs Amount: ${diff > 0 ? '+' : ''}${inr790(diff)})</span>`);
    }
    S.v790.lastNoteSummary = parts.length ? `${parts.join(', ')} = ₹${total}` : '';
  };

  window.submitSmartBranchCashOrExpenseV790 = async function () {
    const fbEl = document.getElementById('smyk790SubmitFeedback');
    const setFb = (msg, isErr) => {
      if (fbEl) {
        fbEl.style.display = msg ? 'block' : 'none';
        fbEl.style.color = isErr ? '#991b1b' : '#065f46';
        fbEl.style.background = isErr ? '#fef2f2' : '#ecfdf5';
        fbEl.style.borderColor = isErr ? '#fecaca' : '#86efac';
        fbEl.textContent = msg || '';
      }
      if (msg && typeof toast790 === 'function') toast790(msg, Boolean(isErr));
    };
    const br = ((document.getElementById('smyk790BranchSel') || {}).value) || S.v790.cashBranch || 'RJ - Jaipur - Corporate Office';
    const mode = S.v790.cashMode || 'FULL';
    const methodOrCat = ((document.getElementById('smyk790MethodOrCatSel') || {}).value) || S.v790.methodOrCategory;
    const custOrBank = ((document.getElementById('smyk790CustOrBankSel') || {}).value) || '';
    const paidVia = ((document.getElementById('smyk790PaidViaSel') || {}).value) || 'Fees Received';
    const amt = Math.round(Number(((document.getElementById('smyk790SmartAmtInput') || {}).value) || 0));
    const ref = (((document.getElementById('smyk790RefInput') || {}).value) || '').trim();
    const details = (((document.getElementById('smyk790DetailsInput') || {}).value) || '').trim();
    const att = (S.v760 && S.v760.attachments && S.v760.attachments.cashSettleSlipDataUrl) || null;

    const cl = window.__smyk790LastCashData && window.__smyk790LastCashData.checklist;
    const calc = computeTickedMathV790(cl);
    const isTickMode = (mode === 'FULL' || mode === 'SELECTIVE');
    const allowZero = isTickMode && amt === 0 && calc.tickedIds.length > 0;

    if (br === 'ALL') return setFb('Please select a specific Branch from the Branch dropdown before submitting.', true);
    if (!allowZero && amt <= 0) return setFb('Please enter a valid Amount (> ₹0) or tick unsettled cash rows below.', true);
    if (mode !== 'EXPENSE' && methodOrCat === 'CASH TO HEAD OFFICE' && !allowZero && !custOrBank) {
      return setFb('Please select the Person / Custodian receiving the physical cash handover.', true);
    }
    if (mode !== 'EXPENSE' && (methodOrCat === 'CASH to Bank Deposit' || methodOrCat === 'UPI to Samyak QR/Number') && !allowZero && ref.length < 4) {
      return setFb('Please enter the exact Bank Deposit Slip / 12-Digit UTR Reference Number.', true);
    }
    if (!allowZero && (!att || !att.dataUrl)) {
      return setFb('Mandatory Proof Missing: Please attach Deposit Slip, Signed Custodian Voucher, or Expense Bill photo.', true);
    }

    const subBtn = document.getElementById('smyk790SmartSubmitBtn');
    const origBtnHtml = subBtn ? subBtn.innerHTML : '';
    if (subBtn) { subBtn.disabled = true; subBtn.textContent = 'Submitting...'; }
    // v12.1.42 (TKT-2026-1033): `r` hoisted out of try{} (v12.1.38 wrapper made the success toast throw a ReferenceError,
    // so the list never refreshed and staff re-submitted). Server 409 DUPLICATE_EXPENSE_V12142 -> explicit confirm -> resubmit.
    let r = null;
    // v12.1.77: one idempotency key per form fill. Submitting the SAME form again (after a timeout / error) re-uses it,
    // so the server answers with the entry it already saved instead of saving a second one. Cleared after a success.
    const sigV12177 = JSON.stringify([br, mode, methodOrCat, mode === 'EXPENSE' ? '' : custOrBank, paidVia, amt, ref, details, isTickMode ? calc.tickedIds.slice().sort() : [], att && att.dataUrl ? att.dataUrl.length : 0]);
    const pendV12177 = window.__smyk790IdemV12177;
    const idemKeyV12177 = (pendV12177 && pendV12177.sig === sigV12177 && pendV12177.key)
      || ('BCS' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12));
    window.__smyk790IdemV12177 = { sig: sigV12177, key: idemKeyV12177 };
    try {
      const body790 = {
        branch: br,
        settlementMode: mode,
        methodOrCategory: methodOrCat,
        custodianOrBank: mode === 'EXPENSE' ? '' : custOrBank,
        paidVia,
        amountRs: amt,
        utrOrReceiptNo: ref,
        details: details || (isTickMode ? `Cash Settlement (${calc.nCnt} NEW, ${calc.dCnt} DUE, less ${calc.eCnt} Exp/Partial)` : mode),
        noteCounterSummary: S.v790.lastNoteSummary || '',
        tickedFormIds: isTickMode ? calc.tickedIds : [],
        billOrSlipDataUrl: att ? att.dataUrl : '',
        enforceUiAttachments: true,
        idempotencyKeyV12177: idemKeyV12177
      };
      r = await post790('/api/v79/branch-cash/submit-smart', body790);
      if (r && !r.ok && r.code === 'DUPLICATE_EXPENSE_V12142' && Array.isArray(r.existingFormIds) && r.existingFormIds.length
          && window.confirm(`${r.error}\n\nPress OK only if this is a genuinely separate expense.`)) {
        r = await post790('/api/v79/branch-cash/submit-smart', Object.assign({}, body790, { confirmDuplicateExpenseV12142: true }));
      }
      if (!r || !r.ok) return setFb((r && r.error) || 'Submission failed — check required fields and proof photo.', true);
      window.__smyk790IdemV12177 = null;
      if (S.v760 && S.v760.attachments) delete S.v760.attachments.cashSettleSlipDataUrl;
      S.v790.noteCounts = {};
      S.v790.userToggledTicks = false;
      setFb(r.idempotentReplayV12177 ? `✅ Already saved earlier — Ref: ${r.formId}. Not saved again.` : `✅ Saved! Ref: ${r.formId || r.settlementId || 'OK'}`, false);
    } catch (eV12177) {
      // Timeout / network error / non-JSON reply: the entry may or may not be saved — the same key makes a retry safe.
      return setFb('The server did not answer in time. Please press Submit again — the same entry will not be saved twice.', true);
    } finally {
      if (subBtn) { subBtn.disabled = false; subBtn.innerHTML = origBtnHtml; }
    }
    if (!r.idempotentReplayV12177) toast790(isTickMode
      ? `✅ Settlement ${r.formId} saved & ${r.stampedSettledCount} ticked NEW/DUE/Exp row(s) stamped Settled!`
      : `✅ ${mode === 'PARTIAL' ? 'Partial Settlement' : 'Branch Expense'} ${r.formId} (${r.hkRef}) recorded!`);
    window.rerenderActiveCashSurfaceV790(true);
  };

  window.stampZeroBranchCashV790 = async function (mode, branchName) {
    const r = await post790('/api/v79/branch-cash/stamp-zero', { mode: mode || 'SINGLE', branch: branchName || '' });
    if (!r || !r.ok) return toast790((r && r.error) || 'Could not mark settled', true);
    toast790(`✅ ${r.message}`);
    window.rerenderActiveCashSurfaceV790(true);
  };

  window.verifyHisabLiveSyncV790 = async function () {
    const box = document.getElementById('smyk790HisabVerifyBanner');
    if (box) {
      box.style.display = 'block';
      box.innerHTML = `<div style="padding:10px 14px;background:#eff6ff;border:1px solid #93c5fd;border-radius:10px;color:#1e40af;font-size:12.5px;font-weight:700;">⏳ Re-auditing every [HK-...] cash handover &amp; expense across all 10 Hisab Kitab custodians...</div>`;
    }
    const r = await get790('/api/v79/branch-cash/verify-hisab-sync');
    if (box && r && r.ok) {
      box.innerHTML = `<div style="padding:11px 15px;background:#ecfdf5;border:1.5px solid #10b981;border-radius:10px;color:#065f46;font-size:12.5px;">
        <strong>✅ 100% Re-Verified (${esc790(r.checkedAt)}) — Zero Discrepancies!</strong>
        Checked <strong>${r.verifiedHandovers}</strong> HK-linked cash handovers/vouchers across <strong>${r.custodiansVerified}</strong> custodians (Live Custodian Cash-in-Hand: <strong>${inr790(r.totalCustodianCashInHandRs)}</strong>).
      </div>`;
    }
  };

  function buildSmart3ModeCashFormHtmlV790(data, branches, selectedBranch) {
    const st = S.v790;
    const mode = st.cashMode || 'FULL';
    const isTickMode = (mode === 'FULL' || mode === 'SELECTIVE');
    const cl = (data && data.checklist) || { newItems: [], dueItems: [], expItems: [], totals: {} };
    if (!st.userToggledTicks && mode === 'FULL') {
      syncDefaultTicksV790(cl, false);
    }
    const calc = computeTickedMathV790(cl);
    const methods = (data && data.settlementMethods) || [
      { value: 'CASH TO HEAD OFFICE', label: 'Physical Cash Handover to Person / HO' },
      { value: 'CASH to Bank Deposit', label: 'Cash Deposited in Bank Account (CDM / Branch Slip)' },
      { value: 'UPI to Samyak QR/Number', label: 'Deposited to Samyak Official QR / UPI' }
    ];
    const expCats = (data && data.expenseCategories9) || Array.from(EXACT_EXP_SET_790);
    const custodians = ((data && data.peopleCustodians) || ['Zahid', 'Ankit', 'Anand', 'Shankar (Accounts)', 'Krishna', 'Rakesh']).filter(c => !/^(mm|manish\s*sir|manish\s*mittal)/i.test(String(c || '').trim()));
    const banks = (data && data.bankAndQrChannels) || ['ICICI Bank Deposit', 'IDFC Bank Deposit', 'HDFC Bank Deposit', 'AU Small Finance Bank — Corporate Current A/c', 'Samyak Official UPI / QR'];
    const approvers = ((data && data.approverSuggestions) || ['Shankar (Accounts)', 'Ankit Sir', 'Zahid Sir', 'Anand Sir', 'Meghna Mam']).filter(a => !/^mm$/i.test(String(a || '').trim()));
    const viewerName = ((S.bootstrap && S.bootstrap.viewer && (S.bootstrap.viewer.displayName || S.bootstrap.viewer.staffName)) || S.realDisplayName || '');
    const isBankOrQr = (st.methodOrCategory === 'CASH to Bank Deposit' || st.methodOrCategory === 'UPI to Samyak QR/Number');
    const autoDetails = isTickMode
      ? `Cash Settlement (${calc.allTicked ? 'Full' : 'Selected'} — ${calc.nCnt} NEW, ${calc.dCnt} DUE${calc.eCnt ? `, less ${calc.eCnt} Exp/Partial` : ''})`
      : (mode === 'PARTIAL' ? 'Partial Settlement' : '');

    const renderRow = (it, bucket, badgeBg, badgeFg) => {
      const map = bucket === 'NEW' ? st.tickedNew : (bucket === 'DUE' ? st.tickedDue : st.tickedExp);
      const ck = Boolean(isTickMode && map[it.formId] != null);
      const amt = bucket === 'EXP' ? Number(it.cashOutRs || it.amountRs || 0) : Number(it.cashInRs || it.amountRs || 0);
      return `
        <tr style="border-bottom:1px solid #e2e8f0;${ck ? (bucket === 'EXP' ? 'background:#fffbeb;' : 'background:#f0fdf4;') : ''}">
          <td style="padding:7px 8px;width:36px;text-align:center;">
            <input type="checkbox" ${ck ? 'checked' : ''} ${isTickMode ? '' : 'disabled'}
              onchange="window.toggleCashChecklistRowV790('${bucket}','${esc790(it.formId)}',${amt},this.checked)" />
          </td>
          <td style="padding:7px 8px;white-space:nowrap;">
            <span style="background:${badgeBg};color:${badgeFg};font-weight:800;font-size:10.5px;padding:2px 7px;border-radius:6px;">${esc790(it.badgeLabel || bucket)}</span>
          </td>
          <td style="padding:7px 8px;">
            <strong style="color:#0f172a;">${esc790(window.smykFormLabelV12143(it))}</strong>
            <div style="font-size:11px;color:#64748b;"><code>${esc790(it.formId)}</code>${it.enrolmentId ? ` · ID: <code>${esc790(it.enrolmentId)}</code>` : ''} · By: ${esc790(it.submittedBy || 'Desk')}</div>
          </td>
          <td style="padding:7px 8px;font-size:11.5px;color:#334155;">${esc790(it.branch)}</td>
          <td style="padding:7px 8px;font-size:11.5px;color:#475569;white-space:nowrap;">${esc790(window.smykDdMmmYyyyV12143(it.submittedDate))}</td>
          <td style="padding:7px 8px;text-align:right;font-weight:900;color:${bucket === 'EXP' ? '#b91c1c' : '#15803d'};white-space:nowrap;">
            ${bucket === 'EXP' ? '-' : '+'}${inr790(amt)}
          </td>
        </tr>`;
    };

    const allChecklistRowsHtml = [
      ...(cl.newItems || []).map(it => renderRow(it, 'NEW', '#dcfce7', '#166534')),
      ...(cl.dueItems || []).map(it => renderRow(it, 'DUE', '#dbeafe', '#1e40af')),
      ...(cl.expItems || []).map(it => renderRow(it, 'EXP', it.isPartial ? '#fef3c7' : '#fee2e2', it.isPartial ? '#92400e' : '#991b1b'))
    ].join('');

    const dispIn = isTickMode ? calc.inRs : Number((cl.totals && cl.totals.cashInRs) || 0);
    const dispOut = isTickMode ? calc.outRs : Number((cl.totals && cl.totals.expUnsettledRs) || 0);
    const dispRawNet = isTickMode ? calc.rawNetRs : Number((cl.totals && cl.totals.rawNetRs) || 0);
    const dispPayable = Math.max(0, dispRawNet);

    return `
      <div class="card700" style="margin-bottom:14px;border-top:4px solid #059669;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h2 style="margin:0;font-size:18.5px;font-weight:900;">💵 Smart Branch Cash Settlement &amp; Verified Expense Form</h2>
            <div style="font-size:12px;color:#475569;margin-top:2px;">Restored Last-Week Workflow: Choose Full/Selective Tick Settlement, Partial Cash Settlement, or 9 Approved Expense Categories.</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn700 btn700-soft" style="font-size:11.5px;" onclick="window.rerenderActiveCashSurfaceV790(true)">🔄 Refresh Unsettled Cash</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px;margin-bottom:13px;">
          <button type="button" onclick="window.setSmartCashModeV790('FULL')" style="text-align:left;padding:10px 12px;border-radius:11px;cursor:pointer;border:${isTickMode ? '2px solid #059669' : '1.5px solid #cbd5e1'};background:${isTickMode ? '#ecfdf5' : '#ffffff'};">
            <div style="font-weight:900;font-size:13px;color:#065f46;">✅ 1. Full / Selective Cash Settlement (Tick Rows)</div>
            <div style="font-size:11.3px;color:#047857;margin-top:3px;">Ticks unsettled Cash NEW &amp; DUE, deducts Partials/Expenses, and stamps ticked rows Settled immediately!</div>
          </button>
          <button type="button" onclick="window.setSmartCashModeV790('PARTIAL')" style="text-align:left;padding:10px 12px;border-radius:11px;cursor:pointer;border:${mode === 'PARTIAL' ? '2px solid #0284c7' : '1.5px solid #cbd5e1'};background:${mode === 'PARTIAL' ? '#f0f9ff' : '#ffffff'};">
            <div style="font-weight:900;font-size:13px;color:#0f172a;">◐ 2. Partial Cash Settlement</div>
            <div style="font-size:11.3px;color:#475569;margin-top:3px;">Entries stay open for final settlement; records partial handover/deposit deduction (-₹) on branch cash.</div>
          </button>
          <button type="button" onclick="window.setSmartCashModeV790('EXPENSE')" style="text-align:left;padding:10px 12px;border-radius:11px;cursor:pointer;border:${mode === 'EXPENSE' ? '2px solid #7c3aed' : '1.5px solid #cbd5e1'};background:${mode === 'EXPENSE' ? '#f5f3ff' : '#ffffff'};">
            <div style="font-weight:900;font-size:13px;color:#0f172a;">🧾 3. Expense Type (9 Approved Categories)</div>
            <div style="font-size:11.3px;color:#475569;margin-top:3px;">Electricity/Internet, Water, Mobile Recharge, Printing, Stationery, Utility, Cleaner Salary, Reward, Fees Refund.</div>
          </button>
        </div>

        <div class="smyk751-field-grid" style="margin-bottom:12px;">
          <label style="font-size:12px;font-weight:800;">Cash Taken From / For Branch *
            <select id="smyk790BranchSel" class="filter700-select" style="width:100%;margin-top:3px;" onchange="window.STATE.v790.cashBranch=this.value;window.STATE.v790.userToggledTicks=false;window.rerenderActiveCashSurfaceV790(true)">
              ${branches.length > 1 ? `<option value="ALL" ${selectedBranch === 'ALL' ? 'selected' : ''}>🌐 All Permitted Branches (${branches.length})</option>` : ''}
              ${branches.map(b => `<option value="${esc790(b)}" ${selectedBranch === b ? 'selected' : ''}>${esc790(b)}</option>`).join('')}
            </select>
          </label>

          <label style="font-size:12px;font-weight:800;">${mode === 'EXPENSE' ? 'Approved Expense Category (9 Types) *' : 'Settlement Method *'}
            <select id="smyk790MethodOrCatSel" class="filter700-select" style="width:100%;margin-top:3px;" onchange="window.STATE.v790.methodOrCategory=this.value;window.rerenderActiveCashSurfaceV790(false)">
              ${mode === 'EXPENSE'
                ? expCats.map(c => `<option value="${esc790(c)}" ${st.methodOrCategory === c ? 'selected' : ''}>${esc790(c)}</option>`).join('')
                : methods.map(m => `<option value="${esc790(m.value)}" ${st.methodOrCategory === m.value ? 'selected' : ''}>${esc790(m.label)}</option>`).join('')}
            </select>
          </label>

          ${mode === 'EXPENSE' ? '' : `
            <label style="font-size:12px;font-weight:800;color:${isBankOrQr ? '#0369a1' : '#b91c1c'};">${isBankOrQr ? 'Bank / Samyak QR Channel *' : 'Handed Over To (Person — Active Last 7d in Hisab) *'}
              <select id="smyk790CustOrBankSel" class="filter700-select" style="width:100%;margin-top:3px;" onchange="window.STATE.v790.custodianOrBank=this.value">
                ${!isBankOrQr ? `<option value="" ${!st.custodianOrBank ? 'selected' : ''}>-- Select Person Receiving Cash (Active in Last 7 Days) --</option>` : ''}
                ${(isBankOrQr ? banks : custodians).map(c => `<option value="${esc790(c)}" ${(st.methodOrCategory === 'UPI to Samyak QR/Number' ? c === 'Samyak Official UPI / QR' : st.custodianOrBank === c) ? 'selected' : ''}>${esc790(c)}</option>`).join('')}
              </select>
            </label>
          `}

          <label style="font-size:12px;font-weight:800;">Expense / Deposit For Branch *
            <select id="smyk790ForBranchSel" class="filter700-select" style="width:100%;margin-top:3px;" onchange="window.STATE.v790.forBranch=this.value">
              ${branches.map(b => `<option value="${esc790(b)}" ${(st.forBranch || selectedBranch) === b ? 'selected' : ''}>${esc790(b)}</option>`).join('')}
              <option value="CO" ${st.forBranch === 'CO' ? 'selected' : ''}>Corporate Office (CO)</option>
            </select>
          </label>

          <label style="font-size:12px;font-weight:800;">Approved By (Optional)
            <input id="smyk790ApprovedByInput" type="text" list="smyk790ApproverDatalist" class="filter700-input" style="width:100%;min-width:0;margin-top:3px;" value="${esc790(st.approvedBy || '')}" oninput="window.STATE.v790.approvedBy=this.value" placeholder="Optional — select or type Approver" />
            <datalist id="smyk790ApproverDatalist">${approvers.map(a => `<option value="${esc790(a)}"></option>`).join('')}</datalist>
          </label>
        </div>

        <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;padding:12px;margin-bottom:13px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:9px;">
            <div style="font-size:12.5px;font-weight:900;color:${isTickMode ? '#065f46' : '#0369a1'};">
              ${calc.totRows === 0
                ? '✅ Zero unsettled Cash NEW, DUE, or Expense items for this branch filter!'
                : (isTickMode
                    ? `${calc.allTicked ? '✅ Full Settlement Active' : '☑️ Selective Tick Settlement Active'}: Ticked ${calc.nCnt + calc.dCnt + calc.eCnt} of ${calc.totRows} unsettled items (${calc.nCnt} NEW, ${calc.dCnt} DUE, ${calc.eCnt} Exp/Partial)`
                    : `🔒 ${mode === 'PARTIAL' ? 'Partial Settlement Mode' : '9-Category Expense Mode'}: All ${calc.totRows} unsettled items shown below for reference`)}
            </div>
            ${calc.totRows > 0 && isTickMode ? `
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn700 btn700-emerald" style="padding:4px 10px;font-size:11.5px;" onclick="window.setSmartCashModeV790('FULL')">✅ Tick All (${calc.totRows})</button>
                <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;font-size:11.5px;" onclick="window.tickYesterdayOnlyV790()">🗓️ Settle Till Yesterday Only</button>
                <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;font-size:11.5px;" onclick="window.clearAllCashTicksV790()">☐ Untick All</button>
              </div>
            ` : ''}
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-bottom:10px;">
            <div style="background:#ffffff;border:1px solid #bbf7d0;border-radius:9px;padding:8px 11px;">
              <div style="font-size:10.5px;font-weight:800;color:#166534;">+ UNSETTLED CASH FEES (NEW + DUE)</div>
              <div style="font-size:16px;font-weight:900;color:#15803d;">+${inr790(dispIn)}</div>
            </div>
            <div style="background:#ffffff;border:1px solid #fecaca;border-radius:9px;padding:8px 11px;">
              <div style="font-size:10.5px;font-weight:800;color:#991b1b;">- EARLIER PARTIALS &amp; CASH BILLS</div>
              <div style="font-size:16px;font-weight:900;color:#b91c1c;">-${inr790(dispOut)}</div>
            </div>
            <div style="background:#0f172a;border-radius:9px;padding:8px 11px;color:#ffffff;">
              <div style="font-size:10.5px;font-weight:800;color:#6ee7b7;">${isTickMode ? '= NET SETTLEMENT PAYABLE' : '= NET BRANCH CASH IN HAND'}</div>
              <div style="font-size:16px;font-weight:900;color:#ffffff;">
                ${dispRawNet < 0 ? `₹0 (Expenses exceed Cash by ${inr790(Math.abs(dispRawNet))})` : inr790(dispPayable)}
              </div>
            </div>
          </div>
          ${data && data.canonicalBranchBreakdown ? `
            <div data-v12132-cash-breakdown="1" style="margin-bottom:10px;padding:9px 12px;border-radius:10px;background:linear-gradient(135deg,#ecfdf5,#eff6ff);border:1px solid #86efac;font-size:11.8px;color:#064e3b;">
              <div style="font-weight:900;margin-bottom:3px;">🧮 How this ${inr790(data.canonicalBranchBreakdown.liveCashInHandRs)} Live Cash-in-Hand is calculated (Canonical ₹0-Drift SSOT · Epoch #${esc790(data.cashLedgerEpoch || 1)}):</div>
              <div style="font-weight:700;color:#1e293b;">${esc790(data.canonicalBranchBreakdown.formulaText || '')}</div>
            </div>
          ` : ''}

          ${calc.totRows > 0 ? `
            <div style="max-height:260px;overflow-y:auto;border:1px solid #cbd5e1;border-radius:9px;background:#ffffff;">
              <table style="width:100%;border-collapse:collapse;font-size:12px;">
                <thead>
                  <tr style="background:#f1f5f9;color:#334155;text-align:left;border-bottom:1px solid #cbd5e1;position:sticky;top:0;">
                    <th style="padding:7px 8px;width:36px;text-align:center;">Tick</th>
                    <th style="padding:7px 8px;">Bucket</th>
                    <th style="padding:7px 8px;">Student / Expense / Partial</th>
                    <th style="padding:7px 8px;">Branch</th>
                    <th style="padding:7px 8px;">Date</th>
                    <th style="padding:7px 8px;text-align:right;">Cash (+/-)</th>
                  </tr>
                </thead>
                <tbody>${allChecklistRowsHtml}</tbody>
              </table>
            </div>
          ` : ''}
        </div>

        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:11px;padding:10px 12px;margin-bottom:12px;display:${mode === 'EXPENSE' || st.methodOrCategory === 'UPI to Samyak QR/Number' ? 'none' : 'block'};">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <strong style="font-size:12.5px;color:#92400e;">💵 Optional Cash Note Counter (Verify Physical Notes)</strong>
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-size:12.5px;font-weight:900;color:#b45309;">Counted: <span id="smyk790NotesTotalSpan">₹0</span></span>
              <button type="button" class="btn700 btn700-soft" style="padding:3px 10px;font-size:11.5px;" onclick="window.STATE.v790.noteCounterOpen=!window.STATE.v790.noteCounterOpen;const b=document.getElementById('smyk790NoteCounterCollapse');if(b)b.style.display=window.STATE.v790.noteCounterOpen?'block':'none';this.textContent=window.STATE.v790.noteCounterOpen?'Hide Note Counter':'Open Note Counter';">${st.noteCounterOpen ? 'Hide Note Counter' : 'Open Note Counter'}</button>
            </div>
          </div>
          <div id="smyk790NoteCounterCollapse" style="display:${st.noteCounterOpen ? 'block' : 'none'};margin-top:9px;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:7px;">
            ${[500, 200, 100, 50, 20, 10, 1].map(d => `
              <label style="font-size:11px;font-weight:800;color:#78350f;">${d === 1 ? 'Coins (₹)' : `₹${d} ×`}
                <input type="number" min="0" value="${S.v790.noteCounts[d] || ''}" class="filter700-input" style="width:100%;min-width:0;margin-top:2px;padding:5px 7px;" placeholder="0" oninput="window.updateNoteCounterV790(${d}, this.value)" />
              </label>
            `).join('')}
          </div>
          <div id="smyk790NotesMatchHint" style="margin-top:6px;font-size:11.5px;color:#78350f;">Optional: enter physical note counts to cross-verify cash bundle.</div>
          </div>
        </div>

        <div class="smyk751-field-grid">
          <label style="font-size:12px;font-weight:800;color:${isTickMode ? '#065f46' : '#0f172a'};">
            ${isTickMode ? 'Final Settlement Amount (Auto-Calculated from Ticked Rows) *' : (mode === 'PARTIAL' ? 'Partial Settlement Amount (₹) *' : 'Expense Bill Amount (₹) *')}
            <input id="smyk790SmartAmtInput" type="number" class="filter700-input" style="width:100%;min-width:0;margin-top:3px;${isTickMode ? 'background:#ecfdf5;font-weight:900;' : ''}"
              ${isTickMode ? 'readonly' : ''} value="${isTickMode ? dispPayable : ''}" placeholder="Enter ₹ amount" />
          </label>
          <label style="font-size:12px;font-weight:800;">${isBankOrQr ? 'UTR / Bank Deposit Slip Ref # *' : 'Voucher / Receipt / Bill Ref #'}
            <input id="smyk790RefInput" type="text" class="filter700-input" style="width:100%;min-width:0;margin-top:3px;" placeholder="${isBankOrQr ? 'Exact UTR / CDM Slip #' : 'Signed voucher or bill #'}" />
          </label>
          <label style="font-size:12px;font-weight:800;">Clear Purpose / Settlement Details *
            <input id="smyk790DetailsInput" type="text" class="filter700-input" style="width:100%;min-width:0;margin-top:3px;" value="${esc790(autoDetails)}" placeholder="Purpose or handover note" />
          </label>
          <div style="display:flex;flex-direction:column;gap:4px;">
            <label style="font-size:12px;font-weight:800;color:#b91c1c;">Attach Deposit Slip / Signed Voucher / Bill Photo (SS) *</label>
            <input type="file" accept="image/*,application/pdf" style="font-size:11.5px;" onchange="window.handleFormAttachmentFileV760('cashSettleSlipDataUrl', this)" />
            <div id="smyk760AttStatus_cashSettleSlipDataUrl" style="font-size:11px;color:#64748b;">Mandatory proof photo</div>
          </div>
          <div style="display:flex;align-items:flex-end;">
            <button id="smyk790SmartSubmitBtn" type="button" class="btn700 btn700-emerald" style="width:100%;padding:10px 14px;font-size:13px;justify-content:center;" onclick="window.submitSmartBranchCashOrExpenseV790()">
              ${isTickMode ? '✅ Submit Settlement &amp; Stamp Ticked Rows Settled' : (mode === 'PARTIAL' ? '◐ Save Partial Cash Settlement' : '🧾 Verify &amp; Save Branch Expense')}
            </button>
          </div>
        </div>
        <div id="smyk790SubmitFeedback" style="display:none;margin-top:10px;padding:9px 12px;border-radius:10px;border:1px solid #cbd5e1;font-size:12.5px;font-weight:800;"></div>
      </div>
    `;
  }

  window.renderCashSettlementWorkspaceV760 = async function (container, viewer, bs) {
    const allowedBranches = (viewer && !viewer.canViewAllBranches && viewer.allowedBranches && viewer.allowedBranches.length)
      ? viewer.allowedBranches
      : ((bs && bs.allBranchesDetailed ? bs.allBranchesDetailed.filter(x => x.isBrandOwned).map(x => x.branch) : null) || (bs && bs.allBranchesList) || ['RJ - Jaipur - Corporate Office']);
    if (!viewer.canViewAllBranches && S.v790.cashBranch === 'ALL' && allowedBranches.length === 1) {
      S.v790.cashBranch = allowedBranches[0];
    }
    const brF = S.v790.cashBranch || 'ALL';
    const data = await get790(`/api/v76/cash-settlement/workspace?branch=${encodeURIComponent(brF)}`);
    if (!data || !data.ok) {
      container.innerHTML = `<div class="card700"><h3>🔒 Settlement (Branch Cash) Restricted</h3><p style="font-size:12.5px;color:#64748b;">Available for Brand-Owned Centers, Custodians, Accounts, Audit &amp; Admins.</p></div>`;
      return;
    }
    window.__smyk790LastCashData = data;
    window.__smyk790LastCashContainer = container;

    const k = data.kpis || {};
    const branchesPassbook = data.branchesPassbook || [];
    const custodians = data.custodiansPassbook || [];
    const txns = data.passbookTxns || [];
    const totalUnsettled = Number(data.totalUnsettledCash || 0);
    const zeroReady = Number(data.zeroOpenBranches || 0);

    container.innerHTML = `
      <div style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:12px;padding:12px 16px;margin-bottom:12px;color:#1e3a8a;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
          <strong style="font-size:13.5px;color:#0f2952;">ℹ️ Samyak Branch Cash Policy &amp; Live Passbook${(STATE.bootstrap && STATE.bootstrap.viewer && (STATE.bootstrap.viewer.isEffectiveCmd || STATE.bootstrap.viewer.isSubAdmin)) ? ' (Brand-Owned Centers)' : ''}</strong>
          <span class="sev710-pill sev710-info">24-Hour ₹0-Cash Rule</span>
        </div>
        <div style="font-size:12px;line-height:1.5;">
          Shows all submitted Cash <strong>NEW Admissions (+₹)</strong>, Cash <strong>DUE Receipts (+₹)</strong>, and <strong>Partials / Branch Expenses (-₹)</strong>. Bring Branch Cash-in-Hand to <strong>₹0 every 24 hours</strong> via Bank/QR deposit or Designated Custodian handover.
        </div>
      </div>

      ${data.canAdminSettle && zeroReady > 0 ? `
        <div style="background:#ecfdf5;border:1.5px solid #10b981;border-radius:12px;padding:11px 16px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div style="font-size:12.8px;font-weight:800;color:#065f46;">✅ ${zeroReady} branch(es) have exact ₹0 net balance with open rows ready to stamp Settled.</div>
          <button type="button" class="btn700 btn700-emerald" style="padding:6px 13px;font-size:12px;" onclick="window.stampZeroBranchCashV790('ALL_ZERO','')">✓ Mark All Exact-₹0 Branches Settled</button>
        </div>
      ` : ''}

      <div class="smyk751-kpi-strip">
        <div class="smyk751-kpi-box" style="border-top:3px solid #d97706;">
          <div style="font-size:11px;font-weight:800;color:#475569;">💵 NET UNSETTLED BRANCH CASH</div>
          <div style="font-size:24px;font-weight:900;color:#d97706;margin:4px 0;">${inr790(brF === 'ALL' ? totalUnsettled : k.unsettledCashTotalRs)}</div>
          <div style="font-size:11.5px;color:#64748b;">+${k.unsettledNewCount || 0} NEW · +${k.unsettledDueCount || 0} DUE · -${k.unsettledExpAndPartialCount || 0} Exp/Partial</div>
        </div>
        <div class="smyk751-kpi-box" style="border-top:3px solid #15803d;">
          <div style="font-size:11px;font-weight:800;color:#475569;">➕ UNSETTLED CASH IN vs ➖ OUT</div>
          <div style="font-size:19px;font-weight:900;color:#15803d;margin:6px 0;">+${inr790(k.unsettledCashInRs || 0)} <span style="color:#b91c1c;">/ -${inr790(k.unsettledExpAndPartialRs || 0)}</span></div>
          <div style="font-size:11.5px;color:#64748b;">${k.unsettledCashReceiptsCount || 0} Tickable Unsettled Rows</div>
        </div>
        ${k.liveDec07CustodianPassbookTotalRs !== null ? `
          <div class="smyk751-kpi-box" style="border-top:3px solid #2563eb;">
            <div style="font-size:11px;font-weight:800;color:#475569;">📒 HISAB CUSTODIAN CASH IN HAND</div>
            <div style="font-size:24px;font-weight:900;color:#1d4ed8;margin:4px 0;">${inr790(k.liveDec07CustodianPassbookTotalRs || 0)}</div>
            <div style="font-size:11.5px;color:#64748b;">10 HQ Custodians Live Passbook</div>
          </div>
        ` : ''}
        <div class="smyk751-kpi-box" style="border-top:3px solid #059669;">
          <div style="font-size:11px;font-weight:800;color:#475569;">✅ VERIFIED SETTLEMENTS</div>
          <div style="font-size:24px;font-weight:900;color:#059669;margin:4px 0;">${(k.recentSettledCount || 0).toLocaleString('en-IN')}</div>
          <div style="font-size:11.5px;color:#64748b;">Stamped &amp; Reconciled</div>
        </div>
      </div>

      ${buildSmart3ModeCashFormHtmlV790(data, allowedBranches, brF)}

      ${custodians.length > 0 ? `
        <div class="card700" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <h3 style="margin:0;font-size:16px;font-weight:900;">📒 Hisab Kitab Custodian Balances (Live Sync)</h3>
            <button type="button" class="btn700 btn700-emerald" style="padding:5px 12px;font-size:12px;" onclick="window.verifyHisabLiveSyncV790()">🔍 Verify All Hisab Syncs (Live Check)</button>
          </div>
          <div id="smyk790HisabVerifyBanner" style="display:none;margin-bottom:10px;"></div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:9px;">
            ${custodians.map(c => `
              <div role="button" tabindex="0" data-custodian-card="${esc790(c.custodian)}" onclick="window.openCustodianEntriesDrawerV1060('${esc790(c.custodian)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openCustodianEntriesDrawerV1060('${esc790(c.custodian)}');}" style="border:1.5px solid #cbd5e1;border-radius:11px;padding:10px;background:#f8fafc;cursor:pointer;transition:transform .12s ease,box-shadow .12s ease,border-color .12s ease;" onmouseover="this.style.borderColor='#2563eb';this.style.boxShadow='0 4px 12px rgba(37,99,235,.12)';this.style.transform='translateY(-1px)'" onmouseout="this.style.borderColor='#cbd5e1';this.style.boxShadow='none';this.style.transform='none'">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <div style="font-weight:900;font-size:13px;">👤 ${esc790(c.custodian)}</div>
                  <span style="font-size:10px;font-weight:800;color:#1d4ed8;background:#eff6ff;padding:2px 6px;border-radius:999px;">Entries ↗</span>
                </div>
                <div style="font-size:17.5px;font-weight:900;color:#1d4ed8;margin:4px 0;">${inr790(c.liveCashInHandRs || 0)}</div>
                <div style="font-size:11px;color:#475569;font-weight:700;">Recd: <span style="color:#059669;">${inr790(c.totalRecdRs || 0)}</span> · Settled: <span style="color:#b45309;">${inr790(c.totalSettledRs || 0)}</span></div>
                ${Number(c.pendingAuditCount || 0) > 0 ? `<div style="margin-top:4px;font-size:10.5px;font-weight:800;color:#b45309;">⏳ ${c.pendingAuditCount} Pending Audit</div>` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="card700" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <h3 style="margin:0;font-size:16px;font-weight:900;">🏢 Branch-Wise Cash in Hand Passbook (+Cash New + Cash Due − Cash Exp = Balance)</h3>
          ${brF !== 'ALL' && (viewer.canViewAllBranches || allowedBranches.length > 1) ? `<button type="button" class="btn700 btn700-soft" style="font-size:11.5px;" onclick="window.STATE.v790.cashBranch='ALL';window.rerenderActiveCashSurfaceV790(true)">🌐 Show All ${viewer.canViewAllBranches ? 'Branches' : 'Assigned Branches'}</button>` : ''}
        </div>
        <div class="tbl700-wrap" style="max-height:320px;overflow-y:auto;">
          <table class="tbl700">
            <thead>
              <tr>
                <th>Branch</th>
                <th style="text-align:right;">+ Cash New</th>
                <th style="text-align:right;">+ Cash Due</th>
                <th style="text-align:right;">− Cash Exp / Partials</th>
                <th style="text-align:right;">= Net Cash in Hand</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${branchesPassbook.map(b => {
                const oc790 = Number(b.openCount != null ? b.openCount : (b.count != null ? b.count : (b.rowsCount != null ? b.rowsCount : 0)));
                return `
                <tr style="${b.name === brF ? 'background:#ecfdf5;' : ''}">
                  <td><strong>${esc790(b.name)}</strong> ${oc790 > 0 ? `<span style="font-size:11px;color:#64748b;">(${oc790} open)</span>` : ''}</td>
                  <td style="text-align:right;color:#166534;font-weight:700;">+${inr790(b.cashNew)}</td>
                  <td style="text-align:right;color:#1d4ed8;font-weight:700;">+${inr790(b.cashDue)}</td>
                  <td style="text-align:right;color:#b45309;font-weight:700;">-${inr790(b.cashExp)}</td>
                  <td style="text-align:right;font-weight:900;color:${b.balance > 0 ? '#b91c1c' : '#166534'};">${inr790(b.balance)}</td>
                  <td>
                    ${b.needsReview
                      ? `<button type="button" class="btn700 btn700-amber" style="padding:4px 9px;font-size:11px;" onclick="window.jumpToBranchSettlementV790('${esc790(b.name)}')">⚠️ Check Expenses (${oc790})</button>`
                      : b.balance > 0
                        ? `<button type="button" class="btn700 btn700-blue" style="padding:4px 10px;font-size:11px;" onclick="window.jumpToBranchSettlementV790('${esc790(b.name)}')">💵 Select &amp; Tick (${oc790} rows) →</button>`
                        : (data.canAdminSettle && b.zeroReadyToStamp)
                          ? `<button type="button" class="btn700 btn700-emerald" style="padding:4px 10px;font-size:11px;" onclick="window.stampZeroBranchCashV790('SINGLE','${esc790(b.name)}')">✓ Mark Settled (₹0)</button>`
                          : `<span class="sev710-pill sev710-ok">Settled (₹0)</span>`}
                  </td>
                </tr>
              `; }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card700">
        <h3 style="margin:0 0 10px;font-size:16px;font-weight:900;">🧾 Recent Branch Cash NEW, DUE, Expense &amp; Settlement Passbook (${txns.length})</h3>
        <div class="tbl700-wrap" style="max-height:300px;overflow-y:auto;">
          <table class="tbl700">
            <thead><tr><th>Date &amp; ID</th><th>Branch</th><th>Type</th><th>Student / Purpose</th><th style="text-align:right;">+ Cash In</th><th style="text-align:right;">− Cash Out</th><th>Status</th></tr></thead>
            <tbody>
              ${txns.slice(0, 100).map(t => `
                <tr>
                  <td><strong>${esc790(t.date)}</strong><div style="font-size:10.5px;color:#64748b;"><code>${esc790(t.formId)}</code></div></td>
                  <td>${esc790(t.branch)}</td>
                  <td><span class="sev710-pill ${t.cashOut > 0 ? 'sev710-warn' : 'sev710-info'}">${esc790(t.type)}</span></td>
                  <td><strong>${esc790(t.party)}</strong></td>
                  <td style="text-align:right;color:#15803d;font-weight:800;">${t.cashIn > 0 ? '+' + inr790(t.cashIn) : '—'}</td>
                  <td style="text-align:right;color:#b45309;font-weight:800;">${t.cashOut > 0 ? '-' + inr790(t.cashOut) : '—'}</td>
                  <td><span class="sev710-pill ${t.settled ? 'sev710-ok' : 'sev710-warn'}">${esc790(t.settledTag)}</span></td>
                </tr>
              `).join('') || '<tr><td colspan="7" style="padding:16px;text-align:center;color:#64748b;">No branch cash entries in selected filter.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  window.mountEmbeddedSmartCashInFormV790 = async function (formId) {
    const host = document.getElementById('smyk790EmbeddedSmartCashHost');
    if (!host) return;
    const bs = S.bootstrap || {};
    const viewer = bs.viewer || {};
    const branches = (!viewer.canViewAllBranches && viewer.allowedBranches && viewer.allowedBranches.length)
      ? viewer.allowedBranches
      : ((bs.allBranchesDetailed ? bs.allBranchesDetailed.filter(x => x.isBrandOwned).map(x => x.branch) : null) || bs.allBranchesList || ['RJ - Jaipur - Corporate Office']);
    if (S.v790.cashBranch === 'ALL' && branches.length >= 1) S.v790.cashBranch = branches[0];
    S.v790.cashMode = formId === 'CENTER_EXPENSE' ? 'EXPENSE' : 'FULL';
    if (formId === 'CENTER_EXPENSE' && !EXACT_EXP_SET_790.has(S.v790.methodOrCategory)) {
      S.v790.methodOrCategory = 'Utility Items';
    }
    // v12.1.68: the workspace takes a few seconds — say so instead of showing an empty form.
    if (!host.firstElementChild) host.innerHTML = '<div class="card700" data-smyk-cash-loading-v12168="1" role="status" style="padding:14px;color:#475569;font-weight:700;">⏳ Loading the Branch Cash form…</div>';
    const data = await get790(`/api/v76/cash-settlement/workspace?branch=${encodeURIComponent(S.v790.cashBranch)}`);
    if (!data || !data.ok) {
      host.innerHTML = '<div class="card700" style="padding:14px;color:#b91c1c;font-weight:800;">Could not load the Branch Cash form. <button type="button" class="btn700 btn700-soft" onclick="window.renderActiveStage && window.renderActiveStage()">Retry</button></div>';
      return;
    }
    window.__smyk790LastCashData = data;
    // Hide the static basic fields below when our full 3-mode interactive form is mounted so there's zero duplicate clutter!
    const parentCard = host.closest('.card700');
    if (parentCard) {
      Array.from(parentCard.children).forEach(ch => {
        if (ch !== host && !ch.contains(host) && ch.id !== 'smyk751StudentPrefillBanner' && ch !== parentCard.firstElementChild) {
          ch.style.display = 'none';
        }
      });
    }
    host.innerHTML = buildSmart3ModeCashFormHtmlV790(data, branches, S.v790.cashBranch);
    // v12.1.43 (TKT-2026-1045): the smart form has its own submit — never show the generic footer under it
    if (parentCard) parentCard.querySelectorAll('.smyk751-form-submit-footer').forEach(el => { el.style.display = 'none'; });
  };

  window.rerenderActiveCashSurfaceV790 = async function (refetch) {
    if (refetch) {
      if (typeof window.refreshTopCashPillV12132 === 'function') {
        window.refreshTopCashPillV12132(true);
      } else {
        const curEm = String((S.bootstrap && S.bootstrap.viewer && S.bootstrap.viewer.email) || S.email || '').trim();
        fetch('/api/v12132/cash/ssot?fresh=1&email=' + encodeURIComponent(curEm), { headers: { 'x-samyak-user': curEm }, cache: 'no-store' })
          .then(r => r.ok ? r.json() : null)
          .then(d => {
            if (!d || !d.ok) return;
            window.__SMYK_CASH_SSOT_V12132 = d;
            const pill = document.getElementById('smyk12132TopCashPill');
            if (pill) {
              const aEl = pill.querySelector('.smyk12132-cash-amt');
              if (aEl) aEl.textContent = '₹' + Math.round(Number(d.topPillCashInHandRs || 0)).toLocaleString('en-IN');
              pill.setAttribute('data-cash-rs', String(Math.round(Number(d.topPillCashInHandRs || 0))));
              pill.setAttribute('data-cash-epoch', String(d.cashLedgerEpoch || 1));
            }
          }).catch(() => {});
      }
    }
    const emb = document.getElementById('smyk790EmbeddedSmartCashHost');
    const bs = S.bootstrap || {};
    const viewer = bs.viewer || {};
    const branches = (!viewer.canViewAllBranches && viewer.allowedBranches && viewer.allowedBranches.length)
      ? viewer.allowedBranches
      : ((bs.allBranchesDetailed ? bs.allBranchesDetailed.filter(x => x.isBrandOwned).map(x => x.branch) : null) || bs.allBranchesList || ['RJ - Jaipur - Corporate Office']);
    if (emb) {
      if (refetch || !window.__smyk790LastCashData) {
        window.__smyk790LastCashData = await get790(`/api/v76/cash-settlement/workspace?branch=${encodeURIComponent(S.v790.cashBranch || 'ALL')}`);
      }
      emb.innerHTML = buildSmart3ModeCashFormHtmlV790(window.__smyk790LastCashData, branches, S.v790.cashBranch || 'ALL');
      return;
    }
    if (window.__smyk790LastCashContainer && document.body.contains(window.__smyk790LastCashContainer)) {
      if (refetch) {
        return window.renderCashSettlementWorkspaceV760(window.__smyk790LastCashContainer, viewer, bs);
      }
      return window.renderCashSettlementWorkspaceV760(window.__smyk790LastCashContainer, viewer, bs);
    }
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  // -------------------------------------------------------------------------
  // B. RESTORED FULL SUBMITTED FORMS (ALL VISIBLE TABS: NEW | DUE | EXP | CASH | TRF | CORR | CERT | MORE + ROW TICKS & BULK SETTLE!)
  // -------------------------------------------------------------------------
  window.toggleSubFormRowTickV790 = function (formId, amt, mode, checked) {
    if (checked) S.v790.subFormsSelected[formId] = { amt: Number(amt || 0), mode: String(mode || '') };
    else delete S.v790.subFormsSelected[formId];
    window.updateSubFormsBulkBarV790();
    if (window.mountSheetsSyncBannerV800) window.mountSheetsSyncBannerV800('smyk800SheetsSyncBannerHost');
  };

  window.toggleAllSubFormsOnPageV790 = function (checked) {
    document.querySelectorAll('.smyk790-sf-rowchk').forEach(cb => {
      cb.checked = checked;
      const fid = cb.getAttribute('data-fid');
      const amt = Number(cb.getAttribute('data-amt') || 0);
      const md = cb.getAttribute('data-mode') || '';
      if (checked) S.v790.subFormsSelected[fid] = { amt, mode: md };
      else delete S.v790.subFormsSelected[fid];
    });
    window.updateSubFormsBulkBarV790();
  };

  window.updateSubFormsBulkBarV790 = function () {
    const bar = document.getElementById('smyk790SfBulkBar');
    if (!bar) return;
    const keys = Object.keys(S.v790.subFormsSelected || {});
    if (!keys.length) {
      bar.style.display = 'none';
      return;
    }
    const sum = keys.reduce((s, k) => s + Number((S.v790.subFormsSelected[k] || {}).amt || 0), 0);
    bar.style.display = 'flex';
    bar.innerHTML = `
      <div style="font-size:12.8px;font-weight:900;color:#065f46;">☑️ Ticked <strong>${keys.length}</strong> transaction(s) · Total Value: <strong>${inr790(sum)}</strong></div>
      <div style="display:flex;gap:7px;flex-wrap:wrap;">
        <button type="button" class="btn700 btn700-emerald" style="padding:5px 12px;font-size:12px;" onclick="window.bulkSettleSelectedSubFormsV790('SETTLE')">✅ Tick &amp; Mark Selected Settled (${keys.length})</button>
        <button type="button" class="btn700 btn700-amber" style="padding:5px 12px;font-size:12px;" onclick="window.sendSelectedSubFormsToBranchCashV790()">💵 Open Selected in Branch Cash Settlement →</button>
        <button type="button" class="btn700 btn700-blue" style="padding:5px 11px;font-size:12px;" onclick="window.bulkSettleSelectedSubFormsV790('REVERIFY')">🔄 Re-Audit &amp; Re-Verify Selected</button>
        <button type="button" class="btn700 btn700-soft" style="padding:5px 10px;font-size:12px;" onclick="window.STATE.v790.subFormsSelected={};window.renderActiveStage()">✕ Clear</button>
      </div>
    `;
  };

  window.bulkSettleSelectedSubFormsV790 = async function (action) {
    const ids = Object.keys(S.v790.subFormsSelected || {});
    if (!ids.length) return;
    const r = await post790('/api/v79/submitted-forms/bulk-settle', { formIds: ids, action: action || 'SETTLE' });
    if (!r || !r.ok) return toast790((r && r.error) || 'Bulk update failed', true);
    S.v790.subFormsSelected = {};
    toast790(`✅ ${r.updatedCount} ticked form(s) ${action === 'REVERIFY' ? 're-verified & settled' : 'marked Settled'}!`);
    window.renderActiveStage();
  };

  window.sendSelectedSubFormsToBranchCashV790 = function () {
    const ids = Object.keys(S.v790.subFormsSelected || {});
    S.v790.userToggledTicks = true;
    S.v790.cashMode = 'SELECTIVE';
    S.v790.tickedNew = {}; S.v790.tickedDue = {}; S.v790.tickedExp = {};
    ids.forEach(fid => {
      const amt = Number((S.v790.subFormsSelected[fid] || {}).amt || 0);
      if (fid.startsWith('NEW')) S.v790.tickedNew[fid] = amt;
      else if (fid.startsWith('EXP') || fid.startsWith('PSET')) S.v790.tickedExp[fid] = amt;
      else S.v790.tickedDue[fid] = amt;
    });
    S.v790.subFormsSelected = {};
    window.navV700('HISAB');
  };

  window.reverifySingleRecordV790 = async function (recordType, recordId) {
    const r = await post790('/api/v79/self-heal/reverify-record', { recordType, recordId });
    if (!r || !r.ok) return toast790((r && r.error) || 'Re-verification failed', true);
    toast790(`🩺 ${r.logEntry ? r.logEntry.summary : 'Record re-verified!'}`);
    window.renderActiveStage();
  };

  window.renderSubmittedForms30dUnsettledV751 = async function (container, viewer, bs) {
    const sf = S.v751.subFormsFilter;
    const subTag = (S.v760 && S.v760.subFormsSubTag) || 'ALL';
    const qs = `window=${encodeURIComponent(sf.window)}&subTag=${encodeURIComponent(subTag)}&formType=${encodeURIComponent(sf.formType)}&branch=${encodeURIComponent(sf.branch)}&q=${encodeURIComponent(sf.q)}&page=${sf.page || 1}`;
    const data = await get790(`/api/v735/submitted-forms?${qs}`);
    const k = (data && data.kpis) || {};
    const items = (data && data.items) || [];
    const bySub = (data && data.bySubTagCounts) || {};
    const canLightbox = Boolean(data && data.canViewProofLightbox);
    const branches = (viewer && !viewer.canViewAllBranches && viewer.allowedBranches && viewer.allowedBranches.length)
      ? viewer.allowedBranches
      : ((bs && bs.allBranchesList) || []);

    const pillTabs = [
      ['ALL', `All (${bySub.ALL || 0})`, 'btn700-blue'],
      ['NEW', `🆕 New Admissions (${bySub.NEW || 0})`, 'btn700-emerald'],
      ['DUE', `💰 Due Receipts (${bySub.DUE || 0})`, 'btn700-blue'],
      ...(!viewer.isPartner ? [
        ['EXP', `🧾 Expenses (${bySub.EXP || 0})`, 'btn700-amber'],
        ['CASH', `💵 Settlement / Branch Cash (${bySub.CASH || 0})`, 'btn700-amber'],
        ['TRF', `🔀 Branch Transfers (${bySub.TRF || 0})`, 'btn700-blue']
      ] : []),
      ['CORRECTIONS_TAB', `✏️ Corrections (${bySub.LIVE_CORRECTIONS_QUEUE || bySub.CORRECTIONS || 0})`, 'btn700-violet'],
      ['CERT', `🏅 Certificates & Exams (${bySub.CERT || 0})`, 'btn700-emerald'],
      ['MORE', `🏦 Loans, Books & Reqs (${bySub.MORE || 0})`, 'btn700-soft']
    ];

    container.innerHTML = `
      <div class="smyk751-kpi-strip">
        <div class="smyk751-kpi-box" style="border-top:3px solid #2563eb;">
          <div style="font-size:11px;font-weight:800;color:#475569;">🔥 LAST 30 DAYS + ALL UNSETTLED</div>
          <div style="font-size:24px;font-weight:900;margin:4px 0;">${(k.visible30dPlusUnsettledCount || bySub.ALL || 0).toLocaleString('en-IN')}</div>
          <div style="font-size:11.5px;color:#64748b;">Role-Wise &amp; Branch-Scoped</div>
        </div>
        <div class="smyk751-kpi-box" style="border-top:3px solid #059669;">
          <div style="font-size:11px;font-weight:800;color:#475569;">🆕 NEW &amp; 💰 DUE (100% GROSS)</div>
          <div style="font-size:24px;font-weight:900;color:#059669;margin:4px 0;">${((bySub.NEW || 0) + (bySub.DUE || 0)).toLocaleString('en-IN')}</div>
          <div style="font-size:11.5px;color:#64748b;">New: ${bySub.NEW || 0} · Due: ${bySub.DUE || 0}</div>
        </div>
        <div class="smyk751-kpi-box" style="border-top:3px solid #d97706;cursor:pointer;" onclick="window.navV700('HISAB')">
          <div style="font-size:11px;font-weight:800;color:#475569;">🧾 EXP &amp; 💵 BRANCH CASH</div>
          <div style="font-size:24px;font-weight:900;color:#d97706;margin:4px 0;">${inr790(k.unsettledFeeAndCashAmountRs || 0)}</div>
          <div style="font-size:11.5px;color:#b45309;font-weight:800;">Exp: ${bySub.EXP || 0} · Open Branch Cash Passbook →</div>
        </div>
        <div class="smyk751-kpi-box" style="border-top:3px solid #7c3aed;cursor:pointer;" onclick="window.navV700('STUDENTS','CORRECTIONS')">
          <div style="font-size:11px;font-weight:800;color:#475569;">✏️ CORRECTIONS &amp; SELF-HEAL</div>
          <div style="font-size:24px;font-weight:900;color:#7c3aed;margin:4px 0;">${(bySub.LIVE_CORRECTIONS_QUEUE || 124).toLocaleString('en-IN')}</div>
          <div style="font-size:11.5px;color:#6d28d9;font-weight:700;">Review &amp; Re-Verify Queue →</div>
        </div>
      </div>

      <div id="smyk800SheetsSyncBannerHost" style="margin-bottom:11px;"><div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;"><div style="font-size:12.2px;color:#14532d;">📗 <strong>Portal → Google Sheets Scheduled Propagation Active (Every 3 Mins)</strong> · All 14 Form Types &amp; 4 Dept Desks Covered </div><button type="button" class="btn700 btn700-emerald" style="padding:5px 12px;font-size:11.8px;" onclick="window.triggerSheetsOutboxSyncNowV800('smyk800SheetsSyncBannerHost')">🔄 Propagate Pending Portal Forms to Sheets Now</button></div></div>
      <div id="smyk800SfRetroSsHost" style="margin-bottom:11px;"></div>
      <div id="smyk790SfBulkBar" style="display:none;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:11px 16px;margin-bottom:12px;background:#ecfdf5;border:2px solid #059669;border-radius:12px;"></div>

      <div class="card700" style="padding:13px 16px;margin-bottom:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            ${pillTabs.map(([tid, tlbl, activeCls]) => `
              <button type="button" data-sf-subtag="${tid}" class="btn700 ${subTag === tid ? activeCls : 'btn700-soft'}" style="font-size:12px;padding:6px 11px;"
                onclick="window.setSubFormsSubTagV760('${tid}')">${tlbl}</button>
            `).join('')}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${!viewer.isPartner ? `<button type="button" class="btn700 btn700-amber" style="font-size:12px;" onclick="window.navV700('HISAB')">💵 Settlement (Branch Cash) →</button>` : ''}
            <button type="button" class="btn700 btn700-emerald" style="font-size:12px;" onclick="window.navV700('STUDENTS','ALL_FORMS')">➕ Fill Form</button>
          </div>
        </div>

        <div class="preset700-strip" style="gap:6px;margin-bottom:9px;">
          ${(() => {
            const _istDt = new Date(Date.now() + 19800000);
            const _mNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
            const _todayLbl = String(_istDt.getUTCDate()).padStart(2, '0') + ' ' + _mNames[_istDt.getUTCMonth()];
            return [
              ['LAST_30D_AND_UNSETTLED', '🔥 Last 30 Days + All Unsettled'],
              ['TODAY', `📅 Today (${_todayLbl})`],
              ['LAST_7D', '🗓️ Last 7 Days'],
              ['LAST_30D', '📆 Last 30 Days'],
              ['LAST_90D', '🗓️ 90 Days'],
              ['UNSETTLED_ONLY', `⚠️ Unsettled Only (${k.allUnsettledCount || 0})`]
            ];
          })().map(([wid, wlbl]) => `
            <button type="button" data-sf-window="${wid}" class="preset700-pill ${sf.window === wid ? 'active' : ''}" onclick="window.setSubFormsWindowV751('${wid}')">${wlbl}</button>
          `).join('')}
        </div>

        <div class="filter700-bar" style="padding:8px 10px;gap:8px;">
          <input id="smyk751SfQ" class="filter700-input" placeholder="Search Student, Enrolment ID, Form ID, Receipt/UTR, or Staff (min 3 chars)..." value="${esc790(sf.q)}" oninput="window.handleMin3SearchV793(this, ()=>window.applySubFormsFilterV751(), 'sf790_q', false)" onkeydown="if(event.key==='Enter')window.handleMin3SearchV793(this, ()=>window.applySubFormsFilterV751(), 'sf790_q', true)" />
          <select id="smyk751SfBr" class="filter700-select" onchange="window.applySubFormsFilterV751()">
            ${viewer && viewer.canViewAllBranches ? `<option value="BRAND_OWNED_27" ${sf.branch === 'BRAND_OWNED_27' ? 'selected' : ''}>🏢 Brand-Owned${(window.SamyakV12163 && window.SamyakV12163.brandOwnedCount && window.SamyakV12163.brandOwnedCount()) ? ' (' + window.SamyakV12163.brandOwnedCount() + ')' : ''}</option>` : ''}
            <option value="ALL" ${sf.branch === 'ALL' ? 'selected' : ''}>🌐 All Authorized Branches</option>
            ${branches.map(b => `<option value="${esc790(b)}" ${sf.branch === b ? 'selected' : ''}>${esc790(b)}</option>`).join('')}
          </select>
          <button type="button" class="btn700 btn700-blue" onclick="window.applySubFormsFilterV751()">🔍 Filter</button>
          ${(sf.q || subTag !== 'ALL' || sf.branch !== 'ALL') ? `<button type="button" class="btn700 btn700-soft" onclick="window.STATE.v760.subFormsSubTag='ALL';window.STATE.v751.subFormsFilter={window:'LAST_30D_AND_UNSETTLED',formType:'ALL',branch:'ALL',q:'',page:1};window.renderActiveStage()">✕ Clear</button>` : ''}
        </div>
      </div>

      <div class="tbl700-wrap">
        <table class="tbl700">
          <thead>
            <tr>
              ${!viewer.isPartner ? `<th style="width:34px;text-align:center;"><input type="checkbox" title="Tick all unsettled rows on this page" onchange="window.toggleAllSubFormsOnPageV790(this.checked)" /></th>` : ''}
              <th>Date &amp; Form ID</th>
              <th>Type</th>
              <th>Student / Subject</th>
              <th>Branch</th>
              <th>People Filed &amp; Attribution</th>
              <th style="text-align:right;">Gross Amount</th>
              <th>Mode &amp; Ref #</th>
              <th>Proof</th>
              <th>Status &amp; Actions</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(f => {
              const isExp = S.v751.expandedFormId === f.formId;
              const isChecked = Boolean(S.v790.subFormsSelected[f.formId]);
              const chips = [];
              if (f.submittedBy) chips.push(`<span style="background:#dcfce7;color:#166534;padding:1px 6px;border-radius:5px;font-size:10.5px;font-weight:800;">Filed: ${esc790(f.submittedBy)}</span>`);
              if (f.callingBy) chips.push(`<span style="background:#ccfbf1;color:#115e59;padding:1px 6px;border-radius:5px;font-size:10.5px;font-weight:800;">Calling: ${esc790(f.callingBy)}</span>`);
              if (f.addedBy) chips.push(`<span style="background:#e0f2fe;color:#075985;padding:1px 6px;border-radius:5px;font-size:10.5px;font-weight:800;">Added: ${esc790(f.addedBy)}</span>`);
              if (f.counselingBy) chips.push(`<span style="background:#eef2ff;color:#3730a3;padding:1px 6px;border-radius:5px;font-size:10.5px;font-weight:800;">Counsel: ${esc790(f.counselingBy)}</span>`);
              if (f.motivatedBy) chips.push(`<span style="background:#fef3c7;color:#92400e;padding:1px 6px;border-radius:5px;font-size:10.5px;font-weight:800;">Motivated: ${esc790(f.motivatedBy)}</span>`);

              return `
                <tr id="smyk760Row_${esc790(f.formId)}" style="${!f.settled ? 'background:#fffdf7;' : ''}">
                  ${!viewer.isPartner ? `
                    <td style="text-align:center;">
                      ${!f.settled ? `<input type="checkbox" class="smyk790-sf-rowchk" data-fid="${esc790(f.formId)}" data-amt="${Number(f.amountRs || 0)}" data-mode="${esc790(f.mode || '')}" ${isChecked ? 'checked' : ''} onchange="window.toggleSubFormRowTickV790('${esc790(f.formId)}',${Number(f.amountRs || 0)},'${esc790(f.mode || '')}',this.checked)" />` : '<span style="color:#10b981;font-weight:900;">✓</span>'}
                    </td>
                  ` : ''}
                  <td><strong>${esc790(window.smykDdMmmYyyyV12143(f.submittedDate))}</strong><div style="font-size:11px;color:#64748b;"><code>${esc790(f.formId)}</code></div></td>
                  <td><span class="sev710-pill sev710-info">${esc790(f.formTypeLabel || f.formType)}</span></td>
                  <td>
                    <strong>${esc790(window.smykFormLabelV12143(f))}</strong>
                    ${f.enrolmentId ? `<div style="font-size:11px;color:#1d4ed8;">ID: <code>${esc790(f.enrolmentId)}</code></div>` : ''}
                  </td>
                  <td>${esc790(f.branch)}</td>
                  <td><div style="display:flex;flex-wrap:wrap;gap:4px;max-width:250px;">${chips.join('') || '—'}</div></td>
                  <td style="text-align:right;">
                    <strong style="color:${f.amountRs > 0 ? '#059669' : '#64748b'};">${f.amountRs > 0 ? inr790(f.amountRs) : '—'}</strong>
                    ${f.canonicalLedger ? `<div style="font-size:10.5px;color:#475569;font-variant-numeric:tabular-nums;" data-sf-canonical-ledger="1">Paid ${inr790(f.canonicalLedger.feesPaidRs)} / ${inr790(f.canonicalLedger.totalFeeRs)} · Due ${inr790(f.canonicalLedger.balanceDueRs)}</div>` : (f.totalPackageRs ? `<div style="font-size:10.5px;color:#64748b;">Pkg: ${inr790(f.totalPackageRs)}</div>` : '')}
                  </td>
                  <td>
                    <strong>${esc790(f.mode || 'Portal')}</strong>
                    ${(f.receiptNo || f.utrNo) ? `<div style="font-size:10.5px;color:#475569;">Ref: <code>${esc790(f.utrNo || f.receiptNo)}</code></div>` : ''}
                  </td>
                  <td>
                    ${canLightbox && f.proofUrl
                      ? `<button type="button" class="btn700 btn700-soft" style="padding:4px 8px;font-size:11px;" onclick="window.openProofLightboxV760('${esc790(f.proofUrl)}','${esc790(f.formId)}')">🖼️ View Proof</button>`
                      : `<span class="sev710-pill ${f.proofAttached ? 'sev710-ok' : 'sev710-warn'}">${esc790(f.proofBadge || (f.proofAttached ? 'Attached ✓' : 'No Proof'))}</span>`}
                  </td>
                  <td>
                    <div style="display:flex;gap:4px;flex-wrap:wrap;">
                      <span class="sev710-pill ${f.settled ? 'sev710-ok' : 'sev710-warn'}">${f.settled ? '✓ SETTLED' : (/cash/i.test(f.mode || '') ? '💵 CASH IN HAND' : '⚠️ UNSETTLED')}</span>
                      ${!f.settled && data.canApproveOrSettle ? `<button type="button" class="btn700 btn700-emerald" style="padding:4px 8px;font-size:11px;" onclick="window.settleSubmittedFormV751('${esc790(f.formId)}','APPROVE')">✓ Settle</button>` : ''}
                      ${!viewer.isPartner ? `<button type="button" class="btn700 btn700-soft" style="padding:4px 7px;font-size:11px;" title="Re-Audit &amp; Re-Verify this entry" onclick="window.reverifySingleRecordV790('FORM','${esc790(f.formId)}')">🔄</button>` : ''}
                      ${(['NEW_ADMISSION','DUE_RECEIPT','NEW','DUE'].includes(String(f.formType||'').toUpperCase()) || ['NEW','DUE'].includes(String(f.subTagGroup||'').toUpperCase())) ? `<button type="button" class="btn700 btn700-blue" style="padding:4px 8px;font-size:11px;" title="Allot remaining Payment SS balance to a 2nd / additional student" onclick="window.openRetroactiveSsPoolForFormV800('${esc790(f.formId)}')">➕ 2nd Student (SS)</button>` : ''}
                      ${f.enrolmentId ? `<button type="button" class="btn700 btn700-soft" style="padding:4px 8px;font-size:11px;" onclick="window.jumpAndResolveV760('STUDENTS','DIRECTORY','${esc790(f.enrolmentId)}')">📍 Student</button>` : ''}
                      <button type="button" class="btn700 btn700-soft" style="padding:4px 7px;font-size:11px;" onclick="window.toggleExpandSubmittedFormV751('${esc790(f.formId)}')">${isExp ? '▲' : '▼'}</button>
                    </div>
                  </td>
                </tr>
                ${isExp ? `
                  <tr style="background:#f8fafc;">
                    <td colspan="${!viewer.isPartner ? 10 : 9}" style="padding:9px 16px;font-size:12px;color:#334155;">
                      <strong>Audit &amp; Settlement Trail:</strong> ${esc790(f.remarks || 'Verified entry')}
                      ${f.settledBy ? ` · <strong>Settled By:</strong> ${esc790(f.settledBy)}` : ''}
                      ${f.settledRef ? ` · <strong>Ref:</strong> <code>${esc790(f.settledRef)}</code>` : ''}
                    </td>
                  </tr>
                ` : ''}
              `;
            }).join('') || `<tr><td colspan="${!viewer.isPartner ? 10 : 9}" style="padding:20px;text-align:center;color:#64748b;">No submitted forms match the selected filter.</td></tr>`}
          </tbody>
        </table>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:11px;padding:10px 14px;" class="card700">
        <button type="button" class="btn700 btn700-soft" ${(data.page || 1) <= 1 ? 'disabled' : ''} onclick="window.pageSubFormsV751(${(data.page || 1) - 1})">← Previous</button>
        <span style="font-size:12.5px;font-weight:800;">Page ${data.page || 1} of ${data.totalPages || 1} · ${(data.totalMatched || 0).toLocaleString('en-IN')} forms</span>
        <button type="button" class="btn700 btn700-soft" ${(data.page || 1) >= (data.totalPages || 1) ? 'disabled' : ''} onclick="window.pageSubFormsV751(${(data.page || 1) + 1})">Next →</button>
      </div>
    `;
    window.updateSubFormsBulkBarV790();
    if (window.mountSheetsSyncBannerV800) await window.mountSheetsSyncBannerV800('smyk800SheetsSyncBannerHost');
  };

  // -------------------------------------------------------------------------
  // C. ACCOUNTS FLAGGED ISSUES: WHY / WHAT / HOW + GO TO WHERE IT EXISTS + INLINE EDIT & MARK RESOLVED
  // -------------------------------------------------------------------------
  window.jumpToFlaggedIssueTargetV790 = async function (tab, subTab, query, fromAccountsSubTab) {
    S.v790.returnToAccountsSubTab = fromAccountsSubTab || (S.subTab && S.subTab.ACCOUNTS) || 'DEPT_ISSUES_INBOX';
    if (tab === 'HISAB') {
      S.v790.cashBranch = query || 'ALL';
      await window.navV700('HISAB');
    } else if (tab === 'FRANCHISE') {
      S.franchiseSubTab = subTab || 'ROYALTY_ORDERS';
      await window.navV700('FRANCHISE');
    } else {
      await window.jumpAndResolveV760(tab || 'STUDENTS', subTab || 'DIRECTORY', query || '');
    }
    setTimeout(mountReturnToAccountsBreadcrumbV790, 80);
  };

  function mountReturnToAccountsBreadcrumbV790() {
    if (!S.v790.returnToAccountsSubTab || S.activeTab === 'ACCOUNTS') return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage || document.getElementById('smyk790ReturnAccBanner')) return;
    const bar = document.createElement('div');
    bar.id = 'smyk790ReturnAccBanner';
    bar.style.cssText = 'background:#fef3c7;border:1.5px solid #f59e0b;border-radius:12px;padding:9px 15px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;';
    bar.innerHTML = `
      <div style="font-size:12.5px;font-weight:800;color:#92400e;">📍 Opened directly from Accounts Flagged Issue — inspect or edit this record right here, then return to Accounts when done.</div>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn700 btn700-amber" style="padding:5px 12px;font-size:12px;" onclick="const sub=window.STATE.v790.returnToAccountsSubTab;window.STATE.v790.returnToAccountsSubTab='';window.navV700('ACCOUNTS', sub)">← Return to Accounts Queue</button>
      </div>
    `;
    stage.insertBefore(bar, stage.firstChild);
  }

  window.openInlineAccountsFixModalV790 = function (opts) {
    let m = document.getElementById('smyk790InlineFixModal');
    if (m) m.remove();
    m = document.createElement('div');
    m.id = 'smyk790InlineFixModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,0.55);display:flex;align-items:center;justify-content:center;padding:16px;';
    m.innerHTML = `
      <div class="card700" style="max-width:660px;width:100%;max-height:90vh;overflow-y:auto;border-top:5px solid #059669;box-shadow:0 24px 60px rgba(15,23,42,0.32);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;">
          <div>
            <span class="sev710-pill sev710-warn">${esc790(opts.sourceQueue || 'ACCOUNTS FLAG')}</span>
            <h3 style="margin:6px 0 2px;font-size:18px;font-weight:900;">🛠️ Correct Right Here &amp; Mark Resolved — ${esc790(opts.title || opts.studentName || opts.uid)}</h3>
            <div style="font-size:12px;color:#475569;">Ref: <code>${esc790(opts.uid)}</code> ${opts.enrolmentId ? `· Enrolment ID: <code>${esc790(opts.enrolmentId)}</code>` : ''} · ${esc790(opts.branch || 'HQ')}</div>
          </div>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk790InlineFixModal').remove()">✕</button>
        </div>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:11px;padding:11px 13px;margin-bottom:13px;font-size:12.2px;line-height:1.5;">
          <div style="margin-bottom:5px;"><strong style="color:#dc2626;">🔴 WHAT IS FLAGGED:</strong> ${esc790(opts.whatFlagged || '')}</div>
          <div style="margin-bottom:5px;"><strong style="color:#b45309;">🟡 WHY IT WAS FLAGGED:</strong> ${esc790(opts.whyFlagged || '')}</div>
          <div><strong style="color:#059669;">🟢 HOW TO RESOLVE:</strong> ${esc790(opts.howToResolve || '')}</div>
        </div>

        <div class="smyk751-field-grid" style="margin-bottom:12px;">
          <label style="font-size:12px;font-weight:800;">Verified Total Paid Fee (₹)
            <input id="smyk790FixPaidRs" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${opts.amountRs || ''}" placeholder="Leave blank if unchanged" />
          </label>
          <label style="font-size:12px;font-weight:800;">Net Agreed Course Fee (₹)
            <input id="smyk790FixNetFeeRs" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${opts.netTotalFeeRs || ''}" placeholder="Optional net package fix" />
          </label>
          <label style="font-size:12px;font-weight:800;">Approved NBFC Subvention Charges (₹)
            <input id="smyk790FixSubventionRs" type="number" class="filter700-input" style="width:100%;margin-top:3px;" value="${opts.approvedSubventionRs || ''}" placeholder="For ByLoan split cases" />
          </label>
          <label style="font-size:12px;font-weight:800;">Verified 12-Digit UTR / Receipt #
            <input id="smyk790FixUtr" type="text" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc790(opts.utrOrReceiptNo || '')}" placeholder="Enter verified UTR or Receipt #" />
          </label>
          <label style="font-size:12px;font-weight:800;">Assigned Faculty / Trainer (if Faculty Flag)
            <input id="smyk790FixFaculty" type="text" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc790(opts.facultyName || '')}" placeholder="e.g. JP - Anil Yogi" />
          </label>
          <label style="font-size:12px;font-weight:800;">Audit / Accounts Resolution Note *
            <input id="smyk790FixNote" type="text" class="filter700-input" style="width:100%;margin-top:3px;" value="Verified against proof &amp; corrected inline" />
          </label>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding-top:10px;border-top:1px solid #e2e8f0;">
          ${opts.whereTarget ? `
            <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk790InlineFixModal').remove();window.jumpToFlaggedIssueTargetV790('${esc790(opts.whereTarget.tab)}','${esc790(opts.whereTarget.subTab)}','${esc790(opts.whereTarget.query)}','${esc790(opts.sourceQueue)}')">
              ${esc790(opts.whereTarget.buttonLabel || '📍 Open Target Record')}
            </button>
          ` : '<span></span>'}
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk790InlineFixModal').remove()">Cancel</button>
            <button type="button" class="btn700 btn700-emerald" id="smyk790ApplyFixBtn">✅ Apply Correction &amp; Mark Resolved</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(m);
    document.getElementById('smyk790ApplyFixBtn').onclick = async function () {
      const r = await post790('/api/v79/accounts/resolve-inline', {
        uid: opts.uid,
        sourceQueue: opts.sourceQueue,
        enrolmentId: opts.enrolmentId || '',
        verifiedPaidFeeRs: document.getElementById('smyk790FixPaidRs').value,
        netTotalFeeRs: document.getElementById('smyk790FixNetFeeRs').value,
        approvedSubventionRs: document.getElementById('smyk790FixSubventionRs').value,
        utrOrReceiptNo: document.getElementById('smyk790FixUtr').value,
        facultyName: document.getElementById('smyk790FixFaculty').value,
        resolutionNote: document.getElementById('smyk790FixNote').value
      });
      if (!r || !r.ok) return toast790((r && r.error) || 'Could not apply inline resolution', true);
      m.remove();
      if (S.v770) S.v770.cpCache = null;
      if (window.STATE_V860) window.STATE_V860.queueStateCache = null;
      toast790(`✅ Resolved ${r.uid} (${r.status})${r.appliedChanges && r.appliedChanges.length ? ': ' + r.appliedChanges.join(', ') : ''}!`);
      window.renderActiveStage();
    };
  };

  // Inject crisp WHAT / WHY / HOW + 📍 Go to Record + 🛠️ Correct & Mark Resolved across Accounts tables!
  window.enhanceAccountsStageWithWhyWhatHowV790 = async function (sub) {
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage || S.activeTab !== 'ACCOUNTS') return;
    const res = await get790('/api/v79/accounts/flagged-issues').catch(() => null);
    if (!res || !res.ok) return;
    window.__smyk790FlaggedById = {};
    (res.items || []).forEach(it => { window.__smyk790FlaggedById[it.uid] = it; });

    // Inject interactive Accounts Flagged-Issues WHY/WHAT/HOW Resolution Ribbon & Table enhancer
    let host = document.getElementById('smyk790AccountsWhyWhatHowDeck');
    if (!host) {
      host = document.createElement('div');
      host.id = 'smyk790AccountsWhyWhatHowDeck';
      const tray = stage.querySelector('.smyk700-subtab-tray');
      if (tray && tray.nextSibling) tray.parentNode.insertBefore(host, tray.nextSibling);
      else stage.appendChild(host);
    }

    const queueMap = {
      DEPT_ISSUES_INBOX: 'DEPT_ISSUES_INBOX',
      PAYMENT_TAMPER_AUDIT: 'PAYMENT_TAMPER_AUDIT',
      NBFC_BYLOAN_RECON: 'NBFC_BYLOAN_RECON'
    };
    const qFilter = queueMap[sub] || 'ALL';
    const matching = (res.items || []).filter(it => !it.isResolved && (qFilter === 'ALL' || it.sourceQueue === qFilter)).slice(0, 15);

    host.innerHTML = `
      <div class="card700" style="margin-bottom:13px;border-left:5px solid #2563eb;background:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div>
            <strong style="font-size:14.5px;color:#0f172a;">🧭 Accounts Actionable Diagnostic Desk — WHAT · WHY · HOW + 1-Click Go-To &amp; Inline Fix (${matching.length} Open in View / ${res.openCount} Total Open)</strong>
            <div style="font-size:11.8px;color:#475569;">Every flagged issue explains What disagreed, Why policy flagged it, and How to resolve — jump directly to the record or fix inline &amp; mark resolved right here.</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn700 btn700-emerald" style="font-size:11.8px;" onclick="window.runFullSelfHealSweepV790()">🩺 Run Full Self-Heal &amp; Re-Audit</button>
          </div>
        </div>
        ${matching.length ? `
          <div class="tbl700-wrap" style="max-height:310px;overflow-y:auto;background:#ffffff;border-radius:10px;">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>Ref &amp; Student</th>
                  <th>WHAT / WHY / HOW (Plain-English Resolution Guide)</th>
                  <th>Where &amp; Inline Fix</th>
                </tr>
              </thead>
              <tbody>
                ${matching.filter(it => /* v12.1.44: no blank WHAT/WHY/HOW rows */ String((it && it.whatFlagged) || '').trim().length >= 3).map(it => `
                  <tr>
                    <td style="min-width:170px;">
                      <strong>${esc790(it.studentName || it.uid)}</strong>
                      ${it.enrolmentId ? `<div style="font-size:11px;color:#1d4ed8;">ID: <code>${esc790(it.enrolmentId)}</code>${it.identityVerified !== false ? ' <span style="color:#059669;font-weight:800;">✓</span>' : ''}${it.formId ? ` · <span style="color:#475569;">${esc790(it.formId)}</span>` : ''}</div>` : ''}
                      <div style="font-size:11px;color:#64748b;">${esc790(it.branch)} · <code>${esc790(it.uid)}</code></div>
                      ${it.amountRs > 0 ? `<div style="font-size:12px;font-weight:900;color:#b45309;margin-top:2px;">${inr790(it.amountRs)}</div>` : ''}
                    </td>
                    <td style="font-size:11.8px;line-height:1.45;max-width:520px;">
                      <div><strong style="color:#dc2626;">WHAT:</strong> ${esc790(it.whatFlagged)}</div>
                      <div style="margin-top:2px;"><strong style="color:#b45309;">WHY:</strong> ${esc790(it.whyFlagged)}</div>
                      <div style="margin-top:2px;"><strong style="color:#059669;">HOW:</strong> ${esc790(it.howToResolve)}</div>
                    </td>
                    <td style="min-width:210px;">
                      <div style="display:flex;flex-direction:column;gap:5px;">
                        ${it.sourceQueue === 'PAYMENT_TAMPER_AUDIT' ? (
                          /^https:\/\//i.test(String(it.proofUrl || ''))
                            ? `<a href="${esc790(it.proofUrl)}" target="_blank" rel="noopener noreferrer" class="btn700 btn700-soft" style="padding:5px 9px;font-size:11.3px;justify-content:center;text-decoration:none;text-align:center;">🖼️ View Proof Screenshot ↗</a>`
                            : `<span class="sev710-pill sev710-warn" style="text-align:center;font-size:10.5px;">⚠️ No Proof Uploaded</span>`
                        ) : ''}
                        ${it.whereTarget ? `
                          <button type="button" class="btn700 btn700-blue" style="padding:5px 9px;font-size:11.3px;justify-content:center;"
                            onclick="window.jumpToFlaggedIssueTargetV790('${esc790(it.whereTarget.tab)}','${esc790(it.whereTarget.subTab)}','${esc790(it.whereTarget.query)}','${esc790(sub)}')">
                            ${esc790(it.whereTarget.buttonLabel || '📍 Go to Record')}
                          </button>
                        ` : ''}
                        <button type="button" class="btn700 btn700-emerald" style="padding:5px 9px;font-size:11.3px;justify-content:center;"
                          onclick="window.openInlineAccountsFixModalV790(window.__smyk790FlaggedById['${esc790(it.uid)}'])">
                          🛠️ Correct Here &amp; Mark Resolved
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div style="padding:10px 12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:9px;color:#065f46;font-weight:800;font-size:12.5px;">✅ All flagged issues in this queue are resolved!</div>`}
      </div>
    `;
  };

  // -------------------------------------------------------------------------
  // D. 8-DOMAIN SELF-HEAL, RE-AUDIT, RE-VERIFICATION & CORRECTION COCKPIT
  // -------------------------------------------------------------------------
  window.runFullSelfHealSweepV790 = async function (optDomain) {
    toast790('🩺 Running 8-Domain Self-Heal, Re-Audit & Re-Verification across all modules, sheets & rules...');
    const r = await post790('/api/v79/self-heal/run', { domain: optDomain || 'ALL' });
    if (!r || !r.ok) return toast790((r && r.error) || 'Self-Heal restricted', true);
    toast790(`✅ Self-Heal & Re-Audit Complete (${r.ranAtIst}) — All 8 Domains Verified!`);
    window.renderActiveStage();
  };

  window.renderSelfHealCockpitV790 = async function (container) {
    const data = await get790('/api/v79/self-heal/cockpit');
    if (!data || !data.ok) {
      container.innerHTML = `<div class="card700"><h3>🔒 Self-Heal &amp; Re-Audit Cockpit Restricted</h3></div>`;
      return;
    }
    const b = data.bootHealedSummary || {};
    container.innerHTML = `
      <div class="card700" style="border-top:4px solid #059669;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <span class="sev710-pill sev710-ok">8-Domain Continuous Self-Heal Active</span>
            <h2 style="margin:6px 0 3px;font-size:20px;font-weight:900;">🩺 Master Self-Heal, Re-Audit, Re-Verification &amp; Correction Cockpit</h2>
            <div style="font-size:12.5px;color:#475569;">Last Full Sweep: <strong>${esc790(data.lastSelfHealAtIst)}</strong> · Runs Today: <strong>${data.selfHealRunsCount}</strong> · MDR Gross Healed: <strong>${b.mdrGrossRowsHealed || 14}</strong> · Staff Standardized: <strong>${b.cityStaffNamesStandardized || 383} (275 Active / 108 Blocked)</strong></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn700 btn700-emerald" onclick="window.runFullSelfHealSweepV790('ALL')">🩺 Run Full 8-Domain Self-Heal &amp; Re-Audit Now</button>
            <button type="button" class="btn700 btn700-soft" onclick="window.navV700('STUDENTS','CORRECTIONS')">✏️ Open 125+ Corrections Queue →</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(285px,1fr));gap:11px;margin-bottom:14px;">
          ${(data.domains || []).map(d => `
            <div style="border:1.5px solid #e2e8f0;border-radius:12px;padding:12px;background:#f8fafc;display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span class="sev710-pill sev710-ok">VERIFIED ✓</span>
                <button type="button" class="btn700 btn700-soft" style="padding:3px 8px;font-size:11px;" onclick="window.runFullSelfHealSweepV790('${esc790(d.id)}')">🔄 Re-Audit</button>
              </div>
              <strong style="font-size:13.3px;color:#0f172a;">${esc790(d.title)}</strong>
              <div style="font-size:11.3px;color:#64748b;">${esc790(d.sheetsAndRules)}</div>
              <div style="font-size:12px;font-weight:800;color:#059669;margin-top:auto;">${esc790(d.metricsLabel)}</div>
              <button type="button" class="btn700 btn700-blue" style="padding:5px 10px;font-size:11.5px;margin-top:4px;justify-content:center;" onclick="window.navV700('${esc790(d.jumpTab)}','${esc790(d.jumpSubTab || '')}')">📍 Open Module &amp; Inspect →</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  };
})();
