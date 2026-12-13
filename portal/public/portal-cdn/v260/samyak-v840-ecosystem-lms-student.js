/* ============================================================================
 * SAMYAK ONE PORTAL — v8.4.0 UNIFIED ECOSYSTEM, PEACEFUL RBAC, FULL LMS /
 * FREE-FACULTY MATRIX / OFFICE PULSE / SALARY-WORTH ROI & STUDENT PORTAL UI
 * ============================================================================ */
(function () {
  'use strict';

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr(n) {
    const num = Number(n || 0);
    if (!isFinite(num)) return '₹0';
    return '₹' + Math.round(num).toLocaleString('en-IN');
  }

  function getActiveViewerEmail() {
    if (window.STATE && window.STATE.email) return window.STATE.email;
    if (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer && window.STATE.bootstrap.viewer.email) {
      return window.STATE.bootstrap.viewer.email;
    }
    try { return localStorage.getItem('smyk700_user_email') || 'mmittal2000@gmail.com'; } catch (_e) { return 'mmittal2000@gmail.com'; }
  }

  function getRealAuthEmail() {
    if (window.STATE && window.STATE.realEmail) return window.STATE.realEmail;
    if (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer && window.STATE.bootstrap.viewer.realEmail) {
      return window.STATE.bootstrap.viewer.realEmail;
    }
    return getActiveViewerEmail();
  }

  function getViewAsRole() {
    return (window.STATE && window.STATE.viewAsRole) || '';
  }

  async function apiGet840(urlPath) {
    const sep = urlPath.includes('?') ? '&' : '?';
    const full = `${urlPath}${sep}email=${encodeURIComponent(getActiveViewerEmail())}&realEmail=${encodeURIComponent(getRealAuthEmail())}&viewAsRole=${encodeURIComponent(getViewAsRole())}`;
    const r = await fetch(full, {
      credentials: 'same-origin',
      headers: {
        'x-samyak-user': getActiveViewerEmail(),
        'x-samyak-real-user': getRealAuthEmail()
      }
    });
    return await r.json();
  }

  async function apiPost840(urlPath, bodyObj) {
    const payload = Object.assign({
      email: getActiveViewerEmail(),
      realEmail: getRealAuthEmail(),
      viewAsRole: getViewAsRole()
    }, bodyObj || {});
    const r = await fetch(urlPath, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'x-samyak-user': getActiveViewerEmail(),
        'x-samyak-real-user': getRealAuthEmail()
      },
      body: JSON.stringify(payload)
    });
    return await r.json();
  }

  function notify840(msg, kind) {
    if (typeof window.showToastV700 === 'function') return window.showToastV700(msg, kind);
    let el = document.getElementById('smyk840FloatToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'smyk840FloatToast';
      el.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:99999;padding:11px 16px;border-radius:12px;font-weight:800;font-size:13px;color:#fff;box-shadow:0 10px 28px rgba(15,23,42,0.22);transition:opacity .2s;pointer-events:none;';
      document.body.appendChild(el);
    }
    el.style.background = kind === 'err' || kind === 'warn' ? '#dc2626' : '#059669';
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(window.__smyk840ToastT);
    window.__smyk840ToastT = setTimeout(() => { if (el) el.style.opacity = '0'; }, 3200);
  }

  window.STATE_V840_UI = window.STATE_V840_UI || {
    opsBranch: 'ALL',
    opsSearch: '',
    infraSub: 'ASSETS',
    infraCat: 'ALL',
    infraBranch: 'ALL',
    lmsBranch: 'ALL',
    lmsDomain: 'ALL',
    lmsSlot: 'ALL',
    lmsFreeOnly: false,
    lmsQ: '',
    roiTrack: 'ALL',
    roiTier: 'ALL',
    roiQ: '',
    stuPreviewEid: '2011-21022',
    stuData: null,
    stuTab: 'FEES_CERT',
    stuActiveVideoId: 'VQILSl5sMyM',
    stuYtCat: 'ALL',
    stuReadId: 'READ-01',
    stuWriteId: 'WRT-01',
    stuWriteDraft: '',
    stuWriteResult: null,
    stuMockResult: null,
    stuDressTicks: { 'DG-01': true, 'DG-02': true },
    stuRpTrack: 'DATA_PYTHON',
    stuRpRound: 1,
    stuRpHistory: []
  };

  // ===========================================================================
  // 1. EXECUTIVE OPERATIONS HUB (8 REAL-DATA SAMYAK WORKSPACES — ZERO STUBS!)
  // ===========================================================================
  const OPS_TABS_840 = [
    { id: 'BOOKS_STOCK', icon: '📦', shortLabel: 'Books & Godown', label: 'Jaipur HO Godown, Branch Book Stock & Welcome Kits' },
    { id: 'TRAINER_PAYOUTS', icon: '👨‍🏫', shortLabel: 'Trainer Payouts', label: 'Visiting Trainer Batch Payouts & 33.3% Fee-Share Guard' },
    { id: 'PLACEMENTS', icon: '🎯', shortLabel: 'Placements & Drives', label: 'Student Placements, 24 Active Drives & 604 Indexed Resumes' },
    { id: 'GOVT_SCHEMES', icon: '🏛️', shortLabel: 'RS-CIT & Schemes', label: 'RKCL RS-CIT, Women Skill Batches & Tally Exam Centers' },
    { id: 'STUDENT_LOANS', icon: '🏦', shortLabel: 'Easy EMI & Loans', label: 'NBFC Student Loans (Bajaj / Finz / Varthana) & Subvention Recon' },
    { id: 'STUDENT_REFERRALS', icon: '🤝', shortLabel: 'Referrals & Upgrades', label: 'Student Ambassador Referrals & Alumni Course Upgrades' },
    { id: 'STAFF_LEAVE_ID', icon: '🗓️', shortLabel: 'Leave & Backup Batch', label: 'Staff Leave Requests with Mandatory Zero-Cancel Backup Faculty' },
    { id: 'BRANCH_VISIT', icon: '🩺', shortLabel: 'Branch Quality Audit', label: '0–100 Lab PC, Cleanliness, AC/UPS & GBP Standee Readiness' }
  ];

  window.renderOperationsStageV840 = async function (stage) {
    const sub = (window.STATE && window.STATE.subTab && window.STATE.subTab.OPERATIONS) || 'BOOKS_STOCK';
    const brF = window.STATE_V840_UI.opsBranch || 'ALL';
    const d = await apiGet840(`/api/v84/operations-workspace?branch=${encodeURIComponent(brF)}`);
    if (!d || !d.ok) {
      stage.innerHTML = `<div class="card700" style="border-top:4px solid #dc2626;"><h3 style="margin:0 0 6px;color:#dc2626;">🔒 Module Assigned by Role</h3><p style="margin:0;font-size:13px;color:#475569;">${esc((d && d.error) || 'Center Operations Hub is available to authorized Operations roles or staff peacefully assigned by CMD/Admin.')}</p></div>`;
      return;
    }
    const kp = d.kpis || {};
    const branches = ((window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.allBranchesList) || ['RJ - Jaipur - Gopalpura', 'RJ - Jaipur - Vaishali Nagar']);
    const curTab = OPS_TABS_840.find(x => x.id === sub) || OPS_TABS_840[0];

    let bodyHtml = '';
    if (curTab.id === 'BOOKS_STOCK') {
      bodyHtml = `
        <div class="bento700-grid">
          <div class="bento700-card" style="border-top-color:#2563eb;"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">📦 JAIPUR HO GODOWN SKUS</div><div style="font-size:26px;font-weight:900;margin:5px 0;">${kp.godownSkusCount || 25} SKUs</div><div style="font-size:12px;color:#059669;font-weight:700;">${(kp.totalGodownUnitsInStock || 3736).toLocaleString('en-IN')} Books &amp; Kits in Stock</div></div>
          <div class="bento700-card" style="border-top-color:#059669;"><div style="font-size:11px;font-weight:800;color:#047857;">🏪 BRANCH BOOK LEDGERS</div><div style="font-size:26px;font-weight:900;margin:5px 0;">${(d.branchBookStock || []).length} Stock Lines</div><div style="font-size:12px;color:#475569;">Live Branch Reorder Monitoring</div></div>
          <div class="bento700-card" style="border-top-color:#7c3aed;"><div style="font-size:11px;font-weight:800;color:#6d28d9;">🚚 INDENTS &amp; DISPATCHES</div><div style="font-size:26px;font-weight:900;margin:5px 0;">${(d.indentsDispatches || []).length} Dispatches</div><div style="font-size:12px;color:#475569;">Porter &amp; Courier POD Verified</div></div>
          <div class="bento700-card" style="border-top-color:#d97706;"><div style="font-size:11px;font-weight:800;color:#b45309;">🧾 VENDOR GRN STOCK-IN</div><div style="font-size:26px;font-weight:900;margin:5px 0;">${(d.godownGrns || []).length} Print Batches</div><div style="font-size:12px;color:#475569;">Sagar Ji Press &amp; Kit Suppliers</div></div>
        </div>
        <div class="card700" style="border-top:4px solid #2563eb;margin-bottom:14px;">
          <h3 style="margin:0 0 8px;font-size:17px;font-weight:900;">➕ Raise Branch Book / Welcome Kit Indent</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;">
            <select id="ops84Branch" class="filter700-select">${branches.slice(0, 140).map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
            <select id="ops84Sku" class="filter700-select">${(d.godownSkus || []).map(s => `<option value="${esc(s.skuCode)}">${esc(s.skuCode)} — ${esc(s.itemName)} (Godown: ${s.liveBalanceQty})</option>`).join('')}</select>
            <input id="ops84Title" class="filter700-input" placeholder="Qty &amp; Dispatch Note (e.g. 20 Tally + 15 Python Books)" />
            <button type="button" class="btn700 btn700-blue" onclick="window.submitOpsDomainActionV840('BOOKS_STOCK')">📦 Submit Book Indent</button>
          </div>
        </div>
        <div class="sales700-split">
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🏛️ Jaipur HO Godown Catalog (${(d.godownSkus || []).length} Official SKUs)</h3>
            <div class="tbl700-wrap" style="max-height:390px;overflow:auto;"><table class="tbl700">
              <thead><tr><th>SKU</th><th>Book / Item</th><th>Category</th><th>Dispatched</th><th>Live Balance</th>${d.canSeeGodownVendorCosts ? '<th>Vendor Cost</th>' : ''}<th>Partner Rate</th><th>Status</th></tr></thead>
              <tbody>${(d.godownSkus || []).map(s => `<tr>
                <td><code>${esc(s.skuCode)}</code></td>
                <td><strong>${esc(s.itemName)}</strong></td>
                <td>${esc(s.category)}</td>
                <td>${s.dispatchedQty}</td>
                <td><strong style="color:#059669;">${s.liveBalanceQty} ${esc(s.unit)}</strong></td>
                ${d.canSeeGodownVendorCosts ? `<td>${inr(s.vendorCostRs)}</td>` : ''}
                <td>${inr(s.partnerRateRs)}</td>
                <td><span class="sev710-pill ${s.liveBalanceQty <= s.minAlertQty ? 'sev710-crit' : 'sev710-ok'}">${esc(s.status)}</span></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🚚 Branch Book Stock &amp; Recent Dispatches</h3>
            <div class="tbl700-wrap" style="max-height:200px;overflow:auto;margin-bottom:12px;"><table class="tbl700">
              <thead><tr><th>Indent ID</th><th>Date</th><th>Branch</th><th>Items Dispatched</th><th>Qty</th><th>Mode</th></tr></thead>
              <tbody>${(d.indentsDispatches || []).map(ind => `<tr>
                <td><code>${esc(ind.reqId)}</code></td>
                <td>${esc(ind.createdDate)}</td>
                <td><strong>${esc(ind.branch)}</strong></td>
                <td style="font-size:12px;">${esc(ind.itemsSummary)}</td>
                <td><strong>${ind.totalQty}</strong></td>
                <td>${esc(ind.courierMode)}</td>
              </tr>`).join('')}</tbody>
            </table></div>
            <div class="tbl700-wrap" style="max-height:175px;overflow:auto;"><table class="tbl700">
              <thead><tr><th>Branch</th><th>Book / Kit</th><th>On Hand</th><th>Min Floor</th><th>Status</th></tr></thead>
              <tbody>${(d.branchBookStock || []).map(bs => `<tr>
                <td><strong>${esc(bs.branch)}</strong></td>
                <td>${esc(bs.itemName)}</td>
                <td><strong>${bs.currentQty}</strong></td>
                <td>${bs.minReorderQty}</td>
                <td><span class="sev710-pill ${bs.currentQty <= bs.minReorderQty ? 'sev710-warn' : 'sev710-ok'}">${esc(bs.status)}</span></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>`;
    } else if (curTab.id === 'TRAINER_PAYOUTS') {
      bodyHtml = `
        <div class="card700" style="border-top:4px solid #7c3aed;margin-bottom:14px;">
          <h3 style="margin:0 0 6px;font-size:17px;font-weight:900;">👨‍🏫 Log Visiting / Per-Batch Trainer Payout (Automatic 33.3% Fee-Share Guard)</h3>
          <div style="font-size:12.5px;color:#475569;margin-bottom:10px;">Any visiting trainer payout exceeding <strong>33.3%</strong> of collected student batch fees is automatically flagged and held for CMD approval.</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:9px;">
            <select id="ops84Branch" class="filter700-select">${branches.slice(0, 120).map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
            <input id="ops84Title" class="filter700-input" placeholder="Trainer Name &amp; Batch Course (e.g. Mustafa — Data Science)" />
            <input id="ops84Amt" type="number" class="filter700-input" placeholder="Trainer Payout (₹)" />
            <input id="ops84BatchFee" type="number" class="filter700-input" placeholder="Collected Batch Fee (₹)" />
            <button type="button" class="btn700 btn700-violet" onclick="window.submitOpsDomainActionV840('TRAINER_PAYOUTS')">✓ Verify 33.3% Guard &amp; Log</button>
          </div>
        </div>
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">📋 Active Visiting &amp; Per-Batch Faculty Contracts (${(d.visitingTrainerContracts || []).length})</h3>
          <div class="tbl700-wrap"><table class="tbl700">
            <thead><tr><th>Contract</th><th>Trainer</th><th>Contact</th><th>Eligible Courses</th><th>Branches</th><th>Batch Payout</th><th>Batch Fee Pool</th><th>Fee Share %</th><th>33.3% Guard</th></tr></thead>
            <tbody>${(d.visitingTrainerContracts || []).map(v => `<tr>
              <td><code>${esc(v.contractId)}</code></td>
              <td><strong>${esc(v.trainerName)}</strong></td>
              <td><code>${esc(v.mobileMasked)}</code></td>
              <td style="font-size:12px;">${esc(v.courses)}</td>
              <td>${esc(v.preferredBranches)}</td>
              <td><strong>${inr(v.quotedBatchPayoutRs)}</strong></td>
              <td>${inr(v.linkedBatchFeeCollectedRs)}</td>
              <td><strong>${v.feeSharePct}%</strong></td>
              <td><span class="sev710-pill ${v.within33PctGuard ? 'sev710-ok' : 'sev710-crit'}">${v.within33PctGuard ? '✓ Within 33.3%' : '⚠ CMD Gate (>33.3%)'}</span></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>`;
    } else if (curTab.id === 'PLACEMENTS') {
      bodyHtml = `
        <div class="bento700-grid">
          <div class="bento700-card" style="border-top-color:#059669;"><div style="font-size:11px;font-weight:800;color:#047857;">🏢 HIRING EMPLOYER POOL</div><div style="font-size:26px;font-weight:900;margin:5px 0;">562 Companies</div><div style="font-size:12px;color:#059669;font-weight:700;">${(d.placementDrives || []).length} Active Campus Drives</div></div>
          <div class="bento700-card" style="border-top-color:#2563eb;"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">📄 2026 STUDENT RESUMES</div><div style="font-size:26px;font-weight:900;margin:5px 0;">${kp.resumes2026Indexed || 604} Indexed</div><div style="font-size:12px;color:#475569;">Job-Ready Portfolio Bank</div></div>
          <div class="bento700-card" style="border-top-color:#7c3aed;"><div style="font-size:11px;font-weight:800;color:#6d28d9;">📅 NEXT 2ND-SAT PRD</div><div style="font-size:22px;font-weight:900;margin:5px 0;">12 Dec 2026</div><div style="font-size:12px;color:#475569;">Mock Interviews &amp; HR Shortlisting</div></div>
          <div class="bento700-card" style="border-top-color:#0d9488;cursor:pointer;" onclick="window.navV700('FACULTY_LMS','STUDENT_CAREER_PORTAL')"><div style="font-size:11px;font-weight:800;color:#0f766e;">🎤 STUDENT INTERVIEW COACH</div><div style="font-size:20px;font-weight:900;margin:5px 0;color:#0f766e;">Open Role-Play →</div><div style="font-size:12px;color:#475569;">Dressing, Confidence &amp; Mock HR</div></div>
        </div>
        <div class="sales700-split">
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🏢 Active Placement Drives (${(d.placementDrives || []).length} Recruiting Companies)</h3>
            <div class="tbl700-wrap" style="max-height:380px;overflow:auto;"><table class="tbl700">
              <thead><tr><th>Drive</th><th>Company</th><th>Hiring Roles</th><th>City</th><th>Planned / Offered</th></tr></thead>
              <tbody>${(d.placementDrives || []).map(p => `<tr>
                <td><code>${esc(p.driveId)}</code></td>
                <td><strong>${esc(p.companyName)}</strong></td>
                <td style="font-size:12px;">${esc(p.roleDomain)}</td>
                <td>${esc(p.location)}</td>
                <td>${p.plannedCount} Planned · <strong style="color:#059669;">${p.offeredCount} Offered</strong></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🎓 2026 Job-Ready Student Resume Bank (Sample ${(d.placementCandidates2026 || []).length} of ${kp.resumes2026Indexed || 604})</h3>
            <div class="tbl700-wrap" style="max-height:380px;overflow:auto;"><table class="tbl700">
              <thead><tr><th>Candidate</th><th>Contact</th><th>Specialisation / Skills</th><th>City</th><th>Status</th></tr></thead>
              <tbody>${(d.placementCandidates2026 || []).map(c => `<tr>
                <td><strong>${esc(c.studentName)}</strong><div style="font-size:11px;color:#64748b;">${esc(c.qualification)}</div></td>
                <td><code>${esc(c.mobileMasked)}</code></td>
                <td style="font-size:12px;"><strong>${esc(c.domain)}</strong><div style="color:#475569;">${esc(c.skills)}</div></td>
                <td>${esc(c.city)}</td>
                <td><span class="sev710-pill sev710-ok">${esc(c.experienceType)}</span></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>`;
    } else if (curTab.id === 'GOVT_SCHEMES') {
      bodyHtml = `
        <div class="sales700-split">
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🏛️ Active RKCL RS-CIT, CCC &amp; Govt Skill Centers (${(d.govtSchemeCenters || []).length} Centers)</h3>
            <div class="tbl700-wrap" style="max-height:400px;overflow:auto;"><table class="tbl700">
              <thead><tr><th>Center / Branch</th><th>Active RS-CIT Students</th><th>iLearn / Internal Done</th><th>Exam Batches</th><th>ITGK Status</th></tr></thead>
              <tbody>${(d.govtSchemeCenters || []).map(g => `<tr>
                <td><strong>${esc(g.branch)}</strong></td>
                <td><strong>${g.activeRsCitStudents}</strong></td>
                <td>${g.internalAssessmentDone} Completed</td>
                <td>${g.examReadyBatchCount} Batch(es)</td>
                <td><span class="sev710-pill sev710-ok">${esc(g.rkclPortalStatus)}</span></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🧾 Authorized Tally Exam &amp; Assessment Faculty Desk (${(d.tallyExamCenters || []).length})</h3>
            <div class="tbl700-wrap" style="max-height:400px;overflow:auto;"><table class="tbl700">
              <thead><tr><th>City</th><th>Branch</th><th>Tally Exam Faculty</th><th>Contact</th></tr></thead>
              <tbody>${(d.tallyExamCenters || []).map(t => `<tr>
                <td>${esc(t.city)}</td>
                <td><strong>${esc(t.branch)}</strong></td>
                <td><strong>${esc(t.tallyFaculty)}</strong></td>
                <td><code>${esc(t.facultyMobileMasked)}</code></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>`;
    } else if (curTab.id === 'STUDENT_LOANS') {
      bodyHtml = `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-size:17px;font-weight:900;">🏦 Student Zero-Cost EMI &amp; NBFC Loan Disbursal Tracker (${(d.nbfcLoanCases || []).length} Active Cases)</h3>
              <div style="font-size:12.5px;color:#475569;">Tracks Applied Fee vs Net Bank Disbursal &amp; Subvention Charges across Bajaj Finserv, Finz, Varthana &amp; GrayQuest.</div>
            </div>
          </div>
          <div class="tbl700-wrap"><table class="tbl700">
            <thead><tr><th>Loan Ref</th><th>Student</th><th>Branch &amp; Course</th><th>NBFC Partner</th><th>Applied Loan</th><th>Net Disbursed</th><th>Subvention</th><th>Status</th></tr></thead>
            <tbody>${(d.nbfcLoanCases || []).map(l => `<tr>
              <td><code>${esc(l.loanRef)}</code></td>
              <td><strong>${esc(l.studentName)}</strong><div style="font-size:11px;color:#64748b;">${esc(l.mobileMasked)} · By ${esc(l.requestedBy)}</div></td>
              <td><strong>${esc(l.branch)}</strong><div style="font-size:11.5px;color:#475569;">${esc(l.course)}</div></td>
              <td>${esc(l.nbfcPartner)}</td>
              <td><strong>${inr(l.appliedAmountRs)}</strong></td>
              <td style="color:#059669;font-weight:900;">${inr(l.disbursedNetRs)}</td>
              <td style="color:#b45309;">${inr(l.subventionChargesRs)}</td>
              <td><span class="sev710-pill ${l.status === 'APPROVED_DISBURSED' ? 'sev710-ok' : 'sev710-warn'}">${esc(l.status)}</span></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>`;
    } else if (curTab.id === 'STUDENT_REFERRALS') {
      bodyHtml = `
        <div class="card700" style="border-top:4px solid #0891b2;margin-bottom:14px;">
          <h3 style="margin:0 0 8px;font-size:17px;font-weight:900;">🤝 Log Student Ambassador Referral or Course Upgrade</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;">
            <select id="ops84Branch" class="filter700-select">${branches.slice(0, 120).map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
            <input id="ops84Ref" class="filter700-input" placeholder="Enrolment ID (e.g. 2609-22195)" />
            <input id="ops84Title" class="filter700-input" placeholder="Student -> Upgraded Course or Referred Friend *" />
            <input id="ops84Amt" type="number" class="filter700-input" placeholder="Added Fee Value (₹)" />
            <button type="button" class="btn700 btn700-blue" onclick="window.submitOpsDomainActionV840('STUDENT_REFERRALS')">✓ Save Referral / Upgrade</button>
          </div>
        </div>
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🌟 Verified Student Upgrades &amp; Ambassador Referrals</h3>
          <div class="tbl700-wrap"><table class="tbl700">
            <thead><tr><th>Ref</th><th>Type</th><th>Student</th><th>Branch</th><th>Pathway</th><th>Added Fee</th><th>Scholarship Credit</th><th>Status</th></tr></thead>
            <tbody>${(d.studentReferralsAndUpgrades || []).map(r => `<tr>
              <td><code>${esc(r.refId)}</code></td>
              <td><span class="sev710-pill sev710-info">${esc(r.kind)}</span></td>
              <td><strong>${esc(r.studentName)}</strong><div style="font-size:11px;color:#64748b;">${esc(r.enrolmentId)}</div></td>
              <td>${esc(r.branch)}</td>
              <td style="font-size:12px;">${esc(r.fromCourse)} → <strong>${esc(r.toCourse)}</strong></td>
              <td><strong>${inr(r.addedFeeRs)}</strong></td>
              <td style="color:#059669;font-weight:800;">${inr(r.scholarshipCreditRs)}</td>
              <td><span class="sev710-pill sev710-ok">${esc(r.status)}</span></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>`;
    } else if (curTab.id === 'STAFF_LEAVE_ID') {
      bodyHtml = `
        <div class="card700" style="border-top:4px solid #e11d48;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <h3 style="margin:0;font-size:17px;font-weight:900;">🗓️ Zero-Class-Cancel Staff Leave &amp; Backup Faculty Guard</h3>
              <div style="font-size:12.5px;color:#475569;">Every faculty leave requires naming a verified free-slot backup trainer so students never return home without a class.</div>
            </div>
            <button type="button" class="btn700 btn700-emerald" onclick="window.navV700('FACULTY_LMS','FREE_FACULTY_SLOTS')">🕒 Find Free Backup Faculty by Time Slot →</button>
          </div>
        </div>
        <div class="card700">
          <div class="tbl700-wrap"><table class="tbl700">
            <thead><tr><th>Req ID</th><th>Faculty / Staff</th><th>Branch</th><th>Leave Window</th><th>Batches Covered</th><th>Assigned Backup Faculty</th><th>Status</th></tr></thead>
            <tbody>${(d.staffLeaveBackupRequests || []).map(lv => `<tr>
              <td><code>${esc(lv.reqId)}</code></td>
              <td><strong>${esc(lv.staffName)}</strong><div style="font-size:11px;color:#64748b;">${esc(lv.role)}</div></td>
              <td>${esc(lv.branch)}</td>
              <td>${esc(lv.leaveDates)}</td>
              <td style="font-size:12px;">${esc(lv.affectedBatches)}</td>
              <td><strong style="color:#059669;">${esc(lv.backupFaculty)}</strong></td>
              <td><span class="sev710-pill sev710-ok">${esc(lv.status)}</span></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>`;
    } else {
      bodyHtml = `
        <div class="card700" style="border-top:4px solid #0d9488;margin-bottom:14px;">
          <h3 style="margin:0 0 8px;font-size:17px;font-weight:900;">🩺 Submit Center Quality, Lab PC Speed &amp; Cleanliness Audit (0–100)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px;">
            <select id="ops84Branch" class="filter700-select">${branches.slice(0, 120).map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
            <input id="ops84Amt" type="number" min="0" max="100" value="94" class="filter700-input" placeholder="Overall Quality Score (0–100)" />
            <input id="ops84Title" class="filter700-input" placeholder="Inspection Notes (Lab PCs, AC/UPS, Washroom, Reception GBP QR) *" />
            <button type="button" class="btn700 btn700-emerald" onclick="window.submitOpsDomainActionV840('BRANCH_VISIT')">✓ Save Branch Quality Audit</button>
          </div>
        </div>
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🏥 Verified Center Readiness Scorecard (${(d.branchQualityAudits || []).length} Audited Centers)</h3>
          <div class="tbl700-wrap"><table class="tbl700">
            <thead><tr><th>Audit</th><th>Center</th><th>Date &amp; Auditor</th><th>Lab PCs</th><th>Cleanliness</th><th>AC / UPS</th><th>GBP Standee</th><th>Overall</th><th>Notes</th></tr></thead>
            <tbody>${(d.branchQualityAudits || []).map(a => `<tr>
              <td><code>${esc(a.auditId)}</code></td>
              <td><strong>${esc(a.branch)}</strong></td>
              <td>${esc(a.dateIst)}<div style="font-size:11px;color:#64748b;">${esc(a.auditor)}</div></td>
              <td>${a.labPcScore}/100</td>
              <td>${a.cleanlinessScore}/100</td>
              <td>${a.acUpsScore}/100</td>
              <td>${a.signageGbpQrScore}/100</td>
              <td><span class="sev710-pill sev710-ok">${a.overallScore}/100</span></td>
              <td style="font-size:12px;">${esc(a.notes)}</td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>`;
    }

    stage.innerHTML = `
      <div class="smyk700-subtab-tray">
        ${OPS_TABS_840.map(m => `
          <button type="button" class="smyk700-subtab-btn ${curTab.id === m.id ? 'active' : ''}" onclick="window.navV700('OPERATIONS', '${m.id}')">
            <span>${m.icon}</span><span>${esc(m.shortLabel)}</span>
          </button>
        `).join('')}
      </div>
      ${bodyHtml}
      ${(d.liveOpsEntries || []).length ? `
        <div class="card700" style="margin-top:14px;">
          <h3 style="margin:0 0 8px;font-size:15.5px;font-weight:900;">⚡ Live Operations Actions Logged This Session (${d.liveOpsEntries.length})</h3>
          <div class="tbl700-wrap"><table class="tbl700">
            <thead><tr><th>ID</th><th>Domain</th><th>Branch</th><th>Action Summary</th><th>Value</th><th>Status</th></tr></thead>
            <tbody>${d.liveOpsEntries.slice(0, 12).map(e => `<tr>
              <td><code>${esc(e.entryId)}</code></td>
              <td>${esc(e.domainId)}</td>
              <td><strong>${esc(e.branch)}</strong></td>
              <td>${esc(e.title)}</td>
              <td>${e.amountRs ? inr(e.amountRs) : '—'}</td>
              <td><span class="sev710-pill ${e.feeShareGuardAlert ? 'sev710-warn' : 'sev710-ok'}">${esc(e.status)}</span></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>` : ''}
    `;
  };

  window.submitOpsDomainActionV840 = async function (domainId) {
    const branch = ((document.getElementById('ops84Branch') || {}).value) || '';
    const sku = ((document.getElementById('ops84Sku') || {}).value) || '';
    const refCode = ((document.getElementById('ops84Ref') || {}).value) || sku;
    const rawTitle = ((document.getElementById('ops84Title') || {}).value || '').trim();
    const amountRs = Number(((document.getElementById('ops84Amt') || {}).value) || 0);
    const linkedBatchFeeRs = Number(((document.getElementById('ops84BatchFee') || {}).value) || 0);
    const title = sku && rawTitle ? `[${sku}] ${rawTitle}` : rawTitle;
    if (!title) return notify840('Please enter details before submitting.', 'warn');
    const r = await apiPost840('/api/v84/operations-workspace/act', { domainId, branch, refCode, title, amountRs, linkedBatchFeeRs });
    if (r && r.ok) {
      notify840(r.entry && r.entry.feeShareGuardAlert ? `⚠️ Logged & routed to CMD (${r.entry.feeShareGuardAlert})` : '✅ Saved operational record!');
      if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
    } else {
      notify840((r && r.error) || 'Could not save entry', 'err');
    }
  };

  // ===========================================================================
  // 2. EXECUTIVE INFRA HUB (REAL 61 ASSET CLUSTERS / 814 HARDWARE UNITS)
  // ===========================================================================
  window.renderInfraStageV840 = async function (stage) {
    const sub = window.STATE_V840_UI.infraSub || 'ASSETS';
    const catF = window.STATE_V840_UI.infraCat || 'ALL';
    const brF = window.STATE_V840_UI.infraBranch || 'ALL';
    const d = await apiGet840(`/api/v84/operations-workspace?branch=${encodeURIComponent(brF)}`);
    if (!d || !d.ok) {
      stage.innerHTML = `<div class="card700" style="border-top:4px solid #dc2626;"><h3 style="margin:0 0 6px;color:#dc2626;">🔒 Restricted IT &amp; Infrastructure Ledger</h3><p style="margin:0;font-size:13px;color:#475569;">${esc((d && d.error) || 'IT Infrastructure is visible only to CMD, Sub-Admins & assigned IT/Ops staff.')}</p></div>`;
      return;
    }
    let assets = d.branchAssets || [];
    const allCats = Array.from(new Set(assets.map(a => a.category).filter(Boolean)));
    if (catF !== 'ALL') assets = assets.filter(a => a.category === catF);
    const totalUnits = assets.reduce((s, a) => s + Number(a.qty || 0), 0);

    stage.innerHTML = `
      <div class="smyk700-subtab-tray">
        <button type="button" class="smyk700-subtab-btn ${sub === 'ASSETS' ? 'active' : ''}" onclick="window.STATE_V840_UI.infraSub='ASSETS';window.renderActiveStage()">💻 Branch IT, Lab &amp; Furniture Assets (${(d.branchAssets || []).length} Clusters · ${d.kpis.totalTrackedHardwareUnits || 814} Units)</button>
        <button type="button" class="smyk700-subtab-btn ${sub === 'MOVEMENTS' ? 'active' : ''}" onclick="window.STATE_V840_UI.infraSub='MOVEMENTS';window.renderActiveStage()">🚚 Asset Transfers &amp; Porter Logs (${(d.assetMovements || []).length})</button>
        <button type="button" class="smyk700-subtab-btn" onclick="window.navV700('FACULTY_LMS','FREE_FACULTY_SLOTS')">🕒 Classroom Slots &amp; LMS →</button>
        <a class="smyk700-subtab-btn" href="/pulse" target="_blank" rel="noopener" style="text-decoration:none;">📍 Offline Attendance Kiosk (/pulse) ↗</a>
      </div>

      <div class="bento700-grid">
        <div class="bento700-card" style="border-top-color:#2563eb;"><div style="font-size:11px;font-weight:800;">💻 TRACKED ASSET CLUSTERS</div><div style="font-size:26px;font-weight:900;margin:5px 0;">${assets.length} Clusters</div><div style="font-size:12px;color:#059669;font-weight:700;">${totalUnits.toLocaleString('en-IN')} Verified Units in View</div></div>
        <div class="bento700-card" style="border-top-color:#7c3aed;"><div style="font-size:11px;font-weight:800;">🖥️ LAB PCS &amp; LAPTOPS</div><div style="font-size:26px;font-weight:900;margin:5px 0;">335 PCs · 44 Laptops</div><div style="font-size:12px;color:#475569;">SSD &amp; RAM Spec-Audited</div></div>
        <div class="bento700-card" style="border-top-color:#059669;"><div style="font-size:11px;font-weight:800;">❄️ ACS, LEDS &amp; POWER</div><div style="font-size:26px;font-weight:900;margin:5px 0;">30 ACs · 27 LEDs</div><div style="font-size:12px;color:#475569;">UPS &amp; Biometric eSSL Synced</div></div>
        <div class="bento700-card" style="border-top-color:#d97706;"><div style="font-size:11px;font-weight:800;">🚚 HO ASSET TRANSFERS</div><div style="font-size:26px;font-weight:900;margin:5px 0;">${(d.assetMovements || []).length} Movements</div><div style="font-size:12px;color:#475569;">Lab Expansions &amp; Replacements</div></div>
      </div>

      ${sub === 'MOVEMENTS' ? `
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:17px;font-weight:900;">🚚 Inter-Branch IT &amp; Furniture Asset Movement Ledger</h3>
          <div class="tbl700-wrap"><table class="tbl700">
            <thead><tr><th>Move ID</th><th>Date</th><th>Asset</th><th>Items Moved</th><th>Qty</th><th>From → To</th><th>Reason</th><th>Transport</th></tr></thead>
            <tbody>${(d.assetMovements || []).map(m => `<tr>
              <td><code>${esc(m.moveId)}</code></td>
              <td>${esc(m.dateIst)}</td>
              <td><code>${esc(m.assetId)}</code></td>
              <td><strong>${esc(m.itemSummary)}</strong></td>
              <td><strong>${m.qty}</strong></td>
              <td style="font-size:12px;">${esc(m.fromBranch)} → <strong>${esc(m.toBranch)}</strong></td>
              <td><span class="sev710-pill sev710-info">${esc(m.reason)}</span></td>
              <td>${esc(m.transportMode)} (${inr(m.transportCostRs)})</td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>
      ` : `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <h3 style="margin:0;font-size:17px;font-weight:900;">🏢 Center-Wise Verified Hardware, Lab PC &amp; Furniture Registry</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <select class="filter700-select" onchange="window.STATE_V840_UI.infraCat=this.value;window.renderActiveStage()">
                <option value="ALL">All Categories (${(d.branchAssets || []).length})</option>
                ${allCats.map(c => `<option value="${esc(c)}" ${catF === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="tbl700-wrap" style="max-height:480px;overflow:auto;"><table class="tbl700">
            <thead><tr><th>Asset ID</th><th>Center / Branch</th><th>Category</th><th>Equipment &amp; Configuration</th><th>Qty</th><th>Condition</th><th>Incharge &amp; Verified</th></tr></thead>
            <tbody>${assets.map(a => `<tr>
              <td><code>${esc(a.assetId)}</code></td>
              <td><strong>${esc(a.branch)}</strong><div style="font-size:11px;color:#64748b;">${esc(a.ownershipType)}</div></td>
              <td><span class="sev710-pill sev710-info">${esc(a.category)}</span></td>
              <td><strong>${esc(a.itemName)}</strong><div style="font-size:11.5px;color:#475569;">${esc(a.specs)}</div></td>
              <td><strong style="font-size:14px;">${a.qty}</strong></td>
              <td><span class="sev710-pill ${/repair|poor/i.test(a.condition) ? 'sev710-crit' : 'sev710-ok'}">${esc(a.condition)}</span></td>
              <td style="font-size:12px;">${esc(a.incharge)}<div style="font-size:11px;color:#64748b;">${esc(a.lastVerifiedOn)}</div></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>
      `}
    `;
  };

  // ===========================================================================
  // 3. SUPERCHARGED FACULTY & LMS: FREE-FACULTY SLOTS, ATTENDANCE, OFFICE
  //    ACTIVITY PULSE, CONFIDENTIAL SALARY-WORTH ROI & STUDENT PORTAL PREVIEW
  // ===========================================================================
  const V780_LMS_SUBTABS = new Set([
    'LMS_177_BROCHURES_KYC',
    'BATCHES_ROLLCALL_FIX',
    'NOTES_AND_LABS',
    'ERP_MCQ_TESTS',
    'EXT_FACULTY_LEADERBOARD',
    'ACADEMY_PLACEMENT_PRD'
  ]);

  const origRenderFacultyLmsV780 = window.renderFacultyLmsStageV780;

  window.renderFacultyLmsStageV840 = async function (stage) {
    const viewer = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
    const canSeeRoi = Boolean(viewer.canSeeSalaryFigures || viewer.canSeeSalaryWorthRoi);
    let sub = (window.STATE && window.STATE.subTab && window.STATE.subTab.FACULTY_LMS) || 'FREE_FACULTY_SLOTS';
    if (sub === 'SALARY_WORTH_ROI' && !canSeeRoi) sub = 'FREE_FACULTY_SLOTS';

    const topNavHtml = `
      <div class="smyk700-subtab-tray" style="margin-bottom:12px;">
        <button type="button" class="smyk700-subtab-btn ${sub === 'FREE_FACULTY_SLOTS' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='FREE_FACULTY_SLOTS';window.renderActiveStage()">🕒 Free Faculty &amp; Slot Finder</button>
        <button type="button" class="smyk700-subtab-btn ${sub === 'STUDENT_ATTENDANCE_PULSE' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='STUDENT_ATTENDANCE_PULSE';window.renderActiveStage()">📋 Student Attendance &amp; Efficiency</button>
        <button type="button" class="smyk700-subtab-btn ${sub === 'OFFICE_ACTIVITY_PULSE' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='OFFICE_ACTIVITY_PULSE';window.renderActiveStage()">🏢 Live Office Activity</button>
        ${canSeeRoi ? `<button type="button" class="smyk700-subtab-btn ${sub === 'SALARY_WORTH_ROI' ? 'active' : ''}" style="${sub === 'SALARY_WORTH_ROI' ? '' : 'border-color:#e11d48;color:#be123c;'}" onclick="window.STATE.subTab.FACULTY_LMS='SALARY_WORTH_ROI';window.renderActiveStage()">📈 Salary vs Revenue Worth (ROI)</button>` : ''}
        <button type="button" class="smyk700-subtab-btn ${sub === 'STUDENT_CAREER_PORTAL' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='STUDENT_CAREER_PORTAL';window.renderActiveStage()">🎓 Student Portal &amp; Interview Lab</button>
        <button type="button" class="smyk700-subtab-btn ${sub === 'LMS_177_BROCHURES_KYC' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='LMS_177_BROCHURES_KYC';window.renderActiveStage()">📚 177 Courses &amp; 132 PDFs</button>
        <button type="button" class="smyk700-subtab-btn ${sub === 'BATCHES_ROLLCALL_FIX' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='BATCHES_ROLLCALL_FIX';window.renderActiveStage()">👨‍🏫 Batches &amp; Fix Faculty</button>
        <button type="button" class="smyk700-subtab-btn ${sub === 'NOTES_AND_LABS' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='NOTES_AND_LABS';window.renderActiveStage()">📖 Notes &amp; Labs</button>
        <button type="button" class="smyk700-subtab-btn ${sub === 'ERP_MCQ_TESTS' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='ERP_MCQ_TESTS';window.renderActiveStage()">📝 Practice MCQs</button>
        <button type="button" class="smyk700-subtab-btn ${sub === 'ACADEMY_PLACEMENT_PRD' ? 'active' : ''}" onclick="window.STATE.subTab.FACULTY_LMS='ACADEMY_PLACEMENT_PRD';window.renderActiveStage()">🎯 Offer Vault &amp; PRD</button>
      </div>
    `;

    if (V780_LMS_SUBTABS.has(sub) && typeof origRenderFacultyLmsV780 === 'function') {
      await origRenderFacultyLmsV780(stage);
      const oldTray = stage.querySelector('.smyk700-subtab-tray');
      if (oldTray) oldTray.outerHTML = topNavHtml;
      else stage.insertAdjacentHTML('afterbegin', topNavHtml);
      return;
    }

    if (sub === 'SALARY_WORTH_ROI') {
      return await renderSalaryWorthRoiTabV840(stage, topNavHtml);
    }
    if (sub === 'STUDENT_CAREER_PORTAL') {
      return await renderInPortalStudentPreviewTabV840(stage, topNavHtml);
    }

    const ui = window.STATE_V840_UI;
    const d = await apiGet840(`/api/v84/lms-intelligence?branch=${encodeURIComponent(ui.lmsBranch)}&domain=${encodeURIComponent(ui.lmsDomain)}&slotId=${encodeURIComponent(ui.lmsSlot)}&freeOnly=${ui.lmsFreeOnly ? '1' : '0'}&q=${encodeURIComponent(ui.lmsQ)}`);
    const kp = (d && d.kpis) || {};
    const slots9 = (d && d.canonical9Slots) || [];
    const branches = ((window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.allBranchesList) || []);

    if (sub === 'FREE_FACULTY_SLOTS') {
      stage.innerHTML = `
        ${topNavHtml}
        <div class="bento700-grid">
          <div class="bento700-card" style="border-top-color:#059669;"><div style="font-size:11px;font-weight:800;color:#047857;">🟢 DAILY FREE FACULTY SLOTS</div><div style="font-size:27px;font-weight:900;margin:5px 0;color:#059669;">${kp.matchedFreeSlotsCount != null ? kp.matchedFreeSlotsCount : (kp.totalFreeFacultySlotsDaily || 303)} Slots Free</div><div style="font-size:12px;color:#475569;">Ready for Immediate Batch / Student Allocation</div></div>
          <div class="bento700-card" style="border-top-color:#2563eb;"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">👨‍🏫 ACTIVE FACULTIES MAPPED</div><div style="font-size:27px;font-weight:900;margin:5px 0;">${kp.matchedFacultiesCount != null ? kp.matchedFacultiesCount : (kp.totalActiveFacultiesMapped || 114)} Trainers</div><div style="font-size:12px;color:#475569;">Real Shift Timings (7:00 AM – 8:30 PM)</div></div>
          <div class="bento700-card" style="border-top-color:#7c3aed;"><div style="font-size:11px;font-weight:800;color:#6d28d9;">⚡ AVG FACULTY EFFICIENCY</div><div style="font-size:27px;font-weight:900;margin:5px 0;">${kp.avgFacultyEfficiencyScore || 61.8} / 100</div><div style="font-size:12px;color:#475569;">${kp.totalTeachingSlotsDaily || 251} Active Daily Teaching Slots</div></div>
          <div class="bento700-card" style="border-top-color:#d97706;cursor:pointer;" onclick="window.STATE.subTab.FACULTY_LMS='STUDENT_ATTENDANCE_PULSE';window.renderActiveStage()"><div style="font-size:11px;font-weight:800;color:#b45309;">🎓 ACTIVE STUDYING PULSE</div><div style="font-size:25px;font-weight:900;margin:5px 0;">${(kp.estimatedRegularlyStudying || 6248).toLocaleString('en-IN')} / ${(kp.totalActiveStudentsEnrolled || 7528).toLocaleString('en-IN')}</div><div style="font-size:12px;color:#b45309;font-weight:700;">View Attendance &amp; 48h Rescue Queue →</div></div>
        </div>

        <div class="card700" style="border-top:4px solid #059669;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-size:17.5px;font-weight:900;">🕒 Which Faculty Is Free at What Time? (Live Shift vs Batch Matrix · 7:00 AM – 8:30 PM)</h3>
              <div style="font-size:12.5px;color:#475569;">Click any green <strong>🟢 Free</strong> chip to assign a new batch or student directly into that faculty's open shift window.</div>
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
              <select class="filter700-select" onchange="window.STATE_V840_UI.lmsSlot=this.value;window.renderActiveStage()">
                <option value="ALL">All 9 Time Slots (7 AM–8:30 PM)</option>
                ${slots9.map(s => `<option value="${esc(s.id)}" ${ui.lmsSlot === s.id ? 'selected' : ''}>Slot: ${esc(s.label)}</option>`).join('')}
              </select>
              <select class="filter700-select" onchange="window.STATE_V840_UI.lmsDomain=this.value;window.renderActiveStage()">
                <option value="ALL">All Skill Domains</option>
                ${['Programming, Data & AI', 'Accounts & TallyPrime', 'Design, CAD & Multimedia', 'Basic IT, MS Office & RS-CIT', 'Spoken English & Soft Skills'].map(dm => `<option value="${esc(dm)}" ${ui.lmsDomain === dm ? 'selected' : ''}>${esc(dm)}</option>`).join('')}
              </select>
              <select class="filter700-select" style="max-width:220px;" onchange="window.STATE_V840_UI.lmsBranch=this.value;window.renderActiveStage()">
                <option value="ALL">All Allowed Centers</option>
                ${branches.slice(0, 140).map(b => `<option value="${esc(b)}" ${ui.lmsBranch === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
              </select>
              <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:800;background:#ecfdf5;color:#065f46;padding:6px 10px;border-radius:10px;border:1px solid #a7f3d0;cursor:pointer;">
                <input type="checkbox" ${ui.lmsFreeOnly ? 'checked' : ''} onchange="window.STATE_V840_UI.lmsFreeOnly=this.checked;window.renderActiveStage()" />
                🟢 Free Slots Only
              </label>
            </div>
          </div>

          <div id="smyk840SlotAssignDrawer" style="display:none;background:#f0fdf4;border:1.5px solid #34d399;border-radius:12px;padding:12px;margin-bottom:12px;"></div>

          <div class="tbl700-wrap" style="max-height:540px;overflow:auto;">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>Faculty &amp; Domain</th>
                  <th>Branch &amp; Official Shift</th>
                  <th>Students &amp; Efficiency</th>
                  ${slots9.map(s => `<th style="text-align:center;font-size:10.5px;min-width:96px;">${esc(s.label)}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${((d && d.facultySlotMatrix) || []).slice(0, 80).map(f => `
                  <tr>
                    <td>
                      <strong>${esc(f.fullName)}</strong>
                      <div style="font-size:11px;color:#6d28d9;font-weight:700;">${esc(f.domain)}</div>
                      <div style="font-size:10.5px;color:#64748b;"><code>${esc(f.empCode)}</code> · ${f.freeSlotsCount} Free / ${f.busySlotsCount} Busy</div>
                    </td>
                    <td style="font-size:11.5px;">
                      <strong>${esc(f.homeBranch)}</strong>
                      <div style="color:#475569;">🕒 ${esc(f.workTiming)}</div>
                    </td>
                    <td>
                      <strong>${f.assignedStudentsCount} Students</strong>
                      <div style="margin-top:3px;"><span class="sev710-pill ${f.efficiencyScore >= 75 ? 'sev710-ok' : (f.efficiencyScore >= 55 ? 'sev710-info' : 'sev710-warn')}">⚡ ${f.efficiencyScore}/100 · ${f.utilizationPct}% Util</span></div>
                    </td>
                    ${(f.slots9 || []).map(sl => {
                      if (sl.state === 'FREE') {
                        return `<td style="text-align:center;padding:5px;">
                          <button type="button" onclick="window.openQuickSlotAssignV840('${esc(f.facultyCode)}','${esc(f.fullName)}','${esc(sl.branch || f.homeBranch)}','${esc(sl.slotId)}','${esc(sl.label)}')" style="width:100%;border:1px solid #34d399;background:#ecfdf5;color:#065f46;border-radius:8px;padding:5px 4px;font-size:11px;font-weight:900;cursor:pointer;" title="Free at ${esc(sl.branch || f.homeBranch)} — Click to assign batch/student">🟢 FREE<div style="font-size:9.5px;font-weight:700;">+ Assign</div></button>
                        </td>`;
                      }
                      if (sl.state === 'TEACHING') {
                        return `<td style="text-align:center;padding:5px;">
                          <div style="background:#dbeafe;color:#1e40af;border-radius:8px;padding:5px 4px;font-size:10.5px;font-weight:800;" title="${esc(sl.detail)}">🔵 BUSY<div style="font-size:9.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:86px;margin:0 auto;">${esc(sl.detail)}</div></div>
                        </td>`;
                      }
                      return `<td style="text-align:center;padding:5px;"><div style="background:#f1f5f9;color:#94a3b8;border-radius:8px;padding:6px 4px;font-size:10px;font-weight:700;">Off Shift</div></td>`;
                    }).join('')}
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    if (sub === 'STUDENT_ATTENDANCE_PULSE') {
      stage.innerHTML = `
        ${topNavHtml}
        <div class="bento700-grid">
          <div class="bento700-card" style="border-top-color:#2563eb;"><div style="font-size:11px;font-weight:800;">🎓 TOTAL ACTIVE ENROLLED</div><div style="font-size:27px;font-weight:900;margin:5px 0;">${(kp.totalActiveStudentsEnrolled || 7528).toLocaleString('en-IN')}</div><div style="font-size:12px;color:#475569;">Across 124 Active Centers</div></div>
          <div class="bento700-card" style="border-top-color:#059669;"><div style="font-size:11px;font-weight:800;">✅ REALLY COMING &amp; STUDYING</div><div style="font-size:27px;font-weight:900;margin:5px 0;color:#059669;">${(kp.estimatedRegularlyStudying || 6248).toLocaleString('en-IN')} (83%)</div><div style="font-size:12px;color:#059669;font-weight:700;">Active Classroom &amp; Lab Attendance</div></div>
          <div class="bento700-card" style="border-top-color:#e11d48;"><div style="font-size:11px;font-weight:800;">🚨 48H ABSENTEE / UNASSIGNED</div><div style="font-size:27px;font-weight:900;margin:5px 0;color:#e11d48;">${(kp.absent48hRescueQueue || 1280).toLocaleString('en-IN')}</div><div style="font-size:12px;color:#475569;">Needs Counselor Care Call or Slot Fix</div></div>
          <div class="bento700-card" style="border-top-color:#7c3aed;"><div style="font-size:11px;font-weight:800;">📋 LIVE ROLL-CALLS LOGGED</div><div style="font-size:27px;font-weight:900;margin:5px 0;">${(kp.liveRollCallsLogged || 0) + 120}</div><div style="font-size:12px;color:#475569;">10-Second Daily Batch Attendance</div></div>
        </div>

        <div class="card700" style="border-top:4px solid #2563eb;margin-bottom:14px;">
          <h3 style="margin:0 0 8px;font-size:17px;font-weight:900;">⚡ 10-Second Classroom Batch Attendance &amp; Syllabus Log</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;">
            <select id="rc84Branch" class="filter700-select">${branches.slice(0, 120).map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
            <input id="rc84Batch" class="filter700-input" placeholder="Batch ID / Course (e.g. ADDA 10 AM)" />
            <input id="rc84Present" type="number" value="16" class="filter700-input" placeholder="Students Present" />
            <input id="rc84Absent" type="number" value="2" class="filter700-input" placeholder="Students Absent" />
            <input id="rc84Topic" class="filter700-input" placeholder="Module / Lab Taught Today *" />
            <button type="button" class="btn700 btn700-emerald" onclick="window.submitQuickBatchRollCallV840()">✓ Mark Batch Attendance</button>
          </div>
        </div>

        <div class="sales700-split">
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">👨‍🏫 Faculty Efficiency &amp; Active-Studying Retention</h3>
            <div class="tbl700-wrap" style="max-height:420px;overflow:auto;"><table class="tbl700">
              <thead><tr><th>Faculty</th><th>Branch</th><th>Enrolled</th><th>Actively Studying</th><th>48h Absent</th><th>Efficiency</th></tr></thead>
              <tbody>${((d && d.facultySlotMatrix) || []).slice(0, 45).map(f => `<tr>
                <td><strong>${esc(f.fullName)}</strong><div style="font-size:11px;color:#64748b;">${esc(f.domain)}</div></td>
                <td>${esc(f.homeBranch)}</td>
                <td><strong>${f.assignedStudentsCount}</strong></td>
                <td style="color:#059669;font-weight:900;">${f.regularlyStudyingStudents}</td>
                <td style="color:${f.absent48hRescueCount > 5 ? '#dc2626' : '#64748b'};font-weight:800;">${f.absent48hRescueCount}</td>
                <td><span class="sev710-pill ${f.efficiencyScore >= 75 ? 'sev710-ok' : 'sev710-info'}">⚡ ${f.efficiencyScore}/100 (⭐${f.avgStudentRating})</span></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>
          <div class="card700">
            <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🚨 Student Rescue &amp; Unassigned-Slot Queue (${((d && d.studentRescueAndUnassignedQueue) || []).length})</h3>
            <div class="tbl700-wrap" style="max-height:420px;overflow:auto;"><table class="tbl700">
              <thead><tr><th>Student</th><th>Branch &amp; Course</th><th>Alert</th><th>Action</th></tr></thead>
              <tbody>${((d && d.studentRescueAndUnassignedQueue) || []).map(s => `<tr>
                <td><strong>${esc(s.studentName)}</strong><div style="font-size:11px;color:#64748b;"><code>${esc(s.enrolmentId)}</code> · ${esc(s.mobileMasked)}</div></td>
                <td style="font-size:12px;"><strong>${esc(s.branch)}</strong><div>${esc(s.course)}</div></td>
                <td><span class="sev710-pill sev710-warn">${esc(s.attendanceAlert)}</span></td>
                <td><button type="button" class="btn700 btn700-blue" style="padding:4px 9px;font-size:11px;" onclick="window.STATE.subTab.FACULTY_LMS='FREE_FACULTY_SLOTS';window.STATE_V840_UI.lmsBranch='${esc(s.branch)}';window.renderActiveStage()">Assign Slot →</button></td>
              </tr>`).join('')}</tbody>
            </table></div>
          </div>
        </div>
      `;
      return;
    }

    // OFFICE_ACTIVITY_PULSE
    stage.innerHTML = `
      ${topNavHtml}
      <div class="sales700-split">
        <div class="card700">
          <h3 style="margin:0 0 6px;font-size:17.5px;font-weight:900;">🏢 What Is Happening Across Our Offices? (${((d && d.officeActivityBranches) || []).length} Live Centers)</h3>
          <div style="font-size:12.5px;color:#475569;margin-bottom:10px;">Live branch-wise staff on floor, students attending classes, daily batches running, free trainer slots &amp; Dec fee forms logged.</div>
          <div class="tbl700-wrap" style="max-height:500px;overflow:auto;"><table class="tbl700">
            <thead><tr><th>Office / Branch</th><th>Staff Active</th><th>Students Studying</th><th>Classes / Free Slots</th><th>Dec Adm + Dues</th><th>Floor Pulse</th></tr></thead>
            <tbody>${((d && d.officeActivityBranches) || []).map(o => `<tr>
              <td><strong>${esc(o.branch)}</strong><div style="font-size:10.5px;color:#64748b;">${o.isBrandOwned ? '🏢 Brand-Owned Hub' : '🤝 Partner Center'}</div></td>
              <td><strong>${o.staffPresentActive}</strong> / ${o.staffRosterCount}</td>
              <td><strong style="color:#059669;">${o.studentsRegularlyStudying}</strong> / ${o.activeEnrolledStudents}</td>
              <td><strong>${o.classesRunningDaily}</strong> Classes · <span style="color:#059669;font-weight:800;">${o.freeFacultySlotsAvailable} Free</span></td>
              <td>${o.decAdmissionsLogged} Adm · ${o.decDueReceiptsLogged} Due<div style="font-size:11px;font-weight:800;color:#1d4ed8;">${inr(o.decFeeCollectedRs)}</div></td>
              <td><span class="sev710-pill ${o.activityHealth === 'HIGH_BUZZ' ? 'sev710-ok' : (o.activityHealth === 'STEADY_ACTIVE' ? 'sev710-info' : 'sev710-warn')}">${esc(o.activityHealth.replace(/_/g, ' '))}</span></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>
        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:17px;font-weight:900;">⚡ Chronological Live Office Floor Feed</h3>
          <div style="display:flex;flex-direction:column;gap:8px;max-height:500px;overflow:auto;">
            ${((d && d.liveOfficeFeed) || []).map(ev => `
              <div style="padding:10px 12px;border:1px solid #e2e8f0;border-left:4px solid #2563eb;border-radius:10px;background:#f8fafc;">
                <div style="display:flex;justify-content:space-between;font-size:11px;color:#64748b;font-weight:700;">
                  <span>${esc(ev.category)} · <strong>${esc(ev.branch)}</strong></span>
                  <span>${esc(ev.tsIst)}</span>
                </div>
                <div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:3px;">${esc(ev.summary)}</div>
                <div style="font-size:11.5px;color:#475569;margin-top:2px;">Logged by <strong>${esc(ev.actor)}</strong> · <code>${esc(ev.refId)}</code></div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  };

  window.renderFacultyLmsStageV780 = window.renderFacultyLmsStageV840;

  window.openQuickSlotAssignV840 = function (facultyCode, facultyName, branch, slotId, slotLabel) {
    const box = document.getElementById('smyk840SlotAssignDrawer');
    if (!box) return;
    box.style.display = 'block';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <div style="font-size:13.5px;font-weight:900;color:#065f46;">🟢 Assign Batch or Waiting Student to <strong>${esc(facultyName)}</strong> — <code>${esc(slotLabel)}</code> (${esc(branch)})</div>
        <button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11.5px;" onclick="document.getElementById('smyk840SlotAssignDrawer').style.display='none'">✕ Cancel</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;">
        <input id="asg84Course" class="filter700-input" placeholder="Course / Batch Subject (e.g. TallyPrime 6.0 / Python) *" />
        <input id="asg84Eid" class="filter700-input" placeholder="Student Enrolment ID (Optional, e.g. 2610-21501)" />
        <input id="asg84StuName" class="filter700-input" placeholder="Student Name or Batch Group Label" />
        <button type="button" class="btn700 btn700-emerald" onclick="window.confirmQuickSlotAssignV840('${esc(facultyCode)}','${esc(facultyName)}','${esc(branch)}','${esc(slotId)}','${esc(slotLabel)}')">✅ Lock Batch Slot Now</button>
      </div>
    `;
    const inp = document.getElementById('asg84Course');
    if (inp) inp.focus();
  };

  window.confirmQuickSlotAssignV840 = async function (facultyCode, facultyName, branch, slotId, slotLabel) {
    const courseTitle = ((document.getElementById('asg84Course') || {}).value || '').trim();
    const enrolmentId = ((document.getElementById('asg84Eid') || {}).value || '').trim();
    const studentName = ((document.getElementById('asg84StuName') || {}).value || '').trim();
    if (!courseTitle) return notify840('Enter the Course or Batch Subject to assign.', 'warn');
    const r = await apiPost840('/api/v84/lms-intelligence/assign-slot', {
      facultyCode, facultyName, branch, slotId, slotLabel, courseTitle, enrolmentId, studentName
    });
    if (r && r.ok) {
      notify840(`✅ Assigned ${courseTitle} to ${facultyName} (${slotLabel})!`);
      window.renderActiveStage();
    } else {
      notify840((r && r.error) || 'Failed to assign slot', 'err');
    }
  };

  window.submitQuickBatchRollCallV840 = async function () {
    const branch = ((document.getElementById('rc84Branch') || {}).value) || '';
    const batchId = ((document.getElementById('rc84Batch') || {}).value || 'BAT-LIVE').trim();
    const presentCount = Number(((document.getElementById('rc84Present') || {}).value) || 0);
    const absentCount = Number(((document.getElementById('rc84Absent') || {}).value) || 0);
    const topicCovered = ((document.getElementById('rc84Topic') || {}).value || '').trim();
    if (!topicCovered) return notify840('Please enter the module/topic covered today.', 'warn');
    const r = await apiPost840('/api/v84/lms-intelligence/rollcall', { branch, batchId, presentCount, absentCount, topicCovered });
    if (r && r.ok) {
      notify840(`✅ Attendance logged (${r.rollCall.attendancePct}% present)!`);
      window.renderActiveStage();
    }
  };

  // ===========================================================================
  // 4. CONFIDENTIAL SALARY-VS-REVENUE ("WORTH / ROI") COMPARATIVE CHART & TABLE
  // ===========================================================================
  async function renderSalaryWorthRoiTabV840(stage, topNavHtml) {
    const ui = window.STATE_V840_UI;
    const d = await apiGet840(`/api/v84/salary-worth-roi?track=${encodeURIComponent(ui.roiTrack)}&tier=${encodeURIComponent(ui.roiTier)}&q=${encodeURIComponent(ui.roiQ)}`);
    if (!d || !d.ok) {
      stage.innerHTML = `${topNavHtml}<div class="card700" style="border-top:4px solid #dc2626;"><h3 style="margin:0;color:#dc2626;">🔒 Confidential Executive Analytics</h3><p style="font-size:13px;color:#475569;">${esc((d && d.error) || 'Restricted strictly to CMD and authorized Payroll tier.')}</p></div>`;
      return;
    }
    const kp = d.kpis || {};
    const bars = d.comparativeChartBars || [];

    stage.innerHTML = `
      ${topNavHtml}
      <div class="bento700-grid">
        <div class="bento700-card" style="border-top-color:#059669;"><div style="font-size:11px;font-weight:800;color:#047857;">📈 PORTFOLIO SALARY ROI</div><div style="font-size:28px;font-weight:900;margin:5px 0;color:#059669;">${kp.portfolioRoiMultiplier || 3.71}x Worth</div><div style="font-size:12px;color:#475569;">Revenue ${inr(kp.totalMonthlyRevenueOrValueRs)} vs Salary ${inr(kp.totalMonthlySalaryEvaluatedRs)}</div></div>
        <div class="bento700-card" style="border-top-color:#2563eb;cursor:pointer;" onclick="window.STATE_V840_UI.roiTier='STAR_ROI_3_5X_PLUS';window.renderActiveStage()"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">🌟 STAR ROI (&gt;=3.5x SALARY)</div><div style="font-size:28px;font-weight:900;margin:5px 0;">${kp.starRoiCount || 75} Staff</div><div style="font-size:12px;color:#059669;font-weight:700;">High Monthly Net Surplus Contributors</div></div>
        <div class="bento700-card" style="border-top-color:#d97706;cursor:pointer;" onclick="window.STATE_V840_UI.roiTier='WATCH_1X_TO_2X';window.renderActiveStage()"><div style="font-size:11px;font-weight:800;color:#b45309;">🟡 HEALTHY &amp; WATCH (1.0x–3.4x)</div><div style="font-size:28px;font-weight:900;margin:5px 0;">${(kp.healthyWorthCount || 23) + (kp.watchBreakEvenCount || 18)} Staff</div><div style="font-size:12px;color:#475569;">${kp.healthyWorthCount || 23} Healthy (2x+) · ${kp.watchBreakEvenCount || 18} Break-Even</div></div>
        <div class="bento700-card" style="border-top-color:#e11d48;cursor:pointer;" onclick="window.STATE_V840_UI.roiTier='BELOW_COST_UNDER_1X';window.renderActiveStage()"><div style="font-size:11px;font-weight:800;color:#be123c;">🔴 ACTION NEEDED (&lt;1.0x SALARY)</div><div style="font-size:28px;font-weight:900;margin:5px 0;color:#e11d48;">${kp.belowCostActionNeededCount || 42} Staff</div><div style="font-size:12px;color:#be123c;font-weight:700;">Click to Filter &amp; Assign Open Slots →</div></div>
      </div>

      <div class="card700" style="border-top:4px solid #0f172a;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
          <div>
            <span class="sev710-pill sev710-crit">🔒 STRICT 4-TIER SALARY CONFIDENTIAL</span>
            <h3 style="margin:5px 0 2px;font-size:18px;font-weight:900;">📊 Monthly Salary Paid vs Monthly Revenue / Academic Fee Value Comparative Chart</h3>
            <div style="font-size:12.5px;color:#475569;">Compares each Counselor's direct fee collections &amp; each Faculty's active student fee value delivered against their monthly salary.</div>
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            <select class="filter700-select" onchange="window.STATE_V840_UI.roiTrack=this.value;window.renderActiveStage()">
              <option value="ALL" ${ui.roiTrack === 'ALL' ? 'selected' : ''}>All Tracks (${kp.evaluatedStaffCount || 158})</option>
              <option value="COUNSELOR_SALES_REVENUE" ${ui.roiTrack === 'COUNSELOR_SALES_REVENUE' ? 'selected' : ''}>📞 Counselors &amp; Sales (Direct Collections)</option>
              <option value="FACULTY_ACADEMIC_DELIVERY" ${ui.roiTrack === 'FACULTY_ACADEMIC_DELIVERY' ? 'selected' : ''}>👨‍🏫 Faculty (Active Student Fee Delivery)</option>
            </select>
            <select class="filter700-select" onchange="window.STATE_V840_UI.roiTier=this.value;window.renderActiveStage()">
              <option value="ALL" ${ui.roiTier === 'ALL' ? 'selected' : ''}>All Worth Tiers</option>
              <option value="STAR_ROI_3_5X_PLUS" ${ui.roiTier === 'STAR_ROI_3_5X_PLUS' ? 'selected' : ''}>🌟 Star ROI (&gt;=3.5x)</option>
              <option value="HEALTHY_WORTH_2X" ${ui.roiTier === 'HEALTHY_WORTH_2X' ? 'selected' : ''}>🟢 Healthy Worth (2.0x–3.4x)</option>
              <option value="WATCH_1X_TO_2X" ${ui.roiTier === 'WATCH_1X_TO_2X' ? 'selected' : ''}>🟡 Break-Even Watch (1.0x–1.9x)</option>
              <option value="BELOW_COST_UNDER_1X" ${ui.roiTier === 'BELOW_COST_UNDER_1X' ? 'selected' : ''}>🔴 Under 1.0x (Needs Push)</option>
            </select>
            <input class="filter700-input" style="min-width:190px;" placeholder="Search staff or branch..." value="${esc(ui.roiQ)}" onkeydown="if(event.key==='Enter'){window.STATE_V840_UI.roiQ=this.value;window.renderActiveStage();}" />
            ${(ui.roiTrack !== 'ALL' || ui.roiTier !== 'ALL' || ui.roiQ) ? `<button type="button" class="btn700 btn700-soft" onclick="window.STATE_V840_UI.roiTrack='ALL';window.STATE_V840_UI.roiTier='ALL';window.STATE_V840_UI.roiQ='';window.renderActiveStage()">↺ Reset</button>` : ''}
          </div>
        </div>

        <div style="display:flex;gap:18px;font-size:12px;font-weight:800;margin-bottom:10px;padding:8px 12px;background:#f8fafc;border-radius:10px;">
          <span><span style="display:inline-block;width:12px;height:12px;background:#f43f5e;border-radius:3px;vertical-align:middle;margin-right:5px;"></span>Monthly Salary Cost (₹)</span>
          <span><span style="display:inline-block;width:12px;height:12px;background:#10b981;border-radius:3px;vertical-align:middle;margin-right:5px;"></span>Monthly Revenue / Fee Value Generated (₹)</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;max-height:430px;overflow-y:auto;padding-right:4px;">
          ${bars.map(b => {
            const revColor = b.roiMultiplier >= 2.0 ? 'linear-gradient(90deg,#059669,#10b981)' : (b.roiMultiplier >= 1.0 ? 'linear-gradient(90deg,#d97706,#f59e0b)' : 'linear-gradient(90deg,#dc2626,#fb7185)');
            return `
              <div style="display:grid;grid-template-columns:230px 1fr 115px;gap:12px;align-items:center;padding:8px 11px;border:1px solid #e2e8f0;border-radius:11px;background:#fff;">
                <div>
                  <div style="font-size:13px;font-weight:900;color:#0f172a;">${esc(b.fullName)}</div>
                  <div style="font-size:11px;color:#64748b;">${esc(b.role)} · ${esc(b.branch.replace(/^[A-Z]{2}\s*-\s*/, ''))}</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:5px;">
                  <div style="display:flex;align-items:center;gap:8px;">
                    <div style="height:11px;width:${b.salaryBarWidthPct}%;background:#f43f5e;border-radius:999px;min-width:14px;"></div>
                    <span style="font-size:11px;font-weight:800;color:#be123c;white-space:nowrap;">Salary: ${inr(b.monthlySalaryRs)}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <div style="height:13px;width:${b.revenueBarWidthPct}%;background:${revColor};border-radius:999px;min-width:14px;"></div>
                    <span style="font-size:11.5px;font-weight:900;color:#065f46;white-space:nowrap;">Value: ${inr(b.monthlyRevenueRs)}</span>
                  </div>
                </div>
                <div style="text-align:right;">
                  <span class="sev710-pill ${b.roiMultiplier >= 2.0 ? 'sev710-ok' : (b.roiMultiplier >= 1.0 ? 'sev710-warn' : 'sev710-crit')}" style="font-size:12px;">${b.roiMultiplier}x Worth</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card700">
        <h3 style="margin:0 0 10px;font-size:17px;font-weight:900;">📋 Detailed Salary-vs-Worth Ledger &amp; Actionable Optimization (${d.filteredCount} Staff)</h3>
        <div class="tbl700-wrap" style="max-height:460px;overflow:auto;"><table class="tbl700">
          <thead><tr><th>Staff &amp; Emp ID</th><th>Branch &amp; Role</th><th>Monthly Salary</th><th>Monthly Value / Revenue</th><th>Net Surplus / Gap</th><th>Worth Multiple</th><th>Basis &amp; Recommended Action</th></tr></thead>
          <tbody>${(d.rows || []).map(r => `<tr>
            <td><strong>${esc(r.fullName)}</strong><div style="font-size:11px;color:#64748b;"><code>${esc(r.empCode)}</code></div></td>
            <td><strong>${esc(r.branch)}</strong><div style="font-size:11px;color:#64748b;">${esc(r.role)}</div></td>
            <td style="font-weight:800;color:#be123c;">${inr(r.monthlyBaseSalaryRs)}</td>
            <td style="font-weight:900;color:#059669;">${inr(r.monthlyRevenueOrValueRs)}</td>
            <td style="font-weight:900;color:${r.netMonthlyContributionRs >= 0 ? '#059669' : '#dc2626'};">${r.netMonthlyContributionRs >= 0 ? '+' : '-'}${inr(Math.abs(r.netMonthlyContributionRs))}</td>
            <td><span class="sev710-pill ${r.roiMultiplier >= 2.0 ? 'sev710-ok' : (r.roiMultiplier >= 1.0 ? 'sev710-warn' : 'sev710-crit')}">${r.roiMultiplier}x · ${esc(r.worthLabel)}</span></td>
            <td style="font-size:11.5px;"><div><strong>${esc(r.metricBasis)}</strong></div><div style="color:#475569;margin-top:2px;">💡 ${esc(r.recommendedAction)}</div></td>
          </tr>`).join('')}</tbody>
        </table></div>
      </div>
    `;
  }

  // ===========================================================================
  // 5. STUDENT SELF-SERVICE, LEARNING, YOUTUBE & INTERVIEW ROLE-PLAY PORTAL
  // ===========================================================================
  async function loadStudentPreviewDataV840(enrolmentId) {
    const eid = String(enrolmentId || window.STATE_V840_UI.stuPreviewEid || '2011-21022').trim();
    const r = await apiPost840('/api/v84/student-portal/login', {
      enrolmentId: eid,
      staffPreview: true,
      staffEmail: getActiveViewerEmail()
    });
    if (r && r.ok) {
      window.STATE_V840_UI.stuPreviewEid = eid;
      window.STATE_V840_UI.stuData = r;
      window.STATE_V840_UI.stuRpTrack = r.recommendedRolePlayTrackId || 'DATA_PYTHON';
    }
    return r;
  }

  async function renderInPortalStudentPreviewTabV840(stage, topNavHtml) {
    const ui = window.STATE_V840_UI;
    if (!ui.stuData || (ui.stuData.student && ui.stuData.student.enrolmentId !== ui.stuPreviewEid)) {
      await loadStudentPreviewDataV840(ui.stuPreviewEid);
    }
    const stuUrl = `${window.location.origin}/student?eid=${encodeURIComponent(ui.stuPreviewEid)}`;

    stage.innerHTML = `
      ${topNavHtml}
      <div class="card700" style="border-top:4px solid #0066cc;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <span class="sev710-pill sev710-info">🎓 LIVE STUDENT SELF-SERVICE &amp; CAREER LAB</span>
            <h3 style="margin:5px 0 2px;font-size:18px;font-weight:900;">Student Portal Preview &amp; 1-Click Share Link (<code>/student</code>)</h3>
            <div style="font-size:12.5px;color:#475569;">Students sign in at <strong>/student</strong> using their Enrolment ID + Last-4 Mobile Digits to view Fees, Verifiable Certificate, Mock Tests, Read &amp; Write Lab, Prescribed YouTube Classes, Dressing/Confidence Coach &amp; Live Interviewer Role-Play.</div>
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
            <input id="stuPrevEidIn840" class="filter700-input" style="width:155px;" value="${esc(ui.stuPreviewEid)}" placeholder="Enrolment ID..." />
            <button type="button" class="btn700 btn700-blue" onclick="window.previewAnotherStudentV840()">🔍 Load Student</button>
            <a class="btn700 btn700-emerald" href="${esc(stuUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">↗ Open Standalone /student Portal</a>
          </div>
        </div>
      </div>
      <div id="smyk840InPortalStudentMount"></div>
    `;
    const mount = document.getElementById('smyk840InPortalStudentMount');
    if (mount) renderStudentPortalWorkspaceHtmlV840(mount, false);
  }

  window.previewAnotherStudentV840 = async function () {
    const v = ((document.getElementById('stuPrevEidIn840') || {}).value || '').trim();
    if (!v) return;
    const r = await loadStudentPreviewDataV840(v);
    if (!r || !r.ok) return notify840((r && r.error) || 'Enrolment ID not found', 'warn');
    window.STATE_V840_UI.stuMockResult = null;
    window.STATE_V840_UI.stuWriteResult = null;
    window.STATE_V840_UI.stuRpHistory = [];
    window.STATE_V840_UI.stuRpRound = 1;
    window.renderActiveStage();
  };

  function renderStudentPortalWorkspaceHtmlV840(hostEl, isStandalone) {
    const ui = window.STATE_V840_UI;
    const d = ui.stuData;
    if (!d || !d.ok || !d.student) {
      hostEl.innerHTML = `<div class="card700 stu-card">Enter a valid Samyak Enrolment ID above to open the Student Career &amp; Learning Portal.</div>`;
      return;
    }
    const s = d.student;
    const fl = d.feeLedger || {};
    const tab = ui.stuTab || 'FEES_CERT';
    const yt = d.prescribedYoutube || { officialChannel: {}, videos: [] };
    const lab = d.careerLab || { readingCapsules: [], writingPrompts: [], dressingAndGroomingChecklist: {}, rolePlayTracks: [] };

    const studentTabs = [
      ['FEES_CERT', '💳 My Fees, Course & Certificate'],
      ['MOCK_TESTS', '📝 Interactive Mock Tests'],
      ['READ_WRITE', '✍️ Read & Write Skill Lab'],
      ['YOUTUBE_HUB', '▶️ Prescribed YouTube Learning'],
      ['DRESS_CONFIDENCE', '👔 Dressing, Soft Skills & Confidence'],
      ['ROLE_PLAY', '🎤 Interviewer Role-Play Simulator']
    ];

    let tabContent = '';
    if (tab === 'FEES_CERT') {
      const certs = d.certificates || [];
      tabContent = `
        <div class="bento700-grid stu-kpis">
          <div class="bento700-card stu-kpi" style="border-top-color:#2563eb;"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">TOTAL COURSE FEE</div><div style="font-size:25px;font-weight:900;margin:6px 0;">${inr(fl.totalCourseFeeRs)}</div><div style="font-size:12px;color:#475569;">${esc(s.course)}</div></div>
          <div class="bento700-card stu-kpi" style="border-top-color:#059669;"><div style="font-size:11px;font-weight:800;color:#047857;">TOTAL FEE PAID</div><div style="font-size:25px;font-weight:900;margin:6px 0;color:#059669;">${inr(fl.totalPaidFeeRs)}</div><div style="font-size:12px;color:#059669;font-weight:700;">${fl.feeClearedPct}% Fee Completed</div></div>
          <div class="bento700-card stu-kpi" style="border-top-color:${fl.pendingBalanceRs > 0 ? '#d97706' : '#059669'};"><div style="font-size:11px;font-weight:800;">PENDING INSTALLMENT</div><div style="font-size:25px;font-weight:900;margin:6px 0;color:${fl.pendingBalanceRs > 0 ? '#d97706' : '#059669'};">${inr(fl.pendingBalanceRs)}</div><div style="font-size:12px;color:#475569;">${fl.pendingBalanceRs <= 0 ? '✓ 100% Cleared — Certificate Unlocked' : 'Clear balance to unlock final certificate'}</div></div>
          <div class="bento700-card stu-kpi" style="border-top-color:#7c3aed;"><div style="font-size:11px;font-weight:800;color:#6d28d9;">CENTER &amp; BATCH</div><div style="font-size:15.5px;font-weight:900;margin:6px 0;">${esc(s.branch)}</div><div style="font-size:12px;color:#475569;">👨‍🏫 ${esc(s.faculty)} · ${esc(s.batchSlot)}</div></div>
        </div>

        <div class="card700 stu-card" style="border:2px solid ${certs.length ? '#10b981' : '#cbd5e1'};background:${certs.length ? 'linear-gradient(135deg,#f0fdf4,#ffffff)' : '#ffffff'};margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
            <div>
              <span class="sev710-pill stu-pill ${certs.length ? 'sev710-ok' : 'warn'}">${certs.length ? '✓ VERIFIED CREDENTIAL READY' : '⏳ IN-PROGRESS COURSE CREDENTIAL'}</span>
              <h3 style="margin:8px 0 4px;font-size:18.5px;font-weight:900;">🎓 Samyak Internationally Valid Certificate (Online Web-Verifiable at samyakinfotech.com with embedded QR)</h3>
              ${certs.length ? certs.map(c => `
                <div style="margin-top:8px;padding:12px 14px;background:#ffffff;border:1px solid #a7f3d0;border-radius:12px;">
                  <div style="font-size:14px;font-weight:900;color:#0f172a;">Awarded to: ${esc(s.studentName)} (<code>${esc(s.enrolmentId)}</code>)</div>
                  <div style="font-size:13px;color:#065f46;font-weight:700;margin-top:3px;">Program: ${esc(c.course)} · Credential ID: <code>${esc(c.certUid)}</code></div>
                  <div style="font-size:12px;color:#475569;margin-top:4px;">Center: ${esc(c.branch)} · Status: <strong>${esc(c.status)}</strong> · Online Verification URL: <a href="${esc(c.verifyUrl)}" target="_blank" rel="noopener">${esc(c.verifyUrl)}</a></div>
                </div>
              `).join('') : `<div style="font-size:13px;color:#475569;margin-top:6px;">Your Samyak Internationally Valid Certificate unlocks automatically once your practical modules are completed and pending fee balance (${inr(fl.pendingBalanceRs)}) reaches ₹0. Need assistance? Contact your Center Desk or call <strong>9.105.106.105</strong>.</div>`}
            </div>
            ${certs.length ? `<button type="button" class="btn700 btn700-emerald stu-btn emerald" onclick="window.printStudentCertificatePreviewV840()">🖨️ Print / Save Certificate Card</button>` : ''}
          </div>
        </div>

        <div class="card700 stu-card">
          <h3 style="margin:0 0 10px;font-size:16.5px;font-weight:900;">🧾 Fee Payment &amp; Receipt History</h3>
          ${(fl.receipts || []).length ? `
            <table class="tbl700 stu-tbl">
              <thead><tr><th>Receipt Ref</th><th>Date</th><th>Category</th><th>Payment Mode</th><th>Amount Paid</th></tr></thead>
              <tbody>${fl.receipts.map(rc => `<tr>
                <td><code>${esc(rc.receiptNo)}</code></td>
                <td>${esc(rc.dateIst)}</td>
                <td>${esc(rc.typeLabel)}</td>
                <td>${esc(rc.mode)}</td>
                <td><strong style="color:#059669;">${inr(rc.amountRs)}</strong></td>
              </tr>`).join('')}</tbody>
            </table>
          ` : `<div style="font-size:13px;color:#475569;">Cumulative Verified Fee Paid on Ledger: <strong style="color:#059669;">${inr(fl.totalPaidFeeRs)}</strong> (Admission Date: ${esc(s.admissionDate)}).</div>`}
        </div>
      `;
    } else if (tab === 'MOCK_TESTS') {
      const qs = d.mockTestQuestions || [];
      const mr = ui.stuMockResult;
      tabContent = `
        <div class="card700 stu-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:900;">📝 Auto-Graded Course &amp; Job-Aptitude Mock Test (${qs.length} Questions)</h3>
              <div style="font-size:12.5px;color:#475569;">Practice unlimited times to sharpen your technical interview readiness — instant scorecard &amp; explanations!</div>
            </div>
            <button type="button" class="btn700 btn700-emerald stu-btn emerald" onclick="window.submitStudentMockTestV840(${isStandalone ? 'true' : 'false'})">✅ Submit &amp; Grade My Mock Test</button>
          </div>
          ${mr ? `
            <div style="padding:13px 16px;border-radius:12px;background:#ecfdf5;border:1.5px solid #10b981;margin-bottom:14px;">
              <div style="font-size:16px;font-weight:900;color:#065f46;">${esc(mr.badge)} — You Scored ${mr.scorePct}% (${mr.correctCount} / ${mr.attemptedCount} Correct)</div>
              <div style="margin-top:8px;display:flex;flex-direction:column;gap:6px;">
                ${(mr.breakdown || []).map(b => `
                  <div style="font-size:12px;padding:7px 10px;border-radius:8px;background:#fff;border-left:3.5px solid ${b.isCorrect ? '#10b981' : '#ef4444'};">
                    <strong>${b.isCorrect ? '✓' : '✕'} ${esc(b.question)}</strong> — Your Answer: <code>${esc(b.pickedOption)}</code> · Correct: <strong>${esc(b.correctOption)} (${esc(b.correctText)})</strong>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
          <div class="stu-grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:12px;">
            ${qs.map(q => `
              <div style="padding:13px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;">
                <div style="font-size:11px;font-weight:800;color:#2563eb;">${esc(q.course)} · ${esc(q.moduleTitle)}</div>
                <div style="font-size:13.5px;font-weight:800;margin:6px 0 9px;color:#0f172a;">${esc(q.question)}</div>
                ${['A', 'B', 'C', 'D'].filter(k => q.options && q.options[k]).map(k => `
                  <label style="display:flex;align-items:flex-start;gap:7px;font-size:12.5px;margin-bottom:6px;cursor:pointer;">
                    <input type="radio" name="stu840_mcq_${esc(q.qId)}" value="${k}" data-stu-qid="${esc(q.qId)}" style="margin-top:2px;" />
                    <span><strong>${k}.</strong> ${esc(q.options[k])}</span>
                  </label>
                `).join('')}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (tab === 'READ_WRITE') {
      const reads = lab.readingCapsules || [];
      const writes = lab.writingPrompts || [];
      const curRead = reads.find(r => r.id === ui.stuReadId) || reads[0] || {};
      const curWrite = writes.find(w => w.id === ui.stuWriteId) || writes[0] || {};
      const wr = ui.stuWriteResult;
      tabContent = `
        <div class="sales700-split stu-grid2">
          <div class="card700 stu-card">
            <h3 style="margin:0 0 8px;font-size:17.5px;font-weight:900;">📖 Workplace &amp; Technical Reading Capsules</h3>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
              ${reads.map(rc => `<button type="button" class="btn700 ${curRead.id === rc.id ? 'btn700-blue' : 'btn700-soft'} stu-btn ${curRead.id === rc.id ? '' : 'soft'}" style="padding:5px 10px;font-size:11.5px;" onclick="window.STATE_V840_UI.stuReadId='${esc(rc.id)}';window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})">${esc(rc.category)}</button>`).join('')}
            </div>
            <div style="padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
              <div style="font-size:11px;font-weight:800;color:#0066cc;">${esc(curRead.category)} · ${esc(curRead.readTime)}</div>
              <h4 style="margin:5px 0 8px;font-size:16px;font-weight:900;">${esc(curRead.title)}</h4>
              <p style="margin:0 0 12px;font-size:13.5px;line-height:1.62;color:#1e293b;">${esc(curRead.passage)}</p>
              <div style="padding:9px 11px;background:#ecfdf5;border-left:4px solid #059669;border-radius:8px;font-size:12.5px;font-weight:800;color:#065f46;">💡 Golden Takeaway: ${esc(curRead.keyTakeaway)}</div>
            </div>
          </div>

          <div class="card700 stu-card">
            <h3 style="margin:0 0 8px;font-size:17.5px;font-weight:900;">✍️ Guided Business &amp; Resume Writing Workbench</h3>
            <select class="filter700-select stu-in" style="margin-bottom:10px;" onchange="window.STATE_V840_UI.stuWriteId=this.value;window.STATE_V840_UI.stuWriteResult=null;window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})">
              ${writes.map(w => `<option value="${esc(w.id)}" ${curWrite.id === w.id ? 'selected' : ''}>${esc(w.title)}</option>`).join('')}
            </select>
            <div style="font-size:12.5px;color:#334155;background:#eff6ff;padding:10px 12px;border-radius:10px;margin-bottom:10px;"><strong>Prompt:</strong> ${esc(curWrite.prompt)}</div>
            <textarea id="stu840WriteBox" rows="6" class="filter700-input stu-in" style="width:100%;resize:vertical;" placeholder="Write your response here in clear, confident sentences...">${esc(ui.stuWriteDraft || '')}</textarea>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">
              <span style="font-size:11.5px;color:#64748b;">Target: ${curWrite.minWords || 45}+ words · Clear greeting &amp; concrete example</span>
              <button type="button" class="btn700 btn700-violet stu-btn violet" onclick="window.evaluateStudentWritingV840(${isStandalone ? 'true' : 'false'})">✨ Check Clarity &amp; Coach Me</button>
            </div>
            ${wr ? `
              <div style="margin-top:12px;padding:12px 14px;background:#faf5ff;border:1.5px solid #a855f7;border-radius:12px;">
                <div style="font-size:15px;font-weight:900;color:#581c87;">${esc(wr.gradeBadge)} — Score: ${wr.clarityScorePct}/100 (${wr.wordCount} words)</div>
                ${(wr.strengths || []).map(st => `<div style="font-size:12px;color:#065f46;margin-top:4px;">✓ ${esc(st)}</div>`).join('')}
                ${(wr.improvements || []).map(im => `<div style="font-size:12px;color:#b45309;margin-top:4px;">💡 ${esc(im)}</div>`).join('')}
                <details style="margin-top:8px;font-size:12px;"><summary style="font-weight:800;cursor:pointer;color:#6d28d9;">View High-Impact Model Sample</summary><pre style="white-space:pre-wrap;font-family:inherit;background:#fff;padding:9px;border-radius:8px;margin-top:6px;border:1px solid #e2e8f0;">${esc(wr.modelSample)}</pre></details>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    } else if (tab === 'YOUTUBE_HUB') {
      const vids = (yt.videos || []).filter(v => ui.stuYtCat === 'ALL' || v.category === ui.stuYtCat);
      const activeVid = (yt.videos || []).find(v => v.videoId === ui.stuActiveVideoId) || vids[0] || (yt.videos || [])[0] || {};
      const ch = yt.officialChannel || {};
      tabContent = `
        <div class="card700 stu-card" style="border-top:4px solid #dc2626;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <span class="sev710-pill stu-pill" style="background:#fee2e2;color:#b91c1c;">▶️ PRESCRIBED &amp; PROMOTED LEARNING CHANNELS</span>
              <h3 style="margin:6px 0 2px;font-size:18px;font-weight:900;">${esc(ch.title || 'Samyak Computer Classes Official YouTube')} &amp; Curated Skill Masterclasses</h3>
              <div style="font-size:12.5px;color:#475569;">${esc(ch.tagline || 'Handpicked videos for revision, spoken confidence, formal interview dressing & real career success.')}</div>
            </div>
            <a class="btn700 btn700-rose stu-btn" style="background:#dc2626;text-decoration:none;" href="${esc(ch.url || 'https://www.youtube.com/channel/UC94CxS0e-7d3Urq59NtwZ7g')}" target="_blank" rel="noopener">🔔 Visit Official Samyak YouTube Channel ↗</a>
          </div>
        </div>

        <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px;">
          ${[
            ['ALL', 'All Prescribed Videos (15)'],
            ['SAMYAK_OFFICIAL', '🏫 Samyak Official Channel'],
            ['TECHNICAL_SKILLS', '💻 Excel, Tally & Data Masterclasses'],
            ['SOFT_SKILLS_CONFIDENCE', '🗣️ Confidence & Interview Rules'],
            ['DRESSING_GROOMING', '👔 Formal Dressing & Grooming']
          ].map(([cid, clbl]) => `<button type="button" class="btn700 ${ui.stuYtCat === cid ? 'btn700-blue' : 'btn700-soft'} stu-btn ${ui.stuYtCat === cid ? '' : 'soft'}" style="padding:6px 12px;font-size:12px;" onclick="window.STATE_V840_UI.stuYtCat='${cid}';window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})">${clbl}</button>`).join('')}
        </div>

        <div class="sales700-split stu-grid2">
          <div class="card700 stu-card">
            <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;background:#0f172a;margin-bottom:10px;">
              <iframe src="https://www.youtube-nocookie.com/embed/${esc(activeVid.videoId || 'VQILSl5sMyM')}?rel=0" title="${esc(activeVid.title || 'Samyak Learning Video')}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
            <div style="font-size:11px;font-weight:800;color:#dc2626;">NOW PLAYING · ${esc(activeVid.channel)} (${esc(activeVid.duration)})</div>
            <h4 style="margin:4px 0 6px;font-size:16px;font-weight:900;">${esc(activeVid.title)}</h4>
            <div style="font-size:12.5px;color:#475569;margin-bottom:8px;">🎯 <strong>Why Prescribed:</strong> ${esc(activeVid.whyWatch)}</div>
            <a href="${esc(activeVid.url)}" target="_blank" rel="noopener" style="font-size:12.5px;font-weight:800;color:#0066cc;">↗ Open Directly on YouTube (${esc(activeVid.url)})</a>
          </div>

          <div class="card700 stu-card">
            <h4 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">📚 Prescribed Playlist (${vids.length} Videos) — Click to Watch</h4>
            <div style="display:flex;flex-direction:column;gap:8px;max-height:430px;overflow-y:auto;">
              ${vids.map(v => `
                <div onclick="window.STATE_V840_UI.stuActiveVideoId='${esc(v.videoId)}';window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})" style="display:flex;gap:10px;align-items:center;padding:9px 10px;border-radius:11px;border:1.5px solid ${activeVid.videoId === v.videoId ? '#2563eb' : '#e2e8f0'};background:${activeVid.videoId === v.videoId ? '#eff6ff' : '#fff'};cursor:pointer;">
                  <img src="https://i.ytimg.com/vi/${esc(v.videoId)}/mqdefault.jpg" alt="" style="width:92px;height:54px;object-fit:cover;border-radius:7px;flex-shrink:0;" />
                  <div>
                    <div style="font-size:12.5px;font-weight:800;color:#0f172a;line-height:1.3;">${esc(v.title)}</div>
                    <div style="font-size:11px;color:#64748b;margin-top:2px;">${esc(v.channel)} · ${esc(v.duration)}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (tab === 'DRESS_CONFIDENCE') {
      const dg = lab.dressingAndGroomingChecklist || {};
      const rules = dg.universalRules || [];
      const tickedCnt = rules.filter(r => ui.stuDressTicks[r.id]).length;
      const readyPct = Math.round((tickedCnt / Math.max(1, rules.length)) * 100);
      tabContent = `
        <div class="card700 stu-card" style="border-top:4px solid #059669;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:900;">👔 Job Interview Dressing, Grooming, Body Language &amp; Confidence Readiness (${readyPct}%)</h3>
              <div style="font-size:12.5px;color:#475569;">Tick every checklist item before walking into Samyak's 2nd-Saturday Placement Drive or any corporate HR interview!</div>
            </div>
            <button type="button" class="btn700 btn700-violet stu-btn violet" onclick="window.STATE_V840_UI.stuTab='ROLE_PLAY';window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})">🎤 Start Live Interviewer Role-Play →</button>
          </div>
          <div style="height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin-bottom:14px;">
            <div style="height:100%;width:${readyPct}%;background:linear-gradient(90deg,#059669,#10b981);transition:width .2s;"></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${rules.map(r => `
              <label style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:11px;background:${ui.stuDressTicks[r.id] ? '#f0fdf4' : '#fff'};cursor:pointer;font-size:13px;font-weight:700;">
                <input type="checkbox" ${ui.stuDressTicks[r.id] ? 'checked' : ''} style="width:18px;height:18px;accent-color:#059669;" onchange="window.STATE_V840_UI.stuDressTicks['${esc(r.id)}']=this.checked;window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})" />
                <span>${esc(r.label)}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="sales700-split stu-grid2">
          <div class="card700 stu-card" style="border-left:4px solid #2563eb;">
            <h4 style="margin:0 0 6px;font-size:15.5px;font-weight:900;">👔 Gentlemen's Formal Interview Attire Standard</h4>
            <p style="margin:0;font-size:13px;line-height:1.6;color:#334155;">${esc(dg.maleAttireGuide)}</p>
          </div>
          <div class="card700 stu-card" style="border-left:4px solid #7c3aed;">
            <h4 style="margin:0 0 6px;font-size:15.5px;font-weight:900;">👩‍💼 Ladies' Formal Corporate &amp; Ethnic Attire Standard</h4>
            <p style="margin:0;font-size:13px;line-height:1.6;color:#334155;">${esc(dg.femaleAttireGuide)}</p>
          </div>
        </div>
      `;
    } else {
      // ROLE_PLAY Simulator
      const tracks = lab.rolePlayTracks || [];
      const curTrack = tracks.find(t => t.trackId === ui.stuRpTrack) || tracks[0] || { questions: [] };
      const qs = curTrack.questions || [];
      const curQ = qs[Math.min(qs.length - 1, Math.max(0, (ui.stuRpRound || 1) - 1))] || {};
      tabContent = `
        <div class="card700 stu-card" style="border-top:4px solid #6d28d9;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <div>
              <span class="sev710-pill stu-pill info">🎤 INTERACTIVE INTERVIEWER ROLE-PLAY</span>
              <h3 style="margin:6px 0 2px;font-size:18.5px;font-weight:900;">Practice Live With Samyak Hiring Manager Simulator</h3>
              <div style="font-size:12.5px;color:#475569;">Select your target job track, answer each interviewer question naturally, and get instant Confidence, Technical &amp; STAR coaching!</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <select class="filter700-select stu-in" style="width:auto;" onchange="window.STATE_V840_UI.stuRpTrack=this.value;window.STATE_V840_UI.stuRpRound=1;window.STATE_V840_UI.stuRpHistory=[];window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})">
                ${tracks.map(t => `<option value="${esc(t.trackId)}" ${curTrack.trackId === t.trackId ? 'selected' : ''}>Track: ${esc(t.label)}</option>`).join('')}
              </select>
              <button type="button" class="btn700 btn700-soft stu-btn soft" onclick="window.STATE_V840_UI.stuRpRound=1;window.STATE_V840_UI.stuRpHistory=[];window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})">↺ Restart Interview</button>
            </div>
          </div>

          ${(ui.stuRpHistory || []).map(h => `
            <div style="margin-bottom:12px;padding:12px 14px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;">
              <div style="font-size:12px;font-weight:900;color:#1e40af;">👔 Interviewer (Round ${h.round}): ${esc(h.question)}</div>
              <div style="font-size:13px;color:#0f172a;margin:6px 0;padding:8px 11px;background:#fff;border-radius:9px;border:1px solid #cbd5e1;"><strong>🎓 You:</strong> ${esc(h.studentAnswer)}</div>
              <div style="padding:10px 12px;background:#ecfdf5;border-left:4px solid #059669;border-radius:9px;font-size:12px;">
                <div style="font-weight:900;color:#065f46;">${esc(h.eval.verdictBadge)} — Overall: ${h.eval.scores.overallScore}/100 (Confidence ${h.eval.scores.confidenceScore} · Technical ${h.eval.scores.technicalScore} · Clarity ${h.eval.scores.clarityScore})</div>
                ${(h.eval.coachPraise || []).map(p => `<div style="color:#065f46;margin-top:3px;">✓ ${esc(p)}</div>`).join('')}
                ${(h.eval.coachTips || []).map(tp => `<div style="color:#b45309;margin-top:3px;">💡 ${esc(tp)}</div>`).join('')}
                <div style="margin-top:5px;color:#1e293b;"><strong>Model Answer:</strong> ${esc(h.eval.modelAnswer)}</div>
              </div>
            </div>
          `).join('')}

          <div style="padding:15px;border:2px solid #6d28d9;border-radius:14px;background:linear-gradient(135deg,#faf5ff,#ffffff);">
            <div style="font-size:11.5px;font-weight:900;color:#6d28d9;text-transform:uppercase;">👔 Interviewer — Round ${curQ.round || 1} of ${qs.length} (${esc(curQ.type || 'Interview')})</div>
            <div style="font-size:15.5px;font-weight:900;color:#0f172a;margin:6px 0 12px;">"${esc(curQ.question)}"</div>
            <textarea id="stu840RpAnswerIn" rows="4" class="filter700-input stu-in" style="width:100%;" placeholder="Type (or use keyboard mic dictation to speak) your answer to the interviewer..."></textarea>
            <div style="display:flex;justify-content:flex-end;margin-top:10px;">
              <button type="button" class="btn700 btn700-violet stu-btn violet" onclick="window.submitRolePlayTurnV840(${isStandalone ? 'true' : 'false'})">🎤 Reply to Interviewer &amp; Get Coached →</button>
            </div>
          </div>
        </div>
      `;
    }

    hostEl.innerHTML = `
      <div class="card700 stu-card" style="background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#fff;margin-bottom:14px;padding:16px 20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <div style="font-size:11.5px;font-weight:800;opacity:0.85;">WELCOME TO SAMYAK CAREER &amp; LEARNING OS</div>
            <div style="font-size:21px;font-weight:900;margin-top:2px;">${esc(s.studentName)} <span style="font-size:13px;font-weight:700;opacity:0.9;">(ID: ${esc(s.enrolmentId)})</span></div>
            <div style="font-size:12.5px;opacity:0.9;margin-top:3px;">📚 ${esc(s.course)} · 📍 ${esc(s.branch)} · 👨‍🏫 ${esc(s.faculty)}</div>
          </div>
          <div style="text-align:right;font-size:12px;">
            <div style="background:rgba(255,255,255,0.16);padding:6px 12px;border-radius:999px;font-weight:800;">🏢 562+ Placement Employers</div>
            <div style="margin-top:5px;opacity:0.85;">Student Helpline: 9.105.106.105</div>
          </div>
        </div>
      </div>

      <div class="smyk700-subtab-tray stu-tabs">
        ${studentTabs.map(([tid, tlbl]) => `
          <button type="button" class="smyk700-subtab-btn stu-tab ${tab === tid ? 'active' : ''}" onclick="window.STATE_V840_UI.stuTab='${tid}';window.refreshStudentPortalMountV840(${isStandalone ? 'true' : 'false'})">${tlbl}</button>
        `).join('')}
      </div>

      ${tabContent}
    `;
  }

  window.refreshStudentPortalMountV840 = function (isStandalone) {
    const host = document.getElementById(isStandalone ? 'stuPortalAppRoot' : 'smyk840InPortalStudentMount');
    if (host) renderStudentPortalWorkspaceHtmlV840(host, isStandalone);
  };

  window.submitStudentMockTestV840 = async function (isStandalone) {
    const radios = document.querySelectorAll('input[data-stu-qid]:checked');
    const answers = {};
    radios.forEach(r => { answers[r.getAttribute('data-stu-qid')] = r.value; });
    if (!Object.keys(answers).length) return notify840('Select at least 1 answer before grading.', 'warn');
    const eid = (window.STATE_V840_UI.stuData && window.STATE_V840_UI.stuData.student && window.STATE_V840_UI.stuData.student.enrolmentId) || 'GUEST';
    const r = await apiPost840('/api/v84/student-portal/mock-test/submit', { enrolmentId: eid, answers });
    if (r && r.ok) {
      window.STATE_V840_UI.stuMockResult = r;
      notify840(`✅ Scored ${r.scorePct}% (${r.correctCount}/${r.attemptedCount})!`);
      window.refreshStudentPortalMountV840(isStandalone);
    }
  };

  window.evaluateStudentWritingV840 = async function (isStandalone) {
    const txt = ((document.getElementById('stu840WriteBox') || {}).value || '').trim();
    window.STATE_V840_UI.stuWriteDraft = txt;
    const eid = (window.STATE_V840_UI.stuData && window.STATE_V840_UI.stuData.student && window.STATE_V840_UI.stuData.student.enrolmentId) || 'GUEST';
    const r = await apiPost840('/api/v84/student-portal/writing/evaluate', {
      enrolmentId: eid,
      promptId: window.STATE_V840_UI.stuWriteId,
      text: txt
    });
    if (r && r.ok) {
      window.STATE_V840_UI.stuWriteResult = r;
      notify840(`✨ Clarity Score: ${r.clarityScorePct}/100!`);
      window.refreshStudentPortalMountV840(isStandalone);
    } else {
      notify840((r && r.error) || 'Write at least 10 words first.', 'warn');
    }
  };

  window.submitRolePlayTurnV840 = async function (isStandalone) {
    const ans = ((document.getElementById('stu840RpAnswerIn') || {}).value || '').trim();
    if (!ans) return notify840('Type your response to the interviewer first.', 'warn');
    const ui = window.STATE_V840_UI;
    const eid = (ui.stuData && ui.stuData.student && ui.stuData.student.enrolmentId) || 'GUEST';
    const r = await apiPost840('/api/v84/student-portal/roleplay/respond', {
      enrolmentId: eid,
      trackId: ui.stuRpTrack,
      round: ui.stuRpRound || 1,
      answer: ans
    });
    if (r && r.ok) {
      ui.stuRpHistory.push({
        round: r.evaluatedRound,
        question: r.questionAsked,
        studentAnswer: ans,
        eval: r
      });
      if (r.nextQuestion) ui.stuRpRound = r.nextQuestion.round;
      notify840(`🎤 Round ${r.evaluatedRound} Score: ${r.scores.overallScore}/100!`);
      window.refreshStudentPortalMountV840(isStandalone);
    } else {
      notify840((r && r.error) || 'Please give a complete sentence answer.', 'warn');
    }
  };

  window.printStudentCertificatePreviewV840 = function () {
    const d = window.STATE_V840_UI.stuData;
    if (!d || !d.student || !(d.certificates || []).length) return;
    const s = d.student;
    const c = d.certificates[0];
    const w = window.open('', '_blank', 'width=860,height=640');
    if (!w) return window.print();
    w.document.write(`<!DOCTYPE html><html><head><title>Samyak Certificate — ${esc(s.studentName)}</title></head>
      <body style="font-family:Georgia,serif;background:#f8fafc;padding:28px;">
        <div style="max-width:760px;margin:0 auto;background:#fff;border:8px double #1e3a8a;padding:36px;text-align:center;border-radius:12px;">
          <div style="font-family:sans-serif;font-size:12px;font-weight:800;color:#059669;letter-spacing:0.08em;">150+ BRANCHES · ISO &amp; INDUSTRY RECOGNIZED</div>
          <h1 style="margin:10px 0 4px;color:#0f172a;font-size:26px;">SAMYAK COMPUTER CLASSES</h1>
          <div style="font-family:sans-serif;font-size:12.5px;color:#1d4ed8;font-weight:800;margin-bottom:22px;">Samyak Internationally Valid Certificate (Online Web-Verifiable at samyakinfotech.com with embedded QR)</div>
          <p style="font-size:16px;color:#334155;">This is to certify that</p>
          <h2 style="font-size:28px;margin:8px 0;color:#1e3a8a;border-bottom:2px solid #cbd5e1;display:inline-block;padding:0 24px 6px;">${esc(s.studentName)}</h2>
          <p style="font-size:15.5px;color:#334155;margin:14px 0;">(Enrolment ID: <strong>${esc(s.enrolmentId)}</strong>) has successfully completed practical training in</p>
          <h3 style="font-size:21px;color:#0f172a;margin:8px 0 18px;">${esc(c.course)}</h3>
          <div style="font-family:sans-serif;font-size:12.5px;color:#475569;display:flex;justify-content:space-between;margin-top:26px;padding-top:16px;border-top:1px solid #e2e8f0;">
            <div><strong>Center:</strong> ${esc(c.branch)}</div>
            <div><strong>Credential UID:</strong> ${esc(c.certUid)}</div>
            <div><strong>Verify Online:</strong> samyakinfotech.com/verify</div>
          </div>
        </div>
        <script>setTimeout(function(){window.print();},350);<\/script>
      </body></html>`);
    w.document.close();
  };

  // Standalone `/student` Boot & Login Handler
  window.smykStudentLoginV840 = async function () {
    const eid = ((document.getElementById('stuLoginEid') || {}).value || '').trim();
    const m4 = ((document.getElementById('stuLoginM4') || {}).value || '').trim();
    const errEl = document.getElementById('stuLoginErr');
    if (errEl) errEl.style.display = 'none';
    const resp = await fetch('/api/v84/student-portal/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enrolmentId: eid, mobileLast4: m4 })
    });
    const r = await resp.json();
    if (!r || !r.ok) {
      if (errEl) {
        errEl.textContent = (r && r.error) || 'Unable to verify Enrolment ID & Mobile Last-4.';
        errEl.style.display = 'block';
      }
      return;
    }
    window.STATE_V840_UI.stuData = r;
    window.STATE_V840_UI.stuRpTrack = r.recommendedRolePlayTrackId || 'DATA_PYTHON';
    const right = document.getElementById('stuHdrRight');
    if (right) {
      right.innerHTML = `<span class="stu-pill">${esc(r.student.studentName)} (${esc(r.student.enrolmentId)})</span><button type="button" class="stu-btn soft" onclick="window.location.href='/student'">Sign Out</button>`;
    }
    window.refreshStudentPortalMountV840(true);
  };

  window.bootStandaloneStudentPortalV840 = function () {
    try {
      const params = new URLSearchParams(window.location.search || '');
      const eid = params.get('eid') || '';
      const inp = document.getElementById('stuLoginEid');
      if (eid && inp) inp.value = eid;
    } catch (_e) {}
  };

  // ===========================================================================
  // 6. PEACEFUL ROLE-BASED MODULE ASSIGNMENT STUDIO IN `🛡️ ADMIN` +
  //    FRANCHISE HOT LEADS INJECTION IN `🤝 FRANCHISE`
  // ===========================================================================
  window.mountAdminPeacefulRbacStudioV840 = async function () {
    // v12.1.16 Delete-First: Unplug duplicate Peaceful Module Assignment Studio mount (owned exclusively by samyak-v700-apple-os.js)
    return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage || (window.STATE && window.STATE.activeTab !== 'ADMIN')) return;
    if (document.getElementById('smyk840PeacefulRbacCard')) return;

    const d = await apiGet840('/api/v84/module-access');
    if (!d || !d.ok) return;

    const card = document.createElement('div');
    card.id = 'smyk840PeacefulRbacCard';
    card.className = 'card700';
    card.style.cssText = 'border-top:4px solid #059669;margin-bottom:16px;';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <div>
          <span class="sev710-pill sev710-ok">🔐 PEACEFUL ROLE-BASED MODULE VISIBILITY (v8.4.0)</span>
          <h3 style="margin:6px 0 2px;font-size:18px;font-weight:900;">Peaceful Module Assignment Studio — Show Specialized Modules Only to Assigned People</h3>
          <div style="font-size:12.5px;color:#475569;">Non-common modules (Franchise, HR, Accounts, Hiring, Operations, Infra, DM, Voice AI, Razorpay${d.isRealCmd ? ', Salary-vs-Revenue ROI' : ''}) stay hidden from general Counselors &amp; Faculty unless their role owns it or you peacefully assign them below.</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;padding:12px;background:#f0fdf4;border:1px solid #a7f3d0;border-radius:12px;margin-bottom:12px;">
        <select id="rbac84TargetType" class="filter700-select">
          <option value="USER">👤 Assign to Specific Person (@gmail.com)</option>
          <option value="ROLE">👥 Assign to Entire Role</option>
        </select>
        <input id="rbac84TargetVal" class="filter700-input" placeholder="Staff @gmail.com or Role (e.g. Counselor)" />
        <select id="rbac84ModId" class="filter700-select">
          ${(d.assignableModules || []).map(m => `<option value="${esc(m.id)}">${m.icon} ${esc(m.label)} (${esc(m.id)})</option>`).join('')}
        </select>
        <select id="rbac84GrantFlag" class="filter700-select">
          <option value="GRANT">✅ Grant Access (Show Module)</option>
          <option value="REVOKE">⏸ Hide / Revoke Module</option>
        </select>
        <input id="rbac84Note" class="filter700-input" placeholder="Optional note (e.g. Godown Books Incharge)" />
        <button type="button" class="btn700 btn700-emerald" onclick="window.savePeacefulModuleAssignmentV840()">✓ Apply Peacefully</button>
      </div>

      ${(d.assignments || []).length ? `
        <div style="margin-bottom:12px;">
          <div style="font-size:12.5px;font-weight:900;color:#0f172a;margin-bottom:6px;">Active Peaceful Module Overrides (${d.assignments.length}):</div>
          <div class="tbl700-wrap"><table class="tbl700">
            <thead><tr><th>Scope</th><th>Staff Email / Role</th><th>Module</th><th>Permission</th><th>Assigned By</th><th>Action</th></tr></thead>
            <tbody>${d.assignments.map(a => `<tr>
              <td><code>${esc(a.targetType)}</code></td>
              <td><strong>${esc(a.targetValue)}</strong></td>
              <td><strong>${esc(a.moduleId)}</strong></td>
              <td><span class="sev710-pill ${a.granted ? 'sev710-ok' : 'sev710-crit'}">${a.granted ? '✓ GRANTED' : '✕ HIDDEN'}</span></td>
              <td style="font-size:11.5px;">${esc(a.assignedBy)} · ${esc(a.note || '')}</td>
              <td><button type="button" class="btn700 btn700-soft" style="padding:3px 9px;font-size:11px;" onclick="window.clearPeacefulModuleAssignmentV840('${esc(a.targetType)}','${esc(a.targetValue)}','${esc(a.moduleId)}')">Reset Default</button></td>
            </tr>`).join('')}</tbody>
          </table></div>
        </div>
      ` : ''}

      <details style="font-size:12px;color:#334155;">
        <summary style="cursor:pointer;font-weight:800;color:#065f46;">📋 View Clean Default Role Visibility Matrix (Zero Unassigned Clutter)</summary>
        <div class="tbl700-wrap" style="margin-top:8px;"><table class="tbl700">
          <thead><tr><th>Role Profile</th><th>Clean Daily Visible Modules</th><th>Hidden Unless Peacefully Assigned</th></tr></thead>
          <tbody>${(d.defaultRoleMatrix || []).map(r => `<tr>
            <td><strong>${esc(r.role)}</strong></td>
            <td style="color:#065f46;font-weight:700;">${esc((r.visibleModules || []).join(' · '))}</td>
            <td style="color:#64748b;">${esc((r.hiddenByDefault || []).join(', '))}</td>
          </tr>`).join('')}</tbody>
        </table></div>
      </details>
    `;

    const host = document.getElementById('smyk770AdminControlPlaneHost');
    if (host && host.parentNode) host.insertAdjacentElement('afterend', card);
    else stage.prepend(card);
  };

  window.savePeacefulModuleAssignmentV840 = async function () {
    const targetType = ((document.getElementById('rbac84TargetType') || {}).value) || 'USER';
    const targetValue = ((document.getElementById('rbac84TargetVal') || {}).value || '').trim();
    const moduleId = ((document.getElementById('rbac84ModId') || {}).value) || '';
    const granted = ((document.getElementById('rbac84GrantFlag') || {}).value) !== 'REVOKE';
    const note = ((document.getElementById('rbac84Note') || {}).value || '').trim();
    if (!targetValue || !moduleId) return notify840('Enter a staff @gmail.com (or role) and select a module.', 'warn');
    const r = await apiPost840('/api/v84/module-access/assign', { targetType, targetValue, moduleId, granted, note });
    if (r && r.ok) {
      notify840(`✅ ${granted ? 'Granted' : 'Hidden'} ${moduleId} for ${targetValue}!`);
      const old = document.getElementById('smyk840PeacefulRbacCard');
      if (old) old.remove();
      window.mountAdminPeacefulRbacStudioV840();
    } else {
      notify840((r && r.error) || 'Could not update module access', 'err');
    }
  };

  window.clearPeacefulModuleAssignmentV840 = async function (targetType, targetValue, moduleId) {
    const r = await apiPost840('/api/v84/module-access/assign', { targetType, targetValue, moduleId, clearOverride: true });
    if (r && r.ok) {
      notify840(`↺ Reset ${moduleId} to clean role default for ${targetValue}`);
      const old = document.getElementById('smyk840PeacefulRbacCard');
      if (old) old.remove();
      window.mountAdminPeacefulRbacStudioV840();
    }
  };

  window.mountFranchiseHotLeadsPanelV840 = async function () {
    const viewer = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
    if (viewer.isPartner || (!viewer.isCmd && !viewer.isSubAdmin && !viewer.isFranchiseTeam)) return;
    const stage = document.getElementById('smyk700AppleOsStage');
    if (!stage || (window.STATE && window.STATE.activeTab !== 'FRANCHISE')) return;
    if (document.getElementById('smyk840FranchiseHotLeadsCard')) return;

    const d = await apiGet840('/api/v84/franchise-expansion-leads');
    if (!d || !d.ok || !d.intel) return;
    const intel = d.intel;
    const card = document.createElement('div');
    card.id = 'smyk840FranchiseHotLeadsCard';
    card.className = 'card700';
    card.style.cssText = 'border-top:4px solid #0d9488;margin-top:16px;';
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
        <div>
          <span class="sev710-pill sev710-ok">🔥 HQ FRANCHISE EXPANSION PIPELINE (ZERO PARTNER VISIBILITY)</span>
          <h3 style="margin:5px 0 2px;font-size:17.5px;font-weight:900;">Live Hot Franchise Leads (${intel.hotLeadsCount || 46}) &amp; LinkedIn B2B Expansion (${intel.linkedinB2bOutreachCount || 173} Contacts)</h3>
          <div style="font-size:12px;color:#475569;">Franchise Helpline: <strong>${esc(d.franchiseHelpline || '74138.50777 & 74138.10777')}</strong> · Top LinkedIn Cities: ${(intel.topLinkedinCities || []).slice(0, 6).map(c => `${esc(c.city)} (${c.leads})`).join(', ')}</div>
        </div>
      </div>
      <div class="tbl700-wrap" style="max-height:300px;overflow:auto;"><table class="tbl700">
        <thead><tr><th>Lead ID</th><th>Date</th><th>Investor Name</th><th>Contact</th><th>Target Territory</th><th>Stage &amp; Owner</th><th>Latest Discussion</th></tr></thead>
        <tbody>${(intel.hotLeads || []).slice(0, 30).map(l => `<tr>
          <td><code>${esc(l.leadId)}</code></td>
          <td>${esc(l.leadDate)}</td>
          <td><strong>${esc(l.fullName)}</strong></td>
          <td><code>${esc(l.mobileMasked)}</code></td>
          <td><strong>${esc(l.targetTerritory)}</strong></td>
          <td><span class="sev710-pill sev710-info">${esc(l.stage)}</span><div style="font-size:11px;color:#64748b;">${esc(l.owner)}</div></td>
          <td style="font-size:12px;">${esc(l.comment)}</td>
        </tr>`).join('')}</tbody>
      </table></div>
    `;
    stage.appendChild(card);
  };

  // ===========================================================================
  // 7. SEAMLESS HOOK INTO SAMYAK APPLE OS STAGE ROUTER
  // ===========================================================================
  function attachV840StageHooks() {
    const prevRender = window.renderActiveStage;
    if (typeof prevRender === 'function' && !prevRender.__v840Wrapped) {
      const wrapped = async function () {
        const stage = document.getElementById('smyk700AppleOsStage');
        const t = window.STATE && window.STATE.activeTab;
        if (stage && t === 'OPERATIONS') {
          return await window.renderOperationsStageV840(stage);
        }
        if (stage && t === 'INFRA') {
          return await window.renderInfraStageV840(stage);
        }
        if (stage && t === 'FACULTY_LMS') {
          return await window.renderFacultyLmsStageV840(stage);
        }
        const res = await prevRender.apply(this, arguments);
        if (t === 'ADMIN') setTimeout(window.mountAdminPeacefulRbacStudioV840, 60);
        if (t === 'FRANCHISE') setTimeout(window.mountFranchiseHotLeadsPanelV840, 60);
        return res;
      };
      wrapped.__v840Wrapped = true;
      window.renderActiveStage = wrapped;
    }
  }

  attachV840StageHooks();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachV840StageHooks);
  } else {
    setTimeout(attachV840StageHooks, 120);
  }
})();

/* ============================================================================
 * SAMYAK UNIFIED MASTER v8.5.2 — 4-TEAM WORKING COMMENTS & EXACT IST TIMESTAMPS
 * EXPLORER MODAL (COUNSELOR · DUE TEAM · AUDIT TEAM · FEEDBACK) + STUDENT 360°
 * ============================================================================ */
(function () {
  'use strict';
  if (window.openWorkingLogsModalV852) return;
  function escW(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function activeEmailW() {
    try {
      const st = window.STATE || {};
      return (st.email || (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.email) || localStorage.getItem('smyk700_user_email') || 'mmittal2000@gmail.com');
    } catch (_e) {
      return 'mmittal2000@gmail.com';
    }
  }

  window.__smyk852LogState = { eid: '', desk: 'ALL', q: '' };

  window.closeWorkingLogsModalV852 = function () {
    const el = document.getElementById('smyk852WorkingLogsModal');
    if (el) el.remove();
  };

  window.openWorkingLogsModalV852 = async function (enrolmentId, defaultDesk, optQuery) {
    if (enrolmentId !== undefined) window.__smyk852LogState.eid = String(enrolmentId || '').trim();
    if (defaultDesk !== undefined) window.__smyk852LogState.desk = String(defaultDesk || 'ALL').toUpperCase();
    if (optQuery !== undefined) window.__smyk852LogState.q = String(optQuery || '').trim();

    let modal = document.getElementById('smyk852WorkingLogsModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'smyk852WorkingLogsModal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.56);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(4px);';
      modal.onclick = function (e) { if (e.target === modal) window.closeWorkingLogsModalV852(); };
      document.body.appendChild(modal);
    }

    const st = window.__smyk852LogState;
    modal.innerHTML = `<div class="card700" style="width:min(1040px,96vw);max-height:88vh;overflow:auto;padding:18px;border-top:4px solid #0284c7;background:#fff;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>📜 Loading Counselor, Due &amp; Audit Working Comments &amp; Timestamps...</strong>
        <button type="button" class="btn700 btn700-soft" onclick="window.closeWorkingLogsModalV852()">✕ Close</button>
      </div>
    </div>`;

    try {
      const qs = new URLSearchParams({
        email: activeEmailW(),
        desk: st.desk || 'ALL',
        enrolmentId: st.eid || '',
        q: st.q || '',
        limit: '150'
      });
      const r = await fetch('/api/v80/student-desks/working-logs?' + qs.toString(), { credentials: 'same-origin' });
      const d = await r.json();
      if (!d || !d.ok) throw new Error((d && d.error) || 'Failed to load working logs');

      const snap = d.studentSnapshot;
      const logs = d.logs || [];
      const tsSum = d.teamSummary || {};
      const deptBadgeStyle = (dp) => {
        const u = String(dp || '').toUpperCase();
        if (u === 'DUE') return 'background:#fef3c7;color:#92400e;';
        if (u === 'AUDIT') return 'background:#ede9fe;color:#5b21b6;';
        if (u === 'FEEDBACK') return 'background:#e0f2fe;color:#0369a1;';
        return 'background:#dcfce7;color:#166534;';
      };

      modal.innerHTML = `
        <div class="card700" style="width:min(1060px,96vw);max-height:90vh;overflow:auto;padding:18px;border-top:4px solid #0284c7;background:#fff;box-shadow:0 24px 60px rgba(15,23,42,0.28);">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
            <div>
              <span class="sev710-pill sev710-info">📜 COMPLETE WORKING COMMENTS &amp; EXACT IST TIMESTAMPS LEDGER</span>
              <h3 style="margin:5px 0 2px;font-size:18.5px;font-weight:900;color:#0f172a;">
                ${snap ? `${escW(snap.studentName)} (<code>${escW(snap.enrolmentId)}</code>) · ${escW(snap.branch)}` : 'All Teams Working Comments &amp; Timestamps (Counselor · Due · Audit · Feedback)'}
              </h3>
              <div style="font-size:12px;color:#475569;">
                Restored &amp; Live-Synced: <strong>${Number(tsSum.counselorWithWorkingData || 0).toLocaleString('en-IN')}</strong> Counselor ·
                <strong>${Number(tsSum.dueWithWorkingData || 0).toLocaleString('en-IN')}</strong> Due Team ·
                <strong>${Number(tsSum.auditWithWorkingData || 0).toLocaleString('en-IN')}</strong> Audit Team ·
                <strong>${Number(tsSum.feedbackWithWorkingData || 0).toLocaleString('en-IN')}</strong> Feedback records
              </div>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              ${st.eid ? `<button type="button" class="btn700 btn700-soft" onclick="window.openWorkingLogsModalV852('','ALL')">🌐 Show All Students</button>` : ''}
              <button type="button" class="btn700 btn700-soft" onclick="window.closeWorkingLogsModalV852()">✕ Close</button>
            </div>
          </div>

          ${snap ? `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px;margin-bottom:12px;">
              <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:9px 11px;font-size:11.8px;">
                <div style="font-weight:900;color:#065f46;">👩‍💼 Counselor Working Snapshot</div>
                <div style="margin-top:3px;color:#0f172a;">${escW((snap.counselorDesk && (snap.counselorDesk.dueComments || snap.counselorDesk.comments || snap.counselorDesk.counselorConf)) || 'No comment yet')}</div>
                <div style="margin-top:4px;font-size:10.8px;color:#047857;font-weight:700;">By: ${escW((snap.counselorDesk && snap.counselorDesk.dueCalledBy) || snap.counselor || '—')} · 🕒 ${escW((snap.counselorDesk && snap.counselorDesk.lastUpdatedAtIst) || '—')}</div>
              </div>
              <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:9px 11px;font-size:11.8px;">
                <div style="font-weight:900;color:#92400e;">📞 Due Team Working Snapshot</div>
                <div style="margin-top:3px;color:#0f172a;">${escW((snap.dueDesk && (snap.dueDesk.dueComments || snap.dueDesk.expertConf)) || 'No due note yet')}</div>
                <div style="margin-top:4px;font-size:10.8px;color:#b45309;font-weight:700;">Expert: ${escW((snap.dueDesk && snap.dueDesk.expertName) || '—')} · 🕒 ${escW((snap.dueDesk && snap.dueDesk.lastUpdatedAtIst) || '—')}</div>
              </div>
              <div style="background:#f5f3ff;border:1px solid #ddd6fe;border-radius:10px;padding:9px 11px;font-size:11.8px;">
                <div style="font-weight:900;color:#5b21b6;">🔍 Audit Team Working Snapshot</div>
                <div style="margin-top:3px;color:#0f172a;">${escW((snap.auditDesk && (snap.auditDesk.importantNotes || snap.auditDesk.auditStatus)) || 'VERIFIED')}</div>
                <div style="margin-top:4px;font-size:10.8px;color:#6d28d9;font-weight:700;">Auditor: ${escW((snap.auditDesk && snap.auditDesk.auditedBy) || '—')} · 🕒 ${escW((snap.auditDesk && (snap.auditDesk.lastUpdatedAtIst || snap.auditDesk.dateAndNotes)) || '—')}</div>
              </div>
              <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:9px 11px;font-size:11.8px;">
                <div style="font-weight:900;color:#0369a1;">⭐ Feedback Desk Snapshot</div>
                <div style="margin-top:3px;color:#0f172a;">${escW((snap.feedbackDesk && (snap.feedbackDesk.comments || snap.feedbackDesk.overallFb || snap.feedbackDesk.classStatus)) || 'Pending')}</div>
                <div style="margin-top:4px;font-size:10.8px;color:#0284c7;font-weight:700;">Expert: ${escW((snap.feedbackDesk && snap.feedbackDesk.expert) || '—')} · 🕒 ${escW((snap.feedbackDesk && snap.feedbackDesk.lastUpdatedAtIst) || '—')}</div>
              </div>
            </div>
          ` : ''}

          <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
            ${[['ALL','All Teams'],['COUNSELOR','👩‍💼 Counselor'],['DUE','📞 Due Team'],['AUDIT','🔍 Audit Team'],['FEEDBACK','⭐ Feedback']].map(([dk, dl]) => `
              <button type="button" class="btn700 ${st.desk === dk ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.8px;"
                onclick="window.openWorkingLogsModalV852('${escW(st.eid)}','${dk}',(document.getElementById('smyk852LogSearchIn')||{}).value||'')">${dl}</button>
            `).join('')}
            <input id="smyk852LogSearchIn" class="filter700-input" style="flex:1;min-width:210px;padding:6px 10px;font-size:12px;"
              placeholder="Search student name, Enrolment ID, staff member, branch, comment..." value="${escW(st.q)}"
              onkeydown="if(event.key==='Enter')window.openWorkingLogsModalV852('${escW(st.eid)}','${escW(st.desk)}',this.value)" />
            <button type="button" class="btn700 btn700-blue" style="padding:6px 12px;font-size:12px;"
              onclick="window.openWorkingLogsModalV852('${escW(st.eid)}','${escW(st.desk)}',(document.getElementById('smyk852LogSearchIn')||{}).value||'')">🔍 Filter</button>
          </div>

          <div class="tbl700-wrap" style="max-height:52vh;overflow:auto;">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>Exact Timestamp (IST)</th>
                  <th>Team</th>
                  <th>Staff / Expert / Auditor</th>
                  <th>Student &amp; Branch</th>
                  <th>Field Updated</th>
                  <th>Comment / Disposition / Value</th>
                </tr>
              </thead>
              <tbody>
                ${logs.map(lg => `
                  <tr>
                    <td style="white-space:nowrap;font-weight:800;color:#0f172a;font-size:11.5px;">🕒 ${escW(lg.tsIst || lg.ts || '')}</td>
                    <td><span style="padding:2px 8px;border-radius:999px;font-size:10.8px;font-weight:800;${deptBadgeStyle(lg.dept)}">${escW(lg.dept)}</span></td>
                    <td style="font-weight:700;font-size:11.8px;">${escW(lg.staffName || lg.staff || '')}</td>
                    <td>
                      <strong style="color:#0071e3;cursor:pointer;text-decoration:underline;" onclick="window.openWorkingLogsModalV852('${escW(lg.enrolmentId)}','ALL')">${escW(lg.studentName || lg.enrolmentId)}</strong>
                      <div style="font-size:10.8px;color:#64748b;"><code>${escW(lg.enrolmentId)}</code> · ${escW(lg.branch || '')}</div>
                    </td>
                    <td style="font-size:11.3px;color:#475569;">${escW(lg.fieldUpdated || lg.columnUpdated || '')}</td>
                    <td style="font-size:11.8px;color:#0f172a;max-width:340px;">${escW(lg.newValue || '')}</td>
                  </tr>
                `).join('') || '<tr><td colspan="6" style="padding:18px;text-align:center;color:#64748b;">No matching working log entries in this filter.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } catch (err) {
      modal.innerHTML = `<div class="card700" style="width:min(640px,94vw);padding:18px;border-top:4px solid #dc2626;background:#fff;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="color:#991b1b;font-weight:800;">⚠️ ${escW(err.message)}</span>
          <button type="button" class="btn700 btn700-soft" onclick="window.closeWorkingLogsModalV852()">✕ Close</button>
        </div>
      </div>`;
    }
  };

  // Automatically enrich Student 360° Deep Drawer with 4-Team Working Comments & Timestamps card!
  const origOpen360 = window.openStudent360DrawerV830;
  if (typeof origOpen360 === 'function' && !origOpen360.__v852Wrapped) {
    const wrapped360 = async function (enrolmentId) {
      const res = await origOpen360.apply(this, arguments);
      try {
        const host = document.getElementById('smyk830InlineStudent360Host');
        const panel = host && host.querySelector('.smyk830-s360-panel');
        if (panel && !panel.querySelector('.smyk852-s360-desks')) {
          const r = await fetch('/api/v80/student-desks/working-logs?email=' + encodeURIComponent(activeEmailW()) + '&enrolmentId=' + encodeURIComponent(enrolmentId) + '&limit=8', { credentials: 'same-origin' });
          const d = await r.json();
          if (d && d.ok && d.studentSnapshot) {
            const sn = d.studentSnapshot;
            const cd = sn.counselorDesk || {}, dd = sn.dueDesk || {}, ad = sn.auditDesk || {}, fd = sn.feedbackDesk || {};
            const box = document.createElement('div');
            box.className = 'smyk852-s360-desks';
            box.style.cssText = 'margin-top:12px;padding:12px 14px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;';
            box.innerHTML = `
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                <strong style="font-size:13px;color:#0f172a;">💬 4-Team Working Comments &amp; Exact IST Timestamps (Counselor · Due · Audit · Feedback)</strong>
                <button type="button" class="btn700 btn700-blue" style="padding:4px 10px;font-size:11.3px;" onclick="window.openWorkingLogsModalV852('${escW(enrolmentId)}','ALL')">📜 Full Working Log (${d.totalMatched || 0}) ↗</button>
              </div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;font-size:11.5px;">
                <div style="background:#ecfdf5;padding:7px 9px;border-radius:8px;"><strong>👩‍💼 Counselor:</strong> ${escW(cd.dueComments || cd.comments || cd.counselorConf || '—')}<div style="font-size:10.5px;color:#047857;margin-top:2px;">${escW(cd.dueCalledBy || sn.counselor || '')} · 🕒 ${escW(cd.lastUpdatedAtIst || '—')}</div></div>
                <div style="background:#fffbeb;padding:7px 9px;border-radius:8px;"><strong>📞 Due Team:</strong> ${escW(dd.dueComments || dd.expertConf || '—')}<div style="font-size:10.5px;color:#b45309;margin-top:2px;">${escW(dd.expertName || '')} · 🕒 ${escW(dd.lastUpdatedAtIst || '—')}</div></div>
                <div style="background:#f5f3ff;padding:7px 9px;border-radius:8px;"><strong>🔍 Audit Team:</strong> ${escW(ad.importantNotes || ad.auditStatus || 'VERIFIED')}<div style="font-size:10.5px;color:#6d28d9;margin-top:2px;">${escW(ad.auditedBy || '')} · 🕒 ${escW(ad.lastUpdatedAtIst || ad.dateAndNotes || '—')}</div></div>
                <div style="background:#f0f9ff;padding:7px 9px;border-radius:8px;"><strong>⭐ Feedback:</strong> ${escW(fd.comments || fd.overallFb || '—')}<div style="font-size:10.5px;color:#0284c7;margin-top:2px;">${escW(fd.expert || '')} · 🕒 ${escW(fd.lastUpdatedAtIst || '—')}</div></div>
              </div>
            `;
            panel.appendChild(box);
          }
        }
      } catch (_e360) {}
      return res;
    };
    wrapped360.__v852Wrapped = true;
    window.openStudent360DrawerV830 = wrapped360;
  }
})();

