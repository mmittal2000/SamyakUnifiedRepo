
// ============================================================================
// v10.6.0 — CLICKABLE HISAB KITAB CUSTODIAN ENTRIES DRAWER + PROOF PREVIEW
//           & 1-CLICK APPROVE/REJECT + LAZY SECONDARY TAB PREFETCH GUARD
// ============================================================================
(function initCustodianDrawerAndSpeedPassV1060() {
  if (window.__smykV1060CustodianDrawerInit) return;
  window.__smykV1060CustodianDrawerInit = true;

  function esc1060(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function inr1060(n) {
    return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
  function getAuthEmail1060() {
    const S = window.STATE || {};
    const v = (S.bootstrap && S.bootstrap.viewer) || {};
    return String(S.email || v.email || S.realEmail || '').trim().toLowerCase();
  }

  let _drawerState = { custodian: '', rows: [], canAuditApprove: false, filter: 'ALL', q: '', balanceRs: 0, sub: {} };

  function closeDrawer() {
    const ov = document.getElementById('smyk1060CustodianDrawerOverlay');
    if (ov) ov.remove();
  }
  window.closeCustodianEntriesDrawerV1060 = closeDrawer;

  window.previewCustodianProofV1060 = function (refText, proofUrl) {
    const old = document.getElementById('smyk1060ProofModal');
    if (old) old.remove();
    const isImg = /\.(png|jpe?g|webp|gif)(\?|$)/i.test(String(proofUrl || '')) || String(proofUrl || '').startsWith('data:image/') || String(proofUrl || '').includes('/forms/proof/');
    const modal = document.createElement('div');
    modal.id = 'smyk1060ProofModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100050;background:rgba(15,23,42,.62);display:flex;align-items:center;justify-content:center;padding:18px;';
    modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
    modal.innerHTML = `
      <div style="background:#fff;border-radius:16px;max-width:680px;width:100%;max-height:88vh;overflow:auto;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h4 style="margin:0;font-size:15px;font-weight:900;color:#0f172a;">📎 Receipt / Proof Preview</h4>
          <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;" onclick="document.getElementById('smyk1060ProofModal').remove()">✕ Close</button>
        </div>
        <div style="font-size:12.5px;color:#334155;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px;margin-bottom:12px;">
          <strong>Reference / UTR / Voucher:</strong> <code>${esc1060(refText || 'Verified Hisab Kitab Entry')}</code>
        </div>
        ${proofUrl && isImg ? `<img src="${esc1060(proofUrl)}" alt="Receipt Proof" style="max-width:100%;border-radius:10px;border:1px solid #e2e8f0;display:block;margin:0 auto;" />` : ''}
        ${proofUrl && !isImg ? `<a href="${esc1060(proofUrl)}" target="_blank" rel="noopener" class="btn700 btn700-blue">🔗 Open Original Proof Document</a>` : ''}
        ${!proofUrl ? `<div style="padding:14px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;color:#1e3a8a;font-size:12.5px;">Linked to Locked Hisab Kitab voucher/sheet reference <strong>${esc1060(refText || 'HK Ledger')}</strong>.</div>` : ''}
      </div>
    `;
    document.body.appendChild(modal);
  };

  function renderDrawerRows() {
    const listEl = document.getElementById('smyk1060CustDrawerRows');
    if (!listEl) return;
    const f = _drawerState.filter;
    const q = String(_drawerState.q || '').trim().toLowerCase();
    const filtered = (_drawerState.rows || []).filter(r => {
      const st = String(r.checkedStatus || '').toUpperCase();
      if (f === 'PENDING' && st !== 'PENDING') return false;
      if (f === 'CHECKED' && st !== 'YES' && st !== 'CHECKED') return false;
      if (f === 'RECD' && !(Number(r.amountReceivedRs || 0) > 0)) return false;
      if (f === 'SETTLED' && !(Number(r.amountSpentRs || 0) > 0)) return false;
      if (q) {
        const hay = `${r.entryId || ''} ${r.dateFormatted || r.dateYmd || ''} ${r.fromToPerson || ''} ${r.forBranch || ''} ${r.purposeCategory || ''} ${r.narration || ''} ${r.utrOrSlipRef || ''} ${r.reconciledExpRef || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    listEl.innerHTML = `
      <table class="tbl700" style="width:100%;font-size:12px;">
        <thead>
          <tr>
            <th>Date / Ref</th>
            <th>From/To &amp; Narration</th>
            <th style="text-align:right;">Recd (+)</th>
            <th style="text-align:right;">Settled/Exp (−)</th>
            <th style="text-align:right;">Bal After</th>
            <th>Proof</th>
            <th>Audit</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(r => {
            const st = String(r.checkedStatus || 'YES').toUpperCase();
            const isPend = st === 'PENDING';
            const proofRef = r.utrOrSlipRef || r.reconciledExpRef || r.source || ('Sheet Row ' + (r.sheetRow || 'HK'));
            const proofUrl = r.proofUrl || r.proofDataUrl || '';
            const stBadge = isPend
              ? '<span style="padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;background:#fef3c7;color:#92400e;">PENDING</span>'
              : (st === 'VOID'
                ? '<span style="padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;background:#fee2e2;color:#b91c1c;">REJECTED</span>'
                : (st === 'SEED_HISTORIC'
                  ? '<span title="v12.1.40: static seed row, never persisted to PG; excluded from CMD Approvals" style="padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;background:#f1f5f9;color:#475569;">HISTORIC</span>'
                  : '<span style="padding:2px 7px;border-radius:999px;font-size:10.5px;font-weight:800;background:#dcfce7;color:#166534;">APPROVED</span>'));
            return `
              <tr>
                <td style="white-space:nowrap;"><strong>${esc1060(r.dateFormatted || r.dateYmd || '—')}</strong><div style="font-size:10px;color:#64748b;"><code>${esc1060(r.entryId || '')}</code></div></td>
                <td>
                  <strong>${esc1060(r.fromToPerson || r.purposeCategory || 'HK Entry')}</strong>
                  ${r.forBranch ? `<span style="margin-left:5px;font-size:10.5px;color:#1d4ed8;font-weight:700;">[${esc1060(r.forBranch)}]</span>` : ''}
                  <div style="font-size:11.5px;color:#475569;margin-top:2px;">${esc1060(r.narration || '—')}</div>
                </td>
                <td style="text-align:right;font-weight:800;color:#059669;white-space:nowrap;">${Number(r.amountReceivedRs || 0) > 0 ? '+' + inr1060(r.amountReceivedRs) : '—'}</td>
                <td style="text-align:right;font-weight:800;color:#b45309;white-space:nowrap;">${Number(r.amountSpentRs || 0) > 0 ? '-' + inr1060(r.amountSpentRs) : '—'}</td>
                <td style="text-align:right;font-weight:800;color:#0f172a;white-space:nowrap;">${inr1060(r.balanceAfterRs || 0)}</td>
                <td>
                  <button type="button" class="btn700 btn700-soft" style="padding:3px 8px;font-size:10.5px;white-space:nowrap;" onclick="window.previewCustodianProofV1060('${esc1060(proofRef)}','${esc1060(proofUrl)}')">📎 Proof</button>
                </td>
                <td style="white-space:nowrap;">
                  ${stBadge}
                  ${_drawerState.canAuditApprove && isPend ? `
                    <div style="display:flex;gap:4px;margin-top:4px;">
                      <button type="button" class="btn700 btn700-emerald" style="padding:2px 7px;font-size:10.5px;" onclick="window.auditCustodianEntryV1060('${esc1060(r.entryId)}','YES','${esc1060(_drawerState.custodian)}')">✅ Approve</button>
                      <button type="button" class="btn700 btn700-soft" style="padding:2px 7px;font-size:10.5px;color:#b91c1c;border-color:#fca5a5;" onclick="window.auditCustodianEntryV1060('${esc1060(r.entryId)}','VOID','${esc1060(_drawerState.custodian)}')">✕ Reject</button>
                    </div>
                  ` : ''}
                </td>
              </tr>
            `;
          }).join('') || '<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748b;">No matching Hisab Kitab entries for this filter.</td></tr>'}
        </tbody>
      </table>
    `;
  }

  window.setCustodianDrawerFilterV1060 = function (filterVal, qVal) {
    if (filterVal != null) _drawerState.filter = filterVal;
    if (qVal != null) _drawerState.q = qVal;
    renderDrawerRows();
  };

  window.auditCustodianEntryV1060 = async function (entryId, decision, custodianName) {
    const email = getAuthEmail1060();
    try {
      const resp = await fetch(`/api/v1047/hisab-kitab/audit-check?email=${encodeURIComponent(email)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-samyak-user-email': email },
        body: JSON.stringify({ email, entryId, decision })
      });
      const j = await resp.json();
      if (!resp.ok || !j.ok) {
        if (window.toast) window.toast('⚠️ ' + ((j && j.error) || 'Audit action failed'));
        return;
      }
      if (window.toast) window.toast(decision === 'YES' ? `✅ Approved ${entryId}` : `✕ Rejected & Reversed ${entryId}`);
      await window.openCustodianEntriesDrawerV1060(custodianName);
      if (typeof window.rerenderActiveCashSurfaceV790 === 'function') window.rerenderActiveCashSurfaceV790(true);
    } catch (err) {
      if (window.toast) window.toast('⚠️ Network error while updating entry');
    }
  };

  window.openCustodianEntriesDrawerV1060 = async function (custodianName) {
    const cleanName = String(custodianName || '').split('(')[0].trim();
    if (!cleanName) return;
    const email = getAuthEmail1060();
    closeDrawer();

    const ov = document.createElement('div');
    ov.id = 'smyk1060CustodianDrawerOverlay';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,.52);display:flex;justify-content:flex-end;';
    ov.onclick = (e) => { if (e.target === ov) closeDrawer(); };
    ov.innerHTML = `
      <div style="width:min(96vw,860px);height:100%;background:#ffffff;display:flex;flex-direction:column;box-shadow:-12px 0 40px rgba(15,23,42,.24);overflow:hidden;">
        <div style="padding:16px 20px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:10px;background:#f8fafc;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#1d4ed8;text-transform:uppercase;letter-spacing:.04em;">📒 Locked Hisab Kitab · Custodian Entries Drawer</div>
            <h3 style="margin:2px 0 0;font-size:19px;font-weight:900;color:#0f172a;">👤 ${esc1060(cleanName)}</h3>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn700 btn700-emerald" style="padding:7px 12px;font-size:12px;" onclick="if(window.openHoExpensesCustodianModalV1047){window.openHoExpensesCustodianModalV1047('${esc1060(cleanName)}');}">🧾 Log Expense / Settlement</button>
            <button type="button" class="btn700 btn700-soft" style="padding:7px 12px;font-size:12px;" onclick="window.closeCustodianEntriesDrawerV1060()">✕ Close</button>
          </div>
        </div>
        <div id="smyk1060CustDrawerBody" style="flex:1;overflow:auto;padding:16px 20px;">
          <div style="padding:28px;text-align:center;color:#64748b;font-weight:700;">⏳ Loading live Hisab Kitab entries for ${esc1060(cleanName)}...</div>
        </div>
      </div>
    `;
    document.body.appendChild(ov);

    try {
      const resp = await fetch(`/api/v1047/hisab-kitab/custodian-ledger-30d?email=${encodeURIComponent(email)}&custodian=${encodeURIComponent(cleanName)}`, {
        headers: { 'x-samyak-user-email': email }
      });
      const d = await resp.json();
      const bodyEl = document.getElementById('smyk1060CustDrawerBody');
      if (!bodyEl) return;
      if (!resp.ok || !d.ok) {
        bodyEl.innerHTML = `<div style="padding:18px;border-radius:12px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-weight:800;">🔒 ${esc1060((d && d.error) || 'Access restricted to this custodian, Accounts/Audit, Sub-Admin or CMD.')}</div>`;
        return;
      }
      const rows = Array.isArray(d.rows) ? d.rows : (Array.isArray(d.entries) ? d.entries : []);
      const bal = Number((d.custodianBalancesRs && d.custodianBalancesRs[cleanName]) || 0);
      const sub = (d.custodianSubtotals && d.custodianSubtotals[cleanName]) || { totalRecdRs: 0, totalSettledRs: 0, entryCount: rows.length, pendingAuditCount: 0 };
      _drawerState = { custodian: cleanName, rows, canAuditApprove: Boolean(d.canAuditApprove), filter: 'ALL', q: '', balanceRs: bal, sub };

      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px;">
          <div style="border:1px solid #bfdbfe;background:#eff6ff;border-radius:12px;padding:10px 12px;">
            <div style="font-size:10.5px;font-weight:900;color:#1d4ed8;">LIVE CASH IN HAND</div>
            <div style="font-size:20px;font-weight:900;color:#1e3a8a;margin-top:2px;">${inr1060(bal)}</div>
          </div>
          <div style="border:1px solid #a7f3d0;background:#ecfdf5;border-radius:12px;padding:10px 12px;">
            <div style="font-size:10.5px;font-weight:900;color:#047857;">30-DAY RECEIVED (+)</div>
            <div style="font-size:20px;font-weight:900;color:#065f46;margin-top:2px;">${inr1060(sub.totalRecdRs)}</div>
          </div>
          <div style="border:1px solid #fde68a;background:#fffbeb;border-radius:12px;padding:10px 12px;">
            <div style="font-size:10.5px;font-weight:900;color:#b45309;">30-DAY SETTLED / EXP (−)</div>
            <div style="font-size:20px;font-weight:900;color:#92400e;margin-top:2px;">${inr1060(sub.totalSettledRs)}</div>
          </div>
          <div style="border:1px solid #e2e8f0;background:#f8fafc;border-radius:12px;padding:10px 12px;">
            <div style="font-size:10.5px;font-weight:900;color:#475569;">ENTRIES / PENDING</div>
            <div style="font-size:20px;font-weight:900;color:#0f172a;margin-top:2px;">${rows.length} <span style="font-size:12px;color:#b45309;">(${sub.pendingAuditCount || 0} pending)</span></div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${[['ALL', 'All'], ['PENDING', '⏳ Pending'], ['CHECKED', '✅ Approved'], ['RECD', '+ Received'], ['SETTLED', '− Settled/Exp']].map(([k, lbl]) => `
              <button type="button" class="preset700-pill" onclick="window.setCustodianDrawerFilterV1060('${k}', null)">${lbl}</button>
            `).join('')}
          </div>
          <input type="search" placeholder="Search narration, branch, UTR..." style="padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;min-width:210px;" oninput="window.setCustodianDrawerFilterV1060(null, this.value)" />
        </div>
        <div id="smyk1060CustDrawerRows" class="tbl700-wrap"></div>
      `;
      renderDrawerRows();
    } catch (err) {
      const bodyEl = document.getElementById('smyk1060CustDrawerBody');
      if (bodyEl) bodyEl.innerHTML = `<div style="padding:18px;color:#b91c1c;font-weight:800;">⚠️ Failed to load custodian entries: ${esc1060(err && err.message || err)}</div>`;
    }
  };

  // Lazy-loading speed pass: defer heavy secondary tab warm-ups until browser idle / tab activation
  window.__smykScheduleLazySecondaryTabV1060 = function (fn) {
    if (typeof fn !== 'function') return;
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => { try { fn(); } catch (_e) {} }, { timeout: 2500 });
    } else {
      setTimeout(() => { try { fn(); } catch (_e) {} }, 450);
    }
  };
})();
