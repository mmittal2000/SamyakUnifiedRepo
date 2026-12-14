/* Samyak One Portal v10.9.8 — Admin/Manager "Rules, Automations & Policy Control Center" UI
 * Matches v11.4.5 12-Hour Eye-Comfort Light (#F4F2EE / #FCFBF9) & Warm Charcoal Dark (#16171B / #1F2128) theme.
 * Features:
 *  - Searchable, category-filterable policy cards with plain-English what_it_does, why_created, affected_scope
 *  - Live STRICT | RELAXED | OFF toggles, editable config_json thresholds & 2h / 24h / 48h auto-expiring relaxation
 *  - Mandatory change-reason validation before any save
 *  - CMD Security Lock badge & lock enforcement on is_cmd_locked=true rules for non-CMD Managers
 *  - Slide-over Audit History drawer + 1-click _Portal_Hardening_Rules_Config bidirectional sync
 */
(function initSamyakV1098RulesControlCenterUi() {
  if (typeof window === 'undefined' || window.__SMYK_V1098_RULES_UI_MOUNTED__) return;
  window.__SMYK_V1098_RULES_UI_MOUNTED__ = true;

  var CATEGORIES = [
    { id: 'ALL', label: 'All Policies (36+)' },
    { id: 'FORMS_RECEIPTS', label: 'Forms & Receipts' },
    { id: 'FINANCIAL_LEDGER', label: 'Finance & Hisab' },
    { id: 'COMMS_WHATSAPP', label: 'Comms & WhatsApp' },
    { id: 'AUTOMATIONS_SYNC', label: 'Automations & Sync' },
    { id: 'RBAC_SECURITY', label: 'RBAC & Security' },
    { id: 'ATTENDANCE_PAYROLL', label: 'HR & Attendance' },
    { id: 'BENCHMARKS_INCENTIVES', label: 'Benchmarks & P&L' }
  ];

  var state = {
    open: false,
    auditOpen: false,
    auditRuleFilter: '',
    search: '',
    category: 'ALL',
    rules: [],
    actor: { email: '', role: '', isCmd: false, canEditCmdLocked: false },
    auditEntries: [],
    loading: false,
    toastMsg: ''
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActorEmailV1098() {
    var st = window.STATE || {};
    var v = (st.bootstrap && st.bootstrap.viewer) || st.viewer || st.user || window.__samyakCurrentUser || {};
    var urlEm = '';
    try { urlEm = (new URLSearchParams(window.location.search || '')).get('email') || ''; } catch (_e) {}
    return String(st.email || v.email || st.realEmail || localStorage.getItem('smyk733_real_auth_email') || urlEm || '').trim().toLowerCase();
  }

  function getActorHeaders() {
    var st = window.STATE || {};
    var u = (st.bootstrap && st.bootstrap.viewer) || st.user || window.__samyakCurrentUser || {};
    var email = getActorEmailV1098();
    var role = String(u.role || u.portalRole || st.role || (email === 'mmittal2000@gmail.com' ? 'CMD' : '')).trim();
    var h = { 'Content-Type': 'application/json' };
    if (email) { h['x-samyak-user'] = email; h['x-samyak-auth-email'] = email; }
    if (role) h['x-samyak-role'] = role;
    return h;
  }

  function isLikelyAdminOrManagerUi() {
    var u = (window.STATE && window.STATE.user) || window.__samyakCurrentUser || {};
    var role = String(u.role || u.portalRole || '').toUpperCase();
    var email = String(u.email || '').toLowerCase();
    if (!email && !role) return false;
    if (['PARTNER', 'COUNSELOR', 'FRANCHISE_TEAM', 'FRANCHISE'].indexOf(role) !== -1) return false;
    return (
      email === 'mmittal2000@gmail.com' ||
      email === 'm.mittal2000@gmail.com' ||
      email === 'monikasain223@gmail.com' ||
      email === 'smilewithmahak@gmail.com' ||
      email === 'slsharma365@gmail.com' ||
      email === 'rklodi95@gmail.com' ||
      /(CMD|SUPER_ADMIN|ADMIN|SUB_ADMIN|MANAGER|HR_HEAD|ACCOUNTS_HEAD)/.test(role)
    );
  }

  function injectStyles() {
    if (document.getElementById('smyk1098RulesStyles')) return;
    var css =
      '#smyk1098RulesBackdrop {\n' +
      '  position: fixed; inset: 0; z-index: 9600; display: none; align-items: center; justify-content: center;\n' +
      '  background: rgba(15, 23, 42, 0.42); backdrop-filter: blur(4px); padding: 16px;\n' +
      '  font-family: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif;\n' +
      '}\n' +
      '#smyk1098RulesBackdrop.is-open { display: flex; }\n' +
      '#smyk1098RulesShell {\n' +
      '  width: min(1160px, 100%); height: min(88dvh, 840px); display: flex; flex-direction: column;\n' +
      '  background: #F4F2EE; color: #18181B; border: 1px solid #E2DFD9; border-radius: 18px;\n' +
      '  box-shadow: 0 28px 64px rgba(15, 23, 42, 0.25); overflow: hidden; position: relative;\n' +
      '}\n' +
      'html[data-theme="dark"] #smyk1098RulesShell { background: #16171B; color: #F4F4F5; border-color: #2E313D; }\n' +
      '.smyk1098-hdr {\n' +
      '  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;\n' +
      '  padding: 14px 18px; background: #FCFBF9; border-bottom: 1px solid #E2DFD9;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk1098-hdr { background: #1F2128; border-bottom-color: #2E313D; }\n' +
      '.smyk1098-toolbar {\n' +
      '  display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 12px 18px;\n' +
      '  background: #FCFBF9; border-bottom: 1px solid #E2DFD9;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk1098-toolbar { background: #1F2128; border-bottom-color: #2E313D; }\n' +
      '.smyk1098-search {\n' +
      '  flex: 1; min-width: 220px; padding: 9px 12px; border-radius: 11px; border: 1px solid #D4D0C8;\n' +
      '  background: #F4F2EE; color: #18181B; font-size: 13px;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk1098-search { background: #272A34; color: #F4F4F5; border-color: #3F4354; }\n' +
      '.smyk1098-pill {\n' +
      '  border: 1px solid #E2DFD9; background: #F4F2EE; color: #3F3F46; border-radius: 999px;\n' +
      '  padding: 6px 12px; font-size: 12px; font-weight: 700; cursor: pointer;\n' +
      '}\n' +
      '.smyk1098-pill.active { background: #6D5DFB; color: #FFF; border-color: #6D5DFB; }\n' +
      'html[data-theme="dark"] .smyk1098-pill { background: #272A34; color: #D4D4D8; border-color: #3F4354; }\n' +
      '.smyk1098-grid {\n' +
      '  flex: 1; overflow-y: auto; padding: 16px 18px; display: grid;\n' +
      '  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 14px; align-content: start;\n' +
      '}\n' +
      '.smyk1098-card {\n' +
      '  background: #FCFBF9; border: 1px solid #E2DFD9; border-radius: 16px; padding: 14px 16px;\n' +
      '  display: flex; flex-direction: column; gap: 10px; box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk1098-card { background: #1F2128; border-color: #2E313D; }\n' +
      '.smyk1098-card.is-locked { border-left: 4px solid #E0569C; }\n' +
      '.smyk1098-card.is-relaxed { border-left: 4px solid #F59E0B; }\n' +
      '.smyk1098-badge {\n' +
      '  display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px;\n' +
      '  font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums;\n' +
      '}\n' +
      '.smyk1098-badge.strict { background: rgba(16,185,129,0.14); color: #047857; }\n' +
      '.smyk1098-badge.relaxed { background: rgba(245,158,11,0.18); color: #B45309; }\n' +
      '.smyk1098-badge.off { background: rgba(239,68,68,0.14); color: #B91C1C; }\n' +
      '.smyk1098-badge.cmdlock { background: rgba(224,86,156,0.16); color: #BE185D; }\n' +
      'html[data-theme="dark"] .smyk1098-badge.strict { color: #6EE7B7; }\n' +
      'html[data-theme="dark"] .smyk1098-badge.relaxed { color: #FCD34D; }\n' +
      'html[data-theme="dark"] .smyk1098-badge.cmdlock { color: #F9A8D4; }\n' +
      '.smyk1098-meta { font-size: 12.5px; color: #3F3F46; line-height: 1.45; }\n' +
      'html[data-theme="dark"] .smyk1098-meta { color: #D4D4D8; }\n' +
      '.smyk1098-btn {\n' +
      '  border: 1px solid #D4D0C8; background: #FCFBF9; color: #18181B; border-radius: 10px;\n' +
      '  padding: 6px 10px; font-size: 12px; font-weight: 700; cursor: pointer; min-height: 34px;\n' +
      '}\n' +
      '.smyk1098-btn.primary { background: #6D5DFB; border-color: #6D5DFB; color: #FFF; }\n' +
      '.smyk1098-btn.warn { background: rgba(245,158,11,0.14); border-color: #F59E0B; color: #92400E; }\n' +
      '.smyk1098-btn:disabled { opacity: 0.45; cursor: not-allowed; }\n' +
      'html[data-theme="dark"] .smyk1098-btn { background: #272A34; color: #F4F4F5; border-color: #3F4354; }\n' +
      '.smyk1098-in {\n' +
      '  width: 100%; box-sizing: border-box; padding: 7px 10px; border-radius: 9px; border: 1px solid #D4D0C8;\n' +
      '  background: #F4F2EE; color: #18181B; font-size: 12px;\n' +
      '}\n' +
      'html[data-theme="dark"] .smyk1098-in { background: #16171B; color: #F4F4F5; border-color: #3F4354; }\n' +
      '#smyk1098AuditDrawer {\n' +
      '  position: absolute; top: 0; right: 0; bottom: 0; width: min(440px, 100%); z-index: 20;\n' +
      '  background: #FCFBF9; border-left: 1px solid #E2DFD9; display: none; flex-direction: column;\n' +
      '  box-shadow: -12px 0 36px rgba(15, 23, 42, 0.16);\n' +
      '}\n' +
      '#smyk1098AuditDrawer.is-open { display: flex; }\n' +
      'html[data-theme="dark"] #smyk1098AuditDrawer { background: #1F2128; border-left-color: #2E313D; }\n' +
      '@media (max-width: 768px) {\n' +
      '  #smyk1098RulesBackdrop { padding: 0; }\n' +
      '  #smyk1098RulesShell { height: 100dvh; border-radius: 0; }\n' +
      '  .smyk1098-grid { grid-template-columns: 1fr; padding: 12px; }\n' +
      '}\n';
    var st = document.createElement('style');
    st.id = 'smyk1098RulesStyles';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  async function loadRules() {
    state.loading = true;
    render();
    try {
      var params = [];
      var em = getActorEmailV1098();
      if (em) params.push('email=' + encodeURIComponent(em));
      if (state.search) params.push('q=' + encodeURIComponent(state.search));
      if (state.category && state.category !== 'ALL') params.push('category=' + encodeURIComponent(state.category));
      var url = '/api/v1098/rules' + (params.length ? ('?' + params.join('&')) : '');
      var [r, rB] = await Promise.all([
        window.fetch(url, { headers: getActorHeaders(), cache: 'no-store' }),
        window.fetch('/api/v1098/rules/benchmarks' + (em ? ('?email=' + encodeURIComponent(em)) : ''), { headers: getActorHeaders(), cache: 'no-store' }).catch(function () { return null; })
      ]);
      var j = await r.json();
      if (r.ok && j && j.ok) {
        state.rules = j.rules || [];
        state.actor = j.actor || state.actor;
      } else {
        state.toastMsg = (j && j.error) || ('Access denied (HTTP ' + r.status + ')');
      }
      if (rB && rB.ok) {
        var jB = await rB.json().catch(function () { return null; });
        if (jB && jB.ok) {
          state.benchmarks = jB.benchmarks || null;
          state.benchmarksSchema = jB.schema || [];
          state.canEditBenchmarks = Boolean(jB.canEdit);
        }
      }
    } catch (e) {
      state.toastMsg = 'Could not load rules: ' + (e && e.message ? e.message : 'network error');
    } finally {
      state.loading = false;
      render();
    }
  }

  async function loadAuditHistory(ruleKey) {
    state.auditRuleFilter = ruleKey || '';
    state.auditOpen = true;
    render();
    try {
      var emA = getActorEmailV1098();
      var url = '/api/v1098/rules/audit?limit=60' + (emA ? ('&email=' + encodeURIComponent(emA)) : '') + (ruleKey ? ('&rule_key=' + encodeURIComponent(ruleKey)) : '');
      var r = await window.fetch(url, { headers: getActorHeaders(), cache: 'no-store' });
      var j = await r.json();
      state.auditEntries = (r.ok && j && j.entries) ? j.entries : [];
    } catch (_e) {
      state.auditEntries = [];
    }
    render();
  }

  async function mutateRule(ruleKey, payload, isRelax) {
    var endpoint = isRelax ? ('/api/v1098/rules/' + encodeURIComponent(ruleKey) + '/relax') : ('/api/v1098/rules/' + encodeURIComponent(ruleKey) + '/update');
    try {
      var r = await window.fetch(endpoint, {
        method: 'POST',
        headers: getActorHeaders(),
        body: JSON.stringify(payload)
      });
      var j = await r.json();
      if (!r.ok || !j.ok) {
        state.toastMsg = (j && j.error) || ('Update blocked (HTTP ' + r.status + ')');
        render();
        return false;
      }
      state.toastMsg = 'Saved ' + ruleKey + ' (' + (j.rule && j.rule.mode) + ') & logged in Audit History.';
      await loadRules();
      return true;
    } catch (e) {
      state.toastMsg = 'Save failed: ' + (e && e.message ? e.message : 'error');
      render();
      return false;
    }
  }

  async function triggerSheetSync() {
    state.toastMsg = 'Syncing with _Portal_Hardening_Rules_Config...';
    render();
    try {
      var r = await window.fetch('/api/v1098/rules/sync-sheet', {
        method: 'POST',
        headers: getActorHeaders(),
        body: JSON.stringify({ direction: 'BIDIRECTIONAL' })
      });
      var j = await r.json();
      state.toastMsg = r.ok && j.ok
        ? ('Synced ' + (j.pushedCount || 0) + ' rules with _Portal_Hardening_Rules_Config.')
        : ((j && j.error) || 'Sync blocked');
    } catch (_e) {
      state.toastMsg = 'Sheet sync failed.';
    }
    render();
  }

  function render() {
    var root = document.getElementById('smyk1098RulesBackdrop');
    if (!root) return;
    root.classList.toggle('is-open', state.open);
    if (!state.open) return;

    var grid = document.getElementById('smyk1098RulesGrid');
    var catBar = document.getElementById('smyk1098CatBar');
    var toast = document.getElementById('smyk1098ToastBar');
    var auditEl = document.getElementById('smyk1098AuditDrawer');
    var auditList = document.getElementById('smyk1098AuditList');

    if (toast) {
      toast.style.display = state.toastMsg ? 'block' : 'none';
      toast.textContent = state.toastMsg;
    }

    if (catBar) {
      catBar.innerHTML = CATEGORIES.map(function (c) {
        return '<button type="button" class="smyk1098-pill ' + (state.category === c.id ? 'active' : '') + '" data-cat="' + c.id + '">' + esc(c.label) + '</button>';
      }).join('');
    }

    if (grid) {
      var benchHtml = '';
      if (state.benchmarks && Array.isArray(state.benchmarksSchema) && state.benchmarksSchema.length) {
        var disB = state.canEditBenchmarks ? '' : 'disabled';
        benchHtml =
          '<section id="smyk1098BenchmarksSection" style="grid-column:1 / -1;background:linear-gradient(135deg,rgba(109,93,251,0.06),rgba(16,185,129,0.06));border:1.5px solid rgba(109,93,251,0.28);border-radius:16px;padding:14px 16px;margin-bottom:4px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
              '<div><div style="font-size:14.5px;font-weight:900;">🎯 Tunable Operational Benchmarks (Live PG — Zero Redeploy)</div><div style="font-size:11.5px;opacity:0.8;">Immediately updates the Below-Menu Green Benchmark Bar, Staff Coach &amp; Anti-Bluff Detector across the Portal.</div></div>' +
              (state.canEditBenchmarks ? '<button type="button" class="smyk1098-btn primary" id="smyk1098SaveBenchmarksBtn">💾 Save Benchmarks to PG</button>' : '<span class="smyk1098-badge cmdlock">🔒 CMD / HO Write-Only</span>') +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">' +
              state.benchmarksSchema.map(function (bDef) {
                var val = state.benchmarks[bDef.key];
                return '<label style="background:var(--bg-card,#FFFFFF);border:1px solid var(--border-subtle,#E2DFD9);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:4px;">' +
                  '<span style="font-size:11.5px;font-weight:800;">' + esc(bDef.label) + '</span>' +
                  '<div style="display:flex;align-items:center;gap:6px;"><input type="number" class="smyk1098-in" data-bench-key="' + esc(bDef.key) + '" min="' + bDef.min + '" max="' + bDef.max + '" value="' + esc(val) + '" ' + disB + ' style="max-width:96px;font-weight:800;" /><span style="font-size:11.5px;font-weight:700;opacity:0.75;">' + esc(bDef.unit) + '</span></div>' +
                  '<span style="font-size:10.5px;opacity:0.72;line-height:1.35;">' + esc(bDef.desc) + '</span>' +
                '</label>';
              }).join('') +
            '</div>' +
          '</section>';
      }
      if (state.loading) {
        grid.innerHTML = '<div style="padding:24px;font-weight:700;">Loading Portal Rules & Automations...</div>';
      } else if (!state.rules.length) {
        grid.innerHTML = benchHtml + '<div style="padding:24px;opacity:0.75;">No matching rules found.</div>';
      } else {
        grid.innerHTML = benchHtml + state.rules.map(function (r) {
          var lockedForActor = Boolean(r.is_cmd_locked && !state.actor.canEditCmdLocked);
          var modeLow = String(r.mode || 'STRICT').toLowerCase();
          var cfgEntries = Object.keys(r.config_json || {}).map(function (k) {
            var v = r.config_json[k];
            if (typeof v === 'number' || typeof v === 'string') {
              return '<label style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;">' +
                '<span style="font-weight:700;opacity:0.85;">' + esc(k) + '</span>' +
                '<input class="smyk1098-in" style="max-width:120px;font-variant-numeric:tabular-nums;" data-cfg-key="' + esc(k) + '" data-cfg-type="' + (typeof v) + '" value="' + esc(v) + '" ' + (lockedForActor ? 'disabled' : '') + ' />' +
              '</label>';
            }
            return '';
          }).filter(Boolean).join('');

          return (
            '<article class="smyk1098-card ' + (r.is_cmd_locked ? 'is-locked' : '') + (r.mode === 'RELAXED' ? ' is-relaxed' : '') + '" data-rule-key="' + esc(r.rule_key) + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
                '<div>' +
                  '<div style="font-weight:800;font-size:14px;line-height:1.3;">' + esc(r.title) + '</div>' +
                  '<div style="font-size:11px;font-family:monospace;opacity:0.65;margin-top:2px;">' + esc(r.rule_key) + '</div>' +
                '</div>' +
                '<span class="smyk1098-badge ' + modeLow + '">' + esc(r.mode) + '</span>' +
              '</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
                (r.is_cmd_locked ? '<span class="smyk1098-badge cmdlock" title="Protected by CMD Security Lock — CMD only">🔒 CMD Security Lock</span>' : '<span class="smyk1098-badge" style="background:rgba(109,93,251,0.12);color:#6D5DFB;">Manager Adjustable</span>') +
                (r.relax_until_ts ? '<span class="smyk1098-badge relaxed">⏳ Until ' + esc(new Date(r.relax_until_ts).toLocaleString()) + '</span>' : '') +
              '</div>' +
              '<div class="smyk1098-meta">' +
                '<div><b>What it does:</b> ' + esc(r.what_it_does) + '</div>' +
                '<div style="margin-top:4px;"><b>Why created:</b> ' + esc(r.why_created) + '</div>' +
                '<div style="margin-top:4px;"><b>Affected scope:</b> ' + esc(r.affected_scope) + '</div>' +
              '</div>' +
              (cfgEntries ? '<div style="display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.03);">' + cfgEntries + '</div>' : '') +
              '<input class="smyk1098-in" data-reason-for="' + esc(r.rule_key) + '" placeholder="' + (lockedForActor ? 'Locked: CMD-only security policy' : 'Mandatory change reason (min 6 chars)...') + '" ' + (lockedForActor ? 'disabled' : '') + ' />' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">' +
                '<select class="smyk1098-in" style="width:auto;min-width:104px;" data-mode-for="' + esc(r.rule_key) + '" ' + (lockedForActor ? 'disabled' : '') + '>' +
                  ['STRICT', 'RELAXED', 'OFF'].map(function (md) { return '<option value="' + md + '" ' + (r.mode === md ? 'selected' : '') + '>' + md + '</option>'; }).join('') +
                '</select>' +
                '<button type="button" class="smyk1098-btn primary" data-save-rule="' + esc(r.rule_key) + '" ' + (lockedForActor ? 'disabled' : '') + '>Save</button>' +
                '<button type="button" class="smyk1098-btn warn" data-relax-rule="' + esc(r.rule_key) + '" data-hrs="2" ' + (lockedForActor ? 'disabled' : '') + '>2h</button>' +
                '<button type="button" class="smyk1098-btn warn" data-relax-rule="' + esc(r.rule_key) + '" data-hrs="24" ' + (lockedForActor ? 'disabled' : '') + '>24h</button>' +
                '<button type="button" class="smyk1098-btn warn" data-relax-rule="' + esc(r.rule_key) + '" data-hrs="48" ' + (lockedForActor ? 'disabled' : '') + '>48h</button>' +
                '<button type="button" class="smyk1098-btn" data-audit-rule="' + esc(r.rule_key) + '" title="View rule audit history">📜</button>' +
              '</div>' +
            '</article>'
          );
        }).join('');
      }
      var saveBenchBtn = document.getElementById('smyk1098SaveBenchmarksBtn');
      if (saveBenchBtn) {
        saveBenchBtn.onclick = async function () {
          var patch = {};
          Array.prototype.slice.call(document.querySelectorAll('#smyk1098BenchmarksSection [data-bench-key]')).forEach(function (inp) {
            patch[inp.getAttribute('data-bench-key')] = Number(inp.value);
          });
          saveBenchBtn.disabled = true;
          saveBenchBtn.textContent = '⏳ Saving...';
          try {
            var emB = getActorEmailV1098();
            var rS = await window.fetch('/api/v1098/rules/benchmarks' + (emB ? ('?email=' + encodeURIComponent(emB)) : ''), {
              method: 'POST',
              headers: getActorHeaders(),
              body: JSON.stringify({ email: emB, benchmarks: patch, change_reason: 'Updated via Rules Control Center Benchmarks panel' })
            });
            var jS = await rS.json();
            state.toastMsg = (rS.ok && jS && jS.ok) ? '✅ Operational Benchmarks saved to PostgreSQL! Green Bar, Coach & Anti-Bluff updated live.' : ((jS && jS.error) || 'Benchmark save blocked.');
            if (typeof window.hydrateGreenBenchmarkBarV12118 === 'function') window.hydrateGreenBenchmarkBarV12118(true);
            await loadRules();
          } catch (_eB) {
            state.toastMsg = 'Benchmark save failed.';
            render();
          }
        };
      }
    }

    if (auditEl) auditEl.classList.toggle('is-open', state.auditOpen);
    if (auditList && state.auditOpen) {
      if (!state.auditEntries.length) {
        auditList.innerHTML = '<div style="padding:16px;opacity:0.7;">No audit changes logged yet.</div>';
      } else {
        auditList.innerHTML = state.auditEntries.map(function (e) {
          return (
            '<div style="padding:10px 12px;border:1px solid #E2DFD9;border-radius:12px;margin-bottom:8px;font-size:12px;">' +
              '<div style="display:flex;justify-content:space-between;font-weight:800;"><span>' + esc(e.rule_key) + '</span><span>' + esc(e.action_type) + '</span></div>' +
              '<div style="margin-top:3px;">' + esc(e.prev_mode || '-') + ' → <b>' + esc(e.new_mode || '-') + '</b>' + (e.relax_until_ts ? (' (until ' + esc(new Date(e.relax_until_ts).toLocaleString()) + ')') : '') + '</div>' +
              '<div style="margin-top:3px;opacity:0.85;">Reason: ' + esc(e.change_reason) + '</div>' +
              '<div style="margin-top:3px;font-size:11px;opacity:0.65;">By ' + esc(e.actor_email) + ' (' + esc(e.actor_role) + ') · ' + esc(new Date(e.created_at).toLocaleString()) + '</div>' +
            '</div>'
          );
        }).join('');
      }
      var saveBenchBtn = document.getElementById('smyk1098SaveBenchmarksBtn');
      if (saveBenchBtn) {
        saveBenchBtn.onclick = async function () {
          var patch = {};
          Array.prototype.slice.call(document.querySelectorAll('#smyk1098BenchmarksSection [data-bench-key]')).forEach(function (inp) {
            patch[inp.getAttribute('data-bench-key')] = Number(inp.value);
          });
          saveBenchBtn.disabled = true;
          saveBenchBtn.textContent = '⏳ Saving...';
          try {
            var emB = getActorEmailV1098();
            var rS = await window.fetch('/api/v1098/rules/benchmarks' + (emB ? ('?email=' + encodeURIComponent(emB)) : ''), {
              method: 'POST',
              headers: getActorHeaders(),
              body: JSON.stringify({ email: emB, benchmarks: patch, change_reason: 'Updated via Rules Control Center Benchmarks panel' })
            });
            var jS = await rS.json();
            state.toastMsg = (rS.ok && jS && jS.ok) ? '✅ Operational Benchmarks saved to PostgreSQL! Green Bar, Coach & Anti-Bluff updated live.' : ((jS && jS.error) || 'Benchmark save blocked.');
            if (typeof window.hydrateGreenBenchmarkBarV12118 === 'function') window.hydrateGreenBenchmarkBarV12118(true);
            await loadRules();
          } catch (_eB) {
            state.toastMsg = 'Benchmark save failed.';
            render();
          }
        };
      }
    }
  }

  function mountShell(fullPageStage) {
    injectStyles();
    var existing = document.getElementById('smyk1098RulesBackdrop');
    if (fullPageStage) {
      if (existing && !fullPageStage.contains(existing)) existing.remove();
      existing = document.getElementById('smyk1098RulesBackdrop');
      if (existing) return;
      fullPageStage.querySelectorAll('.smyk1137-view-panel').forEach(function (p) { p.style.display = 'none'; });
      fullPageStage.innerHTML = '';
    } else if (existing) {
      return;
    }
    var el = document.createElement('div');
    el.id = 'smyk1098RulesBackdrop';
    if (fullPageStage) {
      el.style.cssText = 'position:static;display:block;background:transparent;padding:0;backdrop-filter:none;z-index:1;';
    }
    el.innerHTML =
      '<section id="smyk1098RulesShell" style="' + (fullPageStage ? 'width:100%;height:auto;min-height:560px;box-shadow:none;' : '') + '" aria-label="Admin Rules, Automations and Policy Control Center">' +
        '<div class="smyk1098-hdr">' +
          '<div>' +
            '<div style="font-weight:800;font-size:16px;">🛡️ Admin → Rules, Automations &amp; Policy Control Center</div>' +
            '<div style="font-size:12px;opacity:0.75;">Live PostgreSQL Policy Registry (36+ Rules across 7 Categories) · Auto-Expiring 2h/24h/48h Relaxations · Synced with _Portal_Hardening_Rules_Config</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" id="smyk1098SunsetBtn" class="smyk1098-btn" style="background:rgba(14,165,233,0.14);border-color:rgba(14,165,233,0.45);color:#0369a1;font-weight:800;">🗄️ Sheet-Read Sunset Tracker</button>' +
            '<button type="button" id="smyk1098SyncSheetBtn" class="smyk1098-btn">🔄 Sync Hardening Sheet</button>' +
            '<button type="button" id="smyk1098OpenAuditBtn" class="smyk1098-btn">📜 Audit History</button>' +
            (fullPageStage ? '' : '<button type="button" id="smyk1098CloseBtn" class="smyk1098-btn">✕ Close</button>') +
          '</div>' +
        '</div>' +
        '<div id="smyk1098SunsetHost" style="display:none;padding:14px 18px;border-bottom:1px solid rgba(148,163,184,0.2);"></div>' +
        '<div class="smyk1098-toolbar">' +
          '<input id="smyk1098SearchIn" class="smyk1098-search" placeholder="Search rules, thresholds, R128-R130, 120s dedup, 10777, IST automation..." />' +
          '<div id="smyk1098CatBar" style="display:flex;gap:6px;flex-wrap:wrap;"></div>' +
        '</div>' +
        '<div id="smyk1098ToastBar" style="display:none;padding:8px 18px;background:rgba(109,93,251,0.12);color:#6D5DFB;font-weight:700;font-size:12.5px;"></div>' +
        '<div id="smyk1098RulesGrid" class="smyk1098-grid"></div>' +
        '<aside id="smyk1098AuditDrawer">' +
          '<div class="smyk1098-hdr"><b>📜 Policy Audit History</b><button type="button" id="smyk1098CloseAuditBtn" class="smyk1098-btn">✕</button></div>' +
          '<div id="smyk1098AuditList" style="flex:1;overflow-y:auto;padding:14px;"></div>' +
        '</aside>' +
      '</section>';
    (fullPageStage || document.body).appendChild(el);

    var closeBtn = document.getElementById('smyk1098CloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', function () { state.open = false; state.auditOpen = false; render(); });
    document.getElementById('smyk1098OpenAuditBtn').addEventListener('click', function () { loadAuditHistory(''); });
    document.getElementById('smyk1098CloseAuditBtn').addEventListener('click', function () { state.auditOpen = false; render(); });
    document.getElementById('smyk1098SyncSheetBtn').addEventListener('click', triggerSheetSync);
    var sunsetBtn = document.getElementById('smyk1098SunsetBtn');
    if (sunsetBtn) {
      sunsetBtn.addEventListener('click', function () {
        var host = document.getElementById('smyk1098SunsetHost');
        if (!host) return;
        var nextShow = host.style.display === 'none';
        host.style.display = nextShow ? 'block' : 'none';
        if (nextShow) {
          var go = function () {
            if (typeof window.renderSheetSunsetTrackerV12128 === 'function') {
              window.renderSheetSunsetTrackerV12128('smyk1098SunsetHost');
            }
          };
          if (typeof window.renderSheetSunsetTrackerV12128 === 'function') go();
          else if (typeof window.loadV12128HubModule === 'function') window.loadV12128HubModule().then(go).catch(function () {});
        }
      });
    }
    document.getElementById('smyk1098SearchIn').addEventListener('input', function (ev) {
      state.search = String(ev.target.value || '').trim();
      loadRules();
    });

    el.addEventListener('click', function (ev) {
      if (ev.target === el) { state.open = false; render(); return; }
      var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn) return;
      if (btn.hasAttribute('data-cat')) {
        state.category = btn.getAttribute('data-cat');
        loadRules();
        return;
      }
      if (btn.hasAttribute('data-audit-rule')) {
        loadAuditHistory(btn.getAttribute('data-audit-rule'));
        return;
      }
      if (btn.hasAttribute('data-save-rule') || btn.hasAttribute('data-relax-rule')) {
        var rk = btn.getAttribute('data-save-rule') || btn.getAttribute('data-relax-rule');
        var card = el.querySelector('article[data-rule-key="' + rk + '"]');
        var reasonEl = card && card.querySelector('[data-reason-for="' + rk + '"]');
        var modeEl = card && card.querySelector('[data-mode-for="' + rk + '"]');
        var reason = reasonEl ? String(reasonEl.value || '').trim() : '';
        if (reason.length < 6) {
          state.toastMsg = 'Please enter a mandatory change reason (at least 6 characters) before saving ' + rk + '.';
          render();
          if (reasonEl) reasonEl.focus();
          return;
        }
        if (btn.hasAttribute('data-relax-rule')) {
          mutateRule(rk, { relaxHours: Number(btn.getAttribute('data-hrs')), change_reason: reason }, true);
        } else {
          var cfg = {};
          var cfgInputs = card ? card.querySelectorAll('[data-cfg-key]') : [];
          for (var i = 0; i < cfgInputs.length; i++) {
            var ck = cfgInputs[i].getAttribute('data-cfg-key');
            var ct = cfgInputs[i].getAttribute('data-cfg-type');
            cfg[ck] = ct === 'number' ? Number(cfgInputs[i].value) : String(cfgInputs[i].value);
          }
          mutateRule(rk, { mode: modeEl ? modeEl.value : 'STRICT', config_json: cfg, change_reason: reason }, false);
        }
      }
    });
  }

  function injectMenuLinkIfAuthorized() {
    if (!isLikelyAdminOrManagerUi()) return;
    var menu = document.getElementById('smyk710MenuDrawer') || document.querySelector('.smyk710-menu-drawer, #smyk700MenuPopover');
    if (!menu || document.getElementById('smyk1098RulesMenuBtn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'smyk1098RulesMenuBtn';
    btn.className = 'smyk710-menu-item';
    btn.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border-radius:10px;border:1px solid #E2DFD9;background:#FCFBF9;color:#18181B;font-weight:700;font-size:12.5px;cursor:pointer;margin-top:6px;';
    btn.innerHTML = '<span>🛡️</span><span>Admin → Rules &amp; Automations</span>';
    btn.addEventListener('click', function () { window.openRulesControlCenterV1098(); });
    menu.appendChild(btn);
  }

  window.openRulesControlCenterV1098 = function openRulesControlCenterV1098() {
    var stage = document.getElementById('smyk700AppleOsStage');
    mountShell(stage || null);
    state.open = true;
    state.toastMsg = '';
    loadRules();
  };

  if (typeof document !== 'undefined') {
    // v12.1.16 Delete-First: ZERO background setInterval polling! Mount cleanly on demand.
  }
})();
