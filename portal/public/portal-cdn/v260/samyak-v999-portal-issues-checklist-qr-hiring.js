/* ============================================================================
 * SAMYAK UNIFIED MASTER v9.9.9 — STAGE-2 CLIENT UPGRADES
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SAMYAK_V999_MASTER_BOOTED__) return;
  window.__SAMYAK_V999_MASTER_BOOTED__ = true;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function getAuthV999() {
    const S = window.STATE || {};
    const v = (S.bootstrap && S.bootstrap.viewer) || S.viewer || {};
    const em = String(S.previewEmail || v.email || S.email || S.realEmail || 'mmittal2000@gmail.com').trim().toLowerCase();
    const realEm = String(S.realEmail || v.realEmail || em).trim().toLowerCase();
    const viewAsRole = String(S.viewAsRole || '').trim();
    const headers = {
      'Content-Type': 'application/json',
      'x-samyak-user': em,
      'x-samyak-real-user': realEm
    };
    if (viewAsRole) headers['x-samyak-view-role'] = viewAsRole;
    return { em, realEm, viewAsRole, viewer: v, headers };
  }

  function toast999(msg) {
    if (typeof window.showToastV700 === 'function') return window.showToastV700(msg);
    const t = document.getElementById('smyk700Toast');
    if (t) {
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 3600);
    }
  }

  // 1. Students R55: Due Fee "Pay" Button -> Editable Full-Due Razorpay QR -> Auto-Opens & Auto-Fills DUE_RECEIPT Form
  window.handleSmartDuePayClickV999 = function (enrolmentId, studentName, course, branch, balanceDueRs) {
    const auth = getAuthV999();
    const isBoEligible = typeof window.canViewerUseBrandOwnedRazorpayV871 === 'function'
      && window.canViewerUseBrandOwnedRazorpayV871(auth.viewer)
      && typeof window.isBrandOwnedBranchV871 === 'function'
      && window.isBrandOwnedBranchV871(branch);

    if (isBoEligible && Number(balanceDueRs || 0) > 0 && typeof window.openBrandOwnedInstantQrModalV871 === 'function') {
      window.openBrandOwnedInstantQrModalV871({
        flowType: 'DUE_FEE',
        enrolmentId: enrolmentId,
        studentName: studentName,
        course: course,
        branch: branch,
        amountRs: Math.round(Number(balanceDueRs || 0)),
        balanceDueRs: Math.round(Number(balanceDueRs || 0)),
        autoOpenDueFormOnPaidV999: true
      });
      setTimeout(() => {
        const modal = document.getElementById('smyk871InstantQrModal');
        if (modal && !document.getElementById('smyk999ClassicDueFallbackBar')) {
          const card = modal.firstElementChild;
          if (card) {
            const bar = document.createElement('div');
            bar.id = 'smyk999ClassicDueFallbackBar';
            bar.style.cssText = 'margin-top:10px;padding:9px 12px;border-radius:11px;background:#f8fafc;border:1px dashed #cbd5e1;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:11.8px;color:#334155;';
            bar.innerHTML = `
              <span>💡 Edit the ₹ box above if student wants to pay less than full due (<strong>${inr(balanceDueRs)}</strong>). Once paid, Due Form auto-fills for 1-click Submit!</span>
              <button type="button" class="btn700 btn700-soft" style="font-size:11.5px;padding:5px 10px;" onclick="window.closeBrandOwnedInstantQrModalV871();window.openOperationalFormV751('DUE_RECEIPT','${esc(enrolmentId)}');">💵 Collecting Cash / Other Mode? Open Classic Due Form →</button>
            `;
            card.appendChild(bar);
          }
        }
      }, 60);
      return;
    }
    if (typeof window.openOperationalFormV751 === 'function') {
      window.openOperationalFormV751('DUE_RECEIPT', enrolmentId);
    }
  };

  window.autoOpenAndFillDueFormOnQrPaidV999 = async function (ord, ctx) {
    if (!ord) return;
    const eid = String(ord.enrolmentId || ord.enrolId || (ctx && ctx.enrolmentId) || '').trim();
    if (typeof window.closeBrandOwnedInstantQrModalV871 === 'function') {
      window.closeBrandOwnedInstantQrModalV871();
    }
    const S = window.STATE || {};
    const curForm = (S.v751 && S.v751.activeFormId) || '';
    if (curForm !== 'DUE_RECEIPT' && eid && typeof window.openOperationalFormV751 === 'function') {
      await window.openOperationalFormV751('DUE_RECEIPT', eid);
    }
    setTimeout(() => {
      const setField = (id, val) => {
        const el = document.getElementById(id);
        if (el && val != null && val !== '') {
          el.value = String(val);
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }
      };
      if (eid) setField('smyk751Field_enrolmentId', eid);
      if (ord.studentName || (ctx && ctx.studentName)) setField('smyk751Field_studentName', ord.studentName || ctx.studentName);
      if (ord.branch || (ctx && ctx.branch)) setField('smyk751Field_branch', ord.branch || ctx.branch);
      if (ord.course || (ctx && ctx.course)) setField('smyk751Field_course', ord.course || ctx.course);
      const modeEl = document.getElementById('smyk751Field_mode');
      if (modeEl) {
        if (!Array.from(modeEl.options).some(o => o.value === 'Razorpay Dynamic UPI QR')) {
          const opt = document.createElement('option');
          opt.value = 'Razorpay Dynamic UPI QR';
          opt.textContent = 'Razorpay Dynamic UPI QR';
          modeEl.appendChild(opt);
        }
        modeEl.value = 'Razorpay Dynamic UPI QR';
        if (typeof window.syncClassicFeeFormModeFieldsV800 === 'function') {
          window.syncClassicFeeFormModeFieldsV800('DUE_RECEIPT');
        }
      }
      if (ord.amountRs > 0) setField('smyk751Field_paidNowRs', ord.amountRs);
      setField('smyk751Field_utrNo', ord.utr || ord.paymentId || ord.refId);
      const remEl = document.getElementById('smyk751Field_remarks');
      if (remEl && !String(remEl.value || '').includes(ord.refId)) {
        remEl.value = (`Auto-Verified Razorpay QR (${ord.refId}${ord.utr ? ' · UTR ' + ord.utr : ''}) ` + String(remEl.value || '')).trim();
      }
      if (window.STATE && window.STATE.v751) {
        window.STATE.v751.autoVerifiedZeroScreenshot = true;
        window.STATE.v751.razorpayVerifiedRefId = ord.refId;
      }
      const subBtn = document.querySelector('#smyk700AppleOsStage button[onclick*="submitOperationalFormV751"]');
      if (subBtn) {
        let readyBanner = document.getElementById('smyk999QrAutoFilledReadyBanner');
        if (!readyBanner) {
          readyBanner = document.createElement('div');
          readyBanner.id = 'smyk999QrAutoFilledReadyBanner';
          subBtn.parentElement.insertAdjacentElement('beforebegin', readyBanner);
        }
        readyBanner.innerHTML = `
          <div style="margin:10px 0;padding:12px 15px;border-radius:12px;background:#dcfce7;border:2px solid #16a34a;color:#14532d;font-size:13px;font-weight:900;">
            ✅ Payment of ${inr(ord.amountRs)} Received &amp; Auto-Filled (UTR: <code>${esc(ord.utr || ord.paymentId || ord.refId)}</code> · Zero Screenshot Needed) — Just Click <strong>Submit</strong> Below!
          </div>`;
        subBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
        subBtn.focus();
      }
      toast999(`✅ ${inr(ord.amountRs)} Razorpay QR Paid! Due Form auto-filled — just click Submit!`);
    }, 320);
  };

  // 2. Hiring R6: Separate Per-Person Open Positions View
  window.STATE = window.STATE || {};
  window.renderHiringByPersonOpenViewV999 = function (hw, reqRows, allNamesRows, renderAssigneeCell, renderStatusCell) {
    const openOnly = (reqRows || []).filter(r => String(r.status || 'Open').toLowerCase() === 'open');
    const grouped = new Map();
    for (const r of openOnly) {
      const person = String(r.assignee || '').trim() || 'Unassigned';
      if (!grouped.has(person)) grouped.set(person, []);
      grouped.get(person).push(r);
    }
    const peopleKeys = Array.from(grouped.keys()).sort((a, b) => {
      if (a === 'Unassigned') return 1;
      if (b === 'Unassigned') return -1;
      return grouped.get(b).length - grouped.get(a).length;
    });
    const activePerson = window.STATE.v999SelectedHiringPerson || 'ALL_SEPARATE';

    return `
      <div class="card700" style="margin-bottom:12px;border-top:4px solid #7c3aed;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#7c3aed;">👤 SEPARATE DATA VIEW PER RECRUITER — OPEN POSITIONS ONLY</div>
            <h3 style="margin:2px 0 0;font-size:17.5px;font-weight:900;">Each Person's Dedicated Open Positions (${openOnly.length} Total Open Across ${peopleKeys.length} Queues)</h3>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn700 ${activePerson === 'ALL_SEPARATE' ? 'btn700-violet' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.8px;" onclick="window.STATE.v999SelectedHiringPerson='ALL_SEPARATE';window.renderActiveStage()">👥 All Separate Cards (${peopleKeys.length})</button>
            ${peopleKeys.map(p => `
              <button type="button" class="btn700 ${activePerson === p ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 10px;font-size:11.8px;" onclick="window.STATE.v999SelectedHiringPerson='${esc(p)}';window.renderActiveStage()">
                ${esc(p)} <span style="font-weight:900;margin-left:3px;">(${grouped.get(p).length})</span>
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      ${peopleKeys
        .filter(p => activePerson === 'ALL_SEPARATE' || activePerson === p)
        .map(person => {
          const rows = grouped.get(person) || [];
          return `
            <div class="card700" style="margin-bottom:12px;border-left:4px solid ${person === 'Unassigned' ? '#f59e0b' : '#2563eb'};">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
                <div>
                  <strong style="font-size:15.5px;color:#0f172a;">👤 ${esc(person)}</strong>
                  <span style="margin-left:8px;padding:3px 9px;border-radius:999px;font-size:11.5px;font-weight:900;background:#eff6ff;color:#1d4ed8;">${rows.length} Open Position${rows.length === 1 ? '' : 's'}</span>
                </div>
                <button type="button" class="btn700 btn700-soft" style="font-size:11.5px;padding:4px 10px;" onclick="window.pickHiringRecruiterV710('${esc(person)}');window.STATE.hiringStatusFilter='Open';window.navV700('HIRING','OPEN_REQS')">Open Full Table View →</button>
              </div>
              <div class="tbl700-wrap">
                <table class="tbl700">
                  <thead><tr><th>Req ID &amp; Date</th><th>Branch</th><th>Open Position / Course</th><th>Shift</th><th>Assigned Person</th><th>Status</th></tr></thead>
                  <tbody>
                    ${rows.map(r => `
                      <tr>
                        <td><strong>${esc(r.reqId)}</strong><div style="font-size:11px;color:#64748b;">${esc(r.reqDate)}</div></td>
                        <td><strong>${esc(r.branch)}</strong></td>
                        <td><strong>${esc(r.courseOrRole)}</strong><div style="font-size:11px;color:#64748b;">Requested by ${esc(r.autoOwner || 'Branch')}</div></td>
                        <td>${esc(r.shiftTiming || 'Flexible')}</td>
                        <td>${renderAssigneeCell(r)}</td>
                        <td>${renderStatusCell(r)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `;
        }).join('') || '<div class="card700">No open positions found.</div>'}
    `;
  };

  // 3. Accounts R23 & R24: MM -> Assets Bills/Maint/Elec + Payment SS Ledger & Add Photo / Update Detail Modal
  let __MM_BILLS_CACHE_999 = null;

  window.loadMmBillsLedgerV999 = async function () {
    const auth = getAuthV999();
    const r = await fetch(`/api/v970/mm/assets/bills-ledger?email=${encodeURIComponent(auth.em)}&realEmail=${encodeURIComponent(auth.realEm)}`, {
      headers: auth.headers
    }).then(x => x.json()).catch(() => ({ ok: false, items: [] }));
    if (r && r.ok) __MM_BILLS_CACHE_999 = r;
    return r;
  };

  window.renderMmBillsAndSsLedgerV999 = function (d) {
    const assets = (d && d.assets) || [];
    if (!__MM_BILLS_CACHE_999) {
      window.loadMmBillsLedgerV999().then(() => {
        if (typeof window.renderMmStageV970 === 'function') window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
      });
    }
    const ledger = (__MM_BILLS_CACHE_999 && __MM_BILLS_CACHE_999.items) || [];
    const cats = (__MM_BILLS_CACHE_999 && __MM_BILLS_CACHE_999.categories) || [
      'Electricity Bill (JVVNL)',
      'Society Maintenance / CAM',
      'Water / Gas Utility Bill',
      'Property Repair / Civil Maintenance',
      'Monthly Rent Receipt (Tenant Paid)',
      'Tenant Utility / Maintenance Reimbursement'
    ];

    return `
      <div class="card700" style="margin-bottom:14px;border-top:4px solid #059669;">
        <div style="margin-bottom:10px;">
          <h3 style="margin:0;font-size:16.5px;font-weight:900;">🧾 Bills, Maintenance, Electricity &amp; Payment Screenshots (SS) Ledger</h3>
          <div style="font-size:12px;color:#475569;">Record bills &amp; attach Payment Screenshots both for <strong>Payments Done by Tenants / Others</strong> and <strong>Payments Paid by Us (Electricity, Society Maintenance, Repairs)</strong>.</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;background:#f8fafc;padding:12px;border-radius:12px;border:1px solid #e2e8f0;margin-bottom:12px;">
          <select id="mm999BillAsset" class="filter700-select">
            ${assets.map(a => `<option value="${esc(a.id)}">${esc(a.name || a.title || a.id)}</option>`).join('')}
          </select>
          <select id="mm999BillDir" class="filter700-select">
            <option value="INBOUND_TENANT_PAYMENT">⬇️ Paid by Tenant / Others (Inbound SS)</option>
            <option value="OUTBOUND_MAINTENANCE_UTILITY">⬆️ Paid by Us — Maint / Electricity / Bill (Outbound SS)</option>
          </select>
          <select id="mm999BillCat" class="filter700-select">
            ${cats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
          </select>
          <input id="mm999BillMonth" type="month" class="filter700-input" value="2026-12" />
          <input id="mm999BillAmt" type="number" class="filter700-input" placeholder="Amount ₹ *" />
          <input id="mm999BillParty" class="filter700-input" placeholder="Tenant / Payee Name (e.g. JVVNL)" />
          <input id="mm999BillRef" class="filter700-input" placeholder="UTR / Bill # / Ref" />
          <input id="mm999BillFile" type="file" accept="image/*,application/pdf" class="filter700-input" title="Upload Payment Screenshot (SS) or Bill" />
          <input id="mm999BillNote" class="filter700-input" placeholder="Remark / Meter Reading" />
          <button type="button" class="btn700 btn700-emerald" onclick="window.submitMmBillOrSsV999()">💾 Save Bill &amp; Payment SS</button>
        </div>
        <div class="tbl700-wrap">
          <table class="tbl700">
            <thead><tr><th>Date</th><th>Property</th><th>Type</th><th>Category &amp; Month</th><th>Party</th><th>Amount</th><th>UTR / Proof SS</th><th>Note</th></tr></thead>
            <tbody>
              ${ledger.length ? ledger.map(it => `
                <tr>
                  <td style="font-size:11px;color:#64748b;">${esc(it.recordedAtIst)}</td>
                  <td><strong>${esc(it.assetTitle || it.assetId)}</strong></td>
                  <td><span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:${it.direction.includes('INBOUND') ? '#dcfce7;color:#166534' : '#eff6ff;color:#1e40af'};">${it.direction.includes('INBOUND') ? '⬇️ Tenant Paid' : '⬆️ We Paid'}</span></td>
                  <td><strong>${esc(it.category)}</strong> <span style="color:#64748b;font-size:11px;">(${esc(it.monthLabel)})</span></td>
                  <td>${esc(it.partyName || '—')}</td>
                  <td><strong>${inr(it.amountRs)}</strong></td>
                  <td>${esc(it.utrOrRef || '—')} ${it.screenshotUrl ? `<a href="${esc(it.screenshotUrl)}" target="_blank" rel="noopener" style="margin-left:5px;font-weight:800;color:#059669;">🖼️ View SS ↗</a>` : ''}</td>
                  <td style="font-size:11.5px;">${esc(it.note || '—')}</td>
                </tr>
              `).join('') : '<tr><td colspan="8" style="text-align:center;color:#64748b;padding:16px;">No bill or payment screenshot entries yet. Add one above!</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  function readFileAsDataUrl999(fileEl) {
    return new Promise((resolve) => {
      if (!fileEl || !fileEl.files || !fileEl.files[0]) return resolve('');
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => resolve('');
      reader.readAsDataURL(fileEl.files[0]);
    });
  }

  window.submitMmBillOrSsV999 = async function () {
    const auth = getAuthV999();
    const ssDataUrl = await readFileAsDataUrl999(document.getElementById('mm999BillFile'));
    const body = {
      email: auth.em,
      realEmail: auth.realEm,
      assetId: (document.getElementById('mm999BillAsset') || {}).value,
      direction: (document.getElementById('mm999BillDir') || {}).value,
      category: (document.getElementById('mm999BillCat') || {}).value,
      monthLabel: (document.getElementById('mm999BillMonth') || {}).value,
      amountRs: Number((document.getElementById('mm999BillAmt') || {}).value || 0),
      partyName: (document.getElementById('mm999BillParty') || {}).value,
      utrOrRef: (document.getElementById('mm999BillRef') || {}).value,
      note: (document.getElementById('mm999BillNote') || {}).value,
      screenshotDataUrl: ssDataUrl
    };
    const r = await fetch('/api/v970/mm/assets/bills-ledger', {
      method: 'POST',
      headers: auth.headers,
      body: JSON.stringify(body)
    }).then(x => x.json()).catch(e => ({ ok: false, error: e.message }));
    if (!r || !r.ok) return toast999('⚠️ ' + ((r && r.error) || 'Could not save bill / payment SS'));
    toast999('✅ Saved Bill & Payment Screenshot to MM -> Assets ledger!');
    await window.loadMmBillsLedgerV999();
    if (typeof window.renderMmStageV970 === 'function') window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  window.openMmQuickPhotoDetailModalV999 = function (assetId, assetTitle) {
    const old = document.getElementById('smyk999MmPhotoModal');
    if (old) old.remove();
    const m = document.createElement('div');
    m.id = 'smyk999MmPhotoModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100098;background:rgba(15,23,42,0.6);display:flex;align-items:center;justify-content:center;padding:14px;';
    m.onclick = (e) => { if (e.target === m) m.remove(); };
    m.innerHTML = `
      <div style="background:#fff;border-radius:18px;max-width:520px;width:100%;padding:18px 20px;box-shadow:0 24px 64px rgba(15,23,42,0.28);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:16.5px;font-weight:900;">📷 Add Photo / ✏️ Update Detail — ${esc(assetTitle || assetId)}</h3>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk999MmPhotoModal').remove()">✕</button>
        </div>
        <div style="display:grid;gap:9px;margin-bottom:12px;">
          <label style="font-size:12px;font-weight:800;">Upload Property Photo (JPG/PNG) or Paste Drive Image URL
            <input id="mm999PhFile" type="file" accept="image/*" class="filter700-input" style="width:100%;margin-top:3px;" />
            <input id="mm999PhUrl" class="filter700-input" style="width:100%;margin-top:5px;" placeholder="Or paste Google Drive / Photo URL..." />
          </label>
          <label style="font-size:12px;font-weight:800;">Electricity K-No. / Meter ID (Optional)
            <input id="mm999KNo" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="JVVNL K-Number..." />
          </label>
          <label style="font-size:12px;font-weight:800;">Society Maintenance / Property Detail Update
            <textarea id="mm999DetNote" rows="3" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Enter updated property detail, fixture status, CAM note, or tenant update..."></textarea>
          </label>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk999MmPhotoModal').remove()">Cancel</button>
          <button type="button" class="btn700 btn700-emerald" onclick="window.saveMmQuickPhotoDetailV999('${esc(assetId)}')">💾 Save Photo &amp; Detail</button>
        </div>
      </div>
    `;
    document.body.appendChild(m);
  };

  window.saveMmQuickPhotoDetailV999 = async function (assetId) {
    const auth = getAuthV999();
    const dataUrl = await readFileAsDataUrl999(document.getElementById('mm999PhFile'));
    const urlTxt = ((document.getElementById('mm999PhUrl') || {}).value || '').trim();
    const kNo = ((document.getElementById('mm999KNo') || {}).value || '').trim();
    const detailNote = ((document.getElementById('mm999DetNote') || {}).value || '').trim();
    const r = await fetch('/api/v970/mm/assets/photo-or-detail', {
      method: 'POST',
      headers: auth.headers,
      body: JSON.stringify({
        email: auth.em,
        realEmail: auth.realEm,
        assetId,
        photoUrl: dataUrl || urlTxt,
        electricityKNo: kNo,
        detailNote
      })
    }).then(x => x.json()).catch(e => ({ ok: false, error: e.message }));
    if (!r || !r.ok) return toast999('⚠️ ' + ((r && r.error) || 'Could not update photo/detail'));
    const m = document.getElementById('smyk999MmPhotoModal');
    if (m) m.remove();
    toast999('✅ Saved Property Photo & Detail!');
    if (typeof window.renderMmStageV970 === 'function') window.renderMmStageV970(document.getElementById('smyk700AppleOsStage'));
  };

  // 4. Students R54: Smart Daily Branch Sign-Off Audit Checklist Modal
  window.openDailyBranchAuditChecklistModalV999 = async function (optMode) {
    const auth = getAuthV999();
    const old = document.getElementById('smyk999AuditChecklistModal');
    if (old) old.remove();

    const m = document.createElement('div');
    m.id = 'smyk999AuditChecklistModal';
    m.style.cssText = 'position:fixed;inset:0;z-index:100096;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:12px;';
    m.onclick = (e) => { if (e.target === m) m.remove(); };
    m.innerHTML = `<div id="smyk999AuditModalBody" style="background:#fff;border-radius:20px;max-width:980px;width:100%;max-height:90vh;overflow-y:auto;padding:20px;box-shadow:0 28px 70px rgba(15,23,42,0.32);">Loading Smart Daily Branch Sign-Off Audit Checklist...</div>`;
    document.body.appendChild(m);

    const [tplRes, anaRes] = await Promise.all([
      fetch(`/api/v999/branch-audit-checklist/template?email=${encodeURIComponent(auth.em)}`, { headers: auth.headers }).then(x => x.json()).catch(() => ({ ok: false })),
      fetch(`/api/v999/branch-audit-checklist/analytics?email=${encodeURIComponent(auth.em)}`, { headers: auth.headers }).then(x => x.json()).catch(() => ({ ok: false }))
    ]);

    const bodyEl = document.getElementById('smyk999AuditModalBody');
    if (!bodyEl) return;
    const tpl = (tplRes && tplRes.template) || { sections: [] };
    const mode = optMode || 'QUICK_15';
    const sum = (anaRes && anaRes.summary) || {};
    const S = window.STATE || {};
    const branches = ((S.bootstrap && S.bootstrap.allBranchesList) || auth.viewer.allowedBranches || [tplRes.branch || 'RJ - Jaipur - Vaishali Nagar']);
    const curBr = tplRes.branch || branches[0] || 'RJ - Jaipur - Vaishali Nagar';

    bodyEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;margin-bottom:12px;">
        <div>
          <span style="font-size:10.5px;font-weight:900;color:#047857;background:#ecfdf5;padding:3px 9px;border-radius:999px;">📋 DAILY BRANCH SIGN-OFF AUDIT CHECKLIST &amp; TEAM EFFICIENCY ANALYTICS</span>
          <h3 style="margin:5px 0 2px;font-size:18.5px;font-weight:900;color:#0f172a;">Everyday Sign-Off Checklist (5 Sections · ${tpl.totalCheckpoints || 56} Checkpoints)</h3>
          <div style="font-size:12px;color:#475569;">Avg Branch Health: <strong style="color:#059669;">${sum.avgNetworkHealthPct || 95}%</strong> · Sign-Offs Logged: <strong>${sum.totalSignOffs || 1}</strong> · Open Action Tasks: <strong style="color:#d97706;">${sum.openActionTasksTotal || 0}</strong></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <button type="button" class="btn700 ${mode === 'QUICK_15' ? 'btn700-blue' : 'btn700-soft'}" style="font-size:11.8px;padding:6px 11px;" onclick="window.openDailyBranchAuditChecklistModalV999('QUICK_15')">⚡ Less / Quick Sign-Off (15 Essential)</button>
          <button type="button" class="btn700 ${mode === 'FULL_55' ? 'btn700-violet' : 'btn700-soft'}" style="font-size:11.8px;padding:6px 11px;" onclick="window.openDailyBranchAuditChecklistModalV999('FULL_55')">🔍 More / Full ${tpl.totalCheckpoints || 56}-Point Audit</button>
          <button type="button" class="btn700 btn700-emerald" style="font-size:11.8px;padding:6px 11px;" onclick="document.querySelectorAll('.smyk999-aud-st').forEach(el=>{el.value='OK';});">✨ 1-Click Smart Fill Clean Baseline</button>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk999AuditChecklistModal').remove()">✕</button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">
        <label style="font-size:12px;font-weight:800;">Branch *
          <select id="smyk999AudBranch" class="filter700-select" style="width:100%;margin-top:3px;">
            ${branches.slice(0, 180).map(b => `<option value="${esc(b)}" ${b === curBr ? 'selected' : ''}>${esc(b)}</option>`).join('')}
          </select>
        </label>
        <label style="font-size:12px;font-weight:800;">Daily Sign-Off Summary / Team Feedback
          <input id="smyk999AudSummary" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. All classes timely, due calls completed, labs & glow-sign OK..." />
        </label>
      </div>

      ${(tpl.sections || []).map(sec => {
        const items = (sec.items || []).filter(it => mode === 'FULL_55' || it.essentialQuickSignOff);
        return `
          <div style="margin-bottom:12px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
            <div style="background:#f8fafc;padding:8px 12px;font-size:13px;font-weight:900;color:#1e3a8a;border-bottom:1px solid #e2e8f0;">
              ${esc(sec.title)} <span style="font-size:11px;color:#64748b;font-weight:700;">(${items.length} checks)</span>
            </div>
            <div style="padding:8px 12px;display:grid;gap:6px;">
              ${items.map(it => `
                <div style="display:grid;grid-template-columns:2.2fr 1fr 1fr 1.4fr;gap:7px;align-items:center;font-size:12px;padding:4px 0;border-bottom:1px dashed #f1f5f9;">
                  <div><strong>${esc(it.sno)}.</strong> ${esc(it.question)}</div>
                  <select class="filter700-select smyk999-aud-st" data-item-id="${esc(it.id)}" style="padding:4px 7px;font-size:11.5px;">
                    <option value="OK" selected>✅ OK / Smooth</option>
                    <option value="NEEDS_ATTENTION">⚠️ Needs Attention</option>
                    <option value="CRITICAL">🚨 Critical Fix</option>
                    <option value="NA">— N/A</option>
                  </select>
                  <input class="filter700-input smyk999-aud-who" data-item-id="${esc(it.id)}" style="padding:4px 7px;font-size:11.5px;" placeholder="Task Assign To" />
                  <input class="filter700-input smyk999-aud-rem" data-item-id="${esc(it.id)}" style="padding:4px 7px;font-size:11.5px;" placeholder="Remark / Detailed Comment" />
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}

      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;flex-wrap:wrap;gap:10px;">
        <div style="font-size:11.8px;color:#475569;">Flagged items automatically compute Branch Health % and assign follow-up tasks.</div>
        <button type="button" class="btn700 btn700-emerald" style="padding:9px 18px;font-size:13px;" onclick="window.submitDailyBranchAuditChecklistV999('${esc(mode)}')">✅ Submit Today's Sign-Off Audit</button>
      </div>
    `;
  };

  window.submitDailyBranchAuditChecklistV999 = async function (mode) {
    const auth = getAuthV999();
    const responses = {};
    document.querySelectorAll('.smyk999-aud-st').forEach(el => {
      const id = el.getAttribute('data-item-id');
      responses[id] = { status: el.value, assignTo: '', remark: '' };
    });
    document.querySelectorAll('.smyk999-aud-who').forEach(el => {
      const id = el.getAttribute('data-item-id');
      if (responses[id]) responses[id].assignTo = el.value.trim();
    });
    document.querySelectorAll('.smyk999-aud-rem').forEach(el => {
      const id = el.getAttribute('data-item-id');
      if (responses[id]) responses[id].remark = el.value.trim();
    });
    const branch = ((document.getElementById('smyk999AudBranch') || {}).value) || '';
    const signOffSummary = ((document.getElementById('smyk999AudSummary') || {}).value || '').trim();
    const r = await fetch('/api/v999/branch-audit-checklist/submit', {
      method: 'POST',
      headers: auth.headers,
      body: JSON.stringify({ email: auth.em, branch, mode, signOffSummary, responses })
    }).then(x => x.json()).catch(e => ({ ok: false, error: e.message }));
    if (!r || !r.ok) return toast999('⚠️ ' + ((r && r.error) || 'Could not submit Daily Sign-Off Audit'));
    const m = document.getElementById('smyk999AuditChecklistModal');
    if (m) m.remove();
    toast999(`✅ Daily Branch Sign-Off Submitted! Branch Health Score: ${r.submission.healthScorePct}%`);
  };

  function enhanceActiveDomV999() {
    if (typeof document !== 'undefined' && document.hidden) return;
    const S = window.STATE || {};
    const activeTab = String(S.activeTab || '').toUpperCase();

    if ((activeTab === 'STUDENTS' || activeTab === 'MY_ACTIONS' || activeTab === 'OPERATIONS') && !document.getElementById('smyk999DailySignOffBtn')) {
      const tray = document.querySelector('#smyk700AppleOsStage .smyk700-subtab-tray');
      if (tray) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'smyk999DailySignOffBtn';
        btn.className = 'smyk700-subtab-btn';
        btn.style.cssText = 'border:1.5px solid #10b981;background:#ecfdf5;color:#065f46;font-weight:900;';
        btn.onclick = () => window.openDailyBranchAuditChecklistModalV999('QUICK_15');
        btn.innerHTML = '<span>📋 Daily Sign-Off Audit</span><span class="smyk700-subtab-cnt">56 Pts</span>';
        tray.appendChild(btn);
      }
    }

    const activeFormId = String((S.v751 && S.v751.activeFormId) || '').toUpperCase();
    if (activeFormId === 'CERTIFICATE_CCF' && !document.getElementById('smyk999FreeFirstCertBanner')) {
      const anchor = document.getElementById('smyk751StudentPrefillBanner');
      if (anchor) {
        const b = document.createElement('div');
        b.id = 'smyk999FreeFirstCertBanner';
        b.style.cssText = 'margin:8px 0 12px;padding:10px 14px;border-radius:12px;background:#ecfdf5;border:1.5px solid #10b981;color:#065f46;font-size:12.3px;font-weight:800;';
        b.innerHTML = '🏅 <strong>Official Fee Rule (CMD Policy A1):</strong> 1st-Time Certificate Application &amp; 1st Correction are <strong>₹0 FREE</strong> — Do <u>NOT</u> charge ₹250 on 1st-time apply! (₹250 applies only from 3rd attempt onwards, max 5).';
        anchor.insertAdjacentElement('afterend', b);
      }
    }
  }

  window.addEventListener('samyak:stage-rendered', () => setTimeout(enhanceActiveDomV999, 60));
  setTimeout(enhanceActiveDomV999, 300);
  setInterval(enhanceActiveDomV999, 6000);
})();
