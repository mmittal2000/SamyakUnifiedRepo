/* Samyak One Portal v11.0.0 + v11.0.1 — Unified HR, Leave Management,
 * SMART Goal Appraisals & Legal Letter Vault Eye-Comfort UI
 * Strict 4-Tier HR Governance: CMD | Rakesh (HR) | Meghna & Shankar (Read-Only) | Staff (Self-Only) | Partner (Excluded 403)
 */
(function initSamyakV1100UnifiedHrUi() {
  if (typeof window === 'undefined' || window.__SMYK_V1100_HR_UI_MOUNTED__) return;
  window.__SMYK_V1100_HR_UI_MOUNTED__ = true;

  var state = {
    open: false,
    tab: 'leaves', // 'leaves' | 'goals' | 'vault' | 'policies'
    actor: { email: '', tier: '', canReadTeamHr: false, canWriteOperationalHr: false, canEditLockedTemplates: false },
    leavesData: null,
    appraisals: [],
    templates: [],
    documents: [],
    holidays: [],
    publishedPolicies: [],
    toast: ''
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getActorHeaders() {
    var u = (window.STATE && window.STATE.user) || window.__samyakCurrentUser || {};
    var h = { 'Content-Type': 'application/json' };
    if (u.email) h['x-samyak-user'] = String(u.email);
    if (u.role || u.portalRole) h['x-samyak-role'] = String(u.role || u.portalRole);
    return h;
  }

  function isPartnerUi() {
    var u = (window.STATE && window.STATE.user) || window.__samyakCurrentUser || {};
    var role = String(u.role || u.portalRole || '').toUpperCase();
    return role === 'PARTNER' || role === 'FRANCHISE_PARTNER' || String(u.email || '').toLowerCase() === 'shital.shailendraw@gmail.com';
  }

  function injectStyles() {
    if (document.getElementById('smyk1100HrStyles')) return;
    var css =
      '#smyk1100HrBackdrop { position:fixed; inset:0; z-index:9630; display:none; align-items:center; justify-content:center; background:rgba(15,23,42,0.44); backdrop-filter:blur(4px); padding:16px; font-family:"Plus Jakarta Sans","Inter",system-ui,sans-serif; }\n' +
      '#smyk1100HrBackdrop.is-open { display:flex; }\n' +
      '#smyk1100HrShell { width:min(1180px,100%); height:min(90dvh,860px); display:flex; flex-direction:column; background:#F4F2EE; color:#18181B; border:1px solid #E2DFD9; border-radius:18px; overflow:hidden; box-shadow:0 28px 64px rgba(15,23,42,0.25); }\n' +
      'html[data-theme="dark"] #smyk1100HrShell { background:#16171B; color:#F4F4F5; border-color:#2E313D; }\n' +
      '.smyk1100-hdr { display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; padding:14px 18px; background:#FCFBF9; border-bottom:1px solid #E2DFD9; }\n' +
      'html[data-theme="dark"] .smyk1100-hdr { background:#1F2128; border-bottom-color:#2E313D; }\n' +
      '.smyk1100-tabs { display:flex; gap:6px; padding:10px 18px; background:#FCFBF9; border-bottom:1px solid #E2DFD9; flex-wrap:wrap; }\n' +
      'html[data-theme="dark"] .smyk1100-tabs { background:#1F2128; border-bottom-color:#2E313D; }\n' +
      '.smyk1100-tab { border:1px solid #E2DFD9; background:#F4F2EE; color:#3F3F46; border-radius:999px; padding:7px 14px; font-size:12.5px; font-weight:700; cursor:pointer; }\n' +
      '.smyk1100-tab.active { background:#6D5DFB; color:#FFF; border-color:#6D5DFB; }\n' +
      'html[data-theme="dark"] .smyk1100-tab { background:#272A34; color:#D4D4D8; border-color:#3F4354; }\n' +
      '.smyk1100-body { flex:1; overflow-y:auto; padding:16px 18px; display:flex; flex-direction:column; gap:14px; }\n' +
      '.smyk1100-card { background:#FCFBF9; border:1px solid #E2DFD9; border-radius:16px; padding:14px 16px; }\n' +
      'html[data-theme="dark"] .smyk1100-card { background:#1F2128; border-color:#2E313D; }\n' +
      '.smyk1100-btn { border:1px solid #D4D0C8; background:#FCFBF9; color:#18181B; border-radius:10px; padding:7px 12px; font-size:12px; font-weight:700; cursor:pointer; min-height:36px; }\n' +
      '.smyk1100-btn.primary { background:#6D5DFB; border-color:#6D5DFB; color:#FFF; }\n' +
      '.smyk1100-btn.mint { background:#10B981; border-color:#10B981; color:#FFF; }\n' +
      'html[data-theme="dark"] .smyk1100-btn { background:#272A34; color:#F4F4F5; border-color:#3F4354; }\n' +
      '.smyk1100-badge { display:inline-flex; align-items:center; gap:4px; padding:3px 9px; border-radius:999px; font-size:11px; font-weight:800; }\n' +
      '.smyk1100-badge.lock { background:rgba(224,86,156,0.16); color:#BE185D; }\n' +
      '.smyk1100-badge.ok { background:rgba(16,185,129,0.14); color:#047857; }\n' +
      '.smyk1100-badge.warn { background:rgba(245,158,11,0.18); color:#B45309; }\n' +
      '@media (max-width:768px) { #smyk1100HrBackdrop { padding:0; } #smyk1100HrShell { height:100dvh; border-radius:0; } }\n';
    var st = document.createElement('style');
    st.id = 'smyk1100HrStyles';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  async function refreshActiveTab() {
    var hdr = getActorHeaders();
    try {
      if (state.tab === 'leaves') {
        var r = await window.fetch('/api/v1100/hr/leaves/summary', { headers: hdr, cache: 'no-store' });
        var j = await r.json();
        if (r.ok && j.ok) { state.leavesData = j; state.actor = j.actor || state.actor; }
        else state.toast = (j && j.error) || 'Access denied';
      } else if (state.tab === 'goals') {
        var rg = await window.fetch('/api/v1100/hr/appraisals', { headers: hdr, cache: 'no-store' });
        var jg = await rg.json();
        if (rg.ok && jg.ok) state.appraisals = jg.appraisals || [];
      } else if (state.tab === 'vault') {
        var rd = await window.fetch('/api/v1100/hr/documents', { headers: hdr, cache: 'no-store' });
        var jd = await rd.json();
        if (rd.ok && jd.ok) state.documents = jd.documents || [];
        var rt = await window.fetch('/api/v1100/hr/templates', { headers: hdr, cache: 'no-store' });
        if (rt.ok) { var jt = await rt.json(); state.templates = jt.templates || []; state.actor = Object.assign(state.actor, jt.actor || {}); }
      } else if (state.tab === 'policies') {
        var rp = await window.fetch('/api/v1100/hr/policies-and-holidays', { headers: hdr, cache: 'no-store' });
        var jp = await rp.json();
        if (rp.ok && jp.ok) { state.holidays = jp.holidays || []; state.publishedPolicies = jp.publishedPolicies || []; }
      }
    } catch (_e) {}
    render();
  }

  function render() {
    var bd = document.getElementById('smyk1100HrBackdrop');
    if (!bd) return;
    bd.classList.toggle('is-open', state.open);
    if (!state.open) return;

    var tabs = bd.querySelectorAll('.smyk1100-tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('active', tabs[i].getAttribute('data-htab') === state.tab);
    }
    var toast = document.getElementById('smyk1100Toast');
    if (toast) { toast.style.display = state.toast ? 'block' : 'none'; toast.textContent = state.toast; }

    var body = document.getElementById('smyk1100Body');
    if (!body) return;

    if (state.tab === 'leaves') {
      var bal = (state.leavesData && state.leavesData.myBalance) || {};
      var reqs = (state.leavesData && state.leavesData.requests) || [];
      body.innerHTML =
        '<div class="smyk1100-card">' +
          '<div style="font-weight:800;margin-bottom:8px;">🌿 My Leave Balances (' + esc(bal.staff_code || 'SMYK*') + ')</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;font-variant-numeric:tabular-nums;">' +
            '<span class="smyk1100-badge ok">CL: ' + esc(bal.cl_balance != null ? bal.cl_balance : 12) + '</span>' +
            '<span class="smyk1100-badge ok">SL: ' + esc(bal.sl_balance != null ? bal.sl_balance : 8) + '</span>' +
            '<span class="smyk1100-badge ok">EL: ' + esc(bal.el_balance != null ? bal.el_balance : 15) + '</span>' +
            '<span class="smyk1100-badge ok">Comp-Off: ' + esc(bal.comp_off_balance != null ? bal.comp_off_balance : 0) + '</span>' +
            '<span class="smyk1100-badge warn">LOP Taken: ' + esc(bal.lop_days_taken != null ? bal.lop_days_taken : 0) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="smyk1100-card">' +
          '<div style="font-weight:800;margin-bottom:8px;">📋 Leave Requests (Paid Leaves Auto-Credit v10.9.5 Payroll; LOP Auto-Deducts)</div>' +
          (reqs.length ? reqs.map(function (r) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #ECE9E2;flex-wrap:wrap;">' +
              '<div><b>' + esc(r.staff_name) + ' (' + esc(r.staff_code) + ')</b> · ' + esc(r.leave_type) + ' · ' + esc(r.start_date) + ' → ' + esc(r.end_date) + ' (' + esc(r.days_count) + 'd)' +
              (r.branch_clash_warning ? ' <span class="smyk1100-badge warn">⚠️ Same-Branch Clash</span>' : '') +
              '<div style="font-size:12px;opacity:0.75;">' + esc(r.reason) + ' · Status: <b>' + esc(r.status) + '</b></div></div>' +
              (state.actor.canWriteOperationalHr && r.status === 'PENDING'
                ? '<div style="display:flex;gap:6px;"><button type="button" class="smyk1100-btn mint" data-approve-lv="' + esc(r.request_id) + '">Approve</button><button type="button" class="smyk1100-btn" data-reject-lv="' + esc(r.request_id) + '">Reject</button></div>'
                : '') +
            '</div>';
          }).join('') : '<div style="opacity:0.7;">No leave requests logged yet.</div>') +
        '</div>';
      return;
    }

    if (state.tab === 'goals') {
      body.innerHTML =
        '<div class="smyk1100-card">' +
          '<div style="font-weight:800;margin-bottom:6px;">🎯 SMART Goal Appraisals (Look Back → Promise 100% Weight → Measure → 70/30 Review)</div>' +
          (state.appraisals.length ? state.appraisals.map(function (a) {
            return '<div style="padding:10px 0;border-bottom:1px solid #ECE9E2;"><b>' + esc(a.staff_name) + ' (' + esc(a.staff_code) + ')</b> · Cycle ' + esc(a.cycle_id) + ' · Stage: <span class="smyk1100-badge ok">' + esc(a.stage) + '</span> · Weighted 70/30 Score: <b>' + esc(a.final_weighted_score) + '/100</b></div>';
          }).join('') : '<div style="opacity:0.75;">No SMART Goal appraisals initialized yet for this cycle.</div>') +
        '</div>';
      return;
    }

    if (state.tab === 'vault') {
      body.innerHTML =
        (state.templates.length ? '<div class="smyk1100-card"><div style="font-weight:800;margin-bottom:8px;">⚖️ Master Legal Letter Templates (7 A4 Print-Ready Templates)</div>' +
          state.templates.map(function (t) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #ECE9E2;flex-wrap:wrap;">' +
              '<div><b>' + esc(t.title) + '</b> <span class="smyk1100-badge lock">🔒 ' + (t.is_legal_locked ? 'CMD Legal Lock' : 'Unlocked') + '</span> <span class="smyk1100-badge ok">' + esc(t.legal_review_status) + '</span></div>' +
              (state.actor.canWriteOperationalHr ? '<div style="display:flex;gap:6px;flex-wrap:wrap;"><button type="button" class="smyk1100-btn mint" data-pdf-tpl="' + esc(t.template_key) + '">📄 Generate Letterhead PDF</button><button type="button" class="smyk1100-btn primary" data-issue-tpl="' + esc(t.template_key) + '">📨 Issue to Vault</button></div>' : '') +
            '</div>';
          }).join('') + '</div>' : '') +
        '<div class="smyk1100-card"><div style="font-weight:800;margin-bottom:8px;">📂 Issued HR Documents Vault (SHA-256 Tamper-Proof · VIEWED → ACKNOWLEDGED)</div>' +
          (state.documents.length ? state.documents.map(function (d) {
            return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #ECE9E2;flex-wrap:wrap;">' +
              '<div><b>' + esc(d.title) + '</b> (' + esc(d.doc_id) + ') · ' + esc(d.staff_name) + ' · <span class="smyk1100-badge ok">' + esc(d.status) + '</span><div style="font-size:11px;font-family:monospace;opacity:0.65;">SHA-256: ' + esc(String(d.pdf_sha256_hash || '').slice(0, 24)) + '…</div></div>' +
              '<div style="display:flex;gap:6px;">' +
                '<button type="button" class="smyk1100-btn" data-print-doc="' + esc(d.doc_id) + '">🖨️ Print A4 PDF</button>' +
                (d.status !== 'ACKNOWLEDGED' ? '<button type="button" class="smyk1100-btn mint" data-ack-doc="' + esc(d.doc_id) + '">✍️ Acknowledge</button>' : '') +
              '</div>' +
            '</div>';
          }).join('') : '<div style="opacity:0.7;">No issued letters in your vault yet.</div>') +
        '</div>';
      return;
    }

    var pq = String(state.policyQuery || '').trim().toLowerCase();
    var filHol = pq ? state.holidays.filter(function (h) { return JSON.stringify(h).toLowerCase().indexOf(pq) !== -1; }) : state.holidays;
    var filPol = pq ? state.publishedPolicies.filter(function (p) { return JSON.stringify(p).toLowerCase().indexOf(pq) !== -1; }) : state.publishedPolicies;
    body.innerHTML =
      '<div class="smyk1100-card" style="padding:10px 14px;"><input id="smyk1100PolicySearch" value="' + esc(state.policyQuery || '') + '" placeholder="🔍 Search Samyak Leave Policy, Holidays, Probation, Notice Period..." style="width:100%;padding:8px 11px;border-radius:10px;border:1px solid #CBD5E1;box-sizing:border-box;font-size:13px;" oninput="window.__smyk1100FilterPolicies(this.value)" /></div>' +
      '<div class="smyk1100-card"><div style="font-weight:800;margin-bottom:8px;">📅 2026 Holiday Calendar (' + filHol.length + ')</div>' +
        filHol.map(function (h) {
          return '<div style="padding:6px 0;border-bottom:1px solid #ECE9E2;"><b>' + esc(h.holiday_date) + '</b> — ' + esc(h.title) + ' <span class="smyk1100-badge ok">' + esc(h.holiday_type) + '</span></div>';
        }).join('') +
      '</div>' +
      '<div class="smyk1100-card"><div style="font-weight:800;margin-bottom:8px;">📜 Published HR Policies (' + filPol.length + ')</div>' +
        filPol.map(function (p) {
          return '<div style="padding:8px 0;border-bottom:1px solid #ECE9E2;"><b>' + esc(p.title) + '</b> (' + esc(p.version_tag) + ')<div style="font-size:12.5px;opacity:0.8;margin-top:3px;">' + esc(p.summary) + '</div></div>';
        }).join('') +
      '</div>';
  }

  function mountShell() {
    if (document.getElementById('smyk1100HrBackdrop')) return;
    injectStyles();
    var el = document.createElement('div');
    el.id = 'smyk1100HrBackdrop';
    el.innerHTML =
      '<section id="smyk1100HrShell" aria-label="Unified HR, Leaves, SMART Goals and Legal Letter Vault">' +
        '<div class="smyk1100-hdr">' +
          '<div><div style="font-weight:800;font-size:16px;">👥 Unified HR · Leaves · SMART Goal Appraisals · Legal Letter Vault</div><div style="font-size:12px;opacity:0.75;">4-Tier HR Governance Lock (v8.2.0) · Bound to _HR_Staff_Master (SMYK*) · Synced to v10.9.5 Precision Payroll %</div></div>' +
          '<button type="button" id="smyk1100Close" class="smyk1100-btn">✕ Close</button>' +
        '</div>' +
        '<div class="smyk1100-tabs">' +
          '<button type="button" class="smyk1100-tab active" data-htab="leaves">🌿 My Leaves &amp; Approvals</button>' +
          '<button type="button" class="smyk1100-tab" data-htab="goals">🎯 SMART Goal Appraisals</button>' +
          '<button type="button" class="smyk1100-tab" data-htab="vault">⚖️ Legal Letter Vault</button>' +
          '<button type="button" class="smyk1100-tab" data-htab="policies">📅 Policies &amp; Holidays</button>' +
        '</div>' +
        '<div id="smyk1100Toast" style="display:none;padding:8px 18px;background:rgba(109,93,251,0.12);color:#6D5DFB;font-weight:700;font-size:12.5px;"></div>' +
        '<div id="smyk1100Body" class="smyk1100-body"></div>' +
      '</section>';
    document.body.appendChild(el);

    document.getElementById('smyk1100Close').addEventListener('click', function () { state.open = false; render(); });
    el.addEventListener('click', async function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn) return;
      if (btn.hasAttribute('data-htab')) { state.tab = btn.getAttribute('data-htab'); refreshActiveTab(); return; }
      if (btn.hasAttribute('data-approve-lv') || btn.hasAttribute('data-reject-lv')) {
        var rid = btn.getAttribute('data-approve-lv') || btn.getAttribute('data-reject-lv');
        var dec = btn.hasAttribute('data-approve-lv') ? 'APPROVED' : 'REJECTED';
        var r = await window.fetch('/api/v1100/hr/leaves/' + encodeURIComponent(rid) + '/decide', {
          method: 'POST', headers: getActorHeaders(), body: JSON.stringify({ decision: dec })
        });
        var j = await r.json();
        state.toast = r.ok ? ('Leave ' + dec + ' & synced with v10.9.5 Payroll.') : ((j && j.error) || 'Blocked');
        refreshActiveTab();
        return;
      }
      if (btn.hasAttribute('data-pdf-tpl')) {
        var pdfKey = btn.getAttribute('data-pdf-tpl');
        var sName = window.prompt ? window.prompt('Employee Full Name for ' + pdfKey + ':', 'Karishma Gangwal') : 'Team Member';
        if (!sName) return;
        var sDesig = window.prompt ? window.prompt('Designation:', 'Career Counselor') : 'Staff';
        var sBr = window.prompt ? window.prompt('Branch:', 'RJ - Jaipur - Mansarovar') : 'RJ - Jaipur - Mansarovar';
        var rp = await window.fetch('/api/v1100/hr/letters/generate-pdf', {
          method: 'POST', headers: getActorHeaders(),
          body: JSON.stringify({ template_key: pdfKey, fields: { STAFF_NAME: sName, DESIGNATION: sDesig || 'Staff', BRANCH_CODE: sBr || 'Jaipur' } })
        });
        if (rp.ok) {
          var blob = await rp.blob();
          var url = URL.createObjectURL(blob);
          window.open(url, '_blank');
          state.toast = 'Generated Samyak Letterhead PDF for ' + sName + ' (' + pdfKey + ')!';
        } else {
          var jp = await rp.json().catch(function () { return {}; });
          state.toast = (jp && jp.error) || 'PDF generation blocked';
        }
        render();
        return;
      }
      if (btn.hasAttribute('data-issue-tpl')) {
        var tplKey = btn.getAttribute('data-issue-tpl');
        var staffEmail = window.prompt ? window.prompt('Enter recipient staff email to issue ' + tplKey + ' (e.g. gangwalkarishma59@gmail.com):') : '';
        if (staffEmail && staffEmail.trim()) {
          var ri = await window.fetch('/api/v1100/hr/documents/issue', {
            method: 'POST', headers: getActorHeaders(), body: JSON.stringify({ template_key: tplKey, staff_email: staffEmail.trim() })
          });
          var ji = await ri.json();
          state.toast = ri.ok ? ('Issued ' + tplKey + ' (SHA-256: ' + String(ji.document.pdf_sha256_hash).slice(0, 14) + '…) to Vault!') : ((ji && ji.error) || 'Blocked');
          refreshActiveTab();
        }
        return;
      }
      if (btn.hasAttribute('data-ack-doc')) {
        var did = btn.getAttribute('data-ack-doc');
        var ra = await window.fetch('/api/v1100/hr/documents/' + encodeURIComponent(did) + '/acknowledge', {
          method: 'POST', headers: getActorHeaders(), body: JSON.stringify({})
        });
        var ja = await ra.json();
        state.toast = ra.ok ? ('Document ' + did + ' digitally ACKNOWLEDGED with IP & timestamp.') : ((ja && ja.error) || 'Blocked');
        refreshActiveTab();
        return;
      }
      if (btn.hasAttribute('data-print-doc')) {
        var pid = btn.getAttribute('data-print-doc');
        var docObj = state.documents.find(function (x) { return x.doc_id === pid; });
        if (docObj && window.open) {
          var w = window.open('', '_blank');
          if (w) { w.document.write(docObj.rendered_html); w.document.close(); w.print(); }
        }
      }
    });
  }

  function injectHrMenuLink() {
    if (isPartnerUi()) return;
    var menu = document.getElementById('smyk710MenuDrawer') || document.querySelector('.smyk710-menu-drawer, #smyk700MenuPopover');
    if (!menu || document.getElementById('smyk1100HrMenuBtn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'smyk1100HrMenuBtn';
    btn.className = 'smyk710-menu-item';
    btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border-radius:10px;border:1px solid #E2DFD9;background:#FCFBF9;color:#18181B;font-weight:700;font-size:12.5px;cursor:pointer;margin-top:6px;';
    btn.innerHTML = '<span>👥</span><span>HR → Leaves, SMART Goals &amp; Legal Vault</span>';
    btn.addEventListener('click', function () { window.openUnifiedHrSuiteV1100('leaves'); });
    menu.appendChild(btn);
  }

  window.openUnifiedHrSuiteV1100 = function openUnifiedHrSuiteV1100(tab) {
    if (isPartnerUi()) return;
    mountShell();
    state.open = true;
    state.tab = tab || 'leaves';
    state.toast = '';
    refreshActiveTab();
  };

  window.__smyk1100FilterPolicies = function (val) {
    state.policyQuery = String(val || '');
    render();
  };

  if (typeof document !== 'undefined') {
    var boot = function () {
      mountShell();
      injectHrMenuLink();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }
})();
