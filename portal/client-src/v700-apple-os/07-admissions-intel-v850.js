
/* ============================================================================
 * SAMYAK ONE PORTAL — v8.5.0 RESTORED ADMISSIONS-2026 MASTER INTEL WORKSPACE
 *   - 4 Live Stream Tabs: Samyak, Distance, English, RS-CIT
 *   - 3-Pillar Attribution Champions: Added By, Calling By, Main Counselor
 *   - 4-Desk Cols BL:CK Coverage + Top Courses + Frozen Saturday Sync Rules
 * ============================================================================ */
(function () {
  'use strict';
  function escAi(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inrAi(n) {
    const num = Math.round(Number(n || 0));
    return '₹' + num.toLocaleString('en-IN');
  }
  window.__smyk850AdmIntelPeriod = 'currentMonth';
  window.__smyk850AdmIntelBranch = 'BRAND_OWNED_27';

  window.renderAdmissions2026IntelWorkspaceV835 = async function (body, viewer) {
    if (!body) return;
    const period = window.__smyk850AdmIntelPeriod || 'currentMonth';
    const brScope = window.__smyk850AdmIntelBranch || ((viewer && viewer.canViewAllBranches) ? 'BRAND_OWNED_27' : 'SCOPED');
    body.innerHTML = '<div class="card700" style="padding:18px;font-weight:800;color:#0f172a;">🧠 Loading live Admissions-2026 Master Intelligence (Samyak · Distance · English · RS-CIT)...</div>';
    try {
      const em = encodeURIComponent((viewer && viewer.email) || (window.localStorage.getItem('smyk733_real_auth_email') || window.localStorage.getItem('smyk_user_email') || window.localStorage.getItem('samyak_user_email') || window.localStorage.getItem('smyk700_user_email')) || 'mmittal2000@gmail.com');
      const r = await fetch(`/api/v83/admissions-intel?email=${em}&period=${encodeURIComponent(period)}&branch=${encodeURIComponent(brScope)}`, { credentials: 'same-origin' });
      const d = await r.json();
      if (!d || !d.ok) throw new Error((d && d.error) || 'Failed to load Admissions-2026 Intel');
      const k = d.kpis || {};
      const streams = d.fourStreams || [];
      const champs = d.threePillarChampions || {};
      const desks = d.fourDesksCoverage || {};
      const rules = d.saturdayPropagationRules || [];
      const topCourses = (d.topCourses || []).slice(0, 10);
      const liveCns = (champs.liveActivePortfolioCounselors || []).slice(0, 10);
      const addedRank = (champs.addedBy || []).slice(0, 8);
      const callRank = (champs.callingBy || []).slice(0, 8);

      body.innerHTML = `
        <div class="card700" style="border-top:4px solid #059669;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
            <div>
              <span class="sev710-pill sev710-ok">🧠 LIVE UNIFIED STUDENT ENROLLMENT OVERVIEW</span>
              <h3 style="margin:6px 0 3px;font-size:19px;font-weight:900;color:#0f172a;">Student Enrollment Overview &amp; Program Streams</h3>
              <div style="font-size:12px;color:#475569;">Unified Student Enrollments, Fee Attribution &amp; Department Working Desks</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              ${[['today','Today'],['thisWeek','This Week'],['currentMonth','This Month'],['lastMonth','Last Month']].map(([pk, pl]) => `
                <button type="button" class="btn700 ${period === pk ? 'btn700-primary' : 'btn700-soft'}" style="padding:5px 10px;font-size:11.8px;" onclick="window.__smyk850AdmIntelPeriod='${pk}';window.renderAdmissions2026IntelWorkspaceV835(document.getElementById('smyk700StudentBody'), window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer)">${pl}</button>
              `).join('')}
              ${viewer && viewer.canViewAllBranches ? `
                <select class="filter700-select" style="font-size:12px;padding:5px 9px;" onchange="window.__smyk850AdmIntelBranch=this.value;window.renderAdmissions2026IntelWorkspaceV835(document.getElementById('smyk700StudentBody'), window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer)">
                  <option value="BRAND_OWNED_27" ${brScope === 'BRAND_OWNED_27' ? 'selected' : ''}>🏢 Brand-Owned${(window.SamyakV12163 && window.SamyakV12163.brandOwnedCount && window.SamyakV12163.brandOwnedCount()) ? ' (' + window.SamyakV12163.brandOwnedCount() + ')' : ''}</option>
                  <option value="ALL" ${brScope === 'ALL' ? 'selected' : ''}>🌐 All Network</option>
                  <option value="PARTNER_148" ${brScope === 'PARTNER_148' ? 'selected' : ''}>🤝 Franchise Centers</option>
                </select>
              ` : ''}
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:12px;">
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:11px;padding:10px 12px;">
              <div style="font-size:11px;font-weight:800;color:#64748b;">ACTIVE ENROLLED STUDENTS</div>
              <div style="font-size:21px;font-weight:900;color:#0f172a;margin-top:2px;">${Number(k.activeStudentsCount || 0).toLocaleString('en-IN')}</div>
              <div style="font-size:11px;color:#059669;font-weight:700;">₹0 Due / Cert Eligible: ${Number(k.zeroDueCertEligibleCount || 0).toLocaleString('en-IN')}</div>
            </div>
            <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:11px;padding:10px 12px;">
              <div style="font-size:11px;font-weight:800;color:#166534;">NET AGREED BOOKINGS</div>
              <div style="font-size:21px;font-weight:900;color:#14532d;margin-top:2px;">${inrAi(k.totalNetAgreedRs)}</div>
              <div style="font-size:11px;color:#15803d;font-weight:700;">Across All Program Streams</div>
            </div>
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:11px;padding:10px 12px;" data-s360-cashflow="new-adm">
              <div style="font-size:11px;font-weight:800;color:#1e40af;">COLLECTED ON NEW DEC ADMISSIONS</div>
              <div style="font-size:21px;font-weight:900;color:#1e3a8a;margin-top:2px;font-variant-numeric:tabular-nums;">${inrAi(k.collectedOnNewDecAdmissionsRs != null ? k.collectedOnNewDecAdmissionsRs : k.admissionPaidRs)}</div>
              <div style="font-size:11px;color:#1d4ed8;font-weight:700;">Students enrolled in selected window</div>
            </div>
            <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:11px;padding:10px 12px;" data-s360-cashflow="total-dec">
              <div style="font-size:11px;font-weight:800;color:#065f46;">TOTAL DEC CASHFLOW (NEW + PRIOR-BATCH DUES)</div>
              <div style="font-size:21px;font-weight:900;color:#064e3b;margin-top:2px;font-variant-numeric:tabular-nums;">${inrAi(k.totalDecCashflowRs != null ? k.totalDecCashflowRs : k.totalCollectedRs)}</div>
              <div style="font-size:11px;color:#047857;font-weight:700;">Exact Home &amp; 2026 Fees Sheet Parity (₹0 Diff)</div>
            </div>
            <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:11px;padding:10px 12px;">
              <div style="font-size:11px;font-weight:800;color:#92400e;">OPEN INSTALLMENT DUES</div>
              <div style="font-size:21px;font-weight:900;color:#b45309;margin-top:2px;">${inrAi(k.totalPendingDueRs)}</div>
              <div style="font-size:11px;color:#b45309;font-weight:700;">Unassigned Trainer: ${Number(k.unassignedFacultyCount || 0)}</div>
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:12px;">
          ${streams.map(st => `
            <div class="card700" style="padding:12px 14px;border-left:4px solid #0284c7;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:14.5px;color:#0f172a;">🎓 Stream: ${escAi(st.tab === 'Samyak' ? 'IT, Coding & Accounts' : (st.tab === 'Distance' ? 'University & Distance' : (st.tab === 'English' ? 'Spoken English & PD' : (st.tab === 'RS-CIT' ? 'Govt. Digital Literacy' : st.tab))))}</strong>
                <span class="sev710-pill sev710-info">${Number(st.activeStudents || 0).toLocaleString('en-IN')} Students</span>
              </div>
              <div style="margin-top:8px;font-size:12px;color:#334155;display:flex;flex-direction:column;gap:3px;">
                <div>Booked: <strong>${inrAi(st.netAgreedRs)}</strong></div>
                <div>Collected: <strong style="color:#059669;">${inrAi(st.collectedRs)}</strong></div>
                <div>Open Due: <strong style="color:#d97706;">${inrAi(st.pendingDueRs)}</strong> · ₹0 Due: <strong>${st.zeroDueCount || 0}</strong></div>
              </div>
            </div>
          `).join('')}
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:12px;">
          <div class="card700" style="padding:12px 14px;">
            <strong style="font-size:14px;color:#0f172a;">🏆 Top Counselors (Active Student Portfolio)</strong>
            <div class="tbl700-wrap" style="margin-top:8px;">
              <table class="tbl700">
                <thead><tr><th>Counselor</th><th>Students</th><th>Collected</th><th>Due</th></tr></thead>
                <tbody>
                  ${liveCns.map(c => `
                    <tr>
                      <td><strong>${escAi(c.name)}</strong><div style="font-size:10.5px;color:#64748b;">${escAi(c.branch)}</div></td>
                      <td>${c.activeStudents}</td>
                      <td style="color:#059669;font-weight:800;">${inrAi(c.collectedRs)}</td>
                      <td style="color:#d97706;font-weight:700;">${inrAi(c.dueRs)}</td>
                    </tr>
                  `).join('') || '<tr><td colspan="4">No records in current filter.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card700" style="padding:12px 14px;">
            <strong style="font-size:14px;color:#0f172a;">📚 Top Courses Across Program Streams</strong>
            <div class="tbl700-wrap" style="margin-top:8px;">
              <table class="tbl700">
                <thead><tr><th>Course &amp; Stream</th><th>Students</th><th>Net Booked</th><th>Collected</th></tr></thead>
                <tbody>
                  ${topCourses.map(cr => `
                    <tr>
                      <td><strong>${escAi(cr.course)}</strong> <span class="sev710-pill sev710-ok" style="font-size:10px;">${escAi(cr.streamTab)}</span></td>
                      <td>${cr.students}</td>
                      <td style="font-weight:800;">${inrAi(cr.netBookedRs)}</td>
                      <td style="color:#059669;font-weight:800;">${inrAi(cr.collectedRs)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:12px;">
          <div class="card700" style="padding:12px 14px;">
            <strong style="font-size:14px;color:#0f172a;">🎯 3-Pillar Attribution Champions (Added By Col AB &amp; Calling By Col AA)</strong>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px;font-size:12px;">
              <div>
                <div style="font-weight:800;color:#0369a1;margin-bottom:4px;">➕ Added By Leaders</div>
                ${addedRank.map((r, idx) => `<div style="padding:4px 0;border-bottom:1px solid #f1f5f9;">${idx + 1}. <strong>${escAi(r.name || r.staff || r.label || '')}</strong> · ${inrAi(r.revenueRs || r.collectedRs || r.amountRs || 0)}</div>`).join('') || '<div style="color:#64748b;">Synced from Col AB</div>'}
              </div>
              <div>
                <div style="font-weight:800;color:#7c3aed;margin-bottom:4px;">📞 Calling By Leaders</div>
                ${callRank.map((r, idx) => `<div style="padding:4px 0;border-bottom:1px solid #f1f5f9;">${idx + 1}. <strong>${escAi(r.name || r.staff || r.label || '')}</strong> · ${inrAi(r.revenueRs || r.collectedRs || r.amountRs || 0)}</div>`).join('') || '<div style="color:#64748b;">Synced from Col AA</div>'}
              </div>
            </div>
          </div>

          <div class="card700" style="padding:12px 14px;">
            <strong style="font-size:14px;color:#0f172a;">🛡️ 4-Desk Working Columns (Cols BL:CK) &amp; Frozen Saturday Sync Rules</strong>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:7px;margin-top:8px;font-size:11.8px;">
              <div style="background:#f8fafc;padding:7px 9px;border-radius:8px;">👩‍💼 Counselor (BL:BV): <strong>${desks.counselorDeskColsBL_BV || 0}</strong></div>
              <div style="background:#f8fafc;padding:7px 9px;border-radius:8px;">📞 Due Team Updates: <strong>${desks.dueDeskColsBW_BY_CJ_CK || 0}</strong></div>
              <div style="background:#f8fafc;padding:7px 9px;border-radius:8px;">⭐ Feedback (BZ:CD): <strong>${desks.feedbackDeskColsBZ_CD || 0}</strong></div>
              <div style="background:#f8fafc;padding:7px 9px;border-radius:8px;">🔍 Audit Verifications: <strong>${desks.auditDeskColsCE_CI || 0}</strong></div>
            </div>
            <div style="margin-top:9px;display:flex;flex-direction:column;gap:5px;font-size:11.4px;color:#334155;">
              ${rules.map(rl => `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:6px 9px;"><strong>${escAi(rl.flow)}</strong> → <code>${escAi(rl.target)}</code>: ${escAi(rl.guarantee)}</div>`).join('')}
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      body.innerHTML = `<div class="card700" style="border-left:4px solid #dc2626;padding:14px;color:#991b1b;">⚠️ Could not load Admissions-2026 Intel: ${escAi(err.message)}</div>`;
    }
  };
})();
