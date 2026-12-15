
(function(){

  // v8.3.3 Universal Chronological Student Timeline (Across Students, Student 360 & All 4 Dept Desks)
  window.openUnifiedStudentTimelineV833 = async function (enrolmentId, optHostId) {
    const eid = String(enrolmentId || '').trim();
    if (!eid) return;
    let host = optHostId ? document.getElementById(optHostId) : null;
    if (!host) {
      host = document.getElementById('smyk833TimelineBannerHost');
      if (!host) {
        host = document.createElement('div');
        host.id = 'smyk833TimelineBannerHost';
        const stage = document.getElementById('smyk700StudentBody') || document.getElementById('smyk700AppleOsStage') || document.body;
        stage.prepend(host);
      }
    }
    host.innerHTML = `<div class="card700" style="border-left:4px solid #0071e3;margin-bottom:12px;padding:10px 14px;font-size:12.5px;">🕒 Loading full chronological timeline for <strong>${eid}</strong>...</div>`;
    try {
      const em = encodeURIComponent(((window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer && window.STATE.bootstrap.viewer.email) || (window.localStorage.getItem('smyk733_real_auth_email') || window.localStorage.getItem('smyk_user_email') || window.localStorage.getItem('samyak_user_email') || window.localStorage.getItem('smyk700_user_email')) || 'mmittal2000@gmail.com'));
      const r = await fetch(`/api/v83/student-timeline/${encodeURIComponent(eid)}?email=${em}`, { credentials: 'same-origin' });
      const d = await r.json();
      if (!d || !d.ok) throw new Error((d && d.error) || 'Timeline unavailable');
      const items = d.timeline || [];
      host.innerHTML = `
        <div class="card700" style="border-top:4px solid #0284c7;margin-bottom:12px;padding:12px 16px;background:#f8fbff;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div>
              <span class="sev710-pill sev710-info">🕒 UNIFIED CHRONOLOGICAL TIMELINE (${items.length} EVENTS)</span>
              <strong style="margin-left:8px;font-size:14.5px;">${d.studentName} (<code>${d.enrolmentId}</code>)</strong>
            </div>
            <button type="button" class="btn700 btn700-soft" style="padding:4px 10px;font-size:11.5px;" onclick="this.closest('.card700').remove()">✕ Close Timeline</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:7px;max-height:280px;overflow-y:auto;padding-right:4px;">
            ${items.map(ev => `
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;background:#ffffff;border:1px solid #e2e8f0;border-left:3.5px solid #0071e3;border-radius:9px;padding:8px 11px;font-size:12px;">
                <div>
                  <span style="font-weight:900;color:#0369a1;">[${String(ev.dept || 'LOG').replace(/</g,'&lt;')}]</span>
                  <strong style="margin-left:5px;color:#0f172a;">${String(ev.title || '').replace(/</g,'&lt;')}</strong>
                  <div style="color:#475569;margin-top:2px;">${String(ev.detail || '').replace(/</g,'&lt;')}</div>
                </div>
                <div style="text-align:right;white-space:nowrap;font-size:11px;color:#64748b;">
                  <div style="font-weight:800;color:#334155;">${String(ev.tsIst || '').replace(/</g,'&lt;')}</div>
                  <div>By: ${String(ev.actor || 'Desk').replace(/</g,'&lt;')}</div>
                </div>
              </div>
            `).join('') || '<div style="color:#64748b;font-size:12px;">No timeline entries yet.</div>'}
          </div>
        </div>
      `;
    } catch (err) {
      host.innerHTML = '';
    }
  };

})();
