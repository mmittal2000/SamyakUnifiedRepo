/* Samyak One Portal v12.1.29 — Lazy-Loaded Exam-Fee Royalty Deduction (Partner Support!R9),
 * HR Letters Quick Launcher & Enhanced Pagination Controls (0 KB critical bundle cost)
 */
(function initSamyakV12129LazyModule() {
  if (typeof window === 'undefined' || window.__SMYK_V12129_LAZY_LOADED__) return;
  window.__SMYK_V12129_LAZY_LOADED__ = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inr(n) { return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN'); }
  function getViewer() {
    var st = window.STATE || {};
    var v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || {};
    var em = String(v.email || st.userEmail || st.email || window.__SMYK_AUTH_EMAIL || localStorage.getItem('smyk733_real_auth_email') || localStorage.getItem('smyk_user_email') || '').trim().toLowerCase();
    var realEm = String(v.realEmail || st.realUserEmail || st.realEmail || em).trim().toLowerCase();
    return Object.assign({ email: em, realEmail: realEm }, v);
  }
  async function apiV12129(url, opts) {
    var v = getViewer();
    var sep = url.indexOf('?') >= 0 ? '&' : '?';
    var full = url + sep + 'email=' + encodeURIComponent(v.email) + '&realEmail=' + encodeURIComponent(v.realEmail);
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (_e) {} }, 10000) : null;
    try {
      var r = await fetch(full, Object.assign({ cache: 'no-store' }, opts || {}, {
        headers: Object.assign({ 'x-samyak-user': v.email, 'x-samyak-real-user': v.realEmail }, (opts && opts.headers) || {}),
        signal: ctrl ? ctrl.signal : undefined
      }));
      return await r.json().catch(function () { return { ok: false, status: r.status }; });
    } catch (e) {
      return { ok: false, timedOut: true, error: e && e.message ? e.message : 'Request timed out' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Partner Support R9: Third-Party & Govt Exam Fee Auto-Deduction from Partner Branch Royalty
  window.renderPartnerExamRoyaltyDeductionsV12129 = async function (hostElOrId) {
    var host = typeof hostElOrId === 'string' ? document.getElementById(hostElOrId) : hostElOrId;
    if (!host) return;
    var toast = '';
    async function paint() {
      var d = await apiV12129('/api/v12129/partners/exam-fee-royalty-deductions?month=2026-12');
      if (!d || !d.ok) {
        host.innerHTML = '<div style="padding:10px;color:#991b1b;font-weight:700;">' + esc((d && d.error) || 'Unable to load Exam-Fee Royalty Deductions.') + '</div>';
        return;
      }
      host.innerHTML =
        '<div style="border:1.5px solid #0284c7;border-radius:12px;padding:12px;background:#f0f9ff;" data-r9-exam-royalty="1">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
            '<div><div style="font-weight:900;font-size:14px;color:#0c4a6e;">🧾 Third-Party &amp; Govt Exam Fee → Auto Royalty Deduction (Partner Support!R9)</div>' +
            '<div style="font-size:11.5px;color:#334155;">Exam fees submitted via portal forms are automatically deducted from that respective partner branch\'s monthly royalty.</div></div>' +
            '<span style="padding:4px 10px;border-radius:999px;background:#0284c7;color:#fff;font-size:11.5px;font-weight:800;">Total Deducted: ' + inr(d.totalExamDeductedRs) + '</span>' +
          '</div>' +
          (toast ? '<div style="margin-bottom:8px;padding:6px 10px;border-radius:8px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:12px;font-weight:800;color:#065f46;">' + esc(toast) + '</div>' : '') +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin-bottom:8px;">' +
            '<input id="smykR9Branch" class="smyk12128-in" placeholder="Partner Branch *" value="GJ - Vadodara - Manjalpur">' +
            '<input id="smykR9Eid" class="smyk12128-in" placeholder="Enrolment ID (e.g. 2612-22104)">' +
            '<input id="smykR9Prov" class="smyk12128-in" placeholder="Exam Body *" value="RKCL / RS-CIT Govt Exam">' +
            '<select id="smykR9Type" class="smyk12128-in"><option value="GOVERNMENT">Government Exam</option><option value="THIRD_PARTY">Third-Party Global Exam</option></select>' +
            '<input id="smykR9Fee" type="number" class="smyk12128-in" placeholder="Exam Fee (₹) *" value="2650">' +
            '<button type="button" id="smykR9SaveBtn" class="smyk12128-btn primary">➕ Deduct from Royalty</button>' +
          '</div>' +
          '<div style="overflow:auto;max-height:220px;"><table class="smyk12128-tbl" style="background:#fff;border-radius:8px;"><thead><tr><th>Ref / Month</th><th>Partner Branch</th><th>Exam Body &amp; Type</th><th>Exam Fee Deducted</th><th>Net Royalty After Deduction</th><th>Status</th></tr></thead><tbody>' +
          (d.items || []).map(function (r) {
            return '<tr><td><strong>' + esc(r.deductionId) + '</strong><div style="font-size:11px;color:#64748b;">' + esc(r.enrolmentId || r.monthYm) + '</div></td><td><strong>' + esc(r.partnerBranch) + '</strong></td><td>' + esc(r.examProvider) + '<div style="font-size:11px;color:#64748b;">' + esc(r.examType) + '</div></td><td style="font-weight:900;color:#dc2626;">-' + inr(r.examFeeRs) + '</td><td style="font-weight:900;color:#059669;">' + inr(r.netRoyaltyAfterDeductionRs) + '</td><td><span class="smyk12128-pill ok">Auto-Deducted</span></td></tr>';
          }).join('') + '</tbody></table></div>' +
        '</div>';
      var btn = host.querySelector('#smykR9SaveBtn');
      if (btn) btn.onclick = async function () {
        var r = await apiV12129('/api/v12129/partners/exam-fee-royalty-deductions', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            partnerBranch: (host.querySelector('#smykR9Branch') || {}).value,
            enrolmentId: (host.querySelector('#smykR9Eid') || {}).value,
            examProvider: (host.querySelector('#smykR9Prov') || {}).value,
            examType: (host.querySelector('#smykR9Type') || {}).value,
            examFeeRs: Number((host.querySelector('#smykR9Fee') || {}).value || 0)
          })
        });
        toast = r.ok ? '✅ Deducted ' + inr(r.deduction.examFeeRs) + ' from ' + r.deduction.partnerBranch + ' royalty (' + r.deduction.deductionId + ')!' : (r.error || 'Error');
        paint();
      };
    }
    await paint();
  };
})();
