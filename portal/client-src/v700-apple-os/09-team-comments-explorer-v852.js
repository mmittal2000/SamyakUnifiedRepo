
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
      return (st.email || (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.email) || (window.localStorage.getItem('smyk733_real_auth_email') || window.localStorage.getItem('smyk_user_email') || window.localStorage.getItem('samyak_user_email') || window.localStorage.getItem('smyk700_user_email')) || '');
    } catch (_e) {
      return '';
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
